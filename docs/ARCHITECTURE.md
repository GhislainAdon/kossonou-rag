# Architecture Technique — Kossonou RAG

## Table des matières

- [Vue d'ensemble du système](#vue-densemble-du-système)
- [Diagramme des composants](#diagramme-des-composants)
- [Flux de données](#flux-de-données)
- [Schéma de base de données](#schéma-de-base-de-données)
- [Pipeline RAG détaillé](#pipeline-rag-détaillé)
- [Principes de design API](#principes-de-design-api)
- [Flux d'authentification](#flux-dauthentification)
- [Flux d'upload de fichiers](#flux-dupload-de-fichiers)
- [Stratégie de gestion des erreurs](#stratégie-de-gestion-des-erreurs)

---

## Vue d'ensemble du système

Kossonou RAG est une application web fullstack construite avec **Next.js 16** utilisant le modèle **App Router**. L'architecture suit le principe de séparation des préoccupations avec trois couches distinctes :

### Couches architecturales

```
┌─────────────────────────────────────────────────┐
│                  PRESENTATION                    │
│  Next.js App Router + React + shadcn/ui         │
│  Zustand (client state) + TanStack Query        │
├─────────────────────────────────────────────────┤
│                  APPLICATION                     │
│  Next.js API Routes + TypeScript                │
│  Auth middleware + Validation + Business Logic   │
├─────────────────────────────────────────────────┤
│                    DATA                         │
│  Prisma ORM → SQLite (dev) / PostgreSQL (prod)  │
│  File System (uploads) + z-ai-web-dev-sdk (LLM) │
└─────────────────────────────────────────────────┘
```

### Choix architecturaux

| Décision | Justification |
|---|---|
| **App Router** | Routing moderne, layouts imbriqués, Server Components |
| **API Routes** | Colocation des routes avec la logique, pas de serveur séparé |
| **Prisma ORM** | Type-safe, migrations automatiques, schema-first |
| **JWT Stateless** | Pas de session serveur, scalable horizontalement |
| **File-based storage** | Simplicité pour le MVP, évolution vers S3 prévue |
| **Zustand** | Léger, pas de boilerplate, compatible SSR |

---

## Diagramme des composants

```mermaid
graph LR
    subgraph "Client"
        A[React Components]
        B[Zustand Stores]
        C[TanStack Query]
    end

    subgraph "Server - API Routes"
        D[Auth Routes<br>/api/auth/*]
        E[Chat Route<br>/api/chat]
        F[Document Routes<br>/api/documents/*]
        G[Conversation Routes<br>/api/conversations/*]
        H[Admin Routes<br>/api/admin/*]
    end

    subgraph "Libraries"
        I[auth.ts<br>JWT + bcrypt]
        J[rag.ts<br>RAG Pipeline]
        K[documents.ts<br>File Parser]
    end

    subgraph "Storage"
        L[(Prisma DB<br>SQLite/PostgreSQL)]
        M[File System<br>/uploads]
    end

    subgraph "External"
        N[z-ai-web-dev-sdk<br>LLM API]
    end

    A --> B
    A --> C
    C --> D
    C --> E
    C --> F
    C --> G
    C --> H

    D --> I
    E --> J
    F --> K
    G --> L
    H --> L

    I --> L
    J --> L
    J --> N
    K --> L
    K --> M
    F --> M
```

---

## Flux de données

### Flux principal d'un message de chat

```
Utilisateur
    │
    ▼
[Chat View] ──── Textarea ──── "Qu'est-ce que la RGPD ?"
    │
    ▼
[Zustand: chatStore.sendMessage()]
    │
    ▼
[TanStack Query: POST /api/chat]
    │
    ▼
[API Route Handler]
    ├── 1. Vérifier l'authentification (getAuthUser)
    ├── 2. Stocker le message utilisateur en DB
    ├── 3. Recherche sémantique (si workspaceId)
    │       └── semanticSearch(query, workspaceId)
    │           ├── Générer embedding de la question
    │           ├── Récupérer tous les chunks du workspace
    │           ├── Calculer similarité cosinus
    │           └── Retourner top-5 chunks
    ├── 4. Construire le prompt RAG
    │       └── buildPrompt(query, context)
    ├── 5. Récupérer l'historique (10 derniers messages)
    ├── 6. Appeler le LLM (z-ai-web-dev-sdk)
    │       └── zai.chat.completions.create()
    ├── 7. Stocker la réponse assistant en DB
    └── 8. Retourner la réponse + sources
    │
    ▼
[Chat View] ──── Afficher réponse avec sources
```

### Flux d'upload de document

```
Utilisateur
    │
    ▼
[Documents Page] ──── Dropzone ──── Fichier PDF
    │
    ▼
[POST /api/documents]  (multipart/form-data)
    │
    ├── 1. Vérifier l'authentification
    ├── 2. Valider le type MIME et la taille
    ├── 3. Vérifier que le workspace existe
    ├── 4. Générer un nom de fichier unique (UUID)
    ├── 5. Sauvegarder le fichier sur disque (/uploads/)
    ├── 6. Créer l'enregistrement en DB (status: pending)
    ├── 7. Lancer l'indexation en arrière-plan (fire-and-forget)
    │       └── indexDocument(documentId)
    │           ├── Mettre à jour status → "processing"
    │           ├── Parser le fichier (PDF/DOCX/XLSX/TXT/MD)
    │           ├── Mettre à jour le contenu en DB
    │           ├── Chunking du texte
    │           ├── Générer des embeddings pour chaque chunk
    │           ├── Stocker les chunks en DB
    │           └── Mettre à jour status → "indexed"
    └── 8. Retourner l'enregistrement document
```

---

## Schéma de base de données

### Entités et relations

```mermaid
erDiagram
    User ||--o{ Workspace : "owns"
    User ||--o{ WorkspaceMember : "belongs to"
    User ||--o{ Conversation : "has"
    User ||--o{ Document : "uploads"
    User ||--o{ AuditLog : "performs"

    Workspace ||--o{ WorkspaceMember : "has"
    Workspace ||--o{ Document : "contains"
    Workspace ||--o{ Conversation : "hosts"

    Document ||--o{ DocumentChunk : "divided into"
    Conversation ||--o{ Message : "contains"

    User {
        string id PK
        string email UK
        string name
        string passwordHash
        string role "admin|user"
        string avatar
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Workspace {
        string id PK
        string name
        string description
        string ownerId FK
        datetime createdAt
        datetime updatedAt
    }

    Document {
        string id PK
        string filename
        string originalName
        string mimeType
        int size
        string status "pending|processing|indexed|error"
        string content
        int chunkCount
        string workspaceId FK
        string uploadedBy FK
        datetime createdAt
    }

    DocumentChunk {
        string id PK
        string documentId FK
        string content
        int chunkIndex
        string embedding "JSON vector"
        string metadata "JSON"
    }

    Conversation {
        string id PK
        string title
        string userId FK
        string workspaceId FK "optional"
        datetime updatedAt
    }

    Message {
        string id PK
        string conversationId FK
        string role "user|assistant|system"
        string content
        string sources "JSON"
        int tokenCount
    }

    AuditLog {
        string id PK
        string userId FK
        string action
        string resource
        string details "JSON"
        string ipAddress
    }

    AppSettings {
        string id PK
        string key UK
        string value
    }
```

### Détails du schéma

- **User** : Stocke les informations utilisateur avec hash bcrypt du mot de passe. Le champ `role` détermine les permissions (admin/user). `isActive` permet la désactivation sans suppression.
- **Workspace** : Espace de travail isolé contenant des documents et des conversations. Chaque workspace a un propriétaire.
- **Document** : Métadonnées du fichier uploadé. Le `content` stocke le texte extrait. Le cycle de vie suit : `pending → processing → indexed` (ou `error`).
- **DocumentChunk** : Morceaux de texte avec embeddings vectoriels (stockés en JSON). Le `chunkIndex` préserve l'ordre.
- **Conversation** : Fil de discussion avec optionnel workspace pour activer RAG.
- **Message** : Messages individuels avec rôle, contenu, sources (JSON), et compteur de tokens.
- **AuditLog** : Journal d'audit immuable pour la traçabilité.
- **AppSettings** : Configuration clé-valeur de l'application.

---

## Pipeline RAG détaillé

### 1. Chunking (Découpage)

Le module `chunkText()` découpe le texte brut en segments :

```
Texte brut → Nettoyage (\r\n → \n, trim)
    → Split par paragraphes (\n\n)
    → Pour chaque paragraphe:
        ├── Si + paragraphes tiennent dans maxChunkSize → fusionner
        ├── Si paragraphe dépasse maxChunkSize → split par phrases (.!?)
        └── Sinon → nouveau chunk
    → Ajouter recouvrement (overlap) entre chunks adjacents
    → Retourner liste de chunks
```

**Configuration par défaut** :
- `maxChunkSize` : 500 caractères
- `overlap` : 50 caractères
- Split par paragraphes, puis par phrases si nécessaire

### 2. Embedding (Vectorisation)

La fonction `generateEmbedding()` convertit le texte en vecteur numérique :

```
Texte → Hash déterministe (djb2)
    → Seed à partir du hash
    → Générer 384 dimensions via sin/cos pseudo-aléatoire
    → Normaliser le vecteur (magnitude = 1)
    → Retourner float[384]
```

> **Note** : En production, cette fonction serait remplacée par un vrai modèle d'embedding (OpenAI, Cohere, etc.) pour une meilleure qualité sémantique.

### 3. Recherche sémantique

La fonction `semanticSearch()` trouve les chunks les plus pertinents :

```
Question utilisateur
    → Générer embedding de la question
    → Récupérer tous les chunks du workspace
    → Pour chaque chunk:
        ├── Parser l'embedding stocké (JSON → float[])
        ├── Calculer similarité cosinus(question, chunk)
        └── Assigner un score
    → Trier par score décroissant
    → Retourner top-K résultats
```

**Similarité cosinus** :
```
cos(a, b) = (a · b) / (||a|| × ||b||)
```
- 1.0 = Vecteurs identiques (sens identique)
- 0.0 = Orthogonaux (aucune relation)
- -1.0 = Opposés (sens contraire)

### 4. Construction du prompt

La fonction `buildPrompt()` assemble le prompt final :

```
Sans contexte:
    "Tu es Kossonou RAG... Réponds avec tes connaissances générales.
     Question: {query}"

Avec contexte:
    "Tu es Kossonou RAG... RÈGLES IMPORTANTES:
     - Base ta réponse sur les documents fournis
     - Cite les documents utilisés
     CONTEXT: [Doc 1]: ... --- [Doc 2]: ...
     Question: {query}
     Answer:"
```

### 5. Génération IA

L'appel au LLM via z-ai-web-dev-sdk :

```
Messages: [
    { role: "system", content: "<prompt RAG>" },
    { role: "user", content: "historique messages..." },
    ...
]
Configuration: {
    temperature: 0.3,   // Cohérent, peu créatif
    max_tokens: 2048,   // Réponses jusqu'à ~8000 chars
}
→ Réponse du modèle → Stockée en DB avec sources
```

---

## Principes de design API

### 1. Format de réponse standardisé

Tous les endpoints retournent un objet JSON avec cette structure :

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

### 2. Codes HTTP sémantiques

| Code | Signification | Utilisation |
|---|---|---|
| 200 | OK | Requête réussie |
| 201 | Created | Ressource créée (inscription, upload) |
| 400 | Bad Request | Données invalides ou manquantes |
| 401 | Unauthorized | Non authentifié ou token invalide |
| 403 | Forbidden | Authentifié mais pas les permissions |
| 404 | Not Found | Ressource inexistante |
| 409 | Conflict | Conflit (email dupliqué) |
| 500 | Internal Server Error | Erreur serveur |

### 3. Middleware d'authentification

Chaque route protégée suit ce pattern :

```typescript
export async function GET/POST(request: NextRequest) {
  const user = await getAuthUser(request);
  if (!user) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }
  // ... logique métier
}
```

### 4. Validation systématique

- Vérification des paramètres requis
- Validation des types de données
- Vérification de l'existence des ressources
- Nettoyage des entrées (trim, lowercase)

---

## Flux d'authentification

### Inscription

```
[POST /api/auth/register]
    │
    ├── Valider: email, name, password présents
    ├── Valider: password.length >= 6
    ├── Normaliser: email.toLowerCase().trim()
    ├── Vérifier: email pas déjà utilisé
    ├── Déterminer: rôle (1er user = admin, sinon user)
    ├── Hasher: bcrypt(password, 12 rounds)
    ├── Créer: User en DB
    ├── Logger: AuditLog(action: 'register')
    ├── Générer: JWT({ userId, email, role }, expiry: 7d)
    └── Retourner: { token, user }
```

### Connexion

```
[POST /api/auth/login]
    │
    ├── Valider: email, password présents
    ├── Chercher: User par email
    ├── Vérifier: user.isActive === true
    ├── Comparer: bcrypt.compare(password, user.passwordHash)
    ├── Générer: JWT({ userId, email, role }, expiry: 7d)
    ├── Logger: AuditLog(action: 'login')
    └── Retourner: { token, user }
```

### Vérification d'authentification

```
[getAuthUser(request)]
    │
    ├── Extraire: Authorization header → Bearer token
    ├── Vérifier: jwtVerify(token, secret)
    ├── Chercher: User par userId
    ├── Vérifier: user.isActive === true
    └── Retourner: user object (sans passwordHash)
```

### Cycle de vie du token JWT

```
Création: SignJWT({ userId, email, role })
            .setProtectedHeader({ alg: 'HS256' })
            .setIssuedAt()
            .setExpirationTime('7d')
            .sign(secretKey)

Vérification: jwtVerify(token, secretKey)
            → { payload: { userId, email, role, iat, exp } }

Expiration: 7 jours après émission
            → Retourne null → Client redirigé vers /login
```

---

## Flux d'upload de fichiers

### Étapes détaillées

```
1. [Client] Sélection du fichier via react-dropzone
2. [Client] Création du FormData avec file + workspaceId
3. [Client] POST /api/documents avec FormData

4. [Server] Vérification authentification
5. [Server] Validation:
    ├── validateFile(mimeType, size)
    │   ├── MIME autorisé ? (PDF, DOCX, XLSX, TXT, MD)
    │   └── Taille <= 50 Mo ?
    └── Workspace existe ?

6. [Server] Génération nom unique:
    ├── crypto.randomUUID() + extension
    └── Ex: "a1b2c3d4-e5f6-...-xxxx.pdf"

7. [Server] Sauvegarde fichier:
    ├── Créer dossier /uploads si nécessaire
    ├── Buffer.from(file.arrayBuffer())
    └── fs.writeFileSync(uploadsDir/filename, buffer)

8. [Server] Création enregistrement DB:
    └── Document.create({ filename, originalName, mimeType, size, workspaceId, status: 'pending' })

9. [Server] Indexation asynchrone (fire-and-forget):
    └── indexDocument(documentId)
        ├── status → "processing"
        ├── parseDocument(buffer, mimeType)
        │   ├── PDF → pdf-parse
        │   ├── DOCX → mammoth.extractRawText
        │   ├── XLSX → xlsx.utils.sheet_to_csv
        │   └── TXT/MD → buffer.toString('utf-8')
        ├── Document.update({ content: parsedText })
        ├── processDocument(content, documentId)
        │   ├── chunkText(content)
        │   └── Pour chaque chunk:
        │       ├── generateEmbedding(chunk)
        │       └── DocumentChunk.create(...)
        └── status → "indexed" (ou "error" si échec)

10. [Server] Retour: Document record au client
11. [Client] Afficher document avec status "pending"
12. [Client] Polling/SSE pour mise à jour status → "indexed"
```

---

## Stratégie de gestion des erreurs

### Couches de gestion des erreurs

```
┌──────────────────────────────────────────┐
│  1. Validation côté client              │
│     - Shadcn/ui form validation          │
│     - React Hook Form + Zod              │
│     - UX feedback immédiat               │
├──────────────────────────────────────────┤
│  2. Validation côté serveur              │
│     - Vérification des paramètres        │
│     - Types MIME et tailles              │
│     - Existence des ressources           │
│     - Permissions utilisateur             │
├──────────────────────────────────────────┤
│  3. Gestion des erreurs API Routes       │
│     - try/catch autour de toute logique  │
│     - Codes HTTP sémantiques             │
│     - Messages d'erreur exploitables      │
├──────────────────────────────────────────┤
│  4. Gestion des erreurs asynchrones      │
│     - indexDocument try/catch            │
│     - Mise à jour status → "error"       │
│     - Stockage errorMessage en DB        │
├──────────────────────────────────────────┤
│  5. Logging                              │
│     - console.error pour les erreurs     │
│     - AuditLog pour les actions sensibles│
└──────────────────────────────────────────┘
```

### Pattern d'erreur dans les API Routes

```typescript
export async function POST(request: NextRequest) {
  try {
    // 1. Auth check
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. Input validation
    const body = await request.json();
    if (!body.requiredField) {
      return NextResponse.json(
        { success: false, error: 'Field is required' },
        { status: 400 }
      );
    }

    // 3. Business logic
    const result = await doSomething(body);

    // 4. Success response
    return NextResponse.json({
      success: true,
      data: result,
    });

  } catch (error) {
    // 5. Error handling
    console.error('Operation error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### Codes d'erreur et messages

| Contexte | Code HTTP | Message |
|---|---|---|
| Token manquant/invalide | 401 | "Unauthorized" |
| Compte désactivé | 401 | "Account is deactivated" |
| Champ manquant | 400 | "Email and password are required" |
| Mot de passe court | 400 | "Password must be at least 6 characters" |
| Email dupliqué | 409 | "An account with this email already exists" |
| Identifiants invalides | 401 | "Invalid email or password" |
| Type de fichier non supporté | 400 | "Unsupported file type: ..." |
| Fichier trop gros | 400 | "File size exceeds maximum limit of 50MB" |
| Ressource inexistante | 404 | "Document not found" / "Conversation not found" |
| Pas admin | 403 | "Forbidden: Admin access required" |
| Erreur interne | 500 | "Internal server error" |
| Erreur IA | 500 | "Failed to generate response" |

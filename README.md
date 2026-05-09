# 🤖 Kossonou RAG — Plateforme SaaS de Chatbot IA avec RAG

<div align="center">

![Kossonou RAG](https://img.shields.io/badge/Kossonou-RAG-10b981?style=for-the-badge&logo=openai&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2d3748?style=for-the-badge&logo=prisma&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ed?style=for-the-badge&logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**Plateforme intelligente de chatbot IA avec architecture RAG (Retrieval-Augmented Generation)**
*Répondez à des questions à partir de vos documents avec précision et transparence*

[🏠 Page d'accueil](#-à-propos) · [📚 Documentation](#documentation) · [🚀 Démarrage rapide](#démarrage-rapide) · [🐳 Docker](#déploiement-avec-docker) · [🤝 Contribuer](#contribuer)

</div>

---

## 📋 Table des matières

- [À propos](#-à-propos)
- [✨ Fonctionnalités](#-fonctionnalités)
- [🏗️ Architecture](#-architecture)
- [🛠️ Stack Technique](#-stack-technique)
- [📸 Captures d'écran](#-captures-décran)
- [🚀 Démarrage rapide](#démarrage-rapide)
- [⚙️ Configuration](#-configuration)
- [🐳 Déploiement avec Docker](#déploiement-avec-docker)
- [📚 API Documentation](#-api-documentation)
- [🧪 Tests](#-tests)
- [🔒 Sécurité](#-sécurité)
- [📝 Licence](#-licence)

---

## 🌟 À propos

**Kossonou RAG** est une plateforme SaaS de nouvelle génération qui combine les capacités de l'intelligence artificielle avec l'architecture **RAG (Retrieval-Augmented Generation)** pour offrir des réponses précises et contextualisées basées sur vos propres documents.

### Le problème résolu

Les chatbots traditionnels souffrent de plusieurs limitations majeures : ils peuvent générer des réponses incorrectes (hallucinations), ils n'ont pas accès aux connaissances spécifiques de votre entreprise, et ils ne peuvent pas citer leurs sources. **Kossonou RAG** résout ces problèmes en combinant intelligemment la recherche sémantique dans vos documents avec la génération de texte par IA.

### Comment fonctionne RAG ?

RAG (Retrieval-Augmented Generation) est une technique d'IA en deux étapes :

1. **🔍 Retrieval (Récupération)** : Lorsqu'un utilisateur pose une question, le système recherche d'abord les passages les plus pertinents dans vos documents indexés en utilisant la similarité sémantique (compréhension du sens, pas juste des mots-clés).

2. **🧠 Augmented Generation (Génération augmentée)** : Les passages trouvés sont injectés dans le prompt de l'IA comme contexte, permettant au modèle de générer une réponse précise basée **exclusivement** sur vos documents, avec citation des sources utilisées.

### Pour qui ?

- **🏢 Entreprises** : Créez un chatbot interne alimenté par votre documentation technique, vos procédures, vos FAQ.
- **🎓 Éducation** : Permettez aux étudiants d'interroger des cours, des articles de recherche, des thèses.
- **👨‍💼 Professionnels** : Indexez vos rapports, contrats, études de marché pour des recherches instantanées.
- **🏥 Santé** : Recherche dans la documentation médicale avec des réponses référencées et sourcées.
- **⚖️ Juridique** : Interrogation de bases documentaires juridiques avec citation précise des sources.

### Pourquoi choisir Kossonou RAG ?

Kossonou RAG se positionne comme une alternative moderne et abordable à des solutions comme ChatGPT Enterprise, mais spécialisée dans l'exploitation de vos documents. Contrairement aux solutions génériques, notre plateforme garantit que les réponses sont ancrées dans vos données, avec une transparence totale sur les sources consultées.

---

## ✨ Fonctionnalités

### 🤖 Intelligence Artificielle

| Fonctionnalité | Description |
|---|---|
| **Pipeline RAG complet** | Chunking intelligent → Embedding vectoriel → Recherche sémantique → Injection de contexte → Génération par IA |
| **Recherche sémantique** | Recherche par sens, pas par mots-clés. Comprend les synonymes et les reformulations |
| **Embeddings vectoriels** | Représentation en 384 dimensions pour une recherche ultra-précise |
| **Similarité cosinus** | Algorithme de correspondance avancé pour trouver les passages les plus pertinents |
| **Chunking avec recouvrement** | Découpage intelligent des documents avec chevauchement pour préserver le contexte |
| **Recherche par mots-clés (fallback)** | Recherche TF-IDF comme alternative quand la recherche sémantique ne suffit pas |
| **Prompt engineering** | Prompts optimisés avec règles strictes de citation et d'honnêteté intellectuelle |
| **Support multi-contextes** | Possibilité de combiner plusieurs documents pour enrichir les réponses |
| **Génération déterministe** | Température configurable (0.3 par défaut) pour des réponses cohérentes et reproductibles |

### 📄 Gestion des Documents

| Fonctionnalité | Description |
|---|---|
| **Upload Drag & Drop** | Glissez-déposez vos fichiers directement dans l'interface |
| **Formats supportés** | PDF, DOCX, XLSX, TXT, Markdown — couvrant 95% des formats bureautiques |
| **Taille maximale** | Fichiers jusqu'à 50 Mo par upload |
| **Indexation automatique** | Les documents sont parsés, découpés et embeddés automatiquement en arrière-plan |
| **Suivi de statut** | Statuts en temps réel : En attente → Traitement → Indexé / Erreur |
| **Recherche et filtrage** | Recherchez vos documents par nom, filtrez par type ou statut |
| **Gestion CRUD** | Consultez, téléchargez et supprimez vos documents |
| **Journal d'audit** | Toutes les opérations sur les documents sont tracées |
| **Parsage PDF** | Extraction du texte à partir de fichiers PDF avec support multi-pages |
| **Parsage DOCX** | Conversion de documents Word en texte brut avec gestion des avertissements |
| **Parsage XLSX** | Conversion de feuilles de calcul en format CSV structuré |

### 💬 Interface Chatbot

| Fonctionnalité | Description |
|---|---|
| **Interface ChatGPT-like** | Expérience utilisateur familière et intuitive |
| **Sidebar conversations** | Historique des conversations dans un panneau latéral organisé |
| **Rendu Markdown** | Support complet du Markdown avec syntaxe GitHub Flavored |
| **Coloration syntaxique** | Blocs de code avec coloration par langage et bouton de copie |
| **Citations de sources** | Chaque réponse IA indique clairement les documents sources consultés |
| **Panneau de sources** | Panneau latéral dédié affichant les extraits de documents avec scores de pertinence |
| **Indicateur de saisie** | Animation fluide pendant la génération de la réponse |
| **Auto-scroll** | Défilement automatique vers les nouveaux messages |
| **Fichiers joints** | Joignez des documents directement depuis le chat |
| **Écran d'accueil** | Suggestions de questions et présentation de la plateforme |
| **Historique par workspace** | Les conversations sont organisées par espace de travail |

### 👥 Administration

| Fonctionnalité | Description |
|---|---|
| **Gestion des utilisateurs** | Liste, recherche, activation/désactivation des comptes utilisateur |
| **Rôles et permissions** | Rôle Admin et Utilisateur avec contrôle d'accès basé sur les rôles (RBAC) |
| **Espaces de travail** | Organisation multi-tenant avec workspaces séparés |
| **Tableau de bord monitoring** | Statistiques en temps réel : utilisateurs, documents, conversations, stockage |
| **Graphiques analytiques** | Graphiques Recharts : volume de conversations, usage documents, temps de réponse |
| **Indicateurs de santé** | Statuts du système et alertes en temps réel |
| **Journal d'activité** | Flux des activités récentes de la plateforme |
| **Paramètres IA** | Configuration du modèle, température, limites de tokens |
| **Gestion des clés API** | Stockage et gestion sécurisée des clés API |
| **Sécurité avancée** | Limitation de débit, gestion des sessions, policies de mots de passe |

### 🌙 Design Premium

| Fonctionnalité | Description |
|---|---|
| **Mode sombre/clair** | Basculement fluide entre les thèmes avec persistance du choix |
| **Design responsive** | Interface optimisée pour mobile, tablette et desktop |
| **Glassmorphism** | Effets de transparence et de flou pour une esthétique moderne |
| **Animations Framer Motion** | Transitions de page, animations d'entrée de messages, micro-interactions |
| **Scrollbar personnalisé** | Barres de défilement stylisées pour une meilleure apparence |
| **Typographie Geist** | Police de caractères moderne et lisible |
| **Palette émeraude** | Couleur primaire verte (#10b981) distinctive et professionnelle |
| **Composants shadcn/ui** | Bibliothèque complète de composants UI accessibles et personnalisables |
| **Mobile-first** | Conception pensée d'abord pour les appareils mobiles |
| **Sidebar collapsible** | Barre latérale rétractable avec support de sheet sur mobile |

### 🔒 Sécurité

| Fonctionnalité | Description |
|---|---|
| **Authentification JWT** | Tokens JWT sécurisés avec expiration de 7 jours et algorithme HS256 |
| **Hashage bcrypt** | Mots de passe hashés avec bcrypt (12 rounds de salage) |
| **RBAC** | Contrôle d'accès basé sur les rôles (Admin, Utilisateur) |
| **Validation des entrées** | Validation côté serveur de toutes les données utilisateur |
| **Protection XSS** | Échappement automatique du contenu rendu |
| **CORS configuré** | Politique CORS restreinte pour les requêtes cross-origin |
| **Headers de sécurité** | Headers HTTP de sécurité (Content-Security-Policy, X-Frame-Options, etc.) |
| **Audit logging** | Journalisation de toutes les actions sensibles avec adresse IP |

---

## 🏗️ Architecture

Kossonou RAG est construit avec une architecture moderne en trois tiers, optimisée pour la performance et la maintenabilité.

### Vue d'ensemble

```mermaid
graph TB
    subgraph "Frontend - Next.js 16"
        UI[Interface Utilisateur]
        ZU[Zustand Store]
        RQ[TanStack Query]
    end

    subgraph "Backend - Next.js API Routes"
        AUTH[Auth Routes]
        CHAT[Chat Routes]
        DOC[Document Routes]
        ADMIN[Admin Routes]
    end

    subgraph "Services Core"
        RAG[RAG Pipeline]
        AUTH_LIB[Auth Library]
        DOC_LIB[Document Parser]
    end

    subgraph "Base de données"
        DB[(SQLite / PostgreSQL)]
    end

    subgraph "IA"
        SDK[z-ai-web-dev-sdk]
    end

    UI --> ZU
    UI --> RQ
    RQ --> AUTH
    RQ --> CHAT
    RQ --> DOC
    RQ --> ADMIN

    AUTH --> AUTH_LIB
    CHAT --> RAG
    DOC --> DOC_LIB
    DOC --> RAG

    AUTH_LIB --> DB
    CHAT --> DB
    DOC --> DB
    RAG --> DB

    RAG --> SDK
    DOC_LIB --> DB
```

### Pipeline RAG détaillé

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant API as Chat API
    participant RAG as RAG Pipeline
    participant DB as Base de données
    participant LLM as Modèle IA

    U->>API: Envoyer un message
    API->>DB: Stocker message utilisateur
    API->>RAG: Recherche sémantique(query, workspace)
    RAG->>DB: Récupérer tous les chunks du workspace
    RAG->>RAG: Générer embedding de la question
    RAG->>RAG: Calculer similarité cosinus
    RAG->>RAG: Trier et sélectionner top-K
    RAG-->>API: Retourner contextes pertinents
    API->>RAG: Construire prompt avec contexte
    RAG-->>API: Retourner prompt complet
    API->>DB: Récupérer historique conversation
    API->>LLM: Appeler IA avec prompt + historique
    LLM-->>API: Retourner réponse générée
    API->>DB: Stocker message assistant
    API-->>U: Retourner réponse + sources
```

### Composants principaux

- **Frontend** : Application Next.js 16 avec App Router, composants shadcn/ui, état géré par Zustand, requêtes serveur via TanStack Query
- **Backend** : Routes API Next.js avec middleware d'authentification JWT, logique métier isolée dans des modules TypeScript
- **RAG Pipeline** : Module autonome gérant le chunking, les embeddings, la recherche sémantique et la construction de prompts
- **Base de données** : Prisma ORM avec SQLite en développement et PostgreSQL en production
- **IA** : Intégration via z-ai-web-dev-sdk pour les appels LLM

---

## 🛠️ Stack Technique

| Catégorie | Technologie | Version | Rôle |
|---|---|---|---|
| **Framework** | Next.js | 16 | Framework fullstack avec App Router |
| **Langage** | TypeScript | 5 | Typage statique |
| **Styling** | Tailwind CSS | 4 | Framework CSS utility-first |
| **UI Components** | shadcn/ui | Latest | Bibliothèque de composants accessibles |
| **Icons** | Lucide React | Latest | Icônes SVG |
| **State** | Zustand | 5 | Gestion d'état client |
| **Server State** | TanStack Query | 5 | Gestion d'état serveur |
| **ORM** | Prisma | 6 | ORM de base de données |
| **Base de données** | SQLite / PostgreSQL | — | Stockage de données |
| **Auth** | JWT (jose) | 6 | Authentification par tokens |
| **Passwords** | bcryptjs | 3 | Hashage de mots de passe |
| **Markdown** | react-markdown + remark-gfm | — | Rendu Markdown |
| **Code Highlight** | react-syntax-highlighter | — | Coloration syntaxique |
| **Charts** | Recharts | 2 | Graphiques et visualisations |
| **Animations** | Framer Motion | 12 | Animations et transitions |
| **File Upload** | react-dropzone | 15 | Upload Drag & Drop |
| **Theme** | next-themes | 0.4 | Mode sombre/clair |
| **PDF Parse** | pdf-parse | 2 | Extraction de texte PDF |
| **DOCX Parse** | mammoth | 1 | Conversion DOCX → texte |
| **XLSX Parse** | xlsx | 0.18 | Lecture de fichiers Excel |
| **Validation** | Zod | 4 | Validation de schémas |
| **Forms** | React Hook Form | 7 | Gestion de formulaires |
| **Dates** | date-fns | 4 | Manipulation de dates |
| **Runtime** | Bun | Latest | Runtime JavaScript rapide |
| **Tests** | Bun Test | Built-in | Tests unitaires |
| **E2E Tests** | Playwright | Latest | Tests de bout en bout |
| **IA SDK** | z-ai-web-dev-sdk | 0.0.17 | Intégration IA |

---

## 📸 Captures d'écran

> L'application propose une interface moderne et intuitive. Voici les principaux écrans :

### Page de connexion
Interface de connexion épurée avec arrière-plan en dégradé, champs de saisie email/mot de passe, et liens vers l'inscription.

### Interface de chat
Interface de chat principal avec sidebar des conversations, zone de messages avec rendu Markdown, code coloré, citations de sources, et panneau latéral de sources.

### Gestion des documents
Tableau de bord des documents avec statistiques, zone d'upload drag & drop, barre de recherche, tableau des documents avec badges de statut, et actions contextuelles.

### Tableau de bord monitoring
Panneau d'administration avec cartes de statistiques, graphiques de volume, indicateurs de santé système, et flux d'activité récente.

---

## 🚀 Démarrage rapide

### Prérequis

- **Node.js** >= 18.0.0 (recommandé : 20+)
- **Bun** >= 1.0.0 (runtime et gestionnaire de paquets)
- **Git** pour cloner le dépôt

### Installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/votre-organisation/kossonou-rag.git
cd kossonou-rag

# 2. Installer les dépendances
bun install

# 3. Configurer les variables d'environnement
cp .env.example .env.local
# Éditez .env.local avec vos configurations

# 4. Initialiser la base de données
bun run db:push

# 5. Générer le client Prisma
bun run db:generate

# 6. Lancer le serveur de développement
bun run dev
```

### Accéder à l'application

Ouvrez votre navigateur et accédez à **http://localhost:3000**.

Le premier utilisateur inscrit devient automatiquement administrateur.

### Créer un compte

1. Cliquez sur "Créer un compte" sur la page de connexion
2. Remplissez le formulaire : nom, email, mot de passe (6+ caractères)
3. Cliquez sur "S'inscrire"
4. Vous êtes redirigé vers l'interface de chat

### Premiers pas

1. **Créez un workspace** depuis le sélecteur d'espace de travail
2. **Uploadez des documents** (PDF, DOCX, TXT, MD, XLSX)
3. **Attendez l'indexation** automatique des documents
4. **Posez une question** dans le chat et observez les réponses avec citations

---

## ⚙️ Configuration

### Variables d'environnement

| Variable | Type | Défaut | Description |
|---|---|---|---|
| `DATABASE_URL` | string | `file:./db/dev.db` | URL de connexion à la base de données SQLite |
| `JWT_SECRET` | string | `kossonou-rag-secret-key-2024` | Clé secrète pour la signature des tokens JWT (⚠️ changez en production !) |
| `NEXT_PUBLIC_APP_NAME` | string | `Kossonou RAG` | Nom public de l'application |
| `NEXT_PUBLIC_APP_URL` | string | `http://localhost:3000` | URL publique de l'application |
| `NODE_ENV` | string | `development` | Environnement : `development`, `production`, `test` |

### Exemple `.env.local`

```env
# Base de données
DATABASE_URL="file:./db/dev.db"

# Sécurité
JWT_SECRET="votre-cle-secrete-tres-longue-et-complexe-ici"

# Application
NEXT_PUBLIC_APP_NAME="Kossonou RAG"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

### Configuration pour la production

Pour la production avec PostgreSQL :

```env
DATABASE_URL="postgresql://user:password@host:5432/kossonou_rag?schema=public"
JWT_SECRET="remplacez-par-une-cle-secrete-de-64-caracteres-minimum"
NEXT_PUBLIC_APP_URL="https://votre-domaine.com"
NODE_ENV="production"
```

---

## 🐳 Déploiement avec Docker

### Dockerfile

Un fichier `Dockerfile` optimisé avec multi-stage build est inclus pour un déploiement containerisé :

```dockerfile
# Stage 1 : Installation des dépendances
FROM oven/bun:1 AS deps
WORKDIR /app
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

# Stage 2 : Build
FROM oven/bun:1 AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bun run generate
ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run build

# Stage 3 : Production
FROM oven/bun:1 AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT=3000
CMD ["bun", "server.js"]
```

### Docker Compose (Production)

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/kossonou_rag
      - JWT_SECRET=your-production-secret-key
      - NODE_ENV=production
      - NEXT_PUBLIC_APP_URL=https://your-domain.com
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: kossonou_rag
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

### Commandes Docker

```bash
# Build l'image
docker build -t kossonou-rag .

# Lancer en mode développement
docker compose up -d

# Voir les logs
docker compose logs -f

# Arrêter
docker compose down

# Supprimer les volumes (⚠️ supprime les données)
docker compose down -v
```

---

## 📚 API Documentation

Toutes les API suivent un format de réponse standardisé :

```json
{
  "success": true,
  "data": { ... },
  "error": "Optionnel: message d'erreur"
}
```

### Authentification

Toutes les routes protégées nécessitent un header `Authorization: Bearer <token>`.

#### POST `/api/auth/register` — Inscription

Crée un nouveau compte. Le premier utilisateur inscrit devient administrateur.

```json
// Request
{
  "email": "user@example.com",
  "name": "Jean Dupont",
  "password": "SecurePass123!"
}

// Response 200
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "clx...",
      "email": "user@example.com",
      "name": "Jean Dupont",
      "role": "admin"
    }
  }
}
```

| Code | Description |
|---|---|
| 200 | Inscription réussie |
| 400 | Données manquantes ou mot de passe trop court |
| 409 | Email déjà utilisé |
| 500 | Erreur serveur |

#### POST `/api/auth/login` — Connexion

```json
// Request
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

// Response 200
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": "...", "email": "...", "name": "...", "role": "admin" }
  }
}
```

| Code | Description |
|---|---|
| 200 | Connexion réussie |
| 400 | Email ou mot de passe manquant |
| 401 | Identifiants invalides ou compte désactivé |

#### GET `/api/auth/me` — Profil utilisateur

_Nécessite : Header Authorization_

```json
// Response 200
{
  "success": true,
  "data": {
    "id": "clx...",
    "email": "user@example.com",
    "name": "Jean Dupont",
    "role": "admin",
    "isActive": true
  }
}
```

### Documents

#### GET `/api/documents?workspaceId=xxx` — Lister les documents

_Nécessite : Auth + workspaceId en query_

#### POST `/api/documents` — Uploader un document

_Nécessite : Auth + FormData avec `file` et `workspaceId`_

#### GET `/api/documents/:id` — Détails d'un document

_Nécessite : Auth_

#### DELETE `/api/documents/:id` — Supprimer un document

_Nécessite : Auth_

#### POST `/api/documents/:id/process` — Lancer l'indexation

_Nécessite : Auth_

### Conversations

#### GET `/api/conversations` — Lister les conversations

_Nécessite : Auth_

#### POST `/api/conversations` — Créer une conversation

_Nécessite : Auth_

#### GET `/api/conversations/:id` — Détails d'une conversation

_Nécessite : Auth_

#### DELETE `/api/conversations/:id` — Supprimer une conversation

_Nécessite : Auth_

### Chat

#### POST `/api/chat` — Envoyer un message

_Nécessite : Auth_

```json
// Request
{
  "conversationId": "clx...", // optionnel, crée une nouvelle conversation si absent
  "message": "Qu'est-ce que la RGPD ?",
  "workspaceId": "clx..."      // optionnel, pour activer RAG
}

// Response 200
{
  "success": true,
  "data": {
    "conversationId": "clx...",
    "message": {
      "role": "assistant",
      "content": "La RGPD est le Règlement Général...",
      "sources": [
        { "content": "La RGPD...", "documentId": "clx...", "score": 0.92 }
      ],
      "tokenCount": 150
    }
  }
}
```

### Admin

#### GET `/api/admin/users` — Lister les utilisateurs

_Nécessite : Auth + Rôle Admin_

#### GET `/api/admin/stats` — Statistiques du tableau de bord

_Nécessite : Auth + Rôle Admin_

#### GET/PUT `/api/admin/settings` — Paramètres de l'application

_Nécessite : Auth + Rôle Admin_

---

## 🧪 Tests

### Structure des tests

```
src/lib/__tests__/       # Tests unitaires des bibliothèques core
├── auth.test.ts         # Tests d'authentification (bcrypt, JWT)
├── rag.test.ts          # Tests du pipeline RAG (chunking, embeddings, similarité, prompts)
└── documents.test.ts    # Tests de traitement de documents (validation, extraction)

src/app/api/__tests__/   # Tests d'intégration API
└── auth.test.ts         # Tests des routes d'authentification

tests/e2e/               # Tests End-to-End (Playwright)
├── setup.ts             # Configuration Playwright
├── auth.spec.ts         # Flow d'authentification complet
├── chat.spec.ts         # Interface de chat
└── documents.spec.ts    # Gestion des documents
```

### Lancer les tests unitaires

```bash
# Tous les tests unitaires
bun test

# Tests spécifiques
bun test src/lib/__tests__/auth.test.ts
bun test src/lib/__tests__/rag.test.ts
bun test src/lib/__tests__/documents.test.ts

# Tests avec watch mode
bun test --watch

# Tests avec verbose output
bun test --verbose
```

### Lancer les tests E2E

```bash
# Installer Playwright (première fois)
bun add -D @playwright/test
npx playwright install chromium

# Lancer tous les tests E2E
npx playwright test

# Lancer en mode headed (avec navigateur visible)
npx playwright test --headed

# Lancer avec UI de debug
npx playwright test --ui

# Voir le rapport HTML
npx playwright show-report
```

### Couverture des tests

| Module | Tests | Couverture |
|---|---|---|
| Auth (bcrypt) | 8 | Hashage, vérification, cas limites |
| Auth (JWT) | 8 | Création, vérification, tokens invalides, falsification |
| RAG Chunking | 11 | Découpage, recouvrement, cas limites |
| RAG Embeddings | 7 | Dimensions, normalisation, déterminisme |
| RAG Similarité | 9 | Cosinus, orthogonalité, vecteurs nuls |
| RAG Prompts | 8 | Avec/sans contexte, règles, formatage |
| Documents Validation | 20 | Types MIME, tailles, limites |
| Documents Extraction | 11 | Texte, Markdown, encodage, caractères spéciaux |
| API Auth | 21 | Validation, formatage, Authorization |
| **Total** | **~90 unit + 21 API + ~25 E2E** | — |

---

## 🔒 Sécurité

### Mesures de sécurité implémentées

1. **Authentification forte** : Mots de passe hashés avec bcrypt (12 rounds), tokens JWT signés avec HS256
2. **Expiration des tokens** : Les tokens JWT expirent après 7 jours
3. **Validation des entrées** : Toutes les entrées utilisateur sont validées côté serveur
4. **RBAC** : Deux rôles (admin, user) avec vérification systématique des permissions
5. **Protection contre les uploads malveillants** : Validation stricte des types MIME et tailles de fichiers
6. **Audit logging** : Journalisation de toutes les actions sensibles (connexion, inscription, upload, suppression)
7. **Pas de données sensibles en clair** : Les tokens et mots de passe ne sont jamais stockés en clair
8. **Headers de sécurité** : Configuration de headers HTTP de sécurité recommandés

### Bonnes pratiques recommandées en production

- ⚠️ Changez `JWT_SECRET` par une clé forte (64+ caractères)
- ⚠️ Utilisez HTTPS avec un certificat SSL/TLS
- ⚠️ Utilisez PostgreSQL au lieu de SQLite
- ⚠️ Configurez des backups réguliers de la base de données
- ⚠️ Limitez le taux de requêtes (rate limiting)
- ⚠️ Surveillez les logs d'audit
- ⚠️ Mettez en place un pare-feu d'application web (WAF)

---

## 📝 Licence

Ce projet est sous licence **MIT**. Vous êtes libre de l'utiliser, le modifier et le distribuer.

```
MIT License

Copyright (c) 2025 Kossonou RAG

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🤝 Contribuer

Les contributions sont les bienvenues ! Voici comment participer :

### Processus de contribution

1. **Fork** le projet
2. **Créez une branche** (`git checkout -b feature/nouvelle-fonctionnalite`)
3. **Committez** vos changements (`git commit -m 'Ajout d'une nouvelle fonctionnalité'`)
4. **Pushez** vers la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. **Ouvrez une Pull Request**

### Guidelines

- Respectez le style de code existant (ESLint + Prettier)
- Ajoutez des tests pour toute nouvelle fonctionnalité
- Mettez à jour la documentation si nécessaire
- Commitez avec des messages clairs et descriptifs
- Les PR doivent passer tous les tests (`bun test` + `bun run lint`)

### Structure du code

```
src/
├── app/                    # Routes Next.js (App Router)
│   ├── api/               # API Routes
│   │   ├── auth/          # Authentification
│   │   ├── chat/          # Chat IA
│   │   ├── conversations/ # Gestion des conversations
│   │   ├── documents/     # Gestion des documents
│   │   └── admin/         # Routes administrateur
│   ├── page.tsx           # Page principale
│   └── layout.tsx         # Layout racine
├── components/            # Composants React
│   ├── auth/              # Composants d'authentification
│   ├── chat/              # Composants du chat
│   ├── admin/             # Composants d'administration
│   ├── layout/            # Composants de mise en page
│   └── ui/                # Composants shadcn/ui
├── lib/                   # Bibliothèques utilitaires
│   ├── auth.ts            # Authentification (JWT, bcrypt)
│   ├── rag.ts             # Pipeline RAG
│   ├── documents.ts       # Traitement de documents
│   └── db.ts              # Client Prisma
├── store/                 # Stores Zustand
├── types/                 # Types TypeScript
└── providers/             # Providers React
```

---

<div align="center">

**Développé avec ❤️ par l'équipe Kossonou**

[⭐ Star ce projet](#) · [🐛 Signaler un bug](#) · [💡 Demander une fonctionnalité](#)

</div>

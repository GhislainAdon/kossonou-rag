# API Reference — Kossonou RAG

## Table des matières

- [Généralités](#généralités)
- [Authentification](#authentification)
- [Documents](#documents)
- [Conversations](#conversations)
- [Chat](#chat)
- [Administration](#administration)

---

## Généralités

### URL de base

```
Development:  http://localhost:3000
Production:   https://your-domain.com
```

### Format de réponse

Toutes les réponses suivent ce format :

```json
// Succès
{
  "success": true,
  "data": { ... }
}

// Erreur
{
  "success": false,
  "error": "Description de l'erreur"
}
```

### Authentification

Les routes protégées nécessitent le header :

```
Authorization: Bearer <jwt_token>
```

### Content-Type

- **JSON** : `application/json` pour la plupart des endpoints
- **Multipart** : `multipart/form-data` pour l'upload de fichiers

---

## Authentification

### POST `/api/auth/register`

Inscrit un nouvel utilisateur. Le premier utilisateur inscrit reçoit le rôle `admin`.

#### Request

```json
{
  "email": "user@example.com",
  "name": "Jean Dupont",
  "password": "SecurePass123!"
}
```

| Champ | Type | Requis | Description |
|---|---|---|---|
| `email` | string | ✅ | Adresse email valide |
| `name` | string | ✅ | Nom complet de l'utilisateur |
| `password` | string | ✅ | Mot de passe (minimum 6 caractères) |

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "clxabc123def456",
      "email": "user@example.com",
      "name": "Jean Dupont",
      "role": "admin",
      "avatar": null
    }
  }
}
```

#### Erreurs

| Code | Condition | Message |
|---|---|---|
| 400 | Champ manquant | `"Email, name, and password are required"` |
| 400 | Mot de passe trop court | `"Password must be at least 6 characters"` |
| 409 | Email déjà utilisé | `"An account with this email already exists"` |
| 500 | Erreur serveur | `"Internal server error"` |

---

### POST `/api/auth/login`

Authentifie un utilisateur et retourne un token JWT.

#### Request

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

| Champ | Type | Requis | Description |
|---|---|---|---|
| `email` | string | ✅ | Adresse email |
| `password` | string | ✅ | Mot de passe |

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "clxabc123def456",
      "email": "user@example.com",
      "name": "Jean Dupont",
      "role": "admin",
      "avatar": null
    }
  }
}
```

#### Erreurs

| Code | Condition | Message |
|---|---|---|
| 400 | Champ manquant | `"Email and password are required"` |
| 401 | Utilisateur non trouvé | `"Invalid email or password"` |
| 401 | Mauvais mot de passe | `"Invalid email or password"` |
| 401 | Compte désactivé | `"Account is deactivated"` |
| 500 | Erreur serveur | `"Internal server error"` |

---

### GET `/api/auth/me`

Retourne les informations de l'utilisateur authentifié.

#### Headers

```
Authorization: Bearer <token>
```

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "clxabc123def456",
    "email": "user@example.com",
    "name": "Jean Dupont",
    "role": "admin",
    "avatar": null,
    "isActive": true
  }
}
```

#### Erreurs

| Code | Condition | Message |
|---|---|---|
| 401 | Token manquant/invalide | `"Unauthorized"` |
| 401 | Utilisateur introuvable | `"Unauthorized"` |
| 401 | Compte désactivé | `"Unauthorized"` |
| 500 | Erreur serveur | `"Internal server error"` |

---

## Documents

### GET `/api/documents`

Liste tous les documents d'un workspace.

#### Headers

```
Authorization: Bearer <token>
```

#### Query Parameters

| Paramètre | Type | Requis | Description |
|---|---|---|---|
| `workspaceId` | string | ✅ | ID du workspace |

#### Response `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "clxdoc123",
      "filename": "a1b2c3d4.pdf",
      "originalName": "Rapport Annuel 2024.pdf",
      "mimeType": "application/pdf",
      "size": 5242880,
      "status": "indexed",
      "content": "Texte extrait du document...",
      "chunkCount": 45,
      "workspaceId": "clxws456",
      "uploadedBy": "clxuser789",
      "createdAt": "2025-01-15T10:30:00.000Z",
      "updatedAt": "2025-01-15T10:31:15.000Z",
      "errorMessage": null,
      "uploader": {
        "id": "clxuser789",
        "name": "Jean Dupont",
        "email": "user@example.com"
      }
    }
  ]
}
```

#### Erreurs

| Code | Condition | Message |
|---|---|---|
| 400 | workspaceId manquant | `"workspaceId is required"` |
| 401 | Non authentifié | `"Unauthorized"` |
| 500 | Erreur serveur | `"Internal server error"` |

---

### POST `/api/documents`

Upload un nouveau document.

#### Headers

```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

#### FormData Fields

| Champ | Type | Requis | Description |
|---|---|---|---|
| `file` | File | ✅ | Fichier (PDF, DOCX, XLSX, TXT, MD — max 50 Mo) |
| `workspaceId` | string | ✅ | ID du workspace de destination |

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "clxdoc123",
    "filename": "a1b2c3d4-e5f6.pdf",
    "originalName": "Rapport Annuel 2024.pdf",
    "mimeType": "application/pdf",
    "size": 5242880,
    "status": "pending",
    "workspaceId": "clxws456",
    "uploadedBy": "clxuser789",
    "createdAt": "2025-01-15T10:30:00.000Z"
  }
}
```

#### Erreurs

| Code | Condition | Message |
|---|---|---|
| 400 | Fichier manquant | `"No file provided"` |
| 400 | workspaceId manquant | `"workspaceId is required"` |
| 400 | Type non supporté | `"Unsupported file type: image/png. Allowed types: ..."` |
| 400 | Fichier trop gros | `"File size exceeds maximum limit of 50MB"` |
| 401 | Non authentifié | `"Unauthorized"` |
| 404 | Workspace inexistant | `"Workspace not found"` |
| 500 | Erreur serveur | `"Internal server error"` |

---

### GET `/api/documents/:id`

Récupère les détails d'un document avec ses chunks.

#### Headers

```
Authorization: Bearer <token>
```

#### Path Parameters

| Paramètre | Type | Description |
|---|---|---|
| `id` | string | ID du document |

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "clxdoc123",
    "filename": "a1b2c3d4.pdf",
    "originalName": "Rapport Annuel 2024.pdf",
    "mimeType": "application/pdf",
    "size": 5242880,
    "status": "indexed",
    "content": "Texte complet extrait...",
    "chunkCount": 45,
    "chunks": [
      {
        "id": "clxchunk1",
        "content": "Premier extrait du document...",
        "chunkIndex": 0,
        "embedding": "[0.12, 0.45, ...]",
        "metadata": "{\"charCount\": 480}",
        "createdAt": "2025-01-15T10:31:00.000Z"
      }
    ],
    "uploader": {
      "id": "clxuser789",
      "name": "Jean Dupont",
      "email": "user@example.com"
    }
  }
}
```

#### Erreurs

| Code | Condition | Message |
|---|---|---|
| 401 | Non authentifié | `"Unauthorized"` |
| 404 | Document inexistant | `"Document not found"` |
| 500 | Erreur serveur | `"Internal server error"` |

---

### DELETE `/api/documents/:id`

Supprime un document, ses chunks et son fichier.

#### Headers

```
Authorization: Bearer <token>
```

#### Path Parameters

| Paramètre | Type | Description |
|---|---|---|
| `id` | string | ID du document |

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "clxdoc123"
  }
}
```

#### Erreurs

| Code | Condition | Message |
|---|---|---|
| 401 | Non authentifié | `"Unauthorized"` |
| 404 | Document inexistant | `"Document not found"` |
| 500 | Erreur serveur | `"Internal server error"` |

---

### POST `/api/documents/:id/process`

Lance manuellement le processus d'indexation d'un document.

#### Headers

```
Authorization: Bearer <token>
```

#### Path Parameters

| Paramètre | Type | Description |
|---|---|---|
| `id` | string | ID du document |

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "success": true,
    "chunkCount": 45
  }
}
```

---

## Conversations

### GET `/api/conversations`

Liste toutes les conversations de l'utilisateur authentifié.

#### Headers

```
Authorization: Bearer <token>
```

#### Response `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "clxconv1",
      "title": "Questions sur la RGPD",
      "userId": "clxuser789",
      "workspaceId": "clxws456",
      "createdAt": "2025-01-15T09:00:00.000Z",
      "updatedAt": "2025-01-15T10:30:00.000Z",
      "messages": [
        {
          "content": "Qu'est-ce que la RGPD ?"
        }
      ],
      "workspace": {
        "id": "clxws456",
        "name": "Documentation Juridique"
      }
    }
  ]
}
```

---

### POST `/api/conversations`

Crée une nouvelle conversation.

#### Headers

```
Authorization: Bearer <token>
Content-Type: application/json
```

#### Request

```json
{
  "title": "Nouvelle conversation",
  "workspaceId": "clxws456"
}
```

| Champ | Type | Requis | Description |
|---|---|---|---|
| `title` | string | ❌ | Titre (défaut: "New Chat") |
| `workspaceId` | string | ❌ | Workspace pour activer RAG |

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "clxconv2",
    "title": "Nouvelle conversation",
    "userId": "clxuser789",
    "workspaceId": "clxws456",
    "createdAt": "2025-01-15T11:00:00.000Z",
    "updatedAt": "2025-01-15T11:00:00.000Z"
  }
}
```

---

### GET `/api/conversations/:id`

Récupère une conversation avec tous ses messages.

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "clxconv1",
    "title": "Questions sur la RGPD",
    "messages": [
      {
        "id": "clxmsg1",
        "role": "user",
        "content": "Qu'est-ce que la RGPD ?",
        "tokenCount": 0,
        "createdAt": "2025-01-15T09:00:00.000Z"
      },
      {
        "id": "clxmsg2",
        "role": "assistant",
        "content": "La RGPD (Règlement Général sur la Protection des Données) est...",
        "sources": "[{\"content\": \"...\", \"documentId\": \"clxdoc123\", \"score\": 0.92}]",
        "tokenCount": 150,
        "createdAt": "2025-01-15T09:00:05.000Z"
      }
    ]
  }
}
```

---

### DELETE `/api/conversations/:id`

Supprime une conversation et tous ses messages.

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "clxconv1"
  }
}
```

---

## Chat

### POST `/api/chat`

Envoie un message et reçoit une réponse de l'IA. Si `conversationId` est fourni, le message est ajouté à la conversation existante. Sinon, une nouvelle conversation est créée automatiquement.

#### Headers

```
Authorization: Bearer <token>
Content-Type: application/json
```

#### Request

```json
{
  "conversationId": "clxconv1",
  "message": "Quelles sont les sanctions prévues par la RGPD ?",
  "workspaceId": "clxws456"
}
```

| Champ | Type | Requis | Description |
|---|---|---|---|
| `conversationId` | string | ❌ | ID de conversation existante |
| `message` | string | ✅ | Message de l'utilisateur |
| `workspaceId` | string | ❌ | Workspace pour activer la recherche RAG |

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "conversationId": "clxconv1",
    "message": {
      "role": "assistant",
      "content": "Selon la documentation consultée, les sanctions prévues par la RGPD incluent...",
      "sources": [
        {
          "content": "Les sanctions administratives peuvent atteindre 20 millions d'euros...",
          "documentId": "clxdoc123",
          "score": 0.95
        },
        {
          "content": "Les violations les plus graves peuvent entraîner une amende de 4% du CA...",
          "documentId": "clxdoc456",
          "score": 0.87
        }
      ],
      "tokenCount": 250
    }
  }
}
```

#### Erreurs

| Code | Condition | Message |
|---|---|---|
| 400 | Message manquant | `"Message is required"` |
| 401 | Non authentifié | `"Unauthorized"` |
| 404 | Conversation inexistante | `"Conversation not found"` |
| 500 | Erreur de génération | `"Failed to generate response"` |

---

## Administration

### GET `/api/admin/users`

Liste tous les utilisateurs avec leurs statistiques. **Admin uniquement.**

#### Headers

```
Authorization: Bearer <token> (rôle admin requis)
```

#### Response `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "clxuser1",
      "email": "admin@kossonou.com",
      "name": "Admin User",
      "role": "admin",
      "avatar": null,
      "isActive": true,
      "createdAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-15T10:00:00.000Z",
      "_count": {
        "conversations": 15,
        "documents": 42
      }
    }
  ]
}
```

#### Erreurs

| Code | Condition | Message |
|---|---|---|
| 401 | Non authentifié | `"Unauthorized"` |
| 403 | Pas admin | `"Forbidden: Admin access required"` |
| 500 | Erreur serveur | `"Internal server error"` |

---

### GET `/api/admin/stats`

Retourne les statistiques globales de la plateforme. **Admin uniquement.**

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "users": {
      "total": 25,
      "recent": 5
    },
    "documents": {
      "total": 150,
      "indexed": 140,
      "errors": 3,
      "pending": 7,
      "recent": 20
    },
    "conversations": {
      "total": 500,
      "recent": 80,
      "messages": 3500
    },
    "workspaces": {
      "total": 10
    },
    "storage": {
      "totalBytes": 524288000,
      "formatted": "500 MB"
    }
  }
}
```

---

### GET `/api/admin/settings`

Récupère les paramètres de l'application. **Admin uniquement.**

### PUT `/api/admin/settings`

Met à jour les paramètres de l'application. **Admin uniquement.**

#### Request

```json
{
  "aiModel": "gpt-4",
  "temperature": 0.3,
  "maxTokens": 2048,
  "maxFileSize": 52428800,
  "rateLimit": 100
}
```

#### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "key": "ai_settings",
    "value": "{\"aiModel\": \"gpt-4\", ...}"
  }
}
```

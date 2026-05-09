# Kossonou RAG - Frontend Development Worklog

## Task ID: 2 - Frontend Implementation

### Date: 2025-01-15

### Summary
Built the complete frontend for the Kossonou RAG SaaS application using Next.js 16, TypeScript, Tailwind CSS 4, shadcn/ui, Zustand, Framer Motion, and other modern libraries. The application features a full authentication flow, chat interface, document management, user management, monitoring dashboard, and settings pages.

---

### Files Created (19 files)

#### Types
1. **`src/types/index.ts`** - TypeScript interfaces for User, Conversation, Message, Source, Document, Workspace, MonitoringStats, and chart data types

#### Providers
2. **`src/providers/theme-provider.tsx`** - ThemeProvider wrapping next-themes with attribute="class" and defaultTheme="system"

#### Stores (Zustand)
3. **`src/store/auth-store.ts`** - Auth state management with login, register, logout, fetchUser, checkAuth, token persistence in localStorage
4. **`src/store/app-store.ts`** - App state for current view, sidebar toggle, workspace selection
5. **`src/store/chat-store.ts`** - Chat state for conversations, messages, streaming content, file upload, CRUD operations with API calls

#### Layout
6. **`src/components/layout/app-shell.tsx`** - Main app shell with collapsible sidebar (280px), glassmorphism effect, conversation list, workspace selector, navigation, user menu, top header with search/theme toggle/notifications, mobile sheet support, Framer Motion animations

#### Auth Pages
7. **`src/components/auth/login-view.tsx`** - Beautiful login page with gradient background, floating animations, email/password fields, show/hide password, loading states, error handling via toast
8. **`src/components/auth/register-view.tsx`** - Registration page with name/email/password/confirm fields, real-time password strength indicator (5-level), password requirement checks, matching validation

#### Chat Interface
9. **`src/components/chat/welcome-screen.tsx`** - Welcome screen with gradient logo, app description, 4 suggestion cards in grid layout, subtle animations
10. **`src/components/chat/message-bubble.tsx`** - Message component with user/assistant styles, ReactMarkdown rendering with remark-gfm, syntax-highlighted code blocks with copy button (react-syntax-highlighter), source citations, timestamps, Framer Motion entrance animations
11. **`src/components/chat/message-list.tsx`** - Scrollable message container with auto-scroll-to-bottom, typing indicator with animated dots, streaming message support
12. **`src/components/chat/source-panel.tsx`** - Right sidebar panel (320px) showing source cards with relevance scores, document names, excerpts, color-coded by relevance, click-to-highlight
13. **`src/components/chat/chat-view.tsx`** - Full chat interface with auto-expanding textarea, file attachment UI, Enter/Shift+Enter shortcuts, send/cancel buttons, source panel toggle, new chat button, streaming indicator

#### Admin Interface
14. **`src/components/admin/documents-page.tsx`** - Document management with stats cards, drag-and-drop upload (react-dropzone), progress bars, search/filter, documents table with status badges, type icons, action dropdowns
15. **`src/components/admin/users-page.tsx`** - User management with stats cards, search, user table with avatars, role/status badges, activate/deactivate actions
16. **`src/components/admin/monitoring-page.tsx`** - AI monitoring dashboard with stats cards, conversations area chart, document usage bar chart, response time area chart (recharts), system health indicators, recent activity feed
17. **`src/components/admin/settings-page.tsx`** - Settings with 4 tabs (General, AI Models, Security, API Keys), form controls, model/temperature/token configuration, rate limiting, session management, API key table

#### Updated Files
18. **`src/app/page.tsx`** - Main page with auth state check, auth view transitions, app shell integration, view routing
19. **`src/app/layout.tsx`** - Updated with ThemeProvider, QueryClientProvider, metadata for "Kossonou RAG", proper wrapper hierarchy
20. **`src/app/globals.css`** - Custom scrollbar styles, animation keyframes (fade-in, slide-in, shimmer), glassmorphism utilities, dark mode prose overrides, recharts tooltip styling

---

### Design System Applied
- **Primary Color**: Emerald/green (#10b981) throughout all components
- **No blue/indigo** used as primary
- **Glassmorphism**: backdrop-blur effects on sidebar and header
- **Animations**: Framer Motion for page transitions, sidebar animations, message entrance, typing indicator
- **Dark/Light Mode**: Full support via next-themes with CSS variables
- **Responsive**: Mobile-first with breakpoints, sheet sidebar on mobile
- **Typography**: Geist font family

### Packages Installed
- react-dropzone (15.0.0)
- remark-gfm (4.0.1)
- rehype-highlight (7.0.2)

### Lint Status
✅ `bun run lint` passes with zero errors

### Dev Server Status
✅ Compiles successfully, all routes render without errors

---

## Task ID: 3 - Docker, CI/CD & Configuration

### Date: 2025-01-15

### Summary
Set up the complete Docker, CI/CD, and configuration infrastructure for the Kossonou RAG project. This includes multi-stage Dockerfiles for production and development, docker-compose files for orchestrating services (PostgreSQL, Redis, Qdrant), environment configuration files, GitHub Actions CI/CD pipelines, and .gitignore updates.

---

### Files Created (10 files)

#### Docker
1. **`Dockerfile`** - Multi-stage production build: (1) deps stage with `bun install --frozen-lockfile`, (2) builder stage that runs `generate` and `build`, (3) runner stage as a minimal Alpine image with non-root `nextjs` user, copies standalone build, Prisma client, uploads, and static assets. Exposes port 3000.

2. **`Dockerfile.dev`** - Development Dockerfile using `oven/bun:1-alpine` with git installed, runs `bun install` (non-frozen), creates uploads/db directories, exposes port 3000, runs `bun run dev`.

#### Docker Compose
3. **`docker-compose.yml`** - Production compose with 4 services:
   - `app`: Builds from Dockerfile, depends on postgres (healthy) and redis (healthy), connects to all infrastructure via `kossonou-network`
   - `postgres`: PostgreSQL 16 Alpine with health check (`pg_isready`), persistent volume
   - `redis`: Redis 7 Alpine with health check (`redis-cli ping`), persistent volume
   - `qdrant`: Qdrant vector database (latest), ports 6333/6334, persistent volume
   - Named volumes for postgres-data, redis-data, qdrant-data, uploads, db
   - Bridge network `kossonou-network`

4. **`docker-compose.dev.yml`** - Development compose with:
   - `app`: Builds from Dockerfile.dev with volume mount (`.:/app`) and anonymous volume for node_modules, SQLite database URL
   - `postgres`: PostgreSQL 16 for optional dev use
   - `redis`: Redis 7 for optional dev use
   - Named volumes for postgres-dev and app-uploads
   - Bridge network `kossonou-dev`

#### Configuration
5. **`.env.example`** - Comprehensive environment template with sections for Database, Authentication (JWT), Redis, Qdrant, AI/LLM (OpenAI + Ollama), App settings, Upload limits, Rate limiting, and Security (CORS, sessions).

6. **`.env`** - Active development environment with SQLite database URL, JWT secret, dev mode, app name, file size limit, and upload directory.

7. **`.dockerignore`** - Excludes node_modules, .next, .git, env files, markdown files, docker-compose files, Dockerfiles, IDE folders, coverage, and nyc output from Docker context.

#### CI/CD
8. **`.github/workflows/ci.yml`** - GitHub Actions CI pipeline triggered on push to main/develop and PRs to main:
   - **lint** job: checkout, setup Bun, install, lint, type check (`tsc --noEmit`)
   - **build** job (depends on lint): checkout, setup Bun, install, build, upload standalone artifacts
   - **test** job (depends on lint): checkout, setup Bun, install, run tests

9. **`.github/workflows/cd.yml`** - GitHub Actions CD pipeline triggered on push to main:
   - Sets up Docker Buildx
   - Logs into GitHub Container Registry (ghcr.io)
   - Builds and pushes Docker image with `latest` and SHA tags, GHA caching
   - Placeholder deploy step for server configuration

#### Updated Files
10. **`.gitignore`** - Updated with comprehensive ignore rules: dependencies, Next.js, production, env files, debug logs, Prisma DB files, uploads (with .gitkeep exception), IDE files, Docker overrides, Vercel, TypeScript build info, and project-specific ignores.

11. **`uploads/.gitkeep`** - Empty file to preserve uploads directory in version control.

---

### Infrastructure Architecture
- **Development**: SQLite + local filesystem, optional PostgreSQL/Redis via docker-compose.dev.yml
- **Production**: PostgreSQL 16 + Redis 7 + Qdrant vector DB, orchestrated via docker-compose.yml
- **CI/CD**: GitHub Actions with Bun runtime, Docker Buildx, GHCR for container registry
- **Container Security**: Non-root user (nextjs:1001) in production, minimal Alpine base image
- **Health Checks**: PostgreSQL (`pg_isready`) and Redis (`redis-cli ping`) with 10s intervals

---

## Task ID: 4 - Tests & Documentation

### Date: 2025-01-15

### Summary
Created comprehensive test suites (unit, integration, E2E) and extensive documentation (README in French, architecture docs, API reference, deployment guide) for the Kossonou RAG project. All 111 unit/integration tests pass with zero lint errors.

---

### Files Created (10 files)

#### Unit Tests
1. **`src/lib/__tests__/auth.test.ts`** — 21 tests covering password hashing (bcrypt), JWT token creation/verification (jose), edge cases (empty strings, invalid tokens, tampered tokens, wrong secrets, token expiry), and Bearer header extraction.

2. **`src/lib/__tests__/rag.test.ts`** — 35 tests covering text chunking (paragraph splitting, sentence splitting, overlap, CRLF handling, empty input, maxChunkSize compliance, content preservation), embedding generation (384 dimensions, normalization, determinism, unicode), cosine similarity (identical/orthogonal/opposite/zero vectors, dimension mismatch), and prompt building (with/without context, multiple documents, special characters, rules inclusion).

3. **`src/lib/__tests__/documents.test.ts`** — 36 tests covering file validation (5 allowed MIME types, 10+ rejected types, 50MB size limit, edge cases), text extraction from buffers (plain text, markdown, unicode, empty, large content, special characters, tabs), and MIME type detection mapping.

#### API Integration Tests
4. **`src/app/api/__tests__/auth.test.ts`** — 21 tests covering login validation logic, register validation (email normalization, password length, duplicate detection, first-user-admin logic), auth/me token handling, request/response format validation, and error response patterns.

#### E2E Test Specs (Playwright)
5. **`tests/e2e/setup.ts`** — Playwright configuration with multi-browser testing (Chromium, Mobile Chrome, Safari), headed/headless modes, video/screenshot on failure, and web server auto-start.

6. **`tests/e2e/auth.spec.ts`** — 8 E2E tests covering login page display, form toggle, validation errors, registration flow, login with credentials, auth persistence across reloads, and logout.

7. **`tests/e2e/chat.spec.ts`** — 7 E2E tests covering welcome screen, message input, conversation creation, AI response verification, sidebar integration, source panel toggle, and new chat creation.

8. **`tests/e2e/documents.spec.ts`** — 7 E2E tests covering documents page navigation, upload area display, stats cards, search/filter, status badges, file type icons, and mobile responsive view.

#### Documentation
9. **`README.md`** — Comprehensive README in French (~1500 words) with badges, table of contents, detailed sections: À propos (RAG explanation, target users, value proposition), Fonctionnalités (6 categories × feature tables), Architecture (Mermaid diagrams: system overview, RAG pipeline sequence), Stack Technique (full technology table), Démarrage rapide (step-by-step), Configuration (env vars table), Docker deployment (Dockerfile + docker-compose), API documentation (all endpoints with request/response examples), Tests (structure, coverage table, commands), Sécurité (measures + production recommendations), Licence (MIT), Contribuer (guidelines).

10. **`docs/ARCHITECTURE.md`** — Detailed technical architecture document (~2000 words) covering: system overview (3-layer architecture), component diagram (Mermaid), data flows (chat message flow, document upload flow step-by-step), database schema (ER diagram with all 8 models), RAG pipeline deep-dive (chunking algorithm, embedding generation, semantic search, prompt construction, LLM invocation), API design principles (response format, HTTP codes, auth middleware, validation pattern), authentication flow (register/login/verify with code walkthrough), file upload flow (11-step detailed pipeline), error handling strategy (5-layer approach with code patterns).

11. **`docs/API.md`** — Complete API reference (~1500 words) documenting all endpoints: Auth (POST register, POST login, GET me), Documents (GET list, POST upload, GET/:id, DELETE/:id, POST/:id/process), Conversations (GET list, POST create, GET/:id, DELETE/:id), Chat (POST with RAG), Admin (GET users, GET stats, GET/PUT settings). Each endpoint includes: headers, request body, response examples, error codes table.

12. **`docs/DEPLOYMENT.md`** — Production deployment guide (~1200 words) covering: local development setup, production deployment steps (code prep, env config, PostgreSQL setup, DB init, build, PM2, Nginx reverse proxy), Docker deployment (Dockerfile, docker-compose with health checks, Caddy), environment configuration (all variables with dev/staging/prod examples), database management (SQLite→PostgreSQL migration, backup scripts), scaling considerations (CPU/RAM/storage estimates, horizontal scaling architecture diagram), monitoring (health checks, metrics, logs, update procedures), troubleshooting (common issues with solutions).

#### Updated Files
13. **`package.json`** — Added test scripts: `test` (bun test src/), `test:unit`, `test:api`, `test:e2e` (Playwright), `test:all`.

---

### Test Results
- **Unit Tests**: 90 tests across 3 files — ✅ All pass
- **API Integration Tests**: 21 tests — ✅ All pass
- **Total**: 111 tests, 978 expect() calls, 0 failures
- **Lint**: ✅ Zero ESLint errors
- **E2E Tests**: Ready to run with `npx playwright test` (requires @playwright/test installation)

### Test Coverage Summary
| Module | Tests | Key Areas |
|---|---|---|
| Auth (bcrypt) | 8 | Hash, verify, salts, empty strings, format |
| Auth (JWT) | 8 | Create, verify, invalid, tamper, expiry |
| Auth (extract) | 4 | Bearer header parsing edge cases |
| RAG Chunking | 11 | Paragraphs, sentences, overlap, CRLF, empty |
| RAG Embeddings | 7 | Dimensions, normalization, determinism |
| RAG Similarity | 9 | Cosine math, edge cases, vector ops |
| RAG Prompts | 8 | Context, rules, formatting, edge cases |
| Documents Validate | 20 | MIME types, sizes, limits, edge cases |
| Documents Extract | 11 | Buffer parsing, unicode, special chars |
| Documents Detect | 5 | MIME mapping verification |
| API Auth | 21 | Validation, response format, headers |

---

## Task ID: r3-r5 - Backend Security & Multi-Provider LLM Support

### Date: 2025-01-15

### Summary
Implemented comprehensive backend security improvements (Zod validation on all API routes, RBAC workspace membership verification) and added multi-provider LLM support (OpenAI, Claude, Ollama, Z.AI built-in fallback). Also fixed conversation listing to include messageCount and updated seed data with LLM provider settings.

---

### Files Created (2 files)

1. **`src/lib/validations.ts`** — Zod validation schemas for all API routes:
   - `loginSchema`: email (valid, max 254) + password (min 6, max 128)
   - `registerSchema`: email + name (min 1, max 100, trimmed) + password
   - `chatMessageSchema`: message (min 1, max 10000) + optional conversationId/workspaceId
   - `createConversationSchema`: optional title (max 200) + optional workspaceId
   - `processDocumentSchema`: documentId (min 1)
   - `updateSettingsSchema`: settings as Record<string, string> with value max 10000
   - Exported TypeScript types via `z.infer<>`

2. **`src/lib/llm.ts`** — Multi-provider LLM abstraction layer:
   - `LLMConfig` interface: provider, apiUrl, apiKey, model, temperature, maxTokens
   - `LLMMessage` interface: role + content
   - `LLMResponse` interface: content, provider, model, usage (optional)
   - `getLLMConfig()`: Reads settings from AppSettings table, supports openai/claude/ollama/zai
   - `callOpenAI()`: OpenAI Chat Completions API with Bearer auth
   - `callClaude()`: Anthropic Messages API with x-api-key + anthropic-version headers
   - `callOllama()`: Local Ollama /api/chat endpoint (no auth needed)
   - `callZAI()`: Built-in z-ai-web-dev-sdk fallback
   - `callLLM()`: Main entry point — dispatches to configured provider, falls back to Z.AI on failure
   - `getAvailableProviders()`: Returns list of all providers with configured status and available models

---

### Files Updated (8 files)

3. **`src/app/api/auth/login/route.ts`** — Added Zod `loginSchema.safeParse(body)` validation, returns 400 with `fieldErrors` on failure. Removed manual `if (!email || !password)` check (now handled by Zod).

4. **`src/app/api/auth/register/route.ts`** — Added Zod `registerSchema.safeParse(body)` validation. Removed manual email/name/password presence checks and password length check (all handled by Zod).

5. **`src/app/api/chat/route.ts`** — Three major changes:
   - **Zod validation**: Added `chatMessageSchema.safeParse(body)` validation
   - **Removed duplicate user message**: Comment noting that frontend store sends optimistic messages, so backend no longer creates a duplicate user message record
   - **Multi-provider LLM**: Replaced direct `ZAI.create()` call with `callLLM(messages)`, now uses token usage from LLM response when available
   - **RBAC**: Added workspace membership check when `workspaceId` is provided (403 if not admin and not member)

6. **`src/app/api/conversations/route.ts`** — Two changes:
   - **GET**: Changed from `include: { messages: { take: 1 } }` to `include: { _count: { select: { messages: true } } }`, transforms response to include `messageCount` field
   - **POST**: Added Zod `createConversationSchema.safeParse(body)` validation

7. **`src/app/api/documents/route.ts`** — Added RBAC workspace membership verification:
   - **GET**: After parsing workspaceId, fetches workspace with members filtered by userId. Returns 404 if workspace not found, 403 if user is not admin and not a workspace member.
   - **POST**: Same membership check before allowing file upload.

8. **`src/app/api/documents/[id]/route.ts`** — Added RBAC to both GET and DELETE:
   - After finding the document, checks `workspaceMember` for `document.workspaceId + userId`. Returns 403 if user is not admin and not a workspace member.

9. **`src/app/api/documents/[id]/process/route.ts`** — Added same RBAC workspace membership check before allowing document re-processing.

10. **`src/app/api/admin/settings/route.ts`** — Added Zod `updateSettingsSchema.safeParse(body)` validation on PUT endpoint.

11. **`seed.ts`** — Refactored seed script:
    - Settings section now runs independently of admin user creation (uses `upsert` instead of `create`)
    - Added 5 new LLM settings: `llm_provider` (zai), `ollama_api_url` (localhost:11434), `ollama_model` (llama3), `openai_model` (gpt-4o), `claude_model` (claude-sonnet-4-20250514)
    - Total: 13 app settings

### New API Route Created

12. **`src/app/api/admin/llm/route.ts`** — Admin LLM management endpoint:
    - **GET**: Returns list of all available providers with `id`, `name`, `models[]`, `configured` status. Admin-only (403 for non-admins).
    - **POST**: Test endpoint — sends a message to the currently configured LLM provider and returns the response. Useful for admin testing. Admin-only.

---

### Security Improvements Summary
| Area | Before | After |
|---|---|---|
| Login validation | Manual `if (!email)` | Zod schema with email format + length limits |
| Register validation | Manual checks | Zod schema with all constraints |
| Chat input validation | Manual `typeof` check | Zod schema (max 10000 chars) |
| Document access | Any authenticated user | Workspace membership verified |
| Document deletion | Any authenticated user | Workspace membership verified |
| Document processing | Any authenticated user | Workspace membership verified |
| Chat with workspace | No workspace check | Membership verified for workspace-scoped chats |
| Settings update | Manual type check | Zod record validation |
| Conversation create | No validation | Zod schema validation |

### LLM Provider Architecture
```
callLLM(messages)
  ├── getLLMConfig() → reads AppSettings table
  ├── switch(provider):
  │   ├── 'openai' → callOpenAI() → falls back to Z.AI on error
  │   ├── 'claude' → callClaude() → falls back to Z.AI on error
  │   ├── 'ollama' → callOllama() → falls back to Z.AI on error
  │   └── 'zai'    → callZAI() (built-in SDK)
  └── Returns LLMResponse { content, provider, model, usage }
```

### Lint Status
✅ `bun run lint` passes with zero errors

### Dev Server Status
✅ Compiles successfully, all routes render without errors

### Database
✅ Schema unchanged (no migration needed)
✅ Seed ran successfully — 13 app settings ensured

---

## Task ID: r1-r2-r6-r7 - Frontend Store & Component Fixes

### Date: 2025-01-15

### Summary
Fixed critical frontend bugs in auth/chat stores, types, documents page, message bubble, and settings page. All changes align with the backend API contract (`{ success: boolean, data: any }` response format) and properly handle Authorization headers on every request.

---

### Files Updated (6 files)

#### 1. **`src/store/auth-store.ts`** — Auth header helper + token validation fix
   - Added `authHeaders()` helper function at the top that reads token from localStorage and adds `Authorization: Bearer <token>` header to all requests
   - Updated `login()` to use `authHeaders()` and unwrap `json.data` for token/user
   - Updated `register()` to use `authHeaders()` and unwrap `json.data`
   - Updated `fetchUser()` to use `authHeaders()` and handle 401 responses (auto-logout)
   - Fixed `checkAuth()`: Instead of blindly setting `isAuthenticated = true`, now calls `fetchUser()` to validate the token against the backend

#### 2. **`src/store/chat-store.ts`** — Complete rewrite
   - Added `authHeaders()` helper for all API calls
   - `fetchConversations()`: Added auth headers, unwraps `json.data`, handles 401 with auto-logout
   - `createConversation()`: Added auth headers, title defaults to "New Chat", unwraps `json.data`
   - `selectConversation()`: Fixed endpoint from `/api/conversations/${id}/messages` to `/api/conversations/${id}`, unwraps `json.data` with nested `messages[]`, parses `JSON.parse(m.sources)` for source data, updates conversation messageCount in list
   - `sendMessage()`: Fixed request body field from `content` to `message`, handles JSON response (not streaming), creates conversation with `content.slice(0, 80)`, workspaceId passed as `null` fallback
   - `deleteConversation()`: Added missing auth headers on DELETE request
   - All parameters updated: `workspaceId` now optional in both `sendMessage` and `createConversation`

#### 3. **`src/types/index.ts`** — Interface alignment with backend
   - `User`: Changed `avatarUrl?: string` → `avatar: string | null`, added `isActive: boolean`, `updatedAt?: string`
   - `Conversation`: Changed `workspaceId: string` → `workspaceId: string | null`, added `workspace?: { id: string; name: string } | null`
   - `Message`: Added `"system"` to role union type
   - `Source`: Changed to match backend — `id`, `documentId`, `documentName?: string`, `relevanceScore`, `excerpt`, `content?: string`, `score?: number`
   - `Document`: Complete rewrite — `filename`, `originalName`, `mimeType`, `size`, `status`, `content?`, `chunkCount`, `workspaceId`, `uploadedBy`, `uploader?`, `createdAt`, `updatedAt`, `errorMessage?`

#### 4. **`src/components/admin/documents-page.tsx`** — Connected to real API (no mock data)
   - Removed all mock data (`mockDocuments`, static `stats` array)
   - Added real API integration with auth headers from `useAuthStore`
   - `fetchDocuments()`: GET `/api/documents?workspaceId=<id>` → `json.data`
   - `fetchStats()`: GET `/api/admin/stats` → falls back to computed stats from document list
   - `uploadFile()`: Uses `XMLHttpRequest` for real upload progress tracking with `FormData` to POST `/api/documents`, sets `Authorization` header on XHR
   - `handleDelete()`: DELETE `/api/documents/{id}` with auth headers, loading states
   - `handleReindex()`: POST `/api/documents/{id}/process` with auth headers, optimistic status update to "processing"
   - Auto-polling every 5 seconds when processing/pending documents exist
   - No-workspace empty state
   - Loading skeleton state
   - Error message display in table for documents with `errorMessage`
   - All document property references updated: `originalName || filename`, `mimeType`, `createdAt`

#### 5. **`src/components/chat/message-bubble.tsx`** — CodeBlock dark mode fix
   - Imported `useTheme` from `next-themes`
   - Fixed `CodeBlock`: Changed `const [isDark] = useState(true)` → `const { resolvedTheme } = useTheme(); const isDark = resolvedTheme === "dark"`
   - Removed useless `useMemo` wrapper (`processedContent`) — uses `content` directly throughout
   - Removed unused `useMemo` import

#### 6. **`src/components/admin/settings-page.tsx`** — AI Providers tab with real API integration
   - Renamed "AI Models" tab to "AI Providers"
   - Replaced static `AIModelsSettings` with fully interactive `AIProvidersSettings`:
     - **Provider selector**: OpenAI, Claude (Anthropic), Ollama (Local) with icons
     - **Dynamic fields**: API Key (hidden for Ollama), API URL (required for Ollama, optional for others), Model dropdown
     - **Model lists per provider**: OpenAI (gpt-4o, gpt-4o-mini, gpt-4, gpt-4-turbo, gpt-3.5-turbo), Claude (3 Opus/Sonnet/Haiku), Ollama (llama3, mistral, codellama, phi3)
     - **Temperature slider**: Range 0-2 with step 0.1, visual Precise/Balanced/Creative labels
     - **Max Tokens input**: 256-8192 range
   - **Save button**: PUTs to `/api/admin/settings` with all LLM config fields
   - **Test button**: POSTs to `/api/admin/llm` with current config + test message, shows response in colored box (green for success, red for error)
   - **Auto-fetch on mount**: GET `/api/admin/settings` → pre-populates form fields
   - Added `Skeleton` import for loading state
   - Each provider change auto-selects first model and clears API key for Ollama

---

### Lint Status
✅ `bun run lint` passes with zero errors

### Dev Server Status
✅ Compiles successfully, all routes render without errors

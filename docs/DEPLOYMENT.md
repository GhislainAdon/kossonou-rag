# Guide de Déploiement — Kossonou RAG

## Table des matières

- [Développement local](#développement-local)
- [Déploiement en production](#déploiement-en-production)
- [Déploiement avec Docker](#déploiement-avec-docker)
- [Configuration de l'environnement](#configuration-de-lenvironnement)
- [Base de données](#base-de-données)
- [Considerations de mise à l'échelle](#considerations-de-mise-à-léchelle)
- [Monitoring et maintenance](#monitoring-et-maintenance)
- [Dépannage](#dépannage)

---

## Développement local

### Prérequis

- **Node.js** >= 18.0.0
- **Bun** >= 1.0.0
- **Git**
- (Optionnel) **Docker** pour la base de données PostgreSQL

### Installation pas à pas

```bash
# 1. Cloner le dépôt
git clone https://github.com/votre-organisation/kossonou-rag.git
cd kossonou-rag

# 2. Installer les dépendances
bun install

# 3. Configurer les variables d'environnement
cp .env.example .env.local

# 4. Initialiser la base de données SQLite
bun run db:push
bun run db:generate

# 5. (Optionnel) Seeder la base de données avec des données de test
# bun run db:seed

# 6. Lancer le serveur de développement
bun run dev

# 7. Ouvrir http://localhost:3000 dans le navigateur
```

### Commandes de développement

```bash
# Serveur de développement (port 3000)
bun run dev

# Linting
bun run lint

# Tests unitaires
bun test

# Tests avec watch
bun test --watch

# Base de données
bun run db:push       # Pousser le schéma vers la DB
bun run db:generate   # Générer le client Prisma
bun run db:migrate    # Créer une migration
bun run db:reset      # Réinitialiser la DB
```

### Structure des fichiers de développement

```
.env.local          # Variables d'environnement locales (gitignored)
prisma/schema.prisma # Schéma de base de données
db/dev.db           # Base de données SQLite (gitignored)
uploads/            # Fichiers uploadés (gitignored)
.next/              # Build Next.js (gitignored)
```

---

## Déploiement en production

### Prérequis pour la production

- Serveur avec Node.js 18+ ou Bun 1.0+
- Base de données PostgreSQL 14+
- Nom de domaine avec certificat SSL/TLS
- (Recommandé) Reverse proxy (Nginx, Caddy)

### Étapes de déploiement

#### 1. Préparer le code

```bash
# Cloner le dépôt en production
git clone https://github.com/votre-organisation/kossonou-rag.git /opt/kossonou-rag
cd /opt/kossonou-rag

# Installer les dépendances de production
bun install --production
```

#### 2. Configurer l'environnement

Créer le fichier `.env.local` :

```env
# Production Database
DATABASE_URL="postgresql://dbuser:strong_password@localhost:5432/kossonou_rag?schema=public"

# Security - CHANGEZ CETTE VALEUR !
JWT_SECRET="generez-une-cle-secrete-de-64-caracteres-ici-avec-un-generateur"

# Application
NEXT_PUBLIC_APP_NAME="Kossonou RAG"
NEXT_PUBLIC_APP_URL="https://votre-domaine.com"
NODE_ENV="production"
```

#### 3. Configurer PostgreSQL

```bash
# Connexion PostgreSQL
sudo -u postgres psql

# Créer la base de données
CREATE DATABASE kossonou_rag;
CREATE USER dbuser WITH PASSWORD 'strong_password';
GRANT ALL PRIVILEGES ON DATABASE kossonou_rag TO dbuser;

# Quitter
\q
```

#### 4. Initialiser la base de données

```bash
# Adapter le DATABASE_URL pour Prisma avec le mot de passe
export DATABASE_URL="postgresql://dbuser:strong_password@localhost:5432/kossonou_rag?schema=public"

# Pousser le schéma
bun run db:push

# Générer le client
bun run db:generate
```

#### 5. Build de l'application

```bash
bun run build
```

#### 6. Lancer en production

```bash
# Créer le dossier d'uploads
mkdir -p uploads

# Lancer avec PM2 (recommandé)
bun add -g pm2
pm2 start ecosystem.config.js

# Ou directement
NODE_ENV=production bun .next/standalone/server.js
```

#### 7. Configurer le reverse proxy (Nginx)

```nginx
server {
    listen 80;
    server_name votre-domaine.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name votre-domaine.com;

    ssl_certificate /path/to/fullchain.pem;
    ssl_certificate_key /path/to/privkey.pem;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Upload size limit
    client_max_body_size 60M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Déploiement avec Docker

### Dockerfile

Un Dockerfile multi-stage est disponible pour des images optimisées :

```dockerfile
# Stage 1: Dépendances
FROM oven/bun:1 AS deps
WORKDIR /app
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile --production=false

# Stage 2: Build
FROM oven/bun:1 AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bun run db:generate
ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run build

# Stage 3: Production
FROM oven/bun:1 AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

RUN mkdir -p /app/uploads && chown nextjs:nodejs /app/uploads

USER nextjs
EXPOSE 3000
ENV PORT=3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:3000/ || exit 1

CMD ["bun", "server.js"]
```

### Docker Compose (Production complète)

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:${DB_PASSWORD}@db:5432/kossonou_rag?schema=public
      - JWT_SECRET=${JWT_SECRET}
      - NEXT_PUBLIC_APP_URL=${APP_URL}
      - NODE_ENV=production
    volumes:
      - uploads_data:/app/uploads
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: kossonou_rag
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d kossonou_rag"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: unless-stopped

  # Optionnel: Reverse proxy avec Caddy
  caddy:
    image: caddy:2-alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile
      - caddy_data:/data
      - caddy_config:/config
    depends_on:
      - app
    restart: unless-stopped

volumes:
  postgres_data:
  uploads_data:
  caddy_data:
  caddy_config:
```

### Fichier `.env` pour Docker Compose

```env
# Database
DB_PASSWORD=change-this-to-a-strong-password

# Security
JWT_SECRET=change-this-to-a-64-character-secret-key

# Application
APP_URL=https://votre-domaine.com
```

### Commandes Docker

```bash
# Build et démarrage
docker compose up -d --build

# Logs
docker compose logs -f app
docker compose logs -f db

# Redémarrer un service
docker compose restart app

# Arrêter
docker compose down

# Supprimer volumes (⚠️ données perdues)
docker compose down -v

# Mise à jour
git pull
docker compose up -d --build
```

### Initialisation de la DB dans Docker

```bash
# Exécuter les migrations dans le conteneur app
docker compose exec app bun run db:push
docker compose exec app bun run db:generate

# Ou initialiser au premier démarrage avec un script init
docker compose exec db psql -U postgres -c "CREATE DATABASE kossonou_rag;"
```

---

## Configuration de l'environnement

### Variables d'environnement complètes

| Variable | Type | Défaut | Requis | Description |
|---|---|---|---|---|
| `DATABASE_URL` | string | `file:./db/dev.db` | ✅ | URL de connexion Prisma |
| `JWT_SECRET` | string | `kossonou-rag-secret-key-2024` | ✅ | Clé secrète JWT (⚠️ changer en prod) |
| `NEXT_PUBLIC_APP_NAME` | string | `Kossonou RAG` | ❌ | Nom de l'application |
| `NEXT_PUBLIC_APP_URL` | string | `http://localhost:3000` | ❌ | URL publique |
| `NODE_ENV` | string | `development` | ❌ | `development` / `production` |
| `PORT` | number | `3000` | ❌ | Port du serveur |

### Configuration recommandée par environnement

#### Développement

```env
DATABASE_URL="file:./db/dev.db"
JWT_SECRET="dev-secret-not-for-production"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

#### Staging

```env
DATABASE_URL="postgresql://staging_user:password@staging-db:5432/kossonou_rag_staging"
JWT_SECRET="staging-secret-key-change-in-production"
NEXT_PUBLIC_APP_URL="https://staging.kossonou.com"
NODE_ENV="production"
```

#### Production

```env
DATABASE_URL="postgresql://prod_user:STRONG_PASSWORD@prod-db:5432/kossonou_rag"
JWT_SECRET="<64-character-random-secret>"
NEXT_PUBLIC_APP_URL="https://app.kossonou.com"
NODE_ENV="production"
```

### Générer un JWT_SECRET sécurisé

```bash
# Avec OpenSSL
openssl rand -base64 48

# Avec Node.js
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"

# Avec Bun
bun -e "console.log(crypto.randomBytes(48).toString('base64'))"
```

---

## Base de données

### SQLite (Développement)

Par défaut, le projet utilise SQLite pour le développement. La base est stockée dans `db/dev.db`.

```bash
# Réinitialiser la base SQLite
rm db/dev.db
bun run db:push
```

### PostgreSQL (Production)

Pour la production, PostgreSQL est recommandé pour :

- Meilleures performances en concurrence
- Support des transactions ACID
- Scalabilité horizontale
- Sauvegardes plus robustes

#### Migration de SQLite vers PostgreSQL

```bash
# 1. Exporter les données SQLite
bun run scripts/export-sqlite.ts > dump.json

# 2. Configurer DATABASE_URL pour PostgreSQL
export DATABASE_URL="postgresql://user:pass@host:5432/dbname"

# 3. Pousser le schéma
bun run db:push

# 4. Importer les données
bun run scripts/import-pg.ts < dump.json
```

#### Sauvegardes PostgreSQL

```bash
# Sauvegarde complète
pg_dump kossonou_rag > backup_$(date +%Y%m%d_%H%M%S).sql

# Restauration
psql kossonou_rag < backup_20250115_103000.sql

# Sauvegarde automatisée (crontab)
# Tous les jours à 3h du matin
0 3 * * * pg_dump kossonou_rag | gzip > /backups/kossonou_rag_$(date +\%Y\%m\%d).sql.gz
```

---

## Considerations de mise à l'échelle

### CPU

- **Minimum** : 1 vCPU (développement, petit déploiement)
- **Recommandé** : 2-4 vCPU (production)
- **Scaling** : Le pipeline RAG est CPU-intensive (embeddings), ajoutez des vCPU pour de meilleures performances

### Mémoire

- **Minimum** : 512 MB RAM
- **Recommandé** : 2-4 GB RAM
- **Scaling** : Chaque requête de chat consomme ~50-100 MB. Planifiez en fonction du trafic attendu.

### Stockage

- **Documents** : Les fichiers uploadés sont stockés dans `/uploads/`. Taille max : 50 Mo par fichier.
- **Base de données** : Les embeddings vectoriels sont stockés en JSON. Prévoyez ~1 Ko par chunk.
- **Estimation** : Pour 1000 documents de 5 Mo avec 100 chunks chacun = ~100 Mo de données vectorielles.

### Mise à l'échelle horizontale

Pour scaler au-delà d'un seul serveur :

1. **Base de données** : Utiliser PostgreSQL externe (RDS, Cloud SQL, etc.)
2. **Stockage de fichiers** : Migrer vers S3-compatible (MinIO, AWS S3)
3. **Sessions** : JWT est stateless, pas de souci de session
4. **Load balancer** : Nginx, HAProxy, ou Cloud Load Balancer
5. **CDN** : Pour les assets statiques

### Architecture scalable

```
                    ┌──────────────┐
                    │  Load Balancer│
                    └──────┬───────┘
                           │
                ┌──────────┼──────────┐
                │          │          │
         ┌──────┴──┐ ┌────┴───┐ ┌────┴───┐
         │ Server 1│ │Server 2│ │Server 3│
         └────┬────┘ └────┬───┘ └────┬───┘
              │           │          │
              └───────────┼──────────┘
                          │
              ┌───────────┼───────────┐
              │           │           │
        ┌─────┴────┐ ┌───┴────┐ ┌────┴─────┐
        │PostgreSQL│ │  S3    │ │  Redis   │
        │  (DB)    │ │(Files) │ │ (Cache)  │
        └──────────┘ └────────┘ └──────────┘
```

---

## Monitoring et maintenance

### Health Check

Un endpoint de health check est disponible :

```bash
curl http://localhost:3000/api/health
```

### Métriques à surveiller

| Métrique | Source | Seuil d'alerte |
|---|---|---|
| Temps de réponse chat | API logs | > 30 secondes |
| Erreurs d'indexation | DB `status=error` | > 5% des documents |
| Utilisation CPU | Serveur | > 80% pendant 5 min |
| Utilisation mémoire | Serveur | > 90% pendant 5 min |
| Espace disque | Serveur | > 90% |
| Connexions DB | PostgreSQL | > 80% du max |

### Logs

```bash
# Logs du serveur Next.js
pm2 logs kossonou-rag

# Logs PostgreSQL
sudo tail -f /var/log/postgresql/postgresql-16-main.log

# Logs Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Logs Docker
docker compose logs -f --tail=100
```

### Mises à jour

```bash
# Mise à jour du code
git pull origin main
bun install
bun run db:push
bun run build
pm2 restart kossonou-rag

# Ou avec Docker
docker compose pull
docker compose up -d --build
```

---

## Dépannage

### Problèmes courants

#### Port 3000 déjà utilisé

```bash
# Trouver le processus
lsof -i :3000
# Tuer le processus
kill -9 <PID>
```

#### Erreur de connexion à la base de données

```bash
# Vérifier que PostgreSQL tourne
sudo systemctl status postgresql

# Tester la connexion
psql $DATABASE_URL -c "SELECT 1"

# Vérifier l'URL dans .env.local
```

#### Erreur de build Next.js

```bash
# Nettoyer et rebuild
rm -rf .next
bun run build
```

#### Documents ne s'indexent pas

```bash
# Vérifier les logs
docker compose logs app | grep "index"

# Vérifier le dossier uploads
ls -la uploads/

# Relancer l'indexation manuellement via l'API
curl -X POST http://localhost:3000/api/documents/:id/process \
  -H "Authorization: Bearer <token>"
```

#### Erreur "prisma client not generated"

```bash
bun run db:generate
# Si ça ne marche pas
rm -rf node_modules/.prisma
bun run db:generate
```

### Support

Pour toute question ou problème, consultez :

- 📖 [Documentation technique](./ARCHITECTURE.md)
- 📚 [Référence API](./API.md)
- 🐛 Ouvrir une issue sur GitHub

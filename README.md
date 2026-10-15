# NavAI — Monorepo Architecture

NavAI is an AI-powered career enablement platform featuring:
1. **Resume Builder** — Real-time interactive resume drafting and PDF/DOCX generation.
2. **AI Interview (Voice-to-Voice)** — Real-time simulated interviews with speech synthesis and performance analysis.
3. **Resume Screening** — ATS scoring, job description matching, and candidate evaluation reports.
4. **AI Question Generator** — Tailored interview question sets based on role, seniority, and technical topics.
5. **Admin Portal & API** — Role-based platform management, analytics, user administration, and audit telemetry.

---

## 1. Monorepo Directory Structure

The repository is organized into isolated, independently deployable workspaces:

```text
NavAI/                         # Private GitHub repository
│
├── user-app/                  # User Portal frontend (Cloudflare Pages)
│   ├── public/                # Static public assets (fonts, icons, graphics)
│   ├── src/                   # React 18 application source code
│   │   ├── components/        # UI components (Builder, Interview, Screener, etc.)
│   │   ├── contexts/          # AuthContext, CreditContext, ThemeContext, SidebarContext
│   │   ├── services/          # Client API & storage integrations
│   │   └── utils/             # Voice synthesis, scoring engines, client helpers
│   ├── package.json           # User Portal dependencies (Vite 4, React 18, Tailwind)
│   ├── vite.config.js         # User Portal build & proxy configuration
│   ├── tailwind.config.js     # User Portal styling tokens
│   └── .env.example           # Documented safe client environment variables
│
├── admin-app/                 # Admin Portal frontend (Cloudflare Pages)
│   ├── public/                # Admin static assets
│   ├── src/                   # React 18 Admin Portal source code
│   │   ├── components/        # Admin UI widgets, tables, modals, badges
│   │   ├── contexts/          # AdminAuthContext, ThemeContext
│   │   ├── layouts/           # AdminLayout, AdminSidebar, AdminTopNav
│   │   ├── pages/             # 14 administrative management & analytics screens
│   │   └── services/          # Authenticated Worker API client
│   ├── package.json           # Admin Portal dependencies (Vite 5, React 18, Lucide)
│   ├── vite.config.js         # Admin Portal build configuration
│   ├── tailwind.config.js     # Admin charcoal/emerald theme configuration
│   └── .env.example           # Documented admin client environment variables
│
├── worker/                    # Shared Backend API (Cloudflare Workers)
│   ├── src/                   # Cloudflare Worker source code
│   │   ├── index.ts           # Root router and request dispatcher
│   │   ├── config.ts          # Environment typing and allowed origins
│   │   ├── middleware/        # CORS, Supabase Auth JWT verification, RBAC, rate limiting
│   │   ├── routes/admin/      # Admin endpoints (users, resumes, screenings, analytics, etc.)
│   │   └── services/          # Supabase client & immutable audit log service
│   ├── package.json           # Worker dependencies and scripts
│   ├── tsconfig.json          # TypeScript configuration
│   ├── wrangler.toml          # Cloudflare Worker configuration & KV bindings
│   └── .env.example           # Worker secrets specification
│
├── shared/                    # Reusable Domain Contracts & Utilities
│   ├── types/                 # Canonical TypeScript contracts (AdminRole, KPIs, etc.)
│   ├── validation/            # Pure input sanitization & pagination schemas
│   ├── index.ts               # Shared package entrypoint
│   └── package.json           # Workspace package definition (@navai/shared)
│
├── supabase/                  # Supabase Database & Edge Functions
│   ├── functions/             # Supabase Edge Functions (ai-gateway, storage-manager)
│   ├── migrations/            # Version-controlled PostgreSQL schema & RLS migrations
│   └── .env.example           # Supabase environment variables reference
│
├── docs/                      # Architecture, Security & Deployment Guides
├── .github/workflows/         # Path-filtered CI/CD automation
├── package.json               # Monorepo root workspace configuration
├── package-lock.json          # Unified lockfile
├── .gitignore                 # Monorepo ignore rules (strictly excludes secrets & dist)
└── README.md
```

---

## 2. Quickstart & Local Development

### Prerequisites
- **Node.js** >= 18.0.0 (Node 20 recommended)
- **npm** >= 9.0.0

### Installation
Install all dependencies across all workspaces with a single command from the root:
```bash
npm install
```

### Local Development Servers
Run any workspace independently or concurrently:

```bash
# Run User Portal (http://localhost:3000)
npm run dev:user

# Run Admin Portal (http://localhost:3001)
npm run dev:admin

# Run Cloudflare Worker Backend API (http://localhost:8787)
npm run dev:worker
```

Alternatively, `cd` into any workspace and run its local scripts:
```bash
cd user-app && npm run dev
cd admin-app && npm run dev
cd worker && npm run dev
```

---

## 3. Production Builds

Each workspace can be built independently without requiring builds of unrelated applications:

```bash
# Build User Portal -> outputs to user-app/dist/
npm run build:user

# Build Admin Portal -> outputs to admin-app/dist/
npm run build:admin

# Typecheck Worker Backend -> runs TypeScript validation
npm run build:worker

# Build all projects in sequence
npm run build
```

---

## 4. Cloudflare Deployment Architecture

The monorepo is architected for **three independent Cloudflare deployments** connected to the single private GitHub repository:

| Deployment | Target Platform | Root Directory | Build Command | Output Directory | Recommended Custom Domain |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **User Portal** | Cloudflare Pages | `/` (or `user-app`) | `npm run build:user` | `user-app/dist` | `navai.com` |
| **Admin Portal** | Cloudflare Pages | `/` (or `admin-app`) | `npm run build:admin` | `admin-app/dist` | `admin.navai.com` |
| **Backend API** | Cloudflare Workers | `worker` | `npx wrangler deploy` | N/A | `api.navai.com` |

### Deployment A: User Portal (Cloudflare Pages)
1. In Cloudflare Dashboard, go to **Compute (Workers & Pages)** > **Create application** > **Pages** > **Connect to Git**.
2. Select your private **NavAI** GitHub repository.
3. Configure **Build Settings**:
   - **Framework preset**: `None` / `Vite`
   - **Root directory**: `/` (repository root)
   - **Build command**: `npm run build:user`
   - **Build output directory**: `user-app/dist`
4. Set **Environment Variables** (Production):
   - `VITE_SUPABASE_URL`: `https://qognagsxisqkczdvukgu.supabase.co`
   - `VITE_SUPABASE_ANON_KEY`: `<your-supabase-anon-key>`
5. Click **Save and Deploy**.

*(Alternative configuration with Root Directory = `user-app`: Build command = `npm run build`, Output directory = `dist`. Both approaches are fully supported).*

---

### Deployment B: Admin Portal (Cloudflare Pages)
1. In Cloudflare Dashboard, go to **Compute (Workers & Pages)** > **Create application** > **Pages** > **Connect to Git**.
2. Select your private **NavAI** GitHub repository.
3. Configure **Build Settings**:
   - **Framework preset**: `None` / `Vite`
   - **Root directory**: `/` (repository root)
   - **Build command**: `npm run build:admin`
   - **Build output directory**: `admin-app/dist`
4. Set **Environment Variables** (Production):
   - `VITE_SUPABASE_URL`: `https://qognagsxisqkczdvukgu.supabase.co`
   - `VITE_SUPABASE_ANON_KEY`: `<your-supabase-anon-key>`
   - `VITE_API_BASE_URL`: `https://api.navai.com`
5. Click **Save and Deploy**.

---

### Deployment C: Backend API (Cloudflare Workers)
Deploy using Wrangler CLI from the `worker` directory or via GitHub Actions:
```bash
cd worker
npx wrangler deploy
```

#### Worker Secrets Configuration:
Store privileged secrets securely in Cloudflare (never expose these in git or client code):
```bash
cd worker
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put SUPABASE_ANON_KEY
```

Non-sensitive variables are configured in [wrangler.toml](file:///c:/Users/chowd/Desktop/NavAi/worker/wrangler.toml):
- `ENVIRONMENT`: `production`
- `ALLOWED_ORIGINS`: `https://navai.com,https://admin.navai.com`
- `SUPABASE_URL`: `https://qognagsxisqkczdvukgu.supabase.co`

---

## 5. Shared Code Resolution

Shared TypeScript types and pure input validation functions reside in [shared/](file:///c:/Users/chowd/Desktop/NavAi/shared):
- [shared/types/index.ts](file:///c:/Users/chowd/Desktop/NavAi/shared/types/index.ts): Domain models, role definitions (`super_admin`, `admin`, etc.), KPI structures, and audit interfaces.
- [shared/validation/schemas.ts](file:///c:/Users/chowd/Desktop/NavAi/shared/validation/schemas.ts): Pagination helpers, input sanitization, and date range validators.

### How Applications Import Shared Code:
1. **Via Path Alias**: Both `user-app` and `admin-app` configure `@shared` and `shared` aliases in their Vite configuration:
   ```ts
   import { ALLOWED_TIME_RANGES } from '@shared/validation/schemas';
   ```
2. **Via Relative Imports**: Both applications and the worker resolve relative path traversal outside their directory:
   ```ts
   import { parsePaginationParams } from '../../../shared/validation/schemas';
   ```
3. **Via Workspace Resolution**: `@navai/shared` is declared as an npm workspace package.

Both Vite configurations explicitly allow file serving from parent directories (`server.fs.allow: ['..']`), ensuring zero build-time or runtime resolution failures.

---

## 6. Security Principles

1. **Client-Side Safety**:
   - Zero backend secrets (such as `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, or `GROQ_API_KEY`) are bundled into either frontend.
   - Frontend builds contain strictly public `VITE_` variables and public anonymous tokens.
2. **Authoritative Server Enforcement**:
   - The Cloudflare Worker validates all incoming bearer JWTs via Supabase Auth and strictly enforces Role-Based Access Control (RBAC).
   - Admin routes require verified `admin` or `super_admin` permissions in database profiles.
3. **CORS Isolation**:
   - The Worker validates the `Origin` header against an explicit origin allowlist (`https://navai.com`, `https://admin.navai.com`).
   - CORS rejection blocks untrusted browser clients from accessing API endpoints.
4. **Immutable Audit Trails**:
   - Security-sensitive actions (role changes, user suspensions, credit updates) are recorded immutably in PostgreSQL with IP and correlation tracking.

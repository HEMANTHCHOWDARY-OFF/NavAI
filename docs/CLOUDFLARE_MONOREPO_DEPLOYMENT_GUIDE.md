# Cloudflare Independent Monorepo Deployment Guide

This guide describes how to configure and deploy the **NavAI** monorepo to Cloudflare with three isolated, independently deployable services from a single private GitHub repository.

---

## 1. Architecture Overview

```text
Private GitHub Repo: NavAI
       │
       ├── user-app/  ──────► Cloudflare Pages (navai.com)
       ├── admin-app/ ──────► Cloudflare Pages (admin.navai.com)
       ├── worker/    ──────► Cloudflare Workers (api.navai.com)
       └── shared/    ──────► Bundled at build time into consumers
```

---

## 2. Deployment A: User Portal (Cloudflare Pages)

### Platform
- **Service**: Cloudflare Pages
- **Recommended Custom Domain**: `navai.com` (or preview `*.pages.dev`)

### Step-by-Step Setup
1. Open [Cloudflare Dashboard](https://dash.cloudflare.com) and navigate to **Workers & Pages**.
2. Click **Create Application** > **Pages** > **Connect to Git**.
3. Choose your Git account, select the private repository **`NavAI`**, and click **Begin setup**.
4. Configure the **Build Settings**:
   - **Project Name**: `navai-user-portal`
   - **Production Branch**: `main` (or active production branch)
   - **Framework Preset**: `None` or `Vite`
   - **Root Directory**: `/` *(monorepo root)*
   - **Build Command**: `npm run build:user`
   - **Build Output Directory**: `user-app/dist`
5. Expand **Environment Variables** (Production & Preview):
   | Variable | Value / Notes |
   | :--- | :--- |
   | `NODE_VERSION` | `20` |
   | `VITE_SUPABASE_URL` | `https://qognagsxisqkczdvukgu.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | *(Your Supabase publishable anon key)* |
   | `VITE_GEMINI_MODEL` | `gemini-3.5-flash-lite` |
   | `VITE_GROQ_MODEL` | `openai/gpt-oss-120b` |
   | `VITE_GROQ_WHISPER_MODEL` | `whisper-large-v3-turbo` |
   | `VITE_OPENROUTER_DEFAULT_MODEL`| `qwen/qwen3.8-27b:free` |
6. Click **Save and Deploy**.

*(Alternative configuration with Root Directory = `user-app`: Build command: `npm run build`, Build output directory: `dist`).*

---

## 3. Deployment B: Admin Portal (Cloudflare Pages)

### Platform
- **Service**: Cloudflare Pages
- **Recommended Custom Domain**: `admin.navai.com` (or preview `*.pages.dev`)

### Step-by-Step Setup
1. In Cloudflare Dashboard, go to **Workers & Pages**.
2. Click **Create Application** > **Pages** > **Connect to Git**.
3. Select the same private repository **`NavAI`**.
4. Configure the **Build Settings**:
   - **Project Name**: `navai-admin-portal`
   - **Production Branch**: `main`
   - **Framework Preset**: `None` or `Vite`
   - **Root Directory**: `/` *(monorepo root)*
   - **Build Command**: `npm run build:admin`
   - **Build Output Directory**: `admin-app/dist`
5. Expand **Environment Variables**:
   | Variable | Value / Notes |
   | :--- | :--- |
   | `NODE_VERSION` | `20` |
   | `VITE_SUPABASE_URL` | `https://qognagsxisqkczdvukgu.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | *(Your Supabase publishable anon key)* |
   | `VITE_API_BASE_URL` | `https://api.navai.com` *(Cloudflare Worker URL)* |
6. Click **Save and Deploy**.

---

## 4. Deployment C: Backend API (Cloudflare Workers)

### Platform
- **Service**: Cloudflare Workers
- **Recommended Custom Domain**: `api.navai.com` (or `navai-api.<account>.workers.dev`)

### Deployment via Wrangler CLI:
```bash
# Navigate to worker directory
cd worker

# Login to Cloudflare account (if not already authenticated)
npx wrangler login

# Deploy Worker
npx wrangler deploy
```

### Storing Sensitive Backend Secrets
Execute the following commands to securely set secrets in Cloudflare Worker runtime (never commit these values):
```bash
cd worker
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put SUPABASE_ANON_KEY
```

### Environment Configuration in `wrangler.toml`:
```toml
name = "navai-api"
main = "src/index.ts"
compatibility_date = "2024-03-01"
compatibility_flags = ["nodejs_compat"]

[vars]
ENVIRONMENT = "production"
ALLOWED_ORIGINS = "https://navai.com,https://admin.navai.com"
SUPABASE_URL = "https://qognagsxisqkczdvukgu.supabase.co"
```

---

## 5. Preventing Duplicate Deployments

To ensure that changes to one subproject do not trigger deployments of unaffected applications:

### Option A: Cloudflare Pages Build Filter Script (Recommended for Cloudflare Git integration)
Cloudflare Pages provides the `pages.ignore.build` hook or Build Watch Paths:
In Cloudflare Pages Project Settings:
- Go to **Settings** > **Builds & deployments** > **Build watch paths**.
- For User Portal: specify `user-app/` and `shared/`.
- For Admin Portal: specify `admin-app/` and `shared/`.

### Option B: GitHub Actions Monorepo CI/CD
The repository includes [.github/workflows/ci.yml](file:///c:/Users/chowd/Desktop/NavAi/.github/workflows/ci.yml) which uses path filters (`dorny/paths-filter`) to conditionally trigger CI builds only for modified subprojects:
- Changes in `user-app/**` or `shared/**` -> runs `build-user-app`.
- Changes in `admin-app/**` or `shared/**` -> runs `build-admin-app`.
- Changes in `worker/**` or `shared/**` -> runs `verify-worker`.

---

## 6. Pre-Flight Verification Checklist

- [x] `npm run build:user` completes with code 0.
- [x] `npm run build:admin` completes with code 0.
- [x] `npm run build:worker` passes TypeScript checks with 0 errors.
- [x] Zero backend secrets found in frontend distribution bundles (`dist/`).
- [x] Shared modules resolve across both path aliases (`@shared/*`) and relative paths (`../../../shared/*`).
- [x] Database migrations remain intact in `supabase/migrations/`.
- [x] All existing features, business logic, and UI components preserved.

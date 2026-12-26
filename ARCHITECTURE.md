# NavAI Architecture Specification

> **Status:** Phase 1 Analysis (awaiting approval before generating `architecture.html`).  
> **Scope:** Grounded strictly in repository source code, manifests, migrations, and config files.  
> **Conventions:**  
> - `ASSUMED` = inferred from config/comments/docs but not directly verifiable from code/runtime alone.  
> - `PROPOSED` = referenced as optional, planned, or recommended, but not currently active/bound.  
> - Secret values are **never** included; only environment variable **names** are listed.

---

## 1. High-Level Topology

NavAI is an npm/pnpm monorepo (`package.json`, `pnpm-workspace.yaml`) deploying **two React SPAs** and a **single Cloudflare Worker backend** (with two SQLite-backed Durable Objects and a Workers AI binding). Persistence is split across **Supabase PostgreSQL + Private Storage**, **Firebase Cloud Firestore** (for Roadmaps), and **Upstash Redis** (for L1 caching and distributed rate limiting).

```
End Users (Browser) ──► /          (user-app SPA)  ──┐
Admin Staff (Browser) ─► /admin/*   (admin-app SPA) ─┼─► Cloudflare Worker ("navai")
                                                     │     ├── ASSETS (static SPAs)
                                                     │     ├── /api/auth/session/*
                                                     │     ├── /api/ai/*  + /api/tts
                                                     │     ├── /api/admin/*
                                                     │     ├── QuotaCoordinator DO (singleton)
                                                     │     ├── InterviewSessionDO (per session)
                                                     │     └── Workers AI binding (Llama + Aura-1 TTS)
                                                     │
                                     ┌───────────────┼───────────────┬──────────────────┐
                                     ▼               ▼               ▼                  ▼
                              Upstash Redis    Supabase Cloud   AI Providers    Firebase Cloud
                              (L1 Cache &      (Auth, Postgres, (Gemini, Groq,  (Firestore Roadmaps
                               Rate Limit)      Storage, Edge    OpenRouter,     + Analytics; direct
                                                Functions)       etc.)           from user-app)
```

---

## 2. Clients

| Component | Technology | Responsibility | Connects To | Proof (Files) |
|---|---|---|---|---|
| **User Web Portal** (`navai-user-app`) | React 18, Vite 4, Tailwind CSS, React Router v6, Zustand, TanStack Query, `@xyflow/react`, `pdfjs-dist`, `docx`, `@react-pdf/renderer`, `html2pdf.js`, `three` | Landing page, auth/onboarding, Resume Builder, Resume Screener & standalone report view, AI Interview workspace (voice & text), Learning Roadmaps (library, AI generator, custom graph builder), support ticket submission, credit balance UI, maintenance screen. | Worker API (`/api/ai/*`, `/api/tts`, `/api/auth/session/*`), Supabase Auth/Postgres/Storage/Realtime/Edge Functions directly, Firebase Firestore & Analytics directly, browser `localStorage`/`sessionStorage`, dev-only `/__navai_local_state`. | `user-app/package.json`, `user-app/src/main.jsx`, `user-app/src/utils/aiClient.js`, `user-app/src/utils/supabaseClient.js`, `user-app/src/utils/firebaseClient.js`, `user-app/src/services/roadmapService.js`, `user-app/src/services/storage.js`, `user-app/src/services/creditService.js`, `user-app/src/services/deviceSessionService.js`, `user-app/src/services/screeningReportService.js`, `user-app/src/services/supportService.js`, `user-app/src/services/systemSettingsService.js` |
| **Admin Web Portal** (`navai-admin-app`) | React 18, Vite 5, Tailwind CSS, React Router v6 (`basename="/admin"`), Zustand, TanStack Query | Mission-control dashboard: overview KPIs, user management (suspend/reactivate), login/session analytics, AI usage monitoring, payments ledger view, analytics reports, support ticket desk, audit logs, RBAC role management, system settings. Includes `directAdminFallback` for when the Worker is offline/5xx in dev. | Worker Admin API (`/api/admin/*`, `/api/health`), Supabase Auth & Postgres directly (via `directAdminFallback.js`), dev-only `/__navai_local_state`. | `admin-app/package.json`, `admin-app/vite.config.js`, `admin-app/src/App.jsx`, `admin-app/src/services/api.js`, `admin-app/src/services/directAdminFallback.js`, `admin-app/src/services/supabaseAdminClient.js` |
| **Mobile App** | — | None present in repository. | — | Confirmed absent from `package.json` workspaces. |
| **Third-Party API Consumers** | — | None detected. Public endpoints are restricted to `/health`, `/api/health`, `/api/ai/health?manifest=1`, and static SEO files (`ai.json`, `llms.txt`, `robots.txt`, `sitemap.xml`). | — | `worker/src/index.ts`, `worker/src/routes/ai-routes.ts`, `user-app/public/` |

---

## 3. Services, Servers & Edge Compute

### 3.1 Cloudflare Worker (`navai`)
- **Tech:** TypeScript, Wrangler v3, `compatibility_date = "2024-03-01"`, `nodejs_compat`.
- **Responsibilities:**
  1. **Unified Static Asset Hosting (`ASSETS`):** Serves `user-app/dist` at `/` and `admin-app/dist` at `/admin/*` with SPA fallback and security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`).
  2. **CORS & Rate Limiting Middleware:** Origin allowlist (`ALLOWED_ORIGINS`), Upstash Redis atomic fixed-window counter → optional KV → isolate in-memory `Map` fallback.
  3. **Auth & RBAC Middleware:** Validates Supabase Bearer JWT via `supabase.auth.getUser(token)`, optionally validates single-device session headers (`X-NavAI-Session-Id`, `X-NavAI-Device-Id`), checks `admin_roles` table & role permissions (`super_admin`, `admin`, `support_admin`, `analyst`, `billing_admin`).
  4. **Single-Device Session API (`/api/auth/session/*`):** `POST claim`, `POST heartbeat`, `GET validate`, `POST logout` delegating to Supabase RPCs.
  5. **AI Gateway API (`/api/ai/*`, manifest in `shared/aiRoutes.js`):**
     - `POST /api/ai/screening`, `/questions`, `/builder`, `/classify`, `/roadmap/generate`, `/roadmap/outline`, `/roadmap/expand-batch`, `/roadmap/enhance`, `GET /api/ai/health`
     - `POST /api/ai/interview/start`, `WS /api/ai/interview/live`, `POST /api/ai/interview/turn`, `/judge`, `/speaker`, `POST /api/ai/evaluate`, `POST /api/ai/stt`
     - Features: local prompt-injection/safety guards, PII redaction (`redact.ts`), L1/L2 caching, priority shedding, credit reserve/commit/refund via Supabase RPCs, multi-provider routing & circuit breakers, JSON repair, 30s screening idempotency map, batched telemetry writer.
  6. **Production TTS (`POST /api/tts`):** Invokes Cloudflare Workers AI `@cf/deepgram/aura-1` returning `audio/mpeg`.
  7. **Admin API (`/api/admin/*`):** Dashboard, users, resumes (60s signed URLs from `navai-files`), screenings, interviews, AI monitoring, payments, analytics, support, audit logs, roles, settings (invalidates Redis + isolate settings caches), auth analytics.
- **Connects To:** `QuotaCoordinator` DO, `InterviewSessionDO`, Workers AI (`AI`), Static Assets (`ASSETS`), Upstash Redis, Supabase Auth/Postgres/Storage, External AI Providers.
- **Proof:** `worker/wrangler.toml`, `worker/package.json`, `worker/src/index.ts`, `worker/src/config.ts`, `shared/aiRoutes.js`, `worker/src/middleware/*`, `worker/src/routes/*`, `worker/src/ai-gateway/*`, `worker/src/services/*`.

### 3.2 Durable Object: `QuotaCoordinator` (Global Singleton)
- **Tech:** Cloudflare SQLite-backed Durable Object (`idFromName('global-quota-coordinator')`).
- **Responsibilities:** Authoritative quota accounting (`quota_minute`, `quota_hour`, `quota_day`, `active_reservations`), per-deployment circuit breaker & 5-min health window (`deployment_health`), interview concurrency/admission reservations (`interview_reservations`), failed-attempt & IP/user abuse counters (`abuse_counters`), adaptive latency target calculation, and in-memory request wait queue (`InMemoryWaitQueue`, max 200 items / 30s TTL).
- **Connects To:** Called internally by Worker `ai-gateway/index.ts`, `routes/ai-interview.ts`, `routes/ai-routes.ts`, and `InterviewSessionDO` (for releasing reservations).
- **Proof:** `worker/wrangler.toml`, `worker/src/ai-gateway/coordinator.ts`, `worker/src/ai-gateway/queue.ts`, `worker/src/ai-gateway/breaker.ts`, `worker/src/ai-gateway/router.ts`, `worker/src/ai-gateway/interviewAdmission.ts`.

### 3.3 Durable Object: `InterviewSessionDO` (Per Session)
- **Tech:** Cloudflare SQLite/KV-backed Durable Object (`idFromName(sessionId)`), WebSockets, DO Alarms.
- **Responsibilities:** Mints and consumes one-time 60s WebSocket tickets (no JWT in WS query string), relays bidirectional audio/transcripts between browser and Gemini Live API (`BidiGenerateContent`), handles `goAway` / disconnect fallback to Text Mode, persists transcript turns to Supabase `interview_transcripts`, runs 15s alarm loop for inactivity/presence checks (2 checks × 30s), releases quota reservation, and commits/refunds session credits (commits if ≥3 AI turns, refunds if 0 turns).
- **Connects To:** Browser WebSocket, Gemini Live API (`wss://generativelanguage.googleapis.com/...`), Supabase `interview_transcripts` & credit RPCs, `QuotaCoordinator` DO.
- **Proof:** `worker/wrangler.toml`, `worker/src/ai-gateway/interviewSessionDo.ts`, `worker/src/routes/ai-interview.ts`.

### 3.4 Supabase Edge Functions (Deno)
| Function | Status | Responsibility | Connects To | Proof |
|---|---|---|---|---|
| `credits-manager` | Active | Server-side credit queries, consumption, plan purchase (hardcoded catalog `STARTER_39`, `PRO_69`, `PREMIUM_99`; no external payment processor), ledger retrieval. | Supabase Auth & Postgres RPCs (`get_user_credits`, `consume_user_credits`, `purchase_user_plan`, `get_user_credit_ledger`). | `supabase/functions/credits-manager/index.ts` |
| `storage-manager` | Active | Enforces retention limits (keeps 2 newest resumes in `resumes` and 2 newest in `generated_questions`) and cleans temporary files from `navai-files`. | Supabase Auth, Postgres, Storage (`navai-files`) using service role key. | `supabase/functions/storage-manager/index.ts`, `user-app/src/services/storage.js` |
| `ai-gateway` | **Retired (`410 GONE`)** | Explicitly retired in Phase 5; still referenced as dead fallback in `aiProvider.js`, `openrouterService.js`, `geminiService.js`, `groqService.js`. | None. | `supabase/functions/ai-gateway/index.ts` |

### 3.5 Local Development Servers & Plugins (Dev Only)
| Component | Tech | Responsibility | Proof |
|---|---|---|---|
| `edge-neural-tts-server` | Vite middleware + Python daemon (`edge_tts_stream.py`) | Intercepts `/api/tts` in local dev, streams NDJSON audio + word timings via Microsoft Edge Neural TTS, caches 100 entries in memory. | `user-app/vite.config.js`, `user-app/scripts/edge_tts_stream.py` |
| `vite-ai-gateway-proxy` | Vite middleware | Proxies `/api/ai/*` from `user-app` (`:3000`) to `wrangler dev` (`http://127.0.0.1:8787`). | `user-app/vite-ai-proxy.js` |
| `navai-local-state-sync` | Vite middleware + JSON file | Exposes `/__navai_local_state` backed by `shared/.navai-runtime-state.json` to share settings, user status, roles, audits, and support tickets between `user-app` (`:3000`) and `admin-app` (`:3001`) during local dev. | `shared/viteLocalStatePlugin.js`, `shared/.navai-runtime-state.json` |

### 3.6 Shared Contracts Package (`shared/`)
- Exports `AI_ROUTES` / `AI_ROUTE_METHODS` manifest, TypeScript domain types (`AdminRole`, `AdminPermission`, etc.), Zod/pagination validators, and the dev state plugin.
- **Proof:** `shared/package.json`, `shared/aiRoutes.js`, `shared/types/index.ts`, `shared/validation/schemas.ts`.

---

## 4. Databases, Caches, Queues & Storage

### 4.1 Databases
| Store | Type | Data Owned | Accessed By | Proof |
|---|---|---|---|---|
| **Supabase PostgreSQL** (`qognagsxisqkczdvukgu`) | Relational DB + RLS + RPCs + Realtime | `profiles`, `resumes`, `generated_questions`, `credit_system_config`, `user_subscriptions`, `credit_transactions`, `admin_roles`, `admin_audit_logs`, `system_settings`, `screening_results`, `interview_sessions`, `interview_transcripts`, `ai_request_telemetry`, `ai_daily_quota_usage`, `ai_cache`, `support_tickets`, `user_active_sessions`. *(Note: `20261213_roadmap_system.sql` also defines roadmap tables in Postgres, though active frontend roadmap code reads/writes Firestore.)* | Worker (`service_role` & JWT-scoped), Supabase Edge Functions, `user-app` (direct RPC/table/Realtime), `admin-app` (via `directAdminFallback`). | `supabase/migrations/*.sql`, `worker/src/services/supabaseService.ts`, `user-app/src/utils/supabaseClient.js` |
| **Firebase Cloud Firestore** (`navai-5c479`) | Document NoSQL DB | Active source of truth for Roadmaps: `roadmap_templates`, `user_roadmaps`, `roadmap_items`, `roadmap_migrations`. | `user-app` directly (`firebase/firestore`). | `user-app/src/utils/firebaseClient.js`, `user-app/src/services/roadmapService.js` |
| **QuotaCoordinator DO SQLite** | Embedded SQLite (per DO) | `quota_minute`, `quota_hour`, `quota_day`, `active_reservations`, `deployment_health`, `interview_reservations`, `abuse_counters`. | `QuotaCoordinator` DO only. | `worker/src/ai-gateway/coordinator.ts` |
| **InterviewSessionDO Storage** | Durable Object KV | One-time `ticket` record and active `runtime` state per live interview session. | `InterviewSessionDO` only. | `worker/src/ai-gateway/interviewSessionDo.ts` |

### 4.2 Caches
| Layer | Technology | What Is Cached & TTL | Proof |
|---|---|---|---|
| **L1 Edge Cache** | Upstash Redis (REST) | AI responses (`navai:ai:*`, 1h–24h per task policy), gateway runtime settings (`navai:settings:gateway`, 30s), admin settings (`navai:admin:settings`, 60s), admin dashboard/analytics/AI monitoring/auth analytics (`navai:admin:*`), fixed-window rate limit counters (`navai:rl:<ip>`). Gracefully bypassed if unconfigured. | `worker/src/services/redisCache.ts`, `worker/src/ai-gateway/cache.ts`, `worker/src/ai-gateway/settingsCache.ts`, `worker/src/routes/admin/*.ts`, `worker/src/middleware/rateLimit.ts` |
| **L2 Persistent AI Cache** | Supabase `ai_cache` table | Serialized `GenerateResult` JSON keyed by `<task>:v4:<sha256>`, TTL 1h (`questions`, `builder`, `cheap`) or 24h (`screening`, `evaluation`). Backfills L1 Redis on hit. | `worker/src/ai-gateway/cache.ts`, `worker/src/ai-gateway/providerConfig.ts`, `supabase/migrations/20261210_ai_gateway_phase4_scaling.sql` |
| **Worker Isolate Memory** | JS `Map` (ephemeral, per isolate) | Gateway runtime settings (30s), screening idempotency/in-flight dedup (30s), fallback rate-limit map, `interviewStateCache` (server interview turn state & cached report), `telemetryBuffer` (batch of 10 rows). | `worker/src/ai-gateway/settingsCache.ts`, `worker/src/ai-gateway/index.ts`, `worker/src/middleware/rateLimit.ts`, `worker/src/routes/ai-interview.ts`, `worker/src/ai-gateway/logger.ts` |
| **Client Browser Storage** | `localStorage` / `sessionStorage` | Device/session IDs, Supabase auth tokens, screening report dual cache, roadmap drafts & offline fallback store, support ticket cache, demo-mode credit ledger, admin fallback overrides, TanStack Query in-memory cache. | `user-app/src/services/*.js`, `admin-app/src/services/directAdminFallback.js` |
| **Cloudflare KV** | `RATE_LIMIT_KV` (`PROPOSED`) | Commented out in `worker/wrangler.toml`; code checks binding as fallback between Redis and isolate memory. | `worker/wrangler.toml`, `worker/src/middleware/rateLimit.ts` |
| **Dev TTS Cache** | JS `Map` (dev only) | 100-entry MP3 + word-timing cache in Vite dev server. | `user-app/vite.config.js` |

### 4.3 Queues & Background Jobs
| Component | Type | Responsibility | Proof |
|---|---|---|---|
| **AI Wait Queue** (`InMemoryWaitQueue`) | In-memory array inside `QuotaCoordinator` DO | Buffers waitlisted requests (max 200 entries, 30s TTL, 2s poll interval). Not persisted across DO eviction. | `worker/src/ai-gateway/queue.ts`, `worker/src/ai-gateway/coordinator.ts` |
| **Interview Presence Alarm** | Durable Object Alarm (15s tick) | Sends `presence_check` after 120s idle (2 checks × 30s timeout), then terminates session and finalizes credits. | `worker/src/ai-gateway/interviewSessionDo.ts` |
| **External Message Broker / Cron** | — (`PROPOSED` / Absent) | No Cloudflare Queues, Cron Triggers, Kafka, SQS, or RabbitMQ configured. | Confirmed absent from `worker/wrangler.toml`. |

### 4.4 File Storage
| Store | Visibility | Contents & Path Pattern | Access Pattern | Proof |
|---|---|---|---|---|
| **Supabase Storage (`navai-files`)** | Private bucket (10 MB limit, PDF/DOC/DOCX) | User resumes: `users/{userId}/resumes/{resumeId}/original.{ext}` (max 2 retained). Screening reports: `users/{userId}/screening-reports/{reportId}/report.json`. | Uploaded by `user-app` with JWT; admin downloads via 60s signed URL from Worker `/api/admin/resumes/:id/signed-url`; cleanup via `storage-manager` Edge Function. | `supabase/migrations/20261001_storage_and_retention.sql`, `user-app/src/services/storage.js`, `user-app/src/services/screeningReportService.js`, `worker/src/routes/admin/resumes.ts`, `supabase/functions/storage-manager/index.ts` |
| **Cloudflare Static Assets** | Public edge assets (`worker/public`) | Built `user-app/dist` and `admin-app/dist`, sample audio MP3s, fonts, avatars, SEO manifests. | Served via `env.ASSETS.fetch()` in Worker. | `worker/wrangler.toml`, `scripts/build-unified.mjs` |
| **Firebase Storage** | — (`ASSUMED` unused) | `storageBucket` present in `firebaseClient.js` config, but no `firebase/storage` imports exist anywhere in the codebase. | Unused. | `user-app/src/utils/firebaseClient.js` |

---

## 5. External APIs, Authentication & Payment Providers

### 5.1 AI & Speech Providers (called server-side from Worker)
| Provider | Protocol | Active / Configured Models | Purpose | Status | Proof |
|---|---|---|---|---|---|
| **Google Gemini (AI Studio)** | HTTPS REST + WebSocket (`BidiGenerateContent`) | `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-3.6-flash`, `gemini-4-hydrogen`, `gemma-4-26b-a4b-it`, `gemini-3.5-transcribe` (STT), Gemini Live (`2.5-flash-native-audio`, `3.1-flash-live`, `3.8-live`, `3.8-live-ext`, `4-live`). *(Disabled: `gemma-4-31b`, `gemini-decision-1`)* | Primary screening, questions, evaluation, builder, live voice interview WS, STT fallback. Unpaid tier marked `dataPolicy: 'training'` (PII redacted before call for PII tasks). | Active / Verified | `worker/src/ai-gateway/providerConfig.ts`, `worker/src/ai-gateway/providers/gemini.ts`, `gemini-stt.ts`, `interviewSessionDo.ts` |
| **Groq** | HTTPS REST (OpenAI-compat + Whisper) | `openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`, `openai/gpt-oss-safeguard-20b`, `whisper-large-v3-turbo`, `whisper-large-v3` | Fast interview/evaluation/screening fallback + primary STT (`28,800s/day` ASD cap). Includes Dec 14, 2026 limit schedule override. | Active / Verified | `worker/src/ai-gateway/providerConfig.ts`, `openai-compat.ts`, `groq-stt.ts` |
| **Cloudflare Workers AI** | Internal Worker binding (`env.AI`) | `@cf/meta/llama-3.1-8b-instruct` (`cheap` tasks), `@cf/deepgram/aura-1` (TTS MP3) | Cheap classification fallback + production neural TTS (`/api/tts`). | Active (TTS) / Unverified (Llama) | `worker/wrangler.toml`, `worker/src/ai-gateway/providers/workers-ai.ts`, `worker/src/routes/ai-interview.ts` |
| **OpenRouter (`:free`)** | HTTPS REST | `qwen/qwen3.8-27b:free`, `nvidia/nemotron-3.5:free`, `meta-llama/llama-3.3-70b:free` | Tier-3 fallback (PII redacted). | Enabled, `verified: false` (key not in `.prod.vars`) | `worker/src/ai-gateway/providerConfig.ts` |
| **Cerebras / NVIDIA NIM / SambaNova** | HTTPS REST | `llama-3.3-70b`, `meta/llama-3.3-70b-instruct`, `gpt-oss-120b` | Tier-4 / trial fallbacks (`productionOk: false`). | Non-prod / Unverified | `worker/src/ai-gateway/providerConfig.ts` |
| **Microsoft Edge Neural TTS** | Python `edge_tts` (Dev only) | `en-GB-RyanNeural`, `en-US-AvaNeural`, `en-IN-PrabhatNeural`, `en-GB-SoniaNeural` | Local dev neural TTS daemon. Not available in production Cloudflare Worker. | Dev only | `user-app/vite.config.js`, `user-app/scripts/edge_tts_stream.py` |

### 5.2 Authentication, Analytics & Payments
| Category | Provider | Details | Proof |
|---|---|---|---|
| **Authentication** | **Supabase Auth** | Email/password & OAuth (`ASSUMED` standard Supabase Auth config), Bearer JWT verified in Worker via `supabase.auth.getUser(token)`, single-device lock enforced via `user_active_sessions` table + atomic RPCs (`claim_device_session`, `validate_and_touch_device_session`, `release_device_session`, 900s TTL). | `worker/src/middleware/authentication.ts`, `worker/src/services/sessionService.ts`, `user-app/src/services/deviceSessionService.js`, `supabase/migrations/20261207_single_device_sessions.sql` |
| **Authorization (Admin)** | **Supabase `admin_roles`** | Worker RBAC checks active role & permission (`super_admin`, `admin`, `support_admin`, `analyst`, `billing_admin`). | `worker/src/middleware/authorization.ts`, `supabase/migrations/20261004_admin_portal_rbac_and_audit.sql` |
| **Analytics** | **Firebase Analytics** | Initialized lazily in browser if supported (`getAnalytics`). | `user-app/src/utils/firebaseClient.js` |
| **Payment Providers** | **None (`PROPOSED`: Stripe / Razorpay)** | **No external merchant gateway is integrated.** `payments.ts` explicitly returns `gatewayStatus.configured: false`. Plan upgrades write directly to `user_subscriptions` and `credit_transactions` via RPC `purchase_user_plan`. | `worker/src/routes/admin/payments.ts`, `admin-app/src/pages/PaymentsTransactions.jsx`, `supabase/functions/credits-manager/index.ts`, `user-app/src/services/creditService.js` |

---

## 6. Environment Variable Names (No Values)

- **Root `.env` / `user-app/.env`:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `GEMINI_API_KEY`, `VITE_GEMINI_MODEL`, `VITE_GEMINI_TRANSCRIBE_MODEL`, `VITE_AI_MODEL_ORDER`, `GROQ_API_KEY`, `VITE_GROQ_MODEL`, `VITE_GROQ_WHISPER_MODEL`, `VITE_OPENROUTER_DEFAULT_MODEL`
- **`user-app/.env.example`:** `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MEASUREMENT_ID`, `VITE_GEMINI_MODEL`, `VITE_GEMINI_TRANSCRIBE_MODEL`, `VITE_AI_MODEL_ORDER`, `VITE_GROQ_MODEL`, `VITE_GROQ_WHISPER_MODEL`, `VITE_OPENROUTER_DEFAULT_MODEL` *(also reads `VITE_WORKER_API_URL` in `aiClient.js`)*
- **`admin-app/.env.example`:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL`
- **`supabase/.env.example`:** `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` *(Edge Functions also read `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)*
- **`worker/wrangler.toml` `[vars]`:** `ENVIRONMENT`, `ALLOWED_ORIGINS`, `SUPABASE_URL`
- **`worker/.dev.vars` / `.prod.vars` / `.env.example`:** `ENVIRONMENT`, `ALLOWED_ORIGINS`, `EXPOSE_DIAGNOSTICS`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `GEMINI_API_KEY`, `GROQ_API_KEY` *(optional in `config.ts`: `CEREBRAS_API_KEY`, `NVIDIA_API_KEY`, `OPENROUTER_API_KEY`, `SAMBANOVA_API_KEY`)*

---

## 7. Hosting, Build & Deployment

- **Active Unified Deployment (`npm run deploy:unified`):** `scripts/build-unified.mjs` builds `user-app/dist` → `worker/public/` and `admin-app/dist` (with `base: '/admin/'`) → `worker/public/admin/`, strips `_redirects`, typechecks the Worker, and deploys a **single Cloudflare Worker** (`navai`) serving UI + API + Durable Objects + Workers AI. (`package.json`, `scripts/build-unified.mjs`, `worker/wrangler.toml`)
- **Legacy/Alternative Split-Origin Docs (`ASSUMED` superseded or optional):** `docs/CLOUDFLARE_MONOREPO_DEPLOYMENT_GUIDE.md`, `docs/ADMIN_PORTAL_ARCHITECTURE_DEPLOYMENT.md`, and `*/public/_redirects` describe deploying `user-app` (`navai.com`) and `admin-app` (`admin.navai.com`) to Cloudflare Pages separately from `worker` (`api.navai.com`).
- **CI Pipeline:** `.github/workflows/ci.yml` runs on push/PR to `main`, `master`, `harshith`. Uses `dorny/paths-filter` to conditionally build `user-app`, build `admin-app`, and typecheck `worker` (`tsc --noEmit`) on Node 20. **No automated test execution or deployment step exists in CI.**
- **Load Test Config:** `worker/load-tests/k6-gateway.js` defines a staging-only k6 test targeting 100 VUs with thresholds `http_req_failed < 1%` and `p(95) < 800ms` (with mocked AI — **not** measured production data).

---

## 8. Main User Flows (End-to-End Trace)

### Flow 1: User Login & Single-Device Session Lock
1. **UI Action:** User submits credentials in `user-app` (`Login.jsx`).
2. **Auth:** `user-app` calls Supabase Auth directly and receives a JWT access token.
3. **Session Claim:** `deviceSessionService.js` sends `POST /api/auth/session/claim` with `Authorization: Bearer <jwt>`, `X-NavAI-Device-Id`, `X-NavAI-Session-Id`.
4. **Worker:** Checks rate limit (Upstash Redis → KV → memory), validates JWT via `supabase.auth.getUser()`, calls `supabase.rpc('claim_device_session')` against `user_active_sessions` (900s TTL).
5. **Result:** If another device holds an unexpired session, returns `409 ACCOUNT_ALREADY_ACTIVE` and UI renders `AccountAlreadyActive.jsx`. Otherwise stores `sessionId` in `localStorage` and runs periodic `/api/auth/session/heartbeat` (falls back to direct Supabase RPC if Worker unreachable).

### Flow 2: Resume Screening (Cache Hit / Cache Miss / Credit Safety)
1. **UI Action:** User submits resume PDF/text + job description in `ResumeScreenerMain.jsx`.
2. **Request:** `aiClient.js` sends `POST /api/ai/screening` with JWT to Worker.
3. **Guards & Settings:** Worker checks IP/user abuse caps in `QuotaCoordinator` DO, runs local prompt-injection guards (`guards.ts`), loads runtime kill-switches (Isolate 30s → Redis 30s → Supabase `system_settings`).
4. **PII Redaction & Cache Lookup:** `redactMessages()` strips PII. Worker hashes `<task>:v4:<sha256>` and checks **L1 Upstash Redis** (`navai:ai:*`), then **L2 Supabase `ai_cache`**.
   - **Cache Hit:** Returns cached JSON immediately with `fromCache: true` and **0 credits reserved**. (L2 hits backfill L1 Redis.)
   - **Cache Miss:** Checks priority shedding in `QuotaCoordinator`, checks 30s screening in-flight/result idempotency map, reserves credits via `supabase.rpc('reserve_user_credits')`.
5. **Routing & AI Call:** Picks highest-scoring eligible deployment (Gemini / Groq / OpenRouter) via `QuotaCoordinator /pick` (enforcing RPM/TPM/RPD/circuit breaker), calls external AI API, repairs/parses JSON, reconciles actual tokens via `/report`.
6. **Commit/Refund & Write-Through:** On success, commits credits (`commit_user_credits`), writes L1 Redis + L2 `ai_cache` (24h TTL), buffers telemetry row to `ai_request_telemetry`. On exhaustion/error, refunds credits (`refund_user_credits`).
7. **Persistence:** `screeningReportService.js` saves report JSON to `localStorage` **and** Supabase Storage (`navai-files/users/{userId}/screening-reports/{id}/report.json`).

### Flow 3: AI Mock Interview (Live Voice WebSocket + Text/STT/TTS Fallback)
1. **Start:** `AIInterviewSession.jsx` calls `POST /api/ai/interview/start`. Worker summarizes resume (skipping credit charge), reserves interview credits via Supabase RPC, runs admission check in `QuotaCoordinator /interview/reserve`.
2. **Live Voice Path:** If admitted for `live`, Worker asks `InterviewSessionDO` to mint a 60s one-time ticket, returns `/api/ai/interview/live?sessionId=...&ticket=...`. Browser opens WS → `InterviewSessionDO` consumes ticket → opens upstream WS to **Gemini Live (`BidiGenerateContent`)** → relays PCM audio & live transcripts, writes each turn to Supabase `interview_transcripts`, runs 15s DO Alarm for inactivity presence checks.
3. **Fallback / Text Path:** On `goAway` / WS failure / text mode:
   - Audio input → `POST /api/ai/stt` → Groq Whisper Turbo → Whisper v3 → Gemini 3.5 Transcribe → client STT fallback.
   - Answer eval → `POST /api/ai/interview/judge` (non-streaming JSON).
   - Interviewer reply → `POST /api/ai/interview/speaker` (SSE, repeat-guarded) or `/turn`.
   - Voice output → `POST /api/tts` → Cloudflare Workers AI `@cf/deepgram/aura-1` (prod) or Python Edge-TTS daemon (local dev).
4. **Evaluation & Finalization:** `POST /api/ai/evaluate` scores server-stored `interview_transcripts` using a text model, releases `QuotaCoordinator` reservation, and commits credits (on live disconnect/abandonment: commits if ≥3 AI turns, refunds if 0).

### Flow 4: Learning Roadmap Creation & Cloud Sync
1. **UI Action:** User generates an AI roadmap or edits a custom roadmap graph in `RoadmapMain.jsx` / `AICreateRoadmapView.jsx`.
2. **AI Generation (if AI-created):** Two-pass flow via Worker: `POST /api/ai/roadmap/outline` (reserves/commits credits once) followed by `POST /api/ai/roadmap/expand-batch` (`skipCreditReserve: true`).
3. **Persistence:** `roadmapService.js` writes `user_roadmaps` and `roadmap_items` in chunked batches (max 450 ops) directly from the browser to **Firebase Cloud Firestore** (`navai-5c479`). On permission/offline errors, flips to `localStorage` fallback and later attempts sync via `tryReconnectCloudSync()`.

### Flow 5: Admin Portal Overview & System Settings Update
1. **Read KPIs:** Admin opens `/` in `/admin`. `api.js` sends `GET /api/admin/dashboard?timeRange=30d` with Bearer JWT. Worker verifies JWT → checks `admin_roles` (`dashboard.read`) → checks **Upstash Redis** (`navai:admin:dashboard:30d`) → on miss, aggregates counts across Supabase tables and caches in Redis. *(In local dev when Worker is offline/5xx, `directAdminFallback.js` queries Supabase directly.)*
2. **Update Setting:** `super_admin` submits `PUT /api/admin/settings/:key`. Worker upserts Supabase `system_settings`, invalidates **both** isolate settings cache and Redis keys (`navai:admin:settings`, `navai:settings:gateway`), logs to `admin_audit_logs`.
3. **Live Push to Users:** Supabase Realtime (`postgres_changes` on `system_settings`) notifies `user-app` (`systemSettingsService.js`) to toggle maintenance mode or registration gate.

### Flow 6: Resume Upload & 2-Resume Retention
1. **UI Action:** User uploads PDF/DOC/DOCX (≤10 MB) via `storage.js`.
2. **Upload:** Direct upload from browser to private Supabase Storage bucket `navai-files` at `users/{userId}/resumes/{resumeId}/original.{ext}`, then inserts metadata into Postgres `resumes` table (rolls back storage object if DB insert fails).
3. **Retention:** Invokes Supabase Edge Function `storage-manager` (`enforce-resume-retention`) to delete objects & DB rows beyond the 2 newest resumes (with client RLS fallback).
4. **Admin Download:** Admin requests `GET /api/admin/resumes/:id/signed-url` → Worker verifies `resumes.download` permission → generates 60s signed URL using service role key → writes audit log.

### Flow 7: Credit Consumption & Plan Purchase
1. **Check / Deduct:** `creditService.js` calls Supabase RPCs `get_user_credits` / `consume_user_credits` directly (while AI endpoints use atomic `reserve_user_credits` → `commit_user_credits` / `refund_user_credits` inside the Worker).
2. **Upgrade Plan:** Calls `purchase_user_plan` RPC directly (or via `credits-manager` Edge Function with hardcoded INR catalog `STARTER_39` / `PRO_69` / `PREMIUM_99`). No external payment gateway webhook verifies payment.

---

## 9. Architecture Review (Phase 3)

Severity-ranked assessment of bottlenecks, single points of failure, security risks, caching/data consistency issues, and scaling limits identified directly in the repository. **No application code was modified** — these are recommended fixes for future work.

| # | Severity | Category | Issue & Evidence | Suggested Fix |
|---|---|---|---|---|
| 1 | **Critical** | Security / Auth | **Hardcoded fallback credentials & mixed secret `.env` files.** `worker/src/services/supabaseService.ts` falls back to an inline publishable key inside `createAdminServiceClient()` (dev path). `user-app/src/utils/supabaseClient.js`, `admin-app/src/services/supabaseAdminClient.js`, and `user-app/src/utils/firebaseClient.js` also embed fallback config values. Root `.env` and `user-app/.env` store server-side secret names (`GEMINI_API_KEY`, `GROQ_API_KEY`) alongside `VITE_*` client vars. | Remove inline fallbacks from `createAdminServiceClient()` and fail fast when `SUPABASE_SERVICE_ROLE_KEY` is missing outside explicit local mock mode. Move server-only provider secrets strictly to `worker/.dev.vars` / `wrangler secret put` and remove them from frontend `.env` files. Rotate keys if `.env` was ever committed. |
| 2 | **High** | Security / Billing | **No external payment verification & client-side plan fallback.** `worker/src/routes/admin/payments.ts` confirms no merchant PSP (Stripe/Razorpay) is configured; plan upgrades write directly via `purchase_user_plan` RPC (`supabase/functions/credits-manager/index.ts`, `user-app/src/services/creditService.js`). `creditService.js` also mutates `localStorage` if the RPC fails. | Integrate Stripe or Razorpay Checkout with server-side webhook signature verification (e.g., Worker `/api/webhooks/payments`) before granting plans/credits. Restrict `purchase_user_plan` to `service_role` only and remove `localStorage` mutation fallback for non-demo authenticated users. |
| 3 | **High** | SPOF / Scaling | **Global singleton `QuotaCoordinator` Durable Object.** Every AI call, abuse check, failed-attempt cap, wait queue, and interview admission routes through one DO (`idFromName('global-quota-coordinator')` in `worker/src/ai-gateway/coordinator.ts` and `index.ts`). A single-threaded DO becomes a latency bottleneck and global SPOF under traffic spikes. | Shard Durable Objects by provider/pool (`idFromName('quota:gemini')`, `idFromName('quota:groq')`) and move simple IP/user abuse counters to Upstash Redis sliding-window scripts. Keep DOs strictly for authoritative provider quota reconciliation. |
| 4 | **High** | Data Consistency | **Dual-database split brain for Roadmaps.** Active client code (`user-app/src/services/roadmapService.js`) reads/writes **Firebase Cloud Firestore** (`navai-5c479`), while `supabase/migrations/20261213_roadmap_system.sql` defines Postgres roadmap tables. `admin-app` and Worker analytics cannot query, back up, or GDPR-delete Firestore roadmaps. | Consolidate Roadmaps onto Supabase PostgreSQL (leveraging the existing migration + RLS) so one DB owns all user data, analytics, and account deletion — **or** explicitly remove the unused Postgres migration and add a server-side Firestore Admin sync/export job. |
| 5 | **Medium** | Caching / Ops | **Admin settings allowlist blocks AI kill-switches.** `worker/src/routes/admin/settings.ts` restricts `PUT /api/admin/settings/:key` to `ALLOWED_SETTING_KEYS` = `MAINTENANCE_MODE`, `REGISTRATION_OPEN`, `AI_RATE_LIMITS`, `STORAGE_QUOTAS`, `AI_GATEWAY_SETTINGS`, **omitting** `AI_GATEWAY_KILL_SWITCHES`, `AI_SHEDDING_THRESHOLDS`, and `AI_ABUSE_LIMITS` read by `worker/src/ai-gateway/settingsCache.ts`. | Add those 3 keys (with Zod schema validation) to `ALLOWED_SETTING_KEYS` and keep the invalidation call to `REDIS_KEYS.gatewaySettings()` + `clearSettingsCache(env)`. |
| 6 | **Medium** | Data Consistency / Durability | **Ephemeral Worker isolate memory for stateful flows.** `interviewStateCache` (`worker/src/routes/ai-interview.ts`) holds `answersCount`, `seenTurnIds`, `resumeSummary`, and `cachedReport` in isolate RAM; `telemetryBuffer` (`worker/src/ai-gateway/logger.ts`) buffers 10 rows with no flush guarantee on isolate eviction; `InMemoryWaitQueue` (`worker/src/ai-gateway/queue.ts`) is non-durable across DO restarts. | Persist interview turn state inside `InterviewSessionDO` (or Supabase `interview_sessions`) instead of isolate RAM. Flush telemetry per request via `ctx.waitUntil()` or Cloudflare Queues/Analytics Engine. Persist wait-queue metadata if strict fairness is required. |
| 7 | **Medium** | Scaling / Reliability | **Unverified fallback pools & impending quota cliffs.** `OPENROUTER_API_KEY` is missing from `worker/.prod.vars`; Pool C and Pool E deployments are unverified or `productionOk: false`. `Groq` free tier drops from `30 RPM / 1,000 RPD` to **`10 RPM / 100 RPD`** on Dec 14, 2026 (`worker/src/ai-gateway/providerConfig.ts`). `Groq Whisper` (`28,800s/day`) caps text-mode voice interviews at ~96/day platform-wide. | Verify & provision paid/reliable tier keys (at least one non-training paid fallback for Gemini/Groq), verify OpenRouter/Workers AI in staging via `ai:doctor`, and add a secondary high-capacity STT provider before hitting ~90 daily voice interviews. |
| 8 | **Medium** | Privacy / Compliance | **Free-tier `training` data policy & `allowUnredactedPII`.** Gemini and OpenRouter free tiers are tagged `dataPolicy: 'training'`, relying on regex PII redaction (`worker/src/ai-gateway/redact.ts`). Meanwhile `worker/src/routes/ai-interview.ts` explicitly passes `allowUnredactedPII: true` on `/turn`, `/judge`, and `/speaker` (which include resume summaries). | Upgrade PII-bearing and interview endpoints to zero-retention / paid enterprise API tiers (`no_training`), or run `redactMessages()` on resume summaries before sending to interview prompts. Add automated tests for PII leakage patterns. |
| 9 | **Low** | Maintainability / Perf | **Production bundling of dev fallback & dead legacy paths.** `admin-app/src/services/directAdminFallback.js` is imported unconditionally in `admin-app/src/services/api.js` (exposing dev `localStorage` override logic in prod builds). Dead calls to retired Edge Function `ai-gateway` (`410 GONE`) and unmounted `/api/ai/gemini` remain in `aiProvider.js`, `openrouterService.js`, `geminiService.js`, and `groqService.js`. | Gate `directAdminFallback.js` behind `import.meta.env.DEV` so Vite tree-shakes it from production. Delete legacy `ai-gateway` / `/api/ai/gemini` fallback branches and update `docs/CLOUDFLARE_MONOREPO_DEPLOYMENT_GUIDE.md` to reflect unified Worker deployment. |
| 10 | **Low** | Reliability / CI | **CI runs no automated tests or security scans.** `.github/workflows/ci.yml` builds `user-app`/`admin-app` and typechecks `worker`, but never runs `worker/src/ai-gateway/__tests__/*` or `user-app/src/tests/*`, nor deploys to staging/production. Also `RATE_LIMIT_KV` is commented out in `worker/wrangler.toml`. | Add test runner steps (Vitest / Node test runner) to `.github/workflows/ci.yml`, add a staging smoke test (`GET /api/ai/health?manifest=1`), and optionally bind `RATE_LIMIT_KV` or rely strictly on Upstash Redis with alerting if Redis becomes unreachable. |

---

## 10. Artifacts
- Interactive isometric & complete AI architecture diagram: [`architecture.html`](./architecture.html)
- Two views: **System Topology** (full stack) & **Complete AI Architecture** (all 7 sections → gateway pipeline → all 27 AI deployments + TTS)
- Built-in **AI Matrix** modal with filterable tables for all 27 deployments, `TASK_POLICIES`, and routing/resilience rules.


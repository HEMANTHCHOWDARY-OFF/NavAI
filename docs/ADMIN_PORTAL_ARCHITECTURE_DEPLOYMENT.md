# NavAI Admin Portal — Architecture, Security, and Production Deployment Guide

## 1. Executive Summary & Existing Architecture Discovered

During the Phase One inspection of the **NavAI** platform, the following architecture and resources were identified:

- **User Portal Frontend:** React 18.2, Vite 4.1, Tailwind CSS 3, React Router v6.
- **Authentication:** Supabase Auth (`@supabase/supabase-js` v2.117.2) using JWT session tokens stored with multi-tab listener synchronization.
- **Database:** Supabase PostgreSQL with migrations for private file storage (`resumes`, `generated_questions`), credit system (`credit_system_config`, `user_subscriptions`, `credit_transactions`), and onboarding profiles (`profiles`).
- **Private Storage:** Bucket `navai-files` with user-scoped isolation (`users/{auth.uid()}/*`).
- **Payment Processing Status:** No external merchant payment gateway (Stripe/Razorpay SDK or webhook endpoints) was active. Credit allocations and plan tiers (`FREE`, `SPIRIT_100`, `PRO_200`, `PREMIUM_500`) are tracked strictly in PostgreSQL internal ledgers. In adherence to Phase 10 rules, the payment section has been implemented as an **integration-ready console** without fabricated financial data.
- **Support System Status:** No third-party support desk (Intercom/Zendesk) is currently bound. Implemented as an **integration-ready queue**.

---

## 2. Final Repository & Folder Structure

The repository maintains zero-disruption separation between the User Portal, the Admin Portal, and the Cloudflare Worker backend:

```text
NavAI/
├── (Root: Existing User Portal intact and running)
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── ...
│
├── admin-app/                             # Independent Admin Frontend (Cloudflare Pages)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env.example
│   ├── public/
│   │   └── favicon.svg
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── services/
│       │   ├── api.js                     # Centralized authenticated API client
│       │   └── supabaseAdminClient.js     # Supabase client for admin authentication
│       ├── contexts/
│       │   ├── AdminAuthContext.jsx       # RBAC authorization & session listener
│       │   └── ThemeContext.jsx           # Dark / light theme provider
│       ├── layouts/
│       │   ├── AdminLayout.jsx            # Protected layout frame
│       │   ├── AdminSidebar.jsx           # 14-section charcoal navigation rail
│       │   └── AdminTopNav.jsx            # Breadcrumbs, status pills, theme toggle
│       ├── components/common/
│       │   ├── Badge.jsx
│       │   ├── DataTable.jsx
│       │   ├── EmptyState.jsx
│       │   ├── FilterBar.jsx
│       │   ├── LoadingSkeleton.jsx
│       │   ├── Modal.jsx
│       │   ├── Pagination.jsx
│       │   └── StatCard.jsx
│       └── pages/
│           ├── Login.jsx                  # Admin login portal
│           ├── AccessDenied.jsx           # 403 Forbidden state for non-admins
│           ├── Overview.jsx               # Aggregated KPI dashboard
│           ├── UserManagement.jsx         # Candidate roster, search & suspension
│           ├── LoginAnalytics.jsx         # Supabase Auth security & session stats
│           ├── ResumeManagement.jsx       # Resume files & short-lived signed URLs
│           ├── ResumeScreening.jsx        # ATS evaluations & advisory score viewer
│           ├── AIInterviewManagement.jsx  # Voice sessions, status & duration
│           ├── QuestionGeneratorManagement.jsx # Synthesized question sets
│           ├── AIUsageMonitoring.jsx      # Model telemetry, latency & provider volume
│           ├── PaymentsTransactions.jsx   # Credit ledger & integration-ready gateway
│           ├── AnalyticsReports.jsx       # Historical trends & JSON report exports
│           ├── SupportFeedback.jsx        # Support desk queue
│           ├── AuditLogsSecurity.jsx      # Immutable security audit ledger
│           ├── AdminRoleManagement.jsx    # RBAC role assigner (super_admin)
│           └── SystemSettings.jsx         # Maintenance mode, quotas & AI rate limits
│
├── worker/                                # Shared Backend (Cloudflare Workers)
│   ├── package.json
│   ├── wrangler.toml
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── index.ts                       # Main router & request dispatcher
│       ├── config.ts                      # Environment typing & allowed origins
│       ├── middleware/
│       │   ├── cors.ts                    # Strict CORS origin allowlist & preflight
│       │   ├── authentication.ts          # Supabase Auth bearer JWT verification
│       │   ├── authorization.ts           # Admin RBAC permission enforcement
│       │   └── rateLimit.ts               # IP-based sliding window rate limiter
│       ├── services/
│       │   ├── supabaseService.ts         # User-scoped & Admin service clients
│       │   └── auditService.ts            # Immutable audit logging with redaction
│       └── routes/admin/
│           ├── dashboard.ts
│           ├── users.ts
│           ├── resumes.ts
│           ├── screenings.ts
│           ├── interviews.ts
│           ├── questions.ts
│           ├── aiMonitoring.ts
│           ├── payments.ts
│           ├── analytics.ts
│           ├── support.ts
│           ├── auditLogs.ts
│           ├── roles.ts
│           ├── settings.ts
│           └── authAnalytics.ts
│
├── shared/                                # Shared Domain Contracts
│   ├── types/index.ts                     # AdminRole, AdminPermission, KPI models
│   └── validation/schemas.ts              # Input validators, date ranges, sanitizers
│
├── supabase/
│   └── migrations/
│       ├── 20261001_storage_and_retention.sql
│       ├── 20261002_credit_and_subscription_system.sql
│       ├── 20261003_user_onboarding.sql
│       └── 20261004_admin_portal_rbac_and_audit.sql # NEW: RBAC, Audit, Settings, Telemetry
│
└── docs/
    └── ADMIN_PORTAL_ARCHITECTURE_DEPLOYMENT.md
```

---

## 3. Database Security, RBAC & RLS Policies

Added migration: `supabase/migrations/20261004_admin_portal_rbac_and_audit.sql`.

### New Tables & Security Ledgers

1. **`public.admin_roles`**:
   - Stores role assignments: `super_admin`, `admin`, `support_admin`, `analyst`, `billing_admin`.
   - RLS strictly blocks ordinary users from selecting, inserting, or modifying roles.
   - Only `super_admin` can insert, update, or revoke administrator assignments.
2. **`public.admin_audit_logs`**:
   - Tamper-evident, immutable audit trail.
   - Captures: `actor_id`, `actor_email`, `action`, `resource_type`, `resource_id`, `outcome`, `ip_address`, `user_agent`, `correlation_id`, `metadata`.
   - Strictly append-only: No `UPDATE` or `DELETE` RLS policies exist for any user role.
   - Automatically sanitizes/redacts password strings, authentication tokens, and secrets before persistence.
3. **`public.system_settings`**:
   - Central JSON configuration for `MAINTENANCE_MODE`, `REGISTRATION_OPEN`, `AI_RATE_LIMITS`, and `STORAGE_QUOTAS`.
4. **`public.screening_results`**:
   - Persistent ATS screening results with advisory match score tracking.
5. **`public.interview_sessions`**:
   - Persistent mock interview metadata, turn counts, and vocal durations.
6. **`public.ai_request_telemetry`**:
   - Telemetry capturing model invocation, latency in milliseconds, prompt/completion token estimates, and provider response status.

### Administrator Role & Permission Matrix

| Permission Key | super_admin | admin | support_admin | analyst | billing_admin |
|---|:---:|:---:|:---:|:---:|:---:|
| `dashboard.read` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `users.read` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `users.suspend` / `reactivate` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `resumes.read` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `resumes.download` (Signed Token) | ✅ | ✅ | ❌ | ❌ | ❌ |
| `screenings.read` | ✅ | ✅ | ✅ | ✅ | ❌ |
| `interviews.read` | ✅ | ✅ | ✅ | ✅ | ❌ |
| `questions.read` | ✅ | ✅ | ❌ | ✅ | ❌ |
| `ai.read` | ✅ | ✅ | ❌ | ✅ | ❌ |
| `billing.read` | ✅ | ❌ | ❌ | ❌ | ✅ |
| `analytics.read` / `export` | ✅ | ✅ | ❌ | ✅ | ✅ |
| `support.read` / `write` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `audit.read` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `roles.manage` (Assign/Revoke) | ✅ | ❌ | ❌ | ❌ | ❌ |
| `settings.update` | ✅ | ❌ | ❌ | ❌ | ❌ |

### Initial Administrator One-Time Provisioning

To securely bootstrap the first `super_admin` in Supabase without public registration:

```sql
INSERT INTO public.admin_roles (user_id, role, is_active, permissions)
SELECT id, 'super_admin', true, ARRAY['all']
FROM auth.users
WHERE email = 'your-secure-admin@navai.com'
ON CONFLICT (user_id) DO UPDATE SET role = 'super_admin', is_active = true;
```

---

## 4. Protected Worker API Endpoints

The shared Cloudflare Worker exposes administrative endpoints under the `/api/admin` namespace, all protected by authentication and authorization middleware:

- `GET /api/admin/dashboard?timeRange=today|7d|30d|90d|all`: Server-side aggregation of users, resumes, interviews, screenings, and credit burn.
- `GET /api/admin/users`: Paginated candidate roster with email/name search and status filtering.
- `GET /api/admin/users/:id`: Granular user dossier including profile, credits, resumes, and question sets.
- `POST /api/admin/users/:id/suspend`: Consequential account suspension requiring a documented audit reason.
- `POST /api/admin/users/:id/reactivate`: Restores account standing.
- `GET /api/admin/resumes`: Paginated list of uploaded resume records.
- `GET /api/admin/resumes/:id/signed-url`: Generates a short-lived (60s) single-use token for authorized inspection.
- `GET /api/admin/screenings`: ATS screening history with advisory scores.
- `GET /api/admin/screenings/:id`: Detailed screening report.
- `GET /api/admin/interviews`: AI mock interview session telemetry.
- `GET /api/admin/question-generations`: Question bank batches generated per role.
- `GET /api/admin/ai-monitoring`: Invocations, provider split (OpenRouter / Gemini / Groq), latency, and error counts.
- `GET /api/admin/payments`: Transaction ledger and integration-ready status banner.
- `GET /api/admin/analytics`: Trend summaries over time with export simulation.
- `GET /api/admin/support`: Support desk queue.
- `GET /api/admin/audit-logs`: Filterable immutable audit ledger.
- `GET /api/admin/roles`: Active administrative assignments.
- `POST /api/admin/roles`: Grant admin role (`super_admin` only).
- `DELETE /api/admin/roles/:userId`: Revoke admin role (`super_admin` only, prevents self-revocation).
- `GET /api/admin/settings`: Read platform settings.
- `PUT /api/admin/settings/:key`: Update maintenance mode, registration gate, or quotas (`super_admin` only).
- `GET /api/admin/auth-analytics`: Supabase session statistics and failed authorization incidents.

---

## 5. Cloudflare Pages & Workers Deployment

### Deployment A: User Portal
- **Service:** Cloudflare Pages
- **Root Directory:** `/` (Project root)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Production Hostname:** `https://navai.com`
- **Public Variables:**
  - `VITE_SUPABASE_URL=https://qognagsxisqkczdvukgu.supabase.co`
  - `VITE_SUPABASE_ANON_KEY=sb_publishable_...`

### Deployment B: Admin Portal
- **Service:** Cloudflare Pages
- **Root Directory:** `admin-app`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Production Hostname:** `https://admin.navai.com`
- **Public Variables:**
  - `VITE_SUPABASE_URL=https://qognagsxisqkczdvukgu.supabase.co`
  - `VITE_SUPABASE_ANON_KEY=sb_publishable_...`
  - `VITE_API_BASE_URL=https://api.navai.com`
- **Edge Access Control:** Optional Cloudflare Access Self-Hosted Application gate on `admin.navai.com` to restrict HTTP reachability before client assets load.

### Deployment C: Backend API
- **Service:** Cloudflare Workers
- **Root Directory:** `worker`
- **Deploy Command:** `npx wrangler deploy`
- **Production Hostname:** `https://api.navai.com`
- **Environment Variables (`wrangler.toml` vars):**
  - `ENVIRONMENT=production`
  - `ALLOWED_ORIGINS=https://navai.com,https://admin.navai.com,http://localhost:3000,http://localhost:3001`
  - `SUPABASE_URL=https://qognagsxisqkczdvukgu.supabase.co`
- **Protected Secrets (`wrangler secret put`):**
  - `SUPABASE_SERVICE_ROLE_KEY`: Privileged backend key used solely inside authorized admin routines.
  - `SUPABASE_ANON_KEY`: Public anon key for scoped user clients.

---

## 6. Strict CORS Configuration & Edge Security

- **Centralized Middleware:** `worker/src/middleware/cors.ts` validates incoming `Origin` against the explicit allowlist.
- Dynamic origin reflections include `Vary: Origin`.
- Credentials support enabled (`Access-Control-Allow-Credentials: true`).
- No wildcard origins with credentialed requests.
- Full preflight `OPTIONS` handling returning HTTP 204.
- **Critical Distinction:** CORS is not treated as an authentication boundary. Every single endpoint enforces Supabase JWT bearer token validation and database role verification.

---

## 7. Rollback & Verification Procedures

1. **Database Rollback:** If needed, migration changes can be reverted by dropping the newly introduced tables (`admin_roles`, `admin_audit_logs`, `system_settings`, `screening_results`, `interview_sessions`, `ai_request_telemetry`). User profiles and existing tables remain completely unaffected.
2. **Worker Rollback:** Roll back worker deployments instantly using Cloudflare's Version Rollback (`wrangler rollback`).
3. **Admin Portal Release:** Deployed independently on Cloudflare Pages without impacting User Portal builds.

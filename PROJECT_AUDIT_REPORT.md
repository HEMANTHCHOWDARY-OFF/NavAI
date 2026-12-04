# NavAI — Complete Project-Wide Code & Functionality Audit Report

**Audit Date:** 2026-12-03  
**Scope:** End-to-end technical, architectural, functional, database, integration, security, and performance audit of the `NavAi` monorepo (`user-app`, `admin-app`, `worker`, `supabase`, `shared`).  
**Mode:** Audit Only — zero source files, schemas, or database records were modified.

---

## 1. Project Overview

### Architecture
NavAI is a monorepo organized into 4 npm/pnpm workspaces plus a Supabase backend directory:
- **`user-app/`**: Candidate-facing React 18 + Vite 4 + Tailwind CSS SPA (Cloudflare Pages target). Features Landing Page, Auth/Onboarding, Home Dashboard, Resume Builder (PDF/DOCX export), ATS Resume Screener, AI Question Generator, and Voice-to-Voice AI Mock Interviewer.
- **`admin-app/`**: Administrative "Mission Control" React 18 + Vite 5 + Tailwind CSS SPA (Cloudflare Pages target) with 14 management/telemetry pages.
- **`worker/`**: Cloudflare Worker TypeScript API backend (`navai-api`) handling `/health`, `/api/health`, and `/api/admin/*` endpoints, backed by Supabase PostgreSQL and Supabase Storage.
- **`supabase/`**: PostgreSQL migrations (`supabase/migrations/`) defining schema, RLS policies, and `SECURITY DEFINER` RPCs, plus 3 Deno Edge Functions (`ai-gateway`, `credits-manager`, `storage-manager`).
- **`shared/`**: Canonical TypeScript interfaces (`shared/types/index.ts`) and pure validation/pagination helpers (`shared/validation/schemas.ts`).

### Technologies Used
- **Frontend:** React 18.2, React Router DOM 6.30, Tailwind CSS 3, Vite 4 (`user-app`) / Vite 5 (`admin-app`), Framer Motion, GSAP, Three.js / `@react-three/fiber`, `@react-pdf/renderer`, `html2pdf.js`, `docx`, `lottie-react`, `lucide-react`.
- **Backend & Edge:** Cloudflare Workers (TypeScript 5.7, Wrangler 3.107), Supabase Edge Functions (Deno), Vite dev middleware (`vite-ai-proxy.js`, `/api/tts` spawning `python -m edge_tts`).
- **Database & Auth:** Supabase PostgreSQL, Supabase Auth (JWT), Supabase Private Storage (`navai-files`).
- **AI Providers:** Google Gemini (`geminiService.js`), Groq Chat & Whisper STT (`groqService.js`), OpenRouter (`openrouterService.js`, `ai-gateway/openrouter.ts`), Browser Web Speech API + Edge Neural TTS (`interviewVoiceSynthesis.js`).

---

## 2. Files Inspected

### Inspected
- **Root & CI/CD:** `package.json`, `pnpm-workspace.yaml`, `.gitignore`, `README.md`, `.github/workflows/ci.yml`, `.env` (key names only).
- **Shared (`shared/`):** `package.json`, `index.ts`, `types/index.ts`, `validation/schemas.ts`.
- **Worker (`worker/`):** `package.json`, `tsconfig.json`, `wrangler.toml`, `.env.example`, `src/config.ts`, `src/index.ts`, `src/middleware/{authentication,authorization,cors,rateLimit}.ts`, `src/services/{auditService,supabaseService}.ts`, and all 14 route modules in `src/routes/admin/*.ts`.
- **Supabase (`supabase/`):** `.env.example`, `functions/ai-gateway/{index.ts,openrouter.ts}`, `functions/credits-manager/index.ts`, `functions/storage-manager/index.ts`, and all 6 SQL migrations in `migrations/`.
- **Admin App (`admin-app/`):** `package.json`, `vite.config.js`, `index.html`, `.env.example`, `src/{App,main}.jsx`, `src/contexts/{AdminAuthContext,ThemeContext}.jsx`, `src/services/{api,supabaseAdminClient}.js`, `src/layouts/{AdminLayout,AdminSidebar,AdminTopNav}.jsx`, and all 15 pages in `src/pages/*.jsx`.
- **User App (`user-app/`):** `package.json`, `vite.config.js`, `vite-ai-proxy.js`, `portBridge.cjs`, `index.html`, `.env.example`, `.env` (key names only), `src/main.jsx`, `src/config/creditConfig.js`, `src/contexts/{AuthContext,CreditContext,SidebarContext,ThemeContext}.jsx`, `src/services/{aiProvider,careerMetricsService,creditService,profileService,screeningReportService,storage}.js`, `src/utils/{supabaseClient,supabase,geminiService,groqService,openrouterService,interviewVoiceSynthesis,femaleVoiceSynthesis,resumeExtractionValidator}.js`, and core components (`AppLayout.jsx`, `SidebarNavigation.jsx`, `HeaderCreditPill.jsx`, `AdminCreditInspectorModal.jsx`, `InsufficientCreditsModal.jsx`, `ErrorBoundary.jsx`, `LandingPage.jsx`, `Login.jsx`, `Register.jsx`, `Onboarding.jsx`, `MainContent.jsx`, `ResumeBuilder.jsx`, `ResumeBuilderSidebar.jsx`, `ResumeScreener.jsx`, `ResumeScreenerMain.jsx`, `ResumeScreenerSidebar.jsx`, `AIQuestionGenerator.jsx`, `AIQuestionGeneratorMain.jsx`, `AIQuestionGeneratorSidebar.jsx`, `AIInterview.jsx`, `AIInterviewSidebar.jsx`, `AIInterviewSession.jsx`).

### Excluded & Reasons
- `node_modules/`, `*/node_modules/`, `*/dist/`, `.git/`, `worker/.wrangler/`: Generated build artifacts, dependencies, and local caches.
- `responsive-report/`, `user-app/public/*.mp3`, `user-app/public/fonts/*`, `user-app/public/avatars/*`: Binary media/font assets and prior screenshot artifacts.

### Could Not Be Tested Live
- Live Supabase remote database/RPCs, Cloudflare Worker runtime (`wrangler dev`), and live external AI APIs (Gemini, Groq, OpenRouter) could not be reached from the sandboxed environment (no outbound network access in sandbox; `fetch` to Supabase failed with `TypeError: fetch failed`).

---

## 3. Critical Issues

### CRIT-01: Real OpenRouter API Key Committed in `.env.example`
- **Severity:** Critical
- **Affected File:** `supabase/.env.example` (line 9)
- **Description:** An actual `OPENROUTER_API_KEY` secret value is committed in `supabase/.env.example`. `.gitignore` explicitly exempts `.env.example` (`!.env.example`, `!*/.env.example`), meaning this credential is tracked in version control.
- **Root Cause:** Production/staging secret pasted into an example template file.
- **Recommended Solution:** Immediately revoke and rotate the exposed OpenRouter API key, purge it from git history if pushed, and replace the value in `supabase/.env.example` with a placeholder (e.g., `OPENROUTER_API_KEY=sk-or-v1-your-key-here`).

### CRIT-02: Hardcoded Super Admin Credentials & Client-Side Auth Bypass in `admin-app`
- **Severity:** Critical
- **Affected File:** `admin-app/src/contexts/AdminAuthContext.jsx` (`SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_DEV_PASS`, lines 6–7, 50–54, 85–99, 174–208) and `supabase/migrations/20261005_seed_super_admin.sql` (lines 12–13)
- **Description:** Plaintext Super Admin email and password are hardcoded in `AdminAuthContext.jsx` (which is bundled into public client-side JS) and in `20261005_seed_super_admin.sql`. Furthermore, if Supabase login fails, `AdminAuthContext.login()` falls back to a mock `local_dev_admin_token` stored in `localStorage`, granting UI access to Mission Control.
- **Steps to Reproduce:** Inspect the built `admin-app/dist/assets/*.js` bundle or enter the hardcoded credentials on `/login`.
- **Root Cause:** Development convenience fallback left in production auth context and SQL seed script.
- **Recommended Solution:** Remove `SUPER_ADMIN_DEV_PASS` and the `navai_admin_local_session` fallback from `AdminAuthContext.jsx`, rotate the super admin password, and provision admin users via secure CLI/dashboard or environment-injected one-time scripts without committed passwords.

### CRIT-03: Unauthenticated & Unprotected `SECURITY DEFINER` RPCs Allow Unlimited Free Credits & Plan Upgrades
- **Severity:** Critical
- **Affected File:** `supabase/migrations/20261002_credit_and_subscription_system.sql` (`admin_adjust_user_credits` lines 650–704, `purchase_user_plan` lines 498–608, `get_user_credits` lines 338–377, `consume_user_credits` lines 383–492, `get_user_credit_ledger` lines 614–644) and `supabase/migrations/20261004_admin_portal_rbac_and_audit.sql` (`suspend_user_account` lines 215–264, `reactivate_user_account` lines 267–309)
- **Description:**
  1. `admin_adjust_user_credits` is `SECURITY DEFINER` with **no** `is_admin(auth.uid())` check and no `REVOKE EXECUTE FROM PUBLIC`. Any authenticated (or anonymous) user can call `supabase.rpc('admin_adjust_user_credits', { p_target_user_id: '<uuid>', p_adjustment: 999999 })` to grant themselves unlimited credits.
  2. `purchase_user_plan` is `SECURITY DEFINER` callable directly by any user via Supabase RPC without payment verification.
  3. `get_user_credits`, `consume_user_credits`, and `get_user_credit_ledger` accept an arbitrary `p_user_id` without verifying `p_user_id = auth.uid()` (allowing IDOR to read or drain another user's credits).
  4. `suspend_user_account` and `reactivate_user_account` trust a caller-supplied `p_admin_id` parameter instead of `auth.uid()`.
- **Root Cause:** Missing `auth.uid()` ownership/role checks and missing `REVOKE/GRANT` statements on `SECURITY DEFINER` functions.
- **Recommended Solution:**
  - Enforce `v_target_user := auth.uid()` inside user RPCs (ignore/reject mismatched `p_user_id`).
  - Restrict `admin_adjust_user_credits` with `IF NOT public.is_admin(auth.uid()) THEN RAISE EXCEPTION 'Forbidden'; END IF;` and `REVOKE ALL FROM PUBLIC; GRANT EXECUTE TO service_role;`.
  - Restrict `purchase_user_plan`, `suspend_user_account`, and `reactivate_user_account` to `service_role` only (invoked exclusively after verified server-side payment webhooks or Worker admin checks) and set `SET search_path = public` on all `SECURITY DEFINER` functions.

### CRIT-04: Unauthenticated AI Gateway Edge Function Allows Free Quota Abuse
- **Severity:** Critical
- **Affected File:** `supabase/functions/ai-gateway/index.ts` (lines 72–101)
- **Description:** `ai-gateway` only verifies `userClient.auth.getUser()` and deducts credits *if* `authHeader && featureToCharge` are both truthy. Requests with no `Authorization` header (or with `task: 'skill-gap-analysis'` / `task: 'career-preparation'` / omitted `task`) bypass authentication and credit deduction completely while consuming server `OPENROUTER_API_KEY`, `GEMINI_API_KEY`, or `GROQ_API_KEY`.
- **Root Cause:** Credit/auth check was written as an optional `if (authHeader && featureToCharge)` block instead of a mandatory auth gate.
- **Recommended Solution:** Require a valid `Authorization: Bearer <jwt>` at the top of `ai-gateway/index.ts`, return `401` if missing/invalid, map all tasks to credit costs (or require a valid session + rate limit), and refund credits if upstream AI inference fails.

### CRIT-05: Complete RBAC Enforcement Bypass in Cloudflare Worker Admin API
- **Severity:** Critical
- **Affected File:** `worker/src/index.ts` (line 83) and `worker/src/middleware/authorization.ts` (`authorizeAdmin`, `checkPermission`)
- **Description:** `authorizeAdmin(authResult.user, env)` is called in `worker/src/index.ts` **without** passing `requiredPermission`, and 12 of the 14 route handlers never check `adminCtx.adminRole` or `permissions`. Consequently, a low-privilege `analyst`, `support_admin`, or `billing_admin` can suspend/reactivate users, mint signed URLs for private resumes, and read audit logs/settings.
- **Root Cause:** Permission matrix was implemented in `checkPermission()` (`authorization.ts`) but never wired into route dispatching in `index.ts`.
- **Recommended Solution:** Pass the required `AdminPermission` for every route in `worker/src/index.ts` (e.g., `'users.suspend'` for `/suspend` and `/reactivate`, `'resumes.download'` for `/signed-url`, `'audit.read'` for `/audit-logs`, etc.).

### CRIT-06: Production AI & Voice Features Break Outside Local Vite Dev Server
- **Severity:** Critical
- **Affected Files:** `user-app/src/utils/groqService.js` (lines 49, 105, 218), `user-app/src/utils/interviewVoiceSynthesis.js`, `user-app/vite-ai-proxy.js`, `user-app/vite.config.js` (lines 28–151, 164–170)
- **Description:**
  - `groqService.js` (`transcribeAudioWithGroq`, `callGroqChat`, `streamGroqChat`) calls `/api/ai/groq/transcribe` and `/api/ai/groq/chat`, which only exist in the local Vite dev server (`vite-ai-proxy.js`). There is **no** fallback to Supabase Edge Functions or Cloudflare Worker in production (Cloudflare Pages), and `supabase/functions/ai-gateway` has no Whisper transcription endpoint.
  - `interviewVoiceSynthesis.js` calls `/api/tts`, which only exists as a local Vite middleware spawning `python -m edge_tts`.
  - `user-app/vite.config.js` proxies `/api` to `http://localhost:5000` (a legacy backend that does not exist in this monorepo).
  - In `geminiService.js` (line 200), the fallback to `ai-gateway` passes `systemInstruction`, whereas `ai-gateway/index.ts` (line 55) expects `systemPrompt`, silently dropping system instructions.
- **Root Cause:** Local Vite dev middlewares were built for AI/TTS proxying without corresponding production endpoints in `worker/` or `supabase/functions/`.
- **Recommended Solution:** Implement production endpoints for Groq chat, Groq Whisper transcription, and neural TTS in `worker/` or `supabase/functions/ai-gateway`, and align `systemPrompt` vs `systemInstruction` parameter names.

---

## 4. Major Issues

### MAJ-01: Resume Builder Save & Load Are Completely Broken
- **Severity:** High
- **Affected File:** `user-app/src/components/ResumeBuilder.jsx` (`saveResume` lines 88–115, `loadResume` lines 117–125) and `user-app/src/services/storage.js` (`validateResumeFile` lines 41–63)
- **Description:** `saveResume()` constructs a `.json` filename (`Resume.json`) with `{ type: 'application/pdf' }` and passes it to `uploadResume(file)`. `storage.js` checks `ALLOWED_RESUME_EXTENSIONS = ['pdf', 'doc', 'docx']` and immediately throws `Invalid file extension ".json"`. The `catch` block then falls back to `api.post('/api/resumes')` on `http://localhost:5000` (non-existent), causing every save to fail. `loadResume()` also calls `http://localhost:5000/api/resumes/${resumeId}`.
- **Root Cause:** Mismatch between JSON draft persistence and PDF/DOCX file upload validation, plus leftover `localhost:5000` calls.
- **Recommended Solution:** Generate an actual PDF blob for `uploadResume()` or store structured resume JSON drafts in a dedicated `resume_drafts` table / `users/{id}/resume-drafts/` path with JSON-aware validation.

### MAJ-02: Users Can Self-Reactivate Suspended Accounts via RLS
- **Severity:** High
- **Affected File:** `supabase/migrations/20261003_user_onboarding.sql` (`"Users can update own profile"` lines 80–86)
- **Description:** The `profiles` UPDATE RLS policy allows any authenticated user to update any column on their own row, including `account_status`, `suspended_at`, `suspension_reason`, and `role`. Additionally, neither `user-app` nor `ai-gateway` checks `account_status === 'suspended'` to block suspended users.
- **Root Cause:** Column-level restrictions or `BEFORE UPDATE` trigger protecting admin-only columns were not added.
- **Recommended Solution:** Add a `BEFORE UPDATE` trigger on `profiles` that prevents non-service-role / non-admin sessions from modifying `account_status`, `suspended_at`, `suspension_reason`, or `role`, and enforce `account_status` checks on protected actions.

### MAJ-03: Client-Side Local Credit Fallback & Exposed Developer Credit Mutator Modal
- **Severity:** High
- **Affected Files:** `user-app/src/services/creditService.js` (lines 209–220, 318–360, 395–444), `user-app/src/components/AdminCreditInspectorModal.jsx` (lines 38–97), `user-app/src/components/HeaderCreditPill.jsx` (lines 145–153), `user-app/src/contexts/CreditContext.jsx` (lines 167–177)
- **Description:**
  - `creditService.js` falls back to `localStorage` if Supabase RPCs fail, and `AdminCreditInspectorModal` (accessible in production via `Ctrl+Shift+C` or the "Developer State Inspector" button in `HeaderCreditPill`) includes buttons to add `+50 Credits`, set balance to `0`, or wind back reset/expiration timestamps in `localStorage`.
  - In `creditService.js` line 275, the `demo-guest-user` branch returns `{ remaining: ... }` instead of `{ creditsRemaining: ... }`, causing `CreditContext.jsx` line 133 (`credits_remaining: result.creditsRemaining`) to set `credits_remaining` to `undefined` in Demo Mode until the next refresh.
- **Root Cause:** Dev testing tools and offline fallbacks shipped in production bundle; inconsistent return property name in demo branch.
- **Recommended Solution:** Gate `AdminCreditInspectorModal` behind `import.meta.env.DEV`, remove silent `localStorage` bypasses for authenticated users, and return `creditsRemaining` consistently in `demo-guest-user`.

### MAJ-04: Admin Portal Telemetry & Screening Pages Disconnected from `user-app`
- **Severity:** High
- **Affected Files:** `worker/src/routes/admin/{dashboard,screenings,aiMonitoring}.ts`, `user-app/src/components/ResumeScreenerMain.jsx`, `supabase/functions/ai-gateway/index.ts`
- **Description:** `user-app` and `ai-gateway` never insert rows into `public.screening_results` or `public.ai_request_telemetry` (a search across all of `user-app/src` confirmed zero references to either table). Meanwhile, `screeningReportService.js` saves screening reports only to `localStorage` and `navai-files` storage. As a result, Admin Portal's **Resume Screening** and **AI Usage & Telemetry** pages and dashboard counters remain empty.
- **Root Cause:** Missing telemetry/result persistence from `user-app` / `ai-gateway` into PostgreSQL.
- **Recommended Solution:** Record screening metadata into `screening_results` after screening completes and log AI calls into `ai_request_telemetry` inside `ai-gateway` / backend proxy.

### MAJ-05: Credits Deducted Before AI Generation Without Refund on Failure
- **Severity:** High
- **Affected Files:** `user-app/src/components/AIQuestionGeneratorMain.jsx` (lines 89–144, 159–180), `supabase/functions/ai-gateway/index.ts` (lines 83–100)
- **Description:** `AIQuestionGeneratorMain.jsx` deducts 50 credits via `consume('QUESTION_GENERATOR')` before validating the uploaded resume (in resume mode) or calling `generateInterviewQuestions`. If the AI call fails, it falls back to `http://localhost:5000/api/generatedQuestions/generate` and errors out without refunding the deducted credits.
- **Root Cause:** Pre-deduction without compensating refund transaction on upstream failure.
- **Recommended Solution:** Validate all inputs before deducting credits, and implement an atomic server-side refund or deduct-after-success / reserve-and-commit pattern.

### MAJ-06: Legacy `http://localhost:5000` Calls & Dead Auth Fallback
- **Severity:** High
- **Affected Files:** `user-app/src/contexts/AuthContext.jsx` (lines 61–64, 158–163, 386–407), `user-app/src/components/ResumeBuilder.jsx` (lines 107, 119), `user-app/src/components/AIQuestionGeneratorMain.jsx` (line 130)
- **Description:** `AuthContext.jsx` configures an `axios` instance pointing to `http://localhost:5000` and attempts `/api/users/refresh` on 401. Additionally, lines 158–163 fall back to `localStorage` (`navai_user`) even when `supabase.auth.getSession()` returns no active session, allowing stale local sessions to appear authenticated.
- **Root Cause:** Incomplete migration from an earlier Express backend to Supabase + Cloudflare Worker.
- **Recommended Solution:** Remove `http://localhost:5000` axios client and legacy `/api/*` fallbacks; rely strictly on `supabase.auth` session state (except explicit `/demo` guest mode).

### MAJ-07: Hardcoded Fake Metrics in Admin Dashboard & Analytics
- **Severity:** Medium (Major functional inaccuracy)
- **Affected Files:** `worker/src/routes/admin/dashboard.ts` (lines 105, 113), `worker/src/routes/admin/analytics.ts` (line 74)
- **Description:** `dashboard.ts` hardcodes `apiSuccessRate: 99.8` and sets `activeUsersPeriod` equal to `newUsersPeriod`. `analytics.ts` hardcodes `systemUptimePercentage: 99.98`.
- **Root Cause:** Placeholder constants left in Worker route handlers.
- **Recommended Solution:** Compute `apiSuccessRate` from `ai_request_telemetry` / Worker logs and `activeUsersPeriod` from distinct active `user_id`s across sessions/transactions.

### MAJ-08: Unsanitized PostgREST `.or()` / `.ilike()` Search Parameters in Worker Routes
- **Severity:** High
- **Affected Files:** `worker/src/routes/admin/{resumes,screenings,interviews,questions,auditLogs}.ts`
- **Description:** Unlike `users.ts` (which calls `sanitizeSearchString`), these 5 route handlers interpolate raw `pagination.search` directly into PostgREST `.or(...)` / `.ilike(...)` strings. Special characters (`,`, `.`, `(`, `)`) can break query syntax or inject extra PostgREST filter conditions.
- **Root Cause:** Inconsistent application of `sanitizeSearchString` from `shared/validation/schemas.ts`.
- **Recommended Solution:** Apply `sanitizeSearchString(pagination.search)` (and strip `,().`) in all search-enabled Worker endpoints.

---

## 5. Minor Issues

| ID | Severity | Affected File / Symbol | Description | Recommended Solution |
| :--- | :--- | :--- | :--- | :--- |
| MIN-01 | Low | `user-app/src/components/AIPreview.jsx` | Empty 0-byte file in `src/components/`. | Remove unused file. |
| MIN-02 | Low | `user-app/portBridge.cjs`, `user-app/public/test_*.mp3`, `test_voice_compare.html`, `sample_*.mp3` | Leftover dev/test artifacts in `public/` and root of `user-app` (shipped in `dist/`). | Remove test audio/HTML files and `portBridge.cjs` from production `public/`. |
| MIN-03 | Low | `user-app/public/NavAI create account image.png` vs `navai-create-account.png` | Duplicate 464 KB PNG files; `user-app/index.html` (lines 22, 29) references `/navai-login-page-image.png` which 404s (actual file is `NavAI login page image.png`). | Deduplicate images with kebab-case names and fix `og:image` / `twitter:image` URLs. |
| MIN-04 | Medium | `admin-app/src/layouts/AdminSidebar.jsx` (lines 19, 76–84, 89) & `AdminLayout.jsx` (lines 38–40) | 1) `ChevronRight` is imported but never rendered when `isCollapsed` is true, trapping the sidebar collapsed. 2) `superAdminOnly: true` on `/roles` is never filtered in `NAV_ITEMS.map()`. 3) Fixed `ml-64` / `ml-16` breaks mobile layouts (`< md`). | Render expand button when collapsed, filter `superAdminOnly` items by `adminRole === 'super_admin'`, and add a responsive mobile drawer. |
| MIN-05 | Low | `admin-app/src/contexts/AdminAuthContext.jsx` (`hasPermission`, lines 233–237) | Missing role-to-permission default mapping (unlike Worker's `checkPermission`), hiding action buttons like `users.suspend` for `admin` users with empty `permissions` array. | Mirror the Worker's role permission matrix in `hasPermission()`. |
| MIN-06 | Low | `admin-app/src/pages/{AIUsageMonitoring,AnalyticsReports}.jsx` | Time range pill labels map both `'90d'` and `'all'` to `'All'`. | Add explicit `'90d'` -> `'90 Days'` label. |
| MIN-07 | Low | `admin-app/src/pages/AccessDenied.jsx` | Clicking "Sign Out" calls `logout()` but does not navigate back to `/login`. | Navigate to `/login` after `logout()`. |
| MIN-08 | Low | `admin-app/src/layouts/AdminTopNav.jsx` (lines 47–50) | "Worker API Active" indicator is static; never checks `/health`. | Poll `/api/health` or reflect actual API error state. |
| MIN-09 | Medium | `user-app/src/components/{ResumeScreenerSidebar,AIQuestionGeneratorSidebar,AIInterviewSidebar}.jsx` | "New Screening / New Question Bank / New Interview" buttons call `window.location.reload()`, reloading the entire SPA. | Reset component state via callback props instead of `window.location.reload()`. |
| MIN-10 | Low | `user-app/src/components/MainContent.jsx` (line 277) vs `creditConfig.js` (line 77) | `Spirit Pass` displays `₹79` in `MainContent.jsx` vs `₹100` in `creditConfig.js` and `HeaderCreditPill.jsx`. | Use `SUBSCRIPTION_PLANS.SPIRIT.priceDisplay` as single source of truth. |
| MIN-11 | Low | `user-app/src/components/AppLayout.jsx` (lines 48–56) | Artificial 500ms `setTimeout` on every tab switch; `loadingTimeout` (2000ms) is dead code and timers are not cleaned up on unmount. | Switch `activeSection` immediately or clean up timers in `useEffect`. |
| MIN-12 | Low | `user-app/src/components/LandingPage.jsx` (lines 45–56) | `cancelAnimationFrame(animId)` only cancels the initial frame, not the recursive `requestAnimationFrame(raf)` inside `raf()`. | Store the latest `rafId` in a mutable variable/ref and cancel it on cleanup. |
| MIN-13 | Low | `user-app/src/services/screeningReportService.js` (lines 115–274) | Hardcoded personal resume data (`Hemanth_Chowdary_Resume (7).pdf`) used as the `/demo` / `test` report. | Replace with anonymized synthetic sample data. |
| MIN-14 | Low | `admin-app/src/pages/{UserManagement,AdminRoleManagement,AuditLogsSecurity,AIUsageMonitoring,...}.jsx` | Fetch errors are only logged to `console.error` without UI error banners. | Display a user-visible error banner with a Retry button (matching `Overview.jsx`). |

---

## 6. Security Issues

1. **CRIT-01 (Critical):** `OPENROUTER_API_KEY` committed in `supabase/.env.example`.
2. **CRIT-02 (Critical):** Hardcoded Super Admin password in `admin-app/src/contexts/AdminAuthContext.jsx` and `supabase/migrations/20261005_seed_super_admin.sql`.
3. **CRIT-03 (Critical):** Unauthenticated/unrestricted `SECURITY DEFINER` RPCs (`admin_adjust_user_credits`, `purchase_user_plan`, `get_user_credits`, `consume_user_credits`, `get_user_credit_ledger`, `suspend_user_account`, `reactivate_user_account`) lacking `auth.uid()` / `is_admin()` checks, `REVOKE FROM PUBLIC`, and `SET search_path = public`.
4. **CRIT-04 (Critical):** `supabase/functions/ai-gateway/index.ts` allows unauthenticated AI calls when `Authorization` header is omitted.
5. **CRIT-05 (Critical):** `worker/src/index.ts` never passes `requiredPermission` to `authorizeAdmin()`, bypassing RBAC for `analyst`, `support_admin`, and `billing_admin`.
6. **MAJ-02 (High):** `profiles` UPDATE RLS policy lets users overwrite `account_status` and `role` on their own row.
7. **MAJ-08 (High):** Unsanitized PostgREST `.or()` / `.ilike()` filter strings in 5 Worker admin routes.
8. **SEC-08 (Medium):** `worker/src/services/supabaseService.ts` (lines 26–28) silently falls back from `SUPABASE_SERVICE_ROLE_KEY` to `SUPABASE_ANON_KEY` if the service role key is missing, and hardcodes a fallback key.
9. **SEC-09 (Medium):** `supabase/migrations/20261004_admin_portal_rbac_and_audit.sql` (line 412) allows `ai_request_telemetry` inserts with `auth.uid() IS NULL`.
10. **SEC-10 (Low):** `supabase/functions/*/index.ts` use `Access-Control-Allow-Origin: '*'` instead of an origin allowlist.

---

## 7. Performance Issues

1. **PERF-01 (High — Bundle Size):** `user-app` builds into a single **4,631.29 kB** (`1,326.13 kB` gzip) JS chunk (`dist/assets/index-244e222f.js`) with zero `manualChunks` and zero `React.lazy()` code-splitting. Heavy libraries (`three`, `@react-three/fiber`, `framer-motion`, `gsap`, `@react-pdf/renderer`, `html2pdf.js`, `docx`, `lottie-react`) are all loaded eagerly on initial page load.
   - *Fix:* Add `React.lazy()` route/section splitting (`LandingPage`, `ResumeBuilder`, `ResumeScreener`, `AIInterview`, `AIQuestionGenerator`) and configure `build.rollupOptions.output.manualChunks` in `user-app/vite.config.js`.
2. **PERF-02 (Medium — Full Table Scans in Worker):**
   - `worker/src/routes/admin/dashboard.ts` fetches all rows of `user_subscriptions` (`total_credits_consumed`) to sum in JS.
   - `worker/src/routes/admin/analytics.ts` fetches all `profiles.created_at` rows to bucket by day in JS.
   - `worker/src/routes/admin/authAnalytics.ts` fetches all `profiles.account_status` rows to count active/suspended in JS.
   - *Fix:* Replace with PostgreSQL aggregate RPCs (`SUM`, `COUNT ... GROUP BY`, `date_trunc`).
3. **PERF-03 (Medium — Telemetry Query Cap):** `worker/src/routes/admin/aiMonitoring.ts` (line 29) applies `.limit(500)` before aggregating in JS, causing inaccurate metrics once telemetry exceeds 500 rows.
4. **PERF-04 (Low — Rate Limiter):** `worker/src/middleware/rateLimit.ts` uses an isolate-local `Map` (`RATE_LIMIT_KV` is unused and commented out in `wrangler.toml`) and never prunes expired keys.
5. **PERF-05 (Low — Unnecessary Dev Assets):** `user-app/public/` contains ~1.1 MB of test `.mp3` files and duplicate ~464 KB PNGs copied into `dist/`.

---

## 8. Component-by-Component Results

| Module / Component | Expected Functionality | Actual Implementation | Testing Performed | Result | Identified Issues |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`shared/`** (`types`, `schemas`) | Canonical TS contracts & input/pagination helpers | Clean TS types & pure validators | Typechecked via `worker` build | **PASS** | None |
| **`worker/`** (Cloudflare Worker API) | Auth, RBAC, CORS, rate limit, 14 admin routes | Auth & CORS work; RBAC permissions not wired; 5 routes unsanitized | `tsc --noEmit` passed; runtime not tested in sandbox | **FAIL** | CRIT-05, MAJ-07, MAJ-08, SEC-08, PERF-02..04 |
| **`supabase/functions/`** | Secure AI gateway, credits, storage retention | `ai-gateway` skips auth if no header; `storage-manager` & `credits-manager` require auth | Static code audit | **FAIL** | CRIT-04, CRIT-06, SEC-10 |
| **`supabase/migrations/`** | Schema, RLS, atomic credit & admin RPCs | Solid schema & atomic `FOR UPDATE` logic, but missing `auth.uid()` / role guards on RPCs | Static SQL audit | **FAIL** | CRIT-02, CRIT-03, MAJ-02, SEC-09 |
| **`admin-app/`** (15 pages + layout) | Secure admin dashboard & CRUD | Builds cleanly; hardcoded super admin creds, broken sidebar expand, missing error banners | `vite build` passed | **FAIL** | CRIT-02, MIN-04..08, MIN-14 |
| **`user-app` Auth & Onboarding** | Supabase Auth, Google OAuth, 5-step onboarding, `/demo` | Works with Supabase; legacy `localhost:5000` axios & localStorage fallback remain | Static audit; `vite build` passed | **PARTIAL** | MAJ-06 |
| **`user-app` Credit System** | Server-authoritative 100/500 credit cycles | `creditConfig` & local state machine pass 100% of unit tests; demo return key bug & exposed inspector | `creditSystem.test.js` passed (local fallback) | **PARTIAL** | CRIT-03, MAJ-03, MAJ-05 |
| **`user-app` Resume Builder** | Draft resume, enhance with AI, export PDF/DOCX, save | PDF/DOCX & AI enhance implemented; `saveResume` fails `.json` validation & calls `localhost:5000` | Static audit; `vite build` passed | **FAIL** | MAJ-01 |
| **`user-app` Resume Screener** | Validate resume+JD, score ATS & JD match, save report | Validator & scoring tests pass; never writes to `screening_results` DB table | `resumeScreener.test.js` (36/36) & `resumeValidator.test.js` (28/28) passed | **PARTIAL** | MAJ-04, MIN-09 |
| **`user-app` Question Generator** | Generate & store up to 2 question sets | Charges credits before AI call without refund; fallback hits `localhost:5000` | Static audit | **PARTIAL** | MAJ-05, MAJ-06, MIN-09 |
| **`user-app` AI Interview** | Voice-to-voice mock interview + evaluation | Streaming/orchestrator tests pass; Groq & `/api/tts` fail in production without Vite proxy | `realTimeStreaming.test.js` & `interviewExperience.test.js` passed | **PARTIAL** | CRIT-06, MIN-09 |
| **`user-app` Landing Page** | Responsive marketing showcase | Renders all 11 sections; minor Lenis `rAF` leak & broken `og:image` | Static audit; `vite build` passed | **PARTIAL** | MIN-03, MIN-12 |

---

## 9. API & Database Results

- **Worker API (`worker/src/index.ts`):** All 21 route patterns in `index.ts` match `admin-app/src/services/api.js` 1:1. Could not execute live HTTP requests in the sandbox because `wrangler dev` / remote Supabase requires network access.
- **Database Schema & Queries:**
  - `user_subscriptions`, `credit_transactions`, `credit_system_config`, `profiles`, `resumes`, `generated_questions`, `admin_roles`, `admin_audit_logs`, `system_settings`, `screening_results`, `interview_sessions`, `ai_request_telemetry` are well-indexed and normalized.
  - **Integration Disconnect:** `screening_results` and `ai_request_telemetry` are queried by `worker/` and `admin-app/` but never written to by `user-app/` or `ai-gateway/`.
  - **Security Gap:** `SECURITY DEFINER` RPCs and `profiles` UPDATE RLS policy allow privilege escalation and free credit/plan manipulation.

---

## 10. Test Execution Results

| Command | Scope | Result | Notes |
| :--- | :--- | :--- | :--- |
| `node --test user-app/src/tests/creditSystem.test.js user-app/src/tests/resumeScreener.test.js user-app/src/tests/resumeValidator.test.js user-app/src/tests/realTimeStreaming.test.js user-app/src/tests/interviewExperience.test.js` | All 5 test suites in `user-app/src/tests/` | **PASS (5/5 suites, 0 failed)** | `resumeScreener.test.js`: 36 passed; `resumeValidator.test.js`: 28 passed; `creditSystem.test.js` fell back to local credit machine because Supabase network is unavailable in sandbox. |
| `npm run build` | `user-app`, `admin-app`, `worker` (`tsc --noEmit`) | **PASS (Exit 0)** | `user-app` built in 1m 4s (single 4.63 MB JS chunk warning); `admin-app` built in 26.34s; `worker` typechecked with 0 errors. |
| Lint / Typecheck (`user-app`, `admin-app`) | ESLint / TypeScript | **NOT TESTED** | No `lint` or `test` scripts configured in root, `user-app`, or `admin-app` `package.json`. |
| Live E2E / API / Browser Console | Live Worker + Supabase + AI APIs | **NOT TESTED** | Sandbox blocks outbound network requests (`fetch` to Supabase failed) and no live browser/server session was launched. |

---

## 11. Recommended Fixes (Prioritized)

1. **Immediate (Security — P0):**
   - Rotate the `OPENROUTER_API_KEY` in `supabase/.env.example` and replace with a placeholder.
   - Rotate the Super Admin password, remove `SUPER_ADMIN_DEV_PASS` and `navai_admin_local_session` from `admin-app/src/contexts/AdminAuthContext.jsx`, and remove plaintext credentials from `20261005_seed_super_admin.sql`.
   - Deploy a new SQL migration to lock down all `SECURITY DEFINER` RPCs (`auth.uid()` checks, `is_admin()` checks, `REVOKE ALL FROM PUBLIC`, `SET search_path = public`) and protect `profiles.account_status` / `profiles.role` via a `BEFORE UPDATE` trigger.
   - Require valid Supabase Auth JWTs on `supabase/functions/ai-gateway/index.ts` for all tasks.
   - Wire `AdminPermission` checks into every route in `worker/src/index.ts`.
2. **High Priority (Functionality — P1):**
   - Add production Worker or Edge Function endpoints for Groq Chat, Groq Whisper STT, and TTS so `user-app` works outside local Vite dev mode, and fix `systemPrompt` vs `systemInstruction` in `geminiService.js`.
   - Fix `ResumeBuilder.jsx` `saveResume()` / `loadResume()` to store/load JSON drafts properly without triggering PDF extension errors or `localhost:5000`.
   - Persist `screening_results` and `ai_request_telemetry` from `user-app` / `ai-gateway` so Admin Portal telemetry works end-to-end.
   - Remove `AdminCreditInspectorModal` from production builds (gate behind `import.meta.env.DEV`), fix `creditsRemaining` in `creditService.js` demo branch, and add credit refund/post-success deduction in `AIQuestionGeneratorMain.jsx`.
3. **Medium/Low Priority (UX, Performance, Cleanup — P2):**
   - Add `React.lazy()` code-splitting and `manualChunks` in `user-app/vite.config.js` to break up the 4.63 MB bundle.
   - Fix `AdminSidebar.jsx` expand button, `superAdminOnly` filtering, and mobile responsiveness.
   - Replace `window.location.reload()` in sidebars, fix `og:image` in `user-app/index.html`, remove `AIPreview.jsx` and test audio files from `public/`, and replace hardcoded KPIs in `worker/src/routes/admin/{dashboard,analytics}.ts`.

---

## 12. Overall Project Status

**Classification: FAIL (Critical Security & Production-Readiness Blockers)**

While the monorepo compiles cleanly (`npm run build` passes across `user-app`, `admin-app`, and `worker`) and all 5 unit/integration test suites pass locally, the application is **not ready for production deployment** in its current state due to:
1. **Critical security vulnerabilities** (committed API key, hardcoded Super Admin password + client auth bypass, unauthenticated `ai-gateway`, privilege-escalatable `SECURITY DEFINER` SQL RPCs, and un-enforced Worker RBAC).
2. **Broken production paths** (Groq STT/Chat and TTS depend on local Vite dev middlewares; `ResumeBuilder` save/load fails; `screening_results` and `ai_request_telemetry` are never populated).

Addressing the P0 security items and P1 functional/production-routing fixes will bring the platform to a production-ready state.

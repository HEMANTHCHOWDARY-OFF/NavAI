# NavAI Security Audit Report

**Audit Date:** 2026-12-21  
**Scope:** `user-app/`, `admin-app/`, `worker/`, `shared/`, `supabase/migrations/`, `.github/workflows/ci.yml`, root configs, built assets in `worker/public/`, and local Git history.  
**Mode:** Read-only static code, configuration, and schema audit (no code modified, no network/production probing).

---

## 1. Summary & Overall Risk

**Overall Risk Rating: HIGH**

NavAI has a strong foundational security posture in several critical areas: strict Supabase Row-Level Security (RLS) on user tables and storage buckets, hardened `SECURITY DEFINER` RPCs with `search_path = public` and `auth.uid()` checks, atomic credit deduction, PII redaction before LLM calls, CORS origin allowlisting, and one-time ticket authentication for Live interview WebSockets.

However, the audit identified **2 Critical**, **3 High**, **4 Medium**, and **2 Low** findings that require remediation before production exposure—most urgently an unauthenticated/unrate-limited `/api/tts` endpoint, hardcoded super-admin credentials in the admin frontend source, client-controlled `systemInstruction`/`systemPrompt` parameters that bypass AI safety guards, and a cross-user IDOR in interview transcript evaluation.

---

## 2. Architecture & Data Flow Summary

- **Frontends:**
  - `user-app/` (React 18 + Vite 4, `user-app/package.json`) — User portal (auth, resume upload/screening, AI interviews, roadmaps).
  - `admin-app/` (React 18 + Vite 5, `admin-app/package.json`) — Admin portal (RBAC dashboard, user management, audit logs, AI monitoring, system settings).
  - Both SPAs are built and served from `worker/public/` via Cloudflare Workers `[assets]` (`worker/wrangler.toml:40-44`).
- **Backend / Edge API:**
  - `worker/` (Cloudflare Worker, TypeScript) — Handles `/api/auth/session/*`, `/api/ai/*`, `/api/tts`, and `/api/admin/*` (`worker/src/index.ts`), plus Durable Objects `QuotaCoordinator` and `InterviewSessionDO` (`worker/wrangler.toml:25-30`).
- **Databases & Storage:**
  - **Supabase PostgreSQL & Auth** (`worker/wrangler.toml:12`) — Profiles, subscriptions/credits, `admin_roles`, `admin_audit_logs`, `resumes`, `screening_results`, `interview_sessions`, `interview_transcripts`, `user_roadmaps`, `roadmap_items`, `system_settings`.
  - **Supabase Storage (`navai-files`)** — Private bucket (`public = false`, 10 MB limit, PDF/DOC/DOCX/JSON) scoped to `users/{auth.uid()}/*` (`supabase/migrations/20261001_storage_and_retention.sql`).
  - **Upstash Redis** (`worker/src/services/redisCache.ts`) — Distributed rate limiting and settings caching.
  - **Firebase Firestore / Analytics** (`user-app/src/utils/firebaseClient.js`) — Client-side Firestore & Analytics initialization.
- **Third-Party AI Providers:**
  - Google Gemini (LLM, STT, Gemini Live WebSocket), Groq (LLM, Whisper STT), Cloudflare Workers AI (`@cf/deepgram/aura-1` TTS, fallback LLM), and OpenAI-compatible adapters (`Cerebras`, `NVIDIA`, `OpenRouter`, `SambaNova` defined in `worker/src/config.ts`).

---

## 3. Findings (Ranked by Severity)

### Critical

#### [C-01] Unauthenticated and Unrate-Limited TTS Endpoint (`/api/tts`)
- **File & Line:** `worker/src/index.ts:194-196`, `worker/src/routes/ai-interview.ts:1011-1072` (`handleTts`)
- **Evidence:**  
  `handleTts` does not call `authenticateRequest(request, env)` or `checkRateLimit`/`checkAbuseLimit`. It parses `{ text, voice }` (up to 1,500 characters) and directly executes `env.AI.run('@cf/deepgram/aura-1', ...)`.
- **Impact:**  
  Any unauthenticated internet user can repeatedly call `POST /api/tts` to exhaust the Cloudflare Workers AI daily neuron quota (`10,000 Neurons/day` free tier noted in `worker/wrangler.toml:34`) or cause unbounded AI billing / denial of service for legitimate users.
- **Recommended Fix:**  
  Require `authenticateRequest(request, env)` and apply `checkRateLimit` / `checkAbuseLimit` at the start of `handleTts`.
- **How to Verify:**  
  Send an unauthenticated `POST /api/tts` request without a `Bearer` token and confirm it returns `401 Unauthorized`; send rapid authenticated requests past the threshold and confirm `429 Too Many Requests`.

#### [C-02] Hardcoded Super-Admin Credentials and Client-Side Role Fallback
- **File & Line:** `admin-app/src/contexts/AdminAuthContext.jsx:8-9`, `117-135`, `241-270`; `admin-app/src/services/api.js:30-37`, `77-80`; `worker/public/admin/assets/index-DkwCUuxi.js:9`
- **Evidence:**  
  `SUPER_ADMIN_EMAIL` (`[REDACTED_EMAIL]`) and `SUPER_ADMIN_PASS` (`[REDACTED_PASSWORD]`) are hardcoded in `admin-app/src/contexts/AdminAuthContext.jsx:8-9`. While Vite tree-shook the `import.meta.env.DEV` password check out of `worker/public/admin/assets/index-DkwCUuxi.js`, the plaintext credential remains in source control/local repo, `local_dev_admin_token` is present in `worker/public/admin/assets/index-DkwCUuxi.js:9`, and `verifyAdminRole` (`AdminAuthContext.jsx:117-135`) still elevates any user whose email matches `SUPER_ADMIN_EMAIL` to `super_admin` in the UI even if `admin_roles` has no active record.
- **Impact:**  
  Anyone with repository access obtains a super-admin email/password pair; if reused in Supabase Auth, it enables full administrative takeover. Client-side role fallback can also mask revoked admin access in the UI (though backend `authorizeAdmin` enforces `admin_roles`).
- **Recommended Fix:**  
  1. Remove `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASS`, `local_dev_admin_token`, and the email-based fallback in `verifyAdminRole`.  
  2. Rotate the affected super-admin password in Supabase Auth immediately.  
  3. Use standard Supabase Auth test accounts in local development.
- **How to Verify:**  
  Search `admin-app/src/` and `worker/public/admin/` for `SUPER_ADMIN_PASS` and `local_dev_admin_token` and confirm zero matches; verify a user without an active `admin_roles` row receives `Access Denied` in the Admin UI.

---

### High

#### [H-01] Client-Controlled `systemInstruction` / `systemPrompt` Bypasses AI Safety Guards
- **File & Line:** `worker/src/routes/ai-routes.ts:86-88`, `145`, `183`; `worker/src/routes/ai-interview.ts:283`, `423-425`; `worker/src/ai-gateway/interviewSessionDo.ts:236-246`; `worker/src/ai-gateway/guards.ts:28`
- **Evidence:**  
  `handleScreening`, `handleQuestions`, `handleBuilder`, `handleInterviewStart` (forwarded to `InterviewSessionDO`), and `handleInterviewTurn` accept `body.systemInstruction` or `body.systemPrompt` from the client and insert it as `{ role: 'system', content: ... }`. Meanwhile, `runLocalGuards` (`worker/src/ai-gateway/guards.ts:28`) skips all system messages (`if (m.role === 'system') continue;`).
- **Impact:**  
  Any authenticated user can supply arbitrary `systemInstruction`/`systemPrompt` payloads to bypass `runLocalGuards` (prompt injection, profanity, and length checks) and hijack NavAI's paid LLM and Gemini Live sessions for arbitrary off-label use.
- **Recommended Fix:**  
  Construct all `system` prompts strictly server-side from validated parameters (`role`, `level`, `section`, etc.). Ignore or reject any client-supplied `systemInstruction`/`systemPrompt`, and ensure `runLocalGuards` checks total payload size across all client-derived inputs.
- **How to Verify:**  
  Send `systemInstruction` / `systemPrompt` in requests to `/api/ai/screening`, `/api/ai/questions`, `/api/ai/builder`, `/api/ai/interview/start`, and `/api/ai/interview/turn` and confirm the server ignores it and uses only the server-defined system prompt.

#### [H-02] Cross-User IDOR in Interview Evaluation & Per-Isolate State Bypass
- **File & Line:** `worker/src/routes/ai-interview.ts:50-53`, `389-395`, `879-903`
- **Evidence:**  
  1. `handleInterviewEvaluate` (`worker/src/routes/ai-interview.ts:887-903`) uses `createAdminServiceClient(env)` (bypassing RLS) to query `interview_transcripts` with `.eq('session_id', sessionId)` without filtering by `.eq('user_id', auth.user.id)`.  
  2. `interviewStateCache` (`ai-interview.ts:50`) is an isolate-local `Map`, and `getOrCreateInterviewState(sessionId, auth.user.id)` does not verify `st.userId === auth.user.id` when a cached session exists.
- **Impact:**  
  An authenticated user who supplies another user's `sessionId` can trigger evaluation of that user's `interview_transcripts` and read the generated feedback/report (IDOR). Additionally, per-isolate in-memory state allows bypassing the 8-question limit across Cloudflare Worker isolates.
- **Recommended Fix:**  
  Filter `interview_transcripts` (and `interview_sessions`) by both `.eq('session_id', sessionId)` and `.eq('user_id', auth.user.id)`, check ownership in `getOrCreateInterviewState`, and persist turn counts in `InterviewSessionDO` or Supabase rather than an isolate-local `Map`.
- **How to Verify:**  
  Attempt `POST /api/ai/evaluate` as User B using User A's `sessionId` and confirm a `403`/`404` response.

#### [H-03] Missing Rate Limiting & Audio Size Limits on AI/STT Endpoints
- **File & Line:** `worker/src/routes/ai-routes.ts:121-263` (`handleQuestions`, `handleBuilder`, `handleClassify`); `worker/src/routes/ai-interview.ts:350-435` (`handleInterviewTurn`), `985-1009` (`handleStt`)
- **Evidence:**  
  Unlike `handleScreening`, `handleRoadmapGenerate`, and `handleRoadmapOutline`, these five routes do not call `checkRateLimit` or `checkAbuseLimit`. Furthermore, `handleStt` buffers `await audioFile.arrayBuffer()` without enforcing a maximum file size or MIME-type allowlist.
- **Impact:**  
  Authenticated users can flood these endpoints to exhaust upstream Gemini/Groq RPM, TPM, and audio-seconds quotas, or send oversized uploads to `handleStt` causing Worker memory exhaustion.
- **Recommended Fix:**  
  Apply `checkAbuseLimit` (per-IP and per-user) to all AI and STT routes, and enforce a strict max file size (e.g., 10 MB) and allowed audio MIME types in `handleStt` before reading `arrayBuffer()`.
- **How to Verify:**  
  Upload a >10 MB payload to `/api/ai/stt` and confirm `413`/`400` rejection; exceed per-minute request thresholds on `/api/ai/questions`, `/api/ai/builder`, `/api/ai/classify`, `/api/ai/interview/turn`, and `/api/ai/stt` and confirm `429`.

---

### Medium

#### [M-01] Missing HTTP Security Headers on Worker API & Static Frontend Responses
- **File & Line:** `worker/src/index.ts:81-97`, `385-404`
- **Evidence:**  
  Responses from `worker/src/index.ts` and static assets served via `env.ASSETS.fetch(request)` do not include `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Strict-Transport-Security`, or `Referrer-Policy`. No `_headers` file exists in `worker/public`, `user-app/public`, or `admin-app/public`.
- **Impact:**  
  Increased risk of clickjacking, MIME sniffing, and broader script execution impact if an XSS bug is introduced.
- **Recommended Fix:**  
  Add a response-header wrapper in `worker/src/index.ts` (and/or `_headers` for static assets) setting `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security: max-age=31536000; includeSubDomains`, and a tailored `Content-Security-Policy`.
- **How to Verify:**  
  Inspect HTTP response headers on `/` and `/api/health` and confirm all security headers are present.

#### [M-02] Over-Broad `select('*')` in Admin User Queries & Unvalidated `system_settings` Updates
- **File & Line:** `worker/src/routes/admin/users.ts:14`, `87`, `151-165`; `worker/src/routes/admin/settings.ts:69-90`
- **Evidence:**  
  `handleGetUsers` and `handleGetUserDetail` query `profiles` with `select('*')`. `handleUpdateSetting` accepts any `key` path parameter and any `body.value` JSON object without validating against an allowlist of setting keys or schemas.
- **Impact:**  
  Unnecessary exposure of all profile columns in admin API responses, and risk of corrupting or misconfiguring runtime AI/rate-limit settings via malformed `system_settings` payloads.
- **Recommended Fix:**  
  Explicitly list required columns in `profiles` queries, enforce max length on `reason` in `handleSuspendUser`, and validate `key` and `body.value` against a strict schema/allowlist in `handleUpdateSetting`.
- **How to Verify:**  
  Send an unknown `key` or malformed `value` to `PUT /api/admin/settings/:key` and confirm `400 Bad Request`.

#### [M-03] `X-Forwarded-For` Fallback & Isolate-Local Rate-Limit Fallback
- **File & Line:** `worker/src/routes/authSession.ts:25-31`, `worker/src/services/auditService.ts:18`, `worker/src/middleware/rateLimit.ts:12`, `71-108`, `worker/wrangler.toml:15-17`
- **Evidence:**  
  `authSession.ts` and `auditService.ts` fall back to `X-Forwarded-For` when `CF-Connecting-IP` is absent. `rateLimit.ts` falls back to an isolate-local `inMemoryRateLimitMap` if Upstash Redis is unavailable, and `RATE_LIMIT_KV` is commented out in `worker/wrangler.toml:15-17`.
- **Impact:**  
  If Redis is unconfigured or unreachable, rate limits are not shared across Cloudflare edge isolates and can be bypassed.
- **Recommended Fix:**  
  Prefer `CF-Connecting-IP` exclusively in Cloudflare Workers, and configure `RATE_LIMIT_KV` or ensure Upstash Redis health monitoring/alerting is active.
- **How to Verify:**  
  Verify `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set in Cloudflare Worker secrets and test rate-limit enforcement across concurrent requests.

#### [M-04] Hardcoded Firebase Client Config & Backend Keys in Frontend `.env`
- **File & Line:** `user-app/src/utils/firebaseClient.js:13`, `worker/public/assets/index-eb94d17e.js:3474`, `.env`, `user-app/.env`
- **Evidence:**  
  `user-app/src/utils/firebaseClient.js:13` hardcodes a Firebase Web `apiKey` (`[REDACTED_GOOGLE_API_KEY]`). Additionally, `.env` and `user-app/.env` contain `GEMINI_API_KEY` and `GROQ_API_KEY` (not `VITE_`-prefixed, so not bundled into client JS, but present in frontend workspace env files).
- **Impact:**  
  If the Firebase API key is not restricted by HTTP referrer and allowed APIs in Google Cloud Console, it could be abused against enabled Firebase/Google APIs. Keeping backend AI keys in `user-app/.env` increases the risk of accidental client bundling if renamed with `VITE_`.
- **Recommended Fix:**  
  Remove `GEMINI_API_KEY` and `GROQ_API_KEY` from `user-app/.env` (keep them only in `worker/.dev.vars` / Cloudflare secrets), and verify HTTP referrer + API restrictions on the Firebase key in Google Cloud Console.
- **How to Verify:**  
  Check `user-app/.env` contains only `VITE_*` public variables and confirm Firebase API key restrictions in Google Cloud Console.

---

### Low

#### [L-01] Raw Internal Error Messages Returned in API Responses
- **File & Line:** `worker/src/index.ts:153-160`, `374-382`; `worker/src/routes/admin/users.ts:34`, `75`; `worker/src/routes/ai-interview.ts:1069-1070`
- **Evidence:**  
  Several catch blocks and Supabase error handlers return `err.message` or `error.message` directly to clients.
- **Impact:**  
  May expose internal database constraint names, column names, or upstream provider errors.
- **Recommended Fix:**  
  Log detailed errors server-side and return generic, structured error codes/messages to clients.
- **How to Verify:**  
  Trigger a malformed query or upstream failure and confirm the HTTP response contains only a generic error code/message.

#### [L-02] CI Lacks Dependency Vulnerability Scanning & Secret Scanning
- **File & Line:** `.github/workflows/ci.yml:1-110`
- **Evidence:**  
  `.github/workflows/ci.yml` runs `npm ci`, builds frontends, and typechecks `worker`, but has no `npm audit` / `pnpm audit` or secret-scanning job.
- **Impact:**  
  Known vulnerable dependencies or accidental secret commits may go undetected in PRs.
- **Recommended Fix:**  
  Add `npm audit --audit-level=high` (or `pnpm audit`) and a secret scanner (e.g., `gitleaks`) to `.github/workflows/ci.yml`.
- **How to Verify:**  
  Run CI on a test PR and confirm the audit and secret-scan steps execute.

---

## 4. What Was Checked and Found Safe

- **Git History & `.gitignore`:** `.env` and `.dev.vars` are properly listed in `.gitignore` and have never been committed to Git history (`git log --all --full-history --stat` returned empty for `.env`/`.dev.vars`).
- **Built Client Bundles:** `worker/public/assets/` and `worker/public/admin/assets/` do not contain `GEMINI_API_KEY`, `GROQ_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, or `SUPER_ADMIN_PASS` (the `DEV`-only password branch was tree-shaken out of the production admin bundle).
- **CORS Policy (`worker/src/middleware/cors.ts`):** Uses an explicit origin allowlist (`getAllowedOrigins(env)`) with `Vary: Origin` rather than wildcard `*` with credentials.
- **Authentication & Admin RBAC (`worker/src/middleware/authentication.ts`, `authorization.ts`, `worker/src/index.ts`):** All `/api/admin/*` routes verify Supabase JWT via `supabase.auth.getUser(token)` and check `admin_roles` (`is_active = true`) plus route-level permissions (`resolveRequiredPermission`). Role assignment/revocation and system settings updates enforce `super_admin` server-side.
- **Database & Storage RLS (`supabase/migrations/`):**
  - `user_subscriptions` and `credit_transactions` block all direct `INSERT`/`UPDATE`/`DELETE` from `anon`/`authenticated` (`20261208_harden_credits_rls_and_atomic_rpc.sql`).
  - `profiles` protects `account_status`, `suspended_at`, `suspension_reason`, and `role` via `trg_protect_profile_admin_columns` (`20261203_security_hardening_rpcs_and_rls.sql`).
  - `resumes`, `generated_questions`, `user_roadmaps`, `roadmap_items`, and `navai-files` storage bucket enforce `auth.uid() = user_id` / `users/{auth.uid()}/*` (`20261001_storage_and_retention.sql`, `20261213_roadmap_system.sql`).
- **Single-Device Session & WebSocket Auth (`worker/src/services/sessionService.ts`, `interviewSessionDo.ts`):** Live interview WebSockets use short-lived (60s), one-time-use tickets rather than passing JWTs in query strings.
- **PII Redaction & Mock-AI Guard (`worker/src/ai-gateway/redact.ts`, `index.ts`):** `redactPII` strips emails, phones, Aadhaar, PAN, DOB, addresses, and personal URLs for PII-bearing tasks; `x-mock-ai` is strictly ignored outside `ENVIRONMENT === 'staging'`.
- **XSS / Code Execution Sinks:** No `dangerouslySetInnerHTML`, `eval()`, or `document.write()` usages were found in `user-app/src` or `admin-app/src` (only `rootEl.innerHTML = ''` in `user-app/src/main.jsx:242`).
- **Location Data:** No `navigator.geolocation` usage was found in `user-app/src` or `admin-app/src`. IP addresses are collected only in `admin_audit_logs` and `claim_device_session`.

---

## 5. What Could Not Be Checked (Unverified)

- **Dependency CVE Scan (`Unverified`):** Running `npm audit` / `pnpm audit` requires network access to the npm registry, which was not executed per the read-only/ask-before-network rule.
- **Live Supabase Project Configuration (`Unverified`):** Live Auth settings (password policy, MFA, email confirmation, redirect URLs), live RLS state on any tables created outside `supabase/migrations/`, and automated database backup/PITR schedules.
- **Cloudflare Production Settings (`Unverified`):** Live `wrangler secret` values, WAF/DDoS rules, TLS/HSTS edge settings, Upstash Redis TLS/auth, and Cloudflare log retention/alerting.
- **Google Cloud / Firebase Console (`Unverified`):** HTTP referrer and API restrictions on the hardcoded Firebase Web API key.

---

## 6. Prioritized Remediation Plan

1. **Immediate (Critical):**
   - Add `authenticateRequest` + `checkRateLimit` to `handleTts` (`worker/src/routes/ai-interview.ts`).
   - Remove hardcoded `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASS`, `local_dev_admin_token`, and UI role fallback from `admin-app/src/contexts/AdminAuthContext.jsx` and `admin-app/src/services/api.js`; rotate the super-admin password in Supabase Auth.
2. **Short-Term (High):**
   - Strip client-supplied `systemInstruction` / `systemPrompt` from all AI routes (`ai-routes.ts`, `ai-interview.ts`, `interviewSessionDo.ts`).
   - Enforce `user_id` ownership in `handleInterviewEvaluate` and `getOrCreateInterviewState`, and move turn state out of isolate memory.
   - Add `checkAbuseLimit` to `handleQuestions`, `handleBuilder`, `handleClassify`, `handleInterviewTurn`, and `handleStt`, plus file-size/MIME validation on `handleStt`.
3. **Medium-Term (Medium):**
   - Add security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `HSTS`, `Referrer-Policy`) in `worker/src/index.ts` and static `_headers`.
   - Tighten `profiles` column selection and `system_settings` key/value validation in admin routes.
   - Clean up `GEMINI_API_KEY`/`GROQ_API_KEY` from `user-app/.env` and verify Firebase key restrictions + Upstash Redis/KV rate limiting.
4. **Ongoing (Low & Verification):**
   - Sanitize error messages returned in API responses.
   - Add `npm audit` and secret scanning to `.github/workflows/ci.yml`.
   - With your approval, run `pnpm audit` / `npm audit` to check for known CVEs in `user-app`, `admin-app`, and `worker`.

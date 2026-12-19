# NavAI — Application Architecture, Features, AI Pipeline & Deployment Specification

This document provides a complete technical and product overview of the **NavAI** career acceleration platform, covering application features and input/output validations, the multi-tier AI fallback pipeline, pricing and credit economics, the full technology stack, Supabase authentication/database/storage limits, and the Cloudflare production deployment roadmap.

---

## 1. Application Features (Inputs, Validations & Outputs)

NavAI consists of a **User Portal** (`user-app/`) and an **Admin Portal** (`admin-app/`), backed by a **Cloudflare Worker API** (`worker/`) and **Supabase**.

### 1.1 AI Resume Screener
Evaluates how well a candidate's resume aligns with a target Job Description using deterministic scoring backed by AI requirement extraction.

| Aspect | Details |
| :--- | :--- |
| **Inputs** | • Resume file (`.pdf`, `.docx`, `.txt`, up to **10 MB**) or pasted resume text<br>• Target Job Description (role, responsibilities, required skills, qualifications) |
| **Resume Validations** (`resumeValidator.js`, `resumeExtractionValidator.js`) | 1. **File-Level**: Non-empty (`> 0 B`), max **10 MB** (`10,485,760 B`), extension allowlist (`pdf`, `docx`, `txt`; legacy binary `.doc` rejected), MIME check.<br>2. **Magic-Byte & Container Inspection**: Sniffs leading bytes (`%PDF-`, ZIP `PK` header with `[Content_Types].xml` + `word/document.xml`, rejects OLE/encrypted files, executables, and images disguised as text).<br>3. **Extraction**: `pdfjs-dist` (capped at 12 pages) for PDFs; `JSZip` XML parser for DOCX (reads headers, body, footers, hyperlinks; strips hidden `<w:vanish>` text).<br>4. **Content & Security**: Word count bounds (**40 – 8,000 words**; `> 3,500` words requires a strong resume score `>= 14`), placeholder/template detection (`[Your Name]`, `John Doe`, `lorem ipsum`), and **Prompt Injection** blocking (`ignore previous instructions`, `<system>`, score-manipulation phrases).<br>5. **Weighted Resume vs. Archetype Classifier**: Requires Resume Score `>= 7` (section headings, contact info, date ranges, action verbs, degrees, skills) and rejects 9 non-resume archetypes (`research_paper`, `lab_manual`, `invoice`, `job_description`, `cover_letter`, `employment_letter`, `id_or_certificate`, `contract`, `recipe`). |
| **Job Description Validations** (`jobDescriptionValidator.js`) | Enforced on **both frontend and backend** (`/api/resumeScreenings` and `/api/ai/gemini` proxy):<br>• Rejects empty, whitespace-only, punctuation-only, or random character sequences.<br>• Rejects 31+ placeholder terms (`n/a`, `test`, `asdf`, `qwerty`, `lorem ipsum`, `tbd`, etc.) and meta/instruction text.<br>• Rejects isolated single keywords (e.g., `"Java"` alone) and verifies semantic adequacy (role indicators, responsibilities, requirements, and domain skills). |
| **Outputs** (`screeningScoringEngine.js`) | • **Weighted Job Match Score (0–100%)**: Mandatory (`4.0`), Technical Skill/Required (`3.0`), Experience (`2.5`), Responsibility (`2.0`), Tool/Domain (`1.5`), Preferred (`1.0`).<br>• **Requirements Matched Breakdown**: Counts `demonstrated` (`1.0`), `partially_demonstrated` (`0.5`), `not_demonstrated` (`0.0`), and `unclear` (`0.0`).<br>• **Independent ATS Compatibility & Analysis Confidence** diagnostics (single-column layout, UTF-8 cleanliness, contact info, chronology).<br>• **Interactive Visual Report & PDF Export** (`ResumeReportVisualizations`, `ResumeScreeningReportPDF`). |

---

### 1.2 AI Mock Interview
Conducts real-time, voice-enabled technical, behavioral, and combined mock interviews.

| Aspect | Details |
| :--- | :--- |
| **Inputs** | • Validated candidate resume (uploaded or selected from saved resumes)<br>• Target role / Job Description & Interview Type (`Technical`, `Behavioral`, `Combined`)<br>• Duration (`15` or `30` minutes) & Interviewer Persona (`Arjun`, `Olivia`, `Brian`, `Emma`)<br>• Live candidate answers via **Microphone Audio** (MediaRecorder -> Groq Whisper STT) or **Text Composer** |
| **Validations** (`interviewOrchestrator.js`) | • **Pre-flight**: Resume validation via `resumeValidator.js`; duration strictly restricted to `[15, 30]` minutes.<br>• **Turn & Input Rules**: Max candidate answer length (`250` words), profanity/hostility filter (`PROFANITY_REGEX`, `HOSTILE_PHRASE_REGEX`), and candidate intent classification (`answer`, `clarification_request`, `candidate_question`, `greeting`, `confusion`, `refusal`, `off_topic`, `inappropriate`).<br>• **Presence & Inactivity**: `120s` inactivity threshold, `30s` presence check timeout, max `2` presence checks (terminates on 3rd).<br>• **State Integrity**: Jaccard/semantic duplicate question prevention, strict JSON decision contract validation, and authoritative frontend/backend timer control (LLM cannot alter timer or question limits). |
| **Outputs** | • **10–15 Primary Questions** (default `12`) with **0–3 adaptive follow-ups** per question.<br>• **Real-Time Streaming Voice & Text**: SSE-streamed interviewer responses buffered by sentence and spoken via Neural TTS (`/api/tts` using `edge-tts`).<br>• **Post-Interview Evaluation Report** (`AIInterviewEvaluation.jsx`): Per-answer scoring across Relevance, Correctness, Completeness, Technical Depth, and Clarity, plus overall readiness feedback. |

---

### 1.3 AI Question Generator
Synthesizes tailored interview question banks from a job role or a candidate's resume.

| Aspect | Details |
| :--- | :--- |
| **Inputs** | • **Manual Mode**: Job Role (or presets like *Java Backend Developer*, *Full Stack Developer*, *AI/ML Engineer*), custom instructions, Difficulty (`Easy`, `Medium`, `Hard`), Question Type (`Multiple Choice`, `Technical`, `Behavioral`, `Mixed`), Number of Questions, AI Style (`formal`, etc.), Randomization toggle.<br>• **Resume Mode**: Validated Resume file, Interview Type (`Technical Architecture`, etc.), Difficulty, Number of Questions. |
| **Validations** | • File & text validation via `resumeValidator.js` for Resume Mode.<br>• Output normalization & deduplication (`normalizeGeneratedQuestions`): removes duplicate questions, caps MCQ options at 4, validates `correctOptionIndex`, and shuffles options when randomization is enabled. |
| **Outputs** | • Interactive Question Bank with revealable sample answers & key points.<br>• Inline question editing, manual question addition, single-question regeneration, and interactive answer practice with AI evaluation.<br>• Cloud persistence (`generated_questions` + `navai-files`, up to 2 saved sets) and **PDF Export** (`html2pdf.js`, with toggleable answer key). |

---

### 1.4 ATS Resume Builder
Structured resume editor with AI-powered content enhancement and multi-format export.

| Aspect | Details |
| :--- | :--- |
| **Inputs** | • Structured sections: `personalInfo`, `summary`, `skills`, `workExperience`, `projects`, `education`, `certifications`, `achievements`, `volunteer`, `languages`, `references`.<br>• Section ordering & visibility settings (`ResumeSectionCustomizer`).<br>• AI Enhance triggers for professional summary and experience/project bullets. |
| **Validations** (`resumeData.js`, `resumeLengthAdvisor.js`) | • URL sanitization (`cleanUrl`), bullet/summary normalization (`cleanBulletText`, `cleanSummary`), canonical skill casing (`normalizeSkill`, e.g., `springboot` -> `Spring Boot`), and duration formatting (`normalizeDuration`).<br>• Resume Length Advisor checks content density and recommends 1-page vs. 2-page sizing. |
| **Outputs** | • Live single-column ATS-compliant preview (`ResumeDocumentPreview`).<br>• AI-rewritten impact summaries & bullet points.<br>• **PDF Export** (`@react-pdf/renderer` via `ResumePDF.jsx`) and **DOCX Export** (`docx` via `resumeDocx.js` + `file-saver`). |

---

### 1.5 Admin Portal (`admin-app`)
Role-Based Access Control (RBAC) operations console with 14 modules:
`Overview`, `UserManagement`, `LoginAnalytics`, `ResumeManagement`, `ResumeScreening`, `AIInterviewManagement`, `QuestionGeneratorManagement`, `AIUsageMonitoring`, `PaymentsTransactions`, `AnalyticsReports`, `SupportFeedback`, `AuditLogsSecurity`, `AdminRoleManagement`, and `SystemSettings`.

---

## 2. AI APIs, Fallback Architecture & Model Limits (RPM / RPD)

NavAI routes all AI calls through server-side gateways (Vite `aiProxyPlugin` in local development, Supabase Edge Function `ai-gateway` in production) so **zero API keys are exposed in the browser**.

### 2.1 AI APIs Used
1. **Google Gemini / Gemma API** (`generativelanguage.googleapis.com/v1beta`): Primary multimodal & text pipeline for Resume Screening, Question Generation, Resume Builder enhancements, and fallback interview turns.
2. **Groq API** (`api.groq.com/openai/v1`):
   - **Chat Completions (SSE Streaming & Sync)**: Primary ultra-low-latency engine for **AI Mock Interviews** and emergency safety net for `callGemini`.
   - **Whisper Speech-to-Text (`/audio/transcriptions`)**: Transcribes candidate voice recordings during AI Mock Interviews.
3. **OpenRouter API** (`openrouter.ai/api/v1/chat/completions`): Tier 5 fallback in `callGemini` via Supabase Edge Function `ai-gateway`, configured to prioritize `:free` open-weight models.
4. **Edge Neural TTS (`edge-tts`)**: Local `/api/tts` middleware in `vite.config.js` providing neural voices (`en-IN-PrabhatNeural` for Arjun, `en-GB-SoniaNeural` for Olivia, `en-US-BrianMultilingualNeural` for Brian, `en-US-EmmaMultilingualNeural` for Emma).
   > **Quota Firewall**: Gemini `-tts` models are explicitly blocked in `vite-ai-proxy.js` to protect Google Gemini API quotas.

---

### 2.2 Fallback AI Structure & Flowchart

In `user-app/src/utils/geminiService.js`, `callGemini` executes a strict, session-aware **Model Cascade** (`ORDERED_MODEL_PIPELINE`). When a model returns HTTP `429`, `RESOURCE_EXHAUSTED`, timeout (`35s`), or invalid JSON (when `expectJson: true`), it is placed in a cooldown map (`quotaExhaustedModels`) and execution immediately advances to the next tier:
- **RPM Cooldown (`RPM_COOLDOWN_MS`)**: **60 seconds** (`60,000 ms`) for per-minute rate limits.
- **RPD Cooldown (`RPD_COOLDOWN_MS`)**: **10 minutes** (`600,000 ms`) for daily quota exhaustions.

```mermaid
flowchart TD
    A["Client AI Request (callGemini)"] --> B{"Local /api/ai/gemini<br/>or Prod Edge ai-gateway"}
    B --> C["Tier 1: gemini-flash-latest<br/>(Google, Multimodal)"]
    C -->|429 / Error / Bad JSON| D["Cooldown: 60s RPM or 10m RPD"]
    D --> E["Tier 2: gemini-1.5-flash-lite<br/>(Google, Multimodal)"]
    E -->|429 / Error / Bad JSON| F["Tier 3: gemini-3.5-flash-lite<br/>(Google, Multimodal)"]
    F -->|429 / Error / Bad JSON| G["Tier 4: gemini-2.5-flash<br/>(Google, Multimodal)"]
    G -->|429 / Error / Bad JSON| H["Tier 5: gemini-2.5-pro<br/>(Google, Multimodal)"]
    H -->|429 / Error / Bad JSON| I["Tier 6: gemma-4-26b-a4b-it<br/>(Google, Text-Only, strip inlineData)"]
    I -->|429 / Error / Bad JSON| J["Tier 7: OpenRouter via Edge Function<br/>(qwen/qwen3.8-27b:free / openrouter/free)"]
    J -->|Error / 429| K["Emergency Safety Net: Groq Chat<br/>(qwen/qwen3.8-27b -> gpt-oss-120b -> gpt-oss-20b)"]
    C & E & F & G & H & I & J & K -->|Success| L["Return Validated Response"]
    K -->|All Exhausted| M["Throw Pipeline Exhausted Error"]
```

For **AI Mock Interviews** (`groqService.js`), requests start directly on **Groq** (`CANDIDATE_CHAT_MODELS`: `qwen/qwen3.8-27b` → `openai/gpt-oss-120b` → `openai/gpt-oss-20b`) with `15s` sync / `20s` streaming timeouts, and fall back to `callGemini` if Groq fails.

---

### 2.3 Models Inventory, RPM & RPD Details

> **Note on Rate Limits**: Exact upstream RPM/RPD quotas are governed by the API key's billing tier on Google AI Studio, Groq, and OpenRouter rather than hardcoded in the client. NavAI handles rate limits dynamically via `429` detection and cooldown timers (`60s` RPM / `10m` RPD in `geminiService.js`, and `60 req/min` per IP on the Cloudflare Worker).

| Provider | Model ID | Role / Pipeline Position | Multimodal | Codebase Cooldown / Timeout | Typical Free-Tier Reference (Provider-Dependent) |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Google** | `gemini-flash-latest` | `ORDERED_MODEL_PIPELINE` #1 | Yes | 35s timeout; 60s RPM / 10m RPD | ~15 RPM / ~1,500 RPD (Flash tier) |
| **Google** | `gemini-1.5-flash-lite` | `ORDERED_MODEL_PIPELINE` #2 | Yes | 35s timeout; 60s RPM / 10m RPD | ~15–30 RPM / ~1,500 RPD |
| **Google** | `gemini-3.5-flash-lite` | `ORDERED_MODEL_PIPELINE` #3 (Prod `VITE_GEMINI_MODEL`) | Yes | 35s timeout; 60s RPM / 10m RPD | Tier-dependent (AI Studio quota) |
| **Google** | `gemini-2.5-flash` | `ORDERED_MODEL_PIPELINE` #4 (`DEFAULT_MODEL`) | Yes | 35s timeout; 60s RPM / 10m RPD | ~10–15 RPM / ~250–500 RPD |
| **Google** | `gemini-2.5-pro` | `ORDERED_MODEL_PIPELINE` #5 (High reasoning) | Yes | 35s timeout; 60s RPM / 10m RPD | ~2–5 RPM / ~50–100 RPD |
| **Google** | `gemma-4-26b-a4b-it` | `ORDERED_MODEL_PIPELINE` #6 (Text fallback) | No | 35s timeout; strips `<think>` tags | ~30 RPM / ~14,400 RPD (Gemma tier) |
| **OpenRouter** | `qwen/qwen3.8-27b:free` | `ORDERED_MODEL_PIPELINE` #7 & Edge default | No | Falls back to `openrouter/free` on 429 | ~20 RPM / ~50–200 RPD (`:free` tier) |
| **OpenRouter** | `google/gemma-4-31b-it:free`, `google/gemma-4-26b-a4b-it:free`, `nvidia/nemotron-3.5-lightning:free`, `nvidia/nemotron-3-super-120b-a12b:free`, `cohere/north-mini-code:free`, `inclusionai/ling-3.0-flash-sante:free` | Verified `:free` OpenRouter models (`openrouter.ts`) | No | Routed via `ai-gateway` Edge Function | ~20 RPM / ~50–200 RPD (`:free` tier) |
| **Groq** | `qwen/qwen3.8-27b` | Primary Interview LLM & Safety Net #1 | No | 15s sync / 20s stream timeout | ~30–60 RPM / ~1,000–14,400 RPD |
| **Groq** | `openai/gpt-oss-120b` | Interview Fallback & Safety Net #2 | No | 15s sync / 20s stream timeout | ~30 RPM / ~1,000 RPD |
| **Groq** | `openai/gpt-oss-20b` | Interview Fallback & Safety Net #3 | No | 15s sync / 20s stream timeout | ~30 RPM / ~1,000 RPD |
| **Groq** | `whisper-large-v3` (fallback: `whisper-large-v3-turbo`) | Interview Voice-to-Text (STT) | Audio | Multipart `/api/ai/groq/transcribe` | ~20 RPM / ~2,000 RPD |

---

## 3. Complete Pricing & Credit System Details

Pricing and credit rules are centrally defined in `user-app/src/config/creditConfig.js` and enforced server-side in PostgreSQL (`20261002_credit_and_subscription_system.sql`, `20261206_update_pricing_plans.sql`, `20261208_harden_credits_rls_and_atomic_rpc.sql`).

### 3.1 Subscription Plans (One-Time Passes, INR)

| Plan | Code | Price | Validity | Credit Allowance | Reset Cycle | Key Highlights |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Free** | `FREE` | **₹0** | Ongoing | **100 credits** | Every **7 days** (168h) | 1 AI voice interview/cycle, basic ATS screening (2/cycle), basic resume builder, question generator |
| **Starter** *(Most Popular)* | `STARTER_39` | **₹39** | **12 days** | **500 credits / day** | Every **24 hours** | Up to 5 AI voice interviews/day, enhanced ATS screening, full PDF/DOCX builder, saved question bank |
| **Pro** | `PRO_69` | **₹69** | **30 days** | **500 credits / day** | Every **24 hours** | Daily AI voice interviews, comprehensive ATS screening, AI resume enhancer, personalized feedback |
| **Premium** *(Best Value)* | `PREMIUM_99` | **₹99** | **90 days** | **500 credits / day** | Every **24 hours** | Full AI voice interviews, comprehensive ATS & tailoring, detailed performance reports, priority support |

> **No Auto-Renewal**: Paid plans are one-time passes (`PAID_CREDIT_MULTIPLIER = 5` × `100` base credits = `500` daily credits).

### 3.2 Feature Credit Costs (`CREDIT_COSTS`)

| Feature | Config Key | Cost (Credits) | Notes |
| :--- | :--- | :---: | :--- |
| **AI Mock Interview** | `AI_INTERVIEW` | **100** | Charged when starting an AI Mock Interview session |
| **AI Question Generator** | `QUESTION_GENERATOR` | **50** | Charged per question bank generation |
| **AI Resume Screening** | `RESUME_SCREENING` | **50** | Charged per deep neural resume-to-JD screening |
| **Resume Builder AI Enhance** | `RESUME_BUILDER` | **10** | Charged per AI summary / bullet enhancement click |

### 3.3 Server-Side Billing Integrity
- `credit_system_config` stores authoritative prices, durations, and costs in PostgreSQL.
- `purchase_user_plan` & `consume_user_credits` run as `SECURITY DEFINER` RPCs with `FOR UPDATE` row locks, `auth.uid()` IDOR checks, idempotency key deduplication (`DUPLICATE_PAYMENT`), and active-plan duplicate protection (`ALREADY_ACTIVE`).
- Payment UI supports UPI (Google Pay, PhonePe, Paytm) and Cards; backend `credit_transactions` ledger is integration-ready for live merchant gateway webhooks (Razorpay/Stripe).

---

## 4. Tech Stack

| Layer | Technologies & Versions |
| :--- | :--- |
| **Monorepo** | npm / pnpm workspaces (`user-app`, `admin-app`, `worker`, `shared`) |
| **User Portal (`user-app`)** | React `18.2.0`, Vite `4.1.0`, Tailwind CSS `3.2.7`, React Router `6.30.1`, Zustand `5.1.0`, TanStack React Query `5.108.4` |
| **UI, Motion & 3D** | Framer Motion `13.5.0`, GSAP `3.14.2`, Lenis `1.3.26`, Three.js `0.186.1`, `@react-three/fiber` `8.18.0`, Lottie (`lottie-react`), Lucide React `1.49.0`, `thinking-orbs`, `bot-avatars` |
| **Document Parsing & Export** | `pdfjs-dist`, `jszip`, `pako`, `@react-pdf/renderer` `4.3.1`, `html2pdf.js` `0.12.1`, `docx` `9.5.1`, `file-saver` `2.0.5` |
| **Admin Portal (`admin-app`)** | React `18.2.0`, Vite `5.4.14`, Tailwind CSS `3.4.17`, React Router `6.30.1`, Zustand `5.1.0`, TanStack React Query `5.108.4`, Lucide React `0.475.0` |
| **Backend & Edge** | Cloudflare Workers (TypeScript `5.7.3`, Wrangler `3.107.0`), Supabase Edge Functions (Deno + TypeScript), Vite Dev Middlewares (`vite-ai-proxy.js`, `edge-tts`) |
| **Database, Auth & Storage** | Supabase (`@supabase/supabase-js` `2.117.2` / `2.49.1`), PostgreSQL with Row-Level Security (RLS), Supabase Auth, Supabase Private Storage |
| **CI/CD & Testing** | GitHub Actions (`.github/workflows/ci.yml`), Playwright `1.65.0`, custom unit/integration test suites in `user-app/src/tests/` |

---

## 5. Supabase Authentication, Database, Storage & Limits

### 5.1 Authentication & Session Security
- **Auth Providers**: Supabase Auth supporting **Email/Password** registration/login, **Google OAuth** (`loginWithGoogle`), and password reset (`resetPassword`).
- **JWT Verification**: Cloudflare Worker (`authentication.ts`) and Supabase Edge Functions (`ai-gateway`, `storage-manager`) validate `Authorization: Bearer <token>` on every protected request.
- **Single-Device Session Enforcement** (`20261207_single_device_sessions.sql` & `worker/src/routes/authSession.ts`):
  - Enforces strictly **one active device session per user** via `user_active_sessions` and atomic `claim_device_session` RPC (default TTL: **900 seconds / 15 minutes**, kept alive via heartbeats).
  - Concurrent logins from a different `device_id` are rejected with `ACCOUNT_ALREADY_ACTIVE`.
- **Admin RBAC** (`20261004_admin_portal_rbac_and_audit.sql`): `admin_roles` enforces 5 roles (`super_admin`, `admin`, `support_admin`, `analyst`, `billing_admin`).

### 5.2 Database Schema & Stored Data (14 Tables)

| Table | Purpose & Stored Data |
| :--- | :--- |
| `profiles` | User onboarding state, personal profile details, and preferences |
| `resumes` | Metadata for uploaded resumes (`file_name`, `file_type`, `file_size`, `storage_path`) |
| `generated_questions` | Metadata for saved question banks (`storage_path`, `job_role`, `question_count`) |
| `screening_results` | Resume screening scores, matched requirements, and ATS diagnostics |
| `interview_sessions` | AI mock interview metadata, status, duration, and evaluation results |
| `credit_system_config` | Server-authoritative plan prices, durations, reset intervals, and feature costs |
| `user_subscriptions` | Active plan, status, credit limit, remaining credits, and next reset timestamp |
| `credit_transactions` | Immutable audit ledger of all credit grants, usage, resets, purchases, and refunds |
| `user_active_sessions` | Single-device session lock (`session_id`, `device_id`, `device_name`, `device_type`, `ip_address`, `expires_at`) |
| `admin_roles` | RBAC role assignments for admin portal access |
| `admin_audit_logs` | Immutable admin action audit trail with sensitive field redaction |
| `system_settings` | Global maintenance mode, quota controls, and AI rate limit settings |
| `ai_request_telemetry` | AI provider volume, model usage, latency, and error tracking |
| `support_tickets` | User helpdesk & feedback tickets |

### 5.3 Storage & Enforced Limits

| Limit Category | Enforced Value | Where Enforced |
| :--- | :--- | :--- |
| **Bucket Privacy & Isolation** | Private bucket `navai-files` (`public = false`); RLS restricts paths to `users/{auth.uid()}/*` | `20261001_storage_and_retention.sql` |
| **Max File Upload Size** | **10 MB** (`10,485,760` bytes) | `navai-files` bucket & `resumeValidator.js` |
| **Allowed Bucket MIME Types** | `application/pdf`, `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`, `application/json` | `20261001_storage_and_retention.sql` |
| **Resume Retention Limit** | **Max 2 resumes per user** (older resumes automatically purged from Storage & DB) | `storage-manager/index.ts` (`MAX_RESUMES_PER_USER = 2`) |
| **Question Set Retention Limit** | **Max 2 saved question sets per user** (older sets automatically purged) | `storage-manager/index.ts` (`MAX_QUESTION_GENERATIONS_PER_USER = 2`) |
| **PDF Parsing Page Cap** | **12 pages** max; **40 – 8,000 words** | `resumeValidator.js` |
| **Supabase Platform Quotas** | Subject to active Supabase project tier (e.g., Free tier: 500 MB DB, 1 GB file storage, 50,000 MAUs, 500K Edge Function invocations/month; Pro tier scales these limits) | Supabase Project Plan |

---

## 6. Future Plans for Cloudflare Deployment

Based on `docs/CLOUDFLARE_MONOREPO_DEPLOYMENT_GUIDE.md`, `worker/wrangler.toml`, and `worker/src/middleware/rateLimit.ts`, the production Cloudflare roadmap includes:

1. **Three-Service Isolated Monorepo Deployment**:
   - **User Portal (`user-app/`)** → **Cloudflare Pages** (`navai.com`, build `npm run build:user`, output `user-app/dist`, `NODE_VERSION=20`).
   - **Admin Portal (`admin-app/`)** → **Cloudflare Pages** (`admin.navai.com`, build `npm run build:admin`, output `admin-app/dist`).
   - **Backend API (`worker/`)** → **Cloudflare Workers** (`api.navai.com`, `wrangler deploy`, `nodejs_compat`).
2. **Distributed Edge Rate Limiting via Cloudflare KV**:
   - Uncomment and bind `[[kv_namespaces]]` (`RATE_LIMIT_KV`) in `worker/wrangler.toml` so rate limiting (`60 requests / 60s` per `CF-Connecting-IP`) is globally consistent across all Cloudflare edge PoPs rather than falling back to per-isolate memory.
3. **Production Secret Management**:
   - Store `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`, and upstream AI keys in Cloudflare Worker Secrets (`wrangler secret put`) and Supabase Edge Function secrets, ensuring zero secrets exist in frontend `dist/` bundles.
4. **Monorepo Build Optimization**:
   - Configure Cloudflare Pages **Build Watch Paths** (`user-app/` + `shared/` for User Portal; `admin-app/` + `shared/` for Admin Portal) alongside `.github/workflows/ci.yml` (`dorny/paths-filter`) to eliminate redundant builds.
5. **Production AI & Neural TTS Edge Migration**:
   - Route all production AI proxying and TTS synthesis through Cloudflare Workers / Supabase Edge Functions (replacing local Vite dev middlewares `/api/ai/*` and Python `edge_tts` `/api/tts`).
6. **Live Payment Gateway Webhook Integration**:
   - Connect Razorpay / Stripe payment verification webhooks to the Cloudflare Worker to trigger the authoritative PostgreSQL `purchase_user_plan` RPC automatically upon UPI/Card settlement.

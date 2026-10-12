# NavAI — Complete Cloud Architecture

> AI-powered Resume Builder, Resume Screening, Interview Question Generator, and Voice-to-Voice AI Interview platform.

## 1. Architecture Overview

```text
USER / BROWSER
      |
      v
+--------------------------------------+
| CLOUDFLARE                           |
| Pages + CDN + Cache + WAF + TLS     |
+------------------+-------------------+
                   |
                   v
+--------------------------------------+
| REACT + VITE FRONTEND                |
+------------------+-------------------+
                   |
                   v
+--------------------------------------+
| SUPABASE AUTH                        |
| Signup / Login / Session / JWT      |
+------------------+-------------------+
                   |
                   v
+--------------------------------------+
| SUPABASE EDGE FUNCTIONS              |
| API + Business Logic                 |
+----------+------------+--------------+
           |            |
           |            +----------------------+
           |                                   |
           v                                   v
+----------------------+          +-------------------------+
| SUPABASE POSTGRESQL  |          | CLOUDFLARE R2           |
| Structured data      |          | PDFs / Audio / Images  |
| + RLS                |          | / Documents             |
+----------------------+          +-------------------------+
           |
           +-------------------+
                               |
                               v
                    +-------------------------+
                    | AI PROVIDERS            |
                    |                         |
                    | Groq   -> Voice AI     |
                    | Gemini -> Resume AI    |
                    +-------------------------+
```

Supabase Edge Functions provide server-side TypeScript/Deno execution and can integrate with Auth, PostgreSQL and third-party services. Cloudflare R2 provides S3-compatible object storage for unstructured data.

## 2. Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React + Vite | UI and client-side application |
| Frontend Hosting | Cloudflare Pages | Deploy React/Vite |
| CDN / Edge | Cloudflare CDN | Static asset delivery and caching |
| Security | Cloudflare WAF/TLS | Edge protection and HTTPS |
| Authentication | Supabase Auth | Signup, login, sessions, JWT |
| Backend/API | Supabase Edge Functions | Server-side business logic |
| Database | Supabase PostgreSQL | Structured application data |
| Row Security | PostgreSQL RLS | User-level data isolation |
| File Storage | Cloudflare R2 | Resumes, audio, images and files |
| Voice AI | Groq | STT, LLM and TTS components |
| Resume/Analysis AI | Gemini Flash | Resume and interview analysis/generation |
| Source Control | GitHub | Version control |
| Optional Compute | Oracle Cloud | Future custom/long-running workloads |

## 3. Responsibility of Each Layer

### React + Vite

Responsible for login/signup UI, resume builder, resume upload, screening dashboard, interview interface, microphone access, audio playback, interview history, results, scores, and authenticated API calls.

The browser must not contain AI API keys or permanent R2 credentials.

### Cloudflare Pages

Hosts the React/Vite frontend.

```text
GitHub -> Cloudflare Pages -> React/Vite Build -> Production Frontend
```

### Cloudflare CDN / Cache

Used for fast edge delivery. Cache JavaScript, CSS, fonts, public images, public static assets, and carefully selected public R2 objects.

Do not cache session/auth responses, private resumes, private interview data, user dashboards, or user-specific API responses.

Cache is an acceleration layer, not permanent storage.

## 4. Authentication

NavAI uses Supabase Auth.

```text
User -> React Login/Signup -> Supabase Auth -> Session/JWT -> Edge Function
```

Supabase Auth manages identity and sessions. RLS can restrict database records to the authenticated user.

## 5. Backend — Supabase Edge Functions

Edge Functions are the main server-side API/business-logic layer. Supabase currently documents them as TypeScript functions running on a Deno-compatible edge runtime.

Recommended functions:

```text
supabase/functions/
├── generate-resume/
├── screen-resume/
├── generate-questions/
├── interview/
├── evaluate-interview/
└── r2-upload/
```

### Function responsibilities

- `generate-resume`: call Gemini, generate structured resume content, store metadata/results.
- `screen-resume`: process resume content, call Gemini, store screening analysis.
- `generate-questions`: use resume/job-description context to generate and store questions.
- `interview`: authenticate user, process interview turns through Groq, maintain interview state.
- `evaluate-interview`: evaluate transcript/answers with Gemini and store results.
- `r2-upload`: authorize uploads and store R2 object metadata in PostgreSQL.

## 6. Database — Supabase PostgreSQL

PostgreSQL stores structured application data, not large binary files.

Suggested tables:

```text
profiles
resumes
resume_versions
education
experience
skills
projects

interviews
interview_questions
interview_answers
interview_scores

screening_results
generated_questions

usage
```

Relationship example:

```text
profiles
  |
  +-- resumes
  |     +-- resume_versions
  |
  +-- interviews
        +-- interview_questions
        +-- interview_answers
        +-- interview_scores
```

## 7. Row Level Security (RLS)

RLS ensures users can only access their own database records.

```text
                 PostgreSQL
                     |
          +----------+----------+
          |                     |
        User A                 User B
          |                     |
     Only A's rows        Only B's rows
```

The ownership rule is conceptually:

```text
row.user_id = authenticated_user_id
```

RLS should be enabled and configured for user-owned tables.

## 8. File Storage — Cloudflare R2

Large/unstructured objects should be stored in R2:

```text
PDF resumes
Interview audio
Profile images
Generated documents
Other large files
```

```text
PostgreSQL
+---------------------------+
| resume_id                 |
| user_id                   |
| file_name                 |
| storage_key               |
| content_type              |
| created_at                |
+---------------------------+
             |
             | points to
             v
Cloudflare R2
+---------------------------+
| Actual PDF / audio / file |
+---------------------------+
```

This pattern is **Database–Object Storage Separation**.

R2 is an S3-compatible object storage service designed for unstructured data.

## 9. Secure R2 Upload Flow

Do not expose permanent R2 credentials to the browser.

```text
1. User selects resume
        |
        v
2. Frontend -> r2-upload Edge Function
        |
        v
3. Edge Function validates JWT
        |
        v
4. Function creates authorized upload access
        |
        v
5. Browser uploads directly to R2
        |
        v
6. Application stores object metadata in PostgreSQL
```

For private downloads:

```text
User -> Authenticated request -> Edge Function -> Authorization check -> Temporary/signed access -> R2
```

## 10. AI Architecture

```text
                     AI SERVICES
                         |
             +-----------+-----------+
             |                       |
            GROQ                  GEMINI
             |                       |
      Voice Interview        Resume / Analysis
             |                       |
       +-----+-----+          +------+--------+
       |     |     |          |      |        |
      STT   LLM   TTS       Resume Screening Questions
                                      |
                                  Evaluation
```

## 11. Groq — Voice Interview

Groq is used for the voice interview pipeline.

```text
Candidate speaks
      |
      v
Browser microphone
      |
      v
Audio
      |
      v
Supabase Edge Function
      |
      v
Groq STT
      |
      v
Transcript
      |
      v
Groq LLM
      |
      v
AI response text
      |
      v
Groq TTS
      |
      v
Audio
      |
      v
Browser speaker
```

The exact STT/TTS models and limits should be verified against current Groq documentation when implementing.

## 12. Gemini — Resume and Interview Intelligence

Gemini Flash is used for:

```text
Resume Builder
      |
      v
Gemini

Resume Screening
      |
      v
Gemini

Interview Question Generator
      |
      v
Gemini

Post-Interview Evaluation
      |
      v
Gemini
```

Select the current supported stable Flash model at implementation time because model names and lifecycle status can change.

## 13. Feature-by-Feature Architecture

### Resume Builder

```text
User -> React Resume Builder -> Supabase Auth -> Edge Function -> Gemini Flash -> Generated Resume Content -> PostgreSQL -> Frontend
```

If a final file is generated, store it in R2 and save its object key in PostgreSQL.

### Resume Screening

```text
User -> Upload Resume -> R2
                       |
                       +-> Metadata -> PostgreSQL
                       |
                       v
                 Edge Function
                       |
                       v
                  Gemini
                       |
                       v
                Screening Result
                       |
                       v
                  PostgreSQL
                       |
                       v
                 Frontend Dashboard
```

### Interview Question Generator

```text
Resume + Job Description -> Edge Function -> Gemini -> Generated Questions -> PostgreSQL -> Frontend
```

### Voice-to-Voice AI Interview

```text
Candidate microphone
        |
        v
React Client
        |
      Audio
        |
        v
Supabase Edge Function
        |
        v
Groq STT / Whisper
        |
      Transcript
        |
        v
Groq LLM
        |
   Response text
        |
        v
Groq TTS
        |
      Audio
        |
        v
React Client -> Candidate hears AI
```

Interview state and results are stored in PostgreSQL. For a production low-latency implementation, transport can later be optimized for streaming/realtime communication.

## 14. Complete Request Flow

```text
Browser
   |
   | HTTPS
   v
Cloudflare
   |
   v
React Application
   |
   | JWT
   v
Supabase Edge Function
   |
   +-------------> PostgreSQL
   +-------------> R2
   +-------------> Groq
   +-------------> Gemini
   |
   v
Response -> Browser
```

## 15. Security Architecture

### Frontend

Client-safe configuration:

```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

Never expose:

```env
GROQ_API_KEY
GEMINI_API_KEY
R2_ACCESS_KEY
R2_SECRET_KEY
```

### Edge Function Secrets

```text
Supabase Edge Function Secrets
|
+-- GROQ_API_KEY
+-- GEMINI_API_KEY
+-- R2_ACCESS_KEY
+-- R2_SECRET_KEY
+-- R2_ENDPOINT
+-- R2_BUCKET
```

Never commit secret values to GitHub.

## 16. Repository Structure

```text
NavAI/
|
├── frontend/
|   ├── src/
|   |   ├── components/
|   |   ├── pages/
|   |   ├── layouts/
|   |   ├── hooks/
|   |   ├── services/
|   |   |   ├── auth.js
|   |   |   ├── resume.js
|   |   |   ├── interview.js
|   |   |   └── screening.js
|   |   ├── lib/
|   |   |   └── supabase.js
|   |   └── App.jsx
|   |
|   ├── .env.local
|   ├── package.json
|   └── vite.config.js
|
├── supabase/
|   ├── migrations/
|   |   ├── 001_profiles.sql
|   |   ├── 002_resumes.sql
|   |   ├── 003_interviews.sql
|   |   ├── 004_questions.sql
|   |   └── 005_rls_policies.sql
|   |
|   ├── functions/
|   |   ├── generate-resume/index.ts
|   |   ├── screen-resume/index.ts
|   |   ├── generate-questions/index.ts
|   |   ├── interview/index.ts
|   |   ├── evaluate-interview/index.ts
|   |   └── r2-upload/index.ts
|   |
|   └── config.toml
|
├── README.md
└── .gitignore
```

## 17. Deployment Architecture

```text
                         GitHub
                           |
             +-------------+-------------+
             |                           |
             v                           v
      Cloudflare Pages             Supabase Project
             |                           |
             v                           +-- Auth
       React/Vite                       +-- PostgreSQL
             |                           +-- Edge Functions
             v
        Production

        Cloudflare R2
        (configured separately)
```

## 18. Environment Variables

### Frontend

```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

### Edge Functions

```env
GROQ_API_KEY=...
GEMINI_API_KEY=...

R2_ACCESS_KEY=...
R2_SECRET_KEY=...
R2_ENDPOINT=...
R2_BUCKET=...
```

## 19. Data Ownership

```text
                 NAVAI DATA
                     |
        +------------+------------+
        |                         |
 Structured Data             Binary Data
        |                         |
        v                         v
 PostgreSQL                     R2
        |                         |
        +-- Users                 +-- PDFs
        +-- Resumes              +-- Audio
        +-- Interviews           +-- Images
        +-- Questions            +-- Documents
        +-- Scores
        +-- Metadata
```

PostgreSQL remains the source of truth for relational application data. R2 stores the actual large objects.

## 20. Why This Architecture Is Modular

```text
Cloudflare Pages -> Frontend hosting
Cloudflare CDN   -> Edge delivery/cache
Supabase Auth    -> Identity
Supabase Edge    -> Backend/API
PostgreSQL       -> Structured data
R2               -> Files
Groq             -> Voice AI
Gemini           -> Resume/analysis AI
GitHub           -> Source control
```

AI providers are accessed behind Edge Functions, so the frontend does not need to know which provider is used.

Example:

```text
Frontend -> /api/screen-resume -> Edge Function -> Gemini
```

If the provider changes, only the backend integration needs to change while the frontend API contract can remain stable.

## 21. Optional Oracle Cloud Layer

Oracle Cloud is not required for the initial deployment.

It can be introduced later for:

```text
Oracle Cloud VM
      |
      +-- Long-running workers
      +-- Custom Python processing
      +-- FFmpeg/audio processing
      +-- Background queues
      +-- WebSocket infrastructure
      +-- Self-hosted models
```

Keep the initial architecture managed/serverless unless a concrete workload requires additional infrastructure.

## 22. Final Architecture

```text
                                  +----------------------+
                                  |        USER          |
                                  | Browser / Microphone |
                                  +----------+-----------+
                                             |
                                             v
                         +----------------------------------+
                         |           CLOUDFLARE              |
                         | Pages + CDN + Cache + WAF + TLS  |
                         +----------------+-----------------+
                                          |
                                          v
                         +----------------------------------+
                         |       REACT + VITE FRONTEND      |
                         +----------------+-----------------+
                                          |
                                          v
                         +----------------------------------+
                         |          SUPABASE AUTH           |
                         |       Session + JWT + RLS        |
                         +----------------+-----------------+
                                          |
                                          v
                    +---------------------------------------------+
                    |           SUPABASE EDGE FUNCTIONS           |
                    |       API + Business Logic + Security       |
                    +--------------+----------+---------+---------+
                                   |          |         |
                    +--------------+          |         +----------------+
                    |                         |                          |
                    v                         v                          v
          +-------------------+     +------------------+      +-------------------+
          | SUPABASE          |     | CLOUDFLARE R2    |      | AI PROVIDERS      |
          | POSTGRESQL        |     |                  |      |                   |
          |                   |     | PDFs             |      | GROQ              |
          | Users             |     | Audio            |      | - STT             |
          | Resumes           |     | Images           |      | - LLM             |
          | Interviews        |     | Documents        |      | - TTS             |
          | Questions         |     +------------------+      |                   |
          | Scores            |                               | GEMINI FLASH      |
          | Metadata          |                               | - Resume          |
          +-------------------+                               | - Screening       |
                                                              | - Questions       |
                                                              | - Evaluation      |
                                                              +-------------------+

                              SOURCE CONTROL
                                     |
                                     v
                                  GitHub
```

## 23. Core Design Principles

1. Frontend is public; secrets remain server-side.
2. Supabase Auth handles identity and sessions.
3. Edge Functions handle API/business logic.
4. PostgreSQL stores structured data.
5. R2 stores large files.
6. RLS protects user-owned database records.
7. Groq handles the voice-interview pipeline.
8. Gemini handles resume and analysis workloads.
9. Cloudflare handles frontend delivery, caching and edge protection.
10. AI providers remain replaceable behind backend APIs.
11. Oracle Cloud is optional and can be added when a workload justifies it.

## References

- Supabase Edge Functions: https://supabase.com/docs/guides/functions
- Supabase deployment: https://supabase.com/docs/guides/functions/deploy
- Cloudflare R2: https://developers.cloudflare.com/r2/
- Cloudflare R2 API: https://developers.cloudflare.com/r2/api/

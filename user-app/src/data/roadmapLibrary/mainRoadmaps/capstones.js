/**
 * Dedicated Final Stages (Practice Problems, Interview Drills & Capstone Projects)
 * tailored specifically to each of the 10 Main Technology Roadmaps.
 */

import { prob, probTopic } from './helpers.js';

export const MAIN_CAPSTONE_TOPICS = {
  'main-software-engineer': () => [
    probTopic(
      'Blind 75 / Core SDE Coding Sprint',
      'Timed 45-minute problem-solving sets simulating real FAANG / product-company SDE coding rounds.',
      [
        prob('Arrays, Hashing & Sliding Window Sprint (10 Problems)', 'Solve Two Sum, Group Anagrams, Top K Frequent, Longest Substring, Min Window Substring, Subarray Sum = K, Product Except Self, Longest Consecutive.', { difficulty: 'intermediate', target: 'Explain brute force -> optimal -> dry run -> edge cases in <35 min each.' }),
        prob('Trees, Graphs & Heaps Sprint (10 Problems)', 'Invert/Max Depth, Validate BST, LCA, Serialize/Deserialize Tree, Course Schedule II, Number of Islands, Clone Graph, Dijkstra, Merge K Lists, Median Stream.', { difficulty: 'intermediate' }),
        prob('Dynamic Programming & Greedy Sprint (8 Problems)', 'House Robber, Coin Change, LIS, Word Break, LCS, Edit Distance, Jump Game II, Merge Intervals.', { difficulty: 'advanced' }),
      ],
      [
        prob('Hard Pattern Mastery (8 Problems)', 'Trapping Rain Water, Largest Rectangle Histogram, Sliding Window Maximum, Alien Dictionary, Word Ladder II, Regular Expression Matching, Burst Balloons, LFU Cache.', { difficulty: 'advanced' }),
        prob('Mock 2-Round Coding Interview Simulation', 'Record solving 2 unseen Mediums back-to-back while talking aloud, writing clean helper functions, and testing edge cases.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'CORE INTERVIEW SPRINTS', rightLabel: 'HARD & MOCK ROUNDS' }
    ),
    probTopic(
      'CS Fundamentals & Low-Level Design Rounds',
      'High-frequency SDE interview questions spanning OOP/LLD machine coding, OS, DBMS, and Networks.',
      [
        prob('Machine Coding Round: In-Memory Cache / Rate Limiter', 'Implement clean interfaces, TTL expiry, eviction strategies, concurrency guards, and unit tests in 90 minutes.', { difficulty: 'intermediate' }),
        prob('CS Rapid-Fire Drill (30 Questions)', 'Answer process vs thread, virtual memory/thrashing, TCP handshake/congestion, B+ trees, ACID isolation, and HTTP/2 vs HTTP/3.', { difficulty: 'intermediate' }),
      ],
      [
        prob('LLD Round: Food Delivery / Ride Dispatch Core', 'Design domain entities, state machines, allocation strategy, and notification observer hooks with extensibility.', { difficulty: 'advanced' }),
        prob('Production Debugging Walkthrough', 'Trace slow endpoint -> DB EXPLAIN -> thread dump / GC pause -> TCP retransmissions -> fix & prevention.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'LLD & CS DRILLS', rightLabel: 'DEBUGGING & ADVANCED LLD' }
    ),
    probTopic(
      'Software Engineer Portfolio Capstone Projects',
      'Three resume-grade end-to-end engineering projects demonstrating coding depth, systems thinking, and clean delivery.',
      [
        prob('Capstone 1: Distributed Task Scheduler & Worker Engine', 'Build cron/one-off job scheduling, leader election/lease locking, retries with exponential backoff, dead-letter queue, and web status dashboard.', { difficulty: 'advanced', hours: 16, deliverable: 'Dockerized repo, benchmarks, architecture doc, and automated tests.' }),
        prob('Capstone 2: Real-Time Collaborative Docs / Whiteboard', 'Implement WebSockets/SSE sync, presence cursors, conflict-free merges (OT or CRDT), persistent history, and version restore.', { difficulty: 'advanced', hours: 18 }),
      ],
      [
        prob('Capstone 3: Mini Search Engine + Indexing Pipeline', 'Crawl/ingest 50k+ documents, build inverted index with BM25 ranking, autocomplete Trie, snippet highlighting, and <30ms p95 queries.', { difficulty: 'advanced', hours: 20 }),
        prob('Engineering Portfolio Readiness Audit', 'Add README architecture diagrams, CI badge, load-test numbers, trade-off ADR, and 2-minute demo video for each project.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'CAPSTONE PROJECTS 1-2', rightLabel: 'CAPSTONE 3 & PORTFOLIO' }
    ),
  ],

  'main-backend-developer': () => [
    probTopic(
      'Java, Spring Boot & SQL Backend Interview Drills',
      'Targeted coding, concurrency, JPA/Hibernate, SQL, and REST API design problems for Backend/Java interviews.',
      [
        prob('Java Concurrency & Stream Refactor Pack', 'Fix race conditions, build bounded blocking queue, implement async CompletableFuture fan-out with timeout/fallback.', { difficulty: 'intermediate' }),
        prob('Hibernate N+1, Locking & Transaction Trap Quiz', 'Diagnose 6 broken Spring services (lazy exception, self-invocation @Transactional, dirty reads, connection pool leak).', { difficulty: 'intermediate' }),
        prob('Production SQL Query Optimization Pack', 'Rewrite 5 slow queries using composite indexes, keyset pagination, window functions, and covering indexes.', { difficulty: 'intermediate' }),
      ],
      [
        prob('High-Concurrency API Stress Test (k6)', 'Push 500 concurrent users against an order service, diagnose bottlenecks via Actuator/Micrometer/pprof, cut p99 by >60%.', { difficulty: 'advanced' }),
        prob('Spring Security 6 Multi-Tenant Hardening Audit', 'Verify tenant scoping, JWT key rotation, rate limiting, and zero IDOR across every endpoint with MockMvc tests.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'CORE BACKEND DRILLS', rightLabel: 'PERFORMANCE & SECURITY' }
    ),
    probTopic(
      'Backend Architecture & Distributed Reliability Set',
      'Designing rock-solid APIs, queues, outboxes, idempotency layers, and failover workflows.',
      [
        prob('Design Idempotent Payment Processing API', 'Handle client retries, webhook duplicates, double-entry ledger balancing, and partial external gateway timeouts.', { difficulty: 'advanced' }),
        prob('Outbox Pattern + Kafka Consumer Pipeline', 'Guarantee at-least-once event publishing atomically with DB commits and build deduplicating consumer with DLQ.', { difficulty: 'advanced' }),
      ],
      [
        prob('Multi-Region Read Replica & Failover Strategy', 'Design read-your-own-writes consistency, zero-downtime Flyway expand-contract, and disaster recovery runbook.', { difficulty: 'advanced' }),
        prob('OWASP API Top 10 Threat Audit', 'Harden BOLA/IDOR, mass assignment, SSRF, rate-limit bypass, and secret rotation across a microservice.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'PATTERNS & PIPELINES', rightLabel: 'SCALE & HARDENING' }
    ),
    probTopic(
      'Backend Developer Portfolio Capstone Projects',
      'Production-ready Java/Spring Boot backend systems ready to showcase to hiring managers.',
      [
        prob('Capstone 1: Multi-Tenant Fintech Wallet & Ledger API', 'Spring Boot 3 + PostgreSQL + Redis + Flyway + JWT/OAuth2 + double-entry transfers + idempotency keys + Testcontainers suite.', { difficulty: 'advanced', hours: 20 }),
        prob('Capstone 2: Event-Driven E-Commerce Order Platform', 'Microservices (Orders, Inventory, Payments, Notifications) communicating over Kafka with Saga compensation + OpenTelemetry tracing.', { difficulty: 'advanced', hours: 24 }),
      ],
      [
        prob('Capstone 3: High-Throughput API Gateway & Rate Limiter', 'Implement JWT verification, token-bucket/sliding-window Redis Lua limits, circuit breaker, canary routing, and Prometheus dashboard.', { difficulty: 'advanced', hours: 18 }),
        prob('Production Readiness & Docs Checklist', 'Ship OpenAPI 3.1 spec, Dockerfile (non-root), k6 load report, Testcontainers CI, and Grafana screenshots.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'CAPSTONE PROJECTS 1-2', rightLabel: 'CAPSTONE 3 & DOCS' }
    ),
  ],

  'main-fullstack-developer': () => [
    probTopic(
      'Full-Stack Coding & Machine-Coding Interview Drills',
      'Frontend UI, Node/Java/Python API, database modeling, and debugging challenges asked in Full-Stack loops.',
      [
        prob('Build Full-Stack Autocomplete Search in 90 Min', 'Debounced React UI + AbortController + indexed SQL/API endpoint + rate limiting + empty/error states.', { difficulty: 'intermediate' }),
        prob('Fix 10 Full-Stack Bugs Across Client, API & DB', 'Debug CORS, stale closures, hydration mismatch, timezone drift, N+1 SQL, race condition, and JWT refresh loop.', { difficulty: 'intermediate' }),
        prob('Responsive Accessible Design System Mini-Challenge', 'Implement keyboard-accessible Command Palette, Data Table, and Modal Dialog passing axe-core with zero violations.', { difficulty: 'intermediate' }),
      ],
      [
        prob('Realtime Optimistic Kanban Sync Challenge', 'Handle drag reorder conflicts across two browser tabs with WebSockets/SSE and clean rollback on 500 error.', { difficulty: 'advanced' }),
        prob('Core Web Vitals + API Latency Rescue', 'Improve Lighthouse Perf from 52 -> 95+ and slash p95 API latency from 900ms -> <80ms.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'CORE FULL-STACK DRILLS', rightLabel: 'REALTIME & PERFORMANCE' }
    ),
    probTopic(
      'Full-Stack Developer Portfolio Capstone Projects',
      'Deployable full-stack products proving mastery from pixels to PostgreSQL to cloud CI/CD.',
      [
        prob('Capstone 1: Multi-Tenant Team Project Management SaaS', 'React/Next.js + TypeScript + Zod + PostgreSQL + Auth/RBAC + team invites + audit logs + Playwright E2E + Docker deploy.', { difficulty: 'advanced', hours: 24 }),
        prob('Capstone 2: Real-Time Support & Ticketing Workspace', 'Shared inbox, live typing/updates via WebSockets/SSE, S3 presigned attachments, full-text search, and SLA dashboards.', { difficulty: 'advanced', hours: 22 }),
      ],
      [
        prob('Capstone 3: AI-Powered Learning / Docs Workspace', 'Markdown editor, semantic hybrid search, streaming LLM Q&A with inline citations, usage quotas, and Stripe webhook billing mock.', { difficulty: 'advanced', hours: 22 }),
        prob('Cloud Deployment & Quality Gate Checklist', 'Custom domain + TLS, preview deploys per PR, Sentry telemetry, DB backups verified, and README walkthrough.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'CAPSTONE PROJECTS 1-2', rightLabel: 'CAPSTONE 3 & LAUNCH' }
    ),
  ],

  'main-data-science-ai-ml': () => [
    probTopic(
      'ML / Data Science Interview & Math Drills',
      'Probability, statistics, SQL analytics, ML theory, coding from scratch, and GenAI/RAG system design drills.',
      [
        prob('Probability, Stats & A/B Testing Problem Pack (20 Qs)', 'Bayes, distributions, CLT, p-value traps, power/sample size, SRM, multiple testing, and Type I/II tradeoffs.', { difficulty: 'intermediate' }),
        prob('ML Algorithms From Scratch in NumPy', 'Implement k-NN, Linear/Logistic Regression, K-Means, Decision Tree split criterion, and PCA with tests.', { difficulty: 'intermediate' }),
        prob('Analytics SQL & Pandas Case Sprint', 'Solve 10 cohort, retention, funnel, rolling-window, and sessionization queries quickly without leakage.', { difficulty: 'intermediate' }),
      ],
      [
        prob('ML System Design Case Studies (4 Systems)', 'Design Fraud Detection, E-Commerce Recommender, Search Ranking, and Support Ticket LLM Triage end-to-end.', { difficulty: 'advanced' }),
        prob('Debug 5 Silent ML Failure Modes', 'Fix target leakage, covariate shift, uncalibrated probabilities, class imbalance accuracy trap, and train-serve skew.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'STATS, MATH & SCRATCH ML', rightLabel: 'SYSTEM DESIGN & DEBUGGING' }
    ),
    probTopic(
      'Data Science & AI/ML Portfolio Capstone Projects',
      'Four standout, rigorously evaluated projects covering tabular ML, NLP/CV, GenAI RAG, and MLOps.',
      [
        prob('Capstone 1: End-to-End Fraud / Churn ML System', 'Leak-free features, XGBoost/LightGBM + SHAP + calibration, FastAPI serving, MLflow tracking, drift monitor, and business ROI memo.', { difficulty: 'advanced', hours: 18 }),
        prob('Capstone 2: Computer Vision Defect Detection Pipeline', 'Fine-tuned YOLO/SegFormer, augmentations, mAP/confusion analysis, ONNX INT8 export, and edge FPS benchmark.', { difficulty: 'advanced', hours: 18 }),
      ],
      [
        prob('Capstone 3: Cited Production RAG + Eval Harness', 'Hybrid BM25 + vector + cross-encoder rerank, guardrails against prompt injection, 50-item golden eval dashboard, cost tracking.', { difficulty: 'advanced', hours: 20 }),
        prob('Capstone 4: Experimentation & Causal Impact Study', 'Design/analyze a realistic A/B test or quasi-experiment (DiD/propensity) with clear executive recommendation deck.', { difficulty: 'advanced', hours: 14 }),
      ],
      { leftLabel: 'TABULAR ML & VISION', rightLabel: 'GENAI & EXPERIMENTATION' }
    ),
  ],

  'main-devops-cloud': () => [
    probTopic(
      'DevOps, Kubernetes & Cloud Interview Labs',
      'Timed terminal, Terraform, Docker, Kubernetes, networking, and incident-response drills.',
      [
        prob('CKA-Style Live Cluster Fix Pack (8 Scenarios)', 'Fix broken kube-dns, Pending PVC, CrashLoopBackOff, bad NetworkPolicy, expired cert, and node NotReady taint.', { difficulty: 'advanced' }),
        prob('Terraform Refactor & State Rescue Drill', 'Import unmanaged resources, split monolith state safely, resolve state lock, and build reusable versioned modules.', { difficulty: 'intermediate' }),
        prob('Linux & Networking On-Call Triage Pack', 'Trace 502 Bad Gateway, DNS timeout, exhausted file descriptors, zombie processes, and high iowait.', { difficulty: 'intermediate' }),
      ],
      [
        prob('Zero-Downtime Multi-AZ Migration Design', 'Architect live cutover from single VM + local DB to HA Kubernetes/ECS + Multi-AZ RDS with rollback plan.', { difficulty: 'advanced' }),
        prob('FinOps Cloud Cost Reduction Case Study', 'Analyze mock \$40k/mo AWS bill and produce prioritized engineering plan cutting 30-45% safely.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'HANDS-ON LAB DRILLS', rightLabel: 'ARCHITECTURE & FINOPS' }
    ),
    probTopic(
      'DevOps & Cloud Portfolio Capstone Projects',
      'Production infrastructure repositories demonstrating IaC, GitOps, observability, security, and reliability.',
      [
        prob('Capstone 1: Production Multi-Env Platform (Terraform + EKS/GKE)', 'VPC, IAM OIDC, managed K8s, RDS, Secrets Manager/Vault, remote state, and automated CI plan/apply.', { difficulty: 'advanced', hours: 24 }),
        prob('Capstone 2: GitOps Delivery + Supply-Chain Security', 'GitHub Actions -> buildx -> Trivy -> SBOM -> Cosign sign -> ArgoCD canary rollout with auto-rollback on error burn.', { difficulty: 'advanced', hours: 20 }),
      ],
      [
        prob('Capstone 3: Full Observability & Chaos Stack', 'OpenTelemetry + Prometheus + Grafana + Loki/Tempo, SLO burn-rate alerts, k6 load tests, and documented GameDay postmortem.', { difficulty: 'advanced', hours: 18 }),
        prob('Platform Engineering Runbook Package', 'Add architecture diagram, disaster recovery RTO/RPO drill results, and cost estimate README.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'CAPSTONE PROJECTS 1-2', rightLabel: 'OBSERVABILITY & DOCS' }
    ),
  ],

  'main-cybersecurity': () => [
    probTopic(
      'Cybersecurity Practical Labs & SOC/AppSec Drills',
      'Ethical, authorized lab challenges spanning blue-team triage, AppSec patching, cloud IAM, and pentest reporting.',
      [
        prob('Web App Pentest & Patch Pack (Authorized Labs)', 'Exploit and fix SQLi, XSS, CSRF, SSRF, IDOR, path traversal, and broken JWT/OAuth inside local OWASP Juice Shop / WebGoat.', { difficulty: 'intermediate' }),
        prob('Blue-Team Detection Engineering (Sigma / SQL)', 'Write 8 high-signal detection rules for Kerberoasting, SSH spray, suspicious CloudTrail IAM, and web shells.', { difficulty: 'intermediate' }),
        prob('Network & Memory Forensics CTF Pack', 'Analyze sample PCAP + Volatility memory dump to extract IOCs, attacker timeline, and C2 domain.', { difficulty: 'advanced' }),
      ],
      [
        prob('Secure Code Review Challenge (PR Audit)', 'Audit a 600-line sample API for crypto misuse, tenant bypass, race conditions, XXE, and unsafe deserialization.', { difficulty: 'advanced' }),
        prob('Incident Response Tabletop & Postmortem', 'Run end-to-end containment, evidence preservation, legal/notification triggers, and remediation roadmap.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'OFFENSIVE & BLUE TEAM LABS', rightLabel: 'CODE AUDIT & IR' }
    ),
    probTopic(
      'Cybersecurity Portfolio Capstone Projects',
      'High-credibility defensive, AppSec, and cloud-security portfolio projects (strictly legal/authorized).',
      [
        prob('Capstone 1: End-to-End DevSecOps Pipeline & Policy Gate', 'Integrate Semgrep, Gitleaks, Trivy, OSV-Scanner, Checkov, SBOM, and Cosign with tuned false-positive suppression and triage guide.', { difficulty: 'advanced', hours: 18 }),
        prob('Capstone 2: Home SOC / SIEM Detection Lab', 'Deploy Wazuh/ELK/Grafana collecting Linux, Windows, and Zeek network logs; simulate safe attacks and fire tuned alerts.', { difficulty: 'advanced', hours: 22 }),
      ],
      [
        prob('Capstone 3: Cloud Security Threat Model + Hardened IaC', 'Build AWS/GCP Terraform landing zone enforcing CIS guardrails, SCPs, KMS, CloudTrail anomaly queries, and sample pentest report.', { difficulty: 'advanced', hours: 20 }),
        prob('Ethics & Responsible Disclosure Playbook', 'Document legal authorization rules, CVSS triage rubric, and sample executive security brief.', { difficulty: 'beginner', hours: 3 }),
      ],
      { leftLabel: 'CAPSTONE PROJECTS 1-2', rightLabel: 'CLOUDSEC & ETHICS' }
    ),
  ],

  'main-mobile-development': () => [
    probTopic(
      'Mobile Engineering Interview & Coding Drills',
      'Android, iOS, and Cross-Platform technical drills covering lifecycles, concurrency, offline sync, and frame drops.',
      [
        prob('Image Loader & Two-Level Cache Challenge', 'Build memory LRU + disk cache with request deduplication, cancellation on scroll reuse, and placeholder fade.', { difficulty: 'intermediate' }),
        prob('Offline-First Search & Sync Mini-App', 'Handle airplane mode, optimistic create/update, retry queue on reconnect, and conflict toast.', { difficulty: 'intermediate' }),
        prob('Lifecycle, Process Death & Leak Hunt Drills', 'Reproduce and eliminate memory leaks, dropped coroutine/Task cancellations, and lost UI state on rotation/background kill.', { difficulty: 'intermediate' }),
      ],
      [
        prob('Mobile System Design Case Studies (3 Apps)', 'Architect Instagram Feed, Ride-Sharing Map Tracking, and Offline Chat covering battery, bandwidth, push, and migrations.', { difficulty: 'advanced' }),
        prob('60/120fps Jank & Startup Optimization Lab', 'Profile cold start, scroll frame drops, and binary size using Android Profiler / Xcode Instruments.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'CORE MOBILE DRILLS', rightLabel: 'SYSTEM DESIGN & PERF' }
    ),
    probTopic(
      'Mobile Developer Portfolio Capstone Projects',
      'App Store / Play Store caliber apps showing native craft, offline reliability, accessibility, and tests.',
      [
        prob('Capstone 1: Offline-First Expense & Receipt Tracker', 'Native Android (Compose/Room/Hilt/WorkManager) or iOS (SwiftUI/SwiftData/Actors) with biometric lock, widgets, charts, and delta sync.', { difficulty: 'advanced', hours: 24 }),
        prob('Capstone 2: Real-Time Social / Messaging App', 'Auth, paginated media feed, instant chat, push notifications (FCM/APNs), deep links, and full dark/accessibility support.', { difficulty: 'advanced', hours: 24 }),
      ],
      [
        prob('Capstone 3: Cross-Platform Companion App (RN / Flutter)', 'Share API/domain layer, smooth gesture animations, local SQLite cache, CI/CD release pipeline, and Sentry crash reporting.', { difficulty: 'advanced', hours: 20 }),
        prob('Store Submission & Accessibility Checklist', 'Complete Privacy labels, ProGuard/R8 or TestFlight build, VoiceOver/TalkBack pass, and Demo GIF README.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'CAPSTONE PROJECTS 1-2', rightLabel: 'CAPSTONE 3 & RELEASE' }
    ),
  ],

  'main-database-data-engineering': () => [
    probTopic(
      'Database & Data Engineering Interview Drills',
      'SQL mastery, dimensional modeling, internals, tuning, recovery, and distributed pipeline challenges.',
      [
        prob('Advanced SQL Interview Pack (20 Problems)', 'Gaps & islands, rolling retention, recursive CTEs, median/percentile, deduping, pivot, and anti-join pitfalls.', { difficulty: 'intermediate' }),
        prob('Dimensional Modeling Case Studies (4 Domains)', 'Design star/snowflake schemas + SCD Type 2 for SaaS billing, e-commerce logistics, healthcare, and ad tech.', { difficulty: 'intermediate' }),
        prob('EXPLAIN ANALYZE Rescue Challenge (6 Queries)', 'Eliminate Seq Scans, temp disk spills, nested loop explosions, and bad cardinality estimates.', { difficulty: 'advanced' }),
      ],
      [
        prob('PITR, Failover & Replication Lag Incident Lab', 'Execute backup restoration, promote standby cleanly, prevent split-brain, and verify zero silent data loss.', { difficulty: 'advanced' }),
        prob('Streaming vs Batch Pipeline Architecture Design', 'Compare CDC (Debezium/Kafka) + Iceberg/Delta vs scheduled dbt ELT across latency, cost, and ops burden.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'SQL, MODELING & TUNING', rightLabel: 'OPS & ARCHITECTURE' }
    ),
    probTopic(
      'Database & Data Engineering Portfolio Capstones',
      'End-to-end production data platforms and DBA operations repositories.',
      [
        prob('Capstone 1: Modern Lakehouse Pipeline (Kafka -> Iceberg/Parquet -> dbt)', 'Ingest synthetic clickstream + Postgres CDC, land Bronze/Silver/Gold layers, enforce data contracts & freshness alerts, serve BI.', { difficulty: 'advanced', hours: 24 }),
        prob('Capstone 2: High-Availability Postgres Ops Lab', 'Docker/K8s Postgres + streaming replica + PgBouncer + automated WAL-G/pgBackRest backups + Prometheus/Grafana + tested PITR script.', { difficulty: 'advanced', hours: 20 }),
      ],
      [
        prob('Capstone 3: Distributed ETL & Backfill Framework', 'Orchestrated DAG (Airflow/Dagster) with schema evolution quarantine, idempotent partition overwrites, Spark skew benchmark, and lineage docs.', { difficulty: 'advanced', hours: 22 }),
        prob('Benchmark & Cost-Report Deliverable', 'Include query timing tables before/after partitioning, storage compression ratios, and recovery RTO/RPO numbers.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'CAPSTONE PROJECTS 1-2', rightLabel: 'CAPSTONE 3 & BENCHMARKS' }
    ),
  ],

  'main-system-design-distributed': () => [
    probTopic(
      'Staff / Senior System Design Interview Gauntlet',
      'Complete 12-system architecture practice suite covering read-heavy, write-heavy, geospatial, streaming, and strongly consistent systems.',
      [
        prob('Tier A Classics (URL Shortener, Rate Limiter, Pastebin, Autocomplete)', 'Complete full 45-min design sheets: requirements, math, API, data model, diagram, failure modes, and tradeoffs.', { difficulty: 'intermediate' }),
        prob('Tier B Social & Media (News Feed, Instagram, YouTube, Search)', 'Address celebrity hot keys, transcoding DAGs, CDN shielding, cursor pagination, and eventual consistency UX.', { difficulty: 'advanced' }),
      ],
      [
        prob('Tier C Strong Consistency & Realtime (Chat, Ticketmaster, Payments, Uber)', 'Handle seat leases, double-entry idempotency, consensus/ordering, geo-sharding, and multi-region failover.', { difficulty: 'advanced' }),
        prob('Failure-Mode Red-Teaming Drill', 'Take any architecture diagram and systematically break every arrow: network partition, slow DB, poisoned queue message, clock skew, thundering herd.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'ARCHITECTURE GAUNTLET A-B', rightLabel: 'CONSISTENCY & RED TEAMING' }
    ),
    probTopic(
      'Distributed Systems Coding & Capstone Projects',
      'Build real distributed primitives from scratch to internalize consensus, replication, and partitioning.',
      [
        prob('Capstone 1: Replicated Key-Value Store with Raft', 'Implement leader election, AppendEntries, log compaction/snapshots, linearizable reads, and deterministic chaos network tests.', { difficulty: 'advanced', hours: 28 }),
        prob('Capstone 2: Distributed Job Queue & Scheduler', 'Build partitioned broker/workers, lease visibility timeouts, retries, dead-letter queues, backpressure, and exactly-once-effect processing.', { difficulty: 'advanced', hours: 22 }),
      ],
      [
        prob('Capstone 3: Sharded Consistent-Hash Cache Cluster', 'Support vnodes, dynamic membership/gossip, replication factor R, hot-key shielding, quorum reads, and load-test latency report.', { difficulty: 'advanced', hours: 22 }),
        prob('Architecture Portfolio & RFC Collection', 'Publish 6 polished RFCs/ADRs comparing real-world tradeoffs (Kafka vs RabbitMQ, Dynamo vs Spanner, Push vs Pull).', { difficulty: 'intermediate', hours: 8 }),
      ],
      { leftLabel: 'CAPSTONE PROJECTS 1-2', rightLabel: 'CAPSTONE 3 & RFCS' }
    ),
  ],

  'main-software-testing-qa': () => [
    probTopic(
      'QA & SDET Coding, SQL & Test-Design Drills',
      'Practical test-case design, programming, debugging, automation, and CI problem sets asked in QA/SDET interviews.',
      [
        prob('Coding Drills for SDETs (15 Problems)', 'String parsing, log anomaly detection, interval overlap checks, JSON diff validator, retry helper, and hash-map data checks.', { difficulty: 'intermediate' }),
        prob('Test-Case Design Gauntlet (5 Features)', 'Design complete functional, boundary, negative, security, accessibility, and concurrency cases for Login, Checkout, Search, Upload, and RBAC.', { difficulty: 'beginner' }),
        prob('SQL Verification Query Pack', 'Write queries validating orphan foreign keys, duplicate billing rows, timezone mismatches, and migration row parity.', { difficulty: 'intermediate' }),
      ],
      [
        prob('Flaky Test Root-Cause Rescue Pack', 'Fix 8 deliberately flaky E2E tests (hard waits, shared DB rows, animations, clock drift, racey network mocks).', { difficulty: 'advanced' }),
        prob('Non-Functional Testing Drill (k6 + axe-core + OWASP ZAP)', 'Baseline API throughput/p95, catch critical WCAG issues, and flag basic security regressions in CI.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'CORE QA/SDET DRILLS', rightLabel: 'FLAKE & NON-FUNCTIONAL' }
    ),
    probTopic(
      'QA & Quality Engineering Portfolio Capstones',
      'Full test automation frameworks and quality strategies demonstrating production SDET craft.',
      [
        prob('Capstone 1: Production Playwright E2E + API + Visual Framework', 'Page Objects/Fixtures, parallel sharded CI, auth state reuse, contract schema checks, accessibility audit, trace artifacts, and HTML report.', { difficulty: 'advanced', hours: 20 }),
        prob('Capstone 2: API Quality & Contract Testing Suite', 'OpenAPI schema validation, negative auth/tenant matrix, Testcontainers DB assertions, and Newman/pytest/REST Assured CI pipeline.', { difficulty: 'advanced', hours: 18 }),
      ],
      [
        prob('Capstone 3: Performance & Reliability Test Harness', 'k6 smoke/load/spike/soak scripts, InfluxDB/Grafana dashboard, automated p95/error thresholds, and bottleneck findings report.', { difficulty: 'advanced', hours: 16 }),
        prob('QA Strategy & Release Governance Doc', 'Ship test pyramid allocation, flake-quarantine SLA policy, defect severity matrix, and release readiness checklist.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'CAPSTONE PROJECTS 1-2', rightLabel: 'PERF & GOVERNANCE' }
    ),
  ],
};

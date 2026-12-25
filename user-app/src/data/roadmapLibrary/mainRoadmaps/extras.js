/**
 * Supplemental deep-dive topics for Main Technology Roadmaps where the career
 * track calls for stack coverage beyond a single base template:
 * - Spring Boot 3 & Enterprise Java Backend (for Backend Developer Roadmap)
 * - Node.js, Express & Fastify Server Runtime (for Full-Stack Developer Roadmap)
 * - Mobile Local Databases & Offline-First Sync (for Mobile App Dev Roadmap)
 * - Advanced HTML5 & CSS3 Deep-Dive (for Full-Stack Developer Roadmap Stage 3)
 */

import { tp, st } from '../helpers.js';
import { prob } from './helpers.js';

export const SPRING_BOOT_TOPICS = [
  tp(
    'Spring Core, IoC Container & Auto-Configuration',
    'Dependency injection, bean scopes & lifecycle, @ConfigurationProperties, profiles, and how Spring Boot auto-configuration works under the hood.',
    { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
    'SPRING CORE',
    [
      st('IoC Container & Constructor Injection', 'Preferring constructor injection, @Component/@Service/@Repository stereotypes, and avoiding circular dependencies.', 'left', 'SPRING CORE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
      st('Bean Scopes & Lifecycle Hooks', 'Singleton, prototype, request scopes, @PostConstruct, @PreDestroy, and BeanPostProcessor basics.', 'left', 'SPRING CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
      st('Auto-Configuration & Conditional Beans', 'spring-boot-autoconfigure, @ConditionalOnProperty, @ConditionalOnMissingBean, and starter POMs.', 'left', 'SPRING CORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Type-Safe Config & Profiles', 'application.yml, @ConfigurationProperties with @Validated, Spring profiles (dev/staging/prod), and env overrides.', 'left', 'SPRING CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
      st('AOP, Proxies & Cross-Cutting Concerns', 'JDK dynamic proxies vs CGLIB, why self-invocation bypasses @Transactional and @Async.', 'left', 'SPRING CORE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
    ],
    'PRACTICE',
    [
      prob('Build a Custom Starter Auto-Configuration', 'Create a reusable audit-logging Spring Boot starter toggled via app.audit.enabled=true.', { difficulty: 'intermediate', hint: 'Use AutoConfiguration.imports and @ConditionalOnProperty.' }),
      prob('Debug a Self-Invocation @Async/@Transactional Bug', 'Reproduce why calling an annotated method via `this` skips the Spring proxy and refactor cleanly.', { difficulty: 'intermediate' }),
    ]
  ),
  tp(
    'Spring MVC, REST Controllers & Bean Validation',
    'Controller layering, DTO mapping, Jakarta Bean Validation, ProblemDetail (RFC 7807) global error handling, pagination, and OpenAPI docs.',
    { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
    'SPRING WEB',
    [
      st('@RestController, Request Mapping & DTOs', 'Mapping path/query/header/body params cleanly and never exposing JPA entities directly in JSON.', 'left', 'SPRING WEB', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
      st('Jakarta Bean Validation & Custom Validators', '@NotBlank, @Size, @Valid, validation groups, and writing reusable ConstraintValidator classes.', 'left', 'SPRING WEB', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
      st('@RestControllerAdvice & RFC 7807 ProblemDetail', 'Centralizing domain exception -> HTTP status mapping with consistent correlation IDs.', 'left', 'SPRING WEB', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
      st('Pagination, Filtering & Springdoc OpenAPI', 'Pageable, Slice vs Page, cursor pagination, and generating Swagger UI/OpenAPI 3 specs.', 'left', 'SPRING WEB', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Orders REST API with RFC 7807 Errors', 'Implement CRUD + cursor pagination + custom @ValidSku validator returning structured ProblemDetail errors.', { difficulty: 'intermediate' }),
      prob('Add Idempotency-Key Interceptor', 'Write a HandlerInterceptor caching POST responses by Idempotency-Key header in Redis.', { difficulty: 'advanced' }),
    ]
  ),
  tp(
    'Spring Data JPA, Hibernate & Transactions',
    'Entity mapping, lazy vs eager loading, solving N+1 queries, @Transactional propagation/isolation, optimistic locking, and Flyway migrations.',
    { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' },
    'JPA & HIBERNATE',
    [
      st('Entity Relationships & Fetch Strategies', '@OneToMany, @ManyToOne, owning sides, cascade traps, and defaulting associations to FetchType.LAZY.', 'left', 'JPA & HIBERNATE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('N+1 Query Detection & Fixes', 'Diagnosing N+1 with SQL logging, fixing via JOIN FETCH, @EntityGraph, batch fetching, and DTO projections.', 'left', 'JPA & HIBERNATE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('@Transactional Propagation & Isolation', 'REQUIRED vs REQUIRES_NEW, rollbackFor checked exceptions, readOnly=true, and avoiding OSIV in production.', 'left', 'JPA & HIBERNATE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Optimistic (@Version) & Pessimistic Locking', 'Preventing lost updates in inventory/wallet balances with @Version and SELECT ... FOR UPDATE.', 'left', 'JPA & HIBERNATE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
      st('Flyway / Liquibase Schema Migrations', 'Versioned SQL migrations, spring.jpa.hibernate.ddl-auto=validate, and zero-downtime expand-contract.', 'left', 'JPA & HIBERNATE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Eliminate N+1 on an E-Commerce Order Feed', 'Reduce 101 SQL queries to 1-2 queries using @EntityGraph and interface DTO projections; verify with query counter test.', { difficulty: 'intermediate' }),
      prob('Race-Free Wallet Transfer Service', 'Prevent double-spend and deadlocks across 50 concurrent transfers using ordered locking + @Transactional.', { difficulty: 'advanced' }),
    ]
  ),
  tp(
    'Spring Security 6, OAuth2 & JWT Architecture',
    'SecurityFilterChain DSL, stateless JWT/OAuth2 Resource Server, method security (@PreAuthorize), password hashing (BCrypt/Argon2), and CORS/CSRF.',
    { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
    'SPRING SECURITY',
    [
      st('SecurityFilterChain & Filter Ordering', 'Configuring Spring Security 6 lambda DSL, stateless sessions, public vs protected matchers, and custom filters.', 'left', 'SPRING SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('JWT Issuance, Validation & Refresh Rotation', 'RS256/EdDSA signing, JWKS endpoint, short-lived access tokens, and revocable refresh token rotation.', 'left', 'SPRING SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('OAuth2 Resource Server & Method Security', 'Integrating Keycloak/Auth0/Cognito via spring-boot-starter-oauth2-resource-server and @PreAuthorize RBAC/ABAC.', 'left', 'SPRING SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('CORS, CSRF & Password Encoding', 'Argon2/BCrypt hashing, disabling CSRF only for stateless bearer APIs, and strict allowedOrigins.', 'left', 'SPRING SECURITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Multi-Role JWT Auth Microservice', 'Build signup/login/refresh/logout with USER/ADMIN roles, tenant isolation in @PreAuthorize, and refresh-reuse detection.', { difficulty: 'advanced' }),
      prob('Write MockMvc Security Authorization Matrix Tests', 'Assert 401/403/200 across every endpoint for anon, wrong tenant, standard user, and admin.', { difficulty: 'intermediate' }),
    ]
  ),
  tp(
    'Spring Boot Testing, Actuator & Production Readiness',
    'Slice tests (@WebMvcTest, @DataJpaTest), Testcontainers (Postgres/Redis/Kafka), Actuator health probes, Micrometer/OTel metrics, and graceful shutdown.',
    { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
    'TESTING & OPS',
    [
      st('Test Slices & MockMvc', '@WebMvcTest, @DataJpaTest, @SpringBootTest tradeoffs, and keeping test suites fast.', 'left', 'TESTING & OPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Testcontainers Integration Testing', 'Running real PostgreSQL, Redis, and Kafka containers inside JUnit 5 tests with @ServiceConnection.', 'left', 'TESTING & OPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Actuator Health Probes & Micrometer', 'Liveness/readiness probes for Kubernetes, Prometheus scraping, custom counters/timers, and OTel tracing.', 'left', 'TESTING & OPS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
      st('Graceful Shutdown, Virtual Threads & Native Image', 'server.shutdown=graceful, Java 21 virtual threads toggle, connection pool sizing (HikariCP), and layered Docker jars.', 'left', 'TESTING & OPS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
    ],
    'PRACTICE',
    [
      prob('Full Testcontainers CI Pipeline', 'Write integration tests spinning up Postgres + Redis + Flyway and assert DB state & cache eviction.', { difficulty: 'intermediate' }),
      prob('Tune HikariCP & Load-Test Under k6', 'Measure p95 latency and connection pool exhaustion with 200 VUs; fix timeouts and slow queries.', { difficulty: 'advanced' }),
    ]
  ),
];

export const NODEJS_BACKEND_TOPICS = [
  tp(
    'Node.js Runtime, Event Loop, Streams & Buffers',
    'libuv event loop phases, non-blocking I/O, Worker Threads, Buffers, backpressure-aware Streams, and AbortController cancellation.',
    { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
    'NODE CORE',
    [
      st('libuv Event Loop Phases & Blocking Traps', 'Timers, poll, check, process.nextTick vs microtasks, and avoiding CPU-blocking JSON/crypto calls.', 'left', 'NODE CORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Buffers, TypedArrays & Binary Data', 'UTF-8 vs Base64 vs Hex handling, safe allocation (Buffer.alloc), and parsing binary headers.', 'left', 'NODE CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
      st('Readable/Writable/Transform Streams & Backpressure', 'stream/promises pipeline(), handling highWaterMark, and processing GB-scale CSV/JSON files in constant RAM.', 'left', 'NODE CORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Worker Threads & Child Processes', 'Offloading CPU-heavy image/PDF/crypto work without starving the main event loop.', 'left', 'NODE CORE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
    ],
    'PRACTICE',
    [
      prob('Streaming 2 GB Log Aggregator', 'Parse and aggregate top-10 endpoints from a giant log file using pipeline() while keeping RSS under 100 MB.', { difficulty: 'intermediate' }),
      prob('Build a Concurrent File Hasher CLI', 'Compute SHA-256 of 100 files with bounded concurrency and AbortSignal cancellation.', { difficulty: 'intermediate' }),
    ]
  ),
  tp(
    'Express & Fastify API Engineering',
    'Middleware pipelines, schema validation (Zod/TypeBox), structured async error handling, route modularization, and Fastify plugin encapsulation.',
    { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
    'FRAMEWORKS',
    [
      st('Express 5 Middleware & Error Pipeline', 'Request lifecycle, async error propagation, router modules, and avoiding swallowed promise rejections.', 'left', 'FRAMEWORKS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
      st('Fastify Plugins, Hooks & JSON Schema', 'Encapsulated plugins, fast-json-stringify serialization, TypeBox/Zod type providers, and throughput benchmarks.', 'left', 'FRAMEWORKS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
      st('Runtime Validation & DTO Parsing', 'Validating params/query/body with Zod, stripping unknown keys, and returning clean 400 error payloads.', 'left', 'FRAMEWORKS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
      st('Graceful Shutdown & Health Endpoints', 'Handling SIGTERM/SIGINT, draining HTTP keep-alive sockets, and closing DB/Redis pools cleanly.', 'left', 'FRAMEWORKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Zero-Crash Express/Fastify REST API', 'Build a modular CRUD API with Zod validation, request-ID middleware, pino logging, and graceful SIGTERM shutdown.', { difficulty: 'intermediate' }),
      prob('Rate-Limited Webhook Receiver', 'Verify HMAC-SHA256 signatures over raw request bytes with replay-window enforcement.', { difficulty: 'advanced' }),
    ]
  ),
  tp(
    'Node.js Auth, Sessions, Cookies & Security',
    'HttpOnly session cookies, JWT refresh rotation, OAuth2/PKCE, Helmet headers, CSRF defenses, rate limiting, and secret management.',
    { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
    'NODE SECURITY',
    [
      st('Sessions (Redis) vs Stateless JWTs', 'When opaque server-side sessions outperform JWTs, cookie flags (HttpOnly, Secure, SameSite), and revocation.', 'left', 'NODE SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Password Hashing (Argon2id / scrypt)', 'Salt handling, cost factor calibration, and timing-safe comparison (crypto.timingSafeEqual).', 'left', 'NODE SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
      st('HTTP Security Headers & Rate Limiting', 'Helmet, strict CORS allowlists, CSP, express-rate-limit with Redis store, and payload size caps.', 'left', 'NODE SECURITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Implement Auth with Redis Sessions & CSRF Protection', 'Support login, logout, session invalidation across devices, and role guards.', { difficulty: 'intermediate' }),
      prob('Audit & Patch a Vulnerable Node API', 'Fix prototype pollution, NoSQL injection, SSRF, and missing ownership checks.', { difficulty: 'advanced' }),
    ]
  ),
  tp(
    'TypeScript ORMs (Prisma / Drizzle) & PostgreSQL',
    'Type-safe queries, schema migrations, connection pooling, transactions, raw SQL escape hatches, and avoiding N+1 queries in JS backends.',
    { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
    'DATA ACCESS',
    [
      st('Prisma vs Drizzle vs Knex/pg Tradeoffs', 'Codegen DX vs SQL-first zero-overhead query builders and bundle size in serverless environments.', 'left', 'DATA ACCESS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
      st('Migrations, Seeding & Shadow DBs', 'Generating repeatable SQL migrations, safe zero-downtime column changes, and idempotent seed scripts.', 'left', 'DATA ACCESS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Transactions & Connection Pooling', 'Interactive transactions, PgBouncer transaction pooling gotchas, and preventing pool exhaustion in serverless.', 'left', 'DATA ACCESS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Multi-Tenant SaaS Schema with Drizzle/Prisma', 'Model orgs, memberships, invites, and projects with strict tenant-scoped repository helpers and unique constraints.', { difficulty: 'intermediate' }),
      prob('Optimize a Slow Nested Include Query', 'Profile EXPLAIN ANALYZE and rewrite an ORM N+1 query into one indexed SQL join/CTE.', { difficulty: 'advanced' }),
    ]
  ),
  tp(
    'Background Jobs (BullMQ), Caching & Real-Time (Socket.IO)',
    'Queueing emails/exports with Redis + BullMQ, retry backoff & DLQs, Redis cache-aside, SSE vs WebSockets, and horizontal scaling with Redis adapter.',
    { difficulty: 'intermediate', hours: 3.5, badge: 'alternative' },
    'ASYNC & REALTIME',
    [
      st('BullMQ Queues, Retries & Dead-Letter Jobs', 'Producer/worker separation, exponential backoff, repeatable cron jobs, and job idempotency keys.', 'left', 'ASYNC & REALTIME', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Redis Caching & Distributed Rate Limits', 'Cache-aside with TTL jitter, pipeline batching, and atomic Lua scripts for sliding-window limiters.', 'left', 'ASYNC & REALTIME', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
      st('SSE & Socket.IO Multi-Instance Scaling', 'Streaming AI/progress updates with SSE and syncing WebSocket rooms across pods via Redis pub/sub adapter.', 'left', 'ASYNC & REALTIME', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
    ],
    'PRACTICE',
    [
      prob('Async Video/CSV Export Pipeline', 'Enqueue export jobs in BullMQ, stream output to S3 presigned URL, and push live progress over SSE.', { difficulty: 'intermediate' }),
      prob('Build a Multi-Room Chat Server with Redis Adapter', 'Run 2 Node instances behind Nginx and verify messages broadcast reliably across both instances.', { difficulty: 'advanced' }),
    ]
  ),
  tp(
    'Node.js Testing, Observability & Production Deployment',
    'Vitest/Supertest API tests, Testcontainers, pino structured logs, OpenTelemetry traces, Docker multi-stage builds, and heap/CPU profiling.',
    { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
    'OPS & QUALITY',
    [
      st('API Testing (Vitest + Supertest + Testcontainers)', 'Testing real HTTP routes against ephemeral Postgres/Redis containers with isolated transactions.', 'left', 'OPS & QUALITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Structured Logging (pino) & OpenTelemetry', 'JSON logs with traceId/requestId, PII redaction, and exporting traces/metrics to Grafana/Jaeger.', 'left', 'OPS & QUALITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
      st('Memory Leak Hunting & CPU Flamegraphs', 'Taking heap snapshots in Chrome DevTools, clinic.js flamegraphs, and spotting retained closures/event listeners.', 'left', 'OPS & QUALITY', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
    ],
    'PRACTICE',
    [
      prob('Ship a Containerized Node API with Full CI', 'Multi-stage non-root Dockerfile, healthcheck, lint/typecheck/test/Testcontainers workflow in GitHub Actions.', { difficulty: 'intermediate' }),
      prob('Diagnose & Fix an Intentional Memory Leak', 'Locate an unbounded Map/EventEmitter listener leak using heap snapshot diffing.', { difficulty: 'advanced' }),
    ]
  ),
];

export const MOBILE_STORAGE_TOPICS = [
  tp(
    'SQLite Internals, WAL Mode & Query Tuning on Mobile',
    'Embedded SQLite engine, Write-Ahead Logging (WAL), PRAGMA tuning, FTS5 full-text search, SQLCipher encryption, and avoiding main-thread jank.',
    { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
    'SQLITE MOBILE',
    [
      st('WAL Mode, Locking & Background Threads', 'Concurrent reads while writing in WAL mode, connection pools, and never running DB I/O on the UI thread.', 'left', 'SQLITE MOBILE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Mobile Indexing & FTS5 Search', 'Covering indexes for scroll feeds, EXPLAIN QUERY PLAN, and instant offline full-text search with FTS5.', 'left', 'SQLITE MOBILE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
      st('SQLCipher Encryption & Key Storage', 'Encrypting sensitive local DBs and storing DB keys inside Android Keystore / iOS Keychain.', 'left', 'SQLITE MOBILE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
    ],
    'PRACTICE',
    [
      prob('Benchmark 50k Rows Scroll Feed with FTS5', 'Compare LIKE "%term%" vs FTS5 indexed search on-device and keep search under 16ms.', { difficulty: 'intermediate' }),
      prob('Zero-Downtime Local Schema Migration', 'Write and unit-test migrating DB v1 -> v3 preserving existing user notes and foreign keys.', { difficulty: 'intermediate' }),
    ]
  ),
  tp(
    'Platform Persistence (Room, SQLDelight, SwiftData & Drift)',
    'Reactive queries driving UI state, migrations, relations, Keychain/EncryptedSharedPreferences, and caching media files cleanly.',
    { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
    'MOBILE ORMS',
    [
      st('Room & SQLDelight (Android / KMP)', 'DAOs returning Flow<List<T>>, @Transaction, auto-migrations, and sharing SQL queries across Android & iOS via SQLDelight.', 'left', 'MOBILE ORMS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('SwiftData & Core Data (iOS)', '@Model macros, ModelContainer, lightweight vs custom migrations, fetch descriptors, and background actors.', 'left', 'MOBILE ORMS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Drift / Watermelondb / MMKV (Cross-Platform)', 'Choosing fast key-value (MMKV/DataStore/UserDefaults) vs relational offline DBs for Flutter & React Native.', 'left', 'MOBILE ORMS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Reactive Notes Repository with Automated Migration Tests', 'Emit live DB updates to UI and assert migration preserves all rows across versions.', { difficulty: 'intermediate' }),
      prob('Separate Secrets, Preferences & Relational Data', 'Move auth tokens to Keychain/Keystore, theme flag to DataStore/UserDefaults, and entities to SQLite.', { difficulty: 'beginner' }),
    ]
  ),
  tp(
    'Offline-First Architecture & Sync Engine',
    'Local source of truth, outbox mutation queue, delta sync cursors, conflict resolution (LWW, field merge, CRDTs), and retry/backoff.',
    { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
    'OFFLINE SYNC',
    [
      st('Single Source of Truth (Local DB + Remote)', 'UI observes local DB exclusively; network updates write into DB first (stale-while-revalidate).', 'left', 'OFFLINE SYNC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Outbox Queue & Idempotent Mutations', 'Persisting offline writes with client-generated UUIDs, ordered replay via WorkManager/BGTaskScheduler, and exponential backoff.', 'left', 'OFFLINE SYNC', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
      st('Conflict Resolution & Delta Sync', 'Updated-at cursors, tombstones for deletes, Last-Write-Wins vs server merge vs 3-way conflict UI.', 'left', 'OFFLINE SYNC', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Build an Airplane-Mode Field Checklist App', 'Create/edit/delete records offline, reconnect network, replay outbox without duplicates, and resolve a concurrent edit.', { difficulty: 'advanced' }),
      prob('Implement Tombstone Soft-Delete Delta Sync', 'Verify deleted items disappear on a second device without losing newly created offline items.', { difficulty: 'advanced' }),
    ]
  ),
];

export const HTML_CSS_EXTRA_TOPICS = [
  tp(
    'HTML5 Media, SVG, Tables & Document Semantics',
    'Responsive images (srcset/sizes/picture), audio/video captions, accessible data tables, inline SVG fundamentals, and resource hints.',
    { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
    'HTML5 MEDIA',
    [
      st('Responsive Images (srcset, sizes & <picture>)', 'Serving AVIF/WebP with fallbacks, explicit width/height to prevent CLS, and fetchpriority="high" for LCP.', 'left', 'HTML5 MEDIA', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
      st('Accessible Data Tables & Captions', '<caption>, <thead>/<tbody>, <th scope="col|row">, and responsive horizontal table wrappers.', 'left', 'HTML5 MEDIA', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
      st('Inline SVG, <video>/<audio> & Preloading', 'Accessible SVG titles/aria-hidden icons, <track kind="captions">, preload, and dns-prefetch/preconnect.', 'left', 'HTML5 MEDIA', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
    ],
    'PRACTICE',
    [
      prob('Zero-CLS Responsive Hero & Gallery', 'Implement AVIF/WebP <picture> gallery scoring 100 on Lighthouse CLS and Best Practices.', { difficulty: 'beginner' }),
      prob('Accessible Pricing Comparison Table', 'Build a semantic matrix table keyboard-navigable and readable in VoiceOver/NVDA.', { difficulty: 'beginner' }),
    ]
  ),
  tp(
    'CSS Transitions, Animations, Subgrid & Architecture',
    'Compositor-friendly animations (transform/opacity), CSS Subgrid, logical properties for RTL, aspect-ratio, and maintainable stylesheet architecture.',
    { difficulty: 'intermediate', hours: 3, badge: 'alternative' },
    'MODERN CSS',
    [
      st('CSS Subgrid & Complex Alignments', 'Aligning card headers, descriptions, and CTA buttons horizontally across sibling grid cards.', 'left', 'MODERN CSS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
      st('GPU-Friendly Transitions & @keyframes', 'Animating only transform/opacity/clip-path, honoring prefers-reduced-motion, and View Transitions API basics.', 'left', 'MODERN CSS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Logical Properties (margin-inline / padding-block)', 'Building RTL-ready layouts effortlessly using logical CSS properties and aspect-ratio boxes.', 'left', 'MODERN CSS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
      st('CSS Architecture & Performance Hygiene', 'Avoiding overly deep selectors, content-visibility: auto for long lists, and keeping critical CSS tiny.', 'left', 'MODERN CSS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
    ],
    'PRACTICE',
    [
      prob('Subgrid Card Deck with Aligned Footers', 'Build a 3-column feature card grid where varying title/body lengths still keep every button locked on the same row.', { difficulty: 'intermediate' }),
      prob('60fps Drawer & Accordion Animation', 'Animate smoothly using transform/opacity + reduced-motion fallback; verify zero layout thrashing in DevTools.', { difficulty: 'intermediate' }),
    ]
  ),
];

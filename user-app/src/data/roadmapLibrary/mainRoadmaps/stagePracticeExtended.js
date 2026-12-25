/**
 * Stage-level Practice Problem Banks — Part 3 (Go, C, C#, Architecture, Embedded, IoT,
 * Game Dev, AR/VR, Blockchain, PM, Technical Writing, and all 6 SAP tracks).
 */

import { prob, probTopic } from './helpers.js';

export const STAGE_PRACTICE_EXTENDED = {
  'lang-go': () => probTopic(
    'Go (Golang) Concurrency & Systems Practice Set',
    'Idiomatic Go drills emphasizing interfaces, errors, goroutines, channels, context cancellation, profiling, and net/http.',
    [
      prob('Worker Pool with Graceful Context Cancellation', 'Process 1,000 jobs across N workers using buffered channels, sync.WaitGroup, and ctx.Done() shutdown.', { difficulty: 'intermediate' }),
      prob('Fan-In / Fan-Out Pipeline & Rate Limiter', 'Merge multiple channel streams and throttle throughput with time.Ticker / x/time/rate.', { difficulty: 'intermediate' }),
      prob('Idiomatic Error Wrapping & Table-Driven Tests', 'Use errors.Is/As, %w wrapping, and subtests (t.Run) across edge cases with -race enabled.', { difficulty: 'beginner' }),
    ],
    [
      prob('Zero-Race Concurrent In-Memory Cache with TTL', 'Implement sharded RWMutex map with background cleanup goroutine that stops cleanly on Close().', { difficulty: 'advanced' }),
      prob('Profile & Fix Goroutine Leak + High Allocations', 'Capture pprof CPU/heap/goroutine profiles; eliminate unnecessary slice growth and leaked channels.', { difficulty: 'advanced' }),
      prob('Build a Minimal Reverse Proxy with Circuit Breaker', 'Use net/http/httputil, timeouts, retries on idempotent GETs, and graceful SIGTERM drain.', { difficulty: 'advanced' }),
    ]
  ),

  'lang-c': () => probTopic(
    'C Systems Programming Practice Set',
    'Low-level memory, pointer arithmetic, bitwise registers, POSIX I/O, Valgrind/ASan hygiene, and data structures in pure C11.',
    [
      prob('Implement Safe String & Dynamic Vector Helpers', 'Write bounds-checked my_strlcpy, growable byte buffer, and unit tests under -Wall -Wextra -Werror.', { difficulty: 'beginner' }),
      prob('Bitwise Register Manipulation Drill Pack', 'Set, clear, toggle, mask multi-bit fields, check endianness, and swap byte order cleanly.', { difficulty: 'beginner' }),
      prob('Custom Hash Table (Open Addressing / Chaining)', 'Implement insert/lookup/delete/resize with zero leaks confirmed under Valgrind / AddressSanitizer.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Fixed-Block Pool Allocator (Zero Heap Fragmentation)', 'Implement O(1) alloc/free over a static byte arena suitable for bare-metal firmware.', { difficulty: 'advanced' }),
      prob('Binary File Format Parser (CRC32 + Endian-Safe)', 'Parse a packed binary header safely without unaligned access UB or buffer over-reads.', { difficulty: 'advanced' }),
      prob('Fix 6 Memory & UB Bugs Using ASan / UBSan', 'Hunt stack overflow, double free, use-after-free, signed shift UB, and missing null terminator.', { difficulty: 'intermediate' }),
    ]
  ),

  'lang-csharp': () => probTopic(
    'C# & .NET Practice Problem Set',
    'Modern C# 12 / .NET 8 drills covering LINQ, async/await, dependency injection, records, Span<T>, and Minimal APIs.',
    [
      prob('LINQ Analytics Pipeline on Nested Orders', 'Use GroupBy, SelectMany, Aggregate, and Zip with deferred-execution pitfall checks.', { difficulty: 'beginner' }),
      prob('Async Parallel Fetcher with CancellationToken', 'Bound concurrency via SemaphoreSlim, apply Polly retry/timeout, and avoid sync-over-async deadlocks.', { difficulty: 'intermediate' }),
      prob('Clean Minimal API with Validation & ProblemDetails', 'Wire DI, Options pattern, EF Core SQLite/Postgres, and integration tests via WebApplicationFactory.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Zero-Allocation CSV Parser with Span<char>', 'Benchmark string.Split vs ReadOnlySpan<char> using BenchmarkDotNet measuring GC Gen0/Gen1 bytes.', { difficulty: 'advanced' }),
      prob('Fix Thread-Pool Starvation & EF Core N+1', 'Diagnose .Result blocking calls and lazy-loading query explosions using dotnet-trace.', { difficulty: 'advanced' }),
      prob('Event-Driven BackgroundService Worker', 'Process Channel<T> queued jobs with graceful HostApplicationLifetime shutdown.', { difficulty: 'intermediate' }),
    ]
  ),

  'computer-architecture': () => probTopic(
    'Computer Architecture & Performance Drills',
    'Assembly tracing, pipeline hazards, cache locality, branch prediction, SIMD, and Amdahl Law calculations.',
    [
      prob('Cache Line & Spatial Locality Benchmark', 'Compare row-major vs column-major 2D array sums and measure L1/L3 miss rates explaining the speedup.', { difficulty: 'intermediate' }),
      prob('Branch Prediction Mispredict Experiment', 'Sum conditional elements on sorted vs unsorted arrays; replace branch with branchless math.', { difficulty: 'intermediate' }),
      prob('Amdahl Law & Pipeline Speedup Problem Set', 'Calculate realistic speedup ceilings, CPI, stall cycles, and forwarding benefits.', { difficulty: 'beginner' }),
    ],
    [
      prob('Eliminate False Sharing Across Two CPU Cores', 'Benchmark adjacent struct counters updated by 2 threads, then align to 64-byte cache lines and re-measure.', { difficulty: 'advanced' }),
      prob('Trace Simple RISC-V / x86-64 Loop Assembly', 'Annotate registers, stack frame, calling convention, and identify compiler loop optimizations.', { difficulty: 'advanced' }),
      prob('Vectorize Dot Product Using SIMD Intrinsics', 'Compare scalar vs auto-vectorized vs AVX2/NEON SIMD throughput on 10M floats.', { difficulty: 'advanced' }),
    ]
  ),

  'embedded-systems': () => probTopic(
    'Embedded Systems & Firmware Lab Set',
    'GPIO, timers, PWM, ISR safety, UART/SPI/I2C drivers, DMA ring buffers, watchdog recovery, and logic analyzer debugging.',
    [
      prob('Non-Blocking Button Debounce & State Machine', 'Replace delay() loops with timer tick millis() state machine driving LED/buzzer patterns.', { difficulty: 'beginner' }),
      prob('Interrupt-Safe UART Ring Buffer', 'Push received bytes in ISR using `volatile` head index and drain cleanly in main/RTOS task.', { difficulty: 'intermediate' }),
      prob('Read I2C Sensor & Verify With Logic Analyzer', 'Implement register read/write, ACK/NACK timeout recovery, and decode waveform timing.', { difficulty: 'intermediate' }),
    ],
    [
      prob('FreeRTOS Multi-Task Sensor Logger', 'Coordinate ADC DMA task, filtering queue, SD/Flash writer task, and hardware watchdog cleanly.', { difficulty: 'advanced' }),
      prob('Optimize Battery Sleep Current (<50 uA Target)', 'Configure deep-sleep wake interrupts, disable unused peripherals, and estimate battery life budget.', { difficulty: 'advanced' }),
      prob('Debug HardFault / Stack Overflow on MCU', 'Decode stacked PC/LR registers, inspect linker map RAM usage, and add stack watermark checks.', { difficulty: 'advanced' }),
    ]
  ),

  iot: () => probTopic(
    'IoT Edge-to-Cloud Lab Challenges',
    'MQTT pub/sub, TLS provisioning, OTA firmware updates, time-series ingestion, offline buffering, and fleet security.',
    [
      prob('MQTT Telemetry Publisher with QoS & LWT', 'Publish JSON sensor payloads with Last Will & Testament offline alerts and exponential backoff reconnect.', { difficulty: 'beginner' }),
      prob('Store-and-Forward Ring Buffer for Flaky Wi-Fi', 'Buffer readings locally during network drops and flush cleanly in chronological order on reconnect.', { difficulty: 'intermediate' }),
      prob('Device Shadow / Desired vs Reported State Sync', 'Sync remote LED/relay setpoint changes safely even when the device was offline during the command.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Mutual-TLS Device Provisioning & Key Rotation', 'Replace hardcoded Wi-Fi/API keys with unique per-device X.509 certs and topic-scoped ACLs.', { difficulty: 'advanced' }),
      prob('Signed Dual-Bank OTA Update With Rollback', 'Verify firmware SHA-256 + signature, flash inactive slot, and auto-rollback if health check fails.', { difficulty: 'advanced' }),
      prob('Fleet Anomaly Alert Pipeline', 'Ingest 100 simulated devices into time-series DB and fire stuck-sensor & battery-drain alerts.', { difficulty: 'advanced' }),
    ]
  ),

  'game-development': () => probTopic(
    'Game Development Coding & Design Drills',
    'Game loops, input buffering, AI state machines, audio/juice, level feel, profiling, and complete mini-game builds.',
    [
      prob('Tight 2D Platformer Controller (Coyote + Jump Buffer)', 'Add coyote time, jump buffering, variable jump height, and crisp hitstop/screen-shake feel.', { difficulty: 'intermediate' }),
      prob('Finite State Machine Enemy AI (Patrol/Chase/Attack)', 'Build line-of-sight raycast, attack cooldowns, telegraphing animation, and knockback recovery.', { difficulty: 'intermediate' }),
      prob('Object Pool for Projectiles & Particles', 'Eliminate GC frame spikes during bullet-hell bursts by recycling pooled entities cleanly.', { difficulty: 'beginner' }),
    ],
    [
      prob('Save/Load Serialization with Version Migration', 'Persist inventory, world flags, and player transform safely with checksum and v1->v2 migration.', { difficulty: 'intermediate' }),
      prob('A* Grid/NavMesh Pathfinding With Dynamic Obstacles', 'Pathfind 50 agents smoothly avoiding walls and overlapping crowding using steering separation.', { difficulty: 'advanced' }),
      prob('Optimize Frame Time From 24ms -> <12ms', 'Profile CPU scripts, physics ticks, draw calls, and allocations; document before/after frame graphs.', { difficulty: 'advanced' }),
    ]
  ),

  'ar-vr': () => probTopic(
    'AR / VR & Spatial Computing Lab Set',
    '6-DoF interaction, comfort locomotion, spatial UI ergonomics, anchors, hand tracking, and locked 72–120fps tuning.',
    [
      prob('Comfortable XR Locomotion Rig', 'Implement teleport arc + smooth snap-turn + optional comfort vignette preventing motion sickness.', { difficulty: 'intermediate' }),
      prob('Direct Grab & Distance Ray Interactor', 'Pick up, rotate, throw physics objects with velocity averaging, snap sockets, and haptic pulses.', { difficulty: 'intermediate' }),
      prob('Readable Spatial UI Panel Audit', 'Size fonts/angular resolution for eye distance, avoid head-locked HUD fatigue, and test gaze/pinch targets.', { difficulty: 'beginner' }),
    ],
    [
      prob('Persistent AR Spatial Anchors & Occlusion', 'Place 3D furniture/annotations aligned to detected planes with environment occlusion and relocalization.', { difficulty: 'advanced' }),
      prob('Hit Locked 90fps Mobile XR Budget', 'Use single-pass instanced stereo, fixed foveated rendering, baked lighting, and GPU profiler trace.', { difficulty: 'advanced' }),
      prob('Hand-Tracking Gesture Interaction Demo', 'Support pinch-select, two-hand scale/rotate, and clean fallback messaging on low-confidence tracking.', { difficulty: 'advanced' }),
    ]
  ),

  blockchain: () => probTopic(
    'Blockchain & Smart Contract Lab Set',
    'Solidity, Foundry testing, ERC standards, gas optimization, wallet UX, indexing events, and security audits.',
    [
      prob('Build & Test ERC-20 Token + Vesting Vault', 'Write Foundry unit + fuzz tests covering cliffs, linear unlocks, revocations, and zero-address guards.', { difficulty: 'intermediate' }),
      prob('On-Chain Escrow / Milestone Payment Contract', 'Implement buyer/seller/arbiter states, checks-effects-interactions, PullPayment refunds, and timeouts.', { difficulty: 'intermediate' }),
      prob('Wallet Connect + SIWE Auth Flow', 'Sign-In With Ethereum, chain mismatch prompt, transaction pending/confirmed/reverted UX states.', { difficulty: 'beginner' }),
    ],
    [
      prob('Reentrancy & Access-Control Capture the Flag', 'Exploit and patch 4 vulnerable Solidity contracts in Foundry verifying invariant solvency.', { difficulty: 'advanced' }),
      prob('Gas-Optimize a Batch Mint / Transfer Contract', 'Pack storage slots, cache storage reads, use custom errors, and prove gas savings via forge snapshot.', { difficulty: 'advanced' }),
      prob('Reorg-Safe Event Indexer Pipeline', 'Index Transfer/Swap events with confirmation depth, checkpoint cursor, and PostgreSQL idempotent upserts.', { difficulty: 'advanced' }),
    ]
  ),

  'product-management': () => probTopic(
    'Product Management Case Study & Spec Set',
    'Real PM interview cases covering product sense, execution/metrics, prioritization, PRDs, launches, and root-cause analysis.',
    [
      prob('Write a Crisp 2-Page PRD for a New Feature', 'Include problem evidence, user personas, JTBD, v1 scope vs non-goals, flows, edge cases, and success metrics.', { difficulty: 'beginner' }),
      prob('Prioritize 12 Backlog Requests (RICE / Opportunity Tree)', 'Justify top 3 bets, defer 6, say no to 3, and document assumptions to validate quickly.', { difficulty: 'beginner' }),
      prob('Product Sense Case: Improve Onboarding Activation', 'Segment users, pick highest-leverage pain point, propose 3 solutions, define MVP & rollout plan.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Metric Drop Root-Cause Case (DAU Down 14%)', 'Structure investigation across instrumentation bug, seasonality, competitor, funnel step, platform, and release.', { difficulty: 'intermediate' }),
      prob('Draft a Go-To-Market & Launch Readiness Plan', 'Coordinate pricing, beta cohort, docs, support macros, feature flag ramp, and rollback criteria.', { difficulty: 'intermediate' }),
      prob('5 Customer Discovery Interviews & Synthesis', 'Write non-leading Mom-Test questions, avoid solution pitching, and cluster top 3 validated opportunities.', { difficulty: 'intermediate' }),
    ]
  ),

  'technical-writing': () => probTopic(
    'Technical Writing & Docs-as-Code Practice Set',
    'Diátaxis restructuring, API quickstarts, editing drills, OpenAPI specs, IA audits, and Docs-as-Code CI.',
    [
      prob('Write a 5-Minute Runnable Quickstart', 'Take a user from zero to first working API call with copy-paste commands, expected output, and troubleshooting.', { difficulty: 'beginner' }),
      prob('Edit a Wordy Spec Down by 40% (Active Voice)', 'Replace passive voice, jargon, and nested paragraphs with scannable steps, tables, and clear verbs.', { difficulty: 'beginner' }),
      prob('Reorganize Mixed Docs Into 4 Diátaxis Quadrants', 'Separate Tutorial, How-To Guide, Reference, and Explanation cleanly with cross-links.', { difficulty: 'intermediate' }),
    ],
    [
      prob('OpenAPI 3.1 Reference + Error Catalog Overhaul', 'Document auth, pagination, idempotency, rate limits, runnable curl/JS/Python samples, and error codes.', { difficulty: 'intermediate' }),
      prob('Set Up Docs-as-Code CI Pipeline', 'Wire Vale style linting, broken-link checks, spellcheck, and PR preview deployments on GitHub Actions.', { difficulty: 'intermediate' }),
      prob('Write a High-Stakes Migration / Breaking-Change Guide', 'Include impact checklist, before/after diffs, dual-version timeline, and rollback FAQ.', { difficulty: 'advanced' }),
    ]
  ),

  'sap-fundamentals': () => probTopic(
    'SAP S/4HANA Fundamentals Practice Set',
    'Organizational structure mapping, End-to-End business cycles (O2C, P2P, R2R), Fiori Launchpad, and Clean Core drills.',
    [
      prob('Map a Global Company Org Structure', 'Model Client, Company Code, Controlling Area, Plant, Storage Location, Sales Org, and Purchasing Org.', { difficulty: 'beginner' }),
      prob('Trace End-to-End P2P & O2C Document Flows', 'List every transaction/Fiori app, accounting entry (FI), and inventory movement across both cycles.', { difficulty: 'beginner' }),
    ],
    [
      prob('Classify Custom Requirements Under Clean Core', 'Sort 10 business gaps into Standard Config, Key-User Extensibility, Side-by-Side BTP, or On-Stack RAP.', { difficulty: 'intermediate' }),
      prob('Draft an Activate Fit-to-Standard Workshop Checklist', 'Prepare discovery questions, delta gaps, data migration scope, and role-authorization matrix.', { difficulty: 'intermediate' }),
    ]
  ),

  'sap-abap': () => probTopic(
    'SAP ABAP & RAP Development Practice Set',
    'Modern ABAP Cloud, CDS views, RAP business objects, EML, performance tuning, and ABAP Unit tests.',
    [
      prob('Build a CDS View Entity With Associations & Annotations', 'Join header/item tables, add calculated amounts, currency semantics, and expose UI annotations.', { difficulty: 'intermediate' }),
      prob('Refactor Legacy LOOP-SELECT Into Clean ABAP', 'Eliminate SELECT-inside-LOOP N+1 using JOINs, FOR ALL ENTRIES safely, VALUE/REDUCE, and sorted tables.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Ship a Managed Transactional RAP Service (Draft-Enabled)', 'Implement validations, determinations, custom action (Approve/Reject), EML calls, and OData V4 UI.', { difficulty: 'advanced' }),
      prob('Run ATC Clean-Core Audit & ABAP Unit Test Suite', 'Fix Tier-1 unreleased API warnings and isolate business logic via CDS Test Doubles.', { difficulty: 'advanced' }),
    ]
  ),

  'sap-fico': () => probTopic(
    'SAP FICO Configuration & Process Labs',
    'GL, AP/AR, Asset Accounting, Cost Centers, Automatic Payment Program, and Period-End Close drills.',
    [
      prob('Configure Chart of Accounts & Document Splitting', 'Set up GL accounts, posting periods, tolerance groups, field status variants, and segment reporting.', { difficulty: 'intermediate' }),
      prob('Execute Full AP Vendor Invoice & F110 Payment Run', 'Post PO-linked invoice (MIRO), verify 3-way match, clear via APP, and inspect bank sub-account entries.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Debug FI-MM / FI-SD Account Determination (OBYC/VKOA)', 'Resolve missing GL error during goods receipt and billing release using valuation classes & account keys.', { difficulty: 'advanced' }),
      prob('Run Month-End Close Checklist & Universal Journal Audit', 'Execute depreciation, FX valuation, cost-center assessment, and reconcile ACDOCA vs profitability.', { difficulty: 'advanced' }),
    ]
  ),

  'sap-mm': () => probTopic(
    'SAP MM Procurement & Inventory Labs',
    'Master data, PR/PO release strategies, GR/IR, 3-way match, subcontracting, and valuation drills.',
    [
      prob('Configure End-to-End Material + Vendor Master & PO', 'Create Business Partner vendor, material master views, Purchase Info Record, and Source List.', { difficulty: 'beginner' }),
      prob('Execute Full P2P With Partial Goods Receipt & Invoice', 'Process PR -> PO -> MIGO (101) -> MIRO, analyze price variance & GR/IR clearing account.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Set Up Multi-Level PO Release Strategy / Flexible Workflow', 'Route POs by value threshold, plant, and purchasing group; verify approval matrix.', { difficulty: 'intermediate' }),
      prob('Model Subcontracting & Consignment Scenarios', 'Trace component transfer (541), receipt (101/543), and consignment settlement (MRKO).', { difficulty: 'advanced' }),
    ]
  ),

  'sap-sd': () => probTopic(
    'SAP SD Order-to-Cash & Pricing Labs',
    'Sales org determination, pricing procedures, ATP, delivery/PGI, billing, credit management, and returns.',
    [
      prob('Run Full O2C Cycle (Inquiry -> SO -> Delivery -> Billing)', 'Trace document flow, schedule line ATP check, picking, PGI (601), invoice, and FI posting.', { difficulty: 'beginner' }),
      prob('Design a Custom Pricing Procedure (Condition Technique)', 'Configure condition tables, access sequences, discounts, surcharges, tax, and statistical freight.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Resolve Blocked Order (Credit Check / Incomplete Log)', 'Configure credit exposure rules, incompletion procedures, and item-category/schedule-line determination.', { difficulty: 'intermediate' }),
      prob('Execute Customer Return, Credit Memo & Third-Party Drop-Ship', 'Trace reverse logistics, stock quality inspection, and direct vendor-to-customer billing flow.', { difficulty: 'advanced' }),
    ]
  ),

  'sap-btp-fiori': () => probTopic(
    'SAP BTP, Fiori & CAP Full-Stack Labs',
    'CAP Node/Java services, CDS modeling, Fiori Elements, Destination/XSUAA security, and MTA cloud deployment.',
    [
      prob('Build a CAP OData V4 Service With Roles & Handlers', 'Define CDS entities, @requires/@restrict auth, custom before/on/after handlers, and CSV seed data.', { difficulty: 'intermediate' }),
      prob('Generate Fiori Elements List Report & Object Page', 'Bind CDS UI annotations for filters, line items, facets, value helps, and draft editing.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Consume Remote S/4HANA API via BTP Destination Service', 'Wire App Router, XSUAA JWT propagation, resilience retries, and mock-server local testing.', { difficulty: 'advanced' }),
      prob('Package & Deploy MTA With CI/CD Quality Checks', 'Configure mta.yaml, HANA Cloud HDI container binding, health checks, and least-privilege role collections.', { difficulty: 'advanced' }),
    ]
  ),
};

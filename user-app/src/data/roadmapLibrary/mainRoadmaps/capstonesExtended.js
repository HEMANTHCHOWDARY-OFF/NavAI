/**
 * Dedicated Final Stages (Practice Problems, Interview Drills & Portfolio Capstones)
 * for Main Technology Roadmaps 11-20.
 */

import { prob, probTopic } from './helpers.js';

export const MORE_CAPSTONE_TOPICS = {
  'main-frontend-developer': () => [
    probTopic(
      'Frontend Machine-Coding & JS Interview Gauntlet',
      'Timed 60-minute React/TypeScript/CSS machine-coding sprints and browser internals challenges.',
      [
        prob('UI Machine-Coding Pack (6 Classics)', 'Build Autocomplete Search, Accordion/Tabs, Star Rating, Toast Portal, File Tree Explorer, and Carousel with full keyboard navigation.', { difficulty: 'intermediate' }),
        prob('JS Polyfill & Async Interview Pack', 'Implement Promise.all/allSettled, deepEqual, debounce/throttle, curry, EventEmitter, and LRU cache without libraries.', { difficulty: 'intermediate' }),
        prob('CSS Layout & Responsive Fix Pack', 'Rebuild complex dashboard grids, sticky headers, subgrid pricing cards, and container-query cards with zero horizontal overflow at 320px.', { difficulty: 'beginner' }),
      ],
      [
        prob('Performance Rescue & Core Web Vitals Lab', 'Raise Lighthouse Perf 48 -> 95+, eliminate CLS, slash bundle size 40%, and reduce React re-renders via Profiler.', { difficulty: 'advanced' }),
        prob('Accessibility & Security Audit Sprint', 'Fix focus traps, ARIA misuse, contrast, XSS sinks (dangerouslySetInnerHTML), and write Playwright + axe-core gates.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'MACHINE CODING & JS', rightLabel: 'PERF, A11Y & SECURITY' }
    ),
    probTopic(
      'Frontend Developer Portfolio Capstone Projects',
      'Three visually polished, accessible, tested frontend engineering showcases.',
      [
        prob('Capstone 1: Accessible Design System & Component Library', '20+ React/TS/Tailwind components (Dialog, Combobox, Table, DatePicker, Tabs), Storybook docs, dark mode tokens, keyboard/a11y tests.', { difficulty: 'advanced', hours: 22 }),
        prob('Capstone 2: Analytics Dashboard With Virtualized Tables', 'Filterable URL-synced charts, 100k-row virtualized grid, optimistic edits, TanStack Query caching, and mobile-first responsive shell.', { difficulty: 'advanced', hours: 20 }),
      ],
      [
        prob('Capstone 3: Offline-First PWA Notes / Task Studio', 'IndexedDB persistence, Service Worker background sync, drag-and-drop columns, keyboard shortcuts, and 100 Lighthouse scores.', { difficulty: 'advanced', hours: 20 }),
        prob('Case Study & Live Demo Polish', 'Deploy previews, add visual regression checks, bundle report, and interactive demo GIFs in README.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'CAPSTONE PROJECTS 1-2', rightLabel: 'PWA & SHOWCASE' }
    ),
  ],

  'main-genai-llm-engineer': () => [
    probTopic(
      'Generative AI, RAG & Agent Interview Drills',
      'Applied LLM architecture, retrieval metrics, agent reliability, safety red-teaming, and latency/cost engineering drills.',
      [
        prob('RAG Retrieval & Evaluation Optimization Pack', 'Improve Recall@10 and nDCG@10 on a messy docs corpus from baseline naive chunking -> semantic + hybrid BM25/RRF + cross-encoder rerank.', { difficulty: 'intermediate' }),
        prob('LLM System Design Case Studies (4 Systems)', 'Design Enterprise Docs Copilot, Customer Support Agent, Code Review Assistant, and Structured Invoice Extraction Pipeline.', { difficulty: 'advanced' }),
      ],
      [
        prob('Inference Latency & Cost Reduction Challenge', 'Cut per-request cost 65% and p95 TTFT 50% using model routing, prefix caching, prompt compression, and quantized small models.', { difficulty: 'advanced' }),
        prob('Adversarial Red-Team & Prompt-Injection Audit', 'Break and patch indirect prompt injection, PII leaks, tool misuse loops, and ungrounded hallucinated citations.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'RAG & SYSTEM DESIGN', rightLabel: 'COST, LATENCY & SAFETY' }
    ),
    probTopic(
      'GenAI & LLM Engineer Portfolio Capstone Projects',
      'Production-grade AI engineering applications backed by automated evaluation harnesses.',
      [
        prob('Capstone 1: Enterprise Cited RAG + Golden Eval Platform', 'ACL-aware hybrid vector/BM25 retrieval, inline quote citations, refusal on low grounding, 50-case regression eval dashboard, cost/latency telemetry.', { difficulty: 'advanced', hours: 24 }),
        prob('Capstone 2: Multi-Step Tool-Calling Agent (MCP + Guardrails)', 'State-graph agent invoking sandboxed MCP tools, human-in-the-loop approval for writes, step replay traces, and retry limits.', { difficulty: 'advanced', hours: 22 }),
      ],
      [
        prob('Capstone 3: Fine-Tuned Small Model vs Frontier Benchmark', 'LoRA/QLoRA fine-tune a 3B–8B model on curated task data, serve with vLLM, compare accuracy/latency/cost against frontier API.', { difficulty: 'advanced', hours: 22 }),
        prob('AI Engineering Evaluation & Safety Memo', 'Document dataset provenance, failure modes, red-team findings, and monitoring thresholds.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'RAG & AGENT CAPSTONES', rightLabel: 'FINE-TUNE & SAFETY MEMO' }
    ),
  ],

  'main-data-analyst-bi': () => [
    probTopic(
      'Data Analyst & BI Case Study Interview Drills',
      'SQL coding screens, metric diagnostics, dashboard critique, stakeholder storytelling, and A/B test take-homes.',
      [
        prob('Business SQL Sprint (20 Queries)', 'Cohort retention, MoM/YoY growth, rolling 7/28-day actives, revenue attribution, Pareto 80/20, and funnel conversion.', { difficulty: 'intermediate' }),
        prob('Executive Dashboard Critique & Redesign', 'Fix 10 chart-junk anti-patterns (dual axes, pie overload, missing baselines, misleading truncation) with crisp visual hierarchy.', { difficulty: 'beginner' }),
      ],
      [
        prob('Live Ambiguous Case: Diagnose Churn Spike', 'Formulate MECE hypotheses, validate data quality first, segment by cohort/plan/geo, quantify dollar impact, recommend action.', { difficulty: 'intermediate' }),
        prob('dbt Modeling & Data Quality Take-Home', 'Transform raw messy SaaS exports into tested star-schema marts powering zero-discrepancy BI metrics.', { difficulty: 'intermediate' }),
      ],
      { leftLabel: 'SQL & VISUALIZATION', rightLabel: 'DIAGNOSTICS & DBT' }
    ),
    probTopic(
      'Data Analyst & BI Portfolio Capstone Projects',
      'Three business-impact portfolio projects combining SQL, Python, dbt, BI dashboards, and crisp executive storytelling.',
      [
        prob('Capstone 1: SaaS Growth, Churn & Cohort BI Suite', 'SQL/dbt semantic layer + interactive Power BI / Looker / Metabase dashboard covering MRR, NRR, activation funnel, and churn drivers.', { difficulty: 'intermediate', hours: 18 }),
        prob('Capstone 2: E-Commerce Supply Chain & Profitability Study', 'Clean multi-table dataset in Python/SQL, uncover shipping/discount margin leaks, build automated weekly executive brief.', { difficulty: 'intermediate', hours: 16 }),
      ],
      [
        prob('Capstone 3: Marketing Experimentation & Attribution Analysis', 'Run A/B significance checks, SRM detection, channel ROI comparison, and present 5-slide exec decision deck.', { difficulty: 'advanced', hours: 16 }),
        prob('Data Dictionary & Stakeholder Narrative Polish', 'Write clear metric definitions, caveats, reproducible SQL repo, and non-technical summary memo.', { difficulty: 'beginner', hours: 4 }),
      ],
      { leftLabel: 'BI & PROFITABILITY', rightLabel: 'EXPERIMENTATION & DOCS' }
    ),
  ],

  'main-platform-sre': () => [
    probTopic(
      'SRE & Platform Engineering Incident Drills',
      'Linux kernel debugging, Kubernetes failures, multi-burn-rate alerting, capacity modeling, and chaos GameDays.',
      [
        prob('Production Incident Simulation Pack (8 Outages)', 'Debug cascading retry storm, thundering herd, split-brain lease, DNS TTL black hole, cert expiry, OOMKill loop, inode full, and slow fsync.', { difficulty: 'advanced' }),
        prob('Go Reliability Tooling Coding Drills', 'Write concurrent health prober, token-bucket rate limiter, exponential-backoff client, and Prometheus metrics exporter with -race.', { difficulty: 'intermediate' }),
      ],
      [
        prob('SLO & Error Budget Architecture Review', 'Design multi-service composite SLOs, burn-rate alerts, load-shedding policies, and freeze/escalation governance.', { difficulty: 'advanced' }),
        prob('Capacity Planning & Tail-Latency Reduction', 'Model peak traffic headroom, eliminate noisy-neighbor p99 spikes, and rightsize K8s requests/limits/HPA.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'INCIDENTS & GO TOOLING', rightLabel: 'SLOS & CAPACITY' }
    ),
    probTopic(
      'Platform & SRE Portfolio Capstone Projects',
      'Internal Developer Platform, observability, and chaos-hardened Kubernetes reliability showcases.',
      [
        prob('Capstone 1: Golden-Path Internal Developer Platform (IDP)', 'Self-service app template scaffolding repo, CI, Helm chart, ArgoCD GitOps, preview env, and default SLO alerts in <5 minutes.', { difficulty: 'advanced', hours: 24 }),
        prob('Capstone 2: Full OpenTelemetry + Chaos Lab', 'Instrument microservices with OTel traces/metrics/logs, Grafana SLO dashboards, Litmus/Chaos Mesh fault injection, and GameDay report.', { difficulty: 'advanced', hours: 22 }),
      ],
      [
        prob('Capstone 3: Custom Go Kubernetes Operator / Controller', 'Watch a CRD, reconcile state idempotently with leader election, emit Events/status conditions, and test via envtest.', { difficulty: 'advanced', hours: 24 }),
        prob('Blameless Postmortem & Runbook Library', 'Publish structured incident playbooks, escalation paths, and tested DR restore timings.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'IDP & OBSERVABILITY', rightLabel: 'OPERATOR & RUNBOOKS' }
    ),
  ],

  'main-embedded-iot-engineer': () => [
    probTopic(
      'Embedded, Firmware & IoT Interview Drills',
      'Bitwise C, volatile/ISR traps, memory maps, DMA/buses, RTOS priority inversion, power budgets, and secure OTA.',
      [
        prob('Bare-Metal C & Bitwise Coding Pack (15 Drills)', 'Endian swaps, ring buffers, CRC-16, fixed-point math, register masks, state machines, and safe pointer alignment.', { difficulty: 'intermediate' }),
        prob('RTOS Debugging & Timing Analysis Pack', 'Diagnose priority inversion (fix via inheritance), ISR blocking calls, stack overflow, race conditions, and UART framing errors.', { difficulty: 'advanced' }),
      ],
      [
        prob('Low-Power Battery Life Calculation & Audit', 'Budget active/TX/RX/sleep current draws and optimize wake duty cycle to hit a 2-year coin-cell target.', { difficulty: 'intermediate' }),
        prob('IoT Security Threat Model & Provisioning Audit', 'Eliminate default credentials, plaintext MQTT, unsigned firmware, and open JTAG/SWD debug ports.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'C, RTOS & TIMING', rightLabel: 'POWER & SECURITY' }
    ),
    probTopic(
      'Embedded & IoT Portfolio Capstone Projects',
      'Hardware/firmware/cloud systems demonstrating real-time reliability and low-level engineering rigor.',
      [
        prob('Capstone 1: FreeRTOS Environmental Sensor Node + OTA', 'ESP32/STM32 reading I2C/SPI sensors over DMA, MQTT/mTLS cloud telemetry, offline flash buffering, watchdog, and dual-bank signed OTA.', { difficulty: 'advanced', hours: 24 }),
        prob('Capstone 2: Custom Bare-Metal Bootloader & Protocol Stack', 'Write UART/CAN framed bootloader validating CRC + ECDSA signature before jumping to application image with rollback.', { difficulty: 'advanced', hours: 24 }),
      ],
      [
        prob('Capstone 3: Linux Gateway + Fleet Monitoring Dashboard', 'Edge Raspberry Pi/Yocto gateway bridging BLE/LoRa sensors to cloud time-series DB with anomaly alerts and remote config.', { difficulty: 'advanced', hours: 20 }),
        prob('Schematics, Waveform Captures & Memory Map Docs', 'Include logic-analyzer screenshots, linker RAM/Flash budget table, and HIL automated test notes.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'SENSOR NODE & BOOTLOADER', rightLabel: 'EDGE GATEWAY & DOCS' }
    ),
  ],

  'main-game-developer': () => [
    probTopic(
      'Game Programming, Math & Graphics Drills',
      '3D vector/matrix/quaternion coding, shader craft, ECS/optimization, AI pathfinding, and physics stability.',
      [
        prob('Game Math & Physics Coding Pack', 'Dot/cross FOV checks, ray-AABB/sphere collision, quaternion slerp, damped spring camera, and fixed-timestep accumulator.', { difficulty: 'intermediate' }),
        prob('C++ / C# Performance & Allocation Audit', 'Eliminate per-frame GC spikes, cache misses, virtual-dispatch hot loops, and slow broadphase checks.', { difficulty: 'advanced' }),
      ],
      [
        prob('Shader & Rendering Challenge Pack', 'Author toon/cel, dissolve, water, and outline shaders; cut draw calls & overdraw in RenderDoc.', { difficulty: 'advanced' }),
        prob('Gameplay Feel & Accessibility Critique', 'Tune input buffering, coyote time, hitstop, rebindable controls, colorblind palettes, and subtitle legibility.', { difficulty: 'intermediate' }),
      ],
      { leftLabel: 'MATH, PHYSICS & PERF', rightLabel: 'SHADERS & GAME FEEL' }
    ),
    probTopic(
      'Game Developer Portfolio Capstone Projects',
      'Shippable playable vertical slices proving gameplay polish, technical depth, and performance discipline.',
      [
        prob('Capstone 1: Polished 2D Action / Platformer Vertical Slice', 'Custom responsive controller, FSM/BT enemies, boss fight, audio/VFX juice, save system, menus, and 60fps playable Web/Desktop build.', { difficulty: 'advanced', hours: 26 }),
        prob('Capstone 2: 3D Prototype With Custom Shaders & AI', 'Unity/Unreal/Godot 3D scene with PBR lighting, custom dissolve/water shaders, NavMesh AI, spatial optimization, and RenderDoc breakdown.', { difficulty: 'advanced', hours: 26 }),
      ],
      [
        prob('Capstone 3: Multiplayer Arena or XR Interaction Demo', 'Authoritative server with client prediction/reconciliation (or OpenXR hand-tracked puzzle room at locked 90fps).', { difficulty: 'advanced', hours: 26 }),
        prob('Shippable Trailer, Devlog & Profiler Write-Up', 'Publish 60s gameplay clip, itch.io/Steam-style build, and technical postmortem on toughest bug fixed.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: '2D & 3D VERTICAL SLICES', rightLabel: 'MULTIPLAYER/XR & SHIP' }
    ),
  ],

  'main-product-management': () => [
    probTopic(
      'PM Case Study, Metrics & Strategy Interview Pack',
      'Structured mock prompts spanning Product Sense, Analytical/Execution, Technical PM, and AI Product Design.',
      [
        prob('Product Sense Prompt Bank (10 Cases)', 'Design products for commuting, elderly care, developer productivity, local events, and education with crisp segmentation & MVP scoping.', { difficulty: 'intermediate' }),
        prob('Execution & Metrics Root-Cause Bank (10 Cases)', 'Investigate conversion drops, cannibalization, creator-vs-consumer tradeoffs, and define North Star + guardrail metrics.', { difficulty: 'intermediate' }),
      ],
      [
        prob('Technical PM API & System Tradeoff Drill', 'Partner with engineering on latency vs consistency, build vs buy, webhook contracts, rollout flags, and tech-debt allocation.', { difficulty: 'intermediate' }),
        prob('AI Product Eval & Pricing Case', 'Scope a B2B AI workflow with accuracy thresholds, human-review UX, token COGS margins, and enterprise data privacy.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'PRODUCT SENSE & METRICS', rightLabel: 'TECH & AI PM CASES' }
    ),
    probTopic(
      'Product Management Portfolio Capstones',
      'Four hiring-manager-ready product artifacts showing discovery, analytical rigor, technical fluency, and outcome thinking.',
      [
        prob('Capstone 1: End-to-End Product Teardown & Redesign Spec', 'Audit a real product activation funnel, interview 5 users, map opportunity tree, wireframe solution, write PRD + rollout plan.', { difficulty: 'intermediate', hours: 16 }),
        prob('Capstone 2: 0-to-1 AI Feature PRD + Golden Eval Rubric', 'Problem evidence, UX trust/fallback states, 25 eval cases, cost/margin spreadsheet, GTM & risk register.', { difficulty: 'advanced', hours: 16 }),
      ],
      [
        prob('Capstone 3: SQL Cohort & Experimentation Case Memo', 'Query raw dataset to isolate retention opportunity, design A/B test, write exec ship/hold recommendation memo.', { difficulty: 'intermediate', hours: 14 }),
        prob('Capstone 4: Quarterly Outcome Roadmap & Stakeholder Deck', 'Now/Next/Later roadmap with explicit non-goals, KPI tree, resourcing tradeoffs, and narrative memo.', { difficulty: 'intermediate', hours: 10 }),
      ],
      { leftLabel: 'TEARDOWN & AI PRD', rightLabel: 'ANALYTICS & ROADMAP' }
    ),
  ],

  'main-ui-ux-design-engineer': () => [
    probTopic(
      'Design Engineering & Systems Interview Drills',
      'UX critique, accessibility engineering, responsive prototyping, and turning Figma tokens straight into production code.',
      [
        prob('Figma-to-Code Pixel & Token Fidelity Sprint', 'Implement a complex responsive view using semantic CSS tokens, Subgrid, container queries, and zero hardcoded hex values.', { difficulty: 'intermediate' }),
        prob('Micro-Interaction & Motion Engineering Drill', 'Craft compositor-friendly transitions, focus-ring polish, loading skeletons, and full prefers-reduced-motion support.', { difficulty: 'intermediate' }),
      ],
      [
        prob('WCAG 2.2 AA Full Audit & Remediation', 'Test keyboard nav, VoiceOver/NVDA announcements, AX zoom, contrast, and target sizes; ship zero axe-core errors.', { difficulty: 'intermediate' }),
        prob('Cross-Functional Critique & Handoff Simulation', 'Defend component API props, edge-case states (overflow, i18n, empty, error), and trade-offs with engineering leads.', { difficulty: 'intermediate' }),
      ],
      { leftLabel: 'TOKENS & INTERACTIONS', rightLabel: 'A11Y & CRITIQUE' }
    ),
    probTopic(
      'UI/UX & Design Engineer Portfolio Capstones',
      'Hybrid design + live-code case studies proving both visual taste and engineering craft.',
      [
        prob('Capstone 1: End-to-End Product Redesign Case Study', 'Research insights, flows, low-to-high-fi Figma prototypes, 5 usability tests, before/after metrics, and live coded hero flow.', { difficulty: 'advanced', hours: 22 }),
        prob('Capstone 2: Coded Multi-Brand Design System', 'Tokens pipeline (Style Dictionary/CSS vars), 20+ accessible React/TS components, light/dark/high-contrast themes, and usage docs.', { difficulty: 'advanced', hours: 24 }),
      ],
      [
        prob('Capstone 3: Interactive Prototype & Accessibility Showcase', 'Build a responsive complex workflow (e.g., command palette, scheduling grid, visual editor) with buttery keyboard & screen-reader UX.', { difficulty: 'advanced', hours: 20 }),
        prob('Portfolio Storytelling & Live Links Polish', 'Pair problem-process-impact narrative with embedded live sandboxes and measurable usability gains.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'REDESIGN & DESIGN SYSTEM', rightLabel: 'INTERACTIVE & PORTFOLIO' }
    ),
  ],

  'main-blockchain-web3': () => [
    probTopic(
      'Smart Contract Security, Audit & Web3 Drills',
      'Hands-on Foundry CTF challenges, gas optimization sprints, cryptography implementations, and protocol design interviews.',
      [
        prob('Solidity Security CTF Pack (8 Vulnerabilities)', 'Exploit and fix reentrancy, integer rounding, tx.origin, delegatecall storage clash, unchecked return, signature replay, flash-loan oracle, and griefing DoS.', { difficulty: 'advanced' }),
        prob('Gas Golf & Storage Packing Challenge', 'Cut deployment & runtime gas >30% using slot packing, calldata, custom errors, and unchecked loop counters verified via forge snapshot.', { difficulty: 'intermediate' }),
      ],
      [
        prob('Foundry Stateful Invariant Fuzzing Lab', 'Write handler-based invariants proving conservation of funds, solvency, and monotonicity across 100k+ randomized calls.', { difficulty: 'advanced' }),
        prob('Protocol System Design Review', 'Design a cross-chain bridge / DEX / lending market explaining trust assumptions, MEV, upgradability timelocks, and emergency pause.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'CTF & GAS OPTIMIZATION', rightLabel: 'FUZZING & ARCHITECTURE' }
    ),
    probTopic(
      'Blockchain & Web3 Portfolio Capstone Projects',
      'Audited-quality contracts, full-stack dApps, and indexing infrastructure showcasing engineering discipline.',
      [
        prob('Capstone 1: Constant-Product AMM or Lending Vault + Fuzz Suite', 'Solidity + Foundry + 100% branch & invariant tests + Slither clean pass + gas report + threat model doc.', { difficulty: 'advanced', hours: 24 }),
        prob('Capstone 2: Full-Stack dApp (SIWE + Wallet UX + Indexer)', 'ERC-721/20 marketplace or escrow with TypeScript frontend, clear tx lifecycle UX, reorg-safe event indexer, and Postgres API.', { difficulty: 'advanced', hours: 24 }),
      ],
      [
        prob('Capstone 3: Mock Security Audit Report & PoC Repo', 'Audit a real open-source protocol on a local fork, write Foundry PoCs for findings, classify severities, and propose patches.', { difficulty: 'advanced', hours: 18 }),
        prob('ZK / Merkle Mini-App Showcase', 'Build privacy-preserving allowlist/membership proof (Circom/Noir or Merkle tree) verified on testnet.', { difficulty: 'advanced', hours: 16 }),
      ],
      { leftLabel: 'PROTOCOL & DAPP', rightLabel: 'AUDIT & ZK CAPSTONE' }
    ),
  ],

  'main-sap-enterprise': () => [
    probTopic(
      'SAP Functional, ABAP Cloud & BTP Interview Drills',
      'End-to-end ERP scenario walkthroughs, Clean Core extensibility reviews, RAP debugging, and FI/MM/SD integration cases.',
      [
        prob('End-to-End Integration Case Pack (P2P / O2C / R2R)', 'Trace every business step, master data dependency, FI journal entry, and failure point (OBYC, VKOA, GR/IR, credit block).', { difficulty: 'intermediate' }),
        prob('Clean Core Extensibility Decision Matrix', 'Architect 10 real client customizations across Standard Config, Key-User, On-Stack RAP (Tier 1), and Side-by-Side BTP.', { difficulty: 'intermediate' }),
      ],
      [
        prob('ABAP Cloud / RAP Performance & ATC Audit', 'Eliminate nested SELECTs, rewrite using CDS view entities + EML, clear ATC Cloud Readiness findings, and add CDS Test Doubles.', { difficulty: 'advanced' }),
        prob('Cutover, Data Migration & Authorization Design', 'Draft Migration Cockpit load sequence, reconciliation checklist, and least-privilege Fiori/BTP role collection matrix.', { difficulty: 'advanced' }),
      ],
      { leftLabel: 'PROCESS & CLEAN CORE', rightLabel: 'RAP, ATC & CUTOVER' }
    ),
    probTopic(
      'SAP S/4HANA & BTP Portfolio Capstone Projects',
      'Enterprise-grade functional + full-stack SAP capstones ready for consulting & development roles.',
      [
        prob('Capstone 1: End-to-End RAP Transactional Fiori App', 'Draft-enabled business object with CDS views, behavior validations/determinations, custom actions, OData V4 UI, ABAP Unit tests, and Clean Core compliance.', { difficulty: 'advanced', hours: 22 }),
        prob('Capstone 2: Side-by-Side SAP BTP CAP Extension App', 'CAP service + HANA Cloud + Fiori Elements UI + XSUAA roles + Destination integration consuming mock S/4HANA APIs via MTA CI/CD.', { difficulty: 'advanced', hours: 22 }),
      ],
      [
        prob('Capstone 3: Complete Mini-Enterprise Implementation Blueprint', 'Design Org Structure, Chart of Accounts, P2P/O2C process maps, FICO/MM/SD integration matrix, pricing procedure, and UAT test scripts.', { difficulty: 'advanced', hours: 20 }),
        prob('Solution Architect Documentation Package', 'Deliver fit-to-standard gap log, integration sequence diagram, security roles sheet, and cutover runbook.', { difficulty: 'intermediate', hours: 4 }),
      ],
      { leftLabel: 'RAP & BTP CAPSTONES', rightLabel: 'ERP BLUEPRINT & DOCS' }
    ),
  ],
};

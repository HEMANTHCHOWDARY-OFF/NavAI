/**
 * Supplemental deep-dive topics for Main Roadmaps 11-20 where specialized
 * career paths benefit from focused production engineering depth.
 */

import { tp, st } from '../helpers.js';
import { prob } from './helpers.js';

export const GENAI_AGENTS_EXTRA_TOPICS = [
  tp(
    'Vector Databases & Hybrid Retrieval at Scale',
    'ANN indexing (HNSW, IVF-PQ), metadata pre-filtering, BM25 + dense fusion (RRF), multi-tenant namespaces, and chunking strategy benchmarks.',
    { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
    'RETRIEVAL INFRA',
    [
      st('ANN Algorithms (HNSW vs IVF vs Flat)', 'Recall/latency/RAM tradeoffs, efConstruction/efSearch tuning, and quantization (SQ8/BQ).', 'left', 'RETRIEVAL INFRA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Hybrid Search & Reciprocal Rank Fusion (RRF)', 'Combining sparse BM25 lexical matching with dense semantic embeddings plus cross-encoder reranking.', 'left', 'RETRIEVAL INFRA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Chunking, Parent-Child & Metadata Filtering', 'Semantic/structure-aware splitting, ACL permission pre-filtering, and incremental re-indexing on doc updates.', 'left', 'RETRIEVAL INFRA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Benchmark Recall@10 vs Latency on 100k Chunks', 'Compare pgvector HNSW vs Qdrant/OpenSearch hybrid RRF under tenant metadata filters.', { difficulty: 'intermediate' }),
      prob('Build ACL-Aware Incremental Doc Indexer', 'Sync added, updated, and deleted documents idempotently without leaking restricted tenant chunks.', { difficulty: 'advanced' }),
    ]
  ),
  tp(
    'Production Agent Architectures & Tool Protocols (MCP)',
    'Single-agent ReAct loops, DAG/state-graph workflows, MCP tool servers, memory layers, bounded execution, and human-in-the-loop checkpoints.',
    { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
    'AGENT SYSTEMS',
    [
      st('Workflows vs Autonomous Agents', 'Choosing deterministic routing/chaining/parallelization over open-ended loops whenever possible.', 'left', 'AGENT SYSTEMS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Tool Design & MCP (Model Context Protocol)', 'Unambiguous JSON schemas, actionable error messages, idempotent write tools, and sandboxed execution.', 'left', 'AGENT SYSTEMS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Short-Term, Long-Term & Episodic Memory', 'Context compaction, rolling summaries, structured user profiles, and avoiding stale memory poisoning.', 'left', 'AGENT SYSTEMS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
      st('Observability, Replay & Checkpointing', 'Tracing every prompt/tool/latency/token step, deterministic replay, and pausing for human approval.', 'left', 'AGENT SYSTEMS', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Build a State-Graph Research & Citation Agent', 'Enforce max-steps, tool schema validation, source verification, and structured trace logging.', { difficulty: 'advanced' }),
      prob('Create a Read-Only MCP Tool Server', 'Expose safe SQL/docs lookup tools with row limits, timeouts, and strict input allowlists.', { difficulty: 'intermediate' }),
    ]
  ),
  tp(
    'LLM Inference Optimization, Quantization & Serving',
    'KV cache mechanics, TTFT vs TPOT latency metrics, continuous batching (vLLM/TGI), speculative decoding, GPTQ/AWQ/FP8 quantization, and caching.',
    { difficulty: 'advanced', hours: 3.5, badge: 'alternative' },
    'INFERENCE OPS',
    [
      st('Prefill vs Decode & Latency Metrics', 'Understanding TTFT (time to first token), TPOT/ITL, compute-bound prefill vs memory-bandwidth-bound decode.', 'left', 'INFERENCE OPS', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
      st('PagedAttention, Continuous Batching & KV Cache', 'How vLLM/SGLang maximize GPU utilization and reuse shared system-prompt prefixes.', 'left', 'INFERENCE OPS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
      st('Quantization & Model Routing (Small + Large)', 'AWQ/GPTQ/GGUF/FP8 tradeoffs, semantic/exact caching, and routing easy queries to fast small models.', 'left', 'INFERENCE OPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Benchmark vLLM Throughput vs OpenAI-Compat API', 'Measure TTFT, tokens/sec, and GPU VRAM across batch sizes 1..32 with FP16 vs AWQ INT4.', { difficulty: 'advanced' }),
      prob('Implement Tiered Model Router & Cost Cap', 'Route classification/simple Q&A to a small model and escalate hard queries while enforcing per-user budgets.', { difficulty: 'intermediate' }),
    ]
  ),
  tp(
    'AI Safety, Red-Teaming & Guardrails Engineering',
    'Prompt injection, jailbreaks, PII redaction, output schema/policy verification, hallucination detection, and continuous adversarial eval suites.',
    { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
    'AI SAFETY',
    [
      st('Direct & Indirect Prompt Injection Defenses', 'Separating untrusted tool/RAG context from instructions, least-privilege tool tokens, and egress restrictions.', 'left', 'AI SAFETY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('PII Detection, DLP & Audit Logging', 'Masking emails/keys/SSNs before model calls, zero-data-retention vendor settings, and compliance trails.', 'left', 'AI SAFETY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
      st('Groundedness & Policy Guardrails', 'Fast classifier/LLM-as-judge checks, deterministic regex/schema validation, and graceful refusal UX.', 'left', 'AI SAFETY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Red-Team Your Own RAG Bot (15 Attack Cases)', 'Test hidden instructions in PDFs, role-play jailbreaks, data exfil via markdown images, and patch every hole.', { difficulty: 'advanced' }),
      prob('Wire PII Scrubber + Output Policy Gate', 'Redact secrets before inference and block unauthorized SQL/shell commands before tool execution.', { difficulty: 'intermediate' }),
    ]
  ),
];

export const DATA_STORYTELLING_PM_EXTRA_TOPICS = [
  tp(
    'Experimentation Velocity, Growth Loops & Monetization',
    'North-star metric trees, acquisition/activation/retention loops, pricing & packaging models, and avoiding vanity metrics.',
    { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
    'GROWTH & PRICING',
    [
      st('Metric Trees & Leading vs Lagging Indicators', 'Decomposing revenue into activation, retention, expansion, and controllable weekly input metrics.', 'left', 'GROWTH & PRICING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
      st('Growth Loops & Activation Diagnostics', 'Viral, content, and paid loops; finding the exact "aha" milestone correlating with Day-30 retention.', 'left', 'GROWTH & PRICING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('SaaS Pricing, Packaging & Unit Economics', 'Seat vs usage vs tiered pricing, gross margin, CAC payback, LTV:CAC, and NRR.', 'left', 'GROWTH & PRICING', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
    ],
    'PRACTICE',
    [
      prob('Build a SaaS Metric Tree & Pricing Teardown', 'Map North Star + 6 input metrics and propose a packaging change with clear hypothesis & guardrail metrics.', { difficulty: 'intermediate' }),
      prob('Write an Experiment Brief & Rollout Decision', 'Define primary metric, guardrails, MDE, sample size, and ship/iterate/kill thresholds.', { difficulty: 'intermediate' }),
    ]
  ),
  tp(
    'Executive Strategy, Stakeholder Alignment & Roadmapping',
    'Outcome-based Now/Next/Later roadmaps, managing upward & cross-functionally, saying no with evidence, and running crisp reviews.',
    { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
    'LEADERSHIP',
    [
      st('Outcome-Based vs Feature-Factory Roadmaps', 'Framing quarters around customer problems and target KPIs rather than rigid output dates.', 'left', 'LEADERSHIP', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
      st('Working With Sales, Legal, Design & Engineering', 'Resolving competing priorities transparently via written trade-offs and clear DRI ownership.', 'left', 'LEADERSHIP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Crisp Product Strategy Memos (6-Pager / RFC)', 'Diagnosing competitive moat, target segment, explicit non-goals, and sequencing bets.', 'left', 'LEADERSHIP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Draft a 2-Page Product Strategy & Non-Goals Memo', 'Pitch a 6-month direction including explicit items you are choosing NOT to build and why.', { difficulty: 'intermediate' }),
      prob('Handle a Conflicting Executive + Customer Escalation', 'Roleplay balancing an enterprise custom request against core roadmap health with quantified tradeoffs.', { difficulty: 'intermediate' }),
    ]
  ),
  tp(
    'AI Product Management & Evaluation Governance',
    'Designing probabilistic UX, confidence/citation patterns, human feedback loops, golden eval datasets, and AI latency/margin economics.',
    { difficulty: 'intermediate', hours: 3, badge: 'alternative' },
    'AI PRODUCT',
    [
      st('When AI Fits (vs Deterministic Software)', 'Evaluating error tolerance, latency budget, data availability, and trust UX before picking an LLM.', 'left', 'AI PRODUCT', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
      st('Eval-Driven Product Specs & Failure UX', 'Writing acceptance criteria as golden test sets, citation affordances, undo/edit flows, and fallbacks.', 'left', 'AI PRODUCT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('AI Cost, Privacy & Governance Guardrails', 'Token unit economics per user, data retention contracts, model deprecation plans, and bias checks.', 'left', 'AI PRODUCT', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
    ],
    'PRACTICE',
    [
      prob('Write an AI Feature PRD with Golden Eval Rubric', 'Spec a copilot/assistant including latency target, fallback path, 25 eval cases, and cost-per-task cap.', { difficulty: 'intermediate' }),
      prob('Design Trust & Recovery UX for Hallucinations', 'Wire inline citations, confidence framing, thumbs feedback, and 1-click manual override.', { difficulty: 'beginner' }),
    ]
  ),
];

export const CRYPTOGRAPHY_WEB3_EXTRA_TOPICS = [
  tp(
    'Applied Cryptography, Signatures & Zero-Knowledge Basics',
    'SHA-256/Keccak, Merkle trees/proofs, ECDSA/secp256k1, Ed25519, HD wallets (BIP-39/32), and conceptual ZK-SNARK/STARK circuits.',
    { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
    'CRYPTOGRAPHY',
    [
      st('Merkle Trees, Inclusion Proofs & Sparse Trees', 'Verifying membership in O(log n) hashes for airdrops, state roots, and rollups.', 'left', 'CRYPTOGRAPHY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Public-Key Signatures & EIP-712 Typed Data', 'ECDSA recovery (ecrecover), malleability checks, replay protection via nonce + chainId, and readable signing.', 'left', 'CRYPTOGRAPHY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Zero-Knowledge Proof Intuition (Circom / Noir)', 'Commitments, arithmetic circuits, trusted setup vs STARKs, and privacy/scaling rollup use cases.', 'left', 'CRYPTOGRAPHY', { difficulty: 'advanced', hours: 0.75, badge: 'learn_anytime' }),
    ],
    'PRACTICE',
    [
      prob('Build a Merkle Allowlist Verifier (JS + Solidity)', 'Generate proofs off-chain and verify leaf membership on-chain with gas benchmarks.', { difficulty: 'intermediate' }),
      prob('Implement EIP-712 Permit Signature Flow', 'Verify domain separator, deadline, nonce increment, and reject replayed/cross-chain signatures.', { difficulty: 'advanced' }),
    ]
  ),
  tp(
    'DeFi Protocol Mechanics (AMMs, Lending & Oracles)',
    'Constant-product x*y=k AMMs, concentrated liquidity, lending health factors/liquidations, stablecoins, MEV, and oracle manipulation risks.',
    { difficulty: 'advanced', hours: 3.5, badge: 'alternative' },
    'DEFI MECHANICS',
    [
      st('AMMs, Slippage & Impermanent Loss', 'Pricing curves, fee accrual, minAmountOut protection, and concentrated liquidity tick math.', 'left', 'DEFI MECHANICS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Oracles, Flash Loans & MEV Risks', 'Why spot-price pool reads are fatal; TWAP/Chainlink freshness checks, sandwiching, and atomic flash loans.', 'left', 'DEFI MECHANICS', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
      st('Lending Markets & Share Inflation Defense', 'Collateralization ratios, liquidations, ERC-4626 vault rounding, and virtual share inflation mitigations.', 'left', 'DEFI MECHANICS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
    ],
    'PRACTICE',
    [
      prob('Build & Fuzz a Mini Constant-Product AMM', 'Implement add/remove liquidity and swap with strict slippage, fee math, and invariant k_after >= k_before.', { difficulty: 'advanced' }),
      prob('Simulate & Patch an Oracle Spot-Price Exploit', 'Demonstrate flash-loan manipulation on a local Foundry fork and fix via stale-checked TWAP/feed.', { difficulty: 'advanced' }),
    ]
  ),
  tp(
    'Smart Contract Auditing & Invariant Fuzzing',
    'Threat modeling contracts, Slither/Aderyn static analysis, Foundry fuzz/invariant tests, formal thinking, and writing audit reports.',
    { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
    'CONTRACT AUDITS',
    [
      st('Critical Bug Classes Checklist', 'Reentrancy, access control, precision/rounding, unchecked return values, DoS loops, and upgrade storage collisions.', 'left', 'CONTRACT AUDITS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Foundry Property-Based & Invariant Testing', 'Writing stateful fuzz handlers verifying solvency, conservation of funds, and monotonicity.', 'left', 'CONTRACT AUDITS', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
      st('Static Analysis & Fork Testing', 'Running Slither, gas snapshots, and mainnet-fork integration tests safely before deployment.', 'left', 'CONTRACT AUDITS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Write Stateful Invariant Tests for an ERC-4626 Vault', 'Assert totalAssets and rounding always favor the protocol across 100k random deposit/redeem calls.', { difficulty: 'advanced' }),
      prob('Audit a Vulnerable Escrow Contract', 'Identify 4+ planted bugs, write Foundry PoC exploits, patch cleanly, and deliver a severity report.', { difficulty: 'advanced' }),
    ]
  ),
];

export const GRAPHICS_MATH_EXTRA_TOPICS = [
  tp(
    '3D Game Math (Vectors, Matrices & Quaternions)',
    'Dot/cross products, coordinate spaces, TRS transformation matrices, gimbal lock & quaternions, ray-plane/sphere math, and interpolation.',
    { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
    '3D MATH',
    [
      st('Vectors, Dot/Cross Products & Projections', 'FOV cones, surface normals, reflection vectors, and perpendicular basis construction.', 'left', '3D MATH', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
      st('Transform Matrices & Coordinate Spaces', 'Local -> World -> View -> Clip -> NDC -> Screen space transformations and matrix multiplication order.', 'left', '3D MATH', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Quaternions, Slerp & Bezier Curves', 'Eliminating gimbal lock, smooth camera orientation, and easing/spline curves.', 'left', '3D MATH', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Build a Vector/FOV/LookAt Utility Library', 'Implement dot, cross, normalize, angle check, and ray-sphere intersection with unit tests.', { difficulty: 'intermediate' }),
      prob('Smooth Quaternion Turret / Camera Tracker', 'Track moving targets with angular velocity caps and zero gimbal lock flip.', { difficulty: 'intermediate' }),
    ]
  ),
  tp(
    'Real-Time Rendering Pipeline, Shaders & PBR',
    'Vertex/fragment shaders (HLSL/GLSL), rasterization, depth/stencil buffers, PBR lighting, draw-call batching, culling, and GPU profiling.',
    { difficulty: 'intermediate', hours: 4, badge: 'alternative' },
    'GRAPHICS & SHADERS',
    [
      st('Programmable Pipeline & Fragment Shaders', 'UV mapping, normal maps, Phong/Blinn-Phong, Fresnel rim lighting, and post-processing passes.', 'left', 'GRAPHICS & SHADERS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('PBR Materials, Shadows & Lighting', 'Albedo/metallic/roughness workflows, shadow maps & cascades, baked GI vs dynamic lighting.', 'left', 'GRAPHICS & SHADERS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
      st('GPU Bottlenecks (Draw Calls, Overdraw & Culling)', 'Frustum/occlusion culling, instancing, LOD chains, texture atlases, and RenderDoc frame captures.', 'left', 'GRAPHICS & SHADERS', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
    ],
    'PRACTICE',
    [
      prob('Write Custom Dissolve & Water Ripple Shaders', 'Expose noise threshold, edge glow, and Fresnel parameters running smoothly at 60+ fps.', { difficulty: 'intermediate' }),
      prob('Capture & Optimize a Slow Frame in RenderDoc', 'Cut draw calls and transparent overdraw in half using batching, instancing, and LODs.', { difficulty: 'advanced' }),
    ]
  ),
  tp(
    'Game Physics, Spatial Partitioning & Multiplayer Netcode',
    'Fixed-timestep simulation, AABB/BVH/quadtree collision broadphase, ECS cache locality, client prediction, reconciliation & lag compensation.',
    { difficulty: 'advanced', hours: 3.5, badge: 'alternative' },
    'PHYSICS & NETCODE',
    [
      st('Fixed Timestep & Broadphase Collision', 'Decoupling physics tick from render FPS, accumulator interpolation, quadtrees/octrees/spatial hashes.', 'left', 'PHYSICS & NETCODE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
      st('Entity Component System (ECS) & Data Locality', 'Struct-of-arrays cache efficiency vs deep OOP GameObject inheritance trees.', 'left', 'PHYSICS & NETCODE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
      st('Authoritative Server & Client Prediction', 'State snapshots, delta compression, input replay reconciliation, and entity interpolation.', 'left', 'PHYSICS & NETCODE', { difficulty: 'advanced', hours: 0.75, badge: 'learn_anytime' }),
    ],
    'PRACTICE',
    [
      prob('2D Spatial Hash Broadphase Benchmark', 'Collide 5,000 moving circles comparing O(n^2) vs spatial hash keeping tick under 4ms.', { difficulty: 'intermediate' }),
      prob('Prototype Authoritative Movement Over 150ms Simulated Lag', 'Implement client-side prediction + server reconciliation eliminating rubber-banding jitter.', { difficulty: 'advanced' }),
    ]
  ),
];

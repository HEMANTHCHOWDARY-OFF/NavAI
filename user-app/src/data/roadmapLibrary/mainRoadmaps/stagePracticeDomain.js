/**
 * Stage-level Practice Problem Banks — Part 2 (Data/AI, Infrastructure, Cloud, Security, Design & QA)
 * Every entry returns a `probTopic` appended cleanly to the end of the matching Stage.
 */

import { prob, probTopic } from './helpers.js';

export const STAGE_PRACTICE_DOMAIN = {
  'discrete-maths': () => probTopic(
    'Discrete Mathematics Problem Set',
    'Core proof, combinatorics, probability, linear algebra, and graph theory drills powering algorithms and ML.',
    [
      prob('Logic Truth Tables & De Morgan Simplification', 'Simplify 6 complex boolean predicates and prove equivalence without missing edge cases.', { difficulty: 'beginner' }),
      prob('Mathematical Induction Proof Pack', 'Prove sum formulas, 2^n > n^2 bounds, and binary tree leaf/node relationships rigorously.', { difficulty: 'intermediate' }),
      prob('Combinatorics & Counting Drills', 'Solve 8 problems covering permutations, combinations with repetition, pigeonhole principle, and inclusion-exclusion.', { difficulty: 'intermediate' }),
      prob('Bayes Theorem Diagnostic Problems', 'Compute posterior probabilities for medical tests, spam filters, and A/B test false positives.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Modular Exponentiation & RSA Key Toy Demo', 'Implement fast pow(a, b, mod), extended Euclidean inverse, and encrypt/decrypt a short integer message.', { difficulty: 'advanced' }),
      prob('Recurrence Relations & Master Theorem Set', 'Solve 6 divide-and-conquer recurrences (merge sort, Karatsuba, binary search, Strassen) tightly.', { difficulty: 'advanced' }),
      prob('Graph Coloring & Euler/Hamilton Path Checks', 'Analyze bipartite graphs via BFS 2-coloring and check Eulerian trail degree conditions.', { difficulty: 'advanced' }),
    ]
  ),

  'data-analyst': () => probTopic(
    'Data Analyst Practical Case Set',
    'End-to-end spreadsheet, SQL, EDA, and dashboarding drills mirroring real analyst take-home assignments.',
    [
      prob('Messy Sales CSV Cleaning & Deduplication', 'Fix mixed date formats, currency strings, duplicate IDs, and missing regions with documented audit counts.', { difficulty: 'beginner' }),
      prob('Cohort Retention Matrix in SQL & Sheets', 'Compute Month 0..6 retention %, visualize as heatmap, and spot drop-off inflections.', { difficulty: 'intermediate' }),
      prob('Executive KPI Dashboard Design', 'Turn a raw e-commerce dataset into a 1-page dashboard (revenue, AOV, CAC, repeat rate) with clear narrative callouts.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Diagnose a Sudden 18% Revenue Drop', 'Slice by channel, device, geo, funnel step, and cohort to isolate root cause rather than correlation.', { difficulty: 'advanced' }),
      prob('Simpson Paradox Detection Case Study', 'Show how an aggregated metric flips direction when segmented by customer tier or traffic source.', { difficulty: 'advanced' }),
      prob('Build an Automated Weekly Report Pipeline', 'Schedule SQL aggregation + Python/BI refresh with anomaly flags and data-freshness checks.', { difficulty: 'intermediate' }),
    ]
  ),

  'data-scientist': () => probTopic(
    'Data Science Statistical & Modeling Set',
    'Hypothesis testing, A/B experimentation, causal intuition, and end-to-end predictive analysis drills.',
    [
      prob('A/B Test Sample Size & Power Calculator', 'Compute minimum sample size for a 2% conversion lift at 80% power, alpha=0.05; verify with simulation.', { difficulty: 'intermediate' }),
      prob('Two-Sample Test & SRM Checker', 'Detect Sample Ratio Mismatch (chi-square), compute confidence intervals, and decide ship vs hold.', { difficulty: 'intermediate' }),
      prob('Leakage Audit on a Churn Dataset', 'Identify 4 subtle data-leakage features (future timestamps, post-churn flags, global scaling) and fix splits.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Customer Lifetime Value (CLV) Estimation', 'Combine retention curves and margin modeling to guide acquisition spend per marketing channel.', { difficulty: 'advanced' }),
      prob('Multiple Testing Correction (Bonferroni / BH)', 'Simulate 20 A/A tests showing false discoveries and apply Benjamini-Hochberg FDR control.', { difficulty: 'advanced' }),
      prob('Decision-Focused Stakeholder Memo', 'Translate precision/recall and uplift numbers into expected dollar impact and rollout recommendation.', { difficulty: 'intermediate' }),
    ]
  ),

  'data-engineer': () => probTopic(
    'Data Engineering Pipeline Challenges',
    'Hands-on SQL modeling, PySpark/Polars, dbt, Airflow/orchestration, and data quality engineering drills.',
    [
      prob('Design Star Schema for Ride-Sharing Analytics', 'Model fact_trips, dim_rider, dim_driver, dim_date, and SCD Type 2 for driver vehicle tier history.', { difficulty: 'intermediate' }),
      prob('Idempotent Incremental ELT Model in dbt', 'Write incremental merge logic with late-arriving data lookback window + not_null/unique/accepted_values tests.', { difficulty: 'intermediate' }),
      prob('CSV -> Partitioned Parquet Compaction Job', 'Convert 100 small CSVs into ZSTD Parquet partitioned by event_date and benchmark query speedup.', { difficulty: 'beginner' }),
    ],
    [
      prob('Dead-Letter Quarantine + Schema Evolution', 'Ingest JSON events with breaking column changes cleanly, routing bad records to DLQ with alerts.', { difficulty: 'advanced' }),
      prob('Backfill-Safe Airflow/Dagster DAG', 'Build an idempotent daily pipeline supporting parallel date-range backfills with zero duplicate rows.', { difficulty: 'advanced' }),
      prob('Fix Skewed Spark Join (Salting / Broadcast)', 'Diagnose OOM/straggler tasks on a hot NULL/celebrity key and cut runtime by >5x.', { difficulty: 'advanced' }),
    ]
  ),

  'machine-learning': () => probTopic(
    'Machine Learning Implementation & Experiment Set',
    'From-scratch algorithm math plus leak-free scikit-learn/XGBoost competition-grade modeling drills.',
    [
      prob('Implement Linear & Logistic Regression in NumPy', 'Code gradient descent, loss curves, L2 regularization, and verify weights match scikit-learn.', { difficulty: 'intermediate' }),
      prob('Imbalanced Fraud Classification Baseline', 'Use stratified splits, PR-AUC, cost-sensitive threshold tuning, and avoid naive accuracy traps.', { difficulty: 'intermediate' }),
      prob('Leak-Free ColumnTransformer + CV Pipeline', 'Bundle imputation, encoding, scaling, and XGBoost tuning cleanly inside cross-validation.', { difficulty: 'beginner' }),
    ],
    [
      prob('Error Analysis & Slice Debugging Report', 'Break down false positives/negatives by subgroup, inspect top misclassified records, and iterate features.', { difficulty: 'intermediate' }),
      prob('Time-Series Forecasting Without Leakage', 'Use rolling/expanding TimeSeriesSplit, lag/rolling features, and beat seasonal naive baseline.', { difficulty: 'advanced' }),
      prob('SHAP Interpretability & Probability Calibration', 'Calibrate classifier probabilities (Platt/isotonic) and explain top predictions with SHAP plots.', { difficulty: 'advanced' }),
    ]
  ),

  'deep-learning': () => probTopic(
    'Deep Learning PyTorch Lab Set',
    'From-scratch autograd, CNN/Transformer architectures, training stability debugging, and mixed-precision drills.',
    [
      prob('Build Scalar Autograd Engine (Micrograd)', 'Implement backward() for add/mul/tanh/relu and validate gradients against PyTorch finite differences.', { difficulty: 'intermediate' }),
      prob('Clean PyTorch Training Loop + Overfit 1 Batch', 'Write AMP (bfloat16) loop with cosine LR, grad clipping, checkpoints, and prove 100% fit on 1 mini-batch first.', { difficulty: 'intermediate' }),
      prob('Transfer Learning Image Classifier', 'Fine-tune ResNet/ConvNeXt on a small custom dataset comparing frozen backbone vs gradual unfreezing.', { difficulty: 'beginner' }),
    ],
    [
      prob('Implement Scaled Dot-Product & Multi-Head Attention', 'Code causal mask, QKV projections, and verify shapes/outputs against nn.MultiheadAttention.', { difficulty: 'advanced' }),
      prob('Train a Mini Character-Level GPT', 'Implement Transformer blocks, RMSNorm/LayerNorm, RoPE or learned positional embeddings, and top-k sampling.', { difficulty: 'advanced' }),
      prob('Debug NaN Loss & Dead ReLUs', 'Diagnose exploding gradients, bad LR, missing normalization, and DataLoader bottleneck.', { difficulty: 'advanced' }),
    ]
  ),

  nlp: () => probTopic(
    'NLP Engineering Practice Set',
    'Tokenization, retrieval, fine-tuning, sequence tagging, and rigorous NLP evaluation drills.',
    [
      prob('Implement Byte-Pair Encoding (BPE) Tokenizer', 'Train a small BPE vocab from raw text with encode/decode round-trip tests.', { difficulty: 'intermediate' }),
      prob('TF-IDF vs Dense Embedding Search Benchmark', 'Compare lexical BM25/TF-IDF vs sentence-transformers on 50 domain queries (Recall@10, MRR).', { difficulty: 'intermediate' }),
      prob('Fine-Tune DistilBERT for Multi-Class Classification', 'Evaluate macro-F1, confusion matrix, and inference latency after dynamic INT8 quantization.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Named Entity Recognition (NER) Pipeline', 'Align subword token labels properly (ignore -100) and evaluate entity-level F1 with seqeval.', { difficulty: 'advanced' }),
      prob('Hybrid BM25 + Dense + Cross-Encoder Reranker', 'Measure nDCG@10 gains at each retrieval stage over a technical docs corpus.', { difficulty: 'advanced' }),
      prob('Hard-Negative Contrastive Embedding Fine-Tune', 'Mine hard negatives and fine-tune a bi-encoder improving domain retrieval recall by >15%.', { difficulty: 'advanced' }),
    ]
  ),

  'computer-vision': () => probTopic(
    'Computer Vision Lab & Evaluation Set',
    'Classical OpenCV pipelines, detection/segmentation fine-tuning, metrics, and edge optimization drills.',
    [
      prob('OpenCV Document Scanner & Perspective Warp', 'Detect page corners, apply homography warp, adaptive threshold, and handle rotated photos.', { difficulty: 'beginner' }),
      prob('Implement IoU, NMS & mAP@0.5 from Scratch', 'Verify bounding-box overlap math, class-wise suppression, and precision-recall area computation.', { difficulty: 'intermediate' }),
      prob('Custom Object Detector Fine-Tune (YOLO)', 'Curate/augment 200+ labeled images, inspect false negatives, and tune confidence/NMS thresholds.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Semantic Segmentation with Dice + BCE Loss', 'Train U-Net/SegFormer on imbalanced masks and evaluate per-class IoU & boundary quality.', { difficulty: 'advanced' }),
      prob('Export & Benchmark ONNX / TensorRT Model', 'Quantize FP32 -> FP16/INT8, assert <1% accuracy drop, and measure FPS/latency.', { difficulty: 'advanced' }),
      prob('Robustness Stress-Test Suite', 'Evaluate model degradation across motion blur, low light, occlusion, and domain shift.', { difficulty: 'advanced' }),
    ]
  ),

  'generative-ai': () => probTopic(
    'Generative AI & LLM Engineering Challenges',
    'Production RAG, structured extraction, tool-calling agents, prompt injection defense, and automated evals.',
    [
      prob('Structured JSON Extractor with Retry Validation', 'Extract typed entities using JSON schema/tool outputs + Pydantic validation + self-correction retry.', { difficulty: 'beginner' }),
      prob('Production RAG with Citations & Refusal', 'Chunk Markdown/PDF docs by headings, retrieve hybrid BM25+vector, return inline source quotes, and refuse ungrounded answers.', { difficulty: 'intermediate' }),
      prob('Build an Automated Golden-Dataset Eval Suite', 'Score 30 test prompts on faithfulness, citation accuracy, latency, and cost across 2 prompt versions.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Bounded Tool-Calling Agent with Guardrails', 'Give an LLM read/write tools with strict arg schemas, max-step cap, human-approval gate, and loop detection.', { difficulty: 'advanced' }),
      prob('Defend RAG Against Indirect Prompt Injection', 'Test malicious instructions hidden in retrieved documents; isolate untrusted text and validate outputs.', { difficulty: 'advanced' }),
      prob('LoRA / QLoRA Fine-Tune vs Prompting Study', 'Compare zero-shot, few-shot RAG, and LoRA fine-tuned small model on cost/latency/accuracy matrix.', { difficulty: 'advanced' }),
    ]
  ),

  mlops: () => probTopic(
    'MLOps Production Engineering Drills',
    'Reproducible training, registries, serving SLAs, drift monitoring, and rollback drills.',
    [
      prob('Reproducible ML Pipeline (DVC + MLflow)', 'Version data, params, git SHA, metrics, and register the best model with full lineage.', { difficulty: 'intermediate' }),
      prob('FastAPI Model Server with Input Schema & Health', 'Serve model inside minimal Docker container with batching, latency histogram, and readiness checks.', { difficulty: 'intermediate' }),
      prob('CI Gate for Model Quality & Latency', 'Fail PRs automatically if macro-F1 regresses or p95 inference latency exceeds SLA budget.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Shadow & Canary Model Rollout Simulation', 'Route 10% live traffic to candidate v2, compare prediction distributions, and auto-rollback on error spike.', { difficulty: 'advanced' }),
      prob('Detect Covariate Drift & Concept Drift', 'Inject synthetic feature drift (PSI/KS test) and delayed-label drop; fire structured alert.', { difficulty: 'advanced' }),
      prob('Training-Serving Skew Investigation', 'Detect a subtle feature preprocessing mismatch between offline notebook and online feature store.', { difficulty: 'advanced' }),
    ]
  ),

  linux: () => probTopic(
    'Linux Administration Lab Challenges',
    'Practical terminal, systemd, permissions, networking, storage, and performance debugging labs.',
    [
      prob('Log Triage One-Liner Pack', 'Use awk, sed, grep, sort, uniq, and jq to extract top IPs, 5xx spikes, and slow requests from a 100 MB log.', { difficulty: 'beginner' }),
      prob('Least-Privilege Users, Groups & SSH Hardening', 'Configure dedicated service user, SSH key-only auth, disabled root login, UFW rules, and fail2ban.', { difficulty: 'beginner' }),
      prob('Create & Debug a Hardened systemd Service', 'Write a unit file with Restart=on-failure, EnvironmentFile, journalctl logs, and MemoryMax limit.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Diagnose Full Disk / Exhausted Inodes Incident', 'Locate hidden deleted-but-open unlinked files via lsof +L1 and recover safely without rebooting.', { difficulty: 'intermediate' }),
      prob('Live Performance Triage (USE Method)', 'Use top/htop, vmstat, iostat, ss, and strace to diagnose CPU saturation vs I/O wait vs fd exhaustion.', { difficulty: 'advanced' }),
      prob('Automated Safe Bash Backup Script', 'Write strict set -euo pipefail script with flock lockfile, checksum verification, rotation, and trap cleanup.', { difficulty: 'intermediate' }),
    ]
  ),

  'cloud-aws-azure-gcp': () => probTopic(
    'Cloud Architecture & Cost Lab Set',
    'Hands-on VPC networking, IAM least privilege, serverless, IaC, and FinOps cost optimization labs.',
    [
      prob('Design a 3-Tier VPC (Public / Private / DB Subnets)', 'Configure IGW, NAT Gateway, route tables, and security groups keeping RDS strictly non-public.', { difficulty: 'intermediate' }),
      prob('Terraform Multi-Environment Module Stack', 'Provision VPC + Storage + Compute + DB cleanly across dev/staging/prod with remote encrypted state lock.', { difficulty: 'intermediate' }),
      prob('Least-Privilege IAM Policy Refactor', 'Shrink an overly broad AdministratorAccess role down to exact scoped actions + conditions + OIDC federation.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Multi-AZ Highly Available Web App Drill', 'Deploy behind ALB + Auto Scaling + Multi-AZ RDS; simulate single-AZ outage and measure failover time.', { difficulty: 'advanced' }),
      prob('Cloud Bill Audit: Cut Spend by 35%', 'Identify idle EBS/NAT egress, oversized instances, missing S3 lifecycle tiers, and missing Savings Plans.', { difficulty: 'advanced' }),
      prob('Serverless Event Pipeline (Queue + DLQ + Alarm)', 'Wire S3 upload -> Event/SQS -> Worker -> DynamoDB/DB with idempotency and dead-letter alerting.', { difficulty: 'intermediate' }),
    ]
  ),

  devops: () => probTopic(
    'DevOps Pipeline & Automation Challenges',
    'End-to-end CI/CD, GitOps, supply-chain security, secret hygiene, and rollback labs.',
    [
      prob('Zero-Secret GitHub Actions CI/CD Pipeline', 'Build, lint, test, scan, push signed image, and deploy via OIDC federated role (zero static keys!).', { difficulty: 'intermediate' }),
      prob('Blue-Green / Canary Deploy with Auto-Rollback', 'Shift traffic progressively while probing error rate and abort automatically on synthetic 5xx injection.', { difficulty: 'intermediate' }),
      prob('Infrastructure Drift Detection Workflow', 'Schedule terraform plan / drift check alerting Slack/PR whenever someone clicks in the cloud console.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Supply-Chain Hardening (SBOM + Signing)', 'Generate CycloneDX SBOM, scan with Trivy failing on Critical CVEs, and sign image with Cosign.', { difficulty: 'advanced' }),
      prob('Optimize Slow 18-Min CI Pipeline Under 4 Min', 'Add dependency caching, matrix sharding, Docker BuildKit layer caching, and change-based path filters.', { difficulty: 'advanced' }),
      prob('Build Self-Service Ephemeral PR Preview Envs', 'Spin up isolated preview deployment + DB branch on PR open and tear down completely on PR close.', { difficulty: 'advanced' }),
    ]
  ),

  docker: () => probTopic(
    'Docker & Container Lab Set',
    'Image optimization, hardening, networking, debugging, and Compose orchestration drills.',
    [
      prob('Shrink a 1.1 GB App Image Under 120 MB', 'Apply multi-stage builds, alpine/distroless base, .dockerignore, and optimal layer cache order.', { difficulty: 'beginner' }),
      prob('Harden Container Against Security Audit', 'Run as non-root UID, drop ALL Linux caps, read-only rootfs, no-new-privileges, and pin digest tags.', { difficulty: 'intermediate' }),
      prob('Full Local Stack with Docker Compose Healthchecks', 'Wire app + Postgres + Redis + worker using depends_on: condition: service_healthy and named volumes.', { difficulty: 'beginner' }),
    ],
    [
      prob('Debug CrashLoop & Distroless Network Issue', 'Attach ephemeral debug container sharing PID/net namespace to inspect sockets, DNS, and env.', { difficulty: 'advanced' }),
      prob('Multi-Arch (amd64 + arm64) Buildx Pipeline', 'Build and publish unified manifest image with registry layer caching and vulnerability gate.', { difficulty: 'intermediate' }),
      prob('Container OOMKill & CPU Throttling Lab', 'Reproduce memory-limit cgroup OOMKill (exit 137) and tune JVM/Node heap awareness properly.', { difficulty: 'advanced' }),
    ]
  ),

  kubernetes: () => probTopic(
    'Kubernetes Troubleshooting & Architecture Labs',
    'CKA/CKAD-style debugging, Helm/Kustomize, autoscaling, NetworkPolicy, and zero-downtime upgrade labs.',
    [
      prob('Deploy Resilient 3-Replica App with Probes', 'Configure Deployment, Service, Ingress, liveness/readiness/startup probes, requests/limits, and PDB.', { difficulty: 'intermediate' }),
      prob('Fix 5 Broken Pods (CrashLoop/ImagePull/Pending)', 'Diagnose OOMKilled, bad ConfigMap mount, insufficient CPU, wrong selector, and missing Secret.', { difficulty: 'intermediate' }),
      prob('Zero-Trust Namespace NetworkPolicy Lab', 'Default-deny all ingress/egress, then explicitly allow only Frontend -> API -> Postgres + DNS.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Package Multi-Env App with Helm + GitOps (ArgoCD)', 'Template dev/prod overlays, run helm test, and configure automated self-healing GitOps sync.', { difficulty: 'advanced' }),
      prob('Load-Test HPA & Graceful Pod Termination', 'Combine preStop sleep, SIGTERM drain, and HPA tuning to achieve zero 502 errors during rollout + spike.', { difficulty: 'advanced' }),
      prob('RBAC Least-Privilege ServiceAccount Audit', 'Bind namespace-scoped Role granting read-only pod logs; verify forbidden actions via kubectl auth can-i.', { difficulty: 'advanced' }),
    ]
  ),

  sre: () => probTopic(
    'SRE Reliability, SLO & Chaos Labs',
    'SLI/SLO math, alerting, incident response, load testing, and resilience engineering drills.',
    [
      prob('Define SLIs, SLOs & Error Budget Policy', 'Write availability & latency SLOs for a checkout API and calculate allowable monthly downtime (99.9% vs 99.95%).', { difficulty: 'beginner' }),
      prob('Replace Noisy CPU Alerts with Burn-Rate Alerts', 'Implement multi-window multi-burn-rate PromQL alerts cutting false-positive pages dramatically.', { difficulty: 'intermediate' }),
      prob('Build a 4-Golden-Signals Grafana Dashboard', 'Visualize Latency (p50/p95/p99), Traffic, Errors, and Saturation with drill-down trace links.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Run a Controlled GameDay Chaos Drill', 'Kill primary DB/cache node or inject 300ms latency under k6 load; measure detection and recovery MTTR.', { difficulty: 'advanced' }),
      prob('Automate Backup Restore Verification Job', 'Actually restore last night snapshot into an isolated instance, run integrity queries, and measure RTO/RPO.', { difficulty: 'advanced' }),
      prob('Write Runbook + Conduct Incident Simulation', 'Triage simulated cascading retry storm, apply shed-load mitigation, and write blameless postmortem.', { difficulty: 'advanced' }),
    ]
  ),

  'database-administration': () => probTopic(
    'Database Administration (DBA) Operations Labs',
    'Backup/PITR, replication failover, vacuum/bloat, connection pooling, security hardening, and upgrades.',
    [
      prob('Point-in-Time Recovery (PITR) Drill', 'Take base backup, insert/accidentally DROP a table, restore cleanly to 30 seconds before the DROP.', { difficulty: 'intermediate' }),
      prob('Configure Streaming Replication & Replica Lag Check', 'Stand up primary + standby replica, measure replay lag bytes/seconds, and alert on threshold breach.', { difficulty: 'intermediate' }),
      prob('Connection Pool Sizing with PgBouncer', 'Eliminate "too many clients" under 1,000 app connections using transaction pooling cleanly.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Online Zero-Downtime Index & Table Rewrite', 'Add CREATE INDEX CONCURRENTLY, monitor lock waits, diagnose table bloat/autovacuum wraparound risk.', { difficulty: 'advanced' }),
      prob('Fix Slow Production Query Regression', 'Inspect pg_stat_statements, EXPLAIN (ANALYZE, BUFFERS), fix stale stats/index, verify 10x speedup.', { difficulty: 'advanced' }),
      prob('Major-Version Upgrade Rehearsal & Rollback Plan', 'Rehearse blue-green logical replication upgrade validating row counts, checksums, and cutover timing.', { difficulty: 'advanced' }),
    ]
  ),

  'cybersecurity-basics': () => probTopic(
    'Cybersecurity Fundamentals Lab Set',
    'Threat modeling, cryptography, IAM hygiene, log analysis, and defensive hardening exercises.',
    [
      prob('STRIDE Threat Model for a FinTech Web App', 'Map trust boundaries, data flows, threats, and prioritized mitigations for auth, transfers, and uploads.', { difficulty: 'beginner' }),
      prob('Password Hashing & TLS Inspection Lab', 'Compare MD5/SHA256 vs Argon2id, inspect X.509 cert chain, and configure HSTS + modern TLS 1.3.', { difficulty: 'beginner' }),
      prob('Spot Phishing & Malicious Header Analysis', 'Parse SPF, DKIM, DMARC, and Received hops in suspicious email headers to identify spoofing.', { difficulty: 'beginner' }),
    ],
    [
      prob('Harden a Linux Web Server vs CIS Benchmark', 'Run Lynis audit, remediate SSH/firewall/sysctl/service findings, and document score delta.', { difficulty: 'intermediate' }),
      prob('Triage Brute-Force & Credential Stuffing Logs', 'Analyze auth.log + Nginx access logs to detect distributed spray IPs and write containment rules.', { difficulty: 'intermediate' }),
      prob('Design Zero-Trust Access Model for Remote Team', 'Combine SSO + phishing-resistant MFA (WebAuthn), device posture checks, and short-lived certs.', { difficulty: 'advanced' }),
    ]
  ),

  'ethical-hacking': () => probTopic(
    'Authorized Pentesting Lab Challenges',
    'Practice strictly inside legal isolated labs (OWASP Juice Shop, DVWA, HackTheBox, TryHackMe, local VMs).',
    [
      prob('Passive Recon & Attack Surface Inventory', 'Map authorized target subdomains, open ports, technologies, and exposed metadata safely.', { difficulty: 'beginner' }),
      prob('OWASP Juice Shop Top-10 Walk (Authorized Lab)', 'Reproduce SQLi, reflected/stored XSS, IDOR, broken auth, and SSRF locally; note root cause fixes.', { difficulty: 'intermediate' }),
      prob('Burp Suite Auth & IDOR Testing Matrix', 'Intercept requests with two test accounts and verify object-level authorization across all CRUD routes.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Linux Privilege Escalation Audit (Local VM)', 'Check sudo -l, SUID binaries, cron jobs, writable paths, and kernel exposure; document remediation.', { difficulty: 'advanced' }),
      prob('JWT Attack Lab (alg:none / Weak Secret / kid)', 'Test token validation flaws in an isolated lab and implement strict server-side algorithm pinning.', { difficulty: 'advanced' }),
      prob('Write an Executive + Technical Pentest Report', 'Deliver scope, CVSS scores, minimal PoC steps, business impact, and exact code-level remediation.', { difficulty: 'intermediate' }),
    ]
  ),

  'application-security': () => probTopic(
    'Application Security (AppSec) Code Audit Set',
    'Find-and-fix secure coding labs, threat modeling, SAST/DAST gates, and cryptographic pitfalls.',
    [
      prob('Fix 10 Vulnerable Code Snippets', 'Patch SQLi, XSS, path traversal, command injection, open redirect, SSRF, and insecure deserialization.', { difficulty: 'intermediate' }),
      prob('Harden OAuth2 / OIDC Login Flow', 'Verify PKCE S256, cryptographic state CSRF check, exact redirect_uri matching, and secure cookie flags.', { difficulty: 'intermediate' }),
      prob('Deploy SAST + Secret Scan + SCA in CI', 'Wire Semgrep, Gitleaks, and OSV-Scanner/Dependabot failing PRs only on verified high-risk findings.', { difficulty: 'beginner' }),
    ],
    [
      prob('Design Strict Content Security Policy (CSP)', 'Eliminate unsafe-inline using per-request nonces, test in Report-Only mode, and enforce violation logging.', { difficulty: 'advanced' }),
      prob('Secure File Upload & Image Processing Pipeline', 'Defend against polyglot payloads, zip bombs, XXE in SVGs, and path traversal via random object keys.', { difficulty: 'advanced' }),
      prob('Secure Webhook & SSRF Egress Proxy', 'Block private RFC1918/link-local/metadata IPs (169.254.169.254) including DNS rebinding defenses.', { difficulty: 'advanced' }),
    ]
  ),

  'cloud-security': () => probTopic(
    'Cloud Security Posture & IAM Labs',
    'IAM escalation hunting, public bucket prevention, KMS, Kubernetes security, and CloudTrail detection.',
    [
      prob('Find & Remediate IAM Privilege Escalation Paths', 'Audit roles for iam:PassRole, AssumeRole wildcard, and policy-attach risks; apply permission boundaries.', { difficulty: 'intermediate' }),
      prob('Lock Down Object Storage & KMS Encryption', 'Block public access at org level, enforce TLS-only bucket policy, CMK rotation, and access logging.', { difficulty: 'beginner' }),
      prob('Write IaC Policy-as-Code Checks (OPA/Checkov)', 'Block Terraform PRs containing 0.0.0.0/0 SSH, unencrypted DBs, or wildcard IAM policies.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Detect Exposed Cloud Key Abuse in CloudTrail', 'Query CloudTrail logs for anomalous regions, iam:CreateAccessKey, and s3:ListBuckets spikes; write alert.', { difficulty: 'advanced' }),
      prob('Isolate Compromised EC2 / Pod Safely', 'Quarantine security group, snapshot volume, capture memory, revoke IAM role session tokens.', { difficulty: 'advanced' }),
      prob('Kubernetes Pod Security Standards Enforcement', 'Enforce Restricted PSS profile, seccomp RuntimeDefault, and disallow hostPath/privileged pods.', { difficulty: 'advanced' }),
    ]
  ),

  'digital-forensics': () => probTopic(
    'DFIR Investigation & Incident Labs',
    'Forensic acquisition, Volatility memory analysis, log super-timelines, and containment exercises.',
    [
      prob('Forensic Disk Image Acquisition & Hash Verify', 'Capture disk image with write-blocker semantics, generate SHA-256 chain-of-custody log.', { difficulty: 'beginner' }),
      prob('Windows Event Log Brute-Force & Lateral Move', 'Correlate Event IDs 4624/4625/4688/4720/7045 to reconstruct attacker login and persistence.', { difficulty: 'intermediate' }),
      prob('PCAP Malware Beaconing Extraction', 'Identify periodic C2 beacon intervals, suspicious DNS tunneling, and extract transferred payload hash.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Volatility 3 Memory Forensics Triage', 'Inspect pslist/pstree/netscan/malfind to uncover injected process, C2 IP, and dumped executable hash.', { difficulty: 'advanced' }),
      prob('Build a Super-Timeline & Root-Cause Narrative', 'Correlate filesystem MACB timestamps, auth logs, and web logs into an evidence-backed UTC timeline.', { difficulty: 'advanced' }),
      prob('Ransomware Containment Tabletop Exercise', 'Execute triage -> isolate -> preserve evidence -> assess backups -> legal/comms -> clean rebuild checklist.', { difficulty: 'advanced' }),
    ]
  ),

  'ui-ux': () => probTopic(
    'UI/UX Design & Critique Practice Set',
    'Research, information architecture, design-system, usability testing, and WCAG accessibility challenges.',
    [
      prob('Heuristics Audit of a Real Checkout Flow', 'Evaluate against Nielsen 10 heuristics; rank friction points by severity and redesign top 3 screens.', { difficulty: 'beginner' }),
      prob('Design a Responsive Token-Based Component Kit', 'Build Button, Input, Select, Modal, Toast in Figma with Auto Layout, variants, dark mode, and hover/focus states.', { difficulty: 'intermediate' }),
      prob('Empty, Loading, Error & Success State Pack', 'Design complete edge-case states (not just happy paths!) for a dashboard and search experience.', { difficulty: 'beginner' }),
    ],
    [
      prob('Run 5 Moderated Usability Tests & Synthesize', 'Write unbiased task script, record friction metrics, cluster insights, and ship validated iteration v2.', { difficulty: 'advanced' }),
      prob('Full WCAG 2.2 AA Accessibility Redesign', 'Fix contrast, tap targets (>=44px), focus order, form error clarity, and screen-reader annotations.', { difficulty: 'intermediate' }),
      prob('Developer Handoff Spec Package', 'Document spacing grid, responsive breakpoints, interaction timings, copy rules, and edge-case behaviors.', { difficulty: 'intermediate' }),
    ]
  ),

  'manual-testing': () => probTopic(
    'Manual Testing & QA Test Design Set',
    'Boundary analysis, equivalence partitioning, state transitions, API exploratory checks, and crisp bug reports.',
    [
      prob('BVA & Equivalence Partitioning Test Matrix', 'Design minimal high-coverage test cases for password rules, age eligibility, coupon codes, and file uploads.', { difficulty: 'beginner' }),
      prob('Decision Table for Shipping & Refund Rules', 'Cover every combination of region, membership tier, order value, and item category with zero gaps.', { difficulty: 'intermediate' }),
      prob('State-Transition Testing for Order Lifecycle', 'Validate legal and illegal transitions (Pending -> Paid -> Shipped -> Refunded / Cancelled).', { difficulty: 'intermediate' }),
      prob('Write 5 Gold-Standard Bug Reports', 'Include env, severity vs priority, minimal repro steps, expected vs actual, console/network HAR, and screenshot.', { difficulty: 'beginner' }),
    ],
    [
      prob('Time-Boxed Exploratory Testing Charter', 'Run 45-min charter targeting concurrency, double-clicks, offline drops, browser back button, and paste inputs.', { difficulty: 'intermediate' }),
      prob('Postman API Negative & Security Test Collection', 'Automate status, schema, auth 401/403, missing field, type mismatch, and IDOR checks with Newman.', { difficulty: 'intermediate' }),
      prob('Draft a Complete Release Test Plan & Exit Criteria', 'Define scope, risk matrix, device/browser matrix, regression pack, and go/no-go checklist.', { difficulty: 'advanced' }),
    ]
  ),

  'automation-testing': () => probTopic(
    'Automation Testing & SDET Challenge Set',
    'Playwright/Selenium E2E, API contract testing, flake elimination, mocking, performance, and CI sharding.',
    [
      prob('Flake-Free Playwright Login & CRUD Suite', 'Use role/label locators, auto-wait assertions, reusable auth storageState, and zero hardcoded sleeps.', { difficulty: 'intermediate' }),
      prob('API Automation Suite (Playwright/pytest/REST Assured)', 'Chain auth -> create -> read -> update -> negative -> cleanup tests with isolated random test data.', { difficulty: 'intermediate' }),
      prob('Component Test Coverage with Testing Library', 'Test accessibility roles, loading/error states, validation messages, and keyboard navigation.', { difficulty: 'beginner' }),
    ],
    [
      prob('Eliminate Flakiness in a 20-Test E2E Pack', 'Run --repeat-each=10 in CI; fix shared state, race conditions, brittle CSS selectors, and async waits.', { difficulty: 'advanced' }),
      prob('Visual Regression + Accessibility CI Gate', 'Combine Playwright screenshot diffs and axe-core checks failing PRs on critical WCAG violations.', { difficulty: 'advanced' }),
      prob('Parallel Sharded CI Suite + k6 Load Smoke', 'Shard E2E across 4 workers with trace-on-failure artifacts + k6 p95 latency threshold check.', { difficulty: 'advanced' }),
    ]
  ),
};

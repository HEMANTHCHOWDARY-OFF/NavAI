/**
 * NavAI — 10 Main Technology Roadmaps (Complete Career Path Tracks)
 * Each roadmap composes every topic & subtopic from its full canonical learning sequence,
 * adds targeted supplemental tracks (Spring Boot, Node.js, Mobile Storage, Modern HTML/CSS),
 * appends concrete Easy/Medium/Hard practice problems to every stage, and finishes with
 * a dedicated Interview Drills & Portfolio Capstone Projects stage.
 */

import { FOUNDATIONS_TEMPLATES } from '../foundations.js';
import { LANGUAGES_TEMPLATES } from '../languages.js';
import { DEVELOPMENT_TEMPLATES } from '../development.js';
import { DATA_AND_AI_TEMPLATES } from '../dataAndAi.js';
import { INFRASTRUCTURE_TEMPLATES } from '../infrastructure.js';
import { SECURITY_TEMPLATES } from '../security.js';
import { SPECIALIZED_TEMPLATES } from '../specialized.js';
import { DESIGN_AND_QUALITY_TEMPLATES } from '../designAndQuality.js';
import {
  buildTemplateMap,
  extractTemplateTopics,
  stageMod,
  mainTpl,
} from './helpers.js';
import {
  SPRING_BOOT_TOPICS,
  NODEJS_BACKEND_TOPICS,
  MOBILE_STORAGE_TOPICS,
  HTML_CSS_EXTRA_TOPICS,
} from './extras.js';
import { STAGE_PRACTICE_PROBLEMS } from './stagePractice.js';
import { MAIN_CAPSTONE_TOPICS } from './capstones.js';
import { MORE_MAIN_ROADMAP_TEMPLATES } from './moreMainRoadmaps.js';

const ALL_BASE_TEMPLATES = [
  ...FOUNDATIONS_TEMPLATES,
  ...LANGUAGES_TEMPLATES,
  ...DEVELOPMENT_TEMPLATES,
  ...DATA_AND_AI_TEMPLATES,
  ...INFRASTRUCTURE_TEMPLATES,
  ...SECURITY_TEMPLATES,
  ...SPECIALIZED_TEMPLATES,
  ...DESIGN_AND_QUALITY_TEMPLATES,
];

const BASE_MAP = buildTemplateMap(ALL_BASE_TEMPLATES);

function getPractice(slug) {
  const fn = STAGE_PRACTICE_PROBLEMS[slug];
  return fn ? [fn()] : [];
}

/**
 * Helper to build a stage straight from a single canonical template + its stage practice problems + optional extras.
 */
function fromTemplateStage(stageCode, stageTitle, sourceId, description, extras = [], practiceSlug = sourceId) {
  const source = BASE_MAP.get(sourceId);
  const baseTopics = extractTemplateTopics(source);
  const extraTopics = Array.isArray(extras) ? extras : [];
  const practiceTopics = getPractice(practiceSlug);

  return stageMod(
    stageCode,
    stageTitle,
    description || source?.description || `Complete ${stageTitle} concepts, subtopics, and practice problems.`,
    [...baseTopics, ...extraTopics, ...practiceTopics],
    { sourceIds: [sourceId] }
  );
}

/**
 * Helper to build a custom-composed stage (e.g., sliced HTML & CSS or Node.js runtime).
 */
function customStage(stageCode, stageTitle, description, topics, practiceSlug, sourceIds = []) {
  return stageMod(
    stageCode,
    stageTitle,
    description,
    [...topics, ...getPractice(practiceSlug)],
    { sourceIds }
  );
}

/**
 * Predicate splitting Frontend template into HTML/CSS core vs JS/TS/React/Production engineering.
 */
const isHtmlCssTopic = (topic) => {
  const title = String(topic.title || '');
  return /\b(html|css|flexbox|grid|accessibility|a11y|wcag|styling systems|tailwind|design tokens)\b/i.test(title);
};

// ─────────────────────────────────────────────────────────────────────────────
// 1. Software Engineer Roadmap (High Priority · Core Career Path)
// ─────────────────────────────────────────────────────────────────────────────
const SOFTWARE_ENGINEER_ROADMAP = mainTpl({
  id: 'main-software-engineer',
  title: 'Software Engineer Roadmap',
  shortTitle: 'Software Engineer',
  priority: 'High Priority · Core Career Path',
  difficulty: 'beginner',
  description:
    'The complete end-to-end Software Engineer career path from programming fundamentals through Java, C++, and Python, OOP/LLD, DSA, Git, DBMS, Operating Systems, Computer Networks, Software Engineering, System Design, and interview-ready practice problems & capstones.',
  careerRoles: ['Software Engineer', 'SDE', 'Application Developer'],
  tags: ['software-engineer', 'sde', 'core-career-path', 'cs', 'dsa', 'system-design', 'java', 'cpp', 'python'],
  related: [
    { id: 'main-backend-developer', title: 'Backend Developer Roadmap', category: 'Main Roadmaps' },
    { id: 'main-system-design-distributed', title: 'System Design & Distributed Systems Roadmap', category: 'Main Roadmaps' },
    { id: 'dsa', title: 'Data Structures & Algorithms', category: 'Foundations' },
    { id: 'system-design', title: 'System Design', category: 'Specialized' },
  ],
  faq: [
    {
      question: 'Should I learn all three of Java, C++, and Python?',
      answer:
        'No — master ONE primary language deeply first (Java for enterprise/backend, C++ for systems/competitive programming, or Python for speed/AI). All three full tracks are included here so you can pick your path or add a second language later.',
    },
    {
      question: 'How should I balance CS fundamentals with DSA practice?',
      answer:
        'Pair Stages 3–4 (OOP & DSA) with daily practice problems, then progress through DBMS, OS, Networks, and System Design while solving 2–3 coding problems per week to stay interview-ready.',
    },
    {
      question: 'What proves job readiness at the end of this roadmap?',
      answer:
        'Completing the Blind 75 / Core SDE coding sprints, machine-coding LLD drills, and at least 2 polished end-to-end capstone projects from Stage 11 with automated tests, benchmarks, and architecture docs.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics', 'Variables, data types, control flow, functions, collections, file I/O, debugging, testing, and logic drills.'),
    fromTemplateStage('2A', 'Java Track (Primary Language Option)', 'lang-java', 'Complete Java 17/21 track: syntax, OOP, Collections, Streams, generics, concurrency, JVM internals, and practice problems.'),
    fromTemplateStage('2B', 'C++ Track (Primary Language Option)', 'lang-cpp', 'Complete modern C++20 track: pointers, RAII, move semantics, STL, templates, sanitizers, multithreading, and practice problems.'),
    fromTemplateStage('2C', 'Python Track (Primary Language Option)', 'lang-python', 'Complete Python track: data model, comprehensions, decorators, generators, typing, pytest, asyncio, and practice problems.'),
    fromTemplateStage('3', 'Object-Oriented Programming', 'oop', 'Encapsulation, inheritance, polymorphism, abstraction, SOLID principles, design patterns, and LLD machine-coding problems.'),
    fromTemplateStage('4', 'Data Structures & Algorithms', 'dsa', 'Complete DSA curriculum from complexity analysis through trees, graphs, heaps, greedy, DP, tries, backtracking, and coding interview bank.'),
    fromTemplateStage('5', 'Git & Version Control', 'git', 'Branching, merging, rebasing, PR workflows, conflict resolution, reflog recovery, bisect, and collaboration labs.'),
    fromTemplateStage('6', 'DBMS', 'dbms', 'ER modeling, SQL, joins, subqueries, normalization, ACID transactions, indexing, concurrency control, recovery, and distributed DBs.'),
    fromTemplateStage('7', 'Operating Systems', 'operating-systems', 'Processes, threads, CPU scheduling, synchronization, deadlocks, virtual memory, paging, filesystems, and Unix labs.'),
    fromTemplateStage('8', 'Computer Networks', 'computer-networks', 'OSI/TCP-IP, subnetting, DNS, HTTP/HTTPS, TLS, routing, congestion control, sockets, and Wireshark troubleshooting.'),
    fromTemplateStage('9', 'Software Engineering', 'software-engineering', 'SDLC, agile delivery, specs/RFCs, clean architecture, TDD, code reviews, CI/CD hygiene, refactoring, and postmortems.'),
    fromTemplateStage('10', 'System Design', 'system-design', 'Capacity math, load balancing, CDNs, caching, replication, sharding, queues, rate limiting, and classic architecture case studies.'),
    stageMod('11', 'Practice Problems, Interview Drills & Capstones', 'Timed SDE coding sprints, CS rapid-fire drills, low-level design rounds, and 3 resume-grade Software Engineer capstone projects.', MAIN_CAPSTONE_TOPICS['main-software-engineer'](), { difficulty: 'advanced' }),
  ],
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. Backend Developer Roadmap (High Priority)
// ─────────────────────────────────────────────────────────────────────────────
const BACKEND_DEVELOPER_ROADMAP = mainTpl({
  id: 'main-backend-developer',
  title: 'Backend Developer Roadmap',
  shortTitle: 'Backend Developer',
  priority: 'High Priority',
  difficulty: 'beginner',
  description:
    'Complete Backend Developer career path centered on Java & Spring Boot, OOP, SQL, DBMS, Git, REST/GraphQL/gRPC API Design, System Design, Distributed Systems, Docker & Containers, Application Security, plus extensive backend practice problems & production capstones.',
  careerRoles: ['Java Developer', 'Backend Engineer', 'Spring Boot Developer', 'API Developer'],
  tags: ['backend', 'java', 'spring-boot', 'sql', 'api-design', 'microservices', 'distributed-systems', 'docker'],
  related: [
    { id: 'main-software-engineer', title: 'Software Engineer Roadmap', category: 'Main Roadmaps' },
    { id: 'main-fullstack-developer', title: 'Full-Stack Developer Roadmap', category: 'Main Roadmaps' },
    { id: 'main-system-design-distributed', title: 'System Design & Distributed Systems Roadmap', category: 'Main Roadmaps' },
    { id: 'backend', title: 'Backend Development', category: 'Development' },
  ],
  faq: [
    {
      question: 'Does this cover Spring Boot end-to-end?',
      answer:
        'Yes! Stage 7 embeds the full Backend Development curriculum PLUS 5 dedicated Spring Boot 3 / Enterprise Java topics: IoC & Auto-Configuration, Spring MVC & RFC 7807 Errors, Spring Data JPA/Hibernate & N+1 fixes, Spring Security 6 / OAuth2 / JWT, and Testcontainers + Actuator.',
    },
    {
      question: 'How important are System Design and Distributed Systems for junior backend roles?',
      answer:
        'Master Stages 1–8 first so you can build, query, secure, and test reliable APIs. Then work through System Design, Distributed Systems, Docker, and AppSec as you target mid-level and senior backend roles.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics', 'Core coding logic, data types, control flow, functions, error handling, file I/O, debugging, and unit testing.'),
    fromTemplateStage('2', 'Java', 'lang-java', 'Complete Java 17/21 language track: Collections, Streams, generics, records, concurrency, virtual threads, and JVM tuning.'),
    fromTemplateStage('3', 'Object-Oriented Programming', 'oop', 'SOLID principles, clean layering, design patterns, dependency inversion, and low-level backend design problems.'),
    fromTemplateStage('4', 'SQL', 'lang-sql', 'Queries, joins, aggregations, subqueries, CTEs, window functions, transactions, and query optimization drills.'),
    fromTemplateStage('5', 'DBMS', 'dbms', 'ER modeling, normalization, B+ tree indexing, ACID, locking, isolation levels, recovery, and distributed databases.'),
    fromTemplateStage('6', 'Git & Version Control', 'git', 'Atomic commits, PR reviews, rebasing, conflict resolution, release branching, hotfixes, and reflog recovery.'),
    fromTemplateStage('7', 'Backend Development & Spring Boot 3', 'backend', 'Full backend architecture curriculum PLUS deep Spring Boot 3, Spring MVC, JPA/Hibernate, Spring Security 6, Actuator & Testcontainers modules.', SPRING_BOOT_TOPICS),
    fromTemplateStage('8', 'API Design', 'api-design', 'RESTful contracts, pagination, idempotency, OpenAPI 3.1, versioning, GraphQL, gRPC, webhooks, and API anti-pattern audits.'),
    fromTemplateStage('9', 'System Design', 'system-design', 'Capacity estimation, CDNs, load balancing, caching, sharding, queues, rate limiting, and classic backend case studies.'),
    fromTemplateStage('10', 'Distributed Systems', 'distributed-systems', 'Partial failures, logical clocks, consensus (Raft), replication, consistency models, outbox, sagas, and split-brain defense.'),
    fromTemplateStage('11', 'Docker & Containers', 'docker', 'Multi-stage builds, distroless hardening, networking, Compose stacks, OOM debugging, and CI container pipelines.'),
    fromTemplateStage('12', 'Application Security', 'application-security', 'OWASP API/Web Top 10, auth/OAuth2/JWT hardening, injection/SSRF defenses, CSP, secret scanning, and secure code audits.'),
    stageMod('13', 'Practice Problems, Interview Drills & Capstones', 'Java/Spring Boot interview packs, SQL tuning drills, idempotent payment & outbox architectures, and 3 production backend capstones.', MAIN_CAPSTONE_TOPICS['main-backend-developer'](), { difficulty: 'advanced' }),
  ],
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. Full-Stack Developer Roadmap
// ─────────────────────────────────────────────────────────────────────────────
const FULLSTACK_FRONTEND_TPL = BASE_MAP.get('frontend');
const FULLSTACK_HTML_CSS_TOPICS = [
  ...extractTemplateTopics(FULLSTACK_FRONTEND_TPL, isHtmlCssTopic),
  ...HTML_CSS_EXTRA_TOPICS,
];
const FULLSTACK_REACT_APP_TOPICS = extractTemplateTopics(FULLSTACK_FRONTEND_TPL, (t) => !isHtmlCssTopic(t));

const FULLSTACK_DEVELOPER_ROADMAP = mainTpl({
  id: 'main-fullstack-developer',
  title: 'Full-Stack Developer Roadmap',
  shortTitle: 'Full-Stack Developer',
  priority: 'Core Career Path',
  difficulty: 'beginner',
  description:
    'Complete Full-Stack Developer roadmap spanning Programming Basics, JavaScript, HTML & CSS, TypeScript, Frontend/React, Java / Python / Node.js server tracks, OOP, SQL, Backend & API Design, Full-Stack SaaS architecture, Git, Docker, Cloud Engineering, plus practice problems & capstones.',
  careerRoles: ['Full-Stack Developer', 'Web Developer', 'Software Engineer'],
  tags: ['fullstack', 'web', 'javascript', 'html', 'css', 'typescript', 'react', 'nodejs', 'java', 'python', 'cloud'],
  related: [
    { id: 'main-backend-developer', title: 'Backend Developer Roadmap', category: 'Main Roadmaps' },
    { id: 'main-software-engineer', title: 'Software Engineer Roadmap', category: 'Main Roadmaps' },
    { id: 'frontend', title: 'Frontend Development', category: 'Development' },
    { id: 'fullstack', title: 'Full-Stack Development', category: 'Development' },
  ],
  faq: [
    {
      question: 'Do I have to learn Java, Python, AND JavaScript for the backend?',
      answer:
        'No. Since you already learn JavaScript & TypeScript in Stages 2 and 4, Stage 6C (Node.js / Express / Fastify) is the fastest path to full-stack productivity. Stages 6A (Java) and 6B (Python) are included in full so you can choose any backend ecosystem.',
    },
    {
      question: 'Why are HTML & CSS separated from Frontend Development?',
      answer:
        'HTML semantics, modern CSS layout (Flexbox/Grid/Subgrid), responsive images, animations, and accessibility form their own deep foundation (Stage 3) before you layer TypeScript, React, routing, state, SSR, and Web Vitals (Stage 5). Zero topics are duplicated.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics', 'Variables, data types, control flow, functions, debugging, file I/O, testing, and core problem-solving drills.'),
    fromTemplateStage('2', 'JavaScript', 'lang-javascript', 'Complete modern JS curriculum: closures, prototypes, event loop, promises, async/await, DOM, fetch, ESM, testing, and performance.'),
    customStage('3', 'HTML & CSS (Within Frontend Development)', 'Complete semantic HTML5, responsive media, box model, Flexbox, CSS Grid, Subgrid, animations, Tailwind/design tokens, and WCAG accessibility.', FULLSTACK_HTML_CSS_TOPICS, 'html-css', ['frontend']),
    fromTemplateStage('4', 'TypeScript', 'lang-typescript', 'Strict typing, discriminated unions, generics, utility types, narrowing, Zod boundary validation, and type-level practice problems.'),
    customStage('5', 'Frontend Development', 'React core, hooks, routing, TanStack Query, client state, Vitest/Playwright testing, Core Web Vitals, frontend security, SSR/RSC, i18n, PWAs & telemetry.', FULLSTACK_REACT_APP_TOPICS, 'frontend', ['frontend']),
    fromTemplateStage('6A', 'Java Backend Track (Option)', 'lang-java', 'Complete Java 17/21 language track for JVM-based full-stack and enterprise engineering teams.'),
    fromTemplateStage('6B', 'Python Backend Track (Option)', 'lang-python', 'Complete Python language track for Django/FastAPI full-stack and AI-integrated web apps.'),
    customStage('6C', 'JavaScript Server Track (Node.js / Express / Fastify)', 'Node.js runtime, libuv event loop, streams, Express/Fastify APIs, Redis sessions, Prisma/Drizzle ORMs, BullMQ, Socket.IO, testing & profiling.', NODEJS_BACKEND_TOPICS, 'nodejs-runtime', ['lang-javascript']),
    fromTemplateStage('7', 'Object-Oriented Programming', 'oop', 'SOLID, encapsulation, composition, clean architecture boundaries, design patterns, and LLD exercises.'),
    fromTemplateStage('8', 'SQL', 'lang-sql', 'Relational querying, joins, window functions, CTEs, transactions, indexing, and production analytics queries.'),
    fromTemplateStage('9', 'Backend Development', 'backend', 'Service layering, auth/OAuth2, OWASP defenses, Redis caching, queues, search, observability, WebSockets, and scaling.'),
    fromTemplateStage('10', 'API Design', 'api-design', 'REST conventions, OpenAPI specs, pagination, idempotency, versioning, GraphQL, gRPC, and webhooks.'),
    fromTemplateStage('11', 'Full-Stack Development', 'fullstack', 'End-to-end TypeScript validation, metaframeworks (Next.js/Remix), uploads, real-time UX, E2E testing, multi-tenancy, and feature flags.'),
    fromTemplateStage('12', 'Git & Version Control', 'git', 'Branching, PR workflows, conflict resolution, rebasing, bisect, hotfixes, and repo hygiene.'),
    fromTemplateStage('13', 'Docker & Containers', 'docker', 'Multi-stage builds, Compose full-stack dev environments, hardening, networking, and CI image pipelines.'),
    fromTemplateStage('14', 'Cloud Engineering (AWS / Azure / GCP)', 'cloud-aws-azure-gcp', 'VPCs, IAM least privilege, compute/serverless, managed DBs, S3/CDN, Terraform IaC, and FinOps cost basics.'),
    stageMod('15', 'Practice Problems, Interview Drills & Capstones', 'Full-stack machine-coding sprints, cross-layer debugging packs, and 3 deployable SaaS capstone projects.', MAIN_CAPSTONE_TOPICS['main-fullstack-developer'](), { difficulty: 'advanced' }),
  ],
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. Data Science & AI/ML Roadmap
// ─────────────────────────────────────────────────────────────────────────────
const DATA_SCIENCE_AI_ML_ROADMAP = mainTpl({
  id: 'main-data-science-ai-ml',
  title: 'Data Science & AI/ML Roadmap',
  shortTitle: 'Data Science & AI/ML',
  priority: 'High Priority · AI Track',
  difficulty: 'beginner',
  description:
    'Complete Data Science, Machine Learning, Deep Learning, NLP, Computer Vision, Generative AI & LLMs, and MLOps roadmap grounded in Programming Basics, Python, SQL, Discrete Mathematics, DSA, Data Analysis, Statistics, plus full practice problems & capstones.',
  careerRoles: ['Data Scientist', 'ML Engineer', 'AI Engineer', 'NLP Engineer'],
  tags: ['data-science', 'ai', 'ml', 'deep-learning', 'nlp', 'computer-vision', 'generative-ai', 'llm', 'mlops', 'python'],
  related: [
    { id: 'main-database-data-engineering', title: 'Database & Data Engineering Roadmap', category: 'Main Roadmaps' },
    { id: 'machine-learning', title: 'Machine Learning', category: 'Data & AI' },
    { id: 'generative-ai', title: 'Generative AI & LLMs', category: 'Data & AI' },
    { id: 'mlops', title: 'MLOps', category: 'Data & AI' },
  ],
  faq: [
    {
      question: 'What order should I follow if I want to become an AI / LLM Engineer quickly?',
      answer:
        'Prioritize Stages 1–3 (Basics, Python, SQL), core statistics from Stages 4 & 7, ML foundations (Stage 8), neural net basics (Stage 9), then dive deep into Generative AI & LLMs (Stage 12) and MLOps (Stage 13). Keep NLP and Computer Vision ready as specializations.',
    },
    {
      question: 'Why are Discrete Math and DSA included?',
      answer:
        'Probability, counting, graphs, logic, and algorithmic complexity underpin feature pipelines, tree/graph ML models, tokenization, attention complexity, and ML Engineer coding interviews.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics', 'Core coding logic, functions, data structures, debugging, file/JSON handling, and testing foundations.'),
    fromTemplateStage('2', 'Python', 'lang-python', 'Complete Python track: comprehensions, generators, typing, pytest, packaging, profiling, and async workflows.'),
    fromTemplateStage('3', 'SQL', 'lang-sql', 'Analytical SQL: joins, aggregations, window functions, CTEs, cohorts, funnels, and query performance.'),
    fromTemplateStage('4', 'Discrete Mathematics', 'discrete-maths', 'Logic, proofs, sets, combinatorics, probability fundamentals, recurrences, graphs, and modular math.'),
    fromTemplateStage('5', 'Data Structures & Algorithms', 'dsa', 'Complete DSA curriculum preparing you for ML Engineer coding screens and efficient data processing.'),
    fromTemplateStage('6', 'Data Analyst', 'data-analyst', 'Spreadsheets, data cleaning, exploratory analysis, KPI design, cohort/funnel analytics, and BI dashboards.'),
    fromTemplateStage('7', 'Data Scientist', 'data-scientist', 'Statistical inference, distributions, hypothesis testing, A/B experimentation, causal intuition, and leakage-free modeling.'),
    fromTemplateStage('8', 'Machine Learning', 'machine-learning', 'Supervised/unsupervised algorithms, bias-variance, ensembles, calibration, evaluation metrics, interpretability, and scikit-learn pipelines.'),
    fromTemplateStage('9', 'Deep Learning', 'deep-learning', 'Autograd, backprop, CNNs, RNNs, attention & Transformers, PyTorch training loops, regularization, and GPU optimization.'),
    fromTemplateStage('10', 'Natural Language Processing (NLP)', 'nlp', 'Text normalization, BPE tokenization, BM25/TF-IDF, embeddings, Transformers, NER, fine-tuning, and retrieval evaluation.'),
    fromTemplateStage('11', 'Computer Vision', 'computer-vision', 'OpenCV, augmentations, classification backbones, object detection (YOLO/DETR), segmentation, mAP/IoU, and ONNX edge export.'),
    fromTemplateStage('12', 'Generative AI & LLMs', 'generative-ai', 'LLM mechanics, prompting, structured JSON outputs, production RAG, reranking, tool-calling agents, guardrails, LoRA, and evals.'),
    fromTemplateStage('13', 'MLOps', 'mlops', 'Data/model versioning (DVC/MLflow), registries, CI quality gates, Docker/FastAPI serving, canary rollouts, and drift monitoring.'),
    stageMod('14', 'Practice Problems, Interview Drills & Capstones', 'Stats/ML math packs, from-scratch NumPy algorithms, ML system design case studies, and 4 production AI/ML capstones.', MAIN_CAPSTONE_TOPICS['main-data-science-ai-ml'](), { difficulty: 'advanced' }),
  ],
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. DevOps & Cloud Engineering Roadmap
// ─────────────────────────────────────────────────────────────────────────────
const DEVOPS_CLOUD_ROADMAP = mainTpl({
  id: 'main-devops-cloud',
  title: 'DevOps & Cloud Engineering Roadmap',
  shortTitle: 'DevOps & Cloud',
  priority: 'Core Career Path',
  difficulty: 'beginner',
  description:
    'Complete DevOps, Cloud & Platform Engineering roadmap spanning Programming Basics, Linux, Git, Computer Networks, Operating Systems, Docker, Cloud Engineering (AWS/Azure/GCP), CI/CD & DevOps, Kubernetes, SRE, Cloud Security, plus hands-on incident labs & capstones.',
  careerRoles: ['DevOps Engineer', 'Cloud Engineer', 'SRE', 'Infrastructure Engineer'],
  tags: ['devops', 'cloud', 'aws', 'azure', 'gcp', 'linux', 'docker', 'kubernetes', 'terraform', 'sre'],
  related: [
    { id: 'main-cybersecurity', title: 'Cybersecurity Roadmap', category: 'Main Roadmaps' },
    { id: 'main-system-design-distributed', title: 'System Design & Distributed Systems Roadmap', category: 'Main Roadmaps' },
    { id: 'kubernetes', title: 'Kubernetes', category: 'Infrastructure' },
    { id: 'sre', title: 'Site Reliability Engineering (SRE)', category: 'Infrastructure' },
  ],
  faq: [
    {
      question: 'Which cloud provider should I learn first?',
      answer:
        'Pick one (AWS is the most widely requested, followed by Azure and GCP) and master core primitives: IAM, VPC networking, compute, managed Postgres, object storage, queues, and Terraform IaC. Those concepts transfer 85%+ directly across clouds.',
    },
    {
      question: 'Do DevOps engineers need strong Linux & Networking?',
      answer:
        'Yes — DNS, TLS, routing, systemd, permissions, inodes, and kernel performance triage solve the vast majority of real cloud and Kubernetes outages.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics', 'Scripting foundations, variables, loops, functions, JSON/YAML parsing, automation logic, and testing.'),
    fromTemplateStage('2', 'Linux Administration', 'linux', 'CLI mastery, permissions, systemd, storage/filesystems, Bash scripting, SSH hardening, and USE performance triage.'),
    fromTemplateStage('3', 'Git & Version Control', 'git', 'GitOps-ready branching, signed commits, PR checks, bisect, revert/hotfix drills, and secret scrubbing.'),
    fromTemplateStage('4', 'Computer Networks', 'computer-networks', 'CIDR/subnetting, routing, NAT, DNS, TCP/UDP, TLS, load balancing, HTTP/2/3, and tcpdump/Wireshark triage.'),
    fromTemplateStage('5', 'Operating Systems', 'operating-systems', 'Processes, threads, cgroups/namespaces, virtual memory, filesystems, I/O scheduling, and kernel fundamentals.'),
    fromTemplateStage('6', 'Docker & Containers', 'docker', 'Dockerfiles, multi-stage builds, non-root hardening, networks, volumes, Compose, Buildx, and OOM troubleshooting.'),
    fromTemplateStage('7', 'Cloud Engineering (AWS / Azure / GCP)', 'cloud-aws-azure-gcp', 'IAM/OIDC, VPC architecture, compute/serverless, managed DBs, queues, Terraform IaC, HA/DR, and FinOps cost optimization.'),
    fromTemplateStage('8', 'DevOps Engineering', 'devops', 'CI/CD pipelines, GitOps, artifact signing/SBOM, secret management, blue-green/canary rollouts, and drift detection.'),
    fromTemplateStage('9', 'Kubernetes', 'kubernetes', 'Pods, Deployments, Services, Ingress, Probes, Helm/Kustomize, HPA, PDB, NetworkPolicy, RBAC, and cluster debugging.'),
    fromTemplateStage('10', 'Site Reliability Engineering (SRE)', 'sre', 'SLIs/SLOs/error budgets, OpenTelemetry, PromQL burn-rate alerts, on-call runbooks, chaos GameDays, and postmortems.'),
    fromTemplateStage('11', 'Cloud Security', 'cloud-security', 'Zero-trust IAM, SCPs/guardrails, KMS encryption, OPA/Checkov policy-as-code, CloudTrail detection, and PSS hardening.'),
    stageMod('12', 'Practice Problems, Incident Labs & Capstones', 'CKA-style live cluster fixes, Terraform state rescues, FinOps case study, and 3 production platform capstones.', MAIN_CAPSTONE_TOPICS['main-devops-cloud'](), { difficulty: 'advanced' }),
  ],
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. Cybersecurity Roadmap
// ─────────────────────────────────────────────────────────────────────────────
const CYBERSECURITY_ROADMAP = mainTpl({
  id: 'main-cybersecurity',
  title: 'Cybersecurity Roadmap',
  shortTitle: 'Cybersecurity',
  priority: 'Core Career Path',
  difficulty: 'beginner',
  description:
    'Complete defensive & offensive Cybersecurity roadmap covering Programming Basics, Computer Networks, Operating Systems, Linux Administration, Security Fundamentals, Ethical Hacking & Pentesting (authorized labs), AppSec, Cloud Security, DFIR, plus CTF-style labs & capstones.',
  careerRoles: ['Security Analyst', 'Penetration Tester', 'Application Security Engineer', 'Security Engineer'],
  tags: ['cybersecurity', 'infosec', 'pentesting', 'appsec', 'cloud-security', 'dfir', 'soc', 'owasp'],
  related: [
    { id: 'main-devops-cloud', title: 'DevOps & Cloud Engineering Roadmap', category: 'Main Roadmaps' },
    { id: 'application-security', title: 'Application Security (AppSec)', category: 'Security' },
    { id: 'ethical-hacking', title: 'Ethical Hacking & Penetration Testing', category: 'Security' },
    { id: 'digital-forensics', title: 'Digital Forensics & Incident Response (DFIR)', category: 'Security' },
  ],
  faq: [
    {
      question: 'Are the pentesting exercises safe and legal to practice?',
      answer:
        'Strictly practice ONLY inside isolated, authorized labs you own or have explicit written permission to test (e.g., local OWASP Juice Shop, DVWA, WebGoat, TryHackMe, or HackTheBox). Never scan or test third-party systems without authorization.',
    },
    {
      question: 'Blue team vs Red team vs AppSec — which should I start with?',
      answer:
        'Everyone starts with Stages 1–5 (networking, OS, Linux, CIA/threat modeling, IAM, crypto). From there, specialize in offensive testing (Stage 6), secure engineering/AppSec (Stage 7), CloudSec (Stage 8), or SOC/DFIR (Stage 9).',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics', 'Scripting and reading source code fluently to automate analysis, spot bugs, and patch vulnerabilities.'),
    fromTemplateStage('2', 'Computer Networks', 'computer-networks', 'Packets, subnetting, DNS, HTTP/TLS, firewalls, proxies, routing, and Wireshark/tcpdump packet analysis.'),
    fromTemplateStage('3', 'Operating Systems', 'operating-systems', 'Processes, memory, privileges, syscalls, Windows/Linux internals, filesystems, and exploit/mitigation fundamentals.'),
    fromTemplateStage('4', 'Linux Administration', 'linux', 'Shell fluency, permissions/capabilities, SSH/firewall hardening, systemd, audit logs, and CIS benchmark checks.'),
    fromTemplateStage('5', 'Cybersecurity Basics', 'cybersecurity-basics', 'CIA/AAA, STRIDE threat modeling, cryptography, MFA/IAM, network defense, patching, and vulnerability triage.'),
    fromTemplateStage('6', 'Ethical Hacking & Penetration Testing', 'ethical-hacking', 'Authorized scoping, recon, enumeration, Burp Suite, OWASP flaws, privesc in isolated VMs, CVSS, and executive reporting.'),
    fromTemplateStage('7', 'Application Security (AppSec)', 'application-security', 'Secure coding, OAuth2/JWT hardening, injection/XSS/CSRF/SSRF defenses, CSP, SAST/SCA/DAST CI gates, and code audits.'),
    fromTemplateStage('8', 'Cloud Security', 'cloud-security', 'Shared responsibility, IAM escalation defense, VPC isolation, KMS, Checkov/OPA policy-as-code, and CloudTrail alerting.'),
    fromTemplateStage('9', 'Digital Forensics & Incident Response (DFIR)', 'digital-forensics', 'Order of volatility, disk imaging, chain of custody, Volatility 3 memory forensics, Windows/Linux artifacts, and timelines.'),
    stageMod('10', 'Practice Problems, Authorized Labs & Capstones', 'SOC/Sigma detection drills, AppSec code audits, DFIR CTF packs, and 3 defensive/DevSecOps portfolio capstones.', MAIN_CAPSTONE_TOPICS['main-cybersecurity'](), { difficulty: 'advanced' }),
  ],
});

// ─────────────────────────────────────────────────────────────────────────────
// 7. Mobile Application Development Roadmap
// ─────────────────────────────────────────────────────────────────────────────
const MOBILE_DEV_ROADMAP = mainTpl({
  id: 'main-mobile-development',
  title: 'Mobile Application Development Roadmap',
  shortTitle: 'Mobile App Development',
  priority: 'Core Career Path',
  difficulty: 'beginner',
  description:
    'Complete Mobile Application Development roadmap spanning Programming Basics, OOP, Java & Kotlin, Android (Jetpack Compose), Swift, iOS (SwiftUI), Cross-Platform (React Native / Flutter), API Design, Backend Development, Database Management & Offline Sync, UI/UX Design, plus practice labs & capstones.',
  careerRoles: ['Android Developer', 'iOS Developer', 'Mobile Application Developer'],
  tags: ['mobile', 'android', 'ios', 'kotlin', 'swift', 'swiftui', 'jetpack-compose', 'flutter', 'react-native'],
  related: [
    { id: 'main-fullstack-developer', title: 'Full-Stack Developer Roadmap', category: 'Main Roadmaps' },
    { id: 'android', title: 'Android Development', category: 'Development' },
    { id: 'ios', title: 'iOS Development', category: 'Development' },
    { id: 'cross-platform', title: 'Cross-Platform Mobile', category: 'Development' },
  ],
  faq: [
    {
      question: 'Should I learn Android, iOS, or Cross-Platform first?',
      answer:
        'All three full tracks are included here. For native Android pick Kotlin + Compose (Stages 3B + 4); for native iOS pick Swift + SwiftUI (Stages 5 + 6); for shipping both fast pick Cross-Platform (Stage 7). Always pair with APIs, offline storage, and UI/UX.',
    },
    {
      question: 'Why does a mobile roadmap include full DBMS + Offline Sync?',
      answer:
        'Great mobile apps remain instant and reliable in subways and airplanes. Stage 10 pairs full relational DB fundamentals with SQLite WAL/FTS5, Room/SQLDelight/SwiftData/Drift, outbox queues, and conflict-resolution sync.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics', 'Core coding logic, data types, control flow, functions, error handling, debugging, and unit testing.'),
    fromTemplateStage('2', 'Object-Oriented Programming', 'oop', 'Classes, interfaces, protocols, SOLID, dependency injection, state patterns, and clean mobile architecture.'),
    fromTemplateStage('3A', 'Java Track (Android Legacy & Core)', 'lang-java', 'Complete Java track for maintaining existing Android codebases, SDK internals, and backend interoperability.'),
    fromTemplateStage('3B', 'Kotlin Track (Modern Android)', 'lang-kotlin', 'Complete Kotlin track: null safety, data/sealed classes, coroutines, Flow, DSLs, and idiomatic architecture.'),
    fromTemplateStage('4', 'Android Development', 'android', 'Jetpack Compose, Material 3, ViewModel/UDF, Navigation, Retrofit/Ktor, Room, Hilt, WorkManager, testing & Play Store release.'),
    fromTemplateStage('5', 'Swift', 'lang-swift', 'Complete Swift 6 track: value types, optionals, protocols, generics, Codable, actors, and strict concurrency.'),
    fromTemplateStage('6', 'iOS Development', 'ios', 'SwiftUI, @Observable, NavigationStack, VoiceOver/Dynamic Type, URLSession, SwiftData, Keychain, UIKit interop, Instruments & App Store.'),
    fromTemplateStage('7', 'Cross-Platform Mobile Development', 'cross-platform', 'React Native / Expo & Flutter architecture, virtualized lists, offline DBs, biometrics, 60/120fps animations, OTA & CI/CD.'),
    fromTemplateStage('8', 'API Design', 'api-design', 'REST/GraphQL mobile BFF contracts, pagination, caching headers, optimistic updates, error envelopes, and versioning.'),
    fromTemplateStage('9', 'Backend Development', 'backend', 'Auth/OAuth2/PKCE, push/webhook triggers, file uploads (presigned URLs), caching, queues, and production security.'),
    fromTemplateStage('10', 'Database Management & Mobile Offline Sync', 'dbms', 'Full relational DBMS curriculum PLUS SQLite WAL/FTS5, Room/SQLDelight/SwiftData/Drift, and Offline-First outbox sync.', MOBILE_STORAGE_TOPICS),
    fromTemplateStage('11', 'UI/UX Design', 'ui-ux', 'Mobile ergonomics, tap targets, IA, prototyping, component tokens, empty/loading/error states, WCAG & usability testing.'),
    stageMod('12', 'Practice Problems, Interview Drills & Capstones', 'Image cache, offline sync, lifecycle debugging, mobile system design, and 3 store-ready mobile capstones.', MAIN_CAPSTONE_TOPICS['main-mobile-development'](), { difficulty: 'advanced' }),
  ],
});

// ─────────────────────────────────────────────────────────────────────────────
// 8. Database & Data Engineering Roadmap
// ─────────────────────────────────────────────────────────────────────────────
const DB_DATA_ENGINEERING_ROADMAP = mainTpl({
  id: 'main-database-data-engineering',
  title: 'Database & Data Engineering Roadmap',
  shortTitle: 'Database & Data Engineering',
  priority: 'Core Career Path',
  difficulty: 'beginner',
  description:
    'Complete Database & Data Engineering roadmap covering Programming Basics, Python, SQL, DBMS internals, Database Administration (DBA), Data Engineering (dbt/Parquet/Spark/Orchestration), Linux, Cloud Engineering, Distributed Systems, Docker, plus tuning/PITR labs & capstones.',
  careerRoles: ['Database Engineer', 'Data Engineer', 'Database Administrator'],
  tags: ['database', 'data-engineering', 'sql', 'dbms', 'dba', 'postgresql', 'dbt', 'spark', 'kafka', 'iceberg'],
  related: [
    { id: 'main-data-science-ai-ml', title: 'Data Science & AI/ML Roadmap', category: 'Main Roadmaps' },
    { id: 'main-backend-developer', title: 'Backend Developer Roadmap', category: 'Main Roadmaps' },
    { id: 'data-engineer', title: 'Data Engineer', category: 'Data & AI' },
    { id: 'database-administration', title: 'Database Administration (DBA)', category: 'Infrastructure' },
  ],
  faq: [
    {
      question: 'How does Database Engineering differ from Data Engineering?',
      answer:
        'Database Engineers & DBAs (Stages 3–5, 7) focus on OLTP reliability, indexing, replication, failover, backups/PITR, and tuning. Data Engineers (Stages 2–3, 6, 8–9) build analytical warehouses, lakehouses, dbt models, CDC/Kafka streams, and orchestrated batch pipelines. This roadmap covers both end-to-end.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics', 'Core coding logic, data parsing, file/CSV/JSON handling, automation, error handling, and unit testing.'),
    fromTemplateStage('2', 'Python', 'lang-python', 'Complete Python track for ETL scripting, PySpark/Polars, testing, typing, packaging, and memory profiling.'),
    fromTemplateStage('3', 'SQL', 'lang-sql', 'Complete SQL mastery: joins, window functions, CTEs, gaps-and-islands, recursive queries, DML/DDL, and tuning.'),
    fromTemplateStage('4', 'DBMS', 'dbms', 'ER design, relational algebra, normalization, B+/LSM indexing, ACID, locking, isolation levels, recovery & NoSQL.'),
    fromTemplateStage('5', 'Database Administration (DBA)', 'database-administration', 'Streaming replication, PgBouncer pooling, PITR backups, vacuum/bloat, pg_stat_statements tuning, and major upgrades.'),
    fromTemplateStage('6', 'Data Engineer', 'data-engineer', 'OLTP vs OLAP, dimensional modeling (SCD2), ETL/ELT, dbt, Parquet/Iceberg, Airflow/Dagster, Spark, CDC & data contracts.'),
    fromTemplateStage('7', 'Linux Administration', 'linux', 'Filesystems, I/O tuning, systemd, Bash automation, storage diagnostics (iostat/vmstat), and host hardening.'),
    fromTemplateStage('8', 'Cloud Engineering (AWS / Azure / GCP)', 'cloud-aws-azure-gcp', 'Object storage/data lakes, IAM/KMS governance, managed warehouses/RDS, VPC isolation, Terraform, and FinOps.'),
    fromTemplateStage('9', 'Distributed Systems', 'distributed-systems', 'Partitioning, replication, consensus (Raft), quorum consistency, CAP/PACELC, outbox, and exactly-once-effect semantics.'),
    fromTemplateStage('10', 'Docker & Containers', 'docker', 'Containerizing dbt/Airflow/Spark jobs, local Postgres+Kafka Compose stacks, resource limits, and CI testing.'),
    stageMod('11', 'Practice Problems, Ops Labs & Capstones', '20 advanced SQL drills, dimensional modeling cases, EXPLAIN/PITR rescues, and 3 data platform & HA Postgres capstones.', MAIN_CAPSTONE_TOPICS['main-database-data-engineering'](), { difficulty: 'advanced' }),
  ],
});

// ─────────────────────────────────────────────────────────────────────────────
// 9. System Design & Distributed Systems Roadmap
// ─────────────────────────────────────────────────────────────────────────────
const SYSTEM_DESIGN_DISTRIBUTED_ROADMAP = mainTpl({
  id: 'main-system-design-distributed',
  title: 'System Design & Distributed Systems Roadmap',
  shortTitle: 'System Design & Distributed',
  priority: 'Senior / Architect Track',
  difficulty: 'intermediate',
  description:
    'Complete architecture roadmap progressing from Programming Basics, OOP, DSA, DBMS, Operating Systems, and Computer Networks into Backend Development, API Design, High-Level System Design, Distributed Systems internals, Cloud Engineering, SRE, plus a 12-system interview gauntlet & Raft/queue capstones.',
  careerRoles: ['Software Architect', 'System Design Engineer', 'Distributed Systems Engineer'],
  tags: ['system-design', 'distributed-systems', 'architecture', 'scalability', 'consensus', 'raft', 'kafka', 'sre'],
  related: [
    { id: 'main-backend-developer', title: 'Backend Developer Roadmap', category: 'Main Roadmaps' },
    { id: 'main-devops-cloud', title: 'DevOps & Cloud Engineering Roadmap', category: 'Main Roadmaps' },
    { id: 'system-design', title: 'System Design', category: 'Specialized' },
    { id: 'distributed-systems', title: 'Distributed Systems', category: 'Specialized' },
  ],
  faq: [
    {
      question: 'Why start System Design with OS, Networks, and DBMS?',
      answer:
        'Real architectural tradeoffs come directly from physics and fundamentals: disk vs RAM vs network RTT, TCP/TLS head-of-line blocking, page cache/fsync durability, B+ tree vs LSM write amplification, and lock contention.',
    },
    {
      question: 'Should I code distributed primitives or only draw diagrams?',
      answer:
        'Do both. Building a Raft KV store, consistent hashing ring, quorum store, and distributed job queue (Stage 13) builds deeper intuition than memorizing architecture buzzwords.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics', 'Foundational coding clarity, complexity intuition, testing, and debugging habits.'),
    fromTemplateStage('2', 'Object-Oriented Programming', 'oop', 'Clean module boundaries, interfaces, SOLID, domain modeling, and low-level design extensibility.'),
    fromTemplateStage('3', 'Data Structures & Algorithms', 'dsa', 'Hash rings, Bloom filters, Tries, heaps, graphs, LRU/LFU, and asymptotic performance reasoning.'),
    fromTemplateStage('4', 'DBMS', 'dbms', 'Storage engines, indexing, ACID, isolation anomalies, concurrency control, crash recovery, and distributed DBs.'),
    fromTemplateStage('5', 'Operating Systems', 'operating-systems', 'Processes/threads, page cache, epoll/async I/O, virtual memory, fsync durability, and synchronization.'),
    fromTemplateStage('6', 'Computer Networks', 'computer-networks', 'Latency realities, DNS, Anycast, TCP congestion, TLS, HTTP/2/3, proxies, and packet-loss diagnosis.'),
    fromTemplateStage('7', 'Backend Development', 'backend', 'Stateless/stateful services, caching, async workers, search, multi-tenancy, resilience, and observability.'),
    fromTemplateStage('8', 'API Design', 'api-design', 'Contracts, pagination, idempotency, versioning, REST/GraphQL/gRPC tradeoffs, and webhook guarantees.'),
    fromTemplateStage('9', 'System Design', 'system-design', 'Capacity math, CDNs, L4/L7 balancing, caching failure modes, sharding, Kafka queues, rate limiters & case studies.'),
    fromTemplateStage('10', 'Distributed Systems', 'distributed-systems', 'Partial failures, clocks, linearizability vs eventual, Raft/Paxos, quorum Dynamo, CRDTs, sagas & fencing tokens.'),
    fromTemplateStage('11', 'Cloud Engineering (AWS / Azure / GCP)', 'cloud-aws-azure-gcp', 'Multi-AZ/multi-region topologies, managed services vs self-hosted tradeoffs, IaC, and cost modeling.'),
    fromTemplateStage('12', 'Site Reliability Engineering (SRE)', 'sre', 'SLOs, error budgets, graceful degradation, backpressure, load shedding, chaos GameDays, and postmortems.'),
    stageMod('13', 'Practice Problems, Design Gauntlet & Capstones', '12-system architecture gauntlet, red-teaming drills, 6 RFCs/ADRs, and 3 from-scratch distributed systems capstones.', MAIN_CAPSTONE_TOPICS['main-system-design-distributed'](), { difficulty: 'advanced' }),
  ],
});

// ─────────────────────────────────────────────────────────────────────────────
// 10. Software Testing & Quality Engineering Roadmap
// ─────────────────────────────────────────────────────────────────────────────
const SOFTWARE_TESTING_QA_ROADMAP = mainTpl({
  id: 'main-software-testing-qa',
  title: 'Software Testing & Quality Engineering Roadmap',
  shortTitle: 'Software Testing & QA',
  priority: 'Core Career Path',
  difficulty: 'beginner',
  description:
    'Complete QA, Test Automation & SDET roadmap spanning Programming Basics, Java & Python, OOP, DBMS, Git, Software Engineering, Manual Testing & QA, Automation Testing & SDET (Playwright/API/Flake-free CI), API Design, DevOps Engineering, plus SDET coding drills & capstones.',
  careerRoles: ['QA Engineer', 'Test Automation Engineer', 'SDET', 'Quality Engineer'],
  tags: ['qa', 'testing', 'sdet', 'automation', 'playwright', 'selenium', 'api-testing', 'devops', 'java', 'python'],
  related: [
    { id: 'main-software-engineer', title: 'Software Engineer Roadmap', category: 'Main Roadmaps' },
    { id: 'main-devops-cloud', title: 'DevOps & Cloud Engineering Roadmap', category: 'Main Roadmaps' },
    { id: 'manual-testing', title: 'Manual Testing & QA', category: 'Design & Quality' },
    { id: 'automation-testing', title: 'Automation Testing & SDET', category: 'Design & Quality' },
  ],
  faq: [
    {
      question: 'Should I choose Java or Python for Test Automation?',
      answer:
        'Both full tracks are included! Java pairs heavily with enterprise Selenium/REST Assured/TestNG teams; Python shines with pytest, API suites, data validation, and fast Playwright scripting. TypeScript + Playwright is also covered directly inside Stage 8.',
    },
    {
      question: 'How do I transition from Manual QA to SDET?',
      answer:
        'Pair strong Manual test design (Stage 7) with one language (Stage 2A/2B), OOP Page Objects/fixtures (Stage 3), SQL verification (Stage 4), API automation (Stages 8–9), and parallel sharded CI pipelines (Stage 10).',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics', 'Variables, loops, functions, assertions, debugging, JSON/CSV handling, and unit testing habits.'),
    fromTemplateStage('2A', 'Java Track (Selenium / REST Assured / JUnit)', 'lang-java', 'Complete Java track for enterprise QA automation, OOP frameworks, Collections, Streams, and concurrency.'),
    fromTemplateStage('2B', 'Python Track (pytest / Playwright / API)', 'lang-python', 'Complete Python track for pytest fixtures, API checks, data validation, scripting, and automation.'),
    fromTemplateStage('3', 'Object-Oriented Programming', 'oop', 'Clean framework design: Page Objects, fixtures, Factory/Builder test data patterns, and SOLID maintainability.'),
    fromTemplateStage('4', 'DBMS', 'dbms', 'SQL verification, data integrity checks, migrations parity, ACID concurrency edge cases, and test-data seeding.'),
    fromTemplateStage('5', 'Git & Version Control', 'git', 'PR reviews, test branch strategies, bisecting regressions, hooks, and CI-triggered test suites.'),
    fromTemplateStage('6', 'Software Engineering', 'software-engineering', 'SDLC, shift-left testing, TDD/BDD specs, acceptance criteria, defect lifecycle, and release governance.'),
    fromTemplateStage('7', 'Manual Testing & QA', 'manual-testing', 'Testing pyramid, BVA/ECP/decision/state tables, exploratory charters, DevTools, Postman, bug reports & test plans.'),
    fromTemplateStage('8', 'Automation Testing & SDET', 'automation-testing', 'Playwright/WebDriver architecture, resilient locators, fixtures, API automation, flake elimination, visual/a11y & k6.'),
    fromTemplateStage('9', 'API Design', 'api-design', 'HTTP contracts, OpenAPI validation, auth/tenant matrices, pagination/idempotency, GraphQL/gRPC & webhook testing.'),
    fromTemplateStage('10', 'DevOps Engineering', 'devops', 'CI/CD quality gates, sharded test execution, ephemeral preview envs, artifact/trace storage & rollout probes.'),
    stageMod('11', 'Practice Problems, SDET Drills & Capstones', '15 SDET coding drills, test-case design gauntlets, flake rescues, non-functional packs, and 3 QA/SDET capstones.', MAIN_CAPSTONE_TOPICS['main-software-testing-qa'](), { difficulty: 'advanced' }),
  ],
});

export const MAIN_ROADMAP_TEMPLATES = [
  SOFTWARE_ENGINEER_ROADMAP,
  BACKEND_DEVELOPER_ROADMAP,
  FULLSTACK_DEVELOPER_ROADMAP,
  DATA_SCIENCE_AI_ML_ROADMAP,
  DEVOPS_CLOUD_ROADMAP,
  CYBERSECURITY_ROADMAP,
  MOBILE_DEV_ROADMAP,
  DB_DATA_ENGINEERING_ROADMAP,
  SYSTEM_DESIGN_DISTRIBUTED_ROADMAP,
  SOFTWARE_TESTING_QA_ROADMAP,
  ...MORE_MAIN_ROADMAP_TEMPLATES,
];

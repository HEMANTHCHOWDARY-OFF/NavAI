/**
 * Next 10 Important Main Technology Roadmaps (11-20)
 * Complements the core 10 Main Roadmaps to cover 20 high-demand tech career paths
 * with complete subtopics, supplemental deep dives, stage practice problems, and capstones.
 */

import { FOUNDATIONS_TEMPLATES } from '../foundations.js';
import { LANGUAGES_TEMPLATES } from '../languages.js';
import { DEVELOPMENT_TEMPLATES } from '../development.js';
import { DATA_AND_AI_TEMPLATES } from '../dataAndAi.js';
import { INFRASTRUCTURE_TEMPLATES } from '../infrastructure.js';
import { SECURITY_TEMPLATES } from '../security.js';
import { SPECIALIZED_TEMPLATES } from '../specialized.js';
import { DESIGN_AND_QUALITY_TEMPLATES } from '../designAndQuality.js';
import { SAP_TEMPLATES } from '../sap.js';
import {
  buildTemplateMap,
  extractTemplateTopics,
  stageMod,
  mainTpl,
} from './helpers.js';
import { HTML_CSS_EXTRA_TOPICS } from './extras.js';
import {
  GENAI_AGENTS_EXTRA_TOPICS,
  DATA_STORYTELLING_PM_EXTRA_TOPICS,
  CRYPTOGRAPHY_WEB3_EXTRA_TOPICS,
  GRAPHICS_MATH_EXTRA_TOPICS,
} from './extrasExtended.js';
import { STAGE_PRACTICE_PROBLEMS } from './stagePractice.js';
import { MORE_CAPSTONE_TOPICS } from './capstonesExtended.js';

const ALL_BASE_TEMPLATES = [
  ...FOUNDATIONS_TEMPLATES,
  ...LANGUAGES_TEMPLATES,
  ...DEVELOPMENT_TEMPLATES,
  ...DATA_AND_AI_TEMPLATES,
  ...INFRASTRUCTURE_TEMPLATES,
  ...SECURITY_TEMPLATES,
  ...SPECIALIZED_TEMPLATES,
  ...DESIGN_AND_QUALITY_TEMPLATES,
  ...SAP_TEMPLATES,
];

const BASE_MAP = buildTemplateMap(ALL_BASE_TEMPLATES);

function getPractice(slug) {
  const fn = STAGE_PRACTICE_PROBLEMS[slug];
  return fn ? [fn()] : [];
}

function fromTemplateStage(stageCode, stageTitle, sourceId, description, extras = [], practiceSlug = sourceId) {
  const source = BASE_MAP.get(sourceId);
  const baseTopics = extractTemplateTopics(source);
  return stageMod(
    stageCode,
    stageTitle,
    description || source?.description || `Complete ${stageTitle} concepts, subtopics, and practice problems.`,
    [...baseTopics, ...(Array.isArray(extras) ? extras : []), ...getPractice(practiceSlug)],
    { sourceIds: [sourceId] }
  );
}

function customStage(stageCode, stageTitle, description, topics, practiceSlug, sourceIds = []) {
  return stageMod(
    stageCode,
    stageTitle,
    description,
    [...topics, ...getPractice(practiceSlug)],
    { sourceIds }
  );
}

const isHtmlCssTopic = (topic) =>
  /\b(html|css|flexbox|grid|accessibility|a11y|wcag|styling systems|tailwind|design tokens)\b/i.test(
    String(topic.title || '')
  );

const FRONTEND_TPL = BASE_MAP.get('frontend');
const HTML_CSS_TOPICS = [
  ...extractTemplateTopics(FRONTEND_TPL, isHtmlCssTopic),
  ...HTML_CSS_EXTRA_TOPICS,
];
const REACT_APP_TOPICS = extractTemplateTopics(FRONTEND_TPL, (t) => !isHtmlCssTopic(t));

// 11. Frontend Developer Roadmap
const FRONTEND_DEVELOPER_ROADMAP = mainTpl({
  id: 'main-frontend-developer',
  title: 'Frontend Developer Roadmap',
  shortTitle: 'Frontend Developer',
  priority: 'High Priority',
  difficulty: 'beginner',
  description:
    'Complete standalone Frontend Developer career path spanning Programming Basics, JavaScript, semantic HTML & modern CSS, TypeScript, React & Web Vitals, UI/UX & Accessibility, API integration, Git, Software Engineering, plus machine-coding drills & portfolio capstones.',
  careerRoles: ['Frontend Developer', 'UI Engineer', 'React Developer', 'Web Engineer'],
  tags: ['frontend', 'react', 'javascript', 'typescript', 'html', 'css', 'accessibility', 'web-vitals'],
  related: [
    { id: 'main-fullstack-developer', title: 'Full-Stack Developer Roadmap', category: 'Main Roadmaps' },
    { id: 'main-ui-ux-design-engineer', title: 'UI/UX & Product Design Engineering Roadmap', category: 'Main Roadmaps' },
    { id: 'frontend', title: 'Frontend Development', category: 'Development' },
  ],
  faq: [
    {
      question: 'How is this different from the Full-Stack Developer Roadmap?',
      answer:
        'It strips out backend servers, Java/Python, Docker, and cloud ops to go deep on browser craft: semantic HTML/CSS, accessibility, JS/TS internals, React performance, UI/UX usability, and client-side machine coding.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics'),
    fromTemplateStage('2', 'JavaScript', 'lang-javascript'),
    customStage('3', 'HTML & Modern CSS', 'Semantic HTML5, responsive media, box model, Flexbox, CSS Grid, Subgrid, animations, design tokens, Tailwind, and WCAG accessibility.', HTML_CSS_TOPICS, 'html-css', ['frontend']),
    fromTemplateStage('4', 'TypeScript', 'lang-typescript'),
    customStage('5', 'React, State, Testing & Performance', 'DOM/Browser APIs, React core, routing, TanStack Query, client state, Vitest/Playwright, Web Vitals, frontend security, SSR/RSC, i18n, PWAs & telemetry.', REACT_APP_TOPICS, 'frontend', ['frontend']),
    fromTemplateStage('6', 'UI/UX Design', 'ui-ux'),
    fromTemplateStage('7', 'API Design (Client Integration)', 'api-design'),
    fromTemplateStage('8', 'Git & Version Control', 'git'),
    fromTemplateStage('9', 'Software Engineering', 'software-engineering'),
    stageMod('10', 'Practice Problems, Machine Coding & Capstones', 'Timed React/JS machine-coding sprints, Web Vitals & a11y rescues, and 3 frontend portfolio capstones.', MORE_CAPSTONE_TOPICS['main-frontend-developer'](), { difficulty: 'advanced' }),
  ],
});

// 12. Generative AI & LLM Engineer Roadmap
const GENAI_LLM_ENGINEER_ROADMAP = mainTpl({
  id: 'main-genai-llm-engineer',
  title: 'Generative AI & LLM Engineer Roadmap',
  shortTitle: 'GenAI & LLM Engineer',
  priority: 'High Priority · AI Track',
  difficulty: 'intermediate',
  description:
    'Production AI engineering path from Python, Math, ML/DL, and NLP into Generative AI & LLMs, Vector DBs & hybrid search, MCP/Agent architectures, inference optimization (vLLM/quantization), safety/red-teaming, API/Backend serving, and MLOps.',
  careerRoles: ['Generative AI Engineer', 'LLM Engineer', 'AI Application Engineer', 'Applied AI Engineer'],
  tags: ['genai', 'llm', 'rag', 'agents', 'mcp', 'vllm', 'ai-engineer', 'embeddings', 'evals'],
  related: [
    { id: 'main-data-science-ai-ml', title: 'Data Science & AI/ML Roadmap', category: 'Main Roadmaps' },
    { id: 'main-backend-developer', title: 'Backend Developer Roadmap', category: 'Main Roadmaps' },
    { id: 'generative-ai', title: 'Generative AI & LLMs', category: 'Data & AI' },
  ],
  faq: [
    {
      question: 'Do I need to train LLMs from scratch to be an LLM Engineer?',
      answer:
        'No. Production AI engineers focus far more on retrieval quality (hybrid RAG + reranking), structured outputs, deterministic evals, tool/MCP agents, latency/cost routing, safety guardrails, and occasionally LoRA fine-tuning.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics'),
    fromTemplateStage('2', 'Python', 'lang-python'),
    fromTemplateStage('3', 'Discrete Mathematics', 'discrete-maths'),
    fromTemplateStage('4', 'Machine Learning', 'machine-learning'),
    fromTemplateStage('5', 'Deep Learning & Transformers', 'deep-learning'),
    fromTemplateStage('6', 'Natural Language Processing (NLP)', 'nlp'),
    fromTemplateStage('7', 'Generative AI, RAG & LLMs', 'generative-ai', 'Full LLM engineering track PLUS vector DBs at scale, production MCP/agents, vLLM/quantization inference ops, and AI safety/red-teaming.', GENAI_AGENTS_EXTRA_TOPICS),
    fromTemplateStage('8', 'API Design', 'api-design'),
    fromTemplateStage('9', 'Backend Development', 'backend'),
    fromTemplateStage('10', 'MLOps & Evaluation Ops', 'mlops'),
    stageMod('11', 'Practice Problems, Eval Labs & Capstones', 'RAG/agent design cases, latency/cost optimization, red-teaming audits, and 3 evaluated GenAI capstones.', MORE_CAPSTONE_TOPICS['main-genai-llm-engineer'](), { difficulty: 'advanced' }),
  ],
});

// 13. Data Analyst & Business Intelligence Roadmap
const DATA_ANALYST_BI_ROADMAP = mainTpl({
  id: 'main-data-analyst-bi',
  title: 'Data Analyst & Business Intelligence Roadmap',
  shortTitle: 'Data Analyst & BI',
  priority: 'Core Career Path',
  difficulty: 'beginner',
  description:
    'Complete analytics and BI career path from SQL, Python, and statistics through exploratory analysis, KPI trees, dashboards, A/B experimentation, relational modeling, dbt analytics engineering, and executive data storytelling.',
  careerRoles: ['Data Analyst', 'BI Analyst', 'Business Intelligence Developer', 'Analytics Engineer'],
  tags: ['data-analyst', 'bi', 'analytics', 'sql', 'python', 'power-bi', 'tableau', 'dbt', 'statistics'],
  related: [
    { id: 'main-data-science-ai-ml', title: 'Data Science & AI/ML Roadmap', category: 'Main Roadmaps' },
    { id: 'main-database-data-engineering', title: 'Database & Data Engineering Roadmap', category: 'Main Roadmaps' },
    { id: 'data-analyst', title: 'Data Analyst', category: 'Data & AI' },
  ],
  faq: [
    {
      question: 'What differentiates a top Data Analyst from an average one?',
      answer:
        'SQL fluency + clean dimensional data + sharp business framing. Anyone can plot a chart; standout analysts catch data leakage/bad tracking, diagnose why a metric moved, and drive clear executive decisions.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics'),
    fromTemplateStage('2', 'SQL (Analytics Core)', 'lang-sql'),
    fromTemplateStage('3', 'Python for Analytics', 'lang-python'),
    fromTemplateStage('4', 'Discrete Math & Probability Foundations', 'discrete-maths'),
    fromTemplateStage('5', 'Data Analyst & BI Dashboards', 'data-analyst'),
    fromTemplateStage('6', 'Statistics & Experimentation (Data Science Core)', 'data-scientist'),
    fromTemplateStage('7', 'DBMS & Schema Literacy', 'dbms'),
    fromTemplateStage('8', 'Analytics Engineering (dbt & Modeling)', 'data-engineer'),
    fromTemplateStage('9', 'Technical Writing & Data Storytelling', 'technical-writing'),
    stageMod('10', 'Practice Problems, Case Studies & Capstones', '20 business SQL drills, dashboard teardowns, churn root-cause cases, and 3 BI/analytics capstones.', MORE_CAPSTONE_TOPICS['main-data-analyst-bi'](), { difficulty: 'intermediate' }),
  ],
});

// 14. Platform & Site Reliability Engineering (SRE) Roadmap
const PLATFORM_SRE_ROADMAP = mainTpl({
  id: 'main-platform-sre',
  title: 'Platform & Site Reliability Engineering (SRE) Roadmap',
  shortTitle: 'Platform & SRE',
  priority: 'Senior / Infra Track',
  difficulty: 'intermediate',
  description:
    'Deep infrastructure reliability track built on Go, Linux internals, OS, networking, Docker, Kubernetes, distributed systems, SLO/burn-rate observability, internal developer platforms, chaos engineering, and cloud security.',
  careerRoles: ['SRE', 'Platform Engineer', 'Production Engineer', 'Reliability Engineer'],
  tags: ['sre', 'platform-engineering', 'go', 'linux', 'kubernetes', 'observability', 'chaos', 'reliability'],
  related: [
    { id: 'main-devops-cloud', title: 'DevOps & Cloud Engineering Roadmap', category: 'Main Roadmaps' },
    { id: 'main-system-design-distributed', title: 'System Design & Distributed Systems Roadmap', category: 'Main Roadmaps' },
    { id: 'sre', title: 'Site Reliability Engineering (SRE)', category: 'Infrastructure' },
  ],
  faq: [
    {
      question: 'Why Go instead of only Bash/YAML for SRE?',
      answer:
        'Kubernetes, Prometheus, Terraform, Docker, and OpenTelemetry are all written in Go. Learning Go lets you build reliable operators, exporters, CLIs, and internal platform tooling instead of brittle glue scripts.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics'),
    fromTemplateStage('2', 'Go (Golang)', 'lang-go'),
    fromTemplateStage('3', 'Linux Administration', 'linux'),
    fromTemplateStage('4', 'Operating Systems', 'operating-systems'),
    fromTemplateStage('5', 'Computer Networks', 'computer-networks'),
    fromTemplateStage('6', 'Docker & Containers', 'docker'),
    fromTemplateStage('7', 'Kubernetes', 'kubernetes'),
    fromTemplateStage('8', 'Distributed Systems', 'distributed-systems'),
    fromTemplateStage('9', 'Site Reliability Engineering (SRE)', 'sre'),
    fromTemplateStage('10', 'DevOps & Platform Delivery', 'devops'),
    fromTemplateStage('11', 'Cloud Security', 'cloud-security'),
    stageMod('12', 'Practice Problems, Incident Labs & Capstones', '8 live outage simulations, Go tooling drills, SLO/capacity reviews, and 3 IDP/Operator capstones.', MORE_CAPSTONE_TOPICS['main-platform-sre'](), { difficulty: 'advanced' }),
  ],
});

// 15. Embedded Systems, IoT & Firmware Engineer Roadmap
const EMBEDDED_IOT_ROADMAP = mainTpl({
  id: 'main-embedded-iot-engineer',
  title: 'Embedded Systems, IoT & Firmware Engineer Roadmap',
  shortTitle: 'Embedded & IoT',
  priority: 'Systems & Hardware Track',
  difficulty: 'intermediate',
  description:
    'Complete hardware-to-cloud systems track covering C, C++, Computer Architecture, OS/RTOS internals, MCU firmware & buses (UART/SPI/I2C/DMA), IoT edge connectivity (MQTT/BLE/OTA), networking, embedded Linux, security, and hardware-ready capstones.',
  careerRoles: ['Embedded Systems Engineer', 'Firmware Engineer', 'IoT Engineer', 'Systems Software Engineer'],
  tags: ['embedded', 'firmware', 'iot', 'c', 'cpp', 'rtos', 'freertos', 'mqtt', 'hardware', 'microcontroller'],
  related: [
    { id: 'main-software-engineer', title: 'Software Engineer Roadmap', category: 'Main Roadmaps' },
    { id: 'embedded-systems', title: 'Embedded Systems', category: 'Specialized' },
    { id: 'iot', title: 'Internet of Things (IoT)', category: 'Specialized' },
  ],
  faq: [
    {
      question: 'Can I follow this roadmap before owning expensive hardware?',
      answer:
        'Yes — start with C, C++, Computer Architecture, and QEMU/Wokwi/Renode simulators, then grab an inexpensive ESP32 or STM32 Nucleo board and a ~$15 USB logic analyzer to master real waveforms.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics'),
    fromTemplateStage('2', 'C Programming (Firmware Core)', 'lang-c'),
    fromTemplateStage('3', 'C++ (Modern Embedded C++)', 'lang-cpp'),
    fromTemplateStage('4', 'Computer Architecture', 'computer-architecture'),
    fromTemplateStage('5', 'Operating Systems & RTOS Concepts', 'operating-systems'),
    fromTemplateStage('6', 'Embedded Systems & Drivers', 'embedded-systems'),
    fromTemplateStage('7', 'Internet of Things (IoT)', 'iot'),
    fromTemplateStage('8', 'Computer Networks', 'computer-networks'),
    fromTemplateStage('9', 'Linux Administration (Embedded Linux)', 'linux'),
    fromTemplateStage('10', 'Cybersecurity Basics (Device Security)', 'cybersecurity-basics'),
    stageMod('11', 'Practice Problems, Firmware Labs & Capstones', 'Bitwise C/RTOS drills, battery budgets, threat models, and 3 firmware/bootloader/gateway capstones.', MORE_CAPSTONE_TOPICS['main-embedded-iot-engineer'](), { difficulty: 'advanced' }),
  ],
});

// 16. Game Development & Real-Time Graphics Roadmap
const GAME_DEV_ROADMAP = mainTpl({
  id: 'main-game-developer',
  title: 'Game Development & Real-Time Graphics Roadmap',
  shortTitle: 'Game Development',
  priority: 'Interactive & Graphics Track',
  difficulty: 'beginner',
  description:
    'Complete game engineering roadmap combining C++ (Unreal/Engine), C# (Unity/Godot), OOP, 3D linear algebra & quaternions, DSA, CPU/cache architecture, shaders/PBR/physics/netcode, Game Design, AR/VR Spatial Computing, UI/UX, and shippable vertical-slice capstones.',
  careerRoles: ['Game Developer', 'Gameplay Engineer', 'Unity / Unreal Developer', 'Graphics / XR Engineer'],
  tags: ['game-dev', 'unity', 'unreal', 'godot', 'cpp', 'csharp', 'shaders', 'graphics', 'xr', 'ar-vr'],
  related: [
    { id: 'main-software-engineer', title: 'Software Engineer Roadmap', category: 'Main Roadmaps' },
    { id: 'game-development', title: 'Game Development', category: 'Specialized' },
    { id: 'ar-vr', title: 'AR / VR & Spatial Computing', category: 'Specialized' },
  ],
  faq: [
    {
      question: 'Should I start with Unity (C#), Godot, or Unreal (C++)?',
      answer:
        'For rapid indie/mobile/2D+3D iteration pick Godot or Unity (C#, Stage 2B). For AAA, heavy 3D rendering, or engine programming pick Unreal / C++ (Stage 2A). Core 3D math, shaders, physics, and frame-time profiling transfer across every engine.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics'),
    fromTemplateStage('2A', 'C++ Track (Unreal / Custom Engines)', 'lang-cpp'),
    fromTemplateStage('2B', 'C# & .NET Track (Unity / Godot)', 'lang-csharp'),
    fromTemplateStage('3', 'Object-Oriented Programming', 'oop'),
    fromTemplateStage('4', 'Discrete Mathematics', 'discrete-maths'),
    fromTemplateStage('5', 'Data Structures & Algorithms', 'dsa'),
    fromTemplateStage('6', 'Computer Architecture (Cache & SIMD)', 'computer-architecture'),
    fromTemplateStage('7', 'Game Development, 3D Math, Shaders & Netcode', 'game-development', 'Complete Game Development curriculum PLUS dedicated 3D math/quaternions, rendering/PBR shaders, and physics/ECS/multiplayer netcode modules.', GRAPHICS_MATH_EXTRA_TOPICS),
    fromTemplateStage('8', 'AR / VR & Spatial Computing', 'ar-vr'),
    fromTemplateStage('9', 'UI/UX Design (HUD & Player Comfort)', 'ui-ux'),
    fromTemplateStage('10', 'Git & Version Control', 'git'),
    stageMod('11', 'Practice Problems, Engine Labs & Capstones', 'Math/physics coding packs, RenderDoc shader labs, game-feel audits, and 3 playable vertical-slice capstones.', MORE_CAPSTONE_TOPICS['main-game-developer'](), { difficulty: 'advanced' }),
  ],
});

// 17. Product Management & Tech Leadership Roadmap
const PRODUCT_MANAGEMENT_ROADMAP = mainTpl({
  id: 'main-product-management',
  title: 'Product Management & Tech Leadership Roadmap',
  shortTitle: 'Product Management',
  priority: 'Product & Strategy Track',
  difficulty: 'beginner',
  description:
    'Complete Product Manager & Technical PM track spanning customer discovery, PRDs, prioritization, UX & accessibility, analytics/SQL/experimentation, growth loops & SaaS pricing, technical fluency (APIs/System Design), executive roadmapping, and AI Product Management.',
  careerRoles: ['Product Manager', 'Technical PM', 'Product Owner', 'Associate PM'],
  tags: ['product-management', 'pm', 'technical-pm', 'strategy', 'growth', 'ux', 'analytics', 'ai-product'],
  related: [
    { id: 'main-data-analyst-bi', title: 'Data Analyst & Business Intelligence Roadmap', category: 'Main Roadmaps' },
    { id: 'main-ui-ux-design-engineer', title: 'UI/UX & Product Design Engineering Roadmap', category: 'Main Roadmaps' },
    { id: 'product-management', title: 'Product Management', category: 'Design & Quality' },
  ],
  faq: [
    {
      question: 'Do Product Managers need to write production code?',
      answer:
        'No — but understanding software delivery, APIs, databases, system tradeoffs, metrics, and AI evaluation lets you write sharper specs, earn engineering trust, and ship far better products.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Software Engineering & Delivery', 'software-engineering'),
    fromTemplateStage('2', 'UI/UX Design & Discovery', 'ui-ux'),
    fromTemplateStage('3', 'Data Analysis & Metrics', 'data-analyst'),
    fromTemplateStage('4', 'Product Management, Growth & AI Strategy', 'product-management', 'Core Product Management curriculum PLUS growth loops/monetization, executive roadmapping/alignment, and AI Product Management & eval governance.', DATA_STORYTELLING_PM_EXTRA_TOPICS),
    fromTemplateStage('5', 'Technical Writing & Clear Specs', 'technical-writing'),
    fromTemplateStage('6', 'API Design Literacy', 'api-design'),
    fromTemplateStage('7', 'System Design Literacy', 'system-design'),
    stageMod('8', 'Practice Problems, Case Studies & Capstones', '20+ PM product-sense/metrics/tech/AI mock cases and 4 hiring-manager-ready product portfolio capstones.', MORE_CAPSTONE_TOPICS['main-product-management'](), { difficulty: 'intermediate' }),
  ],
});

// 18. UI/UX & Product Design Engineering Roadmap
const UI_UX_DESIGN_ENGINEER_ROADMAP = mainTpl({
  id: 'main-ui-ux-design-engineer',
  title: 'UI/UX & Product Design Engineering Roadmap',
  shortTitle: 'UI/UX & Design Engineer',
  priority: 'Design & Systems Track',
  difficulty: 'beginner',
  description:
    'Hybrid product design and design-engineering track bridging human-centered UX, Figma systems, and WCAG accessibility directly into semantic HTML, modern CSS, JavaScript/TypeScript, React component architecture, docs-as-code systems, and visual QA.',
  careerRoles: ['UI/UX Designer', 'Product Designer', 'Design Engineer', 'Design Systems Engineer'],
  tags: ['ui-ux', 'design-systems', 'design-engineer', 'figma', 'css', 'accessibility', 'react'],
  related: [
    { id: 'main-frontend-developer', title: 'Frontend Developer Roadmap', category: 'Main Roadmaps' },
    { id: 'main-product-management', title: 'Product Management & Tech Leadership Roadmap', category: 'Main Roadmaps' },
    { id: 'ui-ux', title: 'UI/UX Design', category: 'Design & Quality' },
  ],
  faq: [
    {
      question: 'Why combine UI/UX with HTML, CSS, React, and Testing?',
      answer:
        'Design Engineers who prototype in real code, own accessible design tokens, and write living component docs eliminate handoff drift and command some of the highest-leverage product roles in modern teams.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'UI/UX Design & Research', 'ui-ux'),
    customStage('2', 'HTML & Modern CSS (Design Systems in Code)', 'Semantic HTML5, responsive media, box model, Flexbox, CSS Grid, Subgrid, animations, design tokens, Tailwind, and WCAG accessibility.', HTML_CSS_TOPICS, 'html-css', ['frontend']),
    fromTemplateStage('3', 'JavaScript', 'lang-javascript'),
    fromTemplateStage('4', 'TypeScript', 'lang-typescript'),
    customStage('5', 'React & Interactive Component Craft', 'Hooks, component APIs, state, testing, Core Web Vitals, accessibility in apps, animations, i18n, and production polish.', REACT_APP_TOPICS, 'frontend', ['frontend']),
    fromTemplateStage('6', 'Technical Writing (Design System Docs)', 'technical-writing'),
    fromTemplateStage('7', 'Manual Testing & Visual / Usability QA', 'manual-testing'),
    fromTemplateStage('8', 'Git & Version Control', 'git'),
    stageMod('9', 'Practice Problems, Design Audits & Capstones', 'Figma-to-code token sprints, WCAG 2.2 AA audits, and 3 design + live-code portfolio capstones.', MORE_CAPSTONE_TOPICS['main-ui-ux-design-engineer'](), { difficulty: 'intermediate' }),
  ],
});

// 19. Blockchain & Web3 Engineering Roadmap
const BLOCKCHAIN_WEB3_ROADMAP = mainTpl({
  id: 'main-blockchain-web3',
  title: 'Blockchain & Web3 Engineering Roadmap',
  shortTitle: 'Blockchain & Web3',
  priority: 'Distributed & Crypto Track',
  difficulty: 'intermediate',
  description:
    'Complete Web3 protocol and smart-contract engineering path spanning JS/TS, discrete math & cryptography, networks, distributed systems, Solidity/Foundry, DeFi/AMM/oracle mechanics, invariant fuzzing & contract auditing, AppSec, APIs, and dApp frontends.',
  careerRoles: ['Blockchain Engineer', 'Smart Contract Developer', 'Web3 Developer', 'Protocol Engineer'],
  tags: ['blockchain', 'web3', 'solidity', 'foundry', 'defi', 'cryptography', 'smart-contract-audit', 'zk'],
  related: [
    { id: 'main-cybersecurity', title: 'Cybersecurity Roadmap', category: 'Main Roadmaps' },
    { id: 'main-system-design-distributed', title: 'System Design & Distributed Systems Roadmap', category: 'Main Roadmaps' },
    { id: 'blockchain', title: 'Blockchain & Web3', category: 'Specialized' },
  ],
  faq: [
    {
      question: 'Why emphasize invariant fuzzing and smart contract auditing so heavily?',
      answer:
        'Smart contracts are immutable and hold real value directly on-chain — a single rounding, oracle, or reentrancy flaw can be drained atomically in one transaction. Security-first testing is mandatory.',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics'),
    fromTemplateStage('2', 'JavaScript', 'lang-javascript'),
    fromTemplateStage('3', 'TypeScript', 'lang-typescript'),
    fromTemplateStage('4', 'Discrete Mathematics', 'discrete-maths'),
    fromTemplateStage('5', 'Computer Networks', 'computer-networks'),
    fromTemplateStage('6', 'Distributed Systems', 'distributed-systems'),
    fromTemplateStage('7', 'Blockchain, Cryptography, DeFi & Auditing', 'blockchain', 'Complete Web3 curriculum PLUS applied cryptography/Merkle/ZK basics, DeFi AMM/lending/oracle mechanics, and smart contract audit/fuzzing methodology.', CRYPTOGRAPHY_WEB3_EXTRA_TOPICS),
    fromTemplateStage('8', 'Application Security', 'application-security'),
    fromTemplateStage('9', 'API Design (Indexers & RPC)', 'api-design'),
    customStage('10', 'Frontend dApp Engineering', 'Modern React, TypeScript, state, wallet UX, security, testing, and performance for Web3 dApps.', REACT_APP_TOPICS, 'frontend', ['frontend']),
    stageMod('11', 'Practice Problems, Audit CTFs & Capstones', '8-bug Solidity CTF, gas golf drills, stateful Foundry invariants, and 3 audited-quality Web3 capstones.', MORE_CAPSTONE_TOPICS['main-blockchain-web3'](), { difficulty: 'advanced' }),
  ],
});

// 20. SAP S/4HANA & Enterprise ERP Roadmap
const SAP_ENTERPRISE_ROADMAP = mainTpl({
  id: 'main-sap-enterprise',
  title: 'SAP S/4HANA & Enterprise ERP Roadmap',
  shortTitle: 'SAP & Enterprise ERP',
  priority: 'Enterprise ERP Track',
  difficulty: 'beginner',
  description:
    'Complete SAP S/4HANA career path uniting Programming Basics, SQL & DBMS, ERP fundamentals & Clean Core, modern ABAP Cloud & RAP development, SAP BTP/Fiori/CAP full-stack, core functional modules (FICO, MM, SD), API integration, plus real ERP integration labs & capstones.',
  careerRoles: ['SAP Consultant', 'ABAP Developer', 'SAP BTP / Fiori Developer', 'ERP Solutions Architect'],
  tags: ['sap', 's4hana', 'abap', 'rap', 'btp', 'fiori', 'cap', 'fico', 'mm', 'sd', 'erp'],
  related: [
    { id: 'main-backend-developer', title: 'Backend Developer Roadmap', category: 'Main Roadmaps' },
    { id: 'sap-fundamentals', title: 'SAP S/4HANA & ERP Fundamentals', category: 'SAP' },
    { id: 'sap-abap', title: 'SAP ABAP & S/4HANA Development (RAP)', category: 'SAP' },
    { id: 'sap-btp-fiori', title: 'SAP BTP, Fiori & CAP Full-Stack', category: 'SAP' },
  ],
  faq: [
    {
      question: 'Should I specialize as a Functional Consultant or a Technical Developer?',
      answer:
        'Start with Stages 1–4. Functional consultants focus deeply on Stages 7–9 (FICO, MM, SD business cycles & configuration), while technical developers focus on Stages 5–6 (ABAP Cloud/RAP & BTP/Fiori/CAP) plus API integration (Stage 10).',
    },
  ],
  stages: [
    fromTemplateStage('1', 'Programming Basics', 'programming-basics'),
    fromTemplateStage('2', 'SQL', 'lang-sql'),
    fromTemplateStage('3', 'DBMS & Data Modeling', 'dbms'),
    fromTemplateStage('4', 'SAP S/4HANA & ERP Fundamentals', 'sap-fundamentals'),
    fromTemplateStage('5', 'SAP ABAP Cloud & RAP Development', 'sap-abap'),
    fromTemplateStage('6', 'SAP BTP, Fiori & CAP Full-Stack', 'sap-btp-fiori'),
    fromTemplateStage('7', 'SAP FICO (Finance & Controlling)', 'sap-fico'),
    fromTemplateStage('8', 'SAP MM (Materials Management & Sourcing)', 'sap-mm'),
    fromTemplateStage('9', 'SAP SD (Sales & Distribution)', 'sap-sd'),
    fromTemplateStage('10', 'API Design (OData / Enterprise Integration)', 'api-design'),
    stageMod('11', 'Practice Problems, ERP Scenarios & Capstones', 'P2P/O2C/R2R integration cases, Clean Core decisions, ATC audits, and 3 RAP/BTP/ERP blueprint capstones.', MORE_CAPSTONE_TOPICS['main-sap-enterprise'](), { difficulty: 'advanced' }),
  ],
});

export const MORE_MAIN_ROADMAP_TEMPLATES = [
  FRONTEND_DEVELOPER_ROADMAP,
  GENAI_LLM_ENGINEER_ROADMAP,
  DATA_ANALYST_BI_ROADMAP,
  PLATFORM_SRE_ROADMAP,
  EMBEDDED_IOT_ROADMAP,
  GAME_DEV_ROADMAP,
  PRODUCT_MANAGEMENT_ROADMAP,
  UI_UX_DESIGN_ENGINEER_ROADMAP,
  BLOCKCHAIN_WEB3_ROADMAP,
  SAP_ENTERPRISE_ROADMAP,
];

import { ROADMAP_CATEGORIES, DIFFICULTIES, mod, tp } from './helpers.js';
import { FOUNDATIONS_TEMPLATES } from './foundations.js';
import { LANGUAGES_TEMPLATES } from './languages.js';
import { DEVELOPMENT_TEMPLATES } from './development.js';
import { DATA_AND_AI_TEMPLATES } from './dataAndAi.js';
import { INFRASTRUCTURE_TEMPLATES } from './infrastructure.js';
import { SECURITY_TEMPLATES } from './security.js';
import { SPECIALIZED_TEMPLATES } from './specialized.js';
import { DESIGN_AND_QUALITY_TEMPLATES } from './designAndQuality.js';
import { SAP_TEMPLATES } from './sap.js';
import { MAIN_ROADMAP_TEMPLATES } from './mainRoadmaps/index.js';
import { isPracticeBranchLabel } from './mainRoadmaps/helpers.js';

export { ROADMAP_CATEGORIES, DIFFICULTIES, MAIN_ROADMAP_TEMPLATES };

const CATEGORY_DEPTH_MODULES = {
  Foundations: (name) => [
    mod(`Core Architecture & ${name} Patterns`, `Connect fundamental ${name} concepts to everyday engineering decisions.`, [
      tp(`${name} Deep Dive & Mental Models`, `Strengthen intuition for how ${name} behaves under real constraints.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', [`Key Principles & Invariants of ${name}`, 'Data Flow & Abstraction Boundaries', 'Common Anti-Patterns to Avoid'],
        'PRACTICE & APPLICATION', [`Trace a Real ${name} Example`, 'Create Visual Summary Notes']),
      tp(`Problem Solving with ${name}`, `Apply ${name} systematically across structured exercises and debugging.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Step-by-Step Analysis Framework', 'Edge Cases & Failure Conditions'],
        'PRACTICE & APPLICATION', [`Solve 5 Targeted ${name} Drills`, 'Review Time/Space Tradeoffs']),
    ]),
    mod(`Applied ${name} & Problem Solving`, `Bridge theory and real engineering decisions using ${name}.`, [
      tp(`${name} Tradeoffs & Edge Cases`, `Compare common approaches, failure modes, and performance characteristics in ${name}.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', [`Common Pitfalls in ${name}`, 'Complexity & Resource Tradeoffs', 'Real-World Case Walkthroughs'],
        'PRACTICE & APPLICATION', [`Compare 2 Solutions in ${name}`, 'Document Key Mental Models']),
      tp(`${name} Verification & Tooling`, `Validate your understanding using diagnostics, benchmarks, and peer review.`, { difficulty: 'advanced' },
        'CORE CONCEPTS', ['Mental Model Checklists', 'Debugging & Inspection Tools'],
        'PRACTICE & APPLICATION', ['Build a Reference Cheat-Sheet', 'Teach Back a Core Concept']),
    ]),
  ],
  Languages: (name) => [
    mod(`${name} Architecture & Ecosystem`, `Move beyond syntax into idiomatic project layout, testing, and performance.`, [
      tp(`Idiomatic ${name} & Error Handling`, `Structure modules cleanly and handle failures predictably in ${name}.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', [`Project Structure & Conventions`, 'Error Propagation & Logging', 'Dependency Management'],
        'PRACTICE & APPLICATION', [`Refactor a Sample ${name} Project`, 'Add Linting & Formatting Rules']),
      tp(`${name} Performance, Testing & Debugging`, `Write reliable test suites and profile real bottlenecks in ${name}.`, { difficulty: 'advanced' },
        'CORE CONCEPTS', ['Unit & Integration Test Patterns', 'Profiling & Memory Analysis'],
        'PRACTICE & APPLICATION', [`Ship a Tested ${name} Capstone`, 'Benchmark Hot Paths']),
    ]),
  ],
  Development: (name) => [
    mod(`Architecture & State for ${name}`, `Design scalable features, clean boundaries, and resilient data flows.`, [
      tp(`Component & Data Architecture`, `Organize ${name} projects for long-term maintainability and speed.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Module & Folder Conventions', 'API Contracts & Error Handling', 'State & Caching Strategies'],
        'PRACTICE & APPLICATION', [`Refactor a Feature into Clean Layers`, 'Document Key Interfaces']),
      tp(`Performance & Accessibility`, `Deliver fast, inclusive experiences across devices and networks.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Latency, Rendering & Memory Budgets', 'Accessibility & Keyboard Flows'],
        'PRACTICE & APPLICATION', [`Profile & Optimize ${name} App`, 'Run Accessibility Checklist']),
    ]),
    mod(`Production ${name} & Quality`, `Harden architecture, accessibility, testing, and observability for real users.`, [
      tp(`Testing, Reliability & Security`, `Protect users and prevent regressions in ${name} applications.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Automated Testing Strategy', 'Input Validation & Error States', 'Security Hygiene & Secrets'],
        'PRACTICE & APPLICATION', ['Add Integration/E2E Coverage', 'Audit Performance & Edge Cases']),
      tp(`Deployment & Capstone Project`, `Deliver a complete, documented ${name} project end to end.`, { difficulty: 'advanced' },
        'CORE CONCEPTS', ['CI/CD & Environment Config', 'Monitoring & Telemetry'],
        'PRACTICE & APPLICATION', [`Deploy Full ${name} Portfolio App`, 'Write Architecture README']),
    ]),
  ],
  'Data & AI': (name) => [
    mod(`Applied Pipelines & ${name} Workflows`, `Prepare clean data, engineer strong features, and run disciplined experiments.`, [
      tp(`Data Preparation & Feature Design`, `Build repeatable ingestion, cleaning, and validation pipelines for ${name}.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Data Quality & Schema Checks', 'Leakage Prevention & Splits', 'Feature Engineering Basics'],
        'PRACTICE & APPLICATION', [`Build Clean ${name} Data Pipeline`, 'Track Experiment Metrics']),
      tp(`Model/System Selection & Tuning`, `Iterate systematically from simple baselines to robust solutions.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Simple Baselines First', 'Hyperparameter & Error Tradeoffs'],
        'PRACTICE & APPLICATION', ['Run Ablation Comparison', 'Log Reproducible Results']),
    ]),
    mod(`Evaluation & Production ${name}`, `Validate accuracy, prevent leakage or drift, and deploy reliably.`, [
      tp(`Data Quality & Evaluation Rigor`, `Measure what matters and uncover hidden failure slices in ${name}.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Baseline Metrics & Benchmarks', 'Error Analysis & Bias Checks', 'Reproducible Experiments'],
        'PRACTICE & APPLICATION', ['Build Evaluation Harness', 'Compare Baseline vs Improved Run']),
      tp(`Deployment & Capstone`, `Package and monitor an end-to-end ${name} workflow.`, { difficulty: 'advanced' },
        'CORE CONCEPTS', ['Latency, Cost & Versioning', 'Monitoring & Feedback Loops'],
        'PRACTICE & APPLICATION', [`Ship End-to-End ${name} Project`, 'Document Limitations & Results']),
    ]),
  ],
  Infrastructure: (name) => [
    mod(`Automation & Scaling for ${name}`, `Replace manual steps with reproducible IaC, pipelines, and scaling policies.`, [
      tp(`Automation & Infrastructure as Code`, `Manage ${name} declaratively with version control and peer reviews.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Declarative Config & Modules', 'Environment Parity (Dev/Stage/Prod)', 'Cost Awareness & Quotas'],
        'PRACTICE & APPLICATION', [`Automate ${name} Setup with IaC`, 'Add CI Validation Checks']),
      tp(`High Availability & Scaling`, `Design for redundancy, rolling updates, and graceful degradation.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Health Checks & Auto-Recovery', 'Zero-Downtime Rollouts'],
        'PRACTICE & APPLICATION', ['Test Failover Scenario', 'Load-Test Scaling Rules']),
    ]),
    mod(`Reliability & Operations for ${name}`, `Automate, secure, monitor, and recover ${name} systems under load.`, [
      tp(`Security, IAM & Compliance`, `Enforce least privilege, encryption, and auditable changes.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Least-Privilege Access Control', 'Secrets & Certificate Rotation', 'Audit Logging & Drift Detection'],
        'PRACTICE & APPLICATION', ['Run Hardening Checklist', 'Verify Backup & Restore']),
      tp(`Observability & Incident Drills`, `Build alerts that matter and rehearse calm incident response.`, { difficulty: 'advanced' },
        'CORE CONCEPTS', ['SLOs, Dashboards & Tracing', 'Runbooks & Postmortems'],
        'PRACTICE & APPLICATION', [`Simulate a ${name} Failure Drill`, 'Document Recovery Steps']),
    ]),
  ],
  Security: (name) => [
    mod(`Threat Modeling & Controls (${name})`, `Map attack surfaces systematically and design layered defensive controls.`, [
      tp(`Risk Analysis & Threat Modeling`, `Identify assets, trust boundaries, and likely abuse cases for ${name}.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Attack Surface Mapping', 'STRIDE / Threat Enumeration', 'Defense-in-Depth Controls'],
        'PRACTICE & APPLICATION', [`Draft Threat Model for ${name}`, 'Prioritize Top 5 Mitigations']),
      tp(`Secure Architecture & Hardening`, `Reduce blast radius with least privilege, isolation, and validation.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Secure Defaults & Fail-Closed Design', 'Network & Identity Segmentation'],
        'PRACTICE & APPLICATION', ['Review Configs Against Benchmarks', 'Document Control Coverage']),
    ]),
    mod(`Defensive Practice & Governance (${name})`, `Practice strictly within authorized labs and communicate risk clearly.`, [
      tp(`Authorized Lab Practice & Detection`, `Validate controls defensively inside isolated, legal environments.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Written Scope & Authorization', 'Logging & Detection Engineering', 'Risk Prioritization (CVSS)'],
        'PRACTICE & APPLICATION', ['Complete Authorized Lab Scenario', 'Verify Fix & Regression Test']),
      tp(`Reporting & Continuous Hardening`, `Turn technical findings into clear, prioritized remediation.`, { difficulty: 'advanced' },
        'CORE CONCEPTS', ['Executive & Engineering Reports', 'Preventive Guardrails in CI'],
        'PRACTICE & APPLICATION', ['Write Sample Defensive Report', 'Create Hardening Playbook']),
    ]),
  ],
  Specialized: (name) => [
    mod(`Core Architecture & Tooling (${name})`, `Build working fluency with the protocols, SDKs, and workflows of ${name}.`, [
      tp(`Core Patterns & Integration`, `Connect the primary components of a production ${name} system.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Reference Architectures', 'Key Protocols & Formats', 'Tooling & Simulation Environments'],
        'PRACTICE & APPLICATION', [`Build Minimal Working ${name} Demo`, 'Verify Inputs & Edge Conditions']),
      tp(`Testing, Profiling & Debugging`, `Diagnose subtle bugs and measure real system performance.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Observability & Diagnostics', 'Deterministic Reproduction'],
        'PRACTICE & APPLICATION', ['Add Automated Checks', 'Benchmark Key Bottleneck']),
    ]),
    mod(`Systems Tradeoffs & Capstone (${name})`, `Deepen intuition by building, measuring, and defending real designs.`, [
      tp(`Constraints, Tradeoffs & Failure Modes`, `Reason quantitatively about scale, latency, accuracy, or hardware limits.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Resource & Bottleneck Analysis', 'Fault Tolerance & Edge Cases', 'Industry Standards & Protocols'],
        'PRACTICE & APPLICATION', [`Analyze a Real ${name} Case Study`, 'Compare 2 Architectural Designs']),
      tp(`Hands-On ${name} Capstone`, `Synthesize everything into a working prototype with measurable results.`, { difficulty: 'advanced' },
        'CORE CONCEPTS', ['Scope & Evaluation Criteria', 'Documentation & Demo Prep'],
        'PRACTICE & APPLICATION', [`Build & Test ${name} Prototype`, 'Record Technical Walkthrough']),
    ]),
  ],
  'Design & Quality': (name) => [
    mod(`Core Methods & Execution (${name})`, `Apply repeatable methods, templates, and review loops to raise quality.`, [
      tp(`Research, Standards & Best Practices`, `Ground every decision in user needs, evidence, and clear heuristics.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Discovery & Scoping Methods', 'Quality Heuristics & Checklists', 'Accessibility & Consistency'],
        'PRACTICE & APPLICATION', [`Audit an Existing ${name} Flow`, 'Propose Prioritized Improvements']),
      tp(`Tooling & Team Workflows`, `Streamline reviews, feedback cycles, and repeatable documentation.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Templates & Living Docs', 'Async Critiques & Sign-Off'],
        'PRACTICE & APPLICATION', ['Build Reusable Team Template', 'Run Structured Review Session']),
    ]),
    mod(`Applied ${name} & Collaboration`, `Turn craft into measurable team and product outcomes.`, [
      tp(`Stakeholders, Metrics & Process`, `Align work with user outcomes, clear acceptance criteria, and feedback.`, { difficulty: 'intermediate' },
        'CORE CONCEPTS', ['Outcome Metrics & Success Criteria', 'Cross-Functional Reviews', 'Documentation & Handoffs'],
        'PRACTICE & APPLICATION', [`Create a Real ${name} Artifact`, 'Collect Structured Peer Feedback']),
      tp(`Portfolio Case Study & Refinement`, `Demonstrate end-to-end thinking from problem discovery to verified impact.`, { difficulty: 'advanced' },
        'CORE CONCEPTS', ['Problem-Process-Impact Framing', 'Iteration & Retrospective'],
        'PRACTICE & APPLICATION', [`Publish ${name} Case Study`, 'Build Reusable Checklist']),
    ]),
  ],
};

function enrichTemplate(template) {
  const existingModules = Array.isArray(template.modules) ? template.modules : [];
  const depthBuilder = CATEGORY_DEPTH_MODULES[template.category] || CATEGORY_DEPTH_MODULES.Foundations;
  const candidates = depthBuilder(template.shortTitle || template.title);
  let extraModules = [];
  if (existingModules.length === 1) {
    extraModules = candidates;
  } else if (existingModules.length === 2) {
    extraModules = candidates.slice(-1);
  }
  const modules = [...existingModules, ...extraModules];
  const estimatedHours = modules.reduce(
    (sum, m) => sum + (m.topics || []).reduce((ts, t) => ts + (Number(t.estimatedHours) || 0), 0),
    0
  );
  return {
    ...template,
    modules,
    estimatedHours,
  };
}

export const ROADMAP_LIBRARY_TEMPLATES = [
  ...MAIN_ROADMAP_TEMPLATES,
  ...FOUNDATIONS_TEMPLATES,
  ...LANGUAGES_TEMPLATES,
  ...DEVELOPMENT_TEMPLATES,
  ...DATA_AND_AI_TEMPLATES,
  ...INFRASTRUCTURE_TEMPLATES,
  ...SECURITY_TEMPLATES,
  ...SPECIALIZED_TEMPLATES,
  ...DESIGN_AND_QUALITY_TEMPLATES,
  ...SAP_TEMPLATES,
].map(enrichTemplate);

export function getTemplateById(id) {
  return ROADMAP_LIBRARY_TEMPLATES.find((t) => t.id === id || t.slug === id) || null;
}

export function getTemplatesByCategory(category) {
  if (!category || category === 'All') return ROADMAP_LIBRARY_TEMPLATES;
  return ROADMAP_LIBRARY_TEMPLATES.filter((t) => t.category === category);
}

export function searchTemplates(templates, query = '', category = 'All') {
  const q = String(query || '').trim().toLowerCase();
  return templates.filter((t) => {
    if (category && category !== 'All' && t.category !== category) return false;
    if (!q) return true;
    const haystack = [
      t.title,
      t.shortTitle,
      t.category,
      t.priority,
      t.description,
      ...(t.careerRoles || []),
      ...(t.tags || []),
      ...(t.modules || []).flatMap((m) => [
        m.title,
        ...(m.topics || []).flatMap((tp) => [tp.title, ...(tp.subtopics || []).map((s) => s.title)]),
      ]),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function computeTemplateCounts(template) {
  const modules = template?.modules || [];
  let topics = 0;
  let subtopics = 0;
  let practiceProblems = 0;
  let hours = 0;
  for (const m of modules) {
    for (const tp of m.topics || []) {
      topics += 1;
      hours += Number(tp.estimatedHours) || 0;
      for (const s of tp.subtopics || []) {
        subtopics += 1;
        if (isPracticeBranchLabel(s.branchLabel || s.branch_label)) {
          practiceProblems += 1;
        }
      }
    }
  }
  return {
    modules: modules.length,
    topics,
    subtopics,
    practiceProblems,
    isMainRoadmap: Boolean(template?.isMainRoadmap),
    estimatedHours: Math.round((hours || Number(template?.estimatedHours) || 0) * 10) / 10,
  };
}

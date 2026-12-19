/**
 * NavAI Career Roadmap Templates & Helpers
 * Structured step-by-step track hierarchies with central milestone blocks
 * and left/right sub-topic branch groups.
 */

export const ROADMAP_TRACK_TEMPLATES = [
  {
    id: 'foundations',
    title: 'Core Foundations & CS',
    shortTitle: 'Core Foundations',
    category: 'Foundation',
    description: 'Essential computer science fundamentals, problem-solving, and engineering workflows.',
    blocks: [
      {
        id: 'foundations-1',
        title: 'Foundations of Software Engineering',
        summary: 'Build a solid mental model of how modern software systems, memory, networking, and version control work together.',
        estimatedHours: 8,
        leftBranch: {
          label: 'CONCEPTUAL PRINCIPLES',
          items: [
            { id: 'f1-l1', title: 'How Programs Execute & Memory Basics', note: 'Stack vs heap, processes vs threads, and basic runtime lifecycle.' },
            { id: 'f1-l2', title: 'Version Control & Git Workflows', note: 'Branching strategies, rebasing, pull requests, and clean commit history.' },
          ],
        },
        rightBranch: {
          label: 'CONTEXT & OBJECTIVES',
          items: [
            { id: 'f1-r1', title: 'Networking & HTTP Lifecycle', note: 'DNS lookup, TCP/TLS handshake, HTTP methods, status codes, and caching.' },
            { id: 'f1-r2', title: 'Debugging & Engineering Standards', note: 'Reading stack traces, structured logging, and reproducible bug reports.' },
          ],
        },
      },
      {
        id: 'foundations-2',
        title: 'Data Structures & Complexity Analysis',
        summary: 'Master Big-O time/space tradeoffs and core linear and non-linear data structures tested in interviews.',
        estimatedHours: 14,
        leftBranch: {
          label: 'EXECUTION MODELS',
          items: [
            { id: 'f2-l1', title: 'Arrays, Strings & Hash Maps', note: 'Frequency counting, prefix sums, sliding windows, and collision handling.' },
            { id: 'f2-l2', title: 'Stacks, Queues & Linked Lists', note: 'Two-pointer techniques, monotonic stacks, and LRU cache fundamentals.' },
            { id: 'f2-l3', title: 'Recursion & Backtracking', note: 'Base cases, call stack depth, pruning, and decision tree traversal.' },
          ],
        },
        rightBranch: {
          label: 'COMPLEXITY & METRICS',
          items: [
            { id: 'f2-r1', title: 'Time & Space Big-O Tradeoffs', note: 'Amortized analysis, worst-case bounds, and memory constraints.' },
            { id: 'f2-r2', title: 'Choosing the Right Structure', note: 'Mapping problem patterns to O(1) lookup or ordered traversal.' },
          ],
        },
      },
    ],
  },
  {
    id: 'algorithms',
    title: 'DSA & Problem Solving',
    shortTitle: 'DSA & Algorithms',
    category: 'Algorithms',
    description: 'High-frequency coding interview patterns across trees, graphs, dynamic programming, and greedy logic.',
    blocks: [
      {
        id: 'algorithms-1',
        title: 'Trees, Graphs & Search Algorithms',
        summary: 'Solve hierarchical and network problems confidently using DFS, BFS, shortest paths, and binary search.',
        estimatedHours: 16,
        leftBranch: {
          label: 'TRAVERSAL PATTERNS',
          items: [
            { id: 'a1-l1', title: 'Binary Trees, BSTs & Heaps', note: 'In-order/pre-order/post-order traversals, LCA, and priority queues.' },
            { id: 'a1-l2', title: 'Graph Search (BFS / DFS / Union-Find)', note: 'Cycle detection, connected components, and topological sort.' },
          ],
        },
        rightBranch: {
          label: 'OPTIMIZATION DRILLS',
          items: [
            { id: 'a1-r1', title: 'Binary Search on Answer Space', note: 'Identifying monotonic predicates and handling off-by-one boundaries.' },
            { id: 'a1-r2', title: 'Shortest Path Fundamentals', note: 'Dijkstra vs BFS on unweighted graphs and Bellman-Ford basics.' },
          ],
        },
      },
      {
        id: 'algorithms-2',
        title: 'Dynamic Programming & Pattern Drills',
        summary: 'Break overlapping subproblems into clean memoized and tabulated solutions under interview time pressure.',
        estimatedHours: 18,
        leftBranch: {
          label: 'SIMULATION & DRILLS',
          items: [
            { id: 'a2-l1', title: '1D & 2D State Transitions', note: 'Knapsack, LIS, grid paths, and space-optimized rolling arrays.' },
            { id: 'a2-l2', title: 'Greedy vs DP Recognition', note: 'Proving optimal substructure and spotting counterexamples quickly.' },
          ],
        },
        rightBranch: {
          label: 'EVALUATION & CAPSTONE',
          items: [
            { id: 'a2-r1', title: 'Timed Mock Coding Rounds', note: 'Explain approach out loud, write clean code, and dry-run edge cases.' },
            { id: 'a2-r2', title: 'Edge-Case Verification Checklist', note: 'Empty inputs, duplicates, negative numbers, and integer overflow.' },
          ],
        },
      },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend & React Architecture',
    shortTitle: 'Frontend & React',
    category: 'Frontend',
    description: 'Modern UI engineering with semantic HTML, accessible CSS layouts, JavaScript internals, and React state design.',
    blocks: [
      {
        id: 'frontend-1',
        title: 'Modern JavaScript & Browser Runtime',
        summary: 'Understand asynchronous execution, closures, DOM rendering, and performance bottlenecks in real web apps.',
        estimatedHours: 10,
        leftBranch: {
          label: 'RUNTIME MECHANICS',
          items: [
            { id: 'fe1-l1', title: 'Event Loop, Promises & Async/Await', note: 'Microtasks vs macrotasks, error boundaries, and AbortController.' },
            { id: 'fe1-l2', title: 'Closures, Scope & Prototypes', note: 'Lexical environments, `this` binding, and memory leak prevention.' },
          ],
        },
        rightBranch: {
          label: 'RENDERING & QUALITY',
          items: [
            { id: 'fe1-r1', title: 'Accessibility & Responsive Layouts', note: 'Flexbox/Grid, keyboard navigation, ARIA roles, and mobile breakpoints.' },
            { id: 'fe1-r2', title: 'Core Web Vitals & Caching', note: 'LCP, CLS, INP, code splitting, and browser cache headers.' },
          ],
        },
      },
      {
        id: 'frontend-2',
        title: 'React State, Performance & Testing',
        summary: 'Design maintainable component trees, server/client state layers, and resilient user interactions.',
        estimatedHours: 12,
        leftBranch: {
          label: 'STATE PATTERNS',
          items: [
            { id: 'fe2-l1', title: 'Hooks, Context & Store Architecture', note: 'Keeping derived state clean and avoiding unnecessary re-renders.' },
            { id: 'fe2-l2', title: 'Data Fetching & Optimistic UI', note: 'Caching, stale-while-revalidate, retries, and loading skeletons.' },
          ],
        },
        rightBranch: {
          label: 'FIELD DEPLOYMENT',
          items: [
            { id: 'fe2-r1', title: 'Component Testing & Error Recovery', note: 'Integration tests for user flows, error boundaries, and empty states.' },
            { id: 'fe2-r2', title: 'Bundle Optimization & Build Hygiene', note: 'Tree shaking, lazy routes, and runtime bundle inspection.' },
          ],
        },
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend, APIs & Databases',
    shortTitle: 'Backend & APIs',
    category: 'Backend',
    description: 'Designing reliable REST/GraphQL APIs, authentication, relational indexing, and production observability.',
    blocks: [
      {
        id: 'backend-1',
        title: 'API Design, Auth & Security Basics',
        summary: 'Build clean, predictable, and secure backend endpoints with proper validation and access control.',
        estimatedHours: 10,
        leftBranch: {
          label: 'SYSTEM INTEROPERABILITY',
          items: [
            { id: 'b1-l1', title: 'RESTful Contracts & Idempotency', note: 'Pagination, filtering, rate limiting, versioning, and error envelopes.' },
            { id: 'b1-l2', title: 'Authentication & Authorization', note: 'JWTs, session cookies, OAuth2 flows, RBAC, and row-level security.' },
          ],
        },
        rightBranch: {
          label: 'SECURITY & COMPLIANCE',
          items: [
            { id: 'b1-r1', title: 'Input Validation & OWASP Top 10', note: 'SQL injection, XSS, CSRF, SSRF protection, and secret hygiene.' },
            { id: 'b1-r2', title: 'Observability & Structured Logging', note: 'Correlation IDs, latency percentiles (p95/p99), and alerting.' },
          ],
        },
      },
      {
        id: 'backend-2',
        title: 'Databases, Indexing & Transactions',
        summary: 'Model relational and document schemas, optimize slow queries, and reason about consistency guarantees.',
        estimatedHours: 12,
        leftBranch: {
          label: 'DATA MODELING',
          items: [
            { id: 'b2-l1', title: 'Normalization & Query Plans', note: 'B-tree vs composite indexes, EXPLAIN ANALYZE, and N+1 elimination.' },
            { id: 'b2-l2', title: 'ACID Transactions & Isolation', note: 'Lost updates, row locking, optimistic concurrency, and deadlocks.' },
          ],
        },
        rightBranch: {
          label: 'SCALING STRATEGIES',
          items: [
            { id: 'b2-r1', title: 'Caching Layers (Redis / Edge)', note: 'Cache-aside, write-through, TTLs, and invalidation strategies.' },
            { id: 'b2-r2', title: 'Queues & Background Jobs', note: 'Async processing, retries with backoff, and dead-letter queues.' },
          ],
        },
      },
    ],
  },
  {
    id: 'system-design',
    title: 'System Design & Scalability',
    shortTitle: 'System Design',
    category: 'Architecture',
    description: 'High-level distributed architecture for senior and mid-level engineering interviews.',
    blocks: [
      {
        id: 'sys-1',
        title: 'Distributed Architecture Fundamentals',
        summary: 'Design reliable multi-service systems starting from functional requirements and back-of-the-envelope estimates.',
        estimatedHours: 14,
        leftBranch: {
          label: 'CORE BUILDING BLOCKS',
          items: [
            { id: 's1-l1', title: 'Load Balancers, CDNs & Gateways', note: 'Horizontal scaling, health checks, rate limiting, and TLS termination.' },
            { id: 's1-l2', title: 'Sharding, Replication & CAP Theorem', note: 'Consistent hashing, read replicas, leader election, and failover.' },
          ],
        },
        rightBranch: {
          label: 'RELIABILITY & SLAs',
          items: [
            { id: 's1-r1', title: 'Capacity & Latency Estimation', note: 'QPS, storage growth, bandwidth budgets, and hot-key detection.' },
            { id: 's1-r2', title: 'Fault Tolerance & Circuit Breakers', note: 'Graceful degradation, bulkheads, and chaos testing basics.' },
          ],
        },
      },
      {
        id: 'sys-2',
        title: 'End-to-End Case Study Blueprints',
        summary: 'Practice walking through real-world architectures cleanly with explicit tradeoffs.',
        estimatedHours: 12,
        leftBranch: {
          label: 'CASE STUDIES',
          items: [
            { id: 's2-l1', title: 'URL Shortener & Rate Limiter', note: 'Token bucket, sliding window, ID generation, and fast redirects.' },
            { id: 's2-l2', title: 'Real-Time Chat & Notification Engine', note: 'WebSockets, pub/sub fan-out, presence tracking, and delivery guarantees.' },
          ],
        },
        rightBranch: {
          label: 'INTERVIEW DELIVERY',
          items: [
            { id: 's2-r1', title: 'Tradeoff Articulation Framework', note: 'Compare alternatives clearly instead of jumping to one buzzword stack.' },
            { id: 's2-r2', title: 'Bottleneck Deep-Dive Readiness', note: 'Identify single points of failure before the interviewer asks.' },
          ],
        },
      },
    ],
  },
];

export const ROLE_PRESETS = [
  {
    id: 'fullstack',
    label: 'Full-Stack Engineer',
    trackIds: ['foundations', 'algorithms', 'frontend', 'backend', 'system-design'],
  },
  {
    id: 'frontend',
    label: 'Frontend Engineer',
    trackIds: ['foundations', 'algorithms', 'frontend'],
  },
  {
    id: 'backend',
    label: 'Backend Engineer',
    trackIds: ['foundations', 'algorithms', 'backend', 'system-design'],
  },
];

export function computeRoadmapStats(tracks = [], blockStatuses = {}, subTopicDone = {}) {
  let totalBlocks = 0;
  let doneBlocks = 0;
  let learningBlocks = 0;
  let skippedBlocks = 0;
  let totalSubTopics = 0;
  let doneSubTopics = 0;
  let totalHours = 0;

  for (const track of tracks) {
    for (const block of track.blocks || []) {
      totalBlocks += 1;
      totalHours += Number(block.estimatedHours) || 0;
      const status = blockStatuses[block.id] || 'todo';
      if (status === 'done') doneBlocks += 1;
      else if (status === 'learning') learningBlocks += 1;
      else if (status === 'skipped') skippedBlocks += 1;

      const leftItems = block.leftBranch?.items || [];
      const rightItems = block.rightBranch?.items || [];
      for (const item of [...leftItems, ...rightItems]) {
        totalSubTopics += 1;
        if (subTopicDone[item.id]) doneSubTopics += 1;
      }
    }
  }

  const effectiveTotal = Math.max(1, totalBlocks - skippedBlocks);
  const masteryPercent = totalBlocks > 0
    ? Math.min(100, Math.round((doneBlocks / effectiveTotal) * 100))
    : 0;

  return {
    totalBlocks,
    doneBlocks,
    learningBlocks,
    skippedBlocks,
    totalSubTopics,
    doneSubTopics,
    totalHours,
    masteryPercent,
  };
}

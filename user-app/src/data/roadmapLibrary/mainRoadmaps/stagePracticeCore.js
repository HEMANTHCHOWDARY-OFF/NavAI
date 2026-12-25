/**
 * Stage-level Practice Problem Banks — Part 1 (Foundations, Languages, Development & Architecture)
 * Every entry returns a `probTopic` appended cleanly to the end of the matching Stage.
 */

import { prob, probTopic } from './helpers.js';

export const STAGE_PRACTICE_CORE = {
  'programming-basics': () => probTopic(
    'Programming Basics Practice Problem Set',
    'Essential Easy, Medium, and Hard coding drills to build fluent logic, loop control, string manipulation, and debugging instincts before moving to a primary language.',
    [
      prob('Palindrome & Anagram Checker', 'Check if a string is a palindrome or two strings are anagrams ignoring spaces, punctuation, and case.', { difficulty: 'beginner', constraints: 'O(n) time, no regex shortcuts for the second pass.', hint: 'Normalize characters and use two pointers / frequency map.' }),
      prob('Number Base Converter (2 / 8 / 10 / 16)', 'Convert integers between decimal, binary, octal, and hexadecimal without built-in formatters.', { difficulty: 'beginner', hint: 'Repeated division by base and reverse remainders.' }),
      prob('Word Frequency & Top-K Counter', 'Read a text file, count normalized word occurrences, and print the top K most frequent words.', { difficulty: 'beginner', deliverable: 'Handle punctuation, empty files, and ties deterministically.' }),
      prob('Balanced Brackets Validator', 'Determine whether a string containing (), {}, and [] has valid nesting and closing order.', { difficulty: 'intermediate', target: 'O(n) time, O(n) space using a stack.' }),
      prob('Run-Length Encoding & Decoding', 'Compress strings like "aaabbc" -> "a3b2c1" and restore the original string safely.', { difficulty: 'intermediate', constraints: 'Handle multi-digit counts like "a12b3".' }),
    ],
    [
      prob('CLI Expense Tracker with JSON Persistence', 'Build add/list/filter-by-category/monthly-summary/delete commands persisted to disk with atomic temp-file writes.', { difficulty: 'intermediate', deliverable: 'Include 10+ unit tests covering invalid amounts and corrupted files.' }),
      prob('Infix Arithmetic Expression Evaluator', 'Evaluate strings like "3 + 4 * (2 - 1) ^ 2" respecting precedence and parentheses without eval().', { difficulty: 'advanced', hint: 'Shunting-yard algorithm to RPN, then stack evaluation.' }),
      prob('CSV Mini-Query Engine', 'Parse quoted CSV rows with embedded commas/newlines and support WHERE col=val, ORDER BY, and LIMIT.', { difficulty: 'advanced', constraints: 'Stream row-by-row without crashing on malformed lines.' }),
    ]
  ),

  'lang-java': () => probTopic(
    'Java Practice Problem Set',
    'Focused Java drills covering Collections, Streams, generics, concurrency, JVM memory tuning, and modern Java 17/21 features.',
    [
      prob('Group & Rank Orders with Streams API', 'Given List<Order>, compute revenue per customer, top 3 categories, and monthly averages using Collectors.', { difficulty: 'beginner', target: 'Zero mutable external state inside lambdas.' }),
      prob('Generic LRU Cache (LinkedHashMap)', 'Implement a generic LRUCache<K, V> with O(1) get/put and eviction callback, then verify thread safety.', { difficulty: 'intermediate', constraints: 'Compare access-ordered LinkedHashMap vs doubly linked list + HashMap.' }),
      prob('Immutable Domain Records & Sealed Results', 'Model a PaymentResult sealed interface (Approved | Declined | Retryable) with exhaustive Java 21 switch pattern matching.', { difficulty: 'beginner' }),
      prob('Custom Thread-Safe Bounded Blocking Queue', 'Implement put() and take() using ReentrantLock with two Condition variables (notFull, notEmpty).', { difficulty: 'intermediate', hint: 'Always await() inside a while loop to guard against spurious wakeups.' }),
      prob('External Sort / Stream Deduplicator', 'Deduplicate and count 5M log lines using BufferedReader + Streams without blowing a 256 MB heap (-Xmx256m).', { difficulty: 'intermediate' }),
    ],
    [
      prob('Deadlock Reproducer & Eliminator', 'Create a reproducible 2-thread account-transfer deadlock, capture a thread dump (jstack), and fix via consistent lock ordering.', { difficulty: 'advanced' }),
      prob('Rate Limiter with Virtual Threads Benchmark', 'Compare platform thread pool vs Java 21 Virtual Threads executing 10,000 simulated 50ms I/O requests.', { difficulty: 'advanced', deliverable: 'Document throughput, p99 latency, and memory footprint.' }),
      prob('Mini Dependency Injection Container via Reflection', 'Build @Inject / @Component annotations resolving constructor injection graphs and failing cleanly on cycles.', { difficulty: 'advanced' }),
    ]
  ),

  'lang-cpp': () => probTopic(
    'C++ Practice Problem Set',
    'Hands-on C++20 exercises covering pointers, RAII, move semantics, STL containers, templates, and lock-safe multithreading.',
    [
      prob('Implement unique_ptr<T> from Scratch', 'Support RAII cleanup, move constructor/assignment, deleted copy ops, release(), reset(), and arrow operators.', { difficulty: 'intermediate', constraints: 'Compile cleanly under -Wall -Wextra -Werror with AddressSanitizer.' }),
      prob('Custom Small-String Vector / Ring Buffer', 'Write a fixed-capacity generic RingBuffer<T, N> with STL-compatible push/pop and zero dynamic allocation.', { difficulty: 'intermediate' }),
      prob('STL Algorithm Refactor Drills', 'Replace 5 nested manual loops with std::ranges pipelines (filter, transform, sort, partition, reduce).', { difficulty: 'beginner' }),
      prob('Memory Leak & UB Hunt with Sanitizers', 'Fix 5 seeded bugs (use-after-free, dangling reference, signed overflow, iterator invalidation) using ASan/UBSan.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Thread Pool with std::future Return Values', 'Build a C++20 thread pool accepting arbitrary callables via template forwarding and shutting down gracefully with jthread.', { difficulty: 'advanced' }),
      prob('Cache-Friendly Matrix Multiply Benchmark', 'Compare naive i-j-k vs reordered i-k-j vs tiled blocking multiplication; measure L1/L2 cache misses with perf.', { difficulty: 'advanced' }),
      prob('Zero-Copy Memory-Mapped Log Scanner', 'Parse a large log file using mmap/std::string_view with zero per-line std::string allocations.', { difficulty: 'advanced' }),
    ]
  ),

  'lang-python': () => probTopic(
    'Python Practice Problem Set',
    'Practical Python problems spanning comprehensions, decorators, generators, typing, pytest, and asyncio concurrency.',
    [
      prob('Retry Decorator with Exponential Backoff & Jitter', 'Write a parameterized @retry(max_attempts, exceptions) decorator preserving metadata via functools.wraps.', { difficulty: 'intermediate', deliverable: 'Include pytest cases mocking time.sleep.' }),
      prob('Lazy Generator Pipeline for GB Log Files', 'Chain generator functions (open -> parse -> filter -> aggregate) processing 1M synthetic records in constant memory.', { difficulty: 'beginner', hint: 'Measure peak memory with tracemalloc.' }),
      prob('Dataclass & Pydantic Schema Validator', 'Validate messy JSON API payloads into strict typed models with clear error reporting.', { difficulty: 'beginner' }),
      prob('Context Manager for Timing & DB Rollback', 'Implement both class-based (__enter__/__exit__) and @contextmanager versions verifying cleanup on exceptions.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Async Concurrent URL Fetcher with Rate Limit', 'Fetch 500 URLs using aiohttp/httpx + asyncio.Semaphore, per-host rate cap, timeouts, and retries.', { difficulty: 'advanced', target: 'Handle CancelledError and partial failures cleanly.' }),
      prob('Build a Cached Memoization Decorator with TTL & Max Size', 'Support kwargs hashing, expiry timestamps, hit/miss stats(), and thread safety.', { difficulty: 'advanced' }),
      prob('Profile & Speed Up a Slow Data Script 10x', 'Use cProfile to find hotspots, vectorize or use sets/dict lookups, and document before/after timings.', { difficulty: 'intermediate' }),
    ]
  ),

  'lang-javascript': () => probTopic(
    'JavaScript Practice Problem Set',
    'Deep JS drills targeting closures, event loop ordering, promises, DOM events, prototypes, and memory leaks.',
    [
      prob('Implement Promise.all, allSettled & race', 'Recreate all three combinators from scratch handling non-promise values, empty arrays, and rejection order.', { difficulty: 'intermediate', target: 'Preserve input index order in output array.' }),
      prob('Debounce & Throttle (Leading + Trailing + Cancel)', 'Write production-grade debounce() and throttle() helpers with cancel() and flush() methods.', { difficulty: 'intermediate' }),
      prob('Deep Clone with Circular Reference Handling', 'Clone nested objects, Arrays, Dates, Maps, Sets, and cyclic graphs using a WeakMap.', { difficulty: 'intermediate' }),
      prob('Event Loop Output Prediction Set (15 Snippets)', 'Trace sync code, setTimeout, Promise.then, queueMicrotask, and async/await execution order.', { difficulty: 'beginner' }),
      prob('Custom Array Helpers (map, filter, reduce, flat)', 'Implement Array polyfills handling sparse arrays, initial values, and depth limits.', { difficulty: 'beginner' }),
    ],
    [
      prob('Promise Concurrency Pool (mapLimit)', 'Run async tasks over 1,000 items with max K in-flight requests and ordered results.', { difficulty: 'advanced' }),
      prob('Reactive EventEmitter / Tiny Pub-Sub', 'Support on, once, off, emit, unsubscribe callbacks, and safe listener mutation during emit.', { difficulty: 'intermediate' }),
      prob('Hunt & Fix a Detached DOM Memory Leak', 'Reproduce and verify fixing a closure + listener leak via Chrome DevTools Memory heap snapshots.', { difficulty: 'advanced' }),
    ]
  ),

  'lang-typescript': () => probTopic(
    'TypeScript Practice Problem Set',
    'Type-level gymnastics and practical strict-mode TypeScript exercises inspired by real SaaS codebases.',
    [
      prob('Implement Utility Types from Scratch', 'Write MyPick, MyOmit, MyReadonly, MyReturnType, and DeepPartial without using built-in helpers.', { difficulty: 'intermediate' }),
      prob('Exhaustive Discriminated Union State Machine', 'Model a Checkout flow (cart | paying | confirmed | failed) enforcing exhaustiveness via `never`.', { difficulty: 'beginner' }),
      prob('Type-Safe Event Bus', 'Type EventBus<EventsMap> so emit("user:created", payload) infers the exact payload shape and rejects typos.', { difficulty: 'intermediate' }),
      prob('Result<T, E> & Zod Boundary Parser', 'Eliminate `any` across an API client by validating JSON responses with Zod and returning typed Result objects.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Typed Nested Dot-Path Getter (get(obj, "a.b.c"))', 'Use template literal types + recursive conditional types so autocomplete works on deeply nested paths.', { difficulty: 'advanced' }),
      prob('Strict Runtime-Safe Form Builder Types', 'Derive field names, error maps, and submit payload types automatically from one config schema.', { difficulty: 'advanced' }),
      prob('Migrate a 500-Line JS Module to Strict TS', 'Enable strict, noUncheckedIndexedAccess, and exactOptionalPropertyTypes with zero `as any` casts.', { difficulty: 'intermediate' }),
    ]
  ),

  'lang-kotlin': () => probTopic(
    'Kotlin Practice Problem Set',
    'Idiomatic Kotlin exercises covering null safety, sealed hierarchies, coroutines, Flow operators, and DSL builders.',
    [
      prob('Safe API Result Wrapper & Sealed Errors', 'Model NetworkResult<T> with sealed interface and write map/flatMap/fold extension functions.', { difficulty: 'beginner' }),
      prob('Search-as-You-Type with Coroutines Flow', 'Combine debounce(300), distinctUntilChanged, flatMapLatest, and retryWhen with cancellation safety.', { difficulty: 'intermediate' }),
      prob('Null-Safety Refactor Challenge', 'Eliminate every `!!` operator from a legacy 150-line service using safe calls, requireNotNull, and smart casts.', { difficulty: 'beginner' }),
      prob('Kotlin Collection Grouping & Aggregation', 'Transform nested e-commerce order datasets using groupBy, associateBy, fold, and windowed.', { difficulty: 'beginner' }),
    ],
    [
      prob('Structured Concurrency Parallel Aggregator', 'Fetch user, orders, and recs in parallel using supervisorScope so one failure returns partial data cleanly.', { difficulty: 'advanced' }),
      prob('Type-Safe HTML/Form DSL Builder', 'Use lambdas with receiver and @DslMarker to build a validated config/UI DSL.', { difficulty: 'advanced' }),
      prob('Cold Flow vs SharedFlow/StateFlow State Holder', 'Implement a replay-safe MVI reducer avoiding dropped one-shot events on screen rotation.', { difficulty: 'advanced' }),
    ]
  ),

  'lang-swift': () => probTopic(
    'Swift Practice Problem Set',
    'Hands-on Swift 6 drills for value types, optionals, protocols/generics, actors, and structured concurrency.',
    [
      prob('Custom Codable Decoder for Irregular JSON', 'Decode polymorphic API events and snake_case dates with explicit CodingKeys and graceful unknown-case fallback.', { difficulty: 'intermediate' }),
      prob('Value vs Reference Type Bug Fix', 'Diagnose unintended shared mutation in a cart model and refactor using immutable structs + copy-on-write semantics.', { difficulty: 'beginner' }),
      prob('Protocol-Oriented Repository Layer', 'Define generic Repository protocol with mock in-memory and URLSession implementations for fast unit tests.', { difficulty: 'intermediate' }),
      prob('Thread-Safe Image Cache Using Actor', 'Implement an actor-isolated memory/disk cache preventing duplicate concurrent downloads (request coalescing).', { difficulty: 'advanced' }),
    ],
    [
      prob('Data-Race-Free App Migration (Swift 6 Strict)', 'Resolve Sendable and @MainActor isolation warnings across a multi-service module.', { difficulty: 'advanced' }),
      prob('AsyncStream WebSocket Wrapper with Auto-Reconnect', 'Wrap callback-based URLSessionWebSocketTask into a cancellable AsyncThrowingStream.', { difficulty: 'advanced' }),
      prob('Custom Result Builder DSL', 'Create a @resultBuilder for composing declarative validation rules or attributed strings.', { difficulty: 'advanced' }),
    ]
  ),

  'lang-sql': () => probTopic(
    'SQL Practice Problem Set',
    'High-yield SQL query problems spanning joins, window functions, CTEs, gaps-and-islands, cohorts, and query tuning.',
    [
      prob('Second Highest & Top-N Salary Per Department', 'Solve using both correlated subquery and DENSE_RANK() handling ties and departments with < N employees.', { difficulty: 'beginner' }),
      prob('Running Total & 7-Day Moving Average', 'Compute cumulative revenue and rolling 7-day average per day including days with zero sales (generate_series).', { difficulty: 'intermediate' }),
      prob('Find Duplicate Emails & Delete Safely', 'Identify duplicate rows preserving the earliest created_at record inside a single transaction.', { difficulty: 'beginner' }),
      prob('Customers Who Bought Every Product', 'Use relational division via GROUP BY + HAVING COUNT(DISTINCT ...) handling NULLs cleanly.', { difficulty: 'intermediate' }),
      prob('Month-over-Month Growth & Churn Rate', 'Compute MoM % change, new, retained, and churned users using LAG() and FULL OUTER JOIN.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Consecutive Active Days (Gaps & Islands)', 'Find users with 7+ consecutive login days using ROW_NUMBER() date-offset grouping.', { difficulty: 'advanced' }),
      prob('Recursive Org Chart & Bill of Materials', 'Traverse arbitrary-depth employee hierarchy calculating total subtree headcount and cycle guard.', { difficulty: 'advanced' }),
      prob('Sessionization & Funnel Conversion Query', 'Group clickstream events into 30-minute sessions and compute step-by-step drop-off rates.', { difficulty: 'advanced' }),
    ]
  ),

  oop: () => probTopic(
    'OOP & Low-Level Design (LLD) Problem Set',
    'Classic design pattern and machine-coding OOP problems emphasizing SOLID, cohesion, extensibility, and clean interfaces.',
    [
      prob('Parking Lot Management System', 'Model floors, vehicle sizes, spot allocation strategies, hourly pricing strategies, and ticket issuance.', { difficulty: 'intermediate', hint: 'Apply Strategy for pricing and Factory for spots.' }),
      prob('Vending Machine (State Pattern)', 'Eliminate massive if/else chains using Idle, HasMoney, Dispensing, and OutOfStock state objects.', { difficulty: 'intermediate' }),
      prob('Library / Book Reservation System', 'Support multiple copies, due dates, late-fee calculators, waitlists, and Observer notifications.', { difficulty: 'beginner' }),
      prob('Refactor God Class into SOLID Modules', 'Split a 400-line OrderProcessor (validation, payment, email, DB, PDF) behind clean injected interfaces.', { difficulty: 'intermediate' }),
      prob('Undo/Redo Text Editor (Command Pattern)', 'Support insert, delete, replace commands with bounded undo and redo stacks.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Elevator Controller System', 'Dispatch N elevators across F floors with pluggable scheduling (SCAN/LOOK/Nearest) and emergency override.', { difficulty: 'advanced' }),
      prob('Splitwise Expense Sharing LLD', 'Support equal, exact, and percentage splits plus greedy debt simplification algorithm.', { difficulty: 'advanced' }),
      prob('Chess / Tic-Tac-Toe Extensible Engine', 'Design move validation, check/checkmate detection, turn history, and bot player strategy interfaces.', { difficulty: 'advanced' }),
    ]
  ),

  dsa: () => probTopic(
    'DSA Coding Interview Problem Bank',
    'Curated Easy, Medium, and Hard problems spanning every major interview pattern (Arrays, Two Pointers, Sliding Window, Stacks, Trees, Graphs, Heaps, DP, Backtracking, Tries).',
    [
      prob('Two Sum, Valid Anagram & Group Anagrams', 'Hash-map frequency & complement lookups.', { difficulty: 'beginner', target: 'O(n) time (O(n*k) for Group Anagrams).' }),
      prob('Best Time to Buy/Sell Stock & Product Except Self', 'Single-pass state tracking and prefix/suffix arrays without division.', { difficulty: 'beginner', target: 'O(n) time, O(1) extra space.' }),
      prob('Longest Substring Without Repeating Characters', 'Variable sliding window shrinking left pointer with hash map of last seen index.', { difficulty: 'intermediate', target: 'O(n) time.' }),
      prob('Container With Most Water & 3Sum', 'Converging two-pointer pattern with careful duplicate skipping.', { difficulty: 'intermediate', target: 'O(n) / O(n^2).' }),
      prob('Valid Parentheses, Min Stack & Daily Temperatures', 'Core stack & monotonic decreasing stack problems.', { difficulty: 'intermediate', target: 'O(n) amortized.' }),
      prob('Search in Rotated Sorted Array & Koko Bananas', 'Binary search over indices and monotonic answer space.', { difficulty: 'intermediate', target: 'O(log n) / O(n log M).' }),
      prob('Reverse Linked List, Cycle Detect & Merge K Lists', 'Pointer rewiring, Floyd tortoise-hare, and min-heap k-way merge.', { difficulty: 'intermediate' }),
      prob('Validate BST, LCA & Level Order Traversal', 'Recursive bounds checks, bottom-up DFS, and queue-based BFS.', { difficulty: 'intermediate', target: 'O(n) time.' }),
    ],
    [
      prob('Number of Islands, Course Schedule & Word Ladder', 'Grid DFS/BFS, topological sort cycle detection (Kahn), and shortest-path BFS.', { difficulty: 'intermediate' }),
      prob('Dijkstra Network Delay & Accounts Merge (DSU)', 'Priority-queue shortest path and Union-Find with path compression + rank.', { difficulty: 'advanced' }),
      prob('LRU Cache & LFU Cache (O(1))', 'Combine HashMap + doubly linked list (and frequency buckets for LFU).', { difficulty: 'advanced' }),
      prob('Longest Increasing Subsequence & Coin Change', '1D DP transitions, space optimization, and O(n log n) patience sorting follow-up.', { difficulty: 'intermediate' }),
      prob('Edit Distance, LCS & Burst Balloons (2D DP)', 'Interval & string DP state definitions with top-down memoization -> bottom-up table.', { difficulty: 'advanced' }),
      prob('Trapping Rain Water & Largest Rectangle in Histogram', 'Classic monotonic stack / two-pointer O(n) hard staples.', { difficulty: 'advanced' }),
      prob('Median from Data Stream & Sliding Window Median', 'Balanced two-heap maintenance (max-heap + min-heap).', { difficulty: 'advanced' }),
      prob('Word Search II (Trie + Backtracking)', 'Build Trie of dictionary words, prune dead branches and matched nodes in-place.', { difficulty: 'advanced' }),
    ]
  ),

  git: () => probTopic(
    'Git & Collaboration Lab Challenges',
    'Real-world recovery and team workflow drills simulating production Git mistakes and clean PR histories.',
    [
      prob('Resolve a 3-Way Merge Conflict Cleanly', 'Create conflicting edits across two branches, resolve manually, test, and verify clean git log --graph.', { difficulty: 'beginner' }),
      prob('Interactive Rebase Cleanup (squash/reword/fixup)', 'Turn 8 messy WIP commits into 3 atomic logical commits before opening a PR.', { difficulty: 'intermediate' }),
      prob('Safe Undo Drill (revert vs reset vs restore)', 'Undo a committed change on a shared branch with git revert, and rewrite a local-only branch with reset --soft.', { difficulty: 'beginner' }),
      prob('Cherry-Pick Hotfix Across Release Branches', 'Backport a single bugfix commit from main to release/v1.4 without dragging unrelated commits.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Recover a Lost Commit via git reflog', 'Simulate accidental reset --hard HEAD~3 and deleted branch; recover every commit intact.', { difficulty: 'intermediate' }),
      prob('Find Exact Regression Commit with git bisect', 'Automate git bisect run <test-script> across 50 commits to pinpoint the breaking commit in ~6 steps.', { difficulty: 'intermediate' }),
      prob('Purge an Accidentally Committed Secret', 'Rotate the secret first, then scrub history cleanly using git filter-repo and verify with a secret scanner.', { difficulty: 'advanced' }),
    ]
  ),

  dbms: () => probTopic(
    'DBMS Theory, Normalization & Transaction Problem Set',
    'Exam-grade and production database problems spanning ER design, normalization, SQL tuning, ACID anomalies, and recovery.',
    [
      prob('Design ER Schema for Ride-Sharing / Hospital App', 'Draw entities, cardinality, weak entities, composite PKs, and map cleanly into 3NF SQL DDL.', { difficulty: 'beginner' }),
      prob('Decompose Table from 1NF -> 2NF -> 3NF -> BCNF', 'Find candidate keys, minimal cover of functional dependencies, and verify lossless-join & dependency preservation.', { difficulty: 'intermediate' }),
      prob('Relational Algebra -> SQL Translation Set', 'Convert 8 relational algebra expressions (selection, projection, division, natural join) into SQL.', { difficulty: 'intermediate' }),
      prob('Index Selection Workshop with EXPLAIN ANALYZE', 'Choose optimal composite B-tree column order for 5 multi-filter + ORDER BY queries; eliminate Seq Scans.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Reproduce Dirty Read, Non-Repeatable & Phantom Reads', 'Open two psql terminals and demonstrate each anomaly under READ COMMITTED vs REPEATABLE READ vs SERIALIZABLE.', { difficulty: 'intermediate' }),
      prob('Conflict Serializability & Recoverability Check', 'Draw precedence graphs for 6 concurrent schedules; identify serializable, cascade-less, and strict schedules.', { difficulty: 'advanced' }),
      prob('Trace ARIES Crash Recovery & Log Checkpoints', 'Given a WAL snippet with UNDO/REDO records and a crash, compute exact Analysis, Redo, and Undo phases.', { difficulty: 'advanced' }),
      prob('Prevent Double-Booking Race Condition', 'Compare UNIQUE exclusion constraint, pessimistic row lock, and optimistic version check under 50 concurrent requests.', { difficulty: 'advanced' }),
    ]
  ),

  'operating-systems': () => probTopic(
    'Operating Systems Lab & Problem Set',
    'Hands-on concurrency, scheduling, memory management, and Linux kernel inspection exercises.',
    [
      prob('CPU Scheduling Simulator', 'Simulate FCFS, SJF, SRTF, and Round Robin; compare average waiting time, turnaround time, and context switches.', { difficulty: 'intermediate' }),
      prob('Producer-Consumer & Readers-Writers', 'Implement both synchronization classics using mutexes + condition variables / semaphores with zero starvation.', { difficulty: 'intermediate' }),
      prob('Page Replacement Simulator (FIFO, LRU, Optimal)', 'Measure page fault rates across reference strings and demonstrate Belady anomaly with FIFO.', { difficulty: 'intermediate' }),
      prob('Banker Algorithm Deadlock Avoidance Check', 'Given Allocation, Max, and Available matrices, compute safe sequence or detect unsafe state.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Build a Minimal Unix Shell (fork/exec/pipe)', 'Support commands, I/O redirection (<, >), multi-stage pipes (|), background (&), and SIGINT forwarding.', { difficulty: 'advanced' }),
      prob('Dining Philosophers (3 Deadlock-Free Solutions)', 'Implement resource hierarchy, arbitrator mutex, and N-1 semaphore; stress-test for 1M cycles.', { difficulty: 'advanced' }),
      prob('Write a Simple First-Fit / Free-List Allocator', 'Implement custom my_malloc/my_free with block splitting, coalescing, and alignment checks.', { difficulty: 'advanced' }),
    ]
  ),

  'computer-networks': () => probTopic(
    'Computer Networks Lab & Troubleshooting Set',
    'Packet analysis, subnetting, socket programming, and HTTP/TLS debugging exercises.',
    [
      prob('CIDR Subnetting & VLSM Allocation Drill', 'Partition 10.20.0.0/16 for 6 departments of varying host counts with minimal wasted IP space.', { difficulty: 'beginner' }),
      prob('Trace Full Request Lifecycle with CLI Tools', 'Run dig +trace, traceroute, curl -v, and openssl s_client to inspect DNS, TCP, TLS, and HTTP headers.', { difficulty: 'beginner' }),
      prob('Wireshark TCP 3-Way Handshake & Retransmission Lab', 'Capture HTTP + TLS traffic and locate SYN/SYN-ACK/ACK, RTT, window size, and FIN teardown.', { difficulty: 'intermediate' }),
      prob('Build a Multi-Client TCP Echo/Chat Server', 'Use non-blocking sockets / select/epoll or thread-per-client with clean disconnect handling.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Implement a Minimal HTTP/1.1 Server on Raw TCP', 'Parse request line/headers, serve static files safely (block ../ traversal), and support keep-alive.', { difficulty: 'advanced' }),
      prob('Diagnose MTU Black Hole & Slow TLS Handshake', 'Simulate dropped oversized packets / DNS latency; identify root cause using tcpdump + Wireshark.', { difficulty: 'advanced' }),
      prob('Explain TCP BBR vs Cubic & Head-of-Line Blocking', 'Compare HTTP/1.1 pipelining vs HTTP/2 multiplexing vs HTTP/3 QUIC over 2% packet loss.', { difficulty: 'advanced' }),
    ]
  ),

  'software-engineering': () => probTopic(
    'Software Engineering Practice & Review Set',
    'Practical exercises in specs, TDD, refactoring, code reviews, architecture docs, and safe releases.',
    [
      prob('Write a 1-Page Technical Spec / RFC', 'Document problem, non-goals, API contract, data model, edge cases, rollout plan, and metrics.', { difficulty: 'beginner' }),
      prob('Write an ADR (Architecture Decision Record)', 'Compare 2–3 real options (e.g., Postgres JSONB vs MongoDB) with explicit tradeoffs and reversal criteria.', { difficulty: 'beginner' }),
      prob('Legacy Code Characterization & Refactoring', 'Pin behavior with golden-master tests, then break down a 300-line nested function safely.', { difficulty: 'intermediate' }),
      prob('Code Review Audit on a Sample PR', 'Identify correctness bugs, missing validation, N+1 queries, security flaws, and propose constructive fixes.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Zero-Downtime Database Rename Migration Plan', 'Design expand-and-contract 4-step rollout (add, dual-write, backfill/switch, drop) with rollback at every step.', { difficulty: 'advanced' }),
      prob('Write a Blameless Incident Postmortem', 'Draft timeline, root causes, contributing factors, detection gap, and time-bound action items.', { difficulty: 'intermediate' }),
      prob('Sprint Decomposition & Risk Estimation', 'Break an ambiguous epic into shippable vertical slices with feature flags and acceptance criteria.', { difficulty: 'intermediate' }),
    ]
  ),

  'system-design': () => probTopic(
    'System Design Classic Case Studies & Drills',
    'End-to-end interview blueprints requiring back-of-the-envelope math, APIs, schema, bottlenecks, and failure analysis.',
    [
      prob('Design a URL Shortener (bit.ly)', 'Cover base62/KGS ID generation, 301 vs 302 redirects, Redis hot-key caching, and click analytics.', { difficulty: 'beginner', target: '10k read QPS, 100 write QPS, <15ms p99.' }),
      prob('Design a Distributed Rate Limiter', 'Compare Token Bucket, Leaky Bucket, Sliding Window Log/Counter using Redis Lua scripts & fail-open behavior.', { difficulty: 'intermediate' }),
      prob('Design a Pastebin / Document Store', 'Separate metadata (SQL) from blob content (S3), expiry TTL cleanup, and CDN edge caching.', { difficulty: 'beginner' }),
      prob('Design Typeahead / Search Autocomplete', 'Compare Trie + precomputed top-K vs Elasticsearch prefix index, debouncing, and profanity filtering.', { difficulty: 'intermediate' }),
      prob('Design a Notification Service', 'Fan-out across Email/SMS/Push with priority queues, user preferences, retries, DLQs, and deduplication.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Design WhatsApp / Slack Real-Time Chat', 'Stateful WebSocket gateways, presence heartbeats, 1:1 vs group fan-out, offline sync, and message ordering.', { difficulty: 'advanced' }),
      prob('Design Twitter / Instagram News Feed', 'Hybrid push (fan-out on write) for normal users + pull for celebrities, timeline cache, and media transcoding.', { difficulty: 'advanced' }),
      prob('Design Uber Geospatial Matching', 'H3/Geohash/S2 indexing, high-frequency driver location ingestion, ETA routing, and double-booking locks.', { difficulty: 'advanced' }),
      prob('Design YouTube / Netflix Video Pipeline', 'Chunked resumable upload, DAG transcoding (HLS/DASH ABR), global CDN shielding, and resume-watching sync.', { difficulty: 'advanced' }),
      prob('Design Ticketmaster High-Concurrency Booking', 'Virtual waiting room, temporary seat holds with Redis/DB leases, idempotent payments, and oversell prevention.', { difficulty: 'advanced' }),
    ]
  ),

  'distributed-systems': () => probTopic(
    'Distributed Systems Simulation & Failure Drills',
    'Hard engineering problems exploring consensus, replication, idempotency, clocks, and split-brain failures.',
    [
      prob('Implement Lamport & Vector Clocks', 'Simulate 3 nodes exchanging messages and detect happens-before vs concurrent events.', { difficulty: 'intermediate' }),
      prob('Build a Quorum Key-Value Store (R+W>N)', 'Simulate N=3 nodes, drop 1 node, observe sloppy quorum/hinted handoff, and resolve read-repair conflicts.', { difficulty: 'intermediate' }),
      prob('Transactional Outbox + Idempotent Consumer', 'Eliminate dual-write inconsistency between Postgres order insert and Kafka event publishing.', { difficulty: 'intermediate' }),
      prob('Consistent Hashing Ring with Virtual Nodes', 'Measure std-dev of key distribution with 1 vs 150 vnodes when adding/removing nodes.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Implement Raft Leader Election & Log Replication', 'Pass simulated leader crash, split-vote, and stale-leader network partition scenarios.', { difficulty: 'advanced' }),
      prob('Saga Pattern for Multi-Service Checkout', 'Build ReserveInventory -> ChargePayment -> BookShipping with compensating rollback on partial failure.', { difficulty: 'advanced' }),
      prob('Debug a Split-Brain Distributed Lock (GC Pause)', 'Explain why TTL locks fail under stop-the-world pauses and fix using fencing tokens.', { difficulty: 'advanced' }),
    ]
  ),

  'html-css': () => probTopic(
    'HTML & CSS Layout Practice Challenges',
    'Pixel-crisp, accessible, zero-CLS frontend layout drills across mobile, tablet, and desktop viewports.',
    [
      prob('Semantic Blog Article & TOC Layout', 'Use header/nav/main/article/aside, fluid clamp() type scale, and keyboard skip link.', { difficulty: 'beginner' }),
      prob('Responsive Pricing Grid with Subgrid', 'Keep titles, bullet lists, and CTAs aligned across 3 columns collapsing smoothly to 1 column at 360px.', { difficulty: 'beginner' }),
      prob('Accessible Modal, Accordion & Tabs', 'Pure HTML/CSS + minimal JS with focus trap, Escape close, aria-expanded, and reduced-motion.', { difficulty: 'intermediate' }),
      prob('Responsive Multi-Column Dashboard Shell', 'Collapsible sidebar, sticky header, scrollable data table, and zero horizontal overflow at 320px.', { difficulty: 'intermediate' }),
    ],
    [
      prob('CSS-Only Design Token Theme Switcher', 'Support Light / Dark / High-Contrast modes via custom properties & @layer passing WCAG 4.5:1.', { difficulty: 'intermediate' }),
      prob('Container-Query Adaptive Product Card', 'Make one card component seamlessly switch between horizontal list, square grid, and compact sidebar modes.', { difficulty: 'intermediate' }),
      prob('Perfect 100 Lighthouse Accessibility & CLS Audit', 'Fix contrast, focus rings, missing labels, image aspect ratios, and webfont layout shifts.', { difficulty: 'intermediate' }),
    ]
  ),

  frontend: () => probTopic(
    'Frontend Engineering Machine-Coding Problems',
    'Classic React/UI interview machine-coding problems and performance debugging exercises.',
    [
      prob('Debounced Typeahead Search with AbortController', 'Handle race conditions, keyboard arrow navigation, highlighting, loading/empty/error states.', { difficulty: 'intermediate' }),
      prob('Multi-Step Wizard Form (Zod + Persistence)', 'Preserve draft state in sessionStorage, validate per step, support back/next, and announce errors to screen readers.', { difficulty: 'intermediate' }),
      prob('Sortable, Filterable, Paginated Data Table', 'Sync filters, sort column, and page number to URL query params; memoize derived rows cleanly.', { difficulty: 'intermediate' }),
      prob('Optimistic Todo/Kanban Board', 'Update UI immediately on toggle/drag and roll back with toast notification on simulated 500 failure.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Virtualized 100,000-Row List / Grid', 'Render only visible viewport rows + overscan keeping scrolling locked at 60fps with <50 DOM nodes.', { difficulty: 'advanced' }),
      prob('Infinite Scroll Feed with IntersectionObserver', 'Deduplicate pages, preserve scroll position on back navigation, and handle mid-scroll failures.', { difficulty: 'intermediate' }),
      prob('Build a Reusable Toast / Dialog Portal System', 'Support stacking, auto-dismiss pause on hover, Escape key, focus restoration, and zero z-index bugs.', { difficulty: 'advanced' }),
      prob('Cut JS Bundle Size by 40% & Improve INP', 'Analyze bundle stats, lazy-load heavy routes/charts, fix unnecessary re-renders via React Profiler.', { difficulty: 'advanced' }),
    ]
  ),

  'nodejs-runtime': () => probTopic(
    'Node.js & Server JS Practice Set',
    'Production-grade Node.js exercises covering streams, concurrency, auth, ORM tuning, queues, and security.',
    [
      prob('Streaming CSV-to-JSONL Converter API', 'Handle 100 MB multipart uploads using streams without buffering the full file in RAM.', { difficulty: 'intermediate' }),
      prob('Secure Express/Fastify CRUD with Zod & Pino', 'Add typed env parsing, request-ID logging, centralized error handler, and Supertest suite.', { difficulty: 'beginner' }),
      prob('Redis-Backed Session Auth + Role Middleware', 'Implement login/logout/revoke-all-devices using HttpOnly SameSite cookies and Argon2id hashing.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Idempotent Stripe-Style Webhook Processor', 'Verify raw-body HMAC signature, reject replays, dedupe event IDs in Postgres, and enqueue via BullMQ.', { difficulty: 'advanced' }),
      prob('Fix Event Loop Starvation & Memory Leak', 'Profile a sluggish endpoint blocking event loop with sync regex/JSON and unbounded listener leak.', { difficulty: 'advanced' }),
      prob('Real-Time Multi-Node Notifications (SSE/Socket.IO)', 'Scale 2 containers behind Nginx with Redis Pub/Sub adapter and reconnection replay cursors.', { difficulty: 'advanced' }),
    ]
  ),

  backend: () => probTopic(
    'Backend Developer Practice Problem Set',
    'Real-world backend engineering challenges covering Spring Boot/Java/Node APIs, caching, concurrency, queues, and security.',
    [
      prob('Paginated REST Service (Cursor + Offset)', 'Implement deterministic keyset pagination, sorting allowlists, filtering, and RFC 7807 error responses.', { difficulty: 'intermediate' }),
      prob('Role-Based Multi-Tenant Project API', 'Enforce strict tenant_id isolation across every query and write cross-tenant negative security tests.', { difficulty: 'intermediate' }),
      prob('Direct-to-S3 Presigned File Upload Flow', 'Validate MIME/size limits, generate short-lived presigned PUT URL, and finalize metadata safely.', { difficulty: 'intermediate' }),
      prob('Redis Cache-Aside with Stampede Protection', 'Wrap hot DB queries with jittered TTLs, singleflight coalescing, and clean invalidation on writes.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Race-Free Flash-Sale Inventory Checkout', 'Prevent overselling 10 items under 500 concurrent checkout requests using atomic SQL UPDATE / row locking.', { difficulty: 'advanced' }),
      prob('Idempotent Double-Entry Ledger Service', 'Record debit/credit journal entries atomically inside serializable/locked transactions with balance audit query.', { difficulty: 'advanced' }),
      prob('Resilient Payment Client (Timeout/Retry/CB)', 'Configure read timeouts, jittered retries on 5xx only, circuit breaker, and fallback status queue.', { difficulty: 'advanced' }),
    ]
  ),

  'api-design': () => probTopic(
    'API Design & Contract Practice Set',
    'Design, document, version, and stress-test production APIs.',
    [
      prob('Author an OpenAPI 3.1 Spec for a Banking API', 'Model accounts, transfers, cursor pagination, Problem Details errors, and Idempotency-Key headers.', { difficulty: 'intermediate' }),
      prob('Fix 10 REST API Anti-Patterns', 'Refactor RPC verbs in URLs, 200-with-error payloads, broken pagination, leaking stack traces, and mass assignment.', { difficulty: 'beginner' }),
      prob('Design Backward-Compatible API Evolution', 'Deprecate a field, add v2 response shape, emit Sunset/Deprecation headers, and run contract tests.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Compare REST vs GraphQL vs gRPC for 3 Systems', 'Justify protocol choice for public partner API, mobile BFF, and internal low-latency microservice mesh.', { difficulty: 'intermediate' }),
      prob('Eliminate GraphQL N+1 with DataLoader', 'Batch nested resolver queries and enforce query depth/complexity limits to block DoS queries.', { difficulty: 'advanced' }),
      prob('Design Webhook Delivery & Signing Contract', 'Define HMAC signatures, timestamp replay guard, exponential retry schedule, and customer replay endpoint.', { difficulty: 'advanced' }),
    ]
  ),

  fullstack: () => probTopic(
    'Full-Stack Integration Practice Set',
    'End-to-end vertical-slice exercises tying UI, API, DB, auth, and deployment together.',
    [
      prob('Full-Stack Auth + Protected Routes Flow', 'Signup, email verify mock, login, session refresh, password reset, and role-gated admin panel.', { difficulty: 'intermediate' }),
      prob('Shared Zod Validation Client <-> Server', 'Share request/response schemas in a workspace package catching contract drift at build time.', { difficulty: 'intermediate' }),
      prob('Optimistic Drag-and-Drop Board with DB Sync', 'Persist card reordering using fractional indexing and recover cleanly on network errors.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Multi-Tenant SaaS Starter (Teams + Invites)', 'Add workspace switcher, RBAC invites, audit logs, usage quotas, and Playwright E2E coverage.', { difficulty: 'advanced' }),
      prob('Real-Time Collaborative Status Dashboard', 'Push live backend job updates via SSE/WebSocket with graceful polling fallback and reconnect backfill.', { difficulty: 'advanced' }),
      prob('Full-Stack Performance & Security Hardening', 'Audit LCP/INP, N+1 DB queries, CSRF/XSS/CSP headers, backups, and Sentry source maps.', { difficulty: 'advanced' }),
    ]
  ),

  android: () => probTopic(
    'Android Development Practice Set',
    'Hands-on Kotlin & Jetpack Compose challenges matching real Android engineering interviews.',
    [
      prob('Compose Master-Detail App with UDF', 'Build a searchable list + detail screen using ViewModel, StateFlow, immutable UiState, and Navigation Compose.', { difficulty: 'intermediate' }),
      prob('Offline-Cached News Feed (Room + Retrofit)', 'Use single-source-of-truth Flow from Room, pull-to-refresh, shimmer skeletons, and retry error state.', { difficulty: 'intermediate' }),
      prob('Handle Process Death & Configuration Changes', 'Persist active filters/form drafts using SavedStateHandle and verify via "Don\'t keep activities".', { difficulty: 'intermediate' }),
    ],
    [
      prob('Paging 3 + RemoteMediator Infinite Feed', 'Cache paginated API responses in Room with offline scroll, append retry footer, and cache invalidation.', { difficulty: 'advanced' }),
      prob('Fix Compose Recomposition Jank', 'Use Layout Inspector + stability annotations to cut wasted recompositions by >80% on a scrolling feed.', { difficulty: 'advanced' }),
      prob('Background Sync Worker + Deep Link Notification', 'Schedule constrained WorkManager sync posting an actionable notification that deep-links to the exact record.', { difficulty: 'advanced' }),
    ]
  ),

  ios: () => probTopic(
    'iOS Development Practice Set',
    'Practical SwiftUI, concurrency, persistence, and App Store engineering exercises.',
    [
      prob('SwiftUI Searchable Feed with NavigationStack', 'Type-safe route enum, async .task loading, cancellation on disappear, empty/error states, and Dynamic Type.', { difficulty: 'intermediate' }),
      prob('SwiftData Notes App with Folders & Search', 'Support CRUD, pin/archive filters, sorting, and unit tests using in-memory ModelContainer.', { difficulty: 'intermediate' }),
      prob('VoiceOver & Dynamic Type Accessibility Audit', 'Ensure every screen scales cleanly at AX5 text sizes and reads logical VoiceOver labels/actions.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Secure Auth Session with Keychain + Actor Refresh', 'Refresh expired tokens once even when 5 concurrent requests receive 401 simultaneously.', { difficulty: 'advanced' }),
      prob('Profile Scrolling & Memory Leaks in Instruments', 'Capture Time Profiler and Allocations/Leaks traces; fix retain cycles and offscreen rendering.', { difficulty: 'advanced' }),
      prob('WidgetKit Home Screen Widget + App Intent', 'Share state via App Group container and support interactive button toggling directly from the widget.', { difficulty: 'advanced' }),
    ]
  ),

  'cross-platform': () => probTopic(
    'Cross-Platform Mobile Practice Set',
    'React Native / Flutter drills covering lists, offline sync, native APIs, animations, and release hygiene.',
    [
      prob('Virtualized 10k-Item Feed (FlashList / Sliver)', 'Keep scroll locked at 60/120fps with image caching, memoized rows, and pagination footer.', { difficulty: 'intermediate' }),
      prob('Deep Link Routing Across Cold & Warm Starts', 'Configure universal links/app links opening exact nested detail screens cleanly after auth check.', { difficulty: 'intermediate' }),
      prob('Biometric-Locked Secure Vault Screen', 'Store secrets in Keychain/Keystore via SecureStore and gate reveal behind FaceID/Fingerprint.', { difficulty: 'intermediate' }),
    ],
    [
      prob('Offline-First Sync Queue with Conflict Banner', 'Queue offline edits in SQLite/Drift/MMKV, replay on reconnect, and surface clear conflict resolution UI.', { difficulty: 'advanced' }),
      prob('60fps Gesture-Driven Bottom Sheet / Swipe Cards', 'Run gestures strictly on the UI thread (Reanimated / Flutter AnimationController) with zero bridge lag.', { difficulty: 'advanced' }),
      prob('Monorepo Shared Core Between Web & Mobile', 'Share API types, Zod validation, and business helpers cleanly between web and mobile apps.', { difficulty: 'advanced' }),
    ]
  ),
};

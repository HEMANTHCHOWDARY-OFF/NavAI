import { tpl, mod, tp, st } from './helpers.js';

export const SPECIALIZED_TEMPLATES = [
  tpl({
    id: 'system-design',
    category: 'Specialized',
    title: 'System Design',
    shortTitle: 'System Design',
    description: 'Complete System Design roadmap divided into 3 priority tiers covering back-of-the-envelope math, load balancing, caching, SQL/NoSQL/sharding, async queues, rate limiting, real-time comms, and classic case studies.',
    difficulty: 'intermediate',
    tags: ['system-design', 'architecture', 'scalability', 'caching', 'sharding', 'kafka', 'distributed'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority System Design core: requirements & capacity estimation, DNS/CDN/Load Balancing, caching strategies, SQL vs NoSQL & replication, sharding & consistent hashing, async queues, and rate limiting.', [
        tp(
          '1. Requirements Clarification & Back-of-the-Envelope Math',
          'Functional vs non-functional requirements, QPS/peak multipliers, storage/bandwidth math, and latency budgets.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'FRAMING & MATH',
          [
            st('Functional vs Non-Functional Requirements', 'Clarifying DAU, read/write ratio, consistency needs, and latency SLAs first.', 'left', 'FRAMING & MATH', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('QPS, Peak Load & Storage Estimation', 'Converting DAU -> avg QPS -> 3x peak QPS, daily TB, and 5-year retention.', 'left', 'FRAMING & MATH', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Latency Numbers Every Engineer Should Know', 'L1/RAM (ns) vs SSD (100us) vs intra-AZ RTT (0.5ms) vs cross-region (50-150ms).', 'left', 'FRAMING & MATH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Estimate Capacity for an Image-Sharing App', 'Calculate peak upload/read QPS, daily storage, and CDN egress bandwidth.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Practice 5-Minute Interview Framing Drills', 'Scope requirements & constraints for 3 prompts without jumping to boxes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. DNS, CDNs & Load Balancing',
          'Anycast/GeoDNS, push vs pull CDNs, L4 vs L7 load balancers, health checks, and consistent routing.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'EDGE & TRAFFIC',
          [
            st('CDNs & Edge Caching', 'Pull vs push CDNs, cache-control headers, cache invalidation, and video/static offload.', 'left', 'EDGE & TRAFFIC', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('L4 (TCP) vs L7 (HTTP) Load Balancers', 'Direct Server Return & high PPS vs path/header routing and TLS termination.', 'left', 'EDGE & TRAFFIC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Load Balancing Algorithms', 'Round-robin, least-connections, EWMA latency-aware, and consistent hashing.', 'left', 'EDGE & TRAFFIC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design Global Edge Delivery for Static + Dynamic API', 'Combine GeoDNS + CDN edge cache + regional L7 ALBs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Compare Least-Connections vs Round-Robin', 'Explain why slow-query endpoints break naive round-robin.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Caching Architectures & Failure Modes',
          'Cache-aside, write-through/write-back, eviction (LRU/LFU), stampede/thundering herd, and hot keys.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CACHING',
          [
            st('Caching Patterns (Aside, Through, Behind)', 'When lazy cache-aside fits vs write-through consistency vs write-behind batching.', 'left', 'CACHING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Cache Stampede, Penetration & Avalanche', 'Singleflight request coalescing, null-value caching, jittered TTLs, and Bloom filters.', 'left', 'CACHING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Hot Keys & Local L1 + Distributed L2 Caches', 'Replicating celebrity keys or using short-TTL in-process L1 caches.', 'left', 'CACHING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a Stampede-Proof Profile Cache', 'Combine singleflight lock, jittered TTL, and stale-while-revalidate.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Solve a Hot-Key Celebrity Problem', 'Prevent one Redis shard from melting under 200k RPS for one key.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Storage Selection: SQL vs NoSQL & Replication',
          'ACID relational vs wide-column/document/KV, read replicas, replication lag, and object storage.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'STORAGE',
          [
            st('Choosing the Right Data Store', 'Relational (transactions/joins), KV (Redis/Dynamo), Wide-Column (Cassandra), Search (ES), S3.', 'left', 'STORAGE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Single-Leader Replication & Read Scaling', 'Routing writes to primary, reads to replicas, and handling read-your-own-writes.', 'left', 'STORAGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Multi-Leader & Leaderless (Quorum W+R>N)', 'Tunable consistency in Dynamo/Cassandra and conflict resolution (LWW/CRDTs).', 'left', 'STORAGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design Storage for an E-Commerce Platform', 'Pick Postgres for orders/inventory, Redis for cart, ES for search, S3 for media.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fix a Stale-Read Bug After Profile Update', 'Use session-token LSN pinning or primary-read window.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Sharding, Partitioning & Consistent Hashing',
          'Range vs hash vs directory partitioning, shard key tradeoffs, consistent hashing with virtual nodes, and rebalancing.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SHARDING',
          [
            st('Hash vs Range vs Composite Shard Keys', 'Avoiding range hotspots (timestamps) and minimizing cross-shard scatter-gather.', 'left', 'SHARDING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Consistent Hashing & Virtual Nodes', 'Minimizing key movement (K/N) when adding/removing cache or DB nodes.', 'left', 'SHARDING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Cross-Shard Joins & Secondary Indexes', 'Global vs local secondary indexes and denormalization tradeoffs.', 'left', 'SHARDING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a Consistent Hashing Ring with Vnodes', 'Measure key redistribution variance across 100k keys when adding a node.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Pick Shard Keys for Chat, Metrics & Multi-Tenant SaaS', 'Justify channel_id vs tenant_id vs composite time-bucketed keys.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Async Messaging, Queues & Event-Driven Systems',
          'Point-to-point queues vs log brokers (Kafka), consumer groups, backpressure, outbox pattern, and idempotency.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'MESSAGING',
          [
            st('Task Queues (SQS/RabbitMQ) vs Event Logs (Kafka)', 'Competing workers + ack/delete vs partitioned append-only replayable logs.', 'left', 'MESSAGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Delivery Guarantees & Idempotency Keys', 'Why "exactly-once" end-to-end requires idempotent consumers + deduplication.', 'left', 'MESSAGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Transactional Outbox Pattern', 'Publishing DB changes reliably to Kafka/queues without dual-write races.', 'left', 'MESSAGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design an Asynchronous Payment Webhook Pipeline', 'Use outbox, partitioned queue, DLQ, and idempotent ledger updates.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Size Kafka Partitions & Consumer Parallelism', 'Match partition count to peak consumer throughput and ordering keys.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Rate Limiting & API Gateway Design',
          'Token bucket, leaky bucket, sliding window log/counter, distributed Redis Lua rate limiters, and HTTP 429 headers.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'RATE LIMITING',
          [
            st('Rate Limiting Algorithms', 'Token bucket (burst-friendly), fixed window boundary spike, and sliding window counter.', 'left', 'RATE LIMITING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Distributed State & Atomic Redis Lua', 'Preventing race conditions across API gateway nodes with atomic Lua scripts.', 'left', 'RATE LIMITING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fail-Open vs Fail-Closed & Headers', 'Returning 429 + Retry-After / X-RateLimit-Remaining cleanly.', 'left', 'RATE LIMITING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a Distributed Multi-Tier Rate Limiter', 'Support per-user, per-IP, and per-tenant quotas with Redis Lua.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Handle Redis Rate-Limiter Outage Gracefully', 'Fall back to local in-memory approximate limits without blocking all traffic.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important System Design breadth: unique IDs, real-time (WebSockets/SSE), search & feeds, geospatial, and resilience/consistency.', [
        tp(
          '8. Distributed Unique ID Generation (Snowflake & UUIDv7)',
          'Auto-increment bottlenecks, UUIDv4 index fragmentation, Snowflake 64-bit layout, ULID/UUIDv7, and clock skew.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'ID GENERATION',
          [
            st('Why UUIDv4 Hurts B-Tree Indexes', 'Random inserts causing page splits vs time-sortable UUIDv7 / ULID / Snowflake.', 'left', 'ID GENERATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Snowflake 64-Bit Structure', 'Timestamp (41b) + Datacenter/Worker ID (10b) + Sequence (12b) = 4096 IDs/ms/node.', 'left', 'ID GENERATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Clock Skew & Worker ID Coordination', 'Handling NTP backward jumps without minting duplicate IDs.', 'left', 'ID GENERATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a Snowflake / UUIDv7 Generator', 'Verify monotonicity, bit packing, and multi-worker uniqueness.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Design a Sharded Ticket/ID Server', 'Compare Flickr-style odd/even DB ranges vs Snowflake.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Real-Time Communication (WebSockets, SSE, Long Polling)',
          'Stateful connection servers, Redis Pub/Sub fan-out, heartbeats, reconnection storms, and backpressure.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'REAL-TIME',
          [
            st('Long Polling vs SSE vs WebSockets', 'Choosing lightweight HTTP SSE for AI/ticker streams vs bidirectional WebSockets.', 'left', 'REAL-TIME', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Scaling Stateful Gateway Connections', 'Routing user->gateway mappings via Redis Pub/Sub or Kafka fan-out.', 'left', 'REAL-TIME', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Thundering Herd Reconnect Storms', 'Jittered exponential reconnect backoff and delta sync on resume.', 'left', 'REAL-TIME', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a 10M-User Chat / Presence System', 'Handle 1:1, small groups, offline push, and read receipts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Mitigate a Gateway Crash Reconnect Storm', 'Add client jitter + token-bucket admission at edge.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. News Feed & Fan-Out Architectures',
          'Fan-out-on-write (push) vs fan-out-on-read (pull), hybrid celebrity model, cursor pagination, and ranking.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'FEEDS',
          [
            st('Push (Fan-Out on Write) vs Pull (on Read)', 'Fast precomputed timeline reads vs avoiding 50M-follower write amplification.', 'left', 'FEEDS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Hybrid Celebrity Fan-Out', 'Pushing normal users to follower Redis timelines and merging celebrities at read time.', 'left', 'FEEDS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Cursor Pagination vs Offset Pagination', 'Avoiding duplicate/skipped posts on live feeds with keyset cursors.', 'left', 'FEEDS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design Twitter/X / Instagram Home Timeline', 'Walk through post creation, media upload, hybrid fan-out, and pagination.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Replace OFFSET Pagination with Keyset Cursor', 'Eliminate drift and O(N) deep-page scans on active feeds.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Search, Autocomplete & Geospatial Systems',
          'Inverted indexes, Trie/prefix caching, Geohash vs Quadtree vs S2/H3 cells, and proximity queries.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SEARCH & GEO',
          [
            st('Inverted Indexes & Typeahead Tries', 'Sharded search indexes, top-K prefix caches, and debounced client queries.', 'left', 'SEARCH & GEO', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Geospatial Indexing (Geohash, Quadtree, H3)', 'Handling boundary edge cases (8 neighboring cells) and dynamic density.', 'left', 'SEARCH & GEO', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('High-Write Location Updates (Uber/Delivery)', 'Batching driver GPS pings in memory/Redis before periodic cold archival.', 'left', 'SEARCH & GEO', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design Nearby Drivers / Yelp Search', 'Compare Geohash vs Quadtree for 1M moving drivers + 5km radius queries.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Design Search Autocomplete for 100M Queries/Day', 'Use Trie + top-10 materialized cache + async frequency aggregation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Consistency, Transactions & Saga Pattern',
          'CAP/PACELC tradeoffs, 2PC limits, choreography vs orchestration Sagas, and idempotent compensation.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'CONSISTENCY',
          [
            st('CAP & PACELC in Real Systems', 'Choosing latency vs consistency during normal operation (EL/EC), not just partitions.', 'left', 'CONSISTENCY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Why 2PC Doesn’t Scale Across Microservices', 'Blocking locks and coordinator SPOFs vs eventual consistency.', 'left', 'CONSISTENCY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Saga Pattern (Orchestration vs Choreography)', 'Compensating transactions for failed multi-service bookings/payments.', 'left', 'CONSISTENCY', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a Distributed Travel Booking Saga', 'Coordinate Flight + Hotel + Payment with compensating cancellations.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Handle Ambiguous Payment Timeout Safely', 'Reconcile unknown-state charges via idempotency keys and polling.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Blob Storage, Video Streaming & Task Schedulers',
          'Presigned direct uploads, chunked multipart/dedup, HLS/DASH adaptive bitrate, and distributed job schedulers.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'learn_anytime' },
          'MEDIA & JOBS',
          [
            st('Direct-to-Object-Storage Uploads', 'Offloading GBs from API servers with presigned URLs + completion webhooks.', 'left', 'MEDIA & JOBS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Video Transcoding & Adaptive Bitrate (HLS)', 'Chunking into GOP segments, parallel DAG transcoding, and CDN edge delivery.', 'left', 'MEDIA & JOBS', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Distributed Job Scheduler / Cron', 'DB leasing/partitioned delay queues vs polling every second.', 'left', 'MEDIA & JOBS', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Design YouTube / Video Upload & Streaming', 'Cover chunked upload, DAG transcoding workers, HLS segments, and CDN.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Design a Scalable Delayed-Notification Scheduler', 'Trigger 10M scheduled reminders accurately without DB full scans.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced System Design: multi-region active-active, metrics/logging ingestion, collaborative editing, and classic case studies.', [
        tp(
          '14. Multi-Region Active-Active Architectures',
          'Active-passive vs active-active, data residency, CRDTs/conflict resolution, and cross-region replication cost.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'MULTI-REGION',
          [
            st('Active-Passive vs Active-Active Tradeoffs', 'Failover RTO vs multi-master write conflicts and cross-region RTT.', 'left', 'MULTI-REGION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('User-Home Region Pinning (Cell/Geo Routing)', 'Keeping each user’s primary writes in one region for strong consistency + GDPR.', 'left', 'MULTI-REGION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('CRDTs for Conflict-Free Collaboration', 'G-Counters, LWW-Element-Set, and Yjs/Automerge for offline-first sync.', 'left', 'MULTI-REGION', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Design a Multi-Region SaaS With Data Residency', 'Route EU/US tenants to regional cells with global control plane.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Resolve Concurrent Edits with a CRDT', 'Explain why wall-clock LWW loses updates and how vector clocks/CRDTs help.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. High-Throughput Telemetry & Metrics Systems',
          'Write-heavy TSDBs (Gorilla compression, LSM trees), downsampling, cardinality explosion, and alerting.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'METRICS & LOGS',
          [
            st('Why Metrics Systems Are 99% Write-Heavy', 'Pull vs push ingestion, Kafka buffering, and LSM-tree / Gorilla encoding.', 'left', 'METRICS & LOGS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Rollups, Downsampling & Retention Tiers', 'Keeping 10s resolution for 7d, 5m for 90d, and 1h for 2y.', 'left', 'METRICS & LOGS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Taming High-Cardinality Labels', 'Blocking unbounded user_id/request_id tags before TSDB OOMs.', 'left', 'METRICS & LOGS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Design a Distributed Metrics & Alerting Platform', 'Handle 10M active time series with fast dashboard queries and reliable alerts.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Calculate Storage Reduction from Gorilla + Rollups', 'Compare raw float64 vs delta-of-delta + XOR compression.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Real-Time Collaborative Editing (OT vs CRDT)',
          'Operational Transformation vs CRDTs, cursor presence, snapshot compaction, and WebSocket rooms.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'COLLABORATION',
          [
            st('Operational Transformation (OT) vs CRDTs', 'Centralized server transform ordering (Google Docs) vs P2P/decentralized convergence.', 'left', 'COLLABORATION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Document Partitioning & Checkpointing', 'Compacting operation logs into snapshots so new joiners load fast.', 'left', 'COLLABORATION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Ephemeral Presence vs Durable Ops', 'Separating noisy cursor positions from persisted document mutations.', 'left', 'COLLABORATION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Design a Collaborative Doc Editor', 'Show sticky room routing, op log + S3 snapshots, and presence broadcast.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Walk Through an OT/CRDT Concurrent Insert', 'Trace two users typing at index 5 simultaneously to identical final text.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Payment Systems, Ledgers & Double-Entry Accounting',
          'Immutable append-only ledgers, double-entry invariants, idempotency, reconciliation, and PSP failover.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'FINTECH DESIGN',
          [
            st('Immutable Double-Entry Ledgers', 'Never UPDATE balances in place; sum balanced debit/credit journal entries.', 'left', 'FINTECH DESIGN', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('End-to-End Idempotency & State Machines', 'Pending -> Authorized -> Captured/Failed transitions guarded against duplicates.', 'left', 'FINTECH DESIGN', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Daily External PSP Reconciliation', 'Catching silent drift between internal ledger and Stripe/bank settlement files.', 'left', 'FINTECH DESIGN', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a Wallet & Checkout Ledger Service', 'Guarantee zero double-charges and exact auditability under retries.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Build a Reconciliation Diff Job', 'Match internal ledger transactions against simulated bank settlement CSV.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '18. Web Crawlers, Deduplication & URL Shorteners',
          'Politeness queues, DNS caching, Bloom filters, SimHash near-duplicates, and Base62/KGS shorteners.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'CLASSIC DESIGNS',
          [
            st('Distributed Web Crawler Architecture', 'Frontier politeness queues (per-host), robots.txt, and Bloom/SimHash dedup.', 'left', 'CLASSIC DESIGNS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('URL Shortener at Scale', 'Base62 counter/KGS vs hash-collision handling, 301 vs 302 analytics tradeoff.', 'left', 'CLASSIC DESIGNS', { difficulty: 'beginner', hours: 0.75, badge: 'alternative' }),
            st('Trap & Infinite-Loop Avoidance', 'Detecting calendar traps, max depth, and cyclic redirects.', 'left', 'CLASSIC DESIGNS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Design a Polite 1B-Page Web Crawler', 'Prevent hammering single domains while saturating worker bandwidth.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Design URL Shortener With Click Analytics', 'Handle 100k redirect QPS with <10ms p99 and async Kafka click counting.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. LLM & AI Inference Platform Design',
          'Token-bucket quota per tenant, semantic/KV caching, streaming SSE gateways, async evals, and RAG scale.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'AI SYSTEMS',
          [
            st('Gateway Routing, Token Quotas & Streaming', 'Managing slow 30-second SSE streams, TTFT SLAs, and token-per-minute limits.', 'left', 'AI SYSTEMS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Batching & KV-Cache Locality Routing', 'Routing shared-prefix requests to warm GPU replicas (RadixAttention).', 'left', 'AI SYSTEMS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Scaling Vector + Hybrid Search', 'Sharding HNSW indexes, quantization (PQ/SQ), and async ingestion pipelines.', 'left', 'AI SYSTEMS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Design a Multi-Tenant Enterprise AI Gateway', 'Include token-rate limiting, prefix-aware routing, fallback, and cost ledger.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Size GPU Replicas for 1,000 Concurrent Streams', 'Calculate VRAM, KV cache, and tokens/sec headroom.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Full System Design Mock & Tradeoff Capstone',
          'Complete 45-minute end-to-end architecture specs for 2 flagship systems with capacity math, diagrams, failure modes, and bottlenecks.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Requirements, Math & High-Level Flow', 'Clear APIs, QPS/storage math, and end-to-end read/write paths.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
            st('Deep Dive: Scaling, Caching & Consistency', 'Sharding keys, cache stampede defense, queues, and idempotency.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.25, badge: 'recommended' }),
            st('Bottlenecks, Monitoring & Failure Modes', 'SPOF elimination, degradation fallbacks, and key SLOs.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Author Complete Design Doc: Global Ride-Sharing', 'Cover matching, Geo/H3 updates, trip state machine, and surge pricing.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Author Complete Design Doc: Distributed Notification Engine', 'Cover priority queues, rate limits, provider failover, and deduplication.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'distributed-systems',
    category: 'Specialized',
    title: 'Distributed Systems',
    shortTitle: 'Distributed Systems',
    description: 'Complete Distributed Systems roadmap divided into 3 priority tiers covering partial failures, clocks & logical time, consensus (Raft/Paxos), replication, distributed transactions, storage engines, and formal verification.',
    difficulty: 'advanced',
    tags: ['distributed-systems', 'raft', 'consensus', 'replication', 'crdts', 'kafka', 'tla+'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Distributed Systems core: fallacies & partial failures, physical vs logical clocks, consistency models, replication, consensus (Raft), partitioning, and idempotency.', [
        tp(
          '1. Fallacies of Distributed Computing & Failure Models',
          'Unreliable networks, asymmetric partitions, GC pauses, crash-stop vs crash-recovery vs Byzantine failures.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'FUNDAMENTALS',
          [
            st('Eight Fallacies & Partial Failures', 'Why network calls fail ambiguously—timeout does not mean the server didn’t execute.', 'left', 'FUNDAMENTALS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Crash-Stop, Crash-Recovery & Byzantine Models', 'Comparing benign node restarts against arbitrary/malicious Byzantine behavior.', 'left', 'FUNDAMENTALS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Synchronous vs Asynchronous vs Partially Sync', 'FLP impossibility result and why real protocols assume eventual synchrony.', 'left', 'FUNDAMENTALS', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Map Ambiguous Failure States in an RPC Call', 'Trace client timeout, server crash pre-commit, and crash post-commit.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Simulate Packet Drop & Asymmetric Partition', 'Observe split-view behavior between 3 local nodes using tc/iptables.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Physical Clocks, NTP & Logical Time',
          'Clock skew, NTP leaps, Lamport timestamps, Vector Clocks, and TrueTime / Hybrid Logical Clocks (HLC).',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'TIME & ORDER',
          [
            st('Why Wall Clocks Lie (LWW Pitfalls)', 'How NTP drift and VM pauses cause Last-Write-Wins to silently drop newer writes.', 'left', 'TIME & ORDER', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Lamport Timestamps & Causal Ordering', 'Happens-before relation (a -> b) and total-order tie-breaking with node IDs.', 'left', 'TIME & ORDER', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Vector Clocks & Hybrid Logical Clocks (HLC)', 'Detecting concurrent conflicts vs causality and Spanner/CockroachDB HLC bounds.', 'left', 'TIME & ORDER', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a Vector Clock Concurrent-Write Detector', 'Detect conflicting shopping-cart edits and surface sibling merge.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Implement a Hybrid Logical Clock (HLC)', 'Combine physical ms with logical counter ensuring monotonic causal order.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Consistency Models (Linearizability to Eventual)',
          'Linearizability, Sequential Consistency, Causal Consistency, Read-Your-Writes, and CAP/PACELC.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CONSISTENCY',
          [
            st('Linearizability (Strong Consistency)', 'Single-copy illusion: once a read sees X, all subsequent reads see >= X.', 'left', 'CONSISTENCY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Causal & Session Guarantees', 'Read-your-writes, monotonic reads, and writes-follow-reads without global locks.', 'left', 'CONSISTENCY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('CAP & PACELC Tradeoffs', 'Choosing availability vs consistency under partition, and latency vs consistency normally.', 'left', 'CONSISTENCY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Linearizability History Checker', 'Verify if a recorded concurrent register history is linearizable.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Classify 5 Real Systems on Consistency Spectrum', 'Compare ZooKeeper, DynamoDB, Spanner, Redis, and Cassandra.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Replication & Quorum Systems',
          'Single-leader, multi-leader, leaderless Dynamo quorums (W+R>N), sloppy quorums, and hinted handoff.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'REPLICATION',
          [
            st('Single-Leader Sync vs Async Replication', 'Failover promotion hazards, split-brain, and lost committed-async writes.', 'left', 'REPLICATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Leaderless Quorums (N, W, R)', 'Read repair, anti-entropy Merkle trees, and why W+R>N alone isn’t linearizable.', 'left', 'REPLICATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Sloppy Quorums & Hinted Handoff', 'Trading strict consistency for high write availability during partitions.', 'left', 'REPLICATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a Quorum KV Store (N=3, W=2, R=2)', 'Include versioned values and read-repair on stale replicas.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build a Merkle Tree Anti-Entropy Diff', 'Sync two diverged key-value maps transferring only differing buckets.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Consensus Algorithms: Raft & Paxos',
          'Leader election, randomized election timeouts, log replication, safety invariants, and membership changes.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CONSENSUS',
          [
            st('Terms, Leader Election & Split Votes', 'Majority quorum votes, randomized timeouts, and up-to-date log check.', 'left', 'CONSENSUS', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Log Replication & Safety Invariant', 'prevLogIndex/Term matching, commitIndex advancement, and no-overwrite rules.', 'left', 'CONSENSUS', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Log Compaction (Snapshots) & Read Leases', 'Truncating Raft logs cleanly and serving linearizable reads via ReadIndex.', 'left', 'CONSENSUS', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build Raft Leader Election + Log Replication', 'Pass partition, crash, and stale-leader rejection unit tests.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Trace a Subtle Raft Term-Commit Bug', 'Walk through Figure 8 of the Raft paper (committing prior-term entries).', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Partitioning, Rebalancing & Distributed Hashing',
          'Consistent hashing, Rendezvous hashing, fixed-partition sharding, hot-spot mitigation, and split/merge.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'PARTITIONING',
          [
            st('Consistent Hashing vs Fixed Virtual Shards', 'Why fixed virtual buckets (e.g., 1024 shards) simplify rebalancing over raw rings.', 'left', 'PARTITIONING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Rendezvous (HRW) Hashing', 'Stateless deterministic node selection without ring state.', 'left', 'PARTITIONING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Automatic Shard Splitting & Routing', 'Range split on size/QPS threshold and metadata server caching.', 'left', 'PARTITIONING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Compare Consistent Hashing vs Rendezvous Hashing', 'Benchmark lookup speed and key movement on node failure.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Simulate Hot-Shard Splitting', 'Detect overloaded range and split cleanly across two nodes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Idempotency, Retries & Distributed Locks',
          'Idempotency keys, at-least-once delivery, fencing tokens, lease expiration, and Redlock critiques.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'CORRECTNESS',
          [
            st('Idempotency Keys & Deduplication Stores', 'Storing request hash + response atomically alongside business state.', 'left', 'CORRECTNESS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Distributed Locks & GC-Pause Hazards', 'Why lease-based locks fail without monotonic fencing tokens checked by storage.', 'left', 'CORRECTNESS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('End-to-End vs Hop-by-Hop Guarantees', 'Why TCP reliability doesn’t guarantee application-level exactly-once.', 'left', 'CORRECTNESS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Fencing-Token Storage Guard', 'Reject writes from an expired lock holder even after a 10s process pause.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build an Idempotent Payment Endpoint', 'Handle concurrent duplicate requests and mismatched-payload conflicts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important Distributed Systems breadth: distributed transactions, gossip/membership, CRDTs, stream processing, and storage engines.', [
        tp(
          '8. Distributed Transactions (2PC, Percolator, Calvin)',
          'Two-Phase Commit coordinator blocking, Percolator/CockroachDB parallel commits, and deterministic DBs.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'TRANSACTIONS',
          [
            st('Two-Phase Commit (2PC) & Coordinator Failure', 'Prepare/Commit phases and why participants block if coordinator crashes.', 'left', 'TRANSACTIONS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Distributed MVCC (Spanner / Percolator)', 'Intent records, read-restart under HLC uncertainty, and parallel commit.', 'left', 'TRANSACTIONS', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Deterministic Execution (Calvin / FoundationDB)', 'Ordering transactions first via consensus to eliminate 2PC lock stalls.', 'left', 'TRANSACTIONS', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a 2PC Coordinator with WAL Recovery', 'Recover in-doubt transactions cleanly after simulated coordinator crash.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Compare 2PC vs Saga Latency & Availability', 'Analyze lock hold time under 50ms cross-region RTT.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Gossip Protocols & Cluster Membership (SWIM)',
          'Epidemic broadcast, failure detectors (Phi Accrual, SWIM), incarnation numbers, and brain-split healing.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MEMBERSHIP',
          [
            st('Gossip Dissemination Convergence', 'O(log N) rounds to spread cluster state across thousands of nodes.', 'left', 'MEMBERSHIP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('SWIM Failure Detection', 'Indirect ping-req probes preventing false positives from asymmetric link blips.', 'left', 'MEMBERSHIP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Phi Accrual Failure Detector', 'Adaptive suspicion thresholds instead of brittle fixed timeouts.', 'left', 'MEMBERSHIP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Simulate SWIM Membership + Indirect Ping', 'Verify a single blocked link doesn’t falsely evict a healthy node.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Measure Gossip Convergence Time', 'Plot infection curve across 100, 500, and 1,000 simulated nodes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. CRDTs (Conflict-Free Replicated Data Types)',
          'State-based (CvRDT) vs op-based (CmRDT), G-Counter, PN-Counter, OR-Set, LWW-Register, and RGA/Yjs.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'CRDTs',
          [
            st('Join-Semilattice Properties (ACI)', 'Associative, Commutative, Idempotent merges guaranteeing strong eventual consistency.', 'left', 'CRDTs', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Counters & Sets (PN-Counter, OR-Set)', 'Handling concurrent add + remove cleanly via unique tags (observed-remove).', 'left', 'CRDTs', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Garbage Collecting Tombstones', 'Balancing causality metadata growth against offline sync windows.', 'left', 'CRDTs', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement an OR-Set & PN-Counter in Code', 'Merge out-of-order and duplicate state snapshots and assert convergence.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build a Multi-Node Shopping Cart Sync', 'Allow offline edits on two clients and merge cleanly with zero lost adds.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Distributed Storage Engines (LSM-Trees vs B-Trees)',
          'MemTables, SSTables, WAL, Bloom filters, leveled vs tiered compaction, and write/read/space amplification.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'STORAGE ENGINES',
          [
            st('LSM-Tree Write Path & SSTables', 'Sequential WAL + MemTable -> immutable SSTables for high write throughput.', 'left', 'STORAGE ENGINES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Bloom Filters & Compaction Strategies', 'Skipping non-matching SSTables and managing write vs space amplification.', 'left', 'STORAGE ENGINES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Distributed Log & Object Stores', 'Segment replication, erasure coding (Reed-Solomon), and scrubber verification.', 'left', 'STORAGE ENGINES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Mini Bitcask / LSM Key-Value Store', 'Support WAL recovery, MemTable flush, Bloom filter, and compaction.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Benchmark Read vs Write Amplification', 'Compare point lookups and range scans before and after compaction.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Stream Processing & Windowing (Flink / Kafka Streams)',
          'Event time vs processing time, watermarks, tumbling/sliding windows, late data, and Chandy-Lamport checkpoints.',
          { difficulty: 'advanced', hours: 2.5, badge: 'learn_anytime' },
          'STREAMING',
          [
            st('Event Time vs Processing Time & Watermarks', 'Handling out-of-order mobile/IoT events accurately with bounded lateness.', 'left', 'STREAMING', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Stateful Aggregations & Chandy-Lamport Snapshots', 'Distributed checkpoint barriers for exact stateful recovery on crash.', 'left', 'STREAMING', { difficulty: 'advanced', hours: 0.75, badge: 'learn_anytime' }),
            st('Backpressure Across Operator DAGs', 'Credit-based flow control preventing OOMs when downstream sinks slow down.', 'left', 'STREAMING', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Implement Watermark-Based 1-Minute Windowing', 'Process out-of-order events and emit accurate per-window counts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Test Stateful Recovery After Worker Kill', 'Restore operator state from checkpoint without double-counting.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Deep distributed verification: TLA+/Alloy formal specs, deterministic simulation testing, Byzantine fault tolerance, and capstone.', [
        tp(
          '13. Formal Specification with TLA+ / PlusCal',
          'Modeling state spaces, safety invariants, liveness/temporal properties, and catching concurrency bugs early.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'FORMAL METHODS',
          [
            st('State-Machine Modeling in TLA+ / PlusCal', 'Writing concise specs of protocols before writing 5,000 lines of code.', 'left', 'FORMAL METHODS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Safety Invariants vs Liveness Properties', 'Checking "nothing bad ever happens" and "something good eventually happens" (fairness).', 'left', 'FORMAL METHODS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('TLC Model Checker Exploration', 'Exhaustively finding 12-step race conditions human tests would never hit.', 'left', 'FORMAL METHODS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Model a Two-Phase Commit Protocol in TLA+', 'Verify atomicity invariant holds across node crashes and message loss.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Find a Broken Lock Bug with TLC', 'Observe the exact counterexample trace violating mutual exclusion.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. Deterministic Simulation Testing (FoundationDB / TigerBeetle)',
          'Virtualizing clocks, network, disk, and RNGs so every distributed failure seed is 100% reproducible.',
          { difficulty: 'advanced', hours: 3, badge: 'alternative' },
          'SIMULATION',
          [
            st('Single-Process Event-Loop Simulation', 'Running 10 nodes in one deterministic thread with seeded RNG.', 'left', 'SIMULATION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Injecting Disk Corruptions, Clocks & Partitions', 'Fuzzing thousands of virtual hours of chaos in minutes.', 'left', 'SIMULATION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('100% Reproducible Failure Seeds', 'Replaying a 1-in-a-million race bug deterministically in a debugger.', 'left', 'SIMULATION', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Seeded Simulated Network Layer', 'Inject deterministic packet drops, reordering, and clock skew in tests.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Fuzz Your Raft/Quorum Impl with 500 Seeds', 'Verify linearizability invariant holds across every random fault seed.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Jepsen-Style Fault Injection & Black-Box Testing',
          'Nemesis fault injectors, client history recording, Elle transactional anomaly detection, and recovery checks.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'FAULT TESTING',
          [
            st('Nemesis Processes (Kill, Pause, Partition, Clock)', 'Continuously attacking a live multi-node cluster during client traffic.', 'left', 'FAULT TESTING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Checking Serializability & Snapshot Isolation (Elle)', 'Detecting dirty reads, lost updates, and cycles in transaction histories.', 'left', 'FAULT TESTING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Validating Recovery After Healing', 'Ensuring the cluster resumes progress once partitions heal.', 'left', 'FAULT TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Run a Mini Nemesis Harness Against Redis/Postgres', 'Inject primary kill/pause during writes and verify zero lost acked writes.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Check History for Lost Updates', 'Assert final state matches sum of acknowledged client operations.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Byzantine Fault Tolerance (PBFT & HotStuff)',
          '3f+1 node requirement, equivocation, view changes, threshold signatures, and BFT vs CFT tradeoffs.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'BFT',
          [
            st('Why BFT Requires 3f + 1 Nodes', 'Handling f malicious nodes + f slow nodes simultaneously.', 'left', 'BFT', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('PBFT (O(N²)) vs Linear HotStuff (O(N))', 'Collecting quorum certificates via a leader with threshold signatures.', 'left', 'BFT', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('When BFT Is Unnecessary', 'Why trusted datacenter infra uses CFT (Raft/Paxos) for 10x better throughput.', 'left', 'BFT', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Trace an Equivocating Leader Attack', 'Show how Prepare/Commit quorum certificates prevent conflicting commits.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Compare Raft vs HotStuff Message Complexity', 'Calculate messages per round at N=4, 10, and 50 validators.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Distributed Coordination Services (ZooKeeper / etcd)',
          'Ephemeral nodes, watches, leases, linearizable reads, and avoiding ZooKeeper/etcd anti-patterns.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'COORDINATION',
          [
            st('Watches, Leases & Ephemeral Nodes', 'Building service discovery, leader election, and config distribution.', 'left', 'COORDINATION', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('etcd MVCC & Revision Ordering', 'Using compare-and-swap (Txn) and revision watches without polling.', 'left', 'COORDINATION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Avoiding Coordination Bottlenecks', 'Never storing bulk app data or high-churn metrics inside etcd/ZK.', 'left', 'COORDINATION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Implement Leader Election with etcd Leases', 'Handle lease renewal failure cleanly and step down immediately.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Verify Watch Resume After Disconnect', 'Resume from last observed revision without missing updates.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Tail-Latency Engineering (Hedging & Speculative Execution)',
          'Tail-at-scale amplification, hedged requests, backup requests, and adaptive concurrency limits.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'TAIL LATENCY',
          [
            st('The Tail-at-Scale Problem', 'Why a fan-out of 50 services turns 1% p99 slowness into 40% slow requests.', 'left', 'TAIL LATENCY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Hedged & Tied Requests', 'Sending a backup request after p95 delay and cancelling the slower one.', 'left', 'TAIL LATENCY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Limiting Hedge Amplification', 'Capping hedged retries at <=5% extra load to avoid cascading collapse.', 'left', 'TAIL LATENCY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Implement Hedged RPC Client With Token Bucket', 'Measure p99 latency drop under simulated 2% GC-pause nodes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Calculate Fan-Out Tail Amplification', 'Compute overall p99 across 1, 10, and 100 parallel shard calls.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Classic Distributed Papers & Case Studies',
          'Dynamo, Bigtable, Spanner, Raft, Kafka, Chubby, and FoundationDB architectural lessons.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'PAPERS',
          [
            st('Storage & Consensus Classics', 'Dynamo (sloppy quorums), Bigtable (LSM+Chubby), Spanner (TrueTime+Paxos).', 'left', 'PAPERS', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Log & Simulation Classics', 'Kafka (log-centric architecture) and FoundationDB (deterministic simulation).', 'left', 'PAPERS', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('How to Read Distributed Systems Papers', 'Extracting assumptions, failure models, and what aged poorly.', 'left', 'PAPERS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Write a 1-Page Synthesis of 2 Classic Papers', 'Compare Dynamo vs Spanner consistency and hardware assumptions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Present a Failure-Model Critique', 'Identify where an older paper’s assumptions break in modern cloud VMs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '20. Replicated Fault-Tolerant KV Store Capstone',
          'Build a multi-node Raft-backed sharded KV store with deterministic fault simulation, snapshots, and linearizable reads.',
          { difficulty: 'advanced', hours: 4.5, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Raft Consensus Core + Log Compaction', 'Leader election, log replication, persistence, and snapshot install.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Linearizable KV State Machine', 'Idempotent client request table (clientId + seqNum) + ReadIndex.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.25, badge: 'recommended' }),
            st('Deterministic Chaos Test Suite', 'Survive partitions, crashes, restarts, and packet reordering.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.25, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Pass Full Partition & Crash Linearizability Suite', 'Verify zero split-brain and zero lost committed writes across 100 seeds.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Benchmark Throughput & Failover Recovery Time', 'Measure leader election recovery under 500ms after primary kill.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'embedded-systems',
    category: 'Specialized',
    title: 'Embedded Systems',
    shortTitle: 'Embedded',
    description: 'Complete Embedded Systems roadmap divided into 3 priority tiers covering bare-metal C/Rust, MCU architectures, GPIO/PWM/ADC, UART/SPI/I2C/CAN, interrupts & DMA, RTOS (FreeRTOS/Zephyr), power, and hardware debugging.',
    difficulty: 'intermediate',
    tags: ['embedded', 'c', 'rust', 'rtos', 'freertos', 'spi', 'i2c', 'dma'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Embedded core: embedded C/bitwise registers, MCU memory map & linker scripts, GPIO/timers/ADC, UART/SPI/I2C buses, interrupts/volatile, DMA, and logic analyzer debugging.', [
        tp(
          '1. Embedded C, Bitwise Ops & Volatile Semantics',
          'Fixed-width types (stdint.h), bitmasking/shifting, volatile for MMIO/ISRs, const-in-flash, and avoiding heap fragmentation.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'EMBEDDED C',
          [
            st('Bit Manipulation & Register Macros', 'Set, clear, toggle, and field-mask bitfields cleanly without UB.', 'left', 'EMBEDDED C', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('When volatile Is Required (and Not Enough)', 'MMIO hardware registers and ISR-shared flags vs atomics/critical sections.', 'left', 'EMBEDDED C', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Static Allocation Over Dynamic malloc()', 'Deterministic ring buffers and memory pools avoiding fragmentation on MCUs.', 'left', 'EMBEDDED C', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a Lock-Free SPSC Ring Buffer', 'Handle ISR producer and main-loop consumer safely with power-of-2 sizing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Audit Sample C Driver for Missing volatile/UB', 'Fix compiler-optimized-away polling loops and signed shift UB.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. MCU Architecture, Memory Map & Linker Scripts',
          'ARM Cortex-M / RISC-V basics, Flash vs SRAM, .text/.data/.bss/stack/heap, startup code, and vector tables.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ARCHITECTURE',
          [
            st('Flash (.text/.rodata) vs SRAM (.data/.bss/stack)', 'How startup Reset_Handler copies .data from Flash and zeroes .bss.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Reading Linker Scripts (.ld) & Map Files', 'Understanding MEMORY regions, SECTIONS, and hunting RAM/Flash hogs.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Vector Tables & Fault Handlers', 'HardFault, MemManage, BusFault, and stack pointer MSP vs PSP.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Minimal Bare-Metal Blinky Without HAL', 'Craft vector table, startup reset, linker script, and blink via MMIO.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Inspect Binary Size with arm-none-eabi-size/nm', 'Trim 20% Flash/RAM by removing printf bloat and unused sections.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Clocks, GPIO, Timers, PWM & ADC/DAC',
          'Clock trees/PLLs, push-pull vs open-drain, debouncing, hardware timers, PWM duty cycle, and ADC sampling.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'PERIPHERALS',
          [
            st('Clock Trees, PLLs & Peripheral Gating', 'Enabling peripheral clocks before register access and balancing MHz vs mA.', 'left', 'PERIPHERALS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('GPIO Modes, Pull-Ups & Switch Debouncing', 'Push-pull vs open-drain, Schmitt triggers, and timer-based debounce.', 'left', 'PERIPHERALS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Timers, Input Capture, PWM & ADC', 'Prescalers, auto-reload, motor/LED PWM, and Nyquist/impedance in ADCs.', 'left', 'PERIPHERALS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Drive a Servo/LED with Hardware PWM', 'Configure timer prescaler + ARR + CCR for exact frequency and duty sweep.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Sample & Filter an Analog Sensor via ADC', 'Apply exponential moving average and convert raw counts to millivolts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Serial Protocols: UART, SPI & I2C',
          'Baud/framing/RS-485, SPI CPOL/CPHA modes & chip select, I2C pull-ups/ACK/NACK/clock stretching.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'BUSES',
          [
            st('UART Framing, Flow Control & DMA RX', '8N1 framing, baud mismatch tolerance, and idle-line detection for variable packets.', 'left', 'BUSES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('SPI Modes (CPOL/CPHA) & Full-Duplex', 'High-speed MOSI/MISO/SCLK transfers and multi-slave CS hygiene.', 'left', 'BUSES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('I2C Open-Drain, Pull-Ups & Bus Recovery', '7-bit addressing, ACK/NACK, pull-up resistor sizing, and 9-clock stuck-SDA recovery.', 'left', 'BUSES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Register Driver for an I2C IMU/Sensor', 'Read WHO_AM_I, configure sampling, and recover cleanly from NACK.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Decode SPI & I2C Captures on Logic Analyzer', 'Verify CPOL/CPHA timing and measure actual bus clock frequency.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Interrupts (NVIC), Critical Sections & DMA',
          'ISR latency, NVIC priorities/preemption, keeping ISRs short, and zero-CPU DMA transfers.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'INTERRUPTS & DMA',
          [
            st('Interrupt Priorities & Preemption (NVIC)', 'Setting priority groups and avoiding priority inversion or nested stack overflow.', 'left', 'INTERRUPTS & DMA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fast ISRs + Deferred Processing', 'Setting flags/pushing to ring buffer in ISR; never blocking or calling printf in ISR.', 'left', 'INTERRUPTS & DMA', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('DMA (Direct Memory Access) Pipelines', 'Circular/ping-pong DMA buffers for continuous ADC/UART/SPI without CPU stalls.', 'left', 'INTERRUPTS & DMA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Double-Buffered DMA Audio/ADC Capture', 'Process half-transfer and transfer-complete interrupts without dropping samples.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Measure ISR Latency & Jitter with GPIO Toggle', 'Probe pin high-low inside ISR on an oscilloscope/logic analyzer.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Hardware Debugging (SWD/JTAG, GDB, Logic Analyzer)',
          'ST-Link/J-Link/OpenOCD, SWO/RTT logging, HardFault backtracing, multimeter, and Saleae/sigrok.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DEBUGGING',
          [
            st('SWD/JTAG Breakpoints, Watchpoints & RTT', 'Non-blocking SEGGER RTT / SWO printf instead of slow blocking UART prints.', 'left', 'DEBUGGING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Decoding Cortex-M HardFaults', 'Inspecting CFSR, HFSR, stacked PC/LR registers to find exact faulting instruction.', 'left', 'DEBUGGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Oscilloscope & Logic Analyzer Triage', 'Checking power rails, ripple, ground bounce, and protocol timing violations.', 'left', 'DEBUGGING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Trigger & Diagnose an Intentional HardFault', 'Unpack stacked PC/LR in fault handler to pinpoint null/unaligned access.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Capture & Decode UART/I2C Timing with PulseView', 'Verify rise times, pull-up strength, and bit framing.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important Embedded breadth: RTOS (FreeRTOS/Zephyr), CAN/Modbus, Bootloaders & OTA, Watchdogs/Low-Power, and Embedded Rust.', [
        tp(
          '7. RTOS Mastery (FreeRTOS / Zephyr)',
          'Preemptive scheduling, tasks/stacks, queues/semaphores/mutexes, priority inversion, and task notifications.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'RTOS',
          [
            st('Tasks, Context Switching & Stack Sizing', 'Watermarking task high-water marks and enabling stack-overflow hooks.', 'left', 'RTOS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Synchronization & Priority Inheritance', 'Queues vs binary semaphores vs mutexes (avoiding priority inversion).', 'left', 'RTOS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Direct-to-Task Notifications & Software Timers', 'Lightweight ISR-to-task signaling 45% faster than binary semaphores.', 'left', 'RTOS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a 3-Task FreeRTOS/Zephyr Sensor App', 'Sensor DMA -> Queue -> Processing Task -> Comms Task with stack checks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Reproduce & Fix Priority Inversion', 'Observe medium task starving high task and fix with priority-inheritance Mutex.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. State Machines & Clean Firmware Architecture',
          'Hierarchical/table-driven FSMs, HAL abstraction layers, host-side unit testing, and CMake/Meson builds.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'FIRMWARE ARCH',
          [
            st('Table-Driven & Hierarchical State Machines', 'Eliminating spaghetti boolean flags in protocol parsers and device modes.', 'left', 'FIRMWARE ARCH', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Decoupling Logic From Silicon HAL', 'Putting pure drivers/state machines behind interfaces so they run on host x86.', 'left', 'FIRMWARE ARCH', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Host-Side Unit Testing & Faking Registers', 'Running Unity/CppUTest/pytest in CI on every firmware commit.', 'left', 'FIRMWARE ARCH', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Refactor Firmware Control Loop into an FSM', 'Model Init -> Idle -> Active -> Fault -> Recovery cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Run Host-Side Unit Tests on Packet Parser', 'Test CRC, framing, and partial-packet edge cases in GitHub Actions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Bootloaders, Flash Partitioning & Safe OTA',
          'Dual-bank A/B slots, MCUboot, CRC/ECDSA signature verification, and power-loss atomic rollback.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'BOOT & OTA',
          [
            st('Flash Erase/Write Mechanics & Wear Leveling', 'Why NOR Flash erases in sectors (4KB+) and needs power-safe state.', 'left', 'BOOT & OTA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('A/B Dual-Slot Updates & Rollback', 'Booting new image with trial flag and reverting automatically if self-test fails.', 'left', 'BOOT & OTA', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Signed Firmware Images (MCUboot)', 'Verifying ECDSA/Ed25519 signatures before jumping to application vector.', 'left', 'BOOT & OTA', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure MCUboot A/B Swap & Rollback', 'Flash bad test image that omits confirm() and verify auto-revert.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Verify Firmware Image Signature Before Boot', 'Reject tampered binary bytes cleanly in bootloader.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Low-Power Design, Sleep Modes & Watchdogs',
          'Run/Sleep/Stop/Standby current, wake sources, tickless idle, IWDG/WWDG watchdogs, and brown-out reset.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'POWER & SAFETY',
          [
            st('Sleep, Deep-Sleep & Standby Modes', 'Dropping mA to uA by gating clocks, floating-pin hygiene, and RTC wakeups.', 'left', 'POWER & SAFETY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Independent & Window Watchdogs', 'Recovering from lockups without masking infinite busy-loop bugs.', 'left', 'POWER & SAFETY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Brown-Out Detectors (BOD) & Reset Causes', 'Logging RCC reset flags so field crashes distinguish POR vs WDG vs HardFault.', 'left', 'POWER & SAFETY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Measure & Cut MCU Sleep Current Under 20uA', 'Fix floating GPIO leakage and enter Stop/DeepSleep between sensor reads.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Persist Crash & Reset-Reason Telemetry', 'Save HardFault PC + reset cause to no-init RAM across watchdog reset.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Industrial & Automotive Buses (CAN, RS-485, USB)',
          'Differential signaling, CAN arbitration/filters/CAN-FD, Modbus RTU over RS-485, and USB CDC/HID.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'learn_anytime' },
          'INDUSTRIAL BUS',
          [
            st('Differential Noise Immunity (CAN & RS-485)', 'Twisted pair termination (120 ohm), half-duplex DE/RE timing, and ESD protection.', 'left', 'INDUSTRIAL BUS', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('CAN Bus Arbitration & Hardware Filters', 'Non-destructive bitwise ID arbitration, error frames, and CAN-FD payloads.', 'left', 'INDUSTRIAL BUS', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('USB Device Basics (CDC, HID, DFU)', 'Descriptors, endpoints, and avoiding USB enumeration hangs.', 'left', 'INDUSTRIAL BUS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Exchange & Filter Frames on a CAN Bus', 'Configure hardware acceptance filters and handle bus-off recovery.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Implement a CRC-16 Modbus RTU Frame Parser', 'Validate timing gaps and checksums over UART/RS-485.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '12. Embedded Rust (no_std, Embassy, RTIC)',
          'Memory safety without GC, PAC/HAL/embedded-hal traits, Embassy async/await on MCUs, and probe-rs.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'learn_anytime' },
          'EMBEDDED RUST',
          [
            st('#![no_std] & Ownership for Hardware Pins', 'Compile-time proof that two drivers never mutate the same GPIO/SPI pin.', 'left', 'EMBEDDED RUST', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('embedded-hal Traits & Portable Drivers', 'Writing sensor crates once and running on STM32, nRF52, ESP32, or RP2040.', 'left', 'EMBEDDED RUST', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Embassy Async Executors on MCUs', 'Zero-allocation async/await tasks replacing complex RTOS callbacks.', 'left', 'EMBEDDED RUST', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Build an Embassy Async Sensor Node in Rust', 'Blink LED + read I2C sensor + log via defmt/probe-rs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Port a C Ring Buffer or Driver to Safe Rust', 'Verify zero panic paths and compact Flash footprint.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced Embedded: Embedded Linux (Yocto/Buildroot), DSP/Fixed-Point, TinyML/Edge AI, Safety/MISRA, and Capstone.', [
        tp(
          '13. Embedded Linux (U-Boot, Device Tree, Yocto/Buildroot)',
          'Bootloader -> Kernel -> Rootfs, Device Tree (.dts) hardware description, Buildroot vs Yocto, and PREEMPT_RT.',
          { difficulty: 'advanced', hours: 3, badge: 'alternative' },
          'EMBEDDED LINUX',
          [
            st('Embedded Linux Boot Chain & Device Trees', 'SPL -> U-Boot -> Linux Kernel + .dtb hardware mapping without hardcoding.', 'left', 'EMBEDDED LINUX', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Buildroot vs Yocto Project', 'Fast single-product rootfs images vs flexible multi-board Yocto layers.', 'left', 'EMBEDDED LINUX', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Userspace I/O (libgpiod, spidev, i2c-dev)', 'Replacing deprecated sysfs GPIO and tuning PREEMPT_RT determinism.', 'left', 'EMBEDDED LINUX', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Custom Minimal Image with Buildroot', 'Boot QEMU/SBC with custom kernel config, read-only rootfs, and app.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Edit a Device Tree Overlay for SPI/I2C', 'Enable a sensor node cleanly in .dts and verify in /dev.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. Fixed-Point Math, DSP & Motor Control',
          'Q-format arithmetic, CMSIS-DSP FFT/FIR/IIR filters, PID loops, and FOC basics.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'DSP & CONTROL',
          [
            st('Fixed-Point (Q15/Q31) vs Hardware FPU', 'Avoiding expensive soft-float emulation on Cortex-M0/M3 cores.', 'left', 'DSP & CONTROL', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Digital Filtering & CMSIS-DSP', 'FIR/IIR low-pass filters, anti-aliasing, and windowed FFT vibration analysis.', 'left', 'DSP & CONTROL', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Discrete PID Loops & Anti-Windup', 'Fixed-dt timer-triggered control loops with integral clamping.', 'left', 'DSP & CONTROL', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Implement a Fixed-Point PID Controller', 'Include derivative-on-measurement and integrator anti-windup.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Run CMSIS-DSP FFT on Noisy Sensor Signal', 'Detect dominant vibration frequency cleanly on MCU.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. TinyML & Edge AI on Microcontrollers',
          'INT8 quantization, TFLite Micro / ExecuTorch, CMSIS-NN SIMD kernels, and memory arena planning.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'TINYML',
          [
            st('Fitting Neural Nets in 256KB SRAM', 'Full INT8 weight/activation quantization and static tensor arenas.', 'left', 'TINYML', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('CMSIS-NN & NPU Acceleration', 'Using Cortex-M SIMD / Ethos-U NPU for 5-10x faster inference.', 'left', 'TINYML', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Keyword Spotting & Anomaly Classification', 'Streaming audio/IMU ring buffers into lightweight 1D-CNN/DS-CNN models.', 'left', 'TINYML', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Deploy an INT8 Keyword/Gesture Model on MCU', 'Verify RAM arena size, inference ms, and <1mW average duty.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Profile Inference Cycles with DWT->CYCCNT', 'Measure exact CPU cycle count per layer.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Hardware-in-the-Loop (HIL) & Automated Test Rigs',
          'Pytest + probe-rs/OpenOCD, relay power cycling, logic capture assertions, and CI firmware verification.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'HIL TESTING',
          [
            st('Automated Flash -> Reset -> Assert Pipelines', 'Running real-silicon regression tests on every PR via self-hosted runners.', 'left', 'HIL TESTING', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Fault Injection on Test Rigs', 'Simulating sensor disconnects, brownouts, and noisy buses automatically.', 'left', 'HIL TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Measuring Current & Timing in CI', 'Catching power-leak regressions before shipping firmware.', 'left', 'HIL TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Python HIL Smoke-Test Script', 'Flash ELF via probe-rs/pyOCD, verify RTT boot log, and check I2C read.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Automate Power-Cycle Boot Reliability Test', 'Run 50 relay/reset cycles and assert 100% clean boot.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Embedded Security & Root of Trust',
          'Secure boot, TrustZone-M, flash readout protection (RDP), encrypted flash, and side-channel awareness.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'SECURITY',
          [
            st('Readout Protection & Debug Lockout', 'Disabling SWD/JTAG in production (or authenticated debug) to stop firmware dumps.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Hardware Root of Trust & Secure Elements', 'Storing device private keys in ATECC608 / TrustZone rather than plaintext Flash.', 'left', 'SECURITY', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Voltage/Clock Glitching Awareness', 'Redundant critical checks and hardware glitch detectors.', 'left', 'SECURITY', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Audit Firmware Binary for Plaintext Secrets', 'Run strings/entropy scan and move keys to secure element/keyslot.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Verify Secure Boot Chain Signature Failure', 'Confirm locked bootloader halts on 1-bit-flipped app image.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Schematic Reading & Hardware Bring-Up',
          'Reading KiCad/Altium schematics, datasheets, pull-ups, decoupling caps, level shifting, and bring-up checklists.',
          { difficulty: 'beginner', hours: 2, badge: 'learn_anytime' },
          'HARDWARE',
          [
            st('Reading MCU Datasheets & Reference Manuals', 'Pin muxing (AF), absolute max ratings, errata sheets, and power sequencing.', 'left', 'HARDWARE', { difficulty: 'beginner', hours: 0.75, badge: 'learn_anytime' }),
            st('Essential Circuit Awareness for Firmware Devs', 'Decoupling caps, I2C pull-ups, 3.3V vs 5V logic levels, and flyback diodes.', 'left', 'HARDWARE', { difficulty: 'beginner', hours: 0.75, badge: 'learn_anytime' }),
            st('First-Board Bring-Up Sequence', 'Current-limited bench supply -> rails check -> SWD ID -> clock -> blink -> buses.', 'left', 'HARDWARE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Create a First-Board Bring-Up Checklist', 'Order power, clock, SWD, flash, and peripheral smoke checks safely.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Check an MCU Errata Sheet for a Real Silicon Bug', 'Find a known I2C/DMA errata and read the documented workaround.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '19. Coding Standards & Static Analysis (MISRA / clang-tidy)',
          'MISRA-C:2012/2023 practical rules, cppcheck, clang-tidy, compiler warnings (-Wall -Wextra -Werror), and traceability.',
          { difficulty: 'intermediate', hours: 1.5, badge: 'alternative' },
          'QUALITY',
          [
            st('Compiler Warnings as Errors & Sanitizers', 'Catching uninitialized vars, implicit conversions, and format bugs at compile time.', 'left', 'QUALITY', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('MISRA-C Practical Core Rules', 'Bounded loops, explicit casts, no recursion, and single-exit/clear control flow.', 'left', 'QUALITY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Traceability in Safety-Critical Domains', 'Linking requirements -> code -> unit/HIL tests for IEC 61508 / ISO 26262.', 'left', 'QUALITY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Enable Strict Warnings + clang-tidy in CI', 'Resolve all warnings cleanly across a firmware codebase.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Write MISRA-Compliant Static State Machine', 'Verify zero dynamic allocation, zero recursion, and bounded loops.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Production Embedded Firmware Capstone',
          'Build a complete RTOS/Embassy firmware node with DMA sensor pipeline, FSM, signed OTA slot support, watchdog recovery, and host + HIL tests.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('RTOS + DMA Sensor + FSM Architecture', 'Clean HAL separation, non-blocking DMA acquisition, and state machine.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
            st('Power, Watchdog & Crash Telemetry', 'Low-power sleep duty cycle, IWDG, and persistent reset/fault logging.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.25, badge: 'recommended' }),
            st('Signed OTA & Automated CI Verification', 'MCUboot A/B image + host unit tests + static analysis in CI.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Ship Complete Firmware Repo + Logic Traces', 'Include CI unit tests, memory map budget, and logic analyzer captures.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Demonstrate Watchdog & Bad-OTA Auto-Rollback', 'Prove device recovers autonomously from both hang and bad update.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'iot',
    category: 'Specialized',
    title: 'Internet of Things (IoT)',
    shortTitle: 'IoT',
    description: 'Complete IoT roadmap divided into 3 priority tiers covering edge sensors/actuators, connectivity (Wi-Fi/BLE/LoRaWAN/Thread), MQTT/CoAP protocols, cloud ingestion, fleet OTA, device security, and edge analytics.',
    difficulty: 'intermediate',
    tags: ['iot', 'mqtt', 'lorawan', 'ble', 'esp32', 'ota', 'edge'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority IoT core: end-to-end IoT architecture, edge hardware (ESP32/nRF/Pi), MQTT pub/sub & QoS, Wi-Fi/BLE connectivity, time-series cloud ingestion, and device authentication.', [
        tp(
          '1. End-to-End IoT Architecture & Edge vs Cloud',
          'Sensors/actuators, gateways vs direct-to-cloud, intermittent connectivity, and edge-processing tradeoffs.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'ARCHITECTURE',
          [
            st('Four Layers of IoT Systems', 'Device/Edge -> Connectivity/Gateway -> Cloud Ingestion -> App/Analytics.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Direct-to-Cloud vs Field Gateway', 'When battery/LPWAN nodes need a local gateway vs Wi-Fi/LTE direct TLS.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Designing for Intermittent Connectivity', 'Local ring buffering, store-and-forward, and idempotent telemetry timestamps.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a Smart-Agriculture / Cold-Chain Spec', 'Pick sensors, radio, power budget, and cloud ingestion architecture.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Implement Store-and-Forward Edge Buffering', 'Queue readings to Flash/SQLite offline and drain cleanly on reconnect.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Edge Hardware Platforms & Sensor Interfacing',
          'ESP32-S3/C6, Nordic nRF52/nRF53, STM32, Raspberry Pi gateways, power rails, and sensor calibration.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'EDGE HARDWARE',
          [
            st('Choosing the Right Edge Silicon', 'ESP32 (Wi-Fi/BLE cost), nRF52/54 (ultra-low-power BLE/Thread), Pi (Linux gateway).', 'left', 'EDGE HARDWARE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Sensor Accuracy, Drift & Calibration', 'Two-point calibration, ADC noise filtering, and self-heating compensation.', 'left', 'EDGE HARDWARE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Safe Relay, Solenoid & Actuator Control', 'Optocouplers, MOSFET drivers, flyback diodes, and fail-safe default states.', 'left', 'EDGE HARDWARE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Wire & Calibrate Env Sensor on ESP32/Pico', 'Compare raw vs calibrated readings and filter outliers cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Add Fail-Safe Watchdog to Relay Actuator', 'Ensure heater/valve turns OFF automatically if cloud/MCU hangs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. MQTT Protocol Mastery (QoS, LWT, Retained, Sparkplug)',
          'Topic hierarchy design, QoS 0/1/2 tradeoffs, Retained messages, Last Will & Testament (LWT), and MQTT 5.0.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'MQTT',
          [
            st('Topic Design & Wildcard ACLs', 'Clean hierarchies (org/site/device_id/telemetry) for scalable broker ACLs.', 'left', 'MQTT', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('QoS 0, 1, 2 & Persistent Sessions', 'Why QoS 1 + idempotency beats expensive QoS 2 for most telemetry.', 'left', 'MQTT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Retained Messages, LWT & MQTT 5.0', 'Instant online/offline presence via LWT, shared subscriptions, and message expiry.', 'left', 'MQTT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Stand Up Mosquitto/EMQX with TLS + ACLs', 'Restrict each device cert to publish/subscribe only its own device_id.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Test LWT Offline Presence & Reconnect Drain', 'Kill device abruptly and observe broker publishing offline LWT.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Wi-Fi & Bluetooth Low Energy (BLE) Connectivity',
          'Wi-Fi provisioning (BLE/SoftAP), reconnect backoff, BLE GATT profiles/characteristics, and advertising.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'WIFI & BLE',
          [
            st('Wi-Fi Provisioning UX & Captive Portals', 'Provisioning credentials smoothly via BLE or SoftAP without hardcoding SSIDs.', 'left', 'WIFI & BLE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('BLE Advertising, Beacons & GATT', 'GAP roles, Services/Characteristics, Notify vs Indicate, and MTU negotiation.', 'left', 'WIFI & BLE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Reconnect Backoff & Brownout Hygiene', 'Preventing 10,000 devices from DDoSing your MQTT broker after a power outage.', 'left', 'WIFI & BLE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a BLE GATT Telemetry + Config Service', 'Expose read/notify sensor characteristic and writable Wi-Fi config.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Implement Jittered Exponential Reconnect', 'Simulate broker outage and verify smooth staggered reconnect.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Cloud IoT Ingestion, Device Twins & Time-Series Storage',
          'AWS IoT Core / Azure IoT / EMQX rules, Device Shadows/Twins, and TimescaleDB/InfluxDB/ClickHouse.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CLOUD IOT',
          [
            st('Device Shadows / Digital Twins', 'Syncing desired vs reported state cleanly even while devices sleep.', 'left', 'CLOUD IOT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Broker Rules Engine -> Streaming -> TSDB', 'Routing MQTT messages into Kafka/SQS and batch-writing to TimescaleDB.', 'left', 'CLOUD IOT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Compact Payloads (CBOR / Protobuf vs JSON)', 'Cutting cellular/LoRa bandwidth and battery TX time by 3-5x.', 'left', 'CLOUD IOT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build MQTT -> TimescaleDB -> Grafana Pipeline', 'Ingest 100 simulated devices and visualize live + 7-day rollups.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Sync Desired/Reported State via Device Shadow', 'Change target threshold while device sleeps and apply on next wake.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. IoT Device Identity, mTLS & Fleet Security',
          'X.509 per-device certs, TPM/secure elements, fleet provisioning, signed commands, and no shared secrets.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'IOT SECURITY',
          [
            st('Unique Per-Device Credentials (No Shared Passwords)', 'Why baking one API key into 10,000 devices causes total fleet compromise.', 'left', 'IOT SECURITY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('mTLS & Hardware Secure Elements', 'Storing device private keys in ATECC608/TPM/eFuse with automated cert rotation.', 'left', 'IOT SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Encrypted Flash, Signed Commands & Firewalling', 'Protecting local keys from physical chip extraction and unauthorized LAN access.', 'left', 'IOT SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Issue & Enforce Per-Device mTLS Certificates', 'Revoke 1 device cert and confirm broker immediately rejects it.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Audit an IoT Firmware Binary for Hardcoded Secrets', 'Check Flash partitions and strings for plaintext Wi-Fi/MQTT creds.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important IoT breadth: LPWAN (LoRaWAN/NB-IoT), Thread/Matter, Fleet OTA updates, battery power budgeting, and CoAP/LwM2M.', [
        tp(
          '7. LPWAN: LoRaWAN, NB-IoT & LTE-M',
          'Link budgets, LoRa spreading factors (SF7-SF12), Class A/B/C devices, duty-cycle limits, and cellular eDRX/PSM.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'LPWAN',
          [
            st('LoRa Modulation & Spreading Factors', 'Trading data rate for multi-kilometer range and battery life.', 'left', 'LPWAN', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('LoRaWAN Architecture & Classes A/B/C', 'Gateways, Network/App Servers (ChirpStack/TTN), and regional duty-cycle caps.', 'left', 'LPWAN', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Cellular IoT (LTE-M vs NB-IoT)', 'PSM/eDRX deep sleep, eSIM provisioning, and roaming data cost control.', 'left', 'LPWAN', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Decode & Forward a LoRaWAN Payload in ChirpStack', 'Pack compact binary sensor bytes and decode via JS/Protobuf codec.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Calculate Airtime & Duty-Cycle Compliance', 'Verify SF10 payload size stays within 1% regional duty cycle.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Mesh & Smart Home (Zigbee, Thread, Matter)',
          'IEEE 802.15.4, IPv6 6LoWPAN, Thread border routers, and Matter interoperable clusters.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'MESH & MATTER',
          [
            st('802.15.4 & Mesh Topologies (Routers vs End Devices)', 'Self-healing multi-hop routing vs battery-powered sleepy end devices.', 'left', 'MESH & MATTER', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Thread (IPv6) & Border Routers', 'Connecting low-power mesh nodes directly over IP without proprietary hubs.', 'left', 'MESH & MATTER', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Matter Data Model & Local Control', 'Standardized clusters, multi-admin commissioning, and offline-first LAN control.', 'left', 'MESH & MATTER', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Prototype a Matter Light/Sensor Node', 'Commission locally and control without cloud internet dependency.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Compare Star (BLE/LoRa) vs Mesh (Thread)', 'Evaluate latency, battery impact, and router density tradeoffs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '9. Fleet OTA Updates & Staged Rollouts',
          'Signed delta/full images, canary rings (1% -> 10% -> 100%), bricking prevention, and Mender/HawkBit.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'FLEET OTA',
          [
            st('Atomic Dual-Slot OTA & Self-Test Rollback', 'Confirming network + MQTT health before marking new firmware permanent.', 'left', 'FLEET OTA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Staged Fleet Rings & Abort Thresholds', 'Deploying to internal -> canary 1% -> 10% -> prod with auto-halt on errors.', 'left', 'FLEET OTA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Delta / Binary-Diff Updates', 'Cutting cellular/LoRa OTA transfer bytes by 80-95%.', 'left', 'FLEET OTA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Simulate a Failed OTA & Automatic Rollback', 'Push firmware that fails cloud check-in and watch device revert cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Design a Fleet Campaign Rollout Policy', 'Define canary size, soak window, and automatic halt criteria.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Power Budgeting & Battery Life Engineering',
          'Active vs sleep current, coin-cell/LiFePO4 discharge curves, PPK2 profiling, and solar/energy harvesting.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'POWER',
          [
            st('Calculating Multi-Year Battery Life', 'Integrating sleep uA, wake-up mA spikes, radio TX bursts, and battery self-discharge.', 'left', 'POWER', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Profiling Spikes with Power Profiler Kit (PPK2)', 'Catching unexpected mA wakeups, pull-up leaks, and long DHCP/TLS handshakes.', 'left', 'POWER', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('TLS Session Resumption & Static IP Savings', 'Cutting cellular/Wi-Fi wake duration by 60% via cached TLS sessions.', 'left', 'POWER', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Device Battery-Life Budget Spreadsheet', 'Model 15-minute wake cycles and identify top 2 energy consumers.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Optimize Wake-Transmit-Sleep Duration', 'Batch 4 sensor samples per radio wake and verify mAh reduction.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. CoAP, LwM2M & Industrial Protocols (OPC-UA, Modbus)',
          'UDP-based CoAP + DTLS, LwM2M device management, Modbus TCP/RTU, and OPC-UA industrial gateways.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'PROTOCOLS',
          [
            st('CoAP (Constrained REST over UDP) + DTLS', 'Confirmable/non-confirmable messages, Observe, and compact 4-byte headers.', 'left', 'PROTOCOLS', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('LwM2M Standard Device Management', 'Standardized object IDs for firmware update, battery, and connectivity.', 'left', 'PROTOCOLS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Bridging Legacy Modbus / OPC-UA to Cloud', 'Polling PLC registers safely on an edge gateway and publishing via Sparkplug B.', 'left', 'PROTOCOLS', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Build a Modbus-to-MQTT Edge Bridge', 'Poll simulated PLC registers and publish normalized Sparkplug/JSON.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Test CoAP Observe Resource Subscription', 'Stream sensor updates over UDP with minimal packet overhead.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced IoT: Edge AI/containers (Greengrass/K3s), Fleet Observability, Digital Twins, RF/Antenna awareness, and Capstone.', [
        tp(
          '12. Edge Gateways & Containerized Edge Compute',
          'K3s / Docker / AWS Greengrass on gateways, local stream processing, and offline-resilient dashboards.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'EDGE COMPUTE',
          [
            st('Edge Gateways Running Local Inference & Rules', 'Filtering noisy 100Hz vibration/video locally so only anomalies hit the cloud.', 'left', 'EDGE COMPUTE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Zero-Touch Gateway Provisioning & Remote SSH', 'Reverse tunnels, read-only overlayfs root, and Watchdog recovery for field boxes.', 'left', 'EDGE COMPUTE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Managing 500 Gateways via GitOps/Fleet Tools', 'Balena, Mender, or K3s + Fleet for deterministic gateway updates.', 'left', 'EDGE COMPUTE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build an Edge Anomaly-Filter Gateway', 'Aggregate 1kHz samples locally and publish 1-minute summaries + alerts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Configure Read-Only Rootfs on Field Gateway', 'Protect SD/eMMC from corruption on sudden power cuts.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '13. Fleet Observability & Remote Diagnostics',
          'Device health heartbeats, RSSI/SNR/battery telemetry, remote log-level toggles, and silent-failure alerts.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'FLEET OPS',
          [
            st('Heartbeats & Silent-Device Detection', 'Alerting when a device stops reporting without flooding on brief Wi-Fi drops.', 'left', 'FLEET OPS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('RF & Link Quality Telemetry (RSSI, SNR, Retries)', 'Spotting failing antennas or interference before devices go completely dark.', 'left', 'FLEET OPS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Dynamic Remote Log-Level & Diagnostics', 'Sending an MQTT shadow flag to enable verbose debug logs on 1 troubled unit.', 'left', 'FLEET OPS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Fleet Health & Offline Alert Query', 'Flag devices silent > 3x heartbeat interval or battery < 15%.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Add Dynamic Remote Debug Toggle via Shadow', 'Turn verbose telemetry on/off for a single device ID remotely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. Digital Twins & Real-Time Asset Modeling',
          'Hierarchical asset graphs (Site -> Line -> Machine -> Sensor), derived metrics, and anomaly alerting.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'DIGITAL TWINS',
          [
            st('Modeling Physical Hierarchies', 'Separating physical asset IDs from replaceable hardware serial numbers.', 'left', 'DIGITAL TWINS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Device Swaps & Calibration Continuity', 'Preserving historical machine telemetry when a failed sensor board is replaced.', 'left', 'DIGITAL TWINS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('3D/Spatial Twin Visualization Basics', 'Binding live MQTT telemetry to building/factory status views.', 'left', 'DIGITAL TWINS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Design an Asset-to-Device Mapping Schema', 'Support clean sensor replacement without losing historical asset continuity.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Compute Derived Efficiency Metrics on Twin', 'Combine power + throughput streams into real-time OEE status.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. RF Fundamentals, Antennas & Enclosure Effects',
          'dBm/link budget, PCB vs external antennas, metal enclosure detuning, and FCC/CE certification basics.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'RF & COMPLIANCE',
          [
            st('dBm Math & Link Budget Basics', 'Understanding +3dB = 2x power and why metal boxes/water kill 2.4GHz.', 'left', 'RF & COMPLIANCE', { difficulty: 'beginner', hours: 0.75, badge: 'alternative' }),
            st('Antenna Placement & Ground Planes', 'Keep-out zones on PCBs and matching 50-ohm coax feeds.', 'left', 'RF & COMPLIANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('FCC / CE / Pre-Certified Modules', 'Saving $20k+ in RF lab testing by using shielded pre-certified modules.', 'left', 'RF & COMPLIANCE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Calculate Free-Space + Wall Attenuation Budget', 'Estimate viable range for 2.4GHz BLE vs 915MHz LoRa indoors.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Review a Device Enclosure for RF Detuning', 'Identify keep-out violations and metal-shielding risks.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Time-Series Anomaly Detection & Predictive Maintenance',
          'Vibration/temperature baselines, rolling z-score/EWMA, Edge Impulse TinyML, and alerting hygiene.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'EDGE ANALYTICS',
          [
            st('Statistical Baselines Before Heavy ML', 'EWMA, rolling z-scores, and rate-of-change alerts for temperature/current.', 'left', 'EDGE ANALYTICS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Vibration & Acoustic Condition Monitoring', 'High-frequency FFT features detecting bearing wear early.', 'left', 'EDGE ANALYTICS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Avoiding Alert Fatigue in Field Ops', 'Requiring sustained multi-window anomalies before dispatching technicians.', 'left', 'EDGE ANALYTICS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Bearing/Motor Anomaly Detector', 'Train lightweight anomaly score on normal telemetry and flag drift.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Add Debounced Hysteresis to Threshold Alerts', 'Eliminate flapping alerts around noisy boundary values.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. IoT Load Testing & Fleet Simulation',
          'Simulating 10,000+ MQTT devices, reconnect storms, broker bottleneck tuning, and chaos testing.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'SCALE TESTING',
          [
            st('Simulating Thousands of Concurrent Connections', 'Using emqtt-bench / Locust / k6 to test broker file descriptors and TLS.', 'left', 'SCALE TESTING', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Thundering Herd Reconnect Drills', 'Testing what happens when a whole building/region regains power at once.', 'left', 'SCALE TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('End-to-End Ingestion Backpressure', 'Verifying TSDB slowdowns don’t crash the MQTT broker.', 'left', 'SCALE TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Load Test Broker with 2,000 Simulated Devices', 'Measure TLS handshake CPU, message latency, and TSDB write lag.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Simulate Regional Outage + Reconnect Storm', 'Verify jittered backoff keeps broker CPU under 70%.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Manufacturing Provisioning & Lifecycle Decommissioning',
          'Factory flashing jigs, QR/claim codes, ownership transfer, and secure end-of-life cert revocation.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'LIFECYCLE',
          [
            st('Factory Flashing & Zero-Touch Claiming', 'Injecting unique certs at factory test jig and linking to customer on scan.', 'left', 'LIFECYCLE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Ownership Transfer & Factory Reset', 'Wiping previous user Wi-Fi/tokens cleanly when reselling a device.', 'left', 'LIFECYCLE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('End-of-Life (EOL) & Security Support', 'Revoking retired device certs and communicating EOL firmware timelines.', 'left', 'LIFECYCLE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Design a Factory-to-Customer Claim Flow', 'Use QR claim token + mTLS cert without exposing factory secrets.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Write a Clean Factory-Reset & Transfer Spec', 'Ensure old tenant never receives telemetry after device transfer.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '19. IoT Regulations & Cyber Resilience (CRA / PSTI)',
          'No default passwords, vulnerability disclosure policy, minimum update support, and GDPR telemetry.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'COMPLIANCE',
          [
            st('Modern IoT Laws (UK PSTI, EU CRA, US Cyber Trust)', 'Banning universal default passwords and requiring vulnerability reporting.', 'left', 'COMPLIANCE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Privacy-by-Design in Smart Devices', 'Local processing for cameras/mics and clear consent for cloud uploads.', 'left', 'COMPLIANCE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('SBOM & Long-Term Patch Commitment', 'Maintaining security updates for the advertised product lifetime.', 'left', 'COMPLIANCE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Audit a Smart Device Design Against PSTI/CRA', 'Verify unique credentials, VDP contact, and signed OTA support.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Minimize PII in Telemetry Schemas', 'Strip MAC/SSID/GPS precision where operational monitoring doesn’t need it.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '20. End-to-End Connected IoT Fleet Capstone',
          'Build an ESP32/simulated edge node + mTLS MQTT broker + TimescaleDB + Grafana + Device Shadow + staged OTA + offline buffering.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Edge Firmware & Offline Resilience', 'Sensor calibration, store-and-forward buffer, LWT, and jittered reconnect.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
            st('mTLS Broker, Shadow & TSDB Pipeline', 'Per-device ACLs, CBOR/JSON ingestion, TimescaleDB, and Grafana alerts.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.25, badge: 'recommended' }),
            st('Signed OTA & Scale Verification', 'Staged OTA rollback test + 500-device load simulation.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy Complete Edge-to-Cloud IoT Stack', 'Demonstrate live telemetry, shadow config change, and offline recovery.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Run Bad-OTA Rollback & Cert Revocation Drill', 'Prove broken firmware auto-reverts and revoked cert is blocked.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'robotics',
    category: 'Specialized',
    title: 'Robotics Engineering',
    shortTitle: 'Robotics',
    description: 'Complete Robotics Engineering roadmap divided into 3 priority tiers covering rigid-body transforms, kinematics, ROS 2, sensors & state estimation (EKF), SLAM, path planning, control (PID/MPC), and sim-to-real.',
    difficulty: 'intermediate',
    tags: ['robotics', 'ros2', 'slam', 'kinematics', 'control', 'gazebo', 'nav2'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Robotics core: 2D/3D frames & quaternions, forward/inverse kinematics, ROS 2 architecture & TF2, sensors & calibration, PID control, and Gazebo/Isaac simulation.', [
        tp(
          '1. Coordinate Frames, Rotations & Homogeneous Transforms',
          'SO(3)/SE(3), rotation matrices, Euler/gimbal lock vs quaternions, and chaining reference frames.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'MATH & FRAMES',
          [
            st('2D & 3D Rigid-Body Transformations (SE(2)/SE(3))', 'Composing translation + rotation with 4x4 homogeneous matrices.', 'left', 'MATH & FRAMES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Euler Angles vs Quaternions', 'Why Euler angles suffer gimbal lock and why robotics uses unit quaternions.', 'left', 'MATH & FRAMES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Frame Conventions (REP-103 / Optical vs Body)', 'X-forward Y-left Z-up body frame vs Z-forward camera optical frame.', 'left', 'MATH & FRAMES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement SE(3) Transform Chain in Python/NumPy', 'Transform a LiDAR point from sensor frame -> base_link -> map frame.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Verify Quaternion Normalization & SLERP', 'Interpolate smoothly between two 3D orientations without gimbal flip.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Mobile Robot Kinematics (Diff-Drive, Ackermann, Omni)',
          'Unicycle/differential-drive forward & inverse kinematics, wheel odometry, Ackermann steering, and holonomic.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MOBILE KIN',
          [
            st('Differential-Drive Kinematics', 'Mapping (v, omega) to left/right wheel velocities and ICR curvature.', 'left', 'MOBILE KIN', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Wheel Odometry Integration & Drift', 'Euler vs Runge-Kutta integration of wheel encoders and slip errors.', 'left', 'MOBILE KIN', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Ackermann & Mecanum/Swerve Models', 'Bicycle steering geometry and holonomic omnidirectional Jacobian.', 'left', 'MOBILE KIN', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Simulate Diff-Drive Odometry in Python', 'Drive a figure-8 path and observe slip-induced pose drift.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Implement Velocity & Acceleration Ramping', 'Limit wheel jerk and differential wheel saturation cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Manipulator Kinematics (FK, IK & Jacobians)',
          'URDF joint chains, Forward Kinematics, geometric/numerical Inverse Kinematics, Jacobian, and singularities.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'MANIPULATION',
          [
            st('URDF / Xacro & Forward Kinematics', 'Describing links, joints, inertia, and computing end-effector pose.', 'left', 'MANIPULATION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Analytical vs Numerical Inverse Kinematics', 'Closed-form 6-DOF solutions vs damped least-squares Jacobian iteration.', 'left', 'MANIPULATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Velocity Jacobians & Singularities', 'Mapping joint velocities to twist and avoiding workspace singularities.', 'left', 'MANIPULATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a 3-DOF Planar Arm URDF + FK/IK', 'Compute joint angles to trace a circle in workspace.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Detect Near-Singular Joint Configurations', 'Monitor Jacobian manipulability index / condition number.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. ROS 2 Core (Nodes, Topics, Services, Actions, TF2)',
          'DDS pub/sub, QoS profiles, custom msgs, Actions for long tasks, TF2 transform tree, and launch files.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'ROS 2',
          [
            st('Nodes, Topics, Services & Actions', 'Choosing streaming topics vs RPC services vs preemptable feedback Actions.', 'left', 'ROS 2', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('DDS QoS Profiles (BestEffort vs Reliable)', 'Matching sensor streams vs latched map/param durability.', 'left', 'ROS 2', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('TF2 Transform Tree & Time Synchronization', 'Publishing static/dynamic transforms and avoiding extrapolation-into-past errors.', 'left', 'ROS 2', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Python Launch Files & Parameters', 'Composing multi-node bringup with YAML configs and remappings.', 'left', 'ROS 2', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a ROS 2 Package (Node + Launch + TF2)', 'Publish odometry + TF2 transform and send cmd_vel via Action.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fix a Broken QoS & TF2 Tree Mismatch', 'Diagnose silent topic drop with ros2 topic info -v and view_frames.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Robot Sensors & Calibration (IMU, LiDAR, Depth, Encoders)',
          '2D/3D LiDAR point clouds, RGB-D cameras, IMU bias/drift, extrinsic hand-eye calibration, and time sync.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SENSORS',
          [
            st('Proprioceptive vs Exteroceptive Sensors', 'Encoders/IMU high-rate drift vs LiDAR/camera global grounding.', 'left', 'SENSORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('IMU Noise, Bias & Gravity Compensation', 'Allan variance intuition, gyro integration drift, and accel tilt noise.', 'left', 'SENSORS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Camera Intrinsics & Sensor Extrinsics', 'Checkerboard calibration and rigid transform between camera, LiDAR, and base.', 'left', 'SENSORS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Calibrate a Camera + Extrinsic Transform', 'Estimate intrinsics and reprojection error with OpenCV/ROS.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Fuse Gyro + Accel with Complementary Filter', 'Estimate stable pitch/roll without long-term gyro drift.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Feedback Control (PID, Cascaded Loops, Feedforward)',
          'P/I/D terms, tuning, anti-windup, derivative filtering, feedforward velocity/gravity, and trajectory tracking.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CONTROL',
          [
            st('PID Tuning & Real-World Imperfections', 'Derivative kick, low-pass D filtering, and integrator anti-windup.', 'left', 'CONTROL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Feedforward + Feedback Control', 'Using known model feedforward so PID only corrects residual disturbance.', 'left', 'CONTROL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Cascaded Loops (Current -> Velocity -> Position)', 'Nested fast inner loops stabilizing slower outer trajectory loops.', 'left', 'CONTROL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement & Tune a Cascaded Velocity/Position PID', 'Achieve <5% overshoot and zero steady-state error in simulation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Add Feedforward to a Mobile Path Follower', 'Track curved velocity commands with minimal lag.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important Robotics breadth: State estimation (EKF/UKF), SLAM, Path Planning & Nav2, Motion Planning (MoveIt), and Simulation.', [
        tp(
          '7. State Estimation & Sensor Fusion (Kalman / EKF)',
          'Bayes filter, Linear KF, Extended Kalman Filter (EKF), covariance tuning, and robot_localization.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'ESTIMATION',
          [
            st('Predict & Update Cycle (Covariance Intuition)', 'Propagating motion uncertainty and shrinking it with sensor measurements.', 'left', 'ESTIMATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Extended Kalman Filter (EKF)', 'Linearizing non-linear motion/measurement models via Jacobians.', 'left', 'ESTIMATION', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Fusing Wheel Odometry + IMU + GPS/Visual', 'Configuring robot_localization and diagnosing covariance explosion.', 'left', 'ESTIMATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a 2D EKF (Odometry + Landmark/GPS)', 'Track robot (x, y, theta) and plot 2-sigma uncertainty ellipses.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Configure ROS 2 robot_localization EKF', 'Fuse wheel odom + IMU cleanly and inspect filtered /odometry/filtered.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Localization & SLAM (AMCL, SLAM Toolbox, LiDAR/Visual)',
          'Particle filters (AMCL), occupancy grids, scan matching (ICP/NDT), pose-graph SLAM, and loop closure.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'SLAM',
          [
            st('Occupancy Grids & Particle Filters (AMCL)', 'Representing 2D maps and localizing via weighted pose particles.', 'left', 'SLAM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Scan Matching (ICP) & Pose-Graph SLAM', 'Aligning LiDAR scans, building factor graphs, and closing loops to kill drift.', 'left', 'SLAM', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Visual & Visual-Inertial Odometry (VIO)', 'Tracking ORB/optical-flow features + IMU for GPS-denied drones/robots.', 'left', 'SLAM', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Map & Localize a Robot with SLAM Toolbox + AMCL', 'Drive simulated robot, close a loop, save map, and relocalize.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Implement 2D Iterative Closest Point (ICP)', 'Align two noisy 2D point clouds to recover relative (dx, dy, dtheta).', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Path Planning & Autonomous Navigation (Nav2)',
          'Global planners (A*, Dijkstra, Hybrid A*), local planners (DWB, TEB, MPPI), costmaps, and behavior trees.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'NAVIGATION',
          [
            st('Costmaps & Inflation Layers', 'Static map + live obstacle/voxel layers + safety inflation radius.', 'left', 'NAVIGATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Global Search (A*, Hybrid A*)', 'Finding kinematically feasible global paths through cluttered maps.', 'left', 'NAVIGATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Local Trajectory Rollouts (MPPI / DWB / Pure Pursuit)', 'Dynamic obstacle avoidance and Nav2 Behavior Tree recovery behaviors.', 'left', 'NAVIGATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement A* + Pure Pursuit Path Tracker', 'Navigate a 2D occupancy grid cleanly around dynamic obstacles.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Tune Nav2 Costmaps & MPPI Controller', 'Eliminate oscillation in narrow doorways in Gazebo simulation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Manipulation & Motion Planning (MoveIt 2)',
          'Configuration space (C-space), RRT/RRT*/PRM sampling planners, collision checking, and pick-and-place.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'MOVEIT 2',
          [
            st('C-Space & Sampling-Based Planners (RRT* / OMPL)', 'Planning collision-free 6/7-DOF trajectories in high-dimensional space.', 'left', 'MOVEIT 2', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Collision Meshes & Octomap Scenes', 'Simplifying collision geometry for fast FCL checks and dynamic scene updates.', 'left', 'MOVEIT 2', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Time-Optimal Trajectory Parameterization', 'Respecting joint velocity/acceleration/jerk limits smoothly.', 'left', 'MOVEIT 2', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Plan & Execute Pick-and-Place in MoveIt 2', 'Add table/obstacle collision objects and verify clean grasp trajectory.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Implement 2D RRT* Around Obstacles', 'Visualize tree exploration and path rewiring shortening.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Physics Simulation (Gazebo / MuJoCo / Isaac Sim)',
          'Collision vs visual meshes, inertia tensors, contact friction, sensor plugins, and ros2_control.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SIMULATION',
          [
            st('URDF/SDF Physics & Inertia Pitfalls', 'Why wrong inertia matrices or overly complex meshes explode physics engines.', 'left', 'SIMULATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('ros2_control Hardware Abstraction', 'Swapping Gazebo sim controllers for real motor CAN/EtherCAT drivers cleanly.', 'left', 'SIMULATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Headless CI Simulation Testing', 'Running automated navigation/grasp regression tests in Dockerized Gazebo.', 'left', 'SIMULATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Simulate a Custom Mobile Manipulator in Gazebo', 'Wire differential drive + LiDAR + camera plugins via ros2_control.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fix an Unstable/Jittering Robot Joint', 'Audit inertia tensor, damping, and collision self-overlap.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced Robotics: Optimal Control (MPC/LQR), Robot Learning (RL/VLA), Real-Time Safety, Fleet Ops, and Capstone.', [
        tp(
          '12. Optimal Control (LQR & Model Predictive Control)',
          'State-space linearization, LQR cost tuning, constrained MPC receding horizon, and trajectory optimization.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'OPTIMAL CTRL',
          [
            st('State-Space Modeling & LQR', 'Designing optimal state-feedback gains balancing tracking error vs actuator effort.', 'left', 'OPTIMAL CTRL', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Model Predictive Control (MPC)', 'Solving finite-horizon constrained optimization at every timestep.', 'left', 'OPTIMAL CTRL', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Handling Actuator Limits & Latency', 'Enforcing torque, steering, and obstacle constraints explicitly inside MPC.', 'left', 'OPTIMAL CTRL', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Stabilize an Inverted Pendulum / Cart-Pole with LQR', 'Linearize dynamics and compute K gain matrix in Python.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Implement a Kinematic Bicycle MPC Tracker', 'Enforce steering rate limits while tracking a sharp lane-change.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ]
        ),
        tp(
          '13. Robot Learning (Imitation, RL & VLA Models)',
          'Behavior cloning (ACT/Diffusion Policy), PPO sim-to-real RL, domain randomization, and Vision-Language-Action.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'ROBOT LEARNING',
          [
            st('Imitation Learning & Action Chunking (ACT / Diffusion)', 'Learning multi-modal manipulation policies from 50-200 teleop demos.', 'left', 'ROBOT LEARNING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Sim-to-Real RL (PPO + Domain Randomization)', 'Training quadruped/locomotion policies in parallel GPU MuJoCo/Isaac.', 'left', 'ROBOT LEARNING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('VLA Foundation Policies & Safety Guards', 'Combining semantic reasoning with low-level safety/velocity filters.', 'left', 'ROBOT LEARNING', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Train a PPO Policy in Gymnasium / MuJoCo', 'Randomize friction/mass and test zero-shot transfer to perturbed env.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Evaluate Behavior Cloning Covariate Shift', 'Observe compounding error vs action chunking on a 2D task.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. Real-Time Systems, Hardware Safety & E-Stop',
          'Hardware safety relays (STO), watchdogs, PREEMPT_RT Linux, EtherCAT determinism, and ISO 10218/13849.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'SAFETY',
          [
            st('Hardware E-Stop Must Never Rely on Software', 'Physical Safe Torque Off (STO) loops independent of ROS/Linux.', 'left', 'SAFETY', { difficulty: 'beginner', hours: 0.75, badge: 'alternative' }),
            st('Command Deadman Switches & Heartbeats', 'Stopping actuators within 100ms if teleop or planner heartbeat drops.', 'left', 'SAFETY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Deterministic Control Loops', 'Isolating real-time threads from non-RT logging and DDS discovery traffic.', 'left', 'SAFETY', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Implement a Twist Multiplexer + Deadman Watchdog', 'Zero out cmd_vel automatically if no valid command arrives in 150ms.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Write a Robot Bring-Up Safety Checklist', 'Cover E-stop, wheel-lift test, torque limits, and battery BMS.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Robot Perception & 3D Semantic Mapping',
          'PointCloud2/Open3D voxelization, RANSAC ground removal, 3D detection, and projection into costmaps.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'alternative' },
          'PERCEPTION',
          [
            st('Point Cloud Filtering & Ground Segmentation', 'Voxel downsampling, statistical outlier removal, and RANSAC plane fitting.', 'left', 'PERCEPTION', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('3D Clustering & Tracking', 'Euclidean/DBSCAN obstacle clustering + Kalman box tracking.', 'left', 'PERCEPTION', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('2D-3D Sensor Fusion', 'Projecting 2D image detections into LiDAR/depth frustums for semantic labels.', 'left', 'PERCEPTION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a LiDAR Obstacle Clustering Node', 'Remove ground plane with RANSAC and publish 3D bounding boxes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Project Camera Detections onto Point Cloud', 'Compute accurate 3D distance to detected people/pallets.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Robotics Telemetry, Rosbags & Fleet Ops',
          'MCAP/rosbag2 recording, Foxglove Studio visualization, automated bag upload on error, and fleet dispatch.',
          { difficulty: 'beginner', hours: 2, badge: 'learn_anytime' },
          'ROBOT OPS',
          [
            st('MCAP & Rosbag2 Diagnostics', 'Recording compressed sensor/TF topics and replaying field bugs deterministically.', 'left', 'ROBOT OPS', { difficulty: 'beginner', hours: 0.75, badge: 'learn_anytime' }),
            st('Foxglove Studio Visualization', 'Inspecting 3D TF trees, point clouds, plots, and logs side-by-side.', 'left', 'ROBOT OPS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Multi-Robot Fleet Management (RMF)', 'Traffic deconfliction, charging scheduling, and elevator/door integration.', 'left', 'ROBOT OPS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Record & Debug a Navigation Failure in Foxglove', 'Pinpoint TF lag or costmap ghost obstacle from MCAP playback.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Set Up Triggered Ring-Buffer Bag Recording', 'Save last 30s of topics automatically whenever E-stop or fault fires.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '17. Drones, Quadrotors & Aerial Autonomy',
          'Quadrotor thrust/attitude dynamics, PX4/ArduPilot offboard control, VIO, and collision-free splines.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'AERIAL',
          [
            st('Quadrotor Cascaded Attitude & Position Control', 'Hover thrust feedforward, geometric SO(3) attitude control, and motor mixing.', 'left', 'AERIAL', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('PX4 / MAVLink / Micro-XRCE-DDS', 'Offboard velocity/position setpoints and geofence/RTL failsafes.', 'left', 'AERIAL', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Minimum-Snap Trajectory Generation', 'Smooth polynomial splines respecting thrust and angular-rate limits.', 'left', 'AERIAL', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Fly an Offboard Mission in PX4 SITL + Gazebo', 'Execute takeoff, waypoint spline, obstacle stop, and auto-land.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Verify Failsafe RTL on Offboard Heartbeat Loss', 'Confirm flight controller takes over safely if companion computer dies.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Field Calibration, Drift & Sim-to-Real Gap',
          'Actuator backlash/delay, wheel diameter drift, rolling shutter, and systematic hardware-vs-sim validation.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'SIM-TO-REAL',
          [
            st('Why Sim Works and Real Robots Fail', 'Unmodeled motor deadband, latency, floor friction, and sensor motion blur.', 'left', 'SIM-TO-REAL', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('System Identification Basics', 'Measuring real motor step response, wheel circumference, and camera-IMU delay.', 'left', 'SIM-TO-REAL', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Adding Realistic Noise & Latency to Sim', 'Injecting 30ms delay and wheel slip so planners aren’t brittle.', 'left', 'SIM-TO-REAL', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Calibrate Effective Wheelbase & Radius', 'Run square-path test and tune parameters to cut odom drift by 5x.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Benchmark Controller Under 50ms Command Delay', 'Verify stability margins before deploying to physical hardware.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Embedded Linux & Real-Time Networking for Robots',
          'DDS discovery tuning (Zenoh / FastDDS), Wi-Fi handoffs, EtherCAT/CANopen, and PoE cameras.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'ROBOT COMMS',
          [
            st('Taming ROS 2 DDS Over Wi-Fi (Zenoh)', 'Why multicast DDS floods Wi-Fi and how Zenoh/Discovery Server fixes fleets.', 'left', 'ROBOT COMMS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Real-Time Fieldbuses (EtherCAT / CANopen)', 'Sub-millisecond synchronized multi-axis servo control.', 'left', 'ROBOT COMMS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Camera Bandwidth & Hardware Sync', 'PTP/hardware trigger sync and keeping raw 4K images off Wi-Fi.', 'left', 'ROBOT COMMS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Bridge Two Robots Over Zenoh Router', 'Eliminate multicast discovery storms and monitor bandwidth usage.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Profile Topic Bandwidth & Drop Rates', 'Use ros2 topic bw/hz to catch oversized uncompressed image topics.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Autonomous Mobile Robot Capstone (ROS 2 + SLAM + Nav2)',
          'Build a complete simulated differential-drive robot in Gazebo with EKF sensor fusion, SLAM Toolbox, Nav2 obstacle avoidance, deadman safety, and Foxglove/MCAP replay.',
          { difficulty: 'advanced', hours: 4.5, badge: 'recommended' },
          'CAPSTONE',
          [
            st('URDF + ros2_control + EKF Fusion', 'Clean robot model, wheel odom + IMU EKF, and calibrated TF2 tree.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
            st('SLAM Mapping & Nav2 Autonomy', 'Loop-closed occupancy map, tuned costmaps, and dynamic obstacle avoidance.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Safety Watchdog & MCAP Telemetry', 'Deadman cmd_vel safety + automated MCAP diagnostics recording.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Complete Autonomous Multi-Waypoint Mission', 'Navigate cluttered dynamic Gazebo world with zero collisions.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Deliver Replayable MCAP + Bringup Docs', 'Include architecture diagram, tuned params, and failure recovery demo.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'blockchain',
    category: 'Specialized',
    title: 'Blockchain & Web3',
    shortTitle: 'Blockchain',
    description: 'Complete Blockchain & Web3 engineering roadmap divided into 3 priority tiers covering cryptography, EVM/account models, Solidity, Foundry testing, smart contract security, DeFi primitives, L2s/ZK, and indexing.',
    difficulty: 'intermediate',
    tags: ['blockchain', 'solidity', 'ethereum', 'foundry', 'smart-contracts', 'security', 'defi'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Web3 engineering core: cryptographic hashes & signatures, consensus & EVM execution, Solidity fundamentals, Foundry testing/deployment, token standards (ERC-20/721), and critical contract security.', [
        tp(
          '1. Cryptographic Foundations, Ledgers & Wallets',
          'Keccak-256, ECDSA/secp256k1, Merkle trees/proofs, HD wallets (BIP-39/44), and UTXO vs Account models.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'CRYPTO & LEDGER',
          [
            st('Hashes, Signatures & ecrecover', 'Keccak-256 commitments, secp256k1 signing, and verifying signers on-chain.', 'left', 'CRYPTO & LEDGER', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Merkle Trees & Compact Inclusion Proofs', 'Verifying allowlists or state roots in O(log N) calldata.', 'left', 'CRYPTO & LEDGER', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('UTXO (Bitcoin) vs Account Model (Ethereum)', 'Stateless UTXO parallelism vs shared global EVM state and nonces.', 'left', 'CRYPTO & LEDGER', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build & Verify a Merkle Allowlist Proof', 'Compute Merkle root off-chain and verify leaf inclusion in Solidity.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Sign & Recover Typed Data (EIP-712)', 'Prevent signature replay across chains and contracts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Consensus, Finality & EVM Execution Model',
          'PoW vs PoS finality, gas & EIP-1559 fees, storage vs memory vs calldata, and slot/opcode costs.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'EVM & CONSENSUS',
          [
            st('PoS Slots, Epochs & Economic Finality', 'How Ethereum Casper FFG achieves finality and handles short reorgs.', 'left', 'EVM & CONSENSUS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('EIP-1559 Base Fee, Priority Fee & Gas', 'Why storage writes (SSTORE 20,000 gas) dominate compute costs.', 'left', 'EVM & CONSENSUS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('EVM Storage Layout, Memory & Calldata', '32-byte slot packing, mappings hashing, and delegatecall context.', 'left', 'EVM & CONSENSUS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Inspect Contract Storage Slots Directly', 'Read packed structs and mapping slots via cast storage.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Profile & Cut Gas by Packing Structs', 'Measure SLOAD/SSTORE savings in Foundry gas snapshots.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Solidity Mastery & Design Patterns',
          'Solidity 0.8+ overflow checks, custom errors, modifiers, events, interfaces, and Checks-Effects-Interactions.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'SOLIDITY',
          [
            st('Visibility, Mutability & Custom Errors', 'external vs public, calldata params, and gas-cheap custom errors.', 'left', 'SOLIDITY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Events, Indexed Topics & Off-Chain Logs', 'Emitting canonical state-change events for indexers and UIs.', 'left', 'SOLIDITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Checks-Effects-Interactions & Pull Payments', 'Updating state before external calls and avoiding push-payment DoS.', 'left', 'SOLIDITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Gas-Efficient Escrow / Vault Contract', 'Use custom errors, CEI pattern, pull withdrawals, and NatSpec.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Decode Emitted Events with viem / ethers', 'Listen to indexed logs and reconstruct state reliably.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Foundry Toolchain (Forge, Cast, Anvil, Chisel)',
          'Unit testing, fuzzing, invariant testing, mainnet forking, deployment scripts, and Etherscan verification.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'FOUNDRY',
          [
            st('Fast Solidity Unit & Revert Tests', 'Using vm.prank, vm.warp, vm.deal, and expectRevert/expectEmit cleanly.', 'left', 'FOUNDRY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Stateless Fuzzing & Stateful Invariants', 'Letting Forge hammer functions with random callers and assert protocol invariants.', 'left', 'FOUNDRY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Mainnet Forking & Scripted Deployments', 'Testing integrations against live Uniswap/Aave state on Anvil.', 'left', 'FOUNDRY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write Fuzz + Invariant Tests for a Vault', 'Assert sum(userBalances) <= assetBalance across 1,000 random call sequences.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fork Mainnet & Swap via Uniswap Router', 'Write a fork test verifying exact token balances pre/post swap.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Token Standards & Access Control (ERC-20, 721, 1155, 4626)',
          'OpenZeppelin battle-tested contracts, approve/transferFrom pitfalls, Permit (EIP-2612), and ERC-4626 vaults.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'STANDARDS',
          [
            st('ERC-20 Quirks & SafeERC20', 'Handling non-standard tokens (USDT no-bool return, fee-on-transfer, rebasing).', 'left', 'STANDARDS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('ERC-721 / 1155 & Metadata Integrity', 'SafeMint callbacks (reentrancy vector!) and immutable IPFS/Arweave URIs.', 'left', 'STANDARDS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('ERC-4626 Tokenized Vaults & Inflation Attacks', 'Rounding share math in vault’s favor and dead-shares / virtual offset defense.', 'left', 'STANDARDS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement an ERC-4626 Yield Vault', 'Include virtual offset defense and test first-depositor inflation attack.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build Gasless Approval with EIP-2612 Permit', 'Verify off-chain signature + nonce increments in one deposit tx.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Smart Contract Security & Common Exploits',
          'Reentrancy (single/cross-function/read-only), oracle manipulation, flash loans, access control, and precision loss.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'SECURITY',
          [
            st('Reentrancy Variants & Guards', 'Single-function, cross-function, and read-only view reentrancy via CEI + ReentrancyGuard.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Flash Loans & Spot-Price Oracle Manipulation', 'Why reading AMM spot reserves is fatal vs TWAP / Chainlink with staleness checks.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Access Control, Signature Replay & Rounding', 'Missing onlyOwner/initializer, missing chainId/nonce, and divide-before-multiply.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Exploit & Patch 4 Vulnerable Contracts in Foundry', 'Write PoC exploit tests for reentrancy, oracle manipulation, and rounding.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Run Slither & Aderyn Static Analysis', 'Triage findings and fix real state-change/unchecked-return bugs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important Web3 breadth: Frontend dApp integration (viem/wagmi), Indexing, Upgradeability proxies, DeFi mechanics, and Gas optimization.', [
        tp(
          '7. dApp Frontend & RPC Architecture (viem, wagmi)',
          'ABI type-safety, wallet connection, optimistic UI, tx simulation, nonce/replacement, and RPC failover.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DAPP FRONTEND',
          [
            st('Typed Contract Calls with viem & wagmi', 'Multicall batching to cut RPC roundtrips and simulateContract before wallet popup.', 'left', 'DAPP FRONTEND', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Transaction Lifecycle & Reorg Resilience', 'Handling pending, replaced/sped-up txs, user rejections, and chain switches.', 'left', 'DAPP FRONTEND', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('SIWE (Sign-In With Ethereum) & Backend Auth', 'Verifying EIP-4361 messages cleanly for hybrid Web2/Web3 sessions.', 'left', 'DAPP FRONTEND', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Multicall + Tx-Simulated React dApp', 'Preview balance changes before signing and track confirmation cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Implement SIWE Backend Authentication', 'Issue session cookie only after nonce + domain + signature verification.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. On-Chain Indexing & Event Pipelines',
          'The Graph / Ponder / Envio, handling chain reorgs cleanly, RPC rate limits, and idempotent DB ingestion.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'INDEXING',
          [
            st('Why Nodes Aren’t Analytical Databases', 'Using event logs + indexers (Ponder/The Graph) for fast GraphQL/SQL queries.', 'left', 'INDEXING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Handling Chain Reorgs & Confirmations', 'Rolling back unfinalized blocks when parentHash diverges.', 'left', 'INDEXING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Backfilling Millions of Blocks Efficiently', 'Chunked eth_getLogs ranges, multicall state enrichment, and checkpointing.', 'left', 'INDEXING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Reorg-Safe Event Indexer (Ponder / Viem)', 'Index ERC-20/Vault events into Postgres with real-time UI queries.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Simulate a 2-Block Reorg in Anvil', 'Verify your indexer rolls back orphaned events cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Upgradeable Contracts & Governance Safety',
          'Transparent vs UUPS vs Beacon proxies, storage slot collisions (ERC-7201), initializers, and Timelocks.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'UPGRADEABILITY',
          [
            st('Delegatecall & Proxy Patterns (UUPS vs Transparent)', 'Storage living in proxy while logic swaps—and UUPS _authorizeUpgrade risks.', 'left', 'UPGRADEABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Storage Collisions & Namespaced Storage (ERC-721/7201)', 'Never reordering inherited state variables; disabling implementation initializers.', 'left', 'UPGRADEABILITY', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Multisigs (Safe) & Timelock Governance', '48-hour timelocks + multisig signers so users can exit before malicious upgrades.', 'left', 'UPGRADEABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy & Upgrade a UUPS Contract Safely', 'Run OpenZeppelin upgrades storage-layout check and verify state preservation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Exploit an Uninitialized Implementation (Lab)', 'Demonstrate why _disableInitializers() in constructor is mandatory.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. DeFi Primitives (AMMs, Lending & Oracles)',
          'Constant-product AMMs (x*y=k), concentrated liquidity, lending/liquidations, and Chainlink/Pyth oracles.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'DEFI',
          [
            st('Constant-Product & Concentrated Liquidity AMMs', 'Slippage, price impact, LP fees, impermanent loss, and tick math.', 'left', 'DEFI', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Over-Collateralized Lending & Liquidations', 'Health factors, interest-rate kinks, and keeping liquidations profitable in crashes.', 'left', 'DEFI', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Decentralized Oracles (Chainlink / Pyth)', 'Checking updatedAt freshness, round completeness, L2 sequencer uptime, and decimals.', 'left', 'DEFI', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a Minimal x*y=k AMM Swap + LP Pool', 'Support add/remove liquidity and swap with 0.3% fee and slippage check.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Write a Safe Chainlink Price Consumer', 'Revert on stale heartbeat, negative price, or down L2 sequencer.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. MEV, Mempools & Transaction Ordering',
          'Frontrunning, sandwich attacks, arbitrage, commit-reveal schemes, and Flashbots / private RPCs.',
          { difficulty: 'advanced', hours: 2, badge: 'learn_anytime' },
          'MEV',
          [
            st('Public Mempool Transparency & Sandwiching', 'Why zero-slippage swaps get sandwiched in milliseconds.', 'left', 'MEV', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Commit-Reveal & Batch Auctions', 'Hiding bids/orders via hash commitments or intent-based solvers (CoW).', 'left', 'MEV', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Private Orderflow & Deadline Checks', 'Enforcing minAmountOut and block.timestamp deadlines on every swap.', 'left', 'MEV', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a Commit-Reveal Auction Contract', 'Prevent frontrunning of bids/reveals cleanly in Solidity.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Audit a Swap Integration for Missing Slippage/Deadline', 'Fix amountOutMin=0 and deadline=type(uint256).max bugs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced Web3: Layer 2 Rollups, Zero-Knowledge (ZK) proofs, Account Abstraction (ERC-4337), Cross-chain bridges, and Capstone.', [
        tp(
          '12. Layer 2 Rollups (Optimistic vs ZK Rollups)',
          'Data availability (EIP-4844 blobs), fraud proofs vs validity proofs, sequencers, and L1<->L2 finality.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'LAYER 2',
          [
            st('How Rollups Scale Ethereum', 'Executing off-L1 while posting compressed batch data/blobs (EIP-4844) to L1.', 'left', 'LAYER 2', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Optimistic (7-Day Challenge) vs ZK Validity Proofs', 'Interactive fault proofs vs cryptographic SNARK/STARK instant L1 settlement.', 'left', 'LAYER 2', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Sequencer Centralization & Forced Inclusion', 'Escaping a censoring sequencer via L1 forced-transaction inbox.', 'left', 'LAYER 2', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Deploy & Verify Contracts on an L2 Testnet', 'Compare L1 vs L2 gas breakdown (execution vs L1 blob data fee).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Send an L1 -> L2 Cross-Domain Message', 'Test async bridge messaging and L2-to-L1 withdrawal latency.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '13. Zero-Knowledge Proofs (ZK-SNARKs / Noir / Circom)',
          'Arithmetic circuits, R1CS/PLONK, public vs private witnesses, privacy mixers/identity, and on-chain verifiers.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'ZERO KNOWLEDGE',
          [
            st('ZK Intuition: Proving Without Revealing', 'Completeness, soundness, zero-knowledge, and private vs public inputs.', 'left', 'ZERO KNOWLEDGE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Writing Circuits (Noir / Circom)', 'Avoiding under-constrained circuit bugs where fake proofs pass verification.', 'left', 'ZERO KNOWLEDGE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Solidity Verifiers & Proof Aggregation', 'Verifying Groth16/UltraHonk proofs on-chain for ~200k-300k gas.', 'left', 'ZERO KNOWLEDGE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a ZK Age/Membership Proof in Noir or Circom', 'Prove Merkle membership without revealing which leaf is yours.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Verify the Generated ZK Proof in Solidity', 'Pass public inputs + proof bytes to generated verifier in Foundry.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. Account Abstraction (ERC-4337 & EIP-7702)',
          'Smart accounts, UserOperations, Bundlers, Paymasters (gas sponsorship), session keys, and passkey signers.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'alternative' },
          'SMART ACCOUNTS',
          [
            st('ERC-4337 Architecture', 'UserOperation -> Alt Mempool -> Bundler -> EntryPoint -> Smart Account.', 'left', 'SMART ACCOUNTS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Paymasters & Batched UX', 'Sponsoring user gas in USDC or onboarding with zero ETH.', 'left', 'SMART ACCOUNTS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Session Keys & Passkey (P-256) Signing', 'Scoped temporary permissions for games/trading and FaceID wallets.', 'left', 'SMART ACCOUNTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Execute a Gasless Batched UserOp via Paymaster', 'Approve + swap in 1 click without user holding native ETH.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Configure a Time & Spend-Capped Session Key', 'Verify session key cannot transfer assets outside allowed target.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Cross-Chain Messaging & Bridge Security',
          'Lock-and-mint vs burn-and-mint (CCTP), light-client vs validator bridges, and historical bridge hacks.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'CROSS-CHAIN',
          [
            st('Why Bridges Are Top Historical Targets', 'Single-multisig custody, faulty proof verification, and wrapped-asset contagion.', 'left', 'CROSS-CHAIN', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Canonical, Intent-Based & Native Burn/Mint', 'Using solvers/intents for fast UX while keeping canonical security.', 'left', 'CROSS-CHAIN', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Rate Limits & Circuit Breakers on Bridges', 'Capping hourly outflow to contain zero-day exploits.', 'left', 'CROSS-CHAIN', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Design a Cross-Chain Token Bridge Security Spec', 'Include per-hour outflow caps, pause guardian, and replay nonces.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Analyze 2 Famous Bridge Postmortems', 'Trace exact root cause (key compromise vs verification bypass).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Alternative VMs (Solana / Rust & Move)',
          'Solana Sealevel parallel accounts & PDAs (Anchor), Sui/Aptos Move linear asset resources, and EVM comparisons.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'ALT VMS',
          [
            st('Solana Accounts, PDAs & Anchor', 'Stateless programs receiving explicit account lists for parallel execution.', 'left', 'ALT VMS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Move Linear Resource Types', 'Preventing accidental asset duplication/loss at the type-system level.', 'left', 'ALT VMS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Choosing Ecosystems Pragmatically', 'Liquidity/tooling (EVM) vs high-throughput parallel state (Solana/Sui).', 'left', 'ALT VMS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Simple PDA Counter/Escrow in Anchor', 'Verify signer, PDA seeds, and account ownership checks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Compare EVM Mapping vs Solana PDA Lookup', 'Contrast gas/rent economics and concurrency models.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Gas Golfing, Assembly (Yul) & EVM Internals',
          'Transient storage (TSTORE/TLOAD), custom bitmap packing, unchecked loops, and when NOT to use assembly.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'LOW-LEVEL EVM',
          [
            st('Safe High-ROI Gas Optimizations', 'Immutable/constant vars, calldata, bitmap flags, and transient storage (EIP-1153).', 'left', 'LOW-LEVEL EVM', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Yul / Inline Assembly Discipline', 'Memory pointer hygiene, avoiding subtle safety bypasses, and readability tradeoffs.', 'left', 'LOW-LEVEL EVM', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Transient Storage Reentrancy Locks', 'Cutting ReentrancyGuard gas by ~90% with EIP-1153 TSTORE.', 'left', 'LOW-LEVEL EVM', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Replace Storage Mapping Flags with a Bitmap', 'Measure gas savings for 256-claim Merkle airdrop.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Implement EIP-1153 Transient Reentrancy Guard', 'Benchmark gas cost against classic SSTORE guard.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Smart Contract Auditing Methodology',
          'Threat modeling protocols, manual line-by-line review, invariant fuzzing, symbolic tools, and audit reports.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'AUDITING',
          [
            st('Structured Protocol Audit Process', 'Specs & invariants -> actor/trust map -> state transitions -> edge-case math.', 'left', 'AUDITING', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Hunting High-Severity Accounting Bugs', 'First-depositor shares, fee-on-transfer, stale state, and insolvency.', 'left', 'AUDITING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Writing Clear Audit Findings', 'Severity classification, Foundry PoC, and minimal diff remediation.', 'left', 'AUDITING', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Audit a 300-Line Lending/Staking Protocol', 'Write Foundry PoCs for 3 planted High/Medium accounting bugs.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Produce a Clean Markdown Audit Report', 'Include executive summary, severity matrix, PoCs, and patch diffs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Decentralized Storage & Off-Chain Compute',
          'IPFS content addressing (CIDs), pinning/Filecoin/Arweave permanence, and verifiable off-chain compute.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'STORAGE',
          [
            st('IPFS CIDs & Pinning Persistence', 'Why IPFS is content-addressed, not permanently hosted without pinning/Arweave.', 'left', 'STORAGE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Commit-Reveal & Off-Chain Attestations', 'Keeping heavy metadata/compute off-chain while anchoring hashes on-chain.', 'left', 'STORAGE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Decentralized Frontend Hosting (ENS + IPFS)', 'Serving censorship-resistant static dApp builds cleanly.', 'left', 'STORAGE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Pin JSON Metadata to IPFS & Anchor CID On-Chain', 'Verify immutability and deterministic CID resolution.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Verify Off-Chain Attestation Signature On-Chain', 'Validate EIP-712 oracle/compute attestation in Solidity.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '20. End-to-End Audited DeFi/dApp Capstone',
          'Build, fuzz, audit, index, and ship a full protocol (Solidity + Foundry invariant tests + Ponder indexer + viem/wagmi UI) on testnet.',
          { difficulty: 'advanced', hours: 4.5, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Core Protocol + Invariant Test Suite', 'Gas-clean Solidity 0.8+, CEI/ReentrancyGuard, and 100% invariant coverage.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Static Analysis & Self-Audit', 'Slither clean, manual accounting review, and Timelock/Multisig governance.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.25, badge: 'recommended' }),
            st('Reorg-Safe Indexer & Typed dApp UI', 'Event indexer + simulated-tx viem/wagmi React frontend on testnet.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy Verified Protocol + UI to Testnet', 'Submit verified explorer links, Foundry invariant logs, and live dApp.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Publish Protocol Security & Architecture Doc', 'Document trust assumptions, oracle fallbacks, and emergency pause plan.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'ar-vr',
    category: 'Specialized',
    title: 'AR / VR & Spatial Computing',
    shortTitle: 'AR / VR',
    description: 'Complete AR/VR & Spatial Computing roadmap divided into 3 priority tiers covering 3D math, OpenXR, Unity/Unreal XR, 6-DoF tracking, spatial UX/comfort, passthrough MR, shaders/90fps optimization, and multiplayer XR.',
    difficulty: 'intermediate',
    tags: ['ar', 'vr', 'xr', 'openxr', 'unity', 'spatial-computing', 'shaders'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority XR core: 3D spatial math, OpenXR & hardware landscape, 6-DoF tracking & locomotion, spatial interaction & haptics, spatial UI/comfort, and hitting 72-120fps.', [
        tp(
          '1. 3D Spatial Math, Coordinate Spaces & Quaternions',
          'Local vs world vs view spaces, left/right-handed systems, quaternions, raycasting, and dot/cross products.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'SPATIAL MATH',
          [
            st('Local, World & Camera Coordinate Spaces', 'Transforming head/hand poses cleanly across OpenXR stage and tracking spaces.', 'left', 'SPATIAL MATH', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Quaternions, SLERP & Gimbal Lock', 'Rotating 3D objects smoothly without Euler flipping.', 'left', 'SPATIAL MATH', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Raycasting, Plane Projection & Dot/Cross', 'Computing gaze angles, surface normals, and laser-pointer intersections.', 'left', 'SPATIAL MATH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Gaze-Alignment & Surface Placement', 'Orient a spawned 3D object flush against any raycast hit normal.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Smoothly Interpolate Hand-Attached Objects', 'Use SLERP + spring damping to eliminate controller jitter.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. XR Hardware, Optics & OpenXR Standard',
          'VR vs AR vs Passthrough MR, IPD, vergence-accommodation, OpenXR runtime abstraction, and Quest/VisionOS/WebXR.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'HARDWARE & OPENXR',
          [
            st('VR, Optical AR & Passthrough Mixed Reality', 'Field of view, pixel density (PPD), passthrough latency, and occlusion.', 'left', 'HARDWARE & OPENXR', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('OpenXR Cross-Platform Abstraction', 'Action maps, interaction profiles, and avoiding vendor-locked SDKs.', 'left', 'HARDWARE & OPENXR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Stereoscopic Rendering & IPD', 'Dual-eye projection matrices and why wrong IPD causes instant eyestrain.', 'left', 'HARDWARE & OPENXR', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Set Up an OpenXR Project (Unity / Unreal / WebXR)', 'Bind action-based controller + hand poses via OpenXR profiles.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Inspect Eye Textures & Render Scale', 'Profile single-pass instanced stereo vs multi-pass draw calls.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. 6-DoF Tracking, Locomotion & Comfort Design',
          'Inside-out SLAM tracking, guardian/boundary, teleportation, snap/smooth turn, vignettes, and cybersickness.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'COMFORT & MOTION',
          [
            st('Preventing Cybersickness (Vection & Frame Drops)', 'Maintaining locked 72/90fps, horizon stability, and avoiding forced camera motion.', 'left', 'COMFORT & MOTION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Locomotion Patterns: Teleport, Smooth & Arm-Swinger', 'Supporting teleport arcs + snap-turn defaults alongside optional smooth locomotion.', 'left', 'COMFORT & MOTION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Comfort Vignettes & Grounded Reference Frames', 'Narrowing peripheral FOV during acceleration and keeping a cockpit/grid anchor.', 'left', 'COMFORT & MOTION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build Parabolic Teleport + Snap Turn Rig', 'Include navmesh/floor validation and customizable comfort options.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Add Dynamic Speed-Based Comfort Vignette', 'Shader-driven peripheral vignette scaling smoothly with velocity.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Spatial Interactions, Grabbing & Haptics',
          'Direct grab vs ray/distance grab, physics-based hand joints, sockets, poke UI, and haptic feedback.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'INTERACTION',
          [
            st('Direct Grab, Ray Grab & Magnetic Snapping', 'Clean attach transforms, two-handed scaling, and ergonomic wrist angles.', 'left', 'INTERACTION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Physics Hands vs Kinematic Hands', 'Preventing grabbed objects from clipping through tables and walls.', 'left', 'INTERACTION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Micro-Haptics & Audio Cues', 'Confirmation pulses on hover, grab, snap, and button press.', 'left', 'INTERACTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build Direct + Distance Grab & Snap Sockets', 'Implement drawer slider, door hinge, and socketed tool placement.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Tune Hover & Press Haptic Curves', 'Differentiate light UI hover ticks from heavy object collisions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Spatial UI, Typography & Ergonomics',
          'World-space canvases, 1.5-2m comfort distances, angular text sizing, gaze+pinch, and avoiding HUD-glued UI.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'SPATIAL UI',
          [
            st('Ergonomic Zones & Neck-Strain Prevention', 'Placing UI at 1.2-2.5m, slightly below eye level, never locked rigidly to head.', 'left', 'SPATIAL UI', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('World-Space Legibility & SDF Fonts', 'Using Signed Distance Field text (TextMeshPro) so angled UI stays crisp.', 'left', 'SPATIAL UI', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Multimodal Inputs: Poke, Ray & Gaze+Pinch', 'Designing large 4-6cm hit targets with clear hover/focus states.', 'left', 'SPATIAL UI', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Lazy-Follow Wrist & Floating Panel UI', 'Smoothly follow user turn with deadzone and crisp SDF typography.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Verify Legibility at 1m, 2m, and 4m', 'Test contrast, font angular size, and poke collider depth.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. XR Performance Optimization (72-120 FPS Budget)',
          'Single-pass instanced stereo, fixed foveated rendering (FFR), URP/mobile GPU limits, LODs, and draw-call batching.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'PERFORMANCE',
          [
            st('The 11ms Frame Budget (90 FPS) & ASW/Spacewarp', 'Why dropping frames breaks presence and causes nausea immediately.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Single-Pass Instanced Stereo & Foveated Rendering', 'Halving CPU culling/draw calls and cutting peripheral pixel shading cost.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Mobile XR GPU Hygiene (Tile-Based GPUs)', 'Avoiding MSAA resolve stalls, heavy transparent overdraw, and real-time shadows.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Profile & Optimize an XR Scene to Locked 90 FPS', 'Use RenderDoc/OVR Metrics Tool to eliminate draw-call & overdraw spikes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Bake Lighting & Replace Real-Time Shadows', 'Use lightmaps + blob shadows to cut GPU frame time by 40%.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important XR breadth: Hand tracking, Passthrough Mixed Reality, ARCore/ARKit & Anchors, Spatial Audio, and WebXR.', [
        tp(
          '7. Hand Tracking, Eye Tracking & Natural Gestures',
          'Skeletal hand joints, pinch/poke detection, confidence loss handling, and gaze-assisted selection.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'HAND & EYE',
          [
            st('26-Joint Hand Skeletons & Confidence', 'Handling hand occlusion, fast swings, and seamless controller-to-hand handoff.', 'left', 'HAND & EYE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Pinch, Palm-Menu & Micro-Gestures', 'Preventing false pinch triggers (Midas touch) with hysteresis and palm facing.', 'left', 'HAND & EYE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Eye-Tracked Foveated Rendering & Privacy', 'Permission-gated gaze rays for intent disambiguation.', 'left', 'HAND & EYE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Hand-Tracked Pinch Grab & Palm Menu', 'Show menu only when palm faces headset and filter noisy pinch jitter.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Add Controller <-> Hand Seamless Switching', 'Swap visuals and interaction rigs dynamically without losing held state.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Mixed Reality (Passthrough, Scene Mesh & Occlusion)',
          'Alpha-blended passthrough, room mesh/planes, virtual-physical occlusion, and real-world physics collisions.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'MIXED REALITY',
          [
            st('Passthrough Camera Compositing', 'Using alpha=0 skybox/underlay masks so digital objects blend into the room.', 'left', 'MIXED REALITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Scene Understanding (Planes, Volumes & Meshes)', 'Querying walls, tables, and floor meshes for bounce/cover/placement.', 'left', 'MIXED REALITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Depth Occlusion & Shadow Catchers', 'Letting real furniture occlude virtual characters and casting grounded shadows.', 'left', 'MIXED REALITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Room-Aware MR Ball/Portal App', 'Bounce virtual objects off real scanned walls/tables with shadow catchers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Enable Depth-Based Hand & Wall Occlusion', 'Verify virtual objects disappear cleanly behind real room obstacles.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Mobile AR (ARKit, ARCore) & Spatial Anchors',
          'VIO plane detection, lighting estimation, persistent cloud anchors, and VPS geospatial anchoring.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MOBILE AR',
          [
            st('Visual-Inertial Odometry & Plane Tracking', 'Detecting horizontal/vertical surfaces and handling featureless white walls.', 'left', 'MOBILE AR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Persistent & Shared Spatial Anchors', 'Saving local/cloud anchors so multi-session or multi-user AR aligns accurately.', 'left', 'MOBILE AR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Environmental Lighting Estimation', 'Matching virtual PBR ambient/directional light to real camera exposure.', 'left', 'MOBILE AR', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Place & Persist an AR Anchor Across App Restarts', 'Save anchor UUID and re-localize virtual furniture in the exact spot.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Apply Real-Time Light Estimation to PBR Shader', 'Match scene directional intensity and color temperature dynamically.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Spatial Audio & Acoustic Immersion',
          'HRTF binauralization, distance attenuation, room reverb/occlusion, and audio-first user guidance.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'SPATIAL AUDIO',
          [
            st('HRTF Binaural 3D Sound', 'Simulating pinna/head-shadow cues so users locate sounds above/behind.', 'left', 'SPATIAL AUDIO', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Acoustic Raytracing & Occlusion', 'Muffling sounds behind walls and matching virtual/MR room reverb.', 'left', 'SPATIAL AUDIO', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Audio as Spatial Affordance', 'Using subtle directional chimes to guide attention without intrusive arrows.', 'left', 'SPATIAL AUDIO', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure Spatialized Audio Sources with HRTF', 'Test blindfolded/eyes-closed localization accuracy in 360 degrees.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Add Dynamic Wall-Occlusion Low-Pass Filter', 'Dampen audio smoothly when line-of-sight ray hits room geometry.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. WebXR & Cross-Device Browser XR',
          'WebXR Device API, Three.js / Babylon.js / A-Frame, instant URL distribution, and WebGPU/WebGL limits.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'WEBXR',
          [
            st('WebXR Sessions (immersive-vr / immersive-ar)', 'Zero-install URL sharing directly into Quest/browser headsets.', 'left', 'WEBXR', { difficulty: 'beginner', hours: 0.75, badge: 'learn_anytime' }),
            st('Three.js / React Three XR Patterns', 'Managing XRFrame loop, controller models, and hit-test APIs.', 'left', 'WEBXR', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Asset Compression (glTF + Draco + KTX2)', 'Keeping WebXR downloads under 10MB for fast mobile/headset load.', 'left', 'WEBXR', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Build a WebXR Scene with Three.js + Hit-Test', 'Place compressed glTF/KTX2 models in VR and mobile AR.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Compress a 50MB Scene Down to <5MB glTF', 'Apply Draco mesh compression and BasisU/KTX2 textures.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced XR: Multi-user co-located networking, Custom Shaders, VisionOS/Spatial design, Enterprise training/CAD, and Capstone.', [
        tp(
          '12. Multiplayer XR & Co-Located Shared Spaces',
          'Avatar IK/lip-sync, high-frequency pose compression, shared spatial anchors, and late-join state sync.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'MULTIPLAYER XR',
          [
            st('Networked Head/Hand Pose Compression', 'Quantizing quaternions (smallest-three) and interpolating 72/90Hz poses from 20Hz ticks.', 'left', 'MULTIPLAYER XR', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Co-Located Shared Anchors', 'Aligning two headsets in the same physical room via shared spatial anchor.', 'left', 'MULTIPLAYER XR', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Ownership Transfer & Physics Authority', 'Smoothly handing object authority when Player B grabs from Player A.', 'left', 'MULTIPLAYER XR', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a 2-Player Networked Avatar & Grab Room', 'Sync head/hands, voice/spatial audio, and shared grabbable props.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Implement Smallest-Three Quaternion Compression', 'Cut pose packet bandwidth by >50% without visible jitter.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '13. Custom Shaders & Stereo Rendering Pitfalls',
          'HLSL/ShaderGraph, UNITY_VERTEX_OUTPUT_STEREO, screen-space reflection/post-process stereo bugs, and SDFs.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'SHADERS',
          [
            st('Stereo-Safe Custom Shaders', 'Passing eye index macros so instanced stereo doesn’t render in one eye only.', 'left', 'SHADERS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Avoiding Costly Post-Processing in Mobile XR', 'Why bloom/SSAO/DOF kill fillrate vs cheap shader-baked rim/fresnel.', 'left', 'SHADERS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Procedural Dissolve, Portal & Outline Shaders', 'Creating crisp MR occlusion portals and spatial selection highlights.', 'left', 'SHADERS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Write a Stereo-Safe MR Portal/Dissolve Shader', 'Verify both eyes render identically in single-pass instanced stereo.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Replace Heavy Post-Bloom with Additive Glow', 'Measure GPU ms savings on standalone headset.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. VisionOS & Apple Spatial Computing Patterns',
          'Windows, Volumes, Immersive Spaces, RealityKit ECS, glass materials, and privacy-first eye/hand input.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'VISIONOS',
          [
            st('Shared Space vs Full Immersive Space', 'Coexisting side-by-side windows/volumes alongside other spatial apps.', 'left', 'VISIONOS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Privacy-Preserving Gaze + Pinch', 'OS-level hover highlights before app ever learns where the user looked.', 'left', 'VISIONOS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('SwiftUI + RealityKit ECS', 'Binding declarative spatial UI to 3D RealityView entities.', 'left', 'VISIONOS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Design a Shared-Space Volume + Window Prototype', 'Combine SwiftUI controls with an interactive 3D RealityKit model.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Audit Comfort & Hover-Effect Affordances', 'Ensure every interactive 3D entity provides subtle gaze-hover feedback.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Enterprise XR: Digital Twins, CAD & Training',
          'Decimating high-poly CAD/BIM models, step-by-step SOP training engines, and MDM kiosk deployment.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'ENTERPRISE XR',
          [
            st('CAD / BIM Tessellation & LOD Pipelines', 'Turning 20M-polygon STEP/Revit files into smooth 100k-tri mobile XR assets.', 'left', 'ENTERPRISE XR', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Step-Based Training & Telemetry', 'Tracking trainee completion, error steps, and safety compliance.', 'left', 'ENTERPRISE XR', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Headset Fleet MDM & Kiosk Mode', 'Locking headsets to single training apps and pushing silent updates.', 'left', 'ENTERPRISE XR', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Decimate & Bake a High-Poly CAD Assembly', 'Preserve visual silhouettes via normal maps at <50k triangles.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Build a 5-Step Guided Maintenance Trainer', 'Validate tool sequence, haptic snap, and completion score.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Accessibility in Spatial Computing',
          'Seated/one-handed modes, captions/visual sound cues, colorblind palettes, and remappable inputs.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'ACCESSIBILITY',
          [
            st('Seated Play & Height/Reach Scaling', 'World-scale/floor-offset toggles and distance-grab fallback for limited reach.', 'left', 'ACCESSIBILITY', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Single-Handed & Switch-Control Support', 'Avoiding mandatory simultaneous two-hand chords or rapid triggers.', 'left', 'ACCESSIBILITY', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Spatial Captions & Visual Sound Radar', 'Readable speaker-attributed captions and directional threat/cue indicators.', 'left', 'ACCESSIBILITY', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Complete an XR Accessibility Audit', 'Test your app seated, one-handed, and without audio.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Add Seated Height Calibration & Reach Assist', 'Allow grabbing floor objects effortlessly from a chair.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '17. Gaussian Splatting & Photogrammetry in XR',
          'Capturing real rooms/objects via photogrammetry/3DGS and rendering stereo splats at 90fps.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'REALITY CAPTURE',
          [
            st('Photogrammetry Cleanup & Delighting', 'Baking out harsh shadows and retopologizing scanned meshes for XR.', 'left', 'REALITY CAPTURE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('3D Gaussian Splatting in Stereo XR', 'Sorting splat depth per-frame efficiently on GPU for photoreal walkthroughs.', 'left', 'REALITY CAPTURE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Blending Scans with Interactive Colliders', 'Generating invisible simplified collision hulls over visual scans.', 'left', 'REALITY CAPTURE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Scan & Optimize a Real Object into glTF', 'Capture 40 photos, decimate, bake textures, and inspect in XR.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Benchmark 3DGS Frame Time on XR Headset', 'Measure splat count budget vs 72/90fps target.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. On-Device AI + XR (Voice, VLM & Passthrough Vision)',
          'Voice commands, real-time object recognition overlays, and multimodal spatial assistants.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'AI + XR',
          [
            st('Voice-First Spatial Commands', 'Combining Whisper/ASR with gaze/pointing ("put *this* *there*").', 'left', 'AI + XR', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Visual Context & Spatial Pinning', 'Anchoring AI explanations directly onto real-world objects in 3D.', 'left', 'AI + XR', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Privacy & Camera Access Constraints', 'Respecting OS passthrough camera sandboxing and user indicators.', 'left', 'AI + XR', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Gaze + Voice Spatial Assistant', 'Point at an object, ask a question, and spawn a 3D info card beside it.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Minimize Round-Trip Voice Latency', 'Stream ASR + TTS so spatial assistant responds under 1 second.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. XR Testing, Profiling & Store Certification',
          'Automated XR input replay, VRC/store frame-rate & entitlement checks, and user playtesting.',
          { difficulty: 'intermediate', hours: 1.5, badge: 'learn_anytime' },
          'QA & RELEASE',
          [
            st('Playtesting With First-Time XR Users', 'Watching where new users look, reach, and get stuck without coaching.', 'left', 'QA & RELEASE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Store VRC Compliance (Meta / Vision / Steam)', 'App entitlement, boundary pause, 90fps/72fps compliance, and memory caps.', 'left', 'QA & RELEASE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Recorded Input Replay for CI Regression', 'Replaying hand/head pose tracks in headless/dev builds.', 'left', 'QA & RELEASE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Run a 5-User Comfort & Usability Test', 'Track task completion, nausea scores, and UI miss-clicks.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Verify Store Performance & Entitlement Checklist', 'Confirm zero sustained frame drops and clean pause/resume lifecycle.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '20. Production Spatial Computing Capstone',
          'Ship an OpenXR VR/MR experience with 6-DoF locomotion, physics grab/sockets, hand tracking + haptics, spatial audio, and locked 90fps profiling.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Core OpenXR Mechanics & Comfort', 'Teleport + snap turn, direct/distance grab, hand tracking, and seated mode.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
            st('Spatial UI, Audio & Mixed Reality', 'Crisp SDF world UI, HRTF audio, and optional passthrough/scene mesh.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
            st('90 FPS Profiling & Playtest Polish', 'Baked lighting, batched draw calls, and documented GPU frame budget.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build & Profile Complete XR App on Device', 'Record gameplay + OVR/RenderDoc proof of locked target framerate.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Conduct 3-User Playtest & Iterate', 'Fix top 3 ergonomic/UI friction points discovered in live testing.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'quantum-computing',
    category: 'Specialized',
    title: 'Quantum Computing',
    shortTitle: 'Quantum',
    description: 'Complete Quantum Computing roadmap divided into 3 priority tiers covering linear algebra & qubits, Bloch sphere, quantum gates & entanglement, Qiskit/Cirq circuits, Grover/Shor/QFT, VQE/QAOA, noise & error correction.',
    difficulty: 'advanced',
    tags: ['quantum', 'qiskit', 'qubits', 'entanglement', 'algorithms', 'vqe', 'qec'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Quantum core: complex linear algebra & Dirac notation, qubits & measurement, single/multi-qubit gates, entanglement & Bell states, Qiskit circuits, and Deutsch-Jozsa / Grover.', [
        tp(
          '1. Complex Linear Algebra & Dirac (Bra-Ket) Notation',
          'Complex vector spaces, inner/outer products, unitary/Hermitian matrices, eigenvalues, and tensor products.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'QUANTUM MATH',
          [
            st('Ket |psi>, Bra <psi| & Inner Products', 'Complex amplitudes, normalization (<psi|psi>=1), and orthogonality.', 'left', 'QUANTUM MATH', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Unitary & Hermitian Operators', 'Why reversible quantum gates are unitary (U†U = I) and observables are Hermitian.', 'left', 'QUANTUM MATH', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Tensor (Kronecker) Products', 'Scaling state space exponentially (2^n) as qubits are composed.', 'left', 'QUANTUM MATH', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Statevector & Tensor Ops in NumPy', 'Verify unitarity, inner products, and 2-qubit tensor states in code.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Compute Eigenvalues & Projectors of Pauli Matrices', 'Verify Z|0>=+|0> and Z|1>=-|1> manually and in Python.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Qubits, Superposition, Measurement & Bloch Sphere',
          'Computational basis, Born rule probabilities, global vs relative phase, and Bloch sphere visualization.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'QUBITS',
          [
            st('Superposition & Born Rule Measurement', 'Amplitudes vs probabilities (|alpha|^2 + |beta|^2 = 1) and wave-function collapse.', 'left', 'QUBITS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Global Phase vs Relative Phase', 'Why e^(i*phi)|psi> is unobservable while relative phase drives interference.', 'left', 'QUBITS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('The Bloch Sphere Geometry', 'Mapping |0>, |1>, |+>, |->, |i>, |-i> onto 3D surface angles (theta, phi).', 'left', 'QUBITS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Visualize Arbitrary Single-Qubit Rotations', 'Plot Rx, Ry, Rz trajectories on the Bloch sphere using Qiskit.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Demonstrate Relative Phase Interference', 'Compare H -> Z -> H (= |1>) vs H -> H (= |0>) with shots.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Single- & Multi-Qubit Gates (Pauli, H, Phase, CNOT)',
          'X/Y/Z, Hadamard, S/T gates, universal rotation gates, CNOT/CZ, Toffoli, and phase kickback.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'QUANTUM GATES',
          [
            st('Clifford + T Universal Gate Sets', 'Pauli X/Y/Z, Hadamard, S, CNOT, and why non-Clifford T enables universality.', 'left', 'QUANTUM GATES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Controlled Gates (CNOT, CZ, Toffoli)', 'Conditional bit-flips, SWAP decomposition (3 CNOTs), and reversible classical logic.', 'left', 'QUANTUM GATES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Phase Kickback Trick', 'How control qubits absorb eigenvalues from target unitary operations.', 'left', 'QUANTUM GATES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Quantum Half-Adder & SWAP Circuit', 'Verify truth table across all basis inputs on Qiskit Aer simulator.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Demonstrate Phase Kickback with CNOT in |+/->', 'Observe control qubit flipping from |+> to |-> without changing target.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Entanglement, Bell States & No-Cloning Theorem',
          'Separable vs entangled states, 4 Bell states, GHZ states, superdense coding, and quantum teleportation.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ENTANGLEMENT',
          [
            st('Bell States & Maximal Entanglement', 'Creating |Phi+> with H + CNOT and observing correlated measurements.', 'left', 'ENTANGLEMENT', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('No-Cloning Theorem', 'Proving why arbitrary unknown quantum states cannot be copied.', 'left', 'ENTANGLEMENT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Quantum Teleportation & Superdense Coding', 'Sending 1 qubit via 2 classical bits + shared Bell pair (respecting causality).', 'left', 'ENTANGLEMENT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Quantum Teleportation in Qiskit', 'Teleport an arbitrary |psi> state and verify fidelity = 1.0.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Test CHSH Bell Inequality Violation', 'Measure >2 classical bound (~2.82) on simulated Bell pairs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Quantum Circuits & Simulation with Qiskit / Cirq',
          'Circuit construction, Aer statevector vs shot-based samplers, transpilation, and basis gate decomposition.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'TOOLING',
          [
            st('Statevector vs Shot-Based Sampling', 'Debugging exact amplitudes in Aer vs finite-shot statistical variance.', 'left', 'TOOLING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Circuit Transpilation & Coupling Maps', 'Mapping logical circuits to hardware topology via SWAP routing & optimization.', 'left', 'TOOLING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Parameterized Circuits & Observables', 'Estimating Pauli expectation values <psi|H|psi> via Estimator primitives.', 'left', 'TOOLING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Custom 10-Qubit Statevector Simulator', 'Simulate H, X, Z, and CNOT in NumPy and benchmark against Qiskit Aer.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Transpile a Circuit at Optimization Levels 0 vs 3', 'Compare final CNOT/2-qubit gate count and circuit depth.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Early Oracle Algorithms (Deutsch-Jozsa & Bernstein-Vazirani)',
          'Query complexity, quantum parallelism vs interference, and extracting hidden bitstrings in 1 query.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'ORACLE ALGOS',
          [
            st('Quantum Parallelism Alone Isn’t Enough', 'Why interference (Hadamard transform) is needed to read global structure.', 'left', 'ORACLE ALGOS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Deutsch-Jozsa & Bernstein-Vazirani', 'Finding constant vs balanced or secret string s in O(1) vs O(N) queries.', 'left', 'ORACLE ALGOS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Simon’s Period-Finding Algorithm', 'Exponential speedup bridge leading directly to Shor’s algorithm.', 'left', 'ORACLE ALGOS', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Bernstein-Vazirani for 6-Bit Secret', 'Recover hidden bitstring in a single oracle query.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build Constant vs Balanced Deutsch-Jozsa Oracles', 'Verify deterministic |00..0> vs non-zero outcomes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important Quantum breadth: Quantum Fourier Transform, Grover search, Shor factoring, Variational algorithms (VQE/QAOA), and Noise models.', [
        tp(
          '7. Quantum Fourier Transform (QFT) & Phase Estimation (QPE)',
          'DFT to QFT unitary circuit, controlled rotations, QPE eigenvalue readout, and precision qubits.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'QFT & QPE',
          [
            st('QFT Circuit Structure & Complexity', 'O(n^2) gate depth transforming computational basis into Fourier phase basis.', 'left', 'QFT & QPE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Quantum Phase Estimation (QPE)', 'Estimating eigenphase theta of U|u>=e^(2pi i theta)|u> using inverse QFT.', 'left', 'QFT & QPE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Approximate QFT & Swaps', 'Dropping tiny controlled-R_k rotations on noisy hardware.', 'left', 'QFT & QPE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement QFT & Inverse QFT from Scratch', 'Verify Fourier transform of basis state matches classical DFT.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Estimate T-Gate Phase (1/8) with 4-Qubit QPE', 'Observe sharp probability peak at binary 0010.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Grover’s Search & Amplitude Amplification',
          'Phase oracle, diffusion operator (inversion about mean), O(sqrt(N)) speedup, and optimal iteration count.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'GROVER',
          [
            st('Geometric Rotation in 2D Subspace', 'Each oracle + diffuser step rotates state by 2*theta toward target.', 'left', 'GROVER', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Building Phase Oracles & Diffusers', 'Multi-controlled Z gates and why over-iterating past pi/4 * sqrt(N) drops accuracy.', 'left', 'GROVER', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Amplitude Amplification Generalization', 'Quadratic speedup for unstructured search, SAT, and Monte Carlo.', 'left', 'GROVER', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Solve a 4-Qubit Marked-Item Search with Grover', 'Plot target probability vs iteration count 1..6 to observe oscillation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Encode a Simple 2-SAT Constraint as an Oracle', 'Find satisfying assignments via amplitude amplification.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Shor’s Factoring & Post-Quantum Cryptography Impact',
          'Reducing factoring to order-finding, modular exponentiation, QPE period extraction, and NIST PQC motivation.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'SHOR & PQC',
          [
            st('Factoring via Modular Order-Finding', 'Classical GCD + continued fractions around quantum period r.', 'left', 'SHOR & PQC', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Resource Estimates for RSA-2048', 'Why breaking RSA requires millions of physical error-corrected qubits.', 'left', 'SHOR & PQC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Post-Quantum Cryptography (ML-KEM / ML-DSA)', 'Transitioning classical TLS/PKI to lattice-based standards now (harvest-now-decrypt-later).', 'left', 'SHOR & PQC', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Factor N=15 via Shor’s Order-Finding Circuit', 'Run QPE + continued fractions to recover factors 3 and 5.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Audit Cryptographic Agility for PQC', 'Identify RSA/ECDSA dependencies in a sample stack needing ML-KEM.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. NISQ Variational Algorithms (VQE & QAOA)',
          'Hybrid quantum-classical loops, ansatzes, parameter-shift gradients, barren plateaus, and MaxCut QAOA.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'NISQ / VQA',
          [
            st('Variational Quantum Eigensolver (VQE)', 'Mapping molecular Hamiltonians (Jordan-Wigner) and minimizing <H> for ground energy.', 'left', 'NISQ / VQA', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('QAOA for Combinatorial Optimization', 'Alternating cost and mixer Hamiltonians for MaxCut / QUBO problems.', 'left', 'NISQ / VQA', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Parameter-Shift Rule & Barren Plateaus', 'Computing exact gradients on hardware and why deep random ansatzes stall.', 'left', 'NISQ / VQA', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Compute H2 Ground State Energy with VQE', 'Run classical COBYLA/SPSA optimizer over a hardware-efficient ansatz.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Solve a 5-Node MaxCut Graph with QAOA', 'Compare p=1 vs p=3 approximation ratios against brute-force optimal.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Quantum Noise, Density Matrices & Error Mitigation',
          'T1/T2 decoherence, depolarizing/readout errors, density operators, ZNE, and measurement error mitigation.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'NOISE & NISQ',
          [
            st('Mixed States & Density Matrices (rho)', 'Purity Tr(rho^2), partial trace, and modeling decoherence channels.', 'left', 'NOISE & NISQ', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Hardware Noise Sources (T1, T2, Gate, Readout)', 'Thermal relaxation, dephasing, 2-qubit CNOT errors, and SPAM.', 'left', 'NOISE & NISQ', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Error Mitigation (ZNE & Readout Calibration)', 'Zero-Noise Extrapolation and confusion-matrix inversion without extra logical qubits.', 'left', 'NOISE & NISQ', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Simulate T1/T2 & Readout Noise on Bell/GHZ', 'Observe fidelity decay vs depth and apply readout mitigation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Apply Zero-Noise Extrapolation (Gate Folding)', 'Scale CNOT noise 1x, 3x, 5x and extrapolate back to zero noise.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced Quantum: Error Correction (QEC/Surface Codes), Hardware Modalities, Quantum ML skepticism, and Capstone.', [
        tp(
          '12. Quantum Error Correction (Bit-Flip, Steane, Surface Codes)',
          'Why classical repetition fails, stabilizer formalism, syndromes, Shor 9-qubit, and surface code thresholds.',
          { difficulty: 'advanced', hours: 3, badge: 'alternative' },
          'QEC',
          [
            st('Discretizing Errors via Syndrome Measurement', 'Measuring Z1Z2/Z2Z3 parities without collapsing the encoded logical state.', 'left', 'QEC', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('3-Qubit Bit/Phase Flip & Shor 9-Qubit Code', 'Correcting arbitrary single-qubit X, Z, and Y errors.', 'left', 'QEC', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Surface Codes & Fault-Tolerant Thresholds', '2D nearest-neighbor stabilizer lattices and magic-state distillation.', 'left', 'QEC', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Implement 3-Qubit Bit-Flip & Phase-Flip Codes', 'Inject random X or Z error, measure syndrome, and recover |psi>.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Simulate Surface Code Error Decoding with Stim', 'Measure logical error rate vs physical noise below threshold.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ]
        ),
        tp(
          '13. Quantum Hardware Modalities & Tradeoffs',
          'Superconducting transmons, trapped ions, neutral atoms, photonics, and spin qubits.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'HARDWARE',
          [
            st('Superconducting vs Trapped-Ion Qubits', 'Fast ns gates + 2D grid vs ms gates + all-to-all connectivity + long coherence.', 'left', 'HARDWARE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Neutral Atom Arrays & Photonics', 'Rydberg reconfigurable tweezers and room-temperature photonic interconnects.', 'left', 'HARDWARE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Key Hardware Benchmarks (CLOPS, QV, Gate Fidelity)', 'Looking past raw qubit count to 2-qubit fidelity and error rates.', 'left', 'HARDWARE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Compare Topology Impact on QFT Transpilation', 'Transpile 6-qubit QFT onto heavy-hex vs all-to-all coupling maps.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Read a Real QPU Calibration Snapshot', 'Pick the highest-fidelity qubit chain on a simulated backend.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. Quantum Machine Learning (QML) — Reality vs Hype',
          'Quantum kernel methods, data-encoding bottlenecks, classical dequantization, and honest evaluation.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'QML',
          [
            st('Data Loading Bottleneck (Amplitude vs Angle)', 'Why loading classical big data into quantum states can erase speedups.', 'left', 'QML', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Quantum Kernel Methods & Feature Maps', 'Computing Hilbert-space inner products and testing generalization.', 'left', 'QML', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Honest Benchmarking Against Classical Baselines', 'Always comparing QML models against RBF-SVM / MLP on the same data.', 'left', 'QML', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Train a Quantum Kernel SVM in Qiskit/PennyLane', 'Compare test accuracy against classical RBF-SVM on synthetic moons.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Critique a QML Paper for Loading Assumptions', 'Identify QRAM assumptions and classical baseline gaps.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Hamiltonian Simulation & Quantum Chemistry',
          'Trotter-Suzuki decomposition, Pauli strings, Jordan-Wigner / Bravyi-Kitaev, and materials applications.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'SIMULATION',
          [
            st('Why Quantum Computers Excel at Quantum Physics', 'Feynman’s original insight: simulating interacting quantum systems natively.', 'left', 'SIMULATION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Trotter-Suzuki Time Evolution', 'Approximating e^(-i(A+B)t) with interleaved Pauli exponentials.', 'left', 'SIMULATION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Fermion-to-Qubit Mappings', 'Jordan-Wigner and Bravyi-Kitaev transformations for molecular orbitals.', 'left', 'SIMULATION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Simulate 1D Heisenberg Spin Chain Evolution', 'Trotterize e^(-iHt) across 4 qubits and plot magnetization dynamics.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Verify Trotter Step Error Convergence', 'Compare 2 vs 10 Trotter steps against exact matrix exponential.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Quantum Cryptography & QKD (BB84)',
          'BB84 key distribution, eavesdropper disturbance, post-quantum lattice crypto, and QRNGs.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'QUANTUM CRYPTO',
          [
            st('BB84 Protocol & Eavesdropper Detection', 'Using rectilinear/diagonal bases so Eve’s measurement induces >25% QBER.', 'left', 'QUANTUM CRYPTO', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('QKD Practical Limits vs PQC', 'Why software PQC scales globally while QKD needs fiber/trusted repeaters.', 'left', 'QUANTUM CRYPTO', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Quantum Random Number Generators (QRNG)', 'True entropy from single-photon beam splitters or Hadamard measurements.', 'left', 'QUANTUM CRYPTO', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Simulate BB84 With and Without Eve', 'Measure QBER jump when Eve intercepts and resends qubits.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Generate & Test Entropy of a Hadamard QRNG', 'Run uniformity/chi-square checks on simulated measurement bitstreams.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Quantum Compilation & ZX-Calculus Basics',
          'Gate synthesis (Solovay-Kitaev), CX cancellation, routing heuristics (SABRE), and ZX-diagrams.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'COMPILATION',
          [
            st('Circuit Synthesis & Gate Cancellation', 'Simplifying adjacent rotations and eliminating redundant CNOT pairs.', 'left', 'COMPILATION', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Qubit Routing (SABRE)', 'Inserting minimal SWAPs to satisfy sparse hardware connectivity.', 'left', 'COMPILATION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('ZX-Calculus Graphical Rewriting', 'Equational spider-fusion rules for aggressive T-count & CNOT reduction.', 'left', 'COMPILATION', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Simplify a Bloated Circuit with PyZX', 'Compare gate count & T-count before and after ZX optimization.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Benchmark Layout + Routing Algorithms', 'Compare trivial vs SABRE layout on a 16-qubit heavy-hex map.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Cloud Quantum Platforms & Hybrid Workflows',
          'IBM Quantum Runtime, Amazon Braket, Azure Quantum, batching shots, and queue-aware workflows.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'CLOUD QPU',
          [
            st('Primitives: SamplerV2 & EstimatorV2', 'High-level job abstractions with built-in error mitigation options.', 'left', 'CLOUD QPU', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Simulators First, QPU Last', 'Testing noiseless -> fake-backend noisy -> real QPU to conserve credits.', 'left', 'CLOUD QPU', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Dynamic Circuits & Mid-Circuit Measurement', 'Real-time classical feed-forward conditioned on mid-circuit results.', 'left', 'CLOUD QPU', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Run a Circuit on a Fake/Noisy IBM Backend', 'Compare Aer ideal vs FakeSherbrooke noisy distributions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Implement Mid-Circuit Reset & Feed-Forward', 'Prepare state conditionally based on ancilla measurement outcome.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '19. Quantum Complexity Theory Foundations',
          'BQP vs P/NP/PSPACE, why quantum doesn’t solve NP-complete in poly-time, and dequantization.',
          { difficulty: 'advanced', hours: 1.5, badge: 'alternative' },
          'COMPLEXITY',
          [
            st('Where BQP Sits (P <= BPP <= BQP <= PSPACE)', 'Understanding structured interference vs brute-force NP expectations.', 'left', 'COMPLEXITY', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Why Grover Isn’t Exponential', 'Quadratic O(sqrt(N)) speedup vs exponential factoring/simulation speedups.', 'left', 'COMPLEXITY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Tensor Network Classical Simulation Limits', 'Low-entanglement MPS simulation of 100+ qubits classically.', 'left', 'COMPLEXITY', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Classify 6 Problems by Classical vs Quantum Scaling', 'Separate exponential (QPE/Shor) from quadratic (Grover) and heuristic (QAOA).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Simulate a 50-Qubit Low-Entanglement Circuit via MPS', 'Observe when Matrix Product State succeeds vs fails under high entanglement.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Quantum Algorithm & Noise Benchmark Capstone',
          'Implement and benchmark an end-to-end quantum workflow (VQE/QAOA or Grover+QPE) across ideal, noisy simulated, and error-mitigated runs.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Circuit Implementation & Transpilation', 'Clean parameterized/oracle circuit transpiled for realistic coupling map.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
            st('Noise Modeling & Error Mitigation', 'Evaluate degradation under T1/T2/CNOT noise and recover accuracy with ZNE/readout.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Classical Baseline Comparison', 'Compare solution quality, shot budget, and scaling honestly.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deliver Reproducible Qiskit/PennyLane Notebook', 'Plot ideal vs noisy vs mitigated convergence and gate-depth metrics.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Present Scaling & Hardware Readiness Critique', 'Document current NISQ bottlenecks and fault-tolerant resource needs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
];

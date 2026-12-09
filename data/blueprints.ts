export type PortSide = 'top' | 'right' | 'bottom' | 'left';

export type EdgeKind = 'primary' | 'sidecar' | 'failover' | 'replay';

export interface ArchitectureNode {
  id: string;
  stepNumber: number;
  name: string;
  shortLabel: string;
  layer: string;
  latencyTag: string;
  x: number;
  y: number;
  role: string;
  latencyBudget: string;
  scalingMechanics: string;
  referenceStack: string[];
  wirePayload: Record<string, unknown>;
}

export interface ArchitectureEdge {
  id: string;
  from: string;
  to: string;
  fromPort: PortSide;
  toPort: PortSide;
  kind: EdgeKind;
  label: string;
  chaosLabel?: string;
}

export interface ChaosRecoveryStep {
  timestamp: string;
  phase: 'FAULT' | 'BREAKER' | 'REROUTE' | 'VERIFY' | 'HEALED';
  message: string;
}

export interface SlaMetricCard {
  label: string;
  value: string;
  detail: string;
  guarantee: string;
}

export interface ComparisonRow {
  dimension: string;
  legacy: string;
  infinira: string;
}

export interface BlueprintDefinition {
  id: 'erp-sync' | 'payment-ledger' | 'ai-orchestrator' | 'inventory-mesh';
  code: string;
  title: string;
  shortTitle: string;
  category: string;
  thesis: string;
  heroBenchmarks: {
    label: string;
    value: string;
  }[];
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  chaos: {
    scenarioTitle: string;
    impactedNodeId: string;
    impactedBadge: string;
    degradedEdgeIds: string[];
    activatedEdgeIds: string[];
    faultPayload: Record<string, unknown>;
    recoveryGuarantee: string;
    steps: ChaosRecoveryStep[];
  };
  slaCards: SlaMetricCard[];
  comparisonRows: ComparisonRow[];
}

export const BLUEPRINTS: BlueprintDefinition[] = [
  {
    id: 'erp-sync',
    code: 'BP-01',
    title: 'Zero-Downtime Legacy-to-Cloud ERP Sync',
    shortTitle: 'Legacy-to-Cloud ERP Sync',
    category: 'Legacy Modernization & CDC',
    thesis:
      'Replicates mission-critical transactions from legacy on-premise ERPs into a cloud-native event core with zero lock contention and guaranteed causal ordering.',
    heroBenchmarks: [
      { label: 'p99 Latency', value: '38ms' },
      { label: 'Durability', value: '99.999%' },
      { label: 'Deployment', value: '4 Weeks' },
    ],
    nodes: [
      {
        id: 'legacy-cdc',
        stepNumber: 1,
        name: 'Legacy DB Change-Data-Capture (CDC)',
        shortLabel: 'Legacy DB CDC',
        layer: 'Ingestion',
        latencyTag: '6ms p99',
        x: 32,
        y: 74,
        role: 'Tails the legacy Oracle or SQL Server write-ahead log (WAL / Redo Log) non-invasively without polling queries or acquiring locks on live finance and order tables.',
        latencyBudget: '6ms p99 capture-to-buffer budget from database commit frame to encrypted egress stream.',
        scalingMechanics:
          'Single-threaded deterministic log reader per database shard with parallelized partition emission; keeps source ERP host CPU overhead strictly below 2%.',
        referenceStack: [
          'Debezium Server',
          'Oracle LogMiner / MSSQL CDC',
          'mTLS WireGuard Tunnel',
          'Avro Schema Registry',
        ],
        wirePayload: {
          event_id: 'evt_cdc_9f82a10c',
          source_system: 'sap_oracle_prod_01',
          lsn: '000004A2:00019C80:0004',
          op: 'UPDATE',
          table: 'FIN_GL_POSTINGS',
          captured_at: '2026-12-09T13:20:04.112Z',
          after: {
            doc_id: 'INV-88412',
            amount_cents: 4850000,
            currency: 'USD',
            status: 'POSTED',
          },
        },
      },
      {
        id: 'schema-normalizer',
        stepNumber: 2,
        name: 'Schema Normalizer',
        shortLabel: 'Schema Normalizer',
        layer: 'Transformation',
        latencyTag: '7ms p99',
        x: 266,
        y: 74,
        role: 'Translates cryptic legacy column abbreviations, packed-decimal encodings, and composite keys into strictly typed, versioned canonical domain contracts.',
        latencyBudget: '7ms p99 transform and contract validation budget per envelope.',
        scalingMechanics:
          'Stateless Rust / WASM worker pool auto-scaling horizontally on consumer lag metrics across multi-AZ Kubernetes pods.',
        referenceStack: [
          'Rust Transform Workers',
          'Protobuf v3',
          'Buf Schema Registry',
          'Zod Contract Guards',
        ],
        wirePayload: {
          schema_version: 'erp.invoice.v2',
          trace_id: 'tr_01JEV9K2M4X8',
          tenant_id: 'org_meridian_mfg',
          invoice_number: 'INV-88412',
          amount: { minor_units: 4850000, currency: 'USD' },
          normalized_status: 'SETTLED',
          emitted_at: '2026-12-09T13:20:04.119Z',
        },
      },
      {
        id: 'idempotent-bus',
        stepNumber: 3,
        name: 'Idempotent Event Bus',
        shortLabel: 'Idempotent Event Bus',
        layer: 'Orchestration',
        latencyTag: '9ms p99',
        x: 500,
        y: 74,
        role: 'Enforces strict per-entity causal ordering and exactly-once delivery semantics using deterministic idempotency keys and circuit-breaker backpressure control.',
        latencyBudget: '9ms p99 quorum broker ack (acks=all, min.insync.replicas=2).',
        scalingMechanics:
          'Multi-AZ partitioned commit log keyed by tenant and aggregate ID, scaling linearly to 50,000+ messages/sec per cluster.',
        referenceStack: [
          'Redpanda / Apache Kafka',
          'Redis Bloom Dedup',
          'Envoy Circuit Breaker',
          'OpenTelemetry',
        ],
        wirePayload: {
          topic: 'erp.canonical.invoices.v2',
          partition_key: 'org_meridian_mfg:INV-88412',
          idempotency_key: 'idem_9f82a10c_v2',
          offset: 19844210,
          circuit_state: 'CLOSED',
          enqueued_at: '2026-12-09T13:20:04.128Z',
        },
      },
      {
        id: 'cloud-core',
        stepNumber: 4,
        name: 'Unified Cloud Core',
        shortLabel: 'Unified Cloud Core',
        layer: 'Core State',
        latencyTag: '16ms p99',
        x: 746,
        y: 74,
        role: 'Powers modern customer portals, partner APIs, and executive analytics from a multi-region cloud datastore while projecting materialized views under 20ms.',
        latencyBudget: '16ms p99 transactional upsert commit (38ms end-to-end CDC-to-Cloud total).',
        scalingMechanics:
          'Read replicas auto-scale independently from transactional primary writer nodes via PgBouncer connection pooling and CQRS read projections.',
        referenceStack: [
          'PostgreSQL 17 (Citus / RDS)',
          'PgBouncer',
          'Next.js Edge API',
          'ClickHouse Materialized Views',
        ],
        wirePayload: {
          commit_status: 'APPLIED',
          aggregate_id: 'INV-88412',
          ledger_seq: 409122,
          write_latency_ms: 14.8,
          replica_lag_ms: 2.1,
          committed_at: '2026-12-09T13:20:04.144Z',
        },
      },
      {
        id: 'dlq-replay',
        stepNumber: 5,
        name: 'Dead-Letter & Replay Vault',
        shortLabel: 'DLQ & Replay Vault',
        layer: 'Resilience',
        latencyTag: '4ms divert',
        x: 500,
        y: 248,
        role: 'Captures schema drift anomalies, poison pills, and downstream outage bursts in immutable object storage with deterministic point-in-time replay.',
        latencyBudget: '4ms circuit-open diversion overhead; throttled causal replay prevents recovery thundering herds.',
        scalingMechanics:
          'Infinite durable S3 Parquet retention paired with Temporal token-bucket replay workflows drained in strict partition offset order.',
        referenceStack: [
          'S3 Immutable Parquet Vault',
          'Temporal Replay Workflow',
          'Dead-Letter Indexer',
          'PagerDuty Alerting',
        ],
        wirePayload: {
          dlq_record_id: 'dlq_7710a9e2',
          reason_code: 'DOWNSTREAM_POOL_EXHAUSTED_503',
          original_offset: 19844210,
          retry_attempt: 1,
          replay_policy: 'CAUSAL_ORDERED_THROTTLED',
          vaulted_at: '2026-12-09T13:20:04.132Z',
        },
      },
    ],
    edges: [
      {
        id: 'e1-1',
        from: 'legacy-cdc',
        to: 'schema-normalizer',
        fromPort: 'right',
        toPort: 'left',
        kind: 'primary',
        label: 'WAL Stream',
      },
      {
        id: 'e1-2',
        from: 'schema-normalizer',
        to: 'idempotent-bus',
        fromPort: 'right',
        toPort: 'left',
        kind: 'primary',
        label: 'Canonical Protobuf',
      },
      {
        id: 'e1-3',
        from: 'idempotent-bus',
        to: 'cloud-core',
        fromPort: 'right',
        toPort: 'left',
        kind: 'primary',
        label: 'Ordered Upsert',
        chaosLabel: '503 Breaker Open',
      },
      {
        id: 'e1-4',
        from: 'idempotent-bus',
        to: 'dlq-replay',
        fromPort: 'bottom',
        toPort: 'top',
        kind: 'failover',
        label: 'DLQ Guard',
        chaosLabel: 'Failover Buffer Active',
      },
      {
        id: 'e1-5',
        from: 'dlq-replay',
        to: 'cloud-core',
        fromPort: 'right',
        toPort: 'bottom',
        kind: 'replay',
        label: 'Causal Replay',
        chaosLabel: 'Throttled Replay Queue',
      },
    ],
    chaos: {
      scenarioTitle: 'Downstream Cloud Core Connection Pool Exhaustion (503)',
      impactedNodeId: 'cloud-core',
      impactedBadge: 'POOL EXHAUSTED 503',
      degradedEdgeIds: ['e1-3'],
      activatedEdgeIds: ['e1-4', 'e1-5'],
      faultPayload: {
        fault_code: 'PG_POOL_EXHAUSTED_503',
        active_connections: 100,
        max_connections: 100,
        circuit_breaker: 'OPEN',
        diverted_to: 'dlq-replay',
        dropped_events: 0,
      },
      recoveryGuarantee: '0 Dropped Events · Strict Causal Order · RPO 0s',
      steps: [
        {
          timestamp: 'T+0ms',
          phase: 'FAULT',
          message:
            'Downstream Unified Cloud Core writer pool saturated (100/100 connections, HTTP 503 Service Unavailable).',
        },
        {
          timestamp: 'T+8ms',
          phase: 'BREAKER',
          message:
            'Idempotent Event Bus trips circuit breaker to OPEN after 3 consecutive write timeouts, isolating legacy ERP.',
        },
        {
          timestamp: 'T+14ms',
          phase: 'REROUTE',
          message:
            'Incoming CDC envelopes automatically diverted to Dead-Letter & Replay Vault with Kafka offset checkpointing.',
        },
        {
          timestamp: 'T+120ms',
          phase: 'VERIFY',
          message:
            '1,420 in-flight ERP invoices durably sealed in encrypted S3 WAL segments; legacy ERP reads remain unaffected.',
        },
        {
          timestamp: 'T+1,400ms',
          phase: 'HEALED',
          message:
            'Cloud Core standby promoted; Replay Vault drains backlog in causal order at 4,200 msg/s. RPO = 0s verified.',
        },
      ],
    },
    slaCards: [
      {
        label: 'p99 Sync Latency',
        value: '38ms',
        detail: 'WAL capture through cloud commit',
        guarantee: 'SLA < 50ms',
      },
      {
        label: 'Peak Throughput',
        value: '8,400/s',
        detail: 'Partitioned tenant & invoice streams',
        guarantee: 'Burst Ready',
      },
      {
        label: 'Recovery Time (RTO)',
        value: '< 4.2s',
        detail: 'Automated DLQ offset replay',
        guarantee: 'RPO 0 Seconds',
      },
      {
        label: 'Typical Build Timeline',
        value: '4 Weeks',
        detail: 'Shadow-run validated before cutover',
        guarantee: 'Zero Downtime',
      },
    ],
    comparisonRows: [
      {
        dimension: 'Failure Blast Radius',
        legacy: 'Nightly batch failure stalls morning invoicing and corrupts partial SQL imports.',
        infinira: 'Circuit breaker isolates downstream outages into an ordered DLQ with zero ERP lock impact.',
      },
      {
        dimension: 'Data Consistency & Loss',
        legacy: 'Polling cron jobs miss intermediate row updates and risk silent duplicate records.',
        infinira: 'Log-based CDC + deterministic idempotency keys deliver 99.999% durability and RPO 0s.',
      },
      {
        dimension: 'Latency & Scaling',
        legacy: '15-minute to 24-hour sync lag blocks real-time customer portals and APIs.',
        infinira: '38ms p99 continuous replication scales horizontally across tenant partitions.',
      },
      {
        dimension: 'Deployment & Cutover',
        legacy: 'Weekend maintenance freezes and risky big-bang database migrations.',
        infinira: 'Parallel shadow-run verification allows instant traffic flip in 4 weeks.',
      },
      {
        dimension: 'Observability & Audit',
        legacy: 'Opaque stored procedures with scattered CSV error logs.',
        infinira: 'End-to-end OpenTelemetry trace IDs linking every source LSN to cloud commit.',
      },
      {
        dimension: 'Schema Evolution',
        legacy: 'Upstream ERP column change crashes downstream ETL pipelines unexpectedly.',
        infinira: 'Buf/Zod schema registry blocks breaking drift and routes anomalies for safe replay.',
      },
    ],
  },
  {
    id: 'payment-ledger',
    code: 'BP-02',
    title: 'High-Throughput Multi-Rail Payment & Settlement Ledger',
    shortTitle: 'Multi-Rail Payment Ledger',
    category: 'FinTech & Core Banking',
    thesis:
      'Processes concurrent multi-rail payouts and instant settlements with serializable double-entry invariants, cryptographic idempotency, and inline ML fraud scoring.',
    heroBenchmarks: [
      { label: 'Throughput', value: '12,500 TPS' },
      { label: 'p99 Latency', value: '18ms' },
      { label: 'RPO', value: '0 Seconds' },
    ],
    nodes: [
      {
        id: 'api-edge-gateway',
        stepNumber: 1,
        name: 'API Edge Gateway',
        shortLabel: 'API Edge Gateway',
        layer: 'Perimeter',
        latencyTag: '2.4ms p99',
        x: 32,
        y: 74,
        role: 'Enforces mTLS client certificates, HMAC-SHA256 payload signature validation, and per-merchant token-bucket rate limits at the global edge.',
        latencyBudget: '2.4ms p99 edge termination, signature verification, and header normalization.',
        scalingMechanics:
          'Anycast BGP edge pops running Envoy WASM filters scaling horizontally past 100,000 concurrent TLS sessions.',
        referenceStack: [
          'Envoy Proxy',
          'AWS Global Accelerator',
          'HMAC-SHA256 Verifier',
          'Go Edge Auth',
        ],
        wirePayload: {
          request_id: 'req_pay_8192bc01',
          merchant_id: 'merch_apex_global',
          auth_method: 'mTLS+HMAC_SHA256',
          edge_pop: 'LHR-02',
          tls_latency_ms: 1.9,
          received_at: '2026-12-09T13:21:10.002Z',
        },
      },
      {
        id: 'idempotency-guard',
        stepNumber: 2,
        name: 'Distributed Lock & Idempotency Guard',
        shortLabel: 'Idempotency Guard',
        layer: 'Consistency',
        latencyTag: '3.1ms p99',
        x: 266,
        y: 74,
        role: 'Eliminates double-debits under flaky networks or aggressive client retries by atomically locking (merchant_id, idempotency_key) pairs with SHA-256 payload digests.',
        latencyBudget: '3.1ms p99 atomic distributed lease acquisition across regional quorum.',
        scalingMechanics:
          'Consistent-hashed Redis Enterprise shards paired with etcd Raft lease fencing to prevent split-brain lock grants.',
        referenceStack: [
          'Redis Enterprise (Lua Locks)',
          'etcd Quorum Lease',
          'SHA-256 Payload Digest',
        ],
        wirePayload: {
          idempotency_key: 'payout_20261209_99182',
          payload_sha256: 'e3b0c44298fc1c149afbf4c8996fb924',
          lock_status: 'ACQUIRED_NEW',
          ttl_ms: 86400000,
          guard_latency_ms: 2.8,
        },
      },
      {
        id: 'immutable-ledger',
        stepNumber: 3,
        name: 'Double-Entry Immutable Ledger',
        shortLabel: 'Immutable Ledger',
        layer: 'Core State',
        latencyTag: '6.5ms p99',
        x: 500,
        y: 74,
        role: 'Enforces strict SUM(debits) == SUM(credits) accounting invariants using append-only cryptographic hash chains and batch-pipelined account partitions.',
        latencyBudget: '6.5ms p99 durable 3/5 Raft quorum commit.',
        scalingMechanics:
          'Achieves 12,500+ TPS via deterministic single-writer memory-mapped WAL batching without row-level lock contention.',
        referenceStack: [
          'TigerBeetle / CockroachDB',
          'Raft Consensus',
          'SHA-256 Journal Chaining',
        ],
        wirePayload: {
          journal_id: 'jrn_0009918274',
          debit_account: 'acct_merch_treasury_usd',
          credit_account: 'acct_clearing_suspense_usd',
          amount_minor: 1250000,
          currency: 'USD',
          ledger_invariant: 'BALANCED_VERIFIED',
          commit_ms: 6.1,
        },
      },
      {
        id: 'fraud-sidecar',
        stepNumber: 4,
        name: 'Real-Time Fraud Sidecar',
        shortLabel: 'Fraud Sidecar',
        layer: 'Risk & Compliance',
        latencyTag: '3.8ms p99',
        x: 383,
        y: 248,
        role: 'Evaluates velocity anomalies, sanctions/PEP lists, and beneficiary graph risk within a strict 4ms budget before funds settle out of internal suspense.',
        latencyBudget: '3.8ms p99 quantized ONNX risk scoring + in-memory Bloom sanctions check.',
        scalingMechanics:
          'Co-located Rust inference sidecars reading from ScyllaDB low-latency feature stores; fails safe to manual hold on model timeout.',
        referenceStack: [
          'Rust ONNX Runtime',
          'ScyllaDB Feature Store',
          'OFAC Bloom Index',
          'gRPC Bidirectional Stream',
        ],
        wirePayload: {
          screening_id: 'frd_77210bc',
          journal_id: 'jrn_0009918274',
          risk_score: 0.041,
          velocity_1h_count: 3,
          sanctions_hit: false,
          decision: 'APPROVE',
          eval_ms: 3.4,
        },
      },
      {
        id: 'clearing-engine',
        stepNumber: 5,
        name: 'Multi-Rail Clearing Engine',
        shortLabel: 'Clearing Engine',
        layer: 'Settlement',
        latencyTag: '2.2ms p99',
        x: 746,
        y: 74,
        role: 'Translates canonical ledger transfers into ISO 20022, FedNow, SEPA Instant, Visa Direct, and mobile-money instructions with automated smart-rail failover.',
        latencyBudget: '2.2ms p99 outbound dispatch prep (18ms cumulative internal pipeline).',
        scalingMechanics:
          'Stateless Go clearing adapters with per-rail health circuit breakers, HSM signing, and Temporal saga reconciliation.',
        referenceStack: [
          'Go Settlement Workers',
          'ISO 20022 XML/JSON Engine',
          'Temporal Saga Orchestrator',
          'HSM Signing',
        ],
        wirePayload: {
          settlement_id: 'stl_iso_551209',
          primary_rail: 'FEDNOW_INSTANT',
          fallback_rail: 'ACH_SAME_DAY',
          iso20022_msg_type: 'pacs.008.001.08',
          status: 'DISPATCHED',
          dispatched_at: '2026-12-09T13:21:10.020Z',
        },
      },
    ],
    edges: [
      {
        id: 'e2-1',
        from: 'api-edge-gateway',
        to: 'idempotency-guard',
        fromPort: 'right',
        toPort: 'left',
        kind: 'primary',
        label: 'mTLS Verified',
      },
      {
        id: 'e2-2',
        from: 'idempotency-guard',
        to: 'immutable-ledger',
        fromPort: 'right',
        toPort: 'left',
        kind: 'primary',
        label: 'Atomic Debit/Credit',
      },
      {
        id: 'e2-3',
        from: 'idempotency-guard',
        to: 'fraud-sidecar',
        fromPort: 'bottom',
        toPort: 'left',
        kind: 'sidecar',
        label: 'Inline Risk Tap',
        chaosLabel: '3x Spike Risk Check',
      },
      {
        id: 'e2-4',
        from: 'fraud-sidecar',
        to: 'immutable-ledger',
        fromPort: 'right',
        toPort: 'bottom',
        kind: 'sidecar',
        label: 'Clearance Signal',
        chaosLabel: 'Hold & Failover Safe',
      },
      {
        id: 'e2-5',
        from: 'immutable-ledger',
        to: 'clearing-engine',
        fromPort: 'right',
        toPort: 'left',
        kind: 'primary',
        label: 'ISO 20022 Dispatch',
        chaosLabel: 'Rail-A 504 -> Rail-B',
      },
    ],
    chaos: {
      scenarioTitle: 'Primary Clearing Rail 504 Timeout & 3x Payroll Burst Spike',
      impactedNodeId: 'clearing-engine',
      impactedBadge: 'RAIL-A 504 + 3X SPIKE',
      degradedEdgeIds: ['e2-5'],
      activatedEdgeIds: ['e2-3', 'e2-4'],
      faultPayload: {
        fault_code: 'CLEARING_RAIL_504_TIMEOUT',
        burst_load_tps: 34000,
        primary_rail_state: 'CIRCUIT_OPEN',
        failover_rail: 'SECONDARY_INSTANT_RAIL',
        duplicate_charges: 0,
        ledger_imbalance: 0,
      },
      recoveryGuarantee: '0 Duplicate Charges · 0 Unbalanced Journals · RPO 0s',
      steps: [
        {
          timestamp: 'T+0ms',
          phase: 'FAULT',
          message:
            'Primary ACH/Instant Clearing Rail returns 504 Gateway Timeout during 3x payroll burst (34,000 req/s).',
        },
        {
          timestamp: 'T+3ms',
          phase: 'BREAKER',
          message:
            'Distributed Lock Guard absorbs aggressive mobile/API retries via idempotency_key lease—zero duplicate debits.',
        },
        {
          timestamp: 'T+7ms',
          phase: 'REROUTE',
          message:
            'Double-Entry Ledger preserves balanced suspense entries while Fraud Sidecar throttles high-risk velocity bursts.',
        },
        {
          timestamp: 'T+22ms',
          phase: 'VERIFY',
          message:
            'Multi-Rail Clearing Engine trips Rail-A breaker and reroutes eligible instructions to Secondary Instant Rail.',
        },
        {
          timestamp: 'T+650ms',
          phase: 'HEALED',
          message:
            '3-AZ Raft quorum confirms 0 unbalanced journal rows and 0 dropped settlements. RPO = 0s verified.',
        },
      ],
    },
    slaCards: [
      {
        label: 'p99 Commit Latency',
        value: '18ms',
        detail: 'Edge auth through double-entry post',
        guarantee: 'SLA < 25ms',
      },
      {
        label: 'Peak Throughput',
        value: '12,500 TPS',
        detail: 'Lock-free partitioned WAL batching',
        guarantee: 'Linear Scale',
      },
      {
        label: 'Recovery Point (RPO)',
        value: '0 Seconds',
        detail: 'Synchronous 3/5 Raft quorum commits',
        guarantee: 'PCI-DSS Ready',
      },
      {
        label: 'Typical Build Timeline',
        value: '6 Weeks',
        detail: 'Dual-ledger shadow reconciliation',
        guarantee: 'Audit Traceable',
      },
    ],
    comparisonRows: [
      {
        dimension: 'Failure Blast Radius',
        legacy: 'Single bank rail outage locks database rows and triggers retry storms across checkout.',
        infinira: 'Per-rail circuit breakers isolate timeouts while suspense ledger stays balanced.',
      },
      {
        dimension: 'Data Consistency & Loss',
        legacy: 'Mutable balance columns suffer race conditions and eventual reconciliation drift.',
        infinira: 'Append-only double-entry hash chain enforces SUM(debits) == SUM(credits) at write time.',
      },
      {
        dimension: 'Latency & Peak Load',
        legacy: 'Relational row locks collapse above 400 TPS during payday or flash sales.',
        infinira: 'Single-writer batch pipelining sustains 12,500 TPS at 18ms p99 latency.',
      },
      {
        dimension: 'Idempotency & Retries',
        legacy: 'Network timeouts leave customers unsure whether funds moved, causing double charges.',
        infinira: 'Cryptographic payload-hash locks guarantee at-most-once settlement per key.',
      },
      {
        dimension: 'Fraud & Compliance',
        legacy: 'Post-settlement batch fraud checks catch theft hours after funds have exited.',
        infinira: '3.8ms inline ONNX & OFAC sidecar blocks suspicious transfers pre-settlement.',
      },
      {
        dimension: 'Time-to-Production',
        legacy: '9–14 month custom core banking rewrites with manual spreadsheet reconciliation.',
        infinira: '6-week production deployment with automated ISO 20022 & webhook reconciliation.',
      },
    ],
  },
  {
    id: 'ai-orchestrator',
    code: 'BP-03',
    title: 'Autonomous AI Operations & Multi-Agent Orchestrator',
    shortTitle: 'Autonomous AI Orchestrator',
    category: 'AI-Native Enterprise Ops',
    thesis:
      'Automates multi-step enterprise workflows (claims triage, billing disputes, procurement) with RBAC-grounded RAG memory, deterministic policy sandboxing, and human escalation.',
    heroBenchmarks: [
      { label: 'Auto-Resolution', value: '94%' },
      { label: 'Auditability', value: '100% Traceable' },
      { label: 'Deployment', value: '5 Weeks' },
    ],
    nodes: [
      {
        id: 'event-router',
        stepNumber: 1,
        name: 'Multi-Channel Event Router',
        shortLabel: 'Event Router',
        layer: 'Ingestion',
        latencyTag: '12ms p99',
        x: 32,
        y: 74,
        role: 'Normalizes inbound emails, Zendesk/ServiceNow tickets, Slack threads, and ERP webhooks into canonical envelopes with deterministic PII redaction.',
        latencyBudget: '12ms p99 intent routing and Presidio PII tokenization.',
        scalingMechanics:
          'Stateless edge ingress workers backed by priority Redis Streams queues separating P1 SLA alerts from bulk back-office runs.',
        referenceStack: [
          'TypeScript Edge Router',
          'Microsoft Presidio PII Masker',
          'Redis Streams',
          'Webhook Signature Guard',
        ],
        wirePayload: {
          task_id: 'tsk_ops_44091a',
          channel: 'ZENDESK_ENTERPRISE',
          priority: 'P1_SLA_15M',
          pii_redacted_fields: ['ssn', 'iban'],
          intent_cluster: 'BILLING_DISPUTE_CREDIT',
          routed_at: '2026-12-09T13:22:01.012Z',
        },
      },
      {
        id: 'vector-context',
        stepNumber: 2,
        name: 'Enterprise Context & Vector Store',
        shortLabel: 'Vector & RAG Store',
        layer: 'Memory & RAG',
        latencyTag: '24ms p99',
        x: 266,
        y: 74,
        role: 'Executes hybrid dense-vector and BM25 lexical retrieval across SOPs, vendor MSAs, and live CRM records strictly filtered by document-level RBAC ACLs.',
        latencyBudget: '24ms p99 hybrid HNSW + metadata pre-filtered retrieval across 10M+ chunks.',
        scalingMechanics:
          'Sharded Qdrant / pgvector read replicas with semantic Redis caching for recurring policy lookups.',
        referenceStack: [
          'Qdrant / pgvector (HNSW)',
          'Enterprise Embedding API',
          'Row-Level ACL Filter',
          'Semantic Cache',
        ],
        wirePayload: {
          retrieval_id: 'rag_9012fe',
          task_id: 'tsk_ops_44091a',
          top_k_chunks: 6,
          acl_scope: 'role:finance_ops_tier2',
          citations: ['SOP-FIN-204#sec3', 'MSA-ACME-2026#clause9'],
          retrieval_ms: 21.6,
        },
      },
      {
        id: 'policy-sandbox',
        stepNumber: 3,
        name: 'Policy & Guardrail Sandbox',
        shortLabel: 'Policy Sandbox',
        layer: 'Governance',
        latencyTag: '6ms p99',
        x: 500,
        y: 74,
        role: 'Validates every proposed agent tool call against deterministic Open Policy Agent (OPA) rules, spend caps, Zod schemas, and citation grounding thresholds.',
        latencyBudget: '6ms p99 deterministic policy evaluation (42ms cumulative pre-execution pipeline).',
        scalingMechanics:
          'In-process OPA/Rego policy engines replicated per worker pod; probabilistic model outputs can never bypass deterministic policy checks.',
        referenceStack: [
          'Open Policy Agent (OPA / Rego)',
          'Zod Strict Tool Schemas',
          'Grounding Verifier',
          'OTel Audit Sink',
        ],
        wirePayload: {
          policy_check_id: 'pol_8821c0',
          proposed_tool: 'erp.issue_credit_memo',
          requested_amount_usd: 420.0,
          max_autonomous_limit_usd: 2500.0,
          grounding_score: 0.97,
          verdict: 'ALLOW_AUTONOMOUS',
        },
      },
      {
        id: 'execution-agents',
        stepNumber: 4,
        name: 'Autonomous Execution Agents',
        shortLabel: 'Execution Agents',
        layer: 'Execution',
        latencyTag: '180ms tool',
        x: 746,
        y: 74,
        role: 'Runs bounded multi-step tool workflows (ERP adjustments, CRM updates, PO verification) inside isolated sandboxes with durable Temporal step checkpointing.',
        latencyBudget: '180ms–650ms per external SaaS/ERP tool call with automatic idempotent retry.',
        scalingMechanics:
          'Temporal durable worker pools resume cleanly across 429 rate limits or container restarts without repeating side-effecting writes.',
        referenceStack: [
          'Temporal Durable Execution',
          'Structured Function Calling',
          'Firecracker Tool Sandbox',
          'Typed Tool SDK',
        ],
        wirePayload: {
          run_id: 'agt_run_33910',
          agent_role: 'BillingReconciliationAgent',
          tool_executed: 'erp.issue_credit_memo',
          execution_status: 'SUCCEEDED',
          confidence: 0.96,
          trace_url: 'otel://traces/agt_run_33910',
        },
      },
      {
        id: 'hitl-queue',
        stepNumber: 5,
        name: 'Human-in-the-Loop Escalation Queue',
        shortLabel: 'HITL Escalation Queue',
        layer: 'Supervision',
        latencyTag: '9ms enqueue',
        x: 500,
        y: 248,
        role: 'Routes low-confidence (<0.88), high-value, or policy-blocked tasks as 1-click Approve/Reject briefs with cited source documents and exact diff previews.',
        latencyBudget: '9ms p99 escalation enqueue with real-time WebSocket push to supervisor queue.',
        scalingMechanics:
          'Skill-group routed queues with automated 10-minute SLA timer escalation and cryptographic approver audit signatures.',
        referenceStack: [
          'Supervisor Decision Console',
          'Temporal Signal/Approval API',
          'Slack Interactive Actions',
          'Immutable Audit Log',
        ],
        wirePayload: {
          escalation_id: 'hitl_66104d',
          trigger_reason: 'SPEND_CEILING_EXCEEDED',
          proposed_action: 'erp.issue_credit_memo(14500.00)',
          assigned_team: 'VP_FINANCE_APPROVERS',
          sla_deadline: '2026-12-09T13:37:01.000Z',
          status: 'AWAITING_HUMAN_SIGNATURE',
        },
      },
    ],
    edges: [
      {
        id: 'e3-1',
        from: 'event-router',
        to: 'vector-context',
        fromPort: 'right',
        toPort: 'left',
        kind: 'primary',
        label: 'PII-Safe Envelope',
      },
      {
        id: 'e3-2',
        from: 'vector-context',
        to: 'policy-sandbox',
        fromPort: 'right',
        toPort: 'left',
        kind: 'primary',
        label: 'RBAC Citations',
      },
      {
        id: 'e3-3',
        from: 'policy-sandbox',
        to: 'execution-agents',
        fromPort: 'right',
        toPort: 'left',
        kind: 'primary',
        label: 'Approved Tool Call',
        chaosLabel: 'Policy Denied + 429',
      },
      {
        id: 'e3-4',
        from: 'policy-sandbox',
        to: 'hitl-queue',
        fromPort: 'bottom',
        toPort: 'top',
        kind: 'failover',
        label: 'Guardrail Escalation',
        chaosLabel: 'Quarantined -> HITL',
      },
      {
        id: 'e3-5',
        from: 'execution-agents',
        to: 'hitl-queue',
        fromPort: 'bottom',
        toPort: 'right',
        kind: 'sidecar',
        label: 'Low-Conf Fallback',
        chaosLabel: 'Standby Summary Handoff',
      },
    ],
    chaos: {
      scenarioTitle: 'Upstream Model 429 Rate-Limit & Unauthorized $14.5k Refund Attempt',
      impactedNodeId: 'execution-agents',
      impactedBadge: 'POLICY DENY + 429',
      degradedEdgeIds: ['e3-3'],
      activatedEdgeIds: ['e3-4', 'e3-5'],
      faultPayload: {
        fault_code: 'OPA_SPEND_CEILING_DENIED',
        proposed_refund_usd: 14500.0,
        policy_limit_usd: 2500.0,
        upstream_model_status: 429,
        sandbox_verdict: 'BLOCKED_PRE_EXECUTION',
        unauthorized_mutations: 0,
      },
      recoveryGuarantee: '0 Unauthorized Mutations · 100% Audit Trace · SLA Held',
      steps: [
        {
          timestamp: 'T+0ms',
          phase: 'FAULT',
          message:
            'Agent proposed $14,500 ERP credit memo exceeding $2,500 autonomous ceiling while primary LLM returned 429.',
        },
        {
          timestamp: 'T+11ms',
          phase: 'BREAKER',
          message:
            'Policy & Guardrail Sandbox OPA rule denies write-tool execution before any external ERP API call fires.',
        },
        {
          timestamp: 'T+19ms',
          phase: 'REROUTE',
          message:
            'Sandbox switches draft synthesis to warm regional standby model and seals evidence citations.',
        },
        {
          timestamp: 'T+38ms',
          phase: 'VERIFY',
          message:
            'Complete RAG citations, diff preview, and confidence trace pushed to Human-in-the-Loop Escalation Queue.',
        },
        {
          timestamp: 'T+410ms',
          phase: 'HEALED',
          message:
            'Cryptographic audit log sealed; 0 unauthorized ERP mutations executed and 15-minute SLA preserved.',
        },
      ],
    },
    slaCards: [
      {
        label: 'Auto-Resolution Rate',
        value: '94.0%',
        detail: 'End-to-end verified without human touch',
        guarantee: 'Eval Benchmarked',
      },
      {
        label: 'Policy Guard Latency',
        value: '42ms',
        detail: 'PII mask + RAG + OPA check pipeline',
        guarantee: 'Zero Bypass',
      },
      {
        label: 'Audit Traceability',
        value: '100%',
        detail: 'Immutable prompt, citation & tool trace',
        guarantee: 'SOC2 / ISO Ready',
      },
      {
        label: 'Typical Build Timeline',
        value: '5 Weeks',
        detail: 'Shadow-eval calibrated on past tickets',
        guarantee: 'Bounded ROI',
      },
    ],
    comparisonRows: [
      {
        dimension: 'Failure Blast Radius',
        legacy: 'Manual backlogs spike during surges; unguarded AI bots hallucinate costly refunds.',
        infinira: 'OPA Policy Sandbox blocks out-of-policy writes deterministically before execution.',
      },
      {
        dimension: 'Data Privacy & RBAC',
        legacy: 'Sensitive customer PII pasted into ad-hoc prompts with no access boundaries.',
        infinira: 'Ingress PII tokenization + document-level vector ACL enforcement per user role.',
      },
      {
        dimension: 'Throughput & SLA',
        legacy: '6–48 hour manual queue delays across disconnected email, Slack, and ERP tabs.',
        infinira: '94% autonomous resolution within seconds; complex 6% routed with pre-built briefs.',
      },
      {
        dimension: 'Model Vendor Resilience',
        legacy: 'Single-model API rate limit or outage halts operations completely.',
        infinira: 'Temporal durable workflows + regional standby fallback resume seamlessly.',
      },
      {
        dimension: 'Observability & Audit',
        legacy: 'Impossible to prove why an agent or manual rep approved an exception.',
        infinira: '100% immutable trace linking source policy clauses to exact tool payloads.',
      },
      {
        dimension: 'Time-to-Production',
        legacy: '6+ months of brittle prompt tweaking that fails enterprise security review.',
        infinira: '5-week rollout gated by golden-dataset evaluation and HITL safety thresholds.',
      },
    ],
  },
  {
    id: 'inventory-mesh',
    code: 'BP-04',
    title: 'Multi-Branch Real-Time Inventory & Supply Chain Mesh',
    shortTitle: 'Real-Time Inventory Mesh',
    category: 'Retail & Supply Chain',
    thesis:
      'Unifies retail POS checkouts, regional warehouses, and online stores into an offline-resilient CRDT inventory mesh that eliminates overselling and automates supplier restocking.',
    heroBenchmarks: [
      { label: 'Sync Lag', value: '<150ms' },
      { label: 'Offline Resilience', value: 'Full Local Queue' },
      { label: 'Stockout Drop', value: '-61%' },
    ],
    nodes: [
      {
        id: 'edge-pos-sync',
        stepNumber: 1,
        name: 'Edge POS / Warehouse Sync',
        shortLabel: 'Edge POS Sync',
        layer: 'Edge Capture',
        latencyTag: '4ms local',
        x: 32,
        y: 74,
        role: 'Runs directly on retail POS terminals and warehouse RF gateways, journaling barcode scans and sales locally so physical checkouts never stall during WAN outages.',
        latencyBudget: '4ms local NVMe SQLite commit; <150ms global WAN delta propagation when connected.',
        scalingMechanics:
          'Lightweight Rust edge daemon supporting 500+ store & depot leafnodes syncing compressed delta frames over NATS JetStream.',
        referenceStack: [
          'Rust Edge Daemon',
          'SQLite WAL Local Journal',
          'NATS JetStream Leafnode',
          'Barcode / RFID Listener',
        ],
        wirePayload: {
          branch_id: 'br_lon_west_14',
          sku: 'SKU-99204-BLK',
          delta_qty: -2,
          hlc_timestamp: '1733750520104:0001:br14',
          network_state: 'ONLINE_SYNCED',
          local_commit_ms: 3.2,
        },
      },
      {
        id: 'crdt-merger',
        stepNumber: 2,
        name: 'Conflict-Free State Merger',
        shortLabel: 'CRDT State Merger',
        layer: 'Convergence',
        latencyTag: '18ms p99',
        x: 266,
        y: 74,
        role: 'Merges concurrent multi-branch stock mutations and offline-reconnected queues mathematically using Hybrid Logical Clocks (HLC) and PN-Counter CRDTs.',
        latencyBudget: '18ms p99 deterministic delta merge and regional fan-out.',
        scalingMechanics:
          'Partitioned by SKU family across stateless regional cluster nodes; eliminates destructive last-write-wins inventory overwrites.',
        referenceStack: [
          'Rust / Elixir CRDT Engine',
          'Hybrid Logical Clocks (HLC)',
          'NATS JetStream Core',
          'Protobuf Delta Frames',
        ],
        wirePayload: {
          merge_batch_id: 'mrg_55019ab',
          sku: 'SKU-99204-BLK',
          merged_branches: ['br_lon_west_14', 'ecom_eu_store'],
          net_delta: -5,
          conflict_detected: true,
          resolution_strategy: 'PN_COUNTER_ADDITIVE',
          merge_ms: 14.7,
        },
      },
      {
        id: 'stock-ledger',
        stepNumber: 3,
        name: 'Unified Stock Ledger',
        shortLabel: 'Unified Stock Ledger',
        layer: 'Core State',
        latencyTag: '28ms p99',
        x: 500,
        y: 74,
        role: 'Maintains the authoritative view of on-hand, reserved, in-transit, and safety-buffered stock across all warehouses, branches, and online storefronts.',
        latencyBudget: '28ms p99 atomic reservation check (<150ms total cross-branch propagation).',
        scalingMechanics:
          'Partitioned PostgreSQL core paired with regional Redis edge availability caches for high-concurrency e-commerce checkouts.',
        referenceStack: [
          'PostgreSQL 17 Partitioned',
          'Redis Edge Availability Cache',
          'GraphQL / REST Stock API',
        ],
        wirePayload: {
          sku: 'SKU-99204-BLK',
          warehouse_id: 'wh_central_01',
          on_hand: 142,
          reserved: 19,
          available_to_promise: 123,
          updated_at: '2026-12-09T13:23:05.118Z',
        },
      },
      {
        id: 'restock-engine',
        stepNumber: 4,
        name: 'Predictive Restock Engine',
        shortLabel: 'Predictive Restock',
        layer: 'Intelligence',
        latencyTag: '45ms p99',
        x: 746,
        y: 74,
        role: 'Computes dynamic reorder points from live sell-through velocity, supplier lead-time variance, and seasonality to prevent stockouts before thresholds breach.',
        latencyBudget: '45ms p99 streaming threshold evaluation on every merged stock delta.',
        scalingMechanics:
          'ClickHouse real-time velocity materialized views feeding LightGBM demand models across 250k+ SKU-location pairs.',
        referenceStack: [
          'Python LightGBM Forecaster',
          'ClickHouse Velocity Stream',
          'Dynamic Safety-Stock Engine',
        ],
        wirePayload: {
          forecast_id: 'rst_88201',
          sku: 'SKU-99204-BLK',
          current_atp: 123,
          projected_days_of_supply: 3.4,
          reorder_point_units: 140,
          recommended_po_qty: 500,
          trigger: 'AUTO_REPLENISH',
        },
      },
      {
        id: 'edi-dispatcher',
        stepNumber: 5,
        name: 'Supplier EDI/API Auto-Dispatcher',
        shortLabel: 'Supplier EDI Dispatch',
        layer: 'External Egress',
        latencyTag: '60ms dispatch',
        x: 746,
        y: 248,
        role: 'Assembles and transmits signed Purchase Orders via EDI X12 (850), AS2, or vendor REST APIs and tracks ASN shipment confirmations back into in-transit stock.',
        latencyBudget: '60ms PO generation and durable saga enqueue; async vendor SLA monitoring.',
        scalingMechanics:
          'Temporal PO orchestration sagas automatically switch to secondary approved vendors if primary supplier confirmation SLA lapses.',
        referenceStack: [
          'EDI X12 / AS2 Gateway',
          'Temporal PO Saga',
          'Supplier Webhook Adapter',
          'Signed PDF PO Archiver',
        ],
        wirePayload: {
          po_number: 'PO-2026-77410',
          supplier_id: 'sup_nordic_textiles',
          transport: 'EDI_X12_850_AS2',
          sku: 'SKU-99204-BLK',
          ordered_qty: 500,
          status: 'ACKNOWLEDGED_BY_SUPPLIER',
        },
      },
    ],
    edges: [
      {
        id: 'e4-1',
        from: 'edge-pos-sync',
        to: 'crdt-merger',
        fromPort: 'right',
        toPort: 'left',
        kind: 'primary',
        label: 'CRDT Delta Stream',
        chaosLabel: 'WAN Cut -> Local Queue',
      },
      {
        id: 'e4-2',
        from: 'crdt-merger',
        to: 'stock-ledger',
        fromPort: 'right',
        toPort: 'left',
        kind: 'primary',
        label: 'Converged Stock',
      },
      {
        id: 'e4-3',
        from: 'stock-ledger',
        to: 'restock-engine',
        fromPort: 'right',
        toPort: 'left',
        kind: 'primary',
        label: 'Velocity Telemetry',
      },
      {
        id: 'e4-4',
        from: 'restock-engine',
        to: 'edi-dispatcher',
        fromPort: 'bottom',
        toPort: 'top',
        kind: 'primary',
        label: 'Auto-PO Trigger',
      },
      {
        id: 'e4-5',
        from: 'edge-pos-sync',
        to: 'stock-ledger',
        fromPort: 'bottom',
        toPort: 'bottom',
        kind: 'failover',
        label: 'Safety Buffer Guard',
        chaosLabel: 'Burst Delta Reconcile',
      },
    ],
    chaos: {
      scenarioTitle: 'Flagship Branch WAN Fiber Cut & Concurrent E-Commerce Checkout',
      impactedNodeId: 'edge-pos-sync',
      impactedBadge: 'WAN OFFLINE: LOCAL QUEUE',
      degradedEdgeIds: ['e4-1'],
      activatedEdgeIds: ['e4-5', 'e4-2'],
      faultPayload: {
        fault_code: 'BRANCH_WAN_OFFLINE_18M',
        branch_id: 'br_lon_west_14',
        local_queued_checkouts: 312,
        sqlite_wal_status: 'HEALTHY_ENCRYPTED',
        crdt_conflicts_resolved: 14,
        oversold_units: 0,
      },
      recoveryGuarantee: '100% Checkout Uptime · 0 Oversold Units · -61% Stockouts',
      steps: [
        {
          timestamp: 'T+0ms',
          phase: 'FAULT',
          message:
            'Fiber link severed at Flagship Branch #14; WAN offline for 18 minutes while 312 in-store POS checkouts occur.',
        },
        {
          timestamp: 'T+2ms',
          phase: 'BREAKER',
          message:
            'Edge POS Sync commits CRDT PN-Counter delta mutations to local encrypted NVMe SQLite journal—zero register downtime.',
        },
        {
          timestamp: 'T+9ms',
          phase: 'REROUTE',
          message:
            'Unified Stock Ledger engages velocity-based safety reserve on online storefronts for branch-shared SKUs.',
        },
        {
          timestamp: 'T+1,080ms',
          phase: 'VERIFY',
          message:
            'WAN restored; Edge POS Sync flushes 312 compressed CRDT delta vectors to Conflict-Free State Merger in 140ms.',
        },
        {
          timestamp: 'T+1,240ms',
          phase: 'HEALED',
          message:
            'Concurrent online and in-store decrements converge mathematically with 0 negative inventory corruption.',
        },
      ],
    },
    slaCards: [
      {
        label: 'Global Sync Lag',
        value: '< 150ms',
        detail: 'Cross-branch delta propagation p99',
        guarantee: 'CRDT Converged',
      },
      {
        label: 'Offline Continuity',
        value: '100% Local',
        detail: 'Full POS checkout queue without WAN',
        guarantee: 'Zero Stalls',
      },
      {
        label: 'Stockout Reduction',
        value: '-61%',
        detail: 'Predictive velocity safety-stock triggers',
        guarantee: 'Auto-EDI POs',
      },
      {
        label: 'Typical Build Timeline',
        value: '4 Weeks',
        detail: 'Zero-disruption branch-by-branch rollout',
        guarantee: 'Hardware Agnostic',
      },
    ],
    comparisonRows: [
      {
        dimension: 'Failure Blast Radius',
        legacy: 'Store internet drop freezes POS registers and forces manual pen-and-paper tallying.',
        infinira: 'Local NVMe CRDT journal keeps all checkouts running at 4ms and syncs on reconnect.',
      },
      {
        dimension: 'Concurrency & Overselling',
        legacy: 'Last-write-wins nightly CSV uploads overwrite online orders, causing oversells.',
        infinira: 'HLC + PN-Counter CRDT merges preserve every store and web sale deterministically.',
      },
      {
        dimension: 'Sync Lag & Visibility',
        legacy: 'Hourly or overnight ERP inventory sync creates phantom stock across channels.',
        infinira: 'Sub-150ms global delta mesh exposes real Available-to-Promise stock everywhere.',
      },
      {
        dimension: 'Replenishment Speed',
        legacy: 'Spreadsheet reorder guessing leads to emergency air-freight or empty shelves.',
        infinira: 'Predictive LightGBM velocity triggers cut stockouts by 61% via automated EDI POs.',
      },
      {
        dimension: 'Observability & Audit',
        legacy: 'Unexplained shrinkage with no causal trail between POS, warehouse, and web.',
        infinira: 'Every unit movement carries an HLC timestamp and signed branch origin ID.',
      },
      {
        dimension: 'Time-to-Production',
        legacy: '6–12 month ERP monolith upgrades requiring multi-store downtime.',
        infinira: '4-week non-invasive edge daemon rollout layered cleanly over existing POS hardware.',
      },
    ],
  },
];

export const BLUEPRINT_MAP: Record<BlueprintDefinition['id'], BlueprintDefinition> = {
  'erp-sync': BLUEPRINTS[0],
  'payment-ledger': BLUEPRINTS[1],
  'ai-orchestrator': BLUEPRINTS[2],
  'inventory-mesh': BLUEPRINTS[3],
};

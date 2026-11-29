import { Category, Post, Tag, User, Comment } from '../types/api';

export const INITIAL_USERS: User[] = [
  {
    id: 1,
    username: 'elena_v',
    email: 'elena.vasquez@stackwire.dev',
    first_name: 'Elena',
    last_name: 'Vasquez',
    avatar: '/src/assets/images/author_elena_portrait_1794005178180.jpg',
    bio: 'Principal Systems Architect & Distributed Systems Researcher. Previously infrastructure lead at CoreScale and contributor to asynchronous runtime engines.',
    role: 'author',
    joined_date: 'Mar 15, 2024',
    created_date: 'Mar 15, 2024',
    social_links: {
      github: 'https://github.com',
      twitter: 'https://twitter.com',
      linkedin: 'https://linkedin.com',
      website: 'https://elenavasquez.engineering'
    }
  },
  {
    id: 2,
    username: 'marcus_chen',
    email: 'marcus.chen@stackwire.dev',
    first_name: 'Marcus',
    last_name: 'Chen',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    bio: 'Database Internals Specialist and performance tuning consultant. Author of "The Practical Postgres Query Planner" guide.',
    role: 'author',
    joined_date: 'May 20, 2024',
    created_date: 'May 20, 2024',
    social_links: {
      github: 'https://github.com',
      twitter: 'https://twitter.com'
    }
  },
  {
    id: 3,
    username: 'sophia_lindqvist',
    email: 'sophia.l@stackwire.dev',
    first_name: 'Sophia',
    last_name: 'Lindqvist',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    bio: 'Staff Compiler Engineer focused on LLVM backends, codegen verification, and deterministic execution environments.',
    role: 'author',
    joined_date: 'Jul 1, 2024',
    created_date: 'Jul 1, 2024',
    social_links: {
      github: 'https://github.com',
      linkedin: 'https://linkedin.com'
    }
  },
  {
    id: 4,
    username: 'demo_developer',
    email: 'dev@example.com',
    first_name: 'Aria',
    last_name: 'Dev',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
    bio: 'Full-stack software engineer working with Django REST framework and React.',
    role: 'reader',
    joined_date: 'Jan 10, 2025',
    created_date: 'Jan 10, 2025'
  }
];

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 1,
    name: 'Systems Architecture',
    slug: 'systems-architecture',
    description: 'Distributed consensus, fault tolerance, network topology, and high-throughput low-latency pipelines.',
    post_count: 4
  },
  {
    id: 2,
    name: 'Backend Engineering',
    slug: 'backend-engineering',
    description: 'High-concurrency servers, Django DRF optimizations, asynchronous runtimes, and memory safety.',
    post_count: 5
  },
  {
    id: 3,
    name: 'Database Internals',
    slug: 'database-internals',
    description: 'LSM trees, B-Trees, transaction isolation, write-ahead logging, and query planner forensics.',
    post_count: 4
  },
  {
    id: 4,
    name: 'AI Hardware & Kernels',
    slug: 'ai-hardware-kernels',
    description: 'Silicon accelerator architectures, CUDA kernels, memory bandwidth limits, and tensor compiler passes.',
    post_count: 3
  },
  {
    id: 5,
    name: 'DevOps & SRE',
    slug: 'devops-sre',
    description: 'eBPF observability, Linux kernel tuning, container runtimes, and zero-downtime progressive rollouts.',
    post_count: 2
  }
];

export const INITIAL_TAGS: Tag[] = [
  { id: 1, name: 'Distributed Systems', slug: 'distributed-systems' },
  { id: 2, name: 'Django & DRF', slug: 'django-drf' },
  { id: 3, name: 'PostgreSQL', slug: 'postgresql' },
  { id: 4, name: 'Rust', slug: 'rust' },
  { id: 5, name: 'Linux Kernel', slug: 'linux-kernel' },
  { id: 6, name: 'LLVM', slug: 'llvm' },
  { id: 7, name: 'eBPF', slug: 'ebpf' },
  { id: 8, name: 'Hardware Acceleration', slug: 'hardware-acceleration' }
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 1,
    title: 'Deconstructing Distributed Consensus: Raft vs. Multi-Paxos in Edge Infrastructure',
    slug: 'deconstructing-distributed-consensus-raft-vs-multi-paxos',
    excerpt: 'An architectural deep dive into quorum leasing, log compaction overhead, and split-brain guarantees across geodistributed data centers.',
    featured_image: '/src/assets/images/hero_tech_architecture_1794005176181.jpg',
    category: INITIAL_CATEGORIES[0],
    tags: [INITIAL_TAGS[0], INITIAL_TAGS[3], INITIAL_TAGS[4]],
    author: INITIAL_USERS[0],
    created_at: '2026-10-28T09:30:00Z',
    updated_at: '2026-10-29T14:20:00Z',
    reading_time_minutes: 9,
    views_count: 14820,
    likes_count: 342,
    comments_count: 18,
    is_liked: false,
    is_bookmarked: true,
    is_featured: true,
    content: `Distributed state machine replication remains one of the core challenges of modern high-availability infrastructure. While Leslie Lamport's Paxos provided the mathematical foundation for reaching agreement across untrusted network partitions, its implementation intricacies have humbled even the most experienced infrastructure teams.

In 2014, Ongaro and Ousterhout presented Raft as an understandable alternative. Yet in production multi-region deployments with strict P99 latency bounds, the differences between Multi-Paxos and Raft become operational reality rather than academic trivia.

### The Quorum Discrepancy & Log Append Semantics

In classical Raft, leadership is strictly monolithic: log entries must flow monotonically from the leader to followers. If a follower misses entries, the leader's \`nextIndex\` decrement loop rectifies the log before appending new entries.

\`\`\`rust
// Simplified Raft AppendEntries RPC validation
pub fn handle_append_entries(
    &mut self,
    term: u64,
    prev_log_index: u64,
    prev_log_term: u64,
    entries: Vec<LogEntry>,
) -> AppendResult {
    if term < self.current_term {
        return AppendResult::Reject { term: self.current_term };
    }
    
    // Check log continuity at prev_log_index
    if let Some(entry) = self.log.get(prev_log_index) {
        if entry.term != prev_log_term {
            self.log.truncate(prev_log_index);
            return AppendResult::Conflict { term: self.current_term };
        }
    }
    
    self.log.extend(entries);
    AppendResult::Success { match_index: self.log.last_index() }
}
\`\`\`

By contrast, Multi-Paxos decouples slot allocation from proposal sequence, allowing pipelined proposals with out-of-order hole filling. While this grants Multi-Paxos an advantage under asymmetric latency across trans-oceanic fiber links, it increases the complexity of log compaction and state snapshot generation tenfold.

### Lease Reads and Clock Drift Hazards

To achieve sub-millisecond read latency, state machines cannot route every read through quorum verification. Both protocols rely on **Leader Leases**.

1. **Physical Clock Assumptions**: Leases assume bounded clock skew. A CPU thermal throttle event or VM migration pause can lengthen local perception of elapsed time, leading to dual-leader stale reads.
2. **TrueTime vs Hybrid Logical Clocks**: Using synchronized atomic clocks (such as Google Spanner's TrueTime) or HLC (CockroachDB) minimizes wait margins before safe lease expiration.

### The Operational Verdict

For systems prioritizing predictable diagnostics, deterministic post-mortems, and straightforward audit trails, **Raft with batch pipelining** remains the pragmatic standard. When every millisecond across high-jitter WAN links directly impacts tail latency, **Multi-Paxos variants with flexible quorums** continue to justify their engineering cost.`
  },
  {
    id: 2,
    title: 'Zero-Downtime Schema Migrations in Django: Lessons from 100 Million Rows',
    slug: 'zero-downtime-schema-migrations-django-lessons-from-100m-rows',
    excerpt: 'How to avoid catastrophic table locks in PostgreSQL when running Django migrations on massive production tables using safe multi-step migration patterns.',
    featured_image: '/src/assets/images/post_cloud_infrastructure_1794005175949.jpg',
    category: INITIAL_CATEGORIES[1],
    tags: [INITIAL_TAGS[1], INITIAL_TAGS[2], INITIAL_TAGS[4]],
    author: INITIAL_USERS[1],
    created_at: '2026-10-24T11:15:00Z',
    updated_at: '2026-10-24T16:00:00Z',
    reading_time_minutes: 7,
    views_count: 11450,
    likes_count: 289,
    comments_count: 12,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `When your Django application scales past a few million records, standard \`./manage.py migrate\` commands cease to be innocent development steps. In Postgres, adding a column with a default value (pre-Postgres 11) or creating an unindexed foreign key can acquire an \`ACCESS EXCLUSIVE\` lock that halts all incoming web requests.

### The Anatomy of Table Locks

Every DDL command acquires a lock on the target table. While Postgres 11+ handles \`ADD COLUMN ... DEFAULT const\` as a fast metadata-only operation without rewriting the heap, operations like index creation without \`CONCURRENTLY\` will lock write operations until completion.

\`\`\`python
# Django Safe Migration Pattern: Adding an index concurrently
from django.db import migrations
from django.contrib.postgres.operations import AddIndexConcurrently
from django.db.models import Index

class Migration(migrations.Migration):
    atomic = False  # Required for Postgres CONCURRENTLY

    dependencies = [
        ('blog', '0004_previous_step'),
    ]

    operations = [
        AddIndexConcurrently(
            model_name='post',
            index=Index(fields=['created_at', 'views_count'], name='idx_post_created_views'),
        ),
    ]
\`\`\`

### The 4-Phase Migration Playbook

For renaming columns or changing data types without downtime:
1. **Add**: Add the new column as nullable without removing the old one.
2. **Dual-Write**: Update Django models to write to both columns via \`save()\` overrides or database triggers.
3. **Backfill**: Run a throttled Celery or management command worker to copy historical values in chunks of 5,000 records.
4. **Switch & Deprecate**: Point read paths to the new column, and finally drop the legacy field in a subsequent release.`
  },
  {
    id: 3,
    title: 'Inside the Silicon: Hardware Acceleration Pipelines for Large Language Models',
    slug: 'inside-the-silicon-hardware-acceleration-pipelines-llm',
    excerpt: 'Examining systolic arrays, High Bandwidth Memory (HBM3e) routing, and FlashAttention kernel fusion at the transistor level.',
    featured_image: '/src/assets/images/post_ai_neural_engine_1794005176204.jpg',
    category: INITIAL_CATEGORIES[3],
    tags: [INITIAL_TAGS[7], INITIAL_TAGS[0]],
    author: INITIAL_USERS[0],
    created_at: '2026-10-18T14:45:00Z',
    updated_at: '2026-10-19T08:10:00Z',
    reading_time_minutes: 11,
    views_count: 18940,
    likes_count: 512,
    comments_count: 27,
    is_liked: true,
    is_bookmarked: true,
    is_featured: false,
    content: `Modern transformer architectures are not compute-bound during autoregressive decoding; they are fundamentally **memory-bandwidth bound**. Understanding why requires inspecting the physical silicon layout of modern Tensor Processing Units and GPUs.

### The Roofline Model & Arithmetic Intensity

Arithmetic intensity is defined as FLOPs per byte of DRAM memory access:

$$\\text{Arithmetic Intensity} = \\frac{\\text{Floating Point Operations}}{\\text{Bytes Transferred from HBM}}$$

During pre-fill (prompt processing), thousands of tokens are processed simultaneously in dense GEMM (General Matrix Multiply) operations, resulting in high arithmetic intensity that saturates Tensor Cores. During token-by-token generation, however, each token requires loading millions of weights into SRAM just to perform a single vector-matrix multiply.

\`\`\`c
// High-level illustration of SRAM SRAM-tiling for FlashAttention
__global__ void fused_attention_kernel(
    const float* __restrict__ Q,
    const float* __restrict__ K,
    const float* __restrict__ V,
    float* __restrict__ O,
    const int N, const int d
) {
    // Allocate shared memory on-chip
    extern __shared__ float s_mem[];
    float* s_Q = s_mem;
    float* s_K = s_mem + BLOCK_M * d;
    
    // Load Q and K tiles directly into SRAM, preventing intermediate roundtrips to HBM
    load_tile_async(s_Q, Q);
    load_tile_async(s_K, K);
    __syncthreads();
    
    // Compute online softmax scaling without materializing N x N matrix in DRAM
}
\`\`\`

### SRAM vs HBM: The Physical Gap

On-chip SRAM delivers over 15 TB/s of bandwidth with single-digit nanosecond latency, but die space limits capacity to roughly 100 MB–256 MB per chip. In contrast, HBM3e provides up to 4.8 TB/s across a 4096-bit interposer interface, but roundtrips require hundreds of clock cycles. Kernel fusion techniques like FlashAttention succeed not by reducing compute, but by keeping intermediate softmax vectors strictly inside SRAM.`
  },
  {
    id: 4,
    title: 'Compiler Optimization Passes: How LLVM Rewrites Intermediate Representations',
    slug: 'compiler-optimization-passes-llvm-ir-rewriting',
    excerpt: 'Tracing SSA form, Dead Code Elimination, Loop Invariant Code Motion, and Vectorization across modern compiler pipelines.',
    featured_image: '/src/assets/images/post_compiler_internals_1794005177730.jpg',
    category: INITIAL_CATEGORIES[0],
    tags: [INITIAL_TAGS[5], INITIAL_TAGS[3]],
    author: INITIAL_USERS[2],
    created_at: '2026-10-12T10:00:00Z',
    updated_at: '2026-10-12T10:00:00Z',
    reading_time_minutes: 8,
    views_count: 8340,
    likes_count: 195,
    comments_count: 8,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `Compilers do not simply translate source code into assembly. The heart of modern compilers like LLVM, GCC, and Rust's rustc lies in **Intermediate Representation (IR)** transformations executed within Static Single Assignment (SSA) form.

### The Elegance of Static Single Assignment

In SSA form, every variable is assigned exactly once, and every use is dominated by its definition. When control flow paths merge, phi nodes (\`phi\`) select the appropriate value based on the predecessor basic block.

\`\`\`llvm
; LLVM IR before optimization pass
define i32 @accumulate_sum(i32 %n) {
entry:
  br label %loop

loop:
  %i = phi i32 [ 0, %entry ], [ %next_i, %loop ]
  %acc = phi i32 [ 0, %entry ], [ %next_acc, %loop ]
  %next_acc = add i32 %acc, %i
  %next_i = add i32 %i, 1
  %cond = icmp slt i32 %next_i, %n
  br i1 %cond, label %loop, label %exit

exit:
  ret i32 %next_acc
}
\`\`\`

When the Scalar Evolution (SCEV) analysis pass inspects this loop, it recognizes the arithmetic progression $\\sum_{i=0}^{n-1} i$. The pass replaces the $O(n)$ loop with the closed-form $O(1)$ formula:

$$\\text{sum} = \\frac{n(n - 1)}{2}$$

The compiled binary emits two CPU instructions instead of a branching loop.`
  },
  {
    id: 5,
    title: 'High-Throughput Linux IO Engines: io_uring vs Epoll in Modern Network Daemons',
    slug: 'high-throughput-linux-io-engines-io-uring-vs-epoll',
    excerpt: 'Benchmarking system call context switches, kernel submission queues, and completion polling under 100,000 concurrent sockets.',
    featured_image: '/src/assets/images/post_cloud_infrastructure_1794005175949.jpg',
    category: INITIAL_CATEGORIES[1],
    tags: [INITIAL_TAGS[4], INITIAL_TAGS[3], INITIAL_TAGS[0]],
    author: INITIAL_USERS[0],
    created_at: '2026-10-05T08:20:00Z',
    updated_at: '2026-10-06T12:00:00Z',
    reading_time_minutes: 10,
    views_count: 13910,
    likes_count: 421,
    comments_count: 15,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `For two decades, \`epoll\` has been the workhorse of high-performance Linux network services, underpinning NGINX, Redis, and Tokio. However, epoll remains fundamentally **readiness-based** and synchronous at the syscall boundary.

Jens Axboe's \`io_uring\` radically redefined asynchronous Linux I/O by introducing shared ring buffers between user space and the kernel, eliminating syscall overhead entirely for sustained I/O workloads.

### The Double Ring Buffer Architecture

Instead of making a trap into kernel space via \`sys_epoll_wait\`, an application populates entries into a lockless **Submission Queue (SQ)** and consumes results from a **Completion Queue (CQ)**.

\`\`\`rust
// Registering fixed file descriptors and zero-copy buffers with io_uring
use io_uring::{opcode, IoUring};

pub struct FastNetworkDaemon {
    ring: IoUring,
}

impl FastNetworkDaemon {
    pub fn submit_bulk_reads(&mut self, socket_fd: i32, buffer: &mut [u8]) {
        let read_e = opcode::Read::new(
            io_uring::types::Fd(socket_fd),
            buffer.as_mut_ptr(),
            buffer.len() as _,
        )
        .build()
        .user_data(0x42);

        unsafe {
            self.ring.submission().push(&read_e).expect("submission queue full");
        }
        
        // Single syscall to submit dozens of pending I/O operations simultaneously
        self.ring.submit().expect("io_uring submit error");
    }
}
\`\`\`

### Kernel Polling Mode (IORING_SETUP_SQPOLL)

With the \`SQPOLL\` flag enabled, the Linux kernel spawns a dedicated kernel thread that continually polls the submission queue for new tasks. User space simply writes to the shared memory ring buffer without executing a single context-switch trap. Under heavy saturation, our benchmarks show a 34% drop in CPU cycles per request compared to standard epoll.`
  },
  {
    id: 6,
    title: 'Optimizing PostgreSQL at 50,000 TPS: WAL Tuning, HugePages and Pgbouncer Pooling',
    slug: 'optimizing-postgresql-50k-tps-wal-tuning-pgbouncer',
    excerpt: 'Detailed operational checklist for eliminating disk flush bottlenecks, tuning shared buffers, and handling connection storms in production DRF workloads.',
    featured_image: '/src/assets/images/hero_tech_architecture_1794005176181.jpg',
    category: INITIAL_CATEGORIES[2],
    tags: [INITIAL_TAGS[2], INITIAL_TAGS[1]],
    author: INITIAL_USERS[1],
    created_at: '2026-09-28T16:00:00Z',
    updated_at: '2026-09-29T10:30:00Z',
    reading_time_minutes: 8,
    views_count: 10250,
    likes_count: 310,
    comments_count: 11,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `When scaling Django Rest Framework APIs to tens of thousands of requests per second, the database is invariably the final frontier. Standard PostgreSQL configurations ship with conservative memory limits designed to run on modest machines.

### Write-Ahead Log (WAL) & Checkpoint Throttling

Under high write concurrency, frequent checkpoints trigger massive disk I/O surges, stalling client queries.

\`\`\`ini
# postgresql.conf performance recommendations for 64GB RAM Dedicated Server
max_connections = 300
shared_buffers = 16GB
effective_cache_size = 48GB
maintenance_work_mem = 2GB
checkpoint_completion_target = 0.9
wal_buffers = 64MB
default_statistics_target = 100
random_page_cost = 1.1           # Optimized for NVMe SSD arrays
effective_io_concurrency = 200
work_mem = 32MB
min_wal_size = 4GB
max_wal_size = 32GB
\`\`\`

### Connection Pooling Architecture

PostgreSQL uses a process-per-connection model. Allocating 1,000 backend processes causes severe CPU cache thrashing. Placing **PgBouncer** in transaction pooling mode between Django and PostgreSQL allows 5,000 Django web workers to multiplex through just 50 physical Postgres database connections.`
  },
  {
    id: 7,
    title: 'Consistent Hashing & Virtual Nodes: Eliminating Hot Shards in Stateful Clusters',
    slug: 'consistent-hashing-virtual-nodes-eliminating-hot-shards',
    excerpt: 'Analyzing ring imbalance, bounded loads, and jump consistent hashing across high-churn distributed cache fleets.',
    featured_image: '/src/assets/images/hero_tech_architecture_1794005176181.jpg',
    category: INITIAL_CATEGORIES[0],
    tags: [INITIAL_TAGS[0], INITIAL_TAGS[3]],
    author: INITIAL_USERS[0],
    created_at: '2026-09-24T13:10:00Z',
    updated_at: '2026-09-25T09:00:00Z',
    reading_time_minutes: 8,
    views_count: 9120,
    likes_count: 204,
    comments_count: 6,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `Naive modulo hashing (\`hash(key) % N\`) collapses under cluster resizing: adding or removing a single node reshuffles nearly every key in the fleet. Consistent hashing solves this by mapping both nodes and keys onto a 64-bit hash ring, limiting key movement to $O(K/N)$ during topology changes.

### Why Virtual Nodes Are Mandatory

Without virtual nodes, assigning a single point on the ring per physical host produces severe variance in shard ownership—up to 3x load skew on small clusters. Mapping each physical server to 150–200 virtual tokens reduces standard deviation below 5%.

### Bounded-Load Probing

When viral keys target a single shard, consistent hashing with bounded loads caps each node at $1 + \\epsilon$ times the average cluster load and probes clockwise to the next available capacity.`
  },
  {
    id: 8,
    title: 'Mastering Django ORM QuerySets: Eliminating N+1 Traps and Prefetch Bloat',
    slug: 'mastering-django-orm-querysets-eliminating-n-plus-1',
    excerpt: 'Practical patterns for select_related, custom Prefetch objects, Subquery annotations, and memory-lean iterator() pipelines.',
    featured_image: '/src/assets/images/post_cloud_infrastructure_1794005175949.jpg',
    category: INITIAL_CATEGORIES[1],
    tags: [INITIAL_TAGS[1], INITIAL_TAGS[2]],
    author: INITIAL_USERS[1],
    created_at: '2026-09-20T10:40:00Z',
    updated_at: '2026-09-20T15:00:00Z',
    reading_time_minutes: 7,
    views_count: 12640,
    likes_count: 318,
    comments_count: 14,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `Django REST Framework serializers frequently hide dozens of implicit SQL roundtrips behind innocent nested field declarations. Instrumenting \`django-debug-toolbar\` or query count assertions in CI catches regressions before they reach production.

### Targeted Prefetching with Custom QuerySets

\`\`\`python
from django.db.models import Prefetch
from blog.models import Comment, Post

posts = (
    Post.objects.select_related('author', 'category')
    .prefetch_related(
        'tags',
        Prefetch(
            'comments',
            queryset=Comment.objects.select_related('author').order_by('-created_at'),
        ),
    )
)
\`\`\`

Using \`only()\` and \`defer()\` further trims serialized row payload widths when listing large text bodies isn't required.`
  },
  {
    id: 9,
    title: 'LSM-Trees vs. B+Trees: Write Amplification and Compaction Tail Latency',
    slug: 'lsm-trees-vs-b-trees-write-amplification-compaction',
    excerpt: 'Comparing RocksDB leveled compaction, space amplification, and bloom filter sizing against classic page-oriented storage engines.',
    featured_image: '/src/assets/images/post_compiler_internals_1794005177730.jpg',
    category: INITIAL_CATEGORIES[2],
    tags: [INITIAL_TAGS[2], INITIAL_TAGS[3]],
    author: INITIAL_USERS[1],
    created_at: '2026-09-16T09:05:00Z',
    updated_at: '2026-09-17T11:20:00Z',
    reading_time_minutes: 11,
    views_count: 15320,
    likes_count: 390,
    comments_count: 19,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `Storage engines navigate a strict three-way trade-off known as the **RUM Conjecture**: Read overhead, Update/Write overhead, and Memory/Space overhead.

### Sequential Writes via MemTables and SSTables

Log-Structured Merge-trees buffer incoming mutations in an in-memory skip list (MemTable) backed by a sequential Write-Ahead Log. Once full, the MemTable flushes immutably to disk as a Sorted String Table (SSTable), turning random writes into sequential NVMe appends.

### Compaction Stalls

Background compaction merges overlapping SSTable levels to bound read amplification. Sizing L0 compaction triggers and rate-limiting compaction I/O prevents P99 read spikes during heavy ingestion bursts.`
  },
  {
    id: 10,
    title: 'Quantization Under the Hood: FP8, INT4 AWQ, and Dequantization Kernel Overhead',
    slug: 'quantization-under-the-hood-fp8-int4-awq-kernels',
    excerpt: 'How asymmetric weight-only quantization cuts LLM memory footprint by 4x without sacrificing throughput on Tensor Cores.',
    featured_image: '/src/assets/images/post_ai_neural_engine_1794005176204.jpg',
    category: INITIAL_CATEGORIES[3],
    tags: [INITIAL_TAGS[7], INITIAL_TAGS[5]],
    author: INITIAL_USERS[2],
    created_at: '2026-09-12T15:30:00Z',
    updated_at: '2026-09-12T18:00:00Z',
    reading_time_minutes: 9,
    views_count: 11890,
    likes_count: 276,
    comments_count: 9,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `Reducing model weights from 16-bit floating point to 4-bit integers shrinks memory bandwidth requirements by a factor of four—directly accelerating memory-bound autoregressive token decoding.

### Protecting Salient Weight Channels

Activation-Aware Weight Quantization (AWQ) observes that roughly 1% of weight channels correspond to disproportionately large activation magnitudes. Scaling those salient channels prior to rounding preserves perplexity while maintaining fast fused INT4-to-FP16 unpacking inside GPU registers.`
  },
  {
    id: 11,
    title: 'Zero-Overhead Observability with eBPF: Tracing Kernel Socket Latency in Production',
    slug: 'zero-overhead-observability-ebpf-tracing-socket-latency',
    excerpt: 'Attaching kprobes and tracepoints to tcp_rcv_established without recompiling services or sidecar proxies.',
    featured_image: '/src/assets/images/post_cloud_infrastructure_1794005175949.jpg',
    category: INITIAL_CATEGORIES[4],
    tags: [INITIAL_TAGS[6], INITIAL_TAGS[4]],
    author: INITIAL_USERS[0],
    created_at: '2026-09-08T12:00:00Z',
    updated_at: '2026-09-09T07:45:00Z',
    reading_time_minutes: 10,
    views_count: 13410,
    likes_count: 355,
    comments_count: 16,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `Traditional application instrumentation misses time spent queued in Linux kernel socket buffers, NIC driver rings, or scheduler runqueues. Extended Berkeley Packet Filter (eBPF) programs run sandboxed bytecode directly inside the kernel upon verified hook events.

### CO-RE (Compile Once – Run Everywhere)

Using BTF (BPF Type Format) metadata, modern eBPF collectors relocate struct field offsets dynamically across kernel versions, delivering sub-1% CPU overhead histograms for TCP retransmissions and epoll wakeups.`
  },
  {
    id: 12,
    title: 'Designing Idempotent Event Pipelines with Transactional Outbox & Debezium CDC',
    slug: 'designing-idempotent-event-pipelines-transactional-outbox',
    excerpt: 'Guaranteeing at-least-once event delivery without distributed two-phase commits across PostgreSQL and Kafka.',
    featured_image: '/src/assets/images/hero_tech_architecture_1794005176181.jpg',
    category: INITIAL_CATEGORIES[0],
    tags: [INITIAL_TAGS[0], INITIAL_TAGS[2], INITIAL_TAGS[1]],
    author: INITIAL_USERS[0],
    created_at: '2026-09-03T11:25:00Z',
    updated_at: '2026-09-03T11:25:00Z',
    reading_time_minutes: 8,
    views_count: 9780,
    likes_count: 230,
    comments_count: 7,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `Dual-writing to a relational database and a message broker invites silent split-brain failures whenever one network call succeeds and the other times out.

### Atomic Local Commits

By writing domain changes and an \`outbox_events\` row inside the same ACID database transaction, a Change Data Capture (CDC) connector tailing the PostgreSQL WAL streams events reliably into Kafka without blocking request threads.`
  },
  {
    id: 13,
    title: 'Asyncio Event Loops in Python 3.13: Avoiding Blocking Calls in ASGI Workers',
    slug: 'asyncio-event-loops-python-avoiding-blocking-calls-asgi',
    excerpt: 'Detecting accidental synchronous I/O, DNS lookups, and CPU-bound stalls inside high-concurrency Uvicorn workers.',
    featured_image: '/src/assets/images/post_compiler_internals_1794005177730.jpg',
    category: INITIAL_CATEGORIES[1],
    tags: [INITIAL_TAGS[1], INITIAL_TAGS[4]],
    author: INITIAL_USERS[2],
    created_at: '2026-08-29T14:15:00Z',
    updated_at: '2026-08-30T09:10:00Z',
    reading_time_minutes: 7,
    views_count: 8650,
    likes_count: 184,
    comments_count: 5,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `A single synchronous \`requests.get()\` or unoffloaded cryptographic hash inside an \`async def\` endpoint freezes the entire event loop thread, stalling hundreds of concurrent coroutines simultaneously.

### Guarding the Loop

Enabling Python's \`PYTHONASYNCIODEBUG=1\` in staging flags callbacks exceeding 100ms, while offloading blocking libraries via \`asyncio.to_thread()\` keeps event loop tick latency flat.`
  },
  {
    id: 14,
    title: 'MVCC & Vacuum Forensics: Stopping Transaction ID Wraparound in Postgres',
    slug: 'mvcc-vacuum-forensics-transaction-id-wraparound-postgres',
    excerpt: 'Understanding tuple visibility headers (xmin/xmax), HOT updates, and autovacuum cost-limit tuning for write-heavy tables.',
    featured_image: '/src/assets/images/post_cloud_infrastructure_1794005175949.jpg',
    category: INITIAL_CATEGORIES[2],
    tags: [INITIAL_TAGS[2], INITIAL_TAGS[4]],
    author: INITIAL_USERS[1],
    created_at: '2026-08-24T08:50:00Z',
    updated_at: '2026-08-24T17:40:00Z',
    reading_time_minutes: 9,
    views_count: 10940,
    likes_count: 268,
    comments_count: 10,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `Every \`UPDATE\` in PostgreSQL MVCC writes a new tuple version rather than mutating heap pages in place. Without aggressive autovacuum tuning, dead tuples accumulate, bloating B-Tree indexes and inflating sequential scan times.

### Aggressive Autovacuum Per-Table Overrides

Lowering \`autovacuum_vacuum_scale_factor\` from 0.2 to \`0.01\` on multi-hundred-million-row tables prevents sudden multi-hour freeze storms.`
  },
  {
    id: 15,
    title: 'Speculative Decoding & KV-Cache Paging: Serving 10k Tokens/Sec on Multi-GPU Nodes',
    slug: 'speculative-decoding-kv-cache-paging-multi-gpu',
    excerpt: 'Analyzing vLLM PagedAttention block tables, draft-model acceptance rates, and continuous batching schedulers.',
    featured_image: '/src/assets/images/post_ai_neural_engine_1794005176204.jpg',
    category: INITIAL_CATEGORIES[3],
    tags: [INITIAL_TAGS[7], INITIAL_TAGS[0]],
    author: INITIAL_USERS[0],
    created_at: '2026-08-19T16:10:00Z',
    updated_at: '2026-08-20T10:00:00Z',
    reading_time_minutes: 12,
    views_count: 16420,
    likes_count: 447,
    comments_count: 21,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `Pre-allocating contiguous GPU VRAM buffers for maximum context lengths wastes over 60% of accelerator memory through internal fragmentation. PagedAttention treats KV-cache memory like virtual memory pages in an OS kernel, allocating fixed-size blocks dynamically on demand.

### Draft-Verify Loops

Pairing a lightweight draft model with parallel target-model verification turns sequential decoding steps into batched matrix checks, lifting throughput up to 2.4x on deterministic workloads.`
  },
  {
    id: 16,
    title: 'Linux Cgroups v2 & Memory PSI: Preventing Cascading OOM Kills in Kubernetes',
    slug: 'linux-cgroups-v2-memory-psi-preventing-oom-kills',
    excerpt: 'Using Pressure Stall Information metrics and memory.high throttling to gracefully shed load before hard OOM termination.',
    featured_image: '/src/assets/images/hero_tech_architecture_1794005176181.jpg',
    category: INITIAL_CATEGORIES[4],
    tags: [INITIAL_TAGS[4], INITIAL_TAGS[6]],
    author: INITIAL_USERS[2],
    created_at: '2026-08-14T11:00:00Z',
    updated_at: '2026-08-14T11:00:00Z',
    reading_time_minutes: 8,
    views_count: 7890,
    likes_count: 172,
    comments_count: 4,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `When a container hits a hard \`memory.max\` ceiling under cgroups v2, the kernel OOM killer terminates processes abruptly—often dropping in-flight HTTP connections and triggering retry storms across upstream callers.

### Pressure Stall Information (PSI)

Reading \`/proc/pressure/memory\` (\`some\` and \`full\` stall percentages) allows sidecars or application health checks to reject new traffic cleanly before page thrashing escalates into an unrecoverable node freeze.`
  },
  {
    id: 17,
    title: 'Rate Limiting at Edge Scale: Token Buckets vs. Sliding Window Counters in Redis Lua',
    slug: 'rate-limiting-edge-scale-token-buckets-redis-lua',
    excerpt: 'Writing atomic Redis Lua scripts to enforce strict tenant burst quotas with sub-millisecond overhead.',
    featured_image: '/src/assets/images/post_compiler_internals_1794005177730.jpg',
    category: INITIAL_CATEGORIES[1],
    tags: [INITIAL_TAGS[0], INITIAL_TAGS[1]],
    author: INITIAL_USERS[1],
    created_at: '2026-08-09T09:40:00Z',
    updated_at: '2026-08-09T14:15:00Z',
    reading_time_minutes: 6,
    views_count: 9310,
    likes_count: 215,
    comments_count: 8,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `Fixed-window rate limiters suffer from boundary burst amplification: a client sending 100 requests at \`00:59\` and another 100 at \`01:01\` doubles their allowed throughput across a two-second span.

### Atomic Evaluation in Redis

Executing token refill and consumption math inside a single Redis Lua script guarantees atomicity across concurrent API gateway replicas without network roundtrip races.`
  },
  {
    id: 18,
    title: 'Partitioning Time-Series Tables in PostgreSQL: Declarative Range Sharding & BRIN Indexes',
    slug: 'partitioning-time-series-tables-postgresql-brin-indexes',
    excerpt: 'Replacing massive 400GB B-Tree indexes with lightweight Block Range Indexes and instant partition drops.',
    featured_image: '/src/assets/images/post_cloud_infrastructure_1794005175949.jpg',
    category: INITIAL_CATEGORIES[2],
    tags: [INITIAL_TAGS[2], INITIAL_TAGS[1]],
    author: INITIAL_USERS[2],
    created_at: '2026-08-04T13:20:00Z',
    updated_at: '2026-08-05T08:30:00Z',
    reading_time_minutes: 7,
    views_count: 8420,
    likes_count: 198,
    comments_count: 6,
    is_liked: false,
    is_bookmarked: false,
    is_featured: false,
    content: `Deleting millions of expired telemetry rows with \`DELETE FROM events WHERE created_at < ...\` generates immense WAL volume and leaves behind fragmented dead pages.

### Instant Retention via Partition Detach

By partitioning append-only tables into weekly ranges and indexing monotonic timestamps with **BRIN (Block Range Index)**—which uses less than 1% of the disk space of a B-Tree—old partitions can be detached and dropped in milliseconds with zero table bloat.`
  }
];

export const INITIAL_COMMENTS: Comment[] = [
  {
    id: 101,
    post_id: 1,
    author: INITIAL_USERS[1],
    content: 'Spot on regarding leader lease drift hazards. We experienced a 300ms NTP leap smearing event on AWS that produced dual-leader writes in our Raft metadata store before we introduced strict monotonic time checks.',
    created_at: '2026-10-28T14:32:00Z'
  },
  {
    id: 103,
    post_id: 1,
    author: INITIAL_USERS[2],
    content: 'Have you benchmarked Flexible Paxos quorums where phase 1 (leader election) quorum is large, allowing phase 2 (log replication) quorum to be as small as 2 nodes in a 5-node cluster?',
    created_at: '2026-10-29T09:15:00Z'
  },
  {
    id: 104,
    post_id: 2,
    author: INITIAL_USERS[0],
    content: 'One vital detail for Django developers: remember to set `atomic = False` when using AddIndexConcurrently in your migration class, otherwise PostgreSQL will abort with "CREATE INDEX CONCURRENTLY cannot run inside a transaction block".',
    created_at: '2026-10-24T18:22:00Z'
  }
];

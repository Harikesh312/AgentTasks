// Tough Google / Meta / Anthropic AI-Interview Grade Questions (Multi-file & Mutation-Tested)
const toughQuestions = [
  {
    id: 89,
    title: 'Distributed Webhook Dispatcher & Idempotency',
    difficulty: 'Hard',
    category: 'Debugging',
    type: 'debugging',
    isOptimizationTrap: true,
    avgAttempts: 4.8,
    description:
      'Meta / Stripe AI-Round Scenario: A multi-module webhook delivery service suffers from duplicate side-effects under concurrent retries, negative backoff delays, HMAC verification failures on valid payloads, and memory growth when downstream endpoints time out. Diagnose and fix the coupled bugs across all 4 files without breaking existing public interfaces.',
    expectedBehavior:
      'Concurrent deliveries with the same idempotencyKey execute at most once; failed non-4xx deliveries retry with clamped non-negative exponential backoff; HMAC-SHA256 verifies raw payload bytes in constant time; timed-out or rejected in-flight entries are always cleaned up.',
    buggyCode: {
      'dispatcher.js': `export class WebhookDispatcher {
  constructor({ store, retryPolicy, verifier, transport }) {
    this.store = store;
    this.retryPolicy = retryPolicy;
    this.verifier = verifier;
    this.transport = transport;
    this.inFlight = new Map();
  }

  async dispatch(event, rawBody, signatureHeader) {
    if (!this.verifier.verify(event.payload, signatureHeader)) {
      throw new Error('Invalid webhook signature');
    }

    const claimed = await this.store.claim(event.idempotencyKey);
    if (!claimed) {
      return { status: 'duplicate', key: event.idempotencyKey };
    }

    const deliveryPromise = this._deliverWithRetry(event);
    this.inFlight.set(event.idempotencyKey, deliveryPromise);

    const result = await deliveryPromise;
    this.inFlight.delete(event.idempotencyKey);
    await this.store.markCompleted(event.idempotencyKey, result);
    return result;
  }

  async _deliverWithRetry(event) {
    let attempt = 0;
    while (true) {
      try {
        const res = await this.transport.post(event.targetUrl, event.payload, {
          timeoutMs: event.timeoutMs || 3000,
        });
        if (res.status >= 200 && res.status < 300) {
          return { status: 'delivered', attempt };
        }
        if (!this.retryPolicy.shouldRetry(res.status, attempt)) {
          throw new Error(\`Permanent delivery failure: \${res.status}\`);
        }
      } catch (err) {
        if (!this.retryPolicy.shouldRetry(err.status || 500, attempt)) {
          throw err;
        }
      }
      const delay = this.retryPolicy.computeDelay(attempt);
      attempt++;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}`,
      'idempotencyStore.js': `export class IdempotencyStore {
  constructor(backend, ttlMs = 60000) {
    this.backend = backend;
    this.ttlMs = ttlMs;
    this.localCache = new Map();
  }

  async claim(key) {
    const existing = this.localCache.get(key);
    if (existing && Date.now() < existing.expiresAt) {
      return false;
    }

    const persisted = await this.backend.get(key);
    if (persisted && persisted.status === 'completed') {
      return false;
    }

    this.localCache.set(key, {
      status: 'pending',
      expiresAt: Date.now() + this.ttlMs,
    });
    await this.backend.set(key, { status: 'pending', expiresAt: Date.now() + this.ttlMs });
    return true;
  }

  async markCompleted(key, result) {
    const record = { status: 'completed', result, expiresAt: Date.now() + this.ttlMs };
    this.localCache.set(key, record);
    await this.backend.set(key, record);
  }
}`,
      'retryPolicy.js': `export class RetryPolicy {
  constructor({ maxAttempts = 4, baseDelayMs = 200, maxDelayMs = 5000 } = {}) {
    this.maxAttempts = maxAttempts;
    this.baseDelayMs = baseDelayMs;
    this.maxDelayMs = maxDelayMs;
  }

  shouldRetry(statusCode, attempt) {
    if (attempt >= this.maxAttempts) return false;
    return statusCode >= 400;
  }

  computeDelay(attempt) {
    const exp = this.baseDelayMs * attempt * Math.pow(2, attempt);
    const jitter = Math.random() * 150;
    return Math.min(this.maxDelayMs, exp - jitter);
  }
}`,
      'signatureVerifier.js': `import crypto from 'crypto';

export class SignatureVerifier {
  constructor(secret) {
    this.secret = secret;
  }

  verify(payload, headerSig) {
    if (!headerSig || !this.secret) return false;
    const expected = crypto
      .createHmac('sha256', this.secret)
      .update(JSON.stringify(payload))
      .digest('hex');
    return expected === headerSig;
  }
}`,
    },
    bugCount: 7,
    bugDescriptions: [
      'dispatcher.js passes parsed event.payload instead of rawBody to verifier.verify(), breaking HMAC when JSON key order or whitespace differs',
      'signatureVerifier.js uses non-constant-time === comparison instead of crypto.timingSafeEqual with length guard',
      'idempotencyStore.js has a TOCTOU async race: checks localCache before awaiting backend.get(), allowing two concurrent calls with the same key to both pass claim()',
      'dispatcher.js never removes failed keys from inFlight (no try/finally) and never releases failed pending claims from IdempotencyStore so retries get blocked as duplicates',
      'dispatcher.js catch block turns non-retryable thrown errors (like Permanent delivery failure) into status 500 and retries them anyway',
      'retryPolicy.js shouldRetry() retries 4xx client errors (400/401/403/404/422) instead of restricting retries to 408, 429, and 5xx',
      'retryPolicy.js computeDelay() produces 0 or negative delay when attempt === 0 due to multiplying by attempt and subtracting jitter without clamping',
    ],
    requirements: [
      'Verify HMAC-SHA256 against rawBody using timing-safe Buffer comparison',
      'Eliminate TOCTOU race in IdempotencyStore.claim() and clean up pending claims on permanent failure',
      'Guarantee inFlight map cleanup via try/finally even when delivery throws or times out',
      'Fix RetryPolicy so 4xx (except 408/429) are not retried and exponential backoff + jitter is clamped >= 0',
      'Prevent _deliverWithRetry from catching and retrying its own permanent failure Error',
    ],
    constraints: [
      'Maximum 5 prompt turns — a naive single prompt often misses cross-file coupling',
      'Preserve existing class names and method signatures across all 4 files',
    ],
    maxPromptTurns: 5,
  },
  {
    id: 90,
    title: 'Optimistic Ledger & Multi-Party Split Engine',
    difficulty: 'Hard',
    category: 'Debugging',
    type: 'debugging',
    isOptimizationTrap: true,
    avgAttempts: 5.0,
    description:
      'Anthropic-Style Engineering Round: This multi-file financial ledger processes multi-party revenue splits and batch transfers using optimistic concurrency control. In production, split payouts drift by pennies, concurrent opposing transfers corrupt cached balances on rollback, and malformed numeric inputs bypass validation.',
    expectedBehavior:
      'All currency math uses integer cents with largest-remainder split conservation; failed optimistic updates never leave dirty state in AccountStore; transfers validate finite positive amounts and acquire locks in deterministic account-ID order; batch rollback restores exact pre-batch state.',
    buggyCode: {
      'currency.js': `export function toCents(amount) {
  return Math.round(amount * 100);
}

export function splitAmount(totalAmount, ratios) {
  const totalCents = toCents(totalAmount);
  const sumRatio = ratios.reduce((a, b) => a + b, 0);
  return ratios.map((r) => Math.floor((totalCents * r) / sumRatio) / 100);
}`,
      'accountStore.js': `export class AccountStore {
  constructor(initialAccounts = []) {
    this.accounts = new Map();
    for (const acc of initialAccounts) {
      this.accounts.set(acc.id, { ...acc, version: acc.version || 1 });
    }
  }

  get(id) {
    return this.accounts.get(id) || null;
  }

  applyDelta(id, deltaCents, expectedVersion) {
    const acc = this.accounts.get(id);
    if (!acc) throw new Error(\`Account not found: \${id}\`);

    acc.balanceCents += deltaCents;
    if (acc.version !== expectedVersion) {
      throw new Error('Optimistic concurrency conflict');
    }
    if (acc.balanceCents < 0) {
      throw new Error('Insufficient funds');
    }

    acc.version += 1;
    return { ...acc };
  }
}`,
      'ledgerService.js': `import { toCents } from './currency.js';

export class LedgerService {
  constructor(accountStore) {
    this.store = accountStore;
    this.entries = [];
  }

  async transfer(fromId, toId, amount) {
    if (!amount || amount < 0) {
      throw new Error('Transfer amount must be positive');
    }

    const fromAcc = this.store.get(fromId);
    const toAcc = this.store.get(toId);
    if (!fromAcc || !toAcc) throw new Error('Invalid account');

    const cents = toCents(amount);
    this.store.applyDelta(fromId, -cents, fromAcc.version);
    this.store.applyDelta(toId, cents, toAcc.version);

    const entry = { fromId, toId, cents, ts: Date.now() };
    this.entries.push(entry);
    return entry;
  }
}`,
      'batchProcessor.js': `export class BatchProcessor {
  constructor(ledgerService) {
    this.ledger = ledgerService;
  }

  async processBatch(transfers) {
    const completed = [];
    try {
      await Promise.all(
        transfers.map(async (tx) => {
          const entry = await this.ledger.transfer(tx.fromId, tx.toId, tx.amount);
          completed.push(entry);
        })
      );
      return { ok: true, count: completed.length };
    } catch (err) {
      for (const entry of completed) {
        await this.ledger.transfer(entry.toId, entry.fromId, entry.cents / 100);
      }
      throw err;
    }
  }
}`,
    },
    bugCount: 6,
    bugDescriptions: [
      'currency.js splitAmount uses Math.floor without largest-remainder allocation, losing cents so sum(splits) !== totalAmount',
      'accountStore.js mutates acc.balanceCents BEFORE checking expectedVersion and balanceCents < 0, corrupting in-memory state on error',
      'accountStore.js get() returns direct mutable reference to internal account record',
      'ledgerService.js validation (!amount || amount < 0) allows Infinity, string numbers like "50", and self-transfers (fromId === toId); also no atomic rollback if second applyDelta fails',
      'batchProcessor.js runs concurrent Promise.all without per-account deterministic lock ordering, causing optimistic version conflicts on shared accounts',
      'batchProcessor.js rollback reverses entries in forward order and can fail on version/insufficient-funds if intermediate state shifted, without preserving atomic snapshot',
    ],
    requirements: [
      'Implement exact integer-cent largest-remainder distribution in splitAmount() so cents always sum to totalCents',
      'Validate version and balance BEFORE mutating AccountStore state and return cloned snapshots from get()',
      'Reject non-finite, non-number, <= 0, or same-account transfers; roll back debit if credit fails',
      'Serialize or lock-order batch transfers deterministically and ensure atomic batch rollback',
    ],
    constraints: [
      'Maximum 5 prompt turns',
      'Preserve exported class and function signatures across all 4 modules',
    ],
    maxPromptTurns: 5,
  },
  {
    id: 91,
    title: 'Async DAG Task Runner & Cancellation',
    difficulty: 'Hard',
    category: 'Debugging',
    type: 'debugging',
    isOptimizationTrap: true,
    avgAttempts: 4.5,
    description:
      'Google-Style Concurrency Round: An asynchronous DAG workflow engine with a bounded worker pool and cooperative AbortToken deadlocks on diamond dependencies, hangs indefinitely when a branch fails with failFast enabled, leaks worker slots on synchronous throws, and misses cancellations registered after abort.',
    expectedBehavior:
      'Cycle detection covers all disconnected subgraphs; diamond dependencies wait for ALL upstream dependencies; failFast cancellation immediately settles runAll() without hanging; worker slots always release via finally; AbortToken fires late listeners immediately.',
    buggyCode: {
      'abortToken.js': `export class AbortToken {
  constructor() {
    this.aborted = false;
    this.reason = null;
    this.listeners = [];
  }

  abort(reason = 'Aborted') {
    if (this.aborted) return;
    this.aborted = true;
    this.reason = reason;
    for (const cb of this.listeners) {
      cb(reason);
    }
    this.listeners = [];
  }

  onAbort(cb) {
    this.listeners.push(cb);
  }
}`,
      'workerPool.js': `export class WorkerPool {
  constructor(concurrency = 2) {
    this.concurrency = concurrency;
    this.active = 0;
    this.waiters = [];
  }

  run(taskFn, token) {
    if (token?.aborted) {
      return Promise.reject(new Error(token.reason || 'Aborted'));
    }

    return new Promise((resolve, reject) => {
      const exec = () => {
        this.active++;
        taskFn()
          .then((val) => {
            this.active--;
            this._drain();
            resolve(val);
          })
          .catch((err) => {
            reject(err);
          });
      };

      if (this.active < this.concurrency) {
        exec();
      } else {
        this.waiters.push(exec);
      }
    });
  }

  _drain() {
    while (this.active < this.concurrency && this.waiters.length > 0) {
      const next = this.waiters.shift();
      next();
    }
  }
}`,
      'dagGraph.js': `export class DAGGraph {
  constructor() {
    this.nodes = new Map();
    this.edges = new Map();
    this.reverseEdges = new Map();
  }

  addTask(id, fn, deps = []) {
    this.nodes.set(id, fn);
    if (!this.edges.has(id)) this.edges.set(id, []);
    this.reverseEdges.set(id, [...deps]);
    for (const dep of deps) {
      if (!this.edges.has(dep)) this.edges.set(dep, []);
      this.edges.get(dep).push(id);
    }
  }

  hasCycle() {
    const visited = new Set();
    const stack = new Set();
    const roots = [...this.nodes.keys()].filter((id) => (this.reverseEdges.get(id) || []).length === 0);

    const dfs = (id) => {
      if (stack.has(id)) return true;
      if (visited.has(id)) return false;
      visited.add(id);
      stack.add(id);
      for (const nxt of this.edges.get(id) || []) {
        if (dfs(nxt)) return true;
      }
      stack.delete(id);
      return false;
    };

    return roots.some((r) => dfs(r));
  }
}`,
      'dagScheduler.js': `import { AbortToken } from './abortToken.js';

export class DAGScheduler {
  constructor(graph, pool) {
    this.graph = graph;
    this.pool = pool;
  }

  async runAll({ failFast = true } = {}) {
    if (this.graph.hasCycle()) {
      throw new Error('Cycle detected in task DAG');
    }

    const token = new AbortToken();
    const results = new Map();
    const remainingDeps = new Map();
    const scheduled = new Set();

    for (const id of this.graph.nodes.keys()) {
      remainingDeps.set(id, (this.graph.reverseEdges.get(id) || []).length);
    }

    return new Promise((resolve, reject) => {
      const total = this.graph.nodes.size;
      if (total === 0) return resolve(results);

      const scheduleNode = (id) => {
        if (scheduled.has(id) || token.aborted) return;
        scheduled.add(id);
        const fn = this.graph.nodes.get(id);

        this.pool
          .run(() => fn(results, token), token)
          .then((out) => {
            results.set(id, out);
            for (const child of this.graph.edges.get(id) || []) {
              const left = remainingDeps.get(child) - 1;
              remainingDeps.set(child, left);
              if (left <= 1) {
                scheduleNode(child);
              }
            }
            if (results.size === total) resolve(results);
          })
          .catch((err) => {
            if (failFast) {
              token.abort(err.message);
              reject(err);
            }
          });
      };

      for (const [id, deg] of remainingDeps.entries()) {
        if (deg === 0) scheduleNode(id);
      }
    });
  }
}`,
    },
    bugCount: 7,
    bugDescriptions: [
      'abortToken.js onAbort() ignores already-aborted tokens instead of invoking cb immediately',
      'workerPool.js leaks active slot on rejection and throws synchronously if taskFn() throws instead of returning a rejected promise',
      'workerPool.js does not skip or reject queued waiters when their AbortToken aborts while waiting in queue',
      'dagGraph.js hasCycle() only starts DFS from nodes with 0 in-degree — a pure disconnected cycle has no root and is never checked',
      'dagGraph.js addTask() does not validate missing dependency IDs',
      'dagScheduler.js checks left <= 1 instead of left === 0, causing diamond nodes to execute before all parents finish',
      'dagScheduler.js hangs when failFast is false (never settles if any task errors because results.size < total) and can call reject/resolve multiple times',
    ],
    requirements: [
      'Fix AbortToken.onAbort() to invoke immediately if already aborted and support unsubscribing',
      'Fix WorkerPool to always release slots in finally, catch synchronous throws, and cancel queued waiters on abort',
      'Fix DAGGraph.hasCycle() to traverse ALL nodes including disconnected cycles',
      'Fix DAGScheduler diamond dependency trigger (left === 0) and settle cleanly under both failFast=true and failFast=false',
    ],
    constraints: ['Maximum 5 prompt turns', 'Preserve exported classes and signatures'],
    maxPromptTurns: 5,
  },
  {
    id: 92,
    title: 'Sliding-Window Circuit Breaker & Tenant Limiter',
    difficulty: 'Medium',
    category: 'Debugging',
    type: 'debugging',
    isOptimizationTrap: true,
    avgAttempts: 3.8,
    description:
      'Meta Reliability Round: A multi-tenant API protection layer combines a sliding-window rate limiter with a circuit breaker. Under load spikes, HALF_OPEN probes flood recovering services, sliding-window rollover misweights previous buckets, and active tenants are accidentally evicted during cleanup.',
    expectedBehavior:
      'HALF_OPEN allows only a single probe (or configured probe limit) at a time; sliding window interpolates previous bucket accurately via (1 - elapsed/windowMs); idle cleanup preserves active tenants by updating lastAccess on every check.',
    buggyCode: {
      'circuitBreaker.js': `export class CircuitBreaker {
  constructor({ failureThreshold = 5, recoveryTimeMs = 10000 } = {}) {
    this.failureThreshold = failureThreshold;
    this.recoveryTimeMs = recoveryTimeMs;
    this.state = 'CLOSED';
    this.failures = 0;
    this.openedAt = 0;
  }

  async execute(fn) {
    if (this.state === 'OPEN') {
      if (Date.now() - this.openedAt >= this.recoveryTimeMs) {
        this.state = 'HALF_OPEN';
      } else {
        throw new Error('Circuit is OPEN');
      }
    }

    try {
      const res = await fn();
      if (this.state === 'HALF_OPEN') {
        this.state = 'CLOSED';
      }
      return res;
    } catch (err) {
      this.failures++;
      if (this.failures >= this.failureThreshold) {
        this.state = 'OPEN';
        this.openedAt = Date.now();
      }
      throw err;
    }
  }
}`,
      'slidingWindow.js': `export class SlidingWindowLimiter {
  constructor({ limit = 100, windowMs = 60000 } = {}) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.windowStart = Date.now();
    this.prevCount = 0;
    this.currCount = 0;
  }

  allow(now = Date.now()) {
    const elapsed = now - this.windowStart;
    if (elapsed >= this.windowMs) {
      const windowsPassed = Math.floor(elapsed / this.windowMs);
      this.prevCount = windowsPassed === 1 ? this.currCount : 0;
      this.currCount = 0;
      this.windowStart += windowsPassed * this.windowMs;
    }

    const currElapsed = now - this.windowStart;
    const weight = currElapsed / this.windowMs;
    const estimated = this.prevCount * weight + this.currCount;

    if (estimated > this.limit) {
      return { allowed: false, remaining: 0 };
    }

    this.currCount++;
    return { allowed: true, remaining: Math.max(0, Math.floor(this.limit - estimated - 1)) };
  }
}`,
      'limiterRegistry.js': `import { SlidingWindowLimiter } from './slidingWindow.js';

export class LimiterRegistry {
  constructor(options = {}) {
    this.options = options;
    this.tenants = new Map();
    this.idleTtlMs = options.idleTtlMs || 300000;
  }

  checkTenant(tenantId, now = Date.now()) {
    if (!this.tenants.has(tenantId)) {
      this.tenants.set(tenantId, {
        limiter: new SlidingWindowLimiter(this.options),
        lastAccess: now,
      });
    }
    const entry = this.tenants.get(tenantId);
    return entry.limiter.allow(now);
  }

  evictIdle(now = Date.now()) {
    let removed = 0;
    for (const [id, entry] of this.tenants.entries()) {
      if (now - entry.lastAccess > this.idleTtlMs) {
        this.tenants.delete(id);
        removed++;
      }
    }
    return removed;
  }
}`,
    },
    bugCount: 5,
    bugDescriptions: [
      'circuitBreaker.js allows unlimited concurrent requests in HALF_OPEN instead of gating to 1 active probe',
      'circuitBreaker.js does not reset this.failures = 0 on successful recovery (or consecutive successes in CLOSED), causing a single later failure to trip immediately',
      'slidingWindow.js uses currElapsed / windowMs as weight for prevCount instead of (1 - currElapsed / windowMs)',
      'slidingWindow.js checks estimated > this.limit instead of estimated >= this.limit, allowing limit + 1 requests',
      'limiterRegistry.js never updates entry.lastAccess on checkTenant(), so active tenants get evicted by evictIdle()',
    ],
    requirements: [
      'Guard HALF_OPEN state so only one probe runs at a time and reset failure counters on CLOSED transition',
      'Fix sliding window overlap weight to (1 - currElapsed / windowMs) and enforce strict <= limit capacity',
      'Update lastAccess on every tenant access in LimiterRegistry',
    ],
    constraints: ['Maximum 5 prompt turns', 'Preserve public class APIs'],
    maxPromptTurns: 5,
  },
  {
    id: 93,
    title: 'Reactive Selector Store & Glitch-Free Batching',
    difficulty: 'Medium',
    category: 'Debugging',
    type: 'debugging',
    isOptimizationTrap: true,
    avgAttempts: 3.6,
    description:
      'Frontend Architecture Round: A custom reactive store with memoized selectors and batched updates freezes permanently after an exception inside a batch, fires stale selector outputs on object key removal, and skips listeners when an earlier listener unsubscribes itself.',
    expectedBehavior:
      'Batches always decrement depth in finally; shallowEqual checks key count symmetrically; unsubscribe snapshots listener list before notification; derived selectors never notify on stale intermediate state.',
    buggyCode: {
      'batchScheduler.js': `export class BatchScheduler {
  constructor() {
    this.depth = 0;
    this.pendingFlush = new Set();
  }

  schedule(fn) {
    if (this.depth === 0) {
      fn();
    } else {
      this.pendingFlush.add(fn);
    }
  }

  batch(work) {
    this.depth++;
    work();
    this.depth--;
    if (this.depth === 0) {
      const tasks = [...this.pendingFlush];
      this.pendingFlush.clear();
      tasks.forEach((fn) => fn());
    }
  }
}`,
      'selector.js': `export function shallowEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) return false;
  const keysB = Object.keys(b);
  for (const k of keysB) {
    if (!Object.is(a[k], b[k])) return false;
  }
  return true;
}

export function createSelector(inputSelectors, combiner) {
  let lastArgs = null;
  let lastResult;
  return (state) => {
    const args = inputSelectors.map((sel) => sel(state));
    if (lastArgs && args.every((v, i) => shallowEqual(v, lastArgs[i]))) {
      return lastResult;
    }
    lastArgs = args;
    lastResult = combiner(...args);
    return lastResult;
  };
}`,
      'store.js': `import { BatchScheduler } from './batchScheduler.js';

export class ReactiveStore {
  constructor(reducer, initialState) {
    this.reducer = reducer;
    this.state = initialState;
    this.listeners = [];
    this.scheduler = new BatchScheduler();
  }

  getState() {
    return this.state;
  }

  dispatch(action) {
    this.state = this.reducer(this.state, action);
    this.scheduler.schedule(() => {
      for (let i = 0; i < this.listeners.length; i++) {
        this.listeners[i](this.state);
      }
    });
  }

  batch(fn) {
    this.scheduler.batch(fn);
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      const idx = this.listeners.indexOf(listener);
      if (idx !== -1) this.listeners.splice(idx, 1);
    };
  }
}`,
    },
    bugCount: 4,
    bugDescriptions: [
      'batchScheduler.js does not wrap work() in try/finally, leaving depth > 0 permanently if work() throws',
      'selector.js shallowEqual only iterates keys of b and ignores extra keys present in a (and missing hasOwnProperty check)',
      'store.js iterates live this.listeners by index — if a listener unsubscribes itself during notification, the next listener is skipped',
      'store.js schedule callback captures no error isolation and nested dispatches inside listeners can interleave out-of-order',
    ],
    requirements: [
      'Wrap BatchScheduler.batch() in try/finally and handle nested flushes safely',
      'Fix shallowEqual() to compare Object.keys(a).length === Object.keys(b).length and Object.hasOwn',
      'Iterate over a snapshot of listeners in ReactiveStore so self-unsubscribing listeners never skip siblings',
    ],
    constraints: ['Maximum 5 prompt turns'],
    maxPromptTurns: 5,
  },
  {
    id: 94,
    title: 'Test the Distributed Lease & Fencing Token Manager',
    difficulty: 'Hard',
    category: 'Testing',
    type: 'testing',
    isOptimizationTrap: true,
    avgAttempts: 4.2,
    description:
      'Meta / Google Testing Round: Write a mutation-resistant test suite for LeaseManager — a distributed lock service issuing monotonic fencing tokens with deterministic clock injection, TTL expiration boundaries, owner-verified renewal/release, and token validation. Your tests must pass on the reference implementation and kill all 5 subtle mutants.',
    functionCode: `class LeaseManager {
  constructor(clock = () => Date.now()) {
    this.clock = clock;
    this.leases = new Map();
    this.nextToken = 1;
  }

  acquire(resourceId, ownerId, ttlMs) {
    if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) {
      throw new Error('Invalid lease parameters');
    }
    const now = this.clock();
    const existing = this.leases.get(resourceId);
    if (existing && now < existing.expiresAt && existing.ownerId !== ownerId) {
      return null;
    }
    if (existing && now < existing.expiresAt && existing.ownerId === ownerId) {
      existing.expiresAt = now + ttlMs;
      return { ...existing };
    }
    const lease = {
      resourceId,
      ownerId,
      fencingToken: this.nextToken++,
      expiresAt: now + ttlMs,
    };
    this.leases.set(resourceId, lease);
    return { ...lease };
  }

  renew(resourceId, ownerId, ttlMs) {
    if (typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid TTL');
    const now = this.clock();
    const existing = this.leases.get(resourceId);
    if (!existing || now >= existing.expiresAt || existing.ownerId !== ownerId) {
      return false;
    }
    existing.expiresAt = now + ttlMs;
    return true;
  }

  release(resourceId, ownerId) {
    const existing = this.leases.get(resourceId);
    if (!existing || existing.ownerId !== ownerId) return false;
    this.leases.delete(resourceId);
    return true;
  }

  validateToken(resourceId, fencingToken) {
    const now = this.clock();
    const existing = this.leases.get(resourceId);
    if (!existing || now >= existing.expiresAt) return false;
    return existing.fencingToken === fencingToken;
  }
}`,
    functionSpec: `LeaseManager(clock = () => Date.now())
- acquire(resourceId, ownerId, ttlMs): validates non-empty IDs and positive ttlMs. Returns null if held by another active owner (now < expiresAt). Re-acquiring by same active owner extends expiresAt without bumping fencingToken. Acquiring expired or free resource issues a globally strictly increasing fencingToken.
- renew(resourceId, ownerId, ttlMs): returns true and sets expiresAt = now + ttlMs ONLY if active (now < expiresAt) and owned by ownerId; false otherwise.
- release(resourceId, ownerId): deletes lease ONLY if owned by ownerId; returns boolean.
- validateToken(resourceId, fencingToken): true only if lease exists, is active (now < expiresAt), and token equals current fencingToken.`,
    correctImplementation: `class LeaseManager {
  constructor(clock = () => Date.now()) {
    this.clock = clock;
    this.leases = new Map();
    this.nextToken = 1;
  }
  acquire(resourceId, ownerId, ttlMs) {
    if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) {
      throw new Error('Invalid lease parameters');
    }
    const now = this.clock();
    const existing = this.leases.get(resourceId);
    if (existing && now < existing.expiresAt && existing.ownerId !== ownerId) {
      return null;
    }
    if (existing && now < existing.expiresAt && existing.ownerId === ownerId) {
      existing.expiresAt = now + ttlMs;
      return { ...existing };
    }
    const lease = {
      resourceId,
      ownerId,
      fencingToken: this.nextToken++,
      expiresAt: now + ttlMs,
    };
    this.leases.set(resourceId, lease);
    return { ...lease };
  }
  renew(resourceId, ownerId, ttlMs) {
    if (typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid TTL');
    const now = this.clock();
    const existing = this.leases.get(resourceId);
    if (!existing || now >= existing.expiresAt || existing.ownerId !== ownerId) {
      return false;
    }
    existing.expiresAt = now + ttlMs;
    return true;
  }
  release(resourceId, ownerId) {
    const existing = this.leases.get(resourceId);
    if (!existing || existing.ownerId !== ownerId) return false;
    this.leases.delete(resourceId);
    return true;
  }
  validateToken(resourceId, fencingToken) {
    const now = this.clock();
    const existing = this.leases.get(resourceId);
    if (!existing || now >= existing.expiresAt) return false;
    return existing.fencingToken === fencingToken;
  }
}`,
    mutantImplementations: [
      // Mutant 1: non-monotonic token reset per resource
      `class LeaseManager { constructor(clock = () => Date.now()) { this.clock = clock; this.leases = new Map(); } acquire(resourceId, ownerId, ttlMs) { if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid'); const now = this.clock(); const existing = this.leases.get(resourceId); if (existing && now < existing.expiresAt && existing.ownerId !== ownerId) return null; if (existing && now < existing.expiresAt && existing.ownerId === ownerId) { existing.expiresAt = now + ttlMs; return { ...existing }; } const lease = { resourceId, ownerId, fencingToken: 1, expiresAt: now + ttlMs }; this.leases.set(resourceId, lease); return { ...lease }; } renew(r,o,t){ return true; } release(r,o){ return this.leases.delete(r); } validateToken(r,t){ const e=this.leases.get(r); return !!e && e.fencingToken===t; } }`,
      // Mutant 2: renew succeeds after expiry
      `class LeaseManager { constructor(clock = () => Date.now()) { this.clock = clock; this.leases = new Map(); this.nextToken = 1; } acquire(resourceId, ownerId, ttlMs) { if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid'); const now = this.clock(); const existing = this.leases.get(resourceId); if (existing && now < existing.expiresAt && existing.ownerId !== ownerId) return null; if (existing && now < existing.expiresAt && existing.ownerId === ownerId) { existing.expiresAt = now + ttlMs; return { ...existing }; } const lease = { resourceId, ownerId, fencingToken: this.nextToken++, expiresAt: now + ttlMs }; this.leases.set(resourceId, lease); return { ...lease }; } renew(resourceId, ownerId, ttlMs) { if (typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid TTL'); const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || existing.ownerId !== ownerId) return false; existing.expiresAt = now + ttlMs; return true; } release(resourceId, ownerId) { const existing = this.leases.get(resourceId); if (!existing || existing.ownerId !== ownerId) return false; this.leases.delete(resourceId); return true; } validateToken(resourceId, fencingToken) { const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now >= existing.expiresAt) return false; return existing.fencingToken === fencingToken; } }`,
      // Mutant 3: off-by-one expiresAt boundary (> instead of >=)
      `class LeaseManager { constructor(clock = () => Date.now()) { this.clock = clock; this.leases = new Map(); this.nextToken = 1; } acquire(resourceId, ownerId, ttlMs) { if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid'); const now = this.clock(); const existing = this.leases.get(resourceId); if (existing && now <= existing.expiresAt && existing.ownerId !== ownerId) return null; if (existing && now <= existing.expiresAt && existing.ownerId === ownerId) { existing.expiresAt = now + ttlMs; return { ...existing }; } const lease = { resourceId, ownerId, fencingToken: this.nextToken++, expiresAt: now + ttlMs }; this.leases.set(resourceId, lease); return { ...lease }; } renew(resourceId, ownerId, ttlMs) { if (typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid TTL'); const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now > existing.expiresAt || existing.ownerId !== ownerId) return false; existing.expiresAt = now + ttlMs; return true; } release(resourceId, ownerId) { const existing = this.leases.get(resourceId); if (!existing || existing.ownerId !== ownerId) return false; this.leases.delete(resourceId); return true; } validateToken(resourceId, fencingToken) { const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now > existing.expiresAt) return false; return existing.fencingToken === fencingToken; } }`,
      // Mutant 4: release skips owner check
      `class LeaseManager { constructor(clock = () => Date.now()) { this.clock = clock; this.leases = new Map(); this.nextToken = 1; } acquire(resourceId, ownerId, ttlMs) { if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid'); const now = this.clock(); const existing = this.leases.get(resourceId); if (existing && now < existing.expiresAt && existing.ownerId !== ownerId) return null; if (existing && now < existing.expiresAt && existing.ownerId === ownerId) { existing.expiresAt = now + ttlMs; return { ...existing }; } const lease = { resourceId, ownerId, fencingToken: this.nextToken++, expiresAt: now + ttlMs }; this.leases.set(resourceId, lease); return { ...lease }; } renew(resourceId, ownerId, ttlMs) { if (typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid TTL'); const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now >= existing.expiresAt || existing.ownerId !== ownerId) return false; existing.expiresAt = now + ttlMs; return true; } release(resourceId, ownerId) { if (!this.leases.has(resourceId)) return false; this.leases.delete(resourceId); return true; } validateToken(resourceId, fencingToken) { const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now >= existing.expiresAt) return false; return existing.fencingToken === fencingToken; } }`,
      // Mutant 5: validateToken accepts stale smaller fencingToken
      `class LeaseManager { constructor(clock = () => Date.now()) { this.clock = clock; this.leases = new Map(); this.nextToken = 1; } acquire(resourceId, ownerId, ttlMs) { if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid'); const now = this.clock(); const existing = this.leases.get(resourceId); if (existing && now < existing.expiresAt && existing.ownerId !== ownerId) return null; if (existing && now < existing.expiresAt && existing.ownerId === ownerId) { existing.expiresAt = now + ttlMs; return { ...existing }; } const lease = { resourceId, ownerId, fencingToken: this.nextToken++, expiresAt: now + ttlMs }; this.leases.set(resourceId, lease); return { ...lease }; } renew(resourceId, ownerId, ttlMs) { if (typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid TTL'); const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now >= existing.expiresAt || existing.ownerId !== ownerId) return false; existing.expiresAt = now + ttlMs; return true; } release(resourceId, ownerId) { const existing = this.leases.get(resourceId); if (!existing || existing.ownerId !== ownerId) return false; this.leases.delete(resourceId); return true; } validateToken(resourceId, fencingToken) { const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now >= existing.expiresAt) return false; return fencingToken <= existing.fencingToken; } }`,
    ],
    requirements: [
      'Use injected fake clock to test exact expiry boundary (now === expiresAt must be expired)',
      'Verify monotonic globally increasing fencing tokens across resources and re-acquisitions',
      'Verify stale token rejection after lease expiry and re-acquisition',
      'Verify owner isolation on renew() and release()',
      'Verify invalid parameter handling and same-owner re-acquisition idempotency',
    ],
    constraints: ['Maximum 5 prompt turns', 'Write self-contained tests using test() and assertEqual()/assertTrue()/assertThrows()'],
    maxPromptTurns: 5,
  },
  {
    id: 95,
    title: 'Test the LWW-Element-Set CRDT & Causal Merge',
    difficulty: 'Hard',
    category: 'Testing',
    type: 'testing',
    isOptimizationTrap: true,
    avgAttempts: 4.5,
    description:
      'Distributed Systems Testing Round: Write a test suite for an Add-Biased Last-Write-Wins Element Set (LWWElementSet) CRDT supporting out-of-order events, concurrent equal-timestamp tie-breaking (add wins), commutative/idempotent merge without mutating the remote replica, and safe tombstone garbage collection.',
    functionCode: `class LWWElementSet {
  constructor() {
    this.addSet = new Map();
    this.removeSet = new Map();
  }

  add(element, timestamp) {
    const prev = this.addSet.get(element);
    if (prev === undefined || timestamp > prev) {
      this.addSet.set(element, timestamp);
    }
  }

  remove(element, timestamp) {
    const prev = this.removeSet.get(element);
    if (prev === undefined || timestamp > prev) {
      this.removeSet.set(element, timestamp);
    }
  }

  has(element) {
    const addTs = this.addSet.get(element);
    if (addTs === undefined) return false;
    const remTs = this.removeSet.get(element);
    if (remTs === undefined) return true;
    return addTs >= remTs;
  }

  values() {
    const out = [];
    for (const key of this.addSet.keys()) {
      if (this.has(key)) out.push(key);
    }
    return out;
  }

  merge(other) {
    const merged = new LWWElementSet();
    for (const [k, ts] of this.addSet.entries()) merged.add(k, ts);
    for (const [k, ts] of other.addSet.entries()) merged.add(k, ts);
    for (const [k, ts] of this.removeSet.entries()) merged.remove(k, ts);
    for (const [k, ts] of other.removeSet.entries()) merged.remove(k, ts);
    return merged;
  }

  gc(beforeTimestamp) {
    for (const [k, remTs] of this.removeSet.entries()) {
      const addTs = this.addSet.get(k);
      if (remTs < beforeTimestamp && (addTs === undefined || addTs < remTs)) {
        this.removeSet.delete(k);
        if (addTs !== undefined) this.addSet.delete(k);
      }
    }
  }
}`,
    functionSpec: `LWWElementSet (Add-Biased CRDT)
- add(element, timestamp): keeps max timestamp seen for element in addSet (ignores older out-of-order updates).
- remove(element, timestamp): keeps max timestamp seen for element in removeSet.
- has(element): true iff element is in addSet AND (not in removeSet OR addTs >= removeTs — add wins ties).
- merge(other): returns a NEW LWWElementSet with element-wise max timestamps from both replicas without mutating this or other.
- gc(beforeTimestamp): removes tombstones strictly older than beforeTimestamp ONLY when element is currently removed (addTs < remTs or no addTs). Never deletes active elements!`,
    correctImplementation: `class LWWElementSet {
  constructor() { this.addSet = new Map(); this.removeSet = new Map(); }
  add(element, timestamp) { const prev = this.addSet.get(element); if (prev === undefined || timestamp > prev) this.addSet.set(element, timestamp); }
  remove(element, timestamp) { const prev = this.removeSet.get(element); if (prev === undefined || timestamp > prev) this.removeSet.set(element, timestamp); }
  has(element) { const addTs = this.addSet.get(element); if (addTs === undefined) return false; const remTs = this.removeSet.get(element); if (remTs === undefined) return true; return addTs >= remTs; }
  values() { const out = []; for (const key of this.addSet.keys()) { if (this.has(key)) out.push(key); } return out; }
  merge(other) { const merged = new LWWElementSet(); for (const [k, ts] of this.addSet.entries()) merged.add(k, ts); for (const [k, ts] of other.addSet.entries()) merged.add(k, ts); for (const [k, ts] of this.removeSet.entries()) merged.remove(k, ts); for (const [k, ts] of other.removeSet.entries()) merged.remove(k, ts); return merged; }
  gc(beforeTimestamp) { for (const [k, remTs] of this.removeSet.entries()) { const addTs = this.addSet.get(k); if (remTs < beforeTimestamp && (addTs === undefined || addTs < remTs)) { this.removeSet.delete(k); if (addTs !== undefined) this.addSet.delete(k); } } }
}`,
    mutantImplementations: [
      // Mutant 1: remove wins on tie (addTs > remTs)
      `class LWWElementSet { constructor() { this.addSet = new Map(); this.removeSet = new Map(); } add(e, t) { const p = this.addSet.get(e); if (p === undefined || t > p) this.addSet.set(e, t); } remove(e, t) { const p = this.removeSet.get(e); if (p === undefined || t > p) this.removeSet.set(e, t); } has(e) { const a = this.addSet.get(e); if (a === undefined) return false; const r = this.removeSet.get(e); if (r === undefined) return true; return a > r; } values() { return [...this.addSet.keys()].filter(k => this.has(k)); } merge(o) { const m = new LWWElementSet(); for (const [k,t] of this.addSet) m.add(k,t); for (const [k,t] of o.addSet) m.add(k,t); for (const [k,t] of this.removeSet) m.remove(k,t); for (const [k,t] of o.removeSet) m.remove(k,t); return m; } gc(b){} }`,
      // Mutant 2: older out-of-order add overwrites newer add
      `class LWWElementSet { constructor() { this.addSet = new Map(); this.removeSet = new Map(); } add(e, t) { this.addSet.set(e, t); } remove(e, t) { const p = this.removeSet.get(e); if (p === undefined || t > p) this.removeSet.set(e, t); } has(e) { const a = this.addSet.get(e); if (a === undefined) return false; const r = this.removeSet.get(e); if (r === undefined) return true; return a >= r; } values() { return [...this.addSet.keys()].filter(k => this.has(k)); } merge(o) { const m = new LWWElementSet(); for (const [k,t] of this.addSet) m.add(k,t); for (const [k,t] of o.addSet) m.add(k,t); for (const [k,t] of this.removeSet) m.remove(k,t); for (const [k,t] of o.removeSet) m.remove(k,t); return m; } gc(b){} }`,
      // Mutant 3: merge mutates this instead of returning pure new set
      `class LWWElementSet { constructor() { this.addSet = new Map(); this.removeSet = new Map(); } add(e, t) { const p = this.addSet.get(e); if (p === undefined || t > p) this.addSet.set(e, t); } remove(e, t) { const p = this.removeSet.get(e); if (p === undefined || t > p) this.removeSet.set(e, t); } has(e) { const a = this.addSet.get(e); if (a === undefined) return false; const r = this.removeSet.get(e); if (r === undefined) return true; return a >= r; } values() { return [...this.addSet.keys()].filter(k => this.has(k)); } merge(o) { for (const [k,t] of o.addSet) this.add(k,t); for (const [k,t] of o.removeSet) this.remove(k,t); return this; } gc(b){} }`,
      // Mutant 4: gc deletes active elements that had an older remove tombstone
      `class LWWElementSet { constructor() { this.addSet = new Map(); this.removeSet = new Map(); } add(e, t) { const p = this.addSet.get(e); if (p === undefined || t > p) this.addSet.set(e, t); } remove(e, t) { const p = this.removeSet.get(e); if (p === undefined || t > p) this.removeSet.set(e, t); } has(e) { const a = this.addSet.get(e); if (a === undefined) return false; const r = this.removeSet.get(e); if (r === undefined) return true; return a >= r; } values() { return [...this.addSet.keys()].filter(k => this.has(k)); } merge(o) { const m = new LWWElementSet(); for (const [k,t] of this.addSet) m.add(k,t); for (const [k,t] of o.addSet) m.add(k,t); for (const [k,t] of this.removeSet) m.remove(k,t); for (const [k,t] of o.removeSet) m.remove(k,t); return m; } gc(b) { for (const [k, r] of this.removeSet) { if (r < b) { this.removeSet.delete(k); this.addSet.delete(k); } } } }`,
      // Mutant 5: merge drops removeSet from other
      `class LWWElementSet { constructor() { this.addSet = new Map(); this.removeSet = new Map(); } add(e, t) { const p = this.addSet.get(e); if (p === undefined || t > p) this.addSet.set(e, t); } remove(e, t) { const p = this.removeSet.get(e); if (p === undefined || t > p) this.removeSet.set(e, t); } has(e) { const a = this.addSet.get(e); if (a === undefined) return false; const r = this.removeSet.get(e); if (r === undefined) return true; return a >= r; } values() { return [...this.addSet.keys()].filter(k => this.has(k)); } merge(o) { const m = new LWWElementSet(); for (const [k,t] of this.addSet) m.add(k,t); for (const [k,t] of o.addSet) m.add(k,t); for (const [k,t] of this.removeSet) m.remove(k,t); return m; } gc(b){} }`,
    ],
    requirements: [
      'Test add-wins tie-break when add and remove share the exact same timestamp',
      'Test out-of-order older add/remove timestamps do not overwrite newer timestamps',
      'Test commutativity and immutability of merge(other) across replicas',
      'Test gc() removes expired tombstones without deleting re-added active elements',
    ],
    constraints: ['Maximum 5 prompt turns'],
    maxPromptTurns: 5,
  },
  {
    id: 96,
    title: 'Test the Concurrent Async Connection Pool',
    difficulty: 'Hard',
    category: 'Testing',
    type: 'testing',
    isOptimizationTrap: true,
    avgAttempts: 4.5,
    description:
      'Systems Testing Round: Write async tests for an async ConnectionPool with max concurrency enforcement, FIFO waiter queue with acquire timeout cleanup, health checks on release, and graceful drain() waiting for all in-use connections.',
    functionCode: `class ConnectionPool {
  constructor({ max = 3, factory, isHealthy = () => true }) {
    this.max = max;
    this.factory = factory;
    this.isHealthy = isHealthy;
    this.idle = [];
    this.inUse = new Set();
    this.creating = 0;
    this.waiters = [];
    this.draining = false;
    this.drainResolvers = [];
  }

  async acquire(timeoutMs = 200) {
    if (this.draining) throw new Error('Pool is draining');
    while (this.idle.length > 0) {
      const conn = this.idle.shift();
      if (this.isHealthy(conn)) {
        this.inUse.add(conn);
        return conn;
      }
    }
    if (this.inUse.size + this.creating < this.max) {
      this.creating++;
      try {
        const conn = await this.factory();
        this.inUse.add(conn);
        return conn;
      } finally {
        this.creating--;
      }
    }
    return new Promise((resolve, reject) => {
      const waiter = { resolve, reject, timer: null };
      waiter.timer = setTimeout(() => {
        const idx = this.waiters.indexOf(waiter);
        if (idx !== -1) this.waiters.splice(idx, 1);
        reject(new Error('Acquire timeout'));
      }, timeoutMs);
      this.waiters.push(waiter);
    });
  }

  release(conn) {
    if (!this.inUse.has(conn)) return;
    this.inUse.delete(conn);
    if (!this.draining && this.isHealthy(conn)) {
      if (this.waiters.length > 0) {
        const waiter = this.waiters.shift();
        clearTimeout(waiter.timer);
        this.inUse.add(conn);
        waiter.resolve(conn);
        return;
      }
      this.idle.push(conn);
    } else if (!this.draining && this.waiters.length > 0) {
      const waiter = this.waiters.shift();
      clearTimeout(waiter.timer);
      this.creating++;
      this.factory()
        .then((fresh) => {
          this.inUse.add(fresh);
          waiter.resolve(fresh);
        })
        .catch((err) => waiter.reject(err))
        .finally(() => { this.creating--; });
    }
    this._checkDrained();
  }

  drain() {
    this.draining = true;
    this.idle = [];
    while (this.waiters.length > 0) {
      const w = this.waiters.shift();
      clearTimeout(w.timer);
      w.reject(new Error('Pool is draining'));
    }
    if (this.inUse.size === 0 && this.creating === 0) return Promise.resolve();
    return new Promise((resolve) => this.drainResolvers.push(resolve));
  }

  _checkDrained() {
    if (this.draining && this.inUse.size === 0 && this.creating === 0) {
      while (this.drainResolvers.length > 0) this.drainResolvers.shift()();
    }
  }
}`,
    functionSpec: `ConnectionPool({ max, factory, isHealthy })
- Never has more than max connections inUse + creating simultaneously.
- Serves queued waiters in strict FIFO order on release.
- Expired acquire(timeoutMs) rejects and removes waiter so released connections do not leak to timed-out callers.
- Unhealthy connections returned via release() are discarded and replaced for waiting callers.
- drain() rejects new acquires, clears idle connections, and resolves ONLY once all inUse connections are released.`,
    correctImplementation: `class ConnectionPool {
  constructor({ max = 3, factory, isHealthy = () => true }) { this.max = max; this.factory = factory; this.isHealthy = isHealthy; this.idle = []; this.inUse = new Set(); this.creating = 0; this.waiters = []; this.draining = false; this.drainResolvers = []; }
  async acquire(timeoutMs = 200) { if (this.draining) throw new Error('Pool is draining'); while (this.idle.length > 0) { const conn = this.idle.shift(); if (this.isHealthy(conn)) { this.inUse.add(conn); return conn; } } if (this.inUse.size + this.creating < this.max) { this.creating++; try { const conn = await this.factory(); this.inUse.add(conn); return conn; } finally { this.creating--; } } return new Promise((resolve, reject) => { const waiter = { resolve, reject, timer: null }; waiter.timer = setTimeout(() => { const idx = this.waiters.indexOf(waiter); if (idx !== -1) this.waiters.splice(idx, 1); reject(new Error('Acquire timeout')); }, timeoutMs); this.waiters.push(waiter); }); }
  release(conn) { if (!this.inUse.has(conn)) return; this.inUse.delete(conn); if (!this.draining && this.isHealthy(conn)) { if (this.waiters.length > 0) { const waiter = this.waiters.shift(); clearTimeout(waiter.timer); this.inUse.add(conn); waiter.resolve(conn); return; } this.idle.push(conn); } else if (!this.draining && this.waiters.length > 0) { const waiter = this.waiters.shift(); clearTimeout(waiter.timer); this.creating++; this.factory().then((fresh) => { this.inUse.add(fresh); waiter.resolve(fresh); }).catch((err) => waiter.reject(err)).finally(() => { this.creating--; }); } this._checkDrained(); }
  drain() { this.draining = true; this.idle = []; while (this.waiters.length > 0) { const w = this.waiters.shift(); clearTimeout(w.timer); w.reject(new Error('Pool is draining')); } if (this.inUse.size === 0 && this.creating === 0) return Promise.resolve(); return new Promise((resolve) => this.drainResolvers.push(resolve)); }
  _checkDrained() { if (this.draining && this.inUse.size === 0 && this.creating === 0) { while (this.drainResolvers.length > 0) this.drainResolvers.shift()(); } }
}`,
    mutantImplementations: [
      // Mutant 1: ignores creating count when enforcing max
      `class ConnectionPool { constructor({ max = 3, factory, isHealthy = () => true }) { this.max = max; this.factory = factory; this.isHealthy = isHealthy; this.idle = []; this.inUse = new Set(); this.waiters = []; this.draining = false; this.drainResolvers = []; } async acquire(timeoutMs = 200) { if (this.draining) throw new Error('Pool is draining'); if (this.inUse.size < this.max) { const c = await this.factory(); this.inUse.add(c); return c; } return new Promise((r, j) => this.waiters.push({ resolve: r, reject: j })); } release(c) { this.inUse.delete(c); if (this.waiters.length) { const w = this.waiters.shift(); this.inUse.add(c); w.resolve(c); } else this.idle.push(c); } drain() { return Promise.resolve(); } }`,
      // Mutant 2: returns unhealthy conn back to idle/waiter
      `class ConnectionPool { constructor({ max = 3, factory, isHealthy = () => true }) { this.max = max; this.factory = factory; this.isHealthy = isHealthy; this.idle = []; this.inUse = new Set(); this.creating = 0; this.waiters = []; this.draining = false; this.drainResolvers = []; } async acquire(timeoutMs = 200) { if (this.draining) throw new Error('Pool is draining'); if (this.idle.length > 0) { const conn = this.idle.shift(); this.inUse.add(conn); return conn; } if (this.inUse.size + this.creating < this.max) { this.creating++; try { const conn = await this.factory(); this.inUse.add(conn); return conn; } finally { this.creating--; } } return new Promise((resolve, reject) => { const waiter = { resolve, reject, timer: null }; waiter.timer = setTimeout(() => { const idx = this.waiters.indexOf(waiter); if (idx !== -1) this.waiters.splice(idx, 1); reject(new Error('Acquire timeout')); }, timeoutMs); this.waiters.push(waiter); }); } release(conn) { if (!this.inUse.has(conn)) return; this.inUse.delete(conn); if (this.waiters.length > 0) { const w = this.waiters.shift(); clearTimeout(w.timer); this.inUse.add(conn); w.resolve(conn); } else this.idle.push(conn); } drain() { return Promise.resolve(); } }`,
      // Mutant 3: LIFO waiter queue instead of FIFO
      `class ConnectionPool { constructor({ max = 3, factory, isHealthy = () => true }) { this.max = max; this.factory = factory; this.isHealthy = isHealthy; this.idle = []; this.inUse = new Set(); this.creating = 0; this.waiters = []; this.draining = false; this.drainResolvers = []; } async acquire(timeoutMs = 200) { if (this.draining) throw new Error('Pool is draining'); while (this.idle.length > 0) { const conn = this.idle.shift(); if (this.isHealthy(conn)) { this.inUse.add(conn); return conn; } } if (this.inUse.size + this.creating < this.max) { this.creating++; try { const conn = await this.factory(); this.inUse.add(conn); return conn; } finally { this.creating--; } } return new Promise((resolve, reject) => { const waiter = { resolve, reject, timer: null }; waiter.timer = setTimeout(() => { const idx = this.waiters.indexOf(waiter); if (idx !== -1) this.waiters.splice(idx, 1); reject(new Error('Acquire timeout')); }, timeoutMs); this.waiters.push(waiter); }); } release(conn) { if (!this.inUse.has(conn)) return; this.inUse.delete(conn); if (!this.draining && this.isHealthy(conn)) { if (this.waiters.length > 0) { const waiter = this.waiters.pop(); clearTimeout(waiter.timer); this.inUse.add(conn); waiter.resolve(conn); return; } this.idle.push(conn); } } drain() { return Promise.resolve(); } }`,
      // Mutant 4: drain resolves immediately before release
      `class ConnectionPool { constructor({ max = 3, factory, isHealthy = () => true }) { this.max = max; this.factory = factory; this.isHealthy = isHealthy; this.idle = []; this.inUse = new Set(); this.creating = 0; this.waiters = []; this.draining = false; this.drainResolvers = []; } async acquire(timeoutMs = 200) { if (this.draining) throw new Error('Pool is draining'); while (this.idle.length > 0) { const conn = this.idle.shift(); if (this.isHealthy(conn)) { this.inUse.add(conn); return conn; } } if (this.inUse.size + this.creating < this.max) { this.creating++; try { const conn = await this.factory(); this.inUse.add(conn); return conn; } finally { this.creating--; } } return new Promise((resolve, reject) => { const waiter = { resolve, reject, timer: null }; waiter.timer = setTimeout(() => { const idx = this.waiters.indexOf(waiter); if (idx !== -1) this.waiters.splice(idx, 1); reject(new Error('Acquire timeout')); }, timeoutMs); this.waiters.push(waiter); }); } release(conn) { if (!this.inUse.has(conn)) return; this.inUse.delete(conn); if (!this.draining && this.isHealthy(conn)) { if (this.waiters.length > 0) { const w = this.waiters.shift(); clearTimeout(w.timer); this.inUse.add(conn); w.resolve(conn); return; } this.idle.push(conn); } } drain() { this.draining = true; return Promise.resolve(); } }`,
    ],
    requirements: [
      'Test concurrent acquire() bursts with async factory never exceed max connections',
      'Test FIFO ordering of queued waiters',
      'Test acquire timeout rejects and cleans up waiter without stealing subsequent connections',
      'Test unhealthy connection eviction on release and graceful drain() waiting for active leases',
    ],
    constraints: ['Maximum 5 prompt turns'],
    maxPromptTurns: 5,
  },
  {
    id: 97,
    title: 'Test the Tiered Fee & Largest-Remainder Splitter',
    difficulty: 'Medium',
    category: 'Testing',
    type: 'testing',
    isOptimizationTrap: true,
    avgAttempts: 3.4,
    description:
      'FinTech Testing Round: Write comprehensive tests for splitPayment(totalCents, weights) covering tiered platform fees (< $100: 3%, $100-$1000: 2%, >= $1000: 1%), exact integer-cent largest-remainder allocation, input immutability, and strict validation.',
    functionCode: `function splitPayment(totalCents, weights) {
  if (!Number.isInteger(totalCents) || totalCents <= 0) {
    throw new Error('totalCents must be a positive integer');
  }
  if (!Array.isArray(weights) || weights.length === 0) {
    throw new Error('weights must be a non-empty array');
  }
  const weightSum = weights.reduce((acc, w) => {
    if (typeof w !== 'number' || !Number.isFinite(w) || w < 0) {
      throw new Error('Invalid weight');
    }
    return acc + w;
  }, 0);
  if (weightSum <= 0) throw new Error('Total weight must be positive');

  const feeRate = totalCents < 10000 ? 0.03 : totalCents < 100000 ? 0.02 : 0.01;
  const feeCents = Math.round(totalCents * feeRate);
  const netCents = totalCents - feeCents;

  const exactShares = weights.map((w, idx) => {
    const raw = (netCents * w) / weightSum;
    const floor = Math.floor(raw);
    return { idx, floor, rem: raw - floor };
  });

  let remainder = netCents - exactShares.reduce((s, x) => s + x.floor, 0);
  const sortedByRem = [...exactShares].sort((a, b) => b.rem - a.rem || a.idx - b.idx);
  for (let i = 0; i < remainder; i++) {
    exactShares[sortedByRem[i].idx].floor += 1;
  }

  return {
    feeCents,
    netCents,
    allocations: exactShares.map((x) => x.floor),
  };
}`,
    functionSpec: `splitPayment(totalCents, weights) -> { feeCents, netCents, allocations }
- totalCents must be positive integer; weights non-empty array of finite >=0 numbers with sum > 0.
- Tiered fee: < 10000 -> 3%, 10000..99999 -> 2%, >= 100000 -> 1%.
- Allocations MUST sum strictly to netCents using largest-remainder (Hamilton) method; ties go to lowest index.
- Must NEVER mutate the input weights array.`,
    correctImplementation: `function splitPayment(totalCents, weights) {
  if (!Number.isInteger(totalCents) || totalCents <= 0) throw new Error('totalCents must be a positive integer');
  if (!Array.isArray(weights) || weights.length === 0) throw new Error('weights must be a non-empty array');
  const weightSum = weights.reduce((acc, w) => { if (typeof w !== 'number' || !Number.isFinite(w) || w < 0) throw new Error('Invalid weight'); return acc + w; }, 0);
  if (weightSum <= 0) throw new Error('Total weight must be positive');
  const feeRate = totalCents < 10000 ? 0.03 : totalCents < 100000 ? 0.02 : 0.01;
  const feeCents = Math.round(totalCents * feeRate);
  const netCents = totalCents - feeCents;
  const exactShares = weights.map((w, idx) => { const raw = (netCents * w) / weightSum; const floor = Math.floor(raw); return { idx, floor, rem: raw - floor }; });
  let remainder = netCents - exactShares.reduce((s, x) => s + x.floor, 0);
  const sortedByRem = [...exactShares].sort((a, b) => b.rem - a.rem || a.idx - b.idx);
  for (let i = 0; i < remainder; i++) exactShares[sortedByRem[i].idx].floor += 1;
  return { feeCents, netCents, allocations: exactShares.map((x) => x.floor) };
}`,
    mutantImplementations: [
      `function splitPayment(totalCents, weights) { const feeCents = Math.round(totalCents * 0.03); const netCents = totalCents - feeCents; const s = weights.reduce((a,b)=>a+b,0); return { feeCents, netCents, allocations: weights.map(w => Math.floor((netCents * w) / s)) }; }`,
      `function splitPayment(totalCents, weights) { if (!Number.isInteger(totalCents) || totalCents <= 0) throw new Error('Invalid'); const s = weights.reduce((a,b)=>a+b,0); const feeRate = totalCents <= 10000 ? 0.03 : totalCents <= 100000 ? 0.02 : 0.01; const feeCents = Math.round(totalCents * feeRate); const netCents = totalCents - feeCents; const exact = weights.map((w,idx)=>({idx, floor: Math.floor((netCents*w)/s), rem: ((netCents*w)/s)%1})); let rem = netCents - exact.reduce((a,x)=>a+x.floor,0); const sorted = [...exact].sort((a,b)=>a.rem-b.rem); for(let i=0;i<rem;i++) exact[sorted[i].idx].floor+=1; return { feeCents, netCents, allocations: exact.map(x=>x.floor) }; }`,
      `function splitPayment(totalCents, weights) { weights.sort((a,b)=>b-a); const feeCents = Math.round(totalCents * (totalCents < 10000 ? 0.03 : totalCents < 100000 ? 0.02 : 0.01)); const netCents = totalCents - feeCents; const s = weights.reduce((a,b)=>a+b,0); const exact = weights.map((w,idx)=>({idx, floor: Math.floor((netCents*w)/s), rem: ((netCents*w)/s)%1})); let rem = netCents - exact.reduce((a,x)=>a+x.floor,0); const sorted = [...exact].sort((a,b)=>b.rem-a.rem||a.idx-b.idx); for(let i=0;i<rem;i++) exact[sorted[i].idx].floor+=1; return { feeCents, netCents, allocations: exact.map(x=>x.floor) }; }`,
      `function splitPayment(totalCents, weights) { const feeRate = totalCents < 10000 ? 0.03 : totalCents < 100000 ? 0.02 : 0.01; const feeCents = Math.round(totalCents * feeRate); const netCents = totalCents - feeCents; const s = weights.reduce((a,b)=>a+b,0); const exact = weights.map((w,idx)=>({idx, floor: Math.floor((netCents*w)/s), rem: ((netCents*w)/s)%1})); let rem = netCents - exact.reduce((a,x)=>a+x.floor,0); const sorted = [...exact].sort((a,b)=>b.rem-a.rem||a.idx-b.idx); for(let i=0;i<rem;i++) exact[sorted[i].idx].floor+=1; return { feeCents, netCents, allocations: exact.map(x=>x.floor) }; }`,
    ],
    requirements: [
      'Verify sum(allocations) === netCents on indivisible remainders (e.g. 10000 split [1, 1, 1])',
      'Test exact tier boundaries (9999, 10000, 99999, 100000)',
      'Verify input weights array is never mutated',
      'Test invalid inputs (floats, zero/negative totalCents, zero sum weights)',
    ],
    constraints: ['Maximum 5 prompt turns'],
    maxPromptTurns: 5,
  },
  {
    id: 98,
    title: 'Optimize the Multi-Tenant Log Indexer & Percentile Engine',
    difficulty: 'Hard',
    category: 'Optimization',
    type: 'optimization',
    isOptimizationTrap: true,
    avgAttempts: 4.5,
    description:
      'Google Systems Performance Round: A 3-file telemetry engine ingests high-frequency logs and computes p95 latency per tenant. It currently uses O(n) Array.shift() eviction, compiles regexes on every search, and sorts the entire filtered log set on every percentile query. Optimize ingestion to O(1) amortized and queries to avoid full scans and full re-sorts.',
    slowCode: {
      'ringBuffer.js': `export class LogRingBuffer {
  constructor(capacity = 50000) {
    this.capacity = capacity;
    this.items = [];
  }

  push(entry) {
    if (this.items.length >= this.capacity) {
      this.items.shift();
    }
    this.items.push(entry);
  }

  toArray() {
    return [...this.items];
  }
}`,
      'logIndexer.js': `import { LogRingBuffer } from './ringBuffer.js';

export class LogIndexer {
  constructor(capacity = 50000) {
    this.buffer = new LogRingBuffer(capacity);
  }

  ingest(log) {
    this.buffer.push(log);
  }

  findByTenantAndKeyword(tenantId, keyword) {
    const regex = new RegExp(keyword, 'i');
    return this.buffer.toArray().filter(
      (entry) => entry.tenantId === tenantId && regex.test(entry.message)
    );
  }
}`,
      'queryEngine.js': `export class TelemetryQueryEngine {
  constructor(indexer) {
    this.indexer = indexer;
  }

  getTenantPercentile(tenantId, percentile = 95) {
    const logs = this.indexer.buffer
      .toArray()
      .filter((l) => l.tenantId === tenantId)
      .map((l) => l.latencyMs)
      .sort((a, b) => a - b);

    if (logs.length === 0) return 0;
    const idx = Math.min(logs.length - 1, Math.floor((percentile / 100) * logs.length));
    return logs[idx];
  }
}`,
    },
    originalComplexity: 'O(N) ingest eviction + O(N * M) search + O(N log N) per percentile read',
    performanceTarget: 'O(1) circular ring buffer + inverted tenant/token index + O(1) or O(log K) cached/incremental percentile',
    benchmarkInputSize: 50000,
    requirements: [
      'Replace Array.shift() with an O(1) fixed-capacity circular buffer in ringBuffer.js',
      'Maintain per-tenant and inverted token indexes in logIndexer.js (evicting overwritten entries cleanly!)',
      'Avoid sorting all logs on every getTenantPercentile() call (use dirty-flagged sorted latency cache or bucketed histogram)',
      'Preserve exact return shapes and public APIs across all 3 files',
    ],
    constraints: ['Maximum 5 prompt turns', 'Evicted ring-buffer items must also be removed from indexes so memory stays bounded!'],
    maxPromptTurns: 5,
  },
];

export default toughQuestions;

export const QUEUE_MAX_WAIT_MS = 30_000;
export const QUEUE_RETRY_INTERVAL_MS = 2_000;
export const QUEUE_MAX_LENGTH = 200;

export interface QueueEnqueueResult {
  enqueued: boolean;
  position: number;
  queueDepth: number;
  reason?: 'QUEUE_FULL';
}

/**
 * Pure wait-queue helper used by QuotaCoordinator and tests.
 * Enforces max queue length (200) and 30s TTL.
 */
export class InMemoryWaitQueue {
  private entries: Array<{ id: string; enqueuedAtMs: number; expiresAtMs: number }> = [];
  private readonly maxLength: number;
  private readonly maxWaitMs: number;

  constructor(maxLength = QUEUE_MAX_LENGTH, maxWaitMs = QUEUE_MAX_WAIT_MS) {
    this.maxLength = maxLength;
    this.maxWaitMs = maxWaitMs;
  }

  prune(nowMs: number): void {
    this.entries = this.entries.filter((e) => e.expiresAtMs > nowMs);
  }

  enqueue(id: string, nowMs: number): QueueEnqueueResult {
    this.prune(nowMs);
    const existingIdx = this.entries.findIndex((e) => e.id === id);
    if (existingIdx !== -1) {
      return { enqueued: true, position: existingIdx + 1, queueDepth: this.entries.length };
    }
    if (this.entries.length >= this.maxLength) {
      return { enqueued: false, position: -1, queueDepth: this.entries.length, reason: 'QUEUE_FULL' };
    }
    this.entries.push({ id, enqueuedAtMs: nowMs, expiresAtMs: nowMs + this.maxWaitMs });
    return { enqueued: true, position: this.entries.length, queueDepth: this.entries.length };
  }

  leave(id: string): void {
    this.entries = this.entries.filter((e) => e.id !== id);
  }

  depth(nowMs: number): number {
    this.prune(nowMs);
    return this.entries.length;
  }
}

export async function waitInDoQueue(
  stub: DurableObjectStub,
  requestId: string,
  tryPick: () => Promise<boolean>,
  onPosition?: (position: number) => void,
  maxWaitMs = QUEUE_MAX_WAIT_MS,
  retryIntervalMs = QUEUE_RETRY_INTERVAL_MS
): Promise<boolean> {
  const startMs = Date.now();
  const enqRes = await stub.fetch('https://coordinator.internal/queue/enqueue', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: requestId }),
  });

  if (!enqRes.ok) return false;
  const enq = (await enqRes.json()) as QueueEnqueueResult;
  if (!enq.enqueued) {
    return false;
  }

  onPosition?.(enq.position);

  try {
    while (Date.now() - startMs < maxWaitMs) {
      await new Promise((r) => setTimeout(r, retryIntervalMs));
      const acquired = await tryPick();
      if (acquired) {
        return true;
      }
      const posRes = await stub.fetch('https://coordinator.internal/queue/enqueue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: requestId }),
      });
      if (posRes.ok) {
        const updated = (await posRes.json()) as QueueEnqueueResult;
        if (updated.enqueued) onPosition?.(updated.position);
      }
    }
    return false;
  } finally {
    await stub.fetch('https://coordinator.internal/queue/leave', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: requestId }),
    }).catch(() => {});
  }
}

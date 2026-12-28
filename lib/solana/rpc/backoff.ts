// Detects RPC rate-limit (429) or temporary network errors and retries them
// with exponential backoff, cancelling immediately if the request is aborted.

export interface RpcBackoffOptions {
  maxAttempts?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  signal?: AbortSignal;
}

export function isAbortError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const maybe = err as { name?: unknown; code?: unknown };
  return maybe.name === "AbortError" || maybe.code === "ABORT_ERR";
}

export function isRateLimitOrTransientRpcError(err: unknown): boolean {
  if (isAbortError(err)) return false;

  if (err && typeof err === "object") {
    const context = (err as { context?: { statusCode?: unknown } }).context;
    const status = context?.statusCode;
    if (status === 429 || status === 502 || status === 503 || status === 504) {
      return true;
    }
  }

  const text = err instanceof Error ? err.message : String(err);
  return /\b(429|too many requests|rate limit|502|503|504|timed out|econnreset)\b/i.test(
    text,
  );
}

function abortableSleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(
      signal.reason instanceof Error
        ? signal.reason
        : new DOMException("Aborted", "AbortError"),
    );
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(
        signal?.reason instanceof Error
          ? signal.reason
          : new DOMException("Aborted", "AbortError"),
      );
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export async function withRpcBackoff<T>(
  operation: () => Promise<T>,
  options: RpcBackoffOptions = {},
): Promise<T> {
  const maxAttempts = Math.max(1, options.maxAttempts ?? 4);
  const baseDelayMs = options.baseDelayMs ?? 450;
  const maxDelayMs = options.maxDelayMs ?? 5_000;
  const { signal } = options;

  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (signal?.aborted) {
      throw signal.reason instanceof Error
        ? signal.reason
        : new DOMException("Aborted", "AbortError");
    }

    try {
      return await operation();
    } catch (err) {
      lastError = err;
      if (attempt >= maxAttempts || !isRateLimitOrTransientRpcError(err)) {
        throw err;
      }

      const expDelay = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
      const jitter = Math.floor(expDelay * 0.2 * Math.random());
      await abortableSleep(expDelay + jitter, signal);
    }
  }

  throw lastError;
}

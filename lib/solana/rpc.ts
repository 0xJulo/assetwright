import {
  address,
  getBase64Encoder,
  getI64Decoder,
  getStructDecoder,
  getU64Decoder,
  type Address,
  type GetAccountInfoApi,
  type GetGenesisHashApi,
  type GetMultipleAccountsApi,
  type Rpc,
} from "@solana/kit";

// ---------------------------------------------------------------------------
// Devnet Cluster Lock Constants (GR-02)
// ---------------------------------------------------------------------------

export const SOLANA_DEVNET_CHAIN = "solana:devnet" as const;
export const PUBLIC_DEVNET_RPC_URL = "https://api.devnet.solana.com";
export const EXPECTED_DEVNET_GENESIS_HASH =
  "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";

export const SYSVAR_CLOCK_ADDRESS = address(
  "SysvarC1ock11111111111111111111111111111111",
);

const MAX_MULTIPLE_ACCOUNTS_CHUNK = 100;
const CLOCK_ACCOUNT_BYTE_LENGTH = 40;

const base64Encoder = getBase64Encoder();

const clockSysvarDecoder = getStructDecoder([
  ["slot", getU64Decoder()],
  ["epochStartTimestamp", getI64Decoder()],
  ["epoch", getU64Decoder()],
  ["leaderScheduleEpoch", getU64Decoder()],
  ["unixTimestamp", getI64Decoder()],
]);

export function resolveDevnetRpcUrl(
  envUrl = process.env.NEXT_PUBLIC_SOLANA_DEVNET_RPC_URL,
): string {
  const candidate = envUrl?.trim();
  if (!candidate) return PUBLIC_DEVNET_RPC_URL;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return candidate;
    }
  } catch {
    // Fall back to public Devnet RPC if the configured URL is malformed.
  }

  return PUBLIC_DEVNET_RPC_URL;
}

export function devnetExplorerAddressUrl(addr: string): string {
  return `https://explorer.solana.com/address/${encodeURIComponent(addr)}?cluster=devnet`;
}

export function devnetExplorerTxUrl(signature: string): string {
  return `https://explorer.solana.com/tx/${encodeURIComponent(signature)}?cluster=devnet`;
}

// ---------------------------------------------------------------------------
// Rate-Limit Backoff & Abort Handling (RT-18, GR-03)
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Boot-Time Devnet Genesis Hash Lock (GR-02, RT-12)
// ---------------------------------------------------------------------------

export type GenesisLockState =
  | { status: "checking"; rpcUrl: string }
  | { status: "verified"; genesisHash: string; rpcUrl: string }
  | { status: "mismatch"; expected: string; actual: string; rpcUrl: string }
  | { status: "error"; message: string; rpcUrl: string };

export async function verifyDevnetGenesisHash(
  rpc: Rpc<GetGenesisHashApi>,
  rpcUrl: string,
  options: { signal?: AbortSignal } = {},
): Promise<GenesisLockState> {
  try {
    const actual = await withRpcBackoff(
      () => rpc.getGenesisHash().send({ abortSignal: options.signal }),
      { maxAttempts: 3, signal: options.signal },
    );

    if (actual === EXPECTED_DEVNET_GENESIS_HASH) {
      return { status: "verified", genesisHash: actual, rpcUrl };
    }

    return {
      status: "mismatch",
      expected: EXPECTED_DEVNET_GENESIS_HASH,
      actual,
      rpcUrl,
    };
  } catch (err) {
    if (isAbortError(err)) throw err;
    return {
      status: "error",
      message:
        err instanceof Error
          ? err.message
          : "Unable to verify Solana Devnet genesis hash.",
      rpcUrl,
    };
  }
}

export function assertDevnetWritesAllowed(state: GenesisLockState): void {
  if (state.status === "verified") return;

  if (state.status === "mismatch") {
    throw new Error(
      `Writes are blocked: configured RPC endpoint is not Solana Devnet (expected genesis ${state.expected}, got ${state.actual}).`,
    );
  }

  if (state.status === "checking") {
    throw new Error(
      "Writes are temporarily paused while Assetwright verifies the Solana Devnet genesis hash.",
    );
  }

  throw new Error(
    `Writes are blocked until Devnet RPC verification succeeds: ${state.message}`,
  );
}

// ---------------------------------------------------------------------------
// Coalesced Multi-Account Reader (RT-16, RT-18, GR-03)
// ---------------------------------------------------------------------------

export interface RawAccountInfo {
  address: Address;
  data: Uint8Array;
  executable: boolean;
  lamports: bigint;
  owner: Address;
  space: bigint;
}

export interface FetchAccountsOptions {
  commitment?: "processed" | "confirmed" | "finalized";
  minContextSlot?: bigint;
  signal?: AbortSignal;
}

export interface MultipleAccountsResult {
  contextSlot: bigint;
  accounts: Map<Address, RawAccountInfo | null>;
}

export async function fetchMultipleRawAccounts(
  rpc: Rpc<GetMultipleAccountsApi>,
  addresses: readonly Address[],
  options: FetchAccountsOptions = {},
): Promise<MultipleAccountsResult> {
  const uniqueAddresses = Array.from(new Set(addresses));
  const accounts = new Map<Address, RawAccountInfo | null>();

  if (uniqueAddresses.length === 0) {
    return { contextSlot: 0n, accounts };
  }

  const commitment = options.commitment ?? "confirmed";
  let highestSlot = 0n;

  for (let i = 0; i < uniqueAddresses.length; i += MAX_MULTIPLE_ACCOUNTS_CHUNK) {
    const chunk = uniqueAddresses.slice(i, i + MAX_MULTIPLE_ACCOUNTS_CHUNK);

    const response = await withRpcBackoff(
      () =>
        rpc
          .getMultipleAccounts(chunk, {
            commitment,
            encoding: "base64",
            ...(options.minContextSlot !== undefined
              ? { minContextSlot: options.minContextSlot }
              : {}),
          })
          .send({ abortSignal: options.signal }),
      { signal: options.signal },
    );

    const slot = BigInt(response.context.slot);
    if (slot > highestSlot) highestSlot = slot;

    chunk.forEach((addr, idx) => {
      const entry = response.value[idx];
      if (!entry) {
        accounts.set(addr, null);
        return;
      }

      const bytes = new Uint8Array(base64Encoder.encode(entry.data[0]));
      accounts.set(addr, {
        address: addr,
        data: bytes,
        executable: entry.executable,
        lamports: BigInt(entry.lamports),
        owner: entry.owner,
        space: BigInt(entry.space),
      });
    });
  }

  return { contextSlot: highestSlot, accounts };
}

// ---------------------------------------------------------------------------
// On-Chain Clock Sysvar Reader (RT-09)
// ---------------------------------------------------------------------------

export interface SolanaClockState {
  slot: bigint;
  epochStartTimestamp: bigint;
  epoch: bigint;
  leaderScheduleEpoch: bigint;
  unixTimestamp: bigint;
}

export function decodeClockSysvarData(bytes: Uint8Array): SolanaClockState {
  if (bytes.length < CLOCK_ACCOUNT_BYTE_LENGTH) {
    throw new Error(
      `Invalid Clock sysvar account data: expected at least ${CLOCK_ACCOUNT_BYTE_LENGTH} bytes, got ${bytes.length}.`,
    );
  }
  return clockSysvarDecoder.decode(bytes);
}

export async function fetchDevnetClock(
  rpc: Rpc<GetAccountInfoApi>,
  options: FetchAccountsOptions = {},
): Promise<{ contextSlot: bigint; clock: SolanaClockState }> {
  const response = await withRpcBackoff(
    () =>
      rpc
        .getAccountInfo(SYSVAR_CLOCK_ADDRESS, {
          commitment: options.commitment ?? "confirmed",
          encoding: "base64",
          ...(options.minContextSlot !== undefined
            ? { minContextSlot: options.minContextSlot }
            : {}),
        })
        .send({ abortSignal: options.signal }),
    { signal: options.signal },
  );

  if (!response.value) {
    throw new Error("Solana Clock sysvar account not found on RPC.");
  }

  const bytes = new Uint8Array(base64Encoder.encode(response.value.data[0]));
  return {
    contextSlot: BigInt(response.context.slot),
    clock: decodeClockSysvarData(bytes),
  };
}

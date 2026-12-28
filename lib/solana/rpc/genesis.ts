// Checks the RPC endpoint's genesis hash on startup to confirm it is Solana
// Devnet, and hard-blocks all write transactions if it does not match.

import type { GetGenesisHashApi, Rpc } from "@solana/kit";
import { isAbortError, withRpcBackoff } from "./backoff";
import { EXPECTED_DEVNET_GENESIS_HASH } from "./config";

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

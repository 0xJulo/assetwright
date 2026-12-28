// Fetches multiple Solana accounts in batched RPC calls (up to 100 at a time),
// deduplicating addresses and decoding raw base64 account bytes.

import {
  getBase64Encoder,
  type Address,
  type GetMultipleAccountsApi,
  type Rpc,
} from "@solana/kit";
import { withRpcBackoff } from "./backoff";

const MAX_MULTIPLE_ACCOUNTS_CHUNK = 100;
const base64Encoder = getBase64Encoder();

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

// Decodes and fetches Solana's on-chain Clock sysvar so yield and interest
// previews use the blockchain's timestamp instead of the local device clock.

import {
  getBase64Encoder,
  getI64Decoder,
  getStructDecoder,
  getU64Decoder,
  type GetAccountInfoApi,
  type Rpc,
} from "@solana/kit";
import type { FetchAccountsOptions } from "./accounts";
import { withRpcBackoff } from "./backoff";
import { SYSVAR_CLOCK_ADDRESS } from "./config";

const CLOCK_ACCOUNT_BYTE_LENGTH = 40;
const base64Encoder = getBase64Encoder();

const clockSysvarDecoder = getStructDecoder([
  ["slot", getU64Decoder()],
  ["epochStartTimestamp", getI64Decoder()],
  ["epoch", getU64Decoder()],
  ["leaderScheduleEpoch", getU64Decoder()],
  ["unixTimestamp", getI64Decoder()],
]);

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

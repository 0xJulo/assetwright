import { describe, expect, test } from "bun:test";
import { address, getBase64Decoder } from "@solana/kit";
import {
  EXPECTED_DEVNET_GENESIS_HASH,
  PUBLIC_DEVNET_RPC_URL,
  assertDevnetWritesAllowed,
  decodeClockSysvarData,
  devnetExplorerAddressUrl,
  devnetExplorerTxUrl,
  fetchMultipleRawAccounts,
  resolveDevnetRpcUrl,
  verifyDevnetGenesisHash,
  withRpcBackoff,
} from "@/lib/solana/rpc";

const base64Decoder = getBase64Decoder();

describe("Devnet RPC & Cluster Lock (lib/solana/rpc.ts)", () => {
  test("resolveDevnetRpcUrl falls back to public Devnet on empty or invalid URL", () => {
    expect(resolveDevnetRpcUrl(undefined)).toBe(PUBLIC_DEVNET_RPC_URL);
    expect(resolveDevnetRpcUrl("   ")).toBe(PUBLIC_DEVNET_RPC_URL);
    expect(resolveDevnetRpcUrl("javascript:alert(1)")).toBe(
      PUBLIC_DEVNET_RPC_URL,
    );
    expect(resolveDevnetRpcUrl("https://devnet.helius-rpc.com/?api-key=test")).toBe(
      "https://devnet.helius-rpc.com/?api-key=test",
    );
  });

  test("explorer URLs are strictly locked to Devnet", () => {
    expect(devnetExplorerAddressUrl("Mint111")).toBe(
      "https://explorer.solana.com/address/Mint111?cluster=devnet",
    );
    expect(devnetExplorerTxUrl("Sig222")).toBe(
      "https://explorer.solana.com/tx/Sig222?cluster=devnet",
    );
  });

  test("verifyDevnetGenesisHash verifies Devnet and flags Mainnet mismatch", async () => {
    const devnetRpc = {
      getGenesisHash: () => ({
        send: async () => EXPECTED_DEVNET_GENESIS_HASH,
      }),
    };
    const verified = await verifyDevnetGenesisHash(
      devnetRpc as never,
      PUBLIC_DEVNET_RPC_URL,
    );
    expect(verified.status).toBe("verified");
    expect(() => assertDevnetWritesAllowed(verified)).not.toThrow();

    const mainnetRpc = {
      getGenesisHash: () => ({
        send: async () => "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d",
      }),
    };
    const mismatch = await verifyDevnetGenesisHash(
      mainnetRpc as never,
      "https://api.mainnet-beta.solana.com",
    );
    expect(mismatch.status).toBe("mismatch");
    expect(() => assertDevnetWritesAllowed(mismatch)).toThrow(
      /not Solana Devnet/i,
    );
  });

  test("withRpcBackoff retries 429 rate limits and respects AbortSignal", async () => {
    let attempts = 0;
    const result = await withRpcBackoff(
      async () => {
        attempts += 1;
        if (attempts < 3) {
          throw { context: { statusCode: 429 }, message: "Too Many Requests" };
        }
        return "ok";
      },
      { maxAttempts: 4, baseDelayMs: 5, maxDelayMs: 20 },
    );
    expect(result).toBe("ok");
    expect(attempts).toBe(3);

    // Non-transient error should fail immediately without retrying
    let nonTransientAttempts = 0;
    await expect(
      withRpcBackoff(
        async () => {
          nonTransientAttempts += 1;
          throw new Error("Invalid mint account");
        },
        { maxAttempts: 4, baseDelayMs: 5 },
      ),
    ).rejects.toThrow("Invalid mint account");
    expect(nonTransientAttempts).toBe(1);

    // Aborted signal should stop immediately
    const controller = new AbortController();
    controller.abort();
    await expect(
      withRpcBackoff(async () => "never", { signal: controller.signal }),
    ).rejects.toThrow();
  });

  test("decodeClockSysvarData decodes 40-byte Clock layout and rejects short buffers", () => {
    const buf = new ArrayBuffer(40);
    const view = new DataView(buf);
    view.setBigUint64(0, 500_000_000n, true); // slot
    view.setBigInt64(8, 1_798_000_000n, true); // epochStartTimestamp
    view.setBigUint64(16, 1245n, true); // epoch
    view.setBigUint64(24, 1246n, true); // leaderScheduleEpoch
    view.setBigInt64(32, 1_798_444_230n, true); // unixTimestamp

    const clock = decodeClockSysvarData(new Uint8Array(buf));
    expect(clock).toEqual({
      slot: 500_000_000n,
      epochStartTimestamp: 1_798_000_000n,
      epoch: 1245n,
      leaderScheduleEpoch: 1246n,
      unixTimestamp: 1_798_444_230n,
    });

    expect(() => decodeClockSysvarData(new Uint8Array(12))).toThrow(
      /expected at least 40 bytes/i,
    );
  });

  test("fetchMultipleRawAccounts dedupes addresses and passes minContextSlot", async () => {
    const seenCalls: Array<{ count: number; minContextSlot?: bigint }> = [];
    const owner = address("TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb");
    const a1 = address("1443UtWsGtb9zZT69wJF2uYjM3dcaoWeUqBoGfS9HVeW");
    const a2 = address("BpKK9uUh6su9JgxdHYnnvM3cn1N7M5r3syC5jyAYU2Wh");

    const mockRpc = {
      getMultipleAccounts: (
        addrs: readonly string[],
        cfg: { minContextSlot?: bigint },
      ) => ({
        send: async () => {
          seenCalls.push({
            count: addrs.length,
            minContextSlot: cfg.minContextSlot,
          });
          return {
            context: { slot: 999n },
            value: addrs.map((_, idx) =>
              idx === 0
                ? {
                    data: [base64Decoder.decode(new Uint8Array([1, 2, 3])), "base64"],
                    executable: false,
                    lamports: 1_500_000n,
                    owner,
                    space: 3n,
                  }
                : null,
            ),
          };
        },
      }),
    };

    const res = await fetchMultipleRawAccounts(mockRpc as never, [a1, a1, a2], {
      minContextSlot: 900n,
    });

    expect(seenCalls).toEqual([{ count: 2, minContextSlot: 900n }]);
    expect(res.contextSlot).toBe(999n);
    expect(res.accounts.get(a1)?.data).toEqual(new Uint8Array([1, 2, 3]));
    expect(res.accounts.get(a1)?.lamports).toBe(1_500_000n);
    expect(res.accounts.get(a2)).toBeNull();
  });
});

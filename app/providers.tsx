"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { createClient } from "@solana/kit";
import { solanaDevnetRpc } from "@solana/kit-plugin-rpc";
import { walletSigner } from "@solana/kit-plugin-wallet";
import { ClientProvider } from "@solana/react";

export const DEVNET_RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_DEVNET_RPC_URL ??
  "https://api.devnet.solana.com";

export const EXPECTED_DEVNET_GENESIS_HASH =
  "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";

// Single SSR-safe Solana Kit client locked strictly to Solana Devnet (GR-02).
// Uses v0 transactions for broad Wallet Standard & SquadsX compatibility.
export const solanaClient = createClient()
  .use(walletSigner({ chain: "solana:devnet" }))
  .use(
    solanaDevnetRpc({
      rpcUrl: DEVNET_RPC_URL,
      transactionConfig: { version: 0 },
    }),
  );

export type AppSolanaClient = typeof solanaClient;

export function truncateAddress(addr: string): string {
  if (addr.length <= 10) return addr;
  return `${addr.slice(0, 4)}…${addr.slice(-4)}`;
}

export function formatLamportsAsSol(lamports: bigint, decimals = 2): string {
  const whole = lamports / 1_000_000_000n;
  const frac = lamports % 1_000_000_000n;
  const fracStr = frac.toString().padStart(9, "0").slice(0, decimals);
  return decimals > 0 ? `${whole}.${fracStr}` : whole.toString();
}

export function isSquadsWallet(walletName: string): boolean {
  return walletName.toLowerCase().includes("squads");
}

const emptySubscribe = () => () => {};

/**
 * Returns `false` on the server and during React's initial hydration pass,
 * then `true` once hydrated on the client. Guards against upstream
 * `@solana/kit-plugin-wallet` hooks reusing live client state as `getServerSnapshot`.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return <ClientProvider client={solanaClient}>{children}</ClientProvider>;
}

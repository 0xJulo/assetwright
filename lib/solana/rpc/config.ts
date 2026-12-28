// Holds Solana Devnet constants, resolves the configured Devnet RPC URL,
// and builds Solana Explorer links locked to Devnet.

import { address } from "@solana/kit";

export const SOLANA_DEVNET_CHAIN = "solana:devnet" as const;
export const PUBLIC_DEVNET_RPC_URL = "https://api.devnet.solana.com";
export const EXPECTED_DEVNET_GENESIS_HASH =
  "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";

export const SYSVAR_CLOCK_ADDRESS = address(
  "SysvarC1ock11111111111111111111111111111111",
);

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
    return PUBLIC_DEVNET_RPC_URL;
  }

  return PUBLIC_DEVNET_RPC_URL;
}

export function devnetExplorerAddressUrl(addr: string): string {
  return `https://explorer.solana.com/address/${encodeURIComponent(addr)}?cluster=devnet`;
}

export function devnetExplorerTxUrl(signature: string): string {
  return `https://explorer.solana.com/tx/${encodeURIComponent(signature)}?cluster=devnet`;
}

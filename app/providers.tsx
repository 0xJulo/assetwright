"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createClient } from "@solana/kit";
import { solanaDevnetRpc } from "@solana/kit-plugin-rpc";
import { walletSigner } from "@solana/kit-plugin-wallet";
import { ClientProvider } from "@solana/react";
import {
  EXPECTED_DEVNET_GENESIS_HASH,
  SOLANA_DEVNET_CHAIN,
  isAbortError,
  resolveDevnetRpcUrl,
  verifyDevnetGenesisHash,
  type GenesisLockState,
} from "@/lib/solana/rpc";

export { EXPECTED_DEVNET_GENESIS_HASH };

export const DEVNET_RPC_URL = resolveDevnetRpcUrl();

// Single SSR-safe Solana Kit client locked strictly to Solana Devnet (GR-02).
// Uses v0 transactions for broad Wallet Standard & SquadsX compatibility.
export const solanaClient = createClient()
  .use(walletSigner({ chain: SOLANA_DEVNET_CHAIN }))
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

interface GenesisLockContextValue {
  genesisLock: GenesisLockState;
  recheckGenesis: () => void;
}

const GenesisLockContext = createContext<GenesisLockContextValue>({
  genesisLock: { status: "checking", rpcUrl: DEVNET_RPC_URL },
  recheckGenesis: () => {},
});

export function useGenesisLock(): GenesisLockContextValue {
  return useContext(GenesisLockContext);
}

export function Providers({ children }: { children: ReactNode }) {
  const [genesisLock, setGenesisLock] = useState<GenesisLockState>({
    status: "checking",
    rpcUrl: DEVNET_RPC_URL,
  });
  const [checkNonce, setCheckNonce] = useState(0);

  const recheckGenesis = useCallback(() => {
    setGenesisLock({ status: "checking", rpcUrl: DEVNET_RPC_URL });
    setCheckNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    verifyDevnetGenesisHash(solanaClient.rpc, DEVNET_RPC_URL, {
      signal: controller.signal,
    })
      .then((result) => {
        if (!controller.signal.aborted) {
          setGenesisLock(result);
        }
      })
      .catch((err) => {
        if (!isAbortError(err) && !controller.signal.aborted) {
          setGenesisLock({
            status: "error",
            message:
              err instanceof Error
                ? err.message
                : "Devnet genesis verification failed.",
            rpcUrl: DEVNET_RPC_URL,
          });
        }
      });

    return () => controller.abort();
  }, [checkNonce]);

  return (
    <ClientProvider client={solanaClient}>
      <GenesisLockContext.Provider value={{ genesisLock, recheckGenesis }}>
        {children}
      </GenesisLockContext.Provider>
    </ClientProvider>
  );
}

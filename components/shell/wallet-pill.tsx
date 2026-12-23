"use client";

import { useEffect, useState } from "react";
import { address } from "@solana/kit";
import {
  useConnectedWallet,
  useIsWalletReady,
  useWalletStatus,
} from "@solana/kit-plugin-wallet/react";
import { useClient } from "@solana/react";
import { Shield, Wallet } from "lucide-react";
import {
  formatLamportsAsSol,
  isSquadsWallet,
  truncateAddress,
  useHydrated,
  type AppSolanaClient,
} from "@/app/providers";

interface WalletPillProps {
  onClick?: () => void;
}

export function WalletPill({ onClick }: WalletPillProps) {
  const hydrated = useHydrated();
  const client = useClient<AppSolanaClient>();
  const isReady = useIsWalletReady(client);
  const status = useWalletStatus(client);
  const connected = useConnectedWallet(client);

  const connectedAddress = connected?.account.address ?? null;

  const [balanceState, setBalanceState] = useState<{
    address: string;
    lamports: bigint | null;
  } | null>(null);

  useEffect(() => {
    if (!connectedAddress) return;

    const controller = new AbortController();

    client.rpc
      .getBalance(address(connectedAddress), { commitment: "confirmed" })
      .send({ abortSignal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) {
          setBalanceState({
            address: connectedAddress,
            lamports: BigInt(res.value),
          });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setBalanceState({
            address: connectedAddress,
            lamports: null,
          });
        }
      });

    return () => controller.abort();
  }, [client, connectedAddress]);

  // Keep SSR and initial client hydration identical until mounted & Wallet Standard warms up.
  if (!hydrated || !isReady || !connected) {
    const isBusy =
      hydrated && (status === "connecting" || status === "reconnecting");
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex cursor-pointer items-center gap-[7px] rounded-[7px] border border-default bg-surface px-2.5 py-[4.5px] transition-colors hover:border-strong hover:bg-elevated focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
      >
        <Wallet className="size-[13px] text-secondary" strokeWidth={1.75} />
        <span className="text-[12px] font-medium leading-[15px] text-primary">
          {isBusy ? "Connecting…" : "Connect Wallet"}
        </span>
      </button>
    );
  }

  const squads = isSquadsWallet(connected.wallet.name);
  const activeBalance =
    balanceState?.address === connected.account.address
      ? balanceState.lamports
      : undefined;
  const balanceLabel =
    activeBalance === undefined
      ? "… SOL"
      : activeBalance === null
        ? "— SOL"
        : `${formatLamportsAsSol(activeBalance)} SOL`;

  return (
    <button
      type="button"
      onClick={onClick}
      title={`${connected.wallet.name} · ${connected.account.address}`}
      className="inline-flex cursor-pointer items-center gap-[7px] rounded-[7px] border border-default bg-surface px-2.5 py-[4.5px] transition-colors hover:border-strong hover:bg-elevated focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
    >
      {squads ? (
        <Shield className="size-[13px] text-status-warning" strokeWidth={1.75} />
      ) : (
        <Wallet className="size-[13px] text-status-success" strokeWidth={1.75} />
      )}
      <span className="font-mono text-[11.5px] font-medium leading-[15px] text-primary">
        {truncateAddress(connected.account.address)}
      </span>
      <span className="font-mono text-[11.5px] leading-[15px] text-muted">
        {squads ? "SquadsX" : balanceLabel}
      </span>
    </button>
  );
}

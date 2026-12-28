"use client";

import { AlertTriangle, Lock, RefreshCw } from "lucide-react";
import { useGenesisLock, useHydrated } from "@/app/providers";

export function DevnetBadge() {
  const hydrated = useHydrated();
  const { genesisLock, recheckGenesis } = useGenesisLock();

  // Keep SSR and initial client render identical until hydrated.
  if (!hydrated || genesisLock.status === "checking") {
    return (
      <div
        title="Verifying Solana Devnet genesis hash (EtWTR…krZBG)"
        className="inline-flex items-center gap-1.5 rounded-full border border-default bg-surface px-2.5 py-[4.5px]"
      >
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-status-success/60"
        />
        <span className="font-mono text-[11.5px] leading-[14px] text-body">
          Solana Devnet
        </span>
        <Lock className="size-[11px] text-muted" strokeWidth={1.9} />
      </div>
    );
  }

  if (genesisLock.status === "mismatch") {
    return (
      <div
        role="alert"
        title={`Writes blocked: expected Devnet genesis ${genesisLock.expected}, got ${genesisLock.actual}`}
        className="inline-flex items-center gap-1.5 rounded-full border border-status-danger-border bg-status-danger-subtle px-2.5 py-[4.5px]"
      >
        <AlertTriangle
          className="size-[12px] shrink-0 text-status-danger"
          strokeWidth={2}
        />
        <span className="font-mono text-[11.5px] font-medium leading-[14px] text-status-danger">
          Wrong Cluster · Locked
        </span>
      </div>
    );
  }

  if (genesisLock.status === "error") {
    return (
      <button
        type="button"
        onClick={recheckGenesis}
        title={`Devnet genesis check failed: ${genesisLock.message}. Click to retry.`}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-status-warning-border bg-status-warning-subtle px-2.5 py-[4.5px] transition-colors hover:border-strong"
      >
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-status-warning"
        />
        <span className="font-mono text-[11.5px] leading-[14px] text-status-warning">
          Devnet RPC Error
        </span>
        <RefreshCw className="size-[11px] text-status-warning" strokeWidth={2} />
      </button>
    );
  }

  return (
    <div
      title={`Solana Devnet genesis verified (${genesisLock.genesisHash})`}
      className="inline-flex items-center gap-1.5 rounded-full border border-default bg-surface px-2.5 py-[4.5px]"
    >
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 rounded-full bg-status-success"
      />
      <span className="font-mono text-[11.5px] leading-[14px] text-body">
        Solana Devnet
      </span>
      <Lock className="size-[11px] text-status-success" strokeWidth={1.9} />
    </div>
  );
}

"use client";

import { Wallet } from "lucide-react";

interface WalletPillProps {
  address: string;
  balanceSol: string;
  onClick?: () => void;
}

export function WalletPill({ address, balanceSol, onClick }: WalletPillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-[7px] rounded-[7px] border border-default bg-surface px-2.5 py-[4.5px] transition-colors hover:border-strong hover:bg-elevated focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
    >
      <Wallet className="size-[13px] text-secondary" strokeWidth={1.75} />
      <span className="font-mono text-[11.5px] font-medium leading-[15px] text-primary">
        {address}
      </span>
      <span className="font-mono text-[11.5px] leading-[15px] text-muted">
        {balanceSol} SOL
      </span>
    </button>
  );
}

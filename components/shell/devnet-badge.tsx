import { Lock } from "lucide-react";

export function DevnetBadge() {
  return (
    <div
      title="Solana Devnet genesis-locked (V1)"
      className="inline-flex items-center gap-1.5 rounded-full border border-default bg-surface px-2.5 py-[4.5px]"
    >
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 rounded-full bg-status-success"
      />
      <span className="font-mono text-[11.5px] leading-[14px] text-body">
        Solana Devnet
      </span>
      <Lock className="size-[11px] text-muted" strokeWidth={1.9} />
    </div>
  );
}

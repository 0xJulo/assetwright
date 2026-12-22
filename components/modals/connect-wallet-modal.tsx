"use client";

import { Shield, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";

interface ConnectWalletModalProps {
  open: boolean;
  onClose: () => void;
}

const STANDARD_WALLETS = [
  { name: "Phantom", tag: "Detected", detected: true },
  { name: "Solflare", tag: "Wallet Standard", detected: false },
  { name: "Backpack", tag: "Wallet Standard", detected: false },
] as const;

export function ConnectWalletModal({ open, onClose }: ConnectWalletModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Connect Wallet"
      titleBadge={
        <Badge variant="success" mono={false}>
          Devnet Only
        </Badge>
      }
      maxWidthClassName="max-w-[420px]"
    >
      <p className="text-[12.5px] leading-[18px] text-secondary">
        Non-custodial access via Wallet Standard. Assetwright never sees your
        private keys or holds funds.
      </p>

      {/* Standard Wallets */}
      <div className="flex flex-col gap-2">
        <span className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
          STANDARD WALLETS · DEPLOY &amp; MANAGE
        </span>
        {STANDARD_WALLETS.map((wallet) => (
          <button
            key={wallet.name}
            type="button"
            onClick={onClose}
            className={[
              "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[8px] border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent",
              wallet.detected
                ? "border-strong bg-elevated hover:border-accent-border"
                : "border-default bg-surface hover:border-strong hover:bg-elevated",
            ].join(" ")}
          >
            <span className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-[6px] border border-subtle bg-pane">
                <Wallet
                  className={[
                    "size-3.5",
                    wallet.detected ? "text-primary" : "text-secondary",
                  ].join(" ")}
                  strokeWidth={1.75}
                />
              </span>
              <span className="text-[13.5px] font-medium leading-[18px] text-primary">
                {wallet.name}
              </span>
            </span>

            <Badge
              variant={wallet.detected ? "success" : "muted"}
              mono={false}
            >
              {wallet.tag}
            </Badge>
          </button>
        ))}
      </div>

      {/* Multisig — SquadsX */}
      <div className="flex flex-col gap-2">
        <span className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
          MULTISIG · DAY-2 OPERATIONS ONLY
        </span>
        <button
          type="button"
          onClick={onClose}
          className="flex w-full cursor-pointer flex-col gap-1.5 rounded-[8px] border border-default bg-surface px-3.5 py-2.5 text-left transition-colors hover:border-strong hover:bg-elevated focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
        >
          <span className="flex w-full items-center justify-between gap-2">
            <span className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-[6px] border border-subtle bg-pane">
                <Shield
                  className="size-3.5 text-accent"
                  strokeWidth={1.75}
                />
              </span>
              <span className="text-[13.5px] font-medium leading-[18px] text-primary">
                SquadsX
              </span>
            </span>
            <Badge variant="warning" mono={false}>
              Day-2 Only
            </Badge>
          </span>
          <span className="block text-[11.5px] leading-4 text-muted">
            Deploy from a standard wallet with your Squads vault pasted as
            authorities, then connect SquadsX for proposals.
          </span>
        </button>
      </div>

      <hr className="border-0 border-t border-subtle" />

      <div className="flex items-center justify-between font-mono text-[11px] leading-[14px]">
        <span className="text-muted">Cluster Lock: solana:devnet</span>
        <span className="text-code">EtWTR…krZBG</span>
      </div>
    </Modal>
  );
}

"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Shield,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export type TxStatusVariant = "confirmed" | "squads" | "error";

interface TxStatusModalProps {
  open: boolean;
  onClose: () => void;
  variant?: TxStatusVariant;
  actionSummary?: string;
  consoleHref?: string;
}

export function TxStatusModal({
  open,
  onClose,
  variant = "confirmed",
  actionSummary = "Live Console State Refreshed",
  consoleHref,
}: TxStatusModalProps) {
  if (variant === "squads") {
    return (
      <Modal
        open={open}
        onClose={onClose}
        tone="accent"
        title="Multisig Proposal Submitted"
        titleIcon={<Shield className="size-4 text-accent" strokeWidth={1.9} />}
        titleBadge={
          <Badge variant="accent" mono={false}>
            SquadsX
          </Badge>
        }
        footer={
          <>
            <Button variant="secondary" size="md" onClick={onClose}>
              Close
            </Button>
            <Button variant="primary" size="md" onClick={onClose}>
              <span>Open in Squads</span>
              <ExternalLink className="size-3.5" strokeWidth={2} />
            </Button>
          </>
        }
      >
        <p className="text-[12.5px] leading-[18px] text-secondary">
          Submitted to Squads vault{" "}
          <span className="font-mono text-primary">Sqds7v…8pM4</span>. Approve
          &amp; execute in Squads—Management Console state will update once
          executed on Devnet.
        </p>
      </Modal>
    );
  }

  if (variant === "error") {
    return (
      <Modal
        open={open}
        onClose={onClose}
        tone="danger"
        title="Simulation Failed — No Funds Spent"
        titleIcon={
          <XCircle className="size-4 text-status-danger" strokeWidth={2} />
        }
        footer={
          <>
            <Button variant="secondary" size="md" onClick={onClose}>
              Edit Inputs (Preserved)
            </Button>
            <Button variant="primary" size="md" onClick={onClose}>
              <RefreshCw className="size-3.5" strokeWidth={2} />
              <span>Rebuild &amp; Retry</span>
            </Button>
          </>
        }
      >
        <p className="text-[12px] leading-[17px] text-body">
          <span className="font-mono text-status-danger">
            TokenError::AccountFrozen (0x11)
          </span>{" "}
          — Destination account is frozen and requires FreezeAuthority thaw.
        </p>
        <pre className="overflow-x-auto rounded-[6px] border border-subtle bg-canvas px-2.5 py-2 font-mono text-[10.5px] leading-[15px] text-muted">
          Program TokenzQd…PxuEb failed: custom program error: 0x11
        </pre>
      </Modal>
    );
  }

  const steps = [
    {
      title: "1. Built & Simulated Transaction",
      meta: "ComputeBudget: 142,000 CU · 0 errors",
    },
    {
      title: "2. Wallet Signature Approved",
      meta: "Phantom · 9xR2…3mK8",
    },
    {
      title: "3. Confirmed on Solana Devnet",
      meta: "Slot 348,912,440 · minContextSlot synced",
    },
    {
      title: `4. ${actionSummary}`,
      meta: "State synced directly from Devnet RPC",
    },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      tone="success"
      title="Transaction Confirmed"
      titleIcon={
        <CheckCircle2 className="size-4 text-status-success" strokeWidth={2} />
      }
      titleBadge={
        <Badge variant="success" mono={false}>
          Solana Devnet
        </Badge>
      }
      footer={
        consoleHref ? (
          <>
            <Button variant="secondary" size="md" onClick={onClose}>
              Close
            </Button>
            <Link
              href={consoleHref}
              onClick={onClose}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-[8px] bg-action-primary px-4 text-[12.5px] font-semibold leading-4 text-inverse transition-colors hover:bg-action-primary-hover"
            >
              <span>Open Management Console</span>
              <ArrowRight className="size-3.5" strokeWidth={2} />
            </Link>
          </>
        ) : (
          <Button variant="primary" size="md" className="w-full" onClick={onClose}>
            Done
          </Button>
        )
      }
    >
      <ol className="flex flex-col gap-3">
        {steps.map((step) => (
          <li key={step.title} className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 size-3.5 shrink-0 text-status-success"
              strokeWidth={2}
            />
            <div className="space-y-0.5">
              <p className="text-[12.5px] font-medium leading-4 text-primary">
                {step.title}
              </p>
              <p className="font-mono text-[11px] leading-[14px] text-muted">
                {step.meta}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="flex items-center justify-between gap-2 rounded-[8px] border border-subtle bg-surface px-3 py-2">
        <span className="font-mono text-[11.5px] leading-[15px] text-body">
          Sig: 5nK8xR2…2pR9
        </span>
        <span className="inline-flex items-center gap-1 text-[11.5px] font-medium leading-[15px] text-accent">
          <span>Solana Explorer</span>
          <ExternalLink className="size-3" strokeWidth={1.9} />
        </span>
      </div>
    </Modal>
  );
}

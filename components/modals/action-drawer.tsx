"use client";

import { useState } from "react";
import { ArrowRight, Check, Clock, Snowflake } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";

export type ActionDrawerKind =
  | "mint"
  | "burn"
  | "multiplier"
  | "default-state"
  | "harvest"
  | "transfer-fee"
  | "metadata"
  | "freeze"
  | "thaw"
  | "transfer-authority";

export interface ActionDrawerRequest {
  kind: ActionDrawerKind;
  mintName: string;
  mintSymbol: string;
  targetAccount?: string;
  authorityRole?: string;
}

interface ActionDrawerProps {
  open: boolean;
  request: ActionDrawerRequest | null;
  onClose: () => void;
  onSubmit: (summary: string) => void;
}

const DRAWER_META: Record<
  ActionDrawerKind,
  { title: string; opCode: string; submitLabel: string; summary: string }
> = {
  mint: {
    title: "Mint Supply",
    opCode: "OP-02",
    submitLabel: "Sign & Mint Supply",
    summary: "Supply & recipient ATA updated from Devnet RPC",
  },
  burn: {
    title: "Burn Own Balance",
    opCode: "OP-02",
    submitLabel: "Sign & Burn Tokens",
    summary: "Holder balance & total supply reduced on Devnet",
  },
  multiplier: {
    title: "Update Yield Multiplier",
    opCode: "ScaledUiAmount",
    submitLabel: "Sign & Update Multiplier",
    summary: "ScaledUiAmount multiplier updated on Devnet",
  },
  "default-state": {
    title: "Update Default Account State",
    opCode: "OP-03",
    submitLabel: "Sign & Update Default State",
    summary: "DefaultAccountState updated for future ATAs",
  },
  harvest: {
    title: "Harvest Withheld Fees",
    opCode: "OP-05",
    submitLabel: "Sign & Harvest to Mint",
    summary: "Withheld transfer fees swept into mint account",
  },
  "transfer-fee": {
    title: "Update Transfer Fee",
    opCode: "TransferFeeConfig",
    submitLabel: "Queue Pending Fee Config",
    summary: "Pending transfer fee queued (activates in 2 epochs)",
  },
  metadata: {
    title: "Update On-Chain Metadata",
    opCode: "TokenMetadata",
    submitLabel: "Sign & Update Metadata",
    summary: "On-chain TokenMetadata updated with rent top-up",
  },
  freeze: {
    title: "Freeze Holder Account",
    opCode: "OP-03",
    submitLabel: "Sign & Freeze Account",
    summary: "Target token account frozen on Devnet",
  },
  thaw: {
    title: "Thaw Holder Account",
    opCode: "OP-03",
    submitLabel: "Sign & Thaw Account",
    summary: "Target token account thawed on Devnet",
  },
  "transfer-authority": {
    title: "Transfer Authority",
    opCode: "OP-06",
    submitLabel: "Continue to High-Risk Confirm",
    summary: "Authority reassigned & live console permissions refreshed",
  },
};

export function ActionDrawer({
  open,
  request,
  onClose,
  onSubmit,
}: ActionDrawerProps) {
  const [bundleThaw, setBundleThaw] = useState(true);
  const [defaultStateVal, setDefaultStateVal] = useState<
    "frozen" | "initialized"
  >("frozen");

  if (!request) return null;

  const meta = DRAWER_META[request.kind];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        request.kind === "transfer-authority" && request.authorityRole
          ? `Transfer ${request.authorityRole}`
          : meta.title
      }
      badge={
        <Badge variant="code" mono>
          {meta.opCode}
        </Badge>
      }
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => onSubmit(meta.summary)}
          >
            <span>{meta.submitLabel}</span>
            <ArrowRight className="size-3.5" strokeWidth={2} />
          </Button>
        </>
      }
    >
      {/* Context Strip */}
      <div className="flex items-center justify-between gap-2 rounded-[8px] border border-subtle bg-surface px-3 py-2.5 text-[12px] leading-4">
        <span className="font-medium text-primary">
          {request.mintName} ({request.mintSymbol})
        </span>
        <span className="font-mono text-[11.5px] text-code">
          Raw Supply: 1,500,000.00
        </span>
      </div>

      {/* Kind-Specific Form Body */}
      {request.kind === "mint" ? (
        <>
          <Input
            label="Recipient Wallet Address (Devnet)"
            defaultValue="8pQ4kL2mN9wQ4vR7yB1cX6fH3jD8aE2sU9zM2xM9"
            mono
            trailing={
              <Check className="size-3.5 text-status-success" strokeWidth={2.2} />
            }
          />
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium leading-4 text-secondary">
                Mint Amount (Raw Units)
              </span>
              <Badge variant="accent" mono>
                = 102,500.00 {request.mintSymbol} UI (×1.0250)
              </Badge>
            </div>
            <Input
              aria-label="Mint Amount in Raw Units"
              defaultValue="100,000.00"
              mono
            />
          </div>

          <div className="flex flex-col gap-2 rounded-[8px] border border-accent-border bg-accent-subtle px-3 py-2.5">
            <div className="flex items-start gap-2">
              <Snowflake
                className="mt-0.5 size-4 shrink-0 text-accent"
                strokeWidth={1.9}
              />
              <div className="space-y-0.5">
                <p className="text-[12px] font-medium leading-4 text-accent">
                  DefaultAccountState: Frozen — Atomic Thaw Ready
                </p>
                <p className="text-[11.5px] leading-4 text-body">
                  Recipient ATA will initialize frozen. Because you hold
                  FreezeAuthority, Assetwright can bundle CreateATA → Thaw →
                  MintToChecked atomically.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="checkbox"
              aria-checked={bundleThaw}
              onClick={() => setBundleThaw((v) => !v)}
              className="flex cursor-pointer items-center gap-2 pt-0.5 text-left"
            >
              <span
                className={[
                  "flex size-[15px] shrink-0 items-center justify-center rounded-[4px] border",
                  bundleThaw
                    ? "border-accent bg-accent text-inverse"
                    : "border-strong bg-canvas",
                ].join(" ")}
              >
                {bundleThaw ? <Check className="size-2.5" strokeWidth={2.5} /> : null}
              </span>
              <span className="text-[11.5px] font-medium leading-[15px] text-primary">
                Include atomic ThawAccount in this transaction
              </span>
            </button>
          </div>
        </>
      ) : request.kind === "multiplier" ? (
        <>
          <Input
            label="New Multiplier (finite float > 0)"
            defaultValue="1.0500"
            mono
            hint="Current active multiplier: 1.0250× (display only — raw units never change)."
          />
          <Input
            label="Effective Timestamp (Unix seconds · blank for immediate)"
            defaultValue="1798761600"
            mono
            hint="2027-01-01 00:00:00 UTC · Evaluated against Solana Clock sysvar."
          />
        </>
      ) : request.kind === "transfer-fee" ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Fee Rate (0–10,000 bps)" defaultValue="50" mono />
            <Input label="Max Cap (Raw Units)" defaultValue="100.00" mono />
          </div>
          <Callout
            variant="warning"
            icon={<Clock className="size-[15px]" strokeWidth={1.9} />}
            title="2-Epoch Activation Delay"
          >
            New fee rate queues as pending and activates automatically after 2
            Solana epochs (~4 days on Devnet).
          </Callout>
        </>
      ) : request.kind === "default-state" ? (
        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-medium leading-4 text-secondary">
            New Default Account State (affects newly created token accounts)
          </span>
          <SegmentedControl
            options={[
              { value: "frozen", label: "Frozen (Allowlist)", tone: "accent" },
              { value: "initialized", label: "Initialized (Open)", tone: "default" },
            ]}
            value={defaultStateVal}
            onChange={setDefaultStateVal}
            size="sm"
            ariaLabel="Default account state"
          />
          <p className="text-[11.5px] leading-4 text-muted">
            Existing holder accounts keep their current state.
          </p>
        </div>
      ) : request.kind === "transfer-authority" ? (
        <>
          <Input
            label={`New ${request.authorityRole ?? "Authority"} Address (base58)`}
            defaultValue="Sqds7vK9xR2mP4nQ8wT3yL5vB9cK1fH6jD2aE8pM4"
            mono
            hint="Self-transfer, mint address, token accounts, and executable program IDs are blocked."
          />
          <Callout variant="warning" title="Immediate control handover">
            Once confirmed, your connected wallet will immediately lose{" "}
            <span className="font-mono">{request.authorityRole}</span> and tied
            console controls will flip to read-only.
          </Callout>
        </>
      ) : request.kind === "freeze" || request.kind === "thaw" ? (
        <>
          <Input
            label="Target Token Account Address (exact ATA / Non-ATA)"
            defaultValue={request.targetAccount ?? "3vX9MockAuxiliaryNonAta1nL7"}
            mono
            readOnly
          />
          <Callout variant="neutral" title="Exact token account targeting">
            Acts directly on the selected token account address (works for both
            ATAs and auxiliary Non-ATA accounts).
          </Callout>
        </>
      ) : request.kind === "metadata" ? (
        <>
          <Input label="Field Key" defaultValue="ISIN" mono />
          <Input label="Field Value (UTF-8)" defaultValue="US912797KL02" mono />
          <Callout variant="accent" title="Automatic SOL rent top-up">
            Calculates exact UTF-8 byte delta via{" "}
            <span className="font-mono">TextEncoder</span> and prepends{" "}
            <span className="font-mono">max(0, rent - lamports)</span> if
            account size grows.
          </Callout>
        </>
      ) : request.kind === "harvest" ? (
        <>
          <Input
            label="Source Token Accounts (comma-separated or looked-up)"
            defaultValue={request.targetAccount ?? "8kM2MockPrimaryAta9pR4"}
            mono
            hint="Permissionless operation — automatically chunked into ≤ 1,232-byte batches."
          />
        </>
      ) : (
        <>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium leading-4 text-secondary">
                Burn Amount (Raw Units)
              </span>
              <Badge variant="accent" mono>
                = 1,025.00 {request.mintSymbol} UI (×1.0250)
              </Badge>
            </div>
            <Input
              aria-label="Burn Amount in Raw Units"
              defaultValue="1,000.00"
              mono
            />
          </div>
        </>
      )}

      {/* Compact Impact Preview */}
      <div className="flex flex-col gap-1.5 rounded-[8px] border border-subtle bg-surface px-3 py-2.5">
        <span className="font-mono text-[10px] leading-[13px] tracking-[0.06em] text-muted">
          BEFORE / AFTER IMPACT PREVIEW
        </span>
        <dl className="flex flex-col gap-1.5 text-[11.5px] leading-[15px]">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-secondary">Cluster &amp; Commitment</dt>
            <dd className="font-mono text-primary">solana:devnet · confirmed</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-secondary">Simulation &amp; ComputeBudget</dt>
            <dd className="font-mono text-primary">Auto-estimated (+20% CU)</dd>
          </div>
        </dl>
      </div>
    </Drawer>
  );
}

import { ArrowLeft, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import type { WorkbenchDraftData } from "@/data/workbench";

interface ReviewViewProps {
  draft: WorkbenchDraftData;
  onBackToEdit: () => void;
}

interface ReviewLedgerRow {
  key: string;
  keyMono?: boolean;
  keyTag?: string;
  value: string;
  valueMono?: boolean;
  valueTag?: string;
  valueTagAccent?: boolean;
  warning?: boolean;
}

function ReviewLedgerSection({
  title,
  badge,
  rows,
}: {
  title: string;
  badge: string;
  rows: readonly ReviewLedgerRow[];
}) {
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[14.5px] font-semibold leading-[19px] text-primary">
          {title}
        </h2>
        <Badge variant="code" mono>
          {badge}
        </Badge>
      </div>

      <div className="overflow-hidden rounded-[9px] border border-default bg-pane">
        {rows.map((row, idx) => (
          <div
            key={`${row.key}-${idx}`}
            className={[
              "flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5",
              idx > 0 ? "border-t border-subtle" : "",
              row.warning ? "bg-status-warning-subtle" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={[
                  "text-[12px] font-medium leading-4",
                  row.keyMono ? "font-mono" : "font-sans",
                  row.warning ? "text-status-warning" : "text-secondary",
                ].join(" ")}
              >
                {row.key}
              </span>
              {row.keyTag ? (
                <Badge
                  variant={row.warning ? "warning" : "code"}
                  mono={!row.warning}
                >
                  {row.keyTag}
                </Badge>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <span
                className={[
                  "text-[12px] leading-4",
                  row.valueMono
                    ? "font-mono font-normal"
                    : "font-sans font-medium",
                  row.warning ? "text-status-warning" : "text-primary",
                ].join(" ")}
              >
                {row.value}
              </span>
              {row.valueTag ? (
                <Badge
                  variant={row.valueTagAccent ? "accent" : "muted"}
                  mono={false}
                >
                  {row.valueTag}
                </Badge>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ReviewView({ draft, onBackToEdit }: ReviewViewProps) {
  const customFieldsSummary = draft.customFields
    .map((f) => `${f.key} = ${f.value}`)
    .join("  ·  ");

  const identityRows: ReviewLedgerRow[] = [
    {
      key: "Name / Symbol / Decimals",
      value: `${draft.name} · ${draft.symbol} · ${draft.decimals} decimals`,
    },
    {
      key: "Metadata URI",
      value: draft.metadataUri,
      valueMono: true,
    },
    {
      key: "Custom Key-Value Fields",
      value: customFieldsSummary || "None",
      valueMono: true,
    },
  ];

  const extensionRows: ReviewLedgerRow[] = [
    {
      key: "MetadataPointer + TokenMetadata",
      keyMono: true,
      value: "Self-hosted on mint account",
    },
    {
      key: "DefaultAccountState",
      keyMono: true,
      value: "Frozen (Allowlist required for new ATAs)",
    },
    {
      key: "PermanentDelegate",
      keyMono: true,
      keyTag: "Irreversible",
      warning: true,
      value: "Forced transfer & forced burn enabled",
    },
    {
      key: "Pausable",
      keyMono: true,
      value: "Initial state: Active (Unpaused)",
    },
    {
      key: "TransferFeeConfig",
      keyMono: true,
      value: `25 bps (0.25%) · Max cap: 50.00 ${draft.symbol}`,
      valueMono: true,
    },
    {
      key: "ScaledUiAmount",
      keyMono: true,
      value: "Initial multiplier: 1.0000× (display only)",
      valueMono: true,
    },
  ];

  const authorityRows: ReviewLedgerRow[] = draft.authorities.map((auth) => {
    if (auth.mode === "none" || !auth.concreteAddress) {
      return {
        key: auth.role,
        keyMono: true,
        warning: true,
        value: "None — Permanently Locked at Deploy",
      };
    }

    return {
      key: auth.role,
      keyMono: true,
      value: auth.concreteAddress,
      valueMono: true,
      valueTag: auth.mode === "wallet" ? "You" : "Squads",
      valueTagAccent: auth.mode === "wallet",
    };
  });

  return (
    <div className="flex flex-col gap-5 px-9 py-6 pb-10">
      {/* Locked Banner */}
      <Callout
        variant="accent"
        icon={<Lock className="size-[15px]" strokeWidth={1.9} />}
        title="Reviewing locked configuration"
        action={
          <Button variant="secondary" size="sm" onClick={onBackToEdit}>
            <ArrowLeft className="size-[13px]" strokeWidth={1.9} />
            <span>Back to Edit</span>
          </Button>
        }
      >
        Form is locked. Switching wallets exits Review Mode automatically.
      </Callout>

      <header className="space-y-1">
        <h1 className="text-[22px] font-semibold leading-7 tracking-[-0.015em] text-primary">
          Review &amp; Deploy to Solana Devnet
        </h1>
        <p className="text-[13px] leading-[18px] text-secondary">
          Verify every extension parameter and concrete base58 authority address
          before signing.
        </p>
      </header>

      <ReviewLedgerSection
        title="Token Identity & On-Chain Metadata"
        badge={`${draft.utf8Bytes} UTF-8 bytes`}
        rows={identityRows}
      />

      <ReviewLedgerSection
        title="Active Token-2022 Extensions"
        badge="7 enabled"
        rows={extensionRows}
      />

      <ReviewLedgerSection
        title="Resolved On-Chain Authorities (Concrete Base58)"
        badge="0 unresolved"
        rows={authorityRows}
      />
    </div>
  );
}

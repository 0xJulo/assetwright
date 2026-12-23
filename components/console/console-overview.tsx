import {
  Flame,
  Lock,
  PauseCircle,
  ShieldCheck,
  Snowflake,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { LiveConsoleMockData } from "@/data/console";

interface ConsoleOverviewProps {
  mint: LiveConsoleMockData;
  onQuickAction: (cardId: string, actionLabel: string) => void;
}

export function ConsoleOverview({ mint, onQuickAction }: ConsoleOverviewProps) {
  const totalRoles = mint.authorities.length || 1;
  const youCount = mint.authorities.filter((a) => a.status === "you").length;
  const externalCount = mint.authorities.filter(
    (a) => a.status === "external"
  ).length;
  const revokedCount = mint.authorities.filter(
    (a) => a.status === "revoked"
  ).length;

  const youPct = Math.round((youCount / totalRoles) * 100);
  const externalPct = Math.round((externalCount / totalRoles) * 100);
  const revokedPct = Math.max(0, 100 - youPct - externalPct);

  const isSoulbound = mint.symbol === "SGR";

  const postureItems = [
    {
      label: "Transfers",
      value: isSoulbound ? "Soulbound" : "Enabled",
      tone: isSoulbound ? "warning" : "success",
      icon: Lock,
    },
    {
      label: "New Accounts",
      value: "Frozen Allowlist",
      tone: "accent",
      icon: Snowflake,
    },
    {
      label: "Global Pause",
      value: mint.status === "Active" ? "Unpaused" : "Paused",
      tone: mint.status === "Active" ? "success" : "warning",
      icon: PauseCircle,
    },
    {
      label: "Forced Recovery",
      value: "Squads Vault",
      tone: "neutral",
      icon: ShieldCheck,
    },
    {
      label: "Burn Policy",
      value: isSoulbound ? "Permissioned" : "Self-Burn OK",
      tone: isSoulbound ? "warning" : "neutral",
      icon: Flame,
    },
  ] as const;

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Governance Posture Split Bar */}
      <section
        aria-labelledby="governance-heading"
        className="flex flex-col gap-3 rounded-[10px] border border-default bg-pane px-4 py-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2
              id="governance-heading"
              className="text-[13.5px] font-semibold leading-[18px] text-primary"
            >
              Governance &amp; Authority Distribution
            </h2>
            <p className="text-[11.5px] leading-4 text-muted">
              Live split of all {mint.authorities.length} on-chain mint and
              extension authorities.
            </p>
          </div>
          <Badge variant="code" mono>
            {mint.authorities.length} roles
          </Badge>
        </div>

        {/* Segmented Horizontal Bar */}
        <div
          aria-label="Authority distribution bar"
          className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface"
        >
          {externalPct > 0 ? (
            <div
              style={{ width: `${externalPct}%` }}
              className="h-full bg-status-success/80 transition-all"
              title={`Squads / External: ${externalCount}`}
            />
          ) : null}
          {youPct > 0 ? (
            <div
              style={{ width: `${youPct}%` }}
              className="h-full bg-accent transition-all"
              title={`Your Wallet: ${youCount}`}
            />
          ) : null}
          {revokedPct > 0 ? (
            <div
              style={{ width: `${revokedPct}%` }}
              className="h-full bg-[var(--color-border-strong)] transition-all"
              title={`Revoked: ${revokedCount}`}
            />
          ) : null}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-5 text-[11.5px] leading-4">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-status-success/80" />
            <span className="text-secondary">Squads / External</span>
            <span className="font-mono font-medium text-primary">
              {externalCount}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-accent" />
            <span className="text-secondary">Your Wallet (You)</span>
            <span className="font-mono font-medium text-primary">
              {youCount}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-[var(--color-border-strong)]" />
            <span className="text-secondary">Permanently Revoked</span>
            <span className="font-mono font-medium text-primary">
              {revokedCount}
            </span>
          </div>
        </div>
      </section>

      {/* 2. On-Chain Visual Micro-Charts (2-column grid) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Yield / Multiplier Step Timeline */}
        <section className="flex flex-col justify-between gap-4 rounded-[10px] border border-default bg-pane px-4 py-4">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <h3 className="text-[13.5px] font-semibold leading-[18px] text-primary">
                  Yield Multiplier Schedule
                </h3>
                <Badge variant="code" mono>
                  ScaledUiAmount
                </Badge>
              </div>
              <p className="text-[11.5px] leading-4 text-muted">
                Display-only scaling evaluated against Solana Clock.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onQuickAction("multiplier", "Update Multiplier")}
            >
              Update
            </Button>
          </div>

          {/* Crisp SVG Step Timeline */}
          <div className="rounded-[8px] border border-subtle bg-canvas px-3.5 py-3">
            <svg
              viewBox="0 0 360 88"
              className="h-[88px] w-full overflow-visible"
              role="img"
              aria-label="Multiplier schedule stepping from 1.000x to 1.025x active and 1.050x scheduled"
            >
              {/* Subtle horizontal gridlines */}
              <line
                x1="0"
                y1="16"
                x2="360"
                y2="16"
                stroke="#1E1E24"
                strokeWidth="1"
              />
              <line
                x1="0"
                y1="44"
                x2="360"
                y2="44"
                stroke="#1E1E24"
                strokeWidth="1"
              />
              <line
                x1="0"
                y1="72"
                x2="360"
                y2="72"
                stroke="#1E1E24"
                strokeWidth="1"
              />

              {/* Historical / Active step */}
              <path
                d="M 12 72 L 116 72 L 116 44 L 244 44"
                fill="none"
                stroke="#7C9BFF"
                strokeWidth="2"
              />

              {/* Scheduled upcoming step (dashed) */}
              <path
                d="M 244 44 L 244 16 L 348 16"
                fill="none"
                stroke="#4ADE80"
                strokeWidth="2"
                strokeDasharray="4 4"
              />

              {/* Key nodes */}
              <circle cx="116" cy="44" r="4" fill="#7C9BFF" />
              <circle
                cx="244"
                cy="16"
                r="4"
                fill="#0B0B0D"
                stroke="#4ADE80"
                strokeWidth="2"
              />

              {/* Labels */}
              <text
                x="12"
                y="64"
                fill="#5E5E6C"
                fontSize="10"
                fontFamily="monospace"
              >
                1.0000×
              </text>
              <text
                x="124"
                y="36"
                fill="#7C9BFF"
                fontSize="10.5"
                fontFamily="monospace"
              >
                1.0250× Active
              </text>
              <text
                x="252"
                y="12"
                fill="#4ADE80"
                fontSize="10.5"
                fontFamily="monospace"
              >
                1.0500× Jan 1
              </text>
            </svg>
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] leading-[14px]">
            <span className="text-muted">Raw: 1,500,000.00</span>
            <span className="text-primary">UI: 1,537,500.00 {mint.symbol}</span>
          </div>
        </section>

        {/* Transfer Fee & Withheld Visual */}
        <section className="flex flex-col justify-between gap-4 rounded-[10px] border border-default bg-pane px-4 py-4">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <h3 className="text-[13.5px] font-semibold leading-[18px] text-primary">
                  Transfer Fees &amp; Epoch Status
                </h3>
                <Badge variant="code" mono>
                  TransferFeeConfig
                </Badge>
              </div>
              <p className="text-[11.5px] leading-4 text-muted">
                Fee changes activate after 2 Solana epochs. Harvest is
                permissionless.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onQuickAction("transfer-fees", "Harvest Fees")}
            >
              Harvest
            </Button>
          </div>

          {/* Visual Fee Rate & 2-Epoch Status Bar */}
          <div className="flex flex-col gap-3 rounded-[8px] border border-subtle bg-canvas px-3.5 py-3">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="text-secondary">Active Fee Rate</span>
              <span className="font-mono font-medium text-primary">
                25 bps (0.25%) · Max 50 {mint.symbol}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <div className="rounded-[5px] border border-status-success-border bg-status-success-subtle px-2 py-1.5 text-center">
                <p className="font-mono text-[10px] text-status-success">
                  Epoch 712
                </p>
                <p className="font-mono text-[10.5px] text-primary">Active</p>
              </div>
              <div className="rounded-[5px] border border-subtle bg-surface px-2 py-1.5 text-center">
                <p className="font-mono text-[10px] text-muted">Epoch 713</p>
                <p className="font-mono text-[10.5px] text-secondary">
                  No change
                </p>
              </div>
              <div className="rounded-[5px] border border-subtle bg-surface px-2 py-1.5 text-center">
                <p className="font-mono text-[10px] text-muted">Epoch 714</p>
                <p className="font-mono text-[10.5px] text-secondary">
                  No change
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] leading-[14px]">
            <span className="text-muted">Withheld in Mint</span>
            <span className="text-accent">412.80 {mint.symbol} ready</span>
          </div>
        </section>
      </div>

      {/* 3. Compliance Posture Strip */}
      <section
        aria-labelledby="posture-heading"
        className="flex flex-col gap-2.5"
      >
        <h2
          id="posture-heading"
          className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted"
        >
          COMPLIANCE POSTURE AT A GLANCE
        </h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5">
          {postureItems.map((item) => {
            const Icon = item.icon;
            const dotClass =
              item.tone === "success"
                ? "bg-status-success"
                : item.tone === "warning"
                  ? "bg-status-warning"
                  : item.tone === "accent"
                    ? "bg-accent"
                    : "bg-[var(--color-border-strong)]";

            return (
              <div
                key={item.label}
                className="flex flex-col gap-1.5 rounded-[9px] border border-subtle bg-pane px-3 py-2.5"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[11px] leading-[14px] text-muted">
                    {item.label}
                  </span>
                  <Icon className="size-3.5 text-secondary" strokeWidth={1.75} />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={["size-1.5 rounded-full", dotClass].join(" ")} />
                  <span className="truncate text-[12px] font-medium leading-4 text-primary">
                    {item.value}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

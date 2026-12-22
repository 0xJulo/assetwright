import { Copy, ExternalLink, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { LiveConsoleMockData } from "@/data/console";

interface MintHeaderProps {
  mint: LiveConsoleMockData;
}

export function MintHeader({ mint }: MintHeaderProps) {
  return (
    <header className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[22px] font-semibold leading-7 tracking-[-0.015em] text-primary">
              {mint.name}
            </h1>
            <Badge variant="accent" mono>
              {mint.symbol}
            </Badge>
            <Badge
              variant={mint.status === "Active" ? "success" : "warning"}
              mono={false}
            >
              {mint.status}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[12px] leading-4">
            <span className="font-mono text-secondary">{mint.mintAddress}</span>
            <button
              type="button"
              aria-label="Copy mint address"
              className="cursor-pointer text-muted transition-colors hover:text-primary"
            >
              <Copy className="size-3" strokeWidth={1.8} />
            </button>
            <span className="text-muted" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-[11.5px] text-muted">
              RPC Clock: {mint.clockUtc}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm">
            <RefreshCw className="size-[13px] text-secondary" strokeWidth={1.8} />
            <span>Refresh · {mint.refreshedAgo}</span>
          </Button>
          <Button variant="secondary" size="sm">
            <ExternalLink
              className="size-[13px] text-secondary"
              strokeWidth={1.8}
            />
            <span>Explorer</span>
          </Button>
        </div>
      </div>

      {/* 4-Tile Live Stat Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {mint.stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-1 rounded-[9px] border border-default bg-pane px-3.5 py-3"
          >
            <span className="font-mono text-[10px] leading-[13px] tracking-[0.05em] text-muted">
              {stat.label}
            </span>
            <span
              className={[
                "text-[15px] leading-5",
                stat.tone === "success"
                  ? "font-sans font-semibold text-status-success"
                  : stat.tone === "accent"
                    ? "font-mono font-medium text-accent"
                    : stat.tone === "warning"
                      ? "font-sans font-semibold text-status-warning"
                      : "font-mono font-medium text-primary",
              ].join(" ")}
            >
              {stat.value}
            </span>
            <span className="truncate font-mono text-[10.5px] leading-[14px] text-muted">
              {stat.subtext}
            </span>
          </div>
        ))}
      </div>
    </header>
  );
}

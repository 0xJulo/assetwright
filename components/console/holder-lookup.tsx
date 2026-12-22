import { Lock, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { HolderAccountRow } from "@/data/console";

interface HolderLookupProps {
  defaultQuery: string;
  accounts: readonly HolderAccountRow[];
  onAccountAction?: (tokenAccountAddress: string, actionLabel: string) => void;
}

export function HolderLookup({
  defaultQuery,
  accounts,
  onAccountAction,
}: HolderLookupProps) {
  return (
    <section
      aria-labelledby="holder-lookup-heading"
      className="flex flex-col gap-3 rounded-[10px] border border-default bg-pane px-[18px] py-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <h2
            id="holder-lookup-heading"
            className="text-[14px] font-semibold leading-[19px] text-primary"
          >
            Single-Holder Address Lookup
          </h2>
          <p className="text-[11.5px] leading-4 text-muted">
            Inspect all Token-2022 accounts (ATA &amp; non-ATA) owned by a
            wallet, or paste a token account directly.
          </p>
        </div>

        <Badge variant="accent" mono>
          {accounts.length} accounts found
        </Badge>
      </div>

      {/* Lookup Input + CTA */}
      <div className="flex items-center gap-2.5">
        <Input
          aria-label="Holder wallet or token account address"
          defaultValue={defaultQuery}
          placeholder="Paste wallet or token account address (base58)"
          mono
          leadingIcon={<Search className="size-3.5" strokeWidth={1.8} />}
          containerClassName="flex-1"
        />
        <Button variant="primary" size="md">
          Lookup
        </Button>
      </div>

      {/* Matching Token Account Rows */}
      <div className="flex flex-col gap-2">
        {accounts.map((acc) => (
          <div
            key={acc.tokenAccountAddress}
            className={[
              "flex flex-wrap items-center justify-between gap-3 rounded-[8px] border bg-surface px-3 py-2.5",
              acc.isAta ? "border-subtle" : "border-status-warning-border",
            ].join(" ")}
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-[7px]">
                <Badge variant={acc.isAta ? "code" : "warning"} mono>
                  {acc.isAta ? "ATA" : "Non-ATA"}
                </Badge>
                <span className="font-mono text-[12px] font-medium leading-4 text-primary">
                  {acc.shortAddress}
                </span>
                <Badge
                  variant={acc.frozen ? "warning" : "success"}
                  mono={false}
                >
                  {acc.frozen ? "Frozen" : "Initialized"}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[12.5px] font-medium leading-4 text-primary">
                  {acc.uiBalance}
                </span>
                <span className="font-mono text-[11px] leading-[15px] text-muted">
                  {acc.rawSummary}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {acc.actions.map((action) => (
                <Button
                  key={action.label}
                  variant="secondary"
                  size="sm"
                  disabled={action.locked}
                  onClick={
                    !action.locked && onAccountAction
                      ? () =>
                          onAccountAction(acc.tokenAccountAddress, action.label)
                      : undefined
                  }
                >
                  {action.locked ? (
                    <Lock className="size-[11px]" strokeWidth={1.9} />
                  ) : null}
                  <span>{action.label}</span>
                </Button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

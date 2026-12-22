import { AlertTriangle, ArrowRight, Check } from "lucide-react";
import { InspectorPane } from "@/components/shell/inspector-pane";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import {
  SegmentedControl,
  type SegmentedOption,
} from "@/components/ui/segmented-control";
import type { WorkbenchDraftData } from "@/data/workbench";

const INSPECTOR_TABS: readonly SegmentedOption<"summary" | "json">[] = [
  { value: "summary", label: "Summary" },
  { value: "json", label: "JSON" },
] as const;

interface SummaryInspectorProps {
  draft: WorkbenchDraftData;
  activeTab?: "summary" | "json";
  onTabChange?: (tab: "summary" | "json") => void;
  onReviewClick?: () => void;
}

export function SummaryInspector({
  draft,
  activeTab = "summary",
  onTabChange,
  onReviewClick,
}: SummaryInspectorProps) {
  const enabledExtensions = draft.extensions.filter(
    (e) => e.status === "enabled"
  );
  const allActiveTags = [
    "MetadataPointer",
    "TokenMetadata",
    ...enabledExtensions.map((e) => e.splTag),
  ];
  const noneAuthorities = draft.authorities.filter((a) => a.mode === "none");
  const irreversibleCount =
    enabledExtensions.filter((e) => Boolean(e.warningBadge)).length +
    noneAuthorities.length;
  const totalBytes = draft.baseAndFixedBytes + draft.utf8Bytes;

  return (
    <InspectorPane
      title="Live Summary"
      headerRight={
        <SegmentedControl
          options={INSPECTOR_TABS}
          value={activeTab}
          onChange={onTabChange}
          size="xs"
          ariaLabel="Summary view mode"
        />
      }
      footer={
        <>
          <span className="font-mono text-[11px] leading-[14px] text-muted">
            Genesis Verified
          </span>
          <span className="font-mono text-[11px] leading-[14px] text-code">
            EtWTR…krZBG
          </span>
        </>
      }
    >
      {activeTab === "json" ? (
        <pre className="overflow-x-auto rounded-[8px] border border-subtle bg-canvas p-3 font-mono text-[11px] leading-[16px] text-code">
          {JSON.stringify(
            {
              cluster: "devnet",
              name: draft.name,
              symbol: draft.symbol,
              decimals: Number(draft.decimals),
              extensions: allActiveTags,
              authorities: Object.fromEntries(
                draft.authorities.map((a) => [a.role, a.concreteAddress])
              ),
              projectedBytes: totalBytes,
            },
            null,
            2
          )}
        </pre>
      ) : (
        <>
          {/* Token Identity Digest */}
          <div className="flex items-center justify-between gap-2 rounded-[8px] border border-subtle bg-surface px-3 py-2.5">
            <div className="min-w-0 space-y-0.5">
              <p className="truncate text-[13px] font-medium leading-[17px] text-primary">
                {draft.name}
              </p>
              <p className="font-mono text-[11px] leading-[15px] text-muted">
                Token-2022 · {draft.decimals} decimals
              </p>
            </div>
            <Badge variant="accent" mono>
              {draft.symbol}
            </Badge>
          </div>

          {/* Enabled Extensions */}
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
              ENABLED EXTENSIONS ({allActiveTags.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {allActiveTags.map((tag) => (
                <Badge
                  key={tag}
                  variant={tag === "PermanentDelegate" ? "warning" : "code"}
                  mono
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* Irreversible Guardrail Callout */}
          {irreversibleCount > 0 ? (
            <Callout
              variant="warning"
              icon={<AlertTriangle className="size-[15px]" strokeWidth={1.9} />}
              title={`${irreversibleCount} Irreversible Items Flagged`}
            >
              PermanentDelegate and TransferFeeConfigAuthority = None require
              explicit sign-off.
            </Callout>
          ) : null}

          <hr className="border-0 border-t border-subtle" />

          {/* Mint Size & Rent Breakdown */}
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
              MINT SIZE &amp; DEVNET RENT
            </span>
            <dl className="flex flex-col gap-2 text-[12px] leading-4">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-secondary">Base + Fixed Extensions</dt>
                <dd className="font-mono text-body">
                  {draft.baseAndFixedBytes} bytes
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-secondary">TokenMetadata (UTF-8)</dt>
                <dd className="font-mono text-body">{draft.utf8Bytes} bytes</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="font-medium text-primary">Total Mint Account</dt>
                <dd className="font-mono font-medium text-primary">
                  {totalBytes} bytes
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-secondary">Tx Packing</dt>
                <dd className="font-mono text-body">
                  1 atomic tx (≤ 1,232 B)
                </dd>
              </div>
            </dl>
          </div>

          {/* Highlighted Rent Well */}
          <div className="flex flex-col gap-1.5 rounded-[9px] border border-default bg-surface px-3.5 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-medium leading-4 text-body">
                Estimated Rent
              </span>
              <span className="font-mono text-[15px] font-medium leading-5 text-primary">
                {draft.estimatedRentSol} SOL
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] leading-[15px] text-muted">
                Wallet Balance
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11.5px] leading-[15px] text-status-success">
                <Check className="size-3" strokeWidth={2.2} />
                {draft.connectedBalanceSol} SOL
              </span>
            </div>
          </div>

          {/* Primary Review & Deploy CTA */}
          <div className="flex flex-col gap-2.5">
            <Button
              variant="primary"
              size="md"
              className="h-[42px] w-full text-[13.5px]"
              onClick={onReviewClick}
            >
              <span>Review &amp; Deploy</span>
              <ArrowRight className="size-[15px]" strokeWidth={2} />
            </Button>
            <p className="text-[11.5px] leading-4 text-muted">
              Locks form and resolves every authority to a concrete base58
              address before signing.
            </p>
          </div>
        </>
      )}
    </InspectorPane>
  );
}

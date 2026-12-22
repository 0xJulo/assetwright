import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { InspectorPane } from "@/components/shell/inspector-pane";
import { Button } from "@/components/ui/button";
import type { WorkbenchDraftData } from "@/data/workbench";

interface DeployInspectorProps {
  draft: WorkbenchDraftData;
  onBackToEdit: () => void;
  onDeployClick: () => void;
}

export function DeployInspector({
  draft,
  onBackToEdit,
  onDeployClick,
}: DeployInspectorProps) {
  const totalBytes = draft.baseAndFixedBytes + draft.utf8Bytes;

  const checks = [
    { warn: false, label: "Zero validation errors" },
    { warn: false, label: "Devnet genesis verified (EtWTR…krZBG)" },
    { warn: false, label: "Standard wallet connected (Phantom)" },
    {
      warn: false,
      label: `SOL balance sufficient (${draft.connectedBalanceSol} / ${draft.estimatedRentSol} SOL)`,
    },
    { warn: true, label: "2 irreversible items → sign-off in MOD-02" },
  ];

  return (
    <InspectorPane
      title="Pre-Flight Deploy Checks"
      footer={
        <>
          <span className="font-mono text-[11px] leading-[14px] text-status-warning">
            Sign-off Required
          </span>
          <span className="font-mono text-[11px] leading-[14px] text-code">
            Opens MOD-02
          </span>
        </>
      }
    >
      {/* Pre-flight checklist */}
      <ul className="flex flex-col gap-2.5 rounded-[9px] border border-default bg-surface px-3.5 py-3">
        {checks.map((item) => (
          <li key={item.label} className="flex items-start gap-2">
            {item.warn ? (
              <AlertTriangle
                className="mt-0.5 size-3.5 shrink-0 text-status-warning"
                strokeWidth={1.9}
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 size-3.5 shrink-0 text-status-success"
                strokeWidth={1.9}
              />
            )}
            <span
              className={[
                "text-[12px] leading-4",
                item.warn ? "text-status-warning" : "text-body",
              ].join(" ")}
            >
              {item.label}
            </span>
          </li>
        ))}
      </ul>

      {/* Execution Plan (OP-01) */}
      <div className="flex flex-col gap-2">
        <span className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
          EXECUTION PLAN (OP-01)
        </span>
        <dl className="flex flex-col gap-2 text-[12px] leading-4">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-secondary">Mint Account Size</dt>
            <dd className="font-mono text-primary">{totalBytes} bytes</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-secondary">Estimated Rent + Fees</dt>
            <dd className="font-mono text-primary">0.00481 SOL</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-secondary">Transaction Count</dt>
            <dd className="font-mono text-primary">1 atomic tx (≤ 1,232 B)</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-secondary">Ephemeral Mint Key</dt>
            <dd className="font-mono text-primary">Memory only · discarded</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-secondary">Authority Handoff</dt>
            <dd className="font-mono text-primary">
              Auto-transfers Mint → Squads
            </dd>
          </div>
        </dl>
      </div>

      <hr className="border-0 border-t border-subtle" />

      {/* Deploy + Back actions */}
      <div className="flex flex-col gap-2.5">
        <Button
          variant="primary"
          size="md"
          className="h-[42px] w-full text-[13.5px]"
          onClick={onDeployClick}
        >
          <span>Deploy to Devnet</span>
          <ArrowRight className="size-[15px]" strokeWidth={2} />
        </Button>

        <Button
          variant="secondary"
          size="md"
          className="h-10 w-full"
          onClick={onBackToEdit}
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.8} />
          <span>Back to Edit</span>
        </Button>

        <p className="text-[11.5px] leading-4 text-muted">
          Saves a pending deployment receipt locally before broadcasting so
          reloads never orphan the mint.
        </p>
      </div>
    </InspectorPane>
  );
}

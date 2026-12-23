"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { SummaryInspector } from "@/components/workbench/summary-inspector";
import { ReviewView } from "@/components/workbench/review-view";
import { DeployInspector } from "@/components/workbench/deploy-inspector";
import { TabbedWorkbenchBody } from "@/components/workbench/tabbed-workbench-body";
import {
  HighRiskModal,
  type HighRiskModalConfig,
} from "@/components/modals/high-risk-modal";
import { TxStatusModal } from "@/components/modals/tx-status-modal";
import { MOCK_DEPLOYED_TOKENS, MOCK_DRAFTS } from "@/data/blueprints";
import { resolveWorkbenchDraft } from "@/data/workbench";

const DEPLOY_HIGH_RISK_CONFIG: HighRiskModalConfig = {
  mode: "warning",
  title: "Confirm Irreversible Powers",
  description:
    "Deploying this token permanently enables the following high-impact rules onchain. Acknowledge each to proceed:",
  cancelLabel: "Back to Review",
  confirmLabel: "Confirm & Sign Deploy",
  acknowledgements: [
    "PermanentDelegate — Grants unrestricted forced transfer and forced burn over every holder account until revoked.",
    "TransferFeeConfigAuthority = None — Permanently freezes fee rate & cap; settings can never be modified after deploy.",
  ],
};

export function WorkbenchClient() {
  const searchParams = useSearchParams();
  const { draft, isNewNav } = resolveWorkbenchDraft(
    searchParams.get("draft"),
    searchParams.get("blueprint")
  );

  const [reviewDraftId, setReviewDraftId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<"summary" | "json">(
    "summary"
  );
  const [confirmDeployOpen, setConfirmDeployOpen] = useState(false);
  const [txStatusOpen, setTxStatusOpen] = useState(false);
  const isReviewMode = reviewDraftId === draft.id;

  return (
    <AppShell
      activeNav={isNewNav ? "new" : undefined}
      activeDraftId={isNewNav ? undefined : draft.id}
      drafts={MOCK_DRAFTS}
      deployedTokens={MOCK_DEPLOYED_TOKENS}
      breadcrumb={
        <>
          <span className="text-muted">Drafts</span>
          <span className="text-muted" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-primary">{draft.name}</span>
          {isReviewMode ? (
            <Badge variant="accent" mono={false}>
              Review Mode · Locked
            </Badge>
          ) : (
            <>
              <Badge variant="accent" mono>
                {draft.symbol}
              </Badge>
              <span className="text-[12px] text-muted">· Saved locally</span>
            </>
          )}
        </>
      }
      inspector={
        isReviewMode ? (
          <DeployInspector
            draft={draft}
            onBackToEdit={() => setReviewDraftId(null)}
            onDeployClick={() => setConfirmDeployOpen(true)}
          />
        ) : (
          <SummaryInspector
            draft={draft}
            activeTab={inspectorTab}
            onTabChange={setInspectorTab}
            onReviewClick={() => setReviewDraftId(draft.id)}
          />
        )
      }
    >
      {isReviewMode ? (
        <ReviewView draft={draft} onBackToEdit={() => setReviewDraftId(null)} />
      ) : (
        <TabbedWorkbenchBody
          key={draft.id}
          draft={draft}
          onReviewClick={() => setReviewDraftId(draft.id)}
        />
      )}

      <HighRiskModal
        open={confirmDeployOpen}
        config={DEPLOY_HIGH_RISK_CONFIG}
        onClose={() => setConfirmDeployOpen(false)}
        onConfirm={() => {
          setConfirmDeployOpen(false);
          setTxStatusOpen(true);
        }}
      />

      <TxStatusModal
        open={txStatusOpen}
        onClose={() => setTxStatusOpen(false)}
        variant="confirmed"
        actionSummary="Token-2022 Mint Initialized on Devnet"
        consoleHref="/tokens/7xK9MockMeridianFundShareDevnetMint4pQ2"
      />
    </AppShell>
  );
}

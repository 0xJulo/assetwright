"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { IdentitySection } from "@/components/workbench/identity-section";
import { ExtensionRow } from "@/components/workbench/extension-row";
import { AuthorityRow } from "@/components/workbench/authority-row";
import { SummaryInspector } from "@/components/workbench/summary-inspector";
import { ReviewView } from "@/components/workbench/review-view";
import { DeployInspector } from "@/components/workbench/deploy-inspector";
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

  const complianceExtensions = draft.extensions.filter(
    (e) => e.group === "compliance"
  );
  const economicsExtensions = draft.extensions.filter(
    (e) => e.group === "economics"
  );
  const enabledCount = draft.extensions.filter(
    (e) => e.status === "enabled"
  ).length;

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
        <div
          key={draft.id}
          suppressHydrationWarning
          className="flex flex-col gap-6 px-9 py-7"
        >
          {/* Header & Section Jump Anchors */}
          <header className="flex flex-col gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[22px] font-semibold leading-7 tracking-[-0.015em] text-primary">
                  Token Creation Workbench
                </h1>
                <Badge variant="neutral" mono={false}>
                  {draft.blueprintLabel}
                </Badge>
              </div>
              <p className="text-[13px] leading-[19px] text-secondary">
                Configure Token-2022 identity, compliance extensions, and
                explicit authorities before Devnet deployment.
              </p>
            </div>

            <nav
              aria-label="Workbench sections"
              className="flex flex-wrap items-center gap-1.5"
            >
              <a
                href="#identity"
                className="rounded-[6px] border border-subtle bg-pane px-2.5 py-[5px] text-[12px] leading-[15px] text-muted transition-colors hover:border-default hover:text-primary"
              >
                1. Identity &amp; Metadata
              </a>
              <a
                href="#extensions"
                className="rounded-[6px] border border-strong bg-elevated px-2.5 py-[5px] text-[12px] font-medium leading-[15px] text-primary"
              >
                2. Extensions ({enabledCount} active)
              </a>
              <a
                href="#authorities"
                className="rounded-[6px] border border-subtle bg-pane px-2.5 py-[5px] text-[12px] leading-[15px] text-muted transition-colors hover:border-default hover:text-primary"
              >
                3. Authorities ({draft.authorities.length} roles)
              </a>
            </nav>
          </header>

          {/* Section 1: Identity & Metadata */}
          <IdentitySection
            name={draft.name}
            symbol={draft.symbol}
            decimals={draft.decimals}
            metadataUri={draft.metadataUri}
            utf8Bytes={draft.utf8Bytes}
            customFields={draft.customFields}
          />

          <hr className="border-0 border-t border-subtle" />

          {/* Section 2: Grouped Token-2022 Extensions */}
          <section
            id="extensions"
            aria-labelledby="extensions-heading"
            className="flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <h2
                  id="extensions-heading"
                  className="text-[15px] font-semibold leading-5 text-primary"
                >
                  2. Token-2022 Extensions
                </h2>
                <p className="text-[12px] leading-4 text-muted">
                  All 11 V1 extensions grouped by function. Incompatible
                  combinations disable inline.
                </p>
              </div>
              <Badge variant="accent" mono>
                {enabledCount} + 2 auto-coupled
              </Badge>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
                COMPLIANCE &amp; ACCESS CONTROLS
              </h3>
              {complianceExtensions.map((item) => (
                <ExtensionRow key={item.id} item={item} />
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
                ECONOMICS, YIELD &amp; LIFECYCLE
              </h3>
              {economicsExtensions.map((item) => (
                <ExtensionRow key={item.id} item={item} />
              ))}
            </div>
          </section>

          <hr className="border-0 border-t border-subtle" />

          {/* Section 3: Explicit Authorities */}
          <section
            id="authorities"
            aria-labelledby="authorities-heading"
            className="flex flex-col gap-3 pb-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <h2
                  id="authorities-heading"
                  className="text-[15px] font-semibold leading-5 text-primary"
                >
                  3. Explicit Authorities
                </h2>
                <p className="text-[12px] leading-4 text-muted">
                  Assign Connected Wallet, an external Squads multisig vault, or
                  intentionally set to None (irreversible).
                </p>
              </div>
              <Badge variant="code" mono>
                {draft.authorities.length} roles mapped
              </Badge>
            </div>

            <div className="flex flex-col gap-2">
              {draft.authorities.map((item) => (
                <AuthorityRow key={item.role} item={item} />
              ))}
            </div>
          </section>
        </div>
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

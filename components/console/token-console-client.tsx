"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { MintHeader } from "@/components/console/mint-header";
import { ConsoleOverview } from "@/components/console/console-overview";
import { HolderLookup } from "@/components/console/holder-lookup";
import { ControlCard } from "@/components/console/control-card";
import { AuthoritiesInspector } from "@/components/console/authorities-inspector";
import {
  ActionDrawer,
  type ActionDrawerKind,
  type ActionDrawerRequest,
} from "@/components/modals/action-drawer";
import {
  HighRiskModal,
  type HighRiskModalConfig,
} from "@/components/modals/high-risk-modal";
import { TxStatusModal } from "@/components/modals/tx-status-modal";
import { MOCK_DEPLOYED_TOKENS, MOCK_DRAFTS } from "@/data/blueprints";
import type { LiveConsoleMockData } from "@/data/console";

type ConsoleTabId = "overview" | "compliance" | "economics";

interface TokenConsoleClientProps {
  mint: LiveConsoleMockData;
}

const COMPLIANCE_CARD_IDS = new Set(["compliance", "forced-recovery"]);

export function TokenConsoleClient({ mint }: TokenConsoleClientProps) {
  const [activeTab, setActiveTab] = useState<ConsoleTabId>("overview");
  const [drawerReq, setDrawerReq] = useState<ActionDrawerRequest | null>(null);
  const [highRiskConfig, setHighRiskConfig] =
    useState<HighRiskModalConfig | null>(null);
  const [txModalSummary, setTxModalSummary] = useState<string | null>(null);

  const complianceCards = mint.controlCards.filter((c) =>
    COMPLIANCE_CARD_IDS.has(c.id)
  );
  const economicsCards = mint.controlCards.filter(
    (c) => !COMPLIANCE_CARD_IDS.has(c.id)
  );

  const tabs: readonly {
    id: ConsoleTabId;
    step: string;
    label: string;
    meta: string;
  }[] = [
    { id: "overview", step: "01", label: "Overview", meta: "Live" },
    {
      id: "compliance",
      step: "02",
      label: "Holders & Compliance",
      meta: `${mint.holderAccounts.length} accts`,
    },
    {
      id: "economics",
      step: "03",
      label: "Supply & Economics",
      meta: `${economicsCards.length} controls`,
    },
  ];

  function openDrawer(
    kind: ActionDrawerKind,
    extra?: { targetAccount?: string; authorityRole?: string }
  ) {
    setDrawerReq({
      kind,
      mintName: mint.name,
      mintSymbol: mint.symbol,
      ...extra,
    });
  }

  function handleAccountAction(
    tokenAccountAddress: string,
    actionLabel: string
  ) {
    if (actionLabel === "Freeze") {
      openDrawer("freeze", { targetAccount: tokenAccountAddress });
    } else if (actionLabel === "Thaw") {
      openDrawer("thaw", { targetAccount: tokenAccountAddress });
    } else if (actionLabel === "Harvest") {
      openDrawer("harvest", { targetAccount: tokenAccountAddress });
    }
  }

  function handleCardAction(cardId: string, actionLabel: string) {
    if (actionLabel === "Global Pause") {
      setHighRiskConfig({
        mode: "warning",
        title: "Activate Emergency Global Pause",
        description: `Pausing ${mint.name} (${mint.symbol}) immediately halts all transfers, mints, burns, and forced recovery across every holder account until resumed.`,
        confirmLabel: "Confirm & Pause Mint",
        acknowledgements: [
          "I understand all token movement across every holder account will halt immediately until PauseAuthority resumes the mint.",
        ],
      });
      return;
    }

    if (cardId === "supply" && actionLabel === "Burn Own Balance") {
      openDrawer("burn");
    } else if (cardId === "compliance" && actionLabel === "Default State") {
      openDrawer("default-state");
    } else if (cardId === "multiplier") {
      openDrawer("multiplier");
    } else if (cardId === "transfer-fees" && actionLabel === "Harvest Fees") {
      openDrawer("harvest");
    } else if (cardId === "metadata") {
      openDrawer("metadata");
    }
  }

  function handleTransferRole(role: string) {
    openDrawer("transfer-authority", { authorityRole: role });
  }

  function handleRevokeRole(role: string, holderShort: string) {
    setHighRiskConfig({
      mode: "revoke",
      title: "Permanently Revoke Authority",
      confirmLabel: `Revoke ${role}`,
      revokeTarget: {
        role,
        currentHolder: `${holderShort} (Connected Wallet)`,
      },
      acknowledgements: [
        `I understand this revocation is irreversible and ${role} can never be restored onchain.`,
      ],
    });
  }

  function handleDrawerSubmit(summary: string) {
    if (drawerReq?.kind === "transfer-authority") {
      const role = drawerReq.authorityRole ?? "Authority";
      setDrawerReq(null);
      setHighRiskConfig({
        mode: "warning",
        title: `Confirm ${role} Transfer`,
        description: `Transferring ${role} to Sqds7vK9…8pM4 immediately removes control from your connected wallet.`,
        confirmLabel: `Confirm & Transfer ${role}`,
        acknowledgements: [
          `I have verified the destination address and understand this wallet will immediately lose ${role}.`,
        ],
      });
      return;
    }

    setDrawerReq(null);
    setTxModalSummary(summary);
  }

  return (
    <AppShell
      activeMintAddress={mint.mintAddress}
      drafts={MOCK_DRAFTS}
      deployedTokens={MOCK_DEPLOYED_TOKENS}
      breadcrumb={
        <>
          <span className="text-muted">Deployed</span>
          <span className="text-muted" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-primary">{mint.name}</span>
          <Badge variant="accent" mono>
            {mint.symbol}
          </Badge>
          <Badge variant="muted" mono>
            {mint.shortAddress}
          </Badge>
        </>
      }
      inspector={
        <AuthoritiesInspector
          mint={mint}
          onTransferRole={handleTransferRole}
          onRevokeRole={handleRevokeRole}
        />
      }
    >
      <div
        suppressHydrationWarning
        className="flex flex-col gap-6 px-8 py-6 pb-10"
      >
        <MintHeader mint={mint} />

        {/* Clean Underline Tab Bar matching Workbench */}
        <div
          role="tablist"
          aria-label="Management console sections"
          className="flex items-center gap-6 border-b border-subtle"
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={[
                  "-mb-px flex cursor-pointer items-center gap-2 border-b-2 pb-3 text-[13px] leading-[18px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent",
                  isActive
                    ? "border-accent font-medium text-primary"
                    : "border-transparent font-normal text-muted hover:text-body",
                ].join(" ")}
              >
                <span
                  className={[
                    "font-mono text-[11px]",
                    isActive ? "text-accent" : "text-muted",
                  ].join(" ")}
                >
                  {tab.step}
                </span>
                <span>{tab.label}</span>
                <span
                  className={[
                    "rounded-[5px] px-1.5 py-[1px] font-mono text-[10.5px] leading-[14px]",
                    isActive
                      ? "bg-accent-subtle text-accent"
                      : "bg-surface text-muted",
                  ].join(" ")}
                >
                  {tab.meta}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        <div role="tabpanel">
          {activeTab === "overview" ? (
            <ConsoleOverview mint={mint} onQuickAction={handleCardAction} />
          ) : activeTab === "compliance" ? (
            <div className="flex flex-col gap-5">
              <HolderLookup
                defaultQuery={mint.lookupQuery}
                accounts={mint.holderAccounts}
                onAccountAction={handleAccountAction}
              />

              <section className="flex flex-col gap-3">
                <h2 className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
                  COMPLIANCE &amp; EMERGENCY CONTROLS
                </h2>
                <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-2">
                  {complianceCards.map((card) => (
                    <ControlCard
                      key={card.id}
                      card={card}
                      onActionClick={handleCardAction}
                    />
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <section className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
                  SUPPLY, YIELD, FEES &amp; METADATA
                </h2>
                <p className="text-[11.5px] leading-4 text-muted">
                  Gated by live on-chain authority
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-2">
                {economicsCards.map((card) => (
                  <ControlCard
                    key={card.id}
                    card={card}
                    onActionClick={handleCardAction}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      <ActionDrawer
        open={drawerReq !== null}
        request={drawerReq}
        onClose={() => setDrawerReq(null)}
        onSubmit={handleDrawerSubmit}
      />

      <HighRiskModal
        open={highRiskConfig !== null}
        config={highRiskConfig}
        onClose={() => setHighRiskConfig(null)}
        onConfirm={() => {
          const summary =
            highRiskConfig?.mode === "revoke"
              ? "Authority Permanently Revoked on Devnet"
              : "High-Risk Action Confirmed on Devnet";
          setHighRiskConfig(null);
          setTxModalSummary(summary);
        }}
      />

      <TxStatusModal
        open={txModalSummary !== null}
        onClose={() => setTxModalSummary(null)}
        variant="confirmed"
        actionSummary={txModalSummary ?? undefined}
      />
    </AppShell>
  );
}

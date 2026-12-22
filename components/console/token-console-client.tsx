"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { MintHeader } from "@/components/console/mint-header";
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

interface TokenConsoleClientProps {
  mint: LiveConsoleMockData;
}

export function TokenConsoleClient({ mint }: TokenConsoleClientProps) {
  const [drawerReq, setDrawerReq] = useState<ActionDrawerRequest | null>(null);
  const [highRiskConfig, setHighRiskConfig] =
    useState<HighRiskModalConfig | null>(null);
  const [txModalSummary, setTxModalSummary] = useState<string | null>(null);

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
        className="flex flex-col gap-[22px] px-8 py-6 pb-10"
      >
        <MintHeader mint={mint} />

        <HolderLookup
          defaultQuery={mint.lookupQuery}
          accounts={mint.holderAccounts}
          onAccountAction={handleAccountAction}
        />

        <section
          aria-labelledby="controls-heading"
          className="flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="controls-heading"
              className="text-[15px] font-semibold leading-5 text-primary"
            >
              Operations &amp; Extension Controls
            </h2>
            <p className="text-[11.5px] leading-4 text-muted">
              Rendered only for enabled extensions · Gated by live on-chain
              authority
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-2">
            {mint.controlCards.map((card) => (
              <ControlCard
                key={card.id}
                card={card}
                onActionClick={handleCardAction}
              />
            ))}
          </div>
        </section>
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

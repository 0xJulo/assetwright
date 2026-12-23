"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IdentitySection } from "@/components/workbench/identity-section";
import { ExtensionRow } from "@/components/workbench/extension-row";
import { AuthorityRow } from "@/components/workbench/authority-row";
import type { WorkbenchDraftData } from "@/data/workbench";

type WorkbenchTabId = "identity" | "extensions" | "authorities";

interface TabbedWorkbenchBodyProps {
  draft: WorkbenchDraftData;
  onReviewClick: () => void;
}

export function TabbedWorkbenchBody({
  draft,
  onReviewClick,
}: TabbedWorkbenchBodyProps) {
  const [activeTab, setActiveTab] = useState<WorkbenchTabId>("identity");

  const complianceExtensions = draft.extensions.filter(
    (e) => e.group === "compliance"
  );
  const economicsExtensions = draft.extensions.filter(
    (e) => e.group === "economics"
  );
  const enabledCount = draft.extensions.filter(
    (e) => e.status === "enabled"
  ).length;

  const tabs: readonly {
    id: WorkbenchTabId;
    step: string;
    label: string;
    meta: string;
  }[] = [
    {
      id: "identity",
      step: "01",
      label: "Identity & Metadata",
      meta: `${draft.utf8Bytes} B`,
    },
    {
      id: "extensions",
      step: "02",
      label: "Token Extensions",
      meta: `${enabledCount} active`,
    },
    {
      id: "authorities",
      step: "03",
      label: "Authorities",
      meta: `${draft.authorities.length} roles`,
    },
  ];

  return (
    <div
      suppressHydrationWarning
      className="flex min-h-full flex-col justify-between gap-8 px-10 py-8"
    >
      <div className="flex flex-col gap-6">
        {/* Minimal Header */}
        <header className="flex flex-col gap-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[22px] font-semibold leading-7 tracking-[-0.015em] text-primary">
                {draft.name}
              </h1>
              <Badge variant="neutral" mono={false}>
                {draft.blueprintLabel}
              </Badge>
            </div>
            <p className="text-[13px] leading-[19px] text-secondary">
              Work through each step at your own pace—changes auto-save locally
              and update the live summary on the right.
            </p>
          </div>

          {/* Clean Underline Tab Bar */}
          <div
            role="tablist"
            aria-label="Workbench configuration steps"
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
        </header>

        {/* Active Tab Panel */}
        <div role="tabpanel" className="pt-1">
          {activeTab === "identity" ? (
            <IdentitySection
              name={draft.name}
              symbol={draft.symbol}
              decimals={draft.decimals}
              metadataUri={draft.metadataUri}
              utf8Bytes={draft.utf8Bytes}
              customFields={draft.customFields}
            />
          ) : activeTab === "extensions" ? (
            <section
              aria-labelledby="tab-extensions-heading"
              className="flex flex-col gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-0.5">
                  <h2
                    id="tab-extensions-heading"
                    className="text-[15px] font-semibold leading-5 text-primary"
                  >
                    Token-2022 Extensions
                  </h2>
                  <p className="text-[12px] leading-4 text-muted">
                    Enabled extensions expand inline; optional extensions stay
                    compact until enabled.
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
                  <ExtensionRow key={item.id} item={item} compact />
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
                  ECONOMICS, YIELD &amp; LIFECYCLE
                </h3>
                {economicsExtensions.map((item) => (
                  <ExtensionRow key={item.id} item={item} compact />
                ))}
              </div>
            </section>
          ) : (
            <section
              aria-labelledby="tab-authorities-heading"
              className="flex flex-col gap-3.5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-0.5">
                  <h2
                    id="tab-authorities-heading"
                    className="text-[15px] font-semibold leading-5 text-primary"
                  >
                    Explicit Authorities
                  </h2>
                  <p className="text-[12px] leading-4 text-muted">
                    Assign Connected Wallet, an external Squads multisig vault,
                    or intentionally set to None (irreversible).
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
          )}
        </div>
      </div>

      {/* Quiet Step Navigation Footer */}
      <footer className="flex items-center justify-between border-t border-subtle pt-5">
        <div>
          {activeTab === "extensions" ? (
            <Button
              variant="ghost"
              size="md"
              onClick={() => setActiveTab("identity")}
            >
              <ArrowLeft className="size-3.5" strokeWidth={1.8} />
              <span>Identity &amp; Metadata</span>
            </Button>
          ) : activeTab === "authorities" ? (
            <Button
              variant="ghost"
              size="md"
              onClick={() => setActiveTab("extensions")}
            >
              <ArrowLeft className="size-3.5" strokeWidth={1.8} />
              <span>Token Extensions</span>
            </Button>
          ) : (
            <span className="font-mono text-[11px] text-muted">
              Step 1 of 3 · Auto-saved locally
            </span>
          )}
        </div>

        <div>
          {activeTab === "identity" ? (
            <Button
              variant="secondary"
              size="md"
              onClick={() => setActiveTab("extensions")}
            >
              <span>Next: Token Extensions</span>
              <ArrowRight className="size-3.5" strokeWidth={1.8} />
            </Button>
          ) : activeTab === "extensions" ? (
            <Button
              variant="secondary"
              size="md"
              onClick={() => setActiveTab("authorities")}
            >
              <span>Next: Authorities</span>
              <ArrowRight className="size-3.5" strokeWidth={1.8} />
            </Button>
          ) : (
            <Button variant="primary" size="md" onClick={onReviewClick}>
              <span>Review &amp; Deploy</span>
              <ArrowRight className="size-3.5" strokeWidth={2} />
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}

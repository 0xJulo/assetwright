import { ArrowRight, Search, Sparkles } from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { BlueprintCard } from "@/components/home/blueprint-card";
import { ActionCard } from "@/components/home/action-card";
import {
  MOCK_DEPLOYED_TOKENS,
  MOCK_DRAFTS,
  RWA_BLUEPRINTS,
} from "@/data/blueprints";

export default function HomePage() {
  return (
    <AppShell
      activeNav="home"
      drafts={MOCK_DRAFTS}
      deployedTokens={MOCK_DEPLOYED_TOKENS}
      breadcrumb={
        <>
          <span className="font-medium text-primary">Home</span>
          <span className="text-muted" aria-hidden="true">
            ·
          </span>
          <span className="text-[12.5px] text-muted">
            Token-2022 RWA Studio
          </span>
        </>
      }
    >
      <div className="mx-auto flex w-full max-w-[1168px] flex-col gap-8 px-8 py-11 lg:px-16">
        {/* Hero */}
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent" mono={false}>
              Token-2022 Exclusive
            </Badge>
            <Badge variant="neutral" mono={false}>
              11 V1 Extensions
            </Badge>
            <Badge variant="success" mono={false}>
              Solana Devnet Sandbox
            </Badge>
          </div>

          <h1 className="text-[28px] font-semibold leading-9 tracking-[-0.02em] text-primary">
            Tokenise &amp; manage regulated RWAs on Solana
          </h1>

          <p className="max-w-[760px] text-[14px] leading-[21px] text-secondary">
            Start from an opinionated RWA blueprint or craft a custom Token-2022
            configuration from scratch. Built-in compatibility guardrails, live
            rent estimation, and a dedicated day-2 console.
          </p>
        </header>

        <hr className="border-0 border-t border-subtle" />

        {/* Section 1: Opinionated RWA Blueprints */}
        <section aria-labelledby="blueprints-heading" className="flex flex-col gap-4">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-0.5">
              <h2
                id="blueprints-heading"
                className="text-[16px] font-semibold leading-[22px] text-primary"
              >
                Start from an RWA Blueprint
              </h2>
              <p className="text-[12.5px] leading-[17px] text-muted">
                Pre-filled Token-2022 recipes with institutional compliance
                defaults—fully editable in the workbench.
              </p>
            </div>

            <Badge variant="muted" mono>
              {RWA_BLUEPRINTS.length} Presets
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {RWA_BLUEPRINTS.map((blueprint) => (
              <BlueprintCard key={blueprint.id} blueprint={blueprint} />
            ))}
          </div>
        </section>

        {/* Section 2: Start from Scratch & Import Existing Mint */}
        <section
          aria-label="Custom creation and mint import"
          className="grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          <ActionCard
            surface="surface"
            iconVariant="elevated"
            icon={<Sparkles className="size-[18px]" strokeWidth={1.75} />}
            title="Start from Scratch"
            description="Open a blank workbench and toggle any of the 11 V1 Token-2022 extensions."
            actionLabel="Blank Draft"
            actionHref="/workbench"
            actionVariant="primary"
            actionIcon={<ArrowRight className="size-3.5" strokeWidth={2} />}
          />

          <ActionCard
            surface="pane"
            iconVariant="surface"
            icon={<Search className="size-[18px] text-secondary" strokeWidth={1.75} />}
            title="Import Devnet Mint"
            description="Paste an existing Token-2022 mint address to inspect live RPC state and manage it."
            actionLabel="Import Mint"
            actionVariant="secondary"
          />
        </section>
      </div>
    </AppShell>
  );
}

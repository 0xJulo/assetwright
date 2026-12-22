"use client";

import { useState } from "react";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { ActionCard } from "@/components/home/action-card";
import { ImportMintModal } from "@/components/modals/import-mint-modal";

export function HomeActionRow() {
  const [importOpen, setImportOpen] = useState(false);

  return (
    <>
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
          icon={
            <Search
              className="size-[18px] text-secondary"
              strokeWidth={1.75}
            />
          }
          title="Import Devnet Mint"
          description="Paste an existing Token-2022 mint address to inspect live RPC state and manage it."
          actionLabel="Import Mint"
          actionVariant="secondary"
          onActionClick={() => setImportOpen(true)}
        />
      </section>

      <ImportMintModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
      />
    </>
  );
}

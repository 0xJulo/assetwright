"use client";

import { useState, type ReactNode } from "react";
import { TopBar } from "@/components/shell/top-bar";
import { Sidebar } from "@/components/shell/sidebar";
import { ConnectWalletModal } from "@/components/modals/connect-wallet-modal";
import { ImportMintModal } from "@/components/modals/import-mint-modal";
import type {
  SidebarDeployedItem,
  SidebarDraftItem,
} from "@/data/blueprints";

interface AppShellProps {
  breadcrumb: ReactNode;
  activeNav?: "home" | "new" | "import";
  activeDraftId?: string;
  activeMintAddress?: string;
  drafts: readonly SidebarDraftItem[];
  deployedTokens: readonly SidebarDeployedItem[];
  inspector?: ReactNode;
  children: ReactNode;
}

export function AppShell({
  breadcrumb,
  activeNav,
  activeDraftId,
  activeMintAddress,
  drafts,
  deployedTokens,
  inspector,
  children,
}: AppShellProps) {
  const [walletOpen, setWalletOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-canvas text-body">
      <TopBar
        breadcrumb={breadcrumb}
        onWalletClick={() => setWalletOpen(true)}
      />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          activeNav={activeNav}
          activeDraftId={activeDraftId}
          activeMintAddress={activeMintAddress}
          drafts={drafts}
          deployedTokens={deployedTokens}
          onImportClick={() => setImportOpen(true)}
        />
        <main className="min-w-0 flex-1 overflow-y-auto bg-canvas">
          {children}
        </main>
        {inspector}
      </div>

      <ConnectWalletModal
        open={walletOpen}
        onClose={() => setWalletOpen(false)}
      />
      <ImportMintModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
      />
    </div>
  );
}

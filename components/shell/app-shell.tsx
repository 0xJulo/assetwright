import type { ReactNode } from "react";
import { TopBar } from "@/components/shell/top-bar";
import { Sidebar } from "@/components/shell/sidebar";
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
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-canvas text-body">
      <TopBar breadcrumb={breadcrumb} />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          activeNav={activeNav}
          activeDraftId={activeDraftId}
          activeMintAddress={activeMintAddress}
          drafts={drafts}
          deployedTokens={deployedTokens}
        />
        <main className="min-w-0 flex-1 overflow-y-auto bg-canvas">
          {children}
        </main>
        {inspector}
      </div>
    </div>
  );
}

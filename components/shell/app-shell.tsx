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
  drafts: readonly SidebarDraftItem[];
  deployedTokens: readonly SidebarDeployedItem[];
  children: ReactNode;
}

export function AppShell({
  breadcrumb,
  activeNav = "home",
  drafts,
  deployedTokens,
  children,
}: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-body">
      <TopBar breadcrumb={breadcrumb} />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          activeNav={activeNav}
          drafts={drafts}
          deployedTokens={deployedTokens}
        />
        <main className="min-w-0 flex-1 overflow-y-auto bg-canvas">
          {children}
        </main>
      </div>
    </div>
  );
}

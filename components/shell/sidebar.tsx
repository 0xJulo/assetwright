import { Download, Folder, Home, Plus } from "lucide-react";
import {
  SidebarNavItem,
  SidebarResourceItem,
} from "@/components/shell/sidebar-item";
import type {
  SidebarDeployedItem,
  SidebarDraftItem,
} from "@/data/blueprints";

interface SidebarProps {
  activeNav?: "home" | "new" | "import";
  activeDraftId?: string;
  activeMintAddress?: string;
  drafts: readonly SidebarDraftItem[];
  deployedTokens: readonly SidebarDeployedItem[];
  onImportClick?: () => void;
}

export function Sidebar({
  activeNav,
  activeDraftId,
  activeMintAddress,
  drafts,
  deployedTokens,
  onImportClick,
}: SidebarProps) {
  return (
    <aside className="flex w-[244px] shrink-0 flex-col justify-between border-r border-subtle bg-pane">
      {/* Top Navigation & Lists */}
      <div className="flex flex-col gap-4 overflow-y-auto px-2.5 py-3">
        <nav aria-label="Primary" className="flex flex-col gap-0.5">
          <SidebarNavItem
            icon={<Home className="size-3.5" strokeWidth={1.8} />}
            label="Home"
            href="/"
            active={activeNav === "home"}
          />
          <SidebarNavItem
            icon={<Plus className="size-3.5" strokeWidth={1.8} />}
            label="New Token"
            href="/workbench"
            active={activeNav === "new"}
          />
          <SidebarNavItem
            icon={<Download className="size-3.5" strokeWidth={1.8} />}
            label="Import Mint"
            active={activeNav === "import"}
            onClick={onImportClick}
          />
        </nav>

        <hr className="w-full border-0 border-t border-subtle" />

        {/* Drafts Section */}
        <section aria-label="Drafts" className="flex flex-col gap-1">
          <div className="flex items-center justify-between px-2.5 pb-0.5">
            <h2 className="text-[11.5px] font-medium leading-[15px] text-muted">
              Drafts
            </h2>
            <span className="font-mono text-[10.5px] leading-[14px] text-muted">
              {drafts.length}
            </span>
          </div>

          {drafts.length === 0 ? (
            <div className="rounded-[7px] border border-subtle bg-surface p-2.5 text-[11.5px] leading-4 text-muted">
              No local drafts yet. Pick a blueprint or start from scratch.
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {drafts.map((draft) => (
                <SidebarResourceItem
                  key={draft.id}
                  icon={<Folder className="size-[13px]" strokeWidth={1.6} />}
                  title={draft.name}
                  subtitle={`${draft.extensionCount} extensions · ${draft.symbol}`}
                  meta={draft.updatedLabel}
                  href={`/workbench?draft=${draft.id}`}
                  active={activeDraftId === draft.id}
                  metaTone="accent"
                />
              ))}
            </div>
          )}
        </section>

        {/* Deployed Tokens Section */}
        <section aria-label="Deployed Tokens" className="flex flex-col gap-1">
          <div className="flex items-center justify-between px-2.5 pb-0.5">
            <h2 className="text-[11.5px] font-medium leading-[15px] text-muted">
              Deployed Tokens
            </h2>
            <span className="font-mono text-[10.5px] leading-[14px] text-muted">
              {deployedTokens.length}
            </span>
          </div>

          {deployedTokens.length === 0 ? (
            <div className="rounded-[7px] border border-subtle bg-surface p-2.5 text-[11.5px] leading-4 text-muted">
              No deployed or pinned mints. Deploy a draft or import a Devnet
              mint.
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {deployedTokens.map((token) => (
                <SidebarResourceItem
                  key={token.mintAddress}
                  title={token.name}
                  subtitle={`${token.shortAddress} · ${token.symbol}`}
                  meta={token.source}
                  href={`/tokens/${token.mintAddress}`}
                  active={activeMintAddress === token.mintAddress}
                  metaTone="success"
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Non-Custodial & Genesis Footer */}
      <footer className="flex flex-col gap-1 border-t border-subtle px-3.5 py-3">
        <p className="text-[11.5px] font-medium leading-[15px] text-secondary">
          Non-Custodial · Zero Backend
        </p>
        <p className="text-[11px] leading-[15px] text-muted">
          Drafts stay in browser storage. Keys never leave your wallet.
        </p>
        <div className="flex items-center gap-1.5 pt-1 font-mono text-[10.5px] leading-[14px]">
          <span className="text-muted">Genesis:</span>
          <span className="text-code">EtWTR…krZBG</span>
        </div>
      </footer>
    </aside>
  );
}

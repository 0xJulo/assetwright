import type { ReactNode } from "react";
import { BrandMark } from "@/components/ui/brand-mark";
import { DevnetBadge } from "@/components/shell/devnet-badge";
import { WalletPill } from "@/components/shell/wallet-pill";

interface TopBarProps {
  breadcrumb: ReactNode;
  walletAddress?: string;
  walletBalanceSol?: string;
  onWalletClick?: () => void;
}

export function TopBar({
  breadcrumb,
  walletAddress = "9xR2…3mK8",
  walletBalanceSol = "4.82",
  onWalletClick,
}: TopBarProps) {
  return (
    <header className="flex h-12 shrink-0 items-center border-b border-subtle bg-pane">
      {/* Left Brand Cell — aligned to 244px sidebar */}
      <div className="flex h-full w-[244px] shrink-0 items-center border-r border-subtle px-4">
        <BrandMark />
      </div>

      {/* Main Top Chrome */}
      <div className="flex min-w-0 flex-1 items-center justify-between gap-4 px-6">
        <div className="flex min-w-0 items-center gap-2 text-[13px] leading-[18px]">
          {breadcrumb}
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <DevnetBadge />
          <WalletPill
            address={walletAddress}
            balanceSol={walletBalanceSol}
            onClick={onWalletClick}
          />
        </div>
      </div>
    </header>
  );
}

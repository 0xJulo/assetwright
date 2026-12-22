import Link from "next/link";
import type { ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { IconBox, type IconBoxVariant } from "@/components/ui/icon-box";

interface ActionCardProps {
  icon: ReactNode;
  iconVariant?: IconBoxVariant;
  surface?: "surface" | "pane";
  title: string;
  description: string;
  actionLabel: string;
  actionHref?: string;
  actionIcon?: ReactNode;
  actionVariant?: ButtonVariant;
  onActionClick?: () => void;
}

const LINK_VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-action-primary text-inverse font-semibold hover:bg-action-primary-hover",
  secondary:
    "bg-surface text-primary font-medium border border-strong hover:bg-elevated",
  ghost:
    "bg-transparent text-body font-medium hover:bg-elevated hover:text-primary",
};

export function ActionCard({
  icon,
  iconVariant = "surface",
  surface = "pane",
  title,
  description,
  actionLabel,
  actionHref,
  actionIcon,
  actionVariant = "secondary",
  onActionClick,
}: ActionCardProps) {
  return (
    <div
      className={[
        "flex items-center justify-between gap-4 rounded-[10px] border border-default px-5 py-[18px]",
        surface === "surface" ? "bg-surface" : "bg-pane",
      ].join(" ")}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <IconBox variant={iconVariant} size="md">
          {icon}
        </IconBox>
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-[14.5px] font-semibold leading-[19px] text-primary">
            {title}
          </h3>
          <p className="text-[12px] leading-[17px] text-secondary">
            {description}
          </p>
        </div>
      </div>

      {actionHref ? (
        <Link
          href={actionHref}
          className={[
            "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-[8px] px-3.5 text-[12.5px] leading-4 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent",
            LINK_VARIANT_CLASSES[actionVariant],
          ].join(" ")}
        >
          <span>{actionLabel}</span>
          {actionIcon}
        </Link>
      ) : (
        <Button variant={actionVariant} size="md" onClick={onActionClick}>
          <span>{actionLabel}</span>
          {actionIcon}
        </Button>
      )}
    </div>
  );
}

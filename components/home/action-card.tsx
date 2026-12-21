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
  actionIcon?: ReactNode;
  actionVariant?: ButtonVariant;
}

export function ActionCard({
  icon,
  iconVariant = "surface",
  surface = "pane",
  title,
  description,
  actionLabel,
  actionIcon,
  actionVariant = "secondary",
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

      <Button variant={actionVariant} size="md">
        <span>{actionLabel}</span>
        {actionIcon}
      </Button>
    </div>
  );
}

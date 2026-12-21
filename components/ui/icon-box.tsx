import type { ReactNode } from "react";

export type IconBoxVariant = "surface" | "elevated" | "accent";
export type IconBoxSize = "sm" | "md";

interface IconBoxProps {
  children: ReactNode;
  variant?: IconBoxVariant;
  size?: IconBoxSize;
  className?: string;
}

const VARIANT_CLASSES: Record<IconBoxVariant, string> = {
  surface: "bg-surface border-subtle text-body",
  elevated: "bg-elevated border-default text-primary",
  accent: "bg-accent-subtle border-accent-border text-accent",
};

const SIZE_CLASSES: Record<IconBoxSize, string> = {
  sm: "size-[30px] rounded-[7px]",
  md: "size-9 rounded-[8px]",
};

export function IconBox({
  children,
  variant = "surface",
  size = "sm",
  className = "",
}: IconBoxProps) {
  return (
    <div
      className={[
        "inline-flex shrink-0 items-center justify-center border",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}

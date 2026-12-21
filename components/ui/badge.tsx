import type { ReactNode } from "react";

export type BadgeVariant =
  | "code"
  | "neutral"
  | "muted"
  | "accent"
  | "success"
  | "warning"
  | "danger";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  mono?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  code: "bg-code text-code border-subtle",
  neutral: "bg-surface text-secondary border-default",
  muted: "bg-surface text-muted border-subtle",
  accent: "bg-accent-subtle text-accent border-accent-border",
  success:
    "bg-status-success-subtle text-status-success border-status-success-border",
  warning:
    "bg-status-warning-subtle text-status-warning border-status-warning-border",
  danger:
    "bg-status-danger-subtle text-status-danger border-status-danger-border",
};

export function Badge({
  children,
  variant = "code",
  mono,
  className = "",
}: BadgeProps) {
  const isMono = mono ?? variant === "code";

  return (
    <span
      className={[
        "inline-flex items-center rounded-[5px] border px-[7px] py-[2.5px] text-[11px] leading-[14px]",
        isMono ? "font-mono font-normal" : "font-sans font-medium",
        VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  );
}

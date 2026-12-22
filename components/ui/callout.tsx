import type { ReactNode } from "react";

export type CalloutVariant =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger";

interface CalloutProps {
  variant?: CalloutVariant;
  icon?: ReactNode;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}

const CONTAINER_CLASSES: Record<CalloutVariant, string> = {
  neutral: "bg-surface border-default",
  accent: "bg-accent-subtle border-accent-border",
  success: "bg-status-success-subtle border-status-success-border",
  warning: "bg-status-warning-subtle border-status-warning-border",
  danger: "bg-status-danger-subtle border-status-danger-border",
};

const TITLE_CLASSES: Record<CalloutVariant, string> = {
  neutral: "text-primary",
  accent: "text-primary",
  success: "text-status-success",
  warning: "text-status-warning",
  danger: "text-status-danger",
};

const ICON_CLASSES: Record<CalloutVariant, string> = {
  neutral: "text-secondary",
  accent: "text-accent",
  success: "text-status-success",
  warning: "text-status-warning",
  danger: "text-status-danger",
};

export function Callout({
  variant = "neutral",
  icon,
  title,
  children,
  action,
  className = "",
}: CalloutProps) {
  return (
    <div
      className={[
        "flex items-start justify-between gap-3 rounded-[8px] border px-3 py-2.5",
        CONTAINER_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        {icon ? (
          <span className={["mt-0.5 shrink-0", ICON_CLASSES[variant]].join(" ")}>
            {icon}
          </span>
        ) : null}

        <div className="min-w-0 space-y-0.5">
          {title ? (
            <p
              className={[
                "text-[12px] font-medium leading-4",
                TITLE_CLASSES[variant],
              ].join(" ")}
            >
              {title}
            </p>
          ) : null}
          {children ? (
            <div className="text-[11.5px] leading-4 text-body">{children}</div>
          ) : null}
        </div>
      </div>

      {action ? <div className="shrink-0 self-center">{action}</div> : null}
    </div>
  );
}

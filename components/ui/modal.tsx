"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export type ModalTone = "default" | "accent" | "success" | "warning" | "danger";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  titleBadge?: ReactNode;
  titleIcon?: ReactNode;
  tone?: ModalTone;
  maxWidthClassName?: string;
  children: ReactNode;
  footer?: ReactNode;
}

const BORDER_CLASSES: Record<ModalTone, string> = {
  default: "border-strong",
  accent: "border-accent-border",
  success: "border-status-success-border",
  warning: "border-status-warning-border",
  danger: "border-status-danger-border",
};

const TITLE_CLASSES: Record<ModalTone, string> = {
  default: "text-primary",
  accent: "text-primary",
  success: "text-primary",
  warning: "text-primary",
  danger: "text-status-danger",
};

export function Modal({
  open,
  onClose,
  title,
  titleBadge,
  titleIcon,
  tone = "default",
  maxWidthClassName = "max-w-[464px]",
  children,
  footer,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={[
          "flex w-full flex-col overflow-hidden rounded-[12px] border bg-pane shadow-2xl",
          BORDER_CLASSES[tone],
          maxWidthClassName,
        ].join(" ")}
      >
        <div className="flex items-center justify-between gap-3 border-b border-subtle px-5 py-4">
          <div className="flex min-w-0 items-center gap-2">
            {titleIcon ? <span className="shrink-0">{titleIcon}</span> : null}
            <h2
              className={[
                "truncate text-[15px] font-semibold leading-5",
                TITLE_CLASSES[tone],
              ].join(" ")}
            >
              {title}
            </h2>
            {titleBadge}
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-muted transition-colors hover:bg-elevated hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            <X className="size-4" strokeWidth={1.8} />
          </button>
        </div>

        <div className="flex max-h-[75vh] flex-col gap-3.5 overflow-y-auto px-5 py-4">
          {children}
        </div>

        {footer ? (
          <div className="flex items-center justify-end gap-2.5 border-t border-subtle bg-canvas px-5 py-3.5">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

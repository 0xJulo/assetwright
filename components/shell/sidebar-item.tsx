import Link from "next/link";
import type { ReactNode } from "react";

interface SidebarNavItemProps {
  icon: ReactNode;
  label: string;
  href?: string;
  active?: boolean;
  onClick?: () => void;
}

export function SidebarNavItem({
  icon,
  label,
  href,
  active = false,
  onClick,
}: SidebarNavItemProps) {
  const classes = [
    "flex w-full cursor-pointer items-center gap-[9px] rounded-[7px] px-2.5 py-[7px] text-left text-[13px] leading-[18px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent",
    active
      ? "bg-elevated font-medium text-primary"
      : "font-normal text-body hover:bg-surface hover:text-primary",
  ].join(" ");

  const content = (
    <>
      <span className={active ? "text-accent" : "text-secondary"}>{icon}</span>
      <span className="truncate">{label}</span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={classes}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={classes}
    >
      {content}
    </button>
  );
}

interface SidebarResourceItemProps {
  icon?: ReactNode;
  title: string;
  subtitle: string;
  meta: string;
  href?: string;
  active?: boolean;
  metaTone?: "accent" | "success";
}

export function SidebarResourceItem({
  icon,
  title,
  subtitle,
  meta,
  href,
  active = false,
  metaTone = "accent",
}: SidebarResourceItemProps) {
  const classes = [
    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2.5 py-[7px] text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent",
    active ? "bg-elevated" : "hover:bg-surface",
  ].join(" ");

  const activeMetaClass =
    metaTone === "success" ? "text-status-success" : "text-accent";

  const content = (
    <>
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center gap-[7px]">
          {icon ? (
            <span className={active ? "text-accent" : "text-muted"}>
              {icon}
            </span>
          ) : null}
          <span
            className={[
              "truncate text-[12.5px] leading-4",
              active ? "font-medium text-primary" : "font-normal text-body",
            ].join(" ")}
          >
            {title}
          </span>
        </div>
        <p className="truncate font-mono text-[10.5px] leading-[14px] text-muted">
          {subtitle}
        </p>
      </div>
      <span
        className={[
          "shrink-0 font-mono text-[11px] leading-[14px]",
          active ? activeMetaClass : "text-muted",
        ].join(" ")}
      >
        {meta}
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={classes}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      className={classes}
    >
      {content}
    </button>
  );
}

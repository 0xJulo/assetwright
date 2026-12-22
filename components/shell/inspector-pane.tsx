import type { ReactNode } from "react";

interface InspectorPaneProps {
  title: string;
  headerRight?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function InspectorPane({
  title,
  headerRight,
  children,
  footer,
  className = "",
}: InspectorPaneProps) {
  return (
    <aside
      className={[
        "flex w-[352px] shrink-0 flex-col justify-between border-l border-subtle bg-pane",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-subtle px-[18px] py-3">
          <h2 className="text-[13px] font-medium leading-[18px] text-primary">
            {title}
          </h2>
          {headerRight}
        </div>

        <div className="flex flex-1 flex-col gap-[18px] overflow-y-auto px-[18px] py-5">
          {children}
        </div>
      </div>

      {footer ? (
        <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-subtle px-[18px] py-3">
          {footer}
        </footer>
      ) : null}
    </aside>
  );
}

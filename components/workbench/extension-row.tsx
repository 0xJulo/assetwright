import { Ban, CheckCircle2, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { WorkbenchExtensionItem } from "@/data/workbench";

interface ExtensionRowProps {
  item: WorkbenchExtensionItem;
  compact?: boolean;
}

export function ExtensionRow({ item, compact = false }: ExtensionRowProps) {
  const isBlocked = item.status === "blocked";
  const isEnabled = item.status === "enabled";
  const isSlim = compact && !isEnabled;

  return (
    <div
      className={[
        "flex items-start gap-3 rounded-[9px] border px-3.5 transition-colors",
        isSlim ? "py-2" : "py-2.5",
        isBlocked
          ? "border-status-danger-border bg-status-danger-subtle"
          : isEnabled
            ? "border-default bg-surface"
            : "border-subtle bg-pane hover:border-default",
      ].join(" ")}
    >
      <span className="mt-0.5 shrink-0">
        {isBlocked ? (
          <Ban className="size-4 text-status-danger" strokeWidth={1.8} />
        ) : isEnabled ? (
          <CheckCircle2 className="size-4 text-accent" strokeWidth={1.8} />
        ) : (
          <Circle className="size-4 text-muted" strokeWidth={1.8} />
        )}
      </span>

      <div className={["min-w-0 flex-1", isSlim ? "space-y-0.5" : "space-y-1"].join(" ")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-[7px]">
            <span
              className={[
                "text-[13px] font-medium leading-[17px]",
                isBlocked
                  ? "text-status-danger"
                  : isEnabled
                    ? "text-primary"
                    : "text-body",
              ].join(" ")}
            >
              {item.title}
            </span>

            <Badge variant={isBlocked ? "danger" : "code"} mono>
              {item.splTag}
            </Badge>

            {item.warningBadge ? (
              <Badge variant="warning" mono={false}>
                {item.warningBadge}
              </Badge>
            ) : null}

            {item.infoBadge ? (
              <Badge variant="accent" mono={false}>
                {item.infoBadge}
              </Badge>
            ) : null}

            {item.mutedBadge ? (
              <Badge variant="muted" mono={false}>
                {item.mutedBadge}
              </Badge>
            ) : null}
          </div>

          {isSlim && !isBlocked ? (
            <span className="font-mono text-[10.5px] text-muted">Off</span>
          ) : null}
        </div>

        {!isSlim || isBlocked ? (
          <p
            className={[
              "text-[12px] leading-4",
              isBlocked ? "text-status-danger" : "text-secondary",
            ].join(" ")}
          >
            {item.description}
          </p>
        ) : null}

        {item.params && item.params.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {item.params.map((param) => (
              <div
                key={`${param.label ?? ""}-${param.value}`}
                className={[
                  "inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1",
                  param.active
                    ? "border-accent-border bg-accent-subtle"
                    : "border-default bg-canvas",
                ].join(" ")}
              >
                {param.label ? (
                  <span className="text-[11px] leading-[14px] text-muted">
                    {param.label}
                  </span>
                ) : null}
                <span
                  className={[
                    "text-[11.5px] font-medium leading-[15px]",
                    param.mono ? "font-mono" : "font-sans",
                    param.active ? "text-accent" : "text-body",
                  ].join(" ")}
                >
                  {param.value}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

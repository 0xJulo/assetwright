import {
  SegmentedControl,
  type SegmentedOption,
} from "@/components/ui/segmented-control";
import type { AuthorityMode, WorkbenchAuthorityItem } from "@/data/workbench";

const AUTHORITY_MODE_OPTIONS: readonly SegmentedOption<AuthorityMode>[] = [
  { value: "wallet", label: "Wallet", tone: "accent" },
  { value: "external", label: "External", tone: "default" },
  { value: "none", label: "None", tone: "warning" },
] as const;

interface AuthorityRowProps {
  item: WorkbenchAuthorityItem;
}

export function AuthorityRow({ item }: AuthorityRowProps) {
  const isNone = item.mode === "none";

  return (
    <div
      className={[
        "flex flex-wrap items-center justify-between gap-3 rounded-[8px] border px-3 py-2",
        isNone
          ? "border-status-warning-border bg-status-warning-subtle"
          : "border-subtle bg-surface",
      ].join(" ")}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={[
            "w-[204px] shrink-0 font-mono text-[11.5px] font-medium leading-4",
            isNone ? "text-status-warning" : "text-primary",
          ].join(" ")}
        >
          {item.role}
        </span>

        <span
          className={[
            "truncate text-[11.5px] leading-4",
            isNone
              ? "font-sans font-medium text-status-warning"
              : "font-mono text-secondary",
          ].join(" ")}
        >
          {item.addressLabel}
        </span>
      </div>

      <SegmentedControl
        options={AUTHORITY_MODE_OPTIONS}
        value={item.mode}
        size="xs"
        ariaLabel={`${item.role} assignment mode`}
      />
    </div>
  );
}

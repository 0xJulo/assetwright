export type SegmentedOptionTone = "default" | "accent" | "warning";

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
  tone?: SegmentedOptionTone;
}

interface SegmentedControlProps<T extends string = string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange?: (value: T) => void;
  size?: "xs" | "sm";
  ariaLabel?: string;
  className?: string;
}

const ACTIVE_TONE_CLASSES: Record<SegmentedOptionTone, string> = {
  default: "bg-elevated text-primary",
  accent: "bg-accent-subtle text-accent",
  warning: "bg-status-warning-subtle text-status-warning",
};

const SIZE_CLASSES: Record<"xs" | "sm", string> = {
  xs: "px-2 py-[3px] text-[11px] leading-[14px]",
  sm: "px-2.5 py-1 text-[11.5px] leading-[15px]",
};

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  size = "xs",
  ariaLabel,
  className = "",
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={[
        "inline-flex shrink-0 items-center gap-0.5 rounded-[6px] border border-subtle bg-canvas p-[2px]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        const tone = opt.tone ?? "default";

        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={isActive}
            onClick={onChange ? () => onChange(opt.value) : undefined}
            className={[
              "cursor-pointer rounded-[4px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent",
              SIZE_CLASSES[size],
              isActive
                ? ["font-medium", ACTIVE_TONE_CLASSES[tone]].join(" ")
                : "font-normal text-muted hover:text-body",
            ].join(" ")}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

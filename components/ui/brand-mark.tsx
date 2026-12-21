import { Badge } from "@/components/ui/badge";

export function BrandMark() {
  return (
    <div className="flex items-center gap-[9px]">
      <div className="flex size-6 items-center justify-center rounded-[6px] border border-default bg-elevated">
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-primary"
        >
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="4"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M8 16L12 7L16 16"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 13H14.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <span className="text-[13.5px] font-semibold leading-[18px] tracking-[-0.01em] text-primary">
        assetwright
      </span>
      <Badge variant="muted" mono>
        v1
      </Badge>
    </div>
  );
}

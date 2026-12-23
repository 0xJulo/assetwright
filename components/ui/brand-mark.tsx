import { Badge } from "@/components/ui/badge";

export function BrandMark() {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[14px] font-semibold leading-[18px] tracking-[-0.015em] text-primary">
        assetwright
      </span>
      <Badge variant="muted" mono>
        v1
      </Badge>
    </div>
  );
}

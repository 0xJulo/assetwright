import Link from "next/link";
import { ArrowRight, Lock, Shield, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { IconBox } from "@/components/ui/icon-box";
import type {
  BlueprintIconKey,
  RwaBlueprintPreset,
} from "@/data/blueprints";

function BlueprintIcon({ icon }: { icon: BlueprintIconKey }) {
  switch (icon) {
    case "shield":
      return <Shield className="size-4" strokeWidth={1.75} />;
    case "trend":
      return <TrendingUp className="size-4" strokeWidth={1.75} />;
    case "lock":
      return <Lock className="size-4" strokeWidth={1.75} />;
  }
}

interface BlueprintCardProps {
  blueprint: RwaBlueprintPreset;
}

export function BlueprintCard({ blueprint }: BlueprintCardProps) {
  const isRecommended = Boolean(blueprint.recommended);

  return (
    <article
      className={[
        "group flex flex-col justify-between gap-4 rounded-[10px] border bg-pane px-[18px] pb-4 pt-[18px] transition-colors",
        isRecommended
          ? "border-accent-border hover:border-accent"
          : "border-default hover:border-strong",
      ].join(" ")}
    >
      {/* Top: Icon + Tag + Copy + Extension Chips */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <IconBox variant={isRecommended ? "accent" : "surface"} size="sm">
            <BlueprintIcon icon={blueprint.icon} />
          </IconBox>
          <Badge variant={isRecommended ? "accent" : "neutral"} mono={false}>
            {blueprint.tag}
          </Badge>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-[15px] font-semibold leading-5 text-primary">
            {blueprint.label}
          </h3>
          <p className="text-[12.5px] leading-[18px] text-secondary">
            {blueprint.summary}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {blueprint.extensions.map((ext) => (
            <Badge key={ext} variant="code" mono>
              {ext}
            </Badge>
          ))}
        </div>
      </div>

      {/* Bottom: Authority Note + CTA Row */}
      <div className="flex flex-col gap-2.5 pt-1">
        <hr className="border-0 border-t border-subtle" />
        <p className="text-[11px] leading-[15px] text-muted">
          {blueprint.authorityNote}
        </p>
        <Link
          href={`/workbench?blueprint=${blueprint.id}`}
          className="flex w-full items-center justify-between rounded-[6px] py-0.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
        >
          <span
            className={[
              "text-[12.5px] font-medium leading-4",
              isRecommended
                ? "text-accent"
                : "text-primary group-hover:text-accent",
            ].join(" ")}
          >
            Use blueprint
          </span>
          <ArrowRight
            className={[
              "size-3.5 transition-transform group-hover:translate-x-0.5",
              isRecommended ? "text-accent" : "text-secondary group-hover:text-accent",
            ].join(" ")}
            strokeWidth={1.9}
          />
        </Link>
      </div>
    </article>
  );
}

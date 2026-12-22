import { Lock, Pause, Unlock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ControlCardData } from "@/data/console";

interface ControlCardProps {
  card: ControlCardData;
  onActionClick?: (cardId: string, actionLabel: string) => void;
}

export function ControlCard({ card, onActionClick }: ControlCardProps) {
  const isUnlocked = card.gateStatus === "unlocked";
  const isLocked = card.gateStatus === "locked";

  return (
    <article
      className={[
        "flex flex-col justify-between gap-3 rounded-[10px] border bg-pane px-4 py-[15px]",
        isUnlocked ? "border-default" : "border-subtle",
      ].join(" ")}
    >
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-[7px]">
            <h3 className="text-[13.5px] font-semibold leading-[18px] text-primary">
              {card.title}
            </h3>
            <Badge variant="code" mono>
              {card.splTag}
            </Badge>
          </div>
          {isLocked ? (
            <Lock className="size-[13px] shrink-0 text-muted" strokeWidth={1.8} />
          ) : (
            <Unlock
              className="size-[13px] shrink-0 text-accent"
              strokeWidth={1.8}
            />
          )}
        </div>

        <div>
          <Badge variant={isUnlocked ? "accent" : "muted"} mono={false}>
            {card.gateLabel}
          </Badge>
        </div>

        <dl className="flex flex-col gap-1 text-[11.5px] leading-4">
          {card.lines.map((line) => (
            <div
              key={line.label}
              className="flex items-center justify-between gap-2"
            >
              <dt className="text-secondary">{line.label}</dt>
              <dd
                className={[
                  "truncate text-primary",
                  line.mono ? "font-mono" : "font-sans font-medium",
                ].join(" ")}
              >
                {line.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        {card.actions.map((action) => {
          if (action.variant === "warning") {
            return (
              <button
                key={action.label}
                type="button"
                onClick={
                  onActionClick
                    ? () => onActionClick(card.id, action.label)
                    : undefined
                }
                className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border border-status-warning-border bg-status-warning-subtle px-3 text-[12px] font-medium leading-4 text-status-warning transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
              >
                {action.icon === "pause" ? (
                  <Pause className="size-[11px]" strokeWidth={2} />
                ) : null}
                <span>{action.label}</span>
              </button>
            );
          }

          return (
            <Button
              key={action.label}
              variant={action.variant === "primary" ? "primary" : "secondary"}
              size="sm"
              disabled={action.locked}
              onClick={
                !action.locked && onActionClick
                  ? () => onActionClick(card.id, action.label)
                  : undefined
              }
            >
              {action.icon === "lock" ? (
                <Lock className="size-[11px]" strokeWidth={1.9} />
              ) : null}
              <span>{action.label}</span>
            </Button>
          );
        })}
      </div>
    </article>
  );
}

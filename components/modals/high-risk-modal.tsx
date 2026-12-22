"use client";

import { useState } from "react";
import { AlertTriangle, ArrowRight, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

export interface HighRiskModalConfig {
  mode: "warning" | "revoke";
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel?: string;
  acknowledgements: readonly string[];
  revokeTarget?: {
    role: string;
    currentHolder: string;
  };
}

interface HighRiskModalProps {
  open: boolean;
  config: HighRiskModalConfig | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function HighRiskModal({
  open,
  config,
  onClose,
  onConfirm,
}: HighRiskModalProps) {
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});
  const [revokeText, setRevokeText] = useState("");

  if (!config) return null;

  const isRevoke = config.mode === "revoke";
  const allChecked = config.acknowledgements.every((_, i) =>
    Boolean(checkedMap[i])
  );
  const revokeMatched = !isRevoke || revokeText.trim() === "REVOKE";
  const canConfirm = allChecked && revokeMatched;

  function resetAndClose() {
    setCheckedMap({});
    setRevokeText("");
    onClose();
  }

  function handleConfirm() {
    if (!canConfirm) return;
    setCheckedMap({});
    setRevokeText("");
    onConfirm();
  }

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      tone={isRevoke ? "danger" : "warning"}
      title={config.title}
      titleIcon={
        <AlertTriangle
          className={[
            "size-4",
            isRevoke ? "text-status-danger" : "text-status-warning",
          ].join(" ")}
          strokeWidth={2}
        />
      }
      titleBadge={
        <Badge variant={isRevoke ? "danger" : "warning"} mono>
          MOD-02
        </Badge>
      }
      footer={
        <>
          <Button variant="secondary" size="md" onClick={resetAndClose}>
            {config.cancelLabel ?? "Cancel"}
          </Button>
          {isRevoke ? (
            <button
              type="button"
              disabled={!canConfirm}
              onClick={handleConfirm}
              className="inline-flex h-9 cursor-pointer items-center justify-center rounded-[8px] border border-status-danger-border bg-status-danger-subtle px-4 text-[12.5px] font-semibold leading-4 text-status-danger transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-45"
            >
              {config.confirmLabel}
            </button>
          ) : (
            <Button
              variant="primary"
              size="md"
              disabled={!canConfirm}
              onClick={handleConfirm}
            >
              <span>{config.confirmLabel}</span>
              <ArrowRight className="size-3.5" strokeWidth={2} />
            </Button>
          )}
        </>
      }
    >
      {config.description ? (
        <p className="text-[12.5px] leading-[18px] text-secondary">
          {config.description}
        </p>
      ) : null}

      {isRevoke && config.revokeTarget ? (
        <dl className="flex flex-col gap-1.5 rounded-[8px] border border-status-danger-border bg-status-danger-subtle px-3 py-2.5 text-[11.5px] leading-[15px]">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-secondary">Target Role</dt>
            <dd className="font-mono font-medium text-primary">
              {config.revokeTarget.role}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-secondary">Current Holder</dt>
            <dd className="font-mono font-medium text-primary">
              {config.revokeTarget.currentHolder}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-secondary">New Authority</dt>
            <dd className="font-mono font-medium text-status-danger">
              None — Permanently Revoked
            </dd>
          </div>
        </dl>
      ) : null}

      <div className="flex flex-col gap-2.5">
        {config.acknowledgements.map((ack, idx) => {
          const isChecked = Boolean(checkedMap[idx]);
          return (
            <button
              key={ack}
              type="button"
              role="checkbox"
              aria-checked={isChecked}
              onClick={() =>
                setCheckedMap((prev) => ({ ...prev, [idx]: !prev[idx] }))
              }
              className={[
                "flex w-full cursor-pointer items-start gap-2.5 rounded-[8px] border bg-surface px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent",
                isChecked ? "border-accent-border" : "border-default",
              ].join(" ")}
            >
              <span
                className={[
                  "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                  isChecked
                    ? "border-accent bg-accent text-inverse"
                    : "border-strong bg-canvas",
                ].join(" ")}
              >
                {isChecked ? <Check className="size-3" strokeWidth={2.5} /> : null}
              </span>
              <span className="text-[12px] leading-[17px] text-body">
                {ack}
              </span>
            </button>
          );
        })}
      </div>

      {isRevoke ? (
        <Input
          label="Type REVOKE to confirm"
          value={revokeText}
          onChange={(e) => setRevokeText(e.target.value)}
          placeholder="REVOKE"
          mono
          trailing={
            revokeMatched ? (
              <Check className="size-3.5 text-status-success" strokeWidth={2.2} />
            ) : null
          }
        />
      ) : null}
    </Modal>
  );
}

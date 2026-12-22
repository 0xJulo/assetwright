"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { InspectorPane } from "@/components/shell/inspector-pane";
import { Badge } from "@/components/ui/badge";
import {
  SegmentedControl,
  type SegmentedOption,
} from "@/components/ui/segmented-control";
import type { LiveConsoleMockData } from "@/data/console";

const INSPECTOR_TABS: readonly SegmentedOption<"authorities" | "metadata">[] = [
  { value: "authorities", label: "Authorities" },
  { value: "metadata", label: "Metadata" },
] as const;

interface AuthoritiesInspectorProps {
  mint: LiveConsoleMockData;
  onTransferRole?: (role: string) => void;
  onRevokeRole?: (role: string, holderShort: string) => void;
}

function isSafeHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function AuthoritiesInspector({
  mint,
  onTransferRole,
  onRevokeRole,
}: AuthoritiesInspectorProps) {
  const [tab, setTab] = useState<"authorities" | "metadata">("authorities");
  const heldCount = mint.authorities.filter((a) => a.status === "you").length;

  return (
    <InspectorPane
      title="Mint Inspector"
      headerRight={
        <SegmentedControl
          options={INSPECTOR_TABS}
          value={tab}
          onChange={setTab}
          size="xs"
          ariaLabel="Mint inspector view"
        />
      }
      footer={
        <>
          <span className="font-mono text-[11px] leading-[14px] text-status-success">
            Live Devnet RPC
          </span>
          <span className="font-mono text-[11px] leading-[14px] text-muted">
            minContextSlot sync
          </span>
        </>
      }
    >
      {tab === "authorities" ? (
        <>
          <div className="flex items-center justify-between gap-2 rounded-[8px] border border-accent-border bg-accent-subtle px-3 py-2">
            <span className="text-[12px] font-medium leading-4 text-accent">
              Your wallet holds {heldCount} of {mint.authorities.length} roles
            </span>
            <Badge variant="code" mono>
              9xR2…3mK8
            </Badge>
          </div>

          <div className="flex flex-col gap-2">
            {mint.authorities.map((auth) => {
              const isYou = auth.status === "you";
              const isRevoked = auth.status === "revoked";

              return (
                <div
                  key={auth.role}
                  className={[
                    "flex flex-col gap-1.5 rounded-[8px] border px-3 py-2",
                    isYou
                      ? "border-default bg-surface"
                      : "border-subtle bg-canvas",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={[
                        "font-mono text-[11.5px] font-medium leading-[15px]",
                        isRevoked ? "text-muted" : "text-primary",
                      ].join(" ")}
                    >
                      {auth.role}
                    </span>

                    {isYou ? (
                      <Badge variant="accent" mono={false}>
                        You
                      </Badge>
                    ) : isRevoked ? (
                      <Badge variant="muted" mono={false}>
                        Revoked
                      </Badge>
                    ) : (
                      <Badge variant="neutral" mono={false}>
                        {auth.externalLabel ?? "External"}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={[
                        "text-[11px] leading-[14px] text-muted",
                        isRevoked ? "font-sans" : "font-mono",
                      ].join(" ")}
                    >
                      {isRevoked ? "Permanently disabled" : auth.holderShort}
                    </span>

                    {isYou ? (
                      <div className="flex items-center gap-2.5 text-[11px] font-medium leading-[14px]">
                        <button
                          type="button"
                          onClick={
                            onTransferRole
                              ? () => onTransferRole(auth.role)
                              : undefined
                          }
                          className="cursor-pointer text-accent transition-opacity hover:opacity-80"
                        >
                          Transfer
                        </button>
                        <button
                          type="button"
                          onClick={
                            onRevokeRole
                              ? () => onRevokeRole(auth.role, auth.holderShort)
                              : undefined
                          }
                          className="cursor-pointer text-status-danger transition-opacity hover:opacity-80"
                        >
                          Revoke
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="rounded-[8px] border border-subtle bg-surface px-3 py-2.5 space-y-1">
            <span className="font-mono text-[10.5px] leading-[14px] text-muted">
              METADATA POINTER
            </span>
            <p className="text-[12px] font-medium text-primary">
              {mint.metadataPointerSelfHosted
                ? "Self-hosted on mint account"
                : "External metadata account (read-only)"}
            </p>
          </div>

          <div className="rounded-[8px] border border-subtle bg-surface px-3 py-2.5 space-y-1">
            <span className="font-mono text-[10.5px] leading-[14px] text-muted">
              METADATA URI
            </span>
            {isSafeHttpsUrl(mint.metadataUri) ? (
              <a
                href={mint.metadataUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 break-all font-mono text-[11.5px] text-accent hover:underline"
              >
                <span>{mint.metadataUri}</span>
                <ExternalLink className="size-3 shrink-0" strokeWidth={1.8} />
              </a>
            ) : (
              <p className="break-all font-mono text-[11.5px] text-body">
                {mint.metadataUri}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
              CUSTOM KEY-VALUE FIELDS ({mint.metadataFields.length})
            </span>
            {mint.metadataFields.map((entry) => (
              <div
                key={entry.key}
                className="flex flex-col gap-1 rounded-[8px] border border-subtle bg-canvas px-3 py-2"
              >
                <span className="font-mono text-[11px] font-medium text-muted">
                  {entry.key}
                </span>
                {isSafeHttpsUrl(entry.value) ? (
                  <a
                    href={entry.value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 break-all font-mono text-[11.5px] text-accent hover:underline"
                  >
                    <span>{entry.value}</span>
                    <ExternalLink
                      className="size-3 shrink-0"
                      strokeWidth={1.8}
                    />
                  </a>
                ) : (
                  <span className="break-all font-mono text-[11.5px] text-primary">
                    {entry.value}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </InspectorPane>
  );
}

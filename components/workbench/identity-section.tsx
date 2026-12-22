import { Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { CustomMetadataField } from "@/data/workbench";

interface IdentitySectionProps {
  name: string;
  symbol: string;
  decimals: string;
  metadataUri: string;
  utf8Bytes: number;
  customFields: readonly CustomMetadataField[];
}

export function IdentitySection({
  name,
  symbol,
  decimals,
  metadataUri,
  utf8Bytes,
  customFields,
}: IdentitySectionProps) {
  return (
    <section
      id="identity"
      aria-labelledby="identity-heading"
      className="flex flex-col gap-3.5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-0.5">
          <h2
            id="identity-heading"
            className="text-[15px] font-semibold leading-5 text-primary"
          >
            1. Identity &amp; On-Chain Metadata
          </h2>
          <p className="text-[12px] leading-4 text-muted">
            Auto-couples MetadataPointer + TokenMetadata pointing directly to
            this mint.
          </p>
        </div>

        <Badge variant="code" mono>
          {utf8Bytes} UTF-8 bytes
        </Badge>
      </div>

      {/* Primary Identity Fields */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_132px_112px]">
        <Input label="Token Name" defaultValue={name} />
        <Input label="Symbol" defaultValue={symbol} mono />
        <Input label="Decimals (0–9)" defaultValue={decimals} mono />
      </div>

      <Input
        label="Metadata URI (optional, https:// only)"
        defaultValue={metadataUri}
        mono
      />

      {/* Freeform Custom Key-Value Metadata */}
      <div className="flex flex-col gap-2.5 rounded-[8px] border border-subtle bg-pane p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium leading-4 text-secondary">
            Custom On-Chain Key-Value Fields ({customFields.length})
          </span>
          <button
            type="button"
            className="inline-flex cursor-pointer items-center gap-1 text-[12px] font-medium leading-4 text-accent transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            <Plus className="size-3.5" strokeWidth={2} />
            <span>Add Field</span>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {customFields.map((field) => (
            <div
              key={field.id}
              className="grid grid-cols-[160px_1fr_auto] items-center gap-2"
            >
              <Input
                aria-label="Metadata key"
                placeholder="Key"
                defaultValue={field.key}
                mono
              />
              <Input
                aria-label="Metadata value"
                placeholder="Value"
                defaultValue={field.value}
                mono
              />
              <button
                type="button"
                aria-label={`Remove ${field.key} field`}
                className="flex size-9 cursor-pointer items-center justify-center rounded-[8px] border border-subtle bg-surface text-muted transition-colors hover:border-default hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
              >
                <X className="size-3.5" strokeWidth={1.8} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

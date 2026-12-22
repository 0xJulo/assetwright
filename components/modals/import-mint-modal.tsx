"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

interface ImportMintModalProps {
  open: boolean;
  onClose: () => void;
}

const VALID_DEMO_MINT = "4mR8MockSolanaGoldReceiptDevnetMint9vL1";

export function ImportMintModal({ open, onClose }: ImportMintModalProps) {
  const router = useRouter();
  const [address, setAddress] = useState(VALID_DEMO_MINT);

  const trimmed = address.trim();
  const isVerifiedDemo =
    trimmed === VALID_DEMO_MINT ||
    trimmed === "7xK9MockMeridianFundShareDevnetMint4pQ2";

  const errorMessage =
    trimmed.length === 0
      ? undefined
      : isVerifiedDemo
        ? undefined
        : trimmed.toLowerCase().includes("spl")
          ? "Legacy SPL Token mint — Token-2022 program required."
          : trimmed.length < 32
            ? "Invalid base58 mint address format."
            : "Mint account not found on Solana Devnet (or not an initialized Token-2022 Mint).";

  function handlePinAndOpen() {
    if (!isVerifiedDemo) return;
    onClose();
    router.push(`/tokens/${trimmed}`);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import Devnet Mint"
      titleBadge={
        <Badge variant="accent" mono={false}>
          Token-2022 Only
        </Badge>
      }
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            disabled={!isVerifiedDemo}
            onClick={handlePinAndOpen}
          >
            <span>Pin &amp; Open Console</span>
            <ArrowRight className="size-3.5" strokeWidth={2} />
          </Button>
        </>
      }
    >
      <Input
        label="Mint Address (Solana Devnet)"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        placeholder="Paste base58 Token-2022 mint address"
        mono
        error={errorMessage}
        trailing={
          isVerifiedDemo ? (
            <CheckCircle2
              className="size-3.5 text-status-success"
              strokeWidth={2}
            />
          ) : errorMessage ? (
            <XCircle
              className="size-3.5 text-status-danger"
              strokeWidth={2}
            />
          ) : null
        }
      />

      {isVerifiedDemo ? (
        <div className="flex flex-col gap-2 rounded-[8px] border border-status-success-border bg-status-success-subtle px-3.5 py-3">
          <div className="flex items-center gap-1.5 text-[12px] font-medium leading-4 text-status-success">
            <CheckCircle2 className="size-3.5 shrink-0" strokeWidth={2} />
            <span>Verified Token-2022 Initialized Mint</span>
          </div>
          <p className="text-[12px] font-medium leading-4 text-primary">
            Solana Gold Receipt (SGR) · 3 decimals · Supply: 4,250.000
          </p>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="code" mono>
              NonTransferable
            </Badge>
            <Badge variant="code" mono>
              PermanentDelegate
            </Badge>
            <Badge variant="code" mono>
              PermissionedBurn
            </Badge>
          </div>
        </div>
      ) : null}

      <p className="text-[11.5px] leading-4 text-muted">
        Verifies <span className="font-mono text-code">owner === Token-2022</span>{" "}
        and initialized Mint layout before pinning to browser storage.
      </p>
    </Modal>
  );
}

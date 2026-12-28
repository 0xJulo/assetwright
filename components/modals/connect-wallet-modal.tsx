"use client";

import { useState } from "react";
import {
  useConnect,
  useConnectedWallet,
  useDisconnect,
  useSelectAccount,
  useWalletStatus,
  useWallets,
} from "@solana/kit-plugin-wallet/react";
import { useClient } from "@solana/react";
import type { UiWallet } from "@wallet-standard/ui";
import { Check, Copy, ExternalLink, LogOut, Shield, Wallet } from "lucide-react";
import {
  EXPECTED_DEVNET_GENESIS_HASH,
  isSquadsWallet,
  truncateAddress,
  type AppSolanaClient,
} from "@/app/providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Modal } from "@/components/ui/modal";

interface ConnectWalletModalProps {
  open: boolean;
  onClose: () => void;
}

const RECOMMENDED_WALLETS = [
  { name: "Phantom", url: "https://phantom.app/" },
  { name: "Solflare", url: "https://solflare.com/" },
  { name: "Backpack", url: "https://backpack.app/" },
] as const;

export function ConnectWalletModal({ open, onClose }: ConnectWalletModalProps) {
  const client = useClient<AppSolanaClient>();
  const wallets = useWallets(client);
  const connected = useConnectedWallet(client);
  const status = useWalletStatus(client);
  const {
    dispatchAsync: connectAsync,
    isRunning: isConnecting,
    error: connectError,
  } = useConnect(client);
  const {
    dispatchAsync: disconnectAsync,
    isRunning: isDisconnecting,
    error: disconnectError,
  } = useDisconnect(client);
  const selectAccount = useSelectAccount(client);

  const [copied, setCopied] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const discoveredStandard = wallets.filter((w) => !isSquadsWallet(w.name));
  const discoveredSquads = wallets.find((w) => isSquadsWallet(w.name)) ?? null;
  const discoveredNamesLower = new Set(
    wallets.map((w) => w.name.toLowerCase()),
  );
  const uninstalledRecommended = RECOMMENDED_WALLETS.filter(
    (rec) => !discoveredNamesLower.has(rec.name.toLowerCase()),
  );

  const activeError =
    localError ??
    (connectError instanceof Error
      ? connectError.message
      : connectError
        ? String(connectError)
        : null) ??
    (disconnectError instanceof Error
      ? disconnectError.message
      : disconnectError
        ? String(disconnectError)
        : null);

  async function handleConnect(wallet: UiWallet) {
    setLocalError(null);
    try {
      await connectAsync(wallet);
      onClose();
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Wallet connection was cancelled.",
      );
    }
  }

  async function handleDisconnect() {
    setLocalError(null);
    try {
      await disconnectAsync();
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Failed to disconnect wallet.",
      );
    }
  }

  async function handleCopyAddress(addr: string) {
    try {
      await navigator.clipboard.writeText(addr);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable in non-secure contexts
    }
  }

  const isBusy =
    isConnecting ||
    isDisconnecting ||
    status === "connecting" ||
    status === "disconnecting";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={connected ? "Wallet Connected" : "Connect Wallet"}
      titleBadge={
        <Badge variant="success" mono={false}>
          Devnet Only
        </Badge>
      }
      maxWidthClassName="max-w-[440px]"
    >
      <p className="text-[12.5px] leading-[18px] text-secondary">
        Non-custodial access via Wallet Standard. Assetwright never sees your
        private keys or holds funds.
      </p>

      {activeError ? (
        <Callout variant="danger" title="Wallet Error">
          {activeError}
        </Callout>
      ) : null}

      {/* Active Session Card */}
      {connected ? (
        <div className="flex flex-col gap-3 rounded-[9px] border border-strong bg-elevated p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[13px] font-medium text-primary">
              {isSquadsWallet(connected.wallet.name) ? (
                <Shield className="size-4 text-status-warning" strokeWidth={1.75} />
              ) : (
                <Wallet className="size-4 text-status-success" strokeWidth={1.75} />
              )}
              {connected.wallet.name}
            </span>
            <Badge
              variant={
                isSquadsWallet(connected.wallet.name) ? "warning" : "success"
              }
              mono={false}
            >
              {isSquadsWallet(connected.wallet.name)
                ? "Day-2 Multisig"
                : "Connected"}
            </Badge>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-[7px] border border-subtle bg-code px-2.5 py-2">
            <span className="truncate font-mono text-[11.5px] text-code">
              {connected.account.address}
            </span>
            <button
              type="button"
              onClick={() => handleCopyAddress(connected.account.address)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] text-secondary transition-colors hover:bg-surface hover:text-primary"
            >
              {copied ? (
                <>
                  <Check className="size-3 text-status-success" strokeWidth={2} />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="size-3" strokeWidth={1.75} />
                  Copy
                </>
              )}
            </button>
          </div>

          {connected.wallet.accounts.length > 1 ? (
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[10.5px] tracking-[0.06em] text-muted">
                SWITCH ACCOUNT
              </span>
              <div className="flex flex-col gap-1">
                {connected.wallet.accounts.map((acc) => {
                  const isCurrent = acc.address === connected.account.address;
                  return (
                    <button
                      key={acc.address}
                      type="button"
                      onClick={() => selectAccount(acc)}
                      className={[
                        "flex w-full cursor-pointer items-center justify-between rounded-[6px] border px-2.5 py-1.5 font-mono text-[11.5px] transition-colors",
                        isCurrent
                          ? "border-accent-border bg-accent-subtle text-primary"
                          : "border-subtle bg-surface text-secondary hover:border-default hover:text-primary",
                      ].join(" ")}
                    >
                      <span>{truncateAddress(acc.address)}</span>
                      {isCurrent ? (
                        <Badge variant="accent" mono={false}>
                          Active
                        </Badge>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={isBusy}
              onClick={handleDisconnect}
            >
              <LogOut className="size-3.5" strokeWidth={1.75} />
              {isDisconnecting ? "Disconnecting…" : "Disconnect"}
            </Button>
          </div>
        </div>
      ) : null}

      {/* Standard Wallets */}
      <div className="flex flex-col gap-2">
        <span className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
          STANDARD WALLETS · DEPLOY &amp; MANAGE
        </span>

        {discoveredStandard.map((wallet) => {
          const isActive = connected?.wallet.name === wallet.name;
          return (
            <button
              key={wallet.name}
              type="button"
              disabled={isBusy}
              onClick={() => handleConnect(wallet)}
              className={[
                "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[8px] border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60",
                isActive
                  ? "border-accent-border bg-accent-subtle"
                  : "border-strong bg-elevated hover:border-accent-border",
              ].join(" ")}
            >
              <span className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-[6px] border border-subtle bg-pane">
                  <Wallet className="size-3.5 text-primary" strokeWidth={1.75} />
                </span>
                <span className="text-[13.5px] font-medium leading-[18px] text-primary">
                  {wallet.name}
                </span>
              </span>

              <Badge variant={isActive ? "accent" : "success"} mono={false}>
                {isActive ? "Active" : "Detected"}
              </Badge>
            </button>
          );
        })}

        {uninstalledRecommended.map((wallet) => (
          <a
            key={wallet.name}
            href={wallet.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-between gap-3 rounded-[8px] border border-default bg-surface px-3.5 py-2.5 text-left transition-colors hover:border-strong hover:bg-elevated focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            <span className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-[6px] border border-subtle bg-pane">
                <Wallet className="size-3.5 text-secondary" strokeWidth={1.75} />
              </span>
              <span className="text-[13.5px] font-medium leading-[18px] text-secondary">
                {wallet.name}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Badge variant="muted" mono={false}>
                Install
              </Badge>
              <ExternalLink className="size-3 text-muted" strokeWidth={1.75} />
            </span>
          </a>
        ))}
      </div>

      {/* Multisig — SquadsX */}
      <div className="flex flex-col gap-2">
        <span className="font-mono text-[10.5px] leading-[14px] tracking-[0.06em] text-muted">
          MULTISIG · DAY-2 OPERATIONS ONLY
        </span>

        {discoveredSquads ? (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleConnect(discoveredSquads)}
            className="flex w-full cursor-pointer flex-col gap-1.5 rounded-[8px] border border-strong bg-elevated px-3.5 py-2.5 text-left transition-colors hover:border-accent-border focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="flex w-full items-center justify-between gap-2">
              <span className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-[6px] border border-subtle bg-pane">
                  <Shield className="size-3.5 text-accent" strokeWidth={1.75} />
                </span>
                <span className="text-[13.5px] font-medium leading-[18px] text-primary">
                  {discoveredSquads.name}
                </span>
              </span>
              <Badge variant="warning" mono={false}>
                Detected · Day-2 Only
              </Badge>
            </span>
            <span className="block text-[11.5px] leading-4 text-muted">
              Deploy from a standard wallet with your Squads vault pasted as
              authorities, then connect SquadsX for proposals.
            </span>
          </button>
        ) : (
          <div className="flex w-full flex-col gap-1.5 rounded-[8px] border border-default bg-surface px-3.5 py-2.5 text-left">
            <span className="flex w-full items-center justify-between gap-2">
              <span className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-[6px] border border-subtle bg-pane">
                  <Shield className="size-3.5 text-accent" strokeWidth={1.75} />
                </span>
                <span className="text-[13.5px] font-medium leading-[18px] text-secondary">
                  SquadsX
                </span>
              </span>
              <Badge variant="warning" mono={false}>
                Day-2 Only
              </Badge>
            </span>
            <span className="block text-[11.5px] leading-4 text-muted">
              Not detected in browser. Deploy from a standard wallet with your
              Squads vault pasted as authorities, then connect SquadsX for
              proposals.
            </span>
          </div>
        )}
      </div>

      <hr className="border-0 border-t border-subtle" />

      <div className="flex items-center justify-between font-mono text-[11px] leading-[14px]">
        <span className="text-muted">Cluster Lock: solana:devnet</span>
        <span className="text-code">
          {EXPECTED_DEVNET_GENESIS_HASH.slice(0, 5)}…
          {EXPECTED_DEVNET_GENESIS_HASH.slice(-5)}
        </span>
      </div>
    </Modal>
  );
}

// Evaluates a TokenDraft's enabled Token-2022 extensions and authorities to report
// hard compatibility blocks, irreversible high-risk flags, and operational quirks.

import { transferHookProgramIdSchema } from "@/lib/solana/validation";
import type { TokenDraft } from "@/lib/storage";

export type CompatibilitySeverity = "block" | "high_risk" | "quirk";

export interface CompatibilityIssue {
  id: string;
  severity: CompatibilitySeverity;
  title: string;
  message: string;
  extensions: string[];
}

export interface CompatibilityReport {
  blocks: CompatibilityIssue[];
  highRiskFlags: CompatibilityIssue[];
  quirks: CompatibilityIssue[];
  canDeploy: boolean;
  requiresHighRiskConfirmation: boolean;
}

function isUnsetAuthority(value: string | null): boolean {
  return value === null || value.trim() === "";
}

function normalizeAuthority(value: string | null): string | null {
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

export function evaluateDraftCompatibility(
  draft: Pick<TokenDraft, "extensions" | "authorities">,
): CompatibilityReport {
  const { extensions: ext, authorities: auth } = draft;
  const blocks: CompatibilityIssue[] = [];
  const highRiskFlags: CompatibilityIssue[] = [];
  const quirks: CompatibilityIssue[] = [];

  if (ext.scaledUiAmount.enabled && ext.interestBearingConfig.enabled) {
    blocks.push({
      id: "scaled-ui-vs-interest-bearing",
      severity: "block",
      title: "Scaled UI Amount conflicts with Interest-Bearing Config",
      message:
        "Both extensions modify UI balance display. Token-2022 does not allow enabling both on the same mint.",
      extensions: ["scaledUiAmount", "interestBearingConfig"],
    });
  }

  if (ext.nonTransferable.enabled && ext.transferFeeConfig.enabled) {
    blocks.push({
      id: "non-transferable-vs-transfer-fee",
      severity: "block",
      title: "Non-Transferable conflicts with Transfer Fee",
      message:
        "Soulbound tokens cannot be transferred, so transfer fees can never trigger.",
      extensions: ["nonTransferable", "transferFeeConfig"],
    });
  }

  if (ext.nonTransferable.enabled && ext.transferHook.enabled) {
    blocks.push({
      id: "non-transferable-vs-transfer-hook",
      severity: "block",
      title: "Non-Transferable conflicts with Transfer Hook",
      message:
        "Transfer hooks only run during token transfers, which Non-Transferable permanently disables.",
      extensions: ["nonTransferable", "transferHook"],
    });
  }

  if (ext.defaultAccountState.enabled && isUnsetAuthority(auth.freezeAuthority)) {
    blocks.push({
      id: "default-account-state-requires-freeze",
      severity: "block",
      title: "Default Account State requires a Freeze Authority",
      message:
        "Token-2022 requires a Freeze Authority to manage default account states and thaw newly created accounts.",
      extensions: ["defaultAccountState"],
    });
  }

  if (ext.tokenMetadata.enabled && !ext.metadataPointer.enabled) {
    blocks.push({
      id: "token-metadata-requires-pointer",
      severity: "block",
      title: "Token Metadata requires Metadata Pointer",
      message:
        "On-chain Token Metadata is coupled with Metadata Pointer pointing to the mint itself.",
      extensions: ["tokenMetadata", "metadataPointer"],
    });
  }

  if (
    ext.permanentDelegate.enabled &&
    isUnsetAuthority(auth.permanentDelegateAuthority)
  ) {
    blocks.push({
      id: "permanent-delegate-requires-authority",
      severity: "block",
      title: "Permanent Delegate requires an initial authority",
      message:
        "Permanent Delegate cannot be initialized with None. Assign an address at creation (it can be revoked later).",
      extensions: ["permanentDelegate"],
    });
  }

  if (
    ext.permissionedBurn.enabled &&
    isUnsetAuthority(auth.permissionedBurnAuthority)
  ) {
    blocks.push({
      id: "permissioned-burn-requires-authority",
      severity: "block",
      title: "Permissioned Burn requires an initial authority",
      message:
        "Permissioned Burn cannot be initialized with None. Assign a burn approver address at creation (it can be revoked later).",
      extensions: ["permissionedBurn"],
    });
  }

  if (ext.transferHook.enabled) {
    const parsed = transferHookProgramIdSchema.safeParse(
      ext.transferHook.programId,
    );
    if (!parsed.success) {
      blocks.push({
        id: "transfer-hook-invalid-program",
        severity: "block",
        title: "Transfer Hook requires a valid hook program ID",
        message:
          parsed.error.issues[0]?.message ??
          "Enter a valid Devnet TransferHook program address.",
        extensions: ["transferHook"],
      });
    }
  }

  if (ext.permanentDelegate.enabled) {
    highRiskFlags.push({
      id: "high-risk-permanent-delegate",
      severity: "high_risk",
      title: "Permanent Delegate is enabled",
      message:
        "Grants unrestricted forced transfer and forced burn power over every holder account until revoked.",
      extensions: ["permanentDelegate"],
    });
  }

  if (ext.nonTransferable.enabled) {
    highRiskFlags.push({
      id: "high-risk-non-transferable",
      severity: "high_risk",
      title: "Non-Transferable is permanent",
      message:
        "Tokens on this mint can never be made transferable after deployment.",
      extensions: ["nonTransferable"],
    });
  }

  if (ext.transferHook.enabled) {
    highRiskFlags.push({
      id: "high-risk-transfer-hook",
      severity: "high_risk",
      title: "Transfer Hook is permanent",
      message:
        "A broken hook program or an uninitialized ExtraAccountMetaList PDA for the new mint will block all transfers.",
      extensions: ["transferHook"],
    });
  }

  if (ext.permissionedBurn.enabled) {
    highRiskFlags.push({
      id: "high-risk-permissioned-burn",
      severity: "high_risk",
      title: "Permissioned Burn is permanent",
      message:
        "Holders cannot burn their own tokens unless the designated burn authority co-signs.",
      extensions: ["permissionedBurn"],
    });
  }

  const nullableRoleChecks: Array<{
    enabled: boolean;
    label: string;
    value: string | null;
    extName: string;
  }> = [
    {
      enabled: true,
      label: "Mint Authority",
      value: auth.mintAuthority,
      extName: "mint",
    },
    {
      enabled: true,
      label: "Freeze Authority",
      value: auth.freezeAuthority,
      extName: "mint",
    },
    {
      enabled: ext.metadataPointer.enabled,
      label: "Metadata Pointer Authority",
      value: auth.metadataPointerAuthority,
      extName: "metadataPointer",
    },
    {
      enabled: ext.tokenMetadata.enabled,
      label: "Metadata Update Authority",
      value: auth.metadataUpdateAuthority,
      extName: "tokenMetadata",
    },
    {
      enabled: ext.pausable.enabled,
      label: "Pause Authority",
      value: auth.pauseAuthority,
      extName: "pausable",
    },
    {
      enabled: ext.scaledUiAmount.enabled,
      label: "Scaled UI Amount Authority",
      value: auth.scaledUiAmountAuthority,
      extName: "scaledUiAmount",
    },
    {
      enabled: ext.interestBearingConfig.enabled,
      label: "Interest Rate Authority",
      value: auth.interestRateAuthority,
      extName: "interestBearingConfig",
    },
    {
      enabled: ext.transferFeeConfig.enabled,
      label: "Transfer Fee Config Authority",
      value: auth.transferFeeConfigAuthority,
      extName: "transferFeeConfig",
    },
    {
      enabled: ext.transferFeeConfig.enabled,
      label: "Withdraw Withheld Authority",
      value: auth.withdrawWithheldAuthority,
      extName: "transferFeeConfig",
    },
    {
      enabled: ext.mintCloseAuthority.enabled,
      label: "Mint Close Authority",
      value: auth.mintCloseAuthority,
      extName: "mintCloseAuthority",
    },
    {
      enabled: ext.transferHook.enabled,
      label: "Transfer Hook Authority",
      value: auth.transferHookAuthority,
      extName: "transferHook",
    },
  ];

  const revokedAtCreation = nullableRoleChecks.filter(
    (role) => role.enabled && role.value === null,
  );
  if (revokedAtCreation.length > 0) {
    highRiskFlags.push({
      id: "high-risk-revoked-authorities",
      severity: "high_risk",
      title: "One or more authorities are set to None",
      message: `Irreversibly locked at creation: ${revokedAtCreation.map((r) => r.label).join(", ")}.`,
      extensions: Array.from(new Set(revokedAtCreation.map((r) => r.extName))),
    });
  }

  if (ext.transferFeeConfig.enabled) {
    quirks.push({
      id: "quirk-transfer-fee-delay",
      severity: "quirk",
      title: "2-epoch transfer fee activation delay",
      message:
        "Future fee percentage or max-fee changes are queued as pending and take two Solana epochs to activate.",
      extensions: ["transferFeeConfig"],
    });
  }

  if (ext.scaledUiAmount.enabled || ext.interestBearingConfig.enabled) {
    quirks.push({
      id: "quirk-ui-display-only",
      severity: "quirk",
      title: "Display-only balance scaling",
      message:
        "Scaled UI Amount and Interest-Bearing Config only transform displayed balances; raw underlying token units never change.",
      extensions: [
        ...(ext.scaledUiAmount.enabled ? ["scaledUiAmount"] : []),
        ...(ext.interestBearingConfig.enabled ? ["interestBearingConfig"] : []),
      ],
    });
  }

  if (ext.pausable.enabled) {
    quirks.push({
      id: "quirk-pausable-global-halt",
      severity: "quirk",
      title: "Global pause halts all token movement",
      message:
        "When paused, all transfers, mints, burns, and forced recovery actions are blocked across every holder until resumed.",
      extensions: ["pausable"],
    });
  }

  if (ext.nonTransferable.enabled && ext.permanentDelegate.enabled) {
    quirks.push({
      id: "quirk-soulbound-permanent-delegate",
      severity: "quirk",
      title: "Forced Transfer disabled on Non-Transferable mints",
      message:
        "Even with Permanent Delegate enabled, soulbound tokens cannot be transferred; only Forced Burn is available.",
      extensions: ["nonTransferable", "permanentDelegate"],
    });
  }

  if (ext.permissionedBurn.enabled) {
    const burnAuth = normalizeAuthority(auth.permissionedBurnAuthority);
    const delegateAuth = normalizeAuthority(auth.permanentDelegateAuthority);
    const splitDelegateAndBurn =
      ext.permanentDelegate.enabled &&
      burnAuth !== null &&
      delegateAuth !== null &&
      burnAuth !== delegateAuth;

    quirks.push({
      id: "quirk-permissioned-burn-dual-signer",
      severity: "quirk",
      title: splitDelegateAndBurn
        ? "Split Permanent Delegate & Permissioned Burn authorities"
        : "Dual-signature burn requirement",
      message: splitDelegateAndBurn
        ? "Permanent Delegate and Permissioned Burn are assigned to different addresses, which prevents single-wallet Forced Burns."
        : "All burns require dual signatures (Permissioned Burn authority plus either the holder or Permanent Delegate).",
      extensions: [
        "permissionedBurn",
        ...(ext.permanentDelegate.enabled ? ["permanentDelegate"] : []),
      ],
    });
  }

  return {
    blocks,
    highRiskFlags,
    quirks,
    canDeploy: blocks.length === 0,
    requiresHighRiskConfirmation: highRiskFlags.length > 0,
  };
}

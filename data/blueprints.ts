export type BlueprintIconKey = "shield" | "trend" | "lock";

export interface RwaBlueprintPreset {
  id: string;
  label: string;
  tag: string;
  recommended?: boolean;
  icon: BlueprintIconKey;
  summary: string;
  extensions: string[];
  authorityNote: string;
}

export interface SidebarDraftItem {
  id: string;
  name: string;
  symbol: string;
  extensionCount: number;
  updatedLabel: string;
}

export interface SidebarDeployedItem {
  mintAddress: string;
  shortAddress: string;
  name: string;
  symbol: string;
  source: "live" | "pin";
}

export const RWA_BLUEPRINTS: readonly RwaBlueprintPreset[] = [
  {
    id: "regulated-fund-share",
    label: "Regulated Fund Share",
    tag: "Recommended",
    recommended: true,
    icon: "shield",
    summary:
      "Allowlisted fund units with default-frozen accounts, emergency pause, legal clawback, and rebasing NAV multiplier.",
    extensions: [
      "DefaultAccountState",
      "Pausable",
      "PermanentDelegate",
      "ScaledUiAmount",
      "TokenMetadata",
    ],
    authorityNote: "Authorities: Separate Mint & Freeze for Squads vault",
  },
  {
    id: "yield-bearing-credit-note",
    label: "Yield-Bearing Credit Note",
    tag: "Fixed Income",
    icon: "trend",
    summary:
      "Debt instrument displaying live on-chain accrued interest rates alongside protocol-enforced transfer fees.",
    extensions: [
      "InterestBearingConfig",
      "TransferFeeConfig",
      "DefaultAccountState",
      "Pausable",
      "TokenMetadata",
    ],
    authorityNote: "Authorities: Rate & Fee controls assignable to treasury",
  },
  {
    id: "restricted-soulbound-receipt",
    label: "Restricted / Soulbound Receipt",
    tag: "Non-Transferable",
    icon: "lock",
    summary:
      "Permanently non-transferable ownership certificate or KYC receipt with issuer-approved burn and closeable mint.",
    extensions: [
      "NonTransferable",
      "PermanentDelegate",
      "PermissionedBurn",
      "MintCloseAuthority",
      "TokenMetadata",
    ],
    authorityNote: "Quirk: Transfers disabled; Forced Burn supported",
  },
] as const;

export const MOCK_DRAFTS: readonly SidebarDraftItem[] = [
  {
    id: "draft-ustb",
    name: "US Treasury Bill",
    symbol: "USTB",
    extensionCount: 5,
    updatedLabel: "now",
  },
  {
    id: "draft-epcn",
    name: "Euro Private Credit",
    symbol: "EPCN",
    extensionCount: 3,
    updatedLabel: "2h",
  },
] as const;

export const MOCK_DEPLOYED_TOKENS: readonly SidebarDeployedItem[] = [
  {
    mintAddress: "7xK9MockMeridianFundShareDevnetMint4pQ2",
    shortAddress: "7xK9…4pQ2",
    name: "Meridian Fund",
    symbol: "MFS",
    source: "live",
  },
  {
    mintAddress: "4mR8MockSolanaGoldReceiptDevnetMint9vL1",
    shortAddress: "4mR8…9vL1",
    name: "Solana Gold",
    symbol: "SGR",
    source: "pin",
  },
] as const;

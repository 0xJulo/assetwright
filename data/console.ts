export interface MintStatTile {
  label: string;
  value: string;
  subtext: string;
  tone?: "default" | "success" | "accent" | "warning";
}

export interface HolderActionItem {
  label: string;
  locked?: boolean;
}

export interface HolderAccountRow {
  tokenAccountAddress: string;
  shortAddress: string;
  isAta: boolean;
  frozen: boolean;
  uiBalance: string;
  rawSummary: string;
  actions: readonly HolderActionItem[];
}

export interface ControlCardAction {
  label: string;
  variant?: "primary" | "secondary" | "warning";
  locked?: boolean;
  icon?: "pause" | "lock";
}

export interface ControlCardData {
  id: string;
  title: string;
  splTag: string;
  gateStatus: "unlocked" | "mixed" | "locked";
  gateLabel: string;
  lines: readonly { label: string; value: string; mono?: boolean }[];
  actions: readonly ControlCardAction[];
}

export interface MintAuthorityRow {
  role: string;
  holderShort: string;
  status: "you" | "external" | "revoked";
  externalLabel?: string;
}

export interface MintMetadataEntry {
  key: string;
  value: string;
}

export interface LiveConsoleMockData {
  mintAddress: string;
  shortAddress: string;
  name: string;
  symbol: string;
  status: "Active" | "Paused";
  clockUtc: string;
  refreshedAgo: string;
  stats: readonly MintStatTile[];
  lookupQuery: string;
  holderAccounts: readonly HolderAccountRow[];
  controlCards: readonly ControlCardData[];
  authorities: readonly MintAuthorityRow[];
  metadataPointerSelfHosted: boolean;
  metadataUri: string;
  metadataFields: readonly MintMetadataEntry[];
}

const MERIDIAN_FUND: LiveConsoleMockData = {
  mintAddress: "7xK9MockMeridianFundShareDevnetMint4pQ2",
  shortAddress: "7xK9…4pQ2",
  name: "Meridian Fund Share",
  symbol: "MFS",
  status: "Active",
  clockUtc: "12:18:04 UTC",
  refreshedAgo: "4s ago",
  stats: [
    {
      label: "TOTAL SUPPLY (UI)",
      value: "1,537,500.00",
      subtext: "Raw: 1,500,000.00 (×1.0250)",
    },
    {
      label: "COMPLIANCE STATE",
      value: "Active",
      subtext: "Default State: Frozen",
      tone: "success",
    },
    {
      label: "TRANSFER FEE",
      value: "25 bps (0.25%)",
      subtext: "Max: 50 MFS · No pending",
    },
    {
      label: "WITHHELD IN MINT",
      value: "412.80 MFS",
      subtext: "Harvestable from holders",
      tone: "accent",
    },
  ],
  lookupQuery: "5tP8kL2mN9wQ4vR7yB1cX6fH3jD8aE2sU9zM4qW1",
  holderAccounts: [
    {
      tokenAccountAddress: "8kM2MockPrimaryAta9pR4",
      shortAddress: "8kM2…9pR4",
      isAta: true,
      frozen: false,
      uiBalance: "102,500.00 MFS",
      rawSummary: "100,000.00 raw · Withheld: 12.50",
      actions: [
        { label: "Freeze" },
        { label: "Harvest" },
        { label: "Forced Transfer", locked: true },
      ],
    },
    {
      tokenAccountAddress: "3vX9MockAuxiliaryNonAta1nL7",
      shortAddress: "3vX9…1nL7",
      isAta: false,
      frozen: true,
      uiBalance: "25,625.00 MFS",
      rawSummary: "25,000.00 raw · Auxiliary account",
      actions: [{ label: "Thaw" }, { label: "Forced Burn", locked: true }],
    },
  ],
  controlCards: [
    {
      id: "supply",
      title: "Supply Management",
      splTag: "OP-02",
      gateStatus: "mixed",
      gateLabel: "Mint locked: Sqds7v…8pM4 · Self-burn unlocked",
      lines: [
        { label: "Raw Total Supply", value: "1,500,000.000000", mono: true },
        { label: "PermissionedBurn", value: "Disabled (holder burn allowed)" },
      ],
      actions: [
        { label: "Mint Supply", locked: true, icon: "lock" },
        { label: "Burn Own Balance" },
      ],
    },
    {
      id: "compliance",
      title: "Compliance & Pause",
      splTag: "Pausable",
      gateStatus: "unlocked",
      gateLabel: "Unlocked · You hold Freeze & Pause",
      lines: [
        { label: "Global Activity", value: "Active (Unpaused)" },
        { label: "DefaultAccountState", value: "Frozen (Allowlist)" },
      ],
      actions: [
        { label: "Global Pause", variant: "warning", icon: "pause" },
        { label: "Default State" },
      ],
    },
    {
      id: "forced-recovery",
      title: "Forced Recovery",
      splTag: "PermanentDelegate",
      gateStatus: "locked",
      gateLabel: "Read-only · Requires Sqds7v…8pM4",
      lines: [
        {
          label: "Delegate Address",
          value: "Sqds7vK9…8pM4 (Squads)",
          mono: true,
        },
        { label: "Recovery Scope", value: "Forced Transfer & Forced Burn" },
      ],
      actions: [
        { label: "Forced Transfer", locked: true, icon: "lock" },
        { label: "Forced Burn", locked: true, icon: "lock" },
      ],
    },
    {
      id: "multiplier",
      title: "Yield Multiplier",
      splTag: "ScaledUiAmount",
      gateStatus: "unlocked",
      gateLabel: "Unlocked · You hold ScaledUiAmount",
      lines: [
        { label: "Active Multiplier", value: "1.0250× (via Clock)", mono: true },
        {
          label: "Scheduled Next",
          value: "1.0500× · Jan 1, 2027",
          mono: true,
        },
      ],
      actions: [{ label: "Update Multiplier", variant: "primary" }],
    },
    {
      id: "transfer-fees",
      title: "Transfer Fees",
      splTag: "TransferFeeConfig",
      gateStatus: "mixed",
      gateLabel: "Config Revoked · Harvest Permissionless",
      lines: [
        {
          label: "Current / Pending",
          value: "25 bps / None (2-epoch rule)",
          mono: true,
        },
        { label: "Withheld in Mint", value: "412.80 MFS", mono: true },
      ],
      actions: [
        { label: "Harvest Fees" },
        { label: "Withdraw", locked: true, icon: "lock" },
      ],
    },
    {
      id: "metadata",
      title: "On-Chain Metadata",
      splTag: "TokenMetadata",
      gateStatus: "unlocked",
      gateLabel: "Unlocked · Self-hosted (Pointer = Mint)",
      lines: [
        { label: "ISIN", value: "US912797KL02", mono: true },
        { label: "Prospectus", value: "https://…/mfs.pdf ↗", mono: true },
      ],
      actions: [{ label: "Update / Remove Fields" }],
    },
  ],
  authorities: [
    {
      role: "MintAuthority",
      holderShort: "Sqds7v…8pM4",
      status: "external",
      externalLabel: "Squads",
    },
    { role: "FreezeAuthority", holderShort: "9xR2…3mK8", status: "you" },
    { role: "PauseAuthority", holderShort: "9xR2…3mK8", status: "you" },
    {
      role: "PermanentDelegate",
      holderShort: "Sqds7v…8pM4",
      status: "external",
      externalLabel: "Squads",
    },
    {
      role: "MetadataPointerAuthority",
      holderShort: "9xR2…3mK8",
      status: "you",
    },
    {
      role: "MetadataUpdateAuthority",
      holderShort: "9xR2…3mK8",
      status: "you",
    },
    { role: "TransferFeeConfig", holderShort: "None", status: "revoked" },
    {
      role: "WithdrawWithheld",
      holderShort: "Sqds7v…8pM4",
      status: "external",
      externalLabel: "Squads",
    },
    { role: "ScaledUiAmount", holderShort: "9xR2…3mK8", status: "you" },
  ],
  metadataPointerSelfHosted: true,
  metadataUri: "https://issuer.meridian.finance/mfs.json",
  metadataFields: [
    { key: "ISIN", value: "US912797KL02" },
    { key: "Jurisdiction", value: "CH" },
    {
      key: "Prospectus",
      value: "https://issuer.meridian.finance/mfs.pdf",
    },
  ],
};

const SOLANA_GOLD: LiveConsoleMockData = {
  ...MERIDIAN_FUND,
  mintAddress: "4mR8MockSolanaGoldReceiptDevnetMint9vL1",
  shortAddress: "4mR8…9vL1",
  name: "Solana Gold Receipt",
  symbol: "SGR",
  stats: [
    {
      label: "TOTAL SUPPLY (RAW)",
      value: "4,250.000",
      subtext: "Decimals: 3 · Soulbound",
    },
    {
      label: "COMPLIANCE STATE",
      value: "Active",
      subtext: "NonTransferable enabled",
      tone: "success",
    },
    {
      label: "BURN POLICY",
      value: "Permissioned",
      subtext: "Dual-signer required",
      tone: "warning",
    },
    {
      label: "MINT CLOSURE",
      value: "Enabled",
      subtext: "Blocked while supply > 0",
      tone: "accent",
    },
  ],
};

export const MOCK_CONSOLE_TOKENS: Record<string, LiveConsoleMockData> = {
  [MERIDIAN_FUND.mintAddress]: MERIDIAN_FUND,
  [SOLANA_GOLD.mintAddress]: SOLANA_GOLD,
};

export function getMockConsoleToken(mintAddress: string): LiveConsoleMockData {
  return MOCK_CONSOLE_TOKENS[mintAddress] ?? MERIDIAN_FUND;
}

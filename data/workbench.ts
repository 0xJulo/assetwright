export type ExtensionGroupId = "compliance" | "economics";
export type ExtensionStatus = "enabled" | "optional" | "blocked";
export type AuthorityMode = "wallet" | "external" | "none";

export interface ExtensionParamChip {
  label?: string;
  value: string;
  mono?: boolean;
  active?: boolean;
}

export interface WorkbenchExtensionItem {
  id: string;
  group: ExtensionGroupId;
  title: string;
  splTag: string;
  status: ExtensionStatus;
  description: string;
  warningBadge?: string;
  infoBadge?: string;
  mutedBadge?: string;
  params?: readonly ExtensionParamChip[];
}

export interface WorkbenchAuthorityItem {
  role: string;
  mode: AuthorityMode;
  addressLabel: string;
  concreteAddress: string | null;
}

export interface CustomMetadataField {
  id: string;
  key: string;
  value: string;
}

export interface WorkbenchDraftData {
  id: string;
  blueprintLabel: string;
  name: string;
  symbol: string;
  decimals: string;
  metadataUri: string;
  utf8Bytes: number;
  baseAndFixedBytes: number;
  estimatedRentSol: string;
  connectedBalanceSol: string;
  customFields: readonly CustomMetadataField[];
  extensions: readonly WorkbenchExtensionItem[];
  authorities: readonly WorkbenchAuthorityItem[];
}

export const MOCK_WORKBENCH_DRAFT: WorkbenchDraftData = {
  id: "draft-ustb",
  blueprintLabel: "Blueprint: Regulated Fund Share",
  name: "US Treasury Bill Fund",
  symbol: "USTB",
  decimals: "6",
  metadataUri: "https://issuer.meridian.finance/ustb.json",
  utf8Bytes: 142,
  baseAndFixedBytes: 418,
  estimatedRentSol: "0.00479",
  connectedBalanceSol: "4.8200",
  customFields: [
    { id: "cf-1", key: "ISIN", value: "US912797KL02" },
    {
      id: "cf-2",
      key: "Prospectus",
      value: "https://issuer.meridian.finance/ustb.pdf",
    },
  ],
  extensions: [
    // Compliance & Access Controls
    {
      id: "default-account-state",
      group: "compliance",
      title: "Default Account State",
      splTag: "DefaultAccountState",
      status: "enabled",
      infoBadge: "Requires FreezeAuthority",
      description:
        "New holder token accounts start frozen until thawed by compliance.",
      params: [
        { value: "Frozen (Allowlist)", active: true },
        { value: "Initialized", active: false },
      ],
    },
    {
      id: "permanent-delegate",
      group: "compliance",
      title: "Clawback & Forced Recovery",
      splTag: "PermanentDelegate",
      status: "enabled",
      warningBadge: "Irreversible at deploy",
      description:
        "Permits issuer-signed forced transfers and forced burns for legal recovery.",
    },
    {
      id: "pausable",
      group: "compliance",
      title: "Emergency Global Pause",
      splTag: "Pausable",
      status: "enabled",
      description:
        "Immediately halts all transfers, mints, and burns across every holder account.",
    },
    {
      id: "permissioned-burn",
      group: "compliance",
      title: "Issuer-Approved Burn",
      splTag: "PermissionedBurn",
      status: "optional",
      mutedBadge: "Irreversible · Dual-signer",
      description:
        "Requires burn authority co-signature on every holder or delegate burn.",
    },
    {
      id: "transfer-hook",
      group: "compliance",
      title: "Custom Transfer Hook",
      splTag: "TransferHook",
      status: "optional",
      mutedBadge: "Irreversible",
      description:
        "Attach an executable Devnet program ID invoked on every token transfer.",
    },
    {
      id: "non-transferable",
      group: "compliance",
      title: "Soulbound / Non-Transferable",
      splTag: "NonTransferable",
      status: "blocked",
      description:
        "Blocked — Cannot combine NonTransferable with TransferFeeConfig.",
    },
    // Economics, Yield & Lifecycle
    {
      id: "transfer-fee",
      group: "economics",
      title: "Transfer Fee",
      splTag: "TransferFeeConfig",
      status: "enabled",
      infoBadge: "2-epoch delay",
      description:
        "Withholds a protocol-enforced transfer fee, harvestable to the mint.",
      params: [
        { label: "Rate", value: "25 bps (0.25%)", mono: true },
        { label: "Max Cap", value: "50.00 USTB", mono: true },
      ],
    },
    {
      id: "scaled-ui-amount",
      group: "economics",
      title: "Yield / Split Multiplier",
      splTag: "ScaledUiAmount",
      status: "enabled",
      infoBadge: "Display only",
      description:
        "Scales displayed balances for rebasing yield or splits without altering raw units.",
      params: [{ label: "Initial Multiplier", value: "1.0000×", mono: true }],
    },
    {
      id: "mint-close-authority",
      group: "economics",
      title: "Close Zero-Supply Mint",
      splTag: "MintCloseAuthority",
      status: "optional",
      description:
        "Permits closing the mint account to reclaim rent once total supply and withheld fees are 0.",
    },
    {
      id: "interest-bearing",
      group: "economics",
      title: "Interest-Bearing Display",
      splTag: "InterestBearingConfig",
      status: "blocked",
      description:
        "Blocked — Cannot combine InterestBearingConfig with ScaledUiAmount on the same mint.",
    },
  ],
  authorities: [
    {
      role: "MintAuthority",
      mode: "external",
      addressLabel: "Sqds7vK9…8pM4",
      concreteAddress: "Sqds7vK9xR2mP4nQ8wT3yL5vB9cK1fH6jD2aE8pM4",
    },
    {
      role: "FreezeAuthority",
      mode: "wallet",
      addressLabel: "9xR2…3mK8",
      concreteAddress: "9xR2kL8pM4nQ7wT1yV5bC3fH9jD6aE2sU8zN3mK8",
    },
    {
      role: "PauseAuthority",
      mode: "wallet",
      addressLabel: "9xR2…3mK8",
      concreteAddress: "9xR2kL8pM4nQ7wT1yV5bC3fH9jD6aE2sU8zN3mK8",
    },
    {
      role: "PermanentDelegate",
      mode: "external",
      addressLabel: "Sqds7vK9…8pM4",
      concreteAddress: "Sqds7vK9xR2mP4nQ8wT3yL5vB9cK1fH6jD2aE8pM4",
    },
    {
      role: "MetadataPointerAuthority",
      mode: "wallet",
      addressLabel: "9xR2…3mK8",
      concreteAddress: "9xR2kL8pM4nQ7wT1yV5bC3fH9jD6aE2sU8zN3mK8",
    },
    {
      role: "MetadataUpdateAuthority",
      mode: "wallet",
      addressLabel: "9xR2…3mK8",
      concreteAddress: "9xR2kL8pM4nQ7wT1yV5bC3fH9jD6aE2sU8zN3mK8",
    },
    {
      role: "TransferFeeConfigAuthority",
      mode: "none",
      addressLabel: "None — Locked at deploy",
      concreteAddress: null,
    },
    {
      role: "ScaledUiAmountAuthority",
      mode: "wallet",
      addressLabel: "9xR2…3mK8",
      concreteAddress: "9xR2kL8pM4nQ7wT1yV5bC3fH9jD6aE2sU8zN3mK8",
    },
  ],
};

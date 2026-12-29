// Calculates exact Token-2022 mint account byte sizes using UTF-8 byte lengths
// and computes Solana Devnet rent-exemption and metadata growth top-up lamports.

import {
  address,
  some,
  type Address,
  type GetMinimumBalanceForRentExemptionApi,
  type Rpc,
} from "@solana/kit";
import {
  AccountState,
  extension,
  getMintSize,
  type ExtensionArgs,
} from "@solana-program/token-2022";
import { withRpcBackoff } from "@/lib/solana/rpc";
import type { TokenDraft } from "@/lib/storage";

const PLACEHOLDER_ADDRESS = address(
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
);
const utf8Encoder = new TextEncoder();

export function utf8ByteLength(value: string): number {
  return utf8Encoder.encode(value).length;
}

export interface DraftMetadataByteBreakdown {
  nameBytes: number;
  symbolBytes: number;
  uriBytes: number;
  customFieldsBytes: number;
  totalContentBytes: number;
}

export function measureDraftMetadataUtf8Bytes(
  draft: Pick<TokenDraft, "name" | "symbol" | "uri" | "additionalMetadata">,
): DraftMetadataByteBreakdown {
  const nameBytes = utf8ByteLength(draft.name);
  const symbolBytes = utf8ByteLength(draft.symbol);
  const uriBytes = utf8ByteLength(draft.uri);
  const customFieldsBytes = draft.additionalMetadata.reduce(
    (sum, entry) => sum + utf8ByteLength(entry.key) + utf8ByteLength(entry.value),
    0,
  );

  return {
    nameBytes,
    symbolBytes,
    uriBytes,
    customFieldsBytes,
    totalContentBytes: nameBytes + symbolBytes + uriBytes + customFieldsBytes,
  };
}

export function buildDraftMintExtensionArgs(
  draft: Pick<
    TokenDraft,
    "name" | "symbol" | "uri" | "additionalMetadata" | "extensions"
  >,
  mintAddress: Address = PLACEHOLDER_ADDRESS,
  authorityAddress: Address = PLACEHOLDER_ADDRESS,
): {
  fixedExtensions: ExtensionArgs[];
  fullExtensions: ExtensionArgs[];
} {
  const { extensions: ext } = draft;
  const fixedExtensions: ExtensionArgs[] = [];

  if (ext.metadataPointer.enabled) {
    fixedExtensions.push(
      extension("MetadataPointer", {
        authority: some(authorityAddress),
        metadataAddress: some(mintAddress),
      }),
    );
  }

  if (ext.defaultAccountState.enabled) {
    fixedExtensions.push(
      extension("DefaultAccountState", {
        state:
          ext.defaultAccountState.state === "Frozen"
            ? AccountState.Frozen
            : AccountState.Initialized,
      }),
    );
  }

  if (ext.pausable.enabled) {
    fixedExtensions.push(
      extension("PausableConfig", {
        authority: some(authorityAddress),
        paused: false,
      }),
    );
  }

  if (ext.permanentDelegate.enabled) {
    fixedExtensions.push(
      extension("PermanentDelegate", {
        delegate: authorityAddress,
      }),
    );
  }

  if (ext.permissionedBurn.enabled) {
    fixedExtensions.push(
      extension("PermissionedBurn", {
        authority: some(authorityAddress),
      }),
    );
  }

  if (ext.scaledUiAmount.enabled) {
    fixedExtensions.push(
      extension("ScaledUiAmountConfig", {
        authority: authorityAddress,
        multiplier: ext.scaledUiAmount.multiplier,
        newMultiplierEffectiveTimestamp: 0n,
        newMultiplier: ext.scaledUiAmount.multiplier,
      }),
    );
  }

  if (ext.interestBearingConfig.enabled) {
    fixedExtensions.push(
      extension("InterestBearingConfig", {
        rateAuthority: authorityAddress,
        initializationTimestamp: 0n,
        preUpdateAverageRate: ext.interestBearingConfig.rateBps,
        lastUpdateTimestamp: 0n,
        currentRate: ext.interestBearingConfig.rateBps,
      }),
    );
  }

  if (ext.transferFeeConfig.enabled) {
    const maxFee = BigInt(ext.transferFeeConfig.maximumFeeBaseUnits || "0");
    fixedExtensions.push(
      extension("TransferFeeConfig", {
        transferFeeConfigAuthority: authorityAddress,
        withdrawWithheldAuthority: authorityAddress,
        withheldAmount: 0n,
        olderTransferFee: {
          epoch: 0n,
          maximumFee: maxFee,
          transferFeeBasisPoints: ext.transferFeeConfig.feeBps,
        },
        newerTransferFee: {
          epoch: 0n,
          maximumFee: maxFee,
          transferFeeBasisPoints: ext.transferFeeConfig.feeBps,
        },
      }),
    );
  }

  if (ext.nonTransferable.enabled) {
    fixedExtensions.push(extension("NonTransferable", {}));
  }

  if (ext.mintCloseAuthority.enabled) {
    fixedExtensions.push(
      extension("MintCloseAuthority", {
        closeAuthority: authorityAddress,
      }),
    );
  }

  if (ext.transferHook.enabled) {
    fixedExtensions.push(
      extension("TransferHook", {
        authority: authorityAddress,
        programId: authorityAddress,
      }),
    );
  }

  const fullExtensions: ExtensionArgs[] = [...fixedExtensions];

  if (ext.tokenMetadata.enabled) {
    const metadataMap = new Map<string, string>();
    for (const entry of draft.additionalMetadata) {
      if (entry.key.length > 0) {
        metadataMap.set(entry.key, entry.value);
      }
    }

    fullExtensions.push(
      extension("TokenMetadata", {
        updateAuthority: some(authorityAddress),
        mint: mintAddress,
        name: draft.name,
        symbol: draft.symbol,
        uri: draft.uri,
        additionalMetadata: metadataMap,
      }),
    );
  }

  return { fixedExtensions, fullExtensions };
}

export interface DraftMintSizeEstimate {
  fixedBytes: bigint;
  fullBytes: bigint;
  metadataTlvBytes: bigint;
}

export function estimateDraftMintSizes(
  draft: Pick<
    TokenDraft,
    "name" | "symbol" | "uri" | "additionalMetadata" | "extensions"
  >,
): DraftMintSizeEstimate {
  const { fixedExtensions, fullExtensions } = buildDraftMintExtensionArgs(draft);
  const fixedBytes = BigInt(getMintSize(fixedExtensions));
  const fullBytes = BigInt(getMintSize(fullExtensions));
  return {
    fixedBytes,
    fullBytes,
    metadataTlvBytes: fullBytes - fixedBytes,
  };
}

export function calculateRentTopUpLamports(
  rentRequiredLamports: bigint,
  currentLamports: bigint,
): bigint {
  return rentRequiredLamports > currentLamports
    ? rentRequiredLamports - currentLamports
    : 0n;
}

export function estimateLiveMintBytes(extensions: ExtensionArgs[]): bigint {
  return BigInt(getMintSize(extensions));
}

export async function estimateDraftRentLamports(
  rpc: Rpc<GetMinimumBalanceForRentExemptionApi>,
  draft: Pick<
    TokenDraft,
    "name" | "symbol" | "uri" | "additionalMetadata" | "extensions"
  >,
  options: { signal?: AbortSignal } = {},
): Promise<DraftMintSizeEstimate & { rentLamports: bigint }> {
  const sizes = estimateDraftMintSizes(draft);
  const rentLamports = await withRpcBackoff(
    () =>
      rpc
        .getMinimumBalanceForRentExemption(sizes.fullBytes)
        .send({ abortSignal: options.signal }),
    { signal: options.signal },
  );

  return {
    ...sizes,
    rentLamports: BigInt(rentLamports),
  };
}

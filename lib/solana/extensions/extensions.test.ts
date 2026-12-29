// Unit tests for Token-2022 compatibility rules, UTF-8 byte & rent calculations, and metadata sanitization.

import { describe, expect, test } from "bun:test";
import {
  calculateRentTopUpLamports,
  estimateDraftMintSizes,
  evaluateDraftCompatibility,
  measureDraftMetadataUtf8Bytes,
  sanitizeMetadataLink,
  sanitizeTokenMetadata,
  stripUnsafeUnicodeChars,
  utf8ByteLength,
} from "@/lib/solana/extensions";
import type { TokenDraft } from "@/lib/storage";

function makeBaseDraft(): Pick<
  TokenDraft,
  "name" | "symbol" | "uri" | "additionalMetadata" | "extensions" | "authorities"
> {
  return {
    name: "Euro Credit Note",
    symbol: "ECN",
    uri: "https://assetwright.example.com/ecn.json",
    additionalMetadata: [{ key: "ISIN", value: "LU0123456789" }],
    extensions: {
      metadataPointer: { enabled: true },
      tokenMetadata: { enabled: true },
      defaultAccountState: { enabled: false, state: "Initialized" },
      pausable: { enabled: false },
      permanentDelegate: { enabled: false },
      permissionedBurn: { enabled: false },
      scaledUiAmount: { enabled: false, multiplier: 1 },
      interestBearingConfig: { enabled: false, rateBps: 0 },
      transferFeeConfig: {
        enabled: false,
        feeBps: 0,
        maximumFeeBaseUnits: "0",
      },
      nonTransferable: { enabled: false },
      mintCloseAuthority: { enabled: false },
      transferHook: { enabled: false, programId: "" },
    },
    authorities: {
      mintAuthority: "CONNECTED_WALLET",
      freezeAuthority: "CONNECTED_WALLET",
      metadataPointerAuthority: "CONNECTED_WALLET",
      metadataUpdateAuthority: "CONNECTED_WALLET",
      pauseAuthority: "CONNECTED_WALLET",
      permanentDelegateAuthority: "CONNECTED_WALLET",
      permissionedBurnAuthority: "CONNECTED_WALLET",
      scaledUiAmountAuthority: "CONNECTED_WALLET",
      interestRateAuthority: "CONNECTED_WALLET",
      transferFeeConfigAuthority: "CONNECTED_WALLET",
      withdrawWithheldAuthority: "CONNECTED_WALLET",
      mintCloseAuthority: "CONNECTED_WALLET",
      transferHookAuthority: "CONNECTED_WALLET",
    },
  };
}

describe("Token-2022 Compatibility Rules (lib/solana/extensions/compatibility.ts)", () => {
  test("passes a clean baseline draft with zero blocks or high-risk flags", () => {
    const report = evaluateDraftCompatibility(makeBaseDraft());
    expect(report.canDeploy).toBe(true);
    expect(report.blocks).toHaveLength(0);
    expect(report.requiresHighRiskConfirmation).toBe(false);
  });

  test("blocks mutually exclusive extensions and required authority dependencies", () => {
    const draft = makeBaseDraft();
    draft.extensions.scaledUiAmount.enabled = true;
    draft.extensions.interestBearingConfig.enabled = true;
    draft.extensions.nonTransferable.enabled = true;
    draft.extensions.transferFeeConfig.enabled = true;
    draft.extensions.transferHook = {
      enabled: true,
      programId: "11111111111111111111111111111111",
    };
    draft.extensions.defaultAccountState.enabled = true;
    draft.authorities.freezeAuthority = null;
    draft.extensions.permanentDelegate.enabled = true;
    draft.authorities.permanentDelegateAuthority = null;
    draft.extensions.permissionedBurn.enabled = true;
    draft.authorities.permissionedBurnAuthority = null;

    const report = evaluateDraftCompatibility(draft);
    const blockIds = report.blocks.map((b) => b.id);

    expect(report.canDeploy).toBe(false);
    expect(blockIds).toContain("scaled-ui-vs-interest-bearing");
    expect(blockIds).toContain("non-transferable-vs-transfer-fee");
    expect(blockIds).toContain("non-transferable-vs-transfer-hook");
    expect(blockIds).toContain("default-account-state-requires-freeze");
    expect(blockIds).toContain("permanent-delegate-requires-authority");
    expect(blockIds).toContain("permissioned-burn-requires-authority");
    expect(blockIds).toContain("transfer-hook-invalid-program");
  });

  test("flags irreversible powers and split PermanentDelegate + PermissionedBurn quirk", () => {
    const draft = makeBaseDraft();
    draft.extensions.permanentDelegate.enabled = true;
    draft.extensions.permissionedBurn.enabled = true;
    draft.extensions.nonTransferable.enabled = true;
    draft.authorities.mintAuthority = null;
    draft.authorities.permanentDelegateAuthority =
      "1443UtWsGtb9zZT69wJF2uYjM3dcaoWeUqBoGfS9HVeW";
    draft.authorities.permissionedBurnAuthority =
      "BpKK9uUh6su9JgxdHYnnvM3cn1N7M5r3syC5jyAYU2Wh";

    const report = evaluateDraftCompatibility(draft);
    const highRiskIds = report.highRiskFlags.map((f) => f.id);
    const quirkIds = report.quirks.map((q) => q.id);

    expect(report.canDeploy).toBe(true);
    expect(report.requiresHighRiskConfirmation).toBe(true);
    expect(highRiskIds).toContain("high-risk-permanent-delegate");
    expect(highRiskIds).toContain("high-risk-permissioned-burn");
    expect(highRiskIds).toContain("high-risk-non-transferable");
    expect(highRiskIds).toContain("high-risk-revoked-authorities");
    expect(quirkIds).toContain("quirk-soulbound-permanent-delegate");
    expect(quirkIds).toContain("quirk-permissioned-burn-dual-signer");
  });
});

describe("UTF-8 Sizing & Rent Math (lib/solana/extensions/rent.ts)", () => {
  test("measures multi-byte UTF-8 characters accurately rather than JS string length", () => {
    expect(utf8ByteLength("€🚀")).toBe(7);

    const asciiDraft = makeBaseDraft();
    const utf8Draft = makeBaseDraft();
    utf8Draft.name = "Euro Crédit €🚀";

    const asciiSizes = estimateDraftMintSizes(asciiDraft);
    const utf8Sizes = estimateDraftMintSizes(utf8Draft);
    const breakdown = measureDraftMetadataUtf8Bytes(utf8Draft);

    expect(breakdown.nameBytes).toBe(utf8ByteLength("Euro Crédit €🚀"));
    expect(utf8Sizes.fixedBytes).toBe(asciiSizes.fixedBytes);
    expect(utf8Sizes.fullBytes - asciiSizes.fullBytes).toBe(
      BigInt(utf8ByteLength(utf8Draft.name) - utf8ByteLength(asciiDraft.name)),
    );
  });

  test("computes exact non-negative rent top-up delta after shrink/grow", () => {
    expect(calculateRentTopUpLamports(5_000_000n, 4_800_000n)).toBe(200_000n);
    expect(calculateRentTopUpLamports(4_800_000n, 5_000_000n)).toBe(0n);
    expect(calculateRentTopUpLamports(5_000_000n, 5_000_000n)).toBe(0n);
  });
});

describe("Metadata Sanitization (lib/solana/extensions/sanitize.ts)", () => {
  test("strips bidirectional Unicode spoofing characters and blocks unsafe links", () => {
    const spoofed = "Safe\u202Etxt.exe\u2066Name";
    expect(stripUnsafeUnicodeChars(spoofed)).toBe("Safetxt.exeName");

    expect(sanitizeMetadataLink("https://assetwright.example.com/doc.pdf")).toBe(
      "https://assetwright.example.com/doc.pdf",
    );
    expect(sanitizeMetadataLink("javascript:alert(1)")).toBeNull();
    expect(sanitizeMetadataLink("data:text/html,<svg/onload=alert(1)>")).toBeNull();
    expect(sanitizeMetadataLink("http://insecure.example.com")).toBeNull();

    const cleaned = sanitizeTokenMetadata({
      name: "Fund \u202EShare",
      symbol: "FS\u200F",
      uri: "javascript:alert(1)",
      additionalMetadata: [
        ["Prospectus", "https://example.com/prospectus.pdf"],
        ["SpoofLink", "data:text/plain,bad"],
      ],
    });

    expect(cleaned.name).toBe("Fund Share");
    expect(cleaned.symbol).toBe("FS");
    expect(cleaned.safeUriHref).toBeNull();
    expect(cleaned.additionalMetadata[0]?.safeHref).toBe(
      "https://example.com/prospectus.pdf",
    );
    expect(cleaned.additionalMetadata[1]?.safeHref).toBeNull();
  });
});

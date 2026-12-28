// Unit tests covering address checks, BigInt token math, extension bounds, and HTTPS URL rules.

import { describe, expect, test } from "bun:test";
import {
  I16_MAX,
  I16_MIN,
  TOKEN_2022_PROGRAM_ID,
  U64_MAX,
  decimalsSchema,
  formatBaseUnitsToUiAmount,
  interestRateBpsSchema,
  isSafeHttpsUrl,
  isValidSolanaAddress,
  maxUiSupplyForDecimals,
  optionalHttpsUrlSchema,
  parseU64DecimalString,
  parseUiAmountToBaseUnits,
  scaledMultiplierSchema,
  solanaAddressSchema,
  transferFeeBpsSchema,
  transferHookProgramIdSchema,
  unixTimestampSecondsSchema,
  validateMintSupplyHeadroom,
} from "@/lib/solana/validation";

describe("Solana Validation & BigInt Math (lib/solana/validation)", () => {
  test("validates base58 Solana addresses and blocks core programs as TransferHook", () => {
    const validMint = "1443UtWsGtb9zZT69wJF2uYjM3dcaoWeUqBoGfS9HVeW";
    expect(isValidSolanaAddress(validMint)).toBe(true);
    expect(solanaAddressSchema.safeParse(`  ${validMint}  `).success).toBe(
      true,
    );
    expect(solanaAddressSchema.safeParse("not-a-pubkey").success).toBe(false);

    expect(
      transferHookProgramIdSchema.safeParse(TOKEN_2022_PROGRAM_ID).success,
    ).toBe(false);
    expect(
      transferHookProgramIdSchema.safeParse("11111111111111111111111111111111")
        .success,
    ).toBe(false);
    expect(transferHookProgramIdSchema.safeParse(validMint).success).toBe(true);
  });

  test("parses and formats UI amounts with exact BigInt math (no float precision loss)", () => {
    expect(parseUiAmountToBaseUnits("19.99", 6)).toBe(19_990_000n);
    expect(parseUiAmountToBaseUnits("1,000,000.000001", 6)).toBe(
      1_000_000_000_001n,
    );
    expect(parseUiAmountToBaseUnits("0", 9)).toBe(0n);
    expect(parseUiAmountToBaseUnits("18446744073709551615", 0)).toBe(U64_MAX);

    expect(formatBaseUnitsToUiAmount(19_990_000n, 6)).toBe("19.99");
    expect(formatBaseUnitsToUiAmount(1_000_000n, 6)).toBe("1");
    expect(formatBaseUnitsToUiAmount(1n, 6)).toBe("0.000001");
    expect(maxUiSupplyForDecimals(18)).toBe("18.446744073709551615");

    expect(() => parseUiAmountToBaseUnits("1.1234567", 6)).toThrow(
      /Too many decimal places/i,
    );
    expect(() => parseUiAmountToBaseUnits("-5", 6)).toThrow();
    expect(() => parseUiAmountToBaseUnits("1e6", 6)).toThrow();
    expect(() => parseUiAmountToBaseUnits("18446744073709551616", 0)).toThrow(
      /u64 maximum/i,
    );
  });

  test("checks u64 supply headroom before minting", () => {
    expect(validateMintSupplyHeadroom(100n, 50n)).toEqual({
      ok: true,
      nextSupply: 150n,
    });
    expect(validateMintSupplyHeadroom(U64_MAX, 1n).ok).toBe(false);
    expect(validateMintSupplyHeadroom(100n, 0n).ok).toBe(false);
    expect(parseU64DecimalString(U64_MAX.toString())).toBe(U64_MAX);
  });

  test("enforces exact extension numeric bounds (GR-06, RT-17)", () => {
    expect(decimalsSchema.safeParse(6).success).toBe(true);
    expect(decimalsSchema.safeParse(9).success).toBe(true);
    expect(decimalsSchema.safeParse(10).success).toBe(false);
    expect(decimalsSchema.safeParse(-1).success).toBe(false);

    expect(transferFeeBpsSchema.safeParse(0).success).toBe(true);
    expect(transferFeeBpsSchema.safeParse(10_000).success).toBe(true);
    expect(transferFeeBpsSchema.safeParse(10_001).success).toBe(false);
    expect(transferFeeBpsSchema.safeParse(25.5).success).toBe(false);

    expect(interestRateBpsSchema.safeParse(I16_MIN).success).toBe(true);
    expect(interestRateBpsSchema.safeParse(I16_MAX).success).toBe(true);
    expect(interestRateBpsSchema.safeParse(I16_MIN - 1).success).toBe(false);
    expect(interestRateBpsSchema.safeParse(I16_MAX + 1).success).toBe(false);

    expect(scaledMultiplierSchema.safeParse(1.05).success).toBe(true);
    expect(scaledMultiplierSchema.safeParse(0).success).toBe(false);
    expect(scaledMultiplierSchema.safeParse(-1).success).toBe(false);
    expect(
      scaledMultiplierSchema.safeParse(Number.POSITIVE_INFINITY).success,
    ).toBe(false);

    expect(unixTimestampSecondsSchema.safeParse("1798444230").success).toBe(
      true,
    );
    expect(unixTimestampSecondsSchema.safeParse("1798444230000").success).toBe(
      false,
    );
  });

  test("enforces strict https:// URL allowlist (GR-08, RT-11)", () => {
    expect(isSafeHttpsUrl("https://assetwright.example.com/meta.json")).toBe(
      true,
    );
    expect(isSafeHttpsUrl("http://example.com/meta.json")).toBe(false);
    expect(isSafeHttpsUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpsUrl("data:text/html,<script>alert(1)</script>")).toBe(
      false,
    );
    expect(optionalHttpsUrlSchema.safeParse("").success).toBe(true);
    expect(optionalHttpsUrlSchema.safeParse("javascript:void(0)").success).toBe(
      false,
    );
  });
});

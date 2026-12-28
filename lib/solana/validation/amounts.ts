// Parses and formats token amounts using exact BigInt base-unit math
// and checks Solana u64 supply headroom to prevent overflow or float rounding.

import { z } from "zod";

export const U64_MAX = 18_446_744_073_709_551_615n;

const UNSIGNED_INT_RE = /^(0|[1-9]\d*)$/;
const UNSIGNED_DECIMAL_RE = /^\d+(\.\d+)?$/;

export const u64DecimalStringSchema = z
  .string()
  .trim()
  .regex(UNSIGNED_INT_RE, "Must be a non-negative whole number.")
  .refine(
    (val) => {
      try {
        const parsed = BigInt(val);
        return parsed >= 0n && parsed <= U64_MAX;
      } catch {
        return false;
      }
    },
    { message: `Value exceeds Solana u64 maximum (${U64_MAX.toString()}).` },
  );

export function parseU64DecimalString(value: string): bigint {
  const checked = u64DecimalStringSchema.parse(value);
  return BigInt(checked);
}

export function parseUiAmountToBaseUnits(
  input: string,
  decimals: number,
): bigint {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
    throw new Error("Decimals must be an integer between 0 and 18.");
  }

  const trimmed = input.trim().replaceAll(",", "");
  if (!UNSIGNED_DECIMAL_RE.test(trimmed)) {
    throw new Error(
      "Enter a valid non-negative decimal number (no signs or scientific notation).",
    );
  }

  const [wholePart, fracPart = ""] = trimmed.split(".");
  if (fracPart.length > decimals) {
    throw new Error(
      decimals === 0
        ? "This token uses 0 decimals — fractional amounts are not allowed."
        : `Too many decimal places (maximum ${decimals} for this mint).`,
    );
  }

  const paddedFrac = fracPart.padEnd(decimals, "0");
  const combined = `${wholePart}${paddedFrac}`.replace(/^0+(?=\d)/, "");
  const baseUnits = BigInt(combined || "0");

  if (baseUnits > U64_MAX) {
    throw new Error(
      `Amount exceeds Solana u64 maximum (${maxUiSupplyForDecimals(decimals)} UI units at ${decimals} decimals).`,
    );
  }

  return baseUnits;
}

export function formatBaseUnitsToUiAmount(
  amount: bigint,
  decimals: number,
): string {
  if (amount < 0n) {
    throw new Error("Base-unit amount cannot be negative.");
  }
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
    throw new Error("Decimals must be an integer between 0 and 18.");
  }
  if (decimals === 0) return amount.toString();

  const scale = 10n ** BigInt(decimals);
  const whole = amount / scale;
  const frac = (amount % scale)
    .toString()
    .padStart(decimals, "0")
    .replace(/0+$/, "");

  return frac.length > 0 ? `${whole}.${frac}` : whole.toString();
}

export function maxUiSupplyForDecimals(decimals: number): string {
  return formatBaseUnitsToUiAmount(U64_MAX, decimals);
}

export function validateMintSupplyHeadroom(
  liveSupply: bigint,
  mintAmount: bigint,
): { ok: true; nextSupply: bigint } | { ok: false; error: string } {
  if (mintAmount <= 0n) {
    return { ok: false, error: "Mint amount must be greater than 0." };
  }
  if (liveSupply < 0n || liveSupply > U64_MAX) {
    return { ok: false, error: "Live supply is outside valid u64 bounds." };
  }
  if (mintAmount > U64_MAX - liveSupply) {
    const remaining = U64_MAX - liveSupply;
    return {
      ok: false,
      error: `Minting ${mintAmount.toString()} base units would exceed u64::MAX (remaining headroom: ${remaining.toString()} base units).`,
    };
  }
  return { ok: true, nextSupply: liveSupply + mintAmount };
}

// Enforces Solana protocol min/max bounds for token decimals, transfer fees,
// interest rates, display multipliers, and Unix-second timestamps.

import { z } from "zod";

export const I16_MIN = -32_768;
export const I16_MAX = 32_767;
export const MAX_TRANSFER_FEE_BPS = 10_000;
export const WORKBENCH_MAX_DECIMALS = 9;
export const MAX_UNIX_TIMESTAMP_SECONDS = 253_402_300_799n;

const UNSIGNED_INT_RE = /^(0|[1-9]\d*)$/;

export const decimalsSchema = z
  .number()
  .int("Decimals must be a whole number.")
  .min(0, "Decimals cannot be negative.")
  .max(
    WORKBENCH_MAX_DECIMALS,
    `Workbench decimals are capped at ${WORKBENCH_MAX_DECIMALS} to avoid u64 supply caps.`,
  );

export const transferFeeBpsSchema = z
  .number()
  .int("Transfer fee must be a whole number of basis points.")
  .min(0, "Transfer fee cannot be negative.")
  .max(
    MAX_TRANSFER_FEE_BPS,
    "Transfer fee cannot exceed 10,000 basis points (100%).",
  );

export const interestRateBpsSchema = z
  .number()
  .int("Interest rate must be a whole number of basis points.")
  .min(I16_MIN, `Interest rate cannot be below ${I16_MIN} bps (i16 min).`)
  .max(I16_MAX, `Interest rate cannot exceed ${I16_MAX} bps (i16 max).`);

export const scaledMultiplierSchema = z
  .number()
  .refine((n) => Number.isFinite(n) && n > 0, {
    message: "Display multiplier must be a finite number greater than 0.",
  });

export const unixTimestampSecondsSchema = z
  .string()
  .trim()
  .regex(UNSIGNED_INT_RE, "Timestamp must be a whole number of Unix seconds.")
  .refine(
    (val) => {
      const ts = BigInt(val);
      return ts >= 0n && ts <= MAX_UNIX_TIMESTAMP_SECONDS;
    },
    {
      message:
        "Timestamp must be in Unix seconds (not milliseconds) between 0 and year 9999.",
    },
  );

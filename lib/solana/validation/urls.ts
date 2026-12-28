// Enforces a strict https:// allowlist for token metadata URLs,
// blocking unsafe schemes like javascript:, data:, or http:.

import { z } from "zod";

export function isSafeHttpsUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const optionalHttpsUrlSchema = z
  .string()
  .trim()
  .refine((val) => val === "" || isSafeHttpsUrl(val), {
    message: "Metadata URI must start with https:// (or be left blank).",
  });

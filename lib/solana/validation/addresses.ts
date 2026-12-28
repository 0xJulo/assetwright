// Validates base58 Solana addresses, authority assignments, and blocks
// core Solana system/token programs from being used as a TransferHook program.

import { isAddress, type Address } from "@solana/kit";
import { z } from "zod";

export const TOKEN_2022_PROGRAM_ID =
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb" as Address;

export const NON_HOOK_PROGRAM_BLOCKLIST: ReadonlySet<string> = new Set([
  "11111111111111111111111111111111",
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
  "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
  "ComputeBudget111111111111111111111111111111",
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr",
  "Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo",
  "SysvarC1ock11111111111111111111111111111111",
  "SysvarRent111111111111111111111111111111111",
  "BPFLoaderUpgradeab1e11111111111111111111111",
  "BPFLoader2111111111111111111111111111111111",
]);

export function isValidSolanaAddress(value: string): value is Address {
  return isAddress(value.trim());
}

export const solanaAddressSchema = z
  .string()
  .trim()
  .refine((val) => isAddress(val), {
    message: "Enter a valid Solana base58 address.",
  })
  .transform((val) => val as Address);

export const transferHookProgramIdSchema = solanaAddressSchema.refine(
  (val) => !NON_HOOK_PROGRAM_BLOCKLIST.has(val),
  {
    message:
      "This address is a core Solana system/token program, not a TransferHook program.",
  },
);

export const authorityAssignmentSchema = z.union([
  z.literal("CONNECTED_WALLET"),
  z.null(),
  solanaAddressSchema,
]);

export type AuthorityAssignment = z.infer<typeof authorityAssignmentSchema>;

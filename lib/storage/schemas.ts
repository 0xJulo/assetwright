// Defines Zod runtime schemas and TypeScript types for locally stored
// TokenDraft recipes and DeploymentRecord bookmarks/receipts.

import { z } from "zod";
import {
  authorityAssignmentSchema,
  decimalsSchema,
  interestRateBpsSchema,
  scaledMultiplierSchema,
  solanaAddressSchema,
  transferFeeBpsSchema,
  u64DecimalStringSchema,
} from "@/lib/solana/validation";

export const metadataEntrySchema = z.object({
  key: z.string(),
  value: z.string(),
});

export type MetadataEntry = z.infer<typeof metadataEntrySchema>;

export const tokenExtensionsConfigSchema = z.object({
  metadataPointer: z.object({
    enabled: z.boolean(),
  }),
  tokenMetadata: z.object({
    enabled: z.boolean(),
  }),
  defaultAccountState: z.object({
    enabled: z.boolean(),
    state: z.enum(["Initialized", "Frozen"]),
  }),
  pausable: z.object({
    enabled: z.boolean(),
  }),
  permanentDelegate: z.object({
    enabled: z.boolean(),
  }),
  permissionedBurn: z.object({
    enabled: z.boolean(),
  }),
  scaledUiAmount: z.object({
    enabled: z.boolean(),
    multiplier: scaledMultiplierSchema,
  }),
  interestBearingConfig: z.object({
    enabled: z.boolean(),
    rateBps: interestRateBpsSchema,
  }),
  transferFeeConfig: z.object({
    enabled: z.boolean(),
    feeBps: transferFeeBpsSchema,
    maximumFeeBaseUnits: u64DecimalStringSchema,
  }),
  nonTransferable: z.object({
    enabled: z.boolean(),
  }),
  mintCloseAuthority: z.object({
    enabled: z.boolean(),
  }),
  transferHook: z.object({
    enabled: z.boolean(),
    programId: z.string().trim(),
  }),
});

export type TokenExtensionsConfig = z.infer<typeof tokenExtensionsConfigSchema>;

export const draftAuthorityValueSchema = z.union([
  authorityAssignmentSchema,
  z.string().trim(),
]);

export const tokenAuthoritiesDraftSchema = z.object({
  mintAuthority: draftAuthorityValueSchema,
  freezeAuthority: draftAuthorityValueSchema,
  metadataPointerAuthority: draftAuthorityValueSchema,
  metadataUpdateAuthority: draftAuthorityValueSchema,
  pauseAuthority: draftAuthorityValueSchema,
  permanentDelegateAuthority: draftAuthorityValueSchema,
  permissionedBurnAuthority: draftAuthorityValueSchema,
  scaledUiAmountAuthority: draftAuthorityValueSchema,
  interestRateAuthority: draftAuthorityValueSchema,
  transferFeeConfigAuthority: draftAuthorityValueSchema,
  withdrawWithheldAuthority: draftAuthorityValueSchema,
  mintCloseAuthority: draftAuthorityValueSchema,
  transferHookAuthority: draftAuthorityValueSchema,
});

export type TokenAuthoritiesDraft = z.infer<typeof tokenAuthoritiesDraftSchema>;

export const tokenDraftSchema = z.object({
  id: z.string().min(1),
  blueprintId: z.string().min(1).optional(),
  name: z.string(),
  symbol: z.string(),
  decimals: decimalsSchema,
  uri: z.string(),
  additionalMetadata: z.array(metadataEntrySchema),
  extensions: tokenExtensionsConfigSchema,
  authorities: tokenAuthoritiesDraftSchema,
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export type TokenDraft = z.infer<typeof tokenDraftSchema>;

export const deploymentStatusSchema = z.enum([
  "pending",
  "partial",
  "confirmed",
]);

export type DeploymentStatus = z.infer<typeof deploymentStatusSchema>;

export const deploymentRecordSchema = z.object({
  mintAddress: solanaAddressSchema,
  source: z.enum(["deployed", "imported"]),
  sourceDraftId: z.string().min(1).optional(),
  deployerAddress: solanaAddressSchema.optional(),
  label: z.string().optional(),
  symbol: z.string().optional(),
  cluster: z.literal("devnet"),
  status: deploymentStatusSchema,
  txSignatures: z.array(z.string().min(1)),
  recipeSnapshot: tokenDraftSchema.optional(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export type DeploymentRecord = z.infer<typeof deploymentRecordSchema>;

// Holds the versioned localStorage key names for Assetwright V1
// so future schema versions never collide with existing browser data.

export const STORAGE_SCHEMA_VERSION = 1 as const;

export const STORAGE_KEYS = {
  drafts: "assetwright:v1:drafts",
  deployments: "assetwright:v1:deployments",
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

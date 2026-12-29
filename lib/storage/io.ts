// Wraps browser localStorage reads, writes, and cross-tab sync events safely,
// handling SSR, private-browsing blocks, and QuotaExceededError without crashing.

import type { StorageKey } from "./keys";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type StorageWriteResult =
  | { ok: true }
  | {
      ok: false;
      reason: "storage_unavailable" | "quota_exceeded" | "unknown";
      message: string;
    };

function resolveStorage(override?: StorageLike): StorageLike | null {
  if (override) return override;
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isQuotaExceededError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const candidate = err as { name?: unknown; code?: unknown };
  return (
    candidate.name === "QuotaExceededError" ||
    candidate.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    candidate.code === 22 ||
    candidate.code === 1014
  );
}

export function readStorageJson(
  key: StorageKey,
  storageOverride?: StorageLike,
): unknown {
  const storage = resolveStorage(storageOverride);
  if (!storage) return null;

  try {
    const raw = storage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export function writeStorageJson(
  key: StorageKey,
  value: unknown,
  storageOverride?: StorageLike,
): StorageWriteResult {
  const storage = resolveStorage(storageOverride);
  if (!storage) {
    return {
      ok: false,
      reason: "storage_unavailable",
      message: "Browser localStorage is unavailable in this environment.",
    };
  }

  try {
    storage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    if (isQuotaExceededError(err)) {
      return {
        ok: false,
        reason: "quota_exceeded",
        message:
          "Browser storage is full. Remove old drafts or clear space before saving.",
      };
    }

    return {
      ok: false,
      reason: "unknown",
      message:
        err instanceof Error
          ? err.message
          : "Unable to write to browser storage.",
    };
  }
}

export function removeStorageKey(
  key: StorageKey,
  storageOverride?: StorageLike,
): StorageWriteResult {
  const storage = resolveStorage(storageOverride);
  if (!storage) {
    return {
      ok: false,
      reason: "storage_unavailable",
      message: "Browser localStorage is unavailable in this environment.",
    };
  }

  try {
    storage.removeItem(key);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      reason: "unknown",
      message:
        err instanceof Error
          ? err.message
          : "Unable to clear browser storage key.",
    };
  }
}

export function subscribeToStorageKey(
  key: StorageKey,
  onChange: () => void,
): () => void {
  if (typeof window === "undefined") return () => {};

  const handler = (event: StorageEvent) => {
    if (event.key === null || event.key === key) {
      onChange();
    }
  };

  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}

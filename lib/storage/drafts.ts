// Loads, saves, deletes, and subscribes to TokenDraft records in localStorage,
// validating each item with Zod and sorting newest-updated first.

import {
  readStorageJson,
  subscribeToStorageKey,
  writeStorageJson,
  type StorageLike,
  type StorageWriteResult,
} from "./io";
import { STORAGE_KEYS } from "./keys";
import { tokenDraftSchema, type TokenDraft } from "./schemas";

function sortDrafts(drafts: TokenDraft[]): TokenDraft[] {
  return [...drafts].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function listDrafts(storage?: StorageLike): TokenDraft[] {
  const raw = readStorageJson(STORAGE_KEYS.drafts, storage);
  if (!Array.isArray(raw)) return [];

  const valid: TokenDraft[] = [];
  for (const item of raw) {
    const parsed = tokenDraftSchema.safeParse(item);
    if (parsed.success) {
      valid.push(parsed.data);
    }
  }

  return sortDrafts(valid);
}

export function getDraft(
  id: string,
  storage?: StorageLike,
): TokenDraft | null {
  return listDrafts(storage).find((draft) => draft.id === id) ?? null;
}

export function saveDraft(
  draft: TokenDraft,
  storage?: StorageLike,
): StorageWriteResult {
  const validated = tokenDraftSchema.parse(draft);
  const existing = listDrafts(storage).filter((d) => d.id !== validated.id);
  const next = sortDrafts([validated, ...existing]);
  return writeStorageJson(STORAGE_KEYS.drafts, next, storage);
}

export function deleteDraft(
  id: string,
  storage?: StorageLike,
): StorageWriteResult {
  const remaining = listDrafts(storage).filter((d) => d.id !== id);
  return writeStorageJson(STORAGE_KEYS.drafts, remaining, storage);
}

export function subscribeToDrafts(onChange: () => void): () => void {
  return subscribeToStorageKey(STORAGE_KEYS.drafts, onChange);
}

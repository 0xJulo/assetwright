// Loads, upserts, updates status, unpins, and subscribes to Devnet
// DeploymentRecord bookmarks and crash-safe deploy receipts in localStorage.

import {
  readStorageJson,
  subscribeToStorageKey,
  writeStorageJson,
  type StorageLike,
  type StorageWriteResult,
} from "./io";
import { STORAGE_KEYS } from "./keys";
import {
  deploymentRecordSchema,
  type DeploymentRecord,
  type DeploymentStatus,
} from "./schemas";

function sortDeployments(records: DeploymentRecord[]): DeploymentRecord[] {
  return [...records].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function listDeployments(storage?: StorageLike): DeploymentRecord[] {
  const raw = readStorageJson(STORAGE_KEYS.deployments, storage);
  if (!Array.isArray(raw)) return [];

  const seen = new Set<string>();
  const valid: DeploymentRecord[] = [];

  for (const item of raw) {
    const parsed = deploymentRecordSchema.safeParse(item);
    if (parsed.success && !seen.has(parsed.data.mintAddress)) {
      seen.add(parsed.data.mintAddress);
      valid.push(parsed.data);
    }
  }

  return sortDeployments(valid);
}

export function getDeployment(
  mintAddress: string,
  storage?: StorageLike,
): DeploymentRecord | null {
  return (
    listDeployments(storage).find((r) => r.mintAddress === mintAddress) ?? null
  );
}

export function upsertDeployment(
  record: DeploymentRecord,
  storage?: StorageLike,
): StorageWriteResult {
  const validated = deploymentRecordSchema.parse(record);
  const existing = listDeployments(storage).filter(
    (r) => r.mintAddress !== validated.mintAddress,
  );
  const next = sortDeployments([validated, ...existing]);
  return writeStorageJson(STORAGE_KEYS.deployments, next, storage);
}

export function updateDeploymentStatus(
  mintAddress: string,
  patch: {
    status: DeploymentStatus;
    txSignature?: string;
    updatedAt?: string;
  },
  storage?: StorageLike,
): StorageWriteResult {
  const current = getDeployment(mintAddress, storage);
  if (!current) {
    return {
      ok: false,
      reason: "unknown",
      message: `Deployment record not found for mint ${mintAddress}.`,
    };
  }

  const nextSignatures =
    patch.txSignature && !current.txSignatures.includes(patch.txSignature)
      ? [...current.txSignatures, patch.txSignature]
      : current.txSignatures;

  return upsertDeployment(
    {
      ...current,
      status: patch.status,
      txSignatures: nextSignatures,
      updatedAt: patch.updatedAt ?? new Date().toISOString(),
    },
    storage,
  );
}

export function unpinDeployment(
  mintAddress: string,
  storage?: StorageLike,
): StorageWriteResult {
  const remaining = listDeployments(storage).filter(
    (r) => r.mintAddress !== mintAddress,
  );
  return writeStorageJson(STORAGE_KEYS.deployments, remaining, storage);
}

export function subscribeToDeployments(onChange: () => void): () => void {
  return subscribeToStorageKey(STORAGE_KEYS.deployments, onChange);
}

// Unit tests for localStorage draft/deployment persistence, Zod validation, and quota error handling.

import { describe, expect, test } from "bun:test";
import type { Address } from "@solana/kit";
import {
  STORAGE_KEYS,
  deleteDraft,
  getDeployment,
  getDraft,
  listDeployments,
  listDrafts,
  saveDraft,
  unpinDeployment,
  updateDeploymentStatus,
  upsertDeployment,
  writeStorageJson,
  type DeploymentRecord,
  type StorageLike,
  type TokenDraft,
} from "@/lib/storage";

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

function makeDraft(overrides: Partial<TokenDraft> = {}): TokenDraft {
  return {
    id: "draft-ustb",
    blueprintId: "regulated-fund-share",
    name: "US Treasury Bill Fund",
    symbol: "USTB",
    decimals: 6,
    uri: "https://assetwright.example.com/ustb.json",
    additionalMetadata: [{ key: "ISIN", value: "US912797KL02" }],
    extensions: {
      metadataPointer: { enabled: true },
      tokenMetadata: { enabled: true },
      defaultAccountState: { enabled: true, state: "Frozen" },
      pausable: { enabled: true },
      permanentDelegate: { enabled: true },
      permissionedBurn: { enabled: false },
      scaledUiAmount: { enabled: true, multiplier: 1.04 },
      interestBearingConfig: { enabled: false, rateBps: 0 },
      transferFeeConfig: {
        enabled: true,
        feeBps: 25,
        maximumFeeBaseUnits: "50000000",
      },
      nonTransferable: { enabled: false },
      mintCloseAuthority: { enabled: true },
      transferHook: { enabled: false, programId: "" },
    },
    authorities: {
      mintAuthority: "CONNECTED_WALLET",
      freezeAuthority: "CONNECTED_WALLET",
      metadataPointerAuthority: "CONNECTED_WALLET",
      metadataUpdateAuthority: "CONNECTED_WALLET",
      pauseAuthority: "CONNECTED_WALLET",
      permanentDelegateAuthority: "CONNECTED_WALLET",
      permissionedBurnAuthority: null,
      scaledUiAmountAuthority: "CONNECTED_WALLET",
      interestRateAuthority: null,
      transferFeeConfigAuthority: "CONNECTED_WALLET",
      withdrawWithheldAuthority: "CONNECTED_WALLET",
      mintCloseAuthority: "CONNECTED_WALLET",
      transferHookAuthority: null,
    },
    createdAt: "2026-12-28T10:00:00.000Z",
    updatedAt: "2026-12-28T10:00:00.000Z",
    ...overrides,
  };
}

describe("Local Storage Persistence (lib/storage)", () => {
  test("saves, lists, fetches, updates, and deletes TokenDrafts sorted by updatedAt", () => {
    const storage = createMemoryStorage();
    const older = makeDraft({
      id: "draft-1",
      updatedAt: "2026-12-28T09:00:00.000Z",
    });
    const newer = makeDraft({
      id: "draft-2",
      name: "Euro Credit Note",
      symbol: "EPCN",
      updatedAt: "2026-12-28T12:00:00.000Z",
    });

    expect(saveDraft(older, storage)).toEqual({ ok: true });
    expect(saveDraft(newer, storage)).toEqual({ ok: true });

    const all = listDrafts(storage);
    expect(all.map((d) => d.id)).toEqual(["draft-2", "draft-1"]);
    expect(getDraft("draft-1", storage)?.symbol).toBe("USTB");

    expect(deleteDraft("draft-2", storage)).toEqual({ ok: true });
    expect(listDrafts(storage).map((d) => d.id)).toEqual(["draft-1"]);
  });

  test("ignores corrupted JSON or invalid records without crashing", () => {
    const storage = createMemoryStorage();
    storage.setItem(STORAGE_KEYS.drafts, "{not valid json");
    expect(listDrafts(storage)).toEqual([]);

    const validDraft = makeDraft({ id: "good-draft" });
    storage.setItem(
      STORAGE_KEYS.drafts,
      JSON.stringify([{ broken: true }, validDraft]),
    );
    expect(listDrafts(storage).map((d) => d.id)).toEqual(["good-draft"]);
  });

  test("handles QuotaExceededError gracefully without throwing", () => {
    const fullStorage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        const err = new Error("Storage full");
        err.name = "QuotaExceededError";
        throw err;
      },
      removeItem: () => {},
    };

    const result = writeStorageJson(STORAGE_KEYS.drafts, [], fullStorage);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe("quota_exceeded");
    }
  });

  test("tracks DeploymentRecord pending -> partial -> confirmed recovery and unpinning", () => {
    const storage = createMemoryStorage();
    const mintAddress =
      "BpKK9uUh6su9JgxdHYnnvM3cn1N7M5r3syC5jyAYU2Wh" as Address;

    const pendingRecord: DeploymentRecord = {
      mintAddress,
      source: "deployed",
      sourceDraftId: "draft-ustb",
      label: "US Treasury Bill Fund",
      symbol: "USTB",
      cluster: "devnet",
      status: "pending",
      txSignatures: [],
      recipeSnapshot: makeDraft(),
      createdAt: "2026-12-28T10:00:00.000Z",
      updatedAt: "2026-12-28T10:00:00.000Z",
    };

    expect(upsertDeployment(pendingRecord, storage)).toEqual({ ok: true });
    expect(getDeployment(mintAddress, storage)?.status).toBe("pending");

    expect(
      updateDeploymentStatus(
        mintAddress,
        { status: "partial", txSignature: "sig-tx-1" },
        storage,
      ),
    ).toEqual({ ok: true });

    expect(
      updateDeploymentStatus(
        mintAddress,
        { status: "confirmed", txSignature: "sig-tx-2" },
        storage,
      ),
    ).toEqual({ ok: true });

    const confirmed = getDeployment(mintAddress, storage);
    expect(confirmed?.status).toBe("confirmed");
    expect(confirmed?.txSignatures).toEqual(["sig-tx-1", "sig-tx-2"]);

    expect(unpinDeployment(mintAddress, storage)).toEqual({ ok: true });
    expect(listDeployments(storage)).toEqual([]);
  });
});

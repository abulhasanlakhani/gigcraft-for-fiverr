import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { resolveStoreFilePath } from "../config/paths.js";
import {
  isSafeObjectKey,
  type SellerAuditSnapshot,
  type ShortlistEntry,
  type ShortlistStatus,
  type StoreData,
  StoreDataSchema,
} from "../domain/types.js";
import type { StorageAdapter } from "./adapter.js";

function emptyStore(): StoreData {
  return {
    schemaVersion: 1,
    shortlists: {},
    auditSnapshots: [],
  };
}

function assertSafeProjectId(projectId: string): string {
  const normalized = projectId.trim();
  if (
    !normalized ||
    normalized === "__proto__" ||
    normalized === "constructor" ||
    normalized === "prototype" ||
    !isSafeObjectKey(normalized)
  ) {
    throw new Error(`Invalid projectId '${projectId}': reserved object property name.`);
  }
  return normalized;
}

function toShortlistsMap(record: Record<string, ShortlistEntry[]>): Map<string, ShortlistEntry[]> {
  const map = new Map<string, ShortlistEntry[]>();
  for (const [key, entries] of Object.entries(record)) {
    if (isSafeObjectKey(key)) {
      map.set(key, entries);
    }
  }
  return map;
}

/**
 * Zero-native-dependency JSON StorageAdapter with atomic write-and-rename,
 * prototype-pollution-safe Map indexing, and serialized in-process mutation queue.
 */
export class JsonStorageAdapter implements StorageAdapter {
  private readonly filePath: string;
  private writeChain: Promise<unknown> = Promise.resolve();

  public constructor(filePath: string = resolveStoreFilePath()) {
    this.filePath = filePath;
  }

  public getFilePath(): string {
    return this.filePath;
  }

  private async readStore(): Promise<StoreData> {
    try {
      const raw = await fs.readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw) as unknown;
      return StoreDataSchema.parse(parsed);
    } catch (error: unknown) {
      const code = (error as NodeJS.ErrnoException | undefined)?.code;
      if (code === "ENOENT") {
        return emptyStore();
      }
      throw new Error(
        `Failed to read gigcraft store at ${this.filePath}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private async writeStoreAtomic(data: StoreData): Promise<void> {
    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true });
    const tmpFile = path.join(
      dir,
      `.store.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`,
    );
    const payload = `${JSON.stringify(data, null, 2)}\n`;
    await fs.writeFile(tmpFile, payload, { encoding: "utf8", mode: 0o600 });
    await fs.rename(tmpFile, this.filePath);
  }

  private withMutationLock<T>(fn: (store: StoreData) => Promise<T> | T): Promise<T> {
    const next = this.writeChain.then(async () => {
      const store = await this.readStore();
      const result = await fn(store);
      await this.writeStoreAtomic(store);
      return result;
    });
    // Keep the chain alive even if an operation fails
    this.writeChain = next.catch(() => undefined);
    return next;
  }

  public async listShortlistProjects(): Promise<Array<{ projectId: string; count: number }>> {
    const store = await this.readStore();
    const shortlists = toShortlistsMap(store.shortlists);
    return Array.from(shortlists.entries())
      .map(([projectId, items]) => ({ projectId, count: items.length }))
      .sort((a, b) => a.projectId.localeCompare(b.projectId));
  }

  public async getShortlist(
    projectId: string,
    status?: ShortlistStatus,
  ): Promise<ShortlistEntry[]> {
    const safeProjectId = assertSafeProjectId(projectId);
    const store = await this.readStore();
    const shortlists = toShortlistsMap(store.shortlists);
    const entries = shortlists.get(safeProjectId) ?? [];
    const filtered = status ? entries.filter((e) => e.status === status) : entries;
    return [...filtered].sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  }

  public async upsertShortlistEntry(
    entry: Omit<ShortlistEntry, "createdAt" | "updatedAt">,
  ): Promise<ShortlistEntry> {
    const safeProjectId = assertSafeProjectId(entry.projectId);
    return this.withMutationLock((store) => {
      const now = new Date().toISOString();
      const shortlists = toShortlistsMap(store.shortlists);
      const existingList = shortlists.get(safeProjectId) ?? [];
      const targetUsername = entry.username.toLowerCase();
      const idx = existingList.findIndex((item) => item.username.toLowerCase() === targetUsername);

      let saved: ShortlistEntry;
      let nextList: ShortlistEntry[];
      if (idx >= 0) {
        const existing = existingList[idx]!;
        saved = {
          ...existing,
          ...entry,
          projectId: safeProjectId,
          createdAt: existing.createdAt,
          updatedAt: now,
        };
        nextList = existingList.map((item, i) => (i === idx ? saved : item));
      } else {
        saved = {
          ...entry,
          projectId: safeProjectId,
          createdAt: now,
          updatedAt: now,
        };
        nextList = [...existingList, saved];
      }

      shortlists.set(safeProjectId, nextList);
      store.shortlists = Object.fromEntries(shortlists);
      return saved;
    });
  }

  public async removeShortlistEntry(projectId: string, username: string): Promise<boolean> {
    const safeProjectId = assertSafeProjectId(projectId);
    return this.withMutationLock((store) => {
      const shortlists = toShortlistsMap(store.shortlists);
      const list = shortlists.get(safeProjectId);
      if (!list) return false;
      const before = list.length;
      const remaining = list.filter(
        (item) => item.username.toLowerCase() !== username.toLowerCase(),
      );
      if (remaining.length === before) return false;
      if (remaining.length === 0) {
        shortlists.delete(safeProjectId);
      } else {
        shortlists.set(safeProjectId, remaining);
      }
      store.shortlists = Object.fromEntries(shortlists);
      return true;
    });
  }

  public async saveAuditSnapshot(snapshot: SellerAuditSnapshot): Promise<SellerAuditSnapshot> {
    return this.withMutationLock((store) => {
      store.auditSnapshots.push(snapshot);
      return snapshot;
    });
  }

  public async listAuditSnapshots(filter?: {
    sellerUsername?: string;
    query?: string;
  }): Promise<SellerAuditSnapshot[]> {
    const store = await this.readStore();
    return store.auditSnapshots
      .filter((s) => {
        if (
          filter?.sellerUsername &&
          s.sellerUsername.toLowerCase() !== filter.sellerUsername.toLowerCase()
        ) {
          return false;
        }
        if (filter?.query && s.query.toLowerCase() !== filter.query.toLowerCase()) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.capturedAt.localeCompare(b.capturedAt));
  }

  public async getAuditSnapshotById(id: string): Promise<SellerAuditSnapshot | undefined> {
    const store = await this.readStore();
    return store.auditSnapshots.find((s) => s.id === id);
  }
}

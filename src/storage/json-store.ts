import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { resolveStoreFilePath } from "../config/paths.js";
import {
  StoreDataSchema,
  type SellerAuditSnapshot,
  type ShortlistEntry,
  type ShortlistStatus,
  type StoreData,
} from "../domain/types.js";
import type { StorageAdapter } from "./adapter.js";

function emptyStore(): StoreData {
  return {
    schemaVersion: 1,
    shortlists: {},
    auditSnapshots: [],
  };
}

/**
 * Zero-native-dependency JSON StorageAdapter with atomic write-and-rename
 * and serialized in-process mutation queue.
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
    return Object.entries(store.shortlists)
      .map(([projectId, items]) => ({ projectId, count: items.length }))
      .sort((a, b) => a.projectId.localeCompare(b.projectId));
  }

  public async getShortlist(
    projectId: string,
    status?: ShortlistStatus,
  ): Promise<ShortlistEntry[]> {
    const store = await this.readStore();
    const entries = store.shortlists[projectId] ?? [];
    const filtered = status ? entries.filter((e) => e.status === status) : entries;
    return [...filtered].sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  }

  public async upsertShortlistEntry(
    entry: Omit<ShortlistEntry, "createdAt" | "updatedAt">,
  ): Promise<ShortlistEntry> {
    return this.withMutationLock((store) => {
      const now = new Date().toISOString();
      const list = store.shortlists[entry.projectId] ?? [];
      const idx = list.findIndex(
        (item) => item.username.toLowerCase() === entry.username.toLowerCase(),
      );

      let saved: ShortlistEntry;
      if (idx >= 0) {
        const existing = list[idx]!;
        saved = {
          ...existing,
          ...entry,
          createdAt: existing.createdAt,
          updatedAt: now,
        };
        list[idx] = saved;
      } else {
        saved = {
          ...entry,
          createdAt: now,
          updatedAt: now,
        };
        list.push(saved);
      }

      store.shortlists[entry.projectId] = list;
      return saved;
    });
  }

  public async removeShortlistEntry(projectId: string, username: string): Promise<boolean> {
    return this.withMutationLock((store) => {
      const list = store.shortlists[projectId];
      if (!list) return false;
      const before = list.length;
      const remaining = list.filter(
        (item) => item.username.toLowerCase() !== username.toLowerCase(),
      );
      if (remaining.length === before) return false;
      if (remaining.length === 0) {
        delete store.shortlists[projectId];
      } else {
        store.shortlists[projectId] = remaining;
      }
      return true;
    });
  }

  public async saveAuditSnapshot(
    snapshot: SellerAuditSnapshot,
  ): Promise<SellerAuditSnapshot> {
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
        if (
          filter?.query &&
          s.query.toLowerCase() !== filter.query.toLowerCase()
        ) {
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

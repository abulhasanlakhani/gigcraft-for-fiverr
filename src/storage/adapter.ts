import type {
  SellerAuditSnapshot,
  ShortlistEntry,
  ShortlistStatus,
} from "../domain/types.js";

/**
 * Storage abstraction seam so v1's zero-native-dependency atomic JSON store
 * can be swapped for SQLite (or a hosted database) without changing tool logic.
 */
export interface StorageAdapter {
  listShortlistProjects(): Promise<Array<{ projectId: string; count: number }>>;
  getShortlist(projectId: string, status?: ShortlistStatus): Promise<ShortlistEntry[]>;
  upsertShortlistEntry(
    entry: Omit<ShortlistEntry, "createdAt" | "updatedAt">,
  ): Promise<ShortlistEntry>;
  removeShortlistEntry(projectId: string, username: string): Promise<boolean>;

  saveAuditSnapshot(snapshot: SellerAuditSnapshot): Promise<SellerAuditSnapshot>;
  listAuditSnapshots(filter?: {
    sellerUsername?: string;
    query?: string;
  }): Promise<SellerAuditSnapshot[]>;
  getAuditSnapshotById(id: string): Promise<SellerAuditSnapshot | undefined>;
}

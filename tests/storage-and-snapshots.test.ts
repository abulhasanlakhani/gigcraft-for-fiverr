import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { exportAuditSnapshotsReport, exportShortlistReport } from "../src/domain/exporter.js";
import { diffAuditSnapshots } from "../src/domain/snapshots.js";
import { SafeProjectIdSchema } from "../src/domain/types.js";
import { JsonStorageAdapter } from "../src/storage/json-store.js";

const tempDirs: string[] = [];

async function makeTempStore(): Promise<JsonStorageAdapter> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "gigcraft-test-"));
  tempDirs.push(dir);
  return new JsonStorageAdapter(path.join(dir, "store.json"));
}

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => fs.rm(dir, { recursive: true, force: true })));
});

describe("storage/json-store & snapshots", () => {
  it("supports concurrent shortlist upserts, filtering, removal, and exports", async () => {
    const store = await makeTempStore();

    await Promise.all([
      store.upsertShortlistEntry({
        projectId: "saas-mvp",
        username: "dev_alpha",
        displayName: "Alpha Dev",
        url: "https://www.fiverr.com/dev_alpha",
        status: "shortlisted",
        score: 91.5,
        quotedPriceUsd: 450,
        deliveryDays: 5,
        sellerLevel: "top_rated_seller",
        ratingScore: 4.9,
        reviewCount: 120,
        notes: "Strong Next.js portfolio",
        tags: ["nextjs"],
        sanitizationWarnings: [],
      }),
      store.upsertShortlistEntry({
        projectId: "saas-mvp",
        username: "dev_beta",
        status: "contacted",
        score: 82,
        quotedPriceUsd: 350,
        deliveryDays: 7,
        notes: "=FORMULA_TEST",
        tags: ["react"],
        sanitizationWarnings: [],
      }),
    ]);

    const projects = await store.listShortlistProjects();
    expect(projects).toEqual([{ projectId: "saas-mvp", count: 2 }]);

    const allEntries = await store.getShortlist("saas-mvp");
    expect(allEntries[0]!.username).toBe("dev_alpha"); // sorted by score desc

    const contacted = await store.getShortlist("saas-mvp", "contacted");
    expect(contacted).toHaveLength(1);
    expect(contacted[0]!.username).toBe("dev_beta");

    const md = exportShortlistReport("saas-mvp", allEntries, "markdown");
    expect(md).toContain("| Seller | Status | Score |");
    expect(md).toContain("@dev_alpha");

    const csv = exportShortlistReport("saas-mvp", allEntries, "csv");
    expect(csv).toContain("'=FORMULA_TEST");

    const removed = await store.removeShortlistEntry("saas-mvp", "dev_beta");
    expect(removed).toBe(true);
    expect(await store.getShortlist("saas-mvp")).toHaveLength(1);
  });

  it("records seller audit snapshots and computes visibility & rank diffs", async () => {
    const store = await makeTempStore();

    const snap1 = await store.saveAuditSnapshot({
      id: "snap_1",
      sellerUsername: "my_agency",
      query: "Next.js performance optimization",
      capturedAt: "2026-10-01T00:00:00.000Z",
      appearedInTopResults: true,
      rankPosition: 4,
      totalReturnedSellers: 5,
      sellerRating: 4.8,
      sellerReviewCount: 25,
      sellerBasicPriceUsd: 150,
      sellerStandardPriceUsd: 350,
      sellerPremiumPriceUsd: 700,
      competitorUsernames: ["comp_a", "comp_b", "comp_c"],
      competitorMedianBasicUsd: 200,
      sanitizationWarnings: [],
    });

    const snap2 = await store.saveAuditSnapshot({
      id: "snap_2",
      sellerUsername: "my_agency",
      query: "Next.js performance optimization",
      capturedAt: "2026-11-01T00:00:00.000Z",
      appearedInTopResults: true,
      rankPosition: 2,
      totalReturnedSellers: 5,
      sellerRating: 4.9,
      sellerReviewCount: 33,
      sellerBasicPriceUsd: 180,
      sellerStandardPriceUsd: 350,
      sellerPremiumPriceUsd: 750,
      competitorUsernames: ["comp_a", "comp_d"],
      competitorMedianBasicUsd: 210,
      sanitizationWarnings: [],
    });

    const diff = diffAuditSnapshots(snap1, snap2);
    expect(diff.visibilityChange).toBe("maintained_visible");
    expect(diff.rankDelta).toBe(2); // #4 -> #2 improved by +2
    expect(diff.reviewCountDelta).toBe(8);
    expect(diff.priceDeltasUsd.basic).toBe(30);
    expect(diff.competitorTurnover.entered).toEqual(["comp_d"]);
    expect(diff.competitorTurnover.exited).toEqual(["comp_b", "comp_c"]);
    expect(diff.competitorTurnover.retained).toEqual(["comp_a"]);

    const md = exportAuditSnapshotsReport([snap1, snap2], "markdown");
    expect(md).toContain("#2");
    expect(md).toContain("@my_agency");
  });

  it("rejects prototype-polluting projectId keys across schema and storage methods", async () => {
    const store = await makeTempStore();

    for (const badKey of ["__proto__", "constructor", "prototype", " __PROTO__ "]) {
      expect(SafeProjectIdSchema.safeParse(badKey).success).toBe(false);

      await expect(
        store.upsertShortlistEntry({
          projectId: badKey,
          username: "dev_alpha",
          status: "shortlisted",
          tags: [],
          sanitizationWarnings: [],
        }),
      ).rejects.toThrow(/reserved object property name/i);

      await expect(store.getShortlist(badKey)).rejects.toThrow(/reserved object property name/i);
      await expect(store.removeShortlistEntry(badKey, "dev_alpha")).rejects.toThrow(
        /reserved object property name/i,
      );
    }

    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});

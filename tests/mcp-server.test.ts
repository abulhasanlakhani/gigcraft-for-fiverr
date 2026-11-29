import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, describe, expect, it } from "vitest";
import { startStreamableHttpServer } from "../src/server/http-transport.js";
import { createCompanionMcpServer } from "../src/server/mcp-server.js";
import { JsonStorageAdapter } from "../src/storage/json-store.js";

const tempDirs: string[] = [];

async function makeTempStorage(): Promise<JsonStorageAdapter> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "gigcraft-mcp-"));
  tempDirs.push(dir);
  return new JsonStorageAdapter(path.join(dir, "store.json"));
}

afterEach(async () => {
  await Promise.all(
    tempDirs.splice(0).map((dir) => fs.rm(dir, { recursive: true, force: true })),
  );
});

describe("MCP server protocol integration (InMemory + Streamable HTTP)", () => {
  it("lists all 6 tools and executes buyer & seller workflows end-to-end", async () => {
    const storage = await makeTempStorage();
    const server = createCompanionMcpServer({ storage });
    const client = new Client({ name: "test-client", version: "1.0.0" });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    await Promise.all([
      server.connect(serverTransport),
      client.connect(clientTransport),
    ]);

    const { tools } = await client.listTools();
    const toolNames = tools.map((t) => t.name).sort();
    expect(toolNames).toEqual([
      "analyze_pricing_benchmarks",
      "diff_audit_snapshots",
      "export_report",
      "manage_shortlist",
      "record_audit_snapshot",
      "score_candidates",
    ]);

    // 1. score_candidates
    const scoreRes = await client.callTool({
      name: "score_candidates",
      arguments: {
        candidates: [
          {
            username: "alice_dev",
            url: "https://www.fiverr.com/alice_dev",
            ratingScore: 4.9,
            reviewCount: 80,
            priceUsd: 350,
            deliveryDays: 4,
            sellerLevel: "level_two_seller",
            responseTimeHours: 1,
          },
        ],
        requirements: { targetBudgetUsd: 400, maxDeliveryDays: 5 },
      },
    });
    const scorePayload = JSON.parse(
      (scoreRes.content as Array<{ text: string }>)[0]!.text,
    );
    expect(scorePayload.ranked[0].username).toBe("alice_dev");
    expect(scorePayload.ranked[0].totalScore).toBeGreaterThan(85);

    // 2. manage_shortlist upsert + export_report
    await client.callTool({
      name: "manage_shortlist",
      arguments: {
        action: "upsert",
        projectId: "landing-page",
        entry: {
          username: "alice_dev",
          url: "https://www.fiverr.com/alice_dev",
          status: "shortlisted",
          score: scorePayload.ranked[0].totalScore,
          quotedPriceUsd: 350,
        },
      },
    });

    const exportRes = await client.callTool({
      name: "export_report",
      arguments: {
        reportType: "shortlist",
        projectId: "landing-page",
        format: "markdown",
      },
    });
    const mdText = (exportRes.content as Array<{ text: string }>)[0]!.text;
    expect(mdText).toContain("@alice_dev");
    expect(mdText).toContain("$350");

    // 3. analyze_pricing_benchmarks
    const benchRes = await client.callTool({
      name: "analyze_pricing_benchmarks",
      arguments: {
        observations: [
          { sellerUsername: "c1", tier: "basic", priceUsd: 100 },
          { sellerUsername: "c2", tier: "basic", priceUsd: 200 },
          { sellerUsername: "c3", tier: "basic", priceUsd: 300 },
        ],
        targetSellerPrices: { basic: 200 },
      },
    });
    const benchPayload = JSON.parse(
      (benchRes.content as Array<{ text: string }>)[0]!.text,
    );
    expect(benchPayload.tiers[0].priceUsd.median).toBe(200);
    expect(benchPayload.tiers[0].sellerPosition.positioning).toBe("value_band");

    // 4. record_audit_snapshot x2 + diff_audit_snapshots
    await client.callTool({
      name: "record_audit_snapshot",
      arguments: {
        sellerUsername: "my_shop",
        query: "stripe integration",
        appearedInTopResults: false,
        rankPosition: null,
        totalReturnedSellers: 5,
        competitorUsernames: ["c1", "c2"],
      },
    });
    await client.callTool({
      name: "record_audit_snapshot",
      arguments: {
        sellerUsername: "my_shop",
        query: "stripe integration",
        appearedInTopResults: true,
        rankPosition: 3,
        totalReturnedSellers: 5,
        competitorUsernames: ["c1", "c3"],
      },
    });
    const diffRes = await client.callTool({
      name: "diff_audit_snapshots",
      arguments: {
        sellerUsername: "my_shop",
        query: "stripe integration",
      },
    });
    const diffPayload = JSON.parse(
      (diffRes.content as Array<{ text: string }>)[0]!.text,
    );
    expect(diffPayload.visibilityChange).toBe("gained_visibility");

    await client.close();
    await server.close();
  });

  it("serves stateless Streamable HTTP on /mcp and /health", async () => {
    const storage = await makeTempStorage();
    const running = await startStreamableHttpServer({
      host: "127.0.0.1",
      port: 0,
      deps: { storage },
    });

    try {
      const healthRes = await fetch(`http://127.0.0.1:${running.port}/health`);
      expect(healthRes.status).toBe(200);
      const healthJson = (await healthRes.json()) as { status: string; server: string };
      expect(healthJson.status).toBe("ok");
      expect(healthJson.server).toBe("gigcraft-for-fiverr");

      const initRes = await fetch(running.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {
            protocolVersion: "2025-03-26",
            capabilities: {},
            clientInfo: { name: "http-test", version: "1.0.0" },
          },
        }),
      });
      expect(initRes.status).toBe(200);
      const initText = await initRes.text();
      expect(initText).toContain("gigcraft-for-fiverr");

      const methodRes = await fetch(running.url, { method: "GET" });
      expect(methodRes.status).toBe(405);
    } finally {
      await running.close();
    }
  });
});

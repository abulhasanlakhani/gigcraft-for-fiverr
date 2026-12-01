import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  OFFICIAL_FIVERR_MCP_URL,
  runHarnessSetup,
} from "../src/setup/harness-setup.js";

const tempDirs: string[] = [];

async function makeTempDir(): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "gigcraft-setup-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  await Promise.all(
    tempDirs.splice(0).map((dir) => fs.rm(dir, { recursive: true, force: true })),
  );
});

describe("setup/harness-setup", () => {
  it("previews all 4 harnesses in --dry-run without creating any files", async () => {
    const homeDir = await makeTempDir();
    const workspaceDir = await makeTempDir();

    const result = await runHarnessSetup({
      harness: "all",
      scope: "global",
      dryRun: true,
      homeDir,
      workspaceDir,
      env: {},
    });

    expect(result.dryRun).toBe(true);
    expect(result.plans).toHaveLength(4);
    for (const plan of result.plans) {
      expect(plan.action).toBe("create");
      expect(plan.content).toContain(OFFICIAL_FIVERR_MCP_URL);
      expect(plan.content).toContain("gigcraft-for-fiverr");
      await expect(fs.access(plan.configPath)).rejects.toThrow();
    }
  });

  it("merges JSON and Codex TOML idempotently while preserving existing servers", async () => {
    const homeDir = await makeTempDir();
    const workspaceDir = await makeTempDir();

    // Seed pre-existing Antigravity config & Codex config
    const agyPath = path.join(homeDir, ".gemini", "config", "mcp_config.json");
    await fs.mkdir(path.dirname(agyPath), { recursive: true });
    await fs.writeFile(
      agyPath,
      JSON.stringify({ mcpServers: { existing: { url: "https://example.com/mcp" } } }, null, 2),
      "utf8",
    );

    const codexPath = path.join(homeDir, ".codex", "config.toml");
    await fs.mkdir(path.dirname(codexPath), { recursive: true });
    await fs.writeFile(codexPath, 'model = "o3"\n', "utf8");

    // First real write
    const first = await runHarnessSetup({
      harness: "all",
      scope: "global",
      dryRun: false,
      homeDir,
      workspaceDir,
      env: {},
    });
    expect(first.plans.find((p) => p.harness === "antigravity")?.action).toBe("update");
    expect(first.plans.find((p) => p.harness === "codex")?.action).toBe("update");

    const agyAfter = JSON.parse(await fs.readFile(agyPath, "utf8")) as {
      mcpServers: Record<string, unknown>;
    };
    expect(agyAfter.mcpServers.existing).toEqual({ url: "https://example.com/mcp" });
    expect(agyAfter.mcpServers.fiverr).toEqual({ url: OFFICIAL_FIVERR_MCP_URL });
    expect(agyAfter.mcpServers["gigcraft-for-fiverr"]).toBeDefined();

    const codexAfter = await fs.readFile(codexPath, "utf8");
    expect(codexAfter).toContain('model = "o3"');
    expect(codexAfter).toContain("[mcp_servers.fiverr]");
    expect(codexAfter).toContain('[mcp_servers."gigcraft-for-fiverr"]');

    // Second run must be completely idempotent ("unchanged")
    const second = await runHarnessSetup({
      harness: "all",
      scope: "global",
      dryRun: false,
      homeDir,
      workspaceDir,
      env: {},
    });
    for (const plan of second.plans) {
      expect(plan.action).toBe("unchanged");
    }
  });

  it("supports --with-skills in dry-run and installs all 3 bundled skills cleanly", async () => {
    const homeDir = await makeTempDir();
    const workspaceDir = await makeTempDir();

    const dry = await runHarnessSetup({
      harness: "all",
      scope: "global",
      dryRun: true,
      withSkills: true,
      homeDir,
      workspaceDir,
      env: {},
    });

    expect(dry.skillPlans).toHaveLength(2); // ~/.claude/skills + ~/.agents/skills
    for (const sp of dry.skillPlans) {
      expect(sp.action).toBe("install");
      expect(sp.skills).toEqual([
        "gigcraft-brief-builder",
        "gigcraft-seller-audit",
        "gigcraft-talent-sourcing",
      ]);
      await expect(fs.access(sp.targetDir)).rejects.toThrow();
    }

    const applied = await runHarnessSetup({
      harness: "all",
      scope: "global",
      dryRun: false,
      withSkills: true,
      homeDir,
      workspaceDir,
      env: {},
    });
    expect(applied.skillPlans).toHaveLength(2);
    for (const sp of applied.skillPlans) {
      await expect(
        fs.access(path.join(sp.targetDir, "gigcraft-talent-sourcing", "SKILL.md")),
      ).resolves.toBeUndefined();
      await expect(
        fs.access(
          path.join(
            sp.targetDir,
            "gigcraft-talent-sourcing",
            "references",
            "scoring-rubric.md",
          ),
        ),
      ).resolves.toBeUndefined();
    }
  });
});

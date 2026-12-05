import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SERVER_VERSION } from "../src/server/mcp-server.js";
import { OFFICIAL_FIVERR_MCP_URL } from "../src/setup/harness-setup.js";

const ROOT = path.resolve(import.meta.dirname, "..");

async function readJson<T = Record<string, unknown>>(relPath: string): Promise<T> {
  const raw = await fs.readFile(path.join(ROOT, relPath), "utf8");
  return JSON.parse(raw) as T;
}

describe("cross-harness manifests & Agent Skills validation", () => {
  it("validates Antigravity, Claude Code, Copilot, and MCP Registry manifests", async () => {
    const pluginJson = await readJson<{ name: string; version: string }>("plugin.json");
    expect(pluginJson.name).toBe("gigcraft-for-fiverr");

    const agyMcp = await readJson<{
      mcpServers: Record<string, { url?: string; command?: string }>;
    }>("mcp_config.json");
    expect(agyMcp.mcpServers.fiverr?.url).toBe(OFFICIAL_FIVERR_MCP_URL);
    expect(agyMcp.mcpServers["gigcraft-for-fiverr"]?.command).toBe("npx");

    const sharedMcp = await readJson<{
      mcpServers: Record<string, { type?: string; url?: string; command?: string }>;
    }>(".mcp.json");
    expect(sharedMcp.mcpServers.fiverr?.type).toBe("http");
    expect(sharedMcp.mcpServers.fiverr?.url).toBe(OFFICIAL_FIVERR_MCP_URL);
    expect(sharedMcp.mcpServers["gigcraft-for-fiverr"]?.type).toBe("stdio");

    const claudePlugin = await readJson<{
      name: string;
      version: string;
      skills: string;
      mcpServers: string;
    }>(".claude-plugin/plugin.json");
    expect(claudePlugin.name).toBe("gigcraft-for-fiverr");
    expect(claudePlugin.skills).toBe("./.agents/skills");
    expect(claudePlugin.mcpServers).toBe("./.mcp.json");

    const pkgJson = await readJson<{
      name: string;
      version: string;
      mcpName: string;
    }>("package.json");
    const serverJson = await readJson<{
      name: string;
      title: string;
      description: string;
      version: string;
      packages: Array<{ identifier: string; registryBaseUrl: string; version: string }>;
    }>("server.json");
    expect(pkgJson.mcpName).toBe(serverJson.name);
    expect(serverJson.title).toBeTruthy();
    expect(serverJson.description.length).toBeLessThanOrEqual(100);
    expect(serverJson.version).toBe(pkgJson.version);
    expect(serverJson.packages[0]?.identifier).toBe(pkgJson.name);
    expect(serverJson.packages[0]?.version).toBe(pkgJson.version);
    expect(serverJson.packages[0]?.registryBaseUrl).toBe("https://registry.npmjs.org");

    // Keep all plugin manifests, runtime MCP SERVER_VERSION, and site brand tag synchronized
    expect(pluginJson.version).toBe(pkgJson.version);
    expect(claudePlugin.version).toBe(pkgJson.version);
    expect(SERVER_VERSION).toBe(pkgJson.version);
    const siteHtml = await fs.readFile(path.join(ROOT, "site", "index.html"), "utf8");
    expect(siteHtml).toContain(`<span class="brand-tag">v${pkgJson.version} · MIT</span>`);

    const rules = await fs.readFile(path.join(ROOT, "rules", "AGENTS.md"), "utf8");
    expect(rules).toContain("https://mcp.fiverr.com/mcp");
  });

  it("validates all 3 SKILL.md files have valid frontmatter and referenced docs", async () => {
    const expectedSkills = [
      {
        dir: "gigcraft-talent-sourcing",
        refs: ["references/fiverr-mcp-reference.md", "references/scoring-rubric.md"],
      },
      {
        dir: "gigcraft-seller-audit",
        refs: ["references/audit-methodology.md"],
      },
      {
        dir: "gigcraft-brief-builder",
        refs: ["references/brief-template.md"],
      },
    ];

    for (const skill of expectedSkills) {
      const skillDir = path.join(ROOT, ".agents", "skills", skill.dir);
      const raw = await fs.readFile(path.join(skillDir, "SKILL.md"), "utf8");
      const fmMatch = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw);
      expect(fmMatch, `Missing YAML frontmatter in ${skill.dir}/SKILL.md`).not.toBeNull();
      const fm = fmMatch![1]!;
      expect(fm).toContain(`name: ${skill.dir}`);
      expect(fm).toMatch(/description:/);

      for (const ref of skill.refs) {
        await expect(fs.access(path.join(skillDir, ref))).resolves.toBeUndefined();
      }
    }
  });

  it("validates open-source repository governance and security files", async () => {
    const requiredFiles = [
      ".github/CODEOWNERS",
      ".github/dependabot.yml",
      ".github/PULL_REQUEST_TEMPLATE.md",
      ".github/ISSUE_TEMPLATE/config.yml",
      ".github/ISSUE_TEMPLATE/bug_report.yml",
      ".github/ISSUE_TEMPLATE/feature_request.yml",
      ".github/workflows/ci.yml",
      ".github/workflows/codeql.yml",
      ".github/workflows/pages.yml",
      ".github/workflows/publish-mcp-registry.yml",
      ".github/workflows/release.yml",
      "AGENTS.md",
      "CONTRIBUTING.md",
      "SECURITY.md",
      "SUPPORT.md",
      "CODE_OF_CONDUCT.md",
      "CHANGELOG.md",
      "ROADMAP.md",
      "docs/examples.md",
      "biome.json",
      "smithery.yaml",
      "glama.json",
      "Dockerfile",
      ".dockerignore",
      ".nvmrc",
      ".gitattributes",
      ".editorconfig",
    ];
    for (const rel of requiredFiles) {
      await expect(fs.access(path.join(ROOT, rel))).resolves.toBeUndefined();
    }
    const codeowners = await fs.readFile(path.join(ROOT, ".github/CODEOWNERS"), "utf8");
    expect(codeowners).toContain("@abulhasanlakhani");
  });
});

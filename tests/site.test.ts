import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runHarnessSetup } from "../src/setup/harness-setup.js";

const ROOT = path.resolve(import.meta.dirname, "..");

describe("GitHub Pages static site & Interactive Builder (Issues #16 & #17)", () => {
  it("ships required static assets, Pages workflow, and keeps npm/Docker lean", async () => {
    const requiredSiteFiles = [
      "site/index.html",
      "site/styles.css",
      "site/app.js",
      "site/favicon.svg",
      "site/.nojekyll",
      ".github/workflows/pages.yml",
    ];

    for (const rel of requiredSiteFiles) {
      await expect(fs.access(path.join(ROOT, rel))).resolves.toBeUndefined();
    }

    const pkgRaw = await fs.readFile(path.join(ROOT, "package.json"), "utf8");
    const pkg = JSON.parse(pkgRaw) as { files: string[]; homepage: string };
    expect(pkg.files).not.toContain("site");
    expect(pkg.homepage).toBe("https://abulhasanlakhani.github.io/gigcraft-for-fiverr/");

    const dockerignore = await fs.readFile(path.join(ROOT, ".dockerignore"), "utf8");
    expect(dockerignore.split(/\r?\n/)).toContain("site");
  });

  it("enforces strict CSP, non-affiliation disclaimer, Buyer/Seller tracks, and valid copy targets", async () => {
    const html = await fs.readFile(path.join(ROOT, "site", "index.html"), "utf8");

    // Strict CSP: self-only assets, no inline scripts/styles, no external origins
    expect(html).toContain('http-equiv="Content-Security-Policy"');
    expect(html).toContain("default-src 'none'");
    expect(html).not.toContain("unsafe-inline");
    expect(html).not.toMatch(/<(?:script|link)[^>]+https?:\/\//i);
    expect(html).not.toMatch(/googletagmanager|google-analytics|gtag\(/i);

    // Mandatory Fiverr ToS & non-affiliation notice
    expect(html).toContain(
      "not affiliated with, endorsed by, or sponsored by Fiverr International Ltd.",
    );
    expect(html).toContain("https://mcp.fiverr.com/mcp");

    // Dedicated Buyer & Seller sections + all 3 skills + all 6 companion tools
    expect(html).toContain('id="buyer-track"');
    expect(html).toContain('id="seller-track"');

    for (const skill of [
      "gigcraft-talent-sourcing",
      "gigcraft-seller-audit",
      "gigcraft-brief-builder",
    ]) {
      expect(html).toContain(skill);
    }

    for (const tool of [
      "score_candidates",
      "manage_shortlist",
      "analyze_pricing_benchmarks",
      "record_audit_snapshot",
      "diff_audit_snapshots",
      "export_report",
    ]) {
      expect(html).toContain(tool);
    }

    // Every copy button target must match an element id in the document
    const targets = [...html.matchAll(/data-copy-target="([^"]+)"/g)].map((m) => m[1]!);
    expect(targets.length).toBeGreaterThanOrEqual(5);
    for (const targetId of targets) {
      expect(html).toContain(`id="${targetId}"`);
    }
  });

  it("provides a 100% browser-local Interactive Setup & Prompt Builder matching harness-setup.ts", async () => {
    const html = await fs.readFile(path.join(ROOT, "site", "index.html"), "utf8");
    const appJs = await fs.readFile(path.join(ROOT, "site", "app.js"), "utf8");

    // Accessibility & interactive groups in HTML
    expect(html).toContain('id="setup-builder"');
    expect(html).toContain('aria-live="polite"');
    for (const group of ["role", "scope", "client", "preset"]) {
      expect(html).toContain(`data-builder-group="${group}"`);
    }
    for (const client of [
      "claude",
      "antigravity",
      "copilot",
      "codex",
      "claude-desktop",
      "cursor",
    ]) {
      expect(html).toContain(`data-builder-value="${client}"`);
      expect(appJs).toContain(`${client}`);
    }

    // Security: zero innerHTML sinks, zero outbound network calls in client-side builder JS
    expect(appJs).not.toContain("innerHTML");
    expect(appJs).not.toContain("outerHTML");
    expect(appJs).not.toMatch(/\bfetch\s*\(|XMLHttpRequest/);
    expect(appJs).toContain("ArrowRight");
    expect(appJs).toContain("ArrowLeft");

    // Verify generated config parity against src/setup/harness-setup.ts in an isolated temp dir
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "gigcraft-site-parity-"));
    try {
      const setupRes = await runHarnessSetup({
        harness: "all",
        scope: "workspace",
        dryRun: true,
        workspaceDir: tmpDir,
      });

      const claudePlan = setupRes.plans.find((p) => p.harness === "claude");
      const agyPlan = setupRes.plans.find((p) => p.harness === "antigravity");
      const codexPlan = setupRes.plans.find((p) => p.harness === "codex");

      expect(claudePlan).toBeDefined();
      expect(agyPlan).toBeDefined();
      expect(codexPlan).toBeDefined();

      // Default static HTML fallback matches Claude Code JSON config
      expect(html).toContain(claudePlan!.content.trim());

      // Codex TOML markers & stanzas match harness-setup.ts
      for (const line of codexPlan!.content.trim().split("\n")) {
        if (line.trim()) {
          expect(appJs).toContain(line.trim());
        }
      }

      // Antigravity omits "type": "http" / "type": "stdio", matching harness-setup.ts
      const parsedAgy = JSON.parse(agyPlan!.content) as {
        mcpServers: { fiverr: Record<string, unknown> };
      };
      expect(parsedAgy.mcpServers.fiverr).toEqual({ url: "https://mcp.fiverr.com/mcp" });
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});

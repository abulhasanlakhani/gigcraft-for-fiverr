import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "..");

describe("GitHub Pages static site (Issue #16)", () => {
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
    expect(targets.length).toBeGreaterThanOrEqual(4);
    for (const targetId of targets) {
      expect(html).toContain(`id="${targetId}"`);
    }
  });
});

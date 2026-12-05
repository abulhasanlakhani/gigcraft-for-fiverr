import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runHarnessSetup } from "../src/setup/harness-setup.js";

const ROOT = path.resolve(import.meta.dirname, "..");

function parseVttTimeMs(ts: string): number {
  const m = /^(\d{2}):(\d{2}):(\d{2})\.(\d{3})$/.exec(ts.trim());
  if (!m) throw new Error(`Invalid WebVTT timestamp: ${ts}`);
  return Number(m[1]) * 3_600_000 + Number(m[2]) * 60_000 + Number(m[3]) * 1000 + Number(m[4]);
}

describe("GitHub Pages static site, Interactive Builder & Explainer Videos (Issues #16, #17 & #42)", () => {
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
    expect(pkg.files).not.toContain("video");
    expect(pkg.homepage).toBe("https://abulhasanlakhani.github.io/gigcraft-for-fiverr/");

    const dockerignore = (await fs.readFile(path.join(ROOT, ".dockerignore"), "utf8")).split(
      /\r?\n/,
    );
    expect(dockerignore).toContain("site");
    expect(dockerignore).toContain("video");

    const gitignore = await fs.readFile(path.join(ROOT, ".gitignore"), "utf8");
    expect(gitignore).toContain("video/node_modules/");
    expect(gitignore).toContain("video/out/");
    expect(gitignore).toContain("site/media/*.mp4");
    expect(gitignore).toContain("site/media/*.webm");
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

  it("embeds self-hosted 1080p 60fps videos with WebVTT captions, -16 LUFS manifest, and release tag guards", async () => {
    const html = await fs.readFile(path.join(ROOT, "site", "index.html"), "utf8");

    // Self-hosted media CSP with zero YouTube/Vimeo embeds
    expect(html).toContain("media-src 'self'");
    expect(html).not.toMatch(/youtube\.com|youtu\.be|vimeo\.com|<iframe/i);

    const slugs = ["hero-explainer", "buyer-deep-dive", "seller-deep-dive"] as const;
    for (const slug of slugs) {
      expect(html).toContain(`./media/${slug}.webm`);
      expect(html).toContain(`./media/${slug}.mp4`);
      expect(html).toContain(`./media/${slug}-poster.webp`);
      expect(html).toContain(`./media/${slug}.vtt`);

      // MP4 (+faststart, universal D3D11/VideoToolbox hardware decode) must precede WebM
      // because HTML5 <video> does not fall back across <source> elements on MEDIA_ERR_DECODE.
      const mp4Idx = html.indexOf(`./media/${slug}.mp4`);
      const webmIdx = html.indexOf(`./media/${slug}.webm`);
      expect(mp4Idx).toBeGreaterThan(0);
      expect(mp4Idx).toBeLessThan(webmIdx);

      const vttPath = path.join(ROOT, "site", "media", `${slug}.vtt`);
      const vttRaw = await fs.readFile(vttPath, "utf8");
      expect(vttRaw.startsWith("WEBVTT\n")).toBe(true);

      const cueTimings = [
        ...vttRaw.matchAll(/(\d{2}:\d{2}:\d{2}\.\d{3})\s+-->\s+(\d{2}:\d{2}:\d{2}\.\d{3})/g),
      ];
      expect(cueTimings.length).toBeGreaterThanOrEqual(6);

      let prevEnd = 0;
      for (const cue of cueTimings) {
        const start = parseVttTimeMs(cue[1]!);
        const end = parseVttTimeMs(cue[2]!);
        expect(end).toBeGreaterThan(start);
        expect(start).toBeGreaterThanOrEqual(prevEnd);
        prevEnd = end;
      }
    }

    // Verify Buyer & Seller deep-dives are embedded inside their respective track cards
    const buyerSection = html.slice(
      html.indexOf('id="buyer-track"'),
      html.indexOf('id="seller-track"'),
    );
    const sellerSection = html.slice(
      html.indexOf('id="seller-track"'),
      html.indexOf('id="architecture"'),
    );
    expect(buyerSection).toContain("./media/buyer-deep-dive.mp4");
    expect(sellerSection).toContain("./media/seller-deep-dive.mp4");

    // Verify media manifest SHA-256 integrity, 1080p 60fps geometry, and -16 LUFS loudness
    const manifestRaw = await fs.readFile(
      path.join(ROOT, "site", "media", "manifest.json"),
      "utf8",
    );
    const manifest = JSON.parse(manifestRaw) as {
      releaseTag: string;
      targetLoudnessLufs: number;
      videos: Array<{
        slug: string;
        width: number;
        height: number;
        fps: number;
        integratedLoudnessLufs: number;
        assets: Record<
          "mp4" | "webm" | "poster" | "captions",
          { filename: string; sha256: string; bytes: number }
        >;
      }>;
    };

    expect(manifest.releaseTag).toBe("site-media-v1");
    expect(manifest.releaseTag).not.toMatch(/^v\d+\.\d+\.\d+/);
    expect(manifest.targetLoudnessLufs).toBe(-16);
    expect(manifest.videos).toHaveLength(3);

    for (const vid of manifest.videos) {
      expect(vid.width).toBe(1920);
      expect(vid.height).toBe(1080);
      expect(vid.fps).toBe(60);
      expect(Math.abs(vid.integratedLoudnessLufs - -16)).toBeLessThanOrEqual(0.8);

      for (const asset of Object.values(vid.assets)) {
        expect(asset.sha256).toMatch(/^[a-f0-9]{64}$/);
        expect(asset.bytes).toBeGreaterThan(100);
      }

      // Committed .vtt file must match manifest SHA-256
      const diskVtt = await fs.readFile(
        path.join(ROOT, "site", "media", vid.assets.captions.filename),
      );
      const actualVttSha = crypto.createHash("sha256").update(diskVtt).digest("hex");
      expect(actualVttSha).toBe(vid.assets.captions.sha256);
    }

    // Verify workflow guards against non-package media release tags
    const pagesYml = await fs.readFile(path.join(ROOT, ".github/workflows/pages.yml"), "utf8");
    const releaseYml = await fs.readFile(path.join(ROOT, ".github/workflows/release.yml"), "utf8");
    const registryYml = await fs.readFile(
      path.join(ROOT, ".github/workflows/publish-mcp-registry.yml"),
      "utf8",
    );

    expect(pagesYml).toContain("gh release download");
    expect(pagesYml).toContain("manifest.json");
    expect(releaseYml).toContain("!startsWith(github.ref_name, 'site-media-')");
    expect(registryYml).toContain("!startsWith(github.ref_name, 'site-media-')");

    // Verify video mastering pipeline enforces BT.709 limited-range (tv) yuv420p + WebM cues_to_front
    // so Windows D3D11 hardware decoders never hit D3DStatus::6 on full-range BT470BG bitstreams.
    const renderScript = await fs.readFile(
      path.join(ROOT, "video/scripts/render-and-master.ts"),
      "utf8",
    );
    expect(renderScript).toContain("out_color_matrix=bt709:out_range=tv");
    expect(renderScript).toContain("-color_range");
    expect(renderScript).toContain("-cues_to_front");
  });
});

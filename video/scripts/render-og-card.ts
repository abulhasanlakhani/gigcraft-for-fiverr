import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { resolveFfmpegBin } from "./ffmpeg-paths.js";

const VIDEO_ROOT = path.resolve(import.meta.dirname, "..");
const REPO_ROOT = path.resolve(VIDEO_ROOT, "..");
const OUTPUT_PNG = path.join(REPO_ROOT, "site", "og-card.png");

async function main(): Promise<void> {
  const ffmpegBin = resolveFfmpegBin();
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "gigcraft-og-card-"));
  const rawPng = path.join(tmpDir, "og-card-raw.png");
  const palettePng = path.join(tmpDir, "palette.png");

  try {
    const serveUrl = await bundle({
      entryPoint: path.join(VIDEO_ROOT, "src", "index.ts"),
    });

    const composition = await selectComposition({
      serveUrl,
      id: "OgCard",
    });

    await renderStill({
      composition,
      serveUrl,
      output: rawPng,
      imageFormat: "png",
    });

    // Quantize to high-fidelity 128-color indexed PNG (< 80 KB) for instant social unfurls
    execFileSync(
      ffmpegBin,
      ["-y", "-i", rawPng, "-vf", "palettegen=max_colors=128:stats_mode=single", palettePng],
      { stdio: "ignore" },
    );

    execFileSync(
      ffmpegBin,
      [
        "-y",
        "-i",
        rawPng,
        "-i",
        palettePng,
        "-lavfi",
        "paletteuse=dither=floyd_steinberg",
        "-compression_level",
        "9",
        OUTPUT_PNG,
      ],
      { stdio: "ignore" },
    );

    const stat = await fs.stat(OUTPUT_PNG);
    console.log(
      `Rendered site/og-card.png (1200x630, ${(stat.size / 1024).toFixed(1)} KB)`,
    );
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

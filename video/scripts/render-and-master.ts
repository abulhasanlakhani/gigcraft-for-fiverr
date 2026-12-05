import { execFileSync, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import timings from "../src/generated/timings.json";
import { resolveFfmpegBin } from "./ffmpeg-paths.js";

const VIDEO_ROOT = path.resolve(import.meta.dirname, "..");
const REPO_ROOT = path.resolve(VIDEO_ROOT, "..");
const AUDIO_DIR = path.join(VIDEO_ROOT, "src", "generated", "audio");
const OUT_DIR = path.join(VIDEO_ROOT, "out");
const SITE_MEDIA_DIR = path.join(REPO_ROOT, "site", "media");
const RELEASE_TAG = "site-media-v1";

interface LoudnormStats {
  input_i: string;
  input_tp: string;
  input_lra: string;
  input_thresh: string;
  output_i: string;
  output_tp: string;
  target_offset: string;
}

function parseLoudnormJson(stderrText: string): LoudnormStats {
  const matches = [...stderrText.matchAll(/\{[\s\S]*?"input_i"[\s\S]*?\}/g)];
  const last = matches[matches.length - 1];
  if (!last) {
    throw new Error(`Failed to parse ffmpeg loudnorm JSON output:\n${stderrText.slice(-800)}`);
  }
  return JSON.parse(last[0]) as LoudnormStats;
}

async function sha256File(filePath: string): Promise<{ sha256: string; bytes: number }> {
  const buf = await fs.readFile(filePath);
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  return { sha256, bytes: buf.byteLength };
}

function masterAudioToMinus16Lufs(
  ffmpegBin: string,
  slugDir: string,
  outWavPath: string,
): { measuredLufs: number; truePeakDb: number } {
  const voicePath = path.join(slugDir, "voiceover.wav");
  const ambientPath = path.join(slugDir, "ambient.wav");
  const sfxPath = path.join(slugDir, "sfx.wav");
  const preMasterPath = path.join(slugDir, "pre_master.wav");

  // 1. Mix neural voiceover + sidechain-ducked ambient pad + UI SFX
  execFileSync(
    ffmpegBin,
    [
      "-y",
      "-i",
      voicePath,
      "-i",
      ambientPath,
      "-i",
      sfxPath,
      "-filter_complex",
      "[0:a]highpass=f=80,asplit=2[vo][sc];[1:a]volume=0.82[amb];[amb][sc]sidechaincompress=threshold=0.025:ratio=6:attack=25:release=380[ducked];[2:a]volume=0.95[fx];[vo][ducked][fx]amix=inputs=3:normalize=0[mixed]",
      "-map",
      "[mixed]",
      "-ar",
      "48000",
      "-ac",
      "2",
      "-c:a",
      "pcm_s16le",
      preMasterPath,
    ],
    { stdio: "ignore" },
  );

  // 2. Two-pass EBU R128 loudness normalization to -16.0 LUFS
  const pass1 = spawnSync(
    ffmpegBin,
    [
      "-hide_banner",
      "-i",
      preMasterPath,
      "-af",
      "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8" },
  );
  if (pass1.status !== 0) {
    throw new Error(`ffmpeg loudnorm pass 1 failed: ${pass1.stderr}`);
  }
  const p1 = parseLoudnormJson(pass1.stderr);

  const linearFilter = [
    "loudnorm=I=-16:TP=-1.5:LRA=11",
    `measured_I=${p1.input_i}`,
    `measured_TP=${p1.input_tp}`,
    `measured_LRA=${p1.input_lra}`,
    `measured_thresh=${p1.input_thresh}`,
    `offset=${p1.target_offset}`,
    "linear=true:print_format=json",
  ].join(":");

  const pass2 = spawnSync(
    ffmpegBin,
    [
      "-y",
      "-hide_banner",
      "-i",
      preMasterPath,
      "-af",
      linearFilter,
      "-ar",
      "48000",
      "-ac",
      "2",
      "-c:a",
      "pcm_s16le",
      outWavPath,
    ],
    { encoding: "utf8" },
  );
  if (pass2.status !== 0) {
    throw new Error(`ffmpeg loudnorm pass 2 failed: ${pass2.stderr}`);
  }
  const p2 = parseLoudnormJson(pass2.stderr);

  // Verify final mastered WAV loudness
  const verify = spawnSync(
    ffmpegBin,
    [
      "-hide_banner",
      "-i",
      outWavPath,
      "-af",
      "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8" },
  );
  const verified = parseLoudnormJson(verify.stderr);
  return {
    measuredLufs: Number.parseFloat(verified.input_i || p2.output_i),
    truePeakDb: Number.parseFloat(verified.input_tp || p2.output_tp),
  };
}

interface RenderJob {
  slug: "hero-explainer" | "buyer-deep-dive" | "seller-deep-dive";
  compositionId: "HeroExplainer" | "BuyerDeepDive" | "SellerDeepDive";
  posterFrame: number;
}

async function main(): Promise<void> {
  const ffmpegBin = resolveFfmpegBin();
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(SITE_MEDIA_DIR, { recursive: true });

  const jobs: RenderJob[] = [
    {
      slug: "hero-explainer",
      compositionId: "HeroExplainer",
      posterFrame: timings["hero-explainer"].scenes[1]!.startFrame + 90,
    },
    {
      slug: "buyer-deep-dive",
      compositionId: "BuyerDeepDive",
      posterFrame: timings["buyer-deep-dive"].scenes[0]!.startFrame + 95,
    },
    {
      slug: "seller-deep-dive",
      compositionId: "SellerDeepDive",
      posterFrame: timings["seller-deep-dive"].scenes[1]!.startFrame + 95,
    },
  ];

  console.log("Bundling Remotion compositions...");
  const serveUrl = await bundle({
    entryPoint: path.join(VIDEO_ROOT, "src", "index.ts"),
  });

  const concurrency = Math.max(2, Math.min(6, Math.floor(os.cpus().length * 0.75)));
  const manifestEntries: Array<{
    slug: string;
    compositionId: string;
    width: number;
    height: number;
    fps: number;
    durationSeconds: number;
    integratedLoudnessLufs: number;
    truePeakDb: number;
    assets: Record<
      "mp4" | "webm" | "poster" | "captions",
      { filename: string; sha256: string; bytes: number }
    >;
  }> = [];

  for (const job of jobs) {
    console.log(`\n=== Rendering ${job.compositionId} (${job.slug}) @ 1920x1080 60fps ===`);
    const composition = await selectComposition({
      serveUrl,
      id: job.compositionId,
    });

    const slugAudioDir = path.join(AUDIO_DIR, job.slug);
    const masteredWav = path.join(slugAudioDir, "mastered.wav");
    console.log("  [1/4] Mastering neural voiceover + ducked ambient + SFX to -16 LUFS...");
    const { measuredLufs, truePeakDb } = masterAudioToMinus16Lufs(
      ffmpegBin,
      slugAudioDir,
      masteredWav,
    );
    console.log(`        Measured integrated loudness: ${measuredLufs.toFixed(2)} LUFS (TP ${truePeakDb.toFixed(2)} dBTP)`);

    const tmpPosterPng = path.join(OUT_DIR, `${job.slug}-poster.raw.png`);
    const posterWebp = path.join(OUT_DIR, `${job.slug}-poster.webp`);
    console.log(`  [2/4] Rendering crisp poster frame (#${job.posterFrame})...`);
    await renderStill({
      composition,
      serveUrl,
      output: tmpPosterPng,
      frame: job.posterFrame,
      imageFormat: "png",
    });
    execFileSync(
      ffmpegBin,
      ["-y", "-i", tmpPosterPng, "-c:v", "libwebp", "-quality", "90", posterWebp],
      { stdio: "ignore" },
    );
    await fs.rm(tmpPosterPng, { force: true });

    const silentMp4 = path.join(OUT_DIR, `${job.slug}.silent.mp4`);
    console.log(`  [3/4] Rendering 1080p 60fps silent master (${composition.durationInFrames} frames, concurrency=${concurrency})...`);
    await renderMedia({
      composition,
      serveUrl,
      codec: "h264",
      outputLocation: silentMp4,
      pixelFormat: "yuv420p",
      crf: 18,
      muted: true,
      concurrency,
    });

    const finalMp4 = path.join(OUT_DIR, `${job.slug}.mp4`);
    const finalWebm = path.join(OUT_DIR, `${job.slug}.webm`);
    console.log("  [4/4] Encoding BT.709 TV-range fast-start H.264/AAC .mp4 and VP9/Opus .webm...");
    execFileSync(
      ffmpegBin,
      [
        "-y",
        "-i",
        silentMp4,
        "-i",
        masteredWav,
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-vf",
        "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
        "-c:v",
        "libx264",
        "-profile:v",
        "high",
        "-level:v",
        "4.2",
        "-preset",
        "medium",
        "-crf",
        "20",
        "-pix_fmt",
        "yuv420p",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-color_range",
        "tv",
        "-r",
        "60",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        "-shortest",
        finalMp4,
      ],
      { stdio: "ignore" },
    );

    execFileSync(
      ffmpegBin,
      [
        "-y",
        "-i",
        silentMp4,
        "-i",
        masteredWav,
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-vf",
        "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
        "-c:v",
        "libvpx-vp9",
        "-profile:v",
        "0",
        "-b:v",
        "0",
        "-crf",
        "30",
        "-row-mt",
        "1",
        "-deadline",
        "good",
        "-cpu-used",
        "3",
        "-pix_fmt",
        "yuv420p",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-color_range",
        "tv",
        "-reserve_index_space",
        "50k",
        "-cues_to_front",
        "1",
        "-r",
        "60",
        "-c:a",
        "libopus",
        "-b:a",
        "160k",
        "-shortest",
        finalWebm,
      ],
      { stdio: "ignore" },
    );

    await fs.rm(silentMp4, { force: true });

    const vttSitePath = path.join(SITE_MEDIA_DIR, `${job.slug}.vtt`);
    const vttOutCopy = path.join(OUT_DIR, `${job.slug}.vtt`);
    await fs.copyFile(vttSitePath, vttOutCopy);

    const [mp4Hash, webmHash, posterHash, vttHash] = await Promise.all([
      sha256File(finalMp4),
      sha256File(finalWebm),
      sha256File(posterWebp),
      sha256File(vttSitePath),
    ]);

    manifestEntries.push({
      slug: job.slug,
      compositionId: job.compositionId,
      width: composition.width,
      height: composition.height,
      fps: composition.fps,
      durationSeconds: Number((composition.durationInFrames / composition.fps).toFixed(2)),
      integratedLoudnessLufs: Number(measuredLufs.toFixed(2)),
      truePeakDb: Number(truePeakDb.toFixed(2)),
      assets: {
        mp4: { filename: `${job.slug}.mp4`, ...mp4Hash },
        webm: { filename: `${job.slug}.webm`, ...webmHash },
        poster: { filename: `${job.slug}-poster.webp`, ...posterHash },
        captions: { filename: `${job.slug}.vtt`, ...vttHash },
      },
    });

    console.log(
      `  Done ${job.slug}: MP4 ${(mp4Hash.bytes / 1024 / 1024).toFixed(2)} MB | WebM ${(webmHash.bytes / 1024 / 1024).toFixed(2)} MB | Poster ${(posterHash.bytes / 1024).toFixed(1)} KB`,
    );
  }

  const mediaManifest = {
    releaseTag: RELEASE_TAG,
    targetLoudnessLufs: -16,
    videos: manifestEntries,
  };

  const manifestPath = path.join(SITE_MEDIA_DIR, "manifest.json");
  await fs.writeFile(manifestPath, `${JSON.stringify(mediaManifest, null, 2)}\n`, "utf8");
  console.log(`\nWrote SHA-256 media asset manifest -> ${manifestPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

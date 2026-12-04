import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { resolveFfmpegBin } from "./ffmpeg-paths.js";

const VIDEO_ROOT = path.resolve(import.meta.dirname, "..");
const REPO_ROOT = path.resolve(VIDEO_ROOT, "..");
const AUDIO_OUT_DIR = path.join(VIDEO_ROOT, "src", "generated", "audio");
const SITE_MEDIA_DIR = path.join(REPO_ROOT, "site", "media");
const TIMINGS_PATH = path.join(VIDEO_ROOT, "src", "generated", "timings.json");

const FPS = 60;
const SAMPLE_RATE = 48_000;
const VOICE_NAME = "en-US-AndrewNeural";

interface SceneScript {
  id: string;
  spokenText: string;
  leadInMs: number;
  tailOutMs: number;
  sfxEvents: Array<{
    offsetSec: number;
    kind: "whoosh" | "tick_burst" | "chime" | "shield";
  }>;
}

interface VideoScriptSpec {
  slug: "hero-explainer" | "buyer-deep-dive" | "seller-deep-dive";
  compositionId: "HeroExplainer" | "BuyerDeepDive" | "SellerDeepDive";
  title: string;
  scenes: SceneScript[];
}

const VIDEO_SPECS: VideoScriptSpec[] = [
  {
    slug: "hero-explainer",
    compositionId: "HeroExplainer",
    title: "GigCraft for Fiverr — Hero Explainer",
    scenes: [
      {
        id: "problem",
        spokenText:
          "Hiring on Fiverr through AI chat, or wondering if AI assistants even surface your gigs, usually feels like guesswork. Raw search replies lack deterministic math, red-flag checks, or persistent memory.",
        leadInMs: 420,
        tailOutMs: 620,
        sfxEvents: [
          { offsetSec: 0.08, kind: "whoosh" },
          { offsetSec: 2.2, kind: "tick_burst" },
          { offsetSec: 7.4, kind: "shield" },
        ],
      },
      {
        id: "architecture",
        spokenText:
          "GigCraft for Fiverr solves both with an open-source two-server companion architecture. Your AI client queries Fiverr's official remote MCP directly, while GigCraft runs locally over stdio to sanitize untrusted text, compute exact scores, and store data privately.",
        leadInMs: 360,
        tailOutMs: 620,
        sfxEvents: [
          { offsetSec: 0.05, kind: "whoosh" },
          { offsetSec: 3.1, kind: "tick_burst" },
          { offsetSec: 8.8, kind: "shield" },
          { offsetSec: 12.6, kind: "chime" },
        ],
      },
      {
        id: "highlights",
        spokenText:
          "Buyers rank vetted talent from zero to one hundred, catch budget or delivery red flags, and export clean shortlists. Sellers probe top-five AI search results, benchmark tier pricing quartiles, and diff rank gains over time.",
        leadInMs: 360,
        tailOutMs: 620,
        sfxEvents: [
          { offsetSec: 0.05, kind: "whoosh" },
          { offsetSec: 2.4, kind: "tick_burst" },
          { offsetSec: 8.6, kind: "tick_burst" },
          { offsetSec: 13.0, kind: "chime" },
        ],
      },
      {
        id: "setup",
        spokenText:
          "Setup takes one command with Node twenty, with zero API keys or login required. Choose Claude, Copilot, Antigravity, Codex, or Cursor in the interactive builder below and start in seconds.",
        leadInMs: 360,
        tailOutMs: 1050,
        sfxEvents: [
          { offsetSec: 0.05, kind: "whoosh" },
          { offsetSec: 2.6, kind: "tick_burst" },
          { offsetSec: 7.8, kind: "chime" },
        ],
      },
    ],
  },
  {
    slug: "buyer-deep-dive",
    compositionId: "BuyerDeepDive",
    title: "GigCraft Buyer Track — Deterministic Scoring & Shortlists",
    scenes: [
      {
        id: "buyer-score",
        spokenText:
          "Ask your AI assistant for vetted Next.js and Stripe developers under six hundred dollars within seven days. GigCraft's score candidates tool ranks sellers zero to one hundred across six transparent weights.",
        leadInMs: 360,
        tailOutMs: 520,
        sfxEvents: [
          { offsetSec: 0.06, kind: "whoosh" },
          { offsetSec: 2.5, kind: "tick_burst" },
          { offsetSec: 7.2, kind: "chime" },
        ],
      },
      {
        id: "buyer-flags",
        spokenText:
          "Over-budget or slow-delivery quotes get flagged automatically, while untrusted marketplace text is sanitized so prompt-injection attempts never sway numeric scores.",
        leadInMs: 320,
        tailOutMs: 520,
        sfxEvents: [
          { offsetSec: 0.05, kind: "whoosh" },
          { offsetSec: 1.9, kind: "shield" },
          { offsetSec: 5.8, kind: "chime" },
        ],
      },
      {
        id: "buyer-export",
        spokenText:
          "Save top picks like alex nextJS to a persistent local shortlist, track contacted status, and export formula-safe Markdown or CSV tables ready for your team.",
        leadInMs: 320,
        tailOutMs: 920,
        sfxEvents: [
          { offsetSec: 0.05, kind: "whoosh" },
          { offsetSec: 2.2, kind: "tick_burst" },
          { offsetSec: 6.4, kind: "chime" },
        ],
      },
    ],
  },
  {
    slug: "seller-deep-dive",
    compositionId: "SellerDeepDive",
    title: "GigCraft Seller Track — AI Visibility, Quartiles & Snapshot Diffs",
    scenes: [
      {
        id: "seller-probe",
        spokenText:
          "Fiverr's AI search returns at most five sellers per buyer prompt. GigCraft probes real buyer queries in reverse so nordic SaaS sees exact top-five AI visibility immediately.",
        leadInMs: 360,
        tailOutMs: 520,
        sfxEvents: [
          { offsetSec: 0.06, kind: "whoosh" },
          { offsetSec: 2.3, kind: "tick_burst" },
          { offsetSec: 6.8, kind: "chime" },
        ],
      },
      {
        id: "seller-quartiles",
        spokenText:
          "Next, analyze pricing benchmarks computes twenty-fifth, median, seventy-fifth, and ninetieth percentile bars across Basic, Standard, and Premium tiers so you anchor packages with data.",
        leadInMs: 320,
        tailOutMs: 520,
        sfxEvents: [
          { offsetSec: 0.05, kind: "whoosh" },
          { offsetSec: 2.4, kind: "tick_burst" },
          { offsetSec: 7.4, kind: "chime" },
        ],
      },
      {
        id: "seller-diff",
        spokenText:
          "After refining your gig on Fiverr, diff audit snapshots verifies measurable progress, tracking rank climbs from number four to number two alongside review growth.",
        leadInMs: 320,
        tailOutMs: 920,
        sfxEvents: [
          { offsetSec: 0.05, kind: "whoosh" },
          { offsetSec: 2.1, kind: "tick_burst" },
          { offsetSec: 6.2, kind: "chime" },
        ],
      },
    ],
  },
];

interface EdgeMetadataEntry {
  Type: string;
  Data?: {
    Offset?: number;
    Duration?: number;
    text?: {
      Text?: string;
    };
  };
}

interface WordToken {
  text: string;
  startMs: number;
  endMs: number;
}

export interface SceneTiming {
  id: string;
  startFrame: number;
  durationInFrames: number;
  startMs: number;
  durationMs: number;
  voiceOffsetMs: number;
  voiceDurationMs: number;
}

export interface VideoTimingManifest {
  slug: string;
  compositionId: string;
  fps: number;
  durationInFrames: number;
  durationMs: number;
  scenes: SceneTiming[];
}

function polishCaptionPhrase(raw: string): string {
  return raw
    .replace(/\bscore candidates\b/gi, "score_candidates")
    .replace(/\banalyze pricing benchmarks\b/gi, "analyze_pricing_benchmarks")
    .replace(/\bdiff audit snapshots\b/gi, "diff_audit_snapshots")
    .replace(/\balex nextJS\b/gi, "@alex_nextjs")
    .replace(/\bnordic SaaS\b/gi, "@nordic_saas")
    .replace(/\bstdio\b/gi, "stdio")
    .replace(/\bNode twenty\b/gi, "Node.js 20+")
    .replace(/\bsix hundred dollars\b/gi, "$600")
    .replace(/\bseven days\b/gi, "7 days")
    .replace(/\bzero to one hundred\b/gi, "0–100")
    .replace(/\bnumber four to number two\b/gi, "#4 → #2");
}

function formatVttTimestamp(ms: number): string {
  const clamped = Math.max(0, Math.round(ms));
  const hours = Math.floor(clamped / 3_600_000);
  const minutes = Math.floor((clamped % 3_600_000) / 60_000);
  const seconds = Math.floor((clamped % 60_000) / 1000);
  const millis = clamped % 1000;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(
    seconds,
  ).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
}

function buildWebVtt(words: WordToken[], totalDurationMs: number): string {
  const cues: Array<{ startMs: number; endMs: number; text: string }> = [];
  let bucket: WordToken[] = [];

  const flush = () => {
    if (bucket.length === 0) return;
    const startMs = bucket[0]!.startMs;
    const endMs = Math.min(totalDurationMs, Math.max(startMs + 420, bucket[bucket.length - 1]!.endMs + 140));
    const joined = polishCaptionPhrase(bucket.map((w) => w.text).join(" "));
    cues.push({ startMs, endMs, text: joined });
    bucket = [];
  };

  for (let i = 0; i < words.length; i++) {
    const word = words[i]!;
    const prev = bucket[bucket.length - 1];
    if (prev && word.startMs - prev.endMs > 550) {
      flush();
    }
    bucket.push(word);
    const charLen = bucket.reduce((sum, w) => sum + w.text.length + 1, 0);
    const endsPunct = /[.,!?;:]$/.test(word.text);
    if (bucket.length >= 9 || charLen >= 58 || (endsPunct && bucket.length >= 5)) {
      flush();
    }
  }
  flush();

  // Prevent overlapping cue end/start boundaries
  for (let i = 0; i < cues.length - 1; i++) {
    if (cues[i]!.endMs > cues[i + 1]!.startMs - 20) {
      cues[i]!.endMs = Math.max(cues[i]!.startMs + 250, cues[i + 1]!.startMs - 20);
    }
  }

  const lines = ["WEBVTT", ""];
  cues.forEach((cue, idx) => {
    lines.push(String(idx + 1));
    lines.push(`${formatVttTimestamp(cue.startMs)} --> ${formatVttTimestamp(cue.endMs)}`);
    lines.push(cue.text);
    lines.push("");
  });
  return `${lines.join("\n").trimEnd()}\n`;
}

/**
 * Aligns spoken text punctuation onto raw WordBoundary tokens from msedge-tts.
 */
function attachPunctuation(spokenText: string, rawWords: WordToken[]): WordToken[] {
  const displayTokens = spokenText.trim().split(/\s+/);
  let cursor = 0;
  return rawWords.map((rw) => {
    const cleanRw = rw.text.toLowerCase().replace(/[^a-z0-9]/g, "");
    for (let look = cursor; look < Math.min(displayTokens.length, cursor + 3); look++) {
      const candidate = displayTokens[look]!;
      const cleanCand = candidate.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (cleanCand === cleanRw || cleanCand.startsWith(cleanRw)) {
        cursor = look + 1;
        return { ...rw, text: candidate };
      }
    }
    return rw;
  });
}

function writeStereoWav(samplesL: Float32Array, samplesR: Float32Array): Buffer {
  const numFrames = samplesL.length;
  const dataSize = numFrames * 4; // 2 channels * 16-bit
  const buf = Buffer.alloc(44 + dataSize);

  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); // PCM
  buf.writeUInt16LE(1, 20); // Linear PCM
  buf.writeUInt16LE(2, 22); // Stereo
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    const l = Math.max(-1, Math.min(1, samplesL[i]!));
    const r = Math.max(-1, Math.min(1, samplesR[i]!));
    buf.writeInt16LE(Math.round(l * 32767), offset);
    buf.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }
  return buf;
}

function readMonoPcm16Wav(buf: Buffer): Int16Array {
  // Locate 'data' chunk reliably even if ffmpeg writes a LIST/INFO chunk
  let pos = 12;
  while (pos + 8 <= buf.length) {
    const chunkId = buf.toString("ascii", pos, pos + 4);
    const chunkSize = buf.readUInt32LE(pos + 4);
    if (chunkId === "data") {
      const start = pos + 8;
      const end = Math.min(buf.length, start + chunkSize);
      const count = Math.floor((end - start) / 2);
      const out = new Int16Array(count);
      for (let i = 0; i < count; i++) {
        out[i] = buf.readInt16LE(start + i * 2);
      }
      return out;
    }
    pos += 8 + chunkSize + (chunkSize % 2);
  }
  throw new Error("Invalid WAV buffer: missing data chunk");
}

/**
 * Generates a warm, studio-grade ambient harmonic pad (Cmaj9 -> Am9 -> Fmaj7 -> G6)
 * at 48kHz stereo, ready for sidechain ducking under the voiceover.
 */
function synthesizeAmbientPad(durationMs: number): Buffer {
  const totalSamples = Math.ceil((durationMs / 1000) * SAMPLE_RATE);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const chords: number[][] = [
    [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
    [110.0, 164.81, 220.0, 246.94, 329.63], // Am9
    [87.31, 174.61, 220.0, 261.63, 329.63], // Fmaj7
    [98.0, 196.0, 246.94, 293.66, 329.63], // G6
  ];
  const chordLenSec = 6.0;
  const totalSec = totalSamples / SAMPLE_RATE;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const pos = t / chordLenSec;
    const idxA = Math.floor(pos) % chords.length;
    const idxB = (idxA + 1) % chords.length;
    const frac = pos - Math.floor(pos);
    // Smooth cosine crossfade across last 1.5s of each chord
    const xfade = frac > 0.75 ? 0.5 - 0.5 * Math.cos(((frac - 0.75) / 0.25) * Math.PI) : 0;

    const chordA = chords[idxA]!;
    const chordB = chords[idxB]!;

    let sigL = 0;
    let sigR = 0;
    for (let n = 0; n < chordA.length; n++) {
      const fA = chordA[n]!;
      const fB = chordB[n]!;
      const panL = 0.58 + 0.22 * Math.sin(t * 0.28 + n);
      const panR = 0.58 + 0.22 * Math.cos(t * 0.28 + n);

      const vA =
        Math.sin(2 * Math.PI * fA * t) * 0.65 +
        Math.sin(2 * Math.PI * (fA * 1.0025) * t + 0.7) * 0.35;
      const vB =
        Math.sin(2 * Math.PI * fB * t) * 0.65 +
        Math.sin(2 * Math.PI * (fB * 1.0025) * t + 0.7) * 0.35;
      const note = vA * (1 - xfade) + vB * xfade;
      const weight = n === 0 ? 0.28 : 0.16;
      sigL += note * weight * panL;
      sigR += note * weight * panR;
    }

    // Gentle rhythmic pulse shimmer
    const shimmer = 0.88 + 0.12 * Math.sin(2 * Math.PI * 0.5 * t);
    // Global fade-in (0.9s) and fade-out (1.3s)
    const fadeIn = Math.min(1, t / 0.9);
    const fadeOut = Math.min(1, Math.max(0, (totalSec - t) / 1.3));
    const masterGain = 0.22 * shimmer * fadeIn * fadeOut;

    left[i] = sigL * masterGain;
    right[i] = sigR * masterGain;
  }

  return writeStereoWav(left, right);
}

/**
 * Generates subtle UI sound FX aligned to exact scene events.
 */
function synthesizeSfxTrack(
  durationMs: number,
  events: Array<{ timeSec: number; kind: "whoosh" | "tick_burst" | "chime" | "shield" }>,
): Buffer {
  const totalSamples = Math.ceil((durationMs / 1000) * SAMPLE_RATE);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  // Deterministic PRNG for clean filtered air whoosh
  let seed = 0x51f15e;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff - 0.5;
  };

  for (const ev of events) {
    const startIdx = Math.max(0, Math.floor(ev.timeSec * SAMPLE_RATE));
    if (ev.kind === "whoosh") {
      const len = Math.floor(0.28 * SAMPLE_RATE);
      let lp = 0;
      for (let i = 0; i < len && startIdx + i < totalSamples; i++) {
        const u = i / len;
        const env = Math.sin(Math.PI * u) ** 1.6;
        const sweepFreq = 260 + 480 * u;
        lp = lp * 0.86 + nextRand() * 0.14;
        const tone = Math.sin(2 * Math.PI * sweepFreq * (i / SAMPLE_RATE)) * 0.35;
        const sample = (lp * 0.8 + tone * 0.4) * env * 0.16;
        left[startIdx + i]! += sample * (1 - 0.3 * u);
        right[startIdx + i]! += sample * (0.7 + 0.3 * u);
      }
    } else if (ev.kind === "tick_burst") {
      const notes = [880, 1046.5, 1318.5];
      notes.forEach((freq, idx) => {
        const offset = startIdx + Math.floor(idx * 0.085 * SAMPLE_RATE);
        const len = Math.floor(0.075 * SAMPLE_RATE);
        for (let i = 0; i < len && offset + i < totalSamples; i++) {
          const dt = i / SAMPLE_RATE;
          const env = Math.exp(-dt * 42);
          const s = Math.sin(2 * Math.PI * freq * dt) * env * 0.11;
          left[offset + i]! += s;
          right[offset + i]! += s;
        }
      });
    } else if (ev.kind === "shield") {
      const freqs = [440, 659.25];
      const len = Math.floor(0.24 * SAMPLE_RATE);
      for (let i = 0; i < len && startIdx + i < totalSamples; i++) {
        const dt = i / SAMPLE_RATE;
        const env = Math.exp(-dt * 16);
        const s =
          (Math.sin(2 * Math.PI * freqs[0]! * dt) * 0.6 +
            Math.sin(2 * Math.PI * freqs[1]! * dt) * 0.4) *
          env *
          0.12;
        left[startIdx + i]! += s * 0.95;
        right[startIdx + i]! += s * 1.05;
      }
    } else if (ev.kind === "chime") {
      const notes = [
        { freq: 587.33, delay: 0 },
        { freq: 880.0, delay: 0.09 },
        { freq: 1174.66, delay: 0.18 },
      ];
      for (const n of notes) {
        const offset = startIdx + Math.floor(n.delay * SAMPLE_RATE);
        const len = Math.floor(0.42 * SAMPLE_RATE);
        for (let i = 0; i < len && offset + i < totalSamples; i++) {
          const dt = i / SAMPLE_RATE;
          const env = Math.min(1, dt / 0.008) * Math.exp(-dt * 8.5);
          const s =
            (Math.sin(2 * Math.PI * n.freq * dt) * 0.75 +
              Math.sin(2 * Math.PI * n.freq * 2 * dt) * 0.25) *
            env *
            0.12;
          left[offset + i]! += s * 0.92;
          right[offset + i]! += s * 1.08;
        }
      }
    }
  }

  return writeStereoWav(left, right);
}

async function main(): Promise<void> {
  const ffmpegBin = resolveFfmpegBin();
  await fs.mkdir(AUDIO_OUT_DIR, { recursive: true });
  await fs.mkdir(SITE_MEDIA_DIR, { recursive: true });

  const tts = new MsEdgeTTS();
  await tts.setMetadata(VOICE_NAME, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, {
    wordBoundaryEnabled: true,
  });

  const manifests: Record<string, VideoTimingManifest> = {};

  try {
    for (const spec of VIDEO_SPECS) {
      console.log(`Synthesizing neural voiceover & captions for ${spec.slug}...`);
      const videoAudioDir = path.join(AUDIO_OUT_DIR, spec.slug);
      await fs.mkdir(videoAudioDir, { recursive: true });

      const sceneTimings: SceneTiming[] = [];
      const allWords: WordToken[] = [];
      const sfxTimeline: Array<{
        timeSec: number;
        kind: "whoosh" | "tick_burst" | "chime" | "shield";
      }> = [];
      const sceneWaveBuffers: Array<{
        leadSamples: number;
        pcm: Int16Array;
        tailSamples: number;
      }> = [];

      let cursorFrames = 0;

      for (const scene of spec.scenes) {
        const sceneTmpDir = path.join(videoAudioDir, scene.id);
        await fs.mkdir(sceneTmpDir, { recursive: true });

        const { audioFilePath, metadataFilePath } = await tts.toFile(
          sceneTmpDir,
          scene.spokenText,
          { rate: 1.04 },
        );

        const wavPath = path.join(sceneTmpDir, "voice.wav");
        execFileSync(
          ffmpegBin,
          ["-y", "-i", audioFilePath, "-ac", "1", "-ar", String(SAMPLE_RATE), "-c:a", "pcm_s16le", wavPath],
          { stdio: "ignore" },
        );

        const wavBuf = await fs.readFile(wavPath);
        const pcm = readMonoPcm16Wav(wavBuf);
        const voiceDurationMs = Math.round((pcm.length / SAMPLE_RATE) * 1000);

        const rawDurationMs = scene.leadInMs + voiceDurationMs + scene.tailOutMs;
        const durationInFrames = Math.ceil((rawDurationMs / 1000) * FPS);
        const alignedDurationMs = Math.round((durationInFrames / FPS) * 1000);
        const startFrame = cursorFrames;
        const startMs = Math.round((startFrame / FPS) * 1000);
        const voiceOffsetMs = startMs + scene.leadInMs;

        if (metadataFilePath) {
          const metaRaw = JSON.parse(await fs.readFile(metadataFilePath, "utf8")) as {
            Metadata?: EdgeMetadataEntry[];
          };
          const rawSceneWords: WordToken[] = [];
          for (const entry of metaRaw.Metadata ?? []) {
            if (entry.Type !== "WordBoundary") continue;
            const text = entry.Data?.text?.Text?.trim();
            if (!text) continue;
            const offsetMs = (entry.Data?.Offset ?? 0) / 10_000;
            const durMs = Math.max(80, (entry.Data?.Duration ?? 0) / 10_000);
            rawSceneWords.push({
              text,
              startMs: voiceOffsetMs + offsetMs,
              endMs: voiceOffsetMs + offsetMs + durMs,
            });
          }
          allWords.push(...attachPunctuation(scene.spokenText, rawSceneWords));
        }

        for (const ev of scene.sfxEvents) {
          sfxTimeline.push({
            timeSec: startMs / 1000 + ev.offsetSec,
            kind: ev.kind,
          });
        }

        const leadSamples = Math.round((scene.leadInMs / 1000) * SAMPLE_RATE);
        const totalSceneSamples = Math.round((durationInFrames / FPS) * SAMPLE_RATE);
        const tailSamples = Math.max(0, totalSceneSamples - leadSamples - pcm.length);

        sceneWaveBuffers.push({ leadSamples, pcm, tailSamples });
        sceneTimings.push({
          id: scene.id,
          startFrame,
          durationInFrames,
          startMs,
          durationMs: alignedDurationMs,
          voiceOffsetMs,
          voiceDurationMs,
        });

        cursorFrames += durationInFrames;
      }

      const totalFrames = cursorFrames;
      const totalDurationMs = Math.round((totalFrames / FPS) * 1000);
      const totalSamples = Math.round((totalFrames / FPS) * SAMPLE_RATE);

      // Stitch stereo 48kHz voiceover WAV aligned frame-for-frame
      const voiceL = new Float32Array(totalSamples);
      const voiceR = new Float32Array(totalSamples);
      let writeCursor = 0;
      for (const seg of sceneWaveBuffers) {
        writeCursor += seg.leadSamples;
        for (let i = 0; i < seg.pcm.length && writeCursor < totalSamples; i++) {
          const v = seg.pcm[i]! / 32768;
          voiceL[writeCursor] = v;
          voiceR[writeCursor] = v;
          writeCursor++;
        }
        writeCursor += seg.tailSamples;
      }

      await fs.writeFile(path.join(videoAudioDir, "voiceover.wav"), writeStereoWav(voiceL, voiceR));
      await fs.writeFile(
        path.join(videoAudioDir, "ambient.wav"),
        synthesizeAmbientPad(totalDurationMs),
      );
      await fs.writeFile(
        path.join(videoAudioDir, "sfx.wav"),
        synthesizeSfxTrack(totalDurationMs, sfxTimeline),
      );

      // Write synced WebVTT captions directly into site/media/<slug>.vtt
      const vttContent = buildWebVtt(allWords, totalDurationMs);
      const vttOutPath = path.join(SITE_MEDIA_DIR, `${spec.slug}.vtt`);
      await fs.writeFile(vttOutPath, vttContent, "utf8");

      manifests[spec.slug] = {
        slug: spec.slug,
        compositionId: spec.compositionId,
        fps: FPS,
        durationInFrames: totalFrames,
        durationMs: totalDurationMs,
        scenes: sceneTimings,
      };

      console.log(
        `  -> ${spec.slug}: ${(totalDurationMs / 1000).toFixed(2)}s (${totalFrames} frames @ ${FPS}fps), wrote ${vttOutPath}`,
      );
    }
  } finally {
    tts.close();
  }

  await fs.writeFile(TIMINGS_PATH, `${JSON.stringify(manifests, null, 2)}\n`, "utf8");
  console.log(`Wrote frame-accurate timing manifest -> ${TIMINGS_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

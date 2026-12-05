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
const SPEECH_RATE = 1.0;
const SENTENCE_PAUSE_MS = 650;
const CHAPTER_LEAD_IN_MS = 550;
const CHAPTER_TAIL_OUT_MS = 900;
const FINAL_TAIL_OUT_MS = 1150;

interface SceneScript {
  id: string;
  sentences: string[];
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
        sentences: [
          "Hiring on Fiverr through AI chat, or wondering whether AI assistants even surface your gigs, often feels like guesswork.",
          "Raw chat replies have no repeatable scoring math, no red-flag checks, and no memory between sessions.",
        ],
        leadInMs: CHAPTER_LEAD_IN_MS,
        tailOutMs: CHAPTER_TAIL_OUT_MS,
        sfxEvents: [
          { offsetSec: 0.08, kind: "whoosh" },
          { offsetSec: 2.5, kind: "tick_burst" },
          { offsetSec: 8.6, kind: "shield" },
        ],
      },
      {
        id: "architecture",
        sentences: [
          "GigCraft for Fiverr solves both with an open-source, two-server companion design.",
          "Your AI assistant queries Fiverr's official remote M C P server directly for live listings.",
          "Alongside it, GigCraft runs locally over standard I O to sanitize untrusted text, compute exact scores, and save your data privately.",
        ],
        leadInMs: CHAPTER_LEAD_IN_MS,
        tailOutMs: CHAPTER_TAIL_OUT_MS,
        sfxEvents: [
          { offsetSec: 0.06, kind: "whoosh" },
          { offsetSec: 3.6, kind: "tick_burst" },
          { offsetSec: 10.8, kind: "shield" },
          { offsetSec: 16.0, kind: "chime" },
        ],
      },
      {
        id: "highlights",
        sentences: [
          "Buyers rank vetted freelancers from zero to one hundred, catch budget or delivery red flags, and export clean shortlists.",
          "Sellers test top-five AI search visibility, benchmark package pricing quartiles, and compare rank gains over time.",
        ],
        leadInMs: CHAPTER_LEAD_IN_MS,
        tailOutMs: CHAPTER_TAIL_OUT_MS,
        sfxEvents: [
          { offsetSec: 0.06, kind: "whoosh" },
          { offsetSec: 2.8, kind: "tick_burst" },
          { offsetSec: 9.8, kind: "tick_burst" },
          { offsetSec: 15.0, kind: "chime" },
        ],
      },
      {
        id: "setup",
        sentences: [
          "Setup takes a single command with Node dot J S twenty, with zero A P I keys or login required.",
          "Choose Claude, Copilot, Antigravity, Codex, or Cursor in the interactive builder below, and get started in seconds.",
        ],
        leadInMs: CHAPTER_LEAD_IN_MS,
        tailOutMs: FINAL_TAIL_OUT_MS,
        sfxEvents: [
          { offsetSec: 0.06, kind: "whoosh" },
          { offsetSec: 3.0, kind: "tick_burst" },
          { offsetSec: 10.2, kind: "chime" },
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
        sentences: [
          "Ask your AI assistant for vetted Next dot J S and Stripe specialists under six hundred dollars, delivered within seven days.",
          "GigCraft's candidate scoring tool ranks every seller from zero to one hundred across six transparent weights.",
        ],
        leadInMs: CHAPTER_LEAD_IN_MS,
        tailOutMs: CHAPTER_TAIL_OUT_MS,
        sfxEvents: [
          { offsetSec: 0.06, kind: "whoosh" },
          { offsetSec: 2.8, kind: "tick_burst" },
          { offsetSec: 9.2, kind: "chime" },
        ],
      },
      {
        id: "buyer-flags",
        sentences: [
          "Quotes that exceed your budget or delivery window are flagged automatically.",
          "Every marketplace bio and note is also sanitized, so prompt-injection text can never manipulate numeric scores.",
        ],
        leadInMs: CHAPTER_LEAD_IN_MS,
        tailOutMs: CHAPTER_TAIL_OUT_MS,
        sfxEvents: [
          { offsetSec: 0.06, kind: "whoosh" },
          { offsetSec: 2.2, kind: "shield" },
          { offsetSec: 7.4, kind: "chime" },
        ],
      },
      {
        id: "buyer-export",
        sentences: [
          "Save top-ranked sellers to a persistent local shortlist and track who you have contacted.",
          "When you are ready, export formula-safe Markdown or C S V tables straight for your team.",
        ],
        leadInMs: CHAPTER_LEAD_IN_MS,
        tailOutMs: FINAL_TAIL_OUT_MS,
        sfxEvents: [
          { offsetSec: 0.06, kind: "whoosh" },
          { offsetSec: 2.5, kind: "tick_burst" },
          { offsetSec: 8.2, kind: "chime" },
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
        sentences: [
          "Fiverr's AI search returns at most five sellers for any buyer prompt.",
          "GigCraft runs real buyer queries in reverse, showing whether your profile lands inside that top-five window.",
        ],
        leadInMs: CHAPTER_LEAD_IN_MS,
        tailOutMs: CHAPTER_TAIL_OUT_MS,
        sfxEvents: [
          { offsetSec: 0.06, kind: "whoosh" },
          { offsetSec: 2.5, kind: "tick_burst" },
          { offsetSec: 8.4, kind: "chime" },
        ],
      },
      {
        id: "seller-quartiles",
        sentences: [
          "Next, the pricing benchmark tool calculates twenty-fifth, median, seventy-fifth, and ninetieth percentile bars across Basic, Standard, and Premium tiers.",
          "You can anchor every package price with real market data instead of guessing.",
        ],
        leadInMs: CHAPTER_LEAD_IN_MS,
        tailOutMs: CHAPTER_TAIL_OUT_MS,
        sfxEvents: [
          { offsetSec: 0.06, kind: "whoosh" },
          { offsetSec: 2.8, kind: "tick_burst" },
          { offsetSec: 9.8, kind: "chime" },
        ],
      },
      {
        id: "seller-diff",
        sentences: [
          "After refining your gig on Fiverr, snapshot comparison verifies what actually improved.",
          "Track rank climbs from number four to number two alongside review growth over time.",
        ],
        leadInMs: CHAPTER_LEAD_IN_MS,
        tailOutMs: FINAL_TAIL_OUT_MS,
        sfxEvents: [
          { offsetSec: 0.06, kind: "whoosh" },
          { offsetSec: 2.4, kind: "tick_burst" },
          { offsetSec: 7.8, kind: "chime" },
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

const TOKEN_MERGES: Array<{ pattern: string[]; replacement: string }> = [
  { pattern: ["m", "c", "p"], replacement: "MCP" },
  { pattern: ["standard", "i", "o"], replacement: "standard I/O" },
  { pattern: ["node", "dot", "j", "s", "twenty"], replacement: "Node.js 20" },
  { pattern: ["node", "dot", "j", "s"], replacement: "Node.js" },
  { pattern: ["next", "dot", "j", "s"], replacement: "Next.js" },
  { pattern: ["a", "p", "i"], replacement: "API" },
  { pattern: ["c", "s", "v"], replacement: "CSV" },
  { pattern: ["six", "hundred", "dollars"], replacement: "$600" },
  { pattern: ["seven", "days"], replacement: "7 days" },
  { pattern: ["zero", "to", "one", "hundred"], replacement: "0–100" },
  { pattern: ["number", "four", "to", "number", "two"], replacement: "#4 → #2" },
];

function stripTokenPunct(s: string): { core: string; trailing: string } {
  const m = /^(.*?)([.,!?;:]*)$/.exec(s.trim());
  if (!m) return { core: s.toLowerCase(), trailing: "" };
  return { core: m[1]!.toLowerCase(), trailing: m[2]! };
}

function collapseDisplayTokens(words: WordToken[]): WordToken[] {
  const out: WordToken[] = [];
  let i = 0;
  while (i < words.length) {
    let matched = false;
    for (const rule of TOKEN_MERGES) {
      if (i + rule.pattern.length > words.length) continue;
      let ok = true;
      for (let k = 0; k < rule.pattern.length; k++) {
        const { core } = stripTokenPunct(words[i + k]!.text);
        if (core !== rule.pattern[k]) {
          ok = false;
          break;
        }
      }
      if (ok) {
        const first = words[i]!;
        const last = words[i + rule.pattern.length - 1]!;
        const { trailing } = stripTokenPunct(last.text);
        out.push({
          text: `${rule.replacement}${trailing}`,
          startMs: first.startMs,
          endMs: last.endMs,
        });
        i += rule.pattern.length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      out.push(words[i]!);
      i++;
    }
  }
  return out;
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

function buildWebVtt(rawWords: WordToken[], totalDurationMs: number): string {
  const words = collapseDisplayTokens(rawWords);
  const cues: Array<{ startMs: number; endMs: number; text: string }> = [];
  let bucket: WordToken[] = [];

  const flush = () => {
    if (bucket.length === 0) return;
    const startMs = bucket[0]!.startMs;
    const endMs = Math.min(
      totalDurationMs,
      Math.max(startMs + 420, bucket[bucket.length - 1]!.endMs + 180),
    );
    const joined = bucket.map((w) => w.text).join(" ");
    cues.push({ startMs, endMs, text: joined });
    bucket = [];
  };

  for (let i = 0; i < words.length; i++) {
    const word = words[i]!;
    const prev = bucket[bucket.length - 1];
    // Flush cleanly across sentence or chapter pauses (>= 420ms)
    if (prev && word.startMs - prev.endMs >= 420) {
      flush();
    }
    bucket.push(word);
    const charLen = bucket.reduce((sum, w) => sum + w.text.length + 1, 0);
    const endsSentence = /[.!?]$/.test(word.text);
    const endsClause = /[,;:]$/.test(word.text);
    const nextWord = words[i + 1];
    const nextIsLastBeforePause =
      nextWord !== undefined &&
      (/[.!?]$/.test(nextWord.text) ||
        (words[i + 2] !== undefined && words[i + 2]!.startMs - nextWord.endMs >= 420));

    if (endsSentence) {
      flush();
    } else if (
      !nextIsLastBeforePause &&
      (bucket.length >= 9 || charLen >= 58 || (endsClause && bucket.length >= 5))
    ) {
      flush();
    }
  }
  flush();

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
  const dataSize = numFrames * 4;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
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
 * Trim leading/trailing near-silence (< -52 dBFS) from a single TTS sentence WAV
 * so our explicit SENTENCE_PAUSE_MS (650ms) and CHAPTER pauses are exact and consistent.
 */
function trimSilenceMono(pcm: Int16Array): { trimmed: Int16Array; trimmedLeadMs: number } {
  const threshold = 85; // ~ -51.7 dBFS in 16-bit PCM
  let start = 0;
  while (start < pcm.length && Math.abs(pcm[start]!) < threshold) {
    start++;
  }
  let end = pcm.length - 1;
  while (end > start && Math.abs(pcm[end]!) < threshold) {
    end--;
  }
  // Keep a tiny 25ms natural onset/release pad so consonants/breaths are never clipped
  const pad = Math.round(0.025 * SAMPLE_RATE);
  const safeStart = Math.max(0, start - pad);
  const safeEnd = Math.min(pcm.length, end + pad + 1);
  return {
    trimmed: pcm.subarray(safeStart, safeEnd),
    trimmedLeadMs: (safeStart / SAMPLE_RATE) * 1000,
  };
}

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
  const chordLenSec = 6.5;
  const totalSec = totalSamples / SAMPLE_RATE;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const pos = t / chordLenSec;
    const idxA = Math.floor(pos) % chords.length;
    const idxB = (idxA + 1) % chords.length;
    const frac = pos - Math.floor(pos);
    const xfade = frac > 0.75 ? 0.5 - 0.5 * Math.cos(((frac - 0.75) / 0.25) * Math.PI) : 0;

    const chordA = chords[idxA]!;
    const chordB = chords[idxB]!;

    let sigL = 0;
    let sigR = 0;
    for (let n = 0; n < chordA.length; n++) {
      const fA = chordA[n]!;
      const fB = chordB[n]!;
      const panL = 0.58 + 0.22 * Math.sin(t * 0.25 + n);
      const panR = 0.58 + 0.22 * Math.cos(t * 0.25 + n);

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

    const shimmer = 0.88 + 0.12 * Math.sin(2 * Math.PI * 0.45 * t);
    const fadeIn = Math.min(1, t / 0.9);
    const fadeOut = Math.min(1, Math.max(0, (totalSec - t) / 1.4));
    const masterGain = 0.22 * shimmer * fadeIn * fadeOut;

    left[i] = sigL * masterGain;
    right[i] = sigR * masterGain;
  }

  return writeStereoWav(left, right);
}

function synthesizeSfxTrack(
  durationMs: number,
  events: Array<{ timeSec: number; kind: "whoosh" | "tick_burst" | "chime" | "shield" }>,
): Buffer {
  const totalSamples = Math.ceil((durationMs / 1000) * SAMPLE_RATE);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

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
        const sample = (lp * 0.8 + tone * 0.4) * env * 0.15;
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
  const sentencePauseSamples = Math.round((SENTENCE_PAUSE_MS / 1000) * SAMPLE_RATE);

  try {
    for (const spec of VIDEO_SPECS) {
      console.log(`Synthesizing neural voiceover (1.0x + 650ms sentence pauses) & captions for ${spec.slug}...`);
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

        const sentenceClips: Int16Array[] = [];
        const sceneRelativeWords: WordToken[] = [];
        let sceneSamplesAcc = 0;

        for (let sIdx = 0; sIdx < scene.sentences.length; sIdx++) {
          const sentenceText = scene.sentences[sIdx]!;
          const sentDir = path.join(sceneTmpDir, `s_${sIdx}`);
          await fs.mkdir(sentDir, { recursive: true });

          const { audioFilePath, metadataFilePath } = await tts.toFile(sentDir, sentenceText, {
            rate: SPEECH_RATE,
          });

          const wavPath = path.join(sentDir, "voice.wav");
          execFileSync(
            ffmpegBin,
            [
              "-y",
              "-i",
              audioFilePath,
              "-ac",
              "1",
              "-ar",
              String(SAMPLE_RATE),
              "-c:a",
              "pcm_s16le",
              wavPath,
            ],
            { stdio: "ignore" },
          );

          const rawPcm = readMonoPcm16Wav(await fs.readFile(wavPath));
          const { trimmed, trimmedLeadMs } = trimSilenceMono(rawPcm);
          const sentenceStartOffsetMs = (sceneSamplesAcc / SAMPLE_RATE) * 1000;

          if (metadataFilePath) {
            const metaRaw = JSON.parse(await fs.readFile(metadataFilePath, "utf8")) as {
              Metadata?: EdgeMetadataEntry[];
            };
            const rawSentWords: WordToken[] = [];
            for (const entry of metaRaw.Metadata ?? []) {
              if (entry.Type !== "WordBoundary") continue;
              const text = entry.Data?.text?.Text?.trim();
              if (!text) continue;
              const rawWordOffsetMs = Math.max(0, (entry.Data?.Offset ?? 0) / 10_000 - trimmedLeadMs);
              const durMs = Math.max(80, (entry.Data?.Duration ?? 0) / 10_000);
              rawSentWords.push({
                text,
                startMs: sentenceStartOffsetMs + rawWordOffsetMs,
                endMs: sentenceStartOffsetMs + rawWordOffsetMs + durMs,
              });
            }
            sceneRelativeWords.push(...attachPunctuation(sentenceText, rawSentWords));
          }

          sentenceClips.push(trimmed);
          sceneSamplesAcc += trimmed.length;
          if (sIdx < scene.sentences.length - 1) {
            sceneSamplesAcc += sentencePauseSamples;
          }
        }

        // Assemble full scene mono PCM with exact 650ms pauses between sentences
        const scenePcm = new Int16Array(sceneSamplesAcc);
        let sceneWrite = 0;
        for (let sIdx = 0; sIdx < sentenceClips.length; sIdx++) {
          const clip = sentenceClips[sIdx]!;
          scenePcm.set(clip, sceneWrite);
          sceneWrite += clip.length;
          if (sIdx < sentenceClips.length - 1) {
            sceneWrite += sentencePauseSamples;
          }
        }

        const voiceDurationMs = Math.round((scenePcm.length / SAMPLE_RATE) * 1000);
        const rawDurationMs = scene.leadInMs + voiceDurationMs + scene.tailOutMs;
        const durationInFrames = Math.ceil((rawDurationMs / 1000) * FPS);
        const alignedDurationMs = Math.round((durationInFrames / FPS) * 1000);
        const startFrame = cursorFrames;
        const startMs = Math.round((startFrame / FPS) * 1000);
        const voiceOffsetMs = startMs + scene.leadInMs;

        for (const w of sceneRelativeWords) {
          allWords.push({
            text: w.text,
            startMs: voiceOffsetMs + w.startMs,
            endMs: voiceOffsetMs + w.endMs,
          });
        }

        for (const ev of scene.sfxEvents) {
          sfxTimeline.push({
            timeSec: startMs / 1000 + ev.offsetSec,
            kind: ev.kind,
          });
        }

        const leadSamples = Math.round((scene.leadInMs / 1000) * SAMPLE_RATE);
        const totalSceneSamples = Math.round((durationInFrames / FPS) * SAMPLE_RATE);
        const tailSamples = Math.max(0, totalSceneSamples - leadSamples - scenePcm.length);

        sceneWaveBuffers.push({ leadSamples, pcm: scenePcm, tailSamples });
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

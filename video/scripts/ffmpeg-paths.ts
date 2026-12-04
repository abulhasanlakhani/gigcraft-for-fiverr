import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function commandWorks(bin: string, arg = "-version"): boolean {
  const res = spawnSync(bin, [arg], { stdio: "ignore" });
  return res.status === 0;
}

export function resolveFfmpegBin(): string {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }
  if (commandWorks("ffmpeg")) {
    return "ffmpeg";
  }
  // Support fresh Windows sessions right after `winget install --id Gyan.FFmpeg -e` before PATH reload
  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const wingetLink = path.join(localAppData, "Microsoft", "WinGet", "Links", "ffmpeg.exe");
    if (fs.existsSync(wingetLink)) {
      return wingetLink;
    }
  }
  throw new Error(
    "Global `ffmpeg` not found on PATH. Install via `winget install --id Gyan.FFmpeg -e` (Windows), `brew install ffmpeg` (macOS), or `apt-get install ffmpeg` (Linux).",
  );
}

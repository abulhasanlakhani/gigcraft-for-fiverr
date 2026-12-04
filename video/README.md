# GigCraft Video Studio (`video/`)

Isolated **Remotion** (`1920x1080 @ 60fps`) + **`ffmpeg`** (`-16 LUFS` EBU R128 loudness mastering) + **`msedge-tts`** (neural voiceover & millisecond WebVTT captions) pipeline for the 3 GitHub Pages explainer & deep-dive videos:

1. **`HeroExplainer` (`hero-explainer`, ~60s):** Problem -> Two-Server Companion Architecture -> Buyer & Seller Highlights -> Interactive 1-Command Setup.
2. **`BuyerDeepDive` (`buyer-deep-dive`, ~30s):** `score_candidates` 6-axis breakdown, red flags & prompt-injection shield, persistent shortlist & `export_report`.
3. **`SellerDeepDive` (`seller-deep-dive`, ~30s):** Reverse top-5 AI probe, `analyze_pricing_benchmarks` quartile bars, `diff_audit_snapshots` rank delta.

## Zero Git / Package Bloat
- `video/` is `private: true` and excluded from both the published npm tarball (`package.json` `files` allowlist) and Docker image (`.dockerignore`).
- Rendered binary assets (`.mp4`, `.webm`, `-poster.webp`) are git-ignored and published to the dedicated non-semver GitHub Release asset tag `site-media-v1`, then fetched and SHA-256-verified during `.github/workflows/pages.yml`.
- All data displayed in the videos is generated directly from `src/domain/*` and `src/setup/harness-setup.ts` using 100% synthetic/anonymized handles (`@alex_nextjs`, `@nordic_saas`) — zero third-party PII and zero competitor copy.

## Prerequisites
- **Node.js ≥ 20**
- **Global `ffmpeg`** (`winget install --id Gyan.FFmpeg -e` on Windows, `brew install ffmpeg` on macOS, or `apt-get install ffmpeg` on Linux)

## Commands

```bash
cd video
npm install
npm run build:all   # 1) generate-fixtures  2) generate-audio + .vtt  3) render 60fps MP4/WebM/Posters @ -16 LUFS
npm run studio      # Interactive Remotion Studio preview
```

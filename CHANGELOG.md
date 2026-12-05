# Changelog

All notable changes to **gigcraft-for-fiverr** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.1] - 2026-12-06

### Added
- **GitHub Pages Interactive Hub (`site/`, `.github/workflows/pages.yml`):** Launched static landing page at `https://abulhasanlakhani.github.io/gigcraft-for-fiverr/` with dedicated Buyer and Seller tracks, strict `default-src 'none'` Content-Security-Policy, and zero external scripts, fonts, or trackers (`#16`).
- **100% Browser-Local Setup & Prompt Builder (`site/app.js`):** Interactive configurator generating one-command CLI installers, manual JSON/TOML configs, and starter prompts across Claude Code, Claude Desktop, GitHub Copilot, Antigravity, OpenAI Codex CLI, and Cursor (`#17`).
- **Animated Product & Track Walkthrough Videos (`video/`, `site/media/`):** Isolated Remotion 1080p 60fps studio (excluded from npm tarball and Docker image) rendering Hero, Buyer, and Seller walkthroughs with neural voiceover, `-16 LUFS` broadcast loudness mastering, BT.709 TV-range hardware-decoder compatibility, synced WebVTT captions, and SHA-256-verified release asset fetching (`#42`).
- **Synthetic Sample Report Walkthroughs, Social Card & AI Discovery (`site/og-card.png`, `site/robots.txt`, `site/sitemap.xml`, `site/llms.txt`):** Added 100% synthetic Buyer Candidate Comparison Matrix and Seller AI-Discoverability & Tier Pricing Quartile walkthroughs, `1200x630` OpenGraph/Twitter preview card, XML sitemap, and `llms.txt` (`#18`).
- **Repository Guardrails & Public Roadmap (`AGENTS.md`, `ROADMAP.md`):** Documented mandatory Fiverr ToS, anti-plagiarism, anti-harvesting, and defense-in-depth sanitization rules alongside the milestone roadmap (`#40`).

### Fixed
- **Release Workflow Tag Guards (`release.yml`, `publish-mcp-registry.yml`):** Added explicit semver and `!startsWith(github.ref_name, 'site-media-')` guards so non-package media asset tags never trigger npm or Official MCP Registry publishing.

## [0.2.0] - 2026-12-02

### Added
- **One-Command Setup (`--with-skills`):** `npx -y gigcraft-for-fiverr setup --harness <claude|copilot|antigravity|codex|all> --with-skills` now installs both MCP server configs and all 3 bundled Agent Skills in one step (with `--dry-run` preview).
- **Container & Registry Integrations:** Added `glama.json`, multi-stage non-root `node:22-alpine` `Dockerfile` + `.dockerignore`, `smithery.yaml`, and automated GitHub OIDC publishing workflows for both the Official MCP Registry (`publish-mcp-registry.yml`) and npm with SLSA provenance (`release.yml`).
- **Gold-Standard OSS Tooling & Docs:** Added Biome linter/formatter (`biome.json`), CodeQL static security scanning (`codeql.yml`), `npm audit --audit-level=high` CI gating, `SUPPORT.md`, `.nvmrc`, `docs/examples.md`, and upgraded `README.md` with live badges (CI, npm, Official MCP Registry, Glama score) and copy-paste configs.

### Improved
- **MCP Tool Schema Clarity (TDQS):** Added explicit parameter-level `.describe(...)` documentation and clearer action/side-effect guidance across `manage_shortlist`, `record_audit_snapshot`, `diff_audit_snapshots`, and `export_report`.

## [0.1.0] - 2026-12-01

### Added
- **Companion MCP Server** (`stdio` primary + optional `--http` stateless Streamable HTTP on `127.0.0.1`) exposing 6 deterministic/stateful tools designed to pair with Fiverr's official MCP server (`https://mcp.fiverr.com/mcp`):
  - `score_candidates` — deterministic weighted rubric scoring across rating, review volume, budget fit, delivery fit, seller level, and response time.
  - `manage_shortlist` — local persistent buyer shortlists with status tracking (`shortlisted`, `contacted`, `hired`, `rejected`).
  - `analyze_pricing_benchmarks` — competitor Basic/Standard/Premium tier quartile statistics and seller percentile positioning.
  - `record_audit_snapshot` & `diff_audit_snapshots` — track and diff seller AI-search visibility, top-5 rank, pricing, and competitor churn over time.
  - `export_report` — formula-safe CSV and GitHub-flavored Markdown exports returned directly as tool output.
- **3 Cross-Harness Agent Skills (`SKILL.md` + references)** under `.agents/skills/`:
  - `gigcraft-talent-sourcing`
  - `gigcraft-seller-audit`
  - `gigcraft-brief-builder`
- **Multi-Harness Packaging & Setup CLI:** Native manifests for Antigravity (`plugin.json`, `mcp_config.json`, `rules/AGENTS.md`), Claude Code (`.claude-plugin/plugin.json`), GitHub Copilot / Cursor (`.mcp.json`), MCP Registry (`server.json`), plus `gigcraft-for-fiverr setup --harness <claude|copilot|antigravity|codex|all> [--scope global|workspace] [--dry-run]`.
- **Security & Architecture Seams:** Untrusted marketplace text prompt-injection sanitization, `https://*.fiverr.com` URL allowlisting, CSV formula neutralization, atomic JSON storage behind `StorageAdapter`, and `AffiliateAdapter` seam for future official Affiliate API support.
- **Verification & Governance:** 20 Vitest unit/protocol/security/manifest tests, GitHub Actions CI matrix (Ubuntu & Windows × Node 20 & 22) with `CI Gate`, Dependabot, `CODEOWNERS`, `CONTRIBUTING.md`, `SECURITY.md`, and `CODE_OF_CONDUCT.md`.

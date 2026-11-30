# Changelog

All notable changes to **gigcraft-for-fiverr** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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

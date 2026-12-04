# gigcraft-for-fiverr

[![CI](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/actions/workflows/ci.yml/badge.svg)](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/actions/workflows/ci.yml)
[![Website](https://img.shields.io/badge/Website-GitHub%20Pages-0284c7)](https://abulhasanlakhani.github.io/gigcraft-for-fiverr/)
[![npm version](https://img.shields.io/npm/v/gigcraft-for-fiverr.svg)](https://www.npmjs.com/package/gigcraft-for-fiverr)
[![MCP Registry](https://img.shields.io/badge/MCP%20Registry-active-blue)](https://registry.modelcontextprotocol.io/v0.1/servers?search=gigcraft-for-fiverr)
[![Glama MCP server](https://glama.ai/mcp/servers/abulhasanlakhani/gigcraft-for-fiverr/badges/score.svg)](https://glama.ai/mcp/servers/abulhasanlakhani/gigcraft-for-fiverr)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](./package.json)
[![GigCraft for Fiverr MCP server](https://mcprush.com/badge/gigcraft-for-fiverr-mcp/card.svg)](https://mcprush.com/to/gigcraft-for-fiverr-mcp?ref=badge)

> **Disclaimer:** `gigcraft-for-fiverr` is an **unofficial, independent** open-source toolkit. It is **not affiliated with, endorsed by, or sponsored by Fiverr International Ltd.** It operates strictly alongside Fiverr's official public remote MCP server (`https://mcp.fiverr.com/mcp`) with zero web scraping and zero unauthorized automation.

**AI-powered Fiverr talent sourcing for buyers and AI-search discoverability audits for sellers** — packaged as cross-harness **Agent Skills (`SKILL.md`)**, **native plugin manifests**, and a **local Companion MCP Server**.

Works across **Claude (Desktop & Code)**, **GitHub Copilot (VS Code & CLI)**, **Antigravity**, **OpenAI Codex CLI**, and **Cursor**. Runs 100% locally via Node.js — **no API keys, paid accounts, or Fiverr login required** to start.

---

## Who Is This For?

### For Buyers — Hire Top Freelancers With Confidence
*For founders, product teams, solo developers, and business owners looking to get work done on Fiverr without guessing or getting burned.*

- **Turn an idea or repo into a sharp brief (`gigcraft-brief-builder`):** Point your AI assistant at a feature spec, bug report, or local codebase to generate deliverables, out-of-scope guardrails, milestones, budget range, and screening questions (without leaking secrets or PII).
- **Find & vet live talent objectively (`gigcraft-talent-sourcing`):** Searches live Fiverr sellers, inspects their actual published gig tiers and **recent** client reviews, and ranks candidates using deterministic 0–100 weighted math (Quality-First, Budget-First, or Urgent presets) with transparent red flags.
- **Track shortlists & export cleanly:** Save candidates across sessions (`shortlisted`, `contacted`, `hired`, `rejected`), export formula-safe Markdown/CSV comparison tables, or hand off your brief to Fiverr's Mira headhunter. All messaging, custom quotes, and hiring happen directly on `fiverr.com`.

> **Example buyer prompt:**  
> *"Find me 5 vetted Next.js + Stripe developers on Fiverr under $600 who can deliver within 7 days and speak English. Check their recent reviews for red flags, score them with quality weighted highest, save the top 3 to a shortlist called `stripe-checkout-v1`, and export a Markdown comparison table."*

### For Sellers — Get Discovered by AI Buyers & Win More Work
*For Fiverr freelancers, developers, designers, and agencies who want to rank higher, price smarter, and convert more clients.*

Buyers are increasingly discovering Fiverr talent through AI assistants connected to Fiverr's official MCP (`find_freelancers`), which surfaces **at most 5 sellers per query**. `gigcraft-for-fiverr` lets you run that exact discovery pipeline in reverse (`gigcraft-seller-audit`):

- **Audit your AI-search visibility:** Probe real buyer queries to see whether you appear in the top 5 AI-recommended sellers — and how an AI assistant reads and summarizes your profile, gigs, and recent reviews.
- **Benchmark your tier pricing against top competitors:** Pull live Basic, Standard, and Premium prices from the top-ranked sellers in your niche and compute exact market quartiles (`min`, `p25`, `median`, `p75`, `p90`, `max`) so you know whether you are underpricing or priced out.
- **Track rank & pricing changes over time:** Record local audit snapshots before and after updating your gig titles, descriptions, or packages, then diff rank movement, visibility gain/loss, review growth, and competitor churn.

> **Example seller prompt:**  
> *"Audit my Fiverr profile `@your_username` for the buyer query 'Next.js Core Web Vitals optimization for SaaS'. Show whether I appear in the top 5 AI search results, benchmark my Basic/Standard/Premium prices against the top ranked competitors, save an audit snapshot, and tell me the top 3 edits to improve my AI ranking."*

See [docs/examples.md](./docs/examples.md) for more copy-paste buyer, seller, and codebase-to-brief prompts.

---

## Why Pair With Fiverr's Official MCP?

Fiverr operates an official remote MCP server at `https://mcp.fiverr.com/mcp` exposing 7 model-callable tools for public talent discovery and Mira headhunting (`find_freelancers`, `get_seller_profile`, `get_seller_reviews_summary`, `list_seller_gigs`, `list_seller_reviews`, `talk_to_mira`, `take_brief_to_mira`).

`gigcraft-for-fiverr` pairs directly alongside that official endpoint (never proxying or scraping it) to add what raw search tools lack:

- **Deterministic Math & Benchmarks:** Repeatable weighted rubric scoring and pricing quartile statistics — no LLM mental-math drift.
- **Local Cross-Session State:** Persistent buyer shortlists and seller audit history stored privately on your machine (`GIGCRAFT_DATA_DIR` override).
- **Security by Default:** Sanitizes untrusted marketplace text against prompt injection, allowlists `https://*.fiverr.com` URLs, neutralizes CSV spreadsheet formulas, and returns exports directly as tool output without arbitrary workspace writes.

---

## Architecture

```text
User Prompt (Claude / Copilot / Antigravity / Codex / Cursor)
        │
        ├──► Agent Skills (.agents/skills/gigcraft-*)
        │      • gigcraft-talent-sourcing  (Buyer sourcing & vetting)
        │      • gigcraft-seller-audit     (Seller AI-discoverability & pricing)
        │      • gigcraft-brief-builder    (Codebase/spec -> Fiverr brief)
        │
        ├──► Official Fiverr MCP (https://mcp.fiverr.com/mcp)  [Live Marketplace Data]
        │
        └──► Companion MCP (gigcraft-for-fiverr serve)         [Deterministic + Local State]
               • score_candidates
               • manage_shortlist
               • analyze_pricing_benchmarks
               • record_audit_snapshot
               • diff_audit_snapshots
               • export_report
```

---

## Quick Start

### Option A: One-Command Setup (MCP Servers + All 3 Agent Skills)

Preview or apply both Fiverr's official MCP server, `gigcraft-for-fiverr`, and all 3 bundled Agent Skills in a single command:

```bash
# Preview changes without touching any files
npx -y gigcraft-for-fiverr setup --harness all --with-skills --dry-run

# Apply for your preferred harness (claude | copilot | antigravity | codex | all)
npx -y gigcraft-for-fiverr setup --harness antigravity --scope global --with-skills
npx -y gigcraft-for-fiverr setup --harness copilot --scope workspace --with-skills
npx -y gigcraft-for-fiverr setup --harness claude --scope workspace --with-skills
npx -y gigcraft-for-fiverr setup --harness codex --scope global --with-skills
```

### Option B: Install Agent Skills Only via `skills.sh`

```bash
npx skills add abulhasanlakhani/gigcraft-for-fiverr
```

### Option C: 30-Second Test Drive (No Client Config Required)

Inspect all 6 companion tools and test inputs/outputs in a local browser UI using the official MCP Inspector (requires Node.js >= 20):

```bash
npx @modelcontextprotocol/inspector npx -y gigcraft-for-fiverr serve
```

---

## Manual MCP Client Configuration

### Claude Code / GitHub Copilot / Cursor (`.mcp.json` or `~/.copilot/mcp-config.json`)

```json
{
  "mcpServers": {
    "fiverr": {
      "type": "http",
      "url": "https://mcp.fiverr.com/mcp"
    },
    "gigcraft-for-fiverr": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "gigcraft-for-fiverr", "serve"]
    }
  }
}
```

### Antigravity (`~/.gemini/config/mcp_config.json`)

```json
{
  "mcpServers": {
    "fiverr": {
      "url": "https://mcp.fiverr.com/mcp"
    },
    "gigcraft-for-fiverr": {
      "command": "npx",
      "args": ["-y", "gigcraft-for-fiverr", "serve"]
    }
  }
}
```

### OpenAI Codex CLI (`~/.codex/config.toml`)

```toml
[mcp_servers.fiverr]
url = "https://mcp.fiverr.com/mcp"

[mcp_servers."gigcraft-for-fiverr"]
command = "npx"
args = ["-y", "gigcraft-for-fiverr", "serve"]
```

---

## Example Outputs

### Buyer Track — Deterministic Candidate Shortlist Export

| Seller | Status | Score | Price (USD) | Delivery | Level | Rating (Reviews) | Notes | Link |
| :--- | :--- | ---: | ---: | ---: | :--- | :--- | :--- | :--- |
| Alpha Dev (@dev_alpha) | shortlisted | 94.2 | $380 | 5d | top_rated_seller | 4.95 (140) | Strong Next.js + Stripe reviews | [Profile](https://www.fiverr.com/dev_alpha) |
| Beta Studio (@dev_beta) | contacted | 86.5 | $450 | 4d | level_two_seller | 4.90 (62) | Fast response (<1h) | [Profile](https://www.fiverr.com/dev_beta) |

### Seller Track — AI-Discoverability Snapshot Diff

```json
{
  "sellerUsername": "my_agency",
  "query": "Next.js performance optimization",
  "visibilityChange": "maintained_visible",
  "rankDelta": 2,
  "reviewCountDelta": 8,
  "priceDeltasUsd": { "basic": 30, "standard": 0, "premium": 50 },
  "summary": "Improved rank by +2 (#4 -> #2); reviews +8"
}
```

See [docs/examples.md](./docs/examples.md) for full copy-paste prompts across all 3 skills.

---

## Companion MCP Tools (6)

| Tool | Type | Purpose |
| :--- | :--- | :--- |
| `score_candidates` | Read-only | Deterministic 0–100 weighted rubric scoring across rating, reviews, price fit, delivery fit, seller level, and response time, with red-flag and missing-field reporting. |
| `manage_shortlist` | Stateful | `list_projects`, `list`, `upsert`, and `remove` buyer shortlist entries (`shortlisted`, `contacted`, `hired`, `rejected`) in atomic local JSON storage. |
| `analyze_pricing_benchmarks` | Read-only | Calculates `min`, `p25`, `median`, `mean`, `p75`, `p90`, `max` for Basic/Standard/Premium/Single tiers and positions a seller's price against market quartiles. |
| `record_audit_snapshot` | Stateful | Saves a timestamped snapshot of a seller's AI-search visibility, top-5 rank, tier prices, and competitors for a target query. |
| `diff_audit_snapshots` | Read-only | Compares two snapshots (by ID or latest two for a seller/query) to measure rank movement, visibility gain/loss, review growth, and competitor churn. |
| `export_report` | Read-only | Renders formula-safe CSV or GitHub-flavored Markdown reports for buyer shortlists or seller audit history directly as tool output. |

---

## Optional Streamable HTTP Mode

By default, `gigcraft-for-fiverr serve` runs over `stdio`. You can also run it locally over stateless Streamable HTTP (bound strictly to `127.0.0.1` by default):

```bash
npx -y gigcraft-for-fiverr serve --http --port 3845
# MCP endpoint:  POST http://127.0.0.1:3845/mcp
# Health check:  GET  http://127.0.0.1:3845/health
```

---

## Configuration & Extension Seams

- **Local Storage Location:** Defaults to your OS user-profile config directory (`%APPDATA%\gigcraft-for-fiverr\store.json` on Windows, `~/Library/Application Support/gigcraft-for-fiverr/store.json` on macOS, `~/.config/gigcraft-for-fiverr/store.json` on Linux). Override with `GIGCRAFT_DATA_DIR=/custom/path`.
- **Storage Adapter Seam (`src/storage/adapter.ts`):** `JsonStorageAdapter` uses zero native dependencies (atomic temp-file write + rename) and can be swapped for SQLite or a remote DB without modifying tool handlers.
- **Affiliate Adapter Seam (`src/affiliates/adapter.ts`):** Defaults to `NoopAffiliateAdapter` (passes verified `https://*.fiverr.com` URLs through untouched), ready for an Official Fiverr Affiliate API adapter in v2.

---

## Development & Contributing

See [ROADMAP.md](./ROADMAP.md), [CONTRIBUTING.md](./CONTRIBUTING.md), [SUPPORT.md](./SUPPORT.md), [SECURITY.md](./SECURITY.md), and [CHANGELOG.md](./CHANGELOG.md).

```bash
npm install
npm run lint
npm run typecheck
npm test
npm run build
npm run setup:dry-run
```

## License

MIT — see [LICENSE](./LICENSE).

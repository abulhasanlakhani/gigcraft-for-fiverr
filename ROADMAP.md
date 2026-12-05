# Roadmap — gigcraft-for-fiverr

> **Disclaimer:** `gigcraft-for-fiverr` is an **unofficial, independent** open-source toolkit and is **not affiliated with, endorsed by, or sponsored by Fiverr International Ltd.** Every current and planned feature strictly adheres to [`rules/AGENTS.md`](./rules/AGENTS.md) and [`AGENTS.md`](./AGENTS.md): zero scraping, zero outbound requests to `fiverr.com`, bounded single-session schemas (no bulk harvesting), zero competitor copy plagiarism, and zero third-party PII persistence.

Live tracking on GitHub: **[Project Board (#3)](https://github.com/users/abulhasanlakhani/projects/3)** · **[Milestones](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/milestones)** · **[Releases](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/releases)** · **[Epics (`type: epic`)](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues?q=is%3Aissue+is%3Aopen+label%3A%22type%3A+epic%22)** · **[All Open Issues](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues)**

---

## Release Sequence

```mermaid
flowchart LR
  M1["Milestone 1 (v0.2.1): GitHub Pages Hub (#19)"] --> M2A["Milestone 2 (v0.3.0): Core & Registry 5/5 (#24)"]
  M2A --> M2B["Milestone 2 (v0.3.0): Seller Growth Suite (#31)"]
  M2B --> M3["Milestone 3 (v0.4.0): MCP Apps Visual UI (#35)"]
  M3 --> M4["Milestone 4 (v0.5.0): Storage & Ecosystem Seams (#39)"]
```

### Priority Rubric
* **`P0` (Critical / Immediate):** Immediate release priorities, correctness fixes, security/governance hygiene, and registry-completeness items.
* **`P1` (High Impact):** Core release features with the highest buyer/seller value-to-effort ratio.
* **`P2` (Medium Impact):** Workflow, UX, and discoverability multipliers.
* **`P3` (Future Horizon):** Optional scale and ecosystem seams.

---

## Tier 0 (`v0.2.1`) — GitHub Pages Interactive Hub, Explainer Videos & Docs
* **Parent Epic:** [#19](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/19)
* **Milestone:** [v0.2.1 — GitHub Pages Interactive Hub](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/milestone/1)

| Issue | Priority | Effort | Audience | Summary |
| :--- | :---: | :---: | :---: | :--- |
| [#16](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/16) | **`P0`** | `M` | Buyer & Seller | ✅ Launch static GitHub Pages site (`abulhasanlakhani.github.io/gigcraft-for-fiverr`) with dedicated Buyer vs. Seller tracks & automated GitHub Actions deploy |
| [#17](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/17) | **`P1`** | `S` | Buyer & Seller | ✅ Add 100% browser-local **Interactive Setup & Prompt Builder** across Claude, Copilot, Antigravity, Codex, and Cursor |
| [#42](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/42) | **`P1`** | `L` | Buyer & Seller | ✅ Produce 3 animated explainer & demo videos (Hero + Buyer + Seller) with neural voiceover, SFX & synced WebVTT captions |
| [#18](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/18) | **`P2`** | `S` | Growth | ✅ Add synthetic visual report walkthroughs, OpenGraph social preview card, `sitemap.xml`, and `llms.txt` |

---

## Tier 1 Foundation — Core Accuracy, Snapshot Lifecycle & Security Hygiene (`v0.3.0`)
* **Parent Epic:** [#24](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/24)
* **Milestone:** [v0.3.0 — Seller Growth & Registry 5/5](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/milestone/2)

| Issue | Priority | Effort | Audience | Summary |
| :--- | :---: | :---: | :---: | :--- |
| [#20](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/20) | **`P0`** | `S` | Buyer & Seller | Emit `missing_skills(...)` flag in `score_candidates` whenever `requiredSkills` coverage `< 1.0` |
| [#21](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/21) | **`P0`** | `S` | Seller | Add `list` and `delete` lifecycle support for stored seller audit snapshots (Glama Completeness `4/5` → `5/5`) |
| [#22](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/22) | **`P0`** | `S` | Platform | Update `SECURITY.md` supported versions table and add linear-time (`O(n)` ReDoS-safe) HTML stripper |
| [#23](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/23) | **`P2`** | `S` | Platform | Sync native Antigravity plugin root `skills/` support alongside `.agents/skills/` |

---

## Tier 1 Flagship — Seller AI-Visibility, Gig Audit & Growth Suite (`v0.3.0`)
* **Parent Epic:** [#31](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/31)
* **Milestone:** [v0.3.0 — Seller Growth & Registry 5/5](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/milestone/2)

| Issue | Priority | Effort | Audience | Summary |
| :--- | :---: | :---: | :---: | :--- |
| [#25](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/25) | **`P1`** | `M` | Seller | Add `analyze_discoverability_matrix` MCP tool (bounded Share-of-AI-Voice %, filter-cliff detection & top rivals) |
| [#26](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/26) | **`P1`** | `M` | Seller | Add `audit_gig_listing` MCP tool (own-gig structure score, 3-tier price ladder ratios & skill-tag gap — zero competitor copy storage) |
| [#27](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/27) | **`P1`** | `M` | Seller & Buyer | Add `analyze_review_health` MCP tool (ephemeral 30d/90d velocity, repeat-buyer % & country mix — zero PII storage) |
| [#28](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/28) | **`P1`** | `S` | Seller | Add `gigcraft-gig-architect` Agent Skill (100% original gig & package blueprint builder from user's own skills/repo) |
| [#29](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/29) | **`P2`** | `S` | Seller | Upgrade `gigcraft-seller-audit` to orchestrate discoverability matrix, gig audit, and review health |
| [#30](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/30) | **`P2`** | `S` | Seller | Add bounded `gigcraft-niche-compare` workflow (2–4 explicit user-chosen service angles) |

---

## Tier 2 — Interactive MCP Apps Visual Scorecards (`v0.4.0`)
* **Parent Epic:** [#35](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/35)
* **Milestone:** [v0.4.0 — Interactive MCP Apps UI](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/milestone/3)

| Issue | Priority | Effort | Audience | Summary |
| :--- | :---: | :---: | :---: | :--- |
| [#32](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/32) | **`P2`** | `L` | Seller | Add MCP Apps `ui://` resource for Seller Audit & Pricing Quartile visual scorecard |
| [#33](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/33) | **`P2`** | `M` | Buyer | Add MCP Apps `ui://` resource for Buyer Candidate Comparison Matrix |
| [#34](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/34) | **`P3`** | `S` | Platform | Add automated CLI fallback & strict `Content-Security-Policy` security tests for MCP Apps resources |

---

## Tier 3 — Cross-Harness E2E, SQLite Storage & Ecosystem Seams (`v0.5.0`)
* **Parent Epic:** [#39](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/39)
* **Milestone:** [v0.5.0 — Storage & Ecosystem Seams](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/milestone/4)

| Issue | Priority | Effort | Audience | Summary |
| :--- | :---: | :---: | :---: | :--- |
| [#36](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/36) | **`P2`** | `S` | Platform | Verify and document live setup across Claude Code, GitHub Copilot, and OpenAI Codex CLI |
| [#37](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/37) | **`P3`** | `M` | Platform | Add optional Node 22+ built-in `node:sqlite` `StorageAdapter` implementation (zero native npm deps) |
| [#38](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/issues/38) | **`P3`** | `S` | Platform | Implement opt-in Official Fiverr Affiliate link adapter (`NoopAffiliateAdapter` remains strictly default) |

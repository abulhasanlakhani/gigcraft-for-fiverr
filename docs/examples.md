# GigCraft for Fiverr — Example Prompts & Workflows

These starter prompts work across **Claude**, **GitHub Copilot**, **Antigravity**, **OpenAI Codex**, and **Cursor** once both Fiverr's official MCP (`https://mcp.fiverr.com/mcp`) and `gigcraft-for-fiverr` are configured.

---

## 1. Buyer Track — End-to-End Freelancer Sourcing & Vetting (`gigcraft-talent-sourcing`)

**Prompt:**
> Find me 5 vetted Next.js + Stripe developers on Fiverr under $600 USD who can deliver within 7 days and speak English. Check their recent reviews for red flags, score them deterministically with quality weighted highest, save the top 3 to a shortlist called `stripe-checkout-v1`, and export a Markdown comparison table.

**What the agent runs automatically:**
1. `fiverr.find_freelancers` (with `budget: [0, 600]`, `delivery_time: 7`, `seller_language: ["en"]`)
2. `fiverr.get_seller_profile`, `fiverr.get_seller_reviews_summary`, `fiverr.list_seller_gigs`, `fiverr.list_seller_reviews` (`sort_by: "recent"`)
3. `gigcraft-for-fiverr.score_candidates` (Quality-First weights)
4. `gigcraft-for-fiverr.manage_shortlist` (`action: "upsert"`, `projectId: "stripe-checkout-v1"`)
5. `gigcraft-for-fiverr.export_report` (`reportType: "shortlist"`, `format: "markdown"`)

---

## 2. Seller Track — AI-Discoverability & Pricing Benchmark Audit (`gigcraft-seller-audit`)

**Prompt:**
> Audit my Fiverr profile `@your_username` for the buyer query "Next.js Core Web Vitals optimization for SaaS". Show whether I appear in the top 5 AI search results, benchmark my Basic/Standard/Premium prices against the top ranked competitors, save an audit snapshot, and tell me the top 3 edits to improve my AI ranking.

**What the agent runs automatically:**
1. `fiverr.get_seller_profile`, `fiverr.list_seller_gigs`, `fiverr.get_seller_reviews_summary`, `fiverr.list_seller_reviews`
2. `fiverr.find_freelancers` (buyer-perspective query probe)
3. `fiverr.list_seller_gigs` on top 3–5 ranked competitors
4. `gigcraft-for-fiverr.analyze_pricing_benchmarks` (calculates `min`, `p25`, `median`, `p75`, `p90`, `max`, and positioning band)
5. `gigcraft-for-fiverr.record_audit_snapshot` (and `diff_audit_snapshots` on repeat runs!)

---

## 3. Codebase-to-Brief — Turn Your Repo Into a Fiverr Brief (`gigcraft-brief-builder`)

**Prompt:**
> Inspect this repository and write a clear Fiverr project brief to hire a UI/UX designer to redesign our landing page in Figma. Include deliverables, out-of-scope boundaries, acceptance criteria, a 2-milestone breakdown for a USD 400–700 budget, and 4 screening questions — then ask if I want to search talent or hand it off to Mira.

**What the agent does:**
1. Reads local stack/context (`package.json`, README, components) without leaking any secrets or PII
2. Produces both a **Compact AI-Search Brief** (ready for `find_freelancers` / `talk_to_mira`) and a **Full Shareable Project Brief**
3. Optionally transitions straight into `gigcraft-talent-sourcing` or `fiverr.talk_to_mira` → `fiverr.take_brief_to_mira`

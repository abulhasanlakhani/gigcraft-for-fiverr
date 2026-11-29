# Seller AI-Discoverability Audit Methodology

## Why AI Buyers Differ from Traditional Fiverr Search
When buyers use Claude, ChatGPT, Copilot, Antigravity, or Codex with Fiverr's MCP server:
1. `find_freelancers` returns **at most 5 sellers per call** — ranking #6 effectively means zero visibility for that prompt.
2. Agents filter aggressively on **structured signals** (`seller_level`, `budget`, `delivery_time`, `seller_language`, `seller_location`, `responseTimeHours`, `rating.score`, `completedOrdersCount`).
3. Agents summarize sellers from `oneLinerTitle`, `skills`, gig titles/packages, and recent `list_seller_reviews` text. Vague buzzwords ("best quality 100% satisfaction") score poorly in LLM vetting compared to concrete deliverables, tech stacks, and turnaround guarantees.

## Optimization Checklist

### Discoverability (Getting into the Top 5)
- **Outcome + Stack Specificity:** Pair the business problem with exact tools/deliverables (e.g., *"Audit and fix Core Web Vitals on Next.js App Router"* instead of *"Fix website speed"*).
- **Filter Hygiene:** Ensure delivery times and tier prices realistically align with buyer expectations so hard filters (`delivery_time`, `budget`) do not exclude the gig.
- **Response Time:** Keeping `responseTimeHours <= 1–3h` strongly improves both Fiverr ranking and agent vetting rubrics.

### Package Tier Anchoring (Using `analyze_pricing_benchmarks`)
- **`below_p25`:** Risk of low-trust perception or unsustainable margins; consider raising Basic price or narrowing Basic scope to a crisp diagnostic/starter deliverable.
- **`value_band` (p25–median):** Strong conversion zone for growing Level 1 / Level 2 sellers; differentiate via faster delivery or clearer deliverables.
- **`above_median` (median–p75):** Sweet spot for established sellers with strong reviews (`>= 4.9`, 30+ reviews); ensure Standard tier delivers clear ROI over Basic.
- **`premium_band` (> p75):** Justify with explicit senior credentials, end-to-end ownership, source files, documentation, and post-delivery support.

### Review & Trust Hygiene
- Inspect the latest 10–20 reviews (`sort_by: "recent"`) for any recurring theme (communication lag, revision friction, unclear handoff) and address it explicitly in gig FAQs and order requirements.

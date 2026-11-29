---
name: gigcraft-brief-builder
description: >-
  Convert a codebase, feature idea, bug report, or business requirement into a
  clear, structured Fiverr project brief with deliverables, scope boundaries,
  acceptance criteria, budget range, and milestone breakdown — ready for
  `find_freelancers`, `talk_to_mira`, or direct posting on fiverr.com.
---

# GigCraft Project Brief Builder

Use this workflow when a user wants to outsource a task on Fiverr and needs a crisp, unambiguous brief before searching for talent or speaking with Mira.

## Step-by-Step Procedure

### 1. Gather Context (Inspect Local Workspace If Relevant)
If the user is outsourcing work tied to a local codebase or document (e.g., *"I need a designer for this landing page"* or *"Hire someone to build a Stripe webhook handler for this repo"*):
- Inspect relevant project files (`package.json`, README, key components/schemas) to extract the exact tech stack, versions, conventions, and constraints — without guessing.
- Never include secrets, API keys, private customer data, or internal credentials in the generated brief.

### 2. Clarify Only the Missing Decisions
Ask at most **2–3 short questions** if not already stated:
- Target budget range (USD) and desired deadline (days)
- Must-have vs. nice-to-have deliverables
- Access/handoff expectations (PR on a Git repo, Figma file, raw source assets, etc.)

### 3. Draft the Structured Brief
Use the template in [references/brief-template.md](./references/brief-template.md) to produce two outputs:
1. **Compact AI-Search Brief (2–4 sentences):** Optimized directly as the `brief` parameter for Fiverr MCP's `find_freelancers` or `talk_to_mira`.
2. **Full Shareable Project Brief (Markdown):** Ready to paste to a vetted seller or Mira on `fiverr.com`, including:
   - Goal & Context
   - Tech Stack / Format Requirements
   - Concrete Deliverables & Out-of-Scope Boundaries
   - Acceptance Criteria (Definition of Done)
   - Suggested Milestone Breakdown (for projects > $300)
   - 3–5 Screening Questions to ask shortlisted sellers before ordering

### 4. Offer Next Action
Ask whether the user wants to:
- Immediately search matching talent using `gigcraft-talent-sourcing` (`find_freelancers` + `score_candidates`), or
- Scope quotes and team options via `talk_to_mira`.

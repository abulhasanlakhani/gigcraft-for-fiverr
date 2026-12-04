# gigcraft-for-fiverr — Engineering & Security Rules

Always follow `./rules/AGENTS.md` plus these mandatory repository engineering constraints for every current and future feature:

1. **Fiverr ToS by Architecture:**
   - `gigcraft-for-fiverr` must make **zero outbound network requests** to `fiverr.com` or `mcp.fiverr.com` (no scraping, no proxying, no headless browsers, no credential/cookie storage).
   - Enforce strict upper bounds (`min`/`max`) in all Zod tool schemas so tools remain interactive, single-session helpers and cannot be abused for bulk harvesting or indexing.
   - Seller tools and `SKILL.md` prompts must never store, echo, or spin competitor gig copy, nor persist third-party review text or `reviewer_username` PII to disk.

2. **Defense-in-Depth Input & Output Hardening:**
   - Pass all untrusted marketplace strings/HTML through length limits, linear-time (ReDoS-safe) tag stripping, Unicode control/bidi removal, and prompt-injection sanitization (`src/security/sanitizer.ts`).
   - Allowlist external profile/gig links strictly to `https://*.fiverr.com` (`sanitizeFiverrUrl`) and neutralize spreadsheet formulas in all CSV exports.
   - Keep local persistence inside `GIGCRAFT_DATA_DIR` / user profile storage via atomic writes (`StorageAdapter`), bind `--http` to `127.0.0.1` by default, and never write arbitrary workspace files from read-only tools.

3. **Verification & Supply-Chain Gates:**
   - Every change must pass `npm run lint` (Biome), `npm run typecheck` (TypeScript strict), `npm test` (Vitest unit + sanitizer/injection tests), and `npm audit --audit-level=high`, while keeping `SECURITY.md` up to date.

# Contributing to gigcraft-for-fiverr

Thank you for your interest in contributing to **gigcraft-for-fiverr**!

## Project Principles (Non-Negotiable)

1. **Strictly ToS-Compliant:** This project pairs with Fiverr's official remote MCP server (`https://mcp.fiverr.com/mcp`) and never includes web scrapers, cookie/session automation, or reverse-engineered private endpoints.
2. **Trademark Hygiene:** Maintain clear non-affiliation wording — never imply official endorsement by Fiverr International Ltd.
3. **Security First:** Treat all external marketplace bios, gig descriptions, and reviews as untrusted text. Route text inputs through `src/security/sanitizer.ts` before storing or exporting.
4. **Cross-Harness Portability:** Changes to skills or manifests should work cleanly across Claude, GitHub Copilot, Antigravity, and OpenAI Codex.

## Local Development

Requirements: Node.js 20+

```bash
git clone https://github.com/abulhasanlakhani/gigcraft-for-fiverr.git
cd gigcraft-for-fiverr
npm install
npm run typecheck
npm test
npm run build
npm run setup:dry-run
```

## Submitting a Pull Request

1. Fork the repository and create a descriptive branch from `main` (e.g., `feat/my-improvement` or `fix/scoring-edge-case`).
2. Add or update unit/integration tests under `tests/` for any behavioral change.
3. Verify all checks pass locally:
   - `npm run typecheck`
   - `npm test`
   - `npm run build`
   - `npm run setup:dry-run`
4. Open a Pull Request targeting `main` and fill out the PR checklist.

## Code of Conduct

All contributors are expected to follow our [Code of Conduct](./CODE_OF_CONDUCT.md).

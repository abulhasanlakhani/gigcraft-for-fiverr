# Security Policy

## Supported Versions

Security fixes are applied to the current active release line (`0.2.x`) on the `main` branch.

| Version | Supported |
| :--- | :--- |
| `0.2.x` (`0.2.1` latest) | Yes |
| `< 0.2.0` (`0.1.x`) | No (upgrade to `>= 0.2.1`) |

## Security, Platform & Privacy Boundaries

- **Official Fiverr MCP Only (Zero Scraping or Bypassing):** `gigcraft-for-fiverr` makes zero outbound network requests to `fiverr.com` or `mcp.fiverr.com`, never scrapes pages or queries undocumented web APIs, and enforces strict upper bounds on all Zod tool schemas so workflows remain interactive and single-session (no bulk harvesting).
- **No Fiverr Credentials Stored:** `gigcraft-for-fiverr` never asks for, stores, or transmits Fiverr passwords, session cookies, or API keys, and performs no autonomous messaging, gig editing, or checkout actions.
- **Zero Competitor Plagiarism & Zero Third-Party PII Persistence:** Seller workflows and storage schemas never store or spin competitor gig copy, review prose, or buyer identities (`reviewer_username`) to disk or exported reports.
- **Linear-Time (`O(n)`) HTML & Untrusted Text Sanitization:** External marketplace text and HTML descriptions are processed via a non-backtracking `O(n)` state-machine HTML stripper (`stripHtmlLinear`), Unicode control/bidi spoofing removal, prompt-injection detection, strict `https://*.fiverr.com` URL allowlisting (`sanitizeFiverrUrl`), backslash-safe Markdown table escaping, and CSV formula neutralization.
- **Prototype-Safe Local Persistence:** Local JSON persistence (`JsonStorageAdapter`) rejects reserved prototype keys (`__proto__`, `constructor`, `prototype`), indexes shortlists via `Map`, and writes atomically (`0600` file mode) inside the user profile data directory (or `GIGCRAFT_DATA_DIR`).
- **Local Loopback Binding:** Optional Streamable HTTP mode (`--http`) binds strictly to `127.0.0.1` by default.
- **No Arbitrary Workspace Writes:** `export_report` returns Markdown/CSV directly as tool output rather than writing arbitrary paths on disk.
- **Self-Hosted Pages & Media Integrity:** The GitHub Pages hub enforces a strict `default-src 'none'` Content-Security-Policy (`style-src 'self'; img-src 'self'; media-src 'self'; script-src 'self'`, zero `unsafe-inline`, zero inline style attributes, and zero third-party video embeds or analytics trackers) and verifies SHA-256 checksums on release media assets during deployment.

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please use GitHub's private vulnerability reporting feature:
- Open a private advisory at [Security Advisories](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/security/advisories/new).

Please include:
- A clear description of the vulnerability and potential impact (e.g., prompt-injection bypass, ReDoS, prototype pollution, path traversal, CSV/Markdown injection, unsafe URL acceptance)
- Minimal steps to reproduce or a proof-of-concept test case
- Suggested remediation if you have one

You can expect an acknowledgement within 72 hours and coordinated disclosure once a fix is released.

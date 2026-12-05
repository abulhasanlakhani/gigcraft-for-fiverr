# Security Policy

## Supported Versions

Security fixes are applied to the latest release on the `main` branch.

| Version | Supported |
| :--- | :--- |
| `0.2.x` (`0.2.1` latest) | Yes |
| `0.1.x` | Security fixes only |

## Security Boundaries of This Project

- **No Fiverr Credentials Stored:** `gigcraft-for-fiverr` does not ask for, store, or transmit Fiverr passwords, session cookies, or API keys.
- **Untrusted Marketplace Text:** External seller profiles, gig descriptions, and reviews are sanitized against prompt-injection directives, control/bidi characters, unsafe non-Fiverr URLs, and CSV formula injection.
- **Local Loopback Binding:** Optional Streamable HTTP mode (`--http`) binds to `127.0.0.1` by default.
- **No Arbitrary Workspace Writes:** `export_report` returns Markdown/CSV directly as tool output rather than writing arbitrary paths on disk.
- **Self-Hosted Pages & Media Integrity:** The GitHub Pages hub enforces a strict `default-src 'none'` Content-Security-Policy (`style-src 'self'; img-src 'self'; media-src 'self'; script-src 'self'`, zero `unsafe-inline`, zero inline style attributes, and zero third-party video embeds or analytics trackers) and verifies SHA-256 checksums on release media assets during deployment.

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please use GitHub's private vulnerability reporting feature:
- Open a private advisory at [Security Advisories](https://github.com/abulhasanlakhani/gigcraft-for-fiverr/security/advisories/new).

Please include:
- A clear description of the vulnerability and potential impact (e.g., prompt-injection bypass, path traversal, CSV injection, unsafe URL acceptance)
- Minimal steps to reproduce or a proof-of-concept test case
- Suggested remediation if you have one

You can expect an acknowledgement within 72 hours and coordinated disclosure once a fix is released.

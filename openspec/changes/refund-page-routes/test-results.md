# Test Results — MAIN-06 + BLOG-17 (Refs #29)

## Before (live, Dec 31, 2026 ~1:38 PM ET)

- `GET /refund` → 200, title "JobHunter07 — Either Side Hunts. Neither Is Prey.", no refund text.
- `GET /support`, `GET /feedback` → 200 homepage.
- `GET /nonexistent-xyz-123` → 200 homepage (silent SPA fallback).
- `GET /privacy`, `GET /terms` → 200, correct titles (pattern to mirror).

## TDD red → green

`scripts/check_refund_routes.mjs` (26 assertions: refund page + verified
terms, badge rule, redirects, real 404, footer/sitemap/llms, wiring,
guardrails), wired into `npm run check` as `check:refund`.

- Red, against pre-fix site files: 21 FAIL / 5 PASS, exit 1.
- Green, against fixed files: 26/26 PASS, exit 0.

Note: full `npm run check` (theme/support-link/og/avatar/clarity/motion)
was not re-run locally this session; the new check is additive and the
site edits are footer-link-only on existing pages. Root repo has no
GitHub Actions workflows; Cloudflare Pages deploys from main.

## Visual compare

Refund + 404 rendered desktop (1440), iPad (820), phone (390), light and
dark (dark via forced media-query copy; headless shell ignores
prefers-color-scheme emulation). Compared against the /privacy + /terms
legal-page pattern and the design Storybook Landing/RefundPolicy mock:
same header band, wordmark/subline, 760px wrap, sage links, burnt-orange
subline, Title Case headings, footer row. No overflow at any width.
Divergence (deliberate): dark-mode variant added; privacy/terms predate it.
Shots in `assets/`. Brian iPad check is his.

## Live E2E (after deploy)

Recorded on issue #29 after merge + Cloudflare Pages deploy: status codes,
titles, and redirect targets for /refund, /support, /feedback, unknown
path, /, /privacy, /terms, /share/. Issue stays open for Brian + Tim.

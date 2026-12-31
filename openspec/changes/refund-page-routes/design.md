# Design — Refund Page + Named-Route Redirects + Real 404

Mock: design Storybook `Landing/RefundPolicy`
(design.jobhunter07.com repo, `src/stories/landing/RefundPolicy.stories.tsx`),
mirroring the shipped legal-page pattern (`/privacy`, `/terms`).

## Page pattern

Same shell as privacy/terms: white header band with compass logo +
JobHunter07 wordmark + "One-and-Done Matching" subline, 760px wrap,
Georgia serif body on `#F5F7F6`, sage `#446B54` links, burnt-orange
`#C75109` subline, Title Case headings, sentence-case body, footer link row
(48px targets). Added: `prefers-color-scheme: dark` variant (dark slate
surface, light text) so the page honors dark mode; privacy/terms predate it.

## Copy sources (verified only — nothing invented)

| Claim on page | Source |
| --- | --- |
| Badge $399/year; fail verification and cannot fix gaps in 30 days = full refund, no badge | Brian Dec 18 rule; live blog.jobhunter07.com/badge/ ("refunded in full", fix window) |
| Badge revoked for cause after passing = no refund | Live badge page revocation section + FAQ |
| Founding Member 7-day trial, card required, cancel before day 7 pay nothing | Live Terms + homepage pricing + llms.txt |
| Cancel anytime, keep access through paid period | Live Terms |
| Seekers free forever, never charged | Live Terms/Privacy/homepage |
| Ask via Support or brian@jobhunter07.com, first reply within 48 hours | Live Terms/Privacy |

Not stated (no verified source, flagged for Brian in issue #29): Supporter
$7 refund term, Founding paid-period refunds, refund timing/method.

## Routing

- Cloudflare Pages serves `site/refund.html` at `/refund` (same as
  `/privacy`, `/terms` today — verified live).
- `_redirects` gains two 301s: `/support`, `/feedback` to their canonical
  subdomains. Existing `www` rule untouched.
- `site/404.html` makes Pages return a real 404 for unknown paths instead
  of the 200 homepage fallback. The root site is static with no client-side
  routes (all internal links are real pages or subdomains), so nothing
  depends on the SPA fallback. `/share/` is a real directory and unaffected.

## Tests

`scripts/check_refund_routes.mjs`, wired into `npm run check` as
`check:refund`: refund page exists with badge/Founding/seeker terms and
canonical, redirects present, 404 page exists and is not the homepage,
footer links, sitemap + llms entries, no coin wording, zero not letter-o.
Red first, then green. Live E2E after deploy: status codes + titles +
redirect targets for `/refund`, `/support`, `/feedback`, unknown path,
`/`, `/privacy`, `/terms`, `/share/`.

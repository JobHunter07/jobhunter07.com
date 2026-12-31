# Refund Page + Named-Route Redirects + Real 404 (MAIN-06, BLOG-17)

Tim QA audit, Brian accepted the fix cycle Dec 31, 2026 1:37 PM ET.
GitHub issue: JobHunter07/jobhunter07.com#29 (stays open for Brian + Tim re-audit).

## Problem

Verified live Dec 31, 2026: `/refund`, `/support`, `/feedback`, and any
unknown path (e.g. `/nonexistent-xyz-123`) all return HTTP 200 with the
homepage. A seeker sent a refund or support link lands on marketing with no
explanation and assumes the policy does not exist. Meanwhile the Verified
Honest-Hiring Badge page (blog.jobhunter07.com/badge/) promises a $399/yr
full refund on failed verification (BLOG-17) with no refund policy page
behind it.

Root cause: the static site (`site/` copied to `dist/` for Cloudflare Pages)
has `privacy.html` and `terms.html` but no `refund.html` and no `404.html`;
`_redirects` only handles `www`. Pages falls back to `index.html` with 200
for every unknown path.

## Change

1. Real `/refund` page (`site/refund.html`), same pattern as `/privacy` and
   `/terms`, publishing only verified terms (see design.md for sources):
   badge $399/yr fail-and-cannot-fix-in-30-days full refund, no badge;
   badge revocation for cause, no refund; Founding Member cancel before
   day 7 pay nothing, cancel anytime keep access through the paid period;
   seekers free forever; how to ask (Support / brian@jobhunter07.com,
   first reply within 48 hours).
2. `_redirects`: `/support` → https://support.jobhunter07.com/ (301),
   `/feedback` → https://feedback.jobhunter07.com/ (301).
3. `site/404.html`: unknown routes return a real 404 page with helpful
   links, never silently render home.
4. Footer "Refund Policy" links on home, privacy, terms, refund, 404;
   sitemap + llms.txt entries.

## Non-goals / gaps for Brian (not invented)

- $7 one-time Supporter refund term: none found in root repo/site copy.
- Founding Member paid-period refunds beyond the verified cancel terms.
- Refund timing/method after approval.
- Badge criteria/price approval as published (pending Brian since Dec 18).
- Settings/DB: prices and terms are hard-coded in the static site today,
  same as privacy/terms; consume admin settings when that system lands
  (Brian Dec 24 rule). Noted, not blocking.
- No pricing/product changes, no email, app.jobhunter07.com untouched.

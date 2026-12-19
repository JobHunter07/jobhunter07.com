# Root Front Door Rescue — Dec 19, 2026

Brian approved L4 ("just ship it l4"), mockup-first waived for this change.

- Replaced the old generic root page (EXPLORE NOW -> app.jobhunter07.com, a dead 525, plus an unverified "Sarah M." testimonial) with a static One-and-Done Matching front door in `site/`, copied to `dist/` by `build.mjs`. The old React app source remains in the repo but is no longer built or served.
- Hero routes seekers to hunt.jobhunter07.com and Talent Hunters to bounty.jobhunter07.com; proof strip links Blog, the book, Slack, and Building In Public; Founding Member links to Bounty plans; $7 Supporter links to the live Stripe payment link from the blog sponsor page.
- SEO/agent layer: title, meta description, H1, lang, Open Graph/X cards with the compass mark, sitemap.xml, robots.txt, llms.txt.
- www.jobhunter07.com attached to this Pages project with a 301 to the root via `site/_redirects`. app.jobhunter07.com untouched.

# MAIN-05 — Consent Before Session Recording

Tim QA P0 MAIN-05: privacy policy disclosed Clarity session recordings
and GA4, but no consent banner was seen on any site. Brian locked
Dec 31, 2026 1:49 PM ET: consent banner/controls before session
recording, ID-only, no PII.

## Scope here
Root: consent.js asset, gated GA4/Clarity loader in index/share, footer Privacy Choices, privacy copy.

## Shared design
Granular categories (analytics vs session recording), both off by
default, Decline All / Save Choices / Accept All equal 48px targets,
choice versioned (`jh07.consent.v1`) in localStorage + first-party
`.jobhunter07.com` cookie, footer Privacy Choices reopens it.
Trackers load only after opt-in for their category; decline = no
GA4/Clarity network load. Automated/internal/preview/localhost and
DNT/GPC never load trackers. Design/Admin keep zero trackers.
Support/themes/feedback load no trackers (verified live + source);
feedback is hosted Fider and cannot inject scripts — N/A, documented
on the canonical issue. Issue stays OPEN for Tim re-audit.

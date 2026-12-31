# Consent Spec

## Requirement: No tracker before opt-in
GA4/beacon SHALL NOT load until analytics consent; Clarity SHALL NOT
load until recording consent. Decline SHALL produce no tracker
network requests.

## Requirement: Granular, equal, persisted, changeable
Analytics and recording SHALL be separate toggles, off by default.
Accept and decline SHALL be equally easy. The versioned choice
SHALL persist across visits and our subdomains, and SHALL be
changeable from a footer Privacy Choices control.

## Requirement: Exclusions preserved
Automated/headless, localhost, preview, internal, DNT and GPC
traffic SHALL NOT load trackers. Design/Admin SHALL keep zero
trackers.

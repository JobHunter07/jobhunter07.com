// MAIN-05 consent regression: no tracker auto-loads, banner + footer
// Privacy Choices present, choice versioned/persisted, privacy copy true.
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
const read = p => existsSync(new URL("../"+p, import.meta.url)) ? readFileSync(new URL("../"+p, import.meta.url), "utf8") : "";
let fail = 0; const t = (n, ok) => { console.log((ok?"PASS":"FAIL")+" "+n); if(!ok) fail++; };
const index = read("site/index.html"), share = read("site/share/index.html"), priv = read("site/privacy.html");
t("no gtag script tag auto-load (index)", !/<script[^>]+src="https:\/\/www\.googletagmanager\.com/.test(index));
t("no gtag script tag auto-load (share)", !/<script[^>]+src="https:\/\/www\.googletagmanager\.com/.test(share));
t("consent.js loaded (index)", index.includes('src="/consent.js"'));
t("tracker gated on consent (index)", /trackerAllowed\('analytics'\)/.test(index) && /trackerAllowed\('recording'\)/.test(index));
t("footer Privacy Choices (index)", index.includes("data-jh07-consent-open") && index.includes("Privacy Choices"));
t("privacy copy: choice before load", /only (load|run)[^.]*after you/i.test(priv) && /Privacy Choices/.test(priv));
const consent = read("site/consent.js");
t("consent versioned key", consent.includes("jh07.consent.v1") && consent.includes("CONSENT_VERSION = 1"));
t("granular categories", consent.includes("data-jh07-consent-analytics") && consent.includes("data-jh07-consent-recording"));
t("accept/decline equally present", consent.includes("Accept All") && consent.includes("Decline All") && consent.includes("Save Choices"));
t("48px targets", consent.includes("min-height:48px"));
t("exclusions preserved", /webdriver/.test(consent) && /pages\.dev/.test(consent) && /jh07_internal/.test(consent));
t("DNT/GPC honored", /doNotTrack/.test(consent) && /globalPrivacyControl/.test(consent));
const req = createRequire(import.meta.url);
try {
  const c = req("../site/consent.js");
  t("parse valid", c.parseConsent(JSON.stringify({version:1,analytics:true,recording:false}))?.analytics === true);
  t("parse wrong version rejected", c.parseConsent(JSON.stringify({version:99,analytics:true,recording:true})) === null);
  t("parse garbage rejected", c.parseConsent("nope") === null);
  t("cookie roundtrip shape", c.consentFromCookie("jh07-consent="+encodeURIComponent(JSON.stringify({version:1,analytics:false,recording:true})))?.recording === true);
} catch (e) { t("consent module loads: "+e.message, false); }
console.log(fail ? `\n${fail} FAIL` : "\nALL PASS"); process.exit(fail?1:0);

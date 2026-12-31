// Regression: MAIN-06 + BLOG-17 (Tim QA, Refs #29) — /refund real page,
// /support + /feedback 301 redirects, unknown routes real 404, never home.
import { readFileSync, existsSync } from "node:fs";
const read = p => existsSync(new URL("../" + p, import.meta.url)) ? readFileSync(new URL("../" + p, import.meta.url), "utf8") : "";
const refund = read("site/refund.html"), notFound = read("site/404.html");
const redirects = read("site/_redirects"), html = read("site/index.html");
const priv = read("site/privacy.html"), terms = read("site/terms.html");
const sm = read("site/sitemap.xml"), llms = read("site/llms.txt"), pkg = read("package.json");
let fail = 0; const t = (name, ok) => { console.log((ok ? "PASS" : "FAIL") + " " + name); if (!ok) fail++; };
// /refund page exists and is not the homepage
t("refund page exists", refund.length > 0);
t("refund title", /<title>Refund Policy — JobHunter07<\/title>/.test(refund));
t("refund canonical", refund.includes('rel="canonical" href="https://jobhunter07.com/refund"'));
t("refund not homepage", !/Either Side Hunts\. Neither Is Prey\.<\/title>/.test(refund));
// verified terms only
t("badge $399/yr", /\$399/.test(refund) && /Verified Honest-Hiring Badge/.test(refund));
t("badge fail+30 days full refund no badge", /fail verification/i.test(refund) && /30 days/.test(refund) && /refund you in full/i.test(refund) && /no badge is issued/i.test(refund));
t("badge revocation no refund", /revocation/i.test(refund) && /not refunded/i.test(refund));
t("founding cancel before day 7 pay nothing", /cancel before day 7 and you pay nothing/i.test(refund));
t("founding cancel anytime keep access", /cancel anytime/i.test(refund) && /through the period you paid for/i.test(refund));
t("seekers free forever", /free forever/i.test(refund));
t("how to ask support+email+48h", /href="https:\/\/support\.jobhunter07\.com\//.test(refund) && refund.includes("brian@jobhunter07.com") && /48 hours/.test(refund));
t("dark mode variant", /prefers-color-scheme:\s*dark/.test(refund));
// redirects: named routes to canonical subdomains, www rule kept
t("redirect /support 301", /^\/support\s+https:\/\/support\.jobhunter07\.com\/\s+301$/m.test(redirects));
t("redirect /feedback 301", /^\/feedback\s+https:\/\/feedback\.jobhunter07\.com\/\s+301$/m.test(redirects));
t("redirect www kept", redirects.includes("https://www.jobhunter07.com/* https://jobhunter07.com/:splat 301"));
// real 404, helpful, not homepage
t("404 page exists", notFound.length > 0);
t("404 says not found", /not found/i.test(notFound));
t("404 not homepage", !/Either Side Hunts\. Neither Is Prey\.<\/title>/.test(notFound) && !/Example Match Card/.test(notFound));
t("404 helpful links", notFound.includes('href="/"') && /href="https:\/\/support\.jobhunter07\.com\//.test(notFound) && notFound.includes('href="/refund"'));
// discoverability
t("footer refund link home", html.includes('href="/refund"'));
t("footer refund link privacy+terms", priv.includes('href="/refund"') && terms.includes('href="/refund"'));
t("sitemap refund", /<loc>https:\/\/jobhunter07\.com\/refund<\/loc>/.test(sm));
t("llms refund", /^- Refund Policy: https:\/\/jobhunter07\.com\/refund$/m.test(llms));
t("wired into npm run check", pkg.includes("check_refund_routes.mjs") && /"check":[^}]*check:refund/.test(pkg));
// guardrails
t("zero not letter-o", !/JobHuntero7/.test(refund + notFound));
t("no coins", !/\bcoins?\b/i.test(refund + notFound));
console.log(fail ? `\n${fail} FAIL` : "\nALL PASS"); process.exit(fail ? 1 : 0);

// Regression: Brian Dec 24 root clarity items 1,3,4,5,6,7 (item 2 rename SKIPPED by Brian).
import { readFileSync, existsSync } from "node:fs";
const read=p=>existsSync(new URL("../"+p,import.meta.url))?readFileSync(new URL("../"+p,import.meta.url),"utf8"):"";
const html=read("site/index.html"), share=read("site/share/index.html"), llms=read("site/llms.txt");
const priv=read("site/privacy.html"), terms=read("site/terms.html"), sm=read("site/sitemap.xml");
let fail=0; const t=(name,ok)=>{console.log((ok?"PASS":"FAIL")+" "+name); if(!ok)fail++};
// 1 plain line near top (before main buttons)
t("1 plain line", html.includes("Job matching with pay shown up front and replies within 48 hours. Free for job seekers.") && html.indexOf("Job matching with pay shown") < html.indexOf("I'm Hunting For Work"));
// 2 skipped: menu labels unchanged
t("2 skipped Hunt/Bounty labels stay", />Hunt<\/a>/.test(html) && />Bounty<\/a>/.test(html));
// 3 no 'pay up front' in descriptions anywhere public
t("3 no pay-up-front wording", !/pay up front/i.test(html+share+llms));
t("3 pay shown wording in meta", /name="description"[^>]*pay shown up front/.test(html) && /og:description"[^>]*pay shown up front/.test(html) && /twitter:description"[^>]*pay shown up front/.test(html));
// 4 labelled example card near buttons + honest zero, no invented figures
t("4 example match card labelled", /Example Match Card/.test(html) && /sample data/i.test(html) && /Fit Score 86/.test(html) && html.indexOf("Example Match Card") < html.indexOf("How The Hunt Works"));
t("4 honest zeros", /Founding Members: 0/.test(html) && /Revenue: \$0/.test(html));
// 5 Fit Score explainer
for(const s of ["Gap Coverage","40","Skill Depth","Seniority","Preferences","Availability","80 or better","65–79","below 65","nobody reaches 80","no card is forced","stays open"])
  t("5 fit: "+s, html.toLowerCase().includes(s.toLowerCase()));
// 6 pricing lead + terms visible, cohorts secondary
t("6 pricing lead", html.includes("7 days free, then $50/month"));
t("6 card+cancel visible", /card required/i.test(html) && /cancel before day 7 and pay nothing/i.test(html));
t("6 cohorts secondary accurate", /\$75/.test(html) && /locked for life/i.test(html) && html.indexOf("7 days free, then $50/month") < html.indexOf("$75"));
// 7 privacy/terms pages + footer links + sitemap
t("7 privacy page", /Privacy Policy/.test(priv) && /Clarity/.test(priv) && /no phone/i.test(priv));
t("7 terms page", /Terms/.test(terms) && /free forever/i.test(terms) && /7-day free trial/i.test(terms));
t("7 footer links", html.includes('href="/privacy"') && html.includes('href="/terms"'));
t("7 sitemap", sm.includes("https://jobhunter07.com/privacy") && sm.includes("https://jobhunter07.com/terms"));
// guardrails
t("zero not letter-o", !/JobHuntero7/.test(html+priv+terms));
t("no coins", !/\bcoins?\b/i.test(html));
console.log(fail?`\n${fail} FAIL`:"\nALL PASS"); process.exit(fail?1:0);

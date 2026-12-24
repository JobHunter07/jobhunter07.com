// Avatar chip gate (Refs #23): signed-in header must render Hunt-style chip.
import { readFileSync, existsSync } from "node:fs";
const sso = readFileSync("site/sso.js", "utf8");
const idx = readFileSync("site/index.html", "utf8");
let fail = 0;
const need = (label, ok) => { console.log((ok ? "ok  " : "FAIL") + " " + label); if (!ok) fail++; };
need("reads avatar_url/picture from user_metadata", /avatar_url/.test(sso) && /meta\.picture/.test(sso));
need("renders avatar img with referrerpolicy=no-referrer", /referrerpolicy/.test(sso) && /no-referrer/.test(sso));
need("avatar img has alt text", /profile photo/.test(sso));
need("initials fallback (sage #446B54 circle)", /initials/.test(sso) && /#446[bB]54/.test(sso) && /border-radius:50%/.test(sso));
need("broken-image fallback via onerror", /onerror/.test(sso));
need("48px touch target", /min-height:48px/.test(sso));
need("chevron + menu kept", /aria-haspopup/.test(sso) && /expand|chevron|svg/.test(sso));
const csp = (idx.match(/Content-Security-Policy[^>]*/i) || [""])[0] +
  (existsSync("site/_headers") ? readFileSync("site/_headers", "utf8") : "");
need("CSP allows avatar host (or no CSP)", !/img-src/.test(csp) || /googleusercontent/.test(csp));
process.exit(fail ? 1 : 0);

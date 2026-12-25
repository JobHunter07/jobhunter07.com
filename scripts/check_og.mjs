// OG/Twitter media gate (Dec 24, 2026): tweet preview was logo-only/pale.
// The share card must be the versioned v3 image (cache-busts X/OG caches),
// declared 1200x630 with alt text, and the file on disk must really be
// 1200x630 and under 300KB so previews render fast and uncropped.
import { readFileSync, existsSync, statSync } from 'node:fs';
const html = readFileSync('site/index.html', 'utf8');
const IMG = 'site/og-root-v3.png';
const URL_ = 'https://jobhunter07.com/og-root-v3.png';
const ALT = 'JobHunter07 — Either Side Hunts. Neither Is Prey. Pay shown up front, five hard gates, a 48-hour reply clock, $0 for seekers.';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const meta = (attr, name) => {
  const m = html.match(new RegExp(`<meta[^>]*${attr}=["']${name.replace(/[:]/g, '\\:')}["'][^>]*content=["']([^"']*)["']`))
        || html.match(new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*${attr}=["']${name.replace(/[:]/g, '\\:')}["']`));
  return m ? m[1] : null;
};
ok(meta('property', 'og:image') === URL_, `og:image is versioned v3 URL ${URL_} (got ${meta('property', 'og:image')})`);
ok(meta('property', 'og:image:width') === '1200', `og:image:width 1200 (got ${meta('property', 'og:image:width')})`);
ok(meta('property', 'og:image:height') === '630', `og:image:height 630 (got ${meta('property', 'og:image:height')})`);
ok(meta('property', 'og:image:alt') === ALT, 'og:image:alt describes the v3 card');
ok(meta('name', 'twitter:card') === 'summary_large_image', `twitter:card summary_large_image (got ${meta('name', 'twitter:card')})`);
ok(meta('name', 'twitter:image') === URL_, `twitter:image is versioned v3 URL (got ${meta('name', 'twitter:image')})`);
ok(meta('name', 'twitter:image:alt') === ALT, 'twitter:image:alt describes the v3 card');
ok(existsSync(IMG), `${IMG} exists`);
if (existsSync(IMG)) {
  const buf = readFileSync(IMG);
  const isPng = buf.length > 24 && buf.toString('ascii', 1, 4) === 'PNG';
  ok(isPng, `${IMG} is a PNG`);
  if (isPng) {
    const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    ok(w === 1200 && h === 630, `${IMG} is 1200x630 (got ${w}x${h})`);
  }
  const size = statSync(IMG).size;
  ok(size < 300 * 1024, `${IMG} under 300KB (got ${size} bytes)`);
}
if (fail) { console.error(`check_og: ${fail} failure(s)`); process.exit(1); }
console.log('check_og: all ok');

// X cache QA (Dec 24): X caches card ~7d keyed to canonical og:url and
// strips utm_*, so query variants reuse the old card. /share/ is a
// never-seen path whose og:url is itself, forcing a fresh crawl.
const sharePath='site/share/index.html';
ok(existsSync(sharePath), `${sharePath} exists (fresh X cache key)`);
if (existsSync(sharePath)) {
  const sh=readFileSync(sharePath,'utf8');
  const sm=(a,n)=>{const m=sh.match(new RegExp(`<meta[^>]*${a}=["']${n.replace(/:/g,'\\:')}["'][^>]*content=["']([^"']*)["']`));return m?m[1]:null;};
  ok(sm('property','og:url')==='https://jobhunter07.com/share/', `share og:url is /share/ (got ${sm('property','og:url')})`);
  ok(sm('property','og:image')===URL_, 'share og:image is v3');
  ok(sm('name','twitter:image')===URL_, 'share twitter:image is v3');
  ok(sh.includes('<link rel="canonical" href="https://jobhunter07.com/">'), 'share canonical points home (SEO)');
  ok((sh.match(/property="og:image"/g)||[]).length===1, 'share exactly one og:image');
}
ok((html.match(/property="og:image"/g)||[]).length===1, 'home exactly one og:image');
if (fail) { console.error(`check_og: ${fail} failure(s) after share checks`); process.exit(1); }

// OG/Twitter media gate (Dec 24, 2026): tweet preview was logo-only/pale.
// The share card must be the versioned v2 image (cache-busts X/OG caches),
// declared 1200x630 with alt text, and the file on disk must really be
// 1200x630 and under 300KB so previews render fast and uncropped.
import { readFileSync, existsSync, statSync } from 'node:fs';
const html = readFileSync('site/index.html', 'utf8');
const IMG = 'site/og-root-v2.png';
const URL_ = 'https://jobhunter07.com/og-root-v2.png';
const ALT = 'JobHunter07 — Either Side Hunts. Neither Is Prey. Pay up front, five hard gates, a 48-hour reply clock, $0 for seekers.';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const meta = (attr, name) => {
  const m = html.match(new RegExp(`<meta[^>]*${attr}=["']${name.replace(/[:]/g, '\\:')}["'][^>]*content=["']([^"']*)["']`))
        || html.match(new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*${attr}=["']${name.replace(/[:]/g, '\\:')}["']`));
  return m ? m[1] : null;
};
ok(meta('property', 'og:image') === URL_, `og:image is versioned v2 URL ${URL_} (got ${meta('property', 'og:image')})`);
ok(meta('property', 'og:image:width') === '1200', `og:image:width 1200 (got ${meta('property', 'og:image:width')})`);
ok(meta('property', 'og:image:height') === '630', `og:image:height 630 (got ${meta('property', 'og:image:height')})`);
ok(meta('property', 'og:image:alt') === ALT, 'og:image:alt describes the v2 card');
ok(meta('name', 'twitter:card') === 'summary_large_image', `twitter:card summary_large_image (got ${meta('name', 'twitter:card')})`);
ok(meta('name', 'twitter:image') === URL_, `twitter:image is versioned v2 URL (got ${meta('name', 'twitter:image')})`);
ok(meta('name', 'twitter:image:alt') === ALT, 'twitter:image:alt describes the v2 card');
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

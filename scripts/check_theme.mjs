// Theme application gate (plans#11 Lane C): tokens, loader, Settings deep-link,
// contrast >=4.5:1 on default preset text pairs, zero-regression defaults.
import { readFileSync } from 'node:fs';
const site = process.argv[2]; // hunt|bounty|root
const idx = site === 'root' ? 'site/index.html' : 'index.html';
const cssFile = site === 'root' ? 'site/index.html' : 'src/index.css';
const appFile = site === 'hunt' ? 'src/App.jsx' : site === 'bounty' ? 'src/App.tsx' : 'site/index.html';
const html = readFileSync(idx, 'utf8'), css = readFileSync(cssFile, 'utf8'), app = readFileSync(appFile, 'utf8');
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
// loader pre-paint in head, resolve contract, cache, fallback
ok(html.indexOf('__jhTheme') > -1 && html.indexOf('__jhTheme') < html.indexOf('</head>'), 'loader inline in <head> (pre-paint)');
ok(html.includes('themes.jobhunter07.com/api/theme/resolve?site=' + site), 'resolve endpoint for site');
ok(html.includes('jh-theme-v1:'), 'localStorage cache');
ok(html.includes('4.5'), 'contrast guard 4.5');
// tokens defined with current-look defaults
const defaults = site === 'root'
  ? { '--jh-canvas': '#eef3ee', '--jh-card': '#ffffff', '--jh-ink': '#152A1F', '--jh-cta': '#C75109', '--jh-sage': '#446B54' }
  : { '--jh-canvas': '#FAF6EE', '--jh-card': '#FFFDF8', '--jh-ink': '#22301F', '--jh-cta': '#B96A32', '--jh-secondary': '#446B54', '--jh-ochre': '#C9932B' };
for (const [k, v] of Object.entries(defaults))
  ok(new RegExp(k + '\\s*:\\s*' + v, 'i').test(css), `default ${k}=${v} (current look)`);
for (const k of ['--jh-recessed','--jh-border','--jh-muted','--jh-plum','--jh-radius'])
  ok(css.includes(k + ':'), `token ${k} defined`);
// existing vars consume tokens (theme actually flows)
ok(/--(cream|sage-pale)\s*:\s*var\(--jh-canvas\)/.test(css), 'canvas var -> --jh-canvas');
ok(/--(ink)\s*:\s*var\(--jh-ink\)/.test(css), 'ink var -> --jh-ink');
// Settings -> Theme deep-link
ok(app.includes('https://themes.jobhunter07.com'), 'Settings Theme deep-link to hub');
// contrast math on defaults
const lum = h => { h = h.slice(1); const v = [0,2,4].map(i => { const c = parseInt(h.substr(i,2),16)/255; return c <= 0.03928 ? c/12.92 : ((c+0.055)/1.055)**2.4; }); return .2126*v[0]+.7152*v[1]+.0722*v[2]; };
const ratio = (a,b) => { const x=lum(a),y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
const muted = (css.match(/--jh-muted\s*:\s*(#[0-9a-fA-F]{6})/) || [])[1];
ok(ratio(defaults['--jh-ink'], defaults['--jh-canvas']) >= 4.5, 'ink/canvas >= 4.5');
ok(muted && ratio(muted, defaults['--jh-canvas']) >= 4.5, `muted/canvas >= 4.5 (${muted})`);
process.exit(fail ? 1 : 0);

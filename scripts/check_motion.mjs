// Motion contract (Refs #27): tokens, reduced-motion, count-once proof number.
import { readFileSync } from 'node:fs';
const html=readFileSync('site/index.html','utf8'); let fail=0;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c)fail++;};
for(const t of ['--jh-ease-trail-out:cubic-bezier(0.22,1,0.36,1)','--jh-dur-fast:120ms','--jh-dur-base:200ms','--jh-dur-slow:320ms','font-variant-numeric:tabular-nums','data-motion-count="86"','prefers-reduced-motion','IntersectionObserver']) ok(html.includes(t),'root '+t);
ok(!html.includes('liquid-glass'),'no liquid-glass');
process.exit(fail?1:0);

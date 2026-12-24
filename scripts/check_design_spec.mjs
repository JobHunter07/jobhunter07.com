// Six-systems design spec gate (jobhunter07.com#18, Refs design#22).
import { readFileSync } from 'node:fs';
const html = readFileSync('site/index.html','utf8');
let fail=0; const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m); if(!c)fail++;};
ok(/--jh-cta:\s*#C75109/i.test(html),'cta #C75109');
ok(!/#B96A32/i.test(html),'no #B96A32');
ok(/--jh-sage:\s*#446B54/i.test(html),'sage #446B54');
ok(html.includes("font-family:'DM Serif Display'")&&html.includes('data:font/woff2'),'DM Serif vendored inline');
ok(html.includes("font-family:'DM Sans'")&&html.includes('data:font/woff2'),'DM Sans vendored inline');
ok(/h1,h2,h3\{font-family:var\(--jh-font-display\)/.test(html),'headings DM Serif token');
ok(html.includes("'Material Symbols Rounded'")&&html.includes('material-symbols-rounded'),'Material Rounded vendored');
ok(!/fonts\.googleapis|JetBrains|mono/i.test(html),'no runtime font / mono kickers');
ok(/\.header-in img\{width:44px;height:44px/.test(html),'logo standard 44px dark square');
ok(/--jh-radius-control:12px/.test(html)&&/--jh-radius-card:16px/.test(html),'button r12 card r16 tokens');
ok(/--jh-target-min:48px/.test(html)&&/--jh-target-primary:56px/.test(html),'touch 48/56 tokens');
ok(/--jh-space-4:16px/.test(html)&&/--jh-space-12:48px/.test(html),'spacing scale tokens');
ok(!/(padding|margin|gap)[^;{}]*[:\s](10|14|18|22|26|30|34|38|42|52)px/.test(html),'no off-scale layout spacing');
ok(html.includes('__jhTheme')&&html.includes('/sso.js'),'theme loader + SSO intact');
if(fail){console.error(`check_design_spec: ${fail} failure(s)`);process.exit(1);}
console.log('check_design_spec: all ok');

// Support entry link gate (jobhunter07.com#12, Support ticket #30): the root
// front door must link support.jobhunter07.com in header nav and footer,
// next to Feedback/Slack. Bounty already has the footer Support link.
import { readFileSync } from 'node:fs';
const html = readFileSync('site/index.html', 'utf8');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const links = html.match(/https:\/\/support\.jobhunter07\.com\//g) || [];
ok(links.length >= 2, `support link in header + footer (found ${links.length}, need >=2)`);
ok(/>Support</.test(html), 'visible Support link text');
if (fail) { console.error(`check_support_link: ${fail} failure(s)`); process.exit(1); }
console.log('check_support_link: all ok');

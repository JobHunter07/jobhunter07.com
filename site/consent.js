/* JobHunter07 consent (MAIN-05, Brian Dec 31 2026): granular opt-in
 * BEFORE any tracker loads. Analytics (GA4 + Cloudflare beacon) and
 * session recording (Microsoft Clarity) are separate categories;
 * accept and decline are equally easy; the choice is versioned and
 * persisted in localStorage plus a first-party cookie on
 * .jobhunter07.com so it travels across our own subdomains.
 * ID-only, no PII: this file sends nothing anywhere.
 * Automated/internal/preview/localhost traffic never sees the banner
 * and never loads trackers (Dec 22 exclusion, preserved).
 * Do Not Track / Global Privacy Control = declined, no banner. */
var CONSENT_VERSION = 1;
var CONSENT_KEY = 'jh07.consent.v1';
var CONSENT_COOKIE = 'jh07-consent';

function parseConsent(raw) {
  if (!raw) return null;
  try {
    var v = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!v || v.version !== CONSENT_VERSION) return null;
    if (typeof v.analytics !== 'boolean' || typeof v.recording !== 'boolean') return null;
    return { version: CONSENT_VERSION, analytics: v.analytics, recording: v.recording, ts: v.ts || null };
  } catch (e) { return null; }
}

function consentFromCookie(cookieString) {
  if (!cookieString) return null;
  var parts = String(cookieString).split(';');
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i].trim();
    if (p.indexOf(CONSENT_COOKIE + '=') === 0) {
      try { return parseConsent(decodeURIComponent(p.slice(CONSENT_COOKIE.length + 1))); }
      catch (e) { return null; }
    }
  }
  return null;
}

function readConsent() {
  if (typeof window === 'undefined') return null;
  try {
    var fromStore = parseConsent(window.localStorage.getItem(CONSENT_KEY));
    if (fromStore) return fromStore;
  } catch (e) { /* storage unavailable */ }
  try { return consentFromCookie(document.cookie); } catch (e) { return null; }
}

function hasConsent(category) {
  var c = readConsent();
  return Boolean(c && c[category] === true);
}

function saveConsent(choice) {
  var record = {
    version: CONSENT_VERSION,
    analytics: Boolean(choice && choice.analytics),
    recording: Boolean(choice && choice.recording),
    ts: new Date().toISOString(),
  };
  try { window.localStorage.setItem(CONSENT_KEY, JSON.stringify(record)); } catch (e) { /* ignore */ }
  try {
    var host = window.location.hostname || '';
    var domain = host === 'jobhunter07.com' || host.endsWith('.jobhunter07.com')
      ? '; Domain=.jobhunter07.com' : '';
    document.cookie = CONSENT_COOKIE + '=' + encodeURIComponent(JSON.stringify(record)) +
      '; Path=/; Max-Age=' + (180 * 24 * 60 * 60) + '; SameSite=Lax' + domain +
      (window.location.protocol === 'https:' ? '; Secure' : '');
  } catch (e) { /* ignore */ }
  try {
    window.dispatchEvent(new CustomEvent('jh07-consent', { detail: record }));
  } catch (e) { /* ignore */ }
  return record;
}

function automatedTraffic() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return true;
  try {
    if (new URLSearchParams(window.location.search).get('internal') === '1')
      window.localStorage.setItem('jh07_internal', '1');
    if (window.localStorage.getItem('jh07_internal') === '1') return true;
  } catch (e) { /* storage unavailable */ }
  if (navigator.webdriver) return true;
  if (/HeadlessChrome|Playwright|Puppeteer/i.test(navigator.userAgent || '')) return true;
  var host = window.location.hostname || '';
  return host === 'localhost' || host === '127.0.0.1' ||
    host.endsWith('.pages.dev') || host.endsWith('.workers.dev');
}

function optedOutSignal() {
  if (typeof navigator === 'undefined') return false;
  var dnt = [navigator.doNotTrack,
    typeof window !== 'undefined' ? window.doNotTrack : undefined,
    navigator.msDoNotTrack];
  if (dnt.some(function (s) { return s === '1' || s === 'yes' || s === true; })) return true;
  return navigator.globalPrivacyControl === true;
}

/* Trackers may load only when the visitor opted in to that category
 * and no exclusion/opt-out signal applies. */
function trackerAllowed(category) {
  return hasConsent(category) && !automatedTraffic() && !optedOutSignal();
}

function shouldShowBanner() {
  return !automatedTraffic() && !optedOutSignal() && !readConsent();
}

var bannerEl = null;

function closeBanner() {
  if (bannerEl && bannerEl.parentNode) bannerEl.parentNode.removeChild(bannerEl);
  bannerEl = null;
}

function openConsent() {
  if (typeof document === 'undefined') return null;
  closeBanner();
  var current = readConsent() || { analytics: false, recording: false };
  var wrap = document.createElement('div');
  wrap.className = 'jh07-consent';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'false');
  wrap.setAttribute('aria-labelledby', 'jh07-consent-title');
  wrap.innerHTML =
    '<style>' +
    '.jh07-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:640px;margin:0 auto;' +
    'background:#fff;color:#18261E;border:2px solid #C9DCCF;border-top:6px solid #446B54;border-radius:16px;' +
    'padding:20px 22px;box-shadow:0 12px 40px rgba(24,38,30,.25);font-family:"DM Sans",system-ui,sans-serif;font-size:16px;line-height:1.5}' +
    '.jh07-consent h2{font-family:Georgia,"DM Serif Display",serif;font-size:24px;line-height:1.25;margin:0 0 8px}' +
    '.jh07-consent p{margin:0 0 12px}' +
    '.jh07-consent label{display:flex;gap:12px;align-items:flex-start;min-height:48px;padding:10px 12px;' +
    'border:1px solid #C9DCCF;border-radius:12px;margin:0 0 10px;cursor:pointer}' +
    '.jh07-consent input[type=checkbox]{width:24px;height:24px;min-width:24px;margin-top:2px;accent-color:#446B54}' +
    '.jh07-consent .jh07-consent-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}' +
    '.jh07-consent button{flex:1 1 150px;min-height:48px;border-radius:12px;border:2px solid #446B54;' +
    'background:#fff;color:#18261E;font:inherit;font-weight:700;cursor:pointer;padding:10px 14px}' +
    '.jh07-consent button.jh07-consent-accept{background:#446B54;color:#fff}' +
    '.jh07-consent button:focus-visible,.jh07-consent input:focus-visible{outline:3px solid #C75109;outline-offset:2px}' +
    '.jh07-consent .jh07-consent-note{font-size:14px;color:#5B6B62;margin:10px 0 0}' +
    '.jh07-consent a{color:#446B54;font-weight:700}' +
    '@media (prefers-color-scheme:dark){.jh07-consent{background:#18261E;color:#F5F7F6;border-color:#446B54}' +
    '.jh07-consent label{border-color:#446B54}.jh07-consent button{background:#18261E;color:#F5F7F6}' +
    '.jh07-consent button.jh07-consent-accept{background:#7FB08F;color:#18261E;border-color:#7FB08F}' +
    '.jh07-consent .jh07-consent-note{color:#C9DCCF}.jh07-consent a{color:#A8CDB4}}' +
    '</style>' +
    '<h2 id="jh07-consent-title">Your Privacy, Your Choice</h2>' +
    '<p>Job hunting is sensitive, so nothing tracks you here until you say so. ' +
    'Analytics and session recording stay off unless you turn them on. ' +
    'We only ever send an internal ID and labels like site and signed-in status — never your name or email. ' +
    '<a href="https://jobhunter07.com/privacy">Read The Privacy Policy</a></p>' +
    '<label><input type="checkbox" data-jh07-consent-analytics' + (current.analytics ? ' checked' : '') + '>' +
    '<span><strong>Analytics</strong><br>Google Analytics counts visits and clicks so we can see which pages help.</span></label>' +
    '<label><input type="checkbox" data-jh07-consent-recording' + (current.recording ? ' checked' : '') + '>' +
    '<span><strong>Session Recording</strong><br>Microsoft Clarity records how pages are used so we can find broken screens. Inputs are masked.</span></label>' +
    '<div class="jh07-consent-actions">' +
    '<button type="button" data-jh07-consent-decline>Decline All</button>' +
    '<button type="button" data-jh07-consent-save>Save Choices</button>' +
    '<button type="button" class="jh07-consent-accept" data-jh07-consent-accept>Accept All</button>' +
    '</div>' +
    '<p class="jh07-consent-note">Change your mind any time from the Privacy Choices link in the footer. ' +
    'Turning a category off stops it from the next page load.</p>';
  document.body.appendChild(wrap);
  bannerEl = wrap;
  function finish(choice) { saveConsent(choice); closeBanner(); }
  wrap.querySelector('[data-jh07-consent-decline]').addEventListener('click', function () {
    finish({ analytics: false, recording: false });
  });
  wrap.querySelector('[data-jh07-consent-accept]').addEventListener('click', function () {
    finish({ analytics: true, recording: true });
  });
  wrap.querySelector('[data-jh07-consent-save]').addEventListener('click', function () {
    finish({
      analytics: wrap.querySelector('[data-jh07-consent-analytics]').checked,
      recording: wrap.querySelector('[data-jh07-consent-recording]').checked,
    });
  });
  return wrap;
}

/* Show the banner on first visit (real visitors only) and wire every
 * footer/settings Privacy Choices control. Safe to call more than once. */
function mountConsent() {
  if (typeof document === 'undefined') return;
  var openers = document.querySelectorAll('[data-jh07-consent-open]');
  for (var i = 0; i < openers.length; i++) {
    if (openers[i].dataset.jh07ConsentWired) continue;
    openers[i].dataset.jh07ConsentWired = '1';
    openers[i].addEventListener('click', function (e) { e.preventDefault(); openConsent(); });
  }
  if (shouldShowBanner() && !bannerEl) openConsent();
}

if (typeof window !== 'undefined') {
  window.JH07Consent = {
    version: CONSENT_VERSION, key: CONSENT_KEY,
    get: readConsent, has: hasConsent, save: saveConsent,
    trackerAllowed: trackerAllowed, shouldShowBanner: shouldShowBanner,
    open: openConsent, mount: mountConsent,
  };
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', mountConsent);
  else mountConsent();
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CONSENT_VERSION, CONSENT_KEY, parseConsent, consentFromCookie };
}

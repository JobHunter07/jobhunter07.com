/* Blog optional SSO login (plans sso-all-sites, plans#12; Brian L4 Dec 22).
 * Reading is never gated: signed-out, this only adds a Sign In button.
 * Same identity + same chunked .jobhunter07.com cookie as Hunt/Bounty
 * (jh07.sso.v1.* holding the supabase-js session for storage key
 * jh07.provider.auth.v1), so signing in anywhere signs in everywhere.
 * Email+password talks to Supabase Auth REST directly (no new dep, no
 * new email sends — sign-in sends nothing; account creation and password
 * recovery stay on Hunt, where the existing flows live). Google sign-in
 * also starts on Hunt and carries back here via the shared cookie.
 * Clarity/GA4 identify by user ID only, never email/name. */
(function () {
  var SUPABASE_URL = 'https://patmhalaettixciauaey.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_vo9YQwIx6_CGxevDZpjUfg_3Z1ykOpl';
  var BASE = 'jh07.sso.v1';
  var DOMAIN = '.jobhunter07.com';
  var MAX_AGE = 2592000; /* 30 days */
  var CHUNK = 3200;

  function attrs(maxAge) {
    var host = window.location.hostname;
    var domain = (host === 'jobhunter07.com' || host.endsWith(DOMAIN)) ? '; Domain=' + DOMAIN : '';
    var secure = window.location.protocol === 'https:' ? '; Secure' : '';
    return '; Path=/; SameSite=Lax; Max-Age=' + maxAge + domain + secure;
  }
  function cookies() {
    var out = {};
    document.cookie.split(';').forEach(function (part) {
      var eq = part.indexOf('=');
      if (eq > 0) out[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
    });
    return out;
  }
  function encode(v) {
    var bytes = new TextEncoder().encode(v); var bin = '';
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(v) {
    var b64 = v.replace(/-/g, '+').replace(/_/g, '/');
    var bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    return new TextDecoder().decode(Uint8Array.from(bin, function (c) { return c.charCodeAt(0); }));
  }
  function readSession() {
    try {
      var c = cookies(); var n = Number(c[BASE + '.n'] || 0);
      if (!n) return null;
      var joined = '';
      for (var i = 0; i < n; i++) { if (!c[BASE + '.' + i]) return null; joined += c[BASE + '.' + i]; }
      var s = JSON.parse(decode(joined));
      if (!s || !s.access_token || !s.user) return null;
      if (s.expires_at && s.expires_at * 1000 < Date.now() - 60000) return refresh(s);
      return s;
    } catch (e) { return null; }
  }
  function writeSession(s) {
    var encoded = encode(JSON.stringify(s));
    var chunks = [];
    for (var i = 0; i < encoded.length; i += CHUNK) chunks.push(encoded.slice(i, i + CHUNK));
    var old = Number(cookies()[BASE + '.n'] || 0);
    chunks.forEach(function (chunk, i) { document.cookie = BASE + '.' + i + '=' + chunk + attrs(MAX_AGE); });
    for (var j = chunks.length; j < old; j++) document.cookie = BASE + '.' + j + '=' + attrs(0);
    document.cookie = BASE + '.n=' + chunks.length + attrs(MAX_AGE);
  }
  function clearSession() {
    var n = Number(cookies()[BASE + '.n'] || 0);
    for (var i = 0; i < n; i++) document.cookie = BASE + '.' + i + '=' + attrs(0);
    document.cookie = BASE + '.n=' + attrs(0);
  }
  function refresh(s) {
    if (!s.refresh_token) return null;
    return fetch(SUPABASE_URL + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: s.refresh_token }),
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (next) { if (next && next.access_token) { writeSession(next); return next; } clearSession(); return null; })
      .catch(function () { return null; });
  }
  function signOut(everywhere) {
    var s = readSession();
    var done = function () { clearSession(); window.location.reload(); };
    if (everywhere && s && s.access_token) {
      fetch(SUPABASE_URL + '/auth/v1/logout?scope=global', {
        method: 'POST',
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + s.access_token },
      }).then(done, done);
    } else {
      /* scope: 'local' — this browser only, other devices keep theirs. */
      done();
    }
  }

  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }

  function render(session) {
    var slot = document.querySelector('[data-sso]');
    if (!slot) return;
    slot.innerHTML = '';
    var light = slot.getAttribute('data-sso-theme') === 'light';
    var btnStyle = light ? 'background:none;border:1px solid #446b54;color:#2f4d3a;border-radius:8px;padding:8px 14px;min-height:48px;cursor:pointer;font:inherit' : 'color:#fff;border-color:rgba(255,255,255,.5)';
    if (!session) {
      var btn = el('<button type="button" class="btn ghost">Sign In</button>'); btn.setAttribute('style', btnStyle);
      btn.addEventListener('click', openDialog);
      slot.appendChild(btn);
      return;
    }
    var meta = session.user.user_metadata || {};
    /* Hunt chip (Refs #23): Google puts the photo on user_metadata as
     * avatar_url (Supabase) / picture (Google). Root used to read only
     * the name, hence the plain "Brian" box. */
    var fullName = meta.full_name || meta.name || session.user.email || 'Account';
    var picture = meta.avatar_url || meta.picture || '';
    var initials = fullName.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join('') || 'A';
    var wrap = el('<span style="position:relative;display:inline-block"></span>');
    var btn2 = el('<button type="button" class="btn ghost" aria-haspopup="menu" aria-expanded="false"></button>');
    btn2.setAttribute('style', btnStyle + ';display:inline-flex;align-items:center;gap:9px;min-height:48px;border-radius:999px;padding:5px 12px 5px 5px');
    btn2.title = session.user.email || '';
    var avatarStyle = 'width:38px;height:38px;border-radius:50%;flex:none;display:grid;place-items:center;background:#446B54;color:#fff;font-weight:700;font-size:14px;border:2px solid #E9D9AE;object-fit:cover';
    var avatar = el('<span aria-hidden="true"></span>');
    avatar.setAttribute('style', avatarStyle);
    avatar.textContent = initials;
    if (picture) {
      var img = document.createElement('img');
      img.setAttribute('style', avatarStyle);
      img.alt = fullName + ' profile photo';
      img.referrerPolicy = 'no-referrer';
      img.setAttribute('referrerpolicy', 'no-referrer');
      /* Broken/expired photo URL: swap back to sage initials, never a broken image. */
      img.onerror = function () { img.replaceWith(avatar); };
      img.src = picture;
      btn2.appendChild(img);
    } else {
      btn2.appendChild(avatar);
    }
    var nameEl = el('<b style="font-size:14px;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></b>');
    nameEl.textContent = fullName;
    btn2.appendChild(nameEl);
    btn2.appendChild(el('<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>'));
    var menu = el('<span role="menu" style="display:none;position:absolute;right:0;top:calc(100% + 8px);background:#fff;color:#1c2b21;border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.25);padding:8px;min-width:220px;z-index:60;text-align:left"></span>');
    menu.innerHTML =
      '<a role="menuitem" style="display:block;padding:8px 10px;color:inherit;text-decoration:none" href="https://themes.jobhunter07.com">Themes &amp; Settings</a>' +
      '<a role="menuitem" style="display:block;padding:8px 10px;color:inherit;text-decoration:none" href="https://hunt.jobhunter07.com">Your Hunt</a>' +
      '<button type="button" data-sso-out style="display:block;width:100%;text-align:left;padding:8px 10px;background:none;border:0;color:inherit;cursor:pointer;font:inherit">Sign Out</button>' +
      '<button type="button" data-sso-out-all style="display:block;width:100%;text-align:left;padding:8px 10px;background:none;border:0;color:inherit;cursor:pointer;font:inherit">Sign Out Everywhere</button>';
    btn2.addEventListener('click', function () { var open = menu.style.display === 'none'; menu.style.display = open ? 'block' : 'none'; btn2.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    menu.querySelector('[data-sso-out]').addEventListener('click', function () { signOut(false); });
    menu.querySelector('[data-sso-out-all]').addEventListener('click', function () { signOut(true); });
    wrap.appendChild(btn2); wrap.appendChild(menu); slot.appendChild(wrap);

    /* Comment identity: prefill name only, never show email publicly. */
    var nameInput = document.getElementById('c-name');
    if (nameInput && !nameInput.value && (meta.full_name || meta.name)) nameInput.value = meta.full_name || meta.name;
    /* Analytics: user ID only. */
    try { if (window.clarity) window.clarity('identify', session.user.id); } catch (e) {}
    try { if (window.gtag) window.gtag('set', { user_id: session.user.id }); } catch (e) {}
  }

  function openDialog() {
    var overlay = el('<div role="dialog" aria-modal="true" aria-label="Sign in" style="position:fixed;inset:0;background:rgba(20,32,24,.55);z-index:80;display:flex;align-items:center;justify-content:center;padding:16px"></div>');
    overlay.innerHTML =
      '<div style="background:#fff;color:#1c2b21;border-radius:14px;max-width:380px;width:100%;padding:24px">' +
      '<h2 style="margin:0 0 6px;font-size:22px">Sign In</h2>' +
      '<p style="margin:0 0 16px">One account for every JobHunter07 site. Reading never needs one.</p>' +
      '<label style="display:block;margin-bottom:12px">Email<input data-sso-email type="email" autocomplete="email" style="display:block;width:100%;margin-top:4px;padding:10px;border:1px solid #b9cdbb;border-radius:8px"></label>' +
      '<label style="display:block;margin-bottom:12px">Password<input data-sso-pass type="password" autocomplete="current-password" style="display:block;width:100%;margin-top:4px;padding:10px;border:1px solid #b9cdbb;border-radius:8px"></label>' +
      '<p data-sso-err role="alert" style="color:#b3261e;min-height:1.2em;margin:0 0 8px"></p>' +
      '<button type="button" data-sso-go class="btn" style="width:100%">Sign In</button>' +
      '<p style="margin:14px 0 0;text-align:center"><a href="https://hunt.jobhunter07.com">Continue with Google, create an account, or reset your password on Hunt</a> — then come back signed in everywhere.</p>' +
      '<button type="button" data-sso-close style="display:block;margin:14px auto 0;background:none;border:0;cursor:pointer;font:inherit;text-decoration:underline">Keep Reading Without Signing In</button>' +
      '</div>';
    document.body.appendChild(overlay);
    overlay.querySelector('[data-sso-close]').addEventListener('click', function () { overlay.remove(); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.remove(); });
    overlay.querySelector('[data-sso-go]').addEventListener('click', function () {
      var email = overlay.querySelector('[data-sso-email]').value.trim().toLowerCase();
      var password = overlay.querySelector('[data-sso-pass]').value;
      var err = overlay.querySelector('[data-sso-err]');
      err.textContent = '';
      fetch(SUPABASE_URL + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password }),
      }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (!res.ok || !res.j.access_token) {
            err.textContent = 'Email or password does not match. Check both and try again.';
            return;
          }
          writeSession(res.j);
          overlay.remove();
          render(res.j);
        })
        .catch(function () { err.textContent = 'That did not work. Try again in a moment.'; });
    });
  }

  function init() {
    var s = readSession();
    if (s && typeof s.then === 'function') { s.then(render); } else { render(s); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

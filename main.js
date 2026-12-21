/* Pollan Academy site script, shared by every page (index, about, programmes, admissions, news, contact).
   Each feature looks for its own elements first and quietly does nothing on pages that don't have them. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var EN = window.POLLAN_EN || {};
  var VI_RUNTIME = window.POLLAN_VI_RUNTIME || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var page = (doc.body.className.match(/page-(\S+)/) || [])[1] || '';

  /* ------------------------------------------------------------------
     1. Language (VI source text lives in the HTML; EN comes from i18n.js)
     ------------------------------------------------------------------ */
  var VI = Object.assign({}, VI_RUNTIME);
  var textNodes = Array.prototype.slice.call(doc.querySelectorAll('[data-i18n]'));
  var attrNodes = Array.prototype.slice.call(doc.querySelectorAll('[data-i18n-attr]'));

  textNodes.forEach(function (el) { VI[el.dataset.i18n] = el.textContent.trim(); });
  attrNodes.forEach(function (el) {
    el.dataset.i18nAttr.split(';').forEach(function (pair) {
      var p = pair.split(':');
      VI[p[1]] = el.getAttribute(p[0]);
    });
  });

  var lang = 'vi';
  function t(key) {
    if (lang === 'en' && EN[key] != null) return EN[key];
    return VI[key] != null ? VI[key] : (EN[key] || key);
  }

  function readInitialLang() {
    var fromUrl = new URLSearchParams(location.search).get('lang');
    if (fromUrl === 'en' || fromUrl === 'vi') return fromUrl;
    try { var saved = localStorage.getItem('pollan-lang'); if (saved === 'en' || saved === 'vi') return saved; } catch (e) {}
    return 'vi';
  }

  function applyLang(next, opts) {
    opts = opts || {};
    lang = next;
    root.lang = next;
    textNodes.forEach(function (el) {
      if (!el.dataset.i18n) return;   /* e.g. the header login button now showing a name */
      el.textContent = t(el.dataset.i18n);
    });
    attrNodes.forEach(function (el) {
      el.dataset.i18nAttr.split(';').forEach(function (pair) {
        var p = pair.split(':');
        el.setAttribute(p[0], t(p[1]));
      });
    });
    doc.querySelectorAll('.lang-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === next));
    });
    updateMenuLabel();
    refreshFormErrors();
    renderEvents();
    try { localStorage.setItem('pollan-lang', next); } catch (e) {}
    if (opts.updateUrl) {
      var url = new URL(location.href);
      if (next === 'vi') url.searchParams.delete('lang'); else url.searchParams.set('lang', next);
      try { history.replaceState(null, '', url); } catch (e) {}
    }
  }

  doc.querySelectorAll('.lang-switch button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.dataset.lang === lang) return;
      applyLang(btn.dataset.lang, { updateUrl: true });
    });
  });

  /* ------------------------------------------------------------------
     2. Header shadow on scroll + back-to-top button
     ------------------------------------------------------------------ */
  var header = doc.querySelector('.site-header');
  var toTop = doc.getElementById('to-top');
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    if (toTop) toTop.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.9);
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onScroll);
  }, { passive: true });
  onScroll();
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      var brand = doc.querySelector('.brand');
      if (brand) brand.focus({ preventScroll: true });
    });
  }

  /* ------------------------------------------------------------------
     3. Phone/tablet menu sheet (below 1024px): Esc closes, focus stays inside while open
     ------------------------------------------------------------------ */
  var nav = doc.getElementById('main-nav');
  var toggle = doc.querySelector('.menu-toggle');
  var desktopMQ = window.matchMedia('(min-width: 1024px)');
  function updateMenuLabel() {
    if (!toggle) return;
    var open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.querySelector('.visually-hidden').textContent = t(open ? 'nav.menuClose' : 'nav.menu');
  }
  function menuOpen() { return !!nav && nav.classList.contains('is-open'); }
  function setMenu(open, returnFocus) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    doc.body.classList.toggle('nav-open', open);
    updateMenuLabel();
    if (open) {
      var first = nav.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    } else if (returnFocus) {
      toggle.focus();
    }
  }
  function focusables() {
    return [toggle].concat(Array.prototype.filter.call(nav.querySelectorAll('a, button'), function (x) {
      return x.offsetParent !== null;
    }));
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(!menuOpen()); });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && menuOpen()) setMenu(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (!menuOpen()) return;
      if (e.key === 'Escape') { setMenu(false, true); return; }
      if (e.key !== 'Tab') return;
      var items = focusables();
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    desktopMQ.addEventListener('change', function (mq) {
      if (mq.matches && menuOpen()) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------
     4. "Games" dropdown in the desktop header (on phones its links are always listed in the sheet)
     ------------------------------------------------------------------ */
  var games = doc.querySelector('.nav-games');
  var gamesBtn = games && games.querySelector('.nav-games-btn');
  function setGames(open, focusBtn) {
    games.classList.toggle('is-open', open);
    gamesBtn.setAttribute('aria-expanded', String(open));
    if (!open && focusBtn) gamesBtn.focus();
  }
  if (gamesBtn) {
    gamesBtn.addEventListener('click', function () { setGames(!games.classList.contains('is-open')); });
    gamesBtn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setGames(true);
        var a = games.querySelector('.games-menu a');
        if (a) a.focus();
      }
    });
    games.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && games.classList.contains('is-open')) { e.stopPropagation(); setGames(false, true); }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.target.closest('.games-menu')) {
        e.preventDefault();
        var links = Array.prototype.slice.call(games.querySelectorAll('.games-menu a'));
        var i = links.indexOf(e.target.closest('a')) + (e.key === 'ArrowDown' ? 1 : -1);
        links[(i + links.length) % links.length].focus();
      }
    });
    games.addEventListener('focusout', function (e) {
      if (games.classList.contains('is-open') && !games.contains(e.relatedTarget)) setGames(false);
    });
    doc.addEventListener('click', function (e) {
      if (games.classList.contains('is-open') && !games.contains(e.target)) setGames(false);
    });
  }

  /* ------------------------------------------------------------------
     5. Map loads only when asked (keeps the page light on mobile data)
     ------------------------------------------------------------------ */
  var mapBtn = doc.querySelector('.map-btn');
  if (mapBtn) {
    mapBtn.addEventListener('click', function () {
      var frame = doc.createElement('iframe');
      // Pin from the centre's Google Maps listing (10.256218, 105.9300407).
      frame.src = 'https://www.google.com/maps?q=10.256218,105.9300407&z=17&hl=' + lang + '&output=embed';
      frame.title = lang === 'en' ? 'Map to Pollan Academy' : 'Bản đồ đến Pollan Academy';
      frame.loading = 'lazy';
      frame.referrerPolicy = 'no-referrer-when-downgrade';
      doc.getElementById('map').appendChild(frame);
      mapBtn.remove();
      frame.focus();
    });
  }

  /* ------------------------------------------------------------------
     6. Booking form (admissions + contact pages): validate on blur, error summary on submit
     ------------------------------------------------------------------ */
  var form = doc.getElementById('booking-form');
  var success = doc.getElementById('form-success');
  var summary = doc.getElementById('error-summary');
  var submitBtn = doc.getElementById('submit-btn');
  var statusEl = doc.getElementById('form-status');
  var errors = {}; // field name -> i18n key
  var touched = {};

  var rules = {
    name: function (v) { return v.trim().length >= 2 ? null : 'form.errName'; },
    phone: function (v) { return /^0\d{9}$/.test(normalisePhone(v)) ? null : 'form.errPhone'; },
    course: function (v) { return v ? null : 'form.errCourse'; }
  };

  function normalisePhone(v) {
    var digits = v.replace(/[\s.\-()]/g, '');
    if (digits.indexOf('+84') === 0) digits = '0' + digits.slice(3);
    else if (digits.indexOf('84') === 0 && digits.length === 11) digits = '0' + digits.slice(2);
    return digits;
  }

  function validateField(name) {
    var field = form.elements[name];
    var key = rules[name](field.value);
    errors[name] = key;
    var errEl = form.querySelector('[data-err-for="' + name + '"]');
    errEl.textContent = key ? t(key) : '';
    if (key) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
    return !key;
  }

  function refreshFormErrors() {
    if (!form) return;
    Object.keys(errors).forEach(function (name) {
      var errEl = form.querySelector('[data-err-for="' + name + '"]');
      if (errEl) errEl.textContent = errors[name] ? t(errors[name]) : '';
    });
    if (!summary.hidden) renderSummary();
    if (submitBtn && submitBtn.getAttribute('aria-busy') === 'true') {
      submitBtn.querySelector('.btn-label').textContent = t('form.sending');
    }
    if (form.elements.lang) form.elements.lang.value = lang;
  }

  function renderSummary() {
    var list = summary.querySelector('ul');
    list.textContent = '';
    var bad = Object.keys(rules).filter(function (n) { return errors[n]; });
    if (!bad.length) { summary.hidden = true; return; }
    bad.forEach(function (n) {
      var li = doc.createElement('li');
      var a = doc.createElement('a');
      a.href = '#' + form.elements[n].id;
      a.textContent = t(errors[n]);
      a.addEventListener('click', function (e) { e.preventDefault(); form.elements[n].focus(); });
      li.appendChild(a);
      list.appendChild(li);
    });
    summary.hidden = false;
  }

  /* No form service connected (e.g. GitHub Pages without Formspree)?
     Show Call / Zalo buttons instead of a form whose requests would be lost.
     Set data-endpoint on the form (Formspree URL) to bring the form back. */
  var isDev = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var onNetlify = /\.netlify\.app$/.test(location.hostname) || (form && form.dataset.live === 'true');
  if (form && !form.dataset.endpoint && !onNetlify && !isDev) {
    form.hidden = true;
    var card = doc.getElementById('contact-card');
    if (card) card.hidden = false;
  }

  if (form) {
    Object.keys(rules).forEach(function (name) {
      var field = form.elements[name];
      field.addEventListener('blur', function () {
        if (field.value || touched[name]) { touched[name] = true; validateField(name); }
      });
      field.addEventListener(name === 'course' ? 'change' : 'input', function () {
        if (touched[name] && errors[name]) { validateField(name); if (!summary.hidden) renderSummary(); }
      });
    });

    doc.querySelectorAll('[data-prefill]').forEach(function (link) {
      link.addEventListener('click', function () {
        form.elements.course.value = link.dataset.prefill;
        if (touched.course) validateField('course');
      });
    });
    var pre = new URLSearchParams(location.search).get('course');
    if (pre && form.elements.course.querySelector('option[value="' + pre.replace(/[^a-z]/g, '') + '"]')) form.elements.course.value = pre;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      statusEl.textContent = '';
      var ok = Object.keys(rules).map(function (n) { touched[n] = true; return validateField(n); }).every(Boolean);
      if (!ok) { renderSummary(); summary.focus(); return; }
      summary.hidden = true;

      var data = {
        name: form.elements.name.value.trim(),
        phone: normalisePhone(form.elements.phone.value),
        course: form.elements.course.value,
        age: form.elements.age.value,
        time: (form.querySelector('input[name="time"]:checked') || {}).value,
        note: form.elements.note.value.trim(),
        lang: lang,
        page: page,
        submittedAt: new Date().toISOString()
      };

      setBusy(true);
      send(data).then(function () {
        setBusy(false);
        form.hidden = true;
        success.hidden = false;
        success.focus();
      }).catch(function () {
        setBusy(false);
        statusEl.textContent = t('form.errNetwork');
      });
    });

    doc.getElementById('form-again').addEventListener('click', function () {
      form.reset();
      errors = {}; touched = {};
      form.querySelectorAll('[aria-invalid]').forEach(function (f) { f.removeAttribute('aria-invalid'); });
      form.querySelectorAll('.err').forEach(function (x) { x.textContent = ''; });
      summary.hidden = true;
      success.hidden = true;
      form.hidden = false;
      form.elements.name.focus();
    });
  }

  function setBusy(busy) {
    submitBtn.disabled = busy;
    submitBtn.setAttribute('aria-busy', String(busy));
    submitBtn.querySelector('.btn-label').textContent = t(busy ? 'form.sending' : 'form.submit');
  }

  /* Where bookings go. Set data-endpoint on the <form> to a Formspree URL,
     a Google Apps Script web app, or your own API that accepts JSON. */
  function send(data) {
    var endpoint = form.dataset.endpoint;
    // On Netlify (*.netlify.app, or set data-live="true" on the form for a custom domain),
    // bookings go to Netlify Forms and appear in the Netlify dashboard / email notifications.
    if (!endpoint && form.hasAttribute('data-netlify') &&
        (/\.netlify\.app$/.test(location.hostname) || form.dataset.live === 'true')) {
      var body = new URLSearchParams();
      body.append('form-name', 'booking');
      body.append('company', form.elements.company ? form.elements.company.value : '');
      Object.keys(data).forEach(function (k) { body.append(k, data[k] == null ? '' : data[k]); });
      return fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      }).then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); });
    }
    if (!endpoint) {
      // Demo mode: no backend configured yet. Keep a local copy so nothing is lost while testing.
      return new Promise(function (resolve) {
        try {
          var list = JSON.parse(localStorage.getItem('pollan-bookings') || '[]');
          list.push(data);
          localStorage.setItem('pollan-bookings', JSON.stringify(list));
        } catch (e) {}
        console.info('[Pollan] Demo booking (no endpoint set):', data);
        window.setTimeout(resolve, 900);
      });
    }
    var controller = 'AbortController' in window ? new AbortController() : null;
    var timer = controller ? window.setTimeout(function () { controller.abort(); }, 15000) : null;
    return fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      if (timer) window.clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
    });
  }

  /* ------------------------------------------------------------------
     7. Events & notices posted by the centre in the portal (public ones only).
        Banner under the header on every page, the full list on news.html,
        and the next three on the home page. Everything is inserted as text, never as HTML.
     ------------------------------------------------------------------ */
  var SB_URL = 'https://tdnhmpcyfnhgbnfgengk.supabase.co';
  var SB_KEY = 'sb_publishable__AwIQp-2I9ihm8pLJ3Lakg_e8Yplq0x'; // public key: can only read what the rules allow
  var events = [];
  var eventsLoaded = false;
  function isoDay(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dateOfIso(iso) { var p = iso.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function fill(s, vars) { Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); }); return s; }
  function endOf(e) { return e.ends_on || e.starts_on; }
  function fmtDay(iso, opts) { return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'vi-VN', opts).format(dateOfIso(iso)); }
  function whenLabel(e, today) {
    if (e.starts_on <= today && endOf(e) >= today) return e.starts_on === endOf(e) ? t('ev.today') : t('ev.ongoing');
    var n = Math.round((dateOfIso(e.starts_on) - dateOfIso(today)) / 86400000);
    return n === 1 ? t('ev.tomorrow') : n > 1 ? fill(t('ev.inDays'), { n: n }) : '';
  }
  function el(tag, cls, text) { var x = doc.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }

  function eventCard(e, today, headingTag) {
    var card = el('article', 'event-card kind-' + e.kind);
    var tile = el('div', 'event-date');
    tile.setAttribute('aria-hidden', 'true');
    tile.appendChild(el('span', 'event-day', String(dateOfIso(e.starts_on).getDate())));
    tile.appendChild(el('span', 'event-month', fmtDay(e.starts_on, { month: 'short' })));
    var main = el('div', 'event-main');
    var tags = el('p', 'event-tags');
    tags.appendChild(el('span', 'event-kind', t('ev.' + e.kind)));
    var w = whenLabel(e, today);
    if (w) tags.appendChild(el('span', 'event-when', w));
    main.appendChild(tags);
    main.appendChild(el(headingTag || 'h3', 'event-title', e.title));
    var meta = [fmtDay(e.starts_on, { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })];
    if (e.start_time) meta.push(e.start_time.slice(0, 5));
    if (e.ends_on && e.ends_on !== e.starts_on) meta.push(fill(t('ev.until'), { date: fmtDay(e.ends_on, { day: '2-digit', month: '2-digit', year: 'numeric' }) }));
    if (e.location) meta.push(e.location);
    main.appendChild(el('p', 'event-meta', meta.join(' · ')));
    if (e.body && e.body.trim()) main.appendChild(el('p', 'event-body', e.body.trim()));
    card.appendChild(tile);
    card.appendChild(main);
    return card;
  }

  function renderEvents() {
    var today = isoDay(new Date());
    var upcoming = events.filter(function (e) { return endOf(e) >= today; });
    var past = events.filter(function (e) { return endOf(e) < today; }).reverse().slice(0, 3);

    // news.html: the full list, recent past ones, or a calm empty state
    var list = doc.getElementById('event-list');
    if (list) {
      var pastBox = doc.getElementById('event-past');
      var pastList = doc.getElementById('event-past-list');
      var empty = doc.getElementById('events-empty');
      var loading = doc.getElementById('events-loading');
      list.textContent = ''; if (pastList) pastList.textContent = '';
      upcoming.forEach(function (e) { list.appendChild(eventCard(e, today, 'h2')); });
      if (pastList) past.forEach(function (e) { pastList.appendChild(eventCard(e, today, 'h3')); });
      list.hidden = !upcoming.length;
      if (pastBox) pastBox.hidden = !past.length;
      if (loading) loading.hidden = eventsLoaded;
      if (empty) empty.hidden = !eventsLoaded || upcoming.length > 0;
    }

    // Home: the next three, only when there are some
    var latest = doc.getElementById('latest');
    var latestList = doc.getElementById('latest-list');
    if (latest && latestList) {
      latestList.textContent = '';
      upcoming.slice(0, 3).forEach(function (e) { latestList.appendChild(eventCard(e, today, 'h3')); });
      latest.hidden = !upcoming.length;
    }

    // Banner: the nearest event that is on now or coming up (unless this visitor closed it)
    var banner = doc.getElementById('event-banner');
    if (!banner) return;
    banner.textContent = '';
    var next = upcoming[0];
    var closed = null;
    try { closed = localStorage.getItem('pollan-banner-closed'); } catch (err) {}
    if (!next || closed === next.id) { banner.hidden = true; return; }
    var inner = el('div', 'container event-banner-inner');
    var link = el('a', 'event-banner-link');
    link.href = list ? '#event-list' : 'news.html';
    var label = el('span', 'event-banner-kind', whenLabel(next, today) || t('ev.' + next.kind));
    var text = el('span', 'event-banner-text', next.title + ' · ' + next.starts_on.slice(8, 10) + '/' + next.starts_on.slice(5, 7) + (next.start_time ? ', ' + next.start_time.slice(0, 5) : ''));
    var more = el('span', 'event-banner-more', t('ev.more') + ' →');
    link.appendChild(label); link.appendChild(text); link.appendChild(more);
    var close = el('button', 'event-banner-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', t('ev.close'));
    close.addEventListener('click', function () {
      try { localStorage.setItem('pollan-banner-closed', next.id); } catch (err) {}
      banner.hidden = true;
    });
    inner.appendChild(link); inner.appendChild(close);
    banner.appendChild(inner);
    banner.hidden = false;
  }

  function loadEvents() {
    function done(rows) { events = Array.isArray(rows) ? rows : []; eventsLoaded = true; renderEvents(); }
    if (!('fetch' in window)) return done([]);
    var from = new Date(); from.setDate(from.getDate() - 60);
    var since = isoDay(from);
    var url = SB_URL + '/rest/v1/announcements?select=id,kind,title,body,location,starts_on,start_time,ends_on'
      + '&audience=eq.public&or=(ends_on.gte.' + since + ',and(ends_on.is.null,starts_on.gte.' + since + '))&order=starts_on.asc';
    fetch(url, { headers: { apikey: SB_KEY } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(done)
      .catch(function () { done([]); /* events are optional: the page works without them */ });
  }

  /* ------------------------------------------------------------------
     8. Logged in to the portal on this device? Show the person's name on the header button.
     ------------------------------------------------------------------ */
  if (new URLSearchParams(location.search).get('review') === '1') root.classList.add('review-mode');

  (function markLoggedIn() {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem('sb-tdnhmpcyfnhgbnfgengk-auth-token') || 'null'); } catch (e) {}
    if (!saved || !saved.refresh_token) return;
    var label = doc.querySelector('.login-btn [data-i18n="nav.login"]');
    if (!label) return;
    var btn = label.parentNode;
    label.dataset.i18n = 'nav.account';
    label.textContent = t('nav.account');
    btn.classList.add('is-logged-in');
    var uid = saved.user && saved.user.id;
    function showName(name) {
      name = String(name || '').trim();
      if (!name) return;
      delete label.dataset.i18n;            /* a name stays the same in both languages */
      var words = name.split(/\s+/);
      label.textContent = words.length > 2 ? words.slice(-2).join(' ') : name;   /* "Nguyễn Thị Hồng Lan" -> "Hồng Lan" */
      label.classList.add('login-name');
      btn.title = name;
    }
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem('pollan-me') || 'null'); } catch (e) {}
    if (cached && cached.id === uid && cached.name) return showName(cached.name);
    if (!uid || !saved.access_token || !(saved.expires_at * 1000 > Date.now())) return;
    fetch(SB_URL + '/rest/v1/profiles?select=full_name&id=eq.' + encodeURIComponent(uid), {
      headers: { apikey: SB_KEY, Authorization: 'Bearer ' + saved.access_token }
    })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var name = rows && rows[0] && rows[0].full_name;
        if (!name) return;
        try { localStorage.setItem('pollan-me', JSON.stringify({ id: uid, name: String(name).trim() })); } catch (e) {}
        showName(name);
      })
      .catch(function () { /* keep "My account" */ });
  })();

  /* ------------------------------------------------------------------
     9. Course fees (programmes.html) are not in the page: they come from our database,
        which only gives them to signed-in accounts the centre has approved.
     ------------------------------------------------------------------ */
  (function unlockFees() {
    var grid = doc.getElementById('fee-grid'), gate = doc.getElementById('fee-gate');
    if (!grid) return;
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem('sb-tdnhmpcyfnhgbnfgengk-auth-token') || 'null'); } catch (e) {}
    if (!saved || !saved.refresh_token) return;
    var fees = null;
    function money(n) { return (lang === 'en' ? n.toLocaleString('en-US') : n.toLocaleString('de-DE')) + 'đ'; }   /* 1,750,000đ / 1.750.000đ */
    function show() {
      grid.querySelectorAll('.fee-amt').forEach(function (x) {
        var n = fees[x.dataset.fee];
        if (n) x.textContent = money(n);
      });
    }
    import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(function (mod) {
      var sb = mod.createClient(SB_URL, SB_KEY);
      return sb.auth.getSession().then(function (s) {
        if (!s.data || !s.data.session) return;
        return sb.from('course_fees').select('id,amount').then(function (r) {
          if (r.error || !r.data) return;
          if (!r.data.length) {                       /* signed in, but the centre has not approved the account yet */
            var msg = doc.getElementById('fee-gate-msg'), btn = doc.getElementById('fee-gate-btn');
            if (msg) { msg.dataset.i18n = 'fee.gate.wait'; msg.textContent = t('fee.gate.wait'); }
            if (btn) btn.hidden = true;
            return;
          }
          fees = {};
          r.data.forEach(function (row) { fees[row.id] = row.amount; });
          show();
          grid.classList.remove('fees-locked');
          if (gate) gate.hidden = true;
          new MutationObserver(show).observe(root, { attributes: true, attributeFilter: ['lang'] });
        });
      });
    }).catch(function () { /* keep the fees hidden */ });
  })();

  /* ------------------------------------------------------------------
     10. Motion
         Reveal: only blocks that start below the first screen are hidden, and only until they
         scroll in. A sweep after load and after every scroll shows anything still waiting that is
         already above the bottom of the screen (fast jumps, anchors), so nothing stays invisible.
     ------------------------------------------------------------------ */
  var motionOK = !reduceMotion.matches;
  if (motionOK && 'IntersectionObserver' in window) {
    var pending = Array.prototype.filter.call(doc.querySelectorAll('.reveal'), function (node) {
      return node.getBoundingClientRect().top > window.innerHeight * 0.95;
    });
    var showReveal = function (node, delay) {
      if (!node.classList.contains('is-pending')) return;
      io.unobserve(node);
      if (delay) node.style.setProperty('--reveal-delay', delay + 'ms');
      node.classList.add('is-in');
      node.classList.remove('is-pending');
      /* Drop the animation once it has played: the block then simply shows at full opacity,
         even if the browser skipped frames (background tab, slow phone). */
      setTimeout(function () { node.classList.remove('is-in'); node.style.removeProperty('--reveal-delay'); }, 700 + (delay || 0));
    };
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (en.isIntersecting) { showReveal(en.target, Math.min(n, 3) * 80); n += 1; }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    pending.forEach(function (node) { node.classList.add('is-pending'); io.observe(node); });

    var sweep = function () {
      pending.forEach(function (node) {
        if (node.classList.contains('is-pending') && node.getBoundingClientRect().top < window.innerHeight) showReveal(node, 0);
      });
    };
    var sweepTimer = null;
    window.addEventListener('scroll', function () {
      clearTimeout(sweepTimer);
      sweepTimer = setTimeout(sweep, 150);
    }, { passive: true });
    window.addEventListener('hashchange', function () { setTimeout(sweep, 50); });
    window.addEventListener('load', function () { setTimeout(sweep, 1200); });
    reduceMotion.addEventListener('change', function (mq) {
      if (mq.matches) pending.forEach(function (node) { showReveal(node, 0); });
    });
  }

  /* Rotating words in the home hero: "Tiếng Anh cho [trẻ em từ 4 tuổi → học sinh THCS – THPT → …]".
     Crossfades every 3.5 s, pauses while hovered or focused, and stays on the first word for reduced motion. */
  var rotator = doc.querySelector('.rotator');
  if (rotator && motionOK) {
    var words = rotator.querySelectorAll('.rotator-word');
    var current = 0, paused = false;
    var holder = rotator.closest('.hero-copy') || rotator;
    holder.addEventListener('mouseenter', function () { paused = true; });
    holder.addEventListener('mouseleave', function () { paused = false; });
    holder.addEventListener('focusin', function () { paused = true; });
    holder.addEventListener('focusout', function () { paused = false; });
    setInterval(function () {
      if (doc.hidden || paused || reduceMotion.matches) return;
      words[current].classList.remove('is-active');
      current = (current + 1) % words.length;
      words[current].classList.add('is-active');
    }, 3500);
  }

  /* ------------------------------------------------------------------
     11. Start
     ------------------------------------------------------------------ */
  var initial = readInitialLang();
  if (initial !== 'vi') applyLang(initial);
  loadEvents();
})();

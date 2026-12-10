(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var EN = window.POLLAN_EN || {};
  var VI_RUNTIME = window.POLLAN_VI_RUNTIME || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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
      if (el.hasAttribute('data-split') || !el.dataset.i18n) return;   /* e.g. the header login button now showing a name */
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
      applyLang(btn.dataset.lang, { animate: true, updateUrl: true });
    });
  });

  /* ------------------------------------------------------------------
     3. Header: border on scroll, mobile menu, active section
     ------------------------------------------------------------------ */
  var header = doc.querySelector('.site-header');
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      updateToTop();
      ticking = false;
    });
  }, { passive: true });

  var toTop = doc.getElementById('to-top');
  function updateToTop() {
    if (!toTop) return;
    var show = window.scrollY > window.innerHeight * 0.9;
    if (show === toTop.classList.contains('is-visible')) return;
    toTop.classList.toggle('is-visible', show);
    toTop.setAttribute('aria-hidden', String(!show));
    toTop.tabIndex = show ? 0 : -1;
  }
  if (toTop) {
    toTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      var brand = doc.querySelector('.brand');
      if (brand) brand.focus({ preventScroll: true });
    });
    updateToTop();
  }

  var nav = doc.getElementById('main-nav');
  var toggle = doc.querySelector('.menu-toggle');
  function updateMenuLabel() {
    if (!toggle) return;
    var open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.querySelector('.visually-hidden').textContent = t(open ? 'nav.menuClose' : 'nav.menu');
  }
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
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.classList.contains('is-open')) setMenu(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, true);
    });
    window.matchMedia('(min-width: 1081px)').addEventListener('change', function (mq) {
      if (mq.matches && nav.classList.contains('is-open')) setMenu(false);
    });
  }

  if ('IntersectionObserver' in window) {
    var navLinks = {};
    doc.querySelectorAll('.main-nav ul a').forEach(function (a) { navLinks[a.hash.slice(1)] = a; });
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = navLinks[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          Object.keys(navLinks).forEach(function (k) { navLinks[k].removeAttribute('aria-current'); });
          link.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(navLinks).forEach(function (id) {
      var s = doc.getElementById(id);
      if (s) sectionObserver.observe(s);
    });
  }

  /* ------------------------------------------------------------------
     7. Map loads only when asked (keeps the page light on mobile data)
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
     8. Booking form: validate on blur, error summary on submit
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
      form.querySelectorAll('.err').forEach(function (el) { el.textContent = ''; });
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
     8b. Events & notices posted by the centre in the portal (public ones only).
         Shown as a banner under the header and as cards in the Events section.
         Everything is inserted as text, never as HTML.
     ------------------------------------------------------------------ */
  var SB_URL = 'https://tdnhmpcyfnhgbnfgengk.supabase.co';
  var SB_KEY = 'sb_publishable__AwIQp-2I9ihm8pLJ3Lakg_e8Yplq0x'; // public key: can only read what the rules allow
  var events = [];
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

  function eventCard(e, today) {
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
    main.appendChild(el('h3', 'event-title', e.title));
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
    var section = doc.getElementById('events');
    if (!section) return;
    var today = isoDay(new Date());
    var upcoming = events.filter(function (e) { return endOf(e) >= today; });
    var past = events.filter(function (e) { return endOf(e) < today; }).reverse().slice(0, 3);
    var list = doc.getElementById('event-list');
    var pastBox = doc.getElementById('event-past');
    var pastList = doc.getElementById('event-past-list');
    list.textContent = ''; pastList.textContent = '';
    upcoming.forEach(function (e) { list.appendChild(eventCard(e, today)); });
    past.forEach(function (e) { pastList.appendChild(eventCard(e, today)); });
    list.hidden = !upcoming.length;
    pastBox.hidden = !past.length;
    section.hidden = !upcoming.length && !past.length;
    var navItem = doc.getElementById('nav-events');
    if (navItem) navItem.hidden = section.hidden;

    // Banner: the nearest event that is on now or coming up (unless this visitor closed it)
    var banner = doc.getElementById('event-banner');
    banner.textContent = '';
    var next = upcoming[0];
    var closed = null;
    try { closed = localStorage.getItem('pollan-banner-closed'); } catch (err) {}
    if (!next || closed === next.id) { banner.hidden = true; return; }
    var inner = el('div', 'container event-banner-inner');
    var link = el('a', 'event-banner-link');
    link.href = '#events';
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
    if (!('fetch' in window)) return;
    var from = new Date(); from.setDate(from.getDate() - 60);
    var since = isoDay(from);
    var url = SB_URL + '/rest/v1/announcements?select=id,kind,title,body,location,starts_on,start_time,ends_on'
      + '&audience=eq.public&or=(ends_on.gte.' + since + ',and(ends_on.is.null,starts_on.gte.' + since + '))&order=starts_on.asc';
    fetch(url, { headers: { apikey: SB_KEY } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) { events = Array.isArray(rows) ? rows : []; renderEvents(); })
      .catch(function () { /* events are optional: the page works without them */ });
  }
  /* ------------------------------------------------------------------
     9. Start
     ------------------------------------------------------------------ */
  if (new URLSearchParams(location.search).get('review') === '1') root.classList.add('review-mode');

  // Already logged in to the portal on this device? Then the header button shows the person's name
  // instead of "Log in" ("My account" until the name is known). The portal keeps its login and the
  // name in this browser's storage; the name is only fetched from our own database with that login.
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

  // Course fees are not in the page: they come from our database, which only gives them to
  // signed-in accounts the centre has approved (parents, teachers, admins).
  (function unlockFees() {
    var grid = doc.getElementById('fee-grid'), gate = doc.getElementById('fee-gate');
    if (!grid) return;
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem('sb-tdnhmpcyfnhgbnfgengk-auth-token') || 'null'); } catch (e) {}
    if (!saved || !saved.refresh_token) return;
    var fees = null;
    function money(n) { return (lang === 'en' ? n.toLocaleString('en-US') : n.toLocaleString('de-DE')) + 'đ'; }   /* 1,750,000đ / 1.750.000đ */
    function show() {
      grid.querySelectorAll('.fee-amt').forEach(function (el) {
        var n = fees[el.dataset.fee];
        if (n) el.textContent = money(n);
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
     Motion: "blur fade" reveal (after Magic UI's Blur Fade on 21st.dev).
     Items in a grid come in one after another; each item animates once,
     then its reveal styles are removed so hover effects stay crisp.
     Content stays visible if this never runs; off for reduced motion.
     ------------------------------------------------------------------ */
  var STAGGER_GRIDS = '.programme-grid, .feature-grid, .card-grid-3, .steps, .faq-list, .event-list';
  var revealObserver = null;
  function finishReveal(node) {
    node.classList.remove('reveal', 'is-visible');
    node.style.transitionDelay = '';
  }
  function observeReveals(scope) {
    if (!revealObserver) return;
    // A grid reveals item by item instead of as one block
    scope.querySelectorAll(STAGGER_GRIDS).forEach(function (grid) {
      grid.classList.remove('reveal');
      Array.prototype.forEach.call(grid.children, function (item) {
        if (!item.dataset.revealed) item.classList.add('reveal');
      });
    });
    scope.querySelectorAll('.reveal').forEach(function (node) { revealObserver.observe(node); });
  }
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    root.classList.add('reveal-on');
    revealObserver = new IntersectionObserver(function (entries) {
      var shown = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var node = entry.target;
        revealObserver.unobserve(node);
        node.dataset.revealed = '1';
        // Items that arrive together come in 90ms apart (at most ~0.45s in total)
        node.style.transitionDelay = Math.min(shown, 5) * 90 + 'ms';
        shown += 1;
        node.classList.add('is-visible');
        setTimeout(function () { finishReveal(node); }, 1400);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    observeReveals(doc);
  }

  var motionOK = !reduceMotion.matches;

  /* Rotating word in the opening line (after "Animated hero" by Tommy Jepsen, 21st.dev):
     "Tiếng Anh cho [trẻ em từ 4 tuổi → học sinh THCS – THPT → …]" */
  var rotator = doc.querySelector('.rotator');
  if (rotator && motionOK) {
    var words = rotator.querySelectorAll('.rotator-word');
    var current = 0;
    rotator.classList.add('is-live');
    setInterval(function () {
      if (doc.hidden) return;
      var leaving = words[current];
      current = (current + 1) % words.length;
      words.forEach(function (w) { w.classList.remove('is-leaving'); });
      leaving.classList.remove('is-active');
      leaving.classList.add('is-leaving');
      words[current].classList.add('is-active');
    }, 2600);
  }

  /* Flowing lines behind the opening section (after "Background Paths" by Kokonut UI, 21st.dev, MIT).
     Thin green curves with a slow light running along them; paused when off screen. */
  var intro = doc.querySelector('.intro');
  if (intro && motionOK) {
    var NS = 'http://www.w3.org/2000/svg';
    var bg = doc.createElementNS(NS, 'svg');
    bg.setAttribute('class', 'intro-paths');
    bg.setAttribute('viewBox', '0 0 696 316');
    // On a tall phone screen "slice" would show only a thin strip of the curves,
    // so there the drawing is stretched to fill the section and lines keep a fixed pixel width
    var narrow = window.innerWidth < 700;
    bg.setAttribute('preserveAspectRatio', narrow ? 'none' : 'xMidYMid slice');
    if (narrow) bg.classList.add('is-narrow');
    bg.setAttribute('aria-hidden', 'true');
    bg.setAttribute('focusable', 'false');
    var layers = [1, -1];
    layers.forEach(function (pos) {
      for (var i = 0; i < 36; i += 2) {
        var a = 380 - i * 5 * pos, b = 312 - i * 5 * pos, c = 152 - i * 5 * pos, d = 616 - i * 5 * pos, e = 684 - i * 5 * pos;
        var p = doc.createElementNS(NS, 'path');
        p.setAttribute('d', 'M-' + a + ' -' + (189 + i * 6) + 'C-' + a + ' -' + (189 + i * 6) + ' -' + b + ' ' + (216 - i * 6) + ' ' + c + ' ' + (343 - i * 6) +
          'C' + d + ' ' + (470 - i * 6) + ' ' + e + ' ' + (875 - i * 6) + ' ' + e + ' ' + (875 - i * 6));
        p.setAttribute('pathLength', '1');
        p.style.strokeWidth = narrow ? (1 + i * 0.035).toFixed(2) : (0.5 + i * 0.03).toFixed(2);
        p.style.opacity = narrow ? Math.min(0.75, 0.22 + i * 0.02).toFixed(3) : (0.12 + i * 0.016).toFixed(3);
        p.style.animationDuration = (18 + ((i * 7) % 11)) + 's';
        p.style.animationDelay = -((i * 1.7) % 9) + 's';
        bg.appendChild(p);
      }
    });
    intro.insertBefore(bg, intro.firstChild);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        bg.classList.toggle('is-paused', !entries[0].isIntersecting);
      }).observe(intro);
    }
  }

  /* Scroll-linked effects, one requestAnimationFrame per scroll:
     - activity photos tilt back and straighten as they scroll in
       (after "Container Scroll Animation" by Aceternity, 21st.dev)
     - admission steps: a line runs from step 1 to step 5 and each number fills
       as the line reaches it (after Aceternity's "Timeline") */
  var tiltItems = Array.prototype.slice.call(doc.querySelectorAll('.gallery-grid figure'));
  var steps = doc.querySelector('.steps');
  var stepNums = steps ? Array.prototype.slice.call(steps.querySelectorAll('.step-num')) : [];
  var line = null, lineFill = null, lineVertical = false, lineLen = 0, stepFracs = [];

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function layoutLine() {
    if (!line) return;
    var box = steps.getBoundingClientRect();
    var centers = stepNums.map(function (n) {
      var r = n.getBoundingClientRect();
      return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
    });
    var first = centers[0], last = centers[centers.length - 1];
    var sameX = centers.every(function (c) { return Math.abs(c.x - first.x) < 2; });
    var sameY = centers.every(function (c) { return Math.abs(c.y - first.y) < 2; });
    line.hidden = !(sameX || sameY);
    lineVertical = sameX;
    if (line.hidden) return;
    lineLen = sameX ? last.y - first.y : last.x - first.x;
    line.classList.toggle('is-vertical', sameX);
    line.style.left = first.x + 'px';
    line.style.top = first.y + 'px';
    line.style.width = sameX ? '' : lineLen + 'px';
    line.style.height = sameX ? lineLen + 'px' : '';
    stepFracs = centers.map(function (c) { return lineLen ? (sameX ? c.y - first.y : c.x - first.x) / lineLen : 0; });
  }

  function onScrollFrame() {
    motionTicking = false;
    var vh = window.innerHeight;
    // Photos: progress 0 when the photo's top enters the screen, 1 when it reaches 40% from the top
    tiltItems.forEach(function (fig) {
      var r = fig.getBoundingClientRect();
      var p = clamp01((vh - r.top) / (vh * 0.6));
      var ease = 1 - Math.pow(1 - p, 3);
      fig.style.transform = 'perspective(1100px) rotateX(' + ((1 - ease) * 22).toFixed(2) + 'deg) scale(' + (0.9 + 0.1 * ease).toFixed(3) + ')';
      fig.style.opacity = (0.35 + 0.65 * ease).toFixed(3);
    });
    // Timeline (re-measured each frame: the cards may still be settling after their reveal)
    if (line) {
      layoutLine();
      // The line shows up together with the first step card, not before it
      line.classList.toggle('is-on', !!stepNums[0].parentNode.dataset.revealed);
    }
    if (line && !line.hidden && lineLen) {
      var lr = line.getBoundingClientRect();
      var p2 = lineVertical
        ? clamp01((vh * 0.6 - lr.top) / lineLen)
        : clamp01((vh * 0.85 - lr.top) / (vh * 0.45));
      lineFill.style.transform = (lineVertical ? 'scaleY(' : 'scaleX(') + p2.toFixed(4) + ')';
      stepNums.forEach(function (n, k) { n.parentNode.classList.toggle('is-done', p2 >= stepFracs[k] - 0.001 && p2 > 0); });
    }
  }
  var motionTicking = false;
  // One update per frame; a timer backs it up so photos never stay tilted if a browser pauses frames
  function requestFrame() {
    if (motionTicking) return;
    motionTicking = true;
    var done = false;
    var run = function () { if (!done) { done = true; onScrollFrame(); } };
    window.requestAnimationFrame(run);
    setTimeout(run, 120);
  }

  if (motionOK && (tiltItems.length || steps)) {
    tiltItems.forEach(function (fig) { fig.classList.add('tilt-in'); });
    if (steps && stepNums.length > 1) {
      steps.classList.add('steps-animate');
      line = doc.createElement('div');
      line.className = 'steps-line';
      line.setAttribute('aria-hidden', 'true');
      lineFill = doc.createElement('span');
      line.appendChild(lineFill);
      steps.appendChild(line);
    }
    layoutLine();
    onScrollFrame();
    window.addEventListener('scroll', requestFrame, { passive: true });
    window.addEventListener('resize', function () { layoutLine(); requestFrame(); });
    window.addEventListener('load', function () { layoutLine(); requestFrame(); });
  }

  // Event cards arrive later (after the fetch), so watch them too
  var renderEventsBase = renderEvents;
  renderEvents = function () {
    renderEventsBase();
    var section = doc.getElementById('events');
    if (section) observeReveals(section);
  };

  var initial = readInitialLang();
  if (initial !== 'vi') applyLang(initial);
  loadEvents();
})();

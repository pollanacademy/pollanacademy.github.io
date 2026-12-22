/* Seasonal themes for the public pages and the portal. Each theme is a complete design of the site, kept in its own files:
     seasons/<id>.css   the design (required)      seasons/<id>/*.svg   its artwork
     seasons/<id>.js    particles and extras (optional: a missing file is fine)
   Only an admin can choose the theme (portal → Thông báo → Giao diện lễ hội); it is stored in the
   database table site_theme, which everyone can read and only admins can change.
   ?theme=christmas (or tet, midautumn, halloween, valentine, none) previews a theme on this device only.
   portal.html asks for its own small set with <script data-set="portal-">: seasons/portal-<id>.css, no .js.
   This file: finds out the theme, swaps stylesheets, puts empty drawing layers (scenes) and one line of
   greeting into the page, and runs the particles. The small script in <head> does the first paint.
   How to add a theme: plans/reports/2026-12-22-themes-guide.md */
(function () {
  'use strict';
  var SB_URL = 'https://tdnhmpcyfnhgbnfgengk.supabase.co';
  var SB_KEY = 'sb_publishable__AwIQp-2I9ihm8pLJ3Lakg_e8Yplq0x'; // public key: the database rules only let it read the theme
  var KEY = 'pollan-fest', LIST = ['christmas', 'tet', 'midautumn', 'halloween', 'valentine'];
  var MSG = {
    christmas: { vi: 'Giáng sinh an lành từ Pollan Academy!', en: 'Merry Christmas from Pollan Academy!' },
    tet: { vi: 'Chúc mừng năm mới! An khang thịnh vượng', en: 'Happy Lunar New Year from Pollan Academy!' },
    midautumn: { vi: 'Vui Tết Trung thu cùng Pollan Academy!', en: 'Happy Mid-Autumn Festival from Pollan Academy!' },
    halloween: { vi: 'Halloween vui vẻ! Cho kẹo hay bị ghẹo?', en: 'Happy Halloween! Trick or treat?' },
    valentine: { vi: 'Ngày Valentine ấm áp, trao nhau lời yêu thương!', en: 'Happy Valentine\'s Day! Share a little kindness.' }
  };
  /* Where scenes go: [selector, class]. The first hero found also gets the greeting and the particles. */
  var HOSTS = [['.hero, .page-hero', 'is-hero'], ['.band-dark', 'is-band'], ['.cta-band', 'is-cta'], ['.site-footer', 'is-footer']];
  var COPY = '.hero-copy, .page-hero-grid > div:first-child, .auth-hero-inner';   /* .auth-hero-inner: portal log-in page */

  var doc = document, root = doc.documentElement, cur = null, turn = 0, motion = null, SPEC = {}, asked = {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var SET = (doc.currentScript && doc.currentScript.getAttribute('data-set')) || '';
  var version = ((doc.currentScript && doc.currentScript.src) || '').split('?')[1] || '';

  function valid(t) { return LIST.indexOf(t) >= 0 ? t : 'none'; }
  function lang() { return /^en/i.test(root.lang || '') ? 'en' : 'vi'; }
  function file(name) { return 'seasons/' + name + (version ? '?' + version : ''); }

  /* ---------- scenes and greeting ---------- */
  function makeScene(kind) {
    var s = doc.createElement('div');
    s.className = 'season-scene ' + kind; s.setAttribute('aria-hidden', 'true');
    for (var i = 1; i <= 8; i++) s.appendChild(doc.createElement('i')).className = 's' + i;
    return s;
  }
  function fill() {
    if (!cur || cur === 'none') return;
    HOSTS.forEach(function (h) {
      doc.querySelectorAll(h[0]).forEach(function (host) {
        if (host.classList.contains('season-host')) return;
        host.insertBefore(makeScene(h[1]), host.firstChild);
        host.classList.add('season-host');
      });
    });
    /* Home: a scene whose bottom edge is the top of the facts strip, however tall the strip gets */
    var facts = doc.querySelector('.hero > .container');
    if (facts && !doc.querySelector('.season-ground')) {
      var ground = doc.createElement('div');
      ground.className = 'season-ground';
      ground.appendChild(makeScene('is-ground'));
      facts.parentNode.insertBefore(ground, facts);
    }
    var copy = doc.querySelector(COPY);
    if (copy && !doc.querySelector('.season-greeting')) {
      var g = doc.createElement('p');
      g.className = 'season-greeting';
      copy.insertBefore(g, copy.firstChild);
      setText();
    }
  }
  function empty() {
    doc.querySelectorAll('.season-scene, .season-ground, .season-greeting').forEach(function (x) { x.remove(); });
    doc.querySelectorAll('.season-host').forEach(function (x) { x.classList.remove('season-host'); });
  }
  function setText() {
    var g = doc.querySelector('.season-greeting');
    if (g && MSG[cur]) g.textContent = MSG[cur][lang()];
  }
  /* The browser's own bar takes the theme's colour: --browser-color in seasons/<id>.css */
  function barColour() {
    var m = doc.querySelector('meta[name="theme-color"]');
    if (!m) return;
    if (!m.dataset.normal) m.dataset.normal = m.content;
    m.content = (cur !== 'none' && getComputedStyle(root).getPropertyValue('--browser-color').trim()) || m.dataset.normal;
  }

  /* ---------- motion: particles on a canvas inside the hero scene, plus the theme's own mount() ---------- */
  function rnd(r) { return typeof r === 'number' ? r : r[0] + Math.random() * (r[1] - r[0]); }
  function Particles(scene, groups) {
    var cv = doc.createElement('canvas'), g = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    var parts = [], quiet = [], W = 0, H = 0, raf = 0, last = 0, seen = true;
    scene.insertBefore(cv, scene.children[4]);            /* between .s4 (far) and .s5 (near) */

    groups.forEach(function (r) {
      var px = Math.ceil((r.size.length ? r.size[1] : r.size) * dpr);
      r.img = r.sprites.map(function (s) {                 /* a sprite is one drawing, or [drawing, drawing…] = frames */
        return [].concat(s).map(function (draw) {
          var c = doc.createElement('canvas'), k = c.getContext('2d');
          c.width = c.height = px; k.scale(px / 100, px / 100); k.translate(50, 50);
          if (typeof draw === 'string') {                  /* a picture file, e.g. 'seasons/valentine/heart.svg' */
            var im = new Image();
            im.onload = function () { k.drawImage(im, -50, -50, 100, 100); };
            im.src = draw;
          } else draw(k);
          return c;
        });
      });
    });
    function make(r) {
      var dir = r.bothWays && Math.random() < .5 ? -1 : 1;
      return { r: r, img: r.img[Math.floor(Math.random() * r.img.length)], s: rnd(r.size), a: rnd(r.alpha || 1),
        x: Math.random() * W, y: Math.random() * H, vx: rnd(r.vx || 0) * dir, vy: rnd(r.vy || 0), dir: dir,
        ph: Math.random() * 6.28, rot: r.spin ? Math.random() * 6.28 : 0, spin: rnd(r.spin ? [-r.spin, r.spin] : 0) };
    }
    function size() {
      var b = cv.getBoundingClientRect();
      W = b.width; H = b.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      parts = [];
      groups.forEach(function (r) {
        var n = Math.max(r.count[0], Math.min(r.count[1], Math.round(W * H / (r.per || 30000))));
        while (n-- > 0 && parts.length < 44) parts.push(make(r));
      });
      calm();
    }
    /* Where the words are, so particles fade to r.calm (default .25) behind them */
    function calm() {
      var b = cv.getBoundingClientRect(), range = doc.createRange();
      quiet = Array.prototype.map.call(scene.parentNode.querySelectorAll('h1, p, .btn, .text-link, dl'), function (el) {
        range.selectNodeContents(el);
        var q = range.getBoundingClientRect();
        return [q.left - b.left, q.top - b.top, q.right - b.left, q.bottom - b.top];
      });
    }
    function near(p) {                                     /* 1 = on the words, 0 = 40px or more away */
      var k = 0;
      for (var i = 0; i < quiet.length; i++) {
        var q = quiet[i], d = Math.max(q[0] - p.x, p.x - q[2], q[1] - p.y, p.y - q[3]);
        k = Math.max(k, 1 - Math.max(0, d) / 40);
      }
      return Math.min(1, k);
    }
    function frame(ts) {
      var dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        var r = p.r, m = p.s;
        p.ph += dt; p.rot += p.spin * dt;
        p.x += (p.vx + Math.cos(p.ph * .8) * (r.sway || 0)) * dt; p.y += (p.vy + Math.sin(p.ph * 1.7) * (r.bob || 0)) * dt;
        if (p.y > H + m) { p.y = -m; p.x = Math.random() * W; } else if (p.y < -m) { p.y = H + m; p.x = Math.random() * W; }
        if (p.x > W + m) p.x = -m; else if (p.x < -m) p.x = W + m;
        g.globalAlpha = p.a * (1 - near(p) * (1 - (r.calm == null ? .25 : r.calm)));
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot + Math.sin(p.ph) * (r.rock || 0)); g.scale(p.dir, 1);
        g.drawImage(p.img[Math.floor(p.ph * (r.fps || 0)) % p.img.length], -m / 2, -m / 2, m, m);
        g.restore();
      });
      raf = requestAnimationFrame(frame);
    }
    function run() { cancelAnimationFrame(raf); last = 0; if (seen && !doc.hidden) raf = requestAnimationFrame(frame); }
    var io = new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; run(); });
    var ro = new ResizeObserver(function () { if (Math.abs(cv.clientWidth - W) > 1 || Math.abs(cv.clientHeight - H) > 1) size(); });
    var words = new MutationObserver(function () { setTimeout(calm, 60); });
    size(); run();
    io.observe(cv); ro.observe(cv);
    words.observe(root, { attributes: true, attributeFilter: ['lang'] });
    doc.addEventListener('visibilitychange', run);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(calm);
    return function () {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); words.disconnect();
      doc.removeEventListener('visibilitychange', run); cv.remove();
    };
  }
  function stopMotion() { if (motion) motion.forEach(function (f) { try { f(); } catch (e) {} }); motion = null; }
  function startMotion() {
    stopMotion();
    var spec = SPEC[cur], scene = doc.querySelector('.season-scene.is-hero');
    if (!spec || doc.readyState === 'loading') return;
    motion = [];
    if (scene && spec.particles && !reduce.matches) motion.push(Particles(scene, spec.particles));
    if (spec.mount) { var off = spec.mount({ scene: scene, reduced: reduce.matches }); if (off) motion.push(off); }
  }
  function loadExtras(t) {
    if (t === 'none' || SET || asked[t]) return;
    asked[t] = 1;
    var s = doc.createElement('script');
    s.src = file(t + '.js'); s.async = true;
    s.onerror = function () { s.remove(); };
    doc.head.appendChild(s);
  }
  /* seasons/<id>.js calls this once: PollanSeason.add('tet', { particles: [ … ], mount: function () { … return undo; } }) */
  window.PollanSeason = { add: function (id, spec) { SPEC[id] = spec; if (id === cur) startMotion(); }, fill: fill };   /* fill: the portal draws its log-in page later */

  /* ---------- switching ---------- */
  function showPage() { root.classList.remove('fest-wait'); }
  function become(t) {
    cur = t;
    stopMotion(); empty();
    if (t === 'none') root.removeAttribute('data-fest'); else root.setAttribute('data-fest', t);
    fill(); barColour(); loadExtras(t); startMotion();
    try { window.dispatchEvent(new CustomEvent('pollan:fest', { detail: t })); } catch (e) {}
  }
  function go(t) {
    t = valid(t);
    var mine = ++turn;                                     /* a newer choice cancels an older one still loading */
    if (t === cur) { showPage(); return; }
    if (t === 'none') { swap(t, null, mine); return; }
    var link = doc.createElement('link'), at = doc.getElementById('season-loader');
    link.rel = 'stylesheet'; link.media = 'not all';       /* download without applying */
    link.onload = function () { link.onload = null; if (mine === turn) swap(t, link, mine); else link.remove(); };
    link.onerror = function () { link.remove(); if (mine === turn) showPage(); };   /* keep the look we have */
    link.href = file(SET + t + '.css');
    doc.head.insertBefore(link, at ? at.nextSibling : null);
  }
  function swap(t, link, mine) {
    function commit() {
      if (mine !== turn) { if (link) link.remove(); return; }   /* a newer choice came in while the switch was starting */
      doc.querySelectorAll('.season-css').forEach(function (x) { x.remove(); });
      if (link) { link.className = 'season-css'; link.media = 'screen'; }
      become(t);
    }
    var hidden = root.classList.contains('fest-wait');
    if (doc.startViewTransition && !reduce.matches && !hidden && !doc.hidden && doc.readyState !== 'loading') {
      var vt = doc.startViewTransition(commit), quiet = function () {};
      vt.ready.catch(quiet); vt.finished.catch(quiet);
    } else commit();
    showPage();
  }

  /* ---------- start ---------- */
  var preview = null, cached = null;
  try { preview = new URLSearchParams(location.search).get('theme'); } catch (e) {}
  try { cached = localStorage.getItem(KEY); } catch (e) {}

  window.PollanTheme = {
    list: LIST.slice(),
    current: function () { return cur || 'none'; },
    show: function (t) { try { localStorage.setItem(KEY, valid(t)); } catch (e) {} go(t); }
  };

  /* The <head> script has already written the stylesheet for a known theme; if that file failed, the look is normal */
  var first = doc.querySelector('.season-css');
  if (first) first.addEventListener('error', function () { if (cur !== 'none' && first.isConnected === false) { become('none'); } });
  if (first && !first.sheet) first.addEventListener('load', function () { barColour(); });
  become(valid(root.getAttribute('data-fest')));

  /* fill the scenes while the page is still arriving, so they are there at the first paint */
  if (doc.readyState === 'loading') {
    var mo = new MutationObserver(fill);
    mo.observe(root, { childList: true, subtree: true });
    doc.addEventListener('DOMContentLoaded', function () { mo.disconnect(); fill(); barColour(); startMotion(); });
  }
  new MutationObserver(setText).observe(root, { attributes: true, attributeFilter: ['lang'] });
  reduce.addEventListener('change', startMotion);

  if (preview !== null) return;
  fetch(SB_URL + '/rest/v1/site_theme?select=theme&id=eq.1', { headers: { apikey: SB_KEY } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (rows) {
      if (!rows || !rows[0]) return showPage();
      var t = valid(rows[0].theme);
      try { localStorage.setItem(KEY, t); } catch (e) {}
      go(t);
    })
    .catch(showPage);
})();

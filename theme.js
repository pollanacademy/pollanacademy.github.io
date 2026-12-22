/* Festive themes for the two games (garden.html, aquarium.html): Christmas, Tết (Lunar New Year), Mid-Autumn,
   Halloween and Valentine. The other pages and the portal use season.js.
   Only an admin can choose the theme (portal → Thông báo → Giao diện lễ hội); it is stored in the
   database table site_theme, which everyone can read and only admins can change.
   This file adds the greeting band under the header, a hat on the penguin logo and the falling
   decorations, and tells the aquarium (event "pollan:fest") so it can decorate the tank.
   ?theme=christmas (or tet, midautumn, halloween, valentine, none) previews a theme on this device only. */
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
  var root = document.documentElement, cur = null, band = null, sky = null;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function valid(t) { return LIST.indexOf(t) >= 0 ? t : 'none'; }
  function lang() { return /^en/i.test(root.lang || '') ? 'en' : 'vi'; }

  /* ---------- little pictures (inline SVG, original drawings) ---------- */
  var INK = '#1F2A24';
  var ICON = {
    christmas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2 4h-1.2l3 4.2h-1.6L18 15h-4.5v3h-3v-3H6l3.8-4.8H8.2l3-4.2H10z" fill="#3FA34D" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/><rect x="10.5" y="18" width="3" height="3.2" fill="#8B5A2B"/><circle cx="12" cy="2.6" r="1.6" fill="#F4C542"/></svg>',
    tet: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#FFD23F" stroke="#E08A00" stroke-width=".8"><circle cx="12" cy="6.3" r="3.6"/><circle cx="17.4" cy="10.2" r="3.6"/><circle cx="15.3" cy="16.6" r="3.6"/><circle cx="8.7" cy="16.6" r="3.6"/><circle cx="6.6" cy="10.2" r="3.6"/></g><circle cx="12" cy="11.6" r="2.6" fill="#E0662E"/></svg>',
    midautumn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5v3" stroke="#FFE2A8" stroke-width="1.4"/><ellipse cx="12" cy="12" rx="7.5" ry="7" fill="#F26B21" stroke="#FFE2A8" stroke-width="1.2"/><path d="M12 5v14M8 6.2c-1.6 3.6-1.6 8 0 11.6M16 6.2c1.6 3.6 1.6 8 0 11.6" stroke="#B8400E" stroke-width="1" fill="none"/><rect x="9" y="3.8" width="6" height="2" rx=".6" fill="#FFD27A"/><rect x="9" y="18.2" width="6" height="2" rx=".6" fill="#FFD27A"/></svg>',
    halloween: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6c1-2 2.5-3 4-3" stroke="#3FA34D" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="12" cy="14" rx="9" ry="7.5" fill="#F57C1F" stroke="#FFB347" stroke-width="1"/><path d="M8 12l2 2H7zM16 12l1 2h-3zM7.5 16.5c2.5 2 6.5 2 9 0l-1.6.4-.9 1-1-1.1-1 1.1-1-1.1-.9 1z" fill="#2A1640"/></svg>',
    valentine: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="1.6" fill="#FFF9EF" stroke="#F3B9C4"/><path d="M2.6 6l9.4 7.4L21.4 6" fill="none" stroke="#7D9BB0" stroke-width="1.3"/><path d="M12 17.2c-3.4-2.2-4.2-3.7-3.6-5.2.6-1.4 2.7-1.5 3.6.2.9-1.7 3-1.6 3.6-.2.6 1.5-.2 3-3.6 5.2z" fill="#C8365F"/></svg>'
  };
  var HANG = {
    christmas: '<svg viewBox="0 0 34 64" aria-hidden="true"><path d="M17 0v30" stroke="#F4C542" stroke-width="1.5"/><rect x="12.5" y="28" width="9" height="6" rx="1.5" fill="#F4C542" stroke="' + INK + '" stroke-width="1.2"/><circle cx="17" cy="46" r="13" fill="#D8343D" stroke="' + INK + '" stroke-width="1.5"/><path d="M6 44c7 4 15 4 22 0" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/><circle cx="12" cy="41" r="3" fill="#fff" opacity=".55"/></svg>',
    tet: '<svg viewBox="0 0 34 64" aria-hidden="true"><path d="M17 0v14" stroke="#FFD23F" stroke-width="1.5"/><rect x="11" y="12" width="12" height="4" rx="1" fill="#FFD23F"/><ellipse cx="17" cy="29" rx="14" ry="13" fill="#D7261E" stroke="#8E1212" stroke-width="1.2"/><path d="M17 16v26M10 18c-3 7-3 15 0 22M24 18c3 7 3 15 0 22" stroke="#FFD23F" stroke-width="1" fill="none" opacity=".8"/><rect x="11" y="41" width="12" height="4" rx="1" fill="#FFD23F"/><path d="M14 45v16M17 45v18M20 45v16" stroke="#FFD23F" stroke-width="1.4"/></svg>',
    midautumn: '<svg viewBox="0 0 34 64" aria-hidden="true"><path d="M17 0v12" stroke="#FFE2A8" stroke-width="1.5"/><path d="M17 12l4.4 9 9.8 1.4-7.1 6.9 1.7 9.8L17 34.5l-8.8 4.6 1.7-9.8-7.1-6.9 9.8-1.4z" fill="#FFC23A" stroke="#C8650F" stroke-width="1.3" stroke-linejoin="round"/><circle cx="17" cy="26" r="4" fill="#FFF3C4" opacity=".9"/><path d="M15 39v14M19 39v14" stroke="#F26B21" stroke-width="1.4"/></svg>',
    halloween: '<svg viewBox="0 0 34 64" aria-hidden="true"><path d="M17 0v40" stroke="#E7DDF5" stroke-width="1"/><g stroke="#E7DDF5" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M12 44l-7-4M12 47l-8 0M12 50l-7 4M13 52l-4 7M22 44l7-4M22 47l8 0M22 50l7 4M21 52l4 7"/></g><ellipse cx="17" cy="48" rx="6.5" ry="7.5" fill="#1B0F29" stroke="#E7DDF5" stroke-width="1"/><circle cx="14.6" cy="46" r="1.6" fill="#FFB347"/><circle cx="19.4" cy="46" r="1.6" fill="#FFB347"/></svg>',
    valentine: '<svg viewBox="0 0 34 64" aria-hidden="true"><path d="M17 0v60" stroke="#FFF9EF" stroke-width="1.4"/><path d="M17 34C6 27 3 22 5 16.5c2-5 9.5-5 12 1 2.5-6 10-6 12-1 2 5.5-1 10.5-12 17.5z" fill="#F3B9C4" stroke="#FFF9EF" stroke-width="1.4"/><path d="M17 34V17.5C19.5 11.5 27 11.5 29 16.5c2 5.5-1 10.5-12 17.5z" fill="#E59AAC"/><path d="M17 56c-6-4-7.5-6.5-6.5-9.5 1-2.7 5-2.7 6.5.5 1.5-3.2 5.5-3.2 6.5-.5 1 3-.5 5.5-6.5 9.5z" fill="#DCE7EE" stroke="#FFF9EF" stroke-width="1.2"/></svg>'
  };
  var HAT = {
    christmas: '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 46C12 26 24 10 42 8c8-1 13 6 12 14l-6-3c-3 8-2 18 0 27z" fill="#D8343D" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 20c5-6 12-9 18-8" stroke="#fff" stroke-width="2.4" fill="none" opacity=".35" stroke-linecap="round"/><rect x="2" y="42" width="52" height="13" rx="6.5" fill="#fff" stroke="' + INK + '" stroke-width="2.4"/><circle cx="55" cy="24" r="6.5" fill="#fff" stroke="' + INK + '" stroke-width="2.4"/></svg>',
    halloween: '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M14 46L30 4c3 6 8 9 14 9-6 4-8 16-6 33z" fill="#3B1F5C" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 38c7 2 15 2 23 0l1 6c-8 2-17 2-25 0z" fill="#F57C1F" stroke="' + INK + '" stroke-width="2"/><ellipse cx="28" cy="48" rx="27" ry="7" fill="#3B1F5C" stroke="' + INK + '" stroke-width="2.4"/></svg>',
    tet: '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M6 54C16 40 28 26 52 12" stroke="#6B3E1F" stroke-width="3.4" fill="none" stroke-linecap="round"/><g stroke="#E08A00" stroke-width="1.2" fill="#FFD23F"><g transform="translate(40 18)"><circle cx="0" cy="-6" r="5.4"/><circle cx="5.7" cy="-1.9" r="5.4"/><circle cx="3.5" cy="4.9" r="5.4"/><circle cx="-3.5" cy="4.9" r="5.4"/><circle cx="-5.7" cy="-1.9" r="5.4"/></g><g transform="translate(20 38) scale(.75)"><circle cx="0" cy="-6" r="5.4"/><circle cx="5.7" cy="-1.9" r="5.4"/><circle cx="3.5" cy="4.9" r="5.4"/><circle cx="-3.5" cy="4.9" r="5.4"/><circle cx="-5.7" cy="-1.9" r="5.4"/></g></g><circle cx="40" cy="18" r="3.4" fill="#E0662E"/><circle cx="20" cy="38" r="2.6" fill="#E0662E"/></svg>',
    midautumn: '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 2v10" stroke="#8C3F06" stroke-width="2"/><path d="M30 12l5.6 11.4 12.6 1.8-9.1 8.9 2.1 12.5L30 40.7l-11.2 5.9 2.1-12.5-9.1-8.9 12.6-1.8z" fill="#FFC23A" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/><circle cx="30" cy="29" r="5" fill="#FFF3C4"/></svg>',
    valentine: '<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="5" y="14" width="50" height="35" rx="3" fill="#FFF9EF" stroke="' + INK + '" stroke-width="2.4"/><path d="M6.5 16.5L30 35l23.5-18.5" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M30 46c-8.5-5.5-10.5-9.5-9-13 1.5-3.5 7-3.8 9 .6 2-4.4 7.5-4.1 9-.6 1.5 3.5-.5 7.5-9 13z" fill="#C8365F" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/></svg>'
  };

  /* ---------- the greeting band and its string of lights / bunting / lanterns ---------- */
  function stringSVG(t, w) {
    var n = Math.max(6, Math.round(w / 46)), step = w / n, s = '', i, x;
    var path = 'M0 4';
    for (i = 0; i < n; i++) { x = i * step; path += ' Q' + (x + step / 2).toFixed(1) + ' 14 ' + (x + step).toFixed(1) + ' 4'; }
    s += '<path d="' + path + '" stroke="' + (t === 'halloween' ? '#E7DDF5' : t === 'midautumn' ? '#FFE2A8' : t === 'tet' ? '#FFD23F' : t === 'valentine' ? '#FFF9EF' : '#1A6B3A') + '" stroke-width="1.6" fill="none" opacity=".9"/>';
    var cols = { christmas: ['#FF5A5F', '#FFD23F', '#4FC3F7', '#7CD67C'], tet: ['#FFD23F', '#FF8A3D'], midautumn: ['#FFC23A', '#FF7A3D', '#FFE2A8'], halloween: ['#FF8A2A', '#8B5CF6', '#7CD67C'], valentine: ['#F3B9C4', '#FFF9EF', '#B9CEDB'] }[t];
    for (i = 0; i < n; i++) {
      x = i * step + step / 2; var c = cols[i % cols.length];
      if (t === 'christmas') s += '<g class="fest-bulb"><rect x="' + (x - 2.5) + '" y="8" width="5" height="3" fill="#335"/><ellipse cx="' + x + '" cy="15" rx="3.6" ry="5" fill="' + c + '"/></g>';
      else if (t === 'halloween' || t === 'tet') s += '<path d="M' + (x - 7) + ' 9 L' + (x + 7) + ' 9 L' + x + ' 21z" fill="' + c + '" opacity=".95"/>';
      else if (t === 'valentine') s += '<path d="M' + x + ' 21c-6-4-7.4-6.6-6.3-9.3 1-2.5 4.9-2.5 6.3.6 1.4-3.1 5.3-3.1 6.3-.6 1.1 2.7-.3 5.3-6.3 9.3z" fill="' + c + '"/>';
      else s += '<g class="fest-bulb"><ellipse cx="' + x + '" cy="15" rx="4.5" ry="5" fill="' + c + '"/><rect x="' + (x - 2.5) + '" y="9" width="5" height="1.6" fill="#FFE2A8"/></g>';
    }
    return '<svg width="' + w + '" height="22" viewBox="0 0 ' + w + ' 22" aria-hidden="true">' + s + '</svg>';
  }
  function makeBand(t) {
    var el = document.createElement('div');
    el.className = 'fest-band'; el.setAttribute('role', 'note');
    el.innerHTML = '<div class="fest-string"></div><span class="fest-hang l">' + HANG[t] + '</span>' +
      '<span class="fest-ico">' + ICON[t] + '</span><span class="fest-msg"></span><span class="fest-ico">' + ICON[t] + '</span>' +
      '<span class="fest-hang r">' + HANG[t] + '</span>';
    return el;
  }
  function placeBand(el) {
    var header = document.querySelector('header.site-header, header.top, body > header');
    if (header && header.parentNode) header.parentNode.insertBefore(el, header.nextSibling);
    else document.body.insertBefore(el, document.body.firstChild);
  }
  function drawString() { if (band) band.querySelector('.fest-string').innerHTML = stringSVG(cur, Math.max(200, band.clientWidth)); }
  function setText() { if (band) band.querySelector('.fest-msg').textContent = MSG[cur][lang()]; }

  /* ---------- the hat on the penguin logo ---------- */
  function hatOn(t) {
    document.querySelectorAll('.brand img').forEach(function (img) {
      var wrap = img.parentNode.classList.contains('fest-logo') ? img.parentNode : null;
      if (!wrap) { wrap = document.createElement('span'); wrap.className = 'fest-logo'; img.parentNode.insertBefore(wrap, img); wrap.appendChild(img); }
      var old = wrap.querySelector('.fest-hat'); if (old) old.remove();
      if (t !== 'none') { var h = document.createElement('span'); h.className = 'fest-hat'; h.innerHTML = HAT[t]; wrap.appendChild(h); }
    });
  }

  /* ---------- falling / floating decorations (one light canvas, paused when the tab is hidden) ---------- */
  function sprite(size, draw) { var c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return c; }
  function flower(g, s, petal, mid, edge) {
    g.translate(s / 2, s / 2); g.fillStyle = petal; g.strokeStyle = edge; g.lineWidth = s * .03;
    for (var k = 0; k < 5; k++) { var a = k * 1.2566 - 1.5708; g.beginPath(); g.arc(Math.cos(a) * s * .2, Math.sin(a) * s * .2, s * .19, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = mid; g.beginPath(); g.arc(0, 0, s * .12, 0, 7); g.fill();
  }
  var SPR = {
    snow: function () { return sprite(40, function (g, s) {
      g.translate(s / 2, s / 2); g.strokeStyle = '#8FBCE0'; g.lineWidth = 3.2; g.lineCap = 'round';
      for (var k = 0; k < 6; k++) { g.rotate(1.0472); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -16); g.moveTo(0, -9); g.lineTo(-5, -14); g.moveTo(0, -9); g.lineTo(5, -14); g.stroke(); }
      g.strokeStyle = '#fff'; g.lineWidth = 1.3;
      for (k = 0; k < 6; k++) { g.rotate(1.0472); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -15); g.stroke(); }
    }); },
    dot: function () { return sprite(24, function (g, s) { var gr = g.createRadialGradient(12, 12, 1, 12, 12, 11); gr.addColorStop(0, '#fff'); gr.addColorStop(.6, '#D6E9F7'); gr.addColorStop(1, 'rgba(143,188,224,0)'); g.fillStyle = gr; g.beginPath(); g.arc(12, 12, 11, 0, 7); g.fill(); }); },
    mai: function () { return sprite(40, function (g, s) { flower(g, s, '#FFD23F', '#E0662E', '#E08A00'); }); },
    peach: function () { return sprite(40, function (g, s) { flower(g, s, '#FFB7C9', '#E2577C', '#E58FA5'); }); },
    petal: function () { return sprite(24, function (g) { g.translate(12, 12); g.fillStyle = '#FFC4D3'; g.strokeStyle = '#E58FA5'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 9, 5, .4, 0, 7); g.fill(); g.stroke(); }); },
    lantern: function () { return sprite(48, function (g) {
      var gr = g.createRadialGradient(24, 26, 2, 24, 26, 24); gr.addColorStop(0, 'rgba(255,210,122,.75)'); gr.addColorStop(1, 'rgba(255,210,122,0)'); g.fillStyle = gr; g.fillRect(0, 0, 48, 48);
      g.fillStyle = '#F26B21'; g.strokeStyle = '#8C3F06'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(24, 26, 11, 12, 0, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = '#B8400E'; g.beginPath(); g.moveTo(24, 14); g.lineTo(24, 38); g.moveTo(18, 16); g.quadraticCurveTo(14, 26, 18, 36); g.moveTo(30, 16); g.quadraticCurveTo(34, 26, 30, 36); g.stroke();
      g.fillStyle = '#FFD27A'; g.fillRect(19, 12, 10, 3); g.fillRect(19, 37, 10, 3);
      g.fillStyle = 'rgba(255,243,196,.85)'; g.beginPath(); g.ellipse(21, 23, 3, 5, 0, 0, 7); g.fill();
    }); },
    star: function () { return sprite(24, function (g) { g.translate(12, 12); g.fillStyle = '#FFE2A8'; g.beginPath(); for (var k = 0; k < 10; k++) { var r = k % 2 ? 4 : 10, a = k * .6283 - 1.5708; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }); },
    heart: function (col, edge) { return sprite(36, function (g) { g.translate(18, 18); g.fillStyle = col; g.strokeStyle = edge; g.lineWidth = 1.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-20, 0, -13, -15, 0, -6); g.bezierCurveTo(13, -15, 20, 0, 0, 14); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = .4; g.beginPath(); g.moveTo(0, -6); g.lineTo(0, 13); g.stroke(); }); },
    letter: function () { return sprite(36, function (g) { g.translate(18, 18); g.fillStyle = '#FFF9EF'; g.strokeStyle = '#7D9BB0'; g.lineWidth = 1.4; g.lineJoin = 'round'; g.beginPath(); g.rect(-15, -10, 30, 20); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-15, -10); g.lineTo(0, 2); g.lineTo(15, -10); g.stroke(); g.fillStyle = '#C8365F'; g.beginPath(); g.arc(0, 2.5, 3.6, 0, 7); g.fill(); }); },
    leaf: function (col) { return sprite(36, function (g) { g.translate(18, 18); g.rotate(.5); g.fillStyle = col; g.strokeStyle = 'rgba(60,30,10,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -15); g.quadraticCurveTo(12, -4, 0, 15); g.quadraticCurveTo(-12, -4, 0, -15); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -12); g.lineTo(0, 13); g.stroke(); }); },
    bat: function (up) { return sprite(56, function (g) {
      g.translate(28, 28); g.fillStyle = '#2A1640'; g.beginPath();
      var wy = up ? -16 : 6;
      g.moveTo(-4, -2); g.quadraticCurveTo(-14, wy - 4, -26, wy); g.quadraticCurveTo(-20, wy + 6, -22, wy + 12); g.quadraticCurveTo(-14, 4, -4, 4);
      g.lineTo(4, 4); g.quadraticCurveTo(14, 4, 22, wy + 12); g.quadraticCurveTo(20, wy + 6, 26, wy); g.quadraticCurveTo(14, wy - 4, 4, -2); g.closePath(); g.fill();
      g.beginPath(); g.ellipse(0, 1, 6, 7, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(-5, -4); g.lineTo(-4, -10); g.lineTo(-1, -5); g.moveTo(5, -4); g.lineTo(4, -10); g.lineTo(1, -5); g.fill();
      g.fillStyle = '#FFB347'; g.beginPath(); g.arc(-2.2, -1, 1.4, 0, 7); g.arc(2.2, -1, 1.4, 0, 7); g.fill();
    }); }
  };

  function Sky(t) {
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), parts = [], raf = 0, last = 0, W = 0, H = 0, dpr = Math.min(1.5, window.devicePixelRatio || 1), dead = false;
    cv.className = 'fest-sky'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var S = {};
    if (t === 'christmas') { S.a = SPR.snow(); S.b = SPR.dot(); }
    else if (t === 'tet') { S.a = SPR.mai(); S.b = SPR.peach(); S.c = SPR.petal(); }
    else if (t === 'midautumn') { S.a = SPR.lantern(); S.b = SPR.star(); }
    else if (t === 'valentine') { S.a = SPR.heart('#F3B9C4', '#D9788A'); S.b = SPR.letter(); S.c = SPR.heart('#DCE7EE', '#7D9BB0'); }
    else { S.a = SPR.bat(true); S.a2 = SPR.bat(false); S.b = SPR.leaf('#E8812A'); S.c = SPR.leaf('#B85A1E'); }
    function size() { W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function make(p, fresh) {
      p.ph = rnd(0, 6.28); p.rot = rnd(0, 6.28); p.spin = rnd(-1, 1);
      if (t === 'midautumn') {
        p.star = Math.random() < .45; p.img = p.star ? S.b : S.a; p.s = p.star ? rnd(8, 14) : rnd(44, 64);
        p.x = rnd(0, W); p.y = fresh ? rnd(0, H) : H + 40; p.vy = p.star ? 0 : -rnd(10, 22); p.vx = 0; p.life = p.star ? rnd(2, 6) : 0;
        if (p.star) p.y = rnd(0, H);
      } else if (t === 'halloween' && Math.random() < .3) {
        p.bat = true; p.s = rnd(34, 52); p.dir = Math.random() < .5 ? 1 : -1; p.x = p.dir > 0 ? -60 : W + 60; p.y = rnd(H * .08, H * .7); p.vx = p.dir * rnd(50, 90); p.vy = 0;
        if (fresh) p.x = rnd(0, W);
      } else {
        var big = Math.random();
        p.bat = false;
        p.img = t === 'christmas' ? (big < .55 ? S.a : S.b) : t === 'tet' || t === 'valentine' ? (big < .45 ? S.a : big < .7 ? S.b : S.c) : (big < .5 ? S.b : S.c);
        p.s = p.img === S.b && t === 'christmas' ? rnd(5, 9) : rnd(12, 22);
        p.x = rnd(0, W); p.y = fresh ? rnd(-H, H) : rnd(-60, -20); p.vy = rnd(22, 48) * (t === 'christmas' ? .8 : 1); p.vx = rnd(-8, 8);
      }
      return p;
    }
    function count() { var n = Math.round(W * H / 32000); return Math.max(12, Math.min(t === 'midautumn' ? 22 : t === 'valentine' ? 18 : 34, n)); }
    function fill() { var n = count(); while (parts.length < n) parts.push(make({}, true)); parts.length = n; }
    function frame(ts) {
      if (dead) return;
      var now = ts / 1000, dt = Math.min(.05, last ? now - last : 0); last = now;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.ph += dt;
        if (p.bat) {
          p.x += p.vx * dt; p.y += Math.sin(p.ph * 2.4) * 18 * dt;
          if (p.x < -80 || p.x > W + 80) make(p, false);
          var flap = Math.sin(p.ph * 14) > 0 ? S.a : S.a2;
          g.save(); g.translate(p.x, p.y); if (p.dir < 0) g.scale(-1, 1); g.drawImage(flap, -p.s / 2, -p.s / 2, p.s, p.s); g.restore();
          continue;
        }
        if (t === 'midautumn' && p.star) {
          var a = .5 + .5 * Math.sin(p.ph * 1.6); g.globalAlpha = a * .8;
          g.drawImage(p.img, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); g.globalAlpha = 1; continue;
        }
        p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.ph * .9) * 16) * dt; p.rot += p.spin * dt;
        if ((p.vy > 0 && p.y > H + 40) || (p.vy < 0 && p.y < -60)) make(p, false);
        g.save(); g.translate(p.x, p.y);
        if (t === 'midautumn') { g.rotate(Math.sin(p.ph) * .12); g.globalAlpha = .72; }
        else if (t === 'valentine') g.rotate(Math.sin(p.ph) * .35);   // letters and hearts rock like paper, they do not tumble
        else g.rotate(p.rot);
        g.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s); g.restore(); g.globalAlpha = 1;
      }
      raf = requestAnimationFrame(frame);
    }
    function onVis() { cancelAnimationFrame(raf); last = 0; if (!document.hidden && !dead) raf = requestAnimationFrame(frame); }
    function onResize() { size(); fill(); }
    size(); fill();
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', onResize);
    raf = requestAnimationFrame(frame);
    return { stop: function () { dead = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('resize', onResize); cv.remove(); } };
  }

  /* ---------- switching ---------- */
  function apply(t) {
    t = valid(t);
    if (t === cur) return;
    cur = t;
    if (t === 'none') root.removeAttribute('data-fest'); else root.setAttribute('data-fest', t);
    if (band) { band.remove(); band = null; }
    if (sky) { sky.stop(); sky = null; }
    hatOn(t);
    if (t !== 'none') {
      band = makeBand(t); placeBand(band); setText(); drawString();
      if (!reduce && !root.hasAttribute('data-no-fest-sky')) sky = Sky(t);   // the farm game draws its own
    }
    try { window.dispatchEvent(new CustomEvent('pollan:fest', { detail: t })); } catch (e) {}
  }

  var preview = null;
  try { preview = new URLSearchParams(location.search).get('theme'); } catch (e) {}
  var cached = null;
  try { cached = localStorage.getItem(KEY); } catch (e) {}

  function start() {
    apply(preview !== null ? preview : cached);
    /* keep the greeting in the page's language, and the string as wide as the band */
    new MutationObserver(setText).observe(root, { attributes: true, attributeFilter: ['lang'] });
    var rt = 0; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(drawString, 150); });
    if (preview !== null) return;
    fetch(SB_URL + '/rest/v1/site_theme?select=theme&id=eq.1', { headers: { apikey: SB_KEY } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) {
        if (!rows || !rows[0]) return;
        var t = valid(rows[0].theme);
        try { localStorage.setItem(KEY, t); } catch (e) {}
        apply(t);
      })
      .catch(function () {});
  }

  /* the portal's admin picker calls this after saving, so the change shows straight away */
  window.PollanTheme = {
    list: LIST.slice(),
    current: function () { return cur || 'none'; },
    show: function (t) { try { localStorage.setItem(KEY, valid(t)); } catch (e) {} apply(t); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

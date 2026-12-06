/* Pollan lucky wheel: the teacher edits the slots and spins it for the class.
   The list is saved on this device only (nothing is uploaded). */
(function () {
  'use strict';
  var card = document.getElementById('wheel-card');
  if (!card) return;

  var lang = 'vi';
  try {
    var q = new URLSearchParams(location.search).get('lang'), saved = localStorage.getItem('pollan-lang');
    lang = (q === 'en' || q === 'vi') ? q : (saved === 'en' ? 'en' : 'vi');
  } catch (e) {}
  var T = lang === 'en' ? {
    title: 'Lucky wheel', spin: 'Spin', edit: 'Edit wheel', full: 'Full screen', remove: 'Take a slot off the wheel once it wins',
    won: 'The wheel picked:', ok: 'OK', dlgTitle: 'Edit the wheel', itemsLbl: 'One slot per line',
    help: 'Up to 40 slots, 40 letters each. For example: students’ names or prizes.', reset: 'Default', cancel: 'Cancel', save: 'Save',
    tooFew: 'Write at least 2 slots, one per line.', empty: 'Add slots with “Edit wheel”', side: 'Leaderboard and lucky wheel', board: 'Leaderboard',
    live: 'The wheel picked: {x}', spinning: 'Spinning…'
  } : {
    title: 'Vòng quay may mắn', spin: 'Quay', edit: 'Sửa nội dung', full: 'Toàn màn hình', remove: 'Bỏ ô đã trúng khỏi vòng quay',
    won: 'Vòng quay chọn:', ok: 'OK', dlgTitle: 'Sửa vòng quay', itemsLbl: 'Mỗi dòng là một ô',
    help: 'Tối đa 40 ô, mỗi ô tối đa 40 chữ. Ví dụ: tên học sinh hoặc phần thưởng.', reset: 'Mặc định', cancel: 'Huỷ', save: 'Lưu',
    tooFew: 'Hãy viết ít nhất 2 ô, mỗi ô một dòng.', empty: 'Thêm ô bằng nút “Sửa nội dung”', side: 'Bảng xếp hạng và vòng quay', board: 'Bảng xếp hạng',
    live: 'Vòng quay chọn: {x}', spinning: 'Đang quay…'
  };
  var DEFAULTS = lang === 'en'
    ? ['1 sticker', '5 more minutes of play', 'Pick the next song', 'Feed the fish 3 times', 'Answer a question', 'Tell a short story', 'Choose a game', 'Spin again']
    : ['1 nhãn dán', 'Thêm 5 phút chơi', 'Chọn bài hát', 'Cho cá ăn 3 lần', 'Trả lời 1 câu hỏi', 'Kể một câu chuyện', 'Chọn trò chơi', 'Quay lại lần nữa'];
  var COLORS = ['#1A7D3D', '#F4A340', '#2F80C9', '#E76F8A', '#5DAE72', '#F2C230', '#7B5CD6', '#2BB3A3'];
  var DARK_TEXT = { '#F4A340': 1, '#F2C230': 1, '#5DAE72': 1, '#2BB3A3': 1 };
  var KEY = 'pollan-wheel', MAX = 40, MAXLEN = 40;

  var $ = function (id) { return document.getElementById(id); };
  var cv = $('wheel'), g = cv.getContext('2d');
  var spinBtn = $('wheel-spin'), editBtn = $('wheel-edit'), fullBtn = $('wheel-full'), removeChk = $('wheel-remove');
  var win = $('wheel-win'), winTxt = $('wheel-win-txt'), live = $('wheel-live');
  var dlg = $('wheel-dlg'), ta = $('wheel-items'), errEl = $('wheel-items-err');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* words on the page */
  $('wheel-title').textContent = T.title; spinBtn.textContent = T.spin; editBtn.textContent = T.edit;
  fullBtn.setAttribute('aria-label', T.full); fullBtn.title = T.full; $('wheel-remove-lbl').textContent = T.remove;
  $('wheel-win-lbl').textContent = T.won; $('wheel-win-ok').textContent = T.ok;
  $('wheel-dlg-title').textContent = T.dlgTitle; $('wheel-items-lbl').textContent = T.itemsLbl; $('wheel-items-help').textContent = T.help;
  $('wheel-reset').textContent = T.reset; $('wheel-cancel').textContent = T.cancel; $('wheel-save').textContent = T.save;
  cv.setAttribute('aria-label', T.title);
  var side = card.closest('.side'); if (side) side.setAttribute('aria-label', card.hidden ? T.board : T.side);

  function clean(list) {
    return list.map(function (x) { return String(x).trim().slice(0, MAXLEN); }).filter(Boolean).slice(0, MAX);
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && Array.isArray(s.items)) return { items: clean(s.items), remove: !!s.remove };
    } catch (e) {}
    return { items: DEFAULTS.slice(), remove: false };
  }
  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  removeChk.checked = state.remove;
  removeChk.addEventListener('change', function () { state.remove = removeChk.checked; save(); });

  var angle = 0, spinning = false, lastWin = -1;
  function colorOf(i, n) {
    var c = COLORS[i % COLORS.length];
    if (i === n - 1 && n > 1 && n % COLORS.length === 1) c = COLORS[3];   /* last slot never matches the first */
    return c;
  }
  function fit(text, maxW) {
    if (g.measureText(text).width <= maxW) return text;
    var s = text;
    while (s.length > 1 && g.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }
  function draw() {
    var w = cv.clientWidth || 280, dpr = Math.min(3, window.devicePixelRatio || 1), px = Math.round(w * dpr);
    if (cv.width !== px) { cv.width = px; cv.height = px; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, w);
    var R = w / 2, r = R - 8, n = state.items.length;
    g.save(); g.translate(R, R + 4);
    if (!n) {
      g.fillStyle = '#EAF4EC'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
      g.fillStyle = '#4C5E52'; g.font = '600 ' + Math.round(R * .08) + 'px "Be Vietnam Pro", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(fit(T.empty, r * 1.6), 0, 0);
      g.restore(); drawPointer(R); return;
    }
    var seg = Math.PI * 2 / n;
    g.rotate(angle);
    for (var i = 0; i < n; i++) {
      var a0 = -Math.PI / 2 + i * seg, c = colorOf(i, n);
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, a0, a0 + seg); g.closePath();
      g.fillStyle = c; g.fill();
      if (i === lastWin && !spinning) { g.fillStyle = 'rgba(255,255,255,.28)'; g.fill(); }
      g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke();
      g.save(); g.rotate(a0 + seg / 2);
      /* long words shrink first, and are only cut short when they still do not fit */
      var maxW = r * .74, fs = Math.min(R * .1, r * seg * .42), minFs = Math.max(9, R * .055);
      g.textAlign = 'right'; g.textBaseline = 'middle';
      g.font = '700 ' + fs.toFixed(1) + 'px "Be Vietnam Pro", sans-serif';
      var tw = g.measureText(state.items[i]).width;
      if (tw > maxW) { fs = Math.max(minFs, fs * maxW / tw); g.font = '700 ' + fs.toFixed(1) + 'px "Be Vietnam Pro", sans-serif'; }
      g.fillStyle = DARK_TEXT[c] ? '#153F27' : '#fff';
      g.fillText(fit(state.items[i], maxW), r - 12, 0);
      g.restore();
    }
    /* rim with little pegs */
    g.lineWidth = 7; g.strokeStyle = '#153F27'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
    g.fillStyle = '#FFE9A8';
    for (i = 0; i < n; i++) { var pa = -Math.PI / 2 + i * seg; g.beginPath(); g.arc(Math.cos(pa) * r, Math.sin(pa) * r, Math.max(2.5, R * .022), 0, 7); g.fill(); }
    g.restore();
    /* hub */
    g.save(); g.translate(R, R + 4);
    var hg = g.createRadialGradient(-R * .03, -R * .04, 2, 0, 0, R * .14);
    hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(1, '#D7EEDD');
    g.fillStyle = hg; g.beginPath(); g.arc(0, 0, R * .17, 0, 7); g.fill();
    g.lineWidth = 4; g.strokeStyle = '#153F27'; g.stroke();
    g.fillStyle = '#153F27'; g.font = '800 ' + Math.round(R * .085) + 'px "Bricolage Grotesque", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(spinning ? '…' : T.spin, 0, 1);
    g.restore();
    drawPointer(R);
  }
  function drawPointer(R) {                     /* the arrow at the top that picks the slot */
    var s = Math.max(14, R * .11);
    g.save(); g.translate(R, 4);
    g.beginPath(); g.moveTo(-s * .62, 0); g.lineTo(s * .62, 0); g.lineTo(0, s * 1.15); g.closePath();
    g.fillStyle = '#E4572E'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke();
    g.restore();
  }
  function winnerIndex() {
    var n = state.items.length, seg = Math.PI * 2 / n;
    var a = ((-angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    return Math.min(n - 1, Math.floor(a / seg));
  }
  function setBusy(b) { spinning = b; spinBtn.disabled = b; editBtn.disabled = b; removeChk.disabled = b; }
  /* the slot that just won comes off the wheel (when ticked) as soon as the result is dismissed */
  function settle() {
    if (!win.hidden) win.hidden = true;
    if (state.remove && lastWin >= 0 && state.items.length > 1) { state.items.splice(lastWin, 1); save(); }
    lastWin = -1; draw();
  }
  function spin() {
    if (spinning) return;
    settle();
    var n = state.items.length;
    if (n < 2) { openEdit(); return; }
    setBusy(true); live.textContent = T.spinning;
    var seg = Math.PI * 2 / n, pick = Math.floor(Math.random() * n);
    var within = (pick + .12 + Math.random() * .76) * seg;   /* land well inside the slot, never on a line */
    var base = -within, turns = reduce ? 1 : 5 + Math.floor(Math.random() * 3);
    var k = Math.ceil((angle + turns * Math.PI * 2 - base) / (Math.PI * 2)), target = base + k * Math.PI * 2;
    var from = angle, dur = reduce ? 900 : 5000 + Math.random() * 1500, t0 = 0;
    function ease(t) { return 1 - Math.pow(1 - t, 4); }
    function tick(now) {
      if (!t0) t0 = now;
      var t = Math.min(1, (now - t0) / dur);
      angle = from + (target - from) * ease(t);
      draw();
      if (t < 1) requestAnimationFrame(tick); else done();
    }
    requestAnimationFrame(tick);
  }
  function done() {
    angle = angle % (Math.PI * 2);
    lastWin = winnerIndex();
    setBusy(false); draw();
    var text = state.items[lastWin];
    winTxt.textContent = text; win.hidden = false;
    live.textContent = T.live.replace('{x}', text);
    $('wheel-win-ok').focus({ preventScroll: true });
  }
  spinBtn.addEventListener('click', spin);
  cv.addEventListener('click', spin);
  $('wheel-win-ok').addEventListener('click', function () { settle(); spinBtn.focus({ preventScroll: true }); });

  /* edit the slots */
  function openEdit() {
    if (spinning) return;
    settle();
    ta.value = state.items.join('\n'); errEl.hidden = true; ta.removeAttribute('aria-invalid');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    ta.focus();
  }
  editBtn.addEventListener('click', openEdit);
  $('wheel-reset').addEventListener('click', function () { ta.value = DEFAULTS.join('\n'); errEl.hidden = true; ta.focus(); });
  $('wheel-save').addEventListener('click', function () {
    var list = clean(ta.value.split(/\r?\n/));
    if (list.length < 2) { errEl.textContent = T.tooFew; errEl.hidden = false; ta.setAttribute('aria-invalid', 'true'); ta.focus(); return; }
    state.items = list; save(); angle = 0; lastWin = -1; draw();
    dlg.close ? dlg.close() : dlg.removeAttribute('open');
  });

  /* full screen for the classroom TV */
  if (card.requestFullscreen) {
    fullBtn.hidden = false;
    fullBtn.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
      else card.requestFullscreen().catch(function () {});
    });
    document.addEventListener('fullscreenchange', function () { setTimeout(draw, 60); });
  }
  window.addEventListener('resize', function () { if (!spinning) draw(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  draw();
})();

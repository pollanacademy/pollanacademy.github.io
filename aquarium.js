/* Pollan aquarium: photo or drawing -> swimming fish. Everything stays on the device. */
(function () {
  'use strict';

  /* ---------- language ---------- */
  var lang = 'vi';
  try { var q = new URLSearchParams(location.search).get('lang'); var s = localStorage.getItem('pollan-lang'); lang = (q === 'en' || q === 'vi') ? q : (s === 'en' ? 'en' : 'vi'); } catch (e) {}
  var EN = {
    back: '← Home', title: 'Pollan Aquarium',
    brandSub: 'English centre', navAbout: 'About', navProgrammes: 'Programmes', navApproach: 'Our approach', navActivities: 'Activities',
    navAdmissions: 'Admissions', navGames: 'Games', gardenLink: 'Also play: Word garden →', navContact: 'Contact', langLabel: 'Language', login: 'Log in', account: 'My account', noTankLink: 'Go to my page →', menuOpen: 'Open menu',
    lead: 'Raise your own sea creatures: add them to the tank, feed them and watch them grow through 10 evolutions.',
    release: 'Release', add: 'From photo', save: 'Save picture', rename: 'Rename', renameTitle: 'Rename', newName: 'New name', saveName: 'Save name',
    howTitle: 'How to play', h1b: 'Add', h1t: 'Pick one of 200 sea creatures, draw your own, or snap a photo of a drawing on paper.',
    h2b: 'Feed', h2t: 'Tap the water to drop food; creatures take turns so everyone eats evenly. To feed one creature, tap it and press "Feed". As they grow the food changes: pellets, then shrimp, then little fish.',
    h3b: 'Evolve', h3t: 'Eat enough and a creature evolves: it changes, starts small and grows again. Each evolution takes longer.',
    closeCard: 'Close', h4b: 'Care', h4t: 'Tap a creature to see its stage, feed it, rename it or release it.', feedOne: 'Feed',
    viewOnly: 'You are viewing the class tank. Only teachers can add, feed or rename creatures.',
    privacy: 'The on-device tank stays on your phone. A class tank is seen only by that class\'s teachers and parents.',
    photoTip: 'Tip: draw on white paper with the head facing right, and shoot straight down in good light.',
    t1h: '1. Draw', t1: 'Draw a fish on white paper with its head facing right. Bold colours look best.',
    t2h: '2. Snap', t2: 'Shoot straight down in good light, with white paper all around the fish.',
    t3h: '3. Drop', t3: 'Name your fish and drop it in. A class tank is seen only by that class\'s teachers and parents. The on-device tank never uploads anything.',
    spawnBtn: 'Add a sea creature', pickTitle: 'Choose a sea creature', galTitle: 'Sea creatures to pick from', pickName: 'Name (optional)', drawBtn: 'Draw', boardTitle: 'Leaderboard',
    drawTitle: 'Draw your fish', padHint: 'Draw the fish facing right →', thin: 'Thin', thick: 'Medium', fat: 'Thick', undo: 'Undo', clear: 'Clear',
    classTank: 'Class tank', localNote: 'This tank lives only on this device.', loginLink: 'Log in to open your class tank →', full: 'Full screen',
    newFish: 'Your new fish', busy: 'Working…', modeCut: 'Cut out paper', modeShape: 'Fish frame',
    modeNote: 'Drawing on paper: choose "Cut out paper". Any other photo: choose "Fish frame".',
    flip: 'Flip direction', name: 'Fish name (optional)', cancel: 'Cancel', drop: 'Drop in tank',
    erase: 'Erase'
  };
  var VI_TXT = { count: '{n} chú cá', tank: 'Bể cá', fish: 'Cá', saved: 'bo-ca-pollan.png', err: 'Không đọc được ảnh này. Hãy thử ảnh khác.', upErr: 'Chưa thả được cá vào bể lớp. Kiểm tra mạng rồi thử lại.', meals: '{n} lần ăn', noMeals: 'Chưa có cá nào được cho ăn.', empty: 'Hãy vẽ một chú cá trước nhé!' };
  var EN_TXT = { count: '{n} fish', tank: 'Fish tank', fish: 'Fish', saved: 'pollan-aquarium.png', err: 'Could not read this photo. Please try another.', upErr: 'Could not add the fish to the class tank. Check your connection and try again.', meals: '{n} meals', noMeals: 'No fish has been fed yet.', empty: 'Draw a fish first!' };
  VI_TXT.viewOnly = 'Bạn đang xem bể của lớp. Chỉ giáo viên mới thêm, cho ăn hoặc đổi tên sinh vật.';
  EN_TXT.viewOnly = 'You are viewing the class tank. Only teachers can add, feed or rename creatures.';
  VI_TXT.viewFeed = 'Bạn đang xem bể của lớp. Phụ huynh được cho ăn tối đa 2 lần mỗi ngày, cách nhau ít nhất 6 giờ: chạm vào sinh vật rồi bấm "Cho ăn".';
  EN_TXT.viewFeed = 'You are viewing the class tank. Parents can feed up to 2 times a day, at least 6 hours apart: tap a creature, then press "Feed".';
  VI_TXT.feedNow = 'Cho ăn'; EN_TXT.feedNow = 'Feed';
  VI_TXT.feedWait = 'Cho ăn lại sau {t}'; EN_TXT.feedWait = 'Feed again in {t}';
  VI_TXT.hm = '{h} giờ {m} phút'; EN_TXT.hm = '{h} h {m} min';
  VI_TXT.mOnly = '{m} phút'; EN_TXT.mOnly = '{m} min';
  VI_TXT.feedErr = 'Chưa cho ăn được. Kiểm tra mạng rồi thử lại.'; EN_TXT.feedErr = 'Could not feed it. Check your connection and try again.';
  VI_TXT.clock = 'Giờ Vĩnh Long {t} · {p}'; EN_TXT.clock = 'Vinh Long time {t} · {p}';
  VI_TXT.sky = { night: 'Ban đêm', dawn: 'Bình minh', day: 'Ban ngày', sunset: 'Hoàng hôn' };
  EN_TXT.sky = { night: 'Night', dawn: 'Sunrise', day: 'Daytime', sunset: 'Sunset' };
  VI_TXT.grew = 'Lên'; VI_TXT.lvl = 'Cấp {n}';
  VI_TXT.stages = ['Ấu trùng', 'Cá bột', 'Cá hương', 'Cá giống', 'Cá non', 'Cá trưởng thành', 'Cá lớn', 'Cá đầu đàn', 'Cá lão luyện', 'Cá khổng lồ',
    'Hiệp sĩ Đồng', 'Hiệp sĩ Bạc', 'Hiệp sĩ Vàng', 'Ngôi sao Hiếm', 'Sử thi', 'Huyền thoại', 'Thần thoại', 'Vương miện Biển', 'Thần Hộ vệ', 'Huyền thoại Đại dương'];
  VI_TXT.looks = ['Nhỏ xíu, nhạt màu, hơi trong suốt', 'Màu đậm dần', 'Mọc đốm', 'Nhiều đốm, vây dài ra', 'Có sọc', 'Lưng sẫm màu', 'Vảy lấp lánh', 'Vây dài, bơi khoẻ', 'Chấm phát sáng', 'To nhất bể',
    'Hào quang màu đồng', 'Hào quang màu bạc, lấp lánh', 'Hào quang vàng rực', 'Hào quang xanh, 1 đốm sáng bay quanh', 'Hào quang tím, 2 đốm sáng bay quanh', 'Hào quang cam rực lửa, 3 đốm sáng', 'Hào quang cầu vồng', 'Đội vương miện', 'Vương miện và vòng sáng', 'Vương miện đá quý, cầu vồng rực rỡ'];
  VI_TXT.from = 'từ {n} bữa'; VI_TXT.start = 'lúc mới thả';
  VI_TXT.prog = '{a}/{b} bữa'; VI_TXT.maxed = 'Cấp cao nhất!';
  EN_TXT.grew = 'Up to'; EN_TXT.lvl = 'Level {n}';
  EN_TXT.stages = ['Larva', 'Fry', 'Fingerling', 'Juvenile', 'Young fish', 'Adult', 'Big fish', 'School leader', 'Veteran', 'Giant',
    'Bronze Knight', 'Silver Knight', 'Gold Knight', 'Rare Star', 'Epic', 'Legend', 'Mythic', 'Sea Crown', 'Guardian Spirit', 'Ocean Legend'];
  EN_TXT.looks = ['Tiny, pale, a little see-through', 'Colour fills in', 'Spots appear', 'More spots, longer fins', 'Stripes', 'Dark back', 'Shiny scales', 'Long fins, strong swimmer', 'Glowing dots', 'Biggest in the tank',
    'Bronze glow', 'Silver glow with sparkles', 'Bright gold glow', 'Blue glow, 1 light circling', 'Purple glow, 2 lights circling', 'Fiery orange glow, 3 lights', 'Rainbow glow', 'Wears a crown', 'Crown and a ring of light', 'Jewelled crown, dazzling rainbow'];
  EN_TXT.from = 'from {n} meals'; EN_TXT.start = 'when added';
  EN_TXT.prog = '{a}/{b} meals'; EN_TXT.maxed = 'Top level!';
  VI_TXT.pickName = 'Tên (không bắt buộc)'; EN_TXT.pickName = 'Name (optional)';
  VI_TXT.age = 'Bể đã sống {n} ngày'; EN_TXT.age = 'Tank age: {n} days'; EN_TXT.age1 = 'Tank age: 1 day';
  VI_TXT.old = '{n} ngày tuổi'; EN_TXT.old = '{n} days old'; EN_TXT.old1 = '1 day old';
  VI_TXT.guestNote = 'Bạn đang xem thử bể cá.'; EN_TXT.guestNote = 'You are just looking at the tank.';
  VI_TXT.guestLink = 'Đăng nhập để thêm, cho ăn và chăm sinh vật biển →'; EN_TXT.guestLink = 'Log in to add, feed and look after sea creatures →';
  VI_TXT.renameErr = 'Chưa đổi được tên. Kiểm tra mạng rồi thử lại.'; EN_TXT.renameErr = 'Could not rename. Check your connection and try again.';
  function daysSince(t) { return Math.max(1, Math.floor((Date.now() - t) / 864e5) + 1); }
  function plural(key, n) { return (n === 1 && TXT[key + '1']) || TXT[key].replace('{n}', n); }
  VI_TXT.emptyA = 'Bể đang trống!'; VI_TXT.emptyB = 'Bấm “Thêm sinh vật biển” hoặc “Tự vẽ” bên dưới';
  EN_TXT.emptyA = 'The tank is empty!'; EN_TXT.emptyB = 'Tap “Add a sea creature” or “Draw” below';
  VI_TXT.foods = ['mồi viên', 'tôm nhỏ', 'cá nhỏ', 'cá vàng phát sáng']; EN_TXT.foods = ['pellets', 'little shrimp', 'little fish', 'glowing golden fish'];
  VI_TXT.eats = 'Ăn: '; EN_TXT.eats = 'Eats: ';
  var TXT = lang === 'en' ? EN_TXT : VI_TXT;
  /* food grows up with the creature: pellets for levels 1-3, shrimp for 4-6, little fish for 7-10,
     glowing golden fish from level 11 */
  function foodTier(s) { return s < 3 ? 0 : s < 6 ? 1 : s < 10 ? 2 : 3; }
  var FOODS = ['pellet', 'shrimp', 'fish', 'gold'];
  /* 20 levels; each one takes more meals than the last (3, 5, 7, 10, 15, 20, 30, 40, 70, then
     40, 45, 50, 55, 60, 70, 80, 90, 100, 110 for the rank levels 11-20).
     Creatures grow slowly: every meal adds a tiny bit of size and each level is a little bigger
     than the one before (1x as a larva, 2.4x at level 10, about 2.75x at level 20).
     Levels 1-10 change the body (colour, spots, stripes...); levels 11-20 are ranks, like the
     bronze / silver / gold and rare / epic / legendary tiers many games use: each one adds a
     glow, circling lights, a rainbow and finally a crown. */
  var STAGE_AT = [0, 3, 8, 15, 25, 40, 60, 90, 130, 200, 240, 285, 335, 390, 450, 520, 600, 690, 790, 900];
  function sizeOf(fed) {
    var s = stageOf(fed), last = STAGE_AT.length - 1;
    var x = s >= last ? s : s + ((fed || 0) - STAGE_AT[s]) / (STAGE_AT[s + 1] - STAGE_AT[s]);
    return x <= 9 ? 1 + .155 * x : 2.395 + .035 * (x - 9);
  }
  function levelName(s) { return TXT.lvl.replace('{n}', s + 1) + ' · ' + TXT.stages[s]; }
  var MAX_FED = STAGE_AT[STAGE_AT.length - 1];
  function stageOf(fed) { var s = 0; for (var i = 1; i < STAGE_AT.length; i++) if ((fed || 0) >= STAGE_AT[i]) s = i; return s; }
  if (lang === 'en') {
    document.documentElement.lang = 'en';
    document.title = 'Pollan Aquarium | Pollan Academy';
    document.querySelectorAll('[data-t]').forEach(function (el) { var k = el.getAttribute('data-t'); if (EN[k]) el.textContent = EN[k]; });
    document.getElementById('pop-close').setAttribute('aria-label', EN.closeCard);
    document.getElementById('main-nav').setAttribute('aria-label', 'Main');
  }

  /* ---------- the site header: language switch and the phone menu (same as the homepage) ---------- */
  (function () {
    document.querySelectorAll('.site-header .lang-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
      b.addEventListener('click', function () {
        if (b.dataset.lang === lang) return;
        try { localStorage.setItem('pollan-lang', b.dataset.lang); } catch (e) {}
        var u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.href);
      });
    });
    accountButton();
    var nav = document.getElementById('main-nav'), toggle = document.querySelector('.menu-toggle');
    if (!nav || !toggle) return;
    var label = toggle.querySelector('.visually-hidden');
    function setMenu(open, back) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
      label.textContent = lang === 'en' ? (open ? 'Close menu' : 'Open menu') : (open ? 'Đóng menu' : 'Mở menu');
      if (open) { var a = nav.querySelector('a'); if (a) a.focus({ preventScroll: true }); } else if (back) toggle.focus();
    }
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a') && nav.classList.contains('is-open')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, true); });
    window.matchMedia('(min-width: 1081px)').addEventListener('change', function (mq) { if (mq.matches && nav.classList.contains('is-open')) setMenu(false); });
  })();

  /* Already logged in to the portal on this device? Then the header button shows the person's name
     (or "Tài khoản" / "My account" until the name is known) instead of "Đăng nhập", as on the homepage. */
  function savedLogin() {
    try { var v = JSON.parse(localStorage.getItem('sb-tdnhmpcyfnhgbnfgengk-auth-token') || 'null'); return v && v.refresh_token ? v : null; } catch (e) { return null; }
  }
  function accountButton(name, out) {
    var label = document.querySelector('.site-header .login-btn [data-t="login"], .site-header .login-btn .acct');
    if (!label) return;
    var btn = label.parentNode;
    if (out) {                                   /* the saved login has run out: back to "Đăng nhập" */
      label.className = ''; label.setAttribute('data-t', 'login');
      label.textContent = lang === 'en' ? EN.login : 'Đăng nhập';
      btn.classList.remove('is-logged-in'); btn.removeAttribute('title');
      return;
    }
    var saved = savedLogin();
    if (!saved) return;
    var uid = saved.user && saved.user.id;
    if (!name) { try { var c = JSON.parse(localStorage.getItem('pollan-me') || 'null'); if (c && c.id === uid) name = c.name; } catch (e) {} }
    label.removeAttribute('data-t');
    label.className = 'acct';
    btn.classList.add('is-logged-in');
    name = String(name || '').trim();
    if (!name) { label.textContent = lang === 'en' ? EN.account : 'Tài khoản'; return; }
    var words = name.split(/\s+/);
    label.textContent = words.length > 2 ? words.slice(-2).join(' ') : name;   /* "Nguyễn Thị Hồng Lan" -> "Hồng Lan" */
    label.classList.add('login-name');
    btn.title = name;
  }

  /* ---------- canvas setup ---------- */
  var cv = document.getElementById('tank'), ctx = cv.getContext('2d');
  var W = 0, H = 0, DPR = Math.min(2, window.devicePixelRatio || 1);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  cv.setAttribute('aria-label', TXT.tank);

  var weeds = [], bubbles = [], pellets = [], fish = [], rays = [];
  function resize() {
    var r = cv.getBoundingClientRect();
    W = r.width; H = r.height;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    weeds = []; scene = null;
    var n = Math.max(4, Math.round(W / 110));
    for (var i = 0; i < n; i++) weeds.push({ x: (i + .5) * W / n + (Math.random() - .5) * 40, h: H * (.18 + Math.random() * .22), ph: Math.random() * 6, c: Math.random() < .5 ? '#2E8B57' : '#3FA266' });
    rays = [0, 1, 2, 3].map(function (i) { return { x: W * (.1 + i * .27), w: 40 + Math.random() * 60, ph: Math.random() * 6 }; });
    fish.forEach(function (f) { sizeFish(f); f.x = Math.min(f.x, W - 20); f.y = Math.min(f.y, H * .8); });
  }

  /* ---------- fish ---------- */
  var SAND = function () { return H - Math.max(26, H * .07); };
  function sizeFish(f) {
    /* every fish starts small and grows in stages (see STAGE_AT) */
    var base = Math.max(46, Math.min(72, W * .12)) * sizeOf(f.fed);
    var ar = f.img.height / f.img.width;
    f.w = base; f.h = base * ar;
    if (f.h > base * .9) { f.h = base * .9; f.w = f.h / ar; }
    growLook(f);
  }
  var PALE = [.32, .24, .16, .09, .04], SEE = [.88, .93, .97, 1, 1];
  function growLook(f) {
    var s = stageOf(f.fed);
    if (f.cruise != null) { if (f.cruise0 == null) f.cruise0 = f.cruise; f.cruise = f.cruise0 * (.7 + s * .07); }
    f.see = SEE[s] || 1;
    if (f.lookStage === s) return;
    if (!f.base) f.base = f.img;
    f.lookStage = s;
    /* every evolution changes the look, not just the name: colour fills in, then markings
       appear stage by stage (spots, stripes, dark back, scales, glowing dots), fins grow longer */
    f.finGrow = s < 10 ? [.6, .7, .8, .9, 1, 1.1, 1.2, 1.3, 1.4, 1.5][s] : Math.min(1.7, 1.5 + (s - 9) * .02);
    var bw = f.base.width, bh = f.base.height;
    var c = document.createElement('canvas'); c.width = bw; c.height = bh;
    var g = c.getContext('2d'); g.drawImage(f.base, 0, 0);
    var amt = PALE[s] || 0;
    if (amt) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(235,248,255,' + amt + ')'; g.fillRect(0, 0, bw, bh); g.globalCompositeOperation = 'source-over'; }
    if (s >= 2) {
      var inn = innerMask(f), px = f.base.getContext('2d').getImageData(0, 0, bw, bh).data, R = seeded(f.id || f.name || 'x');
      var pts = inn.pts; if (!pts.length) { f.img = c; return; }
      var m = document.createElement('canvas'); m.width = bw; m.height = bh;
      var mg = m.getContext('2d'), k, p, o;
      function dark(p, a) { o = (p[1] * bw + p[0]) * 4; return 'rgba(' + (px[o] * .45 | 0) + ',' + (px[o + 1] * .45 | 0) + ',' + (px[o + 2] * .5 | 0) + ',' + a + ')'; }
      var sz = Math.max(bw, bh);
      for (k = 0; k < 4 + s * 2; k++) { p = pts[(R() * pts.length) | 0]; mg.fillStyle = dark(p, .5); mg.beginPath(); mg.arc(p[0], p[1], sz * (.018 + R() * .022), 0, 7); mg.fill(); }
      if (s >= 4) {
        mg.lineCap = 'round'; mg.lineWidth = sz * .045;
        [.32, .5, .68].forEach(function (u) { var x = inn.x0 + (inn.x1 - inn.x0) * u; mg.strokeStyle = dark([Math.round(x), Math.round((inn.y0 + inn.y1) / 2)], .38); mg.beginPath(); mg.moveTo(x - 4, inn.y0); mg.quadraticCurveTo(x + 8, (inn.y0 + inn.y1) / 2, x - 2, inn.y1); mg.stroke(); });
      }
      if (s >= 5) { var cg = mg.createLinearGradient(0, inn.y0, 0, inn.y1); cg.addColorStop(0, 'rgba(10,30,60,' + (s >= 9 ? .42 : .26) + ')'); cg.addColorStop(.55, 'rgba(10,30,60,0)'); mg.fillStyle = cg; mg.fillRect(0, 0, bw, bh); }
      if (s >= 6) {
        mg.strokeStyle = 'rgba(255,255,255,.32)'; mg.lineWidth = 1.4; var st = Math.max(7, sz * .045);
        for (var yy = inn.y0; yy < inn.y1; yy += st * .8) for (var xx = inn.x0 + ((yy / st) % 2 ? st / 2 : 0); xx < inn.x1; xx += st) { mg.beginPath(); mg.arc(xx, yy, st * .5, .2, Math.PI - .2); mg.stroke(); }
      }
      if (s >= 8) {
        for (k = 0; k < 7; k++) { var ux = inn.x0 + (inn.x1 - inn.x0) * (.18 + k * .11), uy = inn.y0 + (inn.y1 - inn.y0) * .72;
          var gl = mg.createRadialGradient(ux, uy, 0, ux, uy, sz * .04); gl.addColorStop(0, 'rgba(200,255,255,.95)'); gl.addColorStop(.4, 'rgba(90,220,255,.7)'); gl.addColorStop(1, 'rgba(90,220,255,0)');
          mg.fillStyle = gl; mg.beginPath(); mg.arc(ux, uy, sz * .04, 0, 7); mg.fill(); }
      }
      mg.globalCompositeOperation = 'destination-in'; mg.drawImage(inn.c, 0, 0);
      g.drawImage(m, 0, 0);
    }
    f.img = c;
  }
  /* the inside of the body (away from the white edge), so markings never spill outside */
  function innerMask(f) {
    if (f.inner) return f.inner;
    var bw = f.base.width, bh = f.base.height, d = f.base.getContext('2d').getImageData(0, 0, bw, bh).data, r = 7, x, y;
    var c = document.createElement('canvas'); c.width = bw; c.height = bh;
    var g = c.getContext('2d'), out = g.createImageData(bw, bh), od = out.data, pts = [], x0 = bw, y0 = bh, x1 = 0, y1 = 0;
    function A(x, y) { return x < 0 || y < 0 || x >= bw || y >= bh ? 0 : d[(y * bw + x) * 4 + 3]; }
    for (y = 0; y < bh; y++) for (x = 0; x < bw; x++) {
      if (A(x, y) > 200 && A(x - r, y) > 200 && A(x + r, y) > 200 && A(x, y - r) > 200 && A(x, y + r) > 200 && A(x - r, y - r) > 200 && A(x + r, y + r) > 200) {
        od[(y * bw + x) * 4 + 3] = 255;
        if (!((x + y * 7) % 23)) pts.push([x, y]);
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    g.putImageData(out, 0, 0);
    f.inner = { c: c, pts: pts, x0: x0, y0: y0, x1: Math.max(x0, x1), y1: Math.max(y0, y1) };
    return f.inner;
  }
  function seeded(str) {
    var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function makeFish(img, name, id, fed, kind, head) {
    var sprite = shade(edge(img));
    var f = { img: sprite, rig: rig(sprite), kind: kind || 'swim', name: name || '', id: id || null, fed: fed || 0,
      born: (/^f\d{12,}$/.test(id || '') ? +String(id).slice(1) : Date.now()),
      x: Math.random() * (W || 300), y: 60 + Math.random() * ((H || 300) * .6),
      vx: 0, vy: 0, dir: Math.random() < .5 ? 1 : -1, ph: Math.random() * 6, finPh: Math.random() * 6,
      tx: 0, ty: 0, t: 0, pulse: 0, beat: .3,
      /* personality: every creature swims a little differently */
      cruise: 24 + Math.random() * 36, agility: .7 + Math.random() * .8, kickEvery: 1 + Math.random() * 2.4,
      kick: 0, kickT: Math.random() * 2, jp: Math.random() * 6, zone: Math.random() };
    f.yaw = f.dir > 0 ? 0 : Math.PI; f.depth = Math.random(); f.tdepth = f.depth; f.ds = 1;
    if (f.kind === 'fast') { f.agility *= 1.4; f.kickEvery *= .7; }
    if (f.kind === 'slow' || f.kind === 'upright') { f.kickEvery *= 1.8; f.agility *= .7; }
    f.head = head && head.length === 3
      ? [(head[0] * img.width + 4) / sprite.width, (head[1] * img.height + 4) / sprite.height, head[2] * img.width / sprite.width]
      : guessHead(f);
    sizeFish(f); pickTarget(f);
    return f;
  }
  /* No eyes recorded (drawings, photos, creatures added before): side-on creatures face right, so the
     head is near the front, on top of the body (fins left out); jellies and upright ones get the top. */
  function guessHead(f) {
    var R = f.rig, n = R.cTop.length, IW = f.img.width, IH = f.img.height, i, a = -1, b = -1;
    for (i = 0; i < n; i++) if (R.cBot[i] > R.cTop[i] + 1) { if (a < 0) a = i; b = i; }
    if (a < 0) return [.75, .2, .05];
    var k;
    if (f.kind === 'jelly' || f.kind === 'upright') { k = a; for (i = a; i <= b; i++) if (R.cTop[i] < R.cTop[k] - .5 || (Math.abs(R.cTop[i] - R.cTop[k]) <= .5 && Math.abs(i - (a + b) / 2) < Math.abs(k - (a + b) / 2))) k = i; }
    else k = Math.round(a + (b - a) * .8);
    var bodyH = R.cBot[k] - R.cTop[k];
    return [(k + .5) / n, R.cTop[k] / IH, Math.max(.01, bodyH * .16 / IW)];
  }
  function pickTarget(f) {
    var hover = Math.random() < .2;          /* sometimes just hang around nearby */
    f.tx = hover ? f.x + (Math.random() - .5) * 80 : 40 + Math.random() * Math.max(40, W - 80);
    f.ty = hover ? f.y + (Math.random() - .5) * 40 : 40 + ((f.zone != null ? f.zone : .5) * .65 + Math.random() * .35) * Math.max(40, SAND() - 80 - f.h);
    f.t = 3 + Math.random() * 5;
    f.tdepth = Math.random();
  }

  /* Rig a drawing automatically: cut it into vertical slices, find the body outline,
     the tail (behind the narrowest point of the back half) and fins (bits sticking out
     above or below the smoothed body). Head is on the right. */
  var NS = 14;
  /* swimming styles: fast hunters, slow cruisers, bottom walkers, pulsing jellies, surface floaters, upright drifters */
  var KIND_SPEED = { fast: 1.7, slow: .55, bottom: .45, jelly: .35, float: .6, upright: .3 };
  var KIND_VY = { bottom: 0, float: 0, jelly: .5, upright: .9, slow: .6 };
  function rig(c) {
    var w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data;
    var top = [], bot = [], i, x, y;
    for (i = 0; i < NS; i++) {
      var x0 = Math.floor(i * w / NS), x1 = Math.max(x0 + 1, Math.floor((i + 1) * w / NS)), t = h, b = -1;
      for (x = x0; x < x1; x++) {
        for (y = 0; y < t; y++) if (d[(y * w + x) * 4 + 3] > 60) { t = y; break; }
        for (y = h - 1; y > b; y--) if (d[(y * w + x) * 4 + 3] > 60) { b = y; break; }
      }
      if (b < t) { t = h / 2; b = h / 2; }
      top.push(t); bot.push(b);
    }
    function med(a, i) { var s = a.slice(Math.max(0, i - 3), i + 4).sort(function (p, q) { return p - q; }); return s[s.length >> 1]; }
    var cTop = [], cBot = [], hgt = [];
    for (i = 0; i < NS; i++) {
      var ct = Math.max(top[i], med(top, i)), cb = Math.min(bot[i], med(bot, i));
      if (ct - top[i] < h * .06) ct = top[i];
      if (bot[i] - cb < h * .06) cb = bot[i];
      if (cb < ct) { ct = top[i]; cb = bot[i]; }
      cTop.push(ct); cBot.push(cb); hgt.push(cb - ct);
    }
    var maxH = Math.max.apply(null, hgt), tail = Math.round(NS * .3), minH = 1e9;
    for (i = 1; i < Math.floor(NS * .55); i++) if (hgt[i] < minH) { minH = hgt[i]; tail = i; }
    if (minH > maxH * .62) tail = Math.round(NS * .3);
    for (i = 0; i < tail; i++) { cTop[i] = top[i]; cBot[i] = bot[i]; }   /* the tail fin swings as one piece */
    /* fin pivot lines at the slice edges, shared by the two slices on each side. Taking the outer of the
       two means a slice without a fin never stretches, and a fin stays joined to the slice beside it. */
    var eT = [cTop[0]], eB = [cBot[0]];
    for (i = 1; i < NS; i++) { eT.push(Math.min(cTop[i - 1], cTop[i])); eB.push(Math.max(cBot[i - 1], cBot[i])); }
    eT.push(cTop[NS - 1]); eB.push(cBot[NS - 1]);
    return { cTop: cTop, cBot: cBot, eT: eT, eB: eB, tail: tail, sw: w / NS };
  }
  /* starter fish, drawn in code so the tank is never empty */
  function starter(body, belly, fin) {
    var c = document.createElement('canvas'); c.width = 240; c.height = 150;
    var g = c.getContext('2d');
    g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#153F27';
    g.fillStyle = fin;
    g.beginPath(); g.moveTo(70, 75); g.quadraticCurveTo(30, 30, 8, 22); g.quadraticCurveTo(28, 75, 8, 128); g.quadraticCurveTo(30, 120, 70, 75); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(110, 30); g.quadraticCurveTo(140, 2, 175, 30); g.fill(); g.stroke();
    var gr = g.createLinearGradient(0, 25, 0, 125); gr.addColorStop(0, body); gr.addColorStop(1, belly);
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(140, 75, 90, 48, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(21,63,39,.35)'; g.lineWidth = 3;
    g.beginPath(); g.arc(150, 75, 34, -1.1, 1.1); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(194, 62, 12, 0, 7); g.fill();
    g.fillStyle = '#153F27'; g.beginPath(); g.arc(198, 62, 6, 0, 7); g.fill();
    return c;
  }

  /* ---------- storage ---------- */
  var KEY = 'pollan-aquarium';
  function loadSaved() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function writeSaved(list) {
    while (list.length) {
      try { localStorage.setItem(KEY, JSON.stringify(list)); return; } catch (e) { list.shift(); }
    }
    try { localStorage.removeItem(KEY); } catch (e) {}
  }
  function imgFromData(url) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = url; }); }

  var starters = [];
  function addStarters() { /* the tank now starts empty and shows a hint instead */ }
  function oldStarters() {
    starters = [starter('#5DAE72', '#D7EEDD', '#1A7D3D'), starter('#F4A340', '#FFE2A8', '#E0662E'), starter('#5AA9E6', '#D6ECFF', '#2F6FB2')]
      .map(function (c, i) { var f = makeFish(c, ['Pollan', 'Cam', 'Bơ'][i]); f.starter = true; return f; });
    fish = fish.concat(starters);
  }
  function removeStarters() { fish = fish.filter(function (f) { return !f.starter; }); }

  /* ---------- drawing ---------- */
  /* Living animation: the body follows a bending spine. A travelling wave runs from head to tail
     in the picture plane, the tail also sweeps toward/away from the viewer (perspective), the tail
     fin swings harder behind its joint, and fins above/below the body flap on their own rhythm. */
  function drawFish(f, time) {
    var img = f.img, R = f.rig, w = f.w, h = f.h, sy = h / img.height, IH = img.height;
    var ds = .6 + .5 * f.depth; f.ds = ds;
    var pul = 1 + f.pulse * .15;
    var left = Math.cos(f.yaw) < 0, yaw = left ? Math.PI - f.yaw : f.yaw, cyw = Math.cos(yaw), syw = Math.sin(yaw);
    var swim = f.kind !== 'bottom' && f.kind !== 'jelly' && f.kind !== 'upright';
    var amp = swim ? h * (.035 + .085 * f.beat) * (f.kind === 'float' ? .4 : 1) : h * .015;
    var lat = swim ? w * (.04 + .07 * f.beat) : 0;
    var F = w * 3.2, LAM = 5.2, i, j, P = [];
    for (j = 0; j <= NS; j++) {
      var u = j / NS, k = Math.pow(Math.max(0, (.7 - u) / .7), 1.5);
      if (j <= R.tail) k = Math.min(1.5, k * 1.3 + .12);
      var wave = f.ph - u * LAM;
      var xl = (u - .5) * w, yl = Math.sin(wave) * amp * k, zl = Math.cos(wave) * lat * k;
      var X = xl * cyw - zl * syw, Z = xl * syw + zl * cyw, p = F / (F - Z);
      P.push([X * p, yl * p, p]);
    }
    /* draw the whole creature solid into a buffer first, then fade it in one go:
       fading each slice separately made the overlaps show as stripes */
    var S = Math.ceil(Math.max(w, h) * ds * pul * 1.7 + 30), SP = Math.ceil(S * DPR);
    if (FB.width < SP || FB.height < SP) { FB.width = Math.max(FB.width, SP); FB.height = Math.max(FB.height, SP); }
    var c = FBX;
    /* wipe the whole buffer: leftovers from a bigger creature bled in as faint edge lines */
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, FB.width, FB.height);
    c.save();
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.translate(S / 2, S / 2);
    if (f.kind === 'bottom') { c.translate(0, -Math.abs(Math.sin(f.ph * .9)) * 2.5); c.rotate(Math.sin(f.ph * .9) * .05); }
    c.scale((left ? -1 : 1) * ds * pul, ds * pul);
    if (f.kind === 'jelly') { var sq = Math.sin(f.jp); c.scale(1 + sq * .07, 1 - sq * .1); }
    else if (f.kind === 'upright') c.rotate(Math.sin(f.ph * .35) * .1);
    else c.rotate(Math.max(-.35, Math.min(.35, Math.atan2(f.vy, Math.abs(f.vx) + 20) * .8)));
    var M = c.getTransform();   /* the body's place, size, mirror and tilt: the hat follows it */
    var finA = f.kind === 'jelly' ? .3 : .22;
    /* Each slice keeps its sides upright and is sheared to follow the bent spine, so neighbouring
       slices share their edges exactly. (Turning whole slices left gaps on the outside of every bend,
       and the body tore apart like paper.) Fins stretch from a pivot line that runs smoothly from
       slice to slice, and their flapping changes gently along the body, so they stay in one piece too. */
    var sw = R.sw, IW = img.width, grow = f.finGrow || 1, eT = R.eT, eB = R.eB;
    for (i = 0; i < NS; i++) {
      var a = P[i], b = P[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), pm = (a[2] + b[2]) / 2;
      var sx0 = i * sw, k2 = sy * pm, ct = R.cTop[i], cb = R.cBot[i];
      if (cb <= ct) continue;
      /* draw a little of the next slice too (at least about 1 screen pixel), hidden under it, so no seam shows */
      var ov = Math.max(0, Math.min(sw, IW - sx0 - sw, 1.3 * sw / Math.max(.5, len))), ww = sw + ov;
      var ph = f.finPh + (i + .5) * .25;
      var sT = (1 + finA * Math.sin(ph)) * grow, kT = .22 * Math.sin(ph * .9 + .4);
      var sB = (1 + finA * Math.sin(ph + Math.PI)) * grow, kB = .22 * Math.sin(ph * .9 + 1.9);
      var t0 = eT[i], dt = (eT[i + 1] - t0) / sw, b0 = eB[i], db = (eB[i + 1] - b0) / sw;
      var Ct = sT >= 1 ? Math.max(t0, eT[i + 1]) : Math.min(t0, eT[i + 1]);
      var Cb = sB >= 1 ? Math.min(b0, eB[i + 1]) : Math.max(b0, eB[i + 1]);
      Ct = Math.max(0, Math.min(Ct, cb)); Cb = Math.min(IH, Math.max(Cb, Ct));
      c.save();
      /* picture x across the slice -> along the spine; picture y -> straight down */
      c.transform((b[0] - a[0]) / sw, (b[1] - a[1]) / sw, 0, k2, a[0], a[1] - IH / 2 * k2);
      if (Cb > Ct) c.drawImage(img, sx0, Ct, ww, Cb - Ct, 0, Ct, ww, Cb - Ct);
      if (Ct > .5) {                                    /* fin above the body: stretch up from the pivot line, lean with the flap */
        c.save(); c.transform(1 + kT * dt, (1 - sT) * dt, -kT, sT, kT * t0, (1 - sT) * t0);
        c.drawImage(img, sx0, 0, ww, Ct, 0, 0, ww, Ct); c.restore();
      }
      if (Cb < IH - .5) {                               /* fin / legs / tentacles below */
        c.save(); c.transform(1 - kB * db, (1 - sB) * db, kB, sB, -kB * b0, (1 - sB) * b0);
        c.drawImage(img, sx0, Cb, ww, IH - Cb, 0, Cb, ww, IH - Cb); c.restore();
      }
      c.restore();
    }
    c.restore();
    var gl = (f.lookStage || 0) >= 10 ? { x: f.x, y: f.y, w: w * ds * pul, h: h * ds * pul, left: left, ph: f.ph, id: f.id || f.name } : null;
    if (gl) glory(ctx, gl, f.lookStage, time, true);
    ctx.save();
    ctx.globalAlpha = (.78 + .22 * f.depth) * (f.see || 1);
    ctx.drawImage(FB, 0, 0, SP, SP, f.x - S / 2, f.y - S / 2, S, S);
    ctx.restore();
    if (gl) glory(ctx, gl, f.lookStage, time, false);
    if ((fest === 'christmas' || fest === 'halloween') && f.head && (f.lookStage || 0) < 17) {
      /* the head point on the picture -> its slice of the bent spine -> the screen */
      var hu = Math.max(0, Math.min(.999, f.head[0])) * NS, si = Math.floor(hu), sf = hu - si, A = P[si], B = P[si + 1];
      var sth = Math.atan2(B[1] - A[1], B[0] - A[0]), spm = (A[2] + B[2]) / 2;
      var ly = (f.head[1] * IH - IH / 2) * sy * spm;
      var bx = A[0] + sf * (B[0] - A[0]), by = A[1] + sf * (B[1] - A[1]) + ly;
      var hx = f.x - S / 2 + (M.a * bx + M.c * by + M.e) / DPR, hy = f.y - S / 2 + (M.b * bx + M.d * by + M.f) / DPR;
      var dd = left ? -1 : 1, rot = Math.atan2(M.b, M.a * dd) + sth;
      var eyeR = f.head[2] * w * ds * pul;
      festHat(hx, hy, rot, dd, Math.max(13, Math.min(46, eyeR * 4.4)));
    }
  }
  /* ---------- rank effects for levels 11-20 ----------
     glow colour per rank (bronze, silver, gold, rare blue, epic purple, legendary orange, then rainbow),
     how many lights circle the creature, and whether it wears a crown / has a ring of light. */
  var GLORY = [
    { c: '#D08A4E' }, { c: '#7C96B6', spark: 5, sc: '#4F6A8C' }, { c: '#FFCB3D', spark: 4 },
    { c: '#4FA8FF', orb: 1, spark: 4 }, { c: '#A86BFF', orb: 2, spark: 5 }, { c: '#FF8A2A', orb: 3, spark: 5, flame: 1 },
    { c: 'rainbow', orb: 3, spark: 6 }, { c: 'rainbow', orb: 3, spark: 6, crown: 1 },
    { c: 'rainbow', orb: 4, spark: 7, crown: 1, halo: 1 }, { c: 'rainbow', orb: 5, spark: 9, crown: 2, halo: 1 }
  ];
  function hueCol(time, off, l) { return 'hsl(' + Math.round((time * 50 + off) % 360) + ',95%,' + (l || 62) + '%)'; }
  function glory(g, f, s, time, behind) {
    var G = GLORY[Math.min(GLORY.length - 1, s - 10)]; if (!G) return;
    var rx = f.w * .62, ry = f.h * .7 + 6, cx = f.x, cy = f.y, k, a;
    var rainbow = G.c === 'rainbow', col = rainbow ? hueCol(time, f.ph * 40) : G.c;
    g.save();
    if (behind) {
      /* soft glow behind the body, gently breathing (flickers like a flame for the legendary rank) */
      var br = .82 + .12 * Math.sin(time * 2 + f.ph) + (G.flame ? .08 * Math.sin(time * 11 + f.ph * 3) : 0);
      g.translate(cx, cy); g.scale(1, ry / rx);
      var gr = g.createRadialGradient(0, 0, rx * .2, 0, 0, rx * 1.15 * br);
      gr.addColorStop(0, rainbow ? hueCol(time, f.ph * 40, 75) : col); gr.addColorStop(.55, rainbow ? hueCol(time, f.ph * 40 + 120) : col); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.globalAlpha = Math.min(.72, .6 + (s - 10) * .012); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx * 1.15 * br, 0, 7); g.fill();
      g.restore(); return;
    }
    /* twinkling sparkles around the body */
    var R = seeded(String(f.id || 'x') + s);
    for (k = 0; k < (G.spark || 0); k++) {
      var ang = R() * 6.283, dist = .75 + R() * .45, tw = Math.sin(time * (2 + R() * 2) + k * 1.7);
      if (tw < .2) continue;
      var sx = cx + Math.cos(ang) * rx * dist, sy2 = cy + Math.sin(ang) * ry * dist, sz = (2 + R() * 2.5) * tw;
      g.fillStyle = rainbow ? hueCol(time, k * 47, 80) : (G.sc || 'rgba(255,255,240,.95)');   /* silver uses darker sparkles so they show on light water */
      g.beginPath(); g.moveTo(sx, sy2 - sz * 2); g.lineTo(sx + sz * .45, sy2 - sz * .45); g.lineTo(sx + sz * 2, sy2); g.lineTo(sx + sz * .45, sy2 + sz * .45);
      g.lineTo(sx, sy2 + sz * 2); g.lineTo(sx - sz * .45, sy2 + sz * .45); g.lineTo(sx - sz * 2, sy2); g.lineTo(sx - sz * .45, sy2 - sz * .45); g.closePath(); g.fill();
    }
    /* lights circling the creature */
    for (k = 0; k < (G.orb || 0); k++) {
      a = time * 1.6 + k * 6.283 / G.orb + f.ph;
      var ox = cx + Math.cos(a) * rx * 1.02, oy = cy + Math.sin(a) * ry * .95, oc = rainbow ? hueCol(time, k * 90, 70) : col;
      var og = g.createRadialGradient(ox, oy, 0, ox, oy, 7);
      og.addColorStop(0, 'rgba(255,255,255,1)'); og.addColorStop(.35, oc); og.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = og; g.beginPath(); g.arc(ox, oy, 7, 0, 7); g.fill();
    }
    /* a ring of light floating above */
    if (G.halo) {
      var hy = cy - f.h * .5 - (G.crown ? 26 : 10) + Math.sin(time * 2) * 2;
      g.strokeStyle = rainbow ? hueCol(time, 200, 78) : 'rgba(255,240,170,.9)'; g.lineWidth = 2.5; g.globalAlpha = .85;
      g.beginPath(); g.ellipse(cx + (f.left ? -1 : 1) * f.w * .12, hy, Math.max(10, f.w * .16), 4, 0, 0, 7); g.stroke(); g.globalAlpha = 1;
    }
    /* a little crown on the head (bigger, with a colour-changing jewel, at the top rank) */
    if (G.crown) {
      var big = G.crown > 1, cw = Math.max(18, Math.min(40, f.w * .27)) * (big ? 1.25 : 1), ch = cw * .62;
      var hx = cx + (f.left ? -1 : 1) * f.w * .14, by = cy - f.h * .42 + Math.sin(time * 2 + f.ph) * 1.2;
      g.translate(hx, by); g.rotate((f.left ? 1 : -1) * .12);
      g.beginPath(); g.moveTo(-cw / 2, 0); g.lineTo(-cw / 2, -ch * .7); g.lineTo(-cw / 4, -ch * .35); g.lineTo(0, -ch);
      g.lineTo(cw / 4, -ch * .35); g.lineTo(cw / 2, -ch * .7); g.lineTo(cw / 2, 0); g.closePath();
      var cgr = g.createLinearGradient(0, -ch, 0, 0); cgr.addColorStop(0, '#FFF1A8'); cgr.addColorStop(.5, '#FFC83A'); cgr.addColorStop(1, '#D48A12');
      g.fillStyle = cgr; g.fill(); g.strokeStyle = '#8A5A0A'; g.lineWidth = 1.2; g.stroke();
      g.fillStyle = big ? hueCol(time, 0, 58) : '#E8473A'; g.beginPath(); g.arc(0, -ch * .3, cw * .09, 0, 7); g.fill();
      g.fillStyle = '#5BC0EB'; [-1, 1].forEach(function (d) { g.beginPath(); g.arc(d * cw * .3, -ch * .22, cw * .06, 0, 7); g.fill(); });
      g.fillStyle = '#FFF6CC'; [-1, 0, 1].forEach(function (d) { g.beginPath(); g.arc(d * cw / 2 * (d ? 1 : 0), d ? -ch * .7 : -ch, cw * .055, 0, 7); g.fill(); });
    }
    g.restore();
  }
  var FB = document.createElement('canvas'), FBX = FB.getContext('2d');
  function drawShadows() {
    var sy = SAND();
    fish.forEach(function (f) {
      var ds = f.ds || 1, up = Math.max(0, Math.min(1, (sy - f.y) / (sy * .9)));
      var r = f.w * ds * (.48 - .22 * up);
      ctx.fillStyle = 'rgba(15,45,70,' + (.26 * (1 - up * .65) * (.45 + .55 * f.depth)).toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(f.x, sy + 10 - (1 - f.depth) * 6, r, r * .16, 0, 0, 7); ctx.fill();
    });
  }
  /* rounded look: light from above, darker belly, soft highlight */
  /* 3D look: "inflate" the flat picture into a puffy toy. A distance map from the edge gives a
     height field (thick body, thin fins), its slopes give surface normals, and the creature is lit
     from the top-front with soft shadow, a shiny highlight and darker rims. Done once per creature. */
  function shade(c) {
    var g = c.getContext('2d'), W2 = c.width, H2 = c.height, N = W2 * H2;
    var im = g.getImageData(0, 0, W2, H2), px = im.data, D = new Float32Array(N), x, y, i, BIG = 1e6;
    for (i = 0; i < N; i++) { if (px[i * 4 + 3] <= 40) px[i * 4 + 3] = 0; D[i] = px[i * 4 + 3] ? BIG : 0; }   /* faint leftovers never show */
    for (y = 0; y < H2; y++) for (x = 0; x < W2; x++) { i = y * W2 + x; if (!D[i]) continue;   /* chamfer distance, 2 passes */
      var v = D[i];
      if (x > 0) v = Math.min(v, D[i - 1] + 1); else v = 1;
      if (y > 0) { v = Math.min(v, D[i - W2] + 1); if (x > 0) v = Math.min(v, D[i - W2 - 1] + 1.41); if (x < W2 - 1) v = Math.min(v, D[i - W2 + 1] + 1.41); } else v = Math.min(v, 1);
      D[i] = v; }
    var maxD = 1;
    for (y = H2 - 1; y >= 0; y--) for (x = W2 - 1; x >= 0; x--) { i = y * W2 + x; if (!D[i]) continue;
      var v2 = D[i];
      if (x < W2 - 1) v2 = Math.min(v2, D[i + 1] + 1); else v2 = 1;
      if (y < H2 - 1) { v2 = Math.min(v2, D[i + W2] + 1); if (x < W2 - 1) v2 = Math.min(v2, D[i + W2 + 1] + 1.41); if (x > 0) v2 = Math.min(v2, D[i + W2 - 1] + 1.41); } else v2 = Math.min(v2, 1);
      D[i] = v2; if (v2 > maxD) maxD = v2; }
    var R = Math.max(6, maxD), Hh = new Float32Array(N);
    for (i = 0; i < N; i++) if (D[i]) { var q = Math.min(D[i], R) / R; Hh[i] = R * .9 * Math.sqrt(1 - (1 - q) * (1 - q)); }
    var lx = -.35, ly = -.75, lz = .56, hx = lx, hy = ly, hz = lz + 1, hl = Math.hypot(hx, hy, hz); hx /= hl; hy /= hl; hz /= hl;
    for (y = 1; y < H2 - 1; y++) for (x = 1; x < W2 - 1; x++) {
      i = y * W2 + x; if (!D[i]) continue;
      var nx = (Hh[i - 1] - Hh[i + 1]) * .5, ny = (Hh[i - W2] - Hh[i + W2]) * .5, nz = 1, nl = Math.hypot(nx, ny, nz);
      nx /= nl; ny /= nl; nz /= nl;
      var dif = Math.max(0, nx * lx + ny * ly + nz * lz), spec = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), 28);
      var k = Math.min(1, D[i] / 2.5);                    /* soften only the very edge pixels */
      var lit = 1 + k * ((.55 + .62 * dif) * (.8 + .2 * nz) - 1), sp = k * spec * 120, o = i * 4;
      px[o] = Math.min(255, px[o] * lit + sp); px[o + 1] = Math.min(255, px[o + 1] * lit + sp); px[o + 2] = Math.min(255, px[o + 2] * lit + sp);
    }
    g.putImageData(im, 0, 0);
    return c;
  }

  /* Pollan Lagoon: sunny water, light rays, a hazy reef, sand dunes and a little school corner */
  var scene = null, fx = [];
  /* water colours for the time of day */
  var THEMES = {
    day: ['#9BE7EF', '#45B8D2', '#1E78A6', '#155B85', '#F6E3B0', '#E2C688'],
    sunset: ['#FFD6A0', '#F59E8B', '#9B5FA8', '#4B3A80', '#F7D9B5', '#D9A982'],
    night: ['#3A6FB0', '#24508F', '#163A70', '#0C2148', '#C9C2A8', '#9C947A']
  };
  try { localStorage.removeItem('pollan-tank-theme'); } catch (e) {}   /* the old colour picker is gone */
  /* The tank follows the real time of day in Vinh Long (Vietnam time, whatever the phone's own clock zone):
     night, then sunrise, daytime, sunset and night again, fading slowly between them. */
  var VL_LAT = 10.2537, VL_LNG = 105.9722, VN_OFFSET = 420;   /* minutes ahead of UTC */
  var theme = '', themePal = THEMES.day;
  var fixedAt = (function () {   /* ?at=18:10 shows that time of day (for checking the colours) */
    var m = /^(\d{1,2}):(\d{2})$/.exec(new URLSearchParams(location.search).get('at') || '');
    return m ? +m[1] * 60 + +m[2] : null;
  })();
  function sunTimes(vn) {          /* sunrise and sunset in minutes after midnight, Vietnam time (NOAA approximation) */
    var N = Math.floor((Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate()) - Date.UTC(vn.getUTCFullYear(), 0, 0)) / 864e5);
    var g = 2 * Math.PI / 365 * (N - 1);
    var eqt = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
    var decl = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
    var la = VL_LAT * Math.PI / 180;
    var ha = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(la) * Math.cos(decl)) - Math.tan(la) * Math.tan(decl)) * 180 / Math.PI;
    var noon = 720 - 4 * VL_LNG - eqt + VN_OFFSET;
    return { rise: noon - 4 * ha, set: noon + 4 * ha };
  }
  function skyAt(m, s) {           /* [from, to, how far, name] */
    var r = s.rise, e = s.set;
    if (m < r - 50 || m >= e + 50) return ['night', 'night', 0, 'night'];
    if (m < r - 10) return ['night', 'sunset', (m - (r - 50)) / 40, 'dawn'];
    if (m < r + 40) return ['sunset', 'day', (m - (r - 10)) / 50, 'dawn'];
    if (m < e - 60) return ['day', 'day', 0, 'day'];
    if (m < e) return ['day', 'sunset', (m - (e - 60)) / 60, 'sunset'];
    return ['sunset', 'night', (m - e) / 50, 'sunset'];
  }
  function hexOf(c) { return '#' + c.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); }
  var clockEl = document.getElementById('tank-clock-txt');
  function updateSky() {
    var vn = new Date(Date.now() + VN_OFFSET * 60000);
    var m = fixedAt != null ? fixedAt : vn.getUTCHours() * 60 + vn.getUTCMinutes() + vn.getUTCSeconds() / 60;
    var sk = skyAt(m, sunTimes(vn)), k = Math.round(Math.max(0, Math.min(1, sk[2])) * 20) / 20;
    var key = sk[0] + '>' + sk[1] + ':' + k;
    if (key !== theme) {
      var A = THEMES[sk[0]], B = THEMES[sk[1]];
      themePal = A.map(function (c, i) { return hexOf(mix(c, B[i], k)); });
      theme = key;                 /* the scene repaints itself when this changes */
    }
    if (clockEl) {
      var hh = Math.floor(m / 60) % 24, mm = Math.floor(m % 60);
      clockEl.textContent = TXT.clock.replace('{t}', (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm).replace('{p}', TXT.sky[sk[3]]);
    }
  }
  updateSky();
  setInterval(updateSky, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) updateSky(); });
  /* ---------- scene helpers ----------
     The static parts of the tank are painted once into offscreen canvases (on build, resize and
     theme change). Each frame only blits them and animates cheap things: light rays, surface
     glints, drifting motes, swaying seaweed, sand caustics and bubbles. */
  var INK = '#1F3B2B', WHITE = '#FFFFFF', DEEP = '#0A2238', sceneSeed = (Math.random() * 1e9) | 0;
  function rgbOf(c) { if (typeof c !== 'string') return c; var n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { a = rgbOf(a); b = rgbOf(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function css(c, al) { c = rgbOf(c); return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (al == null ? 1 : al) + ')'; }
  function lum(c) { c = rgbOf(c); return (c[0] * .299 + c[1] * .587 + c[2] * .114) / 255; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function layer(w, h, sc) {
    var c = document.createElement('canvas'); sc = sc || DPR;
    c.width = Math.max(1, Math.round(w * sc)); c.height = Math.max(1, Math.round(h * sc));
    var g = c.getContext('2d'); g.setTransform(sc, 0, 0, sc, 0, 0); g.lineJoin = 'round'; g.lineCap = 'round';
    return c;
  }
  /* smooth curve through points (closed shape or open line) */
  function smooth(g, pts, closed) {
    var n = pts.length, i, a, b;
    if (closed) {
      a = pts[n - 1]; b = pts[0]; g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      for (i = 0; i < n; i++) { a = pts[i]; b = pts[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      g.closePath();
    } else {
      g.lineTo(pts[0][0], pts[0][1]);
      for (i = 1; i < n - 1; i++) { a = pts[i]; b = pts[i + 1]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      g.lineTo(pts[n - 1][0], pts[n - 1][1]);
    }
  }
  function profY(pts, x) {
    for (var i = 1; i < pts.length; i++) if (pts[i][0] >= x) { var a = pts[i - 1], b = pts[i], t = (x - a[0]) / ((b[0] - a[0]) || 1); return a[1] + (b[1] - a[1]) * t; }
    return pts[pts.length - 1][1];
  }
  function lumpy(R, w, h, n) {         /* a rounded dome with gentle lumps, base at y=0 */
    var pts = [], k;
    for (k = 0; k <= n; k++) { var a = Math.PI + k / n * Math.PI, rr = 1 + (R() - .5) * .24; pts.push([Math.cos(a) * w / 2 * rr, Math.sin(a) * h * (k === 0 || k === n ? 0 : rr)]); }
    pts.push([w * .42, 8]); pts.push([-w * .42, 8]);
    return pts;
  }
  function palette() {
    var T = themePal, dim = Math.max(0, Math.min(.55, (.45 - lum(T[2])) * 2.2));
    return { T: T, dim: dim, bright: lum(T[0]), tint: function (c, k) { return mix(c, T[3], (k == null ? .03 : k) + dim * .55); } };
  }
  function shadeGrad(g, y0, y1, c) {
    var gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, css(mix(c, WHITE, .4))); gr.addColorStop(.45, css(c)); gr.addColorStop(1, css(mix(c, DEEP, .32)));
    return gr;
  }
  function ink(g, lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); }
  function spot(g, x, y, rx, ry, a) { g.fillStyle = css(WHITE, a); g.beginPath(); g.ellipse(x, y, Math.max(.5, rx), Math.max(.5, ry), -.35, 0, 7); g.fill(); }
  function rrect(g, x, y, w, h, r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  function buildScene() {
    var R = rng(sceneSeed), sy = SAND(), i, k, f;
    var U = Math.max(.6, Math.min(1.35, Math.min(W / 640, H / 470)));
    var S = { U: U, sy: sy, theme: null, lw: Math.max(1.5, 2.2 * U) };
    function edge(x) { var e = Math.abs(x - .5) * 2; return e * e; }
    /* far reef hills (two hazy layers), lower in the middle so the swimming space stays calm */
    S.farA = []; S.farB = [];
    for (i = 0; i <= 12; i++) { f = i / 12; S.farA.push([W * f, sy - H * (.05 + .17 * edge(f) + R() * .05)]); S.farB.push([W * f, sy - H * (.025 + .09 * edge(f) + R() * .035)]); }
    S.farKelp = [.04, .12, .2, .82, .9, .97].map(function (p) { return { x: W * p + (R() - .5) * 16, h: H * (.14 + R() * .16), ph: R() * 6 }; });
    S.farArch = { x: W * (.16 + R() * .06), w: 74 * U, h: 50 * U };
    S.farTrees = [{ x: W * (.3 + R() * .05), r: 13 * U, h: 30 * U }, { x: W * (.66 + R() * .06), r: 17 * U, h: 38 * U }];
    /* sand: a hazy back dune and the front dune line */
    S.backDune = []; S.dune = []; S.lip = [];
    for (i = 0; i <= 10; i++) { f = i / 10; S.backDune.push([W * f, sy - H * (.014 + .055 * edge(f)) - R() * 6 * U]); S.dune.push([W * f, sy - 2 - H * .022 * edge(f) + (R() - .5) * 5 * U]); }
    for (i = 0; i <= 8; i++) S.lip.push([W * i / 8, H - (4 + R() * 6) * U]);
    S.ripples = []; for (i = 0; i < Math.round(W / 60); i++) S.ripples.push({ x: R() * W, y: sy + 5 + R() * Math.max(4, H - sy - 14), w: (16 + R() * 26) * U });
    S.dots = []; for (i = 0; i < Math.round(W / 10); i++) S.dots.push([R() * W, sy + 3 + R() * Math.max(4, H - sy - 6)]);
    /* seaweed clusters hugging the left and right walls */
    S.weeds = [];
    var nw = W < 480 ? 3 : 4;
    for (var side = 0; side < 2; side++) for (k = 0; k < nw; k++) {
      var off = 4 + k * 15 * U + R() * 7;
      S.weeds.push({ x: side ? W - off : off, y: sy + 8, h: H * (.14 + R() * .15) * (k === 1 ? 1.2 : 1), w: (19 + R() * 8) * U, ph: R() * 6, sp: .6 + R() * .45, amp: (9 + R() * 8) * U, lean: (side ? -1 : 1) * (.03 + R() * .07), c: (k + side) % 4 });
    }
    S.weeds.sort(function (a, b) { return b.h - a.h; });
    /* props on the floor: rocks, coral, shells and the school corner (books, pencils, ABC castle) */
    var wide = W >= 560, P = [], sb = Math.max(4, H - sy), U0 = U; U = U * 1.15;
    function at(fx0, dy) { return { x: W * fx0, y: sy + Math.min(dy * U, sb * .55) }; }
    function add(o, pos) { o.x = pos.x; o.y = pos.y; P.push(o); return o; }
    add({ t: 'rock', w: 84 * U, h: 46 * U, c: '#8FA2B5', pts: lumpy(R, 84 * U, 46 * U, 7) }, at(.07, 7));
    add({ t: 'rock', w: 34 * U, h: 19 * U, c: '#A99BC0', pts: lumpy(R, 34 * U, 19 * U, 5) }, at(wide ? .135 : .17, 13));
    add({ t: 'books', s: U }, at(wide ? .2 : .24, 5));
    add({ t: 'coral', s: U * (wide ? .95 : .82), c: '#FF8A7A', br: coralTree(R) }, at(wide ? .3 : .38, 2));
    if (wide) add({ t: 'scallop', s: U, ang: -.2 }, at(.37, 13));
    add({ t: 'star', s: U, ang: R() * 6 }, at(wide ? .46 : .5, 14));
    if (wide) add({ t: 'brain', s: U, c: '#FF8FB1' }, at(.54, 4));
    add({ t: 'pencils', s: U }, at(wide ? .63 : .63, 5));
    if (wide) add({ t: 'snail', s: U, c: '#F7C873' }, at(.695, 15));
    add({ t: 'castle', s: U }, at(wide ? .78 : .8, 7));
    if (wide) add({ t: 'coral', s: U * .7, c: '#B08CF0', br: coralTree(R) }, at(.875, 1));
    add({ t: 'rock', w: 72 * U, h: 40 * U, c: '#7FB0A6', pts: lumpy(R, 72 * U, 40 * U, 7) }, at(.94, 9));
    for (i = 0; i < (wide ? 7 : 4); i++) add({ t: 'pebble', s: U, rx: (4 + R() * 4) * U, ry: (3 + R() * 2) * U, c: ['#B9AFA0', '#9FB1BF', '#C9A98C'][i % 3] }, at(.36 + R() * .36, 9 + R() * 10));
    P.sort(function (a, b) { return a.y - b.y; }); U = U0;
    S.props = P;
    /* bubble vents: the castle flag, coral tips, cracks between rocks */
    S.vents = [];
    P.forEach(function (p) {
      if (p.t === 'castle') S.vents.push({ x: p.x + 7 * p.s, y: p.y - 96 * p.s });
      if (p.t === 'brain') S.vents.push({ x: p.x, y: p.y - 26 * p.s });
      if (p.t === 'rock' && p.w > 60 * U) S.vents.push({ x: p.x + p.w * .1, y: p.y - p.h * .9 });
    });
    /* drifting motes, kept faint */
    S.motes = []; for (i = 0; i < Math.min(40, Math.round(W * H / 11000)); i++) S.motes.push({ x: R() * W, y: H * .08 + R() * (sy - H * .2), r: .7 + R() * 1.4, ph: R() * 6 });
    /* soft light rays from the top */
    S.rays = []; var nr = W < 480 ? 3 : 4;
    for (i = 0; i < nr; i++) S.rays.push({ x: W * (.06 + i * (.9 / nr)) + R() * W * .06, w: (46 + R() * 50) * Math.max(.8, U), ph: R() * 6 });
    /* dark foreground silhouettes in the bottom corners */
    S.fgL = lumpy(R, 120 * U, H * .05 + 18 * U, 6); S.fgR = lumpy(R, 100 * U, H * .045 + 14 * U, 6);
    /* layer extents */
    S.yG = Math.max(0, Math.floor(sy - H * .07 - 30 * U));
    S.yC = Math.floor(sy - 8 * U);
    S.caus = causticSprite(R, 240, H - S.yC);
    scene = S;
  }
  function coralTree(R) {
    var br = [];
    (function grow(x, y, ang, len, d) {
      var x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len;
      br.push([x, y, x + Math.sin(ang) * len * .5 + (R() - .5) * len * .3, y - Math.cos(ang) * len * .5, x2, y2, d]);
      if (d < 2) { grow(x2, y2, ang - .5 - R() * .35, len * .72, d + 1); grow(x2, y2, ang + .5 + R() * .35, len * .72, d + 1); if (R() < .45) grow(x2, y2, ang + (R() - .5) * .3, len * .62, d + 1); }
    })(0, 0, (R() - .5) * .2, 33, 0);
    return br;
  }
  function causticSprite(R, w, h) {
    var sc = Math.min(DPR, 1.5), c = document.createElement('canvas');
    c.width = Math.round(w * sc); c.height = Math.max(1, Math.round(h * sc));
    var g = c.getContext('2d'); g.scale(sc, sc); g.strokeStyle = WHITE; g.lineJoin = 'round';
    for (var i = 0; i < 16; i++) {
      var cy = h * (.1 + R() * .85), d = cy / h, cx = R() * w, rx = 8 + R() * 12 + d * 6, ry = rx * (.22 + d * .3), pts = [];
      for (var k = 0; k < 7; k++) { var a = k / 7 * 6.283, j = .75 + R() * .5; pts.push([Math.cos(a) * rx * j, Math.sin(a) * ry * j]); }
      g.lineWidth = 1 + d * 1.6;
      [-w, 0, w].forEach(function (o) { g.beginPath(); smooth(g, pts.map(function (p) { return [p[0] + cx + o, p[1] + cy]; }), true); g.stroke(); });
    }
    /* pre-tile into one wide strip: big canvases stay on the GPU, tiny ones get re-uploaded every draw */
    var sw = Math.ceil((W + w) / w) * w, st = document.createElement('canvas');
    st.width = Math.round(sw * sc); st.height = c.height;
    var sg = st.getContext('2d'); for (var x = 0; x < sw; x += w) sg.drawImage(c, Math.round(x * sc), 0);
    return { c: st, w: w, sw: sw, h: h };
  }

  /* ---------- painting the static layers for the current theme ---------- */
  function paintScene() {
    var S = scene, P = palette(), T = P.T, U = S.U, sy = S.sy, g, gr, i, x;
    S.theme = theme;
    /* light ray sprite, tinted by the surface colour */
    var rs = document.createElement('canvas'); rs.width = 128; rs.height = 512; g = rs.getContext('2d'); g.scale(2, 2);
    var rc = mix(WHITE, T[0], .35);
    gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, css(rc, 0)); gr.addColorStop(.5, css(rc, 1)); gr.addColorStop(1, css(rc, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    g.globalCompositeOperation = 'destination-in';
    gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.5, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    S.ray = rs; S.rayA = .12 + .22 * P.bright; S.glintA = .12 + .2 * P.bright; S.causA = .07 + .1 * P.bright;
    S.moteC = css(mix(WHITE, T[0], .3), .28 + .15 * P.bright);
    S.weedC = ['#1A7D3D', '#2E9E5B', '#5DAE72', '#3FA266'].map(function (c) { var t = P.tint(c, .1); return [css(t), css(mix(t, WHITE, .38))]; });

    /* ---- back layer: water, surface band, far reef, back dune, vignette, glass rim ---- */
    var bk = layer(W, H); g = bk.getContext('2d');
    gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, T[0]); gr.addColorStop(.3, T[1]); gr.addColorStop(.75, T[2]); gr.addColorStop(1, T[3]);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    gr = g.createLinearGradient(0, 0, 0, H * .16); gr.addColorStop(0, css(WHITE, .42)); gr.addColorStop(.3, css(WHITE, .14)); gr.addColorStop(1, css(WHITE, 0));
    g.fillStyle = gr; g.fillRect(0, 0, W, H * .16);
    g.fillStyle = css(WHITE, .3); g.beginPath(); g.moveTo(0, 0);
    for (x = 0; x <= W + 20; x += 20) g.lineTo(x, 6 + Math.sin(x * .045) * 2.5 + Math.sin(x * .11) * 1.2);
    g.lineTo(W, 0); g.closePath(); g.fill();
    var farA = mix(mix(T[2], T[1], .22 + P.dim * .5), T[3], .08), farB = mix(T[2], T[3], .68);
    /* far kelp silhouettes */
    g.strokeStyle = css(farA, .55); g.fillStyle = css(farA, .55);
    S.farKelp.forEach(function (k) {
      var base = profY(S.farA, k.x) + 10, j, px = k.x, py = base;
      g.lineWidth = 3.5 * U;
      g.beginPath(); g.moveTo(px, py);
      for (j = 1; j <= 6; j++) { var nx = k.x + Math.sin(k.ph + j * .9) * 5 * U, ny = base - k.h * j / 6; g.lineTo(nx, ny); }
      g.stroke();
      for (j = 1; j <= 6; j++) { var lx = k.x + Math.sin(k.ph + j * .9) * 5 * U, ly = base - k.h * j / 6 + 6; g.beginPath(); g.ellipse(lx + (j % 2 ? 6 : -6) * U, ly, 7 * U, 3.2 * U, j % 2 ? .5 : -.5, 0, 7); g.fill(); }
    });
    /* far reef layer A + lollipop corals */
    S.farTrees.forEach(function (t) {
      var base = profY(S.farA, t.x) + 6;
      g.strokeStyle = css(farA, .75); g.lineWidth = 4 * U; g.beginPath(); g.moveTo(t.x, base); g.quadraticCurveTo(t.x - 4 * U, base - t.h * .5, t.x, base - t.h); g.stroke();
      g.fillStyle = css(farA, .75); g.beginPath();
      g.arc(t.x, base - t.h - t.r * .3, t.r, 0, 7); g.arc(t.x - t.r * .9, base - t.h + t.r * .2, t.r * .7, 0, 7); g.arc(t.x + t.r * .9, base - t.h + t.r * .3, t.r * .65, 0, 7); g.fill();
    });
    g.fillStyle = css(farA, .75); g.beginPath(); g.moveTo(0, H); smooth(g, S.farA, false); g.lineTo(W, H); g.closePath(); g.fill();
    g.strokeStyle = css(mix(farA, WHITE, .3), .45); g.lineWidth = 2; g.beginPath(); smooth(g, S.farA, false); g.stroke();
    /* far reef layer B + rock arch */
    var ar = S.farArch, ab = profY(S.farB, ar.x) + 8;
    g.fillStyle = css(farB, .8); g.beginPath();
    g.ellipse(ar.x, ab, ar.w / 2, ar.h, 0, Math.PI, 0); g.closePath();
    g.ellipse(ar.x + 3 * U, ab, ar.w * .24, ar.h * .55, 0, 0, Math.PI, true); g.closePath(); g.fill('evenodd');
    g.beginPath(); g.moveTo(0, H); smooth(g, S.farB, false); g.lineTo(W, H); g.closePath(); g.fill();
    g.strokeStyle = css(mix(farB, T[1], .45), .5); g.lineWidth = 2; g.beginPath(); smooth(g, S.farB, false); g.stroke();
    /* back dune: sand fading into the haze */
    var bd0 = mix(T[4], T[2], .42), bd1 = mix(T[5], T[3], .35);
    gr = g.createLinearGradient(0, sy - H * .08, 0, H); gr.addColorStop(0, css(bd0)); gr.addColorStop(1, css(bd1));
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, H); smooth(g, S.backDune, false); g.lineTo(W, H); g.closePath(); g.fill();
    g.strokeStyle = css(mix(bd0, WHITE, .35), .7); g.lineWidth = 2; g.beginPath(); smooth(g, S.backDune, false); g.stroke();
    /* vignette and glass rim */
    gr = g.createRadialGradient(W / 2, H * .42, Math.min(W, H) * .38, W / 2, H * .42, Math.hypot(W / 2, H * .6));
    gr.addColorStop(0, css(T[3], 0)); gr.addColorStop(1, css(mix(T[3], DEEP, .35), .42));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = css(WHITE, .2); g.lineWidth = 2; g.beginPath(); rrect(g, 3, 3, W - 6, H - 6, 23); g.stroke();

    /* ---- same layer, nearer: sand, ripples, props, sand lip (one canvas = one blit per frame) ---- */
    gr = g.createLinearGradient(0, sy - H * .03, 0, H); gr.addColorStop(0, css(mix(T[4], WHITE, .12))); gr.addColorStop(.35, T[4]); gr.addColorStop(1, T[5]);
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, H); smooth(g, S.dune, false); g.lineTo(W, H); g.closePath(); g.fill();
    g.strokeStyle = css(mix(T[4], WHITE, .6), .9); g.lineWidth = 2.5 * U; g.beginPath(); smooth(g, S.dune.map(function (p) { return [p[0], p[1] + 2]; }), false); g.stroke();
    g.strokeStyle = css(mix(T[5], INK, .45), .5); g.lineWidth = 1.5; g.beginPath(); smooth(g, S.dune, false); g.stroke();
    var rip = css(mix(T[5], INK, .28), .35), riph = css(mix(T[4], WHITE, .55), .7);
    S.ripples.forEach(function (r) {
      g.lineWidth = 1.5; g.strokeStyle = rip; g.beginPath(); g.moveTo(r.x - r.w / 2, r.y); g.quadraticCurveTo(r.x, r.y - 3 * U, r.x + r.w / 2, r.y); g.stroke();
      g.lineWidth = 1.2; g.strokeStyle = riph; g.beginPath(); g.moveTo(r.x - r.w * .4, r.y - 1.6); g.quadraticCurveTo(r.x, r.y - 4.4 * U, r.x + r.w * .4, r.y - 1.6); g.stroke();
    });
    g.fillStyle = css(mix(T[5], INK, .35), .35); S.dots.forEach(function (d) { g.fillRect(d[0], d[1], 1.6, 1.6); });
    S.props.forEach(function (p) { drawProp(g, p, P, S); });
    g.fillStyle = css(mix(T[5], T[3], .22), .75); g.beginPath(); g.moveTo(0, H + 2); smooth(g, S.lip, false); g.lineTo(W, H + 2); g.closePath(); g.fill();
    S.back = bk;

    /* ---- foreground: dark silhouettes in the bottom corners (drawn over the fish) ---- */
    var dk = mix(T[3], INK, .55), rim = css(mix(dk, T[1], .4), .8), cw = Math.ceil(W * .03 + 112 * U);
    S.fg = [[S.fgL, W * .03, 1], [S.fgR, W * .985, -1]].map(function (c) {
      var px = c[1], py = H + 4, sd = c[2], x0 = sd > 0 ? 0 : Math.floor(W - cw), cc = layer(cw, H - S.yG);
      g = cc.getContext('2d'); g.translate(-x0, -S.yG);
      g.fillStyle = css(dk, .94);
      /* a smaller lump beside the big one */
      g.beginPath(); smooth(g, c[0].map(function (p) { return [p[0] * .55 + px + sd * 62 * U, p[1] * .5 + py + 2]; }), true); g.fill();
      g.beginPath(); smooth(g, c[0].map(function (p) { return [p[0] + px, p[1] + py]; }), true); g.fill();
      g.strokeStyle = rim; g.lineWidth = 2; g.beginPath(); smooth(g, c[0].slice(1, -3).map(function (p) { return [p[0] + px, p[1] + py - 1]; }), false); g.stroke();
      return { c: cc, x: x0, w: cw };
    });
  }

  /* ---------- cartoon props (static, drawn into the front layer) ---------- */
  function drawProp(g, p, P, S) {
    var T = P.T, lw = S.lw, s = p.s || S.U, w = p.w || 50 * s;
    if (p.t === 'castle') w = 62 * s; else if (p.t === 'books') w = 62 * s; else if (p.t === 'pencils') w = 44 * s;
    else if (p.t === 'coral') w = 70 * s; else if (p.t === 'brain') w = 50 * s; else if (p.t === 'pebble') w = p.rx * 2.4; else if (p.t === 'star' || p.t === 'scallop' || p.t === 'snail') w = 26 * s;
    /* contact shadow */
    g.fillStyle = css(mix(T[5], DEEP, .45), .28); g.beginPath(); g.ellipse(p.x + w * .08, p.y + 2, w * .55, Math.max(2, w * .09), 0, 0, 7); g.fill();
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    PROPS[p.t](g, p, P, s, lw);
    g.restore();
    if (p.t !== 'pebble' && p.t !== 'star') {          /* a little sand heaped around the base */
      var sk = mix(T[4], T[5], .4), sh = Math.max(2.5, w * .07);
      g.fillStyle = css(sk); g.beginPath(); g.ellipse(p.x, p.y + 3, w * .5, sh, 0, 0, 7); g.fill();
      g.strokeStyle = css(mix(T[4], WHITE, .55), .8); g.lineWidth = 1.4; g.beginPath(); g.ellipse(p.x, p.y + 3, w * .42, sh * .7, 0, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    }
  }
  var BLOCK = ['#F25C54', '#4D96FF', '#FFC93C'];
  var PROPS = {
    rock: function (g, p, P, s, lw) {
      var c = P.tint(p.c, .06);
      g.beginPath(); smooth(g, p.pts.map(function (q) { return [q[0] + p.x, q[1] + p.y]; }), true);
      g.fillStyle = shadeGrad(g, p.y - p.h, p.y + 4, c); g.fill();
      g.save(); g.clip();
      spot(g, p.x - p.w * .16, p.y - p.h * .72, p.w * .2, p.h * .13, .38);
      g.fillStyle = css(mix(c, DEEP, .25), .5);
      g.beginPath(); g.arc(p.x + p.w * .2, p.y - p.h * .32, p.h * .07, 0, 7); g.fill();
      g.beginPath(); g.arc(p.x + p.w * .06, p.y - p.h * .22, p.h * .045, 0, 7); g.fill();
      g.restore(); ink(g, lw);
    },
    coral: function (g, p, P, s, lw) {
      var c = P.tint(p.c), dark = css(mix(c, DEEP, .25)), base = css(c), hi = css(mix(c, WHITE, .5)), tipc = css(mix(c, WHITE, .22));
      g.save(); g.translate(p.x, p.y);
      function pass(col, wk, ox, oy, tips) {
        g.strokeStyle = col; g.fillStyle = col;
        p.br.forEach(function (b) {
          var bw = (11.5 - b[6] * 2.8) * s, ww = wk(bw);
          if (ww > 0) { g.lineWidth = ww; g.beginPath(); g.moveTo(b[0] + ox * bw, b[1] + oy * bw); g.quadraticCurveTo(b[2] + ox * bw, b[3] + oy * bw, b[4] + ox * bw, b[5] + oy * bw); g.stroke(); }
          if (tips && b[6] === 2) { g.beginPath(); g.arc(b[4], b[5], tips(bw), 0, 7); g.fill(); }
        });
      }
      pass(INK, function (b) { return b + lw * 2; }, 0, 0, function (b) { return b * .75 + lw; });
      pass(dark, function (b) { return b; }, 0, 0, null);
      pass(base, function (b) { return b * .62; }, -.13, -.04, null);
      pass(tipc, function () { return 0; }, 0, 0, function (b) { return b * .75; });
      pass(hi, function (b) { return b * .22; }, -.25, -.08, null);
      g.restore();
    },
    brain: function (g, p, P, s, lw) {
      var r = 24 * s, c = P.tint(p.c), x = p.x, y = p.y + 2;
      g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r * 1.02, y - r * 1.4, x + r * 1.02, y - r * 1.4, x + r, y); g.closePath();
      g.fillStyle = shadeGrad(g, y - r * 1.05, y, c); g.fill();
      g.save(); g.clip();
      g.strokeStyle = css(mix(c, DEEP, .3), .7); g.lineWidth = 1.8 * s;
      for (var j = 0; j < 3; j++) {
        var rx = r * (.82 - j * .27), ry = r * (.88 - j * .27);
        g.beginPath();
        for (var a = Math.PI; a <= Math.PI * 2.001; a += .2) { var q = 1 + Math.sin(a * 9 + j) * .07, px = x + Math.cos(a) * rx * q, py = y + Math.sin(a) * ry * q; if (a === Math.PI) g.moveTo(px, py); else g.lineTo(px, py); }
        g.stroke();
      }
      spot(g, x - r * .35, y - r * .72, r * .26, r * .12, .4);
      g.restore(); g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r * 1.02, y - r * 1.4, x + r * 1.02, y - r * 1.4, x + r, y); ink(g, lw);
    },
    pencils: function (g, p, P, s, lw) {
      [[-11, -.24, 56, BLOCK[0]], [1, .03, 70, '#5DAE72'], [12, .27, 50, BLOCK[1]]].forEach(function (q) {
        var wd = 11 * s, L = q[2] * s, body = L * .72, c = P.tint(q[3]), wood = P.tint('#F6D7A7');
        g.save(); g.translate(p.x + q[0] * s, p.y + 4 * s); g.rotate(q[1]);
        g.beginPath(); g.moveTo(-wd / 2, -body + 2); g.lineTo(0, -L); g.lineTo(wd / 2, -body + 2); g.closePath();
        g.fillStyle = css(wood); g.fill(); ink(g, lw * .85);
        g.beginPath(); g.moveTo(-wd * .17, -L * .9); g.lineTo(0, -L); g.lineTo(wd * .17, -L * .9); g.closePath();
        g.fillStyle = css(mix(c, DEEP, .15)); g.fill(); ink(g, lw * .7);
        g.beginPath(); g.moveTo(-wd / 2, 8); g.lineTo(-wd / 2, -body);
        for (var k = 0; k < 3; k++) g.quadraticCurveTo(-wd / 2 + (k + .5) * wd / 3, -body - wd * .3, -wd / 2 + (k + 1) * wd / 3, -body);
        g.lineTo(wd / 2, 8); g.closePath();
        var gr = g.createLinearGradient(-wd / 2, 0, wd / 2, 0);
        gr.addColorStop(0, css(mix(c, WHITE, .35))); gr.addColorStop(.33, css(mix(c, WHITE, .35))); gr.addColorStop(.33, css(c));
        gr.addColorStop(.67, css(c)); gr.addColorStop(.67, css(mix(c, DEEP, .25))); gr.addColorStop(1, css(mix(c, DEEP, .25)));
        g.fillStyle = gr; g.fill(); ink(g, lw);
        g.restore();
      });
    },
    books: function (g, p, P, s, lw) {
      var y = p.y + 3 * s;
      [[60, 13, 0, 0, BLOCK[1]], [52, 11, 4, -.04, BLOCK[0]], [46, 12, -3, .05, BLOCK[2]], [38, 10, 2, -.03, '#5DAE72']].forEach(function (b) {
        var bw = b[0] * s, bh = b[1] * s, c = P.tint(b[4]);
        g.save(); g.translate(p.x + b[2] * s, y - bh / 2); g.rotate(b[3]);
        g.beginPath(); rrect(g, -bw / 2, -bh / 2, bw, bh, bh * .32);
        g.fillStyle = shadeGrad(g, -bh / 2, bh / 2, c); g.fill(); ink(g, lw * .9);
        g.fillStyle = css(mix(c, WHITE, .55));
        g.fillRect(-bw / 2 + bw * .12, -bh / 2 + lw * .5, bw * .05, bh - lw); g.fillRect(bw / 2 - bw * .17, -bh / 2 + lw * .5, bw * .05, bh - lw);
        g.restore();
        y -= bh;
      });
      /* a shiny apple for the teacher */
      var ax = p.x + 4 * s, ay = y - 6 * s, r = 6.5 * s, ac = P.tint('#F25C54');
      g.beginPath(); g.moveTo(ax, ay - r * .55); g.bezierCurveTo(ax - r * 1.5, ay - r * 1.4, ax - r * 1.3, ay + r * 1.1, ax, ay + r * .9); g.bezierCurveTo(ax + r * 1.3, ay + r * 1.1, ax + r * 1.5, ay - r * 1.4, ax, ay - r * .55); g.closePath();
      g.fillStyle = shadeGrad(g, ay - r, ay + r, ac); g.fill(); ink(g, lw * .8);
      spot(g, ax - r * .45, ay - r * .2, r * .22, r * .32, .55);
      g.beginPath(); g.moveTo(ax, ay - r * .5); g.lineTo(ax + r * .15, ay - r * 1.25); g.strokeStyle = INK; g.lineWidth = lw * .9; g.stroke();
      g.beginPath(); g.ellipse(ax + r * .6, ay - r * 1.1, r * .45, r * .2, -.4, 0, 7); g.fillStyle = css(P.tint('#5DAE72')); g.fill(); ink(g, lw * .6);
    },
    castle: function (g, p, P, s, lw) {
      var b = 25 * s, d = b * .26, x = p.x, y = p.y + 3 * s;
      function block(bx, by, c, L) {
        c = P.tint(c);
        g.beginPath(); g.moveTo(bx + b / 2, by - b); g.lineTo(bx + b / 2 + d, by - b - d); g.lineTo(bx + b / 2 + d, by - d); g.lineTo(bx + b / 2, by); g.closePath();
        g.fillStyle = css(mix(c, DEEP, .3)); g.fill(); ink(g, lw * .85);
        g.beginPath(); g.moveTo(bx - b / 2, by - b); g.lineTo(bx - b / 2 + d, by - b - d); g.lineTo(bx + b / 2 + d, by - b - d); g.lineTo(bx + b / 2, by - b); g.closePath();
        g.fillStyle = css(mix(c, WHITE, .38)); g.fill(); ink(g, lw * .85);
        g.beginPath(); rrect(g, bx - b / 2, by - b, b, b, 3 * s);
        g.fillStyle = shadeGrad(g, by - b, by, c); g.fill(); ink(g, lw);
        g.strokeStyle = css(mix(c, WHITE, .45), .8); g.lineWidth = 1.4 * s; g.beginPath(); rrect(g, bx - b / 2 + 3.5 * s, by - b + 3.5 * s, b - 7 * s, b - 7 * s, 2 * s); g.stroke();
        g.font = '800 ' + Math.round(b * .62) + 'px "Bricolage Grotesque","Be Vietnam Pro",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = lw * 1.3; g.strokeStyle = INK; g.strokeText(L, bx, by - b / 2 + 1); g.fillStyle = WHITE; g.fillText(L, bx, by - b / 2 + 1);
      }
      block(x - b * .53, y, BLOCK[0], 'A'); block(x + b * .53, y, BLOCK[1], 'B'); block(x, y - b, BLOCK[2], 'C');
      /* pointy roof with a little flag */
      var ry = y - 2 * b - d * .5, rx = x + d * .5, rh = b * .8, rw = b * .62, rc = P.tint('#1A7D3D');
      g.beginPath(); g.moveTo(rx - rw, ry); g.lineTo(rx, ry - rh); g.lineTo(rx + rw, ry); g.closePath(); g.fillStyle = css(rc); g.fill();
      g.beginPath(); g.moveTo(rx - rw, ry); g.lineTo(rx, ry - rh); g.lineTo(rx - rw * .1, ry); g.closePath(); g.fillStyle = css(mix(rc, WHITE, .3)); g.fill();
      g.beginPath(); g.moveTo(rx - rw, ry); g.lineTo(rx, ry - rh); g.lineTo(rx + rw, ry); g.closePath(); ink(g, lw);
      g.beginPath(); g.moveTo(rx, ry - rh); g.lineTo(rx, ry - rh - 16 * s); g.strokeStyle = INK; g.lineWidth = lw * .8; g.stroke();
      g.beginPath(); g.moveTo(rx, ry - rh - 16 * s); g.quadraticCurveTo(rx + 7 * s, ry - rh - 16 * s, rx + 13 * s, ry - rh - 12 * s); g.lineTo(rx, ry - rh - 8 * s); g.closePath();
      g.fillStyle = css(P.tint('#FF8FB1')); g.fill(); ink(g, lw * .7);
    },
    scallop: function (g, p, P, s, lw) {
      var r = 12 * s, c = P.tint('#FFB49A'), k, a, pts = [];
      g.save(); g.translate(p.x, p.y + 2); g.rotate(p.ang);
      for (k = 0; k <= 6; k++) { a = Math.PI + .45 + k / 6 * (Math.PI - .9); pts.push([Math.cos(a) * r, Math.sin(a) * r - r * .15]); }
      g.beginPath(); g.moveTo(-r * .22, 0); g.lineTo(pts[0][0], pts[0][1]);
      for (k = 1; k <= 6; k++) { var mx = (pts[k - 1][0] + pts[k][0]) / 2 * 1.2, my = (pts[k - 1][1] + pts[k][1]) / 2 * 1.2 - r * .02; g.quadraticCurveTo(mx, my, pts[k][0], pts[k][1]); }
      g.lineTo(r * .22, 0); g.closePath();
      g.fillStyle = shadeGrad(g, -r * 1.2, 0, c); g.fill();
      g.save(); g.clip(); g.strokeStyle = css(mix(c, DEEP, .22), .6); g.lineWidth = 1.2 * s;
      for (k = 0; k <= 6; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(pts[k][0] * 1.1, pts[k][1] * 1.1); g.stroke(); }
      g.restore(); ink(g, lw * .85);
      g.beginPath(); rrect(g, -r * .38, -r * .16, r * .76, r * .3, r * .1); g.fillStyle = css(mix(c, DEEP, .1)); g.fill(); ink(g, lw * .7);
      g.restore();
    },
    star: function (g, p, P, s, lw) {
      var R1 = 13 * s, R2 = 5.5 * s, c = P.tint('#FF8C61'), pts = [], k;
      g.save(); g.translate(p.x, p.y - 2); g.scale(1, .6); g.rotate(p.ang);
      for (k = 0; k < 10; k++) { var a = k / 10 * 6.283, rr = k % 2 ? R2 : R1 * 1.12; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
      g.beginPath(); smooth(g, pts, true); g.fillStyle = shadeGrad(g, -R1, R1, c); g.fill(); ink(g, lw);
      g.fillStyle = css(mix(c, WHITE, .5));
      for (k = 0; k < 5; k++) { var a2 = k / 5 * 6.283; g.beginPath(); g.arc(Math.cos(a2) * R1 * .5, Math.sin(a2) * R1 * .5, 1.3 * s, 0, 7); g.fill(); }
      g.restore();
    },
    snail: function (g, p, P, s, lw) {
      var r = 9 * s, c = P.tint(p.c), x = p.x, y = p.y - r + 2;
      g.beginPath(); g.moveTo(x - r * .4, y + r); g.quadraticCurveTo(x + r * 1.6, y + r * 1.1, x + r * 1.9, y + r * .55); g.quadraticCurveTo(x + r * 1.2, y + r * .3, x + r * .6, y + r * .5); g.closePath();
      g.fillStyle = css(mix(c, WHITE, .3)); g.fill(); ink(g, lw * .8);
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = shadeGrad(g, y - r, y + r, c); g.fill(); ink(g, lw * .9);
      g.beginPath(); for (var a = 0; a < 14; a += .3) { var rr = r * .85 * (1 - a / 15), px = x + Math.cos(a) * rr * .9, py = y + Math.sin(a) * rr; if (!a) g.moveTo(px, py); else g.lineTo(px, py); }
      g.strokeStyle = css(mix(c, DEEP, .35), .8); g.lineWidth = 1.4 * s; g.stroke();
      spot(g, x - r * .4, y - r * .45, r * .25, r * .14, .5);
    },
    pebble: function (g, p, P, s, lw) {
      var c = P.tint(p.c, .1);
      g.beginPath(); g.ellipse(p.x, p.y - p.ry * .6, p.rx, p.ry, 0, 0, 7);
      g.fillStyle = shadeGrad(g, p.y - p.ry * 1.6, p.y + p.ry * .4, c); g.fill(); ink(g, lw * .7);
      spot(g, p.x - p.rx * .3, p.y - p.ry * 1.05, p.rx * .3, p.ry * .2, .45);
    }
  };

  /* seaweed blade: a wavy ribbon swaying from its base */
  function drawWeed(b, t, S) {
    var n = 7, L = [], Rr = [], sp = [], j, f, sw = 0, x, y, w;
    for (j = 0; j <= n; j++) {
      f = j / n; sw = Math.sin(t * b.sp + b.ph - f * 2.2) * b.amp * f * f + b.lean * b.h * f;
      x = b.x + sw; y = b.y - b.h * f;
      w = b.w * (1 - f * .6) * (1 + .3 * Math.sin(f * 13 + b.ph)) * .5;
      L.push([x - w, y]); Rr.unshift([x + w, y]); sp.push([x, y]);
    }
    var col = S.weedC[b.c];
    ctx.beginPath(); smooth(ctx, L.concat([[b.x + sw, b.y - b.h - b.w * .35]], Rr), true);
    ctx.fillStyle = col[0]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = S.lw * .85; ctx.stroke();
    ctx.beginPath(); smooth(ctx, sp.slice(0, n - 1), false); ctx.strokeStyle = col[1]; ctx.lineWidth = 1.4 * S.U; ctx.stroke();
  }
  function stripX(c, off, y) { ctx.drawImage(c.c, -(((off % c.w) + c.w) % c.w), y, c.sw, c.h); }

  function drawScene(time) {
    if (!scene) buildScene();
    if (scene.theme !== theme) paintScene();
    var S = scene, t = reduce ? 0 : time, i, r;
    ctx.drawImage(S.back, 0, 0, W, H);
    /* soft light rays from the surface, slowly drifting */
    var rl = H * .6;
    for (i = 0; i < S.rays.length; i++) {
      r = S.rays[i];
      ctx.globalAlpha = S.rayA * (.7 + .3 * Math.sin(t * .3 + r.ph));
      ctx.save(); ctx.translate(r.x + Math.sin(t * .07 + r.ph) * W * .03, -16); ctx.rotate(-.3 + Math.sin(t * .05 + r.ph) * .03);
      ctx.drawImage(S.ray, -r.w / 2, 0, r.w, rl);
      ctx.restore();
    }
    /* sparkling glints along the surface */
    ctx.lineCap = 'round'; ctx.lineWidth = 2;
    for (i = 0; i < 2; i++) {
      ctx.globalAlpha = S.glintA * (i ? .55 : 1); ctx.strokeStyle = WHITE;
      ctx.setLineDash(i ? [18, 34] : [30, 22]); ctx.lineDashOffset = (i ? -1 : 1) * t * 2.5;
      ctx.beginPath();
      for (var x = -12; x <= W + 24; x += 24) { var yy = 10 + i * 11 + Math.sin(x * .03 + t * .45 + i * 2) * 3 + Math.sin(x * .07 - t * .35 + i) * 1.5; if (x === -12) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); }
      ctx.stroke();
    }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    /* faint drifting motes */
    ctx.fillStyle = S.moteC; ctx.beginPath();
    S.motes.forEach(function (m) { var mx = m.x + Math.sin(t * .4 + m.ph) * 6, my = m.y + Math.cos(t * .3 + m.ph) * 5; ctx.moveTo(mx + m.r, my); ctx.arc(mx, my, m.r, 0, 6.283); });
    ctx.fill();
    /* swaying seaweed at the walls, rooted behind the dark corner silhouettes */
    ctx.lineJoin = 'round';
    S.weeds.forEach(function (b) { drawWeed(b, t, S); });
    /* slow caustic shimmer on the sand */
    var c = S.caus;
    ctx.globalAlpha = S.causA; stripX(c, t * 2.5, S.yC);
    ctx.globalAlpha = S.causA * .7; stripX(c, -t * 1.8 + c.w * .5, S.yC + 3);
    ctx.globalAlpha = 1;
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (scene) scene.theme = null; });

  /* ---------- festive decorations in the tank (the admin picks the theme for the whole site) ---------- */
  var fest = document.documentElement.getAttribute('data-fest') || 'none';
  window.addEventListener('pollan:fest', function (e) { fest = (e && e.detail) || 'none'; });
  function festSpot() { return W * (W >= 560 ? .43 : .44); }
  function hangString(x, len, t, ph) {             /* a string from the top of the tank, swinging gently; returns its end */
    var sw = Math.sin(t * .9 + ph) * .08, ex = x + Math.sin(sw) * len, ey = Math.cos(sw) * len;
    ctx.strokeStyle = 'rgba(60,30,10,.65)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(ex, ey); ctx.stroke();
    return [ex, ey, sw];
  }
  function festLantern(x, y, r, sw, col, t, ph) {   /* a round paper lantern with gold caps and a tassel */
    ctx.save(); ctx.translate(x, y); ctx.rotate(-sw);
    var gl = ctx.createRadialGradient(0, r, r * .2, 0, r, r * 2.4); gl.addColorStop(0, 'rgba(255,210,120,' + (.38 + .08 * Math.sin(t * 3 + ph)) + ')'); gl.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, r, r * 2.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#F4C542'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); rrect(ctx, -r * .45, 0, r * .9, r * .25, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, r * 1.15, r, r * .9, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,120,.75)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, r * .28); ctx.lineTo(0, r * 2.02); ctx.moveTo(-r * .5, r * .4); ctx.quadraticCurveTo(-r * .95, r * 1.15, -r * .5, r * 1.9); ctx.moveTo(r * .5, r * .4); ctx.quadraticCurveTo(r * .95, r * 1.15, r * .5, r * 1.9); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-r * .4, r * .9, r * .18, r * .35, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#F4C542'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); rrect(ctx, -r * .45, r * 1.98, r * .9, r * .25, 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#F4C542'; ctx.lineWidth = 1.6; ctx.beginPath(); for (var k = -1; k <= 1; k++) { ctx.moveTo(k * r * .2, r * 2.23); ctx.lineTo(k * r * .24 + Math.sin(t * 2 + k) * 1.5, r * 2.9); } ctx.stroke();
    ctx.restore();
  }
  function festStar(x, y, r, fill) {
    ctx.beginPath(); for (var k = 0; k < 10; k++) { var rr = k % 2 ? r * .45 : r, a = k * .6283 - 1.5708; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  }
  function festBlossom(x, y, r, petal, mid) {
    ctx.fillStyle = petal; ctx.strokeStyle = 'rgba(160,90,0,.7)'; ctx.lineWidth = 1;
    for (var k = 0; k < 5; k++) { var a = k * 1.2566 - 1.5708; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .5, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = mid; ctx.beginPath(); ctx.arc(x, y, r * .3, 0, 7); ctx.fill();
  }
  function festPumpkin(x, y, s, t, ph) {          /* a jack-o'-lantern sitting on the sand, its face flickering */
    var fl = .75 + .25 * Math.sin(t * 9 + ph) * Math.sin(t * 5.3 + ph * 2);
    var gl = ctx.createRadialGradient(x, y - s * .5, 2, x, y - s * .5, s * 1.8); gl.addColorStop(0, 'rgba(255,170,60,' + (.4 * fl) + ')'); gl.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y - s * .5, s * 1.8, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillStyle = '#3FA34D'; ctx.beginPath(); ctx.moveTo(x - s * .08, y - s * 1.02); ctx.quadraticCurveTo(x + s * .05, y - s * 1.35, x + s * .25, y - s * 1.32); ctx.lineTo(x + s * .12, y - s * .95); ctx.closePath(); ctx.fill(); ctx.stroke();
    [[-.42, .5], [.42, .5], [0, .62]].forEach(function (b) { ctx.fillStyle = b[0] ? '#E8701E' : '#F57C1F'; ctx.beginPath(); ctx.ellipse(x + b[0] * s, y - s * .5, s * b[1], s * .52, 0, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.fillStyle = 'rgba(255,' + Math.round(200 + 40 * fl) + ',90,1)';
    ctx.beginPath(); ctx.moveTo(x - s * .38, y - s * .62); ctx.lineTo(x - s * .16, y - s * .62); ctx.lineTo(x - s * .27, y - s * .8); ctx.closePath();
    ctx.moveTo(x + s * .38, y - s * .62); ctx.lineTo(x + s * .16, y - s * .62); ctx.lineTo(x + s * .27, y - s * .8); ctx.closePath();
    ctx.moveTo(x - s * .42, y - s * .4); ctx.quadraticCurveTo(x, y - s * .05, x + s * .42, y - s * .4); ctx.lineTo(x + s * .25, y - s * .32); ctx.lineTo(x + s * .12, y - s * .4); ctx.lineTo(x, y - s * .3); ctx.lineTo(x - s * .12, y - s * .4); ctx.lineTo(x - s * .25, y - s * .32); ctx.closePath();
    ctx.fill();
  }
  function drawFestBack(time) {
    if (fest === 'none' || !scene) return;
    var S = scene, U = S.U, sy = S.sy, t = reduce ? 0 : time, k, x, y, e;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (fest === 'christmas') {
      /* twinkling lights along the top of the tank */
      var stepL = 44 * U, n = Math.ceil(W / stepL), cols = ['#FF5A5F', '#FFD23F', '#4FC3F7', '#7CD67C'];
      ctx.strokeStyle = '#1A4D2E'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 6);
      for (k = 0; k < n; k++) ctx.quadraticCurveTo((k + .5) * stepL, 22 * U, (k + 1) * stepL, 6);
      ctx.stroke();
      for (k = 0; k < n; k++) {
        x = (k + .5) * stepL; y = 6 + (22 * U - 6) / 2 + 2; var on = .55 + .45 * Math.sin(t * 2.4 + k * 1.9);
        var bg = ctx.createRadialGradient(x, y + 6 * U, 1, x, y + 6 * U, 14 * U); bg.addColorStop(0, 'rgba(255,255,220,' + (.5 * on) + ')'); bg.addColorStop(1, 'rgba(255,255,220,0)');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y + 6 * U, 14 * U, 0, 7); ctx.fill();
        ctx.globalAlpha = .55 + .45 * on; ctx.fillStyle = cols[k % 4]; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(x, y + 6 * U, 4 * U, 6 * U, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
      }
      /* a little Christmas tree with presents on the sand */
      x = festSpot(); y = sy + 6 * U; var th = 96 * U;
      ctx.fillStyle = '#8B5A2B'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); rrect(ctx, x - 7 * U, y - 16 * U, 14 * U, 16 * U, 2); ctx.fill(); ctx.stroke();
      [[0, 1], [.3, .82], [.56, .62]].forEach(function (l) {
        var by = y - 14 * U - l[0] * th, hw = 40 * U * l[1];
        ctx.fillStyle = '#2E8B47'; ctx.beginPath(); ctx.moveTo(x - hw, by); ctx.quadraticCurveTo(x, by + 8 * U, x + hw, by); ctx.lineTo(x, by - th * .42); ctx.closePath(); ctx.fill(); ctx.stroke();
      });
      [[-18, -26, '#FF5A5F'], [14, -32, '#FFD23F'], [-6, -50, '#4FC3F7'], [16, -60, '#FF5A5F'], [-12, -72, '#FFD23F'], [4, -84, '#7CD67C']].forEach(function (o, i) {
        ctx.fillStyle = o[2]; ctx.globalAlpha = .7 + .3 * Math.sin(t * 2 + i); ctx.beginPath(); ctx.arc(x + o[0] * U, y + o[1] * U, 3.6 * U, 0, 7); ctx.fill(); ctx.lineWidth = 1.2; ctx.stroke(); ctx.globalAlpha = 1;
      });
      var sg = ctx.createRadialGradient(x, y - th * .98, 1, x, y - th * .98, 20 * U); sg.addColorStop(0, 'rgba(255,240,150,' + (.6 + .2 * Math.sin(t * 2)) + ')'); sg.addColorStop(1, 'rgba(255,240,150,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y - th * .98, 20 * U, 0, 7); ctx.fill();
      festStar(x, y - th * .98, 9 * U, '#FFD23F');
      [[30, 16, '#D8343D', '#FFD23F'], [50, 12, '#4FC3F7', '#fff']].forEach(function (p) {
        var px = x + p[0] * U, s = p[1] * U;
        ctx.fillStyle = p[2]; ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.beginPath(); rrect(ctx, px - s, y - s * 1.6, s * 2, s * 1.6, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = p[3]; ctx.fillRect(px - s * .15, y - s * 1.6, s * .3, s * 1.6); ctx.fillRect(px - s, y - s * .95, s * 2, s * .26);
        ctx.strokeStyle = p[3]; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(px - s * .3, y - s * 1.75, s * .3, s * .18, -.5, 0, 7); ctx.ellipse(px + s * .3, y - s * 1.75, s * .3, s * .18, .5, 0, 7); ctx.stroke();
      });
    } else if (fest === 'tet') {
      /* a blossoming apricot (hoa mai) branch from the top-left corner */
      ctx.strokeStyle = '#6B3E1F'; ctx.lineWidth = 5 * U; ctx.beginPath(); ctx.moveTo(-4, 34 * U); ctx.quadraticCurveTo(70 * U, 30 * U, 150 * U, 70 * U); ctx.stroke();
      ctx.lineWidth = 3 * U; ctx.beginPath(); ctx.moveTo(60 * U, 34 * U); ctx.quadraticCurveTo(90 * U, 8 * U, 130 * U, 12 * U); ctx.moveTo(100 * U, 50 * U); ctx.quadraticCurveTo(110 * U, 80 * U, 96 * U, 104 * U); ctx.stroke();
      [[30, 28, 9], [62, 34, 10], [92, 18, 9], [128, 12, 8], [118, 58, 10], [150, 70, 9], [102, 84, 8], [96, 104, 8], [46, 40, 7]].forEach(function (b, i) {
        festBlossom(b[0] * U, b[1] * U + Math.sin(t * 1.2 + i) * U, b[2] * U, '#FFD23F', '#E0662E');
      });
      /* two red lanterns hanging from the top */
      [[.62, 70, .5], [.86, 52, 2]].forEach(function (l) { e = hangString(W * l[0], l[1] * U, t, l[2]); festLantern(e[0], e[1], 17 * U, e[2], '#D7261E', t, l[2]); });
      /* a square bánh chưng wrapped in leaves and tied with string, on the sand */
      x = festSpot(); y = sy + 8 * U; var bs = 22 * U;
      ctx.fillStyle = '#3C8D3F'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); rrect(ctx, x - bs, y - bs * 1.5, bs * 2, bs * 1.5, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5FAE5C'; ctx.beginPath(); ctx.moveTo(x - bs, y - bs * 1.5); ctx.lineTo(x - bs * .7, y - bs * 1.85); ctx.lineTo(x + bs * 1.3, y - bs * 1.85); ctx.lineTo(x + bs, y - bs * 1.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#F4E3B5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - bs * .35, y); ctx.lineTo(x - bs * .35, y - bs * 1.5); ctx.lineTo(x - bs * .05, y - bs * 1.85); ctx.moveTo(x + bs * .35, y); ctx.lineTo(x + bs * .35, y - bs * 1.5); ctx.lineTo(x + bs * .65, y - bs * 1.85); ctx.moveTo(x - bs, y - bs * .75); ctx.lineTo(x + bs, y - bs * .75); ctx.stroke();
      /* red envelopes (lì xì) */
      [[34, -.15], [52, .2]].forEach(function (p) {
        ctx.save(); ctx.translate(x + p[0] * U, y - 2 * U); ctx.rotate(p[1]);
        ctx.fillStyle = '#D7261E'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); rrect(ctx, -8 * U, -24 * U, 16 * U, 24 * U, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFD23F'; ctx.beginPath(); ctx.arc(0, -12 * U, 4 * U, 0, 7); ctx.fill(); ctx.restore();
      });
    } else if (fest === 'midautumn') {
      /* the full moon shining through the water */
      var mx = W * .8, my = H * .15, mr = 30 * U;
      var mg = ctx.createRadialGradient(mx, my, mr * .6, mx, my, mr * 2.6); mg.addColorStop(0, 'rgba(255,240,190,.55)'); mg.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr * 2.6, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,236,170,.92)'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(214,180,100,.45)'; [[-9, -6, 7], [8, 8, 5], [10, -10, 4], [-6, 12, 4]].forEach(function (c) { ctx.beginPath(); ctx.arc(mx + c[0] * U, my + c[1] * U, c[2] * U, 0, 7); ctx.fill(); });
      /* lanterns hanging from the top: a star lantern and round ones */
      [[.14, 64, '#F26B21', 0], [.32, 44, '#FFC23A', 1], [.56, 58, '#E8473A', 2]].forEach(function (l, i) {
        e = hangString(W * l[0], l[1] * U, t, l[3] * 1.7);
        if (i === 1) {
          var sgl = ctx.createRadialGradient(e[0], e[1] + 16 * U, 2, e[0], e[1] + 16 * U, 40 * U); sgl.addColorStop(0, 'rgba(255,220,120,.45)'); sgl.addColorStop(1, 'rgba(255,220,120,0)');
          ctx.fillStyle = sgl; ctx.beginPath(); ctx.arc(e[0], e[1] + 16 * U, 40 * U, 0, 7); ctx.fill();
          festStar(e[0], e[1] + 16 * U, 18 * U, '#FFC23A');
          ctx.strokeStyle = '#F26B21'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(e[0] - 3 * U, e[1] + 26 * U); ctx.lineTo(e[0] - 3 * U, e[1] + 44 * U); ctx.moveTo(e[0] + 3 * U, e[1] + 26 * U); ctx.lineTo(e[0] + 3 * U, e[1] + 44 * U); ctx.stroke();
        } else festLantern(e[0], e[1], 15 * U, e[2], l[2], t, l[3]);
      });
      /* a mooncake on the sand */
      x = festSpot(); y = sy + 8 * U; var cr = 22 * U;
      ctx.fillStyle = '#C9862F'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - cr * .45, cr, cr * .45, 0, 0, Math.PI); ctx.lineTo(x - cr, y - cr * .9); ctx.ellipse(x, y - cr * .9, cr, cr * .45, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E7A64B'; ctx.beginPath(); ctx.ellipse(x, y - cr * .9, cr, cr * .45, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#9C5E1C'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y - cr * .9, cr * .62, cr * .26, 0, 0, 7); ctx.stroke();
      for (k = 0; k < 8; k++) { var a = k * .785; ctx.beginPath(); ctx.arc(x + Math.cos(a) * cr * .8, y - cr * .9 + Math.sin(a) * cr * .35, 2.2 * U, 0, 7); ctx.stroke(); }
    } else if (fest === 'halloween') {
      /* a spooky purple tint, a cobweb in the corner and glowing pumpkins on the sand */
      ctx.fillStyle = 'rgba(70,20,110,.16)'; ctx.fillRect(0, 0, W, H);
      var cw = 90 * U; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2; ctx.beginPath();
      for (k = 0; k <= 5; k++) { var an = k / 5 * Math.PI / 2; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * cw, Math.sin(an) * cw); }
      for (var ring = 1; ring <= 4; ring++) { var rr = cw * ring / 4.4; for (k = 0; k < 5; k++) { var a0 = k / 5 * Math.PI / 2, a1 = (k + 1) / 5 * Math.PI / 2, am = (a0 + a1) / 2; ctx.moveTo(Math.cos(a0) * rr, Math.sin(a0) * rr); ctx.quadraticCurveTo(Math.cos(am) * rr * .8, Math.sin(am) * rr * .8, Math.cos(a1) * rr, Math.sin(a1) * rr); } }
      ctx.stroke();
      var spy = 40 * U + Math.sin(t * .8) * 10 * U; ctx.beginPath(); ctx.moveTo(cw * .55, 0); ctx.lineTo(cw * .55, spy); ctx.stroke();
      ctx.fillStyle = '#1B0F29'; ctx.beginPath(); ctx.ellipse(cw * .55, spy + 6 * U, 5 * U, 6 * U, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1B0F29'; ctx.lineWidth = 1.5; ctx.beginPath(); for (k = -1; k <= 1; k += 2) for (var j = 0; j < 3; j++) { ctx.moveTo(cw * .55, spy + (4 + j * 2) * U); ctx.lineTo(cw * .55 + k * 10 * U, spy + (j * 5) * U); } ctx.stroke();
      festPumpkin(festSpot(), sy + 9 * U, 26 * U, t, 0);
      if (W >= 560) festPumpkin(W * .72, sy + 14 * U, 18 * U, t, 2);
      festPumpkin(festSpot() + 34 * U, sy + 12 * U, 15 * U, t, 4);
    }
    ctx.restore();
  }
  /* hats on the creatures: Santa hats at Christmas, witch hats at Halloween (not on crowned top ranks) */
  /* a hat at the top of the head (hx, hy), tilted with the body and slightly back, facing the way it swims */
  function festHat(hx, hy, rot, d, cw) {
    ctx.save(); ctx.translate(hx, hy); ctx.scale(d, 1); ctx.rotate(rot - .2); ctx.translate(0, cw * .14);
    ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, cw * .06);
    if (fest === 'christmas') {
      ctx.fillStyle = '#D8343D'; ctx.beginPath(); ctx.moveTo(-cw * .46, -cw * .15); ctx.quadraticCurveTo(-cw * .3, -cw * .95, -cw * .95, -cw * .72); ctx.quadraticCurveTo(-cw * .2, -cw * 1.1, cw * .46, -cw * .15); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); rrect(ctx, -cw * .55, -cw * .28, cw * 1.1, cw * .3, cw * .15); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-cw * .98, -cw * .7, cw * .16, 0, 7); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = '#3B1F5C'; ctx.beginPath(); ctx.moveTo(-cw * .36, -cw * .12); ctx.quadraticCurveTo(-cw * .1, -cw * .7, -cw * .4, -cw * 1.15); ctx.quadraticCurveTo(cw * .2, -cw * .75, cw * .36, -cw * .12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F57C1F'; ctx.beginPath(); ctx.moveTo(-cw * .34, -cw * .16); ctx.lineTo(cw * .34, -cw * .16); ctx.lineTo(cw * .3, -cw * .32); ctx.lineTo(-cw * .3, -cw * .32); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3B1F5C'; ctx.beginPath(); ctx.ellipse(0, -cw * .1, cw * .68, cw * .14, 0, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  /* friendly hint while the tank has no creatures */
  function drawEmptyHint(t) {
    var a = TXT.emptyA, b = TXT.emptyB, fs = Math.max(13, Math.min(17, W / 30));
    ctx.save();
    ctx.font = '700 ' + Math.round(fs * 1.35) + 'px "Bricolage Grotesque","Be Vietnam Pro",sans-serif';
    var wa = ctx.measureText(a).width;
    ctx.font = '500 ' + Math.round(fs) + 'px "Be Vietnam Pro",sans-serif';
    var wb = Math.min(ctx.measureText(b).width, W - 64);
    var bw = Math.max(wa, wb) + 40, bh = fs * 4.2, x = W / 2 - bw / 2, y = H * .4 - bh / 2 + Math.sin(t * 1.6) * 4, r = 18;
    ctx.fillStyle = 'rgba(10,50,80,.18)'; ctx.beginPath(); rrect(ctx, x, y + 5, bw, bh, r); ctx.fill();   /* cheap drop shadow */
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); rrect(ctx, x, y, bw, bh, r); ctx.fill();
    ctx.strokeStyle = 'rgba(31,59,43,.18)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#153F27';
    ctx.font = '700 ' + Math.round(fs * 1.35) + 'px "Bricolage Grotesque","Be Vietnam Pro",sans-serif';
    ctx.fillText(a, W / 2, y + bh * .36);
    ctx.font = '500 ' + Math.round(fs) + 'px "Be Vietnam Pro",sans-serif'; ctx.fillStyle = '#1A7D3D';
    ctx.fillText(b, W / 2, y + bh * .7, W - 64);
    ctx.restore();
  }
  function drawOverlay(time) {
    if (scene && scene.fg) {
      /* dark corner silhouettes in front of everything, plus a glint on the glass */
      scene.fg.forEach(function (f) { ctx.drawImage(f.c, f.x, scene.yG, f.w, H - scene.yG); });
      ctx.strokeStyle = 'rgba(255,255,255,.26)'; ctx.lineCap = 'round'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(13, 64); ctx.quadraticCurveTo(13, 13, 64, 13); ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(13, 78); ctx.lineTo(13, 86); ctx.stroke();
    }
    bubbles.forEach(function (b) {
      ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(b.x - b.r * .35, b.y - b.r * .35, b.r * .28, 0, 7); ctx.fill();
    });
    pellets.forEach(function (p) { drawFood(p, time); });
    fx.forEach(function (e) {
      var a = Math.max(0, e.life);
      if (e.type === 'ring') {
        ctx.strokeStyle = 'rgba(255,255,255,' + a * .8 + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(e.x, e.y, (1 - a) * 34 + 4, ((1 - a) * 34 + 4) * .45, 0, 0, 7); ctx.stroke();
      } else if (e.type === 'spark') {
        ctx.fillStyle = 'rgba(255,240,150,' + a + ')';
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot);
        ctx.beginPath();
        for (var k = 0; k < 8; k++) { var rr = k % 2 ? 1.6 : 5; ctx.lineTo(Math.cos(k * Math.PI / 4) * rr * (.6 + a * .6), Math.sin(k * Math.PI / 4) * rr * (.6 + a * .6)); }
        ctx.fill(); ctx.restore();
      } else if (e.type === 'grew') {
        ctx.font = '800 18px "Bricolage Grotesque", sans-serif'; ctx.textAlign = 'center';
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(21,63,39,' + Math.min(1, a) + ')'; ctx.strokeText(e.text, e.x, e.y);
        ctx.fillStyle = 'rgba(255,230,120,' + Math.min(1, a) + ')'; ctx.fillText(e.text, e.x, e.y);
      } else if (e.type === 'plus') {
        ctx.fillStyle = 'rgba(255,255,255,' + a + ')';
        ctx.font = '700 16px "Bricolage Grotesque", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('+1', e.x, e.y);
      }
    });
  }
  function stepFx(dt) {
    fx.forEach(function (e) { e.life -= dt * (e.type === 'ring' ? 1.6 : 1.3); e.x += (e.vx || 0) * dt; e.y += (e.vy || 0) * dt; if (e.type === 'spark') e.rot += dt * 4; });
    fx = fx.filter(function (e) { return e.life > 0; });
  }
  function burst(x, y) {
    for (var i = 0; i < 9; i++) { var a = Math.random() * 6.28, s = 30 + Math.random() * 60; fx.push({ type: 'spark', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, rot: Math.random() * 6 }); }
    fx.push({ type: 'plus', x: x, y: y - 10, vy: -40, life: 1 });
  }
  /* a little empty space around the creature (no white border: it made creatures look like cut-out pictures) */
  function edge(img) {
    var pad = 4, c = document.createElement('canvas');
    c.width = img.width + pad * 2; c.height = img.height + pad * 2;
    c.getContext('2d').drawImage(img, pad, pad);
    return c;
  }

  /* ---------- feeding makes fish grow ---------- */
  function feed(f, p) {
    if (f.fed >= MAX_FED) return;
    var before = stageOf(f.fed), paid = p && p.paid;   /* a parent's meal was already counted by the server */
    if (paid) f.fed = Math.max(f.fed, Math.min(paid, MAX_FED)); else f.fed++; sizeFish(f); updateBoard(); if (pop.fish === f) showPopInfo(f);
    if (stageOf(f.fed) > before) {
      f.pulse = 1;
      for (var k = 0; k < 3 + stageOf(f.fed); k++) burst(f.x + (Math.random() - .5) * f.w, f.y + (Math.random() - .5) * f.h);
      for (var rg = 0; rg < 3; rg++) fx.push({ type: 'ring', x: f.x, y: f.y, life: 1 - rg * .25 });
      fx.push({ type: 'grew', x: f.x, y: f.y - f.h / 2 - 10, vy: -26, life: 1.6, text: TXT.grew + ' ' + levelName(stageOf(f.fed)) });
    }
    if (paid) { /* nothing more to save */ }
    else if (f.cloud) cloud.sb.rpc('feed_fish', { f: f.id }).then(function () {});
    else if (f.id) {
      var list = loadSaved();
      list.forEach(function (s) { if (s.id === f.id) s.fed = f.fed; });
      writeSaved(list);
    }
  }
  var BOARD_MEDALS = ['\uD83E\uDD47', '\uD83E\uDD48', '\uD83E\uDD49'];   /* gold, silver, bronze medals */
  function updateBoard() {
    var ol = document.getElementById('board'); if (!ol) return;
    var top = fish.filter(function (f) { return f.fed > 0; }).sort(function (a, b) { return b.fed - a.fed; }).slice(0, 5);
    ol.innerHTML = '';
    if (!top.length) { var li0 = document.createElement('li'); li0.className = 'empty'; li0.textContent = TXT.noMeals; ol.appendChild(li0); placeGallery(); return; }
    top.forEach(function (f, i) {   /* the top 3 get a medal and a coloured row; first place also shines */
      var li = document.createElement('li'), m = document.createElement('b'), who = document.createElement('div');
      var nm = document.createElement('strong'), sp = document.createElement('span');
      if (i < 3) li.className = 'top top' + (i + 1);
      m.className = 'medal'; m.setAttribute('aria-hidden', 'true'); m.textContent = i < 3 ? BOARD_MEDALS[i] : String(i + 1);
      nm.textContent = f.name || TXT.fish;
      sp.textContent = levelName(stageOf(f.fed)) + ' · ' + TXT.meals.replace('{n}', f.fed);
      who.appendChild(nm); who.appendChild(sp); li.appendChild(m); li.appendChild(who); ol.appendChild(li);
    });
    placeGallery();
  }

  /* ---------- simulation ---------- */
  var last = 0, running = true;
  /* the three foods: a round pellet, a little pink shrimp, a little silver fish */
  function drawFood(p, time) {
    var a = Math.min(1, (p.mine ? 90 : p.owner ? 45 : 40) - p.age);              /* fade out instead of popping away */
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.translate(p.x, p.y);
    if (p.food === 'fish' || p.food === 'gold') {
      var wag = Math.sin(time * 14 + p.s), gold = p.food === 'gold';
      ctx.scale(p.dir || 1, 1); ctx.rotate(Math.max(-.4, Math.min(.4, (p.vy || 0) * .012)));
      if (gold) {                                   /* a soft golden glow around the food */
        var hal = ctx.createRadialGradient(0, 0, 2, 0, 0, 16); hal.addColorStop(0, 'rgba(255,220,90,.55)'); hal.addColorStop(1, 'rgba(255,220,90,0)');
        ctx.fillStyle = hal; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.fill();
      }
      ctx.fillStyle = gold ? '#E9A91E' : '#8FA6B8';
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-13, -4.5 + wag * 2); ctx.lineTo(-12, 0); ctx.lineTo(-13, 4.5 + wag * 2); ctx.closePath(); ctx.fill();
      var g = ctx.createLinearGradient(0, -4.5, 0, 4.5);
      if (gold) { g.addColorStop(0, '#C9780C'); g.addColorStop(.45, '#FFF0A0'); g.addColorStop(1, '#F2B630'); }
      else { g.addColorStop(0, '#4F6E86'); g.addColorStop(.45, '#EEF5FA'); g.addColorStop(1, '#AFC3D2'); }
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 9.5, 4.2, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(-5, -.6, 9, 1);
      ctx.fillStyle = '#16232D'; ctx.beginPath(); ctx.arc(5.4, -1, 1.3, 0, 7); ctx.fill();
    } else if (p.food === 'shrimp') {
      var flick = Math.sin(time * 5 + p.s) * .15 + (p.kick > 0 ? .35 : 0);
      ctx.scale(p.dir || 1, 1);
      ctx.strokeStyle = 'rgba(240,120,110,.9)'; ctx.lineWidth = .8;
      ctx.beginPath(); ctx.moveTo(6, -1); ctx.quadraticCurveTo(11, -7, 15, -5); ctx.moveTo(6, -1); ctx.quadraticCurveTo(10, -4, 14, -1); ctx.stroke();
      var seg = [[5, 0, 3.2], [2, 1, 3.1], [-1, 2.2, 2.8], [-3.6, 3.6 + flick * 4, 2.3], [-5.6, 5.2 + flick * 6, 1.8]];
      seg.forEach(function (q) {
        var g2 = ctx.createRadialGradient(q[0] - 1, q[1] - 1.2, .3, q[0], q[1], q[2]);
        g2.addColorStop(0, '#FFD9CF'); g2.addColorStop(.6, '#F7907E'); g2.addColorStop(1, '#D9584A');
        ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(q[0], q[1], q[2], 0, 7); ctx.fill();
      });
      ctx.fillStyle = '#E0685A';
      ctx.beginPath(); ctx.moveTo(-6, 6 + flick * 6); ctx.lineTo(-10, 4 + flick * 8); ctx.lineTo(-9, 9 + flick * 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2A1612'; ctx.beginPath(); ctx.arc(6.2, -1.4, .9, 0, 7); ctx.fill();
    } else {
      var pg2 = ctx.createRadialGradient(-1.5, -1.5, .5, 0, 0, 6);
      pg2.addColorStop(0, '#FFF3B0'); pg2.addColorStop(.5, '#F7B733'); pg2.addColorStop(1, '#E0662E');
      ctx.fillStyle = pg2; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function moveFood(p, dt, time, floor) {
    p.age += dt;
    if (p.food === 'fish' || p.food === 'gold') {  /* drops in with a splash, then swims around until it is caught */
      if (p.dir == null) p.dir = Math.random() < .5 ? -1 : 1;
      if (p.vy == null) p.vy = 45;
      p.vy += (Math.sin(time * 1.3 + p.s) * 8 - p.vy) * Math.min(1, dt * 1.4);
      if (Math.random() < dt * .2) p.dir *= -1;
      if (p.x < 24) p.dir = 1; if (p.x > W - 24) p.dir = -1;
      p.x += p.dir * 24 * dt; p.y += p.vy * dt;
      p.y = Math.max(22, Math.min(floor - 12, p.y));
    } else if (p.food === 'shrimp') {              /* sinks slowly with little backward flicks */
      if (p.dir == null) p.dir = Math.random() < .5 ? -1 : 1;
      p.kick = (p.kick || 0) - dt;
      if (p.kick < -.9 && Math.random() < dt * 1.2) p.kick = .3;
      if (p.kick > 0) { p.y -= 26 * dt; p.x -= p.dir * 16 * dt; }
      else if (p.y < floor - 6) p.y += 14 * dt;
      p.x += Math.cos(time * .9 + p.s) * 3 * dt;
      p.x = Math.max(10, Math.min(W - 10, p.x));
    } else {
      if (p.y < floor - 4) p.y += 20 * dt; p.x += Math.cos(time * .9 + p.s) * 3 * dt;
    }
  }
  function step(dt, time) {
    if (!reduce && Math.random() < dt * 2.2) {           /* most bubbles rise from the decor, some from anywhere on the floor */
      var vent = scene && scene.vents.length && Math.random() < .6 ? scene.vents[Math.floor(Math.random() * scene.vents.length)] : null;
      bubbles.push(vent ? { x: vent.x + (Math.random() - .5) * 6, y: vent.y, r: 1.5 + Math.random() * 3, v: 28 + Math.random() * 30 } : { x: Math.random() * W, y: H, r: 2 + Math.random() * 4, v: 30 + Math.random() * 40 });
    }
    bubbles.forEach(function (b) { b.y -= b.v * dt; b.x += Math.sin(b.y * .05) * 12 * dt; });
    bubbles = bubbles.filter(function (b) { return b.y > -10; });
    var floor = SAND();
    /* food sinks slowly and sways only a little, the same on every screen speed */
    pellets.forEach(function (p) { moveFood(p, dt, time, floor); });
    /* fair turns: every bite belongs to one creature and only that creature goes for it. A creature
       gets its next bite only after every other hungry creature has had as many bites, so in a busy
       tank everyone eats evenly; spare food waits for its turn. */
    var hungry = fish.filter(function (f) { return f.fed < MAX_FED; });
    var minT = Infinity;
    hungry.forEach(function (f) { if (f.turns != null) minT = Math.min(minT, f.turns); });
    if (minT === Infinity) minT = 0;
    hungry.forEach(function (f) { if (f.turns == null) f.turns = minT; });   /* newcomers join the current round */
    var taken = [];
    pellets = pellets.filter(function (p) { return !p.mine || (fish.indexOf(p.owner) >= 0 && p.owner.fed < MAX_FED); });
    pellets.forEach(function (p) {
      if (p.owner && fish.indexOf(p.owner) >= 0 && p.owner.fed < MAX_FED) { taken.push(p.owner); if (!p.food) p.food = FOODS[foodTier(stageOf(p.owner.fed))]; }
      else p.owner = null;
    });
    pellets.forEach(function (p) {
      if (p.owner) return;
      var pick = null;
      fish.forEach(function (f) {
        if (f.fed >= MAX_FED || taken.indexOf(f) >= 0 || f.turns > minT) return;
        if (!pick || (f.lastAte || 0) < (pick.lastAte || 0)) pick = f;
      });
      if (pick) { p.owner = pick; taken.push(pick); if (!p.food || p.age < 1) p.food = FOODS[foodTier(stageOf(pick.fed))]; }
    });
    pellets = pellets.filter(function (p) {
      if (p.age < (p.mine ? 90 : p.owner ? 45 : 40)) return true;
      if (p.owner && !p.mine) p.owner.turns = (p.owner.turns || 0) + 1;   /* could not catch it: skip this turn */
      return false;
    });
    stepFx(dt);

    fish.forEach(function (f) {
      var target = null, excited = false, tx, ty;
      pellets.forEach(function (p) {
        if (p.owner !== f) return;
        if (!target || (p.mine && !target.mine) || (p.mine === target.mine && p.age > target.age)) target = p;
      });
      if (target) { tx = target.x; ty = target.y; excited = true; f.tdepth = .85; f.hurry = Math.min(1.7, 1 + target.age * .07); }
      else { f.t -= dt; if (f.t <= 0 || Math.hypot(f.tx - f.x, f.ty - f.y) < 24) pickTarget(f); tx = f.tx; ty = f.ty; }
      var hh = f.h * (f.ds || 1);
      if (f.kind === 'bottom') ty = floor - hh * .4;
      if (f.kind === 'float' && !target) ty = 26 + hh * .3;      /* surface floaters dive for their food, then bob back up */
      var dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      /* keep a little personal space */
      fish.forEach(function (o) {
        if (o === f || Math.abs(f.depth - o.depth) > .35) return;
        var ox = f.x - o.x, oy = f.y - o.y, od = Math.hypot(ox, oy) || 1, rr = (f.w * (f.ds || 1) + o.w * (o.ds || 1)) * .42;
        if (od < rr) { var push = (rr - od) / rr * 1.5; ux += ox / od * push; uy += oy / od * push; }
      });
      if (f.x < 30) ux += .8; if (f.x > W - 30) ux -= .8;
      var n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n;
      /* burst-and-glide: short kicks of the tail, then coasting */
      f.kickT -= dt;
      if (f.kickT <= 0) { f.kick = .3 + Math.random() * .35; f.kickT = (excited ? .45 : f.kickEvery) * (.7 + Math.random() * .6); }
      f.kick = Math.max(0, f.kick - dt);
      var thrust = f.kick > 0 ? 1 : 0;
      var maxS = f.cruise * (excited ? 2.3 * (f.hurry || 1) : 1) * (KIND_SPEED[f.kind] || 1);
      var want = maxS * (.45 + .75 * thrust) * (excited ? 1 : .35 + .65 * Math.min(1, d / 80));
      var acc = (thrust ? 2.2 : .7) * f.agility;
      var vyScale = KIND_VY[f.kind] != null ? KIND_VY[f.kind] : .7;
      f.vx += (ux * want - f.vx) * Math.min(1, dt * acc);
      f.vy += (uy * want * vyScale - f.vy) * Math.min(1, dt * acc);
      if (f.kind === 'jelly') {                         /* pulse upward, then drift down */
        f.jp += dt * 2.2;
        if (Math.sin(f.jp) > .95 && !f.jUp) { f.vy -= excited ? 30 : 20; f.jUp = true; }
        if (Math.sin(f.jp) < 0) f.jUp = false;
        f.vy += 7 * dt;
      }
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.kind === 'bottom' || f.kind === 'float') f.y += (ty - f.y) * Math.min(1, dt * 3);
      f.y = Math.max(hh / 2 + 12, Math.min(floor - hh * .35, f.y));
      f.x = Math.max(-20, Math.min(W + 20, f.x));
      /* smooth turns: the body rotates through the turn, slowing down while it does */
      if (Math.abs(f.vx) > 8 && f.kind !== 'jelly') f.dir = f.vx > 0 ? 1 : -1;
      f.yaw += ((f.dir > 0 ? 0 : Math.PI) - f.yaw) * Math.min(1, dt * 2.4 * f.agility);
      var mid = Math.abs(Math.sin(f.yaw));
      f.vx *= 1 - mid * dt * 2;
      /* tail beat follows effort: faster when kicking, turning or chasing food, slow idle wave otherwise */
      var spd = Math.hypot(f.vx, f.vy) / Math.max(1, f.cruise);
      f.beat += ((thrust ? 1 : .25) * Math.min(1.4, .4 + spd) + mid * .6 - f.beat) * Math.min(1, dt * 4);
      f.ph += dt * (2.2 + 7 * f.beat);
      f.finPh += dt * (3 + 2.5 * f.beat);
      f.depth += (f.tdepth - f.depth) * Math.min(1, dt * .35);
      f.pulse = Math.max(0, f.pulse - dt * 2);
      if (target && Math.hypot(target.x - f.x - f.dir * f.w * f.ds * .35, target.y - f.y) < hh * .55 + 8) {
        pellets.splice(pellets.indexOf(target), 1); f.pulse = 1; f.lastAte = time; if (!target.mine) f.turns = (f.turns || 0) + 1; burst(f.x + f.dir * f.w * f.ds * .4, f.y); feed(f, target);
      }
    });
  }
  function frame(ts) {
    if (!running) return;
    var t = ts / 1000, dt = Math.min(.05, last ? t - last : 0); last = t;
    step(dt, t);
    drawScene(t);
    drawFestBack(t);
    drawShadows();
    fish.slice().sort(function (a, b) { return a.depth - b.depth; }).forEach(function (f) { drawFish(f, t); });
    drawOverlay(t);
    if (!fish.length) drawEmptyHint(t);
    if (pop.fish) placePop();
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', function () {
    running = !document.hidden; last = 0;
    if (running) requestAnimationFrame(frame);
  });

  /* ---------- tap: feed or inspect ---------- */
  var pop = document.getElementById('pop'), popName = document.getElementById('pop-name');
  function placePop() {
    var f = pop.fish;
    if (fish.indexOf(f) < 0) { hidePop(); return; }
    var pw = (pop.offsetWidth || 180) / 2 + 6, x = Math.max(pw, Math.min(W - pw, f.x)), y = Math.max(pop.offsetHeight + 8 || 56, f.y - f.h / 2 - 6);
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  function hidePop() { pop.hidden = true; pop.fish = null; }
  /* rename a creature (on this device, or in the class tank for its owner / teacher / admin) */
  var renameDlg = document.getElementById('rename-dlg'), rname = document.getElementById('rname'), renameFish = null;
  document.getElementById('pop-rename').addEventListener('click', function () {
    renameFish = pop.fish; if (!renameFish) return;
    rname.value = renameFish.name || '';
    if (typeof renameDlg.showModal === 'function') renameDlg.showModal(); else renameDlg.setAttribute('open', '');
    rname.focus(); rname.select();
  });
  function saveRename() {
    var f = renameFish, v = rname.value.trim().slice(0, 20), btn = document.getElementById('rename-save');
    if (!f || !v) { rname.focus(); return; }
    function done() { f.name = v; if (pop.fish === f) { showPopInfo(f); placePop(); } updateBoard(); renameDlg.close(); }
    if (f.cloud) {
      btn.disabled = true;
      cloud.sb.rpc('rename_fish', { f: f.id, n: v }).then(function (r) {
        btn.disabled = false;
        if (r.error || !r.data) { alert(TXT.renameErr); return; }
        done();
      }, function () { btn.disabled = false; alert(TXT.renameErr); });
      return;
    }
    if (f.id) { var list = loadSaved(); list.forEach(function (s) { if (s.id === f.id) s.name = v; }); writeSaved(list); }
    done();
  }
  document.getElementById('rename-save').addEventListener('click', saveRename);
  document.getElementById('rename-form').addEventListener('submit', function (e) { if (e.submitter && e.submitter.value === 'cancel') return; e.preventDefault(); saveRename(); });
  function showPopInfo(f) {
    var s = stageOf(f.fed), more = s < STAGE_AT.length - 1 ? TXT.prog.replace('{a}', f.fed).replace('{b}', STAGE_AT[s + 1]) : TXT.maxed;
    var sm = document.createElement('small');
    sm.textContent = levelName(s) + ' · ' + more + ' · ' + plural('old', daysSince(f.born || Date.now()));
    popName.textContent = f.name || TXT.fish; popName.appendChild(sm);
  }
  cv.addEventListener('click', function (e) {
    if (guest) return;
    var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    for (var i = fish.length - 1; i >= 0; i--) {
      var f = fish[i];
      if (Math.abs(x - f.x) < f.w * (f.ds || 1) / 2 + 8 && Math.abs(y - f.y) < f.h * (f.ds || 1) / 2 + 8) {
        if (pop.fish === f) { hidePop(); return; }      /* tap the same creature again to close its card */
        pop.fish = f; pop.hidden = false; showPopInfo(f); placePop();
        document.getElementById('pop-remove').hidden = f.canDelete === false || !canEdit();
        document.getElementById('pop-rename').hidden = f.canDelete === false || !canEdit();
        setFeedBtn(f);
        f.pulse = 1; f.vx += f.dir * 140; return;
      }
    }
    if (pop.fish) { hidePop(); return; }            /* first tap on the water just closes the card */
    if (!canEdit()) return;                          /* class tank: only teachers feed */
    pellets.push({ x: x, y: Math.min(y, SAND() - 6), s: Math.random() * 6, age: 0 });
    fx.push({ type: 'ring', x: x, y: y, life: 1 });
  });
  /* feed one chosen creature: the food lands just above it and nobody else may take it */
  document.getElementById('pop-feed').addEventListener('click', function () {
    var f = pop.fish; if (!f) return;
    if (canEdit()) { dropFor(f); return; }
    if (!parentFeeds() || cloud.pf.busy || cloud.pf.next > Date.now()) return;
    var pf = cloud.pf; pf.busy = true; setFeedBtn(f);
    cloud.sb.rpc('parent_feed_fish', { f: f.id }).then(function (r) {
      pf.busy = false;
      var d = (r && r.data) || {};
      if (d.next_at) pf.next = Date.parse(d.next_at) || 0;
      if (d.ok) { if (fish.indexOf(f) >= 0) dropFor(f, d.fed); }
      else if (!d.next_at) alert(TXT.feedErr);
      setFeedBtn();
    }, function () { pf.busy = false; setFeedBtn(); alert(TXT.feedErr); });
  });
  function dropFor(f, paid) {
    var x = Math.max(16, Math.min(W - 16, f.x + (Math.random() - .5) * 20)), y = Math.max(16, f.y - f.h * (f.ds || 1) / 2 - 30);
    pellets.push({ x: x, y: y, s: Math.random() * 6, age: 0, owner: f, mine: true, paid: paid || 0 });
    fx.push({ type: 'ring', x: x, y: y, life: 1 });
    f.pulse = 1;
  }
  /* parents: up to 2 meals a day for any creature, at least 6 hours apart (the server keeps the clock) */
  function parentFeeds() { return !!(cloud && cloud.current && !cloud.manage && cloud.pf && cloud.pf.allowed); }
  function fmtWait(ms) {
    var m = Math.max(1, Math.ceil(ms / 60000)), h = Math.floor(m / 60); m = m % 60;
    return h ? TXT.hm.replace('{h}', h).replace('{m}', m) : TXT.mOnly.replace('{m}', m);
  }
  function setFeedBtn(f) {
    f = f || pop.fish; if (!f) return;
    var b = document.getElementById('pop-feed'), parent = !canEdit() && parentFeeds();
    b.hidden = !(canEdit() || parent) || f.fed >= MAX_FED;
    var wait = parent ? (cloud.pf.next || 0) - Date.now() : 0;
    b.disabled = wait > 0 || (parent && !!cloud.pf.busy);
    b.textContent = wait > 0 ? TXT.feedWait.replace('{t}', fmtWait(wait)) : TXT.feedNow;
  }
  setInterval(function () { if (pop.fish) setFeedBtn(); }, 30000);
  document.getElementById('pop-close').addEventListener('click', hidePop);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop.fish) hidePop(); });
  document.addEventListener('pointerdown', function (e) {   /* tap anywhere outside the tank closes the card */
    if (pop.fish && !e.target.closest('.tank-wrap') && !e.target.closest('dialog')) hidePop();
  });
  /* class tanks: teachers edit; everyone else (parents, admins) only watches */
  function canEdit() { return !guest && (!cloud || !cloud.current || !!cloud.manage); }
  function applyEdit() {
    var ok = canEdit();
    document.querySelector('.actions').hidden = !ok;
    document.getElementById('photo').disabled = !ok;
    var note = document.getElementById('view-note');
    note.hidden = ok || guest; note.textContent = parentFeeds() ? TXT.viewFeed : TXT.viewOnly;
    if (!ok) hidePop();
  }
  document.getElementById('pop-remove').addEventListener('click', function () {
    var f = pop.fish; if (!f || !canEdit() || f.canDelete === false) return;
    fish.splice(fish.indexOf(f), 1);
    if (f.cloud) cloud.sb.from('aquarium_fish').delete().eq('id', f.id).then(function () {});
    else if (f.id) writeSaved(loadSaved().filter(function (s) { return s.id !== f.id; }));
    hidePop();
    if (!fish.length) addStarters();
    updateCount();
  });
  function updateCount() {
    var txt = TXT.count.replace('{n}', fish.length);
    if (fish.length) { var b = Math.min.apply(null, fish.map(function (f) { return f.born || Date.now(); })); txt += ' · ' + plural('age', daysSince(b)); }
    document.getElementById('count').textContent = txt; updateBoard();
  }
  setInterval(function () { if (fish.length) updateCount(); }, 60000);

  /* ---------- photo -> fish ---------- */
  var dlg = document.getElementById('dlg'), pv = document.getElementById('pv'), busy = document.getElementById('busy');
  var input = document.getElementById('photo'), nameIn = document.getElementById('fname');
  var srcCanvas = null, result = null, flipped = false;

  function readFile(file) {
    if (window.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(file); }).catch(function () { return viaImg(file); });
    }
    return viaImg(file);
  }
  function viaImg(file) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), i = new Image();
      i.onload = function () { URL.revokeObjectURL(u); res(i); };
      i.onerror = function () { URL.revokeObjectURL(u); rej(); };
      i.src = u;
    });
  }
  function toCanvas(img, max) {
    var w = img.width, h = img.height, k = Math.min(1, max / Math.max(w, h));
    var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  }

  /* Remove the paper: flood-fill from the edges through anything paper-coloured. */
  /* Drawing on paper -> cut out. Photos of paper are darker in the corners and under shadows, so the
     paper colour is measured locally (a coarse grid of the brightest nearby pixels), not once for the
     whole photo. Then only the drawing itself is kept: the biggest connected piece plus any big parts,
     never leftover bits of paper touching the photo's edge. */
  function cutOut(src) {
    var w = src.width, h = src.height, g = src.getContext('2d');
    var id = g.getImageData(0, 0, w, h), d = id.data, n = w * h, i, p, x, y;
    var GX = 12, GY = Math.max(6, Math.round(12 * h / w)), cw = w / GX, ch = h / GY;
    var PR = new Float32Array(GX * GY), PG = new Float32Array(GX * GY), PB = new Float32Array(GX * GY), PL = new Float32Array(GX * GY);
    for (var gy = 0; gy < GY; gy++) for (var gx = 0; gx < GX; gx++) {
      var lums = [], xs = Math.floor(gx * cw), xe = Math.min(w, Math.ceil((gx + 1) * cw)), ys = Math.floor(gy * ch), ye = Math.min(h, Math.ceil((gy + 1) * ch));
      var step2 = Math.max(1, Math.floor(Math.min(xe - xs, ye - ys) / 14));
      for (y = ys; y < ye; y += step2) for (x = xs; x < xe; x += step2) { p = (y * w + x) * 4; lums.push([.299 * d[p] + .587 * d[p + 1] + .114 * d[p + 2], p]); }
      lums.sort(function (a2, b2) { return a2[0] - b2[0]; });
      var top2 = lums.slice(Math.floor(lums.length * .8)), r = 0, gg2 = 0, bb2 = 0;   /* the brightest fifth = paper */
      top2.forEach(function (q) { r += d[q[1]]; gg2 += d[q[1] + 1]; bb2 += d[q[1] + 2]; });
      var k = gy * GX + gx, m = top2.length || 1;
      PR[k] = r / m; PG[k] = gg2 / m; PB[k] = bb2 / m; PL[k] = .299 * PR[k] + .587 * PG[k] + .114 * PB[k];
    }
    function cell(arr, fx, fy) {                  /* smooth paper colour between grid cells */
      var ax = Math.max(0, Math.min(GX - 1.001, fx - .5)), ay = Math.max(0, Math.min(GY - 1.001, fy - .5));
      var x0 = Math.floor(ax), y0 = Math.floor(ay), tx = ax - x0, ty = ay - y0, x1 = Math.min(GX - 1, x0 + 1), y1 = Math.min(GY - 1, y0 + 1);
      return (arr[y0 * GX + x0] * (1 - tx) + arr[y0 * GX + x1] * tx) * (1 - ty) + (arr[y1 * GX + x0] * (1 - tx) + arr[y1 * GX + x1] * tx) * ty;
    }
    var keep = new Uint8Array(n);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x; p = i * 4;
      var fx = x / cw, fy = y / ch, pr = cell(PR, fx, fy), pg = cell(PG, fx, fy), pb = cell(PB, fx, fy), pl = cell(PL, fx, fy);
      var R0 = d[p], G0 = d[p + 1], B0 = d[p + 2], L = .299 * R0 + .587 * G0 + .114 * B0;
      var dist = Math.abs(R0 - pr) + Math.abs(G0 - pg) + Math.abs(B0 - pb);
      var sat = Math.max(R0, G0, B0) - Math.min(R0, G0, B0);
      var paper = dist < 60 || (sat < 38 && L > pl * .74);  /* paper, or a grey shadow on the paper */
      keep[i] = paper ? 0 : 1;
    }
    /* connected pieces of the drawing */
    var lab = new Int32Array(n), stack = new Int32Array(n), sizes = [0], edgeHit = [false], top = 0, cur = 0;
    for (i = 0; i < n; i++) {
      if (!keep[i] || lab[i]) continue;
      cur++; sizes.push(0); edgeHit.push(false); lab[i] = cur; stack[top++] = i;
      while (top) {
        p = stack[--top]; sizes[cur]++; x = p % w; y = (p / w) | 0;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edgeHit[cur] = true;
        if (x > 0 && keep[p - 1] && !lab[p - 1]) { lab[p - 1] = cur; stack[top++] = p - 1; }
        if (x < w - 1 && keep[p + 1] && !lab[p + 1]) { lab[p + 1] = cur; stack[top++] = p + 1; }
        if (y > 0 && keep[p - w] && !lab[p - w]) { lab[p - w] = cur; stack[top++] = p - w; }
        if (y < h - 1 && keep[p + w] && !lab[p + w]) { lab[p + w] = cur; stack[top++] = p + w; }
      }
    }
    var best = 0; for (i = 1; i <= cur; i++) if (!best || sizes[i] > sizes[best]) best = i;
    if (!best) return null;
    var okLab = new Uint8Array(cur + 1); okLab[best] = 1;
    for (i = 1; i <= cur; i++) if (i !== best && !edgeHit[i] && sizes[i] > sizes[best] * .04) okLab[i] = 1;
    var kept = 0, rows = new Int32Array(h), cols = new Int32Array(w);
    for (p = 0; p < n; p++) {
      if (!okLab[lab[p]]) { d[p * 4 + 3] = 0; continue; }
      kept++; rows[(p / w) | 0]++; cols[p % w]++;
    }
    /* paper fully enclosed by the drawing (e.g. the white of an eye) is part of the creature */
    var outside = new Uint8Array(n); top = 0;
    function pushO(q) { if (!outside[q] && !okLab[lab[q]]) { outside[q] = 1; stack[top++] = q; } }
    for (i = 0; i < w; i++) { pushO(i); pushO((h - 1) * w + i); }
    for (i = 0; i < h; i++) { pushO(i * w); pushO(i * w + w - 1); }
    while (top) { p = stack[--top]; x = p % w; if (x > 0) pushO(p - 1); if (x < w - 1) pushO(p + 1); if (p >= w) pushO(p - w); if (p < n - w) pushO(p + w); }
    for (p = 0; p < n; p++) if (!outside[p] && !okLab[lab[p]]) { d[p * 4 + 3] = 255; kept++; rows[(p / w) | 0]++; cols[p % w]++; }
    var frac = kept / n;
    if (frac < .015 || frac > .92) return null;           // nothing (or everything) left: not a drawing on paper
    /* soften the edge one pixel deep */
    for (p = 0; p < n; p++) {
      if (!outside[p] && d[p * 4 + 3]) {
        var xx = p % w;
        if ((xx > 0 && outside[p - 1]) || (xx < w - 1 && outside[p + 1]) || (p >= w && outside[p - w]) || (p < n - w && outside[p + w])) d[p * 4 + 3] = 150;
      }
    }
    g.putImageData(id, 0, 0);
    var y0 = 0, y1 = h - 1, x0 = 0, x1 = w - 1;
    while (y0 < h && !rows[y0]) y0++; while (y1 > y0 && !rows[y1]) y1--;
    while (x0 < w && !cols[x0]) x0++; while (x1 > x0 && !cols[x1]) x1--;
    if (x1 - x0 < 10 || y1 - y0 < 10) return null;
    var out = document.createElement('canvas'); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
    out.getContext('2d').drawImage(src, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }

  /* Any photo: fill a fish-shaped frame with it. */
  function fishShape(g) {
    g.beginPath();
    g.moveTo(92, 110);
    g.quadraticCurveTo(48, 52, 10, 36); g.quadraticCurveTo(36, 110, 10, 184); g.quadraticCurveTo(48, 168, 92, 110);
    g.closePath();
    g.moveTo(330, 110);
    g.ellipse(205, 110, 125, 82, 0, 0, Math.PI * 2);
  }
  function framed(src) {
    var c = document.createElement('canvas'); c.width = 340; c.height = 220;
    var g = c.getContext('2d');
    g.save(); fishShape(g); g.clip();
    var k = Math.max(330 / src.width, 220 / src.height);
    g.drawImage(src, (340 - src.width * k) / 2 + 10, (220 - src.height * k) / 2, src.width * k, src.height * k);
    g.restore();
    g.lineJoin = 'round';
    fishShape(g); g.lineWidth = 3; g.strokeStyle = '#153F27'; g.stroke();
    markEye(g, 284, 92, 15);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(284, 92, 15, 0, 7); g.fill();
    g.lineWidth = 3; g.stroke();
    g.fillStyle = '#153F27'; g.beginPath(); g.arc(289, 92, 7, 0, 7); g.fill();
    return c;
  }

  function mode() { return dlg.querySelector('input[name=mode]:checked').value; }
  function setMode(v) { dlg.querySelector('input[name=mode][value=' + v + ']').checked = true; }
  function build() {
    var src = document.createElement('canvas'); src.width = srcCanvas.width; src.height = srcCanvas.height;
    src.getContext('2d').drawImage(srcCanvas, 0, 0);
    var out = null;
    if (mode() === 'cut') { out = cutOut(src); if (!out) setMode('shape'); }
    if (!out) out = framed(srcCanvas);
    if (flipped) {
      var f = document.createElement('canvas'); f.width = out.width; f.height = out.height;
      var g = f.getContext('2d'); g.translate(f.width, 0); g.scale(-1, 1); g.drawImage(out, 0, 0);
      if (out.__eyes) f.__eyes = out.__eyes.map(function (e) { return [f.width - e[0], e[1], e[2]]; });
      out = f;
    }
    result = out;
    pv.width = out.width; pv.height = out.height;
    pv.getContext('2d').drawImage(out, 0, 0);
  }

  input.addEventListener('change', function () {
    var file = input.files && input.files[0]; input.value = '';
    if (!file) return;
    flipped = false; nameIn.value = ''; setMode('cut');
    busy.hidden = false;
    pv.width = 1; pv.height = 1;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    readFile(file).then(function (img) {
      srcCanvas = toCanvas(img, 520);
      if (img.close) img.close();
      setTimeout(function () { build(); busy.hidden = true; }, 30);
    }).catch(function () { dlg.close(); alert(TXT.err); });
  });
  dlg.querySelectorAll('input[name=mode]').forEach(function (r) { r.addEventListener('change', build); });
  document.getElementById('flip').addEventListener('click', function () { flipped = !flipped; build(); });
  document.getElementById('drop').addEventListener('click', function () { if (result) dropFish(result, nameIn.value, this, dlg); });
  function dropFish(result, rawName, btnEl, dlg, kind) {
    kind = kind || 'swim';
    var head = headOf(result);
    var name = rawName.trim().slice(0, 20), id = 'f' + Date.now();
    if (cloud && cloud.current) {
      var btn = btnEl; btn.disabled = true;
      var data = packImage(result);
      cloud.sb.from('aquarium_fish').insert({ class_id: cloud.current, name: name, image: data, kind: kind, head: head }).select('id,name,image,created_by,fed,kind,created_at,head').single()
        .then(function (r) {
          btn.disabled = false;
          if (r.error) { alert(TXT.upErr); return; }
          return imgFromData(r.data.image).then(function (img) {
            removeStarters();
            var f = cloudFish(r.data, img); f.x = 40 + Math.random() * Math.max(10, W - 80); f.y = 44; f.pulse = 1;
            fish.push(f); updateCount(); dlg.close();
          });
        }, function () { btn.disabled = false; alert(TXT.upErr); });
      return;
    }
    var small = toCanvas(result, 260);
    removeStarters();
    var f = makeFish(small, name, id, 0, kind, head);
    f.x = 40 + Math.random() * Math.max(10, W - 80); f.y = 44; f.pulse = 1;
    fish.push(f);
    var list = loadSaved();
    list.push({ id: id, name: name, kind: kind, head: head, img: small.toDataURL('image/png') });
    if (list.length > 24) list = list.slice(-24);
    writeSaved(list);
    if (fish.length > 24) fish.shift();
    updateCount();
    dlg.close();
  }

  /* ---------- draw a fish on the page ---------- */
  var drawDlg = document.getElementById('draw-dlg'), pad = document.getElementById('pad'), pg = pad.getContext('2d');
  var COLORS = ['#1F3B2B', '#E8443A', '#F08A24', '#F2C230', '#5DAE72', '#2FA3D6', '#3A5BD9', '#8E44E8', '#F06BA8', '#8A5A2B', '#FFFFFF'];
  var sw = document.getElementById('swatches'), penColor = COLORS[0], strokes = [], cur = null;
  COLORS.forEach(function (c, i) {
    var l = document.createElement('label'), r = document.createElement('input'), s = document.createElement('span');
    r.type = 'radio'; r.name = 'color'; r.value = c; r.checked = i === 0; r.setAttribute('aria-label', c);
    s.style.background = c;
    r.addEventListener('change', function () { penColor = c; setErase(false); });
    l.appendChild(r); l.appendChild(s); sw.appendChild(l);
  });
  function brush() { return +drawDlg.querySelector('input[name=brush]:checked').value; }
  function paintStroke(st) {
    pg.globalCompositeOperation = st.e ? 'destination-out' : 'source-over';
    paintInk(st);
    pg.globalCompositeOperation = 'source-over';
  }
  function paintInk(st) {
    pg.strokeStyle = st.c; pg.fillStyle = st.c; pg.lineWidth = st.w; pg.lineCap = 'round'; pg.lineJoin = 'round';
    if (st.p.length === 1) { pg.beginPath(); pg.arc(st.p[0][0], st.p[0][1], st.w / 2, 0, 7); pg.fill(); return; }
    pg.beginPath(); pg.moveTo(st.p[0][0], st.p[0][1]);
    for (var i = 1; i < st.p.length; i++) pg.lineTo(st.p[i][0], st.p[i][1]);
    pg.stroke();
  }
  function repaint() {
    pg.clearRect(0, 0, pad.width, pad.height);
    strokes.forEach(paintStroke);
    document.getElementById('pad-hint').hidden = strokes.length > 0;
  }
  function padPoint(e) {
    var r = pad.getBoundingClientRect();
    return [(e.clientX - r.left) * pad.width / r.width, (e.clientY - r.top) * pad.height / r.height];
  }
  pad.addEventListener('pointerdown', function (e) {
    e.preventDefault(); pad.setPointerCapture(e.pointerId);
    cur = { c: penColor, w: brush() * pad.width / 640 * (erasing ? 1.8 : 1), p: [padPoint(e)], e: erasing }; strokes.push(cur); repaint();
  });
  pad.addEventListener('pointermove', function (e) {
    if (!cur) return;
    var p = padPoint(e), q = cur.p[cur.p.length - 1];
    if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 1.5) return;
    cur.p.push(p);
    pg.globalCompositeOperation = cur.e ? 'destination-out' : 'source-over';
    pg.strokeStyle = cur.c; pg.lineWidth = cur.w; pg.lineCap = 'round';
    pg.beginPath(); pg.moveTo(q[0], q[1]); pg.lineTo(p[0], p[1]); pg.stroke();
    pg.globalCompositeOperation = 'source-over';
  });
  /* eraser: rubs out ink; picking a colour switches back to the pen */
  var erasing = false, eraseBtn = document.getElementById('pad-erase');
  function setErase(on) { erasing = on; eraseBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  eraseBtn.addEventListener('click', function () { setErase(!erasing); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { pad.addEventListener(ev, function () { cur = null; }); });
  document.getElementById('pad-undo').addEventListener('click', function () { strokes.pop(); repaint(); });
  document.getElementById('pad-clear').addEventListener('click', function () { strokes = []; repaint(); });
  document.getElementById('draw-open').addEventListener('click', function () {
    strokes = []; repaint(); document.getElementById('dname').value = '';
    if (typeof drawDlg.showModal === 'function') drawDlg.showModal(); else drawDlg.setAttribute('open', '');
  });
  document.getElementById('draw-drop').addEventListener('click', function () {
    if (!strokes.length) { alert(TXT.empty); return; }
    /* crop to what was drawn, with a little room for thick lines */
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    strokes.forEach(function (st) { st.p.forEach(function (p) {
      x0 = Math.min(x0, p[0] - st.w); y0 = Math.min(y0, p[1] - st.w); x1 = Math.max(x1, p[0] + st.w); y1 = Math.max(y1, p[1] + st.w);
    }); });
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(pad.width, Math.ceil(x1)); y1 = Math.min(pad.height, Math.ceil(y1));
    var out = document.createElement('canvas'); out.width = Math.max(20, x1 - x0); out.height = Math.max(12, y1 - y0);
    out.getContext('2d').drawImage(pad, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    dropFish(out, document.getElementById('dname').value, this, drawDlg);
  });

  /* ---------- release a ready-made fish (random colours, shape and pattern) ---------- */
  var FISH_NAMES = lang === 'en'
    ? ['Mango', 'Kiwi', 'Peach', 'Berry', 'Lemon', 'Plum', 'Coco', 'Pepper', 'Mint', 'Bean', 'Pip', 'Sunny']
    : ['Xoài', 'Mít', 'Cam', 'Bơ', 'Ổi', 'Na', 'Mận', 'Dừa', 'Chanh', 'Nho', 'Đào', 'Kiwi'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function randomFish(o) {
    o = o || {};
    var c = document.createElement('canvas'); c.width = 240; c.height = 170;
    var g = c.getContext('2d'), hue = o.hue != null ? o.hue : Math.floor(rnd(0, 360)), hue2 = o.hue2 != null ? o.hue2 : (hue + rnd(30, 180)) % 360;
    var body = 'hsl(' + hue + ',75%,58%)', belly = 'hsl(' + hue + ',85%,86%)', fin = 'hsl(' + hue2 + ',70%,55%)';
    var rx = o.rx || rnd(72, 96), ry = o.ry || rnd(36, 54), cx = 142, cy = 85;
    g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#1F3B2B';
    /* tail: forked or round */
    g.fillStyle = fin; g.beginPath();
    var tx = cx - rx + 8;
    if (o.fork != null ? o.fork : Math.random() < .5) { g.moveTo(tx, cy); g.lineTo(10, cy - ry * .95); g.lineTo(36, cy); g.lineTo(10, cy + ry * .95); }
    else { g.moveTo(tx, cy); g.quadraticCurveTo(0, cy - ry * 1.3, 14, cy); g.quadraticCurveTo(0, cy + ry * 1.3, tx, cy); }
    g.closePath(); g.fill(); g.stroke();
    /* top fin */
    g.beginPath(); g.moveTo(cx - 30, cy - ry + 6); g.quadraticCurveTo(cx - 5, cy - ry - rnd(18, 32), cx + 30, cy - ry + 8); g.fill(); g.stroke();
    /* body */
    var gr = g.createLinearGradient(0, cy - ry, 0, cy + ry); gr.addColorStop(0, body); gr.addColorStop(1, belly);
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill();
    /* pattern, clipped to the body */
    g.save(); g.clip();
    var pat = o.pat != null ? o.pat : Math.floor(rnd(0, 3)); g.fillStyle = o.patColor || fin; g.strokeStyle = o.patColor || fin;
    if (pat === 0) { g.lineWidth = 9; for (var s = -1; s <= 1; s++) { g.beginPath(); g.moveTo(cx + s * 34, cy - ry); g.quadraticCurveTo(cx + s * 34 + 10, cy, cx + s * 34, cy + ry); g.stroke(); } }
    else if (pat === 1) { for (var d = 0; d < 7; d++) { g.beginPath(); g.arc(rnd(cx - rx * .6, cx + rx * .5), rnd(cy - ry * .7, cy + ry * .3), rnd(5, 10), 0, 7); g.fill(); } }
    g.restore();
    g.lineWidth = 5; g.strokeStyle = '#1F3B2B'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke();
    /* gill, eye, smile */
    g.lineWidth = 3; g.strokeStyle = 'rgba(31,59,43,.45)'; g.beginPath(); g.arc(cx + rx * .35, cy, ry * .55, -1.1, 1.1); g.stroke();
    var ex = cx + rx * .62, ey = cy - ry * .25;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, 11, 0, 7); g.fill();
    g.lineWidth = 2.5; g.strokeStyle = '#1F3B2B'; g.stroke();
    g.fillStyle = '#1F3B2B'; g.beginPath(); g.arc(ex + 3, ey, 5.5, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 5, ey - 2.5, 1.8, 0, 7); g.fill();
    g.strokeStyle = '#1F3B2B'; g.lineWidth = 3; g.beginPath(); g.arc(cx + rx * .82, cy + ry * .2, 7, .2, 1.6); g.stroke();
    return c;
  }
  /* ---------- sea creature picker ---------- */
  function seahorse() {
    var c = document.createElement('canvas'); c.width = 150; c.height = 230;
    var g = c.getContext('2d'), hue = Math.floor(rnd(20, 60)) + (Math.random() < .4 ? 250 : 0);
    var gr = g.createLinearGradient(40, 0, 120, 0);
    gr.addColorStop(0, 'hsl(' + hue + ',80%,62%)'); gr.addColorStop(1, 'hsl(' + hue + ',85%,80%)');
    g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = '#1F3B2B';
    /* back fin */
    g.fillStyle = 'hsl(' + ((hue + 40) % 360) + ',75%,70%)';
    g.beginPath(); g.moveTo(58, 100); g.quadraticCurveTo(22, 112, 34, 140); g.quadraticCurveTo(48, 132, 60, 128); g.closePath(); g.fill(); g.stroke();
    /* body: head, snout, belly, curled tail */
    g.fillStyle = gr; g.beginPath();
    g.moveTo(70, 42); g.quadraticCurveTo(100, 26, 114, 52); g.lineTo(140, 60); g.lineTo(138, 74); g.lineTo(110, 74);
    g.quadraticCurveTo(98, 92, 102, 114); g.quadraticCurveTo(110, 156, 86, 176);
    g.quadraticCurveTo(66, 196, 74, 212); g.quadraticCurveTo(90, 224, 98, 206); g.quadraticCurveTo(100, 194, 86, 196);
    g.quadraticCurveTo(76, 186, 66, 160); g.quadraticCurveTo(50, 118, 62, 84); g.quadraticCurveTo(60, 58, 70, 42);
    g.closePath(); g.fill(); g.stroke();
    /* crown spikes and belly ridges */
    g.fillStyle = 'hsl(' + hue + ',80%,62%)';
    g.beginPath(); g.moveTo(74, 40); g.lineTo(80, 22); g.lineTo(88, 34); g.lineTo(94, 20); g.lineTo(100, 34); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 2.5; g.strokeStyle = 'rgba(31,59,43,.45)';
    for (var r = 0; r < 5; r++) { g.beginPath(); g.moveTo(102 - r * 2, 96 + r * 15); g.lineTo(84 - r * 3, 100 + r * 15); g.stroke(); }
    /* eye */
    markEye(g, 98, 52, 10);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(98, 52, 10, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#1F3B2B'; g.stroke();
    g.fillStyle = '#1F3B2B'; g.beginPath(); g.arc(101, 52, 5, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(103, 50, 1.6, 0, 7); g.fill();
    return c;
  }
  /* ---------- 100 sea creatures, drawn in code in Pollan's own cartoon style ----------
     Side-view creatures face right with a clear tail joint so the body rig can bend them. */
  var INK2 = '#1F3B2B';
  function newArt(w, h) {
    var c = document.createElement('canvas'); c.width = w || 360; c.height = h || 260;
    var g = c.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK2; g.lineWidth = 4.5;
    return [c, g];
  }
  /* remember where each eye is drawn (in canvas pixels, whatever transform is active):
     the head is found from the eyes, so holiday hats sit on the right spot */
  function markEye(g, x, y, r) {
    var m = g.getTransform ? g.getTransform() : null, c = g.canvas;
    if (!m || !c) return;
    (c.__eyes || (c.__eyes = [])).push([m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f, r * Math.hypot(m.a, m.b)]);
  }
  /* the top of the head right above the eyes, as fractions of the picture: [x, y, eye size] */
  function headOf(c) {
    var E = c && c.__eyes;
    if (!E || !E.length) return null;
    var w = c.width, h = c.height, ex = 0, ey = 1e9, er = 0;
    E.forEach(function (e) { ex += e[0]; ey = Math.min(ey, e[1]); er = Math.max(er, e[2]); });
    ex /= E.length;
    var d = c.getContext('2d').getImageData(Math.max(0, Math.min(w - 1, Math.round(ex))), 0, 1, h).data, y = Math.round(ey), lim = Math.max(0, ey - er * 4.5);
    while (y > lim && d[(y - 1) * 4 + 3] > 40) y--;
    if (y <= lim) y = ey - er * 1.6;
    return [Math.max(0, Math.min(1, ex / w)), Math.max(0, Math.min(1, y / h)), Math.max(.005, Math.min(1, er / w))];
  }
  function trimArt(c) {
    var w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return c;
    var o = document.createElement('canvas'); o.width = x1 - x0 + 5; o.height = y1 - y0 + 5;
    o.getContext('2d').drawImage(c, x0 - 2, y0 - 2, o.width, o.height, 0, 0, o.width, o.height);
    if (c.__eyes) o.__eyes = c.__eyes.map(function (e) { return [e[0] - x0 + 2, e[1] - y0 + 2, e[2]]; });
    return o;
  }
  function smoothPath(g, pts, close) {
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    if (close) g.closePath();
  }
  function blob(g, pts, fill) { g.fillStyle = fill; g.beginPath(); smoothPath(g, pts, true); g.fill(); g.stroke(); }
  function eyeAt(g, x, y, r) {
    markEye(g, x, y, r);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK2; g.stroke();
    g.fillStyle = INK2; g.beginPath(); g.arc(x + r * .25, y, r * .55, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + r * .45, y - r * .3, r * .2, 0, 7); g.fill();
    g.lineWidth = 4.5;
  }

  /* one flexible builder for fish, sharks and whales */
  function fishArt(S) {
    var a = newArt(), c = a[0], g = a[1];
    var L = S.L || 200, Ht = S.H || 80, p = S.p || 1, q = S.q || .6, top = S.top || .52;
    var x0 = 95, cy = 130, T = (S.ts || .75) * Ht, fin = S.fin || S.c1;
    var mx = Math.pow(p / (p + q), p) * Math.pow(q / (p + q), q);
    function th(u) { return Ht * (.14 * Math.sqrt(Math.max(0, 1 - u)) + .86 * Math.pow(u, p) * Math.pow(1 - u, q) / mx); }
    function X(u) { return x0 + u * L; }
    function TY(u) { return cy - th(u) * top; }
    function BY(u) { return cy + th(u) * (1 - top); }
    var s = Math.max(5, th(0) * .5);
    /* tail */
    var tt = S.tail || 'fork', ax = x0 + 8;
    if (tt !== 'none') {
      g.fillStyle = S.tailC || fin; g.beginPath();
      if (tt === 'fork') { g.moveTo(ax, cy - s); g.quadraticCurveTo(x0 - T * .4, cy - T * .5, x0 - T * .95, cy - T * .85); g.quadraticCurveTo(x0 - T * .5, cy, x0 - T * .95, cy + T * .85); g.quadraticCurveTo(x0 - T * .4, cy + T * .5, ax, cy + s); }
      else if (tt === 'crescent') { g.moveTo(ax, cy - s); g.quadraticCurveTo(x0 - T * .2, cy - T * .4, x0 - T * .75, cy - T * 1.05); g.quadraticCurveTo(x0 - T * .3, cy, x0 - T * .75, cy + T * 1.05); g.quadraticCurveTo(x0 - T * .2, cy + T * .4, ax, cy + s); }
      else if (tt === 'round') { g.moveTo(ax, cy - s); g.bezierCurveTo(x0 - T * .6, cy - T * 1.1, x0 - T * 1.2, cy - T * .5, x0 - T, cy); g.bezierCurveTo(x0 - T * 1.2, cy + T * .5, x0 - T * .6, cy + T * 1.1, ax, cy + s); }
      else if (tt === 'shark') { g.moveTo(ax, cy - s); g.quadraticCurveTo(x0 - T * .3, cy - T * .5, x0 - T * .9, cy - T * 1.15); g.quadraticCurveTo(x0 - T * .45, cy - T * .1, x0 - T * .35, cy + T * .05); g.quadraticCurveTo(x0 - T * .45, cy + T * .35, x0 - T * .55, cy + T * .6); g.quadraticCurveTo(x0 - T * .1, cy + T * .3, ax, cy + s); }
      else if (tt === 'fluke') { g.moveTo(ax, cy - s); g.quadraticCurveTo(x0 - T * .3, cy - T * .25, x0 - T * .85, cy - T * .55); g.quadraticCurveTo(x0 - T * .45, cy, x0 - T * .85, cy + T * .55); g.quadraticCurveTo(x0 - T * .3, cy + T * .25, ax, cy + s); }
      else { g.moveTo(ax, cy - s); g.lineTo(x0 - T, cy - T * .9); g.quadraticCurveTo(x0 - T * 1.25, cy, x0 - T, cy + T * .9); g.lineTo(ax, cy + s); }
      g.closePath(); g.fill(); g.stroke();
    }
    /* fins behind the body */
    function vfin(type, up, col) {
      if (!type) return;
      var E = up ? TY : BY, sg = up ? -1 : 1, A, B, h2, pts;
      if (type === 'spiky') {
        g.fillStyle = col;
        for (var k = 0; k < 8; k++) { var u = .3 + k * .06, bx = X(u), by = E(u) + 4 * -sg, hh = Ht * (.95 - k * .07);
          g.beginPath(); g.moveTo(bx - 5, by); g.lineTo(bx - 10, by + sg * hh); g.lineTo(bx + 5, by); g.closePath(); g.fill(); g.stroke(); }
        return;
      }
      if (type === 'low') { A = .35; B = .72; h2 = Ht * .28; pts = [[X(B), E(B) - sg * 4], [X(B - .06), E(B - .06) + sg * h2 * .7], [X(A + .08), E(A + .08) + sg * h2], [X(A), E(A) - sg * 4]]; }
      else if (type === 'tall') { A = .3; B = .62; h2 = Ht * .8; pts = [[X(B), E(B) - sg * 4], [X(B - .1), E(B - .1) + sg * h2 * .6], [X(A - .14), E(A) + sg * h2], [X(A - .02), E(A) + sg * h2 * .3], [X(A), E(A) - sg * 4]]; }
      else if (type === 'shark') { A = .42; B = .62; h2 = Ht * (up ? .62 : .3); pts = [[X(B), E(B) - sg * 4], [X(B - .07), E(B - .07) + sg * h2 * .5], [X(A - .05), E(A) + sg * h2], [X(A + .02), E(A + .02) + sg * h2 * .3], [X(A), E(A) - sg * 4]]; }
      else if (type === 'sail') { A = .15; B = .82; h2 = Ht * 1.1; pts = [[X(B), E(B) - sg * 4], [X(B - .05), E(B) + sg * h2 * .9], [X(.5), E(.5) + sg * h2], [X(A + .05), E(A) + sg * h2 * .5], [X(A), E(A) - sg * 4]]; }
      else { A = .06; B = .82; h2 = Ht * .22; pts = [[X(B), E(B) - sg * 4], [X(B - .05), E(B - .05) + sg * h2], [X(.4), E(.4) + sg * h2], [X(A), E(A) + sg * h2 * .6], [X(A - .02), E(A) - sg * 4]]; }
      blob(g, pts, col);
    }
    vfin(S.dorsal, true, S.finC || fin); vfin(S.anal, false, S.finC || fin);
    if (S.beak) blob(g, [[X(.93), cy - Ht * .02], [X(1) + L * .1, cy - Ht * .02], [X(1) + L * .11, cy + Ht * .12], [X(.93), cy + Ht * .16]], S.c1);
    /* body */
    var up = [], dn = [], i;
    for (i = 0; i <= 22; i++) { var u2 = i / 22; up.push([X(u2), TY(u2)]); dn.push([X(u2), BY(u2)]); }
    var pts = up.concat(dn.reverse());
    function bodyPath() { g.beginPath(); smoothPath(g, pts, true); }
    var gr = g.createLinearGradient(0, cy - Ht * top, 0, cy + Ht * (1 - top));
    gr.addColorStop(0, S.c1); gr.addColorStop(S.split || .55, S.c1); gr.addColorStop(Math.min(1, (S.split || .55) + .15), S.c2 || S.c1); gr.addColorStop(1, S.c2 || S.c1);
    bodyPath(); g.fillStyle = gr; g.fill();
    /* patterns, clipped to the body */
    g.save(); bodyPath(); g.clip();
    var pc = S.pc || INK2, pats = [].concat(S.pat || []);
    pats.forEach(function (pt) {
      g.fillStyle = pc; g.strokeStyle = pc;
      if (pt === 'bands') (S.bands || [.75, .45, .15]).forEach(function (u) { var w = Ht * .2; g.fillStyle = S.bandC || '#fff'; g.fillRect(X(u) - w / 2, 0, w, 260); g.strokeStyle = INK2; g.lineWidth = 3; g.strokeRect(X(u) - w / 2, -5, w, 270); });
      else if (pt === 'vbars') { g.lineWidth = 5; for (var u = .08; u < 1; u += .075) { g.beginPath(); g.moveTo(X(u), 0); g.lineTo(X(u) - 6, 260); g.stroke(); } }
      else if (pt === 'stripes') { for (var k = 1; k <= 3; k++) g.fillRect(0, cy - Ht * top + k * Ht / 4 - 3, 360, 6); }
      else if (pt === 'spots') { for (var k2 = 0; k2 < 34; k2++) { g.beginPath(); g.arc(X(rnd(.05, .95)), rnd(cy - Ht * .5, cy + Ht * .4), rnd(2.5, 6), 0, 7); g.fill(); } }
      else if (pt === 'tiger') { g.lineWidth = 5; for (var u3 = .15; u3 < .85; u3 += .07) { g.beginPath(); g.moveTo(X(u3), TY(u3)); g.lineTo(X(u3) - 4, TY(u3) + Ht * .35); g.stroke(); } }
      else if (pt === 'wavy') { g.lineWidth = 3.5; for (var u4 = .1; u4 < .85; u4 += .07) { g.beginPath(); g.moveTo(X(u4), TY(u4)); g.quadraticCurveTo(X(u4) + 10, cy - Ht * .2, X(u4) - 2, cy - Ht * .05); g.stroke(); } }
      else if (pt === 'patch') { g.fillStyle = '#F5F7FA'; g.beginPath(); g.ellipse(X(.55), cy + Ht * .38, L * .38, Ht * .32, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(X(.84), TY(.84) + Ht * .2, Ht * .2, Ht * .09, -.2, 0, 7); g.fill(); }
      else if (pt === 'grooves') { g.lineWidth = 2.5; g.strokeStyle = 'rgba(31,59,43,.4)'; for (var k3 = 0; k3 < 4; k3++) { g.beginPath(); g.moveTo(X(.55), BY(.55) - 6 - k3 * 6); g.lineTo(X(.97), BY(.97) - 2 - k3 * 4); g.stroke(); } }
      else if (pt === 'mask') { g.fillRect(X(S.eyeU || .84) - Ht * .1, 0, Ht * .2, 260); }
      else if (pt === 'eyespot') { g.beginPath(); g.arc(X(.22), cy - Ht * .08, Ht * .13, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); }
      else if (pt === 'tang') { g.beginPath(); g.moveTo(X(.85), TY(.85) + 6); g.quadraticCurveTo(X(.5), cy + Ht * .25, X(.1), TY(.1) + 4); g.quadraticCurveTo(X(.45), cy - Ht * .05, X(.85), TY(.85) + 6); g.fill(); }
      else if (pt === 'dotline') { for (var u5 = .2; u5 < .9; u5 += .07) { g.beginPath(); g.arc(X(u5), cy - Ht * .12, 3, 0, 7); g.fill(); } }
    });
    g.restore();
    bodyPath(); g.lineWidth = 4.5; g.strokeStyle = INK2; g.stroke();
    /* extras */
    if (S.spikes) { g.fillStyle = S.c2 || S.c1; for (i = 2; i < up.length - 2; i += 2) { var pp = up[i], pd = dn[dn.length - 1 - i];
      [[pp, -1], [pd, 1]].forEach(function (z) { g.beginPath(); g.moveTo(z[0][0] - 4, z[0][1]); g.lineTo(z[0][0] - 2, z[0][1] + z[1] * 11); g.lineTo(z[0][0] + 4, z[0][1]); g.fill(); g.stroke(); }); } }
    if (S.hump) blob(g, [[X(.78), TY(.78) + 6], [X(.84), TY(.9) - Ht * .2], [X(.95), TY(.95) - Ht * .05], [X(.96), TY(.96) + 6]], S.c1);
    if (S.sword) { g.fillStyle = S.c1; g.beginPath(); g.moveTo(X(.97), cy - th(.97) * .5); g.lineTo(X(1) + L * S.sword, cy - 2); g.lineTo(X(.97), cy + th(.97) * .2); g.closePath(); g.fill(); g.stroke(); }
    if (S.tusk) { g.lineWidth = 6; g.strokeStyle = '#F4EBD0'; g.beginPath(); g.moveTo(X(.98), cy - 6); g.lineTo(X(1) + L * .5, cy - 22); g.stroke(); g.lineWidth = 2; g.strokeStyle = INK2; g.stroke(); g.lineWidth = 4.5; }
    if (S.hammer) { blob(g, [[X(.95), cy - Ht * .6], [X(1) + 6, cy - Ht * .62], [X(1) + 8, cy + Ht * .15], [X(.95), cy + Ht * .12]], S.c1); }
    if (S.lure) { g.lineWidth = 3; g.beginPath(); g.moveTo(X(.82), TY(.82) + 4); g.quadraticCurveTo(X(.95), TY(.82) - Ht * .7, X(1) + 18, TY(.9) - Ht * .25); g.stroke();
      g.fillStyle = '#FFF27A'; g.beginPath(); g.arc(X(1) + 18, TY(.9) - Ht * .25, 9, 0, 7); g.fill(); g.lineWidth = 2.5; g.stroke(); g.lineWidth = 4.5; }
    if (S.pect) {
      var pcx = X(S.pect === 'wing' ? .5 : .66), pcy = cy + Ht * (S.pect === 'long' ? .3 : .08);
      g.save(); g.translate(pcx, pcy); g.rotate(S.pect === 'wing' ? -.12 : S.pect === 'long' ? .55 : .5);
      var prx = S.pect === 'wing' ? L * .42 : S.pect === 'long' ? L * .3 : Ht * .24, pry = S.pect === 'wing' ? Ht * .28 : Ht * .1;
      g.fillStyle = S.pectC || S.finC || fin; g.beginPath(); g.ellipse(-prx * .55, 0, prx, pry, 0, 0, 7); g.fill(); g.stroke(); g.restore();
    }
    if (S.gills) { g.lineWidth = 2.5; for (i = 0; i < S.gills; i++) { g.beginPath(); g.moveTo(X(.72 - i * .025), cy - Ht * .15); g.lineTo(X(.71 - i * .025), cy + Ht * .1); g.stroke(); } g.lineWidth = 4.5; }
    else { g.lineWidth = 3; g.strokeStyle = 'rgba(31,59,43,.45)'; g.beginPath(); g.arc(X(.68), cy, th(.68) * .35, -1.1, 1.1); g.stroke(); g.strokeStyle = INK2; g.lineWidth = 4.5; }
    if (S.blow) { g.lineWidth = 3; g.beginPath(); g.arc(X(.8), TY(.8) + 5, 5, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.lineWidth = 4.5; }
    /* face */
    var eu = S.eyeU || .84, er = S.eye || Ht * .1;
    if (S.eyeTop) { eyeAt(g, X(.82), TY(.82) + er * .9, er); eyeAt(g, X(.9), TY(.9) + er * 1.1, er * .85); }
    else if (S.hammer) { eyeAt(g, X(1) + 1, cy - Ht * .5, er * .8); }
    else eyeAt(g, X(eu), cy - th(eu) * top * .38, er);
    var mxp = S.beak ? X(1) + L * .1 : X(.985), myp = cy + th(.97) * .15;
    g.lineWidth = 3;
    if (S.mouth === 'teeth') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(mxp - 22, myp); for (i = 0; i < 4; i++) { g.lineTo(mxp - 19 + i * 6, myp + 6); g.lineTo(mxp - 16 + i * 6, myp); } g.closePath(); g.fill(); g.stroke(); }
    else if (S.mouth === 'lips') { g.fillStyle = '#E8838C'; g.beginPath(); g.ellipse(mxp - 2, myp, 7, 5, 0, 0, 7); g.fill(); g.stroke(); }
    else if (S.mouth === 'parrot') { g.fillStyle = '#F2F2F2'; g.beginPath(); g.moveTo(mxp - 14, myp - 9); g.quadraticCurveTo(mxp + 10, myp - 6, mxp + 4, myp + 6); g.quadraticCurveTo(mxp - 8, myp + 6, mxp - 14, myp + 2); g.closePath(); g.fill(); g.stroke(); }
    else { g.beginPath(); g.arc(mxp - 12, myp - 4, 8, .3, 1.5); g.stroke(); }
    g.lineWidth = 4.5;
    return trimArt(c);
  }

  /* special creatures */
  function jellyArt(col, longT) {
    var a = newArt(240, longT ? 330 : 280), c = a[0], g = a[1];
    g.lineWidth = 5;
    var tcol = col.replace('62%)', '48%)');
    for (var t = 0; t < 6; t++) { var x = 55 + t * 26; g.strokeStyle = tcol; g.beginPath(); g.moveTo(x, 118);
      for (var y = 118; y < (longT ? 320 : 250); y += 22) g.quadraticCurveTo(x + (t % 2 ? 12 : -12), y + 11, x, y + 22); g.stroke(); }
    g.strokeStyle = INK2; g.lineWidth = 4.5;
    g.fillStyle = col.replace('62%)', '80%)');
    [[100, 118], [140, 118]].forEach(function (o) { g.beginPath(); g.moveTo(o[0] - 10, o[1]); g.bezierCurveTo(o[0] - 26, o[1] + 50, o[0] + 20, o[1] + 70, o[0] - 2, o[1] + 120); g.bezierCurveTo(o[0] + 30, o[1] + 70, o[0] + 2, o[1] + 40, o[0] + 12, o[1]); g.closePath(); g.fill(); g.stroke(); });
    var gr = g.createRadialGradient(110, 60, 10, 120, 90, 100); gr.addColorStop(0, col.replace('62%)', '86%)')); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.moveTo(28, 120); g.bezierCurveTo(28, 10, 212, 10, 212, 120);
    for (var k = 0; k < 6; k++) { var xa = 212 - k * 30.7; g.quadraticCurveTo(xa - 15, 136, xa - 30.7, 120); }
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(85, 55, 26, 12, -.5, 0, 7); g.fill();
    eyeAt(g, 98, 88, 9); eyeAt(g, 146, 88, 9);
    g.lineWidth = 3; g.beginPath(); g.arc(122, 98, 10, .3, 2.8); g.stroke();
    return trimArt(c);
  }
  function octopusArt(col) {
    var a = newArt(300, 280), c = a[0], g = a[1];
    g.lineWidth = 16; g.strokeStyle = col;
    for (var k = 0; k < 8; k++) { var bx = 90 + k * 17, dir = k < 4 ? -1 : 1, len = 90 + (k % 3) * 18;
      g.beginPath(); g.moveTo(bx, 140); g.bezierCurveTo(bx + dir * 20, 140 + len * .5, bx - dir * 30, 140 + len * .8, bx + dir * 25, 140 + len); g.stroke(); }
    g.lineWidth = 2.5; g.strokeStyle = INK2;
    for (var k2 = 0; k2 < 8; k2++) { var bx2 = 90 + k2 * 17; g.fillStyle = '#FFE0E6'; for (var s = 0; s < 3; s++) { g.beginPath(); g.arc(bx2 + (k2 < 4 ? -4 : 4), 170 + s * 22, 3.5, 0, 7); g.fill(); } }
    g.lineWidth = 4.5;
    var gr = g.createRadialGradient(140, 70, 10, 150, 100, 100); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, col); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.ellipse(150, 90, 72, 66, 0, 0, 7); g.fill(); g.stroke();
    eyeAt(g, 128, 110, 12); eyeAt(g, 176, 110, 12);
    g.lineWidth = 3; g.beginPath(); g.arc(152, 126, 9, .3, 2.8); g.stroke();
    return trimArt(c);
  }
  function squidArt(col, cuttle) {
    var a = newArt(380, 220), c = a[0], g = a[1];
    g.lineWidth = 6; g.strokeStyle = col;
    for (var k = 0; k < 8; k++) { var y = 92 + k * 6; g.beginPath(); g.moveTo(100, y); g.quadraticCurveTo(60, y + (k % 2 ? 14 : -14), cuttle ? 55 : 25 - (k === 3 || k === 4 ? 25 : 0), y + (k - 3.5) * 4); g.stroke(); }
    g.strokeStyle = INK2; g.lineWidth = 4.5;
    if (cuttle) { blob(g, [[110, 70], [200, 52], [300, 70], [320, 110], [300, 150], [200, 168], [110, 150], [100, 110]], col.replace('55%)', '72%)')); }
    else blob(g, [[300, 110], [345, 70], [330, 110], [345, 150]], col.replace('55%)', '70%)'));
    var gr = g.createLinearGradient(0, 70, 0, 150); gr.addColorStop(0, col); gr.addColorStop(1, col.replace('55%)', '80%)'));
    g.fillStyle = gr; g.beginPath();
    if (cuttle) g.ellipse(210, 110, 95, 40, 0, 0, 7); else { g.moveTo(95, 85); g.quadraticCurveTo(250, 70, 335, 110); g.quadraticCurveTo(250, 150, 95, 135); g.closePath(); }
    g.fill(); g.stroke();
    if (cuttle) { g.lineWidth = 3; g.strokeStyle = 'rgba(31,59,43,.4)'; for (var z = 0; z < 6; z++) { g.beginPath(); g.moveTo(150 + z * 22, 78); g.quadraticCurveTo(160 + z * 22, 100, 150 + z * 22, 118); g.stroke(); } g.strokeStyle = INK2; g.lineWidth = 4.5; }
    g.fillStyle = col; g.beginPath(); g.ellipse(105, 110, 24, 26, 0, 0, 7); g.fill(); g.stroke();
    eyeAt(g, 110, 102, 10);
    return trimArt(c);
  }
  function crabArt(col) {
    var a = newArt(320, 240), c = a[0], g = a[1];
    g.lineWidth = 9; g.strokeStyle = col;
    for (var k = 0; k < 3; k++) { [-1, 1].forEach(function (sd) { var bx = 160 + sd * 50; g.beginPath(); g.moveTo(bx, 150 + k * 10); g.quadraticCurveTo(bx + sd * 50, 140 + k * 14, bx + sd * 62, 190 + k * 12); g.stroke(); }); }
    g.strokeStyle = INK2; g.lineWidth = 4.5;
    [-1, 1].forEach(function (sd) {
      g.lineWidth = 10; g.strokeStyle = col; g.beginPath(); g.moveTo(160 + sd * 60, 125); g.quadraticCurveTo(160 + sd * 95, 110, 160 + sd * 100, 80); g.stroke();
      g.strokeStyle = INK2; g.lineWidth = 4.5;
      blob(g, [[160 + sd * 88, 92], [160 + sd * 128, 48], [160 + sd * 112, 72], [160 + sd * 136, 82], [160 + sd * 108, 104]], col);
      g.lineWidth = 4; g.beginPath(); g.moveTo(160 + sd * 25, 100); g.lineTo(160 + sd * 30, 70); g.stroke(); g.lineWidth = 4.5;
      eyeAt(g, 160 + sd * 30, 64, 10);
    });
    var gr = g.createRadialGradient(150, 115, 10, 160, 135, 90); gr.addColorStop(0, '#fff'); gr.addColorStop(.2, col); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.ellipse(160, 140, 74, 46, 0, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.arc(160, 146, 12, .3, 2.8); g.stroke();
    return trimArt(c);
  }
  function lobsterArt(col) {
    var a = newArt(400, 220), c = a[0], g = a[1];
    g.lineWidth = 3; g.beginPath(); g.moveTo(300, 92); g.quadraticCurveTo(360, 40, 395, 60); g.moveTo(300, 96); g.quadraticCurveTo(350, 70, 390, 96); g.stroke(); g.lineWidth = 4.5;
    g.lineWidth = 5; g.strokeStyle = col; for (var k = 0; k < 4; k++) { g.beginPath(); g.moveTo(200 + k * 20, 128); g.lineTo(190 + k * 20, 160); g.stroke(); } g.strokeStyle = INK2; g.lineWidth = 4.5;
    blob(g, [[45, 100], [12, 70], [20, 110], [12, 150], [45, 120]], col);
    for (var s = 0; s < 5; s++) { g.fillStyle = col; g.beginPath(); g.ellipse(70 + s * 26, 110, 18, 26 - s, 0, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = col; g.beginPath(); g.ellipse(240, 108, 70, 34, 0, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 9; g.strokeStyle = col; g.beginPath(); g.moveTo(290, 120); g.quadraticCurveTo(320, 140, 335, 130); g.stroke(); g.strokeStyle = INK2; g.lineWidth = 4.5;
    blob(g, [[325, 118], [380, 108], [362, 128], [384, 142], [330, 146]], col);
    eyeAt(g, 292, 92, 9);
    return trimArt(c);
  }
  function shrimpArt(col) {
    var a = newArt(340, 220), c = a[0], g = a[1];
    g.lineWidth = 2.5; g.beginPath(); g.moveTo(270, 80); g.quadraticCurveTo(320, 30, 338, 60); g.moveTo(272, 84); g.quadraticCurveTo(330, 70, 336, 100); g.stroke(); g.lineWidth = 4.5;
    g.lineWidth = 4; g.strokeStyle = col; for (var k = 0; k < 5; k++) { g.beginPath(); g.moveTo(150 + k * 22, 140); g.lineTo(142 + k * 22, 168); g.stroke(); } g.strokeStyle = INK2; g.lineWidth = 4.5;
    blob(g, [[62, 140], [20, 120], [30, 150], [20, 176], [62, 152]], col);
    var segs = [[80, 140, 20], [105, 125, 24], [135, 114, 27], [168, 108, 29], [200, 106, 30], [235, 104, 32]];
    segs.forEach(function (sg) { g.fillStyle = col; g.beginPath(); g.ellipse(sg[0], sg[1], sg[2] * .8, sg[2], 0, 0, 7); g.fill(); g.stroke(); });
    g.fillStyle = col; g.beginPath(); g.ellipse(262, 100, 30, 26, -.2, 0, 7); g.fill(); g.stroke();
    eyeAt(g, 270, 90, 8);
    return trimArt(c);
  }
  function starArt(col) {
    var a = newArt(260, 260), c = a[0], g = a[1], pts = [];
    for (var k = 0; k < 10; k++) { var ang = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 42 : 112; pts.push([130 + Math.cos(ang) * r, 135 + Math.sin(ang) * r]); }
    var gr = g.createRadialGradient(130, 120, 10, 130, 135, 110); gr.addColorStop(0, '#FFE3B3'); gr.addColorStop(.4, col); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (k = 1; k <= 10; k++) { var pq = pts[k % 10], pr = pts[(k - 1) % 10]; g.quadraticCurveTo(pr[0], pr[1], (pr[0] + pq[0]) / 2, (pr[1] + pq[1]) / 2); }
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.7)'; for (var d = 0; d < 20; d++) { var aa = rnd(0, 6.28), rr = rnd(20, 80); g.beginPath(); g.arc(130 + Math.cos(aa) * rr, 135 + Math.sin(aa) * rr, 3, 0, 7); g.fill(); }
    eyeAt(g, 115, 125, 9); eyeAt(g, 147, 125, 9);
    g.lineWidth = 3; g.beginPath(); g.arc(131, 138, 9, .3, 2.8); g.stroke();
    return trimArt(c);
  }
  function urchinArt(col) {
    var a = newArt(260, 260), c = a[0], g = a[1];
    g.lineWidth = 5; for (var k = 0; k < 36; k++) { var ang = k / 36 * 6.28; g.strokeStyle = k % 2 ? col : INK2; g.beginPath(); g.moveTo(130 + Math.cos(ang) * 50, 140 + Math.sin(ang) * 44); g.lineTo(130 + Math.cos(ang) * 105, 140 + Math.sin(ang) * 95); g.stroke(); }
    g.strokeStyle = INK2; g.lineWidth = 4.5;
    var gr = g.createRadialGradient(115, 120, 6, 130, 140, 70); gr.addColorStop(0, '#E9D5FF'); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.ellipse(130, 140, 62, 54, 0, 0, 7); g.fill(); g.stroke();
    eyeAt(g, 112, 136, 10); eyeAt(g, 148, 136, 10);
    return trimArt(c);
  }
  function turtleArt(shell, skin) {
    var a = newArt(380, 240), c = a[0], g = a[1];
    blob(g, [[100, 150], [60, 170], [70, 185], [110, 165]], skin);
    blob(g, [[230, 150], [300, 200], [312, 190], [250, 140]], skin);
    blob(g, [[250, 118], [290, 95], [325, 92], [340, 112], [320, 132], [280, 134]], skin);
    eyeAt(g, 318, 106, 8); g.lineWidth = 3; g.beginPath(); g.arc(328, 118, 7, .4, 1.6); g.stroke(); g.lineWidth = 4.5;
    var gr = g.createLinearGradient(0, 50, 0, 160); gr.addColorStop(0, shell.replace('40%)', '55%)')); gr.addColorStop(1, shell);
    g.fillStyle = gr; g.beginPath(); g.moveTo(70, 150); g.bezierCurveTo(80, 40, 250, 30, 270, 150); g.quadraticCurveTo(170, 168, 70, 150); g.fill(); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(31,59,43,.55)';
    [[130, 100], [175, 85], [220, 100], [150, 135], [200, 135]].forEach(function (h) { g.beginPath(); for (var k = 0; k < 6; k++) { var an = k / 6 * 6.28; g.lineTo(h[0] + Math.cos(an) * 20, h[1] + Math.sin(an) * 17); } g.closePath(); g.stroke(); });
    g.strokeStyle = INK2; g.lineWidth = 4.5;
    return trimArt(c);
  }
  function mantaArt(col) {
    var a = newArt(380, 260), c = a[0], g = a[1];
    g.lineWidth = 4; g.beginPath(); g.moveTo(120, 130); g.quadraticCurveTo(60, 140, 8, 122); g.stroke(); g.lineWidth = 4.5;
    var gr = g.createLinearGradient(0, 20, 0, 240); gr.addColorStop(0, col); gr.addColorStop(.5, col.replace('35%)', '50%)')); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.moveTo(320, 120); g.quadraticCurveTo(270, 60, 210, 18); g.quadraticCurveTo(190, 90, 110, 130);
    g.quadraticCurveTo(190, 170, 210, 242); g.quadraticCurveTo(270, 180, 320, 140); g.closePath(); g.fill(); g.stroke();
    blob(g, [[318, 112], [350, 100], [340, 120]], col); blob(g, [[318, 148], [350, 160], [340, 140]], col);
    g.fillStyle = 'rgba(255,255,255,.45)'; for (var k = 0; k < 10; k++) { g.beginPath(); g.arc(rnd(170, 290), rnd(90, 170), rnd(3, 6), 0, 7); g.fill(); }
    eyeAt(g, 300, 108, 8); eyeAt(g, 300, 152, 8);
    return trimArt(c);
  }
  function nautilusArt() {
    var a = newArt(340, 260), c = a[0], g = a[1];
    g.lineWidth = 5; g.strokeStyle = '#E8A87C'; for (var k = 0; k < 7; k++) { g.beginPath(); g.moveTo(200, 120 + k * 6); g.quadraticCurveTo(250, 118 + k * 8, 300 + (k % 3) * 10, 128 + k * 8); g.stroke(); }
    g.strokeStyle = INK2; g.lineWidth = 4.5;
    blob(g, [[190, 100], [240, 96], [252, 130], [230, 160], [190, 160]], '#F0B48A');
    eyeAt(g, 228, 120, 9);
    g.fillStyle = '#FBF1E1'; g.beginPath(); g.arc(130, 130, 95, 0, 7); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.arc(130, 130, 95, 0, 7); g.clip();
    g.strokeStyle = '#C0703B'; g.lineWidth = 12; for (var s = 0; s < 7; s++) { var an = -2.4 + s * .45; g.beginPath(); g.moveTo(130 + Math.cos(an) * 40, 130 + Math.sin(an) * 40); g.quadraticCurveTo(130 + Math.cos(an + .3) * 80, 130 + Math.sin(an + .3) * 80, 130 + Math.cos(an + .15) * 100, 130 + Math.sin(an + .15) * 100); g.stroke(); }
    g.restore(); g.strokeStyle = INK2; g.lineWidth = 4;
    g.beginPath(); for (var t = 0; t < 40; t++) { var an2 = t * .32, rr = 6 + t * 1.6; g.lineTo(130 + Math.cos(an2) * rr * .55, 130 + Math.sin(an2) * rr * .55); } g.stroke();
    return trimArt(c);
  }

  /* ---------- 8 more special creatures ---------- */
  function slugArt(c1, c2) {                         /* sea slug (nudibranch): frilly mantle, horns, gill plume */
    var a = newArt(340, 200), c = a[0], g = a[1], i;
    g.fillStyle = c2; for (var k = 0; k < 5; k++) { var an = -2.5 + k * .38; g.beginPath(); g.ellipse(96 + Math.cos(an) * 20, 92 + Math.sin(an) * 20, 6, 15, an + 1.57, 0, 7); g.fill(); g.stroke(); }
    [[252, 84], [274, 86]].forEach(function (h) { g.fillStyle = c2; g.beginPath(); g.moveTo(h[0] - 6, h[1] + 20); g.quadraticCurveTo(h[0] - 7, h[1] - 10, h[0] + 2, h[1] - 24); g.quadraticCurveTo(h[0] + 9, h[1] - 8, h[0] + 6, h[1] + 20); g.closePath(); g.fill(); g.stroke(); });
    var pts = [];
    for (i = 0; i <= 24; i++) { var u = i / 24; pts.push([60 + u * 245, 104 - Math.sin(u * Math.PI) * 30 - (i % 2 ? 7 : 0)]); }
    for (i = 24; i >= 0; i--) { var u2 = i / 24; pts.push([60 + u2 * 245, 128 + Math.sin(u2 * Math.PI) * 16 + (i % 2 ? 5 : 0)]); }
    var gr = g.createLinearGradient(0, 70, 0, 150); gr.addColorStop(0, c1); gr.addColorStop(.6, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.beginPath(); smoothPath(g, pts, true); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.85)'; for (var d = 0; d < 12; d++) { g.beginPath(); g.arc(rnd(100, 260), rnd(92, 122), rnd(3, 6), 0, 7); g.fill(); }
    eyeAt(g, 268, 110, 8);
    g.lineWidth = 3; g.beginPath(); g.arc(288, 120, 7, .3, 1.8); g.stroke(); g.lineWidth = 4.5;
    return trimArt(c);
  }
  function cucumberArt(col, bump) {                  /* sea cucumber: a lumpy sausage on tiny tube feet */
    var a = newArt(360, 190), c = a[0], g = a[1], k;
    g.lineWidth = 5; g.strokeStyle = bump; for (k = 0; k < 11; k++) { g.beginPath(); g.moveTo(80 + k * 20, 126); g.lineTo(77 + k * 20, 146); g.stroke(); }
    g.strokeStyle = INK2; g.lineWidth = 4.5;
    g.fillStyle = bump; for (k = 0; k < 6; k++) { var an = -1.1 + k * .44; g.beginPath(); g.ellipse(300 + Math.cos(an) * 20, 104 + Math.sin(an) * 20, 10, 5, an, 0, 7); g.fill(); g.stroke(); }
    var pts = [];
    for (k = 0; k <= 20; k++) { var u = k / 20; pts.push([60 + u * 240, 104 - Math.sin(u * Math.PI) * 34 * (k % 2 ? .9 : 1.05)]); }
    for (k = 20; k >= 0; k--) { var u2 = k / 20; pts.push([60 + u2 * 240, 104 + Math.sin(u2 * Math.PI) * 26]); }
    var gr = g.createLinearGradient(0, 70, 0, 135); gr.addColorStop(0, col); gr.addColorStop(1, bump);
    g.fillStyle = gr; g.beginPath(); smoothPath(g, pts, true); g.fill(); g.stroke();
    g.fillStyle = bump; g.lineWidth = 2.5; for (k = 0; k < 14; k++) { g.beginPath(); g.arc(rnd(85, 280), rnd(82, 112), rnd(3, 5.5), 0, 7); g.fill(); g.stroke(); }
    g.lineWidth = 4.5;
    eyeAt(g, 268, 96, 8);
    return trimArt(c);
  }
  function hermitArt(shellC, body) {                 /* hermit crab peeking out of a spiral shell */
    var a = newArt(330, 240), c = a[0], g = a[1], k;
    g.lineWidth = 9; g.strokeStyle = body; for (k = 0; k < 3; k++) { g.beginPath(); g.moveTo(200 + k * 12, 150); g.quadraticCurveTo(232 + k * 14, 168, 226 + k * 20, 204); g.stroke(); }
    g.strokeStyle = INK2; g.lineWidth = 4.5;
    var gr = g.createRadialGradient(125, 100, 10, 140, 130, 125); gr.addColorStop(0, '#FFF4E0'); gr.addColorStop(.35, shellC); gr.addColorStop(1, shellC);
    g.fillStyle = gr; g.beginPath(); g.moveTo(230, 168); g.bezierCurveTo(242, 88, 190, 38, 128, 48); g.bezierCurveTo(58, 58, 28, 120, 40, 150); g.quadraticCurveTo(52, 182, 110, 184); g.quadraticCurveTo(180, 188, 230, 168); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(31,59,43,.5)';
    g.beginPath(); for (var t = 0; t < 34; t++) { var an = t * .32, rr = 4 + t * 1.9; g.lineTo(118 + Math.cos(an) * rr, 116 + Math.sin(an) * rr * .85); } g.stroke();
    g.strokeStyle = INK2; g.lineWidth = 4;
    g.beginPath(); g.moveTo(232, 124); g.lineTo(240, 84); g.moveTo(248, 126); g.lineTo(266, 90); g.stroke(); g.lineWidth = 4.5;
    blob(g, [[218, 132], [262, 120], [294, 130], [274, 142], [296, 156], [258, 162], [220, 154]], body);
    eyeAt(g, 240, 80, 9); eyeAt(g, 267, 86, 9);
    return trimArt(c);
  }
  function horseshoeArt(col, lite) {                 /* horseshoe crab: domed shell, back plate and a spike tail */
    var a = newArt(390, 220), c = a[0], g = a[1];
    g.fillStyle = col; g.beginPath(); g.moveTo(132, 118); g.lineTo(12, 130); g.lineTo(132, 136); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 4; for (var k = 0; k < 5; k++) { g.beginPath(); g.moveTo(200 + k * 24, 152); g.lineTo(194 + k * 24, 170); g.stroke(); } g.lineWidth = 4.5;
    blob(g, [[122, 102], [180, 92], [192, 150], [122, 148], [112, 126]], col);
    var gr = g.createLinearGradient(0, 40, 0, 160); gr.addColorStop(0, lite); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.moveTo(170, 152); g.bezierCurveTo(180, 40, 340, 36, 360, 150); g.quadraticCurveTo(265, 166, 170, 152); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(31,59,43,.45)'; g.beginPath(); g.moveTo(190, 120); g.quadraticCurveTo(265, 70, 345, 118); g.stroke(); g.strokeStyle = INK2; g.lineWidth = 4.5;
    eyeAt(g, 300, 100, 8);
    return trimArt(c);
  }
  function scallopArt(c1, c2) {                      /* scallop: a ribbed fan shell with a smiling face */
    var a = newArt(280, 250), c = a[0], g = a[1], k, cx = 140, cy = 200;
    blob(g, [[cx - 40, cy - 6], [cx - 70, cy - 4], [cx - 66, cy + 22], [cx - 30, cy + 20]], c2);
    blob(g, [[cx + 40, cy - 6], [cx + 70, cy - 4], [cx + 66, cy + 22], [cx + 30, cy + 20]], c2);
    var gr = g.createRadialGradient(cx, cy - 120, 10, cx, cy - 40, 160); gr.addColorStop(0, '#FFF6EA'); gr.addColorStop(.4, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.beginPath(); g.moveTo(cx - 26, cy + 14);
    for (k = 0; k <= 9; k++) { var an = Math.PI * (1.08 + k * .093), an2 = an + Math.PI * .0465; g.quadraticCurveTo(cx + Math.cos(an2) * 128, cy + Math.sin(an2) * 128, cx + Math.cos(an) * 112, cy + Math.sin(an) * 112); }
    g.lineTo(cx + 26, cy + 14); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(31,59,43,.4)';
    for (k = 1; k < 9; k++) { var an3 = Math.PI * (1.08 + k * .093); g.beginPath(); g.moveTo(cx, cy + 6); g.lineTo(cx + Math.cos(an3) * 108, cy + Math.sin(an3) * 108); g.stroke(); }
    g.strokeStyle = INK2; g.lineWidth = 4.5;
    eyeAt(g, cx - 20, cy - 70, 10); eyeAt(g, cx + 20, cy - 70, 10);
    g.lineWidth = 3; g.beginPath(); g.arc(cx, cy - 56, 10, .3, 2.8); g.stroke(); g.lineWidth = 4.5;
    return trimArt(c);
  }
  function otterArt() {                              /* sea otter floating on its back, holding a shell */
    var a = newArt(390, 220), c = a[0], g = a[1], br = '#7A5236', lt = '#B98B62';
    blob(g, [[72, 122], [20, 112], [14, 128], [72, 136]], br);
    blob(g, [[96, 112], [82, 72], [100, 66], [114, 110]], br);
    blob(g, [[122, 110], [114, 70], [132, 66], [138, 108]], br);
    var gr = g.createLinearGradient(0, 92, 0, 162); gr.addColorStop(0, lt); gr.addColorStop(1, br);
    g.fillStyle = gr; g.beginPath(); g.ellipse(192, 130, 112, 34, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = br; g.beginPath(); g.arc(282, 78, 11, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(334, 82, 11, 0, 7); g.fill(); g.stroke();
    var hg = g.createRadialGradient(305, 100, 8, 308, 112, 50); hg.addColorStop(0, '#F3E3CC'); hg.addColorStop(1, '#D2B48E');
    g.fillStyle = hg; g.beginPath(); g.ellipse(308, 110, 46, 40, 0, 0, 7); g.fill(); g.stroke();
    eyeAt(g, 292, 100, 7); eyeAt(g, 324, 100, 7);
    g.fillStyle = INK2; g.beginPath(); g.ellipse(308, 116, 7, 5, 0, 0, 7); g.fill();
    g.lineWidth = 2; g.beginPath(); g.moveTo(296, 122); g.lineTo(272, 118); g.moveTo(296, 126); g.lineTo(272, 130); g.moveTo(320, 122); g.lineTo(344, 118); g.moveTo(320, 126); g.lineTo(344, 130); g.stroke();
    g.lineWidth = 2.5; g.beginPath(); g.arc(308, 124, 6, .4, 2.7); g.stroke(); g.lineWidth = 4.5;
    g.fillStyle = '#F7C8A0'; g.beginPath(); g.moveTo(222, 112); g.quadraticCurveTo(238, 84, 256, 112); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = br; g.beginPath(); g.ellipse(226, 114, 11, 8, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(254, 114, 11, 8, 0, 0, 7); g.fill(); g.stroke();
    return trimArt(c);
  }
  function stingrayArt(col, pc, electric) {          /* stingray (long whip tail) or electric ray (round, short tail) */
    var a = newArt(390, 250), c = a[0], g = a[1];
    if (electric) {
      blob(g, [[130, 116], [60, 112], [40, 104], [30, 125], [40, 146], [60, 138], [130, 134]], col);
      blob(g, [[62, 112], [74, 96], [84, 112]], col);
    } else {
      g.lineWidth = 9; g.beginPath(); g.moveTo(130, 125); g.quadraticCurveTo(70, 118, 8, 136); g.stroke();
      g.lineWidth = 5; g.strokeStyle = col; g.stroke(); g.strokeStyle = INK2; g.lineWidth = 4.5;
      g.fillStyle = '#F4EBD0'; g.beginPath(); g.moveTo(84, 120); g.lineTo(58, 112); g.lineTo(82, 126); g.closePath(); g.fill(); g.stroke();
    }
    var gr = g.createRadialGradient(250, 110, 10, 225, 125, 115); gr.addColorStop(0, pc === '#fff' ? '#F2E6D4' : col); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath();
    if (electric) g.ellipse(225, 125, 98, 92, 0, 0, 7);
    else { g.moveTo(120, 125); g.bezierCurveTo(140, 40, 300, 22, 335, 125); g.bezierCurveTo(300, 228, 140, 210, 120, 125); }
    g.fill(); g.stroke();
    g.save(); g.beginPath(); if (electric) g.ellipse(225, 125, 98, 92, 0, 0, 7); else { g.moveTo(120, 125); g.bezierCurveTo(140, 40, 300, 22, 335, 125); g.bezierCurveTo(300, 228, 140, 210, 120, 125); } g.clip();
    if (electric) { g.fillStyle = 'rgba(255,240,170,.55)'; g.beginPath(); g.ellipse(250, 88, 30, 18, .3, 0, 7); g.fill(); g.beginPath(); g.ellipse(250, 162, 30, 18, -.3, 0, 7); g.fill(); }
    g.fillStyle = pc; for (var k = 0; k < 22; k++) { g.beginPath(); g.arc(rnd(150, 310), rnd(60, 190), rnd(3, 7), 0, 7); g.fill(); }
    g.restore();
    eyeAt(g, 292, 106, 8); eyeAt(g, 292, 144, 8);
    g.lineWidth = 3; g.beginPath(); g.arc(310, 125, 8, -1, 1); g.stroke(); g.lineWidth = 4.5;
    return trimArt(c);
  }

  /* ---------- 99 more sea creatures: penguins, seals, anemones, worms, stars, shells, jellies and more ---------- */
  function inkStroke(g, col, w, path) {             /* a thick coloured line with an ink outline */
    g.lineWidth = w + 5; g.strokeStyle = INK2; path(); g.stroke();
    g.lineWidth = w; g.strokeStyle = col; g.stroke();
    g.lineWidth = 4.5; g.strokeStyle = INK2;
  }
  function smileAt(g, x, y, r) { g.lineWidth = 3; g.beginPath(); g.arc(x, y, r || 9, .3, 2.8); g.stroke(); g.lineWidth = 4.5; }
  function penguinArt(back, belly, beak, patch, crest) {   /* a penguin swimming, beak to the right */
    var a = newArt(390, 220), c = a[0], g = a[1], k;
    blob(g, [[84, 120], [40, 104], [50, 124], [38, 142], [84, 134]], '#F2A65A');
    var body = [[66, 126], [104, 92], [180, 70], [262, 72], [314, 92], [334, 116], [316, 140], [254, 158], [164, 160], [96, 148]];
    g.save(); g.beginPath(); smoothPath(g, body, true); g.fillStyle = back; g.fill(); g.clip();
    g.fillStyle = belly; g.beginPath(); g.ellipse(196, 170, 150, 48, -.05, 0, 7); g.fill();
    if (patch) { g.fillStyle = patch; g.beginPath(); g.ellipse(286, 108, 20, 12, .4, 0, 7); g.fill(); }
    g.restore(); g.beginPath(); smoothPath(g, body, true); g.stroke();
    if (crest) { for (k = 0; k < 4; k++) inkStroke(g, crest, 4, function () { g.beginPath(); g.moveTo(300, 90); g.quadraticCurveTo(280 - k * 6, 72 - k * 3, 254 - k * 10, 66 + k * 6); }); }
    g.fillStyle = beak; g.beginPath(); g.moveTo(328, 104); g.quadraticCurveTo(358, 108, 378, 118); g.quadraticCurveTo(356, 128, 326, 128); g.closePath(); g.fill(); g.stroke();
    blob(g, [[226, 112], [176, 138], [128, 158], [150, 166], [204, 148], [242, 124]], back);
    eyeAt(g, 306, 102, 8);
    return trimArt(c);
  }
  function pinnipedArt(col, belly, o) {             /* seals, sea lions and walruses swimming, nose to the right */
    o = o || {}; var a = newArt(410, 240), c = a[0], g = a[1], k;
    blob(g, [[86, 120], [26, 96], [40, 122], [24, 150], [86, 136]], col);
    var body = [[70, 128], [118, 96], [200, 80], [276, 84], [322, 92], [356, 104], [376, 124], [358, 142], [304, 152], [222, 158], [128, 152]];
    var gr = g.createLinearGradient(0, 80, 0, 158); gr.addColorStop(0, col); gr.addColorStop(.55, col); gr.addColorStop(1, belly);
    g.fillStyle = gr; g.beginPath(); smoothPath(g, body, true); g.fill();
    if (o.spots) { g.save(); g.beginPath(); smoothPath(g, body, true); g.clip(); g.fillStyle = o.spots; for (k = 0; k < 26; k++) { g.beginPath(); g.ellipse(rnd(110, 330), rnd(86, 148), rnd(3, 7), rnd(2, 5), rnd(0, 3), 0, 7); g.fill(); } g.restore(); }
    g.beginPath(); smoothPath(g, body, true); g.stroke();
    if (o.fluffy) { g.lineWidth = 2.5; g.strokeStyle = 'rgba(31,59,43,.22)'; for (k = 0; k < 16; k++) { g.beginPath(); g.arc(rnd(120, 320), rnd(94, 146), 6, 3.5, 5.8); g.stroke(); } g.strokeStyle = INK2; g.lineWidth = 4.5; }
    blob(g, [[262, 140], [244, 184], [266, 190], [290, 148]], col);
    if (o.nose) blob(g, [[350, 108], [388, 112], [396, 140], [370, 148], [356, 132]], col);
    if (o.ear) { g.lineWidth = 3.5; g.beginPath(); g.moveTo(316, 96); g.quadraticCurveTo(306, 84, 298, 96); g.stroke(); g.lineWidth = 4.5; }
    eyeAt(g, 334, 106, o.fluffy ? 11 : 8);
    g.fillStyle = INK2; g.beginPath(); g.ellipse(o.nose ? 388 : 370, o.nose ? 130 : 118, 5, 4, 0, 0, 7); g.fill();
    g.lineWidth = 2; g.beginPath(); for (k = 0; k < 3; k++) { g.moveTo(362, 126 + k * 4); g.lineTo(394, 120 + k * 8); } g.stroke(); g.lineWidth = 4.5;
    if (o.tusk) [352, 366].forEach(function (tx) { inkStroke(g, '#F4EBD0', 6, function () { g.beginPath(); g.moveTo(tx, 136); g.quadraticCurveTo(tx + 2, 164, tx - 4, 192); }); });
    smileAt(g, 356, 128, 7);
    return trimArt(c);
  }
  function anemoneArt(col, tip, n) {                /* sea anemone: a soft column with a crown of waving tentacles */
    var a = newArt(280, 280), c = a[0], g = a[1], k; n = n || 18;
    for (k = 0; k < n; k++) {
      var u = k / (n - 1), bx = 84 + u * 112, ang = -Math.PI / 2 + (u - .5) * 2.5, len = 72 + Math.sin(k * 1.7) * 14;
      var ex = bx + Math.cos(ang) * len, ey = 134 + Math.sin(ang) * len, mx = bx + Math.cos(ang + .45) * len * .55, my = 134 + Math.sin(ang + .45) * len * .55;
      inkStroke(g, col, 10, function () { g.beginPath(); g.moveTo(bx, 138); g.quadraticCurveTo(mx, my, ex, ey); });
      g.fillStyle = tip; g.lineWidth = 3; g.beginPath(); g.arc(ex, ey, 7, 0, 7); g.fill(); g.stroke(); g.lineWidth = 4.5;
    }
    var gr = g.createLinearGradient(0, 130, 0, 250); gr.addColorStop(0, col); gr.addColorStop(1, tip);
    g.fillStyle = gr; g.beginPath(); g.moveTo(78, 136); g.quadraticCurveTo(98, 200, 84, 246); g.quadraticCurveTo(140, 262, 196, 246); g.quadraticCurveTo(182, 200, 202, 136); g.quadraticCurveTo(140, 152, 78, 136); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = tip; g.beginPath(); g.ellipse(140, 138, 62, 14, 0, 0, 7); g.fill(); g.stroke();
    eyeAt(g, 122, 186, 10); eyeAt(g, 158, 186, 10); smileAt(g, 140, 202, 10);
    return trimArt(c);
  }
  function spongeArt(col, dark) {                   /* barrel sponge: a tall vase with a wide mouth and little pores */
    var a = newArt(240, 280), c = a[0], g = a[1], k;
    var gr = g.createLinearGradient(40, 0, 200, 0); gr.addColorStop(0, dark); gr.addColorStop(.45, col); gr.addColorStop(1, dark);
    g.fillStyle = gr; g.beginPath(); g.moveTo(46, 48); g.quadraticCurveTo(72, 160, 76, 252); g.quadraticCurveTo(120, 268, 164, 252); g.quadraticCurveTo(168, 160, 194, 48); g.closePath(); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.moveTo(46, 48); g.quadraticCurveTo(72, 160, 76, 252); g.quadraticCurveTo(120, 268, 164, 252); g.quadraticCurveTo(168, 160, 194, 48); g.closePath(); g.clip();
    g.lineWidth = 3; g.strokeStyle = 'rgba(31,59,43,.3)'; for (k = 0; k < 5; k++) { g.beginPath(); g.moveTo(30, 88 + k * 36); g.quadraticCurveTo(120, 100 + k * 36, 210, 88 + k * 36); g.stroke(); }
    g.fillStyle = 'rgba(31,59,43,.32)'; for (k = 0; k < 30; k++) { g.beginPath(); g.arc(rnd(70, 170), rnd(76, 246), rnd(2.5, 5), 0, 7); g.fill(); }
    g.restore(); g.strokeStyle = INK2; g.lineWidth = 4.5;
    g.fillStyle = dark; g.beginPath(); g.ellipse(120, 48, 74, 18, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(31,59,43,.6)'; g.beginPath(); g.ellipse(120, 50, 58, 11, 0, 0, 7); g.fill();
    eyeAt(g, 102, 142, 10); eyeAt(g, 138, 142, 10); smileAt(g, 120, 158, 10);
    return trimArt(c);
  }
  function tubeWormArt(tube, plume, type) {         /* tube worms: 'tree' (two spiral cones), 'duster' (feather fan), 'giant' (red plume) */
    var a = newArt(260, 320), c = a[0], g = a[1], k, s, topY = type === 'giant' ? 118 : 190;
    if (type === 'tree') {
      [[96, 192], [164, 192]].forEach(function (b) { for (k = 0; k < 6; k++) { var w = 40 - k * 6, y = b[1] - k * 22; g.fillStyle = plume; g.beginPath(); g.moveTo(b[0] - w, y); g.quadraticCurveTo(b[0], y - 36, b[0] + w, y); g.quadraticCurveTo(b[0], y - 8, b[0] - w, y); g.closePath(); g.fill(); g.stroke(); } });
    } else if (type === 'duster') {
      for (k = 0; k < 13; k++) {
        var an = -Math.PI + .15 + k * (Math.PI - .3) / 12, ca = Math.cos(an), sa = Math.sin(an);
        g.lineWidth = 3; g.strokeStyle = INK2; g.beginPath(); g.moveTo(130, 192); g.lineTo(130 + ca * 112, 192 + sa * 112); g.stroke();
        g.strokeStyle = plume; g.lineWidth = 4;
        for (s = 2; s < 9; s++) { var px = 130 + ca * s * 13, py = 192 + sa * s * 13; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(an + 1.1) * 10, py + Math.sin(an + 1.1) * 10); g.moveTo(px, py); g.lineTo(px + Math.cos(an - 1.1) * 10, py + Math.sin(an - 1.1) * 10); g.stroke(); }
      }
      g.strokeStyle = INK2; g.lineWidth = 4.5;
    } else {
      blob(g, [[102, 126], [86, 62], [108, 22], [130, 52], [152, 18], [174, 62], [158, 126]], plume);
      g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.55)'; for (k = 0; k < 4; k++) { g.beginPath(); g.moveTo(104 + k * 16, 118); g.quadraticCurveTo(110 + k * 14, 70, 116 + k * 12, 42); g.stroke(); } g.strokeStyle = INK2; g.lineWidth = 4.5;
    }
    var gr = g.createLinearGradient(106, 0, 154, 0); gr.addColorStop(0, tube); gr.addColorStop(.5, '#fff'); gr.addColorStop(1, tube);
    g.fillStyle = gr; g.beginPath(); g.moveTo(106, 312); g.lineTo(110, topY); g.lineTo(150, topY); g.lineTo(154, 312); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 2.5; g.strokeStyle = 'rgba(31,59,43,.35)'; for (k = topY + 24; k < 306; k += 22) { g.beginPath(); g.moveTo(108, k); g.lineTo(152, k + 3); g.stroke(); } g.strokeStyle = INK2; g.lineWidth = 4.5;
    eyeAt(g, 121, topY + 34, 7); eyeAt(g, 140, topY + 34, 7); smileAt(g, 130, topY + 46, 7);
    return trimArt(c);
  }
  function brittleArt(col, basket) {                /* brittle star (thin wriggly arms) or basket star (branching arms) */
    var a = newArt(300, 300), c = a[0], g = a[1], k;
    for (k = 0; k < 5; k++) {
      var an = -Math.PI / 2 + k * Math.PI * 2 / 5, pts = [], j;
      for (j = 0; j <= 8; j++) { var r = 30 + j * 14, wob = Math.sin(j * .9 + k * 1.3) * .32 * (j / 8); pts.push([150 + Math.cos(an + wob) * r, 152 + Math.sin(an + wob) * r]); }
      inkStroke(g, col, 9, function () { g.beginPath(); smoothPath(g, pts); });
      if (basket) [4, 6, 8].forEach(function (jj) { var p = pts[jj], bd = an + (jj % 4 ? .9 : -.9);
        inkStroke(g, col, 5, function () { g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + Math.cos(bd) * 14, p[1] + Math.sin(bd) * 14, p[0] + Math.cos(bd + .8) * 20, p[1] + Math.sin(bd + .8) * 20); }); });
      g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.6)'; g.setLineDash([4, 8]); g.beginPath(); smoothPath(g, pts); g.stroke(); g.setLineDash([]); g.strokeStyle = INK2; g.lineWidth = 4.5;
    }
    var gr = g.createRadialGradient(140, 140, 6, 150, 152, 42); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, col); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.arc(150, 152, 40, 0, 7); g.fill(); g.stroke();
    eyeAt(g, 136, 148, 8); eyeAt(g, 164, 148, 8); smileAt(g, 150, 160, 8);
    return trimArt(c);
  }
  function featherStarArt(col) {                    /* feather star: a little cup with ten feathery arms */
    var a = newArt(320, 300), c = a[0], g = a[1], k, s;
    for (k = 0; k < 10; k++) {
      var an = -Math.PI + .2 + k * (Math.PI - .4) / 9, curl = k % 2 ? .5 : -.5, P = [], t;
      var ex = 160 + Math.cos(an) * 130, ey = 200 + Math.sin(an) * 130 * .95, cxp = 160 + Math.cos(an + curl) * 80, cyp = 200 + Math.sin(an + curl) * 80;
      for (t = 0; t <= 10; t++) { var tt = t / 10; P.push([(1 - tt) * (1 - tt) * 160 + 2 * tt * (1 - tt) * cxp + tt * tt * ex, (1 - tt) * (1 - tt) * 200 + 2 * tt * (1 - tt) * cyp + tt * tt * ey]); }
      g.strokeStyle = col; g.lineWidth = 3.5;
      for (s = 2; s < 10; s++) { var dx = P[s + 1][0] - P[s - 1][0], dy = P[s + 1][1] - P[s - 1][1], d = Math.sqrt(dx * dx + dy * dy) || 1; g.beginPath(); g.moveTo(P[s][0] - dy / d * 11, P[s][1] + dx / d * 11); g.lineTo(P[s][0] + dy / d * 11, P[s][1] - dx / d * 11); g.stroke(); }
      inkStroke(g, col, 4, function () { g.beginPath(); smoothPath(g, P); });
    }
    g.lineWidth = 4; for (k = 0; k < 6; k++) { g.beginPath(); g.moveTo(140 + k * 8, 214); g.quadraticCurveTo(132 + k * 10, 240, 146 + k * 8, 252); g.stroke(); } g.lineWidth = 4.5;
    blob(g, [[130, 196], [160, 184], [190, 196], [184, 222], [136, 222]], col);
    eyeAt(g, 150, 202, 7); eyeAt(g, 171, 202, 7);
    return trimArt(c);
  }
  function sandDollarArt(col) {                     /* sand dollar: a flat round shell with a five-petal flower */
    var a = newArt(260, 240), c = a[0], g = a[1], k;
    var gr = g.createRadialGradient(118, 100, 10, 130, 120, 110); gr.addColorStop(0, '#FBF3E8'); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.ellipse(130, 120, 104, 96, 0, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(31,59,43,.45)'; g.fillStyle = 'rgba(255,255,255,.55)';
    for (k = 0; k < 5; k++) { var an = -Math.PI / 2 + k * Math.PI * 2 / 5; g.beginPath(); g.ellipse(130 + Math.cos(an) * 30, 112 + Math.sin(an) * 28, 9, 24, an + Math.PI / 2, 0, 7); g.fill(); g.stroke(); }
    g.strokeStyle = INK2; g.lineWidth = 4.5;
    eyeAt(g, 112, 176, 9); eyeAt(g, 148, 176, 9); smileAt(g, 130, 190, 9);
    return trimArt(c);
  }
  function star2Art(col, o) {                       /* more sea stars: many arms, crown-of-thorns spikes, chocolate-chip knobs, a puffy cushion */
    o = o || {}; var a = newArt(300, 300), c = a[0], g = a[1], n = o.arms || 5, R = o.R || 124, r = o.r || 50, pts = [], k, s;
    for (k = 0; k < n * 2; k++) { var an = -Math.PI / 2 + k * Math.PI / n, rr = k % 2 ? r : R; pts.push([150 + Math.cos(an) * rr, 152 + Math.sin(an) * rr]); }
    if (o.spikes) for (k = 0; k < n; k++) { var aa = -Math.PI / 2 + k * Math.PI * 2 / n, ux = Math.cos(aa), uy = Math.sin(aa);
      for (s = 1; s <= 4; s++) { var d = r * .8 + (R - r * .8) * s / 5, w = (r * .55) * (1 - s / 5) + 8, px = 150 + ux * d, py = 152 + uy * d;
        [-1, 1].forEach(function (sd) { g.fillStyle = o.spikes; g.beginPath(); g.moveTo(px - ux * 6, py - uy * 6); g.lineTo(px - uy * sd * (w + 14), py + ux * sd * (w + 14)); g.lineTo(px + ux * 6, py + uy * 6); g.closePath(); g.fill(); g.stroke(); }); } }
    var gr = g.createRadialGradient(150, 140, 8, 150, 152, R); gr.addColorStop(0, o.light || '#FFE3B3'); gr.addColorStop(.4, col); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (k = 1; k <= n * 2; k++) { var pq = pts[k % (n * 2)], pr = pts[(k - 1) % (n * 2)]; g.quadraticCurveTo(pr[0], pr[1], (pr[0] + pq[0]) / 2, (pr[1] + pq[1]) / 2); }
    g.closePath(); g.fill(); g.stroke();
    if (o.chips) { g.fillStyle = o.chips; g.lineWidth = 2.5; for (k = 0; k < n; k++) { var ab = -Math.PI / 2 + k * Math.PI * 2 / n; for (s = 1; s <= 3; s++) { var dd = 30 + s * 22; g.beginPath(); g.arc(150 + Math.cos(ab) * dd, 152 + Math.sin(ab) * dd, 7 - s, 0, 7); g.fill(); g.stroke(); } } g.lineWidth = 4.5; }
    else { g.fillStyle = 'rgba(255,255,255,.6)'; for (k = 0; k < 18; k++) { var a3 = rnd(0, 6.28), r3 = rnd(18, r * 1.1); g.beginPath(); g.arc(150 + Math.cos(a3) * r3, 152 + Math.sin(a3) * r3, 2.5, 0, 7); g.fill(); } }
    eyeAt(g, 135, 144, 9); eyeAt(g, 165, 144, 9); smileAt(g, 150, 158, 9);
    return trimArt(c);
  }
  function clamArt(shell, mantle, o) {              /* clams, oysters and mussels: a wavy-lipped shell, open to show the mantle (or a pearl) */
    o = o || {}; var a = newArt(320, 250), c = a[0], g = a[1], k, wd = o.wide || 1, cx = 160, cy = 128, rx = 130 * wd;
    function seam(dy) { var p = []; for (k = 0; k <= 12; k++) p.push([cx - rx + k * rx / 6, cy + dy + (k % 2 ? 9 : -9) * (k % 12 ? 1 : 0)]); return p; }
    var low = seam(10), up = seam(-10), gr;
    gr = g.createLinearGradient(0, cy, 0, cy + 100); gr.addColorStop(0, shell); gr.addColorStop(1, '#fff');
    g.fillStyle = gr; g.beginPath(); g.moveTo(low[0][0], low[0][1]); low.forEach(function (p) { g.lineTo(p[0], p[1]); }); g.quadraticCurveTo(cx + rx * .7, cy + 96, cx, cy + 100); g.quadraticCurveTo(cx - rx * .7, cy + 96, low[0][0], low[0][1]); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = mantle; g.beginPath(); g.ellipse(cx, cy, rx * .9, 16, 0, 0, 7); g.fill(); g.stroke();
    if (o.spots) { g.fillStyle = o.spots; for (k = 0; k < 9; k++) { g.beginPath(); g.arc(cx - rx * .75 + k * rx * .19, cy + (k % 2 ? 4 : -4), 3.5, 0, 7); g.fill(); } }
    if (o.pearl) { var pg = g.createRadialGradient(cx - 5, cy - 6, 2, cx, cy, 18); pg.addColorStop(0, '#fff'); pg.addColorStop(1, '#D9D4E8'); g.fillStyle = pg; g.beginPath(); g.arc(cx, cy, 16, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); g.lineWidth = 4.5; }
    gr = g.createLinearGradient(0, cy - 100, 0, cy); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, shell); gr.addColorStop(1, shell);
    g.fillStyle = gr; g.beginPath(); g.moveTo(up[0][0], up[0][1]); g.quadraticCurveTo(cx - rx * .75, cy - 104, cx, cy - 108); g.quadraticCurveTo(cx + rx * .75, cy - 104, up[12][0], up[12][1]);
    for (k = 12; k >= 0; k--) g.lineTo(up[k][0], up[k][1] - (o.pearl ? 6 : 0) * 0);
    g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(31,59,43,.32)'; for (k = 1; k < 6; k++) { var xx = cx - rx + k * rx / 3; g.beginPath(); g.moveTo(xx, cy - 16); g.quadraticCurveTo(cx + (xx - cx) * .7, cy - 70, cx + (xx - cx) * .2, cy - 102); g.stroke(); } g.strokeStyle = INK2; g.lineWidth = 4.5;
    eyeAt(g, cx - 24, cy - 52, 10); eyeAt(g, cx + 24, cy - 52, 10); smileAt(g, cx, cy - 36, 9);
    return trimArt(c);
  }
  function snailArt(shell, body, type) {            /* sea snails: 'conch' (knobbly spire), 'cone' (patterned cone), 'cowrie' (glossy egg), 'moon' (round) */
    var a = newArt(370, 250), c = a[0], g = a[1], k;
    blob(g, [[36, 196], [120, 182], [240, 176], [300, 164], [334, 154], [350, 172], [324, 196], [200, 206], [64, 208]], body);
    inkStroke(g, body, 5, function () { g.beginPath(); g.moveTo(304, 164); g.lineTo(296, 116); g.moveTo(326, 160); g.lineTo(338, 118); });
    eyeAt(g, 296, 112, 9); eyeAt(g, 338, 114, 9); smileAt(g, 334, 174, 7);
    var gr = g.createRadialGradient(150, 92, 10, 170, 130, 130); gr.addColorStop(0, '#FFF8EC'); gr.addColorStop(.45, shell); gr.addColorStop(1, shell);
    g.fillStyle = gr; g.beginPath();
    if (type === 'cowrie') g.ellipse(166, 134, 112, 62, 0, 0, 7);
    else if (type === 'cone') { g.moveTo(40, 132); g.lineTo(236, 76); g.quadraticCurveTo(268, 122, 236, 184); g.closePath(); }
    else if (type === 'moon') g.arc(166, 122, 82, 0, 7);
    else { g.moveTo(256, 182); g.quadraticCurveTo(272, 98, 214, 70); g.lineTo(196, 44); g.lineTo(178, 66); g.lineTo(150, 40); g.lineTo(136, 70); g.lineTo(104, 54); g.lineTo(98, 86); g.lineTo(40, 98); g.lineTo(76, 126); g.quadraticCurveTo(86, 182, 160, 190); g.closePath(); }
    g.fill(); g.stroke();
    g.save(); g.clip();
    if (type === 'cone') { g.fillStyle = '#7A4A22'; for (k = 0; k < 40; k++) { var tx = rnd(60, 250), ty = rnd(80, 180); g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + 8, ty + 10); g.lineTo(tx - 8, ty + 10); g.closePath(); g.fill(); } }
    else if (type === 'cowrie') { g.fillStyle = 'rgba(92,60,30,.55)'; for (k = 0; k < 40; k++) { g.beginPath(); g.arc(rnd(60, 270), rnd(76, 190), rnd(3, 7), 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(140, 98, 50, 12, -.1, 0, 7); g.fill(); }
    else if (type === 'moon') { g.lineWidth = 4; g.strokeStyle = 'rgba(92,60,30,.45)'; g.beginPath(); for (k = 0; k < 40; k++) { var an = k * .32, rr = 6 + k * 1.9; g.lineTo(166 + Math.cos(an) * rr, 122 + Math.sin(an) * rr); } g.stroke(); }
    else { g.fillStyle = '#F7B2B7'; g.beginPath(); g.ellipse(236, 150, 34, 42, .3, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(120,70,40,.35)'; for (k = 0; k < 5; k++) { g.beginPath(); g.moveTo(90 + k * 26, 90); g.quadraticCurveTo(110 + k * 26, 140, 100 + k * 26, 186); g.stroke(); } }
    g.restore(); g.strokeStyle = INK2; g.lineWidth = 4.5;
    return trimArt(c);
  }
  function combJellyArt(col) {                      /* comb jelly: a clear oval with shimmering rainbow comb rows */
    var a = newArt(220, 320), c = a[0], g = a[1], k;
    [[92, 230], [128, 230]].forEach(function (p, i) { g.lineWidth = 3; g.strokeStyle = col; g.beginPath(); g.moveTo(p[0], p[1]); for (var y = 0; y < 5; y++) g.quadraticCurveTo(p[0] + (y % 2 ? 14 : -14) * (i ? -1 : 1), p[1] + y * 16 + 8, p[0], p[1] + y * 16 + 16); g.stroke(); });
    g.strokeStyle = INK2; g.lineWidth = 4.5;
    var gr = g.createRadialGradient(96, 110, 8, 110, 140, 100); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, col);
    g.globalAlpha = .8; g.fillStyle = gr; g.beginPath(); g.ellipse(110, 140, 72, 100, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.stroke();
    g.save(); g.beginPath(); g.ellipse(110, 140, 72, 100, 0, 0, 7); g.clip();
    g.lineWidth = 5; g.setLineDash([7, 6]);
    for (k = 0; k < 6; k++) { var off = (k - 2.5) * 22; g.strokeStyle = 'hsl(' + (k * 60) + ',90%,58%)'; g.beginPath(); g.moveTo(110 + off * .3, 42); g.quadraticCurveTo(110 + off * 1.35, 140, 110 + off * .3, 238); g.stroke(); }
    g.setLineDash([]); g.restore(); g.strokeStyle = INK2; g.lineWidth = 4.5;
    eyeAt(g, 94, 128, 9); eyeAt(g, 126, 128, 9); smileAt(g, 110, 142, 8);
    return trimArt(c);
  }
  function sailJellyArt(col, velella) {             /* Portuguese man o' war (balloon float, long tentacles) or by-the-wind sailor (flat disc with a sail) */
    var a = newArt(320, velella ? 230 : 340), c = a[0], g = a[1], k, gr;
    if (velella) {
      g.lineWidth = 3; g.strokeStyle = col; for (k = 0; k < 16; k++) { g.beginPath(); g.moveTo(54 + k * 14, 160); g.lineTo(52 + k * 14, 186 + (k % 3) * 5); g.stroke(); }
      g.strokeStyle = INK2; g.lineWidth = 4.5;
      g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(96, 150); g.quadraticCurveTo(150, 60, 190, 30); g.quadraticCurveTo(196, 100, 222, 150); g.closePath(); g.fill(); g.stroke();
      gr = g.createLinearGradient(0, 130, 0, 176); gr.addColorStop(0, '#9CC9FF'); gr.addColorStop(1, col);
      g.fillStyle = gr; g.beginPath(); g.ellipse(160, 156, 124, 26, 0, 0, 7); g.fill(); g.stroke();
      g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,255,255,.6)'; for (k = 1; k < 4; k++) { g.beginPath(); g.ellipse(160, 156, 124 - k * 28, 26 - k * 6, 0, 0, 7); g.stroke(); } g.strokeStyle = INK2; g.lineWidth = 4.5;
      eyeAt(g, 236, 154, 8); eyeAt(g, 262, 154, 8);
    } else {
      for (k = 0; k < 7; k++) { var x = 90 + k * 22; g.lineWidth = 4; g.strokeStyle = k % 2 ? '#3D5BD9' : col; g.beginPath(); g.moveTo(x, 126); for (var y = 126; y < 330; y += 24) g.quadraticCurveTo(x + (k % 2 ? 10 : -10), y + 12, x + 2, y + 24); g.stroke(); }
      g.strokeStyle = INK2; g.lineWidth = 4.5;
      blob(g, [[86, 70], [100, 26], [122, 52], [142, 18], [166, 50], [190, 22], [210, 56], [230, 34], [240, 76]], '#F28AB8');
      gr = g.createLinearGradient(0, 40, 0, 140); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, col);
      g.fillStyle = gr; g.beginPath(); g.moveTo(44, 120); g.bezierCurveTo(40, 50, 210, 40, 276, 92); g.quadraticCurveTo(296, 116, 268, 132); g.quadraticCurveTo(150, 146, 44, 120); g.closePath(); g.fill(); g.stroke();
      eyeAt(g, 216, 104, 9); eyeAt(g, 246, 106, 9); smileAt(g, 232, 118, 8);
    }
    return trimArt(c);
  }
  function octo2Art(col, o) {                       /* more octopuses: dumbo ears, mimic stripes, webbed arms (vampire squid), a coconut-shell home, a blanket cape */
    o = o || {}; var a = newArt(320, 320), c = a[0], g = a[1], k, cx = 160;
    if (o.blanket) { g.globalAlpha = .8; blob(g, [[104, 140], [36, 220], [60, 304], [160, 262], [258, 304], [284, 220], [216, 140]], o.blanket); g.globalAlpha = 1; }
    if (o.web) blob(g, [[96, 140], [52, 238], [110, 222], [160, 262], [210, 222], [268, 238], [224, 140]], o.web);
    for (k = 0; k < 8; k++) {
      var bx = cx - 60 + k * 17, dir = k < 4 ? -1 : 1, len = (o.ears ? 58 : 96) + (k % 3) * 16;
      var path = function () { g.beginPath(); g.moveTo(bx, 140); g.bezierCurveTo(bx + dir * 20, 140 + len * .5, bx - dir * 30, 140 + len * .8, bx + dir * 25, 140 + len); };
      inkStroke(g, col, 12, path);
      if (o.stripes) { g.setLineDash([9, 11]); g.lineWidth = 12; g.strokeStyle = '#F7F1E3'; path(); g.stroke(); g.setLineDash([]); g.strokeStyle = INK2; g.lineWidth = 4.5; }
    }
    if (o.coconut) { var cg = g.createLinearGradient(0, 170, 0, 270); cg.addColorStop(0, '#A0693F'); cg.addColorStop(1, '#5E3A1F'); g.fillStyle = cg; g.beginPath(); g.ellipse(cx, 176, 104, 92, 0, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = 2; g.strokeStyle = 'rgba(40,24,10,.6)'; for (k = 0; k < 18; k++) { var hx = rnd(76, 244), hy = rnd(190, 250); g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + 6, hy + 4); g.stroke(); } g.strokeStyle = INK2; g.lineWidth = 4.5; }
    if (o.ears) { blob(g, [[104, 92], [58, 54], [62, 104], [98, 120]], col); blob(g, [[216, 92], [262, 54], [258, 104], [222, 120]], col); }
    var gr = g.createRadialGradient(cx - 14, 76, 8, cx, 104, 90); gr.addColorStop(0, '#fff'); gr.addColorStop(.28, col); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx, 104, 72, o.ears ? 62 : 70, 0, 0, 7); g.fill(); g.stroke();
    if (o.spots) { g.fillStyle = o.spots; for (k = 0; k < 14; k++) { g.beginPath(); g.arc(rnd(cx - 50, cx + 50), rnd(60, 128), rnd(3, 6), 0, 7); g.fill(); } }
    eyeAt(g, cx - 24, 118, 12); eyeAt(g, cx + 24, 118, 12); smileAt(g, cx, 136, 9);
    return trimArt(c);
  }
  function crab2Art(col, o) {                       /* more crabs: long-legged spider crab, one-big-claw fiddler, spiky king crab, spotted crabs */
    o = o || {}; var Wd = o.long ? 440 : 340, a = newArt(Wd, o.long ? 320 : 250), c = a[0], g = a[1], k, M = Wd / 2, L2 = o.long ? 2.3 : 1;
    for (k = 0; k < (o.long ? 4 : 3); k++) [-1, 1].forEach(function (sd) { var bx = M + sd * 50;
      inkStroke(g, col, o.long ? 6 : 8, function () { g.beginPath(); g.moveTo(bx, 150 + k * 10); g.quadraticCurveTo(bx + sd * 52 * L2, 136 + k * 12 - (o.long ? 50 : 0), bx + sd * 62 * L2, 190 + k * 12 + (o.long ? 70 : 0)); }); });
    [-1, 1].forEach(function (sd) {
      var big = o.fiddler ? (sd > 0 ? 1.9 : .6) : 1, ax = M + sd * (88 + 14 * (big - 1)), ay = 92 - 14 * (big - 1);
      inkStroke(g, col, 9, function () { g.beginPath(); g.moveTo(M + sd * 60, 125); g.quadraticCurveTo(M + sd * 92, 112, ax, ay + 4); });
      var cl = [[0, 0], [40, -44], [24, -20], [48, -10], [20, 12]].map(function (p) { return [ax + sd * p[0] * big, ay + p[1] * big]; });
      blob(g, cl, o.fiddler && sd > 0 ? (o.claw || '#F7D038') : col);
      g.lineWidth = 4; g.beginPath(); g.moveTo(M + sd * 24, 100); g.lineTo(M + sd * 30, 70); g.stroke(); g.lineWidth = 4.5;
      eyeAt(g, M + sd * 30, 64, 10);
    });
    if (o.spiky) { g.fillStyle = col; for (k = 0; k < 9; k++) { var an = Math.PI * (1.08 + k * .105), px = M + Math.cos(an) * 74, py = 140 + Math.sin(an) * 46; g.beginPath(); g.moveTo(px - 6, py + 4); g.lineTo(px + Math.cos(an) * 14, py + Math.sin(an) * 14); g.lineTo(px + 6, py + 4); g.closePath(); g.fill(); g.stroke(); } }
    var gr = g.createRadialGradient(M - 10, 120, 10, M, 140, 90); gr.addColorStop(0, '#fff'); gr.addColorStop(.2, col); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.ellipse(M, 140, 74, 46, 0, 0, 7); g.fill(); g.stroke();
    if (o.spots) { g.save(); g.beginPath(); g.ellipse(M, 140, 74, 46, 0, 0, 7); g.clip(); g.fillStyle = o.spots; for (k = 0; k < 16; k++) { g.beginPath(); g.arc(rnd(M - 66, M + 66), rnd(100, 178), rnd(3, 7), 0, 7); g.fill(); } g.restore(); }
    smileAt(g, M, 146, 12);
    return trimArt(c);
  }
  function isopodArt(col, lite) {                   /* giant isopod: an armoured, many-legged bug of the deep sea */
    var a = newArt(370, 230), c = a[0], g = a[1], k;
    for (k = 0; k < 7; k++) inkStroke(g, lite, 5, function () { g.beginPath(); g.moveTo(90 + k * 30, 150); g.lineTo(84 + k * 30, 176); g.lineTo(92 + k * 30, 182); });
    blob(g, [[64, 142], [24, 122], [30, 150], [24, 172], [64, 158]], col);
    var gr = g.createLinearGradient(0, 60, 0, 156); gr.addColorStop(0, lite); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.moveTo(52, 154); g.bezierCurveTo(60, 58, 280, 46, 304, 154); g.quadraticCurveTo(180, 164, 52, 154); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(31,59,43,.45)'; for (k = 1; k < 9; k++) { var x = 60 + k * 27; g.beginPath(); g.moveTo(x, 156); g.quadraticCurveTo(x + 8, 110, x + 2, 66 + Math.abs(k - 4.5) * 5); g.stroke(); } g.strokeStyle = INK2; g.lineWidth = 4.5;
    blob(g, [[290, 112], [326, 106], [342, 130], [324, 156], [292, 154]], lite);
    g.lineWidth = 3; g.beginPath(); g.moveTo(334, 118); g.quadraticCurveTo(360, 96, 366, 74); g.moveTo(338, 126); g.quadraticCurveTo(364, 124, 368, 108); g.stroke(); g.lineWidth = 4.5;
    eyeAt(g, 318, 124, 9); smileAt(g, 330, 140, 6);
    return trimArt(c);
  }
  function barnacleArt(col) {                       /* barnacle: a little shell volcano waving feathery legs */
    var a = newArt(260, 270), c = a[0], g = a[1], k, s;
    for (k = 0; k < 6; k++) { var P = [[120, 124], [110 + k * 6, 90 - k * 4], [130 + k * 12, 50 + k * 4], [160 + k * 10, 46 + k * 10]];
      inkStroke(g, '#F2D3A0', 4, function () { g.beginPath(); smoothPath(g, P); });
      g.strokeStyle = '#F2D3A0'; g.lineWidth = 2.5; for (s = 1; s < 4; s++) { g.beginPath(); g.moveTo(P[s][0], P[s][1]); g.lineTo(P[s][0] - 8, P[s][1] - 8); g.stroke(); } g.strokeStyle = INK2; g.lineWidth = 4.5; }
    var gr = g.createLinearGradient(40, 0, 200, 0); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, col); gr.addColorStop(1, '#9C968A');
    g.fillStyle = gr; g.beginPath(); g.moveTo(36, 246); g.lineTo(82, 124); g.lineTo(158, 124); g.lineTo(204, 246); g.quadraticCurveTo(120, 262, 36, 246); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(31,59,43,.35)'; [[96, 128, 74, 248], [120, 126, 120, 254], [144, 128, 166, 248]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); }); g.strokeStyle = INK2; g.lineWidth = 4.5;
    g.fillStyle = '#4A3A30'; g.beginPath(); g.ellipse(120, 124, 40, 10, 0, 0, 7); g.fill(); g.stroke();
    eyeAt(g, 102, 184, 10); eyeAt(g, 138, 184, 10); smileAt(g, 120, 200, 9);
    return trimArt(c);
  }
  function seaSpiderArt(col) {                      /* sea spider: a tiny body on eight very long, knobbly legs */
    var a = newArt(400, 280), c = a[0], g = a[1], k;
    for (k = 0; k < 4; k++) [-1, 1].forEach(function (sd) { var bx = 190 + (k - 1.5) * 14, kx = 190 + sd * (70 + k * 22), ky = 52 + k * 10, fx = 190 + sd * (120 + k * 26), fy = 262;
      inkStroke(g, col, 6, function () { g.beginPath(); g.moveTo(bx, 132); g.lineTo(kx, ky); g.lineTo(fx, fy); });
      g.fillStyle = col; g.lineWidth = 3; g.beginPath(); g.arc(kx, ky, 6, 0, 7); g.fill(); g.stroke(); g.lineWidth = 4.5; });
    blob(g, [[150, 124], [190, 116], [226, 122], [232, 140], [190, 146], [150, 142]], col);
    blob(g, [[226, 124], [262, 126], [266, 138], [228, 140]], col);
    eyeAt(g, 196, 116, 8); eyeAt(g, 214, 118, 7);
    return trimArt(c);
  }
  function seadragonArt(col, leaf) {                /* sea dragon: a seahorse cousin covered in leafy frills */
    var a = newArt(400, 270), c = a[0], g = a[1], k;
    var P = [[24, 210], [44, 182], [84, 166], [134, 156], [186, 146], [232, 128], [262, 106], [286, 96]];
    [1, 2, 3, 4, 5, 6].forEach(function (i) { var p = P[i]; blob(g, [[p[0] - 6, p[1] - 6], [p[0] - 20, p[1] - 44], [p[0] + 2, p[1] - 30], [p[0] + 14, p[1] - 50], [p[0] + 10, p[1] - 8]], leaf); blob(g, [[p[0] - 6, p[1] + 6], [p[0] - 18, p[1] + 40], [p[0] + 4, p[1] + 26], [p[0] + 12, p[1] + 8]], leaf); });
    inkStroke(g, col, 22, function () { g.beginPath(); smoothPath(g, P); });
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.55)'; g.setLineDash([3, 9]); g.beginPath(); smoothPath(g, P); g.stroke(); g.setLineDash([]); g.strokeStyle = INK2; g.lineWidth = 4.5;
    g.fillStyle = col; g.beginPath(); g.moveTo(296, 90); g.lineTo(384, 102); g.lineTo(384, 114); g.lineTo(296, 112); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = col; g.beginPath(); g.ellipse(296, 100, 28, 22, -.2, 0, 7); g.fill(); g.stroke();
    blob(g, [[284, 82], [276, 50], [296, 76]], leaf);
    eyeAt(g, 300, 96, 9);
    return trimArt(c);
  }
  function lizardArt(col, belly, croc) {            /* marine iguana (spiky crest, blunt nose) or saltwater crocodile (long toothy snout) */
    var a = newArt(430, 230), c = a[0], g = a[1], k, nose = croc ? 414 : 372;
    blob(g, [[150, 136], [126, 176], [150, 182], [170, 140]], col); blob(g, [[268, 138], [292, 176], [312, 170], [286, 136]], col);
    if (!croc) { g.fillStyle = belly; for (k = 0; k < 12; k++) { var sx = 120 + k * 16; g.beginPath(); g.moveTo(sx - 6, 102 - Math.sin(k / 11 * 3) * 4); g.lineTo(sx, 74 - Math.sin(k / 11 * 3) * 10); g.lineTo(sx + 6, 102 - Math.sin(k / 11 * 3) * 4); g.closePath(); g.fill(); g.stroke(); } }
    var pts = [[10, 120], [70, 112], [130, 104], [190, 98], [250, 98], [300, 102], [338, 106], [nose, 116], [nose - 2, 130], [338, 134], [290, 140], [210, 142], [140, 136], [70, 128], [14, 124]];
    var gr = g.createLinearGradient(0, 96, 0, 144); gr.addColorStop(0, col); gr.addColorStop(.6, col); gr.addColorStop(1, belly);
    g.fillStyle = gr; g.beginPath(); smoothPath(g, pts, true); g.fill(); g.stroke();
    if (croc) { g.fillStyle = 'rgba(31,59,43,.35)'; for (k = 0; k < 14; k++) { g.beginPath(); g.arc(60 + k * 18, 108 - Math.sin(k / 13 * 3) * 6, 4, 0, 7); g.fill(); }
      g.fillStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(344, 128); for (k = 0; k < 7; k++) { g.lineTo(348 + k * 9, 136); g.lineTo(352 + k * 9, 128); } g.stroke(); g.fill(); g.lineWidth = 4.5; }
    else { g.fillStyle = 'rgba(255,255,255,.35)'; for (k = 0; k < 12; k++) { g.beginPath(); g.arc(rnd(300, 360), rnd(104, 128), 3, 0, 7); g.fill(); } }
    eyeAt(g, croc ? 324 : 334, 100, 8);
    g.fillStyle = INK2; g.beginPath(); g.arc(nose - 10, 112, 3, 0, 7); g.fill();
    return trimArt(c);
  }
  function cetaceanArt(col, belly, o) {            /* dolphins, porpoises, whales and the manatee: smooth bodies, flat tails, snout to the right */
    o = o || {}; var a = newArt(430, 250), c = a[0], g = a[1], k;
    if (o.paddle) blob(g, [[92, 126], [40, 96], [18, 126], [40, 158], [92, 136]], col);           /* manatee: a round paddle tail */
    else {                                                                                          /* a flat fluke tail, seen edge-on */
      blob(g, [[94, 124], [58, 104], [30, 84], [44, 116], [40, 132], [30, 166], [58, 146], [94, 134]], col);
    }
    var head = o.round ? [[330, 92], [370, 98], [392, 124], [370, 146]] : [[324, 94], [356, 104], [372, 116]];
    var body = [[80, 129], [140, 104], [220, 86], [290, 84]].concat(head, [[330, 154], [250, 162], [160, 156], [104, 140]]);
    if (o.paddle) body = [[80, 130], [130, 96], [220, 78], [300, 84], [350, 102], [376, 128], [356, 156], [290, 166], [190, 166], [120, 152]];
    var gr = g.createLinearGradient(0, 84, 0, 162); gr.addColorStop(0, col); gr.addColorStop(.5, col); gr.addColorStop(.62, belly); gr.addColorStop(1, belly);
    g.fillStyle = gr; g.beginPath(); smoothPath(g, body, true); g.fill();
    g.save(); g.beginPath(); smoothPath(g, body, true); g.clip();
    if (o.spots) { g.fillStyle = o.spots; for (k = 0; k < 24; k++) { g.beginPath(); g.ellipse(rnd(120, 340), rnd(88, 140), rnd(3, 8), rnd(2, 5), rnd(0, 3), 0, 7); g.fill(); } }
    if (o.grooves) { g.lineWidth = 2; g.strokeStyle = 'rgba(31,59,43,.35)'; for (k = 0; k < 6; k++) { g.beginPath(); g.moveTo(250, 142 + k * 4); g.lineTo(350, 128 + k * 4); g.stroke(); } }
    if (o.wrinkles) { g.lineWidth = 2.5; g.strokeStyle = 'rgba(31,59,43,.25)'; for (k = 0; k < 7; k++) { g.beginPath(); g.arc(140 + k * 30, 126, 34, -.5, .5); g.stroke(); } }
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(230, 98, 80, 8, -.05, 0, 7); g.fill();
    g.restore(); g.strokeStyle = INK2; g.lineWidth = 4.5; g.beginPath(); smoothPath(g, body, true); g.stroke();
    if (o.beak) blob(g, [[360, 112], [384, 116], [412, 122], [400, 132], [372, 136], [358, 128]], col);   /* dolphin beak */
    if (o.dorsal === 'tall') blob(g, [[196, 92], [222, 40], [234, 36], [232, 56], [250, 88]], col);
    else if (o.dorsal === 'tri') blob(g, [[200, 90], [232, 54], [244, 88]], col);
    else if (o.dorsal === 'low') blob(g, [[170, 96], [200, 80], [214, 92]], col);
    else if (o.dorsal === 'hump') { blob(g, [[150, 104], [170, 86], [186, 98]], col); blob(g, [[112, 118], [124, 104], [136, 112]], col); }
    blob(g, o.paddle ? [[300, 150], [290, 194], [312, 196], [324, 152]] : [[290, 146], [262, 188], [282, 192], [314, 150]], col);   /* flipper */
    var ex = o.round ? 356 : o.paddle ? 344 : 334, ey = o.round ? 116 : o.paddle ? 112 : 112;
    eyeAt(g, ex, ey, o.paddle ? 6 : 7);
    if (!o.paddle) { g.fillStyle = INK2; g.beginPath(); g.ellipse(o.round ? 314 : 300, o.round ? 92 : 88, 6, 3, 0, 0, 7); g.fill(); }   /* blowhole */
    if (o.blow) { g.fillStyle = 'rgba(214,236,250,.9)'; g.lineWidth = 2.5; [[300, 62, 8], [288, 46, 10], [314, 44, 9], [300, 28, 11]].forEach(function (b) { g.beginPath(); g.arc(b[0] + (o.round ? 14 : 0), b[1], b[2], 0, 7); g.fill(); g.stroke(); }); g.lineWidth = 4.5; }
    if (o.paddle) {                                                                                 /* manatee whiskery snout */
      g.fillStyle = INK2; [[368, 120], [372, 132], [364, 138]].forEach(function (d) { g.beginPath(); g.arc(d[0], d[1], 2.2, 0, 7); g.fill(); });
      g.lineWidth = 2; g.beginPath(); g.moveTo(370, 128); g.lineTo(392, 122); g.moveTo(370, 134); g.lineTo(392, 138); g.stroke(); g.lineWidth = 4.5;
      smileAt(g, 352, 132, 9);
    } else { g.lineWidth = 3; g.beginPath(); g.moveTo(o.beak ? 398 : o.round ? 384 : 368, o.beak ? 128 : o.round ? 134 : 124); g.quadraticCurveTo(352, 138, 336, 126); g.stroke(); g.lineWidth = 4.5; }
    return trimArt(c);
  }
  function seaPigArt(col, dark, apple) {            /* sea pig (pink, leg-tubes on its back, stubby feet) or sea apple (round, crown of feeding arms) */
    var a = newArt(320, 260), c = a[0], g = a[1], k;
    if (apple) {
      for (k = 0; k < 9; k++) { var ang = -Math.PI / 2 + (k - 4) * .28; (function (an) { inkStroke(g, dark, 7, function () { g.beginPath(); g.moveTo(200, 110); g.quadraticCurveTo(200 + Math.cos(an - .3) * 50, 110 + Math.sin(an - .3) * 50, 200 + Math.cos(an) * 82, 110 + Math.sin(an) * 82); }); g.fillStyle = dark; g.lineWidth = 3; g.beginPath(); g.arc(200 + Math.cos(an) * 84, 110 + Math.sin(an) * 84, 6, 0, 7); g.fill(); g.stroke(); g.lineWidth = 4.5; })(ang); }
      var gr = g.createRadialGradient(150, 130, 10, 160, 150, 90); gr.addColorStop(0, '#B56BD1'); gr.addColorStop(1, col);
      g.fillStyle = gr; g.beginPath(); g.ellipse(160, 160, 92, 66, -.15, 0, 7); g.fill(); g.stroke();
      g.fillStyle = dark; for (k = 0; k < 4; k++) for (var j = 0; j < 9; j++) { g.beginPath(); g.arc(82 + j * 19, 130 + k * 20 + Math.sin(j) * 4, 3.4, 0, 7); g.fill(); }
      eyeAt(g, 150, 150, 8); eyeAt(g, 182, 146, 8); smileAt(g, 168, 168, 9);
      return trimArt(c);
    }
    for (k = 0; k < 5; k++) blob(g, [[90 + k * 34, 196], [86 + k * 34, 224], [100 + k * 34, 226], [104 + k * 34, 196]], col);   /* stubby feet */
    [[150, 110], [172, 104], [194, 110]].forEach(function (b, i) { inkStroke(g, col, 9, function () { g.beginPath(); g.moveTo(b[0], b[1] + 14); g.quadraticCurveTo(b[0] - 10 + i * 6, b[1] - 30, b[0] + 8 - i * 10, b[1] - 56); }); });
    var gr2 = g.createLinearGradient(0, 110, 0, 210); gr2.addColorStop(0, '#FCE3EA'); gr2.addColorStop(1, col);
    g.fillStyle = gr2; g.beginPath(); smoothPath(g, [[60, 176], [80, 128], [150, 112], [230, 118], [276, 150], [272, 196], [200, 210], [110, 210], [62, 200]], true); g.fill(); g.stroke();
    g.fillStyle = 'rgba(229,143,165,.5)'; for (k = 0; k < 10; k++) { g.beginPath(); g.arc(rnd(100, 240), rnd(140, 196), rnd(3, 6), 0, 7); g.fill(); }
    eyeAt(g, 236, 154, 8); eyeAt(g, 258, 160, 7); smileAt(g, 254, 178, 8);
    g.fillStyle = dark; g.beginPath(); g.ellipse(272, 172, 4, 3, 0, 0, 7); g.fill();
    return trimArt(c);
  }
  function seaAngelArt(col, butterfly) {            /* sea angel (clear body, flapping wings, orange heart) or sea butterfly (tiny shell with wings) */
    var a = newArt(280, 280), c = a[0], g = a[1];
    g.globalAlpha = .85; blob(g, [[120, 96], [40, 52], [30, 96], [64, 124], [118, 120]], col); blob(g, [[160, 96], [240, 52], [250, 96], [216, 124], [162, 120]], col); g.globalAlpha = 1;
    if (butterfly) {
      var sg = g.createLinearGradient(100, 0, 180, 0); sg.addColorStop(0, '#fff'); sg.addColorStop(1, '#F2C79B');
      g.fillStyle = sg; g.beginPath(); g.moveTo(96, 110); g.quadraticCurveTo(140, 96, 184, 110); g.quadraticCurveTo(170, 200, 140, 262); g.quadraticCurveTo(110, 200, 96, 110); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = 3; g.strokeStyle = 'rgba(120,70,40,.35)'; for (var k = 0; k < 4; k++) { g.beginPath(); g.moveTo(104 + k * 3, 140 + k * 28); g.lineTo(176 - k * 3, 140 + k * 28); g.stroke(); } g.strokeStyle = INK2; g.lineWidth = 4.5;
    } else {
      g.globalAlpha = .85; g.fillStyle = col; g.beginPath(); g.moveTo(106, 100); g.quadraticCurveTo(140, 70, 174, 100); g.quadraticCurveTo(172, 190, 140, 262); g.quadraticCurveTo(108, 190, 106, 100); g.closePath(); g.fill(); g.globalAlpha = 1; g.stroke();
      g.fillStyle = '#F28C28'; g.beginPath(); g.ellipse(140, 168, 16, 28, 0, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); g.lineWidth = 4.5;
    }
    g.fillStyle = col; g.beginPath(); g.arc(140, 82, 30, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 3.5; g.beginPath(); g.moveTo(126, 56); g.lineTo(118, 38); g.moveTo(154, 56); g.lineTo(162, 38); g.stroke(); g.lineWidth = 4.5;
    eyeAt(g, 128, 80, 7); eyeAt(g, 152, 80, 7); smileAt(g, 140, 92, 6);
    return trimArt(c);
  }

  /* the collection: [Vietnamese name, English name, art, swim style] */
  var SPECIES = [
    ['Cá hề', 'Clownfish', function () { return fishArt({ L: 170, H: 85, p: .9, q: .55, c1: '#FF8A2A', c2: '#FFB566', tail: 'round', dorsal: 'low', anal: 'low', pect: 'small', pat: 'bands', bands: [.8, .5, .14], eye: 9 }); }, 'swim'],
    ['Cá đuôi gai xanh', 'Blue tang', function () { return fishArt({ L: 180, H: 95, q: .7, c1: '#2F6FE0', c2: '#5A9BF0', tail: 'fan', tailC: '#F7D038', dorsal: 'long', anal: 'long', pect: 'small', pectC: '#F7D038', pat: 'tang', eye: 9 }); }, 'swim'],
    ['Cá thần tiên', 'Angelfish', function () { return fishArt({ L: 130, H: 110, q: .8, c1: '#F4D35E', c2: '#FFF2B0', tail: 'fan', dorsal: 'tall', anal: 'tall', pat: 'bands', bandC: '#3A3550', bands: [.7, .42], eye: 9 }); }, 'slow'],
    ['Cá bướm', 'Butterflyfish', function () { return fishArt({ L: 140, H: 115, q: 1.2, c1: '#FFE14D', c2: '#FFF3A6', tail: 'round', dorsal: 'long', anal: 'long', pat: ['mask', 'eyespot'], eye: 8 }); }, 'swim'],
    ['Cá nóc', 'Pufferfish', function () { return fishArt({ L: 150, H: 125, p: .8, q: .5, c1: '#E9C46A', c2: '#FFF1C9', tail: 'round', ts: .45, dorsal: 'low', pat: 'spots', pc: '#8C6A3F', spikes: 1, eye: 13, mouth: 'lips' }); }, 'slow'],
    ['Cá nóc hòm', 'Boxfish', function () { return fishArt({ L: 150, H: 95, p: .25, q: .25, c1: '#FFD23F', c2: '#FFE98A', tail: 'round', ts: .5, pat: 'spots', eye: 10, mouth: 'lips' }); }, 'slow'],
    ['Cá mao tiên', 'Lionfish', function () { return fishArt({ L: 170, H: 85, c1: '#F2A07B', c2: '#FFE3D3', fin: '#F6B596', tail: 'round', dorsal: 'spiky', anal: 'low', pect: 'wing', pat: 'vbars', pc: '#B8432C', eye: 8 }); }, 'slow'],
    ['Cá vẹt', 'Parrotfish', function () { return fishArt({ L: 190, H: 90, q: .5, c1: '#2EC4B6', c2: '#9BF1E6', fin: '#FF6FA8', tail: 'crescent', dorsal: 'long', anal: 'long', pect: 'small', pat: 'wavy', pc: '#FF6FA8', mouth: 'parrot', eye: 8 }); }, 'swim'],
    ['Cá bò', 'Triggerfish', function () { return fishArt({ L: 170, H: 100, q: .9, c1: '#3D5A80', c2: '#98C1D9', fin: '#EE6C4D', tail: 'fan', dorsal: 'shark', anal: 'low', pat: 'stripes', pc: '#E0FBFC', eye: 9 }); }, 'swim'],
    ['Cá mú', 'Grouper', function () { return fishArt({ L: 210, H: 95, q: .55, c1: '#8D6E52', c2: '#D9C2A3', tail: 'round', dorsal: 'long', anal: 'low', pect: 'small', pat: 'spots', pc: '#5A4330', mouth: 'lips', eye: 8 }); }, 'slow'],
    ['Cá hồng', 'Red snapper', function () { return fishArt({ L: 200, H: 85, q: .7, c1: '#E4572E', c2: '#FFB199', tail: 'fork', dorsal: 'long', anal: 'low', pect: 'small', eye: 9 }); }, 'swim'],
    ['Cá thu', 'Mackerel', function () { return fishArt({ L: 220, H: 60, p: 1.2, q: .8, c1: '#2B6E8F', c2: '#E6F1F5', split: .45, tail: 'fork', dorsal: 'low', anal: 'low', pat: 'wavy', eye: 7 }); }, 'fast'],
    ['Cá mòi', 'Sardine', function () { return fishArt({ L: 190, H: 50, p: 1.1, q: .9, c1: '#5B7DA8', c2: '#E8EEF5', split: .45, tail: 'fork', dorsal: 'low', pat: 'dotline', eye: 7 }); }, 'swim'],
    ['Cá ngừ', 'Tuna', function () { return fishArt({ L: 230, H: 85, p: 1.4, q: .9, c1: '#1F4E79', c2: '#DDE6EE', split: .45, fin: '#F2C230', tail: 'crescent', dorsal: 'shark', anal: 'low', pect: 'small', eye: 8 }); }, 'fast'],
    ['Cá kiếm', 'Swordfish', function () { return fishArt({ L: 220, H: 70, p: 1.3, q: .9, c1: '#3E5C76', c2: '#C9D6E3', tail: 'crescent', dorsal: 'shark', pect: 'small', sword: .45, eye: 8 }); }, 'fast'],
    ['Cá cờ', 'Sailfish', function () { return fishArt({ L: 220, H: 65, p: 1.3, q: .9, c1: '#2C5F8A', c2: '#D3E2EE', fin: '#3E7CB1', tail: 'crescent', dorsal: 'sail', pat: 'vbars', pc: 'rgba(255,255,255,.45)', sword: .3, eye: 7 }); }, 'fast'],
    ['Cá nhồng', 'Barracuda', function () { return fishArt({ L: 260, H: 45, p: 1.2, q: 1.1, c1: '#7A8B99', c2: '#E5E9EC', tail: 'fork', dorsal: 'low', anal: 'low', pat: 'tiger', pc: '#4A5560', mouth: 'teeth', eye: 7 }); }, 'fast'],
    ['Cá chình', 'Moray eel', function () { return fishArt({ L: 290, H: 46, p: .6, q: .4, c1: '#4E7D3A', c2: '#9CC47C', tail: 'none', dorsal: 'long', anal: 'long', pat: 'spots', pc: '#F2D16B', mouth: 'teeth', eye: 7 }); }, 'swim'],
    ['Cá lồng đèn', 'Anglerfish', function () { return fishArt({ L: 170, H: 110, p: .7, q: .35, c1: '#4B3F72', c2: '#7E6BA8', tail: 'round', ts: .5, lure: 1, mouth: 'teeth', eye: 7 }); }, 'slow'],
    ['Cá chuồn', 'Flying fish', function () { return fishArt({ L: 200, H: 55, c1: '#3B7DD8', c2: '#E3EEFA', split: .45, tail: 'fork', dorsal: 'low', pect: 'wing', pectC: '#8FC1F2', eye: 8 }); }, 'fast'],
    ['Cá mặt trăng', 'Ocean sunfish', function () { return fishArt({ L: 150, H: 140, p: .15, q: .5, c1: '#A9B4C2', c2: '#E4E9EF', tail: 'fan', ts: .35, dorsal: 'tall', anal: 'tall', eye: 10 }); }, 'slow'],
    ['Cá bơn', 'Flounder', function () { return fishArt({ L: 170, H: 80, p: .9, c1: '#B08A5C', c2: '#D9C09A', tail: 'round', dorsal: 'long', anal: 'long', pat: 'spots', pc: '#7A5C3A', eyeTop: 1, eye: 8 }); }, 'bottom'],
    ['Cá mập trắng', 'Great white shark', function () { return fishArt({ L: 240, H: 80, p: 1.2, q: .9, c1: '#7F8C99', c2: '#F2F4F6', split: .5, tail: 'shark', dorsal: 'shark', anal: 'shark', pect: 'small', gills: 3, mouth: 'teeth', eye: 6 }); }, 'fast'],
    ['Cá mập búa', 'Hammerhead shark', function () { return fishArt({ L: 240, H: 75, p: 1.2, q: .9, c1: '#8A9AA8', c2: '#EEF1F4', split: .5, tail: 'shark', dorsal: 'shark', pect: 'small', gills: 3, hammer: 1, eye: 7 }); }, 'fast'],
    ['Cá mập hổ', 'Tiger shark', function () { return fishArt({ L: 240, H: 80, p: 1.2, q: .9, c1: '#8C8F7A', c2: '#F0EFE6', split: .5, tail: 'shark', dorsal: 'shark', pect: 'small', gills: 3, pat: 'tiger', pc: '#55584A', eye: 6 }); }, 'fast'],
    ['Cá mập voi', 'Whale shark', function () { return fishArt({ L: 260, H: 85, q: .5, c1: '#3F5E7A', c2: '#DCE6EE', split: .5, tail: 'shark', dorsal: 'shark', pect: 'small', gills: 4, pat: 'spots', pc: '#FFFFFF', eye: 6 }); }, 'slow'],
    ['Cá kèn', 'Trumpetfish', function () { return fishArt({ L: 290, H: 32, p: .8, q: 1.6, c1: '#D9A441', c2: '#F5E0A8', tail: 'fan', ts: 1.1, dorsal: 'low', eye: 6 }); }, 'swim'],
    ['Cá Napoleon', 'Humphead wrasse', function () { return fishArt({ L: 200, H: 100, q: .5, c1: '#3FA796', c2: '#9BE0D2', tail: 'round', dorsal: 'long', anal: 'long', pect: 'small', pat: 'wavy', pc: '#2C6E63', hump: 1, mouth: 'lips', eye: 8 }); }, 'slow'],
    ['Cá hồi', 'Salmon', function () { return fishArt({ L: 210, H: 70, p: 1.1, q: .8, c1: '#8A9BA8', c2: '#F2B5A0', split: .45, tail: 'fork', dorsal: 'low', anal: 'low', pat: 'spots', pc: '#5A6670', eye: 8 }); }, 'swim'],
    ['Cá chim', 'Pomfret', function () { return fishArt({ L: 140, H: 110, q: .8, c1: '#C8D0D8', c2: '#F2F4F6', tail: 'fork', ts: .9, dorsal: 'tall', anal: 'tall', eye: 9 }); }, 'swim'],
    ['Cá heo', 'Dolphin', function () { return fishArt({ L: 220, H: 70, p: 1.2, q: .9, c1: '#6C8EAD', c2: '#E9EEF2', split: .5, tail: 'fluke', dorsal: 'shark', pect: 'small', beak: 1, blow: 1, eye: 7 }); }, 'fast'],
    ['Cá voi xanh', 'Blue whale', function () { return fishArt({ L: 280, H: 75, q: .6, c1: '#4A6D8C', c2: '#B8CAD8', split: .55, tail: 'fluke', dorsal: 'low', pect: 'small', pat: 'grooves', blow: 1, eye: 6 }); }, 'slow'],
    ['Cá voi sát thủ', 'Orca', function () { return fishArt({ L: 230, H: 80, p: 1.1, q: .7, c1: '#1E1E24', c2: '#1E1E24', tail: 'fluke', dorsal: 'shark', pect: 'small', pat: 'patch', blow: 1, eye: 6 }); }, 'fast'],
    ['Cá voi trắng', 'Beluga', function () { return fishArt({ L: 210, H: 80, q: .35, c1: '#EEF2F5', c2: '#D8E1E8', tail: 'fluke', pect: 'small', blow: 1, eye: 7 }); }, 'slow'],
    ['Kỳ lân biển', 'Narwhal', function () { return fishArt({ L: 220, H: 70, q: .5, c1: '#8C9BA6', c2: '#E5EBEF', tail: 'fluke', pect: 'small', pat: 'spots', pc: '#5F6D77', tusk: 1, eye: 7 }); }, 'swim'],
    ['Cá voi lưng gù', 'Humpback whale', function () { return fishArt({ L: 260, H: 80, q: .6, c1: '#2F3E4C', c2: '#DDE3E8', split: .55, tail: 'fluke', dorsal: 'low', pect: 'long', pectC: '#EEF2F5', pat: 'grooves', blow: 1, eye: 6 }); }, 'slow'],
    ['Sứa hồng', 'Pink jellyfish', function () { return jellyArt('hsl(330,80%,62%)'); }, 'jelly'],
    ['Sứa bờm sư tử', 'Lion\'s mane jellyfish', function () { return jellyArt('hsl(28,85%,62%)', 1); }, 'jelly'],
    ['Sứa mặt trăng', 'Moon jellyfish', function () { return jellyArt('hsl(205,70%,62%)'); }, 'jelly'],
    ['Bạch tuộc', 'Octopus', function () { return octopusArt('#E76F8A'); }, 'jelly'],
    ['Mực ống', 'Squid', function () { return squidArt('hsl(350,70%,55%)'); }, 'swim'],
    ['Mực nang', 'Cuttlefish', function () { return squidArt('hsl(30,55%,55%)', 1); }, 'slow'],
    ['Cua', 'Crab', function () { return crabArt('#E4572E'); }, 'bottom'],
    ['Tôm hùm', 'Lobster', function () { return lobsterArt('#D7442B'); }, 'bottom'],
    ['Tôm', 'Shrimp', function () { return shrimpArt('#F7A072'); }, 'swim'],
    ['Sao biển', 'Starfish', function () { return starArt('#F28C38'); }, 'bottom'],
    ['Nhím biển', 'Sea urchin', function () { return urchinArt('#7B4FA8'); }, 'bottom'],
    ['Rùa biển', 'Sea turtle', function () { return turtleArt('hsl(100,35%,40%)', '#9CC47C'); }, 'slow'],
    ['Cá ngựa', 'Seahorse', seahorse, 'upright'],
    ['Cá đuối manta', 'Manta ray', function () { return mantaArt('hsl(210,30%,35%)'); }, 'slow'],
    ['Ốc anh vũ', 'Nautilus', nautilusArt, 'slow'],
    /* 50 more */
    ['Cá hoàng đế', 'Emperor angelfish', function () { return fishArt({ L: 150, H: 110, q: .8, c1: '#1E3F9E', c2: '#3B63C9', fin: '#F7C82E', tail: 'round', dorsal: 'long', anal: 'long', pat: 'stripes', pc: '#FFD23F', eye: 9 }); }, 'slow'],
    ['Cá bàng chài', 'Wrasse', function () { return fishArt({ L: 190, H: 70, q: .6, c1: '#3FB68B', c2: '#B6F0D8', fin: '#F06292', tail: 'round', dorsal: 'long', anal: 'long', pat: 'wavy', pc: '#F06292', eye: 8 }); }, 'swim'],
    ['Cá thia xanh', 'Blue damselfish', function () { return fishArt({ L: 140, H: 80, q: .8, c1: '#1F7BEA', c2: '#7EC3FF', tail: 'fork', dorsal: 'long', anal: 'low', pect: 'small', eye: 9 }); }, 'fast'],
    ['Cá cam', 'Yellowtail', function () { return fishArt({ L: 210, H: 70, p: 1.2, q: .8, c1: '#3D7FB8', c2: '#E9F2F8', split: .45, fin: '#FFD21F', tailC: '#FFD21F', tail: 'fork', dorsal: 'low', anal: 'low', pat: 'dotline', pc: '#FFD21F', eye: 8 }); }, 'fast'],
    ['Cá mặt quỷ', 'Stonefish', function () { return fishArt({ L: 170, H: 90, p: .6, q: .5, c1: '#7A6A55', c2: '#A89279', tail: 'round', dorsal: 'spiky', pat: 'spots', pc: '#4E4234', mouth: 'teeth', eye: 8 }); }, 'bottom'],
    ['Cá trích', 'Herring', function () { return fishArt({ L: 200, H: 55, p: 1.1, q: .9, c1: '#4D6F8F', c2: '#EEF3F7', split: .45, tail: 'fork', dorsal: 'low', eye: 7 }); }, 'fast'],
    ['Cá tuyết', 'Cod', function () { return fishArt({ L: 210, H: 80, q: .55, c1: '#9C8B5E', c2: '#EDE6CF', tail: 'fan', dorsal: 'long', anal: 'long', pect: 'small', pat: 'spots', pc: '#6F6340', eye: 8 }); }, 'slow'],
    ['Cá nục', 'Scad', function () { return fishArt({ L: 190, H: 60, p: 1.2, q: .8, c1: '#5E86A8', c2: '#F0F4F8', split: .45, tail: 'crescent', dorsal: 'low', anal: 'low', pat: 'dotline', pc: '#F2C14E', eye: 9 }); }, 'fast'],
    ['Cá chẽm', 'Barramundi', function () { return fishArt({ L: 210, H: 80, q: .6, c1: '#7E9298', c2: '#F1F4F2', tail: 'round', dorsal: 'spiky', anal: 'low', pect: 'small', eye: 9 }); }, 'swim'],
    ['Cá bống biển', 'Goby', function () { return fishArt({ L: 140, H: 48, p: .8, q: .7, c1: '#E8C7A0', c2: '#FFF3E4', tail: 'round', dorsal: 'tall', anal: 'low', pat: 'spots', pc: '#F08A5D', eye: 10 }); }, 'bottom'],
    ['Cá chim bạc', 'Silver moony', function () { return fishArt({ L: 120, H: 110, q: .9, c1: '#C9D2DA', c2: '#FFFFFF', fin: '#FFD23F', tail: 'fork', dorsal: 'tall', anal: 'tall', pat: 'mask', pc: '#5B6670', eye: 10 }); }, 'swim'],
    ['Cá sơn', 'Cardinalfish', function () { return fishArt({ L: 140, H: 72, q: .8, c1: '#E85D75', c2: '#FFC2CC', tail: 'fork', dorsal: 'shark', anal: 'low', pat: 'stripes', pc: '#9E2A3F', eye: 12 }); }, 'swim'],
    ['Cá sơn đá', 'Squirrelfish', function () { return fishArt({ L: 160, H: 75, q: .8, c1: '#E4442B', c2: '#FF9E80', tail: 'fork', dorsal: 'spiky', anal: 'low', pat: 'stripes', pc: '#FFE0D6', eye: 13 }); }, 'swim'],
    ['Cá nhái', 'Needlefish', function () { return fishArt({ L: 240, H: 34, p: 1, q: 1, c1: '#4A8C7A', c2: '#E8F4EF', split: .45, tail: 'fork', ts: 1.2, dorsal: 'low', anal: 'low', beak: 1, eye: 6 }); }, 'fast'],
    ['Cá mập rạn san hô', 'Reef shark', function () { return fishArt({ L: 240, H: 70, p: 1.3, q: .7, c1: '#7D8B99', c2: '#EEF1F4', split: .5, tail: 'shark', dorsal: 'shark', anal: 'shark', pect: 'long', gills: 5, mouth: 'teeth', eye: 7 }); }, 'fast'],
    ['Cá mập mako', 'Mako shark', function () { return fishArt({ L: 250, H: 72, p: 1.5, q: .9, c1: '#3F5D8A', c2: '#E8EEF5', split: .45, tail: 'crescent', dorsal: 'shark', pect: 'long', gills: 5, mouth: 'teeth', eye: 8 }); }, 'fast'],
    ['Cá mập y tá', 'Nurse shark', function () { return fishArt({ L: 250, H: 62, p: 1, q: .5, c1: '#B08D57', c2: '#E8D8B8', tail: 'shark', dorsal: 'low', anal: 'low', pect: 'long', gills: 5, eye: 6 }); }, 'bottom'],
    ['Cá mập báo', 'Leopard shark', function () { return fishArt({ L: 240, H: 60, p: 1.2, q: .7, c1: '#9A9BA0', c2: '#EEEEF0', tail: 'shark', dorsal: 'shark', pect: 'small', pat: 'spots', pc: '#3E3F45', gills: 5, eye: 7 }); }, 'swim'],
    ['Cá đao', 'Sawfish', function () { return fishArt({ L: 230, H: 55, p: 1, q: .6, c1: '#8E8F7A', c2: '#E7E4D2', tail: 'shark', dorsal: 'shark', pect: 'long', sword: .35, gills: 5, eye: 6 }); }, 'bottom'],
    ['Cá mú đỏ', 'Coral grouper', function () { return fishArt({ L: 200, H: 90, q: .6, c1: '#D9363E', c2: '#FF8A80', tail: 'fan', dorsal: 'long', anal: 'low', pect: 'small', pat: 'spots', pc: '#7FD3FF', mouth: 'lips', eye: 8 }); }, 'slow'],
    ['Cá dìa', 'Rabbitfish', function () { return fishArt({ L: 170, H: 85, q: .9, c1: '#E8C14E', c2: '#FFF0B3', tail: 'fork', dorsal: 'spiky', anal: 'long', pat: 'wavy', pc: '#3D78C2', eye: 10 }); }, 'swim'],
    ['Cá kỳ lân', 'Unicornfish', function () { return fishArt({ L: 200, H: 85, q: .8, c1: '#6E8CA0', c2: '#C7D6E0', fin: '#4A6A80', tail: 'fork', dorsal: 'long', anal: 'long', tusk: 1, eye: 8 }); }, 'swim'],
    ['Cá nóc nhím', 'Porcupinefish', function () { return fishArt({ L: 160, H: 120, p: .7, q: .5, c1: '#C9B27C', c2: '#FFF3D6', tail: 'round', ts: .45, dorsal: 'low', pat: 'spots', pc: '#6B5634', spikes: 1, eye: 14, mouth: 'lips' }); }, 'slow'],
    ['Cá thù lù', 'Moorish idol', function () { return fishArt({ L: 130, H: 105, q: 1, c1: '#F5F0E1', c2: '#FFFFFF', fin: '#F7D038', tail: 'fork', dorsal: 'sail', anal: 'tall', pat: 'bands', bandC: '#2B2B33', bands: [.72, .3], eye: 8 }); }, 'swim'],
    ['Cá hề đen', 'Black clownfish', function () { return fishArt({ L: 170, H: 85, p: .9, q: .55, c1: '#2E2E38', c2: '#4A4A58', fin: '#F28C28', tail: 'round', dorsal: 'low', anal: 'low', pect: 'small', pat: 'bands', bands: [.8, .5, .14], eye: 9 }); }, 'swim'],
    ['Cá bướm mỏ dài', 'Longnose butterfly', function () { return fishArt({ L: 140, H: 110, q: 1.2, c1: '#FFD93D', c2: '#FFF3A6', tail: 'round', dorsal: 'long', anal: 'long', beak: 1, pat: ['mask', 'eyespot'], eye: 8 }); }, 'swim'],
    ['Cá trác', 'Bigeye', function () { return fishArt({ L: 170, H: 80, q: .8, c1: '#E63946', c2: '#FF8FA0', tail: 'fork', dorsal: 'long', anal: 'long', pect: 'small', eye: 17 }); }, 'swim'],
    ['Cá vược biển', 'Sea bass', function () { return fishArt({ L: 210, H: 85, q: .6, c1: '#4A5A6A', c2: '#D5DCE2', tail: 'fan', dorsal: 'spiky', anal: 'low', pect: 'small', pat: 'dotline', pc: '#9FB0BF', mouth: 'lips', eye: 8 }); }, 'swim'],
    ['Cá nhà táng', 'Sperm whale', function () { return fishArt({ L: 270, H: 95, p: .25, q: .7, c1: '#5B6670', c2: '#9AA5AE', tail: 'fluke', pect: 'small', pat: 'grooves', blow: 1, eye: 6 }); }, 'slow'],
    ['Bò biển', 'Dugong', function () { return fishArt({ L: 230, H: 80, p: .8, q: .45, c1: '#A69C94', c2: '#D8D0C8', tail: 'fluke', pect: 'long', eye: 7, mouth: 'lips' }); }, 'slow'],
    ['Hải cẩu', 'Seal', function () { return fishArt({ L: 200, H: 70, p: .9, q: .5, c1: '#8D99A6', c2: '#D9E0E6', tail: 'fluke', pect: 'small', pat: 'spots', pc: '#5F6B77', eye: 12 }); }, 'swim'],
    ['Rắn biển', 'Sea snake', function () { return fishArt({ L: 300, H: 28, p: 1, q: 1, c1: '#2D5DA8', c2: '#4C7BC4', tail: 'round', ts: .9, pat: 'vbars', pc: '#F3F3F3', eye: 6 }); }, 'swim'],
    ['Sứa hộp', 'Box jellyfish', function () { return jellyArt('hsl(190,70%,62%)', 1); }, 'jelly'],
    ['Sứa vàng', 'Golden jellyfish', function () { return jellyArt('hsl(46,90%,62%)'); }, 'jelly'],
    ['Bạch tuộc đốm xanh', 'Blue-ringed octopus', function () { return octopusArt('#E9B949'); }, 'jelly'],
    ['Cua xanh', 'Blue crab', function () { return crabArt('#3D7BD9'); }, 'bottom'],
    ['Tôm tít', 'Mantis shrimp', function () { return shrimpArt('#2EC4B6'); }, 'swim'],
    ['Tôm hùm gai', 'Spiny lobster', function () { return lobsterArt('#E08A2E'); }, 'bottom'],
    ['Sao biển xanh', 'Blue sea star', function () { return starArt('#3A7BD5'); }, 'bottom'],
    ['Mực đom đóm', 'Firefly squid', function () { return squidArt('hsl(215,70%,55%)'); }, 'swim'],
    ['Rùa da', 'Leatherback turtle', function () { return turtleArt('hsl(210,12%,40%)', '#8A96A3'); }, 'slow'],
    ['Cá đuối ó', 'Eagle ray', function () { return mantaArt('hsl(200,40%,35%)'); }, 'slow'],
    ['Sên biển', 'Sea slug', function () { return slugArt('#8E5CF2', '#FFB347'); }, 'bottom'],
    ['Hải sâm', 'Sea cucumber', function () { return cucumberArt('#8A3B2E', '#E8A87C'); }, 'bottom'],
    ['Ốc mượn hồn', 'Hermit crab', function () { return hermitArt('#E8B07A', '#E4572E'); }, 'bottom'],
    ['Sam biển', 'Horseshoe crab', function () { return horseshoeArt('#7A5C33', '#C9A66B'); }, 'bottom'],
    ['Sò điệp', 'Scallop', function () { return scallopArt('#F7A9A8', '#D9646B'); }, 'bottom'],
    ['Rái cá biển', 'Sea otter', otterArt, 'float'],
    ['Cá đuối gai độc', 'Stingray', function () { return stingrayArt('#8C7356', '#5E4A35'); }, 'slow'],
    ['Cá đuối điện', 'Electric ray', function () { return stingrayArt('#B98E5E', '#7A5A3A', 1); }, 'slow'],
    /* 99 more: birds, mammals, reptiles, jellies, shells, worms, stars, crabs and deep-sea oddities */
    ['Chim cánh cụt hoàng đế', 'Emperor penguin', function () { return penguinArt('#2B3440', '#FFFFFF', '#F28C28', '#F7C948'); }, 'fast'],
    ['Chim cánh cụt vua', 'King penguin', function () { return penguinArt('#36414F', '#FFFFFF', '#F27A1A', '#F79A2E'); }, 'fast'],
    ['Chim cánh cụt xanh nhỏ', 'Little blue penguin', function () { return penguinArt('#4F7FB8', '#FFFFFF', '#2B3440'); }, 'fast'],
    ['Chim cánh cụt Gentoo', 'Gentoo penguin', function () { return penguinArt('#2E3742', '#FFFFFF', '#F25C2E', '#FFFFFF'); }, 'fast'],
    ['Chim cánh cụt mào vàng', 'Rockhopper penguin', function () { return penguinArt('#2B3440', '#FFFFFF', '#D9482B', null, '#F7D038'); }, 'fast'],
    ['Hải mã', 'Walrus', function () { return pinnipedArt('#9C6B4E', '#C69375', { tusk: 1 }); }, 'slow'],
    ['Sư tử biển', 'Sea lion', function () { return pinnipedArt('#7A5A3F', '#A9825C', { ear: 1 }); }, 'fast'],
    ['Hải tượng', 'Elephant seal', function () { return pinnipedArt('#8A7B6A', '#B5A694', { nose: 1 }); }, 'slow'],
    ['Hải báo', 'Leopard seal', function () { return pinnipedArt('#7F8A93', '#C9D1D6', { spots: '#4A535B' }); }, 'swim'],
    ['Hải cẩu con', 'Harp seal pup', function () { return pinnipedArt('#F1F4F7', '#FFFFFF', { fluffy: 1 }); }, 'swim'],
    ['Lợn biển', 'Manatee', function () { return cetaceanArt('#8E8A86', '#B8B1A9', { paddle: 1, wrinkles: 1 }); }, 'slow'],
    ['Cá heo Irrawaddy', 'Irrawaddy dolphin', function () { return cetaceanArt('#8DA0AE', '#D6DEE4', { round: 1, dorsal: 'low' }); }, 'swim'],
    ['Cá heo xoay', 'Spinner dolphin', function () { return cetaceanArt('#4F5D6B', '#EDEFF1', { beak: 1, dorsal: 'tri' }); }, 'fast'],
    ['Cá heo chuột', 'Porpoise', function () { return cetaceanArt('#5D6B78', '#DDE3E8', { dorsal: 'tri' }); }, 'swim'],
    ['Cá voi hoa tiêu', 'Pilot whale', function () { return cetaceanArt('#2E3640', '#5E6A76', { round: 1, dorsal: 'tall', blow: 1 }); }, 'slow'],
    ['Cá voi minke', 'Minke whale', function () { return cetaceanArt('#3D4A57', '#E2E7EB', { dorsal: 'low', grooves: 1, blow: 1 }); }, 'slow'],
    ['Cá voi xám', 'Gray whale', function () { return cetaceanArt('#7D8790', '#A9B2BA', { dorsal: 'hump', spots: '#E8ECEF', blow: 1 }); }, 'slow'],
    ['Hải quỳ', 'Sea anemone', function () { return anemoneArt('#F2789F', '#FFD1E0', 18); }, 'bottom'],
    ['Hải quỳ khổng lồ', 'Magnificent anemone', function () { return anemoneArt('#B98CF2', '#FFE07A', 22); }, 'bottom'],
    ['Hải quỳ ống', 'Tube anemone', function () { return anemoneArt('#F4A261', '#FFF1D6', 26); }, 'bottom'],
    ['Hải quỳ dâu', 'Strawberry anemone', function () { return anemoneArt('#E63946', '#FFFFFF', 16); }, 'bottom'],
    ['Bọt biển thùng', 'Barrel sponge', function () { return spongeArt('#C9764B', '#8F4B2E'); }, 'bottom'],
    ['Giun cây thông', 'Christmas tree worm', function () { return tubeWormArt('#B8B2A7', '#F25C54', 'tree'); }, 'bottom'],
    ['Giun lông vũ', 'Feather duster worm', function () { return tubeWormArt('#C9B79C', '#7B4FD8', 'duster'); }, 'bottom'],
    ['Giun ống khổng lồ', 'Giant tube worm', function () { return tubeWormArt('#E9E4DA', '#E63946', 'giant'); }, 'bottom'],
    ['Sao biển giòn', 'Brittle star', function () { return brittleArt('#B5838D'); }, 'bottom'],
    ['Sao rổ', 'Basket star', function () { return brittleArt('#E9C46A', 1); }, 'bottom'],
    ['Huệ biển', 'Feather star', function () { return featherStarArt('#F28482'); }, 'jelly'],
    ['Sao biển dẹt', 'Sand dollar', function () { return sandDollarArt('#D9B99B'); }, 'bottom'],
    ['Sao biển gai', 'Crown-of-thorns starfish', function () { return star2Art('#8E5CC2', { arms: 13, R: 118, r: 70, spikes: '#C9A7F2', light: '#E5D4FF' }); }, 'bottom'],
    ['Sao biển chấm bi', 'Chocolate chip sea star', function () { return star2Art('#E8B776', { chips: '#4A2C1A' }); }, 'bottom'],
    ['Sao biển hướng dương', 'Sunflower sea star', function () { return star2Art('#F28C38', { arms: 16, R: 132, r: 78 }); }, 'bottom'],
    ['Sao biển gối', 'Cushion star', function () { return star2Art('#E85D75', { R: 112, r: 86, light: '#FFD3DC' }); }, 'bottom'],
    ['Trai tai tượng', 'Giant clam', function () { return clamArt('#CFC7B8', '#2BB3A3', { spots: '#0B5ED7' }); }, 'bottom'],
    ['Hàu', 'Oyster', function () { return clamArt('#9A9A8C', '#E8DCCB', { pearl: 1 }); }, 'bottom'],
    ['Vẹm xanh', 'Green mussel', function () { return clamArt('#2F7D4F', '#F2B880', { wide: .8 }); }, 'bottom'],
    ['Ốc xà cừ', 'Queen conch', function () { return snailArt('#F2C79B', '#B89A7A', 'conch'); }, 'bottom'],
    ['Ốc nón', 'Cone snail', function () { return snailArt('#F4E1C1', '#8C6A4F', 'cone'); }, 'bottom'],
    ['Ốc bảo bối', 'Cowrie', function () { return snailArt('#C9833E', '#5C4A3A', 'cowrie'); }, 'bottom'],
    ['Ốc mặt trăng', 'Moon snail', function () { return snailArt('#D8CFC4', '#E7B9A3', 'moon'); }, 'bottom'],
    ['Sứa lược', 'Comb jelly', function () { return combJellyArt('#9AD7FF'); }, 'jelly'],
    ['Sứa lược hồng', 'Sea gooseberry', function () { return combJellyArt('#FFB3D9'); }, 'jelly'],
    ['Sứa lửa', 'Portuguese man o\' war', function () { return sailJellyArt('#8E7CF2'); }, 'float'],
    ['Sứa buồm', 'By-the-wind sailor', function () { return sailJellyArt('#3D7BD9', 1); }, 'float'],
    ['Sứa pha lê', 'Crystal jelly', function () { return jellyArt('hsl(185,55%,62%)'); }, 'jelly'],
    ['Sứa tầm ma', 'Sea nettle', function () { return jellyArt('hsl(20,85%,62%)', 1); }, 'jelly'],
    ['Sứa thạch', 'Cannonball jelly', function () { return jellyArt('hsl(35,45%,62%)'); }, 'jelly'],
    ['Sứa tím', 'Mauve stinger', function () { return jellyArt('hsl(285,60%,62%)', 1); }, 'jelly'],
    ['Sứa lộn ngược', 'Upside-down jelly', function () { return jellyArt('hsl(150,45%,62%)'); }, 'jelly'],
    ['Bạch tuộc Dumbo', 'Dumbo octopus', function () { return octo2Art('#F4A3B5', { ears: 1 }); }, 'jelly'],
    ['Bạch tuộc bắt chước', 'Mimic octopus', function () { return octo2Art('#B07A4F', { stripes: 1 }); }, 'jelly'],
    ['Bạch tuộc khổng lồ', 'Giant Pacific octopus', function () { return octo2Art('#C8553D', { spots: '#E8907A' }); }, 'jelly'],
    ['Bạch tuộc dừa', 'Coconut octopus', function () { return octo2Art('#9C6B4E', { coconut: 1 }); }, 'bottom'],
    ['Bạch tuộc áo choàng', 'Blanket octopus', function () { return octo2Art('#E07BB0', { blanket: '#B565D9' }); }, 'jelly'],
    ['Mực ma cà rồng', 'Vampire squid', function () { return octo2Art('#8A2433', { web: '#5A1520' }); }, 'jelly'],
    ['Mực khổng lồ', 'Giant squid', function () { return squidArt('hsl(5,65%,55%)'); }, 'swim'],
    ['Mực Humboldt', 'Humboldt squid', function () { return squidArt('hsl(345,70%,55%)'); }, 'fast'],
    ['Mực thủy tinh', 'Glass squid', function () { return squidArt('hsl(190,45%,55%)'); }, 'slow'],
    ['Mực nang lòe loẹt', 'Flamboyant cuttlefish', function () { return squidArt('hsl(300,55%,55%)', 1); }, 'slow'],
    ['Cua hoàng đế', 'King crab', function () { return crab2Art('#C8452E', { spiky: 1 }); }, 'bottom'],
    ['Cua nhện Nhật Bản', 'Japanese spider crab', function () { return crab2Art('#E07A3A', { long: 1, spots: '#F7D3A8' }); }, 'bottom'],
    ['Con còng', 'Fiddler crab', function () { return crab2Art('#3D7BD9', { fiddler: 1 }); }, 'bottom'],
    ['Cua đá đỏ', 'Sally Lightfoot crab', function () { return crab2Art('#E63946', { spots: '#FFD166' }); }, 'bottom'],
    ['Tôm krill', 'Krill', function () { return shrimpArt('#F28B82'); }, 'swim'],
    ['Tôm bác sĩ', 'Cleaner shrimp', function () { return shrimpArt('#E63946'); }, 'swim'],
    ['Tôm gõ mõ', 'Pistol shrimp', function () { return shrimpArt('#F4A259'); }, 'swim'],
    ['Tôm hề', 'Harlequin shrimp', function () { return shrimpArt('#F2B5C8'); }, 'swim'],
    ['Tôm mũ ni', 'Slipper lobster', function () { return lobsterArt('#C68A4A'); }, 'bottom'],
    ['Tôm hùm xanh', 'Blue lobster', function () { return lobsterArt('#2E6FD8'); }, 'bottom'],
    ['Bọ biển khổng lồ', 'Giant isopod', function () { return isopodArt('#B7A48F', '#E9DED2'); }, 'bottom'],
    ['Con hà', 'Barnacle', function () { return barnacleArt('#D9D4C7'); }, 'bottom'],
    ['Nhện biển', 'Sea spider', function () { return seaSpiderArt('#E9C46A'); }, 'bottom'],
    ['Rùa xanh', 'Green sea turtle', function () { return turtleArt('hsl(95,40%,40%)', '#A7C88A'); }, 'slow'],
    ['Đồi mồi', 'Hawksbill turtle', function () { return turtleArt('hsl(30,55%,40%)', '#D9B48A'); }, 'slow'],
    ['Rùa quản đồng', 'Loggerhead turtle', function () { return turtleArt('hsl(18,50%,40%)', '#C99A6E'); }, 'slow'],
    ['Rùa ô liu', 'Olive ridley turtle', function () { return turtleArt('hsl(75,30%,40%)', '#AEB48A'); }, 'slow'],
    ['Rồng biển lá', 'Leafy sea dragon', function () { return seadragonArt('#F2B134', '#9CC47C'); }, 'slow'],
    ['Rồng biển cỏ', 'Weedy sea dragon', function () { return seadragonArt('#D9534F', '#F2C14E'); }, 'slow'],
    ['Cá chìa vôi', 'Pipefish', function () { return fishArt({ L: 260, H: 26, p: 1, q: 1, c1: '#C9853E', c2: '#F2C79B', tail: 'round', ts: .9, dorsal: 'low', pat: 'vbars', pc: '#7A4A22', beak: 1, eye: 6 }); }, 'slow'],
    ['Cá đuối mũi bò', 'Cownose ray', function () { return mantaArt('hsl(30,35%,35%)'); }, 'slow'],
    ['Cá đuối chấm xanh', 'Blue-spotted stingray', function () { return stingrayArt('#C9A66B', '#3D8BFF'); }, 'slow'],
    ['Cá đuối đàn', 'Guitarfish', function () { return fishArt({ L: 240, H: 60, p: 1, q: .6, c1: '#B59B7A', c2: '#E8DCC8', tail: 'shark', dorsal: 'shark', pect: 'long', pat: 'spots', pc: '#8C7356', eye: 6 }); }, 'slow'],
    ['Kỳ nhông biển', 'Marine iguana', function () { return lizardArt('#4A4E54', '#8A9098'); }, 'slow'],
    ['Cá sấu nước mặn', 'Saltwater crocodile', function () { return lizardArt('#5E7A3A', '#C9C08A', 1); }, 'slow'],
    ['Cá mandarin', 'Mandarinfish', function () { return fishArt({ L: 150, H: 70, p: .8, q: .6, c1: '#2F6FE0', c2: '#F28C28', tail: 'round', dorsal: 'tall', anal: 'low', pect: 'small', pat: 'wavy', pc: '#F28C28', eye: 8 }); }, 'slow'],
    ['Cá ếch', 'Frogfish', function () { return fishArt({ L: 150, H: 110, p: .6, q: .35, c1: '#F2A541', c2: '#F7D08A', tail: 'round', ts: .5, pect: 'long', pat: 'spots', pc: '#C9762E', mouth: 'lips', eye: 8 }); }, 'slow'],
    ['Cá răng nanh', 'Viperfish', function () { return fishArt({ L: 220, H: 55, p: 1, q: .8, c1: '#1F2A44', c2: '#3E4C72', tail: 'fork', dorsal: 'low', pat: 'dotline', pc: '#7FE3FF', mouth: 'teeth', eye: 9 }); }, 'swim'],
    ['Cá giọt nước', 'Blobfish', function () { return fishArt({ L: 150, H: 100, p: .45, q: .9, c1: '#F2B5B5', c2: '#F7CFCF', tail: 'round', ts: .45, mouth: 'lips', eye: 7 }); }, 'slow'],
    ['Cá mái chèo', 'Oarfish', function () { return fishArt({ L: 320, H: 34, p: 1, q: 1.2, c1: '#C9D3DC', c2: '#EEF2F5', tail: 'none', dorsal: 'long', finC: '#E63946', pat: 'spots', pc: '#7D8A96', eye: 7 }); }, 'slow'],
    ['Cá vây tay', 'Coelacanth', function () { return fishArt({ L: 220, H: 80, q: .5, c1: '#2F4A6D', c2: '#4F6D91', tail: 'round', dorsal: 'low', anal: 'low', pect: 'long', pat: 'spots', pc: '#E8ECEF', eye: 8 }); }, 'slow'],
    ['Cá đèn', 'Lanternfish', function () { return fishArt({ L: 170, H: 60, p: 1, q: .8, c1: '#3B4A6B', c2: '#8C9BB8', tail: 'fork', dorsal: 'low', pat: 'dotline', pc: '#B8F2FF', eye: 11 }); }, 'swim'],
    ['Thiên thần biển', 'Sea angel', function () { return seaAngelArt('#CDE8FF'); }, 'jelly'],
    ['Bướm biển', 'Sea butterfly', function () { return seaAngelArt('#FFD6A5', 1); }, 'jelly'],
    ['Heo biển', 'Sea pig', function () { return seaPigArt('#F5B7C5', '#C9607E'); }, 'bottom'],
    ['Táo biển', 'Sea apple', function () { return seaPigArt('#7B3A9A', '#F4D35E', 1); }, 'bottom'],
    ['Sên biển vũ công', 'Spanish dancer', function () { return slugArt('#E63946', '#FFB4A2'); }, 'bottom'],
    ['Thỏ biển', 'Sea hare', function () { return slugArt('#8C6A4F', '#C9A27E'); }, 'bottom'],
    ['Giun dẹp biển', 'Marine flatworm', function () { return slugArt('#2B2D42', '#FFD60A'); }, 'bottom'],
    ['Rồng xanh biển', 'Blue dragon', function () { return slugArt('#2F6FE0', '#BFE3FF'); }, 'float']
  ];

  var pickDlg = document.getElementById('pick-dlg'), picker = document.getElementById('picker'), built = false;
  function addTile(label, art, onPick) {
    var b = document.createElement('button'), em = document.createElement('span'), nm = document.createElement('span');
    b.type = 'button'; b.className = 'pick';
    em.className = 'em'; em.setAttribute('aria-hidden', 'true');
    art.style.maxWidth = '64px'; art.style.maxHeight = '46px'; art.style.width = 'auto'; art.style.height = 'auto';
    em.appendChild(art); nm.textContent = label;
    b.appendChild(em); b.appendChild(nm);
    b.addEventListener('click', function () { onPick(b); });
    picker.appendChild(b);
  }
  function buildPicker() {
    if (built) return; built = true;
    SPECIES.forEach(function (sp) {
      var label = lang === 'en' ? sp[1] : sp[0];
      addTile(label, sp[2](), function (b) {
        var typed = document.getElementById('pname').value.trim();
        dropFish(sp[2](), typed || label, b, pickDlg, sp[3]);
      });
    });
    addTile(lang === 'en' ? 'Surprise fish' : 'Cá bất ngờ', randomFish(), function (b) {
      var typed = document.getElementById('pname').value.trim();
      dropFish(randomFish(), typed || FISH_NAMES[Math.floor(Math.random() * FISH_NAMES.length)], b, pickDlg, 'swim');
    });
  }
  document.getElementById('spawn').addEventListener('click', function () {
    buildPicker();
    document.getElementById('pname').value = '';
    if (typeof pickDlg.showModal === 'function') pickDlg.showModal(); else pickDlg.setAttribute('open', '');
  });

  /* level chart: the same clownfish drawn at every level, so players see what each level looks like */
  function buildLevels() {
    var ol = document.getElementById('levels'); if (!ol) return;
    var sprite = shade(edge(SPECIES[0][2]())), shared = null;
    STAGE_AT.forEach(function (at, s) {
      var fk = { base: sprite, img: sprite, fed: at, id: 'level-chart' };
      if (shared) fk.inner = shared;
      growLook(fk); shared = fk.inner || shared;
      var li = document.createElement('li'), th = document.createElement('span'), c = fk.img;
      th.className = 'th';
      if (s >= 10) {                                /* ranks: draw the glow, lights and crown around the fish */
        var bw = c.width, bh = c.height, px = bw * .28, pt = bh * (s >= 17 ? .65 : .4), pb = bh * .4, cc = document.createElement('canvas');
        cc.width = Math.round(bw + px * 2); cc.height = Math.round(bh + pt + pb);
        var cg = cc.getContext('2d'), gf = { x: px + bw / 2, y: pt + bh / 2, w: bw, h: bh, left: false, ph: 1, id: 'level-chart' };
        glory(cg, gf, s, 1.2, true); cg.drawImage(c, px, pt); glory(cg, gf, s, 1.2, false);
        /* every picture area is the same height so the cards' text lines up; narrow cards shrink it to fit */
        c = cc; c.style.height = Math.min(96, Math.round(24 * sizeOf(at) * cc.height / bh)) + 'px';
      } else c.style.height = Math.round(24 * sizeOf(at)) + 'px';
      c.setAttribute('aria-hidden', 'true');
      if (fk.see < 1) c.style.opacity = fk.see;
      th.appendChild(c); li.appendChild(th);
      [['lvn', TXT.lvl.replace('{n}', s + 1)], ['b', TXT.stages[s]], ['meal', at ? TXT.from.replace('{n}', at) : TXT.start], ['look', TXT.looks[s]], ['look', TXT.eats + TXT.foods[foodTier(s)]]].forEach(function (p) {
        var e = document.createElement(p[0] === 'b' ? 'b' : 'span'); if (p[0] !== 'b') e.className = p[0]; e.textContent = p[1]; li.appendChild(e);
      });
      ol.appendChild(li);
    });
  }
  setTimeout(buildLevels, 400);

  /* sidebar: every creature you can pick, just to look at (anyone can see it) */
  function buildGallery() {
    var ul = document.getElementById('gallery'); if (!ul) return;
    SPECIES.forEach(function (sp) {
      var li = document.createElement('li'), em = document.createElement('span'), nm = document.createElement('span'), art = sp[2]();
      em.className = 'em'; em.setAttribute('aria-hidden', 'true'); em.appendChild(art);
      nm.textContent = lang === 'en' ? sp[1] : sp[0];
      li.appendChild(em); li.appendChild(nm); ul.appendChild(li);
    });
    var n = document.getElementById('gal-n'); if (n) n.textContent = SPECIES.length;
    placeGallery();
  }
  setTimeout(buildGallery, 300);
  /* Screens and accounts differ (teachers also get the wheel), so on wide screens the list goes where it
     keeps the two columns even: in the sidebar under the leaderboard when there is room, else under the tank. */
  function placeGallery() {
    var card = document.querySelector('.gal-card'), list = document.getElementById('gallery');
    var layout = document.querySelector('.layout'), side = document.querySelector('.side'), main = document.querySelector('.main-col');
    if (!card || !list || !layout || !side || !main || !list.children.length) return;
    var keep = list.scrollTop;   /* moving the list must not lose the viewer's place in it */
    if (card.parentNode !== layout) layout.appendChild(card);
    card.classList.add('gal-under'); list.style.maxHeight = '';
    if (window.innerWidth >= 980) evenColumns(card, list, layout, side, main);
    list.scrollTop = keep;
  }
  function evenColumns(card, list, layout, side, main) {
    var unevenUnder = Math.abs(main.offsetHeight + 20 + card.offsetHeight - side.offsetHeight);
    side.appendChild(card); card.classList.remove('gal-under'); list.style.maxHeight = '0px';
    var h = Math.max(170, main.offsetHeight - side.offsetHeight);   /* at least two rows of creatures */
    list.style.maxHeight = h + 'px';
    if (Math.abs(side.offsetHeight - main.offsetHeight) > unevenUnder) {   /* under the tank is more even */
      layout.appendChild(card); card.classList.add('gal-under'); list.style.maxHeight = '';
    }
  }
  var galRaf = 0;
  window.addEventListener('resize', function () { cancelAnimationFrame(galRaf); galRaf = requestAnimationFrame(placeGallery); });

  /* ---------- save picture ---------- */
  document.getElementById('save').addEventListener('click', function () {
    cv.toBlob(function (blob) {
      if (!blob) return;
      var file = new File([blob], TXT.saved, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: 'Pollan' }).catch(function () {});
        return;
      }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = TXT.saved;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    }, 'image/png');
  });

  /* ---------- full screen (classroom TV) ---------- */
  var wrap = document.querySelector('.tank-wrap'), fullBtn = document.getElementById('full');
  if (wrap.requestFullscreen) {
    fullBtn.hidden = false;
    fullBtn.addEventListener('click', function () { wrap.requestFullscreen().catch(function () {}); });
    document.addEventListener('fullscreenchange', function () { setTimeout(resize, 50); });
  }

  /* ---------- class tanks (portal login) ---------- */
  var SB_URL = 'https://tdnhmpcyfnhgbnfgengk.supabase.co';
  var SB_KEY = 'sb_publishable__AwIQp-2I9ihm8pLJ3Lakg_e8Yplq0x'; // public key: the database rules decide what it can see
  var cloud = null;
  /* not logged in: the tank only swims for you to watch; adding, feeding and changing creatures need a login */
  var guest = !savedLogin();
  function packImage(c) {
    var s = toCanvas(c, 240), url = s.toDataURL('image/webp', .85);
    if (url.indexOf('data:image/webp') !== 0) url = s.toDataURL('image/png');
    if (url.length > 150000) { s = toCanvas(c, 160); url = s.toDataURL('image/png'); }
    return url;
  }
  function cloudFish(row, img) {
    var f = makeFish(img, row.name, row.id, row.fed, row.kind, row.head);
    f.cloud = true; f.canDelete = !!cloud.manage; f.born = Date.parse(row.created_at) || Date.now();
    return f;
  }
  function loadLocal() {
    return Promise.all(loadSaved().map(function (s) { return imgFromData(s.img).then(function (i) { return i ? makeFish(i, s.name, s.id, s.fed, s.kind, s.head) : null; }); }))
      .then(function (list) { return list.filter(Boolean); });
  }
  function loadClass(cid) {
    return cloud.sb.from('aquarium_fish').select('id,name,image,created_by,fed,kind,created_at,head').eq('class_id', cid).order('created_at')
      .then(function (r) {
        if (r.error) return [];
        return Promise.all(r.data.map(function (row) { return imgFromData(row.image).then(function (i) { return i ? cloudFish(row, i) : null; }); }));
      }).then(function (list) { return list.filter(Boolean); });
  }
  function show(list) {
    hidePop();
    fish = list;
    if (!fish.length) addStarters();
    updateCount();
  }
  function openClass(cid) {
    cloud.current = cid;
    var t = cloud.tanks.filter(function (x) { return x.id === cid; })[0];
    cloud.manage = !!(t && t.can_manage);
    cloud.pf = null;
    pellets = []; applyEdit();
    if (!cloud.manage) cloud.sb.rpc('parent_feed_status', { c: cid }).then(function (r) {
      if (cloud.current !== cid || !r || r.error || !r.data) return;
      cloud.pf = { allowed: !!r.data.allowed, next: r.data.next_at ? Date.parse(r.data.next_at) || 0 : 0 };
      applyEdit(); setFeedBtn();
    }, function () {});
    try { localStorage.setItem('pollan-tank', cid); } catch (e) {}
    return loadClass(cid).then(function (list) { if (cloud.current === cid) show(list); });
  }
  /* pick up fish added from other phones (e.g. parents at home while the tank is on the classroom screen) */
  function poll() {
    if (!cloud || !cloud.current || document.hidden) return;
    var cid = cloud.current;
    cloud.sb.from('aquarium_fish').select('id,fed,name').eq('class_id', cid).then(function (r) {
      if (r.error || cloud.current !== cid) return;
      var ids = r.data.map(function (x) { return x.id; });
      var fedOf = {}, nameOf = {}; r.data.forEach(function (x) { fedOf[x.id] = x.fed; nameOf[x.id] = x.name; });
      fish.forEach(function (f) { if (f.cloud && nameOf[f.id] && nameOf[f.id] !== f.name) f.name = nameOf[f.id]; });
      fish.forEach(function (f) { if (f.cloud && fedOf[f.id] > f.fed) { f.fed = fedOf[f.id]; sizeFish(f); } });
      var have = {}; fish.forEach(function (f) { if (f.cloud) have[f.id] = 1; });
      fish = fish.filter(function (f) { return !f.cloud || ids.indexOf(f.id) >= 0; });
      var missing = ids.filter(function (id) { return !have[id]; });
      if (!missing.length) { if (!fish.length) addStarters(); updateCount(); return; }
      cloud.sb.from('aquarium_fish').select('id,name,image,created_by,fed,kind,created_at,head').in('id', missing).then(function (r2) {
        if (r2.error || cloud.current !== cid) return;
        Promise.all(r2.data.map(function (row) { return imgFromData(row.image).then(function (i) { return i ? cloudFish(row, i) : null; }); }))
          .then(function (list) {
            list = list.filter(Boolean); if (!list.length) return;
            removeStarters();
            list.forEach(function (f) { f.x = 40 + Math.random() * Math.max(10, W - 80); f.y = 44; f.pulse = 1; fish.push(f); });
            updateCount();
          });
      });
    });
  }
  /* the lucky wheel is a classroom tool: only signed-in teachers (and admins) see it */
  function showWheelForStaff(sb, uid) {
    sb.from('profiles').select('role').eq('id', uid).maybeSingle().then(function (r) {
      var role = r && r.data && r.data.role, card = document.getElementById('wheel-card');
      if (!card || (role !== 'teacher' && role !== 'admin')) return;
      card.hidden = false;
      window.dispatchEvent(new Event('resize'));   /* the wheel sizes itself to its now-visible box */
      placeGallery();
    }, function () {});
  }
  function fetchMyName(sb, uid) {
    try { var c = JSON.parse(localStorage.getItem('pollan-me') || 'null'); if (c && c.id === uid && c.name) return; } catch (e) {}
    sb.from('profiles').select('full_name').eq('id', uid).maybeSingle().then(function (r) {
      var name = r && r.data && r.data.full_name;
      if (!name) return;
      try { localStorage.setItem('pollan-me', JSON.stringify({ id: uid, name: String(name).trim() })); } catch (e) {}
      accountButton(name);
    }, function () {});
  }
  function initCloud() {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem('sb-tdnhmpcyfnhgbnfgengk-auth-token') || 'null'); } catch (e) {}
    if (!saved || !saved.refresh_token) return Promise.resolve(false);
    return import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(function (mod) {
      var sb = mod.createClient(SB_URL, SB_KEY);
      return sb.auth.getSession().then(function (s) {
        var session = s.data && s.data.session;
        if (!session) { accountButton(null, true); return false; }
        showWheelForStaff(sb, session.user.id);
        fetchMyName(sb, session.user.id);
        return sb.rpc('my_tanks').then(function (r) {
          if (r.error || !r.data || !r.data.length) return 'signed-in';
          cloud = { sb: sb, uid: session.user.id, tanks: r.data, current: null, manage: false };
          var sel = document.getElementById('tank-class');
          r.data.forEach(function (t) { var o = document.createElement('option'); o.value = t.id; o.textContent = t.name; sel.appendChild(o); });
          var want = new URLSearchParams(location.search).get('class');
          try { want = want || localStorage.getItem('pollan-tank'); } catch (e) {}
          if (!r.data.some(function (t) { return t.id === want; })) want = r.data[0].id;
          sel.value = want;
          sel.addEventListener('change', function () { openClass(sel.value); });
          document.getElementById('tankbar').hidden = false;
          setInterval(poll, 20000);
          return openClass(want).then(function () { return true; });
        });
      });
    }).catch(function () { return savedLogin() ? 'offline' : false; });   /* no connection: a logged-in person still plays on this device */
  }

  /* ---------- start ---------- */
  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
  applyEdit();
  initCloud().then(function (ok) {
    if (ok === true) return;
    guest = ok === false; applyEdit();
    var note = document.getElementById('login-note');
    if (guest) {
      var lead = note.querySelector('span'), a = note.querySelector('a');
      lead.removeAttribute('data-t'); lead.textContent = TXT.guestNote;
      a.removeAttribute('data-t'); a.textContent = TXT.guestLink;
    }
    if (ok === 'signed-in') {                    /* logged in, but no class tank to show: no "log in" link */
      var link = note.querySelector('a');
      link.textContent = lang === 'en' ? EN.noTankLink : 'Về trang của tôi →';
      link.removeAttribute('data-t');
    }
    note.hidden = false;
    return loadLocal().then(function (list) {
      show(list);
      if (!guest || fish.length) return;
      /* a visitor's empty tank gets a few creatures to watch (they are not saved) */
      var pick = SPECIES.map(function (sp, i) { return i; }).sort(function () { return Math.random() - .5; }).slice(0, 6);
      pick.forEach(function (i) { var c = SPECIES[i][2](); fish.push(makeFish(c, '', 'demo' + i, Math.floor(Math.random() * 60), SPECIES[i][3], headOf(c))); });
      updateCount();
    });
  });
})();

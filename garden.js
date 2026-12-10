/* Pollan word garden: learn English words by Cambridge level. Every new word sows a seed; reviewing it
   at the right time waters it, so it grows into a flower and then a fruit tree. A word that is due for
   review wilts until it is reviewed. Progress is saved to the logged-in account (one account can hold
   up to 6 players, e.g. brothers and sisters). */
(function () {
  'use strict';

  var SB_URL = 'https://tdnhmpcyfnhgbnfgengk.supabase.co';
  var SB_KEY = 'sb_publishable__AwIQp-2I9ihm8pLJ3Lakg_e8Yplq0x'; // public key: the database rules decide what it can see
  var doc = document;
  function $(id) { return doc.getElementById(id); }

  /* ---------- language ---------- */
  var lang = 'vi';
  try { var q = new URLSearchParams(location.search).get('lang'); var s0 = localStorage.getItem('pollan-lang'); lang = (q === 'en' || q === 'vi') ? q : (s0 === 'en' ? 'en' : 'vi'); } catch (e) {}
  var VI = {
    loading: 'Đang tải vườn…', stars: 'sao', streak: 'ngày liên tiếp', goal: 'Hôm nay',
    gateT: 'Vườn từ vựng của riêng bạn', gateD: 'Mỗi từ mới gieo một hạt giống. Ôn đúng lúc là tưới nước: cây lớn lên, ra hoa rồi kết trái. Có 5 khu vườn theo cấp độ Cambridge, từ Starters đến PET.',
    gateNote: 'Đăng nhập bằng tài khoản của trung tâm để chơi. Một tài khoản phụ huynh có thể thêm tối đa 6 người chơi, mỗi bé một tên.',
    gateBtn: 'Đăng nhập để chơi',
    waitT: 'Tài khoản đang chờ duyệt', waitD: 'Trung tâm sẽ duyệt tài khoản của bạn sớm. Sau khi được duyệt, bạn có thể vào chơi vườn từ vựng.',
    errT: 'Chưa tải được vườn', errD: 'Kiểm tra kết nối mạng rồi thử lại.', retry: 'Thử lại',
    whoT: 'Ai đang chơi?', whoD: 'Chọn tên của bạn. Mỗi người chơi có khu vườn riêng.', whoFirst: 'Nhập tên người chơi đầu tiên (ví dụ tên của bé).',
    namePh: 'Tên người chơi', add: 'Thêm người chơi', edit: 'Sửa danh sách', editDone: 'Xong', del: 'Xoá {name}',
    delAsk: 'Xoá người chơi “{name}” và cả khu vườn của bạn ấy? Không thể hoàn tác.', full: 'Mỗi tài khoản có tối đa 6 người chơi.',
    saveErr: 'Chưa lưu được. Kiểm tra mạng rồi thử lại.', switchP: 'Đổi người chơi',
    review: 'Tưới cây', reviewN: '{n} cây cần tưới', reviewNone: 'Chưa có cây nào cần tưới',
    learn: 'Gieo 5 từ mới', learnIn: 'Khu {zone}: {topic}', allDone: 'Bạn đã gieo hết các từ!',
    zone: 'Khu {n}', planted: '{n}/{t} từ đã gieo', bedDue: '{n} cần tưới', bedOf: '{n}/10',
    tagNew: 'Chưa gieo', tagDue: 'Cần tưới', tagGrow: 'Đang lớn', tagDone: 'Đã thuộc',
    learnTopic: 'Gieo từ mới trong vườn này', reviewTopic: 'Tưới cây trong vườn này', practice: 'Luyện lại vườn này',
    close: 'Đóng', listen: 'Nghe', next: 'Tiếp', start: 'Bắt đầu luyện', newWord: 'Từ mới {i}/{n}',
    askMeaning: 'Nghĩa của từ này là gì?', askWord: 'Từ tiếng Anh nào có nghĩa là', askListen: 'Bạn nghe thấy từ nào?', askSpell: 'Xếp chữ thành từ tiếng Anh',
    playAgain: 'Nghe lại', clearSpell: 'Xoá hết',
    right: 'Đúng rồi!', rightStar: 'Đúng rồi! +1 sao', wrong: 'Chưa đúng', answer: 'Đáp án: {en} – {vi}',
    stopLearn: 'Dừng bài học? Những từ chưa học xong sẽ chưa được gieo.',
    doneLearnT: 'Bạn đã gieo {n} hạt giống mới!', doneLearnD: 'Ngày mai quay lại tưới cây để chúng lớn lên nhé.',
    doneReviewT: 'Tưới xong {n} cây!', doneReviewD: 'Đúng {r}/{n} từ. Cây nào trả lời đúng sẽ lớn thêm.',
    donePracticeT: 'Luyện xong!', donePracticeD: 'Đúng {r}/{n} từ.',
    starsWon: '+{n} sao', back: 'Về vườn', goalDone: 'Hoàn thành mục tiêu hôm nay!'
  };
  var EN = {
    loading: 'Loading the garden…', stars: 'stars', streak: 'day streak', goal: 'Today',
    gateT: 'Your own word garden', gateD: 'Every new word sows a seed. Reviewing it at the right time waters it: it grows, flowers and then bears fruit. There are 5 gardens, one for each Cambridge level from Starters to PET.',
    gateNote: 'Log in with your centre account to play. A parent account can add up to 6 players, one for each child.',
    gateBtn: 'Log in to play',
    waitT: 'Your account is waiting for approval', waitD: 'The centre will approve your account soon. After that you can play the word garden.',
    errT: 'Could not load the garden', errD: 'Check your connection and try again.', retry: 'Try again',
    whoT: 'Who is playing?', whoD: 'Pick your name. Every player has their own garden.', whoFirst: 'Type the first player\'s name (for example your child\'s name).',
    namePh: 'Player name', add: 'Add player', edit: 'Edit list', editDone: 'Done', del: 'Remove {name}',
    delAsk: 'Remove the player “{name}” and their whole garden? This cannot be undone.', full: 'An account can have up to 6 players.',
    saveErr: 'Not saved yet. Check your connection and try again.', switchP: 'Change player',
    review: 'Water plants', reviewN: '{n} plants need water', reviewNone: 'No plants need water yet',
    learn: 'Sow 5 new words', learnIn: 'Garden {zone}: {topic}', allDone: 'You have sown every word!',
    zone: 'Garden {n}', planted: '{n}/{t} words sown', bedDue: '{n} need water', bedOf: '{n}/10',
    tagNew: 'Not sown', tagDue: 'Needs water', tagGrow: 'Growing', tagDone: 'Learnt',
    learnTopic: 'Sow new words in this bed', reviewTopic: 'Water this bed', practice: 'Practise this bed',
    close: 'Close', listen: 'Listen', next: 'Next', start: 'Start practising', newWord: 'New word {i}/{n}',
    askMeaning: 'What does this word mean?', askWord: 'Which English word means', askListen: 'Which word do you hear?', askSpell: 'Put the letters in order',
    playAgain: 'Play again', clearSpell: 'Clear',
    right: 'Correct!', rightStar: 'Correct! +1 star', wrong: 'Not quite', answer: 'Answer: {en} – {vi}',
    stopLearn: 'Stop the lesson? Words you have not finished will not be sown.',
    doneLearnT: 'You sowed {n} new seeds!', doneLearnD: 'Come back tomorrow to water them so they grow.',
    doneReviewT: 'You watered {n} plants!', doneReviewD: '{r}/{n} correct. Every correct word grows a little more.',
    donePracticeT: 'Practice finished!', donePracticeD: '{r}/{n} correct.',
    starsWon: '+{n} stars', back: 'Back to the garden', goalDone: 'Today\'s goal reached!'
  };
  var EN_STATIC = {
    title: 'Word garden', lead: 'Every new word you learn sows a seed. Reviewing it at the right time waters it: the plant grows, flowers and bears fruit. Forget to review and it wilts.',
    loading: 'Loading the garden…', brandSub: 'English centre', navAbout: 'About', navProgrammes: 'Programmes', navApproach: 'Our approach',
    navActivities: 'Activities', navAdmissions: 'Admissions', navGames: 'Games', navContact: 'Contact', langLabel: 'Language', login: 'Log in', menuOpen: 'Open menu'
  };
  var TX = lang === 'en' ? EN : VI;
  function t(k, v) {
    var s = TX[k] != null ? TX[k] : k;
    if (v) Object.keys(v).forEach(function (n) { s = s.split('{' + n + '}').join(v[n]); });
    return s;
  }
  if (lang === 'en') {
    doc.documentElement.lang = 'en';
    doc.title = 'Word garden | Pollan Academy';
    doc.querySelectorAll('[data-t]').forEach(function (el) { var k = el.getAttribute('data-t'); if (EN_STATIC[k]) el.textContent = EN_STATIC[k]; });
    var mn = $('main-nav'); if (mn) mn.setAttribute('aria-label', 'Main');
  }

  /* ---------- the site header: language switch, phone menu, the logged-in name ---------- */
  function savedLogin() {
    try { var v = JSON.parse(localStorage.getItem('sb-tdnhmpcyfnhgbnfgengk-auth-token') || 'null'); return v && v.refresh_token ? v : null; } catch (e) { return null; }
  }
  function accountButton(name, out) {
    var label = doc.querySelector('.site-header .login-btn [data-t="login"], .site-header .login-btn .acct');
    if (!label) return;
    var btn = label.parentNode;
    if (out) {
      label.className = ''; label.setAttribute('data-t', 'login');
      label.textContent = lang === 'en' ? 'Log in' : 'Đăng nhập';
      btn.classList.remove('is-logged-in'); btn.removeAttribute('title');
      return;
    }
    var saved = savedLogin(); if (!saved) return;
    var uid = saved.user && saved.user.id;
    if (!name) { try { var c = JSON.parse(localStorage.getItem('pollan-me') || 'null'); if (c && c.id === uid) name = c.name; } catch (e) {} }
    label.removeAttribute('data-t'); label.className = 'acct'; btn.classList.add('is-logged-in');
    name = String(name || '').trim();
    if (!name) { label.textContent = lang === 'en' ? 'My account' : 'Tài khoản'; return; }
    var words = name.split(/\s+/);
    label.textContent = words.length > 2 ? words.slice(-2).join(' ') : name;
    label.classList.add('login-name'); btn.title = name;
  }
  (function () {
    doc.querySelectorAll('.site-header .lang-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
      b.addEventListener('click', function () {
        if (b.dataset.lang === lang) return;
        try { localStorage.setItem('pollan-lang', b.dataset.lang); } catch (e) {}
        var u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.href);
      });
    });
    accountButton();
    var nav = $('main-nav'), toggle = doc.querySelector('.menu-toggle');
    if (!nav || !toggle) return;
    var label = toggle.querySelector('.visually-hidden');
    function setMenu(open, back) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      doc.body.classList.toggle('nav-open', open);
      label.textContent = lang === 'en' ? (open ? 'Close menu' : 'Open menu') : (open ? 'Đóng menu' : 'Mở menu');
      if (open) { var a = nav.querySelector('a'); if (a) a.focus({ preventScroll: true }); } else if (back) toggle.focus();
    }
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a') && nav.classList.contains('is-open')) setMenu(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, true); });
    window.matchMedia('(min-width: 1081px)').addEventListener('change', function (mq) { if (mq.matches && nav.classList.contains('is-open')) setMenu(false); });
  })();

  /* ---------- small helpers ---------- */
  function h(tag, attrs, kids) {
    var el = doc.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;              /* only ever our own SVG markup */
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return el;
  }
  function hash(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return dayStr(new Date()); }
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return dayStr(d); }
  var ICON = {
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    speak: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.6 5.5 6 .7-4.4 4.1 1.2 5.9L12 16.5l-5.4 2.9 1.2-5.9L3.4 9.4l6-.7z" fill="#FFC531" stroke="#E0A100" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c-4 0-6.5-2.6-6.5-6 0-3.2 2.3-5 3.6-7.6.4 1.6 1.3 2.6 2.4 3.1C11.6 7.6 12.4 5 15 3c-.3 3 3.5 5.3 3.5 10.5 0 4.6-2.7 7.5-6.5 7.5z" fill="#FF8A3D" stroke="#E2621B" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    can: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10h10v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 12l5-4M8 10V7a2 2 0 0 1 4 0v3"/></svg>',
    seed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20v-7"/><path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/></svg>'
  };

  /* ---------- speech: the device reads the English word aloud ---------- */
  var canSpeak = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
  var voice = null;
  function pickVoice() {
    if (!canSpeak) return;
    var vs = speechSynthesis.getVoices() || [];
    voice = vs.filter(function (v) { return /^en[-_]GB/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en[-_]US/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
  }
  if (canSpeak) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {} }
  function speak(text) {
    if (!canSpeak) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = voice ? voice.lang : 'en-GB'; if (voice) u.voice = voice; u.rate = .85;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function speakBtn(text, cls) {
    if (!canSpeak) return null;
    return h('button', { type: 'button', 'class': cls || 'speak', 'aria-label': t('listen') + ': ' + text, html: ICON.speak, onclick: function (e) { e.stopPropagation(); speak(text); } });
  }

  /* ---------- the words ---------- */
  var LEVELS = [['starters', 'Starters'], ['movers', 'Movers'], ['flyers', 'Flyers'], ['ket', 'KET'], ['pet', 'PET']];
  var ZONES = LEVELS.map(function (l) { return { id: l[0], name: l[1], beds: [] }; });
  var WORD = {}, ALL = [];
  (window.POLLAN_WORDS || []).forEach(function (g) {
    var zi = -1; LEVELS.forEach(function (l, i) { if (l[0] === g.level) zi = i; });
    if (zi < 0) return;
    var bed = { zone: zi, index: ZONES[zi].beds.length, en: g.topic[0], vi: g.topic[1], words: [] };
    g.words.forEach(function (w) {
      var id = g.level + ':' + String(w[0]).toLowerCase();
      if (WORD[id]) return;
      var o = { id: id, en: w[0], vi: w[1], ex: w[2] || '', zone: zi, bed: bed };
      WORD[id] = o; bed.words.push(o); ALL.push(o);
    });
    ZONES[zi].beds.push(bed);
  });
  function bedName(b) { return lang === 'en' ? b.en : b.vi; }
  function spellable(w) { return /^[a-z]{3,10}$/.test(w.en); }

  /* ---------- state ---------- */
  var sb = null, uid = null, players = [], me = null, prog = {}, app = $('app');
  var INTERVAL = [0, 1, 3, 7, 14, 30, 60, 120, 240];   /* days until the next watering, by growth level 1-8 */
  var GOAL = 20;                                         /* correct answers a day */
  function st(w) { return prog[w.id] || null; }
  function isDue(p) { return !!p && p.due_on <= today(); }
  function stageOf(p) { return p ? Math.max(1, Math.min(6, p.box)) : 0; }
  function dueList() { return ALL.filter(function (w) { return isDue(st(w)); }).sort(function (a, b) { return st(a).due_on < st(b).due_on ? -1 : st(a).due_on > st(b).due_on ? 1 : 0; }); }
  function local(k, v) {
    var key = 'pollan-garden-' + k + (me ? '-' + me.id : '');
    try { if (v === undefined) return localStorage.getItem(key); localStorage.setItem(key, v); } catch (e) { return null; }
  }
  function goalCount() { var g = (local('goal') || '').split('|'); return g[0] === today() ? +g[1] || 0 : 0; }
  function addGoal() { local('goal', today() + '|' + (goalCount() + 1)); }

  /* ---------- drawing the plants ---------- */
  var FLOWER = ['#FF6B8A', '#FFB020', '#9B6BFF', '#FF7A45', '#F25C9B', '#4FA3FF', '#FFD84D', '#E8505B'];
  function plantSVG(x, y, stage, col, wilt, seed) {
    var leaf = wilt ? '#C9A64B' : '#3FA34D', leaf2 = wilt ? '#B8923C' : '#2E8B3E', stem = wilt ? '#A88B45' : '#2E8B3E';
    var delay = -((seed % 40) / 10).toFixed(1) + 's';
    var out = '<g class="' + (wilt ? '' : 'sway') + '" style="animation-delay:' + delay + '">';
    var tilt = wilt ? ' transform="rotate(28 ' + x + ' ' + y + ')"' : '';
    function lf(cx, cy, rx, ry, rot, c) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')" fill="' + c + '"/>'; }
    if (stage === 0) {
      out = '<ellipse cx="' + x + '" cy="' + (y - 1) + '" rx="7" ry="3" fill="#6E4429" opacity=".55"/>';
      return out;
    }
    if (stage <= 3) {
      var hgt = [0, 8, 14, 20][stage];
      out += '<g' + tilt + '><path d="M' + x + ' ' + y + 'v-' + hgt + '" stroke="' + stem + '" stroke-width="2.4" stroke-linecap="round"/>';
      out += lf(x - 4, y - hgt + 1, 4.5, 2.4, -30, leaf) + lf(x + 4, y - hgt + 1, 4.5, 2.4, 30, leaf2);
      if (stage >= 2) out += lf(x - 5, y - hgt * .45, 5, 2.6, -25, leaf2) + lf(x + 5, y - hgt * .5, 5, 2.6, 25, leaf);
      if (stage === 3) out += lf(x - 6, y - hgt * .2, 5.5, 2.8, -15, leaf) + lf(x + 6, y - hgt * .15, 5.5, 2.8, 15, leaf2);
      out += '</g>';
    } else if (stage <= 5) {
      var hh = stage === 4 ? 22 : 26, petal = wilt ? '#D9C7A3' : col;
      out += '<g' + tilt + '><path d="M' + x + ' ' + y + 'v-' + hh + '" stroke="' + stem + '" stroke-width="2.6" stroke-linecap="round"/>';
      out += lf(x - 6, y - hh * .35, 6, 2.8, -25, leaf) + lf(x + 6, y - hh * .5, 6, 2.8, 25, leaf2) + lf(x - 5, y - hh * .7, 5, 2.4, -30, leaf2);
      var fy = y - hh;
      if (stage === 4) out += '<ellipse cx="' + x + '" cy="' + (fy - 3) + '" rx="4" ry="5.5" fill="' + petal + '"/><path d="M' + (x - 4) + ' ' + (fy) + 'q4 3 8 0" fill="' + leaf + '"/>';
      else {
        for (var k = 0; k < 6; k++) { var a = k * Math.PI / 3; out += '<circle cx="' + (x + Math.cos(a) * 5.2).toFixed(1) + '" cy="' + (fy + Math.sin(a) * 5.2).toFixed(1) + '" r="3.8" fill="' + petal + '"/>'; }
        out += '<circle cx="' + x + '" cy="' + fy + '" r="3.2" fill="' + (wilt ? '#BFA76E' : '#FFD84D') + '"/>';
      }
      out += '</g>';
    } else {
      /* learnt: a little fruit tree */
      var fc = wilt ? '#C9A64B' : '#2E9E48', fr = wilt ? '#C8A878' : col;
      out += '<g' + tilt + '><path d="M' + x + ' ' + y + 'v-16" stroke="#7A4E2D" stroke-width="4" stroke-linecap="round"/>';
      out += '<circle cx="' + x + '" cy="' + (y - 24) + '" r="12" fill="' + fc + '"/><circle cx="' + (x - 8) + '" cy="' + (y - 18) + '" r="7.5" fill="' + fc + '"/><circle cx="' + (x + 8) + '" cy="' + (y - 18) + '" r="7.5" fill="' + fc + '"/>';
      out += '<circle cx="' + (x - 5) + '" cy="' + (y - 26) + '" r="2.6" fill="' + fr + '"/><circle cx="' + (x + 5) + '" cy="' + (y - 21) + '" r="2.6" fill="' + fr + '"/><circle cx="' + (x - 7) + '" cy="' + (y - 16) + '" r="2.6" fill="' + fr + '"/><circle cx="' + (x + 2) + '" cy="' + (y - 31) + '" r="2.4" fill="' + fr + '"/></g>';
    }
    out += '</g>';
    if (wilt) out += '<path d="M' + (x + 9) + ' ' + (y - 34) + 'c-2.6 3.2-3.6 4.8-3.6 6.2a3.6 3.6 0 0 0 7.2 0c0-1.4-1-3-3.6-6.2z" fill="#4FA3FF" stroke="#fff" stroke-width="1"/>';
    return out;
  }
  /* one bed: two rows of soil with five plants each */
  function bedSVG(bed, demo) {
    var out = '<svg viewBox="0 0 200 118" aria-hidden="true">';
    out += '<rect x="6" y="54" width="188" height="20" rx="10" fill="#8B5A3C"/><rect x="6" y="88" width="188" height="22" rx="11" fill="#9A6644"/>';
    out += '<path d="M18 64h164M18 99h164" stroke="#7A4C31" stroke-width="2" stroke-dasharray="6 8" stroke-linecap="round"/>';
    var butterfly = false;
    for (var i = 0; i < 10; i++) {
      var w = bed.words[i]; if (!w) continue;
      var p = demo ? demo[i] : st(w), x = 24 + (i % 5) * 38, y = i < 5 ? 62 : 97, sd = hash(w.id);
      var stage = p ? stageOf(p) : 0, wilt = !demo && isDue(p);
      if (stage >= 5 && !wilt) butterfly = true;
      out += plantSVG(x, y, stage, FLOWER[sd % FLOWER.length], wilt, sd);
    }
    if (butterfly) out += '<g class="flutter"><path d="M150 22c-6-6-12-2-8 4 3 4 8 2 8-4zm0 0c6-6 12-2 8 4-3 4-8 2-8-4z" fill="#FF9F43"/><path d="M150 20v8" stroke="#5A3A1E" stroke-width="1.2"/></g>';
    return out + '</svg>';
  }

  /* ---------- screens ---------- */
  function screen(nodes) { app.textContent = ''; nodes.forEach(function (n) { if (n) app.appendChild(n); }); }

  function showGate() {
    var demoBed = ZONES[0].beds[0];
    var art = h('div', { 'class': 'gate-art', html: demoBed ? bedSVG(demoBed, [{ box: 6 }, { box: 5 }, { box: 4 }, { box: 3 }, { box: 2 }, { box: 5 }, { box: 1 }, { box: 6 }, { box: 2 }, null]) : '' });
    screen([h('section', { 'class': 'card gate' }, [
      h('div', null, [
        h('h2', { text: t('gateT') }), h('p', { text: t('gateD') }), h('p', { text: t('gateNote') }),
        h('a', { 'class': 'btn btn-primary', href: 'portal.html', text: t('gateBtn') })
      ]), art
    ])]);
  }
  function showMessage(title, text, retry) {
    screen([h('section', { 'class': 'card' }, [
      h('h2', { text: title, style: 'margin:0 0 .5rem' }), h('p', { text: text, style: 'margin:0 0 1rem;color:var(--muted)' }),
      retry ? h('button', { 'class': 'btn btn-primary', type: 'button', text: t('retry'), onclick: function () { location.reload(); } }) : null
    ])]);
  }
  function avatar(name) {
    var cols = ['#1A7D3D', '#1F6FB2', '#B4530A', '#8B3FD1', '#C21F5B', '#0E7C7B'];
    return h('span', { 'class': 'av', style: 'background:' + cols[hash(name) % cols.length], text: (String(name).trim()[0] || '?').toUpperCase() });
  }

  /* who is playing */
  function showWho() {
    var editing = false, err = h('p', { 'class': 'err', role: 'alert', hidden: true });
    var list = h('ul', { 'class': 'chips' });
    function drawList() {
      list.textContent = '';
      players.forEach(function (p) {
        list.appendChild(h('li', null, [h('button', {
          type: 'button', 'class': 'chip', 'aria-label': editing ? t('del', { name: p.name }) : null,
          onclick: function () {
            if (!editing) return choose(p);
            if (!confirm(t('delAsk', { name: p.name }))) return;
            sb.from('word_players').delete().eq('id', p.id).then(function (r) {
              if (r.error) { err.textContent = t('saveErr'); err.hidden = false; return; }
              players = players.filter(function (x) { return x.id !== p.id; }); drawList();
            });
          }
        }, [avatar(p.name), p.name, editing ? h('span', { 'aria-hidden': 'true', style: 'color:#B3261E;font-size:1.2rem;margin-left:.2rem', text: '×' }) : null])]));
      });
      editBtn.hidden = !players.length; editBtn.textContent = editing ? t('editDone') : t('edit');
      form.hidden = players.length >= 6;
    }
    var input = h('input', { type: 'text', maxlength: '30', placeholder: t('namePh'), 'aria-label': t('namePh'), autocomplete: 'off' });
    var addBtn = h('button', { 'class': 'btn btn-primary', type: 'submit', text: t('add') });
    var form = h('form', { 'class': 'add-row', onsubmit: function (e) {
      e.preventDefault();
      var name = input.value.trim(); if (!name) { input.focus(); return; }
      if (players.length >= 6) { err.textContent = t('full'); err.hidden = false; return; }
      addBtn.disabled = true; err.hidden = true;
      sb.from('word_players').insert({ name: name }).select('*').single().then(function (r) {
        addBtn.disabled = false;
        if (r.error || !r.data) { err.textContent = /too many/.test((r.error && r.error.message) || '') ? t('full') : t('saveErr'); err.hidden = false; return; }
        players.push(r.data); input.value = '';
        choose(r.data);
      });
    } }, [input, addBtn]);
    var editBtn = h('button', { 'class': 'btn btn-ghost', type: 'button', style: 'margin-top:1rem', onclick: function () { editing = !editing; drawList(); } });
    screen([h('section', { 'class': 'card who' }, [
      h('h2', { text: t('whoT') }), h('p', { text: players.length ? t('whoD') : t('whoFirst') }),
      list, form, err, editBtn
    ])]);
    drawList();
    if (!players.length) input.focus();
  }
  function choose(p) {
    me = p;
    try { localStorage.setItem('pollan-garden-player', p.id); } catch (e) {}
    screen([h('p', { 'class': 'loading', text: t('loading') })]);
    loadProgress().then(showGarden, function () { showMessage(t('errT'), t('errD'), true); });
  }
  function loadProgress() {
    prog = {};
    function page(from) {
      return sb.from('word_progress').select('word_id,box,due_on,learned_on,wrong').eq('player_id', me.id).range(from, from + 999).then(function (r) {
        if (r.error) throw r.error;
        r.data.forEach(function (row) { prog[row.word_id] = row; });
        if (r.data.length === 1000) return page(from + 1000);
      });
    }
    return page(0);
  }

  /* the garden */
  var lastBed = null;
  function nextBed() {
    var want = local('bed'), b = null;
    if (want) ZONES.forEach(function (z) { z.beds.forEach(function (x) { if (x.zone + ':' + x.index === want) b = x; }); });
    function open(x) { return x && x.words.some(function (w) { return !st(w); }); }
    if (open(b)) return b;
    var start = b ? b.zone : 0;
    for (var zi = start; zi < ZONES.length; zi++) for (var i = 0; i < ZONES[zi].beds.length; i++) if (open(ZONES[zi].beds[i])) return ZONES[zi].beds[i];
    for (zi = 0; zi < start; zi++) for (i = 0; i < ZONES[zi].beds.length; i++) if (open(ZONES[zi].beds[i])) return ZONES[zi].beds[i];
    return null;
  }
  function ring(done) {
    var f = Math.min(1, done / GOAL), c = 2 * Math.PI * 14;
    return '<svg class="goal-ring" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14" fill="none" stroke="#D7EEDD" stroke-width="5"/><circle cx="17" cy="17" r="14" fill="none" stroke="#1A7D3D" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg>';
  }
  function showGarden() {
    var due = dueList(), nb = nextBed(), done = goalCount();
    var bar = h('div', { 'class': 'bar' }, [
      h('button', { type: 'button', 'class': 'me', 'aria-label': t('switchP') + ' (' + me.name + ')', onclick: showWho }, [avatar(me.name), me.name]),
      h('span', { 'class': 'stat', title: t('stars') }, [h('span', { html: ICON.star, style: 'display:inline-flex' }), String(me.pearls || 0), h('span', { 'class': 'visually-hidden', text: t('stars') })]),
      h('span', { 'class': 'stat', title: t('streak') }, [h('span', { html: ICON.flame, style: 'display:inline-flex' }), String(liveStreak()), h('span', { style: 'font-weight:500;color:var(--muted)', text: t('streak') })]),
      h('span', { 'class': 'goal', title: done >= GOAL ? t('goalDone') : null }, [h('span', { html: ring(done), style: 'display:inline-flex' }), t('goal') + ': ' + Math.min(done, GOAL) + '/' + GOAL])
    ]);
    var actions = h('div', { 'class': 'actions' }, [
      h('button', { type: 'button', 'class': 'btn btn-sea', disabled: !due.length, onclick: function () { startReview(due.slice(0, 15), 'review'); } },
        [h('span', { html: ICON.can, style: 'display:inline-flex' }), t('review'), h('small', { text: due.length ? t('reviewN', { n: due.length }) : t('reviewNone') })]),
      h('button', { type: 'button', 'class': 'btn btn-primary', disabled: !nb, onclick: function () { if (nb) startLearn(nb); } },
        [h('span', { html: ICON.seed, style: 'display:inline-flex' }), t('learn'), h('small', { text: nb ? t('learnIn', { zone: nb.zone + 1, topic: bedName(nb) }) : t('allDone') })])
    ]);
    var zones = h('div', { 'class': 'zones' }, ZONES.map(function (z, zi) {
      var total = 0, sown = 0;
      z.beds.forEach(function (b) { b.words.forEach(function (w) { total++; if (st(w)) sown++; }); });
      return h('section', { 'class': 'zone', 'data-z': String(zi), 'aria-labelledby': 'zone-' + zi }, [
        h('div', { 'class': 'zone-head' }, [
          h('h2', { id: 'zone-' + zi }, [h('span', { text: t('zone', { n: zi + 1 }) }), ' ', z.name]),
          h('p', { text: t('planted', { n: sown, t: total }) })
        ]),
        h('div', { 'class': 'beds' }, z.beds.map(function (b) {
          var dueN = b.words.filter(function (w) { return isDue(st(w)); }).length, sownN = b.words.filter(function (w) { return !!st(w); }).length;
          return h('button', { type: 'button', 'class': 'bed' + (dueN ? ' due' : ''), onclick: function () { openBed(b); },
            'aria-label': bedName(b) + ', ' + (dueN ? t('bedDue', { n: dueN }) : t('bedOf', { n: sownN })) }, [
            h('span', { html: bedSVG(b), style: 'display:block' }),
            h('span', { 'class': 'bed-name' }, [h('span', { text: bedName(b) }), h('small', { text: dueN ? t('bedDue', { n: dueN }) : t('bedOf', { n: sownN }) })])
          ]);
        }))
      ]);
    }));
    screen([bar, actions, zones, saveNote]);
  }
  function liveStreak() {
    if (!me.last_play) return 0;
    return me.last_play >= addDays(-1) ? (me.streak || 0) : 0;
  }

  /* one bed's word list */
  var sheet = $('sheet');
  function openDialog(d) { if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else d.setAttribute('open', ''); }
  function closeDialog(d) { if (typeof d.close === 'function' && d.open) d.close(); else d.removeAttribute('open'); }
  function openBed(b) {
    lastBed = b;
    var due = b.words.filter(function (w) { return isDue(st(w)); }), fresh = b.words.filter(function (w) { return !st(w); }), sown = b.words.filter(function (w) { return !!st(w); });
    sheet.textContent = '';
    sheet.appendChild(h('div', { 'class': 'sheet' }, [
      h('div', { 'class': 'sheet-head' }, [
        h('div', null, [h('h3', { id: 'sheet-title', text: bedName(b) }), h('p', { text: t('zone', { n: b.zone + 1 }) + ' · ' + ZONES[b.zone].name })]),
        h('button', { type: 'button', 'class': 'icon-btn', 'aria-label': t('close'), html: ICON.close, onclick: function () { closeDialog(sheet); } })
      ]),
      h('ul', { 'class': 'wlist' }, b.words.map(function (w) {
        var p = st(w), tag = !p ? ['', t('tagNew')] : isDue(p) ? ['due', t('tagDue')] : p.box >= 6 ? ['done', t('tagDone')] : ['grow', t('tagGrow')];
        return h('li', null, [speakBtn(w.en, 'say'), h('span', null, [h('span', { 'class': 'en', text: w.en }), ' ', h('span', { 'class': 'vi', text: '· ' + w.vi })]), h('span', { 'class': 'tag ' + tag[0], text: tag[1] })]);
      })),
      h('div', { style: 'display:grid;gap:.6rem' }, [
        fresh.length ? h('button', { type: 'button', 'class': 'btn btn-primary', onclick: function () { closeDialog(sheet); startLearn(b); } }, [h('span', { html: ICON.seed, style: 'display:inline-flex' }), t('learnTopic')]) : null,
        due.length ? h('button', { type: 'button', 'class': 'btn btn-sea', onclick: function () { closeDialog(sheet); startReview(due, 'review'); } }, [h('span', { html: ICON.can, style: 'display:inline-flex' }), t('reviewTopic')]) : null,
        !due.length && sown.length ? h('button', { type: 'button', 'class': 'btn btn-ghost', onclick: function () { closeDialog(sheet); startReview(shuffle(sown), 'practice'); } }, [t('practice')]) : null
      ])
    ]));
    openDialog(sheet);
  }

  /* ---------- lessons and reviews ---------- */
  var dlg = $('player'), S = null;
  function others(w, n, key) {
    var pool = ALL.filter(function (x) { return x !== w && x.zone === w.zone && x[key].toLowerCase() !== w[key].toLowerCase(); });
    var near = shuffle(pool.filter(function (x) { return x.bed === w.bed; })), far = shuffle(pool.filter(function (x) { return x.bed !== w.bed; }));
    var out = [], seen = {}; seen[w[key].toLowerCase()] = 1;
    near.slice(0, 2).concat(far).forEach(function (x) { var k = x[key].toLowerCase(); if (out.length < n && !seen[k]) { seen[k] = 1; out.push(x); } });
    return out;
  }
  function startLearn(bed) {
    local('bed', bed.zone + ':' + bed.index);
    var words = bed.words.filter(function (w) { return !st(w); }).slice(0, 5);
    if (!words.length) return;
    var q1 = shuffle(words).map(function (w) { return { w: w, type: 'meaning' }; });
    var q2 = shuffle(words).map(function (w) { return { w: w, type: spellable(w) ? 'spell' : canSpeak ? 'listen' : 'word' }; });
    S = { mode: 'learn', words: words, cards: words.slice(), queue: q1.concat(q2), done: 0, total: q1.length + q2.length, right: 0, stars: 0, passed: {}, misses: {} };
    openDialog(dlg); nextStep();
  }
  function startReview(words, mode) {
    if (!words.length) return;
    var queue = words.map(function (w) {
      var p = st(w), box = p ? p.box : 1, types;
      if (box <= 1) types = ['meaning', 'word'];
      else if (box === 2) types = canSpeak ? ['word', 'listen'] : ['word', 'meaning'];
      else types = spellable(w) ? (canSpeak ? ['listen', 'spell'] : ['spell', 'word']) : (canSpeak ? ['listen', 'word'] : ['word', 'meaning']);
      return { w: w, type: types[Math.floor(Math.random() * types.length)] };
    });
    S = { mode: mode, words: words, cards: [], queue: queue, done: 0, total: queue.length, right: 0, stars: 0, firstTry: {}, retried: {} };
    openDialog(dlg); nextStep();
  }
  function frame(kids) {
    dlg.textContent = '';
    var pct = S.total ? Math.round(100 * S.done / S.total) : 0;
    dlg.appendChild(h('div', { 'class': 'play' }, [
      h('div', { 'class': 'play-top' }, [
        h('button', { type: 'button', 'class': 'icon-btn', 'aria-label': t('close'), html: ICON.close, onclick: quit }),
        h('div', { 'class': 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct) }, [h('i', { style: 'width:' + pct + '%' })])
      ])
    ].concat(kids)));
  }
  function quit() {
    if (S && S.mode === 'learn' && !S.finished && !confirm(t('stopLearn'))) return;
    S = null; closeDialog(dlg); flush(); showGarden();
  }
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); quit(); });

  function nextStep() {
    if (S.cards.length) return showCard(S.cards.shift());
    if (!S.queue.length) return finish();
    var item = S.queue.shift();
    ({ meaning: askMeaning, word: askWord, listen: askListen, spell: askSpell })[item.type](item);
  }
  function exampleNode(w) {
    var ex = w.ex, i = ex.toLowerCase().indexOf(w.en.toLowerCase());
    if (i < 0) return h('p', { 'class': 'example', text: ex });
    return h('p', { 'class': 'example' }, [ex.slice(0, i), h('b', { text: ex.slice(i, i + w.en.length) }), ex.slice(i + w.en.length)]);
  }
  function showCard(w) {
    var n = S.words.length, i = n - S.cards.length;
    frame([h('div', { 'class': 'flash' }, [
      h('p', { 'class': 'kicker', text: t('newWord', { i: i, n: n }) }),
      h('p', { 'class': 'word' }, [w.en, speakBtn(w.en)]),
      h('p', { 'class': 'meaning', text: w.vi }),
      w.ex ? exampleNode(w) : null,
      h('button', { type: 'button', 'class': 'btn btn-primary', text: S.cards.length ? t('next') : t('start'), onclick: nextStep })
    ])]);
    speak(w.en);
    var b = dlg.querySelector('.flash .btn'); if (b) b.focus();
  }
  function choiceQuestion(item, ask, prompt, options, correct, label) {
    var fb = h('div', { 'aria-live': 'polite' });
    var opts = h('div', { 'class': 'opts' }, options.map(function (o) {
      return h('button', { type: 'button', 'class': 'opt', text: label(o), onclick: function () {
        opts.querySelectorAll('.opt').forEach(function (b) { b.disabled = true; });
        var ok = o === correct;
        this.classList.add(ok ? 'right' : 'wrong');
        if (!ok) opts.querySelectorAll('.opt').forEach(function (b, k) { if (options[k] === correct) b.classList.add('right'); });
        answered(item, ok, fb);
      } });
    }));
    frame([h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: ask })].concat(prompt)), opts, fb]);
    var f = opts.querySelector('.opt'); if (f) f.focus({ preventScroll: true });
  }
  function askMeaning(item) {
    var w = item.w, opts = shuffle([w].concat(others(w, 3, 'vi')));
    choiceQuestion(item, t('askMeaning'), [h('p', { 'class': 'prompt' }, [w.en, ' ', speakBtn(w.en)])], opts, w, function (x) { return x.vi; });
    speak(w.en);
  }
  function askWord(item) {
    var w = item.w, opts = shuffle([w].concat(others(w, 3, 'en')));
    choiceQuestion(item, t('askWord'), [h('p', { 'class': 'prompt', text: '“' + w.vi + '”' })], opts, w, function (x) { return x.en; });
  }
  function askListen(item) {
    var w = item.w, opts = shuffle([w].concat(others(w, 3, 'en')));
    choiceQuestion(item, t('askListen'), [h('button', { type: 'button', 'class': 'speak big', 'aria-label': t('playAgain'), html: ICON.speak, onclick: function () { speak(w.en); } })], opts, w, function (x) { return x.en; });
    speak(w.en);
  }
  function askSpell(item) {
    var w = item.w, letters = shuffle(w.en.split('').map(function (c, i) { return { c: c, i: i }; }));
    if (letters.map(function (l) { return l.c; }).join('') === w.en && w.en.length > 2) letters.push(letters.shift());
    var placed = [], fb = h('div', { 'aria-live': 'polite' }), out = h('div', { 'class': 'spell-out', 'aria-label': t('askSpell') }), pool = h('div', { 'class': 'spell-in' }), over = false;
    function draw() {
      out.textContent = ''; pool.textContent = '';
      placed.forEach(function (l, k) { out.appendChild(h('button', { type: 'button', 'class': 'tile', text: l.c, disabled: over, onclick: function () { placed.splice(k, 1); draw(); } })); });
      letters.forEach(function (l) {
        if (placed.indexOf(l) >= 0) return;
        pool.appendChild(h('button', { type: 'button', 'class': 'tile', text: l.c, disabled: over, onclick: function () {
          placed.push(l); draw();
          if (placed.length === letters.length) {
            over = true; draw();
            var ok = placed.map(function (x) { return x.c; }).join('') === w.en;
            answered(item, ok, fb);
          }
        } }));
      });
    }
    frame([h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: t('askSpell') }), h('p', { 'class': 'prompt' }, ['“' + w.vi + '” ', speakBtn(w.en)])]),
      out, pool, h('div', { 'class': 'spell-tools' }, [h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('clearSpell'), onclick: function () { if (!over) { placed = []; draw(); } } })]), fb]);
    draw();
  }

  /* an answer: score it, schedule the word, show the feedback */
  function answered(item, ok, fb) {
    var w = item.w, first = !(item.retry);
    S.done = Math.min(S.total, S.done + (ok ? 1 : 0));
    if (ok && first) { S.right++; S.stars++; me.pearls = (me.pearls || 0) + 1; addGoal(); touchStreak(); }
    if (S.mode === 'learn') {
      if (!ok) { S.misses[w.id] = (S.misses[w.id] || 0) + 1; S.queue.push({ w: w, type: item.type === 'spell' ? 'word' : item.type, retry: true }); S.total++; }
      else if (item.type !== 'meaning' || item.retry) S.passed[w.id] = true;
    } else if (S.mode === 'review') {
      if (first) record(w, ok);
      if (!ok) { S.queue.push({ w: w, type: item.type === 'spell' ? 'word' : item.type, retry: true }); S.total++; }
    } else if (!ok && first) { S.queue.push({ w: w, type: item.type, retry: true }); S.total++; }
    fb.textContent = '';
    if (ok) {
      fb.appendChild(h('p', { 'class': 'feedback ok', text: first ? t('rightStar') : t('right') }));
      if (!item.type || item.type !== 'listen') speak(w.en);
      setTimeout(function () { if (S) nextStep(); }, 900);
    } else {
      fb.appendChild(h('p', { 'class': 'feedback no' }, [t('wrong'), h('small', { text: t('answer', { en: w.en, vi: w.vi }) })]));
      fb.appendChild(h('div', { 'class': 'next-row' }, [h('button', { type: 'button', 'class': 'btn btn-primary', text: t('next'), onclick: nextStep })]));
      speak(w.en);
      var nb = fb.querySelector('.btn'); if (nb) nb.focus({ preventScroll: true });
    }
    var bar = dlg.querySelector('.progress i'); if (bar) bar.style.width = Math.round(100 * S.done / S.total) + '%';
  }
  function record(w, ok) {
    var p = st(w) || { box: 1, learned_on: today(), wrong: 0 };
    var box = ok ? Math.min(8, p.box + 1) : Math.max(1, p.box - 2);
    prog[w.id] = { word_id: w.id, box: box, due_on: addDays(ok ? INTERVAL[box] : 1), learned_on: p.learned_on || today(), wrong: (p.wrong || 0) + (ok ? 0 : 1) };
    queueSave(w.id);
  }
  function touchStreak() {
    var d = today();
    if (me.last_play === d) return;
    me.streak = me.last_play === addDays(-1) ? (me.streak || 0) + 1 : 1;
    me.last_play = d; statsDirty = true;
  }
  function finish() {
    S.finished = true;
    var title, text;
    if (S.mode === 'learn') {
      S.words.forEach(function (w) {
        prog[w.id] = { word_id: w.id, box: 1, due_on: addDays(1), learned_on: today(), wrong: S.misses[w.id] || 0 };
        queueSave(w.id);
      });
      me.pearls = (me.pearls || 0) + 2 * S.words.length; S.stars += 2 * S.words.length;
      title = t('doneLearnT', { n: S.words.length }); text = t('doneLearnD');
    } else if (S.mode === 'review') { title = t('doneReviewT', { n: S.words.length }); text = t('doneReviewD', { r: S.right, n: S.words.length }); }
    else { title = t('donePracticeT'); text = t('donePracticeD', { r: S.right, n: S.words.length }); }
    statsDirty = true; flush();
    var demo = S.words.slice(0, 10).map(function (w) { return st(w); });
    frame([h('div', { 'class': 'done' }, [
      h('div', { 'class': 'done-art', html: bedSVG({ words: S.words.slice(0, 10) }, demo) }),
      h('h3', { text: title }), h('p', { text: text }),
      S.stars ? h('p', { style: 'font-weight:700;color:#9A6A00', text: t('starsWon', { n: S.stars }) }) : null,
      goalCount() >= GOAL ? h('p', { style: 'font-weight:600;color:var(--leaf)', text: t('goalDone') }) : null,
      h('button', { type: 'button', 'class': 'btn btn-primary', text: t('back'), onclick: function () { S = null; closeDialog(dlg); showGarden(); } })
    ])]);
    var pb = dlg.querySelector('.progress i'); if (pb) pb.style.width = '100%';
    var bk = dlg.querySelector('.done .btn'); if (bk) bk.focus();
  }

  /* ---------- saving (batched; retried if the connection drops) ---------- */
  var dirty = {}, statsDirty = false, saving = false, saveTimer = null;
  var saveNote = h('p', { 'class': 'note err', role: 'status', hidden: true, text: t('saveErr') });
  function queueSave(id) { dirty[id] = true; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 1500); }
  function flush() {
    clearTimeout(saveTimer);
    if (saving || !me) return;
    var ids = Object.keys(dirty), pid = me.id;
    if (!ids.length && !statsDirty) return;
    saving = true; dirty = {};
    var rows = ids.map(function (id) { var p = prog[id]; return { player_id: pid, word_id: id, box: p.box, due_on: p.due_on, learned_on: p.learned_on, wrong: p.wrong || 0, updated_at: new Date().toISOString() }; });
    var jobs = [];
    if (rows.length) jobs.push(sb.from('word_progress').upsert(rows, { onConflict: 'player_id,word_id' }));
    if (statsDirty) { statsDirty = false; jobs.push(sb.from('word_players').update({ pearls: me.pearls || 0, streak: me.streak || 0, last_play: me.last_play }).eq('id', pid)); }
    Promise.all(jobs).then(function (rs) {
      saving = false;
      var bad = rs.some(function (r) { return r.error; });
      if (bad) { ids.forEach(function (id) { dirty[id] = true; }); statsDirty = true; saveNote.hidden = false; saveTimer = setTimeout(flush, 15000); }
      else { saveNote.hidden = true; if (Object.keys(dirty).length || statsDirty) flush(); }
    }, function () { saving = false; ids.forEach(function (id) { dirty[id] = true; }); statsDirty = true; saveNote.hidden = false; saveTimer = setTimeout(flush, 15000); });
  }
  window.addEventListener('pagehide', flush);
  doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'hidden') flush(); });

  /* ---------- start ---------- */
  if (!ALL.length) { showMessage(t('errT'), t('errD'), true); return; }
  if (!savedLogin()) { showGate(); return; }
  import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(function (mod) {
    sb = mod.createClient(SB_URL, SB_KEY);
    return sb.auth.getSession();
  }).then(function (s) {
    var session = s && s.data && s.data.session;
    if (!session) { accountButton(null, true); showGate(); return; }
    uid = session.user.id;
    return sb.from('profiles').select('role,full_name').eq('id', uid).maybeSingle().then(function (r) {
      var role = r && r.data && r.data.role;
      if (r && r.data && r.data.full_name) accountButton(r.data.full_name);
      if (role !== 'parent' && role !== 'teacher' && role !== 'admin') { showMessage(t('waitT'), t('waitD')); return; }
      return sb.from('word_players').select('id,name,pearls,streak,last_play,created_at').order('created_at').then(function (pr) {
        if (pr.error) throw pr.error;
        players = pr.data || [];
        var want = null; try { want = localStorage.getItem('pollan-garden-player'); } catch (e) {}
        var p = players.filter(function (x) { return x.id === want; })[0] || (players.length === 1 ? players[0] : null);
        if (p) choose(p); else showWho();
      });
    });
  }).catch(function () { showMessage(t('errT'), t('errD'), true); });
})();

/* Pollan word farm. Walk the Pollan penguin around a farm (joystick, arrow keys or WASD). Buy seeds at the
   seed shop; every seed you sow teaches one new English word from that area (Khu 1 · A1–A2 up to Khu 5 · C2).
   Crops grow in game time (1 game hour = 1 real minute), cook them into dishes at the restaurant, raise animals,
   and review learnt words when they are due (1, 3, 7, 14… days); correct answers make crops grow faster.
   The notice board has the leaderboard and how to play. Progress is saved to the logged-in account
   (up to 2 characters per account, renamed or switched in Settings). The world art is in farm-art.js, the word list in words.js. */
(function () {
  'use strict';

  var SB_URL = 'https://tdnhmpcyfnhgbnfgengk.supabase.co';
  var SB_KEY = 'sb_publishable__AwIQp-2I9ihm8pLJ3Lakg_e8Yplq0x'; // public key: the database rules decide what it can see
  var doc = document, A = window.FarmArt;
  function $(id) { return doc.getElementById(id); }

  /* ---------- language ---------- */
  var lang = 'vi';
  try { var q0 = new URLSearchParams(location.search).get('lang'); var s0 = localStorage.getItem('pollan-lang'); lang = (q0 === 'en' || q0 === 'vi') ? q0 : (s0 === 'en' ? 'en' : 'vi'); } catch (e) {}
  var VI = {
    mapLabel: 'Bản đồ nông trại. Dùng cần điều khiển, phím mũi tên hoặc WASD để đi, phím E hoặc nút lớn để làm việc.',
    loading: 'Đang tải nông trại…', loadingP: 'Đang tải… {n}%', coins: 'xu', words: 'từ đã học', streak: 'ngày liên tiếp', day: 'Ngày {d} · {t}',
    gateT: 'Nông trại từ vựng Pollan', gateD: 'Trồng cây, nuôi thú, mở khóa từ mới từ A1 đến C2 và ôn lại đúng lúc để nhớ lâu hơn.',
    gateNote: 'Đăng nhập bằng tài khoản của trung tâm để chơi. Mỗi tài khoản có tối đa 2 nhân vật.', gateBtn: 'Đăng nhập để chơi',
    waitT: 'Tài khoản đang chờ duyệt', waitD: 'Trung tâm sẽ duyệt tài khoản của bạn sớm. Sau khi được duyệt, bạn có thể vào nông trại.',
    errT: 'Chưa tải được nông trại', errD: 'Kiểm tra kết nối mạng rồi thử lại.', retry: 'Thử lại',
    whoT: 'Đặt tên nhân vật', whoFirst: 'Mỗi tài khoản có tối đa 2 nhân vật. Bạn có thể đổi tên sau trong Cài đặt.', pickT: 'Chọn nhân vật', whoD: 'Chọn nhân vật để chơi. Mỗi nhân vật có nông trại riêng.', addC: 'Thêm nhân vật', addNote: 'Bạn có thể thêm 1 nhân vật nữa:', switchC: 'Đổi nhân vật',
    namePh: 'Tên nhân vật', add: 'Bắt đầu chơi', nameL: 'Tên nhân vật', rename: 'Lưu tên', renamed: 'Đã đổi tên thành {name}', nameBad: 'Tên dài từ 1 đến 30 ký tự.',
    full: 'Mỗi tài khoản có tối đa 2 nhân vật.', bFull: 'Phóng to', bFullL: 'Toàn màn hình', bFullOff: 'Thu nhỏ', bFullOffL: 'Thoát toàn màn hình',
    saveErr: 'Chưa lưu được, đang thử lại…', langAria: 'Đổi ngôn ngữ giao diện',
    bBook: 'Sổ từ', bBoard: 'Bảng tin', bBag: 'Túi đồ', bMap: 'Bản đồ', bReview: 'Ôn từ', bReviewL: 'Ôn từ đến hạn', bSet: 'Cài đặt',
    hintTouch: 'Dùng cần điều khiển ở góc dưới để đi', hintKeys: 'Phím mũi tên hoặc WASD để đi · E để làm',
    aSign: 'Sổ từ vựng', aLocked: 'Khu đang khóa', aBuyPlot: 'Mua ô đất', aPlant: 'Gieo hạt', aGrowing: '{crop} đang lớn', aLeft: 'còn {t}',
    aHarvest: 'Thu hoạch', aShop: 'Shop Hạt Giống', aBarn: 'Chuồng trại', aBoard: 'Bảng Tin', aRest: 'Nhà Hàng', aHouse: 'Nhà của bạn', aTalk: 'Nói chuyện', aCollect: 'Thu {p}', aVisiting: 'Đang thăm',
    noCoins: 'Chưa đủ xu. Thu hoạch, nấu món ăn hoặc ôn từ để kiếm thêm xu nhé!', noSeeds: 'Túi chưa có hạt giống. Ghé Shop Hạt Giống nhé.',
    bought: 'Đã mua {what}', planted: 'Đã gieo {crop}', harvested: 'Thu hoạch {crop}: +{n} xu, +{k} vào giỏ', penFull: 'Chuồng đã đầy (tối đa 8 con).',
    unlocked: 'Đã mở khóa Khu {n} · {cefr}!', visitOnly: 'Đây là nông trại của bạn khác, bạn chỉ xem thôi nhé.', notReady: '{a} sẽ có {p} sau {t}.',
    zone: 'Khu {n}', bookT: 'Khu {n} · {cefr}', learned: '{n}/{t} từ đã học', reviewDue: 'Ôn từ đến hạn ({n})', noDue: 'Chưa có từ nào đến hạn ôn trong khu này.',
    practise: 'Luyện', showWords: 'Xem từ', hideWords: 'Ẩn từ', due: '{n} đến hạn', sowToLearn: 'Gieo hạt ở khu này để học từ mới',
    tagNew: 'Mới', tagDue: 'Đến hạn', tagGrow: 'Đang nhớ', tagDone: 'Đã thuộc',
    lockT: 'Khu {n} đang khóa', lockD: 'Học ít nhất {need} từ ở Khu {prev} để mở khu này. Bạn đã học {have}/{need}.',
    shopT: 'Shop Hạt Giống', shopNote: 'Mua hạt bỏ vào túi rồi gieo vào ô đất trống. Hạt rẻ lớn nhanh, hạt đắt lời nhiều.', profit: 'lời +{n}', price: 'giá {n}', buy: 'Mua',
    lockedCrop: 'Mở khi mở khóa Khu {n}',
    barnT: 'Chuồng trại', barnNote: 'Thú nuôi cho sản phẩm sau mỗi khoảng thời gian. Đi tới con vật trong chuồng để thu.', owned: 'Đang nuôi {n}/8', every: 'mỗi {t}', gives: '{p} +{n} xu',
    bagT: 'Túi đồ', bagSeeds: 'Hạt giống', bagCrops: 'Nông sản trong giỏ', bagDishes: 'Món ăn đã nấu', bagEmpty: 'Chưa có gì.', goShop: 'Đến Shop Hạt Giống', goRest: 'Đến Nhà Hàng',
    sowT: 'Gieo hạt', sowNote: 'Chọn hạt để gieo. Mỗi lần gieo hạt, bạn học 1 từ mới.', plantBtn: 'Gieo', have: 'có {n}',
    newWordT: '+1 Từ mới', plantNow: 'Trồng cây', allLearned: 'Bạn đã học hết từ ở khu này. Cây vẫn lớn bình thường!', plusWord: '+1 từ',
    restT: 'Nhà Hàng', restNote: 'Nấu nông sản thành món ăn rồi bán để được nhiều xu hơn.', basketT: 'Giỏ nông sản', basketEmpty: 'Giỏ đang trống. Thu hoạch cây để có nông sản.',
    readyT: 'Món đã nấu', menuT: 'Thực đơn', cook: 'Nấu', sellN: 'Bán {n}', cooked: 'Đã nấu {dish}', sold: 'Đã bán {n} {dish}: +{c} xu', dishLocked: 'Mở ở Khu {n}',
    boardT: 'Bảng Tin', tabRank: 'Xếp hạng', tabHow: 'Cách chơi', tWorth: 'Tài sản', tPlots: 'Ô đất', tWords: 'Từ vựng', tRest: 'Nhà hàng', tStreak: 'Streak',
    visit: 'Thăm', you: 'Bạn', rankEmpty: 'Chưa có ai trên bảng.', rankErr: 'Chưa tải được bảng xếp hạng.',
    visiting: 'Nông trại của {name}', goHome: 'Về nhà',
    setT: 'Cài đặt', sound: 'Âm thanh', motion: 'Giảm chuyển động',
    how: ['Trên điện thoại: đi bằng cần điều khiển ở góc dưới bên trái, mũi tên vàng chỉ chỗ cần đến. Trên máy tính: phím mũi tên hoặc WASD, hoặc bấm vào ngôi nhà hay ô đất để đi tới.',
      'Mua hạt ở Shop Hạt Giống. Gieo hạt vào ô đất trống: mỗi lần gieo, bạn học 1 từ mới.',
      'Cây lớn theo giờ trong game: 1 giờ trong game bằng 1 phút ngoài đời. Cây chín sẽ lấp lánh, chạm để thu hoạch, nhận xu và nông sản.',
      'Mang nông sản đến Nhà Hàng nấu thành món ăn rồi bán, được nhiều xu hơn.',
      'Từ đã học đến hạn ôn sau 1, 3, 7, 14… ngày. Bấm “Ôn từ đến hạn” để ôn. Trả lời đúng thì cây lớn nhanh hơn.',
      'Học đủ 40 từ ở một khu để mở khu tiếp theo: Khu 1 · A1–A2, Khu 2 · B1, Khu 3 · B2, rồi C1 và C2.'],
    close: 'Đóng', listen: 'Nghe', next: 'Tiếp',
    reviewTitle: 'Ôn từ đến hạn', practiceTitle: 'Luyện từ · {topic}', answeredN: 'Đã trả lời {n}/{t}',
    askMeaning: 'Nghe rồi chọn nghĩa đúng', askWord: 'Từ tiếng Anh nào có nghĩa là', askListen: 'Bạn nghe thấy từ nào?', askSpell: 'Xếp chữ thành từ tiếng Anh',
    playAgain: 'Nghe lại', clearSpell: 'Xoá hết', right: 'Đúng rồi!', rightCoins: 'Đúng rồi! +{n} xu', wrong: 'Chưa đúng', answer: 'Đáp án: {en} – {vi}',
    growFaster: 'Cây lớn nhanh thêm {m} phút', grewT: 'Cây trên nông trại đã lớn nhanh thêm {t}.',
    doneReviewT: 'Ôn xong {n} từ!', doneReviewD: 'Đúng {r}/{n} từ. Từ nào đúng sẽ được hẹn ôn xa hơn.',
    donePracticeT: 'Luyện xong!', donePracticeD: 'Đúng {r}/{n} từ.', coinsWon: '+{n} xu', back: 'Về nông trại',
    qFirst: 'Đến ô đất trống để gieo hạt và học từ đầu tiên', qShop: 'Ghé Shop Hạt Giống để mua hạt', qPlant: 'Gieo hạt để học từ mới', qHarvest: 'Có cây chín rồi, thu hoạch thôi!',
    qReview: 'Có {n} từ đến hạn ôn', qAnimal: 'Mua một con thú ở chuồng trại', qCollect: 'Thú nuôi có sản phẩm, đi thu nào!', qCook: 'Giỏ có nông sản rồi, đến Nhà Hàng nấu món ăn nhé',
    qBuyPlot: 'Mua thêm ô đất để trồng nhiều hơn', qWait: 'Cây đang lớn. Ôn từ cũ hoặc dạo quanh nông trại nhé', qGo: '(chạm để đi tới)',
    min: '{n} phút', hr: '{n} giờ', hrmin: '{h} giờ {m} phút', labelShop: 'Shop Hạt Giống', labelBarn: 'Chuồng', labelBoard: 'Bảng Tin', labelHouse: 'Nhà', labelRest: 'Nhà Hàng'
  };
  var EN = {
    mapLabel: 'Farm map. Use the joystick, the arrow keys or WASD to walk, the E key or the big button to act.',
    loading: 'Loading the farm…', loadingP: 'Loading… {n}%', coins: 'coins', words: 'words learnt', streak: 'day streak', day: 'Day {d} · {t}',
    gateT: 'Pollan word farm', gateD: 'Grow crops, raise animals, unlock new words from A1 to C2 and review them at the right time so they stick.',
    gateNote: 'Log in with your centre account to play. Each account can have up to 2 characters.', gateBtn: 'Log in to play',
    waitT: 'Your account is waiting for approval', waitD: 'The centre will approve your account soon. After that you can play the word farm.',
    errT: 'Could not load the farm', errD: 'Check your connection and try again.', retry: 'Try again',
    whoT: 'Name your character', whoFirst: 'Each account can have up to 2 characters. You can change a name later in Settings.', pickT: 'Choose a character', whoD: 'Pick who is playing. Each character has its own farm.', addC: 'Add character', addNote: 'You can add 1 more character:', switchC: 'Change character',
    namePh: 'Character name', add: 'Start playing', nameL: 'Character name', rename: 'Save name', renamed: 'Name changed to {name}', nameBad: 'The name must be 1 to 30 characters.',
    full: 'An account can have up to 2 characters.', bFull: 'Full', bFullL: 'Full screen', bFullOff: 'Exit', bFullOffL: 'Exit full screen',
    saveErr: 'Not saved yet, trying again…', langAria: 'Change the interface language',
    bBook: 'Words', bBoard: 'Board', bBag: 'Bag', bMap: 'Map', bReview: 'Review', bReviewL: 'Review due words', bSet: 'Settings',
    hintTouch: 'Use the joystick at the bottom to walk', hintKeys: 'Arrow keys or WASD to walk · E to act',
    aSign: 'Word book', aLocked: 'Area locked', aBuyPlot: 'Buy this plot', aPlant: 'Sow seeds', aGrowing: '{crop} growing', aLeft: '{t} left',
    aHarvest: 'Harvest', aShop: 'Seed shop', aBarn: 'Barn', aBoard: 'Notice board', aRest: 'Restaurant', aHouse: 'Your house', aTalk: 'Talk', aCollect: 'Collect {p}', aVisiting: 'Visiting',
    noCoins: 'Not enough coins. Harvest, cook or review words to earn more!', noSeeds: 'Your bag has no seeds. Visit the seed shop.',
    bought: 'Bought {what}', planted: 'Sowed {crop}', harvested: 'Harvested {crop}: +{n} coins, +{k} in the basket', penFull: 'The pen is full (8 animals max).',
    unlocked: 'Area {n} · {cefr} unlocked!', visitOnly: 'This is someone else\'s farm. You can only look.', notReady: 'The {a} will have {p} in {t}.',
    zone: 'Area {n}', bookT: 'Area {n} · {cefr}', learned: '{n}/{t} words learnt', reviewDue: 'Review due words ({n})', noDue: 'No words are due for review in this area.',
    practise: 'Practise', showWords: 'Show words', hideWords: 'Hide words', due: '{n} due', sowToLearn: 'Sow seeds in this area to learn new words',
    tagNew: 'New', tagDue: 'Due', tagGrow: 'Learning', tagDone: 'Learnt',
    lockT: 'Area {n} is locked', lockD: 'Learn at least {need} words in Area {prev} to open this area. You have learnt {have}/{need}.',
    shopT: 'Seed shop', shopNote: 'Buy seeds for your bag, then sow them in an empty plot. Cheap seeds grow fast, dear ones earn more.', profit: 'profit +{n}', price: 'price {n}', buy: 'Buy',
    lockedCrop: 'Opens with Area {n}',
    barnT: 'Barn', barnNote: 'Animals give something every so often. Walk up to an animal in the pen to collect it.', owned: '{n}/8 animals', every: 'every {t}', gives: '{p} +{n} coins',
    bagT: 'Bag', bagSeeds: 'Seeds', bagCrops: 'Crops in the basket', bagDishes: 'Cooked dishes', bagEmpty: 'Nothing yet.', goShop: 'Go to the seed shop', goRest: 'Go to the restaurant',
    sowT: 'Sow seeds', sowNote: 'Choose seeds to sow. Every time you sow, you learn 1 new word.', plantBtn: 'Sow', have: '{n} in bag',
    newWordT: '+1 New word', plantNow: 'Plant', allLearned: 'You have learnt every word in this area. Your crop grows as usual!', plusWord: '+1 word',
    restT: 'Restaurant', restNote: 'Cook your crops into dishes, then sell them for more coins.', basketT: 'Crop basket', basketEmpty: 'The basket is empty. Harvest crops to fill it.',
    readyT: 'Ready to sell', menuT: 'Menu', cook: 'Cook', sellN: 'Sell {n}', cooked: 'Cooked {dish}', sold: 'Sold {n} {dish}: +{c} coins', dishLocked: 'Opens with Area {n}',
    boardT: 'Notice board', tabRank: 'Ranking', tabHow: 'How to play', tWorth: 'Assets', tPlots: 'Land', tWords: 'Words', tRest: 'Restaurant', tStreak: 'Streak',
    visit: 'Visit', you: 'You', rankEmpty: 'Nobody is on the board yet.', rankErr: 'Could not load the leaderboard.',
    visiting: '{name}\'s farm', goHome: 'Go home',
    setT: 'Settings', sound: 'Sound', motion: 'Reduce motion',
    how: ['On a phone: walk with the joystick in the bottom-left corner; the yellow arrow shows where to go. On a computer: arrow keys or WASD, or click a building or a plot to walk there.',
      'Buy seeds at the seed shop. Sow them in an empty plot: every time you sow, you learn 1 new word.',
      'Crops grow in game hours: 1 game hour is 1 real minute. Ripe crops sparkle: tap them to harvest coins and crops.',
      'Take your crops to the restaurant, cook them into dishes and sell them for more coins.',
      'Learnt words come back for review after 1, 3, 7, 14… days. Tap “Review due words”. Correct answers make your crops grow faster.',
      'Learn 40 words in an area to open the next one: Area 1 · A1–A2, Area 2 · B1, Area 3 · B2, then C1 and C2.'],
    close: 'Close', listen: 'Listen', next: 'Next',
    reviewTitle: 'Due words review', practiceTitle: 'Practice · {topic}', answeredN: 'Answered {n}/{t}',
    askMeaning: 'Listen, then choose the meaning', askWord: 'Which English word means', askListen: 'Which word do you hear?', askSpell: 'Put the letters in order',
    playAgain: 'Play again', clearSpell: 'Clear', right: 'Correct!', rightCoins: 'Correct! +{n} coins', wrong: 'Not quite', answer: 'Answer: {en} – {vi}',
    growFaster: 'crops grow {m} min faster', grewT: 'Your crops grew {t} faster.',
    doneReviewT: 'You reviewed {n} words!', doneReviewD: '{r}/{n} correct. Correct words come back later next time.',
    donePracticeT: 'Practice finished!', donePracticeD: '{r}/{n} correct.', coinsWon: '+{n} coins', back: 'Back to the farm',
    qFirst: 'Go to an empty plot to sow seeds and learn your first word', qShop: 'Visit the seed shop to buy seeds', qPlant: 'Sow seeds to learn new words', qHarvest: 'Crops are ripe, time to harvest!',
    qReview: '{n} words are due for review', qAnimal: 'Buy an animal at the barn', qCollect: 'Your animals have something for you!', qCook: 'You have crops: cook a dish at the restaurant',
    qBuyPlot: 'Buy another plot to grow more', qWait: 'Your crops are growing. Review old words or walk around the farm', qGo: '(tap to go there)',
    min: '{n} min', hr: '{n} h', hrmin: '{h} h {m} min', labelShop: 'Seed shop', labelBarn: 'Barn', labelBoard: 'Notice board', labelHouse: 'Home', labelRest: 'Restaurant'
  };
  var EN_STATIC = {
    title: 'Word farm', brandSub: 'English centre', navAbout: 'About', navProgrammes: 'Programmes', navApproach: 'Our approach',
    navActivities: 'Activities', navAdmissions: 'Admissions', navGames: 'Games', navContact: 'Contact', langLabel: 'Language', login: 'Log in', menuOpen: 'Open menu'
  };
  var TX = lang === 'en' ? EN : VI;
  function t(k, v) {
    var s = TX[k] != null ? TX[k] : k;
    if (v) Object.keys(v).forEach(function (n) { s = String(s).split('{' + n + '}').join(v[n]); });
    return s;
  }
  if (lang === 'en') {
    doc.documentElement.lang = 'en';
    doc.title = 'Word farm | Pollan Academy';
    doc.querySelectorAll('[data-t]').forEach(function (el) { var k = el.getAttribute('data-t'); if (EN_STATIC[k]) el.textContent = EN_STATIC[k]; });
    var mn = $('main-nav'); if (mn) mn.setAttribute('aria-label', 'Main');
  }

  /* ---------- the site header: language switch, phone menu, the logged-in name ---------- */
  function setLang(l) {
    try { localStorage.setItem('pollan-lang', l); } catch (e) {}
    flush(); var u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.href);
  }
  function savedLogin() {
    try { var v = JSON.parse(localStorage.getItem('sb-tdnhmpcyfnhgbnfgengk-auth-token') || 'null'); return v && v.refresh_token ? v : null; } catch (e) { return null; }
  }
  function accountButton(name, out) {
    var label = doc.querySelector('.site-header .login-btn [data-t="login"], .site-header .login-btn .acct');
    if (!label) return;
    var btn = label.parentNode;
    if (out) { label.className = ''; label.setAttribute('data-t', 'login'); label.textContent = lang === 'en' ? 'Log in' : 'Đăng nhập'; btn.classList.remove('is-logged-in'); btn.removeAttribute('title'); return; }
    var saved = savedLogin(); if (!saved) return;
    var id = saved.user && saved.user.id;
    if (!name) { try { var c = JSON.parse(localStorage.getItem('pollan-me') || 'null'); if (c && c.id === id) name = c.name; } catch (e) {} }
    label.removeAttribute('data-t'); label.className = 'acct'; btn.classList.add('is-logged-in');
    name = String(name || '').trim();
    if (!name) { label.textContent = lang === 'en' ? 'My account' : 'Tài khoản'; return; }
    var ws = name.split(/\s+/);
    label.textContent = ws.length > 2 ? ws.slice(-2).join(' ') : name;
    label.classList.add('login-name'); btn.title = name;
  }
  (function () {
    doc.querySelectorAll('.site-header .lang-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
      b.addEventListener('click', function () {
        if (b.dataset.lang !== lang) setLang(b.dataset.lang);
      });
    });
    accountButton();
    var nav = $('main-nav'), toggle = doc.querySelector('.menu-toggle');
    if (!nav || !toggle) return;
    var label = toggle.querySelector('.visually-hidden');
    function setMenu(open, back) {
      toggle.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); doc.body.classList.toggle('nav-open', open);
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
  function fmtNum(n) { return Math.round(n).toLocaleString(lang === 'en' ? 'en-US' : 'de-DE'); }
  function fmtDur(ms) {   // game time: 1 real second is 1 game minute
    var m = Math.max(1, Math.ceil(ms / 1000));
    if (m < 60) return t('min', { n: m });
    var hh = Math.floor(m / 60), mm = m % 60;
    return mm ? t('hrmin', { h: hh, m: mm }) : t('hr', { n: hh });
  }
  var ICON = {
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    speak: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    coin: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#FFC531" stroke="#B37A00" stroke-width="1.6"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#E0A100" stroke-width="1.4"/><path d="M10.5 9.5h2.2a1.6 1.6 0 0 1 0 3.2h-2.2V8.5v7" fill="none" stroke="#9A6A00" stroke-width="1.5" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/></svg>',
    bookC: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z" fill="#4FA3FF" stroke="#1F6FB2" stroke-width="1.5"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z" fill="#7CC4FF" stroke="#1F6FB2" stroke-width="1.5"/></svg>',
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c-4 0-6.5-2.6-6.5-6 0-3.2 2.3-5 3.6-7.6.4 1.6 1.300 2.6 2.4 3.1C11.6 7.6 12.4 5 15 3c-.3 3 3.5 5.3 3.5 10.5 0 4.6-2.7 7.5-6.5 7.5z" fill="#FF8A3D" stroke="#E2621B" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/></svg>',
    expand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    shrink: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#FFF3C4" stroke="#B37A00" stroke-width="1.6"/><path d="M12 7v5l3.5 2" fill="none" stroke="#7A5200" stroke-width="1.8" stroke-linecap="round"/></svg>',
    sprout: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/></svg>',
    can: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10h10v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 12l5-4M8 10V7a2 2 0 0 1 4 0v3"/></svg>'
  };
  function iconImg(canvas, size) { var im = new Image(); im.src = canvas.toDataURL(); im.alt = ''; im.width = im.height = size || 44; if (size) im.style.cssText = 'width:' + size + 'px;height:' + size + 'px'; return im; }

  /* ---------- settings kept on this device ---------- */
  function pref(k, d) { try { var v = localStorage.getItem('pollan-farm-' + k); return v == null ? d : v === '1'; } catch (e) { return d; } }
  function setPref(k, v) { try { localStorage.setItem('pollan-farm-' + k, v ? '1' : '0'); } catch (e) {} }
  var soundOn = pref('sound', true);
  var calm = pref('calm', !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));

  /* ---------- little sounds, made on the fly (no files) ---------- */
  var actx = null;
  function sfx(kind) {
    if (!soundOn) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      var notes = { coin: [988, 1319], plant: [262, 330], harvest: [659, 880, 1175], buy: [523, 659, 784], wrong: [196, 165], right: [784, 1047], unlock: [523, 659, 784, 1047] }[kind] || [440];
      var now = actx.currentTime;
      notes.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === 'wrong' ? 'triangle' : 'square'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now + i * .07); g.gain.exponentialRampToValueAtTime(.045, now + i * .07 + .01); g.gain.exponentialRampToValueAtTime(.0001, now + i * .07 + .14);
        o.connect(g); g.connect(actx.destination); o.start(now + i * .07); o.stop(now + i * .07 + .16);
      });
    } catch (e) {}
  }

  /* ---------- speech: a recorded voice for every word (audio/words), the device voice as a fallback ---------- */
  var canTTS = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
  var voice = null;
  function pickVoice() {
    if (!canTTS) return;
    var vs = speechSynthesis.getVoices() || [];
    voice = vs.filter(function (v) { return /^en[-_]US/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en[-_]GB/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
  }
  if (canTTS) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {} }
  function tts(text) {
    if (!canTTS) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = voice ? voice.lang : 'en-US'; if (voice) u.voice = voice; u.rate = .85; speechSynthesis.speak(u); } catch (e) {}
  }
  // Each level is one MP3; POLLAN_AUDIO says where each word starts and ends in it.
  var REC = window.POLLAN_AUDIO || {}, recAt = {}, AUDIO_V = '20261211';
  Object.keys(REC).forEach(function (k) { Object.keys(REC[k]).forEach(function (w) { if (!recAt[w]) recAt[w] = k; }); });
  var canRec = !!((window.AudioContext || window.webkitAudioContext) && window.fetch && Object.keys(recAt).length);
  var canSpeak = canTTS || canRec;
  var recBuf = {}, recBad = {}, recSrc = null, recSeq = 0;
  function audio() {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // play even when an iPhone is on silent
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function loadLevel(k) {
    if (!recBuf[k]) {
      var c = audio();
      recBuf[k] = fetch('audio/words/' + k + '.mp3?v=' + AUDIO_V).then(function (r) {
        if (!r.ok) throw new Error('audio ' + r.status);
        return r.arrayBuffer();
      }).then(function (ab) {
        return new Promise(function (ok, no) { c.decodeAudioData(ab, ok, no); }); // callback form for older Safari
      });
      recBuf[k].catch(function () { recBad[k] = true; recBuf[k] = null; });
    }
    return recBuf[k];
  }
  function warm(words) { // start fetching the levels a lesson needs
    if (!canRec) return;
    var seen = {};
    words.forEach(function (w) { var k = recAt[w.en.toLowerCase()]; if (k && !seen[k] && !recBad[k]) { seen[k] = 1; loadLevel(k); } });
  }
  function speak(text) {
    var w = String(text).toLowerCase(), k = recAt[w];
    if (!canRec || !k || recBad[k]) { tts(text); return; }
    var my = ++recSeq, c, late = false;
    try { c = audio(); if (canTTS) speechSynthesis.cancel(); } catch (e) { tts(text); return; }
    if (recSrc) { try { recSrc.stop(); } catch (e) {} recSrc = null; }
    // slow phone connection: speak with the device voice instead of leaving the player waiting
    var timer = setTimeout(function () { if (my === recSeq) { late = true; tts(text); } }, 2500);
    loadLevel(k).then(function (buf) {
      clearTimeout(timer);
      if (my !== recSeq || late) return;
      var tm = REC[k][w], s = c.createBufferSource();
      s.buffer = buf; s.connect(c.destination);
      s.start(0, tm[0], Math.max(.1, tm[1] - tm[0]));
      recSrc = s;
    }).catch(function () { clearTimeout(timer); if (my === recSeq && !late) tts(text); });
  }
  function speakBtn(text, cls) {
    if (!canSpeak) return null;
    return h('button', { type: 'button', 'class': cls || 'speak', 'aria-label': t('listen') + ': ' + text, html: ICON.speak, onclick: function (e) { e.stopPropagation(); speak(text); } });
  }

  /* ---------- the words: five areas, Khu 1 · A1–A2 up to Khu 5 · C2 (the list itself is in words.js) ---------- */
  var AREAS = [
    { cefr: 'A1–A2', levels: ['starters', 'movers', 'flyers', 'ket'] }, { cefr: 'B1', levels: ['pet'] },
    { cefr: 'B2', levels: ['b2'] }, { cefr: 'C1', levels: ['c1'] }, { cefr: 'C2', levels: ['c2'] }
  ];
  var LEVEL_CEFR = { starters: 'A1', movers: 'A1', flyers: 'A2', ket: 'A2', pet: 'B1', b2: 'B2', c1: 'C1', c2: 'C2' };
  var POS = { n: ['danh từ', 'noun'], v: ['động từ', 'verb'], adj: ['tính từ', 'adjective'], adv: ['trạng từ', 'adverb'], phr: ['cụm từ', 'phrase'],
    prep: ['giới từ', 'preposition'], pron: ['đại từ', 'pronoun'], det: ['từ hạn định', 'determiner'], conj: ['liên từ', 'conjunction'], int: ['thán từ', 'interjection'] };
  function posLabel(p) { var x = POS[p]; return !x ? p : lang === 'en' ? x[1] : p + ' · ' + x[0]; }
  AREAS.forEach(function (a) { a.topics = []; a.words = []; });
  var WORD = {}, ALL = [];
  (window.POLLAN_WORDS || []).forEach(function (g) {
    var ai = -1; AREAS.forEach(function (a, i) { if (a.levels.indexOf(g.level) >= 0) ai = i; });
    if (ai < 0) return;
    var topic = { area: ai, en: g.topic[0], vi: g.topic[1], words: [] };
    g.words.forEach(function (w) {
      var id = g.level + ':' + String(w[0]).toLowerCase();
      if (WORD[id]) return;
      var o = { id: id, en: w[0], vi: w[1], ex: w[2] || '', pos: w[3] || '', exVi: w[4] || '', cefr: LEVEL_CEFR[g.level] || AREAS[ai].cefr, area: ai, topic: topic };
      WORD[id] = o; topic.words.push(o); AREAS[ai].words.push(o); ALL.push(o);
    });
    AREAS[ai].topics.push(topic);
  });
  function topicName(tp) { return lang === 'en' ? tp.en : tp.vi; }
  function spellable(w) { return /^[a-z]{3,10}$/.test(w.en); }
  function need(ai) { return Math.min(40, Math.ceil(AREAS[ai].words.length / 2)); }

  /* ---------- the economy ---------- */
  /* min = grow time in game hours, which is also real minutes (1 game hour = 1 real minute); area = the area that must be open */
  var CROPS = [
    { id: 'radish', en: 'radish', vi: 'củ cải', cost: 10, sell: 18, min: 2 },
    { id: 'wheat', en: 'wheat', vi: 'lúa mì', cost: 20, sell: 32, min: 4 },
    { id: 'potato', en: 'potato', vi: 'khoai tây', cost: 30, sell: 46, min: 6 },
    { id: 'carrot', en: 'carrot', vi: 'cà rốt', cost: 40, sell: 60, min: 8 },
    { id: 'bean', en: 'bean', vi: 'đậu', cost: 50, sell: 74, min: 10 },
    { id: 'sunflower', en: 'sunflower', vi: 'hoa hướng dương', cost: 60, sell: 88, min: 12 },
    { id: 'corn', en: 'corn', vi: 'ngô', cost: 80, sell: 116, min: 16, area: 1 },
    { id: 'watermelon', en: 'watermelon', vi: 'dưa hấu', cost: 100, sell: 144, min: 20, area: 2 }
  ];
  var OLD_CROP = { bokchoy: 'radish', tomato: 'potato', pumpkin: 'carrot', rice: 'wheat' };   // seeds from the first version of the game
  var ANIMALS = [
    { id: 'chicken', en: 'chicken', vi: 'gà', price: 300, min: 3, pen: 'egg', pvi: 'trứng gà', val: 15 },
    { id: 'duck', en: 'duck', vi: 'vịt', price: 450, min: 4, pen: 'duck egg', pvi: 'trứng vịt', val: 20 },
    { id: 'pig', en: 'pig', vi: 'heo', price: 700, min: 8, pen: 'truffle', pvi: 'nấm truffle', val: 40 },
    { id: 'sheep', en: 'sheep', vi: 'cừu', price: 900, min: 10, pen: 'wool', pvi: 'len', val: 50 },
    { id: 'cow', en: 'cow', vi: 'bò', price: 1200, min: 12, pen: 'milk', pvi: 'sữa', val: 65 }
  ];
  /* the restaurant: crops in, a dish out, sold for more than the crops */
  var DISHES = [
    { id: 'salad', en: 'radish salad', vi: 'gỏi củ cải', need: { radish: 3 }, price: 30 },
    { id: 'bread', en: 'bread', vi: 'bánh mì', need: { wheat: 3 }, price: 45 },
    { id: 'chips', en: 'chips', vi: 'khoai tây chiên', need: { potato: 3 }, price: 60 },
    { id: 'soup', en: 'carrot soup', vi: 'súp cà rốt', need: { carrot: 2, potato: 1 }, price: 70 },
    { id: 'beans', en: 'bean soup', vi: 'canh đậu', need: { bean: 3 }, price: 85 },
    { id: 'cookies', en: 'sunflower seed cookies', vi: 'bánh hạt hướng dương', need: { sunflower: 2, wheat: 1 }, price: 95 },
    { id: 'cornbowl', en: 'sweet corn', vi: 'ngô xào', need: { corn: 3 }, price: 120, area: 1 },
    { id: 'smoothie', en: 'watermelon smoothie', vi: 'sinh tố dưa hấu', need: { watermelon: 2 }, price: 140, area: 2 }
  ];
  function cropDef(id) { id = OLD_CROP[id] || id; return CROPS.filter(function (c) { return c.id === id; })[0] || CROPS[0]; }
  function animalDef(id) { return ANIMALS.filter(function (c) { return c.id === id; })[0] || ANIMALS[0]; }
  function isOpen(d) { return !d.area || unlocked(d.area); }
  function cropName(c) { return lang === 'en' ? c.en : c.vi + ' (' + c.en + ')'; }
  function dishName(d) { return lang === 'en' ? d.en : d.vi + ' (' + d.en + ')'; }
  function productName(a) { return lang === 'en' ? a.pen : a.pvi + ' (' + a.pen + ')'; }
  function canCook(d) { return isOpen(d) && Object.keys(d.need).every(function (k) { return (farm.basket[k] || 0) >= d.need[k]; }); }
  var FREE_PLOTS = 4, MAX_ANIMALS = 8, START_COINS = 1500, YIELD = 2, BOOST = 20;
  function plotPrice(f) { return 100 + 25 * Math.max(0, (f.owned || []).length - FREE_PLOTS); }
  function newFarm() { return { v: 2, start: Date.now(), owned: ['0-0', '0-1', '0-2', '0-3'], crops: {}, bag: { radish: 4 }, basket: {}, dishes: {}, rest: 0, animals: [], worth: 0 }; }
  function counts(o) {
    var out = {};
    if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { var n = Math.floor(+o[k]) || 0, k2 = OLD_CROP[k] || k; if (n > 0) out[k2] = Math.min(9999, (out[k2] || 0) + n); });
    return out;
  }
  /* farms saved before 2026-12-12 had six areas of 12 plots; A1 and A2 are now one area of 16 plots */
  function upgradeFarm(f) {
    var MAP = [0, 0, 1, 2, 3, 4], owned = [], crops = {}, refund = 0, extra = 12;
    f.bag = f.bag || {};
    (f.owned || []).forEach(function (k) {
      var m = /^(\d)-(\d+)$/.exec(String(k)); if (!m) return;
      var a = +m[1], na = MAP[a], ni = a === 1 ? extra++ : +m[2], nk = na + '-' + ni, cr = f.crops && f.crops[k];
      if (na == null || ni > 15 || owned.indexOf(nk) >= 0) { refund += 40; if (cr) f.bag[cr.c] = (f.bag[cr.c] || 0) + 1; return; }
      owned.push(nk); if (cr) crops[nk] = cr;
    });
    f.owned = owned; f.crops = crops; f.v = 2; f.start = Date.now(); f.upgraded = refund + 1;   // read once in choose()
  }
  function cleanFarm(f) {
    f = f && typeof f === 'object' ? f : {};
    if (!f.v) return null;
    if (f.v < 2) upgradeFarm(f);
    f.owned = Array.isArray(f.owned) ? f.owned.filter(function (k) { return /^[0-4]-([0-9]|1[0-5])$/.test(k); }) : [];
    f.crops = f.crops && typeof f.crops === 'object' ? f.crops : {};
    Object.keys(f.crops).forEach(function (k) { var c = f.crops[k]; if (!c || f.owned.indexOf(k) < 0) delete f.crops[k]; else c.c = OLD_CROP[c.c] || c.c; });
    f.bag = counts(f.bag); f.basket = counts(f.basket); f.dishes = counts(f.dishes);
    f.rest = Math.max(0, Math.floor(+f.rest) || 0); f.start = +f.start || Date.now();
    f.animals = Array.isArray(f.animals) ? f.animals.slice(0, MAX_ANIMALS) : [];
    return f;
  }
  function worthOf(f, c) {
    var w = c + (f.owned || []).length * 100;
    (f.animals || []).forEach(function (a) { w += animalDef(a.k).price; });
    Object.keys(f.bag || {}).forEach(function (k) { w += (f.bag[k] || 0) * cropDef(k).cost; });
    Object.keys(f.crops || {}).forEach(function (k) { w += cropDef(f.crops[k].c).cost; });
    Object.keys(f.basket || {}).forEach(function (k) { w += (f.basket[k] || 0) * 5; });
    Object.keys(f.dishes || {}).forEach(function (k) { var d = DISHES.filter(function (x) { return x.id === k; })[0]; if (d) w += f.dishes[k] * d.price; });
    return Math.round(w);
  }

  /* ---------- state ---------- */
  var sb = null, players = [], me = null, prog = {}, farm = null, visitView = null, mode = 'boot';
  var INTERVAL = [0, 1, 3, 7, 14, 30, 60, 120, 240];   /* days until the next review, by memory level 1-8 */
  var dirty = {}, statsDirty = false, farmDirty = false, saving = false, saveTimer = null;
  function cur() { return visitView || { farm: farm || DEMO.farm, prog: mode === 'demo' ? DEMO.prog : prog }; }
  function st(w) { return prog[w.id] || null; }
  function isDue(p) { return !!p && p.due_on <= today(); }
  function learnedIn(ai, pg) { pg = pg || prog; var n = 0; AREAS[ai].words.forEach(function (w) { if (pg[w.id]) n++; }); return n; }
  function unlocked(ai, pg) { return ai === 0 || learnedIn(ai - 1, pg) >= need(ai - 1); }
  function dueIn(ai) { return AREAS[ai].words.filter(function (w) { return isDue(st(w)); }); }
  function dueAll() { return ALL.filter(function (w) { return isDue(st(w)); }).sort(function (a, b) { return st(a).due_on < st(b).due_on ? -1 : st(a).due_on > st(b).due_on ? 1 : 0; }); }
  function totalLearned() { return Object.keys(prog).length; }
  function coins() { return me ? (me.pearls || 0) : 0; }
  function addCoins(n) { if (!me) return; me.pearls = Math.max(0, (me.pearls || 0) + n); statsDirty = true; hudCoins(true); queueFarm(); }

  /* a demo farm shown behind the log-in card */
  var DEMO = (function () {
    var f = { v: 2, start: Date.now() - 300000, owned: [], crops: {}, bag: {}, basket: {}, dishes: {}, animals: [] }, pg = {}, now = Date.now();
    for (var a = 0; a < 3; a++) for (var i = 0; i < 16; i++) {
      if (a === 2 && i > 7) continue;
      f.owned.push(a + '-' + i);
      var cd = CROPS[(i + a * 2) % 6];
      if ((i + a) % 5 !== 4) f.crops[a + '-' + i] = { c: cd.id, t: now - (i % 4) * 0.34 * cd.min * 60000 };
    }
    ['chicken', 'duck', 'pig', 'sheep', 'cow', 'chicken'].forEach(function (k, n) { f.animals.push({ k: k, id: 'd' + n, t: now }); });
    AREAS[0].words.slice(0, 60).forEach(function (w) { pg[w.id] = { box: 3, due_on: '2999-01-01' }; });
    AREAS[1].words.slice(0, 45).forEach(function (w) { pg[w.id] = { box: 2, due_on: '2999-01-01' }; });
    return { farm: f, prog: pg };
  })();

  /* the game clock: 1 game hour = 1 real minute, a new farm starts on day 1 at 08:00 */
  function gameMinutes(f) { f = f || cur().farm; return (Date.now() - ((f && f.start) || Date.now())) / 1000 + 480; }
  function clockText() {
    var m = Math.floor(gameMinutes()), d = Math.floor(m / 1440) + 1, mm = m % 1440;
    return t('day', { d: d, t: pad(Math.floor(mm / 60)) + ':' + pad(mm % 60) });
  }
  function nightShade() {
    var hr = (gameMinutes() % 1440) / 60;
    if (hr >= 19) return Math.min(.3, (hr - 19) * .15);
    if (hr < 5) return .3;
    if (hr < 7) return .3 * (7 - hr) / 2;
    return 0;
  }

  /* ---------- the game view ---------- */
  var game = $('game'), canvas = $('world'), ctx = canvas.getContext('2d');
  var panel = $('panel'), dlg = $('player');
  canvas.setAttribute('aria-label', t('mapLabel'));
  var dpr = 1, zoom = 0, zoomTarget = 2, baseZoom = 2, overview = false;
  var cam = { x: A.spawn.x, y: A.spawn.y };
  var player = { x: A.spawn.x, y: A.spawn.y, dir: 'down', anim: 0, moving: false, path: null, then: null };
  var keys = {}, stick = null, floats = [], pops = {}, trauma = 0, near = null, lastAct = '';
  var touchy = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  /* phones and tablets walk only with the joystick: no tap-to-go, no dragging on the map */
  var joyOnly = touchy && !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  function fitZoom() { return Math.min(canvas.width / A.PW, canvas.height / A.PH) * .98; }
  function resize() {
    var r = game.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.max(1, Math.round(r.width * dpr)); canvas.height = Math.max(1, Math.round(r.height * dpr));
    var css = Math.max(2, Math.min(4, Math.floor(Math.min(r.width / 300, r.height / 200))));
    baseZoom = Math.max(1, Math.round(css * dpr));
    zoomTarget = overview ? fitZoom() : baseZoom;
    if (!zoom) zoom = zoomTarget;
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(game); else window.addEventListener('resize', resize);
  resize();
  function busy() { return panel.open || dlg.open || !overlay.hidden; }
  function live() { return mode === 'play' || mode === 'visit'; }

  /* things you can walk up to and use */
  var SPOTS = (function () {
    var list = [], SP = A.spots;
    A.fields.forEach(function (f) {
      list.push({ type: 'sign', area: f.area, x: f.sign.x, y: f.sign.y + (f.gate === 'bottom' ? 8 : -2), r: 22 });
      f.plots.forEach(function (p, i) { list.push({ type: 'plot', area: f.area, i: i, key: f.area + '-' + i, p: p, x: p.x + p.w / 2, y: p.y + p.h / 2 + 4, r: 18 }); });
    });
    list.push({ type: 'shop', x: SP.shop.x + 34, y: SP.shop.y + SP.shop.h + 6, r: 30, box: SP.shop });
    list.push({ type: 'board', x: SP.board.x + 18, y: SP.board.y + SP.board.h + 6, r: 24, box: SP.board });
    list.push({ type: 'barn', x: SP.barn.x + 42, y: SP.barn.y + SP.barn.h + 6, r: 28, box: SP.barn });
    list.push({ type: 'restaurant', x: SP.restaurant.x + 42, y: SP.restaurant.y + SP.restaurant.h + 6, r: 30, box: SP.restaurant });
    list.push({ type: 'house', x: SP.house.x + 42, y: SP.house.y + SP.house.h + 8, r: 24, box: SP.house });
    return list;
  })();
  function spotOf(type) { return SPOTS.filter(function (s) { return s.type === type; })[0]; }
  function signOf(ai) { return SPOTS.filter(function (s) { return s.type === 'sign' && s.area === ai; })[0]; }
  function plotOf(key) { return SPOTS.filter(function (s) { return s.key === key; })[0]; }

  /* animals wander inside the pen */
  var herd = [];
  function syncHerd() {
    var f = cur().farm, P = A.spots.pen, keep = {};
    herd.forEach(function (a) { keep[a.id] = a; });
    herd = (f.animals || []).map(function (a, n) {
      var o = keep[a.id] || { id: a.id, x: P.x + 24 + (n * 37) % (P.w - 48), y: P.y + 30 + (n * 23) % (P.h - 56), tx: 0, ty: 0, wait: Math.random() * 2, dir: 1, f: 0, anim: 0 };
      o.k = a.k; o.rec = a; return o;
    });
  }
  function stepHerd(dt) {
    var P = A.spots.pen;
    herd.forEach(function (a) {
      if (live() && Math.hypot(player.x - a.x, player.y - a.y) < 30) { a.wait = Math.max(a.wait, .6); a.f = 0; return; }   // stand still when the farmer comes over
      if (a.wait > 0) { a.wait -= dt; a.f = 0; if (a.wait <= 0) { a.tx = P.x + 16 + Math.random() * (P.w - 32); a.ty = P.y + 26 + Math.random() * (P.h - 44); } return; }
      var dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
      if (d < 1.5 || !a.tx) { a.wait = 1.5 + Math.random() * 3.5; return; }
      var sp = (a.k === 'cow' || a.k === 'sheep' ? 9 : 13) * dt;
      a.x += dx / d * Math.min(sp, d); a.y += dy / d * Math.min(sp, d); a.dir = dx < 0 ? -1 : 1;
      a.anim += dt * 6; a.f = Math.floor(a.anim) % 2;
    });
  }
  /* ---------- the Pollan teachers and staff walking around the farm ----------
     To add someone, add a line: name (Vietnamese and English), kind (teacher, guard or cleaner) and how they look
     (see makePerson in farm-art.js). */
  var SKIN = ['#F1C7A0', '#E8B48C', '#F5D0B0', '#DDA57E'], BLACK = '#1E1A18', DARK = '#3A2418', BROWN = '#5A3420';
  var STAFF = [
    { vi: 'Thầy Bảo', en: 'Mr Bảo', kind: 'teacher', look: { skin: SKIN[1], hair: BLACK, style: 'short', glasses: true, shirt: '#2F6DB5', bottom: '#33384A', book: '#E85D3B' } },
    { vi: 'Thầy Minh', en: 'Mr Minh', kind: 'teacher', look: { skin: SKIN[0], hair: BLACK, style: 'short', shirt: '#1A7D3D', bottom: '#2E2E2E', book: '#F2C94C' } },
    { vi: 'Thầy Danh', en: 'Mr Danh', kind: 'teacher', look: { skin: SKIN[3], hair: DARK, style: 'short', shirt: '#F4F1EA', shirtD: '#D6D0C4', bottom: '#3A4150', book: '#2F6DB5' } },
    { vi: 'Cô Hân', en: 'Ms Hân', kind: 'teacher', look: { skin: SKIN[2], hair: BLACK, style: 'long', shirt: '#E85D75', skirt: true, bottom: '#2F3A5C' } },
    { vi: 'Cô Hiền', en: 'Ms Hiền', kind: 'teacher', look: { skin: SKIN[0], hair: DARK, style: 'bob', shirt: '#F2A93B', skirt: true, bottom: '#2F3A5C', book: '#1A7D3D' } },
    { vi: 'Cô Ngà', en: 'Ms Ngà', kind: 'teacher', look: { skin: SKIN[2], hair: BLACK, style: 'bun', shirt: '#8E5CC2', bottom: '#2E2E3A' } },
    { vi: 'Cô Hà', en: 'Ms Hà', kind: 'teacher', look: { skin: SKIN[1], hair: BLACK, style: 'pony', shirt: '#2FA3A3', skirt: true, bottom: '#5A3D2B' } },
    { vi: 'Cô Dương', en: 'Ms Dương', kind: 'teacher', look: { skin: SKIN[0], hair: BROWN, style: 'long', shirt: '#F5D547', shirtD: '#D9B52A', skirt: true, bottom: '#6B4A2B', book: '#C0392B' } },
    { vi: 'Cô Tiên', en: 'Ms Tiên', kind: 'teacher', look: { skin: SKIN[2], hair: BLACK, style: 'long', glasses: true, shirt: '#FFFFFF', shirtD: '#DADDE2', skirt: true, bottom: '#C0392B' } },
    { vi: 'Cô Nhi', en: 'Ms Nhi', kind: 'teacher', look: { skin: SKIN[0], hair: BROWN, style: 'bob', shirt: '#5DAE72', skirt: true, bottom: '#24323F', book: '#8E5CC2' } },
    { vi: 'Cô Duyên', en: 'Ms Duyên', kind: 'teacher', look: { skin: SKIN[1], hair: DARK, style: 'bun', glasses: true, shirt: '#D9534F', bottom: '#33384A' } },
    { vi: 'Cô Huyền', en: 'Ms Huyền', kind: 'teacher', look: { skin: SKIN[2], hair: BLACK, style: 'pony', shirt: '#4A90E2', skirt: true, bottom: '#E9E4D8', book: '#F2A93B' } },
    { vi: 'Cô Mai', en: 'Ms Mai', kind: 'teacher', look: { skin: SKIN[0], hair: BLACK, style: 'long', shirt: '#F28CB1', skirt: true, bottom: '#5B4A7A' } },
    { vi: 'Chú bảo vệ', en: 'The guard', kind: 'guard', look: { skin: SKIN[3], cap: '#2B3A67', shirt: '#7FA7C9', shirtD: '#5F86A8', bottom: '#2B3A67', badge: true } },
    { vi: 'Cô lao công', en: 'The cleaner', kind: 'cleaner', look: { skin: SKIN[1], scarf: '#E9A23B', shirt: '#5B9E5B', apron: '#BFE3F2', skirt: true, bottom: '#3E5F3E', broom: true } }
  ];
  var LINES = {
    teacher: [
      ['Hello! Ready to learn some new words?', 'Chào em! Sẵn sàng học từ mới chưa?'],
      ['Practise a little every day.', 'Mỗi ngày luyện một chút nhé.'],
      ['Say the word out loud. It helps you remember.', 'Đọc to từ lên, em sẽ nhớ lâu hơn.'],
      ['Great job! Keep going!', 'Giỏi lắm! Cố lên nhé!'],
      ['Mistakes help us learn.', 'Sai cũng là một cách để học.'],
      ['Try to use a new word in a sentence.', 'Thử đặt một câu với từ mới nhé.'],
      ['What is your favourite word today?', 'Hôm nay em thích từ nào nhất?'],
      ['Sow a seed and learn a word!', 'Gieo một hạt, học một từ nhé!']
    ],
    guard: [
      ['Good morning! I keep the farm safe.', 'Chào buổi sáng! Chú trông nông trại cho các em.'],
      ['Walk carefully on the road!', 'Đi đường cẩn thận nhé!'],
      ['See you tomorrow!', 'Mai gặp lại nhé!']
    ],
    cleaner: [
      ['Keep the farm clean, please!', 'Giữ nông trại sạch đẹp nhé!'],
      ['Put your rubbish in the bin.', 'Bỏ rác vào thùng nhé.'],
      ['What a beautiful day!', 'Hôm nay trời đẹp quá!']
    ]
  };
  var DUE_LINE = ['You have words to review today!', 'Hôm nay em có {n} từ cần ôn đó!'];
  function staffName(n) { return lang === 'en' ? n.d.en : n.d.vi; }
  /* where each kind likes to walk: teachers use every road, the guard stays near the gate, the cleaner near the buildings */
  function staffSpot(n) {
    var SP = A.spots, rs = A.roads;
    for (var k = 0; k < 20; k++) {
      var x, y;
      if (n.d.kind === 'guard') { x = A.spawn.x + (Math.random() - .5) * 260; y = A.spawn.y + 30 + (Math.random() - .5) * 120; }
      else if (n.d.kind === 'cleaner') {
        var b = [SP.shop, SP.board, SP.restaurant, SP.house, SP.barn][Math.floor(Math.random() * 5)];
        x = b.x + Math.random() * b.w; y = b.y + b.h + 8 + Math.random() * 24;
      } else { var r = rs[Math.floor(Math.random() * rs.length)]; x = r[0] + 8 + Math.random() * (r[2] - 16); y = r[1] + 10 + Math.random() * (r[3] - 14); }
      if (!hit(x, y)) return { x: x, y: y };
    }
    return { x: A.spawn.x, y: A.spawn.y + 30 };
  }
  var staff = STAFF.map(function (d, i) {
    var n = { d: d, i: i, art: A.makePerson(d.look), dir: 'down', f: 0, anim: Math.random() * 2, path: null, wait: Math.random() * 3, say: null, line: Math.floor(Math.random() * 8) };
    var p = staffSpot(n); n.x = p.x; n.y = p.y;
    return n;
  });
  var pathBudget = 0;
  function stepStaff(dt) {
    pathBudget = 1;   // at most one path search a frame, so phones stay smooth
    staff.forEach(function (n) {
      if (n.say) { n.say.t -= dt; if (n.say.t <= 0) n.say = null; }
      var dp = Math.hypot(player.x - n.x, player.y - n.y);
      if (live() && dp < 26) {   // stop and look at the farmer
        n.f = 0; n.wait = Math.max(n.wait, .8);
        var fx = player.x - n.x, fy = player.y - n.y;
        n.dir = Math.abs(fx) > Math.abs(fy) ? (fx > 0 ? 'right' : 'left') : (fy > 0 ? 'down' : 'up');
        return;
      }
      if (n.wait > 0) {
        n.wait -= dt;
        if (n.d.kind === 'cleaner' && !calm) { n.anim += dt * 3; n.f = Math.floor(n.anim) % 2; } else n.f = 0;   // sweeping
        return;
      }
      if (!n.path || !n.path.length) {
        if (pathBudget <= 0) return;
        pathBudget--;
        var tg = staffSpot(n); n.path = findPath(tg.x, tg.y, n);
        if (!n.path || !n.path.length) { n.path = null; n.wait = 1 + Math.random() * 2; }
        return;
      }
      var tp = n.path[0], dx = tp.x - n.x, dy = tp.y - n.y, d = Math.hypot(dx, dy), sp = (n.d.kind === 'guard' ? 20 : 24) * dt;
      if (d < 1.2) { n.path.shift(); if (!n.path.length) { n.path = null; n.wait = 2 + Math.random() * (n.d.kind === 'teacher' ? 5 : 3); } return; }
      n.x += dx / d * Math.min(sp, d); n.y += dy / d * Math.min(sp, d);
      n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      n.anim += dt * 5; n.f = Math.floor(n.anim) % 2;
    });
  }
  /* their voices: ElevenLabs recordings (audio/staff), the device voice only if a recording cannot load */
  var STAFF_REC = window.POLLAN_STAFF_AUDIO || {}, staffBuf = {};
  function staffVoice(n) { return /^Thầy/.test(n.d.vi) || n.d.kind === 'guard' ? 'male' : 'female'; }
  function loadStaff(v) {
    if (!staffBuf[v] && window.fetch && (window.AudioContext || window.webkitAudioContext)) {
      var c = audio();
      staffBuf[v] = fetch('audio/staff/' + v + '.mp3?v=20261212a').then(function (r) {
        if (!r.ok) throw new Error('audio ' + r.status);
        return r.arrayBuffer();
      }).then(function (ab) { return new Promise(function (ok, no) { c.decodeAudioData(ab, ok, no); }); });
      staffBuf[v].catch(function () { staffBuf[v] = null; });
    }
    return staffBuf[v];
  }
  function sayStaff(v, i, text) {
    var tm = STAFF_REC[v] && STAFF_REC[v][i], c;
    if (!tm) { tts(text); return; }
    var my = ++recSeq, late = false;
    try { c = audio(); if (canTTS) speechSynthesis.cancel(); } catch (e) { tts(text); return; }
    if (recSrc) { try { recSrc.stop(); } catch (e) {} recSrc = null; }
    var timer = setTimeout(function () { if (my === recSeq) { late = true; tts(text); } }, 2500);
    var p = loadStaff(v);
    if (!p) { clearTimeout(timer); tts(text); return; }
    p.then(function (buf) {
      clearTimeout(timer);
      if (my !== recSeq || late) return;
      var s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination);
      s.start(0, tm[0], Math.max(.1, tm[1] - tm[0])); recSrc = s;
    }).catch(function () { clearTimeout(timer); if (my === recSeq && !late) tts(text); });
  }
  function talkTo(n) {
    var due = mode === 'play' ? dueAll().length : 0, ln, idx;
    if (n.d.kind === 'teacher' && due && !n.toldDue) { n.toldDue = true; ln = [DUE_LINE[0], DUE_LINE[1].replace('{n}', due)]; idx = 8; }
    else { var L = LINES[n.d.kind], k = n.line % L.length; ln = L[k]; n.line++; idx = n.d.kind === 'teacher' ? k : 9 + k; }
    n.say = { en: ln[0], vi: ln[1], t: 5 }; n.wait = Math.max(n.wait, 5);
    if (soundOn) sayStaff(staffVoice(n), idx, ln[0]); else sfx('coin');
  }

  function animalReady(rec) { return Date.now() - (rec.t || 0) >= animalDef(rec.k).min * 60000; }

  /* plot status for the farm being shown */
  function plotState(sp) {
    var c = cur(), f = c.farm;
    if (!unlocked(sp.area, c.prog)) return { s: 'locked' };
    if ((f.owned || []).indexOf(sp.key) < 0) return { s: 'forsale' };
    var cr = f.crops && f.crops[sp.key];
    if (!cr) return { s: 'empty' };
    var def = cropDef(cr.c), total = def.min * 60000, el = Date.now() - (cr.t || 0), fr = el / total;
    return { s: fr >= 1 ? 'ripe' : 'growing', crop: def, stage: fr >= 1 ? 3 : fr < .25 ? 0 : fr < .6 ? 1 : 2, left: total - el };
  }

  /* ---------- walking: collision, keyboard, joystick, tap-to-go with path finding ---------- */
  function hit(x, y) { return A.isBlockedPx(x - 4, y - 4) || A.isBlockedPx(x + 3, y - 4) || A.isBlockedPx(x - 4, y - 1) || A.isBlockedPx(x + 3, y - 1); }
  function clearLine(a, b) {
    var d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 3);
    for (var i = 1; i <= n; i++) if (hit(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
    return true;
  }
  function findPath(tx, ty, who) {
    who = who || player;
    var GW = A.GW, GH = A.GH, C8 = A.C8, B = A.blocked;
    var sx = Math.floor(who.x / C8), sy = Math.floor((who.y - 2) / C8), ex = Math.floor(tx / C8), ey = Math.floor((ty - 2) / C8);
    if (ex < 0 || ey < 0 || ex >= GW || ey >= GH) return null;
    var goalFree = !B[ey * GW + ex];
    if (!goalFree) {
      var best = null, bd = 1e9;
      for (var r = 1; r <= 6 && !best; r++) for (var j = -r; j <= r; j++) for (var i = -r; i <= r; i++) {
        var x = ex + i, y = ey + j; if (x < 0 || y < 0 || x >= GW || y >= GH || B[y * GW + x]) continue;
        var d = i * i + j * j; if (d < bd) { bd = d; best = [x, y]; }
      }
      if (!best) return null; ex = best[0]; ey = best[1];
    }
    var prev = new Int32Array(GW * GH).fill(-1), q = [sx + sy * GW], head = 0, goal = ex + ey * GW;
    prev[q[0]] = q[0];
    var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    while (head < q.length) {
      var c = q[head++]; if (c === goal) break;
      var cx = c % GW, cy = (c / GW) | 0;
      for (var k = 0; k < 8; k++) {
        var nx = cx + DIRS[k][0], ny = cy + DIRS[k][1];
        if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
        var n = nx + ny * GW; if (prev[n] !== -1 || B[n]) continue;
        if (k > 3 && (B[cx + ny * GW] || B[nx + cy * GW])) continue;
        prev[n] = c; q.push(n);
      }
    }
    if (prev[goal] === -1) return null;
    var pts = [], cc = goal;
    while (cc !== prev[cc]) { pts.push({ x: (cc % GW) * C8 + 4, y: ((cc / GW) | 0) * C8 + 6 }); cc = prev[cc]; }
    pts.reverse();
    if (goalFree && pts.length) pts[pts.length - 1] = { x: tx, y: ty };
    // skip corners we can walk straight past
    var out = [], from = { x: who.x, y: who.y };
    for (var m = 0; m < pts.length; m++) {
      var nxt = pts[m + 1];
      if (nxt && clearLine(from, nxt)) continue;
      out.push(pts[m]); from = pts[m];
    }
    return out;
  }
  function walkTo(x, y, then) {
    player.path = findPath(x, y);
    player.then = player.path ? then || null : null;
    if (player.path && !player.path.length) { player.path = null; if (then) then(); }
    else if (!player.path && then) then();
  }
  function moveBy(dx, dy) {
    var moved = false;
    if (dx && !hit(player.x + dx, player.y)) { player.x += dx; moved = true; }
    if (dy && !hit(player.x, player.y + dy)) { player.y += dy; moved = true; }
    if (Math.abs(dx) > Math.abs(dy)) player.dir = dx > 0 ? 'right' : 'left'; else if (dy) player.dir = dy > 0 ? 'down' : 'up';
    return moved;
  }
  function inputVec() {
    var x = 0, y = 0;
    if (keys.ArrowLeft || keys.KeyA) x -= 1; if (keys.ArrowRight || keys.KeyD) x += 1;
    if (keys.ArrowUp || keys.KeyW) y -= 1; if (keys.ArrowDown || keys.KeyS) y += 1;
    if (joy) { var jm = Math.hypot(joy.x, joy.y); if (jm > .18) { x = joy.x; y = joy.y; } }
    else if (stick && stick.active) {
      var dx = (stick.x - stick.sx) / 44, dy = (stick.y - stick.sy) / 44, m = Math.hypot(dx, dy);
      if (m > .2) { var k = Math.min(1, (m - .2) / .8) / m; x = dx * k; y = dy * k; }
    }
    var l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    return { x: x, y: y };
  }

  /* the nearest thing to use */
  function nearest() {
    var best = null, bd = 1e9;
    SPOTS.forEach(function (s) {
      var d = Math.hypot(player.x - s.x, player.y - s.y);
      if (s.type === 'plot') { var p = s.p; if (player.x >= p.x - 3 && player.x <= p.x + p.w + 3 && player.y >= p.y && player.y <= p.y + p.h + 6) d *= .5; }
      if (d < s.r && d < bd) { bd = d; best = s; }
    });
    herd.forEach(function (a) { var d = Math.hypot(player.x - a.x, player.y - a.y); if (d < 20 && d < bd) { bd = d; best = { type: 'animal', a: a, x: a.x, y: a.y, r: 20 }; } });
    staff.forEach(function (n) { var d = Math.hypot(player.x - n.x, player.y - n.y); if (d < 24 && d < bd) { bd = d; best = { type: 'npc', n: n, x: n.x, y: n.y, r: 24 }; } });
    return best;
  }
  function describe(it) {
    if (!it) return { label: touchy ? t('hintTouch') : t('hintKeys'), idle: true };
    if (it.type === 'npc') return { label: t('aTalk'), sub: staffName(it.n) };
    if (mode === 'visit' && it.type !== 'board') return { label: t('aVisiting'), sub: visitView.name, idle: true };
    switch (it.type) {
      case 'sign': return { label: t('aSign'), sub: t('bookT', { n: it.area + 1, cefr: AREAS[it.area].cefr }) };
      case 'plot':
        var ps = plotState(it);
        if (ps.s === 'locked') return { label: t('aLocked'), sub: t('zone', { n: it.area + 1 }) + ' · ' + AREAS[it.area].cefr };
        if (ps.s === 'forsale') return { label: t('aBuyPlot'), sub: plotPrice(farm) + ' ' + t('coins') };
        if (ps.s === 'empty') return { label: t('aPlant'), sub: t('plusWord') };
        if (ps.s === 'ripe') return { label: t('aHarvest'), sub: cropName(ps.crop) + ' +' + ps.crop.sell };
        return { label: t('aGrowing', { crop: cropName(ps.crop) }), sub: t('aLeft', { t: fmtDur(ps.left) }), idle: true };
      case 'shop': return { label: t('aShop') };
      case 'barn': return { label: t('aBarn') };
      case 'board': return { label: t('aBoard') };
      case 'restaurant': return { label: t('aRest') };
      case 'house': return { label: t('aHouse'), sub: t('bSet') };
      case 'animal':
        var def = animalDef(it.a.k);
        if (animalReady(it.a.rec)) return { label: t('aCollect', { p: productName(def) }), sub: '+' + def.val + ' ' + t('coins') };
        return { label: lang === 'en' ? def.en : def.vi + ' (' + def.en + ')', sub: t('aLeft', { t: fmtDur(def.min * 60000 - (Date.now() - it.a.rec.t)) }), idle: true };
    }
    return { label: '' };
  }
  function act(it) {
    if (!it || !live()) return;
    if (it.type === 'npc') return talkTo(it.n);
    if (mode === 'visit') { if (it.type === 'board') openBoard('rank'); else toast(t('visitOnly')); return; }
    switch (it.type) {
      case 'sign': return openBook(it.area);
      case 'shop': return openShop();
      case 'barn': return openBarn();
      case 'board': return openBoard('rank');
      case 'restaurant': return openRestaurant();
      case 'house': return openSettings();
      case 'animal': return collect(it.a);
      case 'plot':
        var ps = plotState(it);
        if (ps.s === 'locked') return openBook(it.area);
        if (ps.s === 'forsale') return buyPlot(it);
        if (ps.s === 'empty') return openSow(it);
        if (ps.s === 'ripe') return harvest(it, ps.crop);
        return toast(t('aGrowing', { crop: cropName(ps.crop) }) + ' · ' + t('aLeft', { t: fmtDur(ps.left) }));
    }
  }

  /* ---------- farm actions ---------- */
  function buyPlot(it) {
    var price = plotPrice(farm);
    if (coins() < price) { sfx('wrong'); return toast(t('noCoins')); }
    farm.owned.push(it.key); addCoins(-price); sfx('buy'); pop(it.key); floatAt(it.x, it.y - 18, '-' + price, '#FFE08A');
    toast(t('bought', { what: lang === 'en' ? 'a plot' : 'ô đất' }));
  }
  function plant(it, cropId) {
    if (!(farm.bag[cropId] > 0) || farm.crops[it.key]) return;
    farm.bag[cropId]--; if (!farm.bag[cropId]) delete farm.bag[cropId];
    farm.crops[it.key] = { c: cropId, t: Date.now() };
    queueFarm(); sfx('plant'); pop(it.key);
    toast(t('planted', { crop: cropName(cropDef(cropId)) }));
  }
  /* sowing is how new words are learnt: one new word from the plot's area for every seed */
  function openSow(it) {
    var kinds = CROPS.filter(function (c) { return farm.bag[c.id] > 0; });
    if (!kinds.length) { sfx('wrong'); toast(t('noSeeds')); return openShop(); }
    openPanel(t('sowT'), t('zone', { n: it.area + 1 }) + ' · ' + AREAS[it.area].cefr, function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('sowNote') }));
      body.appendChild(h('ul', { 'class': 'rows' }, kinds.map(function (c) {
        return h('li', { 'class': 'row' }, [iconImg(A.icon(c.id, 'seedbag')), h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: cropName(c) }), h('span', { 'class': 's', text: t('have', { n: farm.bag[c.id] }) + ' · ' + fmtDur(c.min * 60000) + ' · ' + t('profit', { n: c.sell - c.cost }) })]),
          h('button', { type: 'button', 'class': 'gbuy', text: t('plantBtn'), onclick: function () { closePanel(); sow(it, c.id); } })]);
      })));
    });
  }
  function nextWord(ai) { return AREAS[ai].words.filter(function (w) { return !st(w); })[0] || null; }
  function sow(it, cropId) {
    var w = nextWord(it.area);
    if (!w) { plant(it, cropId); toast(t('allLearned')); return; }
    wordCard(w, function () {
      var before = AREAS.map(function (a, i) { return unlocked(i); });
      prog[w.id] = { word_id: w.id, box: 1, due_on: addDays(1), learned_on: today(), wrong: 0 };
      queueSave(w.id); touchStreak(); statsDirty = true;
      plant(it, cropId);
      floatAt(it.x, it.y - 30, t('plusWord'), '#C8F1FF');
      announceUnlocks(before);
    });
  }
  function announceUnlocks(before) {
    AREAS.forEach(function (a, i) { if (!before[i] && unlocked(i)) { sfx('unlock'); shake(.3); toast(t('unlocked', { n: i + 1, cefr: a.cefr })); } });
  }
  function harvest(it, def) {
    delete farm.crops[it.key];
    farm.basket[def.id] = (farm.basket[def.id] || 0) + YIELD;
    addCoins(def.sell); sfx('harvest'); pop(it.key); shake(.18);
    floatAt(it.x, it.y - 20, '+' + def.sell, '#FFE08A');
    toast(t('harvested', { crop: cropName(def), n: def.sell, k: YIELD }));
  }
  function collect(a) {
    var def = animalDef(a.k);
    if (!animalReady(a.rec)) return toast(t('notReady', { a: lang === 'en' ? def.en : def.vi, p: productName(def), t: fmtDur(def.min * 60000 - (Date.now() - a.rec.t)) }));
    a.rec.t = Date.now(); addCoins(def.val); sfx('coin'); floatAt(a.x, a.y - 20, '+' + def.val, '#FFE08A');
  }
  function buyAnimal(def) {
    if (farm.animals.length >= MAX_ANIMALS) { sfx('wrong'); return toast(t('penFull')); }
    if (coins() < def.price) { sfx('wrong'); return toast(t('noCoins')); }
    farm.animals.push({ k: def.id, id: Math.random().toString(36).slice(2, 9), t: Date.now() });
    addCoins(-def.price); syncHerd(); sfx('buy'); toast(t('bought', { what: lang === 'en' ? 'a ' + def.en : def.vi }));
  }
  function buySeeds(def, n) {
    var cost = def.cost * n;
    if (!isOpen(def)) return false;
    if (coins() < cost) { sfx('wrong'); toast(t('noCoins')); return false; }
    farm.bag[def.id] = (farm.bag[def.id] || 0) + n; addCoins(-cost); sfx('buy');
    toast(t('bought', { what: n + ' × ' + cropName(def) })); return true;
  }
  function cook(d) {
    if (!canCook(d)) return;
    Object.keys(d.need).forEach(function (k) { farm.basket[k] -= d.need[k]; if (farm.basket[k] <= 0) delete farm.basket[k]; });
    farm.dishes[d.id] = (farm.dishes[d.id] || 0) + 1; queueFarm(); sfx('plant');
    toast(t('cooked', { dish: dishName(d) }));
  }
  function sellDish(d) {
    var n = farm.dishes[d.id] || 0; if (!n) return;
    var c = n * d.price, s = spotOf('restaurant');
    delete farm.dishes[d.id]; farm.rest = (farm.rest || 0) + c;
    addCoins(c); sfx('coin'); floatAt(s.x, s.y - 40, '+' + c, '#FFE08A');
    toast(t('sold', { n: n, dish: dishName(d), c: c }));
  }

  /* ---------- game feel: floating numbers, pops, a small shake ---------- */
  function floatAt(x, y, text, color) { floats.push({ x: x, y: y, text: text, color: color || '#fff', t: 0 }); }
  function pop(key) { pops[key] = performance.now(); }
  function shake(n) { if (!calm) trauma = Math.min(1, trauma + n); }
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.hidden = false; toastEl.style.opacity = '1';
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.style.opacity = '0'; setTimeout(function () { toastEl.hidden = true; }, 260); }, 2600);
  }

  /* ---------- the loop ---------- */
  var last = performance.now(), clock = 0;
  function frame(now) {
    var dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; clock += dt;
    try { update(dt); draw(); } catch (e) { if (window.console) console.error(e); }
    requestAnimationFrame(frame);
  }
  function update(dt) {
    var on = live() && !busy();
    if (on) {
      var v = inputVec(), sp = 78 * dt, moving = false;
      if (v.x || v.y) { player.path = null; player.then = null; moving = moveBy(v.x * sp, v.y * sp); }
      else if (player.path && player.path.length) {
        var tgt = player.path[0], dx = tgt.x - player.x, dy = tgt.y - player.y, d = Math.hypot(dx, dy);
        if (d < 1.2) { player.path.shift(); if (!player.path.length) { player.path = null; var then = player.then; player.then = null; if (then) then(); } }
        else {
          moving = moveBy(dx / d * Math.min(sp, d), dy / d * Math.min(sp, d));
          if (!moving) {   // blocked: if we are next to where we were going, count it as arrived
            var end = player.path[player.path.length - 1], cb = player.then;
            player.path = null; player.then = null;
            if (cb && Math.hypot(end.x - player.x, end.y - player.y) < 16) cb();
          }
        }
      }
      player.moving = moving; if (moving) player.anim += dt * 9; else player.anim = 0;
    } else player.moving = false;
    stepHerd(dt); stepStaff(dt);
    // the camera follows with frame-rate independent smoothing and stays inside the map
    zoom += (zoomTarget - zoom) * (1 - Math.exp(-10 * dt)); if (Math.abs(zoom - zoomTarget) < .01) zoom = zoomTarget;
    var tx = player.x, ty = player.y - 8;
    if (overview) { tx = A.PW / 2; ty = A.PH / 2; }
    if (mode === 'demo' || mode === 'boot') { tx = A.spawn.x + Math.sin(clock * .12) * 160; ty = A.spawn.y - 40 + Math.cos(clock * .09) * 90; }
    var k = 1 - Math.exp(-7 * dt); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    var vw = canvas.width / zoom, vh = canvas.height / zoom;
    cam.x = vw >= A.PW ? A.PW / 2 : Math.max(vw / 2, Math.min(A.PW - vw / 2, cam.x));
    cam.y = vh >= A.PH ? A.PH / 2 : Math.max(vh / 2, Math.min(A.PH - vh / 2, cam.y));
    trauma = Math.max(0, trauma - dt * 1.6);
    floats = floats.filter(function (f) { f.t += dt; return f.t < 1.3; });
    near = live() ? nearest() : null;
    if (mode === 'play') hudClock();
    stepLoader();
    if (live()) {
      var d2 = describe(near), key = d2.label + '|' + (d2.sub || '') + '|' + !!d2.idle;
      if (key !== lastAct) { lastAct = key; setAct(d2); }
    }
  }
  function camOffset() {
    var z = zoom, sh = trauma * trauma;
    return {
      x: Math.round(canvas.width / 2 - cam.x * z + (sh ? Math.sin(clock * 47) * 6 * sh * dpr : 0)),
      y: Math.round(canvas.height / 2 - cam.y * z + (sh ? Math.sin(clock * 61) * 4 * sh * dpr : 0))
    };
  }
  function roundRect(x, y, w, hh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function draw() {
    var W = canvas.width, Hh = canvas.height, z = zoom, o = camOffset(), ox = o.x, oy = o.y;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#2E8B3E'; ctx.fillRect(0, 0, W, Hh);
    ctx.setTransform(z, 0, 0, z, ox, oy);
    ctx.drawImage(A.world, 0, 0);
    var vx = -ox / z, vy = -oy / z, vw = W / z, vh = Hh / z;
    A.drawSparkles(ctx, clock, vx, vy, vw, vh);
    var nowp = performance.now();
    // plots and crops
    SPOTS.forEach(function (s) {
      if (s.type !== 'plot') return;
      var p = s.p; if (p.x > vx + vw || p.x + p.w < vx || p.y > vy + vh || p.y + p.h < vy) return;
      var ps = plotState(s), pt = pops[s.key], sc = 1;
      if (pt && nowp - pt < 320 && !calm) { var u = (nowp - pt) / 320; sc = 1 + .22 * Math.sin(u * Math.PI) * (1 - u); }
      if (sc !== 1) { ctx.save(); ctx.translate(s.x, p.y + p.h / 2); ctx.scale(sc, sc); ctx.translate(-s.x, -(p.y + p.h / 2)); }
      A.drawPlot(ctx, p, ps.s === 'locked' ? 'locked' : ps.s === 'forsale' ? 'forsale' : 'soil');
      if (ps.crop) A.drawCrop(ctx, ps.crop.id, ps.stage, p.x, p.y);
      if (ps.s === 'ripe' && Math.floor(clock * 2 + s.i) % 3 === 0) { A.rect(ctx, p.x + p.w - 5, p.y + 2, 3, 1, '#FFF5B0'); A.rect(ctx, p.x + p.w - 4, p.y + 1, 1, 3, '#FFF5B0'); }
      if (sc !== 1) ctx.restore();
    });
    // corner brackets around what you can use
    if (near && live()) {
      var hx, hy, hw, hh;
      if (near.type === 'plot') { hx = near.p.x - 2; hy = near.p.y - 2; hw = near.p.w + 4; hh = near.p.h + 4; }
      else if (near.type === 'animal') { hx = near.a.x - 11; hy = near.a.y - 17; hw = 22; hh = 20; }
      else if (near.type === 'npc') { hx = near.n.x - 10; hy = near.n.y - 26; hw = 20; hh = 28; }
      else if (near.box) { hx = near.box.x - 2; hy = near.box.y - 2; hw = near.box.w + 4; hh = near.box.h + 4; }
      else { hx = near.x - 10; hy = near.y - 30; hw = 20; hh = 30; }
      var col = '#FFC531', L = 5;
      [[hx, hy, L, 2], [hx, hy, 2, L], [hx + hw - L, hy, L, 2], [hx + hw - 2, hy, 2, L], [hx, hy + hh - 2, L, 2], [hx, hy + hh - L, 2, L], [hx + hw - L, hy + hh - 2, L, 2], [hx + hw - 2, hy + hh - L, 2, L]].forEach(function (r) { A.rect(ctx, r[0], r[1], r[2], r[3], col); });
    }
    // everything that stands up, back to front
    var ents = [];
    A.props.forEach(function (pr) { if (pr.x + 60 > vx && pr.x - 60 < vx + vw && pr.y + 10 > vy && pr.y - 100 < vy + vh) ents.push({ y: pr.y, pr: pr }); });
    herd.forEach(function (a) { ents.push({ y: a.y, a: a }); });
    staff.forEach(function (n) { if (n.x + 20 > vx && n.x - 20 < vx + vw && n.y + 10 > vy && n.y - 40 < vy + vh) ents.push({ y: n.y, n: n }); });
    if (live()) ents.push({ y: player.y, me: true });
    ents.sort(function (a, b) { return a.y - b.y; });
    ents.forEach(function (e) {
      if (e.pr) A.drawProp(ctx, e.pr, clock);
      else if (e.n) A.drawPerson(ctx, e.n.art, Math.round(e.n.x), Math.round(e.n.y), e.n.dir, e.n.f);
      else if (e.a) {
        A.drawAnimal(ctx, e.a.k, Math.round(e.a.x), Math.round(e.a.y), e.a.dir, e.a.f);
        if (animalReady(e.a.rec)) {
          var bx = Math.round(e.a.x), by = Math.round(e.a.y - 24 - (calm ? 0 : Math.abs(Math.sin(clock * 3)) * 2));
          A.rect(ctx, bx - 5, by, 10, 9, '#FFFFFF'); A.rect(ctx, bx - 1, by + 9, 2, 2, '#FFFFFF');
          A.rect(ctx, bx - 3, by + 2, 6, 5, { chicken: '#F7EBD3', duck: '#CFE7D6', pig: '#7A5230', sheep: '#EDEAE2', cow: '#BFE3FF' }[e.a.k] || '#FFC531');
        }
      } else A.drawPenguin(ctx, Math.round(player.x), Math.round(player.y), player.dir, player.moving ? Math.floor(player.anim) % 2 : 0);
    });
    // labels in screen space, so the text stays sharp
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var shade = live() ? nightShade() : 0;
    if (shade) { ctx.fillStyle = 'rgba(16,24,70,' + shade.toFixed(3) + ')'; ctx.fillRect(0, 0, W, Hh); }
    var fs = Math.round(12 * dpr);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    function chip(x, y, text, bg, fg, border) {
      ctx.font = '700 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif';
      var w = ctx.measureText(text).width + 14 * dpr, hgt = fs + 9 * dpr;
      ctx.fillStyle = bg; roundRect(x - w / 2, y - hgt / 2, w, hgt, 6 * dpr); ctx.fill();
      ctx.lineWidth = 1.5 * dpr; ctx.strokeStyle = border || '#8B5A3C'; ctx.stroke();
      ctx.fillStyle = fg; ctx.fillText(text, x, y + .5 * dpr);
    }
    function sxy(x, y) { return [ox + x * z, oy + y * z]; }
    function bubble(x, y, say, who) {
      var f1 = Math.round(13 * dpr), f2 = Math.round(11.5 * dpr), pad = 8 * dpr, maxW = Math.min(W - 16 * dpr, 260 * dpr);
      function wrap(text, font) {
        ctx.font = font; var words = text.split(' '), lines = [], ln = '';
        words.forEach(function (w) { var tr = ln ? ln + ' ' + w : w; if (ctx.measureText(tr).width > maxW - pad * 2 && ln) { lines.push(ln); ln = w; } else ln = tr; });
        if (ln) lines.push(ln); return lines;
      }
      var fWho = '800 ' + f2 + 'px "Be Vietnam Pro", system-ui, sans-serif', fEn = '700 ' + f1 + 'px "Be Vietnam Pro", system-ui, sans-serif', fVi = '500 ' + f2 + 'px "Be Vietnam Pro", system-ui, sans-serif';
      var en = wrap(say.en, fEn), vi = lang === 'en' ? [] : wrap(say.vi, fVi), w = 0;
      ctx.font = fWho; w = Math.max(w, ctx.measureText(who).width);
      ctx.font = fEn; en.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); });
      ctx.font = fVi; vi.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); });
      w += pad * 2;
      var lh1 = f1 * 1.3, lh2 = f2 * 1.3, hgt = pad * 2 + lh2 + en.length * lh1 + vi.length * lh2;
      var bx = Math.max(8 * dpr, Math.min(W - w - 8 * dpr, x - w / 2)), by = Math.max(8 * dpr, y - hgt - 8 * dpr);
      ctx.globalAlpha = Math.min(1, say.t * 2);
      ctx.fillStyle = '#FFFFFF'; roundRect(bx, by, w, hgt, 10 * dpr); ctx.fill();
      ctx.lineWidth = 2 * dpr; ctx.strokeStyle = '#8B5A3C'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 6 * dpr, by + hgt - 1); ctx.lineTo(x, by + hgt + 8 * dpr); ctx.lineTo(x + 6 * dpr, by + hgt - 1); ctx.closePath(); ctx.fill();
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      var ty = by + pad;
      ctx.font = fWho; ctx.fillStyle = '#1A7D3D'; ctx.fillText(who, bx + pad, ty); ty += lh2;
      ctx.font = fEn; ctx.fillStyle = '#1D2B22'; en.forEach(function (l) { ctx.fillText(l, bx + pad, ty); ty += lh1; });
      ctx.font = fVi; ctx.fillStyle = '#6B5440'; vi.forEach(function (l) { ctx.fillText(l, bx + pad, ty); ty += lh2; });
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = 1;
    }
    var c = cur();
    A.fields.forEach(function (f) {
      var ai = f.area, lockd = !unlocked(ai, c.prog), pos = sxy(f.sign.x, f.sign.y - 28), dueN = mode === 'play' && !lockd ? dueIn(ai).length : 0;
      chip(pos[0], pos[1], (lockd ? '🔒 ' : '') + t('zone', { n: ai + 1 }) + ' · ' + AREAS[ai].cefr + (dueN ? '  ● ' + dueN : ''),
        lockd ? 'rgba(235,228,214,.95)' : 'rgba(255,250,238,.96)', lockd ? '#6B5440' : '#3B2A1A', dueN ? '#E2621B' : null);
    });
    var SP = A.spots;
    [[SP.shop.x + 34, SP.shop.y - 6, t('labelShop')], [SP.barn.x + 42, SP.barn.y - 6, t('labelBarn')], [SP.board.x + 18, SP.board.y - 6, t('labelBoard')],
      [SP.restaurant.x + 42, SP.restaurant.y - 6, t('labelRest')],
      [SP.house.x + 42, SP.house.y - 6, mode === 'visit' && visitView ? visitView.name : t('labelHouse')]].forEach(function (l) {
      if (z < 1.6 * dpr) return;   // too small to read on the whole-map view
      var p = sxy(l[0], l[1]); chip(p[0], p[1], l[2], 'rgba(29,43,34,.82)', '#fff', 'rgba(29,43,34,.82)');
    });
    // a yellow arrow over where the quest hint points (phones walk there with the joystick)
    if (joyOnly && questTarget && live() && mode === 'play' && !busy()) {
      var qt = questTarget, qa = qt.a || qt, qy = qt.a ? qt.a.y - 22 : qt.p ? qt.p.y - 6 : qt.box ? qt.box.y - 6 : qt.y - 34;
      var qp = sxy(qa.x, qy), qb = Math.sin(performance.now() / 180) * 4 * dpr, qs = 11 * dpr, qm = 44 * dpr, qx = qp[0], qyy = qp[1], qang = 0;
      if (qx < qm || qx > W - qm || qyy < qm * 2.6 || qyy > Hh - qm * 3) {   // off screen: point at it from the edge
        var pc = sxy(player.x, player.y - 12); qang = Math.atan2(qyy - pc[1], qx - pc[0]) - Math.PI / 2;
        var kx = (qx - pc[0]), ky = (qyy - pc[1]), sc = Math.min(Math.abs(kx) > 1 ? ((kx > 0 ? W - qm : qm) - pc[0]) / kx : 1e9, Math.abs(ky) > 1 ? ((ky > 0 ? Hh - qm * 3 : qm * 2.6) - pc[1]) / ky : 1e9);
        qx = pc[0] + kx * sc; qyy = pc[1] + ky * sc;
      }
      ctx.save(); ctx.translate(qx, qyy); ctx.rotate(qang); ctx.translate(0, qb);
      ctx.fillStyle = '#FFD23F'; ctx.strokeStyle = '#7A5200'; ctx.lineWidth = 2.5 * dpr; ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-qs, -qs * 1.3); ctx.lineTo(-qs * .4, -qs * 1.3); ctx.lineTo(-qs * .4, -qs * 2.3);
      ctx.lineTo(qs * .4, -qs * 2.3); ctx.lineTo(qs * .4, -qs * 1.3); ctx.lineTo(qs, -qs * 1.3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // every teacher and staff member wears an "NPC" name tag; what they are saying goes on top
    function npcTag(x, y, name, bg) {
      var f1 = Math.round(9 * dpr);
      ctx.font = '800 ' + f1 + 'px "Be Vietnam Pro", system-ui, sans-serif'; var tw = ctx.measureText('NPC').width + 8 * dpr;
      ctx.font = '700 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif'; var nw = ctx.measureText(name).width;
      var w = tw + nw + 12 * dpr, hgt = fs + 9 * dpr, x0 = x - w / 2;
      ctx.fillStyle = bg; roundRect(x0, y - hgt / 2, w, hgt, 6 * dpr); ctx.fill();
      ctx.lineWidth = 1.5 * dpr; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.stroke();
      ctx.fillStyle = '#FFD23F'; roundRect(x0 + 3 * dpr, y - hgt / 2 + 3 * dpr, tw, hgt - 6 * dpr, 4 * dpr); ctx.fill();
      ctx.fillStyle = '#4A3000'; ctx.font = '800 ' + f1 + 'px "Be Vietnam Pro", system-ui, sans-serif'; ctx.fillText('NPC', x0 + 3 * dpr + tw / 2, y + .5 * dpr);
      ctx.fillStyle = '#fff'; ctx.font = '700 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif'; ctx.fillText(name, x0 + tw + 3 * dpr + (nw + 9 * dpr) / 2, y + .5 * dpr);
    }
    if (z >= 1.2 * dpr) {
      staff.forEach(function (n) {
        if (n.say) return;
        var p = sxy(n.x, n.y - 27);
        if (p[0] < -80 * dpr || p[0] > W + 80 * dpr || p[1] < -20 * dpr || p[1] > Hh + 20 * dpr) return;
        if (soundOn && live() && !staffBuf[staffVoice(n)] && Math.hypot(player.x - n.x, player.y - n.y) < 110) loadStaff(staffVoice(n));
        npcTag(p[0], p[1], staffName(n), n.d.kind === 'teacher' ? 'rgba(26,125,61,.92)' : 'rgba(139,90,60,.92)');
      });
      staff.forEach(function (n) { if (n.say) { var p = sxy(n.x, n.y - 27); bubble(p[0], p[1] - 4 * dpr, n.say, staffName(n)); } });   // bubbles on top
    }
    if (near && near.type === 'plot' && mode === 'play') {
      var ps2 = plotState(near);
      if (ps2.s === 'forsale') { var pp = sxy(near.x, near.p.y - 8); chip(pp[0], pp[1], plotPrice(farm) + ' ' + t('coins'), '#FFF3C4', '#7A5200', '#E0A100'); }
    }
    ctx.font = '800 ' + Math.round(16 * dpr) + 'px "Be Vietnam Pro", system-ui, sans-serif';
    floats.forEach(function (f) {
      var p = sxy(f.x, f.y), u = f.t / 1.3, yy = p[1] - u * 28 * dpr;
      ctx.globalAlpha = 1 - Math.max(0, u - .6) / .4;
      ctx.lineWidth = 4 * dpr; ctx.strokeStyle = 'rgba(40,25,10,.8)'; ctx.strokeText(f.text, p[0], yy);
      ctx.fillStyle = f.color; ctx.fillText(f.text, p[0], yy);
      ctx.globalAlpha = 1;
    });
    // the on-screen joystick
    if (stick && stick.active) {
      var jdx = stick.x - stick.sx, jdy = stick.y - stick.sy, jm = Math.hypot(jdx, jdy), jk = jm > 44 ? 44 / jm : 1;
      ctx.globalAlpha = .5; ctx.fillStyle = '#FFF8EC'; ctx.beginPath(); ctx.arc(stick.sx * dpr, stick.sy * dpr, 44 * dpr, 0, 7); ctx.fill();
      ctx.globalAlpha = .9; ctx.fillStyle = '#8B5A3C'; ctx.beginPath(); ctx.arc((stick.sx + jdx * jk) * dpr, (stick.sy + jdy * jk) * dpr, 20 * dpr, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- input ---------- */
  function screenToWorld(cx, cy) {
    var r = canvas.getBoundingClientRect(), o = camOffset();
    return { x: ((cx - r.left) * dpr - o.x) / zoom, y: ((cy - r.top) * dpr - o.y) / zoom };
  }
  function sameThing(a, b) { return a && b && a.type === b.type && (a.type === 'npc' ? a.n === b.n : a.type === 'animal' ? a.a === b.a : a.type === 'plot' || a.type === 'sign' ? a.key === b.key && a.area === b.area : true); }
  function tapAt(cx, cy, noWalk) {
    var w = screenToWorld(cx, cy);
    if (overview) { setOverview(false); if (!noWalk) walkTo(w.x, w.y); return; }
    var target = null;
    SPOTS.forEach(function (s) {
      if (s.type === 'plot') { var p = s.p; if (w.x >= p.x && w.x <= p.x + p.w && w.y >= p.y && w.y <= p.y + p.h) target = s; }
      else if (s.box) { var b = s.box; if (w.x >= b.x && w.x <= b.x + b.w && w.y >= b.y && w.y <= b.y + b.h) target = s; }
      else if (s.type === 'sign' && Math.abs(w.x - s.x) < 12 && w.y > s.y - 36 && w.y < s.y + 6) target = s;
    });
    herd.forEach(function (a) { if (Math.abs(w.x - a.x) < 11 && w.y > a.y - 18 && w.y < a.y + 3) target = { type: 'animal', a: a, x: a.x, y: a.y }; });
    staff.forEach(function (n) { if (Math.abs(w.x - n.x) < 10 && w.y > n.y - 26 && w.y < n.y + 3) target = { type: 'npc', n: n, x: n.x, y: n.y }; });
    if (sameThing(near, target)) { act(near); return; }   // already next to it: use it
    if (noWalk) return;                                    // phones: walk with the joystick
    if (!target) { walkTo(w.x, w.y); return; }
    goUse(target);
  }
  /* walk to something and use it; animals can move, so follow them for a few tries */
  function goUse(s, tries) {
    tries = tries || 0;
    var mob = s.type === 'animal' ? s.a : s.type === 'npc' ? s.n : null;
    var gx = mob ? mob.x : s.x, gy = mob ? mob.y + 8 : s.y;
    walkTo(gx, gy, function () {
      var n = nearest();
      if (sameThing(n, s)) act(n);
      else if (mob && tries < 3) goUse(s, tries + 1);
    });
  }
  canvas.addEventListener('pointerdown', function (e) {
    if (!live() || busy()) return;
    try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
    var r = canvas.getBoundingClientRect();
    stick = { id: e.pointerId, sx: e.clientX - r.left, sy: e.clientY - r.top, x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now(), active: false, cx: e.clientX, cy: e.clientY, touch: e.pointerType !== 'mouse' && (joyOnly || e.pointerType === 'touch') };
    if (actx && actx.state === 'suspended') actx.resume();
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!stick || stick.id !== e.pointerId) return;
    var r = canvas.getBoundingClientRect(); stick.x = e.clientX - r.left; stick.y = e.clientY - r.top;
    if (!stick.active && !stick.touch && Math.hypot(stick.x - stick.sx, stick.y - stick.sy) > 12) { stick.active = true; player.path = null; player.then = null; if (overview) setOverview(false); }
  });
  canvas.addEventListener('pointerup', function (e) {
    if (!stick || stick.id !== e.pointerId) return;
    var s = stick; stick = null;
    if (!s.active && performance.now() - s.t < 600 && Math.hypot(s.x - s.sx, s.y - s.sy) < 12) tapAt(s.cx, s.cy, s.touch);
  });
  canvas.addEventListener('pointercancel', function () { stick = null; });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('keydown', function (e) {
    if (!live() || busy()) return;
    var tg = e.target || {}, tag = tg.tagName || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (tg.closest && tg.closest('.site-header')) return;
    var onMap = tg === canvas || tg === doc.body || tg === doc.documentElement;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].indexOf(e.code) >= 0) {
      if (!onMap && /^Arrow/.test(e.code)) return;
      keys[e.code] = true; e.preventDefault(); if (overview) setOverview(false); return;
    }
    if ((e.code === 'KeyE' || ((e.code === 'Space' || e.code === 'Enter') && onMap)) && (onMap || e.code === 'KeyE')) { e.preventDefault(); act(near); return; }
    if (e.code === 'KeyM') setOverview(!overview);
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  window.addEventListener('blur', function () { resetInput(); });

  /* ---------- heads-up display ---------- */
  var overlay = h('div', { 'class': 'overlay', hidden: true });
  var fullBtn, hudCoinsEl, hudWordsEl, hudStreakEl, clockEl, langBtn, meBtn, mapBtn, reviewBtn, reviewBadge, actBtn, questBtn, visitBar, saveNoteEl, gbtnsEl, joyEl, joyKnob, hudEls = [];
  function setOverview(on) { overview = on; zoomTarget = on ? fitZoom() : baseZoom; if (mapBtn) mapBtn.setAttribute('aria-pressed', String(on)); }
  function gbtn(icon, label, onclick, aria) { return h('button', { type: 'button', 'class': 'gbtn', 'aria-label': aria || null, onclick: onclick, html: icon + '<span>' + label + '</span>' }); }
  function buildHud() {
    meBtn = h('button', { type: 'button', 'class': 'pill me', onclick: function () { openSettings(); } });
    clockEl = h('span', { 'class': 'pill clock', html: ICON.clock + '<b></b>' });
    hudCoinsEl = h('span', { 'class': 'pill', title: t('coins'), html: ICON.coin + '<b>0</b><span class="visually-hidden"> ' + t('coins') + '</span>' });
    hudWordsEl = h('span', { 'class': 'pill words', title: t('words'), html: ICON.bookC + '<b>0</b><span class="visually-hidden"> ' + t('words') + '</span>' });
    hudStreakEl = h('span', { 'class': 'pill streak', title: t('streak'), html: ICON.flame + '<b>0</b><span class="visually-hidden"> ' + t('streak') + '</span>' });
    var tl = h('div', { 'class': 'hud hud-tl' }, [meBtn, clockEl, hudCoinsEl, hudWordsEl, hudStreakEl]);
    langBtn = h('button', { type: 'button', 'class': 'pill lang', 'aria-label': t('langAria'), onclick: function () { setLang(lang === 'en' ? 'vi' : 'en'); },
      html: '<span' + (lang === 'vi' ? ' class="on"' : '') + '>VN</span><span' + (lang === 'en' ? ' class="on"' : '') + '>EN</span>' });
    mapBtn = gbtn(ICON.map, t('bMap'), function () { setOverview(!overview); }); mapBtn.setAttribute('aria-pressed', 'false');
    fullBtn = gbtn(ICON.expand, t('bFull'), function () { setFull(!isFull()); }, t('bFullL')); fullBtn.setAttribute('aria-pressed', 'false');
    var tr = h('div', { 'class': 'hud hud-tr' }, [langBtn, mapBtn, fullBtn]);
    reviewBtn = gbtn(ICON.can, t('bReview'), function () { var d = dueAll(); if (d.length) startReview(d.slice(0, 15), 'review'); }, t('bReviewL'));
    reviewBadge = h('b', { 'class': 'badge' }); reviewBtn.appendChild(reviewBadge);
    actBtn = h('button', { type: 'button', 'class': 'act idle', onclick: function () { act(near); } });
    gbtnsEl = h('div', { 'class': 'gbtns' }, [reviewBtn, gbtn(ICON.book, t('bBook'), function () { openBook(currentArea()); }), gbtn(ICON.trophy, t('bBoard'), function () { openBoard('rank'); }), gbtn(ICON.bag, t('bBag'), openBag)]);
    var br = h('div', { 'class': 'hud hud-br' }, [gbtnsEl, actBtn]);
    joyKnob = h('i');
    joyEl = h('div', { 'class': 'joy', 'aria-hidden': 'true' }, [joyKnob]);
    joyEl.addEventListener('pointerdown', joyStart); joyEl.addEventListener('pointermove', joyMove);
    joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd); joyEl.addEventListener('lostpointercapture', joyEnd);
    questBtn = h('button', { type: 'button', 'class': 'quest', hidden: true, onclick: goQuest });
    visitBar = h('div', { 'class': 'visit-bar', hidden: true });
    toastEl = h('div', { 'class': 'toast', role: 'status', 'aria-live': 'polite', hidden: true });
    saveNoteEl = h('p', { 'class': 'note-err', role: 'status', hidden: true, text: t('saveErr') });
    hudEls = [tl, tr, br];
    [tl, tr, br, joyEl, questBtn, visitBar, toastEl, saveNoteEl, overlay].forEach(function (el) { game.appendChild(el); });
    showHud(false);
  }
  /* the joystick in the bottom-left corner (touch screens) */
  var joy = null;
  function joyStart(e) {
    if (!live() || busy()) return;
    e.preventDefault();
    try { joyEl.setPointerCapture(e.pointerId); } catch (er) {}
    var r = joyEl.getBoundingClientRect();
    joy = { id: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2, x: 0, y: 0 };
    player.path = null; player.then = null; if (overview) setOverview(false);
    if (actx && actx.state === 'suspended') actx.resume();
    joyMove(e);
  }
  function joyMove(e) {
    if (!joy || e.pointerId !== joy.id) return;
    var R = 40, dx = e.clientX - joy.cx, dy = e.clientY - joy.cy, m = Math.hypot(dx, dy);
    if (m > R) { dx *= R / m; dy *= R / m; }
    joy.x = dx / R; joy.y = dy / R;
    joyKnob.style.transform = 'translate(' + Math.round(dx) + 'px,' + Math.round(dy) + 'px)';
  }
  function joyEnd(e) { if (!joy || (e && e.pointerId !== joy.id)) return; joy = null; joyKnob.style.transform = ''; }
  /* full screen: the browser's own full screen where it exists, and always hide the site header
     (iPhone Safari has no full screen for pages, so there the game just fills the window) */
  function fsEl() { return doc.fullscreenElement || doc.webkitFullscreenElement || null; }
  function isFull() { return doc.body.classList.contains('farm-full'); }
  function quiet(pr) { if (pr && pr.catch) pr.catch(function () {}); }
  function setFull(on) {
    doc.body.classList.toggle('farm-full', on);
    var de = doc.documentElement;
    try {
      if (on && !fsEl()) { var rq = de.requestFullscreen || de.webkitRequestFullscreen; if (rq) quiet(rq.call(de)); }
      if (!on && fsEl()) { var ex = doc.exitFullscreen || doc.webkitExitFullscreen; if (ex) quiet(ex.call(doc)); }
    } catch (e) {}
    showFull();
  }
  function showFull() {
    var on = isFull();
    fullBtn.innerHTML = (on ? ICON.shrink : ICON.expand) + '<span>' + t(on ? 'bFullOff' : 'bFull') + '</span>';
    fullBtn.setAttribute('aria-label', t(on ? 'bFullOffL' : 'bFullL')); fullBtn.setAttribute('aria-pressed', String(on));
  }
  var wasFs = false;
  function fsChange() { var now = !!fsEl(); if (wasFs && !now && isFull()) { doc.body.classList.remove('farm-full'); showFull(); } wasFs = now; }
  doc.addEventListener('fullscreenchange', fsChange); doc.addEventListener('webkitfullscreenchange', fsChange);
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isFull() && !fsEl() && !busy()) setFull(false); });
  function resetInput() { keys = {}; stick = null; joyEnd(); }
  function showHud(on) { hudEls.forEach(function (el) { el.hidden = !on; }); joyEl.hidden = !on || !touchy; if (!on) questBtn.hidden = true; }
  function setAct(d) {
    actBtn.textContent = '';
    actBtn.appendChild(doc.createTextNode(d.label));
    if (d.sub) actBtn.appendChild(h('small', { text: d.sub }));
    actBtn.classList.toggle('idle', !!d.idle);
  }
  function avatar(name) {
    var cols = ['#1A7D3D', '#1F6FB2', '#B4530A', '#8B3FD1', '#C21F5B', '#0E7C7B'];
    return h('span', { 'class': 'av', style: 'background:' + cols[hash(String(name)) % cols.length], text: (String(name).trim()[0] || '?').toUpperCase() });
  }
  function hudCoins(bump) {
    if (!hudCoinsEl) return;
    hudCoinsEl.querySelector('b').textContent = fmtNum(coins());
    if (bump && !calm) { hudCoinsEl.classList.remove('pop'); void hudCoinsEl.offsetWidth; hudCoinsEl.classList.add('pop'); }
  }
  var lastClock = '';
  function hudClock() { if (!clockEl) return; var s = clockText(); if (s !== lastClock) { lastClock = s; clockEl.querySelector('b').textContent = s; } }
  function liveStreak() { if (!me || !me.last_play) return 0; return me.last_play >= addDays(-1) ? (me.streak || 0) : 0; }
  function currentArea() { var a = 0, i; for (i = 0; i < AREAS.length; i++) if (unlocked(i)) a = i; for (i = 0; i <= a; i++) if (learnedIn(i) < AREAS[i].words.length) return i; return a; }
  function refreshHud() {
    if (!me || mode !== 'play') return;
    meBtn.textContent = ''; meBtn.appendChild(avatar(me.name)); meBtn.appendChild(h('span', { 'class': 'nm', text: me.name })); meBtn.setAttribute('aria-label', t('bSet') + ' · ' + me.name);
    hudCoins(false); hudClock();
    hudWordsEl.querySelector('b').textContent = fmtNum(totalLearned());
    hudStreakEl.querySelector('b').textContent = String(liveStreak());
    var d = dueAll().length;
    reviewBadge.textContent = d > 99 ? '99+' : String(d); reviewBadge.hidden = !d; reviewBtn.disabled = !d;
    refreshQuest();
  }

  /* the next thing to do, with a tap to walk there */
  var questTarget = null;
  function refreshQuest() {
    if (mode !== 'play' || !farm) { questBtn.hidden = true; return; }
    var q, tgt = null, cropKeys = Object.keys(farm.crops);
    var ripe = cropKeys.filter(function (k) { var c = farm.crops[k]; return Date.now() - c.t >= cropDef(c.c).min * 60000; });
    var due = dueAll().length, emptyPlot = farm.owned.filter(function (k) { return !farm.crops[k] && unlocked(+k.split('-')[0]); })[0];
    var hasSeeds = Object.keys(farm.bag).length > 0;
    if (!totalLearned() && emptyPlot && hasSeeds) { q = t('qFirst'); tgt = plotOf(emptyPlot); }
    else if (ripe.length) { q = t('qHarvest'); tgt = plotOf(ripe[0]); }
    else if (due) { q = t('qReview', { n: due }); }
    else if (farm.animals.some(animalReady)) { q = t('qCollect'); var ra = herd.filter(function (x) { return animalReady(x.rec); })[0]; tgt = ra ? { type: 'animal', a: ra, x: ra.x, y: ra.y + 6 } : spotOf('barn'); }
    else if (DISHES.some(canCook)) { q = t('qCook'); tgt = spotOf('restaurant'); }
    else if (emptyPlot && hasSeeds) { q = t('qPlant'); tgt = plotOf(emptyPlot); }
    else if (emptyPlot) { q = t('qShop'); tgt = spotOf('shop'); }
    else {
      var ca = currentArea(), sale = SPOTS.filter(function (s) { return s.type === 'plot' && s.area === ca && farm.owned.indexOf(s.key) < 0; })[0];
      if (sale && coins() >= plotPrice(farm) + 20) { q = t('qBuyPlot'); tgt = sale; }
      else if (!farm.animals.length && coins() >= ANIMALS[0].price) { q = t('qAnimal'); tgt = spotOf('barn'); }
      else q = t('qWait');
    }
    questTarget = tgt || null;
    questBtn.textContent = q + (tgt && !joyOnly ? ' ' + t('qGo') : '');
    questBtn.hidden = false; placeQuest();
  }
  /* the top bar wraps to two rows on a narrow phone: keep the hint just under it */
  function placeQuest() { var tl = hudEls[0]; if (tl && !tl.hidden) questBtn.style.top = (tl.offsetTop + tl.offsetHeight + 6) + 'px'; }
  window.addEventListener('resize', function () { if (questBtn && !questBtn.hidden) placeQuest(); });
  function goQuest() {
    if (!questTarget) { var d = dueAll(); if (d.length) startReview(d.slice(0, 15), 'review'); return; }
    var s = questTarget; if (overview) setOverview(false);
    if (joyOnly) { canvas.focus({ preventScroll: true }); return; }   // phones: follow the yellow arrow with the joystick
    goUse(s);
    canvas.focus({ preventScroll: true });
  }

  /* ---------- menus ---------- */
  function openPanel(title, sub, fill) {
    panel.textContent = '';
    var body = h('div', { 'class': 'pn-body' });
    panel.appendChild(h('div', { 'class': 'pn' }, [
      h('div', { 'class': 'pn-head' }, [h('h3', { id: 'pn-title' }, [title, sub ? h('span', { 'class': 'sub', text: '  ' + sub }) : null]), h('button', { type: 'button', 'class': 'icon-btn', 'aria-label': t('close'), html: ICON.close, onclick: closePanel })]),
      body
    ]));
    fill(body);
    if (typeof panel.showModal === 'function') { if (!panel.open) panel.showModal(); } else panel.setAttribute('open', '');
    resetInput();
  }
  function closePanel() { if (typeof panel.close === 'function' && panel.open) panel.close(); else panel.removeAttribute('open'); }
  panel.addEventListener('close', function () { refreshHud(); canvas.focus({ preventScroll: true }); });
  panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });
  function coinSub() { return '· ' + fmtNum(coins()) + ' ' + t('coins'); }
  function setCoinSub() { var s = panel.querySelector('.pn-head .sub'); if (s) s.textContent = '  ' + coinSub(); }
  function sectionTitle(text) { return h('h4', { 'class': 'pn-h4', text: text }); }

  function openBook(ai) {
    var area = AREAS[ai], open = unlocked(ai), have = learnedIn(ai);
    openPanel(t('bookT', { n: ai + 1, cefr: area.cefr }), t('learned', { n: have, t: area.words.length }), function (body) {
      body.appendChild(h('div', { 'class': 'tabs', role: 'tablist' }, AREAS.map(function (a, i) {
        return h('button', { type: 'button', 'class': 'tab', role: 'tab', 'aria-selected': String(i === ai), onclick: function () { openBook(i); }, text: (unlocked(i) ? '' : '🔒 ') + t('zone', { n: i + 1 }) });
      })));
      if (!open) {
        var nd = need(ai - 1), hv = learnedIn(ai - 1);
        body.appendChild(h('p', { 'class': 'pn-note' }, [h('strong', { text: t('lockT', { n: ai + 1 }) }), h('br'), t('lockD', { need: nd, prev: ai, have: hv })]));
        body.appendChild(h('div', { 'class': 'bar-track' }, [h('i', { style: 'width:' + Math.min(100, Math.round(100 * hv / nd)) + '%' })]));
        return;
      }
      var due = dueIn(ai);
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy blue', style: 'width:100%;margin:0 0 .7rem;min-height:48px', disabled: !due.length, text: due.length ? t('reviewDue', { n: due.length }) : t('noDue'), onclick: function () { closePanel(); startReview(due.slice(0, 15), 'review'); } }));
      if (have < area.words.length) body.appendChild(h('p', { 'class': 'pn-note', text: '🌱 ' + t('sowToLearn') }));
      body.appendChild(h('ul', { 'class': 'rows' }, area.topics.map(function (tp) {
        var known = tp.words.filter(function (w) { return !!st(w); }), dueT = tp.words.filter(function (w) { return isDue(st(w)); }).length;
        var list = h('ul', { 'class': 'words-mini', hidden: true }, tp.words.map(function (w) {
          var p = st(w), tag = !p ? ['', t('tagNew')] : isDue(p) ? ['due', t('tagDue')] : p.box >= 6 ? ['done', t('tagDone')] : ['grow', t('tagGrow')];
          return h('li', null, [speakBtn(w.en, 'say'), h('span', null, [h('span', { 'class': 'en', text: w.en }), ' ', h('span', { 'class': 'vi', text: '· ' + w.vi })]), h('span', { 'class': 'tag ' + tag[0], text: tag[1] })]);
        }));
        var toggle = h('button', { type: 'button', 'class': 'linkish', text: t('showWords'), 'aria-expanded': 'false', onclick: function () { list.hidden = !list.hidden; toggle.textContent = list.hidden ? t('showWords') : t('hideWords'); toggle.setAttribute('aria-expanded', String(!list.hidden)); } });
        return h('li', { 'class': 'row', style: 'flex-wrap:wrap' }, [
          h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: topicName(tp) }), h('span', { 'class': 's' }, [lang === 'en' ? '' : tp.en + ' · ', t('learned', { n: known.length, t: tp.words.length })]), dueT ? h('span', { 'class': 'chipl', style: 'border-color:#E2621B;color:#9A3E0B', text: t('due', { n: dueT }) }) : null, ' ', toggle]),
          known.length >= 4 ? h('button', { type: 'button', 'class': 'gbuy', text: t('practise'), onclick: function () { closePanel(); startReview(shuffle(known), 'practice', tp); } }) : null,
          h('div', { style: 'flex-basis:100%' }, [list])
        ]);
      })));
    });
  }
  function openShop() {
    openPanel(t('shopT'), coinSub(), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('shopNote') }));
      var upds = [];
      body.appendChild(h('ul', { 'class': 'cards' }, CROPS.map(function (c) {
        var head = [iconImg(A.icon(c.id, 'seedbag'), 56), h('span', { 'class': 't', text: cropName(c) }),
          h('span', { 'class': 'chips-row' }, [h('span', { 'class': 'chipl', text: '⏱ ' + fmtDur(c.min * 60000) }), h('span', { 'class': 'chipl', text: t('price', { n: c.cost }) }), h('span', { 'class': 'chipl g', text: t('profit', { n: c.sell - c.cost }) })])];
        if (!isOpen(c)) return h('li', { 'class': 'scard locked' }, head.concat([h('span', { 'class': 'lockl', text: '🔒 ' + t('lockedCrop', { n: c.area + 1 }) })]));
        var n = 1, out = h('output', { text: '1' }), haveEl = h('span', { 'class': 'have' }), buyB;
        function upd() { out.textContent = String(n); buyB.textContent = t('buy') + ' · ' + (c.cost * n); buyB.disabled = coins() < c.cost * n; haveEl.textContent = t('have', { n: farm.bag[c.id] || 0 }); haveEl.hidden = !farm.bag[c.id]; }
        buyB = h('button', { type: 'button', 'class': 'gbuy', onclick: function () { if (buySeeds(c, n)) { setCoinSub(); upds.forEach(function (f) { f(); }); } } });
        upds.push(upd);
        var card = h('li', { 'class': 'scard' }, head.concat([haveEl,
          h('span', { 'class': 'qty' }, [h('button', { type: 'button', 'aria-label': '−1', text: '−', onclick: function () { n = Math.max(1, n - 1); upd(); } }), out, h('button', { type: 'button', 'aria-label': '+1', text: '+', onclick: function () { n = Math.min(20, n + 1); upd(); } })]),
          buyB]));
        upd();
        return card;
      })));
    });
  }
  function openBarn() {
    openPanel(t('barnT'), '· ' + t('owned', { n: farm.animals.length }), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('barnNote') }));
      body.appendChild(h('ul', { 'class': 'rows' }, ANIMALS.map(function (a) {
        var mine = farm.animals.filter(function (x) { return x.k === a.id; }).length;
        return h('li', { 'class': 'row', style: 'flex-wrap:wrap' }, [iconImg(A.icon(a.id, 'animal')),
          h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: (lang === 'en' ? a.en : a.vi + ' (' + a.en + ')') + (mine ? '  × ' + mine : '') }), h('span', { 'class': 'chipl', text: t('every', { t: fmtDur(a.min * 60000) }) }), h('span', { 'class': 'chipl g', text: t('gives', { p: productName(a), n: a.val }) })]),
          h('button', { type: 'button', 'class': 'gbuy', disabled: coins() < a.price || farm.animals.length >= MAX_ANIMALS, text: t('buy') + ' ' + a.price, onclick: function () { buyAnimal(a); openBarn(); } })]);
      })));
    });
  }
  function stockRows(obj, def, kind, name) {
    var keys = Object.keys(obj).filter(function (k) { return obj[k] > 0; });
    if (!keys.length) return h('p', { 'class': 'pn-note', text: t('bagEmpty') });
    return h('ul', { 'class': 'rows' }, keys.map(function (k) {
      var d = def(k);
      return h('li', { 'class': 'row' }, [iconImg(A.icon(d.id, kind)), h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: name(d) })]), h('span', { 'class': 'score', text: '× ' + obj[k] })]);
    }));
  }
  function dishDef(id) { return DISHES.filter(function (d) { return d.id === id; })[0] || DISHES[0]; }
  function openBag() {
    openPanel(t('bagT'), null, function (body) {
      body.appendChild(sectionTitle(t('bagSeeds'))); body.appendChild(stockRows(farm.bag, cropDef, 'seedbag', cropName));
      body.appendChild(sectionTitle(t('bagCrops'))); body.appendChild(stockRows(farm.basket, cropDef, 'crop', cropName));
      body.appendChild(sectionTitle(t('bagDishes'))); body.appendChild(stockRows(farm.dishes, dishDef, 'dish', dishName));
      body.appendChild(h('div', { 'class': 'two-btns' }, [
        joyOnly ? null : h('button', { type: 'button', 'class': 'gbuy', text: t('goShop'), onclick: function () { closePanel(); goUse(spotOf('shop')); } }),
        joyOnly ? null : h('button', { type: 'button', 'class': 'gbuy blue', text: t('goRest'), onclick: function () { closePanel(); goUse(spotOf('restaurant')); } })]));
    });
  }
  function openRestaurant() {
    openPanel(t('restT'), coinSub(), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('restNote') }));
      body.appendChild(sectionTitle(t('basketT')));
      var bk = Object.keys(farm.basket).filter(function (k) { return farm.basket[k] > 0; });
      body.appendChild(bk.length ? h('div', { 'class': 'basket' }, bk.map(function (k) { return h('span', { 'class': 'stock' }, [iconImg(A.icon(k, 'crop'), 28), '× ' + farm.basket[k]]); }))
        : h('p', { 'class': 'pn-note', text: t('basketEmpty') }));
      var ready = DISHES.filter(function (d) { return farm.dishes[d.id] > 0; });
      if (ready.length) {
        body.appendChild(sectionTitle(t('readyT')));
        body.appendChild(h('ul', { 'class': 'rows' }, ready.map(function (d) {
          var n = farm.dishes[d.id];
          return h('li', { 'class': 'row' }, [iconImg(A.icon(d.id, 'dish')), h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: dishName(d) + '  × ' + n })]),
            h('button', { type: 'button', 'class': 'gbuy', text: t('sellN', { n: n * d.price }), onclick: function () { sellDish(d); openRestaurant(); } })]);
        })));
      }
      body.appendChild(sectionTitle(t('menuT')));
      body.appendChild(h('ul', { 'class': 'rows' }, DISHES.map(function (d) {
        var open = isOpen(d);
        var ing = h('span', { 'class': 'ing' }, Object.keys(d.need).map(function (k) {
          var have = farm.basket[k] || 0;
          return h('span', { 'class': 'stock' + (have >= d.need[k] ? ' ok' : '') }, [iconImg(A.icon(k, 'crop'), 22), have + '/' + d.need[k]]);
        }));
        return h('li', { 'class': 'row' + (open ? '' : ' dim'), style: 'flex-wrap:wrap' }, [iconImg(A.icon(d.id, 'dish')),
          h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: dishName(d) }), ing, h('span', { 'class': 'chipl g', text: '+' + d.price + ' ' + t('coins') })]),
          open ? h('button', { type: 'button', 'class': 'gbuy', disabled: !canCook(d), text: t('cook'), onclick: function () { cook(d); openRestaurant(); } })
            : h('span', { 'class': 'lockl', text: '🔒 ' + t('dishLocked', { n: d.area + 1 }) })]);
      })));
    });
  }
  /* the notice board: the ranking and how to play */
  var rankCache = null, rankTab = 'worth';
  function openBoard(tab) {
    openPanel(t('boardT'), null, function (body) {
      body.appendChild(h('div', { 'class': 'tabs big', role: 'tablist' }, [['rank', t('tabRank')], ['how', t('tabHow')]].map(function (x) {
        return h('button', { type: 'button', 'class': 'tab', role: 'tab', 'aria-selected': String(tab === x[0]), text: x[1], onclick: function () { openBoard(x[0]); } });
      })));
      if (tab === 'how') {
        body.appendChild(h('ol', { 'class': 'how' }, t('how').map(function (x) { return h('li', { text: x }); })));
        return;
      }
      var tabs = h('div', { 'class': 'tabs', role: 'tablist' }), list = h('ul', { 'class': 'rows' });
      body.appendChild(tabs); body.appendChild(list);
      function note(text) { list.textContent = ''; list.appendChild(h('li', { 'class': 'pn-note', text: text })); }
      function drawRank() {
        tabs.textContent = '';
        [['worth', t('tWorth')], ['plots', t('tPlots')], ['words', t('tWords')], ['rest', t('tRest')], ['streak', t('tStreak')]].forEach(function (tb) {
          tabs.appendChild(h('button', { type: 'button', 'class': 'tab', role: 'tab', 'aria-selected': String(rankTab === tb[0]), text: tb[1], onclick: function () { rankTab = tb[0]; drawRank(); } }));
        });
        if (!rankCache) return note(t('loading'));
        if (!rankCache.length) return note(t('rankEmpty'));
        list.textContent = '';
        rankCache.slice().sort(function (a, b) { return (b[rankTab] || 0) - (a[rankTab] || 0); }).slice(0, 50).forEach(function (r, i) {
          var mineRow = me && r.id === me.id;
          list.appendChild(h('li', { 'class': 'row' + (mineRow ? ' me-row' : '') }, [
            h('span', { 'class': 'rank' + (i < 3 ? ' r' + (i + 1) : ''), text: String(i + 1) }), avatar(r.name),
            h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: r.name + (mineRow ? ' (' + t('you') + ')' : '') })]),
            h('span', { 'class': 'score', text: fmtNum(r[rankTab] || 0) }),
            mineRow || !sb ? null : h('button', { type: 'button', 'class': 'gbuy', text: t('visit') + ' ›', onclick: function () { visit(r); } })
          ]));
        });
      }
      drawRank();
      if (!sb) return;
      flush();
      sb.rpc('farm_leaderboard').then(function (res) {
        if (res.error) return note(t('rankErr'));
        rankCache = (res.data || []).map(function (r) {
          // show my own row with what is on screen now, even before the last save lands
          if (me && r.id === me.id && farm) return { id: r.id, name: me.name, worth: worthOf(farm, coins()), plots: farm.owned.length, words: totalLearned(), rest: farm.rest || 0, streak: liveStreak(), mine: true };
          return r;
        });
        drawRank();
      }, function () { note(t('rankErr')); });
    });
  }
  function visit(r) {
    sb.rpc('farm_visit', { pid: r.id }).then(function (res) {
      if (res.error || !res.data) { toast(t('rankErr')); return; }
      var pg = {}; (res.data.prog || []).forEach(function (x) { pg[x[0]] = { box: x[1], due_on: '2999-01-01' }; });
      visitView = { name: res.data.name || r.name, farm: cleanFarm(res.data.farm) || cleanFarm(newFarm()), prog: pg };
      mode = 'visit'; closePanel(); syncHerd();
      player.x = A.spawn.x; player.y = A.spawn.y; player.path = null; player.then = null;
      visitBar.textContent = '';
      visitBar.appendChild(h('span', { text: t('visiting', { name: visitView.name }) }));
      visitBar.appendChild(h('button', { type: 'button', text: t('goHome'), onclick: goHome }));
      visitBar.hidden = false; questBtn.hidden = true; gbtnsEl.hidden = true; hudEls[0].hidden = true;
    }, function () { toast(t('rankErr')); });
  }
  function goHome() {
    visitView = null; mode = 'play'; visitBar.hidden = true; gbtnsEl.hidden = false; hudEls[0].hidden = false;
    syncHerd(); player.x = A.spawn.x; player.y = A.spawn.y; player.path = null; refreshHud();
    canvas.focus({ preventScroll: true });
  }
  function openSettings() {
    openPanel(t('setT'), me ? '· ' + me.name : null, function (body) {
      function toggleRow(label, val, on) {
        var cb = h('input', { type: 'checkbox' }); cb.checked = val; cb.addEventListener('change', function () { on(cb.checked); });
        return h('label', { 'class': 'toggle-row' }, [h('span', { text: label }), cb]);
      }
      body.appendChild(toggleRow(t('sound'), soundOn, function (v) { soundOn = v; setPref('sound', v); if (v) sfx('coin'); }));
      body.appendChild(toggleRow(t('motion'), calm, function (v) { calm = v; setPref('calm', v); }));
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;margin:1rem 0 .6rem', text: t('tabHow'), onclick: function () { openBoard('how'); } }));
      if (mode === 'play') {
        var nameIn = h('input', { type: 'text', maxlength: '30', id: 'rename-in', autocomplete: 'off' }), nErr = h('p', { 'class': 'err', role: 'alert', hidden: true });
        nameIn.value = me.name;
        var saveB = h('button', { type: 'submit', 'class': 'gbuy blue', text: t('rename') });
        body.appendChild(h('form', { 'class': 'rename', onsubmit: function (e) {
          e.preventDefault();
          var name = nameIn.value.trim();
          if (!name || name.length > 30) { nErr.textContent = t('nameBad'); nErr.hidden = false; return; }
          if (name === me.name) return;
          saveB.disabled = true; nErr.hidden = true;
          sb.from('word_players').update({ name: name }).eq('id', me.id).then(function (r) {
            saveB.disabled = false;
            if (r.error) { nErr.textContent = t('saveErr'); nErr.hidden = false; return; }
            me.name = name; rankCache = null; refreshHud(); toast(t('renamed', { name: name })); sfx('coin');
            var sub = panel.querySelector('.pn-head .sub'); if (sub) sub.textContent = '  · ' + name;
          }, function () { saveB.disabled = false; nErr.textContent = t('saveErr'); nErr.hidden = false; });
        } }, [h('label', { 'for': 'rename-in', text: t('nameL') }), h('div', { 'class': 'add-row' }, [nameIn, saveB]), nErr]));
        body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;margin-top:1rem', text: t('switchC'), onclick: function () { closePanel(); flush(); showWho(); } }));
      }
    });
  }

  /* ---------- overlays: log in, waiting, errors, who is playing ---------- */
  function showOverlay(nodes) { overlay.textContent = ''; nodes.forEach(function (n) { overlay.appendChild(n); }); overlay.hidden = false; showHud(false); visitBar.hidden = true; }
  function toDemo() { mode = 'demo'; visitView = null; syncHerd(); }
  function showGate() {
    toDemo(); setLoad(100);
    showOverlay([h('section', { 'class': 'card' }, [h('h2', { text: t('gateT') }), h('p', { text: t('gateD') }), h('p', { 'class': 'muted', text: t('gateNote') }), h('a', { 'class': 'btn btn-primary', href: 'portal.html', text: t('gateBtn') })])]);
  }
  function showMessage(title, text, retry) {
    toDemo(); if (title !== t('loading')) setLoad(100);
    showOverlay([h('section', { 'class': 'card' }, [h('h2', { text: title }), text ? h('p', { text: text }) : null, retry ? h('button', { 'class': 'btn btn-primary', type: 'button', text: t('retry'), onclick: function () { location.reload(); } }) : null])]);
  }
  /* up to 2 characters per account: pick one, or name a new one */
  var MAX_CHARS = 2;
  function showWho() {
    toDemo(); setLoad(100);
    var err = h('p', { 'class': 'err', role: 'alert', hidden: true });
    var input = h('input', { type: 'text', maxlength: '30', placeholder: t('namePh'), 'aria-label': t('namePh'), autocomplete: 'off' });
    var addBtn = h('button', { 'class': 'btn btn-primary', type: 'submit', text: players.length ? t('addC') : t('add') });
    var form = h('form', { 'class': 'add-row', onsubmit: function (e) {
      e.preventDefault();
      var name = input.value.trim(); if (!name) { input.focus(); return; }
      addBtn.disabled = true; err.hidden = true;
      sb.from('word_players').insert({ name: name }).select('*').single().then(function (r) {
        addBtn.disabled = false;
        if (r.error || !r.data) {
          if (!/too many/.test((r.error && r.error.message) || '')) { err.textContent = t('saveErr'); err.hidden = false; return; }
          // already 2 (one was made on another device): reload the list
          return sb.from('word_players').select('id,name,pearls,streak,last_play,created_at,farm').order('created_at').then(function (pr) {
            if (pr.data) players = pr.data; showWho();
          });
        }
        players.push(r.data); choose(r.data);
      }, function () { addBtn.disabled = false; err.textContent = t('saveErr'); err.hidden = false; });
    } }, [input, addBtn]);
    var list = h('ul', { 'class': 'chips' }, players.map(function (p) {
      return h('li', null, [h('button', { type: 'button', 'class': 'chip', onclick: function () { choose(p); } }, [avatar(p.name), p.name])]);
    }));
    var kids = [h('h2', { text: players.length ? t('pickT') : t('whoT') }), h('p', { text: players.length ? t('whoD') : t('whoFirst') })];
    if (players.length) kids.push(list);
    if (players.length < MAX_CHARS) { if (players.length) kids.push(h('p', { 'class': 'muted', text: t('addNote') })); kids.push(form); }
    kids.push(err);
    showOverlay([h('section', { 'class': 'card' }, kids)]);
    if (!players.length) input.focus();
  }
  function choose(p) {
    me = p; farm = null; prog = {};
    try { localStorage.setItem('pollan-farm-player', p.id); } catch (e) {}
    showMessage(t('loading'), '');
    loadProgress().then(function () {
      farm = cleanFarm(me.farm);
      var fresh = !farm;
      if (fresh) { farm = newFarm(); me.pearls = START_COINS; }
      else if (farm.upgraded) { me.pearls = Math.max((me.pearls || 0) + farm.upgraded - 1, START_COINS); delete farm.upgraded; fresh = true; }
      mode = 'play'; visitView = null; syncHerd();
      if (fresh) { statsDirty = true; queueFarm(); }
      player.x = A.spawn.x; player.y = A.spawn.y; player.dir = 'down'; player.path = null; player.then = null;
      cam.x = player.x; cam.y = player.y;
      overlay.hidden = true; showHud(true); gbtnsEl.hidden = false; lastAct = ''; refreshHud();
      canvas.focus({ preventScroll: true }); setLoad(100);
    }, function () { showMessage(t('errT'), t('errD'), true); });
  }
  function loadProgress() {
    function page(from) {
      return sb.from('word_progress').select('word_id,box,due_on,learned_on,wrong').eq('player_id', me.id).range(from, from + 999).then(function (r) {
        if (r.error) throw r.error;
        r.data.forEach(function (row) { prog[row.word_id] = row; });
        if (r.data.length === 1000) return page(from + 1000);
      });
    }
    return page(0);
  }

  /* ---------- the new-word card, reviews and practice ---------- */
  var Q = null;
  function others(w, n, key) {
    var pool = ALL.filter(function (x) { return x !== w && x.area === w.area && x[key].toLowerCase() !== w[key].toLowerCase(); });
    var nearW = shuffle(pool.filter(function (x) { return x.topic === w.topic; })), far = shuffle(pool.filter(function (x) { return x.topic !== w.topic; }));
    var out = [], seen = {}; seen[w[key].toLowerCase()] = 1;
    nearW.slice(0, 2).concat(far).forEach(function (x) { var k = x[key].toLowerCase(); if (out.length < n && !seen[k]) { seen[k] = 1; out.push(x); } });
    return out;
  }
  function openDlg() { resetInput(); if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', ''); }
  function closeDlg() { if (typeof dlg.close === 'function' && dlg.open) dlg.close(); else dlg.removeAttribute('open'); }
  function exampleNode(w) {
    var ex = w.ex, i = ex.toLowerCase().indexOf(w.en.toLowerCase());
    if (i < 0) return h('p', { 'class': 'ex-en', text: ex });
    return h('p', { 'class': 'ex-en' }, [ex.slice(0, i), h('b', { text: ex.slice(i, i + w.en.length) }), ex.slice(i + w.en.length)]);
  }
  /* "+1 Từ mới": shown when a seed is sown; the crop goes in when the player taps "Trồng cây" */
  function wordCard(w, onPlant) {
    Q = null; dlg.textContent = '';
    warm([w]);
    var plantB = h('button', { type: 'button', 'class': 'btn btn-primary plant-btn', html: ICON.sprout + '<span>' + t('plantNow') + '</span>', onclick: function () { closeDlg(); onPlant(); refreshHud(); canvas.focus({ preventScroll: true }); } });
    dlg.appendChild(h('div', { 'class': 'play newword' }, [
      h('div', { 'class': 'play-top' }, [h('span', { 'class': 'newbadge', text: t('newWordT') }), h('span', { style: 'flex:1' }),
        h('button', { type: 'button', 'class': 'icon-btn', 'aria-label': t('close'), html: ICON.close, onclick: quit })]),
      h('div', { 'class': 'flash' }, [
        h('p', { 'class': 'word' }, [w.en, ' ', speakBtn(w.en)]),
        h('p', { 'class': 'meta' }, [w.pos ? h('span', { 'class': 'pos', text: posLabel(w.pos) }) : null, h('span', { 'class': 'cefr', text: w.cefr })]),
        h('p', { 'class': 'meaning', text: w.vi }),
        w.ex ? h('div', { 'class': 'example' }, [exampleNode(w), w.exVi ? h('p', { 'class': 'ex-vi', text: w.exVi }) : null]) : null,
        plantB
      ])
    ]));
    openDlg(); speak(w.en);
    plantB.focus();
  }
  function startReview(words, kind, tp) {
    if (!words.length) return;
    var queue = words.map(function (w) {
      if (kind === 'review') return { w: w, type: 'meaning' };   // "Nghe rồi chọn nghĩa đúng"
      var types = ['meaning', 'word']; if (canSpeak) types.push('listen'); if (spellable(w)) types.push('spell');
      return { w: w, type: types[Math.floor(Math.random() * types.length)] };
    });
    warm(words);
    Q = { mode: kind, title: kind === 'review' ? t('reviewTitle') : t('practiceTitle', { topic: tp ? topicName(tp) : '' }), words: words, queue: queue, done: 0, total: queue.length, right: 0, coins: 0, answered: 0, boost: 0 };
    openDlg(); nextStep();
  }
  function qframe(kids) {
    dlg.textContent = '';
    var pct = Q.total ? Math.round(100 * Q.done / Q.total) : 0;
    dlg.appendChild(h('div', { 'class': 'play' }, [
      h('div', { 'class': 'play-top' }, [
        h('button', { type: 'button', 'class': 'icon-btn', 'aria-label': t('close'), html: ICON.close, onclick: quit }),
        h('div', { 'class': 'progress', role: 'progressbar', 'aria-label': Q.title, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct) }, [h('i', { style: 'width:' + pct + '%' })])
      ]),
      h('p', { 'class': 'play-title' }, [Q.title, h('span', { 'class': 'play-count', text: t('answeredN', { n: Q.answered, t: Q.words.length }) })])
    ].concat(kids)));
  }
  function quit() {
    Q = null; closeDlg(); flush(); refreshHud(); canvas.focus({ preventScroll: true });
  }
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); quit(); });
  function nextStep() {
    if (!Q) return;
    if (!Q.queue.length) return finish();
    var item = Q.queue.shift();
    ({ meaning: askMeaning, word: askWord, listen: askListen, spell: askSpell })[item.type](item);
  }
  function choiceQuestion(item, ask, prompt, options, correct, label) {
    var fb = h('div', { 'aria-live': 'polite' });
    var opts = h('div', { 'class': 'opts' }, options.map(function (o, k) {
      return h('button', { type: 'button', 'class': 'opt', text: (k + 1) + '. ' + label(o), onclick: function () {
        opts.querySelectorAll('.opt').forEach(function (b) { b.disabled = true; });
        var ok = o === correct;
        this.classList.add(ok ? 'right' : 'wrong');
        if (!ok) opts.querySelectorAll('.opt').forEach(function (b, kk) { if (options[kk] === correct) b.classList.add('right'); });
        answered(item, ok, fb);
      } });
    }));
    qframe([h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: ask })].concat(prompt)), opts, fb]);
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
    function drawS() {
      out.textContent = ''; pool.textContent = '';
      placed.forEach(function (l, k) { out.appendChild(h('button', { type: 'button', 'class': 'tile', text: l.c, disabled: over, onclick: function () { placed.splice(k, 1); drawS(); } })); });
      letters.forEach(function (l) {
        if (placed.indexOf(l) >= 0) return;
        pool.appendChild(h('button', { type: 'button', 'class': 'tile', text: l.c, disabled: over, onclick: function () {
          placed.push(l); drawS();
          if (placed.length === letters.length) { over = true; drawS(); answered(item, placed.map(function (x) { return x.c; }).join('') === w.en, fb); }
        } }));
      });
    }
    qframe([h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: t('askSpell') }), h('p', { 'class': 'prompt' }, ['“' + w.vi + '” ', speakBtn(w.en)])]),
      out, pool, h('div', { 'class': 'spell-tools' }, [h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('clearSpell'), onclick: function () { if (!over) { placed = []; drawS(); } } })]), fb]);
    drawS();
  }
  /* a correct answer makes every growing crop BOOST game minutes older */
  function growBoost() {
    var n = 0;
    Object.keys(farm.crops).forEach(function (k) { var c = farm.crops[k], total = cropDef(c.c).min * 60000; if (Date.now() - c.t < total) { c.t -= BOOST * 1000; n++; } });
    if (n) farmDirty = true;
    return n;
  }
  function answered(item, ok, fb) {
    var w = item.w, first = !item.retry, gain = 0, grew = 0;
    if (first) Q.answered++;
    if (ok) Q.done = Math.min(Q.total, Q.done + 1);
    if (ok && first) {
      Q.right++; gain = Q.mode === 'review' ? 5 : 1; Q.coins += gain; me.pearls = (me.pearls || 0) + gain; statsDirty = true; touchStreak();
      grew = growBoost(); if (grew) Q.boost += BOOST;
    }
    if (Q.mode === 'review') { if (first) record(w, ok); if (!ok) { Q.queue.push({ w: w, type: 'meaning', retry: true }); Q.total++; } }
    else if (!ok && first) { Q.queue.push({ w: w, type: item.type, retry: true }); Q.total++; }
    fb.textContent = '';
    var cnt = dlg.querySelector('.play-count'); if (cnt) cnt.textContent = t('answeredN', { n: Q.answered, t: Q.words.length });
    if (ok) {
      sfx('right');
      fb.appendChild(h('p', { 'class': 'feedback ok' }, [gain ? t('rightCoins', { n: gain }) : t('right'), grew ? h('small', { text: '🌱 ' + t('growFaster', { m: BOOST }) }) : null]));
      if (item.type !== 'listen') speak(w.en);
      var myQ = Q; setTimeout(function () { if (Q === myQ) nextStep(); }, 1000);
    } else {
      sfx('wrong');
      fb.appendChild(h('p', { 'class': 'feedback no' }, [t('wrong'), h('small', { text: t('answer', { en: w.en, vi: w.vi }) })]));
      fb.appendChild(h('div', { 'class': 'next-row' }, [h('button', { type: 'button', 'class': 'btn btn-primary', text: t('next'), onclick: nextStep })]));
      speak(w.en);
      var nb = fb.querySelector('.btn'); if (nb) nb.focus({ preventScroll: true });
    }
    var bar = dlg.querySelector('.progress i'); if (bar) bar.style.width = Math.round(100 * Q.done / Q.total) + '%';
  }
  function record(w, ok) {
    var p = st(w) || { box: 1, learned_on: today(), wrong: 0 };
    var box = ok ? Math.min(8, p.box + 1) : Math.max(1, p.box - 2);
    prog[w.id] = { word_id: w.id, box: box, due_on: addDays(ok ? INTERVAL[box] : 1), learned_on: p.learned_on || today(), wrong: (p.wrong || 0) + (ok ? 0 : 1) };
    queueSave(w.id);
  }
  function touchStreak() {
    var d = today(); if (me.last_play === d) return;
    me.streak = me.last_play === addDays(-1) ? (me.streak || 0) + 1 : 1; me.last_play = d; statsDirty = true;
  }
  function finish() {
    var title, text;
    if (Q.mode === 'review') { title = t('doneReviewT', { n: Q.words.length }); text = t('doneReviewD', { r: Q.right, n: Q.words.length }); }
    else { title = t('donePracticeT'); text = t('donePracticeD', { r: Q.right, n: Q.words.length }); }
    statsDirty = true; queueFarm(); flush();
    var art = A.icon(CROPS[Math.floor(Math.random() * 6)].id, 'crop');
    var won = Q.coins, boost = Q.boost;
    qframe([h('div', { 'class': 'done' }, [
      h('div', { 'class': 'done-art' }, [art]), h('h3', { text: title }), h('p', { text: text }),
      won ? h('p', { 'class': 'won', text: t('coinsWon', { n: won }) }) : null,
      boost ? h('p', { text: '🌱 ' + t('grewT', { t: fmtDur(boost * 1000) }) }) : null,
      h('button', { type: 'button', 'class': 'btn btn-primary', text: t('back'), onclick: function () {
        Q = null; closeDlg(); refreshHud();
        if (won) { floatAt(player.x, player.y - 20, '+' + won, '#FFE08A'); sfx('coin'); hudCoins(true); }
        canvas.focus({ preventScroll: true });
      } })
    ])]);
    var pb = dlg.querySelector('.progress i'); if (pb) pb.style.width = '100%';
    var bk = dlg.querySelector('.done .btn'); if (bk) bk.focus();
  }

  /* ---------- saving (batched; retried if the connection drops) ---------- */
  function queueSave(id) { dirty[id] = true; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 1500); }
  function queueFarm() { if (mode !== 'play') return; farmDirty = true; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 1500); refreshSoon(); }
  var rTimer = null; function refreshSoon() { clearTimeout(rTimer); rTimer = setTimeout(refreshHud, 50); }
  function flush() {
    clearTimeout(saveTimer);
    if (saving || !me || !sb || !farm) return;
    var ids = Object.keys(dirty), pid = me.id;
    if (!ids.length && !statsDirty && !farmDirty) return;
    saving = true; dirty = {};
    var rows = ids.map(function (id) { var p = prog[id]; return { player_id: pid, word_id: id, box: p.box, due_on: p.due_on, learned_on: p.learned_on, wrong: p.wrong || 0, updated_at: new Date().toISOString() }; });
    var jobs = [], didStats = statsDirty || farmDirty;
    if (rows.length) jobs.push(sb.from('word_progress').upsert(rows, { onConflict: 'player_id,word_id' }));
    if (didStats) {
      statsDirty = false; farmDirty = false;
      farm.worth = worthOf(farm, me.pearls || 0);
      me.farm = farm;
      jobs.push(sb.from('word_players').update({ pearls: me.pearls || 0, streak: me.streak || 0, last_play: me.last_play || null, farm: farm }).eq('id', pid));
    }
    Promise.all(jobs).then(function (rs) {
      saving = false;
      if (rs.some(function (r) { return r && r.error; })) return fail();
      saveNoteEl.hidden = true;
      if (Object.keys(dirty).length || statsDirty || farmDirty) flush();
    }, fail);
    function fail() {
      saving = false; ids.forEach(function (id) { dirty[id] = true; }); if (didStats) { statsDirty = true; farmDirty = true; }
      saveNoteEl.hidden = false; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 15000);
    }
  }
  window.addEventListener('pagehide', flush);
  doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'hidden') flush(); });
  setInterval(function () { if (mode === 'play' && !busy()) refreshHud(); }, 15000);

  /* ---------- the loading screen ---------- */
  var loaderEl = $('loader'), loadShown = 0, loadTarget = 0;
  function setLoad(p) { loadTarget = Math.max(loadTarget, p); }
  var loadLast = 0;
  function stepLoader() {   // real time, not the capped frame time, so a slow phone does not wait longer
    if (!loaderEl || loaderEl.hidden) return;
    var now = performance.now(), dt = loadLast ? Math.min(.5, (now - loadLast) / 1000) : 0; loadLast = now;
    loadShown += (loadTarget - loadShown) * (1 - Math.exp(-5 * dt)); if (loadTarget - loadShown < .6) loadShown = loadTarget;
    var n = Math.floor(loadShown);
    loaderEl.querySelector('.ld-bar i').style.width = n + '%';
    loaderEl.querySelector('.ld-text').textContent = t('loadingP', { n: n });
    if (n >= 100 && !loaderEl.classList.contains('out')) { loaderEl.classList.add('out'); setTimeout(function () { loaderEl.hidden = true; }, 420); }
  }
  if (loaderEl && lang === 'en') loaderEl.querySelector('.ld-title').textContent = 'Word Farm';

  /* ---------- start ---------- */
  buildHud(); setLoad(30);
  requestAnimationFrame(function (n) { last = n; requestAnimationFrame(frame); });
  if (!ALL.length || !A) { showMessage(t('errT'), t('errD'), true); return; }
  if (!savedLogin()) { showGate(); return; }
  showMessage(t('loading'), '');
  import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(function (mod) {
    sb = mod.createClient(SB_URL, SB_KEY); setLoad(55);
    return sb.auth.getSession();
  }).then(function (s) {
    setLoad(70);
    var session = s && s.data && s.data.session;
    if (!session) { accountButton(null, true); showGate(); return; }
    return sb.from('profiles').select('role,full_name').eq('id', session.user.id).maybeSingle().then(function (r) {
      setLoad(80);
      var role = r && r.data && r.data.role;
      if (r && r.data && r.data.full_name) accountButton(r.data.full_name);
      if (role !== 'parent' && role !== 'teacher' && role !== 'admin') { showMessage(t('waitT'), t('waitD')); return; }
      return sb.from('word_players').select('id,name,pearls,streak,last_play,created_at,farm').order('created_at').then(function (pr) {
        if (pr.error) throw pr.error;
        setLoad(90);
        players = pr.data || [];
        var want = null; try { want = localStorage.getItem('pollan-farm-player') || localStorage.getItem('pollan-garden-player'); } catch (e) {}
        var p = players.filter(function (x) { return x.id === want; })[0] || (players.length === 1 ? players[0] : null);
        if (p) choose(p); else showWho();
      });
    });
  }).catch(function () { showMessage(t('errT'), t('errD'), true); });
})();

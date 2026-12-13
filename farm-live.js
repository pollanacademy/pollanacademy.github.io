/* Pollan Word Farm: the other players in town, live, and a safe chat for children.
   Loaded before garden.js; garden.js calls window.PollanLive(api) once and live.start() when a farm opens.
   - Shared areas (roads, Town Square, Market Street, Park & School) each have their own live channel.
     Inside your own farm (the fields and the pasture) you are offline there: nobody sees you and you see nobody.
   - Only id, position, facing, walking and costume go over the channel. Names, levels and the teacher badge
     come from the database, and every chat message is checked and stored by the server before anyone sees it. */
(function () {
  'use strict';
  window.PollanLive = function (api) {
    var A = api.A, T = A.T || 16, doc = document, ctxOf = api.ctx;
    var ZONES = { road: ['Đường Nông Trại', 'Farm Road'], square: ['Quảng Trường', 'Town Square'], market: ['Phố Chợ', 'Market Street'], park: ['Công Viên & Trường', 'Park & School'] };
    var S = {
      vi: {
        online: 'đang online', onT: 'Đang online', onN: '{n} người chơi', you: 'Bạn', near: 'ở gần bạn', onMore: 'và {n} bạn khác', onLoad: 'Đang tải…', chat: 'Chat', min: 'Thu nhỏ chat', open: 'Mở chat', close: 'Đóng chat', send: 'Gửi', ph: 'Nhập tin nhắn…',
        farm: 'Ra khu chung (đường, quảng trường, chợ, công viên) để chat nhé!',
        closed: 'Thầy cô đang tạm tắt chat.', hours: 'Chat mở từ {a} đến {b}.', off: 'Ba mẹ đã tắt chat cho tài khoản này.',
        muted: 'Em đang bị tắt chat đến {t}.', banned: 'Em không được dùng chat nữa.',
        bad: 'Tin nhắn có từ không phù hợp', private: 'Không chia sẻ thông tin cá nhân nhé!', slow: 'Chờ 3 giây rồi gửi tiếp nhé!',
        repeat: 'Em gửi một câu 3 lần rồi. Nghỉ chat 1 phút nhé!', long: 'Tin nhắn tối đa 80 ký tự.', fail: 'Chưa gửi được, thử lại nhé.',
        bonus: '+1 xu vì nói tiếng Anh!', bonusMax: 'Hôm nay em đã nhận đủ 10 xu nói tiếng Anh.', empty: 'Chưa có tin nhắn. Hãy chào các bạn nhé!',
        kicked: 'Tài khoản này vừa vào nông trại trên máy khác, nên ở máy này các bạn không thấy em nữa.',
        teacher: 'Thầy cô', lv: 'Cấp {n}', hide: 'Tắt tiếng (ẩn tin nhắn của bạn này)', unhide: 'Bật tiếng lại', hidden: 'Đã ẩn tin nhắn của {n}.', shown: 'Đã hiện lại tin nhắn của {n}.',
        report: 'Báo cáo', reportQ: 'Báo cáo sẽ gửi 20 tin nhắn gần nhất ở khu này cho thầy cô xem. Gửi báo cáo về {n}?', reportGo: 'Gửi báo cáo', cancel: 'Thôi',
        reported: 'Đã gửi báo cáo cho thầy cô. Cảm ơn em!', reportedAgain: 'Hôm nay em đã báo cáo bạn này rồi.', tagNote: 'Tin nhắn hiện thành bong bóng trên đầu người gửi, ai ở gần cũng thấy. Không có tin nhắn riêng.',
        mute1h: 'Cấm chat 1 giờ', mute1d: 'Cấm chat 1 ngày', muteAll: 'Cấm chat hẳn', unmute: 'Gỡ cấm chat', muteOk: 'Đã cấm chat {n}.', unmuteOk: 'Đã gỡ cấm chat cho {n}.', protectedT: 'Không cấm được tài khoản này.',
        chessInv: 'Mời chơi cờ', setOthers: 'Hiện người chơi khác', setChat: 'Hiện chat', admin: 'Quản lý chat',
        aReports: 'Báo cáo', aLog: 'Nhật ký', aMutes: 'Đang bị cấm', aSet: 'Cài đặt', aNone: 'Không có gì.', aDone: 'Đã xử lý', aDel: 'Xoá', aDeleted: 'đã xoá', aMore: 'Xem thêm',
        aSearch: 'Tìm chữ hoặc tên…', aAll: 'Mọi khu', aOn: 'Bật chat cho cả game', aHours: 'Chỉ cho chat trong giờ', aFrom: 'Từ', aTo: 'Đến', aSave: 'Lưu', aSaved: 'Đã lưu.',
        aBy: '{a} báo cáo {b}', aMsgs: '{n} tin nhắn đã lưu', aForever: 'mãi mãi', aUntil: 'đến {t}', aKeep: 'Nhật ký chat lưu 30 ngày, chỉ thầy cô xem được.'
      },
      en: {
        online: 'online', onT: 'Online now', onN: '{n} players', you: 'You', near: 'near you', onMore: 'and {n} more', onLoad: 'Loading…', chat: 'Chat', min: 'Minimise chat', open: 'Open chat', close: 'Close chat', send: 'Send', ph: 'Type a message…',
        farm: 'Go to a shared place (road, square, market, park) to chat!',
        closed: 'Teachers have turned chat off for now.', hours: 'Chat is open from {a} to {b}.', off: 'Your parents turned chat off for this account.',
        muted: 'Your chat is off until {t}.', banned: 'You can no longer use chat.',
        bad: 'That message has a word that is not OK', private: "Don't share personal information!", slow: 'Wait 3 seconds before sending again!',
        repeat: 'You sent the same message 3 times. No chat for 1 minute!', long: 'Messages can be 80 characters at most.', fail: 'Not sent. Please try again.',
        bonus: '+1 coin for speaking English!', bonusMax: 'You have earned all 10 English coins for today.', empty: 'No messages yet. Say hello!',
        kicked: 'This account just opened the farm on another device, so other players no longer see you here.',
        teacher: 'Teacher', lv: 'Level {n}', hide: 'Mute (hide their messages)', unhide: 'Unmute', hidden: "{n}'s messages are hidden.", shown: "{n}'s messages are shown again.",
        report: 'Report', reportQ: 'A report sends the last 20 messages in this area to the teachers. Report {n}?', reportGo: 'Send report', cancel: 'Cancel',
        reported: 'Report sent to the teachers. Thank you!', reportedAgain: 'You already reported this player today.', tagNote: 'Messages show as a bubble over the sender, for everyone nearby. There are no private messages.',
        mute1h: 'No chat for 1 hour', mute1d: 'No chat for 1 day', muteAll: 'Ban from chat', unmute: 'Allow chat again', muteOk: '{n} can no longer chat.', unmuteOk: '{n} can chat again.', protectedT: 'This account cannot be muted.',
        chessInv: 'Invite to chess', setOthers: 'Show other players', setChat: 'Show chat', admin: 'Chat tools',
        aReports: 'Reports', aLog: 'Chat log', aMutes: 'Muted', aSet: 'Settings', aNone: 'Nothing here.', aDone: 'Handled', aDel: 'Delete', aDeleted: 'deleted', aMore: 'Load more',
        aSearch: 'Search words or names…', aAll: 'All areas', aOn: 'Chat on for the whole game', aHours: 'Only allow chat during set hours', aFrom: 'From', aTo: 'To', aSave: 'Save', aSaved: 'Saved.',
        aBy: '{a} reported {b}', aMsgs: '{n} messages saved', aForever: 'forever', aUntil: 'until {t}', aKeep: 'The chat log is kept for 30 days and only teachers can read it.'
      }
    };
    function L(k, v) { var s = (S[api.lang()] || S.vi)[k]; if (s == null) s = S.vi[k] || k; if (v) Object.keys(v).forEach(function (n) { s = s.split('{' + n + '}').join(v[n]); }); return s; }
    function zoneName(z) { var n = ZONES[z]; return n ? (api.lang() === 'en' ? n[1] : n[0]) : ''; }
    function noop() {}
    var h = api.h;

    /* ---------- where am I: a shared area, or my own farm ---------- */
    function privateAt(x, y) {
      for (var i = 0; i < A.fields.length; i++) { var f = A.fields[i]; if (x > f.x - T && x < f.x + f.w + T && y > f.y - T && y < f.y + f.h + T) return true; }
      var P = A.spots.pen; return x > P.x - 6 && x < P.x + P.w + 6 && y > P.y - 6 && y < P.y + P.h + 6;
    }
    function zoneAt(x, y) { if (privateAt(x, y)) return 'farm'; if (y < 23 * T) return 'road'; if (y >= 36 * T) return 'park'; return x < 30 * T ? 'square' : 'market'; }

    /* ---------- state ---------- */
    var running = false, kicked = false, sess = Math.random().toString(36).slice(2, 10), joinT = 0, seq = 0;
    var PUB = ['road', 'square', 'market', 'park'], NEAR = 28 * T;   // players closer than this get your steps live
    var onlineCh = null, posCh = null, chatChs = {}, zone = null, wantZone = null, wantT = 0, onlineN = 0, posOk = false;
    var R = {}, vis = [], who = {}, whoQ = {}, whoTimer = 0, hits = [];
    var msgs = [], lastIdZ = {}, pullingZ = {}, pullAgainZ = {}, myBubble = null;
    var st = null, stTimer = 0, lastSent = 0, sending = false;
    var lastSendPos = 0, sentX = null, sentY = null, sentD = '', sentM = false, lastMoveAt = 0, trackedKey = '', lastTrack = 0, hiddenAt = 0, paused = false;
    var showOthers = api.pref('others', true), showChat = api.pref('chat', true);
    var boxOpen = false;
    var hide = {};
    function hideKey() { var me = api.me(); return 'pollan-chat-hide-' + (me ? me.id : ''); }
    function loadHide() { hide = {}; try { (JSON.parse(localStorage.getItem(hideKey()) || '[]') || []).forEach(function (id) { hide[id] = 1; }); } catch (e) {} }
    function saveHide() { try { localStorage.setItem(hideKey(), JSON.stringify(Object.keys(hide).slice(-200))); } catch (e) {} }

    /* ---------- the look: pixel icons and the chat box ---------- */
    var PEOPLE = '<svg class="lv-ic" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="3" y="2" width="4" height="4" fill="#3B2A1A"/><rect x="4" y="3" width="2" height="2" fill="#FFD9B0"/><rect x="2" y="7" width="6" height="6" fill="#2F8CD8"/><rect x="2" y="13" width="6" height="1" fill="#3B2A1A"/><rect x="9" y="4" width="4" height="4" fill="#3B2A1A"/><rect x="10" y="5" width="2" height="2" fill="#FFD9B0"/><rect x="8" y="9" width="6" height="5" fill="#3FA34D"/><rect x="8" y="14" width="6" height="1" fill="#3B2A1A"/></svg>';
    var BUBBLE = '<svg class="lv-ic" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="2" width="12" height="1" fill="#3B2A1A"/><rect x="1" y="3" width="1" height="7" fill="#3B2A1A"/><rect x="14" y="3" width="1" height="7" fill="#3B2A1A"/><rect x="2" y="10" width="12" height="1" fill="#3B2A1A"/><rect x="2" y="3" width="12" height="7" fill="#FFFFFF"/><rect x="4" y="11" width="2" height="2" fill="#3B2A1A"/><rect x="3" y="13" width="1" height="1" fill="#3B2A1A"/><rect x="4" y="6" width="2" height="2" fill="#8B5A3C"/><rect x="7" y="6" width="2" height="2" fill="#8B5A3C"/><rect x="10" y="6" width="2" height="2" fill="#8B5A3C"/></svg>';
    var css = doc.createElement('style');
    css.textContent = [
      '.pill.online{gap:.3rem}.pill.online .lv-ic{width:18px;height:18px;image-rendering:pixelated}.pill.online small{font-weight:700;font-size:.78rem;opacity:.85}',
      '.lc{position:absolute;z-index:6;left:calc(1rem + var(--sal,0px));bottom:calc(9.2rem + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:flex-start;gap:.4rem;pointer-events:none;max-width:calc(100% - 2rem)}',
      '.lc>*{pointer-events:auto}.pill.online{cursor:pointer;pointer-events:auto}.pill.online:focus-visible{outline:3px solid #FFC531;outline-offset:2px}',
      '.ol-ls{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.35rem}.ol-ls button{width:100%;display:flex;align-items:center;gap:.55rem;min-height:48px;padding:.35rem .6rem;border:2px solid #E6D3B3;border-radius:10px;background:#fff;color:#3B2A1A;font:600 .95rem "Be Vietnam Pro",system-ui,sans-serif;text-align:left;cursor:pointer}',
      '.ol-ls button:hover{border-color:#8B5A3C;background:#FFF8EC}.ol-ls button:disabled{cursor:default;background:#FFF8EC}.ol-ls .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:800}.ol-ls small{color:#8B6F55;font-weight:600;white-space:nowrap}',
      '.ol-ls .lv{height:1.6rem;padding:0 .4rem;display:grid;place-items:center;white-space:nowrap;border-radius:6px;background:#FFC531;color:#3B2A1A;font-weight:900;font-size:.8rem;border:2px solid #8B5A3C}.ol-ls .tg{padding:0 .35rem;border-radius:5px;background:#1A7D3D;color:#fff;font-size:.7rem;font-weight:800}',
      '.lc-fab{position:relative;width:48px;height:48px;border-radius:14px;border:3px solid #8B5A3C;background:#FFF8EC;box-shadow:0 3px 0 rgba(60,35,15,.45);display:grid;place-items:center;cursor:pointer;padding:0}',
      '.lc-fab .lv-ic{width:28px;height:28px;image-rendering:pixelated}',
      '.lc-fab .badge{position:absolute;top:-7px;right:-7px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:#E0412F;color:#fff;font:800 .72rem/20px "Be Vietnam Pro",system-ui,sans-serif;border:2px solid #fff}',
      '.lc-fab.off{opacity:.55}',
      '.lc-rw{display:flex;gap:.3rem;align-items:center;width:min(22rem,calc(100vw - 2rem - var(--sal,0px) - var(--sar,0px)));padding:.35rem;background:#FFF8EC;border:3px solid #8B5A3C;border-radius:14px;box-shadow:0 4px 0 rgba(60,35,15,.4)}',
      '.lc-rw input{flex:1;min-width:0;height:40px;border:2px solid #C9A77F;border-radius:9px;padding:0 .55rem;font:500 16px "Be Vietnam Pro",system-ui,sans-serif;background:#fff;color:#1D2B22}',
      '.lc-rw button{height:40px;border:2px solid #5E3418;border-radius:9px;padding:0 .65rem;font:800 .84rem "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;background:#FFC531;color:#3B2A1A;box-shadow:0 2px 0 #5E3418;white-space:nowrap}',
      '.lc-rw .lc-x{width:40px;padding:0;background:#FFF6E2;color:#5E3418;font-size:1.1rem;box-shadow:none}.lc-rw button:disabled{opacity:.5;cursor:default}',
      '@media (max-width:560px){.lc{bottom:calc(8.2rem + env(safe-area-inset-bottom));left:calc(.7rem + var(--sal,0px))}}',
      '@media (min-width:1024px){.lc{left:calc(.8rem + var(--sal,0px));bottom:calc(6.3rem + env(safe-area-inset-bottom))}}',
      '.lv-menu{display:flex;flex-direction:column;gap:.55rem}.lv-menu .gbuy{width:100%}.lv-menu .note{margin:0;font-size:.85rem;color:#7A5A3A}',
      '.lv-tabs{display:flex;flex-wrap:wrap;gap:.3rem;margin:0 0 .7rem}.lv-tabs button{flex:1;min-height:38px;border:2px solid #8B5A3C;border-radius:9px;background:#fff;font-weight:800;cursor:pointer;color:#3B2A1A}.lv-tabs button.on{background:#8B5A3C;color:#fff}',
      '.lv-row{border:2px solid #E6D3B3;border-radius:10px;padding:.5rem .6rem;margin:0 0 .5rem;background:#fff;font-size:.88rem}.lv-row.done{opacity:.6}',
      '.lv-row .top{display:flex;flex-wrap:wrap;gap:.3rem .6rem;align-items:baseline;justify-content:space-between}.lv-row time{color:#8B6F55;font-size:.78rem}',
      '.lv-row .acts{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.4rem}.lv-row .acts button{min-height:34px;border:2px solid #8B5A3C;border-radius:8px;background:#FFF8EC;font-weight:700;cursor:pointer;padding:0 .55rem}',
      '.lv-row ol{margin:.35rem 0 0;padding-left:1.1rem;max-height:9rem;overflow:auto;font-size:.82rem}.lv-row .del{color:#B3392F;text-decoration:line-through}',
      '.lv-f{display:flex;gap:.35rem;margin:0 0 .6rem}.lv-f input,.lv-f select{min-height:38px;border:2px solid #C9A77F;border-radius:8px;padding:0 .5rem;font:500 16px "Be Vietnam Pro",system-ui,sans-serif;min-width:0}.lv-f input{flex:1}',
      '.lv-hr{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.4rem 0}.lv-hr input{min-height:38px;border:2px solid #C9A77F;border-radius:8px;padding:0 .4rem;font:500 16px "Be Vietnam Pro",system-ui,sans-serif}'
    ].join('\n');
    doc.head.appendChild(css);

    var pill = h('span', { 'class': 'pill online', role: 'button', tabindex: '0', hidden: true, html: PEOPLE + '<b>1</b><small></small>', onclick: function () { openOnline(); } });
    pill.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openOnline(); } });
    function setPill() { pill.hidden = !running || kicked; pill.querySelector('b').textContent = String(Math.max(1, onlineN)); pill.querySelector('small').textContent = L('online'); pill.setAttribute('aria-label', Math.max(1, onlineN) + ' ' + L('online')); }

    var fab = h('button', { type: 'button', 'class': 'lc-fab', 'aria-label': L('open'), html: BUBBLE, onclick: function () { setOpen(true); } });
    var input = h('input', { type: 'text', maxlength: '80', autocomplete: 'off', enterkeyhint: 'send', 'aria-label': L('ph') });
    var sendBtn = h('button', { type: 'submit' });
    var closeBtn = h('button', { type: 'button', 'class': 'lc-x', text: '×', onclick: function () { setOpen(false); } });
    // just a typing bar: what you send shows as a bubble over your penguin, there is no list of messages
    var panelEl = h('form', { 'class': 'lc-rw', hidden: true, onsubmit: function (e) { e.preventDefault(); var v = input.value.trim(); if (v) sendMsg(v); } }, [input, sendBtn, closeBtn]);
    var box = h('div', { 'class': 'lc', hidden: true }, [panelEl, fab]);
    api.game.appendChild(box);
    input.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); e.stopPropagation(); });
    input.addEventListener('keyup', function (e) { e.stopPropagation(); });
    function setOpen(on) {
      if (on) { var why = blockReason(); if (why) { api.toast(why); return; } }
      boxOpen = on; render();
      if (on) setTimeout(function () { try { input.focus(); } catch (e) {} }, 30); else input.blur();
    }
    // computer: Enter opens the typing bar
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || boxOpen || !running || box.hidden || fab.hidden || e.repeat) return;
      var a = doc.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(a.tagName)) return;
      if (doc.querySelector('dialog[open]')) return;
      e.preventDefault(); setOpen(true);
    });
    function say(text) { api.toast(text); }
    function vnMin() { var d = new Date(Date.now() + 7 * 3600e3); return d.getUTCHours() * 60 + d.getUTCMinutes(); }
    function hm(m) { return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); }
    function inHours() { if (!st || st.start == null || st.end == null) return true; var m = vnMin(), a = st.start, b = st.end; return a <= b ? m >= a && m < b : m >= a || m < b; }
    function till(ms) {   // "14:30", or "14:30 13/12" when it is not today
      var d = new Date(ms), loc = api.lang() === 'en' ? 'en-GB' : 'vi-VN', o = { hour: '2-digit', minute: '2-digit' };
      if (d.toDateString() !== new Date().toDateString()) { o.day = '2-digit'; o.month = '2-digit'; }
      return d.toLocaleString(loc, o);
    }
    function mutedUntil() { if (!st || !st.muted) return null; if (st.muted === 'ban') return 'ban'; var t = Date.parse(st.muted); return t > Date.now() ? t : null; }
    function blockReason() {   // why this player cannot send now (null = can send)
      if (!zone || zone === 'farm') return L('farm');
      if (!st) return null;
      if (!st.staff) {
        if (st.on === false) return L('closed');
        if (!inHours()) return L('hours', { a: hm(st.start), b: hm(st.end) });
        if (st.allow === 'off') return L('off');
      }
      var mu = mutedUntil(); if (mu === 'ban') return L('banned'); if (mu) return L('muted', { t: till(mu) });
      return null;
    }
    function chatAllowed() { return showChat && !(st && st.allow === 'off' && !st.staff); }
    function place() {   // phones: just above the joystick, and the "online" counter moves down here so the top bar keeps its room
      var narrow = window.innerWidth < 1024, joy = api.game.querySelector('.joy');
      if (narrow && pill.parentNode !== box) box.insertBefore(pill, box.firstChild);
      if (!narrow && pill.parentNode === box && api.hudTL()) api.hudTL().appendChild(pill);
      var jr = joy && joy.offsetParent ? joy.getBoundingClientRect() : null, gr = api.game.getBoundingClientRect();
      box.style.bottom = jr && jr.height && window.innerWidth < 1024 ? Math.round(gr.bottom - jr.top + 10) + 'px' : '';
    }
    function render() {
      var show = running && !kicked && !paused && api.mode() === 'play';
      box.hidden = !show; if (!show) return;
      place();
      var chatOn = chatAllowed(), why = blockReason();
      if (boxOpen && (why || !chatOn)) { boxOpen = false; input.blur(); }
      panelEl.hidden = !boxOpen; fab.hidden = boxOpen || !chatOn;
      fab.classList.toggle('off', !!why);
      fab.setAttribute('aria-label', L('open')); closeBtn.setAttribute('aria-label', L('close'));
      sendBtn.textContent = L('send'); input.placeholder = L('ph'); input.setAttribute('aria-label', L('ph'));
      sendBtn.disabled = sending;
    }
    function drawList() {}

    /* ---------- the live channels ---------- */
    function sb() { return api.sb(); }
    function chan(topic, key) { return sb().channel(topic, { config: { private: true, broadcast: { self: false, ack: false }, presence: { key: key || '' } } }); }
    function drop(ch) { if (!ch) return; try { ch.untrack && ch.untrack(); } catch (e) {} try { sb().removeChannel(ch); } catch (e) {} }
    function skinNow() { try { return api.skinId(api.farm()) || 'farmer'; } catch (e) { return 'farmer'; } }
    function cleanSkin(s) { return typeof s === 'string' && /^[a-z]{1,14}$/.test(s) ? s : 'farmer'; }
    function num(v, d) { v = +v; return isFinite(v) ? Math.max(0, Math.min(2000, v)) : d || 0; }
    var DIRS = { up: 1, down: 1, left: 1, right: 1 };
    function joinOnline() {
      var me = api.me(); if (!me) return;
      var ch = onlineCh = chan('farm:pos:online', me.id);
      ch.on('presence', { event: 'sync' }, function () { if (ch !== onlineCh) return; onlineN = Object.keys(ch.presenceState() || {}).length; setPill(); });
      ch.subscribe(function (s) { if (ch === onlineCh && s === 'SUBSCRIBED') ch.track({ t: joinT }); });
    }
    function joinZone(z) {
      var was = zone;
      if (z !== 'farm' && was && was !== 'farm' && posCh) { zone = z; render(); return; }   // road -> square -> market -> park: the same channels, so nobody vanishes on the way
      leaveZone(); zone = z; vis = []; msgs = []; lastIdZ = {}; myBubble = null;
      if (z !== 'farm') {
        var me = api.me(), ch = posCh = chan('farm:pos:world', me.id);
        ch.on('presence', { event: 'sync' }, function () { if (ch === posCh) syncPresence(); });
        ch.on('broadcast', { event: 'p' }, function (m) { if (ch === posCh) onPos(m && m.payload); });
        ch.subscribe(function (s) { if (ch !== posCh) return; posOk = s === 'SUBSCRIBED'; if (posOk) trackNow(); });
        if (chatAllowed()) joinChat();
      }
      render();
    }
    function dropChats() { var o = chatChs; chatChs = {}; Object.keys(o).forEach(function (k) { drop(o[k]); }); }
    function leaveZone() { var a = posCh; posCh = null; posOk = false; drop(a); dropChats(); R = {}; vis = []; zone = null; }
    var cfgT = 0;
    function joinChat() {   // all four areas, so a bubble shows over anyone you can see
      dropChats();
      PUB.forEach(function (z) {
        var ch = chatChs[z] = chan('farm:chat:' + z);
        ch.on('broadcast', { event: 'm' }, function () { if (chatChs[z] === ch) pull(z, false); });
        ch.on('broadcast', { event: 'd' }, function (m) { if (chatChs[z] === ch) unsay(m && m.payload && m.payload.id); });
        ch.on('broadcast', { event: 'cfg' }, function () { clearTimeout(cfgT); cfgT = setTimeout(refreshState, 300); });
        ch.subscribe(function (s) { if (chatChs[z] === ch && s === 'SUBSCRIBED') pull(z, true); });
      });
    }
    function leaveChat() { dropChats(); msgs = []; lastIdZ = {}; myBubble = null; Object.keys(R).forEach(function (k) { R[k].say = null; }); }
    function trackNow() {
      if (!posCh || !posOk) return;
      var p = api.player, me = api.me(); seq++;
      var meta = { s: sess, t: joinT, q: seq, x: Math.round(p.x), y: Math.round(p.y), d: p.dir, sk: skinNow() };
      var ce = api.chessElo && api.chessElo(); if (ce != null) meta.e = ce;
      if (p.sitting) meta.si = 1;   // on a chess stool ('t' is taken here: it is when they joined)
      trackedKey = meta.x + ',' + meta.y + ',' + meta.d + ',' + meta.sk + (p.sitting ? ',t' : ''); lastTrack = performance.now();
      try { posCh.track(meta); } catch (e) {}
      sentX = p.x; sentY = p.y; sentD = p.dir; sentM = false;
    }
    function sendPos(moving) {
      var p = api.player, me = api.me(); seq++;
      sentX = p.x; sentY = p.y; sentD = p.dir; sentM = moving; lastSendPos = performance.now();
      var pl = { i: me.id, s: sess, q: seq, x: Math.round(p.x), y: Math.round(p.y), d: p.dir, m: moving ? 1 : 0 }; if (p.sitting) pl.t = 1; var ce = api.chessElo && api.chessElo(); if (ce != null) pl.e = ce;   // t: sitting on a chess stool (old clients ignore it)
      try { posCh.send({ type: 'broadcast', event: 'p', payload: pl }); } catch (e) {}
    }
    function syncPresence() {
      var me = api.me(), state = posCh.presenceState() || {}, seen = {};
      Object.keys(state).forEach(function (k) {
        var best = null; (state[k] || []).forEach(function (m) { if (!best || (+m.t || 0) > (+best.t || 0)) best = m; });
        if (!best) return;
        if (k === me.id) { if (best.s && best.s !== sess && (+best.t || 0) > joinT) kick(); return; }
        if (!/^[0-9a-f-]{36}$/i.test(k)) return;
        seen[k] = 1;
        var r = R[k], q = +best.q || 0;
        if (!r) { r = R[k] = { id: k, x: num(best.x), y: num(best.y), tx: num(best.x), ty: num(best.y), d: DIRS[best.d] ? best.d : 'down', m: false, anim: 0, q: q, say: null, sit: !!best.si }; ask(k); }
        if (r.s && r.s !== best.s) { r.x = r.tx = num(best.x, r.x); r.y = r.ty = num(best.y, r.y); r.q = q; }   // they opened the farm on another device: that one wins
        r.s = best.s; r.sk = cleanSkin(best.sk); if (best.e != null) r.e = +best.e || 0;
        if (q > r.q) { r.q = q; r.tx = num(best.x, r.tx); r.ty = num(best.y, r.ty); r.d = DIRS[best.d] ? best.d : r.d; r.m = false; r.sit = !!best.si; if (r.sit) { r.x = r.tx; r.y = r.ty; } }
      });
      Object.keys(R).forEach(function (k) { if (!seen[k]) delete R[k]; });
    }
    function onPos(pl) {
      var me = api.me(); if (!pl || !me || pl.i === me.id) return;
      var r = R[pl.i]; if (!r || (r.s && pl.s !== r.s)) return;
      var q = +pl.q || 0; if (q <= r.q) return;
      r.q = q; r.tx = num(pl.x, r.tx); r.ty = num(pl.y, r.ty); if (DIRS[pl.d]) r.d = pl.d; r.m = !!pl.m;
      if (pl.e != null) r.e = +pl.e || 0; r.sit = !!pl.t; if (r.sit) { r.x = r.tx; r.y = r.ty; }   // sat down on a chess stool: jump onto it, no sliding
    }
    function ask(id) { if (who[id] && Date.now() - who[id].at < 300000) return; whoQ[id] = 1; clearTimeout(whoTimer); whoTimer = setTimeout(askNow, 250); }
    function askNow() {
      var ids = Object.keys(whoQ).slice(0, 60); whoQ = {}; if (!ids.length || !sb()) return;
      sb().rpc('farm_who', { ids: ids }).then(function (r) {
        var got = {};
        (r.data || []).forEach(function (w) { got[w.id] = 1; who[w.id] = { name: String(w.name || '?'), lv: api.lvInfo(w.xp || 0).l, staff: !!w.staff, at: Date.now() }; });
        if (!r.error) ids.forEach(function (id) { if (!got[id]) who[id] = { gone: true, at: Date.now() }; });
      }, noop);
    }
    // tap "12 online": who is playing now (names and levels only, the same as their name tags)
    function namesFor(ids) {
      var need = ids.filter(function (id) { return !who[id] || Date.now() - who[id].at > 300000; }), jobs = [];
      for (var i = 0; i < need.length; i += 60) (function (part) {
        jobs.push(sb().rpc('farm_who', { ids: part }).then(function (r) {
          var got = {};
          (r.data || []).forEach(function (w) { got[w.id] = 1; who[w.id] = { name: String(w.name || '?'), lv: api.lvInfo(w.xp || 0).l, staff: !!w.staff, at: Date.now() }; });
          if (!r.error) part.forEach(function (id) { if (!got[id]) who[id] = { gone: true, at: Date.now() }; });
        }, noop));
      })(need.slice(i, i + 60));
      return Promise.all(jobs);
    }
    function isNear(id) { var o = R[id], p = api.player; return !!o && !privateAt(o.x, o.y) && Math.hypot(o.x - p.x, o.y - p.y) < NEAR; }
    function openOnline() {
      if (!onlineCh || !sb()) return;
      var me = api.me(), ids = Object.keys(onlineCh.presenceState() || {});
      if (me && ids.indexOf(me.id) < 0) ids.push(me.id);
      api.openPanel(L('onT'), L('onN', { n: ids.length }), function (body) {
        var ls = h('ul', { 'class': 'ol-ls' }, [h('li', { 'class': 'pn-note', text: L('onLoad') })]);
        body.appendChild(ls);
        namesFor(ids).then(function () {
          var rows = ids.map(function (id) { return { id: id, w: who[id] || {} }; }).filter(function (x) { return x.w.name && !x.w.gone; });
          rows.sort(function (a, b) { var am = me && a.id === me.id, bm = me && b.id === me.id; if (am !== bm) return am ? -1 : 1; if (isNear(a.id) !== isNear(b.id)) return isNear(a.id) ? -1 : 1; return (b.w.lv || 0) - (a.w.lv || 0) || a.w.name.localeCompare(b.w.name); });
          ls.innerHTML = '';
          rows.slice(0, 100).forEach(function (x) {
            var mine = me && x.id === me.id;
            ls.appendChild(h('li', {}, [h('button', { type: 'button', disabled: mine ? true : null, onclick: mine ? null : function () { openTag(R[x.id] || { id: x.id }); } }, [
              h('span', { 'class': 'lv', text: L('lv', { n: x.w.lv || 1 }) }),
              h('span', { 'class': 'nm', text: x.w.name }),
              h('small', { text: mine ? L('you') : isNear(x.id) ? L('near') : '' })])]));
          });
          if (rows.length > 100) ls.appendChild(h('li', { 'class': 'pn-note', text: L('onMore', { n: rows.length - 100 }) }));
        });
      });
    }
    function kick() {
      if (kicked) return; kicked = true;
      api.toast(L('kicked')); leaveZone(); var o = onlineCh; onlineCh = null; drop(o); setPill(); render();
    }

    /* ---------- chat ---------- */
    function pull(z, first) {
      if (!zone || zone === 'farm' || !chatChs[z]) return;
      if (pullingZ[z]) { pullAgainZ[z] = 1; return; }
      pullingZ[z] = 1;
      sb().rpc('farm_chat_recent', { zone: z, after: first ? 0 : (lastIdZ[z] || 0) }).then(function (r) {
        pullingZ[z] = 0; if (!chatChs[z]) return;
        var rows = (r.data || []).slice().reverse(), now = Date.now();
        if (first) rows = rows.slice(-12);
        rows.forEach(function (m) {
          if (m.id <= (lastIdZ[z] || 0) && !first) return;
          lastIdZ[z] = Math.max(lastIdZ[z] || 0, m.id);
          if (msgs.some(function (x) { return x.id === m.id; })) return;
          var age = now - Date.parse(m.at);
          addMsg({ id: m.id, pid: m.player_id, name: m.name, body: m.body, staff: !!m.staff }, !first || age < 6000);
        });
        render();
        if (pullAgainZ[z]) { pullAgainZ[z] = 0; pull(z, false); }
      }, function () { pullingZ[z] = 0; });
    }
    function addMsg(m, fresh) {
      msgs.push(m); if (msgs.length > 60) msgs.shift();
      var me = api.me();
      if (!fresh || hide[m.pid]) return;
      var b = { text: m.body, until: performance.now() + 6000, id: m.id };
      if (me && m.pid === me.id) myBubble = b;
      else if (R[m.pid]) R[m.pid].say = b;
    }
    function unsay(id) {
      msgs = msgs.filter(function (m) { return m.id !== id; });
      if (myBubble && myBubble.id === id) myBubble = null;
      Object.keys(R).forEach(function (k) { if (R[k].say && R[k].say.id === id) R[k].say = null; });
      drawList();
    }
    var ERR = { bad: 'bad', private: 'private', slow: 'slow', repeat: 'repeat', long: 'long', off: 'off', closed: 'closed' };
    function sendMsg(text) {
      var me = api.me(); if (!me || sending) return;
      var why = blockReason(); if (why) { say(why, 'err'); return; }
      if (Date.now() - lastSent < 3000) { say(L('slow'), 'err'); return; }
      if (text.length > 80) { say(L('long'), 'err'); return; }
      sending = true; render();
      sb().rpc('farm_chat_send', { pid: me.id, zone: zone, msg: text, q: null }).then(function (r) {
        sending = false; var d = r.data || {};
        if (r.error || !d.ok) {
          var e = d.err;
          if (e === 'muted' || e === 'hours' || e === 'closed' || e === 'off' || e === 'repeat') refreshState();
          if (e === 'muted') say(d.until ? L('muted', { t: till(Date.parse(d.until)) }) : L('banned'), 'err');
          else if (e === 'hours') say(L('hours', { a: hm(d.start), b: hm(d.end) }), 'err');
          else say(L(ERR[e] || 'fail'), 'err');
          render(); return;
        }
        lastSent = Date.now(); input.value = '';
        if (window.matchMedia && matchMedia('(pointer: coarse)').matches) setOpen(false);   // phones: put the keyboard away so the bubble shows
        if (!msgs.some(function (x) { return x.id === d.id; })) {
          var body = text.replace(/\s+/g, ' ').trim();
          addMsg({ id: d.id, pid: me.id, name: myName(), body: body, staff: !!(st && st.staff) }, true); drawList();
        }
        render();
      }, function () { sending = false; say(L('fail'), 'err'); render(); });
    }
    function myName() { var me = api.me(), p = String(me && me.name || '?').trim().split(/\s+/); return (p.length >= 3 ? p[p.length - 1] : p.join(' ')).slice(0, 14); }
    function refreshState() {
      if (!sb()) return;
      sb().rpc('farm_chat_state').then(function (r) {
        if (r.error || !r.data) return;
        var was = chatAllowed(); st = r.data; var now = chatAllowed();
        if (was !== now && zone && zone !== 'farm') { if (now) joinChat(); else leaveChat(); }
        render();
      }, noop);
    }

    /* ---------- every frame ---------- */
    function tick(dt) {
      if (!running) return;
      var now = performance.now(), mode = api.mode(), p = api.player;
      if (doc.hidden) { if (!hiddenAt) hiddenAt = now; } else hiddenAt = 0;
      var wantPause = !!hiddenAt && now - hiddenAt > 5000;   // the phone is locked or the tab is in the back: leave after 5 s
      if (wantPause !== paused) {
        paused = wantPause;
        if (paused) { leaveZone(); var o = onlineCh; onlineCh = null; drop(o); }
        else if (!kicked) { joinOnline(); refreshState(); }
        render();
      }
      if (kicked || paused) return;
      var z = mode === 'play' ? zoneAt(p.x, p.y) : 'farm';   // visiting a friend's farm counts as a farm too
      if (z !== zone) {
        if (z === 'farm' || zone === 'farm' || zone == null) { wantZone = null; joinZone(z); }
        else { if (wantZone !== z) { wantZone = z; wantT = now; } if (now - wantT > 700) { wantZone = null; joinZone(z); } }
      } else wantZone = null;
      if (posCh && posOk) {
        var others = Object.keys(R).some(function (k) { var o = R[k]; return Math.abs(o.tx - p.x) < NEAR && Math.abs(o.ty - p.y) < NEAR; });
        if (p.moving) {
          lastMoveAt = now;
          if (others && now - lastSendPos >= 200 && (sentX == null || Math.abs(p.x - sentX) > .6 || Math.abs(p.y - sentY) > .6 || p.dir !== sentD)) sendPos(true);   // at most 5 a second, only while walking
        } else {
          if (sentM) sendPos(false);
          var key = Math.round(p.x) + ',' + Math.round(p.y) + ',' + p.dir + ',' + skinNow() + (p.sitting ? ',t' : '');
          if (key !== trackedKey && now - lastMoveAt > 1200 && now - lastTrack > 1000) trackNow();   // standing still: the presence keeps the spot for players who arrive later
        }
      }
      // other players glide to where they were last seen
      var keys = Object.keys(R);
      keys.forEach(function (k) {
        var r = R[k], dx = r.tx - r.x, dy = r.ty - r.y, d = Math.hypot(dx, dy);
        if (d > 120) { r.x = r.tx; r.y = r.ty; d = 0; }
        else if (d > .3) { var sp = Math.max(85, d * 7) * dt, f = Math.min(1, sp / d); r.x += dx * f; r.y += dy * f; if (Math.abs(dx) > Math.abs(dy) * 1.2) r.d = dx < 0 ? 'left' : 'right'; else if (Math.abs(dy) > .5 && !r.m) r.d = dy < 0 ? 'up' : 'down'; }
        r.walk = d > 1.2 || (r.m && d > .3);
        if (r.walk) r.anim += dt * 9; else r.anim = 0;
        if (r.say && now > r.say.until) r.say = null;
      });
      if (myBubble && now > myBubble.until) myBubble = null;
      vis = !showOthers ? [] : keys.map(function (k) { return R[k]; }).filter(function (r) { var w = who[r.id]; return w && !w.gone && !privateAt(r.x, r.y); })
        .sort(function (a, b) { return Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y); }).slice(0, 30);   // more than 30 here: the 30 nearest
    }
    function ents(list, vx, vy, vw, vh) {
      if (!running || kicked) return;
      var c = ctxOf();
      vis.forEach(function (r) {
        if (r.x + 20 < vx || r.x - 20 > vx + vw || r.y + 10 < vy || r.y - 40 > vy + vh) return;
        list.push({ y: r.y - .01, fd: function () { var z = api.zoom(); if (r.sit && A.drawPenguinSit) { A.drawPenguinSit(c, Math.round(r.x), Math.round(r.y), r.d, r.sk); return; } A.drawPenguin(c, Math.round(r.x * z) / z, Math.round(r.y * z) / z, r.d, r.walk && !api.calm() ? Math.floor(r.anim) % 2 : 0, r.sk); } });
      });
    }

    /* ---------- name tags and speech bubbles (screen pixels) ---------- */
    function rr(c, x, y, w, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    var STAR = ['..#..', '.###.', '#####', '.###.', '.#.#.'];
    function pxStar(c, x, y, u, col) { c.fillStyle = col; STAR.forEach(function (row, j) { for (var i = 0; i < 5; i++) if (row[i] === '#') c.fillRect(Math.round(x + i * u), Math.round(y + j * u), Math.ceil(u), Math.ceil(u)); }); }
    function tagAt(o, r, w) {   // only the name, the same plate as everyone's
      var c = o.ctx, dpr = o.dpr, fs = o.fs, F = '700 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif';
      var p = o.sxy(r.x, r.y - 30 - (r.sit ? 9 : 0)), hgt = fs + 9 * dpr;   // sitting on a stool: the head is 9 px higher
      c.font = F; var tot = c.measureText(w.name).width + 14 * dpr;
      var x0 = Math.max(4 * dpr, Math.min(o.W - tot - 4 * dpr, p[0] - tot / 2)), y = p[1], top = y - hgt / 2;
      c.lineWidth = 1.5 * dpr; c.fillStyle = 'rgba(29,43,34,.86)'; rr(c, x0, top, tot, hgt, 6 * dpr); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(w.name, x0 + tot / 2, y + .5 * dpr);
      if (r.e && api.chessNear && api.chessNear(r.x, r.y)) { var im = api.chessImg(r.e); if (im && im.complete && im.naturalWidth) { var is = Math.round(hgt * .9); c.imageSmoothingEnabled = false; c.drawImage(im, Math.min(o.W - is - 2 * dpr, x0 + tot + 3 * dpr), Math.round(top + (hgt - is) / 2), is, is); } }
      c.textAlign = 'center';
      var bx = [x0, top, x0 + tot, top + hgt]; o.tagBoxes.push(bx);
      return bx;
    }
    function bubbleAt(o, x, yTop, text) {
      var c = o.ctx, dpr = o.dpr, f = Math.round(12.5 * dpr), F = '700 ' + f + 'px "Be Vietnam Pro", system-ui, sans-serif', pad = 6 * dpr, maxW = Math.min(o.W - 16 * dpr, 190 * dpr);
      c.font = F; var words = String(text).split(' '), lines = [], ln = '';
      words.forEach(function (w) { var tr = ln ? ln + ' ' + w : w; if (c.measureText(tr).width > maxW - pad * 2 && ln) { lines.push(ln); ln = w; } else ln = tr; });
      if (ln) lines.push(ln); if (lines.length > 3) { lines = lines.slice(0, 3); lines[2] = lines[2].slice(0, -1) + '…'; }
      var w = 0; lines.forEach(function (l) { w = Math.max(w, c.measureText(l).width); }); w = Math.min(maxW, w + pad * 2);
      var lh = f * 1.25, hh = lines.length * lh + pad * 2 - 2 * dpr, bx = Math.max(6 * dpr, Math.min(o.W - w - 6 * dpr, x - w / 2)), by = Math.max(o.band || 0, yTop - hh - 8 * dpr), u = Math.max(1, Math.round(dpr * 1.5));
      for (var k = 0; k < 4; k++) { var hit = bubB.filter(function (b) { return bx < b[2] + 2 * dpr && bx + w > b[0] - 2 * dpr && by < b[3] + 2 * dpr && by + hh > b[1] - 2 * dpr; })[0]; if (!hit) break; by = hit[1] - hh - 6 * dpr; }   // two players side by side: stack the bubbles
      bubB.push([bx, by, bx + w, by + hh]);
      // a pixel speech bubble: square corners cut by one step, a thick dark line, a stepped tail
      c.fillStyle = '#3B2A1A'; c.fillRect(bx + u, by, w - 2 * u, hh); c.fillRect(bx, by + u, w, hh - 2 * u);
      c.fillStyle = '#FFFFFF'; c.fillRect(bx + 2 * u, by + u, w - 4 * u, hh - 2 * u); c.fillRect(bx + u, by + 2 * u, w - 2 * u, hh - 4 * u);
      var tx = Math.max(bx + 4 * u, Math.min(bx + w - 7 * u, x - 2 * u));
      c.fillStyle = '#3B2A1A'; c.fillRect(tx, by + hh - u, 5 * u, 2 * u); c.fillRect(tx + u, by + hh + u, 3 * u, u * 2); c.fillRect(tx + 2 * u, by + hh + 3 * u, u, u);
      c.fillStyle = '#FFFFFF'; c.fillRect(tx + u, by + hh - u, 3 * u, u); c.fillRect(tx + 2 * u, by + hh, u, 2 * u);
      c.font = F; c.fillStyle = '#1D2B22'; c.textAlign = 'center'; c.textBaseline = 'middle';
      lines.forEach(function (l, i) { c.fillText(l, bx + w / 2, by + pad + lh * i + lh / 2 - 1 * dpr); });
      o.tagBoxes.push([bx, by, bx + w, by + hh]);
    }
    var bubB = [];
    function labels(o) {
      hits = []; bubB = [];
      if (!running || kicked || paused) return;
      var now = performance.now();
      vis.forEach(function (r) {
        var p0 = o.sxy(r.x, r.y - 26), p1 = o.sxy(r.x, r.y);
        if (p1[0] < -40 * o.dpr || p1[0] > o.W + 40 * o.dpr || p1[1] < -10 * o.dpr || p0[1] > o.H + 10 * o.dpr) return;
        var w = who[r.id], tb = tagAt(o, r, w), body = [o.sxy(r.x - 10, r.y - 28 - (r.sit ? 9 : 0)), o.sxy(r.x + 10, r.y + 3)];
        hits.push({ r: r, box: [Math.min(tb[0], body[0][0]), Math.min(tb[1], body[0][1]), Math.max(tb[2], body[1][0]), Math.max(tb[3], body[1][1])] });
        if (r.say && showChat && !hide[r.id] && now < r.say.until) bubbleAt(o, (tb[0] + tb[2]) / 2, tb[1] - 2 * o.dpr, r.say.text);
      });
      if (myBubble && showChat && now < myBubble.until && api.mode() === 'play') { var mp = o.sxy(api.player.x, api.player.y - 29 - (api.player.sitting ? 9 : 0)); bubbleAt(o, mp[0], mp[1], myBubble.text); }
    }
    function tap(cx, cy) {
      if (!hits.length) return false;
      var rc = api.canvas.getBoundingClientRect(), dpr = api.dpr(), x = (cx - rc.left) * dpr, y = (cy - rc.top) * dpr;
      for (var i = 0; i < hits.length; i++) { var b = hits[i].box; if (x >= b[0] - 4 * dpr && x <= b[2] + 4 * dpr && y >= b[1] - 4 * dpr && y <= b[3] + 4 * dpr) { openTag(hits[i].r); return true; } }
      return false;
    }

    /* ---------- tapping a player: mute or report; teachers can also stop their chat ---------- */
    function openTag(r) {
      var w = who[r.id] || { name: '?', lv: 1 }, me = api.me();
      api.openPanel(w.name, L('lv', { n: w.lv }), function (body) {
        var box2 = h('div', { 'class': 'lv-menu' });
        function btn(text, cls, fn) { return h('button', { type: 'button', 'class': 'gbuy' + (cls ? ' ' + cls : ''), text: text, onclick: fn }); }
        function main() {
          box2.innerHTML = '';
          if (api.chessInvite && me && r.id !== me.id) box2.appendChild(btn(L('chessInv'), '', function () { api.chessInvite(r.id); }));
          box2.appendChild(btn(hide[r.id] ? L('unhide') : L('hide'), 'blue', function () {
            if (hide[r.id]) { delete hide[r.id]; api.toast(L('shown', { n: w.name })); } else { hide[r.id] = 1; r.say = null; api.toast(L('hidden', { n: w.name })); }
            saveHide(); drawList(); api.closePanel();
          }));
          box2.appendChild(btn(L('report'), '', confirmReport));
          if (st && st.staff && !w.staff) {
            [[60, 'mute1h'], [1440, 'mute1d'], [0, 'muteAll']].forEach(function (m) {
              box2.appendChild(btn(L(m[1]), '', function () { sb().rpc('farm_chat_mute', { target: r.id, mins: m[0] || null, why: 'tag' }).then(function (x) { api.toast(x.data && x.data.ok ? L('muteOk', { n: w.name }) : L('protectedT')); api.closePanel(); }, noop); }));
            });
            box2.appendChild(btn(L('unmute'), '', function () { sb().rpc('farm_chat_unmute', { target: r.id }).then(function () { api.toast(L('unmuteOk', { n: w.name })); api.closePanel(); }, noop); }));
          }
          box2.appendChild(h('p', { 'class': 'note', text: L('tagNote') }));
        }
        function confirmReport() {
          box2.innerHTML = '';
          box2.appendChild(h('p', { text: L('reportQ', { n: w.name }) }));
          box2.appendChild(btn(L('reportGo'), 'red', function () {
            sb().rpc('farm_chat_report', { pid: me.id, target: r.id, zone: zone && zone !== 'farm' ? zone : 'square' }).then(function (x) {
              api.toast(x.data && x.data.again ? L('reportedAgain') : x.error ? L('fail') : L('reported')); api.closePanel();
            }, function () { api.toast(L('fail')); });
          }));
          box2.appendChild(btn(L('cancel'), 'blue', main));
        }
        main(); body.appendChild(box2);
      });
    }

    /* ---------- teachers: reports, the chat log, muted players, on/off and hours ---------- */
    function when(s) { var d = new Date(s); return d.toLocaleString(api.lang() === 'en' ? 'en-GB' : 'vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
    function openAdmin(tab) {
      tab = tab || 'reports';
      api.openPanel(L('admin'), L('aKeep'), function (body) {
        var tabs = h('div', { 'class': 'lv-tabs', role: 'tablist' }), out = h('div');
        [['reports', 'aReports'], ['log', 'aLog'], ['mutes', 'aMutes'], ['set', 'aSet']].forEach(function (x) {
          tabs.appendChild(h('button', { type: 'button', role: 'tab', 'aria-selected': String(tab === x[0]), 'class': tab === x[0] ? 'on' : '', text: L(x[1]), onclick: function () { openAdmin(x[0]); } }));
        });
        body.appendChild(tabs); body.appendChild(out);
        function none() { out.appendChild(h('p', { 'class': 'pn-note', text: L('aNone') })); }
        if (tab === 'reports') sb().rpc('farm_chat_reports').then(function (r) {
          var rows = r.data || []; if (!rows.length) return none();
          rows.forEach(function (x) {
            var ol = h('ol'); (x.messages || []).forEach(function (m) { ol.appendChild(h('li', { 'class': m.pid === x.target_player ? '' : 'muted' }, [h('b', { text: m.name + ': ' }), m.body])); });
            out.appendChild(h('div', { 'class': 'lv-row' + (x.handled ? ' done' : '') }, [
              h('div', { 'class': 'top' }, [h('b', { text: L('aBy', { a: x.reporter_name || '?', b: x.target_name || '?' }) }), h('time', { text: when(x.created_at) + ' · ' + zoneName(x.zone) })]),
              x.muted_until ? h('div', { text: '⛔ ' + (/^infinity/.test(x.muted_until) ? L('aForever') : L('aUntil', { t: when(x.muted_until) })) }) : null,
              h('div', { 'class': 'pn-note', text: L('aMsgs', { n: (x.messages || []).length }) }), ol,
              h('div', { 'class': 'acts' }, [
                x.handled ? null : h('button', { type: 'button', text: '✓ ' + L('aDone'), onclick: function () { sb().rpc('farm_chat_report_done', { rid: x.id }).then(function () { openAdmin('reports'); }, noop); } }),
                h('button', { type: 'button', text: L('mute1d'), onclick: function () { sb().rpc('farm_chat_mute', { target: x.target_player, mins: 1440, why: 'report' }).then(function () { openAdmin('reports'); }, noop); } }),
                h('button', { type: 'button', text: L('muteAll'), onclick: function () { sb().rpc('farm_chat_mute', { target: x.target_player, mins: null, why: 'report' }).then(function () { openAdmin('reports'); }, noop); } })])]));
          });
        }, none);
        if (tab === 'log') {
          var q = h('input', { type: 'search', placeholder: L('aSearch') }), zs = h('select', {}, [h('option', { value: '', text: L('aAll') })].concat(Object.keys(ZONES).map(function (z) { return h('option', { value: z, text: zoneName(z) }); })));
          var lst = h('div'), more = h('button', { type: 'button', 'class': 'gbuy blue', style: 'width:100%', text: L('aMore'), hidden: true }), oldest = null, qt = 0;
          function load(reset) {
            if (reset) { lst.innerHTML = ''; oldest = null; }
            sb().rpc('farm_chat_log', { z: zs.value || null, before: oldest, q: q.value.trim() || null }).then(function (r) {
              var rows = r.data || []; if (reset && !rows.length) lst.appendChild(h('p', { 'class': 'pn-note', text: L('aNone') }));
              rows.forEach(function (m) {
                oldest = oldest == null ? m.id : Math.min(oldest, m.id);
                var bodyEl = h('span', { 'class': m.deleted ? 'del' : '', text: m.body });
                lst.appendChild(h('div', { 'class': 'lv-row' }, [h('div', { 'class': 'top' }, [h('b', { text: m.full_name || m.name }), h('time', { text: when(m.created_at) + ' · ' + zoneName(m.zone) })]), bodyEl,
                  m.deleted ? h('small', { text: ' (' + L('aDeleted') + ')' }) : h('div', { 'class': 'acts' }, [h('button', { type: 'button', text: L('aDel'), onclick: function (e) { var b = e.currentTarget; b.disabled = true; sb().rpc('farm_chat_delete', { mid: m.id }).then(function () { bodyEl.className = 'del'; b.remove(); }, noop); } }),
                    h('button', { type: 'button', text: L('mute1d'), onclick: function (e) { e.currentTarget.disabled = true; sb().rpc('farm_chat_mute', { target: m.player_id, mins: 1440, why: 'log' }).then(noop, noop); } })])]));
              });
              more.hidden = rows.length < 100;
            }, noop);
          }
          q.addEventListener('input', function () { clearTimeout(qt); qt = setTimeout(function () { load(true); }, 350); });
          zs.addEventListener('change', function () { load(true); }); more.addEventListener('click', function () { load(false); });
          out.appendChild(h('div', { 'class': 'lv-f' }, [q, zs])); out.appendChild(lst); out.appendChild(more); load(true);
        }
        if (tab === 'mutes') sb().rpc('farm_chat_mutes').then(function (r) {
          var rows = r.data || []; if (!rows.length) return none();
          rows.forEach(function (m) {
            out.appendChild(h('div', { 'class': 'lv-row' }, [h('div', { 'class': 'top' }, [h('b', { text: m.name }), h('time', { text: m.forever ? L('aForever') : L('aUntil', { t: when(m.until) }) })]),
              h('div', { 'class': 'pn-note', text: (m.reason || '') + (m.by_name ? ' · ' + m.by_name : '') }),
              h('div', { 'class': 'acts' }, [h('button', { type: 'button', text: L('unmute'), onclick: function () { sb().rpc('farm_chat_unmute', { target: m.player_id }).then(function () { openAdmin('mutes'); }, noop); } })])]));
          });
        }, none);
        if (tab === 'set') sb().rpc('farm_chat_state').then(function (r) {
          var s = r.data || {}; st = s;
          var on = h('input', { type: 'checkbox' }); on.checked = s.on !== false;
          var lim = h('input', { type: 'checkbox' }); lim.checked = s.start != null;
          function tv(m, d) { m = m == null ? d : m; return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
          var a = h('input', { type: 'time', value: tv(s.start, 420) }), b = h('input', { type: 'time', value: tv(s.end, 1260) }), ok = h('p', { 'class': 'pn-note', hidden: true, text: L('aSaved') });
          function mins(v) { var p = String(v || '').split(':'); return p.length === 2 ? (+p[0]) * 60 + (+p[1]) : null; }
          out.appendChild(h('label', { 'class': 'toggle-row' }, [h('span', { text: L('aOn') }), on]));
          out.appendChild(h('label', { 'class': 'toggle-row' }, [h('span', { text: L('aHours') }), lim]));
          out.appendChild(h('div', { 'class': 'lv-hr' }, [h('span', { text: L('aFrom') }), a, h('span', { text: L('aTo') }), b]));
          out.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;margin-top:.6rem', text: L('aSave'), onclick: function () {
            var s0 = lim.checked ? mins(a.value) : null, e0 = lim.checked ? mins(b.value) : null;
            sb().rpc('farm_chat_config', { on_: on.checked, start_min: s0, end_min: e0 }).then(function (x) { if (!x.error) { ok.hidden = false; refreshState(); } }, noop);
          } }));
          out.appendChild(ok);
        }, none);
      });
    }

    /* ---------- settings ---------- */
    function settings(body, toggleRow) {
      body.appendChild(toggleRow(L('setOthers'), showOthers, function (v) { showOthers = v; api.setPref('others', v); }));
      body.appendChild(toggleRow(L('setChat'), showChat, function (v) {
        showChat = v; api.setPref('chat', v);
        if (zone && zone !== 'farm') { if (chatAllowed()) joinChat(); else leaveChat(); }
        render();
      }));
      if (st && st.staff) body.appendChild(h('button', { type: 'button', 'class': 'gbuy blue', style: 'width:100%;margin:.8rem 0 0', text: L('admin'), onclick: function () { openAdmin('reports'); } }));
    }

    /* ---------- start and stop ---------- */
    function start() {
      if (running) stop();
      if (kicked || !sb() || !api.me()) return;
      running = true; joinT = Date.now(); seq = 0; loadHide(); st = null; boxOpen = false;
      sb().auth.getSession().then(function (s) {
        var tok = s && s.data && s.data.session && s.data.session.access_token;
        if (tok && sb().realtime && sb().realtime.setAuth) return sb().realtime.setAuth(tok);
      }).catch(noop).then(function () { if (!running) return; joinOnline(); refreshState(); });
      clearInterval(stTimer); stTimer = setInterval(function () { if (running && !paused) refreshState(); }, 120000);
      setPill(); render();
    }
    function stop() {
      running = false; leaveZone(); var o = onlineCh; onlineCh = null; drop(o); clearInterval(stTimer); onlineN = 0; setPill(); render();
    }
    window.addEventListener('pagehide', function () { if (running) { leaveZone(); drop(onlineCh); onlineCh = null; } });
    window.addEventListener('pageshow', function (e) { if (e.persisted && running && !kicked) { paused = false; zone = null; joinOnline(); } });
    setInterval(function () { if (running) render(); }, 1000);
    setInterval(function () { if (running && !paused && !kicked && zone && zone !== 'farm' && chatAllowed()) pull(zone, false); }, 15000);   // backup in case a live message was missed   // the joystick can move (turning the phone); chat hours and mutes run out by themselves

    function posNow() { if (running && !kicked && !paused && posCh && posOk && api.me()) sendPos(false); }   // sat down or stood up: tell the others now
    return { start: start, stop: stop, tick: tick, ents: ents, posNow: posNow, labels: labels, tap: tap, settings: settings, pill: pill, box: box, lang: function () { setPill(); render(); }, zone: function () { return zone; }, _R: function () { return R; }, _who: who };
  };
})();

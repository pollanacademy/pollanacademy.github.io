/* Pollan Word Farm: the Chess Corner. Two tables in the park: sit with a 1, 5 or 10 minute clock, play live, watch, invite.
   Loaded before garden.js; garden.js calls window.PollanChess(api) once, start() when a farm opens and stop() when it closes.
   The server (the chess_* functions) keeps every game and checks seats, turns and clocks. This file draws the board,
   checks moves with PollanChessRules and re-reads the game whenever the table's private topic says it changed.
   Names, FENs and moves come from the server and other players: they only ever go into textContent. */
(function () {
  'use strict';
  window.PollanChess = function (api) {
    var CR = window.PollanChessRules; if (!CR) return null;
    var doc = document, h = api.h, FILES = 'abcdefgh';
    var S = {
      vi: {
        title: 'Góc Cờ Vua', tbl: 'Bàn {n}', loading: 'Đang tải…',
        note: 'Chọn đồng hồ để ngồi vào bàn trống. Bạn thứ hai ngồi xuống là bắt đầu! Thắng 15 xu, hoà 10 xu, thua 5 xu (3 ván đầu mỗi ngày).',
        free: 'Bàn trống. Chọn đồng hồ cho mỗi bạn:', min: '{n} phút', wait: '{name} đang chờ · {n} phút', play: 'Vào chơi', watch: 'Xem', back: 'Về ván của em',
        leftLost: 'Em đã rời ván cờ nên bị tính thua.', seatFree: 'Ghế trống', leave: 'Rời bàn', holdT: 'Chờ bạn thứ hai', holdMe: 'Cờ vua cần 2 bạn. Có bạn ngồi vào ghế kia là ván cờ bắt đầu, và em đi trước!', holdOther: 'Bấm “Vào chơi” để ngồi vào ghế còn lại và bắt đầu!', holdInv: 'Mời bạn', tables: 'Xem các bàn', you: 'em',
        yourTurn: 'Đến lượt em!', theirTurn: 'Chờ {name} đi…', wTurn: 'Lượt Trắng đi', bTurn: 'Lượt Đen đi', check: 'Chiếu!', outTime: 'Hết giờ!',
        resign: 'Đầu hàng', resignQ: 'Em chắc muốn đầu hàng không?', cancel: 'Thôi',
        draw: 'Mời hoà', drawSent: 'Đã mời hoà, chờ bạn ấy trả lời…', drawAsk: '{name} mời hoà.', drawYes: 'Đồng ý hoà', drawNo: 'Không',
        claim: 'Nhận thắng', claimNote: 'Bạn ấy chưa đi hơn 3 phút. Nếu bạn ấy đã rời bàn, em được nhận thắng.',
        wWin: 'Trắng thắng', bWin: 'Đen thắng', drawn: 'Hoà', coins: '+{n} xu', noCoins: 'Ván này không có xu thưởng.',
        r_mate: 'Chiếu hết', r_stalemate: 'Hết nước đi', r_insufficient: 'Không đủ quân để chiếu hết', r_repetition: 'Lặp lại 3 lần', r_fifty: 'Luật 50 nước',
        r_resign: 'Đầu hàng', r_agreed: 'Hai bạn đồng ý hoà', r_time: 'Hết giờ', r_left: 'Bạn ấy đã rời bàn',
        promo: 'Phong cấp thành:', invited: 'Đã mời!', inviteIn: '{name} mời em chơi cờ ở {t}! Bấm vào đây.',
        joined: 'Có bạn vào bàn cờ rồi! Bấm để chơi.', joinT: '{name} vừa ngồi ở bàn này. Bấm “Vào chơi”!', askT: '{name} đang chờ ở Bàn {n}. Em muốn chơi với {name} không?', askYes: 'Chơi với {name}', askNo: 'Ngồi Bàn {n}', myTurnT: 'Đến lượt em đi cờ! Bấm để xem.', endT: 'Ván cờ xong rồi: {r}. Bấm để xem.',
        e_busy: 'Em đang chơi ở bàn khác rồi.', e_taken: 'Bàn này đang có người chơi.', e_muted: 'Em đang bị tạm khoá nên chưa chơi cờ được.',
        e_early: 'Chưa nhận thắng được, bạn ấy vẫn còn ở đây.', e_slow: 'Chờ 10 giây rồi mời tiếp nhé.', e_fail: 'Chưa được, thử lại nhé.',
        white: 'Trắng', black: 'Đen', p: 'Tốt', n: 'Mã', b: 'Tượng', r: 'Xe', q: 'Hậu', k: 'Vua',
        prof: 'Hồ sơ cờ', profT: 'Hồ sơ cờ vua', elo: 'Elo {n}', peak: 'Elo cao nhất: {n}', wdl: 'Thắng {w} · Hoà {d} · Thua {l}', last: '10 ván gần nhất', noGames: 'Chưa có ván nào được tính Elo.', rank: 'Hạng: {r}',
        u_same: 'Cùng tài khoản/thiết bị: không tính Elo', u_short: 'Ván quá ngắn (dưới 4 nước mỗi bên): không tính Elo', u_daily: 'Đã đủ 3 ván tính Elo với bạn này hôm nay', rWin: 'Thắng', rDraw: 'Hoà', rLoss: 'Thua'
      },
      en: {
        title: 'Chess Corner', tbl: 'Table {n}', loading: 'Loading…',
        note: 'Pick a clock to sit at a free table. The game starts when a second player sits down! Win 15 coins, draw 10, lose 5 (first 3 games each day).',
        free: 'Free table. Pick a clock for each player:', min: '{n} min', wait: '{name} is waiting · {n} min', play: 'Play', watch: 'Watch', back: 'Back to my game',
        leftLost: 'You left the game, so it counts as a loss.', seatFree: 'Empty seat', leave: 'Leave', holdT: 'Waiting for player 2', holdMe: 'Chess needs 2 players. The game starts when someone sits in the other seat, and you move first!', holdOther: 'Tap “Play” to take the other seat and start!', holdInv: 'Invite a friend', tables: 'See the tables', you: 'you',
        yourTurn: 'Your turn!', theirTurn: 'Waiting for {name}…', wTurn: 'White to move', bTurn: 'Black to move', check: 'Check!', outTime: 'Out of time!',
        resign: 'Resign', resignQ: 'Do you really want to resign?', cancel: 'Cancel',
        draw: 'Offer draw', drawSent: 'Draw offered, waiting for an answer…', drawAsk: '{name} offers a draw.', drawYes: 'Accept draw', drawNo: 'Decline',
        claim: 'Claim win', claimNote: 'They have not moved for over 3 minutes. If they left the table, you can claim the win.',
        wWin: 'White wins', bWin: 'Black wins', drawn: 'Draw', coins: '+{n} coins', noCoins: 'No coins for this game.',
        r_mate: 'Checkmate', r_stalemate: 'Stalemate', r_insufficient: 'Not enough pieces to checkmate', r_repetition: 'Same position 3 times', r_fifty: '50-move rule',
        r_resign: 'Resigned', r_agreed: 'Draw agreed', r_time: 'Out of time', r_left: 'Player left',
        promo: 'Promote to:', invited: 'Invite sent!', inviteIn: '{name} invites you to play chess at {t}! Tap here.',
        joined: 'Someone sat at your chess table! Tap to play.', joinT: '{name} just sat at this table. Tap “Play”!', askT: '{name} is waiting at Table {n}. Do you want to play with {name}?', askYes: 'Play with {name}', askNo: 'Sit at Table {n}', myTurnT: 'Your turn in chess! Tap to see.', endT: 'Chess game over: {r}. Tap to see.',
        e_busy: 'You are already playing at another table.', e_taken: 'Someone is already playing at this table.', e_muted: 'You are paused for now, so you cannot play chess yet.',
        e_early: 'You cannot claim yet, they are still here.', e_slow: 'Wait 10 seconds before inviting again.', e_fail: 'That did not work, please try again.',
        white: 'White', black: 'Black', p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King',
        prof: 'Chess profile', profT: 'Chess profile', elo: 'Elo {n}', peak: 'Highest Elo: {n}', wdl: 'Won {w} · Drew {d} · Lost {l}', last: 'Last 10 games', noGames: 'No rated games yet.', rank: 'Rank: {r}',
        u_same: 'Same account/device: no Elo change', u_short: 'Game too short (under 4 moves each): no Elo change', u_daily: 'Already 3 rated games with this player today', rWin: 'Win', rDraw: 'Draw', rLoss: 'Loss'
      }
    };
    function L(k, v) { var s = (S[api.lang()] || S.vi)[k]; if (s == null) s = S.vi[k] || k; if (v) Object.keys(v).forEach(function (n) { s = s.split('{' + n + '}').join(v[n]); }); return s; }
    function noop() {}
    function sb() { return api.sb(); }
    function me() { return api.me(); }
    function txt(tag, cls, s) { var e = doc.createElement(tag); if (cls) e.className = cls; e.textContent = s == null ? '' : String(s); return e; }
    function btn(text, cls, fn, off) { return h('button', { type: 'button', 'class': 'gbuy' + (cls ? ' ' + cls : ''), text: text, disabled: off ? true : null, onclick: fn }); }
    function errText(e) { if (e === 'login') return api.t ? api.t('gateBtn') : L('e_fail'); return L({ busy: 1, taken: 1, muted: 1, early: 1, slow: 1 }[e] ? 'e_' + e : 'e_fail'); }

    /* ---------- the look: original pixel pieces (x = body, d = a dark line), outlined and shaded in code ---------- */
    var SHAPES = {
      // pawn: short, with a round head
      p: ['..............', '..............', '..............', '..............', '.....xxxx.....', '....xxxxxx....', '....xxxxxx....', '.....xxxx.....', '......xx......', '.....xxxx.....', '....xxxxxx....', '...xxxxxxxx...', '...xxxxxxxx...', '..............'],
      // rook: a castle - square battlements, straight walls, a door
      r: ['..............', '..............', '..xx..xx..xx..', '..xx..xx..xx..', '..xxxxxxxxxx..', '..xddddddddx..', '...xxxxxxxx...', '...xxxxxxxx...', '...xxxxxxxx...', '...xxxddxxx...', '...xxxddxxx...', '..xxxxxxxxxx..', '..xxxxxxxxxx..', '..............'],
      // knight: a horse head looking left - ears, eye, nose, open jaw
      n: ['..............', '......x.x.....', '.....xxxxx....', '....xxxxxxx...', '...xxdxxxxxx..', '..xxxxxxxxxx..', '.xdxxxxxxxxx..', '.xxxxxxxxxxx..', '.xx...xxxxxx..', '.....xxxxxxx..', '....xxxxxxxx..', '..xxxxxxxxxx..', '..xxxxxxxxxx..', '..............'],
      // bishop: a ball on a rounded, pointed hat with a slit
      b: ['..............', '......xx......', '..............', '.....xxxx.....', '....xxxxdx....', '....xxxdxx....', '....xxdxxx....', '....xxxxxx....', '.....xxxx.....', '....xxxxxx....', '.....xxxx.....', '...xxxxxxxx...', '..xxxxxxxxxx..', '..............'],
      // queen: a crown of many points, a narrow waist and a wide skirt
      q: ['..............', '..............', '.x..x.xx.x..x.', '.xx.xxxxxx.xx.', '.xxxxxxxxxxxx.', '..xxxxxxxxxx..', '...xddddddx...', '....xxxxxx....', '.....xxxx.....', '....xxxxxx....', '...xxxxxxxx...', '..xxxxxxxxxx..', '.xxxxxxxxxxxx.', '..............'],
      // king: the tallest, with a big cross on top
      k: ['..............', '......xx......', '....xxxxxx....', '......xx......', '......xx......', '...xxxxxxxx...', '..xxxxxxxxxx..', '..xxxxxxxxxx..', '...xddddddx...', '....xxxxxx....', '...xxxxxxxx...', '..xxxxxxxxxx..', '..xxxxxxxxxx..', '..............']
    };
    var PAL = { w: ['#3B2A1A', '#FFF4DC', '#FFFFFF', '#D8B985'], b: ['#0F0C16', '#4B4468', '#7F77A8', '#2E2945'] };   // line, body, light, shade
    var ART = {};
    function art(p) {   // p: one of pnbrqk (black) or PNBRQK (white)
      if (ART[p]) return ART[p];
      var g = SHAPES[p.toLowerCase()], pal = PAL[p === p.toUpperCase() ? 'w' : 'b'], n = g.length, x, y, k, cells = [];
      if (!g) return '';
      function on(x, y) { return y >= 0 && y < n && x >= 0 && x < n && g[y][x] !== '.'; }
      for (y = 0; y < n; y++) {
        cells.push([]);
        for (x = 0; x < n; x++) {
          var c = g[y][x], col = null;
          if (c === 'd') col = 0;
          else if (c === 'x') col = !on(x - 1, y) ? 2 : (!on(x + 1, y) || !on(x, y + 1)) ? 3 : 1;
          else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) col = 0;
          cells[y].push(col);
        }
      }
      var s = '<svg viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges" aria-hidden="true">';
      for (y = 0; y < n; y++) for (x = 0; x < n; x = k) {
        for (k = x; k < n && cells[y][k] === cells[y][x]; k++);
        if (cells[y][x] != null) s += '<rect x="' + x + '" y="' + y + '" width="' + (k - x) + '" height="1" fill="' + pal[cells[y][x]] + '"/>';
      }
      return (ART[p] = s + '</svg>');
    }
    var css = doc.createElement('style');
    css.textContent = [
      'dialog.panel:has(.ch-wrap){width:min(520px,calc(100% - .5rem));max-width:calc(100% - .5rem)}dialog.panel:has(.ch-wrap) .pn-body{padding:.5rem}',
      '.ch-wrap{display:flex;flex-direction:column;gap:.45rem}',
      '.ch-pl{display:flex;align-items:center;gap:.5rem;min-height:38px;padding:.2rem .45rem;border:2px solid #E6D3B3;border-radius:10px;background:#fff;color:#3B2A1A;font-weight:800;width:min(100%,400px);margin:0 auto;box-sizing:border-box}',
      '.ch-pl .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.ch-pl .sw{flex:none;width:14px;height:14px;border:2px solid #3B2A1A;border-radius:3px;background:#FFF4DC}.ch-pl .sw.b{background:#4B4468}',
      '.ch-clk{flex:none;min-width:4.3em;padding:.1rem .4rem;border-radius:7px;background:#F1E6D2;color:#5C3A20;text-align:center;font:800 1.05rem/1.4 ui-monospace,Menlo,Consolas,monospace}',
      '.ch-clk.on{background:#3FA34D;color:#fff}.ch-clk.low{background:#E0412F;color:#fff}',
      '.ch-bw{position:relative;width:min(100%,400px);margin:0 auto}',
      '.ch-board{display:grid;grid-template-columns:repeat(8,1fr);border:4px solid #5E3418;border-radius:6px;box-shadow:0 3px 0 rgba(60,35,15,.4);overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none}',
      '.ch-sq{position:relative;display:block;width:100%;aspect-ratio:1;margin:0;padding:0;border:0;border-radius:0;background:#F0DDB4;cursor:default;-webkit-tap-highlight-color:transparent}',
      '.ch-sq.d{background:#B5834F}.ch-sq.tap{cursor:pointer}',
      '.ch-sq svg{position:absolute;z-index:1;left:4%;top:4%;width:92%;height:92%;pointer-events:none}',
      '.ch-sq.last::after{content:"";position:absolute;inset:0;background:rgba(255,206,64,.45)}',
      '.ch-sq.chk::before{content:"";position:absolute;inset:0;background:radial-gradient(circle,#FF5A3C 0,rgba(224,65,47,.6) 45%,rgba(224,65,47,0) 72%)}',
      '.ch-sq.sel{box-shadow:inset 0 0 0 3px #1A7D3D}.ch-sq.sel::after{content:"";position:absolute;inset:0;background:rgba(120,200,90,.35)}',
      '.ch-sq .dot{position:absolute;z-index:2;left:38%;top:38%;width:24%;height:24%;background:rgba(22,80,36,.6);pointer-events:none}',
      '.ch-sq .ring{position:absolute;z-index:2;inset:5%;border:3px solid rgba(22,80,36,.65);pointer-events:none}',
      '.ch-sq .co{position:absolute;z-index:2;font:800 9px/1 system-ui,sans-serif;color:rgba(60,35,15,.75);pointer-events:none}.ch-sq.d .co{color:rgba(255,244,220,.9)}',
      '.ch-sq .co.r{left:2px;top:2px}.ch-sq .co.f{right:2px;bottom:2px}',
      '.ch-promo{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5rem;background:rgba(40,25,10,.6);color:#fff;font-weight:800}',
      '.ch-hold{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5rem;padding:1rem;background:rgba(40,25,10,.72);color:#fff;text-align:center;border-radius:6px}.ch-hold b{font-size:1.25rem;font-weight:900}.ch-hold span{font-size:1rem;font-weight:700;max-width:18rem}',
      '.ch-promo .row{display:flex;gap:.4rem}.ch-promo .pc{width:62px;height:62px;padding:5px;border:3px solid #8B5A3C;border-radius:10px;background:#FFF8EC;cursor:pointer}.ch-promo .pc svg{width:100%;height:100%}',
      '.ch-st{margin:0;text-align:center;font-weight:800;color:#3B2A1A;min-height:1.4em}.ch-st.go{color:#1A7D3D}',
      '.ch-elo{display:flex;align-items:center;justify-content:center;gap:.4rem;margin:0 auto;padding:.35rem .7rem;border:3px solid #3B2A1A;border-radius:10px;background:#FFF4DC;color:#3B2A1A;font-weight:900;font-size:1.1rem}.ch-elo.up{background:#DDF5D0;color:#1A6B2A}.ch-elo.dn{background:#FBE0DA;color:#9A2A1A}.ch-elo.off{font-size:.9rem;font-weight:800;text-align:center;background:#EEE6D6}.ch-ic{display:inline-block;width:28px;height:28px}.ch-ic svg{width:100%;height:100%;display:block}.ch-pf{display:flex;flex-direction:column;gap:.4rem}.ch-pf table{width:100%;border-collapse:collapse;font-size:.85rem}.ch-pf td{padding:.2rem .3rem;border-bottom:1px solid #E6D3B3}.ch-pf .w{color:#1A6B2A;font-weight:800}.ch-pf .l{color:#9A2A1A;font-weight:800}',
      '.ch-res{margin:0;text-align:center;font-weight:900;font-size:1.15rem;color:#5C3A20}.ch-coin{margin:0;text-align:center;font-weight:900;color:#B07A00}',
      '.ch-acts{display:flex;flex-wrap:wrap;gap:.4rem;justify-content:center}.ch-acts .gbuy{flex:1 1 8rem}.ch-acts p{flex-basis:100%;margin:0;text-align:center;font-weight:700;color:#5C3A20}',
      '.gbuy.red{background:#B3261E;box-shadow:0 3px 0 #7A1A14}',
      '.ch-tb{border:2px solid #E6D3B3;border-radius:12px;background:#fff;padding:.6rem}.ch-tb.focus{border-color:#E2781B;box-shadow:0 0 0 3px rgba(226,120,27,.25)}',
      '.ch-tb h4{margin:0 0 .35rem;font-size:1rem;color:#5C3A20}.ch-tb p{margin:0 0 .45rem}.ch-tb .res{font-weight:800;color:#5C3A20}',
      '.ch-tb .row{display:flex;flex-wrap:wrap;gap:.4rem}.ch-tb .row .gbuy{flex:1}',
      '.ch-note{position:absolute;z-index:40;left:50%;top:calc(7.4rem + env(safe-area-inset-top));transform:translateX(-50%);display:flex;align-items:center;gap:.5rem;width:max-content;max-width:min(26rem,calc(100% - 1.5rem));padding:.5rem .8rem;border:3px solid #8B5A3C;border-radius:14px;background:#FFF8EC;color:#3B2A1A;font:800 .95rem/1.3 "Be Vietnam Pro",system-ui,sans-serif;text-align:left;box-shadow:0 4px 0 rgba(60,35,15,.4);cursor:pointer}',
      '.ch-note .ic{flex:none;width:30px;height:30px}.ch-note .ic svg{width:100%;height:100%}'
    ].join('\n');
    doc.head.appendChild(css);

    /* ---------- state ---------- */
    var running = false, offset = 0, view = null, root = null, focus = 0, tables = null, cur = null, mine = null;
    var sel = null, promo = null, asking = null, busy = false, sitting = false, chAsk = null, clk = {}, flagsWas = '';
    var resumeWant = false, chans = {}, pCh = null, tick = 0, lastPing = 0, lastSync = 0, gseq = {}, needForce = {}, claimKey = '', sweepKey = '';
    var CFG = { config: { private: true, broadcast: { self: false, ack: false } } }, RANK = { wait: 0, play: 1, done: 2 }, seatKey = '';
    // tell garden.js where your penguin sits: { tbl, side } while your game waits or plays, else null.
    // force = put them back on the stool even if nothing changed (they walked off, then opened the board or moved)
    function seatSync(force) {
      var g = mine, s = g && (g.status === 'wait' || g.status === 'play') ? seat(g) : null, k = s ? g.tbl + s : '';
      if (k === seatKey && !(force && s)) return;
      seatKey = k; if (api.onSeat) api.onSeat(s ? { tbl: +g.tbl, side: s } : null);
    }

    /* ---------- game helpers ---------- */
    function seat(g) { var m = me(); if (!g || !m) return null; if (g.white && g.white.id === m.id) return 'w'; if (g.black && g.black.id === m.id) return 'b'; return null; }
    function nm(p) { return p && p.name ? String(p.name) : '?'; }
    function nmE(p) { return nm(p) + (p && p.elo != null ? ' · Elo ' + p.elo : ''); }
    function devId() { var k = 'pollan-dev-id', v = null; try { v = localStorage.getItem(k); } catch (e) {} if (!v) { v = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12); try { localStorage.setItem(k, v); } catch (e) {} } return v; }
    function rankKey(e) { return e >= 1000 ? 'k' : e >= 800 ? 'q' : e >= 600 ? 'r' : e >= 400 ? 'b' : e >= 200 ? 'n' : 'p'; }
    var myElo = null, IMG = {};
    function pieceImg(k) { if (!IMG[k]) { var i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art(k.toUpperCase()).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); IMG[k] = i; } return IMG[k]; }
    function icon(k) { return h('span', { 'class': 'ch-ic', 'aria-hidden': 'true', html: art(k.toUpperCase()) }); }
    function toMove(g) { return g.ply % 2 === 0 ? 'w' : 'b'; }
    function snow() { return Date.now() + offset; }
    function leftMs(g, side) {   // from the server's turn_started: a reload never refills the clock
      var ms = side === 'w' ? g.white_ms : g.black_ms;
      if (g.status === 'play' && toMove(g) === side && g.turn_started) ms -= Math.max(0, snow() - g.turn_started);
      if (g.status === 'done' && g.reason === 'time' && g.result === (side === 'w' ? '0-1' : '1-0')) ms = 0;   // a claimed time win keeps the old ms on the server
      return ms;
    }
    function mmss(ms) { var s = Math.ceil(Math.max(0, ms) / 1000); return ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); }
    function resultText(g) { return g.result === '1-0' ? L('wWin') : g.result === '0-1' ? L('bWin') : L('drawn'); }
    function reasonText(g) { return g.reason ? L('r_' + g.reason) : ''; }
    function history(g) {   // every position since the start, for the repetition rule
      var pos = CR.parse(CR.START), out = [CR.START], list = g.moves ? String(g.moves).split(' ') : [], i;
      for (i = 0; i < list.length; i++) { pos = pos && CR.play(pos, list[i]); if (!pos) return [g.fen]; out.push(CR.fen(pos)); }
      return out;
    }
    function viewing(g) { return view === 'board' && cur && g && cur.id === g.id && panelOpen(); }
    function panelOpen() { return !!(root && root.isConnected && root.closest('dialog[open]')); }
    function copy(g) { var o = {}; Object.keys(g).forEach(function (k) { o[k] = g[k]; }); return o; }

    /* ---------- talking to the server ---------- */
    function call(fn, args) {
      return sb().rpc(fn, args || {}).then(function (r) {
        var d = r && r.data;
        if (!r || r.error || !d || typeof d !== 'object') return { ok: false, err: 'net' };
        if (typeof d.now === 'number') offset = d.now - Date.now();
        return d;
      }, function () { return { ok: false, err: 'net' }; });
    }
    function fetchGame(gid, force) {
      var q = gseq[gid] = (gseq[gid] || 0) + 1; lastSync = Date.now();
      if (force) needForce[gid] = 1;
      return call('chess_get', { gid: gid }).then(function (d) {
        if (gseq[gid] !== q || !running) return;
        if (d.ok) { take(d.game, !!needForce[gid]); delete needForce[gid]; redraw(); }
        else if (d.err === 'gone') gone(gid);
      });
    }
    function loadTables() {
      lastSync = Date.now();
      return call('chess_tables').then(function (d) {
        if (!running) return d;
        if (d.ok) { tables = d.tables || []; tables.forEach(function (x) { if (x.game && seat(x.game)) take(x.game); }); }
        else if (view === 'list' && d.err !== 'net') api.toast(errText(d.err));
        if (view === 'list') renderList();
        return d;
      });
    }
    // a game from the server: older copies are skipped, so a late reply never moves the board backwards
    function take(g, force) {
      if (!g || !g.id) return false;
      var old = cur && cur.id === g.id ? cur : mine && mine.id === g.id ? mine : null, my = seat(g);
      if (old && !force && (g.ply < old.ply || (g.ply === old.ply && RANK[g.status] < RANK[old.status]))) return false;
      var seen = viewing(g);
      if (my && g.status === 'done' && g[my === 'w' ? 'white_elo' : 'black_elo'] != null) myElo = g[my === 'w' ? 'white_elo' : 'black_elo'];
      else if (my && g[my === 'w' ? 'white' : 'black'] && g[my === 'w' ? 'white' : 'black'].elo != null && g.status !== 'done') myElo = g[my === 'w' ? 'white' : 'black'].elo;
      if (old && seen && g.ply > old.ply && !busy) { if (((g.ply - 1) % 2 === 0 ? 'w' : 'b') !== my) api.sfx('talk'); sel = null; promo = null; }
      if (cur && cur.id === g.id) cur = g;
      if (my) {
        mine = g.status === 'done' ? (mine && mine.id !== g.id ? mine : null) : g;
        if (g.status === 'done') finish(g, old, seen);
        else if (old && !seen) {   // the panel is closed: tell the player
          if (old.status === 'wait' && g.status === 'play') { api.sfx('talk'); notice(L('joined'), open); }
          else if (g.status === 'play' && g.ply > old.ply && toMove(g) === my) { api.sfx('talk'); notice(L('myTurnT'), open); }
        }
      } else if (old && seen && g.status === 'done' && old.status !== 'done') api.sfx('right');
      syncChans(); seatSync();
      return true;
    }
    function finish(g, old, seen) {
      var side = seat(g), n = (side === 'w' ? g.pay_white : g.pay_black) | 0, key = 'pollan-chess-paid-' + g.id, paid = true;
      if (n > 0) { try { paid = !!localStorage.getItem(key); if (!paid) localStorage.setItem(key, '1'); } catch (e) {} if (!paid) api.addCoins(n); }   // once per game id, even across reloads and tabs
      if (!old || old.status === 'done') return;
      var won = (g.result === '1-0' && side === 'w') || (g.result === '0-1' && side === 'b');
      api.sfx(g.result === '1/2' ? 'right' : won ? 'unlock' : 'wrong');
      if (!seen) notice(L('endT', { r: resultText(g) }), function () { if (api.mode() === 'play') showBoard(g); });
    }
    function gone(gid) {
      if (mine && mine.id === gid) mine = null;
      if (cur && cur.id === gid) { var t = cur.tbl; cur = null; if (view === 'board' && panelOpen()) showList(t); }
      syncChans(); seatSync();
    }

    /* ---------- live topics: a table while you look at it or sit at it, and your own invites ---------- */
    function syncChans() {
      var want = {};
      if (running) {
        if (view === 'list') { want[1] = 1; want[2] = 1; }
        if (view === 'board' && cur) want[cur.tbl] = 1;
        if (mine) want[mine.tbl] = 1;   // seated: hear the other player even with the panel closed
      }
      [1, 2].forEach(function (t) {
        if (want[t] && !chans[t]) {
          var ch = chans[t] = sb().channel('farm:chess:t' + t, CFG);
          ch.on('broadcast', { event: 'c' }, function (m) { if (chans[t] === ch) changed(t, m && m.payload); });
          ch.subscribe(function (s) { if (chans[t] === ch && s === 'SUBSCRIBED') changed(t, null); });   // catch up on anything missed while joining
        } else if (!want[t] && chans[t]) { var o = chans[t]; delete chans[t]; try { sb().removeChannel(o); } catch (e) {} }
      });
    }
    function changed(t, p) {
      if (!running) return;
      var g = p && +p.g;
      if (view === 'list') { clearTimeout(changed.t); changed.t = setTimeout(loadTables, 250); }
      if (view === 'board' && cur && cur.tbl === t) {
        if (g && g !== cur.id && cur.status === 'done' && !seat(cur)) follow(g, t);   // watching: go on to the next game at this table
        else fetchGame(cur.id);
      }
      if (mine && mine.tbl === t && !(view === 'board' && cur && cur.id === mine.id)) fetchGame(mine.id);
    }
    function follow(gid, t) {
      call('chess_get', { gid: gid }).then(function (d) {
        if (d.ok && d.game && view === 'board' && cur && cur.tbl === t && cur.status === 'done' && !seat(cur)) { cur = d.game; sel = null; syncChans(); redraw(); }
      });
    }
    function onInvite(p) {
      var m = me(), t = p && +p.tbl;
      if (!running || !m || !p || p.from === m.id || (t !== 1 && t !== 2)) return;
      try { if ((JSON.parse(localStorage.getItem('pollan-chat-hide-' + m.id) || '[]') || []).indexOf(p.from) >= 0) return; } catch (e) {}
      api.sfx('talk');
      notice(L('inviteIn', { name: String(p.name || '?').slice(0, 40), t: L('tbl', { n: t }) }), function () { openTable(t); });
    }

    /* ---------- a small note you can tap (invites, your turn) ---------- */
    var noteEl = null, noteT = 0;
    function notice(text, fn) {
      if (!running) return;
      if (!noteEl) {
        noteEl = h('button', { type: 'button', 'class': 'ch-note', hidden: true });
        noteEl.addEventListener('click', function () { var f = noteEl._fn; hideNotice(); if (f) f(); });
        api.game.appendChild(noteEl);
      }
      noteEl.textContent = '';
      noteEl.appendChild(h('span', { 'class': 'ic', html: art('N') }));
      noteEl.appendChild(txt('span', '', text));
      noteEl._fn = fn; noteEl.hidden = false;
      clearTimeout(noteT); noteT = setTimeout(hideNotice, 20000);
    }
    function hideNotice() { clearTimeout(noteT); if (noteEl) { noteEl.hidden = true; noteEl._fn = null; } }

    /* ---------- the panel: the two tables ---------- */
    function hook() {
      var d = root && root.closest('dialog');
      if (d && !d._chessHook) { d._chessHook = 1; d.addEventListener('close', function () { setTimeout(checkView, 0); }); }
    }
    function checkView() {
      if (view && !panelOpen()) { view = null; root = null; chAsk = null; cur = null; sel = null; promo = null; asking = null; syncChans(); }
    }
    function showList(t) {
      view = 'list'; focus = t || 0; chAsk = null; sel = null; promo = null; asking = null; cur = null;
      api.openPanel(L('title'), focus ? L('tbl', { n: focus }) : '', function (body) { root = h('div', { 'class': 'ch-wrap' }); body.appendChild(root); });
      hook(); renderList(); syncChans(); loadTables();
    }
    function renderList() {
      if (view !== 'list' || !root) return;
      var out = doc.createDocumentFragment();
      if (!tables) out.appendChild(txt('p', 'pn-note', L('loading')));
      else {
        out.appendChild(txt('p', 'pn-note', L('note')));
        out.appendChild(btn(L('prof'), 'blue', function () { profile(me() && me().id); }));
        if (chAsk && !(waiter(chAsk.w) && !busyAt(chAsk.t))) chAsk = null;   // the friend left, or the table filled up: no question any more
        tables.slice().sort(function (a, b) { return (waiter(+b.tbl) ? 1 : 0) - (waiter(+a.tbl) ? 1 : 0); }).forEach(function (x) { if (!focus || +x.tbl === focus) out.appendChild(tableCard(x)); });   // a table where a friend waits comes first
        if (focus) out.appendChild(btn(L('tables'), 'blue', function () { showList(0); }));
      }
      root.textContent = ''; root.appendChild(out);
    }
    function tableCard(x) {
      var g = x.game, t = +x.tbl, my = g && seat(g), kids = [h('h4', { text: L('tbl', { n: t }) })];
      if (g && g.status === 'wait') {
        kids.push(txt('p', '', L('wait', { name: nmE(g.white), n: Math.round(g.clock_ms / 60000) })));
        kids.push(h('div', { 'class': 'row' }, [my ? btn(L('back'), '', function () { showBoard(g); }) : btn(L('play'), '', function () { sit(t, Math.round(g.clock_ms / 60000)); }, !!mine)]));
      } else if (g && g.status === 'play') {
        kids.push(txt('p', 'res', nmE(g.white) + ' – ' + nmE(g.black)));
        kids.push(h('div', { 'class': 'row' }, [btn(my ? L('back') : L('watch'), my ? '' : 'blue', function () { showBoard(g); })]));
      } else {
        if (g) kids.push(txt('p', 'res', resultText(g) + ' · ' + reasonText(g) + ' (' + nm(g.white) + ' – ' + nm(g.black) + ')'));
        if (!(chAsk && chAsk.t === t)) kids.push(txt('p', 'pn-note', L('free')));
        if (chAsk && chAsk.t === t) {   // a friend waits at the other table: ask before sitting alone
          var wg = waiter(chAsk.w), wn = nm(wg.white), c2 = chAsk;
          kids.push(txt('p', '', L('askT', { name: wn, n: c2.w })));
          kids.push(h('div', { 'class': 'row' }, [btn(L('askYes', { name: wn }), '', function () { chAsk = null; sit(c2.w, Math.round(wg.clock_ms / 60000)); }, !!mine), btn(L('askNo', { n: t }), 'blue', function () { chAsk = null; sit(t, c2.mins); }, !!mine)]));
        } else kids.push(h('div', { 'class': 'row' }, [1, 5, 10].map(function (n) { return btn(L('min', { n: n }), '', function () { pickClock(t, n); }, !!mine); })));
      }
      return h('div', { 'class': 'ch-tb' + (focus === t ? ' focus' : '') }, kids);
    }
    function tblGame(t) { var x = (tables || []).filter(function (q) { return +q.tbl === t; })[0]; return x && x.game || null; }
    function waiter(t) { var g = tblGame(t); return g && g.status === 'wait' && !seat(g) ? g : null; }   // someone else waits at table t
    function busyAt(t) { var g = tblGame(t); return !!g && g.status !== 'done'; }
    function pickClock(t, mins) {   // press a clock on a free table: first look again, so you do not sit alone while a friend waits
      if (!me() || sitting || mine) return;
      sitting = true; chAsk = null;
      loadTables().then(function (d) {
        sitting = false;
        if (!running || view !== 'list' || !root) return;
        if (!d || !d.ok) { sit(t, mins); return; }
        var w = waiter(t), o = null;
        if (w || busyAt(t)) { if (w) api.toast(L('joinT', { name: nm(w.white) })); renderList(); return; }
        (tables || []).forEach(function (x) { if (!o && +x.tbl !== t && waiter(+x.tbl)) o = +x.tbl; });
        if (o) { chAsk = { t: t, w: o, mins: mins }; renderList(); return; }
        sit(t, mins);
      });
    }
    function sit(t, mins) {
      var m = me(); if (!m || sitting) return;
      sitting = true;
      call('chess_sit', { pid: m.id, tbl: t, mins: mins, dev: devId() }).then(function (d) {
        sitting = false;
        if (!d.ok || !d.game) { api.sfx('wrong'); api.toast(errText(d.err)); if (view === 'list') loadTables(); return; }
        api.sfx('buy'); lastPing = Date.now(); take(d.game, true); showBoard(d.game);
      });
    }
    function profile(pid) {
      if (!pid || !sb()) return;
      view = 'prof'; sel = null; promo = null; asking = null; cur = null;
      api.openPanel(L('profT'), '', function (body) { root = h('div', { 'class': 'ch-wrap' }); body.appendChild(root); });
      hook(); root.appendChild(txt('p', 'pn-note', L('loading')));
      var r0 = root;
      call('chess_profile', { pid: pid }).then(function (d) {
        if (root !== r0 || view !== 'prof') return;
        r0.textContent = '';
        if (!d.ok) { r0.appendChild(txt('p', 'pn-note', errText(d.err))); return; }
        var m = me(); if (m && m.id === pid) myElo = d.elo;
        var k = rankKey(d.elo), box = h('div', { 'class': 'ch-pf' });
        box.appendChild(h('div', { 'class': 'ch-elo' }, [icon(k), txt('b', '', L('elo', { n: d.elo }) + ' \u00b7 ' + L(k))]));
        box.appendChild(txt('p', 'ch-st', L('peak', { n: d.peak }) + ' \u00b7 ' + L('wdl', { w: d.wins, d: d.draws, l: d.losses })));
        box.appendChild(txt('p', 'pn-note', L('last')));
        if (!d.last || !d.last.length) box.appendChild(txt('p', 'pn-note', L('noGames')));
        else {
          var tb = h('table'), df = { win: 'rWin', draw: 'rDraw', loss: 'rLoss' };
          d.last.slice(0, 10).forEach(function (x) {
            var dt = new Date(x.at), dl = x.delta | 0;
            tb.appendChild(h('tr', {}, [txt('td', '', x.opp_name || '?'), txt('td', x.result === 'win' ? 'w' : x.result === 'loss' ? 'l' : '', L(df[x.result] || 'rDraw')),
              txt('td', dl > 0 ? 'w' : dl < 0 ? 'l' : '', (dl > 0 ? '+' : dl < 0 ? '\u2212' : '\u00b1') + Math.abs(dl)), txt('td', '', dt.getDate() + '/' + (dt.getMonth() + 1))]));
          });
          box.appendChild(tb);
        }
        r0.appendChild(box);
      });
    }
    function openTable(t) {
      if (api.mode() !== 'play') { api.toast(api.t ? api.t('visitOnly') : ''); return; }
      if (mine) showBoard(mine); else showList(t);
    }

    /* ---------- the panel: one board ---------- */
    function showBoard(g) {
      view = 'board'; cur = g; sel = null; promo = null; asking = null; flagsWas = '';
      api.openPanel(L('title'), L('tbl', { n: g.tbl }), function (body) { root = h('div', { 'class': 'ch-wrap' }); body.appendChild(root); });
      hook(); renderBoard(); syncChans(); fetchGame(g.id); seatSync(!!mine && mine.id === g.id);   // your own game: back on your stool
    }
    function redraw() { if (view === 'board') renderBoard(); else if (view === 'list') renderList(); }
    function renderBoard() {
      if (view !== 'board' || !root) return;
      var g = cur, out = doc.createDocumentFragment();
      clk = {};
      if (!g) { root.textContent = ''; root.appendChild(txt('p', 'pn-note', L('loading'))); return; }
      var pos = CR.parse(g.fen);
      if (!pos) { setTimeout(function () { if (view === 'board' && cur === g) showList(g.tbl); }, 0); return; }   // a game we cannot read: show the tables instead
      var my = seat(g), look = my || 'w';
      out.appendChild(playerRow(g, look === 'w' ? 'b' : 'w'));
      var bw = h('div', { 'class': 'ch-bw' }, [drawBoard(g, pos, look, my)]);
      if (promo && my) bw.appendChild(promoBox(my));
      if (g.status === 'wait') bw.appendChild(holdBox(my));
      out.appendChild(bw);
      out.appendChild(playerRow(g, look));
      statusRows(g, pos, my).forEach(function (e) { out.appendChild(e); });
      out.appendChild(actions(g, my));
      root.textContent = ''; root.appendChild(out);
      clocks(); flagsWas = flags(g);
    }
    function playerRow(g, side) {
      var p = side === 'w' ? g.white : g.black, c = txt('span', 'ch-clk', '');
      clk[side] = c;
      return h('div', { 'class': 'ch-pl' }, [h('span', { 'class': 'sw ' + side, 'aria-hidden': 'true' }),
        txt('span', 'nm', p ? nmE(p) + (seat(g) === side ? ' (' + L('you') + ')' : '') : L('seatFree')), c]);
    }
    function canTap(g, my) { return g.status === 'play' && !!my && toMove(g) === my && !busy && leftMs(g, my) > 0; }
    function drawBoard(g, pos, look, my) {
      var board = h('div', { 'class': 'ch-board' }), flip = look === 'b', tap = canTap(g, my), dots = {}, last = null, chk = -1, i;
      if (g.moves) { var ls = String(g.moves).split(' '), lm = ls[ls.length - 1]; if (/^[a-h][1-8][a-h][1-8]/.test(lm)) last = [lm.slice(0, 2), lm.slice(2, 4)]; }
      if (CR.status(pos, []).check) for (i = 0; i < 64; i++) if (pos.board[i] === (pos.turn === 'w' ? 'K' : 'k')) chk = i;
      if (sel && tap) CR.moves(pos).forEach(function (m) { if (m.from === sel) dots[m.to] = m.capture || m.ep ? 2 : 1; });
      for (var row = 0; row < 8; row++) for (var col = 0; col < 8; col++) {
        var r = flip ? row : 7 - row, f = flip ? 7 - col : col, idx = r * 8 + f, sq = FILES[f] + (r + 1), p = pos.board[idx] || '';
        var mineP = p && (p === p.toUpperCase() ? 'w' : 'b') === my;
        var cls = 'ch-sq' + ((r + f) % 2 === 0 ? ' d' : '') + (last && (last[0] === sq || last[1] === sq) ? ' last' : '') + (idx === chk ? ' chk' : '') + (sel === sq && tap ? ' sel' : '') + (tap && (mineP || dots[sq]) ? ' tap' : '');
        var b = h('button', { type: 'button', 'class': cls, 'data-sq': sq, 'aria-label': sq + (p ? ', ' + L(p.toLowerCase()) + ' ' + L(p === p.toUpperCase() ? 'white' : 'black') : ''), html: p && SHAPES[p.toLowerCase()] ? art(p) : null, onclick: tapSq });
        if (dots[sq]) b.appendChild(h('span', { 'class': dots[sq] === 2 ? 'ring' : 'dot' }));
        if (col === 0) b.appendChild(txt('span', 'co r', r + 1));
        if (row === 7) b.appendChild(txt('span', 'co f', FILES[f]));
        board.appendChild(b);
      }
      return board;
    }
    function promoBox(my) {
      var row = h('div', { 'class': 'row' }, ['q', 'r', 'b', 'n'].map(function (k) {
        var p = my === 'w' ? k.toUpperCase() : k;
        return h('button', { type: 'button', 'class': 'pc', 'aria-label': L(k), html: art(p), onclick: function () { var m = promo; promo = null; if (m) send(m.from + m.to + k); } });
      }));
      return h('div', { 'class': 'ch-promo' }, [txt('span', '', L('promo')), row, btn(L('cancel'), 'blue', function () { promo = null; sel = null; renderBoard(); })]);
    }
    function holdBox(my) {   // alone at the table: cover the board so it does not look broken
      var lv = api.live && api.live(), kids = [txt('b', '', L('holdT')), txt('span', '', L(my ? 'holdMe' : 'holdOther'))];
      if (my && lv && lv.pill) kids.push(btn(L('holdInv'), '', function () { lv.pill.click(); if (panelOpen()) api.toast(L('e_fail')); }));
      return h('div', { 'class': 'ch-hold' }, kids);
    }
    function statusRows(g, pos, my) {
      if (g.status === 'wait') return my ? [] : [txt('p', 'ch-st', L('wait', { name: nm(g.white), n: Math.round(g.clock_ms / 60000) }))];
      if (g.status === 'done') {
        var out = [txt('p', 'ch-res', resultText(g) + (g.reason ? ' · ' + reasonText(g) : ''))];
        if (my) out.push(eloPanel(g, my));
        if (my) { var n = (my === 'w' ? g.pay_white : g.pay_black) | 0; out.push(txt('p', n > 0 ? 'ch-coin' : 'ch-st', n > 0 ? L('coins', { n: n }) : L('noCoins'))); }
        return out;
      }
      var mv = toMove(g), s;
      if (my) s = mv === my ? (leftMs(g, my) <= 0 ? L('outTime') : L('yourTurn')) : L('theirTurn', { name: nm(mv === 'w' ? g.white : g.black) });
      else s = mv === 'w' ? L('wTurn') : L('bTurn');
      if (CR.status(pos, []).check) s += ' ' + L('check');
      return [txt('p', 'ch-st' + (my && mv === my ? ' go' : ''), s)];
    }
    function eloPanel(g, my) {
      if (g.rated == null) return doc.createDocumentFragment();
      var d = my === 'w' ? g.white_delta : g.black_delta, e = my === 'w' ? g.white_elo : g.black_elo;
      if (g.rated === false) return h('div', { 'class': 'ch-elo off' }, [txt('span', '', L('u_' + g.unrated_reason) === 'u_' + g.unrated_reason ? L('u_same') : L('u_' + g.unrated_reason))]);
      d = d | 0;
      return h('div', { 'class': 'ch-elo ' + (d > 0 ? 'up' : d < 0 ? 'dn' : '') }, [icon(rankKey(e)), txt('b', '', (d > 0 ? '+' : d < 0 ? '\u2212' : '\u00b1') + Math.abs(d) + ' \u00b7 Elo ' + e)]);
    }
    function claimable(g) { var my = seat(g); return g.status === 'play' && !!my && toMove(g) !== my && !!g.turn_started && snow() - g.turn_started > 180000; }
    function flags(g) { var my = seat(g); return [claimable(g), my ? leftMs(g, my) > 0 : 1, busy].join(); }
    function actions(g, my) {
      var box = h('div', { 'class': 'ch-acts' }), m = me();
      if (g.status === 'wait' && my) box.appendChild(btn(L('leave'), 'red', leave));
      else if (g.status === 'wait' && !mine) box.appendChild(btn(L('play'), '', function () { sit(g.tbl, Math.round(g.clock_ms / 60000)); }));
      else if (g.status === 'play' && my) {
        if (asking === 'resign') {
          box.appendChild(txt('p', '', L('resignQ')));
          box.appendChild(btn(L('resign'), 'red', function () { asking = null; act('chess_resign', { pid: m.id, gid: g.id }); }));
          box.appendChild(btn(L('cancel'), 'blue', function () { asking = null; renderBoard(); }));
          return box;
        }
        var opp = my === 'w' ? g.black : g.white;
        if (g.draw_offer && opp && g.draw_offer === opp.id) {
          box.appendChild(txt('p', '', L('drawAsk', { name: nm(opp) })));
          box.appendChild(btn(L('drawYes'), '', function () { act('chess_draw', { pid: m.id, gid: g.id, act: 'accept' }); }));
          box.appendChild(btn(L('drawNo'), 'blue', function () { act('chess_draw', { pid: m.id, gid: g.id, act: 'decline' }); }));
        } else if (g.draw_offer === m.id) box.appendChild(btn(L('drawSent'), 'blue', noop, true));
        else box.appendChild(btn(L('draw'), 'blue', function () { act('chess_draw', { pid: m.id, gid: g.id, act: 'offer' }); }));
        box.appendChild(btn(L('resign'), 'red', function () { asking = 'resign'; renderBoard(); }));
        if (claimable(g)) { box.appendChild(txt('p', '', L('claimNote'))); box.appendChild(btn(L('claim'), '', function () { claim(g, false); })); }
      }
      box.appendChild(btn(L('tables'), 'blue', function () { showList(0); }));
      box.appendChild(btn(L('prof'), 'blue', function () { profile(m && m.id); }));
      return box;
    }
    function clocks() {
      var g = cur; if (!g) return;
      ['w', 'b'].forEach(function (s) {
        var e = clk[s]; if (!e) return;
        var ms = leftMs(g, s), t = mmss(ms), on = g.status === 'play' && toMove(g) === s, c = 'ch-clk' + (on ? ' on' : '') + (on && ms < 10000 ? ' low' : '');
        if (e.textContent !== t) e.textContent = t;
        if (e.className !== c) e.className = c;
      });
    }

    /* ---------- moving ---------- */
    function tapSq(e) {
      var sq = e.currentTarget.getAttribute('data-sq'), g = cur, my = g && seat(g);
      if (!g || promo || !canTap(g, my)) return;
      var pos = CR.parse(g.fen); if (!pos) return;
      var ms = CR.moves(pos);
      if (sel) {
        var hit = ms.filter(function (m) { return m.from === sel && m.to === sq; });
        if (hit.length) { if (hit[0].promo) { promo = { from: sel, to: sq }; renderBoard(); } else send(hit[0].uci); return; }
      }
      var p = pos.board[FILES.indexOf(sq[0]) + (+sq[1] - 1) * 8];
      sel = p && (p === p.toUpperCase() ? 'w' : 'b') === my && sel !== sq ? sq : null;
      renderBoard();
    }
    // play it on our board at once, then let the server decide; a refused move is dropped by re-reading the game
    function send(uci) {
      var g = cur, my = seat(g), m = me(), pos = CR.parse(g.fen), np = pos && CR.play(pos, uci);
      sel = null; promo = null;
      if (!np || !m || busy) { renderBoard(); return; }
      var nf = CR.fen(np), st = CR.status(np, history(g).concat([nf])), now = snow(), used = Math.max(0, now - (g.turn_started || now));
      var loc = copy(g);
      loc.fen = nf; loc.moves = g.moves ? g.moves + ' ' + uci : uci; loc.ply = g.ply + 1; loc.turn_started = now; loc.draw_offer = null;
      if (my === 'w') loc.white_ms = Math.max(0, g.white_ms - used); else loc.black_ms = Math.max(0, g.black_ms - used);
      cur = loc; if (mine && mine.id === loc.id) { mine = loc; seatSync(true); }
      busy = true; api.sfx('plant'); renderBoard();
      call('chess_move', { pid: m.id, gid: g.id, uci: uci, fen: nf, ply: g.ply, ending: st.over ? st.reason : null }).then(function (d) {
        busy = false;
        if (d.ok && d.game) { take(d.game); redraw(); return; }
        if (d.err === 'net' || d.err === 'login') api.toast(errText(d.err)); else api.sfx('wrong');
        fetchGame(g.id, true);
      });
    }
    function act(fn, args) {
      busy = true; renderBoard();
      call(fn, args).then(function (d) {
        busy = false;
        if (d.ok && d.game) { take(d.game); redraw(); return; }
        if (d.err !== 'over') api.toast(errText(d.err));
        fetchGame(args.gid, true);
      });
    }
    function leave() {
      var g = cur, m = me(); if (!g || !m) return;
      call('chess_leave', { pid: m.id, gid: g.id }).then(function (d) {
        if (!d.ok && d.err !== 'gone') { api.toast(errText(d.err)); fetchGame(g.id, true); return; }
        if (mine && mine.id === g.id) mine = null;
        cur = null; syncChans(); seatSync(); if (view === 'board') showList(g.tbl);
      });
    }
    function claim(g, auto) {
      var m = me(), key = claimKey; if (!m) return;
      call('chess_claim', { pid: m.id, gid: g.id }).then(function (d) {
        if (d.ok && d.game) { take(d.game); redraw(); return; }
        if (d.err === 'early') { if (auto) setTimeout(function () { if (claimKey === key) claimKey = ''; }, 2000); else api.toast(errText('early')); return; }   // our clock ran a little ahead of the server: try again soon
        if (!auto && d.err !== 'over') api.toast(errText(d.err));
        fetchGame(g.id, true);
      });
    }
    // a clock that reached zero: the other player claims the win; anyone else asks the server to tidy up the table
    function autoEnd(g) {
      if (!g || g.status !== 'play' || busy) return;
      var mv = toMove(g), my = seat(g), left = leftMs(g, mv), key = g.id + ':' + g.ply;
      if (left > -500) return;
      if (my && my !== mv) { if (claimKey !== key) { claimKey = key; claim(g, true); } }
      else if (left < -3000 && sweepKey !== key) { sweepKey = key; call('chess_tables').then(function () { fetchGame(g.id); }); }
    }
    function ping() {
      var g = mine, m = me(); lastPing = Date.now();
      if (!g || !m) return;
      call('chess_ping', { pid: m.id, gid: g.id }).then(function (d) { if (!d.ok && d.err === 'over' && mine && mine.id === g.id) fetchGame(g.id, true); });
    }
    function step() {
      if (!running) return;
      checkView();
      if (mine && Date.now() - lastPing >= 30000) ping();
      var g = view === 'board' ? cur : null;
      if (g) {
        clocks();
        if (flags(g) !== flagsWas) renderBoard();
        if (Date.now() - lastSync > 20000) fetchGame(g.id);   // a missed message: re-read now and then
        autoEnd(g);
      } else if (view === 'list' && Date.now() - lastSync > 20000) loadTables();
      if (mine && (!g || g.id !== mine.id)) autoEnd(mine);
      if (resumeWant && (!mine || view)) resumeWant = false;
      if (resumeWant && api.mode() === 'play' && !doc.querySelector('dialog[open]')) { resumeWant = false; showBoard(mine); }   // once other windows (tips, gifts) are closed
    }
    // closing or reloading the page: give up a game in play (it counts as a loss) and free a seat nobody joined.
    // keepalive lets the request finish after the page is gone; if it never arrives, the 3-minute away rule still ends the game.
    window.addEventListener('pagehide', function () {
      var g = mine, m = me(), c = sb(); if (!running || !g || !m || !c || (g.status !== 'play' && g.status !== 'wait')) return;
      try {
        var key = c.auth && c.auth.storageKey, raw = key && localStorage.getItem(key), tok = raw && JSON.parse(raw);
        tok = tok && (tok.access_token || (tok.currentSession && tok.currentSession.access_token));
        if (!tok || !c.supabaseUrl || !c.supabaseKey) return;
        fetch(c.supabaseUrl + '/rest/v1/rpc/' + (g.status === 'play' ? 'chess_resign' : 'chess_leave'), {
          method: 'POST', keepalive: true,
          headers: { 'Content-Type': 'application/json', apikey: c.supabaseKey, Authorization: 'Bearer ' + tok },
          body: JSON.stringify({ pid: m.id, gid: g.id })
        }).catch(noop);
      } catch (e) {}
    });
    doc.addEventListener('visibilitychange', function () {
      if (!running || doc.hidden) return;
      if (mine) { ping(); fetchGame(mine.id); }
      if (view === 'board' && cur && (!mine || cur.id !== mine.id)) fetchGame(cur.id);
      else if (view === 'list') loadTables();
    });

    /* ---------- open, invite, start and stop ---------- */
    function open(tbl) {
      if (api.mode() !== 'play') { api.toast(api.t ? api.t('visitOnly') : ''); return; }
      if (!me() || !sb()) return;
      if (!running) start();
      if (mine) showBoard(mine); else showList(tbl || 0);
    }
    function invite(id) {
      var m = me(); if (!m || !id || id === m.id || !sb()) return;
      if (api.mode() !== 'play') { api.toast(api.t ? api.t('visitOnly') : ''); return; }
      var pick = mine && mine.status === 'wait' ? Promise.resolve(mine.tbl) : loadTables().then(function (d) {
        var free = d && d.ok ? (d.tables || []).filter(function (x) { return !x.game || x.game.status === 'done'; })[0] : null;
        return free ? +free.tbl : 1;
      });
      pick.then(function (t) {
        return call('chess_invite', { pid: m.id, target: id, tbl: t }).then(function (d) {
          if (!d.ok) { api.toast(errText(d.err)); return; }
          api.toast(L('invited'));
          if (!mine) showList(t);   // go to that table, so you can sit and wait for your friend
        });
      });
    }
    function start() {
      if (running) stop();
      var m = me(); if (!m || !sb()) return;
      running = true; offset = 0; lastPing = 0; resumeWant = false; claimKey = ''; sweepKey = '';
      var auth = sb().auth && sb().auth.getSession ? sb().auth.getSession() : Promise.resolve(null);
      auth.then(function (s) {
        var tok = s && s.data && s.data.session && s.data.session.access_token;
        if (tok && sb().realtime && sb().realtime.setAuth) return sb().realtime.setAuth(tok);
      }).catch(noop).then(function () {
        if (!running || me() !== m) return;
        var ch = pCh = sb().channel('farm:chess:p:' + m.id, CFG);
        ch.on('broadcast', { event: 'i' }, function (x) { if (pCh === ch) onInvite(x && x.payload); });
        ch.subscribe();
        return loadTables().then(function () {
          if (!running || me() !== m) return;
          if (mine && mine.status === 'wait') {   // back after a reload while nobody had joined yet: get up and free the table
            var w = mine; mine = null; seatSync();
            return call('chess_leave', { pid: m.id, gid: w.id }).then(function () { if (running) loadTables(); });
          }
          if (mine && mine.status === 'play') {   // back after a reload in the middle of a game: leaving the page counts as giving up
            var lg = mine;
            return call('chess_resign', { pid: m.id, gid: lg.id }).then(function (d) {
              if (!running) return;
              if (d.ok && d.game) take(d.game); else fetchGame(lg.id, true);
              api.toast(L('leftLost')); loadTables();
            });
          }
        });
      });
      call('chess_profile', { pid: m.id }).then(function (d) { if (d && d.ok && typeof d.elo === 'number') myElo = d.elo; });
      clearInterval(tick); tick = setInterval(step, 250);
    }
    function stop() {
      if (view && panelOpen()) api.closePanel();
      running = false; clearInterval(tick); tick = 0;
      view = null; root = null; cur = null; mine = null; tables = null; chAsk = null; sel = null; promo = null; asking = null; busy = false; sitting = false;
      syncChans(); seatSync();
      if (pCh) { var o = pCh; pCh = null; try { sb().removeChannel(o); } catch (e) {} }
      hideNotice();
    }

    return { open: open, invite: invite, start: start, stop: stop, profile: profile, elo: function () { return myElo; }, rank: function (e) { var k = rankKey(e | 0); return { key: k, name: L(k) }; }, img: function (e) { return pieceImg(rankKey(e | 0)); }, icon: function (e) { return icon(rankKey(e | 0)); } };
  };
})();

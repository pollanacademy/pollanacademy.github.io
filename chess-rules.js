/* Chess rules engine: pure logic, no DOM, no network. */
(function () {
  'use strict';

  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  // Board: array of 64, index = rank * 8 + file, a1 = 0. Empty = ''.
  // Pieces: uppercase white, lowercase black.
  var KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  var KING = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  var DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  var ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var PROMOS = ['q', 'r', 'b', 'n'];

  function isWhite(p) { return p !== '' && p === p.toUpperCase(); }
  function colorOf(p) { return isWhite(p) ? 'w' : 'b'; }
  function sqName(i) { return String.fromCharCode(97 + (i & 7)) + ((i >> 3) + 1); }
  function sqIndex(s) {
    if (!/^[a-h][1-8]$/.test(s)) { return -1; }
    return (s.charCodeAt(1) - 49) * 8 + s.charCodeAt(0) - 97;
  }

  function parse(f) {
    if (typeof f !== 'string') { return null; }
    var parts = f.trim().split(/\s+/), rows, board = [], r, c, ch, n, i, kw = 0, kb = 0;
    if (parts.length < 4) { return null; }
    rows = parts[0].split('/');
    if (rows.length !== 8) { return null; }
    for (r = 7; r >= 0; r--) {
      n = 0;
      for (i = 0; i < rows[7 - r].length; i++) {
        ch = rows[7 - r].charAt(i);
        if (/[1-8]/.test(ch)) {
          for (c = 0; c < +ch; c++) { board[r * 8 + n] = ''; n++; }
        } else if (/[pnbrqkPNBRQK]/.test(ch)) {
          board[r * 8 + n] = ch; n++;
          if (ch === 'K') { kw++; } else if (ch === 'k') { kb++; }
        } else { return null; }
      }
      if (n !== 8) { return null; }
    }
    if (kw !== 1 || kb !== 1) { return null; }
    if (parts[1] !== 'w' && parts[1] !== 'b') { return null; }
    if (!/^(-|[KQkq]+)$/.test(parts[2])) { return null; }
    if (parts[3] !== '-' && sqIndex(parts[3]) < 0) { return null; }
    return {
      board: board, turn: parts[1], castling: parts[2],
      ep: parts[3] === '-' ? null : parts[3],
      halfmove: parseInt(parts[4], 10) || 0, fullmove: parseInt(parts[5], 10) || 1
    };
  }

  function fen(pos) {
    var rows = [], r, c, run, p, s;
    for (r = 7; r >= 0; r--) {
      s = ''; run = 0;
      for (c = 0; c < 8; c++) {
        p = pos.board[r * 8 + c];
        if (p === '') { run++; } else { if (run) { s += run; run = 0; } s += p; }
      }
      if (run) { s += run; }
      rows.push(s);
    }
    return rows.join('/') + ' ' + pos.turn + ' ' + (pos.castling || '-') + ' ' +
      (pos.ep || '-') + ' ' + pos.halfmove + ' ' + pos.fullmove;
  }

  // Is square sq attacked by side `by`?
  function attacked(board, sq, by) {
    var f = sq & 7, r = sq >> 3, i, d, tf, tr, p, pawn = by === 'w' ? 'P' : 'p', k;
    var dir = by === 'w' ? -1 : 1;
    for (i = -1; i <= 1; i += 2) {
      tf = f + i; tr = r + dir;
      if (tf >= 0 && tf < 8 && tr >= 0 && tr < 8 && board[tr * 8 + tf] === pawn) { return true; }
    }
    var kn = by === 'w' ? 'N' : 'n', kg = by === 'w' ? 'K' : 'k';
    for (i = 0; i < 8; i++) {
      tf = f + KNIGHT[i][0]; tr = r + KNIGHT[i][1];
      if (tf >= 0 && tf < 8 && tr >= 0 && tr < 8 && board[tr * 8 + tf] === kn) { return true; }
      tf = f + KING[i][0]; tr = r + KING[i][1];
      if (tf >= 0 && tf < 8 && tr >= 0 && tr < 8 && board[tr * 8 + tf] === kg) { return true; }
    }
    var q = by === 'w' ? 'Q' : 'q', rk = by === 'w' ? 'R' : 'r', bs = by === 'w' ? 'B' : 'b';
    for (k = 0; k < 2; k++) {
      var dirs = k ? ORTHO : DIAG, slider = k ? rk : bs;
      for (d = 0; d < 4; d++) {
        tf = f + dirs[d][0]; tr = r + dirs[d][1];
        while (tf >= 0 && tf < 8 && tr >= 0 && tr < 8) {
          p = board[tr * 8 + tf];
          if (p !== '') { if (p === q || p === slider) { return true; } break; }
          tf += dirs[d][0]; tr += dirs[d][1];
        }
      }
    }
    return false;
  }

  function findKing(board, color) {
    var k = color === 'w' ? 'K' : 'k', i;
    for (i = 0; i < 64; i++) { if (board[i] === k) { return i; } }
    return -1;
  }

  function inCheck(pos, color) {
    return attacked(pos.board, findKing(pos.board, color), color === 'w' ? 'b' : 'w');
  }

  // Internal move: { f, t, promo, cap, castle, ep } with f/t as indexes.
  function pseudo(pos) {
    var b = pos.board, me = pos.turn, out = [], i, p, f, r, j, tf, tr, t, q, d, dirs, add;
    var fwd = me === 'w' ? 1 : -1, startRank = me === 'w' ? 1 : 6, lastRank = me === 'w' ? 7 : 0;
    var epIdx = pos.ep ? sqIndex(pos.ep) : -1;
    function push(from, to, promo, cap, castle, ep) {
      out.push({ f: from, t: to, promo: promo || null, cap: !!cap, castle: !!castle, ep: !!ep });
    }
    function pawnPush(from, to, cap) {
      if ((to >> 3) === lastRank) {
        for (q = 0; q < 4; q++) { push(from, to, PROMOS[q], cap); }
      } else { push(from, to, null, cap); }
    }
    for (i = 0; i < 64; i++) {
      p = b[i];
      if (p === '' || colorOf(p) !== me) { continue; }
      f = i & 7; r = i >> 3;
      switch (p.toLowerCase()) {
      case 'p':
        tr = r + fwd;
        if (tr >= 0 && tr < 8 && b[tr * 8 + f] === '') {
          pawnPush(i, tr * 8 + f, false);
          if (r === startRank && b[(r + 2 * fwd) * 8 + f] === '') { push(i, (r + 2 * fwd) * 8 + f); }
        }
        for (j = -1; j <= 1; j += 2) {
          tf = f + j;
          if (tf < 0 || tf > 7 || tr < 0 || tr > 7) { continue; }
          t = tr * 8 + tf;
          if (b[t] !== '' && colorOf(b[t]) !== me) { pawnPush(i, t, true); }
          else if (t === epIdx && b[t] === '') { push(i, t, null, true, false, true); }
        }
        break;
      case 'n':
      case 'k':
        dirs = p.toLowerCase() === 'n' ? KNIGHT : KING;
        for (j = 0; j < 8; j++) {
          tf = f + dirs[j][0]; tr = r + dirs[j][1];
          if (tf < 0 || tf > 7 || tr < 0 || tr > 7) { continue; }
          t = tr * 8 + tf;
          if (b[t] === '') { push(i, t); } else if (colorOf(b[t]) !== me) { push(i, t, null, true); }
        }
        break;
      default:
        dirs = p.toLowerCase() === 'b' ? DIAG : p.toLowerCase() === 'r' ? ORTHO : DIAG.concat(ORTHO);
        for (d = 0; d < dirs.length; d++) {
          tf = f + dirs[d][0]; tr = r + dirs[d][1];
          while (tf >= 0 && tf < 8 && tr >= 0 && tr < 8) {
            t = tr * 8 + tf;
            if (b[t] === '') { push(i, t); }
            else { if (colorOf(b[t]) !== me) { push(i, t, null, true); } break; }
            tf += dirs[d][0]; tr += dirs[d][1];
          }
        }
      }
    }
    // Castling: rights, empty squares, king not in/through/into check.
    var base = me === 'w' ? 0 : 56, foe = me === 'w' ? 'b' : 'w', rights = pos.castling;
    var K = me === 'w' ? 'K' : 'k', Q = me === 'w' ? 'Q' : 'q', R = me === 'w' ? 'R' : 'r';
    if (b[base + 4] === K && !attacked(b, base + 4, foe)) {
      if (rights.indexOf(K) >= 0 && b[base + 7] === R && b[base + 5] === '' && b[base + 6] === '' &&
          !attacked(b, base + 5, foe) && !attacked(b, base + 6, foe)) {
        push(base + 4, base + 6, null, false, true);
      }
      if (rights.indexOf(Q) >= 0 && b[base] === R && b[base + 1] === '' && b[base + 2] === '' &&
          b[base + 3] === '' && !attacked(b, base + 3, foe) && !attacked(b, base + 2, foe)) {
        push(base + 4, base + 2, null, false, true);
      }
    }
    return out;
  }

  // Apply an internal move. Sets ep only if an enemy pawn could capture (cheap pre-check).
  function apply(pos, m) {
    var b = pos.board.slice(), p = b[m.f], me = pos.turn, rights = pos.castling, ep = null;
    var moved = p.toLowerCase(), t = m.t, base, i;
    if (m.ep) { b[t + (me === 'w' ? -8 : 8)] = ''; }
    b[t] = m.promo ? (me === 'w' ? m.promo.toUpperCase() : m.promo) : p;
    b[m.f] = '';
    if (m.castle) {
      base = me === 'w' ? 0 : 56;
      if (t === base + 6) { b[base + 5] = b[base + 7]; b[base + 7] = ''; }
      else { b[base + 3] = b[base]; b[base] = ''; }
    }
    if (moved === 'k') { rights = rights.replace(me === 'w' ? /[KQ]/g : /[kq]/g, ''); }
    // Any move from or to a corner removes that right (rook moved or captured).
    var corners = { 0: 'Q', 7: 'K', 56: 'q', 63: 'k' };
    if (corners[m.f]) { rights = rights.replace(corners[m.f], ''); }
    if (corners[t]) { rights = rights.replace(corners[t], ''); }
    if (moved === 'p' && Math.abs(t - m.f) === 16) {
      var foeP = me === 'w' ? 'p' : 'P', mid = (t + m.f) / 2;
      if (((t & 7) > 0 && b[t - 1] === foeP) || ((t & 7) < 7 && b[t + 1] === foeP)) { ep = sqName(mid); }
    }
    return {
      board: b, turn: me === 'w' ? 'b' : 'w', castling: rights || '-', ep: ep,
      halfmove: (moved === 'p' || m.cap) ? 0 : pos.halfmove + 1,
      fullmove: pos.fullmove + (me === 'b' ? 1 : 0)
    };
  }

  function legal(pos) {
    var ps = pseudo(pos), out = [], i;
    for (i = 0; i < ps.length; i++) {
      if (!inCheck(apply(pos, ps[i]), pos.turn)) { out.push(ps[i]); }
    }
    return out;
  }

  function toPublic(m) {
    var from = sqName(m.f), to = sqName(m.t);
    return { from: from, to: to, promo: m.promo, uci: from + to + (m.promo || ''),
      capture: m.cap, castle: m.castle, ep: m.ep };
  }

  function moves(pos) {
    var l = legal(pos), out = [], i;
    for (i = 0; i < l.length; i++) { out.push(toPublic(l[i])); }
    return out;
  }

  function play(pos, uci) {
    var l = legal(pos), i, n, j;
    if (typeof uci !== 'string') { return null; }
    for (i = 0; i < l.length; i++) {
      if (toPublic(l[i]).uci === uci) {
        n = apply(pos, l[i]);
        // Keep the ep square only if the capture is really legal (so repetition is exact).
        if (n.ep) {
          var ok = false, nl = legal(n);
          for (j = 0; j < nl.length; j++) { if (nl[j].ep) { ok = true; break; } }
          if (!ok) { n.ep = null; }
        }
        return n;
      }
    }
    return null;
  }

  function perft(pos, depth) {
    var l = legal(pos), n = 0, i;
    if (depth <= 1) { return l.length; }
    for (i = 0; i < l.length; i++) { n += perft(apply(pos, l[i]), depth - 1); }
    return n;
  }

  function insufficient(board) {
    var minors = [], i, p, lp;
    for (i = 0; i < 64; i++) {
      p = board[i];
      if (p === '') { continue; }
      lp = p.toLowerCase();
      if (lp === 'k') { continue; }
      if (lp === 'n' || lp === 'b') { minors.push({ t: lp, c: ((i & 7) + (i >> 3)) & 1 }); }
      else { return false; }
    }
    if (minors.length <= 1) { return true; }
    // K+B v K+B only counts when both bishops stand on the same colour.
    return minors.length === 2 && minors[0].t === 'b' && minors[1].t === 'b' &&
      minors[0].c === minors[1].c && !hasTwoSameSide(board);
  }
  // Two bishops for one side is not a dead position.
  function hasTwoSameSide(board) {
    var w = 0, k = 0, i;
    for (i = 0; i < 64; i++) { if (board[i] === 'B') { w++; } else if (board[i] === 'b') { k++; } }
    return w !== 1 || k !== 1;
  }

  function posKey(f) { return f.split(' ').slice(0, 4).join(' '); }

  function status(pos, fens) {
    var chk = inCheck(pos, pos.turn), n = legal(pos).length, key, count = 0, i, last;
    function res(result, reason) { return { over: !!reason, result: result, reason: reason, check: chk }; }
    if (n === 0) {
      return chk ? res(pos.turn === 'w' ? '0-1' : '1-0', 'mate') : res('1/2', 'stalemate');
    }
    if (insufficient(pos.board)) { return res('1/2', 'insufficient'); }
    key = posKey(fen(pos));
    fens = fens || [];
    for (i = 0; i < fens.length; i++) { if (posKey(fens[i]) === key) { count++; } }
    // The list may or may not already hold the current position.
    last = fens.length ? posKey(fens[fens.length - 1]) : null;
    if (last !== key) { count++; }
    if (count >= 3) { return res('1/2', 'repetition'); }
    if (pos.halfmove >= 100) { return res('1/2', 'fifty'); }
    return res(null, null);
  }

  // ---- self-test ----
  function selfTest() {
    var fails = [];
    function eq(name, got, want) {
      if (got !== want) { fails.push(name + ': got ' + got + ', want ' + want); }
    }
    function guard(name, fn) {
      try { fn(); } catch (e) { fails.push(name + ': threw ' + e.message); }
    }
    function run(p, list) {
      var i;
      for (i = 0; i < list.length; i++) {
        p = play(p, list[i]);
        if (!p) { return null; }
      }
      return p;
    }
    function perftCase(f, depths) {
      guard('perft ' + f, function () {
        var p = parse(f), d;
        for (d = 1; d <= depths.length; d++) {
          eq('perft d' + d + ' ' + f, perft(p, d), depths[d - 1]);
        }
      });
    }
    perftCase(START, [20, 400, 8902]);
    perftCase('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039]);
    perftCase('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812]);

    guard('fool', function () {
      var s = status(run(parse(START), ['f2f3', 'e7e5', 'g2g4', 'd8h4']), []);
      eq('fool over', s.over, true);
      eq('fool result', s.result, '0-1');
      eq('fool reason', s.reason, 'mate');
      eq('fool check', s.check, true);
    });
    guard('stalemate', function () {
      var s = status(parse('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'), []);
      eq('stalemate over', s.over, true);
      eq('stalemate result', s.result, '1/2');
      eq('stalemate reason', s.reason, 'stalemate');
    });
    guard('insufficient', function () {
      eq('KvK', status(parse('8/8/8/4k3/8/8/8/4K3 w - - 0 1'), []).reason, 'insufficient');
      eq('KNvK', status(parse('8/8/8/4k3/8/8/8/3NK3 w - - 0 1'), []).reason, 'insufficient');
      eq('KBvK', status(parse('8/8/8/4k3/8/8/8/3BK3 w - - 0 1'), []).reason, 'insufficient');
      eq('KBvKB same', status(parse('8/8/8/4kb2/8/8/8/3BK3 w - - 0 1'), []).reason, 'insufficient');
      eq('KBvKB diff', status(parse('8/8/8/4kb2/8/8/8/2B1K3 w - - 0 1'), []).over, false);
      eq('KRvK', status(parse('8/8/8/4k3/8/8/8/3RK3 w - - 0 1'), []).over, false);
      eq('KPvK', status(parse('8/8/8/4k3/8/8/4P3/4K3 w - - 0 1'), []).over, false);
    });
    guard('repetition', function () {
      var p = parse(START), fens = [fen(p)], list = ['g1f3', 'g8f6', 'f3g1', 'f6g8'], i, k;
      for (k = 0; k < 2; k++) {
        for (i = 0; i < list.length; i++) {
          p = play(p, list[i]);
          fens.push(fen(p));
        }
      }
      var s = status(p, fens);
      eq('rep over', s.over, true);
      eq('rep result', s.result, '1/2');
      eq('rep reason', s.reason, 'repetition');
      eq('no rep after one cycle', status(run(parse(START), list), [START]).over, false);
    });
    guard('fifty', function () {
      var s = status(parse('4k3/8/8/8/8/8/8/R3K3 w - - 100 80'), []);
      eq('fifty reason', s.reason, 'fifty');
      eq('99 not over', status(parse('4k3/8/8/8/8/8/8/R3K3 w - - 99 80'), []).over, false);
    });
    guard('illegal', function () {
      eq('e2e5', play(parse(START), 'e2e5'), null);
    });
    guard('promotion', function () {
      var n = play(parse('7k/P7/8/8/8/8/8/7K w - - 0 1'), 'a7a8q');
      eq('promo board', fen(n).indexOf('Q6k'), 0);
      eq('promo needs letter', play(parse('7k/P7/8/8/8/8/8/7K w - - 0 1'), 'a7a8'), null);
    });
    guard('en passant', function () {
      var p = run(parse(START), ['e2e4', 'a7a6', 'e4e5', 'd7d5']), i, found = null, ms = moves(p);
      for (i = 0; i < ms.length; i++) { if (ms[i].uci === 'e5d6') { found = ms[i]; } }
      eq('ep legal', !!found, true);
      eq('ep flag', found && found.ep, true);
      eq('ep fen field', fen(p).split(' ')[3], 'd6');
      eq('ep removes d5', fen(play(p, 'e5d6')).split(' ')[0], 'rnbqkbnr/1pp1pppp/p2P4/8/8/8/PPPP1PPP/RNBQKBNR');
    });
    guard('ep only when capturable', function () {
      eq('no ep square', fen(play(parse(START), 'e2e4')).split(' ')[3], '-');
    });
    guard('castling', function () {
      var p = parse('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'), n = play(p, 'e1g1');
      eq('O-O board', fen(n).split(' ')[0], 'r3k2r/8/8/8/8/8/8/R4RK1');
      eq('rights', fen(n).split(' ')[2], 'kq');
      eq('O-O-O', fen(play(p, 'e1c1')).split(' ')[0], 'r3k2r/8/8/8/8/8/8/2KR3R');
      eq('through check', play(parse('r3k2r/8/8/8/8/8/5r2/R3K2R w KQkq - 0 1'), 'e1g1'), null);
    });
    return { ok: fails.length === 0, fails: fails };
  }

  window.PollanChessRules = {
    START: START, parse: parse, fen: fen, moves: moves, play: play,
    status: status, perft: perft, selfTest: selfTest
  };
})();

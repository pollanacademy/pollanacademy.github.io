/* Pollan word farm: the pixel-art world. Everything here is drawn in code (original art, no image files):
   the map layout, the ground (grass, roads, river, fences), the props (trees, buildings) and
   functions that draw crops, animals and the Pollan penguin farmer on any canvas context. */
(function () {
  'use strict';

  var T = 16, MW = 58, MH = 46, PW = MW * T, PH = MH * T, C8 = 8, GW = PW / C8, GH = PH / C8;

  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function circ(g, cx, cy, r, c) { g.fillStyle = c; for (var y = -r; y <= r; y++) { var w = Math.floor(Math.sqrt(r * r - y * y) + .35); g.fillRect(cx - w, cy + y, 2 * w + 1, 1); } }
  function oval(g, cx, cy, rx, ry, c) { g.fillStyle = c; for (var y = -ry; y <= ry; y++) { var w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))) + .35); g.fillRect(cx - w, cy + y, 2 * w + 1, 1); } }
  function sprite(rows, pal) {
    var h = rows.length, w = rows[0].length, c = cv(w, h), g = c.getContext('2d');
    rows.forEach(function (r, y) { for (var x = 0; x < w; x++) { var p = pal[r[x]]; if (p) { g.fillStyle = p; g.fillRect(x, y, 1, 1); } } });
    return c;
  }
  function mirror(c) { var m = cv(c.width, c.height), g = m.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return m; }

  /* ---------- the farmer: the Pollan penguin in a straw hat ---------- */
  var PAL = { k: '#24323F', K: '#18222C', w: '#F6F2E7', o: '#F39C33', h: '#EBC45E', H: '#C99A3B', R: '#B4232C', b: '#0E1418', p: '#E58A92' };
  var HAT = ['......hhhh......', '.....hhhhhh.....', '.....RRRRRR.....'];
  var FRONT = HAT.concat(['..HhhhhhhhhhhH..', '....kkkkkkkk....', '...kkkkkkkkkk...', '...kkwbkkbwkk...', '...kkpkookpkk...', '..kkkkwwwwkkkk..', '.kkkkwwwwwwkkkk.', '.kk.kwwwwwwk.kk.', '....kwwwwwwk....', '....kkwwwwkk....', '.....kkkkkk.....']);
  var SIDE = HAT.concat(['...HhhhhhhhhhH..', '.....kkkkkk.....', '....kkkkkkkk....', '....kkkkkwbk....', '....kkkkkkkooo..', '....kkkkkwwk....', '...kkkkkwwwk....', '...kkKkkwwwk....', '...kkKkwwwwk....', '....kkkwwwk.....', '.....kkkkk......']);
  var BACK = HAT.concat(['..HhhhhhhhhhhH..', '....kkkkkkkk....', '...kkkkkkkkkk...', '...kkkkkkkkkk...', '...kkkkkkkkkk...', '..kkkkkkkkkkkk..', '.kkkkkkkkkkkkkk.', '.kk.kkkkkkkk.kk.', '....kkkkkkkk....', '....kkkkkkkk....', '.....kkkkkk.....']);
  function frames(body, feetA, feetB) { return [sprite(body.concat([feetA, '................']), PAL), sprite(body.concat([feetB, '................']), PAL)]; }
  var PENGUIN = {
    down: frames(FRONT, '.....oo..oo.....', '....oo....oo....'),
    up: frames(BACK, '.....oo..oo.....', '....oo....oo....'),
    right: frames(SIDE, '.....oo.oo......', '....oo...oo.....')
  };
  PENGUIN.left = PENGUIN.right.map(mirror);

  /* ---------- trees, bushes and buildings (drawn once into small canvases) ---------- */
  function treeRound(fruit) {
    var c = cv(26, 32), g = c.getContext('2d');
    R(g, 11, 20, 4, 11, '#7A4E2D'); R(g, 11, 20, 1, 11, '#94613A');
    circ(g, 13, 13, 10, '#25773A'); circ(g, 12, 12, 9, '#2E8B3E'); circ(g, 11, 10, 7, '#3FA34D'); circ(g, 9, 8, 3, '#62BE5E');
    if (fruit) [[7, 13], [15, 9], [17, 15], [11, 17], [12, 6]].forEach(function (p) { R(g, p[0], p[1], 2, 2, fruit); R(g, p[0], p[1], 1, 1, '#FFE0B0'); });
    return c;
  }
  function treePine() {
    var c = cv(22, 34), g = c.getContext('2d');
    R(g, 10, 26, 3, 7, '#6E452A');
    for (var i = 0; i < 26; i++) { var w = Math.floor(2 + (i % 9) * 1.05 + i * .32); R(g, 11 - w, 2 + i, 2 * w + 1, 1, i % 9 < 2 ? '#3C9C55' : '#24744A'); }
    for (i = 4; i < 26; i += 9) R(g, 8, i + 2, 3, 1, '#57B56A');
    return c;
  }
  function bush(flower) {
    var c = cv(18, 13), g = c.getContext('2d');
    circ(g, 6, 7, 5, '#2E8B3E'); circ(g, 11, 7, 5, '#2E8B3E'); circ(g, 8, 5, 4, '#3FA34D'); circ(g, 6, 4, 2, '#62BE5E');
    if (flower) [[4, 6], [9, 3], [12, 8], [7, 9]].forEach(function (p) { R(g, p[0], p[1], 2, 2, flower); });
    return c;
  }
  function house() {
    var c = cv(84, 76), g = c.getContext('2d');
    R(g, 62, 4, 7, 16, '#8E5A3C'); R(g, 61, 3, 9, 3, '#6E452A');
    R(g, 8, 34, 68, 40, '#F1E2C4');
    for (var y = 38; y < 72; y += 5) R(g, 8, y, 68, 1, '#E2CFA8');
    R(g, 8, 70, 68, 4, '#B98C5A');
    for (var i = 0; i < 30; i++) { var w = Math.min(84, 26 + i * 2); R(g, 42 - w / 2, 8 + i, w, 1, (Math.floor(i / 4) % 2) ? '#B84B2A' : '#C9592F'); }
    R(g, 0, 37, 84, 2, '#8F3A20');
    R(g, 35, 50, 14, 24, '#5E3B22'); R(g, 37, 52, 10, 22, '#7A4E2D'); R(g, 44, 62, 2, 2, '#EBC45E');
    [14, 56].forEach(function (x) { R(g, x - 1, 45, 16, 13, '#7A4E2D'); R(g, x, 46, 14, 11, '#9FD8F5'); R(g, x + 6, 46, 2, 11, '#7A4E2D'); R(g, x, 51, 14, 1, '#7A4E2D'); R(g, x + 1, 47, 3, 2, '#E6F7FF'); R(g, x - 1, 58, 16, 3, '#8E5A3C'); [x + 1, x + 6, x + 11].forEach(function (f, k) { R(g, f, 56, 3, 2, ['#FF6B8A', '#FFD84D', '#F25C9B'][k]); }); });
    R(g, 30, 74, 24, 2, '#C9A27A');
    return c;
  }
  function barn() {
    var c = cv(84, 80), g = c.getContext('2d');
    for (var i = 0; i < 30; i++) { var w = i < 12 ? 30 + i * 3.5 : 72 + (i - 12) * .7; R(g, Math.round(42 - w / 2), 4 + i, Math.round(w), 1, (Math.floor(i / 3) % 2) ? '#6E2A22' : '#7E3128'); }
    R(g, 6, 34, 72, 44, '#B3392F');
    for (var x = 10; x < 78; x += 6) R(g, x, 34, 1, 44, '#9C2F27');
    R(g, 6, 34, 72, 2, '#F6F2E7'); R(g, 6, 76, 72, 2, '#7A2620');
    R(g, 34, 14, 16, 12, '#F6F2E7'); R(g, 36, 16, 12, 8, '#5E2A1E'); R(g, 36, 19, 12, 2, '#E9C46A');
    R(g, 26, 46, 32, 32, '#F6F2E7'); R(g, 28, 48, 28, 30, '#8A2B23');
    for (i = 0; i < 28; i++) { R(g, 28 + i, 48 + Math.round(i * 30 / 28), 2, 2, '#F6F2E7'); R(g, 54 - i, 48 + Math.round(i * 30 / 28), 2, 2, '#F6F2E7'); }
    R(g, 41, 48, 2, 30, '#F6F2E7');
    return c;
  }
  function shop() {
    var c = cv(68, 60), g = c.getContext('2d');
    R(g, 6, 14, 3, 44, '#6E452A'); R(g, 59, 14, 3, 44, '#6E452A');
    R(g, 2, 10, 64, 5, '#7A4E2D');
    for (var i = 0; i < 8; i++) { R(g, 2 + i * 8, 15, 8, 10, i % 2 ? '#F6F2E7' : '#1A7D3D'); circ(g, 6 + i * 8, 25, 3, i % 2 ? '#F6F2E7' : '#1A7D3D'); }
    R(g, 4, 36, 60, 20, '#A9744A'); R(g, 4, 36, 60, 3, '#C48E5E');
    for (var x = 8; x < 64; x += 8) R(g, x, 39, 1, 17, '#8E5E38');
    [[8, '#F28C28'], [22, '#E0412F'], [36, '#F2C230'], [50, '#6CC24A']].forEach(function (b) {
      R(g, b[0], 28, 12, 8, '#8E5E38'); R(g, b[0] + 1, 29, 10, 3, '#6E452A');
      for (var k = 0; k < 4; k++) R(g, b[0] + 1 + k * 3, 27, 2, 3, b[1]);
    });
    R(g, 24, 0, 20, 10, '#B98C5A'); R(g, 25, 1, 18, 8, '#E9D2A6'); circ(g, 34, 5, 2, '#3FA34D'); R(g, 33, 6, 2, 3, '#2E8B3E');
    return c;
  }
  function board() {
    var c = cv(36, 40), g = c.getContext('2d');
    R(g, 5, 16, 3, 24, '#6E452A'); R(g, 28, 16, 3, 24, '#6E452A');
    R(g, 1, 3, 34, 22, '#6E452A'); R(g, 2, 4, 32, 20, '#B98C5A');
    R(g, 5, 7, 9, 11, '#F6F2E7'); R(g, 6, 9, 7, 1, '#9AA'); R(g, 6, 12, 5, 1, '#9AA');
    R(g, 16, 6, 8, 9, '#FFF1C2'); R(g, 25, 8, 7, 12, '#E7F3FF');
    R(g, 17, 16, 6, 2, '#E0A100'); R(g, 18, 18, 4, 2, '#FFC531'); R(g, 16, 14, 8, 3, '#FFC531'); R(g, 19, 20, 2, 2, '#E0A100');
    R(g, 0, 1, 36, 3, '#8E5A3C');
    return c;
  }
  function signpost() {
    var c = cv(20, 24), g = c.getContext('2d');
    R(g, 9, 9, 3, 15, '#6E452A'); R(g, 1, 1, 18, 10, '#6E452A'); R(g, 2, 2, 16, 8, '#C99A65'); R(g, 4, 4, 12, 1, '#8E5E38'); R(g, 4, 7, 9, 1, '#8E5E38');
    return c;
  }
  function lamp() {
    var c = cv(10, 30), g = c.getContext('2d');
    R(g, 4, 8, 2, 21, '#3B3F46'); R(g, 2, 28, 6, 2, '#3B3F46'); R(g, 1, 1, 8, 8, '#3B3F46'); R(g, 2, 2, 6, 6, '#FFE59A'); R(g, 3, 3, 2, 2, '#FFF7D6');
    return c;
  }
  function well() {
    var c = cv(30, 32), g = c.getContext('2d');
    R(g, 5, 2, 20, 4, '#8F3A20'); R(g, 3, 5, 24, 2, '#6E2A22'); R(g, 6, 7, 2, 13, '#6E452A'); R(g, 22, 7, 2, 13, '#6E452A'); R(g, 8, 10, 14, 1, '#6E452A'); R(g, 14, 10, 2, 6, '#9A6A40');
    oval(g, 15, 24, 12, 7, '#8A8F99'); oval(g, 15, 23, 10, 5, '#A7ADB6'); oval(g, 15, 22, 7, 3, '#2D6C9A');
    for (var x = 5; x < 26; x += 5) R(g, x, 26, 3, 2, '#767B85');
    return c;
  }

  var PROPS = { round: treeRound(), apple: treeRound('#E0412F'), orange: treeRound('#F28C28'), pine: treePine(), bush: bush(), bushF: bush('#FF6B8A'), bushY: bush('#FFD84D'), house: house(), barn: barn(), shop: shop(), board: board(), sign: signpost(), lamp: lamp(), well: well() };

  /* ---------- the map ---------- */
  var blocked = new Uint8Array(GW * GH), reserved = new Uint8Array(GW * GH);
  function mark(grid, x, y, w, h, v) {
    var x0 = Math.max(0, Math.floor(x / C8)), y0 = Math.max(0, Math.floor(y / C8)), x1 = Math.min(GW - 1, Math.floor((x + w - 1) / C8)), y1 = Math.min(GH - 1, Math.floor((y + h - 1) / C8));
    for (var j = y0; j <= y1; j++) for (var i = x0; i <= x1; i++) grid[j * GW + i] = v == null ? 1 : v;
  }
  function isBlockedPx(x, y) { var i = Math.floor(x / C8), j = Math.floor(y / C8); if (i < 0 || j < 0 || i >= GW || j >= GH) return true; return blocked[j * GW + i] === 1; }

  var ROADS = [[2 * T, 13 * T, 54 * T, 2 * T], [2 * T, 29 * T, 54 * T, 2 * T], [28 * T, 2 * T, 2 * T, 41 * T]];
  var RIVER = { y: 40 * T, h: 2 * T }, BRIDGE = { x: 27 * T + 8, w: 3 * T };
  var POND = { x: 10 * T, y: 22 * T, rx: 54, ry: 36 };
  var FIELD_POS = [[5, 3, 'bottom'], [16, 3, 'bottom'], [33, 3, 'bottom'], [45, 3, 'bottom'], [5, 32, 'top'], [16, 32, 'top']];
  var FIELDS = FIELD_POS.map(function (p, n) {
    var fx = p[0] * T, fy = p[1] * T, fw = 9 * T, fh = 8 * T, gate = p[2], plots = [];
    for (var r = 0; r < 3; r++) for (var c2 = 0; c2 < 4; c2++) plots.push({ x: fx + 10 + c2 * 32, y: fy + 18 + r * 32, w: 28, h: 28 });
    return { area: n, x: fx, y: fy, w: fw, h: fh, gate: gate, plots: plots, sign: { x: fx + fw / 2 + 30, y: gate === 'bottom' ? fy + fh + 14 : fy - 2 } };
  });
  var SPOTS = {
    house: { x: 19 * T + 4, y: 16 * T, w: 84, h: 76 },
    board: { x: 25 * T + 8, y: 17 * T + 4, w: 36, h: 40 },
    shop: { x: 31 * T, y: 16 * T + 8, w: 68, h: 60 },
    barn: { x: 37 * T, y: 16 * T, w: 84, h: 80 },
    pen: { x: 43 * T + 8, y: 16 * T + 8, w: 11 * T, h: 11 * T },
    well: { x: 40 * T, y: 33 * T, w: 30, h: 32 }
  };
  var spawn = { x: SPOTS.house.x + 42, y: SPOTS.house.y + 92 };

  /* collision */
  mark(blocked, 0, 0, PW, 2 * T); mark(blocked, 0, PH - 2 * T, PW, 2 * T); mark(blocked, 0, 0, 2 * T, PH); mark(blocked, PW - 2 * T, 0, 2 * T, PH);
  mark(blocked, 0, RIVER.y, PW, RIVER.h); mark(blocked, BRIDGE.x, RIVER.y, BRIDGE.w, RIVER.h, 0);
  for (var j = 0; j < GH; j++) for (var i = 0; i < GW; i++) { var dx = (i * C8 + 4 - POND.x) / POND.rx, dy = (j * C8 + 4 - POND.y) / POND.ry; if (dx * dx + dy * dy < 1) blocked[j * GW + i] = 1; }
  FIELDS.forEach(function (f) {
    var gx = f.x + f.w / 2 - 16;
    mark(blocked, f.x, f.y, f.w, C8); mark(blocked, f.x, f.y + f.h - C8, f.w, C8); mark(blocked, f.x, f.y, C8, f.h); mark(blocked, f.x + f.w - C8, f.y, C8, f.h);
    mark(blocked, gx, f.gate === 'bottom' ? f.y + f.h - C8 : f.y, 32, C8, 0);
    mark(blocked, f.sign.x - 2, f.sign.y - 6, 6, 6);
  });
  var H = SPOTS.house; mark(blocked, H.x + 6, H.y + 30, H.w - 12, H.h - 34);
  var B = SPOTS.barn; mark(blocked, B.x + 6, B.y + 26, B.w - 12, B.h - 30);
  var S = SPOTS.shop; mark(blocked, S.x + 4, S.y + 34, S.w - 8, S.h - 36);
  var BD = SPOTS.board; mark(blocked, BD.x + 4, BD.y + 32, 6, 8); mark(blocked, BD.x + 27, BD.y + 32, 6, 8);
  var WL = SPOTS.well; mark(blocked, WL.x + 3, WL.y + 18, 24, 12);
  var P = SPOTS.pen; mark(blocked, P.x, P.y, P.w, 6); mark(blocked, P.x, P.y + P.h - 6, P.w, 6); mark(blocked, P.x + P.w - 6, P.y, 6, P.h); mark(blocked, P.x, P.y, 6, P.h);
  P.gate = { x: P.x, y: P.y + P.h - 56, h: 32 }; mark(blocked, P.x, P.gate.y, 8, P.gate.h, 0);

  /* places trees and flowers may not go */
  ROADS.forEach(function (r) { mark(reserved, r[0] - T, r[1] - T, r[2] + 2 * T, r[3] + 2 * T); });
  FIELDS.forEach(function (f) { mark(reserved, f.x - T, f.y - T, f.w + 2 * T, f.h + 3 * T); });
  Object.keys(SPOTS).forEach(function (k) { var s = SPOTS[k]; mark(reserved, s.x - T, s.y - T / 2, s.w + 2 * T, s.h + 2 * T); });
  mark(reserved, spawn.x - 2 * T, spawn.y - T, 4 * T, 3 * T);
  mark(reserved, 0, RIVER.y - 8, PW, RIVER.h + 16);
  for (j = 0; j < GH; j++) for (i = 0; i < GW; i++) { dx = (i * C8 + 4 - POND.x) / (POND.rx + 14); dy = (j * C8 + 4 - POND.y) / (POND.ry + 14); if (dx * dx + dy * dy < 1) reserved[j * GW + i] = 1; }
  function freeArea(x, y, w, h) {
    for (var yy = y; yy < y + h; yy += C8) for (var xx = x; xx < x + w; xx += C8) { var i2 = Math.floor(xx / C8), j2 = Math.floor(yy / C8); if (i2 < 0 || j2 < 0 || i2 >= GW || j2 >= GH || reserved[j2 * GW + i2] || blocked[j2 * GW + i2]) return false; }
    return true;
  }

  var props = [];
  function addProp(kind, x, y, block) { props.push({ kind: kind, img: PROPS[kind], x: x, y: y }); if (block) mark(blocked, x - block[0] / 2, y - block[1], block[0], block[1]); }
  addProp('house', H.x + 42, H.y + H.h);
  addProp('barn', B.x + 42, B.y + B.h);
  addProp('shop', S.x + 34, S.y + S.h);
  addProp('board', BD.x + 18, BD.y + BD.h);
  addProp('well', WL.x + 15, WL.y + WL.h);
  FIELDS.forEach(function (f) { props.push({ kind: 'sign', img: PROPS.sign, x: f.sign.x, y: f.sign.y + 2, field: f.area }); });
  [[27 * T + 4, 12 * T + 8], [30 * T + 12, 12 * T + 8], [27 * T + 4, 28 * T + 8], [30 * T + 12, 28 * T + 8]].forEach(function (p) { addProp('lamp', p[0], p[1], [6, 4]); });
  // a ring of trees around the edge, then trees and bushes scattered on free grass
  var rand = rng(20261211);
  for (var x = 8; x < PW; x += 20 + Math.floor(rand() * 8)) { addProp(rand() < .3 ? 'pine' : 'round', x, 2 * T - 2); addProp(rand() < .3 ? 'pine' : 'round', x + 6, PH - 4); }
  for (var y = 3 * T; y < PH - 2 * T; y += 20 + Math.floor(rand() * 8)) { addProp(rand() < .3 ? 'pine' : 'round', 12, y); addProp(rand() < .3 ? 'pine' : 'round', PW - 12, y); }
  var placed = [];
  for (var k = 0; k < 900 && placed.length < 46; k++) {
    var tx = 3 * T + rand() * (PW - 6 * T), ty = 3 * T + rand() * (PH - 6 * T);
    if (!freeArea(tx - 12, ty - 10, 24, 12)) continue;
    if (placed.some(function (q) { return Math.abs(q[0] - tx) < 30 && Math.abs(q[1] - ty) < 26; })) continue;
    placed.push([tx, ty]);
    var kinds = ['round', 'round', 'pine', 'apple', 'orange', 'bush', 'bushF', 'bushY'], kind = kinds[Math.floor(rand() * kinds.length)];
    tx = Math.round(tx); ty = Math.round(ty);
    addProp(kind, tx, ty, kind.indexOf('bush') === 0 ? [14, 6] : [8, 6]);
    mark(reserved, tx - 16, ty - 16, 32, 24);
  }

  /* ---------- the ground, drawn once ---------- */
  var world = cv(PW, PH), g = world.getContext('2d');
  R(g, 0, 0, PW, PH, '#6DBE4B');
  for (k = 0; k < 2600; k++) { var gx2 = Math.floor(rand() * PW), gy2 = Math.floor(rand() * PH); R(g, gx2, gy2, 2, 1, rand() < .5 ? '#62B142' : '#7DCB58'); }
  for (k = 0; k < 420; k++) { gx2 = Math.floor(rand() * PW); gy2 = Math.floor(rand() * PH); R(g, gx2, gy2, 1, 3, '#57A63B'); R(g, gx2 + 2, gy2 + 1, 1, 2, '#57A63B'); }
  // roads
  ROADS.forEach(function (r) {
    R(g, r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2, '#B5855A'); R(g, r[0], r[1], r[2], r[3], '#D2A574');
    for (var n = 0; n < r[2] * r[3] / 90; n++) R(g, r[0] + Math.floor(rand() * r[2]), r[1] + Math.floor(rand() * r[3]), 2, 1, rand() < .5 ? '#C4966A' : '#DDB485');
  });
  // river, bridge and pond
  R(g, 0, RIVER.y - 3, PW, RIVER.h + 6, '#C9B07A'); R(g, 0, RIVER.y, PW, RIVER.h, '#3FA9E0'); R(g, 0, RIVER.y, PW, 3, '#2D86C0');
  R(g, BRIDGE.x - 2, RIVER.y - 6, BRIDGE.w + 4, RIVER.h + 12, '#6E452A');
  for (y = RIVER.y - 5; y < RIVER.y + RIVER.h + 5; y += 4) R(g, BRIDGE.x, y, BRIDGE.w, 3, '#B98C5A');
  R(g, BRIDGE.x - 3, RIVER.y - 6, 3, RIVER.h + 12, '#5E3B22'); R(g, BRIDGE.x + BRIDGE.w, RIVER.y - 6, 3, RIVER.h + 12, '#5E3B22');
  oval(g, POND.x, POND.y, POND.rx + 4, POND.ry + 4, '#C9B07A'); oval(g, POND.x, POND.y, POND.rx, POND.ry, '#2D86C0'); oval(g, POND.x + 2, POND.y + 2, POND.rx - 4, POND.ry - 4, '#3FA9E0');
  [[POND.x - 30, POND.y - 12], [POND.x + 22, POND.y + 10], [POND.x - 6, POND.y + 18]].forEach(function (p) { circ(g, p[0], p[1], 4, '#3E9B4A'); R(g, p[0] - 1, p[1] - 1, 2, 2, '#F7A1C4'); });
  // fields and their fences
  function fenceH(x0, yy, w) { R(g, x0, yy + 2, w, 2, '#9A6A40'); R(g, x0, yy + 6, w, 2, '#9A6A40'); for (var xx = x0; xx < x0 + w; xx += 8) { R(g, xx, yy, 3, 10, '#7A4E2D'); R(g, xx, yy, 3, 1, '#A87A4D'); } }
  function fenceV(xx, y0, h) { R(g, xx + 1, y0, 2, h, '#9A6A40'); for (var yy = y0; yy < y0 + h; yy += 8) { R(g, xx, yy, 4, 5, '#7A4E2D'); R(g, xx, yy, 4, 1, '#A87A4D'); } }
  FIELDS.forEach(function (f) {
    R(g, f.x + 4, f.y + 4, f.w - 8, f.h - 8, '#64B444');
    var gx = f.x + f.w / 2 - 16;
    if (f.gate === 'bottom') { fenceH(f.x, f.y, f.w); fenceH(f.x, f.y + f.h - 10, gx - f.x); fenceH(gx + 32, f.y + f.h - 10, f.x + f.w - gx - 32); R(g, gx, f.y + f.h - 8, 32, 8, '#C99A65'); }
    else { fenceH(f.x, f.y + f.h - 10, f.w); fenceH(f.x, f.y, gx - f.x); fenceH(gx + 32, f.y, f.x + f.w - gx - 32); R(g, gx, f.y, 32, 8, '#C99A65'); }
    fenceV(f.x, f.y, f.h - 2); fenceV(f.x + f.w - 4, f.y, f.h - 2);
    // a short path from the gate to the road
    if (f.gate === 'bottom') R(g, gx + 4, f.y + f.h, 24, 13 * T - f.y - f.h, '#D2A574'); else R(g, gx + 4, 31 * T, 24, f.y - 31 * T, '#D2A574');
  });
  // the animal pen
  R(g, P.x + 4, P.y + 4, P.w - 8, P.h - 8, '#A9C85A');
  for (k = 0; k < 160; k++) R(g, P.x + 6 + Math.floor(rand() * (P.w - 12)), P.y + 6 + Math.floor(rand() * (P.h - 12)), 3, 1, rand() < .5 ? '#C9C46A' : '#93B64C');
  R(g, P.x + 12, P.y + P.h - 28, 26, 10, '#8E5E38'); R(g, P.x + 13, P.y + P.h - 27, 24, 4, '#E9C46A');
  R(g, P.x + P.w - 40, P.y + 14, 24, 8, '#8A8F99'); R(g, P.x + P.w - 39, P.y + 15, 22, 4, '#3FA9E0');
  fenceH(P.x, P.y, P.w); fenceH(P.x, P.y + P.h - 10, P.w); fenceV(P.x + P.w - 4, P.y, P.h); fenceV(P.x, P.y, P.gate.y - P.y); fenceV(P.x, P.gate.y + P.gate.h, P.y + P.h - P.gate.y - P.gate.h);
  R(g, SPOTS.barn.x + SPOTS.barn.w - 2, P.gate.y + 4, P.x - SPOTS.barn.x - SPOTS.barn.w + 4, 24, '#D2A574');
  // paths to the house, board, shop and barn
  R(g, H.x + 34, H.y + H.h - 2, 16, 13 * T + 0 > 0 ? 29 * T - H.y - H.h + 2 : 0, '#D2A574');
  R(g, H.x + 50, H.y + H.h + 4, 28 * T - H.x - 50, 14, '#D2A574');
  R(g, S.x + 10, S.y + S.h - 2, 48, 6, '#D2A574'); R(g, B.x + 28, B.y + B.h - 2, 28, 29 * T - B.y - B.h + 2, '#D2A574');
  // flowers and pebbles on free grass
  for (k = 0; k < 520; k++) {
    var fx2 = Math.floor(3 * T + rand() * (PW - 6 * T)), fy2 = Math.floor(3 * T + rand() * (PH - 6 * T));
    if (!freeArea(fx2, fy2, 4, 4)) continue;
    var col = ['#FFFFFF', '#FFD84D', '#FF8FB1', '#B9A6FF', '#FFFFFF'][Math.floor(rand() * 5)];
    if (rand() < .18) { R(g, fx2, fy2, 3, 2, '#A9AFB8'); R(g, fx2, fy2, 2, 1, '#C9CED6'); }
    else { R(g, fx2, fy2 + 1, 1, 2, '#3E8E2E'); R(g, fx2 - 1, fy2, 3, 1, col); R(g, fx2, fy2 - 1, 1, 3, col); R(g, fx2, fy2, 1, 1, '#F2A900'); }
  }

  /* water tiles for the sparkle animation */
  var water = [];
  for (x = 0; x < PW; x += 12) water.push([x, RIVER.y + 6 + (x % 24 ? 10 : 0)]);
  for (k = 0; k < 14; k++) water.push([POND.x - 36 + (k * 37) % 72, POND.y - 20 + (k * 23) % 40]);

  /* ---------- drawing helpers used every frame ---------- */
  var CROP_ART = {
    bokchoy: function (c, x, y) { circ(c, x, y - 3, 3, '#5DB54A'); R(c, x - 1, y - 3, 2, 3, '#E8F5D0'); R(c, x - 3, y - 6, 2, 2, '#7CCB5B'); R(c, x + 2, y - 6, 2, 2, '#7CCB5B'); },
    corn: function (c, x, y) { R(c, x, y - 11, 1, 11, '#4E9A34'); R(c, x - 3, y - 6, 3, 1, '#5DB54A'); R(c, x + 1, y - 8, 3, 1, '#5DB54A'); R(c, x + 1, y - 10, 2, 4, '#F2C230'); R(c, x + 1, y - 10, 1, 4, '#FFE07A'); R(c, x, y - 12, 1, 2, '#C9A040'); },
    tomato: function (c, x, y) { circ(c, x, y - 4, 4, '#3E8E2E'); R(c, x - 3, y - 5, 2, 2, '#E0412F'); R(c, x + 1, y - 3, 2, 2, '#E0412F'); R(c, x, y - 8, 2, 2, '#E0412F'); R(c, x + 1, y - 8, 1, 1, '#FF9A8A'); },
    pumpkin: function (c, x, y) { R(c, x - 4, y - 2, 2, 2, '#3E8E2E'); oval(c, x, y - 3, 4, 3, '#F28C28'); R(c, x - 1, y - 6, 1, 6, '#D8701A'); R(c, x + 1, y - 6, 1, 6, '#D8701A'); R(c, x, y - 7, 1, 2, '#4E7A2A'); },
    watermelon: function (c, x, y) { oval(c, x, y - 3, 5, 3, '#2F8F3A'); R(c, x - 3, y - 5, 1, 5, '#6CC24A'); R(c, x, y - 6, 1, 6, '#6CC24A'); R(c, x + 3, y - 5, 1, 4, '#6CC24A'); R(c, x - 2, y - 5, 1, 1, '#B9F0A0'); },
    rice: function (c, x, y) { [-2, 0, 2].forEach(function (d) { R(c, x + d, y - 9, 1, 9, '#B79A2E'); R(c, x + d + 1, y - 10, 1, 3, '#E9C445'); R(c, x + d - 1, y - 8, 1, 2, '#E9C445'); }); }
  };
  function drawCrop(c, kind, stage, x, y) {
    // four plants per plot; x, y = plot top-left
    var spots = [[x + 8, y + 12], [x + 20, y + 12], [x + 8, y + 24], [x + 20, y + 24]];
    spots.forEach(function (p) {
      var px = p[0], py = p[1];
      if (stage === 0) { R(c, px - 1, py - 2, 2, 2, '#4A2A16'); R(c, px - 2, py - 1, 1, 1, '#C9A06A'); }
      else if (stage === 1) { R(c, px, py - 3, 1, 3, '#3E8E2E'); R(c, px - 2, py - 4, 2, 1, '#5DB54A'); R(c, px + 1, py - 4, 2, 1, '#5DB54A'); }
      else if (stage === 2) { R(c, px, py - 5, 1, 5, '#3E8E2E'); R(c, px - 3, py - 5, 3, 2, '#5DB54A'); R(c, px + 1, py - 6, 3, 2, '#5DB54A'); R(c, px - 2, py - 3, 2, 1, '#7CCB5B'); }
      else (CROP_ART[kind] || CROP_ART.bokchoy)(c, px, py);
    });
  }
  function drawPlot(c, p, state) {
    // state: 'locked' | 'forsale' | 'soil'
    if (state === 'soil') {
      R(c, p.x, p.y, p.w, p.h, '#5E3720'); R(c, p.x + 1, p.y + 1, p.w - 2, p.h - 2, '#7E4E2E');
      for (var i = 0; i < 4; i++) R(c, p.x + 3, p.y + 6 + i * 6, p.w - 6, 1, '#6B4026');
      R(c, p.x + 5, p.y + 3, 1, 1, '#94603A'); R(c, p.x + 19, p.y + 15, 1, 1, '#94603A'); R(c, p.x + 11, p.y + 21, 1, 1, '#94603A');
    } else if (state === 'forsale') {
      R(c, p.x, p.y, p.w, 1, '#4E9A34'); R(c, p.x, p.y + p.h - 1, p.w, 1, '#4E9A34'); R(c, p.x, p.y, 1, p.h, '#4E9A34'); R(c, p.x + p.w - 1, p.y, 1, p.h, '#4E9A34');
      R(c, p.x + 6, p.y + 8, 1, 3, '#4E9A34'); R(c, p.x + 18, p.y + 17, 1, 3, '#4E9A34'); R(c, p.x + 12, p.y + 4, 1, 2, '#4E9A34');
      R(c, p.x + p.w - 8, p.y + p.h - 12, 1, 9, '#7A4E2D'); R(c, p.x + p.w - 12, p.y + p.h - 14, 9, 5, '#F6F2E7'); R(c, p.x + p.w - 11, p.y + p.h - 12, 7, 1, '#B4232C');
    } else {
      R(c, p.x + 4, p.y + 6, 3, 1, '#4E9A34'); R(c, p.x + 16, p.y + 12, 3, 1, '#4E9A34'); R(c, p.x + 9, p.y + 20, 3, 1, '#4E9A34');
      R(c, p.x + 20, p.y + 4, 2, 4, '#5AA83C'); R(c, p.x + 5, p.y + 15, 2, 4, '#5AA83C');
    }
  }
  function drawWilt(c, p) { R(c, p.x + p.w - 7, p.y + 2, 5, 6, '#4FA3FF'); R(c, p.x + p.w - 6, p.y + 1, 3, 1, '#4FA3FF'); }

  /* animals face right; x, y = the ground point under them; f = walking frame */
  var ANIMAL_ART = {
    chicken: function (c, x, y, f) { R(c, x - 2, y - 3, 1, 3 - f, '#F29A2E'); R(c, x + 1, y - 3, 1, 2 + f, '#F29A2E'); oval(c, x - 1, y - 6, 4, 3, '#F5F1E6'); R(c, x - 6, y - 9, 2, 3, '#E4DED0'); R(c, x - 4, y - 5, 6, 1, '#DDD6C6'); circ(c, x + 3, y - 10, 2, '#F5F1E6'); R(c, x + 3, y - 13, 2, 2, '#D8342C'); R(c, x + 6, y - 10, 2, 1, '#F29A2E'); R(c, x + 4, y - 11, 1, 1, '#111'); },
    duck: function (c, x, y, f) { R(c, x - 2, y - 2, 2, 2 - f, '#F29A2E'); R(c, x + 1, y - 2, 2, 1 + f, '#F29A2E'); oval(c, x - 1, y - 5, 5, 3, '#B07A4F'); R(c, x - 3, y - 6, 5, 2, '#8C5E3A'); R(c, x + 2, y - 5, 2, 2, '#F6F2E7'); circ(c, x + 4, y - 10, 2, '#2E7D4F'); R(c, x + 3, y - 8, 3, 1, '#F6F2E7'); R(c, x + 6, y - 10, 3, 2, '#F2A03A'); R(c, x + 4, y - 11, 1, 1, '#111'); },
    pig: function (c, x, y, f) { [[-6, f], [-3, 1 - f], [2, f], [5, 1 - f]].forEach(function (l) { R(c, x + l[0], y - 3, 2, 3 - l[1], '#E07F90'); }); oval(c, x - 1, y - 6, 7, 4, '#F4A7B4'); R(c, x - 5, y - 9, 6, 1, '#F8C2CB'); circ(c, x + 6, y - 7, 3, '#F4A7B4'); R(c, x + 9, y - 8, 2, 3, '#E07F90'); R(c, x + 10, y - 7, 1, 1, '#9C4656'); R(c, x + 5, y - 11, 2, 2, '#E07F90'); R(c, x + 7, y - 8, 1, 1, '#111'); R(c, x - 8, y - 8, 1, 2, '#E07F90'); },
    sheep: function (c, x, y, f) { [[-4, f], [-1, 1 - f], [2, f], [4, 1 - f]].forEach(function (l) { R(c, x + l[0], y - 3, 1, 3 - l[1], '#2B2B2B'); }); circ(c, x - 3, y - 7, 3, '#EDEAE2'); circ(c, x + 1, y - 8, 3, '#F7F5EF'); circ(c, x - 1, y - 5, 4, '#F7F5EF'); circ(c, x + 2, y - 5, 3, '#EDEAE2'); oval(c, x + 6, y - 8, 2, 3, '#2B2B2B'); R(c, x + 7, y - 9, 1, 1, '#F6F2E7'); R(c, x + 4, y - 10, 2, 1, '#2B2B2B'); },
    cow: function (c, x, y, f) { [[-6, f], [-3, 1 - f], [2, f], [4, 1 - f]].forEach(function (l) { R(c, x + l[0], y - 4, 2, 4 - l[1], '#F5F3EE'); R(c, x + l[0], y - 1, 2, 1, '#2B2B2B'); }); R(c, x - 7, y - 11, 14, 7, '#F5F3EE'); R(c, x - 5, y - 10, 4, 3, '#2B2B2B'); R(c, x + 1, y - 8, 4, 2, '#2B2B2B'); R(c, x - 2, y - 11, 3, 1, '#2B2B2B'); R(c, x - 8, y - 11, 1, 5, '#BFB9AE'); R(c, x - 9, y - 7, 2, 2, '#2B2B2B'); R(c, x + 6, y - 14, 5, 6, '#F5F3EE'); R(c, x + 8, y - 10, 4, 3, '#F2B7BF'); R(c, x + 6, y - 15, 1, 1, '#E8D9A8'); R(c, x + 10, y - 15, 1, 1, '#E8D9A8'); R(c, x + 8, y - 13, 1, 1, '#111'); R(c, x + 5, y - 13, 1, 2, '#2B2B2B'); }
  };
  function drawAnimal(c, kind, x, y, dir, f) {
    c.save(); c.translate(x, y); if (dir < 0) c.scale(-1, 1);
    oval(c, 0, 0, 6, 2, 'rgba(0,0,0,.18)');
    (ANIMAL_ART[kind] || ANIMAL_ART.chicken)(c, 0, 0, f);
    c.restore();
  }
  function drawPenguin(c, x, y, dir, f) {
    var img = (PENGUIN[dir] || PENGUIN.down)[f ? 1 : 0];
    oval(c, x, y - 1, 6, 2, 'rgba(0,0,0,.2)');
    c.drawImage(img, Math.round(x - 8), Math.round(y - 16 - (f ? 1 : 0)));
  }
  function drawProp(c, pr) { c.drawImage(pr.img, Math.round(pr.x - pr.img.width / 2), Math.round(pr.y - pr.img.height)); }
  function drawSparkles(c, t, vx, vy, vw, vh) {
    c.fillStyle = 'rgba(220,245,255,.85)';
    for (var n = 0; n < water.length; n++) {
      var w2 = water[n], ph = (t * .9 + n * .37) % 3;
      if (ph > 1.2 || w2[0] < vx - 8 || w2[0] > vx + vw || w2[1] < vy - 8 || w2[1] > vy + vh) continue;
      c.fillRect(w2[0] + Math.round(ph * 4), w2[1], 4 - Math.round(ph * 2), 1);
    }
  }
  /* a small icon of a crop or an animal product, for menus */
  function icon(kind, what) {
    var c = cv(32, 32), x = c.getContext('2d');
    if (what === 'animal') drawAnimal(x, kind, 15, 26, 1, 0);
    else if (what === 'seedbag') { R(x, 9, 8, 14, 18, '#C99A65'); R(x, 10, 9, 12, 16, '#E9D2A6'); R(x, 9, 6, 14, 3, '#8E5E38'); (CROP_ART[kind] || CROP_ART.bokchoy)(x, 16, 22); }
    else { x.save(); x.translate(2, 2); (CROP_ART[kind] || CROP_ART.bokchoy)(x, 14, 24); x.restore(); }
    return c;
  }

  window.FarmArt = {
    T: T, PW: PW, PH: PH, C8: C8, GW: GW, GH: GH, world: world, blocked: blocked, isBlockedPx: isBlockedPx,
    fields: FIELDS, spots: SPOTS, props: props, spawn: spawn,
    drawPlot: drawPlot, drawCrop: drawCrop, drawWilt: drawWilt, drawAnimal: drawAnimal, drawPenguin: drawPenguin, drawProp: drawProp, drawSparkles: drawSparkles,
    icon: icon, oval: oval, rect: R
  };
})();

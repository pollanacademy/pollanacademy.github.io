/* Pollan word farm: the pixel-art world. Everything here is drawn in code (original art, no image files):
   the map layout, the ground (grass, roads, river, fences), the props (trees, buildings) and
   functions that draw crops, animals and the Pollan penguin farmer on any canvas context. */
(function () {
  'use strict';

  var T = 16, MW = 64, MH = 60, PW = MW * T, PH = MH * T, C8 = 8, GW = PW / C8, GH = PH / C8;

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

  /* ---------- costumes ("skins") for the penguin ----------
     Each look is drawn as full rows: the hat rows on top, then the 10 rows of the penguin's head and body
     (the feet rows are added below). Sprites are 16 px wide; tall hats make them taller, and the feet always
     sit on the second-to-last row, so drawPenguin keeps the feet at (x, y). 'farmer' is the PENGUIN above. */
  var SKINS = ['farmer', 'gardener', 'chef', 'merchant', 'scientist', 'explorer', 'knight', 'wizard', 'astronaut', 'king', 'dragon'];
  var SPAL = {};
  Object.keys(PAL).forEach(function (k) { SPAL[k] = PAL[k]; });
  [['y', '#F8DE8C'], ['g', '#3FA34D'], ['G', '#2B7A38'], ['z', '#FF8FB1'], ['W', '#FFFFFF'], ['e', '#D3DAE3'], ['i', '#9AA3AE'], ['r', '#D8343D'],
    ['n', '#8A5A35'], ['N', '#5E3B22'], ['L', '#B07A4C'], ['m', '#9A2F45'], ['M', '#6E1F31'], ['Y', '#F2C230'], ['j', '#C08A12'], ['u', '#8FDCF7'],
    ['U', '#2C6BC4'], ['l', '#EEF3F8'], ['s', '#B8C0CA'], ['S', '#7D8794'], ['t', '#D8C08A'], ['T', '#A88C55'], ['q', '#F1E5BD'], ['v', '#7B4FC4'],
    ['V', '#55328F'], ['a', '#BFE8FA'], ['c', '#FCEBB0'], ['C', '#EBCB72'], ['x', '#E8892B']].forEach(function (p) { SPAL[p[0]] = p[1]; });
  var FEET = { down: ['.....oo..oo.....', '....oo....oo....'], up: ['.....oo..oo.....', '....oo....oo....'], right: ['.....oo.oo......', '....oo...oo.....'] };
  var SKIN_ROWS = {
    gardener: {
      down: ['......hhhh......', '....hhyhhhhh....', '....GGGGGGzG....', 'HhhhhhhhhhhhhhhH',
        '....kkkkkkkk....', '...kkkkkkkkkk...', '...kkwbkkbwkk...', '...kkpkookpkk...',
        '..kkkgwwwwgkkk..', '.kkkkggggggkkkk.', '.kk.kggggggk.kk.', '....kggGGggk....', '....kGGGGGGk....', '.....kkkkkk.....'],
      up: ['......hhhh......', '....hhhhhhhh....', '....GGGGGGGG....', 'HhhhhhhhhhhhhhhH',
        '....kkkkkkkk....', '...kkkkkkkkkk...', '...kkkkkkkkkk...', '...kkkkkkkkkk...',
        '..kkkkkkkkkkkk..', '.kkkkkkkkkkkkkk.', '.kk.gggGGggg.kk.', '....kkgGGgkk....', '....kkkkkkkk....', '.....kkkkkk.....'],
      right: ['......hhhh......', '....hhyhhhhh....', '....GGGGGGzG....', 'HhhhhhhhhhhhhhhH',
        '.....kkkkkk.....', '....kkkkkkkk....', '....kkkkkwbk....', '....kkkkkkkooo..',
        '....kkkkgwwk....', '...kkkkkgggG....', '..gkkKkkgggG....', '...kkKkggggG....', '....kkkGGGG.....', '.....kkkkk......']
    },
    chef: {
      down: ['....eWWeeWWe....', '...eWWWWWWWWe...', '...eWWWWWWWWe...', '....eWWWWWWe....', '....eWWWWWWe....',
        '....eeeeeeee....', '...kkkkkkkkkk...', '...kkwbkkbwkk...', '...kkpkookpkk...',
        '..kkWWWrrWWWkk..', '.kkkWWiWWiWekkk.', '.kk.WWWWWWWe.kk.', '....WWiWWiWe....', '....eWWWWWWe....', '.....kkkkkk.....'],
      up: ['....eWWeeWWe....', '...eWWWWWWWWe...', '...eWWWWWWWWe...', '....eWWWWWWe....', '....eWWWWWWe....',
        '....eeeeeeee....', '...kkkkkkkkkk...', '...kkkkkkkkkk...', '...kkkkkkkkkk...',
        '..kkWWWrrWWWkk..', '.kkkWWWWWWWekkk.', '.kk.WWWWWWWe.kk.', '....WWWWWWWe....', '....eWWWWWWe....', '.....kkkkkk.....'],
      right: ['....eWWeeWWe....', '...eWWWWWWWWe...', '...eWWWWWWWWe...', '....eWWWWWWe....', '....eWWWWWWe....',
        '....eeeeeeee....', '....kkkkkkkk....', '....kkkkkwbk....', '....kkkkkkkooo..',
        '....eWWWWrrW....', '...eWkWWWWWW....', '...eWkWWWiWW....', '...eWkWWWWWW....', '....eWWWiWW.....', '.....kkkkk......']
    },
    merchant: {
      down: ['.....nnnnnn.....', '....nLLnnnnn....', '...NNNNNNNNNN...', '...kkkkkkkkkk...', '...kkwbkkbwkk...', '...kkpkookpkk...',
        '..kkkmwwwwmkkk..', '.kkkmmYwwYmmkkk.', '.kk.mmmwwmmm.kk.', '....mmYwwYmm.N..', '....MMMwwMMMYYj.', '.....kkkkkk.jYj.'],
      up: ['.....nnnnnn.....', '....nnnnnnnn....', '....NnnnnnnN....', '...kkkkkkkkkk...', '...kkkkkkkkkk...', '...kkkkkkkkkk...',
        '..kkmmmmmmmmkk..', '.kkkmmmmmmmmkkk.', '.kk.mmmMMmmm.kk.', '.N..mmmmmmmm....', 'YYj.MMMMMMMM....', 'jYj..kkkkkk.....'],
      right: ['......nnnnn.....', '.....nLnnnnn....', '.....nnnnnnNNN..', '....kkkkkkkk....', '....kkkkkwbk....', '....kkkkkkkooo..',
        '....kkkkmwwk....', '...kmmmmmYwk....', '...kmkmmmmwk....', '..NkmkmmmYwk....', '.YYjMMMMMwk.....', '.jYj.kkkkk......']
    },
    scientist: {
      down: ['.....kkkkkk.....', '....SluSSluS....', '...SSuuSSuuSS...', '...kkwbkkbwkk...', '...kkpkookpkk...',
        '..kkkWUUUUWkkk..', '.kkkWWUUUUWWkkk.', '.kk.WWUUUUWW.kk.', '....WWUUUUWe....', '....WWUUUUWe....', '....eWkkkkWe....'],
      up: ['.....kkkkkk.....', '....kkkkkkkk....', '...SSSSSSSSSS...', '...kkkkkkkkkk...', '...kkkkkkkkkk...',
        '..kkeWWWWWWekk..', '.kkkWWWWWWWWkkk.', '.kk.WWWWWWWW.kk.', '....WeeeeeWe....', '....WWWeWWWe....', '....eWWkkWWe....'],
      right: ['......kkkk......', '.....kkkklu.....', '....SSSSSuuk....', '....kkkkkwbk....', '....kkkkkkkooo..',
        '....kWWWWUUk....', '...eWWWWWUUk....', '...eWkWWWUUk....', '...eWkWWWUUk....', '....eWWWWUk.....', '....eWWkkk......']
    },
    explorer: {
      down: ['.......TT.......', '.....tqtttT.....', '....tqtttttT....', '....nnnnnnnn....', '..TttttttttttT..',
        '....kkkkkkkk....', '...kkkkkkkkkk...', '...kkwbkkbwkk...', '...kkpkookpkk...',
        '..kkkknwwnkkkk..', '.kkkkwnwwnwkkkk.', '.kk.kwnwwnwk.kk.', '....kwNwwNwk....', '....kkwwwwkk....', '.....kkkkkk.....'],
      up: ['.......TT.......', '.....tqtttT.....', '....tqtttttT....', '....nnnnnnnn....', '..TttttttttttT..',
        '....kkkkkkkk....', '...kkkkkkkkkk...', '...kkkkkkkkkk...', '...kkrrrrrrkk...',
        '..kkkNNNNNNkkk..', '.kkkkNNYYNNkkkk.', '.kk.knnnnnnk.kk.', '....knnnnnnk....', '....knNNNNnk....', '.....kkkkkk.....'],
      right: ['.......TT.......', '.....tqtttT.....', '....tqtttttT....', '....nnnnnnnn....', '..TttttttttttT..',
        '.....kkkkkk.....', '....kkkkkkkk....', '....kkkkkwbk....', '.rrrkkkkkkkooo..',
        '.NNNkkkkknwk....', '.nnnkkkknwwk....', '.nYnkKkkwwwk....', '.nnnkKkwwwwk....', '.NNNkkkwwwk.....', '.....kkkkk......']
    },
    knight: {
      down: ['.......rr.......', '......rrrR......', '.....SssssS.....',
        '....SlsssssS....', '...SliiiiiisS...', '...SswbkkbwsS...', '...SspkookpsS...',
        '..kkSllssssSkk..', '.kkkSllssssSYYYY', '.kk.SllssssSYuUY', '....nnnYYnnnYUUY', '....SlsssssSjUUj', '.....kkkkkk..jj.'],
      up: ['.......rr.......', '......Rrrr......', '.....SssssS.....',
        '....SlsssssS....', '...SlsssssssS...', '...SlsssssssS...', '...SSsssssssS...',
        '..kkSllssssSkk..', 'jnnjSllssssSkkk.', 'jnnjSllssssS.kk.', 'jnnjnnnnnnnn....', 'jnnjSlsssssS....', '.jj..kkkkkk.....'],
      right: ['....rrr.........', '.....rrrR.......', '......SssS......',
        '.....SllsssS....', '....SlsssiiS....', '....SsssswbS....', '....SSsssskooo..',
        '....SsssslsS....', '...YYYYssllS....', '...YuUYssllS....', '...YUUYnnYnn....', '...jUUjsslS.....', '....jjkkkk......']
    },
    wizard: {
      down: ['.........v......', '........vV......', '.......vvV......', '......vYvvV.....', '.....vvvvvV.....', '.....vvvYvvV....', '....YYYYYYYY....', '..VvvvvvvvvvvV..',
        '....kkkkkkkk....', '...kkkkkkkkkk...', '...kkwbkkbwkk...', '...kkpkookpkk...',
        '..kkvYwwwwYvkk..', '.kkkvYwwwwYvkkk.', '.kk.vYwwwwYv.kk.', '...vvYwwwwYvv...', '...vvYwwwwYvV...', '...VVVVVVVVVV...'],
      up: ['.........v......', '........vV......', '.......vvV......', '......vvvvV.....', '.....vvvvvV.....', '.....vvvvvvV....', '....YYYYYYYY....', '..VvvvvvvvvvvV..',
        '....kkkkkkkk....', '...kkkkkkkkkk...', '...kkkkkkkkkk...', '...kkkkkkkkkk...',
        '..kkvvvvvvvvkk..', '.kkkvvvvvvvvkkk.', '.kk.vvvYvvvv.kk.', '...vvvvvvvvvv...', '...vvvvvvYvvV...', '...VVVVVVVVVV...'],
      right: ['.....v..........', '.....Vv.........', '.....Vvv........', '.....VvYvv......', '.....Vvvvvv.....', '....VvvvYvvv....', '....YYYYYYYY....', '..VvvvvvvvvvvV..',
        '.....kkkkkk.....', '....kkkkkkkk....', '....kkkkkwbk....', '....kkkkkkkooo..',
        '....vvvvYwwk....', '...vvvvvYwwk....', '...vvkvvYwwk....', '..vvvkvvYwwk....', '..vvvvvvYwk.....', '..VVVVVVVV......']
    },
    astronaut: {
      down: ['.....iWWWWi.....', '...iWWWWWWWei...',
        '..iWaaaaaaaaei..', '..iWakkkkkklei..', '..iWkwbkkbwkei..', '..iWapkookpaei..',
        '...iSSSSSSSSi...', '.iWWWWWWWWWWWei.', '.ii.WWrUYWWe.ii.', '....WWWWWWWe....', '....UUUUUUUU....', '.....iiiiii.....'],
      up: ['.....iWWWWi.....', '...iWWWWWWWei...',
        '..iWWWWWWWWWei..', '..iWWWWWWWWWei..', '..iWWWWWWWWWei..', '..iWWWWWWWWeei..',
        '...iSSSSSSSSi...', '.iWWSssssssSWWi.', '.ii.SrsUsYsS.ii.', '....SssssssS....', '....eSSSSSSe....', '.....iiiiii.....'],
      right: ['.....iWWWWi.....', '...iWWWWWWaai...',
        '..iWWWWWkkaaai..', '..iWWWWWkkkkai..', '..iWWWWWkkwbai..', '..iWWWWWkkkooi..',
        '...iSSSSSSSi....', '.SSSWWWWWWWWe...', '.SrSWiWWWWWWe...', '.SsSWiWWWWWWe...', '.SSSUUUUUUUU....', '.....iiiii......']
    },
    king: {
      down: ['....Y..YY..Y....', '....YYYYYYYY....', '....jUjrrjUj....',
        '....kkkkkkkk....', '...kkkkkkkkkk...', '...kkwbkkbwkk...', '...kkpkookpkk...',
        '.rrWKWwwwwWKWrr.', '.kkkkwwwwwwkkkk.', 'rkkrkwwwwwwkrkkr', '.rrrkwwwwwwkrrr.', '.rrrkkwwwwkkrrr.', '.WKWWkkkkkkWWKW.'],
      up: ['....Y..YY..Y....', '....YYYYYYYY....', '....jjjrrjjj....',
        '....kkkkkkkk....', '...kkkkkkkkkk...', '...kkkkkkkkkk...', '...kkkkkkkkkk...',
        '.rrWWKWWWWKWWrr.', '.rrrrrrrrrrrrrr.', '.rrrRrrrrrrRrrr.', '..rrrRrrrrRrrr..', '..rrrRrrrrRrrr..', '..WKWWWKWWWKWW..'],
      right: ['.....Y.Y.Y......', '.....YYYYYY.....', '.....jrjjUj.....',
        '.....kkkkkk.....', '....kkkkkkkk....', '....kkkkkwbk....', '....kkkkkkkooo..',
        '...rWWKWWwwk....', '..rrrkkkwwwk....', '..rrrKkkwwwk....', '.rrrrKkwwwwk....', '.rrrrkkwwwk.....', '.WKWWkkkkk......']
    },
    dragon: {
      down: ['...w........w...', '...ww..xx..ww...', '....jYYYYYYj....',
        '...jYYYYYYYYj...', '.x.jYkkkkkkYj.x.', '..xjYwbkkbwYjx..', '..xjYpkookpYjx..',
        '..jYYYccccYYYj..', '.jYYYccccccYYYj.', '.jY.YCccccCY.Yj.', '....YccccccY....', '....jYCCCCYj....', '.....jjjjjj.....'],
      up: ['...w........w...', '...ww..xx..ww...', '....jYYYYYYj....',
        '...jYYYYYYYYj...', '.j.jYYYxxYYYj.j.', 'jxjjYYYYYYYYjjxj', 'jxxjYYYxxYYYjxxj',
        '.jxjYYYYYYYYjxj.', '.jjjYYYxxYYYjjj.', '.jY.YYYYYYYY.Yj.', '....YYYxxYYY....', '....jYYYYYYj....', '.....jjYYjj.....'],
      right: ['....w...........', '....ww.xx.......', '.....jYYYYj.....',
        '....jYYYYYYj....', '.j.jYYYYkkkk....', 'jxj.jYYYkwbk....', 'jxxjjYYYkkkooo..',
        '.jxjjYYYYccj....', '..jjYYYYcccj....', '...jYjYYcccj....', 'x..jYjYccccj....', 'Yj..jYYcccj.....', '.YYYYjjjjj......']
    }
  };
  // extra pixels over the two feet rows (a dragon's tail)
  var SKIN_FEET = { dragon: { up: ['.......YY.......', '.......xx.......'] } };
  function overlay(row, over) { if (!over) return row; var s = ''; for (var i = 0; i < row.length; i++) s += over[i] !== '.' ? over[i] : row[i]; return s; }
  var SKIN_SPR = { farmer: PENGUIN };
  SKINS.forEach(function (id) {
    if (id === 'farmer') return;
    var def = SKIN_ROWS[id], out = {};
    ['down', 'up', 'right'].forEach(function (d) {
      var ex = (SKIN_FEET[id] || {})[d] || [];
      out[d] = FEET[d].map(function (feet) { return sprite(def[d].concat([overlay(feet, ex[0]), overlay('................', ex[1])]), SPAL); });
    });
    out.left = out.right.map(mirror);
    SKIN_SPR[id] = out;
  });
  // a skin icon: the penguin facing down, blown up in whole pixels. Every skin uses the same scale (set by the
  // tallest costume) and stands on the same line, so a row of shop cards or avatars matches.
  var SKIN_MAXH = 0;
  SKINS.forEach(function (id) { SKIN_MAXH = Math.max(SKIN_MAXH, SKIN_SPR[id].down[0].height - 1); });
  var skinIconCache = {};
  function skinIcon(skin, size) {
    if (!SKIN_SPR[skin]) skin = 'farmer';
    size = Math.max(1, Math.round(size || 64));
    var key = skin + '|' + size;
    if (skinIconCache[key]) return skinIconCache[key];
    var src = SKIN_SPR[skin].down[0], sw = src.width, sh = src.height - 1,   // the last row is always empty
      k = Math.min(size / 16, size / SKIN_MAXH); if (k >= 2) k = Math.floor(k);   // whole pixels when there is room (like fitIcon)
    var out = cv(size, size), o = out.getContext('2d'); o.imageSmoothingEnabled = false;
    var bx = Math.round((size - 16 * k) / 2), by = Math.round((size - SKIN_MAXH * k) / 2);
    o.drawImage(src, 0, 0, sw, sh, bx + Math.round((16 - sw) / 2 * k), by + Math.round((SKIN_MAXH - sh) * k), Math.round(sw * k), Math.round(sh * k));
    return (skinIconCache[key] = out);
  }

  /* ---------- people: the Pollan teachers and staff who walk around the farm ----------
     o = { skin, hair, style: short|long|bob|bun|pony, shirt, shirtD, bottom, skirt, glasses, cap, scarf, apron, badge, book, broom }
     Each frame is 16 × 24 pixels; the feet are at the bottom row. */
  function personFrame(o, dir, f) {
    var c = cv(16, 24), g = c.getContext('2d'), S = o.skin || '#F1C7A0', H = o.hair || '#1E1A18', Sh = o.shirt, Sd = o.shirtD || 'rgba(0,0,0,.18)',
      B = o.bottom || '#33384A', SH = o.shoes || '#3B2A1A', EYE = '#1A1410', side = dir === 'right', back = dir === 'up', st = o.style || 'short';
    function D(x, y, w, h, col) { R(g, x, y + 3, w, h, col); }   // three rows lower: room for a bun on top
    // legs and shoes
    var la = f ? -1 : 0, lb = f ? 0 : -1;
    if (side) {
      var lx = f ? 1 : 0;
      if (o.skirt) { D(5, 14, 6, 3, B); D(6 - lx, 17, 2, 3, S); D(8 + lx, 17, 2, 3, S); }
      else { D(6 - lx, 14, 2, 6, B); D(8 + lx, 14, 2, 6, B); }
      D(6 - lx, 20, 3, 1, SH); D(8 + lx, 20, 3, 1, SH);
    } else if (o.skirt) {
      D(4, 14, 8, 3, B); D(5, 17 + la, 2, 3, S); D(9, 17 + lb, 2, 3, S); D(5, 20 + la, 2, 1, SH); D(9, 20 + lb, 2, 1, SH);
    } else {
      D(5, 15 + la, 2, 5, B); D(9, 15 + lb, 2, 5, B); D(5, 20 + la, 2, 1, SH); D(9, 20 + lb, 2, 1, SH); D(5, 14, 6, 1, B);
    }
    // body, arms and hands
    if (side) {
      D(5, 8, 6, 6, Sh); D(9, 8, 2, 6, Sd);
      D(7 + (f ? 1 : -1), 9, 2, 4, Sd); D(7 + (f ? 1 : -1), 13, 2, 1, S);
    } else {
      D(4, 8, 8, 6, Sh); D(10, 8, 2, 6, Sd);
      if (!back) D(7, 8, 2, 1, S);
      D(3, 9 + la, 1, 4, Sh); D(12, 9 + lb, 1, 4, Sh); D(3, 13 + la, 1, 1, S); D(12, 13 + lb, 1, 1, S);
    }
    if (o.apron && !back) { if (side) D(9, 10, 2, 6, o.apron); else { D(5, 10, 6, 6, o.apron); D(7, 9, 2, 1, o.apron); } }
    if (o.badge && !back && !side) D(5, 9, 2, 2, '#F2C94C');
    D(7, 7, 2, 1, S);   // neck
    // head
    if (side) D(6, 1, 5, 6, S); else D(5, 1, 6, 6, S);
    var lowHair = st === 'long' ? 9 : st === 'bob' ? 5 : st === 'pony' ? 3 : 2;
    if (o.cap || o.scarf) {
      var cc = o.cap || o.scarf;
      D(4, 0, 8, 2, cc); D(5, -1, 6, 1, cc);
      if (o.cap) { if (side) D(9, 2, 5, 1, o.capB || '#1C2438'); else if (!back) D(4, 2, 8, 1, o.capB || '#1C2438'); else D(4, 2, 8, 1, cc); D(7, 0, 2, 1, '#F2C94C'); }
      else { if (side) D(5, 2, 3, 4, cc); else { D(4, 2, 1, 3, cc); D(11, 2, 1, 3, cc); } if (back) D(5, 2, 6, 3, cc); D(back ? 7 : side ? 4 : 11, 5, 2, 2, cc); }
    } else {
      D(5, -1, 6, 1, H); D(4, 0, 8, 2, H);
      if (st === 'bun') { D(6, -2, 4, 2, H); D(7, -3, 2, 1, H); }
      if (back) { D(4, 2, 8, lowHair === 2 ? 3 : lowHair + 1, H); if (st === 'pony') D(7, 5, 2, 5, H); }
      else if (side) {
        D(4, 2, 3, lowHair === 2 ? 3 : lowHair + 1, H);
        if (st === 'pony') { D(3, 3, 2, 5, H); } if (st !== 'short') D(10, 2, 1, 1, H);
      } else {
        D(4, 2, 1, lowHair + 1, H); D(11, 2, 1, lowHair + 1, H);
        if (st !== 'short') D(5, 2, 6, 1, H); else D(5, 2, 2, 1, H);
      }
    }
    // face
    if (back) { /* nothing */ }
    else if (side) {
      D(9, 4, 1, 1, EYE); D(11, 4, 1, 1, S); D(9, 6, 1, 1, '#B5544A');
      if (o.glasses) { D(8, 4, 3, 1, '#5A3D27'); D(9, 4, 1, 1, EYE); }
    } else {
      if (o.glasses) { D(5, 4, 6, 1, '#5A3D27'); }
      D(6, 4, 1, 1, EYE); D(9, 4, 1, 1, EYE);
      D(5, 5, 1, 1, '#F0A79A'); D(10, 5, 1, 1, '#F0A79A'); D(7, 6, 2, 1, '#B5544A');
    }
    // things they carry
    if (o.book && !back) { if (side) D(9 + (f ? 1 : -1), 11, 3, 3, o.book); else D(12, 11 + lb, 3, 3, o.book); }
    if (o.broom) {
      var bx = side ? 11 : back ? 2 : 13, sw = f ? 1 : 0;
      D(bx + sw, 4, 1, 14, '#9C6B3E'); D(bx - 1 + sw * 2, 18, 3, 3, '#E3B55A'); D(bx - 1 + sw * 2, 20, 3, 1, '#C8962E');
    }
    return c;
  }
  function kidFrame(c) {   // a child: the same person with shorter legs, three pixels smaller
    var k = cv(16, 24), g = k.getContext('2d');
    g.drawImage(c, 0, 0, 16, 17, 0, 3, 16, 17); g.drawImage(c, 0, 20, 16, 4, 0, 20, 16, 4);
    return k;
  }
  function makePerson(o) {
    var out = {};
    ['down', 'up', 'right'].forEach(function (d) { out[d] = [personFrame(o, d, 0), personFrame(o, d, 1)]; if (o.kid) out[d] = out[d].map(kidFrame); });
    out.left = out.right.map(mirror);
    return out;
  }
  /* someone sitting sideways on a chair with a coffee cup: frame 0 holds the cup low, frame 1 lifts it for a sip */
  function sitterFrame(o, f) {
    var p = personFrame(o, 'right', 0), S = o.skin || '#F1C7A0', Sh = o.shirt, B = o.bottom || '#33384A', SH = o.shoes || '#3B2A1A', CUP = '#F6F2E7', COF = '#6B3F22';
    var big = o.big ? 1 : 0, W = 17 + big, H = 24 + 2 * big, c = cv(W, H), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    var hip = H - 6;   // the seat is at knee height: the person's hips rest on it
    /* the chair, behind the person: a back post behind their back, the seat under their thighs, two legs to the ground */
    var CH = '#6E452A', CS = '#8E5E38';
    R(g, 0, hip - 11, 2, 17, CH); R(g, 0, hip - 11, 2, 1, CS);
    R(g, 1, hip, 11 + big, 2, CS); R(g, 1, hip + 1, 11 + big, 1, CH);
    R(g, 2, hip + 2, 1, 4, CH); R(g, 10 + big, hip + 2, 1, 4, CH);
    /* the person: head and body above the seat, thighs along it, shins down to the ground */
    if (big) {
      g.drawImage(p, 0, 0, 16, 11, 2, hip - 18, 16, 11);   // the head
      g.drawImage(p, 0, 11, 16, 5, 2, hip - 7, 16, 7);      // the body, two rows taller
      R(g, 6, hip - 7, 1, 6, Sh); R(g, 7, hip - 7, 1, 1, Sh);   // one pixel broader across the back
    } else g.drawImage(p, 0, 0, 16, 16, 1, hip - 16, 16, 16);
    var kx = 11 + big;   // the knee
    R(g, 5 + big, hip - 2, kx - 4 - big, 2, B); R(g, kx, hip - 2, 2, 6, o.skirt ? S : B); R(g, kx, hip - 2, 2, 2, B); R(g, kx, H - 1, 3, 1, SH);
    var ay = hip - 5 - big;   // the arm with the cup
    if (!f) { R(g, kx - 2, ay, 3, 2, Sh); R(g, kx + 1, ay, 1, 1, S); R(g, kx + 1, ay - 2, 3, 3, CUP); R(g, kx + 1, ay - 2, 3, 1, COF); R(g, kx + 4, ay - 1, 1, 1, CUP); }
    else { R(g, kx - 1, ay - 2, 2, 3, Sh); R(g, kx + 1, ay - 2, 1, 1, S); R(g, kx + 1, ay - 4, 3, 3, CUP); R(g, kx + 1, ay - 4, 3, 1, COF); R(g, kx + 4, ay - 3, 1, 1, CUP); }   // the cup at the mouth
    return c;
  }
  function makeSitter(o) { var r = [sitterFrame(o, 0), sitterFrame(o, 1)]; return { right: r, left: r.map(mirror) }; }
  /* a café chair seen from behind (its back towards us), and someone sitting on it facing the table */
  function chairBackOn(g, x0, yb) {
    var CH = '#6E452A', CS = '#8E5E38';
    R(g, x0 + 1, yb - 6, 1, 6, CH); R(g, x0 + 12, yb - 6, 1, 6, CH);                       // legs
    R(g, x0, yb - 8, 14, 2, CS); R(g, x0, yb - 6, 14, 1, CH);                              // the seat
    R(g, x0 + 1, yb - 17, 2, 10, CH); R(g, x0 + 11, yb - 17, 2, 10, CH);                   // back posts
    R(g, x0 + 1, yb - 16, 12, 2, CS); R(g, x0 + 1, yb - 16, 12, 1, '#A9744A'); R(g, x0 + 1, yb - 12, 12, 2, CS);   // two slats
  }
  function chairBack() { var c = cv(14, 17); chairBackOn(c.getContext('2d'), 0, 17); return c; }
  function backSitFrame(o, f) {
    var p = personFrame(o, 'up', 0), c = cv(16, 26), g = c.getContext('2d'), S = o.skin || '#F1C7A0', Sh = o.shirt;
    g.drawImage(p, 0, 0, 16, 17, 0, 0, 16, 17);   // head and back; the legs are under the table
    R(g, 4, 17, 8, 1, o.bottom || '#33384A');
    if (f) { R(g, 12, 10, 2, 3, Sh); R(g, 12, 9, 2, 1, S); R(g, 11, 6, 3, 3, '#F6F2E7'); R(g, 11, 6, 3, 1, '#6B3F22'); }   // a sip of coffee
    chairBackOn(g, 1, 26);
    return c;
  }
  function makeBackSitter(o) { return [backSitFrame(o, 0), backSitFrame(o, 1)]; }
  function drawBackSitter(c, frames, x, y, f) { c.drawImage(frames[f ? 1 : 0], x - 8, y - 26); }
  var CHAIR_B = null;
  function drawEmptyChair(c, x, y) { CHAIR_B = CHAIR_B || chairBack(); c.drawImage(CHAIR_B, x - 7, y - 17); }
  function drawSitter(c, frames, x, y, dir, f) { var im = (frames[dir] || frames.right)[f ? 1 : 0]; c.drawImage(im, x - Math.floor(im.width / 2), y - im.height); }
  function cafeSet() {   // a little outdoor café: a striped parasol and a round table with two cups (the chairs come with the people)
    var c = cv(56, 36), g = c.getContext('2d');
    R(g, 27, 6, 2, 26, '#7A7A7A');
    for (var i = 0; i < 7; i++) { var w = 16 + i * 6; for (var x = 0; x < w; x++) R(g, 28 - w / 2 + x, i, 1, 1, Math.floor((x + i) / 6) % 2 ? '#F6F2E7' : '#D9534F'); }
    R(g, 7, 7, 42, 1, '#A8322E'); R(g, 27, 0, 2, 1, '#7A7A7A');
    oval(g, 28, 24, 10, 2, '#A9744A'); R(g, 18, 24, 21, 1, '#8E5E38'); R(g, 27, 26, 2, 9, '#6E452A'); R(g, 23, 35, 10, 1, '#5A3A22');
    [[22, 21], [32, 21]].forEach(function (q) { R(g, q[0], q[1], 3, 2, '#F6F2E7'); R(g, q[0], q[1], 3, 1, '#6B3F22'); });
    R(g, 25, 18, 1, 1, '#E6E6E6'); R(g, 26, 17, 1, 1, '#E6E6E6');   // a little steam
    return c;
  }
  function brosCafe() {   // Bois Café: Phúc and Phong's own coffee shop. Warm lights, a VIP door, a cup on the sign
    var c = cv(72, 60), g = c.getContext('2d'), W = '#7A4A2B', WD = '#6A3E23', WL = '#94603A', K = '#2E1E14', CR = '#F6EBD3', CF = '#8A5A36', GL = '#FFE3A0', GD = '#F2C66E';
    R(g, 24, 0, 24, 1, '#3B3F46'); R(g, 24, 0, 2, 11, '#3B3F46'); R(g, 46, 0, 2, 11, '#3B3F46');   // iron frame on the roof
    R(g, 29, 1, 1, 2, '#7D838C'); R(g, 42, 1, 1, 2, '#7D838C');                                        // chains
    R(g, 26, 3, 20, 9, K); R(g, 27, 4, 18, 7, CR);                                                       // the sign: a cup of coffee
    R(g, 32, 6, 7, 4, '#FFFFFF'); R(g, 32, 6, 7, 1, CF); R(g, 39, 7, 2, 1, '#FFFFFF'); R(g, 40, 7, 1, 2, '#FFFFFF'); R(g, 33, 10, 5, 1, '#D7DDE3');
    R(g, 31, 10, 9, 1, '#C9B79A'); R(g, 34, 4, 1, 1, '#B9A88C'); R(g, 36, 5, 1, 1, '#B9A88C');
    R(g, 4, 14, 64, 44, W);                                                                             // walls: dark wooden planks
    for (var x = 8; x < 68; x += 5) R(g, x, 14, 1, 44, WD);
    R(g, 4, 14, 1, 44, WL); R(g, 4, 55, 64, 3, '#5A341D');
    R(g, 1, 10, 70, 4, K); R(g, 1, 10, 70, 1, '#4A3426'); R(g, 1, 13, 70, 1, '#1E130C');                // roof edge
    R(g, 2, 14, 68, 3, '#5A3A26'); R(g, 2, 16, 68, 1, K);                                                // the striped awning, cream and coffee
    for (var i = 0; i < 9; i++) { var col = i % 2 ? CR : '#2F7A55'; R(g, 2 + i * 8, 17, i === 8 ? 4 : 8, 7, col); circ(g, 6 + i * 8, 24, 3, col); R(g, 2 + i * 8, 17, i === 8 ? 4 : 8, 1, i % 2 ? '#FFFFFF' : '#4E9A72'); }
    for (x = 7; x < 66; x += 6) { R(g, x, 27, 1, 1, '#FFE58A'); R(g, x + 3, 28, 1, 1, '#FFC531'); }       // a string of little lights
    [6, 47].forEach(function (wx) {                                                                     // two big warm windows
      R(g, wx, 31, 19, 21, K); R(g, wx + 2, 33, 15, 18, GL); R(g, wx + 2, 46, 15, 5, GD);
      R(g, wx + 3, 34, 1, 3, '#FFFFFF'); R(g, wx + 4, 34, 1, 1, '#FFFFFF'); R(g, wx + 9, 33, 1, 18, K);
      R(g, wx - 1, 52, 21, 2, WL); R(g, wx - 1, 53, 21, 1, '#5A341D');
    });
    // left window: the coffee machine and two cups on the counter
    R(g, 10, 38, 7, 7, '#9AA3AD'); R(g, 10, 38, 7, 1, '#D7DDE3'); R(g, 12, 45, 3, 1, '#6B7480'); R(g, 13, 40, 1, 1, '#E2483D');
    R(g, 8, 46, 15, 1, '#8E5E38'); R(g, 18, 43, 3, 3, '#FFFFFF'); R(g, 18, 43, 3, 1, CF); R(g, 21, 44, 1, 1, '#FFFFFF');
    R(g, 13, 46, 3, 2, '#FFFFFF');
    // right window: a shelf of coffee-bean jars and a little plant
    R(g, 49, 41, 7, 1, '#8E5E38'); R(g, 58, 41, 7, 1, '#8E5E38');
    [[50, '#6B3F22'], [53, '#8A5A36'], [59, '#6B3F22'], [62, '#A8744A']].forEach(function (q) { R(g, q[0], 37, 2, 4, '#E9F4FF'); R(g, q[0], 38, 2, 3, q[1]); R(g, q[0], 36, 2, 1, '#C9A06A'); });
    R(g, 52, 47, 3, 4, '#C98B5B'); R(g, 51, 44, 2, 3, '#3FA34D'); R(g, 53, 43, 2, 4, '#2E8B3E'); R(g, 55, 45, 1, 2, '#3FA34D');
    R(g, 60, 48, 4, 3, '#FFFFFF'); R(g, 60, 48, 4, 1, CF);
    // the door in the middle: dark green, with a red VIP sign (only the bois go in)
    R(g, 28, 30, 16, 28, K); R(g, 30, 32, 12, 26, '#2F5D46'); R(g, 31, 33, 10, 8, '#244A38'); R(g, 32, 34, 8, 6, GL); R(g, 33, 35, 1, 2, '#FFFFFF');
    R(g, 31, 43, 10, 7, '#B4232C'); R(g, 31, 43, 10, 1, '#E0565E'); R(g, 31, 49, 10, 1, '#7E1A20');
    ['V.V.I.PP.', 'V.V.I.P.P', 'V.V.I.PP.', '.V..I.P..'].forEach(function (row, ry) { for (var rx = 0; rx < row.length; rx++) if (row[rx] !== '.') R(g, 32 + rx, 44 + ry, 1, 1, '#FFC531'); });
    R(g, 39, 52, 2, 2, '#FFC531');
    R(g, 26, 57, 20, 3, '#8E7A68'); R(g, 26, 57, 20, 1, '#B3A08C');                                      // door step
    R(g, 0, 50, 4, 8, '#C98B5B'); R(g, 0, 50, 4, 1, '#E3B98A'); circ(g, 2, 47, 3, '#2E8B3E'); R(g, 1, 45, 2, 2, '#62BE5E');   // potted plants
    R(g, 68, 50, 4, 8, '#C98B5B'); R(g, 68, 50, 4, 1, '#E3B98A'); circ(g, 70, 47, 3, '#2E8B3E'); R(g, 69, 45, 2, 2, '#62BE5E');
    return c;
  }
  function drawPerson(c, frames, x, y, dir, f) {
    oval(c, x, y - 1, 6, 2, 'rgba(0,0,0,.2)');
    c.drawImage((frames[dir] || frames.down)[f ? 1 : 0], x - 8, y - 24);   // x, y come snapped to screen pixels
  }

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
    [14, 56].forEach(function (x) {   // flower boxes under the windows
      R(g, x - 1, 60, 16, 3, '#8E5E38'); R(g, x - 1, 60, 16, 1, '#A8724A'); R(g, x, 59, 14, 1, '#3E8E2E');
      [['#E0412F', 1], ['#FFD23F', 4], ['#B06BFF', 7], ['#FF8FB1', 10], ['#FFFFFF', 12]].forEach(function (fl) { R(g, x + fl[1], 58, 2, 2, fl[0]); });
    });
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
  function guidepost() {   // a crossroads post with arrow boards (the words are drawn on top, so they stay sharp)
    var c = cv(26, 36), g = c.getContext('2d');
    R(g, 11, 3, 4, 33, '#6E452A'); R(g, 11, 3, 1, 33, '#8F5E38'); R(g, 8, 34, 10, 2, '#5A3A22'); R(g, 11, 1, 4, 2, '#8F5E38');
    [[5, -1, '#D09A5E'], [11, 1, '#C18749'], [17, -1, '#C18749'], [23, 1, '#D09A5E']].forEach(function (b) {
      var y = b[0], x = b[1] < 0 ? 3 : 13;
      R(g, x, y, 10, 5, '#6E452A'); R(g, x + 1, y + 1, 8, 3, b[2]); R(g, x + 2, y + 2, 5, 1, '#8E5E38');
      var tx = b[1] < 0 ? x - 1 : x + 10; R(g, tx, y + 1, 1, 3, '#6E452A'); R(g, b[1] < 0 ? tx - 1 : tx + 1, y + 2, 1, 1, '#6E452A');
    });
    return c;
  }
  function streetSign() {   // a small blue street-name sign on a grey pole
    var c = cv(20, 26), g = c.getContext('2d');
    R(g, 9, 8, 2, 18, '#7D838C'); R(g, 9, 8, 1, 18, '#A7ADB6'); R(g, 7, 25, 6, 1, '#5E636B');
    R(g, 0, 0, 20, 10, '#FFFFFF'); R(g, 1, 1, 18, 8, '#2C6BC4'); R(g, 3, 3, 14, 1, '#DCE9FF'); R(g, 3, 5, 10, 1, '#DCE9FF'); R(g, 1, 8, 18, 1, '#1F4F95');
    return c;
  }
  function mapBoard() {   // the town map on two legs, with a little roof
    var c = cv(40, 38), g = c.getContext('2d');
    R(g, 5, 22, 3, 16, '#6E452A'); R(g, 32, 22, 3, 16, '#6E452A');
    R(g, 1, 3, 38, 3, '#8F3A20'); R(g, 3, 1, 34, 2, '#B0482A');
    R(g, 2, 6, 36, 22, '#6E452A'); R(g, 3, 7, 34, 20, '#8FD06A');
    R(g, 3, 12, 34, 2, '#F0D9BC'); R(g, 3, 21, 34, 2, '#F0D9BC'); R(g, 19, 7, 2, 20, '#F0D9BC');
    [[5, 8], [11, 8], [23, 8], [30, 8], [5, 24], [23, 24], [30, 24]].forEach(function (f) { R(g, f[0], f[1], 5, 3, '#9A6A40'); });
    R(g, 5, 16, 5, 3, '#4DA3E0'); R(g, 13, 15, 4, 4, '#E9E1D0'); R(g, 13, 14, 4, 1, '#C0392B'); R(g, 23, 15, 4, 3, '#C0392B');
    R(g, 15, 19, 2, 2, '#FF2D2D'); R(g, 14, 20, 1, 1, '#FF2D2D'); R(g, 17, 20, 1, 1, '#FF2D2D');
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

  function restaurant() {
    var c = cv(84, 76), g = c.getContext('2d');
    R(g, 62, 2, 8, 14, '#8A8F99'); R(g, 61, 1, 10, 3, '#6B707A');                       // chimney
    for (var i = 0; i < 26; i++) { var w = Math.min(84, 40 + i * 2); R(g, 42 - w / 2, 8 + i, w, 1, (Math.floor(i / 4) % 2) ? '#277A75' : '#2F8F8A'); }   // teal roof
    R(g, 0, 33, 84, 2, '#1E5E5A');
    R(g, 22, 10, 40, 14, '#6E452A'); R(g, 23, 11, 38, 12, '#FFF6E2');                    // sign with a steaming bowl
    oval(g, 42, 18, 7, 3, '#E0412F'); R(g, 35, 15, 15, 2, '#FFF6E2'); R(g, 38, 12, 1, 3, '#C9CED6'); R(g, 42, 11, 1, 4, '#C9CED6'); R(g, 46, 12, 1, 3, '#C9CED6');
    R(g, 6, 35, 72, 39, '#FFF1D6');
    for (var y = 38; y < 72; y += 5) R(g, 6, y, 72, 1, '#F0DDBA');
    R(g, 6, 64, 72, 10, '#B98C5A'); R(g, 6, 64, 72, 1, '#8E5E38');
    for (var k = 0; k < 9; k++) { R(g, 4 + k * 8.5, 36, 9, 7, k % 2 ? '#F6F2E7' : '#D8342C'); circ(g, 8 + k * 8.5, 43, 4, k % 2 ? '#F6F2E7' : '#D8342C'); }   // awning
    R(g, 35, 50, 14, 24, '#5E3B22'); R(g, 37, 52, 10, 22, '#8E5A3C'); R(g, 38, 54, 8, 6, '#FFE59A'); R(g, 45, 64, 2, 2, '#EBC45E');
    [12, 54].forEach(function (x) {
      R(g, x - 1, 49, 20, 14, '#7A4E2D'); R(g, x, 50, 18, 12, '#FFE7A8');
      R(g, x + 3, 57, 12, 2, '#B4232C'); R(g, x + 8, 59, 2, 3, '#7A4E2D'); R(g, x + 4, 54, 2, 3, '#F6F2E7'); R(g, x + 12, 54, 2, 3, '#F6F2E7');   // a table inside
    });
    R(g, 2, 66, 8, 8, '#8E5E38'); circ(g, 6, 63, 4, '#3FA34D'); R(g, 74, 66, 8, 8, '#8E5E38'); circ(g, 78, 63, 4, '#3FA34D');   // pot plants
    return c;
  }
  /* ---------- small decorations ---------- */
  function rock(big) {
    var c = cv(big ? 18 : 11, big ? 13 : 8), g = c.getContext('2d'), w = c.width, h = c.height;
    oval(g, Math.floor(w / 2), h - 4, Math.floor(w / 2) - 1, Math.floor(h / 2) - 1, '#7D828C'); oval(g, Math.floor(w / 2) - 1, h - 5, Math.floor(w / 2) - 3, Math.floor(h / 2) - 2, '#A7ADB6');
    R(g, Math.floor(w / 2) - 3, h - 8 + (big ? 0 : 2), 3, 1, '#C9CED6'); R(g, 2, h - 2, w - 4, 1, '#6B707A');
    return c;
  }
  function log() {
    var c = cv(24, 10), g = c.getContext('2d');
    R(g, 1, 3, 20, 6, '#8E5A3C'); R(g, 1, 3, 20, 1, '#A8724A'); R(g, 1, 8, 20, 1, '#6E452A'); R(g, 6, 5, 5, 1, '#6E452A'); R(g, 13, 6, 4, 1, '#6E452A');
    oval(g, 20, 6, 3, 3, '#D9B27A'); R(g, 19, 5, 2, 2, '#B98C5A'); R(g, 7, 2, 2, 1, '#5DB54A');
    return c;
  }
  function stump() {
    var c = cv(14, 12), g = c.getContext('2d');
    R(g, 0, 9, 3, 2, '#6E452A'); R(g, 11, 9, 3, 2, '#6E452A'); R(g, 2, 4, 10, 7, '#7A4E2D'); R(g, 4, 6, 1, 4, '#6E452A'); R(g, 8, 7, 1, 3, '#6E452A');
    oval(g, 7, 4, 5, 2, '#D9B27A'); R(g, 6, 4, 2, 1, '#B98C5A');
    return c;
  }
  function hay() {
    var c = cv(16, 12), g = c.getContext('2d');
    R(g, 1, 2, 14, 9, '#E2B84A'); R(g, 1, 2, 14, 2, '#F2D27A'); R(g, 1, 10, 14, 1, '#B98C2A');
    R(g, 4, 2, 1, 9, '#B98C2A'); R(g, 11, 2, 1, 9, '#B98C2A'); R(g, 2, 5, 2, 1, '#F2D27A'); R(g, 7, 7, 3, 1, '#F2D27A'); R(g, 0, 1, 1, 2, '#F2D27A'); R(g, 15, 3, 1, 2, '#F2D27A');
    return c;
  }
  function crate() {
    var c = cv(12, 12), g = c.getContext('2d');
    R(g, 0, 1, 12, 11, '#8E5E38'); R(g, 1, 2, 10, 9, '#C48E5E'); R(g, 1, 6, 10, 1, '#8E5E38'); R(g, 0, 0, 12, 2, '#A8724A');
    for (var i = 0; i < 4; i++) R(g, 2 + i * 2, 3 + i, 2, 1, '#A8724A');
    return c;
  }
  function barrel() {
    var c = cv(10, 13), g = c.getContext('2d');
    R(g, 1, 1, 8, 12, '#8E5A3C'); R(g, 0, 3, 10, 8, '#9A6A40'); R(g, 0, 3, 10, 1, '#5A5F66'); R(g, 0, 9, 10, 1, '#5A5F66'); R(g, 3, 2, 1, 10, '#A8724A');
    oval(g, 5, 1, 4, 1, '#6E452A');
    return c;
  }
  function wheelbarrow() {
    var c = cv(22, 14), g = c.getContext('2d');
    R(g, 15, 8, 1, 5, '#5A5F66'); R(g, 17, 5, 5, 1, '#7A4E2D');
    R(g, 3, 2, 15, 7, '#3F7FC0'); R(g, 3, 2, 15, 1, '#7FB0DA'); R(g, 4, 3, 13, 2, '#7A4E2D'); R(g, 6, 2, 3, 1, '#9A6A40');
    circ(g, 5, 10, 3, '#2B2B2B'); R(g, 4, 9, 2, 2, '#A9AFB8');
    return c;
  }
  function scarecrow() {
    var c = cv(20, 28), g = c.getContext('2d');
    R(g, 9, 9, 2, 19, '#7A4E2D'); R(g, 2, 11, 16, 2, '#7A4E2D');
    R(g, 5, 10, 10, 9, '#D8574B'); R(g, 5, 13, 10, 1, '#B3392F'); R(g, 5, 16, 10, 1, '#B3392F'); R(g, 8, 10, 1, 9, '#B3392F'); R(g, 11, 10, 1, 9, '#B3392F');
    R(g, 1, 11, 2, 3, '#F2D27A'); R(g, 17, 11, 2, 3, '#F2D27A'); R(g, 6, 19, 8, 2, '#F2D27A');
    circ(g, 10, 6, 3, '#E9C87A'); R(g, 8, 6, 1, 1, '#3B2A1A'); R(g, 11, 6, 1, 1, '#3B2A1A'); R(g, 9, 8, 2, 1, '#C9592F');
    R(g, 4, 3, 12, 2, '#8E5A3C'); R(g, 7, 0, 6, 3, '#8E5A3C'); R(g, 7, 2, 6, 1, '#E0412F');
    return c;
  }
  function mailbox() {
    var c = cv(10, 17), g = c.getContext('2d');
    R(g, 4, 7, 2, 10, '#7A4E2D'); R(g, 0, 2, 10, 6, '#2F6FD0'); R(g, 0, 2, 10, 1, '#5A92E6'); R(g, 1, 4, 3, 3, '#1F4E9A');
    R(g, 9, 0, 1, 5, '#E0412F'); R(g, 7, 0, 2, 2, '#E0412F');
    return c;
  }
  function woodpile() {
    var c = cv(28, 15), g = c.getContext('2d');
    [[0, 4], [1, 3], [2, 2]].forEach(function (row) {
      for (var i = 0; i < row[1]; i++) { var x = 2 + row[0] * 2 + i * 5, y = 11 - row[0] * 4; circ(g, x + 2, y, 2, '#8E5A3C'); R(g, x + 1, y - 1, 2, 2, '#D9B27A'); }
    });
    R(g, 20, 9, 7, 6, '#7A4E2D'); R(g, 20, 8, 7, 2, '#D9B27A'); R(g, 23, 1, 1, 8, '#B98C5A'); R(g, 21, 1, 4, 3, '#A7ADB6'); R(g, 21, 1, 4, 1, '#D6DBE2');
    return c;
  }
  function bench() {
    var c = cv(22, 12), g = c.getContext('2d');
    R(g, 2, 7, 2, 5, '#5A5F66'); R(g, 18, 7, 2, 5, '#5A5F66'); R(g, 2, 1, 1, 6, '#5A5F66'); R(g, 19, 1, 1, 6, '#5A5F66');
    R(g, 1, 1, 20, 2, '#9A6A40'); R(g, 1, 3, 20, 1, '#7A4E2D'); R(g, 1, 5, 20, 2, '#B98C5A'); R(g, 1, 5, 20, 1, '#D2A574');
    return c;
  }
  function picnic() {
    var c = cv(30, 20), g = c.getContext('2d');
    R(g, 1, 1, 28, 2, '#9A6A40'); R(g, 1, 15, 28, 2, '#9A6A40'); R(g, 3, 17, 2, 3, '#6E452A'); R(g, 25, 17, 2, 3, '#6E452A');
    R(g, 3, 5, 24, 7, '#C48E5E'); R(g, 3, 5, 24, 1, '#D9A574'); R(g, 3, 8, 24, 1, '#A8724A'); R(g, 5, 12, 2, 4, '#6E452A'); R(g, 23, 12, 2, 4, '#6E452A');
    R(g, 10, 6, 11, 5, '#E0412F'); for (var i = 0; i < 5; i++) R(g, 10 + i * 2 + (i % 2), 6 + (i % 2) * 2, 1, 1, '#FFFFFF');
    R(g, 21, 4, 5, 4, '#B98C5A'); R(g, 22, 3, 3, 1, '#8E5E38');
    return c;
  }
  function stoneWell() {
    var c = cv(24, 27), g = c.getContext('2d');
    R(g, 2, 1, 20, 3, '#6E452A'); R(g, 4, 0, 16, 1, '#8E5A3C'); R(g, 4, 4, 2, 11, '#7A4E2D'); R(g, 18, 4, 2, 11, '#7A4E2D'); R(g, 6, 6, 12, 1, '#7A4E2D');
    R(g, 11, 7, 1, 5, '#C9A27A'); R(g, 9, 11, 5, 3, '#8E5E38');
    oval(g, 12, 20, 11, 6, '#7D828C'); oval(g, 12, 19, 9, 4, '#A7ADB6'); oval(g, 12, 18, 6, 2, '#2D6C9A');
    for (var x = 3; x < 22; x += 4) R(g, x, 22 + (x % 8 ? 0 : 1), 3, 1, '#6B707A');
    return c;
  }
  function stall() {   // the food stall: a striped awning over a counter of plates and a steaming pot
    var c = cv(44, 50), g = c.getContext('2d');
    R(g, 3, 12, 3, 37, '#6E452A'); R(g, 38, 12, 3, 37, '#6E452A');
    R(g, 1, 9, 42, 4, '#7A4E2D');
    for (var i = 0; i < 7; i++) { R(g, 1 + i * 6, 13, 6, 7, i % 2 ? '#FFF1D6' : '#F28C28'); circ(g, 4 + i * 6, 20, 3, i % 2 ? '#FFF1D6' : '#F28C28'); }
    R(g, 12, 0, 20, 9, '#6E452A'); R(g, 13, 1, 18, 7, '#FFF6E2'); oval(g, 22, 5, 5, 2, '#E0412F'); R(g, 17, 3, 10, 1, '#FFF6E2');   // sign: a bowl
    R(g, 2, 32, 40, 17, '#B3392F'); R(g, 2, 32, 40, 3, '#D8574B'); R(g, 2, 46, 40, 3, '#7A2620');
    for (var x = 8; x < 40; x += 8) R(g, x, 35, 1, 11, '#9C2F27');
    oval(g, 10, 30, 5, 2, '#D9D2C2'); oval(g, 10, 29, 4, 1, '#FFFFFF'); R(g, 8, 27, 4, 2, '#E9A13B');   // bread on a plate
    R(g, 18, 23, 10, 8, '#5A5F66'); R(g, 17, 22, 12, 2, '#3B3F46'); R(g, 19, 24, 8, 2, '#C8E6A0');      // soup pot
    R(g, 20, 18, 1, 3, '#E6EEF2'); R(g, 24, 17, 1, 4, '#E6EEF2');
    oval(g, 35, 30, 5, 2, '#D9D2C2'); oval(g, 35, 29, 4, 1, '#FFFFFF'); R(g, 33, 27, 2, 2, '#6CC24A'); R(g, 36, 27, 2, 2, '#E0412F');   // salad
    return c;
  }
  function costumeShop() {   // the costume shop: a little boutique with a striped awning, a mannequin in the window and a hanging hat sign
    var c = cv(68, 60), g = c.getContext('2d'), P = '#5E3B7E', PL = '#8A63B8', PD = '#432A5C', GL = '#DDF3FA';
    R(g, 22, 0, 24, 1, '#3B3F46'); R(g, 22, 0, 2, 11, '#3B3F46'); R(g, 44, 0, 2, 11, '#3B3F46');   // iron frame on the roof
    R(g, 27, 1, 1, 2, '#7D838C'); R(g, 40, 1, 1, 2, '#7D838C');                                        // chains
    R(g, 25, 3, 18, 9, P); R(g, 26, 4, 16, 7, '#FFF1F7');                                               // the sign: a top hat
    R(g, 31, 5, 6, 3, '#7B4FC4'); R(g, 31, 5, 1, 3, '#9B74DA'); R(g, 31, 7, 6, 1, '#F28AB8'); R(g, 29, 8, 10, 1, '#55328F');
    R(g, 4, 14, 60, 44, '#F6E6EF');                                                                     // walls
    for (var x = 10; x < 64; x += 6) R(g, x, 14, 1, 44, '#EBD3E0');
    R(g, 4, 55, 60, 3, '#D9BFD0');
    R(g, 1, 10, 66, 4, P); R(g, 1, 10, 66, 1, PL); R(g, 1, 13, 66, 1, PD);                              // roof edge
    R(g, 2, 14, 64, 3, '#6E4A92'); R(g, 2, 16, 64, 1, PD);                                            // the striped awning
    for (var i = 0; i < 8; i++) { var col = i % 2 ? '#F6A9CB' : '#8E5CC4'; R(g, 2 + i * 8, 17, 8, 7, col); circ(g, 6 + i * 8, 24, 3, col); R(g, 2 + i * 8, 17, 8, 1, i % 2 ? '#FFD0E3' : '#A57BD6'); }
    [6, 43].forEach(function (wx) {                                                                     // two shop windows
      R(g, wx, 31, 19, 21, P); R(g, wx + 2, 33, 15, 18, GL); R(g, wx + 3, 34, 1, 3, '#FFFFFF'); R(g, wx + 4, 34, 1, 1, '#FFFFFF');
      R(g, wx - 1, 52, 21, 2, PL); R(g, wx - 1, 53, 21, 1, PD);
    });
    // left window: a mannequin in a pink dress and a sun hat
    R(g, 15, 40, 1, 1, '#E2CBB4'); circ(g, 15, 37, 2, '#EAD7C4');
    R(g, 13, 33, 5, 2, '#F2C230'); R(g, 11, 35, 9, 1, '#C99312'); R(g, 13, 34, 5, 1, '#E0569B');
    [[41, 5], [42, 5], [43, 3], [44, 5], [45, 7], [46, 7], [47, 9], [48, 9]].forEach(function (d) { var x0 = 15 - (d[1] - 1) / 2; R(g, x0, d[0], d[1], 1, '#E0569B'); R(g, x0, d[0], 1, 1, '#F58AB8'); });
    R(g, 14, 43, 3, 1, '#F2C230'); R(g, 15, 49, 1, 1, '#6E452A'); R(g, 13, 50, 5, 1, '#6E452A');
    // right window: a T-shirt on a hanger and a little crown on a shelf
    R(g, 52, 34, 1, 2, '#7D838C'); R(g, 48, 36, 9, 1, '#7D838C');
    R(g, 46, 37, 13, 3, '#4FA3E0'); R(g, 48, 37, 9, 7, '#4FA3E0'); R(g, 46, 39, 2, 1, '#3A86C4'); R(g, 57, 39, 2, 1, '#3A86C4'); R(g, 50, 37, 5, 1, '#3A86C4'); R(g, 51, 37, 3, 1, GL);
    R(g, 52, 40, 1, 3, '#F2C230'); R(g, 51, 41, 3, 1, '#F2C230');
    R(g, 45, 48, 15, 1, '#8E5E38'); R(g, 49, 46, 7, 2, '#F2C230'); R(g, 49, 45, 1, 1, '#F2C230'); R(g, 52, 45, 1, 1, '#F2C230'); R(g, 55, 45, 1, 1, '#F2C230'); R(g, 52, 46, 1, 1, '#D8343D'); R(g, 49, 47, 7, 1, '#C99312');
    // the door in the middle
    R(g, 27, 30, 14, 28, P); R(g, 29, 32, 10, 26, '#9B6BD0'); R(g, 30, 44, 8, 12, '#8E5CC4'); R(g, 31, 34, 6, 8, GL); R(g, 32, 35, 1, 2, '#FFFFFF');
    R(g, 36, 47, 2, 2, '#F2C230');
    R(g, 25, 57, 18, 3, '#BDA9B6'); R(g, 25, 57, 18, 1, '#D6C6D0');                                    // door step
    return c;
  }
  function marketStall() {   // the Market (Chợ Phiên): an open stall with a long striped awning, crates of produce and a hanging sign
    var c = cv(76, 60), g = c.getContext('2d'), W1 = '#8E5E38', W2 = '#B98C5A', W0 = '#6E452A';
    R(g, 26, 0, 24, 1, W0); R(g, 26, 0, 2, 12, W0); R(g, 48, 0, 2, 12, W0);                                 // sign frame
    R(g, 24, 2, 28, 11, W0); R(g, 25, 3, 26, 9, '#FFE9B0');                                                  // the sign: a basket of goods
    R(g, 31, 8, 14, 3, '#C99A65'); R(g, 32, 10, 12, 1, W1); circ(g, 34, 7, 2, '#E0412F'); circ(g, 38, 6, 2, '#F2C230'); circ(g, 42, 7, 2, '#5DAE72');
    R(g, 4, 12, 3, 40, W0); R(g, 69, 12, 3, 40, W0); R(g, 5, 12, 1, 40, W2); R(g, 70, 12, 1, 40, W2);        // posts
    R(g, 0, 12, 76, 3, '#B4232C'); R(g, 0, 12, 76, 1, '#E0565E');                                            // awning
    for (var i = 0; i < 10; i++) { var col = i % 2 ? '#FFF6E0' : '#E8483F'; R(g, i * 8 - 2, 15, 8, 8, col); circ(g, i * 8 + 2, 23, 3, col); }
    R(g, 7, 30, 62, 3, W1); R(g, 7, 30, 62, 1, W2);                                                         // back shelf
    [[11, '#E0412F'], [19, '#F28C28'], [27, '#F2C230'], [47, '#5DAE72'], [55, '#B06AD0'], [63, '#E0412F']].forEach(function (q) { circ(g, q[0], 28, 2, q[1]); circ(g, q[0] + 3, 28, 2, q[1]); R(g, q[0] - 1, 26, 1, 1, '#FFFFFF'); });
    R(g, 33, 24, 10, 7, '#FFFBF0'); oval(g, 36, 27, 2, 3, '#FFFBF0'); oval(g, 40, 27, 2, 3, '#D8F0EA');       // eggs in a box
    R(g, 33, 30, 10, 1, '#C99A65');
    R(g, 3, 36, 70, 18, W1); R(g, 3, 36, 70, 2, W2); R(g, 3, 53, 70, 1, W0);                                 // the counter
    for (var x = 9; x < 73; x += 12) R(g, x, 38, 1, 15, W0);
    [[6, '#E0412F', 'tomato'], [20, '#F28C28', 'carrot'], [34, '#FFE9B0', 'bread'], [48, '#5DAE72', 'melon'], [60, '#FFF9EA', 'wool']].forEach(function (q) {   // crates on the counter
      R(g, q[0], 33, 11, 6, '#C99A65'); R(g, q[0], 33, 11, 1, '#E3BE8A'); R(g, q[0], 38, 11, 1, W1);
      for (var k = 0; k < 3; k++) circ(g, q[0] + 2 + k * 3.5, 33, 2, q[1]);
    });
    R(g, 21, 31, 2, 2, '#3F8F3A'); R(g, 24, 31, 2, 2, '#3F8F3A');
    R(g, 30, 42, 16, 8, '#FFF1C9'); R(g, 31, 43, 14, 6, '#FFE08A'); R(g, 33, 45, 10, 2, '#B4232C');              // price board
    oval(g, 12, 56, 7, 3, '#C99A65'); R(g, 6, 50, 12, 6, '#C99A65'); R(g, 6, 50, 12, 1, '#E3BE8A'); circ(g, 9, 50, 2, '#E0412F'); circ(g, 14, 50, 2, '#F2C230');   // baskets on the ground
    oval(g, 64, 56, 7, 3, '#C99A65'); R(g, 58, 50, 12, 6, '#C99A65'); R(g, 58, 50, 12, 1, '#E3BE8A'); circ(g, 61, 50, 2, '#5DAE72'); circ(g, 66, 50, 2, '#F28C28');
    return c;
  }
  /* ---------- more of the town: pet shop, school, library, post office, quest board, stage, photo arches,
     fishing spot, level gates and posts, the closed bridge, a flower bed, a long trough and the "new mail" mailbox ---------- */
  function tone(hex, k) {   // k < 0 darkens a '#RRGGBB' colour, k > 0 lightens it
    var n = parseInt(hex.slice(1), 16), out = '#';
    [16, 8, 0].forEach(function (s) { var v = (n >> s) & 255; v = k < 0 ? v * (1 + k) : v + (255 - v) * k; out += ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); });
    return out;
  }
  function petShop() {   // the pet shop: a teal roof, a pink striped awning, a paw-print sign, a kitten in one window and a fish bowl in the other
    var c = cv(68, 60), g = c.getContext('2d'), P = '#2F8F8A', PL = '#4FB5AE', PD = '#1E5E5A', GL = '#DDF3FA', PAW = '#7A4E2D';
    R(g, 22, 0, 24, 1, '#3B3F46'); R(g, 22, 0, 2, 11, '#3B3F46'); R(g, 44, 0, 2, 11, '#3B3F46');      // iron frame on the roof
    R(g, 27, 1, 1, 2, '#7D838C'); R(g, 40, 1, 1, 2, '#7D838C');                                          // chains
    R(g, 25, 3, 18, 9, PD); R(g, 26, 4, 16, 7, '#FFF6E2');                                                 // the sign: a paw print
    R(g, 33, 7, 3, 1, PAW); R(g, 32, 8, 5, 2, PAW); R(g, 33, 10, 3, 1, PAW);
    R(g, 30, 6, 2, 2, PAW); R(g, 32, 4, 2, 2, PAW); R(g, 35, 4, 2, 2, PAW); R(g, 37, 6, 2, 2, PAW);
    R(g, 4, 14, 60, 44, '#FFF3E6');                                                                       // walls
    for (var x = 10; x < 64; x += 6) R(g, x, 14, 1, 44, '#F3DFCC');
    R(g, 4, 55, 60, 3, '#E0C9B0');
    R(g, 1, 10, 66, 4, P); R(g, 1, 10, 66, 1, PL); R(g, 1, 13, 66, 1, PD);                                // roof edge
    R(g, 2, 14, 64, 3, '#C2577F'); R(g, 2, 16, 64, 1, '#9A3D62');                                        // the striped awning
    for (var i = 0; i < 8; i++) { var col = i % 2 ? '#FFF6E2' : '#F28AB8'; R(g, 2 + i * 8, 17, 8, 7, col); circ(g, 6 + i * 8, 24, 3, col); R(g, 2 + i * 8, 17, 8, 1, i % 2 ? '#FFFFFF' : '#FFB0CF'); }
    [6, 43].forEach(function (wx) {                                                                       // two shop windows
      R(g, wx, 31, 19, 21, P); R(g, wx + 2, 33, 15, 18, GL); R(g, wx + 3, 34, 1, 3, '#FFFFFF'); R(g, wx + 4, 34, 1, 1, '#FFFFFF');
      R(g, wx - 1, 52, 21, 2, PL); R(g, wx - 1, 53, 21, 1, PD);
    });
    // left window: a kitten sitting on a pink cushion
    R(g, 9, 48, 13, 2, '#F28AB8'); R(g, 9, 48, 13, 1, '#FFB0CF');
    oval(g, 15, 45, 4, 3, '#3B3F46'); circ(g, 15, 40, 3, '#3B3F46');
    R(g, 12, 36, 2, 2, '#3B3F46'); R(g, 12, 35, 1, 1, '#3B3F46'); R(g, 17, 36, 2, 2, '#3B3F46'); R(g, 18, 35, 1, 1, '#3B3F46');
    R(g, 19, 46, 2, 1, '#3B3F46'); R(g, 20, 43, 1, 3, '#3B3F46');
    R(g, 13, 40, 1, 1, '#FFD23F'); R(g, 17, 40, 1, 1, '#FFD23F'); R(g, 15, 42, 1, 1, '#F28AB8');
    // right window: a fish bowl on a shelf and a bone
    R(g, 45, 47, 15, 1, '#8E5E38');
    circ(g, 52, 42, 4, '#BFE8FA'); circ(g, 52, 43, 3, '#7FC8EE'); R(g, 49, 38, 7, 1, '#E6F7FF');
    R(g, 51, 42, 3, 2, '#F28C28'); R(g, 50, 41, 1, 1, '#F28C28'); R(g, 50, 44, 1, 1, '#F28C28'); R(g, 53, 42, 1, 1, '#24323F');
    R(g, 47, 49, 5, 1, '#FFF6E2'); R(g, 46, 48, 1, 1, '#FFF6E2'); R(g, 46, 50, 1, 1, '#FFF6E2'); R(g, 52, 48, 1, 1, '#FFF6E2'); R(g, 52, 50, 1, 1, '#FFF6E2');
    // the door in the middle
    R(g, 27, 30, 14, 28, PD); R(g, 29, 32, 10, 26, '#3FA39C'); R(g, 30, 44, 8, 12, P); R(g, 31, 34, 6, 8, GL); R(g, 32, 35, 1, 2, '#FFFFFF');
    R(g, 34, 38, 2, 2, '#F28AB8'); R(g, 36, 47, 2, 2, '#F2C230');
    R(g, 25, 57, 18, 3, '#BDB2A6'); R(g, 25, 57, 18, 1, '#D6CEC4');                                     // door step
    return c;
  }
  function school() {   // the school: red-brick walls, a cream bell tower with a clock and a little flag, a blue double door
    var c = cv(92, 80), g = c.getContext('2d'), BR = '#B5523B', BRD = '#93402E', CR = '#F1E2C4', CRD = '#C9B48E', SL = '#55606E', SLD = '#3B4452', SLL = '#6B7787';
    for (var i = 0; i < 18; i++) { var w = Math.min(92, 48 + i * 3); R(g, Math.round(46 - w / 2), 22 + i, w, 1, (Math.floor(i / 3) % 2) ? SL : SLL); }   // the slate roof
    R(g, 0, 38, 92, 2, SLD);
    R(g, 4, 40, 84, 38, BR);                                                                               // brick walls
    for (var y = 44; y < 72; y += 4) { R(g, 4, y, 84, 1, BRD); for (var x = 6 + ((y >> 2) % 2) * 4; x < 88; x += 8) R(g, x, y + 1, 1, 3, BRD); }
    R(g, 4, 40, 84, 2, CR); R(g, 4, 72, 84, 6, '#8A8F99'); R(g, 4, 72, 84, 1, '#A7ADB6');
    [9, 22, 58, 71].forEach(function (wx) {                                                               // four windows
      R(g, wx - 1, 45, 14, 19, CR); R(g, wx, 46, 12, 17, '#9FD8F5'); R(g, wx + 5, 46, 2, 17, CR); R(g, wx, 53, 12, 1, CR); R(g, wx + 1, 47, 2, 2, '#E6F7FF');
      R(g, wx - 2, 63, 16, 2, '#D9CBB0'); R(g, wx - 2, 64, 16, 1, CRD);
    });
    R(g, 35, 48, 22, 30, CR); R(g, 37, 46, 18, 2, CR);                                                     // the double door
    R(g, 38, 49, 16, 3, '#9FD8F5'); R(g, 45, 49, 2, 3, CR);
    R(g, 37, 52, 18, 26, '#1F4E9A'); R(g, 38, 53, 7, 25, '#2F6FD0'); R(g, 47, 53, 7, 25, '#2F6FD0');
    [39, 48].forEach(function (px) { R(g, px, 55, 5, 8, '#5A92E6'); R(g, px, 66, 5, 8, '#5A92E6'); });
    R(g, 44, 64, 1, 2, '#F2C230'); R(g, 47, 64, 1, 2, '#F2C230');
    R(g, 31, 77, 30, 3, '#A7ADB6'); R(g, 31, 77, 30, 1, '#C9CED6');                                       // steps
    R(g, 37, 12, 18, 28, CR); R(g, 37, 12, 1, 28, CRD); R(g, 53, 12, 2, 28, CRD);                        // the bell tower
    for (i = 0; i < 10; i++) { w = 2 + 2 * Math.round(i * 1.2); R(g, 46 - w / 2, 2 + i, w, 1, (Math.floor(i / 2) % 2) ? SL : SLL); }
    R(g, 34, 11, 24, 2, SLD);
    R(g, 45, 0, 1, 3, '#5A5F66'); R(g, 46, 0, 6, 3, '#E0412F'); R(g, 46, 0, 6, 1, '#FF6B5E');            // the flag
    R(g, 41, 13, 10, 1, '#5E3B22'); R(g, 40, 14, 12, 11, '#5E3B22'); R(g, 41, 15, 10, 9, '#3B2A1A');      // the bell
    R(g, 45, 15, 2, 1, '#8A8F99'); R(g, 44, 16, 4, 1, '#F2C230'); R(g, 43, 17, 6, 4, '#F2C230'); R(g, 42, 21, 8, 1, '#C99312'); R(g, 45, 22, 2, 1, '#C99312'); R(g, 44, 17, 1, 3, '#FFE07A');
    R(g, 39, 25, 14, 1, CRD);
    R(g, 42, 29, 8, 6, SLD); R(g, 43, 28, 6, 8, SLD); R(g, 43, 29, 6, 6, '#FFFBF0');                      // the clock
    R(g, 45, 30, 1, 2, '#24323F'); R(g, 45, 32, 3, 1, '#24323F');
    return c;
  }
  function library() {   // the library: a blue roof, white columns, a book-shelf window, a tall window and an open-book sign
    var c = cv(76, 64), g = c.getContext('2d'), BL = '#2C6BC4', BLL = '#4A86D8', BLD = '#1F4F95', ST = '#E9DFC9', STD = '#D3C6AA', CO = '#FFFBF0', COD = '#D6CCB8', WD = '#5E3B22';
    for (var i = 0; i < 18; i++) { var w = Math.min(76, 20 + 2 * Math.round(i * 1.6)); R(g, 38 - w / 2, 2 + i, w, 1, (Math.floor(i / 3) % 2) ? BL : BLL); }
    R(g, 0, 19, 76, 2, BLD);
    R(g, 2, 21, 72, 4, CO); R(g, 2, 24, 72, 1, COD);
    R(g, 4, 25, 68, 32, ST);
    for (var y = 30; y < 56; y += 5) R(g, 4, y, 68, 1, STD);
    // the book-shelf window
    R(g, 10, 30, 15, 24, WD); R(g, 11, 31, 13, 22, '#8E5E38');
    var BOOKS = ['#D8343D', '#2C6BC4', '#3FA34D', '#F2C230', '#9B6BD6', '#F28C28', '#4FB5AE', '#E0569B'];
    [[31, 6], [39, 6], [47, 5]].forEach(function (sh, k) {
      for (var bx = 11, n = k * 3; bx < 24; n++) { var bw = n % 3 === 1 ? 1 : 2, bh = sh[1] - (n % 4 === 2 ? 1 : 0); if (bx + bw > 24) break; R(g, bx, sh[0] + sh[1] - bh, bw, bh, BOOKS[n % BOOKS.length]); bx += bw + (n % 5 === 4 ? 1 : 0); }
      R(g, 11, sh[0] + sh[1], 13, 1, WD);
    });
    // the tall window
    R(g, 51, 30, 15, 24, WD); R(g, 52, 31, 13, 22, '#9FD8F5'); R(g, 58, 31, 1, 22, WD); R(g, 52, 41, 13, 1, WD); R(g, 53, 32, 2, 3, '#E6F7FF'); R(g, 59, 42, 1, 2, '#E6F7FF');
    [4, 26, 45, 67].forEach(function (x) {                                                                // columns
      R(g, x, 25, 5, 31, CO); R(g, x + 4, 25, 1, 31, COD); R(g, x + 2, 28, 1, 25, COD);
      R(g, x - 1, 25, 7, 2, CO); R(g, x - 1, 26, 7, 1, COD); R(g, x - 1, 54, 7, 2, COD);
    });
    R(g, 31, 28, 14, 9, BLD); R(g, 32, 29, 12, 7, '#FFF6E2');                                              // the sign: an open book
    R(g, 33, 30, 3, 1, '#FFFFFF'); R(g, 40, 30, 3, 1, '#FFFFFF'); R(g, 33, 31, 4, 4, '#FFFFFF'); R(g, 39, 31, 4, 4, '#FFFFFF'); R(g, 37, 30, 2, 6, '#B4232C');
    R(g, 34, 32, 2, 1, '#9AA3AE'); R(g, 40, 32, 2, 1, '#9AA3AE'); R(g, 34, 34, 2, 1, '#9AA3AE'); R(g, 40, 34, 2, 1, '#9AA3AE');
    R(g, 33, 39, 10, 1, WD); R(g, 32, 40, 12, 17, WD); R(g, 33, 41, 4, 16, '#8E5A3C'); R(g, 39, 41, 4, 16, '#8E5A3C');   // the door
    R(g, 34, 43, 2, 5, '#A8724A'); R(g, 40, 43, 2, 5, '#A8724A'); R(g, 36, 49, 1, 1, '#F2C230'); R(g, 39, 49, 1, 1, '#F2C230');
    R(g, 2, 56, 72, 2, '#B8B0A0');
    R(g, 26, 57, 24, 3, '#C9CED6'); R(g, 26, 57, 24, 1, '#E1E5EA'); R(g, 22, 60, 32, 4, '#A7ADB6'); R(g, 22, 60, 32, 1, '#C9CED6');   // steps
    [12, 63].forEach(function (x) { R(g, x - 3, 58, 7, 5, '#8E5E38'); R(g, x - 3, 58, 7, 1, '#A8724A'); circ(g, x, 55, 3, '#2E8B3E'); circ(g, x - 1, 54, 2, '#3FA34D'); });   // pot plants
    return c;
  }
  function postOffice() {   // the post office: white walls, a red roof edge and door, a red-and-white awning, an envelope sign and a brass mail slot
    var c = cv(68, 60), g = c.getContext('2d'), RD = '#D8343D', RDL = '#F0646B', RDD = '#8F1D24', GL = '#DDF3FA';
    R(g, 22, 0, 24, 1, '#3B3F46'); R(g, 22, 0, 2, 11, '#3B3F46'); R(g, 44, 0, 2, 11, '#3B3F46');
    R(g, 27, 1, 1, 2, '#7D838C'); R(g, 40, 1, 1, 2, '#7D838C');
    R(g, 24, 2, 20, 10, RDD); R(g, 25, 3, 18, 8, RD);                                                     // the sign: an envelope
    R(g, 28, 4, 12, 6, '#FFFBF0');
    [[28, 4], [29, 5], [30, 5], [31, 6], [32, 6], [33, 7]].forEach(function (p) { R(g, p[0], p[1], 1, 1, RDD); R(g, 67 - p[0], p[1], 1, 1, RDD); });
    R(g, 4, 14, 60, 44, '#FAF6EE');                                                                       // walls
    for (var y = 19; y < 50; y += 5) R(g, 4, y, 60, 1, '#ECE4D6');
    R(g, 4, 49, 60, 3, RD); R(g, 4, 49, 60, 1, RDL); R(g, 4, 55, 60, 3, '#C9C2B4');
    R(g, 1, 10, 66, 4, RD); R(g, 1, 10, 66, 1, RDL); R(g, 1, 13, 66, 1, RDD);                             // roof edge
    R(g, 2, 14, 64, 3, RDD);                                                                               // the red-and-white awning
    for (var i = 0; i < 8; i++) { var col = i % 2 ? '#FFFFFF' : RD; R(g, 2 + i * 8, 17, 8, 7, col); circ(g, 6 + i * 8, 24, 3, col); R(g, 2 + i * 8, 17, 8, 1, i % 2 ? '#FFFFFF' : RDL); }
    [6, 43].forEach(function (wx) {
      R(g, wx, 31, 19, 21, RDD); R(g, wx + 2, 33, 15, 18, GL); R(g, wx + 3, 34, 1, 3, '#FFFFFF'); R(g, wx + 4, 34, 1, 1, '#FFFFFF');
      R(g, wx - 1, 52, 21, 2, RDL); R(g, wx - 1, 53, 21, 1, RDD);
    });
    // left window: parcels and letters
    R(g, 9, 44, 7, 6, '#C99A65'); R(g, 9, 44, 7, 1, '#E3BE8A'); R(g, 12, 44, 1, 6, '#8E5E38');
    R(g, 16, 46, 5, 4, '#B98C5A'); R(g, 16, 46, 5, 1, '#D2A574'); R(g, 11, 38, 6, 6, '#D9B27A'); R(g, 11, 38, 6, 1, '#EBCB94'); R(g, 13, 38, 1, 6, '#8E5E38');
    R(g, 17, 40, 4, 3, '#FFFFFF'); R(g, 17, 40, 4, 1, '#C9CED6');
    // right window: a big stamp and letters on a shelf
    R(g, 47, 34, 10, 9, '#FFFFFF'); R(g, 48, 35, 8, 7, '#4FA3FF'); R(g, 50, 37, 2, 2, '#E0412F'); R(g, 52, 37, 2, 2, '#E0412F'); R(g, 51, 39, 2, 1, '#E0412F'); R(g, 49, 40, 6, 1, '#3FA34D');
    R(g, 46, 48, 13, 1, '#8E5E38'); R(g, 47, 45, 5, 3, '#FFFBF0'); R(g, 53, 45, 5, 3, '#FFF1C2'); R(g, 47, 45, 5, 1, '#D9D2C2');
    // the door with a brass mail slot
    R(g, 27, 30, 14, 28, RDD); R(g, 29, 32, 10, 26, RD); R(g, 31, 34, 6, 7, GL); R(g, 32, 35, 1, 2, '#FFFFFF');
    R(g, 30, 45, 8, 4, '#C99312'); R(g, 30, 45, 8, 1, '#F2C230'); R(g, 31, 46, 6, 2, '#3B3F46');
    R(g, 36, 51, 2, 2, '#F2C230');
    R(g, 25, 57, 18, 3, '#BDB6AA'); R(g, 25, 57, 18, 1, '#D6D0C6');
    return c;
  }
  function questBoard() {   // the quest board: a wooden notice board on two legs, three pinned notes and a red "!" scroll on top
    var c = cv(40, 46), g = c.getContext('2d');
    R(g, 5, 30, 3, 16, '#6E452A'); R(g, 32, 30, 3, 16, '#6E452A'); R(g, 5, 30, 1, 16, '#8F5E38'); R(g, 32, 30, 1, 16, '#8F5E38');
    R(g, 3, 44, 7, 2, '#5A3A22'); R(g, 30, 44, 7, 2, '#5A3A22');
    R(g, 1, 9, 38, 24, '#6E452A'); R(g, 2, 10, 36, 22, '#B98C5A');
    R(g, 2, 17, 36, 1, '#A8784A'); R(g, 2, 25, 36, 1, '#A8784A'); R(g, 2, 31, 36, 1, '#9A6A40');
    R(g, 0, 8, 40, 3, '#8E5A3C'); R(g, 0, 8, 40, 1, '#A8724A');
    [[5, 13, 9, 12, '#FFFBF0', '#E0412F'], [16, 15, 9, 12, '#FFF1C2', '#2F6FD0'], [27, 12, 9, 11, '#E7F3FF', '#3FA34D']].forEach(function (n) {
      R(g, n[0] + 1, n[1] + n[3], n[2], 1, '#8E5E38');                                                    // a shadow under the note
      R(g, n[0], n[1], n[2], n[3], n[4]);
      for (var ly = n[1] + 4; ly < n[1] + n[3] - 1; ly += 2) R(g, n[0] + 1, ly, ly % 4 ? n[2] - 2 : n[2] - 4, 1, '#9AA3AE');
      R(g, n[0] + 3, n[1] - 1, 2, 2, n[5]); R(g, n[0] + 3, n[1] - 1, 1, 1, '#FFFFFF');
    });
    R(g, 11, 10, 18, 1, '#6E452A');
    R(g, 11, 0, 3, 11, '#D9B27A'); R(g, 12, 0, 1, 11, '#EBCB94'); R(g, 26, 0, 3, 11, '#D9B27A'); R(g, 27, 0, 1, 11, '#EBCB94');   // the scroll
    R(g, 14, 1, 12, 9, '#FFF6DA'); R(g, 14, 9, 12, 1, '#EBD9A8');
    R(g, 19, 2, 2, 4, '#D8343D'); R(g, 19, 7, 2, 2, '#D8343D');
    return c;
  }
  function stage() {   // the outdoor stage: a wooden deck, a red curtain on a wooden frame, bunting and two little spotlights
    var c = cv(104, 60), g = c.getContext('2d'), W0 = '#6E452A', W1 = '#8E5E38', W2 = '#B98C5A', W3 = '#C99A65', CU = '#B4232C', CUD = '#8F1D24', CUL = '#D8343D', GD = '#F2C230';
    R(g, 6, 6, 5, 36, W0); R(g, 93, 6, 5, 36, W0); R(g, 7, 6, 1, 36, '#8F5E38'); R(g, 94, 6, 1, 36, '#8F5E38');   // posts and the top beam
    R(g, 11, 7, 82, 34, CU);                                                                              // the curtain
    for (var x = 13; x < 91; x += 5) { R(g, x, 12, 1, 29, CUD); R(g, x + 2, 12, 1, 29, CUL); }
    R(g, 51, 12, 2, 29, CUD);
    R(g, 11, 7, 82, 5, CUD); for (var k = 0; k < 10; k++) { circ(g, 15 + k * 8, 11, 3, CUD); R(g, 15 + k * 8, 14, 1, 1, GD); }
    R(g, 11, 8, 82, 1, GD);
    R(g, 3, 3, 98, 4, W0); R(g, 3, 3, 98, 1, '#8F5E38');
    var BUNT = ['#FFC531', '#4FA3FF', '#3FA34D', '#F28AB8', '#FFFFFF'];
    for (x = 8; x <= 95; x++) R(g, x, 7 + Math.round(4 * Math.sin(Math.PI * (x - 8) / 87)), 1, 1, '#F6F2E7');
    for (k = 0; k < 13; k++) {
      var bx = 10 + k * 7, by = 8 + Math.round(4 * Math.sin(Math.PI * (bx + 2 - 8) / 87)), bc = BUNT[k % BUNT.length];
      R(g, bx, by, 5, 2, bc); R(g, bx + 1, by + 2, 3, 1, bc); R(g, bx + 2, by + 3, 1, 1, bc);
    }
    R(g, 1, 40, 102, 6, W3); R(g, 1, 40, 102, 1, '#E3BE8A'); R(g, 1, 43, 102, 1, '#B98C5A');             // the deck
    R(g, 1, 46, 102, 11, W1); for (x = 5; x < 102; x += 8) R(g, x, 46, 1, 11, W0); R(g, 1, 46, 102, 1, '#A8724A'); R(g, 1, 56, 102, 1, '#5E3B22');
    R(g, 42, 53, 20, 3, W2); R(g, 42, 53, 20, 1, '#D2A574'); R(g, 40, 56, 24, 4, W2); R(g, 40, 56, 24, 1, '#D2A574'); R(g, 40, 59, 24, 1, W0);   // steps
    [14, 84].forEach(function (lx) {                                                                      // two spotlights on the deck
      R(g, lx, 35, 6, 5, '#3B3F46'); R(g, lx + 1, 35, 4, 3, '#FFE59A'); R(g, lx + 1, 35, 1, 1, '#FFF7D6'); R(g, lx + 2, 40, 2, 1, '#3B3F46');
    });
    return c;
  }
  var CHESS_DX = 61;   // how far table 2 stands to the right of table 1 (the corner is 101 wide): shared by the picture, the spot, the blocked area and the stools
  function chessCorner() {   // two short wooden tables seen from above, like picnic(): a wide top with a flat 8x8 board on it (far rows 1px, near rows 2px), little upright pieces standing on it, and a round stool at each side
    var c = cv(CHESS_DX + 40, 30), g = c.getContext('2d'), OUT = '#4A2F1B', W0 = '#6E452A', W1 = '#8E5E38', W3 = '#B98C5A', W4 = '#D2A574', W5 = '#E3BE8A', LT = '#f0d9b5', DK = '#b58863', SH = 'rgba(0,0,0,.18)';
    var RH = [1, 1, 1, 1, 1, 1, 2, 2], RY = [], y0 = 8;   // the board's row heights: the far rows are squashed, so it lies flat
    RH.forEach(function (h, j) { RY[j] = y0; y0 += h; });
    var SPR = {   // each piece's body, 3px wide, top to bottom: a dark outline all round; the black ones have a little shine
      k: ['.x.', 'xxx', '.x.', 'xxx'],          // the king: a cross on top, the tallest
      q: ['x.x', '.x.', 'xxx'],                 // the queen: a crown
      r: ['x.x', 'xxx', 'xxx'],                 // the rook: a flat top with a notch
      p: ['.x.', 'xxx']                         // the pawn: a small round head
    };
    function piece(tx, kind, black, i, j) {   // stands on square (i, j): its base sits on the square, the rest pokes up above the board
      var s = SPR[kind], x = tx + 2 + 3 * i, by = RY[j] + RH[j] - 1, top = by - s.length + 1;
      function on(xx, yy) { return yy >= 0 && yy < s.length && xx >= 0 && xx < 3 && s[yy].charAt(xx) === 'x'; }
      R(g, x + 1, by + 1, 3, 1, 'rgba(0,0,0,.28)');                                              // a tiny shadow on the board
      for (var yy = -1; yy <= s.length; yy++) for (var xx = -1; xx <= 3; xx++) {
        if (on(xx, yy)) R(g, x + xx, top + yy, 1, 1, black ? (xx === 0 && !on(xx, yy - 1) ? '#6A6A7C' : '#34343F') : (xx === 2 && yy === s.length - 1 ? '#D9D2C6' : '#FFFFFF'));
        else if (on(xx - 1, yy) || on(xx + 1, yy) || on(xx, yy - 1) || on(xx, yy + 1)) R(g, x + xx, top + yy, 1, 1, black ? '#0E0E13' : '#3B2A1E');
      }
    }
    function stool(x) {   // a low round stool seen from the same angle: the round seat top, its side, two short legs
      oval(g, x + 2, 25, 3, 1, SH);
      R(g, x + 1, 23, 1, 2, W0); R(g, x + 3, 23, 1, 2, OUT);
      R(g, x + 1, 18, 3, 1, OUT); R(g, x, 19, 5, 4, OUT);
      R(g, x + 1, 19, 3, 1, W5); R(g, x + 1, 20, 3, 1, W4); R(g, x, 20, 1, 1, W3); R(g, x + 4, 20, 1, 1, W3); R(g, x, 21, 5, 1, W1); R(g, x, 22, 5, 1, W0);
    }
    var BOARDS = [
      [['r', 1, 1, 0], ['k', 1, 6, 1], ['p', 1, 4, 2], ['q', 0, 2, 4], ['p', 0, 5, 5], ['k', 0, 4, 7]],
      [['k', 1, 2, 0], ['p', 1, 6, 2], ['q', 1, 4, 3], ['p', 0, 1, 5], ['r', 0, 6, 6], ['k', 0, 3, 7]]];
    var DIG = [['.x.', 'xx.', '.x.', '.x.', 'xxx'], ['xxx', '..x', 'xxx', 'x..', 'xxx']];   // the numbers 1 and 2, 3x5
    [0, CHESS_DX].forEach(function (ox, n) {
      var tx = ox + 6;
      R(g, tx + 1, 25, 26, 3, SH); R(g, tx + 3, 28, 22, 1, SH);                                     // a soft shadow on the grass
      R(g, tx + 1, 25, 2, 3, W0); R(g, tx + 2, 25, 1, 3, OUT); R(g, tx + 25, 25, 2, 3, W0); R(g, tx + 26, 25, 1, 3, OUT);   // short legs at the front corners
      R(g, tx + 5, 25, 1, 1, OUT); R(g, tx + 22, 25, 1, 1, OUT);                                   // ...and the back ones, just showing
      R(g, tx + 1, 4, 26, 1, W0); R(g, tx, 5, 28, 17, W4); R(g, tx + 1, 5, 26, 1, W5); R(g, tx + 27, 6, 1, 15, W3);   // the wide wooden top, its back edge catching the light
      R(g, tx, 21, 28, 1, W3); R(g, tx, 22, 28, 1, W1); R(g, tx, 23, 28, 2, W0); R(g, tx + 1, 24, 26, 1, OUT);       // the front edge: a darker apron
      R(g, tx + 1, 7, 26, 12, W0);                                                                 // the board's thin dark border...
      for (var j = 0; j < 8; j++) for (var i = 0; i < 8; i++) R(g, tx + 2 + i * 3, RY[j], 3, RH[j], (i + j) % 2 ? DK : LT);   // ...and its 8x8 squares
      R(g, tx + 1, 19, 26, 1, OUT);                                                                // the board's front edge: it has a little thickness
      BOARDS[n].forEach(function (b) { piece(tx, b[0], b[1], b[2], b[3]); });
      var px = tx + 10;   // the number plate: a small cream wooden tag on the front edge, a dark digit on it (not over the board)
      R(g, px, 21, 7, 7, OUT); R(g, px + 1, 22, 5, 5, '#F6E7C6'); R(g, px + 1, 26, 5, 1, '#E3CFA0');
      DIG[n].forEach(function (row, yy) { for (var xx = 0; xx < 3; xx++) if (row.charAt(xx) === 'x') R(g, px + 2 + xx, 22 + yy, 1, 1, '#3B2A1E'); });
      stool(ox); stool(ox + 35);
    });
    return c;
  }
  function musicCorner() {   // Góc Âm Nhạc: a little cream shop with a teal roof, a note on its sign, and a red jukebox glowing in the window
    var c = cv(64, 56), g = c.getContext('2d'), OUT = '#4A2F1B', WALL = '#F6E7C6', WALL2 = '#E5CFA0', RF = '#2D8C93', RFD = '#1F6A70', RFL = '#55B8BD', WD = '#8E5E38', WDD = '#6E452A', GOLD = '#F2C230', RED = '#C73A3A', REDD = '#8F2328', GLASS = '#BFE4F2';
    R(g, 3, 53, 58, 3, 'rgba(0,0,0,.16)');                                              // a soft shadow on the grass
    R(g, 5, 24, 54, 29, OUT); R(g, 6, 25, 52, 27, WALL); R(g, 6, 48, 52, 4, WALL2);      // the walls
    for (var i = 0; i < 10; i++) { var x0 = 10 - i, w = 44 + 2 * i; R(g, x0, 14 + i, w, 1, OUT); R(g, x0 + 1, 14 + i, w - 2, 1, i % 3 === 2 ? RFD : RF); if (i % 3 === 0) for (var k = x0 + 3 + (i % 2) * 2; k < x0 + w - 3; k += 6) R(g, k, 14 + i, 2, 1, RFL); }   // the roof, with shingle rows
    R(g, 1, 24, 62, 1, OUT); R(g, 11, 13, 42, 1, OUT); R(g, 2, 23, 60, 1, RFL);          // eave and ridge
    R(g, 27, 11, 2, 3, OUT); R(g, 35, 11, 2, 3, OUT);                                  // the sign's two posts
    R(g, 23, 0, 18, 12, OUT); R(g, 24, 1, 16, 10, '#FFF1C9'); R(g, 24, 10, 16, 1, '#E8CE8A');   // the sign board
    R(g, 28, 7, 3, 3, OUT); R(g, 34, 6, 3, 3, OUT); R(g, 30, 2, 1, 7, OUT); R(g, 36, 2, 1, 6, OUT); R(g, 30, 2, 7, 2, OUT);   // two beamed notes
    R(g, 8, 28, 28, 22, OUT); R(g, 9, 29, 26, 20, GLASS); R(g, 9, 29, 26, 20, '#6B5A82');   // the window, dark inside
    R(g, 14, 33, 14, 15, REDD); R(g, 15, 31, 12, 3, RED); R(g, 17, 30, 8, 1, RED); R(g, 14, 33, 1, 15, GOLD); R(g, 27, 33, 1, 15, GOLD);   // the jukebox: arched top, gold sides
    R(g, 17, 34, 8, 5, '#FFE9A6'); R(g, 18, 35, 2, 3, RED); R(g, 21, 35, 2, 3, '#2F9FD6'); R(g, 24, 35, 1, 3, GOLD);   // its lit display
    R(g, 17, 41, 8, 5, '#3A2A22'); for (var q = 0; q < 3; q++) for (var r = 0; r < 2; r++) R(g, 18 + q * 3, 42 + r * 2, 1, 1, '#7A6A5A');   // the speaker grille
    R(g, 11, 30, 1, 7, 'rgba(255,255,255,.55)'); R(g, 12, 38, 1, 3, 'rgba(255,255,255,.4)');   // a shine on the glass
    for (var s = 0; s < 7; s++) { R(g, 8 + s * 4, 25, 4, 3, s % 2 ? '#FFF1C9' : RED); R(g, 8 + s * 4, 28, 4, 1, s % 2 ? WALL2 : REDD); }   // the striped awning
    R(g, 7, 49, 30, 2, WD); R(g, 7, 51, 30, 1, WDD);                                    // the window sill
    R(g, 41, 32, 13, 21, OUT); R(g, 42, 33, 11, 19, WD); R(g, 44, 35, 7, 7, GLASS); R(g, 44, 35, 1, 3, 'rgba(255,255,255,.6)'); R(g, 43, 44, 9, 7, WDD); R(g, 50, 45, 1, 2, GOLD);   // the door
    R(g, 39, 52, 17, 2, '#BDB09A'); R(g, 39, 54, 17, 1, '#9A8E78');                     // the doorstep
    return c;
  }
  function photoArch(kind) {   // a photo-spot arch on two planters: 'plain' (flowers), 'xmas' (pine garland, bows, lights) or 'tet' (red and gold, apricot blossoms, two lanterns)
    var c = cv(56, 60), g = c.getContext('2d'), r = rng(kind === 'xmas' ? 77 : kind === 'tet' ? 88 : 66), GD = '#F2C230';
    var P3 = kind === 'xmas' ? ['#1E5E3A', '#24744A', '#3C9C55'] : kind === 'tet' ? ['#B4232C', '#D8343D', '#E24A50'] : ['#25773A', '#3FA34D', '#62BE5E'];
    var edge = kind === 'tet' ? GD : P3[0];
    function leaf(x, y, isEdge) { var q = r(); R(g, x, y, 1, 1, isEdge ? edge : q < .25 ? P3[0] : q < .8 ? P3[1] : P3[2]); }
    for (var y = 0; y <= 26; y++) for (var x = 0; x < 56; x++) { var d = Math.sqrt((x + .5 - 28) * (x + .5 - 28) + (y + .5 - 27) * (y + .5 - 27)); if (d >= 17 && d <= 23) leaf(x, y, d < 18 || d > 22); }
    for (y = 27; y < 54; y++) for (x = 5; x <= 50; x++) if (x <= 10 || x >= 45) leaf(x, y, x === 5 || x === 10 || x === 45 || x === 50);
    [2, 42].forEach(function (px) { R(g, px + 1, 53, 10, 7, '#8E5E38'); R(g, px, 52, 12, 2, '#B98C5A'); R(g, px, 52, 12, 1, '#D2A574'); R(g, px + 3, 56, 6, 1, '#A8724A'); R(g, px + 1, 59, 10, 1, '#6E452A'); });
    var pts = [];
    for (var i = 0; i <= 16; i++) pts.push([Math.floor(28 + 20 * Math.cos(Math.PI * (1 - i / 16))), Math.floor(27 - 20 * Math.sin(Math.PI * i / 16))]);
    for (y = 31; y < 52; y += 5) { pts.push([7, y]); pts.push([48, y]); }
    function bow(bx, by) { R(g, bx - 4, by - 1, 3, 3, '#D8343D'); R(g, bx + 1, by - 1, 3, 3, '#D8343D'); R(g, bx - 3, by, 1, 1, '#8F1D24'); R(g, bx + 2, by, 1, 1, '#8F1D24'); R(g, bx - 1, by - 1, 2, 2, '#B4232C'); R(g, bx - 2, by + 1, 1, 3, '#D8343D'); R(g, bx + 1, by + 1, 1, 3, '#D8343D'); }
    if (kind === 'xmas') {
      var LIGHTS = ['#FFE59A', '#E0412F', '#4FA3FF', '#FFC531'];
      pts.forEach(function (p, n) { R(g, p[0], p[1], 1, 2, LIGHTS[n % 4]); R(g, p[0], p[1], 1, 1, '#FFFFFF'); });
      for (i = 1; i < 16; i += 2) { var lx = Math.floor(28 + 21 * Math.cos(Math.PI * (1 - i / 16))), ly = Math.floor(27 - 21 * Math.sin(Math.PI * i / 16)); R(g, lx, ly, 1, 1, LIGHTS[(i + 2) % 4]); }
      bow(28, 5); bow(8, 28); bow(48, 28);
    } else if (kind === 'tet') {
      pts.forEach(function (p, n) {                                                                       // apricot blossoms (hoa mai)
        if (n % 2) { R(g, p[0] - 1, p[1], 3, 1, '#FFD23F'); R(g, p[0], p[1] - 1, 1, 3, '#FFD23F'); R(g, p[0], p[1], 1, 1, '#F28C28'); }
        else { R(g, p[0] - 1, p[1] - 1, 2, 2, '#FFE07A'); R(g, p[0], p[1], 1, 1, '#F2A900'); R(g, p[0] + 1, p[1] + 1, 1, 1, '#3FA34D'); }
      });
      [16, 39].forEach(function (lx) {                                                                    // two red lanterns
        R(g, lx, 14, 1, 5, GD); R(g, lx - 2, 19, 5, 1, GD); R(g, lx - 2, 20, 5, 6, '#D8343D'); R(g, lx - 3, 21, 7, 4, '#D8343D');
        R(g, lx - 2, 21, 1, 3, '#F0646B'); R(g, lx + 2, 21, 1, 4, '#8F1D24'); R(g, lx, 20, 1, 6, '#B4232C'); R(g, lx - 2, 26, 5, 1, GD); R(g, lx, 27, 1, 3, GD);
      });
    } else {
      var FL = ['#FF8FB1', '#FFFFFF', '#FFD23F', '#B9A6FF', '#FF6B8A'];
      pts.forEach(function (p, n) { var fc = FL[n % FL.length]; R(g, p[0] - 1, p[1], 3, 1, fc); R(g, p[0], p[1] - 1, 1, 3, fc); R(g, p[0], p[1], 1, 1, '#F2A900'); });
    }
    return c;
  }
  function fishSpot() {   // the end of the fishing dock: planks over the water, a bucket, a rod held out over the water and a bobber in a ripple
    var c = cv(28, 20), g = c.getContext('2d');
    R(g, 1, 0, 26, 13, '#6E452A');
    for (var y = 0; y < 12; y += 4) { R(g, 2, y, 24, 3, '#B98C5A'); R(g, 2, y, 24, 1, '#D2A574'); }
    R(g, 1, 12, 26, 1, '#5E3B22'); R(g, 1, 13, 3, 4, '#5E3B22'); R(g, 24, 13, 3, 4, '#5E3B22');            // posts standing in the water
    R(g, 0, 17, 5, 1, '#8FD3F4'); R(g, 23, 17, 5, 1, '#8FD3F4');
    R(g, 3, 2, 7, 8, '#5A5F66'); R(g, 4, 3, 5, 6, '#8A8F99'); R(g, 3, 2, 7, 2, '#A7ADB6'); R(g, 4, 2, 5, 1, '#3FA9E0'); R(g, 5, 5, 1, 3, '#A7ADB6');   // the bucket
    R(g, 6, 1, 2, 2, '#E8A33A'); R(g, 5, 0, 1, 1, '#E8A33A'); R(g, 8, 0, 1, 1, '#E8A33A');                // a fish tail in the bucket
    for (var t = 0; t <= 12; t++) R(g, 12 + Math.round(t * 7 / 12), 3 + t, 1, 1, t < 3 ? '#3B3F46' : t > 10 ? '#D2A574' : '#7A4E2D');   // the rod
    R(g, 13, 5, 2, 2, '#A7ADB6');
    R(g, 20, 15, 1, 2, '#E6F7FF'); R(g, 20, 17, 2, 2, '#E0412F'); R(g, 20, 17, 2, 1, '#FFFFFF');            // line and bobber
    R(g, 17, 19, 8, 1, '#8FD3F4'); R(g, 16, 18, 1, 1, '#8FD3F4'); R(g, 25, 18, 1, 1, '#8FD3F4');
    return c;
  }
  function lockGate(col) {   // a closed wooden double gate with a padlock; the top rail, the post caps and the little flag are in the level colour
    var c = cv(56, 44), g = c.getContext('2d'), CL = tone(col, .4), CD = tone(col, -.3);
    R(g, 0, 8, 6, 36, '#6E452A'); R(g, 50, 8, 6, 36, '#6E452A'); R(g, 1, 8, 1, 36, '#8F5E38'); R(g, 51, 8, 1, 36, '#8F5E38');
    R(g, 0, 6, 6, 3, col); R(g, 0, 6, 6, 1, CL); R(g, 50, 6, 6, 3, col); R(g, 50, 6, 6, 1, CL);
    R(g, 6, 12, 44, 30, '#6E452A');
    for (var x = 7; x < 49; x += 4) { R(g, x, 13, 3, 29, '#B98C5A'); R(g, x, 13, 1, 29, '#D2A574'); }
    R(g, 6, 36, 44, 3, '#8E5E38'); R(g, 6, 36, 44, 1, '#A8724A');
    for (var t = 0; t <= 17; t++) { var y = 34 - Math.round(t * 18 / 17); R(g, 8 + t, y, 2, 2, '#8E5E38'); R(g, 46 - t, y, 2, 2, '#8E5E38'); }   // Z braces
    R(g, 27, 12, 2, 30, '#5E3B22');
    R(g, 4, 10, 48, 4, col); R(g, 4, 10, 48, 1, CL); R(g, 4, 13, 48, 1, CD);                               // the top rail
    [16, 32].forEach(function (hy) { R(g, 6, hy, 3, 2, '#5A5F66'); R(g, 47, hy, 3, 2, '#5A5F66'); });
    R(g, 21, 25, 5, 3, '#7D838C'); R(g, 30, 25, 5, 3, '#7D838C');                                          // hasp and padlock
    R(g, 26, 19, 4, 1, '#A7ADB6'); R(g, 25, 20, 1, 4, '#7D838C'); R(g, 30, 20, 1, 4, '#7D838C');
    R(g, 23, 24, 10, 8, '#8A6A12'); R(g, 24, 25, 8, 6, '#F2C230'); R(g, 24, 25, 8, 1, '#FFE07A'); R(g, 24, 30, 8, 1, '#C99312'); R(g, 27, 26, 2, 3, '#3B2A1A');
    R(g, 2, 0, 1, 6, '#5A5F66'); R(g, 3, 0, 8, 5, col); R(g, 3, 0, 8, 1, CL); R(g, 3, 4, 8, 1, CD); g.clearRect(9, 2, 2, 1);   // the flag
    return c;
  }
  function levelPost(col) {   // a short fence post with a cap and a ribbon in the level colour
    var c = cv(8, 20), g = c.getContext('2d'), CL = tone(col, .4), CD = tone(col, -.3);
    R(g, 2, 5, 4, 14, '#6E452A'); R(g, 2, 5, 1, 14, '#8F5E38'); R(g, 1, 18, 6, 2, '#5A3A22');
    R(g, 2, 1, 4, 1, col); R(g, 1, 2, 6, 4, col); R(g, 2, 2, 2, 1, CL); R(g, 1, 5, 6, 1, CD);
    R(g, 2, 9, 4, 2, col); R(g, 2, 9, 4, 1, CL); R(g, 6, 10, 1, 4, col); R(g, 7, 12, 1, 2, CD);
    return c;
  }
  function bridgeGate() {   // a barrier across the bridge: a red-and-white striped bar, two warning lamps, a hazard plate and a cone
    var c = cv(48, 44), g = c.getContext('2d');
    R(g, 4, 10, 5, 34, '#6E452A'); R(g, 39, 10, 5, 34, '#6E452A'); R(g, 5, 10, 1, 34, '#8F5E38'); R(g, 40, 10, 1, 34, '#8F5E38');
    R(g, 2, 42, 9, 2, '#5A3A22'); R(g, 37, 42, 9, 2, '#5A3A22');
    [4, 39].forEach(function (lx) { R(g, lx, 6, 5, 4, '#3B3F46'); R(g, lx + 1, 7, 3, 3, '#FFC531'); R(g, lx + 1, 7, 1, 1, '#FFF1A0'); });
    R(g, 4, 28, 40, 4, '#8E5E38'); R(g, 4, 28, 40, 1, '#B98C5A'); R(g, 4, 31, 40, 1, '#6E452A');
    R(g, 1, 14, 46, 8, '#5E3B22');
    for (var y = 15; y < 21; y++) for (var x = 2; x < 46; x++) R(g, x, y, 1, 1, Math.floor((x - y + 64) / 4) % 2 ? '#FFFBF0' : '#E2483D');
    R(g, 23, 22, 2, 1, '#5A5F66'); R(g, 19, 23, 10, 6, '#3B3F46'); R(g, 20, 24, 8, 4, '#FFC531');          // the hazard plate
    for (y = 24; y < 28; y++) for (x = 20; x < 28; x++) if ((x + y) % 4 < 2) R(g, x, y, 1, 1, '#3B3F46');
    for (var i = 0; i < 12; i++) {                                                                       // the cone
      var hw = Math.floor(i / 2.2), wh = i === 4 || i === 5 || i === 8;
      R(g, 14 - hw, 30 + i, hw * 2 + 1, 1, wh ? '#FFFBF0' : '#FF8A3D'); if (hw) R(g, 15, 30 + i, hw, 1, wh ? '#D9D2C2' : '#D9661E');
    }
    R(g, 7, 42, 15, 2, '#C9601E'); R(g, 7, 42, 15, 1, '#E8892B');
    return c;
  }
  function flowerBed() {   // a raised bed: a wooden border full of mixed flowers
    var c = cv(64, 36), g = c.getContext('2d'), r = rng(4242);
    R(g, 1, 6, 62, 3, '#B98C5A'); R(g, 1, 6, 62, 1, '#D2A574'); R(g, 1, 6, 3, 20, '#9A6A40'); R(g, 60, 6, 3, 20, '#9A6A40');
    R(g, 4, 9, 56, 15, '#5E3720');
    for (var k = 0; k < 40; k++) R(g, 5 + Math.floor(r() * 54), 10 + Math.floor(r() * 13), 2, 1, r() < .5 ? '#7A4A2A' : '#4E9A34');
    var FC = ['#E0412F', '#FFD23F', '#B06BFF', '#FF8FB1', '#FFFFFF', '#F28C28', '#4FA3FF'], n = 0;
    [13, 18, 23].forEach(function (yb, row) {
      for (var x = 7 + row * 3; x < 58; x += 6 + Math.floor(r() * 2)) {
        var fc = FC[n % FC.length], type = n % 3; n++;
        R(g, x, yb - 4, 1, 4, '#3E8E2E'); R(g, x + 1, yb - 2, 1, 1, '#5DB54A'); R(g, x - 1, yb - 3, 1, 1, '#5DB54A');
        if (type === 0) { R(g, x - 1, yb - 6, 3, 1, fc); R(g, x, yb - 7, 1, 3, fc); R(g, x, yb - 6, 1, 1, '#F2A900'); }
        else if (type === 1) { R(g, x - 1, yb - 7, 3, 2, fc); R(g, x - 1, yb - 8, 1, 1, fc); R(g, x + 1, yb - 8, 1, 1, fc); }
        else { R(g, x - 1, yb - 7, 3, 3, fc); R(g, x, yb - 6, 1, 1, tone(fc, .45)); }
      }
    });
    R(g, 1, 24, 62, 11, '#8E5E38'); R(g, 1, 24, 62, 2, '#B98C5A'); R(g, 1, 24, 62, 1, '#D2A574'); R(g, 1, 29, 62, 1, '#6E452A'); R(g, 1, 34, 62, 1, '#5E3B22');
    R(g, 1, 24, 3, 11, '#7A4E2D'); R(g, 60, 24, 3, 11, '#7A4E2D'); R(g, 6, 27, 1, 1, '#5A5F66'); R(g, 57, 27, 1, 1, '#5A5F66'); R(g, 6, 31, 1, 1, '#5A5F66'); R(g, 57, 31, 1, 1, '#5A5F66');
    return c;
  }
  function troughDouble() {   // a long water trough with two parts
    var c = cv(32, 16), g = c.getContext('2d');
    R(g, 3, 11, 3, 5, '#6E452A'); R(g, 26, 11, 3, 5, '#6E452A');
    R(g, 1, 3, 30, 9, '#8E5E38'); R(g, 0, 2, 32, 2, '#B98C5A'); R(g, 0, 2, 32, 1, '#D2A574');
    R(g, 2, 4, 13, 3, '#3FA9E0'); R(g, 17, 4, 13, 3, '#3FA9E0'); R(g, 3, 4, 5, 1, '#8FD3F4'); R(g, 19, 4, 5, 1, '#8FD3F4'); R(g, 10, 5, 3, 1, '#2D86C0'); R(g, 25, 5, 3, 1, '#2D86C0');
    R(g, 15, 3, 2, 9, '#6E452A'); R(g, 1, 8, 30, 1, '#6E452A');
    R(g, 7, 3, 2, 9, '#5A5F66'); R(g, 23, 3, 2, 9, '#5A5F66'); R(g, 1, 11, 30, 1, '#5E3B22');
    return c;
  }
  function mailboxLit() {   // the mailbox (same size as mailbox()) with its flag up and a soft yellow glow: there is new mail
    var c = cv(10, 17), g = c.getContext('2d'), GLOW = 'rgba(255,214,64,.6)';
    R(g, 0, 1, 7, 1, GLOW); R(g, 0, 8, 4, 1, GLOW); R(g, 6, 8, 4, 1, GLOW);
    R(g, 4, 7, 2, 10, '#7A4E2D'); R(g, 0, 2, 10, 6, '#2F6FD0'); R(g, 0, 2, 10, 1, '#FFE59A'); R(g, 1, 4, 3, 3, '#1F4E9A');
    R(g, 1, 4, 3, 2, '#FFFBF0'); R(g, 1, 4, 3, 1, '#FFD23F');                                              // a letter in the door
    R(g, 9, 0, 1, 5, '#FF4A3A'); R(g, 6, 0, 3, 2, '#FF4A3A'); R(g, 6, 0, 3, 1, '#FF8A7A');                 // the flag, up
    R(g, 0, 0, 1, 1, '#FFF1A0'); R(g, 4, 0, 1, 1, '#FFF1A0');
    return c;
  }

  /* ---------- pets that follow the farmer: drawn once into 20x20 frames (feet on the bottom row), like the penguin ---------- */
  var PETS = ['cat', 'dog', 'bunny', 'hamster', 'duckling', 'turtle'];
  function blob(g, cx, cy, rx, ry, fill, line) { oval(g, cx, cy, rx + 1, ry + 1, line); oval(g, cx, cy, rx, ry, fill); }
  var PET_ART = {   // (g, dir, f): dir 'down' | 'up' | 'right'; f = walking frame 0 or 1; the middle is x = 10, the feet touch row 19
    cat: function (g, dir, f) {
      var L = '#7A3F17', A = '#F29A44', B = '#FFC27A', S = '#D9782A', W = '#FFF6E8', E = '#24323F', N = '#F28AB8';
      function paw(px, py, col) { R(g, px - 1, py, 4, 2, L); R(g, px, py, 2, 1, col); }
      if (dir === 'right') {
        R(g, 1, 5, 3, 9, L); R(g, 2, 6, 1, 7, A); R(g, 2, 6, 1, 2, S);
        [[5, 1], [8, 0], [11, 0], [14, 1]].forEach(function (l, i) { var up = (i % 2) === (f ? 1 : 0) ? 1 : 0; R(g, l[0], 14, 2, 6 - up, L); R(g, l[0], 14, 1, 4 - up, l[1] ? S : A); });
        blob(g, 9, 12, 5, 3, A, L); R(g, 6, 10, 1, 2, S); R(g, 9, 10, 1, 2, S); R(g, 6, 14, 6, 1, B);
        R(g, 11, 1, 1, 2, L); R(g, 11, 2, 3, 3, L); R(g, 12, 3, 1, 1, N); R(g, 16, 1, 1, 2, L); R(g, 14, 2, 3, 3, L); R(g, 15, 3, 1, 1, N);
        blob(g, 14, 7, 3, 3, A, L); R(g, 13, 5, 1, 2, S);
        R(g, 16, 6, 1, 2, E); R(g, 16, 9, 2, 1, W); R(g, 17, 8, 1, 1, N);
      } else {
        var back = dir === 'up';
        function tail() { R(g, 14, 9, 3, 7, L); R(g, 15, 10, 1, 5, A); R(g, 15, 10, 1, 1, S); }
        if (!back) tail();
        blob(g, 10, 14, 4, 3, A, L);
        if (back) { R(g, 7, 13, 1, 2, S); R(g, 10, 12, 1, 3, S); R(g, 13, 13, 1, 2, S); tail(); } else oval(g, 10, 15, 2, 2, W);
        paw(7, f ? 18 : 17, back ? A : W); paw(12, f ? 17 : 18, back ? A : W);
        R(g, 5, 1, 1, 1, L); R(g, 5, 2, 2, 1, L); R(g, 5, 3, 3, 2, L); R(g, 15, 1, 1, 1, L); R(g, 14, 2, 2, 1, L); R(g, 13, 3, 3, 2, L);
        if (!back) { R(g, 6, 3, 1, 1, N); R(g, 14, 3, 1, 1, N); }
        blob(g, 10, 8, 5, 4, A, L);
        if (back) { R(g, 8, 5, 1, 3, S); R(g, 10, 4, 1, 3, S); R(g, 12, 5, 1, 3, S); }
        else { R(g, 9, 4, 1, 2, S); R(g, 11, 4, 1, 2, S); R(g, 7, 7, 1, 2, E); R(g, 13, 7, 1, 2, E); R(g, 8, 10, 5, 2, W); R(g, 10, 9, 1, 1, N); R(g, 9, 11, 1, 1, B); R(g, 11, 11, 1, 1, B); }
      }
    },
    dog: function (g, dir, f) {
      var L = '#4E2F1A', A = '#C98A4E', B = '#E3B07A', D = '#7A4E2D', W = '#FFF6E8', E = '#24323F', T = '#F06A7A', C = '#E0412F', GD = '#F2C230';
      function paw(px, py, col) { R(g, px - 1, py, 4, 2, L); R(g, px, py, 2, 1, col); }
      if (dir === 'right') {
        R(g, 2, 6 - f, 3, 6, L); R(g, 3, 7 - f, 1, 4, A);
        [[4, 1], [7, 0], [11, 1], [14, 0]].forEach(function (l, i) { var up = (i % 2) === (f ? 1 : 0) ? 1 : 0; R(g, l[0], 14, 2, 6 - up, L); R(g, l[0], 14, 1, 4 - up, l[1] ? D : A); });
        blob(g, 9, 12, 5, 3, A, L); R(g, 5, 14, 7, 1, B); R(g, 7, 9, 3, 1, B);
        blob(g, 13, 7, 3, 3, A, L); R(g, 15, 7, 4, 4, L); R(g, 15, 8, 3, 2, B); R(g, 18, 7, 1, 2, E); R(g, 16, 10, 1, 1, T);
        R(g, 10, 5, 3, 6, L); R(g, 11, 6, 1, 4, D);
        R(g, 14, 6, 1, 1, E); R(g, 12, 10, 2, 3, C); R(g, 12, 12, 1, 1, GD);
      } else {
        var back = dir === 'up';
        if (!back) { R(g, 14 + f, 8, 3, 5, L); R(g, 15 + f, 9, 1, 3, A); }
        blob(g, 10, 14, 4, 3, A, L);
        if (!back) { R(g, 9, 14, 3, 3, W); R(g, 8, 15, 5, 1, W); }
        else { R(g, 9 + (f ? -1 : 1), 12, 3, 6, L); R(g, 10 + (f ? -1 : 1), 13, 1, 4, A); }
        paw(7, f ? 18 : 17, back ? A : W); paw(12, f ? 17 : 18, back ? A : W);
        blob(g, 10, 8, 5, 4, A, L); R(g, 8, 4, 5, 1, B);
        R(g, 3, 5, 3, 7, L); R(g, 4, 6, 1, 5, D); R(g, 15, 5, 3, 7, L); R(g, 16, 6, 1, 5, D);
        R(g, 6, 12, 9, 1, C);
        if (!back) { R(g, 10, 13, 1, 1, GD); R(g, 7, 7, 1, 2, E); R(g, 13, 7, 1, 2, E); oval(g, 10, 10, 2, 1, W); R(g, 9, 9, 3, 1, E); R(g, 10, 10, 1, 1, E); R(g, 10, 11, 1, 1, T); }
      }
    },
    bunny: function (g, dir, f) {
      var L = '#8A8F99', A = '#F7F5EF', S = '#DCD8CE', N = '#F4A3BE', E = '#24323F';
      if (dir === 'right') {
        g.save(); g.translate(0, -f);
        blob(g, 8, 13, 5, 4, A, L); R(g, 5, 15, 6, 1, S); blob(g, 3, 12, 1, 1, '#FFFFFF', L);
        R(g, 9, 0, 3, 8, L); R(g, 10, 1, 1, 6, S); R(g, 12, 1, 3, 7, L); R(g, 13, 2, 1, 5, N);
        blob(g, 13, 9, 3, 3, A, L); R(g, 14, 8, 1, 1, E); R(g, 16, 10, 1, 1, N); R(g, 15, 11, 1, 1, S);
        g.restore();
        R(g, 3 - f, 18, 7, 2, L); R(g, 4 - f, 18, 5, 1, A); R(g, 12 + f, 18, 4, 2, L); R(g, 13 + f, 18, 2, 1, A);   // a long hind foot and a front paw
      } else {
        var back = dir === 'up';
        R(g, 5, 18, 4, 2, L); R(g, 6, 18, 2, 1, A); R(g, 12, 18, 4, 2, L); R(g, 13, 18, 2, 1, A);
        g.save(); g.translate(0, -f);
        blob(g, 10, 15, 4, 3, A, L);
        if (back) blob(g, 10, 16, 1, 1, '#FFFFFF', L); else { R(g, 8, 16, 2, 1, S); R(g, 11, 16, 2, 1, S); }
        R(g, 6, 0, 4, 8, L); R(g, 7, 1, 2, 6, A); R(g, 11, 0, 4, 8, L); R(g, 12, 1, 2, 6, A);
        if (!back) { R(g, 8, 2, 1, 4, N); R(g, 12, 2, 1, 4, N); }
        blob(g, 10, 9, 4, 3, A, L);
        if (!back) { R(g, 8, 8, 1, 2, E); R(g, 12, 8, 1, 2, E); R(g, 10, 10, 1, 1, N); R(g, 10, 11, 1, 1, L); R(g, 7, 10, 1, 1, N); R(g, 13, 10, 1, 1, N); }
        g.restore();
      }
    },
    hamster: function (g, dir, f) {
      var L = '#8A5A2B', A = '#E8A85C', B = '#F5C98A', W = '#FFF6E8', N = '#F4A3BE', E = '#24323F', D = '#C98A40';
      if (dir === 'right') {
        R(g, 5, f ? 17 : 18, 3, 2, L); R(g, 6, f ? 17 : 18, 1, 1, N); R(g, 12, f ? 18 : 17, 3, 2, L); R(g, 13, f ? 18 : 17, 1, 1, N);
        blob(g, 10, 13, 6, 4, A, L); R(g, 6, 16, 8, 1, W); R(g, 12, 14, 3, 2, W); R(g, 7, 10, 4, 1, B);
        R(g, 10, 8, 3, 3, L); R(g, 11, 9, 1, 1, N); R(g, 14, 11, 1, 1, E); R(g, 16, 13, 1, 1, N);
      } else {
        var back = dir === 'up';
        R(g, 6, f ? 17 : 18, 4, 2, L); R(g, 7, f ? 17 : 18, 2, 1, N); R(g, 11, f ? 18 : 17, 4, 2, L); R(g, 12, f ? 18 : 17, 2, 1, N);
        blob(g, 6, 9, 1, 1, back ? A : N, L); blob(g, 14, 9, 1, 1, back ? A : N, L);
        blob(g, 10, 13, 5, 4, A, L); R(g, 8, 10, 4, 1, B);
        if (back) { R(g, 9, 10, 3, 7, D); }
        else { oval(g, 10, 15, 3, 2, W); oval(g, 7, 14, 1, 1, W); oval(g, 13, 14, 1, 1, W); R(g, 8, 12, 1, 1, E); R(g, 12, 12, 1, 1, E); R(g, 10, 13, 1, 1, N); }
      }
    },
    duckling: function (g, dir, f) {
      var L = '#C99312', A = '#FFD84D', B = '#FFF1A0', K = '#F28C28', KD = '#D06A12', E = '#24323F';
      if (dir === 'right') {
        R(g, 3, 11, 2, 2, L); R(g, 4, 12, 1, 1, A);
        blob(g, 9, 15, 5, 3, A, L); R(g, 6, 14, 5, 2, '#F2C230'); R(g, 7, 13, 3, 1, '#F2C230'); R(g, 7, 14, 3, 1, B); R(g, 10, 15, 1, 1, L); R(g, 6, 17, 6, 1, B);
        R(g, 7 - f, 18, 3, 2, K); R(g, 10 + f, f ? 18 : 19, 3, 1 + f, K);
        blob(g, 13, 9, 3, 3, A, L); R(g, 12, 5, 1, 1, L); R(g, 11, 4, 1, 1, L);
        R(g, 16, 10, 3, 2, K); R(g, 16, 11, 3, 1, KD); R(g, 14, 8, 1, 1, E);
      } else {
        var back = dir === 'up';
        blob(g, 10, 15, 4, 3, A, L);
        R(g, 5, 13, 1, 4, L); R(g, 15, 13, 1, 4, L);
        if (back) R(g, 9, 17, 2, 2, L); else { R(g, 8, 16, 5, 1, B); R(g, 9, 17, 3, 1, B); }
        R(g, 7, f ? 18 : 19, 3, f ? 2 : 1, K); R(g, 11, f ? 19 : 18, 3, f ? 1 : 2, K);
        blob(g, 10, 9, 3, 3, A, L); R(g, 10, 4, 1, 2, L); R(g, 11, 3, 1, 1, L);
        if (!back) { R(g, 9, 10, 3, 2, K); R(g, 9, 11, 3, 1, KD); R(g, 8, 8, 1, 1, E); R(g, 12, 8, 1, 1, E); }
        else R(g, 9, 7, 3, 1, B);
      }
    },
    turtle: function (g, dir, f) {
      var L = '#33280F', SH = '#8A7438', SL = '#B39A55', SD = '#5E4E22', SK = '#B5E07A', SKD = '#7AB04A', E = '#24323F';
      if (dir === 'right') {
        R(g, 1, 15, 3, 2, L); R(g, 2, 15, 1, 1, SK);
        R(g, 4, 15, 3, f ? 4 : 5, L); R(g, 5, 15, 1, f ? 3 : 4, SK); R(g, 12, 15, 3, f ? 5 : 4, L); R(g, 13, 15, 1, f ? 4 : 3, SK);
        blob(g, 16, 13, 2, 2, SK, L); R(g, 17, 12, 1, 1, E); R(g, 18, 14, 1, 1, SKD);
        blob(g, 9, 13, 6, 4, SH, L); R(g, 2, 16, 15, 2, L); R(g, 3, 15, 13, 1, SD);
        R(g, 6, 11, 1, 3, SD); R(g, 12, 11, 1, 3, SD); R(g, 7, 10, 5, 1, SD); R(g, 8, 11, 3, 3, SL); R(g, 5, 10, 1, 1, SL); R(g, 13, 10, 1, 1, SL);
      } else {
        var back = dir === 'up', a = f ? -1 : 0, b = f ? 0 : -1;
        if (back) { blob(g, 10, 6, 2, 2, SK, L); R(g, 9, 17, 3, 3, L); R(g, 10, 17, 1, 2, SKD); }
        blob(g, 4, 9 + a, 1, 1, SK, L); blob(g, 16, 9 + b, 1, 1, SK, L); blob(g, 4, 16 + b, 1, 1, SK, L); blob(g, 16, 16 + a, 1, 1, SK, L);
        blob(g, 10, 12, 6, 4, SH, L);
        R(g, 8, 10, 5, 4, SL); R(g, 7, 11, 1, 2, SD); R(g, 13, 11, 1, 2, SD); R(g, 8, 9, 5, 1, SD); R(g, 8, 14, 5, 1, SD);
        R(g, 5, 11, 1, 2, SL); R(g, 15, 11, 1, 2, SL); R(g, 5, 15, 11, 1, SD);
        if (!back) { blob(g, 10, 17, 2, 2, SK, L); R(g, 9, 16, 1, 1, E); R(g, 11, 16, 1, 1, E); R(g, 10, 18, 1, 1, SKD); }
      }
    }
  };
  var PET_SPR = {};
  PETS.forEach(function (k) {
    var set = {};
    ['down', 'up', 'right'].forEach(function (d) { set[d] = [0, 1].map(function (f) { var c = cv(20, 20); PET_ART[k](c.getContext('2d'), d, f); return c; }); });
    set.left = set.right.map(mirror);
    PET_SPR[k] = set;
  });
  function drawPet(c, kind, x, y, dir, f) {   // feet at (x, y), x = the pet's middle; dir 'down' | 'up' | 'left' | 'right'; f = walking frame 0 or 1
    var set = PET_SPR[kind] || PET_SPR.cat, img = (set[dir] || set.down)[f ? 1 : 0];
    x = Math.round(x); y = Math.round(y);
    oval(c, x, y - 1, 5, 2, 'rgba(0,0,0,.18)');
    c.drawImage(img, x - 10, y - 20);
  }
  var petIconCache = {};
  function petIcon(kind, size) {   // the pet facing down, blown up in whole pixels (when there is room) to a size x size canvas, for shop cards
    var key = kind + '|' + size;
    if (!petIconCache[key]) petIconCache[key] = fitIcon((PET_SPR[kind] || PET_SPR.cat).down[0], size, Math.round(size * .9));
    return petIconCache[key];
  }

  /* ---------- fish for the fishing spot (icon(kind, 'fish')); each faces right on a 48x48 canvas ---------- */
  var FISH = ['minnow', 'carp', 'catfish', 'goldfish', 'eel'];
  function fishTail(x, tx, cy, len, h0, L, F) {   // a tail fanning out to the left of the body, forked at the end
    for (var i = 0; i < len; i++) { var h = h0 + i, col = tx - i; R(x, col, cy - h, 1, 2 * h + 1, L); if (i < len - 1) R(x, col, cy - h + 1, 1, 2 * h - 1, F); if (i >= len - 2) x.clearRect(col, cy - 1 + (i === len - 1 ? 0 : 1), 1, i === len - 1 ? 3 : 1); }
  }
  var FISH_ART = {
    minnow: function (x) {
      var L = '#4E555E', A = '#A9B2BC';
      fishTail(x, 15, 24, 4, 1, L, A);
      blob(x, 24, 24, 8, 2, A, L); R(x, 18, 22, 12, 1, '#7D8794'); R(x, 18, 25, 12, 1, '#E3E8EE'); R(x, 19, 24, 10, 1, '#C9D0D8');
      R(x, 22, 21, 4, 1, L); R(x, 29, 23, 1, 1, '#111'); R(x, 28, 23, 1, 1, '#FFFFFF');
    },
    carp: function (x) {
      var L = '#9A5A12', A = '#E8A33A';
      fishTail(x, 14, 24, 5, 2, L, '#F2B65A');
      R(x, 19, 16, 9, 3, L); R(x, 20, 17, 7, 2, '#C9801E');
      blob(x, 24, 24, 9, 5, A, L);
      for (var yy = 21; yy <= 27; yy += 2) for (var xx = 18 + (yy % 4 === 1 ? 1 : 0); xx < 30; xx += 3) R(x, xx, yy, 2, 1, '#C9801E');
      R(x, 17, 28, 13, 1, '#FFD27A'); R(x, 19, 29, 9, 1, '#FFD27A');
      R(x, 30, 21, 2, 2, '#FFFFFF'); R(x, 31, 22, 1, 1, '#111'); R(x, 33, 25, 1, 1, L); R(x, 33, 26, 2, 1, L);
    },
    catfish: function (x) {
      var L = '#3E3428', A = '#7D6E5A', W = '#2A2219';
      fishTail(x, 13, 25, 4, 2, L, A);
      R(x, 20, 19, 6, 2, L); R(x, 21, 20, 4, 1, '#64584A');
      blob(x, 23, 25, 9, 4, A, L); R(x, 26, 22, 7, 6, A); R(x, 33, 22, 1, 6, L); R(x, 26, 21, 7, 1, L);
      R(x, 16, 27, 15, 1, '#B8A88E'); R(x, 18, 28, 11, 1, '#B8A88E');
      [[17, 23], [20, 25], [23, 23], [26, 25], [19, 22]].forEach(function (p) { R(x, p[0], p[1], 2, 1, '#64584A'); });
      R(x, 30, 23, 1, 1, '#111');
      R(x, 34, 24, 2, 1, W); R(x, 36, 23, 1, 1, W); R(x, 37, 22, 1, 1, W); R(x, 34, 26, 2, 1, W); R(x, 36, 27, 1, 1, W); R(x, 37, 28, 1, 1, W); R(x, 34, 25, 3, 1, W);
    },
    goldfish: function (x) {
      var L = '#B8420A', A = '#FF7A1A', T = '#FFA040';
      blob(x, 16, 19, 3, 4, T, L); blob(x, 16, 28, 3, 4, T, L); R(x, 14, 18, 4, 1, A); R(x, 14, 29, 4, 1, A); R(x, 13, 20, 3, 1, '#FFC07A'); R(x, 13, 27, 3, 1, '#FFC07A');
      R(x, 23, 14, 5, 5, L); R(x, 24, 15, 3, 4, T);
      blob(x, 26, 23, 6, 5, A, L); R(x, 23, 19, 4, 1, '#FFB04D'); R(x, 22, 26, 8, 1, '#FFC07A'); R(x, 23, 27, 6, 1, '#FFC07A');
      R(x, 29, 21, 2, 2, '#FFFFFF'); R(x, 30, 22, 1, 1, '#111'); R(x, 32, 24, 1, 1, L);
      R(x, 24, 28, 3, 3, L); R(x, 25, 28, 1, 2, T);
    },
    eel: function (x) {
      var L = '#2E2C14', A = '#5E5A2E', B = '#9A9450', F = '#7A7438';
      for (var xx = 11; xx <= 34; xx++) {
        var yc = 24 + Math.round(3 * Math.sin((xx - 11) / 24 * Math.PI * 2.2)), th = xx < 15 ? 1 : 2;
        R(x, xx, yc - th, 1, th * 2 + 1, L); R(x, xx, yc - th + 1, 1, th * 2 - 1, A); R(x, xx, yc + th - 1, 1, 1, B); if (xx % 2 && xx > 13) R(x, xx, yc - th - 1, 1, 1, F);
      }
      var hy = 24 + Math.round(3 * Math.sin(23 / 24 * Math.PI * 2.2));
      blob(x, 36, hy, 2, 2, A, L); R(x, 35, hy + 1, 3, 1, B); R(x, 37, hy - 1, 1, 1, '#FFE07A'); R(x, 38, hy + 1, 1, 1, L);
    }
  };
  function fishRaw(kind) { var c = cv(48, 48); (FISH_ART[kind] || FISH_ART.minnow)(c.getContext('2d')); return c; }

  function mill() {
    var c = cv(48, 80), g = c.getContext('2d');
    for (var y = 22; y < 78; y++) { var w = Math.round(10 + (y - 22) * .12); R(g, 24 - w, y, 2 * w, 1, y % 6 < 1 ? '#D8C9A8' : '#EFE3C8'); R(g, 24 + w - 3, y, 3, 1, '#D8C9A8'); }
    oval(g, 24, 22, 12, 7, '#B4232C'); R(g, 12, 22, 24, 3, '#8F1D24'); R(g, 23, 13, 2, 3, '#8F1D24');
    R(g, 20, 62, 8, 16, '#6E452A'); R(g, 21, 63, 6, 15, '#8E5A3C'); circ(g, 24, 62, 4, '#6E452A'); R(g, 21, 60, 6, 3, '#8E5A3C');
    R(g, 21, 38, 6, 7, '#6E452A'); R(g, 22, 39, 4, 5, '#9FD8F5');
    R(g, 10, 77, 28, 2, '#B98C5A');
    return c;
  }
  // four frames of the turning sails (they repeat every quarter turn)
  var MILL_BLADES = [0, 1, 2, 3].map(function (f) {
    var c = cv(64, 64), g = c.getContext('2d');
    for (var b = 0; b < 4; b++) {
      var a = (b / 4 + f / 16) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx;
      for (var t = 4; t <= 28; t += .5) {
        var x = 32 + dx * t, y = 32 + dy * t;
        R(g, Math.round(x), Math.round(y), 1, 1, '#6E452A');
        if (t > 8) for (var s = 1; s <= 5; s++) R(g, Math.round(x + px * s), Math.round(y + py * s), 1, 1, (Math.round(t) % 5 === 0 || s === 5) ? '#8E5E38' : '#FFF8EC');
      }
    }
    circ(g, 32, 32, 3, '#5E3B22'); R(g, 31, 31, 2, 2, '#B98C5A');
    return c;
  });

  var PROPS = { round: treeRound(), apple: treeRound('#E0412F'), orange: treeRound('#F28C28'), pine: treePine(), bush: bush(), bushF: bush('#FF6B8A'), bushY: bush('#FFD84D'), stall: stall(), market: marketStall(), rock: rock(true), rockS: rock(false), log: log(), stump: stump(), hay: hay(), crate: crate(), barrel: barrel(), wheelbarrow: wheelbarrow(), scarecrow: scarecrow(), mailbox: mailbox(), woodpile: woodpile(), bench: bench(), picnic: picnic(), stoneWell: stoneWell(), house: house(), barn: barn(), shop: shop(), board: board(), sign: signpost(), lamp: lamp(), well: well(), restaurant: restaurant(), mill: mill(), costume: costumeShop(), bros: brosCafe() };
  PROPS.petShop = petShop(); PROPS.school = school(); PROPS.library = library(); PROPS.postOffice = postOffice(); PROPS.questBoard = questBoard(); PROPS.stage = stage();
  PROPS.photo = photoArch('plain'); PROPS.photoXmas = photoArch('xmas'); PROPS.photoTet = photoArch('tet'); PROPS.fishSpot = fishSpot(); PROPS.chess = chessCorner(); PROPS.music = musicCorner();
  PROPS.gateTeal = lockGate('#26B5A0'); PROPS.gatePink = lockGate('#F28AB8'); PROPS.gateGreen = lockGate('#3FA34D'); PROPS.gateBlue = lockGate('#4FA3FF'); PROPS.gatePurple = lockGate('#9B6BD6'); PROPS.gateOrange = lockGate('#FF8A3D'); PROPS.gateRed = lockGate('#E2483D'); PROPS.gateYellow = lockGate('#FFC531');
  PROPS.postTeal = levelPost('#26B5A0'); PROPS.postPink = levelPost('#F28AB8'); PROPS.postGreen = levelPost('#3FA34D'); PROPS.postBlue = levelPost('#4FA3FF'); PROPS.postPurple = levelPost('#9B6BD6'); PROPS.postOrange = levelPost('#FF8A3D'); PROPS.postRed = levelPost('#E2483D'); PROPS.postYellow = levelPost('#FFC531');
  PROPS.bridgeGate = bridgeGate(); PROPS.flowerBed = flowerBed(); PROPS.troughDouble = troughDouble(); PROPS.mailboxLit = mailboxLit();

  /* ---------- the map ---------- */
  var blocked = new Uint8Array(GW * GH), reserved = new Uint8Array(GW * GH);
  function mark(grid, x, y, w, h, v) {
    var x0 = Math.max(0, Math.floor(x / C8)), y0 = Math.max(0, Math.floor(y / C8)), x1 = Math.min(GW - 1, Math.floor((x + w - 1) / C8)), y1 = Math.min(GH - 1, Math.floor((y + h - 1) / C8));
    for (var j = y0; j <= y1; j++) for (var i = x0; i <= x1; i++) grid[j * GW + i] = v == null ? 1 : v;
  }
  function isBlockedPx(x, y) { var i = Math.floor(x / C8), j = Math.floor(y / C8); if (i < 0 || j < 0 || i >= GW || j >= GH) return true; return blocked[j * GW + i] === 1; }

  /* The town, north to south:
       the fields of Nông trại bé and Khu 1 | Khu 2 and Khu 3 · Farm Road
       the nature park (pond, dock, fishing) · the town square (house, board, quests, post office) · shop street (seed shop, kitchen, food stall) · the barn and the big pasture
       Town Square / Market Street
       the stage and photo arch · the library and a flower bed · the market, costume shop and pet shop · the well
       Park Lane / School Road
       Khu 5 and the windmill | Khu 4, the Grammar Farm and the School · the river, the bridge and the gate that is not open yet */
  var ROADS = [[2 * T, 15 * T, 60 * T, 2 * T], [2 * T, 30 * T, 51 * T, 2 * T], [2 * T, 38 * T, 60 * T, 2 * T], [28 * T, 2 * T, 2 * T, 52 * T]];
  var ROAD = '#E7AE9E', ROAD_EDGE = '#C98B7C', ROAD_D = '#DA9C8C', ROAD_L = '#F3C9BB';   // pink dirt
  var RIVER = { y: 54 * T, h: 2 * T }, BRIDGE = { x: 27 * T + 8, w: 3 * T };
  var POND = { x: 8 * T + 8, y: 23 * T, rx: 54, ry: 36 };
  // a field's area index keeps its plots and crops wherever it stands: -1 the Little Farm, -2 the Grammar Farm, 0-4 Khu 1-5
  var FIELD_POS = [[5, 3, 'bottom', -1], [16, 3, 'bottom', 0], [35, 3, 'bottom', 1], [48, 3, 'bottom', 2], [5, 42, 'top', 5], [19, 42, 'top', 4], [33, 42, 'top', 3], [44, 42, 'top', -2]];   // north: Little, A1, A2, B1 · south: C2, C1, B2, Grammar
  var FIELDS = FIELD_POS.map(function (p, n) {
    var fx = p[0] * T, fy = p[1] * T, fw = 9 * T, fh = 10 * T, gate = p[2], plots = [];
    for (var r = 0; r < 4; r++) for (var c2 = 0; c2 < 4; c2++) plots.push({ x: fx + 10 + c2 * 32, y: fy + 18 + r * 32, w: 28, h: 28 });
    return { area: p[3] != null ? p[3] : n, x: fx, y: fy, w: fw, h: fh, gate: gate, plots: plots, sign: { x: fx + fw / 2 + 30, y: gate === 'bottom' ? fy + fh + 14 : fy - 2 } };
  });
  var LEVEL_NAME = { '-1': 'Pink', '0': 'Green', '1': 'Teal', '2': 'Blue', '3': 'Purple', '4': 'Orange', '5': 'Red', '-2': 'Yellow' };
  var LEVEL_COL = { '-1': '#F28AB8', '0': '#3FA34D', '1': '#26B5A0', '2': '#4FA3FF', '3': '#9B6BD6', '4': '#FF8A3D', '5': '#E2483D', '-2': '#FFC531' };
  var RM = 30 * T, RS0 = 38 * T;   // the tops of the middle and south roads: buildings stand 12px above them, doors down
  var SPOTS = {
    // the town square
    house: { x: 15 * T + 4, y: RM - 88, w: 84, h: 76 },
    board: { x: 21 * T, y: RM - 52, w: 36, h: 40 },
    post: { x: 23 * T + 10, y: RM - 72, w: 68, h: 60 },
    quest: { x: 24 * T + 8, y: 20 * T + 10, w: 40, h: 46 },
    library: { x: 16 * T, y: RS0 - 76, w: 76, h: 64 },
    // the nature park
    stage: { x: 2 * T + 8, y: RS0 - 64, w: 104, h: 60 },
    photo: { x: 10 * T, y: RS0 - 64, w: 56, h: 60 },
    chess: { x: 21 * T - 2, y: 32 * T + 8, w: CHESS_DX + 40, h: 30 },   // the Chess Corner: x 334-435, y 520-550, grass east of the library; below Market Street (ends y512), above the flower bed (y562+), left of the Town Square street sign (x438)
    music: { x: 15 * T, y: 19 * T + 8, w: 64, h: 56 },   // the Music Corner: x 240-304, y 312-368, the town lawn north of the house (above its label, below Farm Road which ends y272)
    // shop street
    shop: { x: 31 * T + 8, y: RM - 72, w: 68, h: 60 },
    restaurant: { x: 36 * T + 8, y: RM - 88, w: 84, h: 76 },
    stall: { x: 42 * T + 4, y: RM - 62, w: 44, h: 50 },
    market: { x: 31 * T + 4, y: RS0 - 72, w: 76, h: 60 },
    costume: { x: 36 * T + 12, y: RS0 - 72, w: 68, h: 60 },
    pets: { x: 41 * T + 8, y: RS0 - 72, w: 68, h: 60 },
    // Farm Road: Bois Café, next to Phúc and Phong's table
    bros: { x: 39 * T + 6, y: 17 * T + 6, w: 72, h: 58 },
    // the animals: the barn and one big pasture
    barn: { x: 46 * T + 8, y: RM - 92, w: 84, h: 80 },
    pen: { x: 53 * T, y: 18 * T, w: 8 * T + 8, h: 19 * T + 8 },
    well: { x: 47 * T, y: 34 * T + 4, w: 30, h: 32 },
    // the south: the windmill by Khu 5, the School by the Grammar Farm
    mill: { x: 15 * T + 8, y: 41 * T + 8, w: 48, h: 80 },
    school: { x: 55 * T, y: 42 * T + 4, w: 92, h: 80 },
    bridge: { x: BRIDGE.x, y: RIVER.y + 2, w: BRIDGE.w, h: 12 }   // where you stand to read the gate (the gate itself stands at the far end)
  };
  var P = SPOTS.pen;
  SPOTS.paddock = { x: P.x + 10, y: P.y + 170, w: P.w - 20, h: 120 };   // the farm's own cows and sheep graze in the lower half of the pasture
  var DOCK = { x: POND.x + 10, y: POND.y + 4, w: 10, h: 38 };
  SPOTS.fish = { x: DOCK.x - 9, y: DOCK.y - 2, w: 28, h: 20 };   // the end of the dock, over the water
  var spawn = { x: SPOTS.house.x + 42, y: RM + 14 };   // the ★ on Town Square, in front of the house

  /* collision */
  mark(blocked, 0, 0, PW, 2 * T); mark(blocked, 0, PH - 2 * T, PW, 2 * T); mark(blocked, 0, 0, 2 * T, PH); mark(blocked, PW - 2 * T, 0, 2 * T, PH);
  mark(blocked, 0, RIVER.y, PW, RIVER.h); mark(blocked, BRIDGE.x, RIVER.y, BRIDGE.w, RIVER.h, 0);
  mark(blocked, BRIDGE.x - 4, RIVER.y + RIVER.h, BRIDGE.w + 8, 16);   // the gate across the far end of the bridge: not open yet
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
  var RS = SPOTS.restaurant; mark(blocked, RS.x + 6, RS.y + 30, RS.w - 12, RS.h - 34);
  var FS = SPOTS.stall; mark(blocked, FS.x + 2, FS.y + 32, FS.w - 4, FS.h - 34);
  var CS = SPOTS.costume; mark(blocked, CS.x + 4, CS.y + 34, CS.w - 8, CS.h - 36);
  var BR = SPOTS.bros; mark(blocked, BR.x + 4, BR.y + 32, BR.w - 8, BR.h - 34);
  var MS = SPOTS.market; mark(blocked, MS.x + 3, MS.y + 36, MS.w - 6, MS.h - 38);
  var PS = SPOTS.pets; mark(blocked, PS.x + 4, PS.y + 34, PS.w - 8, PS.h - 36);
  var PO = SPOTS.post; mark(blocked, PO.x + 4, PO.y + 34, PO.w - 8, PO.h - 36);
  var LB = SPOTS.library; mark(blocked, LB.x + 4, LB.y + 34, LB.w - 8, LB.h - 36);
  var SC = SPOTS.school; mark(blocked, SC.x + 6, SC.y + 40, SC.w - 12, SC.h - 42);
  var STG = SPOTS.stage; mark(blocked, STG.x + 4, STG.y + 22, STG.w - 8, STG.h - 26);
  var PH0 = SPOTS.photo; mark(blocked, PH0.x + 2, PH0.y + PH0.h - 8, 9, 8); mark(blocked, PH0.x + PH0.w - 11, PH0.y + PH0.h - 8, 9, 8);   // only the arch's two feet
  var CHS = SPOTS.chess; [0, CHESS_DX].forEach(function (ox) { mark(blocked, CHS.x + ox, CHS.y + 8, 40, 20); });   // each table with its two stools (you can stand just behind or in front)
  var MCS = SPOTS.music; mark(blocked, MCS.x + 4, MCS.y + 24, MCS.w - 8, MCS.h - 26);   // the shop body (the door side stays open)
  var QB = SPOTS.quest; mark(blocked, QB.x + 6, QB.y + QB.h - 8, 6, 8); mark(blocked, QB.x + QB.w - 12, QB.y + QB.h - 8, 6, 8);
  var ML = SPOTS.mill; mark(blocked, ML.x + 12, ML.y + 44, ML.w - 24, ML.h - 46);
  var BD = SPOTS.board; mark(blocked, BD.x + 4, BD.y + 32, 6, 8); mark(blocked, BD.x + 27, BD.y + 32, 6, 8);
  var WL = SPOTS.well; mark(blocked, WL.x + 3, WL.y + 18, 24, 12);
  var PD = SPOTS.paddock;
  mark(blocked, P.x, P.y, P.w, 6); mark(blocked, P.x, P.y + P.h - 6, P.w, 6); mark(blocked, P.x + P.w - 6, P.y, 6, P.h); mark(blocked, P.x, P.y, 6, P.h);
  P.gate = { x: P.x, y: RM, h: 32 }; mark(blocked, P.x, P.gate.y, 8, P.gate.h, 0);   // the pasture gate opens onto the end of Town Square road

  // the small paths from each door to its road (drawn later, kept clear of trees now)
  function doorPath(b, w, road) { return [b.x + b.w / 2 - w / 2, b.y + b.h - 2, w, road - b.y - b.h + 2]; }
  var PATHS = [doorPath(H, 16, RM), doorPath(S, 16, RM), doorPath(B, 28, RM), doorPath(RS, 22, RM), doorPath(FS, 16, RM), doorPath(PO, 16, RM),
    doorPath(MS, 16, RS0), doorPath(CS, 16, RS0), doorPath(PS, 16, RS0), doorPath(LB, 16, RS0),
    [SC.x + SC.w / 2 - 10, SC.y + SC.h - 2, 20, 12], [SC.x - 22, SC.y + SC.h + 4, SC.w / 2 + 32, 8], [SC.x - 22, RS0 + 2 * T, 12, SC.y + SC.h + 12 - RS0 - 2 * T]];   // the School's path goes round to School Road

  /* places trees and flowers may not go (a tree's leaves reach up, so keep more room below a road) */
  ROADS.forEach(function (r) { mark(reserved, r[0] - T, r[1] - T, r[2] + 2 * T, r[3] + 2 * T + 20); });
  PATHS.forEach(function (r) { mark(reserved, r[0] - 14, r[1] - 8, r[2] + 28, r[3] + 40); });
  FIELDS.forEach(function (f) { mark(reserved, f.x - T, f.y - T, f.w + 2 * T, f.h + 3 * T); });
  Object.keys(SPOTS).forEach(function (k) { var s = SPOTS[k]; mark(reserved, s.x - T, s.y - T / 2, s.w + 2 * T, s.h + 2 * T); });
  mark(reserved, spawn.x - 2 * T, spawn.y - T, 4 * T, 3 * T);
  mark(reserved, 0, RIVER.y - 8, PW, RIVER.h + 16 + T);
  for (j = 0; j < GH; j++) for (i = 0; i < GW; i++) { dx = (i * C8 + 4 - POND.x) / (POND.rx + 14); dy = (j * C8 + 4 - POND.y) / (POND.ry + 14); if (dx * dx + dy * dy < 1) reserved[j * GW + i] = 1; }
  function freeArea(x, y, w, h) {
    for (var yy = y; yy < y + h; yy += C8) for (var xx = x; xx < x + w; xx += C8) { var i2 = Math.floor(xx / C8), j2 = Math.floor(yy / C8); if (i2 < 0 || j2 < 0 || i2 >= GW || j2 >= GH || reserved[j2 * GW + i2] || blocked[j2 * GW + i2]) return false; }
    return true;
  }

  var props = [];
  function addProp(kind, x, y, block) { if (!PROPS[kind]) return; props.push({ kind: kind, img: PROPS[kind], x: x, y: y }); if (block) mark(blocked, x - block[0] / 2, y - block[1], block[0], block[1]); }
  function atBase(kind, b) { addProp(kind, b.x + b.w / 2, b.y + b.h); }
  atBase('house', H); atBase('barn', B); atBase('shop', S); atBase('board', BD); atBase('restaurant', RS); atBase('stall', FS);
  atBase('costume', CS); atBase('bros', BR); atBase('market', MS); atBase('mill', ML); atBase('well', WL);
  atBase('petShop', PS); atBase('postOffice', PO); atBase('library', LB); atBase('school', SC); atBase('questBoard', QB); atBase('stage', STG); atBase('photo', PH0); atBase('chess', CHS); atBase('music', MCS);
  addProp('fishSpot', SPOTS.fish.x + SPOTS.fish.w / 2, SPOTS.fish.y + SPOTS.fish.h);
  addProp('bridgeGate', BRIDGE.x + BRIDGE.w / 2, RIVER.y + RIVER.h + 14);
  FIELDS.forEach(function (f) {
    props.push({ kind: 'sign', img: PROPS.sign, x: f.sign.x, y: f.sign.y + 2, field: f.area });
    // two short posts in the field's level colour, one each side of its gate
    var gx = f.x + f.w / 2 - 16, py = f.gate === 'bottom' ? f.y + f.h + 2 : f.y + 10, pk = 'post' + LEVEL_NAME[f.area];
    addProp(pk, gx - 6, py, [6, 4]); addProp(pk, gx + 38, py, [6, 4]);
  });
  // street lamps at the crossings
  [[27 * T + 4, 14 * T + 8], [30 * T + 12, 14 * T + 8], [30 * T + 12, 29 * T + 8], [27 * T + 4, 37 * T + 8], [30 * T + 12, 37 * T + 8]].forEach(function (p) { addProp('lamp', p[0], p[1], [6, 4]); });
  /* ---------- decorations: they stand in front of things but nobody bumps into them (rocks and wells do block) ---------- */
  var CLIFF = { x: 2 * T + 2, y: RIVER.y - 40, w: 44, h: 40 }, FALL = { x: CLIFF.x + 15, y: CLIFF.y + 6, w: 14, h: RIVER.y + 10 - CLIFF.y - 6 };
  var CENTER = { x: 21 * T + 6, y: 23 * T + 4 };   // the town lawn above the house: a flower bed, and the big tree at Christmas
  function deco(kind, x, y, block) {
    var im = PROPS[kind]; if (!im) return;
    addProp(kind, Math.round(x), Math.round(y), block);
    mark(reserved, x - im.width / 2 - 6, y - im.height - 4, im.width + 12, im.height + 10);
  }
  deco('mailbox', H.x + 72, H.y + H.h + 4);
  deco('woodpile', H.x + 4, H.y - 4);
  deco('stoneWell', 13 * T, 20 * T + 4, [18, 6]);
  deco('crate', S.x + S.w + 4, S.y + S.h); deco('crate', S.x - 4, S.y + S.h - 2);
  deco('hay', B.x + 6, B.y - 2); deco('hay', B.x + 22, B.y + 2); deco('hay', B.x + 74, B.y - 4);
  deco('wheelbarrow', WL.x + 52, WL.y + 30);
  deco('troughDouble', P.x + 70, P.y + 120);
  deco('flowerBed', LB.x + LB.w + 40, RS0 - 10);
  // benches only along the roads
  [[25 * T + 4, 14 * T + 6], [33 * T, 14 * T + 6], [14 * T + 4, 33 * T + 6], [43 * T + 4, 41 * T + 2]].forEach(function (b) { deco('bench', b[0], b[1]); });
  deco('picnic', POND.x - 30, POND.y + 64);
  PROPS.cafe = cafeSet();
  var CAFE = { x: 37 * T, y: 19 * T + 8 };   // Phúc and Phong's coffee table (they sit on the two chairs)
  deco('cafe', CAFE.x, CAFE.y, [56, 10]);
  mark(reserved, CAFE.x - 40, CAFE.y, 80, 34);   // open grass in front of the table, so you can walk up and talk
  var DECK = { x: CAFE.x - 36, y: CAFE.y - 10, w: BR.x + BR.w + 2 - (CAFE.x - 36), h: BR.y + BR.h + 12 - (CAFE.y - 10) };   // a wooden deck joins the table to the café door
  mark(reserved, DECK.x - 6, DECK.y - 4, DECK.w + 12, DECK.h + 12);
  FIELDS.forEach(function (f) { deco('scarecrow', f.x + f.w / 2 - 40, f.gate === 'bottom' ? f.y + f.h + 18 : f.y - 2); });
  mark(blocked, DOCK.x, DOCK.y, DOCK.w, DOCK.h, 0); mark(reserved, DOCK.x - 8, DOCK.y - 4, DOCK.w + 16, DOCK.h + 12);
  mark(blocked, CLIFF.x, CLIFF.y + 8, CLIFF.w, CLIFF.h); mark(blocked, FALL.x - 10, CLIFF.y - 12, FALL.w + 20, 20); mark(reserved, CLIFF.x - 10, CLIFF.y - 16, CLIFF.w + 20, CLIFF.h + 16);
  mark(reserved, CENTER.x - 30, CENTER.y - 70, 60, 78);
  mark(reserved, POND.x - 84, POND.y + 2, 24, 26);   // room for the snowman at Christmas
  // a ring of trees around the edge, then trees and bushes scattered on free grass
  var rand = rng(20261211);
  for (var x = 8; x < PW; x += 20 + Math.floor(rand() * 8)) { addProp(rand() < .3 ? 'pine' : 'round', x, 2 * T - 2); addProp(rand() < .3 ? 'pine' : 'round', x + 6, PH - 4); }
  for (var y = 3 * T; y < PH - 2 * T; y += 20 + Math.floor(rand() * 8)) { addProp(rand() < .3 ? 'pine' : 'round', 12, y); addProp(rand() < .3 ? 'pine' : 'round', PW - 12, y); }
  var placed = [];
  for (var k = 0; k < 1400 && placed.length < 64; k++) {
    var tx = 3 * T + rand() * (PW - 6 * T), ty = 3 * T + rand() * (PH - 6 * T);
    if (!freeArea(tx - 12, ty - 10, 24, 12)) continue;
    if (placed.some(function (q) { return Math.abs(q[0] - tx) < 30 && Math.abs(q[1] - ty) < 26; })) continue;
    placed.push([tx, ty]);
    var kinds = ['round', 'round', 'pine', 'apple', 'orange', 'bush', 'bushF', 'bushY', 'rock', 'rockS', 'log', 'stump'], kind = kinds[Math.floor(rand() * kinds.length)];
    tx = Math.round(tx); ty = Math.round(ty);
    addProp(kind, tx, ty, kind === 'rock' ? [14, 5] : kind === 'rockS' ? [8, 4] : kind === 'log' || kind === 'stump' ? null : kind.indexOf('bush') === 0 ? [14, 6] : [8, 6]);
    mark(reserved, tx - 16, ty - 16, 32, 24);
  }

  /* ---------- road signs, placed last on free grass beside the roads (so the trees above keep their places) ---------- */
  PROPS.guide = guidepost(); PROPS.street = streetSign(); PROPS.mapboard = mapBoard();
  var SIGNS = {
    // a signpost at each crossing on River Lane (cx, cy: the middle of the crossing it points from)
    posts: [{ x: 26 * T + 12, y: 17 * T + 12, cx: 29 * T, cy: 16 * T, st: ['farm', 'river'] }, { x: 31 * T - 4, y: 32 * T + 14, cx: 29 * T, cy: 31 * T, st: ['square', 'market', 'river'] },
      { x: 26 * T + 12, y: 40 * T + 14, cx: 29 * T, cy: 39 * T, st: ['park', 'school', 'river'] }],
    // a blue name sign at the ends of every street
    streets: [{ x: 3 * T, y: 17 * T + 12, st: 'farm' }, { x: 60 * T, y: 14 * T + 10, st: 'farm' },
      { x: 3 * T, y: 32 * T + 14, st: 'square' }, { x: 26 * T + 22, y: 32 * T + 14, st: 'square' }, { x: 45 * T + 12, y: 29 * T + 10, st: 'market' },
      { x: 3 * T, y: 40 * T + 14, st: 'park' }, { x: 23 * T, y: 40 * T + 14, st: 'park' }, { x: 31 * T + 6, y: 40 * T + 14, st: 'school' },
      { x: 31 * T + 6, y: 3 * T + 8, st: 'river' }, { x: 31 * T + 6, y: RIVER.y - 6, st: 'river' }],
    map: { x: H.x - 18, y: RM - 6 }   // the welcome map board, beside the ★
  };
  SIGNS.posts.forEach(function (p) { props.push({ kind: 'guide', img: PROPS.guide, x: p.x, y: p.y }); mark(blocked, p.x - 3, p.y - 3, 6, 3); });
  SIGNS.streets.forEach(function (p) { props.push({ kind: 'street', img: PROPS.street, x: p.x, y: p.y }); mark(blocked, p.x - 2, p.y - 2, 4, 2); });
  props.push({ kind: 'mapboard', img: PROPS.mapboard, x: SIGNS.map.x, y: SIGNS.map.y });
  mark(blocked, SIGNS.map.x - 15, SIGNS.map.y - 3, 4, 3); mark(blocked, SIGNS.map.x + 11, SIGNS.map.y - 3, 4, 3);

  /* ---------- the ground, drawn once ---------- */
  var world = cv(PW, PH), g = world.getContext('2d');
  R(g, 0, 0, PW, PH, '#6DBE4B');
  for (k = 0; k < 2600; k++) { var gx2 = Math.floor(rand() * PW), gy2 = Math.floor(rand() * PH); R(g, gx2, gy2, 2, 1, rand() < .5 ? '#62B142' : '#7DCB58'); }
  for (k = 0; k < 420; k++) { gx2 = Math.floor(rand() * PW); gy2 = Math.floor(rand() * PH); R(g, gx2, gy2, 1, 3, '#57A63B'); R(g, gx2 + 2, gy2 + 1, 1, 2, '#57A63B'); }
  // roads
  ROADS.forEach(function (r) { R(g, r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2, ROAD_EDGE); });   // every edge first, so no edge line runs across a crossing
  ROADS.forEach(function (r) { R(g, r[0], r[1], r[2], r[3], ROAD); });
  ROADS.forEach(function (r) {
    for (var n = 0; n < r[2] * r[3] / 90; n++) R(g, r[0] + Math.floor(rand() * r[2]), r[1] + Math.floor(rand() * r[3]), 2, 1, rand() < .5 ? ROAD_D : ROAD_L);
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
    if (f.gate === 'bottom') { fenceH(f.x, f.y, f.w); fenceH(f.x, f.y + f.h - 10, gx - f.x); fenceH(gx + 32, f.y + f.h - 10, f.x + f.w - gx - 32); R(g, gx, f.y + f.h - 8, 32, 8, ROAD_D); }
    else { fenceH(f.x, f.y + f.h - 10, f.w); fenceH(f.x, f.y, gx - f.x); fenceH(gx + 32, f.y, f.x + f.w - gx - 32); R(g, gx, f.y, 32, 8, ROAD_D); }
    fenceV(f.x, f.y, f.h - 2); fenceV(f.x + f.w - 4, f.y, f.h - 2);
    // a short path from the gate to the road
    if (f.gate === 'bottom') R(g, gx + 4, f.y + f.h, 24, 15 * T - f.y - f.h, ROAD); else R(g, gx + 4, RS0 + 2 * T, 24, f.y - RS0 - 2 * T, ROAD);
  });
  // the animal pen
  R(g, P.x + 4, P.y + 4, P.w - 8, P.h - 8, '#A9C85A');
  for (k = 0; k < 160; k++) R(g, P.x + 6 + Math.floor(rand() * (P.w - 12)), P.y + 6 + Math.floor(rand() * (P.h - 12)), 3, 1, rand() < .5 ? '#C9C46A' : '#93B64C');
  R(g, P.x + 12, P.y + P.h - 28, 26, 10, '#8E5E38'); R(g, P.x + 13, P.y + P.h - 27, 24, 4, '#E9C46A');
  R(g, P.x + P.w - 40, P.y + 14, 24, 8, '#8A8F99'); R(g, P.x + P.w - 39, P.y + 15, 22, 4, '#3FA9E0');
  fenceH(P.x, P.y, P.w); fenceH(P.x, P.y + P.h - 10, P.w); fenceV(P.x + P.w - 4, P.y, P.h); fenceV(P.x, P.y, P.gate.y - P.y); fenceV(P.x, P.gate.y + P.gate.h, P.y + P.h - P.gate.y - P.gate.h);
  // paths to the house, board, shop, barn, pen and restaurant
  PATHS.forEach(function (r) {   // stepping stones on the paths to the buildings
    R(g, r[0], r[1], r[2], r[3], ROAD);
    var long = r[2] >= r[3], n = Math.floor((long ? r[2] : r[3]) / 7);
    for (var i = 0; i < n; i++) {
      var sx = long ? r[0] + 2 + i * 7 : r[0] + Math.floor(r[2] / 2) - 3 + (i % 2 ? 2 : -2), sy = long ? r[1] + Math.floor(r[3] / 2) - 2 + (i % 2 ? 1 : -1) : r[1] + 2 + i * 7;
      R(g, sx, sy, 5, 4, '#B3ADA2'); R(g, sx, sy, 4, 1, '#D6D1C6'); R(g, sx + 1, sy + 3, 4, 1, '#958F84');
    }
  });
  // the café deck: planks under Phúc and Phong's table and in front of Bois Café
  R(g, DECK.x - 1, DECK.y - 1, DECK.w + 2, DECK.h + 2, '#6E452A'); R(g, DECK.x, DECK.y, DECK.w, DECK.h, '#B98C5A');
  for (y = DECK.y + 4; y < DECK.y + DECK.h; y += 5) R(g, DECK.x, y, DECK.w, 1, '#9C7146');
  for (y = DECK.y; y < DECK.y + DECK.h; y += 5) for (x = DECK.x + ((y - DECK.y) / 5 % 2 ? 9 : 22); x < DECK.x + DECK.w; x += 26) R(g, x, y, 1, 4, '#9C7146');
  // the ★ where everyone starts, on the road in front of the house
  ['....y....', '...yyy...', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '..yy.yy..', '.y.....y.'].forEach(function (row, ry) {
    for (var rx = 0; rx < row.length; rx++) if (row[rx] === 'y') { R(g, spawn.x - 9 + rx * 2, spawn.y - 4 + ry * 2, 2, 2, '#F2C230'); if (ry < 2) R(g, spawn.x - 9 + rx * 2, spawn.y - 4 + ry * 2, 2, 1, '#FFE58A'); }
  });
  // the flower bed on the town lawn
  oval(g, CENTER.x, CENTER.y - 6, 17, 8, '#8E5E38'); oval(g, CENTER.x, CENTER.y - 7, 15, 6, '#7A4E2D');
  for (k = 0; k < 26; k++) { var bx2 = CENTER.x - 13 + Math.floor(rand() * 26), by2 = CENTER.y - 12 + Math.floor(rand() * 10); R(g, bx2, by2 + 1, 1, 2, '#3E8E2E'); R(g, bx2, by2, 2, 1, ['#E0412F', '#FFD23F', '#B06BFF', '#FF8FB1', '#FFFFFF'][k % 5]); }
  // a little wooden fishing dock on the pond
  R(g, DOCK.x - 1, DOCK.y, DOCK.w + 2, DOCK.h, '#6E452A');
  for (y = DOCK.y; y < DOCK.y + DOCK.h; y += 4) { R(g, DOCK.x, y, DOCK.w, 3, '#B98C5A'); R(g, DOCK.x, y, DOCK.w, 1, '#D2A574'); }
  [[DOCK.x - 2, DOCK.y], [DOCK.x + DOCK.w, DOCK.y], [DOCK.x - 2, DOCK.y + 14], [DOCK.x + DOCK.w, DOCK.y + 14]].forEach(function (q) { R(g, q[0], q[1], 2, 4, '#5E3B22'); });
  // a rocky ledge where a stream falls into the river
  R(g, CLIFF.x, CLIFF.y + 8, CLIFF.w, CLIFF.h - 4, '#6B707A');
  for (k = 0; k < 18; k++) { var cx3 = CLIFF.x + 2 + Math.floor(rand() * (CLIFF.w - 10)), cy3 = CLIFF.y + 10 + Math.floor(rand() * (CLIFF.h - 14)); R(g, cx3, cy3, 7, 4, rand() < .5 ? '#7D828C' : '#8A8F99'); R(g, cx3, cy3, 6, 1, '#A7ADB6'); }
  R(g, CLIFF.x - 2, CLIFF.y + 2, CLIFF.w + 4, 8, '#5DB54A'); R(g, CLIFF.x - 2, CLIFF.y + 9, CLIFF.w + 4, 2, '#3E8E2E');
  oval(g, FALL.x + FALL.w / 2, CLIFF.y - 4, 15, 9, '#C9B07A'); oval(g, FALL.x + FALL.w / 2, CLIFF.y - 4, 13, 7, '#2D86C0'); oval(g, FALL.x + FALL.w / 2 + 1, CLIFF.y - 3, 11, 5, '#3FA9E0'); R(g, FALL.x, CLIFF.y, FALL.w, 10, '#3FA9E0');   // the little pool the stream falls from
  R(g, FALL.x, FALL.y, FALL.w, FALL.h, '#8FD3F4');
  // flowers and pebbles on free grass
  for (k = 0; k < 140; k++) {   // mushroom clusters
    var mx2 = Math.floor(3 * T + rand() * (PW - 6 * T)), my2 = Math.floor(3 * T + rand() * (PH - 6 * T));
    if (k > 40 || !freeArea(mx2 - 4, my2 - 4, 10, 8)) continue;
    var red = rand() < .5;
    [[0, 0], [4, 1], [2, 3]].forEach(function (q, i) { if (i === 2 && rand() < .4) return; R(g, mx2 + q[0] + 1, my2 + q[1] + 1, 1, 2, '#F6F2E7'); R(g, mx2 + q[0], my2 + q[1], 3, 2, red ? '#D8343D' : '#B9874A'); if (red) R(g, mx2 + q[0] + 1, my2 + q[1], 1, 1, '#FFFFFF'); });
  }
  for (k = 0; k < 760; k++) {
    var fx2 = Math.floor(3 * T + rand() * (PW - 6 * T)), fy2 = Math.floor(3 * T + rand() * (PH - 6 * T));
    if (!freeArea(fx2, fy2, 4, 4)) continue;
    var col = ['#FFFFFF', '#FFD84D', '#FF8FB1', '#B9A6FF', '#FFFFFF', '#E0412F', '#9B5BFF', '#FFC531'][Math.floor(rand() * 8)];
    if (rand() < .18) { R(g, fx2, fy2, 3, 2, '#A9AFB8'); R(g, fx2, fy2, 2, 1, '#C9CED6'); }
    else { R(g, fx2, fy2 + 1, 1, 2, '#3E8E2E'); R(g, fx2 - 1, fy2, 3, 1, col); R(g, fx2, fy2 - 1, 1, 3, col); R(g, fx2, fy2, 1, 1, '#F2A900'); }
  }

  /* tall grass that sways, and flowers where butterflies visit (drawn by the game) */
  var GRASS = [], BLOOMS = [];
  for (k = 0; k < 900 && GRASS.length < 90; k++) { var gx3 = Math.floor(3 * T + rand() * (PW - 6 * T)), gy3 = Math.floor(3 * T + rand() * (PH - 6 * T)); if (freeArea(gx3 - 4, gy3 - 6, 10, 8)) GRASS.push([gx3, gy3, Math.floor(rand() * 3)]); }
  for (k = 0; k < 600 && BLOOMS.length < 14; k++) { var bx3 = Math.floor(4 * T + rand() * (PW - 8 * T)), by3 = Math.floor(4 * T + rand() * (PH - 10 * T)); if (freeArea(bx3 - 10, by3 - 10, 20, 20)) BLOOMS.push([bx3, by3]); }
  /* water tiles for the sparkle animation */
  var water = [];
  for (x = 0; x < PW; x += 12) water.push([x, RIVER.y + 6 + (x % 24 ? 10 : 0)]);
  for (k = 0; k < 14; k++) water.push([POND.x - 36 + (k * 37) % 72, POND.y - 20 + (k * 23) % 40]);

  /* ---------- drawing helpers used every frame ---------- */
  var CROP_ART = {
    radish: function (c, x, y) { R(c, x - 3, y - 8, 2, 5, '#4FA83A'); R(c, x + 1, y - 9, 2, 6, '#5DB54A'); R(c, x, y - 6, 1, 3, '#3E8E2E'); circ(c, x, y - 2, 2, '#D8345F'); R(c, x - 1, y - 3, 1, 1, '#F58AA8'); R(c, x, y + 1, 1, 1, '#B02248'); },
    wheat: function (c, x, y) { [-3, -1, 1, 3].forEach(function (d, i) { var top = y - 10 - (i % 2); R(c, x + d, top + 3, 1, y - top - 3, '#C9A03A'); R(c, x + d, top, 1, 4, '#F0C85A'); R(c, x + d + (d < 0 ? -1 : 1), top + 1, 1, 2, '#E2B23F'); }); },
    potato: function (c, x, y) { circ(c, x, y - 5, 4, '#3E8E2E'); circ(c, x - 1, y - 6, 3, '#5DB54A'); R(c, x + 1, y - 9, 1, 1, '#F6F2E7'); R(c, x - 3, y - 7, 1, 1, '#F6F2E7'); oval(c, x - 3, y, 2, 1, '#B9874A'); oval(c, x + 3, y, 2, 1, '#A87A3F'); },
    carrot: function (c, x, y) { R(c, x - 2, y - 8, 1, 6, '#4FA83A'); R(c, x, y - 10, 1, 8, '#5DB54A'); R(c, x + 2, y - 8, 1, 6, '#4FA83A'); R(c, x - 1, y - 6, 3, 1, '#6CC24A'); R(c, x - 1, y - 2, 3, 3, '#F28C28'); R(c, x, y + 1, 1, 1, '#D8701A'); R(c, x - 1, y - 2, 1, 1, '#FFB25E'); },
    bean: function (c, x, y) { R(c, x, y - 13, 1, 13, '#9A6A40'); R(c, x - 2, y - 11, 2, 2, '#4FA83A'); R(c, x + 1, y - 8, 2, 2, '#5DB54A'); R(c, x - 2, y - 5, 2, 2, '#4FA83A'); R(c, x + 1, y - 3, 2, 2, '#5DB54A'); R(c, x + 2, y - 12, 1, 3, '#8FD36A'); R(c, x - 2, y - 8, 1, 3, '#8FD36A'); },
    sunflower: function (c, x, y) { R(c, x, y - 10, 1, 10, '#3E8E2E'); R(c, x - 3, y - 5, 3, 1, '#5DB54A'); R(c, x + 1, y - 7, 3, 1, '#5DB54A'); circ(c, x, y - 12, 3, '#FFC531'); R(c, x - 3, y - 12, 1, 1, '#F2A900'); R(c, x + 3, y - 12, 1, 1, '#F2A900'); circ(c, x, y - 12, 1, '#7A4E2D'); },
    corn: function (c, x, y) { R(c, x, y - 11, 1, 11, '#4E9A34'); R(c, x - 3, y - 6, 3, 1, '#5DB54A'); R(c, x + 1, y - 8, 3, 1, '#5DB54A'); R(c, x + 1, y - 10, 2, 4, '#F2C230'); R(c, x + 1, y - 10, 1, 4, '#FFE07A'); R(c, x, y - 12, 1, 2, '#C9A040'); },
    watermelon: function (c, x, y) { oval(c, x, y - 3, 5, 3, '#2F8F3A'); R(c, x - 3, y - 5, 1, 5, '#6CC24A'); R(c, x, y - 6, 1, 6, '#6CC24A'); R(c, x + 3, y - 5, 1, 4, '#6CC24A'); R(c, x - 2, y - 5, 1, 1, '#B9F0A0'); }
  };
  /* dishes from the restaurant: x, y = the middle of the plate */
  /* animal products for the bag and the market: x, y = the middle of the item's base */
  var GOOD_ART = {
    egg: function (x, cx, by) { oval(x, cx, by + 5, 7, 2, 'rgba(0,0,0,.15)'); oval(x, cx, by - 3, 7, 9, '#D9CFB8'); oval(x, cx, by - 3, 6, 8, '#FFFBF0'); R(x, cx - 3, by - 8, 2, 3, '#FFFFFF'); },
    duckegg: function (x, cx, by) { oval(x, cx, by + 5, 7, 2, 'rgba(0,0,0,.15)'); oval(x, cx, by - 3, 7, 9, '#8DB8AE'); oval(x, cx, by - 3, 6, 8, '#D8F0EA'); R(x, cx - 3, by - 8, 2, 3, '#F2FBF8'); [[2, -1], [-2, 2], [1, -6], [3, 3], [-1, -3]].forEach(function (q) { R(x, cx + q[0], by + q[1], 1, 1, '#6F9A90'); }); },
    truffle: function (x, cx, by) { oval(x, cx, by + 5, 8, 2, 'rgba(0,0,0,.15)'); oval(x, cx, by - 1, 8, 6, '#2E1D12'); oval(x, cx - 1, by - 2, 7, 5, '#4E3220'); [[-4, -4], [2, -5], [4, -1], [-2, 0], [0, -3], [-5, 0]].forEach(function (q) { R(x, cx + q[0], by + q[1], 2, 1, '#7A5236'); }); R(x, cx - 3, by - 6, 3, 1, '#8C6444'); },
    wool: function (x, cx, by) { oval(x, cx, by + 5, 9, 2, 'rgba(0,0,0,.15)'); [[-5, 0, 5], [5, 0, 5], [0, -4, 6], [0, 1, 6]].forEach(function (q) { oval(x, cx + q[0], by + q[1], q[2], q[2] - 1, '#D9CFB8'); });
      [[-5, 0, 4], [5, 0, 4], [0, -4, 5], [0, 1, 5]].forEach(function (q) { oval(x, cx + q[0], by + q[1], q[2], q[2] - 1, '#FFF9EA'); }); R(x, cx - 4, by - 3, 3, 1, '#E8DFC9'); R(x, cx + 2, by - 6, 3, 1, '#E8DFC9'); R(x, cx + 1, by + 1, 4, 1, '#E8DFC9'); R(x, cx - 7, by + 1, 3, 1, '#E8DFC9'); },
    milk: function (x, cx, by) { oval(x, cx, by + 5, 6, 2, 'rgba(0,0,0,.15)'); R(x, cx - 5, by - 9, 10, 15, '#AFC2CE'); R(x, cx - 4, by - 8, 8, 13, '#FFFFFF'); R(x, cx - 3, by - 13, 6, 5, '#AFC2CE'); R(x, cx - 2, by - 12, 4, 4, '#FFFFFF');
      R(x, cx - 3, by - 15, 6, 3, '#2F6FD0'); R(x, cx - 3, by - 15, 6, 1, '#5A93E6'); R(x, cx - 4, by - 4, 8, 5, '#8FC3F0'); R(x, cx - 2, by - 3, 4, 3, '#FFFFFF'); R(x, cx - 3, by - 7, 1, 2, '#F2F6F9'); }
  };
  var DISH_ART = {
    salad: function (c, x, y) { circ(c, x, y - 2, 6, '#5DB54A'); circ(c, x - 2, y - 3, 3, '#7CCB5B'); [[-3, -1], [2, -4], [3, 0], [-1, -5]].forEach(function (p) { R(c, x + p[0], y + p[1], 2, 2, '#D8345F'); }); },
    bread: function (c, x, y) { oval(c, x, y - 2, 8, 4, '#C98A3F'); oval(c, x, y - 3, 7, 3, '#E2A85A'); [-4, 0, 4].forEach(function (d) { R(c, x + d, y - 5, 2, 1, '#F3CE8A'); }); },
    chips: function (c, x, y) { for (var i = -5; i <= 5; i += 2) R(c, x + i, y - 6 + Math.abs(i) % 3, 2, 7, i % 4 ? '#F2C230' : '#FFDD6B'); R(c, x - 6, y, 12, 2, '#D8342C'); },
    soup: function (c, x, y) { oval(c, x, y - 1, 8, 4, '#F6F2E7'); oval(c, x, y - 2, 7, 3, '#F28C28'); R(c, x - 2, y - 3, 2, 1, '#FFB25E'); R(c, x + 3, y - 2, 1, 1, '#5DB54A'); R(c, x - 1, y - 9, 1, 4, '#E6E9EE'); R(c, x + 2, y - 10, 1, 4, '#E6E9EE'); },
    beans: function (c, x, y) { oval(c, x, y - 1, 8, 4, '#F6F2E7'); oval(c, x, y - 2, 7, 3, '#7CB342'); [[-4, -2], [0, -3], [3, -1], [-1, 0]].forEach(function (p) { R(c, x + p[0], y + p[1], 2, 1, '#3E7A1E'); }); },
    cookies: function (c, x, y) { [[-4, -2], [3, -3], [0, 1]].forEach(function (p) { circ(c, x + p[0], y + p[1], 3, '#C98A3F'); R(c, x + p[0] - 1, y + p[1] - 1, 1, 1, '#5E3B22'); R(c, x + p[0] + 1, y + p[1], 1, 1, '#5E3B22'); }); },
    cornbowl: function (c, x, y) { oval(c, x, y - 1, 8, 4, '#F6F2E7'); for (var i = 0; i < 14; i++) R(c, x - 6 + (i * 5) % 13, y - 4 + (i * 3) % 4, 2, 1, i % 3 ? '#F2C230' : '#FFE07A'); },
    smoothie: function (c, x, y) { R(c, x - 4, y - 12, 8, 12, '#E6F4FA'); R(c, x - 3, y - 9, 6, 9, '#F45B7A'); R(c, x - 3, y - 9, 6, 1, '#FF9AB0'); R(c, x + 1, y - 15, 1, 6, '#2F8F3A'); R(c, x - 5, y - 13, 10, 1, '#B9DCEB'); }
  };
  function drawCrop(c, kind, stage, x, y, wilt) {
    // four plants per plot; x, y = plot top-left; wilt = brown and drooping, 'dead' = bare dry sticks
    var spots = [[x + 8, y + 12], [x + 20, y + 12], [x + 8, y + 24], [x + 20, y + 24]];
    var stem = wilt ? '#7A5A2E' : '#3E8E2E', leaf = wilt ? '#A07A42' : '#5DB54A', leaf2 = wilt ? '#B8935A' : '#7CCB5B', dr = wilt ? 1 : 0;
    spots.forEach(function (p) {
      var px = p[0], py = p[1];
      if (wilt === 'dead') {   // dead: a bare grey-brown stick, a broken twig and dry bits on the soil
        R(c, px, py - 6, 1, 6, '#241A12'); R(c, px - 2, py - 5, 2, 1, '#241A12'); R(c, px + 1, py - 3, 2, 1, '#241A12');
        R(c, px - 3, py - 6, 1, 1, '#D8CBB4'); R(c, px + 3, py - 4, 1, 1, '#D8CBB4');                    // the last dry leaves
        R(c, px - 4, py, 3, 1, '#D8CBB4'); R(c, px + 2, py, 2, 1, '#BFAF94'); return;                    // fallen ones
      }
      if (stage === 0) { R(c, px - 1, py - 2, 2, 2, wilt ? '#3A2414' : '#4A2A16'); R(c, px - 2, py - 1, 1, 1, wilt ? '#8A6A44' : '#C9A06A'); }
      else if (stage === 1) { R(c, px, py - 3 + dr, 1, 3 - dr, stem); R(c, px - 2, py - 4 + dr * 2, 2, 1, leaf); R(c, px + 1, py - 4 + dr * 2, 2, 1, leaf); }
      else if (stage === 2) { R(c, px, py - 5 + dr, 1, 5 - dr, stem); R(c, px - 3, py - 5 + dr * 2, 3, 2, leaf); R(c, px + 1, py - 6 + dr * 2, 3, 2, leaf); R(c, px - 2, py - 3 + dr, 2, 1, leaf2); }
      else (CROP_ART[kind] || CROP_ART.radish)(c, px, py);
    });
  }
  function drawPlot(c, p, state) {
    // state: 'locked' | 'forsale' | 'soil' (dry) | 'wet' (watered, darker)
    if (state === 'soil' || state === 'wet') {
      var wet = state === 'wet';
      R(c, p.x, p.y, p.w, p.h, wet ? '#3E2414' : '#5E3720'); R(c, p.x + 1, p.y + 1, p.w - 2, p.h - 2, wet ? '#563420' : '#8A5A36');
      for (var i = 0; i < 4; i++) R(c, p.x + 3, p.y + 6 + i * 6, p.w - 6, 1, wet ? '#45291A' : '#74472A');
      R(c, p.x + 5, p.y + 3, 1, 1, wet ? '#7FA6C8' : '#A87448'); R(c, p.x + 19, p.y + 15, 1, 1, wet ? '#7FA6C8' : '#A87448'); R(c, p.x + 11, p.y + 21, 1, 1, wet ? '#6B4A34' : '#A87448');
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

  /* animals face right; x, y = the ground point under them; f = walking frame (0-3), 5 = grazing; tm = time, for tails */
  function gait(f) { var w = f >= 0 && f < 4 ? f : 0; return { b: w % 2, a: w === 1 ? 1 : w === 3 ? -1 : 0 }; }
  function legs4(c, x, y, g, list, w, h, col, hoof) {   // two diagonal pairs: one steps forward (foot lifted), the other pushes back
    list.forEach(function (l) {
      var dir = l[1] ? -g.a : g.a, lift = dir > 0 ? 1 : 0, top = y - g.b - h, bot = y - lift;
      R(c, x + l[0] + dir, top, w, bot - top, col); if (hoof) R(c, x + l[0] + dir, bot - 1, w, 1, hoof);
    });
  }
  var ANIMAL_ART = {
    chicken: function (c, x, y, f) { f = f === 1 || f === 3 ? 1 : 0; R(c, x - 2, y - 3, 1, 3 - f, '#F29A2E'); R(c, x + 1, y - 3, 1, 2 + f, '#F29A2E'); oval(c, x - 1, y - 6, 4, 3, '#F5F1E6'); R(c, x - 6, y - 9, 2, 3, '#E4DED0'); R(c, x - 4, y - 5, 6, 1, '#DDD6C6'); circ(c, x + 3, y - 10, 2, '#F5F1E6'); R(c, x + 3, y - 13, 2, 2, '#D8342C'); R(c, x + 6, y - 10, 2, 1, '#F29A2E'); R(c, x + 4, y - 11, 1, 1, '#111'); },
    duck: function (c, x, y, f) { f = f === 1 || f === 3 ? 1 : 0; R(c, x - 2, y - 2, 2, 2 - f, '#F29A2E'); R(c, x + 1, y - 2, 2, 1 + f, '#F29A2E'); oval(c, x - 1, y - 5, 5, 3, '#B07A4F'); R(c, x - 3, y - 6, 5, 2, '#8C5E3A'); R(c, x + 2, y - 5, 2, 2, '#F6F2E7'); circ(c, x + 4, y - 10, 2, '#2E7D4F'); R(c, x + 3, y - 8, 3, 1, '#F6F2E7'); R(c, x + 6, y - 10, 3, 2, '#F2A03A'); R(c, x + 4, y - 11, 1, 1, '#111'); },
    pig: function (c, x, y, f, tm) {
      var g = gait(f), yb = y - g.b, gz = f === 5, hy = yb - 7 + (gz ? 2 : 0), hx = x + 6 + (gz ? 1 : 0);
      legs4(c, x, y, g, [[-6, 0], [-3, 1], [2, 1], [5, 0]], 2, 3, '#E07F90', null);
      oval(c, x - 1, yb - 6, 7, 4, '#F4A7B4'); R(c, x - 5, yb - 9, 6, 1, '#F8C2CB');
      R(c, x - 8, yb - 8 + (tm && Math.sin(tm * 4 + x) > 0 ? 1 : 0), 1, 2, '#E07F90');   // a curly tail that wiggles
      circ(c, hx, hy, 3, '#F4A7B4'); R(c, hx + 3, hy - 1, 2, 3, '#E07F90'); R(c, hx + 4, hy, 1, 1, '#9C4656'); R(c, hx - 1, hy - 4, 2, 2, '#E07F90'); R(c, hx + 1, hy - 1, 1, 1, '#111');
    },
    sheep: function (c, x, y, f, tm) {
      var g = gait(f), yb = y - g.b, gz = f === 5, hx = x + 6 + (gz ? 1 : 0), hy = yb - 8 + (gz ? 4 : 0) + (gz && tm && Math.sin(tm * 7) > .3 ? 1 : 0);
      legs4(c, x, y, g, [[-4, 0], [-1, 1], [2, 1], [4, 0]], 1, 3, '#2B2B2B', null);
      circ(c, x - 3, yb - 7, 3, '#EDEAE2'); circ(c, x + 1, yb - 8, 3, '#F7F5EF'); circ(c, x - 1, yb - 5, 4, '#F7F5EF'); circ(c, x + 2, yb - 5, 3, '#EDEAE2');
      oval(c, hx, hy, 2, 3, '#2B2B2B'); R(c, hx + 1, hy - 1, 1, 1, '#F6F2E7'); R(c, hx - 2, hy - 2, 2, 1, '#2B2B2B');
    },
    cow: function (c, x, y, f, tm) {   // f 0-3 walking (a trot: legs swing in pairs and the body bobs), 5 grazing with the head down
      var g = gait(f), yb = y - g.b, gz = f === 5, hx = x + 6 + (gz ? 1 : 0), hy = yb - 14 + (gz ? 6 : 0) + (gz && tm && Math.sin(tm * 6) > .3 ? 1 : 0), sw = tm ? Math.round(Math.sin(tm * 2.2 + x * .3) * 1.2) : 0;
      legs4(c, x, y, g, [[-6, 0], [-3, 1], [2, 1], [4, 0]], 2, 4, '#F5F3EE', '#2B2B2B');
      R(c, x - 7, yb - 11, 14, 7, '#F5F3EE'); R(c, x - 5, yb - 10, 4, 3, '#2B2B2B'); R(c, x + 1, yb - 8, 4, 2, '#2B2B2B'); R(c, x - 2, yb - 11, 3, 1, '#2B2B2B'); R(c, x - 3, yb - 4, 3, 1, '#F2B7BF');
      R(c, x - 8, yb - 11, 1, 4, '#BFB9AE'); R(c, x - 9 + sw, yb - 7, 1, 2, '#BFB9AE'); R(c, x - 10 + sw, yb - 5, 2, 2, '#2B2B2B');   // the tail swishes
      R(c, hx, hy, 5, 6, '#F5F3EE'); R(c, hx + 2, hy + 4, 4, 3, '#F2B7BF'); R(c, hx, hy - 1, 1, 1, '#E8D9A8'); R(c, hx + 4, hy - 1, 1, 1, '#E8D9A8'); R(c, hx + 2, hy + 1, 1, 1, '#111'); R(c, hx - 1, hy + 1, 1, 2, '#2B2B2B');
    }
  };
  ANIMAL_ART.rooster = function (c, x, y, f) {
    ANIMAL_ART.chicken(c, x, y, f);
    R(c, x - 9, y - 13, 3, 6, '#2E5E3A'); R(c, x - 8, y - 14, 2, 2, '#3B7A4A'); R(c, x - 10, y - 10, 2, 3, '#C9592F');
    R(c, x + 2, y - 15, 4, 3, '#E0412F'); R(c, x + 4, y - 9, 1, 2, '#E0412F'); R(c, x - 2, y - 8, 4, 2, '#E9A13B');
  };
  function drawAnimal(c, kind, x, y, dir, f, tm) {
    c.save(); c.translate(x, y); if (dir < 0) c.scale(-1, 1);
    oval(c, 0, 0, 6, 2, 'rgba(0,0,0,.18)');
    (ANIMAL_ART[kind] || ANIMAL_ART.chicken)(c, 0, 0, f || 0, tm || 0);
    c.restore();
  }
  function drawPenguin(c, x, y, dir, f, skin) {   // skin: one of SKINS (missing or unknown = 'farmer')
    var set = SKIN_SPR[skin] || PENGUIN, img = (set[dir] || set.down)[f ? 1 : 0];
    oval(c, x, y - 1, 6, 2, 'rgba(0,0,0,.2)');
    c.drawImage(img, x - (img.width >> 1), y - img.height - (f ? 1 : 0));   // feet stay at (x, y) however tall the hat is
  }
  /* the penguin sitting sideways on a chess stool: the standing side view without its feet, its bottom resting on the
     seat (the stool's side and legs show below it), the feet stuck out forward past the seat's edge with the toes hanging
     down, and a flipper reaching to the board. x = the stool's middle; y = 13 px below the seat top, so the sitter
     sorts after the chess tables (they stand at y 550) and draws over its stool; the seat's light top shows just under it */
  var SIT_CACHE = {};
  function sitImg(skin, dir) {
    var key = skin + '|' + dir;
    if (SIT_CACHE[key]) return SIT_CACHE[key];
    var src = (SKIN_SPR[skin] || PENGUIN).right[0], H = src.height, c = cv(16, H), g = c.getContext('2d'), O = PAL.o, OD = '#C9772A', K = PAL.b;
    g.drawImage(src, 0, 0, 16, H - 2, 0, 0, 16, H - 2);                            // head and body, no feet
    R(g, 4, H - 3, 6, 1, PAL.k);                                                     // a flat bottom, resting on the seat
    R(g, 12, H - 7, 1, 2, PAL.k); R(g, 13, H - 6, 1, 1, PAL.k);                    // a flipper reaching forward to the board
    R(g, 9, H - 4, 4, 2, K); R(g, 9, H - 4, 4, 1, O); R(g, 10, H - 3, 3, 1, OD);   // the legs stuck straight out in front, over the seat's edge...
    R(g, 13, H - 4, 1, 3, K); R(g, 12, H - 2, 2, 1, O);                            // ...and the feet hanging down past it
    SIT_CACHE[skin + '|right'] = c; SIT_CACHE[skin + '|left'] = mirror(c);
    return SIT_CACHE[key];
  }
  function drawPenguinSit(c, x, y, dir, skin) {   // returns where a standing penguin with this head would stand (for hats drawn on top)
    var d = dir === 'left' ? 'left' : 'right', img = sitImg(SKIN_SPR[skin] ? skin : 'farmer', d), px = d === 'left' ? x : x + 1, top = y - 14 - (img.height - 3);
    c.drawImage(img, px - 8, top);
    return { x: px, y: top + img.height };
  }
  function drawProp(c, pr, t) {
    c.drawImage(pr.img, Math.round(pr.x - pr.img.width / 2), Math.round(pr.y - pr.img.height));
    if (pr.kind === 'mill') c.drawImage(MILL_BLADES[Math.floor((t || 0) * 5) % 4], Math.round(pr.x - 32), Math.round(pr.y - pr.img.height + 24 - 32));
  }
  function drawSparkles(c, t, vx, vy, vw, vh) {
    c.fillStyle = 'rgba(220,245,255,.85)';
    for (var n = 0; n < water.length; n++) {
      var w2 = water[n], ph = (t * .9 + n * .37) % 3;
      if (ph > 1.2 || w2[0] < vx - 8 || w2[0] > vx + vw || w2[1] < vy - 8 || w2[1] > vy + vh) continue;
      c.fillRect(w2[0] + Math.round(ph * 4), w2[1], 4 - Math.round(ph * 2), 1);
    }
  }
  /* a small icon of a crop or an animal product, for menus */
  /* icons are cut to the drawing and blown up in whole pixels, so the crop fills the box and stays crisp */
  var iconCache = {};
  FISH.forEach(function (k) { iconCache['fish|' + k] = fitIcon(fishRaw(k), 64, 56); });   // icon(kind, 'fish')
  function icon(kind, what) {
    var key = what + '|' + kind;
    if (!iconCache[key]) iconCache[key] = what === 'seedbag' ? seedIcon(kind) : fitIcon(rawIcon(kind, what), 64, 56);
    return iconCache[key];
  }
  function seedIcon(kind) {   // a seed packet with the crop drawn big on its front
    var out = cv(64, 64), o = out.getContext('2d'); o.imageSmoothingEnabled = false;
    R(o, 12, 10, 40, 50, '#8E5E38'); R(o, 14, 12, 36, 46, '#C99A65'); R(o, 17, 17, 30, 38, '#F3E2BE'); R(o, 12, 6, 40, 7, '#6E4527'); R(o, 22, 4, 20, 3, '#6E4527');
    o.drawImage(fitIcon(rawIcon(kind, 'crop'), 44, 40), 10, 16);
    return out;
  }
  function fitIcon(src, size, room) {
    var w = src.width, hh = src.height, d = src.getContext('2d').getImageData(0, 0, w, hh).data, x0 = w, y0 = hh, x1 = -1, y1 = -1;
    for (var y = 0; y < hh; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return src;
    var bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = room / Math.max(bw, bh);
    if (k >= 2) k = Math.floor(k);   // whole pixels when there is room for them
    var out = cv(size, size), o = out.getContext('2d'); o.imageSmoothingEnabled = false;
    o.drawImage(src, x0, y0, bw, bh, Math.round((size - bw * k) / 2), Math.round((size - bh * k) / 2), Math.round(bw * k), Math.round(bh * k));
    return out;
  }
  function rawIcon(kind, what) {
    var c = cv(48, 48), x = c.getContext('2d');
    x.translate(8, 8);
    if (what === 'animal') drawAnimal(x, kind, 15, 26, 1, 0);
    else if (what === 'good') (GOOD_ART[kind] || GOOD_ART.egg)(x, 16, 22);
    else if (what === 'dish') { oval(x, 16, 25, 9, 3, '#D9D2C2'); oval(x, 16, 24, 8, 3, '#FFFFFF'); (DISH_ART[kind] || DISH_ART.salad)(x, 16, 22); }
    else if (what === 'seedbag') { R(x, 9, 8, 14, 18, '#C99A65'); R(x, 10, 9, 12, 16, '#E9D2A6'); R(x, 9, 6, 14, 3, '#8E5E38'); (CROP_ART[kind] || CROP_ART.radish)(x, 16, 22); }
    else { x.save(); x.translate(2, 2); (CROP_ART[kind] || CROP_ART.radish)(x, 14, 24); x.restore(); }
    return c;
  }

  function propImg(kind) { return PROPS[kind] || null; }
  function gateImg(area) { return PROPS['gate' + LEVEL_NAME[area]] || null; }
  window.FarmArt = {
    T: T, PW: PW, PH: PH, C8: C8, GW: GW, GH: GH, world: world, blocked: blocked, isBlockedPx: isBlockedPx,
    fields: FIELDS, spots: SPOTS, props: props, spawn: spawn,
    drawPlot: drawPlot, drawCrop: drawCrop, drawWilt: drawWilt, drawAnimal: drawAnimal, drawPenguin: drawPenguin, drawPenguinSit: drawPenguinSit, drawProp: drawProp, drawSparkles: drawSparkles,
    makePerson: makePerson, drawPerson: drawPerson, roads: ROADS, isFree: freeArea, signs: SIGNS,
    deco: { pond: POND, river: RIVER, dock: DOCK, cliff: CLIFF, fall: FALL, center: CENTER, grass: GRASS, blooms: BLOOMS },
    icon: icon, oval: oval, rect: R,
    SKINS: SKINS, skinIcon: skinIcon,
    drawPet: drawPet, petIcon: petIcon, PETS: PETS, FISH: FISH, makeSitter: makeSitter, drawSitter: drawSitter, cafe: CAFE, makeBackSitter: makeBackSitter, drawBackSitter: drawBackSitter, drawEmptyChair: drawEmptyChair,
    cafeSeats: [{ x: CAFE.x - 9, y: CAFE.y + 16 }, { x: CAFE.x + 9, y: CAFE.y + 16 }],
    chessDX: CHESS_DX,
    chessSeats: (function () {   // the stools in chessCorner(): white sits on the left one facing right, black on the right one facing left
      var b = SPOTS.chess, out = {};
      [0, CHESS_DX].forEach(function (ox, n) { out[n + 1] = { w: { x: b.x + ox + 2, y: b.y + b.h + 1, dir: 'right' }, b: { x: b.x + ox + 37, y: b.y + b.h + 1, dir: 'left' } }; });
      return out;
    })(),
    propImg: propImg, gateImg: gateImg, levelCol: LEVEL_COL
  };
})();

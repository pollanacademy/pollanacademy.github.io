/* Pollan word farm: the pixel-art world. Everything here is drawn in code (original art, no image files):
   the map layout, the ground (grass, roads, river, fences), the props (trees, buildings) and
   functions that draw crops, animals and the Pollan penguin farmer on any canvas context. */
(function () {
  'use strict';

  var T = 16, MW = 58, MH = 52, PW = MW * T, PH = MH * T, C8 = 8, GW = PW / C8, GH = PH / C8;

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
  function makePerson(o) {
    var out = {};
    ['down', 'up', 'right'].forEach(function (d) { out[d] = [personFrame(o, d, 0), personFrame(o, d, 1)]; });
    out.left = out.right.map(mirror);
    return out;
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

  var PROPS = { round: treeRound(), apple: treeRound('#E0412F'), orange: treeRound('#F28C28'), pine: treePine(), bush: bush(), bushF: bush('#FF6B8A'), bushY: bush('#FFD84D'), stall: stall(), market: marketStall(), rock: rock(true), rockS: rock(false), log: log(), stump: stump(), hay: hay(), crate: crate(), barrel: barrel(), wheelbarrow: wheelbarrow(), scarecrow: scarecrow(), mailbox: mailbox(), woodpile: woodpile(), bench: bench(), picnic: picnic(), stoneWell: stoneWell(), house: house(), barn: barn(), shop: shop(), board: board(), sign: signpost(), lamp: lamp(), well: well(), restaurant: restaurant(), mill: mill(), costume: costumeShop() };

  /* ---------- the map ---------- */
  var blocked = new Uint8Array(GW * GH), reserved = new Uint8Array(GW * GH);
  function mark(grid, x, y, w, h, v) {
    var x0 = Math.max(0, Math.floor(x / C8)), y0 = Math.max(0, Math.floor(y / C8)), x1 = Math.min(GW - 1, Math.floor((x + w - 1) / C8)), y1 = Math.min(GH - 1, Math.floor((y + h - 1) / C8));
    for (var j = y0; j <= y1; j++) for (var i = x0; i <= x1; i++) grid[j * GW + i] = v == null ? 1 : v;
  }
  function isBlockedPx(x, y) { var i = Math.floor(x / C8), j = Math.floor(y / C8); if (i < 0 || j < 0 || i >= GW || j >= GH) return true; return blocked[j * GW + i] === 1; }

  var ROADS = [[2 * T, 15 * T, 54 * T, 2 * T], [2 * T, 33 * T, 54 * T, 2 * T], [28 * T, 2 * T, 2 * T, 45 * T]];
  var ROAD = '#E7AE9E', ROAD_EDGE = '#C98B7C', ROAD_D = '#DA9C8C', ROAD_L = '#F3C9BB';   // pink dirt
  var RIVER = { y: 47 * T, h: 2 * T }, BRIDGE = { x: 27 * T + 8, w: 3 * T };
  var POND = { x: 10 * T, y: 24 * T, rx: 54, ry: 36 };
  var FIELD_POS = [[5, 3, 'bottom'], [16, 3, 'bottom'], [33, 3, 'bottom'], [45, 3, 'bottom'], [5, 36, 'top'], [44, 36, 'top', -1], [31, 36, 'top', -2]];   // the Little Farm (area -1), then the Grammar Farm (area -2)
  var FIELDS = FIELD_POS.map(function (p, n) {
    var fx = p[0] * T, fy = p[1] * T, fw = 9 * T, fh = 10 * T, gate = p[2], plots = [];
    for (var r = 0; r < 4; r++) for (var c2 = 0; c2 < 4; c2++) plots.push({ x: fx + 10 + c2 * 32, y: fy + 18 + r * 32, w: 28, h: 28 });
    return { area: p[3] != null ? p[3] : n, x: fx, y: fy, w: fw, h: fh, gate: gate, plots: plots, sign: { x: fx + fw / 2 + 30, y: gate === 'bottom' ? fy + fh + 14 : fy - 2 } };
  });
  var SPOTS = {
    house: { x: 19 * T + 4, y: 18 * T, w: 84, h: 76 },
    board: { x: 25 * T + 8, y: 19 * T + 4, w: 36, h: 40 },
    shop: { x: 31 * T, y: 18 * T + 8, w: 68, h: 60 },
    barn: { x: 37 * T, y: 18 * T, w: 84, h: 80 },
    pen: { x: 43 * T + 8, y: 18 * T + 8, w: 11 * T, h: 11 * T },
    restaurant: { x: 17 * T, y: 37 * T, w: 84, h: 76 },
    stall: { x: 14 * T + 3, y: 38 * T + 6, w: 44, h: 50 },
    paddock: { x: 31 * T - 2, y: 25 * T, w: 7 * T, h: 6 * T },
    mill: { x: 23 * T + 4, y: 36 * T, w: 48, h: 80 },
    well: { x: 41 * T + 4, y: 38 * T, w: 30, h: 32 },
    costume: { x: 3 * T + 8, y: 28 * T - 4, w: 68, h: 60 },
    market: { x: 9 * T, y: 28 * T - 4, w: 76, h: 60 }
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
  var RS = SPOTS.restaurant; mark(blocked, RS.x + 6, RS.y + 30, RS.w - 12, RS.h - 34);
  var FS = SPOTS.stall; mark(blocked, FS.x + 2, FS.y + 32, FS.w - 4, FS.h - 34);
  var CS = SPOTS.costume; mark(blocked, CS.x + 4, CS.y + 34, CS.w - 8, CS.h - 36);
  var MS = SPOTS.market; mark(blocked, MS.x + 3, MS.y + 36, MS.w - 6, MS.h - 38);
  var ML = SPOTS.mill; mark(blocked, ML.x + 12, ML.y + 44, ML.w - 24, ML.h - 46);
  var BD = SPOTS.board; mark(blocked, BD.x + 4, BD.y + 32, 6, 8); mark(blocked, BD.x + 27, BD.y + 32, 6, 8);
  var WL = SPOTS.well; mark(blocked, WL.x + 3, WL.y + 18, 24, 12);
  var PD = SPOTS.paddock; mark(blocked, PD.x, PD.y, PD.w, 6); mark(blocked, PD.x, PD.y + PD.h - 6, PD.w, 6); mark(blocked, PD.x, PD.y, 6, PD.h); mark(blocked, PD.x + PD.w - 6, PD.y, 6, PD.h);
  var P = SPOTS.pen; mark(blocked, P.x, P.y, P.w, 6); mark(blocked, P.x, P.y + P.h - 6, P.w, 6); mark(blocked, P.x + P.w - 6, P.y, 6, P.h); mark(blocked, P.x, P.y, 6, P.h);
  P.gate = { x: P.x, y: P.y + P.h - 56, h: 32 }; mark(blocked, P.x, P.gate.y, 8, P.gate.h, 0);

  // the small paths to the buildings (drawn later, kept clear of trees now)
  var PATHS = [[H.x + 34, H.y + H.h - 2, 16, 33 * T - H.y - H.h + 2], [H.x + 50, H.y + H.h + 4, 28 * T - H.x - 50, 14],
    [S.x + 10, S.y + S.h - 2, 48, 6], [B.x + 28, B.y + B.h - 2, 28, 33 * T - B.y - B.h + 2],
    [RS.x + 30, RS.y + RS.h - 2, 24, 8], [RS.x + 50, RS.y + RS.h, 28 * T - RS.x - 50, 8],
    [FS.x + 12, FS.y + FS.h - 2, 20, 10], [FS.x + 12, RS.y + RS.h, RS.x + 40 - FS.x - 12, 8],
    [B.x + B.w - 2, P.gate.y + 4, P.x - B.x - B.w + 4, 24], [CS.x + 26, CS.y + CS.h - 2, 16, 33 * T - CS.y - CS.h + 2], [MS.x + 30, MS.y + MS.h - 2, 16, 33 * T - MS.y - MS.h + 2]];

  /* places trees and flowers may not go (a tree's leaves reach up, so keep more room below a road) */
  ROADS.forEach(function (r) { mark(reserved, r[0] - T, r[1] - T, r[2] + 2 * T, r[3] + 2 * T + 20); });
  PATHS.forEach(function (r) { mark(reserved, r[0] - 14, r[1] - 8, r[2] + 28, r[3] + 40); });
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
  addProp('restaurant', RS.x + 42, RS.y + RS.h);
  addProp('stall', FS.x + 22, FS.y + FS.h);
  addProp('costume', CS.x + 34, CS.y + CS.h);
  addProp('market', MS.x + 38, MS.y + MS.h);
  addProp('mill', ML.x + 24, ML.y + ML.h);
  addProp('well', WL.x + 15, WL.y + WL.h);
  FIELDS.forEach(function (f) { props.push({ kind: 'sign', img: PROPS.sign, x: f.sign.x, y: f.sign.y + 2, field: f.area }); });
  [[27 * T + 4, 14 * T + 8], [30 * T + 12, 14 * T + 8], [27 * T + 4, 32 * T + 8], [30 * T + 12, 32 * T + 8]].forEach(function (p) { addProp('lamp', p[0], p[1], [6, 4]); });
  /* ---------- decorations: they stand in front of things but nobody bumps into them (rocks and wells do block) ---------- */
  var DOCK = { x: POND.x + 10, y: POND.y + 4, w: 10, h: 38 };
  var CLIFF = { x: 2 * T + 2, y: RIVER.y - 40, w: 44, h: 40 }, FALL = { x: CLIFF.x + 15, y: CLIFF.y + 6, w: 14, h: RIVER.y + 10 - CLIFF.y - 6 };
  var CENTER = { x: 26 * T + 4, y: 29 * T + 6 };   // the town lawn: a flower bed, and the big tree at Christmas
  function deco(kind, x, y, block) {
    var im = PROPS[kind]; addProp(kind, Math.round(x), Math.round(y), block);
    mark(reserved, x - im.width / 2 - 6, y - im.height - 4, im.width + 12, im.height + 10);
  }
  deco('mailbox', H.x + 72, H.y + H.h + 2);
  deco('woodpile', H.x - 8, H.y + H.h + 1);
  deco('stoneWell', H.x - 42, H.y + H.h - 4, [18, 6]);
  deco('crate', S.x + S.w + 6, S.y + S.h); deco('crate', S.x + S.w + 7, S.y + S.h - 10); deco('barrel', S.x + S.w + 19, S.y + S.h - 1);
  deco('hay', B.x - 4, B.y + B.h + 14); deco('hay', B.x + 12, B.y + B.h + 19); deco('hay', B.x + 4, B.y + B.h + 8);
  deco('wheelbarrow', B.x + B.w + 4, B.y + B.h + 6);
  [[26 * T + 4, 14 * T + 6], [43 * T + 8, 14 * T + 6], [12 * T, 18 * T + 12], [36 * T, 32 * T + 10], [27 * T, 36 * T + 10], [42 * T, 36 * T + 2], [9 * T, 32 * T + 10]].forEach(function (b) { deco('bench', b[0], b[1]); });
  deco('picnic', POND.x + 6, POND.y + 64);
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
    // a signpost at each crossroads (cx, cy: the middle of the crossing it points from)
    posts: [{ x: 436, y: 282, cx: 464, cy: 256, st: ['farm', 'barn', 'river'] }, { x: 492, y: 570, cx: 464, cy: 544, st: ['market', 'school', 'river'] }],
    // a blue name sign at each end of every street
    streets: [{ x: 48, y: 284, st: 'farm' }, { x: 398, y: 234, st: 'farm' }, { x: 520, y: 236, st: 'barn' }, { x: 880, y: 284, st: 'barn' },
      { x: 48, y: 572, st: 'market' }, { x: 410, y: 520, st: 'market' }, { x: 520, y: 520, st: 'school' }, { x: 880, y: 572, st: 'school' },
      { x: 492, y: 56, st: 'river' }, { x: 514, y: 722, st: 'river' }],
    map: { x: 316, y: 406 }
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
    if (f.gate === 'bottom') R(g, gx + 4, f.y + f.h, 24, 15 * T - f.y - f.h, ROAD); else R(g, gx + 4, 35 * T, 24, f.y - 35 * T, ROAD);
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
  // the flower bed on the town lawn
  oval(g, CENTER.x, CENTER.y - 6, 17, 8, '#8E5E38'); oval(g, CENTER.x, CENTER.y - 7, 15, 6, '#7A4E2D');
  for (k = 0; k < 26; k++) { var bx2 = CENTER.x - 13 + Math.floor(rand() * 26), by2 = CENTER.y - 12 + Math.floor(rand() * 10); R(g, bx2, by2 + 1, 1, 2, '#3E8E2E'); R(g, bx2, by2, 2, 1, ['#E0412F', '#FFD23F', '#B06BFF', '#FF8FB1', '#FFFFFF'][k % 5]); }
  // the paddock where the farm's own cows and sheep live
  for (k = 0; k < 90; k++) R(g, PD.x + 6 + Math.floor(rand() * (PD.w - 12)), PD.y + 6 + Math.floor(rand() * (PD.h - 12)), 3, 1, rand() < .5 ? '#C9C46A' : '#93B64C');
  R(g, PD.x + PD.w - 34, PD.y + 16, 22, 7, '#8A8F99'); R(g, PD.x + PD.w - 33, PD.y + 17, 20, 3, '#3FA9E0');
  fenceH(PD.x, PD.y, PD.w); fenceH(PD.x, PD.y + PD.h - 10, PD.w); fenceV(PD.x, PD.y, PD.h); fenceV(PD.x + PD.w - 4, PD.y, PD.h);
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
    // four plants per plot; x, y = plot top-left; wilt = brown and drooping
    var spots = [[x + 8, y + 12], [x + 20, y + 12], [x + 8, y + 24], [x + 20, y + 24]];
    var stem = wilt ? '#7A5A2E' : '#3E8E2E', leaf = wilt ? '#A07A42' : '#5DB54A', leaf2 = wilt ? '#B8935A' : '#7CCB5B', dr = wilt ? 1 : 0;
    spots.forEach(function (p) {
      var px = p[0], py = p[1];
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

  window.FarmArt = {
    T: T, PW: PW, PH: PH, C8: C8, GW: GW, GH: GH, world: world, blocked: blocked, isBlockedPx: isBlockedPx,
    fields: FIELDS, spots: SPOTS, props: props, spawn: spawn,
    drawPlot: drawPlot, drawCrop: drawCrop, drawWilt: drawWilt, drawAnimal: drawAnimal, drawPenguin: drawPenguin, drawProp: drawProp, drawSparkles: drawSparkles,
    makePerson: makePerson, drawPerson: drawPerson, roads: ROADS, isFree: freeArea, signs: SIGNS,
    deco: { pond: POND, river: RIVER, dock: DOCK, cliff: CLIFF, fall: FALL, center: CENTER, grass: GRASS, blooms: BLOOMS },
    icon: icon, oval: oval, rect: R,
    SKINS: SKINS, skinIcon: skinIcon
  };
})();

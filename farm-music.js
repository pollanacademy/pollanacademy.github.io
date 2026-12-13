/* Pollan Word Farm: the Music Corner (Góc Âm Nhạc).
   Owns all background music: the track list (audio/music/tracks.json), playback with fades, 10-second preview,
   shuffle, "auto by time of day", and the panel. Loaded by garden.js like farm-live.js; if anything here fails the farm still opens.
   One main audio element plays the chosen song (so two songs never play together); a second one plays previews. */
(function () {
  'use strict';
  var DIR = 'audio/music/', MOODS = { calm: 'sprout', happy: 'sun', adventure: 'compass', night: 'moon', christmas: 'gift' };
  var TXT = {
    vi: { title: 'Góc Âm Nhạc', prev: 'Nghe thử', stopP: 'Dừng', use: 'Chọn', playing: 'Đang phát', shuffle: 'Ngẫu nhiên', auto: 'Tự động theo giờ', mute: 'Tắt nhạc', unmute: 'Bật nhạc', none: 'Chưa có bài nhạc nào', vol: 'Âm lượng nhạc', miss: 'Chưa có file nhạc này.', buy: 'Mua', visit: 'Về nông trại của em để mua bài nhạc' },
    en: { title: 'Music Corner', prev: 'Preview', stopP: 'Stop', use: 'Use', playing: 'Playing', shuffle: 'Shuffle', auto: 'Auto by time of day', mute: 'Mute', unmute: 'Unmute', none: 'No songs yet', vol: 'Music volume', miss: 'This song file is missing.', buy: 'Buy', visit: 'Go back to your own farm to buy songs' }
  };

  window.PollanMusic = function (api) {
    var h = api.h, tracks = null, tracksP = null, missing = {}, probed = {};
    var cfg = null, cfgFrom = '', cfgFarm = null, started = false, starting = false, curFile = '', seq = 0, ducked = false, duckT = 0, autoT = 0, hidden = false;
    var m = slot('main'), pv = slot('preview');
    var fm = 0, fmT = 0, fmStep = 0, fmDone = null, fp = 0, fpT = 0, fpStep = 0, fpDone = null, dk = 1, mv = 0, tick = 0, previewing = '', pvT = 0, pvSeq = 0;
    var panelBody = null;

    function L() { return TXT[api.lang() === 'en' ? 'en' : 'vi']; }
    var LOW = 3;   // the starting music volume (%), until a player changes it
    function slot(n) { return { n: n, el: null, gain: null }; }

    /* ---------- settings: the account copy (farm.music) wins, localStorage is the backup ---------- */
    function clean(o) {
      o = o || {};
      var v = parseInt(o.vol, 10), vs = !!o.vs && !isNaN(v);   // vs: the player moved the slider themself; until then the music stays low
      return { track: typeof o.track === 'string' ? o.track : '', vol: vs ? Math.max(0, Math.min(100, v)) : LOW, vs: vs, mute: !!o.mute, mode: o.mode === 'shuffle' || o.mode === 'auto' ? o.mode : 'one', owned: Array.isArray(o.owned) ? o.owned.filter(function (f) { return typeof f === 'string'; }) : [] };
    }
    function localCfg() { try { return JSON.parse(localStorage.getItem('pollan-farm-music')); } catch (e) { return null; } }
    function myFarm() { try { return api.mode() === 'play' && api.farm() || null; } catch (e) { return null; } }
    function farmCfg() { var f = myFarm(); return f && f.music && typeof f.music === 'object' ? f.music : null; }
    function getCfg() {
      var fc = farmCfg(), mf = myFarm();
      if (!cfg || (fc && (cfgFrom !== 'farm' || cfgFarm !== mf)) || (mf && cfgFarm && cfgFarm !== mf)) {   // a different account on this page: read its own settings
        var raw = fc, from = 'farm';
        if (!raw) { raw = localCfg(); from = 'local'; }
        if (!raw) {   // first time: keep the old volume and the old on/off switch if they exist
          var ov = LOW, ovs = false; try { var s = parseInt(localStorage.getItem('pollan-farm-bgmvol'), 10); if (!isNaN(s)) { ov = s; ovs = true; } } catch (e) {}
          raw = { vol: ov, vs: ovs, mute: !api.pref('bgm', true) }; from = 'none';
        }
        cfg = clean(raw); cfgFrom = from; cfgFarm = mf;
        if (from !== 'farm') cfg.owned = [];   // bought songs come only from the account, never from this device's backup (a shared phone must not share them)
      }
      return cfg;
    }
    function save() {
      var c = getCfg(), o = { track: c.track, vol: c.vol, vs: c.vs, mute: c.mute, mode: c.mode, owned: c.owned };
      try { localStorage.setItem('pollan-farm-music', JSON.stringify(o)); } catch (e) {}
      try { var f = api.mode() === 'play' && api.farm(); if (f) { f.music = o; cfgFrom = 'farm'; cfgFarm = f; api.queueFarm(); } } catch (e) {}
    }

    /* ---------- the track list ---------- */
    function loadTracks() {
      if (tracks) return Promise.resolve(tracks);
      if (tracksP) return tracksP;
      tracksP = fetch(DIR + 'tracks.json?v=' + Date.now()).then(function (r) { if (!r.ok) throw new Error('tracks ' + r.status); return r.json(); }).then(function (a) {
        tracks = (Array.isArray(a) ? a : []).filter(function (x) { return x && typeof x.file === 'string' && x.file; }).map(function (x) { return { name: String(x.name || x.file), file: x.file, mood: MOODS[x.mood] ? x.mood : 'calm', price: typeof x.price === 'number' && isFinite(x.price) && x.price >= 0 ? Math.floor(x.price) : 100 }; });
        return tracks;
      }).catch(function () { tracks = []; return tracks; });
      return tracksP;
    }
    function url(f) { return DIR + encodeURIComponent(f); }
    function exists(f) {   // a quick check, so a missing song never interrupts the one that is playing
      if (missing[f]) return Promise.resolve(false);
      if (probed[f]) return probed[f];
      return (probed[f] = fetch(url(f), { method: 'HEAD' }).then(function (r) { if (!r.ok) missing[f] = true; return r.ok; }, function () { return true; }));
    }
    function find(f) { var r = null; (tracks || []).forEach(function (x) { if (x.file === f) r = x; }); return r; }
    function owned(x) { return !!x && (x.price === 0 || getCfg().owned.indexOf(x.file) >= 0); }
    function okList() { return (tracks || []).filter(function (x) { return !missing[x.file] && owned(x); }); }   // only songs the player may play
    function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
    function shufflePick() { var a = okList(), b = a.filter(function (x) { return x.file !== curFile; }); return rnd(b.length ? b : a); }
    function autoPick() {
      var night = false; try { night = !!api.isNight(); } catch (e) {}
      var order = night ? ['night', 'calm'] : ['calm', 'happy'], a = okList();
      for (var i = 0; i < order.length; i++) {
        var g = a.filter(function (x) { return x.mood === order[i]; });
        if (g.length) { var cur = g.filter(function (x) { return x.file === curFile; }); return cur.length ? cur[0] : rnd(g); }
      }
      return a[0] || null;
    }
    function savedPick() {
      var c = getCfg(), a = okList();
      if (c.mode === 'shuffle') return rnd(a) || null;
      if (c.mode === 'auto') return autoPick();
      var t = find(c.track);
      return t && !missing[t.file] && owned(t) ? t : a[0] || null;   // not owned: the default (first owned) song
    }

    /* ---------- audio elements, gains and the fade ticker ---------- */
    function ensure(s) {
      if (s.el) return s.el;
      var el = new Audio(); el.preload = 'auto'; s.el = el;
      if (s === m) el.addEventListener('ended', onEnded);
      try { var c = api.audioCtx(); if (c) { var src = c.createMediaElementSource(el); s.gain = c.createGain(); s.gain.gain.value = 0; src.connect(s.gain); s.gain.connect(c.destination); } } catch (e) { s.gain = null; }
      return el;
    }
    function out(s, v) { v = Math.max(0, Math.min(1, v)); if (s.gain) { try { s.gain.gain.value = v; } catch (e) {} } else if (s.el) s.el.volume = v; }
    function levels() {   // returns true when the volume has settled
      var c = getCfg(), mT = c.mute ? 0 : c.vol / 100, dT = (ducked ? .25 : 1) * (previewing ? .15 : 1);
      mv += (mT - mv) * .35; dk += (dT - dk) * .25;
      if (Math.abs(mT - mv) < .002) mv = mT;
      if (Math.abs(dT - dk) < .002) dk = dT;
      out(m, fm * dk * mv);
      out(pv, fp * (ducked ? .25 : 1) * Math.max(c.vol, LOW) / 100);
      return mv === mT && dk === dT;
    }
    function run() { if (!tick) tick = setInterval(step, 40); }
    function step() {
      var moving = false, cb;
      if (fm !== fmT) { fm += fmStep; if ((fmStep > 0 && fm >= fmT) || (fmStep < 0 && fm <= fmT)) { fm = fmT; cb = fmDone; fmDone = null; if (cb) cb(); } else moving = true; }
      if (fp !== fpT) { fp += fpStep; if ((fpStep > 0 && fp >= fpT) || (fpStep < 0 && fp <= fpT)) { fp = fpT; cb = fpDone; fpDone = null; if (cb) cb(); } else moving = true; }
      var settled = levels();
      if (!moving && settled && fm === fmT && fp === fpT) { clearInterval(tick); tick = 0; }
    }
    function fadeMain(to, ms, done) { fmT = to; fmStep = (to - fm) / Math.max(1, ms / 40); fmDone = done || null; if (fm === to) { var c = fmDone; fmDone = null; if (c) c(); } run(); }
    function fadePv(to, ms, done) { fpT = to; fpStep = (to - fp) / Math.max(1, ms / 40); fpDone = done || null; if (fp === to) { var c = fpDone; fpDone = null; if (c) c(); } run(); }

    /* ---------- the main song ---------- */
    function loopOn() { return getCfg().mode !== 'shuffle'; }
    function playFile(file, o) {   // o.user: a player pressed Chọn (a missing file shows a toast and the old song stays)
      o = o || {};
      var my = ++seq, prev = curFile, swapped = false;
      exists(file).then(function (ok) {
        if (my !== seq) return;
        if (!ok) return failed(file, o, prev, swapped);
        var go = function () {
          if (my !== seq) return;
          var el = ensure(m); swapped = true;
          var cleanup = function () { el.removeEventListener('error', onErr); el.removeEventListener('playing', onPlay); };
          var onErr = function () { cleanup(); if (my !== seq) return; missing[file] = true; failed(file, o, prev, swapped); };
          var onPlay = function () { cleanup(); if (my !== seq) return; curFile = file; started = true; starting = false; fadeMain(1, 500); if (o.user) { var c = getCfg(); c.track = file; c.mode = 'one'; c.mute = false; save(); setAuto(); } refreshPanel(); };
          el.addEventListener('error', onErr); el.addEventListener('playing', onPlay);
          el.loop = loopOn(); el.src = url(file); fm = fmT = 0; out(m, 0);
          var p = el.play();
          if (p && p.catch) p.catch(function (e) { cleanup(); if (my !== seq) return; if (e && e.name === 'NotAllowedError') starting = false; else { missing[file] = true; failed(file, o, prev, swapped); } });
        };
        if (curFile && m.el && !m.el.paused && fm > 0) fadeMain(0, 500, go); else go();
      });
    }
    function failed(file, o, prev, swapped) {
      starting = false; refreshPanel();
      if (o.user) {
        api.toast(L().miss);
        if (swapped && prev && !missing[prev]) { curFile = ''; playFile(prev, {}); }
        return;
      }
      if (!swapped && curFile) return;   // the song that was playing was never touched
      var next = savedPick(); if (next && next.file !== file) { curFile = ''; playFile(next.file, {}); }
    }
    function startSaved() {
      if (starting || (started && curFile)) return;
      starting = true;
      loadTracks().then(function () {
        var t = savedPick(); if (!t) { starting = false; return; }
        playFile(t.file, {});
      });
    }
    function onEnded() {   // shuffle: when a song ends, fade into another one
      if (getCfg().mode !== 'shuffle') return;
      var t = shufflePick(); if (t) playFile(t.file, {});
    }
    function setAuto() {
      clearInterval(autoT); autoT = 0;
      if (getCfg().mode === 'auto') autoT = setInterval(function () {
        if (hidden || getCfg().mute || !started) return;
        var t = autoPick(); if (t && t.file !== curFile) playFile(t.file, {});
      }, 30000);
      if (m.el) m.el.loop = loopOn();
    }

    /* ---------- the 10-second preview ---------- */
    function stopPreview() {
      pvSeq++; clearTimeout(pvT);
      var was = previewing; previewing = '';
      if (pv.el && !pv.el.paused) fadePv(0, 300, function () { if (!previewing && pv.el) pv.el.pause(); }); else { fp = fpT = 0; }
      if (was) refreshPanel();
      run();
    }
    function preview(file) {
      if (previewing === file) return stopPreview();
      stopPreview();
      var my = ++pvSeq, el = ensure(pv);
      var cleanup = function () { el.removeEventListener('error', onErr); el.removeEventListener('playing', onPlay); };
      var onErr = function () { cleanup(); if (my !== pvSeq) return; missing[file] = true; previewing = ''; api.toast(L().miss); refreshPanel(); };
      var onPlay = function () {
        cleanup(); if (my !== pvSeq) return;
        previewing = file; fadePv(1, 400); refreshPanel();
        pvT = setTimeout(function () { if (my === pvSeq) stopPreview(); }, 10000);
      };
      el.addEventListener('error', onErr); el.addEventListener('playing', onPlay);
      el.loop = false; el.src = url(file); fp = fpT = 0; out(pv, 0);
      var p = el.play(); if (p && p.catch) p.catch(function () { cleanup(); });
      run();
    }

    /* ---------- the panel ---------- */
    function css() {
      if (document.getElementById('mu-css')) return;
      var s = document.createElement('style'); s.id = 'mu-css';
      s.textContent = '.mu-ctl{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:0 0 .7rem}.mu-vol{flex:1 1 100%;display:flex;gap:.5rem;align-items:center;font-weight:800;color:#5B432C}.mu-vol input{flex:1;min-width:90px}.mu-vol b{min-width:2.8rem;text-align:right}' +
        '.mu-ctl .gbuy[aria-pressed="true"]{background:#B8651F;box-shadow:0 3px 0 #7E440F}.mu-list{display:flex;flex-direction:column;gap:.5rem}' +
        '.mu-row{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;padding:.5rem .6rem;border:2px solid #E4D6BC;border-radius:10px;background:#FFF9EC}.mu-row.on{border-color:#3FA34D;background:#EEF8E8}.mu-row.off{opacity:.5;filter:grayscale(1)}' +
        '.mu-row.lock{background:#EEEAE3;border-style:dashed;border-color:#C9BFAE}.mu-row.lock .mu-name{color:#8C8172}.mu-row.lock .mu-btns .gbuy.blue{opacity:.85}.mu-buy{background:#E0A526;box-shadow:0 3px 0 #9C6F12}' +
        '.mu-name{flex:1 1 150px;min-width:0;font-weight:800;color:#3B2A1A;overflow-wrap:anywhere}.mu-btns{display:flex;gap:.4rem;flex:none}.mu-btns .gbuy{min-width:0}';
      document.head.appendChild(s);
    }
    function open() {
      css();
      loadTracks().then(function () {
        api.openPanel(L().title, null, function (body) { panelBody = body; draw(); });
        (tracks || []).forEach(function (x) { exists(x.file).then(function (ok) { if (!ok) refreshPanel(); }); });
      });
    }
    function refreshPanel() { if (panelBody && panelBody.isConnected) draw(); else panelBody = null; }
    function draw() {
      var b = panelBody, c = getCfg(), T = L(), keepY = b.scrollTop;
      b.textContent = '';
      var vNum = h('b', { text: c.vol + '%' });
      var vIn = h('input', { type: 'range', min: '0', max: '100', step: '1', value: String(c.vol), 'aria-label': T.vol });
      vIn.addEventListener('input', function () { var q = getCfg(); q.vol = parseInt(vIn.value, 10) || 0; q.vs = true; vNum.textContent = q.vol + '%'; try { localStorage.setItem('pollan-farm-bgmvol', String(q.vol)); } catch (e) {} run(); });
      vIn.addEventListener('change', save);
      b.appendChild(h('div', { 'class': 'mu-ctl' }, [
        h('label', { 'class': 'mu-vol' }, [h('span', { 'aria-hidden': 'true', text: '{@music}' }), vIn, vNum]),
        h('button', { type: 'button', 'class': 'gbuy blue', 'aria-pressed': String(c.mute), text: c.mute ? T.unmute : T.mute, onclick: function () { setMute(!getCfg().mute); } }),
        h('button', { type: 'button', 'class': 'gbuy', 'aria-pressed': String(c.mode === 'shuffle'), text: T.shuffle, onclick: function () { setMode(getCfg().mode === 'shuffle' ? 'one' : 'shuffle'); } }),
        h('button', { type: 'button', 'class': 'gbuy', 'aria-pressed': String(c.mode === 'auto'), text: T.auto, onclick: function () { setMode(getCfg().mode === 'auto' ? 'one' : 'auto'); } })
      ]));
      if (!tracks || !tracks.length) { b.appendChild(h('p', { 'class': 'pn-note', text: T.none })); return; }
      b.appendChild(h('div', { 'class': 'mu-list' }, tracks.map(function (x) {
        var gone = !!missing[x.file], now = curFile === x.file && !gone && started, chosen = c.mode === 'one' && c.track === x.file;
        var mine = owned(x);   // not bought yet: a grey row with a lock, and a gold buy button
        return h('div', { 'class': 'mu-row' + (gone ? ' off' : '') + (now ? ' on' : '') + (mine ? '' : ' lock') }, [
          h('span', { 'class': 'mu-ic', 'aria-hidden': 'true', text: mine ? '{@' + MOODS[x.mood] + '}' : '{@lock}' }),
          h('span', { 'class': 'mu-name', text: x.name }),
          h('span', { 'class': 'mu-btns' }, [
            h('button', { type: 'button', 'class': 'gbuy blue', disabled: gone, text: previewing === x.file ? T.stopP : T.prev, onclick: function () { preview(x.file); } }),
            mine ? h('button', { type: 'button', 'class': 'gbuy', disabled: gone || (chosen && now), text: now ? T.playing : T.use, onclick: function () { choose(x.file); } })
              : h('button', { type: 'button', 'class': 'gbuy mu-buy', disabled: gone, text: '{@coin} ' + T.buy + ' ' + x.price, onclick: function () { buy(x); } })
          ])
        ]);
      })));
      b.scrollTop = keepY;
    }
    function buy(x) {
      if (owned(x) || missing[x.file]) return;   // already bought: a second fast tap never charges twice
      if (api.mode() !== 'play') return api.toast(L().visit);
      if (api.coins() < x.price) { api.sfx('wrong'); return api.toast(api.t('noCoins')); }
      var c = getCfg(); c.owned.push(x.file); api.addCoins(-x.price); api.sfx('buy'); save();
      choose(x.file);
    }
    function choose(file) {
      if (!owned(find(file))) return;
      stopPreview();
      playFile(file, { user: true });
      refreshPanel();
    }
    function setMute(v) {
      var c = getCfg(); c.mute = !!v; save(); run();
      if (c.mute) { if (m.el) m.el.pause(); } else { resume(); startSaved(); }
      refreshPanel();
    }
    function setMode(md) {
      var c = getCfg(); c.mode = md; if (md === 'one' && curFile) c.track = curFile; save(); setAuto(); refreshPanel();
      if (c.mute || !started) return;
      if (md === 'shuffle') { var t = shufflePick(); if (t) playFile(t.file, {}); }
      else if (md === 'auto') { var a = autoPick(); if (a && a.file !== curFile) playFile(a.file, {}); }
    }

    /* ---------- what garden.js calls ---------- */
    function unlock() {   // called on every tap: starts the saved song after the first one (phones allow no sound before that)
      if (hidden || getCfg().mute) return;
      var f = null; try { f = api.farm(); } catch (e) {}
      if (!f) return;
      if (!started) { startSaved(); return; }
      if (m.el && m.el.paused && m.el.src && curFile) { var p = m.el.play(); if (p && p.catch) p.catch(function () {}); }
    }
    function duck(ms) {
      ducked = true; run(); clearTimeout(duckT);
      duckT = setTimeout(function () { ducked = false; run(); }, ms + 350);
    }
    function pause() { hidden = true; stopPreview(); if (m.el && !m.el.paused) m.el.pause(); }
    function resume() {
      hidden = false;
      if (getCfg().mute) return;
      if (m.el && m.el.src && curFile) { var p = m.el.play(); if (p && p.catch) p.catch(function () {}); }
      run();
    }
    mv = getCfg().mute ? 0 : getCfg().vol / 100;
    setAuto();

    // read the list and check the files now, so the first tap (iPhone) can start a song without waiting on the network
    loadTracks().then(function (a) { a.forEach(function (x) { exists(x.file); }); });
    return { open: open, unlock: unlock, duck: duck, pause: pause, resume: resume };
  };
})();

/* music.js - Pollan Academy farm background music.
   Original procedural chiptune, synthesised live with the Web Audio API (no audio files).
   API: PollanMusic.start() / stop() / setMood('day'|'night'|'christmas'|'tet') /
        setVolume(0..1) / isPlaying().   Plain ES5, no dependencies, never auto-starts. */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  var AC = window.AudioContext || window.webkitAudioContext;

  /* ------------------------------------------------------------------ tunes
     All melodies below are original. Melody strings: one token per step
     (an eighth note), "-" = hold previous note, "." = rest, bars split by "|".
     chords: one entry per bar; "Dm G" splits the bar into two halves.
     bass/arp patterns: [step, degree(0 root,1 third,2 fifth,3 octave), len].
     perc: [step, 'tick'|'wood', velocity]. */
  var TUNES = {
    // Cheerful, relaxed farm tune. C major, 4/4, 100 BPM, form A A2 B A = 32 bars.
    day: {
      bpm: 100, steps: 8, stepBeat: 0.5, gate: 0.88,
      lead: { wave: 'square', cutoff: 2200, peak: 0.075, a: 0.012, d: 0.18, s: 0.6, r: 0.12 },
      bass: { wave: 'triangle', cutoff: 900, peak: 0.2, a: 0.01, d: 0.2, s: 0.7, r: 0.1,
              pattern: [[0, 0, 3], [3, 2, 1], [4, 3, 2], [6, 2, 2]] },
      perc: [[2, 'tick', 1], [5, 'tick', 0.45], [6, 'tick', 1]],
      sections: {
        A: { chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm G', 'C'],
             mel: 'E5 - G5 - A5 G5 E5 - | C5 - D5 E5 - - . . | F5 - A5 - G5 F5 E5 - | D5 - - - . . G4 . |' +
                  'E5 - G5 - C6 - B5 A5 | G5 - E5 - C5 D5 E5 - | F5 - E5 - D5 - B4 - | C5 - - - . . . .' },
        A2: { chords: ['C', 'Am', 'F', 'G', 'Em', 'Am', 'Dm G', 'C'],
              mel: 'E5 - G5 - A5 G5 E5 - | C5 - D5 E5 - - G5 - | A5 - C6 - B5 A5 G5 - | D5 - E5 F5 G5 - . . |' +
                   'B4 - E5 - G5 - E5 - | A5 - G5 E5 D5 - C5 - | D5 - E5 - F5 - D5 - | C5 - G4 - C5 - - .' },
        B: { chords: ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'G'],
             mel: 'A5 - - G5 F5 - C5 - | B4 - D5 - G5 - - . | G5 - - F5 E5 - B4 - | C5 - E5 - A5 - - . |' +
                  'F5 - E5 F5 A5 - F5 - | G5 - F5 E5 D5 - B4 - | C5 - E5 G5 C6 - - . | B5 - A5 - G5 - D5 -' }
      },
      form: ['A', 'A2', 'B', 'A']
    },

    // Calm lullaby. F major, 3/4, 72 BPM, form A B A2 = 24 bars. Few notes, warm triangle + soft pad.
    night: {
      bpm: 72, steps: 6, stepBeat: 0.5, gate: 0.97,
      lead: { wave: 'triangle', cutoff: 1300, peak: 0.15, a: 0.06, d: 0.5, s: 0.65, r: 0.6 },
      bass: { wave: 'triangle', cutoff: 600, peak: 0.1, a: 0.04, d: 0.4, s: 0.6, r: 0.4,
              pattern: [[0, 0, 2], [2, 2, 2], [4, 3, 2]] },
      pad: { wave: 'sine', peak: 0.03, a: 0.6, d: 1, s: 0.8, r: 1.2 },
      sections: {
        A: { chords: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb C', 'F'],
             mel: 'A4 - - - C5 - | D5 - - - A4 - | Bb4 - - - D5 - | C5 - - - - - |' +
                  'A4 - - - F4 - | E4 - - - A4 - | D5 - - C5 - - | A4 - - - - -' },
        B: { chords: ['Bb', 'C', 'Am', 'Dm', 'Gm', 'C', 'F', 'C'],
             mel: 'F5 - - - D5 - | E5 - - - C5 - | C5 - - - A4 - | D5 - - - - - |' +
                  'Bb4 - - - D5 - | C5 - - - G4 - | A4 - - - C5 - | G4 - - - - -' },
        A2: { chords: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Gm C', 'F'],
              mel: 'A4 - - - C5 - | D5 - - - A4 - | Bb4 - - - D5 - | C5 - - - - - |' +
                   'A4 - - - F4 - | E4 - - - A4 - | Bb4 - A4 - G4 - | F4 - - - - -' }
      },
      form: ['A', 'B', 'A2']
    },

    // Sparkly bells. G major, 4/4, 88 BPM, form A B A = 24 bars. Glockenspiel-like sine bells.
    christmas: {
      bpm: 88, steps: 8, stepBeat: 0.5, gate: 0.9,
      lead: { bell: true, cutoff: 6000, peak: 0.16, decay: 0.3 },
      bass: { wave: 'triangle', cutoff: 700, peak: 0.16, a: 0.02, d: 0.3, s: 0.6, r: 0.3,
              pattern: [[0, 0, 4], [4, 2, 4]] },
      pad: { wave: 'sine', peak: 0.018, a: 0.5, d: 1, s: 0.8, r: 0.8 },
      arp: { peak: 0.045, pattern: [[3, 2], [7, 1]] },
      perc: [[0, 'tick', 0.35], [2, 'tick', 0.6], [4, 'tick', 0.35], [6, 'tick', 0.6]],
      sections: {
        A: { chords: ['G', 'Em', 'C', 'D', 'G', 'Bm', 'C D', 'G'],
             mel: 'B5 - D6 - B5 - G5 - | E5 - G5 - B5 - - . | C6 - B5 A5 G5 - E5 - | F#5 - A5 - D5 - - . |' +
                  'G5 - B5 - D6 - C6 B5 | F#5 - D5 - B4 - D5 - | E5 - G5 - F#5 - A5 - | G5 - - - . . D5 .' },
        B: { chords: ['C', 'D', 'Bm', 'Em', 'Am', 'D', 'G', 'D'],
             mel: 'E6 - D6 C6 G5 - E5 - | F#5 - A5 - D6 - - . | D6 - B5 - F#5 - B5 - | G5 - - - E5 - . . |' +
                  'C6 - B5 A5 E5 - A5 - | F#5 - G5 A5 D6 - - . | B5 - A5 G5 D5 - G5 - | A5 - - - F#5 - - .' }
      },
      form: ['A', 'B', 'A']
    },

    // Bright and gentle, C major pentatonic (C D E G A) for a light Vietnamese flavour.
    // 4/4, 100 BPM, form A B A = 24 bars. Plucked lead with small slides into long notes, wood blocks.
    tet: {
      bpm: 100, steps: 8, stepBeat: 0.5, gate: 0.9,
      lead: { wave: 'triangle', cutoff: 3200, peak: 0.24, a: 0.006, d: 0.25, s: 0.35, r: 0.2, glide: 0.08 },
      bass: { wave: 'triangle', cutoff: 800, peak: 0.17, a: 0.01, d: 0.2, s: 0.6, r: 0.12,
              pattern: [[0, 0, 3], [3, 2, 3], [6, 3, 2]] },
      perc: [[0, 'wood', 0.8], [3, 'wood', 0.5], [6, 'wood', 0.6]],
      sections: {
        A: { chords: ['C', 'C', 'Am', 'G', 'Am', 'G', 'Dm G', 'C'],
             mel: 'G5 - A5 G5 E5 - D5 - | C5 - D5 E5 G5 - - . | A5 - G5 - E5 G5 A5 - | G5 - - - D5 - . . |' +
                  'E5 - G5 - A5 - C6 - | D6 - C6 A5 G5 - E5 - | D5 - E5 - G5 - D5 - | C5 - - - . . . .' },
        B: { chords: ['Am', 'G', 'C', 'Am', 'Dm', 'Am', 'G', 'C'],
             mel: 'C6 - - A5 G5 - A5 - | D6 - C6 A5 G5 - - . | E5 - G5 - A5 - G5 E5 | D5 - E5 - C5 - - . |' +
                  'D5 - - E5 G5 - A5 - | C6 - A5 - G5 E5 D5 - | E5 - - D5 G4 - A4 - | C5 - - - . . . .' }
      },
      form: ['A', 'B', 'A']
    }
  };

  /* --------------------------------------------------------------- compile */
  var PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function noteMidi(tok) {
    var m = /^([A-G])(#|b)?(\d)$/.exec(tok);
    if (!m) return null;
    return (+m[3] + 1) * 12 + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }
  function parseChord(s) {
    var m = /^([A-G])(#|b)?(m?)$/.exec(s);
    if (!m) return { pc: 0, iv: [0, 4, 7] };
    var pc = (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
    return { pc: pc, iv: m[3] ? [0, 3, 7] : [0, 4, 7] };
  }
  function tone(ch, deg, base) { return base + (deg === 3 ? 12 : ch.iv[deg]); }

  // Turn a tune into a flat list of events per step (done once, lazily).
  function compile(tune) {
    if (tune.ev) return tune;
    var S = tune.steps, toks = [], starts = {}, errors = [], bars = 0, i, j, b;
    for (i = 0; i < tune.form.length; i++) {
      var sec = tune.sections[tune.form[i]], bs = sec.mel.split('|');
      if (bs.length !== sec.chords.length) errors.push(tune.form[i] + ': bar/chord count mismatch');
      for (b = 0; b < bs.length; b++) {
        var bt = bs[b].replace(/^\s+|\s+$/g, '').split(/\s+/);
        if (bt.length !== S) errors.push(tune.form[i] + ' bar ' + (b + 1) + ' has ' + bt.length + ' steps');
        while (bt.length < S) bt.push('.');
        toks = toks.concat(bt.slice(0, S));
        var parts = (sec.chords[b] || 'C').split(' ');
        for (j = 0; j < parts.length; j++) starts[bars * S + Math.floor(j * S / parts.length)] = parseChord(parts[j]);
        bars++;
      }
    }
    var total = bars * S, ev = [], chordAt = [], cur = starts[0];
    for (i = 0; i < total; i++) { ev.push([]); if (starts[i]) cur = starts[i]; chordAt.push(cur); }

    // lead
    for (i = 0; i < total; i++) {
      var m = noteMidi(toks[i]);
      if (m === null) { if (toks[i] !== '-' && toks[i] !== '.') errors.push('bad token ' + toks[i]); continue; }
      var len = 1;
      while (i + len < total && toks[i + len] === '-') len++;
      ev[i].push({ k: 'lead', m: m, len: len, v: i % S === 0 ? 1 : 0.85 });
    }
    for (b = 0; b < bars; b++) {
      var p, pos, ch, base;
      // bass (root on a mid-bar chord change)
      for (j = 0; j < tune.bass.pattern.length; j++) {
        p = tune.bass.pattern[j]; pos = b * S + p[0]; ch = chordAt[pos];
        base = 36 + ch.pc; if (base > 45) base -= 12;
        ev[pos].push({ k: 'bass', m: tone(ch, (starts[pos] && p[0]) ? 0 : p[1], base), len: p[2], v: p[0] ? 0.8 : 1 });
      }
      // bell sparkles on chord tones
      if (tune.arp) for (j = 0; j < tune.arp.pattern.length; j++) {
        p = tune.arp.pattern[j]; pos = b * S + p[0]; ch = chordAt[pos];
        base = 72 + ch.pc; if (base > 79) base -= 12;
        ev[pos].push({ k: 'arp', m: tone(ch, p[1], base), len: 1, v: 1 });
      }
      if (tune.perc) for (j = 0; j < tune.perc.length; j++) {
        p = tune.perc[j]; ev[b * S + p[0]].push({ k: p[1], v: p[2] });
      }
    }
    // soft sustained pad, one chord at a time
    if (tune.pad) for (i = 0; i < total; i++) if (starts[i]) {
      var n = 1; while (i + n < total && !starts[i + n]) n++;
      base = 48 + starts[i].pc; if (base < 53) base += 12;
      for (j = 0; j < 3; j++) ev[i].push({ k: 'pad', m: base + starts[i].iv[j], len: n, v: 1 });
    }
    tune.ev = ev; tune.total = total; tune.bars = bars; tune.errors = errors;
    tune.stepDur = 60 / tune.bpm * tune.stepBeat;
    return tune;
  }

  /* ----------------------------------------------------------------- state */
  var ctx = null, mix, comp, master, noiseBuf;
  var volume = 0.35, mood = 'day', wantMood = 'day', playing = false;
  var players = [], cur = null, timer = null, stopTimer = null, hiddenPause = false;
  var stats = { notes: 0, skips: 0, handoffs: 0 };
  var LOOKAHEAD = 0.2, TICK_MS = 25;

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function quiet(pr) { if (pr && pr.then) pr.then(null, function () {}); }

  function setupGraph() {
    ctx = new AC();
    mix = ctx.createGain(); mix.gain.value = 1;
    comp = ctx.createDynamicsCompressor();          // gentle limiter so nothing ever spikes
    comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4;
    comp.attack.value = 0.01; comp.release.value = 0.25;
    master = ctx.createGain(); master.gain.value = 0;
    mix.connect(comp); comp.connect(master); master.connect(ctx.destination);
    var len = Math.floor(ctx.sampleRate * 0.25), d;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate); d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  /* ------------------------------------------------------------- synthesis */
  // One oscillator through an ADSR gain. env.s undefined => percussive decay (time const env.d).
  function voice(dest, wave, freq, t, dur, peak, env, glide) {
    var o = ctx.createOscillator(), g = ctx.createGain(), end;
    o.type = wave;
    if (glide) {
      o.frequency.setValueAtTime(freq * 0.89, t);              // slide up a whole tone
      o.frequency.exponentialRampToValueAtTime(freq, t + glide);
    } else o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + env.a);
    if (env.s === undefined) {
      g.gain.setTargetAtTime(0, t + env.a, env.d);
      end = t + env.a + env.d * 7;
    } else {
      g.gain.setTargetAtTime(peak * env.s, t + env.a, env.d / 3);
      var rel = Math.max(t + env.a, t + dur);
      g.gain.setTargetAtTime(0, rel, env.r / 5);
      end = rel + env.r + 0.05;
    }
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(end);
    o.onended = function () { o.disconnect(); g.disconnect(); };
  }

  // Glockenspiel-like bell: fundamental + a quiet, quickly fading inharmonic partial.
  function bell(dest, freq, t, peak, decay) {
    voice(dest, 'sine', freq, t, 0, peak, { a: 0.004, d: decay });
    voice(dest, 'sine', freq * 2.76, t, 0, peak * 0.2, { a: 0.002, d: decay * 0.3 });
  }

  function tick(dest, t, v) {                       // very soft hi-hat-ish click
    var s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = noiseBuf;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05 * v, t + 0.002);
    g.gain.setTargetAtTime(0, t + 0.002, 0.012);
    s.connect(g); g.connect(dest);
    s.start(t, Math.random() * 0.15); s.stop(t + 0.09);
    s.onended = function () { s.disconnect(); g.disconnect(); };
  }

  function wood(dest, t, v) {                       // small wood-block knock
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1050, t);
    o.frequency.exponentialRampToValueAtTime(760, t + 0.03);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.07 * v, t + 0.002);
    g.gain.setTargetAtTime(0, t + 0.002, 0.018);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + 0.15);
    o.onended = function () { o.disconnect(); g.disconnect(); };
  }

  function playEvent(p, e, t) {
    var tune = p.tune, dur = e.len * tune.stepDur * tune.gate, L = tune.lead;
    switch (e.k) {
      case 'lead':
        if (L.bell) bell(p.lf, mtof(e.m), t, L.peak * e.v, L.decay);
        else voice(p.lf, L.wave, mtof(e.m), t, dur, L.peak * e.v, L, (L.glide && e.len >= 3) ? L.glide : 0);
        break;
      case 'bass': voice(p.bf, tune.bass.wave, mtof(e.m), t, dur, tune.bass.peak * e.v, tune.bass); break;
      case 'pad': voice(p.lf, tune.pad.wave, mtof(e.m), t, dur, tune.pad.peak, tune.pad); break;
      case 'arp': bell(p.lf, mtof(e.m), t, tune.arp.peak, 0.18); break;
      case 'tick': tick(p.hp, t, e.v); break;
      case 'wood': wood(p.bf, t, e.v); break;
    }
    stats.notes++;
  }

  /* ------------------------------------------------------------- scheduler */
  // A player = one tune on its own bus (so moods can crossfade).
  function makePlayer(name, t) {
    var tune = compile(TUNES[name]);
    var bus = ctx.createGain();
    bus.gain.setValueAtTime(0, t);
    bus.gain.linearRampToValueAtTime(1, t + 0.6);
    bus.connect(mix);
    function filt(type, f) {
      var n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = 0.6;
      n.connect(bus); return n;
    }
    return { mood: name, tune: tune, bus: bus, t: t, pos: 0, stopAt: Infinity,
             lf: filt('lowpass', tune.lead.cutoff), bf: filt('lowpass', tune.bass.cutoff),
             hp: filt('highpass', 6500) };
  }

  function killPlayer(p) { try { p.bus.disconnect(); } catch (e) {} }

  function schedulePlayer(p, now, horizon) {
    var tune = p.tune, sd = tune.stepDur;
    if (p.t < now - 0.05) {                          // clock jumped (tab throttled): skip ahead, don't burst
      var miss = Math.ceil((now + 0.02 - p.t) / sd);
      p.pos = (p.pos + miss) % tune.total; p.t += miss * sd; stats.skips++;
    }
    while (p.t < horizon && p.t < p.stopAt) {
      if (p === cur && p.pos % tune.steps === 0 && wantMood !== p.mood) {
        // Bar boundary: hand over to the new mood. Old bus fades while its tails ring out.
        p.stopAt = p.t;
        p.bus.gain.cancelScheduledValues(p.t);
        p.bus.gain.setTargetAtTime(0, p.t, 0.3);
        cur = makePlayer(wantMood, p.t); mood = wantMood;
        players.push(cur); stats.handoffs++;
        schedulePlayer(cur, now, horizon);
        return;
      }
      var list = tune.ev[p.pos];
      for (var i = 0; i < list.length; i++) playEvent(p, list[i], p.t);
      p.pos = (p.pos + 1) % tune.total;
      p.t += sd;
    }
  }

  function onTick() {
    if (!ctx || ctx.state !== 'running') return;
    var now = ctx.currentTime, horizon = now + LOOKAHEAD, keep = [], i;
    for (i = 0; i < players.length; i++) if (players[i].stopAt === Infinity) schedulePlayer(players[i], now, horizon);
    for (i = 0; i < players.length; i++) {           // drop finished players after their tails
      if (players[i].stopAt < now - 3) killPlayer(players[i]); else keep.push(players[i]);
    }
    players = keep;
  }

  /* ------------------------------------------------------------ public API */
  function start() {
    if (!AC || playing) return;
    try { if (!ctx) setupGraph(); } catch (e) { ctx = null; return; }
    try {
      quiet(ctx.resume && ctx.resume());             // must happen inside the user's tap (iOS)
      var b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource();   // iOS unlock blip
      s.buffer = b; s.connect(ctx.destination); s.start(0);
    } catch (e) {}
    if (stopTimer) { clearTimeout(stopTimer); stopTimer = null; }
    var now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(volume, now + 0.15);
    for (var i = 0; i < players.length; i++) players[i].stopAt = Math.min(players[i].stopAt, now);
    playing = true; hiddenPause = false; mood = wantMood;
    cur = makePlayer(mood, now + 0.1);
    players.push(cur);
    if (!timer) timer = setInterval(onTick, TICK_MS);
    onTick();
  }

  function stop() {
    if (!ctx || !playing) return;
    playing = false;
    var now = ctx.currentTime, i;
    for (i = 0; i < players.length; i++) players[i].stopAt = Math.min(players[i].stopAt, now);
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 1);
    stopTimer = setTimeout(function () {
      stopTimer = null;
      if (playing) return;
      if (timer) { clearInterval(timer); timer = null; }
      for (var k = 0; k < players.length; k++) killPlayer(players[k]);
      players = []; cur = null;
      try { quiet(ctx.suspend && ctx.suspend()); } catch (e) {}   // save battery while silent
    }, 1100);
  }

  function setMood(m) {
    if (!TUNES[m]) return;
    wantMood = m;
    if (!playing) mood = m;                          // otherwise switch at the next bar
  }

  function setVolume(v) {
    v = +v; if (v !== v) return;
    volume = Math.max(0, Math.min(1, v));
    if (ctx && playing) {
      var now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.setTargetAtTime(volume, now, 0.05);
    }
  }

  // Pause while the page is hidden; resume when visible again.
  if (AC && typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', function () {
      if (!ctx) return;
      if (document.hidden) {
        if (playing && ctx.state === 'running') { hiddenPause = true; quiet(ctx.suspend()); }
      } else if (playing && (hiddenPause || ctx.state !== 'running')) {
        hiddenPause = false;
        try { quiet(ctx.resume()); } catch (e) {}
      }
    });
  }

  var api = {
    start: start, stop: stop, setMood: setMood, setVolume: setVolume,
    isPlaying: function () { return playing; },
    // debug helpers
    _stats: stats,
    _debug: function () {
      return { state: ctx ? ctx.state : 'none', time: ctx ? ctx.currentTime : 0, mood: mood, wantMood: wantMood,
               playing: playing, players: players.length, scheduling: !!timer, notes: stats.notes,
               volume: volume, masterGain: master ? master.gain.value : 0 };
    },
    _info: function () {
      var out = {};
      for (var k in TUNES) if (TUNES.hasOwnProperty(k)) {
        var t = compile(TUNES[k]);
        out[k] = { bpm: t.bpm, beatsPerBar: t.steps * t.stepBeat, bars: t.bars,
                   loopSeconds: Math.round(t.total * t.stepDur * 10) / 10, errors: t.errors };
      }
      return out;
    }
  };
  if (Object.defineProperty) Object.defineProperty(api, '_notes', { get: function () { return stats.notes; } });
  window.PollanMusic = api;
})();

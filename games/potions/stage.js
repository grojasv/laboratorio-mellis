// The stage where a potion does its work. plays.js says who moves where and when, on a square of 100 × 100; this file turns that into
// animations, noises and one moment that waits for her finger. A story has two acts: in the first the customer drinks and the magic goes
// a bit too far; then the stage waits (she taps, or it goes on by itself after a while) and the second act brings the happy ending.
// Only transforms and opacity move. The square always fits the phone, and the painted place goes on beyond it on every side.
(function () {
  'use strict';
  const M = window.Mellis, C = window.PotionCast, S = window.PotionSets, { flask } = window.PotionArt;
  const BIG = 1.16, TEMPO = 1.18;   // everybody is a bit bigger than written, and a bit quicker
  const range = n => Array.from({ length: n }, (_, i) => i);

  // ---------- noises ----------
  function tone(from, to, secs, type = 'sine', vol = .15, delay = 0) {
    const ac = M.isMuted() ? null : M.audio();
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), now = ac.currentTime + delay;
    o.type = type;
    o.frequency.setValueAtTime(from, now);
    o.frequency.exponentialRampToValueAtTime(to, now + secs);
    g.gain.setValueAtTime(.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + Math.min(.02, secs / 4));
    g.gain.exponentialRampToValueAtTime(.0001, now + secs);
    o.connect(g).connect(ac.destination);
    o.start(now); o.stop(now + secs + .02);
  }
  let grain;
  function hiss(secs, freq, vol = .15, delay = 0) {   // a breath of noise: wind, splashes, sneezes, clapping
    const ac = M.isMuted() ? null : M.audio();
    if (!ac) return;
    if (!grain) {
      grain = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const data = grain.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), now = ac.currentTime + delay;
    n.buffer = grain; n.loop = true;
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8;
    g.gain.setValueAtTime(.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + secs * .2);
    g.gain.exponentialRampToValueAtTime(.0001, now + secs);
    n.connect(f).connect(g).connect(ac.destination);
    n.start(now); n.stop(now + secs + .02);
  }
  // The six voices a potion can have. Every tune of a story is played with the voice of its bottle.
  const VOICES = [
    f => { tone(f * 2, f * 2, .6, 'sine', .12); tone(f * 5.4, f * 5.4, .2, 'sine', .04); },                // bells
    f => range(3).forEach(i => tone(f * .5, f * .36, .06, 'square', .07, i * .06)),                          // frog
    f => { tone(f, f, .4, 'triangle', .17); tone(f * 2, f * 2, .2, 'sine', .05); },                          // piano
    f => { tone(f * 2.6, f * 3.6, .09, 'sine', .12); tone(f * 3.4, f * 2.7, .1, 'sine', .1, .09); },         // bird
    f => { tone(f * .5, f * .22, .16, 'sine', .32); hiss(.07, 1700, .12); },                                 // drum
    f => tone(f * .9, f * .5, .15, 'sawtooth', .08),                                                         // duck
  ];
  const NOISE = {
    pop: () => tone(420, 940, .08, 'sine', .2), boing: () => { tone(170, 560, .2, 'sine', .22); tone(560, 260, .18, 'sine', .12, .18); }, gulp: () => tone(340, 150, .11, 'sine', .22),
    magic: () => [660, 880, 1109, 1319, 1760].forEach((f, i) => tone(f, f * 1.01, .3, 'sine', .09, i * .06)), up: () => tone(210, 920, .7, 'sine', .15), down: () => tone(820, 180, .7, 'sine', .15),
    whoosh: () => hiss(.4, 1100, .24), wind: () => hiss(1.1, 480, .16), thud: () => tone(125, 55, .16, 'sine', .36), boom: () => { tone(130, 42, .5, 'sine', .4); hiss(.35, 300, .3); }, splash: () => { hiss(.45, 900, .3); tone(300, 90, .2, 'sine', .15); },
    sneeze: () => { tone(420, 720, .28, 'sine', .12); hiss(.32, 2600, .34, .3); }, howl: () => { tone(280, 560, .45, 'triangle', .18); tone(560, 250, .7, 'triangle', .18, .42); }, squeak: () => { tone(1300, 1900, .08, 'sine', .1); tone(1900, 1500, .08, 'sine', .09, .09); },
    ouch: () => { tone(700, 320, .2, 'triangle', .18); }, bubble: () => tone(300 + Math.random() * 400, 1150, .1, 'sine', .12), crunch: () => { hiss(.07, 1500, .28); hiss(.07, 1200, .24, .1); }, glass: () => [2100, 2700, 3400, 2400].forEach((f, i) => tone(f, f * .97, .25, 'sine', .07, i * .04)),
    rattle: () => range(5).forEach(i => hiss(.05, 2200, .16, i * .07)), deflate: () => range(9).forEach(i => tone(520 - i * 36, 440 - i * 36, .09, 'sawtooth', .06, i * .085)), brr: () => range(7).forEach(i => tone(210, 180, .04, 'square', .05, i * .06)), ding: () => { tone(1568, 1560, .7, 'sine', .15); },
    engine: () => range(10).forEach(i => tone(90 + i * 9, 80 + i * 9, .07, 'sawtooth', .08, i * .07)), laugh: () => [880, 1047, 880, 1175].forEach((f, i) => tone(f, f, .07, 'sine', .11, i * .08)), clap: () => range(24).forEach(i => hiss(.05, 1500 + Math.random() * 900, .12, i * .05 + Math.random() * .03)),
    fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, i === 3 ? .55 : .14, 'triangle', .18, i * .13)), gold: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => { tone(f, f, .5, 'triangle', .11, i * .09); tone(f * 2, f * 2, .3, 'sine', .04, i * .09); }), firework: () => { tone(300, 1300, .35, 'sine', .08); hiss(.6, 1500, .25, .35); },
  };

  // ---------- the second spell of an invention: it stays on the customer all through the story of the first one ----------
  const TWISTS = {
    dash: (t, k) => { for (const flip of [0, 1]) k(t.wear('wing', { x: flip ? 96 : 4, y: 64, w: 52, back: true, flip: !!flip }).art, { rotate: ['-24deg', '22deg', '-24deg'] }, 260); },
    light: (t, k) => { k(t.wear(S.glow, { x: 50, y: 150, w: 210, back: true, html: true }).el, { scale: [.8, 1.1, .8], opacity: [.6, 1, .6] }, 900); },
    sing: (t, k) => range(4).forEach(i => k(t.wear('note', { x: 88, y: 40, w: 24 }).el, { translate: ['0 0', `${i % 2 ? 40 : -90}% -260%`], opacity: [0, 1, 1, 0], scale: [.4, 1] }, 1500, i * 370)),
    grow: (t, k) => k(t.twist, { scale: [1.2, 1.62, 1.2] }, 1700),
    float: (t, k) => { t.wear('balloons', { x: 50, y: t.head[1] + 8, w: 74, back: true }); k(t.twist, { translate: ['0 -6%', '0 -26%', '0 -6%'], rotate: ['-6deg', '6deg', '-6deg'] }, 1900); },
    rainbow: (t, k) => k(t.art, { filter: range(7).map(i => `hue-rotate(${i * 60}deg) saturate(1.5)`) }, 2100),
    bubbles: (t, k) => range(6).forEach(i => k(t.wear('bubble', { x: 20 + i * 13, y: 60, w: 16 + i % 3 * 8 }).el, { translate: ['0 0', `${i % 2 ? 30 : -30}% -320%`], opacity: [0, 1, 1, 0] }, 1700, i * 280)),
    tiny: (t, k) => k(t.twist, { scale: [.62, .5, .62] }, 1500),
    bloom: (t, k) => range(5).forEach(i => k(t.wear('flower', { x: 14 + i * 18, y: t.head[1] + 16 - (i % 4 ? 8 : 0), w: 27 }).art, { rotate: ['0deg', '360deg'] }, 2600 + i * 300)),
    twins: (t, k) => { const two = t.art.cloneNode(true); two.classList.add('second'); t.art.after(two); t.twist.classList.add('double'); k(two, { translate: ['0 0', '0 -12%', '0 0'] }, 620); k(t.art, { translate: ['0 0', '0 -12%', '0 0'] }, 620, 310); },
    bounce: (t, k) => { t.wear('spring', { x: 50, y: 128, w: 46, back: true }); k(t.twist, { translate: ['0 -20%', '0 -62%', '0 -20%'], scale: ['1.12 .86', '.94 1.1', '1.12 .86'] }, 620); },
    snow: (t, k) => { t.wear('cloud', { x: 50, y: t.head[1] - 4, w: 86 }); range(6).forEach(i => k(t.wear('flake', { x: 16 + i * 14, y: t.head[1] + 4, w: 14 }).el, { translate: ['0 0', '0 620%'], opacity: [1, 1, 0], rotate: ['0deg', '160deg'] }, 1500, i * 260)); },
    spin: (t, k) => k(t.twist, { scale: ['1 1', '-1 1', '1 1'] }, 620),
    moon: (t, k) => range(5).forEach(i => k(t.wear('star', { x: 50, y: 60, w: 20 }).el, { translate: range(13).map(j => { const a = (j / 12 + i / 5) * Math.PI * 2; return `${Math.cos(a) * 310}% ${Math.sin(a) * 110}%`; }) }, 2600)),
    hide: (t, k) => { t.twist.classList.add('unseen'); k(t.twist, { opacity: [1, .75, 1] }, 1300); },
    rain: (t, k) => range(8).forEach(i => k(t.wear('drop', { x: 6 + i * 12.6, y: 104, w: 11 }).el, { translate: ['0 0', '0 -900%'], opacity: [0, 1, 1, 0] }, 1200, i * 170)),
  };

  // ---------- one act being played ----------
  function build(stage, cast) {
    const cam = stage.querySelector('.cam'), sets = stage.querySelector('.places'), world = stage.querySelector('.world');
    let anims = [], cues = [], loops = [], end = 0;
    const always = [];
    const u = v => `calc(${v} * var(--u))`, at_ = (x, y) => `${u(x)} ${u(y)}`;
    const run = (el, frames, at, ms, more = {}) => {
      const a = el.animate(frames, { delay: at, duration: Math.max(1, ms), easing: 'ease-in-out', fill: 'forwards', ...more });
      anims.push(a);
      end = Math.max(end, at + ms * (more.iterations || 1));
      return at + ms * (more.iterations || 1);
    };
    const loop = (el, frames, ms, late = 0) => { const a = el.animate(frames, { duration: ms, iterations: Infinity, delay: -late, easing: 'ease-in-out' }); loops.push(a); return a; };
    const drawn = (shape, o = {}) => (o.html || shape.startsWith('<div') ? shape : S.props[shape] ? S.draw(shape) : C.frame(shape));

    // Everything on the stage stands on its feet at x, y and is w wide. More z is nearer.
    // Whoever waits outside waits far enough to be out of sight on a sideways phone and on a long one too.
    function prop(shape, o = {}) {
      const half = (o.w || 20) / 2;
      if (!o.here) o = { ...o, x: o.x < -8 ? Math.min(o.x, -60 - half) : o.x > 108 ? Math.max(o.x, 160 + half) : o.x ?? 50, y: o.y > 124 ? Math.max(o.y, 158 + half * 2) : o.y < -10 ? Math.min(o.y, -52) : o.y ?? 90 };
      const el = document.createElement('div');
      el.className = 'thing';
      el.innerHTML = '<div class="hop"><div class="turn"><div class="twist"><div class="art"></div></div></div></div>';
      const t = { el, hop: el.firstChild, turn: el.querySelector('.turn'), twist: el.querySelector('.twist'), art: el.querySelector('.art'), x: 50, y: 90, w: 20, s: 1, r: 0, o: 1, ...o };
      t.art.innerHTML = drawn(shape, o);
      if (t.flip) t.art.style.scale = '-1 1';
      el.style.width = u(t.w);
      Object.assign(el.style, { translate: at_(t.x, t.y), scale: t.s, rotate: t.r + 'deg', opacity: t.o, zIndex: t.z ?? Math.round(t.y) });
      if (o.mid) el.classList.add('mid');        // turns and grows around its middle, not its feet
      // something worn: x, y and w are measured on the wearer's own square
      t.wear = (what, p = {}) => {
        const w = document.createElement('div');
        w.className = 'worn';
        w.innerHTML = '<div class="art"></div>';
        const item = { el: w, art: w.firstChild, s: 1, r: 0, o: 1, ...p };
        item.art.innerHTML = drawn(what, p);
        if (p.flip) w.classList.add('flip');
        if (p.mid) w.classList.add('mid');
        Object.assign(w.style, { left: p.x - p.w / 2 + '%', bottom: 100 - p.y + '%', width: p.w + '%', scale: item.s, rotate: item.r + 'deg', opacity: item.o });
        if (p.back) t.art.before(w); else t.twist.append(w);
        return item;
      };
      world.append(el);
      return t;
    }
    const move = (t, o, at, ms, easing = 'ease-in-out') => {
      if (o.x != null || o.y != null) { const from = at_(t.x, t.y); t.x = o.x ?? t.x; t.y = o.y ?? t.y; run(t.el, { translate: [from, at_(t.x, t.y)] }, at, ms, { easing }); }
      for (const [k, css, unit] of [['s', 'scale', ''], ['r', 'rotate', 'deg'], ['o', 'opacity', '']]) if (o[k] != null) { run(t.el, { [css]: [t[k] + unit, o[k] + unit] }, at, ms, { easing }); t[k] = o[k]; }
      return at + ms;
    };
    const s = {
      ...cast, prop, run, loop,
      sound: (at, name) => cues.push([at, NOISE[name]]),
      // a tune played with the voice of this bottle
      tune: (at, notes, gap = 150) => notes.forEach((f, i) => cues.push([at + i * gap, () => VOICES[cast.sound](f)])),
      actor(who, o = {}) {
        const t = prop(C.model(who), { ...o, w: (o.w || 40) * BIG });
        const [mx, my, hx, hy] = C.spot(who);
        t.who = who; t.mouth = [mx, my]; t.head = [hx, hy];
        // where the top of the head and the mouth are on the stage
        t.top = (k = t.s) => ({ x: t.x + (hx - 50) * t.w / 100 * k, y: t.y - (100 - hy) * t.w / 100 * k });
        t.lips = (k = t.s) => ({ x: t.x + (mx - 50) * t.w / 100 * k, y: t.y - (100 - my) * t.w / 100 * k });
        t.el.classList.add('actor');
        t.art.firstChild.classList.add('looks', 'is-peep');
        t.looks = ['peep', 'gasp', 'grin'].map(k => [k, t.art.querySelector('.' + k)]);
        return t;
      },
      // a friend of the story: never the customer herself, whoever drank the potion
      pal: (who, o = {}) => s.actor(who === cast.who ? 'bunny' === who ? 'duck' : 'bunny' : who, { w: 22, ...o }),
      hat(t, what, w = 40, o = {}) {          // whatever it is, its lowest line sits on the head
        const item = t.wear(what, { x: t.head[0], y: t.head[1] + 7, w, ...o }), box = item.art.firstChild.getBBox?.();
        if (box?.height && !o.mid) item.el.style.bottom = 93 - t.head[1] - Math.max(0, 100 - box.y - box.height) * w / 100 + '%';
        return item;
      },
      mood(t, name, at) { (t.looks || []).forEach(([k, el]) => el && run(el, { opacity: [+(k === name), +(k === name)] }, at, 1)); return at; },
      look: (el, name, at) => { el.querySelectorAll('.cosy, .cold').forEach(g => run(g, { opacity: [+g.classList.contains(name), +g.classList.contains(name)] }, at, 1)); },
      to: move,
      show: (t, at, ms = 1) => move(t, { o: 1 }, at, ms), hide: (t, at, ms = 1) => move(t, { o: 0 }, at, ms),
      pop(t, at, size = t.s || 1, quiet) { run(t.el, { scale: [0, size * 1.3, size], opacity: [1, 1, 1] }, at, 360, { easing: 'ease-out' }); t.s = size; t.o = 1; if (!quiet) s.sound(at, 'pop'); return at + 360; },
      arc(t, o, at, ms, h = 24, turn = 0) {
        const [x, y] = [t.x, t.y];
        t.x = o.x ?? x; t.y = o.y ?? y;
        run(t.el, { translate: range(13).map(i => { const k = i / 12; return at_(x + (t.x - x) * k, y + (t.y - y) * k - h * 4 * k * (1 - k)); }) }, at, ms, { easing: 'linear' });
        if (turn) { run(t.el, { rotate: [t.r + 'deg', t.r + turn + 'deg'] }, at, ms, { easing: 'linear' }); t.r += turn; }
        return at + ms;
      },
      // through several points in one go
      path(t, points, at, ms, easing = 'ease-in-out') { const from = at_(t.x, t.y); [t.x, t.y] = points.at(-1); run(t.el, { translate: [from, ...points.map(q => at_(...q))] }, at, ms, { easing }); return at + ms; },
      hop(t, at, h = 8, n = 1, ms = 340) { run(t.hop, { translate: ['0 0', `0 ${u(-h)}`, '0 0'], scale: ['1.1 .88', '.94 1.08', '1.1 .88'] }, at, ms, { iterations: n, fill: 'none', easing: 'cubic-bezier(.3, 0, .7, 1)' }); return at + ms * n; },
      shake(t, at, n = 3, deg = 5, ms = 160) { run(t.hop, { rotate: ['0deg', deg + 'deg', '0deg', -deg + 'deg', '0deg'] }, at, ms * 2, { iterations: n, fill: 'none' }); return at + ms * 2 * n; },
      squash(t, at, x = 1.3, y = .7, ms = 420) { run(t.hop, { scale: ['1 1', `${x} ${y}`, `${2 - x} ${2 - y}`, '1 1'] }, at, ms, { fill: 'none' }); return at + ms; },
      swell(t, at, k = 1.2, ms = 700, n = 1) { run(t.hop, { scale: [1, k, 1] }, at, ms, { iterations: n, fill: 'none' }); return at + ms * n; },
      float(t, at, ms, h = 3, one = 1100) { run(t.hop, { translate: ['0 0', `0 ${u(-h)}`, '0 0'] }, at, one, { iterations: Math.ceil(ms / one), fill: 'none' }); return at + ms; },
      spin(t, at, ms, turns = 1, easing = 'ease-in-out') { run(t.turn, { rotate: ['0deg', turns * 360 + 'deg'] }, at, ms, { fill: 'none', easing }); return at + ms; },
      whirl(t, at, ms, turns = 6) { run(t.turn, { scale: range(turns * 2 + 1).map(i => (i % 2 ? '-1 1' : '1 1')) }, at, ms, { fill: 'none', easing: 'linear' }); return at + ms; },   // round and round on the spot
      walk(t, x, at, ms, h = 2) { const n = Math.max(2, Math.round(ms / 260)); run(t.hop, { translate: ['0 0', `0 ${u(-h)}`, '0 0'], rotate: ['-3deg', '3deg', '-3deg'] }, at, ms / n, { iterations: n, fill: 'none' }); return move(t, { x }, at, ms, 'linear'); },
      cheer(t, at, n = 3) { s.mood(t, 'grin', at); return s.hop(t, at, 8, n); },
      // the stage itself: closer, further, along, or with a jolt
      camera(o, at, ms) { const c = stage.cam_; Object.assign(c, o); run(cam, { transform: [c.now, c.now = `scale(${c.s}) translate(${u(-c.x)}, ${u(-c.y)})`] }, at, ms); return at + ms; },
      pan(x, at, ms, easing = 'ease-in-out') { run(sets, { translate: [u(sets.x || 0) + ' 0', u(x) + ' 0'] }, at, ms, { easing }); sets.x = x; return at + ms; },
      quake(at, n = 3) { run(world, { translate: ['0 0', at_(0, 1.6), at_(0, -1), '0 0'] }, at, 130, { iterations: n, fill: 'none' }); },
      place(name, at, ms = 500, until) { const el = document.createElement('div'); el.className = 'place'; el.innerHTML = S.place(name); el.style.opacity = 0; sets.append(el); const there = run(el, { opacity: [0, 1] }, at, ms); if (until) run(el, { opacity: [1, 0] }, until, ms); return there; },
      dim(level, at, ms = 500) { const d = stage.querySelector('.dim'); run(d, { opacity: [d.level || 0, level] }, at, ms); d.level = level; return at + ms; },
      burst(shape, x, y, at, n = 8, o = {}) {
        for (let i = 0; i < n; i++) {
          const a = o.up ? -Math.PI * (.15 + .7 * i / Math.max(1, n - 1)) : Math.PI * 2 * i / n, far = (o.far || 24) * (.7 + .5 * ((i * 7) % 5) / 5), w = o.w || 7, ms = o.ms || 850, t0 = at + (o.gap || 0) * i;
          const p = prop([].concat(shape)[i % [].concat(shape).length], { x, y: y + w / 2, w, z: o.z ?? 130, o: 0, mid: true });
          run(p.el, { opacity: [0, 1, 1, 0] }, t0, ms, { easing: 'linear', fill: 'none' });
          run(p.el, { translate: [at_(x, y), at_(x + Math.cos(a) * far, y + Math.sin(a) * far + (o.fall || 0))], rotate: ['0deg', (i % 2 ? 90 : -90) * (o.turn ?? 1) + 'deg'] }, t0, ms, { easing: 'ease-out', fill: 'none' });
        }
        return at + (o.ms || 850);
      },
      rain(shape, at, ms, n = 16, o = {}) {
        for (let i = 0; i < n; i++) {
          const x = -30 + (i * 53) % 160, w = (o.w || 7) * (.7 + (i % 4) * .2), one = o.one || 1300, up = o.up, p = prop([].concat(shape)[i % [].concat(shape).length], { x, y: 0, w, z: o.z ?? (i % 3 ? 130 : 20), o: 0, mid: true });
          run(p.el, { opacity: [0, 1, 1, 1, 0], translate: [at_(x, up ? 150 : -60), at_(x + (o.drift || 0), up ? -60 : 150)], rotate: ['0deg', (i % 2 ? 1 : -1) * (o.turn ?? 200) + 'deg'] }, at + (ms - one) * i / n, one, { easing: o.ease || 'linear', fill: 'none' });
        }
        return at + ms;
      },
      // the customer drinks: the flask comes, tips, three gulps, and the colour runs through the whole body
      sip(t, at) {
        const k = t.w / 100, x = t.x + (t.mouth[0] - 50) * k, y = t.y - (100 - t.mouth[1]) * k, w = Math.max(14, t.w * .36);
        const f = prop(flask(cast.color), { x: x + 46, y: y - 30, w, z: 140, o: 0, html: true, mid: true });
        s.show(f, at, 120);
        f.art.querySelectorAll('.cork').forEach(c => { c.style.opacity = 0; });
        s.arc(f, { x: x + w * .72, y: y + w * .32 }, at, 420, 6);
        move(f, { r: -112 }, at + 320, 260);
        run(f.art.querySelector('.juice'), { opacity: [1, 0] }, at + 620, 480);
        [600, 760, 920].forEach(d => s.sound(at + d, 'gulp'));
        s.swell(t, at + 600, 1.07, 160, 3);
        s.arc(f, { x: x + 80, y: y + 40 }, at + 1100, 420, 26, 400); s.hide(f, at + 1480);
        return s.spark(t, at + 1150);
      },
      spark(t, at) {
        const y = t.y - t.w * .5, ring = prop(S.glow, { x: t.x, y: y + t.w * .8, w: t.w * 1.6, z: Math.round(t.y) - 1, o: 0, mid: true });
        ring.art.style.setProperty('--glow', cast.color);
        run(ring.el, { opacity: [0, 1, 0], scale: [.4, 1.2, 1.5] }, at, 900, { fill: 'none' });
        s.mood(t, 'gasp', at); s.squash(t, at, 1.24, .76); s.sound(at, 'magic');
        s.burst('spark', t.x, y, at + 80, 9, { w: 8, far: t.w * .85 });
        if (cast.trick2) cues.push([at + 60, s.twist]);
        return at + 450;
      },
      twist() {
        if (!s.me || s.me.twisted || !TWISTS[cast.trick2]) return;
        s.me.twisted = true;
        TWISTS[cast.trick2](s.me, (el, frames, ms, late) => { always.push(loop(el, frames, ms, late)); loops.pop(); });
      },
      // the golden prize of a perfect potion: light from behind and a golden shower, whatever the story adds
      golden(at, y = 45) {
        const rays = prop(S.rays, { x: 50, y: y + 80, w: 160, z: 1, o: 0, mid: true });
        run(rays.el, { opacity: [0, 1] }, at, 500); loop(rays.art, { rotate: ['0deg', '360deg'] }, 24000).effect.updateTiming({ easing: 'linear' });
        s.sound(at, 'gold'); s.rain(['star', 'spark', 'star'], at + 100, 2600, 24, { w: 8 });
        return at + 1500;
      },
      get end() { return end; },
    };
    // A new act starts from where everything stands.
    s.act = fn => { anims = []; cues = []; end = 0; const long = fn(s); return { anims, cues, length: typeof long === 'number' ? long : end }; };
    s.still = () => { loops.forEach(a => a.cancel()); loops = []; };
    s.rest = () => [...loops, ...always].forEach(a => a.pause());
    return s;
  }

  // ---------- the show ----------
  // cast = { trick, who, color, sound, gold, trick2 } ; hooks = { end() when the story is over, close() }
  function show(stage, cast, { end }) {
    const play = window.PotionPlays[cast.trick];
    stage.hidden = false;
    stage.className = 'theatre' + (cast.gold ? ' gilt' : '');
    stage.innerHTML = `<div class="cam"><div class="places"><div class="place">${S.place(play.place)}</div></div><div class="world"></div><div class="dim"></div></div>
      <button class="touch" hidden><i>👆</i></button><button class="round-btn skip" aria-label="⏭️">⏭️</button>`;
    stage.cam_ = { s: 1, x: 0, y: 0, now: 'scale(1) translate(0px, 0px)' };
    const s = build(stage, cast), touch = stage.querySelector('.touch'), skip = stage.querySelector('.skip');
    let timers = [], act, phase = 'one', over = false;
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    const settle = () => act.anims.forEach(a => { try { a.finish(); } catch (e) { a.cancel(); } });
    function perform(fn, next) {
      act = s.act(fn);
      act.anims.forEach(a => { a.playbackRate = TEMPO; });
      act.cues.forEach(([at, noise]) => later(at / TEMPO, noise));
      later(act.length / TEMPO, next);
    }
    function wait() {            // the moment that is hers
      phase = 'wait';
      const { x, y, idle } = play.tap(s);
      idle?.();
      touch.hidden = false;
      touch.style.setProperty('--x', x); touch.style.setProperty('--y', y);
      later(7000, second);
    }
    function second() {
      if (phase !== 'wait') return;
      stop();
      phase = 'two';
      touch.hidden = true;
      s.still();
      s.twist();
      perform(play.two, done);
    }
    function done() {
      if (over) return;
      over = true; phase = 'over';
      stop();
      touch.hidden = skip.hidden = true;
      stage.classList.add('over');
      end();
    }
    function finish() {          // straight to the last picture
      stop();
      settle();
      if (phase === 'one' || phase === 'wait') { if (phase === 'one') play.tap(s); s.still(); s.twist(); phase = 'two'; act = s.act(play.two); settle(); }
      done();
    }
    touch.onclick = second;
    skip.onclick = finish;
    stage.onpointerdown = e => {   // every tap answers, whenever it comes
      if (M.calm || e.target.closest('.skip')) return;
      const r = stage.getBoundingClientRect(), dot = document.createElement('i');
      dot.className = 'tapped'; dot.style.left = e.clientX - r.left + 'px'; dot.style.top = e.clientY - r.top + 'px';
      dot.innerHTML = S.draw('spark');
      stage.append(dot); setTimeout(() => dot.remove(), 500);
      VOICES[cast.sound]([523, 587, 659, 784][Math.floor(Math.random() * 4)]);
    };
    if (M.calm) { act = s.act(play.one); settle(); phase = 'wait'; play.tap(s); s.still(); phase = 'two'; s.twist(); act = s.act(play.two); settle(); s.rest(); later(700, done); }
    else perform(play.one, wait);
    return {
      finish, get phase() { return phase; }, get length() { return act.length; },
      close() { stop(); act.anims.forEach(a => a.cancel()); s.still(); stage.hidden = true; stage.replaceChildren(); stage.onpointerdown = null; },
      // for the tests and the screenshots: stop the act at a moment, or jump to the second act
      seek(ms) { stop(); act.anims.forEach(a => { a.pause(); a.currentTime = ms; }); }, second() { settle(); phase = 'wait'; play.tap(s); second(); stop(); },
    };
  }
  window.PotionStage = { show, tone, hiss, NOISE, VOICES };
})();

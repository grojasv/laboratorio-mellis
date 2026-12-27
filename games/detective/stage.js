// La reconstrucció: when a case is solved the curtain opens and the animals act out what really happened. A scene (plays.js) only says
// who moves where and when; this file turns it into animations. Things stand on a square stage of 100 × 100, placed by their feet,
// and only transforms and opacity move, so an old phone keeps up. The square is a fifth wider than the phone, so everybody is big; `place`
// draws the scene together so that nobody is cut at an edge. It can be skipped and seen again; with reduced motion the last
// moment is a still picture.
(function () {
  'use strict';
  const M = window.Mellis, art = window.DArt, P = window.DProps;
  const range = n => Array.from({ length: n }, (_, i) => i);

  // ---------- noises ----------
  function tone(from, to, secs, type = 'sine', vol = .16, delay = 0) {
    const ac = M.isMuted() ? null : M.audio();
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), now = ac.currentTime + delay;
    o.type = type;
    o.frequency.setValueAtTime(from, now);
    o.frequency.exponentialRampToValueAtTime(to, now + secs);
    g.gain.setValueAtTime(.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + Math.min(.03, secs / 4));
    g.gain.exponentialRampToValueAtTime(.0001, now + secs);
    o.connect(g).connect(ac.destination);
    o.start(now); o.stop(now + secs + .02);
  }
  let grain;
  function hiss(secs, freq, vol = .16, delay = 0) {   // a breath of filtered noise: steps, wind, applause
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
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(.0001, now + secs);
    n.connect(f).connect(g).connect(ac.destination);
    n.start(now, Math.random() * .4); n.stop(now + secs + .02);
  }
  const NOISE = {
    step: () => hiss(.05, 700, .12), tap: () => { hiss(.04, 2600, .3); tone(900, 700, .05, 'square', .05); }, pop: () => tone(420, 900, .11, 'sine', .22), boing: () => tone(190, 520, .32, 'sine', .22),
    up: () => tone(300, 1100, .5, 'sine', .12), down: () => tone(900, 220, .5, 'sine', .12), ding: () => { tone(1320, 1310, .6, 'sine', .16); tone(2640, 2630, .4, 'sine', .07); }, twinkle: () => [1568, 2093, 2637].forEach((f, i) => tone(f, f, .28, 'sine', .08, i * .08)),
    boom: () => { tone(130, 45, .5, 'sine', .4); hiss(.35, 300, .4); }, thud: () => tone(120, 60, .14, 'sine', .35), soft: () => { tone(150, 90, .12, 'sine', .14); hiss(.12, 500, .1); }, wind: () => hiss(.9, 500, .14), whoosh: () => hiss(.4, 1200, .2),
    bell: () => [523, 1046, 1410].forEach((f, i) => tone(f, f * .995, 1.3 - i * .3, 'sine', .2 / (i + 1))), ring: () => range(5).forEach(i => tone(2000, 1950, .06, 'square', .06, i * .08)), tick: () => tone(1800, 1700, .03, 'square', .06), flash: () => { hiss(.18, 5000, .3); tone(2400, 2400, .2, 'sine', .05); },
    meow: () => { tone(520, 980, .3, 'triangle', .2); tone(980, 480, .5, 'triangle', .2, .28); }, quack: () => { tone(420, 260, .13, 'sawtooth', .1); }, croak: () => range(3).forEach(i => tone(180, 130, .06, 'square', .08, i * .07)), chomp: () => { hiss(.08, 1400, .3); hiss(.07, 1100, .25, .1); },
    sneeze: () => { tone(420, 700, .28, 'sine', .12); hiss(.3, 2600, .35, .3); }, roar: () => { tone(420, 800, .4, 'sine', .14); hiss(.5, 700, .45, .42); tone(180, 90, .4, 'sawtooth', .12, .42); }, snore: () => { tone(110, 90, .5, 'sawtooth', .05); }, whistle: () => { tone(740, 740, .5, 'triangle', .12); tone(930, 930, .5, 'triangle', .1); },
    bubble: () => tone(300 + Math.random() * 400, 1100, .1, 'sine', .12), sweep: () => hiss(.18, 1800, .14), snip: () => tone(2600, 3200, .04, 'square', .05), chug: () => hiss(.12, 420, .3), yawn: () => { tone(260, 420, .5, 'triangle', .1); tone(420, 170, .7, 'triangle', .1, .5); },
    fanfare: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, i === 3 ? .5 : .14, 'triangle', .18, i * .13)), disco: () => range(12).forEach(i => { tone([262, 330, 392, 523][i % 4], [262, 330, 392, 523][i % 4], .13, 'square', .06, i * .16); if (i % 2 === 0) tone(110, 70, .1, 'sine', .25, i * .16); }), tune: () => [523, 587, 659, 523, 659, 784].forEach((f, i) => tone(f, f, .16, 'triangle', .14, i * .15)),
    clap: () => range(26).forEach(i => hiss(.05, 1500 + Math.random() * 900, .13, i * .055 + Math.random() * .03)), laugh: () => [880, 1047, 880, 1175].forEach((f, i) => tone(f, f, .07, 'sine', .12, i * .08)), crowd: () => hiss(.7, 700, .09),
  };

  // ---------- one scene being played ----------
  function build(stage, cast) {
    const world = stage.querySelector('.world'), lamps = stage.querySelector('.lamps'), stalls = stage.querySelectorAll('.stalls i'), sets = stage.querySelector('.sets'), dim = stage.querySelector('.dim');
    const anims = [], cues = [], things = [];
    world.friends = [];
    let end = 0;
    const run = (el, frames, at, ms, more = {}) => {
      const a = el.animate(frames, { delay: at, duration: Math.max(1, ms), easing: 'ease-in-out', fill: 'forwards', ...more });
      a.pause();
      anims.push(a);
      end = Math.max(end, at + ms * (more.iterations || 1));
      return at + ms * (more.iterations || 1);
    };
    const sound = (at, name) => cues.push([at, () => NOISE[name]()]);
    // From the scene's own 0–100 to the part of the square that can be seen: the middle four fifths, where nothing narrower than that
    // touches an edge. What is `on` something else (a crown on a head, wheels on a car) keeps its place there; below 0 and over 100 is off stage.
    const EDGE = 11, BIG = 1.12;
    function place(o) {
      if (o.on) { const [x, y] = place(o.on), k = o.on.actor ? BIG * o.on.s : 1; return [x + (o.x - o.on.x) * k, y + (o.y - o.on.y) * k]; }
      if (o.raw) return [o.x, o.y];
      if (o.x < 0) return [10 + o.x * 1.7, o.y];
      if (o.x > 100) return [90 + (o.x - 100) * 1.7, o.y];
      const half = o.w * Math.min(1, o.s) / 2, x = 50 + (o.x - 50) * .8;
      return [half > 50 - EDGE ? x : Math.min(100 - EDGE - half, Math.max(EDGE + half, x)), o.y];
    }
    const at_ = ([x, y]) => `${x}cqw ${y}cqw`, where = o => at_(place(o));

    // a prop: { x, y, w, z, s, r, o, flip }
    function prop(shape, o = {}) {
      const el = document.createElement('div');
      el.className = 'prop';
      el.innerHTML = `<div class="hop"><div class="art">${shape}</div></div>`;
      const thing = { el, hop: el.firstChild, art: el.firstChild.firstChild, x: 50, y: 90, w: 20, s: 1, r: 0, o: 1, arm: { l: 0, r: 0 }, ...o };
      thing.art.style.width = thing.w + 'cqw';
      if (thing.flip) thing.art.style.scale = '-1 1';
      thing.now = place(thing);
      things.push(thing);
      Object.assign(el.style, { translate: at_(thing.now), scale: thing.s, rotate: thing.r + 'deg', opacity: thing.o, zIndex: thing.z ?? Math.round(thing.y) });
      if (thing.actor) world.friends.push(thing);
      (thing.lit ? lamps : world).append(el);   // what shines stays bright when the stage goes dark
      return thing;
    }
    // What comes up from under the floor waits well below the edge and out of sight, on the tallest phone too, until its first move.
    function rise(p, at) {
      if (p.last != null || p.y <= 110 || !p.o) return;
      const [, , vw, vh] = (p.art.innerHTML.match(/viewBox="([^"]+)"/)?.[1] || '0 0 1 1').split(' ').map(Number);
      p.now = [p.now[0], Math.max(p.now[1], 126 + p.w * vh / vw)];
      Object.assign(p.el.style, { translate: at_(p.now), opacity: 0 });
      run(p.el, { opacity: [0, p.o] }, at, 1);
    }
    const s = {
      cast, sound, prop, P,
      actor: (id, look, o = {}) => { return prop(art.actor(id, look, o), { y: 92, ...o, w: (o.w || 25) * BIG, actor: true }); },
      // small friends of the lead: any animal of the agency, without anything on
      friend: (id, o = {}) => s.actor(id, o.look ?? 16, { w: 14, ...o }),
      head: (id, look, o) => prop(art.headOnly(id, look), o),
      // move to where o says; only what is named changes
      to(p, o, at, ms, ease = 'ease-in-out') {
        const opt = { easing: ease };
        if (o.x != null || o.y != null) {
          rise(p, at);
          const from = p.now; Object.assign(p, { x: o.x ?? p.x, y: o.y ?? p.y }); p.now = place(p); run(p.el, { translate: [at_(from), at_(p.now)] }, at, ms, opt); p.last = Math.max(p.last || 0, at + ms);
        }
        for (const [k, css, unit] of [['s', 'scale', ''], ['r', 'rotate', 'deg'], ['o', 'opacity', '']]) if (o[k] != null) { run(p.el, { [css]: [p[k] + unit, o[k] + unit] }, at, ms, opt); p[k] = o[k]; }
        return at + ms;
      },
      show: (p, at, ms = 1) => s.to(p, { o: p.full || 1 }, at, ms), hide: (p, at, ms = 1) => s.to(p, { o: 0 }, at, ms),
      pop(p, at, size = 1) { run(p.el, { scale: ['0', size * 1.25 + '', size + ''], opacity: ['1', '1', '1'] }, at, 340, { easing: 'ease-out' }); p.s = size; p.o = 1; sound(at, 'pop'); return at + 340; },
      arc(p, o, at, ms, h = 24, turn = 0) {   // thrown through the air
        rise(p, at);
        const [x, y] = p.now;
        Object.assign(p, { x: o.x ?? p.x, y: o.y ?? p.y });
        const to = p.now = place(p);
        run(p.el, { translate: range(13).map(i => { const k = i / 12; return at_([x + (to[0] - x) * k, y + (to[1] - y) * k - h * 4 * k * (1 - k)]); }) }, at, ms, { easing: 'linear' });
        if (turn) { run(p.el, { rotate: [p.r + 'deg', p.r + turn + 'deg'] }, at, ms, { easing: 'linear' }); p.r += turn; }
        p.last = Math.max(p.last || 0, at + ms);
        return at + ms;
      },
      walk(p, x, at, ms) {
        const left = x < p.x, steps = Math.max(2, Math.round(ms / 230));
        s.turn(p, left, at);
        legs(p, at, ms / steps, steps);
        run(p.hop, { translate: ['0 0', '0 -1.4cqw', '0 0'] }, at, ms / steps, { iterations: steps, fill: 'none' });
        for (let i = 0; i < steps; i++) sound(at + i * ms / steps, 'step');
        return s.to(p, { x }, at, ms, 'linear');
      },
      turn(p, left, at) { if (!!p.left === !!left) return; p.left = left; run(p.art, { scale: [left ? '1 1' : '-1 1', left ? '-1 1' : '1 1'] }, at, 120); },
      hop(p, at, h = 8, n = 1, ms = 340) {
        things.forEach(q => { if (q.on === p) run(q.hop, { translate: ['0 0', `0 ${-h}cqw`, '0 0'] }, at, ms, { iterations: n, fill: 'none', easing: 'cubic-bezier(.3, 0, .7, 1)' }); });
         p.last = Math.max(p.last || 0, at + ms * n); run(p.hop, { translate: ['0 0', `0 ${-h}cqw`, '0 0'], scale: ['1.08 .9', '.95 1.07', '1.08 .9'] }, at, ms, { iterations: n, fill: 'none', easing: 'cubic-bezier(.3, 0, .7, 1)' }); return at + ms * n; },
      shake(p, at, n = 3, deg = 5, ms = 160) { run(p.hop, { rotate: ['0deg', deg + 'deg', '0deg', -deg + 'deg', '0deg'] }, at, ms * 2, { iterations: n, fill: 'none' }); return at + ms * 2 * n; },
      float(p, at, ms, h = 2, one = 900) { run(p.hop, { translate: ['0 0', `0 ${-h}cqw`, '0 0'] }, at, one, { iterations: Math.ceil(ms / one), fill: 'none' }); return at + ms; },
      // arms: 0 hangs, 60 points out, 130 is up in the air
      arm(p, side, deg, at, ms = 260) { const k = side === 'l' ? 1 : -1; part(p, '.arm.' + side, { rotate: [k * p.arm[side] + 'deg', k * deg + 'deg'] }, at, ms); p.arm[side] = deg; return at + ms; },
      wave(p, side, at, n = 3) { s.arm(p, side, 125, at); part(p, '.arm.' + side, { rotate: [125, 95, 125].map(d => (side === 'l' ? d : -d) + 'deg') }, at + 260, 300, { iterations: n }); return at + 260 + 300 * n; },
      cheer(p, at) { s.arm(p, 'l', 135, at); s.arm(p, 'r', 135, at); s.mood(p, 'joy', at); return s.hop(p, at, 7, 3); },
      mood(p, name, at) { for (const k of ['eyes', 'joy', 'shut']) p.art.querySelectorAll('.' + k).forEach(g => run(g, { opacity: [k === name ? 1 : 0, k === name ? 1 : 0] }, at, 1)); return at; },
      talk(p, at, ms) { part(p, '.open', { opacity: [1, 1, 0, 0] }, at, 220, { iterations: Math.ceil(ms / 220), fill: 'none', easing: 'linear' }); return at + ms; },
      open(p, at, ms) { part(p, '.open', { opacity: [1, 1] }, at, ms, { fill: 'none' }); return at + ms; },
      flap(p, at, ms, one = 180) { part(p, '.flap', { scale: ['1 1', '.35 1', '1 1'] }, at, one, { iterations: Math.ceil(ms / one), fill: 'none' }); return at + ms; },
      roll(p, at, ms, turns = 2) { part(p, '.wheel', { rotate: ['0deg', turns * 360 + 'deg'] }, at, ms, { easing: 'linear' }); return at + ms; },
      draw(p, at, ms, gap = 0) { p.art.querySelectorAll('.draw').forEach((d, i) => run(d, { strokeDashoffset: [1, 0] }, at + i * gap, ms)); return at + ms; },
      part, dim(level, at, ms = 500) { run(dim, { opacity: [dim.level || 0, level] }, at, ms); dim.level = level; return at + ms; },
      set(name, at, ms = 500) { const el = sets.querySelector('.' + name) || sets.appendChild(Object.assign(document.createElement('div'), { className: 'set ' + name })); el.style.opacity = 0; el.style.zIndex = ++sets.top || (sets.top = 1); return run(el, { opacity: [0, 1] }, at, ms); },
      flash(at) { const p = prop('<div class="flash"></div>', { x: 50, y: 100, w: 100, o: 0, z: 99, lit: true, raw: true }); run(p.el, { opacity: [0, 1, 1, 0] }, at, 520, { fill: 'none' }); sound(at, 'flash'); },
      // a handful of little things flying out from a point, or falling from above
      burst(shape, x, y, at, n = 8, o = {}) {
        for (let i = 0; i < n; i++) {
          const a = o.up ? -Math.PI * (.2 + .6 * i / Math.max(1, n - 1)) : Math.PI * 2 * i / n, far = (o.far || 20) * (.7 + .5 * ((i * 7) % 5) / 5);
          const p = prop(Array.isArray(shape) ? shape[i % shape.length] : shape, { x, y, w: o.w || 6, z: o.z || 95, o: 0, lit: dim.level > .2, on: o.on });
          run(p.el, { opacity: [0, 1, 1, 0] }, at + (o.gap || 0) * i, o.ms || 800, { easing: 'linear' });
          run(p.el, { translate: [at_(p.now), at_([p.now[0] + Math.cos(a) * far, p.now[1] + Math.sin(a) * far + (o.fall || 0)])] }, at + (o.gap || 0) * i, o.ms || 800, { easing: 'ease-out' });
        }
        return at + (o.ms || 800);
      },
      rain(shape, at, ms, n = 14, o = {}) {
        for (let i = 0; i < n; i++) {
          const x = 6 + (i * 37) % 88, one = o.one || 1100, p = prop(Array.isArray(shape) ? shape[i % shape.length] : shape, { x, y: -30, w: o.w || 6, z: o.z || 95, raw: true });
          run(p.el, { translate: [where(p), `${x + (o.drift || 0)}cqw ${o.to || 92}cqw`], rotate: ['0deg', (i % 2 ? 1 : -1) * (o.turn ?? 200) + 'deg'] }, at + (ms - one) * i / n, one, { easing: o.ease || 'ease-in' });
          run(p.el, { opacity: [1, 0] }, at + (ms - one) * i / n + one + 300, 300);
        }
        return at + ms;
      },
      // The last beat: whoever did it takes a bow (or adds a joke), the friends on stage answer and so does the public.
      finale(kind = 'bow') {
        const a = s.lead, still = Math.max(...world.friends.map(p => p.last || 0), 0), at = Math.min(end, Math.max(a.last || 0, still, end - 900) + 150);
        const beat = {
          bow() { s.arm(a, 'l', 70, at, 220); s.arm(a, 'r', 70, at, 220); run(a.hop, { scale: ['1 1', '1.1 .72', '1.1 .72', '1 1'], translate: ['0 0', '0 1cqw', '0 1cqw', '0 0'] }, at + 200, 800, { fill: 'none' }); s.arm(a, 'l', 135, at + 1050, 200); s.arm(a, 'r', 135, at + 1050, 200); sound(at + 1050, 'ding'); return s.hop(a, at + 1050, 8, 1, 400); },
          spin() { run(a.hop, { scale: ['1 1', '-1 1', '1 1', '-1 1', '1 1'], translate: ['0 0', '0 -6cqw', '0 -9cqw', '0 -6cqw', '0 0'] }, at, 900, { fill: 'none' }); sound(at, 'whoosh'); s.arm(a, 'l', 135, at + 850, 200); s.arm(a, 'r', 135, at + 850, 200); sound(at + 900, 'ding'); return s.hop(a, at + 950, 5, 1, 380); },
          giggle() { sound(at, 'laugh'); s.arm(a, 'l', 40, at, 200); s.arm(a, 'r', 40, at, 200); s.shake(a, at, 3, 5, 90); sound(at + 650, 'laugh'); return s.wave(a, a.left ? 'r' : 'l', at + 650, 2); },
          flip() { sound(at, 'boing'); const c = a.w * .8, k = range(13).map(i => i / 12); run(a.hop, { rotate: k.map(f => -360 * f + 'deg'), translate: k.map(f => { const t = f * 2 * Math.PI; return `${c * Math.sin(t)}cqw ${-c * (1 - Math.cos(t)) - 40 * f * (1 - f)}cqw`; }) }, at, 800, { fill: 'none', easing: 'linear' }); sound(at + 780, 'soft'); s.arm(a, 'l', 135, at + 800, 160); s.arm(a, 'r', 135, at + 800, 160); return s.hop(a, at + 820, 4, 1, 380); },
          kiss() { s.arm(a, 'l', 110, at, 220); s.arm(a, 'l', 60, at + 350, 220); sound(at + 300, 'pop'); s.burst(P.heart, a.x, a.y - 30, at + 300, 5, { w: 6, up: true, far: 34, ms: 1000, z: 99 }); return s.wave(a, 'l', at + 650, 2); },
        }[kind];
        a.el.classList.add('culprit');
        s.mood(a, 'joy', at);
        const done = beat();
        world.friends.forEach((f, i) => { if (f !== a && f.o) s.hop(f, at + 450 + i * 90, 6, 2, 360); });
        stalls.forEach((el, i) => run(el, { translate: ['0 0', '0 -4cqw', '0 0'] }, at + 500 + i * 60, 320, { iterations: 3, fill: 'none' }));
        return done;
      },
      get end() { return end; }, anims, cues,
    };
    function part(p, sel, frames, at, ms, more) { p.art.querySelectorAll(sel).forEach(g => run(g, frames, at, ms, more)); return at + ms * (more?.iterations || 1); }
    function legs(p, at, one, n) { ['l', 'r'].forEach((side, i) => part(p, '.leg.' + side, { rotate: ['0deg', (i ? -24 : 24) + 'deg', '0deg', (i ? 24 : -24) + 'deg', '0deg'] }, at, one * 2, { iterations: Math.ceil(n / 2), fill: 'none', easing: 'linear' })); }
    return s;
  }

  const boards = place => `<div class="sets"><div class="set backcloth" style="background-image:linear-gradient(#20103a4d, #20103a80), url(scenes/${place}.webp)"></div></div><div class="boards"></div><div class="play world"></div><div class="dim"></div><div class="play lamps"></div>`;
  // opts = { id, who, look, place, line, crowd: [ids], next: text of the last button, onNext }
  function show(opts) {
    const theatre = document.createElement('div');
    theatre.className = 'theatre';
    theatre.setAttribute('role', 'dialog');
    theatre.innerHTML = `<div class="house">
        <div class="stage">${boards(opts.place)}
          <div class="curtain left"></div><div class="curtain right"></div><div class="valance"></div>
          <div class="stalls">${opts.crowd.map((id, i) => `<i style="--i:${i}">${art.headOnly(id, 0)}</i>`).join('')}</div></div>
        <div class="under"><button class="line"><i>${opts.face || art.headOnly(opts.who, opts.look & 3)}</i><span>${opts.line()} 🔊</span></button>
        <div class="row"><button class="again" aria-label="${M.t(window.DLabels.again)}">🎬 ↻</button><button class="on"></button></div></div></div>`;
    document.body.append(theatre);
    const $ = q => theatre.querySelector(q), stage = $('.stage'), curtains = theatre.querySelectorAll('.curtain');
    let scene, timers = [], over = false, closed = false, started = 0;
    const speak = () => M.speak(M.spoken(opts.line()), M.lang);
    const label = () => { $('.on').textContent = over ? opts.next() + ' →' : '⏭️'; $('.on').setAttribute('aria-label', over ? opts.next() : M.t(window.DLabels.skip)); theatre.classList.toggle('over', over); };
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    function finish() {   // the last moment of the scene, whether it played or was skipped
      stop();
      scene.anims.forEach(a => { try { a.finish(); } catch (e) { a.cancel(); } });
      over = true;
      curtains.forEach(c => c.classList.add('open'));
      label();
    }
    function play() {
      stop();
      if (scene) scene.anims.forEach(a => a.cancel());
      $('.world').replaceChildren();
      $('.lamps').replaceChildren();
      theatre.querySelectorAll('.sets .set:not(.backcloth)').forEach(e => e.remove());
      delete $('.dim').level; delete $('.sets').top;
      over = false;
      label();
      scene = build(stage, { who: opts.who, look: opts.look, place: opts.place, friend: opts.friend });
      window.DPlays[opts.id](scene);
      if (scene.lead) scene.finale(window.DBeats[opts.id]);
      if (M.calm) { finish(); speak(); return; }
      curtains.forEach(c => c.classList.remove('open'));
      const open = 650;
      timers.push(setTimeout(() => { curtains.forEach(c => c.classList.add('open')); NOISE.whoosh(); }, open - 350));
      timers.push(setTimeout(() => {
        started = performance.now();
        scene.anims.forEach(a => a.play());
        scene.cues.filter(([at]) => at >= 0).forEach(([at, fn]) => timers.push(setTimeout(fn, at)));
        timers.push(setTimeout(speak, 700));
        timers.push(setTimeout(() => { theatre.classList.add('clap'); NOISE.clap(); }, scene.end - 500));
        timers.push(setTimeout(finish, scene.end + 700));
      }, open + 150));
    }
    const hidden = (e) => { if (document.hidden && !e.kitTurn && !over) finish(); };   // put away in the middle: the ending waits for her (a turned phone stops the scene where it is)
    document.addEventListener('visibilitychange', hidden);
    function close() {
      if (closed) return;
      closed = true;
      stop();
      scene.anims.forEach(a => a.cancel());
      M.hush();
      document.removeEventListener('visibilitychange', hidden);
      theatre.remove();
    }
    let ready = 0;
    $('.on').onclick = () => {
      if (!over) { finish(); ready = performance.now() + 400; return; }
      if (performance.now() < ready) return;   // a run of taps that skipped the scene does not also leave it
      close();
      opts.onNext();
    };
    $('.again').onclick = () => { theatre.classList.remove('clap'); M.hush(); play(); };
    $('.line').onclick = speak;
    play();
    return { close, finish, get length() { return scene.end; }, get over() { return over; }, relabel() { $('.line span').textContent = opts.line() + ' 🔊'; label(); }, seek(ms) { scene.anims.forEach(a => { a.pause(); a.currentTime = ms; }); stop(); curtains.forEach(c => c.classList.add('open')); } };
  }
  // the last moment of a scene as a small picture: the casebook and the end of a case
  function still(el, { id, who, look, place }) {
    el.innerHTML = `<div class="stage">${boards(place)}<div class="valance"></div></div>`;
    const scene = build(el.firstChild, { who, look, place });
    window.DPlays[id](scene);
    scene.finale(window.DBeats[id]);
    scene.anims.forEach(a => a.finish());
    el.querySelectorAll('.prop').forEach(p => { if (getComputedStyle(p).opacity === '0') p.remove(); });
  }
  window.DStage = { show, still, NOISE, build };
})();

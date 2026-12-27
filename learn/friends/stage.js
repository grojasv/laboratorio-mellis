// The stage of Bons amics. plays.js says who does what and when, on a square 100 wide and 84 tall (people stand at y 80); this file turns
// it into animations and noises. What is new here: time goes both ways. Everything that happened since she chose can be run backwards
// under her finger (scrub), and then it has not happened: she picks again, or looks at the other way.
// The scene fills the screen and is filmed: `fit` says which part of the screen is free of words and buttons, and a director (direct)
// keeps in it whoever is doing something, near enough to read a face. A play can hold the camera itself with s.cam.
// Only transforms and opacity move. With reduced motion a scene goes straight to its last moment.
(function () {
  'use strict';
  const M = window.Mellis, F = window.FriendsPeople, S = window.FriendsProps;
  const UNIT = 34 / 120;                 // a person is 34 wide on the stage, and every thing is drawn next to a person
  const range = (n) => Array.from({ length: n }, (_, i) => i);

  // ---------- noises ----------
  function tone(from, to, secs, type = 'sine', vol = .14, delay = 0) {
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
  function hiss(secs, freq, vol = .14, delay = 0, to = freq) {   // filtered noise: steps, water, wind, a breath
    const ac = M.isMuted() ? null : M.audio();
    if (!ac) return;
    if (!grain) {
      grain = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const data = grain.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), now = ac.currentTime + delay;
    n.buffer = grain; n.loop = true;
    f.type = 'bandpass'; f.Q.value = .8;
    f.frequency.setValueAtTime(freq, now); f.frequency.linearRampToValueAtTime(to, now + secs);
    g.gain.setValueAtTime(.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + secs * .35);
    g.gain.linearRampToValueAtTime(.0001, now + secs);
    n.connect(f).connect(g).connect(ac.destination);
    n.start(now, Math.random() * .4); n.stop(now + secs + .02);
  }
  const chord = (list, gap, secs = .3, type = 'triangle', vol = .13) => list.forEach((f, i) => tone(f, f, secs, type, vol, i * gap));
  const NOISE = {
    step: () => hiss(.06, 700, .1), roll: () => hiss(.3, 300, .06), pop: () => tone(420, 900, .1, 'sine', .18), boing: () => tone(190, 520, .28, 'sine', .18), whoosh: () => hiss(.35, 900, .2, 0, 1800),
    thud: () => { tone(120, 55, .18, 'sine', .34); hiss(.12, 400, .2); }, splash: () => { hiss(.4, 1100, .3); tone(300, 90, .2, 'sine', .12); }, ding: () => { tone(1320, 1310, .6, 'sine', .13); tone(2640, 2630, .35, 'sine', .05); },
    twinkle: () => chord([1568, 2093, 2637], .08, .28, 'sine', .07), warm: () => chord([392, 494, 587, 784], .09, .5, 'triangle', .1), low: () => chord([330, 294, 247], .16, .4, 'triangle', .1),
    gasp: () => hiss(.22, 1200, .16, 0, 2600), sob: () => { tone(520, 380, .2, 'triangle', .1); tone(470, 330, .28, 'triangle', .1, .26); }, grr: () => range(4).forEach((i) => tone(150, 120, .07, 'sawtooth', .07, i * .08)), laugh: () => chord([880, 1047, 880, 1175], .08, .08, 'sine', .1),
    crowd: () => range(9).forEach((i) => tone(560 + (i * 137) % 420, 600 + (i * 91) % 380, .09, 'sine', .06, i * .07)), chomp: () => { hiss(.08, 1400, .28); hiss(.07, 1100, .24, .11); }, snip: () => { hiss(.05, 3200, .22); tone(1500, 900, .07, 'square', .04); },
    clap: () => range(22).forEach((i) => hiss(.05, 1500 + Math.random() * 900, .12, i * .055 + Math.random() * .03)), bell: () => range(8).forEach((i) => tone(1500, 1480, .07, 'square', .05, i * .08)), tick: () => tone(1500, 1400, .025, 'square', .04), dice: () => range(5).forEach((i) => hiss(.03, 2200, .24, i * .06)),
    creak: () => { tone(340, 300, .18, 'triangle', .05); }, sand: () => hiss(.14, 2400, .16), crash: () => { hiss(.35, 1400, .3); tone(160, 60, .25, 'sine', .22); }, fanfare: () => chord([523, 659, 784, 1047], .13, .3), deflate: () => range(9).forEach((i) => tone(560 - i * 38, 480 - i * 38, .09, 'triangle', .07, i * .08)),
    whistle: () => { tone(1175, 1400, .16, 'sine', .11); tone(1400, 1175, .22, 'sine', .11, .17); }, heart: () => { tone(90, 60, .12, 'sine', .3); tone(80, 50, .14, 'sine', .24, .18); }, phew: () => hiss(.6, 1300, .12, 0, 500), rewind: () => range(10).forEach((i) => tone(700 + i * 60, 900 + i * 60, .035, 'square', .035, i * .05)),
    roar: () => { tone(260, 420, .3, 'sawtooth', .1); hiss(.6, 800, .3, .05); }, up: () => tone(300, 900, .5, 'sine', .1), clapOne: () => { hiss(.07, 1700, .4); tone(700, 500, .05, 'square', .05); }, tune: () => chord([523, 659, 784, 659, 587, 698, 880, 698], .22, .24),
    ...Object.fromEntries([523, 587, 659, 784, 1047].map((f, i) => ['note' + i, () => { tone(f * 2, f * 2, .3, 'sine', .1); tone(f, f, .3, 'triangle', .07); }])),
    inhale: () => hiss(3.6, 350, .1, 0, 1300), exhale: () => hiss(5.2, 1200, .11, 0, 260),
  };

  // ---------- a stage in `host` ----------
  const FLOOR = 87;                      // what lies on the lower edge of the free part of the screen
  const between = (n, a, b) => Math.max(a, Math.min(b, n));
  function mount(host, place) {
    host.innerHTML = '<div class="fs"><div class="fs-world"><div class="fs-cam"><div class="fs-place"></div><div class="fs-light"></div><div class="fs-things"></div></div></div></div>';
    const root = host.firstChild, world = root.firstChild, cam = world.firstChild, back = cam.children[0], light = cam.children[1], people = cam.children[2];
    let things = [], act = null, acts = [], timers = [], dead = false, era = 0, star = null;

    // ---------- the camera: { x: what is in the middle, k: how near, tall: how much must be seen over the floor } ----------
    let view = { x: 50, k: 1.1, tall: 58 }, free = { left: 0, top: 0, width: 360, height: 420 }, u = 3.6;
    const upright = () => free.height > free.width * .98, wideK = () => (upright() ? 1.24 : 1.08);
    const seen = (v) => ({ translate: `${50 - v.k * v.x}cqw ${84 - v.k * FLOOR}cqw`, scale: String(v.k) });
    function settle(quick) {               // the world stands on the free part; what does not fit goes down behind the words, never the faces
      const low = between(view.tall * view.k * u - free.height, 0, 42 * view.k * u);
      world.classList.toggle('quick', !!quick);
      Object.assign(world.style, { width: u * 100 + 'px', height: u * 84 + 'px', translate: `${free.left + free.width / 2 - u * 50}px ${free.top + free.height - u * 84 + low}px` });
    }
    function fit(f, quick) { free = f; u = Math.min(f.width, Math.max(f.height / .8, f.width * .8)) / 100; settle(quick); }
    const roof = (v) => FLOOR - (free.height + between(v.tall * v.k * u - free.height, 0, 42 * v.k * u)) / (v.k * u);      // the highest thing that is seen
    const still = (v) => { view = v; cam.getAnimations?.().forEach((a) => a.cancel()); Object.assign(cam.style, seen(v)); settle(true); };
    const top = (list) => Math.max(40, ...list.map((t) => FLOOR - (t.y - t.high * t.s * (t.high > 62 ? .9 : 1)))) + 4;
    // the nearest shot with the first ones of the list in it, and then as many of the others as fit
    function shot(list, least = wideK(), most = 1.5) {
      const room = 100 / least - 27;
      let a = list[0].x, b = a; const inside = [list[0]];
      list.slice(1).forEach((t) => { const lo = Math.min(a, t.x), hi = Math.max(b, t.x); if (hi - lo <= room) { a = lo; b = hi; inside.push(t); } });
      return { x: between((a + b) / 2, 8, 92), k: between(100 / (b - a + 33), least, most), tall: top(inside.filter((t) => t.kid).length ? inside.filter((t) => t.kid) : inside) };
    }
    // who has gone out waits beyond 110: sideways the scene goes on behind the tray, so out is further away
    const at_ = (x, y) => `${x > 110 && !upright() ? x + (x - 110) * 8 : x}cqw ${y}cqw`;
    const setPlace = (name) => { back.innerHTML = S.place(name); root.dataset.place = name; };
    setPlace(place);

    const run = (el, frames, at = 0, ms = 300, more = {}) => {
      const a = el.animate(frames, { delay: at, duration: Math.max(1, ms), easing: 'ease-in-out', fill: 'forwards', ...more });
      a.persist?.();                     // an ended animation keeps counting: undoing the one after it must bring it back
      act.anims.push(a);
      act.length = Math.max(act.length, at + ms * (more.iterations || 1));
      return at + ms * (more.iterations || 1);
    };

    // ---------- what stands on the stage ----------
    function put(shape, o = {}) {
      const [w, h, art] = Array.isArray(shape) ? [shape[0], shape[1], S.box(shape)] : [S.T[shape][0], S.T[shape][1], S.draw(shape)];
      const t = { x: 50, y: 80, k: 1, s: 1, r: 0, o: 1, ...o };
      return stand(t, w * UNIT * t.k, h / w, art);
    }
    function stand(t, wide, tall, art) {
      const el = document.createElement('div');
      el.className = 'fs-thing' + (t.mid ? ' mid' : '');
      el.innerHTML = `<div class="hop"><div class="tilt">${art}</div></div>`;
      Object.assign(t, { late: t.o === 0, el, hop: el.firstChild, tilt: el.firstChild.firstChild, wide, high: wide * tall });
      Object.assign(el.style, { width: wide + 'cqw', height: wide * tall + 'cqw', translate: at_(t.x, t.y), scale: t.s, rotate: t.r + 'deg', opacity: t.o, zIndex: t.z ?? Math.round(t.y * 2) });
      people.append(el);
      things.push(t);
      if (act) act.made.push(t);
      return t;
    }
    function kid(id, x, o = {}) {
      const double = !o.extra && things.find((t) => t.extra && t.id === id);      // who was playing behind has come to the front
      if (double) { if (act) run(double.el, { opacity: 0 }, 0, 1); else { double.el.remove(); things = things.filter((t) => t !== double); } }
      const t = { id, x, y: 80, k: 1, s: 1, r: 0, o: 1, mood: 'happy', dir: 0, kid: true, chair: F.KIDS[id].chair, ...o };
      if (F.KIDS[id].adult) t.k *= 1.28;
      if (id === 'gran') t.k *= 1.18;
      if (F.KIDS[id].small) t.k *= F.KIDS[id].small;
      stand(t, 34 * t.k, 176 / 120, F.draw(id));
      t.el.classList.add('kid');
      t.el.style.setProperty('--late', -(x * 53 % 4000) + 'ms');
      F.set(t.el, t.mood);
      if (t.dir) t.el.querySelectorAll('.turn').forEach((n) => { n.style.translate = t.dir * 5 + 'px 0'; });
      return t;
    }
    // the others: they play behind, and they notice what happens here (LIFE in places.js)
    function extras(name, o = 1) {
      return (S.LIFE[name] || []).filter((e) => !things.some((t) => t.id === e.id && !t.extra)).map((e, i) => { const t = kid(e.id, e.x, { y: e.y, k: e.k || .56, z: 20 + i, mood: e.mood || 'happy', dir: e.dir || 0, extra: true, o }); t.el.classList.add('extra', 'do-' + e.do); t.el.style.setProperty('--i', i); if (e.cut) t.el.style.clipPath = `inset(-20% -30% ${e.cut}% -30%)`; if (e.sit) t.el.querySelectorAll('.legs').forEach((n) => { n.style.scale = '1 .5'; }); return t; });
    }
    // ---------- who the camera looks at ----------
    const deed = (t, at, ms, w) => { if (act && t && t.kid && !t.extra) act.deeds.push({ t, at, ms, w }); };
    const moved = (t, at, ms, from) => { if (act && t.kid && !t.extra) act.moves.push({ t, at, ms, from, to: [t.x, t.y] }); };
    function direct(a) {
      const cast = things.filter((t) => t.kid && !t.extra), was = new Map(a.before.map(([t, o]) => [t, o]));
      const where = (t, now) => {
        const list = a.moves.filter((m) => m.t === t); let p = list.length ? list[0].from : [t.x, t.y];
        for (const m of list) { if (now < m.at) break; const k = m.ms ? Math.min(1, (now - m.at) / m.ms) : 1; p = [m.from[0] + (m.to[0] - m.from[0]) * k, m.from[1] + (m.to[1] - m.from[1]) * k]; }
        return { x: p[0], y: p[1], high: t.high, s: t.s, kid: true, t };
      };
      const first = new Map(cast.map((t) => { const o = was.get(t), d = [...a.deeds, ...a.moves].filter((e) => e.t === t).map((e) => e.at); return [t, o ? (o.o ? 0 : Infinity) : t.late ? Math.min(...d, 1e9) : 0]; }));
      const wish = (now) => {
        const says = (t) => Math.max(0, ...a.talks.filter((q) => q.t === t && now > q.at - 200 && now < q.at + q.ms).map((q) => q.b.high - 1));      // with room for the bubble
        const here = cast.filter((t) => now >= first.get(t)).map((t) => { const p = where(t, now); p.high += says(t); return p; }).filter((p) => p.x > 0 && p.x < 100);
        a.looks.forEach((l) => { if (now >= l.at && now < l.at + l.ms) here.push({ x: l.x, y: l.y, high: l.high || 30, s: 1, w: l.w }); });
        if (!here.length) return null;
        // whoever the story is about is hardly ever out of the picture, and never at the end of a scene
        here.forEach((p) => { p.w = p.w || 1 + (p.t.id === star ? (now > a.length - 1300 ? 4 : 2.2) : 0) + a.deeds.reduce((n, d) => n + (d.t === p.t && now >= d.at - 250 && now < d.at + d.ms + 500 ? d.w : 0), 0); });
        here.sort((p, q) => q.w - p.w);
        return now >= a.wide ? shot(here, 1, 1.4) : shot(here);
      };
      const fresh = acts.length < 2;
      let on = view, cut = fresh ? -1e4 : -800;
      for (let now = 0; now <= a.length; now += 100) {
        const next = wish(now + 300);
        if (!next || now - cut < 800) continue;
        if (Math.abs(next.x - on.x) * next.k > 9 || Math.abs(next.k - on.k) > .12 || Math.abs(next.tall - on.tall) > 6) { film(a, next, now, cut < -1e3 ? 1 : 650); cut = now; on = next; }
      }
      // the bubbles stay inside the picture
      a.talks.forEach(({ b, at }) => { const v = [...a.shots].reverse().find((q) => q.at <= at + 700) || { v: a.from }, half = 50 / v.v.k - b.wide / 2 - 1.5, x = between(b.x, v.v.x - Math.max(0, half), v.v.x + Math.max(0, half)), y = Math.max(b.y, roof(v.v) + b.high + 1); b.x = x; b.y = y; b.el.style.translate = at_(x, y); });
    }
    function film(a, v, at, ms) {
      const keep = act; act = a;
      run(cam, { translate: [seen(view).translate, seen(v).translate], scale: [seen(view).scale, seen(v).scale] }, at, ms, { easing: 'cubic-bezier(.4, 0, .2, 1)' });
      act = keep; view = v; a.shots.push({ at, v }); a.cues.push([at, () => { view = v; settle(); }]);
    }
    const inside = (t, q, frames, at, ms, more) => t.el.querySelectorAll(q).forEach((n) => run(n, frames, at, ms, more));

    const s = {
      put, kid, run, range, mouth: (mood) => F.pose(mood).mouth,
      bring: (id, ...a) => things.find((t) => t.id === id) || kid(id, ...a),
      sound: (name, at = 0) => { act.cues.push([at, () => NOISE[name]()]); return at; },
      to(t, o, at = 0, ms = 500, easing = 'ease-in-out') {
        if (o.x != null || o.y != null) { const from = at_(t.x, t.y), old = [t.x, t.y]; t.x = o.x ?? t.x; t.y = o.y ?? t.y; moved(t, at, ms, old); run(t.el, { translate: [from, at_(t.x, t.y)] }, at, ms, { easing }); }
        for (const [k, css, unit] of [['s', 'scale', ''], ['r', 'rotate', 'deg'], ['o', 'opacity', '']]) if (o[k] != null) { run(t.el, { [css]: [t[k] + unit, o[k] + unit] }, at, ms, { easing }); t[k] = o[k]; }
        return at + ms;
      },
      show: (t, at = 0, ms = 200) => s.to(t, { o: 1 }, at, ms), hide: (t, at = 0, ms = 200) => s.to(t, { o: 0 }, at, ms),
      pop(t, at = 0, size = 1, quiet) { t.s = size; t.o = 1; run(t.el, { opacity: [1, 1] }, at, 1); run(t.el, { scale: [0, size * 1.2, size] }, at, 320, { easing: 'ease-out' }); if (!quiet) s.sound('pop', at); return at + 320; },
      arc(t, o, at = 0, ms = 500, h = 18, turn = 0) {   // thrown through the air
        const [x, y] = [t.x, t.y]; t.x = o.x ?? x; t.y = o.y ?? y; moved(t, at, ms, [x, y]);
        run(t.el, { translate: range(13).map((i) => { const k = i / 12; return at_(x + (t.x - x) * k, y + (t.y - y) * k - h * 4 * k * (1 - k)); }) }, at, ms, { easing: 'linear' });
        if (turn) { run(t.el, { rotate: [t.r + 'deg', t.r + turn + 'deg'] }, at, ms, { easing: 'linear' }); t.r += turn; }
        return at + ms;
      },
      path(t, points, at = 0, ms = 1000, easing = 'linear') { run(t.el, { translate: [[t.x, t.y], ...points].map((q) => at_(...q)) }, at, ms, { easing }); const old = [t.x, t.y]; [t.x, t.y] = points[points.length - 1]; moved(t, at, ms, old); return at + ms; },
      // which way somebody looks: -1 left, 1 right
      face(t, dir, at = 0) { if (t.dir === dir) return at; t.dir = dir; inside(t, '.turn', { translate: dir * 5 + 'px 0' }, at, 180); return at + 180; },
      walk(t, x, at = 0, ms = Math.max(420, Math.abs(x - t.x) * 26), quick) {
        const n = Math.max(2, Math.round(ms / (quick ? 170 : 240)));
        s.face(t, x < t.x ? -1 : 1, at); deed(t, at, ms, 2);
        if (t.chair) { inside(t, '.wheel', { rotate: ['0deg', (x - t.x) * 9 + 'deg'] }, at, ms); s.sound('roll', at); }
        else {
          ['l', 'r'].forEach((side, i) => inside(t, '.leg.' + side, { rotate: ['0deg', (i ? -22 : 22) + 'deg', '0deg', (i ? 22 : -22) + 'deg', '0deg'] }, at, ms / n * 2, { iterations: Math.ceil(n / 2), fill: 'none', easing: 'linear' }));
          run(t.hop, { translate: ['0 0', '0 -1.1cqw', '0 0'] }, at, ms / n, { iterations: n, fill: 'none' });
          for (let i = 0; i < n; i += quick ? 1 : 2) s.sound('step', at + i * ms / n);
        }
        return s.to(t, { x }, at, ms, 'linear');
      },
      hop(t, at = 0, h = 6, n = 1, ms = 340) { deed(t, at, ms * n, .5); run(t.hop, { translate: ['0 0', `0 ${-h}cqw`, '0 0'], scale: ['1.06 .92', '.96 1.05', '1.06 .92'] }, at, ms, { iterations: n, fill: 'none', easing: 'cubic-bezier(.3, 0, .7, 1)' }); return at + ms * n; },
      shake(t, at = 0, n = 2, deg = 4, ms = 90) { run(t.hop, { rotate: ['0deg', deg + 'deg', '0deg', -deg + 'deg', '0deg'] }, at, ms * 2, { iterations: n, fill: 'none' }); return at + ms * 2 * n; },
      squash(t, at = 0, x = 1.1, y = .88, ms = 320) { run(t.hop, { scale: ['1 1', `${x} ${y}`, `${2 - x} ${2 - y}`, '1 1'] }, at, ms, { fill: 'none' }); return at + ms; },
      // a feeling comes over somebody: the face, the arms, the shoulders and how they stand
      feel(t, mood, at = 0, ms = 340) {
        deed(t, at, 700, mood === 'joy' || mood === 'happy' ? 1.5 : 3);
        const was = F.pose(t.mood), m = F.pose(mood);
        const swap = (q, on) => inside(t, q, { opacity: on }, at + 80, 1);
        if (was.eyes !== m.eyes) { swap('.e-' + was.eyes, 0); swap('.e-' + m.eyes, 1); }
        if (was.mouth !== m.mouth) { swap('.m-' + was.mouth, 0); swap('.m-' + m.mouth, 1); }
        if (was.extra !== m.extra) { if (was.extra) swap('.x-' + was.extra, 0); if (m.extra) swap('.x-' + m.extra, 1); }
        ['l', 'r'].forEach((side, i) => { inside(t, '.brow.' + side, F.css.brow(side, m.brow), at, ms * .7); s.arm(t, side, ...m.arms[i], at, ms); });
        inside(t, '.head', F.css.head(m.head), at, ms); inside(t, '.face', F.css.look(m.look), at, ms); inside(t, '.upper', F.css.body(m.body), at, ms); inside(t, '.blush', { opacity: m.blush }, at, ms);
        t.mood = mood;
        return at + ms;
      },
      // arms, in degrees away from the body: the shoulder, then the elbow
      arm(t, side, up, bend = 0, at = 0, ms = 260) { inside(t, `.arm.${side} .up`, F.css.up(side, up), at, ms); inside(t, `.arm.${side} .bend`, F.css.up(side, bend), at, ms); return at + ms; },
      wave(t, side, at = 0, n = 3) { const k = side === 'l' ? 1 : -1; s.arm(t, side, 118, 30, at); inside(t, `.arm.${side} .bend`, { rotate: [30, 66, 30].map((d) => k * d + 'deg') }, at + 260, 320, { iterations: n }); return at + 260 + 320 * n; },
      talk(t, at = 0, ms = 900) { const m = F.pose(t.mood).mouth, n = Math.ceil(ms / 240); inside(t, '.m-talk', { opacity: [1, 1, 0, 0] }, at, 240, { iterations: n, fill: 'none', easing: 'linear' }); inside(t, '.m-' + m, { opacity: [0, 0, 1, 1] }, at, 240, { iterations: n, fill: 'none', easing: 'linear' }); return at + ms; },
      nod(t, at = 0, n = 2) { inside(t, '.turn', { translate: [`${t.dir * 5}px 0`, `${t.dir * 5}px 5px`, `${t.dir * 5}px 0`] }, at, 260, { iterations: n, fill: 'none' }); return at + 260 * n; },
      no(t, at = 0, n = 2) { inside(t, '.turn', { translate: [`${t.dir * 5}px 0`, '-7px 0', '7px 0', `${t.dir * 5}px 0`] }, at, 420, { iterations: n, fill: 'none' }); return at + 420 * n; },
      sit(t, at = 0, ms = 260) { inside(t, '.legs', { scale: '1 .5' }, at, ms); inside(t, '.shade', { translate: '0 -19px' }, at, ms); return at + ms; }, stand(t, at = 0, ms = 260) { inside(t, '.legs', { scale: '1 1' }, at, ms); inside(t, '.shade', { translate: '0 0' }, at, ms); return at + ms; },
      // something in a hand; it goes with the arm
      hold(t, side, name, at = 0, k = 1) {
        const [w, h, b] = S.T[name], g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('transform', `translate(${-w * k / 2} ${20 - h * k / 2}) scale(${k})`); g.innerHTML = b; g.style.opacity = 0;
        t.el.querySelector(`.arm.${side} .held`).append(g);
        act.made.push({ el: g });
        run(g, { opacity: 1 }, at, 1);
        return { gone: (a) => run(g, { opacity: 0 }, a, 1) };
      },
      // what somebody says: small drawings, or one short word
      say(t, what, at = 0, ms = 1400, o = {}) {
        const side = o.side || (t.x < 52 ? 'l' : 'r'), art = S.say(what, side), w = art[0] * UNIT * (o.k || 1), head = t.y - t.high * t.s * .93, x = t.x + (side === 'l' ? w / 2 - 5 : 5 - w / 2) + (o.dx || 0);
        const b = put(art, { x: Math.min(98 - w / 2, Math.max(2 + w / 2, x)), y: Math.max(upright() ? -14 : 31, head + (o.dy || 0)), k: o.k || 1, z: 220, o: 0 });
        act.talks.push({ b, at, ms, t }); deed(t, at, Math.min(ms, 1600), 4);
        s.pop(b, at); s.talk(t, at, Math.min(ms, 900));
        if (ms < 90000) s.hide(b, at + ms, 160);
        return Object.assign(b, { done: at + ms });
      },
      burst(names, x, y, at = 0, n = 8, o = {}) {
        const list = [].concat(names);
        for (let i = 0; i < n; i++) {
          const a = o.dir != null ? o.dir : o.up ? -Math.PI * (.15 + .7 * i / Math.max(1, n - 1)) : Math.PI * 2 * i / n, far = (o.far || 18) * (.7 + .5 * ((i * 7) % 5) / 5), ms = o.ms || 800, p = put(list[i % list.length], { x, y, k: o.k || .8, z: 210, o: 0, mid: true });
          run(p.el, { opacity: [0, 1, 1, 0] }, at + i * (o.gap || 0), ms, { easing: 'linear', fill: 'none' });
          run(p.el, { translate: [at_(x, y), at_(x + Math.cos(a) * far, y + Math.sin(a) * far + (o.fall || 0))], rotate: ['0deg', (i % 2 ? 60 : -60) + 'deg'] }, at + i * (o.gap || 0), ms, { easing: 'ease-out', fill: 'none' });
        }
        return at + (o.ms || 800);
      },
      rain(names, at = 0, ms = 2400, n = 26, o = {}) {
        const list = [].concat(names);
        for (let i = 0; i < n; i++) {
          const x = -14 + (i * 47) % 128, one = o.one || 1500, p = put(list[i % list.length], { x, y: -20, k: (o.k || 1) * (.8 + (i % 3) * .2), z: 215, o: 0, mid: true });
          run(p.el, { opacity: [0, 1, 1, 1, 0], translate: [at_(x, o.up ? 90 : -40), at_(x + (i % 2 ? 7 : -7), o.up ? -40 : 90)], rotate: ['0deg', (i % 2 ? 260 : -260) + 'deg'] }, at + (ms - one) * i / n, one, { easing: 'linear', fill: 'none' });
        }
        return at + ms;
      },
      // the light of the whole place follows the feeling: 'blue' when it hurts, 'gold' when it is mended
      light(kind, at = 0, ms = 600) {
        if (kind === 'day') { light.querySelectorAll('.fs-night').forEach((n) => run(n, { opacity: 0 }, at, ms)); return at + ms; }
        const el = document.createElement('i'); el.className = 'fs-' + kind; light.append(el); act.made.push({ el }); run(el, { opacity: [0, 1] }, at, ms); return at + ms;
      },
      flash(at = 0) { const el = document.createElement('i'); el.className = 'fs-flash'; light.append(el); act.made.push({ el }); light.style.zIndex = 5; run(el, { opacity: [0, 1, .9, 0] }, at, 420, { fill: 'none' }); return at + 420; },
      quake: (at = 0, n = 4) => run(people, { translate: ['0 0', '1.4cqw 0', '-1.4cqw 0', '0 0'] }, at, 130, { iterations: n, fill: 'none' }),
      place(name, at = 0) { const el = document.createElement('div'); el.className = 'fs-place over'; el.innerHTML = S.place(name); back.after(el); act.made.push({ el }); run(el, { opacity: [0, 1] }, at, 400); things.filter((t) => t.extra && t.o).forEach((t) => s.hide(t, at, 300)); extras(name, 0).forEach((t) => s.show(t, at + 100, 300)); return at + 400; },
      // those who play behind notice it
      others(mood, at = 0) { things.filter((t) => t.extra && t.o).forEach((t, i) => { s.feel(t, mood, at + 120 + i * 140); if (mood === 'joy') s.hop(t, at + 200 + i * 140, 4, 3); }); return at + 600; },
      // the camera, by hand: s.cam({ x, k, tall }), or only something to look at besides the people: s.look(x, y, at, ms, weight)
      cam(v, at = 0, ms = 600) { act.own = true; film(act, { tall: 58, k: wideK(), ...v }, at, ms); return at + ms; }, look(x, y, at = 0, ms = 1000, w = 3) { act.looks.push({ x, y, at, ms, w }); }, wide(at = 0) { act.wide = Math.min(act.wide, at); }, get upright() { return upright(); }, get wideK() { return wideK(); }, shot,
      // nobody behind this time (they would be more faces to read, or they are all in it)
      alone: () => { things.filter((t) => t.extra).forEach((t) => s.hide(t, 0, 1)); }, rolls: (id) => !!F.KIDS[id].chair,
      twin: (id, x, o) => { const t = kid(id, x, { extra: true, ...o }); t.extra = false; return t; },      // one more of somebody who is already there
      join(list, mood = 'joy', at = 0) { list.forEach((t, i) => { s.feel(t, mood, at + i * 60); s.hop(t, at + 80 + i * 60, 5, 2); }); return at + 900; },
      get things() { return things; },
    };

    // ---------- acts ----------
    const later = (ms, fn) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
    const finish = (a) => a.anims.forEach((n) => { try { n.finish(); } catch (e) { n.cancel(); } });
    // One act: fn builds it, then it plays. Ends by itself, or at once with skip().
    let over = null;
    function perform(fn, hold) {         // hold: the camera stays where it is
      act = { anims: [], cues: [], made: [], deeds: [], moves: [], talks: [], looks: [], shots: [], wide: Infinity, from: view, length: 0, before: things.map((t) => [t, { x: t.x, y: t.y, s: t.s, r: t.r, o: t.o, mood: t.mood, dir: t.dir }]) };
      const me = act, long = fn(s);
      me.length = Math.max(me.length, typeof long === 'number' ? long : 0);
      acts.push(me);
      if (!me.own && !hold) direct(me); else if (hold) me.talks.forEach(({ b }) => { const half = Math.max(0, 50 / view.k - b.wide / 2 - 1.5), x = between(b.x, view.x - half, view.x + half); b.x = x; b.y = Math.max(b.y, roof(view) + b.high + 1); b.el.style.translate = at_(x, b.y); });
      act = null;
      return new Promise((resolve) => {
        const done = () => { if (over !== done) return; over = null; timers.forEach(clearTimeout); timers = []; finish(me); if (me.shots.length) settle(); if (!dead) resolve(me); };
        over = done;
        if (M.calm || me.length < 2) { done(); return; }
        me.cues.forEach(([at, noise]) => later(at, noise));
        later(me.length + 30, done);
      });
    }
    const skip = () => { if (over) over(); };
    // what happened since a mark: how long it was, any moment of it, and undone for good
    const mark = () => acts.length;
    const since = (m) => acts.slice(m).reduce((n, a) => n + a.length, 0);
    function scrub(m, ms) {
      let start = 0;
      for (const a of acts.slice(m)) {
        const t = ms - start;
        a.anims.forEach((n) => { n.pause(); n.currentTime = t < 0 ? -1 : Math.min(t, a.length); });
        a.made.forEach((x) => { x.el.style.visibility = t < 0 ? 'hidden' : ''; });
        start += a.length;
      }
    }
    // near one face, and back to where the camera was
    let away = null;
    const near = (t, k = upright() ? 1.72 : 1.35) => { away = away || view; return perform((q) => q.cam({ x: between(t.x, 12, 88), k, tall: top([t]) }, 0, 520)); };
    const far = () => { const v = away; away = null; return v ? perform((q) => q.cam(v, 0, 520)) : Promise.resolve(); };
    function undo(m) {
      acts.splice(m).reverse().forEach((a) => {
        a.anims.forEach((n) => n.cancel());
        a.made.forEach((x) => x.el.remove());
        things = things.filter((t) => !a.made.includes(t));
        view = a.from;
        a.before.forEach(([t, o]) => { Object.assign(t, o); if (t.hung && t.kid) { t.hung = false; t.hop.style.transformOrigin = ''; } });
      });
    }

    // ---------- the moment that is hers: tap (n times) or carry something to its place ----------
    const spot = (x, y) => { const r = people.getBoundingClientRect(); return [(x - r.left) / r.width * 100, (y - r.top) / r.width * 100]; };
    // rub: she strokes, waves, shakes or draws with her finger there (every bit of the way is one time; a tap counts too). way: how to show it
    function hand({ x, y, n = 1, each, carry, near: close = carry ? 17 : 0, rub, wide = 26 }) {
      return new Promise((resolve) => {
        const ring = document.createElement('button');
        ring.className = 'fs-hand' + (carry ? ' carry' : '') + (rub ? ' rub rub-' + rub : '');
        ring.innerHTML = '<b></b><i>👆</i>';
        ring.setAttribute('aria-label', '👆');
        if (rub) ring.style.setProperty('--w', wide);
        let left = n, busy = false, wait = 0, from = null;
        const goal = () => (typeof x === 'function' ? x(left) : [x, y]), place_ = () => { ring.style.translate = at_(...goal()); };
        const aim = async () => {            // the ring, what she carries and who is nearest are in the picture before she is asked
          const [gx] = goal(), pts = [{ x: gx, y: 80, high: 30, s: 1 }, ...(carry ? [{ x: carry.x, y: carry.y, high: 20, s: 1 }] : [])], kids = things.filter((t) => t.kid && !t.extra && t.o && t.x > -4 && t.x < 104).sort((p, q) => Math.abs(p.x - gx) - Math.abs(q.x - gx));
          const v = shot([...pts, ...kids]);
          if (Math.abs(v.x - view.x) * v.k > 7 || Math.abs(v.k - view.k) > .1) await perform((q) => q.cam(v, 0, 320));
        };
        const end = () => { root.onpointerdown = root.onpointermove = root.onpointerup = root.onpointercancel = null; ring.remove(); root.classList.remove('yours'); if (!dead) resolve(); };
        async function tap() {
          if (busy) { wait = 1; return; }
          busy = true;
          left--;
          if (!rub) ring.hidden = true; else ring.classList.add('on');
          await perform((q) => each(q, n - left - 1), true);
          if (dead) return;
          if (!left) { end(); return; }
          await aim();
          if (dead) return;
          place_(); ring.hidden = false;
          busy = false;
          if (wait) { wait = 0; tap(); }
        }
        const now = era;
        aim().then(() => {
          if (dead || now !== era) return;
          place_();
          cam.append(ring);
          root.classList.add('yours');
          if (rub) {                          // the finger draws; the way it has gone is what counts
            let last = null, gone = 0, did = 0;
            root.onpointerdown = (e) => {
              const p = spot(e.clientX, e.clientY), [gx, gy] = goal();
              if (close && (busy || Math.hypot(p[0] - gx, p[1] - gy) > close)) return;
              e.preventDefault(); root.setPointerCapture?.(e.pointerId); last = p; gone = 0; did = 0;
            };
            root.onpointermove = (e) => { if (!last) return; const q = spot(e.clientX, e.clientY); gone += Math.hypot(q[0] - last[0], q[1] - last[1]); last = q; if (gone > wide * .8) { gone = 0; did++; if (close) last = null; tap(); } };
            root.onpointerup = root.onpointercancel = () => { if (last && !did) tap(); last = null; };
            ring.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') tap(); };
            return;
          }
          if (!carry) { root.onpointerdown = (e) => { e.preventDefault(); tap(); }; ring.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') tap(); }; return; }
          // carry: the thing follows the finger; near its place it goes there by itself (a tap on the place is enough too)
          const home = [carry.x, carry.y];
          ring.style.setProperty('--dx', home[0] - x); ring.style.setProperty('--dy', home[1] - y);
          const arrive = async () => { root.onpointermove = root.onpointerup = root.onpointercancel = root.onpointerdown = null; ring.hidden = true; const [cx, cy] = from || home; carry.tilt.style.translate = ''; await perform((q) => { carry.x = cx; carry.y = cy; q.to(carry, { x, y }, 0, 160); return each(q, 0); }, true); end(); };
          const move = (e) => { from = spot(e.clientX, e.clientY); from[1] += carry.high / 2; carry.tilt.style.translate = `${from[0] - home[0]}cqw ${from[1] - home[1]}cqw`; if (Math.hypot(from[0] - x, from[1] - y) < close * .6) arrive(); };
          root.onpointerdown = (e) => { e.preventDefault(); const q = spot(e.clientX, e.clientY); if (Math.hypot(q[0] - x, q[1] - y) < close) { arrive(); return; } root.setPointerCapture?.(e.pointerId); NOISE.pop(); root.onpointermove = move; move(e); };
          root.onpointerup = root.onpointercancel = () => { root.onpointermove = null; if (from && Math.hypot(from[0] - x, from[1] - y) < close) { arrive(); return; } from = null; carry.tilt.style.translate = ''; };
        });
      });
    }
    function clear(name, who) { era++; if (who !== undefined) star = who; skip(); away = null; acts = []; things = []; people.innerHTML = light.innerHTML = ''; world.querySelectorAll('.fs-place.over, .fs-hand').forEach((n) => n.remove()); root.onpointerdown = root.onpointermove = root.onpointerup = root.onpointercancel = null; root.classList.remove('yours'); if (name) setPlace(name); still({ x: 50, k: upright() ? 1.24 : 1.08, tall: 58 }); extras(root.dataset.place); }
    extras(place); still(view);
    return { root, world, cam, s, fit, near, far, get view() { return view; }, perform, skip, mark, since, scrub, undo, hand, clear, spot, get playing() { return !!over; }, get length() { return acts.length ? acts[acts.length - 1].length : 0; }, noise: NOISE, destroy() { dead = true; timers.forEach(clearTimeout); over = null; host.innerHTML = ''; } };
  }
  window.FriendsStage = { mount, NOISE, UNIT };
})();

// El cos humà: the stage every place inside na Bruna plays on. The scene fills the screen; each place is drawn in a box of 360 × 400 units
// that always stays free between the top bar and the desk (what the twins say, the answers), upright or sideways.
// A place is { draw(S), explore(S), mission(S), wow(S, stars) }: one place she never leaves, from playing to the mission.
(function () {
  const M = window.Mellis, A = window.BODY_ART, U = window.BODY_UNIT;
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const scene = $('scene'), world = $('world'), desk = $('desk'), keys = $('keys'), ask = $('ask'), go = $('go'), help = $('help');
  const places = {};
  let stage = null;
  let run = 0;            // every visit, restart or exit starts a new run; what an old one still waits for never comes back
  let current = null, lines = [], labels = [], waiting = null, inputs = [], round = null, stepN = 0, stepAt = 0, exampleOf = null, lock = 0, rightNow = null, auto = null, miss = null, hand = null;

  // ---------- Size ----------
  const cam = { k: 1, x: 0, y: 0 };
  function fit() {
    if ($('place').hidden) return;
    const w = innerWidth, h = innerHeight, side = w > h && h < 620;
    const top = $('bar').getBoundingClientRect().bottom, d = desk.getBoundingClientRect();
    const film = side && document.body.classList.contains('show'); // a finale, sideways: all the width
    const area = film ? { x: 0, y: top, w, h: h - top - 34 } : side ? { x: 0, y: top, w: d.left - 6, h: h - top - 4 } : { x: 0, y: top, w, h: d.top - top - 4 };
    cam.k = Math.max(0.3, Math.min(area.w / 360, area.h / 400));
    cam.x = area.x + (area.w - 360 * cam.k) / 2;
    cam.y = area.y + (area.h - 400 * cam.k) / 2;
    scene.setAttribute('viewBox', `0 0 ${w} ${h}`);
    world.setAttribute('transform', `translate(${cam.x.toFixed(1)} ${cam.y.toFixed(1)}) scale(${cam.k.toFixed(4)})`);
    scene.style.setProperty('--k', cam.k.toFixed(4)); // the labels keep the phone's text size whatever the scale
  }
  const toWorld = (e) => ({ x: (e.clientX - cam.x) / cam.k, y: (e.clientY - cam.y) / cam.k });
  addEventListener('resize', fit);
  if (window.ResizeObserver) new window.ResizeObserver(fit).observe(desk);

  // ---------- Words: everything on the screen keeps its three languages, so changing language redraws nothing ----------
  const tag = (t) => { labels.push(t); return labels.length - 1; };
  function relabel(root) { root.querySelectorAll('[data-l]').forEach((el) => { el.textContent = (el.dataset.up ? up : (x) => x)(M.t(labels[+el.dataset.l])); }); }
  const up = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const lab = (t, x, y, o = {}) => `<text class="lab ${o.cls || ''}" x="${x}" y="${y}" text-anchor="${o.at || 'middle'}" data-l="${tag(t)}" ${o.up === false ? '' : 'data-up="1"'}></text>`;
  function writeAsk() { ask.textContent = lines.map((l) => M.t(l)).join(' ').replace(/(\S)-(?=\S)/g, '$1-\u2060'); } // «fes-la» stays in one piece
  const said = () => M.spoken(lines.map((l) => M.t(l)).join(' '));

  // ---------- Input: one tap, one answer; a thing answers when it has data-a ----------
  scene.addEventListener('pointerdown', (e) => input('down', e));
  addEventListener('pointermove', (e) => input('move', e));
  addEventListener('pointerup', (e) => input('up', e));
  addEventListener('pointercancel', (e) => input('up', e));
  function input(type, e) {
    if ($('place').hidden) return;
    const p = { ...toWorld(e), el: e.target, e };
    inputs.filter((i) => i.type === type).forEach((i) => i.fn(p));
  }
  const answer = (el) => { if (waiting && el && performance.now() > lock) { const w = waiting; w({ id: el.dataset.a, el }); } };
  scene.addEventListener('click', (e) => { if (waiting) answer(e.target.closest('[data-a]')); });
  keys.addEventListener('click', (e) => answer(e.target.closest('[data-a]')));
  go.addEventListener('click', () => { if (go.__fn) { M.sounds.pop(); go.__fn(); } });
  $('crew').addEventListener('click', () => { if (lines.length) M.speak(said(), M.lang); });
  help.addEventListener('click', () => { M.sounds.pop(); showExample(); });

  // ---------- The worked example (❔): only when she asks, and it costs nothing ----------
  function showExample() {
    if (!exampleOf) return;
    const x = U.EXAMPLES[exampleOf];
    $('ex-pics').innerHTML = x.pics.map((p, i) => `<span style="--i:${i}">${p}</span>`).join('<i>·</i>');
    $('ex-text').textContent = M.t(x.text);
    $('example').hidden = false;
    M.speak(M.spoken(M.t(x.text)), M.lang);
  }
  $('ex-ok').addEventListener('click', () => { M.sounds.pop(); M.hush(); $('example').hidden = true; });

  function dots() { $('steps').innerHTML = Array.from({ length: stepN }, (_, i) => `<span class="${i < stepAt ? 'done' : i === stepAt ? 'now' : ''}"></span>`).join(''); }

  // ---------- What a place can do ----------
  function makeStage(place) {
    const me = ++run;
    labels = [];
    const alive = () => me === run;
    const on = (p) => p.then((v) => (alive() ? v : new Promise(() => {})));
    const clear = () => { waiting = null; inputs = []; go.hidden = true; go.__fn = null; };
    const S = {
      place, svg: world, alive,
      make: U.maker(Math.random),
      $: (sel) => world.querySelector(sel),
      $$: (sel) => [...world.querySelectorAll(sel)],
      lab,
      draw(svg) { world.innerHTML = svg; relabel(world); },
      put(sel, svg) { const g = typeof sel === 'string' ? world.querySelector(sel) : sel; g.innerHTML = svg; relabel(g); return g; },
      add(svg, sel) { const g = document.createElementNS(NS, 'g'); g.innerHTML = svg; (sel ? world.querySelector(sel) : world).appendChild(g); relabel(g); return g; },
      wait: (ms) => on(new Promise((r) => setTimeout(r, A.calm ? Math.min(ms, 500) : ms))),
      go: (p) => on(Promise.resolve(p)),
      // Moves something from where it is: S.move(el, 'translate(..)', 600)
      move(el, transform, ms = 600, ease = 'cubic-bezier(.4,0,.3,1)') {
        el.style.transition = A.calm ? 'none' : `transform ${ms}ms ${ease}`; void el.getBoundingClientRect(); el.style.transform = transform;
        return S.wait(ms);
      },
      // Along a path drawn in the scene
      travel(el, path, ms, spin = 0) {
        const len = path.getTotalLength(), t0 = performance.now(), T = A.calm ? 200 : ms;
        return on(new Promise((done) => (function step(now) {
          if (!alive()) return;
          const t = Math.min(1, Math.max(0, (now - t0) / T)), p = path.getPointAtLength(len * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2));
          el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(spin * t).toFixed(0)})`);
          if (t < 1) requestAnimationFrame(step); else done();
        })(t0)));
      },
      cls(el, name, ms) { if (!el) return; el.classList.remove(name); void el.getBoundingClientRect(); el.classList.add(name); if (ms) setTimeout(() => el.classList.remove(name), ms); },

      // The twins ask or tell; she can answer while they speak
      say(...what) { lines = what; writeAsk(); if (what.length) M.speak(said(), M.lang); },
      // They tell something and wait until it is said (and read); a tap goes on, never before she had time to see it
      tell(...what) {
        clear(); keys.innerHTML = ''; S.example(null);
        lines = what; writeAsk();
        const text = said(), least = Math.min(3600, 900 + text.length * 38);
        return on(new Promise((done) => {
          let voice = false, time = false, over = false;
          const end = () => { if (!over) { over = true; inputs = []; done(); } };
          setTimeout(() => { time = true; if (voice) end(); }, least);
          M.speak(text, M.lang, { onend: () => { voice = true; if (time) end(); } });
          setTimeout(() => { if (!over && alive()) inputs.push({ type: 'down', fn: () => { over = true; inputs = []; M.hush(); done(); } }); }, Math.min(least, 1500));
        }));
      },
      // They say it while everything stays where it is, and the scene goes on once it is said
      sayWait(...what) {
        lines = what; writeAsk(); const text = said();
        return on(Promise.all([new Promise((r) => setTimeout(r, Math.min(3200, 900 + text.length * 34))), new Promise((r) => M.speak(text, M.lang, { onend: r }))]));
      },
      hush: () => { lines = []; writeAsk(); },
      example(id) { exampleOf = id; help.hidden = !id; if (!id) $('example').hidden = true; },
      steps(n) { stepN = n; stepAt = 0; dots(); },
      step() { stepAt++; dots(); },

      // Waits while she plays: set(done, on) wires her finger with on('down' | 'move' | 'up', fn); everything is unwired at the end
      // self: how the tests (and nobody else) play it at once
      until(set, self) {
        clear(); auto = self || null; miss = null; hand = null;
        return on(new Promise((done) => { let over = false; const end = (v) => { if (over) return; over = true; if (alive()) { clear(); auto = miss = hand = null; } done(v); }; set(end, (type, fn) => inputs.push({ type, fn: (p) => { if (alive() && !over) fn(p); } })); }));
      },
      // Tap things until every one was tried, then ➡️ (at once if she has been here before)
      touchAll(sel, each, before) {
        const all = new Set(S.$$(sel).map((el) => el.dataset.t)), seen = new Set();
        return S.until((done, onp) => {
          const ready = () => { go.hidden = false; go.__fn = done; };
          if (before) ready();
          onp('down', (p) => {
            const el = p.el.closest && p.el.closest(sel);
            if (!el) return;
            if (each(el.dataset.t, el, p) === false) return; // it is busy with another one
            seen.add(el.dataset.t);
            S.$$(`${sel}[data-t="${el.dataset.t}"]`).forEach((x) => x.classList.add('seen'));
            if (seen.size >= all.size) ready();
          });
        });
      },
      next: () => S.until((done) => { go.hidden = false; go.__fn = done; }),
      // A tap on one of the things with data-a
      tap() { clear(); lock = performance.now() + 350; return on(new Promise((r) => { waiting = (v) => { waiting = null; r(v); }; })); },

      // Answers under the scene: [{ id, e, name }]
      keys(list, cls = '') {
        const long = list.some((o) => o.name && list.length > 3 && Object.values(o.name).some((t) => t.split(/\s/).some((w) => w.length > 8)));
        keys.className = `keys n${list.length} ${cls}${long ? ' long' : ''}`;
        keys.innerHTML = list.map((o) => `<button class="key" data-a="${o.id}">${o.e ? `<span class="key-e">${o.e}</span>` : ''}${o.name ? `<span class="key-n" data-l="${tag(o.name)}" data-up="1"></span>` : ''}</button>`).join('');
        relabel(keys);
      },
      noKeys: () => { keys.innerHTML = ''; keys.className = 'keys'; },
      find: (id) => document.querySelector(`#keys [data-a="${id}"], #world [data-a="${id}"]`),
      // One question under the Mellis rule. Returns { revealed, el }: what is right happened, by her or shown.
      async ask({ key, say, right, ex, bad, good }) {
        if (say) S.say(...say);
        rightNow = right;
        S.example(ex || null);
        document.body.classList.add('asking');
        for (;;) {
          const a = await S.tap();
          if (a.id === right) {
            document.body.classList.remove('asking');
            M.sounds.match(); a.el.classList.add('right'); S.example(null);
            if (good) await S.go(good(a.el));
            return { revealed: false, el: a.el };
          }
          S.cls(a.el, 'wrong', 900);
          if (bad) bad(a.id, a.el);
          const { reveal } = await on(round.wrong(key));
          if (reveal) {
            document.body.classList.remove('asking'); S.example(null);
            const el = S.find(right);
            document.querySelectorAll(`#keys [data-a="${right}"], #world [data-a="${right}"]`).forEach((x) => x.classList.add('shown'));
            M.sounds.pop();
            await S.wait(1300);
            if (good) await S.go(good(el));
            return { revealed: true, el };
          }
        }
      },
      // One thing to DO with the finger, under the Mellis rule (rule 7 in a place without hearts: the consequence, and again).
      // set(answer, on) wires her finger and calls answer(what she did); right(a) says if it was right (or it is the id), key may depend on it;
      // bad(a) plays what goes wrong, never why; show(a), after the second miss, does it for her; good(a) is what happens when it is right.
      // Returns { first: right at the first try, revealed }.
      async act({ key, say, right, ex, set, good, bad, show, still = 350 }) {
        if (say) S.say(...say);
        S.example(ex || null);
        const ok = typeof right === 'function' ? right : (a) => a === right, keyOf = typeof key === 'function' ? key : () => key;
        for (let first = true; ; first = false) {
          lock = performance.now() + still;
          const a = await S.until(set);
          if (ok(a)) { M.sounds.match(); S.example(null); if (good) await S.go(good(a)); return { first, revealed: false }; }
          // she sees what it does first; then the heart breaks
          const seen = bad ? bad(a) : null; if (seen) await S.wait(1000);
          const [reveal] = await on(Promise.all([S.place.kind ? false : round.wrong(keyOf(a)).then((v) => v.reveal), seen]));
          if (reveal) {
            S.example(null); M.sounds.pop();
            const b = show ? await S.go(show(a)) : right;
            if (good) await S.go(good(b === undefined ? a : b));
            return { first: false, revealed: true };
          }
          if (S.place.kind && say) S.say(...say);
        }
      },
      // The things she can drag: [{ id, x, y, d (its drawing) }], put in the scene once and moved with S.at
      things(list, sel, cls = '') { return S.add(list.map((t, i) => `<g class="drag ${cls}" data-d="${t.id}" data-x="${t.x}" data-y="${t.y}" style="transform:translate(${t.x}px,${t.y}px)"><circle r="${t.r || 36}" fill="transparent"/><g class="drag-in" style="--i:${i}">${t.d}</g></g>`).join(''), sel); },
      // Where a joint of the puppet is, in the units of the scene
      joint(el) { const a = el.getScreenCTM(), m = world.getScreenCTM(); return { x: (a.e - m.e) / m.a, y: (a.f - m.f) / m.d }; },
      thing: (id) => world.querySelector(`[data-d="${id}"]`),
      at(el, x, y, ms = 350) { el.__p = { x, y }; el.style.transition = A.calm || !ms ? 'none' : `transform ${ms}ms cubic-bezier(.4,0,.3,1)`; if (ms) void el.getBoundingClientRect(); el.style.transform = `translate(${x}px, ${y}px)`; return S.wait(ms); },
      home: (el, ms) => S.at(el, +el.dataset.x, +el.dataset.y, ms),
      // Where something of the scene is now, in the units of the scene
      where(el) { const b = el.getBoundingClientRect(), m = world.getScreenCTM(); return { x: (b.x + b.width / 2 - m.e) / m.a, y: (b.y + b.height / 2 - m.f) / m.d }; },
      // A question answered by dragging: spots() are the places [{ id, x, y, r }]; the answer is { item, spot, el, at }.
      // one(a): the item and the spot it should have been, [item, spot], to show it after the second miss (and for the tests)
      drag({ spots, one, grab, drag, drop, over, bad, good, ...o }) {
        const near = (p) => spots().map((s) => ({ ...s, far: Math.hypot(p.x - s.x, p.y - s.y) })).filter((s) => s.far < (s.r || 52)).sort((a, b) => a.far - b.far)[0];
        return S.act({
          ...o,
          set(answer, onp) {
            let held = null, from = null, base = null, moved = 0, hot = null;
            const light = (s) => { if ((s && s.id) === hot) return; hot = s ? s.id : null; if (over) over(hot); };
            onp('down', (p) => {
              const el = p.el.closest && p.el.closest('[data-d]');
              if (held || !el || el.classList.contains('used') || performance.now() < lock) return;
              held = el; from = p; base = el.__p || { x: +el.dataset.x, y: +el.dataset.y }; moved = 0;
              el.classList.add('held'); M.sounds.pop(); if (grab) grab(el.dataset.d, el);
            });
            onp('move', (p) => {
              if (!held) return;
              moved = Math.max(moved, Math.hypot(p.x - from.x, p.y - from.y));
              if (moved < 6) return;
              S.at(held, base.x + p.x - from.x, base.y + p.y - from.y - 14, 0); light(near(held.__p)); // a little over the finger, to be seen
              if (drag) drag(held.dataset.d, held.__p);
            });
            onp('up', () => {
              if (!held) return;
              const el = held, s = moved >= 10 && near(el.__p); held = null; el.classList.remove('held'); light(null);
              if (drop) drop(el.dataset.d, el, !!s);
              if (s) { answer({ item: el.dataset.d, spot: s.id, el, at: s }); return; }
              S.home(el, 300); if (moved < 10) S.cls(el, 'hop', 600); // only touched: it shows that it can be lifted
            });
            // for the tests: from where to where a finger goes for a right and a wrong answer
            hand = () => {
              const all = S.$$('[data-d]:not(.used)'), sp = spots(), [i, t] = one(), at = (el) => el.__p || { x: +el.dataset.x, y: +el.dataset.y };
              const go = (el, s) => [at(el), { x: s.x, y: s.y + 14 }].map((q) => [q.x * cam.k + cam.x, q.y * cam.k + cam.y]);
              const isRight = typeof o.right === 'function' ? o.right : () => false, bads = all.flatMap((el) => sp.map((s) => ({ item: el.dataset.d, spot: s.id, el, s }))).filter((a) => !isRight(a) && near(a.s).id === a.s.id);
              return { right: go(S.thing(i), sp.find((s) => s.id === t)), wrong: bads.length ? go(bads[0].el, bads[0].s) : null };
            };
            const play = (el, s) => answer({ item: el.dataset.d, spot: s.id, el, at: s });
            auto = () => { const [i, t] = one(); play(S.thing(i), spots().find((s) => s.id === t)); };
          },
          bad: async (a) => { if (bad) await S.go(bad(a)); if (a.el.isConnected) await S.home(a.el, 400); },
          good,
          show: async (a) => { const [i, t] = one(a), el = S.thing(i), s = spots().find((q) => q.id === t); el.classList.add('showing'); await S.at(el, s.x, s.y, 900); el.classList.remove('showing'); return { item: i, spot: t, el, at: s }; },
        });
      },
      // for the places that wire their own gesture: how the tests play it right (and wrong)
      self(right, wrong) { auto = right; miss = wrong || null; },
      get early() { return performance.now() < lock; },
      // Rule 7 (feelings): no hearts; a choice that does not help shows what it does, and she picks again. Returns true at the first try
      async askKind({ say, right, not, good }) {
        S.say(...say); S.example(null); rightNow = right;
        document.body.classList.add('asking');
        for (let first = true; ; first = false) {
          const a = await S.tap();
          if (a.id === right) { document.body.classList.remove('asking'); M.sounds.match(); a.el.classList.add('right'); await S.go(good(a.el)); return first; }
          S.cls(a.el, 'wrong', 900); a.el.classList.add('tried');
          await S.go(not(a.id));
          S.say(...say);
        }
      },
      // Hold the finger down and something fills (v from 0 to 1); let go once it is full and it empties. A short tap only starts it.
      hold({ on: grow, ms = 1500, start, end }) {
        return S.until((done, onp) => {
          let v = 0, down = false, last = performance.now(), full = false;
          onp('down', (p) => { if (p.el.closest('.round-btn')) return; down = true; if (start) start(); });
          onp('up', () => { if (!down) return; down = false; if (v > 0.8) full = true; if (end) end(v); });
          (function step(now) {
            if (!alive()) return;
            const dt = now - last; last = now;
            v = Math.max(0, Math.min(1, v + (down ? dt / ms : -dt / (ms * 0.6))));
            grow(v);
            if (full && v <= 0) { done(); return; }
            if (!full || v > 0) requestAnimationFrame(step);
          })(performance.now());
          auto = () => { if (down || full) return; down = true; setTimeout(() => { if (down) { down = false; full = true; if (end) end(1); } }, ms); };
        }, () => {});
      },
      clean() { document.querySelectorAll('#world .right, #world .shown, #world .wrong').forEach((x) => x.classList.remove('right', 'shown', 'wrong')); },
    };
    stage = S;
    return S;
  }

  // ---------- The body's own sounds ----------
  const ac = () => (M.isMuted() ? null : M.audio());
  function tone(f, to, dur, vol = 0.2, type = 'sine', at = 0) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  let noise = null;
  function air(dur, from, to, vol = 0.1, at = 0) {
    const c = ac(); if (!c) return;
    if (!noise) { noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = c.currentTime + at, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    n.buffer = noise; n.loop = true; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f).connect(g).connect(c.destination); n.start(t); n.stop(t + dur + 0.05);
  }
  const fx = {
    beat() { tone(95, 48, 0.16, 0.5); tone(80, 42, 0.18, 0.35, 'sine', 0.17); }, breathIn: () => air(1.4, 500, 1500, 0.09), breathOut: () => air(1.1, 1400, 380, 0.1),
    crunch() { air(0.12, 2600, 1200, 0.22); tone(220, 120, 0.08, 0.12, 'square'); }, squelch: () => tone(180, 420, 0.22, 0.2), gurgle() { [150, 210, 130].forEach((f, i) => tone(f, f * 1.7, 0.16, 0.2, 'sine', i * 0.12)); },
    water: () => air(0.5, 1800, 2600, 0.12), snap: () => tone(900, 300, 0.07, 0.2, 'square'), zap() { [600, 900, 1350].forEach((f, i) => tone(f, f * 1.4, 0.08, 0.1, 'triangle', i * 0.05)); }, plop() { tone(520, 130, 0.2, 0.3); air(0.3, 900, 400, 0.1, 0.1); },
    drip: () => tone(1100, 1900, 0.08, 0.14), bone: (i) => tone([392, 440, 523, 587, 659, 784, 880][i % 7], [392, 440, 523, 587, 659, 784, 880][i % 7], 0.2, 0.2, 'triangle'), fart() { tone(140, 70, 0.34, 0.12, 'sawtooth'); },
  };

  // ---------- A visit ----------
  const best = () => M.store.get('mellis.body.lessons', {});
  async function enter(id, at) {
    current = id;
    const place = places[id];
    $('place').dataset.place = U.PLACES[id - 1].key;
    document.body.classList.add('inside');
    $('map').hidden = true; $('place').hidden = false; $('win').hidden = true; $('example').hidden = true;
    const S = makeStage(place);
    reset(S);
    fit();
    if (!at || at === 'explore') {
      $('hearts').hidden = true;
      await S.go(place.explore(S, !!best()[id]));
      M.hush();
      await S.tell(U.V.mission);
    }
    if (at === 'wow') { $('hearts').hidden = true; round.start(); return finish(S, 3); }   // only to look at it: nothing is won
    return mission(S);
  }
  function reset(S) {
    waiting = null; inputs = []; keys.innerHTML = ''; keys.className = 'keys'; go.hidden = true; go.__fn = null; document.body.classList.remove('asking', 'show', 'done');
    lines = []; writeAsk(); S.example(null); S.steps(0); fit();
    S.place.draw(S);
  }
  async function mission(S) {
    $('hearts').hidden = !!S.place.kind;
    round.start();
    const own = await S.go(S.place.mission(S)); // a place without hearts (rule 7) counts its own stars
    const stars = own || round.stars();
    window.BODY.onEnd(current, stars);
    finish(S, stars);
  }
  async function finish(S, stars) {
    S.example(null); S.noKeys(); S.steps(0); S.hush(); $('hearts').hidden = true;
    document.body.classList.add('show'); // the finale has the whole screen
    fit();
    await S.go(S.place.wow(S, stars));
    await land(S, stars);
    document.body.classList.add('done');
    window.BODY.onWin(stars);
  }
  // The stars she has won come down into the finale, one by one, and stay there; three of them, and na Bruna wears the crown
  async function land(S, stars) {
    const at = S.place.stars || [[70, 22], [180, -12], [290, 22]];
    S.hush();
    const g = S.add(at.map(([x, y], i) => (i < stars ? '' : `<g opacity=".28">${A.star(x, y, 0.62, '#fff')}</g>`)).join(''));
    for (let i = 0; i < stars; i++) {
      const [x, y] = at[i], s = document.createElementNS(NS, 'g');
      s.innerHTML = `<g class="star-in" style="--i:${i}">${A.star(0, 0, i === 1 ? 0.94 : 0.8)}</g>`; s.setAttribute('class', 'star-fall'); s.style.transform = `translate(${x}px, ${y}px)`;
      g.appendChild(s); setTimeout(() => S.alive() && fx.bone([2, 4, 6][i]), A.calm ? 0 : 380);
      await S.wait(560);
    }
    if (stars === 3) { S.$$('[data-girl="bruna"] .hd').forEach((h) => { const k = document.createElementNS(NS, 'g'); k.innerHTML = A.crown; h.appendChild(k); }); M.sounds.boing(); await S.wait(450); }
  }
  // No hearts left: the same place, new questions
  round = M.round({ heartsEl: $('hearts'), onOut: () => { if (!current) return; const S = makeStage(places[current]); reset(S); mission(S); } });
  function leave() { run++; M.hush(); current = null; document.body.classList.remove('inside', 'asking', 'show', 'done'); $('place').hidden = true; $('win').hidden = true; $('example').hidden = true; world.innerHTML = ''; }
  function replay() { $('win').hidden = true; const S = makeStage(places[current]); reset(S); mission(S); }

  M.onLang(() => { relabel(world); relabel(keys); writeAsk(); if (!$('example').hidden) $('ex-text').textContent = M.t(U.EXAMPLES[exampleOf].text); });
  $('crew').innerHTML = `<svg viewBox="-46 -46 108 92" xmlns="${NS}" aria-hidden="true">${A.bubble()}</svg>`;

  window.BODY = { fx, place: (id, p) => { places[id] = p; }, enter, leave, replay, fit, best, up, onWin() {}, get current() { return current; }, get waiting() { return !!waiting && performance.now() > lock; }, get go() { return go; } };
  window.__body = () => ({ place: current, waiting: window.BODY.waiting, right: rightNow, gesture: !!auto, drag: !!hand, early: performance.now() < lock, won: !$('win').hidden, go: !go.hidden, hearts: round.hearts }); // for automated testing
  window.__body.auto = () => auto && auto();
  window.__body.miss = () => miss && miss();
  window.__body.hand = () => hand && hand();
  // the size test puts every question of the unit on the desk, one after the other: what does not fit
  window.__body.lay = (say, list) => {
    lines = say; writeAsk(); help.hidden = false; go.hidden = true;
    if (list) stage.keys(list); else stage.noKeys();
    fit();
    const d = desk.getBoundingClientRect(), bad = [];
    if (d.bottom > innerHeight + 9 || desk.scrollHeight > desk.clientHeight + 2) bad.push(`desk ${Math.round(d.top)}-${Math.round(d.bottom)} holds ${desk.scrollHeight} in ${desk.clientHeight}`);
    if (cam.k < 0.5) bad.push(`scene ${cam.k.toFixed(2)}`);
    keys.querySelectorAll('.key').forEach((k) => { if (k.scrollWidth > k.clientWidth + 1 || k.scrollHeight > k.clientHeight + 1) bad.push(`key «${k.textContent}»`); });
    keys.querySelectorAll('.key-n').forEach((n) => { const r = document.createRange(); r.selectNodeContents(n); const words = n.textContent.split(' ').length; if (r.getClientRects().length && new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > words) bad.push(`word cut «${n.textContent}»`); });
    return bad.length ? [`${ask.textContent.slice(0, 40)}: ${bad.join(', ')}`] : [];
  };
})();

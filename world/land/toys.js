// The wonders: where each one stands, how it looks while it is being built, and what her finger does with it. Its name, its order and
// what the twins say are in world/wonders.js; its drawings in toys-art.js (or anywhere in the box of pieces); map.js knows none by name.
//
// TO ADD A WONDER: one more entry here, with the same id as in world/wonders.js.
//   region     where ◀ ▶ find it · at: [x, z] its middle · room: how much ground is its own (nothing grows there, nothing is put there)
//   view       (up) → [x, z, how near]: from where it is seen (up: the phone is upright). Without it, it is in front of its middle
//   see        (up, me) → the same, when she flies there and it is not in her hands yet: in the middle, and big (without it, view)
//   front      (W, me) → [x, z, how wide]: what is big and stands before that point turns to glass while she plays (when the toy moves)
//   sea        it floats · works: false when its building site is its own (site)
//   put        (W, me) → [{ piece, x, z, … }] what there is for ever once it is open (the pieces of the land, see pieces.js)
//   site       (W, stage) → the same, while it is being built (0…2). Without it: planks, a scaffold, and a sheet over it
//   start, stop   she takes it in her hands, she leaves it
//   down, drag, up   her finger: (W, me, x, y, …) in the screen's px. up gets how many ms, and if it has moved
//   tilt       the camera looks up a little (radians) · dusk: true: the evening falls while she plays
//   eye        (W, me) → [x, z, how near]: the camera goes with it (without it, the camera rests at view)
//   move       (W, me, dt, on) every picture, also when nobody plays (on: she has it in her hands)
//   paint      (W, me, t) for a piece with paint: true: it draws itself with W.put and W.glow
//   hand       (W, me) → [x, up, z, 'drag' | 'tap']: where the little hand shows her what to do, until she does it
//   party      what else happens the moment it opens
// me: its own memory while the page is open. With "reduce motion" (W.calm) nothing moves that her finger has not moved.
(() => {
  const { ss, mix, hash } = Land, S = Math.sin, C = Math.cos, PI2 = Math.PI * 2, rnd = Math.random, abs = Math.abs, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const toLand = (W, x, y) => W.point(x, y), TUNE = [523, 587, 659, 784, 880, 1047, 1175, 1319];
  const ding = (W, i, v = 0.07) => W.voice([[TUNE[((i % 8) + 8) % 8], TUNE[((i % 8) + 8) % 8], 0, 0.22, 'triangle', v]]);
  // some of her prizes go on it, the ones that are out of sight first: they leave the path for as long as they are here (the one she plays with
  // takes them from the others when nobody else is left)
  function crew(W, me, n) { const at = W.at, hers = W.toy && W.mine[W.toy.id] === me, riding = (t) => hers && t.aboard !== me && (t.aboard.crew || []).includes(t); me.crew = (me.crew || []).filter((t) => W.live.includes(t) && t.aboard === me); const more = W.live.filter((t) => t.prize && (t.a || W.art[t.art]) && (!t.aboard || riding(t)) && !t.sea && !t.meet && !t.held && !t.car && !t.off && (t.path || t.orbit)).sort((a, b) => (a.aboard ? 1 : 0) - (b.aboard ? 1 : 0) || (b.newest ? 1 : 0) - (a.newest ? 1 : 0) || Math.hypot(b.x - at[0], b.z - at[1]) - Math.hypot(a.x - at[0], a.z - at[1])); const free = W.live.filter((t) => t.prize).length; while (me.crew.length < Math.min(n, Math.ceil(free / 4)) && more.length) { const t = more.shift(); if (t.aboard) t.aboard.crew = t.aboard.crew.filter((q) => q !== t); t.aboard = me; t.hidden = true; me.crew.push(t); } return me.crew; }
  function ashore(W, me) { (me.crew || []).forEach((t) => { if (t.aboard === me) { t.aboard = null; t.hidden = false; } }); me.crew = []; }
  // towards the finger, faster the farther it is; with no finger it stops by itself
  function steer(W, me, dt, top) { const f = me.finger; let wx = 0, wz = 0; if (f) { const s = W.screen(me.x, me.y || 0, me.z), g = W.point(f[0], f[1], 0), h = W.point(s.x, s.y, 0); if (g && h) { const dx = g.x - h.x, dz = g.z - h.z, d = Math.hypot(dx, dz), q = Math.min(1, Math.max(0, d - 0.8) / 7) * top; if (d > 0.01) { wx = (dx / d) * q; wz = (dz / d) * q; } } } const k = 1 - Math.exp(-dt * (f ? 3.2 : W.calm ? 60 : 1.5)); me.vx = mix(me.vx || 0, wx, k); me.vz = mix(me.vz || 0, wz, k); return Math.hypot(me.vx, me.vz); }

  const list = {
    // ---------- The lighthouse: its beam goes where her finger is, and whoever is in the light dances ----------
    lighthouse: { region: 'far', at: [41.4, -86.2], room: 3.4, dusk: true, see: (up) => [41.4, -86.2, up ? 17 : 16], view: (up) => (up ? [38.4, -84.8, 27] : [36.4, -84.4, 21]), own: 'lighthouse', put: () => [], site: () => [],
      tower: (W) => W.byPiece('lighthouse')[0],
      start(W, me) { me.to = [33.4, -77]; me.aim = [39.4, -83]; W.voice('far'); }, stop(W) { const t = this.tower(W); if (t) { t.aim = null; t.beam = W.now + 5000; } },
      down(W, me, x, y) { this.drag(W, me, x, y); W.voice('glow'); }, drag(W, me, x, y) { const g = W.point(x, y, 0); if (g) me.to = [g.x, g.z]; },
      up(W, me, x, y, ms, moved) { if (moved) return; const [a, b] = me.to; W.voice('party'); for (let i = 0; i < 8; i++) W.bit('spark', a + rnd() * 5 - 2.5, W.ground(a, b) + rnd() * 2, b + rnd() * 2 - 1, { vy: 2 + rnd() * 2, size: 1.4, ms: 1200 }); if (W.ground(a, b) < 0.2) W.sprout(a, b); },
      move(W, me, dt, on) {
        const t = this.tower(W); if (!on || !t || !me.aim) return; const q = W.calm ? 1 : Math.min(1, dt * 7); me.aim = me.aim.map((v, i) => v + (me.to[i] - v) * q); const [x, z] = me.aim; t.aim = [x, W.ground(x, z), z]; t.beam = W.now + 400;
        if (W.now < (me.next || 0)) return; me.next = W.now + 260; const who = W.live.filter((o) => (o.prize || o.animal || o.folk || o.gull) && !o.hidden && !o.meet && !(o.shone > W.now) && Math.hypot(o.x - x, (o.z - z) * 0.8) < 4.4).slice(0, 2); who.forEach((o) => { o.shone = W.now + 2600; o.wait = 1.6; o.busy = W.now + 1300; W.move(o, o.gull ? 'turn' : 'leap'); W.burst(o, 'note', 2, 0.9); ding(W, Math.floor(rnd() * 8)); }); if (!who.length && W.ground(x, z) < 0.05 && rnd() < 0.3) W.sprout(x + rnd() * 3 - 1.5, z + rnd() * 2 - 1);
      },
      hand: (W) => [26, W.ground(26, -58) + 1, -58, 'drag'] },

    // ---------- The little train ----------
    train: { region: 'poble', at: Land.RAILS.station, room: 4.4, view: () => [Land.RAILS.station[0] + 3.4, Land.RAILS.station[1] - 1, 21], own: 'train',
      put: () => [{ piece: 'station', x: Land.RAILS.station[0], z: Land.RAILS.station[1], near: true }],
      site: (W, stage) => [stage > 1 ? { piece: 'station', x: Land.RAILS.station[0], z: Land.RAILS.station[1], near: true } : { piece: 'sleepers', x: Land.RAILS.station[0] + 0.6, z: Land.RAILS.station[1] + 1, size: 1.3, flip: true }, { piece: 'sleepers', x: Land.RAILS.pile[0], z: Land.RAILS.pile[1] }] },

    // ---------- The big wheel: she pushes it, and it goes on by itself. Every cabin has its note, so the faster it goes the merrier it sounds ----------
    wheel: { region: 'salines', at: [7.6, 31.2], room: 6.4, tilt: 0.06, view: (up) => (up ? [7.6, 28.2, 15.5] : [7.6, 29.6, 17.5]),
      put: () => [{ piece: 'wheelbase', x: 7.6, z: 31.2, paint: true, box: { w: 11.4, h: 13 }, verb: 'toy' }],
      HUB: 7.4, R: 5.07,
      start(W, me) { crew(W, me, 8); if (!W.calm) me.w = (me.w || 0) + 0.9; },
      stop(W, me) { me.f = null; },
      hub(W) { return W.screen(29, W.ground(29, 50) + this.HUB, 50.1); },
      down(W, me, x, y) { const h = this.hub(W); me.f = Math.atan2(y - h.y, x - h.x); me.t = W.now; me.hold = true; me.was = me.w; me.w = 0; },
      drag(W, me, x, y) { const h = this.hub(W), a = Math.atan2(y - h.y, x - h.x); let d = a - me.f; if (d > Math.PI) d -= PI2; if (d < -Math.PI) d += PI2; if (Math.hypot(x - h.x, y - h.y) < 24) d = 0; me.f = a; me.a = (me.a || 0) + d; const dt = Math.max(8, W.now - me.t) / 1000; me.t = W.now; me.w = mix(me.w || 0, lim(d / dt, -9, 9), 0.4); me.pull = W.now; },
      up(W, me, x, y, ms, moved) {
        me.hold = false; if (moved) { if (W.now - me.pull > 120 || W.calm) me.w = 0; if (abs(me.w) > 2.4) W.voice('whirr'); return; }
        const h = this.hub(W); let best = -1, d = h.s * 1.7; for (let i = 0; i < 8; i++) { const p = this.cabin(W, me, i), s = W.screen(p[0], p[1] - 1.1, p[2]), e = Math.hypot(s.x - x, s.y - y); if (e < d) { d = e; best = i; } }
        me.w = W.calm ? 0 : (me.was || 0); if (best >= 0) { me.jump = [best, W.now]; ding(W, best, 0.12); const p = this.cabin(W, me, best); for (let i = 0; i < 7; i++) W.bit(i % 2 ? 'heart' : 'star', p[0], p[1] - 0.6, p[2] + 0.2, { vx: rnd() * 4 - 2, vy: 2 + rnd() * 3, g: 5, size: 1.1, ms: 1000 }); } else { W.voice('pop'); if (W.calm) me.a = (me.a || 0) + Math.PI / 4; else me.w = lim((me.was || 0) + (x < h.x ? -1 : 1) * 1.6, -9, 9); }
      },
      cabin(W, me, i) { const a = (me.a || 0) + i * PI2 / 8; return [29 + C(a) * this.R, W.ground(29, 50) + this.HUB - S(a) * this.R, 50.14]; },
      move(W, me, dt, on) {
        if (!me.crew || !me.crew.length || W.now > (me.look || 0)) { me.look = W.now + 4000; crew(W, me, 8); }
        if (!me.hold) { const idle = W.calm ? 0 : 0.16 * (me.w < 0 ? -1 : 1); me.w = idle + ((me.w || 0) - idle) * Math.exp(-dt * 0.42); me.a = (me.a || 0) + me.w * dt; }
        const step = Math.floor((me.a || 0) / (PI2 / 8)); if (step !== me.step) { me.step = step; if (on) ding(W, step, 0.05 + Math.min(0.05, abs(me.w) * 0.01)); }
        const fast = abs(me.w); me.fun = mix(me.fun || 0, fast > 3 ? 1 : 0, Math.min(1, dt * 2));
        if (fast > 3 && !W.calm && rnd() < dt * fast * 2.4) { const i = Math.floor(rnd() * 8), p = this.cabin(W, me, i); W.bit(['spark', 'star', 'heart', 'note'][i % 4], p[0], p[1] - 0.6, p[2], { vx: S(me.a + i) * -me.w * 0.7, vy: 1 + rnd() * 2, g: 4, size: 1.3, ms: 1300 }); }
        if (fast > 5 && W.now > (me.cheer || 0)) { me.cheer = W.now + 2600; W.voice('party'); }
      },
      paint(W, me, t) {
        const y = t.y, cy = y + this.HUB, a = me.a || 0, n = W.light.night, F = me.fun || 0, z = t.z; W.put('wheelbase', t.x, y, z, { shadow: 1 });
        W.put('wheelrim', t.x, cy, z + 0.06, { rot: -a, mid: true, shadow: 1, warm: 1, flash: F * 0.12 });
        for (let i = 0; i < 8; i++) { const [x, Y] = this.cabin(W, me, i), swing = W.calm ? 0 : lim((me.w || 0) * -0.07, -0.42, 0.42) + S(W.now / 700 + i) * 0.03, who = (me.crew || [])[i], j = me.jump && me.jump[0] === i ? Math.max(0, 1 - (W.now - me.jump[1]) / 900) : 0;
          if (who) { const w = W.art[who.art]; if (w) W.put(w, x - S(swing) * -1.5, Y - 2.3 + abs(S(W.now / 110)) * j * 1.1, z + 0.1 + i * 0.002, { size: 1.72 / w.h, rot: swing, warm: 1 }); }
          W.put(`cabin${i % 4}`, x, Y, z + 0.11 + i * 0.002, { mid: true, rot: swing, hang: 1.3, warm: 1 }); }
        if (n > 0.2 || F > 0.1) for (let i = 0; i < 24; i += W.few ? 3 : 1) { const b = a + i * PI2 / 24 + 0.13, k = Math.max(n, F) * (0.42 + 0.3 * S(W.now / (F > 0.3 ? 70 : 420) + i * 1.3) * (W.calm ? 0 : 1)); W.glow(t.x + C(b) * this.R, cy - S(b) * this.R, z + 0.2, 1.9 + F, [[1, 0.5, 0.7], [1, 0.84, 0.3], [0.4, 0.8, 1], [0.7, 0.5, 1]][i % 4], k); }
      },
      hand: (W) => [32.6, W.ground(29, 50) + 9.6, 50.6, 'drag'] },

    // ---------- The harbour of the fireworks: the evening comes, she touches the sky and a rocket goes there; with a line she writes with light ----------
    fireworks: { region: 'poble', at: [-34, 22], room: 4.6, sea: true, dusk: true, tilt: 0.2, see: (up) => [-34, 20.4, up ? 15 : 14], view: (up) => (up ? [-34, 14, 24] : [-34, 17, 20]),
      put: () => [{ piece: 'barge', x: -34, z: 22, sea: true, verb: 'toy', box: { w: 7.4, h: 4 } }],
      COLORS: [[1, 0.42, 0.55], [1, 0.82, 0.3], [0.4, 0.85, 1], [0.72, 0.52, 1], [0.5, 1, 0.55], [1, 0.6, 0.25], [1, 1, 0.92]],
      // each burst is a shape: k of how many (0…1) → [x, y], as far as 1
      SHAPES: [(k, i) => { const a = i * 2.39996, r = Math.sqrt(k); return [C(a) * r, S(a) * r]; }, (k) => { const a = k * PI2, s = S(a); return [s * s * s, (13 * C(a) - 5 * C(2 * a) - 2 * C(3 * a) - C(4 * a)) / 16]; }, (k) => { const q = k * 10, i = Math.floor(q), f = q - i, p = (j) => { const a = Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? 0.45 : 1; return [C(a) * r, S(a) * r]; }, A = p(i), B = p(i + 1); return [mix(A[0], B[0], f), mix(A[1], B[1], f)]; }, (k) => [C(k * PI2 * 3) * k, S(k * PI2 * 3) * k], (k, i) => { const a = k * PI2, r = i % 2 ? 1 : 0.55; return [C(a) * r, S(a) * r]; }, (k) => (k < 0.6 ? [C((k / 0.6) * PI2), S((k / 0.6) * PI2)] : k < 0.68 ? [-0.36, 0.3 + (k - 0.64) * 3] : k < 0.76 ? [0.36, 0.3 + (k - 0.72) * 3] : [C(Math.PI + ((k - 0.76) / 0.24) * Math.PI) * 0.6, S(Math.PI + ((k - 0.76) / 0.24) * Math.PI) * 0.55 - 0.05])],
      start(W, me) { me.fire = me.fire || []; me.n = me.n || 0; if (W.live.length) W.cheer({ x: -22, z: 3 }, 16, 6); W.after(W.calm ? 0 : 900, () => { if (W.toy === this) this.shoot(W, me, -34, 15, 1); }); },
      stop(W, me) { me.line = null; },
      sky(W, x, y) { const z = 19, a = W.screen(-34, 0, z), b = W.screen(-34, 1, z); return [-34 + (x - a.x) / a.s, Math.max(5, (y - a.y) / ((b.y - a.y) || -1)), z]; },
      shoot(W, me, x, y, big, shape, quick) {
        const n = me.n++, tube = (n % 5) - 2, x0 = -34 + tube * 0.8, rise = W.calm || quick ? 0 : 620 + y * 14, col = this.COLORS[n % 7], kind = shape == null ? n % this.SHAPES.length : shape;
        if (rise) { W.voice([[500, 1500, 0, rise / 1000, 'sine', 0.05]]); me.rockets = me.rockets || []; me.rockets.push({ x0, x, y, t0: W.now, ms: rise }); const b = W.live.find((t) => t.piece === 'barge'); if (b) { W.move(b, 'squash'); W.bit('smoke', x0, 3.2, 22.2, { vy: 1, size: 0.8, grow: 1.5, ms: 900 }); } }
        W.after(rise, () => this.burst(W, me, x, y, big, kind, col));
      },
      burst(W, me, x, y, big, kind, col) {
        const N = Math.round((kind === 0 ? 46 : 38) * (W.few ? 0.6 : 1) * Math.min(1.3, big)), R = 4.6 * big; me.fire.push({ x, y, R, N, t0: W.now, ms: 2300 + big * 500, col, col2: this.COLORS[(this.COLORS.indexOf(col) + 2) % 7], pts: Array.from({ length: N }, (_, i) => this.SHAPES[kind]((i + 0.5) / N, i)) }); this.keep(me); if (me.fire.length > (W.few ? 4 : 7)) me.fire.shift();
        W.voice([[120, 45, 0, 0.5, 'sine', 0.2 * Math.min(1.3, big)], [900, 300, 0.05, 0.12, 'square', 0.02], [1400, 500, 0.35, 0.1, 'square', 0.012], [1200, 500, 0.5, 0.1, 'square', 0.01]]); W.cheer({ x: -22, z: 3 }, 18, 5);
      },
      keep(me) { me.last = [...(me.last || []), me.fire[me.fire.length - 1]].slice(-3); },
      down(W, me, x, y) { me.line = [this.sky(W, x, y)]; me.held = W.now; me.finger = [x, y]; },
      drag(W, me, x, y) { const p = this.sky(W, x, y), q = me.line && me.line[me.line.length - 1]; me.finger = [x, y]; if (q && Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.55 && me.line.length < 90) { me.line.push(p); if (me.line.length % 4 === 0) ding(W, Math.round(p[1] / 2.4), 0.05); } },
      up(W, me, x, y, ms, moved) {
        const line = me.line || []; me.line = null; me.finger = null;
        if (!moved || line.length < 5) { const p = this.sky(W, x, y); this.shoot(W, me, p[0], p[1], 0.8 + Math.min(1.1, ms / 900)); return; }
        // what she has drawn stays written in the sky, and then it goes off from one end to the other
        const col = this.COLORS[me.n++ % 7]; me.fire.push({ draw: line, t0: W.now, ms: 3400, col, col2: [1, 1, 0.9] }); this.keep(me); W.voice('glow'); const k = Math.max(4, Math.floor(line.length / 5)); if (!W.calm) for (let i = 0; i < line.length; i += k) W.after(1300 + i * 26, () => this.shoot(W, me, line[i][0], line[i][1], 0.42, 4, true));
      },
      move(W, me) { if (me.line && me.finger && !W.calm && rnd() < 0.5) { const p = me.line[me.line.length - 1]; W.bit('spark', p[0], p[1], p[2] + 0.1, { vx: rnd() * 3 - 1.5, vy: rnd() * 2, g: 6, size: 1.1, ms: 600 }); } },
      // 📷: the last three she sent up, wide open, also when they have just gone out; → puts everything back
      pose(W, me) {
        const were = me.fire, all = (me.last || []).filter((b) => W.now - b.t0 < 15000), times = all.map((b) => b.t0);
        all.forEach((b) => { const k = (W.now - b.t0) / b.ms; if (k < 0.2 || k > 0.45) b.t0 = W.now - b.ms * 0.3; }); me.fire = [...(were || []).filter((b) => !all.includes(b)), ...all];
        return () => { all.forEach((b, i) => { b.t0 = times[i]; }); me.fire = were; };
      },
      busy: (me) => !!((me.fire && me.fire.length) || (me.rockets && me.rockets.length)),
      over(W, me) { // over everything: the light is added to what there is
        const now = W.now; me.rockets = (me.rockets || []).filter((r) => { const k = (now - r.t0) / r.ms; if (k >= 1) return false; const e = 1 - (1 - k) * (1 - k), x = mix(r.x0, r.x, e), y = mix(3, r.y, e); W.put('rocket', x, y, 19.4, { mid: true, rot: -Math.atan2(r.x - r.x0, r.y) * 0.8 }); W.glow(x, y - 0.8, 19.4, 2.4, [1, 0.7, 0.3], 0.9); if (rnd() < 0.7) W.bit('spark', x, y - 1, 19.3, { vx: rnd() - 0.5, vy: -1, size: 0.9, ms: 600 }); return true; });
        me.fire = (me.fire || []).filter((b) => { const k = (now - b.t0) / b.ms; if (k >= 1) return false; const out = W.calm ? 1 : 1 - Math.pow(1 - Math.min(1, k * 2.4), 3), al = 1 - ss(0.55, 1, k), fall = W.calm ? 0 : k * k * 2.6;
          if (b.draw) { b.draw.forEach((p, i) => W.glow(p[0], p[1] - (k > 0.6 ? fall * 0.5 : 0), 19, 1.7 + (W.calm ? 0 : 0.5 * S(now / 70 + i * 2)), i % 3 ? b.col : b.col2, al)); return true; }
          if (k < 0.16) W.glow(b.x, b.y, 18.9, b.R * 4 * (1 - k * 5), [1, 0.95, 0.8], W.calm ? 0.25 : 0.55);
          b.pts.forEach((p, i) => { const x = b.x + p[0] * b.R * out, y = b.y + p[1] * b.R * out - fall, w = W.calm ? 1 : k > 0.45 ? 0.5 + 0.5 * S(now / 45 + i * 7) : 1; W.glow(x, y, 19, 1.5 + (1 - k) * 0.7, i % 4 ? b.col : b.col2, al * w); if (!W.few && k < 0.5 && !W.calm) W.glow(b.x + p[0] * b.R * out * 0.86, b.y + p[1] * b.R * out * 0.86 - fall * 0.7, 19, 0.9, b.col, al * 0.6); });
          this.water(W, b, al * Math.min(1, k * 8)); return true; });
        if (me.line) me.line.forEach((p, i) => W.glow(p[0], p[1], p[2], 1.8, i % 3 ? this.COLORS[me.n % 7] : [1, 1, 0.9], 0.95));
      },
      // …and in the water: a path of broken glints that comes towards her, each on its own wave; it is brightest in the middle and is gone at every end
      water(W, b, al) {
        const n = W.few ? 12 : 22; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, z = 21.6 + q * q * 13 + q * 3, wide = S(q * Math.PI), side = S(i * 12.9 + b.R) * (0.5 + q), roll = W.calm ? 0 : S(W.now / 520 + i * 1.7 + b.x), blink = W.calm ? 0.75 : 0.55 + 0.45 * S(W.now / 210 + i * 2.6);
          W.glow(b.x + side * b.R * 0.42 + roll * 0.35, 0.5, z, b.R * (0.4 + wide * 0.95) * (1 + roll * 0.14), i % 3 ? b.col : b.col2, al * blink * (0.2 + wide * 0.8), 0.95); }
      },
      hand: () => [-30.5, 14, 19, 'tap'] },

    // ---------- The balloon that is an orange: it goes where her finger is, and a tap throws down something nice ----------
    balloon: { region: 'poble', at: Toys.ROOMS.balloon.slice(0, 2), room: 4, tilt: -0.12, see(up, me) { return [me.x == null ? this.at[0] : me.x, (me.x == null ? this.at[1] : me.z) - 3.4, up ? 18 : 17]; }, view(up) { return [this.at[0], this.at[1] - (up ? 3 : 3.4), up ? 22 : 19]; },
      put() { const [x, z] = this.at; return [{ piece: 'mast', x, z }, { piece: 'orangeballoon', x, z, live: true, paint: true, mid: true, box: { w: 6.4, h: 9.4 }, verb: 'toy' }]; },
      GIFTS: [['petal', 16], ['star', 9], ['gifts', 4], ['heart', 9], ['flake', 16], ['confetti', 18]],
      home(W, me) { [me.x, me.z] = this.at; me.y = W.ground(...this.at) + 6.2; },
      start(W, me) { if (me.x == null) this.home(W, me); crew(W, me, 2); me.fly = true; W.voice([[200, 420, 0, 0.8, 'triangle', 0.06]]); },
      stop(W, me) { me.finger = null; me.fly = false; },
      down(W, me, x, y) { me.finger = [x, y]; }, drag(W, me, x, y) { me.finger = [x, y]; },
      up(W, me, x, y, ms, moved) { me.finger = null; if (!moved && ms < 320) this.throw(W, me); },
      throw(W, me) {
        me.n = (me.n || 0) + 1; const [piece, n] = this.GIFTS[me.n % this.GIFTS.length], x = me.x, z = me.z + 0.4; me.kick = W.now; W.voice([[880, 440, 0, 0.3, 'sine', 0.08]]);
        for (let i = 0; i < n; i++) W.after(i * 34, () => W.bit(piece, x + rnd() * 2 - 1, me.y - 5, z, { vx: rnd() * 5 - 2.5, vy: 0.6 + rnd(), vz: rnd() * 1.6 - 0.8, g: piece === 'gifts' ? 9 : 5, bounce: 0.3, vr: rnd() * 5 - 2.5, size: piece === 'gifts' ? 0.5 : 1.2, ms: 3000 }));
        W.after(1100, () => { let any = 0; W.live.filter((t) => (t.prize || t.folk || t.animal) && !t.hidden && !t.meet && Math.hypot(t.x - x, t.z - z) < 7).slice(0, 9).forEach((t, i) => W.after(i * 90, () => { t.busy = W.now + 1500; t.wait = 1.4; W.move(t, i % 2 ? 'leap' : 'hop'); if (i < 4) W.burst(t, 'heart', 2, 0.9); if (!any++) W.voice('hello'); })); for (let i = 0; i < 3; i++) if (W.ground(x, z) > 0.4) W.sprout(x + rnd() * 6 - 3, z + rnd() * 3 - 1.5); else if (!i) W.sprout(x, z); });
      },
      move(W, me, dt, on) {
        if (me.x == null) this.home(W, me); const top = steer(W, me, dt, 8.5); if (on) me.gone = W.now;
        if (!on && !W.calm && W.now - (me.gone || -1e9) > 9000) { const [x, z] = this.at; me.vx += lim((x - me.x) * 0.3, -5, 5) * dt; me.vz += lim((z - me.z) * 0.3, -5, 5) * dt; me.x += lim(x - me.x, -1, 1) * dt * 3; me.z += lim(z - me.z, -1, 1) * dt * 3; }   // left alone, it goes back home
        me.x = lim(me.x + me.vx * dt, -72, 72); me.z = lim(me.z + me.vz * dt, -88, 84); const back = Math.hypot(me.x - this.at[0], me.z - this.at[1]) < 3 && !on, high = Math.max(W.ground(me.x, me.z), W.ground(me.x, me.z - 4), W.ground(me.x + me.vx * 0.5, me.z + me.vz * 0.5)) + (back ? 6.2 : 9.6); me.y += (high - me.y) * Math.min(1, dt * 1.6); me.lean = mix(me.lean || 0, lim(me.vx * -0.035, -0.3, 0.3), Math.min(1, dt * 4)); me.speed = top;
        const t = me.t; if (t) { t.x = me.x; t.y = me.y; t.z = me.z; } if (on && me.finger && top > 2 && !W.calm && rnd() < dt * 5) W.bit('spark', me.x - me.vx * 0.1, me.y - 4 + rnd() * 2, me.z - 0.2, { size: 1, ms: 800 });
      },
      paint(W, me, t) {
        const bob = W.calm ? 0 : S(W.now / 900) * 0.25, y = me.y + bob, r = me.lean || 0, k = W.now - (me.kick || -1e9) < 500 ? S((W.now - me.kick) / 500 * Math.PI) * 0.1 : 0, px = me.x + S(r) * 4.1, py = y - C(r) * 4.1, n = W.light.night;
        W.put('orangeballoon', me.x, y, t.z, { mid: true, rot: r, sq: k, shadow: 1, warm: n }); (me.crew || []).forEach((q, i) => { const a = W.art[q.art]; if (a) W.put(a, px + (i ? 0.62 : -0.62), py - 0.2 + (W.calm ? 0 : abs(S(W.now / 300 + i * 2)) * 0.12), t.z + 0.02, { size: 1.9 / a.h, rot: r, flip: !!i, warm: n }); }); W.put('orangebasket', px, py, t.z + 0.04, { mid: true, rot: r, warm: n }); if (n > 0.2) W.glow(me.x, y - 1.6, t.z + 0.1, 8, [1, 0.62, 0.22], 0.5 * n);
      },
      eye: (W, me, up) => (up ? [me.x, me.z - 4.6, 29] : [me.x, me.z - 4.2, 25]),
      hand: (W, me) => [me.x + 6, W.ground(me.x + 6, me.z + 4) + 1, me.z + 4, 'drag'] },

    // ---------- The submarine: it dives, and a window in the sea goes with it: under every bit of the sea of the island there is something ----------
    submarine: { region: 'cabrera', at: [-8, 72], room: 5, sea: true, tilt: -0.34, see: (up, me) => [me.x == null ? -8 : me.x, (me.x == null ? 72 : me.z) - 1.4, 14], view: (up) => (up ? [-8, 71, 20] : [-8, 70.6, 18]),
      put: () => [{ piece: 'subpier', x: -12.4, z: 70.4, sea: true }, { piece: 'submarine', x: -8, z: 72, live: true, sea: true, paint: true, mid: true, box: { w: 6, h: 4.6 }, verb: 'toy' }],
      BOTTOM: [['coral', 5], ['coral2', 4], ['weed', 7], ['seastar', 3], ['amphora', 2], ['jelly', 2]], FISH: ['peix0', 'peix1', 'peix2'],
      // what is only in one place: the wrecks, the octopus, the turtles and the five chests, all round the island
      ONLY: [['wreck', -40, 56], ['octopus', -38, 62], ['wreck', 66, 14], ['octopus', -2, 64], ['octopus', 58, 34], ['octopus', -56, -44], ['turtle', -26, 70], ['turtle', 70, 2], ['turtle', -66, -28], ['turtle', 48, -56], ['chest', 16, 88], ['chest', 44, 72], ['chest', 40, -50], ['chest', -34, 36], ['chest', 8, -88], ['chest', -42, -62]],
      deep(W, x, z) { return W.coast(x, z) < -3.4; },
      start(W, me) { if (me.x == null) { me.x = -8; me.z = 72; } crew(W, me, 1); me.dive = true; W.voice([[600, 160, 0, 0.8, 'sine', 0.12], [220, 200, 0.7, 0.5, 'sine', 0.08]]); W.ring(me.x, me.z); if (!W.calm) for (let i = 0; i < 16; i++) W.bit('bubble', me.x + rnd() * 5 - 2.5, 0.2, me.z + 0.4, { vx: rnd() * 3 - 1.5, vy: 2 + rnd() * 3, g: 4, size: 0.7 + rnd() * 0.8, ms: 1300 }); },
      stop(W, me) { me.finger = null; me.dive = false; W.voice([[200, 600, 0, 0.5, 'sine', 0.1]]); },
      down(W, me, x, y) { me.finger = [x, y]; }, drag(W, me, x, y) { me.finger = [x, y]; },
      up(W, me, x, y, ms, moved) { me.finger = null; if (moved || ms > 340) return; const q = (me.near || []).map((n) => { const s = W.screen(n.X, n.Y + (n.p.mid ? 0 : n.p.box[1] / 60), n.Z); return [Math.hypot(s.x - x, s.y - y) / s.s, n]; }).sort((a, b) => a[0] - b[0])[0]; if (q && q[0] < 2.4) this.touch(W, me, q[1]); else this.sonar(W, me); },
      sonar(W, me) { me.ping = W.now; W.voice([[880, 860, 0, 0.7, 'sine', 0.12], [880, 860, 0.35, 0.7, 'sine', 0.05]]); (me.near || []).forEach((n) => { n.hop = W.now + Math.hypot(n.X - me.x, n.Z - me.z) * 70; }); },
      touch(W, me, n) {
        n.hop = W.now; const at = (piece, k, o) => { for (let i = 0; i < k; i++) W.bit(piece, n.X + rnd() * 2 - 1, n.Y + 1 + rnd(), n.Z + 0.3, { vx: rnd() * 4 - 2, vy: 1.4 + rnd() * 3, g: 0, size: 0.7 + rnd() * 0.8, ms: 1400 + rnd() * 700, ...o }); };
        if (n.piece === 'chest') { const first = !me.found.has(n.id); me.found.add(n.id); W.voice(first ? 'party' : 'glow'); at('star', 12, { g: 6, vy: 6, size: 1.4 }); at('spark', 8); return; }
        if (n.piece === 'octopus') { W.voice([[300, 120, 0, 0.3, 'sine', 0.12], [120, 380, 0.3, 0.3, 'sine', 0.1]]); at('smoke', 9, { size: 1.1, grow: 1.4, alpha: 0.55 }); n.ink = W.now; return; }
        if (n.piece === 'wreck' || n.piece === 'weed' || n.piece === 'amphora') { W.voice('pop'); at('bubble', 9); if (n.piece !== 'weed') { W.voice('whale'); n.peep = W.now; } return; }
        if (n.p.swims) { n.love = W.now + 9000; W.voice('hello'); at('heart', 4); return; }   // a fish that is touched comes along
        W.voice('glow'); at('spark', 8); n.lit = W.now + 4000;
      },
      // what there is under this bit of the sea: always the same in the same place, and nothing to keep
      look(W, me) {
        const R = me.r + 3, D = 5.2, out = [], kinds = this.BOTTOM, sum = kinds.reduce((n, k) => n + k[1], 0); if (me.at && Math.hypot(me.at[0] - me.x, me.at[1] - me.z) < 0.7 && me.at[2] === Math.round(R)) return; me.at = [me.x, me.z, Math.round(R)]; const old = me.all || (me.all = new Map());
        const one = (id, piece, x, z, more) => { let n = old.get(id); if (!n) { n = { id, piece, x, z, X: x, Y: 0, Z: z, p: Pieces.box[piece], ph: hash(id) % 63 / 10, ...more }; old.set(id, n); } out.push(n); };
        for (let i = Math.floor((me.x - R) / D); i <= (me.x + R) / D; i++) for (let j = Math.floor((me.z - R) / D); j <= (me.z + R) / D; j++) { const h = hash(`${i},${j}`), x = (i + 0.2 + (h % 60) / 100) * D, z = (j + 0.2 + (Math.floor(h / 60) % 60) / 100) * D; if (W.coast(x, z) > -3) continue; if (this.ONLY.some((o) => Math.hypot(o[1] - x, o[2] - z) < 4.6)) continue; let k = h % sum; const b = kinds.find((q) => (k -= q[1]) < 0); one(`${i},${j}`, b[0], x, z, { size: 0.85 + (h % 9) * 0.05, flip: h % 2 === 0 }); if (h % 5 < 2) for (let q = 0; q < 1 + (h % 3); q++) one(`f${i},${j},${q}`, this.FISH[Math.floor(h / 8) % 3], x + 1.6 + q * 1.7, z - 1.4 + (q % 2) * 0.9, { size: 0.62 + (q % 2) * 0.12, up: 1.8 + (h % 4) * 0.7 }); }
        this.ONLY.forEach(([piece, x, z], i) => { if (Math.hypot(x - me.x, z - me.z) < R + 3) one(`o${i}`, piece, x, z, { up: Pieces.box[piece].swims ? 1.6 : 0 }); }); me.near = out;
      },
      move(W, me, dt, on) {
        if (me.x == null) { me.x = -8; me.z = 72; } me.found = me.found || new Set(); me.r = mix(me.r || 0, on ? (W.upright ? 9.4 : 10) : 0, W.calm ? 1 : Math.min(1, dt * 2.6)); if (me.r < 0.05) me.r = 0; const top = steer(W, me, dt, 9.5); me.speed = top;
        const free = (x, z) => W.coast(x, z) < -2.2 && abs(x) < 75 && z > -92 && z < 92, x = me.x + me.vx * dt, z = me.z + me.vz * dt; if (free(x, z)) { me.x = x; me.z = z; } else if (free(x, me.z)) { me.x = x; me.vz *= 0.5; } else if (free(me.x, z)) { me.z = z; me.vx *= 0.5; } else { me.vx = me.vz = 0; }   // along the shore it slides
        if (abs(me.vx) > 0.5) me.flip = me.vx < 0; if (me.r) this.look(W, me); else me.near = null; const t = me.t; if (t) { t.x = me.x; t.z = me.z; t.y = 0; } W.dive = me.r ? [me.x, me.z, me.r] : null;
        if (on && !W.calm && rnd() < dt * (1 + top)) W.bit('bubble', me.x + (me.flip ? 2.6 : -2.6), me.y0 || 1.6, me.z + 0.1, { vx: (me.flip ? 1 : -1) * rnd(), vy: 1.3 + rnd(), size: 0.4 + rnd() * 0.6, ms: 1500 });
        for (const n of me.near || []) { const s = W.now / 1000 + n.ph; if (n.p.swims) { const love = n.love > W.now, r = n.piece === 'turtle' ? 2.6 : 1.5, wx = love ? me.x + C(s * 1.4 + n.ph) * 3.4 : n.x + (W.calm ? 0 : S(s * 0.55) * r), wz = love ? me.z + S(s * 1.4 + n.ph) * 1.6 : n.z + (W.calm ? 0 : C(s * 0.4) * 0.5), q = Math.min(1, dt * (love ? 2.4 : 4)); if (abs(wx - n.X) > 0.02) n.flip = n.piece === 'turtle' ? wx < n.X : wx > n.X; n.X += (wx - n.X) * q; n.Z += (wz - n.Z) * q; n.Y = (n.up || 2) + (W.calm ? 0 : S(s * 1.3) * 0.25); } }
      },
      paint(W, me, t) { // on the water it floats; with the window open everything stands on the bottom, and it goes over it
        const now = W.now, deep = ss(0, 6, me.r || 0), night = W.light.night, y = mix(1.35, 2.7, deep) + (W.calm ? 0 : S(now / 700) * 0.18), lean = lim((me.vz || 0) * 0.02, -0.16, 0.16) * (me.flip ? -1 : 1); me.y0 = y;
        const blue = { r: mix(0.8, 0.62, night), g: mix(0.95, 0.8, night), b: 1.12, warm: 0 };
        if (me.ping && now - me.ping < 1500) for (const q of [0, 260]) { const k = (now - me.ping - q) / 1200; if (k > 0 && k < 1) W.put('ring', me.x, 0.2, me.z, { mid: true, size: 1 + k * me.r * 0.62, alpha: 1 - k }); }
        const all = (me.near || []).map((n) => ({ z: n.Z, n })).concat({ z: me.z, sub: true }).sort((a, b) => a.z - b.z);
        for (const { n, sub } of all) {
          if (sub) { const who = (me.crew || [])[0], a = who && W.art[who.art], fl = me.flip ? 1 : -1; if (deep > 0.1) W.glow(me.x - fl * 4.4, y - 0.4, me.z + 0.04, 7, [1, 0.9, 0.5], 0.5 * deep); if (a) W.put(a, me.x + fl * 0.2, y + 0.42, me.z + 0.04, { size: 1.42 / a.h, flip: !me.flip, rot: lean }); W.put('submarine', me.x, y, me.z + 0.06, { mid: true, flip: me.flip, rot: lean, warm: night * 0.6 }); continue; }
          const d = Math.hypot(n.X - me.x, (n.Z - me.z) * 1.12), k = ss(me.r + 0.2, me.r - 1.6, d); if (k < 0.02) continue; const q = (now - (n.hop || 0)) / 700, hop = q > 0 && q < 1 ? S(q * PI2) * (1 - q) : 0, open = n.piece === 'chest' && me.found.has(n.id), warm = n.lit > now || open;
          W.put(open ? 'chestopen' : n.piece, n.X, n.Y + (n.p.mid ? 0 : Math.max(0, hop) * 0.8), n.Z, { size: (n.size || 1) * (0.55 + 0.45 * k), alpha: k, flip: n.flip, mid: !!n.p.mid, sq: n.p.mid ? hop * 0.2 : -hop * 0.16, rot: n.p.mid && !W.calm ? S(now / 300 + n.ph) * 0.05 + hop * 0.5 : 0, sway: n.p.sway ? 2 : 0, ...(warm ? { r: 1.15, g: 1.1, b: 1 } : n.ink && now - n.ink < 2600 ? { r: 0.7, g: 0.6, b: 1.5 } : blue) });
          if (n.p.lamps || warm) W.glow(n.X, n.Y + 1, n.Z + 0.05, warm ? 7 : 4, warm ? [1, 0.8, 0.4] : [0.8, 0.6, 1], (warm ? 0.5 : 0.4) * k); if (n.peep && now - n.peep < 2400) { const u = S(((now - n.peep) / 2400) * Math.PI); W.put('peix0', n.X, 1.6 + u * 2.4, n.Z + 0.1, { mid: true, size: 0.6 * u, rot: 1.2 }); }
        }
      },
      eye: (W, me, up) => (up ? [me.x, me.z + 1, 20] : [me.x, me.z + 0.4, 20]),
      hand: (W, me) => [me.x + 5, 1, me.z + 1, 'drag'] },

    // ---------- The whale: her finger sings (the higher, the higher), the whale comes, and sings the same song back ----------
    whale: { region: 'poble', at: [-47, 42], room: 5, sea: true, see: (up, me) => [me.x == null ? -50 : me.x, (me.x == null ? 50 : me.z) - 1.6, 17], view: (up) => (up ? [-48, 47, 24] : [-48, 48, 21]),
      put: () => [{ piece: 'shell', x: -45, z: 42, sea: true, verb: 'toy' }, { piece: 'whale', x: -50, z: 50, live: true, sea: true, paint: true, box: { w: 10, h: 6.2 }, verb: 'toy' }],
      SCALE: [262, 294, 330, 392, 440, 523, 587, 659, 784, 880], HOME: [-50, 50],
      pitch(y) { const h = (this.tall || 640); return lim(Math.round((1 - (y / h - 0.16) / 0.62) * 9), 0, 9); },
      sing(W, me, i, low) { const h = this.SCALE[i] * (low ? 0.5 : 1); W.voice(low ? [[h * 0.94, h, 0, 0.42, 'sine', 0.2], [h * 2, h * 2, 0.04, 0.3, 'sine', 0.035]] : [[h, h, 0, 0.34, 'triangle', 0.12]]); },
      start(W, me) { if (me.x == null) [me.x, me.z] = this.HOME; crew(W, me, 2); this.tall = W.tall(); me.on = W.now; W.voice('whale'); me.leapAt = W.now + 300; me.high = 2.4; },
      stop(W, me) { me.finger = null; me.song = null; me.back = null; me.to = null; },
      down(W, me, x, y) { me.finger = [x, y]; me.back = null; me.song = [[this.pitch(y), W.now]]; me.i = me.song[0][0]; this.sing(W, me, me.i); this.show(W, x, y); me.to = null; },
      drag(W, me, x, y) { me.finger = [x, y]; const i = this.pitch(y); if (me.song && i !== me.i && me.song.length < 24) { me.i = i; me.song.push([i, W.now]); this.sing(W, me, i); this.show(W, x, y); } },
      show(W, x, y) { const g = W.point(x, y, 0); if (g) { W.bit('note', g.x, g.y + 0.8, g.z, { vx: rnd() - 0.5, vy: 2, size: 1.7, ms: 1300 }); if (W.coast(g.x, g.z) < 0) W.ring(g.x, g.z); } },
      up(W, me, x, y, ms, moved) {
        const g = W.point(x, y, 0), song = me.song; me.finger = null; me.song = null; const s = W.screen(me.x, 2, me.z);
        if (!moved && Math.hypot(s.x - x, s.y - y) < 3.4 * s.s) { me.high = 3.4; me.leapAt = W.now; W.voice('whale'); return; }   // a pat, and she jumps with whoever is on her back
        if (g) me.to = [g.x, g.z, W.now]; if (song && song.length) me.back = { song, i: 0, t: W.now + 420 };
      },
      move(W, me, dt, on) {
        if (me.x == null) [me.x, me.z] = this.HOME; const now = W.now, was = me.x;
        if (me.finger) steer(W, me, dt, 7); else { const to = on && me.to ? me.to : on ? null : [this.HOME[0] + (W.calm ? 0 : S(now / 5200) * 5), this.HOME[1] + (W.calm ? 0 : C(now / 5200) * 2.4)], k = 1 - Math.exp(-dt * 2); let wx = 0, wz = 0; if (to) { const dx = to[0] - me.x, dz = to[1] - me.z, d = Math.hypot(dx, dz), q = Math.min(on ? 6 : 2.4, d * 1.2); if (d > 0.3) { wx = dx / d * q; wz = dz / d * q; } } me.vx = mix(me.vx || 0, wx, k); me.vz = mix(me.vz || 0, wz, k); }
        const free = (x, z) => W.coast(x, z) < -2.6 && abs(x) < 75 && z > -90 && z < 90, x = me.x + me.vx * dt, z = me.z + me.vz * dt; if (free(x, me.z)) me.x = x; if (free(me.x, z)) me.z = z; if (abs(me.vx) > 0.4) me.flip = me.vx > 0; else if (abs(me.x - was) > 0.02) me.flip = me.x > was;
        const t = me.t; if (t) { t.x = me.x; t.z = me.z; t.y = 0; } if (on && Math.hypot(me.vx, me.vz) > 2 && !W.calm && rnd() < dt * 5) W.bit('drop', me.x + (me.flip ? -3 : 3), 0.3, me.z + 0.2, { vx: rnd() * 2 - 1, vy: 2 + rnd() * 2, g: 9, size: 1, ms: 700 });
        // she sings it back, at the same pace, an octave lower; and at the end she jumps, as high as the last note
        const b = me.back; if (b && now >= b.t) { const [i, at] = b.song[b.i], next = b.song[b.i + 1]; this.sing(W, me, i, true); me.mouth = now; me.lean = (i - 4) * 0.035; W.bit(b.i % 2 ? 'note' : 'heart', me.x + (me.flip ? 2.6 : -2.6), 3.4 + i * 0.22, me.z + 0.3, { vx: (me.flip ? 1 : -1) * (0.6 + rnd()), vy: 1.8, size: 1.8, ms: 1700 }); if (t) W.spout(t, 3 + i, 6); b.i++; if (next) b.t = now + lim(next[1] - at, 150, 700); else { me.back = null; me.high = 1.8 + i * 0.42; me.leapAt = now + 650; } }
        if (me.leapAt && now >= me.leapAt) { const k = (now - me.leapAt) / this.air(me); if (!me.up) { me.up = 1; W.voice('splash'); W.ring(me.x, me.z); } if (k >= 1 || W.calm) { me.leapAt = 0; me.up = 0; W.voice('splash'); if (t) { W.burst(t, 'drop', W.few ? 14 : 26, 0.15, 1.5); W.ring(me.x, me.z); } W.cheer({ x: me.x + 14, z: me.z + 14 }, 14, 4); } }
        if (!on && !W.calm && now > (me.blow || 0)) { me.blow = now + 9000; if (t && W.v < 60) W.spout(t, 6); }
      },
      air: (me) => 760 + me.high * 190,
      paint(W, me, t) {
        const now = W.now, k = me.leapAt && now > me.leapAt && !W.calm ? Math.min(1, (now - me.leapAt) / this.air(me)) : 0, y = -0.5 + (W.calm ? 0 : S(now / 800) * 0.14) + S(k * Math.PI) * (me.high || 0) * 1.5, sing = lim(1 - (now - (me.mouth || -1e9)) / 420, 0, 1), side = me.flip ? 1 : -1, rot = side * (k ? (0.5 - k) * -1.1 : 0) - side * (me.back ? me.lean || 0 : 0), warm = W.light.night * 0.5, z = t.z;
        W.put('whale', me.x, y, z, { size: 2, flip: me.flip, rot, sq: -sing * 0.09 + (k ? -0.05 : 0), warm });
        (me.crew || []).forEach((q, i) => { const a = W.art[q.art]; if (a) W.put(a, me.x + side * -1 * (i * 1.6 - 0.2) + S(rot) * -2.4, y + 4.1 - i * 0.15 + (k ? S(k * Math.PI) * 1.1 : 0) + (W.calm ? 0 : abs(S(now / 260 + i * 2)) * (me.back ? 0.4 : 0.12)), z + 0.05 - i * 0.02, { size: 2 / a.h, flip: me.flip, rot: rot * 0.6, warm }); });
        if (me.finger && !W.calm) W.glow(me.x, y + 1.6, z - 0.05, 9, [0.6, 0.9, 1], 0.25);
      },
      eye: (W, me, up) => (up ? [me.x + 1, me.z - 3, 23] : [me.x, me.z - 3, 21]),
      busy: (me) => !!(me.back || me.leapAt),
      hand: (W, me) => [me.x + 4, 5, me.z, 'drag'] },

    // ---------- The cable car: she pulls it up the mountain, and whoever was in it comes down by the slope, each time in a different way ----------
    cable: { region: 'serra', at: [7.8, -59.8], room: 4.4, tilt: 0.05, view: (up) => [7.8, -61, up ? 15 : 14], front(W, me) { const p = me.look || this.A; return [p[0], p.length > 2 ? p[2] : p[1], 9]; },
      A: [7.8, -60.1], B: [-13.6, -55.4],
      // a point of the cable, k: 0 down, 1 up
      rope(W, k) { const { A, B } = this, a = W.ground(...A) + 4.5, b = W.ground(...B) + 2.7; return [mix(A[0], B[0], k), mix(a, b, k) - S(k * Math.PI) * 0.9, mix(A[1], B[1], k)]; },
      put(W, me) { const [px, , pz] = this.rope(W, 0.5), segs = [...Array(8)].map((_, i) => { const [x, , z] = this.rope(W, (i + 0.5) / 8); return { piece: 'pylon', x, z, paint: true, seg: i, box: { w: 0.1, h: 0.1 }, ghost: true }; }); return [{ piece: 'cablebase', x: this.A[0], z: this.A[1] - 0.05, verb: 'toy' }, { piece: 'cabletop', x: this.B[0], z: this.B[1] - 0.05, verb: 'toy' }, { piece: 'pylon', x: px, z: pz - 0.05, size: (this.rope(W, 0.5)[1] - W.ground(px, pz)) / 6.7, verb: 'toy' }, ...segs, { piece: 'cablecar', x: this.A[0], z: this.A[1], live: true, paint: true, mid: true, box: { w: 3.8, h: 4 }, verb: 'toy' }]; },
      start(W, me) { me.k = me.k || 0; if (!(me.down || []).length) crew(W, me, 3); me.motor = null; W.voice([[659, 659, 0, 0.3, 'sine', 0.12], [523, 523, 0.24, 0.5, 'sine', 0.12]]); }, stop(W, me) { me.finger = null; },
      down(W, me, x, y) { me.finger = [x, y]; me.motor = null; }, drag(W, me, x, y) { me.finger = [x, y]; },
      up(W, me, x, y, ms, moved) { me.finger = null; if (!moved) { me.motor = me.k > 0.5 ? 0 : 1; W.voice('pop'); } },   // a tap: it goes to the other end by itself
      along(W, f) { const a = W.screen(...this.rope(W, 0)), b = W.screen(...this.rope(W, 1)), dx = b.x - a.x, dy = b.y - a.y; return lim(((f[0] - a.x) * dx + (f[1] - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); },
      WAYS: ['sled', 'snowball', 'roll', 'umbrella'],
      off(W, me) { // they get off at the top, and down they go
        const n = (me.n = (me.n || 0) + 1), way = this.WAYS[(n - 1) % 4]; me.down = (me.crew || []).map((t, i) => ({ t, way, t0: W.now + 500 + i * 620, ph: i })); me.crew = []; W.voice('bell'); for (let i = 0; i < 10; i++) W.bit('star', this.B[0] + rnd() * 3 - 1.5, W.ground(...this.B) + 3, this.B[1] + 0.4, { vx: rnd() * 6 - 3, vy: 3 + rnd() * 4, g: 8, size: 1.2, ms: 1000 });
      },
      slope(W, s) { const q = s * s * (1.6 - 0.6 * s), x = mix(this.B[0] + 1, this.A[0] - 3.4, q) + S(q * 15) * 2 * S(q * Math.PI), z = mix(this.B[1] + 1.2, this.A[1] + 2.4, q); return [x, W.ground(x, z), z]; },
      move(W, me, dt, on) {
        me.k = me.k || 0; let to = me.finger ? this.along(W, me.finger) : me.motor != null ? me.motor : (me.down || []).length || !on ? 0 : null; const was = me.k;
        if (to != null) me.k += lim(to - me.k, -dt * 0.34, dt * (me.finger ? 0.3 : 0.24)); if (W.calm && to != null) me.k = to; if (me.motor != null && abs(me.k - me.motor) < 0.004) me.motor = null; me.v = mix(me.v || 0, (me.k - was) / Math.max(dt, 0.004), 0.15);
        const step = Math.floor(me.k * 14); if (on && step !== me.step) { me.step = step; ding(W, step, 0.06); } if (me.k > 0.985 && me.crew && me.crew.length) this.off(W, me);
        me.down = (me.down || []).filter((d) => { const s = (W.now - d.t0) / 4600; if (s < 0) return true; if (s >= 1 || W.calm) { const p = this.slope(W, 1); d.t.aboard = null; d.t.hidden = false; W.voice('party'); for (let i = 0; i < 9; i++) W.bit(i % 2 ? 'star' : 'flake', p[0] + rnd() * 2, p[1] + 0.6, p[2] + 0.3, { vx: rnd() * 7 - 3, vy: 2 + rnd() * 4, g: 9, size: 1.1, ms: 900 }); return false; } if (!d.said) { d.said = 1; W.voice([[600, 1500, 0, 0.4, 'sine', 0.07], [1500, 400, 0.4, 0.7, 'sine', 0.06]]); } if (rnd() < 0.5) { const p = this.slope(W, s); W.bit(p[1] > W.light.snow - 1 ? 'flake' : 'leafbit', p[0], p[1] + 0.3, p[2] + 0.1, { vx: rnd() * 4 - 2, vy: 1.6 + rnd() * 2, g: 8, size: 0.9, ms: 600 }); } return true; });
        if (me.k < 0.02 && on && !me.down.length && !(me.crew || []).length) { me.crew = []; crew(W, me, 3); if (me.crew.length) W.voice('hello'); }
        const p = this.rope(W, me.k), t = me.t; if (t) { t.x = p[0]; t.y = p[1]; t.z = p[2]; } const d = me.down.find((d) => W.now > d.t0); me.look = d ? this.slope(W, lim((W.now - d.t0) / 4600, 0, 1)) : p;
      },
      paint(W, me, t) {
        if (t.seg != null) { W.line(this.rope(W, t.seg / 8), this.rope(W, (t.seg + 1) / 8), 0.26); return; }
        const [x, y, z] = this.rope(W, me.k || 0), rot = (W.calm ? 0 : S(W.now / 800) * 0.03) + lim((me.v || 0) * 0.5, -0.2, 0.2), warm = W.light.night; W.put('cablecar', x + S(rot) * 1.7, y - 1.75, z + 0.1, { mid: true, rot, warm });
        (me.crew || []).forEach((q, i, all) => { const a = W.art[q.art]; if (a) W.put(a, x + S(rot) * 1.6 + (i - (all.length - 1) / 2) * 0.78, y - 2.3 + (W.calm ? 0 : abs(S(W.now / 240 + i * 2)) * 0.12), z + 0.12 + i * 0.01, { size: 1.35 / a.h, warm }); }); if ((me.crew || []).length) W.put('cablecar', x + S(rot) * 1.7, y - 1.75, z + 0.16, { mid: true, rot, warm, alpha: 0.28 });
      },
      over(W, me) {
        for (const d of me.down || []) { const s = (W.now - d.t0) / 4600, a = W.art[d.t.art]; if (!a) continue; if (s < 0) { W.put(a, this.B[0] + 1 + d.ph * 0.9, W.ground(...this.B) + 0.2, this.B[1] + 0.8, { size: 1.9 / a.h }); continue; }
          const [x, y, z] = this.slope(W, s), [x2, y2, z2] = this.slope(W, Math.min(1, s + 0.02)), left = x2 < x, tip = lim((y2 - y) * 0.7 * (left ? 1 : -1), -0.5, 0.5), jump = Math.max(0, S(s * 19)) * 0.8, k = 2.4 / a.h;
          if (d.way === 'sled') { W.put('sled', x, y + 0.5 + jump, z + 0.1, { mid: true, flip: !left, rot: tip }); W.put(a, x, y + 0.7 + jump, z + 0.12, { size: k, flip: !left, rot: tip }); }
          else if (d.way === 'snowball') { const q = 0.7 + s * 1.1; W.put('snowball', x, y + 1.45 * q, z + 0.1, { mid: true, size: q, rot: s * 40 * (left ? -1 : 1), shadow: 1 }); W.put(a, x, y + 2.7 * q + abs(S(W.now / 90)) * 0.3, z + 0.12, { size: k, flip: !left, rot: S(W.now / 120) * 0.16 }); }
          else if (d.way === 'roll') W.put(a, x, y + 1.3 + jump, z + 0.1, { size: k, mid: true, rot: s * 34 * (left ? -1 : 1), shadow: 1 });
          else { const up = S(Math.min(1, s * 1.05) * Math.PI) * 4; W.put('paraigua', x, y + up + 1.9, z + 0.08, { size: 1.9, rot: S(W.now / 420) * 0.16 }); W.put(a, x, y + up + 0.2, z + 0.12, { size: k, rot: S(W.now / 420) * 0.2 }); } }
      },
      eye: (W, me, up) => { const p = me.look || [7.3, 0, -60.4]; return [p[0], p[2] + (up ? 2.4 : -1.8), 18]; },
      busy: (me) => !!((me.down || []).length || me.motor != null),
      hand(W, me) { const p = this.rope(W, Math.min(1, (me.k || 0) + 0.12)); return [p[0], p[1] - 1.6, p[2], 'drag']; } },
  };
  for (const id of Object.keys(list)) { const d = list[id]; d.id = id; d.see = d.see || d.view; }
  Object.assign(Toys.list, list);
})();

// The last wonder: the islet that is a dragon asleep. Along its back there is a scale for each game of the lab (Mellis.world.wonders, `team`):
// of stone while she has nothing from that game, of the game's colour with the first prize, and whole when there are three. They are seen
// from high up since the first day. When all of them are whole it wakes up, takes one friend of each game on its back, and flies where her finger is.
//
// It is played like any other wonder (toys.js says what each field is). Its body is a chain: each part follows the one before it at the same
// distance, so it goes up from the islet one part after the other, and lies down on it again.
(() => {
  const { add, INK: I, tools: { p, f, l, c, e, g, spread, SH } } = Pieces, { mix, ss } = Land, S = Math.sin, C = Math.cos, PI = Math.PI, rnd = Math.random, abs = Math.abs, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  // ---------- Its drawings: white where the colour of a game goes ----------
  const own = { hand: true };
  add('dscale', [64, 72], () => p('M6 69 Q2 34 40 4 Q62 30 58 69 Q32 60 6 69 Z', '#fff', 4) + f('M40 8 Q58 32 55 65 L42 63 Q52 36 40 8 Z', SH) + l('M20 52 Q22 36 34 24', 'rgba(255,255,255,.9)', 5), own);
  add('dcrack', [64, 72], () => l('M34 22 L28 34 L37 42 L31 55 M46 40 l-6 6', 'rgba(40,40,70,.55)', 3), own);
  add('dbody', [90, 84], () => p('M45 4 Q86 6 86 44 Q84 80 45 80 Q6 80 4 44 Q4 6 45 4 Z', '#fff', 4) + f('M10 54 Q44 66 80 54 Q74 76 45 77 Q16 76 10 54 Z', 'rgba(255,246,205,.92)') + l('M18 62 Q44 71 72 62 M27 70 Q44 75 63 70', 'rgba(60,60,90,.28)', 2.4) + f('M62 10 Q88 26 82 58 Q66 40 62 10 Z', SH) + l('M20 26 Q28 14 42 13', 'rgba(255,255,255,.95)', 5), { mid: true, hand: true });
  add('dtail', [96, 84], () => p('M4 42 Q26 24 44 34 Q48 6 74 6 Q92 8 88 26 Q86 38 72 42 Q86 46 88 58 Q92 76 74 78 Q48 78 44 50 Q26 60 4 42 Z', '#fff', 4) + f('M74 50 Q84 52 84 62 Q84 74 70 73 Q54 72 50 54 Z', SH), { mid: true, hand: true });
  add('dwing', [120, 150], () => p('M54 146 Q4 108 10 18 Q24 6 34 20 Q46 2 62 16 Q78 4 88 26 Q106 22 110 46 Q112 104 68 146 Z', '#ffd98a', 4) + l('M60 140 Q28 92 34 22 M61 140 Q58 80 62 18 M62 140 Q88 90 88 28', 'rgba(190,110,40,.55)', 4) + f('M88 28 Q106 24 107 46 Q109 100 68 143 Q98 88 88 28 Z', SH), { mid: true, hand: true });
  const head = (more) => p('M116 30 L138 4 L134 44 M88 20 L98 0 L108 28', '#ffe9bf', 4) + p('M16 92 Q2 66 32 56 Q44 14 88 16 Q138 18 142 66 Q144 112 98 122 Q48 128 16 92 Z', '#63bd6d', 4) + f('M104 22 Q138 34 137 70 Q136 104 100 117 Q126 72 104 22 Z', SH) + f('M46 46 Q56 26 80 23 Q62 34 56 50 Z', 'rgba(255,255,255,.45)') + p('M14 90 Q14 74 40 72 Q72 74 76 92 Q70 112 42 110 Q18 106 14 90 Z', '#9adb84', 3.4) + c(29, 84, 3.2, I, 0) + c(46, 82, 3.2, I, 0) + more + f('M92 82 q10 -4 14 4 q-6 8 -14 4 Z', 'rgba(255,111,145,.6)');
  const eyes = e(74, 52, 13, 15, '#fff', 3.4) + e(108, 54, 10.5, 14, '#fff', 3.4) + e(70, 54, 6.6, 10, '#ff9f1c', 0) + e(104, 56, 5.8, 9.4, '#ff9f1c', 0) + e(70, 55, 3.2, 8, I, 0) + e(104, 57, 2.9, 8, I, 0) + c(67, 49, 2.6, '#fff', 0) + c(101, 51, 2.3, '#fff', 0);
  add('dhead', [146, 126], () => head(eyes + l('M20 96 Q42 110 72 97', I, 4)), { mid: true, hand: true });
  add('dhead1', [146, 126], () => head(l('M62 56 q12 -12 24 0 M98 58 q10 -11 20 0', I, 4.4) + p('M22 95 Q44 90 72 94 Q66 118 44 118 Q26 114 22 95 Z', '#a8324a', 3.6) + f('M32 108 Q44 98 60 107 Q52 116 42 115 Z', '#ff8fa3')), { mid: true, hand: true });

  // ---------- Where it sleeps ----------
  // The islet is as small as it is beside the real one, and the dragon asleep with it (REST); near it the camera comes nearer, and when it gets up it grows to its size
  const N = 21, GAP = 1.42, [X, Z] = Toys.ROOMS.dragonera, REST = 0.68, NOSE = [-83, 11.4], u = (i, n) => (n > 1 ? i / (n - 1) : 0.5);
  // its back, from the neck in the south-west to the tail in the north-east, a little bent
  const lie = (W, i, n) => { const a = u(i, n), x = mix(-81.4, -75.4, a), z = mix(9.4, 0.6, a) - S(a * PI) * 1.1; return [x, W.ground(x, z), z]; };
  const BREATH = [['confetti', 22, 3], ['petal', 22, 3.4], ['heart', 14, 2], ['star', 16, 2], ['note', 12, 2.4], ['flake', 22, 2.8], ['bubble', 14, 2.4]], TUNE = [523, 587, 659, 784, 880, 1047, 1175, 1319], ding = (W, i, v = 0.1) => W.voice([[TUNE[i % 8], TUNE[i % 8], 0, 0.3, 'triangle', v]]);
  const colour = {}, rgb = (id) => colour[id] || (colour[id] = [1, 3, 5].map((k) => 0.12 + 0.98 * (parseInt(((W0(id) || {}).color || '#63bd6d').slice(k, k + 2), 16) / 255))), W0 = (id) => [...(window.MELLIS_GAMES || []), ...(window.MELLIS_LEARN || [])].find((q) => q.id === id), STONE = [0.6, 0.63, 0.7];

  const drac = {
    id: 'drac', region: 'drac', at: [X, Z], room: 2, tilt: -0.1, sea: true,
    front: (W, me) => (me.up ? [me.x, me.z, 4] : [NOSE[0], NOSE[1] + 1, 4]),
    view: (up) => (up ? [X - 2.2, Z, 14] : [X, Z + 3.4, 15]), see: (up, me) => (me.x == null || !me.up ? [X - 2.2, Z + (up ? 0 : 3.4), up ? 14 : 15] : [me.x, me.z - 4, up ? 34 : 29]),
    old(W, gone, face) { for (const id of ['spine', 'tail', 'drac']) W.byPiece(id).forEach((t) => { t.hidden = id === 'drac' ? !!face : gone; }); },
    scales: (me) => (me.w && me.w.scales) || [],
    // asleep: a scale after the other, from its neck to its tail
    site(W, stage, me) {
      this.old(W, true, false); W.pieces(['dscale', 'dcrack', 'dtail']); const all = this.scales(me), was = me.was; me.was = Object.fromEntries(all.map((q) => [q.id, q.k]));
      if (was) all.forEach((q, i) => { if (q.k > (was[q.id] || 0)) this.grow(W, me, q, i, all.length); });
      return [...all.map((q, i) => { const [x, , z] = lie(W, i, all.length); return { piece: 'dscale', x, z, paint: true, part: 'scale', i, q, n: all.length, box: { w: 1.3, h: 1.7 }, verb: 'part' }; }), { piece: 'dtail', x: -74.9, z: -1.2, sea: true, paint: true, part: 'tail', box: { w: 2.2, h: 2 }, verb: 'part' }];
    },
    // she has won something in one of the games: a light goes from its house to its scale
    grow(W, me, q, i, n) {
      const from = W.homes.get(q.id), to = lie(W, i, n); me.grown = me.grown || {}; me.grown[q.id] = W.now + (W.calm ? 0 : 3000); if (W.calm || !from) return;
      for (let s = 0; s < 34; s++) W.after(700 + s * 66, () => { const k = s / 33; W.bit(s % 3 ? 'spark' : 'star', mix(from.x, to[0], k), mix(from.y + 7, to[1] + 1.6, k) + S(k * PI) * 9, mix(from.z, to[2], k) + 0.4, { vy: -0.4, size: 1.6, ms: 900 }); }); W.after(700, () => W.voice('glow')); W.after(3000, () => { ding(W, i); W.voice('party'); for (let s = 0; s < 14; s++) W.bit('star', to[0], to[1] + 1.6, to[2] + 0.4, { vx: rnd() * 6 - 3, vy: 2 + rnd() * 4, g: 6, size: 1.2, ms: 1200 }); });
    },
    // a touch on a scale: whose it is
    touch(W, me, t) {
      if (t.part !== 'scale') { W.dragon(W.byPiece('drac')[0]); return; }
      t.hop = W.now; ding(W, t.i); const q = W0(t.q.id), have = Math.min(3, t.q.have || 0); W.say(t, `${window.Mellis.t(q ? q.short || q.name : { ca: '' })} ${'⭐'.repeat(have)}${'·'.repeat(3 - have)}`, q && q.icon);
    },
    paint(W, me, t) {
      if (t.part === 'dragon') { if (!me.up) this.fly(W, me); return; }
      const far = W.far(), big = mix(REST, 1, far), open = mix(1, 1.12, far), now = W.now, still = W.calm, n = W.light.night;
      if (t.part === 'tail') { W.put('dtail', X + (t.x0 - X) * open, 0.9 + (still ? 0 : S(now / 900) * 0.08), t.z, { size: 1.2 * big, rot: -0.5 + (still ? 0 : S(now / 1400) * 0.08), r: 0.42, g: 0.78, b: 0.45 }); return; }
      const i = t.i, a = u(i, t.n), hump = 0.86 + 0.5 * S(PI * (0.1 + a * 0.78)), lit = me.grown && me.grown[t.q.id] > now ? Math.max(0, t.q.k - 1) : t.q.k, d = me.head || (me.head = W.byPiece('drac')[0]), wave = d && d.awake > now ? (now - (d.awake - 5200) - 200 - i * 60) / 420 : 9, own1 = (now - (t.hop || -1e9)) / 420;
      const hop = still ? 0 : (wave > 0 && wave < 1 ? S(wave * PI) * 0.9 : 0) + (own1 < 1 ? S(own1 * PI) * 0.8 : 0), breath = still ? 0 : S(now / 950 - i * 0.28) * 0.07, k = hump * (lit ? (lit > 1 ? 1.12 : 0.98) : 0.84) * big, col = lit ? rgb(t.q.id) : STONE, h = lit ? 1 : 0.86, x = X + (t.x0 - X) * open, y = t.y0 + 0.02 + hop * REST + breath * big;
      W.put('dscale', x, y, t.z, { size: k, sq: breath * 0.5, r: col[0] * h * (1 + n * 0.4), g: col[1] * h, b: col[2] * h, shadow: 0 });
      if (!lit) W.put('dcrack', x, y, t.z + 0.01, { size: k, sq: breath * 0.5 });
      if (lit > 1) { const shine = still ? 0.3 : 0.3 + 0.14 * S(now / 700 + i); W.glow(x, y + 1.5 * k, t.z + 0.02, 4.6 * k, col, shine * mix(0.5 + n * 0.6, 0.55, far)); if (!still && far < 0.4 && rnd() < 0.004) W.bit('spark', x + rnd() - 0.5, y + 2 * k, t.z + 0.1, { vy: 0.8, size: 1, ms: 900 }); }
    },

    // ---------- Awake ----------
    put(W, me) { this.old(W, true, true); W.pieces(['dscale', 'dbody', 'dtail', 'dwing', 'dhead', 'dhead1', 'bubble']); return [{ piece: 'dhead', x: NOSE[0], z: NOSE[1], live: true, sea: true, paint: true, part: 'dragon', mid: true, box: { w: 7 * REST, h: 6 * REST }, verb: 'toy' }]; },
    party(W, me) { me.chain = null; W.voice('dragon'); },
    // from its nose to its tail, where each part rests on the islet
    bed(W, i, n) { if (!i) return [NOSE[0], 1.6, NOSE[1]]; const [x, y, z] = lie(W, i - 1, n - 1); return [x, y + 0.25, z]; },
    chain(W, me) { const n = Math.max(2, this.scales(me).length || N) + 1; if (!me.chain || me.chain.length !== n) { me.chain = Array.from({ length: n }, (_, i) => { const [x, y, z] = this.bed(W, i, n); return { x, y, z }; }); [me.x, me.y, me.z] = this.bed(W, 0, n); me.up = false; me.met = me.met || new Set(); } return me.chain; },
    start(W, me) { this.chain(W, me); me.up = true; me.met = new Set(); me.said = 0; me.left = 0; me.roar = W.now; W.voice('dragon'); W.island.near([...W.homes.keys()]); this.board(W, me); },
    stop(W, me) { me.finger = null; me.left = W.now; },
    // one friend of each game, on the part that has its colour
    board(W, me) {
      me.look = W.now + 1600; me.crew = me.crew || {}; for (const id in me.crew) if (!W.live.includes(me.crew[id])) delete me.crew[id];
      for (const q of this.scales(me)) if (!me.crew[q.id]) { const all = W.live.filter((t) => t.prize && t.corner === q.id && !t.aboard && !t.meet && !t.held && !t.car && (t.a || W.art[t.art])), t = all.find((x) => x.gold) || all[0]; if (t) { t.aboard = me; t.hidden = true; me.crew[q.id] = t; } }
    },
    ashore(me) { for (const id in me.crew || {}) { const t = me.crew[id]; if (t.aboard === me) { t.aboard = null; t.hidden = false; } } me.crew = {}; },
    down(W, me, x, y) { me.finger = [x, y]; }, drag(W, me, x, y) { me.finger = [x, y]; },
    up(W, me, x, y, ms, moved) { me.finger = null; if (!moved && ms < 320) this.breathe(W, me, W.point(x, y, 0)); },
    // what comes out of its mouth: never fire
    breathe(W, me, to) {
      me.n = (me.n || 0) + 1; me.roar = W.now; const [piece, n, size] = BREATH[me.n % BREATH.length], X1 = to ? to.x : me.x + (me.right ? 9 : -9), Z1 = to ? to.z : me.z; if (to) me.right = X1 > me.x; W.voice([[160, 420, 0, 0.35, 'sawtooth', 0.05], [420, 900, 0.1, 0.4, 'sine', 0.07]]);
      for (let i = 0; i < n * 1.6; i++) W.after(i * 26, () => { const x = me.x + (me.right ? 2.4 : -2.4), y = me.y - 0.8, s = 1.1; W.bit(piece, x, y, me.z + 0.5, { vx: (X1 - x) / s + rnd() * 6 - 3, vy: 1 + rnd() * 3.4, vz: (Z1 - me.z) / s + rnd() * 4 - 2, g: 9, bounce: 0.3, vr: rnd() * 5 - 2.5, size, ms: 2600 }); });
      W.after(900, () => { let any = 0; W.live.filter((t) => (t.prize || t.folk || t.animal) && !t.hidden && !t.meet && Math.hypot(t.x - X1, t.z - Z1) < 7).slice(0, 9).forEach((t, i) => W.after(i * 80, () => { t.busy = W.now + 1500; t.wait = 1.4; W.move(t, i % 2 ? 'leap' : 'hop'); if (!any++) W.voice('hello'); })); W.sprout(X1, Z1); if (W.ground(X1, Z1) > 0.4) for (let i = 0; i < 3; i++) W.sprout(X1 + rnd() * 6 - 3, Z1 + rnd() * 3 - 1.5); });
    },
    // it flies over a house: the house lights up and sings its note, and its scale shines. When it has greeted all of them, a party in the sky
    greet(W, me, t) {
      const all = this.scales(me), i = all.findIndex((q) => q.id === t.corner); me.met.add(t.corner); t.lit = W.now + 9000; W.move(t, 'squash'); W.burst(t, 'star', 6, 1); ding(W, me.met.size - 1, 0.12); me.hi = me.hi || {}; me.hi[i] = W.now;
      W.live.filter((q) => q.prize && q.corner === t.corner && !q.hidden && !q.meet).slice(0, 4).forEach((q, k) => W.after(120 + k * 110, () => { q.busy = W.now + 1400; q.wait = 1.4; W.move(q, 'leap'); }));
      if (me.met.size < W.homes.size) return; me.party = W.now; W.island.says('full', 'drac');
      for (let k = 0; k < 12; k++) W.after(k * 620, () => { W.voice(k % 2 ? 'party' : 'glow'); const x = me.x + rnd() * 18 - 9, z = me.z + 2 - rnd() * 5; for (let s = 0; s < 26; s++) W.bit(['confetti', 'star', 'petal', 'heart'][k % 4], x, me.y + 1 + rnd() * 4, z, { vx: rnd() * 14 - 7, vy: rnd() * 9 + 1, g: 6, vr: rnd() * 5 - 2.5, size: k % 2 ? 2.1 : 3, ms: 2400 }); }); W.after(9000, () => { me.met = new Set(); });
    },
    move(W, me, dt, on) {
      const P = this.chain(W, me), n = P.length, now = W.now, calm = W.calm; me.big = mix(me.big || REST, me.up ? 1 : REST, calm ? 1 : Math.min(1, dt * 1.2)); if (on && now > (me.look || 0)) this.board(W, me);
      if (me.up) {
        let fx = 0, fz = 0; const q = me.finger;
        if (q) { const s = W.screen(me.x, me.y, me.z), a = W.point(q[0], q[1], 0), b = W.point(s.x, s.y, 0); if (a && b) { const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz), k = Math.min(1, Math.max(0, d - 1) / 7) * 13; if (d > 0.01) { fx = (dx / d) * k; fz = (dz / d) * k; } } }
        else if (!on && now - me.left > 5000) { const [x, , z] = this.bed(W, 0, n), dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz); if (d < 1.4 || calm) { me.up = false; me.down = now; this.ashore(me); } else { fx = (dx / d) * Math.min(12, d * 1.4); fz = (dz / d) * Math.min(12, d * 1.4); } }
        else if (!calm && now - (me.last || 0) > 900) { const a = now / 2600; fx = C(a) * 5.4; fz = S(a) * 4; }   // left alone it goes round
        if (q) me.last = now;
        const k = 1 - Math.exp(-dt * (q ? 3 : calm ? 60 : 1.6)); me.vx = mix(me.vx || 0, fx, k); me.vz = mix(me.vz || 0, fz, k); me.x = lim(me.x + me.vx * dt, -86, 74); me.z = lim(me.z + me.vz * dt, -88, 84); if (abs(me.vx) > 0.8) me.right = me.vx > 0;
        const high = Math.max(W.ground(me.x, me.z), W.ground(me.x + me.vx * 0.5, me.z + me.vz * 0.5)) + 9.5; me.y += (high - me.y) * Math.min(1, dt * 1.7); Object.assign(P[0], { x: me.x, y: me.y, z: me.z });
        // each part goes after the one before it
        for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 0.01, gap = (i === 1 ? 2.2 : GAP) * me.big; if (d > gap) { const m = gap / d; b.x = a.x + dx * m; b.y = a.y + dy * m; b.z = a.z + dz * m; } if (!calm && now - (me.roar || 0) > 1800) b.y += (a.y - 0.15 - b.y) * Math.min(1, dt * 1.2); }
        // over a house: where she sees it, not where its shadow falls
        if (on) { const s = W.screen(me.x, me.y, me.z); for (const t of W.homes.values()) if (!me.met.has(t.corner)) { const h = W.screen(t.x, t.y + 3, t.z); if (h.d !== undefined && h.d < 1) continue; if (Math.hypot(h.x - s.x, h.y - s.y) < 6.4 * s.s) { this.greet(W, me, t); break; } } }
        if (!calm && Math.hypot(me.vx, me.vz) > 5 && rnd() < dt * 9) { const b = P[n - 1]; W.bit('spark', b.x, b.y, b.z, { size: 1.4, ms: 1100, vy: 0.4 }); }
      } else { const k = calm ? 1 : Math.min(1, dt * 1.4); for (let i = 0; i < n; i++) { const [x, y, z] = this.bed(W, i, n), b = P[i]; b.x = mix(b.x, x, k); b.y = mix(b.y, y, k); b.z = mix(b.z, z, k); } Object.assign(me, P[0]); me.vx = me.vz = 0; me.right = false; }
      if (me.t) Object.assign(me.t, { x: me.x, y: me.y, z: me.z, box: { w: 7 * me.big, h: 6 * me.big } });
    },
    over(W, me) { if (me.up) this.fly(W, me); },   // in the air it goes over everything
    // from the tail to the head, so what goes first is on top
    fly(W, me) {
      const P = this.chain(W, me), n = P.length, all = this.scales(me), now = W.now, still = W.calm, night = W.light.night, up = me.up ? 1 : 0, far = W.far(), big = mix(1, 1.5, far) * (me.big || REST), party = me.party && now - me.party < 8000, z = me.up ? P[0].z + 14 : 0;
      const wave = (i) => (still ? 0 : S(now / 330 - i * 0.55) * (up ? 0.55 : 0.06)), at = (i) => P[i].y + wave(i), roar = now - (me.roar || -1e9) < 900, warm = night * 0.6;
      const wing = (side) => { const b = P[Math.min(4, n - 1)], flap = still ? 0.15 : up ? S(now / 170) * 0.6 : 0.9 + S(now / 1200) * 0.04, r = side * (0.55 + flap); W.put('dwing', b.x + side * 0.5, at(Math.min(4, n - 1)) + 0.7, b.z + side * 0.02, { size: 1.2 * big * (up ? 1 : 0.7), rot: r, hang: -2.5 * 1.2 * big * (up ? 1 : 0.7), flip: side < 0, warm }); };
      const end = P[n - 1], pre = P[n - 2], away = end.x > pre.x ? 1 : -1; W.put('dtail', end.x + away * 1.5 * big, at(n - 1) + 0.1, end.z, { size: 0.95 * big, flip: away < 0, rot: still ? 0 : S(now / 300) * 0.2, r: 0.42, g: 0.8, b: 0.47, warm: 0 });
      const seats = [];
      for (let i = n - 1; i > 0; i--) {
        const b = P[i], q = all[i - 1], col = q ? rgb(q.id) : [0.4, 0.8, 0.45], y = at(i), a = i / n, k = (i < 4 ? 0.8 + i * 0.07 : mix(1.04, 0.52, (i - 4) / (n - 4))) * big * 0.95, hi = me.hi && me.hi[i - 1] ? (now - me.hi[i - 1]) / 700 : 9, pop = hi < 1 && !still ? S(hi * PI) * 0.3 : 0, met = q && me.met && me.met.has(q.id), glow = party ? 0.5 + 0.3 * S(now / 140 - i * 0.6) : met && up ? 0.32 : 0, lean = i > 1 ? lim((P[i - 1].y - b.y) * 0.25, -0.5, 0.5) * (P[i - 1].x < b.x ? 1 : -1) : 0;
        const t = me.crew && q && me.crew[q.id], art = t && W.art[t.art], half = 1.35 * k;
        if (!art) W.put('dscale', b.x, y + half * 0.72, b.z, { size: k * 0.72 * (1 + pop), rot: lean, r: col[0] * 1.1, g: col[1] * 1.1, b: col[2] * 1.1 });
        else seats.push([b.z, art, b.x, y + half * 0.7 + (still ? 0 : abs(S(now / 260 + i)) * 0.14 + pop * 2), { size: (2.6 * Math.max(0.85, k)) / art.h, rot: lean, flip: !!me.right, warm }]);
        W.put('dbody', b.x, y, b.z, { size: k * (1 + pop * 0.6), rot: lean, r: col[0] * (1 + warm * 0.5), g: col[1], b: col[2], shadow: 0 }); if (glow || night > 0.3) W.glow(b.x, y, b.z + 0.05, 5 * k, col, Math.max(glow, night * 0.3));
      }
      wing(-1); seats.sort((a, b) => a[0] - b[0]).forEach(([z1, art, x, y, q]) => W.put(art, x, y, z1 + 0.02, q)); wing(1);   // the friends over the whole body, so all of them are seen
      const h = P[0], blink = !still && now % 4200 < 130, y0 = at(0) + (still ? 0 : S(now / 500) * 0.12); W.put(roar || party || blink ? 'dhead1' : 'dhead', h.x, y0, h.z + 0.1, { size: 1.15 * big, flip: !!me.right, rot: lim((me.vz || 0) * 0.02, -0.25, 0.25) * (me.right ? -1 : 1) + (still ? 0 : S(now / 620) * 0.04), warm, shadow: up });
      if (night > 0.2) W.glow(h.x, y0, h.z + 0.12, 9, [1, 0.8, 0.45], 0.3 * night);
    },
    eye: (W, me, up) => (up ? [me.x, me.z - 4.4, 36] : [me.x, me.z - 4, 30]),
    busy: (me) => !!(me.up && me.finger) || !!(me.party && Land.now() - me.party < 9000),
    hand: (W, me) => { const to = [...W.homes.values()].filter((t) => !(me.met || new Set()).has(t.corner)).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0], a = to ? Math.atan2(to.z - me.z, to.x - me.x) : 0; return [me.x + C(a) * 7, W.ground(me.x + C(a) * 7, me.z + S(a) * 7) + 1, me.z + S(a) * 7, 'drag']; },
  };
  Toys.list.drac = drac;
  window.Drac = drac;
})();

// Somebody comes to visit, one each day she opens the island: they wait in their boat at the cove, with a wish. Four of her prizes come to the
// beach and show what they can do; she touches the one who can help, and the whole beach does it (visits-scenes.js). Nobody ever fails:
// another one does its own trick, very big, ends head over heels, and they all laugh.
// The visitor leaves a tile for the wall by the beach, and the picture of the wall comes out little by little. No date is lost: the one who
// waits, waits; twelve visitors make a picture, and the finished ones are always there (a touch on the wall).
// What is saved is the island's (shared/world.js, guest and helped); the drawings are in visits-art.js, what they say in world/guests.js.
//
// It is played like a wonder (toys.js: put, start, up, move, paint, hand…), but it is not one: it is in Toys.more, not in Toys.list.
//
// TO ADD A WISH: a line in ACTS (what whoever can do it does, and it is shown), its scene (visits-scenes.js), its drawing in ICON
// (visits-art.js) and its words in WorldGuests.wish (world/guests.js). A wish is a trait of the prizes (docs/WORLD.md, "Traits").
(() => {
  const { mix, ss } = Land, S = Math.sin, rnd = Math.random, abs = Math.abs, PI = Math.PI, X = -18.8, WALL = 45.4, SAND = 48.5, SEA = 56, HIGH = 6.3, BIG = 1.3;   // BIG: the visitor
  let TALL = 4;   // her friends: a finger must find each one (84 pixels or more, the phone either way)
  // s: seconds since it began, all: how many it lasts; o: { dx, dy, dz, rot, sq, flip } · tick: the little things in the air, at x, y, z
  const ACTS = {
    sings: { at: (s, all, o) => { o.dy = abs(S(s * 5)) * 0.3; o.rot = S(s * 5) * 0.12; o.sq = S(s * 10) * 0.05; }, tick: (W, x, y, z) => W.bit('note', x + rnd() - 0.5, y + 3.4, z, { vx: rnd() - 0.5, vy: 1.8, size: 1.4, ms: 1300 }), voice: [[523, 523, 0, 0.2, 'triangle', 0.1], [659, 659, 0.22, 0.2, 'triangle', 0.1], [784, 784, 0.44, 0.2, 'triangle', 0.1], [1047, 1047, 0.66, 0.4, 'triangle', 0.1]] },
    dances: { at: (s, all, o) => { o.dx = S(s * 5) * 0.8; o.dy = abs(S(s * 10)) * 0.5; o.rot = S(s * 5) * 0.2; o.flip = S(s * 2.5) > 0; }, tick: (W, x, y, z) => W.bit('star', x + rnd() * 3 - 1.5, y + 1 + rnd() * 2, z, { vy: 1.5, size: 1, ms: 900 }), voice: [[392, 392, 0, 0.14, 'triangle', 0.1], [523, 523, 0.18, 0.14, 'triangle', 0.1], [392, 392, 0.36, 0.14, 'triangle', 0.1], [659, 659, 0.54, 0.3, 'triangle', 0.1]] },
    strong: { at: (s, all, o) => { const u = ss(0.1, 0.5, s) * ss(0, 0.3, all - s); o.sq = (1 - u) * 0.14; o.lift = u; o.rot = S(s * 16) * 0.03 * u; }, tick: (W, x, y, z) => W.bit('drop', x + rnd() * 2 - 1, y + 3.4, z, { vx: rnd() * 3 - 1.5, vy: 2.6, g: 9, size: 1, ms: 700 }), voice: [[140, 320, 0, 0.5, 'triangle', 0.14]] },
    runs: { at: (s, all, o) => { const k = s / all; o.dx = S(k * PI * 2) * 5; o.dy = abs(S(s * 18)) * 0.35; o.rot = -Math.cos(k * PI * 2) * 0.22; o.flip = Math.cos(k * PI * 2) > 0; }, tick: (W, x, y, z) => W.bit('smoke', x, y + 0.3, z - 0.1, { vy: 0.7, size: 0.6, grow: 1.2, ms: 700, alpha: 0.7 }), voice: [[700, 1300, 0, 0.16, 'sine', 0.08], [700, 1300, 0.24, 0.16, 'sine', 0.08], [900, 1700, 0.48, 0.24, 'sine', 0.08]] },
    rolls: { at: (s, all, o) => { const k = ss(0, 1, s / all); o.rot = -k * PI * 4; o.mid = true; o.dy = abs(S(k * PI * 4)) * 0.4; }, tick: (W, x, y, z) => W.bit('spark', x + rnd() * 3 - 1.5, y + rnd() * 3, z, { vy: 1, size: 1, ms: 600 }), voice: [[300, 900, 0, 0.5, 'triangle', 0.1], [900, 300, 0.5, 0.5, 'triangle', 0.08]] },
    glows: { at: (s, all, o) => { o.glow = S(Math.min(1, s / all) * PI) * (0.8 + 0.2 * S(s * 9)); o.sq = -0.05; }, tick: (W, x, y, z) => W.bit('spark', x + rnd() * 4 - 2, y + rnd() * 4, z, { vy: 1.2, size: 1.3, ms: 900 }), voice: 'glow' },
    sleeps: { at: (s, all, o) => { const u = ss(0, 0.4, s) * ss(0, 0.3, all - s); o.rot = u * 1.25; o.dy = u * 0.7; o.sq = S(s * 3) * 0.05; }, tick: (W, x, y, z) => W.bit('zzz', x + 0.6, y + 2, z, { vx: 0.4, vy: 1.1, size: 1.4, grow: 0.8, ms: 1700 }), voice: [[180, 120, 0, 0.7, 'sawtooth', 0.04], [120, 220, 0.8, 0.5, 'sawtooth', 0.03]] },
    plays: { at: (s, all, o) => { const k = abs(S(s * 5.2)); o.dy = (1 - k) * 0.4; o.ball = k; }, voice: [[420, 820, 0, 0.09, 'sine', 0.14], [420, 820, 0.6, 0.09, 'sine', 0.14], [420, 820, 1.2, 0.09, 'sine', 0.14]] },
    flies: { at: (s, all, o) => { const u = S(Math.min(1, s / all) * PI); o.dy = u * 3.6 + S(s * 8) * 0.2 * u; o.dx = S(s * 3) * 0.8 * u; o.sq = S(s * 22) * 0.1 * u; o.rot = S(s * 3) * -0.16 * u; }, tick: (W, x, y, z) => W.bit('speed', x + rnd() * 2 - 1, y + 0.4, z, { vy: -1.6, size: 0.6, ms: 500, alpha: 0.6, rot: 1.57 }), voice: 'whistle' },
    swims: { at: (s, all, o) => { const k = Math.min(1, s / all), u = ss(0, 0.2, k) * ss(1, 0.8, k); o.dz = u * 3; o.dy = S(ss(0, 0.2, k) * PI) * 2.4 + S(ss(1, 0.8, k) * PI) * 2.4 - u * 1.1 + S(s * 7) * 0.12; o.rot = S(s * 7) * 0.12 * u; o.dx = S(k * PI * 2) * 1.2; }, tick: (W, x, y, z, k) => { if (k > 0.2 && k < 0.8) W.bit('drop', x + rnd() * 2 - 1, y + 0.4, z, { vx: rnd() * 3 - 1.5, vy: 2 + rnd() * 2, g: 9, size: 1.1, ms: 700 }); }, voice: 'splash' },
  };
  const WISH = ['sings', 'flies', 'strong', 'dances', 'swims', 'sleeps', 'plays', 'glows', 'runs', 'rolls'], LONG = 1.9, OOPS = 3.6;
  // Who comes to the beach for visitor number i, and what it asks for. all: [{ traits }] in their order; first: the wish it has already shown. The
  // same visitor always asks the same of the same friends, with no luck, and somebody can always do it. → { wish, who: [numbers of all], can: [true | false] }
  function choose(i, all, first) {
    if (!all.length) return null; let best = null; const list = WISH.map((_, k) => WISH[(i * 3 + k) % WISH.length]); if (first) list.unshift(first);
    for (const wish of list) {
      const can = [], not = []; all.forEach((t, n) => (t.traits.includes(wish) ? can : not).push(n)); if (!can.length) continue;
      const others = Math.min(3, not.length), q = { wish, one: can[i % can.length], rest: Array.from({ length: others }, (_, n) => not[(i * 5 + n) % not.length]) }; if (!best || q.rest.length > best.rest.length) best = q; if (others === 3 || wish === first) break;
    }
    if (!best) return null; const who = best.rest.slice(); who.splice((i * 3 + 1) % (who.length + 1), 0, best.one); return { wish: best.wish, who, can: who.map((n) => all[n].traits.includes(best.wish)) };
  }

  const pool = (W, i) => { const homes = W.helpers(i); return W.live.filter((t) => t.prize && !t.aboard && !t.held && homes.includes(t.corner)).sort((a, b) => (a.art < b.art ? -1 : 1)); };
  const near = (W, i) => Promise.race([Promise.resolve(W.island.near(W.helpers(i))), new Promise((ok) => setTimeout(ok, 3500))]);
  const bow = (up) => (up ? [[-4.7, 50.8], [-2, 47.6], [2, 47.6], [4.7, 50.8]] : [[-8.2, 50.6], [-4.3, 49], [4.3, 49], [8.2, 50.6]]);   // round the visitor: nobody stands before anybody

  const visit = {
    id: 'visit', region: 'cala', at: [X, 48], room: 6.2, tilt: -0.32, view: (up) => (up ? [X, 47, 14.4] : [X, 49.2, 18.6]),
    put: () => [{ piece: 'guestboat', x: X, z: WALL, paint: true, part: 'wall', box: { w: 7.4, h: HIGH }, verb: 'toy' }, { piece: 'guestboat', x: X, z: SEA, sea: true, paint: true, part: 'guest', box: { w: 6, h: 6 }, verb: 'toy' }],
    guest: (W) => W.island.guest() || { i: 0, n: 0, done: true },
    // the wall as it is now (or a picture of before): drawn again only when it changes
    wall(W, me, k, tiles) { const key = `${k}/${tiles}`; if (me.wallKey === key) return; me.wallKey = key; W.draw('visit:wall', Murals.wall(k, tiles, 'mural'), 7.8, 62); },
    today(W, me) { const g = this.guest(W), p = Murals.of(g.n); me.day = g; if (!me.gallery && !me.fly) this.wall(W, me, p.k, p.tiles); W.pieces([`guest${g.i % Murals.WHO}`, 'guestboat', 'wake']); return g; },
    // What it asks for, before she goes there: its sign says so from high up. It has to know who her friends are (their corners' files)
    async plan(W, quiet) {
      const g = this.guest(W); if (g.done) return ''; if (this.known && this.known.i === g.i) return this.known.wish; if (!quiet) await near(W, g.i);
      const q = choose(g.i, pool(W, g.i)); if (!q) return ''; this.known = { i: g.i, wish: q.wish }; W.pieces([`wish-${q.wish}`]); return q.wish;
    },

    // ---------- She comes to the beach ----------
    async start(W, me) {
      const g = this.today(W, me); me.on = W.now; me.gallery = 0; me.won = me.oops = null; me.friends = []; me.wish = null; me.next = 0; W.voice('hello'); if (!g.done) W.pieces([...Object.keys(ACTS).map((k) => `wish-${k}`), 'song0', 'song1', 'song2', 'haha', 'foam', 'snore', 'dizzy']);
      await near(W, g.i); if (W.toy !== this) return;
      // who is busy with a friend is left in peace, unless nobody else can help
      const said = this.known && this.known.i === g.i ? this.known.wish : '', every = pool(W, g.i), free = every.filter((t) => !t.meet), all = !said || free.some((t) => t.traits.includes(said)) ? free : every, q = choose(g.i, all, said); if (!q) return;
      me.wish = q.wish; me.friends = q.who.map((n, i) => { const t = all[n]; t.aboard = me; t.hidden = true; const own = q.can[i] ? q.wish : WISH.find((w) => t.traits.includes(w)) || 'dances'; return { t, key: t.art, corner: t.corner, prize: t.prize, act: own, can: q.can[i], in: W.now + 300 + i * 420 }; }); me.next = W.now + 3600; me.turn = 0;
      if (!g.done) W.after(W.calm ? 200 : 1500, () => { if (W.toy === this && !me.won) this.ask(W, me); }); else W.after(900, () => { if (W.toy === this) W.island.says('hello'); });
    },
    stop(W, me) { (me.friends || []).forEach(({ t }) => { if (t.aboard === me) { t.aboard = null; t.hidden = false; } }); me.friends = []; me.gallery = 0; me.fly = me.won = me.oops = null; this.dusk = false; this.today(W, me); },
    ask(W, me) { me.asked = W.now; W.island.says(me.wish); },
    // where friend number i stands
    spot(me, i) { const n = me.friends.length, at = bow(this.tall !== false), [x, z] = at[n > 3 ? i : n === 3 ? [0, 2, 3][i] : n === 2 ? [1, 2][i] : 1]; return [X + x, z]; },
    act(W, me, f, all = LONG) { f.t0 = W.now; f.all = W.calm ? 0.01 : all; f.seen = W.now + 1500; const a = ACTS[f.act]; W.voice(a.voice); },

    // ---------- Her finger ----------
    up(W, me, x, y, ms, moved) {
      if (moved) return; if (me.won && !me.won.over) return; const at = (a, b, c) => { const s = W.screen(a, b, c); return Math.hypot(s.x - x, s.y - y) / s.s; };
      let best = null, d = 2.5; me.friends.forEach((f, i) => { const [a, b] = this.spot(me, i), e = at(a, W.ground(a, b) + TALL / 2, b); if (e < d) { d = e; best = f; } });
      if (best) { if (!me.won && !me.day.done && me.wish) this.pick(W, me, best); else { this.act(W, me, best); me.dance = W.now; } return; }
      if (at(X, 2.8, SEA) < 3.4) { me.hop = W.now; if (me.day.done || me.won || !me.wish) { W.voice('party'); this.air(W, 'heart', X, 4.6, SEA + 0.2, 7); me.friends.forEach((f, i) => W.after(i * 140, () => this.act(W, me, f))); } else { W.voice('pop'); this.ask(W, me); } return; }
      if (at(X, W.ground(X, WALL) + 3.4, WALL) < 4) this.leaf(W, me); else W.sprout(...(({ x: a, z: b }) => [a, b])(W.point(x, y, 0) || { x: X, z: SAND }));
    },
    air(W, piece, x, y, z, n) { for (let i = 0; i < n; i++) W.bit(piece, x + rnd() * 3 - 1.5, y + rnd(), z, { vx: rnd() * 6 - 3, vy: 3 + rnd() * 4, g: 7, vr: rnd() * 4 - 2, size: 1.2, ms: 1300 }); },
    // the finished pictures, one after the other, and back to the one they are making
    leaf(W, me) {
      const { n } = this.guest(W), done = Math.floor(n / Murals.ALL), p = Murals.of(n), last = p.tiles === Murals.ALL ? 1 : 0; me.turned = W.now; W.voice('pop');
      if (done - last < 1) return; me.gallery = ((me.gallery || 0) + 1) % (done - last + 1); if (me.gallery) { this.wall(W, me, (done - last - me.gallery + Murals.PICTURES * 9) % Murals.PICTURES, Murals.ALL); this.air(W, 'spark', X, 5, WALL + 0.4, 10); } else this.wall(W, me, p.k, p.tiles);
    },
    pick(W, me, f) {
      if (!f.can) return this.wrong(W, me, f);
      const before = this.guest(W); W.island.helped(); const g = this.guest(W), p = Murals.of(g.n), sc = VisitScenes[me.wish], all = W.calm ? 0.3 : sc.s; me.oops = null; me.won = { f, i: me.friends.indexOf(f), t0: W.now, p, sc, all }; me.splashed = []; me.day = { ...before, done: true }; me.gallery = 0; const old = p.tiles - 1; this.wall(W, me, p.k, old);
      const won = me.won, late = (ms, fn) => W.after(ms, () => { if (W.toy === this && me.won === won) fn(); }), rest = (ms) => all * 1000 + (W.calm ? ms * 0.35 : ms);
      W.draw('visit:tile', Murals.tile(p.k, old), 1.7, 62); me.friends.forEach((o) => { o.t0 = o.jump = null; }); const E = (me.E = this.stage(W, me)); if (W.calm) W.voice(ACTS[me.wish].voice); else for (const [t, fn] of sc.on) late(t * 1000, () => fn(E));
      if (sc.dusk && !W.calm) for (const [i, t] of sc.dusk.entries()) late(t * 1000, () => { this.dusk = !i; });
      late(rest(100), () => { me.fly = { t0: W.now, ms: W.calm ? 1 : 1700, to: this.place(W, old) }; W.voice([[523, 1568, 0, 1.3, 'sine', 0.06]]); W.island.says('thanks'); });
      late(rest(1850), () => { me.fly = null; this.wall(W, me, p.k, p.tiles); const [x, y, z] = this.place(W, old); W.voice('knock'); W.voice('party'); this.air(W, 'star', x, y, z + 0.4, 18); me.turned = W.now; if (!W.calm) E.houses(); me.friends.forEach((o) => { o.jump = W.now + rnd() * 300; });
        if (p.tiles === Murals.ALL) { me.full = W.now; for (let i = 0; i < 5; i++) W.after(600 + i * 420, () => { if (W.toy !== this) return; this.air(W, 'confetti', X + rnd() * 6 - 3, 6.6, WALL + 0.5, 12); W.voice(i % 2 ? 'glow' : 'party'); }); } });
      late(rest(4300), () => { W.island.says(p.tiles === Murals.ALL ? 'full' : 'bye'); won.over = true; });
    },
    // Another one: it comes to the front and does its own trick, very big; it ends on its head, and they all laugh. Then it asks again
    wrong(W, me, f) {
      if (W.calm) { this.act(W, me, f); return; } const o = (me.oops = { f, t0: W.now }); f.t0 = null; f.seen = 0; me.next = W.now + OOPS * 1000 + 1500; W.voice(ACTS[f.act].voice);
      const late = (ms, fn) => W.after(ms, () => { if (W.toy === this && me.oops === o) fn(); });
      late(1500, () => W.voice([[1300, 240, 0, 0.45, 'sine', 0.1]])); late(1950, () => { W.voice([[170, 60, 0, 0.22, 'triangle', 0.2]]); W.voice('knock'); const [x, z] = this.front(); for (let i = 0; i < 9; i++) W.bit('smoke', x + rnd() * 3 - 1.5, W.ground(x, z) + 0.3, z + 0.2, { vx: rnd() * 5 - 2.5, vy: 1, size: 0.9, grow: 1.4, ms: 700, alpha: 0.8 }); });
      late(2250, () => { this.laugh(W, me); }); late(OOPS * 1000, () => { me.oops = null; if (!me.won) me.asked = W.now; });
    },
    front() { return this.tall !== false ? [X - 0.2, 51.4] : [X, 50.4]; },
    laugh(W, me) { me.laugh = W.now; W.voice([0, 1, 2, 3, 4, 5].map((i) => [620 + (i % 2) * 120, 860 - i * 40, i * 0.13, 0.09, 'triangle', 0.09])); [[X, 5.6, SEA], ...me.friends.map((_, i) => { const [x, z] = this.spot(me, i); return [x, W.ground(x, z) + TALL, z]; })].forEach(([x, y, z], i) => W.after(i * 90, () => W.bit('haha', x + rnd() - 0.5, y, z + 0.4, { vx: rnd() * 1.4 - 0.7, vy: 1.7, vr: rnd() * 1.6 - 0.8, size: 1.3, ms: 1300 }))); },
    // the middle of tile number i on the wall
    place(W, i) { const k = 7.8 / 460, [x, y] = Murals.cell(i), foot = W.ground(X, WALL); return [X + (30 + x + 50 - 230) * k, foot + (390 - (48 + y + 50)) * k, WALL + 0.1]; },

    // ---------- What a scene has in its hands (visits-scenes.js) ----------
    stage(W, me) {
      const homes = [...W.homes.values()].filter((t) => Math.abs(t.x - X) < 15 && t.z > 14 && t.z < 50), folk = () => W.live.filter((t) => (t.prize || t.folk || t.animal) && !t.hidden && !t.sea && !t.meet && Math.abs(t.x - X) < 13 && t.z > 22 && t.z < 56), at = (i) => { const o = i < 0 ? me.pose : (me.friends[i] || {}).pose; return o || { x: X, y: 0, z: SEA }; };
      const E = {
        x: X, y: 0.6, z: SEA, bit: (piece, x, y, z, o) => W.bit(piece, x, y, z, o), put: (a, x, y, z, q) => W.put(a, x, y, z, q), line: (a, b, w) => W.line(a, b, w), sound: (v) => W.voice(v), laugh: () => this.laugh(W, me),
        tune: (list, type, vol) => W.voice(list.map(([f, t, long]) => [f, f, t, long, type, vol])),
        // the houses behind keep the beat, one after the other from the middle (odd: every other one) · her people behind too
        houses(odd) { homes.forEach((t, i) => { if (odd == null || odd === 2 || i % 2 === odd) W.after(Math.abs(t.x - X) * 12, () => W.move(t, odd === 2 ? 'squash' : i % 2 ? 'squash' : 'hop')); }); me.turned = W.now; },
        all(move) { folk().slice(0, 14).forEach((t, i) => W.after((i % 5) * 60, () => { t.busy = W.now + 900; W.move(t, move); })); },
        // the sea joins in: a row of fountains from the boat outwards
        sea(big = 2) { for (let j = 1; j <= 6; j++) for (const d of [-1, 1]) W.after(j * 60, () => { const x = X + d * j * 1.25; for (let i = 0; i < 2 + big; i++) W.bit('drop', x + rnd() - 0.5, 0.2, SEA + 0.6 + rnd(), { vx: rnd() * 2 - 1, vy: (4 + rnd() * 3) * (0.6 + big * 0.22), g: 13, size: 1.5, ms: 1100 }); if (j % 2) W.ring(x, SEA + 0.8); }); },
        splash(x, z, n) { for (let i = 0; i < n; i++) W.bit('drop', x + rnd() * 2 - 1, 0.3, z + rnd() * 0.5, { vx: rnd() * 7 - 3.5, vy: 5 + rnd() * 5, g: 14, size: 1.6, ms: 1100 }); W.ring(x, z); },
        bits(piece, n, wide) { for (let i = 0; i < n; i++) W.bit(piece, X + (rnd() - 0.5) * wide, 3 + rnd() * 3, SEA - 1.5 - rnd() * 3, { vx: rnd() * 8 - 4, vy: 4 + rnd() * 5, g: piece === 'heart' || piece === 'spark' ? 3 : 8, vr: rnd() * 6 - 3, size: 1.5, ms: 1600 }); },
        each(fn) { fn(...[at(-1)].flatMap((o) => [o.x, o.y + 1, o.z]), -1); me.friends.forEach((_, i) => { const o = at(i); fn(o.x, o.y, o.z, i); }); },
        head(i) { const o = at(i); return [o.x, o.y + (i < 0 ? 5.6 : TALL), o.z]; }, one() { const o = at(me.won ? me.won.i : 0); return [o.x, o.y, o.z]; },
      }; return E;
    },

    // ---------- Every picture ----------
    move(W, me, dt, on) {
      this.tall = W.upright; TALL = this.tall ? 4 : 4.5; if (!me.day || W.now > (me.look || 0)) { me.look = W.now + 3000; if (!me.won) this.today(W, me); }
      if (!on) return; const now = W.now;
      // the land has asked again and her prizes are new ones: the same friends stay on the beach
      for (const f of me.friends) if (!W.live.includes(f.t)) { const t = W.live.find((o) => o.art === f.key); if (t) { f.t = t; t.aboard = me; t.hidden = true; } }
      if (me.friends.length && now > me.next && !me.won && !me.oops && !me.day.done && !W.calm) { const f = me.friends[me.turn++ % me.friends.length]; me.next = now + 2700; if (!(f.t0 && now - f.t0 < f.all * 1000)) { this.act(W, me, f); me.show = f; } }
      for (const [i, f] of me.friends.entries()) { const s = (now - (f.t0 || -1e9)) / 1000, a = ACTS[f.act]; if (s < f.all && a.tick && !W.calm && rnd() < dt * 7) { const [x, z] = this.spot(me, i), o = {}; a.at(s, f.all, o); a.tick(W, x + (o.dx || 0), W.ground(x, z) + (o.dy || 0), z + (o.dz || 0) + 0.3, s / f.all); } }
      const w = me.won, s = w ? (now - w.t0) / 1000 : 1e9; if (w && !W.calm && s < w.all && w.sc.tick) w.sc.tick(me.E, s, dt);
    },
    paint(W, me, t) {
      const now = W.now, still = W.calm, n = W.light.night;
      if (t.part === 'wall') { const a = W.art['visit:wall'], q = (now - (me.turned || -1e9)) / 700, full = me.full && now - me.full < 6000; if (a) W.put(a, X, t.y, t.z, { size: 1, shadow: 1, sq: q < 1 && !still ? S(q * PI * 3) * 0.05 * (1 - q) : 0, warm: 0.7, flash: full ? 0.05 + 0.05 * S(now / 160) : 0 }); if (full || n > 0.3) W.glow(X, t.y + 3.6, t.z + 0.1, 13, full ? [1, 0.85, 0.4] : [1, 0.74, 0.34], full ? 0.22 : 0.34 * n); return; }
      // everybody, from the back to the front: in a scene they go round one another
      const all = (me.friends || []).map((f, i) => this.friend(W, me, f, i)).filter(Boolean); all.push(this.visitor(W, me, t)); all.sort((a, b) => a.z - b.z).forEach((o) => o.draw());
      const w = me.won, s = w ? (now - w.t0) / 1000 : 1e9; if (w && !still && s < w.all && w.sc.over) w.sc.over(me.E, s);
      const f = me.fly, tile = W.art['visit:tile']; if (f && tile) { const k = Math.min(1, (now - f.t0) / f.ms), show = Math.min(1, k / 0.35), e = ss(0.35, 1, k), big = mix(2.6 * show * (1 + 0.2 * S(show * PI)), 1, e); W.glow(mix(X, f.to[0], e), mix(7.2, f.to[1], e), SEA + 0.6, 7 * big, [1, 0.9, 0.5], 0.3); W.put(tile, mix(X, f.to[0], e), mix(5.4, f.to[1] - 0.85, e) + S(e * PI) * 2, mix(SEA + 0.8, WALL + 0.6, e), { size: big, mid: false, rot: S(show * PI) * 0.3 + S(e * PI) * 0.5 }); if (rnd() < 0.3 && !still) W.bit('spark', mix(X, f.to[0], e) + rnd() * 3 - 1.5, mix(5.4, f.to[1], e) + rnd() * 3, SEA, { vy: -1, size: 1.2, ms: 600 }); }
    },
    visitor(W, me, t) {
      const g = me.day || (me.day = this.guest(W)), now = W.now, still = W.calm, w = me.won, s = w ? (now - w.t0) / 1000 : 1e9, on = w && s < w.all && !still, o = { dx: 0, dy: 0, dz: 0, rot: 0, sq: 0 }; if (on) w.sc.guest(o, s);
      const bob = still ? 0 : S(now / 700) * 0.14, tip = still ? 0 : S(now / 1100) * 0.04, hop = (now - (me.hop || -1e9)) / 600, laugh = now - (me.laugh || -1e9), glad = !still && !on && (laugh < 1300 || (w && s < w.all + 3) || (g.done && W.toy === this && now - (me.dance || -1e9) < 1900));
      if (!on) { o.dy = (hop < 1 && !still ? S(hop * PI) * 1.3 : 0) + (glad ? abs(S(now / 130)) * 0.6 : 0); o.sq = glad ? S(now / 70) * 0.05 : still ? 0 : S(now / 600) * 0.02; const q = me.oops ? (now - me.oops.t0) / 1000 : 9; if (q > 1.9 && q < 2.25) { o.dy = S(((q - 1.9) / 0.35) * PI) * 1.4; } }
      const x = X + o.dx, z = t.z, boat = on && w.sc.boat, a = `guest${g.i % Murals.WHO}`; me.pose = { x, y: bob + o.dy, z };
      return { z, draw: () => {
        const mid = o.mid ? 1.75 * BIG : 0, as = boat && o.mid ? [S(o.rot), Math.cos(o.rot) - 1] : [0, 0]; W.put(a, x - as[0] * 0.9, 0.8 * BIG + bob + o.dy + mid + as[1] * 0.9, z, { size: BIG * (o.size || 1), rot: tip + o.rot, sq: o.sq, flip: !!o.flip, mid: !!o.mid, warm: 0.6 });
        if (!boat || o.dy < 0.5) W.put('wake', boat ? x : X, bob - 0.4, z + 0.06, { size: BIG, warm: 0.6 });
        W.put('guestboat', (boat ? x : X) + as[0] * 1.35, (boat ? o.dy + (o.mid ? 1.4 : 0) : 0) + bob - 0.35 - as[1] * 1.35, z + 0.05, { size: BIG, rot: tip + (boat ? o.rot : 0), mid: boat && !!o.mid, warm: 0.6 });
        if (o.glow && o.glow[3] > 0.01) W.glow(x, 3.5 + o.dy, z + 0.1, 9 * (o.big || 1), o.glow, o.glow[3]);
        // what it asks for, over its head: from far away too, so that she knows why to go
        const wish = W.toy === this ? me.wish : this.known && this.known.i === g.i && this.known.wish, far = W.toy !== this; if (wish && !w && !g.done && !me.oops && (far || now > me.asked)) { const q = far ? 1 : Math.min(1, (now - me.asked) / 300), up = this.tall !== false; W.put(`wish-${wish}`, X + (up ? 4.2 : 4.6), (up ? 1.7 : 3.2) + bob, z + 0.1, { size: (0.4 + 0.6 * q) * (up ? 0.95 : 1.12) * (still ? 1 : 1 + S(now / 300) * 0.04), r: 1, g: 1, b: 1 }); }
      } };
    },
    friend(W, me, f, i) {
      const a = W.art[f.key], now = W.now; if (!a) return null; const [x, z] = this.spot(me, i), k = TALL / Math.max(a.h, a.w * 0.96), o = { dx: 0, dy: 0, dz: 0, rot: 0, sq: 0 }, s = (now - (f.t0 || -1e9)) / 1000, come = W.calm ? 1 : Math.min(1, Math.max(0, (now - f.in) / 700)); if (come <= 0) return null;
      const w = me.won, q = w ? (now - w.t0) / 1000 : 1e9, scene = w && q < w.all && !W.calm, oops = me.oops && !W.calm ? (now - me.oops.t0) / 1000 : 9, laugh = now - (me.laugh || -1e9);
      if (scene) w.sc.friend(o, q, { i, n: me.friends.length, one: i === w.i, x, z, gx: X, gz: SEA, me, E: me.E });
      else if (oops < OOPS && me.oops.f === f) this.flop(o, oops, f, x, z);
      else { if (s < f.all && !W.calm) ACTS[f.act].at(s, f.all, o); else if (!W.calm) o.sq = S(now / 480 + i * 2) * 0.025; if (laugh < 1300 && !W.calm) { o.dy += abs(S(now / 90 + i)) * 0.45; o.rot += S(now / 110 + i) * 0.13; } const j = (now - (f.jump || 1e18)) / 600; if (j > 0 && j < 1 && !W.calm) o.dy += abs(S(j * PI * 2)) * (1 - j) * 1.6; }
      const px = x + o.dx + (1 - come) * (i < me.friends.length / 2 ? -9 : 9), pz = z + o.dz, y = o.sky ? W.ground(x, z) * (1 - o.sky) : W.ground(px, pz), py = y + o.dy + abs(S(come * PI * 3)) * (1 - come) * 1.6, size = o.size || 1; f.pose = { x: px, y: py, z: pz };
      return { z: pz, draw: () => {
        if (o.lift != null) W.put('rock', px, py + TALL * size * (0.1 + o.lift * 0.78), pz + 0.02, { size: 1.3 * size, rot: o.rot * 3, alpha: Math.min(1, o.lift * 5) });
        W.put(a, px, o.mid ? py + (TALL * size) / 2 : py, pz, { size: k * size, rot: o.rot, sq: o.sq, flip: !!o.flip, mid: !!o.mid, warm: 0.7, shadow: o.wet ? 0 : 1 }); if (o.wet) W.put('foam', px, -0.5, pz + 0.05, { size: 1.15 });
        if (o.ball != null && W.art.ball) W.put('ball', px, py + TALL * size * 0.86 + o.ball * 1.8, pz + 0.05, { size: 1.8 * size, mid: true, rot: now / 200 }); if (typeof o.glow === 'number') W.glow(px, py + 2, pz + 0.05, 10 * size, [1, 0.9, 0.5], o.glow); else if (o.glow && o.glow[3] > 0.01) W.glow(px, py + 2, pz + 0.05, 10 * (o.big || 1), o.glow, o.glow[3]);
        if (o.stars) W.put('dizzy', px, py + 0.1, pz + 0.1, { size: 1.3, rot: S(now / 160) * 0.2, alpha: o.stars });
        // what it can do, over its head while it shows it (always, when nothing moves by itself)
        const show = !me.day.done && !w && !me.oops && (W.calm ? 1 : Math.min(1, (now - f.t0) / 180) * ss(0, 260, (f.seen || 0) - now + 500)); if (show > 0.05) W.put(`wish-${f.act}`, px + (px > X + 3.5 ? -0.8 : 1.1), py + (f.act === 'plays' ? 1.6 : TALL * 0.86), pz + 0.2, { size: 0.7 * show });
      } };
    },
    // its own trick in front of everybody, a slip, and on its head; then back to its place
    flop(o, s, f, x, z) {
      const [fx, fz] = this.front(), q = ss(0, 0.35, s) * ss(OOPS, OOPS - 0.45, s), u = Math.min(1.55, Math.max(0, s - 0.3)); if (s > 0.3 && s < 1.5) { ACTS[f.act].at(u, 1.6, o); o.dx *= 0.6; o.dy *= 1.25; if (o.lift != null) o.lift = Math.min(1, u * 2); }
      const over = ss(1.5, 1.95, s) * ss(3.15, 2.85, s), hit = s > 1.95 && s < 2.3 ? S(((s - 1.95) / 0.35) * PI) : 0; o.dx += (fx - x) * q; o.dz += (fz - z) * q; o.size = 1 + 0.5 * q; if (s > 1.5) { o.mid = over > 0; o.rot = over * PI * 3 + (over === 1 ? S(s * 14) * 0.16 * ss(2.9, 2.2, s) : 0); o.dy = (s < 1.95 ? S(((s - 1.5) / 0.45) * PI) * 3 : 0) + (s > 2.85 && s < 3.15 ? S(((s - 2.85) / 0.3) * PI) * 1.6 : 0); o.sq = hit * 0.2; o.stars = s > 2 && s < 2.9 ? 1 : 0; o.lift = null; }
    },
    busy: (me) => !!(me.won && !me.won.over) || !!me.oops || !!(me.friends && me.friends.some((f) => f.t0 && performance.now() - f.t0 < f.all * 1000)),
    hand(W, me) { const i = Math.max(0, (me.friends || []).indexOf(me.show)), n = (me.friends || []).length, [x, z] = n ? this.spot(me, i) : [X, SEA]; return [x, W.ground(x, z) + 1.6, z, (me.day && me.day.done) || me.oops ? 'tap none' : 'tap']; },
  };
  visit.see = visit.view;
  window.Visits = { ACTS, WISH, choose };
  Toys.more.visit = visit;
})();

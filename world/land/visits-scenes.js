// What happens at the beach when the right friend answers: one big scene for each wish, a few seconds long, and everybody is in it: the four
// friends, the visitor and its boat, the houses behind, and the sea. visits.js plays it, and then the tile flies to the wall.
//
// TO ADD ONE (a wish needs its scene): an entry with the same id as in ACTS (visits.js):
//   s        how many seconds it lasts, 4 to 6
//   friend   (o, s, k) every picture, for each friend. s: seconds since it began. k: { i, n, one: it is who helps, x, z: where it stands,
//            gx, gz: where the visitor is }. o: { dx, dy, dz, rot, sq, flip, mid, glow: [r, g, b, how much], size, wet: swimming, ball, sky }
//            (sky: how high it is over the visitor, whom it carries)
//   guest    (o, s) the same, for the visitor · boat: true: the boat goes with it
//   on       [[second, (E) => …]] what happens once: E.houses(), E.sea(), E.tune([[f, seconds, how long]], …), E.bits(…), E.all('hop')
//   tick     (E, s, dt) every picture: the little things in the air · over (E, s): what it paints on top
//   dusk     [from, to] the evening falls for a while
// With "reduce motion" there is no scene: the tile goes straight to the wall.
(() => {
  const { ss, mix } = Land, S = Math.sin, C = Math.cos, PI = Math.PI, abs = Math.abs, rnd = Math.random, lim = (v) => Math.max(0, Math.min(1, v)), up = (s, a, b) => ss(0, 1, lim((s - a) / (b - a))), hump = (s, a, b) => (s > a && s < b ? S(((s - a) / (b - a)) * PI) : 0);
  const beat = (s, q) => abs(S((s / q) * PI)), NOTES = ['song0', 'song1', 'song2'], COLORS = [[1, 0.55, 0.75], [0.5, 0.85, 1], [0.7, 1, 0.55], [0.85, 0.65, 1]];
  const jumpAll = (o, s, at, k = 0) => { const h = hump(s, at + k, at + k + 0.6); o.dy = (o.dy || 0) + h * 2.6; o.sq = (o.sq || 0) - h * 0.1; };
  const go = (o, x, z, k, q) => { o.dx = mix(0, x - k.x, q); o.dz = mix(0, z - k.z, q); };

  const list = {
    // the whole cove sings, and sways with the song
    sings: { s: 5.4,
      on: [[0, (E) => { const m = [523, 659, 784, 659, 698, 880, 784, 1047, 988, 880, 784, 1047]; E.tune(m.map((f, i) => [f, i * 0.4, 0.42]), 'triangle', 0.1); E.tune(m.map((f, i) => [f * 1.25, i * 0.4 + 0.02, 0.36]), 'sine', 0.05); E.tune([131, 175, 196, 131, 175, 196].map((f, i) => [f, i * 0.8, 0.6]), 'triangle', 0.12); }], ...[0.4, 1.2, 2, 2.8, 3.6, 4.4].map((t, i) => [t, (E) => { E.houses(); E.all('hop'); if (i % 2) E.sea(); }]), [4.7, (E) => { E.tune([[523, 0, 0.7], [659, 0, 0.7], [784, 0, 0.7], [1047, 0, 0.7]], 'triangle', 0.08); E.bits('star', 16, 11); E.sea(); }]],
      friend(o, s, k) { const end = up(s, 4.6, 4.7); o.rot = S((s / 0.8) * PI) * 0.24 * (1 - end); o.dx = S((s / 0.8) * PI) * 0.35 * (1 - end); o.dy = beat(s + k.i * 0.2, 0.4) * 0.55 * (1 - end); o.sq = S((s / 0.2) * PI) * 0.05; o.size = 1 + (k.one ? 0.18 * up(s, 0, 0.5) * (1 - end) : 0); jumpAll(o, s, 4.7); },
      guest(o, s) { this.friend(o, s, { i: 1 }); o.rot *= -1; o.dx *= -1; },
      tick(E, s, dt) { E.each((x, y, z, i) => { if (rnd() < dt * 1.9 && s < 4.7) E.bit(NOTES[(i + Math.floor(rnd() * 3)) % 3], x + rnd() * 2 - 1, y + 4, z + 0.3, { vx: rnd() * 4 - 2, vy: 4, vr: rnd() - 0.5, size: 1.4, ms: 1500 }); }); } },

    // a merry-go-round: they dance round the visitor, who spins in the middle
    dances: { s: 5.6,
      on: [[0, (E) => { const m = [392, 523, 659, 523, 784, 659, 523, 659, 440, 587, 698, 587, 880, 698, 587, 784, 1047]; E.tune(m.map((f, i) => [f, i * 0.28, 0.2]), 'triangle', 0.1); E.tune(m.filter((_, i) => i % 2 === 0).map((f, i) => [i % 2 ? 196 : 131, i * 0.56, 0.2]), 'square', 0.035); }], ...[0.5, 1.1, 1.7, 2.3, 2.9, 3.5, 4.1].map((t, i) => [t, (E) => { E.houses(i % 2); E.all('hop'); if (i % 3 === 1) E.sea(); }]), [4.8, (E) => { E.bits('confetti', 34, 10); E.houses(); E.sound('party'); }]],
      friend(o, s, k) { const q = up(s, 0, 0.6) * (1 - up(s, 4.4, 5)), a0 = PI + (k.i / k.n) * PI * 2 + 0.4, a = a0 + s * 1.9, x = k.gx + C(a) * 4.3, z = k.gz - 2 + S(a) * 2.6; go(o, x, z, k, q); o.dy = beat(s + k.i * 0.14, 0.28) * 0.75; o.rot = S((s / 0.56) * PI) * 0.16; o.flip = S(a) > 0; jumpAll(o, s, 4.9, 0.04 * k.i); },
      guest(o, s) { o.dy = beat(s, 0.28) * 0.7; o.flip = s < 4.6 && S((s / 0.28) * PI) > 0; o.rot = S((s / 0.56) * PI) * 0.2; jumpAll(o, s, 4.9); },
      tick(E, s, dt) { if (rnd() < dt * 9) E.bit(rnd() < 0.5 ? 'star' : NOTES[Math.floor(rnd() * 3)], E.x + rnd() * 11 - 5.5, E.y + 2 + rnd() * 5, E.z - 1, { vy: 1.6, vr: rnd() * 4 - 2, size: 1.1, ms: 1100 }); } },

    // the boat up in the air, with the visitor in it
    strong: { s: 5.8, boat: true,
      on: [[0, (E) => E.sound([[120, 180, 0, 0.7, 'triangle', 0.14], [120, 220, 0.8, 0.6, 'triangle', 0.14], [160, 560, 1.5, 0.6, 'triangle', 0.16]])], [1.6, (E) => { E.sea(); E.houses(); }], [2.1, (E) => { E.sound('party'); E.all('hop'); E.bits('star', 14, 9); }], [3, (E) => { E.houses(); E.all('hop'); }], [3.8, (E) => E.sound([[400, 1500, 0, 0.6, 'sine', 0.1]])], [4.75, (E) => { E.sound('splash'); E.sound([[90, 50, 0, 0.4, 'triangle', 0.2]]); E.sea(3); E.houses(); E.all('leap'); }]],
      friend(o, s, k) {
        if (!k.one) { const w = s > 2 && s < 4.6; o.dy = w ? beat(s + k.i * 0.17, 0.36) * 1.1 : 0; o.sq = w ? 0 : -0.05 * up(s, 0.8, 1.6); jumpAll(o, s, 4.8, k.i * 0.06); return; }
        const q = up(s, 0, 0.7) * (1 - up(s, 5, 5.6)); go(o, k.gx + this.walk(s), k.gz - 0.1, k, q); o.dy = -0.5 * q + hump(s, 5, 5.6) * 2; o.sq = 0.2 * up(s, 0.7, 1) * (1 - up(s, 1.5, 1.8)) + S(s * 26) * 0.03 * hump(s, 0.7, 4.6); o.rot = S(s * 21) * 0.05 * hump(s, 0.7, 4.6); o.size = 1 + 0.2 * q;
      },
      walk: (s) => S(up(s, 2.2, 3.9) * PI * 2) * 2,
      guest(o, s) { o.dx = this.walk(s); o.dy = S(s * 24) * 0.08 * hump(s, 0.8, 1.6) + 4.3 * up(s, 1.5, 1.9) * (1 - up(s, 4.45, 4.75)) + hump(s, 3.8, 4.75) * 3.2; o.rot = up(s, 3.8, 4.7) * PI * 2 + S(s * 9) * 0.07 * hump(s, 1.8, 3.8); o.mid = s > 3.8 && s < 4.75; },
      tick(E, s, dt) { if (s > 0.8 && s < 4.5 && rnd() < dt * 12) E.bit('drop', E.x + this.walk(s) + rnd() * 3 - 1.5, E.y + 3.6, E.z + 0.3, { vx: rnd() * 5 - 2.5, vy: 2.4, g: 9, size: 1.3, ms: 700 }); } },

    // a race: three laps of the whole beach, the boat too
    runs: { s: 5.4, boat: true,
      on: [[0, (E) => E.sound([[523, 523, 0, 0.12, 'square', 0.05], [523, 523, 0.3, 0.12, 'square', 0.05], [1047, 1047, 0.6, 0.4, 'square', 0.05]])], [0.7, (E) => { const m = [392, 440, 494, 523, 587, 659, 698, 784]; E.tune(Array.from({ length: 24 }, (_, i) => [m[(i * 3) % 8] * (i > 15 ? 1.5 : 1), i * 0.15, 0.11]), 'triangle', 0.09); }], ...[1.1, 1.9, 2.7, 3.5].map((t) => [t, (E) => { E.houses(1); E.sea(); E.all('hop'); }]), [4.4, (E) => { E.sound('party'); E.bits('confetti', 34, 10); E.houses(); }]],
      lap: (s, q, x) => { const d = up(s, 0.7, 4.4) * 0.35 + lim((s - 0.7) / 3.7) * 0.65, W = 17; return ((((d * q * W + x + W / 2) % W) + W) % W) - W / 2 - x; },
      friend(o, s, k) { const on = s > 0.7 && s < 4.4, x = k.x - k.gx; o.dx = on ? this.lap(s, k.one ? 4 : 3, x) : 0; o.dy = on ? beat(s + k.i * 0.05, 0.15) * 0.5 : 0; o.rot = on ? 0.2 : -0.16 * hump(s, 0, 0.7); o.sq = s < 0.7 ? 0.12 * up(s, 0.2, 0.6) : 0; o.flip = on; jumpAll(o, s, 4.5, k.i * 0.07); },
      guest(o, s) { const on = s > 0.7 && s < 4.4; o.dx = on ? this.lap(s, 3, 0) : 0; o.rot = on ? 0.16 + S(s * 14) * 0.05 : 0; o.dy = on ? abs(S(s * 8)) * 0.7 : 0; o.flip = on; jumpAll(o, s, 4.5); },
      tick(E, s, dt) { if (s < 0.7 || s > 4.4) return; E.each((x, y, z, i) => { if (rnd() < dt * 11) E.bit(i < 0 ? 'drop' : 'smoke', x - 1.4, y + 0.4, z - 0.1, i < 0 ? { vx: -4, vy: 3, g: 9, size: 1.3, ms: 600 } : { vx: -1, vy: 0.9, size: 0.8, grow: 1.6, ms: 600, alpha: 0.8 }); }); } },

    // everybody rolls like a ball, and the boat turns over itself
    rolls: { s: 5.2,
      on: [[0, (E) => E.sound([0, 1, 2, 3].map((i) => [260 + i * 80, 900 + i * 160, i * 1.05, 0.8, 'triangle', 0.1]).concat([0, 1, 2, 3].map((i) => [900, 300, i * 1.05 + 0.8, 0.24, 'triangle', 0.07])))], ...[0.9, 1.9, 2.9, 3.9].map((t) => [t, (E) => { E.sound('knock'); E.houses(); E.sea(); E.all('turn'); }]), [4.4, (E) => { E.sound('party'); E.bits('star', 24, 9); }]],
      friend(o, s, k) { const on = s > 0.15 && s < 4.3, x = k.x - k.gx, dir = k.i % 2 ? 1 : -1, d = list.runs.lap(0.7 + lim((s - 0.15) / 4.15) * 3.7, 2, x * dir) * dir; if (on) { o.dx = d; o.rot = -up(s, 0.15, 4.3) * PI * 2 * 5 * dir; o.mid = true; o.dy = beat(s + k.i * 0.2, 0.5) * 1.1; } else { o.rot = S(s * 16) * 0.12 * hump(s, 4.3, 5.1); o.sq = S(s * 20) * 0.08 * hump(s, 4.3, 5.1); } },
      guest(o, s) { const q = (s % 1.05) / 1.05; if (s < 4.2) { o.dy = S(q * PI) * 3.8; o.rot = -q * PI * 2; o.mid = true; } else o.rot = S(s * 16) * 0.14 * hump(s, 4.2, 5.1); },
      tick(E, s, dt) { if (s < 4.3) E.each((x, y, z, i) => { if (rnd() < dt * 5) E.bit(i < 0 ? 'spark' : 'smoke', x, y + 0.3 + rnd() * 2, z - 0.1, { vy: 0.9, size: i < 0 ? 1.4 : 0.7, grow: i < 0 ? 0 : 1.4, ms: 700, alpha: 0.8 }); }); } },

    // it is dark, and then one light, and another, and the whole cove
    glows: { s: 5.8, dusk: [0, 3.9],
      on: [[0, (E) => E.sound([[330, 120, 0, 1.1, 'sine', 0.1]])], [1.5, (E) => { E.sound('glow'); E.sound([[262, 1047, 0, 0.9, 'triangle', 0.08]]); }], ...[2.1, 2.5, 2.9].map((t, i) => [t, (E) => E.sound([[[784, 988, 1175][i], [784, 988, 1175][i], 0, 0.5, 'triangle', 0.1]])]), [2.6, (E) => { for (let i = 0; i < 9; i++) E.bit('star', E.x + rnd() * 12 - 6, E.y + 1 + rnd() * 3, E.z - 2 + rnd() * 2, { vx: rnd() - 0.5, vy: 1.8 + rnd(), size: 1.4, ms: 2800, lamp: true }); }], [3.9, (E) => { E.sound([[523, 1568, 0, 0.7, 'triangle', 0.12], [784, 2093, 0.1, 0.7, 'sine', 0.08]]); E.houses(); E.bits('spark', 40, 11); }], [4.3, (E) => { E.sound('party'); E.all('leap'); E.sea(); }]],
      friend(o, s, k) { const cold = up(s, 0.3, 0.9) * (1 - up(s, 1.5, 1.8)), c = k.one ? [1, 0.86, 0.4] : COLORS[k.i % 4], at = k.one ? 1.5 : 2.1 + (k.i % 3) * 0.4, q = up(s, at, at + 0.4) * (1 - up(s, 4.6, 5.4)); go(o, k.gx, k.z, k, cold * 0.22); o.rot = S(s * 40) * 0.03 * cold; o.sq = 0.08 * cold; o.glow = [...c, q * (0.85 + 0.15 * S(s * 8 + k.i))]; o.big = k.one ? 1 + up(s, 1.6, 4) * 1.6 : 0.8; if (k.one) { o.size = 1 + 0.22 * q; o.dy = up(s, 1.5, 2.2) * (1 - up(s, 4, 4.4)) * 1.6 + S(s * 4) * 0.2 * q; } jumpAll(o, s, 4.35, k.i * 0.06); },
      guest(o, s) { const cold = up(s, 0.3, 0.9) * (1 - up(s, 1.5, 1.8)); o.rot = S(s * 40) * 0.04 * cold; o.sq = 0.12 * cold; o.glow = [1, 0.9, 0.5, up(s, 3, 3.6) * (1 - up(s, 4.6, 5.4)) * 0.9]; o.big = 1.2; jumpAll(o, s, 4.35); },
      tick(E, s, dt) { if (s > 1.6 && s < 4.6 && rnd() < dt * 14) E.bit('spark', E.x + rnd() * 11 - 5.5, E.y + rnd() * 7, E.z - rnd() * 4, { vy: 1, size: 1.3, ms: 900 }); } },

    // everybody falls asleep, until the great snore
    sleeps: { s: 6, dusk: [0.2, 4],
      on: [[0, (E) => E.tune([[523, 0, 0.4], [440, 0.4, 0.4], [349, 0.8, 0.7]], 'sine', 0.09)], ...[0, 1].map((i) => [1.4 + i * 1.1, (E) => { E.sound([[150, 90, 0, 0.55, 'sawtooth', 0.05], [500, 800, 0.62, 0.3, 'sine', 0.04]]); E.houses(2); }]), [3.55, (E) => { E.sound([[70, 210, 0, 0.75, 'sawtooth', 0.14], [55, 160, 0, 0.75, 'square', 0.05]]); E.bit('zzz', E.x + 0.5, E.y + 5, E.z + 1, { vy: 3, size: 4.6, grow: 0.6, ms: 1300 }); }], [3.7, (E) => { E.houses(); E.sea(3); E.all('shake'); }], [4.35, (E) => { E.sound([[1200, 300, 0, 0.09, 'square', 0.12]]); E.sound('party'); E.bits('drop', 12, 5); E.all('leap'); E.houses(); }], [5, (E) => E.laugh()]],
      friend(o, s, k) { const at = 0.35 + k.i * 0.22, q = up(s, at, at + 0.35) * (1 - up(s, 4.3, 4.45)), big = hump(s, 3.55, 4.35); o.rot = q * 1.4 * (k.x < k.gx ? -1 : 1) + S(s * 45) * 0.09 * big; o.dy = q * 0.9 + hump(s, 4.35, 5) * 3.2; o.sq = S(s * 2.85) * 0.07 * q - 0.1 * big; if (s > 4.95) this.giggle(o, s); },
      giggle: (o, s) => { o.dy = (o.dy || 0) + beat(s, 0.11) * 0.35; o.sq = S(s * 40) * 0.05; },
      guest(o, s) { const q = up(s, 0.8, 1.2) * (1 - up(s, 4.3, 4.45)), big = hump(s, 3.55, 4.35); o.rot = 0.3 * q + S(s * 50) * 0.08 * big; o.sq = 0.1 * q + S(s * 2.85) * 0.09 * q - 0.22 * big; o.dy = hump(s, 4.35, 5) * 3; if (s > 4.95) this.giggle(o, s); },
      over(E, s) { const q = up(s, 1.2, 1.5) * (1 - up(s, 4.33, 4.36)); if (q > 0.01) E.put('snore', E.x + 1.3, E.y + 2.6, E.z + 0.5, { size: q * (0.55 + 0.35 * S(s * 2.85) + up(s, 3.5, 4.3) * 2.2), mid: true }); },
      tick(E, s, dt) { if (s > 0.9 && s < 4.2) E.each((x, y, z, i) => { if (rnd() < dt * 1.5) E.bit('zzz', x + 0.8, y + 2.4, z + 0.3, { vx: 0.5, vy: 1.3, size: 1.9, grow: 0.7, ms: 1500 }); }); } },

    // one ball for five heads
    plays: { s: 5.6, HOP: 0.46, N: 9,
      on: [...Array.from({ length: 9 }, (_, i) => [i * 0.46, (E) => { E.sound([[330 + i * 50, 660 + i * 90, 0, 0.12, 'sine', 0.16]]); if (i % 3 === 2) { E.houses(); E.all('hop'); } }]), [4.14, (E) => E.sound([[500, 2000, 0, 0.6, 'sine', 0.09]])], [5, (E) => { E.sound([[200, 700, 0, 0.16, 'sine', 0.2]]); E.sound('party'); E.sea(3); E.houses(); E.bits('star', 24, 9); }]],
      // whose head it is on: the friend who helps, the visitor, the next one, the visitor…
      who(n, k) { return n % 2 ? -1 : (k + n / 2) % this.n; }, n: 4, first: 0,
      head(o, s, i) { const q = s / this.HOP, n = Math.round(q), h = n < this.N + 1 && this.who(n, this.first) === i ? Math.max(0, 1 - abs(q - n) * 2.4) : 0; o.dy = h * 1.1 + beat(s + i * 0.1, 0.23) * 0.16; o.sq = -h * 0.12; o.rot = S(s * 7 + i) * 0.05; },
      friend(o, s, k) { this.n = k.n; if (k.one) this.first = k.i; this.head(o, s, k.i); jumpAll(o, s, 5, k.i * 0.05); }, guest(o, s) { this.head(o, s, -1); if (s > 5) { o.sq = 0.3 * hump(s, 5, 5.25); jumpAll(o, s, 5.1); } },
      over(E, s) { const n = Math.min(this.N, Math.floor(s / this.HOP)), q = s / this.HOP - n, [ax, ay, az] = E.head(this.who(n, this.first)), end = this.N * this.HOP; let x, y, z = az, big = 2.6; if (s < end) { const [bx, by, bz] = E.head(this.who(n + 1, this.first)); x = mix(ax, bx, q); y = mix(ay, by, q) + S(q * PI) * 2.6; z = mix(az, bz, q); } else { const [bx, by, bz] = E.head(-1), u = lim((s - end) / (5 - end)); x = bx; z = bz; y = by + S(u * PI) * 9; if (s > 5) { const w = s - 5; x = bx + w * 9; y = by + 4 * w - 14 * w * w + 0.4; if (y < 0.5) return; } } E.put('ball', x, y + 0.9, z + 0.6, { size: big, mid: true, rot: s * 5 }); } },

    // up they go: the friend carries the boat over the roofs
    flies: { s: 6, boat: true,
      on: [[0, (E) => E.sound([[300, 900, 0, 0.9, 'sine', 0.08]])], [0.8, (E) => { E.sea(); E.sound('splash'); E.sound([[400, 1600, 0, 1.2, 'sine', 0.09]]); }], [1.4, (E) => { E.tune([[523, 0, 0.5], [659, 0.35, 0.5], [784, 0.7, 0.5], [1047, 1.05, 0.8], [988, 1.6, 0.4], [1175, 2, 0.8]], 'triangle', 0.09); for (let i = 0; i < 7; i++) E.bit('bird', E.x - 8 + i, E.y + 7 + rnd() * 4, E.z - 3, { vx: 3.4 + rnd() * 2, vy: rnd() * 0.8, flip: true, flap: 70 + rnd() * 30, size: 1.5, ms: 3400 }); }], ...[1.6, 2.6, 3.6].map((t) => [t, (E) => { E.houses(); E.all('hop'); }]), [4.9, (E) => { E.sound('splash'); E.sea(3); E.sound('party'); E.houses(); E.all('leap'); }]],
      high: (s) => up(s, 0.8, 2) * (1 - up(s, 4.1, 4.9)), way: (s) => S(up(s, 1.4, 4.4) * PI * 2) * 1.8,
      friend(o, s, k) { if (!k.one) { o.dy = s > 1.2 && s < 4.8 ? beat(s + k.i * 0.15, 0.4) * 0.9 : 0; o.rot = S(s * 6 + k.i) * 0.09; jumpAll(o, s, 4.95, k.i * 0.06); return; }
        const q = up(s, 0, 0.7) * (1 - up(s, 5, 5.7)); go(o, k.gx + this.way(s), k.gz + 0.1, k, q); o.sky = q; o.dy = q * (6.4 + this.high(s) * 4.6 + S(s * 7) * 0.25); o.sq = S(s * 24) * 0.1 * q; o.rot = -S(s * 2.1) * 0.12 * q; },
      guest(o, s) { o.dx = this.way(s - 0.12); o.dy = this.high(s - 0.08) * 4.6 + S(s * 7) * 0.2 * this.high(s); o.rot = S(s * 3.2) * 0.14 * this.high(s); },
      over(E, s) { const q = up(s, 0.6, 0.8) * (1 - up(s, 4.95, 5.05)); if (q < 0.5) return; const [x, y, z] = E.one(), g = this, gx = E.x + g.way(s - 0.12), gy = E.y + g.high(s - 0.08) * 4.6 + 1.1; for (const d of [-3, 3]) E.line([x + d * 0.12, y + 0.4, z + 0.2], [gx + d, gy, E.z + 0.3], 0.14); },
      tick(E, s, dt) { if (s > 0.8 && s < 4.8 && rnd() < dt * 12) E.bit('drop', E.x + this.way(s) + rnd() * 5 - 2.5, E.y + this.high(s) * 4.6 - 0.2, E.z + 0.2, { vy: -1, g: 9, size: 1.1, ms: 800 }); } },

    // one after the other, into the water: splash!
    swims: { s: 6,
      on: [...[0, 1, 2, 3].map((i) => [0.75 + i * 0.4, (E) => { E.sound('splash'); E.sound([[700 - i * 90, 160, 0, 0.2, 'sine', 0.1]]); }]), [2.9, (E) => { E.sound([[90, 50, 0, 0.4, 'triangle', 0.2]]); E.sound('splash'); E.sea(4); E.houses(); E.all('hop'); }], [3.2, (E) => E.tune([[523, 0, 0.2], [659, 0.2, 0.2], [784, 0.4, 0.2], [659, 0.6, 0.2], [784, 0.8, 0.2], [1047, 1, 0.4]], 'triangle', 0.09)], [4.7, (E) => { E.sound('splash'); E.sea(); }], [5.2, (E) => { E.sound('party'); E.bits('heart', 16, 8); }]],
      friend(o, s, k) { const n = k.one ? 0 : 1 + ((k.i + 1) % 3), t = 0.15 + n * 0.4, q = up(s, t, t + 0.6), back = up(s, 4.6, 5.2), a = PI * (1.12 + (k.i / k.n) * 2), r = (s - 1.8) * 0.9 * up(s, 1.8, 2.4), x = k.gx + C(a + r) * 4.2, z = k.gz + S(a + r) * 1.9 - 0.3; go(o, x, z, k, q * (1 - back)); o.wet = q > 0.98 && back < 0.02; o.dy = hump(s, t, t + 0.6) * 4.2 + hump(s, 4.6, 5.2) * 3.4 - (o.wet ? 1.1 + S(s * 6 + k.i) * 0.2 : 0); o.mid = s > t && s < t + 0.6; o.rot = o.mid ? q * PI * 2 : o.wet ? S(s * 6 + k.i) * 0.14 : 0; o.flip = o.wet && S(a + r) > 0; if (s > t + 0.55 && !k.me.splashed[k.i]) { k.me.splashed[k.i] = 1; k.E.splash(x, z + 0.3, 16); } },
      guest(o, s) { const h = hump(s, 2.1, 2.9); o.dy = h * 5.4 + beat(s, 0.5) * 0.3; o.rot = h ? up(s, 2.1, 2.9) * PI * 2 : 0; o.mid = h > 0; o.sq = 0.24 * hump(s, 2.9, 3.2); jumpAll(o, s, 5.2); },
      tick(E, s, dt) { if (s > 1.2 && s < 4.7) E.each((x, y, z, i) => { if (i >= 0 && rnd() < dt * 5) E.bit('drop', x + rnd() * 2 - 1, 0.6, z + 0.4, { vx: rnd() * 3 - 1.5, vy: 3, g: 9, size: 1.2, ms: 700 }); }); } },
  };
  window.VisitScenes = list;
})();

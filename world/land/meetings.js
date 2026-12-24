// What her prizes do when they meet: by themselves when two are near, and always when she takes one and leaves it beside another.
// It goes by what they are like, never by who they are: a prize that does not exist yet has its meetings already.
//
// TO ADD A MEETING: one more entry in KINDS, before the last two (which are for anybody).
//   id     its name
//   who    [first, second]: what each one must be like: a trait, 'a|b' (either), '!a' (not that one), '*' (anybody)
//   more   the same for a third and a fourth that join in, when there are some near
//   s      how many seconds it lasts
//   at     (i, n, s, m) → [x, up, z, turn, flip]: where number i of n is after s seconds, from the middle of the meeting
//   tick   (m, s, dt, W) what comes with it: notes, dust, drops… (never with "reduce motion")
//   voice  its sound, only when it is she who has put them together · bit: the little thing that says what it is
//   sea    'yes': on the water · night: only when it is dark
// Traits: the way it goes (walks, flies, swims) and what its corner says of it (sings, dances, rolls, glows…: shared/world.js). A prize
// of which nothing more is said has a character all the same, always the same one: see NATURE.
window.Meetings = (() => {
  const { ss, mix, hash } = Land, S = Math.sin, C = Math.cos, PI2 = Math.PI * 2, abs = Math.abs, hop = (v) => abs(S(v));
  const WAYS = ['walks', 'flies', 'swims'], NATURE = ['sings', 'dances', 'strong', 'runs', 'sleeps', 'plays'];
  const natureOf = (id, traits) => { const t = traits && traits.length ? traits : ['walks']; return t.some((x) => !WAYS.includes(x)) ? t : [...t, NATURE[hash(id) % NATURE.length]]; };
  const like = (t, want) => want === '*' || want.split('|').some((w) => (w[0] === '!' ? !t.traits.includes(w.slice(1)) : t.traits.includes(w)));
  const row = (i, n, w) => (i - (n - 1) / 2) * w, T = 4.1;   // T: how tall a prize is
  const lap = (s, turns, all) => ss(0, 1, s / all) * PI2 * turns;

  const KINDS = [
    // Two who sing make a choir: a wave goes through it, and the more they are the better it sounds
    { id: 'choir', who: ['sings', 'sings'], more: 'sings', s: 9, bit: 'note',
      at: (i, n, s) => [row(i, n, 3.2), hop(s * 2.6 - i * 0.7) * 0.5, abs(row(i, n, 0.8)), S(s * 2.6 - i * 0.7) * 0.13],
      voice: [[262, 262, 0, 0.5, 'sine', 0.1], [330, 330, 0.3, 0.5, 'sine', 0.1], [392, 392, 0.6, 0.5, 'sine', 0.1], [523, 523, 0.9, 1.3, 'sine', 0.1], [659, 659, 0.9, 1.3, 'sine', 0.06], [784, 784, 0.9, 1.3, 'sine', 0.05]],
      tick(m, s, dt, W) { if (Math.random() < dt * 4) { const t = m.all[Math.floor(Math.random() * m.all.length)]; W.bit('note', t.x, t.y + T, t.z + 0.2, { vx: Math.random() - 0.5, vy: 1.9, size: 1.5, ms: 1700 }); } } },
    // One sings, and the other dances round it
    { id: 'show', who: ['sings', 'dances'], more: 'dances', s: 9, bit: 'note',
      at: (i, n, s) => { if (!i) return [0, hop(s * 3) * 0.3, 0, S(s * 3) * 0.12]; const a = 0.6 + lap(s, 3, 9) + ((i - 1) / Math.max(1, n - 1)) * PI2; return [C(a) * 3.6, hop(s * 6 + i) * 0.7, S(a) * 2, S(s * 6) * 0.16, S(a) < 0]; },
      voice: [[392, 392, 0, 0.16, 'triangle', 0.1], [523, 523, 0.18, 0.16, 'triangle', 0.1], [659, 659, 0.36, 0.16, 'triangle', 0.1], [523, 523, 0.54, 0.16, 'triangle', 0.1], [784, 784, 0.72, 0.4, 'triangle', 0.1]],
      tick(m, s, dt, W) { const t = m.all[0]; if (Math.random() < dt * 3) W.bit('note', t.x, t.y + T, t.z + 0.2, { vx: (Math.random() - 0.5) * 2, vy: 1.6, size: 1.4, ms: 1500 }); } },
    // Two who dance go round together, and let go with a turn
    { id: 'waltz', who: ['dances', 'dances'], s: 8, bit: 'heart',
      at: (i, n, s) => { const a = lap(s, 4, 8) + i * Math.PI, r = 1.7 + ss(6.6, 7.6, s) * 1.6; return [C(a) * r, hop(s * 4.7) * 0.45 + S(ss(6.6, 8, s) * Math.PI) * 1.8, S(a) * r * 0.5, S(s * 4.7) * 0.14, C(a) < 0]; },
      voice: [[392, 392, 0, 0.3, 'triangle', 0.1], [494, 494, 0.3, 0.15, 'triangle', 0.08], [494, 494, 0.5, 0.15, 'triangle', 0.08], [440, 440, 0.75, 0.3, 'triangle', 0.1], [587, 587, 1.05, 0.15, 'triangle', 0.08], [587, 587, 1.25, 0.3, 'triangle', 0.08]],
      tick(m, s, dt, W) { if (s > 6.7 && !m.did) { m.did = 1; m.all.forEach((t) => W.burst(t, 'star', 6, 0.7)); } } },
    // Who flies carries who walks: up, a turn over the roofs, and gently down
    { id: 'carry', who: ['flies', '!flies'], s: 9, bit: 'heart',
      at: (i, n, s) => { const up = ss(0.5, 2.4, s) * (1 - ss(6.8, 8.6, s)), a = lap(s, 1, 9); return [S(a) * 5 * up, (i ? 0 : T * 0.86) + up * 6 + S(s * 3) * 0.25 * up, (C(a) - 1) * 1.5 * up + (i ? 0 : 0.05), S(s * 2.2 + i) * 0.1, C(a) > 0]; },
      voice: [[330, 990, 0, 1.1, 'sine', 0.1], [880, 1320, 1, 0.5, 'sine', 0.06]],
      tick(m, s, dt, W) { const t = m.all[1]; if (s > 1.5 && s < 7.4 && Math.random() < dt * 5) W.bit('spark', t.x + Math.random() * 2 - 1, t.y, t.z, { vy: -0.6, size: 1.2, ms: 900 }); } },
    // Who flies stands on the back of who swims, and off they go over the waves
    { id: 'surf', who: ['swims', 'flies'], s: 9, sea: 'yes', bit: 'drop',
      at: (i, n, s) => { const a = lap(s, 2, 9), w = hop(s * 2.4); return [S(a) * 6, (i ? T * 0.72 : 0) + w * (i ? 1.5 : 0.5), S(a * 2) * 1.1 + i * 0.05, C(s * 2.4) * (i ? -0.12 : 0.1), C(a) > 0]; },
      voice: [[300, 700, 0, 0.5, 'sine', 0.1], [700, 300, 0.5, 0.5, 'sine', 0.08]],
      tick(m, s, dt, W) { const t = m.all[0]; if (Math.random() < dt * 9) W.bit('drop', t.x, 0.4, t.z + 0.3, { vx: (Math.random() - 0.5) * 3, vy: 3 + Math.random() * 2, g: 11, size: 1.3, ms: 800, die: true }); } },
    // Two who swim race: neck and neck, and today one wins and tomorrow the other
    { id: 'race', who: ['swims', 'swims'], more: 'swims', s: 8.5, sea: 'yes', bit: 'star',
      at: (i, n, s, m) => { const k = Math.min(1, s / 6.6), a = k * PI2 * 1.5, w = (m.turn + i) % n === 0 ? 0.5 * ss(0.7, 1, k) : 0, x = -C(a + w) * 7; return [x, s > 6.8 && w ? S(Math.min(1, (s - 6.8) / 1.1) * Math.PI) * 4 : 0, i * 1.9 - 1 + S(s * 5 + i * 2) * 0.12, s > 6.8 ? 0 : S(s * 7 + i) * 0.08, S(a + w) > 0]; },
      voice: [[392, 392, 0, 0.14, 'square', 0.05], [392, 392, 0.3, 0.14, 'square', 0.05], [784, 784, 0.6, 0.5, 'square', 0.05]],
      tick(m, s, dt, W) { for (const t of m.all) if (s < 6.6 && Math.random() < dt * 7) W.bit('drop', t.x - (t.flip ? 1.6 : -1.6), 0.3, t.z + 0.3, { vx: t.flip ? -2 : 2, vy: 2.5 + Math.random() * 2, g: 11, size: 1.2, ms: 700, die: true }); if (s > 6.9 && !m.did) { m.did = 1; const t = m.all.find((q, i) => (m.turn + i) % m.all.length === 0); W.burst(t, 'star', 12, 0.8); W.ring(t.x, t.z); } } },
    // Who swims blows, and the other goes up and down on the jet
    { id: 'jet', who: ['swims', '!swims'], s: 8, bit: 'drop',
      at: (i, n, s) => { const up = ss(0.8, 1.6, s) * (1 - ss(6.6, 7.6, s)); return i ? [mix(3.4, 0, ss(0, 0.8, s)) + ss(6.6, 7.6, s) * 3.4, up * (T * 0.8 + 2.6 + S(s * 3.4) * 0.9), 0.05, S(s * 5) * 0.14 * up] : [0, 0, 0, S(s * 9) * 0.03 * up]; },
      voice: [[1500, 380, 0, 0.3, 'sine', 0.07], [380, 1700, 0.3, 0.5, 'sine', 0.06]],
      tick(m, s, dt, W) { const t = m.all[0]; if (s > 0.8 && s < 7.2) for (let q = dt * 40; q > Math.random(); q--) W.bit('drop', t.x + (Math.random() - 0.5) * 0.9, t.y + T * 0.8, t.z + 0.1, { vx: (Math.random() - 0.5) * 4, vy: 6 + Math.random() * 3, g: 13, size: 1.6, ms: 1100 }); } },
    // Who rolls, or is strong, takes the other for a ride on its head
    { id: 'lift', who: ['rolls|strong', '*'], s: 9, bit: 'spark',
      at: (i, n, s) => { const a = lap(s, 2, 9), on = ss(0, 0.7, s) * (1 - ss(8.2, 9, s)); return i ? [S(a) * 4.6 + (1 - on) * 3.2, on * T * 0.86 + S(on * Math.PI) * 1.6 + hop(s * 7) * 0.2 * on, -C(a) * 2 + 2.05, S(s * 7) * 0.09, C(a) > 0] : [S(a) * 4.6, hop(s * 7) * 0.14, -C(a) * 2 + 2, S(s * 7) * 0.06, C(a) > 0]; },
      voice: [[196, 392, 0, 0.3, 'triangle', 0.12], [262, 523, 0.3, 0.4, 'triangle', 0.12]],
      tick(m, s, dt, W) { const t = m.all[0]; if (Math.random() < dt * 5) W.bit('smoke', t.x + (t.flip ? -1.4 : 1.4), t.y + 0.3, t.z, { vy: 0.7, size: 0.45, grow: 1.2, ms: 700, alpha: 0.7 }); } },
    // Two who roll, or run, race twice round
    { id: 'rally', who: ['rolls|runs', 'rolls|runs'], more: 'rolls|runs', s: 8, bit: 'star',
      at: (i, n, s, m) => { const k = Math.min(1, s / 6.4), win = (m.turn + i) % n === 0, a = k * PI2 * 2 + (win ? 0.55 : 0) * ss(0.55, 1, k), r = 4.6 + i * 1.5; return [S(a) * r, s > 6.6 && win ? hop((s - 6.6) * 5) * 1.8 : hop(s * 9 + i) * 0.22, -C(a) * r * 0.42 + 1.9, C(a) > 0 ? -0.12 : 0.12, C(a) > 0]; },
      voice: [[392, 392, 0, 0.12, 'square', 0.05], [392, 392, 0.25, 0.12, 'square', 0.05], [784, 784, 0.5, 0.4, 'square', 0.05]],
      tick(m, s, dt, W) { for (const t of m.all) if (s < 6.4 && Math.random() < dt * 7) W.bit('smoke', t.x, t.y + 0.3, t.z - 0.1, { vy: 0.8, size: 0.45, grow: 1.3, ms: 750, alpha: 0.75 }); if (s > 6.7 && !m.did) { m.did = 1; W.burst(m.all.find((q, i) => (m.turn + i) % m.all.length === 0), 'star', 12, 0.8); } } },
    // Two who fly draw loops in the sky
    { id: 'loops', who: ['flies', 'flies'], more: 'flies', s: 9, bit: 'heart',
      at: (i, n, s) => { const a = lap(s, 3, 9) + (i / n) * PI2, on = ss(0, 1.4, s) * (1 - ss(7.8, 9, s)); return [S(a) * 3.8 * on + row(i, n, 3.4) * (1 - on), 1 + on * (5.2 - C(a) * 3), i * 0.1, S(a) * 0.35 * on, C(a) > 0]; },
      voice: [[523, 1047, 0, 0.5, 'sine', 0.08], [1047, 523, 0.5, 0.5, 'sine', 0.08], [523, 1319, 1, 0.6, 'sine', 0.08]],
      tick(m, s, dt, W) { for (const t of m.all) if (s > 0.8 && s < 8 && Math.random() < dt * 9) W.bit('spark', t.x, t.y + 1.6, t.z - 0.05, { size: 1.3, ms: 1300 }); } },
    // In the dark, who has light shows the way, and lanterns go up
    { id: 'lantern', who: ['glows', '*'], more: '*', s: 9, night: true, bit: 'spark',
      at: (i, n, s) => { const a = lap(s, 1, 9) + (i / n) * PI2; return i ? [C(a) * 3.2, hop(s * 3 + i) * 0.3, S(a) * 1.7, S(s * 3 + i) * 0.08, S(a) < 0] : [0, 0.5 + S(s * 2) * 0.3, 0, S(s * 2) * 0.08]; },
      voice: [[784, 784, 0, 0.6, 'sine', 0.07], [988, 988, 0.2, 0.6, 'sine', 0.06], [1175, 1175, 0.4, 0.9, 'sine', 0.06]],
      tick(m, s, dt, W) { m.all[0].lit = W.now + 400; if (s > (m.did || 0.6)) { m.did = s + 1.3; const t = m.all[0]; W.bit('lantern', t.x + (Math.random() - 0.5) * 3, t.y + T, t.z + 0.2, { vx: (Math.random() - 0.5) * 0.6, vy: 1.8, size: 1.1, ms: 5000, lamp: true }); } } },
    // Who is always sleepy: the other one falls asleep too, until a snore wakes them both
    { id: 'nap', who: ['sleeps', '*'], more: 'sleeps', s: 9, bit: 'zzz',
      at: (i, n, s) => { const z = ss(0.6, 2, s) * (1 - ss(7.3, 7.4, s)), side = i % 2 ? -1 : 1; return [row(i, n, 2.9), s > 7.4 ? S(Math.min(1, (s - 7.4) / 0.9) * Math.PI) * 2.6 : 0, i * 0.05, side * -0.24 * z + S(s * 1.6) * 0.03 * z, row(i, n, 1) < 0]; },
      voice: [[392, 330, 0, 0.6, 'sine', 0.08], [330, 262, 0.7, 0.9, 'sine', 0.08]],
      tick(m, s, dt, W) { if (s > 1.6 && s < 7.2 && Math.random() < dt * 1.7) { const t = m.all[Math.floor(Math.random() * m.all.length)]; W.bit('zzz', t.x + 0.5, t.y + T * 0.9, t.z + 0.2, { vx: 0.5, vy: 1, size: 1.4, grow: 0.8, ms: 2000 }); } if (s > 7.4 && !m.did) { m.did = 1; m.all.forEach((t) => W.burst(t, 'spark', 7, 0.8)); } } },
    // Who likes to play throws the ball, higher every time
    { id: 'catch', who: ['plays', '*'], more: 'plays', s: 9, bit: 'heart',
      at: (i, n, s, m) => { const b = m.ballAt(s, n); return [row(i, n, 5.4), b.to === i && b.k > 0.82 ? 0.5 : b.from === i && b.k < 0.2 ? S(b.k * 5 * Math.PI) * 0.9 : 0, i % 2 ? 0.2 : 0, 0, row(i, n, 1) < 0]; },
      voice: [[330, 660, 0, 0.18, 'sine', 0.14], [660, 330, 0.5, 0.18, 'sine', 0.12]],
      ball: (m, s) => { if (s > 8.6) return null; const n = m.all.length, b = m.ballAt(s, n), a = m.all[b.from], c = m.all[b.to]; return [mix(a.x, c.x, b.k), mix(a.y, c.y, b.k) + T * 0.75 + S(b.k * Math.PI) * (2.4 + b.nth * 0.7), mix(a.z, c.z, b.k) + 0.3, s * 5]; } },
    // Two who walk play at catching each other, and then it is the other one's turn
    { id: 'tag', who: ['walks', 'walks'], more: 'walks', s: 8, bit: 'heart',
      at: (i, n, s) => { const back = s > 4, a = (back ? 4 - (s - 4) : s) * 1.7 + (back ? -1 : 1) * (i * 0.95), r = 3.7; return [C(a) * r, hop(s * 8 + i * 2) * 0.55, S(a) * r * 0.55, S(s * 8 + i) * 0.1, S(a) < 0 === !back]; },
      voice: [[523, 784, 0, 0.12, 'triangle', 0.12], [587, 880, 0.18, 0.12, 'triangle', 0.12], [659, 988, 0.36, 0.2, 'triangle', 0.12]],
      tick(m, s, dt, W) { if (s > 4 && !m.did) { m.did = 1; W.burst(m.all[0], 'star', 6, 0.8); } } },
    // Anybody with anybody: how glad they are
    { id: 'friends', who: ['*', '*'], more: '*', s: 6, bit: 'heart',
      at: (i, n, s) => { const near = ss(0.4, 1.1, s) * (1 - ss(5, 5.8, s)); return [row(i, n, mix(4.4, 2.7, near)), hop(s * 4.4) * 0.7 * near, 0, row(i, n, 1) * 0.18 * near + S(s * 8.8) * 0.05, row(i, n, 1) < 0]; },
      voice: [[587, 587, 0, 0.12, 'triangle', 0.1], [784, 784, 0.13, 0.12, 'triangle', 0.1], [988, 988, 0.26, 0.3, 'triangle', 0.1]] },
  ];

  // ---------- Which meeting it will be ----------
  // Of those that suit them, the one that has not been seen for the longest; “friends” only when there is no other
  const roles = (k, a, b) => (like(a, k.who[0]) && like(b, k.who[1]) ? [a, b] : like(b, k.who[0]) && like(a, k.who[1]) ? [b, a] : null);
  const suits = (a, b, env = {}) => KINDS.filter((k) => (!k.night || env.night > 0.4) && !(k.sea && env.land) && roles(k, a, b));
  function choose(a, b, seen, env) { const list = suits(a, b, env), good = list.filter((k) => k.id !== 'friends'); return (good.length ? good : list).reduce((m, k) => ((seen[k.id] || 0) < (seen[m.id] || 0) ? k : m)); }

  // ---------- On the land ----------
  //   const meet = Meetings.on(W, crowd)   think: by itself · together: she has put them side by side · hold, carry, drop: one in her finger
  function on(W, crowd) {
    const { live } = W, going = [], seen = {}; let next = 0, turn = 0, held = null;
    const height = (x, z) => Math.max(0, W.built.height(x, z)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), free = (t) => t.prize && !t.meet && !t.held && !t.hidden && !t.car && t.traits;
    const ballAt = (s, n) => { const q = s / 1.35, nth = Math.floor(q), from = nth % n; return { nth, from, to: (from + 1) % n, k: q % 1 }; };
    // they go back to what they were doing, on foot and with no jump: how far they are from it melts away
    function back(t) { t.meet = null; t.tilt = 0; t.gait = 0; t.rest = W.now + 24000 + (hash(t.art) % 9) * 1000; if (t.path) crowd.onPath(t, t.x, t.z, t.at0); t.off = { x: t.at0.x, y: t.at0.y, z: t.at0.z, t0: W.now, from: true }; if (W.calm) { Object.assign(t, t.was); t.off = null; crowd.still(); } }
    function end(m) { const i = going.indexOf(m); if (i >= 0) going.splice(i, 1); if (m.thing && m.thing.used === m) m.thing.used = null; m.all.forEach((t) => { t.at0 = { x: t.x, y: t.y, z: t.z }; if (t.meet === m) back(t); }); }
    function start(kind, two, x, z, hers) {
      const r = roles(kind, two[0], two[1]) || two, all = [...r], n = kind.more ? live.filter((t) => free(t) && !all.includes(t) && like(t, kind.more) && Math.hypot(t.x - x, t.z - z) < 9 && !(kind.sea && !t.sea) && !(t.sea && !kind.sea)).slice(0, 2) : [];
      all.push(...n); const m = { kind, all, x, z, t0: W.now, go: 0, hers, turn: turn++, ballAt, base: kind.sea ? 0 : height(x, z) }; seen[kind.id] = W.now;
      all.forEach((t, i) => { if (!t.was || !W.calm) t.was = { x: t.x, y: t.y, z: t.z }; t.meet = m; t.mi = i; t.off = null; t.wait = 0; });
      if (hers && kind.voice) W.voice(kind.voice); going.push(m); if (W.calm) { all.forEach((t) => pose(m, t, 1.6, 1)); all.forEach((t) => W.burst(t, kind.bit, 3, 0.9)); W.after(kind.s * 700, () => end(m)); } return m;
    }
    // she has put a thing there, and they use it (def.use, world/things.js): a meeting like the others, with the thing in its middle
    function use(t, who, hers) {
      const u = t.def.use, side = t.flip ? -1 : 1, kind = { id: `use:${t.id}`, s: u.s, bit: 'heart', voice: u.voice || [[587, 587, 0, 0.12, 'triangle', 0.1], [784, 784, 0.13, 0.22, 'triangle', 0.1]], at(i, n, s) { const [x, up, z, turn = 0, flip] = u.at(i, n, s, t, W); return [x * side, up, z, turn * side, flip === undefined ? undefined : flip !== (side < 0)]; }, tick: u.tick && ((m, s, dt) => u.tick(t, s, dt, W)) };
      who.forEach((o) => { if (o.meet) end(o.meet); }); const m = { kind, all: who, x: t.at[0], z: t.at[1], t0: W.now, go: 0, hers, turn: 0, ballAt, base: t.y, thing: t }; t.used = m;
      who.forEach((o, i) => { if (!o.was || !W.calm) o.was = { x: o.x, y: o.y, z: o.z }; o.meet = m; o.mi = i; o.off = null; o.wait = 0; }); if (hers) W.voice(kind.voice); going.push(m); if (W.calm) { who.forEach((o) => { pose(m, o, 1.9, 1); W.burst(o, 'heart', 3, 0.9); }); W.after(u.s * 700, () => end(m)); } return m;
    }
    function pose(m, t, s, q) {
      const [dx, up, dz, tilt = 0, flip] = m.kind.at(t.mi, m.all.length, s, m), x = m.x + dx, z = m.z + dz, y = Math.max(m.kind.sea || m.wet ? -0.25 : 0, mix(m.base, height(x, z), up > 1.2 || m.thing ? 0 : 1)) + up;
      if (flip !== undefined) t.flip = !!flip; else if (Math.abs(x - t.x) > 0.03) t.flip = x > t.x; t.x += (x - t.x) * q; t.z += (z - t.z) * q; t.y += (y - t.y) * q; t.tilt = tilt * q;
    }
    function move(dt) {
      const now = W.now;
      for (const m of [...going]) {
        if (m.all.some((t) => !live.includes(t))) { end(m); continue; } if (W.calm) continue;
        if (!m.go) { // first they come to the place
          let far = 0; for (const t of m.all) { const [dx, up, dz] = m.kind.at(t.mi, m.all.length, 0, m), x = m.x + dx, z = m.z + dz, d = Math.hypot(x - t.x, z - t.z), k = Math.min(1, (dt * (m.hers ? 11 : 6.5)) / (d || 1)); if (d > 0.05) t.flip = x > t.x; t.x += (x - t.x) * k; t.z += (z - t.z) * k; t.gait = (t.gait || 0) + dt * 11; const y = (t.sea && m.kind.sea ? -0.25 : height(t.x, t.z)) + up; t.y += (y - t.y) * Math.min(1, dt * 9); far = Math.max(far, d); }
          if (far > 0.4 && now - m.t0 < 3600) continue; m.go = now; m.all.forEach((t) => { t.gait = 0; }); continue;
        }
        const s = (now - m.go) / 1000; if (s > m.kind.s) { end(m); continue; } m.all.forEach((t) => pose(m, t, s, Math.min(1, dt * (s < 0.6 ? 8 : 22)))); if (m.kind.tick) m.kind.tick(m, s, dt, W);
      }
    }
    const balls = () => (W.calm ? [] : going.map((m) => (m.go && m.kind.ball ? m.kind.ball(m, (W.now - m.go) / 1000) : null)).filter(Boolean));
    // by themselves: from time to time, two that are near and that she can see, and never more than two meetings at once
    function think() {
      if (W.now < next || W.calm || held || W.v > 62) return; next = W.now + 1600; if (going.length >= 2 || W.busy) return;
      const wide = W.v * 0.5, can = live.filter((t) => free(t) && !(t.rest > W.now) && !t.off && Math.abs(t.x - W.at[0]) < wide && Math.abs(t.z - W.at[1]) < wide * 1.3); let best = null, top = 1e18;
      for (let i = 0; i < can.length; i++) for (let j = i + 1; j < can.length; j++) { const a = can[i], b = can[j], d = dist(a, b); if (d > 12 || !!a.sea !== !!b.sea && d > 9) continue; const k = choose(a, b, seen, { night: W.light.night, land: !a.sea && !b.sea }); if (k.id === 'friends') continue; const v = (seen[k.id] || 0) + d * 400; if (v < top) { top = v; best = [k, a, b]; } }
      if (!best) return; const [k, a, b] = best, sea = a.sea ? a : b.sea ? b : null, p = sea ? [sea.x, sea.z] : a.group || !b.group ? [a.x, a.z] : [b.x, b.z]; start(k, [a, b], p[0], p[1], false); next = W.now + 5200;
    }

    // ---------- One of them in her finger ----------
    const NEAR = 5.6;
    const beside = (t) => live.filter((o) => o !== t && o.prize && !o.hidden && !o.car && o.traits && dist(o, t) < NEAR).sort((a, b) => dist(a, t) - dist(b, t))[0];
    function hold(t) { if (t.meet) { const m = t.meet; end(m); } if (!t.was || !t.off) t.was = { x: t.x, y: t.y, z: t.z }; if (t.car) { t.car = 0; t.was = null; } held = t; t.held = true; t.off = null; t.gait = 0; t.up = 0; t.said = null; t.move = null; W.voice('pop'); }
    function carry(x, z, dt) {
      const t = held; if (!t) return; const q = W.calm ? 1 : Math.min(1, dt * 20), dx = x - t.x; if (Math.abs(dx) > 0.05) t.flip = dx > 0; t.x += dx * q; t.z += (z - t.z) * q; t.up += (1.5 - t.up) * (W.calm ? 1 : Math.min(1, dt * 12)); t.ground = height(t.x, t.z); t.y = t.ground + t.up; t.tilt = W.calm ? 0 : Math.max(-0.4, Math.min(0.4, dx * -0.16)) + S(W.now / 130) * 0.05;
      const o = beside(t); if (o !== t.said) { t.said = o; if (o) { W.move(o, 'hop'); W.voice('hello'); if (!o.meet) o.flip = t.x > o.x; } }
      const g = !o && !t.sea && W.useNear ? W.useNear(t) : null; if (g !== t.saidOf) { t.saidOf = g; if (g) { W.move(g, 'squash'); W.voice('hello'); } }   // the one that would be its partner is glad already
    }
    // → what happens: the id of the meeting, 'train' or '' (it was alone: it is glad, and goes back to its own in a while)
    function drop() {
      const t = held; if (!t) return ''; held = null; t.held = false; t.tilt = 0; t.y = t.ground; const o = beside(t), wet = W.built.height(t.x, t.z) < 0.15, car = crowd.train.cars.find((c) => c.car && Math.hypot(c.x - t.x, c.z - t.z) < 3.4 && !t.sea); if (!t.was) t.was = { x: t.x, y: t.y, z: t.z };
      if (car && !o) { live.forEach((q) => { if (q.car === car.car) { q.car = 0; if (q.path) crowd.onPath(q, q.x, q.z); } }); t.car = car.car; W.move(t, 'hop'); W.move(car, 'squash'); W.voice('steam'); return 'train'; }
      const thing = W.useNear && !wet && !t.sea ? W.useNear(t) : null; if (thing && !(o && dist(o, t) < dist(thing, t))) { use(thing, [t], true); return `use:${thing.id}`; }
      if (wet) { W.ring(t.x, t.z); W.voice('splash'); W.burst(t, 'drop', 12, 0.2); } else { W.move(t, 'squash'); W.voice('pop'); }
      if (o) { if (o.meet) end(o.meet); const k = choose(t, o, seen, { night: W.light.night, land: !(wet || o.sea) }), x = (t.x + o.x) / 2, z = (t.z + o.z) / 2, m = start(k, [t, o], x, z, true); m.wet = wet; return k.id; }
      const alone = { kind: wet ? ALONE.wet : ALONE.dry, all: [t], x: t.x, z: t.z, t0: W.now, go: W.now, hers: true, turn: 0, ballAt, base: height(t.x, t.z), wet }; t.meet = alone; t.mi = 0; going.push(alone); if (W.calm) W.after(3200, () => end(alone)); return '';
    }
    const ALONE = {
      dry: { id: 'alone', s: 5, at: (i, n, s) => [S(s * 1.3) * 0.8, hop(s * 3.4) * 0.5 * ss(0.5, 1, s), 0, S(s * 3.4) * 0.1] },
      wet: { id: 'swim', s: 3.4, at: (i, n, s) => [S(s * 2) * 0.7, S(s * 5) * 0.16, 0, S(s * 6) * 0.16] },
    };
    // Whoever had wandered off melts back into what it was doing (crowd.js calls it round its own movement)
    function before(t) { if (t.off && !t.off.from) { t.x -= t.off.cx; t.z -= t.off.cz; t.y -= t.off.cy; } }
    function after(t, dt) {
      const o = t.off; if (!o) return; if (o.from) { o.dx = o.x - t.x; o.dy = o.y - t.y; o.dz = o.z - t.z; o.ms = 500 + Math.hypot(o.dx, o.dz) * 190; o.from = false; }
      const k = (W.now - o.t0) / o.ms; if (k >= 1) { t.off = null; t.gait = t.path ? t.gait : 0; return; } const e = 1 - ss(0, 1, k), x = t.x + o.dx * e; o.cx = o.dx * e; o.cz = o.dz * e; if (o.ms > 700) t.flip = o.dx < 0; t.x = x; t.z += o.cz; const y = t.orbit || t.hover ? t.y + o.dy * e : t.sea && W.built.height(t.x, t.z) < 0 ? -0.3 : height(t.x, t.z); o.cy = y - t.y; t.y = y; t.gait = (t.gait || 0) + dt * 9;
    }
    return { going, seen, think, move, use, balls, hold, carry, drop, beside, before, after, end, get held() { return held; }, together: (a, b) => { const k = choose(a, b, seen, { night: W.light.night, land: !(a.sea || b.sea) }); return start(k, [a, b], (a.x + b.x) / 2, (a.z + b.z) / 2, true); }, start: (id, a, b) => start(KINDS.find((k) => k.id === id), [a, b], (a.x + b.x) / 2, (a.z + b.z) / 2, true) };
  }
  return { KINDS, NATURE, natureOf, suits, choose, roles, on };
})();

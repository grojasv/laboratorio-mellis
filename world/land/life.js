// What makes the island live: the hours of the day, how things move and sound, what answers when it is touched, today's surprise.
// All of it data plus small functions; adding one is adding an entry. (The seasons, the feasts and the weather are in year.js.)
window.Life = (() => {
  const { ss, mix } = Land, L = (ca, es, en) => ({ ca, es, en });
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

  // ---------- The hours. Each line is the light at one moment of the day; in between they melt ----------
  // sun: where it is (east +, west −) and how high. night: how much the lamps count
  const HOURS = [
    { h: 5.6, top: '#141a52', low: '#3d4c9c', light: [0.46, 0.58, 1.02], shade: [0.27, 0.32, 0.74], sea: ['#2f8fb8', '#235fae', '#1a3488'], sun: [-0.5, 0.5], night: 1, glit: 0.7, dark: [0.05, 0.05, 0.24, 0.30] },
    { h: 7.2, top: '#7fb0f5', low: '#ffd3b8', light: [1.13, 0.95, 0.84], shade: [0.80, 0.66, 0.88], sea: ['#c9f2dc', '#62cdd8', '#4a8ad6'], sun: [0.85, 0.34], night: 0.35, glit: 0.9, dark: [0.22, 0.16, 0.45, 0.30] },
    { h: 9, top: '#4fb2f5', low: '#d9f5ff', light: [1.07, 1.03, 0.95], shade: [0.76, 0.76, 0.95], sea: ['#a6f2e0', '#3fcfd6', '#2b86d8'], sun: [0.66, 0.62], night: 0, glit: 0.35, dark: [0.18, 0.18, 0.45, 0.30] },
    { h: 13, top: '#3aa6f2', low: '#d2f2ff', light: [1.06, 1.05, 1.0], shade: [0.77, 0.79, 0.97], sea: ['#b2f7e6', '#35d0d4', '#2484dc'], sun: [0.12, 1.15], night: 0, glit: 0.2, dark: [0.18, 0.18, 0.45, 0.28] },
    { h: 16.4, top: '#5fa6f2', low: '#ffeec4', light: [1.10, 0.99, 0.84], shade: [0.74, 0.68, 0.88], sea: ['#bdf3d8', '#46c8cc', '#3a7fd0'], sun: [-0.62, 0.52], night: 0, glit: 0.5, dark: [0.24, 0.15, 0.42, 0.30] },
    { h: 18.2, top: '#6f7fe0', low: '#ffbf7d', light: [1.16, 0.98, 0.76], shade: [0.74, 0.62, 0.86], sea: ['#ffd8a8', '#5fc0cf', '#4a78cc'], sun: [-0.92, 0.26], night: 0.22, glit: 1.2, dark: [0.28, 0.12, 0.42, 0.34] },
    { h: 19.4, top: '#45439c', low: '#ff8f8f', light: [0.94, 0.80, 0.92], shade: [0.50, 0.47, 0.86], sea: ['#f0a8b8', '#6f86cc', '#4a4fae'], sun: [-0.95, 0.2], night: 0.7, glit: 1.0, dark: [0.14, 0.08, 0.34, 0.28] },
    { h: 21, top: '#141a52', low: '#3d4c9c', light: [0.46, 0.58, 1.02], shade: [0.27, 0.32, 0.74], sea: ['#2f8fb8', '#235fae', '#1a3488'], sun: [0.5, 0.5], night: 1, glit: 0.7, dark: [0.05, 0.05, 0.24, 0.30] },
  ].map((k) => ({ ...k, top: hex(k.top), low: hex(k.low), sea: k.sea.map(hex) }));
  const PARTS = [{ id: 'morning', h: 9.4, icon: '🌅' }, { id: 'noon', h: 13, icon: '☀️' }, { id: 'evening', h: 18, icon: '🌇' }, { id: 'night', h: 22, icon: '🌙' }];
  // The sun of the Balearics, month by month: [rises, sets]. The clock becomes the island's hour, where the sun always rises at 7 and sets at 19
  const SUN = [[8.1, 17.8], [7.7, 18.4], [7, 18.9], [7.3, 20.4], [6.6, 20.9], [6.3, 21.3], [6.6, 21.2], [7, 20.7], [7.5, 19.9], [8, 19.1], [7.5, 17.5], [8, 17.4]];
  function hourOf(date) { const [a, b] = SUN[date.getMonth()], h = date.getHours() + date.getMinutes() / 60; return h < a ? mix(-3, 7, (h + 24 - b) / (24 - b + a)) : h > b ? 19 + ((h - b) / (24 - b + a)) * 10 : 7 + ((h - a) / (b - a)) * 12; }
  function light(hour, out) {
    const h = ((hour % 24) + 24) % 24; let a = HOURS[HOURS.length - 1], b = HOURS[0], t = 0;
    if (h > HOURS[0].h && h < HOURS[HOURS.length - 1].h) for (let i = 0; i < HOURS.length - 1; i++) if (h >= HOURS[i].h && h <= HOURS[i + 1].h) { a = HOURS[i]; b = HOURS[i + 1]; t = (h - a.h) / (b.h - a.h); break; }
    const v = (x, y) => x.map((q, i) => mix(q, y[i], t)), o = out || {};
    o.top = v(a.top, b.top); o.low = v(a.low, b.low); o.light = v(a.light, b.light); o.shade = v(a.shade, b.shade); o.sea = a.sea.map((s, i) => v(s, b.sea[i])); o.dark = v(a.dark, b.dark); o.night = mix(a.night, b.night, t); o.glitter = mix(a.glit, b.glit, t);
    const [x, y] = v(a.sun, b.sun), z = 0.55, len = Math.hypot(x, y, z); o.sun = [x / len, y / len, z / len];
    const k = Math.min(1.7, 0.62 / Math.max(0.2, y)); o.cast = [-x * k * 1.05, -(0.28 + 0.2 * k)];
    o.fog = o.low.map((c, i) => mix(c, o.sea[1][i], 0.25));
    return o;
  }

  // ---------- How things move when they answer: k goes from 0 to 1 ----------
  const S = Math.sin, PI = Math.PI;
  const MOVES = {
    hop: { ms: 620, f: (k, o) => { o.dy = Math.abs(S(k * PI * 2)) * (1 - k) * 1.5; o.sq = 0.16 * S(k * PI * 4 + 2.4) * (1 - k); } },
    shake: { ms: 800, f: (k, o) => { o.rot = S(k * PI * 7) * 0.1 * (1 - k); o.sq = 0.1 * S(k * PI * 5) * (1 - k); } },
    leap: { ms: 1100, f: (k, o) => { o.dy = S(Math.min(1, k * 1.15) * PI) * 3.6; o.rot = S(k * PI * 2) * 0.3; o.sq = k > 0.87 ? 0.24 * S((k - 0.87) * 24) : -0.08 * S(k * PI); } },
    squash: { ms: 700, f: (k, o) => { o.sq = 0.17 * S(k * PI * 4) * (1 - k); } },
    wag: { ms: 1500, f: (k, o) => { o.rot = S(k * PI * 6) * 0.22 * (1 - k * k); } },
    lift: { ms: 1500, f: (k, o) => { o.dy = S(k * PI) * 0.7; o.rot = S(k * PI * 6) * 0.05; o.sq = -0.07 * S(k * PI); } },
    rock: { ms: 1500, f: (k, o) => { o.rot = S(k * PI * 5) * 0.16 * (1 - k); o.dy = Math.abs(S(k * PI * 2)) * 0.8 * (1 - k); } },
    turn: { ms: 900, f: (k, o) => { o.rot = ss(0, 1, k) * PI * 2; o.dy = S(k * PI) * 2; } },
  };
  // Their voices, made here with a few notes: [from, to, at, length, kind, loud]
  const VOICES = {
    baa: [[330, 300, 0, 0.12, 'sawtooth', 0.05], [310, 290, 0.13, 0.1, 'sawtooth', 0.05], [320, 260, 0.25, 0.26, 'sawtooth', 0.05]], goat: [[520, 470, 0, 0.1, 'sawtooth', 0.045], [500, 440, 0.12, 0.1, 'sawtooth', 0.045], [500, 380, 0.24, 0.2, 'sawtooth', 0.04]],
    donkey: [[280, 640, 0, 0.28, 'sawtooth', 0.045], [560, 190, 0.3, 0.36, 'sawtooth', 0.05]], hen: [[700, 900, 0, 0.07, 'square', 0.03], [700, 900, 0.12, 0.07, 'square', 0.03], [800, 1200, 0.26, 0.18, 'square', 0.03]], meow: [[620, 880, 0, 0.16, 'triangle', 0.12], [880, 520, 0.16, 0.26, 'triangle', 0.12]],
    bird: [[1900, 2500, 0, 0.07, 'sine', 0.07], [2100, 2700, 0.1, 0.07, 'sine', 0.07], [1800, 2600, 0.22, 0.09, 'sine', 0.06]], toot: [[196, 190, 0, 0.5, 'sawtooth', 0.07], [247, 240, 0, 0.5, 'sawtooth', 0.05]], bell: [[659, 655, 0, 1.4, 'sine', 0.16], [1318, 1310, 0, 0.9, 'sine', 0.06], [523, 520, 0.5, 1.5, 'sine', 0.16], [1046, 1040, 0.5, 0.9, 'sine', 0.06]],
    pop: [[420, 820, 0, 0.09, 'sine', 0.16]], splash: [[1500, 380, 0, 0.24, 'sine', 0.07], [900, 1700, 0.12, 0.12, 'sine', 0.05]], whirr: [[220, 760, 0, 0.7, 'triangle', 0.08]], glow: [[784, 784, 0, 0.5, 'sine', 0.07], [1175, 1175, 0.1, 0.6, 'sine', 0.06], [1568, 1568, 0.2, 0.7, 'sine', 0.05]],
    whale: [[150, 320, 0, 0.7, 'sine', 0.18], [320, 180, 0.7, 0.8, 'sine', 0.16]], dragon: [[90, 60, 0, 0.7, 'sawtooth', 0.07], [130, 420, 0.75, 0.35, 'triangle', 0.14]], pipes: [[294, 294, 0, 1.5, 'sawtooth', 0.02], [587, 587, 0, 0.22, 'square', 0.035], [659, 659, 0.24, 0.22, 'square', 0.035], [740, 740, 0.48, 0.22, 'square', 0.035], [880, 880, 0.72, 0.4, 'square', 0.035], [740, 740, 1.14, 0.5, 'square', 0.03]], whistle: [[1300, 2300, 0, 0.18, 'sine', 0.1], [2300, 1500, 0.2, 0.26, 'sine', 0.1]], knock: [[260, 150, 0, 0.07, 'square', 0.06], [260, 150, 0.16, 0.07, 'square', 0.06], [300, 170, 0.32, 0.08, 'square', 0.06]],
    steam: [[523, 520, 0, 0.42, 'triangle', 0.09], [659, 655, 0, 0.42, 'triangle', 0.08], [784, 780, 0, 0.42, 'triangle', 0.07], [523, 520, 0.55, 0.8, 'triangle', 0.09], [659, 655, 0.55, 0.8, 'triangle', 0.08], [784, 780, 0.55, 0.8, 'triangle', 0.07]],
    party: [[523, 523, 0, 0.14, 'triangle', 0.12], [659, 659, 0.13, 0.14, 'triangle', 0.12], [784, 784, 0.26, 0.14, 'triangle', 0.12], [1047, 1047, 0.4, 0.4, 'triangle', 0.13]], hello: [[587, 587, 0, 0.12, 'triangle', 0.1], [784, 784, 0.13, 0.22, 'triangle', 0.1]], far: [[110, 110, 0, 1.1, 'sine', 0.16], [165, 165, 0, 1.1, 'sine', 0.08]],
  };

  // ---------- What each thing does when it is touched. A piece says it with one word: tap: 'shake:orange' ----------
  // t: what was touched, arg: the word after the colon, W: the land (map.js, crowd.js): W.move, W.voice, W.drop, W.burst, W.fly, W.things…
  const VERBS = {
    hop(t, arg, W) { W.move(t, 'hop'); W.voice(arg && VOICES[arg] ? arg : 'pop'); if (arg === 'snow') W.burst(t, 'flake', 12); },
    leap(t, arg, W) { W.move(t, 'leap'); W.voice(arg); },
    shake(t, what, W) {
      W.move(t, 'shake'); W.voice('pop');
      if (what === 'orange') { W.drop(t, 'oneorange', 4); return; }
      if (what === 'cone') { if (t.piece === 'pine' && W.rand() < 0.5) W.visitor(t, 'squirrel'); else W.drop(t, 'cone', 3); return; }
      if (what === 'bird') { W.voice('bird'); W.fly(t, 'bird', 4); return; }
      if (what === 'butterfly') { W.fly(t, 'butterfly', 3); return; }
      if (what === 'bubble') { W.voice('splash'); W.burst(t, 'bubble', 7, 0.6); return; }
      if (what === 'date') { W.drop(t, 'date', 5); return; }
      if (what === 'chestnut') { if (W.season(t) === 'autumn') W.drop(t, 'chestnutbit', 4); W.drift(t, W.season(t) === 'autumn' ? 'leafred' : 'leafbit', 9); return; }
      if (what === 'grape') { if (W.season(t) === 'autumn') W.drop(t, 'grape', 2); W.drift(t, W.season(t) === 'autumn' ? 'leafred' : 'leafbit', 5); return; }
      const now = W.artId(t), leaf = now === 'almondPink' || what === 'petal' ? 'petal' : what === 'leafdry' || ['almondOchre', 'almondLit', 'almondBare'].includes(now) ? 'leafdry' : 'leafbit';
      W.drift(t, leaf, leaf === 'petal' ? 26 : 9);
    },
    house(t, arg, W) { W.move(t, 'squash'); W.voice('hello'); t.lit = W.now + 4000; W.burst(t, W.rand() < 0.5 ? 'heart' : 'note', 5, 0.8); if (Pieces.box[t.piece].smoke) for (let i = 0; i < 5; i++) W.after(i * 160, () => W.smoke(t)); },
    bell(t, arg, W) { W.move(t, 'squash'); W.voice('bell'); W.burst(t, 'note', 6, 0.9); W.fly(t, 'bird', 3); },
    spin(t, arg, W) { t.boost = W.now; W.move(t, 'squash'); W.voice('whirr'); W.burst(t, 'spark', 6, 0.8); },
    beam(t, arg, W) { t.beam = W.now + 9000; W.move(t, 'squash'); W.voice('far'); },
    splash(t, arg, W) { W.move(t, 'squash'); W.voice('splash'); W.burst(t, 'drop', 14, 0.5); },
    glow(t, arg, W) { W.move(t, 'squash'); W.voice('glow'); t.lit = W.now + 5000; W.burst(t, 'spark', 7, 0.8); },
    spark(t, arg, W) { W.move(t, 'squash'); W.voice('glow'); W.burst(t, 'spark', 10, 0.6); },
    spinhop(t, arg, W) { W.move(t, 'turn'); W.voice('whirr'); },
    pop(t, what, W) { W.move(t, 'squash'); W.voice('pop'); if (what === 'hen') { W.voice('hen'); W.burst(t, 'hen', 1, 0.8); } W.burst(t, what === 'hen' ? 'leafdry' : what === 'orange' ? 'oneorange' : what, 6, 0.6); },
    toot(t, arg, W) { W.move(t, 'rock'); W.voice('toot'); W.ring(t.x, t.z); W.burst(t, 'note', 4, 0.8); },
    party(t, arg, W) { W.move(t, 'squash'); W.voice('party'); W.burst(t, 'star', 14, 0.75); t.lit = W.now + 5000; },
    fly(t, arg, W) { W.move(t, 'turn'); W.voice('bird'); W.burst(t, 'note', 2, 0.8); },
    flock(t, arg, W) { W.voice('bird'); W.flock(); },
    peek(t, arg, W) { W.move(t, 'lift'); W.voice('hello'); W.burst(t, 'zzz', 3, 0.8); W.tell(t); },
    dragon(t, arg, W) { W.dragon(t); },
    wag(t, arg, W) { W.move(t, 'wag'); W.voice('pop'); W.ring(t.x, t.z); },
    spout(t, arg, W) { W.move(t, 'rock'); W.voice('whale'); W.spout(t); },
    rain(t, arg, W) { W.voice('splash'); W.rain(t); },
    prize(t, arg, W) { W.prize(t); },
    // the villagers: each one leaves its work for a moment
    give(t, what, W) { W.greet(t); W.toss(t, what, what === 'spark' ? 12 : 3); },
    hug(t, arg, W) { W.greet(t); W.burst(t, 'heart', 9, 0.8); },
    music(t, arg, W) { W.greet(t); W.voice('pipes'); for (let i = 0; i < 6; i++) W.after(i * 260, () => W.burst(t, 'note', 2, 0.9)); W.cheer(t, 9, 5); },
    letter(t, arg, W) { W.greet(t); W.toss(t, 'envelope', 4); },
    wind(t, arg, W) { W.greet(t); W.voice('whirr'); W.gust(); },
    kite(t, arg, W) { W.greet(t); W.loop(t); },
    whistle(t, arg, W) { W.greet(t); W.voice('whistle'); W.gather(t); },
    lantern(t, arg, W) { W.greet(t); W.lanterns(t); },
    skip(t, arg, W) { W.greet(t, 4200); for (let i = 0; i < 4; i++) W.after(i * 420, () => W.burst(t, 'star', 2, 0.9)); },
    // the wonders
    build(t, arg, W) { W.move(t, 'squash'); W.voice('knock'); W.burst(t, 'smoke', 4, 0.2, 0.8); W.burst(t, 'spark', 6, 0.4); },
    train(t, arg, W) { W.ride(t); },
    // the feasts
    king(t, arg, W) { W.move(t, 'hop'); W.voice('party'); W.toss(t, 'gifts', 1); W.burst(t, 'star', 10, 0.9); },
    blaze(t, arg, W) { W.move(t, 'squash'); W.voice('whirr'); W.burst(t, 'spark', 22, 0.7, 1.3); W.cheer(t, 8, 5); },
    dance(t, arg, W) { W.move(t, 'turn'); W.voice('party'); W.burst(t, 'spark', 8, 0.6); },
  };

  // ---------- Today's surprise: chosen by the date, the same for both, never by chance ----------
  // at: where to look. start(W) puts it on the land and returns what is touched
  const SURPRISES = [
    { id: 'whale', icon: '🐋', at: [-37, 70], name: L('Una balena!', '¡Una ballena!', 'A whale!'),
      start(W) { return W.add('whale', -37, 71, { sea: true, size: 1.5, swim: { x: -31, z: 71, rx: 9, rz: 2.4, speed: 0.13 }, blow: 5200 }); } },
    { id: 'circus', icon: '🎪', at: [38, 64], name: L('El vaixell del circ!', '¡El barco del circo!', 'The circus boat!'),
      start(W) { const b = W.add('circus', 60, 64, { sea: true, size: 1.35, sail: { from: 62, to: 37, z: 64 }, music: true }); return b; } },
    { id: 'dolphins', icon: '🐬', at: [48.5, -52], name: L('Dofins!', '¡Delfines!', 'Dolphins!'),
      start(W) { let a; for (let i = 0; i < 4; i++) a = W.add('dolphin', 49, -52, { sea: true, mid: true, size: 1.35, leap: { x: 49.4, z: -64, dz: 22, i }, tapAs: 'spout' }); return a; } },
  ];
  const surpriseOf = (date) => SURPRISES[Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5) % SURPRISES.length)];

  return { HOURS, PARTS, MOVES, VOICES, VERBS, SURPRISES, light, hourOf, surpriseOf };
})();

// The scene of El far de la ràdio, brought when she goes in (docs/WORLD.md, "Two files"). Its singers and the lighthouse of the land are in radio.js.
// She holds the microphone and speaks: the lighthouse says it back. A tap on a prize takes it up to a balcony, and the lighthouse says the same
// thing its way; with several on the balconies the changes add up, in the order they went up. With the balconies full the red button lights:
// «La gran emissió», where they sing a tune with her own voice (the last one up chooses it). The boats are the plays the family has saved: a tap
// brings the next line of that play, and the houses of the coast light up with each different play read. No marks, nothing to win.
//   dsp (own.dsp)      what happens to a voice, on plain arrays of samples: no page and no sound card (scripts/test.mjs)
//   rules (own.rules)  who goes up to the balconies and who comes down
//   saved()            the family's plays. ONLY READ: nothing here writes in that database, nor creates it when it is not there
//   listen(), speak()  the microphone and the mouth of the lighthouse
//   WORLD              what each singer does to the whole place while it speaks (star() makes it big); two or three together add up. Everything a
//                      voice starts is kept in `faces`, and hush() stops it and leaves the place as it was
//   climb(), mouthOf() her loudness, seen: the waves go up from the microphone, and the big mouth follows them
//   show(), SHOW       La gran emissió: a show for each tune, a turn alone for each singer, and an ending that grows with how many they are
// Her voice lives only in memory: it is never saved nor sent. Saved with the island: stand (who is on the balconies), plays ({ play: times },
// written by the game).
(function () {
  const M = window.Mellis, W = M.world, own = W.def('radio').own;
  const { INK, RED, WHITE, GLASS, L } = own;
  const T = {
    mic: L('El micròfon', 'El micrófono', 'The microphone'), far: L('El far', 'El faro', 'The lighthouse'), air: L('La gran emissió', 'La gran emisión', 'The big broadcast'), boat: L('Un teatre vostre', 'Un teatro vuestro', 'One of your plays'), coast: L('Les cases de la costa', 'Las casas de la costa', 'The houses on the coast'), whale: L('La balena', 'La ballena', 'The whale'),
    none: L("No t'he sentit. Acosta't i parla fort!", 'No te he oído. ¡Acércate y habla fuerte!', "I didn't hear you. Come closer and speak up!"),
    noMic: L('Aquí no tenc micròfon. Avui pos jo la veu!', 'Aquí no tengo micrófono. ¡Hoy pongo yo la voz!', 'There\'s no microphone here. Today I\'ll do the voice!'),
  };

  // ---------- What happens to a voice. x: samples (Float32Array) at SR a second; everything gives a new one ----------
  const SR = 24000, MAX = 12 * SR, mix = (a, b, t) => a + (b - a) * t, lim = (a, x, b) => Math.max(a, Math.min(b, x));
  const dsp = {
    SR,
    // From the sound card's rate to ours
    from(x, rate) { const k = rate / SR, y = new Float32Array(Math.floor(x.length / k)); for (let i = 0; i < y.length; i++) { const a = Math.floor(i * k), b = Math.max(a + 1, Math.min(x.length, Math.floor((i + 1) * k))); let s = 0; for (let j = a; j < b; j++) s += x[j]; y[i] = s / (b - a); } return y; },
    peak(x) { let m = 0; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i])); return m; },
    level(x, to = 0.9) { const m = dsp.peak(x); if (m > 0.0001) for (let i = 0; i < x.length; i++) x[i] *= to / m; return x; },
    // How loud, every 10 ms, a little smoothed
    loud(x) { const n = SR / 100, e = new Float32Array(Math.ceil(x.length / n)); for (let k = 0; k < e.length; k++) { let s = 0, i = k * n; const b = Math.min(x.length, i + n); for (; i < b; i++) s += x[i] * x[i]; e[k] = Math.sqrt(s / n); } return e.map((_, k) => { let s = 0, n2 = 0; for (let j = Math.max(0, k - 2); j <= Math.min(e.length - 1, k + 2); j++) { s += e[j]; n2++; } return s / n2; }); },
    // Without the silence before and after. A soft voice counts when it stands out of the noise of the room. Empty when nobody has spoken
    trim(x) { const e = dsp.loud(x), top = e.reduce((a, b) => Math.max(a, b), 0), room = [...e].sort((a, b) => a - b)[Math.floor(e.length * 0.15)] || 0, t = Math.max(0.0022, top * 0.12, top > 0.02 ? 0 : room * 1.5), on = []; e.forEach((v, k) => { if (v > t) on.push(k); }); if (top < 0.004 || (top < 0.02 && top < room * 2) || on.length < 9) return new Float32Array(0); const n = SR / 100; return x.slice(Math.max(0, on[0] - 6) * n, Math.min(x.length, (on[on.length - 1] + 12) * n)); },
    fade(x, n = 240) { for (let i = 0; i < Math.min(n, x.length); i++) { x[i] *= i / n; x[x.length - 1 - i] *= i / n; } return x; },
    // Faster and higher (k > 1), like a record
    speed(x, k) { const y = new Float32Array(Math.floor(x.length / k)); for (let i = 0; i < y.length; i++) { const p = i * k, a = Math.floor(p); y[i] = mix(x[a], x[Math.min(x.length - 1, a + 1)], p - a); } return y; },
    // Longer (k > 1) in the same key: slices of 40 ms that look for where they fit best
    stretch(x, k) {
      const win = 960, hop = 480, far = 220, n = Math.floor(x.length * k), y = new Float32Array(n + win);
      let at = 0;
      for (let o = 0; o < n; o += hop) {
        const want = Math.min(Math.floor(o / k), Math.max(0, x.length - win)); let best = want;
        if (o) { let top = -Infinity; for (let d = -far; d <= far; d += 4) { const s = want + d; if (s < 0 || s + win > x.length) continue; let c = 0; for (let i = 0; i < hop; i += 5) c += (x[at + hop + i] || 0) * x[s + i]; if (c > top) { top = c; best = s; } } }
        for (let i = 0; i < win; i++) y[o + i] += (x[best + i] || 0) * (o || i >= hop ? 0.5 - 0.5 * Math.cos(Math.PI * i / hop) : 1);
        at = best;
      }
      return y.slice(0, n);
    },
    // Another key, the same length
    pitch: (x, k) => dsp.speed(dsp.stretch(x, k), k),
    // The voice goes up and down: hz times a second, by a part `deep` of its key
    wobble(x, hz, deep) { const y = new Float32Array(x.length), w = 2 * Math.PI * hz / SR, a = deep / w; for (let i = 0; i < y.length; i++) { const p = lim(0, i - a * (1 - Math.cos(w * i)), x.length - 2), j = Math.floor(p); y[i] = mix(x[j], x[j + 1], p - j); } return y; },
    shake(x, hz, deep) { const w = 2 * Math.PI * hz / SR; return x.map((v, i) => v * (1 - deep * (0.5 + 0.5 * Math.cos(w * i)))); },
    ring(x, hz, wet) { const w = 2 * Math.PI * hz / SR; return x.map((v, i) => v * (1 - wet) + v * wet * 1.5 * Math.sign(Math.sin(w * i)) * Math.sqrt(Math.abs(Math.sin(w * i)))); },
    low(x, hz) { const k = 1 - Math.exp(-2 * Math.PI * hz / SR); let a = 0, b = 0; return x.map((v) => { a += (v - a) * k; b += (a - b) * k; return b; }); },
    high(x, hz) { const y = dsp.low(x, hz); return x.map((v, i) => v - y[i]); },
    // Comes back n times, each `keep` of the last, every `s` seconds
    echo(x, s, keep, n) { const d = Math.floor(s * SR), y = new Float32Array(Math.min(MAX, x.length + d * n)); for (let k = 0; k <= n; k++) { const g = keep ** k; for (let i = 0; i < x.length && i + k * d < y.length; i++) y[i + k * d] += x[i] * g; } return y; },
    hall(x) { const y = new Float32Array(Math.min(MAX, x.length + SR * 1.4 | 0)); y.set(x.subarray(0, y.length)); [[0.0297, 0.8], [0.0371, 0.78], [0.0411, 0.76], [0.0437, 0.74]].forEach(([s, g]) => { const d = Math.floor(s * SR), c = new Float32Array(y.length); for (let i = 0; i < y.length; i++) { c[i] = (i < x.length ? x[i] : 0) + (i >= d ? c[i - d] * g : 0); y[i] += c[i] * 0.13; } }); return y; },
    add(list) { const y = new Float32Array(Math.min(MAX * 2, Math.max(...list.map(([x, at]) => x.length + at)))); for (const [x, at, g = 1] of list) for (let i = 0; i < x.length && i + at < y.length; i++) y[i + at] += x[i] * g; return y; },
    join(list) { const y = new Float32Array(list.reduce((n, x) => n + x.length, 0)); let at = 0; for (const x of list) { y.set(x, at); at += x.length; } return y; },
    // Where its syllables are: [[from, to], …] in samples, sixteen at most, one at least
    syllables(x) {
      const n = SR / 100, e = dsp.loud(x), top = e.reduce((a, b) => Math.max(a, b), 0), cut = [];
      if (!top) return [[0, x.length]];
      const heads = []; for (let k = 1; k < e.length - 1; k++) if (e[k] > top * 0.22 && e[k] >= e[k - 1] && e[k] > e[k + 1]) { const last = heads[heads.length - 1]; if (last !== undefined) { let low = Infinity; for (let j = last; j <= k; j++) low = Math.min(low, e[j]); if (k - last < 11 || low > Math.min(e[k], e[last]) * 0.8) { if (e[k] > e[last]) heads[heads.length - 1] = k; continue; } } heads.push(k); }
      if (!heads.length) return [[0, x.length]];
      heads.forEach((k, i) => { if (!i) return; let at = heads[i - 1]; for (let j = at; j <= k; j++) if (e[j] < e[at]) at = j; cut.push(at); });
      const first = e.findIndex((v) => v > top * 0.1); let last = e.length - 1; while (e[last] < top * 0.1) last--;
      const edge = [Math.max(0, first - 1), ...cut, Math.min(e.length, last + 3)], out = [];
      for (let i = 0; i + 1 < edge.length; i++) { const a = edge[i] * n, b = Math.min(x.length, edge[i + 1] * n); if (b - a > 0.05 * SR) out.push([a, b]); }
      return (out.length ? out : [[0, x.length]]).slice(0, 16);
    },
    // Her key, in turns a second, or 0 for a whisper or a noise
    key(x) {
      const found = [], win = 1200, e = dsp.loud(x), top = e.reduce((a, b) => Math.max(a, b), 0);
      for (let s = 0; s + win * 2 < x.length; s += win) {
        if (e[Math.floor(s / 240) + 2] < top * 0.4) continue;
        let best = 0, lag = 0, all = 0; for (let i = 0; i < win; i++) all += x[s + i] * x[s + i];
        const c = []; for (let d = 46; d < 250; d++) { let v = 0, w = 0; for (let i = 0; i < win; i += 2) { v += x[s + i] * x[s + i + d]; w += x[s + i + d] * x[s + i + d]; } c[d] = v * 2 / (Math.sqrt(all * w * 2) || 1); if (c[d] > best) { best = c[d]; lag = d; } }
        for (let d = 47; d < lag * 0.8; d++) if (c[d] > best * 0.9 && c[d] >= c[d - 1] && c[d] >= c[d + 1]) { lag = d; break; }   // not one octave below
        if (best > 0.55) found.push(SR / lag);
      }
      return found.length ? found.sort((a, b) => a - b)[found.length >> 1] : 0;
    },
    // One syllable of hers sung on a note, for as long as it lasts: little pieces of her voice, one for each turn of the note, so it works with
    // a whisper too. v: { form: the size of the mouth, slide: from where it comes to the note, vib }
    sing(x, [a, b], hz, dur, key = 0, v = {}) {
      const form = v.form || 1, n = Math.floor(dur * SR), y = new Float32Array(n), src = SR / (key || 270), half = Math.round(Math.max(src, 60)), len = b - a, e = dsp.loud(x.subarray(a, b));
      let hot = 0; e.forEach((q, k) => { if (q > e[hot]) hot = k; }); hot = lim(len * 0.15, hot * 240, len * 0.8);
      for (let t = 0; t < n;) {
        const s = t / SR, left = dur - s, T2 = SR / (hz * (v.slide ? 1 - v.slide * Math.exp(-s * 14) : 1) * (v.vib ? 1 + v.vib * Math.min(1, s * 5) * Math.sin(s * 37) : 1));
        // The beginning as she said it, then it stays on the vowel, round and round, and then the end
        let at = t < hot ? t : left * SR < len - hot && left < 0.12 ? Math.min(len - 1, len - left * SR) : hot + (((t - hot) * 0.35) % (len * 0.24 + 1)) * ((((t - hot) * 0.35 / (len * 0.24 + 1)) | 0) % 2 ? -1 : 1) * 0.5;
        if (!key) at = Math.floor(at / 1500) * 1500;                 // a whisper has no key of its own: the same piece again and again gives it one
        at = Math.floor(lim(half, a + at, x.length - half - 1));
        let c = at, top = -Infinity; for (let i = Math.max(half, at - (src >> 1)); i <= Math.min(x.length - half - 1, at + (src >> 1)); i += 2) { const q = x[i] + x[i + 1] + x[i - 1]; if (q > top) { top = q; c = i; } }
        const w = Math.min(half, Math.max(T2 * 1.1, half * 0.8)) / form;
        for (let o = Math.ceil(t); o < Math.min(n, t + 2 * w); o++) { const i = o - t - w, p = c + i * form, j = Math.floor(p); if (j < 0 || j + 1 >= x.length) continue; y[o] += mix(x[j], x[j + 1], p - j) * (0.5 + 0.5 * Math.cos(Math.PI * i / w)); }
        t += T2;
      }
      const m = dsp.peak(y); if (m > 0.0001) for (let i = 0; i < n; i++) y[i] *= Math.min(1, i / 180, (n - i) / 900) / m;
      return y;
    },
    // The lighthouse's own voice, for when there is no microphone and nothing saved: «mua, mua-mua, muaaa?»
    babble(tune = [[250, 0.2], [230, 0.16], [270, 0.18], [310, 0.42]]) {
      return dsp.fade(dsp.level(dsp.join(tune.map(([hz, s], k) => {
        const n = Math.floor(s * SR), y = new Float32Array(n + 1200), z = [[0, 0], [0, 0], [0, 0]]; let ph = 0;
        for (let i = 0; i < n; i++) {
          const t = i / n, f = hz * (1 + 0.12 * Math.sin(t * Math.PI) + (k === tune.length - 1 ? 0.25 * t * t : 0)), open = Math.min(1, t * 3); ph = (ph + f / SR) % 1;
          const g = (t < 0.12 ? 0.35 : 1) * Math.min(1, i / 200, (n - i) / 700), src = (1 - 2 * ph) * g; let v = 0;
          [[mix(320, 820, open), 90, 1], [mix(800, 1350, open), 120, 0.7], [2700, 200, 0.25]].forEach(([fr, bw, amp], q) => { const r = Math.exp(-Math.PI * bw / SR), s1 = z[q], o = src * (1 - r) + 2 * r * Math.cos(2 * Math.PI * fr / SR) * s1[0] - r * r * s1[1]; s1[1] = s1[0]; s1[0] = o; v += o * amp; });
          y[i] = v;
        }
        return y;
      }))));
    },
  };

  // What each singer does to a voice that is said. k: 1, or stronger once it has its trick
  const longer = (x, k) => dsp.stretch(x, Math.max(1, Math.min(k, MAX / x.length)));
  const FX = {
    shell: (x, k) => dsp.echo(x, 0.34, k > 1 ? 0.72 : 0.6, k > 1 ? 7 : 4),
    balloon: (x, k) => dsp.pitch(x, k > 1 ? 2 : 1.7),
    walrus: (x, k) => dsp.pitch(x, k > 1 ? 0.5 : 0.6),
    alien: (x, k) => dsp.echo(dsp.ring(k > 1 ? dsp.wobble(x, 7, 0.08) : x, k > 1 ? 95 : 62, 0.92), 0.011, 0.6, 5),
    lizard: (x, k) => (k > 1 ? dsp.join([x.slice().reverse(), new Float32Array(SR * 0.12), dsp.speed(x, 1.5).reverse()]) : x.slice().reverse()),
    fish(x, k) { const y = dsp.low(dsp.wobble(x, 4.2, k > 1 ? 0.16 : 0.1), 620); for (let b = 0, at = 0.05 * SR; at < y.length - 2600; at += SR * (k > 1 ? 0.16 : 0.27), b++) { const n = 1300 + (b % 3) * 500, f = 340 + (b * 137) % 300, top = dsp.peak(y) * 0.6; for (let i = 0; i < n; i++) { const t = i / n; y[at + i | 0] += Math.sin(2 * Math.PI * f * (1 + t * 1.3) * i / SR) * Math.sin(Math.PI * t) * top; } } return y; },
    goat: (x, k) => dsp.shake(dsp.wobble(longer(x, 1.35), 8.5, k > 1 ? 0.15 : 0.09), 8.5, k > 1 ? 0.97 : 0.88),
    gulls: (x, k) => dsp.add([[x, 0, 0.8], [dsp.pitch(x, 1.26), 560, 0.7], [dsp.pitch(x, 1.5), 1050, 0.6], ...(k > 1 ? [[dsp.pitch(x, 2), 1700, 0.5], [dsp.pitch(x, 0.75), 300, 0.5]] : [])]),
    // The first bit again and again, with the needle that jumps; then the rest, and it gets caught again
    disc(x, k) {
      const s = dsp.syllables(x), cut = (i) => dsp.fade(x.slice(...s[i]), 90), top = dsp.peak(x) * 0.8, zip = (up) => { const n = 2300, y = new Float32Array(n); let q = 7; for (let i = 0; i < n; i++) { const t = i / n; q = (q * 16807) % 2147483647; const f = up ? 500 + 1900 * t : 2300 - 1800 * t; y[i] = (Math.sin(2 * Math.PI * f * i / SR) * 0.25 + (q / 2147483647 - 0.5) * 0.4) * Math.sin(Math.PI * t) * top; } return y; };
      const mid = s.length > 2 ? s.length - 2 : -1, out = [cut(0), zip(1), cut(0), zip(0), cut(0), zip(1)]; if (k > 1) out.push(cut(0), zip(0));
      s.forEach((_, i) => { out.push(cut(i)); if (i === mid && i) out.push(zip(1), cut(i), zip(0), cut(i), ...(k > 1 ? [zip(1), cut(i)] : [])); });
      return dsp.join(out).slice(0, MAX);
    },
    snail: (x, k) => dsp.speed(longer(x, k > 1 ? 2.3 : 1.8), 0.86),
    megaphone(x, k) { const y = dsp.low(dsp.high(dsp.high(x, 650), 500), 2700), m = dsp.peak(y) || 1; return dsp.echo(y.map((v) => Math.tanh(v / m * (k > 1 ? 22 : 11))), 0.085, 0.32, 2); },
    hen: (x, k) => dsp.hall(dsp.wobble(dsp.pitch(longer(x, k > 1 ? 1.6 : 1.4), k > 1 ? 1.5 : 1.32), 5.6, 0.055)),
  };
  // The voice through everybody on the balconies, the first one up first. list: [[id, level], …]
  dsp.say = (x, list) => dsp.fade(dsp.level(list.reduce((y, [id, lv]) => dsp.level(FX[id](y, lv > 1 ? 1.3 : 1).slice(0, MAX)), dsp.level(x.slice()))));
  dsp.FX = FX;

  // ---------- The tunes: old songs that belong to everybody. The number after a note is how many beats; , and ' the octave below and above ----------
  const TUNES = {
    bells: [205, 'e e e2 e e e2 e g c1.5 d.5 e4 f f f1.5 f.5 f e e e.5 e.5 g g f d c4', 'C C C C F C G C'],
    joy: [168, 'e e f g g f e d c c d e e1.5 d.5 d2 e e f g g f e d c c d e d1.5 c.5 c2', 'C G C G C G C C'],
    jacques: [178, 'c d e c c d e c e f g2 e f g2 g.5 a.5 g.5 f.5 e c g.5 a.5 g.5 f.5 e c c g, c2 c g, c2', 'C C C C C C C C'],
    cucaracha: [178, 'g,.5 g,.5 g,.5 c1.5 e g,.5 g,.5 g,.5 c1.5 e c1.5 c.5 b,.5 b,.5 a,.5 a,.5 g,4 g,.5 g,.5 g,.5 b,1.5 d g,.5 g,.5 g,.5 b,1.5 d g a.5 g.5 f.5 e.5 d.5 d.5 c4', 'C C C G G G G C'],
    star: [196, 'c c g g a a g2 f f e e d d c2 g g f f e e d2 g g f f e e d2 c c g g a a g2 f f e e d d c2', 'C F F G C C C C C F F G'],
    moon: [190, 'c c c d e2 d2 c e d d c4 d d d d a,2 a,2 d c b, a, g,4 c c c d e2 d2 c e d d c4', 'C C G C G F G G C C G C'],
  };
  const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, ROW = 'cdefgab';
  const hzOf = (letter, oct) => 261.63 * 2 ** (STEP[letter] / 12 + oct);
  // [{ hz, third (the note two steps below), at, beats }], in beats, and the bass
  dsp.score = (id) => {
    const [bpm, line, bars] = TUNES[id]; let at = 0;
    const notes = line.split(' ').map((w) => { const [, n, o, len] = /^([a-g])([,']?)([\d.]*)$/.exec(w), oct = o === ',' ? -1 : o ? 1 : 0, i = ROW.indexOf(n) - 2, one = { hz: hzOf(n, oct), third: hzOf(ROW[(i + 7) % 7], oct - (i < 0 ? 1 : 0)), at, beats: +len || 1 }; at += one.beats; return one; });
    const bass = bars.split(' ').flatMap((b, k) => [[b.toLowerCase(), 0], ['cgfcgdaebf'['cfg'.indexOf(b.toLowerCase()) * 2 + 1] || 'g', 2]].map(([n, q]) => ({ hz: hzOf(n, -1), at: k * 4 + q, beats: 1.6 })));
    return { bpm, notes, bass, beats: at };
  };
  // How each one sings. oct: the key; form: the size of its mouth; the rest, what gives it away
  const SING = {
    shell: { all: (x) => dsp.echo(x, 0.3, 0.45, 2) }, balloon: { oct: 1, form: 1.55 }, walrus: { oct: -1, form: 0.62 }, alien: { form: 0.95, note: (x) => dsp.ring(x, 74, 0.75) }, lizard: { note: (x) => x.reverse(), slide: 0.12 }, fish: { note: (x) => dsp.low(dsp.wobble(x, 7, 0.05), 900) },
    goat: { note: (x) => dsp.shake(x, 13, 0.9), form: 1.1 }, gulls: { chord: 1, form: 1.2 }, disc: { twice: 1 }, snail: { slide: 0.42, form: 0.85 }, megaphone: { note: (x) => dsp.high(x, 500).map((v) => Math.tanh(v * 7) * 0.8) }, hen: { oct: 1, vib: 0.045, form: 1.18, all: (x) => dsp.hall(x) },
  };
  // The whole tune sung by up to three of them with her syllables: the last one up takes the tune, the next a third below, the next the bass.
  // → { x, notes: [[second, how long, part]] }
  // sung() stops after each note, so the scene makes it a little at a time and nothing on the screen waits; song() all at once
  dsp.song = (...a) => { const s = dsp.sung(...a); for (;;) { const r = s.next(); if (r.done) return r.value; } };
  dsp.sung = function* (voice, cast, id) {
    const { bpm, notes, bass, beats } = dsp.score(id), beat = 60 / bpm, n = Math.ceil((beats * beat + 1.2) * SR), y = new Float32Array(n), syl = dsp.syllables(voice), key = dsp.key(voice), hits = [];
    const put = (x, at, g) => { const s = Math.floor(at * SR); for (let i = 0; i < x.length && s + i < n; i++) if (s + i >= 0) y[s + i] += x[i] * g; };
    for (const [part, who] of [...cast].reverse().entries()) {
      const v = SING[who], line = part === 2 ? bass : notes, track = v.all ? new Float32Array(n) : null, seen = {};
      for (const [k, q] of line.entries()) {
        yield; const hz = (part === 1 ? q.third : q.hz) * 2 ** (part === 2 && v.oct === -1 ? 0 : (v.oct || 0)), len = Math.max(0.12, q.beats * beat * 0.96), si = k % syl.length, name = `${si}|${hz.toFixed(1)}|${len.toFixed(2)}`;
        const one = (h, d, s = si) => { let x = dsp.sing(voice, syl[s], h, d, key, v); if (v.note) x = v.note(x); return x; };
        const x = seen[name] || (seen[name] = v.twice && len > 0.24 ? dsp.join([one(hz, len / 2), one(hz, len / 2)]) : v.chord ? dsp.add([[one(hz, len), 0, 0.6], [one(hz * 1.26, len), 200, 0.45], [one(hz * 1.5, len), 420, 0.4]]) : one(hz, len));
        const g = [0.5, 0.3, 0.42][part], at = q.at * beat + 0.02;
        if (track) { const s = Math.floor(at * SR); for (let i = 0; i < x.length && s + i < n; i++) track[s + i] += x[i] * g; } else put(x, at, g);
        hits.push([at, len, part]);
      }
      if (track) { yield; put(v.all(track), 0, 1); }
    }
    yield;
    // Under them, so the song is always known: a little organ on the tune and the beat of a drum
    const tone = (hz, at, len, g) => { const s = Math.floor(at * SR), m = Math.floor(len * SR); for (let i = 0; i < m && s + i < n; i++) { const t = i / SR; y[s + i] += (Math.sin(6.2832 * hz * t) + 0.3 * Math.sin(12.566 * hz * t)) * g * Math.min(1, i / 200) * Math.exp(-t * 4); } };
    notes.forEach((q) => tone(q.hz * 2, q.at * beat + 0.02, q.beats * beat + 0.2, 0.09)); yield; bass.forEach((q) => tone(q.hz, q.at * beat + 0.02, 0.6, 0.16)); yield;
    let r = 11; for (let b = 0; b < beats; b++) { const s = Math.floor((b * beat + 0.02) * SR), kick = b % 2 === 0; for (let i = 0; i < (kick ? 3600 : 1500) && s + i < n; i++) { const t = i / SR; r = (r * 16807) % 2147483647; y[s + i] += kick ? Math.sin(6.2832 * (52 * t + 3.4 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 20) * 0.42 : (r / 2147483647 - 0.5) * Math.exp(-t * 60) * 0.3; } }
    return { x: dsp.fade(dsp.level(y, 0.95)), notes: hits.sort((a, b) => a[0] - b[0]), beat, beats, secs: n / SR };
  };
  own.dsp = dsp; own.TUNES = TUNES;

  // ---------- The rules ----------
  const IDS = Object.keys(FX), tuneOf = (id) => Object.keys(TUNES)[IDS.indexOf(id) % 6];
  const rules = {
    // Who is on the balconies, whatever was saved: three at most, only who can be here, once each
    stand: (saved, here) => [...new Set(Array.isArray(saved) ? saved : [])].filter((id) => here.includes(id)).slice(-3),
    // A tap: up it goes (and with three, who has been there longest comes down), or down
    tap: (stand, id) => (stand.includes(id) ? stand.filter((x) => x !== id) : [...stand, id].slice(-3)),
    // The red button: the balconies full, or everybody she has while they are fewer
    ready: (stand, have) => stand.length > 0 && stand.length >= Math.min(3, have),
    tune: (stand) => (stand.length ? tuneOf(stand[stand.length - 1]) : null),
  };
  own.rules = rules;

  // ---------- Drawings ----------
  const n1 = (n) => Math.round(n * 10) / 10;
  const o = (w = 3.4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const p = (d, c, w) => `<path d="${d}" fill="${c}" ${o(w)}/>`, f = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const l = (d, w = 3.4, c = INK, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${more}/>`;
  const c = (x, y, r, a, w = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}" ${o(w)}/>`, dot = (x, y, r, a, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const svg = (box, body) => `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`;
  // The head of the lighthouse, 160 × 190: hat, room with the eyes, gallery; the mouth and the eyes are elements of their own
  const HULL = `${p('M36 104 L41 56 H119 L124 104 Z', GLASS, 4)}${f('M108 58 L112 102 H121 L117 58 Z', '#ffd97a', 0.8)}${f('M47 62 H58 L53 98 H44 Z', '#fff', 0.7)}<g class="radio-hat">${l('M80 34 V12 M66 40 L80 16 L94 40', 3.4)}${p('M26 58 Q36 26 80 26 Q124 26 134 58 Q80 48 26 58 Z', RED, 4)}${f('M42 48 Q54 35 74 32 Q58 40 52 50 Z', '#fff', 0.55)}</g>` +
    `${p('M30 118 H130 L137 188 H23 Z', RED, 4)}${f('M112 120 H127 L133 186 H116 Z', '#c93228', 0.45)}${p('M18 104 H142 V118 H18 Z', '#5b6bd6', 4)}${dot(41, 142, 8, '#ff9f9a')}${dot(119, 142, 8, '#ff9f9a')}`, HEAD = svg('0 0 160 190', HULL);
  const E = (x, dx = 0, dy = 0, r = 14) => `<circle cx="${x}" cy="0" r="${r}" fill="#fff" ${o(3.6)}/><g class="pup"><circle cx="${x + dx}" cy="${dy}" r="6.800" fill="${INK}"/><circle cx="${x + dx + 2.4}" cy="${dy - 2.6}" r="2.300" fill="#fff"/></g>`;
  const joy = (x) => l(`M${x - 12} 5 q12 -17 24 0`, 4.6), lid = (x) => l(`M${x - 12} 0 q12 11 24 0`, 4.6), cross = (x, s) => l(`M${x - 10 * s} -8 L${x + 8 * s} 1 L${x - 10 * s} 10`, 4.6);
  const spiral = (x) => `<circle cx="${x}" cy="0" r="14.500" fill="#d7ff9e" ${o(3.6)}/>` + l(`M${x} 0 q5 -1 4 5 q-3 6 -9 2 q-7 -7 0 -12 q9 -4 13 5`, 3);
  const EYES = { open: E(-20) + E(20), joy: joy(-20) + joy(20), shut: lid(-20) + lid(20), wide: E(-20, 0, 0, 17) + E(20, 0, 0, 17), squint: cross(-20, 1) + cross(20, -1), zap: spiral(-20) + spiral(20), up: E(-20, 1, -6) + E(20, -1, -6), side: E(-20, -7, 0) + E(20, -7, 0), ear: E(-20, 6, 4, 16) + E(20, 6, 4, 13) };
  const MOUTH = svg('0 0 100 60', `<path d="M6 8 Q50 18 94 8 Q98 56 50 56 Q2 56 6 8 Z" fill="#7a2140" ${o(4)}/><path d="M24 47 Q50 28 76 47 Q50 60 24 47 Z" fill="#ff8fab"/><path d="M36 13 h12 v9 q-6 4 -12 0 z M52 13 h12 v9 q-6 4 -12 0 z" fill="#fff" ${o(2.4)}/>`);
  const MIC = svg('0 0 100 116', `${p('M30 114 Q30 100 50 100 Q70 100 70 114 Z', '#5b6bd6', 4)}${l('M50 100 V88 M24 46 V56 Q24 88 50 88 Q76 88 76 56 V46', 11)}${l('M50 100 V88 M24 46 V56 Q24 88 50 88 Q76 88 76 56 V46', 4.6, '#aab4d8')}<g class="radio-cap">${p('M30 32 Q30 6 50 6 Q70 6 70 32 V54 Q70 78 50 78 Q30 78 30 54 Z', '#ffd23f', 4)}${f('M33 30 Q33 9 50 9 Q67 9 67 30 V40 H33 Z', '#e8eefc')}${l('M34 20 H66 M32 30 H68 M42 10 V40 M50 8 V40 M58 10 V40', 2.2, '#9aa7c7')}${p('M30 40 H70 V47 H30 Z', '#ff5a4d', 3)}${dot(43, 58, 3, INK)}${dot(57, 58, 3, INK)}${l('M45 65 q5 5 10 0', 2.8)}</g>`);
  const AIR = svg('0 0 100 96', `${p('M8 94 V70 Q8 60 18 60 H82 Q92 60 92 70 V94 Z', '#5b6bd6', 4)}<g class="radio-dome">${p('M16 62 C14 24 28 8 50 8 C72 8 86 24 84 62 Z', '#ff3b5c', 4)}${f('M26 46 C26 28 34 18 46 15 C38 26 34 34 34 48 Z', '#fff', 0.6)}</g>${p('M10 62 H90 V71 H10 Z', '#ffd23f', 3.4)}${[26, 50, 74].map((x) => c(x, 82.5, 6, '#33407f', 2.8).replace('<circle', '<circle class="radio-lamp"')).join('')}`);
  const NOTE = (a) => svg('0 0 40 44', l('M16 34 V6 Q32 8 32 22', 8) + `<ellipse cx="11" cy="35" rx="9" ry="7" fill="${a}" ${o(3.4)}/>` + l('M16 34 V6 Q32 8 32 22', 3.4, a));
  const WHALE = svg('0 0 170 120', `<g class="radio-jet">${p('M70 34 C66 18 52 16 50 4 C60 0 70 8 72 16 C76 6 88 2 96 8 C92 20 78 20 76 34 Z', '#dff6ff', 3)}</g>${p('M8 70 C10 38 48 30 82 34 C112 38 124 56 134 58 C142 50 138 36 150 28 C154 38 154 44 152 50 C160 46 164 48 168 54 C160 66 152 72 142 74 C130 104 92 114 58 110 C28 106 6 94 8 70 Z', '#4a8fd9', 4)}${f('M12 78 C18 100 44 107 66 107 C94 108 120 98 132 80 C100 92 48 96 12 78 Z', '#eaf6ff')}${l('M30 92 q2 6 6 10 M48 95 q1 6 4 10 M66 96 v10', 2.4, '#a9c8e6')}${`<circle cx="42" cy="66" r="7" fill="#fff" ${o(3)}/>` + dot(40, 67, 3.6, INK)}${l('M16 80 Q34 88 48 80', 3.4)}${dot(56, 77, 5, '#ff7f9f', 0.6)}${p('M78 88 q4 20 22 22 q2 -14 -6 -24 z', '#3a78bf', 3.4)}`);
  const FISH = svg('0 0 60 44', p('M40 22 L56 8 L55 36 Z', '#ff8f3c', 3) + p('M4 22 C12 2 34 4 42 22 C34 40 12 42 4 22 Z', '#ffb703', 3.4) + dot(16, 19, 3, INK) + l('M10 27 q5 3 8 0', 2.4));
  // The whole of it in small, for the echo: its own copies, one behind the other
  const LITTLE = svg('0 0 160 330', `${p('M36 186 H124 L132 326 H28 Z', WHITE, 5)}${p('M33 236 H127 L130 284 H30 Z', RED, 4)}${HULL}<circle cx="80" cy="12" r="9" fill="#ff3b5c" ${o(4)}/><g transform="translate(80 80)">${EYES.open}</g><path d="M46 140 Q80 148 114 140 Q116 178 80 178 Q44 178 46 140 Z" fill="#7a2140" ${o(4)}/>`);
  // ---------- What comes out when each one speaks, and in each tune ----------
  const GULL = svg('0 0 70 44', p('M4 14 Q20 2 33 22 Q46 2 66 12 Q52 14 44 26 Q40 38 32 36 Q24 36 22 27 Q16 16 4 14 Z', '#fff', 3.2) + p('M34 34 l12 2 l-10 5 z', '#ff9f1c', 2.4) + dot(35, 27, 2.6, INK));
  const DROP = '<svg viewBox="0 0 30 40"><path d="M15 3 C22 16 27 22 25 29 C22 39 8 39 5 29 C3 22 8 16 15 3 Z" fill="#dff6ff" stroke="#3a3a5c" stroke-width="3"/></svg>', BUBBLE = `<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="12" fill="#e4f7ff" fill-opacity=".75" ${o(3)}/><path d="M8 13 q2 -5 7 -6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
  const ROSE = svg('0 0 40 50', l('M20 24 Q24 38 18 48', 4.4, '#3fb36b') + c(20, 15, 12, '#e5383b', 3.2) + l('M13 14 q7 -9 13 0 q-3 8 -9 4 q-2 -4 3 -5', 2.6)), ZED = svg('0 0 30 30', l('M6 6 H24 L6 24 H24', 9) + l('M6 6 H24 L6 24 H24', 4.4, '#fff'));
  const UFO = svg('0 0 150 74', p('M44 34 Q46 4 75 4 Q104 4 106 34 Z', '#bdf3ff', 3.8) + c(75, 22, 9, '#8be86a', 3) + dot(75, 21, 3.4, INK) + p('M4 46 Q14 28 75 28 Q136 28 146 46 Q136 66 75 66 Q14 66 4 46 Z', '#b89cff', 4) + [28, 52, 76, 100, 124].map((x, i) => c(x, 47, 5, ['#ffd23f', '#ff5fa2'][i % 2], 2.6)).join(''));
  const BOLT = svg('0 0 34 60', p('M20 3 L5 33 H16 L11 57 L30 23 H19 Z', '#ffe14d', 3.4)), LEAF = svg('0 0 40 26', p('M3 14 Q18 -4 37 12 Q22 30 3 14 Z', '#8fdc7c', 3) + l('M8 14 H30', 2));
  const VINYL = svg('0 0 200 200', c(100, 100, 97, '#2f2f45', 4) + [84, 72, 60, 48].map((x) => `<circle cx="100" cy="100" r="${x}" fill="none" stroke="#5a5a7c" stroke-width="2"/>`).join('') + l('M30 70 A76 76 0 0 1 74 28 M170 130 A76 76 0 0 1 126 172', 7, '#8d8db0') + c(100, 100, 34, '#ffcf3f', 4) + dot(100, 78, 6, '#e5383b'));
  const ARM = svg('0 0 120 130', l('M108 10 V60 L30 110', 13) + l('M108 10 V60 L30 110', 6, '#c5cde4') + c(108, 12, 11, '#9aa7c7', 3.6) + p('M40 96 L16 108 L22 122 L48 112 Z', '#e5383b', 3.4));
  const CURTAIN = `<svg viewBox="0 0 100 400" preserveAspectRatio="none"><path d="M0 0 H100 Q92 120 70 230 Q50 320 78 400 H0 Z" fill="#c9203f"/><path d="M14 0 Q18 200 10 400 M38 0 Q42 180 28 300 M64 0 Q62 140 46 250" fill="none" stroke="#8a1230" stroke-width="7"/><path d="M100 0 Q92 120 70 230 Q50 320 78 400" fill="none" stroke="#ffd23f" stroke-width="7"/></svg>`;
  const GOAT = svg('0 0 60 52', l('M16 34 V48 M26 36 V48 M38 36 V48 M46 34 V48', 5) + p('M10 28 Q10 16 28 16 H44 Q52 18 50 30 Q48 38 30 38 Q12 38 10 28 Z', '#fff6e6', 3.2) + p('M8 6 Q18 2 24 12 Q24 24 14 24 Q4 22 4 14 Z', '#fff6e6', 3.2) + l('M16 5 Q20 -4 28 0 M12 5 Q10 -3 17 -5', 3.4, '#c99a5b') + dot(12, 13, 2.4, INK));
  const DAISY = svg('0 0 30 44', l('M15 18 Q17 32 14 43', 4, '#3f9b52') + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="15" cy="7" rx="4.500" ry="6.500" fill="#fff" ${o(1.8)} transform="rotate(${a} 15 15)"/>`).join('') + c(15, 15, 4.4, '#ffd23f', 2));
  const PENGUIN = svg('0 0 50 62', p('M25 3 C42 3 46 24 44 40 C42 56 34 58 25 58 C16 58 8 56 6 40 C4 24 8 3 25 3 Z', '#33407f', 3.4) + f('M25 18 C36 18 38 32 36 44 C34 54 16 54 14 44 C12 32 14 18 25 18 Z', '#fff') + dot(19, 17, 3, '#fff') + dot(31, 17, 3, '#fff') + dot(19.6, 17, 1.7, INK) + dot(30.4, 17, 1.7, INK) + p('M20 24 H30 L25 31 Z', '#ff9f1c', 2.4) + p('M12 8 Q25 -4 38 8 L36 12 Q25 5 14 12 Z', '#e5383b', 2.6));
  const CRAB = svg('0 0 90 64', l('M22 48 L10 60 M34 52 L28 62 M56 52 L62 62 M68 48 L80 60', 4.4) + l('M24 34 L10 18 M66 34 L80 18', 5) + p('M14 40 Q16 22 45 22 Q74 22 76 40 Q72 56 45 56 Q18 56 14 40 Z', '#ff6b4a', 3.6) + `<circle cx="36" cy="16" r="7" fill="#fff" ${o(3)}/><circle cx="54" cy="16" r="7" fill="#fff" ${o(3)}/>` + dot(37, 16, 3.2, INK) + dot(55, 16, 3.2, INK) + l('M36 40 q9 9 18 0', 3.4) + c(8, 11, 8, '#ffd23f', 3) + c(82, 11, 8, '#3fb36b', 3) + l('M4 9 h8 M78 9 h8', 2.6, '#fff'));
  const SEASTAR = svg('0 0 60 60', p('M30 3 L38 21 L57 22 L43 35 L48 55 L30 45 L12 55 L17 35 L3 22 L22 21 Z', '#ffd23f', 3.4) + dot(24, 28, 3, INK) + dot(36, 28, 3, INK) + l('M25 35 q5 5 10 0', 2.6)), CLOCK = svg('0 0 60 66', l('M14 56 L8 64 M46 56 L52 64', 5) + c(15, 13, 9, '#ffd23f', 3) + c(45, 13, 9, '#ffd23f', 3) + c(30, 37, 23, '#ff8fa3', 3.6) + c(30, 37, 15, '#fff', 2.4) + l('M30 28 V37 L37 41', 3.4));
  const LUNA = svg('0 0 200 200', `<circle cx="100" cy="100" r="96" fill="#fff6d0" stroke="#ffe9a0" stroke-width="7"/>` + dot(60, 66, 14, '#f0dfa8') + dot(140, 52, 9, '#f0dfa8') + dot(150, 120, 17, '#f0dfa8') + dot(74, 146, 11, '#f0dfa8'));
  const CHOIR = (a) => svg('0 0 50 60', p('M8 60 C2 30 10 6 25 6 C40 6 48 30 42 60 Z', a, 3.4) + p('M25 7 L18 -4 L32 -4 Z', a, 3) + dot(17, 22, 3.2, INK) + dot(33, 22, 3.2, INK) + `<ellipse cx="25" cy="37" rx="8" ry="9" fill="#7a2140" ${o(3)}/>`);
  // The sail of each play: its colour and its sign, so the family knows it before it speaks (games/radio/radio-stories.js has the plays)
  const crown = 'M-14 9 V-7 L-6 1 L0 -11 L6 1 L14 -7 V9 Z', star = 'M0 -14 L4 -4 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -4 Z', paw = 'M0 0 C8 0 12 6 9 11 C5 15 -5 15 -9 11 C-12 6 -8 0 0 0 Z M-12 -3 a4 4 0 1 0 .1 0 Z M-5 -10 a4 4 0 1 0 .1 0 Z M5 -10 a4 4 0 1 0 .1 0 Z M12 -3 a4 4 0 1 0 .1 0 Z';
  const PLAYS = {
    kings: ['#c9a3ff', p(crown, '#ffd23f', 2.6)], throne: ['#ff9f9a', p('M-9 13 V-13 H9 V13 M-9 3 H9', '#ffd23f', 2.8)], stripes: ['#ffd98a', l('M-10 -10 V10 M-3 -11 V11 M4 -11 V11 M11 -10 V10', 3.6)], santantoni: ['#ff8a5c', p('M0 -14 C10 -4 11 4 8 9 C4 15 -4 15 -8 9 C-12 2 -5 0 0 -14 Z', '#ffd23f', 2.6)],
    wolf: ['#b9c6d8', p('M-12 -13 L-5 -6 H5 L12 -13 L11 3 L0 14 L-11 3 Z', '#7d8aa5', 2.6)], space: ['#8fa4ff', p(star, '#fff', 2.6)], zoo: ['#a8e08a', p(paw, '#ffb703', 2.2)], scarf: ['#ffb3d1', l('M-13 -5 Q0 6 13 -5 M4 1 V13 M10 -2 V9', 6) + l('M-13 -5 Q0 6 13 -5 M4 1 V13 M10 -2 V9', 2.6, '#ff5a7a')],
    bone: ['#ffe9b0', p('M-6 4 L4 -6 C1 -14 10 -15 11 -9 C17 -8 14 0 8 -2 L-2 8 C0 15 -9 16 -10 10 C-16 9 -14 1 -6 4 Z', '#fff', 2.6)], library: ['#9fe0dc', p('M0 -7 Q-8 -13 -14 -9 V9 Q-8 6 0 11 Q8 6 14 9 V-9 Q8 -13 0 -7 Z M0 -7 V11', '#fff', 2.6)], farm: ['#ffc27a', p('M-13 12 V-2 L0 -13 L13 -2 V12 Z', '#ff5a4d', 2.6)],
    whisper: ['#d8c6ff', p('M-13 -9 H13 V5 H2 L-5 13 V5 H-13 Z', '#fff', 2.6)], button: ['#ffa8a0', c(0, 0, 12, '#e5383b', 2.8) + dot(-4, -4, 3, '#fff')], sock: ['#b9ecff', p('M-5 -13 H7 V2 Q7 5 11 8 Q15 13 7 13 H-4 Q-8 13 -7 6 Z', '#ff8fc4', 2.6)],
  };
  own.PLAYS = Object.keys(PLAYS);
  const boat = (id, i) => { const [a, sign] = PLAYS[id] || [['#ffd97a', '#a5e0ff', '#ffb3d1'][i % 3], p(star, '#fff', 2.6)]; return svg('0 0 100 100', `${l('M50 82 V6', 4.6)}${p('M55 10 Q96 36 90 70 H55 Z', a, 3.8)}${p('M45 18 Q14 44 16 70 H45 Z', '#fff', 3.8)}<g transform="translate(71 50) scale(.92)">${sign}</g>${p('M4 74 H96 Q90 97 74 97 H26 Q10 97 4 74 Z', '#e0803a', 4)}${l('M10 82 H90', 2.6, '#a4541f')}${p('M50 8 l14 5 l-14 6 z', '#ff5a7a', 2.8)}`); };
  const css = `
  .radio-w { position: absolute; inset: 0; overflow: hidden; overflow: clip; touch-action: manipulation; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; } .radio-w svg { display: block; overflow: visible; } .radio-w button { background: none; border: 0; padding: 0; cursor: pointer; }
  .radio-l { position: absolute; inset: 0; pointer-events: none; } .radio-l > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .radio-back, .radio-cloud, .radio-gull { transition: filter .6s; } body[data-night="yes"] :is(.radio-back, .radio-pier, .radio-rock, .radio-sea, .radio-cloud, .radio-gull) { filter: brightness(.68) saturate(.92); } body[data-night="yes"] .radio-coast .radio-wall { filter: brightness(.62) saturate(.9); }
  .radio-cloud, .radio-gull { position: absolute; left: 0; pointer-events: none; } .radio-cloud { opacity: .92; }
  .radio-beam { position: absolute; width: 0; height: 0; opacity: 0; z-index: 2; transition: opacity .5s; pointer-events: none; } .radio-beam i { position: absolute; left: 0; top: calc(var(--r) * -.16); width: var(--r); height: calc(var(--r) * .32); transform-origin: 0 50%; background: linear-gradient(90deg, var(--c, #fff4aa), transparent 96%); opacity: .85; clip-path: polygon(0 47%, 100% 0, 100% 100%, 0 53%); } .radio-beam i + i { transform: rotate(180deg); }
  body[data-night="yes"] .radio-beam { opacity: .55; } .radio-w.on .radio-beam { opacity: 1; }
  .radio-w.on .radio-coast { z-index: 4; } .radio-w.on .radio-beam { z-index: 5; } .radio-beam { animation: radio-turn 16s linear infinite; animation-play-state: var(--play, running); } @keyframes radio-turn { to { transform: rotate(360deg); } }
  .radio-sea { position: absolute; left: 0; width: 200%; pointer-events: none; transform-origin: 50% 100%; } .radio-sea svg { width: 100%; height: 100%; }
  .radio-boat { position: absolute; z-index: 5; } .radio-boat > i { display: block; transform-origin: 50% 90%; }
  .radio-boat img { position: absolute; left: 51%; top: 26%; width: 42%; height: 38%; object-fit: cover; border: 2px solid ${INK}; border-radius: 6px 40% 6px 6px; }
  .radio-coast { position: absolute; z-index: 1; transform-origin: 50% 100%; } .radio-coast svg { width: 100%; height: 100%; } .radio-snow { opacity: 0; transition: opacity .6s; } .radio-w[data-tune="bells"] .radio-snow { opacity: 1; } .radio-house { transform-box: fill-box; transform-origin: 50% 100%; }
  .radio-fan, .radio-air2 { transform-box: fill-box; transform-origin: 50% 100%; animation: radio-dance .62s ease-in-out infinite alternate; } .radio-air2 { animation-name: radio-hear; animation-duration: 1.1s; } @keyframes radio-dance { from { transform: rotate(-15deg); } to { transform: translateY(-1.6px) rotate(15deg); } } @keyframes radio-hear { from { opacity: .15; transform: scale(.7); } to { opacity: 1; transform: none; } }
  .radio-rig { position: absolute; inset: 0; pointer-events: none; z-index: 8; } .radio-rig button { pointer-events: auto; } .radio-rock { z-index: 9; } .radio-tower { z-index: 1; }
  .radio-head { position: absolute; z-index: 3; transform-origin: 50% 96%; } .radio-head > * { position: absolute; } .radio-head > .radio-hull, .radio-hull svg { inset: 0; width: 100%; height: 100%; } .radio-eyes { left: 20%; top: 33%; width: 60%; } .radio-mouth { left: 24%; top: 66%; width: 52%; height: 28%; transform-origin: 50% 12%; transform: scale(.72, .5); } .radio-mouth svg { width: 100%; }
  .radio-head .pup { transform: translate(var(--px, 0), var(--py, 0)); }
  .radio-ball { left: 43.5%; top: 1%; width: 13%; aspect-ratio: 1; border-radius: 50%; background: #ff3b5c; border: 3px solid ${INK}; }
  .radio-seat { position: absolute; width: var(--b); height: var(--b); z-index: 5; pointer-events: none; } .radio-seat.star { z-index: 9; } .radio-seat .w-prize { pointer-events: auto; } .radio-home { position: absolute; width: var(--s); height: var(--s); z-index: 14; } .radio-rig .radio-home { z-index: 2; } .radio-home > .w-lv0 { opacity: .82; }
  .radio-w .radio-p { position: absolute; left: 0; top: 0; width: 100%; transform-origin: 50% 92%; } .radio-fly { position: absolute; z-index: 135; pointer-events: none; }
  .radio-pier { z-index: 12; } .radio-mic { position: absolute; z-index: 16; touch-action: none; } .radio-mic > svg { width: 100%; position: relative; } .radio-mic::before { content: ''; position: absolute; left: 50%; top: 40%; width: 112%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, #fff 30%, rgba(255, 255, 255, .55) 56%, rgba(255, 255, 255, 0) 70%); transform: translate(-50%, -50%) scale(.9); }
  .radio-mic.rec::before { background: radial-gradient(circle, #ff2d4d 40%, rgba(255, 45, 77, .6) 58%, rgba(255, 45, 77, 0) 70%); transform: translate(-50%, -50%) scale(calc(1 + var(--lvl, 0) * .7)); } .radio-mic.rec .radio-cap { transform: rotate(-4deg) scale(1.08); transform-origin: 50px 90px; } .radio-mic.wait { opacity: .6; } .radio-mic:active > svg { transform: scale(1.06); }
  .radio-wave { position: absolute; z-index: 17; height: 0; opacity: 0; pointer-events: none; aspect-ratio: 2.4; height: auto; border: 7px solid transparent; border-top-color: var(--c); border-radius: 50%; filter: drop-shadow(0 2px 0 ${INK}); }
  .radio-air { position: absolute; z-index: 16; transition: transform .3s; } .radio-air > svg { width: 100%; } .radio-lamp { transition: fill .3s; } .radio-air[data-n="1"] .radio-lamp:nth-last-child(3), .radio-air[data-n="2"] .radio-lamp:nth-last-child(n+2), .radio-air[data-n="3"] .radio-lamp { fill: #ffe14d; } .radio-dome { filter: saturate(.55) brightness(.68); transition: filter .3s, transform .15s; transform-origin: 50px 62px; } .radio-air.ready .radio-dome { filter: none; } .radio-air.ready { animation: radio-pulse .75s ease-in-out infinite alternate; } .radio-air.ready::before { content: ''; position: absolute; inset: -26% -22% 6%; border-radius: 50%; background: radial-gradient(circle, rgba(255, 59, 92, .75) 30%, rgba(255, 59, 92, 0) 70%); } .radio-air:active .radio-dome, .radio-w.on .radio-dome { transform: scaleY(.62); } .radio-w.on .radio-dome { filter: none; } @keyframes radio-pulse { to { transform: scale(1.1); } }
  .radio-veil { z-index: 3; background: #1b1b52; opacity: 0; transition: opacity .7s; } .radio-w.on .radio-veil { opacity: .4; } .radio-w[data-tune="joy"] .radio-veil { opacity: 0; } .radio-w[data-tune="cucaracha"] .radio-veil { opacity: .16; }
  .radio-whale { position: absolute; left: 0; top: 0; z-index: 7; opacity: 0; pointer-events: none; } .radio-jet { opacity: 0; } .radio-whale.jet .radio-jet { opacity: 1; }
  .radio-ring { position: absolute; border-radius: 50%; pointer-events: none; z-index: 10; border: 5px solid #fff; opacity: 0; } .radio-ring canvas { display: block; width: 100%; height: 100%; } .radio-bit { position: absolute; left: 0; top: 0; pointer-events: none; will-change: transform; } .radio-bit svg { width: 100%; }
  .radio-x { position: absolute; pointer-events: none; } .radio-x svg { width: 100%; height: 100%; } .radio-hat { transform-box: view-box; }
  .radio-fx { z-index: 130; } .radio-hand { position: absolute; left: 0; top: 0; z-index: 141; font-size: 36px; line-height: 1; pointer-events: none; font-style: normal; }
  .radio-w.calm :is(.radio-beam, .radio-air, .radio-fan, .radio-air2) { animation: none; }
  .radio-w ~ .w-guest { width: min(16%, 70px); z-index: 11; } @media (orientation: landscape) { .radio-w ~ .w-guest { width: min(11%, 18.5dvh); } }
  `;

  // ---------- Where everything is, for the box there is. Each singer lives in a place of its own (homes: its corner, id by id; stand: what is
  // under it): the pier, a rock, a dinghy, two clouds, and the balcony of the lens, whose two move with the lighthouse ----------
  const LENS = ['megaphone', 'gulls'], PIER = ['lizard', 'fish', 'goat', 'disc', 'snail', 'hen'];
  function plan(w, h) {
    const side = w > h, g = { w, h, side, homes: {}, on: {} }, cx = w / 2, home = (id, x, y, on) => { g.homes[id] = [x - g.s / 2, y - g.s]; if (on) g.on[id] = on; };
    if (side) {
      const s = lim(57, Math.min(w * 0.117, h * 0.198), 110), k = lim(0.8, h / 304, 1.9), hw = 104 * k, hy = 2 * k, col = s * 2 + 4, low = h - 6 * k, up = low - s * 0.98, gal = hy + hw * 0.65, hx = hw * 0.36 + s / 2 - 1;
      Object.assign(g, { s, b: s, k, sea: h * 0.4, head: [cx - hw / 2, hy, hw], foot: h - 12 * k, low, up, col });
      home('balloon', s / 2 + 1, Math.max(s + 1, h * 0.205), 'cloud'); home('alien', w - s / 2 - 1, Math.max(s + 1, h * 0.205), 'cloud'); home('megaphone', cx - hx, gal); home('gulls', cx + hx, gal);
      home('shell', s / 2 + 3, up, 'rock'); home('lizard', s * 1.5 + 3, up + 6 * k, 'crate'); home('goat', s / 2 + 1, low); home('disc', s * 1.5 + 2, low);
      home('walrus', w - s / 2 - 3, up, 'rock'); home('fish', w - s * 1.5 - 3, up + 6 * k, 'crate'); home('hen', w - s / 2 - 1, low); home('snail', w - s * 1.5 - 2, low);
      const bx = 47 * k + s / 2 + 6 * k, mx = (col + cx - 50 * k) / 2 + 2;
      Object.assign(g, { seats: [[cx - bx, h * 0.52], [cx + bx, h * 0.52], [cx, hy + hw * 1.1875 + s * 0.94]], mic: [mx, h - 3 * k, 60 * k], air: [w - mx, h - 5 * k, 62 * k], boats: [[col - 24 * k, h * 0.5], [w - col + 24 * k, h * 0.5], [col + 23 * k, h * 0.7], [w - col - 23 * k, h * 0.7]].map(([x, y]) => [x, y, 48 * k]) });
    } else {
      const s = lim(60, Math.min(w * 0.196, h * 0.148), 130), k = lim(0.86, Math.min(w / 360, h / 470), 1.9), hw = lim(112, Math.min(w * 0.35, h * 0.264), 240), hy = 2 + Math.max(0, (h - 470 * k) * 0.1), low = h - 9 * k, high = low - 25 * k, foot = high - s + 7 * k;
      const chin = hy + hw * 1.1875, gal = hy + hw * 0.65, hx = hw * 0.36 + s / 2 - 1, sea = Math.max(chin * 1.02 + 18 * k, h * 0.365), by = sea + 47 * k, bx = 47 * k + s / 2 - 4 * k, sy = Math.max(by + s + 2, (by + foot) / 2);
      Object.assign(g, { s, b: s, k, sea, head: [cx - hw / 2, hy, hw], foot, low, high, col: 0 });
      home('balloon', s / 2, gal + 28 * k, 'cloud'); home('alien', w - s / 2, gal + 28 * k, 'cloud'); home('megaphone', cx - hx, gal); home('gulls', cx + hx, gal);
      home('shell', s / 2 + 2, foot, 'rock'); home('walrus', w - s / 2 - 2, foot, 'dinghy'); PIER.forEach((id, i) => home(id, s / 2 + 2 + i * (w - s - 4) / 5, i % 2 ? high : low, i % 2 ? 'crate' : ''));
      Object.assign(g, { seats: [[cx - bx, sy], [cx + bx, sy], [cx, Math.max(chin + s * 1.06, sy - s * 0.9)]], mic: [cx - 47 * k, foot, 72 * k], air: [cx + 49 * k, foot - 2, 68 * k], boats: [[25 * k, by], [w - 25 * k, by], [74 * k, by], [w - 74 * k, by]].map(([x, y]) => [x, y, 47 * k]) });
    }
    g.cx = cx; g.chin = g.head[1] + g.head[2] * 1.1875; g.gal = g.head[1] + g.head[2] * 0.65; g.lamp = [cx, g.head[1] + g.head[2] * 0.5]; g.mouth = [cx, g.head[1] + g.head[2] * 0.88];
    return g;
  }
  own.plan = plan;
  const puff = (x, y, k, a = '#fff') => p(`M${n1(x - 30 * k)} ${n1(y + 11 * k)} a${n1(9 * k)} ${n1(9 * k)} 0 0 1 ${n1(2 * k)} ${n1(-17 * k)} a${n1(15 * k)} ${n1(11 * k)} 0 0 1 ${n1(26 * k)} ${n1(-3 * k)} a${n1(15 * k)} ${n1(11 * k)} 0 0 1 ${n1(28 * k)} ${n1(3 * k)} a${n1(9 * k)} ${n1(9 * k)} 0 0 1 ${n1(4 * k)} ${n1(17 * k)} Z`, a, 3);
  function back(g, season) {
    const { w, h, sea, k } = g, snow = season === 'winter', land = snow ? ['#e6f3f4', '#cfe2ea'] : season === 'autumn' ? ['#d9cf86', '#b9b36c'] : ['#a5d98a', '#86c47c'];
    const hill = (x, s) => f(`M${n1(x)} ${n1(sea + 3)} q${n1(s * 26 * k)} ${n1(-72 * k)} ${n1(s * 66 * k)} ${n1(-54 * k)} q${n1(s * 22 * k)} ${n1(-26 * k)} ${n1(s * 52 * k)} ${n1(14 * k)} q${n1(s * 26 * k)} ${n1(8 * k)} ${n1(s * 30 * k)} ${n1(40 * k)} z`, land[1], 0.8) + f(`M${n1(x)} ${n1(sea + 3)} v${n1(-30 * k)} q${n1(s * 50 * k)} ${n1(-20 * k)} ${n1(s * 92 * k)} ${n1(6 * k)} q${n1(s * 30 * k)} ${n1(4 * k)} ${n1(s * 40 * k)} ${n1(24 * k)} z`, land[0]);
    const glint = Array.from({ length: 26 }, (_, i) => { const y = sea + 12 + (i * 37 % 100) / 100 * (h - sea - 30), x = (i * 61 % 100) / 100 * w, a = 8 + (i * 17 % 14); return l(`M${n1(x)} ${n1(y)} q${a / 2} -4 ${a} 0`, 2.6, '#fff', ' opacity=".4"'); }).join('');
    return svg(`0 0 ${w} ${h}`, `${hill(0, 1)}${hill(w, -1)}<rect x="0" y="${n1(sea)}" width="${w}" height="${n1(h - sea)}" fill="#58b7e8"/><rect x="0" y="${n1(sea)}" width="${w}" height="${n1((h - sea) * 0.2)}" fill="#7fd0f3"/><rect x="0" y="${n1(sea + (h - sea) * 0.55)}" width="${w}" height="${n1((h - sea) * 0.45)}" fill="#3f9fd8"/>${glint}`);
  }
  // The houses of the coast, one for each play there is, half on each side, every one of its colour. While its play has not been read the shutters
  // are closed; once it has, it is a home that listens to her: its aerial up, the window open and somebody dancing in it
  const WALLS = ['#ff9f8a', '#ffd166', '#8fd3f4', '#b6e08a', '#d3b5ff', '#ffb3d1', '#ffe9a8'], ROOFS = ['#d9483b', '#5b6bd6', '#e0803a', '#c2476f', '#3f9b8f'], HAIR = ['#5a3a22', '#2f2f45', '#d98a2b', '#a83c32'];
  function coast(g, have, half) {
    const all = own.PLAYS.filter((_, i) => i % 2 === half), rear = Math.floor(all.length / 2), front = all.length - rear;
    const one = (id, i, x, base, wd, ht) => {
      const wall = WALLS[(i * 3 + half * 2) % 7], roof = ROOFS[(i * 2 + half) % 5], lit = have.includes(id), y = base - ht, m = x + wd / 2, q = Math.min(17, wd - 10), wy = y + 5;
      const body = p(`M${n1(x)} ${base} V${n1(y)} H${n1(x + wd)} V${base} Z`, wall, 2.2) + p(`M${n1(x - 2.5)} ${n1(y + 1)} L${n1(m)} ${n1(y - 13)} L${n1(x + wd + 2.5)} ${n1(y + 1)} Z`, roof, 2.2) + `<path class="radio-snow" d="M${n1(x - 2.5)} ${n1(y + 1)} L${n1(m)} ${n1(y - 14)} L${n1(x + wd + 2.500)} ${n1(y + 1)} q-3 4 -6 0 q-4 5 -8 0 q-4 4 -8 0 z" fill="#fff" stroke="${INK}" stroke-width="1.600"/>` + p(`M${n1(m - 4)} ${base} v-9 q4 -5 8 0 v9 z`, roof, 1.8);
      if (!lit) return `<g class="radio-house"><g class="radio-wall">${body}${p(`M${n1(m - q / 2)} ${n1(wy)} h${n1(q)} v11 h${n1(-q)} z`, roof, 1.8)}${l(`M${n1(m)} ${n1(wy)} v11 M${n1(m - q / 2 + 2)} ${n1(wy + 4)} h${n1(q / 2 - 4)} M${n1(m + 2)} ${n1(wy + 4)} h${n1(q / 2 - 4)} M${n1(m - q / 2 + 2)} ${n1(wy + 7.5)} h${n1(q / 2 - 4)} M${n1(m + 2)} ${n1(wy + 7.5)} h${n1(q / 2 - 4)}`, 1.1)}</g></g>`;
      const a = `${m + wd * 0.2}`, ay = y - 9, hair = HAIR[i % 4], late = ` style="animation-delay:-${(i * 0.23 + half * 0.4).toFixed(2)}s"`;
      return `<g class="radio-house"><g class="radio-wall">${l(`M${n1(+a)} ${n1(y - 2)} V${n1(ay - 9)} M${n1(+a - 4)} ${n1(ay - 11)} L${n1(+a)} ${n1(ay - 6)} L${n1(+a + 4)} ${n1(ay - 11)}`, 1.8)}${body}</g><g class="radio-air2"${late}>${l(`M${n1(+a - 7)} ${n1(ay - 14)} q-3 5 0 9 M${n1(+a + 7)} ${n1(ay - 14)} q3 5 0 9`, 2, '#ff5a7a')}</g>` +
        `${p(`M${n1(m - q / 2)} ${n1(wy)} h${n1(q)} v14 h${n1(-q)} z`, '#fff3a0', 2)}${p(`M${n1(m - q / 2 - 4)} ${n1(wy)} h4 v14 h-4 z M${n1(m + q / 2)} ${n1(wy)} h4 v14 h-4 z`, roof, 1.6)}<g class="radio-fan"${late}>${l(`M${n1(m - 2)} ${n1(wy + 11)} L${n1(m - 7)} ${n1(wy + 4)} M${n1(m + 2)} ${n1(wy + 11)} L${n1(m + 7)} ${n1(wy + 4)}`, 2.6, '#c98a5e')}${f(`M${n1(m - 4)} ${n1(wy + 14)} v-3 q4 -4 8 0 v3 z`, ROOFS[(i + 3) % 5])}<circle cx="${n1(m)}" cy="${n1(wy + 5.5)}" r="4" fill="#ffd9b8" stroke="${INK}" stroke-width="1.200"/>${f(`M${n1(m - 4.3)} ${n1(wy + 5.5)} q0 -5.500 4.300 -5.500 q4.300 0 4.300 5.500 q-4 -3 -8.600 0 z`, hair)}${dot(n1(m - 1.5), n1(wy + 6), 0.7, INK)}${dot(n1(m + 1.5), n1(wy + 6), 0.7, INK)}</g></g>`;
    };
    return svg('0 0 132 62', all.map((id, i) => (i < rear ? one(id, i, 14 + i * (108 / rear), 45, 28, 22) : '')).join('') + all.map((id, i) => (i >= rear ? one(id, i, 1 + (i - rear) * (131 / front), 62, 131 / front - 3, 24 + (i % 2) * 5) : '')).join(''));
  }
  const crest = (n, a, op) => { let d = 'M0 14'; for (let i = 0; i < n; i++) d += ` q${1000 / n / 4} -14 ${1000 / n / 2} -6 q${1000 / n / 4} 8 ${1000 / n / 2} 6`; return `<svg viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="${d} V60 H0 Z" fill="${a}" opacity="${op}"/><path d="${d}" fill="none" stroke="#fff" stroke-width="3" opacity=".7" vector-effect="non-scaling-stroke"/></svg>`; };
  // The body of the tower, the balcony of the lens and the three below
  function tower(g) {
    const { cx, k, chin, foot, seats, b, w, h, gal, s } = g, t = 47 * k, bot = (g.side ? 52 : 58) * k, y0 = chin - 4, X = (y, q) => cx + q * (t + (bot - t) * (y - y0) / (foot - y0));
    const band = (a, z) => p(`M${n1(X(a, -1))} ${n1(a)} H${n1(X(a, 1))} L${n1(X(z, 1))} ${n1(z)} H${n1(X(z, -1))} Z`, RED, 3.4), H = foot - y0;
    const deck = ([x, y], i) => { const r = b * (i === 2 ? 0.62 : 0.52), inner = i === 2 ? '' : l(`M${n1(x)} ${n1(y + 6)} L${n1(cx + (x < cx ? -1 : 1) * t * 0.9)} ${n1(y + 24 * k)}`, 6) + l(`M${n1(x)} ${n1(y + 6)} L${n1(cx + (x < cx ? -1 : 1) * t * 0.9)} ${n1(y + 24 * k)}`, 2, '#aab4d8'); const to = i === 2 ? 0 : x < cx ? cx - t - x + 6 : cx + t - x - 6; const x0 = Math.min(x - r, x + to), x1 = Math.max(x + r, x + to); return `${inner}${p(`M${n1(x0)} ${n1(y - 2)} H${n1(x1)} V${n1(y + 7 * k)} H${n1(x0)} Z`, '#5b6bd6', 3.4)}`; };
    const wide = g.head[2] * 0.36 + s * 0.94, lens = l(`M${n1(cx - wide * 0.8)} ${n1(gal + 5)} L${n1(cx - g.head[2] * 0.3)} ${n1(gal + 24 * k)} M${n1(cx + wide * 0.8)} ${n1(gal + 5)} L${n1(cx + g.head[2] * 0.3)} ${n1(gal + 24 * k)}`, 5) + p(`M${n1(cx - wide)} ${n1(gal - 2)} H${n1(cx + wide)} V${n1(gal + 6 * k)} H${n1(cx - wide)} Z`, '#5b6bd6', 3.4);
    return svg(`0 0 ${w} ${h}`, `${lens}${p(`M${n1(cx - t)} ${n1(y0)} H${n1(cx + t)} L${n1(cx + bot)} ${n1(foot)} H${n1(cx - bot)} Z`, WHITE, 4)}${band(y0 + H * 0.5, y0 + H * 0.74)}${f(`M${n1(cx + t * 0.6)} ${n1(y0 + 2)} H${n1(cx + t - 3)} L${n1(cx + bot - 3)} ${n1(foot)} H${n1(cx + bot * 0.62)} Z`, '#3a3a5c', 0.12)}${seats.map(deck).join('')}`);
  }
  // The rock it stands on, and what is under the ones who live in the sea and in the sky (and under the visitors: a raft, a cloud, the doorstep)
  function rocks(g) {
    const { cx, k, foot, w, h, s } = g, at = (id) => [g.homes[id][0] + s / 2, g.homes[id][1] + s];
    const rock = g.side ? p(`M${n1(cx - 128 * k)} ${h + 6} Q${n1(cx - 124 * k)} ${n1(h - 14 * k)} ${n1(cx - 78 * k)} ${n1(h - 14 * k)} Q${n1(cx - 50 * k)} ${n1(h - 30 * k)} ${n1(cx)} ${n1(h - 22 * k)} Q${n1(cx + 50 * k)} ${n1(h - 30 * k)} ${n1(cx + 78 * k)} ${n1(h - 14 * k)} Q${n1(cx + 124 * k)} ${n1(h - 14 * k)} ${n1(cx + 128 * k)} ${h + 6} Z`, '#a9a4c4', 3.6)
      : p(`M${n1(cx - 108 * k)} ${n1(foot + 26 * k)} Q${n1(cx - 108 * k)} ${n1(foot - 14 * k)} ${n1(cx - 78 * k)} ${n1(foot - 16 * k)} Q${n1(cx - 40 * k)} ${n1(foot - 38 * k)} ${n1(cx)} ${n1(foot - 30 * k)} Q${n1(cx + 40 * k)} ${n1(foot - 38 * k)} ${n1(cx + 78 * k)} ${n1(foot - 16 * k)} Q${n1(cx + 108 * k)} ${n1(foot - 14 * k)} ${n1(cx + 108 * k)} ${n1(foot + 26 * k)} Z`, '#a9a4c4', 3.6);
    const UNDER = {
      cloud: ([x, y]) => puff(x, y + 1, k),
      rock: ([x, y]) => p(`M${n1(x - s * 0.52)} ${n1(y + 24 * k)} Q${n1(x - s * 0.6)} ${n1(y - 6 * k)} ${n1(x - s * 0.24)} ${n1(y - 6 * k)} Q${n1(x)} ${n1(y - 13 * k)} ${n1(x + s * 0.28)} ${n1(y - 6 * k)} Q${n1(x + s * 0.6)} ${n1(y - 4 * k)} ${n1(x + s * 0.54)} ${n1(y + 24 * k)} Z`, '#bdb8d4', 3.4) + f(`M${n1(x - s * 0.36)} ${n1(y + 6 * k)} q${n1(6 * k)} ${n1(-9 * k)} ${n1(17 * k)} ${n1(-7 * k)} q${n1(-9 * k)} ${n1(3 * k)} ${n1(-12 * k)} ${n1(9 * k)} z`, '#fff', 0.55),
      dinghy: ([x, y]) => p(`M${n1(x - s * 0.53)} ${n1(y - 8 * k)} Q${n1(x)} ${n1(y + 2 * k)} ${n1(x + s * 0.53)} ${n1(y - 8 * k)} Q${n1(x + s * 0.48)} ${n1(y + 14 * k)} ${n1(x + s * 0.28)} ${n1(y + 14 * k)} H${n1(x - s * 0.28)} Q${n1(x - s * 0.48)} ${n1(y + 14 * k)} ${n1(x - s * 0.53)} ${n1(y - 8 * k)} Z`, '#ff8a5c', 3.4) + l(`M${n1(x - s * 0.44)} ${n1(y + 2 * k)} Q${n1(x)} ${n1(y + 10 * k)} ${n1(x + s * 0.44)} ${n1(y + 2 * k)}`, 2.4, '#fff'),
    };
    const raft = (g.rafts || []).map(([x, y]) => p(`M${n1(x - 34 * k)} ${n1(y - 5)} H${n1(x + 34 * k)} L${n1(x + 28 * k)} ${n1(y + 9 * k)} H${n1(x - 28 * k)} Z`, '#ff9f1c', 3.2) + l(`M${n1(x - 29 * k)} ${n1(y + 2 * k)} H${n1(x + 29 * k)}`, 2.4, '#fff')).join('');
    return svg(`0 0 ${w} ${h}`, `${rock}${raft}${Object.entries(g.on).filter(([, q]) => UNDER[q]).map(([id, q]) => UNDER[q](at(id))).join('')}`);
  }
  // The pier: planks to stand on, and boxes of fish for the ones behind
  function pier(g) {
    const { w, h, s, side, col, low, k } = g, crate = (id) => { const x = g.homes[id][0] + s / 2, y = g.homes[id][1] + s - 3 * k, r = s * 0.42, z = Math.min(h, low + 2 * k); return p(`M${n1(x - r)} ${n1(y)} H${n1(x + r)} V${n1(z)} H${n1(x - r)} Z`, '#e8b06a', 3) + l(`M${n1(x - r)} ${n1((y + z) / 2)} H${n1(x + r)}`, 2, '#a4693a'); };
    const dock = (a, b2) => { const y = low - 14 * k; return `${p(`M${n1(a)} ${n1(y)} H${n1(b2)} V${h + 6} H${n1(a)} Z`, '#dba066', 3.4)}${l(Array.from({ length: Math.ceil((b2 - a) / 30) }, (_, i) => `M${n1(a + 16 + i * 30)} ${n1(y + 1)} l${n1((a + 16 + i * 30 - w / 2) * 0.05)} ${n1(h - y)}`).join(' '), 1.8, '#a4693a')}`; };
    return svg(`0 0 ${w} ${h}`, `${side ? dock(-6, col + 4) + dock(w - col - 4, w + 6) : dock(-6, w + 6)}${Object.entries(g.on).filter(([, q]) => q === 'crate').map(([id]) => crate(id)).join('')}`);
  }

  // ---------- The family's plays, as the game keeps them (games/radio/radio.js). ONLY READ ----------
  const saved = () => new Promise((ok) => {
    if (!window.indexedDB) { ok([]); return; }
    let r; try { r = indexedDB.open('mellis-radio', 1); } catch (e) { ok([]); return; }
    r.onupgradeneeded = () => r.transaction.abort();               // it was not there: it is not this page that makes it
    r.onerror = (e) => { e.preventDefault(); ok([]); }; r.onblocked = () => ok([]);
    r.onsuccess = () => {
      const db = r.result, done = (x) => { db.close(); ok(x); };
      if (![...db.objectStoreNames].includes('shows')) { done([]); return; }
      try { const q = db.transaction('shows', 'readonly').objectStore('shows').getAll(); q.onsuccess = () => done(q.result || []); q.onerror = () => done([]); } catch (e) { done([]); }
    };
  });

  function mount(stage, api) {
    const ids = W.def('radio').prizes.map((x) => x.id), calm = api.calm, rnd = (a, b) => a + Math.random() * (b - a), RISE = 15;
    stage.insertAdjacentHTML('beforeend', `<style>${css}</style><div class="radio-w${calm ? ' calm' : ''}"><div class="radio-l radio-back"></div><div class="radio-l radio-veil"></div><div class="radio-beam"><i></i><i></i></div>
      <div class="radio-sea a" style="z-index:4"></div><div class="radio-boats"></div><div class="radio-sea b" style="z-index:6"></div>
      <div class="radio-whale">${WHALE}</div><div class="radio-rig"><div class="radio-l radio-tower"></div></div><div class="radio-l radio-rock"></div><div class="radio-l radio-pier"></div><div class="radio-homes"></div><div class="radio-l radio-fx"></div></div>`);
    const box = stage.querySelector('.radio-w'), $ = (k) => box.querySelector(`.radio-${k}`), fx = $('fx'), whale = $('whale'), homes = $('homes'), rig = $('rig');
    const put = (tag, cls, html, into, label) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; if (tag === 'button') { e.type = 'button'; if (label) e.setAttribute('aria-label', M.t(label)); } into.appendChild(e); return e; };
    const clouds = [0, 1, 2].map(() => put('div', 'radio-cloud', svg('-34 -24 68 38', puff(0, 0, 1)), box)), birds = [0, 1].map(() => put('div', 'radio-gull', GULL, box));
    const coasts = [0, 1].map(() => put('button', 'radio-coast', '', box, T.coast)), head = put('button', 'radio-head', `<div class="radio-hull">${HEAD}</div><div class="radio-eyes">${svg('-40 -22 80 44', EYES.open)}</div><div class="radio-mouth">${MOUTH}</div><i class="radio-ball"></i>`, rig, T.far);
    const eyes = head.querySelector('.radio-eyes svg'), mouth = head.querySelector('.radio-mouth'), ball = head.querySelector('.radio-ball'), hat = head.querySelector('.radio-hat');
    const seatEl = [0, 1, 2].map(() => put('div', 'radio-seat', '', rig)), rise = Array.from({ length: RISE }, (_, i) => { const e = put('i', 'radio-wave', '', box); e.style.setProperty('--c', ['#ff5a7a', '#ffd23f', '#7bdff2', '#8fdc7c', '#d3b5ff'][i % 5]); return e; });
    const mic = put('button', 'radio-mic', MIC, box, T.mic), air = put('button', 'radio-air', AIR, box, T.air);
    mic.dataset.toy = 'hop'; mic.addEventListener('contextmenu', (e) => e.preventDefault());
    const homeEl = {}, btn = {}, busy = {}, here = () => ids.filter((id) => api.levels[id] && !api.away.includes(id));
    // Who is on each balcony (seat → id), and the order they went up
    let g = null, stand = rules.stand(api.get('stand', []), here()), at = [null, null, null], live = null, shows = [], fleet = [], urls = [], dead = false;
    stand.forEach((id, i) => { at[i] = id; });
    let voice = { x: dsp.babble(), from: 'own' }, touched = performance.now(), said = 0, last = null, top = 0;
    const act = (el, frames, ms, more) => { if (calm || !el || !el.animate) return null; return el.animate(frames, { duration: ms, easing: 'ease-in-out', ...more }); };
    const wait = (ms) => new Promise((r) => api.after(ms, r)), N = (a, t, d, type, vol, to) => W.note(a, t, d, type, vol, to), real = (e) => e.firstElementChild;
    const mid = (e) => { const r = e.getBoundingClientRect(), b = box.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; };
    function touch() { touched = performance.now(); if (finger) { finger.remove(); finger = null; } }
    const look = (k) => { if (eyes.dataset.k !== k) { eyes.dataset.k = k; eyes.innerHTML = EYES[k]; } };

    // ---------- Little things that fly ----------
    function ring(x, y, a, size, ms, delay = 0) { if (calm) return; const e = put('i', 'radio-ring', '', box), big = size > 340 && window.WorldCool; if (big) e.append(window.WorldCool.ring(a)); e.style.cssText = `${big ? 'border:0;' : ''}left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;border-color:${a}`; const m = e.animate([{ transform: 'scale(.12)', opacity: 0.95 }, { transform: 'scale(1)', opacity: 0 }], { duration: ms, delay, easing: 'ease-out' }); m.onfinish = m.oncancel = () => e.remove(); }
    const waves = (a = '#fff', n = 3) => { for (let i = 0; i < n; i++) ring(g.cx, g.head[1] + 8 * g.k, a, Math.max(g.w, 300) * 0.9, 1300, i * 190); };
    const HUE = ['#ff5a7a', '#ffd23f', '#4ea8de', '#8fdc7c', '#b89cff', '#ff9f1c'];
    function bit(html, a, b, size, ms, spin = 0, arc = 0) { if (calm) return; const e = put('i', 'radio-bit', html, fx); e.style.width = `${size}px`; const q = (x, y, s, r) => `translate(${n1(x - size / 2)}px, ${n1(y - size / 2)}px) scale(${s}) rotate(${r}deg)`; const m = e.animate([{ transform: q(a[0], a[1], 0.3, 0), opacity: 1 }, { transform: q((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - arc, 1.1, spin / 2), opacity: 1 }, { transform: q(b[0], b[1], 0.8, spin), opacity: arc ? 1 : 0 }], { duration: ms, easing: 'ease-out' }); m.onfinish = m.oncancel = () => e.remove(); }
    const sing = (from, a) => bit(NOTE(a || HUE[Math.random() * 6 | 0]), from, [from[0] + rnd(-60, 60) * g.k, from[1] - rnd(60, 130) * g.k], 26 * g.k, 1100, rnd(-30, 30));

    // ---------- What never stops (the waves, the clouds, the gulls, the boats), at the pace the voice sets: fast, slow or backwards ----------
    let flow = [], paces = [];
    const FAR = 4000;                                              // they start this many turns on, so they can go back for as long as it takes
    const always = (el, frames, ms, more) => { if (calm) return; const a = el.animate(frames, { duration: ms, iterations: Infinity, ...more }); a.currentTime = ms * FAR * (0.5 + Math.random() * 0.5); flow.push(a); };
    const setPace = () => { const v = paces.reduce((x, q) => x * q.v, 1); flow.forEach((a) => { a.playbackRate = v; }); };
    function pace(v) { const q = { v, cancel() { paces = paces.filter((x) => x !== q); setPace(); } }; paces.push(q); setPace(); faces.push(q); return q; }

    // ---------- Sound: one thing at a time ----------
    let source = null, turn = 0, faces = [];
    // Everything that was going on for a voice ends at once, and each thing is back in its place
    function hush() { turn++; if (source) { try { source.stop(); } catch (e) { /* it had ended */ } source = null; } const was = faces; faces = []; was.forEach((a) => a.cancel()); look('open'); }
    // Plays it (silent when the lab is muted: the mouth moves all the same) → true when it has reached the end
    function play(x, sound = 1) {
      const me = turn, ac = M.isMuted() ? null : M.audio(), secs = x.length / SR;
      if (ac && sound) { const b = ac.createBuffer(1, x.length, SR), v = ac.createGain(); b.getChannelData(0).set(x); source = ac.createBufferSource(); source.buffer = b; v.gain.value = sound; source.connect(v).connect(ac.destination); source.start(ac.currentTime + 0.02); }
      return wait(secs * 1000 + 60).then(() => me === turn && !dead);
    }
    const A = (el, frames, ms, more) => { const a = act(el, frames, ms, { composite: 'add', ...more }); if (a) faces.push(a); return a; };
    const T0 = { transform: 'none' }, hold = (t, a = 0.14, b = 0.86) => [T0, { transform: t, offset: a }, { transform: t, offset: b }, T0], fade = (v = 1, a = 0.12, b = 0.86) => [{ opacity: 0 }, { opacity: v, offset: a }, { opacity: v, offset: b }, { opacity: 0 }];
    const loop = (el, frames, one, ms, more) => A(el, frames, one, { iterations: Math.max(1, Math.round(ms / one)), ...more });
    const later = (ms, fn) => { const me = turn; api.after(ms, () => { if (me === turn && !dead) fn(); }); };
    // Something that is there only while the voice lasts. With less movement asked for, it is simply there
    function extra(html, z, at2, frames, ms, more = {}, into = box) {
      const e = put('div', 'radio-x', html, into); e.style.cssText = `z-index:${z};${at2}`;
      if (calm) { const q = { cancel: () => e.remove() }; api.after(ms + (more.delay || 0), q.cancel); faces.push(q); e.style.transform = frames[frames.length >> 1].transform || ''; e.style.opacity = frames.some((x) => x.opacity !== undefined && x.opacity < 0.7 && x.offset) ? 0.4 : 1; return e; }
      const a = e.animate(frames, { duration: ms, fill: 'both', easing: 'ease-in-out', ...more }); a.onfinish = a.oncancel = () => e.remove(); faces.push(a); return e;
    }
    const spot = (x, y, w2, h2) => `left:${n1(x - w2 / 2)}px;top:${n1(y - h2 / 2)}px;width:${n1(w2)}px;height:${n1(h2)}px`, full = 'inset:0';

    // The mouth opens as much as the voice is loud, the lighthouse grows with it, and its loudness goes out in waves
    function mouthOf(x) {
      const e = dsp.loud(x), most = e.reduce((a, b) => Math.max(a, b), 0.001), step = 6, n = Math.max(2, Math.ceil(e.length / step)), fr = [], body = [], one = [];
      for (let i = 0; i < n; i++) { let v = 0; for (let j = 0; j < step; j++) v = Math.max(v, e[i * step + j] || 0); v = Math.min(1, v / most * 1.2); one.push(v); fr.push({ transform: `scale(${(0.7 + v * 0.55).toFixed(2)}, ${(0.22 + v * 1.45).toFixed(2)})` }); body.push({ transform: `scale(${(1 + v * 0.05).toFixed(3)}, ${(1 + v * 0.09).toFixed(3)})` }); }
      const ms = x.length / SR * 1000, a = act(mouth, fr, ms, { easing: 'linear' }); if (a) faces.push(a);
      A(head, body, ms, { easing: 'linear' });
      if (!live) for (let i = 1; i < n; i += 3) if (one[i] > 0.25) later(i * step * 10, () => ring(g.mouth[0], g.mouth[1], HUE[(i / 3 | 0) % 6], (90 + one[i] * 230) * g.k, 700));
      return { ms, one };
    }

    // ---------- When one of them speaks the whole place goes its way. With two or three on the balconies their ways add up ----------
    // Everybody who is not on a balcony, and where: { el, x, y }
    const folk = () => [...here().filter((id) => !stand.includes(id) && !busy[id]).map((id) => ({ el: real(btn[id]), x: g.homes[id][0] + g.s / 2, y: g.homes[id][1] + g.s / 2 })), ...fleet.map((b, i) => ({ el: b.el, x: g.boats[i][0], y: g.boats[i][1] - g.boats[i][2] / 2, boat: 1 })), ...[...stage.querySelectorAll('.w-guest')].map((e, i) => ({ el: real(e), x: g.feet[i] ? g.feet[i][0] : g.cx, y: g.feet[i] ? g.feet[i][1] - 30 : g.h / 2 }))];
    const dusk = (a, b) => { if (live) return; api.sky(a, b); faces.push({ cancel: () => { if (!dead && !live) api.sky(); } }); };   // the sky behind the top bar goes with it
    const tint = (a, v, ms, z = 3) => extra('', z, `${full};background:${a}`, fade(v), ms);
    const WORLD = {
      // The echo: more and more lighthouses, each farther and smaller than the last, and all of them say it
      shell(ms, seat) {
        look('ear'); const dir = seat === 0 ? 1 : -1;
        [0.62, 0.47, 0.36, 0.27, 0.2].forEach((z, i) => {
          const w2 = g.head[2] * z, h2 = w2 * 330 / 160, x = g.cx + dir * (i % 2 ? -1 : 1) * g.w * [0.35, 0.33, 0.21, 0.44, 0.27][i], y = mix(g.sea + 6 * g.k, g.seats[0][1] + 14 * g.k, 1 - i / 5), wait1 = ms * 0.09 * (i + 1);
          const e = extra(LITTLE, 4, spot(x, y - h2 / 2, w2, h2), [{ opacity: 0, transform: 'scale(.2, .1)' }, { opacity: 1, transform: 'scale(1.1, 1.2)', offset: 0.12 }, { opacity: 1, transform: 'none', offset: 0.2 }, { opacity: 1, transform: 'none', offset: 0.9 }, { opacity: 0, transform: 'scale(.6)' }], ms - wait1, { delay: wait1 });
          e.style.transformOrigin = '50% 100%'; loop(real(e), [T0, { transform: 'scale(1.06, .92)' }, T0], 330, ms); later(wait1, () => ring(x, y - h2 * 0.6, '#7bdff2', w2 * 2.4, 800));
        });
      },
      // Helium: the lighthouse swells and leaves its rock, and after it everything that is not tied
      balloon(ms) {
        look('wide'); A(rig, [T0, { transform: `translateY(${-30 * g.k}px) rotate(-3deg) scale(.98)`, offset: 0.2 }, { transform: `translateY(${-44 * g.k}px) rotate(3.5deg) scale(.98)`, offset: 0.55 }, { transform: `translateY(${-34 * g.k}px) rotate(-2deg) scale(.98)`, offset: 0.86 }, T0], ms); A($('tower'), hold('scale(1.1, 1)', 0.2), ms); A(head, hold('scale(1.2, 1.06)', 0.22), ms);
        extra(svg('0 0 40 120', l('M20 0 Q4 30 20 56 T20 118', 5)), 7, `${spot(g.cx, g.foot + 6 * g.k, 40 * g.k, 90 * g.k)}`, [{ opacity: 0, transform: 'scale(1, 0)' }, { opacity: 1, transform: 'scale(1, .6)', offset: 0.2 }, { opacity: 1, transform: 'scale(1, .8)', offset: 0.86 }, { opacity: 0, transform: 'scale(1, 0)' }], ms);
        folk().forEach((q, i) => { const up = (30 + (i * 37 % 50)) * g.k, r = i % 2 ? 14 : -14; A(q.el, [T0, { transform: `translateY(${-up}px) rotate(${r}deg)`, offset: 0.25 }, { transform: `translateY(${-up * 1.3}px) rotate(${-r}deg)`, offset: 0.6 }, { transform: `translateY(${-up}px) rotate(${r}deg)`, offset: 0.86 }, T0], ms); });
        coasts.forEach((e, i) => A(e, hold(`translateY(${-26 * g.k}px) rotate(${i ? 5 : -5}deg)`, 0.3), ms)); [mic, air].forEach((e, i) => A(e, hold(`translateY(${-12 * g.k}px) rotate(${i ? 7 : -7}deg)`, 0.3), ms));
      },
      // The deepest voice: everything weighs, everything is slow, and the sea is made of mountains
      walrus(ms) {
        look('squint'); pace(0.3); tint('linear-gradient(#24386e, #1c2b58)', 0.42, ms); A(rig, hold('scale(1.16, .8)', 0.2), ms); A(head, hold('scale(1.16, .92)', 0.2), ms);
        dusk('#4a6a9e', '#17204a');
        const big = (z, y, high, a, from, to) => { const wave = (i) => ` c120 0 150 ${-high} 230 ${-high} c70 0 110 50 60 86 c70 -10 110 ${high - 86} 210 ${high - 86}`, d = `M0 ${high + 30}${[0, 1, 2].map(wave).join('')}`; extra(`<svg viewBox="0 0 1500 ${high + 330}" preserveAspectRatio="none"><path d="${d} V${high + 330} H0 Z" fill="${a}" ${o(9)}/>${[0, 1, 2].map((i) => l(`M${i * 500 + 190} ${62} q34 -30 78 -24`, 14, '#fff') + l(`M${i * 500 + 120} ${high * 0.62} q30 -40 60 -58`, 9, '#fff', ' opacity=".7"')).join('')}</svg>`, z, `left:-60%;width:270%;top:${n1(y)}px;height:${n1(g.h - y + 60)}px`, [{ transform: `translate(${from}%, 100%)` }, { transform: `translate(${mix(from, to, 0.25)}%, 0)`, offset: 0.24 }, { transform: `translate(${mix(from, to, 0.8)}%, 0)`, offset: 0.84 }, { transform: `translate(${to}%, 100%)` }], ms); };
        big(4, g.sea - 24 * g.k, 230, '#3f86c9', 0, 14); big(10, g.side ? g.h * 0.62 : g.seats[0][1] + 6 * g.k, 170, '#2f6fb5', 12, -6);
        folk().forEach((q, i) => A(q.el, q.boat ? [T0, { transform: `translateY(${-46 * g.k}px) rotate(-16deg)`, offset: 0.22 }, { transform: 'translateY(6px) rotate(14deg)', offset: 0.44 }, { transform: `translateY(${-50 * g.k}px) rotate(-14deg)`, offset: 0.7 }, T0] : hold('scale(1.24, .66)', 0.2 + (i % 3) * 0.03), ms)); coasts.forEach((e) => A(e, hold('scale(1.12, .62)', 0.22), ms));
        for (let i = 0; i * 520 < ms - 500; i++) later(300 + i * 520, () => loop(box, [T0, { transform: 'translateY(4px)' }, T0], 160, 160));
      },
      // Out of space: a saucer with its light, lightning, and everybody moves in jerks
      alien(ms) {
        dusk('#0f6b46', '#0c3a2a'); look('zap'); const hop = { easing: 'steps(2, jump-none)' }; tint('repeating-linear-gradient(#0c5a3a 0 5px, #15784d 5px 10px)', 0.62, ms);
        const w2 = 150 * g.k, y = g.head[1] + 30 * g.k; extra('', 7, `left:${n1(g.cx - g.w * 0.3)}px;top:${n1(y)}px;width:${n1(g.w * 0.6)}px;height:${n1(g.foot - y)}px;background:linear-gradient(#d2ff7a, rgba(182, 255, 106, .15));clip-path:polygon(42% 0, 58% 0, 100% 100%, 0 100%)`, fade(0.75, 0.24), ms);
        extra(UFO, 128, spot(g.cx, y, w2, w2 * 0.5), [{ transform: `translate(${g.w}px, -60px) rotate(20deg)` }, { transform: 'translateY(-4px) rotate(-5deg)', offset: 0.2 }, { transform: 'translateY(6px) rotate(5deg)', offset: 0.52 }, { transform: 'translateY(-4px) rotate(-5deg)', offset: 0.84 }, { transform: `translate(${-g.w}px, -80px) rotate(-20deg)` }], ms);
        loop(head, [T0, { transform: 'translateX(6%) skewX(5deg)' }, { transform: 'translateX(-6%) skewX(-5deg)' }, T0], 260, ms, hop); folk().forEach((q, i) => loop(q.el, [{ transform: 'rotate(-14deg)' }, { transform: `translateY(${-12 * g.k}px) rotate(14deg)` }, { transform: 'rotate(-14deg)' }], 420 + (i % 3) * 60, ms, hop)); coasts.forEach((e) => loop(e, [T0, { transform: 'translateY(-12%)' }, T0], 420, ms, hop));
        for (let i = 0; i < 6; i++) { const d = ms * (0.18 + i * 0.12), x = g.w * [0.12, 0.86, 0.26, 0.74, 0.06, 0.92][i]; extra(BOLT, 127, spot(x, g.sea * 0.7, 40 * g.k, 70 * g.k), [{ opacity: 0, transform: 'translateY(-30px) scale(.6)' }, { opacity: 1, transform: 'scale(1.3)', offset: 0.2 }, { opacity: 1, transform: 'none', offset: 0.7 }, { opacity: 0, transform: 'none' }], 460, { delay: d }); }
      },
      // Backwards: the lighthouse on its head, and the waves, the clouds, the gulls and the boats back the way they came, everybody facing the other way
      lizard(ms) {
        look('side'); pace(-9); A(head, [T0, { transform: 'translateY(-46%) rotate(-180deg)', offset: 0.16 }, { transform: 'translateY(-46%) rotate(-180deg)', offset: 0.86 }, { transform: 'rotate(-360deg)' }], ms);
        extra(Array.from({ length: 7 }, (_, i) => `<b style="position:absolute;left:0;right:0;top:${8 + i * 13}%;height:${2 + i % 3 * 2}px;background:#fff;opacity:.75"></b>`).join(''), 20, `${full};width:60%`, [{ transform: 'translateX(-110%)' }, { transform: 'translateX(190%)' }], 380, { iterations: Math.round(ms / 380), easing: 'linear' });
        extra(svg('0 0 120 70', p('M58 6 L8 35 L58 64 Z M112 6 L62 35 L112 64 Z', '#fff', 6)), 127, spot(g.cx, g.side ? g.h * 0.72 : g.seats[0][1] + 34 * g.k, 86 * g.k, 50 * g.k), [{ opacity: 0 }, { opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], 560, { iterations: Math.max(1, Math.round(ms / 560)) });
        folk().forEach((q, i) => { A(q.el, [T0, { transform: 'scaleX(-1)', offset: 0.12 }, { transform: 'scaleX(-1)', offset: 0.88 }, T0], ms); loop(q.el, [T0, { transform: `translateX(${(q.boat ? 26 : 10) * g.k * (i % 2 ? 1 : -1)}px)` }, T0], 480, ms); }); coasts.forEach((e) => A(e, hold('scaleX(-1)', 0.12, 0.88), ms));
      },
      // Under water: the sea comes up over the lens, with its fish
      fish(ms) {
        dusk('#3f8fd0', '#1f4f8a'); look('wide'); const top2 = g.sea + 10 * g.k, w2 = extra(crest(7, '#2f9be0', 1).replace('viewBox="0 0 1000 60"', 'viewBox="0 0 1000 60" style="position:absolute;top:0;height:60px"') + '<b style="position:absolute;inset:59px 0 0;background:linear-gradient(#2f9be0, #1c6fb8)"></b>', 20, `left:-10%;width:120%;top:-46px;bottom:0`, [{ opacity: 0.2, transform: `translateY(${n1(top2 + 46)}px)` }, { opacity: 0.6, transform: `translate(-3%, 14px)`, offset: 0.24 }, { opacity: 0.6, transform: 'translate(3%, 0)', offset: 0.8 }, { opacity: 0.1, transform: `translateY(${n1(top2 + 46)}px)` }], ms);
        w2.dataset.water = '1'; loop(rig, [T0, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }, T0], 1500, ms);
        folk().forEach((q, i) => loop(q.el, [T0, { transform: `translate(${8 * g.k}px, ${-18 * g.k}px) rotate(13deg)` }, { transform: `translate(${-8 * g.k}px, ${-6 * g.k}px) rotate(-13deg)` }, T0], 1300 + (i % 4) * 130, ms));
        for (let i = 0; i < 5; i++) { const y = g.h * [0.16, 0.34, 0.52, 0.7, 0.26][i], left = i % 2, z = [54, 40, 62, 46, 34][i] * g.k; extra(FISH, 125, spot(0, y, z, z * 0.73), [{ transform: `translateX(${left ? -z : g.w + z}px) scaleX(${left ? -1 : 1})` }, { transform: `translate(${left ? g.w + z : -z}px, ${i % 2 ? 30 : -30}px) scaleX(${left ? -1 : 1})` }], ms * 0.62, { delay: ms * (0.16 + i * 0.05), easing: 'linear' }); }
        for (let i = 0; i < Math.min(22, ms / 130); i++) later(200 + i * 130, () => { const x = i % 3 ? rnd(0.05, 0.95) * g.w : g.mouth[0] + rnd(-20, 20), y = i % 3 ? rnd(0.5, 1) * g.h : g.mouth[1]; bit(BUBBLE, [x, y], [x + rnd(-30, 30), y - rnd(120, 260) * g.k], rnd(14, 36) * g.k, 1500); });
      },
      // Bleating: the sea turns into a mountain meadow, goats jump over it, and all of it trembles
      goat(ms) {
        look('squint'); const { w, h, sea, k } = g, q2 = (y, a, n) => { let d = `M0 ${n1(y)}`; for (let i = 0; i < n; i++) d += ` q${n1(w / n / 2)} ${n1(-34 * k)} ${n1(w / n)} 0`; return f(`${d} V${h} H0 Z`, a) + l(d, 3); };
        const flowers = Array.from({ length: 16 }, (_, i) => { const x = (i * 61 % 100) / 100 * w, y = sea + 24 * k + (i * 37 % 100) / 100 * (h - sea) * 0.62; return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(k * 0.8)})">${real2(DAISY)}</g>`; }).join('');
        const m = extra(svg(`0 0 ${w} ${h}`, q2(sea + 14 * k, '#a8dd86', 2) + q2(sea + (h - sea) * 0.3, '#8ccf74', 3) + q2(sea + (h - sea) * 0.58, '#74bd62', 2) + flowers), 4, full, [{ transform: 'translateY(100%)' }, { transform: 'translateY(-2%)', offset: 0.16 }, { transform: 'none', offset: 0.22 }, { transform: 'none', offset: 0.86 }, { transform: 'translateY(100%)' }], ms); m.style.transformOrigin = '50% 100%';
        [rig, ...coasts].forEach((e, i) => loop(e, [{ transform: 'rotate(-1.6deg)' }, { transform: 'rotate(1.6deg)' }, { transform: 'rotate(-1.6deg)' }], 124 + i * 8, ms)); folk().forEach((q, i) => loop(q.el, [{ transform: 'rotate(-7deg) translateX(-3px)' }, { transform: 'rotate(7deg) translateX(3px)' }, { transform: 'rotate(-7deg) translateX(-3px)' }], 118 + (i % 4) * 9, ms));
        for (let i = 0; i < 3; i++) hopper(GOAT, 58 * k, sea + (h - sea) * (0.2 + i * 0.12), i % 2, ms * 0.66, ms * (0.16 + i * 0.07), 5, 54 * k);
      },
      // The choir: a whole flock, and three of them take its hat away
      gulls(ms) {
        look('up'); const up = Math.min(g.head[1] + 24 * g.k, 30 * g.k), un = 160 / g.head[2];
        A(hat, [T0, { transform: `translate(6px, ${n1(-up * un)}px) rotate(-9deg)`, offset: 0.2 }, { transform: `translate(-8px, ${n1(-up * un * 0.8)}px) rotate(10deg)`, offset: 0.5 }, { transform: `translate(8px, ${n1(-up * un)}px) rotate(-9deg)`, offset: 0.82 }, T0], ms); A(ball, [T0, { transform: `translate(4px, ${n1(-up)}px)`, offset: 0.2 }, { transform: `translate(-6px, ${n1(-up * 0.8)}px)`, offset: 0.5 }, { transform: `translate(6px, ${n1(-up)}px)`, offset: 0.82 }, T0], ms);
        [-1, 0, 1].forEach((s2, i) => { const z = 52 * g.k, x = g.cx + s2 * 42 * g.k, y = Math.max(10, g.head[1] + 12 * g.k - (s2 ? 0 : 12)); loop(real(extra(GULL, 126, spot(x, y, z, z * 0.63), [{ transform: `translate(${(s2 || 0.4) * g.w * 0.7}px, -90px)` }, { transform: 'none', offset: 0.18 }, { transform: 'translate(-6px, 4px)', offset: 0.5 }, { transform: 'none', offset: 0.84 }, { transform: `translate(${(s2 || 0.4) * g.w * 0.7}px, -90px)` }], ms)), [T0, { transform: 'scaleY(.5)' }, T0], 200 + i * 20, ms); });
        for (let i = 0; i < 14; i++) { const z = (22 + (i * 13 % 26)) * g.k, y = (0.04 + (i * 29 % 100) / 100 * 0.62) * g.h, left = i % 2; loop(real(extra(GULL, 124, spot(0, y, z, z * 0.63), [{ transform: `translateX(${left ? -z : g.w + z}px) scaleX(${left ? -1 : 1})` }, { transform: `translate(${g.w / 2}px, ${i % 3 * 24 - 24}px) scaleX(${left ? -1 : 1})`, offset: 0.5 }, { transform: `translateX(${left ? g.w + z : -z}px) scaleX(${left ? -1 : 1})` }], ms * 0.6, { delay: ms * 0.36 * (i / 14), easing: 'linear' })), [T0, { transform: 'scaleY(.45)' }, T0], 190 + i * 7, ms); }
        folk().forEach((q, i) => loop(q.el, [T0, { transform: `translateX(${(i % 2 ? 9 : -9) * g.k}px) rotate(${i % 2 ? 11 : -11}deg)` }, T0], 760, ms));
      },
      // The scratched record: the sky is the record, and everything gets caught and jumps with the needle
      disc(ms) {
        dusk('#3b3b58', '#22223a'); look('zap'); const z = Math.max(g.w, g.h) * (g.side ? 0.86 : 0.98), cy = g.side ? g.h * 0.5 : g.head[1] + g.head[2] * 0.8, jerk = (a) => [T0, { transform: `rotate(${a}deg)`, offset: 0.55 }, { transform: `rotate(${-a * 0.6}deg)`, offset: 0.7 }, T0];
        const d = extra(VINYL, 2, spot(g.cx, cy, z, z), [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none', offset: 0.14 }, { opacity: 1, transform: 'none', offset: 0.88 }, { opacity: 0, transform: 'scale(.3)' }], ms); loop(real(d), [{ transform: 'rotate(0)' }, { transform: 'rotate(150deg)', offset: 0.62 }, { transform: 'rotate(96deg)', offset: 0.76 }, { transform: 'rotate(360deg)' }], 900, ms, { composite: 'replace', easing: 'linear' });
        const a2 = 128 * g.k; extra(ARM, 125, spot(g.w - a2 * 0.46, a2 * 0.42, a2, a2 * 1.08), [{ transform: 'translate(70%, -60%) rotate(-40deg)' }, { transform: 'none', offset: 0.14 }, { transform: 'rotate(5deg)', offset: 0.3 }, { transform: 'none', offset: 0.36 }, { transform: 'rotate(6deg)', offset: 0.58 }, { transform: 'none', offset: 0.64 }, { transform: 'rotate(5deg)', offset: 0.86 }, { transform: 'translate(70%, -60%) rotate(-40deg)' }], ms).style.transformOrigin = '90% 8%';
        loop(rig, jerk(5), 450, ms); folk().forEach((q, i) => loop(q.el, jerk(i % 2 ? 24 : -24), 450, ms)); coasts.forEach((e) => loop(e, [T0, { transform: 'translateX(9px)', offset: 0.55 }, { transform: 'translateX(-5px)', offset: 0.7 }, T0], 450, ms));
        for (let i = 0; i * 450 < ms - 300; i++) later(200 + i * 450, () => { paces.length < 6 && flow.forEach((a) => { a.currentTime -= 900; }); });
      },
      // In its own good time: dusk falls, the lighthouse bends like chewing gum, and everybody drops off
      snail(ms) {
        dusk('#6d4a8a', '#3d2358'); look('shut'); pace(0.12); tint('linear-gradient(#5a2f7a, #d9705a 60%, #6a4a8f)', 0.5, ms); const { k } = g;
        A(rig, [T0, { transform: 'skewX(-13deg) scale(.92, 1.03)', offset: 0.34 }, { transform: 'skewX(11deg) scale(1.06, .9)', offset: 0.72 }, T0], ms); A(head, [T0, { transform: 'rotate(-13deg)', offset: 0.36 }, { transform: 'rotate(14deg)', offset: 0.74 }, T0], ms);
        folk().forEach((q, i) => A(q.el, q.boat ? hold('rotate(9deg)', 0.4) : hold(`rotate(${i % 2 ? 78 : -78}deg) scale(.9)`, 0.3 + (i % 4) * 0.03, 0.88), ms)); coasts.forEach((e, i) => A(e, hold(`skewX(${i ? 24 : -24}deg) scaleY(.84)`, 0.4, 0.8), ms));
        const spots = [g.lamp, ...folk().map((q) => [q.x, q.y])]; for (let i = 0; i < Math.min(18, ms / 170); i++) later(ms * 0.2 + i * 170, () => { const [x, y] = spots[i % spots.length]; bit(ZED, [x + 12 * k, y - 20 * k], [x + rnd(20, 50) * k, y - rnd(70, 120) * k], rnd(18, 32) * k, 1700, 18); });
      },
      // Too loud: the wind of its voice blows everybody to the edges
      megaphone(ms) {
        look('squint'); const [mx, my] = g.mouth, { k } = g; pace(5); A(head, hold('scale(1.26)', 0.1, 0.9), ms); loop(box, [T0, { transform: 'translate(3px, 2px)' }, { transform: 'translate(-3px, -2px)' }, T0], 110, ms);
        const blow = (el, x, y, pow = 1) => { const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy) || 1, far = 40 * k * pow, t = `translate(${n1(dx / d * far)}px, ${n1(Math.max(-6, dy / d * far * 0.35))}px) rotate(${n1((dx < 0 ? -1 : 1) * 26 * pow)}deg)`; A(el, [T0, { transform: t, offset: 0.13 }, { transform: t, offset: 0.86 }, T0], ms); loop(el, [T0, { transform: `rotate(${dx < 0 ? -6 : 6}deg)` }, T0], 150, ms); };
        folk().forEach((q) => blow(q.el, q.x, q.y, q.boat ? 0.8 : 1)); coasts.forEach((e, i) => A(e, hold(`translateX(${i ? 16 : -16}px) skewX(${i ? -26 : 26}deg)`, 0.13), ms)); blow(mic, g.mic[0], g.mic[1], 0.4); blow(air, g.air[0], g.air[1], 0.4);
        for (let i = 0; i * 210 < ms - 300; i++) later(80 + i * 210, () => { ring(mx, my, ['#ff8a5c', '#ffd23f', '#fff'][i % 3], g.w * 1.5, 620); const a = rnd(0, 6.28); bit(LEAF, [mx, my], [mx + Math.cos(a) * g.w * 0.8, my + Math.abs(Math.sin(a)) * g.h * 0.7], rnd(20, 34) * k, 700, 500); });
      },
      // The opera: curtains, a light on whoever sings, and roses
      hen(ms) {
        dusk('#3a1740', '#1f0a24'); look('shut'); const w2 = g.w * 0.24; tint('#2a0d2e', 0.6, ms); extra('', 7, `left:${n1(g.cx - g.w * 0.36)}px;top:-20px;width:${n1(g.w * 0.72)}px;height:${n1(g.foot + 40)}px;background:linear-gradient(rgba(255, 244, 190, .85), rgba(255, 244, 190, .25));clip-path:polygon(44% 0, 56% 0, 100% 100%, 0 100%)`, fade(0.85, 0.2), ms);
        [-1, 1].forEach((s2) => { const e = extra(CURTAIN, 123, `top:-10px;bottom:-10px;width:${n1(w2)}px;${s2 < 0 ? 'left:-4px' : 'right:-4px'}`, [{ transform: `translateX(${s2 * 110}%) scaleX(${-s2})` }, { transform: `scaleX(${-s2 * 1.12})`, offset: 0.14 }, { transform: `scaleX(${-s2})`, offset: 0.2 }, { transform: `scaleX(${-s2 * 1.05})`, offset: 0.6 }, { transform: `scaleX(${-s2})`, offset: 0.88 }, { transform: `translateX(${s2 * 110}%) scaleX(${-s2})` }], ms); e.style.opacity = 0.96; });
        loop(head, [T0, { transform: 'rotate(-6deg) scale(1.05)' }, { transform: 'rotate(6deg) scale(1.05)' }, T0], 1500, ms); folk().forEach((q, i) => loop(q.el, [T0, { transform: `rotate(${i % 2 ? 12 : -12}deg)` }, { transform: `rotate(${i % 2 ? -12 : 12}deg)` }, T0], 1500, ms));
        for (let i = 0; i < Math.min(12, ms / 200); i++) later(ms * 0.25 + i * 200, () => { const l2 = i % 2; bit(ROSE, [l2 ? 0 : g.w, g.h * 0.8], [g.cx + rnd(-80, 80) * g.k, g.foot - rnd(0, 60) * g.k], 32 * g.k, 1000, l2 ? 300 : -300, 150 * g.k); if (i % 2) sing(g.mouth); });
      },
    };
    const real2 = (x) => x.replace(/^<svg[^>]*>|<\/svg>$/g, '');
    // Something that crosses the place hopping
    function hopper(html, size, y, left, ms, delay, hops, high, z = 6) {
      const fr = []; for (let i = 0; i <= hops * 4; i++) { const t = i / (hops * 4), x = mix(-size, g.w + size, left ? t : 1 - t); fr.push({ transform: `translate(${n1(x - size / 2)}px, ${n1(y - size - Math.abs(Math.sin(t * hops * Math.PI)) * high)}px) scaleX(${left ? -1 : 1}) rotate(${n1(Math.cos(t * hops * Math.PI * 2) * -9)}deg)` }); }
      return extra(html, z, `left:0;top:0;width:${n1(size)}px;height:${n1(size)}px`, fr, ms, { delay, easing: 'linear' });
    }
    // The one that speaks comes forward, twice as big; the others up there grow a little
    function star(id, ms) {
      const i = at.indexOf(id); if (i < 0) return; const t = `translateY(${i === 2 ? n1(g.s * 0.62) : 0}px) scale(${i === 2 ? 1.9 : 2.05})`, e = seatEl[i];
      e.classList.add('star'); faces.push({ cancel: () => { e.classList.remove('star'); btn[id].style.transform = ''; } });
      if (calm) { btn[id].style.transform = t; return; }
      A(btn[id], [T0, { transform: `${t} scale(1.12, .9)`, offset: 0.07 }, { transform: t, offset: 0.13 }, { transform: t, offset: 0.88 }, T0], ms);
      stand.forEach((x) => { if (x !== id) A(btn[x], hold('scale(1.22)', 0.1, 0.9), ms); });
    }
    const wakeAll = () => ids.forEach((id) => window.WorldLife.wake(btn[id]));

    // ---------- It says it ----------
    async function speak(who) {
      if (live) return;
      hush(); M.hush(); wakeAll();
      const cast = stand.map((id) => [id, api.levels[id]]), x = dsp.say(voice.x, cast), { ms, one } = mouthOf(x), long = Math.max(cast.length ? 2500 : 900, ms + 350);
      const first = cast.length ? (stand.includes(who) ? who : stand[said % stand.length]) : null;
      if (first) { stand.forEach((id) => { if (id !== first) WORLD[id](long, at.indexOf(id)); }); WORLD[first](long, at.indexOf(first)); star(first, long); } else { look('joy'); A(head, [T0, { transform: 'scale(1.05, .97)' }, { transform: 'scale(.97, 1.04)' }, T0], Math.min(500, ms)); }
      stand.forEach((id) => A(real(btn[id]), one.map((v) => ({ transform: `translateY(${(-v * 12).toFixed(1)}%) scale(${(1 + v * 0.05).toFixed(3)}, ${(1 - v * 0.05).toFixed(3)})` })), ms, { easing: 'linear' }));
      loop(ball, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], 260, ms);
      said++; last = { cast: cast.map((q) => q[0]), star: first, secs: +(x.length / SR).toFixed(2), from: voice.from, key: Math.round(dsp.key(x)) };
      const me = turn, spoken = play(x); await wait(long + 60); if (me === turn && !dead && await spoken) { hush(); ready(); }
    }

    // ---------- Her voice ----------
    let rec = null, gone = false;                                  // gone: this phone has no microphone, or it may not be used
    const stopStream = (s) => s && s.getTracks().forEach((t) => t.stop());
    // What she says is seen while she says it: each wave is as wide as her voice was loud, and climbs from the microphone to the mouth
    let heights = [];
    function climb(v) {
      if (v === null) { heights = []; mouth.style.transform = ''; } else { heights.unshift(v); heights.length = Math.min(heights.length, RISE); const up = heights[RISE - 1] || 0; mouth.style.transform = `scale(${(0.72 + up * 0.4).toFixed(2)}, ${(0.4 + up * 1.2).toFixed(2)})`; }
      rise.forEach((e, i) => { const q = heights[i] || 0; e.style.opacity = q > 0.07 ? 0.95 : 0; e.style.transform = `translate(-50%, -50%) scale(${(0.18 + q * 1.05).toFixed(2)})`; });
    }
    async function listen() {
      if (rec || live) return;
      hush(); M.hush();
      const me = rec = { held: true, t0: performance.now(), chunks: [] };
      mic.classList.add('wait'); look('ear');
      try { if (!window.MediaRecorder) throw new Error('none'); me.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } }); } catch (e) { stopStream(me.stream); if (rec === me) { rec = null; mic.classList.remove('wait'); if (!dead) noMic(); } return; }
      if (dead || rec !== me) { stopStream(me.stream); return; }
      mic.classList.remove('wait');
      try { me.r = new MediaRecorder(me.stream); me.r.ondataavailable = (e) => { if (e.data && e.data.size) me.chunks.push(e.data); }; me.r.onstop = () => heard(me); me.r.start(); } catch (e) { stopStream(me.stream); rec = null; noMic(); return; }
      mic.classList.add('rec'); me.on = performance.now(); top = 0; N(880, 0, 0.09, 'sine', 0.12);
      const ac = M.audio(); let meter = null, loud = 0, most = 0.045, room = 0.02; if (ac) { try { meter = ac.createAnalyser(); meter.fftSize = 2048; ac.createMediaStreamSource(me.stream).connect(meter); } catch (e) { meter = null; } }
      const buf = new Float32Array(2048);
      // Holding it, until she lets go. With one tap, until she is quiet or taps again. Six seconds at most
      me.tick = setInterval(() => {
        if (rec !== me || document.hidden) { clearInterval(me.tick); if (rec === me) finish(); return; } const now = performance.now(); let v = 0;
        if (meter) { meter.getFloatTimeDomainData(buf); for (let i = 0; i < 2048; i++) v += buf[i] * buf[i]; v = Math.sqrt(v / 2048); }
        room = Math.min(room * 1.01, Math.max(0.0015, v)); most = Math.max(most * 0.995, v); const seen = v > Math.max(0.006, room * 1.8) ? Math.min(1, v / most) : 0; top = Math.max(top, seen);
        mic.style.setProperty('--lvl', seen.toFixed(2)); climb(seen); if (seen > 0.2) loud = now;
        if (now - me.on > 6000 || (!me.held && loud && now - loud > 1100) || (!me.held && !loud && now - me.on > 4200)) finish();
      }, 60);
    }
    function finish() { const me = rec; if (!me || !me.r || me.r.state === 'inactive') return; mic.classList.remove('rec'); mic.classList.add('wait'); try { me.r.stop(); } catch (e) { heard(me); } }
    async function heard(me) {
      clearInterval(me.tick); stopStream(me.stream); climb(null); let x = null; // the microphone goes off before anything sounds
      try { const ac = M.audio(), b = await ac.decodeAudioData(await new Blob(me.chunks, { type: me.r.mimeType }).arrayBuffer()); x = dsp.trim(dsp.from(b.getChannelData(0), b.sampleRate)).slice(0, 6 * SR); } catch (e) { x = null; }
      if (rec === me) rec = null; mic.classList.remove('rec', 'wait'); if (dead) return;
      if (!x || !x.length) { look('ear'); A(head, [T0, { transform: 'rotate(9deg)' }, { transform: 'rotate(9deg)' }, T0], 1400); api.say(T.none, head); api.after(1500, () => look('open')); return; }
      voice = { x: dsp.fade(dsp.level(x)), from: 'mic' }; speak();
    }
    function noMic() { gone = true; look('up'); api.say(T.noMic, head); api.after(M.isMuted() ? 600 : 2600, () => { if (!rec && !live) speak(); }); }
    mic.addEventListener('pointerdown', (e) => { touch(); if (live) return; if (rec) { finish(); return; } if (gone) { act(mic, [T0, { transform: 'rotate(8deg)' }, { transform: 'rotate(-8deg)' }, T0], 400); speak(); return; } try { mic.setPointerCapture(e.pointerId); } catch (err) { /* not a real pointer */ } listen(); });
    const laid = (e) => { if (e.detail.up && rec) { rec.held = false; finish(); } };   // the phone on its side: what she has said is enough
    document.addEventListener('kit-turn', laid);
    ['pointerup', 'pointercancel'].forEach((k) => mic.addEventListener(k, () => { if (!rec) return; if (rec.on && performance.now() - rec.on > 350) finish(); else rec.held = false; }));
    mic.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (e.repeat) return; if (rec) finish(); else if (gone) speak(); else { listen(); if (rec) rec.held = false; } });
    head.addEventListener('click', () => { touch(); if (live) { act(head, [T0, { transform: 'scale(1.1, .9)' }, T0], 240); return; } if (!rec) speak(); });

    // ---------- Up to the balconies and down again ----------
    const settle = (id) => { const i = at.indexOf(id); (i < 0 ? homeEl[id] : seatEl[i]).appendChild(btn[id]); };
    function travel(id, from, ms = 560) {
      const el = btn[id]; settle(id); if (calm) return Promise.resolve();
      const to = mid(el), z = el.offsetWidth || g.s, dx = from[0] - to[0], dy = from[1] - to[1], wrap = put('div', 'radio-fly', '', box); busy[id] = true;
      wrap.style.cssText = `width:${z}px;height:${z}px;left:${n1(to[0] - z / 2)}px;top:${n1(to[1] - el.offsetHeight / 2)}px`; wrap.appendChild(el); // over everything while it flies
      return new Promise((ok) => { const m = wrap.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx * 0.45}px, ${Math.min(0, dy) * 0.55 - 46 * g.k}px) rotate(${dx > 0 ? -16 : 16}deg)`, offset: 0.55 }, T0], { duration: ms, easing: 'ease-in-out' }); m.onfinish = m.oncancel = () => { busy[id] = false; if (el.parentNode === wrap) settle(id); wrap.remove(); ok(); }; });
    }
    const SEAT = [0, 1, 2];
    async function tap(id) {
      if (busy[id] || live) return;
      hush(); const next = rules.tap(stand, id), was = mid(btn[id]), up = next.includes(id), out = stand.find((x) => x !== id && !next.includes(x));
      window.WorldLife.wake(btn[id]); if (rec) finish();
      stand = next; api.set('stand', stand); air.classList.remove('ready');
      if (out) { const o1 = mid(btn[out]); at[at.indexOf(out)] = null; N(520, 0, 0.2, 'sine', 0.1, 260); travel(out, o1); }
      if (up) at[SEAT.find((i) => !at[i])] = id; else at[at.indexOf(id)] = null;
      N(up ? 320 : 640, 0, 0.28, 'triangle', 0.16, up ? 900 : 300);
      const me = turn; await travel(id, was);
      if (dead || live || rec || me !== turn) return;
      if (up) { act(real(btn[id]), [{ transform: 'scale(1.12, .84)' }, { transform: 'scale(.95, 1.07)' }, T0], 260); W.bits(btn[id], ['🎶'], 3, { up: true }); }
      ready(); if (stand.includes(id) === up) speak(up ? id : null);
    }
    function ready() { air.dataset.n = Math.round(stand.length / Math.max(1, Math.min(3, here().length)) * 3); air.classList.toggle('ready', !live && rules.ready(stand, here().length)); }
    for (const id of ids) {
      homeEl[id] = put('div', 'radio-home', '', LENS.includes(id) ? rig : homes);
      const el = btn[id] = api.prize(id);
      el.classList.add('radio-p');
      el.addEventListener('click', (e) => {
        if (!api.levels[id] || el.classList.contains('w-away')) return;
        touch(); api.used(e); e.stopPropagation();
        if (live) { act(real(el), [T0, { transform: 'translateY(-26%) rotate(12deg)' }, T0], 380, { composite: 'add' }); N(W.SCALE ? W.SCALE[ids.indexOf(id) % W.SCALE.length] : 660, 0, 0.2, 'triangle', 0.14); return; }
        tap(id);
      });
      settle(id);
    }

    // ---------- La gran emissió: they sing a tune with her voice, and everything goes with it ----------
    function jump(ms, left) { // the whale over the lighthouse
      if (calm) return; const size = 168 * g.k, x0 = left ? -size : g.w, x1 = left ? g.w : -size, y = g.sea + 20 * g.k, up = Math.max(-size * 0.1, g.head[1] - 20 * g.k), f1 = left ? -1 : 1;
      const q = (t) => ({ transform: `translate(${n1(x0 + (x1 - x0) * t)}px, ${n1(y + (up - y) * Math.sin(Math.PI * t))}px) scale(${f1}, 1) rotate(${n1((0.5 - t) * -86)}deg)`, opacity: 1 });
      whale.style.width = `${size}px`; whale.classList.add('jet'); whale.style.zIndex = 131;
      const m = whale.animate(Array.from({ length: 13 }, (_, i) => q(i / 12)), { duration: ms, easing: 'linear' }); m.onfinish = m.oncancel = () => { whale.classList.remove('jet'); }; faces.push(m);
      N(110, 0, ms / 1000 * 0.7, 'sine', 0.2, 330); N(330, ms / 1000 * 0.6, 0.6, 'sine', 0.14, 90);
      later(ms * 0.94, () => { for (let i = 0; i < 14; i++) bit(DROP, [left ? g.w - 30 : 30, y], [(left ? g.w - 30 : 30) + rnd(-150, 150) * g.k, y - rnd(20, 60)], 22 * g.k, 900, 0, 80 * g.k); });
    }
    const houses = () => coasts.flatMap((e) => [...e.querySelectorAll('.radio-house')]), hopHouse = (e, more = 1) => A(e, [T0, { transform: `translateY(${-7 * more}px) scale(1.12, 1.2)` }, T0], 420);
    const beamAs = (frames, ms, more) => { const a = act($('beam'), frames, ms, { iterations: Infinity, ...more }); if (a) faces.push(a); };
    // The show of each tune: its sky, its lights, who comes out of the sea and what the coast does. all: how long, on(beat, what)
    const SHOW = {
      // Winter: it snows, the penguins cross in a line, the light swings like a bell and the roofs are white
      bells: { sky: ['#28407a', '#9dbfe6'], go({ all, beat, n, on }) {
        const flakes = (z, m, r, ms, seed) => { const d = Array.from({ length: m }, (_, i) => { const x = (i * seed % 100) / 100 * g.w, y = (i * 37 % 100) / 100 * g.h; return dot(n1(x), n1(y), r + i % 3, '#fff', 0.95) + dot(n1(x), n1(y + g.h), r + i % 3, '#fff', 0.95); }).join(''); extra(svg(`0 0 ${g.w} ${g.h * 2}`, d), z, `left:0;width:100%;top:0;height:200%`, [{ transform: 'translateY(-50%)' }, { transform: 'none' }], ms, { iterations: Math.max(1, all / ms), easing: 'linear' }); };
        flakes(122, 26, 2.4 * g.k, 3600, 61); flakes(4, 30, 1.4 * g.k, 5600, 43); beamAs([{ transform: 'rotate(-24deg)' }, { transform: 'rotate(24deg)' }], beat * 2, { direction: 'alternate' });
        for (let b = 1; b < n - 6; b += 9) on(b, () => { for (let i = 0; i < 3; i++) hopper(PENGUIN, 50 * g.k, g.sea + (g.h - g.sea) * 0.3, b % 2, beat * 11, i * beat, 6, 40 * g.k); });
        coasts.forEach((e, i) => loop(e, [{ transform: `rotate(${i ? 3 : -3}deg)` }, { transform: `rotate(${i ? -3 : 3}deg)` }, { transform: `rotate(${i ? 3 : -3}deg)` }], beat * 2, all));
      } },
      // The hymn: the sun comes out of the lens, a choir of fishes stands in the sea and opens its mouths with the notes, and the houses grow in a wave
      joy: { sky: ['#ff9a5c', '#ffe3a0'], go({ all, beat, n, on, song }) {
        const z = Math.hypot(g.w, g.h) * 2; extra('', 2, `${spot(g.lamp[0], g.lamp[1], z, z)};background:repeating-conic-gradient(rgba(255, 236, 140, .95) 0 11deg, rgba(255, 236, 140, 0) 11deg 30deg);border-radius:50%`, [{ transform: 'rotate(0) scale(.2)' }, { transform: 'rotate(8deg)', offset: 0.05 }, { transform: 'rotate(150deg)' }], all, { easing: 'linear' }); beamAs([{ opacity: 0 }, { opacity: 0 }], 1000);
        const choir = Array.from({ length: 6 }, (_, i) => { const w2 = 44 * g.k, x = g.w * (i < 3 ? 0.07 + i * 0.13 : 0.67 + (i - 3) * 0.13), y = g.sea + (g.h - g.sea) * (0.16 + (i % 2) * 0.05) + 30 * g.k; return extra(CHOIR(['#ff8a5c', '#8fd3f4', '#ffd166'][i % 3]), 6, spot(x, y, w2, w2 * 1.2), [{ transform: 'translateY(160%)', opacity: 0 }, { transform: 'translateY(-10%)', opacity: 1, offset: 0.06 }, { transform: 'none', opacity: 1, offset: 0.94 }, { transform: 'translateY(160%)', opacity: 0 }], all, { delay: 0 }); });
        song.notes.filter((q) => !q[2]).forEach(([s], i) => later(s * 1000, () => act(real(choir[i % 3]), [T0, { transform: 'translateY(-34%) scale(1.1, 1.24)' }, T0], beat * 0.9) && act(real(choir[5 - i % 3]), [T0, { transform: 'translateY(-34%) scale(1.1, 1.24)' }, T0], beat * 0.9)));
        for (let b = 0; b < n; b++) on(b, () => { const a = houses(); a.forEach((e, i) => { if (i % 7 === b % 7) hopHouse(e, 1.6); }); });
      } },
      // Who is asleep? A dark night, a whale that snores, alarm clocks out of the sea, a light that goes on and off, and the houses wake one by one
      jacques: { sky: ['#0f1440', '#33307a'], go({ all, beat, n, on }) {
        const w2 = 150 * g.k, x = g.w * 0.8, y = g.side ? g.sea + 40 * g.k : g.sea + (g.h - g.sea) * 0.34, t = beat * n * 0.72; tint('#0b0e33', 0.45, all, 3);
        loop(real(extra(WHALE, 6, spot(x, y, w2, w2 * 0.7), [{ transform: 'translateY(90%)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.08 }, { transform: 'none', opacity: 1, offset: 0.9 }, { transform: 'translateY(90%)', opacity: 0 }], t)), [T0, { transform: 'scale(1.06, .9)' }, T0], beat * 4, t);
        for (let b = 2; b < n * 0.7; b += 2) on(b, () => bit(ZED, [x - 50 * g.k, y - 30 * g.k], [x - rnd(60, 100) * g.k, y - rnd(110, 170) * g.k], (18 + b % 5 * 5) * g.k, 1500, 20)); jumpAt(t, false);
        for (let b = 3; b < n; b += 4) on(b, () => { const x2 = rnd(0.12, 0.88) * g.w; bit(CLOCK, [x2, g.sea + 50 * g.k], [x2 + rnd(-60, 60) * g.k, g.sea + 70 * g.k], 56 * g.k, 1300, rnd(-60, 60), 130 * g.k); N(1400, 0, 0.09, 'square', 0.03); N(1400, 0.12, 0.09, 'square', 0.03); });
        beamAs([{ opacity: 1, transform: 'rotate(-16deg)' }, { opacity: 1, transform: 'rotate(-16deg)', offset: 0.24 }, { opacity: 0, transform: 'rotate(-16deg)', offset: 0.26 }, { opacity: 0, transform: 'rotate(18deg)', offset: 0.5 }, { opacity: 1, transform: 'rotate(18deg)', offset: 0.52 }, { opacity: 1, transform: 'rotate(18deg)', offset: 0.74 }, { opacity: 0, transform: 'rotate(18deg)', offset: 0.76 }, { opacity: 0, transform: 'rotate(-16deg)' }], beat * 4);
        const a = houses(); a.forEach((e, i) => on(1 + i * (n - 3) / a.length, () => loop(e, [T0, { transform: 'translateY(-7px) scale(1.1, 1.18)' }, T0], beat, all * (1 - i / a.length))));
      } },
      // The party: paper flags, crabs with maracas, lights that chase each other and the houses dancing from side to side
      cucaracha: { sky: ['#c2185b', '#ff9f43'], go({ all, beat, n, on }) {
        const m = 9, fl = g.w / m; extra(svg(`0 0 ${g.w} 60`, l(`M0 6 Q${g.w / 2} 34 ${g.w} 6`, 3) + Array.from({ length: m }, (_, i) => { const t = (i + 0.5) / m, y = 6 + 28 * 2 * t * (1 - t); return p(`M${n1(i * fl + 4)} ${n1(y)} h${n1(fl - 8)} v22 l${n1(-(fl - 8) / 4)} 7 l${n1(-(fl - 8) / 4)} -7 l${n1(-(fl - 8) / 4)} 7 l${n1(-(fl - 8) / 4)} -7 z`, HUE[i % 6], 2.4) + dot(n1(i * fl + fl / 2), n1(y + 12), 3.4, '#fff'); }).join('')), 121, `left:0;width:100%;top:-2px;height:60px`, [{ transform: 'translateY(-110%)' }, { transform: 'none', offset: 0.05 }, { transform: 'none', offset: 0.95 }, { transform: 'translateY(-110%)' }], all);
        for (let b = 1; b < n - 4; b += 5) on(b, () => { hopper(CRAB, 70 * g.k, g.sea + (g.h - g.sea) * 0.34, b % 2, beat * 13, 0, 9, 24 * g.k); if (b % 3) hopper(CRAB, 52 * g.k, g.sea + 30 * g.k, !(b % 2), beat * 13, beat * 2, 9, 18 * g.k); });
        beamAs([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], beat * 6); coasts.forEach((e, i) => loop(e, [T0, { transform: `translateX(${i ? -14 : 14}px) skewX(${i ? 9 : -9}deg)` }, T0, { transform: `translateX(${i ? 6 : -6}px) skewX(${i ? -9 : 9}deg)` }, T0], beat * 2, all));
      } },
      // The stars of the sea jump up one by one and stay in the sky
      star: { sky: ['#0b1040', '#43358a'], go({ all, beat, n, on }) {
        const spots = [[0.1, 0.09], [0.88, 0.07], [0.28, 0.04], [0.72, 0.16], [0.05, 0.26], [0.95, 0.25], [0.2, 0.2], [0.82, 0.32], [0.36, 0.14], [0.65, 0.03], [0.5, 0.44], [0.14, 0.4], [0.88, 0.42]]; beamAs([{ opacity: 0.25, transform: 'rotate(-8deg)' }, { opacity: 0.6, transform: 'rotate(8deg)' }], beat * 8, { direction: 'alternate' }); tint('#0a0c30', 0.4, all, 3);
        spots.forEach(([x, y], i) => { const b = 1 + i * (n - 6) / spots.length, left = all - b * beat, z = (34 + i % 3 * 10) * g.k, dy = g.sea + 40 * g.k - y * g.h; on(b, () => { ring(x * g.w, g.sea + 30 * g.k, '#fff', 70 * g.k, 600); loop(real(extra(SEASTAR, 7, spot(x * g.w, y * g.h + 14, z, z), [{ transform: `translateY(${n1(dy)}px) rotate(-420deg) scale(.6)`, opacity: 0 }, { transform: `translateY(${n1(dy * 0.8)}px) rotate(-380deg) scale(.8)`, opacity: 1, offset: 0.06 }, { transform: 'translateY(-18px) rotate(10deg) scale(1.3)', opacity: 1, offset: 0.22 }, { transform: 'none', opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1, offset: 0.92 }, { transform: 'scale(2)', opacity: 0 }], Math.max(1200, left))), [T0, { transform: 'scale(.76) rotate(14deg)' }, T0], beat * 2, left); }); });
        const a = houses(); for (let b = 0; b < n; b++) on(b, () => hopHouse(a[(b * 5) % a.length]));
      } },
      // The moon comes up out of the sea behind the lighthouse, the whale jumps over it, and the coast rocks like boats
      moon: { sky: ['#27357a', '#a08ad0'], go({ all, beat, n }) {
        const z = Math.min(g.w * 0.86, g.sea * 1.5), e = extra(LUNA, 3, `left:0;width:100%;top:-30px;height:${n1(g.sea + 32)}px;overflow:hidden`, [{ opacity: 1 }, { opacity: 1 }], all); real(e).style.cssText = `position:absolute;left:${n1(g.cx - z / 2)}px;top:${n1(g.sea + 30 - z * 0.96)}px;width:${n1(z)}px;height:${n1(z)}px`;
        A(real(e), [{ transform: 'translateY(100%)' }, { transform: 'none', offset: 0.2 }, { transform: 'none', offset: 0.93 }, { transform: 'translateY(100%)' }], all);
        const w2 = g.w * 0.5; loop(real(extra(svg('0 0 100 100', [6, 22, 40, 60, 82].map((y, i) => `<ellipse cx="50" cy="${y}" rx="${48 - i * 5}" ry="4" fill="#fff6d0" opacity=".8"/>`).join('')), 4, spot(g.cx, g.sea + (g.h - g.sea) * 0.22, w2, (g.h - g.sea) * 0.4), fade(1, 0.3, 0.92), all)), [T0, { transform: 'scaleX(.8)' }, T0], beat * 4, all);
        beamAs([{ opacity: 0 }, { opacity: 0 }], 1000); jumpAt(n * beat * 0.4, true); jumpAt(n * beat * 0.74, false); coasts.forEach((c2, i) => loop(c2, [{ transform: `translateY(5px) rotate(${i ? 5 : -5}deg)` }, { transform: `translateY(-7px) rotate(${i ? -4 : 4}deg)` }, { transform: `translateY(5px) rotate(${i ? 5 : -5}deg)` }], beat * 6, all));
      } },
    };
    const jumpAt = (ms, left) => later(ms, () => jump(1900, left));
    async function show() {
      if (live || rec || !stand.length) return;
      hush(); M.hush(); touch();
      const me = live = { tune: rules.tune(stand), cast: [...stand], beats: 0 }, S = SHOW[me.tune];
      air.classList.remove('ready'); box.classList.add('on'); box.dataset.tune = me.tune; delete mic.dataset.toy; wakeAll(); api.sky(...S.sky);
      // The pips of the radio while the song is made: pip, pip, piiip
      const t0 = performance.now(), pips = (async () => { for (let i = 0; i < 3; i++) { if (dead) return; N(i < 2 ? 1000 : 1500, 0, i < 2 ? 0.12 : 0.4, 'sine', 0.16); ring(g.cx, g.head[1] + 8 * g.k, '#ff5a7a', 150 * g.k, 420); act(ball, [{ transform: 'scale(1)' }, { transform: 'scale(2)' }, { transform: 'scale(1)' }], 320); look(i < 2 ? 'wide' : 'joy'); await wait(480); } })();
      await wait(60); let song; for (let making = dsp.sung(voice.x, me.cast, me.tune), t = performance.now(); !dead;) { const r = making.next(); if (r.done) { song = r.value; break; } if (performance.now() - t > 9) { await wait(4); t = performance.now(); } } await pips;
      if (dead || live !== me) return;
      me.secs = song.secs; me.ms = Math.round(performance.now() - t0);
      const beat = song.beat * 1000, n = song.beats, all = n * beat, on = (b, fn) => later(b * beat, () => { if (live === me) fn(); }), c2 = me.cast.length;
      const end = play(song.x); mouthOf(song.x); look('joy');
      const swing = (el, k, more = 1) => A(el, [{ transform: `translateY(0) rotate(${-7 * k * more}deg)` }, { transform: `translateY(${-15 * more}%) rotate(0deg)`, offset: 0.25 }, { transform: `translateY(0) rotate(${7 * k * more}deg)`, offset: 0.5 }, { transform: `translateY(${-15 * more}%) rotate(0deg)`, offset: 0.75 }, { transform: `translateY(0) rotate(${-7 * k * more}deg)` }], beat * 2, { iterations: n / 2 });
      swing(head, 1, 0.45); folk().forEach((q, i) => swing(q.el, i % 2 ? 1 : -1, q.boat ? 1.5 : 1)); stand.forEach((id, i) => swing(real(btn[id]), i % 2 ? 1 : -1, 1.4));
      S.go({ all, beat, n, on, song });
      // Each one has its turn in front, and the place goes its way for a while
      me.cast.forEach((id, i) => { const from = c2 === 1 ? n * 0.3 : (i / c2) * n * 0.92 + 1, len = c2 === 1 ? n * 0.42 : n * 0.92 / c2 - 1.5; on(from, () => { const ms = Math.min(5200, len * beat); star(id, ms); WORLD[id](ms, at.indexOf(id)); look('joy'); (me.stars = me.stars || []).push(id); }); });
      song.notes.forEach(([s, , part]) => { if (part > 1) return; const id = me.cast[c2 - 1 - part]; later(s * 1000, () => { if (live === me && !calm) sing([g.seats[at.indexOf(id)][0], g.seats[at.indexOf(id)][1] - g.s], HUE[part * 2 + (s * 7 | 0) % 2]); }); });
      for (let b = 0; b < n; b++) on(b, () => { me.beats++; $('beam').style.setProperty('--c', HUE[(b >> 1) % 6]); if (b % 4 === 0) { wakeAll(); ring(g.cx, g.head[1] + 8 * g.k, HUE[b / 4 % 6], g.w * 1.3, 1300); } });
      let done = wait(all - 60); done = done.then(() => (live === me && !dead ? ending(c2) : null));
      await end; await done; finishShow(me);
    }
    const firework = (x, y, a) => { ring(x, y, a, 150 * g.k, 800); for (let i = 0; i < 9; i++) { const t = i / 9 * 6.283; bit(`<svg viewBox="0 0 20 20">${c(10, 10, 6, a, 2.4)}</svg>`, [x, y], [x + Math.cos(t) * 88 * g.k, y + Math.sin(t) * 88 * g.k + 14], 19 * g.k, 950); } N(150, 0, 0.2, 'triangle', 0.12, 60); };
    // The ending grows with how many sing: confetti; with two, fireworks too and everybody jumps; with three the lighthouse goes up like a rocket and comes back
    function ending(m) {
      look('joy'); waves('#ffd23f', 2 + m);
      for (let i = 0; i < 10 + m * 14; i++) bit(i % 3 ? `<svg viewBox="0 0 20 20"><rect x="3" y="3" width="13" height="14" rx="3" fill="${HUE[i % 6]}" ${o(2)}/></svg>` : NOTE(HUE[i % 6]), [g.cx, g.head[1] + 30 * g.k], [rnd(0, 1) * g.w, rnd(0.2, 0.95) * g.h], rnd(14, 26) * g.k, rnd(1100, 1900), rnd(-300, 300), 60 * g.k);
      if (m > 1) { folk().forEach((q, i) => A(q.el, [T0, { transform: `translateY(${-56 * g.k}px) rotate(${i % 2 ? 180 : -180}deg)` }, { transform: `rotate(${i % 2 ? 360 : -360}deg)` }], 900, { delay: i * 40 })); for (let i = 0; i < (m > 2 ? 9 : 4); i++) later(i * 190, () => firework(rnd(0.1, 0.9) * g.w, rnd(0.06, 0.4) * g.h, HUE[i % 6])); }
      if (m < 3) return wait(calm ? 300 : 700 + m * 500);
      jumpAt(900, true); N(90, 0, 1.6, 'sawtooth', 0.09, 700); const { k } = g, up = -(g.foot + 60 * k);
      A(rig, [T0, { transform: 'scale(1.1, .86)', offset: 0.1 }, { transform: `translateY(${n1(up)}px) scale(.94, 1.08)`, offset: 0.44, easing: 'linear' }, { transform: `translateY(${n1(up)}px)`, offset: 0.58, easing: 'ease-in' }, { transform: 'none', offset: 0.84 }, { transform: 'scale(1.12, .84)', offset: 0.9 }, T0], 2900, { easing: 'ease-in' });
      const flame = extra(svg('0 0 80 130', p('M12 4 H68 Q78 60 40 126 Q2 60 12 4 Z', '#ff8a2b', 4) + p('M24 6 H56 Q62 46 40 88 Q18 46 24 6 Z', '#ffe14d', 3)), 0, spot(g.cx, g.foot + 54 * k, 92 * k, 140 * k), fade(1, 0.12, 0.8), 2300, {}, rig); loop(real(flame), [T0, { transform: 'scale(.84, 1.2)' }, T0], 120, 2300);
      for (let i = 0; i < 9; i++) later(140 + i * 60, () => bit(svg('-34 -24 68 38', puff(0, 0, 1)), [g.cx, g.foot], [g.cx + (i % 2 ? 1 : -1) * rnd(40, 150) * k, g.foot + rnd(-20, 20)], 60 * k, 1200)); later(2440, () => { N(70, 0, 0.4, 'sine', 0.3, 40); loop(box, [T0, { transform: 'translateY(6px)' }, T0], 130, 260); });
      return wait(calm ? 300 : 3000);
    }
    function finishShow(me) { if (live !== me) return; hush(); live = null; last = { tune: me.tune, cast: me.cast, secs: me.secs, beats: me.beats, made: me.ms, from: voice.from, stars: me.stars || [] }; box.classList.remove('on'); delete box.dataset.tune; mic.dataset.toy = 'hop'; $('beam').style.removeProperty('--c'); api.sky(); touched = performance.now(); act(head, [T0, { transform: 'scale(1.08, .9)' }, { transform: 'scale(.96, 1.05)' }, T0], 500); ready(); }
    air.addEventListener('click', () => {
      touch(); if (rec) return;
      if (live) { const me = live; if (me.beats > 2) finishShow(me); return; }   // the same button ends it
      if (stand.length) { show(); return; }
      act(air, [T0, { transform: 'translateX(5px)' }, { transform: 'translateX(-5px)' }, T0], 260); N(180, 0, 0.16, 'sawtooth', 0.07, 120);
      here().slice(0, 3).forEach((id, i) => act(real(btn[id]), [T0, { transform: 'translateY(-26%)' }, T0], 420, { delay: i * 120 }));
      if (!here().length) speak();
    });

    // ---------- The boats: the plays they have saved ----------
    async function line(b) {
      touch(); if (live || rec || b.busy) return; b.busy = true;
      act(b.el, [T0, { transform: 'translateY(-34%) rotate(-9deg)' }, { transform: 'translateY(6%) rotate(5deg)' }, T0], 620); N(300, 0, 0.3, 'sine', 0.12, 620);
      const list = (b.show.takes || []).filter((x) => x && x.size); let x = null;
      for (let i = 0; i < list.length && !x; i++) { const blob = list[b.next++ % list.length]; try { const q = await M.audio().decodeAudioData(await blob.arrayBuffer()), y = dsp.trim(dsp.from(q.getChannelData(0), q.sampleRate)); if (y.length) x = y.slice(0, 6 * SR); } catch (e) { /* a broken one: the next */ } }
      b.busy = false; if (dead || live || rec) return;
      if (x) { voice = { x: dsp.fade(dsp.level(x)), from: b.show.id }; for (let i = 0; i < 3; i++) api.after(i * 110, () => sing(mid(b.el))); }
      speak();
    }
    async function harbour() {
      shows = (await saved()).filter((s) => s && s.id).sort((a, b) => String(b.date || b.id).localeCompare(String(a.date || a.id))); if (dead) return;
      const sea = $('boats');
      fleet = shows.filter((s) => (s.takes || []).some((x) => x && x.size) || s.cover).slice(0, 4).map((show, i) => {
        const el = put('button', 'radio-boat', `<i>${boat(show.storyId, i)}</i>`, sea, T.boat);
        if (show.cover) { const u = URL.createObjectURL(show.cover), im = document.createElement('img'); urls.push(u); im.alt = ''; im.src = u; im.onerror = () => im.remove(); el.firstElementChild.appendChild(im); }
        const b = { el, show, next: 0, busy: false }; el.addEventListener('click', () => line(b)); return b;
      });
      layout();
    }
    const known = () => { const n = api.get('plays', {}) || {}; return own.PLAYS.filter((id) => n[id] || shows.some((s) => s.storyId === id)); };
    coasts.forEach((e) => e.addEventListener('click', () => { touch(); const n = known().length; for (let i = 0; i < Math.max(1, n); i++) N([523, 587, 659, 784, 880][i % 5] * (i > 4 ? 2 : 1), i * 0.07, 0.16, 'triangle', 0.1); [...e.querySelectorAll('.radio-house')].forEach((x, i) => act(x, [T0, { transform: 'translateY(-9px) scale(1.1, 1.2)' }, T0], 380, { delay: i * 60 })); }));
    // The sea answers too
    box.addEventListener('pointerdown', (e) => { touch(); if (e.target.closest('button') || !g) return; const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y < g.sea || y > g.h) { ring(x, y, '#fff', 70 * g.k, 500); N(rnd(700, 1100), 0, 0.1, 'sine', 0.06); return; } bit(FISH, [x, y + 14], [x + rnd(-1, 1) * 60 * g.k, y + 26], 40 * g.k, 760, rnd(-1, 1) > 0 ? 160 : -160, 66 * g.k); N(500, 0, 0.12, 'sine', 0.14, 1100); ring(x, y, '#fff', 60 * g.k, 600); }, true);
    box.addEventListener('pointermove', (e) => { if (!g) return; const r = box.getBoundingClientRect(), x = e.clientX - r.left - g.cx, y = e.clientY - r.top - g.lamp[1], d = Math.hypot(x, y) || 1, k = Math.min(5, d / 16); eyes.style.setProperty('--px', `${n1(x / d * k)}px`); eyes.style.setProperty('--py', `${n1(y / d * k)}px`); });

    // ---------- Everything in its place ----------
    function layout() {
      const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
      if (!live) hush();                                              // nothing half way when the phone turns
      g = plan(w, h); g.feet = W.def('radio').spots[g.side ? 'side' : 'up'].slice(0, api.guests.length).map(([x, y]) => [x / 100 * w, y / 100 * h]);
      g.rafts = g.feet.filter((q) => q[1] > g.sea + 20);
      const at2 = (e, x, y, w2) => { e.style.left = `${n1(x)}px`; e.style.width = `${n1(w2)}px`; e.style.bottom = `${n1(h - y)}px`; }, { k } = g;
      box.style.setProperty('--s', `${n1(g.s)}px`); box.style.setProperty('--b', `${n1(g.b)}px`); rig.style.transformOrigin = `${n1(g.cx)}px ${n1(g.foot)}px`;
      $('back').innerHTML = back(g, api.light.season); $('tower').innerHTML = tower(g); $('rock').innerHTML = rocks(g); $('pier').innerHTML = pier(g);
      const a = $('sea.a'), b = $('sea.b'), low = g.boats[0][1], at3 = [low + (g.side ? 6 : 4) * k, low + (g.side ? 50 : 66) * k]; a.innerHTML = crest(10, '#4fb0e4', 0.9); b.innerHTML = crest(8, '#3f9fd8', 0.92);
      a.style.top = `${n1(at3[0] - 14)}px`; a.style.height = `${n1(at3[1] - at3[0] + 30 * k)}px`; b.style.top = `${n1(at3[1] - 12)}px`; b.style.height = `${n1(h - at3[1] + 12)}px`;
      head.style.left = `${n1(g.head[0])}px`; head.style.top = `${n1(g.head[1])}px`; head.style.width = `${n1(g.head[2])}px`; head.style.height = `${n1(g.head[2] * 1.1875)}px`;
      const beam = $('beam'); beam.style.left = `${n1(g.lamp[0])}px`; beam.style.top = `${n1(g.lamp[1])}px`; beam.style.setProperty('--r', `${n1(Math.hypot(w, h) * 0.8)}px`);
      seatEl.forEach((e, i) => { e.style.left = `${n1(g.seats[i][0] - g.b / 2)}px`; e.style.top = `${n1(g.seats[i][1] - g.b)}px`; });
      ids.forEach((id) => { homeEl[id].style.left = `${n1(g.homes[id][0])}px`; homeEl[id].style.top = `${n1(g.homes[id][1])}px`; homeEl[id].style.zIndex = g.on[id] === 'crate' ? 13 : ''; });
      at2(mic, g.mic[0] - g.mic[2] / 2, g.mic[1], g.mic[2]); at2(air, g.air[0] - g.air[2] / 2, g.air[1], g.air[2]);
      const y0 = g.mic[1] - g.mic[2] * 1.16, y1 = g.mouth[1] + 16 * k; rise.forEach((e, i) => { const t = i / (RISE - 1); e.style.left = `${n1(mix(g.mic[0], g.cx, Math.min(1, t * 2)))}px`; e.style.top = `${n1(mix(y0, y1, t))}px`; e.style.width = `${n1(118 * k)}px`; });
      fleet.forEach((b2, i) => { const [x, y, z] = g.boats[i]; at2(b2.el, x - z / 2, y, z); b2.el.style.zIndex = g.side && i > 1 ? 7 : 5; });
      const cw = Math.min(w * 0.355, 176 * k), ch = cw * 62 / 132, have = known(); coasts.forEach((e, i) => { e.innerHTML = coast(g, have, i); e.style.width = `${n1(cw)}px`; e.style.height = `${n1(ch)}px`; e.style.top = `${n1(g.sea - ch + 3)}px`; e.style.left = i ? '' : '2px'; e.style.right = i ? '2px' : ''; });
      flow.forEach((q) => q.cancel()); flow = [];
      clouds.forEach((e, i) => { const z = [64, 46, 82][i] * k; e.style.width = `${n1(z)}px`; e.style.top = `${n1(g.sea * [0.04, 0.3, 0.5][i])}px`; if (calm) e.style.left = `${[8, 60, 78][i]}%`; always(e, [{ transform: `translateX(${n1(-z)}px)` }, { transform: `translateX(${n1(w + 10)}px)` }], [46000, 61000, 38000][i]); });
      birds.forEach((e, i) => { const z = [30, 22][i] * k; e.style.width = `${n1(z)}px`; e.style.top = `${n1(g.sea * [0.2, 0.42][i])}px`; if (calm) e.style.left = `${[30, 70][i]}%`; always(e, [{ transform: `translate(${n1(w + z)}px, 0)` }, { transform: `translate(${n1(w * 0.5)}px, -22px)` }, { transform: `translate(${n1(-z)}px, 0)` }], [17000, 23000][i]); });
      always(a, [{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], 26000); always(b, [{ transform: 'translateX(-50%)' }, { transform: 'translateX(0)' }], 21000);
      fleet.forEach((b2, i) => always(b2.el.firstElementChild, [{ transform: 'rotate(-3deg)' }, { transform: 'translateY(4%) rotate(3deg)' }, { transform: 'rotate(-3deg)' }], 6200 + i * 500));
      setPace();
    }

    // ---------- The first time: a finger shows the microphone, then a prize ----------
    let finger = null;
    function point() {
      if (dead || calm || finger || live || rec || performance.now() - touched < 5000) return;
      const some = here().filter((id) => !stand.includes(id)), el = air.classList.contains('ready') ? air : !said || !some.length ? mic : btn[some[said % some.length]], q = mid(el);
      if (!here().length && W.joined().length && !said && !api.get('spoke', 0) && gone) return;
      finger = put('i', 'radio-hand', '👆', box); const at0 = `translate(${q[0] - 10}px, ${q[1]}px)`; finger.style.transform = at0;
      const mine = finger; finger.animate([{ transform: `${at0} scale(1.2)`, opacity: 1 }, { transform: `${at0} scale(.86)`, opacity: 1 }, { transform: `${at0} scale(1.2)`, opacity: 1 }], { duration: 800, iterations: 4 }).onfinish = () => { mine.remove(); if (finger === mine) finger = null; touched = performance.now() + 9000; };
    }
    layout(); ready(); harbour();
    const watch = new ResizeObserver(() => { if (g && (g.w !== stage.clientWidth || g.h !== stage.clientHeight)) layout(); });
    watch.observe(stage);
    api.every(1200, point); api.after(1600, () => { if (performance.now() - touched > 1400) { touched = -1e5; point(); } });
    own.look = () => ({ stand: [...stand], at: [...at], on: !!live, rec: !!rec, last, said, voice: voice.from, secs: +(voice.x.length / SR).toFixed(2), boats: fleet.length, houses: known().length, eyes: eyes.dataset.k || 'open', busy: ids.filter((id) => busy[id]), gone, seen: +top.toFixed(2), going: faces.length, things: box.querySelectorAll('.radio-x').length, pace: flow.length ? flow[0].playbackRate : 1 });

    return {
      // The newcomer lands at home, then goes up to a balcony and the lighthouse speaks its way, so she hears at once what it does
      arrive(id) { const el = api.paint(btn[id]); api.after(2700, () => { if (!stand.includes(id) && !live && !rec) tap(id); else if (!live && !rec) speak(id); }); return el; },
      destroy() { dead = true; hush(); document.removeEventListener('kit-turn', laid); if (rec) { clearInterval(rec.tick); stopStream(rec.stream); rec = null; } watch.disconnect(); flow.forEach((a) => a.cancel()); urls.forEach((u) => URL.revokeObjectURL(u)); own.look = null; },
    };
  }
  W.mount('radio', mount);
})();

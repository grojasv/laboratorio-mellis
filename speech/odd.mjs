// Which clips stand out from the rest, so that they never sound like another person: how high the voice is, how loud and how quick,
// each against the clips of a similar length. Pure, on 16 kHz mono samples (-1 to 1): record.mjs --odd uses it, scripts/test-speech.mjs tests it.
const RATE = 16000, median = (a) => { const s = [...a].sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const letters = (say) => (say.match(/\p{L}/gu) || []).length;
// How long the Catalan voice usually takes to say a text, in seconds.
export const usual = (say) => 0.35 + 0.062 * letters(say) + 0.18 * (say.match(/[,…](?=\s)/g) || []).length;

// The voice's pitch in Hz (the median of its voiced moments, by autocorrelation), or 0 when there are too few to tell.
export function pitch(x) {
  const N = 640, LO = 32, HI = 180, found = []; // 40 ms at a time; 89 to 500 Hz
  for (let at = 0; at + N + HI < x.length; at += 320) {
    let e = 0;
    for (let i = 0; i < N; i++) e += x[at + i] ** 2;
    if (e / N < 0.03 ** 2) continue;
    const r = new Float64Array(HI + 1);
    let top = LO;
    for (let k = LO; k <= HI; k++) {
      let s = 0, e2 = 0;
      for (let i = 0; i < N; i++) { s += x[at + i] * x[at + i + k]; e2 += x[at + i + k] ** 2; }
      r[k] = s / Math.sqrt(e * e2 || 1);
      if (r[k] > r[top] + 0.02) top = k; // the shortest period that explains it: not an octave down
    }
    if (r[top] > 0.6 && top > LO && top < HI) found.push(RATE / top);
  }
  return found.length < 8 ? 0 : median(found);
}
export function measure(say, x, howLong = usual) {
  let sum = 0, n = 0;
  for (const v of x) if (Math.abs(v) > 0.005) { sum += v * v; n++; }
  const hz = pitch(x);
  return { long: letters(say) >= 14, pitch: hz ? 12 * Math.log2(hz / 200) : null, loud: 10 * Math.log10(sum / Math.max(n, 1)), pace: Math.log2(x.length / RATE / howLong(say)) };
}
// The middle of the set and how far from it is far: four times the usual distance, never less than an ear would notice, and for the
// pitch never more than half an octave (short exclamations go up and down so much that four times would let anything pass).
const LEAST = { pitch: 2.5, loud: 2.5, pace: 0.4 }; // semitones, decibels, octaves of speed (0.4 is a third quicker or slower)
const MOST = { pitch: 6.5 };
export function norms(list) {
  const of = (group) => Object.fromEntries(Object.keys(LEAST).map((k) => {
    const v = group.map((m) => m[k]).filter((n) => n != null), mid = v.length ? median(v) : 0;
    return [k, { mid, far: Math.min(MOST[k] ?? Infinity, Math.max(LEAST[k], 4 * 1.4826 * (v.length ? median(v.map((n) => Math.abs(n - mid))) : 0))) }];
  }));
  return { long: of(list.filter((m) => m.long)), short: of(list.filter((m) => !m.long)) };
}
const WORDS = { pitch: ['low', 'high'], loud: ['quiet', 'loud'], pace: ['fast', 'slow'] };
// { why: ['high'], far }: far adds up how near it is to each limit, to choose between takes
export function odd(m, n) {
  const why = [];
  let far = 0;
  for (const [k, { mid, far: limit }] of Object.entries(m.long ? n.long : n.short)) {
    if (m[k] == null) continue;
    const d = (m[k] - mid) / limit;
    far += Math.abs(d);
    if (Math.abs(d) > 1) why.push(WORDS[k][d > 0 ? 1 : 0]);
  }
  return { why, far };
}

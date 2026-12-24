// L'ametler dels amics: the corner of Bons amics on the island (docs/WORLD.md). Every friend she helps comes to live in the almond tree of
// the school yard. Here, what the land and the lessons show too: how the people are drawn (learn/friends/people.js takes them from here
// and moves them), what each one brought from their story, how they move, and the tree on the land. The ribbons are in friends-scene.js.
(function () {
  'use strict';
  const W = window.Mellis.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const INK = '#3a3a5c';
  const P = (d, fill = 'none', w = 3.4, ink = INK) => `<path d="${d}" fill="${fill}"${w ? ` stroke="${ink}" stroke-width="${w}"` : ''}/>`;
  const line = (d, w = 3.4, ink = INK) => P(d, 'none', w, ink);
  const O = (x, y, rx, ry = rx, fill = 'none', w = 0, ink = INK) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${w ? ` stroke="${ink}" stroke-width="${w}"` : ''}/>`;
  const G = (cls, body, at) => `<g class="${cls}"${at ? ` transform="translate(${at})"` : ''}>${body}</g>`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const both = (f) => f('l', 1) + f('r', -1);
  const svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

  // ---------- hair: [behind the head, over the forehead], around a head of radius 36 at (60, 50) ----------
  const bow = (x, y, c) => P(`M${x} ${y}l-11-8v16zM${x} ${y}l11-8v16z`, c, 2.6) + O(x, y, 4, 4, c, 2.6);
  const HAIR = {
    pigtails: (c, o) => [
      both((s, k) => `<g transform="translate(60 0) scale(${k} 1)">${P('M-32 40C-58 44-60 74-50 92C-44 94-38 90-36 84C-42 70-40 58-26 52Z', c)}</g>`),
      P('M23 54C16 18 40 9 60 10C82 9 104 20 97 54C92 42 86 35 78 31C64 38 40 38 32 35C28 40 25 46 23 54Z', c) + line('M60 11Q58 20 60 30', 2.4) + bow(21, 47, o.bow) + bow(99, 47, o.bow)],
    long: (c) => [P('M22 50C10 14 40 8 60 8C80 8 110 14 98 50C104 74 104 88 96 100C88 104 82 98 80 92L40 92C38 98 32 104 24 100C16 88 16 74 22 50Z', c),
      P('M23 56C18 18 44 9 60 10C76 9 102 18 97 56C94 40 84 32 72 30C62 42 36 42 30 38C26 44 24 50 23 56Z', c)],
    curls: (c) => [[[26, 34, 15], [22, 54, 14], [26, 74, 13], [94, 34, 15], [98, 54, 14], [94, 74, 13], [44, 18, 15], [62, 13, 15], [79, 20, 15]].map(([x, y, r]) => O(x, y, r, r, c, 3.4)).join('') + O(60, 46, 38, 36, c),
      P('M26 46C24 26 40 14 60 15C82 14 96 26 94 46C88 36 80 38 76 30C70 40 60 38 54 30C48 40 38 38 34 34C30 36 28 40 26 46Z', c)],
    puffs: (c) => [O(27, 18, 17, 17, c, 3.4) + O(93, 18, 17, 17, c, 3.4), P('M24 50C20 24 40 12 60 13C80 12 100 24 96 50C92 36 82 27 60 27C38 27 28 36 24 50Z', c) + line('M60 14V27', 2.2, '#ffffff55')],
    tail: (c, o) => [P('M84 16C104 4 120 22 112 48C110 62 102 70 96 66C102 50 98 34 80 28Z', c), P('M23 54C18 18 42 9 60 10C82 9 102 20 97 54C94 38 84 28 74 27C58 40 40 38 30 40C26 44 24 48 23 54Z', c) + O(86, 20, 6, 6, o.bow, 2.6)],
    bob: (c) => [P('M22 46C14 14 42 8 60 8C78 8 106 14 98 46C104 62 104 74 98 84C88 88 82 82 80 76H40C38 82 32 88 22 84C16 74 16 62 22 46Z', c),
      P('M24 52C20 18 42 10 60 11C78 10 100 18 96 52C95 40 92 36 90 34H30C28 36 25 40 24 52Z', c)],
    short: (c) => ['', P('M22 50C14 20 38 6 60 8C84 5 106 20 98 50C96 42 94 38 90 34C82 38 78 30 70 28C60 36 42 36 34 32C28 38 24 42 22 50Z', c)],
    spiky: (c) => ['', P('M22 50C18 40 16 30 22 24L24 12L36 14L44 3L56 9L68 1L76 11L90 8L92 20C102 28 102 40 98 50C95 40 90 35 86 33L78 38L70 29L60 37L50 29L42 38L34 32C28 36 24 42 22 50Z', c)],
    messy: (c) => ['', P('M21 54C14 34 20 14 40 11C46 2 62 4 66 8C84 2 104 18 100 36C102 44 100 50 98 54C96 46 92 40 86 38C80 42 72 38 70 34C62 42 52 40 48 34C42 42 32 42 30 40C26 44 24 48 21 54Z', c)],
    bun: (c) => [O(60, 6, 14, 13, c, 3.4), P('M23 52C18 20 42 11 60 12C78 11 102 20 97 52C94 38 82 26 60 26C38 26 26 38 23 52Z', c)],
    crew: (c) => ['', P('M23 46C20 22 38 11 60 11C82 11 100 22 97 46C93 36 88 31 84 29Q60 24 36 29C31 32 27 36 23 46Z', c)],
    braids: (c, o) => [both((s, k) => `<g transform="translate(60 0) scale(${k} 1)">${[[-37, 66, 10], [-40, 81, 9], [-42, 94, 8]].map(([x, y, q]) => O(x, y, q, q - .6, c, 3.2)).join('')}${P('M-46 104L-36 104L-34 115H-49Z', c, 3)}${O(-42, 103, 6, 3.6, o.bow, 2.6)}</g>`),
      P('M23 54C17 18 40 9 60 10C80 9 103 18 97 54C93 40 80 32 60 26C40 32 27 40 23 54Z', c) + line('M60 11V26', 2.4)],
    afro: (c, o) => [[[60, 12, 21], [30, 22, 19], [90, 22, 19], [14, 46, 17], [106, 46, 17], [20, 70, 13], [100, 70, 13]].map(([x, y, q]) => O(x, y, q, q, c, 3.4)).join('') + O(60, 42, 43, 37, c), P('M25 46C26 28 42 20 60 20C78 20 94 28 95 46C88 34 76 30 60 30C44 30 32 34 25 46Z', c, 0) + P('M22 36Q60 6 98 36L96 43Q60 15 24 43Z', o.bow, 3)],
    topknot: (c, o) => [O(60, -2, 13, 12, c, 3.4) + P('M50-12L42-22M60-14V-26M70-12L78-22', 'none', 4, c), P('M23 52C18 20 42 10 60 11C78 10 102 20 97 52C95 42 92 38 88 35L76 28L66 34L52 27L42 35L33 33C28 38 25 44 23 52Z', c) + O(60, 10, 11, 4.6, o.bow, 2.8)],
    capback: (c, o) => [P('M24 54C20 64 24 72 30 74L90 74C96 72 100 64 96 54Z', c), P('M22 42C22 13 42 5 60 5C78 5 98 13 98 42Q60 26 22 42Z', o.bow) + P('M38 34Q60 24 82 34Q78 41 72 38Q60 33 48 38Q42 41 38 34Z', c, 3) + line('M60 5V26', 2.2, '#ffffff66') + O(60, 5, 3.6, 3, o.bow, 2.6) + P('M98 40Q112 40 116 50Q106 54 96 48Z', o.bow)],
    beanie: (c, o) => [P('M22 50C18 62 22 74 30 78L38 70V50ZM98 50C102 62 98 74 90 78L82 70V50Z', c), P('M24 46C22 20 36 0 60-2C84 0 98 20 96 46Z', o.bow) + range(5).map((i) => line(`M${36 + i * 12} ${i === 2 ? 0 : i % 4 ? 4 : 14}V32`, 2, '#ffffff55')).join('') + P('M20 44Q18 32 24 31Q60 22 96 31Q102 32 100 44Q60 33 20 44Z', '#fff4d8') + O(60, -6, 9, 9, '#fff4d8', 3.2)],
    bowl: (c) => ['', P('M22 56C14 18 40 8 60 8C80 8 106 18 98 56Q96 44 92 39Q60 48 28 39Q24 44 22 56Z', c) + line('M42 14Q50 10 60 11', 2.6, '#ffffff70')],
    quiff: (c) => ['', P('M23 50C16 34 24 24 34 20C30 4 58-6 78 0C74 4 84 4 90 12C104 22 102 40 97 50C95 42 92 38 87 35C70 38 52 34 46 26C42 34 34 36 32 36C28 39 25 44 23 50Z', c) + line('M46 14Q58 4 72 6', 2.6, '#ffffff60')],
    cap: (c, o) => [P('M24 56C20 66 24 74 30 76L90 76C96 74 100 66 96 56Z', c), P('M23 40C22 14 44 8 60 8C78 8 98 14 97 40Z', o.bow) + P('M20 40C40 32 80 32 112 44C112 50 104 52 96 48C76 42 44 42 24 47C18 47 17 43 20 40Z', o.bow)],
  };

  // ---------- who is who ----------
  const KIDS = {
    // the player: one of the twins, whichever she wants to be today
    rosa: { hair: 'pigtails', c: '#6b3f2a', skin: '#ffd9b8', bow: '#ff6fb5', top: '#ff8fc4', low: '#4a62b8', kind: 'dress', goggles: '#ffb3d9' },
    lila: { hair: 'pigtails', c: '#6b3f2a', skin: '#ffd9b8', bow: '#9b5de5', top: '#b18cf0', low: '#33a38f', kind: 'dress', goggles: '#d4b8ff' },
    nur: { hair: 'long', c: '#33262e', skin: '#d79a6b', top: '#ffb52e', low: '#7a55c0', kind: 'skirt' },
    jan: { hair: 'short', c: '#e9b44a', brow: '#a8741c', skin: '#ffe0c4', top: '#4aa8e8', low: '#3d5a80', kind: 'shorts' },
    laia: { hair: 'tail', c: '#8a4f2c', skin: '#f6c9a0', bow: '#2ec4b6', top: '#33bfae', low: '#f27d52', kind: 'skirt' },
    biel: { hair: 'spiky', c: '#2f2a35', skin: '#eab98c', top: '#ff6b5e', low: '#4c5270', kind: 'long' },
    aina: { hair: 'bob', c: '#f0c869', brow: '#a8741c', skin: '#ffe3cd', top: '#8fce5a', low: '#2f7fb5', kind: 'dungarees' },
    pol: { hair: 'messy', c: '#d1602f', brow: '#8f3a17', skin: '#ffe2cc', top: '#ffd23f', low: '#3e8a66', kind: 'shorts', glasses: '#2f6fd0', freckles: true },
    martina: { hair: 'puffs', c: '#3a2a26', skin: '#a86c45', top: '#ff7aa8', low: '#5b61c9', kind: 'long', chair: true },
    luka: { hair: 'messy', c: '#a9845c', brow: '#6e5132', skin: '#ffe6d6', top: '#e8505b', low: '#3f6d9e', kind: 'long', stripes: '#fff' },
    marc: { hair: 'crew', c: '#241d22', skin: '#8a5638', top: '#5fc46a', low: '#e08a4f', kind: 'shorts', number: '7' },
    bel: { hair: 'braids', c: '#c05a2c', brow: '#8f3a17', skin: '#ffe0cc', bow: '#4aa8e8', top: '#ffffff', low: '#e5484d', kind: 'skirt', stripes: '#4aa8e8', freckles: true },
    samir: { hair: 'curls', c: '#2c2230', skin: '#c98d5e', top: '#ff9f1c', low: '#2f9fb8', kind: 'shorts' },
    tomeu: { hair: 'capback', c: '#7a4a2c', skin: '#f2c39a', bow: '#e5484d', top: '#4c5bd0', low: '#59627f', kind: 'long', patch: '#ffd23f' },
    lin: { hair: 'bob', c: '#241f2e', skin: '#fbe0bd', top: '#ff7a6b', low: '#ff7a6b', kind: 'dress', clip: '#ffd23f' },
    nil: { hair: 'bowl', c: '#b07a45', brow: '#7d5128', skin: '#ffe4d0', top: '#9b8af0', low: '#3d5a80', kind: 'shorts', glasses: '#e5484d', small: .93 },
    toni: { hair: 'quiff', c: '#5a3620', skin: '#f0bd92', top: '#ffd9a0', low: '#c25b3a', kind: 'dungarees' },
    neus: { hair: 'topknot', c: '#f4dc9a', brow: '#b88f3a', skin: '#ffe8da', bow: '#ff6fb5', top: '#2ec4b6', low: '#8a5cd6', kind: 'skirt' },
    sira: { hair: 'afro', c: '#2a1c1a', skin: '#6f4229', bow: '#ffd23f', top: '#ffd23f', low: '#e8559a', kind: 'skirt' },
    guiem: { hair: 'beanie', c: '#8a5a34', skin: '#ffdcbc', bow: '#3f9f7a', top: '#e87a3f', low: '#4c5270', kind: 'long', scarf: '#ffd23f' },
    gran: { hair: 'cap', c: '#59402f', skin: '#f3c79f', bow: '#5a6b8c', top: '#7d8fb3', low: '#3a4260', kind: 'long' },
    mestra: { hair: 'bun', c: '#7a3b2e', skin: '#f2c6a2', top: '#5cb8a7', low: '#e08a4f', kind: 'gown', glasses: '#8a4b2a', adult: true },
  };

  const NAMES = {
    nur: L('Na Nur', 'Nur', 'Nur'), jan: L('En Jan', 'Jan', 'Jan'), laia: L('Na Laia', 'Laia', 'Laia'), biel: L('En Biel', 'Biel', 'Biel'), aina: L("N'Aina", 'Aina', 'Aina'), pol: L('En Pol', 'Pol', 'Pol'),
    marc: L('En Marc', 'Marc', 'Marc'), bel: L('Na Bel', 'Bel', 'Bel'), samir: L('En Samir', 'Samir', 'Samir'), tomeu: L('En Tomeu', 'Tomeu', 'Tomeu'), lin: L('Na Lin', 'Lin', 'Lin'), nil: L('En Nil', 'Nil', 'Nil'),
    luka: L('En Luka', 'Luka', 'Luka'), martina: L('Na Martina', 'Martina', 'Martina'), toni: L('En Toni', 'Toni', 'Toni'), neus: L('Na Neus', 'Neus', 'Neus'), sira: L('Na Sira', 'Sira', 'Sira'), guiem: L('En Guiem', 'Guiem', 'Guiem'),
  };

  // ---------- what a feeling looks like ----------
  // brow [lean, height]: a lean over 0 lifts the inner ends (worry), under 0 knits them. head [tilt, down]. arms: [shoulder, elbow] of the
  // left and the right one, in degrees away from the body. look: where the eyes and the face point. body: how tall she stands.
  const HANG = [12, -6], HIP = [62, -118], CROSS = [26, -112], CHIN = [58, -186], JOIN = [16, -66];
  const MOODS = {
    happy: { eyes: 'open', brow: [0, 0], mouth: 'smile', arms: [HANG, HANG] },
    joy: { eyes: 'arc', brow: [4, -4], mouth: 'grin', blush: .7, body: 1.03, arms: [[118, 34], [118, 34]] },
    calm: { eyes: 'shut', brow: [2, -1], mouth: 'smile', arms: [HANG, HANG] },
    sad: { eyes: 'low', brow: [24, -1], mouth: 'sad', head: [7, 6], body: .94, arms: [[3, -4], [3, -4]], extra: 'tear' },
    angry: { eyes: 'open', brow: [-26, 6], mouth: 'grit', blush: 1, head: [0, 2], body: 1.03, arms: [HIP, HIP], extra: 'steam' },
    scared: { eyes: 'wide', brow: [20, -7], mouth: 'wavy', head: [0, 5], body: .93, arms: [CHIN, CHIN], blush: 0, extra: 'shiver' },
    proud: { eyes: 'arc', brow: [0, -5], mouth: 'smile', head: [0, -4], body: 1.07, arms: [HIP, HIP], extra: 'shine' },
    shy: { eyes: 'low', brow: [18, -2], mouth: 'tiny', blush: 1.6, head: [-9, 5], body: .94, look: [-3, 2], arms: [JOIN, JOIN] },
    jealous: { eyes: 'side', brow: [-17, 3], mouth: 'pout', head: [-4, 2], look: [3, 0], arms: [CROSS, CROSS] },
    nervous: { eyes: 'wide', brow: [17, -3], mouth: 'grit', head: [3, 3], body: .97, arms: [JOIN, CHIN], extra: 'sweat' },
    relieved: { eyes: 'shut', brow: [12, -4], mouth: 'o', head: [5, 1], arms: [HANG, [30, -128]], extra: 'phew' },
    // only for acting: never asked
    surprised: { eyes: 'wide', brow: [4, -9], mouth: 'o', body: 1.03, arms: [[48, 14], [48, 14]] },
    hurt: { eyes: 'squeeze', brow: [14, 3], mouth: 'sad', head: [8, 3], arms: [HANG, HANG], extra: 'tear' },
    sorry: { eyes: 'up', brow: [22, -3], mouth: 'tiny', head: [6, 3], blush: 1, arms: [JOIN, JOIN] },
    firm: { eyes: 'open', brow: [-7, 1], mouth: 'flat', body: 1.04, arms: [HANG, HANG] },
    laugh: { eyes: 'squeeze', brow: [2, -4], mouth: 'grin', head: [-5, -2], blush: .8, arms: [JOIN, JOIN] },
    sulk: { eyes: 'side', brow: [-12, 2], mouth: 'pout', head: [-6, 3], look: [4, 0], arms: [CROSS, CROSS] },
  };

  // ---------- the drawing ----------
  const EYES = {
    open: (k) => O(0, 0, 5, 6.6, INK) + O(1.8, -2.4, 1.9, 2.1, '#fff'),
    low: (k) => O(0, 2, 5, 5.6, INK) + O(1.4, .4, 1.6, 1.6, '#fff') + line('M-7-3Q0-6 7-2', 2.8),
    up: (k) => O(0, -1.4, 5.4, 7, INK) + O(1.8, -4.4, 2.2, 2.4, '#fff') + O(-1.6, 1.6, 1.2, 1.2, '#fff'),
    side: (k) => O(0, 1, 7.4, 6, '#fff', 2.4) + O(3.4, 1.4, 3.4, 4, INK) + P('M-9-1Q0-9 9-1Z', 'var(--skin)', 0) + line('M-8.4-1.4H8.4', 2.8),
    wide: (k) => O(0, 0, 8, 9, '#fff', 2.6) + O(0, .6, 3.4, 4, INK),
    arc: () => line('M-6.4 2.4Q0-7 6.4 2.4', 3.4), shut: () => line('M-6.4-1Q0 6 6.4-1', 3.2),
    squeeze: (k) => line(k > 0 ? 'M-5-5L5 0L-5 5' : 'M5-5L-5 0L5 5', 3.2),
  };
  const MOUTHS = {
    smile: line('M-9-2Q0 8 9-2'), grin: P('M-12-4Q0-1 12-4Q10 11 0 11Q-10 11-12-4Z', '#b3304f', 3) + P('M-6 7Q0 3 6 7Q4 11 0 11Q-4 11-6 7Z', '#ff8fa8', 0),
    sad: line('M-8 4Q0-6 8 4'), flat: line('M-7 1H7'), tiny: line('M-5 2Q-2-2 0 1Q2 4 5 0', 3), pout: line('M-7 3Q-1-4 6 1', 3.4), o: O(0, 2, 4.4, 5, '#7d2340', 2.8),
    wavy: line('M-9 1Q-6-4-3 1T3 1T9 1', 3), grit: P('M-9-3H9Q11 1 9 5H-9Q-11 1-9-3Z', '#fff', 2.8) + line('M-4-3V5M1-3V5M6-3V5', 1.8), talk: O(0, 1.6, 7, 5.6, '#b3304f', 3),
  };
  const TEAR = 'M0-7C4-1 5 2 5 4A5 5 0 0 1-5 4C-5 2-4-1 0-7Z';
  const EXTRAS = {
    tear: P(TEAR, '#7fd3ff', 2, '#2f86c4'), sweat: P(TEAR, '#a5e2ff', 2, '#2f86c4'),
    steam: both((s, k) => `<g transform="translate(${k * -41} -34)">${line(`M0 6q${k * -8}-6 ${k * -2}-12t${k * -4}-10`, 4, '#e5484d')}</g>`),
    shine: [[-44, -26, 1], [46, -30, 1.2], [38, -48, .8]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-9Q1-1 8 0Q1 1 0 9Q-1 1-8 0Q-1-1 0-9" fill="#ffc72e" stroke="#c98500" stroke-width="1.4"/>`).join(''),
    shiver: line('M-46-14q-5 5 0 10t0 10M46-14q5 5 0 10t0 10', 3, '#5b8fd0'),
    phew: line('M24 24q8-3 12 2M26 31q10-1 15 6', 3, '#7ea6c9'),
  };

  function clothes(k) {
    const legs = { shorts: 'M40 116H80L83 137Q72 140 62 137L60 128L58 137Q48 140 37 137Z', long: 'M41 116H79L80 134H40Z', skirt: 'M42 114H78L87 140Q60 148 33 140Z', dress: 'M44 108H76L88 140Q60 149 32 140Z', dungarees: 'M42 112H78L80 134H40Z', gown: 'M42 112H78L88 150Q60 158 32 150Z' }[k.kind];
    return P(legs, k.low) + P('M46 88Q60 82 74 88Q82 92 81 104L80 122Q60 128 40 122L39 104Q38 92 46 88Z', k.top)
      + (k.stripes ? line('M41 100H79M40 110H80', 4, k.stripes) + line('M46 88Q38 92 39 104L40 122Q60 128 80 122L81 104Q82 92 74 88', 3.4) : '')
      + (k.kind === 'dungarees' ? P('M46 100H74V118H46Z', k.low, 3) + line('M48 100L46 88M72 100L74 88', 5, k.low) + O(50, 103, 2.2, 2.2, '#ffd23f') + O(70, 103, 2.2, 2.2, '#ffd23f') : '')
      + (k.kind === 'dress' ? P('M52 88Q60 97 68 88', '#fff', 3) + O(60, 104, 2.4, 2.4, '#fff') + O(60, 113, 2.4, 2.4, '#fff') : '')
      + (k.number ? line('M54 100H66L59 114', 6.4) + line('M54 100H66L59 114', 3, '#fff') : '') + (k.patch ? O(60, 104, 7, 7, k.patch, 2.6) : '')
      + (k.scarf ? P('M42 88Q60 100 78 88L80 97Q60 108 40 97Z', k.scarf, 3) + P('M66 98L78 96L80 118L69 119Z', k.scarf, 3) : '')
      + (k.adult ? P('M50 87L60 100L70 87', '#fff', 3) : '');
  }
  const limb = (d, c, w = 10) => line(d, w + 6) + line(d, w, c);
  const CHAIR = {
    back: P('M34 84Q34 76 42 76H78Q86 76 86 84V136H34Z', '#4b5bd0') + line('M30 80V90M90 80V90', 7),
    front: P('M36 132H84V144H36Z', '#4b5bd0') + both((s, k) => `<g transform="translate(${60 - 33 * k} 146) scale(.5 1)">${O(0, 0, 22, 22, '#fff7', 6)}<g class="wheel">${line('M0-20V20M-20 0H20M-14-14L14 14M14-14L-14 14', 2.4)}</g></g>`) + line('M50 168H72', 7),
  };

  const BROWS = [['l', 46, 'M-7 1Q0-4 7 0'], ['r', 74, 'M7 1Q0-4-7 0']];   // over the hair, as in the comics: they say half of what a face says
  const CHEEKS = O(36, 66, 7, 4.6, '#ff7f9e') + O(84, 66, 7, 4.6, '#ff7f9e');
  const freckles = (k) => (k.freckles ? [[34, 60], [39, 63], [33, 66], [86, 60], [81, 63], [87, 66]].map(([x, y]) => O(x, y, 1.4, 1.4, '#c98254')).join('') : '');
  const specs = (k) => (k.glasses ? line('M55 53Q60 50 65 53M35 52L25 48M85 52L95 48', 2.8, k.glasses) + O(46, 54, 10.6, 10.6, '#ffffff26', 3, k.glasses) + O(74, 54, 10.6, 10.6, '#ffffff26', 3, k.glasses) : '');
  const skull = (k) => O(24, 55, 6, 7, k.skin, 3.2) + O(96, 55, 6, 7, k.skin, 3.2) + O(60, 50, 36, 35, k.skin, 3.4);
  const clip = (k) => (k.clip ? P('M84 26l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z', k.clip, 2.4) : '');
  const cloth = (k) => ['long', 'dungarees'].includes(k.kind), shoe = (x, k) => P(`M${x - 9} 166Q${x - 10} 157 ${x} 157Q${x + 10} 157 ${x + 9} 166Q${x} 169 ${x - 9} 166Z`, k.bow || '#e5484d', 3);
  const leg = (x, k) => limb(`M${x} 130V158`, cloth(k) ? k.low : k.skin, 11) + (cloth(k) ? '' : line(`M${x} 153V158`, 11, '#fff')) + shoe(x, k);

  // ---------- what each one brought from their story: [width, height, drawing] ----------
  const flower = (x, y, r, c = '#ffb9d3') => range(5).map((i) => { const a = i * 1.2566 - 1.57; return O(+(x + Math.cos(a) * r * .62).toFixed(1), +(y + Math.sin(a) * r * .62).toFixed(1), +(r * .5).toFixed(1), +(r * .5).toFixed(1), c, r * .13); }).join('') + O(x, y, r * .3, r * .3, '#ff6f9f');
  const THINGS = {
    ball: [36, 36, O(18, 18, 16, 16, '#ff6b5e', 3.4) + P('M4 12Q18 20 32 12L33 20Q18 28 3 20Z', '#fff', 0) + line('M4 12Q18 20 32 12M3 21Q18 29 33 21', 2.4) + O(18, 18, 16, 16, 'none', 3.4)],
    plaster: [40, 20, `<g transform="rotate(-12 20 10)"><rect x="2" y="4" width="36" height="12" rx="6" fill="#f7c59f" stroke="${INK}" stroke-width="2.6"/><rect x="14" y="4" width="12" height="12" rx="1" fill="#fff1df" stroke="${INK}" stroke-width="1.6"/>${O(8, 10, 1, 1, '#b07a50') + O(32, 10, 1, 1, '#b07a50')}</g>`],
    sandwich: [52, 40, P('M4 30H46V36Q46 38 42 38H8Q4 38 4 36Z', '#f1c58a') + P('M3 27Q9 33 15 28T27 28T39 28T49 27V31H3Z', '#7bc65a', 2.4) + P('M3 24L22 3Q25 0 28 3L47 24Q48 28 44 28H6Q2 28 3 24Z', '#f8d9a4') + line('M14 21H34', 2.6, '#e0ad6c')],
    sand: [34, 44, P('M7 5H27Q28 16 19 22Q28 28 27 39H7Q6 28 15 22Q6 16 7 5Z', '#d8f2ff', 3) + P('M10 14H24Q22 19 17 21Q12 19 10 14ZM9 38Q11 31 17 30Q23 31 25 38Z', '#ffb52e', 0) + P('M4 2H30V7H4ZM4 38H30V43H4Z', '#ff6b5e', 3)],
    cookie: [24, 24, O(12, 12, 10, 10, '#d99a55', 3) + [[8, 9], [15, 8], [10, 16], [16, 15]].map(([x, y]) => O(x, y, 2, 2, '#6d3f24')).join('')],
    dice: [28, 28, P('M8 2H20Q26 2 26 8V20Q26 26 20 26H8Q2 26 2 20V8Q2 2 8 2Z', '#fff', 3) + [[8, 8], [20, 8], [8, 14], [20, 14], [8, 20], [20, 20]].map(([x, y]) => O(x, y, 2.2, 2.2, '#e5484d')).join('')],
    brush: [20, 60, P('M8 24H13L12 58H9Z', '#d79a62', 2.6) + P('M6 16H15V26H6Z', '#c4ccda', 2.6) + P('M5 17Q2 8 11 1Q17 9 16 17Z', '#4aa8e8', 2.8)],
    ropeIcon: [58, 46, line('M12 14Q-4 44 20 40Q40 34 26 22Q14 14 30 8Q50 4 47 34', 7) + line('M12 14Q-4 44 20 40Q40 34 26 22Q14 14 30 8Q50 4 47 34', 3.4, '#ffb52e') + P('M8 2H17V17H8ZM42 30H51V45H42Z', '#ff5d8f')],
    fort: [48, 50, P('M4 48V22H11V28H18V22H30V28H37V22H44V48Z', '#f3cf86', 3) + P('M19 48V40Q24 34 29 40V48Z', '#c99a4a', 2.2) + line('M24 22V3', 2.6) + P('M24 3L40 8L24 14Z', '#ff6b5e', 2.6)],
    shade: [84, 66, line('M42 26V56Q42 63 49 62', 7) + line('M42 26V56Q42 63 49 62', 3.4, '#8a5a3a') + P('M3 30Q8 3 42 3Q76 3 81 30Q72 23 62 30Q52 22 42 30Q32 22 22 30Q12 23 3 30Z', '#5b8def') + P('M22 30Q24 10 42 3Q60 10 62 30Q52 22 42 30Q32 22 22 30Z', '#ffd23f', 2.6)],
    gift: [60, 60, P('M6 24H54V57H6Z', '#9b5de5') + P('M3 14H57V28H3Z', '#b98af0') + P('M26 16H34V56H26Z', '#ffd23f', 0) + P('M30 14C14 12 14-2 24 3Q29 6 30 14C31 6 36-2 42 3C50 10 40 14 30 14Z', '#ffd23f', 3)],
    snack: [46, 40, P('M6 10H40L36 38H10Z', '#ffb52e') + P('M6 10Q23 18 40 10L38 4H8Z', '#ff8f1c') + O(23, 26, 7, 7, '#fff', 2.4) + line('M20 26h6M23 23v6', 2)],
    hello: [52, 44, P('M10 3H42Q49 3 49 11V24Q49 32 42 32H26L16 42V32H10Q3 32 3 24V11Q3 3 10 3Z', '#fff', 3) + P('M26 27C11 18 17 8 26 14C35 8 41 18 26 27Z', '#ff5d8f', 2.2)],
    mill: [44, 72, line('M22 22V70', 6.6) + line('M22 22V70', 3, '#fff4d8') + range(4).map((i) => `<g transform="rotate(${i * 90} 22 22)">${P('M22 22L22 3Q38 4 36 18Z', ['#ff6fb5', '#ffd23f', '#4aa8e8', '#5fc46a'][i], 2.6)}</g>`).join('') + O(22, 22, 3.6, 3.6, '#fff', 2.4)],
    laugh: [40, 40, O(20, 20, 18, 18, '#ffd23f', 3) + line('M8 15Q12 10 16 15M24 15Q28 10 32 15', 2.8) + P('M9 21H31Q30 33 20 33Q10 33 9 21Z', '#b3304f', 2.6)],
    rainbow: [72, 50, line('M12 36A24 24 0 0 1 60 36', 17) + line('M12 36A24 24 0 0 1 60 36', 13, '#ff6b5e') + line('M13 36A23 23 0 0 1 59 36', 7, '#ffd23f') + line('M16 36A20 20 0 0 1 56 36', 3.4, '#4aa8e8') + [[12, 38], [60, 38]].map(([x, y]) => P(`M${x - 9} ${y + 8}A7 7 0 0 1 ${x - 7} ${y - 5}A9 9 0 0 1 ${x + 8} ${y - 5}A7 7 0 0 1 ${x + 9} ${y + 8}Z`, '#fff', 2.8)).join('')],
    micro: [28, 60, P('M10 26H18L16 58H12Z', '#59627f', 2.8) + O(14, 15, 11, 13, '#b9c2d6', 3) + line('M5 11H23M4 17H24M14 3V27', 1.8)],
    note: [26, 32, O(8, 25, 6, 5, INK) + line('M13 25V4Q20 8 22 14', 4)],
  };

  // ---------- somebody standing still, in one mood, as a prize ----------
  // No classes and nothing from outside. A bigger head and shorter legs than in the stories, to be told apart when small.
  // sit: on a branch, with the legs hanging. arms: [shoulder, elbow] of each side, in degrees; held: [side, thing, how big, how much of it is over the hand]; data-a: what the gestures move
  const TOP = { sira: -16, neus: -30, guiem: -14, tomeu: 2 };
  function still(id, mood, o = {}) {
    const k = KIDS[id], m = { brow: [0, 0], blush: .45, head: [0, 0], look: [0, 0], ...MOODS[mood] }, arms = o.arms || m.arms, [behind, over] = HAIR[k.hair](k.c, k), g = (move, body, more = '') => `<g transform="${move}"${more}>${body}</g>`;
    const eye = (x, d) => g(`translate(${x} 54)`, EYES[m.eyes](d).replace('var(--skin)', k.skin)), top = Math.min(TOP[id] ?? 6, o.top ?? 99), look = `translate(${m.look[0]} ${m.look[1]})`;
    const face = g(look, `<g opacity="${Math.min(1, m.blush)}">${CHEEKS}</g>` + freckles(k) + eye(46, 1) + eye(74, -1) + specs(k) + g('translate(60 71)', MOUTHS[o.mouth || m.mouth]));
    const brows = g(look, BROWS.map(([s, x, d]) => g(`translate(${x} ${39 + m.brow[1]}) rotate(${s === 'l' ? -m.brow[0] : m.brow[0]})`, line(d, 6.4, k.skin) + line(d, 4, k.brow || '#3b2a2a'))).join(''));
    const arm = (s, x, i) => {
      const q = s === 'l' ? 1 : -1, [up, bend] = arms[i], [side, name, big = 1, over = .5] = o.held || [], th = side === s && THINGS[name];
      const hand = O(0, 18, 6.6, 6.6, k.skin, 3), held = th ? g(`translate(0 20) rotate(${-q * (up + bend)}) translate(${(-th[0] * big / 2).toFixed(1)} ${(-th[1] * big * over).toFixed(1)}) scale(${big})`, th[2]) : '';
      return g(`translate(${x} 97)`, `<g data-a="${s}">${g(`rotate(${q * up})`, limb('M0 0V17', k.top) + g(`translate(0 17) rotate(${q * bend})`, limb('M0 1V13', k.kind === 'long' ? k.top : k.skin, 8) + (th && th[1] > th[0] * 1.5 ? held + hand : hand + held)))}</g>`);
    };
    const upper = (o.behind || '') + clothes(k) + (k.chair ? CHAIR.front.replace(/ class="[^"]*"/g, '') : '')
      + g(`translate(60 ${84 + m.head[1]}) rotate(${m.head[0]}) scale(1.14) translate(-60 -84)`, behind + skull(k) + face + over + brows + clip(k) + (o.flower ? flower(28, 26, 13) : '')) + arm('l', 43, 0) + arm('r', 77, 1);
    // the legs she stands on, and the ones that hang from a branch (the scene of the corner and the yard of the unit show those: SEAT, how far down the seat is)
    const legs = leg(51, k) + leg(69, k), off = (x) => (x ? ' display="none"' : ''), low = k.chair ? CHAIR.back + legs : g('translate(0 168) scale(1 .66) translate(0 -168)', legs);
    const hang = k.chair ? '' : `<g data-a="sit"${off(!o.sit)}>${[50, 70].map((x) => g(`translate(${x} 147)`, limb('M0 0V20', cloth(k) ? k.low : k.skin, 12) + (cloth(k) ? '' : line('M0 16V22', 12, '#fff')) + g(`translate(${-x} -139)`, shoe(x, k)))).join('')}</g>`;
    return `<svg viewBox="-8 ${top} 136 ${170 - top}" stroke-linecap="round" stroke-linejoin="round"><g data-a="legs"${off(o.sit)}>${O(60, 168, 32, 4, '#2b255022')}${low}</g><g data-a="b">${g(`translate(0 ${k.chair ? 0 : 13.6})`, upper)}${hang}</g></svg>`;
  }

  // ---------- the eighteen friends, in the order of their stories ----------
  // how they stand and what they hold [mood, arms, held, more]; their own gesture: how long, the body [across %, down %, turn, wide, tall], the arms (degrees up), its notes; and the sign it leaves
  const H = [12, -6], J = [16, -66], rope = line('M18 116Q-14-40 60-40Q134-40 102 116', 7) + line('M18 116Q-14-40 60-40Q134-40 102 116', 3.4, '#ffb52e');
  const over = (y, w, c) => line(`M${12 + y} 104Q${8 + y} ${-34 + y * 2} 60 ${-34 + y * 2}Q${112 - y} ${-34 + y * 2} ${108 - y} 104`, w, c), arch = over(6, 23, INK) + over(1, 6, '#ff6b5e') + over(5, 6, '#ffd23f') + over(9, 6, '#5fc46a') + over(13, 6, '#4aa8e8') + [16, 104].map((x) => P(`M${x - 16} 118A10 10 0 0 1 ${x - 12} 100A13 13 0 0 1 ${x + 12} 100A10 10 0 0 1 ${x + 16} 118Z`, '#fff', 3)).join('');
  const FRIENDS = {
    nur: { hold: ['happy', [[50, -40], [122, 40]], ['l', 'ball', 1.15]], ms: 1300, body: [[0, 0, 0], [0, 0, -7], [0, 0, 0], [0, 0, -7], [0, -10, 0], [0, 0, 0]], r: [0, -50, 10, -50, 10, 0], tune: [4, 5, 4, 5, 7], sign: '⚽' },
    jan: { hold: ['happy', [H, [104, 30]], ['r', 'plaster', 1.3]], ms: 1500, body: [[0, 0, 0], [6, 6, 78], [6, 6, 78], [0, -24, -8], [0, 0, 0, 1.1, .9], [0, 0, 0]], l: [0, 80, 60, 100, 0], tune: [3, 1, 0, 4, 7], sign: '🩹' },
    laia: { hold: ['joy', [[20, -20], [40, -128]], ['r', 'sandwich', .9]], ms: 1300, body: [[0, 0, 0], [0, 0, 0, 1.07, .93], [0, 0, 0], [0, 0, 0, 1.07, .93], [0, 0, 0], [0, -8, 0, .97, 1.05], [0, 0, 0]], r: [0, 14, 0, 14, 0, 30, 0], tune: [0, 0, 2, 2, 4], sign: '🥪' },
    biel: { hold: ['happy', [[70, 30], [86, 24]], ['r', 'sand', 1.05]], ms: 1700, body: [[0, 0, 0], [-9, -3, 13], [0, 0, 0], [9, -3, -13], [0, 0, 0], [-6, -2, 9], [0, 0, 0]], tune: [2, 4, 2, 4, 7], sign: '⏳' },
    aina: { hold: ['joy', [[78, 14], [84, 14]], ['r', 'cookie', 1.7, .8]], ms: 1300, body: [[0, 0, 0], [6, 0, 8], [0, 0, 0], [-6, 0, -8], [0, -10, 0], [0, 0, 0]], l: [0, -20, 0, 26, 0], r: [0, 26, 0, -20, 0], tune: [4, 4, 4, 5, 6], sign: '🍪' },
    pol: { hold: ['laugh', [[104, 30], H], ['l', 'dice', 1.35, .85]], ms: 1200, body: [[0, 0, 0], [0, 4, -16, 1.1, .9], [0, -30, 200], [0, -8, 352], [0, 0, 360, 1.1, .9], [0, 0, 360]], tune: [0, 2, 4, 6, 7], sign: '🎲' },
    marc: { hold: ['happy', [[30, -50], [112, 24]], ['r', 'brush', 1, .6]], ms: 1500, body: [[0, 0, 0], [5, 0, 7], [-5, 0, -7], [5, 0, 7], [0, 0, 0]], r: [0, -70, 30, -70, 30, 0], tune: [1, 3, 5, 3, 6], sign: '🎨' },
    bel: { hold: ['joy', [[72, -6], [72, -6]], null, { behind: rope, top: -46 }], ms: 1500, body: [[0, 0, 0], [0, -20, 0, .97, 1.05], [0, 0, 0, 1.08, .92], [0, -20, 0, .97, 1.05], [0, 0, 0, 1.08, .92], [0, -20, 0, .97, 1.05], [0, 0, 0]], tune: [2, 4, 2, 4, 6], sign: '➰', trait: 'dances' },
    samir: { hold: ['proud', [[62, -118], [84, 30]], ['r', 'fort', 1, .85]], ms: 1300, body: [[0, 0, 0], [0, 0, 0, 1.12, .8], [0, 0, 0, .92, 1.16], [0, 0, 0, 1.06, .94], [0, 0, 0]], l: [0, 30, 100, 0], tune: [0, 1, 2, 4, 7], sign: '🏰' },
    tomeu: { hold: ['joy', [[60, 10], [158, 4]], ['r', 'shade', 1.35, 1], { top: -36 }], ms: 2100, body: [[0, 0, 0, 1.08, .9], [0, -46, 4], [-9, -34, -9], [9, -18, 9], [-4, -6, -4], [0, 0, 0]], tune: [7, 6, 4, 2, 0], sign: '☂️' },
    lin: { hold: ['joy', [[36, -78], [36, -78]], ['r', 'gift', .72, .62]], ms: 1500, body: [[0, 0, 0], [0, 0, 0, 1.14, .5], [0, 0, 0, 1.14, .5], [0, -26, 0, .92, 1.14], [0, 0, 0, 1.08, .92], [0, 0, 0]], l: [0, 0, 0, 90, 0], r: [0, 0, 0, 90, 0], tune: [0, 0, 5, 6, 7], sign: '🎉' },
    nil: { hold: ['happy', [[34, -84], [20, -40]], ['l', 'snack', .95]], ms: 1500, body: [[0, 0, 0], [-6, 0, -10], [-6, 0, -10], [0, -14, 0], [0, 0, 0, 1.06, .94], [0, 0, 0]], r: [0, 90, 90, 110, 0], tune: [1, 1, 4, 5, 7], sign: '🍎' },
    luka: { hold: ['happy', [[104, 26], H], ['l', 'hello', 1.05, 1]], ms: 1500, body: [[0, 0, 0], [0, 0, 6], [0, 0, -4], [0, 0, 6], [0, 2, 0, 1.05, .88], [0, 0, 0]], l: [0, -34, 10, -34, 10, 0], r: [0, 0, 60, 0], tune: [5, 3, 5, 3, 4], sign: '👋' },
    martina: { hold: ['joy', [[40, -50], [118, 14]], ['r', 'mill', .95, .75]], ms: 1500, body: [[0, 0, 0], [-10, 0, -13], [14, 0, 5], [-12, 0, -13], [6, 0, 4], [0, 0, 0]], tune: [0, 2, 4, 5, 7], sign: '💨', trait: 'rolls' },
    toni: { hold: ['laugh', [[104, 26], J], ['l', 'laugh', 1.15, .85]], ms: 1300, body: [[0, 0, 0], [0, 0, -5], [0, 2, 5, 1.03, .96], [0, 0, -5], [0, 2, 5, 1.03, .96], [0, 0, -5], [0, 2, 5], [0, 0, 0]], tune: [6, 7, 6, 7, 5], sign: '😂' },
    neus: { hold: ['happy', [[72, -6], [72, -6]], null, { behind: arch, top: -48 }], ms: 1500, body: [[0, 0, 0], [0, 3, 0, 1.06, .84], [0, 3, 0, 1.06, .84], [0, -22, 0, .95, 1.08], [0, 0, 0]], l: [0, -90, -90, 0], r: [0, -90, -90, 0], tune: [1, 0, 3, 5, 7], sign: '🌈' },
    sira: { hold: ['joy', [[112, 24], [44, -140]], ['r', 'micro', 1, .75]], ms: 1700, body: [[0, 0, 0], [-4, 0, -6], [4, 0, 6], [0, -6, 0], [0, 3, 0, 1.04, .82], [0, 0, 0]], l: [0, 30, -20, 40, -90, 0], tune: [4, 5, 6, 7, 6], sign: '🎤', trait: 'sings' },
    guiem: { hold: ['proud', [[62, -118], [118, 20]], ['r', 'note', 1.25, .9], { mouth: 'o' }], ms: 1500, body: [[0, 0, 0], [-3, -3, -6], [3, 0, 6], [-3, -3, -6], [3, 0, 6], [0, 0, 0]], r: [0, 24, -14, 24, -14, 0], tune: [4, 7, 5, 7, 6], sign: '🎵', trait: 'sings' },
  };
  const sang = (n, at, vol = .13) => W.note(W.SCALE[n], at, .2, 'triangle', vol);
  // Their own gesture, on any element with their drawing inside: the body and the arms move, five notes, and a sign that flies out
  function gesture(id, el, quiet) {
    const f = FRIENDS[id];
    if (!quiet) f.tune.forEach((n, i) => sang(n, i * f.ms / 6500));
    if (window.Mellis.calm || !el.animate) return new Promise((r) => setTimeout(r, 500));
    const turn = (deg, q) => (deg || []).map((d) => ({ rotate: q * d + 'deg' })), how = { duration: f.ms, easing: 'ease-in-out' };
    [['l', 1], ['r', -1]].forEach(([s, q]) => { if (f[s]) el.querySelectorAll(`[data-a="${s}"]`).forEach((n) => { n.style.transformBox = 'view-box'; n.style.transformOrigin = '0 0'; n.animate(turn(f[s], q), how); }); });
    el.style.transformOrigin = '50% 100%';
    const a = el.animate(f.body.map(([x, y, r, w = 1, h = 1]) => ({ transform: `translate(${x}%, ${y}%) rotate(${r}deg) scale(${w}, ${h})` })), how);
    return a.finished.catch(() => {}).then(() => { el.style.transformOrigin = ''; });
  }
  const prizes = Object.entries(FRIENDS).map(([id, f]) => {
    const the = NAMES[id], [mood, arms, held, more] = f.hold;
    return {
      id, name: the, traits: f.trait ? ['walks', f.trait] : undefined,
      draw: (level) => (level === 1 ? still(id, mood, { arms: held ? arms : [H, [122, 40]] }) : still(id, mood, { arms, held, ...more, flower: level === 3 })),
      trick: (el) => { W.bits(el, [f.sign], 5, { up: true, each: 90 }); return gesture(id, el); },
    };
  });

  // ---------- the almond tree on the land: a young one tied to its stick, then one with a swing, in flower, and a cloud of blossom full of friends ----------
  const blob = (list, c, w = 0) => list.map(([x, y, r]) => O(x, y, r, r * .92, c, w)).join('');
  function tree({ have, total, gold }, folk = true) {
    const n = have >= total ? 3 : have >= 12 ? 2 : have >= 6 ? 1 : 0, o = 4, all = gold && gold >= total;
    const CROWN = [
      [[85, 62, 22], [68, 74, 16], [102, 74, 16]],
      [[84, 46, 28], [54, 62, 22], [116, 62, 22], [84, 70, 20]],
      [[84, 36, 31], [46, 52, 26], [124, 52, 26], [28, 72, 17], [142, 72, 17], [84, 64, 24]],
      [[84, 30, 33], [44, 42, 29], [126, 42, 29], [20, 66, 20], [150, 66, 20], [60, 66, 22], [110, 66, 22]],
    ][n];
    const wood = [
      line('M85 142Q86 110 85 72', 9) + line('M85 142Q86 110 85 72', 4, '#a57850') + line('M97 142V96M86 106L97 102', 4),
      P('M70 144Q80 118 74 72H94Q90 118 102 144Q86 138 70 144Z', '#a57850', o) + line('M78 88L58 66M92 86L112 66', 9) + line('M78 88L58 66M92 86L112 66', 4, '#a57850'),
      P('M62 144Q78 118 70 66H98Q92 118 110 144Q86 137 62 144Z', '#a57850', o) + line('M76 92Q54 88 40 66M94 90Q118 86 130 66', 11) + line('M76 92Q54 88 40 66M94 90Q118 86 130 66', 5, '#a57850'),
      P('M56 144Q78 116 68 62H102Q94 116 116 144Q86 136 56 144Z', '#a57850', o) + line('M76 94Q48 92 28 68M96 92Q124 90 144 68', 13) + line('M76 94Q48 92 28 68M96 92Q124 90 144 68', 6.4, '#a57850'),
    ][n];
    // green and nothing else at the beginning: every friend brings flowers
    const pink = n > 1, base = pink ? '#f58fb4' : '#6cb862', soft = pink ? '#ffc3d9' : '#93d57f', lit = pink ? '#ffe3ee' : '#b9e8a0';
    const crown = blob(CROWN, INK, o * 2) + blob(CROWN, base) + blob(CROWN.map(([x, y, r]) => [x - r * .14, y - r * .2, r * .72]), soft) + blob(CROWN.map(([x, y, r]) => [x - r * .3, y - r * .42, r * .3]), lit);
    const dots = range(Math.min(28, have ? 2 + Math.round(have * 1.5) : 0)).map((i) => { const [x, y, r] = CROWN[i % CROWN.length], a = i * 2.4, q = r * (.3 + (i * 7 % 5) / 9); return flower(+(x + Math.cos(a) * q).toFixed(1), +(y + Math.sin(a) * q * .85).toFixed(1), 5.6, all && i % 3 === 0 ? '#ffd23f' : pink ? '#fff' : '#ffb9d3'); }).join('');
    const kid = (id, x, y, k) => `<g transform="translate(${x - 60 * k} ${y - 168 * k}) scale(${k})">${still(id, 'joy').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
    const swing = (x, y, h) => line(`M${x - 9} ${y}V${y + h}M${x + 9} ${y}V${y + h}`, 2.6) + P(`M${x - 13} ${y + h}H${x + 13}V${y + h + 5}H${x - 13}Z`, '#ff6b5e', 2.8);
    const more = [
      () => P('M112 142L116 124H138L142 142Z', '#5fb8e8', o) + line('M138 128Q150 126 148 116M116 128L104 118', 4),
      () => swing(128, 72, 52) + (folk ? kid('nur', 128, 126, .23) : ''),
      () => swing(140, 78, 46) + swing(28, 78, 40) + (folk ? kid('nur', 140, 126, .24) + kid('laia', 50, 143, .24) : ''),
      () => swing(150, 76, 48) + swing(22, 76, 42) + line('M36 84Q86 118 136 84', 3) + range(7).map((i) => { const k = (i + 1) / 8, x = 36 + 100 * k, y = 84 + 68 * k * (1 - k); return P(`M${x - 5} ${y}H${x + 5}L${x} ${y + 9}Z`, ['#5fb8e8', '#ffd23f', '#6cc067', '#ff8f70'][i % 4], 2); }).join('') + (folk ? kid('nur', 150, 125, .24) + kid('jan', 22, 119, .24) + kid('laia', 48, 144, .25) + kid('biel', 118, 144, .25) : ''),
    ][n]();
    return `<svg viewBox="0 0 170 146" stroke-linecap="round" stroke-linejoin="round">${O(86, 142, 40 + n * 10, 4, '#2b255026') + wood + crown + dots + more}</svg>`;
  }

  W.add({
    id: 'friends', name: L("L'ametler dels amics", 'El almendro de los amigos', "The friends' almond tree"), landmark: (r) => tree(r), prizes, mount: 'scene',
    own: { L, KIDS, NAMES, HAIR, MOODS, EYES, MOUTHS, EXTRAS, CHAIR, BROWS, CHEEKS, THINGS, FRIENDS, clothes, limb, cloth, shoe, freckles, specs, skull, clip, still, gesture, flower, tree, sang, pen: { P, line, O, G, svg, INK, both, range } },
    ground: ['#e0bd84', '#3c3a52'],
    spots: { up: [[34, 99], [55, 99], [76, 99]], side: [[35, 99], [65, 99], [79, 99]] },
  });
})();

// La Reserva de les Mellis: every drawing of the unit. Real species of the islands, facing right, drawn so a child can tell each one
// by what is true about it (the crossed beak, the pupil of the ferreret, the spots of the anfós). Outlines take --ink; moving parts
// have a class (wing, tail, leg…) that reserve.css animates.
(function () {
  const O = 'stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
  const svg = (w, h, body, cls = '') => `<svg class="cr ${cls}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g ${O}>${body}</g></svg>`;
  const eye = (x, y, r = 4, p = 0.55) => `<g stroke="none"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="var(--ink)" stroke-width="1.6"/><g class="eyes"><circle cx="${x + r * 0.2}" cy="${y}" r="${r * p}" fill="#2b2b45"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.25}" r="${r * 0.2}" fill="#fff"/></g></g>`;
  const dot = (x, y, r = 2.6) => `<g class="eyes" stroke="none"><circle cx="${x}" cy="${y}" r="${r}" fill="#2b2b45"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/></g>`;
  const p = (d, fill = 'none', more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
  const bare = (body) => `<g stroke="none">${body}</g>`;
  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const cheek = (x, y, r = 3) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.7}" fill="#ff8fa8" opacity=".6" stroke="none"/>`;

  // a cluster of arbutus fruit (three, touching, with their little warts) and a bunch of its flowers (tiny hanging bells)
  const FRUITS = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke-width="1.5">${[[-4, 1, '#ef4a3c'], [4, 0, '#f58a2e'], [0, 6, '#ef4a3c']].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="4.3" fill="${c}"/><g stroke="none" fill="#ffe3a0"><circle cx="${a - 1.4}" cy="${b - 1}" r=".7"/><circle cx="${a + 1.3}" cy="${b + 0.4}" r=".7"/><circle cx="${a - 0.3}" cy="${b + 1.9}" r=".7"/></g>`).join('')}</g>`;
  const BELLS = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke-width="1"><path d="M-8 -3 Q0 -7 8 -2" fill="none" stroke="#a8553f" stroke-width="1.4"/>${[[-7, -2], [-3.4, -3], [0.4, -3.4], [4.2, -2.8], [7.4, -1.4]].map(([a, b], i) => `<g class="bell"><path d="M${a} ${b} v${1.4 + (i % 2) * 2}" stroke="#a8553f"/><path d="M${a - 1.5} ${b + 4.6 + (i % 2) * 2} Q${a - 1.7} ${b + 1.4 + (i % 2) * 2} ${a} ${b + 1.4 + (i % 2) * 2} Q${a + 1.7} ${b + 1.4 + (i % 2) * 2} ${a + 1.5} ${b + 4.6 + (i % 2) * 2}Z" fill="#fff3dc" stroke="#8d6a55" stroke-width=".8"/></g>`).join('')}</g>`;

  const CR = {
    // ---- mammals
    erico: () => svg(100, 66, `
      ${p('M14 50 Q4 18 40 10 Q70 6 80 34 L82 54 Q46 62 14 50Z', '#8a6242')}
      ${times(17, (i) => { const a = Math.PI * (1.03 - i * 0.052), x = 46 + Math.cos(a) * 36, y = 48 - Math.sin(a) * 37; return p(`M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.cos(a) * 9 - 2).toFixed(1)} ${(-Math.sin(a) * 8).toFixed(1)}`); })}
      ${bare(times(14, (i) => `<path d="M${22 + (i % 7) * 7.5} ${24 + Math.floor(i / 7) * 13 + (i % 2) * 4} l-3 6" stroke="#f0d9b5" stroke-width="2"/>`))}
      <g class="hd">${p('M66 32 Q80 26 86 40 Q92 46 97 50 Q94 58 78 58 Q62 58 62 46Z', '#f3dcb8')}
      <circle cx="70" cy="33" r="5" fill="#e8bf95"/><circle cx="96" cy="50" r="3" fill="#3a3a5c"/>${dot(81, 43, 3)}${cheek(77, 51)}</g>
      <g class="leg">${p('M30 56 q-2 7 5 7 h4 M66 58 q-1 6 6 6 h3', '#e8bf95')}</g>`),
    ratpenat: () => svg(100, 72, `
      <g class="wing wl">${p('M44 34 Q26 6 4 14 Q10 24 6 38 Q16 34 20 46 Q28 38 34 50 Q40 44 46 48Z', '#6b4b6e')}${p('M42 34 L18 24 M42 36 L20 44 M44 40 L34 48')}</g>
      <g class="wing wr">${p('M56 34 Q74 6 96 14 Q90 24 94 38 Q84 34 80 46 Q72 38 66 50 Q60 44 54 48Z', '#6b4b6e')}${p('M58 34 L82 24 M58 36 L80 44 M56 40 L66 48')}</g>
      ${p('M40 14 L38 2 L48 12Z M60 14 L62 2 L52 12Z', '#c98fae')}
      <ellipse cx="50" cy="44" rx="13" ry="18" fill="#8d6a4e"/><ellipse cx="50" cy="48" rx="8" ry="11" fill="#c9a17c" stroke="none"/>
      <circle cx="50" cy="22" r="13" fill="#8d6a4e"/>${eye(45, 21, 4)}${eye(55, 21, 4)}
      ${p('M47 28 q3 3 6 0 l-1.5 3 -1.5 -2 -1.5 2Z', '#fff', 'stroke-width="1.4"')}${p('M44 61 v6 M56 61 v6')}`),
    dofi: () => svg(120, 66, `
      ${p('M28 38 Q18 30 14 14 Q2 20 5 32 Q0 42 8 54 Q20 52 28 42Z', '#5b86b5', 'class="tail"')}
      ${p('M22 38 Q38 12 72 14 Q92 16 98 30 Q112 32 117 38 Q112 44 98 44 Q80 58 52 52 Q34 48 22 38Z', '#6d9bc9')}
      ${p('M44 50 Q64 44 98 43 Q82 57 58 53Z', '#e6f1f8', 'stroke-width="1.4"')}
      ${p('M56 15 Q58 2 70 2 Q68 10 74 15Z', '#5b86b5')}${p('M62 46 Q60 62 48 64 Q50 54 52 46Z', '#5b86b5', 'class="fin"')}
      ${p('M98 41 Q106 42 113 39')}${dot(91, 33, 3)}${cheek(86, 41)}${p('M80 13 h4', 'none', 'stroke-width="3"')}`),
    ratoli: () => svg(100, 66, `
      ${p('M20 52 Q2 58 6 38 Q8 28 2 22', 'none', 'class="tail" stroke-width="4"')}
      ${p('M18 50 Q18 22 48 22 Q66 22 76 34 Q88 38 95 46 Q90 56 74 58 H30 Q18 58 18 50Z', '#b98a5a')}
      ${p('M40 58 Q56 48 80 57Z', '#fff5e6', 'stroke-width="1.4"')}
      <g class="ear"><circle cx="66" cy="22" r="11" fill="#b98a5a"/><circle cx="66" cy="23" r="6.5" fill="#f3b9b4" stroke="none"/></g>
      ${dot(80, 40, 3.6)}<circle cx="95" cy="46" r="2.6" fill="#e58b94"/>${p('M88 49 l8 5 M87 51 l6 7', 'none', 'stroke-width="1.2"')}
      <g class="leg">${p('M34 58 q0 5 8 5 M70 58 q0 5 8 4')}</g>`),
    // ---- birds
    oliba: () => svg(80, 100, `
      <g class="wing wl">${p('M18 44 Q4 62 12 88 Q24 82 28 66Z', '#c98f4b')}</g><g class="wing wr">${p('M62 44 Q76 62 68 88 Q56 82 52 66Z', '#c98f4b')}</g>
      ${p('M20 44 Q16 90 40 92 Q64 90 60 44Z', '#fff6e4')}${bare(times(9, (i) => `<circle cx="${29 + (i % 3) * 11}" cy="${58 + Math.floor(i / 3) * 9}" r="1.5" fill="#b98350"/>`))}
      <g class="hd">${p('M40 6 Q64 4 66 28 Q66 46 40 52 Q14 46 14 28 Q16 4 40 6Z', '#d9a45c')}${bare('<path d="M32 18 q4 -3 8 0 M44 24 q4 -3 8 0 M28 30 q4 -3 8 0 M40 36 q4 -3 8 0" stroke="#b98350" stroke-width="2.4" fill="none"/>')}
      <g class="face">${p('M40 16 Q52 6 60 20 Q64 36 40 48 Q16 36 20 20 Q28 6 40 16Z', '#fffdf6', 'stroke-width="1.8"')}
      ${eye(31, 27, 5.5, 0.72)}${eye(49, 27, 5.5, 0.72)}${p('M37 33 h6 l-3 9Z', '#f0b45a', 'stroke-width="1.6"')}</g></g>
      ${p('M31 92 v5 m-4 0 h8 M49 92 v5 m-4 0 h8', 'none', 'stroke-width="3"')}`),
    flamenc: (o = {}) => { const c = o.grey ? '#cfc8c4' : '#ff9dbb', d = o.grey ? '#b3aba8' : '#f2648f'; return svg(90, 130, `
      ${p('M42 78 V122 h9', 'none', `stroke="${o.grey ? '#8d8683' : '#e0557f'}" stroke-width="3.4"`)}<g class="leg2">${p('M52 78 L50 100 L56 122 h9', 'none', `stroke="${o.grey ? '#8d8683' : '#e0557f'}" stroke-width="3.4"`)}</g>
      <g class="hd">${p('M64 62 Q82 44 66 32 Q54 22 60 12', 'none', 'stroke-width="12"')}${p('M64 62 Q82 44 66 32 Q54 22 60 12', 'none', `stroke="${c}" stroke-width="7.5"`)}
      ${p('M54 12 Q56 2 66 4 Q74 6 73 14 Q70 20 62 19 Q55 18 54 12Z', c)}
      ${p('M71 8 Q84 10 82 22 Q80 28 77 25 Q76 18 68 17Z', '#fff0e4', 'stroke-width="2"')}${p('M82 19 Q82 29 77 25 L78 19Z', '#2b2b45', 'stroke-width="1"')}${dot(65, 10, 2.4)}</g>
      ${p('M10 62 Q26 42 52 50 Q70 54 68 68 Q62 84 40 82 Q20 80 10 62Z', c)}
      <g class="wing">${p('M8 60 Q26 50 48 58 Q44 74 26 74 Q14 72 8 60Z', d)}${p('M8 60 Q16 62 24 73', '#2b2b45')}</g>`); },
    virot: () => svg(120, 60, `
      <g class="wing wl">${p('M52 30 Q34 0 4 4 Q20 16 30 34Z', '#5f4f47')}</g>
      ${p('M14 38 Q30 26 60 24 Q84 22 98 28 Q100 38 86 42 Q50 52 14 38Z', '#6e5c52')}${p('M34 43 Q60 40 92 35 Q84 44 62 46Z', '#eae0d5', 'stroke-width="1.4"')}
      <g class="wing wr">${p('M66 30 Q76 4 108 2 Q96 14 84 32Z', '#7a675c')}</g>
      ${p('M97 28 Q108 27 113 32 L110 36 Q104 33 97 35Z', '#4a4348')}${dot(91, 30, 2.6)}`),
    xoriguer: () => svg(100, 80, `
      <g class="wing wl">${p('M46 36 Q30 4 6 6 Q14 24 30 42Z', '#b9683a')}${p('M6 6 Q12 16 20 26 L26 16Z', '#4a3b46')}</g>
      ${p('M4 60 L28 42 L34 52 L10 70Z', '#8aa0b5', 'class="tail"')}${p('M4 60 l6 10 M8 57 l5 10', 'none', 'stroke-width="4"')}
      ${p('M24 46 Q46 26 68 30 Q76 40 64 50 Q44 62 28 54Z', '#f1c68e')}${bare(times(7, (i) => `<ellipse cx="${36 + i * 5}" cy="${48 + (i % 2) * 5 - i}" rx="1.3" ry="2.2" fill="#6b4733"/>`))}
      <g class="wing wr">${p('M52 36 Q64 4 92 4 Q86 24 66 42Z', '#c8743f')}${p('M92 4 Q88 16 80 27 L74 14Z', '#4a3b46')}</g>
      ${p('M62 30 Q66 18 78 20 Q90 24 86 36 Q78 44 66 40Z', '#8aa0b5')}${p('M86 27 Q94 28 92 37 Q88 34 85 34Z', '#ffd23f')}${eye(78, 29, 3.8, 0.75)}${p('M78 34 l-1 6', 'none', 'stroke-width="3"')}
      ${p('M46 57 v6 M52 56 v6', 'none', 'stroke="#e8a92c" stroke-width="3.4"')}`),
    trencapinyons: () => svg(100, 76, `
      ${p('M4 58 L26 44 L30 54 L10 68Z', '#5c4038', 'class="tail"')}
      ${p('M20 50 Q26 20 58 16 Q78 14 82 30 Q84 58 52 62 Q28 64 20 50Z', '#e0503f')}
      ${p('M36 58 Q56 50 74 48 Q64 62 50 62Z', '#f2987b', 'stroke-width="1.4"')}
      <g class="wing">${p('M18 48 Q34 28 56 36 Q54 54 30 58Z', '#6e4a3f')}${p('M26 52 Q38 46 50 46')}</g>
      ${p('M80 24 Q94 22 95 36 Q90 32 80 33Z', '#7d7480')}${p('M80 31 Q90 34 96 24 Q97 38 82 38Z', '#9a91a0')}${dot(71, 26, 3.2)}
      ${p('M46 62 v8 m-5 0 h10 M58 61 v9 m-5 0 h10', 'none', 'stroke-width="2.8"')}`),
    puput: () => svg(110, 84, `
      ${p('M2 66 L26 50 L32 60 L12 76Z', '#2f2b3d', 'class="tail"')}${p('M10 63 l7 9', 'none', 'stroke="#fff" stroke-width="3"')}
      <g class="crest">${[[-34, 40], [-14, 44], [6, 44], [26, 40]].map(([a], i) => `<g transform="rotate(${a - 14} 70 28)">${p('M67 24 L66 4 Q70 -2 74 4 L73 24Z', '#f3a25c')}${p('M66 6 Q70 -2 74 6Z', '#2b2b45')}</g>`).join('')}</g>
      ${p('M20 54 Q34 30 60 32 Q80 34 74 52 Q60 70 34 64Z', '#f3a25c')}
      <g class="wing">${p('M14 54 Q34 36 56 42 Q52 62 28 64Z', '#2f2b3d')}${p('M22 52 l8 11 M32 46 l8 14 M42 42 l6 13', 'none', 'stroke="#fff" stroke-width="3.6"')}</g>
      ${p('M58 34 Q58 20 72 20 Q84 22 82 34 Q76 44 62 42Z', '#f3a25c')}${p('M81 27 Q98 28 108 40 Q94 36 80 34Z', '#5a5160', 'stroke-width="2"')}${dot(74, 29, 3)}
      ${p('M44 65 v9 m-5 0 h10 M54 63 v11 m-5 0 h10', 'none', 'stroke-width="2.8"')}`),
    voltor: () => svg(120, 84, `
      <g class="wing wl">${p('M52 38 Q34 2 2 10 L8 18 L4 22 L12 27 L9 32 L19 35 Q32 44 48 50Z', '#33303f')}</g>
      ${p('M20 62 L40 48 L46 60 L26 74Z', '#2a2734', 'class="tail"')}${p('M34 54 Q46 36 72 38 Q84 46 74 58 Q56 70 38 64Z', '#443f52')}
      <g class="wing wr">${p('M60 40 Q74 2 114 6 L108 15 L113 19 L104 25 L108 30 L97 34 Q84 46 66 52Z', '#3b3748')}</g>
      <g class="hd">${p('M68 40 Q72 30 84 32 Q90 38 82 46 Q74 50 68 46Z', '#a88a72')}${p('M76 34 Q80 24 92 26 Q102 30 98 40 Q88 46 78 42Z', '#e9c9b8')}${p('M77 33 Q80 24 91 25 Q86 31 80 36Z', '#5a4a4a', 'stroke-width="1.6"')}
      ${p('M97 31 Q110 31 108 45 Q102 40 96 40Z', '#8b93a8')}${eye(90, 33, 3.4, 0.7)}</g>
      ${p('M56 65 v7 M64 63 v7', 'none', 'stroke="#c9b9ad" stroke-width="3.4"')}`),
    oreneta: () => svg(110, 66, `
      <g class="tail">${p('M30 40 L2 34 L22 44 L4 58 L36 48Z', '#27427a')}</g>
      <g class="wing wl">${p('M56 32 Q40 4 12 4 Q30 18 40 40Z', '#27427a')}</g>
      ${p('M28 44 Q50 26 78 28 Q88 32 84 42 Q66 56 40 50Z', '#fff3e0')}${p('M28 44 Q50 26 78 28 Q70 38 40 44Z', '#31539a')}
      <g class="wing wr">${p('M62 32 Q70 4 100 0 Q92 18 76 36Z', '#31539a')}</g>
      ${p('M72 34 Q72 22 84 23 Q94 26 92 35 Q86 42 76 40Z', '#31539a')}${p('M80 40 Q90 42 92 34 Q84 33 78 36Z', '#d2513c', 'stroke-width="1.6"')}${p('M92 29 l8 3 -8 3Z', '#3a3a5c', 'stroke-width="1.6"')}${dot(85, 30, 2.5)}`),
    // ---- reptiles
    tortuga: () => svg(110, 70, `
      ${p('M12 56 Q2 56 4 50 L16 48Z', '#b7a24a', 'class="tail"')}<g class="leg">${p('M24 52 q-3 14 6 14 h9 l2 -12Z M66 54 l2 12 h9 q7 -2 3 -14Z', '#b7a24a')}</g>
      <g class="hd">${p('M80 50 Q84 34 96 30 Q108 32 106 44 Q100 54 84 56Z', '#c9b45a')}${eye(98, 39, 3.6, 0.62)}${p('M97 47 q5 0 8 -3')}</g>
      ${p('M12 54 Q12 12 48 10 Q84 10 86 54 Q50 62 12 54Z', '#d9a63a')}
      ${bare(`<path d="M34 16 L62 14 L68 32 L50 40 L28 34Z" fill="#6b4a24"/><path d="M16 42 L26 38 L34 54 L16 54Z M40 44 L60 42 L62 57 L38 57Z M70 36 L82 42 L84 53 L70 55Z" fill="#6b4a24"/><path d="M42 20 L56 19 L60 29 L50 34 L38 30Z" fill="#e8c063"/>`)}
      ${p('M10 54 Q48 64 88 54', 'none', 'stroke-width="4"')}`),
    careta: (o = {}) => svg(110, 78, `
      <g class="fin f2">${p('M30 52 Q18 70 8 70 Q10 58 22 46Z', '#c98a4e')}</g>${p('M12 42 L2 46 L12 50Z', '#c98a4e')}
      ${p('M78 34 Q86 22 98 24 Q108 28 106 40 Q100 48 82 46Z', '#e0a868')}${bare('<path d="M88 27 l6 2 -4 5Z M98 27 l5 5 -6 1Z" fill="#a86a34"/>')}${eye(97, 35, 3.6, 0.65)}${p('M97 43 q5 0 8 -4')}
      ${p('M10 46 Q18 14 54 14 Q80 16 86 42 Q66 60 40 58 Q20 58 10 46Z', '#b5673a')}
      ${p('M38 22 L58 20 L66 34 L52 44 L34 38Z M58 20 L70 22 M66 34 L82 34 M52 44 L56 57 M34 38 L16 42 M38 22 L28 24', 'none', 'stroke-width="1.8"')}
      <g class="fin f1">${p('M66 48 Q72 74 92 76 Q94 62 80 46Z', '#e0a868')}</g>`, o.cls),
    sargantana: () => svg(120, 54, `
      ${p('M44 32 Q26 46 6 34 Q0 28 8 28 Q24 36 42 22Z', '#4f7f6d', 'class="tail"')}
      <g class="leg">${p('M50 36 l-8 12 m-5 0 h8 M78 36 l8 12 m-4 0 h9 M56 24 l-6 -9 M80 22 l7 -9', 'none', 'stroke-width="4.4"')}</g>
      ${p('M38 28 Q54 14 82 18 Q94 12 108 18 Q118 24 112 32 Q100 38 86 34 Q60 44 38 32Z', '#5d9a7f')}
      ${bare('<path d="M46 28 Q66 18 90 22" stroke="#2f5a4b" stroke-width="3" fill="none" stroke-dasharray="4 4"/><path d="M50 34 Q68 36 88 30" stroke="#79c7e8" stroke-width="3" fill="none"/>')}
      ${eye(103, 23, 3.8, 0.62)}${p('M102 31 q6 0 10 -3')}`),
    // ---- amphibians
    ferreret: (o = {}) => svg(100, 76, `
      ${p('M20 60 Q6 60 8 50 Q12 40 28 44Z', '#c9a556')}
      ${o.eggs ? times(9, (i) => `<circle cx="${8 + (i % 4) * 8 + (i > 3 ? 4 : 0)}" cy="${50 + Math.floor(i / 4) * 7}" r="4.6" fill="#fff0c2" stroke-width="1.6"/><circle cx="${8 + (i % 4) * 8 + (i > 3 ? 4 : 0)}" cy="${50 + Math.floor(i / 4) * 7}" r="1.7" fill="#3a3a5c" stroke="none"/>`) : ''}
      ${p('M16 56 Q20 28 48 24 Q56 12 72 14 Q92 18 92 40 Q90 58 66 62 H28 Q16 62 16 56Z', '#dcb964')}
      <g class="thr">${p('M44 61 Q60 52 88 48 Q82 61 64 62Z', '#fff4d6', 'stroke-width="1.4"')}</g>
      ${bare('<ellipse cx="36" cy="38" rx="6" ry="4" fill="#5e7d3c"/><ellipse cx="50" cy="32" rx="4" ry="3" fill="#5e7d3c"/><ellipse cx="30" cy="50" rx="4.5" ry="3.4" fill="#5e7d3c"/><ellipse cx="48" cy="46" rx="5" ry="3.4" fill="#5e7d3c"/><ellipse cx="62" cy="22" rx="4" ry="2.6" fill="#5e7d3c"/>')}
      <circle cx="75" cy="24" r="9.5" fill="#f5d987"/><g class="eyes" stroke="none"><ellipse cx="77" cy="24" rx="2.6" ry="6.4" fill="#2b2b45"/><circle cx="78" cy="21" r="1.3" fill="#fff"/></g>
      ${p('M74 43 Q84 45 91 38')}${cheek(80, 38, 3.4)}
      <g class="leg">${p('M24 60 q-4 10 8 10 h8 M62 60 l4 10 h9', 'none', 'stroke-width="5"')}${p('M24 60 q-4 10 8 10 h8 M62 60 l4 10 h9', 'none', 'stroke="#dcb964" stroke-width="1.6"')}</g>`),
    calapet: () => svg(100, 74, `
      ${p('M10 54 Q12 26 44 24 Q56 10 74 12 Q94 16 94 38 Q92 58 66 62 H26 Q10 62 10 54Z', '#efe6cf')}
      ${bare('<path d="M20 46 q4 -10 14 -8 q4 8 -6 12 q-8 2 -8 -4Z M38 32 q8 -6 14 0 q0 8 -8 8 q-8 0 -6 -8Z M44 48 q8 -4 12 2 q-2 8 -10 6 q-6 -2 -2 -8Z M62 18 q6 -4 8 0 q-2 6 -8 6Z M60 40 q6 -4 9 1 q-1 6 -7 5Z" fill="#3f9a5f"/>')}
      ${bare(times(6, (i) => `<circle cx="${22 + i * 9}" cy="${42 + (i % 3) * 5}" r="1.4" fill="#d8604a"/>`))}
      <circle cx="78" cy="23" r="9.5" fill="#d8e27a"/><g class="eyes" stroke="none"><ellipse cx="80" cy="23" rx="5.6" ry="3" fill="#2b2b45"/><circle cx="82" cy="22" r="1.1" fill="#fff"/></g>
      <g class="thr">${p('M66 60 Q80 52 92 46 Q90 58 78 62Z', '#fffaf0', 'stroke-width="1.4"')}</g>${p('M74 43 Q86 46 93 37')}${cheek(82, 37, 3.2)}<g class="leg">${p('M22 60 q-6 9 6 9 h9 M64 60 l3 9 h10', 'none', 'stroke-width="5"')}${p('M22 60 q-6 9 6 9 h9 M64 60 l3 9 h10', 'none', 'stroke="#efe6cf" stroke-width="1.6"')}</g>`),
    capgros: (o = {}) => svg(90, 46, `
      ${p('M40 14 Q22 22 4 10 Q8 24 4 36 Q24 28 42 32Z', '#a98a4a', 'class="tail"')}${o.legs ? p('M44 34 l-6 9 h-6 M50 36 l-2 8 h-6', 'none', 'stroke-width="3.4"') : ''}
      <ellipse cx="58" cy="23" rx="24" ry="16" fill="#c9a556"/>${bare('<circle cx="50" cy="16" r="3" fill="#5e7d3c"/><circle cx="60" cy="13" r="2.4" fill="#5e7d3c"/><circle cx="48" cy="28" r="2.4" fill="#5e7d3c"/>')}${eye(69, 19, 4.4)}${p('M70 30 q5 0 8 -4')}`),
    // ---- fish
    anfos: (o = {}) => svg(120, 76, `
      ${p('M28 38 L6 20 Q12 38 6 58Z', '#7a4a33', 'class="tail"')}${p('M38 20 Q56 2 88 14 L84 24Z', '#7a4a33')}${p('M50 60 q4 14 18 12 l2 -12Z', '#7a4a33')}
      ${p('M22 38 Q40 12 78 14 Q108 20 116 42 Q106 62 76 64 Q42 66 22 38Z', '#96603f')}
      ${bare('<path d="M40 30 q6 -6 12 0 q-4 6 -12 0Z M58 24 q8 -4 12 2 q-6 5 -12 -2Z M52 44 q8 -5 13 1 q-6 6 -13 -1Z M72 34 q7 -4 11 1 q-5 5 -11 -1Z M38 46 q5 -3 8 1 q-4 4 -8 -1Z M68 52 q6 -3 10 1 q-5 5 -10 -1Z" fill="#e6c58a" opacity=".9"/>')}
      ${o.open ? p('M92 46 Q112 34 114 40 Q104 48 114 56 Q104 66 88 60Z', '#7a2f3a') : ''}<g class="jaw">${p('M98 52 Q110 52 116 42 Q112 60 96 60Z', '#d9a56f')}</g>${p('M74 42 q-12 2 -14 12 q12 0 18 -6Z', '#b97b4f', 'class="fin"')}${eye(97, 33, 5, 0.62)}`),
    sard: () => svg(100, 72, `
      ${p('M24 36 L6 20 Q12 36 6 54Z', '#8fa3b3', 'class="tail"')}${p('M34 16 Q54 0 78 16Z', '#8fa3b3')}${p('M46 58 q8 10 20 2Z', '#8fa3b3')}
      ${p('M20 36 Q36 8 64 10 Q88 16 95 38 Q86 60 62 62 Q36 62 20 36Z', '#d6e1e8')}
      ${bare('<path d="M38 18 Q34 36 38 54 M50 12 Q46 36 50 60 M62 11 Q58 34 62 58 M74 15 Q70 30 73 46" stroke="#6b7c8c" stroke-width="3.4" fill="none"/><ellipse cx="25" cy="36" rx="4" ry="7" fill="#3a3a5c"/>')}
      ${eye(83, 31, 4.4)}${p('M88 43 q4 0 7 -4')}${p('M88 43 l3 2 M90 42 l3 2', 'none', 'stroke="#fff" stroke-width="2"')}${p('M66 38 q-10 2 -11 10 q9 0 14 -5Z', '#b4c5d1', 'class="fin"')}`),
    cavallet: () => svg(60, 110, `
      <g class="curl">${p('M30 60 Q20 80 30 90 Q42 98 42 86 Q38 78 34 86', 'none', 'stroke-width="10.5"')}${p('M30 60 Q20 80 30 90 Q42 98 42 86 Q38 78 34 86', 'none', 'stroke="#f2b13c" stroke-width="6"')}</g>
      <g class="fin">${p('M16 44 Q4 46 6 58 Q14 60 19 56Z', '#ffd98a')}</g>
      ${p('M20 26 Q12 44 20 62 Q32 74 42 60 Q46 46 36 34Z', '#f2b13c')}${bare('<path d="M22 42 h18 M20 49 h22 M21 56 h20 M25 63 h12" stroke="#c9822a" stroke-width="2"/>')}
      ${p('M16 22 L12 10 L20 13 L22 4 L28 11 L36 8 L36 18 Q42 22 56 24 L56 31 Q42 33 36 34 Q22 38 16 22Z', '#f2b13c')}${eye(31, 22, 4.4)}${cheek(34, 30, 2.4)}`),
    // ---- without bones
    ericomar: () => svg(70, 66, `
      <g class="spines">${times(23, (i) => { const a = Math.PI * 2 * i / 23, r = 30 - (i % 2) * 5; return p(`M${35 + Math.cos(a) * 14} ${34 + Math.sin(a) * 14} L${(35 + Math.cos(a) * r).toFixed(1)} ${(34 + Math.sin(a) * r).toFixed(1)}`, 'none', 'stroke="#4b2c6b" stroke-width="3"'); })}</g>
      <circle cx="35" cy="34" r="16" fill="#7a4aa6"/>${eye(29, 32, 4.2)}${eye(41, 32, 4.2)}${p('M32 41 q3 3 6 0')}`),
    llagost: () => svg(110, 64, `
      ${p('M96 16 Q104 2 108 4 M92 15 Q94 2 100 0', 'none', 'stroke-width="2"')}
      ${p('M10 40 Q30 24 70 26 L76 44 Q40 52 10 40Z', '#9ccc52')}${p('M8 38 Q34 20 72 26 Q50 38 8 38Z', '#6fae3f')}
      ${p('M70 24 Q80 14 94 16 Q104 22 98 38 Q88 48 74 44Z', '#9ccc52')}${eye(93, 24, 4.4)}${p('M92 37 q5 0 7 -3')}
      <g class="leg">${p('M62 42 L36 16 L22 58 h8', 'none', 'stroke-width="7"')}${p('M62 42 L36 16 L22 58 h8', 'none', 'stroke="#6fae3f" stroke-width="3.4"')}</g>${p('M74 46 l-4 12 h6 M86 44 l4 13 h6', 'none', 'stroke-width="3.2"')}`),
    artemia: () => svg(90, 56, `
      ${p('M50 26 Q24 22 6 40 L2 34 M6 40 L4 48', 'none', 'stroke-width="8"')}${p('M50 26 Q24 22 6 40', 'none', 'stroke="#ff9f7a" stroke-width="4"')}
      <g class="fringe">${times(8, (i) => p(`M${34 + i * 5} 32 q-3 9 -8 ${13 + (i % 2) * 3}`, 'none', 'stroke="#ff7f5e" stroke-width="3"'))}</g>
      ${p('M40 22 Q60 12 80 20 Q88 26 80 34 Q60 38 40 32Z', '#ffb394')}${p('M80 20 q8 -10 6 -14 M76 19 q2 -9 -2 -13', 'none', 'stroke-width="2"')}${eye(79, 26, 4.6)}`),
    microalga: () => svg(70, 46, bare([[12, 14, 6], [27, 8, 4], [40, 16, 7], [58, 10, 5], [20, 32, 5], [36, 36, 4], [52, 32, 7]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 ? '#3fae5a' : '#8fdc62'}" stroke="var(--ink)" stroke-width="1.6"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.28}" fill="#eaffd8"/>`).join(''))),
    // ---- plants
    herba: () => svg(70, 50, `<g class="sway">${p('M8 48 Q8 26 2 14 Q16 24 18 48Z M20 48 Q22 20 16 4 Q32 20 32 48Z M34 48 Q38 24 48 8 Q50 28 46 48Z M46 48 Q52 30 66 20 Q62 36 58 48Z', '#6cbf4b')}</g>`),
    posidonia: () => svg(80, 110, `<g class="sway">${p('M30 100 Q14 60 22 12 Q32 8 32 16 Q28 60 40 100Z', '#3d8f4e')}${p('M40 100 Q38 50 52 4 Q62 4 60 12 Q50 54 50 100Z', '#58ad5c')}${p('M24 100 Q4 74 6 40 Q14 36 16 44 Q18 76 34 100Z', '#58ad5c')}${p('M50 100 Q60 70 74 38 Q82 40 78 48 Q66 76 58 100Z', '#3d8f4e')}</g>
      ${p('M20 98 Q40 88 62 98 L58 104 H24Z', '#9b6b43')}${p('M28 104 l-4 6 M40 104 v6 M52 104 l5 6', 'none', 'stroke="#9b6b43" stroke-width="3"')}`),
    alzina: () => svg(100, 110, `${p('M44 108 Q48 80 40 62 L60 62 Q54 82 60 108Z', '#7b5a41')}<g class="sway">${p('M50 6 Q72 2 78 20 Q98 24 94 44 Q96 66 72 66 Q56 74 42 68 Q18 74 12 54 Q2 40 18 28 Q22 6 50 6Z', '#3f7d4a')}${bare('<path d="M26 30 q8 -10 18 -4 M56 22 q10 -6 16 4 M30 52 q10 -8 18 0 M62 50 q10 -8 18 -2" stroke="#6bab66" stroke-width="4" fill="none" stroke-linecap="round"/>')}${[[30, 42], [54, 38], [74, 40], [48, 58]].map(([x, y]) => `<g transform="translate(${x} ${y})">${p('M-3.6 0 h7.2 Q3 9 0 10 Q-3 9 -3.6 0Z', '#d9a24e', 'stroke-width="1.6"')}${p('M-4.4 0 q4.4 -5 8.8 0Z', '#8a6242', 'stroke-width="1.6"')}</g>`).join('')}</g>`),
    pi: () => svg(90, 120, `${p('M38 118 Q46 80 40 46 L52 46 Q50 84 56 118Z', '#a5714d')}<g class="sway">${p('M46 4 Q66 4 68 18 Q88 20 84 36 Q90 52 66 54 Q46 62 28 54 Q4 54 8 38 Q4 22 22 20 Q26 4 46 4Z', '#6fa84f')}${bare('<path d="M22 34 l8 -8 8 8 M46 22 l8 -8 8 8 M52 44 l8 -8 8 8" stroke="#a9d277" stroke-width="3.4" fill="none"/>')}</g>${[[24, 48], [68, 48]].map(([x, y]) => p(`M${x - 6} ${y} q6 -7 12 0 q0 12 -6 15 q-6 -3 -6 -15Z`, '#b0763f', 'stroke-width="2"')).join('')}`),
    ullastre: () => svg(100, 110, `${p('M36 108 Q50 92 38 74 Q32 62 40 54 L50 70 L60 52 Q68 62 58 78 Q56 96 68 108Z', '#9a8a78')}<g class="sway">${p('M50 8 Q70 0 80 18 Q98 26 90 46 Q92 62 70 62 Q50 70 32 62 Q8 64 10 44 Q4 24 24 20 Q32 2 50 8Z', '#8fae87')}${bare(times(12, (i) => `<ellipse cx="${20 + (i * 31) % 64}" cy="${20 + (i * 19) % 38}" rx="6" ry="2" fill="${i % 2 ? '#c8dcbc' : '#6d9068'}" transform="rotate(${i * 40} ${20 + (i * 31) % 64} ${20 + (i * 19) % 38})"/>`))}${[[28, 40], [48, 28], [70, 42], [56, 54]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="4.4" fill="#4b3a6b" stroke-width="1.4"/>`).join('')}</g>`),
    arbocera: () => svg(100, 110, `${p('M42 108 Q48 80 38 60 L58 60 Q54 84 60 108Z', '#b5563f')}${p('M48 104 Q51 84 47 68', 'none', 'stroke="#d98565" stroke-width="2.4"')}<g class="sway">${p('M50 6 Q74 2 80 22 Q98 28 92 48 Q92 66 70 66 Q50 72 32 66 Q8 66 10 46 Q4 26 24 22 Q30 4 50 6Z', '#3f9a55')}
      ${bare(times(16, (i) => { const x = 18 + (i * 37) % 68, y = 16 + (i * 23) % 44; return `<ellipse cx="${x}" cy="${y}" rx="5.4" ry="2.2" fill="${i % 3 ? '#5fb86c' : '#2f7f45'}" transform="rotate(${(i * 47) % 120 - 60} ${x} ${y})"/>`; }))}
      ${[[27, 38], [73, 34], [52, 56]].map(([x, y]) => FRUITS(x, y, 1)).join('')}${[[48, 20], [82, 50], [30, 56]].map(([x, y]) => BELLS(x, y, 1)).join('')}</g>`),
  };
  Object.assign(CR, {
    // ---- little ones and things of their lives
    ous: () => svg(90, 44, [[18, 28], [36, 30], [54, 29], [72, 28], [27, 16], [45, 16], [63, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fffaf0"/>`).join('')),
    ou: () => svg(50, 60, `${p('M25 5 C38 5 43 26 43 37 Q42 55 25 55 Q8 55 7 37 C7 26 12 5 25 5Z', '#f6ead2')}${bare('<circle cx="18" cy="36" r="2.4" fill="#b98350"/><circle cx="30" cy="28" r="2" fill="#b98350"/><circle cx="31" cy="44" r="2.6" fill="#b98350"/>')}`),
    poll: () => svg(80, 80, `${p('M16 60 Q12 30 34 28 Q34 8 52 10 Q70 14 66 34 Q74 72 42 74 Q22 74 16 60Z', '#d8d3da')}${bare('<path d="M26 46 q4 5 8 0 M30 58 q4 5 8 0 M44 60 q4 5 8 0" stroke="#a9a2b0" stroke-width="2.4" fill="none"/>')}${eye(56, 24, 4.6)}${p('M65 24 Q76 25 74 35 Q69 32 64 32Z', '#8b93a8')}`),
    niu: () => svg(110, 40, `${p('M6 10 Q54 26 104 10 Q98 38 54 38 Q12 38 6 10Z', '#9b7348')}${p('M12 16 l30 14 M30 18 l40 14 M98 16 l-34 16 M78 18 l-40 15 M54 21 l10 14', 'none', 'stroke-width="2"')}`),
    pollnegre: () => svg(90, 84, `${p('M12 64 Q8 34 34 32 Q36 10 56 12 Q74 16 70 38 Q78 76 44 78 Q18 78 12 64Z', '#4b4658')}${p('M14 60 Q30 40 50 46 Q48 68 24 74Z', '#33303f', 'class="wing"')}${p('M38 30 Q40 12 56 12 Q70 14 70 28 Q56 36 38 30Z', '#d8d3da')}${eye(60, 24, 4.4)}${p('M69 24 Q80 25 78 36 Q73 32 68 32Z', '#8b93a8')}`),
    flamencvol: () => svg(150, 60, `${p('M44 34 L6 38 M44 36 L4 44', 'none', 'stroke="#e0557f" stroke-width="3.4"')}${p('M88 30 Q110 26 124 22', 'none', 'stroke-width="11"')}${p('M88 30 Q110 26 124 22', 'none', 'stroke="#ff9dbb" stroke-width="6.5"')}
      <g class="wing wl">${p('M66 28 Q50 4 26 2 Q36 20 48 34Z', '#f2648f')}${p('M26 2 Q34 12 42 16 L48 9Z', '#2b2b45')}</g>${p('M38 36 Q58 22 92 26 Q98 34 84 40 Q58 48 38 36Z', '#ff9dbb')}<g class="wing wr">${p('M70 30 Q78 4 104 0 Q100 20 86 34Z', '#f2648f')}${p('M104 0 Q100 12 94 18 L88 9Z', '#2b2b45')}</g>
      ${p('M122 17 Q130 12 137 18 Q138 26 128 27 Q122 26 122 17Z', '#ff9dbb')}${p('M136 18 Q147 20 145 32 Q140 30 134 26Z', '#fff0e4', 'stroke-width="2"')}${dot(131, 19, 2)}`),
    tord: () => svg(100, 72, `${p('M4 50 L26 38 L30 48 L10 60Z', '#7d6248', 'class="tail"')}${p('M20 46 Q30 18 58 16 Q80 14 82 30 Q82 56 52 60 Q28 60 20 46Z', '#fbefd9')}${p('M20 46 Q30 18 58 16 Q80 14 82 28 Q60 28 50 42 Q36 50 20 46Z', '#9a7a58')}${bare([[52, 48], [62, 44], [70, 38], [58, 54], [68, 50], [46, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#6b4a30"/>`).join(''))}
      <g class="wing">${p('M20 46 Q34 30 54 34 Q50 48 30 52Z', '#7d6248')}</g>${p('M81 25 L94 29 L81 33Z', '#e8a92c', 'stroke-width="2"')}${dot(72, 25, 3)}${p('M48 60 v8 m-4 0 h9 M58 58 v10 m-4 0 h9', 'none', 'stroke-width="2.6"')}`),
    // ---- things of the places
    bush: () => svg(110, 74, `${p('M8 70 Q-4 48 16 38 Q16 14 42 18 Q58 -2 76 16 Q102 14 98 40 Q112 54 100 70Z', '#4f9a55')}${bare('<path d="M24 44 q8 -10 18 -4 M56 28 q10 -8 18 0 M66 54 q10 -8 18 0 M34 60 q8 -6 14 0" stroke="#85c97c" stroke-width="4" fill="none" stroke-linecap="round"/>')}`),
    branca: () => svg(130, 40, `${p('M2 14 Q50 8 84 20 Q104 26 128 18 L126 24 Q104 34 80 28 Q46 18 2 26Z', '#8a6242')}${p('M60 14 Q66 0 78 2 Q78 12 66 17Z M96 24 Q104 10 116 10 Q114 22 102 28Z M40 20 Q44 34 58 36 Q56 22 46 18Z', '#4f9a55', 'stroke-width="2"')}`),
    stone: () => svg(110, 70, `${p('M6 66 Q2 36 28 22 Q52 2 78 18 Q108 32 104 66Z', '#a5a1a8')}${p('M28 40 q10 -12 24 -10 M66 50 q8 -4 16 2', 'none', 'stroke="#d5d2d8" stroke-width="4"')}`),
    reeds: () => svg(90, 100, `<g class="sway">${p('M12 98 Q16 50 6 22 Q24 44 24 98Z M34 98 Q34 40 44 10 Q48 50 46 98Z M58 98 Q62 48 80 26 Q74 60 70 98Z', '#7fae4a')}${p('M26 98 V24 M54 98 V18 M76 98 V40', 'none', 'stroke-width="3"')}<rect x="21" y="8" width="10" height="26" rx="5" fill="#8a5a34"/><rect x="49" y="2" width="10" height="26" rx="5" fill="#8a5a34"/><rect x="71" y="26" width="10" height="24" rx="5" fill="#8a5a34"/></g>`),
    cave: () => svg(120, 84, `${p('M4 82 Q-2 38 30 22 Q58 -4 90 20 Q122 38 116 82Z', '#7d7f96')}${p('M30 82 Q28 46 60 44 Q92 46 90 82Z', '#2f2f4a', 'stroke-width="2"')}`),
    crest: () => svg(120, 60, `${p('M2 56 Q8 20 34 16 Q30 36 48 36 Q60 8 86 10 Q78 32 96 34 Q112 38 118 56Z', '#8fd4ee')}${p('M34 16 Q46 12 50 22 M86 10 Q100 8 102 20', 'none', 'stroke="#fff" stroke-width="4"')}`),
    pinya: () => svg(80, 100, `${p('M40 2 V16', 'none', 'stroke-width="6"')}${p('M40 14 Q74 26 70 58 Q64 88 40 98 Q16 88 10 58 Q6 26 40 14Z', '#b0763f')}<g class="scales">${[[40, 26], [26, 38], [54, 38], [40, 48], [22, 58], [58, 58], [40, 70], [28, 80], [52, 80]].map(([x, y]) => p(`M${x - 11} ${y - 4} Q${x} ${y + 12} ${x + 11} ${y - 4} Q${x} ${y - 11} ${x - 11} ${y - 4}Z`, '#d29a5e', 'stroke-width="2"')).join('')}</g>`),
    pinyo: () => svg(40, 40, `${p('M20 34 Q8 30 12 16 Q18 6 26 14 Q32 28 20 34Z', '#6b4a30')}${p('M22 12 Q34 2 36 10 Q34 18 27 18Z', '#ecd9b4', 'stroke-width="2"')}`),
    forat: () => svg(100, 70, `${p('M4 14 Q50 0 96 14 Q94 66 50 66 Q6 66 4 14Z', '#5d3f2e')}${p('M4 14 Q50 26 96 14 Q50 2 4 14Z', '#3a271d', 'stroke-width="2"')}<g transform="translate(26 30) scale(.62)">${p('M8 26 Q16 8 28 20 Q38 34 50 20 Q60 8 70 16', 'none', 'stroke-width="13"')}${p('M8 26 Q16 8 28 20 Q38 34 50 20 Q60 8 70 16', 'none', 'stroke="#f0a0a8" stroke-width="8"')}${eye(68, 14, 4)}</g>`),
    carn: () => svg(110, 66, `${p('M10 58 Q0 40 18 30 Q34 8 66 14 Q98 18 102 42 Q102 58 84 60 H22Z', '#c65a56')}${p('M30 20 Q26 40 34 58 M48 13 Q44 36 50 60 M66 14 Q64 36 68 60 M84 20 Q82 40 84 60', 'none', 'stroke="#fff6e4" stroke-width="7"')}${p('M12 56 q-10 -2 -8 6 q6 4 12 -2', '#fff6e4', 'stroke-width="2"')}`),
    fanal: (o = {}) => svg(60, 130, `${p('M30 126 V36 M18 126 H42', 'none', 'stroke-width="7"')}${p('M14 34 L20 12 H40 L46 34Z', o.off ? '#5a5a7a' : '#ffe27a')}${p('M16 12 Q30 -2 44 12Z', '#3a3a5c')}`),
    fanaloff: () => CR.fanal({ off: true }),
    sol: () => svg(90, 90, `<g class="rays">${times(10, (i) => { const a = Math.PI * 2 * i / 10; return p(`M${(45 + Math.cos(a) * 30).toFixed(1)} ${(45 + Math.sin(a) * 30).toFixed(1)} L${(45 + Math.cos(a) * 41).toFixed(1)} ${(45 + Math.sin(a) * 41).toFixed(1)}`, 'none', 'stroke="#ffb21c" stroke-width="7"'); })}</g><circle cx="45" cy="45" r="24" fill="#ffd23f"/>${eye(37, 43, 4)}${eye(53, 43, 4)}${p('M38 52 q7 7 14 0')}`),
    nuvol: () => svg(120, 76, `${p('M22 68 Q0 66 6 46 Q10 32 26 34 Q30 8 58 10 Q82 10 86 30 Q112 28 114 50 Q112 68 94 68Z', '#dcecf8')}${eye(48, 42, 4.4)}${eye(66, 42, 4.4)}${p('M52 52 q5 5 10 0')}`),
    llavor: () => svg(50, 50, `${p('M25 4 Q46 18 42 34 Q36 48 24 46 Q8 44 8 28 Q10 12 25 4Z', '#b5713f')}${p('M20 16 Q14 24 16 34', 'none', 'stroke="#e6ab78" stroke-width="4"')}`),
    panxa: () => svg(80, 80, `<circle cx="40" cy="40" r="36" fill="#ffd9c9"/><circle cx="40" cy="42" r="25" fill="#ffb9a6" stroke-width="2"/>${p('M26 50 Q22 32 40 28 Q58 28 56 44 Q52 58 40 56 Q30 56 34 48', '#fff4e8')}${p('M43 40 q4 3 7 0', 'none', 'stroke-width="2.4"')}`),
    test: () => svg(110, 110, `${p('M20 40 H90 L82 104 H28Z', '#d9784a')}${p('M14 30 H96 V44 H14Z', '#e98d5e')}`),
    ferrereter: () => CR.ferreret({ eggs: true }),
    flamencgris: () => CR.flamenc({ grey: true }),
    capgrospotes: () => CR.capgros({ legs: true }),
    abella: () => svg(80, 60, `<g class="wing">${p('M34 22 Q24 0 40 4 Q50 8 44 24Z M44 22 Q50 -2 62 8 Q66 16 52 26Z', '#e8f6ff')}</g>${p('M8 34 L16 30 V40Z', '#3a3a5c')}<ellipse cx="40" cy="35" rx="26" ry="16" fill="#ffd23f"/>${p('M28 21 Q24 35 28 49 M42 19 Q38 35 42 51', 'none', 'stroke-width="6"')}${eye(56, 32, 4.4)}${p('M56 41 q4 1 6 -2')}`),
    cuc: () => svg(80, 40, `${p('M8 26 Q16 8 28 20 Q38 34 50 20 Q60 8 70 16', 'none', 'stroke-width="13"')}${p('M8 26 Q16 8 28 20 Q38 34 50 20 Q60 8 70 16', 'none', 'stroke="#f0a0a8" stroke-width="8"')}${eye(68, 14, 3.6)}`),
    moscard: () => svg(60, 50, `<g class="wing">${p('M26 20 Q14 2 28 4 Q36 8 32 20Z M34 20 Q42 0 50 8 Q50 16 38 22Z', '#e8f6ff')}</g>${p('M10 32 Q24 18 42 24 L40 32 Q24 38 10 32Z', '#6d6480')}<circle cx="43" cy="27" r="6.5" fill="#6d6480"/>${p('M49 29 l9 6 M24 33 l-6 12 M32 33 v13 M38 32 l6 12', 'none', 'stroke-width="1.8"')}${eye(45, 26, 3)}`),
    medusa: () => svg(70, 90, `<g class="sway">${p('M20 38 q-6 16 2 26 q5 10 -2 20 M35 40 q-5 18 1 28 q4 10 -2 18 M50 38 q6 14 -2 26 q-4 10 3 20', 'none', 'stroke="#c79be0" stroke-width="5"')}</g>${p('M8 38 Q8 8 35 8 Q62 8 62 38 Q48 46 35 40 Q22 46 8 38Z', '#e3c4f2')}${eye(28, 28, 3.6)}${eye(42, 28, 3.6)}`),
  });

  // ---------- the birds of the beak workshop: a big head with no beak (the beak goes at MOUTH) and the five beaks ----------
  // Each head is 200 × 170, looking right and a little down; a beak is drawn from its root at (0,0), about 90 long.
  const MOUTH = { flamenc: [146, 70], trencapinyons: [146, 82], puput: [140, 84], voltor: [150, 78], oreneta: [144, 84] };
  const head = (body, o = '') => `<g ${O} style="stroke-width:3.4">${body}</g>${o}`;
  const HEADS = {
    flamenc: head(`<path d="M10 172 Q0 110 40 98 Q84 86 84 62" fill="none" stroke-width="42"/><path d="M10 172 Q0 110 40 98 Q84 86 84 62" fill="none" stroke="#ff9dbb" stroke-width="35"/>
      ${p('M62 62 Q66 24 108 26 Q148 30 150 68 Q146 98 108 98 Q66 96 62 62Z', '#ff9dbb')}`) + bigEye(112, 58),
    trencapinyons: head(`${p('M6 172 Q-2 110 40 74 Q70 28 112 36 Q152 46 150 86 Q150 126 118 172Z', '#e0503f')}${p('M60 172 Q88 126 142 112 Q134 146 118 172Z', '#f2987b', 'stroke-width="2"')}`) + bigEye(108, 74),
    puput: head(`<g class="crest">${[-52, -34, -16, 2, 20].map((a) => `<g transform="rotate(${a} 92 66)">${p('M84 54 L82 -2 Q92 -18 102 -2 L100 54Z', '#f3a25c')}${p('M82 4 Q92 -18 102 4Z', '#2b2b45')}</g>`).join('')}</g>
      ${p('M10 172 Q12 118 46 90 Q60 52 104 54 Q144 60 144 90 Q140 124 104 126 Q92 140 92 172Z', '#f3a25c')}`) + bigEye(108, 80),
    voltor: head(`${p('M2 172 Q-4 128 34 112 Q60 100 92 118 Q108 140 100 172Z', '#443f52')}${p('M34 116 Q24 96 48 92 Q82 92 106 118 Q88 138 58 132Z', '#a88a72')}${p('M54 104 Q50 40 106 36 Q150 42 154 82 Q146 110 110 112 Q84 126 54 104Z', '#e9c9b8')}
      ${p('M56 78 Q58 38 106 36 Q122 38 130 46 Q98 52 88 74 Q76 92 56 78Z', '#5a4a4a')}`) + bigEye(118, 68),
    oreneta: head(`${p('M0 172 Q2 112 44 86 Q66 44 108 48 Q148 56 148 92 Q146 128 112 172Z', '#31539a')}${p('M62 172 Q84 122 146 98 Q144 136 112 172Z', '#d2513c')}${p('M66 172 Q88 158 118 160 L112 172Z', '#fff3e0', 'stroke-width="2"')}`) + bigEye(112, 80),
  };
  function bigEye(x, y) { return `<g class="lids"><circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="var(--ink)" stroke-width="3"/><g class="eyes"><circle cx="${x + 3}" cy="${y + 1}" r="6.6" fill="#2b2b45"/><circle cx="${x + 5.5}" cy="${y - 2}" r="2.2" fill="#fff"/></g></g>`; }
  const BEAK = {
    filter: `<g ${O} style="stroke-width:3.4"><g class="low">${p('M-6 14 Q34 14 40 42 Q42 66 34 78 Q20 66 18 44 Q12 32 -4 30Z', '#f7d6c4')}</g>${p('M-6 -14 Q48 -14 60 26 Q66 58 40 80 Q46 48 34 26 Q18 12 -6 14Z', '#fff0e4')}${p('M61 34 Q64 60 40 80 Q46 60 43 42Z', '#2b2b45')}${bare(times(7, (i) => `<path d="M${22 + i * 3} ${22 + i * 7} l-7 3" stroke="#c98f7a" stroke-width="2.4"/>`))}</g>`,
    cross: `<g ${O} style="stroke-width:3.4"><g class="low">${p('M-6 4 Q34 12 62 -16 Q60 22 -6 28Z', '#9a91a0')}</g><g class="top">${p('M-6 -18 Q46 -18 62 30 Q34 8 -6 8Z', '#7d7480')}</g></g>`,
    long: `<g ${O} style="stroke-width:3.4"><g class="low">${p('M-4 6 Q62 10 106 46 Q60 24 -4 16Z', '#7a7082')}</g><g class="top">${p('M-4 -8 Q66 -6 108 44 Q60 14 -4 8Z', '#5a5160')}</g></g>`,
    hook: `<g ${O} style="stroke-width:3.4"><g class="low">${p('M-6 10 Q28 12 44 18 Q30 32 -6 30Z', '#6f7790')}</g><g class="top">${p('M-6 -18 Q50 -24 66 8 Q72 36 56 48 Q54 26 40 18 Q18 14 -6 14Z', '#8b93a8')}</g>${bare('<circle cx="16" cy="-4" r="3" fill="#3a3a5c"/>')}</g>`,
    wide: `<g ${O} style="stroke-width:3.4"><g class="low">${p('M-6 2 Q14 6 34 8 Q18 26 -8 24Z', '#5c5366')}</g><g class="top">${p('M-6 -14 Q18 -14 36 6 Q14 6 -6 4Z', '#3f3a52')}</g></g>`,
  };
  const BOX = { filter: '-12 -22 88 108', cross: '-16 -28 90 64', long: '-10 -20 124 76', hook: '-14 -30 92 84', wide: '-24 -28 84 64' };
  const beakIcon = (id) => `<svg viewBox="${BOX[id]}" class="beak-i" aria-hidden="true">${BEAK[id]}</svg>`;
  const FOOT = {
    long: `<path d="M42 2 V56 M42 56 V94 M42 94 h16 M42 94 h-10" stroke-width="7"/><circle cx="42" cy="52" r="6" fill="#f2648f" stroke-width="2.4"/>`,
    claws: `<path d="M45 4 V46" stroke-width="16"/><path d="M45 46 Q18 50 16 80 M45 46 V84 M45 46 Q72 50 76 80" stroke-width="10"/><path d="M16 78 q-6 10 4 16 M45 82 q-7 8 3 14 M76 78 q6 10 -5 16" stroke-width="5"/>`,
    web: `<path d="M45 4 V44" stroke-width="9"/><path d="M45 42 L10 84 Q24 78 30 90 Q38 80 46 92 Q54 80 62 90 Q68 78 82 84Z" fill="#f0a36b" stroke-width="3"/><path d="M45 44 L30 88 M45 44 L62 88" stroke-width="2.6"/>`,
    perch: `<path d="M2 74 Q50 66 98 74" stroke="#8a6242" stroke-width="13"/><path d="M50 4 V56" stroke-width="6"/><path d="M50 56 Q30 54 24 78 Q24 84 30 84 M50 56 Q48 70 50 86 M50 56 Q70 54 76 78 Q76 84 70 84" stroke-width="5.4"/>`,
  };
  const footIcon = (id) => `<svg viewBox="0 0 100 100" class="foot-i" aria-hidden="true"><g stroke="var(--leg, #8a5a6e)" stroke-linecap="round" stroke-linejoin="round" fill="none">${FOOT[id]}</g></svg>`;

  // ---------- the places: soft shapes that stretch with the stage (no outlines), and what stands in them ----------
  const land = (body) => `<svg class="land" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
  const path = (d, v, more = '') => `<path d="${d}" fill="var(--${v})" ${more}/>`;
  const PLACE = {
    wood: () => land(`${path('M0 52 Q12 34 26 46 Q38 22 54 42 Q70 26 82 44 Q92 36 100 48 V100 H0Z', 'far')}${path('M0 66 Q26 54 52 64 Q78 72 100 60 V100 H0Z', 'mid')}${path('M0 80 Q40 70 100 78 V100 H0Z', 'near')}`),
    shore: () => land(`${path('M0 44 L14 24 L24 36 L38 14 L54 40 L68 30 L84 46 L100 40 V100 H0Z', 'rock')}${path('M36 17 L38 14 L41 20 L38 24Z M13 26 L14 24 L17 28Z', 'snow')}${path('M0 60 Q40 50 100 58 V100 H0Z', 'mid')}${path('M36 69 Q34 61 60 60 Q90 59 104 63 V77 Q80 82 58 79 Q38 77 36 69Z', 'pink')}${path('M0 82 Q30 76 60 86 Q80 90 100 84 V100 H0Z', 'near')}${path('M0 92 Q24 84 44 92 Q52 96 50 100 H0Z', 'pool')}`),
    sea: () => land(`${path('M0 24 Q12 20 25 24 T50 24 T75 24 T100 24 V100 H0Z', 'water')}${path('M0 46 Q25 40 50 46 T100 46 V100 H0Z', 'deep')}${path('M0 84 Q30 76 60 84 Q82 88 100 80 V100 H0Z', 'sand')}`),
    islet: () => land(`${path('M0 40 H100 V100 H0Z', 'water')}${path('M0 62 Q20 40 44 46 Q74 44 100 66 V100 H0Z', 'rockl')}${path('M0 76 Q50 60 100 78 V100 H0Z', 'near')}`),
    salt: () => land(`${path('M0 38 Q30 28 60 36 Q80 40 100 32 V100 H0Z', 'far')}${path('M0 46 H100 V100 H0Z', 'pink')}${path('M0 58 L100 54 V57 L0 62Z M0 90 L100 84 V88 L0 95Z', 'salt')}`),
    pond: () => land(`${path('M0 30 L16 12 L30 26 L48 8 L66 28 L84 14 L100 28 V100 H0Z', 'rock')}${path('M0 46 Q18 36 40 48 L46 100 H0Z', 'rockl')}${path('M100 50 Q84 44 74 58 L66 100 H100Z', 'rockl')}${path('M0 70 Q50 60 100 70 V100 H0Z', 'pool')}`),
    nest: () => land(`${path('M0 62 L18 38 L34 58 L56 30 L76 54 L100 40 V100 H0Z', 'rock')}${path('M0 84 Q14 72 28 80 Q42 66 58 78 Q74 68 86 80 Q96 76 100 82 V100 H0Z', 'near')}`),
    beach: () => land(`${path('M0 40 H100 V64 H0Z', 'water')}${path('M0 60 Q25 54 50 60 T100 58 V100 H0Z', 'sand')}`),
    soil: () => land(`${path('M0 38 Q20 26 46 36 Q72 26 100 36 V60 H0Z', 'far')}${path('M0 46 Q50 41 100 46 V100 H0Z', 'soil')}${path('M0 46 Q50 41 100 46 V51 Q50 46 0 51Z', 'near')}`),
  };

  window.ReserveArt = {
    draw: (id, o) => (CR[id] ? CR[id](o) : ''), has: (id) => !!CR[id], get ids() { return Object.keys(CR); }, place: (id) => PLACE[id](),
    MOUTH, beakIcon, footIcon, beak: (id) => BEAK[id],
    // the head alone, or with a beak on
    head: (bird, beak) => `<svg class="head" viewBox="-6 -30 270 206" aria-hidden="true">${HEADS[bird]}${beak ? `<g class="bk" transform="translate(${MOUTH[bird]})">${BEAK[beak]}</g>` : `<g class="bk none" transform="translate(${MOUTH[bird]})"><text x="26" y="24" font-size="44" font-weight="700" fill="var(--on-light)" text-anchor="middle">?</text></g>`}</svg>`,
    svg, p, eye, dot, bare, cheek, times, O, FRUITS, BELLS,
    add: (more) => Object.assign(CR, more), PLACE,
  };
})();

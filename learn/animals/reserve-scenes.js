// La Reserva de les Mellis: the places she goes into. Each one is three or four sheets of land that slide a little after her finger,
// with its own plants, its light of the hour, a wind that comes and goes and small lives that carry on alone. Everything she touches
// that is not part of the game answers her too. Only transform and opacity ever move; with "reduce motion" it all stands still.
(function () {
  const M = window.Mellis, A = window.ReserveArt;
  const T = window.ReserveScenes = {};
  // d: how much the sheet moves with the finger · v: its shapes [path, colour] in % of the place (0 to 100 is the stage, what is below
  // is under the bubble) · dec: [drawing, x, y, width in units, flipped?] · zone: what is touched at each height, from the top
  const S = {
    wood: { hour: 'morning', zone: [['sky', 0], ['leaf', 48]], layers: [
      { d: 0.25, soft: 1, v: [['M0 52 Q12 34 26 46 Q38 22 54 42 Q70 26 82 44 Q92 36 100 48 V140 H0Z', 'far']], dec: [['pi', 6, 52, 13], ['alzina', 17, 47, 12], ['talaia', 38, 35, 6], ['pi', 60, 42, 14], ['alzina', 71, 38, 12], ['pi', 92, 45, 15]] },
      { d: 0.55, v: [['M0 66 Q26 54 52 64 Q78 72 100 60 V140 H0Z', 'mid']], dec: [['ullastre', 7, 68, 24], ['garballo', 27, 63, 13], ['paret', 57, 71, 40], ['mata', 93, 66, 20], ['estepa', 43, 67, 12]] },
      { d: 1, v: [['M0 80 Q40 70 100 78 V140 H0Z', 'near']], dec: [['carritx', 3, 88, 15], ['albo', 96, 90, 9], ['mata', 48, 83, 15]] },
      { d: 1.5, front: 1, v: [['M0 112 Q30 104 60 110 Q84 115 100 107 V140 H0Z', 'fore']], dec: [['estepa', 12, 122, 26], ['falguera', 88, 121, 28], ['carritx', 60, 119, 17]] }],
      life: [['swifts', 14], ['ants', 97], ['wall', 57, 62], ['flit', 'papallona', [[43, 58], [96, 66], [12, 100], [27, 52], [60, 98]]], ['snail', 30, 108], ['lady', 48, 74]] },
    shore: { hour: 'noon', zone: [['sky', 0], ['rock', 38], ['water', 60], ['leaf', 80]], layers: [
      { d: 0.2, soft: 1, v: [['M0 44 L14 24 L24 36 L38 14 L54 40 L68 30 L84 46 L100 40 V140 H0Z', 'rock'], ['M36 17 L38 14 L41 20 L38 24Z M13 26 L14 24 L17 28Z', 'lime'], ['M0 47 Q20 42 46 47 Q74 51 100 44 V140 H0Z', 'far']], dec: [['pi', 24, 47, 8], ['pi', 30, 46, 10], ['talaia', 88, 45, 5]] },
      { d: 0.5, v: [['M0 60 Q40 50 100 58 V140 H0Z', 'mid'], ['M36 69 Q34 61 60 60 Q90 59 104 63 V77 Q80 82 58 79 Q38 77 36 69Z', 'pink']], dec: [['paret', 22, 63, 32], ['salicornia', 38, 78, 11], ['salicornia', 90, 64, 9], ['saladina', 31, 72, 9]] },
      { d: 1, v: [['M0 82 Q30 76 60 86 Q80 90 100 84 V140 H0Z', 'near'], ['M0 92 Q24 84 44 92 Q54 104 46 140 H0Z', 'pool']], dec: [['falguera', 4, 88, 16], ['fonoll', 52, 90, 13], ['carritx', 96, 89, 13]] },
      { d: 1.5, front: 1, v: [], dec: [['reeds', 6, 128, 20], ['falguera', 46, 126, 22], ['mata', 90, 124, 26]] }],
      life: [['swifts', 12], ['libel', [[20, 74], [44, 84], [60, 56], [90, 76], [30, 100]]], ['wall', 22, 55], ['ants', 95, 1], ['run', 'corriol', 71, 9]] },
    sea: { hour: 'under', zone: [['sky', 0], ['water', 24], ['sand', 82]], layers: [
      { d: 0.2, soft: 1, v: [['M60 24 Q66 15 76 18 Q86 12 96 24 V30 H60Z', 'far']], dec: [['llaut', 18, 26, 12]] },
      { d: 0.35, v: [['M0 24 Q12 20 25 24 T50 24 T75 24 T100 24 V140 H0Z', 'water']], dec: [] },
      { d: 0.6, soft: 2, v: [['M0 46 Q25 40 50 46 T100 46 V140 H0Z', 'deep'], ['M0 74 Q8 60 18 66 Q26 52 34 70 Q60 80 78 66 Q88 50 100 64 V140 H0Z', 'reef']], dec: [['posidonia', 26, 80, 12], ['posidonia', 40, 82, 14], ['posidonia', 58, 82, 13], ['posidonia', 82, 80, 12]] },
      { d: 1, v: [['M0 84 Q30 76 60 84 Q82 88 100 80 V140 H0Z', 'sand']], dec: [['gorgonia', 96, 88, 14], ['nacra', 53, 88, 8], ['estrella', 36, 97, 9]] },
      { d: 1.5, front: 1, v: [['M0 116 Q28 108 56 114 Q82 119 100 110 V140 H0Z', 'fore']], dec: [['posidonia', 5, 128, 24], ['posidonia', 18, 130, 18], ['posidonia', 93, 129, 25], ['gorgonia', 76, 122, 14]] }],
      life: [['bubbles', [[12, 96], [48, 88], [90, 92]]], ['shoal', 'peixet', 52], ['shoal', 'peixgroc', 72], ['crab', 104, 30], ['gull', 12], ['rays']] },
    islet: { hour: 'golden', zone: [['sky', 0], ['water', 40], ['rock', 56], ['leaf', 74]], layers: [
      { d: 0.2, soft: 1, v: [['M4 41 Q12 30 24 33 Q32 27 40 41Z', 'far'], ['M0 40 H100 V140 H0Z', 'water']], dec: [['llaut', 78, 46, 12]] },
      { d: 0.55, v: [['M0 62 Q20 40 44 46 Q74 44 100 66 V140 H0Z', 'rockl'], ['M8 60 Q22 47 38 51 Q24 55 14 66Z M60 52 Q76 52 88 64 Q74 60 62 61Z', 'rockh']], dec: [['talaia', 42, 48, 9], ['fonoll', 14, 62, 15], ['savina', 82, 62, 21]] },
      { d: 1, v: [['M0 76 Q50 60 100 78 V140 H0Z', 'near']], dec: [['fonoll', 95, 85, 15], ['saladina', 4, 84, 12], ['mata', 60, 74, 14]] },
      { d: 1.5, front: 1, v: [['M0 113 Q34 104 66 111 Q86 115 100 108 V140 H0Z', 'fore']], dec: [['fonoll', 14, 124, 26], ['estepa', 88, 124, 24], ['saladina', 52, 120, 15]] }],
      life: [['gull', 14], ['swifts', 22], ['ants', 99], ['flit', 'papallona', [[14, 54], [60, 66], [95, 74], [20, 102], [80, 104]]], ['snail', 66, 109], ['glints', 50]] },
    salt: { hour: 'sunset', zone: [['sky', 0], ['leaf', 38], ['water', 46]], layers: [
      { d: 0.2, soft: 1, v: [['M0 38 Q30 28 60 36 Q80 40 100 32 V140 H0Z', 'far']], dec: [['pi', 10, 37, 9], ['pi', 66, 38, 10], ['pi', 74, 38, 8]] },
      { d: 0.5, v: [['M0 46 H100 V140 H0Z', 'pink']], dec: [['muntsal', 32, 48, 26], ['muntsal', 50, 48, 15], ['salicornia', 92, 50, 13], ['borro', 4, 51, 10]] },
      { d: 0.9, v: [['M0 58 L100 54 V57 L0 62Z', 'salt'], ['M0 90 L100 84 V88 L0 95Z', 'salt'], ['M0 95 L100 88 V140 H0Z', 'pink2']], dec: [['salicornia', 4, 64, 10], ['salicornia', 97, 91, 12]] },
      { d: 1.5, front: 1, v: [['M0 122 Q20 112 44 120 Q70 126 100 114 V140 H0Z', 'near']], dec: [['salicornia', 14, 128, 24], ['saladina', 88, 124, 20], ['borro', 56, 127, 14]] }],
      life: [['gull', 10], ['run', 'corriol', 58, 10], ['run', 'corriol', 91, 11], ['glints', 72], ['libel', [[14, 104], [60, 76], [88, 104], [40, 50]]]] },
    pond: { hour: 'shade', zone: [['sky', 0], ['rock', 26], ['water', 70]], layers: [
      { d: 0.2, soft: 1, v: [['M0 30 L16 12 L30 26 L48 8 L66 28 L84 14 L100 28 V140 H0Z', 'rock'], ['M46 11 L48 8 L51 13 L48 17Z', 'lime']], dec: [['pi', 24, 28, 7], ['pi', 74, 26, 7]] },
      { d: 0.55, v: [['M0 46 Q18 36 40 48 L46 140 H0Z', 'rockl'], ['M100 50 Q84 44 74 58 L66 140 H100Z', 'rockl'], ['M6 52 Q18 45 32 52 L30 58 Q16 52 8 60Z M80 60 Q88 52 97 56 L96 63 Q88 58 82 66Z', 'rockh'], ['M52 30 Q56 32 55 50 L58 74 H48 L51 50 Q50 34 52 30Z', 'fall']], dec: [['falguera', 13, 52, 17], ['mata', 90, 52, 18], ['carritx', 33, 58, 11]] },
      { d: 1, v: [['M0 70 Q50 60 100 70 V140 H0Z', 'pool'], ['M0 84 Q50 74 100 84 V140 H0Z', 'pool2']], dec: [['falguera', 97, 76, 15], ['reeds', 3, 78, 12]] },
      { d: 1.5, front: 1, v: [], dec: [['falguera', 10, 124, 28], ['stone', 80, 128, 30], ['falguera', 94, 118, 20], ['stone', 44, 130, 18]] }],
      life: [['libel', [[24, 62], [60, 72], [82, 58], [44, 90], [70, 102]]], ['swifts', 10], ['glints', 88], ['bubbles', [[30, 108], [62, 112]]], ['snail', 76, 112]] },
    nest: { hour: 'mist', zone: [['sky', 0], ['rock', 58], ['leaf', 76]], layers: [
      { d: 0.15, soft: 1, v: [['M0 50 L20 26 L36 46 L52 20 L70 44 L90 30 L100 40 V140 H0Z', 'rock2']], dec: [] },
      { d: 0.35, v: [['M0 62 L18 38 L34 58 L56 30 L76 54 L100 40 V140 H0Z', 'rock'], ['M53 34 L56 30 L60 36 L56 41Z M15 42 L18 38 L22 43Z', 'lime']], dec: [['pi', 34, 62, 8], ['pi', 78, 58, 9], ['alzina', 88, 54, 8]] },
      { d: 0.9, v: [['M0 84 Q14 72 28 80 Q42 66 58 78 Q74 68 86 80 Q96 76 100 82 V140 H0Z', 'near']], dec: [['pi', 5, 90, 26], ['pi', 95, 88, 27], ['carritx', 26, 86, 11]] },
      { d: 1.5, front: 1, v: [['M0 110 Q22 100 44 108 Q72 116 100 104 V140 H0Z', 'fore']], dec: [['pi', 12, 142, 40], ['estepa', 60, 120, 20], ['mata', 90, 122, 28]] }],
      life: [['swifts', 18], ['gull', 30], ['flit', 'papallona', [[26, 76], [60, 102], [88, 104], [40, 66]]], ['lady', 60, 107], ['mist']] },
    beach: { hour: 'day', zone: [['sky', 0], ['water', 40], ['sand', 60]], layers: [
      { d: 0.2, soft: 1, v: [['M68 40 Q78 31 88 34 Q98 28 100 40Z', 'far']], dec: [['talaia', 88, 36, 5]] },
      { d: 0.35, v: [['M0 40 H100 V70 H0Z', 'water'], ['M0 52 Q25 48 50 52 T100 52 V72 H0Z', 'shallow']], dec: [['llaut', 22, 45, 12]] },
      { d: 0.8, v: [['M0 60 Q25 54 50 60 T100 58 V140 H0Z', 'sand'], ['M0 62.5 Q25 56.5 50 62.5 T100 60.5 V60 Q75 58 50 61 T0 60Z', 'snow'], ['M8 70 q8.0 -2 16 0 q-8.0 -1 -16 0Z M58 68 q11.0 -2 22 0 q-11.0 -1 -22 0Z M34 77 q9.0 -2 18 0 q-9.0 -1 -18 0Z M78 80 q8.0 -2 16 0 q-8.0 -1 -16 0Z M4 88 q10.0 -2 20 0 q-10.0 -1 -20 0Z M46 91 q12.0 -2 24 0 q-12.0 -1 -24 0Z M82 98 q9.0 -2 18 0 q-9.0 -1 -18 0Z M20 101 q10.0 -2 20 0 q-10.0 -1 -20 0Z', 'ripple']], dec: [['lliri', 96, 78, 12], ['borro', 4, 80, 13]] },
      { d: 1.5, front: 1, v: [['M0 118 Q26 106 50 115 Q78 122 100 109 V140 H0Z', 'dune']], dec: [['borro', 10, 128, 24], ['lliri', 86, 124, 20], ['petxina', 48, 124, 9]] }],
      life: [['gull', 14], ['run', 'corriol', 68, 9], ['crab', 104, 60], ['glints', 48]] },
    trenc: { hour: 'day', zone: [['sky', 0], ['water', 34], ['sand', 56]], layers: [
      { d: 0.2, soft: 1, v: [['M70 34 Q80 27 90 29 Q98 25 100 34Z', 'far']], dec: [] },
      { d: 0.35, v: [['M0 34 H100 V66 H0Z', 'water'], ['M0 46 Q25 42 50 46 T100 46 V68 H0Z', 'shallow']], dec: [['llaut', 16, 38, 10]] },
      { d: 0.8, v: [['M0 57 Q25 52 50 57 T100 55 V140 H0Z', 'sand'], ['M0 59.4 Q25 54.4 50 59.4 T100 57.4 V56 Q75 55 50 58 T0 57Z', 'snow'], ['M8 70 q8.0 -2 16 0 q-8.0 -1 -16 0Z M58 68 q11.0 -2 22 0 q-11.0 -1 -22 0Z M34 77 q9.0 -2 18 0 q-9.0 -1 -18 0Z M78 80 q8.0 -2 16 0 q-8.0 -1 -16 0Z M4 88 q10.0 -2 20 0 q-10.0 -1 -20 0Z M46 91 q12.0 -2 24 0 q-12.0 -1 -24 0Z M82 98 q9.0 -2 18 0 q-9.0 -1 -18 0Z M20 101 q10.0 -2 20 0 q-10.0 -1 -20 0Z', 'ripple']], dec: [] },
      { d: 1.5, front: 1, v: [['M0 116 Q26 104 50 113 Q78 121 100 107 V140 H0Z', 'dune']], dec: [['borro', 8, 126, 24], ['savina', 90, 122, 30], ['lliri', 58, 122, 14]] }],
      life: [['gull', 12], ['crab', 106, 50], ['glints', 42]] },
    soil: { hour: 'morning', zone: [['sky', 0], ['leaf', 40], ['earth', 52]], layers: [
      { d: 0.25, soft: 1, v: [['M0 38 Q20 26 46 36 Q72 26 100 36 V60 H0Z', 'far']], dec: [['pi', 10, 38, 11], ['alzina', 30, 36, 10], ['pi', 90, 36, 12]] },
      { d: 0, v: [['M0 46 Q50 41 100 46 V140 H0Z', 'soil'], ['M0 74 Q30 70 56 75 Q82 79 100 73 V140 H0Z', 'soil2'], ['M8 60 q2.4 -2.6 4.8 0 q0 2.2 -2.4 2.2 q-2.4 0 -2.4 -2.2Z M28 66 q1.6 -1.8 3.2 0 q0 1.4 -1.6 1.4 q-1.6 0 -1.6 -1.4Z M66 58 q2 -2.2 4 0 q0 1.8 -2 1.8 q-2 0 -2 -1.8Z M88 65 q2.6 -2.9 5.2 0 q0 2.3 -2.6 2.3 q-2.6 0 -2.6 -2.3Z M18 84 q2.2 -2.4 4.4 0 q0 2.0 -2.2 2.0 q-2.2 0 -2.2 -2.0Z M48 69 q1.4 -1.5 2.8 0 q0 1.3 -1.4 1.3 q-1.4 0 -1.4 -1.3Z M76 88 q1.8 -2.0 3.6 0 q0 1.6 -1.8 1.6 q-1.8 0 -1.8 -1.6Z M92 96 q2.6 -2.9 5.2 0 q0 2.3 -2.6 2.3 q-2.6 0 -2.6 -2.3Z M38 96 q2 -2.2 4 0 q0 1.8 -2 1.8 q-2 0 -2 -1.8Z M58 103 q1.6 -1.8 3.2 0 q0 1.4 -1.6 1.4 q-1.6 0 -1.6 -1.4Z M6 102 q1.8 -2.0 3.6 0 q0 1.6 -1.8 1.6 q-1.8 0 -1.8 -1.6Z', 'pebble'], ['M0 46 Q50 41 100 46 V51 Q50 46 0 51Z', 'near']], dec: [['paret', 84, 47, 30], ['estepa', 12, 48, 13]] },
      { d: 0, front: 1, v: [['M0 118 Q40 108 100 116 V140 H0Z', 'soil3']], dec: [['stone', 12, 124, 18], ['stone', 84, 128, 24]] }],
      life: [['swifts', 12], ['wall', 84, 41], ['ants', 47, 1], ['worm', [[16, 104], [80, 108], [44, 112]]], ['lady', 12, 41]] },
  };

  const wide = () => innerWidth > innerHeight;
  const things = [];                                   // what answers a touch in the scene on screen, the nearest last
  let cur = null, token = 0;
  const gone = (t) => t !== token;
  const el = (cls, html = '', css = '') => { const e = document.createElement('span'); e.className = cls; e.innerHTML = html; e.style.cssText = css; return e; };
  const rand = (a, b) => a + Math.random() * (b - a);

  // ---------- painting ----------
  // box: the .ground it fills · o.without: living things that count in the game here, so no plant of the scenery is one of them
  T.paint = (box, place, o = {}) => {
    const s = S[place], w = wide();
    box.className = `ground h-${s.hour}`; box.innerHTML = '';
    box.appendChild(el('light sun-l'));
    const h = { box, place, s, lays: [] };
    s.layers.forEach((l, i) => {
      const lay = el(`lay${l.soft ? ' soft' : ''}${l.front ? ' front' : ''}`), shapes = l.v.map(([d, c]) => `<path d="${d}" fill="var(--${c})"/>`).join('');
      lay.innerHTML = `<svg class="land" viewBox="-12 0 ${w ? 200 : 124} 140" preserveAspectRatio="none" aria-hidden="true" style="left:-12%;width:${w ? 200 : 124}%;height:140%">${shapes}<g transform="scale(-1 1)">${shapes}</g><g transform="translate(200 0) scale(-1 1)">${shapes}</g></svg>`;
      const dec = l.dec.filter(([id]) => !(o.without || []).includes(id));
      dec.concat(w ? dec.filter((d) => d[1] > 44).map(([id, x, y, k]) => [id, 200 - x, y, k]) : []).forEach(([id, x, y, k], n) => {
        const e = el('dc', A.draw(id), `left:${x}%;top:${y}%;--s:${k};--d:${(-(n * 1.7 + i) % 6).toFixed(1)}s`);
        e.dataset.dc = id; lay.appendChild(e); h.lays[i] = h.lays[i] || {};
      });
      h.lays[i] = { el: lay, d: l.d, front: !!l.front }; box.appendChild(lay);
    });
    // the bubble may take three lines: the ground goes on as far as the screen does
    box.appendChild(el('floor', '', `background:var(--${{ salt: 'near', shore: 'near', pond: 'pool2', beach: 'dune', trenc: 'dune', soil: 'soil3' }[place] || 'fore'})`));
    box.appendChild(el('tint'));
    if (!o.quiet) box.appendChild(el('light air'));
    return h;
  };

  // ---------- the sheets follow the finger ----------
  let px = 0, py = 0, tx = 0, ty = 0, ticking = false;
  function slide() {
    px += (tx - px) * 0.12; py += (ty - py) * 0.12;
    if (cur) cur.lays.forEach((l) => { l.el.style.transform = l.d ? `translate3d(${(-px * l.d * 13).toFixed(1)}px,${(-py * l.d * 4).toFixed(1)}px,0)` : ''; });
    ticking = Math.abs(tx - px) + Math.abs(ty - py) > 0.004;
    if (ticking) requestAnimationFrame(slide);
  }
  T.lean = (x, y) => { if (M.calm) return; tx = Math.max(-1, Math.min(1, x)); ty = Math.max(-1, Math.min(1, y)); if (!ticking) { ticking = true; requestAnimationFrame(slide); } };

  // ---------- the small lives ----------
  const at = (h) => (h.lays.find((l, i) => h.lays[i + 1] && h.lays[i + 1].front) || h.lays[h.lays.length - 1]).el;
  // a small life: x, y in % of the place; to() walks or flies it there
  function mob(h, id, x, y, w, o = {}) {
    const lay = o.lay != null ? h.lays[o.lay].el : y > 101 ? h.lays[h.lays.length - 1].el : at(h);
    const e = el('lf ' + (o.cls || ''), `<span class="bod">${o.html || A.draw(id)}</span>`, `left:${x}%;top:${y}%;--s:${w}`);
    lay.appendChild(e);
    const m = { el: e, id, x, y, dx: 0, dy: 0, dir: 1, bod: e.firstChild };
    m.to = (X, Y, ms, ease = 'ease-in-out', turn = true) => {
      const b = lay.getBoundingClientRect(), nx = (X - x) / 100 * b.width, ny = (Y - y) / 100 * b.height;
      if (turn && Math.abs(nx - m.dx) > 2) m.bod.style.transform = nx > m.dx ? '' : 'scaleX(-1)';
      const an = e.animate([{ transform: `translate(${m.dx}px,${m.dy}px)` }, { transform: `translate(${nx}px,${ny}px)` }], { duration: ms, easing: ease, fill: 'forwards' });
      m.dx = nx; m.dy = ny; if (m.an) { const old = m.an; setTimeout(() => old.cancel(), 60); } m.an = an;
      return new Promise((ok) => { an.onfinish = ok; });
    };
    things.push({ el: e, act: () => (m.touch ? m.touch() : wiggle(e)), life: 1 });
    return m;
  }
  const wiggle = (e, k = 9) => { if (!M.calm) e.firstChild.animate([{ rotate: '0deg' }, { rotate: `${k}deg` }, { rotate: `${-k * 0.8}deg` }, { rotate: `${k * 0.5}deg` }, { rotate: '0deg' }], { duration: 750, easing: 'ease-out' }); };
  const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
  // loop(): goes on while this scene is on the screen; asleep while the page is hidden or with "reduce motion"
  const loop = async (t, fn) => { if (M.calm) return; while (!gone(t)) { if (document.hidden) await pause(1500); else await fn(); if (gone(t)) return; await pause(30); } };
  const LIFE = {
    swifts(h, t, y) {
      const m = mob(h, 'falzia', -16, y, 17, { lay: 0, cls: 'flock3', html: `<i>${A.draw('falzia')}</i><i>${A.draw('falzia')}</i><i>${A.draw('falzia')}</i>` });
      m.touch = () => { M.sounds.whoosh(); if (!M.calm) m.el.firstChild.animate([{ rotate: '0deg' }, { rotate: '-360deg' }], { duration: 900, easing: 'ease-in-out' }); };
      if (M.calm) { m.el.style.left = '70%'; return; }
      loop(t, async () => { await pause(rand(1500, 6000)); if (gone(t)) return; const back = m.dx > 10; await m.to(back ? -16 : 116, y + rand(-6, 8), rand(3200, 4600), 'linear'); });
    },
    gull(h, t, y) { const m = mob(h, 'gavina', -20, y, 13, { lay: 0, cls: 'wings' }); m.touch = () => { M.sounds.boing(); wiggle(m.el, 20); }; if (M.calm) { m.el.style.left = '40%'; m.el.style.top = Math.max(y, 22) + '%'; return; } loop(t, async () => { await pause(rand(3000, 9000)); if (gone(t)) return; await m.to(m.dx > 10 ? -20 : 120, y + rand(-5, 5), rand(9000, 13000), 'linear'); }); },
    ants(h, t, y, back) {
      const m = mob(h, 'formiga', back ? 126 : -26, y, 24, { cls: 'ants', html: times(6, () => `<i>${A.draw('formiga')}</i>`) });
      m.touch = () => { M.sounds.tick(); if (M.calm) return; m.el.querySelectorAll('i').forEach((a, i) => a.animate([{ transform: 'none' }, { transform: `translate(${(i % 2 ? 1 : -1) * rand(8, 20)}px,${-rand(4, 16)}px) rotate(${rand(-160, 160)}deg)`, offset: 0.35 }, { transform: `translate(${rand(-16, 16)}px,${-rand(0, 8)}px) rotate(${rand(-60, 60)}deg)`, offset: 0.7 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' })); };
      if (M.calm) { m.el.style.left = '40%'; return; }
      loop(t, async () => { await m.to(back ? -26 : 126, y, 34000, 'linear'); if (gone(t)) return; await m.to(back ? 126 : -26, y, 34000, 'linear'); });
    },
    // a butterfly (or a bee): from flower to flower, and off it goes when she touches it
    flit(h, t, id, spots) {
      const m = mob(h, id, spots[0][0], spots[0][1], 7, { lay: h.lays.length - 1, cls: 'wings slow' }); let k = 0, hurry = null;
      const hop = async () => { const [x, y] = spots[++k % spots.length]; m.el.classList.remove('slow'); await m.to((m.x + x) / 2 + rand(-10, 10), Math.min(m.y, y) - rand(10, 24), 900, 'ease-out'); if (gone(t)) return; await m.to(x, y, 1100, 'ease-in'); m.x = x; m.y = y; m.el.classList.add('slow'); };
      m.touch = () => { M.sounds.flip(); if (hurry) hurry(); };
      loop(t, async () => { await Promise.race([pause(rand(2200, 5200)), new Promise((ok) => { hurry = ok; })]); hurry = null; if (!gone(t)) await hop(); });
    },
    libel(h, t, spots) { const m = mob(h, 'libel', spots[0][0], spots[0][1], 11, { lay: h.lays.length - 1, cls: 'wings' }); let k = 0, hurry = null; m.touch = () => { M.sounds.flip(); if (hurry) hurry(); }; loop(t, async () => { await Promise.race([pause(rand(900, 3000)), new Promise((ok) => { hurry = ok; })]); hurry = null; if (gone(t)) return; const [x, y] = spots[++k % spots.length]; await m.to(x, y, 420, 'cubic-bezier(.2,.8,.3,1)'); }); },
    // the lizard on the wall: still, then a dash, then still; touched, it slips into a gap and looks out of another
    wall(h, t, x, y) {
      const m = mob(h, 'sargantana', x, y, 9, { lay: h.lays.length > 3 ? 1 : 1 }); let k = 0;
      const dash = async (ms) => { k = (k + 1 + Math.floor(rand(0, 2))) % 3; await m.to(x + [-9, 0, 8][k], y + [1, -1, 4][k], ms, 'cubic-bezier(.3,0,.2,1)'); };
      m.touch = async () => { M.sounds.tick(); if (M.calm) return; m.el.style.opacity = 0; await pause(900); if (gone(t)) return; dash(10); await pause(300); m.el.style.opacity = 1; };
      loop(t, async () => { await pause(rand(2500, 6500)); if (!gone(t)) await dash(320); });
    },
    snail(h, t, x, y) { const m = mob(h, 'caragol', x, y, 8); m.touch = () => { M.sounds.boing(); const hd = m.el.querySelector('.hd'); if (M.calm) return; hd.style.transformOrigin = '30px 40px'; hd.animate([{ transform: 'none' }, { transform: 'scale(.1)', offset: 0.12 }, { transform: 'scale(.1)', offset: 0.7 }, { transform: 'none' }], { duration: 2800 }); }; loop(t, async () => { await m.to(x + 16, y, 30000, 'linear'); if (!gone(t)) await m.to(x, y, 30000, 'linear'); }); },
    lady(h, t, x, y) { const m = mob(h, 'marieta', x, y, 5); m.touch = async () => { M.sounds.flip(); if (M.calm) return; await m.to(x + 22, y - 46, 900, 'ease-in'); m.el.style.opacity = 0; await pause(3500); if (gone(t)) return; m.to(x, y, 10); await pause(80); m.el.style.opacity = 1; }; loop(t, async () => { await pause(rand(2000, 4000)); if (!gone(t) && m.el.style.opacity !== '0') await m.to(x + rand(-5, 5), y + rand(-2, 1), 2400); }); },
    worm(h, t, spots) { const m = mob(h, 'cuc', spots[0][0], spots[0][1], 11); let k = 0; m.touch = () => { M.sounds.boing(); wiggle(m.el, 16); }; loop(t, async () => { await pause(rand(3000, 6000)); if (gone(t)) return; m.el.style.opacity = 0; await pause(500); if (gone(t)) return; const [x, y] = spots[++k % spots.length]; m.to(x, y, 10); await pause(80); m.el.style.opacity = 1; }); },
    crab(h, t, y, x) { const m = mob(h, 'cranc', x, y, 11); m.touch = async () => { M.sounds.tick(); if (M.calm) return; m.el.querySelectorAll('.claw').forEach((c, i) => c.animate([{ rotate: '0deg' }, { rotate: i ? '30deg' : '-30deg' }, { rotate: '0deg' }], { duration: 260, iterations: 3 })); await pause(700); if (!gone(t)) m.to(x + (m.dx > 0 ? -22 : 22), y, 700, 'ease-in-out', false); }; loop(t, async () => { await pause(rand(2500, 6000)); if (!gone(t)) await m.to(x + rand(-20, 20), y, rand(1200, 2200), 'ease-in-out', false); }); },
    // the plover: a run, a stop, a run
    run(h, t, id, y, w) { const m = mob(h, id, 20 + (y * 7) % 40, y, w); let X = m.x; const go = async (ms) => { X = X > 74 ? X - 34 : X < 18 ? X + 34 : X + (Math.random() < 0.5 ? -24 : 24); m.el.classList.add('trot'); await m.to(X, y, ms, 'linear'); m.el.classList.remove('trot'); }; m.touch = () => { M.sounds.pop(); if (!M.calm) go(500); }; loop(t, async () => { await pause(rand(1200, 4200)); if (!gone(t)) await go(950); }); },
    shoal(h, t, id, y) {
      const m = mob(h, id, -30, y, 24, { lay: 2, cls: 'shoal5', html: times(5, () => `<i>${A.draw(id)}</i>`) });
      m.touch = () => { M.sounds.pop(); if (M.calm) return; m.el.querySelectorAll('i').forEach((a, i) => a.animate([{ transform: 'none' }, { transform: `translate(${[-40, 34, -20, 44, 6][i]}px,${[-30, -24, 34, 22, -44][i]}px)`, offset: 0.3 }, { transform: 'none' }], { duration: 1700, easing: 'ease-in-out' })); };
      if (M.calm) { m.el.style.left = y > 60 ? '80%' : '26%'; return; }
      loop(t, async () => { await pause(rand(800, 6000)); if (gone(t)) return; await m.to(m.dx > 10 ? -30 : 130, y + rand(-8, 8), rand(9000, 13000), 'linear'); });
    },
    bubbles(h, t, spots) {
      let k = 0;
      loop(t, async () => {
        await pause(rand(700, 2200)); if (gone(t)) return;
        const [x, y] = spots[k++ % spots.length], m = mob(h, 'bambolla', x + rand(-3, 3), y, rand(2.4, 5));
        const over = () => { m.el.remove(); const i = things.findIndex((q) => q.el === m.el); if (i >= 0) things.splice(i, 1); };
        m.touch = () => { M.sounds.pop(); over(); };
        m.to(m.x + rand(-5, 5), h.place === 'sea' ? 26 : y - 26, rand(4200, 6500), 'linear').then(over);
      });
    },
    rays(h) { h.box.appendChild(el('light shafts', '<i></i><i></i><i></i>')); },
    mist(h) { h.lays[1].el.appendChild(el('mist', '<i></i><i></i>')); },
    glints(h, t, y) { h.lays[Math.min(2, h.lays.length - 1)].el.appendChild(el('glints', times(9, (i) => `<i style="left:${(i * 37 + 6) % 98}%;top:${y + ((i * 5) % 9) - 4}%;--d:${(-i * 0.7).toFixed(1)}s"></i>`))); },
  };
  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  // ---------- this scene is the one she is in ----------
  T.enter = (h) => {
    const t = ++token; cur = h; things.length = 0; tx = ty = 0;
    h.box.querySelectorAll('.dc').forEach((e) => things.push({ el: e, act: () => plant(e), dc: e.dataset.dc }));
    if (!h.alive) { h.alive = true; }
    h.box.querySelectorAll('.lf, .glints, .mist, .shafts').forEach((e) => e.remove());
    h.s.life.forEach(([kind, ...a]) => LIFE[kind](h, t, ...a));
    // the wind: a gust every now and then, and some leaves go with it
    loop(t, async () => { await pause(rand(5000, 11000)); if (!gone(t)) await gust(h); });
    slide();
  };
  T.leave = () => { token++; cur = null; things.length = 0; };
  async function gust(h) {
    h.box.classList.add('gust');
    if (h.s.hour !== 'under' && h.s.hour !== 'sunset') [0, 1, 2].forEach((i) => { const e = el('leaf', '', `top:${rand(20, 80)}%;--d:${i * 0.25}s`); h.box.appendChild(e); setTimeout(() => e.remove(), 2800); });
    await pause(1500); h.box.classList.remove('gust');
  }
  T.gust = () => cur && !M.calm && gust(cur);

  // a plant answers: it shakes, and something of its own falls or flies out of it
  const OUT = { mata: ['🔴', '🍃'], estepa: ['🌸', '🍃'], garballo: ['🍃'], carritx: ['🌾', '✨'], albo: ['🌸'], falguera: ['🍃', '💧'], fonoll: ['💛', '✨'], savina: ['🔵', '🍃'], borro: ['🌾'], lliri: ['🤍', '✨'], salicornia: ['💧'], saladina: ['💜'], reeds: ['🌾', '✨'], posidonia: ['🫧'], gorgonia: ['✨'], estrella: ['✨'], nacra: ['🫧'], pi: ['🌰', '🍃'], alzina: ['🍃'], ullastre: ['🍃', '✨'], arbocera: ['🍃'], muntsal: ['✨'], stone: ['✨'], petxina: ['🎵'], llaut: ['💧'], paret: ['✨'], talaia: ['✨'] };
  function plant(e) {
    const id = e.dataset.dc, r = e.getBoundingClientRect(), f = document.getElementById('field').getBoundingClientRect();
    M.sounds[id === 'paret' || id === 'stone' || id === 'talaia' ? 'tick' : 'flip']();
    wiggle(e, id === 'llaut' ? 14 : 7);
    window.Reserve.puff((r.left + r.width / 2 - f.left) / f.width * 100, (r.top + r.height * 0.35 - f.top) / f.height * 100, OUT[id] || ['✨'], 5, 0.6);
  }
  // nothing there but water, sand, sky or grass: that answers as well
  function bare(x, y, f) {
    const X = (x - f.left) / f.width * 100, Y = (y - f.top) / f.height * 100;
    let kind = 'sky'; for (const [k, from] of cur.s.zone) if (Y >= from) kind = k;
    const mark = (cls, ms, html = '') => { const e = el('mark ' + cls, html, `left:${X}%;top:${Y}%`); cur.box.appendChild(e); setTimeout(() => e.remove(), ms); };
    if (kind === 'water') { M.sounds.pop(); mark('ring', 1300, '<i></i><i></i>'); } else if (kind === 'sand') { M.sounds.tick(); mark('steps2', 2600, '<i></i><i></i>'); } else if (kind === 'sky') { M.sounds.whoosh(); gust(cur); } else { M.sounds.tick(); window.Reserve.puff(X, Y, kind === 'leaf' ? ['🌱', '🍃'] : ['✨'], 4, 0.5); }
  }
  // a tap that the game did not want
  T.touch = (x, y) => {
    if (!cur) return;
    const hit = things.filter((k) => { const r = k.el.getBoundingClientRect(), gx = Math.max(k.life ? 8 : -2, (44 - r.width) / 2), gy = Math.max(k.life ? 8 : -2, (44 - r.height) / 2); return r.width && x > r.left - gx && x < r.right + gx && y > r.top - gy && y < r.bottom + gy; });
    const best = hit.filter((k) => k.life).pop() || hit.pop();
    if (best) best.act(); else bare(x, y, document.getElementById('field').getBoundingClientRect());
  };
  T.places = Object.keys(S); T.S = S; T.things = things;
})();

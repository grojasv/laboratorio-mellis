// The scene of passport: brought when she goes in (docs/WORLD.md, "Two files"). Its crew and its building are in passport.js.
// The ship sails from land to land with a finger or ◀ ▶: one land for each real book, the newest first, and before it an empty one, for
// the next book. A tap sends one of the crew ashore, where it acts out the book; on a land with its own sticker, the great moment (SHOW).
// The hub of the wheel opens the log: every cover, and the family's medals as flags. It only reads the books (games/passport/lands.js draws them).
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const HERE = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) || '';
  const { P, S, C, O, R, G, INK, star, rope, prizes, CREW } = W.def('passport').own;
  const OWN = Object.fromEntries(CREW.map(([id, , , own]) => [id, own]));
  const T = {
    next: L('Aquí hi anirà el pròxim llibre!', '¡Aquí irá el próximo libro!', 'Your next book goes here!'),
    log: L('On anam?', '¿Adónde vamos?', 'Where shall we go?'),
    ahoy: L('Terra a la vista!', '¡Tierra a la vista!', 'Land ahoy!'),
  };
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const many2 = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const wood = '#c98a52', dark = '#8f5531', gold = '#ffd23f', cream = '#fff3d6', sea = '#4fb8ff';

  // ---------- The ship, which grows with the crew: 0 a rowing boat, 1 a sailing boat, 2 a ship, 3 with flags and gold, 4 it flies ----------
  // Everything is placed in units of --u: the scene is 360 × 474 of them upright and 518 × 304 sideways. b: from below, t: from above
  const SHAPE = {
    up: { w: 360, h: 474, land: [374, 30], rail: 108, size: 68, deck: [33, 92, 151, 209, 268, 327], holes: [31, 87, 273, 329], hole: 38, wheel: [38, 136], nest: 34, ham: 229, sail: [52, 206, 78], fig: [322, 204], lamp: 12 },
    side: { w: 518, h: 304, land: [300, 2], rail: 72, size: 64, deck: [30, 88, 146, 372, 430, 488], holes: [48, 112, 406, 470], hole: 34, wheel: [40, 128], nest: 34, ham: 470, sail: [70, 436, 92], fig: [484, 166], lamp: 10 },
  };
  const stageOf = (have) => (have >= 12 ? 4 : have >= 9 ? 3 : have >= 6 ? 2 : have >= 3 ? 1 : 0);
  const shut = 'aria-hidden="true"';
  // the hull and what stands behind the crew: as wide as the scene, H units high, its bottom on the bottom
  function hull(o, k) {
    const H = o.rail + 110, y = H - o.rail, w = o.w, [fx, fb] = o.fig, fy = H - fb, fly = k === 4;
    const waves = (yy, fill, a) => `<path d="M-60 ${yy} ${many(Math.ceil(w / 40) + 4, () => 'q10 -9 20 0 t20 0 ')} V${H + 20} H-60 Z" fill="${fill}" opacity="${a}"/>`;
    const puffs = (yy, r) => many(Math.ceil(w / 46) + 1, (i) => C(i * 46, yy + (i % 2) * 6, r + (i * 5) % 9, '#fff', 0));
    const body = [
      `M10 ${y} H${w - 10} Q${w - 26} ${y + o.rail * 0.55} ${w - 84} ${y + o.rail * 0.6} H84 Q26 ${y + o.rail * 0.55} 10 ${y} Z`,
      `M4 ${y} H${w - 4} Q${w - 8} ${y + o.rail * 0.8} ${w - 60} ${y + o.rail * 0.86} H60 Q8 ${y + o.rail * 0.8} 4 ${y} Z`,
    ][k] || `M-8 ${y} H${w + 8} Q${w + 2} ${H - 14} ${w - 34} ${H + 6} H34 Q-2 ${H - 14} -8 ${y} Z`;
    // the prow: a neck that rises behind the crew, and its figurehead, a dragon that has always got its nose in a book
    const neck = k ? rope(`M${fx + 2} ${y + 14} Q${fx + 34} ${y - 40} ${fx + 2} ${fy + 16}`, k > 2 ? gold : wood, 20) : rope(`M${w - 26} ${y + 8} Q${w - 6} ${y - 34} ${w - 12} ${y - 62} q-6 -16 -18 -6`, wood, 11);
    const g = k > 2 ? '#ffe27a' : '#dba06a', head = k ? G(`translate(${fx} ${fy})`, P('M-20 -2 L-34 -18 L-14 -16 L-12 -32 L0 -18 L14 -30 L12 -12 Z', k > 2 ? '#ff8a3d' : dark, 3.4) + P('M-20 4 Q-20 -18 2 -18 Q18 -18 24 -8 Q38 -8 37 4 Q36 15 20 14 Q10 24 -6 22 Q-20 20 -20 4 Z', g) + C(4, -5, 6, '#fff', 2.6) + C(6, -5, 2.8, INK, 0) + C(31, -1, 1.8, INK, 0) + S('M18 9 Q26 12 33 7', INK, 2.6) + O(-6, 8, 4, 2.6, '#ff8fa8', 0)
      + P('M12 26 Q24 18 34 24 Q44 18 56 26 V44 Q44 37 34 43 Q24 37 12 44 Z', '#e5383b', 3.4) + P('M16 26 Q26 20 34 26 V39 Q26 34 16 39 Z M52 26 Q42 20 34 26 V39 Q42 34 52 39 Z', cream, 2)) : '';
    const lamp = k > 1 ? S(`M${o.lamp} ${y} V${y - 92} q0 -12 12 -12`, INK, 6) + `<g class="pb-lamp">${R(o.lamp + 4, y - 104, 17, 21, 5, gold, 3.4)}${S(`M${o.lamp + 8} ${y - 108} h9`, INK, 4)}</g>` : '';
    const planks = k > 1 ? S(`M0 ${y + 26} H${w} M10 ${H - 16} H${w - 10}`, dark, 3) + (k > 2 ? R(-8, y + 8, w + 16, 11, 0, '#ff5d8f', 3) : '') : S(`M${30} ${y + 24} H${w - 30} M${54} ${y + 44} H${w - 54}`, dark, 3);
    const rail = S(`M${k > 1 ? -8 : 4} ${y} H${k > 1 ? w + 8 : w - 4}`, INK, 13) + S(`M${k > 1 ? -8 : 5} ${y} H${k > 1 ? w + 8 : w - 5}`, k > 2 ? gold : k ? '#ffe3b0' : '#e8b47c', 6);
    const flags = k > 2 ? many(Math.floor(w / 29), (i) => P(`M${8 + i * 29} ${y + 5} h20 l-10 14 z`, ['#fff', '#ffd23f', '#2ec4b6'][i % 3], 2.6)) : '';
    return `<svg class="pb-hull" viewBox="0 0 ${w} ${H}" ${shut}>${fly ? `<g class="pb-w1">${puffs(H - 6, 26)}</g>` : `<g class="pb-w1">${waves(y + 24, '#8fd6ff', 1)}</g>`}${neck}${head}${lamp}${P(body, k > 1 ? '#c07f49' : wood)}${planks}${flags}${rail}</svg>`;
  }
  // what is in front of the crew: the rings of the portholes (lifebuoys while there is no hull to have them), the oars, the nearest wave
  function front(o, k) {
    const H = o.rail + 110, w = o.w, hy = H - o.hole, y = H - o.rail;
    const buoy = (x) => `<circle cx="${x}" cy="${hy}" r="28" fill="none" stroke="${INK}" stroke-width="12"/><circle cx="${x}" cy="${hy}" r="28" fill="none" stroke="#fff" stroke-width="7"/><circle cx="${x}" cy="${hy}" r="28" fill="none" stroke="#ff5d5d" stroke-width="7" stroke-dasharray="22 22"/>`;
    const brass = (x) => `<circle cx="${x}" cy="${hy}" r="29" fill="none" stroke="${INK}" stroke-width="10"/><circle cx="${x}" cy="${hy}" r="29" fill="none" stroke="${k > 2 ? gold : '#e0b07a'}" stroke-width="5"/>` + many(4, (i) => C(x + 29 * Math.cos(0.8 + i * 1.571), hy + 29 * Math.sin(0.8 + i * 1.571), 2, INK, 0));
    const oar = (x, d) => `<g class="pb-oar" data-d="${d}" style="transform-origin:${x}px ${y + 6}px">${S(`M${x - d * 16} ${y - 14} L${x + d * 30} ${y + 74}`, INK, 10)}${S(`M${x - d * 16} ${y - 14} L${x + d * 30} ${y + 74}`, '#ffe3b0', 4)}${G(`translate(${x + d * 33} ${y + 80}) rotate(${-d * 27})`, O(0, 0, 9, 17, '#ffe3b0', 3.4))}</g>`;
    const near = k === 4 ? many(Math.ceil(w / 60) + 1, (i) => C(i * 60, H + 8, 20 + (i * 7) % 8, '#fff', 0)) : `<path d="M-60 ${H - 10} ${many(Math.ceil(w / 40) + 4, () => 'q10 -8 20 0 t20 0 ')} V${H + 20} H-60 Z" fill="${sea}"/>`;
    return `<svg class="pb-front" viewBox="0 0 ${w} ${H}" ${shut}>${k ? '' : oar(w * 0.33, -1) + oar(w * 0.67, 1)}${o.holes.map(k > 1 ? brass : buoy).join('')}<g class="pb-w2">${near}</g></svg>`;
  }
  const back = (o, k) => { const H = o.rail + 110; return `<svg class="pb-holes" viewBox="0 0 ${o.w} ${H}" ${shut}>${o.holes.map((x) => C(x, H - o.hole, 27, k > 1 ? '#ffe9b8' : '#d3f0ff', 0)).join('')}</svg>`; };
  // the mast with its sail, behind the land; and the nest and the hammock, in front of who is in them. No mast yet: two clouds
  function mast(o, k) {
    const [a, b, d] = o.sail, m = (a + b) / 2, page = (x, y, w0) => S(`M${x} ${y} q${w0 / 2} -6 ${w0} 0 M${x} ${y + 14} q${w0 / 2} -6 ${w0 * 0.8} 0`, k > 1 ? '#ffb3cb' : '#9cc4ff', 4);
    if (!k) return '';
    const cloth = `M${a} 12 Q${m} 22 ${b} 12 Q${b + 12} ${d * 0.5} ${b - 4} ${d} Q${m} ${d - 20} ${a + 4} ${d} Q${a - 12} ${d * 0.5} ${a} 12 Z`;
    const sail = `<g class="pb-sail" style="transform-origin:${m}px 12px">${P(cloth, k > 1 ? '#ffe9f0' : '#eaf4ff')}${page(a + 14, 34, (m - a) - 24)}${page(m + 10, 34, (b - m) - 24)}${S(`M${m} 18 V${d - 11}`, k > 1 ? '#ff8fb3' : '#7fb0f5', 4)}</g>`;
    const ball = k === 4 ? `<g class="pb-ball">${O(o.w / 2, -58, o.w * 0.62, 104, '#ff5d8f')}${O(o.w / 2, -58, o.w * 0.4, 104, '#ffd23f')}${O(o.w / 2, -58, o.w * 0.16, 104, '#ff5d8f')}</g>` : '';
    return `<i class="pb-pole" style="left:calc(50cqw + ${o.nest - o.w / 2} * var(--u))"></i><svg class="pb-top" viewBox="0 0 ${o.w} 110" ${shut}>${k === 4 ? '' : sail}${ball}${k === 4 ? '' : S(`M${o.nest - 12} 11 H${o.ham + 30}`, INK, 9) + S(`M${o.nest - 12} 11 H${o.ham + 30}`, wood, 3.4)}${k === 3 ? many(3, (i) => P(`M${o.nest + 6} ${1 + i * 7} l22 5 l-22 5 z`, ['#ff5d8f', '#ffd23f', '#2ec4b6'][i], 2.4)) : ''}</svg>`;
  }
  function nest(o, k) {
    const n = o.nest, h = o.ham, puff = (x, y) => P(`M${x - 30} ${y + 14} q-10 -12 4 -16 q6 -12 20 -5 q12 -8 20 4 q16 0 12 14 q-2 6 -10 6 h-38 q-6 0 -8 -3 z`, '#fff', 0);
    return `<svg class="pb-top" viewBox="0 0 ${o.w} 110" ${shut}>${k ? P(`M${n - 27} 46 H${n + 27} L${n + 21} 72 H${n - 21} Z`, k > 2 ? '#ffcf5c' : wood) + S(`M${n - 24} 59 H${n + 24}`, dark, 3) : puff(n, 54)}${k ? S(`M${h - 32} 12 Q${h - 30} 34 ${h - 26} 44 M${h + 32} 12 Q${h + 30} 34 ${h + 26} 44`, INK, 3) + P(`M${h - 34} 40 Q${h} 62 ${h + 34} 40 Q${h + 26} 74 ${h} 75 Q${h - 26} 74 ${h - 34} 40 Z`, '#2ec4b6') + S(`M${h - 22} 55 Q${h} 68 ${h + 22} 55`, '#c9fff6', 4) : puff(h, 52)}</svg>`;
  }
  const wheelSvg = `<svg viewBox="0 0 120 120" ${shut}><g>${many(8, (i) => G(`rotate(${i * 45} 60 60)`, S('M60 60 V7', INK, 13) + S('M60 60 V8', wood, 5.5)))}<circle cx="60" cy="60" r="39" fill="none" stroke="${INK}" stroke-width="17"/><circle cx="60" cy="60" r="39" fill="none" stroke="${wood}" stroke-width="9.5"/><circle cx="60" cy="60" r="39" fill="none" stroke="#e8b47c" stroke-width="3"/></g></svg>`;
  const logSvg = `<svg viewBox="0 0 60 60" ${shut}>${C(30, 30, 27, gold)}${P('M30 19 Q20 12 11 17 V41 Q20 36 30 43 Q40 36 49 41 V17 Q40 12 30 19 Z', '#fff', 3.4)}${S('M30 19 V42', INK, 3)}${S('M16 23 q5 -2 9 1 M16 30 q5 -2 9 1 M44 23 q-5 -2 -9 1 M44 30 q-5 -2 -9 1', '#b7b2cf', 2.6)}</svg>`;
  const cloud = `<svg viewBox="0 0 120 54" ${shut}><path d="M16 50 Q0 48 4 34 Q8 24 22 26 Q26 6 48 10 Q62 -2 78 12 Q96 8 100 26 Q118 26 116 40 Q114 50 100 50 Z" fill="#fff"/></svg>`;
  const bird = `<svg viewBox="0 0 60 30" ${shut}><path class="pb-wing" d="M30 20 Q20 2 4 6 Q16 12 26 24 Z M30 20 Q40 2 56 6 Q44 12 34 24 Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="30" cy="21" rx="8" ry="5" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M27 22 l3 5 l3 -5 z" fill="#ff9f1c"/></svg>`;
  const FAR = [[-1, -52, 0], [1, -34, 0], [-1, 26, 0], [1, -66, 1], [-1, -12, 0], [1, 34, 0], [-1, -70, 1], [1, -8, 0]];  // side, height, a gull?

  const CSS = `
    .pb { position: absolute; inset: 0; overflow: hidden; overflow: clip; container-type: size; touch-action: none; user-select: none; -webkit-user-select: none; }
    .pb > div, .pb-ship > svg, .pb-top, .pb-pole, .pb-wheel { position: absolute; }
    .pb-far, .pb-rig, .pb-dark, .pb-sea { inset: 0; pointer-events: none; } .pb-sea { z-index: 1; } .pb-isle { pointer-events: auto; }
    .pb-f { position: absolute; left: 50%; top: 44%; width: calc(96 * var(--u)); margin: calc(-22 * var(--u)) 0 0 calc(-48 * var(--u)); } .pb-f.b { width: calc(58 * var(--u)); } .pb-f svg { width: 100%; display: block; } .pb-wing { transform-origin: 30px 20px; animation: pb-flap .7s ease-in-out infinite alternate; } @keyframes pb-flap { to { transform: scaleY(-.5); } }
    .pb-rig, .pb-ship { transform-origin: 50% 110%; animation: pb-rock 5.2s ease-in-out infinite alternate; transition: rotate .5s ease-out; }
    .pb-ship { inset: 0; pointer-events: none; z-index: 20; } .pb-ship button { pointer-events: auto; }
    @keyframes pb-rock { from { transform: rotate(-.6deg) translateY(.3%); } to { transform: rotate(.6deg) translateY(-.3%); } }
    .pb-top, .pb-ship > .pb-hull, .pb-ship > .pb-front, .pb-ship > .pb-holes { left: 50%; width: calc(var(--w) * var(--u)); margin-left: calc(var(--w) * var(--u) / -2); overflow: visible; pointer-events: none; }
    .pb-top { top: 0; } .pb-ship > .pb-hull, .pb-ship > .pb-front, .pb-ship > .pb-holes { bottom: 0; } .pb-front { z-index: 8; } .pb-ship .pb-top { z-index: 8; }
    .pb-pole { top: 0; bottom: calc(40 * var(--u)); width: calc(12 * var(--u)); margin-left: calc(-6 * var(--u)); background: ${wood}; border: 3px solid ${INK}; border-width: 0 3px; box-sizing: border-box; }
    .pb-w1, .pb-w2 { animation: pb-wave 3.4s ease-in-out infinite alternate; } .pb-w2 { animation-duration: 2.3s; animation-direction: alternate-reverse; } @keyframes pb-wave { from { transform: translateX(-14px); } to { transform: translateX(14px); } }
    .pb-sail { transform: scale(1, .9); transition: transform .6s cubic-bezier(.3, 1.5, .5, 1); } .pb.go .pb-sail { transform: scale(1.05, 1.22); } .pb-ball { transform-origin: 50% 0; transition: transform .6s; } .pb.go .pb-ball { transform: scale(1.04, 1.1); }
    .pb.go .pb-oar { animation: pb-oar .62s ease-in-out infinite alternate; } @keyframes pb-oar { from { transform: rotate(-16deg); } to { transform: rotate(16deg); } }
    [data-night=yes] .pb-hull, [data-night=yes] .pb-top { filter: brightness(.86); } .pb-lamp { transform-origin: 50% 0; } [data-night=yes] .pb-lamp { filter: drop-shadow(0 0 12px #ffe27a) brightness(1.2); }
    .pb-isle { position: absolute; left: 50%; width: calc(var(--iw) * var(--u)); margin-left: calc(var(--iw) * var(--u) / -2); top: calc(var(--it) * var(--u) + (100cqh - var(--h) * var(--u)) / 2); transform-origin: 50% 70%; }
    .pb.go .pb-isle { will-change: transform; }
    .pb-bob { animation: pb-bob 5s ease-in-out infinite alternate; } @keyframes pb-bob { from { transform: translateY(-1.2%); } to { transform: translateY(1.2%); } }
    .pb-next { display: block; width: 100%; background: none; border: 0; padding: 0; position: relative; }
    .pb-c { position: absolute; width: calc(var(--s) * var(--u)); transform: translate(-50%, -100%); transform-origin: 0 0; z-index: 10; transition: scale .5s; }
    .pb-c.in { z-index: 4; } .pb-c.out { z-index: 30; scale: 1.12; }
    .pb-c > div, .pb-c button { display: block; width: 100%; } .pb-c > div { position: relative; } .pb-c button { background: none; border: 0; padding: 0; line-height: 0; }
    .pb-c button:active { transform: none; }
    .pb-sheet { position: absolute; left: -6%; top: -8%; width: 112%; height: 112%; pointer-events: none; z-index: 3; }
    .pb-wheel { left: 50%; bottom: calc(var(--wb) * var(--u) - var(--wd) * var(--u) / 2); width: calc(var(--wd) * var(--u)); aspect-ratio: 1; margin-left: calc(var(--wd) * var(--u) / -2); z-index: 12; pointer-events: none; } .pb-turn, .pb-turn svg { width: 100%; height: 100%; display: block; }
    .pb-wheel button { position: absolute; background: none; border: 0; padding: 0; color: ${INK}; }
    .pb-prev, .pb-more { top: 8%; width: 40%; height: 72%; } .pb-prev { left: -4%; } .pb-more { right: -4%; }
    .pb-prev i, .pb-more i { position: absolute; top: 50%; width: 34px; height: 34px; margin-top: -17px; box-sizing: border-box; display: grid; place-items: center; font-style: normal; font-size: 14px; line-height: 1; background: ${gold}; border: 3px solid ${INK}; border-radius: 50%; } .pb-prev i { left: 4%; } .pb-more i { right: 4%; }
    .pb-wheel button:disabled i { opacity: .28; } .pb-wheel button:active { transform: scale(.94); }
    .pb-helm { left: 50%; top: 50%; width: 48px; height: 48px; margin: -24px 0 0 -24px; line-height: 0; } .pb-helm svg { width: 100%; height: 100%; }
    .pb-dark { background: #1d1b4d; opacity: 0; transition: opacity .8s; } .pb.night .pb-dark { opacity: .62; }
    .pb-pile { position: absolute; left: 50%; bottom: 29%; width: 15%; pointer-events: none; z-index: 6; }
    .pb-pile .c { display: block; width: 100%; aspect-ratio: 4 / 3; margin-top: -9%; border: 2.500px solid ${INK}; border-radius: 3px; overflow: hidden; background: #fff; box-sizing: border-box; }
    .pb-pile .c img { width: 100%; height: 100%; object-fit: cover; display: block; } .pb-pile .bl-emoji { font-size: 24px; }
    .pb-log { inset: 0; z-index: 130; background: rgba(30, 24, 66, .72); display: flex; flex-direction: column; padding: 8px; gap: 8px; touch-action: auto; }
    .pb-log h3 { margin: 0; color: #fff; font-size: 1.15rem; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .pb-log h3 button { width: 46px; height: 46px; border-radius: 14px; border: 3px solid ${INK}; background: #fff; font-size: 20px; padding: 0; }
    .pb-medals { display: flex; gap: 4px; justify-content: space-between; }
    .pb-medals button { flex: 1 1 0; min-width: 0; height: 50px; padding: 4px 0 12px; font-size: 21px; line-height: 1; border: 0; background: #ff5d8f; clip-path: polygon(0 0, 100% 0, 100% 72%, 50% 100%, 0 72%); }
    .pb-medals button:nth-child(3n+2) { background: #ffd23f; } .pb-medals button:nth-child(3n) { background: #2ec4b6; }
    .pb-medals button.no { background: rgba(255, 255, 255, .28); filter: grayscale(1); opacity: .65; }
    .pb-covers { flex: 1; min-height: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(70px, 1fr)); grid-auto-rows: max-content; gap: 10px; align-content: start; padding: 4px; overscroll-behavior: contain; }
    .pb-covers button { aspect-ratio: 3 / 4; border: 3px solid ${INK}; border-radius: 4px 8px 8px 4px; overflow: hidden; padding: 0; background: #fff; }
    .pb-covers button.on { outline: 4px solid #ffd23f; } .pb-covers img { width: 100%; height: 100%; object-fit: cover; display: block; } .pb-covers .bl-emoji { width: 100%; height: 100%; display: grid; place-items: center; font-size: 34px; }
    .pb-hand { position: absolute; left: 50%; top: 100%; margin: -34% 0 0 -10%; font-size: 34px; line-height: 1; pointer-events: none; z-index: 2; animation: pb-tap 1.2s ease-in-out infinite; } @keyframes pb-tap { 50% { transform: translateY(-26%); } }
    @media (prefers-reduced-motion: reduce) { .pb-bob, .pb-hand, .pb-rig, .pb-ship, .pb-w1, .pb-w2, .pb-wing, .pb.go .pb-oar { animation: none; } }`;

  // The drawings of the lands are the game's, and only come when she comes in
  let art = null;
  const getArt = () => (art = art || (window.BOOK_LANDS ? Promise.resolve() : new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = new URL('../../games/passport/lands.js', HERE || location.href).href; s.onload = ok; s.onerror = no; document.head.append(s);
  })).catch((e) => { art = null; throw e; }));

  // ---------- The great moment: a friend ashore on a land with its own sticker. The land answers, and it is another story with two and with
  // three of them. at: where each one stands and where the thing is, in % of the land (their feet); every story ends with each in its place ----------
  const SHEET = `<svg class="pb-sheet" viewBox="0 0 100 100" ${shut}>${P('M10 96 Q4 6 50 4 Q96 6 90 96 L77 86 L64 97 L50 86 L36 97 L23 86 Z', '#fff') + O(36, 42, 7, 10, INK, 0) + O(64, 42, 7, 10, INK, 0) + O(50, 64, 7, 9, INK, 0) + O(24, 58, 6, 4, '#ffc2dd', 0) + O(76, 58, 6, 4, '#ffc2dd', 0)}</svg>`;
  const BOAT = `<svg viewBox="0 0 100 60" ${shut}>${P('M4 26 L30 32 L50 4 L70 32 L96 26 L78 56 H22 Z', '#fff') + S('M30 32 L50 40 L70 32 M50 4 V40', INK, 3)}</svg>`;
  const BOW = `<svg viewBox="0 0 200 100" ${shut}>${['#ff5d5d', '#ff9f45', '#ffe27a', '#7ed957', '#4fb8ff', '#b18cff'].map((c, i) => `<path d="M${8 + i * 9} 100 A${92 - i * 9} ${92 - i * 9} 0 0 1 ${192 - i * 9} 100" fill="none" stroke="${c}" stroke-width="9.500"/>`).join('')}</svg>`;
  const FLOOD = `<svg viewBox="0 0 300 80" preserveAspectRatio="none" ${shut}><path d="M0 18 ${many(8, () => 'q9 -12 19 0 t19 0 ')} V52 Q270 78 150 80 Q30 78 0 52 Z" fill="#4fb8ff" opacity=".82"/><path d="M6 26 ${many(7, () => 'q9 -10 19 0 t19 0 ')}" fill="none" stroke="#d3f0ff" stroke-width="4"/></svg>`;
  const BEAM = `<svg viewBox="0 0 200 200" ${shut}><path d="M100 100 L0 62 V138 Z M100 100 L200 62 V138 Z" fill="#fff3a8" opacity=".6"/></svg>`;
  const ring = (cx, cy, rx, ry, from, turns, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = 2 * Math.PI * (from + turns * i / n); return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  const SHOW = {
    // the hill laughs louder and louder, and shakes everybody off
    funny(x) {
      const { t, who, n } = x, puffs = [0, 1, 2, 3, 4];
      x.grow([1, 1.08, 0.94, 1.16, 0.95, 1.26, 0.96, 1.4, 0.94, 1.62, 0.9, 1.12, 1], 3000);
      puffs.forEach((i) => { x.hum(i * 460, [740, 660, 740, 620], 0.09, 'triangle', 0.09 + i * 0.03); x.jump(i * 460, 5 + i * 4); x.fly(['😂', '😆'][i % 2], [[t[0], t[2] + 8], [t[0] + (i % 2 ? 26 : -8) + i * 5, t[2] - 40]], 1100, { at: i * 460, size: 9 + i * 1.5, spin: 40 }); });
      who.forEach((q, i) => {
        const p = q.at, hop = [p, [p[0], p[1] - 5], p, [p[0], p[1] - 9], p, [p[0], p[1] - 14], p], o = who[(i + 1) % n].at;
        x.go(q, hop, 1900);
        if (n === 1) x.go(q, [p, [50, -50, 400], [t[0], t[2] + 5, 720], [t[0], t[2] - 12, 720], [t[0], t[2] + 5, 720], p.concat(720)], 2700, 1900);
        else if (n === 2) x.go(q, [p, [(p[0] + o[0]) / 2 + (i ? 7 : -7), -8, i ? -220 : 220], [(p[0] + o[0]) / 2 + (i ? 22 : -22), 8, i ? -300 : 300], [o[0], o[1], 360], [o[0], o[1] - 10, 360], [o[0], o[1], 360], p.concat(360)], 3000, 1900);
        else x.go(q, [p, [p[0], -50, 360], [t[0], t[2] + 11 - i * 16, 720], [t[0] - 2, t[2] + 11 - i * 16, 712], [t[0] + 3 * i, t[2] + 11 - i * 16, 732], [t[0] - 5 * i, t[2] + 11 - i * 16, 700], [t[0] + 22 + i * 9, 80, 860], p.concat(720)], 3600, 1900 + i * 130);
      });
      x.hum(1900, [220], 0.7, 'sine', 0.2, 1200);
      if (n === 2) x.pop(2900, 50, 10, ['💥', '⭐']);
      x.hum(n > 2 ? 4500 : 3300, [330, 262, 196], 0.16, 'square', 0.06);
      return 1900 + (n === 1 ? 2700 : n === 2 ? 3000 : 3900);
    },
    // the house swallows them, chews, and gives them back in a sheet
    scary(x) {
      const { t, who, n } = x, door = [t[0], t[1] - 4], out = 2500;
      x.night(out + 1900);
      x.grow([1, 1.7, 1.75, 1.5, 1.8, 1.45, 1.8, 1.5, 1.85, 0.8, 1], 2900);
      x.hum(0, [330], 1.1, 'sine', 0.16, 140); [900, 1300, 1700].forEach((ms) => x.hum(ms, [130, 98], 0.12, 'square', 0.09)); x.hum(out, [180], 0.4, 'sawtooth', 0.09, 70);
      many(9, (i) => x.fly('🦇', [[i % 2 ? 108 : -10, 8 + (i * 17) % 40], [50, 4 + (i * 23) % 34], [i % 2 ? -14 : 112, 10 + (i * 11) % 44]], 1900, { at: i * 330, size: 8 }));
      who.forEach((q, i) => {
        const p = q.at, far = t[0] < 50 ? 1 : -1;
        x.go(q, [p, [p[0], p[1], -8, 1.05, 0.9], [door[0], door[1] - 12, 200, 0.5], [door[0], door[1], 340, 0.02]], 620, 260 + i * 200);
        x.wear(q, SHEET, out - 60, 3300);
        const e = [door[0], door[1], 0, 0.02];
        if (n === 1) x.go(q, [e, [50, 40, 0, 1.3], [t[0] + far * 60, 86], [t[0] + far * 20, 78], [t[0] + far * 56, 90], [t[0] + far * 10, 82], p], 3000, out);
        else if (n === 2) x.go(q, [e, ...ring(50, 78, 34, 11, i / 2 + 0.25, 2, 18), p], 3300, out);
        else x.go(q, [e, ...many2(9, (k) => [50 + far * (-34 + k * 9 - i * 14 + 10), 88 - (k + i) % 2 * 9, (k + i) % 2 ? 9 : -9]), p], 3400, out + i * 90);
      });
      x.pop(out, t[0], t[2] + 14, ['👻', '💨']);
      if (n > 2) { x.grow([1, 0.6, 1.1, 0.6, 1.1, 0.7, 1], 1300, 4200); x.pop(4200, t[0], t[2], ['❗', '💦']); x.hum(4200, [880, 988, 880, 988], 0.09, 'sine', 0.09); }
      return out + 3500;
    },
    // it cries and cries until the land is a sea; then the sun comes out
    sad(x) {
      const { t, who, n } = x;
      x.grow([1, 1.3, 1.24, 1.36, 1.26, 1.36, 1.2, 1], 3600);
      many(22, (i) => x.fly('💧', [[t[0] - 22 + (i * 31) % 78 * (t[0] < 50 ? 1 : -1), -6], [t[0] - 26 + (i * 31) % 78 * (t[0] < 50 ? 1 : -1), 74]], 620, { at: i * 120, size: 6 + i % 3 }));
      many(8, (i) => x.hum(i * 330, [880 - (i % 3) * 120], 0.12, 'sine', 0.08, 480));
      x.prop(FLOOD, [[50, 104, 0, 1, 0.1, 0], [50, 100, 0, 1, 0.5, 1], [50, 96, 0, 1, 1, 1], [49, 95, 0, 1, 1.05, 1], [51, 96, 0, 1, 1, 1], [50, 102, 0, 1, 0.3, 1], [50, 106, 0, 1, 0.1, 0]], 5200, { at: 500, size: 98 });
      who.forEach((q, i) => {
        const p = q.at, d = n === 1 ? 0 : (i - (n - 1) / 2) * (n === 2 ? 16 : 26), y = 74;
        x.go(q, [p, [p[0], p[1] - 3], [50 + d, y - 6, -5], [30 + d * 0.9, y - 9, 6], [44 + d, y - 6, -6], [66 + d * 0.9, y - 9, 6], [52 + d, y - 6, -4], [50 + d, y + 4], p], 5000, 700);
        if (n !== 2 || !i) { const b = n === 2 ? 0 : d; x.prop(BOAT, [[p[0], p[1] + 4, 0, 0.2, 0.2, 0], [p[0] + (n === 2 ? 14 : 0), p[1] + 4, 0, 0.7, 0.7, 1], [50 + b, y + 5, -5], [30 + b * 0.9, y + 2, 6], [44 + b, y + 5, -6], [66 + b * 0.9, y + 2, 6], [52 + b, y + 5, -4], [50 + b, y + 14, 0, 1, 1, 1], [50 + b, y + 18, 0, 1, 1, 0]], 5000, { at: 700, size: n === 2 ? 42 : 27, over: true }); }
      });
      x.prop(BOW, [[50, 74, 0, 0.3, 0.1, 0], [50, 66, 0, 1, 1, 0.9], [50, 66, 0, 1.03, 1.03, 0.9], [50, 66, 0, 1, 1, 0]], 3000, { at: 3700, size: 92 });
      x.hum(3700, [523, 659, 784, 1047], 0.3, 'triangle', 0.13);
      if (n < 3) return 6100;
      who.forEach((q, i) => x.go(q, [q.at, [10, 66], [20, 34, -30], [50, 20], [80, 34, 30], [90, 66, 60], q.at], 2200, 5750 + i * 260)); // down the rainbow, one after the other
      x.prop(BOW, [[50, 66, 0, 1, 1, 0.9], [50, 66, 0, 1, 1, 0.9], [50, 66, 0, 1, 1, 0]], 2900, { at: 5600, size: 92 }); x.hum(5800, [392], 1.6, 'sine', 0.14, 1175);
      return 8600;
    },
    // the heart grows as big as the land: it lifts one, two hug in it, three dance round the book
    sweet(x) {
      const { who, n } = x;
      x.grow([1, 1.15, 1, 1.2, 1, 1.25, 1], 4200);
      many(5, (i) => x.hum(i * 700, [392, 494, 587, 784].slice(i % 2), 0.4, 'sine', 0.1));
      const heart = `<svg viewBox="0 0 100 92" ${shut}>${P('M50 88 C-24 40 6 -12 50 20 C94 -12 124 40 50 88 Z', '#ff4d6d') + S('M20 34 q0 -16 14 -18', '#ffb3c4', 6)}</svg>`;
      x.prop(heart, [[x.t[0], x.t[2] + 20, 0, 0.1, 0.1, 0], [50, 62, 0, 1, 1, 1], [50, 58, 0, 1.12, 1.12, 1], [50, 62, 0, 1, 1, 1], [50, 58, 0, 1.12, 1.12, 1], [50, n === 1 ? 30 : 62, 0, 1, 1, 1], [50, n === 1 ? 26 : 60, 0, 1.6, 1.6, 0]], 4600, { size: 46 });
      many(16, (i) => x.fly(['💗', '💛', '💙'][i % 3], [[50, 40], [50 + Math.cos(i * 0.393) * 60, 34 + Math.sin(i * 0.393) * 50]], 1100, { at: 4100, size: 7 }));
      who.forEach((q, i) => {
        const p = q.at, s = i ? 1 : -1;
        if (n === 1) x.go(q, [p, [50, 60, 0, 1.15], [50, 56, -8, 1.2], [50, 60, 8, 1.15], [50, 40, -8, 1.15], [50, 26, 0, 1.3], [58, 50, 12], [44, 70, -12], p], 5400);
        else if (n === 2) x.go(q, [p, [50 + s * 22, 86], [50 + s * 7, 84, s * -9, 1.25], [50 + s * 8, 82, s * 9, 1.25], [50 + s * 7, 84, s * -9, 1.25], [50 - s * 7, 82, 0, 1.25], [50 + s * 7, 84, 0, 1.25], [50 + s * 7, 60, 0, 1.4], [50 + s * 7, 84, 0, 1.2], p], 5200);
        else x.go(q, [p, ...ring(50, 74, 38, 14, i / n, 2.5, 30), p], 5400);
      });
      return 5500;
    },
    // into the box they go… and out they come: a giant, two that have changed places, or a cannonade
    wow(x) {
      const { t, who, n } = x, box = [t[0], t[1] - 6];
      x.grow([1, 1.2, 1.05, 1.3, 0.8, 1.35, 0.8, 1.4, 0.7, 1.5, 1], 3000);
      who.forEach((q, i) => x.go(q, [q.at, [(q.at[0] + box[0]) / 2, t[2] - 30, 180], [box[0], box[1], 360, 0.02]], 700, i * 220));
      many(6, (i) => x.hum(900 + i * 230, [150 + i * 30], 0.1, 'square', 0.08)); x.hum(2400, [160], 0.5, 'sine', 0.24, 1100);
      many(14, (i) => x.fly(['🎉', '🧦', '🍩', '⭐', '🐸', '🎈'][i % 6], [[t[0], t[2] + 10], [t[0] + (i - 7) * 9, -20 - (i % 3) * 12], [t[0] + (i - 7) * 14, 90]], 1700, { at: 2400 + i * 40, size: 9, spin: 300 }));
      who.forEach((q, i) => {
        const p = q.at, e = [box[0], box[1], 0, 0.02], o = who[(i + 1) % n].at;
        if (n === 1) x.go(q, [e, [50, 60, 0, 3.4], [50, 88, 0, 3.6, 3], [50, 88, -5, 3.4], [50, 88, 5, 3.4], [50, 88, 0, 2.6, 3.8], [50, 86, 0, 0.5], p], 3400, 2400);
        else if (n === 2) x.go(q, [e, [t[0], -20, 200, i ? 2.4 : 0.6], [o[0], o[1], 360, i ? 2.6 : 0.4], [o[0], o[1] - 12, 360, i ? 2.4 : 0.45], [o[0], o[1], 360, i ? 2.6 : 0.4], [50, 60, 360, 1.5], p.concat(360)], 3600, 2400);
        else x.go(q, [e, [50 + (i - 1) * 30, -46, 400, 1.3], [p[0], p[1], 720, 1.2, 0.7], [p[0], p[1] - 24, 720, 0.95, 1.1], p.concat(720), [p[0], p[1] - 10, 720], p.concat(720)], 2300, 2400 + i * 420);
      });
      return n > 2 ? 2400 + 2300 + n * 420 : 6100;
    },
    // the dragon takes them for a flight, one behind the other
    adventure(x) {
      const { t, who, n } = x, d = t[0] < 50 ? 1 : -1;
      // [x, y of its feet, turn]: out of the cave, a whole loop, and down
      const path = [[50 - d * 22, 66, -d * 6], ...many2(9, (k) => [50 + d * 28 * Math.sin(k * 0.7854), 30 + 40 * Math.cos(k * 0.7854), -d * 45 * k]), [50 + d * 24, 62, -d * 350], [50 + d * 30, 56, -d * 368]];
      const DRAGON = `<svg viewBox="0 0 160 90" ${shut}><g ${d < 0 ? 'transform="translate(160 0) scale(-1 1)"' : ''}>${P('M8 44 Q-2 28 8 18 Q18 34 34 42 Z', '#3fae5a') + P('M60 34 Q50 2 24 2 Q34 14 34 32 Z M92 34 Q96 0 124 0 Q112 14 114 30 Z', '#ffd23f') + P('M22 48 Q48 26 86 34 Q110 38 112 24 Q112 8 130 8 Q152 8 154 24 Q154 38 136 40 Q130 66 92 68 Q44 72 22 48 Z', '#4fc96a') + P('M46 60 Q70 70 96 62 L92 68 Q66 74 46 60 Z', '#d9ffd0', 0) + P('M54 66 v14 h12 v-13 M88 67 v13 h12 v-15', '#4fc96a') + C(132, 19, 5.500, '#fff', 3) + C(134, 19, 2.600, INK, 0) + S('M138 32 q8 1 12 -3', INK, 3) + P('M120 10 l-4 -10 l10 7 z M136 8 l4 -9 l5 11 z', '#ffd23f', 3)}</g></svg>`;
      x.prop(DRAGON, [[t[0], t[1], 0, 0.15, 0.15, 0], ...path, [50 + d * 30, 56, -d * 368, 0.15, 0.15, 0]], 5200, { at: 300, size: 52, over: 'under' });
      x.hum(200, [110], 0.8, 'sawtooth', 0.09, 60); many(4, (i) => x.hum(1000 + i * 950, [[392, 523], [523, 659], [659, 784], [784, 1047]][i], 0.2, 'square', 0.05));
      many(12, (i) => { const [a, b, r] = path[1 + i % 11], c = Math.cos(r * 0.01745) * d, e = Math.sin(r * 0.01745) * d; x.fly('🔥', [[a + c * 26, b + e * 36 - 8], [a + c * 46, b + e * 62]], 600, { at: 1100 + i * 330, size: 9 }); });
      who.forEach((q, i) => {                                         // their feet on its back, wherever it turns
        const seats = path.map(([a, b, r]) => { const c = Math.cos(r * 0.01745), e = Math.sin(r * 0.01745), ox = -d * (i * 11 - (n - 1) * 5), oy = -11; return [a + ox * c - oy * e, b + (ox * e + oy * c) * 1.44, r]; }), last = seats[seats.length - 1];
        x.go(q, [q.at, ...seats], 4800, 300); x.go(q, [last, [50 + (i - (n - 1) / 2) * 18, 0, -d * 540], q.at.concat(-d * 720), [q.at[0], q.at[1] - 9, -d * 720], q.at.concat(-d * 720)], 1500, 5100);
      });
      many(n * 5, (i) => x.fly(['💎', '⭐', '👑'][i % 3], [[20 + (i * 37) % 64, -20], [20 + (i * 37) % 64, 82]], 900, { at: 5300 + i * 60, size: 8, spin: 200 }));
      return 6700;
    },
    // small, big, enormous; two take turns; three circle the book like stars
    magic(x) {
      const { who, n } = x;
      x.float(5200);
      x.grow([1, 1.35, 0.7, 1.5, 0.7, 1.3, 1], 5000);
      many(6, (i) => x.hum(i * 800, i % 2 ? [1568, 1175, 784] : [659, 988, 1319], 0.5, 'sine', 0.08));
      many(18, (i) => x.fly(['✨', '⭐', '🌟'][i % 3], [[6 + (i * 37) % 90, 84], [10 + (i * 53) % 84, -10]], 1700, { at: i * 210, size: 6 + i % 4 * 2, spin: 180 }));
      who.forEach((q, i) => {
        const p = q.at, up = [p[0], p[1] - 12];
        if (n === 1) x.go(q, [p, up.concat(0, 0.3), [30, 60, 0, 0.3], [70, 50, 0, 0.3], [50, 70, 0, 1.6], [50, 92, -6, 3.6], [50, 90, 6, 3.8], [50, 92, 0, 3.4], [50, 70, 0, 0.6], p], 5400);
        else if (n === 2) x.go(q, [p, ...[0, 1, 2, 3, 4].map((k) => [i ? 72 : 28, 80, (k + i) % 2 ? 6 : -6, (k + i) % 2 ? 2.6 : 0.35]), [i ? 60 : 40, 70, 0, 1.6], p], 5400);
        else x.go(q, [p, ...ring(50, 40, 40, 22, i / n - 0.25, 2, 28).map((c, k) => c.concat(k * 26, 0.9)), p.concat(720)], 5600);
      });
      return 5700;
    },
    // the light goes round and shows what is in the sky: a rocket, a flying saucer, a constellation
    learn(x) {
      const { t, who, n } = x, lamp = [t[0], t[2] + 5];
      x.night(5600);
      x.prop(BEAM, [[lamp[0], lamp[1] + 108, 0, 1, 1, 0], [lamp[0], lamp[1] + 108, 60, 1, 1, 1], [lamp[0], lamp[1] + 108, 200, 1, 1, 1], [lamp[0], lamp[1] + 108, 330, 1, 1, 1], [lamp[0], lamp[1] + 108, 400, 1, 1, 0]], 5400, { size: 150, mid: true });
      x.grow([1, 1.25, 1.1, 1.25, 1.1, 1.25, 1], 5000);
      many(5, (i) => x.hum(i * 900, [523, 659, 784, 1047].slice(0, 2 + i % 3), 0.3, 'triangle', 0.11));
      many(14, (i) => x.fly(['⭐', '🪐', '✨', '🌙'][i % 4], [[5 + (i * 29) % 92, 2 + (i * 17) % 40], [7 + (i * 29) % 92, (i * 17) % 40]], 3600, { at: 500 + i * 90, size: 5 + i % 3 * 2 }));
      if (n < 3) who.forEach((q, i) => {
        const trip = ring(50, 34, 46, 34, 0.25 + i / 2, 2, 28), up = trip.map(([a, b], k) => [a, b, 0, 0.9]);
        x.go(q, [q.at, ...up, q.at], 5600);
        x.prop(`<i style="font-style:normal">${i ? '🛸' : '🚀'}</i>`, [q.at.concat(0, 0.2, 0.2, 0), ...trip.map(([a, b]) => [a, b + 11, 0, 1, 1, 1]), q.at.concat(0, 0.2, 0.2, 0)], 5600, { size: i ? 27 : 20, over: 'under' });
      }); else {
        const sky = [[16, 38], [50, 22], [84, 38], [68, 64], [32, 64]], used = who.map((_, i) => sky[i]);
        x.prop(`<svg viewBox="0 0 100 70" ${shut}><path d="M${used.map((c) => `${c[0]} ${c[1] - 5}`).join(' L')} Z" fill="none" stroke="#fff3a8" stroke-width="1.600" stroke-dasharray="3 2.500" stroke-linecap="round"/></svg>`, [[50, 100, 0, 1, 1, 0], [50, 100, 0, 1, 1, 0], [50, 100, 0, 1, 1, 1], [50, 100, 0, 1, 1, 1], [50, 100, 0, 1, 1, 0]], 4700, { at: 500, size: 100 });
        who.forEach((q, i) => { const c = used[i]; x.go(q, [q.at, c, c.concat(-10), c.concat(10, 1.25), c.concat(-10), c.concat(10, 1.25), c, q.at], 5400, i * 160); x.pop(1200 + i * 200, c[0], c[1] - 8, ['✨', '⭐']); });
      }
      return 6000;
    },
    // a stampede: one rides an elephant, two cross on theirs, three make a tower on it
    animals(x) {
      const { who, n } = x, herd = ['🦓', '🐇', '🦒', '🐕', '🐢', '🦘', '🐈', '🦔', '🐖', '🐿️'];
      x.grow([1, 1.12, 0.96, 1.15, 0.95, 1.12, 1], 3600);
      many(14, (i) => x.hum(i * 270, [i % 2 ? 98 : 130], 0.09, 'square', 0.07)); x.hum(300, [330], 0.6, 'sawtooth', 0.07, 620);
      const run = (e, dir, at, y, size, ms = 2300) => x.prop(`<i style="display:block;font-style:normal${dir > 0 ? ';transform:scaleX(-1)' : ''}">${e}</i>`, many2(11, (k) => [50 + dir * (-72 + k * 14.4), y - (k % 2) * 6, k % 2 ? 5 : -5]), ms, { at, size, over: size > 25 ? 'under' : false });
      herd.forEach((e, i) => run(e, 1, i * 300, 66 + (i * 7) % 26, 12 + (i % 3) * 3));
      who.forEach((q, i) => {
        const p = q.at, dir = n === 2 && i ? -1 : 1, up = n > 2 ? 19 + i * 17 : 19;
        const ride = many2(11, (k) => [50 + dir * (-72 + k * 14.4), 88 - (k % 2) * 6 - up, (k % 2 ? 5 : -5) * (n > 2 ? 1 + i : 1)]);
        x.go(q, [p, [p[0], p[1] - 40, 0], [-40 * dir + 50 - 50 * dir, 30]], 900, 200);
        x.go(q, ride, 3000, 1100);
        x.go(q, [[50 + dir * 72, 40], [50 + dir * 20, -30, -360 * dir], [p[0], p[1], -720 * dir], [p[0], p[1] - 9, -720 * dir], p.concat(-720 * dir)], 1500, 4100);
        if (n < 3 || !i) run(i ? '🐘' : '🐘', dir, 1100, 88, 34, 3000);
      });
      return 5700;
    },
  };

  function mount(stage, api) {
    const box = document.createElement('div');
    box.className = 'pb';
    box.innerHTML = `<style>${CSS}</style><div class="pb-far">${FAR.map(([, , b]) => `<div class="pb-f${b ? ' b' : ''}">${b ? bird : cloud}</div>`).join('')}</div><div class="pb-rig"></div><div class="pb-dark"></div><div class="pb-sea"></div>
      <div class="pb-ship"><div class="pb-wheel"><div class="pb-turn">${wheelSvg}</div><button type="button" class="pb-prev" aria-label="◀"><i>◀</i></button><button type="button" class="pb-more" aria-label="▶"><i>▶</i></button><button type="button" class="pb-helm" data-toy="spin" aria-label="${M.t(T.log)}">${logSvg}</button></div></div>`;
    stage.append(box);
    const $ = (c) => box.querySelector(c), sea = $('.pb-sea'), ship = $('.pb-ship'), rig = $('.pb-rig'), far = [...box.querySelectorAll('.pb-f')], prev = $('.pb-prev'), more = $('.pb-more'), wheel = $('.pb-turn'), helm = $('.pb-helm');
    const els = {}, crew = {}, ashore = [], IDS = prizes.map((p) => p.id);   // ashore: who is on the land, the first to come first
    let dead = false, books = [], fam = [], at = 0, B = null, isles = {}, pos = 0, hand = null, o = SHAPE.up, size = -1;
    const have = (id) => !!api.levels[id] && !api.away.includes(id);
    const anim = (el, frames, opt) => (api.calm || !el.animate ? null : el.animate(frames, { easing: 'ease-in-out', ...opt }));
    const side = () => innerWidth >= innerHeight;

    // ---------- The ship, as big as its crew, and everybody's place on it ----------
    function build(k) {
      size = k; o = SHAPE[side() ? 'side' : 'up'];
      Object.entries({ '--u': `min(100cqw / ${o.w}, 100cqh / ${o.h})`, '--w': o.w, '--h': o.h, '--iw': o.land[0], '--it': o.land[1], '--wb': o.wheel[0], '--wd': o.wheel[1] }).forEach(([n, v]) => box.style.setProperty(n, v));
      box.dataset.ship = k;
      ship.querySelectorAll(':scope > svg').forEach((x) => x.remove());
      rig.innerHTML = mast(o, k);
      ship.insertAdjacentHTML('afterbegin', hull(o, k) + back(o, k));
      ship.insertAdjacentHTML('beforeend', front(o, k) + nest(o, k));
      IDS.forEach((id, i) => {
        const { c } = crew[id], hole = i >= 6 && i < 10, top = i >= 10, x = i < 6 ? o.deck[i] : hole ? o.holes[i - 6] : i === 10 ? o.nest : o.ham;
        c.classList.toggle('in', i >= 6);
        c.style.setProperty('--s', i < 6 ? o.size : 58);
        c.style.left = `calc(50cqw + ${x - o.w / 2} * var(--u))`;
        c.style.top = top ? `calc(${i === 10 ? 60 : 62} * var(--u))` : `calc(100cqh - ${hole ? o.hole - 28 : o.rail} * var(--u))`;
      });
    }
    const count = () => IDS.filter((id) => api.levels[id]).length;

    // ---------- The crew ----------
    prizes.forEach(({ id }) => {
      const c = document.createElement('div'), body = document.createElement('div'), el = (els[id] = api.prize(id));
      c.className = 'pb-c'; c.dataset.crew = id;
      body.append(el); c.append(body); ship.append(c);
      crew[id] = { id, c, body, el, spot: -1, x: 0, y: 0 };
      el.addEventListener('click', (e) => {
        if (!have(id) || el.dataset.moved || !books[at - 1]) return;  // a shadow, one that is away or no land here: the island's own answer
        api.used(e);
        if (hand) { hand.remove(); hand = null; api.set('hint', 1); }
        if (crew[id].spot < 0) { land(id); api.after(api.calm ? 100 : 760, () => { if (crew[id].spot >= 0) perform(id); }); } else if (crew[id].tired) home(id); else perform(id);
      });
    });
    build(stageOf(count()));
    // four places on the land, in % of it: the feet of who goes ashore
    const PLACES = [[13, 85], [36, 89], [64, 89], [87, 85]];
    const land0 = () => isles[at] && isles[at].querySelector('.bl');
    const lay = () => { const d = isles[at]; return d ? [d.offsetLeft, d.offsetTop, d.offsetWidth, d.offsetHeight] : [0, 0, 1, 1]; };
    function place(q) {                                               // where it stands now, in px from its place on board
      if (!isles[at] || q.spot < 0) return [0, 0];
      const [l, t, w, h] = lay(), [px, py] = PLACES[q.spot];
      return [l + px / 100 * w - q.c.offsetLeft, t + py / 100 * h - q.c.offsetTop];
    }
    function go(q, ms = 700) {
      const [x, y] = place(q), was = [q.x, q.y];
      q.x = x; q.y = y;
      q.c.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      const up = Math.min(was[1], y) - 40;
      if (ms) anim(q.c, [{ translate: `${was[0]}px ${was[1]}px` }, { translate: `${(was[0] + x) / 2}px ${up}px`, offset: 0.5 }, { translate: `${x}px ${y}px` }], { duration: ms, easing: 'ease-in-out' });
    }
    function land(id) {
      const q = crew[id];
      if (ashore.length >= PLACES.length) home(ashore[0]);
      const taken = ashore.map((x) => crew[x].spot);
      q.spot = [1, 2, 0, 3].find((i) => !taken.includes(i)); q.tired = false;
      ashore.push(id); q.c.classList.add('out');
      W.note(330, 0, 0.4, 'sine', 0.13, 880);
      go(q);
    }
    function home(id, ms) {
      const q = crew[id];
      if (q.spot < 0) return;
      free(q);
      ashore.splice(ashore.indexOf(id), 1);
      q.spot = -1; q.tired = false; q.c.classList.remove('out');
      if (ms !== 0) W.note(660, 0, 0.35, 'sine', 0.1, 300);
      go(q, ms);
    }

    // ---------- Acting out the book: what each sticker makes them do ----------
    const fr = (list) => list.map(([x, y, r = 0, a = 1, b = a]) => ({ transform: `translate(${x}%, ${y}%) rotate(${r}deg) scale(${a}, ${b})` }));
    const ACT = {
      funny: [[[0, 0], [0, 0, -14], [0, -8, 14], [0, 0, -90, 1], [0, 0, -100], [0, 0, -80], [0, 0, -100], [0, 0, 0]], 1900, ['😂']],
      scary: [[[0, 0], [0, -22, 0, 0.94, 1.12], [0, 0, 0, 1.1, 0.6], [3, 0, 0, 1.1, 0.6], [-3, 0, 0, 1.1, 0.6], [3, 0, 0, 1.1, 0.6], [-3, 0, 0, 1.1, 0.6], [3, 0, 0, 1.1, 0.6], [0, 0]], 1900, ['❗', '💦']],
      sad: [[[0, 0], [0, 0, 10, 1.05, 0.86], [0, 0, 14, 1.05, 0.84], [0, 0, 8, 1.05, 0.88], [0, 0, 14, 1.05, 0.84], [0, 0, 8, 1.05, 0.88], [0, 0]], 2200, ['💧']],
      sweet: [[[0, 0], [0, -5, -10, 1.06], [0, -5, 10, 1.06], [0, -5, -10, 1.06], [0, -5, 10, 1.06], [0, 0]], 1900, ['💗']],
      wow: [[[0, 0], [0, 0, 0, 1.2, 0.6], [0, -90, 0, 0.86, 1.2], [0, -96, 180], [0, -80, 360], [0, 0, 360, 1.2, 0.7], [0, 0, 360]], 1500, ['❗', '⭐']],
      adventure: [[[0, 0], [30, -6, 8], [55, 0, 4], [20, -10, -8], [-40, 0, -6], [-55, -6, -8], [-10, -30, 0], [0, 0]], 2000, ['⚔️', '🔥']],
      magic: [[[0, 0], [0, -60, -8, 0.7], [0, -76, 8, 1.3], [0, -60, -8, 0.8], [0, -40, 6, 1.15], [0, 0]], 2400, ['✨']],
      learn: [[[0, 0], [0, 0, 8], [0, 0, 8], [0, 0, 8], [0, -34, 0, 0.94, 1.1], [0, 0, 0, 1.1, 0.88], [0, 0]], 1800, ['💡']],
      animals: [[[0, 0], [22, -34, 12], [40, 0, 0, 1.1, 0.84], [18, -34, -12], [0, 0, 0, 1.1, 0.84], [-22, -34, -12], [-36, 0, 0, 1.1, 0.84], [-16, -34, 12], [0, 0]], 2000, ['🐾']],
      plain: [[[0, 0], [0, -16, -6], [0, 0], [0, -16, 6], [0, 0]], 1100, ['📖']],
    };
    const doIt = (id, what, quiet) => {
      const q = crew[id], [list, ms, signs] = ACT[what] || ACT.plain;
      if (q.act) q.act.cancel();
      q.body.style.transformOrigin = what === 'magic' || what === 'wow' ? '50% 50%' : '50% 92%';
      q.act = anim(q.body, fr(list), { duration: ms });
      if (!quiet) W.bits(q.el, signs, 4, { up: true, y: 0.1 });
      return ms;
    };

    // ---------- The great moments (SHOW), told with a few verbs ----------
    let show1 = null;                                                 // the one that is on: { end, left: what to undo, late: somebody came meanwhile }
    const free = (q) => { if (q.acts) q.acts.forEach((a) => a && a.cancel()); q.acts = []; q.body.querySelectorAll('.pb-sheet').forEach((x) => x.remove()); };
    function stop() { if (!show1) return; const s = show1; show1 = null; s.left.forEach((f) => f()); Object.values(crew).forEach(free); }
    function great(tag) {
      const el = land0(), fx = el.querySelector('.bl-fx'), own = el.querySelector(`.bl-t[data-tag="${tag}"]`), w = el.offsetWidth, h = el.offsetHeight, me = (show1 = { tag, left: [], late: '', who: [] }), on = (f) => (...a) => { if (show1 === me && !dead) f(...a); };
      const later = (ms, f) => (ms ? api.after(ms, on(f)) : f()), mid = own.offsetLeft + own.offsetWidth / 2;
      const who = ashore.map((id) => { const q = crew[id]; if (q.act) q.act.cancel(); free(q); q.tired = true; return Object.assign(q, { at: PLACES[q.spot] }); });
      me.who = who;
      const keep = (a) => { if (a) me.left.push(() => a.cancel()); return a; }, SC = 1.12;
      const x = {
        t: [mid / w * 100, (own.offsetTop + own.offsetHeight) / h * 100, own.offsetTop / h * 100], who, n: who.length,
        // somebody goes along these places: [x, y, turn, scale, scale of the height]; the last one is where it stays
        go(q, list, ms, at = 0) {
          const k = q.at; q.body.style.transformOrigin = '50% 100%';
          const a = anim(q.body, list.map(([px, py, r = 0, a1 = 1, b1 = a1]) => ({ transform: `translate(${((px - k[0]) / 100 * w / SC).toFixed(1)}px, ${((py - k[1]) / 100 * h / SC).toFixed(1)}px) translateY(-50%) rotate(${r}deg) translateY(50%) scale(${a1}, ${b1})` })), { duration: ms, delay: at, fill: 'forwards', easing: 'linear' });
          (q.acts = q.acts || []).push(a);
        },
        wear(q, svg, at, ms) { later(at, () => { q.body.insertAdjacentHTML('beforeend', svg); const s = q.body.lastElementChild; later(ms - 500, () => { const a = anim(s, [{ transform: 'none', opacity: 1 }, { transform: 'translate(60%, -160%) rotate(70deg)', opacity: 0 }], { duration: 500, fill: 'forwards' }); if (a) a.onfinish = () => s.remove(); else s.remove(); }); }); },
        // the thing of this sticker swells and shrinks from its feet
        grow(list, ms, at = 0) { keep(anim(own, list.map((k, i) => ({ transform: `scale(${k}, ${i % 2 ? k * 1.05 : k * 0.95}) rotate(${i % 2 ? 2 : -2}deg)` })), { duration: ms, delay: at })); own.style.zIndex = 2; me.left.push(() => { own.style.zIndex = ''; }); },
        jump(at, k) { el.querySelectorAll('.bl-t, .bl-book').forEach((y, i) => { if (y !== own) keep(anim(y, [{ translate: '0 0' }, { translate: `0 ${-k}%`, rotate: `${i % 2 ? 3 : -3}deg` }, { translate: '0 0' }], { duration: 380, delay: at + i * 30 })); }); },
        float(ms) { keep(anim(el, [{ translate: '0 0' }, { translate: '0 -5%', rotate: '-1.500deg' }, { translate: '0 -3%', rotate: '1.500deg' }, { translate: '0 -6%', rotate: '-1.500deg' }, { translate: '0 0', rotate: '0deg' }], { duration: ms })); },
        night(ms) { el.classList.add('dark'); const f = () => el.classList.remove('dark'); later(ms, f); me.left.push(f); },
        hum(at, list, dur, type, vol, to) { later(at, () => list.forEach((n, i) => W.note(n, i * dur * 0.8, dur, type, vol, to || 0))); },
        pop(at, px, py, signs) { later(at, () => { for (let i = 0; i < 8; i++) x.fly(signs[i % signs.length], [[px, py], [px + Math.cos(i * 0.785) * 22, py + Math.sin(i * 0.785) * 22]], 700, { size: 8 }); }); },
        fly(sign, list, ms, { at: when = 0, size: s = 8, spin = 0 } = {}) { x.prop(`<i style="font-style:normal">${sign}</i>`, list.map(([a, b], i) => [a, b, spin * i / (list.length - 1), 1, 1, i === list.length - 1 ? 0 : 1]), ms, { at: when, size: s }); },
        // a thing along [x, y of its feet, turn, scale, scale of the height, how much it is seen]; size: its width in %; over: in front of who is ashore ('under': just behind them)
        prop(html, list, ms, { at: when = 0, size: s = 20, over, mid: centre } = {}) {
          later(when, () => {
            const b = document.createElement('b'), emoji = !html.startsWith('<svg'), wide = s / 100 * w, by = over ? ship : fx, [l, t] = over ? lay() : [0, 0];
            b.innerHTML = html;
            b.style.cssText = `position:absolute;left:0;top:0;pointer-events:none;line-height:1;font-weight:400;transform-origin:${centre ? '50% 50%' : '50% 100%'};${emoji ? `font-size:${wide}px;` : `width:${wide}px;`}${over ? `z-index:${over === 'under' ? 29 : 31};` : ''}`;
            by.append(b);
            const bw = b.offsetWidth, bh = b.offsetHeight, a = anim(b, list.map(([px, py, r = 0, a1 = 1, b1 = a1, seen = 1]) => ({ transform: `translate(${(l + px / 100 * w - bw / 2).toFixed(1)}px, ${(t + py / 100 * h - bh).toFixed(1)}px) rotate(${r}deg) scale(${a1}, ${b1})`, opacity: seen })), { duration: ms, fill: 'backwards', easing: 'linear' });
            me.left.push(() => b.remove());
            if (a) a.onfinish = () => b.remove(); else b.remove();
          });
        },
      };
      const ms = SHOW[tag](x);
      api.after(ms, on(() => { const late = me.late; stop(); if (late && crew[late] && crew[late].spot >= 0) perform(late); }));
    }

    let turn = 0;
    const tagsNow = () => B.tagsOf(books[at - 1]);
    // The one she sent: with its own sticker on this land (or one that works on any), the great moment, with everybody who is ashore; and whoever
    // comes to a land where its friend is already ashore joins it. If not, the stickers in turn
    function perform(id) {
      const b = books[at - 1], el = land0(), q = crew[id], own = OWN[id];
      if (!b || !el || dead) return;
      if (show1) { if (!show1.who.includes(q) || (own !== show1.tag && tagsNow().includes(own))) show1.late = id; return; }  // the story goes on: and then its own
      const tags = tagsNow(), host = [id, ...ashore].map((x) => OWN[x]).find((t) => tags.includes(t));
      q.tired = true;                                                 // the next tap on it takes it back aboard
      if (own === 'open') { B.open(el, true); W.bits(q.el, ['A', 'B', 'C', 'Ç'], 6, { up: true, color: '#5da82b' }); ashore.forEach((x, i) => api.after(600 + i * 120, () => doIt(x, 'plain', true))); return; }
      if (own === 'tower') { tower(el); return; }
      if (own === 'night') { sleep(); return; }
      if (host && !api.calm) { B.open(el, false, true); great(host); return; }
      if (host) { B.act(el, host); doIt(id, host); return; }
      const what = tags[turn++ % (tags.length || 1)];
      if (what) B.act(el, what);
      doIt(id, what);
    }
    // the turtle: a tower with the family's other covers, until it falls
    let pile = null;
    function tower(el) {
      if (pile) pile.remove();
      const mine = pile = document.createElement('div'), others = books.filter((x) => x !== books[at - 1]), n = Math.min(7, others.length + 1);
      mine.className = 'pb-pile'; mine.style.left = '30%';
      el.append(mine);
      for (let i = 0; i < n; i++) api.after(i * (api.calm ? 60 : 210), () => {
        if (pile !== mine) return;
        const c = document.createElement('span'); c.className = 'c'; c.innerHTML = B.cover(others[i] || books[at - 1]);
        mine.prepend(c); W.note(262 * [1, 1.122, 1.26, 1.335, 1.498, 1.682, 1.888][i], 0, 0.2, 'triangle', 0.18);
        anim(c, [{ transform: 'translateY(-240%) rotate(14deg)' }, { transform: 'translateY(0) scale(1.1, .8)', offset: 0.75 }, { transform: 'none' }], { duration: 320 });
      });
      api.after(n * 210 + 900, () => {
        if (pile !== mine) return;
        pile = null;
        [523, 440, 349, 262].forEach((f, i) => W.note(f, i * 0.07, 0.12, 'square', 0.06));
        ashore.forEach((x) => doIt(x, 'wow', true));
        const all = [...mine.children];
        if (api.calm) { mine.remove(); return; }
        all.forEach((c, i) => anim(c, [{ transform: 'none' }, { transform: `translate(${(i % 2 ? 1 : -1) * (60 + i * 26)}%, 120%) rotate(${(i % 2 ? 1 : -1) * 130}deg)`, opacity: 0 }], { duration: 800, delay: i * 30, fill: 'forwards', easing: 'ease-in' }));
        api.after(1200, () => mine.remove());
      });
    }
    // the moon: night falls, and everybody ashore sleeps until morning
    let morning = 0;
    function sleep() {
      const mine = ++morning;
      box.classList.add('night'); api.sky('#232a68');
      [523, 440, 392, 330, 262].forEach((f, i) => W.note(f, i * 0.32, 0.5, 'sine', 0.11));
      ashore.forEach((x, i) => { doIt(x, 'sad', true); W.bits(crew[x].el, ['z', 'z', 'Z'], 3, { up: true, each: 500, color: '#fff' }); });
      api.after(3600, () => { if (morning !== mine) return; box.classList.remove('night'); api.sky(); [392, 523, 659].forEach((f, i) => W.note(f, i * 0.12, 0.3, 'triangle', 0.13)); ashore.forEach((x) => doIt(x, 'plain', true)); });
    }

    // ---------- Sailing: the lands come from far away, straight to the prow, and pass by on one side ----------
    const clamp = (x) => Math.max(0, Math.min(1, x));
    function isle(i) {                                                // 0: the next book's; 1…: the family's, the newest first
      const d = document.createElement('div'), bob = document.createElement('div');
      d.className = 'pb-isle'; bob.className = 'pb-bob'; d.append(bob); d.dataset.i = i; d.style.zIndex = 5000 - i;
      if (i) bob.append(B.make(books[i - 1], fam));
      else {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'pb-next'; b.setAttribute('aria-label', M.t(T.next)); b.append(B.sketch());
        b.addEventListener('click', () => { W.make('hop', b); api.say(T.next); api.after(M.isMuted() ? 500 : 1900, () => api.go()); });
        bob.append(b);
      }
      return d;
    }
    function around(p) {                                              // only the lands near the ship exist
      const f = Math.floor(p), want = [f - 1, f, f + 1, f + 2].filter((i) => i >= 0 && i <= books.length);
      Object.keys(isles).forEach((i) => { if (!want.includes(+i)) { isles[i].remove(); delete isles[i]; } });
      want.forEach((i) => { if (!isles[i]) { isles[i] = isle(i); sea.append(isles[i]); } });
    }
    function show(p) {
      pos = p; around(p);
      const w = box.clientWidth, u = Math.min(w / o.w, box.clientHeight / o.h);
      Object.entries(isles).forEach(([i, el]) => {
        const d = +i - p, s = d >= 0 ? 1 / (1 + 4.5 * d) : 1 - 1.1 * d, way = i % 2 ? 1 : -1, seen = d >= 0 ? clamp((1 - d) * 5) : clamp(1 + (d + 0.45) * 3);
        el.style.transform = `translate(${(d >= 0 ? (1 - s) * way * 90 * u : d * 1.5 * w * way).toFixed(1)}px, ${(d >= 0 ? (s - 1) * 45 * u : -60 * d * u).toFixed(1)}px) scale(${s.toFixed(3)})`;
        el.style.opacity = seen; el.style.visibility = seen ? '' : 'hidden'; el.style.pointerEvents = Math.abs(d) < 0.05 ? '' : 'none';
      });
      far.forEach((el, k) => {                                        // clouds and gulls that go by between one land and the next
        const t = (((k * 0.618 + p * 0.9) % 1) + 1) % 1, [sx, y] = FAR[k];
        el.style.transform = `translate(${(sx * (60 + 330 * t * t) * u * (o.w / 360)).toFixed(1)}px, ${(y * (0.8 + 2.4 * t * t) * u).toFixed(1)}px) scale(${(0.3 + 2 * t * t).toFixed(3)})`;
        el.style.opacity = Math.min(1, t * 6, (1 - t) * 5).toFixed(2);
      });
      wheel.style.transform = `rotate(${(p * 220).toFixed(1)}deg)`;
    }
    const lean = (d) => { box.classList.toggle('go', !!d); [ship, rig].forEach((x) => { x.style.rotate = api.calm || !d ? '' : `${d * 1.8}deg`; }); };
    const leave = () => { stop(); [...ashore].forEach((x) => home(x, 380)); if (pile) { pile.remove(); pile = null; } delete sea.dataset.at; };
    let raf = 0;
    function sail(to) {
      const goal = Math.max(0, Math.min(books.length, to)), from = pos;
      cancelAnimationFrame(raf);
      if (goal !== at) { leave(); W.note(200, 0, 0.7, 'sine', 0.1, 420); W.note(150, 0.05, 0.9, 'triangle', 0.05, 300); }
      at = goal; buttons();
      const here = () => { show(goal); lean(0); sea.dataset.at = goal; };
      if (api.calm || goal === from) { here(); return Promise.resolve(); }
      lean(Math.sign(goal - from));
      const ms = Math.min(2200, 500 + Math.abs(goal - from) * 800), t0 = performance.now();
      return new Promise((ok) => {
        const step = (now) => {
          if (dead) return;
          const k = clamp((now - t0) / ms), e = 1 - (1 - k) ** 2.4;
          show(from + (goal - from) * e);
          if (k < 1) raf = requestAnimationFrame(step); else { here(); ok(); }
        };
        raf = requestAnimationFrame(step);
      });
    }
    const buttons = () => { prev.disabled = at <= 0; more.disabled = at >= books.length; };
    prev.addEventListener('click', () => sail(at - 1));
    more.addEventListener('click', () => sail(at + 1));
    // with a finger: on the sky it pulls the next land near; on the wheel it turns it
    let from = null, moved = false;
    const LAND = () => (from.wheel ? 150 : -box.clientWidth * 0.75);  // px of finger for one land
    box.addEventListener('pointerdown', (e) => { if (from || e.target.closest('.pb-log, .pb-c, .w-guest')) return; from = { x: e.clientX, p: pos, t: performance.now(), id: e.pointerId, wheel: !!e.target.closest('.pb-wheel') }; moved = false; });
    box.addEventListener('pointermove', (e) => {
      if (!from || e.pointerId !== from.id || !B) return;
      const d = e.clientX - from.x;
      if (!moved && Math.abs(d) < 12) return;
      if (!moved) { moved = true; cancelAnimationFrame(raf); from.p = pos; from.x = e.clientX; try { box.setPointerCapture(e.pointerId); } catch (x) { /* the finger is already up */ } leave(); return; }
      const p = from.p + d / LAND();
      lean(Math.sign(p - from.p) || 1);
      show(p < 0 ? p * 0.12 : p > books.length ? books.length + (p - books.length) * 0.12 : p);
    });
    const up = (e) => {
      if (!from || e.pointerId !== from.id) return;
      const go1 = (e.clientX - from.x) / LAND(), fast = Math.abs(e.clientX - from.x) / Math.max(1, performance.now() - from.t) > 0.3, base = Math.round(from.p);
      from = null;
      if (!B || !moved) return;
      sail(fast || Math.abs(go1) > 0.28 ? (Math.abs(go1) > 1 ? Math.round(pos) : base + Math.sign(go1)) : base);
      setTimeout(() => { moved = false; }, 60);
    };
    ['pointerup', 'pointercancel'].forEach((n) => box.addEventListener(n, up));
    box.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);  // letting go after sailing is not a tap

    // ---------- The log: every cover, and the medals ----------
    helm.addEventListener('click', () => {
      if (!B) return;
      W.make('pop', helm.firstElementChild);
      const log = document.createElement('div'), open = performance.now();
      log.className = 'pb-log';
      log.innerHTML = `<h3><span>${M.t(T.log)}</span><button type="button" aria-label="✖">✖️</button></h3><div class="pb-medals">${B.MEDALS.map((m) => `<button type="button" class="${m.ok(books) ? '' : 'no'}" data-m="${m.id}" aria-label="${M.t(m.name)}">${m.e}</button>`).join('')}</div><div class="pb-covers">${books.map((b, i) => `<button type="button" data-i="${i + 1}" class="${i + 1 === at ? 'on' : ''}">${B.cover(b)}</button>`).join('')}</div>`;
      box.append(log);
      anim(log, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
      const on = log.querySelector('.on');
      if (on) on.scrollIntoView({ block: 'center' });
      log.addEventListener('click', (e) => {
        const m = e.target.closest('[data-m]'), b = e.target.closest('[data-i]');
        if (performance.now() - open < 250) return;                   // the same tap twice
        if (m) { const md = B.MEDALS.find((x) => x.id === m.dataset.m); if (m.classList.contains('no')) M.sounds.boing(); else W.make('wave', m, false); api.say(md.name); return; }
        if (b) { log.remove(); sail(+b.dataset.i).then(() => { if (!dead) api.say(T.ahoy); }); return; }
        if (e.target.closest('h3 button') || e.target === log) log.remove();
      });
    });


    let was = '';
    const fit = () => { const now = `${box.clientWidth} ${box.clientHeight}`; if (dead || now === was) return; was = now; build(size); if (!B) return; stop(); cancelAnimationFrame(raf); show(at); lean(0); sea.dataset.at = at; ashore.forEach((x) => go(crew[x], 0)); };
    addEventListener('resize', fit);
    // The books are read each time she comes in: what the family adds or changes in the game is what she finds here
    getArt().then(() => {
      if (dead) return;
      B = window.BOOK_LANDS; B.style(); books = B.books(); fam = B.family();
      at = books.length ? 1 : 0; show(at); sea.dataset.at = at; buttons();
      const first = IDS.find(have);
      if (first && books.length && !api.get('hint', 0) && !api.calm) { hand = document.createElement('i'); hand.className = 'pb-hand'; hand.textContent = '👆'; hand.style.fontStyle = 'normal'; crew[first].c.append(hand); }
    }).catch((e) => console.warn(e));

    return {
      arrive(id) {
        home(id, 0); api.paint(els[id]);
        const k = stageOf(count());
        if (k !== size) {                                             // there are enough of them for a bigger ship
          build(k);
          anim(ship, [{ scale: '1 1' }, { scale: '1.06 .8' }, { scale: '.96 1.12' }, { scale: '1 1' }], { duration: 900 }); anim(rig, [{ translate: '0 -100%' }, { translate: '0 0' }], { duration: 900 });
          [262, 330, 392, 523, 659].forEach((f, i) => W.note(f, 0.1 + i * 0.1, 0.3, 'triangle', 0.13)); W.bits(helm, ['⭐', '⚓', '🎉'], 9, { up: true });
        }
        return els[id];
      },
      destroy() { dead = true; stop(); cancelAnimationFrame(raf); removeEventListener('resize', fit); },
    };
  }
  W.mount('passport', mount);
})();

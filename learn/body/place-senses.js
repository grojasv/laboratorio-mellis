// 1. Els cinc sentits: na Bruna's face fills the screen and the world behind her is grey and silent until each sense wakes up.
// Mission: she wonders about something and one sense can tell her; then one box she cannot see into, with a clue for each sense.
(function () {
  const M = window.Mellis, A = window.BODY_ART, U = window.BODY_UNIT, B = window.BODY, T = U.S[1];
  const { INK, SKIN, SKIN2, HAIR, emo } = A;
  const CX = 176, CY = 262;
  const eye = (x) => `<g transform="translate(${x} -30)"><ellipse rx="25" ry="22" fill="#fff" stroke="${INK}" stroke-width="4.5"/><g class="look"><circle r="13" fill="#8a5a2c"/><circle r="7" fill="${INK}"/><circle cx="4" cy="-5" r="4" fill="#fff"/></g>
    <path class="lid" d="M-26 4 C-26 -30 26 -30 26 4 Q20 27 0 27 Q-20 27 -26 4 Z" fill="${SKIN2}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-20 -31 q20 -13 40 0" fill="none" stroke="${HAIR}" stroke-width="6" stroke-linecap="round"/></g>`;
  const EAR = (s) => `<g data-t="hearing" class="sense" transform="translate(${s * 114} 2)"><rect class="hit" x="${s > 0 ? -16 : -34}" y="-46" width="50" height="92"/><ellipse rx="21" ry="30" fill="${SKIN}" stroke="${INK}" stroke-width="4.5"/><path d="M${s * 2} -15 q${s * 14} 12 0 28 q${-s * 5} 5 ${-s * 6} -2" fill="none" stroke="${SKIN2}" stroke-width="5" stroke-linecap="round"/></g>`;
  const HANDY = `<g data-t="touch" class="sense" transform="translate(306 352)"><rect class="hit" x="-44" y="-62" width="92" height="112"/><path d="M-10 60 L-8 20 M12 60 L14 20" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M-10 70 L-8 20 M12 70 L14 20" stroke="${SKIN}" stroke-width="22" stroke-linecap="round"/>
    <g stroke="${INK}" stroke-width="22" stroke-linecap="round" fill="none"><path d="M-19 2 L-26 -28 M-5 -4 L-7 -42 M9 -4 L13 -40 M22 2 L32 -24 M-24 16 L-38 2"/></g><rect x="-30" y="-14" width="60" height="46" rx="20" fill="${SKIN}" stroke="${INK}" stroke-width="4.5"/>
    <g stroke="${SKIN}" stroke-width="13.5" stroke-linecap="round" fill="none"><path d="M-19 2 L-26 -28 M-5 -4 L-7 -42 M9 -4 L13 -40 M22 2 L32 -24 M-22 15 L-38 2"/></g><path d="M-14 14 q12 8 26 0" fill="none" stroke="${SKIN2}" stroke-width="4" stroke-linecap="round"/></g>`;
  const FACE = (o = {}) => `<g id="face" transform="translate(${CX} ${CY})">
      <path d="M-70 96 Q-120 130 -150 240 H150 Q120 130 70 96 Z" fill="#ffd23f" stroke="${INK}" stroke-width="5"/>
      ${A.circles([[-88, -66, 44], [-56, -108, 44], [0, -124, 46], [56, -108, 44], [88, -66, 44], [-106, -20, 30], [106, -20, 30]], HAIR, 4)}${EAR(-1)}${EAR(1)}
      <circle r="112" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>${A.circles([[-74, -74, 28], [-40, -92, 30], [0, -98, 30], [40, -92, 30], [74, -74, 28]], HAIR, 0)}
      <path d="M-108 -44 Q0 -100 108 -44" fill="none" stroke="${INK}" stroke-width="27" stroke-linecap="round"/><path d="M-108 -44 Q0 -100 108 -44" fill="none" stroke="#ffd23f" stroke-width="18" stroke-linecap="round"/>
      <circle cx="-72" cy="34" r="18" fill="#ff7f7a" opacity=".45"/><circle cx="72" cy="34" r="18" fill="#ff7f7a" opacity=".45"/>
      <g data-t="sight" class="sense"><rect class="hit" x="-78" y="-62" width="156" height="58"/>${eye(-43)}${eye(43)}</g>
      ${o.blind ? `<g class="blind"><path d="M-113 -48 Q0 -70 113 -48 L112 4 Q0 -14 -112 4 Z" fill="#9b5de5" stroke="${INK}" stroke-width="5"/><path d="M-70 -34 q10 10 20 0 M50 -34 q10 10 20 0" fill="none" stroke="#d8c0ff" stroke-width="5" stroke-linecap="round"/></g>` : ''}
      <g data-t="smell" class="sense"><rect class="hit" x="-32" y="-3" width="64" height="44"/><path d="M-6 -2 C-10 10 -20 18 -15 27 Q0 38 15 27 C20 18 10 10 6 -2" fill="${SKIN2}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="-7" cy="26" r="3.4" fill="${INK}"/><circle cx="7" cy="26" r="3.4" fill="${INK}"/></g>
      <g data-t="taste" class="sense"><rect class="hit" x="-54" y="43" width="108" height="56"/><path d="M-40 54 Q0 84 40 54 Q30 96 0 96 Q-30 96 -40 54 Z" fill="#8a2a43" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-30 57 Q0 74 30 57 L28 62 Q0 79 -28 62 Z" fill="#fff"/><path class="tongue" d="M-20 84 Q0 70 20 84 Q18 96 0 96 Q-18 96 -20 84 Z" fill="#ff7aa8" stroke="${INK}" stroke-width="3"/></g>
    </g>${HANDY}`;
  const house = (x, y, w, h, c, r) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${INK}" stroke-width="4"/><path d="M${x - 9} ${y} L${x + w / 2} ${y - 34} L${x + w + 9} ${y} Z" fill="${r}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${[0.2, 0.6].map((f) => `<rect x="${x + w * f}" y="${y + 16}" width="${w * 0.2}" height="24" rx="3" fill="#fff6c9" stroke="${INK}" stroke-width="3"/>`).join('')}</g>`;
  const TOWN = `<g class="town"><rect x="-900" y="-900" width="2200" height="2400" fill="#a9e2ff" class="sky"/><circle cx="40" cy="10" r="34" fill="#ffd23f" stroke="${INK}" stroke-width="4" class="sun"/><path d="M-900 110 Q-200 20 100 90 T1300 60 V1500 H-900 Z" fill="#a4dd88"/>
    ${house(-190, 60, 92, 150, '#ffd9b0', '#e5735f')}${house(-84, 80, 80, 130, '#fff1d6', '#d9813f')}${house(6, 62, 74, 150, '#ffc4cf', '#c95c4a')}${house(276, 66, 84, 150, '#fff1d6', '#e5735f')}${house(376, 84, 96, 130, '#cfe8ff', '#d9813f')}${house(486, 60, 90, 150, '#ffd9b0', '#c95c4a')}
    <path d="M-900 200 H1300 V1500 H-900 Z" fill="#f4e0b5"/></g>`;
  const LAYERS = {
    sight: '', hearing: `<g class="notes">${emo('🎵', 42, 176, 32, 'bob', 'style="--i:0"')}${emo('🎶', 22, 128, 30, 'bob', 'style="--i:1"')}${emo('🐦', 58, 92, 34, 'bob', 'style="--i:2"')}</g>`,
    smell: `<g class="scent">${emo('🌹', 118, 372, 40)}<path d="M126 346 q-14 -14 2 -28 t2 -26" fill="none" stroke="#ff6fb5" stroke-width="6" stroke-linecap="round"/><path d="M144 350 q-14 -14 2 -28 t2 -22" fill="none" stroke="#ffb0d4" stroke-width="6" stroke-linecap="round"/></g>`,
    taste: `<g class="treat">${emo('🍦', 216, 352, 52)}</g>`, touch: `<g class="purr">${emo('🐈', 334, 292, 52)}</g>`,
  };
  const draw = (S, o) => S.draw(`${TOWN}<g id="layers"></g>${FACE(o)}<g id="card"></g><g id="top"></g>`);
  const grey = (S, on) => S.svg.classList.toggle('grey', on);
  const rays = (S, v) => {
    const at = { sight: [CX, CY - 30], hearing: [CX - 114, CY], smell: [CX, CY + 20], taste: [CX, CY + 74], touch: [306, 330] }[v];
    const g = S.add(`<g transform="translate(${at[0]} ${at[1]})">${Array.from({ length: 10 }, (_, i) => `<path d="M0 -34 V-54" transform="rotate(${i * 36})" stroke="${U.SENSES[v].color}" stroke-width="8" stroke-linecap="round" class="ray"/>`).join('')}</g>`, '#top');
    setTimeout(() => g.remove(), 800);
  };
  function wake(S, v) {
    const f = S.$('#face');
    if (v === 'sight') f.classList.add('see');
    if (v === 'taste') { f.classList.add('lick'); setTimeout(() => f.classList.remove('lick'), 1600); }
    if (v === 'touch') S.cls(S.$('[data-t="touch"]'), 'pat', 900);
    if (v === 'hearing') S.$$('[data-t="hearing"]').forEach((e) => S.cls(e, 'perk', 900));
    if (v === 'smell') S.cls(S.$('[data-t="smell"]'), 'sniff', 900);
    rays(S, v);
  }
  const noise = { sight: () => M.sounds.match(), hearing: () => [0, 2, 4, 5].forEach((n, i) => setTimeout(() => B.fx.bone(n), i * 130)), smell: () => B.fx.breathIn(), taste: () => B.fx.squelch(), touch: () => M.sounds.pop() };

  // The thing she wonders about, in the cloud over her head
  const BACK = { night: ['#1e2550', '❔'], door: ['#ffe3bd', '🚪'], bag: ['#fff', '👜🎒🛍️'], wall: ['#ffe3bd', '🏠'], grey: ['#fff', ''], blur: ['#fff', ''] };
  function cloud(S, w, after) {
    const [, kind, e] = w.before.match(/^(?:(\w+):)?(.*)$/), b = BACK[kind] || ['#fff', ''];
    const bg = after ? '#fff8d8' : b[0], what = after ? w.after : e || b[1], many = [...new Intl.Segmenter().segment(what)].map((s) => s.segment);
    const row = w.id === 'sock' ? ['🧦', '🧦'] : w.id === 'stars' && after ? ['✨', '⭐', '✨', '⭐'] : many;
    S.put('#card', `<g class="cloud${after ? ' open' : ''}"><circle cx="176" cy="126" r="7" fill="${bg}" stroke="${INK}" stroke-width="3.6"/><rect x="66" y="6" width="220" height="104" rx="38" fill="${bg}" stroke="${INK}" stroke-width="4.4"/>
      <g class="${!after && kind === 'grey' ? 'gray' : ''}${!after && kind === 'blur' ? 'blur' : ''}">${row.map((x, i) => emo(x, 176 + (i - (row.length - 1) / 2) * 62, 60, 62, after ? 'pop' : 'bob', `style="--i:${i}"`)).join('')}</g>
      ${after ? '' : `<g class="fit nag"><circle cx="280" cy="16" r="19" fill="#ff9f1c" stroke="${INK}" stroke-width="3.6"/>${emo('?', 280, 18, 26, 'q')}</g>`}</g>`);
  }
  const asA = (S, list) => S.$$('.sense').forEach((el) => { if (list.includes(el.dataset.t)) el.dataset.a = el.dataset.t; else delete el.dataset.a; });
  // what she finds out: a small effect of that sense on the cloud
  const FOUND = { sock: '🤢', soup: '🧂', pillow: '🪶', balloon: '🎈', letter: '✨', stars: '🌙' };

  async function box(S) {
    draw(S, { blind: true }); grey(S, false);
    const q = S.make.box();
    const slot = (v, i, clue) => `<g class="slot" data-slot="${v}"><rect x="${166 + i * 48}" y="34" width="44" height="66" rx="12" fill="${clue ? '#fff6c9' : '#fff'}" stroke="${U.SENSES[v].color}" stroke-width="4" ${clue ? '' : 'stroke-dasharray="5 5"'}/>${emo({ touch: '✋', hearing: '👂', smell: '👃' }[v], 188 + i * 48, 34, 20)}${clue ? emo(U.CLUE_PIC[clue], 188 + i * 48, 74, 30, 'pop') : ''}</g>`;
    const got = {};
    const paint = () => S.put('#card', `<rect x="36" y="4" width="282" height="110" rx="26" fill="#fff" stroke="${INK}" stroke-width="4.4"/><g class="gift">${emo('🎁', 98, 60, 74, 'bob', 'style="--i:0"')}</g>${['touch', 'hearing', 'smell'].map((v, i) => slot(v, i, got[v])).join('')}`);
    paint();
    S.say(T.box);
    await S.until((done, on) => on('down', (p) => {
      const el = p.el.closest('.sense'), v = el && el.dataset.t;
      if (!v || !U.CLUES[v]) { if (el) S.cls(el, 'wrong', 600); return; }
      got[v] = q.it[v]; noise[v === 'hearing' && q.it.hearing === 'quiet' ? 'touch' : v](); wake(S, v); paint(); S.cls(S.$('.gift'), 'shake', 700);
      S.say(U.CLUES[v][q.it[v]]);
      if (Object.keys(got).length === 3) setTimeout(done, A.calm ? 500 : 1700);
    }), () => ['touch', 'hearing', 'smell'].forEach((v) => S.$(`.sense[data-t="${v}"] .hit`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))));
    S.keys(q.options.map((o) => ({ id: o.id, e: o.e })), 'pics');
    await S.ask({ key: 'box', say: [T.what], right: q.it.id, ex: 'box', good: async () => {
      S.$('.blind').remove(); S.$('#face').classList.add('see');
      S.put('#card', `<rect x="86" y="0" width="180" height="116" rx="38" fill="#fff8d8" stroke="${INK}" stroke-width="4.4"/>${emo(q.it.e, 176, 60, 84, 'pop')}`);
      await S.wait(1500);
    } });
    S.noKeys(); S.step();
  }

  B.place(1, {
    draw(S) { draw(S); grey(S, true); },
    async explore(S, before) {
      S.say(T.explore);
      await S.touchAll('.sense', (v) => {
        const first = !S.$(`#layers .l-${v}`);
        wake(S, v); noise[v]();
        if (first && v === 'sight') grey(S, false);
        if (first) S.add(`<g class="l-${v}">${LAYERS[v]}</g>`, '#layers');
        S.put('#card', `<g class="open"><rect x="96" y="60" width="160" height="50" rx="25" fill="${U.SENSES[v].color}" stroke="${INK}" stroke-width="4"/>${S.lab(U.SENSES[v].name, 176, 92, { cls: 'big' })}</g>`);
        S.say(U.SENSES[v].fact);
      }, before);
    },
    async mission(S) {
      draw(S); grey(S, false); S.$('#face').classList.add('see');
      const list = S.make.wonders();
      S.steps(list.length + 1);
      for (const [i, w] of list.entries()) {
        cloud(S, w); asA(S, Object.keys(U.SENSES));
        S.$('#face').classList.toggle('see', w.id !== 'cat');
        await S.ask({ key: 'w' + i, say: [w.ask, T.how], right: w.v, ex: 'sense', good: async () => {
          wake(S, w.v); noise[w.v](); await S.wait(450);
          cloud(S, w, true); if (FOUND[w.id]) S.add(emo(FOUND[w.id], 268, 92, 40, 'pop'), '#card'); M.sounds.pop();
          await S.tell(U.SENSES[w.v].said);
        } });
        S.clean(); S.step();
      }
      asA(S, []);
      await box(S);
    },
    async wow(S) {
      S.draw(`${TOWN}<g class="party">${emo('🎪', 60, 118, 96, 'bob', 'style="--i:0"')}${[['🎈', 24, 60], ['🎈', 330, 40], ['🎈', 296, 96]].map(([e, x, y], i) => emo(e, x, y, 50, 'rise', `style="--i:${i}"`)).join('')}
        ${emo('🎺', 34, 236, 52, 'bob', 'style="--i:1"')}${emo('🥁', 92, 268, 52, 'bob', 'style="--i:2"')}${emo('🎵', 60, 184, 34, 'rise', 'style="--i:3"')}${emo('🎶', 118, 206, 34, 'rise', 'style="--i:1"')}
        ${emo('🌹', 326, 330, 48, 'sway', 'style="--i:0"')}${emo('🌷', 286, 348, 46, 'sway', 'style="--i:1"')}${emo('🌸', 346, 376, 40, 'sway', 'style="--i:2"')}${emo('🍦', 268, 214, 54, 'bob', 'style="--i:3"')}${emo('🐈', 58, 362, 62, 'bob', 'style="--i:4"')}</g>${A.girl({ x: 184, y: 262, s: 0.98, mood: 'laugh' })}<g transform="translate(300 160)"><g class="bub-float">${A.bubble({ s: 0.8 })}</g></g>`);
      grey(S, true); S.svg.classList.add('slow');
      const g = S.$('[data-girl]');
      A.pose(g, 'reach', 500);
      await S.wait(500); grey(S, false); M.sounds.win(); A.loop(g, 'dance'); [0, 2, 4, 5, 6, 5, 4].forEach((n, i) => setTimeout(() => S.alive() && B.fx.bone(n), 600 + i * 220));
      await S.tell(T.wow); await S.wait(1500);
      S.svg.classList.remove('slow');
    },
  });
})();

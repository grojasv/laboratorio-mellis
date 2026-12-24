// El món de l'any: the corner of La roda de l'any (docs/WORLD.md). Twelve characters, one for each month, in the order of the year,
// and the pavilion with the great wheel. The little round world she turns is in calendar-scene.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const INK = '#3a3a5c';
  const S = `stroke="${INK}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"`;
  const S2 = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

  // ---------- Expressive face helpers (standalone SVG, zero ids/classes/vars/<text>) ----------
  const eye = (cx, cy, r = 4.2) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${INK}"/><circle cx="${(cx + r * 0.34).toFixed(1)}" cy="${(cy - r * 0.34).toFixed(1)}" r="${(r * 0.36).toFixed(1)}" fill="#fff"/>`;
  const cheeks = (x1, x2, y, r = 4.6) =>
    `<circle cx="${x1}" cy="${y}" r="${r}" fill="#ff9ec7" opacity=".72"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#ff9ec7" opacity=".72"/>`;
  const smile = (cx, y, w = 8, open = false) => (open
    ? `<path d="M${cx - w} ${y} Q${cx} ${y + w * 1.45} ${cx + w} ${y} Z" fill="#e5383b" ${S2}/>`
    : `<path d="M${cx - w} ${y} Q${cx} ${y + w * 0.95} ${cx + w} ${y}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`);
  const wrap = (inner) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

  // ---------- Funny custom trick runner (transform & opacity only, honours M.calm & mute!) ----------
  function anim(el, frames, ms) {
    if (!el || !el.isConnected) return Promise.resolve();
    if (M.calm || !el.animate) return new Promise((r) => setTimeout(r, 380));
    if (el._trick) el._trick.cancel();
    el.style.transformOrigin = '50% 88%';
    const a = (el._trick = el.animate(frames, { duration: ms, easing: 'ease-in-out' }));
    return new Promise((r) => { a.onfinish = a.oncancel = r; setTimeout(r, ms + 250); });
  }
  const f = (x, y, rot, sx, sy) => ({
    transform: `translate(${x}%, ${y}%) rotate(${rot}deg) scale(${sx == null ? 1 : sx}, ${sy == null ? (sx == null ? 1 : sx) : sy})`,
  });
  const note = (hz, at, dur, type, vol, to) => { if (W.note) W.note(hz, at, dur, type, vol, to); };
  const bits = (el, signs, n, opts) => { if (W.bits) W.bits(el, signs, n, opts); };

  // ---------- 12 Mallorcan Feast Characters (one per month, Jan..Dec) ----------
  // Never rename an id once released! Top centre kept clear for engine's golden crown; vivid centre colour kept for gold.
  const MONTHS = [
    {
      id: 'dimoni', month: 0,
      name: L('En Dimoniet', 'El Diablillo', 'Little Dimoni'),
      traits: ['walks', 'dances'],
      trick(el) {
        // Fire-belch jig with percussive drum beats!
        [150, 120, 180, 150, 220].forEach((hz, i) => note(hz, i * 0.14, 0.12, 'triangle', 0.22, hz * 0.65));
        note(520, 0.42, 0.24, 'sawtooth', 0.08, 860);
        setTimeout(() => bits(el, ['🔥', '✨', '🔥'], 7, { up: true, y: 0.2, color: '#ff5a26' }), M.calm ? 0 : 380);
        return anim(el, [f(0, 0, 0), f(-12, -10, -14), f(12, -10, 14), f(0, 6, 0, 1.18, 0.82), f(0, -30, -8, 0.94, 1.1), f(0, 0, 0)], 1050);
      },
      draw: (lv) => wrap(`
        <path d="M28 24 L16 6 L37 16 Z M72 24 L84 6 L63 16 Z" fill="#ffd23f" ${S}/>
        <path d="M78 86 L86 24 M79 26 L77 14 M86 24 L86 12 M93 26 L95 14 M77 26 Q86 30 95 26" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
        ${lv >= 2 ? `<path d="M86 10 Q80 2 86 -2 Q92 2 86 10 Z" fill="#ff7b26" ${S2}/>` : ''}
        <rect x="31" y="74" width="13" height="22" rx="6" fill="#9b1b1b" ${S}/>
        <rect x="56" y="74" width="13" height="22" rx="6" fill="#9b1b1b" ${S}/>
        <path d="M22 78 V44 Q22 18 50 18 Q78 18 78 44 V78 Z" fill="#e63946" ${S}/>
        <path d="M31 58 H69 M29 68 H71" stroke="#ffd23f" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="38" cy="36" r="6" fill="#fff" ${S2}/><circle cx="62" cy="36" r="6" fill="#fff" ${S2}/>
        ${eye(39, 36, 3.1)}${eye(61, 36, 3.1)}
        ${cheeks(30, 70, 44, 4.2)}
        ${smile(50, 45, 10, lv >= 2)}
        <path d="M22 50 Q10 44 12 34 M78 52 L84 48" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      `),
    },
    {
      id: 'ametller', month: 1,
      name: L("N'Ametlleret", 'El Almendrito', 'Almond Sprout'),
      traits: ['walks', 'dances'],
      trick(el) {
        // Blossom sneeze: wiggles tightly, then ACHOO! explodes with pink petals & confetti!
        note(340, 0, 0.16, 'sine', 0.14, 420);
        note(420, 0.22, 0.16, 'sine', 0.14, 540);
        note(780, 0.5, 0.28, 'triangle', 0.2, 240);
        setTimeout(() => bits(el, ['🌸', '🎊', '🌸', '🎀'], 9, { up: true, y: 0.25, fall: 30, color: '#ff6fb5' }), M.calm ? 0 : 480);
        return anim(el, [f(0, 0, 0), f(0, 6, -6, 1.12, 0.86), f(0, 8, 6, 1.16, 0.82), f(0, -28, 0, 0.9, 1.14), f(0, 0, 0)], 1100);
      },
      draw: (lv) => wrap(`
        <path d="M30 68 H70 L64 96 H36 Z" fill="#d96b43" ${S}/>
        <rect x="26" y="62" width="48" height="10" rx="4" fill="#e88358" ${S}/>
        <rect x="44" y="42" width="12" height="22" fill="#8d5a3b" ${S}/>
        <circle cx="30" cy="36" r="18" fill="#ffd6e7" ${S}/>
        <circle cx="70" cy="36" r="18" fill="#ffeaf3" ${S}/>
        <circle cx="50" cy="28" r="22" fill="#ffb8d6" ${S}/>
        <circle cx="28" cy="30" r="5" fill="#fff"/><circle cx="72" cy="30" r="5" fill="#fff"/>
        ${lv >= 2 ? `<circle cx="16" cy="24" r="5.5" fill="#ff6fb5" ${S2}/><circle cx="84" cy="24" r="5.5" fill="#ffd23f" ${S2}/>` : ''}
        <path d="M29 31 Q39 23 50 29 Q61 23 71 31 Q64 42 50 37 Q36 42 29 31 Z" fill="#9b5de5" ${S2}/>
        <circle cx="40" cy="32" r="4.6" fill="#fff"/><circle cx="60" cy="32" r="4.6" fill="#fff"/>
        ${eye(40, 32, 2.7)}${eye(60, 32, 2.7)}
        ${smile(50, 41, 7, lv >= 2)}
        <path d="M36 96 L32 96 M64 96 L68 96" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      `),
    },
    {
      id: 'milotxa', month: 2,
      name: L('Na Milotxa', 'La Cometa', 'Kitey'),
      traits: ['flies', 'dances'],
      trick(el) {
        // Dizzying sky loop-the-loop with wind swirls & whistle!
        note(380, 0, 0.55, 'sine', 0.14, 1080);
        note(1080, 0.6, 0.65, 'sine', 0.12, 460);
        bits(el, ['💨', '🎀', '✨'], 6, { y: 0.7, color: '#4cc9f0' });
        return anim(el, [f(0, 0, 0), f(-26, -34, -22), f(18, -68, 180), f(30, -30, 360), f(0, 0, 360)], 1350);
      },
      draw: (lv) => wrap(`
        <path d="M50 74 Q32 84 44 92 Q58 96 68 90" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
        <polygon points="34,84 44,88 36,93" fill="#ff6fb5" ${S2}/>
        <polygon points="58,90 68,86 64,95" fill="#ffd23f" ${S2}/>
        ${lv >= 2 ? `<polygon points="22,74 32,78 24,84" fill="#2ec4b6" ${S2}/>` : ''}
        <polygon points="50,12 82,44 50,76 18,44" fill="#ffd23f" ${S}/>
        <polygon points="50,12 82,44 50,44" fill="#ff595e" ${S2}/>
        <polygon points="50,76 18,44 50,44" fill="#2ec4b6" ${S2}/>
        <polygon points="50,12 18,44 50,44" fill="#9b5de5" ${S2}/>
        <circle cx="50" cy="44" r="15" fill="#fff7e6" ${S2}/>
        ${eye(44, 42, 3.2)}${eye(56, 42, 3.2)}
        ${cheeks(38, 62, 47, 3.2)}
        ${smile(50, 48, 5.5, lv >= 2)}
      `),
    },
    {
      id: 'drac', month: 3,
      name: L('En Draquet', 'El Dragoncito', 'Rose Dragon'),
      traits: ['flies', 'glows'],
      trick(el) {
        // Friendly rose-sneeze fanfare!
        [392, 523.25, 659.25, 783.99].forEach((hz, i) => note(hz, i * 0.11, 0.24, 'triangle', 0.16));
        setTimeout(() => bits(el, ['🌹', '❤️', '🌹', '📖'], 8, { up: true, y: 0.35, color: '#e5383b' }), M.calm ? 0 : 280);
        return anim(el, [f(0, 0, 0), f(-8, 4, -10, 1.12, 0.9), f(10, -24, 12, 0.96, 1.08), f(0, 0, 0)], 1050);
      },
      draw: (lv) => wrap(`
        <path d="M68 58 Q92 44 88 64 Q78 72 68 68 Z" fill="#ffd23f" ${S}/>
        <path d="M22 58 Q6 46 12 64 Q18 70 26 66 Z" fill="#ffd23f" ${S}/>
        <rect x="31" y="76" width="13" height="20" rx="5" fill="#32a852" ${S}/>
        <rect x="54" y="76" width="13" height="20" rx="5" fill="#32a852" ${S}/>
        <ellipse cx="48" cy="64" rx="25" ry="24" fill="#44c767" ${S}/>
        <ellipse cx="48" cy="68" rx="14" ry="15" fill="#d9f99d"/>
        <circle cx="48" cy="34" r="20" fill="#52d677" ${S}/>
        <path d="M36 16 L30 7 L43 13 M60 16 L66 7 L53 13" fill="#ffd23f" ${S2}/>
        ${eye(41, 32, 3.6)}${eye(55, 32, 3.6)}
        ${cheeks(33, 63, 39, 4)}
        ${smile(48, 40, 8, lv >= 2)}
        <line x1="78" y1="78" x2="84" y2="52" stroke="#2d8a4e" stroke-width="4" stroke-linecap="round"/>
        <circle cx="85" cy="48" r="${lv >= 2 ? 10 : 8}" fill="#e5383b" ${S2}/>
        <path d="M81 47 Q85 43 89 47" fill="none" stroke="#ff9aa2" stroke-width="2" stroke-linecap="round"/>
      `),
    },
    {
      id: 'abella', month: 4,
      name: L("N'Abella", 'La Abejita', 'Buzzy Bee'),
      traits: ['flies', 'sings'],
      trick(el) {
        // Tickly figure-eight buzz-spin tossing daisies & honey drops!
        [587, 659, 587, 659, 784, 880].forEach((hz, i) => note(hz, i * 0.1, 0.1, 'sawtooth', 0.06));
        bits(el, ['🌼', '🍯', '✨'], 7, { up: true, y: 0.4, color: '#ffd23f' });
        return anim(el, [f(0, 0, 0), f(-22, -22, -16), f(22, -32, 16), f(-18, -14, -12), f(16, -24, 14), f(0, 0, 0)], 1150);
      },
      draw: (lv) => wrap(`
        <ellipse cx="32" cy="30" rx="18" ry="13" fill="#daf5ff" ${S} transform="rotate(-18 32 30)"/>
        <ellipse cx="68" cy="30" rx="18" ry="13" fill="#daf5ff" ${S} transform="rotate(18 68 30)"/>
        <path d="M38 30 Q32 16 24 14 M62 30 Q68 16 76 14" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="24" cy="14" r="5" fill="#fff" ${S2}/><circle cx="24" cy="14" r="2" fill="#ffd23f"/>
        <circle cx="76" cy="14" r="4" fill="${INK}"/>
        <ellipse cx="50" cy="60" rx="31" ry="26" fill="#ffd23f" ${S}/>
        <path d="M22 54 H78 M21 66 H79 M28 78 H72" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="50" cy="48" r="17" fill="#ffe169" ${S2}/>
        ${eye(43, 46, 3.6)}${eye(57, 46, 3.6)}
        ${cheeks(35, 65, 52, 3.8)}
        ${smile(50, 53, 7, lv >= 2)}
        ${lv >= 2 ? `<rect x="66" y="74" width="20" height="20" rx="6" fill="#ff9f1c" ${S2}/><rect x="68" y="71" width="16" height="5" rx="2" fill="#fff" ${S2}/>` : ''}
        <path d="M40 86 V96 M60 86 V96" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
      `),
    },
    {
      id: 'coet', month: 5,
      name: L('En Coet', 'El Cohete', 'Sant Joan Rocket'),
      traits: ['flies', 'glows'],
      trick(el) {
        // Shakes on pad, blasts off with a whoosh & Sant Joan firework stars!
        note(180, 0, 0.35, 'sawtooth', 0.08, 980);
        [880, 1175, 1318, 1568].forEach((hz, i) => note(hz, 0.42 + i * 0.08, 0.32, 'sine', 0.13));
        setTimeout(() => bits(el, ['🎆', '✨', '⭐', '🔥'], 10, { up: true, y: 0.15, color: '#ff6fb5' }), M.calm ? 0 : 420);
        return anim(el, [f(0, 0, 0), f(-5, 3, -5), f(5, 3, 5), f(0, -64, 0, 0.92, 1.14), f(0, -48, 8), f(0, 0, 0)], 1200);
      },
      draw: (lv) => wrap(`
        <path d="M32 66 L14 88 L32 82 Z M68 66 L86 88 L68 82 Z" fill="#2ec4b6" ${S}/>
        <path d="M42 82 Q50 98 58 82 Z" fill="${lv >= 2 ? '#ffd23f' : '#ff9f1c'}" ${S2}/>
        ${lv >= 2 ? `<path d="M45 86 Q50 99 55 86 Z" fill="#ff5a26"/>` : ''}
        <path d="M32 82 V40 Q32 16 50 10 Q68 16 68 40 V82 Z" fill="#ff595e" ${S}/>
        <path d="M32 66 H68 V75 H32 Z" fill="#ffd23f" ${S2}/>
        <circle cx="50" cy="44" r="14" fill="#d4f4ff" ${S}/>
        ${eye(45, 42, 3.2)}${eye(55, 42, 3.2)}
        ${cheeks(40, 60, 48, 3)}
        ${smile(50, 48, 5.5, lv >= 2)}
      `),
    },
    {
      id: 'gelat', month: 6,
      name: L('En Gelatet', 'El Heladito', 'Scoopy Cone'),
      traits: ['walks', 'rolls'],
      trick(el) {
        // Wobbly-scoop juggle! Tilts wildly side to side, bounces & catches!
        [523, 587, 659, 587, 784].forEach((hz, i) => note(hz, i * 0.13, 0.14, 'sine', 0.16, hz * 1.1));
        bits(el, ['🍨', '🍒', '✨'], 7, { up: true, y: 0.1, color: '#ff6fb5' });
        return anim(el, [f(0, 0, 0), f(-8, 0, -20), f(10, -6, 22), f(-8, -4, -14), f(0, -28, 0, 0.94, 1.12), f(0, 0, 0)], 1150);
      },
      draw: (lv) => wrap(`
        <polygon points="30,52 70,52 50,96" fill="#e8a956" ${S}/>
        <path d="M37 64 L58 76 M42 78 L54 84 M62 62 L42 76" stroke="#b8762c" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="36" cy="46" r="15" fill="#8ef0d0" ${S}/>
        <circle cx="64" cy="46" r="15" fill="#ff9ec7" ${S}/>
        <circle cx="50" cy="30" r="16" fill="#fff2a6" ${S}/>
        ${lv >= 2 ? `<circle cx="50" cy="14" r="6.5" fill="#e5383b" ${S2}/><path d="M51 9 Q58 2 63 6" fill="none" stroke="#2d8a4e" stroke-width="2.6" stroke-linecap="round"/>` : ''}
        ${eye(44, 29, 3.2)}${eye(56, 29, 3.2)}
        ${cheeks(38, 62, 34, 3.2)}
        ${smile(50, 35, 6, lv >= 2)}
      `),
    },
    {
      id: 'flamenc', month: 7,
      name: L('En Flamenc', 'El Flamenco', 'Pool Flamingo'),
      traits: ['swims', 'sleeps'],
      trick(el) {
        // Belly-flop splash with huge turquoise water drops!
        note(680, 0, 0.34, 'sine', 0.16, 170);
        note(1400, 0.4, 0.24, 'sine', 0.1, 460);
        setTimeout(() => bits(el, ['💦', '🌊', '💧'], 9, { up: true, y: 0.78, fall: 36, color: '#2ec4b6' }), M.calm ? 0 : 400);
        return anim(el, [f(0, 0, 0), f(0, -42, -12), f(0, 12, 8, 1.26, 0.68), f(0, -14, -6), f(0, 0, 0)], 1150);
      },
      draw: (lv) => wrap(`
        <ellipse cx="46" cy="76" rx="38" ry="19" fill="#ff6fb5" ${S}/>
        <ellipse cx="46" cy="74" rx="16" ry="8" fill="#68d8f0" ${S2}/>
        <path d="M68 68 C82 54 84 28 70 22 C60 18 54 26 58 34" fill="none" stroke="#ff6fb5" stroke-width="14" stroke-linecap="round"/>
        <path d="M68 68 C82 54 84 28 70 22 C60 18 54 26 58 34" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="66" cy="28" r="14" fill="#ff85c0" ${S}/>
        <path d="M54 28 Q42 28 42 36 Q48 38 54 34 Z" fill="#ffd23f" ${S2}/>
        ${eye(64, 25, 3.2)}
        ${lv >= 2 ? `<rect x="56" y="21" width="16" height="8" rx="4" fill="#2ec4b6" opacity=".82" ${S2}/><path d="M74 26 H84 V10" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>` : ''}
        <path d="M22 68 Q10 60 14 74" fill="#ff9ec7" ${S2}/>
      `),
    },
    {
      id: 'raim', month: 8,
      name: L('En Raïmet', 'El Racimito', 'Grape Bunch'),
      traits: ['walks', 'dances'],
      trick(el) {
        // Squishy grape stomp! Rapid left-right stomps with purple juice splashes!
        [330, 392, 330, 440, 523].forEach((hz, i) => note(hz, i * 0.12, 0.11, 'sine', 0.18, hz * 1.35));
        bits(el, ['🍇', '💜', '✨'], 8, { up: true, y: 0.75, color: '#9d4edd' });
        return anim(el, [f(0, 0, 0), f(-10, -14, -10), f(-10, 4, 0, 1.16, 0.84), f(10, -14, 10), f(10, 4, 0, 1.16, 0.84), f(0, 0, 0)], 1050);
      },
      draw: (lv) => wrap(`
        <path d="M36 16 Q50 4 64 16" fill="none" stroke="#3fa34d" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="32" cy="20" rx="11" ry="6" fill="#52b788" ${S2} transform="rotate(-20 32 20)"/>
        <ellipse cx="68" cy="20" rx="11" ry="6" fill="#52b788" ${S2} transform="rotate(20 68 20)"/>
        <rect x="36" y="78" width="11" height="18" rx="5" fill="#5a189a" ${S}/>
        <rect x="53" y="78" width="11" height="18" rx="5" fill="#5a189a" ${S}/>
        <circle cx="30" cy="40" r="14" fill="#7b2cbf" ${S}/>
        <circle cx="70" cy="40" r="14" fill="#7b2cbf" ${S}/>
        <circle cx="36" cy="60" r="14" fill="#7b2cbf" ${S}/>
        <circle cx="64" cy="60" r="14" fill="#7b2cbf" ${S}/>
        <circle cx="50" cy="70" r="14" fill="#9d4edd" ${S}/>
        <circle cx="50" cy="44" r="19" fill="#9d4edd" ${S}/>
        ${eye(43, 42, 3.6)}${eye(57, 42, 3.6)}
        ${cheeks(35, 65, 48, 3.8)}
        ${smile(50, 49, 7, lv >= 2)}
        ${lv >= 2 ? `<circle cx="14" cy="30" r="5" fill="#c77dff" ${S2}/><circle cx="86" cy="32" r="5" fill="#c77dff" ${S2}/>` : ''}
      `),
    },
    {
      id: 'bunyol', month: 9,
      name: L('En Bunyolet', 'El Buñuelito', 'Bouncy Bunyol'),
      traits: ['walks', 'sings'],
      trick(el) {
        // Frying-pan double flip + guitar serenade chord!
        [329.6, 392, 493.8, 659.2, 784].forEach((hz, i) => note(hz, i * 0.09, 0.36, 'triangle', 0.14));
        bits(el, ['🎶', '🎸', '✨'], 7, { up: true, y: 0.25, color: '#e89b3c' });
        return anim(el, [f(0, 0, 0), f(0, 6, 0, 1.15, 0.82), f(0, -46, 360), f(0, -32, 720), f(0, 0, 720)], 1150);
      },
      draw: (lv) => wrap(`
        <rect x="35" y="76" width="10" height="20" rx="5" fill="#8d5a3b" ${S}/>
        <rect x="55" y="76" width="10" height="20" rx="5" fill="#8d5a3b" ${S}/>
        <circle cx="50" cy="52" r="32" fill="#e89b3c" ${S}/>
        <circle cx="50" cy="58" r="9.5" fill="#fff4d6" ${S2}/>
        <circle cx="30" cy="36" r="2.4" fill="#fff"/><circle cx="70" cy="38" r="2.4" fill="#fff"/><circle cx="34" cy="68" r="2.2" fill="#fff"/><circle cx="67" cy="66" r="2.2" fill="#fff"/>
        ${eye(40, 41, 3.6)}${eye(60, 41, 3.6)}
        ${cheeks(32, 68, 47, 4)}
        ${smile(50, 45, 7, lv >= 2)}
        ${lv >= 2 ? `<circle cx="75" cy="28" r="8" fill="#e5383b" ${S2}/>` : ''}
        <ellipse cx="81" cy="70" rx="11" ry="8" fill="#e76f51" ${S2}/>
        <rect x="85" y="50" width="5" height="16" rx="2" fill="#8d5a3b" ${S2} transform="rotate(24 87 58)"/>
      `),
    },
    {
      id: 'castanya', month: 10,
      name: L('Na Castanya', 'La Castaña', 'Poppy Chestnut'),
      traits: ['walks', 'rolls'],
      trick(el) {
        // Rattles on the brazier, then POP! rockets up showering golden autumn leaves!
        note(220, 0, 0.08, 'triangle', 0.14);
        note(260, 0.12, 0.08, 'triangle', 0.14);
        note(310, 0.24, 0.08, 'triangle', 0.14);
        note(680, 0.42, 0.22, 'sine', 0.22, 1180);
        setTimeout(() => bits(el, ['🍂', '🍁', '✨'], 9, { up: true, y: 0.2, fall: 34, color: '#e87a24' }), M.calm ? 0 : 400);
        return anim(el, [f(0, 0, 0), f(-5, 3, -6), f(5, 3, 6), f(-4, 5, -5, 1.18, 0.8), f(0, -48, 12, 0.92, 1.14), f(0, 0, 0)], 1100);
      },
      draw: (lv) => wrap(`
        ${lv >= 2 ? `<path d="M36 22 Q32 12 38 6 M64 22 Q68 12 62 6" fill="none" stroke="#fff3d6" stroke-width="3.6" stroke-linecap="round"/>` : ''}
        <rect x="36" y="78" width="10" height="18" rx="5" fill="#4f4a63" ${S}/>
        <rect x="54" y="78" width="10" height="18" rx="5" fill="#4f4a63" ${S}/>
        <path d="M50 14 Q84 36 80 68 Q76 86 50 86 Q24 86 20 68 Q16 36 50 14 Z" fill="#8c4221" ${S}/>
        <ellipse cx="50" cy="77" rx="22" ry="8" fill="#e6b88a"/>
        <path d="M23 64 Q50 74 77 64 L74 74 Q50 84 26 74 Z" fill="#e5383b" ${S2}/>
        <path d="M62 70 L68 88 L56 88 Z" fill="#e5383b" ${S2}/>
        ${eye(41, 47, 3.8)}${eye(59, 47, 3.8)}
        ${cheeks(32, 68, 54, 4.2)}
        ${smile(50, 55, 8, lv >= 2)}
      `),
    },
    {
      id: 'estrella', month: 11,
      name: L("N'Estrelleta", 'La Estrellita', 'Nadal Star'),
      traits: ['flies', 'glows'],
      trick(el) {
        // Snowglobe twirl with crisp jingle-bell notes & falling snowflakes!
        [1046.5, 1046.5, 1046.5, 1318.5, 1568].forEach((hz, i) => note(hz, i * 0.14, 0.24, 'sine', 0.14));
        bits(el, ['❄️', '🔔', '✨', '❄️'], 9, { up: true, y: 0.2, fall: 36, color: '#68c5ff' });
        return anim(el, [f(0, 0, 0), f(0, -18, -18, 1.1, 1.1), f(0, -28, 360, 1.14, 1.14), f(0, 0, 360)], 1250);
      },
      draw: (lv) => wrap(`
        <path d="M50 12 L61 36 L88 40 L68 58 L73 86 L50 73 L27 86 L32 58 L12 40 L39 36 Z" fill="#ffbe3b" ${S}/>
        <circle cx="50" cy="51" r="18" fill="#52b2ff" ${S2}/>
        <path d="M34 62 Q50 70 66 62 L63 70 Q50 77 37 70 Z" fill="#e5383b" ${S2}/>
        ${eye(43, 48, 3.4)}${eye(57, 48, 3.4)}
        ${cheeks(36, 64, 54, 3.6)}
        ${smile(50, 55, 6, lv >= 2)}
        ${lv >= 2 ? `<circle cx="18" cy="68" r="6" fill="#ffd23f" ${S2}/><circle cx="82" cy="68" r="6" fill="#ffd23f" ${S2}/>` : ''}
        <path d="M36 86 V96 M64 86 V96" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      `),
    },
  ];

  // ---------- The building: the pavilion of the wheel. A slice of the wheel lights up for each month won; two houses at the
  // first prize, trees and flags at 6, a taller arch with lanterns at 12, golden when all are ----------
  function landmark({ have, total, gold }) {
    const n = total || 12;
    const allGold = gold >= n && n > 0;
    const stage = have >= n ? 3 : have >= 6 ? 2 : have >= 1 ? 1 : 0;
    const wall = allGold ? '#ffe394' : '#f4dfc2';
    const wall2 = allGold ? '#f7c954' : '#e8c79d';
    const roof = allGold ? '#d98a00' : '#d96b43';
    const wedgeCols = ['#74c0fc', '#a5d8ff', '#8ce99a', '#69db7c', '#b2f2bb', '#ffd43b', '#ffa94d', '#ff8787', '#f783ac', '#da77f2', '#e599f7', '#4dabf7'];
    const cx = 85, cy = stage >= 3 ? 52 : 60, R = stage >= 2 ? 29 : 24;
    let wedges = '';
    for (let i = 0; i < 12; i++) {
      const a0 = (-90 + i * 30) * Math.PI / 180;
      const a1 = (-90 + (i + 1) * 30) * Math.PI / 180;
      const lit = i < have;
      const x0 = (cx + Math.cos(a0) * R).toFixed(1), y0 = (cy + Math.sin(a0) * R).toFixed(1);
      const x1 = (cx + Math.cos(a1) * R).toFixed(1), y1 = (cy + Math.sin(a1) * R).toFixed(1);
      wedges += `<path d="M${cx} ${cy} L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z" fill="${lit ? wedgeCols[i] : '#dfd9ec'}" stroke="${INK}" stroke-width="1.6"/>`;
    }
    return `<svg viewBox="0 0 170 146" xmlns="http://www.w3.org/2000/svg">
      ${stage >= 3 ? `<g fill="#ffd23f" stroke="${INK}" stroke-width="1.4"><circle cx="26" cy="24" r="3.5"/><circle cx="144" cy="22" r="3.5"/><path d="M85 4 l2.6 5.4 6 1 -4.4 4.2 1 6 -5.2-2.8 -5.2 2.8 1-6 -4.4-4.2 6-1 z"/></g>` : ''}
      ${stage >= 2 ? `
        <rect x="6" y="114" width="7" height="24" fill="#8d5a3b" stroke="${INK}" stroke-width="2"/>
        <circle cx="10" cy="106" r="11" fill="#ffd6e7" stroke="${INK}" stroke-width="2.2"/>
        <rect x="157" y="114" width="7" height="24" fill="#8d5a3b" stroke="${INK}" stroke-width="2"/>
        <polygon points="160,88 148,118 170,118" fill="#3fa34d" stroke="${INK}" stroke-width="2.2"/>
      ` : ''}
      ${stage >= 1 ? `
        <rect x="14" y="100" width="38" height="38" fill="${wall}" stroke="${INK}" stroke-width="3"/>
        <polygon points="10,100 33,82 56,100" fill="${roof}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="26" y="112" width="12" height="14" rx="2" fill="${stage >= 2 ? '#ffe066' : '#7a9ec2'}" stroke="${INK}" stroke-width="2"/>
        <rect x="118" y="100" width="38" height="38" fill="${wall2}" stroke="${INK}" stroke-width="3"/>
        <polygon points="114,100 137,82 160,100" fill="${roof}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="132" y="112" width="12" height="14" rx="2" fill="${stage >= 2 ? '#ffe066' : '#7a9ec2'}" stroke="${INK}" stroke-width="2"/>
      ` : ''}
      <rect x="52" y="${stage >= 3 ? 74 : 84}" width="66" height="${stage >= 3 ? 64 : 54}" rx="5" fill="${wall}" stroke="${INK}" stroke-width="3.2"/>
      <path d="M68 138 V108 A17 17 0 0 1 102 108 V138 Z" fill="#4f3b63" stroke="${INK}" stroke-width="2.8"/>
      ${stage >= 1 ? `<circle cx="85" cy="116" r="6" fill="#ffd23f"/>` : ''}
      <circle cx="${cx}" cy="${cy}" r="${R + 4}" fill="${allGold ? '#ffd23f' : '#8d5a2b'}" stroke="${INK}" stroke-width="3"/>
      ${wedges}
      <circle cx="${cx}" cy="${cy}" r="${stage >= 2 ? 9 : 7}" fill="#ffd23f" stroke="${INK}" stroke-width="2.4"/>
      <polygon points="${cx - 6},${cy - R - 8} ${cx + 6},${cy - R - 8} ${cx},${cy - R + 2}" fill="#e5383b" stroke="${INK}" stroke-width="1.8"/>
      ${stage >= 2 ? `
        <path d="M18 96 Q85 110 152 96" fill="none" stroke="${INK}" stroke-width="2"/>
        ${[36, 56, 114, 134].map((bx, i) => `<polygon points="${bx - 5},100 ${bx + 5},100 ${bx},109" fill="${['#ff595e', '#ffd23f', '#2ec4b6', '#ff6fb5'][i]}" stroke="${INK}" stroke-width="1.4"/>`).join('')}
      ` : ''}
      ${stage >= 3 ? `
        ${[24, 50, 120, 146].map((lx) => `<circle cx="${lx}" cy="84" r="4.5" fill="#ffd23f" stroke="${INK}" stroke-width="1.6"/>`).join('')}
      ` : ''}
      <path d="M6 138 H164" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    </svg>`;
  }

  W.add({
    id: 'calendar',
    name: L("El món de l'any", 'El mundo del año', 'The World of the Year'),
    landmark,
    prizes: MONTHS.map(({ id, name, traits, trick, draw }) => ({ id, name, traits, trick, draw })),
    orb: false,                                                        // the scene has its own sun and moon: they go round with the year
    ground: ['#5f78bd', '#262c5e'],                                    // the shadow under the little world
    spots: { up: [[15, 21], [85, 21], [50, 19.5]], side: [[11, 28], [89, 28], [29, 26]] },   // each visitor on its cloud
    mount: 'scene', needs: () => window.Pieces.later(),              // the feasts of the year: the land brings them late
    own: { INK, MONTHS },
  });
})();

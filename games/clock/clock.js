(function () {
  const M = window.Mellis;
  const C = window.CLOCK_CORE;
  const { ROUND, LEVELS, PHRASES, durWords, mod, pad, words, digital, ART_24, SPOKEN_24, SPOKEN_12, key, fromKey, skyOf, skyIcon, dayIcon, isChronological } = C;
  const INK = '#3a3a5c';
  const firstVisit = new URLSearchParams(location.search).get('go') === '1';   // the round that teaches: a day of her cuckoo

  const $ = (id) => document.getElementById(id);
  const { pick } = M;
  const shuffle = (a) => M.shuffle(a.slice());

  const TEXT = {
    title: { ca: 'Rellotgeria Tic-Tac', es: 'Relojería Tic-Tac', en: 'Tick-Tock Clock Shop' },
    ask: { ca: 'Tria un nivell!', es: '¡Elige un nivel!', en: 'Pick a level!' },
    l1: { ca: 'Fàcil', es: 'Fácil', en: 'Easy' },
    l2: { ca: 'Mitjà', es: 'Medio', en: 'Medium' },
    l3: { ca: 'Difícil', es: 'Difícil', en: 'Hard' },
    l4: { ca: 'Experta', es: 'Experta', en: 'Expert' },
    l5: { ca: 'Taller dels quarts', es: 'Taller de cuartos', en: 'Quarter Workshop' },
    l6: { ca: 'Un dia al poble', es: 'Un día en el pueblo', en: 'A Day in Town' },
    s1: { ca: 'en punt · dos quarts', es: 'en punto · y media', en: "o'clock · half past" },
    s2: { ca: 'un quart, tres quarts', es: 'y cuarto, menos cuarto', en: 'quarter past & to' },
    s3: { ca: '5 en 5 · 21:00', es: '5 en 5 · 21:00', en: '5 mins · 21:00' },
    s4: { ca: 'Quan acabarà?', es: '¿Cuándo acabará?', en: 'When will it end?' },
    s5: { ca: '4:15 ↔ un quart', es: '4:15 ↔ y cuarto', en: '4:15 ↔ quarter' },
    s6: { ca: 'Ordena i calcula', es: 'Ordena y calcula', en: 'Order & duration' },
    free: { ca: '🍕 Juga amb el rellotge', es: '🍕 Juega con el reloj', en: '🍕 Play with the clock' },
    now: { ca: 'Ara el rellotge marca {t}.', es: 'Ahora el reloj marca {t}.', en: 'The clock says {t} now.' },
    when: { ca: 'A quina hora acabarà?', es: '¿A qué hora terminará?', en: 'What time will it finish?' },
    nowLabel: { ca: 'Ara', es: 'Ahora', en: 'Now' },
    win: { ca: 'Quina rellotgeria més feliç!', es: '¡Qué relojería más feliz!', en: 'What a happy clock shop!' },
    home: { ca: 'El cucut vol viure amb tu!', es: '¡El cuco quiere vivir contigo!', en: 'The cuckoo wants to live with you!' },
    goldBanner: { ca: '👑 Festa daurada! 👑', es: '👑 ¡Fiesta dorada! 👑', en: '👑 Golden party! 👑' },
    partyBanner: { ca: '🔔 Tots els rellotges sonen! 🔔', es: '🔔 ¡Suenan todos los relojes! 🔔', en: '🔔 All the clocks are chiming! 🔔' },
  };
  const TT = {
    yes: [
      { ca: 'Perfecte! Em ballen els bigotis!', es: '¡Perfecto! ¡Me bailan los bigotes!', en: 'Perfect! My moustache is dancing!' },
      { ca: 'Bravo, ajudanta!', es: '¡Bravo, ayudante!', en: 'Bravo, helper!' },
      { ca: 'Tic-tac, feina ben feta!', es: '¡Tic-tac, trabajo bien hecho!', en: 'Tick-tock, job well done!' },
      { ca: 'Això es mereix una pizza!', es: '¡Esto se merece una pizza!', en: 'That deserves a pizza!' },
    ],
    reveal: { ca: 'Mira, era així.', es: 'Mira, era así.', en: 'Look, it was like this.' },
    quartReveal: { ca: 'Mira com viatja l’agulla curta.', es: 'Mira cómo viaja la aguja corta.', en: 'Watch the hour hand travel.' },
  };
  const PROP_FX = {
    launch: '🔥💨✨', chomp: '✨😋', brush: '🫧✨', race: '🏁💨',
    ring: '🎶🎵', sparkle: '✨⭐', snooze: '💤✨', zap: '⚡✨',
  };

  const TT_SVG = `<svg viewBox="0 0 120 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M22 110 q2 -34 38 -36 q36 2 38 36 z" fill="#8d5a2b" stroke="${INK}" stroke-width="3"/>
    <path d="M50 76 l10 14 l10 -14" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="60" cy="46" r="32" fill="#ffd9b8" stroke="${INK}" stroke-width="3"/>
    <path d="M28 40 q-8 -14 4 -20 q2 10 6 12 z M92 40 q8 -14 -4 -20 q-2 10 -6 12 z" fill="#f2f2f2" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="47" cy="40" r="9" fill="#e8fbff" stroke="${INK}" stroke-width="3"/><circle cx="73" cy="40" r="9" fill="#e8fbff" stroke="${INK}" stroke-width="3"/>
    <path d="M56 40 h8" stroke="${INK}" stroke-width="3"/>
    <g class="eyes"><circle cx="47" cy="41" r="3" fill="${INK}"/><circle cx="73" cy="41" r="3" fill="${INK}"/></g>
    <ellipse cx="60" cy="52" rx="6" ry="5" fill="#ff9e9e" stroke="${INK}" stroke-width="2.5"/>
    <g class="stache"><path d="M60 58 q-10 -6 -22 0 q-10 6 -14 -2 q2 12 14 10 q12 -1 22 -6 q10 5 22 6 q12 2 14 -10 q-4 8 -14 2 q-12 -6 -22 0 z" fill="#f2f2f2" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></g>
    <path d="M52 70 q8 5 16 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="80" cy="14" r="9" fill="#ffd23f" stroke="${INK}" stroke-width="2.5"/><path d="M80 9 v5 h4" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
  </svg>`;

  // ---------- Clock face SVG ----------
  const PEPPERONI = [[-40, -45], [38, -50], [55, 10], [-58, 8], [-25, 48], [30, 50], [0, -25], [10, 22], [-30, -10], [60, -30]];
  const BASIL = [[-12, -60, 20], [48, -18, -30], [-48, 34, 60], [14, 64, 10], [-60, -30, -50]];
  const polar = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r];
  const CRUMBS = [[20, 60], [35, 80], [60, 40], [70, 70], [110, 55], [130, 80], [150, 45], [200, 60], [215, 82],
    [240, 40], [255, 70], [290, 55], [305, 82], [330, 40], [345, 66]];

  function clockInner(t, o) {
    const mins = mod(t, 60), hourDeg = mod(t, 720) / 2, minDeg = mins * 6;
    let s = '';
    if (o.style === 'pizza') {
      s += `<circle r="118" fill="#f4f1ea" stroke="${INK}" stroke-width="3"/><circle r="110" fill="none" stroke="#9ec5e8" stroke-width="4"/>
        <circle r="102" fill="#e9a94b" stroke="${INK}" stroke-width="3"/><circle r="88" fill="#e05a3a"/><circle r="84" fill="#ffd66b"/>`;
      s += PEPPERONI.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#c0392b" stroke="#8e2a1e" stroke-width="2"/><circle cx="${x - 3}" cy="${y - 3}" r="2.5" fill="#e8705f"/>`).join('');
      s += BASIL.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="4" fill="#3fa34d" transform="rotate(${r} ${x} ${y})"/>`).join('');
      if (mins > 0.1) {
        const [ex, ey] = polar(minDeg, 104);
        s += `<path d="M0 0 L0 -104 A104 104 0 ${minDeg > 180 ? 1 : 0} 1 ${ex.toFixed(1)} ${ey.toFixed(1)} Z" fill="#f4f1ea"/>`;
        s += CRUMBS.filter(([a]) => a < minDeg - 6).map(([a, r]) => {
          const [x, y] = polar(a, r);
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#e9a94b"/>`;
        }).join('');
      }
      s += [0, 90, 180, 270].map((a) => {
        const [x, y] = polar(a, 102);
        return `<line x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#a0522d" stroke-width="3" stroke-dasharray="7 5"/>`;
      }).join('');
      if (o.quartArc) {
        const { h, n } = o.quartArc;
        const a0 = (h % 12) * 30, a1 = a0 + 30;
        const [sx, sy] = polar(a0, 62), [ex, ey] = polar(a1 - 3, 62);
        const [tipX, tipY] = polar(a1, 62);
        const [w1x, w1y] = polar(a1 - 9, 55), [w2x, w2y] = polar(a1 - 9, 69);
        const [hx, hy] = polar(h * 30, 95), [nx, ny] = polar(n * 30, 95);
        s += `<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} A 62 62 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="#1f8579" stroke-width="6" stroke-linecap="round"/>`;
        s += `<polygon points="${tipX.toFixed(1)},${tipY.toFixed(1)} ${w1x.toFixed(1)},${w1y.toFixed(1)} ${w2x.toFixed(1)},${w2y.toFixed(1)}" fill="#1f8579" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
        s += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="15" fill="#3a86ff" stroke="${INK}" stroke-width="2.5"/>`;
        s += `<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="15" fill="#1f8579" stroke="${INK}" stroke-width="2.5"/>`;
      }
      for (let h = 1; h <= 12; h++) {
        const [x, y] = polar(h * 30, 95);
        s += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="num pizza-num">${h}</text>`;
      }
    } else {
      s += `<circle r="106" fill="#fffaf0" stroke="#8d5a2b" stroke-width="9"/><circle r="111" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
      for (let i = 0; i < 60; i++) {
        const big = i % 5 === 0;
        const [x1, y1] = polar(i * 6, big ? 86 : 92), [x2, y2] = polar(i * 6, 98);
        s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${INK}" stroke-width="${big ? 3.5 : 1.5}"/>`;
      }
      for (let h = 1; h <= 12; h++) {
        const [x, y] = polar(h * 30, 70);
        s += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="num">${h}</text>`;
      }
      if (o.labels) {
        for (let i = 0; i < 12; i++) {
          const [x, y] = polar(i * 30, 119);
          s += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="mnum">${pad(i * 5)}</text>`;
        }
      }
    }
    const hourFill = o.quartArc ? '#1f8579' : INK;
    s += `<g transform="rotate(${hourDeg.toFixed(2)})"><path d="M-7 12 L-6 -46 Q0 -58 6 -46 L7 12 Z" fill="${hourFill}" stroke="#fff" stroke-width="2.5"/>${o.knobs ? `<circle cy="-50" r="11" fill="#3a86ff" stroke="${INK}" stroke-width="3"/>` : ''}</g>`;
    s += `<g transform="rotate(${minDeg.toFixed(2)})"><path d="M-3.5 16 L-3 -80 Q0 -88 3 -80 L3.5 16 Z" fill="#e63946" stroke="${INK}" stroke-width="1.5"/>${o.knobs === true ? `<circle cy="-82" r="11" fill="#e63946" stroke="${INK}" stroke-width="3"/>` : ''}</g>`;
    s += o.style === 'pizza'
      ? `<circle r="10" fill="#333" stroke="${INK}" stroke-width="2"/><circle r="4" fill="#c0392b"/>`
      : `<circle r="8" fill="${INK}"/>`;
    return s;
  }
  const clockSVG = (t, o) => `<svg class="clock" viewBox="-125 -125 250 250" xmlns="http://www.w3.org/2000/svg">${clockInner(t, o)}</svg>`;

  function makeClock(svg, o) {
    let raw = 0, drag = null, prevA = 0;
    const st = { style: o.style, step: o.step, labels: o.labels, knobs: o.interactive, quartArc: null };
    const snapped = () => mod(Math.round(raw / st.step) * st.step, 720);
    const draw = (exact) => { svg.innerHTML = clockInner(exact !== undefined ? exact : snapped(), st); };
    function angleOf(e) {
      const r = svg.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 250 - 125, y = (e.clientY - r.top) / r.height * 250 - 125;
      return { a: mod(Math.atan2(x, -y) * 180 / Math.PI, 360), d: Math.hypot(x, y) };
    }
    const gap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
    svg.addEventListener('pointerdown', (e) => {
      if (!st.knobs || (o.locked && o.locked())) return;
      const { a, d } = angleOf(e), t = snapped();
      if (!(d >= 14)) return;
      if (st.knobs === 'hour') { drag = 'day'; prevA = t / 2; }
      else {
        const gm = gap(a, mod(t, 60) * 6), gh = gap(a, t / 2);
        drag = gm + 12 < gh ? 'min' : gh + 12 < gm ? 'hour' : d > 62 ? 'min' : 'hour';
        prevA = a;
      }
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* synthetic event */ }
      move(e);
      e.preventDefault();
    });
    function move(e) {
      if (!drag) return;
      const { a } = angleOf(e), before = snapped();
      if (!Number.isFinite(a)) return;
      if (drag !== 'hour') {
        let delta = a - prevA;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        raw += drag === 'day' ? delta * 2 : delta / 6;
        prevA = a;
      } else {
        const mm = mod(snapped(), 60);
        raw = mod(Math.round(a / 30 - mm / 60), 12) * 60 + mm;
      }
      if (snapped() !== before) { M.sounds.tick(); draw(); if (o.onChange) o.onChange(); }
      // the short hand alone, as in a real clock: the long one runs round by itself and the day goes by
      if (drag === 'day') { if (!M.calm) draw(raw); o.onDay(raw / 60); }
    }
    svg.addEventListener('pointermove', move);
    const up = () => { if (!drag) return; drag = null; raw = Math.round(raw / st.step) * st.step; draw(); if (o.onRelease) o.onRelease(); };
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', up);
    return {
      set(t) { raw = t; draw(); },
      setExact(t) { raw = t; draw(raw); },
      get: snapped,
      config(c) { Object.assign(st, c); draw(); },
    };
  }

  // ---------- Game state ----------
  let level = 1, lv = LEVELS[1], served = 0, lastWon = null, roundQs = [], q = null, busy = false, missedThisQ = false;
  let missedThisRound = new Set(), creditedThisRound = new Set(), lastFirstId = null, lastCurrentId = null;
  let daySel = null, dayRevealed = false, dayPlaying = false, dayStopIdx = 0;
  let tried = null;   // the first round: where the hand was when the question came, or at her last answer
  let timers = [], rafId = 0, dragState = null;

  function clearAsync() {
    timers.forEach(clearTimeout);
    timers = [];
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (dragState && dragState.ghost) { dragState.ghost.remove(); dragState = null; }
  }
  function later(fn, ms) {
    const id = setTimeout(() => { timers = timers.filter((x) => x !== id); fn(); }, ms);
    timers.push(id);
    return id;
  }

  const round = M.round({ heartsEl: $('hearts'), onOut: () => start(level, true) });
  const clock = makeClock($('clock'), {
    style: 'pizza', step: 30, interactive: true, locked: () => busy,
    onDay: (H) => { guide(''); sky(H); },
    onRelease: () => { if (firstVisit) moved(); },
  });

  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    $('ask').textContent = M.t(TEXT.ask);
    [1, 2, 3, 4, 5, 6].forEach((i) => {
      $(`l${i}-name`).textContent = M.t(TEXT['l' + i]);
      $(`l${i}-sub`).textContent = M.t(TEXT['s' + i]);
    });
    $('free-btn').textContent = M.t(TEXT.free);
    $('win-text').textContent = M.t(firstVisit ? TEXT.home : TEXT.win);
    if (q && !$('play').hidden && !busy) {
      renderRequest();
      if (!$('now-label').hidden) nowLabel();
      if (q.mode === 'words' || q.mode === 'dig2words') renderWordOpts();
      if (q.mode === 'day-order') renderDayStage();
      if (q.mode === 'elapsed') { renderElapsedStage(); renderDurOpts(); }
    } else if (dayPlaying && q && q.mode === 'day-order') {
      renderSpotlight(dayStopIdx);
    }
    if (!$('free').hidden) freeRead();
  }

  M.mountControls($('controls'));
  M.onLang(renderText);
  ['tictac-levels', 'tictac', 'win-tt'].forEach((id) => { $(id).innerHTML = TT_SVG; });
  M.music.button($('music'));
  M.music.button($('music-levels'));
  M.music.play('clock');
  const paintShadow = () => { if (M.world) M.world.shadow($('world-shadow'), 'clock'); };
  paintShadow();
  renderText();

  // ---------- Request text ----------
  function reqTime(lang) {
    if (q.format === 'h24') {
      return { show: `${ART_24[lang](q.ans.H)} <b class="dig">${q.ans.H}:${pad(q.ans.m)}</b>`.trim(), say: SPOKEN_24[lang](q.ans) };
    }
    if (q.format === 'dig12') {
      return { show: `${ART_24[lang](q.ans.h)} <b class="dig">${digital(q.ans, false)}</b>`.trim(), say: SPOKEN_12[lang](q.ans) };
    }
    const w = words(q.ans, false, lang);
    return { show: `<b>${w}</b>`, say: w };
  }

  function requestText(lang) {
    const T = (o) => o[lang];
    if (lv.village) {
      const s = q.mode === 'day-order' ? T(q.plan.askOrder) : T(q.act.ask);
      return { show: s, say: s };
    }
    if (lv.expert) {
      const now = words(q.now, false, lang);
      const dStr = T(durWords[q.d]);
      const a = T(q.who.say).replace('{d}', dStr);
      const b = T(TEXT.now).replace('{t}', now);
      const showNow = q.mode === 'clocks' ? ` ${b.replace(now, `<b>${now}</b>`)}` : '';
      return {
        show: `${a.replace(dStr, `<b>${dStr}</b>`)}${showNow} ${T(TEXT.when)}`,
        say: `${a} ${b} ${T(TEXT.when)}`,
      };
    }
    if (q.mode === 'words' || q.mode === 'dig2words') {
      const s = T(q.who.ask);
      return { show: s, say: s };
    }
    const tpl = T(q.who.say);
    if (firstVisit) return { show: tpl.replace(C.HOURS[lang][q.ans.h], '<b>$&</b>'), say: M.spoken(tpl) };
    const t = reqTime(lang);
    return { show: tpl.replace('{t}', t.show), say: tpl.replace('{t}', t.say) };
  }
  function renderRequest() { $('req').innerHTML = requestText(M.lang).show; }
  function sayRequest() { M.speak(requestText(M.lang).say, M.lang); }

  function sky(hour) {
    const H = mod(hour, 24), moon = skyOf(H) === 'night', way = moon ? mod(H - 21, 24) / 9 : (H - 6) / 15;
    $('window').className = 'window ' + skyOf(H);
    $('sky-body').textContent = skyIcon(H);
    $('window').style.setProperty('--x', way);                          // the first round's big sky: from one side to the other
    $('window').style.setProperty('--y', Math.pow(2 * way - 1, 2));
  }

  // ---------- The first round ----------
  // The finger: on the short hand, going where it has to go ('turn'), or on ✅ ('done'); only for the first o'clock.
  function guide(what) {
    $('clock-wrap').classList.toggle('first-touch', what === 'turn');
    $('done').classList.toggle('first-touch', what === 'done');
    if (what === 'turn') {
      const from = clock.get() / 2, way = mod(key(q.ans) / 2 - from, 360);
      $('clock-wrap').style.setProperty('--from', from + 'deg');
      $('clock-wrap').style.setProperty('--to', from + (way > 180 ? way - 360 : way) + 'deg');
    }
  }
  // ✅ waits until the hand is somewhere else than where it was
  function moved() {
    const there = clock.get();
    $('done').disabled = there === tried;
    if (!served && !missedThisQ) guide(there === key(q.ans) ? 'done' : 'turn');
  }

  // ---------- Round flow ----------
  function start(lvl, fromOut) {
    clearAsync();
    M.hush();
    const avoidIds = [];
    if (lastFirstId) avoidIds.push(lastFirstId);
    if (fromOut && lastCurrentId) avoidIds.push(lastCurrentId);
    level = lvl;
    lv = LEVELS[lvl] || LEVELS[1];
    round.start();
    served = 0;
    lastWon = null;
    missedThisRound = new Set();
    creditedThisRound = new Set();
    if (firstVisit) {
      const next = M.world.target('clock');
      lv = { ...lv, style: 'classic', step: 60 };
      roundQs = C.firstRound(M.world.svgOf('clock', next ? next.id : 'classic', 1), roundQs[0] && roundQs[0].ans.H);
    } else roundQs = C.makeRound(level, C.readWeak(), { avoidIds });
    lastFirstId = roundQs[0] && roundQs[0].who ? roundQs[0].who.id : null;
    clock.config({ style: lv.style, step: lv.step, labels: !!lv.h24 || !!lv.expert, quartArc: null });
    $('play').classList.remove('party-on');
    $('act-stage').hidden = true;
    $('levels').hidden = true;
    $('win').hidden = true;
    $('play').hidden = false;
    $('progress').innerHTML = roundQs.map((x) => `<span>${firstVisit ? x.who.thing : '🕰️'}</span>`).join('');
    next();
  }

  function next() {
    clearAsync();
    q = roundQs[served];
    lastCurrentId = q && q.who ? q.who.id : null;
    busy = false;
    missedThisQ = false;
    daySel = null;
    dayRevealed = false;
    dayPlaying = false;
    dayStopIdx = 0;
    if (q.mode === 'day-order') q.slots = [null, null, null];
    $('act-stage').hidden = true;
    $('act-stage').classList.remove('closing');
    $('right-words').hidden = true;
    $('house').classList.remove('yay', 'oops');
    const cust = $('customer');
    $('who').innerHTML = q.who.e;
    $('thing').textContent = (q.mode === 'elapsed' && q.act ? q.act.e : q.who.thing) || '';
    cust.className = 'customer';
    void cust.offsetWidth;
    cust.classList.add('arrive');
    const skyH = lv.expert || q.mode === 'elapsed' ? q.now.H : q.ans.H;
    sky(firstVisit ? q.from / 60 : skyH);
    renderRequest();
    renderWork();
    if (firstVisit) {
      tried = clock.get();
      $('done').disabled = true;
      cust.classList.toggle('asleep', !served);
      guide(served ? '' : 'turn');
    } else M.sounds.boing();
    later(sayRequest, 350);
  }

  function renderWork() {
    const wrap = $('clock-wrap'), opts = $('opts'), elapsed = $('elapsed-stage'), dayStage = $('day-stage');
    wrap.className = 'clock-wrap' + (lv.expert ? ' with-now' : '');
    opts.className = 'opts';
    opts.innerHTML = '';
    opts.hidden = false;
    elapsed.hidden = true;
    elapsed.innerHTML = '';
    dayStage.hidden = true;
    dayStage.classList.remove('playing');
    $('day-sky').removeAttribute('data-phase');
    $('day-orb').textContent = '☀️';
    $('day-spotlight').hidden = true;
    $('day-spotlight').innerHTML = '';
    $('day-actor').hidden = true;
    $('day-actor').className = 'day-actor';
    $('day-skip').hidden = true;
    $('day-tray').hidden = false;
    $('badge').hidden = true;
    $('now-label').hidden = true;
    $('dig-chip').hidden = true;
    $('dig-chip').className = 'dig-chip';
    $('right-words').hidden = true;
    $('done').classList.remove('wait');
    clock.config({ quartArc: null });

    if (q.mode === 'day-order') {
      wrap.hidden = true;
      opts.hidden = true;
      dayStage.hidden = false;
      $('done').hidden = false;
      renderDayStage();
      return;
    }

    if (q.mode === 'elapsed') {
      wrap.hidden = true;
      $('done').hidden = true;
      elapsed.hidden = false;
      renderElapsedStage();
      opts.classList.add('word-opts');
      renderDurOpts();
      return;
    }

    const all = shuffle([q.ans].concat(q.decoys));

    if (q.mode === 'set') {
      wrap.hidden = false;
      $('done').hidden = false;
      clock.config({ knobs: firstVisit ? 'hour' : true });
      let startT = firstVisit ? q.from : lv.expert ? key(q.now) : key(pick(q.decoys));
      if (startT === key(q.ans)) startT = key(q.ans) + lv.step * 2;
      clock.set(startT);
      if (lv.expert) nowLabel();
    } else if (q.mode === 'clocks' || q.mode === 'dig2clock') {
      wrap.hidden = true;
      $('done').hidden = true;
      opts.classList.add('clock-opts');
      const o = { style: lv.style, labels: false };
      opts.innerHTML = all.map((t) => `<button class="opt-clock" data-k="${key(t)}">${clockSVG(key(t), o)}</button>`).join('');
    } else if (q.mode === 'words2dig') {
      wrap.hidden = true;
      $('done').hidden = true;
      opts.classList.add('dig-opts');
      opts.innerHTML = all.map((t) => `<button class="opt-dig" data-k="${key(t)}">${digital(t, false)}</button>`).join('');
    } else {
      wrap.hidden = false;
      wrap.classList.add('small');
      $('done').hidden = true;
      clock.config({ knobs: false });
      const shown = lv.expert ? q.now : q.ans;
      clock.set(key(shown));
      if (lv.expert) nowLabel();
      if (q.mode === 'dig2words') {
        wrap.classList.add('with-chip');
        $('dig-chip').hidden = false;
        $('dig-chip').textContent = digital(q.ans, false);
      }
      q.list = all.map((t) => ({ t }));
      if (lv.h24) {
        const flip = { ...q.ans, H: mod(q.ans.H + 12, 24) };
        const other = skyIcon(flip.H) !== skyIcon(q.ans.H) ? { t: flip, bad: true } : { t: q.decoys[1] };
        q.list = shuffle([{ t: q.ans }, other, { t: q.decoys[0] }]);
        $('badge').hidden = false;
        $('badge').textContent = skyIcon(q.ans.H);
      }
      opts.classList.add('word-opts');
      renderWordOpts();
    }
  }

  function renderWordOpts() {
    $('opts').innerHTML = q.list.map((x) =>
      `<button class="opt-word" data-k="${x.bad ? -1 : key(x.t)}">${words(x.t, !!lv.h24)}</button>`).join('');
  }

  // ---------- Un dia al poble: Sky Strip + Full-Stage Day Show ----------
  function cardInnerHTML(m, showWords) {
    const t = { h: m.H % 12 || 12, m: m.m, H: m.H };
    const icon = dayIcon(m.H);
    const isNight = icon === '🌙';
    return `<span class="tile-clock-box">${clockSVG(key(t), { style: 'classic', labels: false })}<span class="tile-sky${isNight ? ' night' : ''}">${icon}</span></span>
      <span class="tile-cap">${m.e} ${m.text[M.lang]}</span>
      ${showWords ? `<span class="tile-words">${words(t, true, M.lang)}</span>` : ''}`;
  }

  function renderDayStage() {
    const placedSet = new Set(q.slots.filter(Boolean));
    $('day-slots').innerHTML = q.slots.map((m, i) => {
      const sel = daySel && daySel.from === 'slot' && daySel.idx === i;
      const cls = ['day-slot', m ? 'filled' : '', sel ? 'selected' : '', dayRevealed ? 'right' : ''].filter(Boolean).join(' ');
      return `<button type="button" class="${cls}" data-slot="${i}">${m ? cardInnerHTML(m, dayRevealed) : `<span class="day-slot-num">${i + 1}</span>`}</button>`;
    }).join('');
    $('day-tray').innerHTML = q.cards.map((m, i) => {
      const used = placedSet.has(m);
      const sel = daySel && daySel.from === 'tray' && daySel.idx === i;
      const cls = ['day-tile', used ? 'used' : '', sel ? 'selected' : ''].filter(Boolean).join(' ');
      return `<button type="button" class="${cls}" data-card="${i}">${cardInnerHTML(m, false)}</button>`;
    }).join('');
    $('done').classList.toggle('wait', q.slots.some((s) => !s));
  }

  function renderSpotlight(i) {
    const m = q.ordered[i];
    const t = { h: m.H % 12 || 12, m: m.m, H: m.H };
    const icon = dayIcon(m.H);
    const isNight = icon === '🌙';
    const dots = [0, 1, 2].map((j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('');
    const el = $('day-spotlight');
    el.hidden = false;
    el.innerHTML = `<span class="spot-clock">${clockSVG(key(t), { style: 'classic', labels: false })}<span class="tile-sky${isNight ? ' night' : ''}">${icon}</span></span>
      <span class="spot-info">
        <span class="spot-cap">${m.e} ${m.text[M.lang]}</span>
        <span class="spot-words">${words(t, true, M.lang)}</span>
        <span class="spot-dots" aria-hidden="true">${dots}</span>
      </span>`;
  }

  function placeCardInSlot(from, fromIdx, toSlot) {
    if (from === 'tray') {
      const card = q.cards[fromIdx];
      if (!card) return;
      const existing = q.slots.indexOf(card);
      if (existing >= 0) q.slots[existing] = null;
      q.slots[toSlot] = card;
    } else if (from === 'slot' && fromIdx !== toSlot) {
      const tmp = q.slots[toSlot];
      q.slots[toSlot] = q.slots[fromIdx];
      q.slots[fromIdx] = tmp;
    }
    daySel = null;
    M.sounds.flip();
    renderDayStage();
  }

  function returnSlotToTray(slotIdx) {
    if (!q.slots[slotIdx]) return;
    q.slots[slotIdx] = null;
    daySel = null;
    M.sounds.pop();
    renderDayStage();
  }

  function attachDayInteractions() {
    const stage = $('day-stage');
    stage.addEventListener('pointerdown', (e) => {
      if (busy || q.mode !== 'day-order') return;
      const tile = e.target.closest('.day-tile:not(.used)');
      const slot = e.target.closest('.day-slot.filled');
      const srcEl = tile || slot;
      if (!srcEl) return;
      const from = tile ? 'tray' : 'slot';
      const idx = tile ? +tile.dataset.card : +slot.dataset.slot;
      dragState = { from, idx, x0: e.clientX, y0: e.clientY, active: false, ghost: null, srcEl };
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragState) return;
      const dx = e.clientX - dragState.x0, dy = e.clientY - dragState.y0;
      if (!dragState.active && Math.hypot(dx, dy) > 8) {
        dragState.active = true;
        const g = document.createElement('div');
        g.className = 'day-tile day-ghost';
        const m = dragState.from === 'tray' ? q.cards[dragState.idx] : q.slots[dragState.idx];
        g.innerHTML = cardInnerHTML(m, false);
        document.body.appendChild(g);
        dragState.ghost = g;
      }
      if (!dragState.active) return;
      dragState.ghost.style.left = `${e.clientX}px`;
      dragState.ghost.style.top = `${e.clientY}px`;
      $('day-slots').querySelectorAll('.day-slot').forEach((s) => s.classList.remove('drop-hover'));
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const overSlot = hit && hit.closest('.day-slot');
      if (overSlot) overSlot.classList.add('drop-hover');
    });

    const endDrag = (e) => {
      if (!dragState) return;
      const st = dragState;
      dragState = null;
      $('day-slots').querySelectorAll('.day-slot').forEach((s) => s.classList.remove('drop-hover'));
      if (st.ghost) st.ghost.remove();
      if (!st.active) return;
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const overSlot = hit && hit.closest('.day-slot');
      const overTray = hit && hit.closest('#day-tray');
      if (overSlot) {
        placeCardInSlot(st.from, st.idx, +overSlot.dataset.slot);
      } else if (overTray && st.from === 'slot') {
        returnSlotToTray(st.idx);
      }
      st.srcEl.dataset.dragged = '1';
      setTimeout(() => { delete st.srcEl.dataset.dragged; }, 60);
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    $('day-tray').addEventListener('click', (e) => {
      if (busy || q.mode !== 'day-order') return;
      const tile = e.target.closest('.day-tile:not(.used)');
      if (tile && tile.dataset.dragged) return;
      if (tile) {
        const idx = +tile.dataset.card;
        daySel = daySel && daySel.from === 'tray' && daySel.idx === idx ? null : { from: 'tray', idx };
        M.sounds.pop();
        renderDayStage();
      } else if (daySel && daySel.from === 'slot') {
        returnSlotToTray(daySel.idx);
      }
    });

    $('day-slots').addEventListener('click', (e) => {
      if (busy || q.mode !== 'day-order') return;
      const slot = e.target.closest('.day-slot');
      if (!slot || slot.dataset.dragged) return;
      const idx = +slot.dataset.slot;
      if (daySel) {
        if (daySel.from === 'slot' && daySel.idx === idx) returnSlotToTray(idx);
        else placeCardInSlot(daySel.from, daySel.idx, idx);
        return;
      }
      if (q.slots[idx]) {
        daySel = { from: 'slot', idx };
        M.sounds.pop();
        renderDayStage();
      }
    });

    const skipPlayback = () => {
      if (!dayPlaying) return;
      dayPlaying = false;
      clearAsync();
      leave(true);
    };
    $('day-skip').addEventListener('click', (e) => { e.stopPropagation(); skipPlayback(); });
    $('day-sky').addEventListener('click', () => { if (dayPlaying) skipPlayback(); });
  }
  attachDayInteractions();

  // Full-Stage Day Show (~3.6 s, skippable, respects M.calm): unobstructed sky + village,
  // >=60px character walking across 3 stops and DOING each activity, 1 spotlight card per moment!
  function playDayStory() {
    dayRevealed = true;
    dayPlaying = true;
    $('day-stage').classList.add('playing');
    $('day-tray').hidden = true;
    $('done').hidden = true;
    $('day-skip').hidden = false;

    const actor = $('day-actor'), whoEl = $('day-actor-who'), propEl = $('day-actor-prop'), fxEl = $('day-actor-fx');
    const skyEl = $('day-sky'), orbEl = $('day-orb');
    whoEl.textContent = q.plan.e;
    actor.hidden = false;

    const showStop = (i) => {
      dayStopIdx = i;
      const m = q.ordered[i];
      skyEl.dataset.phase = String(i);
      orbEl.textContent = i === 2 && m.H >= 20 ? '🌙' : '☀️';
      actor.dataset.stop = String(i);
      actor.className = `day-actor do-${m.do || 'read'}`;
      propEl.textContent = m.e;
      fxEl.textContent = m.fx || '✨';
      renderSpotlight(i);
    };

    showStop(0);
    later(() => { if (dayPlaying) showStop(1); }, M.calm ? 1000 : 1200);
    later(() => { if (dayPlaying) showStop(2); }, M.calm ? 2000 : 2400);
    later(() => { if (dayPlaying) { dayPlaying = false; leave(true); } }, M.calm ? 3000 : 3700);
  }

  function renderElapsedStage() {
    const o = { style: 'classic', labels: false };
    $('elapsed-stage').innerHTML = `
      <div class="elapsed-box">${clockSVG(key(q.now), o)}<span class="elapsed-lbl">${words(q.now)}</span></div>
      <span class="elapsed-arrow" aria-hidden="true">➡️</span>
      <div class="elapsed-box">${clockSVG(key(q.ans), o)}<span class="elapsed-lbl">${words(q.ans)}</span></div>`;
  }

  function renderDurOpts() {
    $('opts').innerHTML = q.durOpts.map((d) =>
      `<button class="opt-word" data-d="${d}">${M.t(durWords[d])}</button>`).join('');
  }

  function nowLabel() {
    $('now-label').hidden = false;
    $('now-label').textContent = `${M.t(TEXT.nowLabel)}: ${words(q.now)}`;
  }

  // ---------- Answering ----------
  $('done').addEventListener('click', () => {
    if (busy) return;
    if (q.mode === 'set') {
      answer(clock.get() === key(q.ans), null);
    } else if (q.mode === 'day-order') {
      if (q.slots.some((s) => !s)) {
        M.sounds.pop();
        $('day-slots').querySelectorAll('.day-slot:not(.filled)').forEach((el) => {
          el.classList.remove('pulse-empty'); void el.offsetWidth; el.classList.add('pulse-empty');
        });
        return;
      }
      daySel = null;
      answer(isChronological(q.slots), null);
    }
  });

  $('opts').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || busy) return;
    if (q.mode === 'elapsed') {
      answer(+b.dataset.d === q.d, b);
      return;
    }
    answer(+b.dataset.k === key(q.ans), b);
  });

  function runQuartsReveal() {
    const h = q.ans.h, n = h % 12 + 1, targetM = q.ans.m;
    const startMin = (h % 12) * 60;
    const endMin = startMin + targetM;
    const wrap = $('clock-wrap');
    wrap.hidden = false;
    wrap.className = 'clock-wrap quart-reveal with-chip' + (q.mode === 'dig2words' ? ' small' : '');
    if (q.mode === 'words2dig' || q.mode === 'dig2clock') {
      $('opts').innerHTML = '';
      $('opts').className = 'opts';
    }
    $('done').hidden = true;
    $('dig-chip').hidden = false;
    $('dig-chip').className = 'dig-chip quart-guide';
    $('dig-chip').textContent = `${h} → ${n}  ·  ${digital(q.ans, false)}`;
    clock.config({ style: 'pizza', step: 15, knobs: false, labels: false, quartArc: { h, n } });
    $('req').innerHTML = `${M.t(TT.quartReveal)} <b>${digital(q.ans, false)} ↔ ${words(q.ans)}</b>`;
    M.speak(M.t(TT.quartReveal), M.lang);

    if (M.calm) {
      clock.setExact(endMin);
      later(() => leave(false), 3600);
      return;
    }
    clock.setExact(startMin);
    const hold = 450, dur = 1650;
    const t0 = performance.now();
    function step(now) {
      const elapsed = now - t0;
      if (elapsed < hold) {
        clock.setExact(startMin);
      } else {
        const u = Math.min(1, (elapsed - hold) / dur);
        const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        clock.setExact(startMin + (endMin - startMin) * eased);
      }
      if (elapsed < hold + dur) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = 0;
        clock.setExact(endMin);
      }
    }
    rafId = requestAnimationFrame(step);
    later(() => leave(false), 3800);
  }

  function answer(ok, btn) {
    busy = true;
    if (firstVisit) guide('');
    const wk = firstVisit ? null : C.weakKeyOf(q);
    if (ok) {
      if (!missedThisQ && wk) {
        C.saveWeak(C.recordWeakRight(C.readWeak(), wk, { missedThisRound, creditedThisRound }));
      }
      if (btn) btn.classList.add('right');
      happy();
      return;
    }
    missedThisQ = true;
    if (wk) {
      missedThisRound.add(wk);
      C.saveWeak(C.recordWeakMiss(C.readWeak(), wk));
    }
    if (btn) btn.classList.add('wrong');
    if (q.mode === 'day-order') renderDayStage();
    $('customer').classList.remove('arrive', 'nope'); void $('customer').offsetWidth;
    $('customer').classList.add('nope');
    $('house').classList.add('oops');
    round.wrong('c' + served).then(({ reveal }) => {
      $('house').classList.remove('oops');
      if (btn) btn.classList.remove('wrong');
      if (!reveal) {
        busy = false;
        if (firstVisit) { tried = clock.get(); $('done').disabled = true; }
        return;
      }

      if (lv.quarts) {
        runQuartsReveal();
        return;
      }
      if (q.mode === 'day-order') {
        q.slots = q.ordered.slice();
        dayRevealed = true;
        $('day-tray').hidden = true;
        $('done').hidden = true;
        renderDayStage();
        $('req').innerHTML = M.t(TT.reveal);
        M.speak(M.t(TT.reveal), M.lang);
        later(() => leave(false), 3400);
        return;
      }
      if (q.mode === 'elapsed') {
        $('opts').querySelectorAll('button').forEach((b) => { if (+b.dataset.d === q.d) b.classList.add('right'); });
        $('req').innerHTML = `${M.t(TT.reveal)} <b>${M.t(durWords[q.d])}</b>`;
        M.speak(M.t(TT.reveal), M.lang);
        later(() => leave(false), 3200);
        return;
      }
      if (q.mode === 'set') { clock.set(key(q.ans)); $('clock-wrap').classList.add('reveal'); }
      $('opts').querySelectorAll('button').forEach((b) => { if (+b.dataset.k === key(q.ans)) b.classList.add('right'); });
      $('req').innerHTML = `${M.t(TT.reveal)} <b>${lv.h24 ? `${q.ans.H}:${pad(q.ans.m)} · ` : ''}${words(q.ans, !!lv.h24)}</b>`;
      M.speak(M.t(TT.reveal), M.lang);
      if (firstVisit) { sky(q.ans.H); later(() => { cuckoo(); later(() => leave(false), 2300); }, 1700); return; }   // the day goes on all the same
      later(() => leave(false), 3200);
    });
  }

  function showCustomerStepForward(act) {
    const stage = $('act-stage'), card = $('act-card');
    $('customer').classList.add('stepped');
    $('act-who').innerHTML = q.who.e;
    $('act-thing').textContent = (q.mode === 'elapsed' && q.act ? q.act.e : q.who.thing) || '';
    $('act-fx').textContent = PROP_FX[act] || '✨';
    card.className = `act-card act-${act}`;
    stage.classList.remove('closing');
    stage.hidden = false;
    // Close the act box right as the ~1.2s action finishes (no empty box lingering!)
    later(() => { stage.classList.add('closing'); }, 1180);
    later(() => {
      stage.hidden = true;
      stage.classList.remove('closing');
      $('customer').classList.remove('stepped');
    }, 1340);
  }

  function showRightWords() {
    const el = $('right-words');
    if (q.mode === 'elapsed') {
      el.textContent = `✅ ${M.t(durWords[q.d])}`;
    } else {
      const dig = lv.h24 ? `${q.ans.H}:${pad(q.ans.m)}` : digital(q.ans, false);
      el.textContent = `✅ ${dig} · ${words(q.ans, !!lv.h24)}`;
    }
    el.hidden = false;
  }

  // The first round's right answer: the door opens, the cuckoo sings the hour and does what that hour is for.
  function cuckoo() {
    M.sounds.cuckoo();
    $('req').innerHTML = `<b class="hour">${words(q.ans)}</b>`;
    $('customer').classList.toggle('asleep', q.who.act === 'snooze');
    showCustomerStepForward(q.who.act);
  }

  function happy() {
    if (firstVisit) {
      sky(q.ans.H);
      $('house').classList.add('yay');
      $('progress').children[served].classList.add('done');
      cuckoo();
      later(() => leave(true), 2300);
      return;
    }
    M.sounds.match();
    const act = (q.mode === 'elapsed' && q.act && q.act.act) || q.who.act || 'sparkle';
    const cheer = pick(TT.yes);
    $('tictac').classList.add('dance');
    $('house').classList.add('yay');
    $('req').innerHTML = M.t(cheer);
    M.speak(M.spoken(M.t(cheer)), M.lang);
    $('progress').children[served].classList.add('done');

    if (q.mode === 'day-order') {
      playDayStory();
      return;
    }
    showRightWords();
    showCustomerStepForward(act);
    later(() => leave(true), 2100);
  }

  function leave(won) {
    $('tictac').classList.remove('dance');
    $('house').classList.remove('yay');
    $('clock-wrap').classList.remove('reveal', 'quart-reveal');
    $('act-stage').hidden = true;
    if (!won) $('progress').children[served].classList.add('done', 'missed');
    served++;
    if (served === roundQs.length) party(); else next();
  }

  // Grand Shop Party: save the island parcel FIRST, then all 5 round clocks chime + big 🎁 opens La torre del rellotge!
  function party() {
    clearAsync();
    const stars = round.stars();
    lastWon = M.world ? M.world.win('clock', stars) : null;
    if (M.world) M.world.gift($('world-gift'), 'clock');

    $('play').classList.add('party-on');
    const box = $('win-box');
    box.className = `win-box tier-${stars}`;
    const banner = $('party-banner');
    if (stars >= 2 && !firstVisit) {
      banner.hidden = false;
      banner.textContent = M.t(stars === 3 ? TEXT.goldBanner : TEXT.partyBanner);
    } else {
      banner.hidden = true;
    }
    const clockStyle = lv.style === 'pizza' ? 'pizza' : 'classic';
    $('party-clocks').innerHTML = roundQs.map((rq) =>
      `<div class="party-clock-item">${clockSVG(key(rq.ans), { style: clockStyle, labels: false })}${firstVisit ? `<i>${rq.who.thing}</i>` : ''}</div>`).join('');
    if (firstVisit) $('win-tt').innerHTML = q.who.e;   // the one in the parcel

    $('win-stars').innerHTML = M.starsHTML(stars);
    $('win-tt').classList.add('dance');
    $('win').hidden = false;
    M.sounds.win();
    later(() => M.sounds.cuckoo(), 420);
    if (stars >= 2) later(() => M.sounds.cuckoo(), 760);
    if (stars === 3) {
      later(() => M.sounds.clink(), 950);
      M.confetti(['🕰️', '🐦', '⭐', '👑', '✨']);
      later(() => M.confetti(['🕰️', '🐦', '⭐', '👑', '✨']), 700);
    } else if (stars === 2) {
      M.confetti(['🕰️', '🐦', '⭐']);
    } else {
      M.confetti();
    }
    M.speak(M.spoken(M.t(firstVisit ? TEXT.home : TEXT.win)), M.lang);
  }

  // ---------- Free play ----------
  let freeStyle = 'pizza', pm = false;
  const freeClock = makeClock($('free-clock'), {
    style: 'pizza', step: 5, interactive: true, labels: false,
    onChange: freeRead, onRelease: () => freeSay(),
  });
  function freeTime() {
    const t = fromKey(freeClock.get());
    t.H = (t.h % 12) + (pm ? 12 : 0);
    return t;
  }
  function freeRead() {
    const t = freeTime();
    $('free-digital').textContent = `${digital(t, true)}  ${pm ? '🌙' : '☀️'}`;
    $('free-words').textContent = words(t, true);
  }
  function freeSay() { M.speak(words(freeTime(), true), M.lang); }
  $('free-btn').addEventListener('click', () => {
    M.sounds.pop();
    $('levels').hidden = true;
    $('free').hidden = false;
    freeClock.set(0);
    freeRead();
  });
  $('free-back').addEventListener('click', () => { M.sounds.pop(); $('free').hidden = true; $('levels').hidden = false; paintShadow(); });
  $('free-style').addEventListener('click', () => {
    M.sounds.flip();
    freeStyle = freeStyle === 'pizza' ? 'classic' : 'pizza';
    $('free-style').textContent = freeStyle === 'pizza' ? '🕐' : '🍕';
    freeClock.config({ style: freeStyle, labels: freeStyle === 'classic' });
  });
  $('free-half').addEventListener('click', () => {
    M.sounds.flip();
    pm = !pm;
    $('free-half').textContent = pm ? '☀️' : '🌙';
    freeRead();
    freeSay();
  });
  $('free-say').addEventListener('click', () => { M.sounds.pop(); freeSay(); });

  // ---------- Buttons ----------
  $('say').addEventListener('click', () => { M.sounds.pop(); if (!busy) sayRequest(); });
  document.querySelectorAll('.level').forEach((b) =>
    b.addEventListener('click', () => { M.sounds.pop(); start(+b.dataset.level); }));
  function toLevels() {
    clearAsync();
    M.hush();
    $('play').classList.remove('party-on');
    $('act-stage').hidden = true;
    $('play').hidden = true;
    $('win').hidden = true;
    $('levels').hidden = false;
    $('win-tt').classList.remove('dance');
    paintShadow();
  }
  $('again').addEventListener('click', () => { M.sounds.pop(); start(level); });
  $('other').addEventListener('click', () => { M.sounds.pop(); toLevels(); });

  if (firstVisit) {
    document.body.classList.add('first-visit');
    $('bubble').dataset.tail = 'left';
    $('again').hidden = $('other').hidden = true;
    start(1);
  }

  // Test & playtest hook
  window.__clock = () => ({
    q, roundQs, level, served, busy, lastWon, t: clock.get(),
    key, words, PHRASES, weak: C.readWeak(),
    start,
    setClock: (v) => clock.set(v),
    force: (mode) => {
      roundQs = C.makeRound(level, C.readWeak());
      q = roundQs.find((x) => x.mode === mode) || roundQs[0];
      q.mode = mode;
      if (mode === 'day-order') { q.slots = [null, null, null]; daySel = null; dayRevealed = false; dayPlaying = false; dayStopIdx = 0; }
      $('who').textContent = q.who.e;
      $('thing').textContent = (q.mode === 'elapsed' && q.act ? q.act.e : q.who.thing) || '';
      sky(lv.expert || q.mode === 'elapsed' ? q.now.H : q.ans.H);
      renderRequest();
      renderWork();
      return q;
    },
  });
})();

// La roda de l'any (El calendari d'en Full):
// - Daily tear-off event (yesterday's page tears off -> today + countdown + unique daily village moment)
// - Big Wheel of the Year with physics inertia + wooden click per month + costumed Full + live village
// - 5 tactile levels: 7-carriage week train, real month page, lily-pad frog with splash, clothesline dates with wind, wheel & seasons
// - Village stays alive throughout play and builds piece-by-piece across the 6 right answers
// - Full-screen interactive Feast Finale (tappable bursts & festive sounds) before the stars box, and the parcel for the island (world/corners/calendar.js)
(function () {
  const M = window.Mellis;
  const D = window.CAL_DATA;
  const C = window.CAL_CORE;
  const A = window.CAL_ART;
  const F = window.CAL_FINALE;
  const { pick } = M;
  const $ = (id) => document.getElementById(id);
  const L = (ca, es, en) => ({ ca, es, en });

  // ---------- Fixed texts (lean & whole-sentence for speech recording) ----------
  const TEXT = {
    title: L("La roda de l'any", 'La rueda del año', 'The Wheel of the Year'),
    tearAsk: L("Arrenca el full d'ahir!", '¡Arranca la hoja de ayer!', "Tear off yesterday's page!"),
    tearCue: L('Arrenca!', '¡Arranca!', 'Tear off!'),
    tearDone: L('Bon dia! Comença un full nou!', '¡Buenos días! ¡Empieza una hoja nueva!', 'Good morning! A brand new page!'),
    tearGo: L('A la roda!', '¡A la rueda!', 'To the wheel!'),
    l1: L('Setmana i tren', 'Semana y tren', 'Week & train'),
    l1s: L("el tren d'en Full", 'el tren de Hojita', "Paige's week train"),
    l2: L('El mes', 'El mes', 'The month'),
    l2s: L('dies i festes', 'días y fiestas', 'days and festivals'),
    l3: L('Salts i quant falta', 'Saltos y cuánto falta', 'Hops & how long'),
    l3s: L('la granota salta', 'la rana salta', 'the frog hops'),
    l4: L('Què ve primer?', '¿Qué va primero?', 'What comes first?'),
    l4s: L('penja tres dates', 'cuelga tres fechas', 'hang up three dates'),
    l5: L("La roda i l'any", 'La rueda y el año', 'Wheel & year'),
    l5s: L('mesos i estacions', 'meses y estaciones', 'months and seasons'),
    plannerTitle: L("El tren de la setmana d'en Full", 'El tren de la semana de Hojita', "Paige's week train"),
    frogTip: L('Toca els nenúfars perquè la granota salti!', '¡Toca los nenúfares para que salte la rana!', 'Tap the lily pads to make the frog hop!'),
    finaleTap: L('Toca la festa!', '¡Toca la fiesta!', 'Tap the party!'),
    finaleGo: L('Veure les estrelles!', '¡Ver las estrellas!', 'See the stars!'),
    win: L('Missions fetes!', '¡Misiones hechas!', 'Missions done!'),
    reveal: L('Era aquest!', '¡Era este!', 'It was this one!'),
    check: L('Comprova!', '¡Comprueba!', 'Check!'),
  };
  const SAY = {
    yes: [
      L('Full arrencat!', '¡Hoja arrancada!', 'Page torn off!'),
      L('Quin ull!', '¡Qué buen ojo!', 'Sharp eyes!'),
      L('Ben trobat!', '¡Lo has encontrado!', 'You found it!'),
      L('Just aquest dia!', '¡Justo ese día!', 'That\'s the day!'),
    ],
    no: [
      L('Ui, se m’ha girat el full!', '¡Uy, se me ha girado la hoja!', 'Oops, my page flipped!'),
      L('Hmm, quin dia més estrany!', 'Mmm, ¡qué día más raro!', 'Hmm, what an odd day!'),
      L('Aquest full no era!', '¡Esa hoja no era!', 'Not that page!'),
    ],
  };

  // The first round (?go=1): she tears yesterday off, today is there, and the days get on the week train in their order.
  const FIRST = {
    today: [
      L('Avui és dilluns!', '¡Hoy es lunes!', 'Today is Monday!'),
      L('Avui és dimarts!', '¡Hoy es martes!', 'Today is Tuesday!'),
      L('Avui és dimecres!', '¡Hoy es miércoles!', 'Today is Wednesday!'),
      L('Avui és dijous!', '¡Hoy es jueves!', 'Today is Thursday!'),
      L('Avui és divendres!', '¡Hoy es viernes!', 'Today is Friday!'),
      L('Avui és dissabte!', '¡Hoy es sábado!', 'Today is Saturday!'),
      L('Avui és diumenge!', '¡Hoy es domingo!', 'Today is Sunday!'),
    ],
    tomorrow: L('I demà?', '¿Y mañana?', 'And tomorrow?'),
    after: [
      L('I després de dilluns?', '¿Y después del lunes?', 'And after Monday?'),
      L('I després de dimarts?', '¿Y después del martes?', 'And after Tuesday?'),
      L('I després de dimecres?', '¿Y después del miércoles?', 'And after Wednesday?'),
      L('I després de dijous?', '¿Y después del jueves?', 'And after Thursday?'),
      L('I després de divendres?', '¿Y después del viernes?', 'And after Friday?'),
      L('I després de dissabte?', '¿Y después del sábado?', 'And after Saturday?'),
      L('I després de diumenge?', '¿Y después del domingo?', 'And after Sunday?'),
    ],
    near: [L('Ahir', 'Ayer', 'Yesterday'), L('Avui', 'Hoy', 'Today'), L('Demà', 'Mañana', 'Tomorrow')],
    gift: L('El tren du un regal per a tu!', '¡El tren trae un regalo para ti!', 'The train has a present for you!'),
  };

  // Representative village month for each season (used when spinning the 4-season wheel!)
  const SEASON_VILLAGE_M = { winter: 11, spring: 4, summer: 7, autumn: 10 };

  // Festive tap bursts per month in the full-screen finale
  const FINALE_BURSTS = [
    ['🔥', '👹', '👑', '🍬', '⭐'],     // 0 Jan: Sant Antoni + Reis
    ['🌸', '🎭', '🎊', '✨', '🎉'],     // 1 Feb: Ametllers + Carnaval
    ['🪁', '🌼', '🏝️', '💛', '✨'],    // 2 Mar: Balears + spring
    ['🌹', '📚', '🥟', '💚', '✨'],     // 3 Apr: Pasqua + Sant Jordi
    ['🌼', '🐝', '🍓', '🦋', '🌸'],     // 4 May: Poppies + bees
    ['🎆', '🎇', '🔥', '🌊', '✨'],     // 5 Jun: Sant Joan over sea
    ['⛵', '🍦', '☀️', '🌊', '✨'],     // 6 Jul: Sails + ice cream
    ['🏖️', '🍉', '💦', '☀️', '🌊'],    // 7 Aug: August cove
    ['🍇', '🧺', '💜', '🎶', '✨'],     // 8 Sep: Vermar
    ['🍩', '🎶', '🎸', '🌺', '✨'],     // 9 Oct: Flying bunyols
    ['🌰', '🍂', '🍁', '🔥', '✨'],     // 10 Nov: Chestnuts + leaves
    ['⭐', '🎄', '❄️', '🔔', '✨'],     // 11 Dec: Pessebre + snow
  ];

  // ---------- Synthesized playful sounds (respects M.muted) ----------
  let sfxCtx = null;
  function getAudio() {
    if (M.muted) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!sfxCtx) sfxCtx = new AC();
      if (sfxCtx.state === 'suspended') sfxCtx.resume();
      return sfxCtx;
    } catch (e) { return null; }
  }
  function playTearSound() {
    const ac = getAudio();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * 0.26);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * (i % 900 < 240 ? 1.25 : 0.75);
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, ac.currentTime);
    bp.frequency.exponentialRampToValueAtTime(3400, ac.currentTime + 0.24);
    bp.Q.value = 1.6;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.001, ac.currentTime);
    g.gain.linearRampToValueAtTime(0.24, ac.currentTime + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.25);
    src.connect(bp).connect(g).connect(ac.destination);
    src.start();
  }
  function playWheelTick() {
    const ac = getAudio();
    if (!ac) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150, t0);
    osc.frequency.exponentialRampToValueAtTime(420, t0 + 0.038);
    g.gain.setValueAtTime(0.16, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.042);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + 0.05);
  }
  function playSplashSound() {
    const ac = getAudio();
    if (!ac) return;
    const t0 = ac.currentTime;
    // Frog boing + bubbly water splash!
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, t0);
    osc.frequency.exponentialRampToValueAtTime(620, t0 + 0.14);
    g.gain.setValueAtTime(0.22, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.17);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + 0.18);

    const len = Math.floor(ac.sampleRate * 0.16);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, t0 + 0.08);
    bp.frequency.exponentialRampToValueAtTime(2600, t0 + 0.22);
    const ng = ac.createGain();
    ng.gain.setValueAtTime(0.001, t0 + 0.06);
    ng.gain.linearRampToValueAtTime(0.18, t0 + 0.09);
    ng.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
    src.connect(bp).connect(ng).connect(ac.destination);
    src.start(t0 + 0.06);
  }
  function playFeastChime() {
    const ac = getAudio();
    if (!ac) return;
    const notes = [523, 659, 784, 1047, 880];
    const f = pick(notes);
    const t0 = ac.currentTime;
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, t0);
    osc.frequency.exponentialRampToValueAtTime(f * 1.12, t0 + 0.14);
    g.gain.setValueAtTime(0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + 0.2);
  }

  // ---------- Date state (?today=YYYY-MM-DD, ?tear=1 / ?tear=0) ----------
  const params = new URLSearchParams(location.search);
  const firstVisit = params.get('go') === '1';
  document.body.classList.toggle('first-round', firstVisit);
  const TODAY = C.parseToday(location.search, new Date());
  const TODAY_ISO = C.toISO(TODAY);
  const YEST = C.yesterdayOf(TODAY);
  const YEAR = TODAY.getFullYear();
  const FEAST_INFO = C.nextFeast(TODAY);

  let pageM = TODAY.getMonth();
  let weakMap = C.readWeak();

  // ---------- Host drawing (Full wears the month's costume!) ----------
  function drawFull() {
    const todayAbbr = D.MONTHS_SHORT[M.lang][TODAY.getMonth()];
    const pageAbbr = D.MONTHS_SHORT[M.lang][pageM];
    const ft = $('full-tear');
    if (ft) ft.innerHTML = A.fullSVG(todayAbbr, { month: TODAY.getMonth() });
    ['full-levels', 'full', 'full-finale', 'full-win'].forEach((id) => {
      const el = $(id);
      if (el) el.innerHTML = A.fullSVG(pageAbbr, { month: pageM });
    });
  }

  // ---------- Daily Tear-Off Screen ----------
  let tornDone = false;
  let tearGoLock = 0;

  function renderTearTexts() {
    const l = M.lang;
    const tDow = (TODAY.getDay() + 6) % 7;
    const yDow = (YEST.getDay() + 6) % 7;
    const tSeason = D.MONTH_SEASON[TODAY.getMonth()];
    $('today-head').textContent = `${D.MONTHS_SHORT[l][TODAY.getMonth()]} ${TODAY.getFullYear()}`;
    $('today-dow').textContent = C.cap(C.dayName(tDow, l));
    $('today-num').textContent = String(TODAY.getDate());
    $('today-season').textContent = `${D.SEASON_ICON[tSeason]} ${C.cap(D.SEASON_NAME[tSeason][l])}`;

    $('yest-head').textContent = `${D.MONTHS_SHORT[l][YEST.getMonth()]} ${YEST.getFullYear()}`;
    $('yest-dow').textContent = C.cap(C.dayName(yDow, l));
    $('yest-num').textContent = String(YEST.getDate());
    $('tear-cue').textContent = `👇 ${M.t(TEXT.tearCue)}`;

    $('tear-say').textContent = M.t(tornDone ? TEXT.tearDone : TEXT.tearAsk);
    $('tear-go').textContent = `▶️ ${M.t(TEXT.tearGo)}`;

    if (FEAST_INFO.todayFeast) {
      $('today-feast-pill').textContent = C.todayFeastLine(FEAST_INFO.todayFeast, l);
      $('today-feast-pill').hidden = false;
    } else {
      $('today-feast-pill').hidden = true;
    }
    $('countdown-pill').textContent = C.countdownLine(FEAST_INFO, l);
    const dm = C.dailyVillageMoment(TODAY, FEAST_INFO, l);
    $('daily-moment-pic').innerHTML = A.dailyVignetteSVG(dm.art, TODAY.getMonth());
    $('daily-moment-txt').textContent = dm.text;
  }

  function showTear(alreadyTorn) {
    clearTimers();
    stopWheels();
    $('levels').hidden = true;
    $('play').hidden = true;
    $('finale').hidden = true;
    $('win').hidden = true;
    $('tear').hidden = false;
    tornDone = !!alreadyTorn;
    const yEl = $('yest-sheet');
    yEl.classList.remove('tearing');
    yEl.style.transform = '';
    yEl.style.opacity = '';
    yEl.hidden = tornDone;
    $('tear-after').hidden = !tornDone;
    $('today-sheet').classList.remove('pop-today');
    renderTearTexts();
    if (!tornDone) M.speak(M.spoken(M.t(TEXT.tearAsk)), M.lang);
  }

  function completeTear() {
    if (tornDone) return;
    tornDone = true;
    if (firstVisit) { firstTear(); return; }
    tearGoLock = Date.now() + 360;
    M.store.set(C.TORN_KEY, TODAY_ISO);
    playTearSound();
    const yEl = $('yest-sheet');
    if (M.calm) {
      yEl.hidden = true;
    } else {
      yEl.classList.add('tearing');
      scheduleTimer(() => { yEl.hidden = true; }, 500);
    }
    $('today-sheet').classList.add('pop-today');
    $('tear-after').hidden = false;
    $('tear-say').textContent = M.t(TEXT.tearDone);
    const spokenParts = [
      C.fullDateLabel(TODAY, M.lang),
      FEAST_INFO.todayFeast ? C.todayFeastLine(FEAST_INFO.todayFeast, M.lang) : '',
      C.countdownLine(FEAST_INFO, M.lang),
    ].filter(Boolean).join('. ');
    M.speak(M.spoken(spokenParts), M.lang);
  }

  // A page she tears off: pulled any way, or just tapped
  function tearable(el, locked, torn) {
    let drag = null;
    el.addEventListener('pointerdown', (e) => {
      if (locked()) return;
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 };
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ }
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id || locked()) return;
      drag.dx = e.clientX - drag.x0;
      drag.dy = e.clientY - drag.y0;
      const dist = Math.hypot(drag.dx, drag.dy);
      if (dist > 6) {
        el.style.transition = 'none';
        el.style.transform = `translate(${drag.dx * 0.7}px, ${Math.max(-10, drag.dy * 0.8)}px) rotate(${(drag.dx * 0.08).toFixed(1)}deg)`;
      }
      if (dist >= 48) { drag = null; el.style.transition = ''; torn(); }
    });
    const finishDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dist = Math.hypot(drag.dx, drag.dy);
      drag = null;
      el.style.transition = '';
      if (dist < 14) torn();
      else if (!locked()) el.style.transform = '';
    };
    el.addEventListener('pointerup', finishDrag);
    el.addEventListener('pointercancel', () => { drag = null; el.style.transition = ''; el.style.transform = ''; });
    el.addEventListener('click', () => { if (!locked()) torn(); });
  }
  tearable($('yest-sheet'), () => tornDone, completeTear);

  $('tear-go').addEventListener('click', () => {
    if (Date.now() < tearGoLock) return;
    M.sounds.pop();
    showLevels();
  });

  // ---------- Physics Inertia Spinnable Wheel Widget (12 months OR 4 seasons, click per wedge!) ----------
  const wheelInstances = [];
  function stopWheels() { wheelInstances.forEach((w) => w.stop()); }

  function mountWheel(container, opts) {
    let count = opts.count || 12;
    let stepDeg = 360 / count;
    let cur = opts.selected || 0;
    let angle = -cur * stepDeg;
    let vel = 0; // degrees per ms
    let animId = 0;
    let targetAngle = null;
    let drag = null;

    function normDiff(tDeg, fromDeg) {
      let d = ((tDeg - fromDeg) % 360 + 540) % 360 - 180;
      return fromDeg + d;
    }

    function applyRotor() {
      const rotor = container.querySelector('.wheel-rotor');
      if (rotor) rotor.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    }

    function draw() {
      if (opts.mode === 'season') {
        container.innerHTML = A.seasonWheelSVG({ lang: M.lang, selectedIdx: cur });
      } else {
        container.innerHTML = A.wheelSVG({
          lang: M.lang,
          selected: cur,
          nowM: opts.nowM,
          hideIcons: opts.hideIcons,
          doneSet: opts.doneSet ? opts.doneSet() : new Set(),
        });
      }
      applyRotor();
    }

    function syncSnapped(playClick) {
      const snapped = (((Math.round(-angle / stepDeg) % count) + count) % count);
      if (snapped !== cur) {
        cur = snapped;
        if (playClick) playWheelTick();
        // Update highlighted wedge fill without rebuilding DOM mid-spin
        container.querySelectorAll('.wheel-wedge').forEach((w) => {
          w.classList.toggle('on', +w.dataset.m === cur);
        });
        if (opts.onChange) opts.onChange(cur);
      }
    }

    function stop() {
      if (animId) { cancelAnimationFrame(animId); animId = 0; }
      vel = 0;
      targetAngle = null;
    }

    function tickLoop(lastT) {
      animId = requestAnimationFrame((now) => {
        const dt = Math.min(40, Math.max(4, now - lastT));
        if (targetAngle !== null) {
          const diff = targetAngle - angle;
          if (Math.abs(diff) < 0.35 || M.calm) {
            angle = targetAngle;
            targetAngle = null;
            animId = 0;
            syncSnapped(false);
            draw();
            return;
          }
          angle += diff * Math.min(1, dt * 0.018);
          applyRotor();
          syncSnapped(true);
          tickLoop(now);
          return;
        }
        // Inertia coast with smooth friction -> magnetic snap to nearest wedge
        angle += vel * dt;
        vel *= Math.pow(0.92, dt / 16);
        applyRotor();
        syncSnapped(true);
        if (Math.abs(vel) < 0.04 || M.calm) {
          vel = 0;
          targetAngle = Math.round(angle / stepDeg) * stepDeg;
        }
        tickLoop(now);
      });
    }

    function setIdx(idx, notify, animate) {
      stop();
      const next = ((idx % count) + count) % count;
      const dest = normDiff(-next * stepDeg, angle);
      cur = next;
      if (animate && !M.calm) {
        targetAngle = dest;
        if (notify && opts.onChange) opts.onChange(cur);
        tickLoop(performance.now());
      } else {
        angle = dest;
        draw();
        if (notify && opts.onChange) opts.onChange(cur);
      }
    }

    function angleAt(e) {
      const r = container.getBoundingClientRect();
      return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
    }

    container.addEventListener('pointerdown', (e) => {
      if (opts.locked && opts.locked()) return;
      stop();
      const a0 = angleAt(e);
      drag = { id: e.pointerId, lastA: a0, lastT: performance.now(), moved: false, target: e.target };
      try { container.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    container.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const now = performance.now();
      const a = angleAt(e);
      const da = ((a - drag.lastA) % 360 + 540) % 360 - 180;
      if (Math.abs(da) > 2) drag.moved = true;
      angle += da;
      const dt = Math.max(4, now - drag.lastT);
      vel = vel * 0.55 + (da / dt) * 0.45;
      drag.lastA = a;
      drag.lastT = now;
      applyRotor();
      syncSnapped(true);
    });
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasMoved = drag.moved;
      const startTarget = drag.target;
      drag = null;
      if (!wasMoved) {
        const w = startTarget && startTarget.closest ? startTarget.closest('.wheel-wedge[data-m]') : null;
        if (w) {
          playWheelTick();
          setIdx(+w.dataset.m, true, true);
          return;
        }
      }
      if (!M.calm && Math.abs(vel) > 0.08) {
        vel = Math.max(-1.3, Math.min(1.3, vel));
        tickLoop(performance.now());
      } else {
        targetAngle = Math.round(angle / stepDeg) * stepDeg;
        tickLoop(performance.now());
      }
    };
    container.addEventListener('pointerup', endDrag);
    container.addEventListener('pointercancel', () => { drag = null; setIdx(cur, false, false); });

    draw();
    const api = {
      get: () => cur,
      set: (m, notify) => setIdx(m, notify, false),
      step: (delta) => { playWheelTick(); setIdx(cur + delta, true, true); },
      redraw: draw,
      stop,
      reconfigure(patch) {
        stop();
        Object.assign(opts, patch);
        count = opts.count || 12;
        stepDeg = 360 / count;
        cur = ((opts.selected || 0) % count + count) % count;
        angle = -cur * stepDeg;
        draw();
      },
    };
    wheelInstances.push(api);
    return api;
  }

  // ---------- Picker (Village + Big Wheel of the Year) ----------
  // A star on the months whose friend lives on the island already
  function doneMonthsSet() {
    const lv = M.world ? M.world.levels('calendar') : {};
    return new Set(M.world ? M.world.def('calendar').own.MONTHS.filter((x) => lv[x.id]).map((x) => x.month) : []);
  }

  function updateVillageAndTheme(m) {
    pageM = ((m % 12) + 12) % 12;
    const season = D.MONTH_SEASON[pageM];
    document.body.classList.remove(...D.SEASONS);
    document.body.classList.add(season);
    M.music.play(season);
    const vm = D.VILLAGE_MONTHS[pageM];
    $('village-bg').innerHTML = A.villageSVG(pageM, { stage: 5, feast: false, gold: false });
    $('village-month').textContent = `${C.cap(C.monthName(pageM, M.lang))} ${YEAR}`;
    $('village-feast').textContent = `${vm.icon} ${M.t(vm.title)}`;
    drawFull();
  }

  function setMonth(m) {
    updateVillageAndTheme(m);
    if (pickerWheel) pickerWheel.set(pageM, false);
  }

  function renderTodayPill() {
    const l = M.lang;
    const shortDate = `${TODAY.getDate()} ${D.MONTHS_SHORT[l][TODAY.getMonth()]}`;
    const cd = FEAST_INFO.todayFeast
      ? C.todayFeastLine(FEAST_INFO.todayFeast, l)
      : C.countdownLine(FEAST_INFO, l);
    $('today-pill').textContent = `📅 ${shortDate} · ${cd}`;
  }

  const pickerWheel = mountWheel($('year-wheel'), {
    count: 12,
    selected: pageM,
    nowM: TODAY.getMonth(),
    doneSet: doneMonthsSet,
    onChange: (m) => updateVillageAndTheme(m),
  });
  $('wheel-prev').addEventListener('click', () => pickerWheel.step(-1));
  $('wheel-next').addEventListener('click', () => pickerWheel.step(1));
  $('today-pill').addEventListener('click', () => { M.sounds.pop(); showTear(false); });

  // ---------- Play Wheel (switches seamlessly between 12-month wheel AND 4-season wheel!) ----------
  let playWheelMode = 'month';
  const playWheel = mountWheel($('play-wheel'), {
    count: 12,
    mode: 'month',
    selected: 0,
    hideIcons: false,
    locked: () => busy || round.busy,
    onChange: (idx) => {
      if (q && q.kind === 'wheel-season') {
        const s = D.SEASONS[idx % 4];
        $('pw-label').textContent = `${D.SEASON_ICON[s]} ${C.cap(D.SEASON_NAME[s][M.lang])}`;
        renderPlayVillage(Math.max(4, done), SEASON_VILLAGE_M[s], s);
      } else {
        $('pw-label').textContent = C.cap(C.monthName(idx % 12, M.lang));
      }
    },
  });
  $('pw-prev').addEventListener('click', () => { if (!busy && !round.busy) playWheel.step(-1); });
  $('pw-next').addEventListener('click', () => { if (!busy && !round.busy) playWheel.step(1); });

  // ---------- Timer management ----------
  let timers = [];
  function scheduleTimer(fn, ms) {
    const id = setTimeout(() => { timers = timers.filter((t) => t !== id); fn(); }, ms);
    timers.push(id);
    return id;
  }
  function clearTimers() { timers.forEach((id) => clearTimeout(id)); timers = []; }

  // ---------- Living Progressive Play Village (builds across 6 right answers + neighbour reacts!) ----------
  function renderPlayVillage(stage, overrideMonth, seasonLabel, reactStep) {
    if (firstVisit) stage = Math.ceil(stage * 1.5);   // four goes build the six stages
    const m = typeof overrideMonth === 'number' ? overrideMonth : pageM;
    const vm = D.VILLAGE_MONTHS[m];
    const st = Math.max(0, Math.min(6, stage));
    const box = $('play-village');
    const isTall = !!(box && box.clientHeight > 155);
    $('play-village-art').innerHTML = A.villageSVG(m, { stage: st, feast: st >= 6, gold: false, tall: isTall, react: reactStep || 0 });
    $('play-village-tag').textContent = seasonLabel
      ? `${D.SEASON_ICON[seasonLabel]} ${C.cap(D.SEASON_NAME[seasonLabel][M.lang])}`
      : `${vm.icon} ${C.cap(C.monthName(m, M.lang))} · ${st}/${C.ROUND}`;
  }
  $('play-village').addEventListener('click', () => {
    playFeastChime();
    const el = $('play-village');
    el.classList.remove('stage-pop'); void el.offsetWidth; el.classList.add('stage-pop');
  });

  // ---------- Round Engine ----------
  let level = 1, done = 0, q = null, queue = [], busy = false, finished = false, greeted = false;
  let inputLockUntil = 0;
  let lastKeys = [];
  let qMissed = false;
  let frogAt = null, frogTrail = new Set(), splashDay = null;
  let orderPicked = [];

  const round = M.round({
    heartsEl: $('hearts'),
    onOut: () => start(level),
  });

  function start(lvl) {
    clearTimers();
    stopWheels();
    level = lvl;
    done = 0;
    busy = false;
    finished = false;
    winAwarded = false;
    savedWin = null;
    weakMap = C.readWeak();
    queue = firstVisit ? firstQueue() : C.buildRound(level, YEAR, pageM, TODAY, { greeted, weak: weakMap, avoidKeys: lastKeys });
    if (queue[0] && queue[0].skill === 'today') greeted = true;
    lastKeys = queue.map((x) => x.key);
    round.start();
    $('tear').hidden = true;
    $('levels').hidden = true;
    $('finale').hidden = true;
    $('win').hidden = true;
    $('play').hidden = false;
    $('progress').innerHTML = '<span></span>'.repeat(queue.length);
    next();
  }

  function next() {
    q = queue[done];
    if (!q) { openFinale(); return; }
    busy = false;
    qMissed = false;
    inputLockUntil = Date.now() + 220;
    frogAt = q.mark || null;
    frogTrail = new Set();
    splashDay = null;
    orderPicked = [];
    renderPlayVillage(done);
    renderMission(true);
  }

  function say(line, speak) {
    $('mission').textContent = line;
    if (speak) M.speak(M.spoken(line), M.lang);
  }

  function renderCalendarGrid() {
    $('cal-box').classList.toggle('pond-mode', !!q.frog);
    $('cal-title').textContent = `${C.cap(C.monthName(pageM, M.lang))} ${YEAR}`;
    $('dow').innerHTML = D.DOW[M.lang].map((d, i) => `<span class="${i > 4 ? 'we' : ''}">${d}</span>`).join('');
    const evs = C.eventsIn(YEAR, pageM);
    const nDays = C.daysIn(YEAR, pageM);
    const tDays = C.tail(YEAR, pageM);
    const cells = [];
    for (let i = 0; i < C.firstDow(YEAR, pageM); i++) cells.push('<span class="cell off"></span>');
    for (let d = 1; d <= nDays; d++) {
      const ev = evs.find((e) => e.d === d);
      const isWe = C.dowOf(YEAR, pageM, d) > 4;
      const isMark = q.mark === d;
      const isTarget = q.target === d;
      const isHopped = frogTrail.has(d);
      const hasFrog = q.frog && frogAt === d;
      const hasSplash = q.frog && splashDay === d;
      const badge = isTarget && !ev ? '🚩' : ev ? ev.e : '';
      cells.push(`<button type="button" class="cell${isWe ? ' we' : ''}${isMark ? ' mark' : ''}${isTarget ? ' target-day' : ''}${isHopped ? ' hopped' : ''}" data-id="d${d}" data-day="${d}">${d}${badge ? `<i>${badge}</i>` : ''}${hasSplash ? '<span class="splash-ring" aria-hidden="true"></span>' : ''}${hasFrog ? `<span class="frog-wrap" aria-hidden="true">${A.frogSVG()}</span>` : ''}</button>`);
    }
    for (let d = 1; d <= tDays; d++) {
      const dd = nDays + d;
      const hasFrog = q.frog && frogAt === dd;
      const hasSplash = q.frog && splashDay === dd;
      cells.push(q.next
        ? `<button type="button" class="cell other" data-id="n${d}" data-day="${dd}">${d}${hasSplash ? '<span class="splash-ring" aria-hidden="true"></span>' : ''}${hasFrog ? `<span class="frog-wrap" aria-hidden="true">${A.frogSVG()}</span>` : ''}</button>`
        : '<span class="cell off"></span>');
    }
    const g = $('grid');
    g.innerHTML = cells.join('');
    g.className = 'grid'
      + (q.kind === 'grid' ? ' live' : '')
      + (q.kind === 'frog-count' ? ' frog-hop' : '')
      + (cells.length > 35 ? ' six' : '');
    $('frog-tip').hidden = q.kind !== 'frog-count';
    $('frog-tip').textContent = `🐸 ${M.t(TEXT.frogTip)}`;
  }

  function renderPlanner() {
    $('planner-title').textContent = `🚂 ${M.t(TEXT.plannerTitle)}`;
    $('planner-grid').innerHTML = q.week.map((actId, i) => {
      const act = actId ? D.PLANNER_ACTIVITIES[actId] : null;
      const isWe = i > 4;
      const tag = q.plannerTap ? 'button type="button"' : 'div';
      const endTag = q.plannerTap ? 'button' : 'div';
      return `<${tag} class="train-car${isWe ? ' we' : ''}${q.plannerTap ? ' tap-live' : ''}" data-id="${i}">
        <span class="train-day">${C.cap(C.dayName(i, M.lang))}</span>
        <span class="train-win">${A.activitySVG(actId)}</span>
        <span class="train-lbl">${act ? C.cap(act.name[M.lang]) : '💤'}</span>
      </${endTag}>`;
    }).join('');
  }

  function renderOrder() {
    $('clothesline-stage').classList.remove('blowing');
    const cardById = Object.fromEntries(q.cards.map((c) => [c.id, c]));
    $('order-slots').innerHTML = [0, 1, 2].map((idx) => {
      const cid = orderPicked[idx];
      const card = cid ? cardById[cid] : null;
      return `<button type="button" class="order-slot${card ? ' filled' : ''}" data-slot="${idx}">
        <span class="slot-ord">${D.ORD_SHORT[M.lang][idx]}</span>
        ${card ? `<span class="order-ico">${card.icon}</span><span class="order-lbl">${card.label(M.lang)}</span>` : '<span class="order-lbl">?</span>'}
      </button>`;
    }).join('');
    $('order-bank').innerHTML = q.cards.map((c) => {
      const used = orderPicked.includes(c.id);
      return `<button type="button" class="order-card${used ? ' used' : ''}" data-cid="${c.id}">
        <span class="order-ico">${c.icon}</span>
        <span class="order-lbl">${c.label(M.lang)}</span>
      </button>`;
    }).join('');
    const chk = $('order-check');
    chk.textContent = `✅ ${M.t(TEXT.check)}`;
    chk.disabled = orderPicked.length < 3 || busy;
  }

  function renderWheelPlay(resetPos) {
    if (q.kind === 'wheel-season') {
      const startIdx = D.SEASONS.indexOf(q.startSeason);
      if (resetPos || playWheelMode !== 'season') {
        playWheelMode = 'season';
        playWheel.reconfigure({ count: 4, mode: 'season', selected: startIdx, hideIcons: false });
      } else {
        playWheel.redraw();
      }
      const s = D.SEASONS[playWheel.get() % 4];
      $('pw-label').className = 'wheel-play-label';
      $('pw-label').textContent = `${D.SEASON_ICON[s]} ${C.cap(D.SEASON_NAME[s][M.lang])}`;
      renderPlayVillage(Math.max(4, done), SEASON_VILLAGE_M[s], s);
    } else {
      if (resetPos || playWheelMode !== 'month') {
        playWheelMode = 'month';
        playWheel.reconfigure({ count: 12, mode: 'month', selected: q.startM, hideIcons: !!q.hideIcons });
      } else {
        playWheel.redraw();
      }
      $('pw-label').className = 'wheel-play-label';
      $('pw-label').textContent = C.cap(C.monthName(playWheel.get() % 12, M.lang));
    }
    $('wheel-check').textContent = `✅ ${M.t(TEXT.check)}`;
    $('wheel-check').disabled = busy;
  }

  function renderMonthCard() {
    const m = q.monthIdx;
    $('mc-full').innerHTML = A.fullSVG(D.MONTHS_SHORT[M.lang][m], { month: m });
    $('mc-name').textContent = `${D.VILLAGE_MONTHS[m].icon} ${C.cap(C.monthName(m, M.lang))}`;
    $('mc-year').textContent = String(YEAR);
  }

  function renderMission(speak) {
    if (!q) return;
    say(q.text(M.lang), speak);
    const showCal = q.kind === 'grid' || q.kind === 'opts' || q.kind === 'frog-count';
    const showWheel = q.kind === 'wheel' || q.kind === 'wheel-season';
    $('cal-box').hidden = !showCal;
    $('planner-box').hidden = q.kind !== 'planner';
    $('order-box').hidden = q.kind !== 'order';
    $('wheel-play-box').hidden = !showWheel;
    $('month-card-box').hidden = q.kind !== 'month-card';

    if (q.kind === 'train') renderTrain();
    if (showCal) renderCalendarGrid();
    if (q.kind === 'planner') renderPlanner();
    if (q.kind === 'order') renderOrder();
    if (showWheel) renderWheelPlay(speak);
    if (q.kind === 'month-card') renderMonthCard();

    const hasOpts = Array.isArray(q.ids) && q.ids.length > 0 && !q.plannerTap;
    $('opts').innerHTML = hasOpts
      ? q.ids.map((id) => `<button type="button" data-id="${id}">${q.label(id, M.lang)}</button>`).join('')
      : '';
    $('opts').className = 'opts n' + (hasOpts ? q.ids.length : 0);
    if (q.kind !== 'wheel-season') renderPlayVillage(done);
  }

  $('bubble').addEventListener('click', () => {
    if (q && !busy) say(q.text(M.lang), true);
  });

  // Animated frog hop with water splash across lily pads
  function animateFrogHop(fromDay, toDay, onDone) {
    if (!fromDay || !toDay || M.calm) {
      frogAt = toDay;
      splashDay = toDay;
      renderCalendarGrid();
      if (onDone) onDone();
      return;
    }
    const steps = [];
    let cur = fromDay;
    const dir = toDay > fromDay ? 1 : -1;
    while (Math.abs(toDay - cur) >= 7) { cur += dir * 7; steps.push(cur); }
    while (cur !== toDay) { cur += dir; steps.push(cur); }
    if (!steps.length) { if (onDone) onDone(); return; }
    steps.forEach((stepDay, idx) => {
      scheduleTimer(() => {
        frogAt = stepDay;
        splashDay = stepDay;
        frogTrail.add(stepDay);
        playSplashSound();
        renderCalendarGrid();
        if (idx === steps.length - 1) {
          const destEl = $('grid').querySelector(`[data-day="${toDay}"]`);
          if (destEl) destEl.classList.add('ok');
          if (onDone) onDone();
        }
      }, idx * 155);
    });
  }

  // ---------- Answer checking + progressive village build ----------
  function handleRight(el) {
    if (!qMissed && q.skill && q.skill !== 'today') {
      weakMap = C.recordWeakRight(weakMap, q.skill);
      C.saveWeak(weakMap);
    }
    if (el) el.classList.add('ok');
    M.sounds.match();
    say(M.t(pick(SAY.yes)));
    const slot = $('progress').children[done];
    const fromEl = el || $('bubble');
    const vm = D.VILLAGE_MONTHS[pageM];
    // Fly a festive piece right into the living village so a neighbour reacts and builds the feast!
    M.fly(fromEl, $('play-village'), { html: vm.icon, size: 30, scale: 0.7, spin: 180, ms: 520 }).then(() => {
      if (slot) slot.classList.add('full');
      renderPlayVillage(done + 1, undefined, undefined, done + 1);
    });
    scheduleTimer(advance, firstVisit && M.calm ? 250 : 1020);
  }

  function handleWrong(el, onReveal) {
    qMissed = true;
    if (q.skill && q.skill !== 'today') {
      weakMap = C.recordWeakMiss(weakMap, q.skill);
      C.saveWeak(weakMap);
    }
    if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    say(M.t(pick(SAY.no)));
    round.wrong(q.key).then(({ reveal }) => {
      if (!q || $('play').hidden) return;
      if (!reveal) {
        busy = false;
        inputLockUntil = Date.now() + 180;
        if (q.kind === 'order') renderOrder();
        if (q.kind === 'wheel' || q.kind === 'wheel-season') $('wheel-check').disabled = false;
        say(q.text(M.lang));
        return;
      }
      onReveal();
      say(M.t(TEXT.reveal), true);
      scheduleTimer(advance, 2200);
    });
  }

  function answerSimple(el, id) {
    if (busy || !q || round.busy || Date.now() < inputLockUntil) return;
    busy = true;
    const isRight = q.right.map(String).includes(String(id));
    if (isRight) {
      if (q.kind === 'grid' && q.frog && q.mark) {
        const targetDay = +(el.dataset.day || 0);
        animateFrogHop(q.mark, targetDay, () => handleRight($('grid').querySelector(`[data-day="${targetDay}"]`) || el));
        return;
      }
      handleRight(el);
      return;
    }
    handleWrong(el, () => {
      if (q.kind === 'grid' && q.frog && q.mark) {
        const rightBtn = $('grid').querySelector(`[data-id="${q.right[0]}"]`);
        const rightDay = rightBtn ? +rightBtn.dataset.day : null;
        if (rightDay) {
          animateFrogHop(q.mark, rightDay, () => {
            const b = $('grid').querySelector(`[data-id="${q.right[0]}"]`);
            if (b) b.classList.add('reveal');
          });
          return;
        }
      }
      document.querySelectorAll('#grid [data-id], #opts [data-id], #planner-grid [data-id]').forEach((x) => {
        if (q.right.map(String).includes(x.dataset.id)) x.classList.add('reveal');
      });
    });
  }

  $('grid').addEventListener('click', (e) => {
    const b = e.target.closest('button.cell');
    if (!b || !q) return;
    if (q.kind === 'frog-count') {
      if (busy || round.busy) return;
      const d = +b.dataset.day;
      if (d === q.mark) {
        frogAt = q.mark;
        frogTrail = new Set();
        splashDay = null;
        M.sounds.pop();
      } else {
        frogAt = d;
        splashDay = d;
        frogTrail.add(d);
        playSplashSound();
      }
      renderCalendarGrid();
      return;
    }
    if (q.kind === 'grid') answerSimple(b, b.dataset.id);
  });

  $('opts').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) answerSimple(b, b.dataset.id);
  });

  $('planner-grid').addEventListener('click', (e) => {
    const b = e.target.closest('button.train-car');
    if (b && q && q.kind === 'planner' && q.plannerTap) answerSimple(b, b.dataset.id);
  });

  // Clothesline Order interactions
  $('order-bank').addEventListener('click', (e) => {
    if (busy || !q || q.kind !== 'order' || round.busy) return;
    const b = e.target.closest('button.order-card');
    if (!b || orderPicked.length >= 3) return;
    const cid = b.dataset.cid;
    if (orderPicked.includes(cid)) return;
    orderPicked.push(cid);
    M.sounds.pop();
    renderOrder();
  });
  $('order-slots').addEventListener('click', (e) => {
    if (busy || !q || q.kind !== 'order' || round.busy) return;
    const b = e.target.closest('button.order-slot');
    if (!b) return;
    const idx = +b.dataset.slot;
    if (!orderPicked[idx]) return;
    orderPicked.splice(idx, 1);
    M.sounds.pop();
    renderOrder();
  });
  $('order-check').addEventListener('click', () => {
    if (busy || !q || q.kind !== 'order' || round.busy || orderPicked.length < 3 || Date.now() < inputLockUntil) return;
    busy = true;
    $('order-check').disabled = true;
    const ok = q.right.every((id, i) => orderPicked[i] === id);
    if (ok) {
      $('order-slots').querySelectorAll('.order-slot').forEach((s) => s.classList.add('ok'));
      // Wind blows across the clothesline!
      $('clothesline-stage').classList.add('blowing');
      if (M.sounds.whoosh) M.sounds.whoosh();
      handleRight($('order-check'));
    } else {
      handleWrong($('order-slots'), () => {
        orderPicked = q.right.slice();
        renderOrder();
        $('order-slots').querySelectorAll('.order-slot').forEach((s) => s.classList.add('reveal'));
      });
    }
  });

  // Wheel play submit (12-month wheel OR 4-season wheel)
  $('wheel-check').addEventListener('click', () => {
    if (busy || !q || (q.kind !== 'wheel' && q.kind !== 'wheel-season') || round.busy || Date.now() < inputLockUntil) return;
    busy = true;
    $('wheel-check').disabled = true;
    playWheel.stop();
    if (q.kind === 'wheel-season') {
      const chosenS = D.SEASONS[playWheel.get()];
      if (q.right.includes(chosenS)) {
        $('pw-label').classList.add('ok');
        handleRight($('wheel-check'));
      } else {
        handleWrong($('pw-label'), () => {
          const rightIdx = D.SEASONS.indexOf(q.right[0]);
          playWheel.set(rightIdx, false);
          const s = q.right[0];
          $('pw-label').textContent = `${D.SEASON_ICON[s]} ${C.cap(D.SEASON_NAME[s][M.lang])}`;
          $('pw-label').classList.add('reveal');
          renderPlayVillage(Math.max(4, done), SEASON_VILLAGE_M[s]);
        });
      }
      return;
    }
    const chosen = playWheel.get();
    if (q.right.includes(chosen)) {
      $('pw-label').classList.add('ok');
      handleRight($('wheel-check'));
    } else {
      handleWrong($('pw-label'), () => {
        playWheel.set(q.right[0], false);
        $('pw-label').textContent = C.cap(C.monthName(q.right[0], M.lang));
        $('pw-label').classList.add('reveal');
      });
    }
  });

  function advance() {
    const slot = $('progress').children[done];
    if (slot) slot.classList.add('full');
    done++;
    renderPlayVillage(done);
    if (done >= C.ROUND) openFinale(); else next();
  }

  // ---------- The first round: tear yesterday off, and the days get on the week train ----------
  // Five carriages: yesterday, today and three days she finds. trip.on: how many are full. After "no hearts left", the train of the days that follow.
  let trip = null;
  const dayOf = (i) => (trip.from + i) % 7;
  const car = (i) => $('week-train').querySelectorAll('.train-car')[i];

  function firstQueue() {
    const real = !trip;
    trip = { from: real ? (YEST.getDay() + 6) % 7 : dayOf(3), real, on: real ? 0 : 2, acts: M.shuffle(['swim', 'music', 'bike', 'football', 'picnic', 'bake', 'park']) };
    const days = [2, 3, 4].map((n) => ({
      kind: 'train', key: `train:${dayOf(n)}`, n, right: dayOf(n),
      pads: M.shuffle([n, ...M.shuffle([3, 4, 5, 6].filter((i) => i > n)).slice(0, 2)].map(dayOf)),   // never a day that is on the train already
      text: (l) => (real && n === 2 ? FIRST.tomorrow : FIRST.after[dayOf(n - 1)])[l],
    }));
    return real ? [{ kind: 'train', key: 'tear', n: 0, text: (l) => (tornDone ? FIRST.today[dayOf(1)] : TEXT.tearAsk)[l] }, ...days] : days;
  }

  const dayTag = (d) => C.cap(C.dayName(d, M.lang));
  function renderCars() {
    const { on, real, acts } = trip;
    $('cars').innerHTML = `<span class="engine">${A.engineSVG()}</span>` + [0, 1, 2, 3, 4].map((i) => `<span class="train-car${i >= on ? ' empty' + (i === q.n && on === i ? ' waits' : '') : dayOf(i) > 4 ? ' we' : ''}">
      <span class="train-day">${i < on ? dayTag(dayOf(i)) : '?'}</span>
      <span class="train-win">${i < on ? A.activitySVG(real && !i ? null : acts[i]) : ''}</span>
      <span class="train-lbl">${real && FIRST.near[i] ? M.t(FIRST.near[i]) : ''}</span></span>`).join('') + '<span class="train-car last">🎁</span>';
  }

  function renderTrain() {
    const pads = $('day-pads');
    pads.hidden = $('week-train').hidden = false;
    renderCars();
    $('cars').style.setProperty('--at', Math.max(0, q.n - 2));
    if (q.key === 'tear') {
      pads.append(document.querySelector('.pad-stage'));
      $('yest-sheet').classList.toggle('first-touch', !tornDone);
      return;
    }
    $('tear').append(document.querySelector('.pad-stage'));   // back to its own screen: a change of language writes on it
    pads.innerHTML = q.pads.map((d) => `<div class="pad-frame"><div class="pad-rings" aria-hidden="true"><span></span><span></span></div>
      <button type="button" class="sheet yest-sheet${d === q.right && trip.on > q.n ? ' gone' : ''}" data-id="${d}"><span class="perf" aria-hidden="true"></span><span class="sheet-head"></span>
      <span class="sheet-body"><span class="sheet-dow">${dayTag(d)}</span>${A.FACE}</span></button></div>`).join('');
    pads.querySelectorAll('.sheet').forEach((el) => tearable(el, () => busy || round.busy || Date.now() < inputLockUntil, () => tearDay(el)));
  }

  // A page flies to its carriage
  function toCar(el, i) {
    playTearSound();
    const flight = M.fly(el, car(i), { scale: 0.5, lift: 30, spin: -14, ms: 620 });
    el.classList.add('gone');
    el.style.transform = '';
    return flight;
  }
  function getsOn(i) {
    trip.on = i + 1;
    renderCars();
    car(i).classList.add('stage-pop');
  }

  function firstTear() {
    busy = true;
    $('yest-sheet').classList.remove('first-touch');
    $('today-sheet').classList.add('pop-today');
    toCar($('yest-sheet'), 0).then(() => getsOn(0));
    say(q.text(M.lang));
    Promise.all([
      new Promise((r) => M.speak(M.spoken(q.text(M.lang)), M.lang, { onend: r })),
      new Promise((r) => scheduleTimer(r, M.calm ? 200 : 1900)),   // she sees today's page before it goes
    ]).then(() => toCar($('today-sheet'), 1)).then(() => {
      getsOn(1);
      M.sounds.match();
      scheduleTimer(advance, M.calm ? 100 : 700);
    });
  }

  function tearDay(el) {
    busy = true;
    const { n } = q;
    toCar(el, n).then(() => {
      if (+el.dataset.id === q.right) { getsOn(n); handleRight(car(n)); return; }
      // not its carriage: the page hops back to its pad
      const a = car(n).getBoundingClientRect(), b = el.getBoundingClientRect();
      el.classList.remove('gone');
      if (!M.calm) el.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(.5) rotate(-14deg)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3, 1.3, .6, 1)' });
      handleWrong(car(n), () => toCar($('day-pads').querySelector(`[data-id="${q.right}"]`), n).then(() => { getsOn(n); car(n).classList.add('ok'); }));
    });
  }

  // The train whistles, goes off and comes round with all its days in order, and with a present in the last carriage
  function trainLeaves() {
    const cars = $('cars'), wide = $('week-train').clientWidth;
    const go = (from, to, ms, easing) => cars.animate([{ transform: from }, { transform: `translateX(${to}px)` }], { duration: M.calm ? 0 : ms, easing, fill: 'forwards' });
    $('day-pads').hidden = true;
    renderPlayVillage(4);
    say(M.t(FIRST.gift), true);
    [740, 932].forEach((hz) => { M.world.note(hz, 0, 0.22, 'triangle', 0.12); M.world.note(hz, 0.3, 0.6, 'triangle', 0.12); });
    go(getComputedStyle(cars).transform, -cars.offsetWidth, 900, 'ease-in');
    scheduleTimer(() => {
      chug(10);
      cars.classList.add('round');
      const gift = cars.lastElementChild;
      go(`translateX(${wide}px)`, wide / 2 - gift.offsetLeft - gift.offsetWidth / 2, 3700, 'cubic-bezier(.3, .3, .4, 1)');
    }, M.calm ? 0 : 950);
    scheduleTimer(showWinBox, M.calm ? 250 : 5300);
  }
  function chug(n) {
    for (let i = 0; i < n; i++) M.world.note(i % 2 ? 105 : 130, i * 0.3, 0.09, 'sawtooth', 0.05, 60);
  }

  // ---------- Full-Screen Interactive Feast Finale -> Stars & Stickers Box ----------
  let finaleAutoId = 0;
  let winAwarded = false;
  let savedWin = null;

  function spawnFinaleBurst(x, y) {
    const box = $('finale-bursts');
    const emojis = FINALE_BURSTS[pageM] || FINALE_BURSTS[0];
    const count = M.calm ? 3 : 8;
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      sp.className = 'f-burst';
      sp.textContent = emojis[i % emojis.length];
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = 42 + Math.random() * 68;
      sp.style.left = `${x}px`;
      sp.style.top = `${y}px`;
      sp.style.setProperty('--dx', `${(Math.cos(ang) * dist).toFixed(0)}px`);
      sp.style.setProperty('--dy', `${(Math.sin(ang) * dist - 26).toFixed(0)}px`);
      sp.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 90)}deg`);
      box.appendChild(sp);
      setTimeout(() => sp.remove(), 920);
    }
  }

  function openFinale() {
    if (finished) return;
    finished = true;
    clearTimers();
    stopWheels();
    // Award & save island parcel ONCE right at round completion, before any animation!
    const stars = round.stars();
    const isGold = stars === 3;
    if (!winAwarded && M.world) M.world.win('calendar', stars);
    winAwarded = true;
    savedWin = { stars, isGold };
    if (firstVisit) { trainLeaves(); return; }

    const vm = D.VILLAGE_MONTHS[pageM];
    $('tear').hidden = true;
    $('levels').hidden = true;
    $('play').hidden = true;
    $('win').hidden = true;
    $('finale').hidden = false;
    $('finale-stage').classList.toggle('gold', isGold);
    $('finale-art').innerHTML = F.finaleSVG(pageM, { gold: isGold, lang: M.lang });
    $('finale-caption').textContent = `${vm.icon} ${M.t(vm.celebrate)}`;
    $('finale-tap-hint').textContent = `👆 ${M.t(TEXT.finaleTap)}`;
    $('finale-go').textContent = `⭐ ${M.t(TEXT.finaleGo)}`;
    $('finale-go').hidden = true;
    drawFull();

    M.sounds.win();
    M.speak(M.spoken(M.t(vm.celebrate)), M.lang);

    // Reveal the "See the stars!" button cleanly after 1.5s (anti-accidental-skip)
    scheduleTimer(() => { $('finale-go').hidden = false; }, M.calm ? 200 : 1500);

    // Auto-advance after 8.8s so both acts / second beat play out fully (resets on every tap!)
    resetFinaleAuto();
  }

  function resetFinaleAuto() {
    if (finaleAutoId) clearTimeout(finaleAutoId);
    finaleAutoId = setTimeout(() => {
      finaleAutoId = 0;
      if (!$('finale').hidden) showWinBox();
    }, 8800);
  }

  function playDrumSound() {
    const ac = getAudio();
    if (!ac) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, t0);
    osc.frequency.exponentialRampToValueAtTime(52, t0 + 0.16);
    g.gain.setValueAtTime(0.32, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
    osc.connect(g).connect(ac.destination);
    osc.start(t0); osc.stop(t0 + 0.2);
  }

  function reactFinaleActor(actorEl) {
    const id = actorEl.dataset.actor || '';
    const cls = /drummer|harlequin|guitarist|tree|star/.test(id) ? 'react-spin'
      : /foguero|cauldron|brazier|rockets|bonfire|melon|cone|panades|poppies|crib/.test(id) ? 'react-pop'
      : 'react-jump';
    actorEl.classList.remove('react-jump', 'react-spin', 'react-pop');
    void actorEl.getBoundingClientRect();
    actorEl.classList.add(cls);
    setTimeout(() => actorEl.classList.remove(cls), 580);
    if (/drummer|treader/.test(id)) playDrumSound();
    else if (/swimmer|sailor/.test(id)) playSplashSound();
    else if (/rockets|bonfire|foguero/.test(id)) { M.sounds.whoosh(); playFeastChime(); }
    else if (/full|dragon|dimoni|baker|cook|lifted/.test(id)) M.sounds.boing();
    else playFeastChime();
  }

  $('finale-stage').addEventListener('pointerdown', (e) => {
    const r = $('finale-stage').getBoundingClientRect();
    const actorEl = e.target.closest('.fin-actor');
    if (actorEl) reactFinaleActor(actorEl);
    else playFeastChime();
    spawnFinaleBurst(e.clientX - r.left, e.clientY - r.top);
    resetFinaleAuto();
  });

  $('finale-go').addEventListener('click', () => {
    if (finaleAutoId) { clearTimeout(finaleAutoId); finaleAutoId = 0; }
    M.sounds.pop();
    showWinBox();
  });

  function showWinBox() {
    if (finaleAutoId) { clearTimeout(finaleAutoId); finaleAutoId = 0; }
    const { stars, isGold } = savedWin || { stars: round.stars(), isGold: round.stars() === 3 };
    const vm = D.VILLAGE_MONTHS[pageM];
    $('finale').hidden = true;
    $('win-village').innerHTML = A.villageSVG(pageM, { stage: 6, feast: true, gold: isGold });
    $('win-feast-line').textContent = `${vm.icon} ${M.t(vm.celebrate)}`;
    $('win-stars').innerHTML = M.starsHTML(stars);
    if (M.world) M.world.gift($('world-gift'), 'calendar');
    $('win').hidden = false;
    M.confetti(['📅', vm.icon, '🎁', '⭐']);
    if (firstVisit) M.sounds.win(); else M.speak(M.spoken(M.t(TEXT.win)), M.lang);
  }

  function showLevels() {
    clearTimers();
    stopWheels();
    if (finaleAutoId) { clearTimeout(finaleAutoId); finaleAutoId = 0; }
    busy = false;
    winAwarded = false;
    $('tear').hidden = true;
    $('play').hidden = true;
    $('finale').hidden = true;
    $('win').hidden = true;
    $('levels').hidden = false;
    if (M.world) M.world.shadow($('world-shadow'), 'calendar');
    renderTodayPill();
    updateVillageAndTheme(pageM);
    pickerWheel.redraw();
  }

  document.querySelectorAll('.level').forEach((b) => b.addEventListener('click', () => {
    if (!$('levels').hidden) { winAwarded = false; M.sounds.pop(); start(+b.dataset.level); }
  }));
  $('again').addEventListener('click', () => { winAwarded = false; M.sounds.pop(); start(level); });
  $('other').addEventListener('click', () => { M.sounds.pop(); showLevels(); });
  $('back').addEventListener('click', () => { M.sounds.pop(); showLevels(); });

  // ---------- Language sync ----------
  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
    [1, 2, 3, 4, 5].forEach((i) => {
      $(`l${i}-name`).textContent = M.t(TEXT['l' + i]);
      $(`l${i}-sub`).textContent = M.t(TEXT[`l${i}s`]);
    });
    $('win-text').textContent = M.t(firstVisit ? FIRST.gift : TEXT.win);
    drawFull();
    renderTearTexts();
    renderTodayPill();
    updateVillageAndTheme(pageM);
    pickerWheel.redraw();
    if (q && !$('play').hidden) {
      renderPlayVillage(done);
      renderMission(false);
    }
    if (firstVisit && finished) say(M.t(FIRST.gift));
    if (!$('finale').hidden) {
      const vm = D.VILLAGE_MONTHS[pageM];
      $('finale-art').innerHTML = F.finaleSVG(pageM, { gold: !!(savedWin && savedWin.isGold), lang: M.lang });
      $('finale-caption').textContent = `${vm.icon} ${M.t(vm.celebrate)}`;
      $('finale-tap-hint').textContent = `👆 ${M.t(TEXT.finaleTap)}`;
      $('finale-go').textContent = `⭐ ${M.t(TEXT.finaleGo)}`;
    }
    if (!$('win').hidden) {
      const vm = D.VILLAGE_MONTHS[pageM];
      $('win-feast-line').textContent = `${vm.icon} ${M.t(vm.celebrate)}`;
    }
  }

  M.mountControls($('controls'));
  M.onLang(renderText);
  M.music.button($('music-levels'));

  // ---------- Initial screen ----------
  const forceTear = params.get('tear');
  const alreadyTorn = M.store.get(C.TORN_KEY, '') === TODAY_ISO;
  renderText();
  if (firstVisit) start(1);
  else if (forceTear === '1' || (forceTear !== '0' && !alreadyTorn)) showTear(false);
  else showLevels();

  // ---------- Test & playtest hook ----------
  window.__calendar = () => ({
    q, queue, level, done, busy, finished, pageM, YEAR, TODAY, TODAY_ISO, YEST, FEAST_INFO,
    tornDone, weakMap, orderPicked, frogAt,
    setMonth, showTear, showLevels, start, completeTear, openFinale, showWinBox,
    show: (m) => { q = m; busy = false; inputLockUntil = 0; orderPicked = []; frogAt = m.mark || null; frogTrail = new Set(); splashDay = null; renderMission(false); },
    finish: (skipFinale) => { openFinale(); if (skipFinale) showWinBox(); },
  });
})();

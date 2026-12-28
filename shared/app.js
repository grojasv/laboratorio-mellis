// Shared helpers for the hub and every game: language, sound, mascots.
// Classic script (no modules) so pages also work when opened straight from disk.
// The shared RV Labs parts come from the kit (kit/, vendored from rvlabs-skeleton: never edit it here): every page that
// loads this file loads kit/core.js and the kit modules before it (see docs/DEVELOPMENT.md). This file configures the kit
// once for every page and keeps the lab's own parts.
(function () {
  const VERSION = '1.81.0'; // bump on every release (shown in the hub footer), with CACHE in sw.js
  // The names below come from app.json (node kit/tools/app-json.mjs checks them).
  const ID = 'laboratorio-mellis'; // the repo: intro key, cache name, URL
  const STORE = 'mellis'; // the localStorage prefix: older than the RV Labs standard, kept (moving it would need a migration)
  const NAME = 'Laboratorio Mellis';
  const LANGS = ['ca', 'es', 'en'];
  const MUTE_KEY = 'mellis.muted';
  const gameMatch = location.pathname.match(/\/(?:games|learn)\/([^/]+)\//);
  const gameId = gameMatch ? gameMatch[1] : '';
  // "Reduce motion" on the device: no flying things, no confetti, no buzz
  const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  Kit.config({ id: ID, name: NAME, version: VERSION, prefix: STORE, mascot: () => mascotsSVG('wave') });

  // ---------- A phone on its side (kit/turn.js shows the twins and "turn your phone"): time stands still ----------
  // The clocks of the page, everything that waits, moves or sounds, all stop at the same moment and go on from there when the phone is upright
  // again, so no game has to know. Only a recording is each game's own business: it stops ('kit-turn'). A tablet or a computer keeps the browser's own.
  const turned = () => !!(Kit.turn && Kit.turn.up);
  if (Math.min(screen.width, screen.height) < 600) (() => {
    const w = window, now = performance.now.bind(performance), frame = w.requestAnimationFrame.bind(w), wait = w.setTimeout.bind(w), drop = w.clearTimeout.bind(w);
    const every = w.setInterval.bind(w), media = HTMLMediaElement.prototype, play = media.play, timers = new Map(), playing = new Set(), contexts = new Set();
    let since = 0, lost = 0, id = 1e9, still = [];   // since: when it was turned (0: upright). lost: how long it has been on its side in all
    performance.now = () => (since || now()) - lost;
    w.requestAnimationFrame = (fn) => frame((t) => fn(t - lost));
    const wind = (k, q) => { q.end = now() + q.ms; q.raw = q.again ? every(q.fn, q.ms) : wait(() => { timers.delete(k); q.fn(); }, q.ms); };
    const timer = (again) => (fn, ms, ...args) => { const q = { fn: () => fn(...args), ms: +ms || 0, again }; timers.set(++id, q); if (!since) wind(id, q); return id; };
    w.setTimeout = timer(false);
    w.setInterval = timer(true);
    w.clearTimeout = w.clearInterval = (k) => { const q = timers.get(k); timers.delete(k); drop(q ? q.raw : k); };
    media.play = function () { for (const a of playing) if (a.paused) playing.delete(a); playing.add(this); return since ? Promise.resolve() : play.call(this); };
    for (const name of ['AudioContext', 'webkitAudioContext']) if (w[name]) w[name] = class extends w[name] { constructor(...a) { super(...a); contexts.add(this); } };
    const devices = navigator.mediaDevices, mic = devices && devices.getUserMedia;   // a microphone allowed under the screen is given afterwards
    if (mic) devices.getUserMedia = (what) => mic.call(devices, what).then((s) => new Promise((ok) => w.setTimeout(ok, 0, s)));
    document.addEventListener('kit-turn', ({ detail: { up } }) => {
      if (up) {
        since = now();
        for (const q of timers.values()) { drop(q.raw); if (!q.again) q.ms = Math.max(0, q.end - since); }
        for (const a of playing) if (a.paused) playing.delete(a); else a.pause();
        for (const c of contexts) if (c.state === 'closed') contexts.delete(c); else c.suspend();
        still = document.getAnimations().filter((a) => a.playState === 'running' && !/^::view/.test(a.effect.pseudoElement));
        still.forEach((a) => a.pause());
      } else {
        lost += now() - since;
        since = 0;
        for (const [k, q] of timers) wind(k, q);
        for (const a of playing) play.call(a).catch(() => { /* its page has let it go */ });
        for (const c of contexts) if (c.state === 'suspended') c.resume();
        still.forEach((a) => { if (a.playState === 'paused') a.play(); });
      }
    });
  })();

  function load(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* private mode: ignore */ }
  }
  // JSON storage for the games, with full keys ('mellis.played'); never throws.
  // store.get(key, def) -> saved value, or def when missing/broken; store.set(key, value) -> true when saved
  const store = {
    get(key, def) {
      try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? def : v; } catch (e) { return def; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
    },
  };

  // ---------- Language (Kit.i18n: the saved choice, else the first of CA, ES, EN in the phone's languages, else English) ----------
  // 'mellis.lang' keeps its plain-string value ('ca'), as before the kit: the kit reads it as it is and writes it the same way.
  const kitStore = Kit.store(STORE);
  const L = Kit.i18n({ langs: LANGS, store: { get: (k, d) => kitStore.get(k, d), set: (k, v) => save(`${STORE}.${k}`, v) } });
  const setLang = (next) => L.set(next);
  // t({ca:'…', es:'…', en:'…'}) -> string in the current language
  const t = (texts) => L.t(texts);

  // Screen-reader names in the language in use. The pages write an icon button's aria-label as an English key
  // (aria-label="home"); these say it in CA / ES / EN, at load, after a language switch and on buttons drawn later.
  const A11Y = {
    home: { ca: 'Inici', es: 'Inicio', en: 'Home' }, sound: { ca: 'So', es: 'Sonido', en: 'Sound' },
    music: { ca: 'Música', es: 'Música', en: 'Music' }, back: { ca: 'Enrere', es: 'Atrás', en: 'Back' },
    levels: { ca: 'Nivells', es: 'Niveles', en: 'Levels' }, decks: { ca: 'Baralles', es: 'Barajas', en: 'Decks' },
    listen: { ca: 'Escolta', es: 'Escuchar', en: 'Listen' }, album: { ca: 'Àlbum', es: 'Álbum', en: 'Album' },
    board: { ca: 'Suro', es: 'Corcho', en: 'Board' }, hint: { ca: 'Pista', es: 'Pista', en: 'Hint' },
    pantry: { ca: 'Rebost', es: 'Despensa', en: 'Pantry' }, wardrobe: { ca: 'Armari', es: 'Armario', en: 'Wardrobe' },
    again: { ca: 'Una altra partida', es: 'Otra partida', en: 'Play again' },
    family: { ca: 'Família', es: 'Familia', en: 'Family' }, card: { ca: 'Carta', es: 'Carta', en: 'Card' },
    'caught thieves': { ca: 'Lladres atrapats', es: 'Ladrones atrapados', en: 'Thieves caught' },
    'one player': { ca: 'Una jugadora', es: 'Una jugadora', en: 'One player' },
    'two players': { ca: 'Dues jugadores', es: 'Dos jugadoras', en: 'Two players' },
    'hold to record': { ca: 'Mantén pitjat per gravar', es: 'Mantén pulsado para grabar', en: 'Hold to record' },
  };
  function a11y() {
    document.querySelectorAll('[aria-label]').forEach((el) => {
      const k = el.dataset.a11y || el.getAttribute('aria-label');
      if (!A11Y[k]) return;
      el.dataset.a11y = k;
      const said = t(A11Y[k]);
      if (el.getAttribute('aria-label') !== said) el.setAttribute('aria-label', said);
    });
  }
  L.onChange(a11y);
  document.addEventListener('DOMContentLoaded', () => {
    a11y();
    let queued = false;
    new MutationObserver(() => { if (!queued) { queued = true; Promise.resolve().then(() => { queued = false; a11y(); }); } })
      .observe(document.body, { childList: true, subtree: true });
  });

  // ---------- Sound (synthesized, no files) ----------
  let ctx = null;
  let muted = load(MUTE_KEY) === '1';

  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended' && !turned()) ctx.resume();
    return ctx;
  }
  // iOS only allows audio after a user gesture
  window.addEventListener('pointerdown', audio, { once: true });

  // ---------- The island at rest ----------
  // To move over the island takes all that a tablet has. What is only for later (the offline copy, the voice clips, a new version's reload) waits
  // until nobody has touched it for 8 seconds, never in its first 20, or until she looks at something else. Any other page: at its first idle moment
  const onIsland = /\/world\/(index\.html)?$/.test(location.pathname), waiting = [];
  function whenQuiet(fn) { if (onIsland) waiting.push(fn); else if (window.requestIdleCallback) requestIdleCallback(fn, { timeout: 5000 }); else setTimeout(fn, 0); } // a page that never rests still gets it
  if (onIsland) {
    let last = 12e3; const hand = () => { last = Math.max(last, performance.now()); if (window.Kit && Kit.update) Kit.update.busy(true, 'hand'); };
    ['pointerdown', 'pointerup', 'wheel', 'keydown'].forEach((e) => addEventListener(e, hand, { capture: true, passive: true })); hand();
    setInterval(() => { if (!document.hidden && performance.now() - last < 8000) return; if (waiting.length) waiting.shift()(); else Kit.update.busy(false, 'hand'); }, 1000);
    setTimeout(() => { const AC = window.AudioContext || window.webkitAudioContext; if (!ctx && AC) try { ctx = new AC(); } catch (e) { /* with her first tap, then */ } }, 900);   // behind the clouds: with her first tap it would stop the land
  }

  function tone(freq, start, dur, type, vol, slideTo) {
    const ac = audio();
    if (!ac || muted || turned()) return;
    const t0 = ac.currentTime + start;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.25, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // Knocks on wood: [Hz, when, how loud, how long]. Each one more muffled than the one before (less of the bar's 3.9 partial)
  const wood = (knocks) => knocks.forEach(([f, at, vol, dur = 0.22], i) => { tone(f, at, dur, 'sine', vol); tone(f * 3.9, at, 0.06, 'sine', vol * Math.max(0.05, 0.24 - i * 0.04)); });

  const sounds = {
    pop() { tone(500, 0, 0.12, 'sine', 0.3, 900); },
    flip() { tone(700, 0, 0.08, 'triangle', 0.2, 1100); },
    boing() { tone(220, 0, 0.35, 'sine', 0.3, 520); },
    match() {
      [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.18, 'triangle', 0.25));
    },
    miss() { tone(330, 0, 0.25, 'sine', 0.18, 200); },
    giggle() { [880, 1047, 880, 1175, 988].forEach((f, i) => tone(f, i * 0.07, 0.07, 'sine', 0.2)); },
    // A mistake, in every game and language, with no word: the jingle's wood stumbles down, `match` upside down. The family chose it by ear
    oops() { wood([[587, 0, 0.185], [523, 0.11, 0.17], [392, 0.23, 0.19, 0.4]]); },
    noHearts() { wood([[587, 0, 0.185], [523, 0.11, 0.17], [440, 0.23, 0.17], [392, 0.38, 0.17, 0.28], [330, 0.57, 0.19, 0.55]]); },
    raspberry() { tone(140, 0, 0.45, 'sawtooth', 0.12, 90); },
    sneeze() { tone(600, 0, 0.25, 'sine', 0.12, 900); tone(1400, 0.3, 0.12, 'square', 0.1, 300); },
    cuckoo() { tone(784, 0, 0.22, 'triangle', 0.3); tone(622, 0.28, 0.34, 'triangle', 0.3); },
    tick() { tone(1900, 0, 0.03, 'square', 0.06); },
    win() {
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
        tone(f, i * 0.12, 0.22, 'square', 0.12));
    },
    clink() { tone(2100, 0, 0.09, 'triangle', 0.16); tone(3100, 0.03, 0.12, 'sine', 0.1); },
    whoosh() { tone(300, 0, 0.22, 'sine', 0.08, 900); },
  };
  // A finished game or lesson (and the trophy it brings) is the kit's `win`, which ends on the twins' jingle (below);
  // without kit/sound.js on the page (Ràdio Mellis keeps its own page as it was) the old fanfare plays.
  const oldWin = sounds.win;
  sounds.win = () => { if (!moment('win', { hush: true })) oldWin(); };
  // A right answer (match) or a finished round (win) makes every host on the page dance.
  ['match', 'win'].forEach((name) => {
    const play = sounds[name];
    sounds[name] = () => { play(); hostsDo('m-cheer', 900); };
  });

  // ---------- The twins' sound identity (Kit.sound): their jingle and the shared moments ----------
  // The jingle is in app.json "sound" (two voices in thirds on a xylophone). Moments only: the jingle when the twins are tapped
  // on the hub, `win` at the end of a game or lesson, `notice` when What's new opens or the sound comes back on. Ordinary taps
  // stay silent; the games keep their own effects (right answers, the Mellis rule's stumble, each game's own noises).
  // One mute for everything (🔇 silences the kit's sounds and its vibration too), nothing before the first tap, never over the
  // voice: a line asked for while a kit sound plays waits for it (speak, below), and a moment never starts under a line.
  // One AudioContext: the kit plays through the lab's own (audio()), and the music ducks while a kit sound plays.
  const KS = window.Kit && Kit.sound;
  let unduck = 0;
  if (KS) {
    KS.start({
      muted: () => muted,
      context: () => audio(),
      vibrate: () => !calm && !muted, // the moments buzz on Android, never while muted or with "reduce motion"
      onPlay: (name, ms) => {
        music.duck(true);
        clearTimeout(unduck);
        unduck = setTimeout(() => { if (!speakDone && !pendingLine) music.duck(false); }, ms);
      },
    });
  }
  // moment(name, { hush }) → ms it lasts (0 when nothing played). hush: the moment ends what is being said (a win
  // closes the round; the line that comes with it waits for the sound). Without hush it never starts under a line.
  function moment(name, opts) {
    if (!KS) return 0;
    const o = opts || {};
    if (!o.hush && (speakDone || pendingLine)) return 0;
    if (name === 'win' && KS.left()) KS.stop(); // a win takes over from a jingle still ringing (the twins' many-taps party)
    const ms = KS.play(name, { overSpeech: !!o.hush });
    if (ms && o.hush) hush();
    return ms;
  }


  // ---------- Background music (synthesized loops, no files) ----------
  // M.music.play('spooky' | 'jazz' | 'clock' | 'potion' | 'winter' | 'spring' | 'summer' | 'autumn'); quiet, ducks while a voice speaks, own on/off (🎵).
  const MUSIC_KEY = 'mellis.music';
  const NOTE_IX = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  function freq(n) {
    const m = /^([A-G][b#]?)(\d)$/.exec(n);
    return 440 * Math.pow(2, (NOTE_IX[m[1]] + (+m[2] + 1) * 12 - 69) / 12);
  }
  // A track is [[note | chord[] | null, steps], …]; compiled into events per step.
  function compile(theme) {
    const events = [];
    let total = 0;
    theme.tracks.forEach(({ voice, seq, vol }) => {
      let at = 0;
      seq.forEach(([n, len]) => {
        if (n) (events[at] = events[at] || []).push({ voice, notes: [].concat(n).map(freq), len, vol });
        at += len;
      });
      total = Math.max(total, at);
    });
    return { ...theme, events, total };
  }
    const THEMES = {
    // Spooky music-box waltz in A minor (3/4, 6 eighth-steps per bar)
    spooky: {
      step: 60 / 100 / 2,
      tracks: [
        { voice: 'box', vol: 0.16, seq: [
          ['E5', 2], ['A5', 2], ['C6', 2], ['B5', 2], ['A5', 2], ['E5', 2],
          ['F5', 2], ['A5', 2], ['D6', 2], ['C6', 2], ['B5', 2], ['G#5', 2],
          ['A5', 2], ['C6', 2], ['E6', 2], ['F6', 2], ['E6', 1], ['D6', 1], ['C6', 2],
          ['B5', 2], ['G#5', 2], ['D6', 2], ['A5', 6],
          ['C6', 2], ['B5', 1], ['A5', 1], ['E5', 2], ['D6', 2], ['C6', 1], ['B5', 1], ['G5', 2],
          ['C6', 2], ['A5', 2], ['F5', 2], ['G#5', 3], ['A5', 1], ['B5', 2],
          ['A5', 2], ['D6', 2], ['F6', 2], ['E6', 2], ['C6', 2], ['A5', 2],
          ['B5', 2], ['D6', 2], ['G#5', 2], ['A5', 6],
        ] },
        { voice: 'pluck', vol: 0.2, seq: [
          'A2 A2 D3 E2 A2 F2 E2 A2 A2 G2 F2 E2 D3 A2 E2 A2'.split(' ').map((n) => [n, 6]),
        ].flat() },
        { voice: 'soft', vol: 0.06, seq: [
          ['C4', 'E4'], ['C4', 'E4'], ['D4', 'F4'], ['G#3', 'D4'], ['C4', 'E4'], ['A3', 'C4'], ['G#3', 'D4'], ['A3', 'C4'],
          ['C4', 'E4'], ['B3', 'D4'], ['A3', 'C4'], ['G#3', 'D4'], ['D4', 'F4'], ['C4', 'E4'], ['G#3', 'D4'], ['A3', 'C4'],
        ].flatMap((c) => [[null, 2], [c, 2], [c, 2]]) },
      ],
    },
    // Soft swing in F (4/4, triplet steps: 12 per bar, swung eighths on steps 0 and 2)
    jazz: {
      step: 60 / 104 / 3,
      tracks: [
        { voice: 'vibes', vol: 0.12, seq: [
          ['D5', 3], ['F5', 2], ['A5', 4], [null, 3],
          ['G5', 3], ['E5', 2], ['C5', 4], [null, 3],
          ['A5', 6], ['G5', 2], ['F5', 4],
          ['F#5', 3], ['A5', 2], ['C6', 4], [null, 3],
          ['Bb5', 3], ['A5', 2], ['G5', 2], ['F5', 2], ['D5', 3],
          ['E5', 3], ['G5', 2], ['Bb5', 4], [null, 3],
          ['A5', 9], [null, 3],
          [null, 6], ['C5', 2], ['D5', 2], ['F5', 2],
        ] },
        { voice: 'bass', vol: 0.22, seq: (
          'G2 A2 Bb2 B2 C3 Bb2 A2 G2 F2 A2 C3 C#3 D3 F#2 A2 Ab2 ' +
          'G2 Bb2 D3 Db3 C3 Bb2 G2 E2 F2 E2 D2 C2 F2 A2 C3 F#2').split(' ').map((n) => [n, 3]) },
        { voice: 'keys', vol: 0.05, seq: [
          ['Bb3', 'D4', 'F4'], ['Bb3', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['A3', 'C4', 'F#4'],
          ['Bb3', 'D4', 'F4'], ['Bb3', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['A3', 'C4', 'E4'],
        ].flatMap((c) => [[c, 5], [c, 7]]) },
        { voice: 'brush', vol: 0.05, seq: Array(8).fill([[null, 3], ['C4', 2], ['C4', 1], [null, 3], ['C4', 2], ['C4', 1]]).flat() },
      ],
    },
    // Tick-tock music box in C (4/4, 8 eighth-steps per bar), a woodblock ticking every quarter
    clock: {
      step: 60 / 96 / 2,
      tracks: [
        { voice: 'box', vol: 0.13, seq: [
          ['E5', 2], ['G5', 2], ['C6', 2], ['G5', 2], ['A5', 2], ['G5', 2], ['E5', 4],
          ['F5', 2], ['A5', 2], ['D6', 2], ['A5', 2], ['G5', 2], ['F5', 2], ['D5', 4],
          ['E5', 2], ['G5', 2], ['C6', 2], ['E6', 2], ['D6', 2], ['C6', 2], ['A5', 2], ['F5', 2],
          ['G5', 2], ['B5', 2], ['D6', 2], ['B5', 2], ['C6', 6], [null, 2],
        ] },
        { voice: 'pluck', vol: 0.16, seq: 'C3 G2 F2 C3 D3 A2 G2 B2 C3 E3 F2 A2 G2 D3 C3 G2'.split(' ').map((n) => [n, 4]) },
        { voice: 'wood', vol: 0.05, seq: Array(16).fill([['C7', 2], ['G6', 2]]).flat() },
      ],
    },
  };
  // Memory's folk tune in G (3/4, 6 eighth-steps per bar), dressed differently each season
  function seasonTune(voice, bpm, more) {
    return {
      step: 60 / bpm / 2,
      tracks: [
        { voice, vol: voice === 'box' ? 0.13 : 0.12, seq: [
          ['G5', 2], ['B5', 2], ['D6', 2], ['C6', 2], ['B5', 2], ['A5', 2], ['G5', 2], ['A5', 2], ['B5', 2], ['A5', 6],
          ['B5', 2], ['D6', 2], ['G6', 2], ['F#6', 2], ['E6', 2], ['D6', 2], ['C6', 2], ['A5', 2], ['F#5', 2], ['G5', 6],
        ] },
        { voice: 'pluck', vol: 0.16, seq: 'G2 C3 G2 D3 G2 B2 D3 G2'.split(' ').map((n) => [n, 6]) },
        { voice: 'soft', vol: 0.05, seq: [['B3', 'D4'], ['C4', 'E4'], ['B3', 'D4'], ['A3', 'F#4'], ['B3', 'D4'], ['B3', 'D4'], ['A3', 'F#4'], ['B3', 'D4']]
          .flatMap((c) => [[null, 2], [c, 2], [c, 2]]) },
      ].concat(more || []),
    };
  }
  THEMES.winter = seasonTune('box', 80);
  THEMES.spring = seasonTune('vibes', 100);
  THEMES.summer = seasonTune('vibes', 116, [{ voice: 'brush', vol: 0.04, seq: Array(8).fill([[null, 2], ['C4', 1], ['C4', 1], [null, 2]]).flat() }]);
  THEMES.autumn = seasonTune('box', 92, [{ voice: 'wood', vol: 0.035, seq: Array(8).fill([['G6', 2], ['D6', 2], ['D6', 2]]).flat() }]);
  // Potion Lab: bubbly waltz in F (3/4, 6 eighth-steps per bar) with bubble plops on beats 2 and 3
  THEMES.potion = {
    step: 60 / 132 / 2,
    tracks: [
      { voice: 'vibes', vol: 0.11, seq: [
        ['C5', 2], ['F5', 2], ['A5', 2], ['G5', 2], ['F5', 2], ['E5', 2], ['F5', 2], ['A5', 2], ['C6', 2], ['Bb5', 6],
        ['A5', 2], ['C6', 2], ['F6', 2], ['E6', 2], ['D6', 2], ['C6', 2], ['Bb5', 2], ['G5', 2], ['E5', 2], ['F5', 6],
      ] },
      { voice: 'pluck', vol: 0.17, seq: 'F2 C3 F2 Bb2 F2 Bb2 C3 F2'.split(' ').map((n) => [n, 6]) },
      { voice: 'plop', vol: 0.07, seq: Array(8).fill([[null, 2], ['A5', 2], ['C6', 2]]).flat() },
    ],
  };
  // Taller Mellis: a cosy, unhurried tune in D for building things (4/4, 8 eighth-steps per bar)
  THEMES.workshop = {
    step: 60 / 84 / 2,
    tracks: [
      { voice: 'vibes', vol: 0.1, seq: [
        ['F#5', 2], ['A5', 2], ['D6', 2], ['A5', 2], ['B5', 2], ['A5', 2], ['F#5', 4],
        ['G5', 2], ['B5', 2], ['E6', 2], ['B5', 2], ['A5', 4], [null, 4],
        ['F#5', 2], ['A5', 2], ['D6', 2], ['F#6', 2], ['E6', 2], ['D6', 2], ['B5', 4],
        ['G5', 2], ['E5', 2], ['A5', 2], ['C#6', 2], ['D6', 6], [null, 2],
      ] },
      { voice: 'pluck', vol: 0.15, seq: 'D3 A2 G2 D3 E3 B2 A2 A2 D3 A2 G2 G2 E3 A2 D3 D3'.split(' ').map((n) => [n, 4]) },
      { voice: 'soft', vol: 0.05, seq: [['F#4', 'A4'], ['G4', 'B4'], ['G4', 'B4'], ['E4', 'A4'], ['F#4', 'A4'], ['G4', 'B4'], ['C#4', 'G4'], ['F#4', 'A4']]
        .flatMap((c) => [[null, 2], [c, 2], [null, 2], [c, 2]]) },
    ],
  };
  // Savanna run: bouncy marimba in C at a jogging tempo
  THEMES.savanna = {
    step: 60 / 128 / 2,
    tracks: [
      { voice: 'vibes', vol: 0.09, seq: [
        ['G5', 1], ['C6', 1], ['E6', 2], ['D6', 1], ['C6', 1], ['A5', 2], ['G5', 2], ['E5', 2], [null, 2], ['G5', 2],
        ['A5', 1], ['C6', 1], ['F6', 2], ['E6', 1], ['D6', 1], ['C6', 2], ['D6', 4], [null, 4],
        ['G5', 1], ['C6', 1], ['E6', 2], ['D6', 1], ['C6', 1], ['A5', 2], ['G5', 2], ['A5', 2], ['C6', 2], ['E6', 2],
        ['F6', 2], ['E6', 2], ['D6', 2], ['B5', 2], ['C6', 6], [null, 2],
      ] },
      { voice: 'bass', vol: 0.14, seq: 'C3 C3 G2 G2 F2 F2 G2 G2 C3 C3 A2 A2 F2 G2 C3 C3'.split(' ').map((n) => [n, 4]) },
      { voice: 'wood', vol: 0.04, seq: Array(16).fill([['C7', 1], ['G6', 1], ['G6', 1], ['G6', 1]]).flat() },
      { voice: 'brush', vol: 0.04, seq: Array(32).fill([[null, 1], ['C4', 1]]).flat() },
    ],
  };
  const music = (() => {
    let on = load(MUSIC_KEY) !== '0', theme = null, timer = 0, bus = null, ducked = false;
    let nextT = 0, stepIx = 0, noise = null;
    const buttons = [];
    function out() {
      if (!ctx || bus) return bus;
      bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(ctx.destination);
      return bus;
    }
    const audible = () => on && !muted && theme && !document.hidden;
    function level() {
      if (!bus) return;
      bus.gain.setTargetAtTime(audible() ? (ducked ? 0.3 : 1) : 0, ctx.currentTime, 0.2);
    }
    function play1(voice, f, t, len, vol) {
      const dur = len * theme.step;
      const osc = ctx.createOscillator(), g = ctx.createGain();
      let src = osc, decay = dur;
      if (voice === 'brush') {
        if (!noise) {
          noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
          const d = noise.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        src = ctx.createBufferSource();
        src.buffer = noise;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.value = 5000;
        src.connect(hp).connect(g);
        decay = 0.09;
      } else {
        osc.type = { plop: 'sine', wood: 'sine', box: 'sine', vibes: 'sine', pluck: 'triangle', bass: 'triangle', keys: 'triangle', soft: 'sine' }[voice];
        osc.frequency.value = f;
        osc.connect(g);
        decay = { plop: 0.12, wood: 0.035, box: 1.2, vibes: 1.4, pluck: 0.5, bass: dur * 0.95, keys: 0.7, soft: 0.35 }[voice];
        if (voice === 'plop') {
          osc.frequency.setValueAtTime(f * 2, t);
          osc.frequency.exponentialRampToValueAtTime(f, t + 0.08);
        }
        if (voice === 'box' || voice === 'vibes') {
          const o2 = ctx.createOscillator(), g2 = ctx.createGain();
          o2.frequency.value = f * (voice === 'box' ? 3 : 4);
          g2.gain.value = 0.18;
          o2.connect(g2).connect(g);
          o2.start(t); o2.stop(t + decay + 0.1);
        }
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      g.connect(bus);
      src.start(t);
      src.stop(t + decay + 0.1);
    }
    function tick() {
      if (!ctx || ctx.state !== 'running' || !audible() || !out()) return;
      if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.1;
      while (nextT < ctx.currentTime + 0.5) {
        (theme.events[stepIx] || []).forEach((e) =>
          e.notes.forEach((f) => play1(e.voice, f, nextT, e.len, e.vol / Math.sqrt(e.notes.length))));
        nextT += theme.step;
        stepIx = (stepIx + 1) % theme.total;
      }
    }
    function refresh() {
      buttons.forEach((b) => { b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on); });
      out(); level();
    }
    function play(name) {
      theme = name ? compile(THEMES[name]) : null; // nothing = silence, for a game of listening
      stepIx = 0; nextT = 0;
      clearInterval(timer);
      timer = setInterval(tick, 150);
      refresh();
    }
    function toggle() { on = !on; save(MUSIC_KEY, on ? '1' : '0'); refresh(); }
    // 🎵 button for a page (e.g. next to the hearts); an ordinary tap, so silent: the music itself answers
    function button(el) {
      el.classList.add('music-btn');
      el.textContent = '🎵';
      el.setAttribute('aria-label', 'music');
      el.addEventListener('click', () => { toggle(); });
      buttons.push(el);
      refresh();
    }
    document.addEventListener('visibilitychange', () => { nextT = 0; level(); });
    window.addEventListener('pointerdown', refresh);
    return { play, toggle, button, refresh, duck: (d) => { ducked = d; level(); }, get on() { return on; } };
  })();

  // ---------- Speech: the twins' recorded voice (Kit.speech), else the phone's voice ----------
  // A line whose every sentence was recorded, in Catalan, Spanish or English (speech/manifest.json, from speech/phrases.mjs) plays the
  // clips; anything else (a line not recorded yet, texts built at run time, a name) is read whole by the phone's voice.
  // An English word on a Catalan or a Spanish screen (M.speak(word, 'en')) plays its clip too, fetched when it is said.
  // Ràdio Mellis keeps the phone's voice only: it is the girls' own show and stops speech its own way (its page does not load
  // kit/speech.js, and would not play clips if it did).
  const Speech = window.Kit && Kit.speech;
  const clipsHere = !!Speech && gameId !== 'radio';
  // The puppets have voices of their own (speech/puppets/, npm run speech:puppets). For the kit each is one more language, puppet-wolf,
  // puppet-granny…, so its clips play, stop, wait and are kept like the twins'. M.speak(text, 'en', { voice: 'wolf' }) says a line with one.
  const json = (file) => fetch(Kit.url(file)).then((r) => r.json());
  let puppetsP = null;
  function puppets() {
    puppetsP = puppetsP || Promise.all([Speech.load(), json('speech/puppets/manifest.json')]).then(([m, own]) => {
      if (!Object.keys(m.clips).length) throw new Error('no list');   // it never came: to go on would take the twins' clips out of the cache
      for (const [voice, clips] of Object.entries(own.clips)) {
        m.clips[`puppet-${voice}`] = clips;
        Speech.LOCALE[`puppet-${voice}`] = 'en-GB';   // the phone's voice for it, when a clip cannot be had
      }
      return m;
    });
    puppetsP.catch(() => { puppetsP = null; });       // no network: the next one asks again
    return puppetsP;
  }
  // Gets the puppets' voices ready, and brings the clips of the plays or units named (speech/puppets/parts.json), never the whole theatre.
  async function cast(...parts) {
    if (!clipsHere) return;
    try {
      const [m, all] = await Promise.all([puppets(), parts.length ? json('speech/puppets/parts.json') : {}]);
      const here = parts.flatMap((p) => Object.entries(all[p] || {})).flatMap(([voice, keys]) => keys.map((k) => (m.clips[`puppet-${voice}`] || {})[k])).filter(Boolean);
      if (!here.length) return;
      m.clips['puppets-here'] = here;
      whenQuiet(() => Speech.preload('puppets-here').catch(() => {}));
    } catch (e) { /* the phone's voice reads */ }
  }
  if (Speech) {
    Speech.start({ id: ID, prefix: STORE, preload: false, more: false });
    // The clips of the language in use come down in the background (only that one: the other languages wait until they are used):
    // the hub's and the shared lines, and what a game or a lesson says (speech/cards.json) only once it is opened. Kit.speech.preload brings all that
    // the manifest lists under a name, so what is wanted here is listed under a name of its own.
    const wanted = async (lang) => {
      const [m, cards] = await Promise.all([puppets(), json('speech/cards.json')]);   // the puppets' too: the kit throws out of its cache what no list names
      const here = Object.keys(cards).find((dir) => location.pathname.includes(`/${dir}/`)), mine = new Set(cards[here] || []);
      const others = new Set(Object.values(cards).flat().filter((k) => !mine.has(k)));
      const list = Object.entries(m.clips[lang] || {}).filter(([k]) => !others.has(k));
      m.clips[`${lang}-here`] = Object.fromEntries([...list.filter(([k]) => mine.has(k)), ...list.filter(([k]) => !mine.has(k))]); // this page's first
      return Speech.preload(`${lang}-here`);
    };
    const fetchClips = () => { if (clipsHere) setTimeout(() => whenQuiet(() => wanted(L.lang).catch(() => {})), 9000); };   // once the page has settled: to look through them stops a slow tablet for a tenth of a second
    fetchClips();
    L.onChange(fetchClips);
  }
  // The form of a line that is recorded and looked up: the lab's spoken lines drop emoji, ¡ ! ¿ « » “ ” " … and **bold**
  // (some pages before calling speak, some not), so one form covers them all. speech/phrases.mjs uses this same function.
  // spoken:start
  function spoken(text) {
    return String(text == null ? '' : text)
      .replace(/\*\*(.+?)\*\*/g, (_, w) => w.toLowerCase())
      .replace(/\p{Extended_Pictographic}|️|‍/gu, '')
      // a ! or … that ends a sentence with another after it becomes a full stop, so the two stay two sentences
      // ('¡Oh, oh! ¡No quedan corazones!' → 'Oh, oh. No quedan corazones', never 'Oh, oh No quedan corazones')
      .replace(/(\?)?[!…]+[»”"]?(?=\s+[¡¿«“"]*[\p{Lu}\p{N}])/gu, (_, q) => q || '.')
      .replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1')   // 5.000 is one number: its dot ends no sentence
      .replace(/\s+([.,](?!\.))/g, '$1')   // an emoji dropped before a stop leaves no space behind
      .replace(/[¡!¿«»“”"…]/g, '')
      .replace(/\bNO\b/g, 'no').replace(/\bSÍ\b/g, 'sí')
      .replace(/\s+/g, ' ').trim();
  }
  // spoken:end

  let voices = [];
  function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
  if (window.speechSynthesis) {
    loadVoices();
    speechSynthesis.addEventListener('voiceschanged', loadVoices);
  }
  // Accepts 'ca' / 'es' / 'en' or a full tag like 'en-GB'.
  const VOICE_TAGS = { ca: 'ca-ES', es: 'es-ES', en: 'en-GB' };
  // Many phones have no Catalan voice (or list one that is not downloaded): read
  // Catalan with a Spanish voice rather than stay silent. Only for Catalan —
  // never read a language with a voice that would teach the wrong sounds (e.g. English).
  const VOICE_FALLBACK = { ca: 'es-ES' };
  let caBroken = false;                  // the listed Catalan voice failed once: use the fallback
  const lc = (tag) => String(tag || '').replace(/_/g, '-').toLowerCase();
  function voiceFor(tag) {
    if (!voices.length) loadVoices();    // some iOS / WebViews never fire voiceschanged
    const want = lc(tag), primary = want.split('-')[0];
    return voices.find((v) => lc(v.lang) === want) ||
      voices.find((v) => lc(v.lang).split('-')[0] === primary) || null;
  }
  // The phone's voice for a language: the one picked on the families page, else the kit's best (natural and enhanced
  // voices first, Apple's robotic ones last). Catalan with no Catalan voice (or one that failed) gets a Spanish one.
  function bestVoice(primary) {
    if (!Speech || !VOICE_TAGS[primary]) return null;
    const v = Speech.voice(primary);
    if (v && primary === 'ca' && caBroken && lc(v.lang).startsWith('ca')) return Speech.voice('es');
    return v;
  }
  // The voice to use for a tag: its own, else the fallback language's. null = none.
  function pickVoice(tag) {
    const primary = lc(tag).split('-')[0];
    const best = bestVoice(primary);
    if (best) return best;
    const fallback = VOICE_FALLBACK[primary];
    const own = primary === 'ca' && caBroken ? null : voiceFor(tag);
    return own || (fallback ? voiceFor(fallback) : null);
  }
  // False only when we know the device has no voice for that language (or its fallback).
  function canSpeak(lang) {
    if (!window.speechSynthesis) return false;
    if (!voices.length) loadVoices();
    if (!voices.length) return true;
    return !!pickVoice(VOICE_TAGS[lang] || lang);
  }
  // True when the language is read by its own voice (not the Catalan → Spanish fallback).
  function ownVoice(lang) {
    if (!window.speechSynthesis) return false;
    if (!voices.length) loadVoices();
    if (lang === 'ca' && caBroken) return false;
    return !voices.length || !!voiceFor(VOICE_TAGS[lang] || lang);
  }
  // True when the text would play recordings: the twins say it well whatever voices the phone has.
  function recorded(text, lang) {
    return clipsHere && Speech.has(spoken(text), lang);
  }
  // Stops whatever is being said: a clip or the phone's voice.
  function hush() {
    dropPending();
    if (phone && turned()) speakDone();
    if (Speech) Speech.stop();
    if (window.speechSynthesis) speechSynthesis.cancel();
  }
  // A line asked for while a kit sound plays (the jingle, a win) waits for it: the twins never talk over their jingle.
  let pendingLine = 0, pendingOpts = null;
  function dropPending() {
    if (!pendingLine) return;
    clearTimeout(pendingLine);
    pendingLine = 0;
    const o = pendingOpts;
    pendingOpts = null;
    if (o && o.onend) o.onend();         // onend still fires once for a line that never got said
  }
  // opts (optional): { onstart, onend, rate, pitch, voice } — onend always fires once, even when muted,
  // when there is no voice, or when the engine forgets to report the end.
  // A line said with its own rate or pitch (a cuckoo's call) is a character's voice: always the phone's. With voice: 'wolf' too it
  // is a puppet's: its own recordings, as they are, and the rate and the pitch only when the phone has to read it.
  let speakDone = null;
  let phone = null;                      // { u, say }: the line the phone's voice is on. With the phone on its side it waits, as Kit.speech's clips do
  document.addEventListener('kit-turn', ({ detail: { up } }) => {
    if (phone && !up) phone.say(); else if (phone && phone.u) phone.u.onend = phone.u.onerror = null;   // cut, not said: it is said again from its start
  });
  function speak(text, voiceLang, opts) {
    dropPending();                       // a new line replaces one still waiting
    const wait = KS && !muted ? KS.left() : 0;
    if (!wait) { sayNow(text, voiceLang, opts); return; }
    if (speakDone) speakDone();
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (Speech) Speech.stop();
    pendingOpts = opts || null;
    pendingLine = setTimeout(() => { pendingLine = 0; pendingOpts = null; sayNow(text, voiceLang, opts); }, wait);
  }
  function sayNow(text, voiceLang, opts) {
    const o = opts || {};
    if (speakDone) speakDone();          // a new line cancels the previous one
    let finished = false, timer = 0;
    const done = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (speakDone === done) speakDone = phone = null;
      music.duck(false);
      if (o.onend) o.onend();
    };
    const estimate = 600 + text.length * 75;   // fallback if onend never comes
    const tag = VOICE_TAGS[voiceLang] || voiceLang || 'en-GB';
    const primary = lc(tag).split('-')[0];
    const line = spoken(text);
    const from = o.voice ? `puppet-${o.voice}` : !o.rate && !o.pitch && primary;
    if (!muted && clipsHere && from && Speech.has(line, from)) {
      if (window.speechSynthesis) speechSynthesis.cancel();
      speakDone = done;
      music.duck(true);
      if (o.onstart) o.onstart();
      timer = setTimeout(done, estimate * 3);  // a clip that never reports its end
      Speech.say(line, { lang: from, rate: o.rate || 0.85, pitch: o.pitch || 1.1, onEnd: done }).catch(done);
      return;
    }
    if (Speech) Speech.stop();           // a clip still playing stops for the phone's voice
    const voice = window.speechSynthesis ? pickVoice(tag) : null;
    if (muted || !window.speechSynthesis || (voices.length && !voice)) {
      if (o.onstart) o.onstart();
      speakDone = done;
      timer = setTimeout(done, muted ? 0 : estimate);
      return;
    }
    speechSynthesis.cancel();
    const say = (v, retry) => {
      phone = { say: () => say(v, retry) };
      if (turned()) return;
      clearTimeout(timer);
      timer = setTimeout(done, estimate * 1.6);
      const u = phone.u = new SpeechSynthesisUtterance(text);
      // A voice and a lang that disagree make some Android engines refuse the line.
      u.lang = v ? v.lang.replace(/_/g, '-') : tag;
      if (v) u.voice = v;
      u.rate = o.rate || 0.85;
      u.pitch = o.pitch || 1.1;
      u.onend = done;
      u.onerror = (e) => {
        // A Catalan voice listed but not installed fails here: retry once with the fallback.
        const err = e && e.error;
        if (retry && err !== 'interrupted' && err !== 'canceled' && !finished && speakDone === done) {
          caBroken = true;
          const fb = pickVoice(tag);
          if (fb) { say(fb, false); return; }
        }
        done();
      };
      speechSynthesis.speak(u);
    };
    speakDone = done;
    music.duck(true);
    if (o.onstart) o.onstart();
    say(voice, primary === 'ca' && !caBroken && (!voice || lc(voice.lang).startsWith('ca')));
  }
  // iOS only speaks after a tap: say nothing once inside the first tap to unlock it.
  window.addEventListener('pointerdown', () => {
    if (window.speechSynthesis) speechSynthesis.speak(new SpeechSynthesisUtterance(''));
  }, { once: true });

  function isMuted() { return muted; }
  function setMuted(value) {
    muted = value;
    window.dispatchEvent(new Event('mellis-mute'));
    save(MUTE_KEY, value ? '1' : '0');
    if (value) { hush(); if (KS) KS.stop(); } // a clip stops mid-line too, and a jingle mid-note
    music.refresh();
  }

  // ---------- Shared UI bits ----------
  // The language switch (CA · ES · EN, kit 1.5) and the mute button beside it, in `el`. The kit builds the switch inside its
  // own empty element (L.switcher replaces whatever is in it); its flags are only CSS (shared/styles.css, the --kit-langs-* tokens).
  function mountControls(el) {
    el.classList.add('controls');
    el.innerHTML = '<div class="langs kit-langs"></div><button class="mute" aria-label="sound"></button>';
    const mute = el.querySelector('.mute');
    function refresh() {
      mute.textContent = muted ? '🔇' : '🔊';
      mute.setAttribute('aria-pressed', String(!muted)); // "Sound", pressed while it is on
    }
    L.switcher(el.querySelector('.langs')); // a tap on a flag switches the language (silently: an ordinary tap)
    el.addEventListener('click', (e) => {
      if (e.target.closest('.mute')) {
        setMuted(!muted);
        if (!muted) moment('notice', { hush: true }); // a soft ding: the sound is back
      }
      refresh();
    });
    refresh();
  }

  // The twin scientists. `mood` = 'wave' | 'cheer'
  function mascotsSVG(mood) {
    const cheer = mood === 'cheer';
    function kid(x, goggles, accent, flip) {
      // Long hair with two pigtails tied with bows in the twin's colour
      const hair =
        `M${x - 38} 78 q-6 -38 38 -42 q42 0 40 40 q-14 -18 -40 -14 q-24 -2 -38 16 z` +
        `M${x - 34} 70 q-28 8 -26 44 q4 14 16 4 q-8 -22 12 -40 z` +
        `M${x + 34} 70 q28 8 26 44 q-4 14 -16 4 q8 -22 -12 -40 z`;
      const bow = (bx) => `<path d="M${bx} 72 l-11 -8 v16 z M${bx} 72 l11 -8 v16 z" fill="${accent}" stroke="#3a3a5c" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${bx}" cy="72" r="4" fill="${accent}" stroke="#3a3a5c" stroke-width="2.5"/>`;
      const arms = cheer
        ? [`M${x - 26} 132 q-14 -30 -6 -50`, `M${x + 26} 132 q14 -30 6 -50`]
        : flip
          ? [`M${x - 26} 134 q-10 18 -4 30`]
          : [`M${x - 26} 134 q-10 18 -4 30`, `M${x + 26} 134 q12 14 8 26`];
      const wave = !cheer && flip ? `M${x + 26} 132 q22 -20 14 -48` : null;
      const armPaths = (d, cls) => `<path d="${d}" class="arm-o ${cls}"/><path d="${d}" class="arm ${cls}"/>`;
      const arm = arms.map((d) => armPaths(d, '')).join('') +
        (wave ? `<g class="wave">${armPaths(wave, '')}</g>` : '') +
        (!cheer && !flip ? `<g class="flask" transform="translate(${x + 26} 146)"><path d="M-6 -12 h12 v10 l10 16 a4 4 0 0 1 -3 6 h-26 a4 4 0 0 1 -3 -6 l10 -16 z" fill="#e8fbff" stroke="#3a3a5c" stroke-width="2.5"/><path d="M-12 8 h24 l3 4 a3 3 0 0 1 -3 4 h-24 a3 3 0 0 1 -3 -4 z" fill="#9b5de5"/><circle class="bubble" cx="0" cy="-16" r="3" fill="#9b5de5"/></g>` : '');
      return `
      <g class="kid${flip ? ' kid-b' : ''}" data-x="${x}">
        ${arm}
        <path d="M${x - 30} 190 q0 -62 30 -64 q30 2 30 64 z" fill="#ffffff" stroke="#3a3a5c" stroke-width="3.6"/>
        <path d="M${x - 9} 128 l9 18 l9 -18" fill="none" stroke="#3a3a5c" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="${x + 14}" cy="160" r="3" fill="#ff6fb5"/>
        <circle cx="${x}" cy="88" r="38" fill="#ffd9b8" stroke="#3a3a5c" stroke-width="3.6"/>
        <path d="${hair}" fill="#6b3f2a" stroke="#3a3a5c" stroke-width="3.6" stroke-linejoin="round"/>
        ${bow(x - 40)}${bow(x + 40)}
        <rect x="${x - 38}" y="62" width="76" height="8" rx="4" fill="#3a3a5c"/>
        <circle cx="${x - 14}" cy="64" r="11" fill="${goggles}" stroke="#3a3a5c" stroke-width="3"/>
        <circle cx="${x + 14}" cy="64" r="11" fill="${goggles}" stroke="#3a3a5c" stroke-width="3"/>
        <circle cx="${x - 17}" cy="61" r="3" fill="#fff"/><circle cx="${x + 11}" cy="61" r="3" fill="#fff"/>
        <circle cx="${x - 22}" cy="104" r="6" fill="#ff9ec7" opacity=".7"/><circle cx="${x + 22}" cy="104" r="6" fill="#ff9ec7" opacity=".7"/>
        <g class="face">${faceSVG(x, cheer ? 'laugh' : mood === 'oops' ? (flip ? 'dizzy' : 'surprised') : 'happy')}</g>
      </g>`;
    }
    return `<svg class="mascots" viewBox="40 20 220 175" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      ${kid(100, '#ffb3d9', '#ff6fb5', false)}
      ${kid(180, '#d4b8ff', '#9b5de5', true)}
    </svg>`;
  }

  // Facial expressions for the twins (eyes + mouth around centre x).
  const INK = '#3a3a5c';
  const EXPRESSIONS = ['laugh', 'surprised', 'tongue', 'wink', 'love', 'dizzy', 'starry', 'sneeze'];
  function faceSVG(x, e) {
    const L = x - 12, R = x + 12, Y = 92;
    const line = `fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
    const dot = (cx) => `<ellipse cx="${cx}" cy="${Y}" rx="4" ry="5" fill="${INK}"/>`;
    const closed = (cx) => `<path d="M${cx - 5} ${Y + 2} q5 -7 10 0" ${line}/>`;
    const smile = `<path d="M${x - 10} 106 q10 10 20 0" ${line}/>`;
    const open = `<path d="M${x - 12} 104 q12 18 24 0 z" fill="#ff6f91" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    const heart = (cx) => `<path d="M${cx} ${Y + 5} l-6.5 -6.5 a3.6 3.6 0 0 1 6.5 -4.5 a3.6 3.6 0 0 1 6.5 4.5 z" fill="#ff4d6d" stroke="${INK}" stroke-width="1.5"/>`;
    const star = (cx) => `<path d="M${cx} ${Y - 7} l2.2 4.6 5 .7 -3.6 3.5 .9 5 -4.5 -2.4 -4.5 2.4 .9 -5 -3.6 -3.5 5 -.7 z" fill="#ffd23f" stroke="${INK}" stroke-width="1.5"/>`;
    const swirl = (cx) => `<circle cx="${cx}" cy="${Y}" r="5.5" ${line} stroke-width="2"/><circle cx="${cx}" cy="${Y}" r="2" fill="${INK}"/>`;
    switch (e) {
      case 'laugh': return closed(L) + closed(R) + open;
      case 'surprised': return `<ellipse cx="${L}" cy="${Y}" rx="5.5" ry="7" fill="${INK}"/><ellipse cx="${R}" cy="${Y}" rx="5.5" ry="7" fill="${INK}"/>` +
        `<circle cx="${L + 2}" cy="${Y - 3}" r="1.8" fill="#fff"/><circle cx="${R + 2}" cy="${Y - 3}" r="1.8" fill="#fff"/>` +
        `<ellipse cx="${x}" cy="111" rx="5" ry="6.5" fill="#5a1a3a" stroke="${INK}" stroke-width="2.5"/>`;
      case 'tongue': return `<path d="M${L - 5} ${Y} l9 -3 M${L - 5} ${Y} l9 3" ${line}/><path d="M${R + 5} ${Y} l-9 -3 M${R + 5} ${Y} l-9 3" ${line}/>` +
        `<path d="M${x - 10} 105 q10 8 20 0" ${line}/><path d="M${x - 3} 108 v6 a4 4 0 0 0 8 0 v-6.5" fill="#ff7aa8" stroke="${INK}" stroke-width="2.5"/>`;
      case 'wink': return dot(L) + closed(R) + `<path d="M${x - 9} 107 q11 8 19 -3" ${line}/>`;
      case 'love': return heart(L) + heart(R) + open;
      case 'dizzy': return swirl(L) + swirl(R) + `<path d="M${x - 10} 109 q2.5 -4 5 0 t5 0 t5 0 t5 0" ${line}/>`;
      case 'starry': return star(L) + star(R) + open;
      case 'sneeze': return `<path d="M${L - 5} ${Y - 3} l9 3 l-9 3" ${line}/><path d="M${R + 5} ${Y - 3} l-9 3 l9 3" ${line}/>` +
        `<ellipse cx="${x}" cy="109" rx="4" ry="3.5" fill="#5a1a3a"/>`;
      default: return `<g class="eyes">${dot(L)}${dot(R)}</g>` + smile;
    }
  }

  // Makes the twins inside `el` react to taps: a funny face + a jump.
  // onReact(expression, twinIndex) lets the page answer (e.g. in a speech bubble).
  // opts.jingle (the hub): a tap plays the twins' jingle (kit/sound.js) instead of the face's own noise, and the line
  // the page then says waits for it. Quick taps never stack it: one jingle rings at a time.
  function playfulMascots(el, onReact, opts) {
    const jingle = !!(opts && opts.jingle) && !!KS;
    const timers = [];
    el.addEventListener('click', (e) => {
      const kidEl = e.target.closest('.kid');
      if (!kidEl) return;
      const kids = [...el.querySelectorAll('.kid')];
      const i = kids.indexOf(kidEl);
      const current = kidEl.dataset.expr;
      const expr = pick(EXPRESSIONS.filter((x) => x !== current));
      setFace(kidEl, expr);
      const move = pick(['boing', 'spin', 'wobble']);
      kidEl.classList.remove('boing', 'spin', 'wobble'); void kidEl.getBBox(); kidEl.classList.add(move);
      if (jingle) moment('jingle', { hush: true });
      else (REACTION_SOUNDS[expr] || sounds.pop)();
      clearTimeout(timers[i]);
      timers[i] = setTimeout(() => { setFace(kidEl, 'happy'); kidEl.classList.remove(move); }, 2600);
      if (onReact) onReact(expr, i);
    });
  }
  function setFace(kidEl, expr) {
    kidEl.dataset.expr = expr;
    kidEl.querySelector('.face').innerHTML = faceSVG(+kidEl.dataset.x, expr);
  }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  // Shuffles the array in place and returns it
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const REACTION_SOUNDS = {
    laugh: () => sounds.giggle(), surprised: () => sounds.boing(), tongue: () => sounds.raspberry(),
    sneeze: () => sounds.sneeze(), love: () => sounds.match(), starry: () => sounds.match(),
  };

  // ---------- The Mellis rule: hearts, mistakes, stars ----------
  // Every interactive game uses this so guessing never pays:
  //  * 3 hearts per round; a wrong answer breaks one, with its sound and no words, and pauses 2 s
  //  * the 2nd miss on the same question reveals the answer (the game decides how)
  //  * hearts left at the end = stars; 3 stars = golden reward
  //  * 0 hearts: silly-sad twins, then the whole round restarts with new questions
  const RULE_TEXT = {
    out: { ca: 'No queden cors!', es: '¡No quedan corazones!', en: 'No hearts left!' },
    again: { ca: 'Tornem-hi!', es: '¡Otra vez!', en: 'Try again!' },
  };
  const HEARTS = 3;
  const PAUSE_MS = 2000;

  function ruleLayer() {
    let el = document.getElementById('mellis-rule');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'mellis-rule';
    el.innerHTML = `
      <div class="ohoh" hidden><span class="ohoh-heart">💔</span></div>
      <div class="out" hidden><div class="out-box">
        <div class="out-twins"></div><p class="out-text"></p>
        <button class="out-btn">🔁 <span></span></button>
      </div></div>`;
    document.body.appendChild(el);
    return el;
  }

  // round = M.round({ heartsEl, onOut }) ... round.start(), round.wrong(key), round.stars()
  // quick: true is for a timed turn the family judges (Què tenc al cap?): the heart breaks with its sound and wrong() resolves
  // at once with { reveal: false, out } (out = no hearts left). No pause, no voice, no reveal and no "no hearts" layer: the
  // clock is running and the game ends the turn itself.
  function round(opts) {
    let hearts = HEARTS, misses = {}, busy = false;
    function draw(broken) {
      if (!opts.heartsEl) return;
      opts.heartsEl.classList.add('hearts');
      opts.heartsEl.innerHTML = Array.from({ length: HEARTS }, (_, i) =>
        `<span class="${i < hearts ? '' : 'lost'}${i === broken ? ' breaking' : ''}">${i < hearts ? '❤️' : '🤍'}` +
        (i === broken ? '<i class="hb hb-l">❤️</i><i class="hb hb-r">❤️</i>' : '') + '</span>').join('');
    }
    // start(was) goes on with a round the game kept in storage: was = { [key]: misses }, one heart per miss
    function start(was) {
      misses = { ...(was || {}) };
      hearts = Math.max(1, HEARTS - Object.values(misses).reduce((a, n) => a + n, 0));
      busy = false;
      draw();
    }
    // Call on every wrong answer. Resolves after the pause with
    // { reveal: true } on the 2nd miss of `key`, or never if the hearts ran out.
    function wrong(key) {
      if (busy) return new Promise(() => {});
      if (opts.quick) {
        if (hearts <= 0) return Promise.resolve({ reveal: false, out: true });
        hearts--;
        draw(hearts);
        sounds.oops();
        buzz([30, 50, 30]);
        hostsDo('m-oops', 700);
        return Promise.resolve({ reveal: false, out: hearts <= 0 });
      }
      busy = true;
      hearts--;
      misses[key] = (misses[key] || 0) + 1;
      draw(hearts);
      const layer = ruleLayer();
      const oh = layer.querySelector('.ohoh');
      oh.hidden = false;
      oh.style.animation = 'none'; void oh.offsetWidth; oh.style.animation = '';
      sounds.oops();
      buzz([30, 50, 30]);
      hostsDo('m-oops', 700);
      return new Promise((resolve) => {
        setTimeout(() => {
          oh.hidden = true;
          busy = false;
          if (hearts <= 0) { showOut(); return; }
          resolve({ reveal: misses[key] >= 2 });
        }, PAUSE_MS);
      });
    }
    function showOut() {
      const layer = ruleLayer();
      const out = layer.querySelector('.out');
      layer.querySelector('.out-twins').innerHTML = mascotsSVG('oops');
      layer.querySelector('.out-text').textContent = t(RULE_TEXT.out);
      layer.querySelector('.out-btn span').textContent = t(RULE_TEXT.again);
      out.hidden = false;
      sounds.noHearts();
      setTimeout(() => { if (!out.hidden) speak(spoken(t(RULE_TEXT.out)), L.lang); }, 950); // after the last knock
      layer.querySelector('.out-btn').onclick = () => {
        sounds.pop();
        out.hidden = true;
        opts.onOut();
      };
    }
    return { start, wrong, stars: () => Math.max(1, hearts), get busy() { return busy; }, get hearts() { return hearts; } };
  }

  // ⭐⭐☆ for win screens: the stars drop in one by one. The win screen's sound is the kit's `win` (sounds.win), so the stars
  // drop quietly; only a page without kit/sound.js keeps their old rising notes, so the two never play on top of each other.
  function starsHTML(n) {
    if (!calm && !KS) [659, 784, 1047].slice(0, n).forEach((f, i) => tone(f, 0.3 + i * 0.32, 0.22, 'triangle', 0.22));
    return `<span class="stars${n === 3 ? ' gold' : ''}">` +
      [0, 1, 2].map((i) => `<span class="${i < n ? '' : 'off'}" style="--i:${i}">⭐</span>`).join('') + '</span>';
  }

  // Confetti burst on a full-screen canvas: paper bits plus the game's own things
  // (coins in the shop, acorns in Memory...). M.confetti(['🪙']) overrides the theme.
  const CONFETTI = {
    shop: ['🪙', '💶', '🛒'], calendar: ['📅', '📄', '⭐'], memory: ['🌰', '🍂', '🌸'], potions: ['🫧', '✨', '🧪'], monsters: ['🎃', '👻', '🦇'],
    detective: ['🔍', '👣', '🕵️'], clock: ['⏰', '🐦', '🍕'], cheetah: ['🐾', '⚡', '🏁'], reading: ['📖', '⭐', '🎈'],
    puppets: ['🎭', '🎀', '⭐'], hat: ['🎩', '👒', '⭐'], radio: ['🎙️', '🎵', '📻'], passport: ['📚', '🛂', '⭐'], crafts: ['✂️', '⭐', '🎨'],
    cards: ['🃏', '♠️', '✨'],
    animals: ['🐾', '🦋', '🐞'], body: ['💪', '❤️', '🍎'], town: ['🏠', '🌳', '🚲'], friends: ['💛', '🤝', '🌈'],
  };
  function confetti(emojis) {
    if (calm) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'confetti';
    document.body.appendChild(canvas);
    const c = canvas.getContext('2d');
    const W = (canvas.width = innerWidth);
    const H = (canvas.height = innerHeight);
    const colors = ['#ff6fb5', '#2ec4b6', '#ffd23f', '#9b5de5', '#ff9f1c', '#3a86ff'];
    const things = emojis || CONFETTI[gameId] || [];
    const parts = Array.from({ length: 140 }, (_, i) => ({
      x: W / 2, y: H / 3,
      vx: (Math.random() - 0.5) * 16, vy: Math.random() * -14 - 4,
      s: Math.random() * 8 + 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      color: colors[(Math.random() * colors.length) | 0],
      e: things.length && i % 5 === 0 ? things[(i / 5) % things.length | 0] : null,
    }));
    const sprites = {};
    things.forEach((e) => {
      const s = document.createElement('canvas');
      s.width = s.height = 48;
      const sc = s.getContext('2d');
      sc.font = '36px serif'; sc.textAlign = 'center'; sc.textBaseline = 'middle';
      sc.fillText(e, 24, 26);
      sprites[e] = s;
    });
    let frames = 0;
    (function step() {
      c.clearRect(0, 0, W, H);
      parts.forEach((p) => {
        p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        c.save(); c.translate(p.x, p.y); c.rotate(p.r);
        if (p.e) { const d = p.s * 3; c.drawImage(sprites[p.e], -d / 2, -d / 2, d, d); }
        else { c.fillStyle = p.color; c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
        c.restore();
      });
      if (++frames < 180) requestAnimationFrame(step); else canvas.remove();
    })();
  }

  // ---------- Things that travel ----------
  // M.fly(from, to, { html, ms, lift, scale, spin }) → Promise, resolved on landing.
  // `from` / `to` are elements or { x, y } screen points. Without `html` a copy of `from` flies.
  function centre(p) {
    if (!p.getBoundingClientRect) return { x: p.x, y: p.y, w: 0, h: 0 };
    const r = p.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }
  function fly(from, to, opts) {
    const o = opts || {};
    if (calm || !document.body.animate) return Promise.resolve();
    const a = centre(from), b = centre(to);
    const el = document.createElement('div');
    el.className = 'm-fly';
    if (o.html != null) el.innerHTML = o.html;
    else {
      const copy = from.cloneNode(true);
      copy.removeAttribute('id');
      copy.style.margin = '0';
      el.style.width = a.w + 'px'; el.style.height = a.h + 'px';
      el.appendChild(copy);
    }
    if (o.size) el.style.fontSize = o.size + 'px';
    el.style.left = a.x + 'px'; el.style.top = a.y + 'px';
    document.body.appendChild(el);
    const dx = b.x - a.x, dy = b.y - a.y;
    const lift = o.lift == null ? 60 : o.lift, spin = o.spin || 0, end = o.scale == null ? 1 : o.scale;
    const at = (x, y, sc, rot) => `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${sc}) rotate(${rot}deg)`;
    const anim = el.animate([
      { transform: at(0, 0, 1, 0), easing: 'ease-out' },
      { transform: at(dx / 2, Math.min(0, dy) - lift, (1 + end) / 2 + 0.15, spin / 2), easing: 'ease-in' },
      { transform: at(dx, dy, end, spin) },
    ], { duration: o.ms || 520, fill: 'forwards' });
    return new Promise((resolve) => {
      let landed = false;
      const done = () => { if (landed) return; landed = true; el.remove(); resolve(); };
      anim.onfinish = done; anim.oncancel = done;
      setTimeout(done, (o.ms || 520) + 200); // a paused page (app in the background) still lands
    });
  }

  // ---------- Hosts: every game's character blinks, breathes, watches the finger and reacts ----------
  // Put `data-host` on the element that holds the character (its SVG can be drawn later).
  // Eyes are any `.eyes` group inside. A tap makes it hop (data-host="quiet" turns that off).
  // Right answers (sounds.match / sounds.win) make it dance, wrong ones (round.wrong) make it wobble.
  const hosts = [];
  function host(el, opts) {
    if (!el || hosts.includes(el)) return;
    const o = opts || {};
    el.classList.add('m-host');
    hosts.push(el);
    if (o.quiet || el.dataset.host === 'quiet') return;
    el.addEventListener('click', () => {
      if (el.classList.contains('m-hop')) return;
      pick([sounds.giggle, sounds.boing, sounds.pop])();
      pulse(el, 'm-hop', 600);
      if (o.onTap) o.onTap();
    });
  }
  function pulse(el, cls, ms) {
    el.classList.remove('m-hop', 'm-cheer', 'm-oops'); void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el._pulse);
    el._pulse = setTimeout(() => el.classList.remove(cls), ms);
  }
  function hostsDo(cls, ms) { hosts.forEach((el) => { if (el.offsetParent) pulse(el, cls, ms); }); }
  // Eyes follow the finger, then drift back to the middle
  let lookAt = 0, lookTimer = 0;
  function look(px, py) {
    hosts.forEach((el) => {
      if (!el.offsetParent) return;          // hidden screen: nothing to do
      const eyes = el.querySelectorAll('.eyes');
      const svg = eyes.length && el.querySelector('svg');
      if (!svg) return;
      let move = '0px 0px';
      if (px != null) {
        const r = el.getBoundingClientRect();
        const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const vb = svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width || 100;
        const reach = vb * 0.022 * Math.min(1, d / 80);
        move = `${(dx / d * reach).toFixed(2)}px ${(dy / d * reach).toFixed(2)}px`;
      }
      eyes.forEach((e) => { e.style.translate = move; });
    });
  }
  function onPoint(e) {
    if (calm || !hosts.length) return;
    const now = Date.now();
    if (e.type === 'pointermove' && now - lookAt < 80) return;   // a dragged finger fires far more often than the eyes need
    lookAt = now;
    look(e.clientX, e.clientY);
    clearTimeout(lookTimer);
    lookTimer = setTimeout(() => look(null), 2500);
  }
  window.addEventListener('pointerdown', onPoint, { passive: true });
  window.addEventListener('pointermove', onPoint, { passive: true });
  document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('[data-host]').forEach((el) => host(el)));

  // ---------- Squishy buttons: a short buzz on every press (Android; iPhones have no vibration) ----------
  function buzz(pattern) {
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; // before the first tap on a page Chrome refuses, with an error
    if (calm || muted || !navigator.vibrate) return;
    try { navigator.vibrate(pattern); } catch (e) { /* not allowed: ignore */ }
  }
  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest && e.target.closest('button, a.world-door, a.big-btn, a.home')) buzz(8);
  }, { passive: true });

  // ---------- Remember which games were played (removes the "NOU!" stickers) ----------
  // Who has never been in a game, whatever page she comes in by: said before this very page is written down (shared/world.js: her island opens little by little)
  const newHere = !store.get('mellis.played', []).length && !store.get('mellis.recent', []).length;
  if (gameMatch) {
    const played = store.get('mellis.played', []);
    if (!played.includes(gameMatch[1])) { played.push(gameMatch[1]); store.set('mellis.played', played); }
    // Most recent first
    const recent = store.get('mellis.recent', []);
    store.set('mellis.recent', [gameMatch[1], ...recent.filter((id) => id !== gameMatch[1])].slice(0, 6));
  }

  // ---------- 🏠: from a game or lesson to its house on the island ----------
  // The link in each page says where: world/index.html#<id> (the parcel of the win box and the prize she plays for go there too). All this
  // does is to keep the phone's back button short, or it would go house, game, house, game… after some rounds: if she came
  // from that house she goes back to it, and if not the house takes the place of the game. A page that has its own use for the
  // tap (⬅️ inside a lesson) says preventDefault() first.
  if (gameMatch) document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.href !== new URL(`../../world/index.html#${gameId}`, location.href).href) return;
    e.preventDefault();
    const nav = window.navigation, before = nav && nav.currentEntry && nav.entries()[nav.currentEntry.index - 1];
    if (before && before.url === a.href) history.back(); else location.replace(a.href);
  });

  // The fade between two pages (@view-transition in styles.css) is given up when the phone turns, or she leaves, in the middle of it: the new page is
  // simply there. That is no error, but its promise says so, and unheard it would be one in the console
  for (const type of ['pageswap', 'pagereveal']) addEventListener(type, (e) => { if (e.viewTransition) e.viewTransition.ready.catch(() => {}); });

  // ---------- Updates (Kit.update): check on return, reload once when a new version takes over, never while busy ----------
  // A game or lesson page counts as busy the whole time it is open (it gets the new code on the next page open, pages are
  // fetched network-first). M.busy(true/false) lets any page say so itself; when it turns free with a new version waiting,
  // it reloads then. Only the very first install is not a reason to reload.
  // On the island the first download, and the reload of a new version, wait until she lets it be (whenQuiet).
  if (onIsland && !(navigator.serviceWorker && navigator.serviceWorker.controller)) whenQuiet(() => Kit.update.start()); else Kit.update.start();
  if (gameMatch) Kit.update.busy(true, 'page');
  const setBusy = (b) => Kit.update.busy(!!b, 'app');

  // ---------- Install (Kit.install): the browser's prompt where it has one ----------
  // Where the browser cannot prompt (every iPhone browser, Firefox…), the families page shows how to do it by hand:
  // the iPhone steps on an iPhone or iPad, the browser-menu steps everywhere else. The lab's own wording, for the parents.
  Kit.strings({
    install: { ca: "Instal·la el laboratori", es: 'Instala el laboratorio', en: 'Install the lab' },
    installIOS: { ca: "A l'iPhone o l'iPad: tocau Comparteix i després «Afegeix a la pantalla d'inici».", es: 'En iPhone o iPad: tocad Compartir y luego «Añadir a pantalla de inicio».', en: 'On an iPhone or iPad: tap Share, then “Add to Home Screen”.' },
    installOther: { ca: "Obriu el menú del navegador (⋮) i triau «Instal·la l'aplicació» o «Afegeix a la pantalla d'inici».", es: 'Abrid el menú del navegador (⋮) y elegid «Instalar aplicación» o «Añadir a pantalla de inicio».', en: 'Open the browser menu (⋮) and choose “Install app” or “Add to Home screen”.' },
  });
  function onInstallable(fn) { Kit.install.onChange(fn); fn(Kit.install.can()); }

  // ---------- Seasonal costumes (Kit.season): the twins dress up on every page (app.json "costume": one anchor per twin) ----------
  Kit.season.start();

  // ---------- Backup (Kit.backup): every mellis.* key to a file and back; the families page shows it (for the parents) ----------
  // The Ràdio Mellis shows (IndexedDB) travel in the same file, as `extra.radio`.
  Kit.backup.start({ more: false, describe: describeBackup, collect: collectRadio, restore: restoreRadio, counts: backupCounts });
  // What the copy replaces, in the families' words (they are addressed as a group on the families page).
  function backupCounts(incoming, current) {
    return t(current
      ? { ca: "El que hi ha ara en aquest dispositiu s'esborra i es queda el de la còpia.", es: 'Lo que hay ahora en este dispositivo se borra y se queda lo de la copia.', en: 'What is on this device now is wiped and the copy takes its place.' }
      : { ca: 'Aquest dispositiu encara no té res desat: es queda el de la còpia.', es: 'Este dispositivo aún no tiene nada guardado: se queda lo de la copia.', en: 'Nothing is saved on this device yet: the copy goes in as it is.' });
  }

  // Ràdio Mellis keeps five plays and the premieres in IndexedDB 'mellis-radio', store 'shows':
  // { id, date, storyId, lang, readers, parts, takes: [Blob | null], premiere?, cover?: Blob }. Audio and photos
  // add up to at most RADIO_MAX_BYTES (a few minutes of voice is a few MB; an older show past the limit stays out),
  // both encoded as base64. Restore puts them back in one transaction.
  const RADIO_MAX_BYTES = 20 * 1024 * 1024;
  function radioDB() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('mellis-radio', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('shows', { keyPath: 'id' });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  const blobToData = (b) => new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res({ type: b.type, base64: String(fr.result).slice(String(fr.result).indexOf(',') + 1) });
    fr.onerror = () => rej(fr.error);
    fr.readAsDataURL(b);
  });
  const dataToBlob = ({ type, base64 }) => {
    const bin = atob(base64), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type });
  };
  async function collectRadio() {
    // radio: null = the recordings could not be read (no IndexedDB here): a restore of this file leaves them alone
    if (!window.indexedDB) return { radio: null };
    let shows;
    try {
      const d = await radioDB();
      shows = await new Promise((res, rej) => { const r = d.transaction('shows').objectStore('shows').getAll(); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
      d.close();
    } catch (e) { return { radio: null }; }
    shows.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const radio = [];
    let bytes = 0;
    for (const sh of shows) {
      const takes = Array.isArray(sh.takes) ? sh.takes : [];
      const size = [...takes, sh.cover].reduce((n, b) => n + (b instanceof Blob ? b.size : 0), 0);
      if (bytes + size > RADIO_MAX_BYTES) continue;
      bytes += size;
      const item = { ...sh, takes: await Promise.all(takes.map((b) => (b instanceof Blob ? blobToData(b) : null))) };
      if (sh.cover instanceof Blob) item.cover = await blobToData(sh.cover);
      radio.push(item);
    }
    return { radio, left: shows.length - radio.length };
  }
  // Both the preview and the restored data count just the premieres that
  // fit, or keep the current number when an older file leaves IndexedDB alone.
  function radioCount(data, extra) {
    const list = extra && Array.isArray(extra.radio) ? extra.radio : null;
    const count = list && window.indexedDB ? list.filter(sh => sh.premiere).length : store.get('mellis.radio.premieres', 0);
    if (count) data['radio.premieres'] = count;
    else delete data['radio.premieres'];
    return list;
  }
  async function restoreRadio(extra, file) {
    const list = radioCount(file.data, extra);
    if (!list || !window.indexedDB) return;
    const shows = list.map((sh) => {
      const item = { ...sh, takes: (sh.takes || []).map((x) => (x && x.base64 != null ? dataToBlob(x) : null)) };
      if (sh.cover && sh.cover.base64 != null) item.cover = dataToBlob(sh.cover);
      return item;
    });
    const d = await radioDB();
    try {
      await new Promise((res, rej) => {
        const tx = d.transaction('shows', 'readwrite'), st = tx.objectStore('shows');
        st.clear();
        shows.forEach((sh) => st.put(sh));
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
        tx.onabort = () => rej(tx.error || new Error('aborted'));
      });
    } finally { d.close(); }
  }

  // What a backup file holds, in the families' words, before they import it.
  function describeBackup(data, file) {
    const shows = radioCount(data, file && file.extra);
    const played = Array.isArray(data.played) ? data.played.length : 0;
    let prizes = 0;
    const W = window.Mellis.world;
    if (W) {
      // The island reads the device; for a moment it reads the file instead.
      const get = store.get;
      store.get = (key, def) => { const v = data[key.slice(STORE.length + 1)]; return v == null ? def : v; };
      try { prizes = W.held(); } finally { store.get = get; }
    }
    const out = [t({ ca: `Jocs jugats: ${played}`, es: `Juegos jugados: ${played}`, en: `Games played: ${played}` })];
    if (prizes) out.push(t({ ca: `Premis guanyats: ${prizes}`, es: `Premios ganados: ${prizes}`, en: `Prizes won: ${prizes}` }));
    const radio = shows && shows.length;
    if (radio != null) out.push(t({ ca: `Emissions de la Ràdio Mellis: ${radio}`, es: `Emisiones de Radio Mellis: ${radio}`, en: `Radio Mellis shows: ${radio}` }));
    return out;
  }

  // Sends a link with a few words to whoever they like: the phone's own sheet (WhatsApp, mail…), or both copied where there is none.
  // Resolves to 'shared', 'copied', or '' (cancelled).
  async function share(text, url) {
    if (navigator.share) {
      try { await navigator.share({ title: NAME, text, url }); return 'shared'; } catch (e) { return ''; }
    }
    try { await navigator.clipboard.writeText(`${text} ${url}`); return 'copied'; } catch (e) { prompt('', url); return ''; }
  }

  window.Mellis = {
    newHere,
    VERSION, ID, STORE, NAME, LANGS, get lang() { return L.lang; }, setLang, t, onLang: (fn) => L.onChange(fn),
    audio, sounds, moment, music, speak, spoken, hush, canSpeak, ownVoice, recorded, cast, isMuted, setMuted, mountControls, mascotsSVG, playfulMascots, face: setFace, confetti,
    onInstallable, install: () => Kit.install.prompt(), installHelp: () => Kit.install.help(), standalone: () => Kit.install.standalone(), round, starsHTML, store, pick, shuffle, fly, share, host, buzz, calm, busy: setBusy,
  };
  document.documentElement.lang = L.lang;
})();

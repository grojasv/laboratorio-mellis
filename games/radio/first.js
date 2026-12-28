// The first round (?go=1): her first tiny programme. She lends her voice to a lion (ROAAAR!) and to a little balloon (Hola!), and they say
// goodbye together. Then she puts it on the radio with the red button, and there the voices have been swapped: the lion opens his big mouth and
// out comes her «Hola!» on helium; the balloon opens its own and out comes her roar, so big that it flies all over the stage. That is what this
// game is: say a line for somebody, and laugh at how it sounds on the air.
// It uses the game's own microphone (hold it while you speak) and its theatre, and none of the plays. Nothing she records here is kept: it lives
// in memory while the page is open, and the shelf of her shows is not touched. With no microphone she holds the button and says it all the same,
// and on the air the phone does the voices.
//   RadioFirst(api) → { story, open, text, line, ready, voice(level), short, took(blob) }       (radio.js calls the last five from its microphone)
window.RadioFirst = function ({ $, wait, say, sfx, studio, openMic, closeMic, hasMic, keep, hear }) {
  const M = window.Mellis, L = (ca, es, en) => ({ ca, es, en });
  const TODAY = L('Avui la ràdio la fas tu!', '¡Hoy la radio la haces tú!', 'Today you make the radio!');
  const YES = L('Digues que sí, i el lleó tendrà la teva veu!', '¡Di que sí, y el león tendrá tu voz!', 'Say yes, and the lion will have your voice!');
  const HOLD = L('Mantén pitjat i fes de lleó!', '¡Mantén pulsado y haz de león!', 'Hold the button and be the lion!');
  const TIPS = [HOLD, L('Ara, fes de globus!', '¡Ahora, haz de globo!', 'Now be the balloon!'), L('I ara, tots dos!', '¡Y ahora, los dos!', 'And now, both of them!')];
  const SHORT = L('Mantén pitjat mentre parles!', '¡Mantén pulsado mientras hablas!', 'Keep holding while you speak!');
  const LOUDER = L("No t'he sentit. Acosta't i parla fort!", 'No te he oído. ¡Acércate y habla fuerte!', "I didn't hear you. Come closer and speak up!");
  const AIR = L('I ara, a la ràdio!', '¡Y ahora, a la radio!', 'And now, on the radio!');
  const ON = L('EN DIRECTE', 'EN DIRECTO', 'ON AIR'), RADIO = L('Ràdio Mellis', 'Radio Mellis', 'Radio Mellis');
  const DONE = L('Quin programa!', '¡Vaya programa!', 'What a show!');
  const LINES = [
    { who: 'lion', t: L('ROAAAR!', '¡ROAAAR!', 'ROAAAR!') },
    { who: 'balloon', t: L('Hola!', '¡Hola!', 'Hello!') },
    { who: 'both', t: L('Adéu!', '¡Adiós!', 'Bye-bye!') },
  ];

  // ---------- The two of them. --level opens their mouths ----------
  const INK = '#3a3a5c', o = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const p = (d, c, w) => `<path d="${d}" fill="${c}" ${o(w)}/>`, c = (x, y, r, f, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o(w)}/>`;
  const ring = (n, r, k, f) => Array.from({ length: n }, (_, i) => f(60 + r * Math.cos(i * 2 * Math.PI / n), 52 + r * Math.sin(i * 2 * Math.PI / n), k)).join('');
  const eyes = (r, k) => [47, 73].map((x) => c(x, 43, r, '#fff', 3) + `<circle cx="${x}" cy="44" r="${k}" fill="${INK}"/><circle cx="${x + 1.6}" cy="42" r="1.600" fill="#fff"/>`).join('');
  const LION = `<svg viewBox="0 0 120 134">${p('M92 116 Q116 112 108 88', 'none', 9)}<path d="M92 116 Q116 112 108 88" fill="none" stroke="#ffc65c" stroke-width="3.600" stroke-linecap="round"/>${c(107, 84, 8, '#d9702c')}
    ${p('M32 128 C26 96 40 78 60 78 C80 78 94 96 88 128 Z', '#ffc65c')}<path d="M46 126 C44 104 50 94 60 94 C70 94 76 104 74 126 Z" fill="#ffe7b0"/>
    ${ring(13, 38, 13, (x, y, k) => c(x, y, k, '#d9702c'))}<circle cx="60" cy="52" r="41" fill="#d9702c"/>
    ${c(33, 24, 9, '#ffc65c')}${c(87, 24, 9, '#ffc65c')}${p('M60 20 C82 20 93 34 92 52 C91 74 78 84 60 84 C42 84 29 74 28 52 C27 34 38 20 60 20 Z', '#ffc65c')}
    <ellipse cx="50" cy="62" rx="13" ry="10" fill="#fff3d6"/><ellipse cx="70" cy="62" rx="13" ry="10" fill="#fff3d6"/><path d="M48 66 q6 7 12 0 q6 7 12 0" fill="none" ${o(3.4)}/>
    <g class="mouth"><ellipse cx="60" cy="68" rx="15" ry="16" fill="#7a2140" ${o(3)}/><path d="M50 76 q10 -9 20 0 q-10 11 -20 0 z" fill="#ff8fab"/><path d="M50 57 l4 8 l4 -10 z M70 57 l-4 8 l-4 -10 z" fill="#fff"/></g>
    ${p('M53 52 H67 L60 60 Z', '#7a3b22', 3)}<circle cx="35" cy="58" r="5" fill="#ff5f7e" opacity=".45"/><circle cx="85" cy="58" r="5" fill="#ff5f7e" opacity=".45"/>
    <g class="calm-eyes">${eyes(6.5, 3.6)}</g><g class="wide-eyes">${eyes(10, 3.2)}</g>
    <g class="paws">${p('M30 100 C20 116 30 128 42 122 C48 116 46 104 42 98 Z M90 100 C100 116 90 128 78 122 C72 116 74 104 78 98 Z', '#ffc65c')}</g>
    <g class="shh">${p('M30 104 C28 80 40 58 58 56 C70 56 71 72 62 77 C52 82 46 92 44 106 Z', '#ffc65c')}${p('M90 104 C92 80 82 58 64 57 C51 57 50 73 59 78 C69 82 74 92 76 106 Z', '#ffc65c')}</g></svg>`;
  const BALLOON = `<svg viewBox="-3 -1 106 100">${M.world.def('radio').own.ART.balloon[0]}<g class="mouth"><ellipse cx="50" cy="54" rx="12" ry="10" fill="#7a2140" ${o(3)}/><path d="M43 58 q7 -6 14 0 q-7 7 -14 0 z" fill="#ff8fab"/></g></svg>`;

  const mic = $('mic'), tip = $('l-tip'), stage = $('scene'), sign = $('on-air');
  let phase = 'off', n = 0, ready = false, asking = 0, skip = null, heard = 0, asked = false, spoke = 0, takes = null, who = {}, bubble = null, over = false;

  const set = (el, on, off) => { if (off) el.classList.remove(...off.split(' ')); if (on) el.classList.add(...on.split(' ')); };
  const move = (el, frames, ms, more) => { if (!M.calm) el.querySelector('.pose').animate(frames, { duration: ms, easing: 'ease-in-out', ...more }); };
  const hop = (el) => move(el, [{ transform: 'none' }, { transform: 'scale(1.12,.84)', offset: 0.2 }, { transform: 'translateY(-16%) scale(.95,1.07)', offset: 0.55 }, { transform: 'scale(1.08,.9)', offset: 0.85 }, { transform: 'none' }], 560);
  const breathe = (el) => move(el, [{ transform: 'none' }, { transform: 'scale(1.14,1.2) translateY(-3%)', offset: 0.85 }, { transform: 'scale(1.1,1.14)' }], 850);
  const open = (el, level) => el.style.setProperty('--level', level.toFixed(2));
  const cast = () => (LINES[n].who === 'both' ? [who.lion, who.balloon] : [who[LINES[n].who]]);
  function talk(i, by, size = '') { bubble.className = `says ${by} ${size}`; bubble.dataset.i = i; text(); }
  const quiet = () => { bubble.className = 'says'; };
  const count = () => stage.querySelector('.announcement span');
  const finger = (on) => mic.classList.toggle('first-touch', on);

  // ---------- Before the first tap: the curtain is down, and the microphone waits for her ----------
  function start() {
    $('show').classList.add('writing', 'first');
    $('show').hidden = false;
    ['show-title', 'stage', 'credits', 'making', 'show-ctrl', 'show-end', 'live-line', 'live-nav'].forEach((id) => { $(id).hidden = true; });
    window.RadioTheatre.play([{ e: '' }, { e: '', sound: 'circus' }, { e: '🎩' }], -5, M.t(RADIO));
    stage.querySelector('.actor').outerHTML = `<div class="who lion out"><div class="pose">${LION}</div></div><div class="who balloon out"><div class="pose">${BALLOON}<b class="present">🎁</b></div></div><p class="says"></p>`;
    who = { lion: stage.querySelector('.who.lion'), balloon: stage.querySelector('.who.balloon') };
    bubble = stage.querySelector('.says');
    stage.hidden = sign.hidden = false;
    stage.after(mic, tip);
    mic.hidden = false;
    finger(true);
    text();
    setTimeout(() => { if (phase === 'off' && !asking) say(M.t(TODAY)); }, 450);
  }
  function text() {
    sign.textContent = M.t(ON);
    stage.querySelector('.announcement strong').textContent = M.t(RADIO);
    if (bubble.dataset.i) bubble.textContent = M.t(LINES[bubble.dataset.i].t);
    tip.textContent = phase === 'rec' ? M.t(TIPS[n]) : phase === 'air' ? M.t(AIR) : phase === 'off' ? M.t(TODAY) : '';
    if (!$('win').hidden) $('win-text').textContent = M.t(DONE);
  }
  const press = () => {
    if (phase === 'off') { if (!asking) turnOn(); else if (performance.now() - asking > 1500) skip(); } else if (phase === 'air') onAir();
  };
  mic.addEventListener('click', press);
  stage.addEventListener('click', press);       // the curtain has a big microphone on it too, and then a big radio
  // The phone asks for the microphone. A yes, a no, or nobody answering and she taps again: the programme goes on
  async function turnOn() {
    const mine = asking = performance.now();
    finger(false);
    M.hush();
    M.sounds.pop();
    setTimeout(() => { if (asking === mine) say(M.t(YES)); }, 350);
    await Promise.race([openMic().then(() => { if (over) closeMic(); }), new Promise((ok) => { skip = ok; })]);
    asking = 0;
    phase = 'wait';
    M.hush();
    text();
    stage.dataset.beat = -1;                    // up goes the curtain
    sfx('jingle');
    await wait(700);
    set(who.lion, '', 'out');
    await wait(900);
    line();
  }

  // ---------- Her three lines ----------
  function line() {
    phase = 'rec';
    heard = 0;
    ready = true;
    cast().forEach((el) => open(el, 0));
    talk(n, LINES[n].who);
    mic.classList.add('hold');                  // the finger goes down and stays there
    finger(true);
    text();
    if (!n && !asked) { asked = true; say(M.t(HOLD)); spoke = performance.now(); }
  }
  function voice(level) {
    if (level > 0.12) heard++;
    finger(false);
    cast().forEach((el) => open(el, Math.min(1, level * 1.6)));
  }
  function short() {                            // a tap, not a hold
    heard = 0;
    cast().forEach((el) => open(el, 0));
    finger(true);
    tip.textContent = '✋ ' + M.t(SHORT);
    if (performance.now() - spoke > 3000) { spoke = performance.now(); say(M.t(SHORT)); }
  }
  let again = false;
  async function took(blob) {
    ready = false;
    cast().forEach((el) => open(el, 0));
    if (blob && heard < 5 && !again) {          // nobody has said anything: once more, and only once
      again = true;
      line();
      say(M.t(LOUDER));
      return;
    }
    if (blob) keep(n, blob);
    cast().forEach(hop);
    await wait(650);
    quiet();
    n++;
    if (n === 1) { set(who.lion, 'left'); set(who.balloon, '', 'out'); M.sounds.whoosh(); await wait(900); }
    if (n < LINES.length) { await wait(150); line(); return; }
    // All said: down comes the curtain, and the microphone turns into the red button
    over = true;
    n = 2;
    closeMic();
    takes = hear();
    phase = 'wait';
    text();
    stage.dataset.beat = -5;
    await wait(1000);
    set(who.lion, '', 'left');
    set(who.balloon, 'out');
    phase = 'air';
    mic.textContent = count().textContent = '📻';
    mic.classList.replace('hold', 'red');
    finger(true);
    text();
    say(M.t(AIR));
  }
  // With no microphone the same button does the same: whoever it is moves the mouth while she holds it and speaks
  let from = 0;
  mic.addEventListener('pointerdown', (e) => {
    if (!ready || hasMic() || from) return;
    try { mic.setPointerCapture(e.pointerId); } catch (err) { /* not a real pointer */ }
    from = performance.now();
    M.hush();
    mic.classList.add('rec');
    (function tick() { if (!from) return; const t = (performance.now() - from) / 1000; voice(0.35 + 0.2 * Math.sin(t * 11) + 0.12 * Math.sin(t * 27)); requestAnimationFrame(tick); })();
  });
  const up = () => {
    if (!from) return;
    const held = performance.now() - from;
    from = 0;
    mic.classList.remove('rec');
    if (held < 400) { M.sounds.boing(); short(); } else { M.sounds.pop(); took(null); }
  };
  mic.addEventListener('pointerup', up);
  mic.addEventListener('pointercancel', up);

  // ---------- On the air, with the voices swapped ----------
  // Her take, faster (squeaky) or slower (deep), or several at once; the mouths follow it. Without one, the phone's voice, or only the noise
  async function speak(b, els, rates, spare) {
    const out = b && studio();
    let time = 1.1, levels = null;
    if (b) {
      time = Math.min(4, b.duration / Math.min(...rates));
      levels = window.RadioTheatre.envelope(b, b.duration / rates[0]);
      if (out) {
        const top = b.getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), 0.02), at = out.context.currentTime;
        for (const rate of rates) {
          const src = out.context.createBufferSource(), g = out.context.createGain();
          src.buffer = b;
          src.playbackRate.value = rate;
          g.gain.setValueAtTime(Math.min(12, 0.85 / top) / Math.sqrt(rates.length), at);
          g.gain.setValueAtTime(g.gain.value, at + time - 0.1);
          g.gain.linearRampToValueAtTime(0, at + time + 0.02);
          src.connect(g).connect(out);
          src.start(at);
          src.stop(at + time + 0.05);
        }
      }
    }
    const t0 = performance.now();
    let on = true;
    (function tick() {
      if (!on) return;
      const t = (performance.now() - t0) / 1000;
      els.forEach((el) => open(el, levels ? levels[Math.floor(t * 25)] || 0 : 0.6 + 0.3 * Math.sin(t * 15)));
      requestAnimationFrame(tick);
    })();
    await Promise.all([wait(time * 1000), b || !spare ? 0 : new Promise((ok) => say(M.t(spare.t), { pitch: spare.pitch, rate: 1, onend: ok }))]);
    on = false;
    els.forEach((el) => open(el, 0));
  }
  async function onAir() {
    const { lion, balloon } = who;
    phase = 'show';
    finger(false);
    M.hush();
    M.sounds.pop();
    text();
    mic.hidden = tip.hidden = true;             // all the room for the stage
    prize();
    const [roar, hello, bye] = await takes;
    for (let k = 3; k; k--) { stage.dataset.beat = -1 - k; count().textContent = k; sfx('count'); await wait(600); }
    sign.classList.add('lit');
    stage.dataset.beat = -1;
    sfx('jingle');
    await wait(1300);

    breathe(lion);
    await wait(850);
    talk(1, 'lion', 'small');
    await speak(hello, [lion], [1.65], { t: LINES[1].t, pitch: 2 });
    set(lion, 'oops');                          // was that him?
    sfx('boing');
    await wait(450);
    M.sounds.giggle();
    await wait(1100);
    quiet();
    set(lion, 'left');
    set(balloon, '', 'out');
    await wait(900);

    breathe(balloon);
    await wait(850);
    set(lion, 'scared', 'oops');
    talk(0, 'balloon', 'huge');
    stage.classList.add('shakes');
    sfx('roar');
    balloon.querySelector('.pose').getAnimations().forEach((a) => a.cancel());
    move(balloon, [{ transform: 'none' }, { transform: 'translate(-50%,-45%) rotate(-170deg) scale(1.1)' }, { transform: 'translate(-120%,20%) rotate(-330deg) scale(.95)' }, { transform: 'translate(-30%,30%) rotate(-500deg) scale(.85)' },
      { transform: 'translate(8%,-40%) rotate(-690deg) scale(.75)' }, { transform: 'translate(-85%,-20%) rotate(-880deg) scale(.65)' }, { transform: 'rotate(-1080deg) scale(.6)' }], 2300, { easing: 'linear' });
    await Promise.all([speak(roar, [balloon], [0.62]), wait(2300)]);
    stage.classList.remove('shakes');
    quiet();
    hop(balloon);
    M.sounds.giggle();
    await wait(800);
    set(lion, '', 'scared');
    hop(lion);
    await wait(700);

    talk(2, 'both');
    await speak(bye, [lion, balloon], [1.35, 1, 0.75], { t: LINES[2].t, pitch: 1.6 });
    await wait(350);
    quiet();
    stage.dataset.beat = 3;                     // applause, flowers and curtain
    sfx('applause');
    sfx('outro');
    hop(lion);
    hop(balloon);
    await wait(2900);
    last();
  }
  // Hers before the first note: the balloon itself. One star, as for any short play read alone. What she had chosen to play for stays chosen
  function prize() {
    const W = M.world, wanted = W.state().c.radio?.t;
    W.choose('radio', 'balloon');
    W.win('radio', 1);
    if (wanted && wanted !== 'balloon') W.choose('radio', wanted);
  }

  // ---------- The last card: the two of them with the parcel. A tap on one says it again ----------
  async function last() {
    const [roar, hello] = await takes;
    set(who.balloon, 'gives');
    stage.dataset.beat = 2;
    sign.classList.remove('lit');
    $('win-scene').append(stage);
    M.world.gift($('win-gift'), 'radio');
    $('win').hidden = false;
    text();
    M.sounds.win();
    M.confetti();
    let busy = false;
    stage.onclick = async (e) => {
      const el = e.target.closest('.who');
      if (!el || busy) return;
      busy = true;
      hop(el);
      if (el === who.lion) await speak(hello, [el], [1.65], { t: LINES[1].t, pitch: 2 });
      else { if (!roar) sfx('roar'); await speak(roar, [el], [0.62]); }
      busy = false;
    };
  }
  return { story: { id: 'first', lines: LINES }, open: start, text, line, voice, short, took, ready: () => ready };
};

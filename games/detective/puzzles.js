// The task of each trace: she reads what it says with her own hands. The questions come ready-made in clue.task (clues.js); a mount
// only draws them and owns its controls, playback and delayed callbacks.
(function () {
  'use strict';
  const M = window.Mellis, D = window.DClues, art = window.DArt, T = window.DTraces, words = window.DLabels;
  const { range } = D;
  const { ink, cream, honey, white, path, line, oval, dot, box, group, svg } = art.pen;
  const L = (ca, es, en) => M.t({ ca, es, en });
  const tile = x => '<span>' + x + '</span>';
  const say = text => M.speak(M.spoken(text), M.lang);
  const wait = (ms) => (M.calm ? 60 : ms);

  // ---------- Drawings ----------
  // someone in the dark, and the one thing that can be seen (in the same place as on the suspects' cards)
  function glimpse(bit, on) {
    const [x, y, w, h] = [[14, 34, 92, 46], [16, -2, 94, 50], [28, 78, 64, 38], [70, 92, 42, 40], [4, 78, 112, 58]][bit], shade = '#101a33';
    return path('M7 134C7 101 24 83 60 81C96 83 113 101 113 134Z', shade) + path('M16 59C16 36 34 24 60 24C86 24 104 36 104 59C110 80 85 91 60 91C35 91 10 80 16 59Z', shade) +
      art.thing(bit, on).replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
  }
  const night = (bit, on) => box(0, 0, 300, 200, 0, '#42598f') + box(0, 158, 300, 42, 0, '#5d4570') + line('M0 158H300', '#2c2548', 4) +
    box(20, 22, 72, 78, 6, '#1c2850', 6, '#c98a4e') + dot(66, 48, 15, '#fff3ba') + dot(73, 44, 13, '#1c2850') + line('M56 22V100M20 61H92', '#c98a4e', 4) +
    line('M232 0V34', '#2c2548', 4) + path('M206 62Q208 34 232 34Q256 34 258 62Z', honey, 4) + path('M204 62L96 200H300V104Z', '#fff0a83d') +
    group('translate(96 24) scale(1.28)', glimpse(bit, on)) + oval(48, 170, 34, 8, '#2c254855') + path('M30 168L34 138H62L66 168Z', '#c9684a', 4) + line('M48 138Q30 110 40 96M48 138Q62 112 58 100M48 138V104', '#5fae6e', 6);
  // what the photo shows to check the witnesses: [rain, night, door shut, candle lit]
  function evening([rain, dark, shut, lit]) {
    const sky = dark ? '#1c2850' : rain ? '#8ea3bd' : '#8fdcf5';
    return svg('0 0 260 128', box(0, 0, 260, 128, 0, dark ? '#3b4f7d' : '#f3d9a4') + box(0, 108, 260, 20, 0, '#8a5a3c') +
      box(14, 12, 92, 74, 5, sky, 5, '#b8763f') + (dark ? dot(38, 34, 10, '#fff3ba') + dot(43, 31, 9, sky) : rain ? '' : dot(40, 38, 13, '#ffd23d', 3, '#f29d1f') + line('M40 17V21M40 55V59M19 38H23M57 38H61M25 23L28 26M55 23L52 26M25 53L28 50M55 53L52 50', '#f29d1f', 3)) +
      (rain ? path('M52 40Q50 24 66 27Q74 15 86 26Q99 27 97 40Z', dark ? '#c4cede' : '#f4f7fb', 3) + line('M58 48L54 58M70 48L64 64M82 48L78 58M93 48L87 64M54 66L51 74M74 66L71 74', '#e2f6ff', 3.4) : '') + line('M60 12V86M14 49H106', '#b8763f', 3.4) +
      box(122, 74, 46, 8, 2, '#a4633d', 3) + line('M130 82V108M160 82V108', ink, 6) + line('M130 82V108M160 82V108', '#a4633d', 2.6) + box(139, 46, 12, 28, 2, cream, 2.6) + line('M145 46V41', ink, 2.4) +
      (lit ? dot(145, 34, 18, '#ffe98a55') + path('M145 22c8 9 7 17 0 17s-8-7 0-17z', honey, 2.6, '#d2691e') : line('M145 38Q139 31 146 26T144 14', dark ? '#c4cede' : '#8d8d99', 3)) +
      box(190, 22, 52, 86, 3, shut ? '#b06a3d' : '#161d38', 4) + (shut ? line('M200 32H232V60H200ZM200 70H232V100H200Z', '#7d4425', 3) + dot(234, 66, 3.6, honey, 2) : path('M190 22L172 30V120L190 108Z', '#b06a3d', 4) + dot(177, 72, 3, honey, 2)));
  }
  const clock = minutes => { const h = minutes / 60 % 12, m = minutes % 60, hand = (deg, len, w, c) => `<path transform="rotate(${deg} 60 60)" stroke="${c}" stroke-width="${w}" d="M60 60V${60 - len}"/>`;
    return svg('-4 -14 128 138', dot(60, -4, 8, 'none', 5, '#b8792e') + dot(60, 60, 57, honey, 4) + dot(60, 60, 49, white, 2.6) + range(12).map(i => { const a = Math.PI * i / 6; return T.words(60 + 39 * Math.sin(a), 64.5 - 39 * Math.cos(a), 12.5, i || 12); }).join('') +
      hand(h * 30, 21, 6, ink) + hand(m * 6, 34, 3.6, '#d23c44') + dot(60, 60, 4, ink) + line('M88 27L80 40L92 48', '#8fb7c9', 2.6)); };
  const tub = stain => svg('0 0 100 100', oval(50, 88, 36, 7, '#23314533') + path('M16 36H84L76 82Q50 94 24 82Z', '#8fa3b8', 4) + line('M20 54Q50 64 80 54', '#c9d6e2', 4) + oval(50, 36, 35, 12, art.stains[stain], 4) + oval(38, 34, 9, 3, '#ffffff90'));
  const weight = kg => { const s = { 20: 60, 10: 50, 5: 42, 2: 35, 1: 30 }[kg]; return `<span class="weight" style="--s:${s}">${svg('0 0 60 64', path('M22 18V12Q22 4 30 4Q38 4 38 12V18', 'none', 9) + path('M22 18V12Q22 4 30 4Q38 4 38 12V18', 'none', 4, '#8a99b3') + path('M13 18H47L57 60H3Z', '#66779a', 4) + line('M16 24L11 48', '#a8b6cf', 4) + T.words(30, 50, 25, kg, white))}</span>`; };
  // the shelf that broke, or the rope that held; its label waits for the number
  const held = (more, kg) => svg('0 0 150 96', more
    ? line('M14 6V34M136 6V34', ink, 6) + `<g class="half a">${path('M8 34H74L68 46L74 52H8Z', '#b06a3d', 4)}</g><g class="half b">${path('M142 34H78L72 44L79 52H142Z', '#b06a3d', 4)}</g>` + box(42, 62, 66, 30, 8, white, 4) + T.words(75, 84, 19, kg)
    : `<g class="rope">${line('M75 2V52', ink, 11) + line('M75 2V52', '#e3bf80', 5) + line('M71 12L79 18M71 24L79 30M71 36L79 42', '#a4793b', 2.6) + box(42, 52, 66, 30, 8, white, 4) + T.words(75, 74, 19, kg)}</g>`);
  function plan({ cols, rows, doors, target }, item) {
    const u = 60, walls = Object.entries(doors).map(([k, state]) => {
      const [a, b] = k.split('-').map(Number), side = b === a + 1, x = a % cols * u + (side ? u : 0), y = Math.floor(a / cols) * u + (side ? 0 : u);
      const cut = (p, q) => (side ? `M${x} ${y + p}V${y + q}` : `M${x + p} ${y}H${x + q}`);
      if (state === 'wall') return line(cut(0, u), '#35538a', 5);
      if (state === 'open') return line(cut(0, 16) + cut(44, u), '#35538a', 5);
      const cx = side ? x : x + 30, cy = side ? y + 30 : y;
      return line(cut(0, u), '#35538a', 5) + line(cut(15, 45), ink, 11) + line(cut(15, 45), '#c98a4e', 6) + group(`translate(${cx} ${cy}) scale(.62)`, path('M-8 -2V-9Q-8 -18 0 -18Q8 -18 8 -9V-2', 'none', 8) + path('M-8 -2V-9Q-8 -18 0 -18Q8 -18 8 -9V-2', 'none', 3.4, '#dfe6ee') + box(-13, -3, 26, 21, 5, honey, 3.4) + dot(0, 7, 3, ink));
    }).join('');
    return svg(`-4 -4 ${cols * u + 8} ${rows * u + 8}`, box(0, 0, cols * u, rows * u, 6, '#dcebfb') + range(cols * rows).filter(i => (i + Math.floor(i / cols)) % 2).map(i => box(i % cols * u, Math.floor(i / cols) * u, u, u, 0, '#c6dcf4')).join('') + walls + box(0, 0, cols * u, rows * u, 6, 'none', 6, '#35538a') +
      group(`translate(${target % cols * u + 30} ${Math.floor(target / cols) * u + 30})`, dot(0, 0, 23, '#fff3b8', 3, '#e5a52c') + `<text y="10" font-size="28" text-anchor="middle">${item}</text>`));
  }
  const arrow = d => `<i class="arrow" style="rotate:${d * 90}deg">${svg('0 0 40 40', path('M20 4L36 22H26V36H14V22H4Z', '#185965', 3))}</i>`;
  const ears = is => T.ears(is);

  // ---------- The worked examples: never the answer to the task on the screen ----------
  const EXAMPLES = {
    photo: () => ['🌳　🚂　🛤️', '🚂　🌳　🛤️', L('Toc l’arbre i el tren per canviar-los de lloc.', 'Toco el árbol y el tren para intercambiarlos.', 'I tap the tree and the train to swap them.')],
    mirror: () => { const w = L('MAR', 'MAR', 'SEA'); return [`<span class="flip">${w}</span>`, w + ' → 🌊', L('El mirall gira les lletres. Hi diu mar.', 'El espejo gira las letras. Dice mar.', 'The mirror flips the letters. It says sea.')]; },
    music: () => ['▶　🟠　🟣', '👆 🟠 → 🟣', L('Primer sona el taronja i després el lila. Repetesc aquest ordre.', 'Primero suena el naranja y después el morado. Repito ese orden.', 'Orange plays first, then purple. I tap them in that order.')],
    witness: () => ['📷 🍎<div>🐸 💬 🍐　🦔 💬 🍎</div>', '🐸 ✗', L('A la foto hi ha una poma. El granot diu una altra cosa: s’equivoca.', 'En la foto hay una manzana. La rana dice otra cosa: se equivoca.', 'There is an apple in the photo. The frog says something else, so the frog is wrong.')],
    tuft: clue => { const is = clue.is === 'white' ? 'grey' : 'white', no = is === 'white' ? 0 : 2, [a, b] = D.FUR[is]; const h = i => tile(art.headOnly(i, 0));
      return [`<div class="heads">${tile(T.pic(T.tuft(is)))}　${h(a) + h(no) + h(b)}</div>`, `<div class="heads">${h(a) + h(b)} ✓</div>`, L('Mir el color del pèl i toc tots els animals que el tenen.', 'Miro el color del pelo y toco todos los animales que lo tienen.', 'I look at the colour of the fur and tap every animal that has it.')]; },
    prints: () => { const s = turn => `<span style="rotate:${turn}deg">${svg('-5 0 70 70', T.sole('hand'))}</span>`; return [`<div class="heads">${s(130)}</div>`, `<div class="heads">${s(130)} = ${s(0)}</div>`, L('Gir la petjada dins el cap i cerc la mateixa forma.', 'Giro la huella en mi cabeza y busco la misma forma.', 'I turn the print around in my head and look for the same shape.')]; },
    shadow: () => [`<div class="heads">${tile(ears('long'))}</div>`, `<div class="heads">${tile(ears('long'))} → ${tile(art.headOnly(2, 0))}</div>`, L('Veig dues orelles llargues. Són d’un conill!', 'Veo dos orejas largas. ¡Son de un conejo!', 'I see two long ears. They belong to a rabbit!')],
    lock: () => [`<div class="dp-parts">${part(0, 2) + part(1, 1) + part(2, 5)}</div>`, '2 1 5', L('Dues centenes, una desena i cinc unitats. És el dos-cents quinze.', 'Dos centenas, una decena y cinco unidades. Es el doscientos quince.', 'Two hundreds, one ten and five ones. That is two hundred and fifteen.')],
    scales: () => [`<div class="heads">${weight(10) + weight(5)}</div>`, '10 + 5 = 15 kg', L('Deu i cinc fan quinze. Pesen quinze quilos.', 'Diez y cinco son quince. Pesan quince kilos.', 'Ten and five make fifteen. They weigh fifteen kilos.')],
    watch: () => [`<div class="heads big">${clock(630)}</div>`, '10:30', L('L’agulla curta ja ha passat del deu i la llarga apunta al sis. Són les deu i mitja.', 'La aguja corta ya ha pasado del diez y la larga apunta al seis. Son las diez y media.', 'The short hand is past ten and the long hand points to six. It is half past ten.')],
    route: (clue, level) => (level === 3
      ? [`<div class="heads">${rose()}</div><div class="dp-route">${step(1, 2, 3)}</div>🐾　🌷　⚽`, '🐾 → 🌷 → ⚽', L('L’est és a la dreta. Faig dos passos i arrib a la pilota.', 'El este está a la derecha. Doy dos pasos y llego al balón.', 'East is on the right. Two steps take me to the ball.')]
      : [`<div class="dp-route">${step(1, 2, 1)}</div>🐾　🌷　⚽`, '🐾 → 🌷 → ⚽', L('Faig dos passos a la dreta i arrib a la pilota.', 'Doy dos pasos a la derecha y llego al balón.', 'Two steps right take me to the ball.')]),
    reach: () => ['🐭 🔒 🧀 🚪 🐱', '🐭 ✗', L('El moix passa per la porta oberta. El ratolí té la porta tancada i no hi pot arribar.', 'El gato pasa por la puerta abierta. El ratón tiene la puerta cerrada y no puede llegar.', 'The cat walks through the open door. The mouse has a locked door and cannot get there.')],
    order: () => { const c = h => `<svg viewBox="0 0 30 60" style="width:26px">${box(9, 58 - h, 12, h, 2, cream, 2.6) + path(`M15 ${40 - h}c7 8 6 14 0 14s-7-6 0-14z`, honey, 2.2, '#d2691e')}</svg>`; return [`<div class="heads">${c(12) + c(38) + c(24)}</div>`, `<div class="heads">${c(38)} → ${c(24)} → ${c(12)}</div>`, L('La candela es va fent curta. La més llarga és la primera.', 'La vela se va haciendo corta. La más larga es la primera.', 'The candle gets shorter and shorter. The longest one comes first.')]; },
  };
  const part = (place, n) => `<span><b>${n}</b> ${M.t(words.parts[place][n === 1 ? 0 : 1])}</span>`;
  const step = (d, n, level) => `<span>${level === 3 ? `<b>${M.t(words.compass[d])}</b>` : arrow(d)} ${n}</span>`;
  const rose = () => `<span class="rose">${[0, 1, 2, 3].map(d => `<b>${M.t(words.compass[d])}</b>`).join('')}${svg('0 0 40 40', path('M20 2L25 15L38 20L25 25L20 38L15 25L2 20L15 15Z', honey, 2.4))}</span>`;

  // opts = { clue, level, people, item, wrong(), win() }
  function mount(el, { clue, level, people, item, wrong, win }) {
    const { kind, task } = clue;
    const root = document.createElement('div');
    root.className = `dp t-${kind} l${level}`;
    root.innerHTML = '<button type="button" class="dp-prompt"></button><div class="dp-pool"><div class="dp-scene"></div></div><div class="dp-keys"></div>';
    el.replaceChildren(root);
    const [prompt, pool, keys] = root.children, scene = pool.firstElementChild;
    const demo = document.createElement('dialog');
    demo.className = 'dp-demo';
    root.append(demo);
    const timers = new Set();
    let closed = false, busy = false, playing = false;
    function later(fn, ms) {
      const timer = setTimeout(() => { timers.delete(timer); if (!closed) fn(); }, ms);
      timers.add(timer);
    }
    function destroy() {
      closed = true;
      if (demo.open) demo.close();
      timers.forEach(clearTimeout);
      root.remove();
    }
    function help() {
      if (closed || busy || playing || demo.open) return;
      const [before, after, text] = EXAMPLES[kind](clue, level);
      demo.innerHTML = `<strong>${L('Exemple', 'Ejemplo', 'Example')}</strong><div class="sample">${before}</div><div class="result">${after}</div><p>${text}</p>`;
      const replay = () => {
        if (!M.calm) demo.querySelector('.result').animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { delay: 800, duration: 350, fill: 'backwards' });
        say(text);
      };
      button(demo, '↻ ' + L('Repeteix', 'Repetir', 'Replay'), replay);
      button(demo, L('Em toca!', '¡Mi turno!', 'My turn!'), () => demo.close());
      demo.showModal();
      replay();
    }
    demo.onclose = () => { if (!closed) M.hush(); };
    function ask(question) {
      prompt.innerHTML = `<span aria-hidden="true">🔊</span><span>${question}</span>`;
      prompt.onclick = () => { if (!closed && !busy && !playing) say(question); };
      say(question);
    }
    function button(container, html, action, label) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.innerHTML = html;
      if (label) btn.setAttribute('aria-label', label);
      btn.onclick = () => { if (!closed && !busy && !playing) action(btn); };
      container.append(btn);
      return btn;
    }
    // No answer feedback until the round has counted the miss and finished its pause. show() draws the answer and says how long its
    // little scene lasts.
    async function check(correct, show, retry) {
      if (busy || closed) return;
      busy = true;
      if (!correct) {
        const result = await wrong();
        if (closed || result.out) return;
        if (!result.reveal) {
          busy = false;
          if (retry) retry();
          return;
        }
      }
      root.classList.add('dp-solved');
      if (correct) M.sounds.match();
      const ms = show() || 700;
      later(win, correct ? wait(ms) : Math.max(2000, ms));
    }
    function choices(values, right, draw, label, show = () => 0) {
      const made = values.map((value, i) => button(keys, draw(value), () => check(value === right, () => {
        made[values.indexOf(right)].classList.add('dp-right');
        return show();
      }), label && label(value, i)));
      return made;
    }
    // A ✓ that only marks something new: checking the same mistake twice in a row costs nothing.
    function submit(solved, show) {
      const ok = button(keys, '✓', () => { ok.disabled = true; check(solved(), show); }, L('Comprova', 'Comprueba', 'Check'));
      ok.className = 'dp-ok';
      ok.disabled = true;
      return () => { ok.disabled = false; };
    }
    const option = (v, i) => M.t(words.option) + ' ' + (i + 1);
    const hop = target => { if (!M.calm && target) target.animate([{ translate: '0 0' }, { translate: '0 -14px', scale: '1.06' }, { translate: '0 0' }], { duration: 480, easing: 'ease-out' }); };

    // Pictures in the wrong places: tap two and they change over.
    function swapper(order, draw, label, changed) {
      let held = null;
      const list = order.slice(), slots = list.map((n, i) => button(scene, draw(n, i), btn => {
        M.sounds.pop();
        if (held === null) { held = i; btn.classList.add('dp-held'); return; }
        const from = held;
        held = null;
        slots[from].classList.remove('dp-held');
        if (from === i) return;
        const a = slots[from].getBoundingClientRect(), b = btn.getBoundingClientRect();
        [list[from], list[i]] = [list[i], list[from]];
        paint();
        if (!M.calm) [[slots[from], b, a], [btn, a, b]].forEach(([s, p, q]) => s.animate([{ translate: `${p.x - q.x}px ${p.y - q.y}px` }, { translate: '0 0' }], { duration: 260, easing: 'ease-out' }));
        changed();
      }, label + ' ' + (i + 1)));
      function paint() { slots.forEach((s, i) => { s.innerHTML = draw(list[i], i); }); }
      return { slots, solved: () => list.every((n, i) => n === i), finish() { list.sort((a, b) => a - b); slots.forEach(s => s.classList.remove('dp-held')); paint(); } };
    }
    // Sound and light carry exactly the same information. It can always be played again, even muted.
    function playback(beats, light, sound, reset) {
      const play = button(scene, '▶', () => {
        playing = true;
        M.hush();
        if (reset) reset();
        play.disabled = true;
        keys.inert = true;
        beats.forEach((value, i) => {
          const pulse = () => { sound(value); const target = light(value); target.classList.add('dp-lit'); later(() => target.classList.remove('dp-lit'), 345); };
          if (i) later(pulse, i * 570); else pulse();   // the first one inside the tap itself, so iOS lets it sound
        });
        later(() => { playing = false; play.disabled = false; keys.inert = false; }, beats.length * 570);
      }, L('Torna a tocar', 'Volver a tocar', 'Play again'));
      play.className = 'dp-play';
      keys.inert = true;
      keys.classList.add('dp-wait');
      play.addEventListener('click', () => keys.classList.remove('dp-wait'), { once: true });
    }
    function note(n) {
      const ac = M.isMuted() ? null : M.audio();
      if (!ac) return;
      [1, 3, 5.4].forEach((k, i) => {   // the comb of a music box: a clear note with a little bell in it
        const o = ac.createOscillator(), gain = ac.createGain(), now = ac.currentTime;
        o.frequency.value = [523, 659, 784, 1047][n - 1] * k;
        gain.gain.setValueAtTime(.16 / (1 + i * 3), now);
        gain.gain.exponentialRampToValueAtTime(.0001, now + .7 / (i + 1));
        o.connect(gain).connect(ac.destination);
        o.start(now); o.stop(now + .72);
      });
    }

    const GAMES = {
      photo() {
        ask(L('Toca dos trossos per canviar-los de lloc.', 'Toca dos trozos para cambiarlos.', 'Tap two pieces to swap them.'));
        const { cols, order } = task, rows = order.length / cols, w = 300 / cols, h = 200 / rows, picture = night(clue.bit, clue.on);
        scene.style.setProperty('--cols', cols);
        const wake = submit(() => s.solved(), () => { s.finish(); hop(scene); return 1100; });
        const s = swapper(order, n => svg(`${n % cols * w} ${Math.floor(n / cols) * h} ${w} ${h}`, picture), M.t(words.piece), wake);
      },
      mirror() {
        ask(L('Neteja el mirall, llegeix i toca el dibuix.', 'Limpia el espejo, lee y toca el dibujo.', 'Wipe the mirror, read it and tap the picture.'));
        const text = M.t(words.mirror[clue.bit][clue.on ? 0 : 1]);
        scene.innerHTML = `<div class="glass"><span class="flip">${text.split(' ').map(tile).join('')}</span><canvas tabindex="0" role="button" aria-label="${M.t(words.wipe)}"></canvas></div>`;
        const fog = scene.querySelector('canvas'), c = fog.getContext('2d'), wiped = new Set();
        const W = fog.width = 300, H = fog.height = 200;
        c.fillStyle = '#cfe0e6'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#ffffff70';
        for (let i = 0; i < 60; i++) { c.beginPath(); c.arc((i * 73) % W, (i * 47) % H, 4 + i % 9, 0, 7); c.fill(); }
        c.globalCompositeOperation = 'destination-out';
        c.lineWidth = 62; c.lineCap = 'round';
        keys.inert = true; keys.classList.add('dp-wait');
        let last = null;
        const clear = () => { if (fog.classList.contains('gone')) return; fog.classList.add('gone'); keys.inert = false; keys.classList.remove('dp-wait'); M.sounds.clink(); };
        const rub = e => {
          const r = fog.getBoundingClientRect(), p = [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
          c.beginPath(); c.moveTo(...(last || p)); c.lineTo(p[0] + .1, p[1]); c.stroke();
          last = p;
          for (let x = 0; x < 10; x++) for (let y = 0; y < 5; y++) if (Math.hypot(x * 30 + 15 - p[0], y * 40 + 20 - p[1]) < 36) wiped.add(x + '-' + y);
          if (wiped.size > 27) clear();
        };
        fog.onpointerdown = e => { last = null; rub(e); try { fog.setPointerCapture(e.pointerId); } catch (err) { /* gone already */ } };
        fog.onpointermove = e => { if (last && (e.buttons || e.pointerType !== 'mouse')) rub(e); };
        fog.onpointerup = fog.onpointercancel = () => { last = null; };
        fog.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clear(); } };
        const right = task.options.find(o => o.bit === clue.bit && o.on === clue.on);
        choices(task.options, right, o => art.thing(o.bit, o.on), option, () => { clear(); scene.querySelector('.flip').classList.add('turned'); return 1200; });
      },
      music() {
        ask(L('Toca el triangle i repeteix les notes en ordre.', 'Pulsa el triángulo y repite las notas en orden.', 'Press play and repeat the notes in order.'));
        scene.innerHTML = `<div class="music-box"><i>${art.thing(clue.bit, clue.on)}</i>${svg('0 0 200 90', path('M6 26H194V84H6Z', '#c2476b', 5) + box(0, 14, 200, 16, 5, '#8c2c4d', 5) + dot(100, 56, 11, honey, 4) + line('M24 44Q34 62 44 44T64 44M136 44Q146 62 156 44T176 44', '#ff9db9', 4))}</div><div class="dp-slots" aria-live="polite"></div>`;
        const slots = scene.lastElementChild;
        let entered = [];
        const update = () => { slots.innerHTML = task.tune.map((_, i) => `<span class="n${entered[i] || 0}">${entered[i] ?? '·'}</span>`).join(''); };
        const reset = () => { entered = []; update(); };
        const made = range(task.notes).map(i => { const b = button(keys, i + 1, () => {
          note(i + 1);
          entered.push(i + 1);
          update();
          // marked all together, so no correct beginning leaks on a miss
          if (entered.length === task.tune.length) check(entered.every((v, k) => v === task.tune[k]), () => { entered = task.tune; update(); scene.firstElementChild.classList.add('up'); return 1500; }, reset);
        }); b.className = 'n' + (i + 1); return b; });
        button(keys, '⌫', () => { entered.pop(); update(); }, L('Esborra', 'Borrar', 'Erase')).className = 'dp-undo';
        update();
        playback(task.tune, value => made[value - 1], note, reset);
      },
      witness() {
        ask(L('Un testimoni s’equivoca. Mira la foto i toca’l.', 'Un testigo se equivoca. Mira la foto y tócalo.', 'One witness is wrong. Look at the photo and tap them.'));
        scene.innerHTML = `<div class="snap">${evening(task.state)}</div>`;
        const free = range(20).filter(id => !people.some(p => p.id === id));
        const text = l => [M.t(D.FACTS[l.fact][l.says ? 'yes' : 'no']), M.t(l.nothing != null ? D.NOTHING[l.nothing] : D.WEAR[l.bit][l.on ? 0 : 1])];
        const wrongOne = task.lines.find(l => l.says !== task.state[l.fact]);
        const rows = task.lines.map((l, i) => {
          keys.insertAdjacentHTML('beforeend', '<div class="said"></div>');
          const row = keys.lastElementChild, [a, b] = text(l);
          button(row, `${tile(art.headOnly(free[(i * 5 + clue.bit) % free.length], 0))}<span class="tells">${a} <b>${b}</b></span>`, () => check(l === wrongOne, () => {
            rows.forEach((r, k) => r.classList.add(task.lines[k] === wrongOne ? 'untrue' : task.lines[k].nothing == null ? 'dp-right' : 'so'));
            return 1500;
          }));
          button(row, '🔊', () => say(a + ' ' + b), M.t(words.option) + ' ' + (i + 1) + ' 🔊').className = 'ear';
          return row;
        });
      },
      tuft() {
        ask(L('Toca tots els animals amb aquest pèl.', 'Toca todos los animales con este pelo.', 'Tap every animal with this fur.'));
        scene.innerHTML = `<div class="lens">${T.pic(T.tuft(clue.is))}</div><div class="heads-grid${task.animals.length > 4 ? ' six' : ''}"></div>`;
        const chosen = new Set(), right = id => D.FUR[clue.is].includes(id), grid = scene.lastElementChild;
        const made = task.animals.map((id, i) => button(grid, art.headOnly(id, 0), btn => {
          M.sounds.pop();
          if (chosen.has(id)) chosen.delete(id); else chosen.add(id);
          btn.classList.toggle('dp-on', chosen.has(id));
          btn.setAttribute('aria-pressed', chosen.has(id));
          if (chosen.size) wake(); else keys.querySelector('.dp-ok').disabled = true;
        }, window.DCases.characterName(id)));
        const wake = submit(() => task.animals.every(id => right(id) === chosen.has(id)), () => {
          made.forEach((b, i) => { const yes = right(task.animals[i]); b.classList.remove('dp-on'); b.classList.toggle('dp-right', yes); b.classList.toggle('dim', !yes); if (yes) hop(b); });
          return 1200;
        });
      },
      prints() {
        ask(L('Toca la pota que ha deixat la petjada.', 'Toca la pata que ha dejado la huella.', 'Tap the foot that left this print.'));
        scene.innerHTML = `<div class="ground">${[0, 1, 2].map(i => `<i style="--i:${i};rotate:${task.turn}deg">${svg('-5 0 70 70', T.sole(clue.is, '#9fdcff', '#2b6e9c'))}</i>`).join('')}</div>`;
        choices(task.options, clue.is, k => svg('-5 0 70 70', T.sole(k)), option, () => { scene.firstElementChild.classList.add('walk'); return 1300; });
      },
      shadow() {
        ask(L('Mou el llum i mira l’ombra. Quines orelles té?', 'Mueve la luz y mira la sombra. ¿Qué orejas tiene?', 'Move the lamp and look at the shadow. Which ears are they?'));
        scene.innerHTML = `<div class="wall"><div class="cast">${ears(clue.is)}</div></div><input type="range" min="0" max="100" value="4" aria-label="${M.t(words.lamp)}">`;
        const cast = scene.querySelector('.cast'), lamp = scene.querySelector('input'), sweet = 40 + (clue.is === 'sharp' ? 26 : 12);
        keys.classList.add('dp-wait');
        const move = () => { const off = Math.abs(lamp.value - sweet); cast.style.transform = `scale(${1 + off / 34}) skewX(${(lamp.value - sweet) / 2.4}deg)`; cast.style.filter = `blur(${Math.max(0, off - 8) / 5}px)`; };
        lamp.oninput = () => { keys.classList.remove('dp-wait'); move(); };
        move();
        choices(task.options, clue.is, is => T.ears(is), option, () => { lamp.value = sweet; move(); cast.classList.add('wink'); return 1300; }).forEach(b => b.classList.add('ears'));
      },
      lock() {
        ask(L('Posa el número al pany.', 'Pon el número en el candado.', 'Set the number on the lock.'));
        scene.innerHTML = `<div class="dp-parts">${task.parts.map(p => part(p, task.digits[p])).join('')}</div>`;
        const now = [0, 0, 0];
        keys.innerHTML = '<div class="wheels"></div>';
        const wheels = keys.firstElementChild, faces = [];
        const turn = (i, by) => {
          now[i] = (now[i] + by + 10) % 10;
          M.sounds.tick();
          faces[i].innerHTML = `<i>${(now[i] + 9) % 10}</i><b>${now[i]}</b><i>${(now[i] + 1) % 10}</i>`;
          if (!M.calm) [...faces[i].children].forEach(c => c.animate([{ translate: `0 ${by * 60}%` }, { translate: '0 0' }], 130));
          if (now.some(Boolean)) wake();
        };
        now.forEach((_, i) => {
          wheels.insertAdjacentHTML('beforeend', '<div class="wheel"></div>');
          const wheel = wheels.lastElementChild, name = M.t(words.parts[i][1]);
          button(wheel, '▲', () => turn(i, 1), name + ' +');
          wheel.insertAdjacentHTML('beforeend', '<span class="face" aria-live="polite"><i>9</i><b>0</b><i>1</i></span>');
          faces[i] = wheel.lastElementChild;
          button(wheel, '▼', () => turn(i, -1), name + ' −');
        });
        const wake = submit(() => now.every((n, i) => n === task.digits[i]), () => {
          faces.forEach((f, i) => { f.innerHTML = `<i></i><b>${task.digits[i]}</b><i></i>`; });
          wheels.classList.add('dp-right', 'opened');
          M.sounds.clink();
          return 1100;
        });
      },
      scales() {
        ask(L('Suma els pesos. Quants quilos són?', 'Suma las pesas. ¿Cuántos kilos son?', 'Add up the weights. How many kilos is that?'));
        const more = clue.is === 'more';
        scene.innerHTML = `<div class="pan">${task.weights.map(weight).join('')}</div><div class="held">${held(more, '? kg')}</div>`;
        choices(task.options, clue.limit, n => n + ' kg', null, () => { const h = scene.lastElementChild; h.innerHTML = held(more, clue.limit + ' kg'); h.classList.add(more ? 'snap-it' : 'swing'); if (more) M.sounds.boing(); return 1500; });
      },
      watch() {
        ask(L('Toca l’hora que marca el rellotge.', 'Toca la hora que marca el reloj.', 'Tap the time shown on the clock.'));
        scene.innerHTML = clock(clue.at);
        choices(task.options, clue.at, T.hhmm, null, () => { hop(scene.firstElementChild); return 800; });
      },
      route() {
        const { size, start, end, moves, tubs, things } = task, compass = level === 3;
        ask(compass ? L('Surt de les petjades, segueix la brúixola i toca on arribes.', 'Desde las huellas, sigue la brújula y toca adónde llegas.', 'Follow the compass from the paw prints. Tap where you land.')
          : L('Surt de les petjades, segueix les fletxes i toca on arribes.', 'Desde las huellas, sigue las flechas y toca adónde llegas.', 'Follow the arrows from the paw prints. Tap where you land.'));
        scene.innerHTML = `<div class="dp-route">${moves.map(([d, n]) => step(d, n, level)).join('')}${compass ? rose() : ''}</div><div class="map" style="--n:${size}"></div>`;
        const map = scene.lastElementChild, cells = range(size * size).map(c => {
          const alt = (c + Math.floor(c / size) * (size + 1)) % 2 ? ' class="alt"' : '';
          if (tubs[c]) return button(map, tub(tubs[c]), () => check(c === end, walk), `${M.t(words.row)} ${Math.floor(c / size) + 1}, ${M.t(words.column)} ${c % size + 1}`);
          map.insertAdjacentHTML('beforeend', `<span${alt}>${c === start ? svg('-5 0 70 70', T.sole('paw')) : things[c] != null ? ['🌳', '🌷', '🪵', '🍄', '🪨'][things[c]] : ''}</span>`);
          return map.lastElementChild;
        });
        function walk() {
          let at = start, t = 0;
          for (const [d, n] of moves) for (let i = 0; i < n; i++) {
            at += [-size, 1, size, -1][d];
            const cell = cells[at];
            later(() => { cell.classList.add('trod'); cell.style.setProperty('--turn', d * 90 + 'deg'); M.sounds.tick(); }, t += wait(150));
          }
          later(() => { cells[end].classList.add('dp-right'); hop(cells[end]); }, t);
          return t + 800;
        }
        keys.remove();
      },
      reach() {
        ask(L('Les portes amb pany no s’obren. Qui no podia arribar al tresor?', 'Las puertas con candado no se abren. ¿Quién no podía llegar al tesoro?', 'Doors with a padlock do not open. Who could not get to the treasure?'));
        const { cols, rows, seat, doors, target } = task;
        scene.innerHTML = `<div class="plan" style="--cols:${cols};--rows:${rows}">${plan(task, item)}</div>`;
        const board = scene.firstElementChild, made = {};
        for (const p of people) {
          const r = seat[p.id];
          const b = made[p.id] = button(board, art.headOnly(p.id, p.look & 3), () => check(p.id === clue.not, () => {
            made[clue.not].classList.add('dp-right');
            // everybody else walks to the treasure, room by room
            for (const q of people) if (q.id !== clue.not) visit(q.id);
            return 1700;
          }), p.name);
          b.style.left = (seat[p.id] % cols + .5) / cols * 100 + '%';
          b.style.top = (Math.floor(r / cols) + .5) / rows * 100 + '%';
        }
        function visit(id) {
          const from = { [seat[id]]: null }, line = [seat[id]];
          for (const a of line) for (const k of Object.keys(doors)) { const [x, y] = k.split('-').map(Number), b = x === a ? y : y === a ? x : null; if (b !== null && doors[k] === 'open' && !(b in from)) { from[b] = a; line.push(b); } }
          const way = [];
          for (let r = target; r != null; r = from[r]) way.unshift(r);
          if (!M.calm) made[id].animate(way.map(r => ({ left: (r % cols + .5) / cols * 100 + '%', top: (Math.floor(r / cols) + .5) / rows * 100 + '%' })).concat({ left: (target % cols + .5) / cols * 100 + '%', top: (Math.floor(target / cols) + .5) / rows * 100 + '%', opacity: 0, scale: .4 }), { duration: 1300, fill: 'forwards', easing: 'ease-in-out' });
        }
        keys.remove();
      },
      order() {
        ask(L('Ordena les fotos: mira la candela.', 'Ordena las fotos: mira la vela.', 'Put the photos in order: look at the candle.'));
        
        const wake = submit(() => s.solved(), () => { s.finish(); s.slots.forEach((b, i) => later(() => { hop(b); M.sounds.pop(); }, i * 260)); return s.slots.length * 260 + 700; });
        const s = swapper(task.order, (n, i) => T.photo(task.photos[n]) .replace(/^/, '<svg viewBox="0 0 120 100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">') + `</svg><b>${i + 1}</b>`, M.t(words.photo), wake);
      },
    };
    GAMES[kind]();
    return { destroy, help };
  }
  window.DPuzzles = { mount, glimpse, evening, clock, tub, plan };
})();

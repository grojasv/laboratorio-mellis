// One puzzle per piece of evidence. A mount owns its controls, playback and delayed callbacks.
(function () {
  'use strict';
  const M = window.Mellis;
  const { pick, shuffle } = M;
  const L = (ca, es, en) => M.t({ ca, es, en });
  const icons = ['🔦', '🔎', '🎹', '🪞', '🖼️', '🔔', '🐾', '💬', '🔐', '🧣', '📸', '🌙', '🗝️', '🕰️', '💎'];
  const objects = ['🎒', '🍓', '🚲', '🦋', '🐚', '🍄', '🐞', '🍎', '🧸', '🌂', '🎩', '🌻', '🌵', '🍪', '🎁', '🎈'];
  const range = n => Array.from({ length: n }, (_, i) => i);
  const sample = (items, n) => shuffle([...items]).slice(0, n);
  const tile = x => '<span>' + x + '</span>';
  const svg = (box, content) => '<svg aria-hidden="true" viewBox="' + box + '">' + content + '</svg>';
  const say = text => M.speak(M.spoken(text), M.lang);
  const list = (n, count, min = 1) => {
    const start = Math.max(min, n - pick(range(count)));
    return range(count).map(i => start + i);
  };

  // Worked examples use their own objects. Keep the sample clock off the answer buttons.
  function example(id, keys) {
    const word = L('MAR', 'MAR', 'SEA');
    const mirror = '<span style="display:inline-block;transform:scaleX(-1)">' + word + '</span>';
    return [
      ['🔦　🪙 🍄 🪙', '🪙 🪙 → 2', L('Amb la llum trobo dues monedes. Toco el dos.', 'Con la luz encuentro dos monedas. Toco el dos.', 'I find two coins with the light. I tap two.')],
      ['◎　　◉　◎', '◎ = ◎', L('Busco el mateix centre buit.', 'Busco el mismo centro vacío.', 'I match the empty centres.')],
      ['▶　🟠　🟣', '👆 🟠 → 🟣', L('Primer sona el taronja i després el lila. Repeteixo aquest ordre.', 'Primero suena el naranja y después el morado. Repito ese orden.', 'Orange plays first, then purple. I tap them in that order.')],
      [mirror, word, L('El mirall gira les lletres. Hi diu mar.', 'El espejo gira las letras. Dice mar.', 'The mirror flips the letters. It says sea.')],
      ['🌳　🚂　🛤️', '🚂　🌳　🛤️', L('Toco l’arbre i el tren per intercanviar-los.', 'Toco el árbol y el tren para intercambiarlos.', 'I tap the tree and the train to swap them.')],
      ['▶　🥁 🥁 🥁', '👆 3', L('Sento tres cops. Toco el tres.', 'Oigo tres golpes. Toco el tres.', 'I hear three beats. I tap three.')],
      ['🐾　🌷　⚽', '→ →　⚽', L('Faig dos passos a la dreta i arribo a la pilota.', 'Doy dos pasos a la derecha y llego al balón.', 'Two steps right take me to the ball.')],
      ['📷　🍐 🍇', '🐥 💬 🍋', L('La llimona no surt a la foto. Trio el pollet que l’ha vist.', 'El limón no sale en la foto. Elijo al pollito que lo ha visto.', 'There’s no lemon in the photo. I pick the chick who saw one.')],
      ['🍎 = 5　🍐 = 6', '🍐 🍎 → 6 5', L('Pera i poma. Toco sis i després cinc.', 'Pera y manzana. Toco seis y después cinco.', 'Pear then apple. I tap six, then five.')],
      ['🍉 🍋 🍉 ❓', '🍉 🍋 🍉 🍋', L('Després de la síndria sempre ve la llimona.', 'Después de la sandía siempre viene el limón.', 'Lemon always comes after watermelon.')],
      ['🚗 🚙 🚗', '🚗 🚜 🚗', L('Al mig ara hi ha un tractor. El toco.', 'En el centro ahora hay un tractor. Lo toco.', 'The middle car became a tractor. I tap the tractor.')],
      ['<span style="filter:brightness(0)">🦒</span>', '🦒', L('El coll llarg em diu que és una girafa.', 'El cuello largo me dice que es una jirafa.', 'The long neck tells me it’s a giraffe.')],
      ['🔒　▃ ▇ ▃', '🗝️　▃ ▇ ▃', L('La dent més llarga va al mig.', 'El diente más largo va en el centro.', 'The tallest tooth goes in the middle.')],
      [...keys.children].some(b => b.textContent === '5:00')
        ? ['🕙', '10:00', L('L’agulla curta apunta al deu i la llarga al dotze. Són les deu.', 'La aguja corta apunta al diez y la larga al doce. Son las diez.', 'The short hand points to ten and the long hand to twelve. It’s ten o’clock.')]
        : ['🕔', '5:00', L('L’agulla curta apunta al cinc i la llarga al dotze. Són les cinc.', 'La aguja corta apunta al cinco y la larga al doce. Son las cinco.', 'The short hand points to five and the long hand to twelve. It’s five o’clock.')],
      ['🍒 🍒 🍒 🍒', '🍒 🍒 → 4 − 2 = 2', L('De quatre cireres en queden dues. En falten dues.', 'De cuatro cerezas quedan dos. Faltan dos.', 'Four cherries, two left. Two are missing.')],
    ][id];
  }

  function mount(el, { id, level = 1, wrong, win }) {
    const root = document.createElement('div');
    root.className = 'dp dp-' + id;
    root.innerHTML = '<button type="button" class="dp-prompt"></button><div class="dp-scene"></div><div class="dp-keys"></div>';
    el.replaceChildren(root);
    const [prompt, scene, keys] = root.children;
    const demo = document.createElement('dialog');
    demo.className = 'dp-demo';
    const show = button(root, '💡 ' + L('Mostra-m’ho', 'Muéstrame', 'Show me'), () => {
      const [before, after, line] = example(id, keys);
      demo.innerHTML = `<strong>${L('Exemple', 'Ejemplo', 'Example')}</strong>
        <div class="sample">${before}</div><div class="result">${after}</div><p>${line}</p>`;
      const replay = () => {
        const result = demo.querySelector('.result');
        if (!M.calm) result.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1 }], { delay: 800, duration: 350, fill: 'backwards' });
        say(line);
      };
      button(demo, '↻ ' + L('Repeteix', 'Repetir', 'Replay'), replay);
      button(demo, L('Em toca!', '¡Mi turno!', 'My turn!'), () => demo.close());
      demo.showModal();
      replay();
    });
    show.className = 'dp-help';
    root.append(demo);
    demo.onclose = () => { if (!closed) { M.hush(); show.focus(); } };
    const timers = new Set();
    let closed = false, busy = false, playing = false, audio;
    function later(fn, ms) {
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (!closed) fn();
      }, ms);
      timers.add(timer);
    }
    function cleanup() {
      closed = true;
      if (demo.open) demo.close();
      timers.forEach(clearTimeout);
      if (audio) audio.close();
      root.remove();
    }
    function ask(question) {
      prompt.innerHTML = '<span aria-hidden="true">🔊</span><span>' + question + '</span>';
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
    // No answer feedback until the round has counted the miss and finished its pause.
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
      show();
      later(win, correct ? 430 : 2000);
    }
    function choices(values, answer, draw = String, label) {
      let right;
      values.forEach((value, i) => {
        const btn = button(keys, draw(value), () => check(value === answer, () => {
          right.classList.add('dp-right');
          root.classList.add('dp-solved');
        }), label && label + ' ' + (i + 1));
        if (value === answer) right = btn;
      });
    }
    // Multi-tap codes are marked together, so no correct-prefix hint leaks on a first miss.
    function sequence(values, answer, play) {
      const slots = document.createElement('div');
      slots.className = 'dp-slots';
      slots.setAttribute('aria-live', 'polite');
      scene.append(slots);
      let entered = [];
      function update() {
        slots.innerHTML = answer.map((_, i) => tile(entered[i] ?? '·')).join('');
      }
      function reset() { entered = []; update(); }
      values.forEach(value => button(keys, value, () => {
        if (play) play(value);
        entered.push(value);
        update();
        if (entered.length === answer.length) {
          check(entered.every((v, i) => v === answer[i]), () => {
            entered = answer;
            update();
            slots.classList.add('dp-right');
          }, reset);
        }
      }));
      button(keys, '⌫', () => { entered.pop(); update(); }, L('Esborra', 'Borrar', 'Erase')).className = 'dp-undo';
      update();
      return reset;
    }
    const count = level === 1 ? 3 : 4;
    const option = L('Opció', 'Opción', 'Option');

    function flashlight() {
      ask(L('Mou la llum. Quantes claus hi ha?', 'Mueve la luz. ¿Cuántas llaves hay?', 'Move the light. How many keys?'));
      const n = pick(range(level + 2)) + 1;
      const items = shuffle([...Array(n).fill('🔑'), ...sample(objects, 12 - n)]);
      scene.innerHTML = '<div class="dp-dark">' + items.map(tile).join('') + '</div>';
      const dark = scene.firstChild;
      dark.tabIndex = 0;
      let index = 0;
      function shine(x, y) {
        dark.style.setProperty('--beam-x', x + '%');
        dark.style.setProperty('--beam-y', y + '%');
      }
      dark.onpointerdown = dark.onpointermove = event => {
        const box = dark.getBoundingClientRect();
        shine(100 * (event.clientX - box.left) / box.width, 100 * (event.clientY - box.top) / box.height);
      };
      dark.onkeydown = event => {
        const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[event.key];
        if (!offset) return;
        event.preventDefault();
        index = (index + offset + 12) % 12;
        shine(12.5 + 25 * (index % 4), (Math.floor(index / 4) + .5) * 100 / 3);
      };
      choices(range(level + 2).map(i => i + 1), n);
    }

    function fingerprints() {
      ask(L('Toca l’empremta igual.', 'Toca la huella idéntica.', 'Tap the matching fingerprint.'));
      const marks = ['M8 21L29 37', 'M31 49L52 29', 'M30 9V30', 'M10 45H40', 'M42 12L27 27'];
      // Broken ridges, plus a short gap crossing them in a different place on each print.
      const print = i => svg('0 0 60 70', '<g fill="none" stroke="#284656" stroke-width="2.7" stroke-linecap="round">' +
        '<path d="M5 33C5 -5 54 -4 55 31Q56 42 52 51M7 46C14 37 2 11 30 9C54 9 54 44 45 58' +
        'M9 53C21 41 6 16 30 14C51 14 48 49 37 63M12 58C27 42 11 20 30 19C45 19 43 50 30 65' +
        'M16 62C32 45 17 25 30 24C39 24 39 52 23 64M30 30Q33 41 28 51"/>' +
        '<path d="' + marks[i] + '" stroke="#fff9e8" stroke-width="6"/></g>');
      const options = sample(range(marks.length), count);
      const n = pick(options);
      scene.innerHTML = '<div class="dp-specimen">' + print(n) + '</div>';
      choices(options, n, print, option);
    }

    // Sound and light carry exactly the same information. Replay is always available, even muted.
    function playback(beats, light, sound, reset) {
      const play = button(scene, '▶', () => {
        playing = true;
        M.hush();
        if (reset) reset();
        play.disabled = true;
        keys.inert = true;
        function pulse(value) {
          sound(value);
          const target = light(value);
          target.classList.add('dp-lit');
          later(() => target.classList.remove('dp-lit'), 345);
        }
        // Start audio in the tap itself so iOS grants playback.
        pulse(beats[0]);
        beats.slice(1).forEach((value, i) => later(() => pulse(value), (i + 1) * 570));
        later(() => {
          playing = false;
          play.disabled = false;
          keys.inert = false;
        }, beats.length * 570);
      }, L('Torna a tocar', 'Volver a tocar', 'Play again'));
      play.className = 'dp-play';
      keys.inert = true;
      keys.classList.add('dp-wait');
      play.addEventListener('click', () => keys.classList.remove('dp-wait'), { once: true });
    }

    function melody() {
      ask(L('Prem el triangle i repeteix les notes en ordre.', 'Pulsa el triángulo y repite las notas en orden.', 'Press play and repeat the notes in order.'));
      const notes = range(count).map(i => i + 1);
      const tune = range(level + 2).map(() => pick(notes));
      function note(value) {
        if (M.isMuted()) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audio) audio = new AC();
        if (audio.state === 'suspended') audio.resume();
        const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
        osc.frequency.value = [262, 330, 392, 523][value - 1];
        gain.gain.setValueAtTime(.17, now);
        gain.gain.exponentialRampToValueAtTime(.001, now + .34);
        osc.connect(gain).connect(audio.destination);
        osc.start(now);
        osc.stop(now + .35);
      }
      const reset = sequence(notes, tune, note);
      playback(tune, value => keys.children[value - 1], note, reset);
    }

    function mirror() {
      ask(L('Toca la paraula que veus al mirall.', 'Toca la palabra que ves en el espejo.', 'Tap the word shown in the mirror.'));
      const words = M.t({
        ca: [['SOL', 'SAL', 'GOL', 'GEL'], ['GAT', 'GOS', 'GOT', 'GAS'], ['PALA', 'PILA', 'POMA', 'POTA'], ['CASA', 'CARA', 'CAMA', 'CAPA'], ['MALA', 'MOLA', 'MULA', 'MIRA']],
        es: [['SOL', 'SAL', 'GOL', 'GEL'], ['PAN', 'PAZ', 'PAR', 'PEZ'], ['CASA', 'CAMA', 'CARA', 'CAPA'], ['LOBO', 'LORO', 'LODO', 'LOMO'], ['PALA', 'PILA', 'PELO', 'PATO']],
        en: [['CAT', 'CAP', 'BAT', 'RAT'], ['DOG', 'LOG', 'FOG', 'DOT'], ['MOON', 'MOOD', 'NOON', 'SOON'], ['CAKE', 'LAKE', 'TAKE', 'CAVE'], ['BOOK', 'LOOK', 'HOOK', 'BOOT']],
      });
      const values = sample(pick(level === 1 ? words.slice(0, 2) : words), count);
      const answer = pick(values);
      scene.innerHTML = '<div class="dp-mirror">' + answer + '</div>';
      choices(values, answer);
    }

    function photo() {
      ask(L('Toca dos trossos per intercanviar-los.', 'Toca dos trozos para cambiarlos.', 'Tap two pieces to swap them.'));
      const sky = pick(['#88dce4', '#ffa68b', '#a69ae9']);
      const sceneArt = '<path fill="' + sky + '" d="M0 0h280v128H0z"/><circle cx="47" cy="32" r="22" fill="#fff1a4"/>' +
        '<path fill="#55768c" d="M0 98L110 10L192 93L225 45L280 92V128H0Z"/><path fill="#fff9e8" d="M82 32L110 10L138 38L111 29L99 37Z"/>' +
        '<path fill="#48865b" d="M0 69Q110 135 280 60V128H0Z"/><path fill="#99c858" d="M0 112Q180 80 280 103V128H0Z"/>' +
        '<path fill="#ffefbd" d="M171 65h61v42h-61z"/><path fill="#c3463e" d="M158 68L199 33L244 68Z"/>' +
        '<path fill="#633e3b" d="M181 81h14v26h-14zM210 78h12v13h-12z"/>';
      let order = shuffle(range(count));
      const solved = () => order.every((n, i) => n === i);
      if (solved()) order.reverse();
      let active = null;
      const width = 280 / count;
      function paint() {
        scene.replaceChildren();
        order.forEach((n, i) => {
          const btn = button(scene, svg(n * width + ' 0 ' + width + ' 128', sceneArt), () => {
            if (active === null) {
              active = i;
              btn.classList.add('dp-held');
            } else {
              [order[active], order[i]] = [order[i], order[active]];
              active = null;
              paint();
            }
          }, L('Tros', 'Trozo', 'Piece') + ' ' + (i + 1));
        });
      }
      paint();
      button(keys, '✓ ' + L('Comprova', 'Comprueba', 'Check'), () => check(solved(), () => {
        order = range(count);
        paint();
        scene.classList.add('dp-right');
      }));
    }

    function bells() {
      ask(L('Prem el triangle i compta els tocs de campana.', 'Pulsa el triángulo y cuenta las campanadas.', 'Press play and count the rings.'));
      const n = pick(range(2 + level)) + level + 1;
      scene.innerHTML = '<div class="dp-bell">🔔</div>';
      choices(list(n, count), n);
      playback(range(n), () => scene.firstChild, M.sounds.clink);
    }

    function tracks() {
      ask(L('Des de les petjades, segueix les fletxes i toca on arribes.', 'Desde las huellas, sigue las flechas y toca adónde llegas.', 'Follow the arrows from the paw prints. Tap where you land.'));
      const map = sample(objects, 12);
      let pos = pick(range(map.length));
      map[pos] = '🐾';
      const steps = [];
      const visited = new Set([pos]);
      for (let i = 0; i < level + 2; i++) {
        const moves = [[-4, '↑'], [4, '↓']];
        if (pos % 4) moves.push([-1, '←']);
        if (pos % 4 !== 3) moves.push([1, '→']);
        const options = moves.filter(([d]) => map[pos + d] && !visited.has(pos + d));
        if (!options.length) break;
        const [delta, direction] = pick(options);
        steps.push(direction);
        pos += delta;
        visited.add(pos);
      }
      scene.innerHTML = '<div class="dp-map">' + map.map(tile).join('') + '</div><div class="dp-route">' + steps.join(' ') + '</div>';
      const answer = map[pos];
      choices(shuffle([answer, ...sample(map.filter(x => x !== answer && x !== '🐾'), count - 1)]), answer);
    }

    function witnesses() {
      ask(L('Toca qui ha vist una cosa que falta a la foto.', 'Toca a quien vio algo que falta en la foto.', 'Tap whoever saw something missing from the photo.'));
      const [absent, ...photo] = sample(objects, count + level);
      const animals = sample(['🦊', '🐰', '🐯', '🐨', '🐹', '🐸'], count);
      const claims = shuffle([absent, ...sample(photo, count - 1)]);
      scene.innerHTML = '<div class="dp-strip">📷 ' + photo.map(tile).join('') + '</div>';
      choices(animals, animals[claims.indexOf(absent)], animal => tile(claims[animals.indexOf(animal)]) + animal);
    }

    function cipher() {
      ask(L('Canvia els dibuixos per números i toca’ls en ordre.', 'Cambia los dibujos por números y tócalos en orden.', 'Match each picture to a number. Tap the numbers in order.'));
      const digits = shuffle(range(count).map(i => i + 1));
      const signs = sample(['☀️', '🌙', '⭐', '☁️', '🌈', '⚡'], count);
      const code = range(level + 1).map(() => pick(digits));
      scene.innerHTML = '<div class="dp-legend">' + signs.map((sign, i) => tile(sign + ' ' + digits[i])).join('') +
        '</div><div class="dp-code">' + code.map(d => signs[digits.indexOf(d)]).join(' ') + '</div>';
      sequence([...digits].sort(), code);
    }

    function pattern() {
      ask(L('Toca el dibuix que falta a la bufanda.', 'Toca el dibujo que falta en la bufanda.', 'Tap the missing shape on the scarf.'));
      const shapes = sample(['🌸', '🍀', '🌟', '🍒', '💙', '🦋'], count);
      const [a, b, c] = shapes;
      const unit = level === 1 ? [a, b] : level === 2 ? pick([[a, b, c], [a, a, b]]) : pick([[a, b, c, b], [a, b, a, c]]);
      const scarf = [...unit, ...unit];
      const gap = level === 1 ? scarf.length - 1 : unit.length + pick(range(unit.length));
      const answer = scarf[gap];
      scarf[gap] = '?';
      scene.innerHTML = '<div class="dp-scarf">' + scarf.map(tile).join('') + '</div>';
      choices(shuffle(shapes), answer);
    }

    function change() {
      ask(L('Toca el que ha canviat.', 'Toca lo que ha cambiado.', 'Tap what changed.'));
      const [extra, ...before] = sample(objects, 4 + level);
      const changed = pick(range(before.length));
      const after = before.slice();
      after[changed] = extra;
      scene.innerHTML = '<div class="dp-strip">' + before.map(tile).join('') + '</div>';
      choices(after, extra);
    }

    function shadow() {
      ask(L('Toca l’animal que fa aquesta ombra.', 'Toca el animal que hace esta sombra.', 'Tap the animal that matches the shadow.'));
      // Solid SVG profiles stay legible on systems with monochrome emoji.
      const animals = ['🐰', '🐱', '🐻', '🐘', '🐭'];
      const heads = [
        '<ellipse cx="34" cy="31" rx="11" ry="29" transform="rotate(-12 34 31)"/><ellipse cx="65" cy="31" rx="11" ry="29" transform="rotate(12 65 31)"/>',
        '<path d="M16 58L14 12L47 36L83 12L84 64Z"/><path d="M2 57L98 72M2 72L98 57" stroke="currentColor" stroke-width="4"/>',
        '<circle cx="23" cy="33" r="15"/><circle cx="77" cy="33" r="15"/>',
        '<ellipse cx="19" cy="51" rx="18" ry="32"/><ellipse cx="81" cy="51" rx="18" ry="32"/><path d="M44 70Q47 107 78 90L72 81Q59 88 60 70Z"/>',
        '<circle cx="23" cy="29" r="22"/><circle cx="77" cy="29" r="22"/>',
      ];
      const values = sample([0, 1, pick([2, 4]), 3], count);
      const n = pick(values);
      scene.innerHTML = svg('0 0 100 100', '<g fill="currentColor">' + heads[n] + '<ellipse cx="50" cy="60" rx="34" ry="' + (n === 3 ? 21 : 31) + '"/></g>');
      choices(values, n, i => animals[i]);
    }

    function keysFit() {
      ask(L('Toca la clau que encaixa al pany.', 'Toca la llave que encaja en la cerradura.', 'Tap the key that fits the lock.'));
      const teeth = level + 2;
      const variants = sample(range(2 ** teeth - 2).map(i => i + 1), count);
      const answer = pick(variants);
      function shape(n, lock) {
        const width = 60 / teeth;
        const edge = range(teeth).map(i => '<rect x="' + (42 + i * width) + '" y="26" width="' + (width - 3) +
          '" height="' + ((n & (1 << i)) ? 23 : 8) + '"/>').join('');
        const outline = '<path fill-rule="evenodd" d="M22 6a20 20 0 1 0 .1 0M22 17a9 9 0 1 0 .1 0"/><rect x="36" y="19" width="68" height="13"/>' + edge;
        return svg('0 0 110 56', '<g fill="' + (lock ? '#152b37' : '#985023') + '">' + outline + '</g>');
      }
      scene.innerHTML = '<div class="dp-lock">' + shape(answer, true) + '</div>';
      choices(variants, answer, n => shape(n, false), option);
    }

    function clock() {
      ask(L('Toca l’hora que marca el rellotge.', 'Toca la hora que marca el reloj.', 'Tap the time shown on the clock.'));
      const hour = pick(range(12)) + 1;
      const min = pick([[0], [0, 30], [0, 15, 30, 45]][level - 1]);
      const hand = (angle, length, width, color) => '<path transform="rotate(' + angle +
        ' 60 60)" stroke="' + color + '" stroke-linecap="round" stroke-width="' + width + '" d="M60 60v-' + length + '"/>';
      const labels = range(12).map(i => {
        const angle = Math.PI * i / 6;
        return '<text x="' + (60 + 46 * Math.sin(angle)) + '" y="' + (64 - 46 * Math.cos(angle)) +
          '" fill="#19313e" font-size="12" text-anchor="middle">' + (i || 12) + '</text>';
      }).join('');
      scene.innerHTML = svg('0 0 120 120', '<circle cx="60" cy="60" r="57" fill="#fffdf3" stroke="#1b575a" stroke-width="5"/>' +
        labels + hand(hour * 30 + min * .5, 25, 6, '#19313e') + hand(min * 6, 39, 3, '#ce422d') + '<circle cx="60" cy="60" r="4" fill="#19313e"/>');
      const time = (h, m) => ((h + 11) % 12 + 1) + ':' + String(m).padStart(2, '0');
      const answer = time(hour, min);
      const answers = [answer, time(hour + 1, min), time(hour - 1, min)];
      if (level > 1) answers.push(time(hour, (min + 30) % 60));
      choices(shuffle(answers), answer);
    }

    function gems() {
      const total = pick(range(3)) + 3 * level + 2;
      const taken = pick(range(Math.min(total - 1, level * 3))) + 1;
      const question = L('Hi havia {n} diamants. Quants en falten?', 'Había {n} diamantes. ¿Cuántos faltan?', 'There were {n} diamonds. How many are missing?');
      ask(question.replace('{n}', total));
      scene.innerHTML = '<div class="dp-box">' + Array(total - taken).fill(tile('💎')).join('') + '</div>';
      choices(list(taken, count), taken);
    }

    const games = [flashlight, fingerprints, melody, mirror, photo, bells, tracks, witnesses, cipher, pattern, change, shadow, keysFit, clock, gems];
    games[id]();
    return cleanup;
  }
  window.DPuzzles = { mount, icons };
})();

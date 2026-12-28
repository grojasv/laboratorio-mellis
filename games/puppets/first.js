// The first round of the Puppet Show (?go=1): «The Wolf's Party», a little play of its own that spends none of the four tales.
// The wolf knocks at the little pig's door and everybody is afraid, but it is only his birthday. Each thing her finger can do with a
// puppet moves the story on: she walks him to the door, makes him bow so that they let him in, takes him to what is asked for in English
// (the questions, with hearts) and makes him jump to blow out the candles. Her puppets, stamps, posters and films are left as they were.
// What the puppets say: PuppetPlaysData.FIRST (speech/puppets/ records it). What the twins say is here, and speech/phrases.mjs lists this file.
(function () {
  const M = window.Mellis, PM = window.PuppetMarionette, PA = window.PuppetPlayArt, PP = window.PuppetPlays, V = window.PuppetVoices;
  const { FIRST } = window.PuppetPlaysData;
  const L = (ca, es, en) => ({ ca, es, en });
  const GUIDE = {
    walk: L('Du el llop fins a la porta!', '¡Lleva al lobo hasta la puerta!', 'Walk the wolf to the door!'),
    bow: L('Té por! Fes-li una reverència!', '¡Tiene miedo! ¡Hazle una reverencia!', "He's scared! Take a bow!"),
    ask: L('Escolta bé! Què vol?', '¡Escucha bien! ¿Qué quiere?', 'Listen! What does he want?'),
    jump: L('Amunt! Bufa amb ell!', '¡Arriba! ¡Sopla con él!', 'Jump! Blow with him!'),
    gift: L('I aquest regal és per a tu!', '¡Y este regalo es para ti!', 'And this present is for you!'),
  };
  const HANGS = [0.19, 0.5, 0.81];   // where the three things hang, across the stage
  const HOME = 0.64;                 // the wolf's place while he waits
  const S = 'stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  const HAT = `<g class="party-hat"><polygon points="72,30 104,-46 132,28" fill="#ff6fb5" ${S}/><path d="M84 4 l36 14 M95 -22 l20 10" stroke="#ffd23f" stroke-width="7"/><circle cx="104" cy="-48" r="9" fill="#ffd23f" ${S}/></g>`;
  const CAKE = `<div class="play-prop first-cake"><svg viewBox="0 0 160 250">
      ${[[44, '#4aa3ff'], [80, '#ff6fb5'], [116, '#5ccf7a']].map(([x, c]) => `<rect x="${x - 6}" y="34" width="12" height="40" rx="4" fill="${c}" ${S}/><path class="flame" d="M${x} 2 q15 20 0 30 q-15 -10 0 -30 z" fill="#ffd23f" stroke="#ff7a1a" stroke-width="4"/>`).join('')}
      <rect x="26" y="70" width="108" height="56" rx="10" fill="#ffb4d2" ${S}/><path d="M26 86 q14 22 27 0 q14 22 27 0 q14 22 27 0 q14 22 27 0 V80 q0 -10 -10 -10 H36 q-10 0 -10 10 z" fill="#fff" ${S}/>
      <rect x="10" y="126" width="140" height="70" rx="10" fill="#b86b3a" ${S}/><path d="M10 144 q18 24 35 0 q18 24 35 0 q18 24 35 0 q18 24 35 0 V136 q0 -10 -10 -10 H20 q-10 0 -10 10 z" fill="#fff3d6" ${S}/>
      ${[36, 80, 124].map((x) => `<circle cx="${x}" cy="180" r="7" fill="#ff5a5a"/>`).join('')}
      <path d="M2 196 H158 L146 210 H14 Z" fill="#fff" ${S}/><path d="M44 210 L34 246 M116 210 L126 246" ${S}/></svg></div>`;
  const wait = (ms) => new Promise((r) => setTimeout(r, M.calm ? ms / 12 : ms));
  const $ = (id) => document.getElementById(id);

  // show(name): the game's screens
  function start(show) {
    document.body.classList.add('first-visit');
    show('opening-night');
    M.cast('first');
    const box = $('opening-stage'), curtains = $('opening-curtains'), pit = $('opening-pit'), audience = $('opening-audience');
    audience.innerHTML = PA.audienceSVG();
    curtains.classList.remove('lights-down');
    curtains.classList.toggle('closed', !M.calm);
    const clap = (key) => PP.react(audience, pit, key);

    // ---------- What is said, and written under the stage. The box says it again ----------
    let line = null;                                       // { guide } the twins', { role, text } a puppet's
    function write() { if (line) $('opening-line').textContent = line.guide ? M.t(line.guide) : line.text; }
    function voice(then) {
      if (line.guide) M.speak(M.spoken(M.t(line.guide)), M.lang, { onend: then });
      else V.say(line.role, line.text, { mouth: (v) => stage.setJaw(line.role, v), then });
    }
    async function say(next) {
      line = next;
      write();
      await new Promise(voice);
      await wait(M.isMuted() ? 1300 : 250);                // with no sound, time to read it
    }
    const play = (id) => say(FIRST.lines[id]), guide = (id) => say({ guide: GUIDE[id] });
    $('opening-line').parentElement.addEventListener('click', () => { if (waiting || open) voice(); });

    // ---------- What her finger does with the wolf: every step of the stage looks whether the one we wait for is done ----------
    let waiting = null, taps = 0, bows = false;            // { done(wolf), tap() }; at the end he bows whatever her finger does
    const stage = PM.createStage(box, {
      backdropHTML: PA.backdropSVG('forest'),
      tick() {
        const w = stage.actors.get('wolf');
        if (bows) w.targetBow = 1;
        if (waiting && waiting.done(w)) { const { ok } = waiting; waiting = null; ok(); }
      },
      onAction(kind) { if (kind === 'tap' && waiting && waiting.tap && ++taps >= 3) waiting.tap(); },   // she only taps: it is good enough
    });
    // The finger shows the gesture until she makes it; the twins say it once, and again if nothing happens
    async function gesture(kind, x, done, tap, before) {
      taps = 0;
      const made = new Promise((ok) => { waiting = { done, tap, ok }; });
      let over = false, told = 0;
      made.then(() => { over = true; });
      if (before) await Promise.race([made, before()]);
      if (over) return;
      const finger = document.createElement('div');
      finger.className = `m-demo-finger first-touch is-${kind}`;
      finger.textContent = '👆';
      finger.style.left = `${x * 100}%`;
      box.querySelector('.m-fx').appendChild(finger);
      const tell = () => { if (!over && GUIDE[kind] && told++ < 3) guide(kind).then(() => setTimeout(tell, 9000)); };
      tell();
      await made;
      finger.remove();
      V.hush();
    }
    const bowed = (w) => w.bow > 0.4, jumped = (w) => w.jumpY < -0.1 || w.y < w.baseY - 0.12;
    const bow = (before, kind = 'bow') => gesture(kind, stage.actors.get('wolf').tx, bowed, () => stage.triggerBow('wolf', true), before);

    // ---------- The questions: what is asked for, among three things on strings ----------
    const asked = [];                                      // by turns: after 0 hearts she gets the two she has not had
    let open = null, inside = false;
    const round = M.round({ heartsEl: $('first-hearts'), onOut: party });
    const things = document.createElement('div');
    things.className = 'first-things';
    box.appendChild(things);
    const thingAt = (x, y) => [...things.children].find((b) => { const r = b.getBoundingClientRect(); return !b.disabled && x > r.left - 8 && x < r.right + 8 && y > r.top - 8 && y < r.bottom + 8; });
    const choose = (b) => { if (b && open && !b.disabled) open(b); };
    // On the thing, or the wolf taken up to it: both are an answer. Walking him along the floor is only play
    things.addEventListener('pointerup', (e) => choose(e.target.closest('.first-thing')));
    things.addEventListener('click', (e) => choose(e.target.closest('.first-thing')));
    box.addEventListener('pointerup', (e) => { if (!e.target.closest('.first-thing')) choose(thingAt(e.clientX, e.clientY)); });

    async function reach(b) {
      stage.walkTo('wolf', HANGS[[...things.children].indexOf(b)]);
      await wait(380);
      stage.triggerJump('wolf', 1);
      await wait(260);
    }
    async function question(i) {
      if (asked.length === FIRST.asks.length) asked.length = 0;
      const ask = M.pick(FIRST.asks.filter((a) => !asked.includes(a))), last = asked.at(-1);
      asked.push(ask);
      const others = M.shuffle(FIRST.asks.filter((a) => a !== ask && a !== last)).slice(0, 2);
      things.innerHTML = M.shuffle([ask, ...others]).map((a, k) => `<button class="first-thing" data-id="${a.id}" aria-label="${a.id}" style="left:${HANGS[k] * 100}%;--i:${k}"><i>${a.icon}</i></button>`).join('');
      stage.walkTo('wolf', HOME);
      await wait(700);
      if (!i) await guide('ask');
      window.__first = { ask: ask.id, get open() { return !!open; }, round };
      await Promise.race([say(ask), wait(1100)]);          // a finger that is quicker than the voice does not count
      const again = setInterval(() => { if (open) voice(); }, 11000);
      let answer;
      for (;;) {
        answer = await new Promise((ok) => { open = ok; });
        open = null;
        await reach(answer);
        if (answer.dataset.id === ask.id) break;
        answer.classList.add('no');
        const miss = round.wrong('ask' + i);
        if (!round.hearts) clearInterval(again);           // no hearts: the party begins again, and this one never goes on
        const { reveal } = await miss;
        answer.disabled = true;
        if (reveal) {
          answer = things.querySelector(`[data-id="${ask.id}"]`);
          answer.classList.add('told');
          await wait(700);
          await reach(answer);
          break;
        }
        stage.walkTo('wolf', HOME);
        voice();
      }
      clearInterval(again);
      V.hush();
      M.sounds.match();
      const r = answer.getBoundingClientRect(), w = stage.actors.get('wolf').el.getBoundingClientRect();
      answer.classList.add('gone');
      const [icon] = ask.icon.match(/\p{Extended_Pictographic}/u);
      await M.fly({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, ask.eat ? { x: w.left + w.width / 2, y: w.top + w.height * 0.32 } : pit, { html: ask.icon, size: 46, ms: 420, lift: 20, scale: ask.eat ? 0.5 : 0.9, spin: ask.eat ? 0 : 360 });
      if (ask.eat) for (let k = 0; k < 4; k++) { stage.setJaw('wolf', k % 2 ? 0 : 0.9); if (k % 2) M.sounds.pop(); else stage.spawnBurst(icon, HANGS[k % 3] * 30 + 45, 46); await wait(150); }
      else stage.triggerJump('wolf', 0.9);
      stage.triggerJump('pig1', 0.8);
      clap(ask.react);
      things.querySelectorAll('.first-thing').forEach((b) => b.classList.add('gone'));
      await wait(1100);
    }

    // ---------- The play ----------
    const scaleOf = { wolf: 1, pig1: 0.7 };
    const actor = (id, x, from = x) => stage.addActor({ id, svg: PA.castSVG(id, null), x: from, tx: x, y: 0.88, scale: scaleOf[id] });
    const props = (id) => { const { back, front } = PA.propLayers(id); stage.setProps(back, front); };
    // It is his birthday: a hat, and the fierce eyebrows are gone
    function putHat(root) {
      root.querySelector('svg').insertAdjacentHTML('beforeend', HAT);
      root.querySelector('.wolf-brows').setAttribute('d', 'M58 44 q14 -14 28 -6 M142 44 q-14 -14 -28 -6');
    }

    async function atTheDoor() {
      props('house-straw');
      actor('pig1', 0.2);
      actor('wolf', 0.81);
      await wait(120);
      curtains.classList.remove('closed');
      await gesture('walk', 0.81, (w) => w.x < 0.7, null);
      stage.walkTo('wolf', 0.63);
      await wait(500);
      for (let k = 0; k < 3; k++) { PP.playKnock(); stage.spawnBurst('✊', 44, 56); await wait(260); }
      await play('knock');
      stage.setChoreo('pig1', 'shiver');
      stage.spawnBurst('💦', 26, 56);
      props('house-straw-shake');
      clap('gasp');
      await bow(() => play('no'));
      props('house-straw');
      M.sounds.match();
      clap('aww');
      putHat(stage.actors.get('wolf').el);
      stage.spawnBurst('🎉', 70, 34);
      await play('birthday');
      stage.triggerBow('wolf', false);
      stage.setChoreo('pig1', 'jump');
      clap('cheer');
      await play('come');
      stage.setChoreo('pig1', null);
    }
    async function party() {
      round.start();
      if (!inside) stage.setBackdrop(PA.backdropSVG('party'), { slide: true });
      inside = true;
      stage.setProps('');
      stage.walkTo('pig1', 0.2);
      stage.walkTo('wolf', HOME);
      await wait(500);
      for (let i = 0; i < 2; i++) await question(i);
      things.innerHTML = '';
      await cake();
    }
    async function cake() {
      stage.walkTo('pig1', 0.15);
      stage.walkTo('wolf', 0.44);
      stage.setProps(CAKE);
      M.sounds.boing();
      clap('ooh');
      await wait(700);
      stage.setChoreo('wolf', 'huff');
      stage.setChoreo('pig1', 'shiver');
      while (jumped(stage.actors.get('wolf'))) await wait(400);   // still up from his last jump: the one that blows is hers
      await gesture('jump', 0.44, jumped, () => stage.triggerJump('wolf', 1.1), () => play('huff'));
      stage.setChoreo('wolf', 'wolf-red');
      stage.setProps(CAKE.replace('first-cake', 'first-cake is-out'), '<div class="wind-gust first-gust">💨 💨</div>');
      M.sounds.raspberry();
      clap('jump');                                        // and their hats fly
      await wait(900);
      stage.spawnBurst('🎉', 76, 22);
      M.sounds.match();
      stage.setChoreo('pig1', 'dance');
      clap('laugh');
      await play('tired');
      stage.setChoreo('wolf', null);
      stage.setChoreo('pig1', null);
      await bow(() => wait(900), 'hold');                  // the bow again, and this time nobody tells her
      finish();
    }
    async function finish() {
      const stars = round.stars();
      M.world.win('puppets', stars);                       // the prize of the island is saved before anything moves
      for (const a of stage.actors.values()) a.facing = 1; // side by side, never head against head
      stage.triggerBow('pig1', true);
      bows = true;
      line = { role: 'wolf', text: '👏👏👏' };
      write();
      line = null;
      clap('cheer');
      PP.flowers(curtains);
      PP.playApplause();
      M.sounds.win();
      await wait(1700);
      things.innerHTML = '<div class="first-thing" style="left:50%;--i:0"><i>🎁</i></div>';   // the birthday is the wolf's, and the present is hers
      await guide('gift');
      $('win-text').textContent = 'Bravo! 👏';
      $('win-stars').innerHTML = M.starsHTML(stars);
      $('win-puppet').innerHTML = PA.posterHTML(FIRST, { stars }, null, null);
      putHat($('win-puppet').querySelector('.dp-char:last-child'));
      M.world.gift($('gift'), 'puppets');
      $('win').hidden = false;
      stage.destroy();
    }
    M.onLang(write);
    atTheDoor().then(party);
  }

  window.PuppetFirst = { start };
})();

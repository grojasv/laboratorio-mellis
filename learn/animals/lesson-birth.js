// 4. Com neixen?: the moon is a wheel of time. She turns it and a life passes in front of her, from the egg (or the tummy) to grown up.
// Then she puts the moments in order and says how others are born. In the end she turns off the lights so the turtles find the sea.
(function () {
  const R = window.Reserve, M = window.Mellis, A = window.ReserveArt, D = window.RESERVE_DATA, L = R.L;
  const T = {
    wheel: L('Arrossega la lluna.', 'Arrastra la luna.', 'Drag the moon.'),
    order: L('Què passa primer? Posa-ho en ordre.', '¿Qué pasa primero? Ponlo en orden.', 'What happens first? Put it in order.'),
    mission: L('Ara et toca a tu.', 'Ahora te toca a ti.', 'Now it is your turn.'),
    lamps: L("Els llums confonen les tortuguetes. Apaga'ls!", 'Las luces confunden a las tortuguitas. ¡Apágalas!', 'The lights confuse the baby turtles. Turn them off!'),
    moon: L('Ara veuen brillar la mar!', '¡Ahora ven brillar el mar!', 'Now they can see the sea shining!'),
  };
  const PLACE = { careta: 'beach', ferreret: 'pond', voltor: 'nest', dofi: 'sea' };
  // the four moments of each life: [drawing, x, y, size, how, flipped]
  const babies = (n, y, s = 11) => Array.from({ length: n }, (_, i) => ['careta', 14 + i * (72 / (n - 1)), y - (i % 2) * 5, s, 'hop']);
  const MOMENTS = {
    careta: [[['ous', 40, 98, 30, 'still'], ['careta', 56, 84, 44, 'breathe']], [['ous', 50, 98, 32, 'still'], ...babies(4, 86, 15)], [...babies(6, 72, 13)], [['careta', 52, 60, 52, 'swim'], ['medusa', 90, 56, 13, 'swim']]],
    ferreret: [[['stone', 42, 98, 60, 'still'], ['ferrereter', 42, 68, 46, 'breathe']], [['capgros', 30, 88, 22, 'swim'], ['capgros', 60, 82, 22, 'swim', 1], ['capgros', 78, 96, 22, 'swim']], [['capgrospotes', 34, 90, 32, 'swim'], ['capgrospotes', 70, 86, 32, 'swim', 1]], [['stone', 50, 98, 60, 'still'], ['ferreret', 50, 68, 46, 'hop']]],
    voltor: [[['ou', 50, 76, 17, 'still'], ['niu', 50, 88, 60, 'still'], ['voltor', 84, 46, 34, 'fly', 1]], [['poll', 50, 80, 30, 'hop'], ['niu', 50, 88, 60, 'still']], [['pollnegre', 50, 80, 34, 'hop'], ['niu', 50, 88, 60, 'still']], [['niu', 50, 88, 60, 'still'], ['voltor', 52, 56, 66, 'fly']]],
    dofi: [[['dofi', 48, 70, 64, 'swim'], ['panxa', 45, 65, 14, 'still']], [['dofi', 40, 84, 54, 'swim'], ['dofi', 72, 38, 24, 'swim']], [['dofi', 48, 62, 62, 'swim'], ['dofi', 46, 82, 27, 'swim']], [['dofi', 40, 62, 62, 'swim'], ['sard', 86, 60, 18, 'swim'], ['sard', 90, 78, 16, 'swim']]],
  };
  const thumb = (life, k) => `<span class="thumb t-${PLACE[life]}">${MOMENTS[life][k].map(([id, x, y, s, , f]) => `<span style="left:${x}%;top:${y}%;width:${Math.min(88, s * 1.15)}%${f ? ';transform:translate(-50%,-100%) scaleX(-1)' : ''}">${A.draw(id)}</span>`).join('')}</span>`;
  let shownAs = null, seenLives = new Set(), done = new Set();
  function moment(life, k) {
    R.sprites.slice().forEach((s) => s.gone(350));
    MOMENTS[life][k].forEach(([id, x, y, s, how, f], i) => R.put(id, { x, y, s, how, flip: !!f, z: 40 + i }));
    shownAs = [life, k];
  }

  // The moon runs along four stops; wherever she drags it, that moment is there
  async function wheel(life, again) {
    R.scene(PLACE[life], { night: life === 'careta' }); seenLives.add(life);
    let k = 0, max = 0, talking = 0;
    const alive = R.alive();
    moment(life, 0);
    await R.say(T.wheel, { min: 1200 });
    R.say(D.LIVES[life][0]);
    await new Promise((ok) => {
      const at = (i) => 12.5 + i * 25;
      R.panel('wheel', () => `<div class="track" id="track"><i class="rail"></i>${[0, 1, 2, 3].map((i) => `<button class="stop${i <= max ? ' lit' : ''}" data-k="${i}" style="left:${at(i)}%">${i + 1}</button>`).join('')}<span class="moon" id="moon" style="left:${at(k)}%">🌕</span></div>`, (d) => {
        const track = d.querySelector('#track'), moon = d.querySelector('#moon');
        const to = (i) => {
          if (!alive() || i === k) return;
          k = i; M.sounds.flip(); moment(life, k); max = Math.max(max, k);
          d.querySelectorAll('.stop').forEach((b, j) => b.classList.toggle('lit', j <= max));
          const mine = ++talking;
          R.say(D.LIVES[life][k]).then(() => { if (mine === talking && (max === 3) && !d.querySelector('#go')) { const b = document.createElement('button'); b.className = 'go small'; b.id = 'go'; b.textContent = '➡️'; b.onclick = () => { M.sounds.pop(); R.clear(); ok(); }; d.appendChild(b); } });
        };
        const read = (e) => { const r = track.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
        let down = false;
        track.onpointerdown = (e) => { down = true; try { track.setPointerCapture(e.pointerId); } catch (_) { /* a synthetic pointer */ } move(e); };
        // one moment at a time: time never jumps over one she has not seen
        const move = (e) => { if (!down) return; const f = read(e); moon.style.left = Math.max(at(0), Math.min(at(3), f * 100)) + '%'; const i = Math.min(3, Math.floor(f * 4)); if (i !== k && i <= max + 1) to(i); };
        track.onpointermove = move;
        track.onpointerup = track.onpointercancel = () => { down = false; moon.style.left = at(k) + '%'; };
      });
    });
  }

  async function order(q) {
    R.scene(PLACE[q.who], { night: q.who === 'careta' });
    const f = R.$('field'); let slots = [];
    const cards = document.createElement('div'); cards.className = 'cards4'; f.appendChild(cards);
    const draw = () => {
      cards.innerHTML = q.deal.map((k) => `<button class="mcard${slots.includes(k) ? ' used' : ''}" data-k="${k}" aria-label="${M.t(D.LIVES[q.who][k])}">${thumb(q.who, k)}${slots.includes(k) ? `<b>${slots.indexOf(k) + 1}</b>` : ''}</button>`).join('');
    };
    const ok = await R.solve({ ...q, ask: T.order, ok: '0123' }, {
      ask: () => new Promise((res) => {
        const alive = R.alive(); slots = []; const t0 = Date.now();
        const bar = () => R.panel('slots', () => `<div class="links">${[0, 1, 2, 3].map((i) => `<span class="slot">${slots[i] != null ? thumb(q.who, slots[i]) : i + 1}</span>`).join('<b class="arrow">➜</b>')}</div><button class="done" id="done" aria-label="ok"${slots.length < 4 ? ' disabled' : ''}>✅</button>`,
          (d) => { d.querySelector('#done').onclick = () => { if (slots.length < 4 || !alive()) return; cards.onclick = null; R.clear(); res(slots.join('')); }; });
        draw(); bar();
        cards.onclick = (e) => {
          const b = e.target.closest('.mcard'); if (!b || !alive() || Date.now() - t0 < 350) return;
          const k = +b.dataset.k, i = slots.indexOf(k);
          if (i >= 0) { slots.splice(i, 1); M.sounds.miss(); } else { slots.push(k); M.sounds.pop(); R.say(D.LIVES[q.who][k]); } // a tap takes it back: she can change her mind
          draw(); bar();
        };
      }),
      right: async () => {
        cards.remove(); R.clear();
        for (let k = 0; k < 4; k++) { moment(q.who, k); await R.say(D.LIVES[q.who][k]); }
        await R.next();
      },
    });
    done.add(q.who);
    return ok;
  }

  const WAYPIC = { land: `<span class="way">${A.draw('niu')}${A.draw('ou')}</span>`, water: `<span class="way wet">${A.draw('ous')}</span>`, belly: A.draw('panxa') };
  const HOME = { careta: 'beach', virot: 'islet', sargantana: 'islet', oliba: 'wood', calapet: 'pond', sard: 'sea', anfos: 'sea', dofi: 'sea', ratpenat: 'wood', erico: 'wood' };
  async function born(q) {
    const place = HOME[q.who], sea = place === 'sea', fly = ['virot', 'ratpenat'].includes(q.who);
    R.scene(place);
    if (place === 'pond') R.put('stone', { x: 42, y: 99, s: 66, how: 'still', in: false, z: 20 });
    const a = R.put(q.who, { x: 48, y: sea ? 74 : fly ? 62 : place === 'pond' ? 66 : 90, s: 50 * (['oliba', 'ratpenat'].includes(q.who) ? 0.8 : 1), how: sea ? 'swim' : fly ? 'fly' : 'breathe', in: false });
    return R.solve(q, {
      ask: () => R.choose(q.options.map((id) => ({ id, pic: WAYPIC[id], label: D.WAYS[id] })), { cls: 'ways' }),
      right: async (w) => {
        a.go(36, a.y, 500, { turn: false });
        if (w !== 'belly') { const o = R.put(q.who === 'careta' || w === 'water' ? 'ous' : 'ou', { x: 76, y: sea ? 88 : 94, s: w === 'water' ? 26 : 15, how: 'still', z: 95 }); await R.wait(900); o.act('nope', 500); await R.wait(500); o.gone(300); }
        const baby = q.who === 'calapet' ? 'capgros' : q.who === 'oliba' ? 'poll' : q.who;
        if (q.who !== 'virot') [68, 84].forEach((x, i) => R.put(baby, { x, y: (sea ? 78 : fly ? 66 : place === 'pond' ? 88 : 92) + i * 5, s: 18, how: sea || w === 'water' ? 'swim' : 'hop', z: 96 }));
        else R.put('poll', { x: 78, y: 92, s: 18, how: 'hop' });
        M.sounds.giggle(); done.add(q.who);
        await R.say(q.how); await R.next();
      },
    });
  }

  R.lessons.birth = {
    id: 'birth', icon: '🥚', name: L('Com neixen?', '¿Cómo nacen?', 'How are they born?'),
    async explore({ again, questions }) { for (const q of questions.filter((x) => x.kind === 'order')) await wheel(q.who, again); },
    async start(q) { R.clear(); R.scene(PLACE[q.who] || 'beach', { night: q.who === 'careta' }); R.sprites = []; ((MOMENTS[q.who] || [])[3] || []).forEach(([id, x, y, s, how, f], i) => R.put(id, { x, y, s, how, flip: !!f, z: 40 + i })); await R.say(T.mission); },
    question: (q) => (q.kind === 'order' ? order(q) : born(q)),
    async finale() {
      R.clear(); R.scene('beach', { night: true, open: true });
      const alive = R.alive();
      R.$('play').classList.add('lampy');
      const small = Array.from({ length: 12 }, (_, i) => R.put('careta', { x: 40 + (i % 4) * 6, y: 90 + Math.floor(i / 4) * 4, s: 10, how: 'hop', cls: 'baby' }));
      const lamps = [[12, 78], [34, 74], [66, 74], [88, 78]].map(([x, y]) => R.put('fanal', { x, y, s: 15, how: 'still', cls: 'lamp', z: 50, tap: (sp) => off(sp) }));
      let on = 4, finish; const all = new Promise((ok) => { finish = ok; });
      const off = (sp) => { if (!alive() || sp.dark) return; sp.dark = true; M.sounds.tick(); sp.html(A.draw('fanaloff')); sp.el.classList.add('dark'); on--; R.$('play').style.setProperty('--lamps', on); if (!on) finish(); };
      R.$('play').style.setProperty('--lamps', 4);
      // they go the wrong way, towards the lamps, and round again
      const wander = () => { if (!alive() || !on) return; const lit = lamps.filter((l) => !l.dark); small.forEach((s, i) => { const l = lit[i % lit.length]; s.go(l.x + ((i * 7) % 13) - 6, 82 + (i * 5) % 14, 1500); }); setTimeout(wander, 1700); };
      wander();
      R.say(T.lamps);
      await all;
      R.$('play').classList.remove('lampy'); R.$('play').classList.add('moonlit');
      await R.wait(700);
      R.say(T.moon); M.sounds.whoosh();
      small.forEach((s, i) => setTimeout(() => { if (alive()) s.go(50 + (s.x - 50) * 0.7, 58, 1900 + (i % 4) * 300).then(() => { R.puff(s.x, 54, ['💧'], 3); M.sounds.pop(); s.gone(300); }); }, i * 170));
      await R.wait(4600);
      R.put('careta', { x: -20, y: 58, s: 34, how: 'swim', in: false, z: 40 }).go(124, 56, 3600, { ease: 'linear' });
      M.confetti(['🐢', '⭐', '💙']);
      await R.wait(2200);
      R.$('play').classList.remove('moonlit');
    },
    wins: () => { const w = [...seenLives, ...done]; seenLives = new Set(); done = new Set(); return [...new Set(w)]; },
    state: () => ({ life: shownAs }),
  };
})();

// 1. El safari de fotos: three places side by side full of hiding places. She finds who lives there (exploring), then takes the photos
// the ferreret asks for: the photo is the answer. In the end everybody comes for the big family photo.
(function () {
  const R = window.Reserve, M = window.Mellis, A = window.ReserveArt, D = window.RESERVE_DATA, L = R.L;
  const T = {
    find: L("Toca els ulls que t'espien!", '¡Toca los ojos que te espían!', 'Tap the eyes that are peeping at you!'),
    mission: L('Ara fes fotos per al meu àlbum.', 'Ahora haz fotos para mi álbum.', 'Now take photos for my album.'),
    all: L('Tothom a la foto!', '¡Todos a la foto!', 'Everybody in the photo!'),
    wait: L('Espera! Falta la tortuga!', '¡Espera! ¡Falta la tortuga!', 'Wait! The tortoise is missing!'),
    cheese: L('Tres, dos, un. Patata!', '¡Tres, dos, uno. Patata!', 'Three, two, one. Cheese!'),
  };
  const HIDE = { erico: 'bush', oliba: 'bush', ratpenat: 'bush', tortuga: 'stone', ferreret: 'stone', sargantana: 'stone', flamenc: 'reeds', calapet: 'reeds', dofi: 'crest', careta: 'posidonia', cavallet: 'posidonia', anfos: 'cave', virot: 'nuvol' };
  const HOW = { ratpenat: 'hang', dofi: 'swim', careta: 'swim', cavallet: 'sway', anfos: 'swim', virot: 'fly' };
  let at = 0, panels = [], grounds = [], who = {}, chosen = null;
  const DRAW = { ratpenat: A.draw('ratpenja') };                 // by day the bat hangs asleep

  function build(hidden) {
    R.scene('wood', { open: hidden });
    window.ReserveScenes.leave();
    const f = R.$('field');
    f.innerHTML = `<div class="pano" id="pano">${D.PLACES.map((p) => `<div class="panel p-${p.id}" data-place="${p.id}"><div class="ground"></div></div>`).join('')}</div>
      <button class="nav prev" id="prev" aria-label="⬅️">◀</button><button class="nav nxt" id="nxt" aria-label="➡️">▶</button><div class="dots" id="dots">${D.PLACES.map(() => '<i></i>').join('')}</div>`;
    panels = [...f.querySelectorAll('.panel')]; who = {}; chosen = null;
    grounds = panels.map((p) => window.ReserveScenes.paint(p.firstChild, p.dataset.place));
    D.PLACES.forEach((p, i) => {
      R.into(panels[i]);
      if (p.id === 'wood') { R.put('alzina', { x: 78, y: 80, s: 46, how: 'still', z: 4, in: false }); R.put('pi', { x: 34, y: 74, s: 34, how: 'still', z: 3, in: false }); R.put('herba', { x: 48, y: 96, s: 20, how: 'sway', z: 90, in: false }); }
      if (p.id === 'shore') { R.put('reeds', { x: 94, y: 78, s: 18, how: 'still', z: 5, in: false }); R.put('ullastre', { x: 12, y: 66, s: 30, how: 'still', z: 3, in: false }); }
      if (p.id === 'sea') { [[6, 24], [44, 22], [94, 26]].forEach(([x, s]) => R.put('posidonia', { x, y: 96, s, how: 'still', z: 5, in: false })); }
      for (const [id, [x, y, s]] of Object.entries(p.animals)) {
        const sp = R.put(id, { x, y, s, how: HOW[id] || 'breathe', html: DRAW[id], tap: tapped, in: false, flip: x > 60, cls: hidden ? 'hid' : '' });
        sp.panel = i; who[id] = sp;
        if (hidden) {
          sp.found = false;
          sp.cover = R.put(HIDE[id], { x, y: y + 2, s: s * 1.12, how: 'still', in: false, z: 96, tap: () => tapped(sp), cls: 'cover c-' + HIDE[id] });
          sp.cover.el.insertAdjacentHTML('beforeend', '<span class="peep"><i></i><i></i></span>');
          sp.cover.el.dataset.hides = id;
        } else sp.found = true;
      }
    });
    R.into(null);
    R.$('prev').onclick = () => look(at - 1);
    R.$('nxt').onclick = () => look(at + 1);
    let x0 = null;
    const pano = R.$('pano');
    pano.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    pano.addEventListener('pointerup', (e) => { if (x0 != null && Math.abs(e.clientX - x0) > 45) look(at + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    look(0, true);
  }
  function look(i, quiet) {
    at = Math.max(0, Math.min(panels.length - 1, i));
    R.$('pano').style.transform = `translateX(${-at * 100}%)`;
    R.$('play').dataset.place = D.PLACES[at].id; window.ReserveScenes.enter(grounds[at]);
    panels.forEach((p, k) => { p.classList.toggle('off', k !== at); });
    R.$('prev').disabled = at === 0; R.$('nxt').disabled = at === panels.length - 1;
    [...R.$('dots').children].forEach((d, k) => d.classList.toggle('on', k === at));
    if (!quiet) M.sounds.whoosh();
  }
  let onTap = null;
  const tapped = (sp) => { if (onTap) onTap(sp); };
  const count = () => Object.values(who).filter((s) => s.found).length;

  async function explore({ again }) {
    build(true);
    R.say(T.find);
    await new Promise((ok) => {
      const alive = R.alive();
      let open = false;
      const go = () => { if (open) return; open = true; R.next().then(() => { onTap = null; ok(); }); };
      onTap = (sp) => {
        if (!alive()) return;
        if (sp.found) { R.touch(sp); R.say(D.SPECIES[sp.id].more); return; }
        sp.found = true; sp.el.classList.remove('hid');
        sp.cover.gone(500); sp.cover.el.classList.add('away'); sp.act('hop', 700);
        M.sounds.match(); R.puff(sp.x, sp.y - 12, ['🍃', '✨'], 6); setTimeout(() => { if (alive()) R.touch(sp); }, 600);
        R.say(D.SPECIES[sp.id].is);
        const n = count();
        R.count(`🐾 ${n}/${D.SAFARI.length}`);
        if (n >= 6) go();
        else if (Object.values(who).every((s) => s.panel !== sp.panel || s.found)) { const next = at === 0 ? 1 : at === 2 ? 1 : 2; R.$(next > at ? 'nxt' : 'prev').classList.add('call'); }
      };
      R.count(`🐾 0/${D.SAFARI.length}`);
      if (again) go();
    });
    R.count('');
  }

  function frame(sp) {
    document.querySelectorAll('.finder').forEach((e) => e.remove());
    chosen = sp;
    if (sp) sp.el.insertAdjacentHTML('beforeend', '<span class="finder"><i></i><i></i><i></i><i></i></span>');
  }
  const shots = [];
  async function flash(sp) {
    const f = document.createElement('div'); f.className = 'flash'; R.$('play').appendChild(f); setTimeout(() => f.remove(), 500);
    M.sounds.tick(); M.sounds.clink();
    await R.wait(200);
  }
  const polaroid = (id) => `<span class="pola">${A.draw(id)}</span>`;
  let shown = [];
  const ask = () => new Promise((ok) => {
    const alive = R.alive();
    frame(null);
    const strip = () => `<div class="film">${Array.from({ length: 6 }, (_, i) => (shown[i] ? polaroid(shown[i]) : '<span class="pola none"></span>')).join('')}</div><button class="done shot" id="shot" aria-label="📷"${chosen ? '' : ' disabled'}>📷</button>`;
    const t0 = Date.now();
    R.panel('camera', strip, (d) => { d.querySelector('#shot').onclick = async () => {
      if (!alive() || !chosen || Date.now() - t0 < 500) return;
      onTap = null; const id = chosen.id; d.querySelector('#shot').disabled = true;
      await flash(); if (alive()) ok(id);
    }; });
    onTap = (sp) => { if (!alive()) return; M.sounds.flip(); frame(sp); R.touch(sp); const b = R.$('shot'); if (b) b.disabled = false; };
  });

  R.lessons.safari = {
    id: 'safari', icon: '📷', name: L('Safari de fotos', 'Safari de fotos', 'Photo safari'),
    explore,
    async start() { shown = []; R.open(false); frame(null); if (!who.erico || !R.$('pano')) build(false); Object.values(who).forEach((s) => { s.found = true; s.el.classList.remove('hid'); if (s.cover) { s.cover.gone(300); s.cover = null; } }); await R.say(T.mission); },
    async question(q) {
      const ok = await R.solve(q, {
        ask,
        right: async (id, told) => {
          const sp = who[id];
          if (told) { look(sp.panel); await R.wait(500); frame(sp); await R.wait(300); await flash(sp); }
          shown.push(id);
          R.panel('camera', () => `<div class="film">${Array.from({ length: 6 }, (_, i) => (shown[i] ? polaroid(shown[i]) : '<span class="pola none"></span>')).join('')}</div>`);
          const last = R.$('choices').querySelectorAll('.pola:not(.none)'); last[last.length - 1].classList.add('fresh');
          await R.say(D.SPECIES[id].is);
          await R.next();
        },
      });
      frame(null);
      return ok;
    },
    async finale() {
      R.clear(); R.scene('beach', { open: true });
      // on the beach: who swims stays in the water, who flies in the air
      const row = [['virot', 30, 26, 25], ['ratpenat', 72, 26, 21], ['careta', 16, 57, 24], ['dofi', 48, 56, 32], ['anfos', 82, 59, 23], ['cavallet', 66, 60, 8], ['flamenc', 12, 84, 24], ['oliba', 36, 80, 18], ['sargantana', 62, 76, 22], ['erico', 88, 78, 20], ['ferreret', 28, 97, 21], ['calapet', 53, 97, 21]];
      R.say(T.all);
      const all = row.map(([id, x, y, s], i) => { const sp = R.put(id, { x: i % 2 ? 130 : -30, y, s, how: HOW[id] || 'breathe', in: false, z: Math.round(y) }); setTimeout(() => sp.go(x, y, 1100), 160 * i); return sp; });
      await R.wait(3400);
      // the slowest one comes out of the bush, all inside the picture
      const bush = R.put('mata', { x: 84, y: 98, s: 28, how: 'still', z: 100 }), t = R.put('tortuga', { x: 84, y: 98, s: 21, in: false, flip: true, z: 99 });
      bush.act('nope', 700); await R.say(T.wait);
      M.sounds.boing(); await t.go(72, 98, M.calm ? 0 : 2200, { ease: 'linear' }); bush.gone(400);
      all.forEach((s) => R.touch(s));
      await R.say(T.cheese, { min: 1800 });
      await flash();
      const box = document.createElement('div'); box.className = 'bigphoto'; box.innerHTML = `<div class="ground">${A.place('beach')}</div>${[...row, ['tortuga', 74, 98, 21]].map(([id, x, y, s]) => `<span style="left:${x}%;top:${y}%;width:${s}%">${A.draw(id)}</span>`).join('')}`;
      R.$('field').appendChild(box);
      M.confetti(['📷', '⭐', '🐾']);
      await R.wait(2200);
    },
    wins: () => [...new Set(shown)],
    preview: ['ratpenat', 'shown'],
    show(ids) { shown = ids; },
    state: () => ({ at, panels: panels.length }),
    look, tap: (id) => tapped(who[id]),
  };
})();

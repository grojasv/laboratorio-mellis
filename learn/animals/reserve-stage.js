// La Reserva de les Mellis: the stage every lesson is played on. A place (land drawn by reserve-art.js), living things that stand,
// swim or fly in it, the ferreret who talks, and the dock with what she can do. A lesson is a plain async function: when she leaves,
// or the hearts run out, `run` moves on and everything the old one was waiting for simply never comes back.
(function () {
  const M = window.Mellis, A = window.ReserveArt, D = window.RESERVE_DATA, P = window.ReserveScenes;
  const $ = (id) => document.getElementById(id);
  const L = (ca, es, en) => ({ ca, es, en });
  const R = window.Reserve = { L, lessons: {}, sprites: [] };
  let run = 0;
  const never = new Promise(() => {});
  // a promise of this run only
  const here = (make) => { const mine = run; return new Promise((res, rej) => make((v) => { if (mine === run) res(v); }, rej)); };
  R.stop = () => { run++; M.hush(); };
  R.wait = (ms) => here((ok) => setTimeout(ok, ms));
  R.pause = (ms) => new Promise((ok) => setTimeout(ok, ms)); // of nobody: a gesture ends even when she has gone
  R.alive = () => { const mine = run; return () => mine === run; };
  R.$ = $;

  // ---------- the place ----------
  const field = $('field');
  let layer = field, u = 3;
  const size = () => { const w = field.clientWidth, h = field.clientHeight; if (w && h) { u = Math.min(w / 100, h / 78); field.style.setProperty('--u', u.toFixed(3) + 'px'); } };
  if (window.ResizeObserver) new ResizeObserver(size).observe(field);
  R.unit = () => u;
  R.scene = (place, o = {}) => {
    field.innerHTML = '<div class="ground"></div>'; field.onclick = null;
    $('play').dataset.place = place;
    $('play').classList.toggle('night', !!o.night); $('play').classList.remove('dawn', 'day');
    R.open(!!o.open);
    P.enter(P.paint(field.firstChild, place, o));
    R.sprites = []; layer = field; size();
  };
  // open: nothing but what the ferreret says is at the bottom, so the place takes the room of the keys
  R.open = (on) => $('play').classList.toggle('open', on);
  // the sheets of the place lean after her finger, and what the game does not want answers all the same
  const play = $('play');
  play.addEventListener('pointermove', (e) => P.lean(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1));
  play.addEventListener('click', (e) => {
    if (e.target.closest('button, a, .cards4, .part, .dock .say, .host') || field.onclick || play.dataset.step === '') return;
    const el = e.target.closest('.sp'), sp = el && R.sprites.find((s) => s.el === el);
    if (sp && R.GESTURES[sp.id]) R.touch(sp); else P.touch(e.clientX, e.clientY);
  });
  R.into = (el) => { layer = el || field; return layer; };

  // Something alive: x, y in % of the place (y is where its feet are; swimmers too), s = width in units.
  // how: what it does while it waits (breathe, swim, fly, hop, sway, still)
  R.put = (id, o = {}) => {
    const el = document.createElement(o.tap ? 'button' : 'div');
    el.className = `sp how-${o.how || 'breathe'} ${o.cls || ''}`;
    el.dataset.id = id;
    if (o.tap && D.SPECIES[id]) el.setAttribute('aria-label', M.t(D.SPECIES[id].name));
    el.innerHTML = `<span class="flip"><span class="bob" style="--d:${(-(R.sprites.length * 0.73) % 3).toFixed(2)}s">${o.html != null ? o.html : A.draw(id)}</span></span>`;
    const sp = { id, el, x: o.x, y: o.y, s: o.s || 24, dir: o.flip ? -1 : 1, parent: layer };
    el.style.cssText = `left:${sp.x}%;top:${sp.y}%;--s:${sp.s};z-index:${o.z != null ? o.z : Math.round(sp.y)}`;
    if (o.flip) el.classList.add('flipped');
    if (id === 'artemia' && o.how === 'swim') el.classList.add('back');   // a brine shrimp swims on its back
    // walk, swim or fly to another place: only transforms move
    sp.go = (x, y, ms = 900, k = {}) => {
      const w = sp.parent.clientWidth, h = sp.parent.clientHeight, dx = (sp.x - x) / 100 * w, dy = (sp.y - y) / 100 * h;
      if (k.turn !== false && Math.abs(x - sp.x) > 1) sp.face(x > sp.x ? 1 : -1);
      sp.x = x; sp.y = y;
      el.style.left = x + '%'; el.style.top = y + '%'; el.style.zIndex = k.z != null ? k.z : Math.round(y);
      if (M.calm || !el.animate) return R.wait(60);
      const frames = k.arc ? [{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx / 2}px,${dy / 2 - k.arc * u}px)` }, { transform: 'none' }] : [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }];
      const an = el.animate(frames, { duration: ms, easing: k.ease || 'ease-in-out', composite: 'add' });
      return here((ok) => { let f = 0; const d = () => { if (!f) { f = 1; ok(); } }; an.onfinish = d; an.oncancel = d; setTimeout(d, ms + 150); });
    };
    sp.face = (d) => { sp.dir = d; el.classList.toggle('flipped', d < 0); };
    sp.act = (cls, ms = 700) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); return R.wait(ms).then(() => el.classList.remove(cls)); };
    sp.gone = (ms = 400) => { el.classList.add('going'); const i = R.sprites.indexOf(sp); if (i >= 0) R.sprites.splice(i, 1); setTimeout(() => el.remove(), M.calm ? 0 : ms); };
    sp.html = (h) => { el.querySelector('.bob').innerHTML = h; };
    if (o.tap) el.addEventListener('click', () => { if (!sp.dead) o.tap(sp); });
    if (o.in !== false) el.classList.add('coming');
    layer.appendChild(el);
    R.sprites.push(sp);
    return sp;
  };
  R.at = (x, y) => { const r = field.getBoundingClientRect(); return { x: r.left + r.width * x / 100, y: r.top + r.height * y / 100 }; };
  // a puff of small things that fly out of a place of the stage
  R.puff = (x, y, what = ['✨'], n = 7, k = 1) => {
    if (M.calm) return;
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'); e.className = 'puff'; e.textContent = what[i % what.length];
      const a = Math.PI * 2 * i / n - Math.PI / 2, r = (9 + (i % 3) * 5) * u * k;
      e.style.cssText = `left:${x}%;top:${y}%;--k:${k}`;
      field.appendChild(e);
      e.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(1)`, opacity: 1, offset: .6 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.3}px), calc(-50% + ${Math.sin(a) * r * 1.3 + 14}px)) scale(.7)`, opacity: 0 }], { duration: 900, easing: 'ease-out' }).onfinish = () => e.remove();
    }
  };

  // Her finger: drag(el, {move(x%, y%), drop(x%, y%)}); a tap is a very short drag. Always relative to the field.
  R.drag = (el, h) => {
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', (e) => {
      if (e.button || el.dataset.off) return;
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* a synthetic pointer */ }
      const pos = (ev) => { const r = field.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * 100, (ev.clientY - r.top) / r.height * 100]; };
      const from = pos(e); let moved = false;
      if (h.start) h.start(...from);
      const mv = (ev) => { const q = pos(ev); if (Math.hypot(q[0] - from[0], q[1] - from[1]) > 2) moved = true; h.move(...q); };
      const up = (ev) => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); if (h.drop) h.drop(...pos(ev), moved); };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  };

  // carry something with the finger (or tap it, and it goes by itself) to a place
  R.carry = (sp, tx, ty, near) => new Promise((ok) => {
    const alive = R.alive(); let over = false;
    const end = () => { if (over || !alive()) return; over = true; sp.el.dataset.off = 1; sp.el.classList.remove('call'); sp.go(tx, ty, 350, { turn: false, z: 150 }).then(() => { delete sp.el.dataset.off; ok(); }); };
    sp.el.classList.add('call');
    const [x0, y0] = [sp.x, sp.y];
    R.drag(sp.el, { move: (x, y) => { if (over) return; sp.x = x; sp.y = y + 6; sp.el.style.left = sp.x + '%'; sp.el.style.top = sp.y + '%'; if (Math.hypot(x - tx, (sp.y - ty) * 0.8) < near) end(); }, drop: (x, y, moved) => { if (over) return; if (!moved) end(); else sp.go(x0, y0, 300, { turn: false, z: 150 }); } });
  });
  // where something of the bottom is, in % of the place · whether her finger is over it · where she has tapped
  R.spot = (el) => { const f = field.getBoundingClientRect(), r = el.getBoundingClientRect(); return [(r.left + r.width / 2 - f.left) / f.width * 100, (r.bottom - r.height * 0.2 - f.top) / f.height * 100]; };
  R.over = (el, x, y, more = 30) => { const p = R.at(x, y), r = el.getBoundingClientRect(); return p.x > r.left - more && p.x < r.right + more && p.y > r.top - more && p.y < r.bottom + more; };
  R.pos = (e) => { const r = field.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
  // days go by: the sun and the moon turn over the place, and it gets dark and light again
  R.sky = (days, ms) => {
    const e = document.createElement('div'); e.className = 'sky'; e.innerHTML = '<i class="dark"></i><span class="orbit"><b>☀️</b><b>🌙</b></span>';
    field.appendChild(e);
    if (M.calm || !e.animate) { e.classList.add('calm'); return e; }
    e.querySelector('.orbit').animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${360 * days}deg)` }], { duration: ms * days, fill: 'forwards' });
    e.querySelector('.dark').animate([{ opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 0.6, offset: 0.5 }, { opacity: 0, offset: 0.8 }, { opacity: 0 }], { duration: ms, iterations: days });
    return e;
  };

  // ---------- the ferreret talks ----------
  let line = null;
  // The bubble is there at once and the voice reads it; the promise comes back when it has been said (never sooner than it can be read)
  R.say = (text, o = {}) => {
    line = text;
    const s = M.t(text), min = o.min != null ? o.min : 700 + s.length * 26;
    $('say').textContent = s;
    fit();
    if (o.quiet) return Promise.resolve();
    return here((ok) => {
      const t0 = Date.now();
      M.speak(M.spoken(s), M.lang, { onend: () => setTimeout(ok, Math.max(0, min - (Date.now() - t0))) });
    });
  };
  const fit = () => { const el = $('say'); el.classList.toggle('long', el.textContent.length > 74); };
  R.again = () => { if (line) M.speak(M.spoken(M.t(line)), M.lang); };
  R.line = () => line;
  // the name of what she touches: a sentence of its own, so it is the same recording wherever it is said
  R.name = (t) => M.speak(M.spoken(`${t}.`), M.lang);

  // ---------- the dock ----------
  const dock = $('choices');
  let redraw = null;
  // the bubble slides to its new place when the keys come and go
  const talk = document.querySelector('.talk');
  let was = 0;
  const settle = () => { if (M.calm || !talk || !talk.animate || !talk.offsetParent) return; const now = talk.offsetParent.getBoundingClientRect().top + talk.offsetTop; /* where it is going, not where the slide has it */ if (was && Math.abs(was - now) > 12 && Math.abs(was - now) < 200) talk.animate([{ transform: `translateY(${was - now}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); was = now; };
  R.clear = () => { dock.innerHTML = ''; dock.className = 'choices'; redraw = null; dock.onclick = null; if (window.requestAnimationFrame) requestAnimationFrame(settle); };
  R.redraw = () => { if (line) { $('say').textContent = M.t(line); fit(); } if (redraw) redraw(); };
  const calmTap = (fn) => { const t0 = Date.now(); return (e) => { if (Date.now() - t0 > 350) fn(e); }; }; // a finger still hammering the last screen never answers this one
  // ➡️ (or another word) and nothing else
  R.next = (label = '➡️', cls = '') => here((ok) => {
    R.clear();
    const b = document.createElement('button');
    b.className = 'go ' + cls; b.id = 'go';
    const draw = () => { b.innerHTML = typeof label === 'string' ? label : M.t(label); };
    draw(); redraw = draw;
    b.addEventListener('click', calmTap(() => { M.sounds.pop(); R.clear(); ok(); }));
    dock.appendChild(b); settle();
  });
  // Pick one, change her mind as often as she likes, then ✅. opts: [{ id, pic, label }]
  R.choose = (opts, o = {}) => here((ok) => {
    R.clear();
    dock.className = `choices picks n${opts.length} ${o.cls || ''}`;
    let sel = null;
    // four do not leave room for their names: the one she touches says its own
    const four = opts.length > 3 && !!opts[0].label, name = (id) => { const x = opts.find((k) => k.id === id); return x ? M.t(x.label) : '👇'; };
    if (four) dock.classList.add('capped');
    const draw = () => {
      dock.innerHTML = `${four ? `<p class="cap" id="cap">${name(sel)}</p>` : ''}<div class="opts">${opts.map((x) => `<button class="opt${sel === x.id ? ' on' : ''}" data-opt="${x.id}"${x.label ? ` aria-label="${M.t(x.label)}"` : ''}>${x.pic ? `<span class="pic">${x.pic}</span>` : ''}${x.label && !four ? `<span class="lab">${M.t(x.label)}</span>` : ''}</button>`).join('')}</div><button class="done" id="done" aria-label="ok"${sel == null ? ' disabled' : ''}>✅</button>`;
    };
    draw(); redraw = draw; settle();
    dock.onclick = calmTap((e) => {
      const b = e.target.closest('.opt');
      if (b) {
        sel = b.dataset.opt; M.sounds.flip();
        dock.querySelectorAll('.opt').forEach((k) => k.classList.toggle('on', k === b));
        $('done').disabled = false;
        if (four) { $('cap').textContent = name(sel); R.name(name(sel)); }
        if (o.pick) o.pick(sel);
      } else if (e.target.closest('.done') && sel != null) { dock.onclick = null; R.clear(); ok(sel); }
    });
  });
  // The dock as she wants it (a strip of tools, a slider…): html() draws it, wire(el) gives it hands
  R.panel = (cls, html, wire) => { R.clear(); dock.onclick = null; dock.className = 'choices ' + cls; const draw = () => { dock.innerHTML = html(); if (wire) wire(dock); }; draw(); redraw = draw; settle(); return dock; };

  // ---------- one question of the mission, under the Mellis rule ----------
  let round = null;
  R.round = (r) => { round = r; };
  R.miss = async (key) => { M.hush(); const { reveal } = await here((ok) => round.wrong(key).then(ok)); return reveal; };
  // pick(): asks once and gives her answer · right(answer, shown): what happens in the place when it is so
  R.solve = async (q, { ask, right, wrong }) => {
    for (;;) {
      R.say(q.ask);
      const a = await ask();
      if (q.ok === a || (Array.isArray(q.ok) && q.ok.includes(a))) { M.sounds.match(); await right(a, false); return true; }
      if (wrong) await wrong(a);
      if (await R.miss(q.key)) { await right(Array.isArray(q.ok) ? q.ok[0] : q.ok, true); return false; }
    }
  };
})();

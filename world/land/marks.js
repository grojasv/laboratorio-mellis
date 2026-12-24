// The real places of Mallorca on the land (landmarks.js has their names, their sentence and what they do; Toys.ROOMS where each one is). There
// from the first day, for whoever looks: nothing to win. Brought after the first picture.
//   const marks = Marks(W, { hud, trip, watched, quiet, seat, drop })   (map.js)
//     trip(x, z, how near, how wide, its region, its z) → true when the camera is there, and nothing stands before it · watched(): she is still looking at it
//     quiet(): how long since she touched anything, 0 if something is going on · seat(id): the region it is in · drop(f): takes things out of the land
//   marks.move()             once a picture: how big they are from here, the one that is open, and now and then one that calls
//   marks.at(x, y, t)        what she touches, t being what the land has there: the one that is open, by its drawing or its words, or the one
//                            under her finger. The flowers before it give way to it; somebody, or a house whose middle is nearer, never does
//   marks.go(id, seek)       takes her there; seek: only to where it can be seen, and it calls
// One that is open is a drawing of the page (its parts move), exactly over its picture on the land, with its name and its sentence under it.
(() => {
  const { mix, hash } = Land, P = Pieces.box, U = 30, WIDE = 200 / U, HALF = 0.53, FAR = 2.3;   // HALF: how much of the short side of the screen it fills when it is open · FAR: how much it grows from high up
  const SOUND = { seu: 'glow', moli: 'whirr', tren: 'steam', formentor: 'far', drach: 'pipes', salines: 'glow', talaiot: 'knock', lluc: 'bell', albufera: 'bird' };
  // The mill's sails are a piece of their own on the land, so that they always turn
  const mill = () => {
    if (P['mark-moli'] || !P['landmark-moli']) return; const doc = new DOMParser().parseFromString(Pieces.svg('landmark-moli'), 'image/svg+xml'), sails = doc.querySelector('[data-part="sails"]'); if (!sails) return;
    const own = sails.innerHTML; sails.remove(); const rest = doc.documentElement.innerHTML;
    Pieces.add('mark-moli-sails', [160, 160], () => `<g transform="translate(80 80)">${own}</g>`, { mid: true, hand: true });
    Pieces.add('mark-moli', P['landmark-moli'].box, () => rest, { hand: true, tap: 'landmark:moli', parts: [{ piece: 'mark-moli-sails', at: [-1, 116], spin: 0.5 }] });
  };

  window.Marks = (W, G) => {
    const list = window.WorldLandmarks || [], by = new Map(list.map((d) => [d.id, d])), here = new Map(); mill();
    // Cap de Formentor has one lighthouse, the wonder that is being built there; and sa Dragonera is the dragon
    const own = { formentor: () => W.byPiece('lighthouse')[0], dragonera: () => W.byPiece('drac')[0] };
    G.drop((t) => t.piece === 'church' || (t.piece === 'mill' && Math.hypot(t.x - Toys.ROOMS.moli[0], t.z - Toys.ROOMS.moli[1]) < 3.4));   // the ones whose place it is
    for (const d of list) {
      if (own[d.id] || !Toys.ROOMS[d.id]) continue; const [x, z] = Toys.ROOMS[d.id], piece = d.id === 'moli' && P['mark-moli'] ? 'mark-moli' : d.piece;
      P[piece].big = true; here.set(d.id, W.add(piece, x, z + 1, { today: false, wonder: 'mark', y: W.ground(x, z + 1), size: 1 }));
    }
    W.pieces([...[...here.values()].map((t) => t.piece), 'mark-moli-sails', 'landmark-formentor'].filter((id) => P[id]));
    const thing = (id) => (own[id] ? own[id]() : here.get(id)), mine = (d) => Toys.get('drac') && d === 'dragonera' && Toys.get('drac').on;
    // where the camera goes: [x, z, how near, how wide it is]
    const spot = (id, t) => (id === 'dragonera' ? [t.x + (W.upright ? 3.5 : 5), t.z - 1, W.upright ? 25 : 20, 16] : [t.x, t.z + (W.upright ? 0.9 : 0.5), WIDE / HALF, WIDE]);

    // ---------- The one that is open ----------
    let open = null;                                                  // { id, t, svg, sign, box }
    function close() {
      if (!open) return; const { t, big, sign } = open; open = null; t.alpha = null;
      for (const el of [big, sign]) if (el) { el.classList.remove('on'); setTimeout(() => el.remove(), 260); }
    }
    const bare = (o) => { if (o.big) { o.big.classList.remove('on'); const el = o.big; setTimeout(() => el.remove(), 260); o.big = null; o.t.alpha = null; W.after(30, () => 0); } };
    function place() { // over its picture, whatever the camera does
      const { t, big } = open; if (!big || !t.a) return; const s = W.screen(t.x, t.y, t.z), w = (open.id === 'formentor' ? (t.a.h * W.scale(t) * 200) / 194 : WIDE * W.scale(t)) * s.s;
      if (Math.abs(w - (open.w || 0)) > 0.5) { open.w = w; big.style.width = `${w.toFixed(1)}px`; open.h = big.offsetHeight; }
      open.box = [s.x - w / 2, s.y - open.h, s.x + w / 2, s.y]; big.style.transform = `translate(${open.box[0].toFixed(1)}px, ${open.box[1].toFixed(1)}px)`;
    }
    function play() {
      const o = open, d = by.get(o.id); if (SOUND[o.id]) W.voice(SOUND[o.id]); W.island.mark(o.id);
      if (o.id === 'dragonera') { if (!mine(o.id) && !(o.t.awake > W.now + 4000)) wake(o.t); return; }
      if (o.id === 'formentor' && !o.t.site) { o.t.beam = W.now + 9000; W.move(o.t, 'squash'); return; }
      if (!o.big) { o.big = document.createElement('div'); o.big.className = 'i-big'; o.big.innerHTML = Pieces.svg(d.piece); o.w = 0; G.hud.prepend(o.big); place(); requestAnimationFrame(() => { if (o.big) o.big.classList.add('on'); }); W.after(230, () => { if (open === o && o.big) o.t.alpha = 0; }); }
      d.act(o.big.firstElementChild, W.calm); o.till = W.now + 4300;
    }
    const words = (d) => { const el = document.createElement('div'); el.className = 'i-mark'; el.innerHTML = '<b></b><p></p>'; el.firstChild.textContent = Mellis.t(d.name); el.lastChild.textContent = Mellis.t(d.says); G.hud.append(el); requestAnimationFrame(() => el.classList.add('on')); return el; };
    async function go(id, seek) {
      const d = by.get(id), t = thing(id); if (!d || !t) return false; if (seek && !W.island.marked(id)) { close(); if (await G.trip(t.x + (hash(id) % 2 ? 4 : -4), t.z + 3, 27, WIDE, G.seat(id), t.z)) for (const ms of [0, 900, 1800]) W.after(ms, () => call(id)); return true; }
      W.voice('pop'); if (open && open.id === id) { play(); return true; }
      close(); W.move(t, 'hop'); W.island.marking(id); const [x, z, v, wide] = spot(id, t); if (!(await G.trip(x, z, v, wide, G.seat(id), t.z))) return false;
      close(); const sign = words(d);
      open = { id, t, sign, big: null, w: 0, h: 0, box: null }; play(); return true;
    }
    Life.VERBS.landmark = (t, id) => { go(id); };
    // the lighthouse while it is being built answers as it did, and then it is the one of the cape
    const build = Life.VERBS.build; Life.VERBS.build = (t, arg, w) => { build(t, arg, w); if (t.piece === 'lighthouse') go('formentor'); };
    const wake = W.dragon; W.dragon = (t) => { wake(t); if (!open || open.id !== 'dragonera') go('dragonera'); else W.island.mark('dragonera'); };

    // awake for good, it is played with at once: its words come the first time it flies
    const drac = Toys.get('drac'), up = drac && drac.start; if (up) drac.start = function (w, me) { up.call(this, w, me); if (W.island.marked('dragonera')) return; const el = words(by.get('dragonera')); W.island.mark('dragonera'); setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 260); }, 6000); };

    // ---------- Now and then one of them calls: something small of its own, and a star over it. One at a time, first the ones she has never touched ----------
    const LITTLE = {
      moli: (t) => { t.boost = W.now; }, tren: (t) => W.burst(t, 'smoke', 3, 0.9), formentor: (t) => { if (!t.site) t.beam = W.now + 2600; }, dragonera: (t) => { if (!t.hidden) t.awake = W.now + 1700; },
      drach: (t) => W.burst(t, 'note', 3, 0.7), lluc: (t) => W.burst(t, 'note', 3, 0.8), albufera: (t) => { for (const i of [0, 1]) W.bit('bird', t.x + i * 2, t.y + 4, t.z + 0.4, { vx: -3, vy: 2.4 + i, flap: 90, size: 1.2, ms: 2200 }); }, talaiot: (t) => W.burst(t, 'leafbit', 3, 0.8),
    };
    const top = (t) => (t.a ? t.a.h * W.scale(t) : 5);
    function call(id) {
      const t = thing(id); if (!t) return; const s = W.screen(t.x, t.y, t.z), k = Math.max(1.1, 24 / s.s); W.move(t, 'hop'); (LITTLE[id] || ((q) => W.burst(q, 'spark', 4, 0.7)))(t);
      W.bit('star', t.x, t.y + top(t) * 0.9, t.z + 0.5, { vy: k * 0.9, size: k, vr: 2, ms: 1900 }); for (const i of [-1, 1]) W.bit('spark', t.x + i * k, t.y + top(t) * 0.8, t.z + 0.5, { vy: k * 0.4, size: k * 0.8, ms: 1300 });
    }
    let last = 0, turn = 0;
    function idle() {
      const q = G.quiet(); if (W.calm || q < 5000 || q > 60000 || W.now - last < 9000) return; last = W.now;
      const seen = list.filter((d) => { const t = thing(d.id), s = t && t.a && W.screen(t.x, t.y, t.z); return s && s.d > 1 && s.x > 20 && s.x < W.wide() - 20 && s.y > 90 && s.y < W.tall() - 90; }), fresh = seen.filter((d) => !W.island.marked(d.id)), from = fresh.length ? fresh : seen;
      if (from.length) call(from[turn++ % from.length].id);
    }
    // how far from the middle of what is seen of it, 1 = its edge
    const off = (t, x, y) => { if (!t || !t.a || t.hidden) return 9; const s = W.screen(t.x, t.y, t.z), k = W.scale(t) * s.s, w = Math.max(17, t.a.w * k * 0.46), h = Math.max(17, t.a.h * k * 0.5); return Math.max(Math.abs(x - s.x) / w, Math.abs(y - s.y + (t.a.h * k) / 2) / h); };
    const under = (x, y) => {
      let best = null, d = 1.05; for (const m of list) { const t = thing(m.id), e = t && t.veil > 0.5 ? 9 : off(t, x, y); if (e < d) { d = e; best = m.id; } } if (!best) return null;
      for (const t of W.homes.values()) if (!(t.veil > 0.5) && off(t, x, y) < d) return null; const t = thing(best); return { piece: t.piece, tapAs: `landmark:${best}`, x: t.x, y: t.y, z: t.z };
    };
    const matters = (t) => t && (t.prize || t.folk || t.animal || t.today || t.train || t.calls || t.mine || t.balloon || (t.wonder && t.wonder !== 'mark') || t.piece === 'casa' || t.plot);
    return {
      go, list, get open() { return open && open.id; }, call,
      move() {
        const f = W.far(); for (const t of here.values()) t.size = mix(1, FAR, f);
        if (!open) { idle(); return; } if (!G.watched()) { close(); return; } if (open.id === 'formentor' && open.big && W.now > open.till) bare(open); place();
      },
      at(x, y, u) {
        if (!open) return W.v < 60 && matters(u) ? u : under(x, y) || u; const r = open.sign.getBoundingClientRect(), h = G.hud.getBoundingClientRect(), b = open.big && open.box, on = (q) => q && x > q[0] && x < q[2] && y > q[1] && y < q[3];
        return on(b) || on([r.left - h.left, r.top - h.top, r.right - h.left, r.bottom - h.top]) ? { piece: open.t.piece, tapAs: `landmark:${open.id}`, x: open.t.x, y: open.t.y, z: open.t.z } : u;
      },
    };
  };
})();

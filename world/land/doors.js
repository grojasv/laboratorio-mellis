// Each house is a game: the drawing it has on its card in the hub, in a round sign at its foot (a building grows, and its foot is always there), wherever its name is not on the screen. And what
// the island is for, told once: a game, its stars, the balloon with the prize, and the prize that comes out to live there (island.tell, map.js).
// Brought after the first picture.
//   const doors = Doors(W, { homes, named, top, tint })   named(t): its name is on the screen · top(): how far down the bar of the page comes
//                       tint(t): the colour of its shelf in the hub, a ring round the drawing: the sign of its region wears the same one
//   doors.over()        paints them, over everything else · doors.at(x, y) → the house whose sign is under her finger
//   doors.boxes()       where they are on the screen: the names of the regions keep away from them
//   doors.wave()        they jump one after the other, from the middle outwards: every one of them is a door
//   doors.note(text, steps, box) → { step(text), end() }   a line of text, and over it the drawings, which come one at a time
(() => {
  const { ss } = Land, S = Math.sin, PI = Math.PI, UP = 0.05, mix = (a, b, k) => a + (b - a) * k, NEAR = 40;   // how big close to it, in pixels
  window.Doors = (W, { homes, named, top, tint }) => {
    let t0 = -1e9; const spots = new Map();
    const dress = () => { for (const t of homes.values()) { const icon = t.c && t.c.icon; if (!icon || t.doorIs === icon) continue; t.doorIs = icon; W.draw(`door:${t.corner}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="53" r="44" fill="#3a3a5c"/><circle cx="50" cy="48" r="45" fill="${tint(t)}" stroke="#3a3a5c" stroke-width="5"/><circle cx="50" cy="48" r="34" fill="#fff"/><text x="50" y="66" font-size="50" text-anchor="middle">${icon}</text></svg>`, 2, 48); } };
    const FAR = () => Math.min(46, W.upright ? W.wide() * 0.094 : W.tall() * 0.08);   // …and from high up: as big as they fit one beside the other
    const place = (t, v) => { const f = FAR(), k = ss(70, 26, v), x = t.x - k * (t.a ? t.a.w : 9) * W.scale(t) * 0.28, z = t.z + 0.6 + k, s = W.screen(x, t.y, z); return s.d < 1 ? null : { s, x, z, px: f + (NEAR - f) * k }; };
    return {
      dress,
      over(v, dt) {
        spots.clear(); if (W.toy || W.riding) return; let own = null, d = 1e9; if (v < 30) for (const t of homes.values()) { const e = Math.hypot(t.x - W.at[0], t.z - W.at[1]); if (e < d) { d = e; own = t; } }   // in front of a house, only its own
        const lamp = W.light.light.map((c) => Math.min(4, 1 / Math.max(0.1, c)));   // as bright at night as at noon
        for (const t of homes.values()) {
          const a = W.art[`door:${t.corner}`]; if (!a) continue; const want = named(t) || (W.here && t.region !== W.here) || v < 13 || (own && own !== t) ? 0 : 1; t.door = W.calm ? want : (t.door == null ? 0 : t.door) + (want - (t.door || 0)) * Math.min(1, dt * 7); if (t.door < 0.03) continue;
          const q = place(t, v); if (!q || q.s.x < -30 || q.s.x > W.wide() + 30 || q.s.y < -30 || q.s.y > W.tall() + 30) continue;
          const u = q.px / q.s.s, late = (W.now - t0) / 1000 - Math.hypot(t.x, t.z) / 70, hop = late > 0 && late < 0.75 ? S((late / 0.75) * PI) : 0, big = 1 + hop * 0.75;
          const y = t.y + u * (0.56 + hop * 0.6), e = W.eye();   // a step towards the eye, so that neither the ground nor the rails cut it
          W.put(a, mix(q.x, e[0], UP), mix(y, e[1], UP), mix(q.z, e[2], UP), { size: (u * big * t.door * (1 - UP)) / 2, mid: true, r: lamp[0], g: lamp[1], b: lamp[2], rot: hop * 0.25 * (t.x > 0 ? 1 : -1) }); if (t.door > 0.5) spots.set(t, [q.s.x, q.s.y - q.px * 0.56, q.px]);
        }
      },
      at(x, y) { let best = null, d = 1e9; for (const [t, [a, b, w]] of spots) { const e = Math.hypot(a - x, b - y); if (e < w * 0.62 && e < d) { d = e; best = t; } } return best; },
      seen: () => [...spots].map(([t, [x, y, w]]) => [t.corner, x, y, w]),
      boxes: () => [...spots.values()].flatMap(([x, y, w]) => [[x - w / 2, y - w / 2, x + w / 2, y + w / 2, 7], [x - 6, y - 6, x + 6, y + 6, 99]]),   // and the middle of a drawing is never covered: not even by a name that was there first
      wave() { t0 = W.now; for (let i = 0; i < 6; i++) W.after(i * 150, () => W.voice([[392 * 1.122 ** (i * 2), 392 * 1.122 ** (i * 2), 0, 0.16, 'triangle', 0.1]])); },
      note(text, steps, box) {
        const el = document.createElement('div'); el.className = 'i-note'; el.style.top = `${top()}px`; el.innerHTML = `${steps.length ? `<div aria-hidden="true">${steps.map((s) => `<i>${s}</i>`).join('')}</div>` : ''}<p></p>`; const again = () => { el.lastChild.textContent = text(); }; again(); box.append(el);
        let n = 0; const list = [...el.querySelectorAll('i')]; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
        return { again, step(more) { const i = list[n++]; if (more) { text = more; again(); } if (i) { el.classList.add('go'); i.classList.add('on'); W.voice([[[392, 523, 659, 784][n - 1], [392, 523, 659, 784][n - 1], 0, 0.3, 'triangle', 0.14]]); } }, end() { el.classList.remove('on'); setTimeout(() => el.remove(), 350); } };
      },
    };
  };
})();

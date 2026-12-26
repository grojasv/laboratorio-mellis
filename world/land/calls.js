// Who calls her: one game, never two. The shadow of the prize she plays for next leans out from behind its house, looks for her and hides: a house
// whose game she has not played lately, and nobody while a parcel waits. Close to them, the houses where nobody lives yet breathe their zzz, and
// the wonder that comes next is half awake. No text: it is all to be seen. Brought after the first picture.
//   const calls = Calls(W, { homes, next, hint, lately, wonder })
//   homes: the houses (map.js) · next(id) → the drawing of the prize she plays for there, or '' while its file has not come
//   lately() → the games she has played, the last one first · hint() → the only house that calls while she has nothing yet · wonder() → the one being built, with its site on the land
// With "reduce motion" they are there, still.
(() => {
  const { add, INK: I, tools: { p, c, e, l } } = Pieces;
  add('peekWho', [100, 100], () => p('M24 97 Q4 92 10 62 Q12 44 24 34 L22 8 L42 22 Q50 19 58 22 L78 8 L76 34 Q88 44 90 62 Q96 92 76 97 Q62 92 50 97 Q38 92 24 97 Z', '#8a86c8', 0), { hand: true });
  add('peekEyes', [64, 34], () => e(18, 17, 14, 15, '#fff', 0) + e(46, 17, 14, 15, '#fff', 0) + c(19, 18, 7.4, I, 0) + c(45, 18, 7.4, I, 0) + c(16, 14, 2.8, '#fff', 0) + c(42, 14, 2.8, '#fff', 0), { mid: true, hand: true });
  add('peekShut', [64, 34], () => l('M8 16 q10 9 20 0 M36 16 q10 9 20 0', '#fff', 5), { mid: true, hand: true });

  const SIDE = 4.6, HIDE = [0.26, 0.22, 0.5], GIGGLE = [[880, 1180, 0, 0.07, 'triangle', 0.08], [990, 1320, 0.1, 0.07, 'triangle', 0.08], [1175, 1568, 0.2, 0.1, 'triangle', 0.08]];
  window.Calls = (W, { homes, next, hint, lately, wonder }) => {
    const { ss } = Land, S = Math.sin, wait = (t) => t.c && t.c.have < t.c.total && !t.c.gift;
    const slots = [0].map((n) => ({ n, id: `peek:${n}`, home: null, t0: 0, off: n * 1.7, k: 0, svg: '', art: null }));
    for (const s of slots) { s.t = { piece: 'peekWho', x: 0, y: 0, z: 0, paint: api(s), me: s, box: { w: 3.4, h: 3 }, hidden: true, tapAs: 'peek', calls: true }; W.live.push(s.t); }
    let turn = 0, idle = 0, nap = 0, stir = 0;
    const big = (t) => W.scale(t) * (1 + W.far() * 0.7), roof = (t) => (t.a ? t.a.h * W.scale(t) : 9), seen = (t) => { const s = W.screen(t.x, t.y + 4, t.z); return s.d > 1 && s.x > 14 && s.x < W.wide() - 14 && s.y > 70 && s.y < W.tall() - 60; };
    function pick(s) {
      const h = hint(), all = [...homes.values()].filter((t) => wait(t) && (!W.here || t.region === W.here) && seen(t)); if (!all.length || W.toy || [...homes.values()].some((t) => t.c && t.c.gift)) return null;
      if (h) return all.find((t) => t.corner === h) || null;
      // the one she has not played for longest, and of those the one with fewest prizes: the same one three times, and then the next
      const list = lately(), when = (t) => (list.indexOf(t.corner) + 1 ? list.length - list.indexOf(t.corner) : 0), part = (t) => t.c.have / t.c.total;
      all.sort((a, b) => when(a) - when(b) || part(a) - part(b) || a.x - b.x); return all[Math.floor(turn++ / 3) % Math.min(3, all.length)];
    }
    function dress(s) { const svg = next(s.home.corner) || ''; if (svg === s.svg) return; s.svg = svg; if (!svg) { s.art = null; return; } W.draw(s.id, svg, SIDE).then(() => { if (s.svg === svg) s.art = W.art[s.id]; }); }
    // how far out it is, s seconds after it began: up with a little too much, looks one way and the other, and down
    const rise = (q) => (q < 0.5 ? ss(0, 0.36, q) * (1 + S(q * 6.28) * 0.16) : q < 3.5 ? 1 : 1 - ss(3.5, 3.75, q));
    function api(s) {
      return { paint(_, me, t) {
        const home = s.home; if (!home || s.k < 0.02) return; const k = big(home), a = s.art || W.art.peekWho; if (!a || !a.w) return; const now = W.now, q = (now - s.t0) / 1000, look = W.calm ? 0 : S(ss(0.7, 1.1, q) * 3.14 - ss(1.7, 2.4, q) * 3.14 * 1.5) * 0.5;
        const n = 0.4 + 0.6 * Math.min(1, s.k), g = ((SIDE * k * 0.92) / Math.max(a.h, 3)) * n, y = t.y + (W.calm ? 0 : Math.abs(S(now / 210)) * 0.16 * k), tip = -s.side * (0.16 - look * 0.1), eyes = s.blink || (q > 1.45 && q < 1.58) || (q > 2.9 && q < 3.02) ? 'peekShut' : 'peekEyes', glow = 1 + W.light.night * 1.4;
        W.put(a, t.x, y, t.z, { size: g, r: HIDE[0], g: HIDE[1], b: HIDE[2], rot: tip }); W.put(eyes, t.x + (look * 0.4 + s.side * 0.42) * k * n, y + SIDE * k * 0.6 * n, t.z + 0.02, { size: 0.95 * k * n, rot: tip, r: glow, g: glow, b: glow });
      } };
    }
    // the side where there is nobody next door
    const room = (t) => { const free = (d) => Math.min(...[...homes.values()].map((q) => (q !== t && (q.x - t.x) * d > 0 ? Math.abs(q.x - t.x) + Math.abs(q.z - t.z) * 0.7 : 60))); return free(1) > free(-1) ? 1 : -1; };
    function place(s) { const t = s.home, k = big(t), side = s.side = s.side || room(t); s.t.x = t.x + side * W.scale(t) * (3.1 + s.k * 2.9); s.t.z = t.z - 0.12; s.t.y = t.y + 0.5; s.t.size = k; s.t.rg = t.region; s.t.hidden = s.k < 0.02; }
    return {
      slots,
      // she touched it: it giggles and ducks, and the touch is for the house. → its house
      tease(t) { const s = t.me; W.voice(GIGGLE); W.bit('heart', t.x, t.y + 4, t.z + 6, { vy: 2.4, size: 1.3, ms: 900 }); s.t0 = W.now - 3500; return s.home; },
      move(dt) {
        const now = W.now;
        for (const s of slots) {
          if (s.home && (!wait(s.home) || !homes.has(s.home.corner) || (hint() ? s.home.corner !== hint() : W.here && s.home.region !== W.here))) { s.home = null; s.t.hidden = true; }
          if (W.calm) { if (!s.home || !seen(s.home)) { s.home = pick(s); s.side = 0; if (s.home) dress(s); } s.k = s.home ? 1 : 0; s.t0 = now - 600; if (s.home) place(s); else s.t.hidden = true; continue; }
          const q = (now - s.t0) / 1000; if (!s.home || q > 4) { s.t.hidden = true; if (now < s.t0 + 4000 + s.off * 700) continue; s.home = pick(s); s.t0 = now; s.k = 0; s.side = 0; if (!s.home) continue; dress(s); }
          else if (hint() && q > 3.4 && q < 3.5) s.t0 = now - 600;   // while there is only one that calls, it does not duck: it looks round again
          s.k = rise((now - s.t0) / 1000); place(s);
        }
        if (W.calm || hint() || W.v > 34) return;                       // the first visit has one invitation, and so has whoever looks from higher
        if (now > nap) { nap = now + 900; const all = [...homes.values()].filter((t) => t.c && !t.c.have && t.a && seen(t)), t = all[idle++ % (all.length || 1)]; if (t && !slots.some((s) => s.home === t && s.k > 0.1)) { const k = W.scale(t); W.bit('zzz', t.x + 1.6 * k, t.y + roof(t) * 0.8, t.z + 0.3, { vx: 0.5 * k, vy: 1.1 * k, size: 1.5 * k, grow: 0.7, ms: 2400 }); } }
        // the wonder that comes next turns over in its sleep: a spark, a hop under its sheet
        const w = wonder(); if (w && now > stir && !W.toy) { stir = now + 5200; if (seen(w)) { if (w.piece === 'lighthouse') { s0 = now; } else { W.move(w, 'squash'); W.burst(w, 'spark', 3, 0.7); } } }
        if (w && w.piece === 'lighthouse' && now - s0 < 1900) { const k = (now - s0) / 1900, b = Pieces.box.lighthouse.beam; W.flick = [w.x + (b[0] / 30) * W.scale(w), w.y + (b[1] / 30) * W.scale(w), w.z + 0.3, k > 0.12 && k < 0.2 ? 0.7 : k > 0.34 && k < 0.4 ? 0.5 : k > 0.52 ? 1 - ss(0.62, 1, k) : 0, W.scale(w)]; } else W.flick = null;
      },
      over() { const f = W.flick; if (f && f[3] > 0.02) { W.glow(f[0], f[1], f[2], 11 * f[4], [1, 0.86, 0.45], f[3]); W.glow(f[0], f[1], f[2], 4 * f[4], [1, 1, 0.8], f[3]); } },
    };
  };
  let s0 = -1e9;
})();

// La Reserva de les Mellis: every living thing of the reserve moves in its own way. Two gestures each, true to its species: one it
// does by itself now and then (rest) and one when she touches it (touch). R.touch(sp) plays the second one; sp is anything with an
// element that holds the drawing (a sprite of the stage, one of the island, the big one of the notebook).
(function () {
  const R = window.Reserve, M = window.Mellis, A = window.ReserveArt;
  const bob = (sp) => sp.el.querySelector('.bob') || sp.el;
  // move the whole body
  const body = (sp, frames, ms, ease = 'ease-in-out', origin) => { if (M.calm) return R.pause(60); const b = bob(sp); return new Promise((ok) => { const a = b.animate(frames.map((f) => (typeof f === 'string' ? { transform: f } : f)), { duration: ms, easing: ease }); if (origin) { b.style.transformOrigin = origin; } a.onfinish = a.oncancel = () => { if (origin) b.style.transformOrigin = ''; ok(); }; }); };
  // move one part of the drawing, round a point of its own drawing (x y, in the units of the drawing)
  const part = (sp, sel, origin, frames, ms, times = 1) => { if (M.calm) return; sp.el.querySelectorAll(sel).forEach((e) => { if (origin) { e.style.transformBox = 'view-box'; const [x, y] = origin; e.style.transformOrigin = `${x}px ${y}px`; } e.animate(frames.map((f) => (typeof f === 'string' ? { transform: f } : f)), { duration: ms, iterations: times, easing: 'ease-in-out' }); }); };
  // another pose for a while
  const pose = async (sp, html, ms) => { const b = bob(sp), was = b.innerHTML; b.innerHTML = html; await R.pause(ms); if (b.innerHTML && sp.el.isConnected) b.innerHTML = was; };
  // something flies out of it: k, how high on its body (0 the head, 1 the feet)
  const out = (sp, what, n = 5, k = 0.3, size = 0.75) => { const f = R.$('field'), F = f.getBoundingClientRect(), r = sp.el.getBoundingClientRect(); if (F.width && r.width) R.puff((r.left + r.width / 2 - F.left) / F.width * 100, (r.top + r.height * k - F.top) / F.height * 100, what, n, size); };
  // a thing drawn beside it for a moment (an acorn, a cone, a tongue)
  const beside = (sp, html, css, ms) => { const e = document.createElement('span'); e.className = 'beside'; e.innerHTML = html; e.style.cssText = css; bob(sp).appendChild(e); setTimeout(() => e.remove(), ms); return e; };
  // something small that falls from a tree and stays on the ground a little
  const falls = (sp, id, n = 3) => { if (M.calm) return; for (let i = 0; i < n; i++) { const e = beside(sp, A.draw(id), `left:${22 + i * 22}%;top:34%;width:9%`, 2100); e.animate([{ transform: 'none' }, { transform: `translateY(${sp.el.offsetWidth * 0.62}px) rotate(${90 + i * 60}deg)`, offset: 0.4 }, { transform: `translate(${(i - 1) * 6}px,${sp.el.offsetWidth * 0.55}px) rotate(${140 + i * 60}deg)`, offset: 0.52 }, { transform: `translate(${(i - 1) * 10}px,${sp.el.offsetWidth * 0.62}px) rotate(${180 + i * 60}deg)`, offset: 0.62 }, { transform: `translate(${(i - 1) * 10}px,${sp.el.offsetWidth * 0.62}px) rotate(${180 + i * 60}deg)`, opacity: 0 }], { duration: 2000, delay: i * 140, fill: 'both', easing: 'ease-in' }); } };
  const S = M.sounds, U = (sp, k) => (sp.el.offsetWidth * k).toFixed(0) + 'px';

  const G = {
    // it sniffs the air · it rolls up into a ball, waits, and looks out again
    erico: { rest: (s) => part(s, '.hd', [66, 50], ['none', 'rotate(-7deg)', 'rotate(3deg)', 'rotate(-6deg)', 'none'], 900),
      touch: async (s) => { S.boing(); const p = pose(s, A.draw('ericobola'), 1900); body(s, ['none', 'rotate(24deg)', 'rotate(-18deg)', 'rotate(8deg)', 'none'], 1100); await p; await body(s, ['scale(.9)', 'scale(1.05)', 'none'], 300); } },
    // it hangs asleep, wrapped in its wings · it opens them and flies a circle
    ratpenat: { rest: (s) => body(s, ['none', 'rotate(7deg)', 'rotate(-6deg)', 'none'], 1700, 'ease-in-out', '50% 0'),
      touch: async (s) => { S.whoosh(); const p = pose(s, A.draw('ratpenat'), 1700); part(s, '.wing', null, ['none', 'scaleY(.4)', 'none'], 260, 6); body(s, ['none', `translate(${U(s, 0.7)},-${U(s, 0.3)})`, `translate(0,-${U(s, 0.7)})`, `translate(-${U(s, 0.7)},-${U(s, 0.2)})`, 'none'], 1650); await p; } },
    dofi: { rest: (s) => { part(s, '.tail', [30, 40], ['none', 'rotate(16deg)', 'rotate(-12deg)', 'none'], 700, 2); out(s, ['💧'], 3, 0.05, 0.5); },
      touch: async (s) => { S.whoosh(); out(s, ['💦', '💧'], 6, 0.7); await body(s, ['none', `translateY(-${U(s, 0.62)}) rotate(-26deg)`, `translate(${U(s, 0.2)},-${U(s, 0.66)}) rotate(16deg)`, `translate(${U(s, 0.16)},0) rotate(34deg)`, 'none'], 1300); out(s, ['💦', '💧'], 6, 0.6); } },
    // it washes its whiskers · it sits up with an acorn and nibbles
    ratoli: { rest: (s) => { part(s, '.tail', [20, 52], ['none', 'rotate(-10deg)', 'none'], 700); part(s, '.ear', [62, 32], ['none', 'rotate(-14deg)', 'none'], 300, 2); },
      touch: async (s) => { S.tick(); beside(s, A.draw('gla'), 'left:84%;top:46%;width:22%', 1500); body(s, ['none', 'rotate(-12deg)', 'rotate(-9deg)', 'rotate(-13deg)', 'rotate(-9deg)', 'none'], 1400, 'ease-in-out', '20% 100%'); await R.pause(500); out(s, ['🟤'], 4, 0.6, 0.4); await R.pause(900); } },
    // it tilts its head · it turns its head right round
    oliba: { rest: (s) => part(s, '.hd', [40, 46], ['none', 'rotate(15deg)', 'rotate(15deg)', 'none'], 1500),
      touch: async (s) => { S.boing(); part(s, '.face', [40, 30], [{ transform: 'none' }, { transform: 'translateX(22px) scaleX(.05)', opacity: 1, offset: 0.22 }, { transform: 'translateX(22px) scaleX(0)', opacity: 0, offset: 0.24 }, { transform: 'translateX(-22px) scaleX(0)', opacity: 0, offset: 0.62 }, { transform: 'translateX(-22px) scaleX(.05)', opacity: 1, offset: 0.66 }, { transform: 'none' }], 1700); await R.pause(1700); } },
    // it rests on one leg · it puts its head down and filters the water
    flamenc: { rest: (s) => part(s, '.leg2', [50, 82], ['none', 'translateY(-4px) scaleY(.42)', 'translateY(-4px) scaleY(.42)', 'none'], 2600),
      touch: async (s) => { S.pop(); part(s, '.hd', [62, 64], [{ transform: 'none' }, { transform: 'rotate(118deg)', offset: 0.25 }, { transform: 'rotate(112deg)', offset: 0.4 }, { transform: 'rotate(120deg)', offset: 0.55 }, { transform: 'rotate(114deg)', offset: 0.7 }, { transform: 'none' }], 2100); await R.pause(700); out(s, ['💧', '🫧'], 5, 0.85, 0.5); await R.pause(1300); } },
    // it glides on stiff wings · it dives like an arrow and comes up again
    virot: { rest: (s) => body(s, ['none', 'rotate(-12deg)', 'rotate(10deg)', 'none'], 1900),
      touch: async (s) => { S.whoosh(); await body(s, ['none', `translateY(-${U(s, 0.12)}) rotate(-14deg)`, `translate(${U(s, 0.2)},${U(s, 0.7)}) rotate(62deg)`], 620, 'ease-in'); out(s, ['💦'], 5, 1.3); await body(s, [`translate(${U(s, 0.3)},${U(s, 0.7)}) rotate(-40deg)`, 'none'], 700, 'ease-out'); } },
    // it hangs in the wind · it lets itself fall and stops
    xoriguer: { rest: (s) => part(s, '.wing', null, ['none', 'scaleY(.55)', 'none'], 200, 5),
      touch: async (s) => { S.whoosh(); await body(s, ['none', `translateY(-${U(s, 0.1)})`, `translate(${U(s, 0.1)},${U(s, 0.6)}) rotate(30deg)`], 560, 'ease-in'); await body(s, [`translate(${U(s, 0.1)},${U(s, 0.6)}) rotate(-16deg)`, 'none'], 800, 'ease-out'); } },
    trencapinyons: { rest: (s) => { body(s, ['none', `translateY(-${U(s, 0.1)})`, 'none'], 260); part(s, '.tail', [28, 50], ['none', 'rotate(14deg)', 'none'], 300, 2); },
      touch: async (s) => { S.tick(); beside(s, A.draw('pinya'), 'left:86%;top:20%;width:36%', 1500); body(s, ['none', 'rotate(10deg)', 'rotate(-4deg)', 'rotate(11deg)', 'rotate(-4deg)', 'none'], 1100); await R.pause(600); S.clink(); out(s, ['🌰', '✨'], 6, 0.3, 0.6); await R.pause(800); } },
    // it probes the ground · it opens its crest like a fan
    puput: { rest: (s) => body(s, ['none', 'rotate(24deg)', 'rotate(16deg)', 'rotate(25deg)', 'none'], 1100, 'ease-in-out', '46% 90%'),
      touch: async (s) => { S.flip(); part(s, '.crest', [70, 26], [{ transform: 'none' }, { transform: 'rotate(8deg) scale(1.5,1.35)', offset: 0.2 }, { transform: 'rotate(4deg) scale(1.45,1.3)', offset: 0.75 }, { transform: 'none' }], 1700); await R.pause(1700); } },
    // it looks round · it spreads the widest wings of the island
    voltor: { rest: (s) => part(s, '.hd', [78, 44], ['none', 'rotate(-12deg)', 'rotate(10deg)', 'none'], 1600),
      touch: async (s) => { S.whoosh(); const p = pose(s, A.draw('voltorala'), 1700); body(s, ['scale(.8)', `translateY(-${U(s, 0.12)}) scale(1.5)`, `translateY(-${U(s, 0.1)}) scale(1.5)`, 'none'], 1650); await p; } },
    oreneta: { rest: (s) => part(s, '.wing', null, ['none', 'scaleY(.5)', 'none'], 180, 4),
      touch: async (s) => { S.whoosh(); await body(s, ['none', `translate(${U(s, 0.5)},-${U(s, 0.3)}) rotate(-80deg)`, `translate(0,-${U(s, 0.8)}) rotate(-180deg)`, `translate(-${U(s, 0.5)},-${U(s, 0.3)}) rotate(-280deg)`, 'rotate(-360deg)'], 1200, 'linear'); } },
    // it stretches its neck · it hides in its shell and comes out little by little
    tortuga: { rest: (s) => part(s, '.hd', null, ['none', 'translate(5px,-3px)', 'translate(5px,-3px)', 'none'], 1500),
      touch: async (s) => { S.boing(); [['.hd', 'translate(-24px,6px) scale(.5)'], ['.leg', 'translateY(-13px) scaleY(.4)'], ['.tail', 'translateX(12px)']].forEach(([q, to]) => part(s, q, null, [{ transform: 'none' }, { transform: to, offset: 0.12 }, { transform: to, offset: 0.6 }, { transform: 'none' }], 2300)); await R.pause(2300); } },
    // slow strokes · up to breathe
    careta: { rest: (s) => part(s, '.fin', null, ['none', 'rotate(26deg)', 'rotate(-14deg)', 'none'], 1500),
      touch: async (s) => { S.pop(); part(s, '.fin', null, ['none', 'rotate(34deg)', 'none'], 420, 3); await body(s, ['none', `translate(${U(s, 0.1)},-${U(s, 0.42)}) rotate(-20deg)`, `translate(${U(s, 0.14)},-${U(s, 0.44)}) rotate(4deg)`, 'none'], 1700); out(s, ['🫧'], 4, 0.2); } },
    // push-ups in the sun · it leaves its tail behind, and another one grows
    sargantana: { rest: (s) => body(s, ['none', 'scale(1,1.14)', 'none', 'scale(1,1.14)', 'none'], 700),
      touch: async (s) => { S.tick(); const t = s.el.querySelector('.tail'); if (!t || M.calm) return R.pause(300); part(s, '.tail', [42, 28], [{ transform: 'none' }, { transform: 'translate(-26px,14px) rotate(-30deg)', offset: 0.14 }, { transform: 'translate(-28px,16px) rotate(26deg)', offset: 0.22 }, { transform: 'translate(-28px,16px) rotate(-26deg)', offset: 0.3 }, { transform: 'translate(-28px,16px) rotate(10deg)', opacity: 1, offset: 0.42 }, { transform: 'translate(-28px,16px)', opacity: 0, offset: 0.48 }, { transform: 'scale(.05)', opacity: 0, offset: 0.5 }, { transform: 'scale(.1)', opacity: 1, offset: 0.52 }, { transform: 'none' }], 3000); await R.pause(400); body(s, ['none', `translateX(${U(s, 0.16)})`, `translateX(${U(s, 0.16)})`, 'none'], 2400); await R.pause(2500); } },
    // its throat beats · "tinc, tinc": it calls like a tiny hammer, and that is its name
    ferreret: { rest: (s) => part(s, '.thr', [66, 58], ['none', 'scale(1.06,1.35)', 'none'], 420, 3),
      touch: async (s) => { for (let i = 0; i < 3; i++) { S.clink(); part(s, '.thr', [66, 58], ['none', 'scale(1.1,1.8)', 'none'], 320); out(s, ['🎵'], 2, 0.1, 0.7); await R.pause(400); } } },
    // · the tongue is out and back before she can see it
    calapet: { rest: (s) => part(s, '.thr', [80, 54], ['none', 'scale(1.1,1.5)', 'none'], 520, 2),
      touch: async (s) => { S.flip(); const f = beside(s, A.draw('moscard'), 'left:138%;top:-6%;width:24%', 700), t = beside(s, '', 'left:92%;top:50%;width:62%;height:7%;background:#ff6f8f;border-radius:9px;transform-origin:0 50%;rotate:-26deg', 700); if (!M.calm) { t.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(0)', offset: 0.45 }, { transform: 'scaleX(1)', offset: 0.6 }, { transform: 'scaleX(0)', offset: 0.8 }, { transform: 'scaleX(0)' }], { duration: 700, fill: 'both' }); f.animate([{ transform: 'none' }, { transform: 'none', offset: 0.6 }, { transform: `translate(-${U(s, 0.5)},${U(s, 0.36)}) scale(.3)`, offset: 0.8 }, { opacity: 0, transform: `translate(-${U(s, 0.5)},${U(s, 0.36)}) scale(0)` }], { duration: 700, fill: 'both' }); } await R.pause(620); await body(s, ['none', 'scale(1.06,.94)', 'none'], 300); } },
    // · it opens a mouth as big as its head
    anfos: { rest: (s) => part(s, '.jaw', [96, 50], ['none', 'rotate(7deg)', 'none'], 800, 2),
      touch: async (s) => { S.boing(); const p = pose(s, A.draw('anfosbadall'), 1300); body(s, ['none', `translateX(${U(s, 0.08)}) scale(1.08)`, 'none'], 1200); out(s, ['🫧'], 5, 0.4); await p; } },
    sard: { rest: (s) => body(s, ['none', `translateX(${U(s, 0.12)})`, 'none'], 700),
      touch: async (s) => { S.whoosh(); await body(s, ['none', `translate(${U(s, 0.9)},-${U(s, 0.2)}) rotate(-8deg)`, `translate(${U(s, 0.7)},-${U(s, 0.5)}) scaleX(-1)`, `translate(-${U(s, 0.3)},-${U(s, 0.1)}) scaleX(-1)`, 'none'], 1100); } },
    // its tail holds on, so it swings with the sea · it lets go, turns round and holds on again
    cavallet: { rest: (s) => body(s, ['none', 'rotate(10deg)', 'rotate(-8deg)', 'none'], 1800, 'ease-in-out', '50% 100%'),
      touch: async (s) => { S.flip(); part(s, '.curl', [30, 62], ['none', 'rotate(-32deg)', 'rotate(20deg)', 'none'], 1500); part(s, '.fin', null, ['none', 'scaleX(.5)', 'none'], 140, 9); await body(s, ['none', `translateY(-${U(s, 0.5)})`, `translateY(-${U(s, 0.6)}) scaleX(-1)`, `translateY(-${U(s, 0.5)})`, 'none'], 1500); } },
    // · its spines stand up
    ericomar: { rest: (s) => part(s, '.spines', [35, 34], ['none', 'rotate(7deg)', 'rotate(-6deg)', 'none'], 1500),
      touch: async (s) => { S.boing(); part(s, '.spines', [35, 34], ['none', 'scale(1.32)', 'scale(1.26) rotate(8deg)', 'scale(1.3) rotate(-6deg)', 'none'], 1300); await R.pause(1300); } },
    // it rubs its leg and sings · one jump
    llagost: { rest: (s) => part(s, '.leg', [62, 42], ['none', 'rotate(7deg)', 'none'], 120, 7),
      touch: async (s) => { S.boing(); await body(s, ['none', 'scale(1.1,.8)', `translate(${U(s, 0.5)},-${U(s, 1.1)}) rotate(-12deg)`, `translate(${U(s, 0.8)},0)`, `translate(${U(s, 0.8)},0) scaleX(-1)`, `translate(${U(s, 0.4)},-${U(s, 0.9)}) scaleX(-1)`, 'none'], 1700); } },
    // on its back, rowing with its eleven pairs of legs · a somersault
    artemia: { rest: (s) => part(s, '.fringe', null, ['none', 'skewX(18deg)', 'skewX(-14deg)', 'none'], 420, 4),
      touch: async (s) => { S.pop(); await body(s, ['none', `translateY(-${U(s, 0.3)}) rotate(180deg)`, 'rotate(360deg)'], 900); } },
    // it lets go of the oxygen it has made
    posidonia: { rest: (s) => out(s, ['🫧'], 1, 0.3, 0.45), touch: async (s) => { S.pop(); out(s, ['🫧'], 7, 0.35, 0.6); await body(s, ['none', 'skewX(16deg)', 'skewX(-12deg)', 'skewX(6deg)', 'none'], 1500, 'ease-in-out', '50% 100%'); } },
    herba: { rest: (s) => body(s, ['none', 'skewX(10deg)', 'none'], 1200, 'ease-in-out', '50% 100%'), touch: async (s) => { S.flip(); await body(s, ['none', 'skewX(18deg)', 'skewX(-14deg)', 'none'], 900, 'ease-in-out', '50% 100%'); } },
    microalga: { rest: (s) => body(s, ['none', 'rotate(14deg)', 'none'], 1500), touch: async (s) => { S.pop(); await body(s, ['none', 'scale(1.3) rotate(60deg)', 'none'], 900); } },
    alzina: { rest: (s) => part(s, '.sway', [50, 70], ['none', 'rotate(2.5deg)', 'rotate(-2deg)', 'none'], 1700), touch: async (s) => { S.flip(); part(s, '.sway', [50, 70], ['none', 'rotate(5deg)', 'rotate(-5deg)', 'rotate(3deg)', 'none'], 800); falls(s, 'gla'); await R.pause(1200); } },
    pi: { rest: (s) => part(s, '.sway', [46, 60], ['none', 'rotate(3deg)', 'rotate(-2deg)', 'none'], 1900), touch: async (s) => { S.flip(); part(s, '.sway', [46, 60], ['none', 'rotate(5deg)', 'rotate(-5deg)', 'none'], 800); falls(s, 'pinya', 1); falls(s, 'pinyo', 3); await R.pause(1200); } },
    // · the wind shows the silver side of its leaves
    ullastre: { rest: (s) => part(s, '.sway', [50, 66], ['none', 'rotate(3deg)', 'rotate(-2deg)', 'none'], 1800), touch: async (s) => { S.flip(); part(s, '.sway ellipse', null, [{ fill: '#6d9068' }, { fill: '#f2f7ee' }, { fill: '#6d9068' }, { fill: '#f2f7ee' }, { fill: '#6d9068' }], 1400); part(s, '.sway', [50, 66], ['none', 'rotate(6deg)', 'rotate(-5deg)', 'none'], 900); await R.pause(1200); } },
    // its bells ring, one after the other, and a bee hears them
    arbocera: { rest: (s) => part(s, '.bell', null, ['none', 'rotate(16deg)', 'rotate(-14deg)', 'none'], 700), touch: async (s) => { part(s, '.bell', null, ['none', 'rotate(34deg)', 'rotate(-34deg)', 'none'], 380, 3); S.clink(); const b = beside(s, A.draw('abella'), 'left:96%;top:2%;width:22%', 1700); if (!M.calm) b.animate([{ transform: `translate(${U(s, 0.8)},-${U(s, 0.5)})` }, { transform: `translate(-${U(s, 0.3)},${U(s, 0.1)})`, offset: 0.4 }, { transform: `translate(-${U(s, 0.3)},${U(s, 0.16)})`, offset: 0.7 }, { transform: `translate(${U(s, 0.8)},-${U(s, 0.7)})` }], { duration: 1700, easing: 'ease-in-out' }); await R.pause(1600); } },
  };
  G.flamencgris = G.flamenc; G.ferrereter = G.ferreret;
  A.add({ anfosbadall: () => A.draw('anfos', { open: true }) });
  R.GESTURES = G;
  R.touch = (sp) => { const g = G[sp.id]; if (!g || sp.busy) return R.pause(200); sp.busy = true; const end = () => { sp.busy = false; }; return Promise.resolve(g.touch(sp)).then(end, end); };
  R.rest = (sp) => { const g = G[sp.id]; if (g && !sp.busy && !M.calm && !sp.dead && sp.el.isConnected) g.rest(sp); };
  // one of those on the screen, every second or so
  if (!M.calm && window.setInterval) window.setInterval(() => {
    if (document.hidden) return;
    const all = R.$('play').hidden ? [...document.querySelectorAll('#map .lives')].map((el) => ({ el, id: el.dataset.id })) : R.sprites.filter((s) => G[s.id] && !s.el.classList.contains('hid') && !s.el.closest('.off'));
    if (all.length) R.rest(all[Math.floor(Math.random() * all.length)]);
  }, 850);
})();

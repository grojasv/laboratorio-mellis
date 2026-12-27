// The thirty-six endings, acted out. Each one says who does what on the stage (100 × 100) and when, in milliseconds; stage.js does the
// rest. The lead is always the culprit she has caught, with the clothes of that case. Friends are other animals of the agency.
(function () {
  'use strict';
  const words = window.DLabels, art = window.DArt;
  const range = n => Array.from({ length: n }, (_, i) => i);
  const lead = (s, x, o) => (s.lead = s.actor(s.cast.who, s.cast.look, { x, ...o }));
  // give something to somebody (it keeps its place on them), or let it go
  const give = (p, who) => { p.on = who; return p; }, drop = p => give(p, null);
  // a friend that is never the lead: the first of the list who is free
  const other = (s, ...ids) => ids.find(id => id !== s.cast.who);
  const bow = (s, a, at) => { s.turn(a, false, at); return s.cheer(a, at); };

  window.DPlays = {
    // ---------- the unknown friends, when she finds out who they are (friends.js) ----------
    giant(s) {
      const g = s.prop(s.cast.friend, { x: 66, y: 178, w: 60, z: 30 }), a = s.friend(1, { x: 12, w: 20 }), b = s.friend(8, { x: 30, w: 20 }), coat = s.prop(art.thing(4, true), { x: 21, y: 98, w: 22, z: 98 });
      range(3).forEach(i => { const t = 300 + i * 600; s.sound(t, 'boom'); [a, b, coat].forEach(p => s.hop(p, t, 4, 1, 260)); });
      s.to(g, { y: 132 }, 1600, 900); s.mood(g, 'shut', 0); s.sound(1700, 'up'); s.mood(g, 'eyes', 2500); s.to(g, { y: 142 }, 2700, 350); s.to(g, { y: 96 }, 3500, 900); s.sound(3500, 'up');
      s.wave(a, 'r', 3000, 3); s.wave(b, 'r', 3200, 3); s.part(g, '.wave', { rotate: ['0deg', '-24deg', '0deg'] }, 4500, 420, { iterations: 4 }); s.mood(g, 'joy', 4500);
      give(coat, g); s.arc(coat, { x: 66, y: 74 }, 5200, 700, 16); s.sound(5300, 'ding'); s.mood(a, 'joy', 4600); s.mood(b, 'joy', 4600);
      s.burst(s.P.heart, 60, 50, 5800, 9, { w: 7, far: 36 }); s.sound(5800, 'fanfare'); s.hop(a, 5900, 7, 3); s.hop(b, 6000, 7, 3); s.hop(g, 6000, 2, 3);
    },
    star(s) {
      s.set('night', 0, 1); s.dim(.25, 0, 1);
      const f = s.prop(s.cast.friend, { x: 88, y: 6, w: 26, lit: true }), glow = s.prop(s.P.glow, { x: 62, y: 104, w: 46, lit: true, z: 1, o: 0 }), a = s.friend(0, { x: 14, w: 20 }), b = s.friend(10, { x: 32, w: 20 });
      s.sound(200, 'down'); s.arc(f, { x: 62, y: 92 }, 200, 1100, 10, 360); s.sound(1250, 'boing'); s.show(glow, 1300, 300); s.burst(s.P.starlight, 62, 80, 1300, 10, { w: 5, far: 30 }); s.hop(a, 1300, 8); s.hop(b, 1300, 8); s.mood(f, 'shut', 1300); s.mood(f, 'eyes', 1900);
      s.walk(b, 44, 2100, 500); s.arm(b, 'r', 80, 2600); s.mood(f, 'joy', 2700); s.sound(2700, 'twinkle');
      const rungs = range(6).map(i => s.prop(s.P.crate, { x: 82, y: 94 - i * 9.6, w: 17, o: 0, lit: true, z: 5 }));
      rungs.forEach((r, i) => { s.pop(r, 3000 + i * 200); s.arc(f, { x: i % 2 ? 78 : 86, y: 84 - i * 9.6 }, 3400 + i * 330, 320, 7); s.sound(3400 + i * 330, 'pop'); });
      s.to(f, { x: 58, y: 38 }, 5500, 900, 'ease-out'); s.hide(glow, 3400, 300); s.sound(5500, 'up'); s.burst(s.P.starlight, 58, 26, 6300, 12, { w: 6, far: 40, ms: 1200 }); s.sound(6300, 'fanfare'); s.cheer(a, 6300); s.cheer(b, 6400); s.float(f, 6400, 1400, 3, 700);
    },
    water(s) {
      const f = s.prop(s.cast.friend, { x: 66, y: 170, w: 40, z: 40 }), a = s.friend(9, { x: 12, w: 20 }), b = s.friend(16, { x: 30, w: 20 });
      s.prop(s.P.water, { x: 50, y: 104, w: 100, z: 60 }); s.prop('<div class="deep"></div>', { x: 50, y: 203, w: 100, z: 59 });
      range(9).forEach(i => { const p = s.prop(s.P.bubble, { x: 46 + (i * 17) % 42, y: 92, w: 4 + i % 3 * 3, o: 0, z: 59 }), t = 200 + i * 260; s.show(p, t); s.to(p, { y: 30 + (i * 11) % 30 }, t, 1500, 'ease-out'); s.hide(p, t + 1450, 60); s.sound(t, 'bubble'); });
      s.mood(f, 'eyes', 0); s.to(f, { y: 118 }, 1500, 700); s.sound(1500, 'bubble'); s.to(f, { y: 134 }, 2500, 300); s.wave(a, 'r', 2600, 2); s.wave(b, 'r', 2700, 2);
      s.arc(f, { y: 97 }, 3500, 800, 26); s.sound(3500, 'boing'); s.burst(s.P.drop, 66, 88, 3600, 12, { w: 5, up: true, far: 40, z: 97 }); s.mood(f, 'joy', 3900);
      const ball = s.prop(s.P.bubble, { x: 60, y: 62, w: 14, o: 0, z: 98 }); s.pop(ball, 4500); s.arc(ball, { x: 30, y: 58 }, 4900, 600, 16); s.sound(5450, 'pop'); s.arm(b, 'l', 130, 5200); s.arm(b, 'r', 130, 5200); s.arc(ball, { x: 60, y: 60 }, 5500, 600, 18); s.sound(6050, 'pop'); s.arc(ball, { x: 14, y: 58 }, 6100, 700, 22);
      s.hop(f, 5000, 5, 5, 420); s.mood(a, 'joy', 5000); s.mood(b, 'joy', 5000); s.hop(a, 6300, 8, 2); s.burst(s.P.heart, 50, 46, 6400, 8, { w: 6, far: 36 }); s.sound(6300, 'fanfare');
    },
    // all thirty-six solved: everybody comes to the party
    party(s) {
      const [giant, star, water] = s.cast.friend, g = s.prop(giant, { x: 50, y: 170, w: 52, z: 30 }), f = s.prop(star, { x: 50, y: -40, w: 22, lit: true }), w = s.prop(water, { x: 112, y: 92, w: 26, z: 50 });
      s.prop(s.P.bunting, { x: 50, y: 20, w: 96, z: 3 }); const ball = s.prop(s.P.disco, { x: 50, y: -20, w: 18, lit: true });
      s.to(ball, { y: 22 }, 200, 700, 'ease-out'); s.sound(200, 'down'); s.to(g, { y: 88 }, 700, 900); s.sound(700, 'up'); s.arc(f, { x: 24, y: 40 }, 1300, 900, 10, 360); s.sound(1300, 'twinkle'); s.to(w, { x: 88 }, 1500, 800); s.sound(1600, 'bubble');
      s.mood(g, 'joy', 1700); s.mood(f, 'joy', 1700); s.mood(w, 'joy', 1700); s.dim(.3, 2200, 400);
      ['#ff5fb060', '#5cc0ff60', '#ffe05c60'].forEach((c, i) => { const r = s.prop(s.P.beam(c), { x: 24 + i * 26, y: 98, w: 44, lit: true, o: 0, z: 1 }); s.show(r, 2300, 200); s.to(r, { x: 76 - i * 24 }, 2500, 1500); s.to(r, { x: 24 + i * 26 }, 4000, 1500); });
      s.sound(2400, 'disco'); s.sound(4320, 'disco');
      const conga = [0, 4, 9, 13, 5, 18, 10, 2].map((id, i) => s.friend(id, { look: [1, 2, 4, 8, 16, 3, 6, 18][i], x: -10 - i * 15, y: 97, w: 16, z: 97 }));
      conga.forEach((c, i) => { s.to(c, { x: 146 - i * 15 }, 2300, 4900, 'linear'); s.hop(c, 2300 + (i % 2) * 175, 6, 14, 350); s.mood(c, 'joy', 2300); s.arm(c, 'l', 130, 2300); s.arm(c, 'r', 130, 2300); });
      for (let i = 0; i < 8; i++) { s.hop(g, 2400 + i * 560, 3, 1, 520); s.hop(w, 2600 + i * 560, 5, 1, 480); s.hop(f, 2500 + i * 560, 5, 1, 500); }
      s.rain([s.P.bit('#ff5d7d'), s.P.bit('#ffcb57'), s.P.bit('#5cc0ff'), s.P.star], 2600, 4400, 40, { w: 4 });
      s.sound(6800, 'fanfare'); s.burst([s.P.heart, s.P.star], 50, 50, 6800, 14, { w: 8, far: 46, ms: 1200, z: 99 }); s.hop(g, 6900, 4, 3); s.hop(w, 6900, 6, 3); s.hop(f, 6900, 6, 3);
    },
    // ---------- the first round (cases.js, first): the present was for her ----------
    gift(s) {
      s.prop(s.P.crate, { x: 70, y: 95, w: 36, z: 90 });
      const a = lead(s, -14), gift = s.prop(s.P.gift, { x: 0, y: 80, w: 19, z: 85, on: a });
      s.arm(a, 'r', 70, 0, 1); s.arm(a, 'l', 40, 0, 1);
      let t = s.walk(a, 30, 0, 1100);
      s.to(gift, { x: 44 }, 0, 1100, 'linear'); drop(gift);
      s.arc(gift, { x: 70, y: 74 }, t, 380, 12); s.to(gift, { y: 95 }, t + 380, 260); s.sound(t + 600, 'soft');   // down behind the crate
      s.arm(a, 'r', 0, t + 400); s.arm(a, 'l', 0, t + 400); s.mood(a, 'joy', t + 700); s.sound(t + 700, 'laugh'); s.shake(a, t + 700, 2, 4, 90);
      t += 1300;
      s.arc(gift, { x: 70, y: 74 }, t, 480, 22); s.to(gift, { s: 1.35 }, t, 480); s.sound(t, 'boing'); s.sound(t + 450, 'fanfare');
      s.burst([s.P.star, s.P.heart, s.P.bit('#5cc0ff')], 70, 58, t + 400, 12, { w: 6, far: 34, z: 99 });
      a.last = t + 700;
    },
    // ---------- the bakery ----------
    cake(s) {
      s.prop(s.P.table, { x: 56, y: 93, w: 40, z: 80 });
      const a = lead(s, -14), cake = s.prop(s.P.cake, { x: -2, y: 82, w: 21, z: 98, on: a });
      s.arm(a, 'r', 70, 0, 1); s.arm(a, 'l', 40, 0, 1);
      let t = s.walk(a, 28, 0, 1500);
      s.to(cake, { x: 40 }, 0, 1500, 'linear'); drop(cake);
      s.arc(cake, { x: 56, y: 76 }, t, 420, 6); s.sound(t + 400, 'soft');
      s.arm(a, 'r', 125, t + 500); s.dim(.62, t + 500, 500); s.sound(t + 600, 'down');
      const tops = [[48.4, 68.4], [52, 67.8], [56, 68.4], [59.8, 67.8], [63.4, 68.4]];
      t += 900;
      tops.forEach(([x, y], i) => {
        const f = s.prop(s.P.firefly, { x: 108, y: 14 + i * 9, w: 9, lit: true });
        s.flap(f, t, 5200, 110);
        s.to(f, { x: 74 - i * 4, y: 24 + (i % 3) * 9 }, t + i * 170, 700, 'ease-out');
        s.to(f, { x, y }, t + 800 + i * 230, 520); s.sound(t + 1300 + i * 230, 'twinkle');
      });
      s.dim(.35, t + 2500, 500);
      s.mood(a, 'joy', t + 2500);
      s.burst(s.P.star, 56, 62, t + 2600, 8, { w: 5, far: 24, z: 99 });
      bow(s, a, t + 2700);
    },
    letter(s) {
      const a = lead(s, 22), env = s.prop(s.P.letter, { x: 60, y: 84, w: 34 });
      s.pop(env, 100); s.arm(a, 'r', 75, 100);
      s.part(env, '.flap', { transform: ['scaleY(1)', 'scaleY(-.7)'] }, 800, 300); s.sound(800, 'whoosh');
      const paper = s.prop(s.P.moon, { x: 60, y: 76, w: 10, s: .2, o: 0, z: 99 });
      s.show(paper, 1000); s.to(paper, { s: 7, y: 120 }, 1100, 900, 'ease-in'); s.hide(paper, 1900, 300); s.sound(1100, 'up');
      s.set('night', 1500, 400);
      s.hide(env, 1700, 100);
      const land = s.prop(s.P.moonland, { x: 50, y: 101, w: 108, o: 0, z: 10 }), dust = s.prop('<div class="dust"></div>', { x: 50, y: 190, w: 140, o: 0, z: 11 }), earth = s.prop(s.P.earth, { x: 80, y: 32, w: 17, o: 0, z: 5 }), cloth = s.prop(s.P.picnic, { x: 66, y: 91, w: 38, o: 0, z: 89 });
      [land, dust, earth, cloth].forEach(p => s.show(p, 1700, 300));
      const b = s.friend(other(s, 2, 8), { x: 88, y: 88, w: 19, o: 0 });
      s.show(b, 1700, 300);
      let t = 2200;
      s.arc(a, { x: 34, y: 84 }, t, 1700, 26); s.sound(t, 'up'); s.sound(t + 1600, 'soft');
      s.arc(b, { x: 90, y: 88 }, t + 500, 1600, 22); s.sound(t + 500, 'up');
      s.mood(a, 'joy', t); s.mood(b, 'joy', t + 500);
      s.arc(a, { x: 38, y: 86 }, t + 1900, 1500, 20); s.sound(t + 1900, 'up');
      s.wave(a, 'l', t + 3400); s.wave(b, 'r', t + 3200);
      s.burst(s.P.star, 60, 60, t + 3300, 6, { w: 4 });
    },
    flour(s) {
      const a = lead(s, 24, { hat: s.P.tophat, l: s.P.cane }), mice = [52, 70, 88].map(x => s.friend(other(s, 6, 1), { x, w: 13, y: 93, hat: s.P.tophat }));
      s.prop(s.P.puddle, { x: 50, y: 97, w: 100, z: 5 });
      const step = (p, at) => { s.hop(p, at, 5, 2, 170); s.shake(p, at, 1, 9, 170); s.sound(at + 170, 'tap'); s.sound(at + 340, 'tap'); s.burst(s.P.puff, p.x, 95, at + 170, 3, { up: true, w: 5, far: 9, ms: 450, z: 97 }); };
      s.talk(a, 200, 400); s.arm(a, 'r', 100, 200);
      step(a, 600); mice.forEach((m, i) => step(m, 1200 + i * 90));
      s.arm(a, 'r', 20, 1900); step(a, 1900); step(a, 2250); mice.forEach((m, i) => { step(m, 2700 + i * 90); step(m, 3050 + i * 90); });
      const all = [a, ...mice];
      for (let k = 0; k < 4; k++) all.forEach((p, i) => { step(p, 3900 + k * 420); s.turn(p, k % 2 === 0, 3900 + k * 420); });
      s.sound(3900, 'tune');
      all.forEach(p => { s.turn(p, false, 5600); s.mood(p, 'joy', 5600); s.arm(p, 'r', 125, 5600); s.arm(p, 'l', 60, 5600); });
      s.burst(s.P.puff, 50, 92, 5650, 10, { w: 9, up: true, far: 40, ms: 1100 });
      s.hop(a, 5700, 9);
    },
    bread(s) {
      const loaf = s.prop(s.P.bread, { x: 165, y: 50, w: 130, z: 97 }), a = lead(s, 116, { y: 91 });
      s.arm(a, 'l', 120, 0, 1); s.arm(a, 'r', 120, 0, 1);
      s.to(loaf, { x: 60 }, 200, 2300, 'linear'); s.walk(a, 14, 200, 2300);
      const kids = [[41, 4, 8], [63, 2, 7], [86, 5, 1]].map(([x, id, alt]) => [s.friend(other(s, id, alt), { x, y: 136, w: 21, z: 90 }), x]);
      kids.forEach(([k], i) => { s.arc(k, { y: 91 }, 2600 + i * 200, 500, 14); s.sound(2600 + i * 200, 'boing'); s.arm(k, 'l', 120, 2700 + i * 200); s.arm(k, 'r', 120, 2700 + i * 200); });
      for (let r = 0; r < 2; r++) kids.forEach(([k, x], i) => {
        const at = 3900 + r * 900 + i * 130; s.open(k, at, 200); s.hop(k, at + 80, 6, 1, 260); s.sound(at + 150, 'chomp');
        const b = s.prop(s.P.bite, { x: x + (r ? 6 : -2), y: 53 - r, w: 9, z: 98, o: 0 }); s.show(b, at + 200); s.burst(s.P.bit('#d9944a'), x, 52, at + 200, 4, { w: 3, far: 10, fall: 10, ms: 600 });
      });
      kids.forEach(([k]) => s.mood(k, 'joy', 5700)); s.mood(a, 'joy', 5700);
      [a, ...kids.map(k => k[0])].forEach((k, i) => s.hop(k, 5800 + i * 90, 5, 2));
    },
    jam(s) {
      const toast = [0, 1, 2].map(n => s.prop(s.P.toast(n), { x: 62, y: 92, w: 46, o: n ? 0 : 1, z: 60 })), jam = s.prop(s.P.jam, { x: 62, y: 92, w: 46, z: 61, o: 0 }); s.show(jam, 900);
      const a = lead(s, 20), jar = s.prop(s.P.jar, { x: 90, y: 95, w: 11, z: 98 });
      s.hop(jar, 100, 4);
      s.arm(a, 'r', 95, 300); s.to(a, { x: 32 }, 300, 500);
      s.draw(jam, 900, 1700); s.sound(900, 'up'); s.arm(a, 'r', 70, 1100, 700); s.arm(a, 'r', 105, 1800, 700);
      s.mood(a, 'joy', 2700); s.burst(s.P.heart, 62, 66, 2700, 6, { w: 6, far: 26 });
      s.mood(a, 'eyes', 3500); s.shake(a, 3600, 1, 4);
      [1, 2].forEach((n, i) => { const at = 4200 + i * 800; s.to(a, { x: 38 + i * 3 }, at - 250, 200); s.open(a, at - 200, 260); s.sound(at, 'chomp'); s.hop(a, at - 100, 4, 1, 260); s.hide(toast[n - 1], at); s.show(toast[n], at); s.hide(jam, at); s.burst(s.P.bit('#e0a45c'), 60, 58 + i * 12, at, 7, { w: 4, far: 18, fall: 14, ms: 700 }); });
      s.open(a, 5650, 260); s.sound(5800, 'chomp'); s.hide(toast[2], 5800); s.burst(s.P.bit('#e0a45c'), 60, 84, 5800, 8, { w: 4, far: 18, ms: 700 });
      const kiss = s.prop(art.pen.svg('0 0 60 60', art.pen.path(art.splat, '#d4274c', 2.4)), { x: a.x + 6, y: 68, w: 0 });
      s.hide(kiss, 1);
      s.to(a, { x: 50 }, 6100, 400); s.cheer(a, 6500);
    },
    cookies(s) {
      const car = s.prop(s.P.car, { x: 60, y: 88, w: 50, z: 60 }), a = lead(s, 12), wheels = [46.5, 73].map((x, i) => s.prop(s.P.ring, { x: -20 - i * 14, y: 94, w: 14, z: 70, r: 0, on: car }));
      s.arm(a, 'r', 60, 0);
      [73, 46.5].forEach((x, i) => { const w = wheels[i]; w.r = 0; s.to(w, { x }, 500 + i * 900, 900, 'linear'); s.part(w, 'svg', { rotate: ['0deg', '720deg'] }, 500 + i * 900, 900, { easing: 'linear' }); s.sound(1400 + i * 900, 'pop'); s.shake(car, 1400 + i * 900, 1, 3); });
      give(a, car); s.arc(a, { x: 57, y: 79 }, 2600, 700, 26); s.to(a, { s: .72 }, 2600, 700); s.sound(2600, 'boing');
      s.to(a, { y: 79 }, 3300, 10); a.el.style.zIndex = 55;
      s.mood(a, 'joy', 3300);
      const go = (dx, at, ms) => { [car, a, ...wheels].forEach(p => s.to(p, { x: p.x + dx }, at, ms, 'ease-in-out')); wheels.forEach(w => s.part(w, 'svg', { rotate: ['0deg', dx * 14 + 'deg'] }, at, ms)); for (let i = 0; i < 6; i++) s.sound(at + i * ms / 6, 'chug'); };
      go(-14, 3500, 600); go(80, 4200, 1300); s.sound(4200, 'whoosh');
      s.burst(s.P.puff, 34, 92, 4200, 6, { w: 9, up: true, far: 18 });
      go(-170, 5500, 10); go(110, 5700, 1500); s.arm(a, 'l', 125, 5800); s.sound(7000, 'ding');
      s.hop(a, 7200, 5, 2);
    },
    // ---------- the circus ----------
    butterflies(s) {
      const swing = s.prop(s.P.trapeze, { x: 56, y: 62, w: 44, z: 40 }), a = lead(s, 15);
      swing.el.style.transformOrigin = '0 -48cqw';
      const flies = ['#ff7bac', '#5cc0ff', '#b18cf0'].map((c, i) => s.prop(s.P.butterfly(c), { x: 45 + i * 11, y: 60, w: 13, z: 50, on: swing }));
      flies.forEach(f => { f.el.style.transformOrigin = '0 -46cqw'; s.flap(f, 0, 8000, 260); });
      const sway = (deg, at, ms) => [swing, ...flies].forEach(p => s.to(p, { r: deg }, at, ms));
      s.arm(a, 'r', 110, 200); s.sound(300, 'crowd');
      sway(17, 300, 700); sway(-17, 1000, 1000); sway(17, 2000, 1000); sway(-14, 3000, 900); s.to(swing, { r: 0 }, 3900, 1800, 'ease-out');
      [300, 1000, 2000, 3000].forEach(t => s.sound(t, 'wind'));
      const way = [[24, 30], [52, 20], [84, 34]];
      flies.forEach((f, i) => { drop(f); s.sound(3500 + i * 250, 'up'); s.to(f, { r: 360 }, 3500 + i * 250, 1100, 'ease-out'); s.to(f, { x: way[i][0], y: way[i][1] + 14 }, 3500 + i * 250, 1100); s.float(f, 4700 + i * 250, 2400, 3); });
      s.burst(s.P.star, 55, 40, 4700, 9, { w: 5, far: 32 }); s.sound(4700, 'fanfare');
      s.to(flies[0], { x: 17, y: 53, r: 360 }, 5600, 900); s.mood(a, 'joy', 4700); s.hop(a, 4800, 7, 2);
    },
    nose(s) {
      s.set('snowy', 0, 1);
      const man = s.prop(s.P.snowman, { x: 66, y: 93, w: 38 }), a = lead(s, 16), nose = s.prop(s.P.nose, { x: 33, y: 72, w: 7, z: 99, on: a });
      s.rain(s.P.snow, 0, 7000, 18, { w: 4, ease: 'linear', one: 2600, z: 5 });
      s.mood(man, 'shut', 0); s.arm(a, 'r', 95, 0, 1);
      s.walk(a, 34, 300, 900); s.to(nose, { x: 51 }, 300, 900, 'linear');
      give(nose, man); s.arc(nose, { x: 66, y: 67 }, 1500, 600, 8); s.sound(2050, 'pop');
      s.mood(man, 'eyes', 2200); s.shake(man, 2200, 1, 4); s.sound(2300, 'boing');
      s.mood(man, 'joy', 2900); s.burst(s.P.heart, 66, 50, 2900, 6, { w: 6, far: 26 });
      s.turn(a, true, 3300);
      for (let i = 0; i < 4; i++) { const t = 3400 + i * 620; s.hop(man, t, 6, 1, 520); s.shake(man, t, 1, 7, 260); s.hop(a, t, 6, 1, 520); s.to(nose, { y: 61 }, t, 260); s.to(nose, { y: 67 }, t + 260, 260); s.sound(t + 480, 'soft'); }
      s.sound(3400, 'tune'); s.sound(4600, 'tune');
      bow(s, a, 6000);
    },
    popcorn(s) {
      const gun = s.prop(s.P.cannon, { x: 62, y: 95, w: 42, z: 70 }), a = lead(s, 20), lion = s.friend(other(s, 18, 5), { x: 90, w: 20, y: 90 });
      s.arm(a, 'r', 75, 200); s.talk(a, 300, 700); s.to(a, { x: 32 }, 500, 500);
      s.part(gun, '.wheel', { rotate: ['0deg', '-40deg'] }, 1500, 250);
      s.sound(900, 'tick'); s.sound(1100, 'tick'); s.sound(1300, 'tick');
      s.to(gun, { x: 57 }, 1500, 120, 'ease-out'); s.to(gun, { x: 62 }, 1650, 500); s.sound(1500, 'boom'); s.hop(a, 1500, 10); s.hop(lion, 1500, 8);
      s.burst(s.P.puff, 80, 72, 1500, 7, { w: 12, far: 18 }); s.burst(s.P.corn, 80, 70, 1520, 10, { w: 7, up: true, far: 75, ms: 900 });
      s.rain(s.P.corn, 2000, 4300, 34, { w: 8, one: 1200, to: 90 });
      range(9).forEach(i => s.sound(2300 + i * 420, 'pop'));
      const pile = s.prop(s.P.cornpile, { x: 50, y: 99, w: 104, s: .1, o: 0, z: 97 }); s.show(pile, 2800); s.to(pile, { s: 1 }, 2800, 3200, 'linear');
      s.mood(lion, 'joy', 2600); [2900, 3700, 4500].forEach(t => { s.open(lion, t, 400); s.sound(t + 380, 'chomp'); });
      s.arm(lion, 'l', 125, 2600); s.arm(lion, 'r', 125, 2600);
      s.mood(a, 'shut', 2400); s.arm(a, 'r', 0, 2300); s.shake(a, 2600, 2, 4); s.mood(a, 'joy', 4500); s.cheer(a, 5400);
    },
    balloons(s) {
      const tent = s.prop(s.P.tent, { x: 60, y: 94, w: 44, z: 50 }), a = lead(s, 18);
      const bunch = [[46, 58], [74, 58], [60, 52]].map(([x, y], i) => s.prop(s.P.balloons, { x: 30, y: 74, w: 26, z: 45 + i, o: 0, s: .4 }));
      [[46, 62], [74, 62], [60, 56]].forEach(([x, y], i) => { s.show(bunch[i], 300 + i * 600); s.to(bunch[i], { x, y, s: 1 }, 300 + i * 600, 600); s.arm(a, 'r', i % 2 ? 90 : 120, 200 + i * 600); s.sound(800 + i * 600, 'pop'); s.shake(tent, 880 + i * 600, 1, 2); });
      s.arc(a, { x: 60, y: 92 }, 2300, 700, 14); s.to(a, { s: .62 }, 2300, 700); a.el.style.zIndex = 60; s.sound(2300, 'boing');
      s.set('sky', 3000, 1600);
      const all = [tent, ...bunch, a];
      all.forEach(p => { s.to(p, { y: p.y - 14 }, 3200, 1700); }); s.sound(3200, 'up'); s.sound(3900, 'wind');
      [[16, 40, 30], [88, 26, 26], [30, 80, 34], [80, 84, 30], [50, 12, 24]].forEach(([x, y, w], i) => { const c = s.prop(s.P.cloud, { x, y: y - 98, w, z: i % 2 ? 98 : 5 }); s.to(c, { y }, 3300, 2600, 'ease-out'); });
      all.forEach(p => s.float(p, 5000, 2700, 2.5)); s.mood(a, 'joy', 3400); s.wave(a, 'r', 5200, 4);
      s.burst(s.P.star, 60, 40, 5400, 7, { w: 5, far: 36 }); s.sound(5400, 'twinkle');
    },
    cards(s) {
      const a = lead(s, 13), xs = [36, 52, 68, 85], cards = xs.map((x, i) => s.prop(s.P.card(i % 2), { x: 14, y: 66, w: 12, o: 0 })), frogs = xs.map((x, i) => s.prop(s.P.frog(i % 2), { x, y: i % 2 ? 88 : 94, w: i ? 15 : 19, o: 0 }));
      s.arm(a, 'r', 95, 200);
      cards.forEach((c, i) => { const t = 400 + i * 330; s.show(c, t); s.arc(c, { x: xs[i], y: frogs[i].y }, t, 480, 14, 360); s.sound(t, 'whoosh'); });
      cards.forEach((c, i) => { const t = 2200 + i * 420; s.part(c, 'svg', { transform: ['scale(1)', 'scaleX(.1)', 'scale(1, .5)', 'scale(.1, .5)'] }, t, 520); s.sound(t, 'sweep'); s.hide(c, t + 520); s.pop(frogs[i], t + 500); });
      frogs.forEach((f, i) => { const t = 4500 + i * 260; s.sound(t, 'croak'); s.hop(f, t, 13, 2, 420); });
      s.mood(a, 'joy', 4500);
      frogs.forEach((f, i) => { s.arc(f, { x: 26 + i * 6, y: f.y }, 5900 + i * 160, 600, 24); s.sound(6300 + i * 160, 'croak'); });
      s.cheer(a, 6300);
    },
    drum(s) {
      const drum = s.prop(s.P.drum, { x: 38, y: 95, w: 34, z: 97 }), pad = s.prop(s.P.pillow, { x: 38, y: 20, w: 28, z: 98, o: 0 }), lion = s.friend(other(s, 18, 5), { x: 84, y: 93, w: 24 }), a = lead(s, 20, { y: 90 });
      s.mood(lion, 'shut', 0); s.to(lion, { r: 0 }, 0, 1); s.float(lion, 0, 8500, 1, 1700);
      range(5).forEach(i => { const z = s.prop(s.P.zed, { x: 88, y: 52, w: 5 + i, o: 0, z: 99 }), t = 300 + i * 1300; s.show(z, t, 200); s.to(z, { x: 95, y: 26 }, t, 1300); s.hide(z, t + 1100, 300); s.sound(t, 'snore'); });
      s.arm(a, 'r', 120, 600); s.arm(a, 'r', 50, 1000, 140); s.sound(1130, 'boom'); s.shake(drum, 1130, 1, 3); s.hop(a, 1130, 9);
      s.mood(lion, 'eyes', 1200); s.shake(lion, 1250, 1, 5); s.mood(lion, 'shut', 2200);
      s.show(pad, 2000); s.arc(pad, { y: 76 }, 2000, 600, 4); s.sound(2550, 'soft'); s.shake(pad, 2600, 1, 3);
      for (let i = 0; i < 4; i++) { const t = 3400 + i * 520; s.arm(a, 'r', 115, t - 220, 180); s.arm(a, 'r', 60, t, 130); s.sound(t + 120, 'soft'); s.to(pad, { s: .9 }, t + 110, 80); s.to(pad, { s: 1 }, t + 190, 160); s.burst(s.P.puff, 38, 72, t + 120, 3, { w: 5, up: true, far: 12, ms: 500 }); }
      s.mood(a, 'joy', 3600); s.arm(a, 'l', 70, 5700); s.arm(a, 'r', 10, 5700); s.burst(s.P.heart, 84, 50, 6000, 4, { w: 5, up: true, far: 18 }); s.shake(a, 6000, 1, 3);
    },
    // ---------- the castle ----------
    crown(s) {
      const crown = o => art.pen.group('translate(30 -9) scale(.6)', s.P.crown.replace(/^<svg[^>]*>|<\/svg>$/g, ''));
      const queen = s.actor(other(s, 4, 8), 1, { x: 78, w: 25, robe: '#d84f8c' }), hat = s.prop(s.P.crown, { x: 78, y: 54.5, w: 16, z: 99, on: queen }), a = lead(s, 24), cam = s.prop(s.P.camera, { x: 50, y: 98, w: 21, z: 99, o: 0 });
      s.arm(queen, 'l', 115, 300); give(hat, a); s.arc(hat, { x: 24, y: 54.5 }, 800, 900, 16, 360); s.sound(800, 'up'); s.sound(1700, 'ding');
      s.hop(a, 1700, 6); s.mood(a, 'joy', 1750); s.burst(s.P.star, 24, 46, 1750, 7, { w: 5 });
      s.pop(cam, 2300); s.walk(queen, 46, 2300, 700); s.to(cam, { x: 80 }, 2500, 500); s.to(a, { x: 26 }, 2500, 200); s.to(hat, { x: 26 }, 2500, 200);
      s.mood(queen, 'joy', 3100); s.arm(a, 'l', 125, 3100); s.arm(queen, 'l', 50, 3100); s.arm(queen, 'r', 125, 3100); s.turn(queen, false, 3050);
      [3500, 3750, 4000].forEach(t => s.sound(t, 'tick'));
      s.flash(4250);
      const shot = s.prop(s.P.frame(`<svg x="20" y="26" width="52" height="66" viewBox="0 -14 120 122">${art.head(s.cast.who, s.cast.look & 3)}</svg><svg x="68" y="26" width="52" height="66" viewBox="0 -14 120 122">${art.head(other(s, 4, 8), 1)}</svg><svg x="31" y="16" width="30" height="21" viewBox="0 0 100 70">${s.P.crown.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`), { x: 50, y: 74, w: 66, o: 0, s: .2, z: 99 });
      s.show(shot, 4900); s.to(shot, { s: 1, r: -4 }, 4900, 500, 'ease-out'); s.sound(4900, 'fanfare'); s.burst(s.P.heart, 50, 50, 5300, 9, { w: 6, far: 46, z: 100 });
      s.to(shot, { y: 42, s: .72 }, 6300, 500); s.sound(6300, 'up');
    },
    key(s) {
      const colours = ['#d23c44', '#4a9b8c', '#7f6bd1', '#e2a63d', '#3f8fd0', '#d8679b'], a = lead(s, 14, { y: 86 });
      const rugs = colours.map((c, i) => s.prop(s.P.rug(c), { x: 38 + (i % 3) * 22, y: i < 3 ? 90 : 98, w: 24, z: 60 + i }));
      const k = s.prop(s.P.key, { x: 3, y: 82, w: 7, z: 98, r: 18, on: a });
      const with_ = (x, at, ms) => { s.walk(a, x, at, ms); s.to(k, { x: x - 11 }, at, ms, 'linear'); };
      rugs.slice(0, 5).forEach((r, i) => {
        const t = 500 + i * 640; with_(r.x - 10, t, 300); s.arm(a, 'r', 70, t); s.arm(a, 'r', 110, t + 300, 200); s.arc(r, { x: 84 - i, y: 90 - i * 4 }, t + 320, 460, 22, 360); s.sound(t + 320, 'whoosh'); s.burst(s.P.puff, r.x - 20, 94, t + 340, 3, { w: 5, up: true, far: 10, ms: 420 });
      });
      s.shake(a, 3900, 2, 5); s.talk(a, 3900, 600); s.arm(a, 'l', 60, 3900); s.arm(a, 'r', 60, 3900);
      s.to(a, { x: 46 }, 4300, 400); s.to(k, { x: 35 }, 4300, 400);
      s.turn(a, true, 4900); s.burst(s.P.star, 35, 74, 4900, 6, { w: 5, far: 14, z: 99 }); s.sound(4900, 'ding'); s.shake(k, 4900, 3, 14);
      s.sound(5400, 'laugh'); s.turn(a, false, 5500); s.shake(k, 5600, 2, 14); drop(k); s.arc(k, { x: 60, y: 60 }, 6000, 500, 12, 342); s.arm(a, 'r', 110, 6000); s.mood(a, 'joy', 6000); s.hop(a, 6300, 7, 2);
    },
    flag(s) {
      s.set('sky', 0, 1);
      [[14, 26, 26], [84, 18, 30]].forEach(([x, y, w]) => { const c = s.prop(s.P.cloud, { x, y, w, z: 2 }); s.to(c, { x: x + 14 }, 0, 8000, 'linear'); });
      s.prop(s.P.tower, { x: 50, y: 102, w: 92, z: 20 }); s.prop(s.P.pole, { x: 58, y: 78, w: 8.5, z: 30 });
      const sheet = s.prop(s.P.sheet, { x: 78, y: 76, w: 36, z: 99, s: .8 }), a = lead(s, 30, { y: 80, w: 22 });
      for (let i = 0; i < 4; i++) { const t = 300 + i * 450; s.arm(a, 'r', 125, t, 200); s.arm(a, 'r', 55, t + 200, 230); s.to(sheet, { y: 76 - (i + 1) * 9.5 }, t + 200, 230); s.sound(t + 200, 'sweep'); s.hop(a, t + 200, 2, 1, 200); }
      s.part(sheet, '.blow', { transform: ['skewY(0deg) scaleX(1)', 'skewY(7deg) scaleX(.93)', 'skewY(-5deg) scaleX(1)', 'skewY(0deg) scaleX(1)'] }, 0, 900, { iterations: 6 });
      s.sound(2300, 'wind'); s.sound(3300, 'wind');
      s.burst(s.P.drop, 80, 30, 2300, 8, { w: 4, far: 26, fall: 24, ms: 900 }); const sun = s.prop(s.P.sun, { x: 16, y: -4, w: 24, z: 3 }); s.to(sun, { y: 34 }, 2300, 900); s.sound(2500, 'up'); s.mood(sun, 'joy', 3300);
      s.burst(s.P.star, 80, 30, 4000, 6, { w: 5, far: 24 }); s.sound(4000, 'ding');
      s.arc(sheet, { x: 34, y: 82 }, 4700, 800, 6); s.to(sheet, { s: .62 }, 4700, 800); s.sound(5400, 'soft'); s.mood(a, 'shut', 5500); s.arm(a, 'l', 40, 5500); s.shake(a, 5600, 2, 4); s.burst(s.P.heart, 32, 50, 5700, 6, { w: 5, up: true, far: 24 });
    },
    moat(s) {
      const a = lead(s, 14, { y: 88 }), crocs = [44, 66, 88].map((x, i) => s.prop(s.P.croc, { x, y: 150, w: 25, z: 60 + i, flip: i === 2 }));
      s.prop(s.P.water, { x: 62, y: 103, w: 86, z: 70 }); s.prop('<div class="deep"></div>', { x: 62, y: 189, w: 85, z: 69 }); const foam = s.prop(s.P.foam, { x: 62, y: 105, w: 84, z: 75, s: .1, o: 0 });
      const jar = s.prop(s.P.jar.replaceAll('#d4274c', '#58c98c'), { x: 26, y: 60, w: 9, r: 120, z: 99, on: a });
      s.arm(a, 'r', 100, 0); s.shake(jar, 300, 3, 14); s.burst(s.P.drop, 34, 62, 400, 5, { w: 4, far: 6, fall: 26, ms: 900 });
      s.show(foam, 1000); s.to(foam, { s: 1 }, 1000, 1500); range(8).forEach(i => s.sound(1000 + i * 210, 'bubble'));
      crocs.forEach((c, i) => { s.arc(c, { y: 88 }, 2500 + i * 350, 600, 12); s.sound(2500 + i * 350, 'boing'); s.mood(c, 'joy', 3100 + i * 350); s.float(c, 3300 + i * 350, 4000, 3, 800); });
      range(14).forEach(i => { const b = s.prop(s.P.bubble, { x: 30 + (i * 29) % 64, y: 92, w: 4 + i % 4 * 2, o: 0, z: 98 }), t = 2300 + i * 300; s.show(b, t); s.to(b, { y: 10 + (i * 13) % 30, x: b.x + (i % 2 ? 6 : -6) }, t, 1900, 'ease-out'); s.hide(b, t + 1900, 80); if (i % 2) s.sound(t, 'bubble'); });
      s.sound(4000, 'tune'); s.mood(a, 'joy', 3400); s.to(jar, { o: 0 }, 2300, 200);
      const hat = s.prop(s.P.foam, { x: 14, y: 56, w: 17, o: 0, z: 99, on: a }); s.pop(hat, 4700); s.hop(a, 4800, 4, 2); s.arm(a, 'r', 125, 4800); s.arm(a, 'l', 125, 4800);
    },
    bell(s) {
      const big = s.prop(s.P.giant, { x: 66, y: 190, w: 70, z: 12 }), bell = s.prop(s.P.bell, { x: 28, y: 38, w: 25, z: 60 }), rope = s.prop(s.P.rope, { x: 28, y: 74, w: 4.5, z: 58 }), a = lead(s, 28, { y: 93, z: 99 });
      s.mood(big, 'shut', 0); s.arm(a, 'r', 130, 0, 1); s.arm(a, 'l', 130, 0, 1);
      const alarm = s.prop(s.P.alarm, { x: 91, y: 97, w: 13, z: 98 });
      s.shake(alarm, 200, 4, 12, 90); s.sound(200, 'ring'); s.to(big, { y: 124 }, 300, 800); s.sound(800, 'snore');
      const ding = t => { s.part(bell, '.swing', { rotate: ['0deg', '20deg', '-18deg', '10deg', '0deg'] }, t, 1000); s.sound(t + 200, 'bell'); s.to(rope, { y: 80 }, t - 150, 150); s.to(rope, { y: 74 }, t, 400); s.hop(a, t, 14, 1, 520); s.burst(s.P.note, 28, 26, t + 200, 4, { w: 6, far: 20 }); };
      ding(1600); ding(2700); s.shake(big, 2900, 1, 2); ding(3700);
      s.mood(big, 'eyes', 3950); s.hop(big, 3950, 5); s.open(big, 4600, 1100); s.sound(4600, 'yawn'); s.wave(a, 'r', 4900, 2);
      s.mood(big, 'joy', 5900); s.sound(5900, 'laugh'); s.shake(big, 5900, 2, 2); s.mood(a, 'joy', 5900); s.burst(s.P.heart, 66, 58, 6000, 7, { w: 7, far: 30 });
    },
    throne(s) {
      s.set('field', 0, 1);
      const line = s.prop(s.P.chequers, { x: 90, y: 76, w: 26, z: 20 }), a = lead(s, 86, { y: 86, w: 20 }), king = s.actor(other(s, 18, 5), 0, { x: 24, y: 79, w: 17, robe: '#7f3fb0', z: 62 }), seat = s.prop(s.P.throne, { x: 24, y: 96, w: 28, z: 60 }), crown = s.prop(s.P.crown, { x: 24, y: 56.5, w: 11, z: 63, on: king }), slow = s.prop(s.P.snail, { x: 30, y: 99, w: 14, z: 98 });
      s.arm(king, 'l', 60, 0, 1); s.arm(king, 'r', 60, 0, 1);
      [400, 900].forEach(t => { s.arm(a, 'l', 120, t); s.arm(a, 'l', 80, t + 250); s.sound(t, 'tick'); }); s.sound(1400, 'fanfare'); s.arm(a, 'l', 130, 1400);
      const team = [seat, give(king, seat), crown], go = (dx, at, ms, ease) => { team.forEach(p => s.to(p, { x: p.x + dx }, at, ms, ease)); s.roll(seat, at, ms, Math.abs(dx) / 14); };
      go(96, 1500, 1100, 'ease-in'); s.burst(s.P.puff, 16, 96, 1500, 6, { w: 9, up: true, far: 16 }); s.sound(1600, 'whoosh'); s.to(slow, { x: 40 }, 1500, 5600, 'linear');
      go(-140, 2600, 1); go(140, 2800, 1000, 'linear'); s.sound(2900, 'whoosh'); s.mood(king, 'joy', 2700); s.arm(king, 'l', 130, 2700); s.arm(king, 'r', 130, 2700); s.shake(line, 3300, 2, 6);
      go(-140, 3800, 1); go(74, 4000, 1300, 'ease-out'); team.forEach(p => s.hop(p, 5400, 4, 2)); s.sound(5300, 'fanfare'); s.rain([s.P.bit('#ff5d7d'), s.P.bit('#ffcb57'), s.P.bit('#5cc0ff')], 5300, 2000, 20, { w: 3 });
      s.mood(a, 'joy', 5300); s.hop(a, 5400, 7, 3);
    },
    // ---------- the station ----------
    bags(s) {
      const a = lead(s, 12), twin = s.prop(s.P.bag, { x: 84, y: 91, w: 24, z: 30 }), bag = s.prop(s.P.bag, { x: 44, y: 95, w: 32, z: 60 }), open = s.prop(s.P.bagopen, { x: 44, y: 95, w: 32, z: 60, o: 0 });
      s.hop(twin, 200, 4); s.hop(bag, 400, 4); s.talk(a, 300, 500);
      s.walk(a, 24, 700, 500); s.arm(a, 'r', 70, 1200); s.shake(bag, 1300, 3, 6); s.hide(bag, 2000); s.show(open, 2000); s.sound(2000, 'boing'); s.hop(a, 2000, 9); s.arm(a, 'r', 110, 2050);
      const colours = ['#ff7bac', '#5cc0ff', '#58c98c', '#b18cf0', '#ff9d3d'];
      range(16).forEach(i => { const k = s.prop(s.P.skate(colours[i % 5]), { x: 44, y: 78, w: 11, o: 0, z: 61 + i }), t = 2100 + i * 150; s.show(k, t); s.arc(k, { x: 8 + (i * 31) % 86, y: 91 + (i * 5) % 9 }, t, 800, 30, 360); if (i % 2) s.sound(t + 780, 'thud'); });
      const mine = [18.5, 27].map(x => s.prop(s.P.skate('#ff7bac'), { x: x - 12, y: 97, w: 11, o: 0, z: 96, on: a }));
      s.hop(a, 4900, 8); mine.forEach(k => s.pop(k, 5000)); s.to(a, { y: 90 }, 4950, 100);
      s.arm(a, 'l', 80, 5300); s.arm(a, 'r', 80, 5300); [a, ...mine].forEach(p => { s.to(p, { x: p.x + 50 }, 5400, 1200); s.to(p, { x: p.x - 22 }, 6700, 900); }); s.shake(a, 5500, 3, 9); s.sound(5400, 'whoosh'); s.mood(a, 'joy', 5400); s.sound(6700, 'whoosh');
    },
    whistle(s) {
      const train = s.prop(s.P.train, { x: 72, y: 95, w: 58, z: 50 }), cat = s.friend(other(s, 1, 14), { x: 64, y: 99, w: 13, z: 98 }), a = lead(s, 13);
      s.arm(a, 'r', 70, 200); s.open(cat, 500, 500); s.sound(500, 'meow'); s.hop(cat, 500, 4); s.burst(s.P.note, 64, 74, 600, 3, { w: 5, far: 14 });
      s.arm(a, 'l', 120, 1600); s.arm(a, 'l', 60, 2000, 150); s.sound(2000, 'tick');
      s.shake(train, 2200, 2, 2, 90); range(3).forEach(i => { const p = s.prop(s.P.smoke, { x: 58, y: 52, w: 10, o: 0, z: 40, on: train }); s.show(p, 2200 + i * 300); s.to(p, { y: 24 - i * 4, x: 52 + i * 5, s: 1.8 }, 2200 + i * 300, 900, 'ease-out'); s.hide(p, 3000 + i * 300, 300); s.sound(2200 + i * 300, 'chug'); });
      const ears = s.prop(s.P.miaow, { x: 72, y: 95, w: 58, z: 51, o: 0, on: train }), cry = s.prop(s.P.shout(window.Mellis.t(words.meow)), { x: 62, y: 34, w: 52, o: 0, z: 99, s: .3 });
      s.show(ears, 3500); s.sound(3500, 'pop'); s.open(train, 3700, 1100); s.sound(3700, 'meow'); s.show(cry, 3700); s.to(cry, { s: 1 }, 3700, 350, 'ease-out'); s.shake(cry, 4100, 2, 4); s.hop(train, 3700, 4, 2); s.hop(ears, 3700, 4, 2);
      s.hop(a, 3800, 8); s.hop(cat, 3800, 9); s.mood(cat, 'joy', 4300); s.mood(train, 'joy', 4800); s.mood(a, 'joy', 4300);
      s.open(cat, 5200, 500); s.sound(5200, 'meow'); s.open(train, 5900, 700); s.sound(5900, 'meow'); s.shake(cry, 5900, 2, 5); s.burst(s.P.heart, 48, 48, 6100, 7, { w: 6, far: 28 });
    },
    ticket(s) {
      const a = lead(s, 16, { r: s.P.punch }), cards = range(4).map(i => s.prop(s.P.ticket, { x: 56 + (i % 2) * 26, y: 52 + Math.floor(i / 2) * 17, w: 23, o: 0, z: 60, r: i % 2 ? 5 : -5 }));
      s.arm(a, 'r', 80, 0);
      cards.forEach((c, i) => { const t = 300 + i * 420; s.pop(c, t); s.sound(t + 200, 'snip'); s.sound(t + 300, 'snip'); s.arm(a, 'r', 95, t, 150); s.arm(a, 'r', 70, t + 180, 150); });
      const lamp = s.prop(s.P.lantern(true), { x: 32, y: 95, w: 13, z: 98, o: 0, lit: true }), beam = s.prop(s.P.glow, { x: 32, y: 116, w: 48, o: 0, lit: true, z: 1 });
      s.dim(.55, 2300, 600); s.sound(2300, 'down'); s.show(lamp, 2500, 300); s.show(beam, 2500, 400);
      const sky = [[14, 26], [34, 16], [52, 30], [72, 14], [90, 28], [24, 44], [44, 50], [64, 46], [84, 50], [8, 56], [94, 66], [58, 64]].map(([x, y], i) => s.prop(s.P.starlight, { x: 32, y: 84, w: 7 + i % 3 * 3, o: 0, lit: true }));
      sky.forEach((p, i) => { const to = [[14, 26], [34, 16], [52, 30], [72, 14], [90, 28], [24, 44], [44, 50], [64, 46], [84, 50], [8, 56], [94, 66], [58, 64]][i]; s.show(p, 3100 + i * 90, 300); s.to(p, { x: to[0], y: to[1] }, 3100 + i * 90, 1100, 'ease-out'); s.shake(p, 4300 + i * 60, 4, 14, 300); });
      s.sound(3100, 'up'); s.sound(3600, 'twinkle'); s.sound(4300, 'twinkle'); s.sound(5200, 'twinkle');
      s.mood(a, 'joy', 3600); s.arm(a, 'l', 125, 3600); s.arm(a, 'r', 125, 3600); s.dim(.4, 4300, 600); s.hop(a, 5200, 6, 3);
    },
    clock(s) {
      const wagon = s.prop(s.P.train, { x: 78, y: 95, w: 60, z: 20 }); s.prop(s.P.post, { x: 24, y: 95, w: 12, z: 30 });
      const clock = s.prop(s.P.clock, { x: 24, y: 58, w: 42, z: 40 }), a = lead(s, 50, { y: 94, z: 95 }), b = s.friend(other(s, 2, 8), { x: 40, w: 15, y: 97, z: 96, o: 0 });
      s.part(clock, '.minute', { rotate: ['0deg', '300deg'] }, 0, 1500, { easing: 'linear' }); s.part(clock, '.hour', { rotate: ['150deg', '175deg'] }, 0, 1500, { easing: 'linear' }); range(8).forEach(i => s.sound(i * 190, 'tick'));
      s.hop(a, 300, 6); s.arc(a, { x: 14, y: 78 }, 900, 600, 20); s.sound(900, 'boing'); s.arm(a, 'r', 130, 900); s.arm(a, 'l', 130, 900);
      s.part(clock, '.minute', { rotate: ['300deg', '296deg'] }, 1500, 200); s.shake(clock, 1500, 2, 3, 90); s.sound(1520, 'boing'); s.float(a, 1700, 1800, 1.5, 600);
      s.hop(wagon, 2000, 2, 2); s.mood(wagon, 'shut', 2100);
      s.arc(a, { x: 56, y: 94 }, 3500, 700, 16); s.arm(a, 'r', 60, 4100); s.arm(a, 'l', 60, 4100); s.sound(4200, 'soft');
      s.show(b, 3300); s.walk(b, 46, 3500, 800); s.arm(b, 'r', 70, 4400); s.arm(b, 'l', 70, 4400); s.to(b, { x: 50 }, 4400, 250); s.mood(a, 'shut', 4600); s.mood(b, 'shut', 4600);
      s.burst(s.P.heart, 53, 62, 4700, 9, { w: 7, far: 30 }); s.sound(4700, 'twinkle'); s.shake(a, 4800, 2, 3, 260); s.shake(b, 4800, 2, 3, 260);
      s.mood(wagon, 'joy', 5200); s.sound(6200, 'whistle'); s.mood(a, 'joy', 6200); s.mood(b, 'joy', 6200); s.wave(b, 'r', 6200, 2); s.wave(a, 'l', 6200, 2);
    },
    ducks(s) {
      const all = [], add = p => { all.push(p); return p; };
      const cart = add(s.prop(s.P.wagon, { x: 62, y: 95, w: 68, z: 20 })), a = lead(s, 8, { z: 98 });
      const spots = [[41, 83], [62, 83], [83, 83], [39, 63], [53, 63], [67, 63], [81, 63], [62, 47]];
      const ducks = spots.map(([x, y], i) => add(s.prop(s.P.duck(i % 2), { x: 14, y: 95, w: 14, o: 0, z: 21 + (i < 3 ? 1 : 3) })));
      add(s.prop(s.P.wagonfront, { x: 62, y: 95, w: 68, z: 30, on: cart }));
      s.arm(a, 'r', 80, 200);
      ducks.forEach((d, i) => { const t = 400 + i * 380; s.show(d, t); give(d, cart); s.arc(d, { x: spots[i][0], y: spots[i][1] }, t, 620, 26); s.sound(t + 80, 'quack'); s.sound(t + 600, 'pop'); s.arm(a, 'r', i % 2 ? 80 : 110, t, 200); });
      for (let k = 0; k < 3; k++) ducks.forEach((d, i) => { s.hop(d, 4200 + k * 420 + (i % 2) * 210, 4, 1, 330); if (i % 3 === k) s.sound(4200 + k * 420 + i * 40, 'quack'); });
      s.sound(5500, 'whistle'); s.wave(a, 'r', 5400, 5); s.mood(a, 'joy', 5400);
      s.hop(cart, 5700, 1.6, 5, 420); s.roll(cart, 5700, 2100, 1.5); range(6).forEach(i => s.sound(5700 + i * 360, 'chug'));
    },
    scarf(s) {
      const train = s.prop(s.P.train, { x: 72, y: 95, w: 58, z: 50 }), a = lead(s, 8), wool = s.prop(s.P.scarf, { x: 14, y: 78, w: 16, z: 60, o: 0 });
      range(4).forEach(i => { const p = s.prop(s.P.smoke, { x: 57, y: 54, w: 10, o: 0, z: 40, on: train }), t = i * 520; s.show(p, t); s.to(p, { y: 18, x: 51 + i * 6, s: 1.8 }, t, 900, 'ease-out'); s.hide(p, t + 800, 300); s.sound(t, 'chug'); });
      s.mood(train, 'shut', 0); s.shake(train, 300, 5, 1.2, 80); s.talk(a, 600, 600); s.arm(a, 'l', 60, 600);
      s.show(wool, 1700); s.arm(a, 'r', 115, 1700); give(wool, train); s.arc(wool, { x: 59, y: 106 }, 2100, 1000, 34, 360); s.to(wool, { s: 1.3 }, 2100, 1000); s.sound(2100, 'whoosh'); s.sound(3080, 'soft'); s.shake(wool, 3100, 1, 5);
      s.mood(train, 'eyes', 3300); s.hop(train, 3300, 3); s.hop(wool, 3300, 3); s.mood(train, 'joy', 3900); s.sound(3900, 'whistle');
      range(4).forEach(i => { const p = s.prop(s.P.heart, { x: 57, y: 54, w: 9, o: 0, z: 40, on: train }), t = 4000 + i * 480; s.show(p, t); s.to(p, { y: 16, x: 49 + i * 7, s: 1.5 }, t, 1100, 'ease-out'); s.hide(p, t + 1000, 300); });
      s.mood(a, 'joy', 4200); s.to(a, { x: 18 }, 4300, 400); s.mood(a, 'shut', 4900); s.arm(a, 'r', 70, 4700); s.shake(a, 5000, 2, 3, 220); s.float(train, 4600, 2000, 1.4, 500); s.float(wool, 4600, 2000, 1.4, 500);
    },
    // ---------- the wood ----------
    dragon(s) {
      const d = s.prop(s.P.dragon, { x: 68, y: 95, w: 60, z: 40 }), a = lead(s, 11, { l: s.P.mallow.replaceAll('97 137', '23 137').replace('130 118', '-8 118').replace('130 118', '-8 118').replace('x="122"', 'x="-20"') });
      s.arm(a, 'l', 95, 0, 1); s.mood(d, 'shut', 0); s.float(d, 0, 1700, 1, 850); range(2).forEach(i => { const z = s.prop(s.P.zed, { x: 50, y: 42, w: 6 + i * 2, o: 0 }); s.show(z, i * 700); s.to(z, { x: 40, y: 20 }, i * 700, 900); s.hide(z, i * 700 + 800, 200); s.sound(i * 700, 'snore'); });
      const achoo = (p, at) => { s.part(p, '.head', { rotate: ['0deg', '-12deg', '16deg', '0deg'] }, at, 700, { fill: 'none' }); s.open(p, at + 300, 260); };
      s.mood(a, 'shut', 900); achoo(a, 1200); s.sound(1200, 'sneeze'); s.hop(a, 1500, 8); s.burst(s.P.drop, 22, 66, 1520, 6, { w: 4, far: 16 });
      s.mood(d, 'eyes', 1900); s.hop(d, 1900, 6); s.mood(a, 'eyes', 1950); s.sound(1900, 'boing');
      const puff = at => { s.part(d, '.head', { rotate: ['0deg', '10deg', '-12deg', '0deg'] }, at, 900, { fill: 'none' }); s.mood(d, 'shut', at); s.open(d, at + 400, 400); s.sound(at, 'roar'); const f = s.prop(s.P.fire, { x: 46, y: 74, w: 10, o: 0, z: 97, on: d }); s.show(f, at + 430); s.to(f, { x: 34, s: 3 }, at + 430, 380, 'ease-out'); s.hide(f, at + 760, 200); s.mood(d, 'eyes', at + 950); };
      puff(2800); s.hop(a, 3300, 12); s.to(a, { x: 7 }, 3300, 300); s.burst(s.P.puff, 14, 74, 3500, 5, { w: 8, far: 14 });
      s.mood(a, 'shut', 4300); achoo(a, 4400); s.sound(4400, 'sneeze'); puff(5000); s.burst(s.P.puff, 16, 70, 5700, 5, { w: 7, far: 12 });
      s.mood(d, 'joy', 6100); s.sound(6100, 'laugh'); s.hop(d, 6100, 4, 3); bow(s, a, 6100);
    },
    honey(s) {
      const a = lead(s, 88, { y: 87 }), drops = range(9).map(i => s.prop(s.P.honeydrop, { x: 80 - i * 7.5, y: 96 + (i % 2) * 2, w: 8, o: 0, z: 20 })), pot = s.prop(s.P.pot, { x: 78, y: 74, w: 14, r: -50, z: 99, on: a });
      s.arm(a, 'l', 90, 0, 1);
      s.prop(s.P.bunting, { x: 22, y: 52, w: 44, z: 10 }); const table = s.prop(s.P.table, { x: 20, y: 92, w: 32, z: 15 }); s.prop(s.P.cake, { x: 20, y: 80, w: 17, z: 16, on: table });
      drops.forEach((d, i) => { const t = 300 + i * 170; s.pop(d, t); });
      s.walk(a, 92, 300, 600); s.to(pot, { x: 84 }, 300, 600);
      const ants = range(6).map(i => s.prop(s.P.ant, { x: 108 + i * 13, y: 97, w: 13, z: 97, flip: true }));
      s.turn(a, true, 1900); s.arm(a, 'r', 100, 2000);
      ants.forEach((n, i) => { s.to(n, { x: 14 + i * 12 }, 2000, 2900, 'linear'); s.float(n, 2000 + i * 60, 2900, 2, 240); }); range(12).forEach(i => s.sound(2000 + i * 240, 'tick'));
      s.sound(5000, 'tune'); ants.forEach((n, i) => s.hop(n, 5000 + (i % 2) * 180, 9, 5, 360)); s.sound(6000, 'tune');
      s.burst([s.P.bit('#ff5d7d'), s.P.bit('#ffcb57'), s.P.bit('#5cc0ff')], 24, 62, 5000, 14, { w: 3, far: 34, fall: 14, ms: 1300 }); s.mood(a, 'joy', 5000); s.hop(a, 5100, 6, 4);
    },
    leaves(s) {
      const colours = ['#e07a2e', '#ffb52e', '#d23c44'], a = lead(s, 10, { r: s.P.broom });
      const litter = range(12).map(i => s.prop(s.P.leaf(colours[i % 3]), { x: 16 + i * 7, y: 90 + (i * 5) % 9, w: 7, r: i * 40, z: 20 })), pile = s.prop(s.P.pile, { x: 58, y: 98, w: 60, s: .1, o: 0, z: 50 });
      s.arm(a, 'r', 35, 0);
      s.walk(a, 34, 300, 2100); range(6).forEach(i => { s.sound(300 + i * 350, 'sweep'); s.arm(a, 'r', i % 2 ? 20 : 60, 300 + i * 350, 330); });
      litter.forEach((l, i) => { s.arc(l, { x: 56 + (i % 5) * 5, y: 94 }, 500 + i * 150, 600, 14, 300); s.hide(l, 1100 + i * 150 + 500, 200); });
      s.show(pile, 1200); s.to(pile, { s: 1 }, 1200, 1500, 'ease-out');
      const hogs = [48, 66, 84].map((x, i) => [s.friend(other(s, 19, 7), { x: 108 + i * 4, y: 88, w: 13, z: 45 }), x]);
      hogs.forEach(([h, x], i) => { const t = 3000 + i * 500; s.arc(h, { x, y: 92 }, t, 800, 50, -360); s.sound(t, 'boing'); s.sound(t + 760, 'sweep'); s.burst(colours.map(c => s.P.leaf(c)), x, 80, t + 760, 8, { w: 6, up: true, far: 28, ms: 900 }); s.mood(h, 'shut', t + 1200); s.float(h, t + 1300, 3000, 1, 900); });
      s.sound(5400, 'snore'); s.sound(6400, 'snore'); [[88, 56], [70, 54], [52, 56]].forEach(([x, y], i) => { const z = s.prop(s.P.zed, { x, y, w: 5, o: 0, z: 99 }); s.show(z, 5300 + i * 300, 200); s.to(z, { y: y - 20, s: 1.5 }, 5300 + i * 300, 1300); });
      s.mood(a, 'joy', 5000); s.arm(a, 'l', 70, 5200); s.hop(a, 5300, 3);
    },
    acorn(s) {
      s.set('field', 0, 1);
      const a = lead(s, 20), nut = s.prop(s.P.acorn, { x: 30, y: 74, w: 8, z: 95 }), hill = s.prop(s.P.mound, { x: 62, y: 95, w: 24, z: 60, o: 0 }), can = s.prop(s.P.can, { x: 44, y: 72, w: 14, z: 99, o: 0 });
      s.arm(a, 'r', 85, 0); s.arc(nut, { x: 62, y: 95 }, 300, 600, 12); s.sound(880, 'thud'); s.pop(hill, 1000); s.hide(nut, 1000);
      s.walk(a, 32, 1000, 400); s.show(can, 1500); s.to(can, { r: -28 }, 1600, 300); s.burst(s.P.drop, 52, 74, 1800, 8, { w: 4, far: 8, fall: 20, ms: 800, gap: 90 }); s.sound(1800, 'bubble'); s.sound(2000, 'bubble'); s.sound(2200, 'bubble'); s.hide(can, 2900, 200); s.arm(a, 'r', 0, 2900);
      const sun = s.prop(s.P.sun, { x: -14, y: 60, w: 20, z: 3 }), moon = s.prop(s.P.moon, { x: -14, y: 60, w: 18, z: 3 });
      s.arc(sun, { x: 114 }, 2700, 1100, 34); s.arc(moon, { x: 114 }, 3500, 1100, 34); s.dim(.4, 3600, 300); s.dim(0, 4400, 300); s.mood(a, 'shut', 3500); s.mood(a, 'eyes', 4500); s.sound(2700, 'up'); s.sound(3500, 'down');
      const leaf = s.prop(s.P.sprout, { x: 62, y: 88, w: 12, o: 0, z: 61 }), tree = s.prop(s.P.tree, { x: 62, y: 95, w: 62, o: 0, s: .05, z: 30 });
      s.pop(leaf, 4600); s.hop(a, 4700, 5); s.show(tree, 5300); s.to(tree, { s: 1.05 }, 5300, 700, 'ease-out'); s.to(tree, { s: 1 }, 6000, 200); s.hide(leaf, 5500); s.hide(hill, 5500, 200); s.sound(5300, 'up'); s.shake(tree, 6100, 1, 2);
      s.burst(s.P.leaf('#7fce6a'), 64, 40, 5900, 8, { w: 6, far: 34, fall: 10, ms: 1200 }); s.arc(a, { x: 57, y: 64 }, 6500, 900, 26); s.to(a, { s: .42 }, 6500, 900); a.el.style.zIndex = 70; s.mood(a, 'joy', 6500); s.sound(6500, 'boing'); s.wave(a, 'r', 7400, 2); s.sound(7400, 'ding');
    },
    lights(s) {
      s.dim(.45, 0, 1);
      const posts = [24, 50, 76].map(x => [s.prop(s.P.lantern(false), { x, y: 38, w: 10, z: 10 }), s.prop(s.P.lantern(true), { x, y: 38, w: 10, o: 0, lit: true }), s.prop(s.P.glow, { x, y: 48, w: 32, o: 0, lit: true, z: 1 })]);
      const a = lead(s, -14, { r: s.P.torchlight }), halo = s.prop(s.P.glow, { x: 0, y: 96, w: 30, lit: true, z: 1, on: a });
      s.arm(a, 'r', 50, 0, 1); s.walk(a, 84, 200, 5200); s.to(halo, { x: 95 }, 200, 5200, 'linear');
      const moths = range(4).map(i => s.prop(s.P.moth, { x: -32 - i * 15, y: 74 + (i % 2) * 8, w: 14, lit: true }));
      moths.forEach((m, i) => { s.flap(m, 0, 7600, 200); s.to(m, { x: 67 - i * 15 }, 200, 5200, 'linear'); s.float(m, 200 + i * 120, 5000, 4, 700); });
      posts.forEach(([, on, glow], i) => { const t = 200 + 5200 * (posts[i][0].x + 14) / 98; s.show(on, t); s.show(glow, t, 300); s.sound(t, 'twinkle'); });
      s.dim(.3, 5000, 700); s.turn(a, true, 5600); s.mood(a, 'joy', 5600); s.arm(a, 'l', 100, 5600);
      moths.forEach((m, i) => { s.arc(m, { x: posts[i % 3][0].x + (i === 3 ? 13 : 7), y: 40 + (i === 3 ? 12 : 0) }, 5700 + i * 150, 900, 10); }); s.burst(s.P.star, 50, 46, 6500, 9, { w: 5, far: 34 }); s.sound(6500, 'ding');
    },
    mushroom(s) {
      const spotty = s.prop(s.P.mushroom(true), { x: 64, y: 95, w: 46, z: 40 }), hat = s.prop(s.P.woolly, { x: 36, y: 76, w: 20, z: 60, s: .2, o: 0 }), a = lead(s, 16, { r: s.P.needle }), kids = [[88, 98, 17], [40, 99, 14]].map(([x, y, w]) => s.prop(s.P.mushroom(true), { x, y, w, z: 96 }));
      s.mood(spotty, 'shut', 0); s.shake(spotty, 200, 2, 4); s.arm(a, 'r', 90, 0);
      s.show(hat, 900); s.to(hat, { s: 1 }, 900, 1700, 'linear'); range(7).forEach(i => { s.arm(a, 'r', i % 2 ? 75 : 105, 900 + i * 240, 220); s.sound(900 + i * 240, 'snip'); });
      s.mood(spotty, 'eyes', 2400); s.arc(hat, { x: 64, y: 81.5 }, 2900, 800, 26); s.to(hat, { s: 2.52 }, 2900, 800); s.sound(2900, 'up'); s.sound(3680, 'soft'); s.shake(spotty, 3700, 1, 4); s.shake(hat, 3700, 1, 4);
      s.mood(spotty, 'joy', 3900); s.burst(s.P.heart, 64, 48, 3900, 8, { w: 7, far: 34 }); s.sound(3900, 'fanfare');
      for (let i = 0; i < 3; i++) { s.hop(spotty, 4700 + i * 460, 5, 1, 400); s.hop(hat, 4700 + i * 460, 5, 1, 400); s.sound(4700 + i * 460, 'soft'); }
      kids.forEach((k, i) => { s.hop(k, 5000 + i * 200, 8, 4, 330); s.open(k, 5200 + i * 200, 600); }); s.mood(a, 'joy', 4000); s.arm(a, 'l', 90, 5600); s.hop(a, 5900, 5, 2);
    },
    // ---------- the museum ----------
    dino(s) {
      const base = s.prop(s.P.plinth, { x: 70, y: 97, w: 62, z: 30 });
      const looks = ['dinopink', 'dinogreen', 'dinoglow'].map((k, i) => s.prop(s.P[k], { x: 70, y: 86, w: 57, z: 40, o: i ? 0 : 1, lit: i === 2, on: base })), a = lead(s, 14);
      const spot = s.prop(s.P.beam('#ff5fb060'), { x: 68, y: 92, w: 76, z: 50, on: base }), sw = [true, false].map(on => s.prop(s.P.lever(on), { x: 38, y: 97, w: 13, z: 98, o: on ? 1 : 0 }));
      const flick = (on, at) => { s.arm(a, 'r', on ? 90 : 45, at - 150, 150); s.show(sw[on ? 0 : 1], at); s.hide(sw[on ? 1 : 0], at); s.sound(at, 'tap'); };
      s.mood(looks[0], 'joy', 300); s.hop(looks[0], 400, 3, 2); s.talk(a, 400, 700);
      flick(false, 1700); s.hide(spot, 1700); s.hide(looks[0], 1700); s.show(looks[1], 1700); s.hop(looks[1], 1800, 4); s.mood(looks[1], 'eyes', 1700); s.sound(1800, 'boing');
      flick(true, 2900); s.show(spot, 2900); s.show(looks[0], 2900); s.hide(looks[1], 2900); s.hop(looks[0], 2950, 3); s.sound(2950, 'pop');
      flick(false, 4000); s.hide(spot, 4000); s.hide(looks[0], 4000); s.dim(.88, 4000, 200); s.show(looks[2], 4250); s.mood(looks[2], 'joy', 4250); s.sound(4250, 'up');
      s.sound(4700, 'disco'); s.hop(looks[2], 4700, 6, 6, 330); s.shake(looks[2], 4700, 6, 4, 165);
      const glow = s.prop(s.P.glow, { x: 62, y: 100, w: 84, z: 1, o: 0, lit: true, full: .45 }); s.show(glow, 4300, 500); s.burst(s.P.starlight, 62, 60, 4800, 10, { w: 6, far: 44, ms: 1700 }); s.dim(.3, 6300, 500); s.mood(a, 'joy', 4700); s.hop(a, 5000, 6, 4);
    },
    portrait(s) {
      const who = other(s, 11, 3), pic = s.prop(s.P.frame(`<svg x="36" y="18" width="68" height="84" viewBox="0 0 120 130">${art.face(who, 20)}</svg>`), { x: 50, y: 58, w: 44, z: 20 }), a = lead(s, 16);
      const bats = [10, 25, 41, 57].map((x, i) => s.prop(s.P.bat, { x: i % 2 ? 114 : -14, y: 30 + i * 6, w: 18, z: 50 }));
      pic.el.style.transformOrigin = '0 -19cqw'; s.arm(a, 'r', 100, 300); s.to(pic, { r: 180 }, 700, 700); s.sound(700, 'whoosh'); s.sound(1400, 'thud'); s.shake(pic, 1420, 1, 4);
      bats.forEach((b, i) => { b.el.style.transformOrigin = '0 -7cqw'; const x = [10, 25, 41, 57][i], t = 1900 + i * 220; s.flap(b, 0, t + 1000, 160); s.to(b, { x, y: 82 }, t, 900); s.sound(t, 'wind'); s.to(b, { r: 180 }, t + 900, 350); s.sound(t + 1200, 'pop'); s.float(b, t + 1400, 2600, 1, 900); s.mood(b, 'joy', t + 1500 + i * 100); });
      const bar = s.prop(art.pen.svg('0 0 200 8', art.pen.line('M4 4H196', '#342535', 8) + art.pen.line('M4 4H196', '#e9c98b', 4)), { x: 41, y: 71, w: 76, z: 49 });
      s.sound(4300, 'laugh'); s.walk(a, 87, 1500, 1100); s.arc(a, { x: 87, y: 93 }, 4600, 800, 18); a.el.style.transformOrigin = '0 -21cqw'; s.to(a, { r: 180 }, 4600, 800); s.arm(a, 'l', 150, 4900); s.arm(a, 'r', 150, 4900); s.sound(4600, 'boing'); s.mood(a, 'joy', 5400); s.shake(a, 5500, 3, 4, 200); s.burst(s.P.heart, 50, 40, 5600, 6, { w: 6, far: 28 }); s.to(bar, { o: 1 }, 0, 1);
    },
    moon(s) {
      const pen = art.pen, scene = (sky, more) => s.P.frame(pen.box(17, 17, 106, 86, 3, sky, 4) + more);
      s.prop(scene('#1f2a5c', pen.glint(36, 40, .7, '#ffe9a8') + pen.glint(104, 34, .8, '#ffe9a8') + pen.glint(92, 74, .6, '#ffe9a8') + pen.glint(38, 80, .5, '#ffe9a8')), { x: 26, y: 58, w: 40, z: 20 });
      s.prop(scene('#8fdcf5', pen.path('M17 103V84Q44 66 72 84T123 80V103Z', '#7fce6a', 3)), { x: 74, y: 58, w: 40, z: 20 });
      const moon = s.prop(s.P.moon, { x: 26, y: 47, w: 16, z: 40 }), sun = s.prop(s.P.sun, { x: 80, y: 48, w: 17, z: 30 }), a = lead(s, 20, { y: 95, z: 60 });
      s.mood(moon, 'shut', 0); s.arm(a, 'r', 130, 400); s.arm(a, 'l', 130, 400); s.hop(a, 700, 6); s.arc(moon, { x: 20, y: 54 }, 900, 400, 4); s.sound(900, 'pop'); s.mood(moon, 'eyes', 1000); moon.el.style.zIndex = 70;
      s.walk(a, 60, 1500, 1500); s.to(moon, { x: 60 }, 1500, 1500, 'linear'); s.mood(sun, 'eyes', 2400);
      s.arc(moon, { x: 66, y: 48 }, 3100, 500, 6); s.sound(3100, 'up'); s.arm(a, 'r', 40, 3600); s.arm(a, 'l', 40, 3600);
      s.shake(sun, 3700, 1, 6); s.shake(moon, 3700, 1, 6); s.mood(sun, 'joy', 4100); s.mood(moon, 'joy', 4100); s.to(moon, { x: 69 }, 4200, 300); s.to(sun, { x: 79 }, 4200, 300);
      s.burst(s.P.heart, 74, 40, 4400, 9, { w: 6, far: 28 }); s.sound(4400, 'twinkle'); range(4).forEach(i => { s.hop(sun, 5000 + i * 420, 3, 1, 380); s.hop(moon, 5200 + i * 420, 3, 1, 380); }); s.sound(5000, 'tune'); s.walk(a, 42, 4500, 700); bow(s, a, 5300);
    },
    statue(s) {
      const stone = s.prop(s.P.statue, { x: 66, y: 97, w: 42, z: 40 }), a = lead(s, 14), socks = [['#ff7bac', 59], ['#5cc0ff', 72.500]].map(([c, x], i) => s.prop(s.P.sock(c), { x: 26, y: 74, w: 10, o: 0, z: 60 }));
      s.mood(stone, 'shut', 0); s.shake(stone, 200, 5, 1.6, 70); range(4).forEach(i => s.sound(200 + i * 160, 'tick')); s.burst(s.P.snow, 66, 90, 400, 6, { w: 5, up: true, far: 22 });
      s.walk(a, 34, 900, 700); s.arm(a, 'r', 80, 1500); s.sound(1700, 'ding'); s.hop(a, 1750, 6); s.arm(a, 'r', 100, 1800);
      socks.forEach((k, i) => { const t = 2500 + i * 700; s.show(k, t); give(k, stone); s.arc(k, { x: [59.5, 73][i], y: 89 }, t, 550, 16, 360); s.sound(t + 530, 'pop'); s.shake(stone, t + 550, 1, 2); });
      s.mood(stone, 'eyes', 3900); s.hop(stone, 4000, 2); s.mood(stone, 'joy', 4400); s.sound(4400, 'laugh'); s.burst(s.P.heart, 66, 40, 4400, 7, { w: 6, far: 28 });
      s.sound(5000, 'tune'); s.sound(5950, 'tune'); s.part(stone, '.armr', { rotate: ['0deg', '-22deg', '18deg', '0deg'] }, 5000, 500, { iterations: 4 }); s.part(stone, '.head', { rotate: ['0deg', '-9deg', '9deg', '0deg'] }, 5000, 500, { iterations: 4 });
      socks.forEach((k, i) => s.hop(k, 5000 + i * 250, 3, 4, 500)); s.mood(a, 'joy', 4600); s.hop(a, 5000, 6, 5, 400);
    },
    gem(s) {
      const cart = s.prop(s.P.trolley, { x: 34, y: 98, w: 28, z: 50 }), pad = s.prop(s.P.cushion, { x: 34, y: 90, w: 20, z: 51 }), gem = s.prop(s.P.gem, { x: 34, y: 87, w: 19, z: 52 }), a = lead(s, 10);
      const ray = s.prop(s.P.beam('#fff1a870'), { x: 64, y: 93, w: 44, z: 45, o: 0 }), bow_ = s.prop(s.P.rainbow, { x: 50, y: 66, w: 78, z: 10, o: 0 }); s.show(bow_, 3000);
      s.arm(a, 'r', 70, 0); s.arm(a, 'l', 40, 0); s.sound(300, 'sweep');
      s.walk(a, 38, 300, 1800); [cart, pad, gem].forEach(p => s.to(p, { x: 64 }, 300, 1800, 'linear')); s.roll(cart, 300, 1800, 2);
      s.show(ray, 2300, 500); s.sound(2300, 'up'); s.hop(gem, 2500, 4); s.burst(s.P.star, 64, 74, 2700, 8, { w: 5, far: 22 });
      s.draw(bow_, 3000, 1500, 120); s.sound(3000, 'twinkle'); s.sound(3500, 'twinkle'); s.sound(4000, 'twinkle'); s.dim(.25, 2900, 500);
      s.mood(a, 'joy', 3400); const kids = [[88, 2, 4], [20, 6, 7]].map(([x, id, alt], i) => { const k = s.friend(other(s, id, alt), { x: i ? -10 : 110, w: 15, y: 96 }); s.walk(k, x, 3900, 700); s.mood(k, 'joy', 4700); s.arm(k, 'l', 125, 4700); s.arm(k, 'r', 125, 4700); s.hop(k, 4800, 7, 5); return k; });
      [['#ff7bac', 26, 40], ['#5cc0ff', 78, 34], ['#ffcb57', 52, 26]].forEach(([c, x, y], i) => { const b = s.prop(s.P.butterfly(c), { x: 64, y: 78, w: 10, o: 0, z: 97 }); s.show(b, 4400 + i * 200); s.flap(b, 4400, 3000); s.to(b, { x, y }, 4400 + i * 200, 1300, 'ease-out'); }); s.cheer(a, 5300);
    },
    space(s) {
      const ship = s.prop(s.P.rocket, { x: 60, y: 96, w: 46, z: 40 }), a = lead(s, 14), face = s.head(s.cast.who, s.cast.look & 3, { x: 60, y: 63.5, w: 14, z: 41, o: 0 }), knob = s.prop(s.P.button, { x: 88, y: 96, w: 15, z: 60 });
      s.walk(a, 34, 200, 600); s.arc(a, { x: 60, y: 86 }, 900, 600, 26); s.to(a, { s: .35 }, 900, 600); s.hide(a, 1450, 60); s.lead = face; s.sound(900, 'boing'); s.show(face, 1550); s.sound(1560, 'pop');
      s.shake(face, 1700, 1, 8); [2100, 2500, 2900].forEach(t => { s.sound(t, 'tick'); s.shake(ship, t, 1, 1.4, 90); });
      s.part(knob, '.press', { translate: ['0 0', '0 7px', '0 0'] }, 3300, 300); s.sound(3300, 'tap'); s.shake(ship, 3450, 3, 2.4, 60); s.shake(face, 3450, 3, 2.4, 60); s.burst(s.P.puff, 60, 95, 3450, 8, { w: 14, far: 28 }); s.mood(face, 'shut', 3450);
      s.dim(.22, 4100, 300); const ball = s.prop(s.P.disco, { x: 26, y: -2, w: 19, lit: true }); s.to(ball, { y: 36 }, 4100, 500, 'ease-out');
      s.sound(4300, 'disco'); s.sound(6220, 'disco'); s.mood(face, 'joy', 4300);
      for (let i = 0; i < 9; i++) { const t = 4300 + i * 400; [ship, face].forEach(p => { s.hop(p, t, 5, 1, 380); s.to(p, { x: i % 2 ? 57 : 64 }, t, 380); }); }
      range(4).forEach(k => s.burst([s.P.note, s.P.star, s.P.heart], 60, 50, 4400 + k * 800, 7, { w: 7, far: 44, ms: 1100, z: 99 }));
      ['#ff5fb050', '#5cc0ff50', '#ffe05c50'].forEach((c, i) => { const r = s.prop(s.P.beam(c), { x: 24 + i * 26, y: 96, w: 40, lit: true, o: 0, z: 1 }); s.show(r, 4300 + i * 200, 200); s.to(r, { x: 74 - i * 22 }, 4500, 1500); s.to(r, { x: 24 + i * 26 }, 6000, 1500); });
    },
  };
  // how the culprit says goodbye in each one (finale in stage.js)
  window.DBeats = {
    gift: 'kiss',
    cake: 'kiss', letter: 'giggle', flour: 'bow', bread: 'giggle', jam: 'giggle', cookies: 'kiss', butterflies: 'bow', nose: 'kiss', popcorn: 'bow', balloons: 'giggle', cards: 'bow', drum: 'giggle',
    crown: 'kiss', key: 'spin', flag: 'giggle', moat: 'spin', bell: 'bow', throne: 'spin', bags: 'spin', whistle: 'bow', ticket: 'spin', clock: 'kiss', ducks: 'bow', scarf: 'kiss',
    dragon: 'giggle', honey: 'flip', leaves: 'bow', acorn: 'giggle', lights: 'bow', mushroom: 'kiss', dino: 'spin', portrait: 'giggle', moon: 'kiss', statue: 'flip', gem: 'bow', space: 'giggle',
  };
})();

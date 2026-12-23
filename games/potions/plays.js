// The sixteen stories, one for each spell. Each has a place, what happens before her tap (one), where she taps (tap) and what comes
// after (two). A perfect potion (s.gold) changes the ending itself. Times are in milliseconds; the stage is 100 × 100, feet on the ground.
(function () {
  'use strict';
  const range = n => Array.from({ length: n }, (_, i) => i);
  const { splat, beam, glow, light } = window.PotionSets;
  const HIGH = [659, 784, 880, 1047, 1175, 1319], SONG = [523, 659, 784, 1047, 784, 1047];
  // the prize of ⭐⭐⭐ ends every story with light, a golden shower and something of its own
  const crown = (s, at, w = 46) => { const c = s.hat(s.me, 'crown', w, { o: 0 }); s.run(c.el, { translate: ['0 -300%', '0 12%', '0 0'], opacity: [1, 1, 1] }, at, 620, { easing: 'ease-in' }); s.sound(at + 560, 'ding'); };

  window.PotionPlays = {
    // ---------- the snail who is late for the race ----------
    dash: {
      place: 'dash',
      one(s) {
        const a = s.rival1 = s.pal('bunny', { x: 70, y: 84, w: 25 }), b = s.rival2 = s.pal('mouse', { x: 58, y: 94, w: 23 }), me = s.me = s.actor(s.who, { x: 22, y: 90, w: 40 });
        [300, 620].forEach(t => s.sound(t, 'ding')); s.sound(940, 'engine');
        [a, b].forEach((p, i) => { s.mood(p, 'grin', 0); s.shake(p, 200, 2, 4); s.to(p, { x: 170 }, 950 + i * 90, 700, 'ease-in'); s.hop(p, 950 + i * 90, 6, 3, 220); });
        s.burst('cloud', 62, 86, 1000, 6, { up: true, w: 11, far: 22 });
        s.to(me, { x: 25 }, 900, 900); s.shake(me, 950, 2, 3); s.mood(me, 'gasp', 1000);
        let t = s.sip(me, 1700);
        s.wings = [0, 1].map(i => { const w = me.wear('wing', { x: i ? 62 : 24, y: 42, w: 62, back: !!i, o: 0 }); s.run(w.el, { opacity: [1, 1], scale: [0, 1.3, 1] }, t, 380); s.run(w.art, { rotate: ['26deg', '-22deg', '26deg'] }, t + 300, 130, { iterations: 26 }); return w; });
        s.sound(t, 'boing');
        // far too fast, and the wrong way
        s.to(me, { y: 70 }, t + 350, 300); s.path(me, [[78, 62], [16, 52], [84, 44], [50, 58]], t + 650, 1500, 'linear'); s.run(me.turn, { scale: ['1 1', '1 1', '-1 1', '-1 1', '1 1', '1 1'], rotate: ['0deg', '-14deg', '14deg', '-14deg', '0deg'] }, t + 650, 1500, { fill: 'none' });
        [650, 1000, 1400, 1800].forEach(d => s.sound(t + d, 'whoosh')); s.shake(me, t + 2150, 2, 7, 70);
        return t + 2450;
      },
      tap: s => ({ x: 50, y: 40, idle: () => { s.wings.forEach(w => s.loop(w.art, { rotate: ['26deg', '-22deg', '26deg'] }, 150)); s.loop(s.me.hop, { translate: ['0 0', '2px -3px', '-2px 2px', '0 0'] }, 130); } }),
      two(s) {
        const me = s.me, [a, b] = [s.rival1, s.rival2];
        s.wings.forEach(w => s.run(w.art, { rotate: ['26deg', '-22deg', '26deg'] }, 0, 120, { iterations: 26 }));
        s.sound(0, 'engine'); s.sound(250, 'whoosh'); s.mood(me, 'grin', 200); s.to(me, { x: 38, y: 80, r: 12 }, 0, 500); s.pan(-88, 150, 2700, 'cubic-bezier(.5, 0, .5, 1)');
        range(9).forEach(i => { const l = s.prop('<div class="streak"></div>', { x: 120, y: 24 + (i * 23) % 68, w: 26, z: 3, o: 0 }); s.to(l, { x: -60, o: .8 }, 250 + i * 230, 420, 'linear'); });
        // she passes everybody
        [a, b].forEach((p, i) => { s.to(p, { x: 160 }, 0, 1); s.hop(p, 300, 5, 10, 190); s.to(p, { x: -60 }, 600 + i * 420, 900, 'linear'); s.mood(p, 'gasp', 850 + i * 420); s.sound(850 + i * 420, 'squeak'); });
        const line = s.prop('flag', { x: 134, y: 91, w: 40, z: 40 }), cup = s.prop('cupRace', { x: 140, y: 40, w: 30, z: 120, mid: true });
        s.to(line, { x: 78 }, 2000, 650, 'ease-out'); s.to(me, { x: 64, r: 0, y: 90 }, 2300, 500, 'ease-out'); s.sound(2550, 'boom'); s.quake(2560); s.shake(line, 2560, 4, 12, 90); s.squash(me, 2560, .7, 1.25);
        s.burst(['star', 'cloud'], 72, 80, 2600, 10, { up: true, far: 34 });
        // … and the cup lands on her head like a hat
        s.arc(cup, { x: me.top().x, y: me.top().y + 8 }, 2800, 700, 14, 540); s.hide(cup, 3490); const worn = s.hat(me, 'cupRace', 62, { r: 180, o: 0, mid: true }); s.run(worn.el, { opacity: [1, 1] }, 3490, 1); s.sound(3480, 'thud'); s.hop(me, 3500, 3, 1); s.mood(me, 'gasp', 3490); s.mood(me, 'grin', 3900);
        s.to(a, { x: 22 }, 3300, 900); s.hop(a, 3300, 4, 4, 230); s.to(b, { x: 40, y: 97 }, 3500, 900); s.hop(b, 3500, 4, 4, 230); [a, b].forEach(p => s.mood(p, 'grin', 4300)); s.hop(a, 4400, 9, 3); s.hop(b, 4500, 9, 3); s.hop(me, 4400, 6, 3);
        s.sound(3950, 'fanfare'); s.sound(4300, 'clap'); s.rain(['star', 'flower', 'heart'], 3900, 2000, 16);
        if (!s.gold) return 5700;
        s.golden(4500); s.wings.forEach(w => { s.run(w.el, { filter: ['none', 'sepia(1) saturate(5) hue-rotate(-12deg)'], scale: [1, 1.35] }, 4500, 400); s.run(w.art, { rotate: ['26deg', '-22deg', '26deg'] }, 4500, 200, { iterations: 13 }); });
        range(4).forEach(i => { const x = [16, 84, 34, 68][i], t = 4600 + i * 520; s.sound(t, 'firework'); s.burst(['star', 'spark', 'heart'], x, 14 + i % 2 * 12, t + 350, 10, { far: 26, w: 8 }); });
        s.path(me, [[70, 40], [40, 22], [28, 50], [64, 90]], 4700, 1900); s.spin(me, 4700, 1900, 1); s.sound(4700, 'whoosh');
        return 7200;
      },
    },

    // ---------- the ghost who is afraid of the dark ----------
    light: {
      place: 'light',
      one(s) {
        s.moon = s.prop('moon', { x: 73, y: 30, w: 32, z: 3, mid: true }); const me = s.me = s.actor(s.who, { x: 42, y: 90, w: 42 }), eyes = s.eyes = s.prop('eyes', { x: 82, y: 78, w: 18, o: 0, z: 100 });
        s.dim(.72, 0, 300); s.sound(100, 'wind'); s.shake(me, 200, 5, 3, 90); s.sound(500, 'brr');
        s.show(eyes, 800, 120); s.sound(800, 'thud'); s.mood(me, 'gasp', 900); s.hop(me, 900, 9, 1); s.to(me, { x: 34 }, 950, 350); s.shake(me, 1300, 5, 4, 70); s.sound(1300, 'brr');
        s.run(eyes.art, { scale: ['1 1', '1 .1', '1 1'] }, 1400, 200, { fill: 'none' });
        const t = s.sip(me, 1800);
        const halo = s.halo = me.wear(glow, { x: 50, y: 175, w: 250, back: true, o: 0 }); halo.el.style.setProperty('--glow', '#fff27a');
        s.run(halo.el, { opacity: [0, 1], scale: [.1, 1] }, t, 600); s.dim(.25, t, 600); s.sound(t, 'up'); s.mood(me, 'grin', t + 500);
        // the terrible eyes were only a mouse
        const m = s.mouse = s.pal('mouse', { x: 82, y: 90, w: 22, o: 0 }); s.show(m, t + 300, 300); s.hide(eyes, t + 300, 200); s.mood(m, 'gasp', t + 300); s.hop(m, t + 500, 7, 1); s.sound(t + 500, 'squeak'); s.mood(m, 'grin', t + 900);
        // too much light: every moth in town comes to sit on the lamp
        s.moths = range(5).map(i => { const q = s.prop('moth', { x: i % 2 ? 120 : -20, y: 10 + i * 13, w: 14, z: 110 }); s.run(q.art, { scale: ['1 1', '.3 1', '1 1'] }, 0, 160, { iterations: 40 }); s.path(q, [[34 + 30 * Math.cos(i), 40 + 14 * Math.sin(i)], [34 + [-19, 19, -13, 14, 0][i], [58, 62, 80, 82, 50][i]]], t + 900 + i * 130, 900); return q; });
        s.mood(me, 'gasp', t + 1700); s.shake(me, t + 1750, 3, 5, 90); s.sound(t + 1750, 'laugh');
        return t + 2350;
      },
      tap: s => ({ x: 34, y: 62, idle: () => { s.moths.forEach(q => s.loop(q.art, { scale: ['1 1', '.3 1', '1 1'] }, 160)); s.loop(s.me.hop, { rotate: ['-4deg', '4deg', '-4deg'] }, 260); } }),
      two(s) {
        const me = s.me;
        s.sound(0, 'up'); s.swell(me, 0, 1.25, 700); s.run(s.halo.el, { scale: [1, .5, 1.5] }, 0, 900); s.dim(0, 300, 600); s.sound(600, 'boom');
        s.moths.forEach((q, i) => { s.run(q.art, { scale: ['1 1', '.3 1', '1 1'] }, 0, 160, { iterations: 34 }); s.path(q, [[20 + i * 15, 40], [[8, 26, 44, 92, 14][i], [22, 34, 18, 48, 48][i]]], 500, 900); });
        s.place('day', 500, 900);
        s.tune(900, HIGH, 110);
        // the moon has to put her sunglasses on
        const moon = s.moon, g = s.prop('glasses', { x: 73, y: -60, w: 29, z: 4 }); s.shake(moon, 1300, 4, 5, 80); s.sound(1300, 'brr'); s.to(g, { y: 30 }, 1700, 450, 'ease-in'); s.sound(2120, 'ding'); s.hop(moon, 2150, 3, 1);
        s.mood(me, 'grin', 700); s.to(me, { x: 46 }, 2300, 500); s.hop(me, 2300, 5, 2); s.to(s.mouse, { x: 78 }, 2300, 400); const lamp = s.hat(s.mouse, 'cap', 60, { o: 0 }); s.run(lamp.el, { opacity: [1, 1], scale: [0, 1.3, 1] }, 2700, 300);
        s.cheer(me, 3000, 3); s.cheer(s.mouse, 3100, 3); s.sound(3000, 'fanfare'); s.burst(['spark', 'heart'], 46, 60, 3100, 12, { far: 44, w: 9 });
        if (!s.gold) return 4400;
        // a lighthouse and a party on the roofs
        s.golden(3400, 40); range(3).forEach(i => { const b = s.prop(beam(['#ffe15c', '#ff9ad5', '#8be9ff'][i]), { x: 46, y: 92, w: 60, z: 2, o: 0 }); s.run(b.el, { opacity: [0, .8], rotate: [`${-50 + i * 40}deg`, `${50 - i * 50}deg`, `${-20 + i * 20}deg`] }, 3500, 2600); });
        crown(s, 3600); [3700, 4300, 4900].forEach((t, i) => { s.sound(t, 'firework'); s.burst(['star', 'spark'], [18, 60, 84][i], 14 + i * 5, t + 350, 11, { far: 28, w: 9 }); }); s.hop(me, 4300, 9, 4); s.hop(s.mouse, 4400, 10, 4);
        return 6300;
      },
    },

    // ---------- the wolf who wants to sing ----------
    sing: {
      place: 'sing',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 40, y: 91, w: 44 }), mic = s.mic = s.prop('mic', { x: 66, y: 93, w: 28 }), cup = s.cup = s.prop('cup', { x: 88, y: 92, w: 18 });
        s.hop(me, 100, 3, 1); s.mood(me, 'gasp', 500); s.sound(500, 'howl'); s.squash(me, 500, .86, 1.16, 900); s.shake(mic, 520, 5, 9, 90); s.shake(cup, 560, 5, 12, 80);
        range(3).forEach(i => { const n = s.prop('note', { x: 56, y: 58, w: 13, z: 120, o: 0, mid: true }); s.show(n, 550 + i * 170); s.arc(n, { x: 74 + i * 13, y: 96 }, 560 + i * 170, 750, 18, 260); s.hide(n, 1500 + i * 170, 200); s.sound(1300 + i * 170, 'thud'); });
        s.mood(me, 'peep', 1450);
        const t = s.sip(me, 1700);
        // the voice climbs, and the singer climbs with it
        s.mood(me, 'grin', t); s.tune(t + 100, [523, 587, 659, 784, 880, 988, 1047, 1175], 190);
        range(8).forEach(i => { const n = s.prop('note', { x: 52, y: 58, w: 12 + i, z: 120, o: 0, mid: true }), a = t + 100 + i * 190; n.art.style.filter = `hue-rotate(${i * 45}deg)`; s.run(n.el, { opacity: [0, 1, 1, 0], translate: [`calc(52 * var(--u)) calc(58 * var(--u))`, `calc(${20 + (i * 31) % 70} * var(--u)) calc(${20 - i * 5} * var(--u))`], scale: [.4, 1.2] }, a, 1300, { fill: 'none' }); });
        s.run(me.hop, { scale: ['1 1', '.72 1.34'] }, t + 100, 1700); s.shake(cup, t + 900, 6, 6, 70); s.sound(t + 1500, 'brr');
        return t + 1950;
      },
      tap: s => ({ x: 40, y: 50, idle: () => { s.loop(s.cup.hop, { rotate: ['-7deg', '7deg', '-7deg'] }, 120); s.loop(s.me.turn, { rotate: ['-3deg', '3deg', '-3deg'] }, 160); } }),
      two(s) {
        const me = s.me, big = s.prop('note', { x: 48, y: 60, w: 34, z: 125, o: 0, mid: true });
        s.run(me.hop, { scale: ['.72 1.34', '.6 1.5', '1.25 .75', '1 1'] }, 0, 900); s.mood(me, 'grin', 0); s.tune(0, [1319], 1); s.sound(150, 'up');
        s.pop(big, 100, 1, true); s.to(big, { s: 3.2, y: 40 }, 460, 700, 'ease-in'); s.hide(big, 1150, 120); s.quake(1000, 5); s.sound(1120, 'glass');
        // the note is so high that everything with a hat loses it
        s.burst(['cup', 'star', 'note'], 50, 40, 1150, 12, { far: 56, w: 10, ms: 1100 }); s.arc(s.cup, { x: 130, y: 20 }, 1100, 900, 40, 700); s.shake(s.mic, 1100, 4, 14, 90);
        const chorus = [['mouse', 14, 15], ['frog', 71, 20], ['penguin', 87, 20]].map(([w, x, k], i) => { const c = s.pal(w, { x, y: 130, w: 24, z: 80, here: true }); s.to(c, { y: 90 - i % 2 * 2 }, 1500 + i * 130, 420, 'ease-out'); s.sound(1500 + i * 130, 'pop'); s.mood(c, 'grin', 1500); return c; });
        s.to(s.mic, { x: 60, y: 99 }, 1500, 300);
        s.tune(2050, SONG, 240); [me, ...chorus].forEach((c, i) => { s.hop(c, 2050 + i * 60, 4, 6, 240); s.run(c.turn, { rotate: ['-7deg', '7deg', '-7deg'] }, 2050, 480, { iterations: 3, fill: 'none' }); });
        range(6).forEach(i => s.burst(['note', 'heart'], [40, 14, 74, 90, 40, 60][i], 44, 2100 + i * 240, 3, { up: true, far: 30, w: 9 }));
        s.rain(['flower', 'heart'], 3300, 1700, 18); s.sound(3500, 'clap'); const f = s.prop('flower', { x: 110, y: -10, w: 17, z: 126, mid: true }); s.arc(f, { x: me.top().x + 9, y: me.top().y + 15 }, 3500, 650, 12, 500); s.sound(4100, 'pop'); [...chorus].forEach(c => s.hop(c, 4200, 7, 2));
        if (!s.gold) return 5100;
        const ball = s.prop('goldball', { x: 50, y: -45, w: 34, z: 6 }); s.to(ball, { y: 32 }, 4300, 700, 'ease-out'); s.sound(4300, 'down'); s.golden(4700, 20); s.whirl(ball, 5000, 2600, 5);
        range(4).forEach(i => { const b = s.prop(beam(['#ff5fb0', '#5cc0ff', '#ffe05c', '#7dffb0'][i]), { x: 16 + i * 23, y: 110, w: 52, z: 3, o: 0 }); s.run(b.el, { opacity: [0, .7], rotate: ['-26deg', '26deg', '-14deg'] }, 4900, 2600); });
        const disc = s.prop('disc', { x: 50, y: -10, w: 30, z: 127, mid: true, o: 0 }); s.tune(5000, [523, 659, 784, 1047, 1319, 1568], 200); [me, ...chorus].forEach((c, i) => s.hop(c, 5000 + i * 100, 9, 6, 380)); crown(s, 5200);
        return 7400;
      },
    },

    // ---------- the mouse and the cheese on the top shelf ----------
    grow: {
      place: 'grow',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 38, y: 91, w: 26 }), ch = s.cheese = s.prop('cheese', { x: 68, y: -1, w: 24, z: 30 });
        s.shelf = [['cup', 20, -1], ['egg', 42, -1], ['egg', 88, 32], ['cup', 66, 32], ['egg', 14, 32]].map(([k, x, y]) => s.prop(k, { x, y, w: 17, z: 30 }));
        s.camera({ s: 1, x: 0, y: -8 }, 0, 1); s.swell(ch, 100, 1.2, 500); s.sound(200, 'ding');
        s.to(me, { x: 60 }, 300, 500); [450, 900].forEach(t => { s.hop(me, t, 22, 1, 420); s.sound(t, 'boing'); s.sound(t + 410, 'thud'); }); s.mood(me, 'peep', 0);
        let t = s.sip(me, 1450);
        // bigger, bigger … and far too big
        [1.5, 2.2, 3.4].forEach((k, i) => { s.to(me, { s: k }, t + i * 430, 330, 'cubic-bezier(.3, 1.8, .6, 1)'); s.sound(t + i * 430, 'boing'); s.quake(t + i * 430 + 150, 2); }); s.to(me, { x: 50, y: 98 }, t + 860, 330);
        t += 1250; s.sound(t, 'boom'); s.quake(t, 5); s.shelf.forEach((q, i) => s.shake(q, t + i * 40, 4, 12, 80)); s.shake(ch, t, 4, 10, 80);
        s.arc(ch, { x: me.top().x, y: me.top().y + 5 }, t + 200, 600, 12, 0); s.to(ch, { s: .7 }, t + 200, 600); s.run(ch.el, { zIndex: [130, 130] }, t + 200, 1); s.sound(t + 780, 'pop'); s.mood(me, 'gasp', t + 850);
        return t + 1300;
      },
      tap: s => ({ x: 50, y: 76, idle: () => { s.loop(s.me.hop, { rotate: ['-2deg', '2deg', '-2deg'] }, 700); s.loop(s.cheese.hop, { translate: ['-6% 0', '6% 0', '-6% 0'] }, 700); } }),
      two(s) {
        const me = s.me;
        s.sound(0, 'laugh'); s.shake(me, 0, 4, 4, 90); s.sound(500, 'sneeze'); s.squash(me, 500, .8, 1.15, 500); s.quake(900, 7); s.sound(900, 'boom');
        // the sneeze empties the shelves, and lets all the air out
        s.shelf.forEach((q, i) => { s.arc(q, { x: [6, 26, 96, 76, 16][i], y: 96 }, 900 + i * 90, 700, 14, 360 * (i % 2 ? 1 : -1)); s.sound(1550 + i * 90, 'thud'); });
        range(7).forEach(i => { const c = s.prop('cheese', { x: 10 + i * 13, y: -40, w: 22, z: 60 + i, mid: false }); s.to(c, { x: [22, 78, 38, 62, 50, 36, 64][i], y: [97, 97, 95, 95, 84, 82, 83][i] }, 1000 + i * 130, 520, 'cubic-bezier(.5, 0, .8, .5)'); s.squash(c, 1520 + i * 130, 1.2, .8, 260); s.sound(1500 + i * 130, 'thud'); });
        s.sound(1700, 'deflate'); s.path(me, [[20, 40], [84, 30], [30, 20], [50, 68]], 1700, 1500); s.to(me, { s: .82 }, 1700, 1500); s.spin(me, 1700, 1400, 2); s.run(me.el, { zIndex: [90, 90] }, 1700, 1); s.mood(me, 'gasp', 1700);
        s.arc(s.cheese, { x: 50, y: 74 }, 1700, 1000, 20, 360); s.to(s.cheese, { s: 1 }, 1700, 600); s.run(s.cheese.el, { zIndex: [70, 70] }, 2600, 1);
        s.hop(me, 3200, 4, 1); s.sound(3220, 'boing'); s.mood(me, 'grin', 3250); range(3).forEach(i => { s.sound(3600 + i * 260, 'crunch'); s.squash(me, 3600 + i * 260, 1.15, .86, 240); }); s.burst('heart', 50, 50, 3700, 8, { far: 30 });
        if (!s.gold) { s.sound(4300, 'fanfare'); s.cheer(me, 4300, 3); return 5500; }
        // a whole golden wheel comes rolling in, with friends to eat it
        const w = s.prop('wheel', { x: 160, y: 98, w: 62, z: 40, mid: true }); s.to(w, { x: 50, r: -360 }, 4200, 1000, 'ease-out'); s.sound(4300, 'engine'); s.path(me, [[50, 30], [50, 42]], 4700, 600); s.sound(5250, 'thud'); s.golden(5200, 60); crown(s, 5500);
        ['frog', 'penguin'].forEach((k, i) => { const p = s.pal(k, { x: i ? 120 : -20, y: 97, w: 24, z: 99 }); s.walk(p, i ? 88 : 12, 5000, 700); s.cheer(p, 5800, 3); }); s.cheer(me, 5800, 4);
        return 7300;
      },
    },

    // ---------- the elephant and the cloud ----------
    float: {
      place: 'float',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 44, y: 91, w: 42 }), c = s.cloud = s.prop('beard', { x: 66, y: 16, w: 40, z: 100, mid: true }), hill = s.hill = s.prop('<div class="hill"></div>', { x: 44, y: 236, w: 150, z: 5, here: true });
        s.to(c, { x: 60 }, 0, 900); s.hop(me, 500, 6, 2, 330); s.sound(500, 'boing'); s.sound(840, 'boing'); s.mood(me, 'peep', 0);
        const t = s.sip(me, 1200);
        s.run(me.hop, { scale: ['1 1', '1.22 1.1'] }, t, 700); s.sound(t, 'up'); const flips = me.art.querySelector('.flippers'); if (flips) s.run(flips, { transform: ['scaleX(1)', 'scaleX(.72)', 'scaleX(1)'] }, t + 200, 260, { iterations: 9 });
        s.path(me, [[36, 74], [50, 62], [48, 52]], t + 300, 1500); s.to(hill, { y: 300 }, t + 300, 1500); s.to(c, { x: 48, y: 38 }, t + 700, 1100); s.mood(me, 'grin', t + 600);
        range(3).forEach(i => { const b = s.prop('bee', { x: i % 2 ? 120 : -20, y: 74 - i * 18, w: 12, z: 40 }); s.to(b, { x: i % 2 ? -80 : 180 }, t + 400 + i * 260, 1900, 'linear'); s.hop(b, t + 400, 4, 8, 200); });
        // the cloud likes the customer very much, and will not let go
        s.sound(t + 1750, 'pop'); s.squash(c, t + 1750, 1.3, .7); s.to(c, { x: me.lips().x, y: me.lips().y + 29 }, t + 1800, 300); s.mood(me, 'gasp', t + 1900); s.shake(me, t + 2100, 3, 6, 90);
        return t + 2700;
      },
      tap: s => ({ x: 48, y: 50, idle: () => { s.loop(s.me.el, { translate: [`calc(48 * var(--u)) calc(52 * var(--u))`, `calc(48 * var(--u)) calc(48 * var(--u))`, `calc(48 * var(--u)) calc(52 * var(--u))`] }, 1500); s.loop(s.cloud.el, { translate: [0, 1, 0].map(k => `calc(${s.cloud.x} * var(--u)) calc(${s.cloud.y - 4 * k} * var(--u))`) }, 1500); } }),
      two(s) {
        const me = s.me, c = s.cloud;
        s.sound(0, 'laugh'); s.shake(me, 0, 4, 7, 80); s.sound(600, 'sneeze'); s.burst('cloud', 50, 40, 950, 9, { far: 50, w: 16 }); s.arc(c, { x: 50, y: 74 }, 950, 900, 20); s.to(c, { s: 2.3 }, 950, 900); s.run(c.el, { zIndex: [40, 40] }, 950, 1);
        // all the air comes out, up and down the sky
        s.sound(950, 'deflate'); s.sound(1700, 'deflate'); s.run(me.hop, { scale: ['1.22 1.1', '.9 .95', '1 1'] }, 950, 1500); s.path(me, [[84, 30], [16, 14], [82, 66], [20, 44], [50, 20]], 950, 1900, 'linear'); s.spin(me, 950, 1900, 3, 'linear'); s.mood(me, 'gasp', 950);
        s.to(me, { y: 62 }, 2900, 380, 'ease-in'); s.sound(3250, 'boing'); s.squash(c, 3260, 1.25, .75, 500); s.hop(me, 3280, 12, 1, 420); s.hop(me, 3700, 5, 1, 300); s.mood(me, 'grin', 3300);
        const wig = s.hat(me, 'cloud', 74, { o: 0 }); s.run(wig.el, { opacity: [1, 1], scale: [0, 1.3, 1] }, 3500, 350); s.sound(3500, 'pop');
        s.rain('drop', 3500, 1400, 10, { w: 5, z: 40 }); s.burst('flower', 50, 90, 3900, 9, { up: true, far: 40 }); s.sound(3900, 'fanfare'); s.cheer(me, 4100, 3);
        if (!s.gold) return 5400;
        // the way home is a slide
        const bow = s.prop('rainbow', { x: 50, y: 100, w: 150, z: 4, o: 0 }); s.golden(4400, 60); s.run(bow.el, { opacity: [0, 1], scale: [.2, 1.05, 1] }, 4400, 700); s.sound(4400, 'magic'); s.path(me, [[50, 34], [78, 48], [100, 80]], 5100, 800, 'ease-in'); s.sound(5100, 'down'); s.to(me, { x: -10, y: 80 }, 5920, 1); s.path(me, [[20, 40], [50, 62]], 5940, 700); s.sound(5950, 'up'); s.tune(5100, HIGH, 200); crown(s, 6500, 50); s.cheer(me, 6700, 2);
        return 7700;
      },
    },

    // ---------- the chameleon who is always green ----------
    rainbow: {
      place: 'rainbow',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 44, y: 91, w: 46 }), f = s.friend = s.pal('frog', { x: 116, y: 84, w: 22 });
        s.mood(me, 'peep', 0); [me].forEach(() => { s.run(me.hop, { translate: ['0 0', '0 0'] }, 0, 1); }); s.shake(me, 300, 2, 3); const leaf = s.prop('leaf', { x: 78, y: 60, w: 46, z: 4 }); s.shake(leaf, 300, 2, 5); s.sound(300, 'wind');
        const t = s.sip(me, 900);
        // every colour, one after the other
        s.run(me.art, { filter: range(9).map(i => `hue-rotate(${i * 90}deg) saturate(1.6)`) }, t, 2300, { easing: 'steps(8)' }); s.tune(t, [523, 587, 659, 698, 784, 880, 988, 1047], 280); s.hop(me, t, 6, 8, 280); s.mood(me, 'grin', t + 200);
        s.walk(f, 84, t + 500, 800); s.sound(t + 600, 'boing'); s.mood(f, 'grin', t + 500);
        // … and it splashes on everybody
        const spots = ['#ff5d74', '#ffcb39', '#5cc8ff', '#b07cff', '#ff8adf'];
        range(5).forEach(i => { const q = s.prop(splat(spots[i]), { x: [84, 14, 66, 28, 90][i], y: [92, 50, 34, 104, 40][i], w: [16, 30, 26, 24, 22][i], z: i ? 5 : 120, o: 0, mid: true }); s.pop(q, t + 1300 + i * 200, 1, true); s.sound(t + 1300 + i * 200, 'bubble'); }); s.mood(f, 'gasp', t + 1350); s.run(f.art, { filter: ['hue-rotate(0deg)', 'hue-rotate(190deg) saturate(1.5)'] }, t + 1350, 200); s.hop(f, t + 1350, 8, 1);
        s.mood(me, 'gasp', t + 2350); s.shake(me, t + 2350, 2, 6, 80);
        return t + 2750;
      },
      tap: s => ({ x: 44, y: 60, idle: () => { s.loop(s.me.art, { filter: ['hue-rotate(0deg) saturate(1.6)', 'hue-rotate(360deg) saturate(1.6)'] }, 900); s.loop(s.me.hop, { scale: ['1 1', '1.05 .95', '1 1'] }, 300); } }),
      two(s) {
        const me = s.me, f = s.friend, paint = ['#ff5d74', '#ff963c', '#ffcb39', '#51d29e', '#5cc8ff', '#9669df', '#ff8adf'];
        s.run(me.hop, { scale: ['1 1', '1.3 .8', '.8 1.25', '1 1'] }, 0, 900, { fill: 'none' }); s.sound(100, 'sneeze'); s.quake(500, 5); s.sound(520, 'splash');
        range(14).forEach(i => { const q = s.prop(splat(paint[i % 7]), { x: (i * 37) % 118 - 8, y: 18 + (i * 29) % 112, w: 26 + i % 4 * 9, z: 6 + i, o: 0, mid: true }); s.run(q.el, { scale: [.1, 1.25, 1], opacity: [1, 1, 1] }, 520 + i * 60, 320); });
        s.run(f.art, { filter: ['hue-rotate(190deg) saturate(1.5)', 'hue-rotate(280deg) saturate(1.8)', 'hue-rotate(60deg) saturate(1.8)'] }, 600, 700); s.hop(f, 600, 9, 2);
        // the rainbow comes out, and somebody hides on it
        const bow = s.prop('rainbow', { x: 50, y: 98, w: 128, z: 60, o: 0 }); s.run(bow.el, { opacity: [0, 1], scale: [.1, 1.08, 1] }, 1500, 800, { easing: 'ease-out' }); s.sound(1500, 'up'); s.tune(1700, HIGH, 100);
        s.arc(me, { x: 28, y: 52 }, 1900, 700, 16, 0); s.run(me.el, { zIndex: [90, 90] }, 1900, 1); s.run(me.art, { filter: ['hue-rotate(0deg) saturate(1.6)', 'hue-rotate(260deg) saturate(1.5)'] }, 1900, 700); s.sound(2550, 'boing');
        s.run(me.art, { opacity: [1, .1] }, 2900, 500); const v = me.wear('eyes', { x: me.mouth[0], y: me.mouth[1] + 14, w: 66, o: 0 }); s.run(v.el, { opacity: [0, 1] }, 2900, 300); s.mood(f, 'gasp', 3000); s.run(f.turn, { scale: ['1 1', '-1 1', '1 1', '-1 1', '1 1'] }, 3000, 1000, { fill: 'none', easing: 'steps(4)' }); s.run(v.art, { scale: ['1 1', '1 .1', '1 1'] }, 3500, 220, { fill: 'none' }); s.sound(3500, 'squeak');
        s.run(me.art, { opacity: [.1, 1] }, 4000, 200); s.run(v.el, { opacity: [1, 0] }, 4000, 100); s.mood(me, 'grin', 3950); s.arc(me, { x: 42, y: 91 }, 4000, 550, 18, 0); s.sound(4000, 'boing'); s.sound(4500, 'fanfare'); s.cheer(me, 4600, 3); s.cheer(f, 4600, 3); s.burst(['heart', 'star'], 50, 50, 4600, 12, { far: 46, w: 9 });
        if (!s.gold) return 5800;
        s.golden(5000, 55); s.run(me.art, { filter: ['hue-rotate(260deg) saturate(1.5)', 'sepia(1) saturate(4.5) hue-rotate(-12deg) brightness(1.1)'] }, 5000, 500); s.run(bow.art, { filter: ['none', 'sepia(1) saturate(4) hue-rotate(-14deg) brightness(1.15)', 'none'] }, 5200, 2200); crown(s, 5400, 44); s.path(me, [[24, 50], [50, 36], [76, 52], [50, 91]], 5700, 1500); s.tune(5700, SONG, 220); s.hop(f, 5700, 8, 5);
        return 7600;
      },
    },

    // ---------- the fish nobody hears ----------
    bubbles: {
      place: 'bubbles',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 34, y: 76, w: 40 }), crab = s.crab = s.prop('crab', { x: 78, y: 95, w: 24 }), oct = s.oct = s.pal('octopus', { x: 86, y: 62, w: 24, z: 40 });
        s.float(me, 0, 2400, 3); s.run(oct.turn, { scale: ['-1 1', '-1 1'] }, 0, 1);
        s.mood(me, 'gasp', 400); s.squash(me, 400, 1.12, .9, 300); s.sound(420, 'squeak'); s.squash(me, 900, 1.12, .9, 300); s.sound(920, 'squeak'); s.walk(crab, 60, 300, 700); s.walk(crab, 92, 1050, 900); s.mood(me, 'peep', 1300);
        const t = s.sip(me, 1600);
        // hic! … a word comes out in bubbles
        const word = s.word.split('');
        s.letters = word.map((ch, i) => { const b = s.prop(`<div class="letter">${window.PotionSets.draw('bubble')}<b>${ch}</b></div>`, { x: 44, y: 64, w: 82 / word.length, z: 120, o: 0, mid: true }), a = t + 200 + i * 340; s.show(b, a); s.run(b.el, { scale: [.2, 1.2, 1] }, a, 800); s.to(b, { x: 50 + (i - (word.length - 1) / 2) * (88 / word.length), y: 30 }, a, 800, 'ease-out'); s.squash(me, a, 1.2, .84, 280); s.sound(a, 'bubble'); s.tune(a + 60, [HIGH[i]]); return b; });
        s.mood(me, 'gasp', t + 200); s.run(me.hop, { scale: ['1 1', '1.34 1.28'] }, t + 1900, 500); s.sound(t + 1900, 'up'); s.mood(me, 'grin', t + 1900); s.run(oct.turn, { scale: ['-1 1', '1 1'] }, t + 1500, 1); s.mood(oct, 'gasp', t + 1500); s.hop(crab, t + 1600, 6, 2);
        return t + 2600;
      },
      tap: s => ({ x: 34, y: 58, idle: () => { s.loop(s.me.turn, { rotate: ['-5deg', '5deg', '-5deg'] }, 240); s.letters.forEach((b, i) => s.loop(b.hop, { translate: ['0 0', '0 -9%', '0 0'] }, 900, i * 160)); } }),
      two(s) {
        const me = s.me;
        s.run(me.hop, { scale: ['1.34 1.28', '1.5 1.4', '.9 .9', '1 1'] }, 0, 700); s.sound(100, 'deflate'); s.path(me, [[80, 30], [18, 40], [70, 84], [50, 78]], 150, 1500); s.spin(me, 150, 1400, 2);
        s.rain('bubble', 100, 3600, 34, { up: true, w: 11, turn: 0, one: 1700 }); range(9).forEach(i => s.sound(150 + i * 210, 'bubble'));
        s.letters.forEach((b, i) => { s.arc(b, { y: 12 }, 300 + i * 90, 700, 8); });
        // everybody answers, each inside a bubble of its own
        [[s.crab, 80, 104], [s.oct, 82, 69]].forEach(([p, x, y], i) => { const b = p.wear('lens', { x: 50, y: 118, w: 150, o: 0 }); s.run(b.el, { opacity: [1, 1], scale: [0, 1.2, 1] }, 1500 + i * 260, 420); s.sound(1500 + i * 260, 'bubble'); s.to(p, { x, y: y - 18 }, 1800 + i * 200, 900); s.float(p, 2700, 1800, 4, 800); });
        ['fish', 'fish', 'fish', 'fish'].forEach((k, i) => { const p = s.prop(k, { x: -24 - i * 14, y: 62 + i % 2 * 18, w: 15, z: 45 }); s.to(p, { x: 16 + i * 9, y: 66 + i % 2 * 24 }, 1700 + i * 120, 1000, 'ease-out'); s.hop(p, 2700, 3, 5, 330); s.burst('heart', 18 + i * 9, 56, 3000 + i * 150, 2, { up: true, w: 7, far: 20 }); });
        s.mood(me, 'grin', 1600); s.mood(s.oct, 'grin', 1900); s.tune(2300, SONG, 190); s.sound(3500, 'fanfare'); s.cheer(me, 3500, 3); s.burst(['heart', 'pearl'], 50, 60, 3600, 12, { far: 46 });
        if (!s.gold) return 4900;
        const shell = s.prop('shell', { x: 50, y: 140, w: 74, z: 30 }), pearl = s.prop('pearl', { x: 50, y: 140, w: 24, z: 31 }); s.to(shell, { y: 99 }, 3900, 700, 'ease-out'); s.to(pearl, { y: 60 }, 4500, 600, 'ease-out'); s.sound(3900, 'up'); s.golden(4500, 60); s.path(me, [[50, 46], [50, 58]], 4600, 800); s.hide(pearl, 5150, 200); crown(s, 5000, 52); s.letters.forEach((b, i) => { s.run(b.art, { filter: ['none', 'sepia(1) saturate(5) hue-rotate(-14deg)'] }, 4700 + i * 120, 300); s.hop(b, 4700 + i * 120, 8, 4, 420); }); s.rain(['pearl', 'star'], 4800, 2200, 20); s.cheer(me, 5700, 3);
        return 7100;
      },
    },

    // ---------- the dragon with a cold, and a very small party ----------
    tiny: {
      place: 'tiny',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 34, y: 95, w: 62, z: 98 }), house = s.house = s.prop('house', { x: 80, y: 91, w: 44, z: 40 }), host = s.host = s.pal('mouse', { x: 80, y: 91, w: 11, z: 42 });
        s.camera({ s: 1, x: 0, y: 0 }, 0, 1); s.cheer(host, 200, 3); s.sound(200, 'squeak'); s.walk(me, 46, 500, 500); s.sound(1000, 'boom'); s.shake(house, 1000, 3, 7, 90); s.mood(me, 'gasp', 1000); s.quake(1000, 3); s.to(me, { x: 36 }, 1100, 300);
        s.sound(1400, 'sneeze'); s.squash(me, 1400, .88, 1.12, 600); const f = s.prop('flame', { x: 62, y: 72, w: 20, z: 120, o: 0, r: 70, mid: true }); s.run(f.el, { opacity: [1, 1, 0], scale: [.2, 1.3, 1.6] }, 1700, 420, { fill: 'none' }); s.arc(host, { x: 96, y: 91 }, 1700, 350, 10, 0); s.mood(host, 'gasp', 1700);
        const t = s.sip(me, 2150);
        [.62, .34, .12].forEach((k, i) => { s.to(me, { s: k }, t + 100 + i * 380, 300, 'cubic-bezier(.3, 1.6, .6, 1)'); s.sound(t + 100 + i * 380, 'pop'); s.sound(t + 100 + i * 380, 'squeak'); });
        // smaller than a biscuit, and there is the tea
        const cup = s.cup = s.prop('cup', { x: 48, y: 98, w: 40, z: 99, o: 0 }); s.pop(cup, t + 1300); s.arc(me, { x: 44, y: 78 }, t + 1550, 550, 26, 720); s.sound(t + 2050, 'splash'); s.burst('drop', 46, 72, t + 2050, 9, { up: true, far: 22, w: 6 }); s.mood(me, 'gasp', t + 1300);
        const cake = s.cake = s.prop('cake', { x: 82, y: 97, w: 30, z: 97, o: 0 }); s.pop(cake, t + 1700); s.arc(host, { x: 63, y: 97 }, t + 1700, 400, 10); s.camera({ s: 1.6, x: 12, y: 32 }, t + 1500, 900);
        return t + 2600;
      },
      tap: s => ({ x: 44, y: 70, idle: () => { s.loop(s.me.hop, { translate: ['0 0', '0 -20%', '0 0'] }, 700); s.loop(s.cup.hop, { rotate: ['-2deg', '2deg', '-2deg'] }, 700); } }),
      two(s) {
        const me = s.me, { host, cake } = s;
        s.sound(0, 'sneeze'); s.squash(me, 0, .7, 1.3, 600); s.arc(me, { x: 56, y: 72 }, 300, 500, 12, 360);
        // one spark is all the candle wanted
        const f = s.prop('flame', { x: 48, y: 72, w: 9, z: 130, o: 0, r: 60, mid: true }); s.show(f, 330); s.arc(f, { x: 82, y: 72 }, 330, 620, 14, -60); s.sound(330, 'whoosh'); s.sound(950, 'ding'); s.swell(f, 950, 1.5, 400, 2); s.show(f, 960);
        s.mood(me, 'grin', 1000); s.cheer(host, 1000, 3); s.burst(['star', 'spark'], 82, 64, 980, 10, { far: 24, w: 6 });
        s.to(me, { x: 40, y: 97, s: .34 }, 1500, 500, 'cubic-bezier(.3, 1.6, .6, 1)'); s.sound(1500, 'boing'); s.arc(s.cup, { x: -70, y: 97 }, 1500, 700, 26, -200); s.camera({ s: 1.1, x: 3, y: 9 }, 1500, 700); s.to(cake, { x: 76 }, 1500, 500); s.to(f, { x: 76 }, 1500, 500);
        [me, host].forEach((p, i) => { const h = s.hat(p, 'party', 50, { o: 0 }); s.run(h.el, { opacity: [1, 1], translate: ['0 -300%', '0 0'] }, 2100 + i * 150, 350); s.sound(2400 + i * 150, 'pop'); });
        ['bunny', 'duck'].forEach((k, i) => { const p = s.pal(k, { x: i ? 98 : 4, y: 130, w: 17, z: 96 }); s.to(p, { x: i ? 94 : 16, y: i ? 90 : 95 }, 2300 + i * 130, 400, 'ease-out'); s.cheer(p, 2900, 5); });
        s.tune(2600, SONG, 200); s.sound(3700, 'fanfare'); s.cheer(me, 2700, 5); s.hop(host, 2900, 8, 4); s.rain(['star', 'heart', 'flower'], 2700, 2100, 20, { w: 6 });
        if (!s.gold) return 4900;
        // the candle was a firework
        s.golden(4000, 60); range(5).forEach(i => { const t = 4000 + i * 400; s.sound(t, 'firework'); s.burst(['star', 'spark', 'heart'], [82, 30, 66, 20, 50][i], [38, 24, 14, 44, 30][i], t + 350, 12, { far: 32, w: 9 }); }); s.to(cake, { s: 2.1, x: 74, y: 99 }, 4300, 600, 'cubic-bezier(.3, 1.6, .6, 1)'); s.to(f, { x: 74, y: 48, s: 2 }, 4300, 600); s.sound(4300, 'boing'); s.cheer(host, 5000, 4); s.run(host.el, { zIndex: [120, 120] }, 4300, 1); s.to(host, { x: 56, y: 101 }, 4300, 300); s.cheer(me, 5000, 4);
        return 6600;
      },
    },

    // ---------- the cactus who wants a hug ----------
    bloom: {
      place: 'bloom',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 40, y: 93, w: 48 }), b = s.b = s.pal('bunny', { x: 112, y: 94, w: 28, z: 99 });
        s.walk(b, 72, 100, 800, 4); s.mood(b, 'grin', 0); s.to(b, { x: 60 }, 950, 200, 'ease-in'); s.sound(1130, 'ouch'); s.mood(b, 'gasp', 1130); s.burst('star', 58, 66, 1140, 6, { far: 16 }); s.arc(b, { x: 88 }, 1150, 450, 26, 360); s.shake(b, 1650, 3, 5, 80); s.mood(me, 'peep', 0);
        const t = s.sip(me, 1700);
        // pop, pop, pop: a flower on every spine, and then on everything else
        s.flowers = range(11).map(i => { const f = me.wear('flower', { x: [12, 88, 36, 62, 50, 24, 78, 34, 66, 50, 14][i], y: [52, 46, 88, 92, 24, 72, 72, 40, 34, 100, 36][i], w: 24 + i % 3 * 5, o: 0 }), a = t + 100 + i * 130; s.run(f.el, { opacity: [1, 1], scale: [0, 1.5, 1] }, a, 300); s.run(f.art, { rotate: ['-90deg', '0deg'] }, a, 400); s.sound(a, 'pop'); s.tune(a, [HIGH[i % 6]]); return f; });
        s.shake(me, t + 100, 5, 3, 140);
        range(3).forEach(i => { const e = s.prop('bee', { x: i % 2 ? 126 : -26, y: 30 + i * 14, w: 14, z: 130 }); s.path(e, [[40 + i * 12, 30], [26 + i * 16, 44 + i * 6]], t + 1300 + i * 120, 900); s.hop(e, t + 1300, 3, 9, 150); (s.bees ||= []).push(e); }); s.sound(t + 1400, 'brr'); s.mood(me, 'gasp', t + 1800); s.shake(me, t + 1850, 3, 5, 80); s.sound(t + 1850, 'laugh');
        return t + 2450;
      },
      tap: s => ({ x: 40, y: 62, idle: () => { s.flowers.forEach((f, i) => s.loop(f.art, { rotate: ['-14deg', '14deg', '-14deg'] }, 600, i * 90)); s.bees.forEach((e, i) => s.loop(e.hop, { translate: ['0 0', '20% -20%', '-10% 10%', '0 0'] }, 700, i * 130)); s.loop(s.me.hop, { rotate: ['-2deg', '2deg', '-2deg'] }, 500); } }),
      two(s) {
        const me = s.me;
        s.squash(me, 0, 1.18, .84); s.burst('flower', 40, 56, 100, 12, { far: 48, w: 10, ms: 1100 }); s.sound(100, 'pop'); s.tune(100, SONG, 90); s.bees.forEach((e, i) => s.to(e, { x: 20 + i * 30, y: 16 + i % 2 * 9 }, 200, 700)); s.mood(me, 'grin', 200);
        // the bunny tries with one finger first
        s.walk(s.b, 66, 500, 500, 3); s.run(s.b.hop, { rotate: ['0deg', '-12deg', '0deg'] }, 1050, 420, { fill: 'none' }); s.sound(1200, 'squeak'); s.mood(s.b, 'grin', 1450); s.arc(s.b, { x: 59, y: 95 }, 1500, 350, 8); s.sound(1850, 'boing'); s.squash(me, 1850, .84, 1.12); s.burst('heart', 50, 50, 1860, 8, { far: 30 });
        const crew = [['penguin', 13, 88, 26], ['mouse', 24, 100, 24], ['duck', 88, 88, 25], ['frog', 79, 100, 25]].map(([k, x, y, w], i) => { const p = s.pal(k, { x: x < 50 ? -24 : 124, y, w, z: 96 + i }); s.to(p, { x }, 2000 + i * 180, 520, 'ease-in'); s.hop(p, 2000 + i * 180, 7, 2, 260); s.sound(2520 + i * 180, 'boing'); s.squash(me, 2520 + i * 180, .86, 1.1, 240); s.mood(p, 'grin', 0); return p; });
        [me, s.b, ...crew].forEach(p => s.run(p.turn, { rotate: ['-4deg', '4deg', '-4deg'] }, 3300, 620, { iterations: 2, fill: 'none' })); range(5).forEach(i => s.burst('heart', 20 + i * 15, 56, 3200 + i * 170, 3, { up: true, far: 30, w: 9 })); s.sound(3300, 'fanfare');
        const kept = s.hat(s.b, 'flower', 44, { o: 0 }); s.run(kept.el, { opacity: [1, 1], scale: [0, 1.4, 1] }, 4000, 300); s.sound(4000, 'pop');
        if (!s.gold) return 5000;
        // the whole desert answers
        s.golden(4300, 60); range(18).forEach(i => { const f = s.prop('flower', { x: -34 + i * 10, y: i % 3 ? 116 + (i * 7) % 24 : 82, w: 15 + i % 4 * 5, z: i % 3 ? 101 : 30, o: 0, here: true }); s.pop(f, 4300 + i * 90, 1, true); s.sound(4300 + i * 90, 'bubble'); }); [me, s.b, ...crew].forEach((p, i) => s.hop(p, 5000 + i * 80, 8, 4)); crown(s, 4900, 44); s.tune(5000, HIGH, 170);
        return 6700;
      },
    },

    // ---------- the penguin who skates alone ----------
    twins: {
      place: 'twins',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 18, y: 88, w: 36 });
        s.path(me, [[74, 82], [30, 90], [62, 88]], 0, 1700); s.run(me.turn, { rotate: ['8deg', '-8deg', '8deg', '0deg'] }, 0, 1700, { fill: 'none' }); s.sound(100, 'whoosh'); s.sound(900, 'whoosh'); s.mood(me, 'peep', 0);
        const mirror = s.prop('mirror', { x: 90, y: 88, w: 30, z: 60 }); s.shake(mirror, 1500, 2, 3); s.hide(mirror, 2900, 200);
        let t = s.sip(me, 1700);
        // one more … two more … far too many
        const twin = s.twin = s.actor(s.who, { x: 62, y: 88, w: 36, o: 0 }); s.pop(twin, t); s.arc(me, { x: 32 }, t, 420, 14); s.arc(twin, { x: 70 }, t, 420, 14); [me, twin].forEach(p => { s.mood(p, 'gasp', t); s.mood(p, 'grin', t + 800); }); s.sound(t + 420, 'thud');
        s.hop(me, t + 850, 8, 1, 300); s.hop(twin, t + 1000, 8, 1, 300); s.sound(t + 850, 'boing'); s.sound(t + 1000, 'boing');
        s.crew = range(6).map(i => { const p = s.actor(s.who, { x: 50, y: 88, w: 25, o: 0, z: 60 + i }), a = t + 1500 + i * 110; s.show(p, a); s.arc(p, { x: [12, 88, 30, 70, 50, 50][i], y: [70, 70, 74, 74, 72, 99][i] }, a, 420, 22); s.sound(a, 'pop'); s.mood(p, 'gasp', 0); return p; });
        s.mood(me, 'gasp', t + 2300); s.mood(twin, 'gasp', t + 2300);
        return t + 2800;
      },
      tap: s => ({ x: 50, y: 62, idle: () => [s.me, s.twin, ...s.crew].forEach((p, i) => s.loop(p.hop, { translate: ['0 0', '0 -9%', '0 0'] }, 460, i * 57)) }),
      two(s) {
        const { me, twin, crew } = s, all = [me, twin, ...crew];
        // a human tower, the way they do it here: three below, two in the middle, one on top
        all.forEach(p => s.mood(p, 'grin', 0)); s.sound(0, 'whoosh');
        [[24, 95], [76, 95], [50, 95], [37, 74], [63, 74], [50, 53]].forEach(([x, y], i) => { const p = crew[i]; s.run(p.el, { zIndex: [90 - i, 90 - i] }, 200 + i * 260, 1); s.arc(p, { x, y }, 200 + i * 260, 460, 18); s.squash(p, 660 + i * 260, 1.15, .86, 220); s.sound(660 + i * 260, 'boing'); s.tune(660 + i * 260, [HIGH[i]]); });
        s.to(me, { x: 8, y: 99 }, 100, 500); s.to(twin, { x: 92, y: 99 }, 100, 500); s.run(me.el, { zIndex: [99, 99] }, 0, 1); s.run(twin.el, { zIndex: [99, 99] }, 0, 1);
        crew.forEach(p => s.run(p.turn, { rotate: ['0deg', '7deg', '-9deg', '12deg'] }, 2100, 900, { fill: 'none' })); s.sound(2300, 'brr'); s.mood(crew[5], 'gasp', 2300);
        // … and down it comes, back into one
        crew.forEach((p, i) => { s.arc(p, { x: 50, y: 90 }, 3000 + i * 50, 600, 18 + i * 5, i % 2 ? 360 : -360); s.to(p, { s: .2 }, 3400 + i * 50, 250); s.hide(p, 3620 + i * 50, 60); }); s.sound(3000, 'down'); s.burst(['snowball', 'cloud'], 50, 74, 3700, 12, { far: 40, w: 12 }); s.sound(3700, 'boom'); s.quake(3700, 4);
        s.to(me, { x: 34, y: 92 }, 3900, 500); s.to(twin, { x: 66, y: 92 }, 3900, 500); const h = s.hat(twin, 'cap', 52, { o: 0 }); s.run(h.el, { opacity: [1, 1], translate: ['0 -200%', '0 0'] }, 4300, 300); s.sound(4600, 'pop');
        s.to(me, { x: 39, r: 7 }, 4700, 300); s.to(twin, { x: 61, r: -7 }, 4700, 300); s.burst('heart', 50, 54, 5000, 11, { far: 34, w: 9 }); s.sound(5000, 'fanfare');
        if (!s.gold) return 6000;
        s.golden(5300, 55); [me, twin].forEach((p, i) => { const m = p.wear('medal', { x: p.mouth[0], y: 92, w: 40, o: 0 }); s.run(m.el, { opacity: [1, 1], scale: [0, 1.4, 1] }, 5500 + i * 200, 350); s.sound(5500 + i * 200, 'ding'); s.path(p, i ? [[84, 80], [50, 70], [16, 84], [61, 92]] : [[16, 84], [50, 96], [84, 80], [39, 92]], 6000, 1700); s.whirl(p, 6000, 1700, 3); }); s.tune(6000, SONG, 260); s.rain(['flake', 'star'], 5600, 2200, 20);
        return 8000;
      },
    },

    // ---------- the frog who cannot jump ----------
    bounce: {
      place: 'bounce',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 45, y: 94, w: 42 }), d = s.d = s.pal('duck', { x: 81, y: 80, w: 22, z: 40 });
        s.float(d, 0, 5000, 1.5, 900); [250, 850].forEach(t => { s.squash(me, t, 1.25, .75, 300); s.hop(me, t + 300, 1.6, 1, 200); s.sound(t + 480, 'thud'); }); s.mood(d, 'grin', 500); s.sound(1150, 'laugh'); s.mood(me, 'peep', 0);
        let t = s.sip(me, 1500); s.mood(d, 'peep', t);
        [12, 26, 48].forEach((h, i) => { s.hop(me, t, h, 1, 420 + i * 130); s.sound(t, 'boing'); s.sound(t + 420 + i * 130, 'splash'); s.burst('drop', 45, 90, t + 420 + i * 130, 6, { up: true, far: 18, w: 5 }); t += 430 + i * 130; });
        // the last one goes through the ceiling of the picture
        s.squash(me, t, 1.4, .6, 300); s.sound(t + 260, 'up'); s.to(me, { y: -70 }, t + 300, 480, 'ease-in'); s.mood(me, 'gasp', t + 260); s.mood(d, 'gasp', t + 400); s.run(d.turn, { rotate: ['0deg', '-16deg'] }, t + 600, 300);
        s.shadow = s.prop('<div class="shadow"></div>', { x: 45, y: 95, w: 34, z: 88, o: 0 }); s.show(s.shadow, t + 1100, 500);
        return t + 1700;
      },
      tap: s => ({ x: 45, y: 86, idle: () => s.loop(s.shadow.hop, { scale: [.7, 1, .7] }, 700) }),
      two(s) {
        const me = s.me, d = s.d, st = s.prop('star', { x: 78, y: -30, w: 22, z: 30, mid: true });
        // back down, with somebody else's cloud
        const c = s.hat(me, 'cloud', 90, { o: 1 }); s.sound(0, 'down'); s.to(me, { y: 94 }, 100, 550, 'ease-in'); s.sound(640, 'boing'); s.squash(me, 650, 1.5, .5, 400); s.quake(650, 4); s.burst('drop', 45, 88, 660, 12, { up: true, far: 40, w: 7 }); s.sound(660, 'splash'); s.hide(s.shadow, 640);
        s.mood(me, 'grin', 900); s.arc(d, { y: 80 }, 660, 800, 34, 360); s.mood(d, 'gasp', 660);
        // from the lily to the duck's head, and up to the stars
        s.arc(me, { x: 74, y: 62 }, 1150, 650, 34); s.run(me.el, { zIndex: [125, 125] }, 1150, 1); s.sound(1150, 'boing'); s.sound(1790, 'boing'); s.squash(d, 1790, 1.3, .6, 400); s.run(c.el, { opacity: [1, 0], translate: ['0 0', '-120% -80%'] }, 1300, 700);
        s.place('meadow', 1900, 600, 3000); s.to(st, { y: 36 }, 2000, 600); s.arc(me, { x: 60, y: 44 }, 1800, 900, 20); s.sound(1810, 'up'); s.sound(2600, 'ding'); s.hide(st, 2650); const got = s.hat(me, 'star', 56, { o: 0 }); s.run(got.el, { opacity: [1, 1], scale: [.4, 1.4, 1] }, 2650, 350); s.tune(2650, HIGH, 80); s.burst('spark', 62, 24, 2650, 9, { far: 26 });
        s.arc(me, { x: 45, y: 94 }, 2850, 800, 14, 360); s.sound(3640, 'splash'); s.squash(me, 3650, 1.3, .7); s.burst('drop', 45, 88, 3660, 10, { up: true, far: 34, w: 6 }); s.mood(d, 'grin', 3700); s.sound(3900, 'fanfare'); s.cheer(me, 4000, 3); s.cheer(d, 4000, 3);
        if (!s.gold) return 5200;
        // through three golden hoops
        s.golden(4400, 40); const hoops = [20, 50, 80].map((x, i) => { const r = s.prop('ring', { x, y: [50, 34, 50][i], w: 32, z: 126, o: 0, mid: true }); s.pop(r, 4500 + i * 150); return r; }); s.arc(me, { x: 8, y: 96 }, 4600, 400, 10); s.path(me, [[20, 50], [50, 36], [80, 50], [94, 94]], 5100, 1000, 'linear'); s.spin(me, 5100, 1000, 2, 'linear'); [5250, 5550, 5850].forEach((t, i) => { s.sound(t, 'ding'); s.swell(hoops[i], t, 1.4, 350); s.burst('star', [20, 50, 80][i], [34, 20, 34][i], t, 7, { far: 18 }); }); s.arc(me, { x: 45, y: 94 }, 6200, 500, 26, -360); s.sound(6200, 'boing'); s.sound(6700, 'clap'); s.cheer(me, 6750, 2); s.cheer(d, 6750, 2);
        return 7600;
      },
    },

    // ---------- the yeti at the beach ----------
    snow: {
      place: 'beach',
      one(s) {
        const sun = s.sun = s.prop('sun', { x: 78, y: 30, w: 38, z: 3, mid: true }), me = s.me = s.actor(s.who, { x: 38, y: 95, w: 50 }), castle = s.castle = s.prop('sandcastle', { x: 84, y: 97, w: 28 }), par = s.prop('parasol', { x: 14, y: 88, w: 40, z: 40 });
        s.look(sun.art, 'cosy', 0); s.run(sun.turn, { rotate: ['0deg', '40deg'] }, 0, 4000, { fill: 'none' }); s.swell(sun, 0, 1.12, 600, 4);
        range(5).forEach(i => { const d = s.prop('drop', { x: 26 + i * 6, y: 62, w: 6, z: 100, o: 0 }); s.show(d, 200 + i * 230); s.arc(d, { x: 16 + i * 11, y: 92 }, 200 + i * 230, 600, 9); s.hide(d, 780 + i * 230); }); s.run(me.hop, { scale: ['1 1', '1.1 .82'] }, 300, 1200, { fill: 'none' }); s.sound(500, 'down');
        const t = s.sip(me, 1500);
        const cl = s.cl = s.prop('beard', { x: -30, y: 26, w: 44, z: 105 }); s.to(cl, { x: 40, y: 34 }, t, 700, 'ease-out'); s.sound(t, 'wind'); const f = s.prop('flake', { x: 40, y: 34, w: 9, z: 106, o: 0, mid: true }); s.show(f, t + 700); s.arc(f, { x: 38, y: 70 }, t + 700, 800, -6, 180); s.hide(f, t + 1500, 100); s.sound(t + 1500, 'ding'); s.mood(me, 'grin', t + 1500);
        // one flake was enough. It does not stop at one
        s.rain('flake', t + 1300, 2200, 34, { w: 8, one: 1300, drift: 14 }); s.place('snow', t + 1700, 1200); s.sound(t + 1700, 'wind'); s.look(sun.art, 'cold', t + 2000); s.shake(sun, t + 2000, 5, 5, 70); s.sound(t + 2000, 'brr'); s.run(par.el, { opacity: [1, 0] }, t + 2100, 300);
        s.pile = s.prop('pile', { x: 40, y: 230, w: 96, z: 110 }); s.to(s.pile, { y: 112 }, t + 2100, 1000); s.mood(me, 'gasp', t + 2500); s.hide(castle, t + 2300, 300);
        return t + 3400;
      },
      tap: s => ({ x: 40, y: 78, idle: () => { s.loop(s.pile.hop, { translate: ['0 0', '1.5% 0', '-1.5% 0', '0 0'] }, 200); s.loop(s.sun.hop, { rotate: ['-4deg', '4deg', '-4deg'] }, 160); } }),
      two(s) {
        const me = s.me;
        s.sound(0, 'rattle'); s.shake(me, 0, 4, 12, 70); s.to(s.pile, { y: 270 }, 450, 450); s.burst(['snowball', 'flake'], 40, 70, 450, 16, { far: 64, w: 13, ms: 1000 }); s.sound(450, 'boom'); s.quake(450, 5); s.mood(me, 'grin', 600); s.hop(me, 650, 12, 1, 450);
        const ice = s.prop(s.gold ? 'goldcastle' : 'icecastle', { x: 82, y: 97, w: 32, z: 90, o: 0 }); s.pop(ice, 1000); s.sound(1000, 'glass');
        // skiing on the beach
        const du = s.pal('duck', { x: -24, y: 66, w: 22, z: 60 }), bo = du.wear('board', { x: 54, y: 112, w: 130 }); s.to(du, { x: 128, y: 92 }, 1300, 1500, 'linear'); s.hop(du, 1500, 13, 2, 560); s.mood(du, 'grin', 0); s.sound(1300, 'whoosh'); s.sound(1950, 'whoosh'); s.run(du.turn, { rotate: ['8deg', '8deg'] }, 0, 1);
        const cr = s.prop('crab', { x: 124, y: 98, w: 20, z: 112 }), cap = cr.wear('cap', { x: 50, y: 40, w: 60 }); s.path(cr, [[64, 99], [12, 99]], 2000, 1300); s.spin(cr, 2000, 1300, 3); s.sound(2000, 'squeak');
        const cone = s.prop('icecream', { x: 60, y: -40, w: 34, z: 120 }); s.to(cone, { y: 72 }, 2700, 500, 'ease-in'); s.sound(3180, 'thud'); s.squash(me, 3190, 1.15, .85); range(3).forEach(i => { s.sound(3500 + i * 230, 'crunch'); s.squash(me, 3500 + i * 230, 1.1, .92, 220); }); s.burst('heart', 40, 50, 3700, 8, { far: 30 }); s.sound(4100, 'fanfare'); s.hop(me, 4200, 8, 2); s.hop(cone, 4200, 8, 2); s.cheer(s.sun, 4200, 1);
        if (!s.gold) return 5100;
        s.golden(4400, 50); s.to(ice, { s: 2, x: 78 }, 4500, 700, 'cubic-bezier(.3, 1.6, .6, 1)'); s.sound(4500, 'boing'); range(4).forEach(i => { const b = s.prop(beam(['#7dffd0', '#8ec5ff', '#e39bff', '#fff08a'][i]), { x: 8 + i * 28, y: 86, w: 70, z: 2, o: 0 }); s.run(b.el, { opacity: [0, .75, .5], rotate: ['-12deg', '12deg', '-6deg'] }, 4600 + i * 120, 2200); }); crown(s, 5000, 44); s.cheer(me, 5800, 3); s.hop(cone, 5800, 8, 3);
        return 7000;
      },
    },

    // ---------- the octopus with too many legs ----------
    spin: {
      place: 'spin',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 46, y: 95, w: 48 }), disc = s.disc = s.prop('disc', { x: 84, y: 96, w: 26, z: 60, mid: true });
        s.spin(disc, 0, 3200, 3, 'linear'); s.tune(100, [523, 659, 784, 659], 260); s.run(me.turn, { rotate: ['0deg', '-12deg', '14deg', '-90deg', '-90deg', '0deg'] }, 150, 1600, { fill: 'none' }); s.sound(900, 'thud'); s.mood(me, 'gasp', 850); s.burst('star', 40, 80, 920, 6, { up: true, far: 20 }); s.mood(me, 'peep', 1500);
        const t = s.sip(me, 1800);
        const wh = s.wh = s.prop('whirl', { x: 46, y: 102, w: 86, z: 110, o: 0 }); s.whirl(me, t, 2600, 9); s.sound(t, 'engine'); s.sound(t + 700, 'engine'); s.show(wh, t + 700, 500); s.whirl(wh, t + 700, 1900, 8); s.sound(t + 900, 'wind'); s.mood(me, 'grin', t);
        // the whole sea goes round with it
        s.round = [['fish', 0], ['shell', 1], ['key', 2], ['fish', 3], ['crab', 4], ['pearl', 5]].map(([k, i]) => { const p = s.prop(k, { x: i % 2 ? 130 : -30, y: 60, w: 15, z: 112, mid: true }); const pts = range(17).map(j => { const a = (j / 8 + i / 6) * Math.PI * 2; return [46 + 40 * Math.cos(a), 64 + 14 * Math.sin(a) - j]; }); s.path(p, pts, t + 900, 1800, 'linear'); return p; });
        s.mood(me, 'gasp', t + 2300);
        return t + 2700;
      },
      tap: s => ({ x: 46, y: 66, idle: () => { s.loop(s.me.turn, { scale: ['1 1', '-1 1', '1 1'] }, 260); s.loop(s.wh.turn, { scale: ['1 1', '-1 1', '1 1'] }, 300); s.round.forEach((p, i) => s.loop(p.el, { translate: range(13).map(j => { const a = Math.atan2(p.y - 48, (p.x - 46) / 2.8) + j / 12 * Math.PI * 2; return `calc(${46 + 40 * Math.cos(a)} * var(--u)) calc(${48 + 14 * Math.sin(a)} * var(--u))`; }) }, 1000)); } }),
      two(s) {
        const me = s.me;
        s.sound(0, 'brr'); s.whirl(me, 0, 500, 2); s.hide(s.wh, 350, 250); s.sound(450, 'boom'); s.quake(450, 5);
        // everything flies off … and one fish lands on the glass, right in her face
        s.round.forEach((p, i) => { if (!i) return; s.arc(p, { x: [0, -30, 124, 14, 88, 128][i], y: [0, 20, 30, 97, 97, 70][i] }, 450, 700, 20, 540); }); const face = s.round[0]; s.run(face.el, { zIndex: [150, 150] }, 440, 1); s.path(face, [[52, 60]], 450, 450); s.to(face, { s: 5 }, 450, 450, 'ease-in'); s.sound(880, 'splash'); s.squash(face, 900, 1.2, .8, 300); s.to(face, { y: 96, r: 8 }, 1250, 800, 'ease-in'); s.sound(1300, 'squeak'); s.to(face, { y: 230 }, 2050, 400, 'ease-in');
        const dz = s.hat(me, 'dizzy', 90, { o: 0 }); s.run(dz.el, { opacity: [1, 1] }, 500, 1); s.run(dz.art, { scale: ['1 1', '-1 1', '1 1'] }, 500, 700, { iterations: 4 }); s.mood(me, 'gasp', 450); s.run(me.turn, { rotate: ['0deg', '16deg', '-16deg', '9deg', '0deg'] }, 600, 1900, { fill: 'none' }); s.path(me, [[58, 95], [36, 95], [50, 95]], 600, 1900);
        // the legs have done their own hair
        [[24, 82], [50, 94], [76, 82]].forEach(([x], i) => { const q = me.wear('plait', { x: x, y: 128, w: 30, back: i === 1, o: 0 }); s.run(q.el, { opacity: [1, 1], scale: [0, 1.2, 1] }, 2200 + i * 160, 320); s.run(q.art, { rotate: ['-12deg', '12deg', '-12deg'] }, 2700, 520, { iterations: s.gold ? 9 : 5 }); s.sound(2200 + i * 160, 'pop'); }); s.to(me, { y: 86 }, 2200, 400); s.run(dz.el, { opacity: [1, 0] }, 2300, 200); s.mood(me, 'grin', 2600);
        s.tune(2800, [523, 659, 784, 1047, 784, 659, 784, 1047], 220); s.hop(me, 2800, 7, 5, 440); s.run(me.turn, { rotate: ['-10deg', '10deg', '-10deg'] }, 2800, 880, { iterations: 2, fill: 'none' }); range(4).forEach(i => s.burst(['note', 'heart'], 50, 50, 2900 + i * 440, 4, { up: true, far: 38, w: 9 })); s.sound(4500, 'fanfare');
        [['penguin', 14], ['frog', 86]].forEach(([k, x], i) => { const p = s.pal(k, { x: i ? 124 : -24, y: 98, w: 24, z: 120 }); s.to(p, { x }, 3000, 500); s.cheer(p, 3500, s.gold ? 9 : 4); });
        if (!s.gold) return 5300;
        const ball = s.prop('goldball', { x: 50, y: -50, w: 36, z: 20 }); s.to(ball, { y: 30 }, 4600, 600, 'ease-out'); s.whirl(ball, 5000, 2600, 5); s.golden(4900, 20); range(4).forEach(i => { const b = s.prop(beam(['#ff5fb0', '#5cc0ff', '#ffe05c', '#7dffb0'][i]), { x: 14 + i * 24, y: 112, w: 56, z: 3, o: 0 }); s.run(b.el, { opacity: [0, .7], rotate: ['-28deg', '28deg', '-10deg'] }, 5000, 2400); }); s.tune(5100, [523, 523, 784, 784, 1047, 784, 1047, 1319], 230); s.whirl(me, 5200, 700, 2); s.hop(me, 5900, 10, 3, 440); crown(s, 5600, 50);
        return 7300;
      },
    },

    // ---------- the mole who wants the stars ----------
    moon: {
      place: 'meadow',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 42, y: 99, w: 44, z: 88, s: .4 }), m = s.mound = s.prop('mound', { x: 42, y: 100, w: 56, z: 95 }), blur = s.prop('star', { x: 78, y: 26, w: 13, z: 3, mid: true });
        s.sound(100, 'rattle'); s.shake(m, 0, 3, 4, 90); s.to(me, { y: 82, s: 1 }, 450, 450, 'cubic-bezier(.3, 1.6, .6, 1)'); s.sound(460, 'pop'); s.mood(me, 'peep', 0); s.swell(blur, 800, 1.6, 500, 2); s.sound(850, 'ding'); s.hop(me, 1000, 5, 1);
        const t = s.sip(me, 1450);
        const ro = s.ro = s.prop('rocket', { x: 42, y: 98, w: 66, z: 92, o: 0, s: .2 }); s.show(ro, t); s.to(ro, { s: 1 }, t, 500, 'cubic-bezier(.3, 1.6, .6, 1)'); s.sound(t, 'boing'); s.to(me, { x: 42, y: 70, s: .62 }, t, 400); s.run(me.el, { zIndex: [93, 93] }, t, 1); s.hide(m, t, 100); s.mood(me, 'gasp', t + 500);
        const fl = s.prop('flame', { x: 42, y: 96, w: 30, z: 91, r: 180, o: 0 }); s.show(fl, t + 600); s.run(fl.hop, { scale: ['1 1', '1 1.4', '1 1'] }, t + 600, 160, { iterations: 14 }); s.sound(t + 600, 'engine'); s.quake(t + 600, 6);
        [ro, me, fl].forEach(p => s.to(p, { y: p.y - 190 }, t + 1200, 800, 'ease-in')); s.sound(t + 1200, 'up'); s.burst('cloud', 42, 92, t + 1250, 10, { up: true, far: 50, w: 18 });
        s.place('moon', t + 1700, 500); s.hide(fl, t + 2100); s.hide(blur, t + 1800, 100);
        const plan = s.prop('saturn', { x: 80, y: 34, w: 30, z: 3, o: 0 }); s.show(plan, t + 1900, 300);
        s.to(ro, { x: 82, y: -70, s: .6 }, t + 2050, 1); s.to(ro, { y: 90 }, t + 2150, 900, 'ease-out'); s.to(me, { x: 60, y: -40, s: 1 }, t + 2050, 1); s.arc(me, { x: 36, y: 92 }, t + 2300, 1000, 22, 360); s.sound(t + 2300, 'down'); s.sound(t + 3280, 'thud'); s.mood(me, 'grin', t + 3300);
        return t + 3600;
      },
      tap: s => ({ x: 36, y: 66, idle: () => s.loop(s.me.hop, { translate: ['0 0', '0 -34%', '0 0'] }, 1500) }),
      two(s) {
        const me = s.me, holes = [[36, 98], [78, 99], [16, 99]].map(([x, y], i) => s.prop('hole', { x, y, w: 40, z: 84, o: 0 }));
        s.hop(me, 0, 30, 1, 900); s.sound(0, 'up'); s.sound(880, 'boom'); s.pop(holes[0], 880, 1, true); s.quake(880, 4);
        // down one hole and up another
        const dig = (i, at) => { s.sound(at, 'rattle'); s.pop(holes[i], at, 1, true); s.burst('snowball', holes[i].x, 88, at, 6, { up: true, far: 20, w: 5 }); };
        s.to(me, { y: 96, s: .1 }, 900, 200); s.hide(me, 1080); dig(1, 1400); s.to(me, { x: 78 }, 1200, 1); s.show(me, 1450); s.to(me, { s: .8, y: 92 }, 1450, 260, 'cubic-bezier(.3, 1.8, .6, 1)'); s.sound(1450, 'pop'); s.mood(me, 'gasp', 1450); s.run(s.ro.turn, { rotate: ['0deg', '-12deg', '0deg'] }, 1450, 400, { fill: 'none' }); s.to(s.ro, { x: 94, y: 76 }, 1450, 300);
        s.to(me, { y: 96, s: .1 }, 2000, 180); s.hide(me, 2160); dig(2, 2400); s.to(me, { x: 16 }, 2200, 1); s.show(me, 2450); s.to(me, { s: .8, y: 92 }, 2450, 260, 'cubic-bezier(.3, 1.8, .6, 1)'); s.sound(2450, 'pop'); s.to(me, { y: 96, s: .1 }, 2950, 180); s.hide(me, 3120);
        const w = s.prop('wheel', { x: 50, y: 150, w: 44, z: 86, mid: true, o: 0 }); s.to(me, { x: 50, y: 70 }, 3130, 1); s.show(w, 3350); s.to(w, { x: 50, y: 98 }, 3350, 450, 'cubic-bezier(.3, 1.6, .6, 1)'); s.show(me, 3360); s.to(me, { y: 63, s: .95 }, 3360, 450, 'cubic-bezier(.3, 1.6, .6, 1)'); s.run(me.el, { zIndex: [100, 100] }, 3350, 1); s.sound(3350, 'boing'); s.mood(me, 'grin', 3400); range(2).forEach(i => s.sound(3950 + i * 230, 'crunch')); s.hide(holes[0], 3340, 100);
        range(7).forEach(i => { const st = s.prop('star', { x: 50, y: -30, w: 11, z: 20, mid: true }); s.to(st, { x: 8 + i * 14, y: 8 + Math.abs(i - 3) * 5 }, 3700 + i * 80, 600, 'ease-out'); s.swell(st, 4400, 1.4, 400, 2); }); s.tune(3700, HIGH, 100); s.sound(4400, 'fanfare'); s.cheer(me, 4400, 3); s.hop(w, 4400, 8, 3);
        if (!s.gold) return 5600;
        // a new constellation, with somebody's face
        s.golden(4800, 40); s.dim(.35, 4800, 400); range(12).forEach(i => { const a = i / 12 * Math.PI * 2, st = s.prop('star', { x: 50, y: 44, w: 10, z: 19, o: 0, mid: true }); s.show(st, 5000 + i * 90); s.to(st, { x: 50 + 40 * Math.cos(a), y: 52 + 40 * Math.sin(a) }, 5000 + i * 90, 500, 'ease-out'); s.sound(5000 + i * 90, 'bubble'); s.swell(st, 6300, 1.6, 400, 2); }); s.dim(.1, 6500, 400); crown(s, 5400, 46); s.cheer(me, 6500, 2);
        return 7800;
      },
    },

    // ---------- the magician whose tail always shows ----------
    hide: {
      place: 'hide',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 66, y: 93, w: 40 }), h = s.h = s.prop('hat', { x: 27, y: 98, w: 44, z: 99, r: 180, mid: true }), car = s.car = s.prop('carrot', { x: 86, y: 94, w: 18, z: 90 });
        s.wand = me.wear('wand', { x: 104, y: 72, w: 46 }); s.run(s.wand.art, { rotate: ['0deg', '-34deg', '0deg'] }, 100, 300, { iterations: 2, fill: 'none' }); s.sound(200, 'ding');
        // into the hat … nearly
        const tail = s.prop('snowball', { x: 27, y: 69, w: 15, z: 98, o: 0 }); s.arc(me, { x: 27, y: 80 }, 600, 450, 30); s.to(me, { s: .3 }, 850, 200); s.hide(me, 1050); s.sound(1050, 'pop'); s.show(tail, 1050); s.shake(tail, 1100, 3, 14, 80); s.sound(1250, 'laugh'); s.hide(tail, 1700); s.show(me, 1700); s.to(me, { s: 1 }, 1700, 200); s.arc(me, { x: 66, y: 93 }, 1700, 420, 20); s.mood(me, 'gasp', 1700); s.mood(me, 'peep', 2150);
        const t = s.sip(me, 2150);
        s.run(me.art, { opacity: [1, 0] }, t, 500); s.sound(t, 'down'); const v = s.ghost = me.wear('veil', { x: 50, y: 98, w: 96, o: 0 }); s.run(v.el, { opacity: [0, .55, .55, 0] }, t + 100, 1100);
        const bw = s.bw = me.wear('bow', { x: me.mouth[0], y: 86, w: 34 }), top = s.top = s.hat(me, 'hat', 56, { o: 0 }); s.run(top.el, { opacity: [1, 1], translate: ['0 -160%', '0 0'] }, t + 500, 300); s.sound(t + 780, 'thud');
        // somebody walks about, and somebody eats the carrot
        s.to(me, { x: 80 }, t + 1000, 600); s.hop(me, t + 1000, 4, 3, 200); [0, 1, 2].forEach(i => { s.sound(t + 1700 + i * 260, 'crunch'); s.to(car, { s: [.72, .44, 0][i] }, t + 1700 + i * 260, 80); s.squash(me, t + 1700 + i * 260, 1.08, .92, 200); s.burst('spark', 86, 84, t + 1700 + i * 260, 3, { far: 12, w: 4 }); });
        s.to(me, { x: 50 }, t + 2600, 500); s.hop(me, t + 2600, 4, 2, 250); s.run(s.wand.art, { rotate: ['0deg', '-200deg', '-360deg'] }, t + 2600, 600);
        return t + 3200;
      },
      tap: s => ({ x: 50, y: 66, idle: () => { s.loop(s.top.art, { translate: ['0 0', '0 -26%', '0 0'], rotate: ['-6deg', '6deg', '-6deg'] }, 700); s.loop(s.bw.art, { rotate: ['0deg', '360deg'] }, 1400); } }),
      two(s) {
        const me = s.me;
        s.sound(0, 'magic'); s.burst(['spark', 'star'], 50, 60, 0, 12, { far: 34, w: 9 }); s.run(s.ghost.el, { opacity: [0, 1, 1, 0] }, 100, 1100); s.shake(me, 200, 4, 6, 100); s.sound(300, 'sneeze');
        s.burst('cloud', 50, 66, 1000, 12, { far: 40, w: 20 }); s.sound(1000, 'boom'); [s.bw, s.top, s.wand].forEach(w => s.run(w.el, { opacity: [1, 0] }, 1000, 60)); s.to(me, { x: 27, y: 99 }, 1050, 1); s.shake(s.h, 1500, 4, 9, 80); s.sound(1500, 'rattle');
        // one bunny vanished … and out come four
        s.run(me.el, { zIndex: [90, 90] }, 1050, 1); s.run(me.art, { opacity: [1, 1] }, 1895, 1); s.to(me, { s: .3 }, 1050, 1); s.to(me, { s: 1 }, 1900, 420, 'cubic-bezier(.3, 1.6, .6, 1)'); s.arc(me, { x: 27, y: 74 }, 1900, 500, 16); s.arc(me, { x: 52, y: 94 }, 2500, 450, 14); s.run(me.el, { zIndex: [110, 110] }, 2500, 1); s.sound(1900, 'boing'); s.mood(me, 'grin', 1900); [s.bw, s.top].forEach(w => s.run(w.el, { opacity: [0, 1] }, 1900, 60));
        const kids = range(3).map(i => { const k = s.actor(s.who, { x: 27, y: 94, w: 20, z: 91, o: 0 }), a = 2900 + i * 330; s.mood(k, 'grin', 0); s.show(k, a); s.arc(k, { x: [16, 76, 90][i], y: [97, 98, 92][i] }, a, 560, 34, 360); s.run(k.el, { zIndex: [112, 112] }, a + 200, 1); s.sound(a, 'pop'); s.sound(a + 560, 'boing'); s.hat(k, 'hat', 56); return k; });
        s.sound(4200, 'fanfare'); s.sound(4300, 'clap'); [me, ...kids].forEach((k, i) => s.hop(k, 4200 + i * 70, 9, 3)); s.burst(['star', 'heart', 'flower'], 50, 50, 4300, 14, { far: 50, w: 9 }); s.rain(['flower', 'star'], 4300, 1500, 14);
        if (!s.gold) return 5500;
        // the hat keeps going
        s.golden(4900, 50); s.to(s.h, { s: 1.5, x: 26, y: 104 }, 4900, 500, 'cubic-bezier(.3, 1.6, .6, 1)'); s.run(s.h.art, { filter: ['none', 'sepia(1) saturate(5) hue-rotate(-14deg) brightness(1.3)'] }, 4900, 300); range(12).forEach(i => { const k = ['moth', 'heart', 'star', 'flower'][i % 4], p = s.prop(k, { x: 26, y: 76, w: 15, z: 105, o: 0, mid: true }), a = 5200 + i * 140; s.show(p, a); s.path(p, [[20 + (i * 17) % 60, 40], [(i * 41) % 110, -30]], a, 1400, 'ease-out'); s.sound(a, i % 2 ? 'bubble' : 'pop'); }); [me, ...kids].forEach((k, i) => { s.hop(k, 5400 + i * 90, 9, 4, 400); s.whirl(k, 5400 + i * 90, 700, 2); }); crown(s, 6100, 46); s.run(s.top.el, { opacity: [1, 0] }, 6100, 200);
        return 7600;
      },
    },

    // ---------- the duck and the rain that falls up ----------
    rain: {
      place: 'rain',
      one(s) {
        const me = s.me = s.actor(s.who, { x: 42, y: 90, w: 40 }), cl = s.cl = s.prop('beard', { x: 50, y: 22, w: 74, z: 105 });
        s.umb = me.wear('umbrella', { x: 92, y: 52, w: 84, r: 10 }); s.rain('drop', 0, 2100, 26, { w: 6, turn: 0, one: 900 }); s.sound(0, 'wind'); s.sound(900, 'wind'); s.float(me, 0, 2000, 2, 700); s.shake(me, 400, 3, 3); s.mood(me, 'peep', 0);
        const t = s.sip(me, 1450);
        // the drops stop to think … and go home
        const d = range(14).map(i => { const p = s.prop('drop', { x: -7 + i * 9.4, y: -9, w: 7, z: i % 2 ? 120 : 30, o: 0, mid: true }); s.show(p, t - 300, 200); s.to(p, { y: 36 + (i * 23) % 44 }, t - 300, 500, 'ease-out'); s.run(p.turn, { rotate: ['0deg', '180deg'] }, t + 500 + i * 25, 300); s.to(p, { y: -60 }, t + 950 + i * 30, 700, 'ease-in'); return p; }); s.sound(t + 300, 'squeak'); s.sound(t + 950, 'up'); s.mood(me, 'gasp', t + 400);
        s.rain('drop', t + 1300, 3200, 34, { up: true, w: 7, turn: 0, one: 1000 });
        // the umbrella is no use up there
        s.run(s.umb.el, { rotate: ['10deg', '200deg'], translate: ['0 0', '-46% 168%'] }, t + 1500, 600); s.sound(t + 1500, 'boing'); s.to(me, { y: 76 }, t + 1500, 600); s.mood(me, 'grin', t + 2100);
        s.fish = range(3).map(i => { const f = s.prop('fish', { x: [14, 80, 62][i], y: 130, w: 17, z: 115, mid: true }); s.to(f, { y: [54, 62, 34][i] }, t + 1900 + i * 200, 900, 'ease-out'); s.spin(f, t + 1900 + i * 200, 900, 1); s.sound(t + 1900 + i * 200, 'bubble'); return f; });
        s.squash(cl, t + 2300, 1.1, .85); s.sound(t + 2300, 'squeak');
        return t + 3000;
      },
      tap: s => ({ x: 42, y: 62, idle: () => { s.loop(s.me.hop, { rotate: ['-4deg', '4deg', '-4deg'] }, 700); s.fish.forEach((f, i) => s.loop(f.hop, { translate: ['0 0', '0 -18%', '0 0'] }, 800, i * 210)); s.idle = range(12).map(i => { const p = s.prop('drop', { x: -8 + i * 11, y: 140, w: 6, z: 25, mid: true }); s.loop(p.el, { translate: [`calc(${p.x} * var(--u)) calc(140 * var(--u))`, `calc(${p.x} * var(--u)) calc(-50 * var(--u))`] }, 1100, i * 290); return p; }); } }),
      two(s) {
        const me = s.me, { cl, fish } = s;
        (s.idle || []).forEach(p => s.hide(p, 0));
        s.rain('drop', 0, 2600, 40, { up: true, w: 8, turn: 0, one: 800 }); s.sound(0, 'up'); s.sound(300, 'splash');
        // up to the lake on top of the cloud, where swimming is done upside down
        s.to(cl, { y: 44, s: 1.5 }, 200, 900); s.run(me.turn, { rotate: ['0deg', '180deg'] }, 300, 900); s.run(s.umb.el, { opacity: [1, 0] }, 300, 300); s.path(me, [[50, 60], [40, 88]], 300, 1000); s.mood(me, 'grin', 900);
        s.path(me, [[20, 88], [70, 88], [50, 88]], 1400, 1400); fish.forEach((f, i) => { s.to(f, { x: [16, 84, 62][i], y: [66, 70, 74][i] }, 700, 700); s.run(f.turn, { rotate: ['0deg', '180deg'] }, 700, 700); s.hop(f, 1500, -4, 3, 420); }); [1500, 1900, 2300].forEach(t => s.sound(t, 'bubble')); s.tune(1500, SONG, 190);
        // a cloud that full has to laugh
        s.shake(cl, 2700, 4, 5, 80); s.sound(2700, 'laugh'); s.sound(3200, 'boom'); s.run(cl.hop, { scale: ['1 1', '1.2 .7', '.8 1.2', '1 1'] }, 3150, 600, { fill: 'none' }); s.to(cl, { y: 20, s: 1 }, 3300, 600);
        s.rain(['drop', 'drop', 'fish'], 3200, 1500, 30, { w: 9, one: 700, turn: 0 }); s.run(me.turn, { rotate: ['180deg', '360deg'] }, 3300, 600); s.to(me, { x: 48, y: 90 }, 3300, 700, 'ease-in'); s.sound(3980, 'splash'); s.burst('drop', 48, 88, 4000, 14, { up: true, far: 50, w: 9 }); s.squash(me, 4000, 1.3, .7); s.quake(4000, 4);
        fish.forEach((f, i) => { s.run(f.turn, { rotate: ['180deg', '360deg'] }, 3300, 500); s.to(f, { y: 98 }, 3300 + i * 80, 600, 'ease-in'); }); const sail = me.wear('umbrella', { x: 88, y: 50, w: 84, r: 8, o: 0 }); s.run(sail.el, { opacity: [1, 1], scale: [0, 1.2, 1] }, 4300, 350); s.sound(4300, 'pop');
        const bow = s.prop('rainbow', { x: 50, y: 78, w: 120, z: 3, o: 0 }); s.run(bow.el, { opacity: [0, 1], scale: [.4, 1] }, 4300, 600); s.sound(4400, 'fanfare'); s.cheer(me, 4500, 3);
        if (!s.gold) return 5700;
        // surfing on a golden fountain
        s.golden(4900, 40); const col = s.prop(light, { x: 48, y: 190, w: 30, z: 80, o: 0 }), board = me.wear('board', { x: 52, y: 116, w: 130, o: 0 }); s.run(board.el, { opacity: [1, 1] }, 5000, 1); s.show(col, 5000, 200); s.to(me, { y: 48 }, 5000, 700, 'cubic-bezier(.3, 1.5, .6, 1)'); s.to(col, { y: 80 }, 5000, 700, 'cubic-bezier(.3, 1.5, .6, 1)'); s.sound(5000, 'up'); s.sound(5100, 'splash'); range(5).forEach(i => s.burst(['drop', 'star'], 48, 52, 5200 + i * 330, 9, { up: true, far: 46, w: 9, fall: 40 })); s.run(me.turn, { rotate: ['-9deg', '9deg', '-9deg'] }, 5700, 700, { iterations: 2, fill: 'none' }); s.tune(5300, SONG, 230); crown(s, 5700, 48);
        return 7400;
      },
    },
  };
})();

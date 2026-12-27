// How each story of Bons amics is acted out. A play is a function of the stage (stage.js) and of who the player is today; it gives
//   open:  what happens before she chooses
//   ways:  one per choice, in the order of friends-data.js. The first one mends it and has a moment for her finger:
//          { a: up to there, hand: what she taps or carries (or how many times she breathes), b: how it ends }
// Times are milliseconds, places are 0–100 across and 80 for the feet. Whatever is made or moved in a way can be undone.
(function () {
  'use strict';
  const M = window.Mellis;
  const W = (ca, es, en) => () => M.t({ ca, es, en });   // a word inside a bubble: seen, not spoken
  const NO = W('No!', '¡No!', 'No!'), MUM = W('Mamà!', '¡Mamá!', 'Mum!'), SORRY = W('Perdó!', '¡Perdón!', 'Sorry!'), GO = W('Va, va!', '¡Va, va!', 'Come on!'), HOME = W('Casa!', '¡Casa!', 'Safe!'), SHOUT = W('VOLS JUGAR?', '¿JUGAMOS?', 'WANT TO PLAY?'), SURPRISE = W('Sorpresa!', '¡Sorpresa!', 'Surprise!'), TOO = W('Jo també!', '¡Yo también!', 'Me too!'), HELLO = W('Hola!', '¡Hola!', 'Hello!');

  // ---------- bits that many plays share ----------
  const pass = (s, ball, a, b, at) => { s.arm(a, a.x < b.x ? 'r' : 'l', 80, 20, at, 160); s.arm(a, a.x < b.x ? 'r' : 'l', 12, -6, at + 300, 200); s.sound('pop', at); return s.arc(ball, { x: b.x + (a.x < b.x ? -9 : 9), y: 68 }, at, 520, 12, a.x < b.x ? 260 : -260); };
  const hearts = (s, x, y, at, n = 6) => s.burst(['heart', 'spark'], x, y, at, n, { far: 20, k: .9 });
  const mended = (s, list, at, x = 50) => { s.light('gold', at); s.sound('warm', at); list.forEach((t, i) => { s.feel(t, 'joy', at + i * 70); s.hop(t, at + 120 + i * 90, 6, 3); }); hearts(s, x, 20, at + 150, 9); s.wide(at); s.others('joy', at + 200); return at + 1700; };
  const hurts = (s, at) => { s.light('blue', at); s.sound('low', at); s.others('surprised', at); return at + 900; };
  // "come here!": her finger waves, her twin waves with it, and at every wave the friend comes a step nearer
  const come = (s, me, t, by, side = 'r') => ({ x: me.x + (side === 'r' ? 14 : -14), y: 44, n: 3, rub: 'side', wide: 22, each: (_, i) => { const k = side === 'r' ? -1 : 1; s.arm(me, side, 118, 30, 0, 120); s.run(me.el.querySelector(`.arm.${side} .bend`), { rotate: [30, 70, 30].map((d) => k * d + 'deg') }, 100, 300); s.sound('note' + i * 2, 0); s.feel(t, ['surprised', 'sorry', 'happy'][i], 60); return s.walk(t, t.x + by, 200, 420); } });
  const chew = (s, t, at, n = 3) => { for (let i = 0; i < n; i++) { s.talk(t, at + i * 420, 240); s.sound('chomp', at + i * 420); s.burst('crumb', t.x, t.y - 26, at + i * 420, 4, { far: 7, fall: 9, k: 1, ms: 480 }); } return at + n * 420; };
  // hung from a bar at height py: they turn around it
  const hang = (t, py) => { t.hung = true; t.hop.style.transformOrigin = `50% ${py - (t.y - t.high)}cqw`; };
  const sway = (s, list, deg, at, ms, n = 1) => { list.forEach((t) => s.run(t.hop, { rotate: ['0deg', deg + 'deg', '0deg', -deg + 'deg', '0deg'] }, at, ms, { iterations: n, fill: 'none', easing: 'ease-in-out' })); for (let i = 0; i < n * 2; i++) s.sound('creak', at + i * ms / 2); return at + ms * n; };
  const skipRope = (s, up, down, at, one = 420) => { s.run(up.el, { opacity: [0, 1, 1, 0] }, at, one, { fill: 'none', easing: 'linear' }); s.run(down.el, { opacity: [1, 0, 0, 1] }, at, one, { fill: 'none', easing: 'linear' }); s.sound('whoosh', at); };

  const PLAYS = {
    // ---------- 1. look closely ----------
    nur(s, me_) {
      let me, jan, nur, ball;
      return {
        open() {
          me = s.kid(me_, 16, { dir: 1, y: 81 }); jan = s.kid('jan', 42, { dir: -1 }); ball = s.put('ball', { x: 25, y: 68, z: 175 }); nur = s.kid('nur', 122);
          let t = pass(s, ball, me, jan, 200); t = pass(s, ball, jan, me, t + 100); s.walk(nur, 82, 900, 1500); s.feel(nur, 'nervous', 900);
          s.face(nur, -1, 2500); pass(s, ball, me, jan, t + 100); s.feel(nur, 'sad', 2900); s.sound('sob', 3000); return 3700;
        },
        ways: [
          { a() { s.walk(me, 32, 0, 500); s.to(ball, { x: 27, y: 80 }, 0, 500, 'linear'); s.walk(jan, 12, 0, 700); s.face(jan, 1, 700); return 800; },
            hand: () => [come(s, me, nur, -4), () => ({ carry: ball, x: nur.x - 6, y: 66, each() { s.feel(nur, 'joy', 0); s.arm(nur, 'l', 40, -60, 200); s.arm(nur, 'r', 40, -60, 200); s.sound('ding', 0); hearts(s, nur.x, 36, 0, 5); s.others('happy', 100); return 700; } })],
            b() { s.face(me, 1, 0); s.walk(me, 24, 0, 400); s.walk(jan, 50, 0, 800); s.face(jan, 1, 800); s.face(me, 1, 700); s.walk(nur, 76, 0, 300); s.face(nur, -1, 320); let t = pass(s, ball, nur, me, 800); s.face(me, 1, t); t = pass(s, ball, me, jan, t); t = pass(s, ball, jan, nur, t); return mended(s, [nur, me, jan], t); } },
          (() => { s.walk(me, 58, 0, 900); s.say(me, HELLO(), 900, 1000); s.wave(me, 'r', 900, 2); s.feel(nur, 'happy', 1200); s.wave(nur, 'l', 1300, 2); const t = s.walk(me, 16, 2300, 900); s.face(me, 1, t); s.feel(nur, 'surprised', 2500); s.feel(nur, 'sad', 3300); hurts(s, 3200); pass(s, ball, jan, me, t); s.sound('sob', 3700); return 4300; }),
          (() => { s.face(me, 1, 0); s.say(me, ['question'], 200, 1200); s.feel(nur, 'sorry', 700); s.talk(nur, 1500, 300); s.say(nur, '...', 1500, 1100); s.feel(nur, 'shy', 2500); s.face(nur, 1, 2600); hurts(s, 2700); s.feel(nur, 'sad', 3400); s.feel(me, 'surprised', 3000); return 4200; }),
        ],
      };
    },
    jan(s, me_, onPlaster) {
      let me, jan, cut, cloud;
      return {
        open() {
          me = s.kid(me_, 22, { dir: 1 }); jan = s.kid('jan', -24, { y: 81, mood: 'joy' });
          s.walk(jan, 50, 100, 1400, true); s.feel(jan, 'surprised', 1500);
          s.to(jan, { r: 74, y: 78 }, 1580, 260, 'ease-in'); s.sound('thud', 1800); s.look(60, 78, 1350, 1300, 4); s.burst('puff', 56, 78, 1800, 6, { up: true, far: 14, k: 1 }); s.feel(me, 'surprised', 1700); s.sound('gasp', 1750);
          s.to(jan, { r: 0, y: 87, x: 62 }, 2400, 380); s.sit(jan, 2400); s.feel(jan, 'hurt', 2300); s.face(jan, -1, 2500);
          if (onPlaster) {
            s.alone();
            s.cam({ x: 42, k: 1.3 });
            cloud = s.put('gloom', { x: 62, y: 36, k: 1.25, z: 200 });
          }
          cut = s.put('scrape', { x: 59.5, y: 80, k: onPlaster ? 1.5 : 1, z: 179, o: 0 }); s.pop(cut, 2800, 1, true); s.sound('sob', 2900); return 3700;
        },
        ways: [
          { a() {
              s.walk(me, 40, 0, 600); s.feel(me, 'sorry', 500); s.say(me, ['heart'], 700, 1000);
              const m = s.kid('mestra', 130); s.walk(m, 90, 300, 1300);
              this.p = s.put('plaster', { x: 46, y: 62, k: 1.6, z: 200, o: 0 });
              if (!cloud) { s.feel(jan, 'sorry', 900); s.pop(this.p, 1700); }
              return 2100;
            },
            hand() { return [{ x: cloud ? (left) => left === 2 ? [56, 58] : [68, 61] : 62, y: 55, n: 2, rub: 'down', wide: 14, near: cloud ? 12 : 0, each: (_, i) => {
              if (cloud) {
                s.to(cloud, { s: i ? .55 : .8 }, 0, 400);
                if (i) s.pop(this.p, 230);
                else s.run(jan.el.querySelector('.x-tear > g'), { opacity: 0 }, 0, 240);
              }
              s.arm(me, 'r', 84, 10, 0, 140); s.feel(jan, i ? 'sorry' : 'sad', 60); s.burst('drop', 62, 52, 0, 3, { far: 10, fall: 5, k: .7, ms: 500 }); s.sound('pop', 0); if (i) s.sound('phew', 150); return 480; } },
              { carry: this.p, x: 59.5, y: cloud ? 79 : 81, near: 20, each: () => {
                if (cloud) { onPlaster(); s.to(cloud, { y: 12, s: 0 }, 0, 750); s.burst('spark', 62, 22, 400, 6); }
                s.to(this.p, { s: .7 }, 0, 160); s.hide(cut, 100); s.sound('ding', 120); s.feel(jan, 'relieved', 200); s.sound('phew', 300); s.burst('spark', 60, 78, 150, 6, { far: 12 }); return 1000; } }]; },
            b() { s.stand(jan, 0); s.to(jan, { y: 81 }, 0, 320); s.to(this.p, { y: 73.5 }, 0, 320); s.sound('boing', 0); s.arm(me, 'r', 70, 10, 0); return mended(s, [jan, me], 700, 52); } },
          () => { s.walk(me, 36, 0, 500); s.feel(me, 'happy', 0); s.arm(me, 'l', 56, 40, 500); s.arm(me, 'r', 56, 40, 500); s.say(me, 'Bah!', 600, 1000); s.nod(me, 700); s.feel(jan, 'surprised', 900); s.feel(jan, 'sad', 1700); s.face(jan, 1, 1800); hurts(s, 1700); s.sound('sob', 2000); s.feel(me, 'surprised', 2100); s.feel(me, 'sorry', 2800); return 3500; },
          () => { s.feel(me, 'laugh', 0); s.shake(me, 100, 4, 3); s.sound('laugh', 100); const b = s.kid('biel', 128, { mood: 'laugh', y: 76 }), l = s.kid('laia', -20, { mood: 'laugh', y: 76 }); s.walk(b, 90, 200, 900); s.walk(l, 6, 200, 700); s.sound('crowd', 900); s.shake(b, 1200, 4, 3); s.shake(l, 1000, 4, 3); s.sound('laugh', 1600); s.feel(jan, 'shy', 1300); if (cloud) { s.cam({ x: 48, k: 1 }); s.walk(me, 32, 0, 500); s.to(cloud, { s: 1.3 }, 1300); } hurts(s, 1700); [me, b, l].forEach((k, i) => s.feel(k, 'surprised', 2500 + i * 90)); s.feel(me, 'sorry', 3100); return 3800; },
        ],
      };
    },
    laia(s, me_) {
      let me, laia, food;
      return {
        open() {
          s.put('bench', { x: 68, y: 81, z: 150 }); laia = s.kid('laia', 70, { y: 83, z: 160 }); me = s.kid(me_, 24, { dir: 1 });
          s.sit(laia, 0, 1); const bag = s.put('snack', { x: 60, y: 72, z: 170 });
          s.shake(bag, 400, 2, 14); s.arc(bag, { y: 70 }, 1100, 400, 8, 180); s.burst('puff', 60, 76, 1500, 3, { far: 7, k: .5 }); s.feel(laia, 'surprised', 1100); s.hide(bag, 2300, 300);
          s.feel(laia, 'sad', 2000); s.sound('grr', 2500); s.shake(laia, 2500, 2, 3); s.say(laia, ['sandwich', 'question'], 2600, 1400);
          food = s.put('sandwich', { x: 33, y: 67, z: 175, o: 0 }); s.pop(food, 3000); s.arm(me, 'r', 40, -40, 2900); return 4200;
        },
        ways: [
          { a() { s.walk(me, 38, 0, 600); s.to(food, { x: 48, y: 62, s: 1.5 }, 0, 700); s.face(laia, -1, 500); return 1000; },
            hand() { return [{ x: 48, y: 55, n: 2, rub: 'down', wide: 12, each: (_, i) => { if (!i) { s.sound('snip', 0); s.squash(food, 0, .96, 1.05, 200); return 240; } this.l = s.put('half', { x: 44, y: 62, k: 1.4, z: 180, o: 0 }); this.r = s.put('half', { x: 53, y: 62, k: 1.4, z: 180, o: 0 }); this.r.tilt.style.scale = '-1 1'; s.hide(food, 0, 1); s.show(this.l, 0, 1); s.show(this.r, 0, 1); s.sound('snip', 0); s.to(this.l, { x: 41 }, 60, 260); s.to(this.r, { x: 56 }, 60, 260); return 420; } }, () => ({ carry: this.r, x: 64, y: 72, near: 15, each: () => { s.feel(laia, 'joy', 0); s.arm(laia, 'l', 40, -120, 0, 200); s.sound('ding', 0); hearts(s, 68, 38, 0, 5); return 500; } })]; },
            b() { s.arc(this.l, { x: 40, y: 70 }, 0, 300, 5); chew(s, laia, 300); chew(s, me, 400); s.hide(this.r, 1500, 100); s.hide(this.l, 1500, 100); return mended(s, [laia, me], 1500, 54); } },
          () => { s.feel(me, 'firm', 0); s.arm(me, 'l', 100, 60, 0); s.say(me, ['snack', 'exclaim'], 200, 1400); s.feel(laia, 'sorry', 300); s.nod(laia, 700); s.sound('grr', 1900); s.shake(laia, 1900, 3, 3); s.feel(laia, 'sad', 2100); hurts(s, 2100); return 3200; },
          () => { s.feel(me, 'joy', 0); s.arm(me, 'l', 12, -6, 0); s.arm(me, 'r', 50, -120, 0); s.to(food, { x: 29, y: 64 }, 0, 260); chew(s, me, 300, 4); s.to(food, { s: .5 }, 700, 900); s.hide(food, 1800, 100); s.face(laia, -1, 400); s.sound('grr', 1300); s.shake(laia, 1300, 2, 3); hurts(s, 2000); s.sound('sob', 2300); return 3300; },
        ],
      };
    },

    // ---------- 2. is it fair? ----------
    swing(s, me_) {
      let me, biel, seat;
      const up = (t, at) => { s.arc(t, { x: 56, y: 83 }, at, 420, 10); s.sit(t, at + 200); s.sound('boing', at); return at + 440; }, ready = () => { [me, biel].forEach((t) => { if (Math.abs(t.x - 56) < 2) hang(t, 17); else t.hop.style.transformOrigin = ''; }); };
      return {
        open() {
          s.put('swingFrame', { x: 56, y: 82, z: 60 }); seat = s.put('swing', { x: 56, y: 71, z: 100 }); hang(seat, 17);
          me = s.kid(me_, -22, { mood: 'joy' }); biel = s.kid('biel', 124, { mood: 'joy' });
          sway(s, [seat], 7, 0, 1600, 2); s.walk(me, 31, 200, 1400, true); s.walk(biel, 82, 300, 1300, true); s.feel(me, 'surprised', 1900); s.feel(biel, 'surprised', 1900); s.sound('gasp', 1900);
          s.say(me, ['exclaim'], 2000, 1100); s.say(biel, ['exclaim'], 2300, 1100); s.shake(me, 2000, 2, 3); s.shake(biel, 2300, 2, 3); return 3500;
        },
        ways: [
          { a() { s.feel(me, 'happy', 0); s.arm(me, 'r', 74, 6, 100); s.say(me, '1 · 2', 100, 1100); s.feel(biel, 'joy', 700); const t = up(biel, 1000); s.walk(me, 34, 900, 400); s.face(me, 1, 1300); return t; },
            hand: () => ({ x: 56, y: 60, n: 3, each: (_, i) => { ready(); s.arm(me, 'r', 88, 0, 0, 120); s.arm(me, 'r', 20, -6, 260, 200); sway(s, [seat, biel], 10 + i * 8, 80, 1000); if (i === 2) s.sound('laugh', 200); return 1060; } }),
            b() { s.stand(biel, 0); s.arc(biel, { x: 88, y: 80 }, 0, 460, 12); s.face(biel, -1, 400); const t = up(me, 500); s.sound('ding', t); return s.sound('ding', t); },
            c() { ready(); s.arm(biel, 'l', 88, 0, 0, 160); s.arm(me, 'r', 40, 40, 0); s.arm(me, 'l', 40, 40, 0); s.light('gold', 200); s.sound('warm', 200); s.feel(me, 'joy', 0); s.hop(biel, 300, 5, 4); s.others('joy', 400); s.wide(200); sway(s, [seat, me], 26, 100, 1200, 2); s.sound('laugh', 500); hearts(s, 56, 30, 500, 9); return 2600; } },
          () => { up(me, 0); s.feel(me, 'joy', 100); s.feel(biel, 'happy', 0); s.face(biel, -1, 0); ready(); sway(s, [seat, me], 15, 480, 1150, 2); [900, 1300, 1700].forEach((t) => s.sound('tick', t)); s.feel(biel, 'sulk', 1200); s.feel(biel, 'angry', 2300); s.sound('grr', 2400); s.shake(biel, 2400, 2, 4); hurts(s, 2400); return 3400; },
          () => { s.walk(me, 40, 0, 420); s.walk(biel, 73, 0, 420); s.feel(me, 'angry', 200); s.feel(biel, 'angry', 200); s.arm(me, 'r', 78, 0, 420); s.arm(biel, 'l', 78, 0, 420); [-1, 1, -1, 1, -1, 1].forEach((k, i) => { const t = 600 + i * 380; s.run(seat.hop, { rotate: k * 5 + 'deg' }, t, 340); s.to(me, { x: 40 + k * -3 }, t, 340); s.to(biel, { x: 73 + k * -3 }, t, 340); s.sound('creak', t); }); s.sound('grr', 900); s.sound('grr', 2000); s.run(seat.hop, { rotate: '0deg' }, 2950, 300); hurts(s, 2700); s.feel(me, 'sulk', 3000); s.feel(biel, 'sulk', 3000); return 3700; },
        ],
      };
    },
    cookies(s, me_) {
      let me, aina, pol, six;
      const eat = (list, at) => { list.forEach((c, i) => s.hide(c, at + 300 + (i % 2) * 420, 80)); };
      const to = (c, x, at) => { s.arc(c, { x, y: 62 }, at, 360, 9); s.sound('pop', at); };
      return {
        open() {
          me = s.kid(me_, 24, { y: 78, dir: 1 }); aina = s.kid('aina', 50, { y: 78 }); pol = s.kid('pol', 76, { y: 78, dir: -1 });
          s.put('longTable', { x: 50, y: 84, z: 180 }); six = s.range(6).map((i) => s.put('cookie', { x: 34 + i * 6.4, y: -14, z: 190 + i }));
          six.forEach((c, i) => { s.to(c, { y: 62 }, 300 + i * 150, 420, 'ease-in'); s.sound('tick', 700 + i * 150); }); [me, aina, pol].forEach((t, i) => { s.feel(t, 'surprised', 500 + i * 80); s.feel(t, 'joy', 1500 + i * 100); s.hop(t, 1600 + i * 100, 4, 2); }); return 2900;
        },
        ways: [
          { a() { s.feel(me, 'happy', 0); s.say(me, '2 · 2 · 2', 0, 1000); s.feel(aina, 'happy', 200); s.feel(pol, 'happy', 200); return 1000; },
            hand: () => ({ x: (left) => [34 + (6 - left) * 6.4, 62], n: 6, each: (_, i) => { to(six[i], [18, 45, 71][i % 3] + (i > 2 ? 9 : 0), 0); const who = [me, aina, pol][i % 3]; if (i > 2) s.feel(who, 'joy', 100); else s.nod(who, 100, 1); return 380; } }),
            b() { [me, aina, pol].forEach((t) => { s.feel(t, 'joy', 0); chew(s, t, 400, 2); }); eat([six[0], six[3], six[1], six[4], six[2], six[5]], 300); return mended(s, [me, aina, pol], 1400); } },
          () => { [2, 3, 1, 0].forEach((n, i) => to(six[n], 12 + i * 6.4, i * 200)); s.feel(me, 'proud', 200); to(six[4], 50, 900); to(six[5], 76, 1100); s.feel(aina, 'surprised', 1000); s.feel(pol, 'surprised', 1100); s.say(aina, '1?', 1400, 1100); s.feel(aina, 'angry', 1700); s.feel(pol, 'angry', 1900); s.sound('grr', 1900); s.face(aina, -1, 1700); hurts(s, 2100); return 3200; },
          () => { s.sound('whistle', 0); [5, 4, 3, 2].forEach((n, i) => to(six[n], 66 + i * 6.4, 300 + i * 170)); to(six[1], 24, 420); to(six[0], 15, 660); s.feel(pol, 'joy', 200); s.arm(aina, 'l', 70, 0, 500); s.arm(aina, 'r', 70, 0, 700); s.feel(aina, 'surprised', 900); s.say(aina, '0?', 1300, 1200); s.feel(aina, 'sad', 1700); s.feel(pol, 'sorry', 2400); s.feel(me, 'sorry', 2500); hurts(s, 1900); s.sound('sob', 2000); return 3400; },
        ],
      };
    },
    game(s, me_) {
      let me, pol, mine, his, dice;
      return {
        open() {
          me = s.kid(me_, 25, { y: 78, dir: 1 }); pol = s.kid('pol', 75, { y: 78, dir: -1 }); s.put('longDesk', { x: 50, y: 84, z: 180 });
          s.put('board', { x: 50, y: 65, k: 1.6, z: 185 }); mine = s.put('pawnA', { x: 36, y: 62, z: 190 }); his = s.put('pawnB', { x: 44, y: 60, z: 189 }); dice = s.put('dice', { x: 66, y: 66, z: 191 });
          s.arc(dice, { x: 60 }, 200, 500, 10, 360); s.sound('dice', 200); s.range(3).forEach((i) => { s.arc(his, { x: 49 + i * 5, y: 60 }, 800 + i * 280, 240, 4); s.sound('tick', 1000 + i * 280); });
          s.feel(pol, 'joy', 1500); s.hop(pol, 1600, 4, 2); s.feel(me, 'sad', 1800); s.face(pol, 1, 2600); s.feel(pol, 'happy', 2600); s.feel(me, 'nervous', 2800); s.say(me, ['pawnA', 'question'], 2900, 1300); return 4300;
        },
        ways: [
          { a() { s.feel(me, 'firm', 0); s.nod(me, 200, 1); s.face(pol, -1, 300); s.feel(me, 'happy', 500); return 800; },
            hand: () => ({ x: 60, y: 60, n: 3, rub: 'side', wide: 16, each: (_, i) => { if (i < 2) { s.shake(dice, 0, 2, 24, 60); s.sound('dice', 0); s.nod(pol, 0, 1); return 280; } s.arc(dice, { x: 48, y: 66 }, 0, 620, 16, 720); s.sound('dice', 0); s.range(2).forEach((i) => { s.arc(mine, { x: 41 + i * 5, y: 62 }, 700 + i * 260, 220, 4); s.sound('tick', 880 + i * 260); }); return 1300; } }),
            b() { s.range(2).forEach((i) => s.arc(his, { x: 63 + i * 4, y: 59 }, i * 260, 240, 4)); s.sound('ding', 520); s.burst('star', 67, 52, 520, 6, { far: 14, k: .6 }); s.feel(pol, 'joy', 520); s.hop(pol, 560, 5, 2); s.feel(me, 'sad', 600); s.feel(me, 'happy', 1300); s.arm(me, 'r', 78, 20, 1400); s.say(pol, ['dice', 'heart'], 1700, 1500); s.arc(dice, { x: 56 }, 2300, 500, 14, 360); s.sound('dice', 2300); return mended(s, [pol, me], 2500); } },
          () => { s.feel(me, 'nervous', 0); s.arm(me, 'r', 74, -10, 100); s.arc(mine, { x: 62, y: 62 }, 400, 600, 5); s.sound('up', 400); s.sound('tick', 1000); s.face(pol, -1, 1100); s.feel(pol, 'surprised', 1200); s.sound('gasp', 1200); s.say(pol, ['pawnA', 'exclaim'], 1400, 1500); s.feel(me, 'shy', 1600); s.feel(pol, 'angry', 1900); s.sound('grr', 2000); s.feel(pol, 'sulk', 2900); s.face(pol, 1, 3000); hurts(s, 2400); return 3700; },
          () => { s.feel(me, 'sulk', 0); s.sound('grr', 0); s.walk(me, -26, 500, 1300); s.face(pol, -1, 300); s.feel(pol, 'surprised', 400); s.say(pol, ['dice', 'question'], 1000, 1300); s.feel(pol, 'sad', 2200); hurts(s, 2100); s.sound('sob', 2400); return 3300; },
        ],
      };
    },

    // ---------- 3. when we get angry ----------
    water(s, me_) {
      let me, marc, sheet, his, cup, wet;
      return {
        open() {
          me = s.kid(me_, 26, { y: 78 }); marc = s.kid('marc', 76, { y: 78 }); s.put('longDesk', { x: 50, y: 84, k: 1.05, z: 180 });
          sheet = s.put('drawing', { x: 28, y: 65, z: 185 }); wet = s.put('spoilt', { x: 28, y: 65, z: 186, o: 0 }); his = s.put('drawing2', { x: 76, y: 65, z: 185 }); cup = s.put('cup', { x: 54, y: 64, z: 188 });
          [0, 1, 2].forEach((i) => { s.arm(me, 'r', 30, -60, i * 420, 200); s.arm(me, 'r', 16, -40, 210 + i * 420, 200); }); s.shake(sheet, 200, 2, 2);
          s.arm(marc, 'l', 84, 10, 1300); s.arc(cup, { x: 40, y: 63 }, 1500, 380, 8, -100); s.sound('gasp', 1500); s.sound('splash', 1850); s.burst('drop', 34, 58, 1850, 9, { up: true, far: 16, fall: 6 }); s.show(wet, 1950, 200); s.hide(sheet, 1950, 200);
          s.feel(marc, 'surprised', 1900); s.feel(me, 'surprised', 1900); s.feel(me, 'angry', 2700); s.sound('grr', 2800); s.shake(me, 2800, 3, 4); s.feel(marc, 'sorry', 2900); s.light('red', 2700); return 4000;
        },
        ways: [
          { a() { s.feel(me, 'calm', 200); return 700; }, hand() { return [{ breathe: 2 },
              () => ({ x: 28, y: 60, each: () => { s.light('soft', 0); s.feel(me, 'sorry', 0); s.face(me, 1, 0); s.say(me, ['spoilt', 'drop'], 100, 1300); s.feel(marc, 'sorry', 500); s.nod(marc, 800); s.say(marc, ['heart'], 1500, 900); s.feel(me, 'happy', 1800); s.hide(wet, 2100); s.hide(his, 2100); this.w = s.put('blank', { x: 50, y: 65, k: 1.6, z: 189, o: 0 }); this.n = s.put('drawing2', { x: 50, y: 65, k: 1.6, z: 190, o: 0 }); s.pop(this.w, 2200); return 2500; } }),
              () => ({ x: 50, y: 58, n: 4, rub: 'zig', wide: 26, each: (_, i) => { s.to(this.n, { o: (i + 1) / 4 }, 0, 260); s.arm(me, 'r', 50, i % 2 ? -50 : -10, 0, 200); s.arm(marc, 'l', 50, i % 2 ? -10 : -50, 0, 200); s.burst(['bit0', 'bit1', 'bit3'], 50, 60, 0, 5, { up: true, far: 14 }); s.sound('note' + i, 0); if (i === 1) s.feel(marc, 'happy', 0); return 330; } })]; },
            b() { return mended(s, [me, marc], 100); } },
          () => { s.feel(me, 'angry', 0); s.arc(cup, { x: 42, y: 60 }, 0, 260, 4, 100); s.arc(cup, { x: 70, y: 63 }, 400, 420, 12, 110); s.sound('splash', 800); s.burst('drop', 76, 58, 800, 9, { up: true, far: 16, fall: 6 }); const w = s.put('spoilt', { x: 76, y: 65, z: 187, o: 0 }); s.show(w, 850, 200); s.feel(marc, 'surprised', 800); s.feel(marc, 'sad', 1500); s.feel(me, 'sad', 1900); hurts(s, 1700); s.sound('sob', 1700); return 3000; },
          () => { s.say(me, 'AAAH!', 100, 1300, { k: 1.4 }); s.shake(me, 100, 5, 5); s.sound('roar', 100); s.quake(150, 6); s.feel(marc, 'scared', 300); s.shake(marc, 500, 4, 3); s.feel(marc, 'hurt', 1700); s.sound('sob', 1900); hurts(s, 1800); s.feel(me, 'surprised', 2100); s.feel(me, 'sorry', 2700); return 3300; },
        ],
      };
    },
    ball(s, me_) {
      let me, bel, ball;
      return {
        open() {
          me = s.kid(me_, 24, { dir: 1 }); bel = s.kid('bel', 76, { dir: -1 }); ball = s.put('ball', { x: 66, y: 80, z: 175 });
          s.range(3).forEach((i) => { s.arc(ball, {}, 200 + i * 420, 400, 9); s.sound('pop', 200 + i * 420); }); s.say(bel, ['ball', 'heart'], 700, 1700); s.say(me, ['ropeIcon', 'heart'], 1500, 1900); s.feel(bel, 'joy', 600); s.feel(me, 'joy', 1400);
          s.feel(me, 'firm', 3000); s.feel(bel, 'firm', 3000); return 3700;
        },
        ways: [
          { a() { s.say(me, ['ball', 'ropeIcon'], 0, 1100); s.nod(bel, 500); s.feel(bel, 'happy', 500); s.feel(me, 'happy', 500); let t = pass(s, ball, bel, me, 1100); t = pass(s, ball, me, bel, t); t = pass(s, ball, bel, me, t); s.hide(ball, t); s.walk(me, 38, t, 400); s.walk(bel, 62, t, 400); const l = s.kid('nur', -20, { y: 78 }), r = s.kid('jan', 120, { y: 78 }); s.walk(l, 14, t, 500); s.walk(r, 86, t, 500); s.arm(l, 'r', 60, 10, t + 500); s.arm(r, 'l', 60, 10, t + 500); this.u = s.put('ropeUp', { x: 50, y: 81, k: 1.72, z: 120, o: 0 }); this.d = s.put('ropeDown', { x: 50, y: 81, k: 1.72, z: 176, o: 0 }); s.show(this.d, t + 600, 120); s.face(me, 0, t + 420); s.face(bel, 0, t + 420); return t + 800; },
            hand() { return { x: 50, y: 60, n: 3, each: () => { skipRope(s, this.u, this.d, 0, 520); s.hop(me, 230, 11, 1, 420); s.hop(bel, 230, 11, 1, 420); s.sound('boing', 230); return 660; } }; },
            b() { s.range(3).forEach((i) => { skipRope(s, this.u, this.d, i * 560, 520); s.hop(me, 230 + i * 560, 11, 1, 420); s.hop(bel, 230 + i * 560, 11, 1, 420); }); return mended(s, [me, bel], 1500); } },
          () => { s.feel(me, 'sulk', 0); s.face(me, -1, 200); s.feel(bel, 'surprised', 300); s.feel(bel, 'sad', 900); const j = s.kid('jan', 124); s.walk(bel, 66, 1000, 300); s.walk(j, 92, 900, 700); s.face(bel, 1, 1400); s.to(ball, { x: 74, y: 68 }, 1300, 200); let t = pass(s, ball, bel, j, 1600); s.feel(bel, 'happy', 1700); t = pass(s, ball, j, bel, t); s.face(me, 1, 2500); s.feel(me, 'sad', 2700); hurts(s, 2700); s.sound('sob', 2800); return 3700; },
          () => { s.range(3).forEach((i) => { s.say(me, ['ropeIcon', 'exclaim'], i * 760, 420, { k: 1 + i * .12 }); s.say(bel, ['ball', 'exclaim'], 380 + i * 760, 420, { k: 1 + i * .12 }); }); s.feel(me, 'angry', 300); s.feel(bel, 'angry', 600); s.sound('grr', 500); s.sound('grr', 1300); s.sound('bell', 2400); s.feel(me, 'surprised', 2500); s.feel(bel, 'surprised', 2500); s.light('dusk', 2600); s.feel(me, 'sad', 3300); s.feel(bel, 'sad', 3400); s.sound('low', 3300); return 4100; },
        ],
      };
    },
    castle(s, me_) {
      let me, samir, parts, mound, flag;
      return {
        open() {
          parts = [s.put('tower', { x: 42, y: 82, z: 171 }), s.put('towerBig', { x: 53, y: 81, z: 170 }), s.put('tower', { x: 64, y: 82, z: 171 })]; mound = s.put('mound', { x: 53, y: 83, z: 172, o: 0 });
          samir = s.kid('samir', 80, { dir: -1, mood: 'proud', y: 79 }); me = s.kid(me_, -22, { y: 82, mood: 'joy' });
          s.range(2).forEach((i) => { s.arm(samir, 'l', 70, -20, 200 + i * 500, 220); s.arm(samir, 'l', 50, -20, 420 + i * 500, 220); s.sound('sand', 300 + i * 500); }); s.walk(me, 30, 500, 1200, true); s.face(me, -1, 900);
          s.arc(me, { x: 48, y: 82 }, 1750, 420, 9); s.sound('boing', 1750); s.sound('crash', 2150); parts.forEach((p, i) => { s.to(p, { r: [-50, 8, 50][i], y: 100, o: 0 }, 2130, 300); }); s.show(mound, 2150, 120); s.burst(['crumb', 'puff'], 52, 74, 2150, 12, { up: true, far: 24, k: 1.2 });
          s.feel(samir, 'surprised', 2150); s.feel(me, 'surprised', 2200); s.sound('gasp', 2250); s.arc(me, { x: 28, y: 81 }, 2800, 420, 8); s.face(me, 1, 2900); s.feel(samir, 'sad', 3000); s.sound('sob', 3200); return 4000;
        },
        ways: [
          { a() { s.feel(me, 'sorry', 0); s.say(me, SORRY(), 100, 1200); s.face(samir, -1, 500); s.feel(samir, 'sorry', 700); s.walk(me, 32, 900, 200); s.arm(me, 'r', 56, -20, 1200); return 1500; },
            hand: () => [{ x: 53, y: 74, n: 3, rub: 'side', wide: 24, each: (_, i) => { s.sound('sand', 0); s.burst('crumb', 53, 76, 0, 6, { up: true, far: 14, k: 1.2 }); const p = [['tower', 40, 83, 1], ['tower', 66, 83, 1], ['towerBig', 53, 82, 1.3]][i], t = s.put(p[0], { x: p[1], y: p[2], k: p[3], z: 173 + (i === 2 ? -2 : 0), o: 0 }); s.pop(t, 80); if (i === 1) s.feel(samir, 'surprised', 100); if (i === 2) { s.hide(mound, 100); s.feel(samir, 'happy', 100); } s.arm(me, 'r', i % 2 ? 56 : 80, -20, 0, 160); if (i === 2) { flag = s.put('flag', { x: 36, y: 66, k: 1.2, z: 190, o: 0 }); s.pop(flag, 300); } return 460; } },
              () => ({ carry: flag, x: 56, y: 52, near: 18, each: () => { s.sound('ding', 0); s.feel(samir, 'joy', 0); s.burst('spark', 56, 44, 0, 7, { far: 14 }); return 500; } })],
            b() { s.sound('fanfare', 0); return mended(s, [samir, me], 100, 53); } },
          () => { s.say(me, SORRY(), 0, 800); s.walk(me, -26, 700, 900, true); s.feel(samir, 'surprised', 700); s.feel(samir, 'sad', 1500); hurts(s, 1500); s.arm(samir, 'l', 50, -20, 1800); s.sound('sand', 1900); s.sound('sob', 2100); return 3000; },
          () => { s.feel(me, 'happy', 0); s.face(me, -1, 0); s.arm(me, 'l', 6, -70, 0); s.arm(me, 'r', 6, -70, 0); s.say(me, ['note'], 200, 1200); s.sound('whistle', 200); s.feel(samir, 'surprised', 700); s.feel(samir, 'angry', 1300); s.arm(samir, 'l', 80, 0, 1400); s.say(samir, ['exclaim'], 1400, 1300); s.sound('grr', 1500); s.feel(me, 'shy', 2000); hurts(s, 1700); return 3000; },
        ],
      };
    },

    // ---------- 4. tell or keep quiet? ----------
    no(s, me_) {
      let me, tomeu;
      return {
        open() {
          s.put('tower4', { x: 40, y: 82, k: 1.35, z: 90 }); me = s.kid(me_, -22, { z: 165 }); tomeu = s.kid('tomeu', 87, { dir: -1 });
          s.face(me, 1, 0); [[2, 73.5], [12, 66.5], [21, 60], [38, 54.5]].forEach(([x, y], i) => { s.arc(me, { x, y }, 100 + i * 330, 300, 5); s.sound('step', 380 + i * 330); }); s.feel(tomeu, 'joy', 900); s.say(tomeu, ['exclaim'], 1500, 1200); s.wave(tomeu, 'l', 1500, 3); s.hop(tomeu, 1500, 5, 3);
          s.face(me, 1, 1600); s.feel(me, 'scared', 2000); s.sound('gasp', 2000); s.shake(me, 2100, 3, 2); return 3300;
        },
        ways: [
          { a() { s.feel(me, 'firm', 0); return 400; },
            hand: () => ({ x: () => [38, 34], n: 3, each: (_, i) => { s.feel(me, 'firm', 0, 160); s.arm(me, 'r', 40 + i * 22, 40 + i * 10, 0, 160); s.squash(me, 0, .96, 1.06, 200); s.say(me, NO(), 40, i === 2 ? 900 : 420, { k: .7 + i * .3, dx: 22 }); s.sound('ding', 40); s.feel(tomeu, ['happy', 'surprised', 'sorry'][i], 60); return i === 2 ? 1000 : 480; } }),
            b() { s.nod(tomeu, 0); s.feel(tomeu, 'happy', 100); s.say(tomeu, ['heart'], 300, 900); s.feel(me, 'joy', 900); s.arm(me, 'l', 118, 34, 1000); s.arm(me, 'r', 118, 34, 1000); s.sit(me, 1000); s.path(me, [[50, 55], [60, 65], [69, 79], [72, 82]], 1200, 800, 'ease-in'); s.sound('whoosh', 1200); s.stand(me, 2000); const t = mended(s, [me, tomeu], 2100, 70); s.walk(tomeu, 92, 2000, 200); return t; } },
          () => { s.feel(me, 'scared', 0); s.arc(me, { x: 60, y: 82 }, 300, 700, 10); s.sound('whoosh', 300); s.sound('thud', 900); s.burst('puff', 60, 80, 900, 7, { up: true, far: 14, k: 1 }); s.to(me, { y: 88 }, 920, 200); s.sit(me, 920, 200); s.feel(me, 'hurt', 920); s.sound('sob', 1100); s.feel(tomeu, 'surprised', 950); s.feel(tomeu, 'scared', 1500); s.walk(tomeu, 82, 1500, 200); hurts(s, 1500); return 2900; },
          () => { s.feel(me, 'shy', 0); s.say(me, 'no', 200, 1100, { k: .5, dx: 17 }); s.say(tomeu, '?', 900, 700); s.feel(tomeu, 'joy', 1500); s.say(tomeu, GO(), 1600, 1500, { k: .85 }); s.hop(tomeu, 1600, 6, 4); s.feel(me, 'scared', 2000); s.shake(me, 2100, 4, 2); hurts(s, 2200); return 3300; },
        ],
      };
    },
    party(s, me_) {
      let me, aina, lin, gift;
      return {
        open() {
          me = s.kid(me_, 24, { dir: 1 }); aina = s.kid('aina', 50, { dir: -1 }); lin = s.kid('lin', 126);
          s.say(aina, ['cake', 'gift'], 200, 1500); s.feel(aina, 'joy', 200); s.feel(me, 'joy', 700); s.hop(me, 800, 4, 2); s.walk(lin, 77, 1200, 1100); s.feel(aina, 'surprised', 2300); s.feel(me, 'surprised', 2300); s.sound('gasp', 2300); s.face(aina, 1, 2350); s.say(lin, ['question'], 2500, 1500); return 4000;
        },
        ways: [
          { a() { s.feel(me, 'happy', 0); s.say(me, ['gift', 'question'], 0, 1300); s.feel(aina, 'laugh', 500); s.sound('laugh', 500); s.feel(lin, 'laugh', 900); s.light('night', 1700, 500); s.sound('twinkle', 1700); this.dark = 1; return 2500; },
            hand: () => [{ x: 50, y: 48, each: () => { s.place('casa', 0); s.light('day', 0, 300); s.to(me, { x: 18, y: 77 }, 0, 1); s.to(aina, { x: 82, y: 77 }, 0, 1); s.face(aina, -1, 0); const b = s.put('bunting', { x: 50, y: 30, k: .95, z: 40, o: 0 }), c = s.put('cake', { x: 50, y: 84, k: 1.1, z: 190, o: 0 }), n = s.kid('sira', 34, { y: 120, z: 150, mood: 'joy' }), l = s.kid('jan', 66, { y: 120, z: 150, mood: 'joy' }); s.to(lin, { x: 50, y: 78 }, 0, 1); s.face(lin, 0, 0); s.feel(lin, 'surprised', 0); s.pop(b, 150); [n, l].forEach((t, i) => s.arc(t, { y: 74 }, 250 + i * 90, 420, 12)); s.feel(me, 'joy', 200); s.feel(aina, 'joy', 200); s.say(me, SURPRISE(), 300, 1500, { k: 1.1 }); s.sound('fanfare', 250); s.pop(c, 600); [[4, 0], [22, 1], [78, 2], [96, 3]].forEach(([x, i]) => { const q = s.put('balloon' + i, { x, y: 116, z: 60 }); s.to(q, { y: 44 + (i % 2) * 5 }, 300 + i * 100, 1100, 'ease-out'); }); gift = s.put('gift', { x: 29, y: 66, k: .8, z: 195, o: 0 }); s.pop(gift, 1300); s.others('joy', 500); return 1900; } },
              () => ({ carry: gift, x: 50, y: 68, near: 18, each: () => { s.feel(lin, 'joy', 0); s.arm(lin, 'l', 36, -78, 0, 160); s.arm(lin, 'r', 36, -78, 0, 160); s.shake(gift, 100, 2, 10); s.sound('ding', 0); s.burst(['bit0', 'bit1', 'bit2', 'star'], 50, 56, 350, 12, { up: true, far: 26 }); return 800; } })],
            b() { s.feel(lin, 'joy', 0); s.rain(['bit0', 'bit1', 'bit2', 'bit3', 'bit4'], 0, 2600, 34); s.sound('clap', 200); return mended(s, [lin, me, aina], 300); } },
          () => { s.say(me, ['cake', 'gift', 'balloon0'], 0, 1600); s.feel(lin, 'surprised', 600); s.feel(lin, 'happy', 1300); s.feel(aina, 'surprised', 500); s.arm(aina, 'l', 80, 10, 600); s.sound('deflate', 1500); s.feel(aina, 'sad', 1700); s.sound('sob', 2300); hurts(s, 1900); s.feel(me, 'sorry', 2500); return 3300; },
          () => { s.feel(me, 'firm', 0); s.arm(me, 'r', 84, 20, 0); s.say(me, NO(), 100, 1000, { k: 1.1 }); s.feel(lin, 'surprised', 500); s.feel(lin, 'sad', 1300); s.walk(lin, 90, 1500, 600); s.face(lin, 1, 1500); hurts(s, 1500); s.sound('sob', 1900); s.feel(aina, 'sorry', 1500); return 2900; },
        ],
      };
    },
    secret(s, me_) {
      let me, nil, snack, this_;
      const steal = (at) => { const g = s.kid('gran', 128, { mood: 'firm', y: 77 }); s.walk(g, 82, at, 900); s.arm(g, 'l', 80, 0, at + 900); s.arc(snack, { x: 72, y: 66 }, at + 1100, 380, 6); s.sound('whoosh', at + 1100); s.feel(nil, 'surprised', at + 900); s.feel(nil, 'scared', at + 1400); s.walk(g, 130, at + 1700, 900); s.to(snack, { x: 120 }, at + 1700, 900, 'linear'); return at + 2300; };
      return {
        open() { me = s.kid(me_, 16, { dir: 1 }); nil = s.kid('nil', 58, { dir: 1 }); snack = s.put('snack', { x: 65, y: 68, z: 175 }); const t = steal(100); s.feel(me, 'surprised', 1400); s.walk(nil, 44, t, 500); s.say(nil, '...', t + 600, 1300); s.shake(nil, t + 700, 4, 2); return t + 2000; },
        ways: [
          { a() { this_ = this; s.feel(me, 'sorry', 0); s.say(me, ['heart'], 0, 900); s.place('porta', 1000); this.m = s.kid('mestra', 84, { dir: -1, o: 0 }); s.show(this.m, 1000); s.to(me, { x: 28 }, 1000, 300); s.to(nil, { x: 8 }, 1000, 300); s.feel(nil, 'nervous', 1100); s.feel(me, 'firm', 1100); return 1600; },
            hand: () => [{ x: 18, y: 70, each: () => { s.arm(nil, 'r', 44, 0, 0); s.arm(me, 'l', 44, 0, 0); s.sound('ding', 200); s.feel(nil, 'sorry', 250); hearts(s, 18, 60, 250, 5); return 700; } },
              { x: () => [me.x + 14, 66], n: 3, rub: 'side', wide: 20, each: (_, i) => { s.walk(me, me.x + 8, 0, 420); s.walk(nil, nil.x + 8, 0, 420); s.sound('heart', 0); if (i === 2) { s.feel(this_.m, 'surprised', 0); s.face(this_.m, -1, 0); } return 440; } }],
            b() { s.arm(nil, 'r', 12, -6, 0); s.say(nil, ['snack', 'drop'], 100, 1400); s.feel(this.m, 'sorry', 600); s.nod(this.m, 900); s.feel(this.m, 'happy', 1700); s.say(this.m, ['heart'], 1700, 1200); s.sound('warm', 1900); s.light('gold', 1900); const g = s.kid('gran', 134, { mood: 'sorry', y: 76, z: 140 }), k = s.put('snack', { x: 124, y: 66, z: 190 }); s.to(this.m, { x: 74 }, 2000, 400); s.walk(g, 95, 2300, 900); s.to(k, { x: 88 }, 2300, 900, 'linear'); s.arc(k, { x: 40, y: 68 }, 3300, 600, 14); s.feel(nil, 'relieved', 3700); s.sound('phew', 3800); hearts(s, 36, 34, 3900, 7); s.feel(me, 'happy', 3700); return 4800; } },
          () => { s.arm(me, 'r', 40, -140, 0); s.say(me, '...', 100, 1000); s.nod(nil, 500, 1); s.light('night', 1100, 350); s.walk(nil, 58, 1300, 300); s.face(nil, 1, 1600); s.to(snack, { x: 65, y: 68 }, 1300, 1); s.light('day', 1700, 350); const t = steal(1900); s.sound('sob', t); hurts(s, t - 300); s.shake(nil, t - 300, 5, 3); return t + 700; },
          () => { const g = s.kid('gran', 128, { mood: 'firm', y: 77 }); s.walk(g, 88, 0, 800); s.feel(me, 'firm', 0); s.walk(me, 60, 200, 900); s.say(me, ['exclaim'], 1100, 1000); s.arm(me, 'r', 78, 0, 1100); s.feel(g, 'firm', 1200); s.say(g, 'Bah!', 1700, 1100, { side: 'r' }); s.squash(g, 1700, 1.12, 1.08, 500); s.sound('low', 1800); s.feel(me, 'scared', 2100); s.walk(me, 52, 2400, 300); s.feel(nil, 'scared', 2200); s.shake(nil, 2300, 4, 2); hurts(s, 2300); return 3300; },
        ],
      };
    },

    // ---------- 5. room for everyone ----------
    luka(s, me_) {
      let me, luka, ball;
      return {
        open() { me = s.kid(me_, 22, { dir: 1 }); ball = s.put('ball', { x: 34, y: 80, z: 175 }); luka = s.kid('luka', 126); s.walk(luka, 72, 200, 1400); s.say(luka, ['whistle', 'whistle', 'question'], 1700, 1600); s.say(me, ['question'], 2700, 1200); s.feel(me, 'surprised', 2500); s.feel(luka, 'nervous', 3200); return 4200; },
        ways: [
          { a() { s.feel(me, 'happy', 0); s.nod(me, 0, 1); return 400; },
            hand() { return [{ x: 47, y: 42, n: 4, rub: 'round', wide: 30, each: (_, i) => { if (!i) { this.k = s.put('chalkBall', { x: 47, y: 54, k: 1.7, z: 210, o: 0 }); s.feel(luka, 'surprised', 60); } s.to(this.k, { o: (i + 1) / 4, r: 40 * (i + 1) }, 0, 260); s.arm(me, 'r', 90 + (i % 2 ? 26 : -16), 6, 0, 200); s.sound('note' + i, 0); if (i === 3) { s.feel(luka, 'joy', 100); s.say(luka, ['ball', 'exclaim'], 200, 1000); s.nod(luka, 200); s.hide(this.k, 1100, 250); return 1350; } return 300; } },
              come(s, me, luka, -4)]; },
            b() { s.say(luka, 'Bok!', 100, 1200, { k: 1.1 }); s.wave(luka, 'l', 100, 2); s.say(me, 'Bok!', 1200, 1200, { k: 1.1 }); s.wave(me, 'r', 1200, 2); s.sound('laugh', 1500); s.to(ball, { y: 68 }, 2100, 200); let t = pass(s, ball, me, luka, 2300); t = pass(s, ball, luka, me, t); return mended(s, [luka, me], t - 200); } },
          () => { s.feel(me, 'firm', 0); s.say(me, SHOUT(), 100, 1500, { k: 1.25 }); s.shake(me, 150, 5, 3); s.sound('roar', 100); s.feel(luka, 'surprised', 300); s.feel(luka, 'scared', 800); s.walk(luka, 75, 1000, 300); s.face(luka, -1, 1300); s.shake(luka, 1300, 4, 2); hurts(s, 1500); return 2700; },
          () => { s.arm(me, 'l', 56, 40, 0); s.arm(me, 'r', 56, 40, 0); s.feel(luka, 'sorry', 400); s.walk(me, -26, 700, 1300); s.to(ball, { x: -30 }, 700, 1300, 'linear'); s.arm(luka, 'l', 70, 0, 900); s.feel(luka, 'sad', 1900); hurts(s, 1800); s.sound('sob', 2200); return 3000; },
        ],
      };
    },
    step(s, me_) {
      let me, nur, biel, mar, house;
      return {
        open() {
          s.put('step', { x: 26, y: 83, k: 1.05, z: 100 }); house = s.put('chalkHouse', { x: 26, y: 72, k: .9, z: 99 }); me = s.kid(me_, 12, { y: 75, z: 152, dir: 1, mood: 'joy' }); nur = s.kid('nur', 36, { y: 75, z: 151, dir: 1, mood: 'joy' });
          mar = s.kid('martina', 128, { mood: 'joy' }); biel = s.kid('biel', 164, { mood: 'joy', y: 78 });
          s.walk(mar, 68, 200, 1300); s.walk(biel, 92, 300, 1500, true); s.sound('thud', 1500); s.shake(mar, 1500, 2, 5); s.feel(mar, 'surprised', 1500); s.arm(biel, 'l', 80, 0, 1700); s.say(mar, ['home', 'question'], 2000, 1500); s.feel(mar, 'sad', 2600); s.feel(me, 'surprised', 2300); s.feel(biel, 'surprised', 2500); return 3700;
        },
        ways: [
          { a() { s.feel(me, 'happy', 0); s.say(me, ['home', 'exclaim'], 0, 1100); s.arc(nur, { x: 15 }, 300, 400, 5); s.arc(me, { x: 38, y: 82 }, 700, 420, 8); s.hide(house, 900); s.walk(mar, 88, 900, 500); s.walk(biel, 120, 600, 600); s.face(mar, -1, 1400); return 1500; },
            hand() { return { x: 58, y: 76, n: 3, rub: 'zig', wide: 26, each: (_, i) => { if (!i) { this.h = s.put('chalkHouse', { x: 60, y: 85, k: 1.9, z: 60, o: 0 }); this.h.full = 1; } s.to(this.h, { o: (i + 1) / 3 }, 0, 260); s.sound('sand', 0); s.burst('puff', 48 + i * 11, 82, 0, 3, { up: true, far: 6, k: .5 }); s.arm(me, 'r', 60, i % 2 ? -10 : 20, 0, 140); if (i === 2) { s.sound('ding', 200); s.feel(mar, 'joy', 200); } return 380; } }; },
            b() { s.arc(nur, { x: 16, y: 80 }, 0, 400, 7); s.walk(mar, 116, 0, 500); s.walk(biel, 140, 0, 300); s.face(mar, -1, 520); s.sound('whoosh', 900); s.walk(mar, 62, 800, 620); s.burst('puff', 90, 80, 900, 5, { far: 10, k: .8 }); s.walk(biel, 94, 1000, 900, true); s.sound('ding', 1450); s.say(mar, HOME(), 1450, 1300); s.feel(biel, 'laugh', 1900); return mended(s, [mar, me, nur], 1700, 60); } },
          () => { s.arm(me, 'r', 84, 10, 0); s.say(me, ['question'], 0, 800); s.walk(mar, 92, 500, 700); s.face(mar, -1, 1200); s.walk(biel, 60, 900, 700, true); s.arc(nur, { x: 44, y: 80 }, 900, 400, 6); s.walk(nur, 30, 1700, 400); s.hop(biel, 1800, 5, 3); s.hop(me, 1700, 4, 3); s.sound('laugh', 1800); s.feel(mar, 'sulk', 1500); s.feel(mar, 'sad', 2400); hurts(s, 2300); s.feel(nur, 'surprised', 2800); return 3600; },
          () => { s.arc(me, { x: 42, y: 78 }, 0, 420, 8); s.walk(me, 86, 450, 900); s.to(biel, { x: 112 }, 300, 500); s.face(me, -1, 1360); s.arm(me, 'l', 70, 0, 1400); s.feel(mar, 'happy', 200); s.to(mar, { x: 60 }, 1600, 300, 'ease-in'); s.to(me, { x: 78 }, 1600, 300, 'ease-in'); s.sound('thud', 1900); s.shake(mar, 1900, 3, 7); s.feel(mar, 'surprised', 1650); s.feel(mar, 'angry', 2300); s.sound('grr', 2400); s.say(mar, ['exclaim'], 2400, 1200); s.feel(me, 'sorry', 2700); s.feel(nur, 'surprised', 2100); hurts(s, 2500); return 3600; },
        ],
      };
    },
    mama(s, me_) {
      let me, toni, laia, mestra;
      return {
        open() {
          mestra = s.kid('mestra', 77, { y: 73, dir: -1, z: 120 }); toni = s.kid('toni', 49, { dir: 1 }); laia = s.kid('laia', 68, { y: 86, z: 190, dir: -1, k: .84 }); me = s.kid(me_, 22, { dir: 1 });
          s.arm(toni, 'r', 150, 20, 200); s.hop(toni, 300, 3, 2); s.feel(mestra, 'happy', 0); s.say(toni, MUM(), 1000, 1400, { k: 1.1, side: 'r' }); s.feel(mestra, 'surprised', 1300); s.feel(toni, 'surprised', 1900); s.sound('gasp', 1900); s.feel(laia, 'laugh', 2000); s.feel(me, 'surprised', 2000); s.sound('crowd', 2100); s.shake(laia, 2100, 4, 3); s.sound('laugh', 2300); s.feel(mestra, 'happy', 2300); s.feel(toni, 'shy', 2500); return 3500;
        },
        ways: [
          { a() { s.feel(me, 'happy', 0); s.walk(me, 27, 0, 260); s.say(me, TOO(), 300, 1300); s.face(toni, -1, 700); s.feel(toni, 'surprised', 800); s.feel(toni, 'sorry', 1500); s.arm(me, 'r', 96, 40, 1500); s.arm(toni, 'l', 96, 40, 1700); s.feel(laia, 'happy', 900); return 2000; },
            hand: () => ({ x: 38, y: 50, each: () => { s.arm(me, 'r', 112, 20, 0, 120); s.arm(toni, 'l', 112, 20, 0, 120); s.sound('clapOne', 100); s.burst('spark', 38, 44, 100, 7, { far: 14 }); s.feel(toni, 'relieved', 250); s.sound('phew', 300); s.others('happy', 200); return 1000; } }),
            b() { s.feel(toni, 'laugh', 0); s.feel(me, 'laugh', 100); s.sound('laugh', 100); s.shake(toni, 200, 5, 3); s.shake(me, 250, 5, 3); s.sound('laugh', 800); s.feel(mestra, 'joy', 700); s.light('gold', 500); s.sound('warm', 1000); hearts(s, 35, 32, 900, 8); return 2300; } },
          () => { s.feel(me, 'laugh', 0); s.shake(me, 0, 6, 3); s.sound('laugh', 0); s.sound('crowd', 500); s.shake(laia, 100, 6, 3); s.feel(toni, 'shy', 200); s.squash(toni, 300, .94, .92, 1600); s.arm(toni, 'l', 58, -186, 900); s.arm(toni, 'r', 58, -186, 900); hurts(s, 1200); s.say(toni, ['drop'], 1600, 1200); return 3000; },
          () => { s.feel(me, 'laugh', 0); s.range(3).forEach((i) => { s.say(me, MUM(), i * 850, 640, { k: 1 + i * .12 }); s.sound('laugh', i * 850); }); s.feel(laia, 'happy', 900); s.feel(laia, 'firm', 1700); s.face(toni, 1, 600); s.feel(toni, 'sad', 1300); s.walk(toni, 128, 1900, 1500); s.feel(laia, 'sorry', 2600); s.feel(me, 'surprised', 2700); hurts(s, 2000); return 3600; },
        ],
      };
    },

    // ---------- 6. things we feel ----------
    jealous(s, me_) {
      let me, nur, neus, ball, cloud;
      return {
        open() { me = s.kid(me_, 21, { dir: 1, mood: 'joy' }); nur = s.kid('nur', 46, { dir: -1, mood: 'joy' }); neus = s.kid('neus', 77, { dir: -1 }); ball = s.put('ball', { x: 30, y: 68, z: 175 }); let t = pass(s, ball, me, nur, 100); t = pass(s, ball, nur, me, t); s.sound('laugh', t); s.feel(neus, 'surprised', 700); s.feel(neus, 'jealous', 1500); cloud = s.put('gloom', { x: 77, y: 30, z: 200, o: 0 }); s.pop(cloud, 1900, 1, true); s.sound('grr', 2000); pass(s, ball, me, nur, t + 200); return t + 1700; },
        ways: [
          { a() { s.walk(nur, 14, 0, 600); s.face(nur, 1, 600); s.walk(me, 38, 0, 700); s.face(me, 1, 0); s.say(me, ['heart', 'exclaim'], 700, 1000); s.to(ball, { x: 30, y: 80 }, 0, 400); return 1500; },
            hand: () => [() => { const c = come(s, me, neus, -4), each = c.each; return { ...c, each: (q, i) => { s.to(cloud, { x: neus.x - 4 }, 200, 420); return each(q, i); } }; }, { x: 42, y: 60, n: 3, each: (_, i) => { [me, nur, neus].forEach((t, k) => { s.arm(t, 'l', 80, 10, 0, 140); s.arm(t, 'r', 80, 10, 0, 140); s.hop(t, 60 + k * 60, 9, 1, 420); }); s.sound('boing', 60); s.to(cloud, { s: [.66, .33, 0][i] }, 100, 380); s.sound(i === 2 ? 'twinkle' : 'pop', 300); s.feel(neus, ['sorry', 'happy', 'joy'][i], 200); s.arm(neus, 'l', 80, 10, 200, 160); s.arm(neus, 'r', 80, 10, 200, 160); return 700; } }],
            b() { s.hide(ball, 0); return mended(s, [neus, me, nur], 200, 40); } },
          () => { s.face(me, 1, 0); s.arm(me, 'r', 84, 0, 0); s.say(me, ['exclaim'], 100, 1300, { k: 1.2 }); s.feel(neus, 'surprised', 600); s.feel(neus, 'angry', 1400); s.sound('grr', 1500); s.to(cloud, { s: 1.6 }, 1400, 600); s.shake(neus, 1500, 3, 4); s.feel(nur, 'surprised', 1500); s.feel(me, 'surprised', 1700); s.feel(me, 'sorry', 2400); hurts(s, 1700); return 2900; },
          () => { let t = pass(s, ball, nur, me, 0); t = pass(s, ball, me, nur, t); s.sound('laugh', 900); s.feel(neus, 'sad', 900); s.to(cloud, { s: 1.4 }, 900, 500); s.walk(neus, 128, 1900, 1500); s.to(cloud, { x: 128 }, 1900, 1500, 'linear'); s.sound('sob', 1800); hurts(s, 1900); s.feel(me, 'surprised', 2800); return 3500; },
        ],
      };
    },
    poem(s, me_) {
      let me, sira;
      return {
        open() { s.put('mic', { x: 78, y: 83, z: 176 }); me = s.kid(me_, 14, { dir: 1 }); sira = s.kid('sira', 36, { dir: 1 }); s.walk(sira, 52, 300, 700); s.sound('crowd', 0); s.feel(sira, 'surprised', 1100); s.sound('gasp', 1100); s.feel(sira, 'nervous', 1700); s.shake(sira, 1800, 8, 2, 70); s.sound('heart', 1900); s.sound('heart', 2600); s.say(sira, ['mic', 'exclaim'], 2100, 1400); return 3700; },
        ways: [
          { a() { s.walk(me, 26, 0, 400); s.feel(me, 'calm', 400); s.face(sira, -1, 300); s.feel(sira, 'calm', 700); return 1100; }, hand: () => [{ breathe: 2 },
              // she nods to her, once for every line, and every line comes out louder
              () => ({ x: me.x + 2, y: 46, n: 4, each: (_, i) => { if (!i) { s.walk(sira, 66, 0, 500); s.face(sira, 0, 520); } s.face(me, 1, 0); s.feel(me, 'happy', 0); s.nod(me, 0, 1); s.arm(me, 'r', 104, 20, 0, 160); s.feel(sira, ['nervous', 'sorry', 'happy', 'joy'][i], 120); s.say(sira, i > 1 ? ['note', 'heart'] : ['note'], i ? 120 : 560, 560, { k: .55 + i * .2, side: 'r' }); s.sound('note' + i, i ? 160 : 600); s.sound('note' + (i + 1), i ? 380 : 820); return i ? 760 : 1200; } })],
            b() { s.arm(me, 'r', 12, -6, 0); s.sound('clap', 100); s.sound('fanfare', 100); s.rain(['petal0', 'petal1', 'petal2', 'petal3', 'petal4'], 0, 2800, 34, { k: 1.1 }); s.light('gold', 0); s.wide(0); s.others('joy', 200); s.feel(sira, 'proud', 200); s.feel(me, 'joy', 100); s.hop(me, 200, 6, 4); return 2900; } },
          () => { s.walk(me, 24, 0, 400); s.feel(me, 'firm', 100); s.arm(me, 'l', 100, 50, 400); s.say(me, ['exclaim'], 400, 1300); s.feel(sira, 'surprised', 600); s.feel(sira, 'scared', 1300); s.range(3).forEach((i) => s.say(sira, ['question'], 1400 + i * 480, 420, { k: .8 + i * .2, dy: -i * 2 })); s.shake(sira, 1300, 10, 4, 70); [1300, 1800, 2300].forEach((t) => s.sound('heart', t)); hurts(s, 1700); return 3100; },
          () => { s.say(me, NO(), 100, 1000); s.feel(sira, 'surprised', 500); s.feel(sira, 'sorry', 1100); s.walk(sira, 34, 1500, 700); s.light('dusk', 1900); s.to(sira, { y: 88 }, 2300, 260); s.sit(sira, 2300); s.face(sira, 1, 2400); s.feel(sira, 'sad', 2500); s.feel(me, 'sorry', 2700); s.sound('low', 2500); return 3500; },
        ],
      };
    },
    whistle(s, me_) {
      let me, guiem;
      const blow = (t, at, n) => { s.feel(t, 'proud', at, 60); s.run(t.el.querySelector('.m-' + s.mouth('proud')), { opacity: [0, 0] }, at, 420, { fill: 'none' }); s.run(t.el.querySelector('.m-o'), { opacity: [1, 1] }, at, 420, { fill: 'none' }); s.sound('note' + n, at); s.burst('note', t.x + (t.x < 50 ? 13 : -13), t.y - 34, at, 1, { dir: t.x < 50 ? -1.1 : -2, far: 26, k: 1.1, ms: 1100 }); };
      return {
        open() { me = s.kid(me_, 24, { dir: 1 }); guiem = s.kid('guiem', 128, { mood: 'joy' }); s.walk(guiem, 72, 100, 1300, true); [0, 2, 4].forEach((n, i) => blow(guiem, 1700 + i * 380, n)); s.feel(me, 'surprised', 1800); s.hop(guiem, 2900, 6, 2); return 3700; },
        ways: [
          { a() { s.feel(me, 'joy', 0); s.sound('clap', 0); s.say(me, ['note', 'question'], 100, 1100); s.nod(guiem, 700); s.walk(me, 32, 700, 300); return 1200; },
            hand: () => ({ x: (left) => (left % 2 ? [66, 40] : [38, 40]), n: 5, each: (_, i) => { const t = i % 2 ? me : guiem; blow(t, 0, [0, 1, 2, 3, 4][i]); s.hop(t, 0, 4, 1, 300); return 400; } }),
            b() { [0, 2, 1, 3, 2, 4].forEach((n, i) => blow(i % 2 ? me : guiem, i * 240, n)); s.rain('note', 600, 2000, 12, { up: true }); return mended(s, [guiem, me], 1500); } },
          () => { s.feel(me, 'firm', 0); s.arm(me, 'r', 56, 40, 0); s.say(me, 'Bah!', 100, 1100); s.feel(guiem, 'surprised', 500); s.sound('deflate', 1100); s.feel(guiem, 'sad', 1300); s.to(guiem, { s: .72 }, 1100, 900); s.shake(guiem, 1100, 4, 5); hurts(s, 1800); s.feel(me, 'surprised', 1700); s.feel(me, 'sorry', 2300); return 2900; },
          () => { s.feel(me, 'sulk', 0); s.feel(me, 'angry', 500); s.sound('grr', 500); s.walk(me, -26, 1000, 1000, true); s.feel(guiem, 'surprised', 800); s.arm(guiem, 'l', 70, 0, 1200); s.feel(guiem, 'sad', 1900); hurts(s, 1900); s.sound('sob', 2200); return 3000; },
        ],
      };
    },
  };

  // ---------- the mission: some friends in the yard, each with a feeling that only the face and the body tell ----------
  // Like in the photo of the class: held upright, two rows (the ones behind stand on a bench); sideways, one row. Faces as large as they fit.
  const ROWS = { 4: { up: [[27, 50, 1.2], [73, 50, 1.2], [27, 94, 1.24], [73, 94, 1.24]], side: [[14, 78, .96], [38, 83, .96], [62, 78, .96], [86, 83, .96]] },
    5: { up: [[19, 50, 1.1], [50, 48, 1.1], [81, 50, 1.1], [31, 94, 1.24], [69, 94, 1.24]], side: [[11, 77, .84], [30, 84, .84], [50, 77, .84], [70, 84, .84], [89, 77, .84]] } };
  const crowdView = (s) => ({ x: 50, k: 1, tall: s.upright ? 110 : 58 });
  function crowd(s, list) {   // list: [{ id, mood }]
    const up = s.upright, spots = ROWS[list.length][up ? 'up' : 'side'], n = list.length;
    // a wheelchair does not go on a bench
    const at = list.findIndex((q) => s.rolls(q.id)); if (up && at >= 0 && at < n - 2) [list[at], list[n - 1]] = [list[n - 1], list[at]];
    s.alone(); if (up) s.put('risers', { x: 50, y: 60, k: 1, z: 60 });
    s.cam(crowdView(s), 0, 1);
    return list.map(({ id, mood }, i) => { const [x, y, k] = spots[i], t = s.kid(id, x, { y, k, mood, o: 0, z: up && i < n - 2 ? 80 : undefined }); s.pop(t, i * 130, 1, i > 0); t.asked = mood; return t; });
  }
  // the right one is found: she jumps in beside them, near the camera, and the friend feels better
  function helped(s, me_, t) {
    const k = t.k * .92, side = t.x < 50 ? 1 : -1, x = t.x + side * 24, from = t.x < 50 ? 130 : -30, me = s.kid(me_, from, { y: t.y + 3, k, z: 260 });
    s.cam({ x: t.x + side * 11, k: s.upright ? 1.36 : 1.3, tall: s.upright ? 90 - t.y + t.high : 58 }, 0, 420);
    s.arc(me, { x }, 60, 520, 14); s.sound('boing', 60); s.face(me, -side, 500); s.arm(me, side > 0 ? 'l' : 'r', 74, 10, 560); s.feel(t, 'joy', 640); s.sound('warm', 640); hearts(s, t.x, t.y - 50 * t.k, 640, 6); s.hop(t, 700, 4, 2); s.feel(me, 'joy', 800);
    s.arc(me, { x: from }, 1750, 520, 14); s.cam(crowdView(s), 1700, 520); return 2300;
  }
  // everybody she can meet in a mission: the friends of the eighteen stories
  const ALL = ['nur', 'jan', 'laia', 'biel', 'aina', 'pol', 'marc', 'bel', 'samir', 'tomeu', 'lin', 'nil', 'luka', 'martina', 'toni', 'neus', 'sira', 'guiem'];

  // ---------- the end of each lesson: the whole class does something together, each time the thing of that lesson ----------
  const CONFETTI = ['bit0', 'bit1', 'bit2', 'bit3', 'bit4', 'heart'], view = (s, tall = 100, k = 1, at = 0, ms = 1, x = 50) => s.cam({ x, k, tall: s.upright ? tall : Math.min(tall, 84) }, at, ms);
  const FINALES = {
    // 1. Look closely: the photo of the class. One is missing; somebody notices, and now they are all there
    1(s, me_, sis_) {
      s.alone(); view(s, 96); s.put('risers', { x: 50, y: 68, k: 1, z: 60 });
      const back = ['jan', 'sira', 'pol', 'aina'].map((id, i) => s.kid(id, 14 + i * 24, { y: 60, k: .82, z: 90, mood: i === 1 ? 'proud' : 'happy' })), [a, b, c, d] = [[me_, 9], ['laia', 28.5], ['martina', 71.5], [sis_, 91]].map(([id, x]) => s.kid(id, x, { y: 88, k: .92 }));
      const nur = s.kid('nur', 128, { y: 88, k: .92, mood: 'shy', z: 178 }), all = [...back, a, b, c, d, nur];
      s.say(d, '3 · 2 · 1', 200, 900); s.sound('tick', 300); s.sound('tick', 700); s.feel(a, 'surprised', 1000); s.say(a, ['exclaim'], 1050, 800); [b, c].forEach((t) => s.face(t, 1, 1200)); s.wave(a, 'r', 1300, 3); s.feel(d, 'surprised', 1200); s.wave(d, 'l', 1500, 2);
      s.walk(nur, 104, 1300, 500); s.feel(nur, 'surprised', 1700); s.feel(nur, 'joy', 2100); s.sound('whoosh', 2200); s.arc(nur, { x: 50 }, 2200, 620, 26); s.sound('boing', 2200); s.burst('puff', 50, 86, 2800, 5, { up: true, far: 14 });
      all.forEach((t, i) => { s.feel(t, ['joy', 'laugh', 'proud'][i % 3], 3000 + i * 25); s.face(t, 0, 3000); if (i % 2) s.hop(t, 3050 + i * 30, 5, 1); }); s.arm(nur, 'l', 90, 8, 3300); s.arm(nur, 'r', 90, 8, 3300);
      s.flash(3900); s.sound('snip', 3900); s.sound('ding', 3950); const f = s.put('photo', { x: 50, y: 96, k: 1, z: 230, o: 0 }); f.r = -2; s.pop(f, 4050, 1, true); s.sound('fanfare', 4300); s.light('gold', 4200); s.rain(['heart', 'petal0', 'petal1', 'petal3'], 4100, 2300, 22); return 6300;
    },
    // 2. Is it fair?: everybody touches the ball once, and the goal is of all of them
    2(s, me_, sis_) {
      s.place('pista', 0); s.alone(); view(s, 104);
      const goal = s.put('goal', { x: 50, y: 47, k: 1.2, z: 60 }), keep = s.kid('pol', 50, { y: 49, k: .92, z: 80, mood: 'firm' }), spots = [[16, 95], [84, 89], [15, 64], [86, 59], [50, 91]], list = [me_, 'biel', 'aina', sis_, 'martina'].map((id, i) => s.kid(id, spots[i][0], { y: spots[i][1], k: i === 4 ? 1.06 : 1, dir: spots[i][0] < 50 ? 1 : -1 }));
      const ball = s.put('ball', { x: 27, y: 92, k: .95, z: 200 }); s.arm(keep, 'l', 100, 10, 0); s.arm(keep, 'r', 100, 10, 0); let t = 500;
      [[74, 86], [25, 62], [76, 56], [50, 86]].forEach(([x, y], i) => { s.sound('pop', t); s.hop(list[i], t, 4, 1); s.arc(ball, { x, y }, t, 560, 12, i % 2 ? -300 : 300); s.feel(list[i], 'joy', t + 60); s.sound('note' + i, t + 560); t += 700; });
      s.feel(list[4], 'firm', t - 200, 100); s.sound('whoosh', t + 150); s.arc(ball, { x: 68, y: 26 }, t + 150, 520, 10, 500); s.to(ball, { s: .7 }, t + 150, 520); s.arc(keep, { x: 34, y: 46 }, t + 260, 420, 8, -60); s.feel(keep, 'surprised', t + 200);
      t += 680; s.run(goal.hop, { scale: ['1 1', '1.04 .97', '.98 1.02', '1 1'] }, t, 420, { fill: 'none' }); s.sound('roar', t); s.sound('fanfare', t + 100); s.to(ball, { y: 46 }, t + 100, 400, 'ease-in'); s.to(keep, { r: 0, y: 49 }, t + 500, 260); s.feel(keep, 'laugh', t + 500); s.sound('clap', t + 300);
      list.forEach((k, i) => { s.feel(k, 'joy', t + i * 40); s.arm(k, 'l', 130, 14, t + 200); s.arm(k, 'r', 130, 14, t + 200); s.hop(k, t + 60 + i * 60, 9, 5, 400); }); s.light('gold', t + 100); s.rain(CONFETTI, t, 2400, 36); return t + 2500;
    },
    // 3. When we get angry: the long rope that everybody turns and everybody jumps, the hedgehog too
    3(s, me_, sis_) {
      s.place('gimnas', 0); s.alone(); view(s, 100);
      const l = s.kid('jan', 10, { y: 74, k: .98, dir: 1, z: 150 }), r = s.kid(sis_, 90, { y: 74, k: .98, dir: -1, z: 150 }), up = s.put('ropeUp', { x: 50, y: 82, k: 1.86, z: 90, o: 0 }), down = s.put('ropeDown', { x: 50, y: 82, k: 1.86, z: 176 });
      const names = ['marc', me_, 'bel'], hog = s.put('hog', { x: 50, y: 98, k: .62, z: 190 }), bloom = s.put('hogBloom', { x: 50, y: 98, k: .62, z: 191, o: 0 }), list = names.map((id, i) => s.kid(id, i === 1 ? 50 : i ? 132 : -32, { y: i === 1 ? 76 : 86, k: .98, z: i === 1 ? 140 : 160, mood: 'calm' }));
      [l, r].forEach((t, i) => s.arm(t, i ? 'l' : 'r', 62, 10, 0, 100));
      const beat = 560, turns = 9; for (let i = 0; i < turns; i++) { const at = 300 + i * beat; skipRope(s, up, down, at, beat - 40); [l, r].forEach((t, j) => s.run(t.el.querySelector(`.arm.${j ? 'l' : 'r'} .bend`), { rotate: ['0deg', (j ? 1 : -1) * -70 + 'deg', '0deg'] }, at, beat - 40, { fill: 'none' }));
        const jump = at + 250; [hog, bloom].forEach((t) => s.hop(t, jump, 8, 1, 420)); s.sound('note' + [0, 2, 4, 2, 4, 3, 4, 2, 4][i], jump); if (i >= 0) s.hop(list[1], jump, 12, 1, 420); if (i > 2) s.hop(list[0], jump, 12, 1, 420); if (i > 4) s.hop(list[2], jump, 12, 1, 420); }
      s.arc(list[0], { x: 27 }, 300 + 2 * beat, 520, 10); s.arc(list[2], { x: 73 }, 300 + 4 * beat, 520, 10); s.sound('boing', 300 + 2 * beat); s.sound('boing', 300 + 4 * beat);
      const t = 300 + 5 * beat; s.show(bloom, t, 120); s.hide(hog, t + 60, 60); s.sound('twinkle', t); [l, r, ...list].forEach((k, i) => s.feel(k, 'joy', t + i * 60, 200)); [l, r].forEach((k, i) => s.arm(k, i ? 'l' : 'r', 62, 10, t + 300)); s.light('gold', t); s.burst(['petal0', 'petal1', 'petal2', 'petal3', 'petal4'], 50, 78, t, 20, { far: 48, k: 1.4, ms: 1300 }); s.sound('fanfare', t + 900); s.rain(['petal0', 'petal1', 'petal3', 'petal4'], t, 2600, 30, { k: 1.2 }); return 300 + turns * beat + 500;
    },
    // 4. Tell or keep quiet?: the hut they build with what each of them brings; in there one can tell anything
    4(s, me_, sis_) {
      s.place('parc', 0); s.alone(); view(s, 104);
      const spots = [['tomeu', 10, 84], ['lin', 90, 84], [me_, 29, 93], ['nil', 71, 93]], list = spots.map(([id, x, y], i) => s.kid(id, x, { y, k: .86, z: 200 + i, dir: x < 50 ? 1 : -1 })), sis = s.kid(sis_, 50, { y: 95, k: .86, z: 206 });
      const parts = [['hutBack', 50, 72, 70], ['hutWall', 50, 76, 100], ['hutRoof', 50, 44, 104], ['bunting', 50, 44, 110], ['flag', 50, 17, 101]];
      const made = parts.map(([name, x, y, z], i) => { const p = s.put(name, { x, y: y - 90, z, k: name === 'bunting' ? .82 : name === 'flag' ? 1.1 : 1.14 }), at = 300 + i * 560; s.to(p, { y }, at, 380, 'ease-in'); s.sound('thud', at + 360); s.squash(p, at + 380, 1.05, .93, 260); s.burst('puff', 50, i < 2 ? 74 : 48, at + 380, 5, { up: true, far: 30 }); const who = i < 4 ? list[[0, 1, 2, 3][i]] : sis; s.arm(who, 'l', 130, 10, at - 60, 160); s.arm(who, 'r', 130, 10, at - 60, 160); s.hop(who, at, 6, 1); s.feel(who, 'joy', at + 200); return p; });
      // they get in, it gets dark, the lantern is lit and the faces are at the windows
      const t = 3300; [...list, sis].forEach((k, i) => { s.arc(k, { x: [32, 68, 25, 75, 50][i], y: 76 }, t + i * 110, 420, 12); s.hide(k, t + 380 + i * 110, 60); s.sound('step', t + i * 110); });
      s.light('dusk', t + 700, 600); const glow = s.put('glow', { x: 50, y: 62, k: 1, z: 98, mid: true, o: 0 }); s.show(glow, t + 900, 500); view(s, 84, 1.2, t + 800, 800); s.sound('twinkle', t + 900);
      [['tomeu', 26.5], [me_, 50], ['lin', 73.5]].forEach(([id, x], i) => { const k = s.twin(id, x, { y: 110, k: .78, z: 99, mood: 'joy', o: 0 }); k.el.style.clipPath = 'inset(-20% -30% 24% -30%)'; s.show(k, t + 900 + i * 160, 60); s.to(k, { y: 80 }, t + 900 + i * 160, 380, 'ease-out'); s.sound('note' + i * 2, t + 900 + i * 160); s.wave(k, i ? 'l' : 'r', t + 1500 + i * 200, 3); s.say(k, i === 1 ? ['heart'] : i ? ['star'] : ['note'], t + 1700 + i * 500, 1300, { k: .8 }); });
      s.sound('fanfare', t + 1600); s.rain(['star', 'spark'], t + 1300, 2400, 16, { k: .8 }); return t + 3900;
    },
    // 5. Room for everyone: the big parachute of the gym class: it only goes up if everybody lifts, and everybody says hello their way
    5(s, me_, sis_) {
      s.place('gimnas', 0); s.alone(); view(s, 108);
      const list = [me_, 'luka', 'nur', sis_].map((id, i) => s.kid(id, 13 + i * 24.6, { y: 62, k: .96, z: 120 })), front = ['martina', 'samir', 'toni'].map((id, i) => s.kid(id, 20 + i * 30, { y: 98, k: 1.08, z: 200 })), all = [...list, ...front];
      const c = s.put('chute', { x: 50, y: 76, k: 1.16, z: 170 }), ball = s.put('ball', { x: 50, y: 62, k: 1.1, z: 172 }), hi = ['Hola!', 'Bok!', 'Salam!', 'Hello!', 'Ciao!', 'Bonjour!', 'Olá!'];
      s.range(3).forEach((i) => { const at = 400 + i * 1500; all.forEach((t) => { s.arm(t, 'l', 116, 30, at, 420); s.arm(t, 'r', 116, 30, at, 420); s.arm(t, 'l', 50, -10, at + 800, 420); s.arm(t, 'r', 50, -10, at + 800, 420); s.feel(t, 'joy', at, 10); }); s.to(c, { y: 17, s: 1.05 }, at, 520, 'ease-out'); s.to(c, { y: 76, s: 1 }, at + 800, 560); s.arc(ball, { x: [32, 66, 50][i] }, at + 120, 1200, 46 + i * 4, 360); s.sound('whoosh', at); s.sound('up', at + 100); [0, 1, 2].forEach((k) => { const j = [[0, 3, 5], [4, 2, 6], [1, 6, 4]][i][k]; s.say(all[j], hi[j], at + 220 + k * 200, 900, { k: .86 }); s.sound('note' + (k + i) % 5, at + 220 + k * 200); }); });
      s.light('gold', 3300); s.sound('fanfare', 4700); s.rain(CONFETTI, 3500, 2900, 36); return 6300;
    },
    // 6. Things we feel: the play of the class. The dragon is angry; they breathe with him, and he breathes flowers
    6(s, me_, sis_) {
      s.place('escenari', 0); s.alone(); view(s, 100);
      const left = s.put('curtain', { x: 24, y: 86, z: 180 }), right = s.put('curtain', { x: 76, y: 86, z: 181 });
      const me = s.kid(me_, 12, { y: 74, k: .92, dir: 1, mood: 'proud' }), sis = s.kid(sis_, 33, { y: 76, k: .92, dir: 1, mood: 'proud' }), crowns = [me, sis].map((k) => s.put('crown', { x: k.x, y: k.y - 43.5, k: 1, z: 170 })), sira = s.kid('sira', -26, { y: 97, k: 1.02, z: 210 });
      const dragon = s.put('dragon', { x: 72, y: 80, k: 1.08, z: 150 }), flowers = s.put('dragonJoy', { x: 72, y: 80, k: 1.08, z: 151, o: 0 }), heads = ['bel', 'pol', 'guiem'].map((id, i) => s.put('head' + i, { x: [9, 73, 96][i], y: 107, k: 1, z: 300 }));
      s.sound('tune', 0); s.to(left, { x: -30 }, 400, 900); s.to(right, { x: 130 }, 400, 900); s.sound('whoosh', 400);
      s.shake(dragon, 1400, 4, 3); s.sound('roar', 1400); const say = (t, w, at, ms, k) => s.say(t, w, at, ms, { k }); s.burst(['flame'], 50, 40, 1450, 6, { far: 24, k: 1 }); [me, sis].forEach((k) => s.feel(k, 'scared', 1500)); crowns.forEach((c) => s.shake(c, 1500, 4, 6));
      s.walk(sira, 43, 2100, 700); s.feel(sira, 'calm', 2800); say(sira, ['heart'], 2850, 900); [me, sis].forEach((k) => s.feel(k, 'calm', 2900));
      s.run(dragon.hop, { scale: ['1 1', '1.1 1.12', '1 1'] }, 3000, 1500, { fill: 'none' }); s.sound('phew', 3700); [me, sis, sira].forEach((k) => s.run(k.hop, { scale: ['1 1', '1.04 1.07', '1 1'] }, 3000, 1500, { fill: 'none' }));
      const t = 4500; s.show(flowers, t, 120); s.hide(dragon, t + 60, 60); s.sound('twinkle', t); s.squash(flowers, t, 1.1, .9); s.burst(['petal0', 'petal1', 'petal2', 'petal3', 'petal4'], 52, 44, t, 22, { far: 50, k: 1.5, ms: 1300 }); [me, sis, sira].forEach((k, i) => { s.feel(k, 'joy', t + 200 + i * 60); s.hop(k, t + 300 + i * 80, 6, 4); }); crowns.forEach((c, i) => s.hop(c, t + 300 + i * 80, 6, 4)); s.hop(flowers, t + 400, 5, 3);
      heads.forEach((h, i) => s.hop(h, t + 200 + i * 90, 5, 6, 300)); s.light('gold', t); s.sound('clap', t + 200); s.sound('fanfare', t + 300); s.rain(['petal0', 'petal1', 'petal3', 'star'], t + 200, 2600, 34); return t + 2900;
    },
  };
  window.FriendsPlays = { PLAYS, FINALES, crowd, helped, ALL };
})();

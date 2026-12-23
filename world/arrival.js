// The arrival of a prize: the twins' balloon drops a parcel, she pops it, the prize comes out and performs.
//   WorldArrival.play({ corner, prize, level, from, land, down }) → Promise, when it is over
//   down: she has already tapped it (at the door, on the land): it does not fall again, it opens at once
//   land(): puts the prize in the corner and returns its element (or nothing): the prize flies there
// One star: its shadow fills with colour. Two: it also learns its trick. Three: the night falls and it turns golden.
// A tap opens the parcel; any other tap goes straight to the end. Nothing is saved here: the prize was saved when it was won.
window.WorldArrival = (() => {
  const M = window.Mellis, W = M.world, Art = window.WorldArt;
  const L = (ca, es, en) => ({ ca, es, en });
  const T = {
    parcel: L("Ha arribat un paquet! Toca'l!", '¡Ha llegado un paquete! ¡Tócalo!', 'A parcel has come! Tap it!'),
    1: L('Ja és aquí!', '¡Ya está aquí!', "It's here!"),
    2: L('I sap fer un truc!', '¡Y sabe hacer un truco!', 'And it can do a trick!'),
    3: L("Visca! És d'or!", '¡Viva! ¡Es de oro!', 'Hooray! It is golden!'),
    again: L('Ha vengut a fer festa!', '¡Ha venido de fiesta!', 'It came to party!'),
  };
  const PAPER = ['#ff6fb5', '#2ec4b6', '#ffd23f', '#9b5de5', '#ff9f1c', '#3a86ff'];
  const GOLD = ['#ffd23f', '#ffb300', '#fff3bf', '#ff9f1c'];
  const layer = document.getElementById('arrival');

  // Paper, sparks and gold rain on one canvas, which rests when nothing is falling
  function sparks(canvas) {
    const c = canvas.getContext('2d');
    let parts = [], raf = 0, last = 0;
    const size = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    size();
    function step(now) {
      const dt = Math.min(2.5, (now - last) / 16.7 || 1);
      last = now;
      c.clearRect(0, 0, canvas.width, canvas.height);
      parts = parts.filter((p) => (p.life -= dt) > 0 && p.y < canvas.height + 30);
      for (const p of parts) {
        p.vy += p.g * dt; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        c.globalAlpha = Math.min(1, p.life / 18);
        c.fillStyle = p.color;
        if (p.round) { c.beginPath(); c.arc(p.x, p.y, p.s / 2, 0, 7); c.fill(); }
        else { c.setTransform(Math.cos(p.r), Math.sin(p.r), -Math.sin(p.r), Math.cos(p.r), p.x, p.y); c.fillRect(-p.s / 2, -p.s / 3.4, p.s, p.s / 1.7); c.setTransform(1, 0, 0, 1, 0, 0); }
      }
      c.globalAlpha = 1;
      raf = parts.length ? requestAnimationFrame(step) : 0;
    }
    function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
    return {
      burst(x, y, n, o) {
        if (M.calm) return;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, v = o.v * (0.35 + Math.random() * 0.75);
          parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g, drag: o.drag || 0.985, s: o.s * (0.6 + Math.random() * 0.8), r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, color: o.colors[i % o.colors.length], life: o.life * (0.7 + Math.random() * 0.5), round: o.round });
        }
        run();
      },
      rain(n) {
        if (M.calm) return;
        for (let i = 0; i < n; i++) parts.push({ x: Math.random() * canvas.width, y: -20 - Math.random() * canvas.height * 0.9, vx: 0, vy: 2 + Math.random() * 2, g: 0.03, drag: 0.995, s: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, color: GOLD[i % GOLD.length], life: 260, round: i % 3 === 0 });
        run();
      },
      stop() { cancelAnimationFrame(raf); raf = 0; parts = []; },
    };
  }

  const thud = () => { W.note(130, 0, 0.22, 'sine', 0.3, 60); W.note(900, 0.02, 0.06, 'square', 0.03); };
  const popped = () => { W.note(220, 0, 0.12, 'square', 0.1, 1200); W.note(1400, 0.08, 0.2, 'triangle', 0.16, 500); W.note(90, 0, 0.3, 'sine', 0.3, 40); };
  const star = (i) => { [523, 659, 784].slice(0, 2).forEach((f, k) => W.note(f * [1, 1.26, 1.5][i], k * 0.08, 0.35, 'triangle', 0.2)); };
  const roll = (s) => { for (let i = 0; i < s * 22; i++) W.note(150 + i * 5, i / 22, 0.05, 'triangle', 0.08 + i * 0.004); };
  const fanfare = () => {
    [[523, 0], [523, 0.14], [523, 0.28], [784, 0.42], [698, 0.72], [784, 0.86], [1047, 1.02]].forEach(([f, t], i) => {
      W.note(f, t, i > 5 ? 1.1 : 0.24, 'square', 0.07); W.note(f / 2, t, i > 5 ? 1.1 : 0.24, 'triangle', 0.18); W.note(f * 1.26, t, i > 5 ? 1.1 : 0.2, 'triangle', 0.09);
    });
  };

  function play({ corner, prize, level, from, land, down }) {
    const def = W.prize(corner, prize), name = M.t(def.name), again = level === from;
    const pic = (l) => W.pic(corner, prize, l);
    layer.className = `arrival lv${level}`;
    layer.innerHTML = `
      <div class="a-night"></div>
      <div class="a-rays"></div>
      <canvas class="a-bits"></canvas>
      <div class="a-balloon">${Art.balloon('cheer')}</div>
      <div class="a-box"><button class="a-parcel" aria-label="${M.t(T.parcel)}"><span class="a-chute">${Art.chute()}</span><span class="a-pack">${Art.parcel(level)}</span></button><span class="a-shade"></span></div>
      <div class="a-prize" hidden><div class="a-turn"><div class="a-now">${pic(from)}</div><div class="a-next" hidden></div></div></div>
      <div class="a-flash"></div>
      <div class="a-stars" hidden>${[1, 2, 3].map((i) => `<span class="${i <= from ? 'on' : ''}">⭐</span>`).join('')}</div>
      <div class="a-word"><p class="a-name" hidden></p><p class="a-hint">${down ? '' : M.t(T.parcel)}</p>${down ? '' : '<span class="a-finger">👆</span>'}</div>`;
    layer.hidden = false;
    const $ = (s) => layer.querySelector(s);
    const box = $('.a-box'), pack = $('.a-pack'), hero = $('.a-prize'), turn = $('.a-turn'), now = $('.a-now'), next = $('.a-next');
    const balloon = $('.a-balloon'), slots = [...layer.querySelectorAll('.a-stars span')];
    const bits = sparks($('.a-bits'));

    // Time that a tap can jump: every wait and every movement ends at once when `fast` is on
    let fast = false, state = 'drop', wake = [], timers = [];
    const nap = (ms) => (fast ? Promise.resolve() : new Promise((r) => { timers.push(setTimeout(r, ms)); wake.push(r); }));
    const hurry = () => { fast = true; wake.splice(0).forEach((f) => f()); };
    const move = (el, frames, ms, opts) => {
      if (M.calm || fast || !el.animate) return Promise.resolve();
      const a = el.animate(frames, { duration: ms, easing: 'ease-out', ...opts });
      wake.push(() => { try { a.finish(); } catch (e) { a.cancel(); } });
      return new Promise((r) => { a.onfinish = a.oncancel = r; timers.push(setTimeout(r, ms + (opts && opts.delay || 0) + 250)); });
    };
    const say = (text) => M.speak(M.spoken(text), M.lang);
    const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

    return new Promise((over) => {
      let tapped, shut;
      const tap = new Promise((r) => { tapped = r; }), close = new Promise((r) => { shut = r; });
      layer.onclick = () => {
        if (state === 'drop') hurry();
        else if (state === 'wait') { state = 'show'; tapped(); }
        else if (state === 'show') hurry();
        else shut();
      };
      (async () => {
        // 1. The balloon comes in, lets the parcel go, and stays to watch
        if (!down) {
        say(M.t(T.parcel));
        W.note(500, 0, 0.9, 'sine', 0.06, 900);
        const fall = innerHeight * 0.62;
        move(balloon, [{ transform: `translate(${innerWidth * 0.55}px, -40vh) rotate(9deg)` }, { transform: 'translate(0, 0) rotate(-3deg)', offset: 0.85 }, { transform: 'none' }], 1200);
        await move(box, [
          { transform: `translate(0, ${-fall}px) rotate(-7deg)`, opacity: 0 }, { transform: `translate(0, ${-fall}px) rotate(-7deg)`, opacity: 1, offset: 0.4 }, { transform: `translate(14px, ${-fall * 0.66}px) rotate(7deg)` },
          { transform: `translate(-12px, ${-fall * 0.33}px) rotate(-6deg)` }, { transform: 'none' }], 1750, { easing: 'linear' });
        thud(); M.buzz(20);
        layer.classList.add('landed');
        state = 'wait'; fast = false; wake = []; // from the very moment it lands, a tap opens it
        move(pack, [{ transform: 'scale(1.25, .7)' }, { transform: 'scale(.9, 1.14)', offset: 0.4 }, { transform: 'scale(1.05, .95)', offset: 0.7 }, { transform: 'none' }], 460);
        await tap;
        } else { layer.classList.add('landed'); state = 'show'; }

        // 2. She pops it: it swells, and out it comes
        W.opened(corner, prize);
        layer.classList.add('open');
        for (let i = 0; i < 5; i++) W.note(240 + i * 90, i * 0.075, 0.07, 'triangle', 0.14);
        await move(pack, [{ transform: 'none' }, { transform: 'scale(1.1) rotate(-6deg)' }, { transform: 'scale(1.16) rotate(6deg)' }, { transform: 'scale(1.24) rotate(-7deg)' }, { transform: 'scale(1.42) rotate(0)' }], 430, { easing: 'ease-in' });
        const [px, py] = mid(pack);
        popped(); M.buzz([20, 30, 60]);
        layer.classList.add('popped');
        bits.burst(px, py, 34 + level * 26, { v: 13, up: 5, g: 0.34, s: 13, life: 80, colors: PAPER });
        move($('.a-flash'), [{ opacity: 0.9 }, { opacity: 0 }], 380);
        hero.hidden = false;
        $('.a-stars').hidden = false;
        await move(turn, [{ transform: 'translateY(38%) scale(.15) rotate(-220deg)' }, { transform: 'translateY(-26%) scale(1.14) rotate(12deg)', offset: 0.6 }, { transform: 'translateY(4%) scale(1.06, .92)', offset: 0.82 }, { transform: 'none' }], 760);

        // 3. The twins throw one star for each one she won: colour, trick, gold
        const to = (l) => { next.innerHTML = pic(l); next.hidden = false; };
        const swap = async (l, ms) => { to(l); await move(next, [{ opacity: 0 }, { opacity: 1 }], ms); now.innerHTML = pic(l); next.hidden = true; };
        for (let l = from + 1; l <= level; l++) {
          if (l === 3) {
            layer.classList.add('night');
            roll(0.8);
            await Promise.all([nap(820), move(turn, Array.from({ length: 13 }, (_, i) => ({ transform: i % 12 ? `translateX(${i % 2 ? 3 : -3}%) scale(${1 + i * 0.012})` : 'none' })), 820)]);
          }
          const s = document.createElement('span');
          s.className = 'a-star'; s.textContent = '⭐';
          layer.appendChild(s);
          const [bx, by] = mid($('.a-balloon .b-basket')), [hx, hy] = mid(hero);
          const p = (x, y, k, r) => ({ transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${k}) rotate(${r}deg)` });
          W.note(700, 0, 0.3, 'sine', 0.08, 1500);
          await move(s, [p(bx, by, 0.4, 0), p((bx + hx) / 2 + 30, Math.min(by, hy) - 30, 1.5, 200), p(hx, hy, 1.1, 430)], l === 3 ? 560 : 420, { easing: 'ease-in' });
          s.remove();
          star(l - 1); M.buzz(25);
          slots[l - 1].classList.add('on');
          move(slots[l - 1], [{ transform: 'scale(.2) rotate(-90deg)' }, { transform: 'scale(1.6)', offset: 0.5 }, { transform: 'none' }], 420);
          if (l === 3) {
            layer.classList.add('gold');
            move($('.a-flash'), [{ opacity: 1 }, { opacity: 0 }], 600);
            fanfare(); M.buzz([40, 40, 40, 40, 120]);
            const [gx, gy] = mid(hero);
            bits.burst(gx, gy, 90, { v: 15, up: 3, g: 0.22, s: 10, life: 90, colors: GOLD, round: true });
            bits.rain(130);
            [350, 800, 1250, 1700, 2250].forEach((ms, i) => timers.push(setTimeout(() => {
              if (layer.hidden || fast) return;
              const x = innerWidth * [0.18, 0.84, 0.3, 0.72, 0.5][i], y = innerHeight * [0.24, 0.2, 0.12, 0.34, 0.16][i];
              W.note(160, 0, 0.3, 'sine', 0.2, 50); W.note(1800, 0.05, 0.4, 'sine', 0.03, 600);
              bits.burst(x, y, 46, { v: 8, g: 0.09, drag: 0.965, s: 8, life: 62, colors: [PAPER[i], '#fff', GOLD[i % 4]], round: true });
            }, ms)));
          } else {
            const [cx, cy] = mid(hero);
            bits.burst(cx, cy, 20, { v: 9, g: 0.12, s: 9, life: 46, colors: GOLD, round: true });
          }
          await swap(l, l === 3 ? 260 : 420);
          if (!fast) await Promise.race([l === 1 || l < level ? W.make('hop', turn) : W.perform(corner, prize, turn, 2), nap(2300)]);
        }
        if (again && !fast) { bits.burst(...mid(hero), 40, { v: 11, up: 4, g: 0.2, s: 11, life: 80, colors: PAPER }); await Promise.race([W.perform(corner, prize, turn, Math.max(2, level)), nap(2300)]); }

        // 4. Its name, and home
        if (fast) { now.innerHTML = pic(level); next.hidden = true; slots.forEach((x, i) => x.classList.toggle('on', i < level)); if (level === 3 && from < 3) layer.classList.add('night', 'gold'); }
        const line = M.t(again ? T.again : T[level]);
        $('.a-name').textContent = name;
        $('.a-name').hidden = false;
        $('.a-hint').textContent = line;
        layer.classList.add('named');
        say(`${name}. ${line}`);
        const was = fast;
        fast = false; wake = []; state = 'end';
        move($('.a-word'), [{ transform: 'translateY(30px) scale(.7)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], 420);
        await Promise.race([close, new Promise((r) => timers.push(setTimeout(r, was ? 2200 : level === 3 ? 3800 : 2800)))]);
        state = 'gone';

        // 5. It flies to its place in the corner
        const el = land && land();
        const r = hero.getBoundingClientRect(), d = el && el.getBoundingClientRect && el.isConnected ? el.getBoundingClientRect() : null;
        const end = d && d.width ? `translate(${d.left + d.width / 2 - r.left - r.width / 2}px, ${d.top + d.height / 2 - r.top - r.height / 2}px) scale(${Math.max(0.12, d.width / r.width)})` : 'scale(.2)';
        layer.classList.add('leave');
        if (el && el.style) el.style.visibility = 'hidden';
        W.note(900, 0, 0.4, 'sine', 0.07, 400);
        move(balloon, [{ transform: 'none' }, { transform: `translate(${-innerWidth * 0.7}px, -50vh) rotate(-9deg)` }], 700, { easing: 'ease-in', fill: 'forwards' });
        await move(hero, [{ transform: 'none' }, { transform: end }], 520, { easing: 'ease-in-out', fill: 'forwards' });
        if (el && el.style) el.style.visibility = '';
        timers.forEach(clearTimeout);
        bits.stop();
        layer.onclick = null;
        layer.hidden = true;
        layer.innerHTML = '';
        over(el);
      })();
    });
  }
  return { play, PARCEL: T.parcel };
})();

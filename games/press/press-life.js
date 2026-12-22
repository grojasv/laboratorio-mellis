// La impremta boja: Tinta at work. She reacts to every tap (the same for a right and a wrong one: she never tells), her arms
// carry each finished line to the page, she gets sillier with every line, and she pumps the press while it prints.
//   PressLife.did('cut' | 'tile' | 'letter' | 'back')     a small reaction
//   PressLife.dress(n)                                    what she wears by now: 1 nothing, 2 glasses, 3 an ink moustache, 4 a paper hat
//   PressLife.carry(n, text, from, to)                    line n (0–3) goes to the page, each one its own way
//   PressLife.pump(on), .feed(i, roller)                  the press is running; a squirt of ink for the line that comes
//   PressLife.puff(box)                                   a puff of steam on each side of the press
// With "reduce motion" nothing travels (press-life moves only by CSS there, which is off).
(function () {
  const M = window.Mellis, I = '#3a3a5c';
  const INKS = ['#ff6fb5', '#2ec4b6', '#ffd23f', '#ff9f1c'];
  const svg = () => document.querySelector('#tinta svg');
  let speed = 1, layer = null, going = 0;

  function did(what) {
    const s = svg();
    if (!s) return;
    s.classList.remove('do-cut', 'do-tile', 'do-letter', 'do-back');
    void s.getBoundingClientRect();
    s.classList.add(`do-${what}`);
    s.style.setProperty('--drop', INKS[Math.floor(Math.random() * INKS.length)]);
  }
  function dress(n) { const s = svg(); if (s) s.dataset.wears = n; }

  // ---------- Her arm ----------
  const stage = () => layer || (layer = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'reach' })));
  const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; };
  const mix = (a, b, p) => a + (b - a) * p;
  const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - ((-2 * p + 2) ** 2) / 2);
  // An arm from her body to a point: it hangs a little, and ends in a sucker of its colour
  const armTo = (t, h, c) => {
    const x = (t.x + h.x) / 2 + (h.y - t.y) * 0.18, y = (t.y + h.y) / 2 + 26, d = `M${t.x} ${t.y} Q${x} ${y} ${h.x} ${h.y}`;
    return `<path d="${d}" stroke="${I}" stroke-width="17"/><path d="${d}" stroke="#4b4fb8" stroke-width="11"/><circle cx="${h.x}" cy="${h.y}" r="9" fill="${c}" stroke="${I}" stroke-width="3"/>`;
  };
  const WAYS = [
    // held up high by one arm, swinging
    (p, a, b) => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p) - Math.sin(p * Math.PI) * 70, turn: Math.sin(p * 12) * 9, size: mix(1, 0.35, p), arms: 1 }),
    // twirled on the tip of her arm
    (p, a, b) => ({ x: mix(a.x, b.x, p) + Math.sin(p * Math.PI) * 40, y: mix(a.y, b.y, p) - Math.sin(p * Math.PI) * 50, turn: ease(p) * 720, size: mix(0.9, 0.35, p), arms: 1 }),
    // folded into a paper plane and thrown: it loops the loop
    (p, a, b) => { const o = p * Math.PI * 2; return { x: mix(a.x, b.x, p) + Math.sin(o) * -58, y: mix(a.y, b.y, p) - (1 - Math.cos(o)) * 44, turn: p * 360 - 20, size: mix(1, 0.6, p), arms: p < 0.16 ? 1 : 0, plane: p > 0.1 }; },
    // two arms, a bounce on her head, and in
    (p, a, b, t) => (p < 0.5
      ? { x: mix(a.x, t.x, p * 2), y: mix(a.y, t.y - 46, p * 2) - Math.sin(p * 2 * Math.PI) * 26, turn: p * 40, size: mix(1, 0.7, p * 2), arms: 2 }
      : { x: mix(t.x, b.x, p * 2 - 1), y: mix(t.y - 46, b.y, p * 2 - 1) - Math.sin((p * 2 - 1) * Math.PI) * 80, turn: 20 + (p * 2 - 1) * 340, size: mix(0.7, 0.35, p * 2 - 1), arms: 0, hit: true }),
  ];
  const PLANE = `<svg viewBox="-34 -20 68 40" width="68"><path d="M32 -4 L-30 -16 L-14 2 Z" fill="#fff" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M32 -4 L-14 2 L-16 16 Z" fill="#dfe7ff" stroke="${I}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  function carry(n, text, from, to) {
    if (M.calm || !svg() || speed < 0.5) return;
    const box = stage(), me = ++going, a = mid(from), tinta = document.getElementById('tinta'), way = WAYS[n % WAYS.length], ms = 760 * speed;
    box.innerHTML = '<div class="slip"></div><svg class="reach-arms" fill="none" stroke-linecap="round"></svg>';
    const slip = box.firstChild, arms = box.lastChild;
    slip.textContent = text;
    let t0 = 0, plane = false, bounced = false;
    const step = (now) => {
      if (me !== going) return;
      t0 = t0 || now;
      const p = Math.min(1, (now - t0) / ms), t = mid(tinta), b = mid(to), q = way(ease(p), a, b, t);
      if (q.plane && !plane) { plane = true; slip.className = 'slip plane'; slip.innerHTML = PLANE; }
      if (q.hit && !bounced) { bounced = true; did('tile'); M.sounds.boing(); }
      slip.style.transform = `translate(${q.x}px, ${q.y}px) translate(-50%, -50%) rotate(${q.turn}deg) scale(${q.size})`;
      // the arm comes out of her side, never over her face, and holds the slip by its edge
      const half = Math.min(120, slip.offsetWidth / 2) * q.size, side = { x: t.x + t.w * 0.27, y: t.y + t.w * 0.16 }, top = q.y - 15 * q.size;
      arms.innerHTML = q.arms ? armTo(side, { x: q.x - (q.arms > 1 ? half * 0.7 : 0), y: top }, INKS[n % 4]) + (q.arms > 1 ? armTo(side, { x: q.x + half * 0.7, y: top }, INKS[(n + 1) % 4]) : '') : '';
      if (p < 1) { requestAnimationFrame(step); return; }
      box.innerHTML = '';
      M.sounds.clink();
      to.classList.remove('landed'); void to.offsetWidth; to.classList.add('landed');
      drops(b.x, b.y, n);
    };
    requestAnimationFrame(step);
  }
  // A few drops of ink jump where the line lands, one more colour for each line
  function drops(x, y, n) {
    for (let i = 0; i < 4 + n * 2; i++) {
      const d = document.createElement('i'), turn = (i / (4 + n * 2)) * Math.PI * 2, far = 22 + n * 5;
      d.className = 'drop';
      d.style.cssText = `left:${x}px;top:${y}px;background:${INKS[i % (n + 1)]}`;
      stage().appendChild(d);
      d.animate([{ transform: 'translate(-50%, -50%) scale(.4)' }, { transform: `translate(calc(-50% + ${Math.cos(turn) * far}px), calc(-50% + ${Math.sin(turn) * far}px)) scale(1)`, opacity: 1, offset: 0.6 }, { transform: `translate(calc(-50% + ${Math.cos(turn) * far}px), calc(-50% + ${Math.sin(turn) * far + 26}px)) scale(.5)`, opacity: 0 }], { duration: 520, easing: 'ease-out' }).onfinish = () => d.remove();
    }
  }

  // ---------- The press at work ----------
  function pump(on) { const s = svg(); if (s) s.classList.toggle('pumping', on); }
  function feed(i, roller) {
    if (M.calm || speed < 0.5) return;
    const t = mid(document.getElementById('tinta')), r = roller.offsetParent ? mid(roller) : mid(document.getElementById('paper'));
    M.fly({ x: t.x, y: t.y - 10 }, { x: r.x, y: r.y }, { html: `<i class="squirt" style="background:${INKS[i % 4]}"></i>`, ms: 300, lift: 34 });
  }
  function puff(box) {
    if (M.calm || speed < 0.5) return;
    const r = box.getBoundingClientRect();
    [6, 94].forEach((x, side) => [0, 1, 2].forEach((k) => {
      const c = document.createElement('i');
      c.className = 'puff';
      c.style.cssText = `left:${r.left + r.width * x / 100}px;top:${r.top + 4}px;animation-delay:${k * 70}ms;--dx:${(side ? 1 : -1) * (6 + k * 9)}px`;
      stage().appendChild(c);
      setTimeout(() => c.remove(), 1000);
    }));
  }
  const stop = () => { going++; if (layer) layer.innerHTML = ''; pump(false); };

  window.PressLife = { INKS, stage, did, dress, carry, pump, feed, puff, stop, set speed(f) { speed = f; } };
})();

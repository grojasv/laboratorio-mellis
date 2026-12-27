// The dark scene: she looks for the traces with a torch that follows her finger. The painting is bigger than the screen, and the
// light carries it along. A trace the light rests on starts to shine; then she taps it. Only transforms move, and nothing runs
// while nothing moves.
(function () {
  'use strict';
  const M = window.Mellis, { keyhole, lying } = window.DTraces;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  // items = [{ clue | door, art (when it does not lie there as its kind does), x, y (percent of the painting), done, seen, label }]
  // opts = { image, items, compass, intro, hand (the first round: a finger shows how), onSeen(item), onOpen(item, button) }
  function mount(el, opts) {
    const { items } = opts;
    el.classList.add('search');
    el.innerHTML = `<div class="world"><img src="${opts.image}" alt=""></div><div class="dark"></div><div class="world over"></div>
      ${opts.compass ? '<div class="compass" aria-hidden="true"><i></i></div>' : ''}`;
    const [world, dark, over] = el.children, needle = el.querySelector('.compass i');
    let W, H, w, h, pan = { x: 0, y: 0 }, light = null, goal = null, frame = 0, rest = 0, closed = false, held = false, quiet = 0, lit = false;
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!closed) fn(); }, ms); timers.add(id); };

    // every trace twice: in the painting, under the dark, and as a button over it once the light has found it
    const spots = items.map((item, i) => {
      const art = item.door ? keyhole : item.art || lying(item.clue), place = `left:${item.x}%;top:${item.y}%`;
      if (!item.done && !item.seen) world.insertAdjacentHTML('beforeend', `<span class="trace" style="${place}">${art}</span>`);
      over.insertAdjacentHTML('beforeend', `<button class="trace pin${item.done ? ' found' : ''}" data-id="${i}" style="${place}" aria-label="${item.label}" ${item.done || item.seen ? '' : 'hidden'}>${art}</button>`);
      const button = over.lastElementChild;
      button.onclick = () => { if (!held) opts.onOpen(item, button); };
      return { item, button, under: world.children[world.children.length - 1] };
    });
    // eyes that look at her from the dark, and hide when the light comes near
    const eyes = M.shuffle([[50, 12], [8, 70], [93, 62], [70, 60], [24, 48], [40, 30]])
      .filter(([x, y]) => items.every(s => Math.hypot((s.x - x) * 1.5, s.y - y) > 20)).slice(0, 3)
      .map(([x, y], i) => { over.insertAdjacentHTML('beforeend', `<span class="peek" style="left:${x}%;top:${y}%;--i:${i}"><i></i><i></i></span>`); return { x, y, el: over.lastElementChild }; });

    const left = () => spots.filter(s => !s.item.done);
    const pos = s => ({ x: s.item.x / 100 * w - pan.x, y: s.item.y / 100 * h - pan.y });
    function size() {
      W = el.clientWidth; H = el.clientHeight;
      h = Math.max(H, W / 1.5); w = h * 1.5;
      for (const layer of [world, over]) { layer.style.width = w + 'px'; layer.style.height = h + 'px'; }
      el.style.setProperty('--trace', clamp(h * .17, 62, 96) + 'px');
      light = light || (opts.hand ? beside(items[0]) : { x: W / 2, y: H * .42 });
      light.x = clamp(light.x, 0, W); light.y = clamp(light.y, 0, H);
      goal = null;
      draw();
    }
    // The first round: the light waits with a trace at its edge, and a finger carries it a little that way and back until she does.
    // When it shines, the finger taps it. After the first trace there is no finger any more.
    const beside = ({ x, y }) => ({ x: (x / 100 + (x < 50 ? 1 : -1) * radius() * .95 / w) * W, y: (y / 100 - radius() * .95 / h) * H });
    let hand = null, waving = 0;
    function beckon() {
      if (!opts.hand || hand || lit || items.some(it => it.done)) return;
      const found = items.find(it => it.seen), { x, y } = found || items[0];
      hand = document.createElement('span');
      hand.className = 'hand' + (found ? ' tap' : '');
      hand.textContent = '👆';
      if (found || M.calm) { Object.assign(hand.style, { left: x + '%', top: y + '%' }); over.append(hand); return; }
      el.append(hand);
      const from = light, to = { x: x / 100 * W, y: y / 100 * H }, t0 = performance.now();
      (function wave(now) {
        const k = .5 * (1 - Math.cos((now - t0) / 1900 * 2 * Math.PI)) / 2;
        light = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
        hand.style.transform = `translate3d(${light.x}px, ${light.y}px, 0)`;
        draw();
        waving = requestAnimationFrame(wave);
      })(t0);
    }
    function away() { cancelAnimationFrame(waving); if (hand) hand.remove(); hand = null; }
    const radius = () => clamp(Math.min(W, H) * .26, 70, 118);
    function draw() {
      pan = { x: light.x / W * (w - W), y: light.y / H * (h - H) };
      world.style.transform = over.style.transform = `translate3d(${-pan.x}px, ${-pan.y}px, 0)`;
      dark.style.transform = `translate3d(${light.x}px, ${light.y}px, 0) scale(${radius() / 100})`;
      if (needle) {
        const next = left().filter(s => !s.item.seen).map(s => ({ ...pos(s) })).map(p => ({ dx: p.x - light.x, dy: p.y - light.y })).sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy))[0];
        if (next) needle.style.transform = `rotate(${Math.atan2(next.dx, -next.dy)}rad)`;
        needle.parentElement.hidden = !next;
      }
      for (const e of eyes) e.el.classList.toggle('shy', lit || Math.hypot(e.x / 100 * w - pan.x - light.x, e.y / 100 * h - pan.y - light.y) < radius() * 1.25);
    }
    function look() {   // the light has to rest on a trace for a moment
      if (lit) return;
      const near = left().find(s => !s.item.seen && Math.hypot(pos(s).x - light.x, pos(s).y - light.y) < radius() * .92);
      if (!near) { rest = 0; return; }
      if (rest === near) return;
      rest = near;
      later(() => { if (rest === near && !near.item.seen) shine(near); }, 110);
    }
    function shine(s) {
      s.item.seen = true;
      away();
      s.button.hidden = false;
      s.under.remove();
      quiet = 0;
      if (!M.calm) s.button.animate([{ scale: .6 }, { scale: 1.28 }, { scale: 1 }], { duration: 420, easing: 'ease-out' });
      M.sounds.clink();
      if (opts.onSeen) opts.onSeen(s.item);
      draw();
    }
    function step() {
      frame = 0;
      if (closed) return;
      if (goal) {
        const dx = goal.x - light.x, dy = goal.y - light.y, k = M.calm ? 1 : .24;
        light.x += dx * k; light.y += dy * k;
        if (Math.hypot(dx, dy) < .6) { light = goal; goal = null; }
        draw();
        look();
      }
      if (goal) frame = requestAnimationFrame(step);
    }
    function go(x, y) {
      away();
      goal = { x: clamp(x, 0, W), y: clamp(y, 0, H) };
      quiet = 0;
      if (!frame) frame = requestAnimationFrame(step);
    }

    // The finger carries the light a little above itself, so it never covers what she is looking at. A tap shines right there.
    let from = null;
    const spot = e => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const lift = e => (e.pointerType === 'mouse' ? 0 : 58);
    el.onpointerdown = e => {
      if (lit) return;
      away();
      quiet = 0;
      held = false;
      from = { ...spot(e), id: e.pointerId };
      if (e.target.closest('.trace')) goal = null; else go(from.x, from.y);
    };
    el.onpointermove = e => {
      if (lit) return;
      const p = spot(e);
      if (e.pointerType === 'mouse' && !from) { if (e.target.closest('.trace')) goal = null; else go(p.x, p.y); return; }   // a trace stays still under the pointer
      if (!from || e.pointerId !== from.id) return;
      if (!held && Math.hypot(p.x - from.x, p.y - from.y) < 9) return;
      if (!held) { held = true; try { el.setPointerCapture(e.pointerId); } catch (err) { /* the finger is already gone */ } }
      go(p.x, p.y - lift(e));
    };
    el.onpointerup = el.onpointercancel = () => { from = null; setTimeout(() => { held = false; }, 0); };

    // Nobody gets stuck: after a while with nothing new, the nearest trace twinkles in the dark.
    const idle = setInterval(() => {
      if (document.hidden || lit) return;
      quiet++;
      if (quiet > (items.some(it => it.seen) ? 1 : 2) && !from) beckon();
      if (quiet < 6 || quiet % 3) return;
      const waiting = left().filter(s => !s.item.seen).sort((a, b) => Math.hypot(pos(a).x - light.x, pos(a).y - light.y) - Math.hypot(pos(b).x - light.x, pos(b).y - light.y))[0];
      if (!waiting) return;
      over.insertAdjacentHTML('beforeend', `<span class="twinkle" style="left:${waiting.item.x}%;top:${waiting.item.y}%">✨</span>`);
      const star = over.lastElementChild;
      later(() => star.remove(), 1500);
    }, 1000);

    function lights(on) {
      lit = on;
      el.classList.toggle('lit', on);
      draw();
    }
    size();
    const watcher = new ResizeObserver(size);
    watcher.observe(el);
    // the first time she sees the whole place in the light, and then… click
    if (opts.intro && !M.calm) { lights(true); later(() => { M.sounds.tick(); lights(false); beckon(); }, 1500); }
    else beckon();
    if (!left().length) lights(true);
    return {
      lights, shine: i => { const s = spots[i]; if (!s.item.seen) shine(s); },
      destroy() { closed = true; cancelAnimationFrame(frame); away(); clearInterval(idle); timers.forEach(clearTimeout); watcher.disconnect(); },
    };
  }
  window.DSearch = { mount };
})();

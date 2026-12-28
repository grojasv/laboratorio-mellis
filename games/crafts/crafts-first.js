// Taller Mellis: the first round (?go=1). A top hat waits alone on the grass: with no snow there is no snowman. She folds a sheet with her
// finger, cuts it, opens it, and the flakes that fall are hers, until he comes out from under his hat.
// The cuts are real: a stroke parts the paper and the piece that comes loose falls, whatever she draws. Nothing is wrong, and nothing breaks:
// a cut that would leave the flake in pieces once it is open bites a little less.
(() => {
  const M = window.Mellis, LIVE = window.CRAFT_LIVE, INK = '#3a3a5c';
  const L = (ca, es, en) => ({ ca, es, en });
  const SAY = {
    start: L('Sense neu no hi ha ninot de neu. Feim un floc!', 'Sin nieve no hay muñeco de nieve. ¡Hagamos un copo!', "No snow, no snowman! Let's make a snowflake."),
    cut: L('Ara, talla amb el dit!', '¡Ahora, corta con el dedo!', 'Now, cut with your finger!'),
  };
  const ease = (t) => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), RAD = Math.PI / 180;

  // ---------- The paper ----------
  // The open sheet goes from -1 to 1. Three folds, along these lines (degrees), leave one slice in eight: its point is the middle of the
  // sheet, one long side goes straight down and the other at 45 degrees. A corner is taken `from` one place `to` another.
  const FOLDS = [{ line: -45, from: [-1, -1], to: [1, 1] }, { line: 45, from: [1, -1], to: [-1, 1] }, { line: 90, from: [1, 1], to: [-1, 1] }];
  const T = 440, PAD = 6, SIDE = T + 2 * PAD, Q = 280, HALF = 1.04;      // points in one unit: of the slice she cuts, and of the sheets drawn from it
  const tx = ([x, y]) => [(x + 1) * T + PAD, y * T + PAD];
  const blank = (w, h = w, read) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', read ? { willReadFrequently: true } : undefined)]; };
  const trace = (g, pts) => { g.beginPath(); pts.map(tx).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
  const polar = ([deg, r]) => [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)];
  // the end that Tisoreta cuts to show how: always the points of a star, never quite the same ones
  const RIMS = [[[135, 1], [124, 0.8], [113, 0.62], [102, 0.84], [90, 0.92]], [[135, 0.86], [125, 0.92], [112, 0.6], [101, 0.8], [90, 1]], [[135, 0.99], [127, 0.76], [118, 0.86], [106, 0.62], [90, 0.95]]];

  function paper() {
    let [slice, g] = blank(SIDE, SIDE, true), all = 0, sheets = {};
    trace(g, [[0, 0], [0, 1], [-1, 1]]); g.closePath();
    g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineJoin = 'round'; g.fill(); g.stroke();   // a hair over the folds, so no seam shows
    const copy = (c) => { const [d, k] = blank(SIDE, SIDE, true); k.drawImage(c, 0, 0); return [d, k]; };

    // What is still one piece after a cut: the biggest one stays, the others come loose
    function settle(c, k) {
      const im = k.getImageData(0, 0, SIDE, SIDE), p = im.data, seen = new Int32Array(SIDE * SIDE), stack = new Int32Array(SIDE * SIDE), sizes = [0];
      for (let i = 0; i < seen.length; i++) {
        if (seen[i] || p[i * 4 + 3] < 100) continue;
        const id = sizes.length; let n = 0, top = 0;
        stack[top++] = i; seen[i] = id;
        while (top) {
          const j = stack[--top], x = j % SIDE; n++;
          for (const q of [x ? j - 1 : -1, x < SIDE - 1 ? j + 1 : -1, j - SIDE, j + SIDE]) if (q >= 0 && q < seen.length && !seen[q] && p[q * 4 + 3] >= 100) { seen[q] = id; stack[top++] = q; }
        }
        sizes.push(n);
      }
      const [mx, my] = tx([-0.04, 0.12]).map(Math.round), main = all ? sizes.indexOf(Math.max(...sizes)) : seen[my * SIDE + mx];   // Tisoreta's: the one with the middle of the sheet
      const near = (i) => seen[i - 1] === main || seen[i + 1] === main || seen[i - SIDE] === main || seen[i + SIDE] === main;
      for (let i = 0; i < seen.length; i++) if (seen[i] !== main && p[i * 4 + 3] && (seen[i] || !near(i))) p[i * 4 + 3] = 0;   // and no crumbs
      k.putImageData(im, 0, 0);
      // how much of each fold is left: with some of both, the eight slices hold together
      const left = (at) => { let n = 0; for (let t = 4; t < T; t++) { const [x, y] = at(t); if (seen[Math.round(y + PAD) * SIDE + Math.round(x + T + PAD)] === main) n++; } return n / T; };
      return { c, k, area: sizes[main], whole: left((t) => [-4, t]) > 0.14 && left((t) => [4 - t * 0.7, t * 0.7 + 4]) > 0.14 };
    }
    const good = (r) => r.whole && (!all || r.area > all * 0.45);

    // path: what her finger drew. → the piece that came off, { c, x, y (its middle), size }, or null when she did not touch the paper
    function cut(path) {
      const was = settle(...copy(slice)), out = ([x, y]) => { const [a, b] = tx([x, y]).map(Math.round); return a < 0 || b < 0 || a >= SIDE || b >= SIDE || g.getImageData(a, b, 1, 1).data[3] < 100; };
      const a = path[0], z = path[path.length - 1], long = path.reduce((n, p, i) => n + (i ? Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0);
      const WAYS = [
        (k) => { trace(k, path); k.lineWidth = 4; k.stroke(); },                          // the stroke parts the paper
        (k) => { trace(k, path); k.closePath(); k.lineWidth = 4; k.fill(); k.stroke(); },     // she stopped halfway: back to where she began
        (k) => {                                                                             // a straight one, or a tap: a notch, a little window
          if (long < 0.08) { const [x, y] = tx(a), r = 0.085 * T; k.beginPath(); k.moveTo(x, y - r * 1.35); k.lineTo(x + r, y); k.lineTo(x, y + r * 1.35); k.lineTo(x - r, y); k.fill(); return; }
          const [base, tip] = out(a) || !out(z) ? [a, z] : [z, a], d = [tip[0] - base[0], tip[1] - base[1]], n = 0.09 / (Math.hypot(...d) || 1);
          trace(k, [[base[0] - d[1] * n, base[1] + d[0] * n], tip, [base[0] + d[1] * n, base[1] - d[0] * n]]); k.closePath(); k.lineWidth = 0.03 * T; k.fill(); k.stroke();
        },
      ];
      let r = null;
      for (const way of long < 0.08 ? WAYS.slice(2) : WAYS) {
        const [c, k] = copy(slice);
        k.globalCompositeOperation = 'destination-out'; k.lineCap = k.lineJoin = 'round'; way(k); k.globalCompositeOperation = 'source-over';
        r = settle(c, k);
        if (was.area - r.area > T * T * 0.004) break;
        r = null;
      }
      if (!r) return null;
      const loose = (now) => {                                    // what is gone, and where its middle is
        const [c, k] = copy(slice); k.globalCompositeOperation = 'destination-out'; k.drawImage(now, 0, 0);
        const im = k.getImageData(0, 0, SIDE, SIDE), p = im.data; let x = 0, y = 0, n = 0;
        for (let i = 3; i < p.length; i += 4) if (p[i] > 160) { const j = i >> 2; x += j % SIDE; y += (j / SIDE) | 0; n++; } else p[i] = 0;
        k.putImageData(im, 0, 0);
        return { c, x: x / (n || 1), y: y / (n || 1), size: Math.sqrt(n) / T };
      };
      let bit = loose(r.c);
      for (let f = 0.8; !good(r); f *= 0.8) {
        if (f < 0.15) return null;
        const [c, k] = copy(slice);
        k.globalCompositeOperation = 'destination-out'; k.translate(bit.x, bit.y); k.scale(f, f); k.drawImage(bit.c, -bit.x, -bit.y); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over';
        r = settle(c, k);
      }
      bit = loose(r.c);
      slice = r.c; g = r.k; sheets = {};
      all = all || r.area;                                          // the first one is Tisoreta's
      return { c: bit.c, x: (bit.x - PAD) / T - 1, y: (bit.y - PAD) / T, size: bit.size };
    }

    // The sheet folded n times, with its edges in ink; dark: the same in the shade, for the side that is turning
    const mirror = (deg) => [Math.cos(2 * deg * RAD), Math.sin(2 * deg * RAD), Math.sin(2 * deg * RAD), -Math.cos(2 * deg * RAD), 0, 0];
    function sheet(n) {
      if (sheets[n]) return sheets[n];
      const S = 2 * HALF * Q, [flat, k] = blank(S);
      const put = (list) => { k.setTransform(Q, 0, 0, Q, S / 2, S / 2); list.forEach((m) => k.transform(...m)); k.drawImage(slice, -1 - PAD / T, -PAD / T, SIDE / T, SIDE / T); };
      let ways = [[]];
      for (let i = 2; i >= n; i--) ways = ways.concat(ways.map((w) => [mirror(FOLDS[i].line), ...w]));
      ways.forEach(put);
      k.globalCompositeOperation = 'source-atop'; k.setTransform(Q, 0, 0, Q, S / 2, S / 2);
      k.strokeStyle = '#c3d0e6'; k.lineWidth = 0.009;
      for (let i = 0; i < 8; i++) { k.beginPath(); k.moveTo(0, 0); k.lineTo(...polar([i * 45, 1.5])); if (all && n < 3) k.stroke(); }   // the marks of the folds, once there have been any
      const tint = (fill) => { const [c, t] = blank(S); t.drawImage(flat, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = fill; t.fillRect(0, 0, S, S); return c; };
      const edge = tint(INK), [c, o] = blank(S);
      for (let i = 0; i < 12; i++) o.drawImage(edge, 2.6 * Math.cos(i * 30 * RAD), 2.6 * Math.sin(i * 30 * RAD));
      o.drawImage(flat, 0, 0);
      return (sheets[n] = { c, dark: tint('#8fa3cc') });
    }
    return { cut, sheet };
  }

  // ---------- The minute ----------
  // box: the whole screen under the bar. o: { made(photo), tried(), end() }
  const PINE = '<path d="M20 70 V58" stroke="#6b4a35" stroke-width="6"/><path d="M20 4 L34 26 H27 L38 44 H2 L13 26 H6 Z M2 44 H38 L42 60 H-2 Z" fill="#2f7d5b" stroke="#23523f" stroke-width="2" stroke-linejoin="round"/>';
  const PINES = (x) => [[88, 84], [112, 97], [254, 94], [277, 82]].map(([a, y], i) => `<g transform="translate(${a - 20} ${y - 62}) scale(${i % 2 ? 1 : 0.8})">${x}</g>`).join('');
  const LAND = `<svg viewBox="60 0 240 110" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M-900 110 V60 L-300 44 L-60 70 L50 30 L130 66 L230 22 L330 64 L440 36 L900 60 V110 Z" fill="#5f7fb8"/><path class="fr-white" d="M-60 70 L50 30 L72 40 L52 46 L36 42 L22 48 Z M130 66 L230 22 L256 34 L232 42 L214 36 L196 46 Z" fill="#fff"/>${PINES(PINE)}
    <g class="fr-white">${PINES('<path d="M20 4 L30 20 L24 17 L20 22 L15 17 L10 20 Z M13 28 L20 32 L27 28 L36 42 L27 39 L20 44 L12 39 L4 42 Z" fill="#fff"/>')}</g></svg>`;
  const SNOWMAN = `<svg viewBox="-12 0 144 172"><path d="M20 108 L-6 88 M4 96 l-2 -12 M100 108 L126 88 M116 96 l2 -12" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="60" cy="126" r="42" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="60" cy="62" r="30" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <path d="M36 84 q24 16 48 0 l4 10 q-28 18 -56 0 Z M74 92 l14 22 l-12 6 l-12 -24 Z" fill="#e5383b" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="60" cy="118" r="4" fill="${INK}"/><circle cx="60" cy="138" r="4" fill="${INK}"/>
    <g class="eyes"><circle cx="50" cy="56" r="4.5" fill="${INK}"/><circle cx="70" cy="56" r="4.5" fill="${INK}"/></g><path d="M60 62 l24 6 l-24 6 Z" fill="#ff9f1c" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M46 74 q12 10 26 1" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M30 38 h60 M42 38 V8 h36 V38" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M41 29 h38" stroke="#ff6fb5" stroke-width="8"/></svg>`;

  function play(box, o) {
    let line = null, next = null, talking = false;
    // One line after the other: a new one waits for the one being said, and only the last one waits
    function tell(l) {
      line = l; bubble.textContent = M.t(l);
      if (talking) { next = l; return; }
      talking = true; next = null;
      M.speak(M.spoken(M.t(l)), M.lang, { onend: () => { talking = false; if (next && !S.gone) tell(next); } });
    }
    const S = LIVE.theatre(box, o), P = paper();
    const land = S.html(LAND, 'fr-land'), ground = S.html('<i></i>', 'fr-ground'), man = S.html(`<div>${SNOWMAN}</div>`, 'fr-man');
    const [sheet, g] = blank(10); S.add(sheet, 'fr-paper');
    const bubble = S.add(document.createElement('p'), 'tiso-say fr-say'), tiso = S.html('<div class="tiso-host"></div>', 'fr-tiso'), hand = S.html('👆', 'fr-hand'), open = S.add(document.createElement('button'), 'go-btn fr-open');
    tiso.firstChild.innerHTML = window.TISORETA_SVG; M.host(tiso.firstChild);
    hand.hidden = open.hidden = true;
    const label = () => { open.textContent = `👐 ${M.t({ ca: 'Desplega!', es: '¡Despliega!', en: 'Unfold!' })}`; if (line) bubble.textContent = M.t(line); };
    label();

    // ---------- Where things are ----------
    // look: the point of the sheet in the middle of the room there is for it, and how big it is
    const top = () => bubble.offsetTop + bubble.offsetHeight + 10, low = () => man.offsetTop + man.offsetHeight - man.offsetWidth * 0.32 - 8;
    const VIEW = [[0, 0, 2.1, 2.1], [0, 0, 2.1, 2.1], [0, 0.5, 2.1, 1.1], [-0.45, 0.5, 0.95, 1.06], [-0.32, 0.5, 1, 1.06]];   // the last one, with room at both sides for her finger
    const view = (n) => { const [x, y, w, h] = VIEW[n]; return [x, y, Math.min(S.w * 0.94 / w, (low() - top()) / h, 340)]; };
    let n = 0, look = null, turn = 0, doing = 'fold', grab = null, cuts = 0, path = null, busy = false, dirty = true, idle = 0, dpr = 1;
    const toScreen = ([x, y]) => [S.w / 2 + (x - look[0]) * look[2], (top() + low()) / 2 + (y - look[1]) * look[2]];
    const toPaper = ([x, y]) => [(x - S.w / 2) / look[2] + look[0], (y - (top() + low()) / 2) / look[2] + look[1]];
    // from a to b in ms, one frame at a time
    const glide = (ms, fn) => new Promise((ok) => { let t = 0; const k = S.calm ? Math.min(ms, 60) : ms; moves.push((dt) => { t += dt * 1000; const q = Math.min(1, t / k); fn(q); dirty = true; if (q === 1) ok(); return q < 1; }); });
    let moves = [];

    function paint() {
      const w = Math.round(S.w * dpr), h = Math.round(S.h * dpr);
      if (sheet.width !== w || sheet.height !== h) { sheet.width = w; sheet.height = h; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
      if (doing === 'snow') return;
      const [cx, cy] = toScreen([0, 0]), k = look[2] * dpr, at = () => g.setTransform(k, 0, 0, k, cx * dpr, cy * dpr), put = (c) => g.drawImage(c, -HALF, -HALF, 2 * HALF, 2 * HALF);
      at();
      if (!turn) put(P.sheet(n).c);
      else {                                                        // one side turns over the fold: 0 is open, 1 is folded
        const { c, dark } = P.sheet(n + 1), s = Math.cos(turn * Math.PI), a = FOLDS[n].line * RAD, u = Math.cos(a), v = Math.sin(a);
        put(c);
        g.transform(u * u - s * v * v, u * v * (1 + s), u * v * (1 + s), v * v - s * u * u, 0, 0);
        put(c); g.globalAlpha = 0.75 * (1 - Math.abs(s)); put(dark); g.globalAlpha = 1;
      }
      const drawn = path || (doing === 'cut' && !cuts && !hand.hidden ? NOTCH : []);     // hers, or the one the finger shows
      if (drawn.length > 1) {
        at(); g.beginPath(); drawn.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.setLineDash(path ? [] : [7 / look[2], 8 / look[2]]);
        g.strokeStyle = '#e5383b'; g.lineWidth = 3 / look[2]; g.lineCap = g.lineJoin = 'round'; g.stroke();
      }
    }

    // ---------- The finger ----------
    // It does the gesture, again and again, until she touches. It comes back when she has not known what to do for a while.
    let showing = null;
    function guide(pts) {
      const at = pts.map(toScreen).map(([x, y]) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`);
      hand.hidden = false; dirty = true; hand.style.transform = at[0]; box.classList.add('first-touch');
      if (showing) showing.cancel();
      showing = S.calm || at.length < 2 ? null : hand.animate([{ transform: at[0], opacity: 0 }, { transform: at[0], opacity: 1, offset: 0.12 }, ...at.slice(1, -1).map((t) => ({ transform: t, opacity: 1 })), { transform: at[at.length - 1], opacity: 1, offset: 0.78 }, { transform: at[at.length - 1], opacity: 0 }], { duration: 2100, iterations: Infinity });
    }
    function hush() { idle = 0; hand.hidden = true; dirty = true; box.classList.remove('first-touch'); if (showing) showing.cancel(); showing = null; }
    const NOTCH = [[0.1, 0.24], [-0.2, 0.34], [0.1, 0.46]];
    function help() {
      if (doing === 'fold') guide([FOLDS[n].from, FOLDS[n].to].map(([x, y]) => [x * 0.86, y * 0.86]));
      else if (doing === 'cut' && cuts < 3) guide(NOTCH);
      else if (doing === 'open') { const { from, to } = FOLDS[n]; guide([to, from].map(([x, y]) => [x * 0.5, y * 0.5])); }
      else if (doing === 'snow') { hand.style.transform = `translate(${S.w / 2}px, ${S.h * 0.3}px)`; hand.hidden = false; box.classList.add('first-touch'); }
    }

    // ---------- Fold, and open ----------
    async function finish() {                                         // the side goes on by itself to where it was going
      const shut = doing === 'fold', was = turn, to = shut ? 1 : 0;
      busy = true;
      M.sounds.whoosh();
      await glide(120 + 380 * Math.abs(to - was), (t) => { turn = was + (to - was) * ease(t); });
      turn = 0;
      if (shut) n++;
      const a = look, b = view(n);
      if (shut) M.sounds.pop(); else [M.sounds.pop, M.sounds.clink, M.sounds.match][2 - n]();
      await glide(300, (t) => { look = a.map((v, i) => v + (b[i] - v) * ease(t)); });
      if (shut && n === 3) { await example(); return; }
      if (!shut && !n) { opened(); return; }
      busy = false; idle = 0;
      if (!shut) { n--; turn = 1; if (n) help(); }
    }
    async function back() { const was = turn; busy = true; await glide(220, (t) => { turn = was * (1 - t); }); busy = false; }

    // ---------- Cut ----------
    let nose = null;                                                 // where Tisoreta's points are, on the screen, and which way they look
    const follow = (pt) => { const [x, y] = toScreen(pt); if (nose) { const d = Math.hypot(x - nose[0], y - nose[1]); if (d > 3) { const want = Math.atan2(x - nose[0], nose[1] - y), by = Math.atan2(Math.sin(want - nose[2]), Math.cos(want - nose[2])); nose = [x, y, nose[2] + by * Math.min(1, d / 26)]; } } else nose = [x, y, -0.9]; };
    const atWork = (on) => tiso.firstChild.classList.toggle('cutting', on);
    function rest() { nose = [...toScreen([-0.52, 0.2]), 2]; }
    function snip(pts) {
      const bit = P.cut(pts);
      if (!bit) return false;
      M.sounds.clink();
      const k = look[2], [x, y] = toScreen([bit.x, bit.y]), w = SIDE / T * k, el = S.actor(bit.c, w, w), px = (bit.x + 1 + PAD / T) * k, py = (bit.y + PAD / T) * k, small = clamp(26 / (bit.size * k), 0.18, 0.8), end = ground.offsetTop + 14 + cuts * 9 % 26, to = S.w * (cuts % 2 ? 0.86 - cuts % 3 * 0.06 : 0.12 + cuts % 3 * 0.07), r0 = (cuts % 2 ? 1 : -1) * (0.6 + cuts % 3 * 0.5);
      S.box.insertBefore(el, sheet);
      glide(300 + (end - y) * 1.5, (t) => S.put(el, x + (to - x) * t, y + (end - y) * t * t, r0 * t * 2, 1 + (small - 1) * t, px, py));
      dirty = true;
      return true;
    }
    // Tisoreta does the end of the paper, and she sees how it is done
    async function example() {
      doing = 'cut';
      const pts = RIMS[(Math.random() * RIMS.length) | 0].map(polar), way = [[pts[0][0] * 1.12, pts[0][1] * 1.12], ...pts, [0.09, pts[pts.length - 1][1]]];
      follow(way[0]); atWork(true);
      await glide(S.calm ? 0 : 420, () => {});
      await glide(1100, (t) => { const f = t * (way.length - 1), i = Math.min(way.length - 2, f | 0), [a, b] = [way[i], way[i + 1]], p = [a[0] + (b[0] - a[0]) * (f - i), a[1] + (b[1] - a[1]) * (f - i)]; path = [...way.slice(0, i + 1), p]; follow(p); });
      path = null; atWork(false); snip(way);
      const a = look, b = view(4);
      await glide(400, (t) => { look = a.map((v, i) => v + (b[i] - v) * ease(t)); rest(); });
      tell(SAY.cut); help();
      busy = false;
    }
    function cutDone() {
      const pts = path; path = null; dirty = true; atWork(false);
      if (!snip(pts)) return;
      rest();
      if (++cuts === 3) { open.hidden = false; tell(o.unfold); }
    }

    // ---------- Open: it is hers ----------
    function opened() {
      doing = 'mine';
      const mine = P.sheet(0).c;
      o.made(mine);                                                // on her board and in its parcel, before anything moves
      M.sounds.match();
      const [x, y] = toScreen([0, 0]);
      S.burst(x, y, ['✨', '❄️', '⭐'], 10);
      const small = (px) => { const [c, k] = blank(px); k.drawImage(mine, 0, 0, px, px); return c; };
      const big = 2 * HALF * look[2], el = S.actor(small(Math.round(big * Math.min(2, dpr))), big, big), to = [S.w / 2, top() + big * 0.27];
      doing = 'snow'; dirty = true;
      S.put(el, x, y, 0, 1, big / 2, big / 2);
      const pic = small(150);
      S.after(S.calm ? 100 : 1500, () => glide(1100, (t) => { const e = ease(t); S.put(el, x + (to[0] - x) * e, y + (to[1] - y) * e, e * 2.36, 1 - 0.5 * e, big / 2, big / 2); }).then(() => { busy = false; tell(LIVE.WORDS.snow.play); help(); sky = { el, big, to, r: 2.36 }; }));
      drop = (x0, y0) => {
        const c = blank(150)[0]; c.getContext('2d').drawImage(pic, 0, 0);
        const i = born++, f = { el: S.actor(c, 100, 100), x: x0, y: y0, r: i, v: 0.8 + (i * 37 % 10) / 16, s: 0.3 + (i * 53 % 10) / 28, deep: 6 + (i * 29 % 50) };
        if (i % 3) S.box.insertBefore(f.el, man);
        falling.push(f);
      };
    }
    let sky = null, drop = null, born = 0, level = 0, shown = 0, over = false;
    let falling = [];
    const ENOUGH = 12;
    function shower([x, y]) {
      M.sounds.clink();
      if (falling.length > 40) return;
      drop(x, Math.min(y, S.h * 0.5)); drop(S.w * (0.08 + born * 0.37 % 0.84), -20); drop(S.w * (0.08 + born * 0.61 % 0.84), -50);
    }
    function snow(t, dt) {
      if (sky) S.put(sky.el, ...sky.to, sky.r += S.calm ? 0 : dt * 0.3, 0.5, sky.big / 2, sky.big / 2);
      const G = ground.offsetTop;
      for (const f of falling) {
        f.y += (S.calm ? 900 : 190 * f.v) * dt; f.r += dt * f.v;
        if (f.y >= G + f.deep) { f.down = true; f.y = G + f.deep; level = Math.min(1, level + 1 / ENOUGH); f.el.classList.add('down'); S.after(1600, () => f.el.remove()); }
        S.put(f.el, f.x + (S.calm || f.down ? 0 : Math.sin(t * 1.6 + f.r) * 14), f.y, f.r, f.s, 50, 50);
      }
      falling = falling.filter((f) => !f.down);
      if (shown !== level) { shown = S.calm ? level : Math.min(level, shown + dt * 0.45); grow(); }
      if (shown === 1 && !over) {
        over = true; hush();
        o.tried();
        M.sounds.match(); man.classList.add('hello');
        S.after(S.calm ? 250 : 2000, o.end);
      }
      if (over && !S.calm && Math.random() < dt * 3) drop(Math.random() * S.w, -40);
    }
    // He comes up from the ground with the hat on: at first there is only the hat
    function grow() { box.style.setProperty('--snow', shown.toFixed(3)); man.firstChild.style.transform = `translateY(${((1 - ease(shown)) * 76.3).toFixed(2)}%)`; }
    grow();

    // ---------- Her finger ----------
    S.on(box, 'pointerdown', (e) => {
      if (busy || grab || e.target.closest('button, .fr-say')) return;
      const at = S.at(e);
      hush();
      if (doing === 'snow') { if (sky) shower(at); return; }
      try { box.setPointerCapture(e.pointerId); } catch (_) { /* a test's finger */ }
      grab = { id: e.pointerId, at, t: performance.now(), far: 0 };
      if (doing === 'cut') { path = [toPaper(at)]; nose = null; follow(path[0]); atWork(true); }
    });
    S.on(box, 'pointermove', (e) => {
      if (!grab || e.pointerId !== grab.id) return;
      const at = S.at(e), dx = at[0] - grab.at[0], dy = at[1] - grab.at[1];
      grab.far = Math.max(grab.far, Math.hypot(dx, dy)); idle = 0; dirty = true;
      if (doing === 'cut') {
        const p = toPaper(at), l = path[path.length - 1];
        if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 0.008) return;
        path.push(p); follow(p);
        if (path.length % 9 === 0) M.sounds.tick();
      } else {                                                      // the corner goes with her; to open it, any way she pulls
        const { from, to } = FOLDS[n], d = [to[0] - from[0], to[1] - from[1]], len = Math.hypot(...d) * look[2] * 0.85;
        turn = doing === 'fold' ? clamp((dx * d[0] + dy * d[1]) / Math.hypot(...d) / len, 0.001, 1) : clamp(1 - Math.hypot(dx, dy) / (S.w * 0.4), 0, 1);
      }
    });
    const up = (e) => {
      if (!grab || e.pointerId !== grab.id) return;
      const { far } = grab; grab = null; idle = 0;
      if (doing === 'cut') { cutDone(); return; }
      if (far < 9 || (doing === 'fold' ? turn > 0.25 : turn < 0.8)) finish(); else if (doing === 'fold') back(); else turn = 1;
      dirty = true;
    };
    ['pointerup', 'pointercancel'].forEach((k) => S.on(box, k, up));
    S.on(bubble, 'click', () => { if (line && !talking) tell(line); });
    S.on(open, 'click', () => {
      if (busy || grab || doing !== 'cut') return;
      hush(); open.hidden = true; nose = null; doing = 'open'; n = 2; turn = 1;
      finish();
    });

    // ---------- Go ----------
    let size = '', tw = 0, th = 0, tr = 0;
    S.run((t, dt) => {
      if (size !== `${S.w} ${S.h} ${top()}`) {                       // also when a longer line makes the bubble taller
        size = `${S.w} ${S.h} ${top()}`; dirty = true; dpr = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(1.6e6 / (S.w * S.h || 1)));
        if (!busy || !look) look = view(doing === 'cut' ? 4 : turn && doing === 'open' ? n + 1 : n);
        if (doing === 'cut' && !busy && !grab) rest();
        if (!hand.hidden) help();
      }
      moves = moves.filter((f) => f(dt));
      if (!busy && !grab && hand.hidden) {                            // the paper gives a little tug where it folds, and later the finger comes
        idle += dt;
        if (doing === 'fold' || doing === 'open') { const tug = S.calm || idle > 5 ? 0 : 0.09 * Math.max(0, Math.sin((idle - 0.9) * 3.4)); turn = doing === 'fold' ? tug : 1 - tug; dirty = true; }
        if (idle > 5 && !talking) help();
      }
      if (doing === 'snow') snow(t, dt);
      if (dirty) { dirty = false; paint(); }
      // Tisoreta: beside what she says, or with her points where the finger is
      const w = tiso.offsetWidth, home = [bubble.offsetLeft - w * 0.62, bubble.offsetTop + bubble.offsetHeight / 2, 0], [x, y, r] = nose ? [nose[0], nose[1], nose[2]] : home, q = S.calm || grab ? 1 : Math.min(1, dt * 9);
      if (!tw) { tw = home[0]; th = home[1]; }
      tw += (x - tw) * q; th += (y - th) * q; tr += Math.atan2(Math.sin(r - tr), Math.cos(r - tr)) * (S.calm ? 1 : Math.min(1, dt * 14));
      S.put(tiso, tw, th, tr, 1, w / 2, nose ? w * 0.1 : w * 0.54);
    });
    look = view(0); tell(SAY.start); help();
    return { relabel: label, stop: S.stop, now: () => ({ doing, n, cuts, busy, level: shown, toScreen }) };
  }
  window.CRAFT_FIRST = { play, paper };
})();

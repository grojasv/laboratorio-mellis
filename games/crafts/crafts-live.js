// Taller Mellis: «Cobra vida!». Her craft, cut out of her own photo (or of the drawing, with no photo), moves the way that craft moves,
// and she plays with it: «Prova-ho!». Everything happens on this page: a photo is only ever drawn on a canvas of the phone.
(() => {
  const M = window.Mellis, ART = window.CRAFT_ART, GEO = window.CRAFT_GEO;
  const L = (ca, es, en) => ({ ca, es, en });
  const W = ([ca, es, en]) => ({ ca, es, en });                  // words to read on a button: the voice never says them
  const FW = 300, FH = 400, Q = 2;                              // a photo's own measures (3:4) and how fine its cut-out is
  const PHI = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (t) => t * t * (3 - 2 * t);

  // ---------- The words ----------
  // play: what to do with it on the screen · change: one thing to change in the real one · saw: what she may see then · tiso: what happened to Tisoreta
  const WORDS = {
    fortune: {
      play: L("Tria un color: l'endevinador s'obrirà una vegada per cada lletra.", 'Elige un color: el comecocos se abrirá una vez por cada letra.', 'Pick a colour: it opens once for each letter.'),
      pick: L('Ara, toca un número!', '¡Ahora, toca un número!', 'Now tap a number!'),
      change: L('Agafa el teu de paper i juga-hi amb dos colors: un de quatre lletres i un de set.', 'Coge el tuyo de papel y juega con dos colores: uno de cuatro letras y otro de siete.', 'Take your paper one and play with two colours: one with four letters and one with five.'),
      ask: L('Quins números surten?', '¿Qué números salen?', 'Which numbers come up?'),
      saw: [['🔢', ['Uns altres', 'Otros', 'Different ones']], ['=', ['Els mateixos', 'Los mismos', 'The same ones']]],
      tiso: L('A mi, uns altres! Amb quatre lletres surten uns números, i amb set, els altres.', '¡A mí me salen otros! Con cuatro letras salen unos números, y con siete, los otros.', 'Mine were different! Four letters bring some numbers, and five bring the others.'),
    },
    lantern: {
      play: L('Passeja el fanalet pel carrer: qui hi ha a les fosques?', 'Pasea el farolillo por la calle: ¿quién hay a oscuras?', 'Walk the lantern down the street: who\'s there in the dark?'),
      change: L('Estreny un poc més el teu fanalet, que faci més panxa, i encén la llum una altra vegada.', 'Aprieta un poco más tu farolillo, para que tenga más barriga, y enciende la luz otra vez.', 'Press your lantern a bit more, so its tummy gets rounder, and light it again.'),
      ask: L('Quina llum fa ara?', '¿Cuánta luz da ahora?', 'How much light does it give now?'),
      saw: [['🔆', ['Més llum', 'Más luz', 'More light']], ['🔅', ['Menys llum', 'Menos luz', 'Less light']], ['=', ['Igual', 'Igual', 'The same']]],
      tiso: L("A mi, més llum! Les tires s'obren i la llum s'escapa.", '¡El mío da más luz! Las tiras se abren y la luz se escapa.', 'Mine gave more light! The strips open and the light gets out.'),
    },
    camel: {
      play: L('Empeny el camell i que comenci la cavalcada!', '¡Empuja al camello y que empiece la cabalgata!', 'Push the camel and start the parade!'),
      change: L('Aferra una moneda amb cinta a baix de tot del mig cercle, i empeny el teu camell.', 'Pega una moneda con celo en la parte de abajo del medio círculo, y empuja a tu camello.', 'Tape a coin at the very bottom of the half circle, and push your camel.'),
      ask: L('Com es gronxa ara?', '¿Cómo se balancea ahora?', 'How does it rock now?'),
      saw: [['🐇', ['Més ràpid', 'Más rápido', 'Faster']], ['🐢', ['Més a poc a poc', 'Más despacio', 'Slower']], ['=', ['Igual', 'Igual', 'The same']]],
      tiso: L('A mi, més ràpid! El pes de baix el torna a posar dret.', '¡El mío va más rápido! El peso de abajo lo vuelve a poner derecho.', 'Mine went faster! The weight at the bottom pulls it straight again.'),
    },
    dimoni: {
      play: L('Toca el dimoni i et dirà una glosa. O prem el micròfon i parla tu!', 'Toca al dimoni y te dirá una rima. ¡O pulsa el micrófono y habla tú!', 'Tap the dimoni for a rhyme. Or press the microphone and do the talking!'),
      change: L('Fes el tall del teu dimoni un dit més llarg, i torna a doblegar els triangles.', 'Haz el corte de tu dimoni un dedo más largo, y vuelve a doblar los triángulos.', "Make your dimoni's cut one finger longer, and fold the triangles again."),
      ask: L('Com és la boca ara?', '¿Cómo es la boca ahora?', 'What is the mouth like now?'),
      saw: [['😮', ['Més grossa', 'Más grande', 'Bigger']], ['😗', ['Més petita', 'Más pequeña', 'Smaller']], ['=', ['Igual', 'Igual', 'The same']]],
      tiso: L('A mi, més grossa! Hi cap una croqueta sencera.', '¡La mía es más grande! Le cabe una croqueta entera.', 'Mine got bigger! A whole meatball fits in.'),
      say: [
        L('Soc un dimoni pelut que menja sopa amb embut!', '¡Soy un dimoni muy peludo y como sopa con embudo!', "I'm a dimoni, hairy and proud, and I slurp my soup very loud!"),
        L("M'he menjat un bunyol calent i m'ha sortit fum per una dent!", '¡Me he comido un buñuelo caliente y me sale humo por un diente!', 'I ate a doughnut, hot and sweet, and smoke came out of both my feet!'),
        L('Bum, bum, bum, fa la ximbomba, i jo ball com una bomba!', '¡Bum, bum, bum, hace la zambomba, y yo bailo como una bomba!', 'Boom, boom, boom goes the big old drum, and I dance on the tip of my thumb!'),
        L('Si em fas pessigolles al nas, un esternut de fum tendràs!', '¡Si me haces cosquillas en la nariz, estornudo humo y soy feliz!', "Tickle my nose, one, two, three: you'll get a smoky sneeze from me!"),
        L('No tenguis por de mi, que jo només vull dormir!', '¡No tengas miedo de mí, que yo solo quiero dormir!', "Don't be scared, don't hide, don't weep: all I want to do is sleep!"),
      ],
    },
    snow: {
      play: L('Toca el cel i nevaran flocs com el teu!', '¡Toca el cielo y nevarán copos como el tuyo!', 'Tap the sky, and flakes like yours will fall!'),
      change: L("Torna a doblegar el teu floc, fes-hi un tallet nou en un plec i obre'l.", 'Vuelve a doblar tu copo, hazle un cortecito nuevo en un pliegue y ábrelo.', 'Fold your flake again, make one new snip on a fold and open it.'),
      ask: L('Quants forats nous han sortit?', '¿Cuántos agujeros nuevos han salido?', 'How many new holes came out?'),
      saw: [['🕳️', ['Un', 'Uno', 'One']], ['✨', ['Quatre', 'Cuatro', 'Four']], ['🤯', ['Més!', '¡Más!', 'More!']]],
      tiso: L('A mi, quatre! Un sol tall ha travessat tots els papers.', '¡A mí me han salido cuatro! Un solo corte ha atravesado todas las capas.', 'I got four! One snip went through all the layers.'),
    },
    star: {
      play: L("Fes girar l'estrella amb el dit i encén el cel!", '¡Haz girar la estrella con el dedo y enciende el cielo!', 'Spin the star with your finger and light up the sky!'),
      change: L("Penja la teva estrella d'un fil i bufa a una punta.", 'Cuelga tu estrella de un hilo y sopla en una punta.', 'Hang your star from a thread and blow on one point.'),
      ask: L('Què fa?', '¿Qué hace?', 'What does it do?'),
      saw: [['🌀', ['Gira', 'Gira', 'It spins']], ['↔️', ['Es gronxa', 'Se balancea', 'It swings']], ['🗿', ['No es mou', 'No se mueve', "It doesn't move"]]],
      tiso: L("A mi, gira! L'aire empeny la punta com si fos una porta.", '¡La mía gira! El aire empuja la punta como si fuera una puerta.', 'Mine spins! The air pushes the point like a door.'),
    },
    ghosts: {
      play: L('Toca els fantasmes, un per un. Buuu!', 'Toca los fantasmas, uno por uno. ¡Buuu!', 'Tap the ghosts, one by one. Boooo!'),
      change: L('Posa la garlanda dreta damunt la taula: primer ben plana, i després en ziga-zaga.', 'Pon la guirnalda de pie en la mesa: primero bien plana, y después en zigzag.', 'Stand the garland on the table: flat first, and then in a zigzag.'),
      ask: L("Quina s'aguanta dreta?", '¿Cuál se queda de pie?', 'Which one stays up?'),
      saw: [['⚡', ['La ziga-zaga', 'La del zigzag', 'The zigzag']], ['➖', ['La plana', 'La plana', 'The flat one']], ['🙃', ['Cap', 'Ninguna', 'Neither']]],
      tiso: L("A mi, la ziga-zaga! Els plecs li fan de peus.", '¡La mía, la del zigzag! Los pliegues son sus pies.', 'Mine stood up in a zigzag! The folds are its feet.'),
    },
    mummy: {
      play: L('Toca la mòmia: té pressa per anar al bany!', '¡Toca la momia: tiene prisa por ir al baño!', 'Tap the mummy: she\'s in a hurry to get to the toilet!'),
      change: L('Tomba la teva mòmia damunt la taula i bufa. Després, posa-la dreta i torna a bufar.', 'Tumba tu momia en la mesa y sopla. Después, ponla de pie y vuelve a soplar.', 'Lay your mummy on the table and blow. Then stand her up and blow again.'),
      ask: L('Quan corre més?', '¿Cuándo corre más?', 'When does she go faster?'),
      saw: [['🛞', ['Tombada', 'Tumbada', 'Lying down']], ['🧍', ['Dreta', 'De pie', 'Standing up']], ['=', ['Igual', 'Igual', 'The same']]],
      tiso: L('A mi, tombada! Els rotllos roden.', '¡La mía, tumbada! Los rollos ruedan.', 'Mine, lying down! Rolls roll.'),
    },
  };
  const COLOURS = [['#e5383b', ['vermell', 'rojo', 'red']], ['#3a86ff', ['blau', 'azul', 'blue']], ['#2a9d4e', ['verd', 'verde', 'green']], ['#ffd23f', ['groc', 'amarillo', 'yellow']],
    ['#ff8fc7', ['rosa', 'rosa', 'pink']], ['#9b5de5', ['lila', 'lila', 'purple']], ['#ff9f1c', ['taronja', 'naranja', 'orange']], ['#2b2b3a', ['negre', 'negro', 'black']]];

  // ---------- Her craft, cut out ----------
  // From the 200 × 200 of the drawings to the photo: [size, x, y]
  const place = (id) => { const [k, x, y] = ART[id].fit; return [k, FW / 2 - k * x, FH / 2 - k * y]; };
  const spot = (id, [x, y]) => { const [k, dx, dy] = place(id); return [k * x + dx, k * y + dy]; };
  const paths = {};
  const pathOf = (d) => (paths[d] ||= new Path2D(d));
  // how much room the window leaves around the shape: more where she draws the outline herself
  const room = (id) => ({ camel: 16, ghosts: 13, dimoni: 13, snow: 16 })[id] || 5;
  // paints the outline of a craft, piece by piece: fill, or a line of `width` (in the photo's measures)
  function shape(g, id, { fill, stroke, width = 0, dash } = {}) {
    const [k, dx, dy] = place(id);
    g.save();
    g.lineJoin = g.lineCap = 'round';
    for (const [d, x, y] of ART[id].parts) {
      g.save();
      g.translate(dx + k * x, dy + k * y); g.scale(k, k);
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = width / k; if (dash) g.setLineDash(dash.map((n) => n / k)); g.stroke(pathOf(d)); }
      if (fill) { g.fillStyle = fill; g.fill(pathOf(d)); }
      g.restore();
    }
    g.restore();
  }
  const sheet = (w = FW, h = FH, q = Q) => { const c = document.createElement('canvas'); c.width = Math.round(w * q); c.height = Math.round(h * q); const g = c.getContext('2d'); g.scale(q, q); return [c, g]; };
  // the photo as it lies under the window. cut: [x, y, size, turn], what she did with her finger
  function photoAt(g, img, cut) {
    const [x, y, k, r] = cut || [0, 0, 1, 0], w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, s = Math.max(FW / w, FH / h) * k;
    g.save(); g.translate(FW / 2 + x, FH / 2 + y); g.rotate(r * Math.PI / 2); g.drawImage(img, -w * s / 2, -h * s / 2, w * s, h * s); g.restore();
  }
  const picture = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const drawing = (text) => {                                     // read as the page reads it, written again as a picture needs it
    const d = document.createElement('div'); d.innerHTML = text; const s = d.querySelector('svg');
    s.setAttribute('width', 800); s.setAttribute('height', 800);
    return picture(`data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(s))}`);
  };
  // White paper on a dark table: the holes of a snowflake come out too. When there is little contrast, nothing is taken away.
  function onlyPaper(c) {
    const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), p = d.data, hist = new Array(256).fill(0), light = (i) => (p[i] * 3 + p[i + 1] * 6 + p[i + 2]) / 10 | 0;
    let n = 0, sum = 0;
    for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200) { hist[light(i)]++; n++; sum += light(i); }
    let best = 0, at = 0, w = 0, s = 0, lo = 0, hi = 255;
    for (let t = 0; t < 255; t++) { w += hist[t]; s += t * hist[t]; if (!w || w === n) continue; const a = s / w, b = (sum - s) / (n - w), v = w * (n - w) * (b - a) ** 2; if (v > best) { best = v; at = t; lo = a; hi = b; } }
    const paper = hist.slice(at + 1).reduce((a, b) => a + b, 0) / (n || 1);
    if (hi - lo < 60 || paper < 0.25 || paper > 0.92) return;
    for (let i = 0; i < p.length; i += 4) p[i + 3] = Math.min(p[i + 3], clamp((light(i) - at + 14) * 9, 0, 255));
    g.putImageData(d, 0, 0);
  }
  // → { tex: only the craft, card: the same with the white edge of a sticker }
  async function cutOut(id, src, cut) {
    const [tex, g] = sheet(), [card, h] = sheet();
    if (src) {
      const img = typeof src === 'string' ? await picture(src) : src;
      shape(g, id, { fill: '#fff', stroke: '#fff', width: room(id) });
      g.globalCompositeOperation = 'source-in';
      photoAt(g, img, cut);
      if (id === 'snow') onlyPaper(tex);
    } else {
      const [k, x, y] = place(id);
      g.drawImage(await drawing(ART[id].front()), x, y, 200 * k, 200 * k);
    }
    h.shadowColor = 'rgba(20, 20, 50, .35)'; h.shadowBlur = 8 * Q; h.shadowOffsetY = 3 * Q;
    if (id === 'snow') { h.drawImage(tex, 0, 0, FW, FH); return { tex, card }; }
    const [edge, e] = sheet();
    shape(e, id, { fill: '#fff', stroke: '#fff', width: (src ? room(id) : 5) + 10 });
    h.drawImage(edge, 0, 0, FW, FH);
    h.shadowColor = 'transparent';
    h.drawImage(tex, 0, 0, FW, FH);
    return { tex, card };
  }

  // ---------- The stage ----------
  // The page moves elements that never change size: only transforms, so an ordinary phone keeps up.
  function theatre(home, o) {
    const box = document.createElement('div'); box.className = 'lv-own'; home.append(box);
    const S = { box, w: 0, h: 0, off: [], calm: M.calm };
    const size = () => { S.w = box.clientWidth; S.h = box.clientHeight; };
    size();
    const ro = window.ResizeObserver ? new ResizeObserver(size) : null;
    if (ro) ro.observe(box);
    S.on = (el, type, fn) => { el.addEventListener(type, fn); S.off.push(() => el.removeEventListener(type, fn)); };
    S.after = (ms, fn) => { const t = setTimeout(() => { if (!S.gone) fn(); }, ms); S.off.push(() => clearTimeout(t)); };
    S.add = (el, cls = '') => { if (cls) el.className = cls; box.append(el); return el; };
    S.html = (html, cls) => { const d = document.createElement('div'); d.innerHTML = html; return S.add(d, cls); };
    S.actor = (canvas, w = FW, h = FH) => { canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; return S.add(canvas, 'lv-a'); };
    // the point (px, py) of the actor goes to (x, y) of the stage, turned r and at size s
    S.put = (el, x, y, r = 0, s = 1, px = FW / 2, py = FH / 2, sx = s) => { el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(4)}rad) scale(${sx.toFixed(4)}, ${s.toFixed(4)}) translate(${-px}px, ${-py}px)`; };
    // a little thing that flies out and goes away
    S.bit = (what, x, y, { dx = 0, dy = -60, ms = 900, size = 26 } = {}) => {
      if (S.calm) return;
      const e = S.html(what, 'lv-bit');
      e.style.fontSize = `${size}px`;
      const a = e.animate([{ transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(.3)`, opacity: 1 }, { transform: `translate(${x + dx * 0.7}px, ${y + dy}px) translate(-50%, -50%) scale(1.1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${x + dx}px, ${y + dy * 0.2 + 40}px) translate(-50%, -50%) scale(.8)`, opacity: 0 }], { duration: ms, easing: 'ease-out' });
      a.onfinish = () => e.remove();
    };
    S.burst = (x, y, list, n = 6) => { for (let i = 0; i < n; i++) { const a = i / n * PHI; S.bit(list[i % list.length], x, y, { dx: Math.cos(a) * 90, dy: Math.sin(a) * 60 - 50 }); } };
    S.at = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let raf = 0, last = 0, t = 0;
    S.run = (fn) => {
      const step = (now) => { if (S.gone) return; const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; t += dt; fn(t, dt); raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    S.stop = () => { S.gone = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); S.off.forEach((f) => f()); box.remove(); };
    S.say = o.say;
    // what she had to do is done (once)
    S.tried = () => { if (!S.done) { S.done = true; o.tried(); } };
    return S;
  }
  // the photo's triangle s (in its own measures) painted on the triangle d
  function tri(g, img, s, d) {
    const [[x0, y0], [x1, y1], [x2, y2]] = s, [[u0, v0], [u1, v1], [u2, v2]] = d, D = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    const a = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / D, c = ((u2 - u0) * (x1 - x0) - (u1 - u0) * (x2 - x0)) / D;
    const b = ((v1 - v0) * (y2 - y0) - (v2 - v0) * (y1 - y0)) / D, e = ((v2 - v0) * (x1 - x0) - (v1 - v0) * (x2 - x0)) / D;
    const mx = (u0 + u1 + u2) / 3, my = (v0 + v1 + v2) / 3, grow = ([x, y]) => { const l = Math.hypot(x - mx, y - my) || 1; return [x + (x - mx) / l * 0.7, y + (y - my) / l * 0.7]; };
    g.save(); g.beginPath(); d.map(grow).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
    g.transform(a, b, c, e, u0 - a * x0 - c * y0, v0 - b * x0 - e * y0); g.drawImage(img, 0, 0, FW, FH); g.restore();
  }
  const poly = (g, pts, fill, line = 0, ink = '#3a3a5c') => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.lineWidth = line; g.strokeStyle = ink; g.lineJoin = 'round'; g.stroke(); } };

  // backgrounds: 400 wide, the ground at 300 of 360, painted once
  const scene = (sky1, sky2, body) => `<svg viewBox="0 0 400 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="lv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient></defs><rect x="-400" y="-600" width="1200" height="960" fill="url(#lv-sky)"/>${body}</svg>`;
  const dots = (n, w, h, fill = '#fff') => Array.from({ length: n }, (_, i) => `<circle cx="${(i * 97 + 31) % w}" cy="${(i * 53 + 17) % h}" r="${1 + i % 3 * 0.6}" fill="${fill}" opacity="${0.5 + i % 2 * 0.4}"/>`).join('');
  const HOUSES = [[0, 70, 130, '#c96f4a'], [70, 62, 160, '#d9a05b'], [132, 74, 118, '#b8574e'], [206, 60, 150, '#cf8a55'], [266, 72, 126, '#a9654f'], [338, 62, 155, '#d3925f']];
  const street = (lit) => HOUSES.map(([x, w, h, c], i) => `<rect x="${x}" y="${300 - h}" width="${w}" height="${h}" fill="${c}"/><path d="M${x - 4} ${300 - h} L${x + w / 2} ${274 - h} L${x + w + 4} ${300 - h} Z" fill="#7d3f36"/>
    ${[0, 1].map((k) => `<rect x="${x + 12 + k * (w / 2 - 4)}" y="${318 - h}" width="15" height="20" rx="7" fill="${lit ? '#ffe08a' : '#5b3b46'}"/>`).join('')}<path d="M${x + w / 2 - 9} 300 V${276 - i % 2 * 4} a9 9 0 0 1 18 0 V300 Z" fill="#5a3527"/>`).join('');
  const floor = (fill, line) => `<rect x="-400" y="300" width="1200" height="60" fill="${fill}"/><path d="M-400 300 H800" stroke="${line}" stroke-width="3"/>`;
  const GROUND = 300 / 360;
  // y of the ground on this stage: the picture is anchored to the bottom and covers it
  const ground = (S) => S.h - Math.max(S.w / 400, S.h / 360) * 360 * (1 - GROUND);

  // ---------- What each craft does ----------
  const PLAY = {
    // it rolls on the table without slipping, like the real one, and a push starts the parade
    async camel(S, { card }) {
      S.html(`<div>${scene('#1d2560', '#e58c6a', dots(26, 400, 130) + street(true) + floor('#c9a06a', '#8a6236'))}</div><div>${scene('#1d2560', '#e58c6a', dots(26, 400, 130) + street(true) + floor('#c9a06a', '#8a6236'))}</div>`, 'lv-bg lv-two');
      const bg = S.box.lastElementChild, [px, py] = spot('camel', ART.camel.pivot), R = ART.camel.radius * place('camel')[0];
      const others = [];
      for (const i of [1, 2]) { const [c, g] = sheet(FW, FH, 1.2); const [k, x, y] = place('camel'); g.drawImage(await drawing(ART.camel.other(i)), x, y, 200 * k, 200 * k); if (S.gone) return {}; others.push(S.actor(c)); }
      const me = S.actor(card);
      let th = 0, w = 1.6, speed = 1, pushes = 0, parade = 0, walk = 0;
      S.on(S.box, 'pointerdown', (e) => {
        const [x, y] = S.at(e);
        w += (x < S.w / 2 ? 1 : -1) * 2.6; pushes++;
        M.sounds.boing();
        for (let i = 0; i < 3; i++) S.bit(['🍬', '🍭', '🍫'][i], x, y, { dx: (i - 1) * 90, dy: -120 - i * 14, ms: 1200 });
        if (pushes === 4) { M.sounds.match(); S.tried(); }
      });
      S.run((t, dt) => {
        const on = pushes >= 4 ? 1 : 0;
        parade += (on - parade) * Math.min(1, dt * 1.6);
        w += (-Math.sin(th) * 22 * speed * speed - w * 0.9) * dt; th = clamp(th + w * dt, -0.55, 0.55);
        if (on && !S.calm && Math.abs(w) < 0.5 && Math.abs(th) < 0.02) w += 1.4;
        const big = Math.min(S.w * 0.86 / FW, S.h * 0.8 / FH), u = big * (1 - 0.38 * parade), G = ground(S) + S.h * 0.05, X = S.w / 2;
        S.put(me, X + R * u * th, G - R * u, th, u, px, py);
        others.forEach((c, i) => { const s = u * 0.82, a = S.calm ? 0 : 0.13 * Math.sin(t * 3 + i * 2), dir = i ? 1 : -1; S.put(c, X + dir * (S.w * 0.36 + (1 - ease(parade)) * S.w) + R * s * a, G - R * s - S.h * 0.05, a, s, px, py); });
        if (!S.calm) { walk = (walk + dt * 26 * parade) % (S.w || 1); bg.style.transform = `translateX(${-walk.toFixed(1)}px)`; }
      });
      return { act: (i) => { speed = [1.6, 0.6, 1][i]; w += 4; } };
    },

    // the dark street: the lantern hangs from her finger and shows who is there
    async lantern(S, { card }) {
      S.html(scene('#151a45', '#2d2f66', dots(30, 400, 140) + street(false) + floor('#5a5570', '#3a3650')), 'lv-bg');
      const WHO = [['🐈', 0.14, 0.44], ['🦉', 0.6, 0.27], ['🐕', 0.86, 0.8], ['🐭', 0.3, 0.86], ['🐪', 0.62, 0.68]];
      const things = WHO.map(([e, x, y]) => { const el = S.html(`<span>${e}</span>`, 'lv-thing'); el.style.left = `${x * 100}%`; el.style.top = `${y * 100}%`; return { el, x, y, near: 0 }; });
      const dark = S.html('', 'lv-dark'), eyes = things.map((q) => { const el = S.html('<i></i><i></i>', 'lv-eyes'); el.style.left = `${q.x * 100}%`; el.style.top = `${q.y * 100}%`; return el; });
      const glow = S.html('', 'lv-glow'), me = S.actor(card), [px, py] = spot('lantern', [100, 27]), hand = S.html('👆', 'lv-hint');
      let x = S.w * 0.5, y = S.h * 0.2, gx = x, gy = y, a = 0.25, w = 0, light = 1, found = 0, tl = 1;
      const go = (e) => { [gx, gy] = S.at(e); gy = clamp(gy, 0, S.h * 0.72); gx = clamp(gx, S.w * 0.04, S.w * 0.96); hand.hidden = true; };
      let down = false;
      S.on(S.box, 'pointerdown', (e) => { down = true; try { S.box.setPointerCapture(e.pointerId); } catch (_) { /* a test's finger */ } go(e); });
      S.on(S.box, 'pointermove', (e) => { if (down) go(e); });
      ['pointerup', 'pointercancel'].forEach((n) => S.on(S.box, n, () => { down = false; }));
      S.run((t, dt) => {
        const ox = x; x += (gx - x) * Math.min(1, dt * 9); y += (gy - y) * Math.min(1, dt * 9);
        const push = (x - ox) / (dt || 1) / (S.w || 1);
        w += (-a * 40 - w * 2.4 - push * 9) * dt; a = clamp(a + w * dt, -0.7, 0.7);
        light += (tl - light) * Math.min(1, dt * 3);
        const u = Math.min(S.h * 0.42 / 330, S.w * 0.5 / 210), len = 195 * u, cx = x - Math.sin(a) * len, cy = y + Math.cos(a) * len, r = Math.min(S.w, S.h) * 0.36 * light;
        S.put(me, x, y, a, u, px, py);
        const breathe = S.calm ? 1 : 1 + 0.03 * Math.sin(t * 5) + 0.02 * Math.sin(t * 8.3);
        dark.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) scale(${(r * breathe / 100).toFixed(3)})`;
        glow.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) scale(${(r * breathe / 130).toFixed(3)})`;
        things.forEach((q, i) => {
          if (q.seen) return;
          q.near = Math.hypot(q.x * S.w - cx, q.y * S.h - cy) < r * 0.72 ? q.near + dt : 0;
          if (q.near < 0.25) return;
          q.seen = true; found++; eyes[i].hidden = true; q.el.classList.add('seen');
          M.sounds.pop(); S.burst(q.x * S.w, q.y * S.h, ['✨'], 5);
          if (found === things.length) S.after(500, () => { M.sounds.match(); S.tried(); });
        });
      });
      return { act: (i) => { tl = [1.7, 0.65, 1][i]; } };
    },

    // it opens and shuts with her own four colours: one letter, one time
    async fortune(S, { tex }) {
      S.html(scene('#5b3fa8', '#b87ad9', `${dots(40, 400, 300, '#ffe9a8')}<ellipse cx="200" cy="330" rx="190" ry="40" fill="#3c2a78"/>`), 'lv-bg');
      const [c, g] = sheet(300, 300), me = S.actor(c, 300, 300), big = S.html('', 'lv-letter'), ui = S.html('', 'lv-ui');
      const { teller, cam, facing } = GEO, mid = [FW / 2, FH / 2], h = 72 * place('fortune')[0];
      const corner = [[1, -1], [1, 1], [-1, 1], [-1, -1]].map(([x, y]) => [mid[0] + x * h, mid[1] + y * h]), side = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([x, y]) => [mid[0] + x * h, mid[1] + y * h]);
      let wide = 0.02, way = 0, busy = false, bob = 0, idle = true;
      function paint() {
        const see = cam(92, 172), m = teller({ wide, way }), P = (p) => { const q = see(p); return [q[0] + 50, q[1]]; }, O = P([0, 0, 0]), T = m.T.map(P), Pm = m.P.map(P), F = m.F.map(P);
        g.clearRect(0, 0, 300, 300);
        const pocket = (i) => { const j = (i + 1) % 4; [[[T[i], Pm[i], F[i]], [corner[i], side[i], mid]], [[T[i], F[i], Pm[j]], [corner[i], mid, side[j]]]].forEach(([d, s]) => { if (facing(...d)) { poly(g, d, '#fff', 3); tri(g, tex, s, d); poly(g, d, null, 1.6); } }); };
        const inside = (i) => { const j = (i + 1) % 4; [[[O, Pm[i], T[i]], 2 * i + 1], [[O, T[i], Pm[j]], 2 * i + 2]].forEach(([d, n]) => {
          poly(g, d, '#fff', 1.6);
          const area = Math.abs((d[1][0] - d[0][0]) * (d[2][1] - d[0][1]) - (d[1][1] - d[0][1]) * (d[2][0] - d[0][0]));
          if (facing(...d) && area > 1900) { g.fillStyle = '#3a3a5c'; g.font = '700 26px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText(n, (d[0][0] + d[1][0] + d[2][0]) / 3, (d[0][1] + d[1][1] + d[2][1]) / 3 + 9); }
        }); };
        [1, 0].forEach(pocket); [1, 0].forEach(inside); [2, 3].forEach(inside); [2, 3].forEach(pocket);
      }
      const move = (to, ms) => new Promise((ok) => { const from = wide, t0 = performance.now(); const f = (now) => { if (S.gone) return; const k = Math.min(1, (now - t0) / ms); wide = from + (to - from) * ease(k); paint(); if (k < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
      const wait = (ms) => new Promise((ok) => S.after(ms, ok));
      function colours() {
        big.textContent = ''; idle = true;
        ui.innerHTML = `<div class="lv-colours">${COLOURS.map(([hex, w], i) => `<button data-c="${i}"><i style="background:${hex}"></i>${M.t(W(w))}</button>`).join('')}</div>`;
      }
      async function spell(i) {
        const word = M.t(W(COLOURS[i][1])).toUpperCase();
        busy = true; idle = false; ui.innerHTML = '';
        await move(0.02, 200);
        for (let n = 0; n < word.length; n++) {
          way = n % 2; big.innerHTML = `${[...word].map((l, k) => `<span${k === n ? ' class="on"' : k > n ? ' class="to"' : ''}>${l}</span>`).join('')}`;
          M.sounds.pop();
          await move(0.6, 260); await wait(160);
          if (n < word.length - 1) await move(0.02, 220);
        }
        // with an odd number of letters it stops open one way and with an even one the other: four numbers each time, as in the paper one
        const four = word.length % 2 ? [2, 3, 6, 7] : [1, 4, 5, 8];
        S.say(WORDS.fortune.pick);
        ui.innerHTML = `<div class="lv-nums">${four.map((n) => `<button data-n="${n}">${n}</button>`).join('')}</div>`;
        busy = false;
      }
      S.on(ui, 'click', (e) => {
        const c1 = e.target.closest('[data-c]'), n = e.target.closest('[data-n]'), again = e.target.closest('[data-again]');
        if (busy) return;
        if (c1) spell(+c1.dataset.c);
        else if (again) { M.sounds.pop(); S.say(WORDS.fortune.play); colours(); }
        else if (n) {
          M.sounds.flip();
          const list = S.wishes, wish = list[(Math.random() * list.length) | 0];
          big.textContent = '';
          ui.innerHTML = `<div class="lv-wish"><b>${n.dataset.n}</b><p>${M.t(wish)}</p><button data-again="1" aria-label="again">🔁</button></div>`;
          M.speak(M.spoken(M.t(wish)), M.lang);
          S.burst(S.w / 2, S.h * 0.4, ['✨', '🔮', '⭐'], 6);
          S.after(900, S.tried);
        }
      });
      paint(); colours();
      S.relabel = () => { if (ui.querySelector('.lv-colours')) colours(); };
      S.run((t) => { if (idle && !S.calm) { wide = 0.2 + 0.18 * Math.sin(t * 2.4); paint(); } bob = S.calm ? 0 : Math.sin(t * 2) * 5; const top = big.textContent ? big.offsetHeight : 0, room = S.h - ui.offsetHeight - 8 - top, u = Math.min(S.w * 0.95 / 250, room / 215); S.put(me, S.w / 2, top + room / 2 + bob + 10, 0, u, 150, 158); });
      return { act: () => { if (!busy) colours(); } };
    },

    // the mouth of the folded page: with her voice, or with its own rhymes
    async dimoni(S, { tex }) {
      S.html(scene('#2a1140', '#c4472f', `${dots(24, 400, 160, '#ffd28a')}<path d="M-400 300 L-60 236 L60 286 L170 220 L300 284 L420 232 L800 300 Z" fill="#3b1a3d"/>${floor('#2b1330', '#1d0c22')}
        ${[118, 282].map((x) => `<path d="M${x - 26} 306 h52 M${x - 20} 298 l40 14 M${x + 20} 298 l-40 14" stroke="#7a4a2a" stroke-width="8" stroke-linecap="round"/><path d="M${x} 236 q26 30 14 58 h-28 q-14 -30 14 -58 Z" fill="#ff9f1c"/><path d="M${x} 262 q12 16 6 32 h-12 q-6 -16 6 -32 Z" fill="#ffe08a"/>`).join('')}`), 'lv-bg');
      const [c, g] = sheet(), me = S.actor(c), mic = S.html('<button class="lv-mic" aria-label="microphone">🎙️</button>', 'lv-ui'), { mouth, demon } = GEO, [kf, ox, oy] = place('dimoni'), K6 = 6 * kf;
      const X = 100 * kf + ox, Y = (11 + demon.LIP * 6) * kf + oy, tilt = 0.22;                    // the cut, on the fold, in the photo
      let open = 0.1, want = 0.1, talking = 0, s = demon.CUT, ts = s, turnNo = 0, heard = 0, said = 0, stream = null, ac = null, ear = null, buf = null, jump = 0;
      const wave = () => 0.25 + 0.75 * Math.abs(Math.sin(performance.now() / 95) * Math.sin(performance.now() / 233 + 1));
      function paint() {
        const half = (86 - 44 * open) * Math.PI / 180, h = demon.RISE * s / demon.CUT, m = mouth(half, s, h), sx = Math.sin(half);
        const see = ([x, y, z]) => [X + K6 * x, Y - K6 * (z * Math.cos(tilt) - y * Math.sin(tilt))], page = (u, v, d) => see([d * u * sx, u * Math.cos(half), demon.LIP - v]), from = (u, v, d) => [X + d * u * K6, Y + (v - demon.LIP) * K6];
        const side = (d) => { const s3 = [[0, 0], [12, 0], [0, 32]]; return [s3.map(([u, v]) => from(u, v, d)), s3.map(([u, v]) => page(u, v, d))]; };
        g.clearRect(0, 0, FW, FH);
        [-1, 1].forEach((d) => { poly(g, demon.CUTLINE.map(([u, v]) => page(u, v, d)), '#fff', 13, '#fff'); });
        [-1, 1].forEach((d) => { // the whole side in one piece: the triangle is taken beyond the edges of the photo
          const [a, b] = side(d), far = (q) => [q[0], [q[0][0] + (q[1][0] - q[0][0]) * 2.2, q[0][1] + (q[1][1] - q[0][1]) * 2.2], [q[0][0] + (q[2][0] - q[0][0]) * 2.2, q[0][1] + (q[2][1] - q[0][1]) * 2.2]];
          tri(g, tex, far(a), far(b));
        });
        const A = page(0, demon.LIP - h, 1), B = page(0, demon.LIP + h, 1), up = see(m.up), dn = see(m.down), E = [-1, 1].map((d) => page(s, demon.LIP, d));
        poly(g, [A, E[1], B, E[0]], '#4a0f2b', 2);
        const tongue = open > 0.3 ? 1 : 0;
        if (tongue) { g.save(); g.beginPath(); [A, E[1], B, E[0]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.clip(); g.fillStyle = '#ff6f91'; g.beginPath(); g.ellipse(X, B[1] - 6, K6 * s * 0.42, K6 * h * 0.5, 0, 0, PHI); g.fill(); g.restore(); }
        [-1, 1].forEach((d, i) => {
          const e0 = from(s, demon.LIP, d), o0 = from(0, demon.LIP, d);
          poly(g, [A, E[i], up], '#fff'); tri(g, tex, [from(0, demon.LIP - h, d), e0, o0], [A, E[i], up]); poly(g, [A, E[i], up], null, 1.5);
          poly(g, [B, E[i], dn], '#fff'); tri(g, tex, [from(0, demon.LIP + h, d), e0, o0], [B, E[i], dn]); g.save(); poly(g, [B, E[i], dn], 'rgba(40, 0, 30, .16)', 1.5); g.restore();
        });
      }
      function rhyme() {
        const line = WORDS.dimoni.say[turnNo++ % WORDS.dimoni.say.length], t0 = performance.now();
        talking = 1; said++; jump = 1;
        let over = false;
        const end = () => { if (!over && !S.gone) { over = true; talking = 0; if (said >= 2) S.tried(); } };
        S.after(2500 + M.t(line).length * 95, end);                   // a phone whose voice never says it has finished
        S.say(line, () => { const left = 1700 - (performance.now() - t0); if (left > 0) S.after(left, end); else end(); });
      }
      async function listen() {
        if (stream) { hush(); return; }
        M.hush(); talking = 0;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
          if (S.gone) { hush(); return; }
          ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') await ac.resume();
          ear = ac.createAnalyser(); ear.fftSize = 512; buf = new Float32Array(512); ac.createMediaStreamSource(stream).connect(ear);
          M.music.duck(true); mic.firstChild.classList.add('on');
        } catch (e) { hush(); rhyme(); }                              // no microphone: it does the talking
      }
      function hush() {                                               // nothing is recorded: only how loud it is, while the button is on
        if (stream) { stream.getTracks().forEach((t) => t.stop()); M.music.duck(false); }
        if (ac) ac.close().catch(() => {});
        stream = ac = ear = null; mic.firstChild.classList.remove('on');
      }
      S.off.push(hush);
      S.on(document, 'visibilitychange', () => { if (document.hidden) hush(); });
      S.on(mic.firstChild, 'click', (e) => { e.stopPropagation(); listen(); });
      S.on(S.box, 'click', () => { if (stream) hush(); if (!talking) rhyme(); });
      S.run((t, dt) => {
        if (ear) { ear.getFloatTimeDomainData(buf); const loud = Math.sqrt(buf.reduce((a, v) => a + v * v, 0) / buf.length); want = clamp((loud - 0.012) * 9, 0, 1); if (want > 0.15) heard += dt; if (heard > 1.6) S.tried(); }
        else want = talking ? wave() : S.calm ? 0.12 : 0.12 + 0.06 * Math.sin(t * 2);
        open += (want - open) * Math.min(1, dt * 18); s += (ts - s) * Math.min(1, dt * 4); jump = Math.max(0, jump - dt * 1.6);
        paint();
        const u = Math.min(S.w * 0.96 / 270, S.h * 0.94 / 375), side = S.w > S.h * 1.25;
        S.put(me, S.w / 2, S.h * (side ? 0.5 : 0.47) - Math.sin(jump * Math.PI) * 26, S.calm ? 0 : Math.sin(t * 1.7) * 0.03 + (talking ? Math.sin(t * 11) * 0.03 : 0), u);
      });
      return { act: (i) => { ts = [5.6, 2.8, demon.CUT][i]; talking = 1; jump = 1; S.after(2600, () => { talking = 0; }); } };
    },

    // each tap of the sky lets one of her flakes go
    async snow(S, { tex }) {
      S.html(scene('#27408b', '#a9c9f5', `${dots(16, 400, 120)}<path d="M-400 300 L-40 200 L60 270 L150 180 L280 276 L380 210 L800 300 Z" fill="#6f93cf"/>${floor('#f4f9ff', '#d5e4f7')}`), 'lv-bg');
      const man = S.html('<svg viewBox="0 0 120 170"><circle cx="60" cy="126" r="42" fill="#fff" stroke="#3a3a5c" stroke-width="4"/><circle cx="60" cy="62" r="30" fill="#fff" stroke="#3a3a5c" stroke-width="4"/><path d="M36 38 h48 M44 38 V14 h32 V38" fill="#3a3a5c" stroke="#3a3a5c" stroke-width="6" stroke-linejoin="round"/><circle cx="50" cy="58" r="4" fill="#3a3a5c"/><circle cx="70" cy="58" r="4" fill="#3a3a5c"/><path d="M60 64 l22 6 l-22 5 Z" fill="#ff9f1c"/><path d="M48 78 q12 9 24 0" fill="none" stroke="#3a3a5c" stroke-width="4" stroke-linecap="round"/><path d="M20 112 L-6 92 M100 112 L126 92" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round"/></svg>', 'lv-man');
      const me = S.actor(sheet()[0]), mine = me.getContext('2d'), falling = [];
      let born = 0, grow = 0, holes = 0;
      const whole = () => { mine.clearRect(0, 0, FW, FH); mine.save(); mine.shadowColor = 'rgba(10, 20, 70, .45)'; mine.shadowBlur = 10; mine.drawImage(tex, 0, 0, FW, FH); mine.restore(); if (!holes) return; const r = 92 * place('snow')[0]; mine.save(); mine.globalCompositeOperation = 'destination-out'; for (let i = 0; i < holes; i++) { const a = i / holes * PHI + Math.PI / 4, x = FW / 2 + Math.cos(a) * r * 0.36, y = FH / 2 + Math.sin(a) * r * 0.36; mine.beginPath(); mine.moveTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20); mine.lineTo(x - Math.sin(a) * 11, y + Math.cos(a) * 11); mine.lineTo(x - Math.cos(a) * 16, y - Math.sin(a) * 16); mine.lineTo(x + Math.sin(a) * 11, y - Math.cos(a) * 11); mine.fill(); } mine.restore(); };
      whole();
      const drop = (x, y) => {
        const c = document.createElement('canvas'); c.width = c.height = 150; c.getContext('2d').drawImage(tex, 0, 50 * Q, FW * Q, FW * Q, 0, 0, 150, 150);
        const el = S.actor(c, 100, 100); falling.push({ el, x, y, r: born, v: 0.7 + (born * 37 % 10) / 14, s: 0.5 + (born * 53 % 10) / 22 });
        if (falling.length > 18) falling.shift().el.remove();
        born++; M.sounds.clink();
        if (born === 8) S.after(900, () => { grow = Math.max(grow, 0.01); M.sounds.match(); S.tried(); });
      };
      S.on(S.box, 'pointerdown', (e) => { const [x, y] = S.at(e); drop(x, y); });
      S.run((t, dt) => {
        const G = ground(S), u = Math.min(S.w * 0.62 / 280, S.h * 0.5 / 280);
        if (grow) grow = Math.min(1, grow + dt * 1.4);
        S.put(me, S.w / 2, S.h * 0.32, S.calm ? 0 : t * 0.35, u);
        man.style.transform = `translate(-50%, 0) scale(${ease(grow).toFixed(3)})`;
        falling.forEach((q, i) => { const end = G + 8 + (i % 3) * 9; if (q.y < end) { q.y += (S.calm ? 400 : 85 * q.v) * dt; q.r += dt * q.v; } S.put(q.el, q.x + (q.y < end && !S.calm ? Math.sin(t * 1.6 + i) * 14 : 0), Math.min(q.y, end), q.r, q.s, 50, 50, q.s); if (q.y >= end) q.el.style.opacity = 0.9; });
      });
      return { act: (i) => { holes = [1, 4, 12][i]; whole(); for (let k = 0; k < 4; k++) S.after(k * 160, () => drop(S.w * (0.2 + 0.2 * k), 10)); } };
    },

    // two of them, crossed as in the real one, turning in 3D
    async star(S, { card }) {
      S.html(scene('#0f1440', '#4b3b8f', floor('#2a2560', '#1b1846')), 'lv-bg');
      const sky = S.html(Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37 + 8) % 92 + 4}%;top:${(i * 23 + 5) % 62 + 4}%">⭐</i>`).join(''), 'lv-sky');
      const box = S.html('<div class="lv-turn"></div>', 'lv-3d'), turn = box.firstChild, two = document.createElement('canvas');
      two.width = card.width; two.height = card.height; two.getContext('2d').drawImage(card, 0, 0); turn.append(card, two);
      card.className = 'lv-p'; two.className = 'lv-p x';
      let a = 0.5, w = 1.2, down = false, lastX = 0, sum = 0, lit = 0, swing = 0, stuck = false;
      S.on(S.box, 'pointerdown', (e) => { down = true; lastX = S.at(e)[0]; try { S.box.setPointerCapture(e.pointerId); } catch (_) { /* a test's finger */ } });
      S.on(S.box, 'pointermove', (e) => { if (!down) return; const x = S.at(e)[0]; w = clamp(w + (x - lastX) * 0.09, -14, 14); lastX = x; stuck = false; });
      ['pointerup', 'pointercancel'].forEach((n) => S.on(S.box, n, () => { down = false; }));
      S.run((t, dt) => {
        w *= 1 - dt * 0.35; if (stuck) w = 0; if (Math.abs(w) < 0.5 && !S.calm && !stuck) w = 0.5 * (Math.sign(w) || 1);
        a += w * dt; if (Math.abs(w) > 1.6) sum += Math.abs(w) * dt;
        const n = Math.min(14, Math.floor(sum / 2.4));
        while (lit < n) { sky.children[lit].className = 'on'; lit++; M.sounds.clink(); if (lit === 14) { M.sounds.match(); S.burst(S.w / 2, S.h * 0.45, ['⭐', '✨'], 8); S.tried(); } }
        const u = Math.min(S.w * 0.9 / 290, S.h * 0.86 / 300);
        box.style.transform = `translate(${S.w / 2}px, ${S.h * 0.47}px) rotate(${(swing ? Math.sin(t * 2.2) * 0.25 : 0).toFixed(3)}rad) scale(${u.toFixed(3)})`;
        turn.style.transform = `rotateX(-10deg) rotateY(${a.toFixed(3)}rad)`;
      });
      return { act: (i) => { swing = i === 1; stuck = i === 2; w = i === 0 ? 13 : 0; if (i === 0) stuck = false; } };
    },

    // hand in hand, and each one can fly off for a fright
    async ghosts(S, { card }) {
      S.html(scene('#1a1038', '#5b3a86', `<circle cx="320" cy="60" r="34" fill="#ffe9a8"/>${dots(24, 400, 180)}<path d="M40 300 V210 l30 -34 l30 34 V300 Z M64 300 v-30 h14 v30 M280 300 v-70 h16 v-22 h16 v22 h40 v70 Z" fill="#120a28"/>${floor('#241640', '#120a28')}`), 'lv-bg');
      const [k, dx] = place('ghosts'), four = [0, 1, 2, 3].map((i) => { const x0 = dx + k * (10 + i * 45) - 5, w = 45 * k + 10, [c, g] = sheet(w, FH); g.drawImage(card, -x0, 0, FW, FH); return { el: S.actor(c, w, FH), x: x0 + w / 2, w, fly: 0, met: false }; });
      let dance = 0, zig = -1;
      S.on(S.box, 'pointerdown', (e) => {
        const [x] = S.at(e), u = Math.min(S.w * 0.98 / FW, S.h * 0.9 / 170), i = clamp(Math.floor((x - S.w / 2 + 140 * u) / (70 * u)), 0, 3), q = four[i];
        if (q.fly) return;
        q.fly = 0.001; q.met = true; M.sounds.whoosh(); S.after(500, () => M.sounds.giggle()); S.bit(`<b class="lv-boo">BUUU!</b>`, x, S.h * 0.3, { dy: -40, ms: 1300 });
        if (four.every((z) => z.met) && !dance) S.after(1500, () => { dance = 1; M.sounds.match(); S.burst(S.w / 2, S.h * 0.4, ['🦇', '🕸️', '🎃'], 6); S.tried(); });
      });
      S.run((t, dt) => {
        const u = Math.min(S.w * 0.98 / FW, S.h * 0.9 / 170), c = S.h * 0.55;
        four.forEach((q, i) => {
          if (q.fly) { q.fly += dt / 1.7; if (q.fly >= 1) q.fly = 0; }
          const f = q.fly, away = f ? Math.sin(f * Math.PI) : 0, z = zig === 0 ? (i % 2 ? 1 : -1) * 0.1 : 0, move = S.calm ? 0 : 1;
          const y = c + move * Math.sin(t * (dance ? 5 : 2) + i * 0.8) * (dance ? 20 : 9) - away * S.h * 0.32, x = S.w / 2 + (q.x - FW / 2) * u + (f ? Math.sin(f * PHI) * S.w * 0.25 : 0);
          S.put(q.el, x, y, (zig === 1 ? 0.5 * Math.min(1, dt * 60) : 0) + move * Math.sin(t * 2 + i) * 0.05 + (f ? f * PHI : 0), u * (1 + away * 0.45), q.w / 2, FH / 2, u * (1 + away * 0.45) * (1 - Math.abs(z)));
        });
      });
      return { act: (i) => { zig = i; dance = i === 0 ? 1 : 0; M.sounds[i === 0 ? 'boing' : 'raspberry'](); } };
    },

    // in a hurry, and unrolling on the way
    async mummy(S, { card }) {
      S.html(scene('#3f6f8f', '#9fd0dc', `${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 60 - 160} -600 V300" stroke="#fff" stroke-width="2" opacity=".35"/>`).join('')}${Array.from({ length: 12 }, (_, i) => `<path d="M-400 ${i * 40 - 180} H800" stroke="#fff" stroke-width="2" opacity=".35"/>`).join('')}${floor('#d8c7a8', '#8a7a5c')}`), 'lv-bg');
      const wc = S.html('🚽', 'lv-wc'), trail = S.html('', 'lv-trail'), arms = S.html('<svg viewBox="0 0 90 40"><path d="M0 12 H70 M0 30 H78" stroke="#3a3a5c" stroke-width="13" stroke-linecap="round"/><path d="M0 12 H70 M0 30 H78" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="12 2"/></svg>', 'lv-arms'), me = S.actor(card);
      let at = 0, to = 0, hop = 0, roll = 0, r = 0, home = 0;
      S.on(S.box, 'pointerdown', () => { if (roll) { r += 1; return; } if (home) { hop = 1; M.sounds.giggle(); return; } to = Math.min(5, to + 1); hop = 1; M.sounds.boing(); });
      S.run((t, dt) => {
        at += (to - at) * Math.min(1, dt * 5); hop = Math.max(0, hop - dt * 2.4);
        if (at > 4.9 && !home) { home = 1; M.sounds.match(); S.burst(S.w * 0.8, S.h * 0.4, ['🧻', '💦', '✨'], 8); S.tried(); }
        const G = ground(S) + S.h * 0.06, u = Math.min(S.h * 0.66 / 330, S.w * 0.4 / 150), x = S.w * (0.26 + 0.44 * at / 5), y = G - 160 * u - Math.sin(hop * Math.PI) * S.h * 0.1;
        if (roll) { r += dt * (roll === 1 ? 5 : 0.4); S.put(me, S.w * 0.5 + (S.calm ? 0 : Math.sin(r * 0.3) * S.w * 0.28), G - 75 * u, Math.PI / 2 + Math.sin(r) * 0.05, u, 150, 200, u * (0.94 + 0.06 * Math.sin(r * 3))); }
        else S.put(me, x, y, S.calm && !hop ? 0 : Math.sin(t * 5) * 0.06 + Math.sin(hop * PHI) * 0.12, u);
        arms.hidden = !!roll; arms.style.transform = `translate(${x + 48 * u}px, ${y - 20 * u + Math.sin(t * 5) * 4}px) scale(${u * 1.1})`;
        trail.style.transform = `translate(0, ${G - 6}px) scale(${Math.max(0.001, (x - 40 * u) / 100)}, 1)`;
        wc.style.top = `${G}px`;
      });
      return { act: (i) => { if (i === 1) { roll = 0; at = to = 1; home = 0; } else roll = i === 0 ? 1 : 2; M.sounds.boing(); } };
    },
  };

  // ---------- It wakes up ----------
  // box: the stage. o: { id, photo, cut, wishes, say(line, then), tried(), awake() } → { ready, act(i), relabel(), stop() }, at once: it can be stopped before it wakes
  function play(box, o) {
    const S = theatre(box, o);
    let it = null;
    const ready = wake(S, o).then((x) => { it = x; if (!S.gone) o.awake(); });
    return { ready, act: (i) => it && it.act(i), relabel: () => S.relabel && S.relabel(), stop: S.stop };
  }
  async function wake(S, o) {
    const box = S.box, her = await cutOut(o.id, o.photo, o.cut);
    if (S.gone) return null;
    S.wishes = o.wishes;
    if (!S.calm) {                                                 // a sheet of paper, then a shake, then it opens its eyes to the world
      const [c, g] = sheet(); g.drawImage(her.card, 0, 0, FW, FH);
      const el = S.actor(c), u = Math.min(S.w * 0.9 / FW, S.h * 0.94 / FH), at = (y, r, s) => `translate(${S.w / 2}px, ${S.h / 2 + y}px) rotate(${r}deg) scale(${u * s}) translate(-150px, -200px)`;
      box.classList.add('waking');
      const a = el.animate([{ transform: at(-S.h, -30, 1) }, { transform: at(0, 4, 1), offset: 0.3 }, { transform: at(0, -7, 1), offset: 0.45 }, { transform: at(0, 7, 1.04), offset: 0.56 }, { transform: at(0, -9, 1.06), offset: 0.67 }, { transform: at(-10, 9, 1.1), offset: 0.78 }, { transform: at(0, 0, 0.94), offset: 0.88 }, { transform: at(0, 0, 1) }], { duration: 2100, easing: 'ease-in-out' });
      S.after(1500, () => { M.sounds.match(); S.burst(S.w / 2, S.h / 2, ['✨', '⭐', '💛'], 10); });
      await a.finished.catch(() => {});
      if (S.gone) return null;
      el.remove(); box.classList.remove('waking');
    }
    return PLAY[o.id](S, her);
  }
  window.CRAFT_LIVE = { play, theatre, cutOut, shape, room, photoAt, WORDS, words: W, FW, FH };
})();

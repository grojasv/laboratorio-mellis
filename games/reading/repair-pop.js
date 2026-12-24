// "El conte desendreçat": the pop-up book, her prize. A paper theatre with one scene per page of her story, and a curtain call.
//   Every scene is layers of cut paper (repair-art.js) at different depths, with the things of the place round the characters.
//   It never stands still: small beats all the time (somebody hops, two swap places, something crosses the sky…) and one big
//   moment halfway. With her recordings of this reading still in memory (and the sound on), the scenes last as long as her voice
//   and the characters stretch with its loudness; without them they are shorter and her finger turns the pages.
//   One thing in the first scene hides a surprise: tap it and a new friend comes along to the end of the story.
// repair.js opens it; the styles are in repair-pop.css. --w is the width of the book, --ph the height of its page (of --w).
window.MellisPopup = function (api) {
  const M = window.Mellis, R = window.MELLIS_REPAIR, ART = window.MELLIS_REPAIR_ART;
  const L = (ca, es, en) => ({ ca, es, en });
  const $ = (id) => document.getElementById(id);
  const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
  const TEXT = {
    voice: L('La teva veu', 'Tu voz', 'Your voice'), next: L('Continua', 'Continuar', 'Go on'),
    end: L('Fi!', '¡Fin!', 'The end!'), yours: L('Aquest conte és teu.', 'Este cuento es tuyo.', 'This story is yours.'),
    hidden: L('Què hi ha aquí?', '¿Qué hay aquí?', 'What is in here?'),
  };

  // The things of each place: behind the characters, in front of them, hanging from the top, crossing the sky, and in the air
  const SETS = {
    village: { back: '🌳 🏡', near: '🌻 🍄', hang: '☁️ 🌤️', fly: '🐦', bits: '🍃 🌼' }, forest: { back: '🌲 🌲', near: '🍄 🌿', hang: '⭐ 🌙', fly: '🦇', bits: '🍂 ✨' },
    bedroom: { back: '🚪 🧺', near: '🧸 🎲', hang: '⭐ 🌙', fly: '🦋', bits: '✨ ⭐' }, laundry: { back: '🚪 🧺', near: '🧼 👖', hang: '👕 🧣', fly: '@bubble', bits: '@bubble' },
    garden: { back: '🌳 🌳', near: '🌷 🌼', hang: '⭐ 🌙', fly: '🦋', bits: '✨ 🌸' }, kitchen: { back: '🍳 🍽️', near: '🍎 🥕', hang: '🥄 🍴', fly: '🦋', bits: '🧂 ✨' },
    nightkitchen: { back: '🍶 🍽️', near: '🍎 🥕', hang: '⭐ 🌙', fly: '🦋', bits: '✨ ⭐' }, space: { back: '🛰️ 🚀', near: '🌑 ☄️', hang: '⭐ 🌍', fly: '☄️', bits: '⭐ ✨' },
    rain: { back: '🌳 🏡', near: '🍄 🐌', hang: '☁️ 🌧️', fly: '🐦', bits: '💧' }, mountain: { back: '🌲 ⛺', near: '🌼 🌾', hang: '☁️ ☁️', fly: '🦅', bits: '🍃 🌼' },
    sea: { back: '🏝️ ⛵', near: '🐠 🐚', hang: '☁️ ☁️', fly: '🐦', bits: '💧 ⭐' }, sunny: { back: '🌳 🏡', near: '🌻 🌷', hang: '☁️ ☁️', fly: '🦋', bits: '🌸 🌼' },
    rainbow: { back: '🌳 🌳', near: '🌷 🌻', hang: '☁️ ☁️', fly: '🐦', bits: '🌸 💛' }, school: { back: '🌍 📚', near: '🎒 📏', hang: '✏️ ✂️', fly: '✈️', bits: '⭐ ✏️' },
    party: { back: '🎈 🎈', near: '🎁 🍰', hang: '⭐ ⭐', fly: '🎈', bits: '🎊 ⭐' }, home: { back: '🌵 📚', near: '🧸 🍪', hang: '⭐ 💛', fly: '🦋', bits: '✨ 💛' },
    fair: { back: '🎪 🎈', near: '🍬 🌻', hang: '⭐ ⭐', fly: '🐦', bits: '✨ 🌼' }, plaza: { back: '🌳 🎈', near: '🌷 🥁', hang: '☁️ ☁️', fly: '🐦', bits: '🎊 ⭐' }, belfry: { back: '🐦 🐦', near: '🌿 🌼', hang: '⭐ 🌙', fly: '🦇', bits: '✨ ⭐' },
    stage: { back: '🎸 🥁', near: '🎺 🎻', hang: '⭐ ⭐', fly: '🎵', bits: '🎵 ⭐' },
  };
  const INDOORS = ['bedroom', 'laundry', 'kitchen', 'nightkitchen', 'school', 'home', 'party', 'stage'];
  // What hides in the first scene of each story, and who comes out
  const SURPRISE = { dragon: ['🥚', '🐣'], sock: ['🥿', '🦔'], alien: ['📦', '👾'], umbrella: ['👒', '🐸'], fridge: ['🍉', '🐛'], robot: ['🎩', '🐤'], siurell: ['🎁', '🐤'], geganta: ['🥁', '@formiga'] };
  const ALIVE = '🐉 🐲 🦉 🐌 👴 🐱+@cap 🐱 🐭 🐶 @alien @granny @grannygreen 🐐 🐋 👧 @twins 🦜 👨 👩 🤖 🤖+👒 @siurell @batle @forner @tonina @capgros @batlenu @moixet @formiga'.split(' ');   // who bows at the end
  const SAME = { '@alienround': '@alien', '@alienpink': '@alien', '🐭+@sock': '🐭' };
  const PENNANTS = `<svg viewBox="0 0 320 46" aria-hidden="true"><path d="M-4 5 Q80 30 160 12 T324 5" fill="none" stroke="#3a3a5c" stroke-width="2.500"/>${[...Array(11)].map((_, i) => {
    const x = 10 + i * 30, y = 9 + 9 * Math.abs(Math.sin((x / 320) * Math.PI * 1.5));
    return `<path d="M${x - 11} ${y} h22 l-11 21 z" fill="${['#ff6fb5', '#ffd23f', '#2ec4b6', '#3a86ff', '#ff9f1c'][i % 5]}" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/>`;
  }).join('')}</svg>`;

  let job = null, pages = [], at = 0, voiced = false, player = null, found = false;
  let run = 0;              // a new page (or leaving) cancels what the last one still had to do
  let timers = [], raf = 0, quietUntil = 0;
  const later = (f, ms) => { const me = run; timers.push(setTimeout(() => { if (me === run) f(); }, ms)); };
  const nap = (ms) => new Promise((r) => later(r, ms));
  const theatre = () => $('theatre'), scene = () => document.querySelector('.sc:not(.out)');
  const actors = () => [...document.querySelectorAll('.sc:not(.out) .cast .act')];

  // ---------- The pages ----------
  function open(o) {        // { story, path, strips, order, stars, fresh }
    job = o;
    found = false;
    const { strips, order } = o, voice = M.isMuted() ? null : api.voice(o.story.id, o.path);
    voiced = !!voice;
    if (voiced) {           // each part of the story plays while its strips move; a part with no strip gets a scene of its own
      pages = o.path.flatMap((node) => {
        const mine = strips.map((s, i) => ({ s, i })).filter(({ s }) => s.node === node), rec = voice[node];
        const list = mine.map(({ s, i }) => ({ place: s.place, pic: s.pic, strip: i }));
        if (!list.length && rec) list.push({ place: R.BOOKS[o.story.id][node].place, pic: R.BOOKS[o.story.id][node].pic, strip: null });
        list.forEach((pg, k) => { pg.rec = k === 0 ? rec : null; pg.ms = rec ? rec.ms / list.length : 0; });
        return list;
      });
      Object.values(voice).forEach(measure);
    } else pages = order.map((i) => ({ place: strips[i].place, pic: strips[i].pic, strip: i }));
    pages.push({ end: true, place: 'stage', pic: curtainCall() });
    $('r-body').innerHTML = `<div class="theatre" id="theatre"><div class="tilt"><div class="board"></div></div><div class="sparks"></div></div><p class="cap" id="cap"></p>`;
    $('r-foot').innerHTML = `<span class="r-dots" id="r-dots"></span><button class="r-go" id="pop-next">➡️</button>`;
    window.scrollTo(0, 0);
    at = -1;
    size();
    next();
  }
  function curtainCall() {
    let who = [];
    pages.forEach((pg) => ART.actors(pg.pic).forEach((a) => { const e = SAME[a.id] || a.id; if (ALIVE.includes(e) && !who.includes(e)) who.push(e); }));
    if (who.includes('@grannygreen')) who = who.filter((e) => e !== '@granny');
    if (!who.length) who.push('✨');
    return who.slice(0, 5).map((e) => e + '-').join(' ');
  }

  const things = (text, cls) => text.split(' ').map((e, i) => `<span class="${cls} n${i}" style="--i:${i}"><span class="ld">${ART.actorHTML(ART.actors(e)[0])}</span></span>`).join('');
  // Opposite Fil, in the other corner of the floor: never in front of who the sentence is about
  const friendHTML = (friend) => `<span class="act friend"><span class="mv mv-hop" style="--i:2"><span class="ld">${ART.actorHTML(ART.actors(friend)[0])}</span></span></span>`;
  function sceneHTML(pg) {
    const l = ART.layers(pg.place), set = SETS[pg.place], cast = ART.actors(pg.pic), [shell, friend] = SURPRISE[job.story.id];
    return `<div class="floor" style="--ground:${ART.GROUND[pg.place]}"></div><div class="leaf"><div class="leaf-in">${l.tall}</div><div class="leaf-rev"></div></div>
      <div class="lay top"><div class="pennants">${PENNANTS}</div>${pg.end ? `<div class="sign"><b>${M.t(TEXT.end)}</b></div>` : things(set.hang, 'hang')}</div>
      <div class="lay air"></div>
      <div class="lay mid">${l.mid}</div>
      <div class="lay back">${things(set.back, 'pr')}</div>
      <div class="lay cast c${cast.length}"><i class="beam"></i>${cast.map((a, i) => `<span class="act${a.move === 'giant' ? ' big' : ''}" data-id="${a.id}" style="--i:${i}"><span class="mv mv-${a.move || 'none'}"><span class="ld">${ART.actorHTML(a)}</span></span></span>`).join('')}</div>
      <div class="lay near">${things(set.near, 'pr')}</div>
      <div class="lay front">${l.front}</div>
      <div class="lay worm"><span class="act fil-in"><span class="ld">${ART.FIL}</span></span>${found ? friendHTML(friend) : pg.end ? '' : `<button class="sur" aria-label="${M.t(TEXT.hidden)}">${ART.actorHTML(ART.actors(shell)[0])}</button>`}</div>`;
  }
  function next() {
    halt();
    at++;
    if (at >= pages.length) { stop(); api.onEnd(); return; }
    const pg = pages[at], tilt = document.querySelector('.tilt'), old = scene();
    if (old) { old.classList.add('out'); setTimeout(() => old.remove(), M.calm ? 0 : 620); }
    const sc = document.createElement('div');
    sc.className = `sc p-${pg.place}${INDOORS.includes(pg.place) ? '' : ' outdoors'}${old ? ' next' : ' first'}${pg.end ? ' fin' : ''}`;
    sc.innerHTML = sceneHTML(pg);
    tilt.appendChild(sc);
    M.sounds.flip();
    if (pg.end) { stopVoice(); render(); theEnd(); return; }
    if (!voiced) later(() => M.sounds.boing(), M.calm ? 0 : 380);
    render();
    live(pg);
    if (!voiced) return;
    if (pg.rec) play(pg);
    const more = pages[at + 1];
    if (more && !more.end && !more.rec && more.ms) later(() => { if (voiced) next(); }, pg.ms);
  }
  const words = (pg) => (pg.end ? `<span class="fin-text">${M.t(TEXT.yours)}</span>`
    : (voiced ? `<span class="my-voice">🎙️ ${M.t(TEXT.voice)} <i></i><i></i><i></i><i></i></span>` : '') + (pg.strip == null ? '' : `<span>${api.sentence(pg.strip)}</span>`));
  function render() {
    const pg = pages[at];
    if (!pg || !$('cap')) return;
    $('cap').innerHTML = words(pg);
    const sign = document.querySelector('.sign b');
    if (sign) sign.textContent = M.t(TEXT.end);
    $('r-dots').innerHTML = pages.map((p, i) => `<i class="${i < at ? 'done' : i === at ? 'now' : ''}${p.end ? ' star' : ''}"></i>`).join('');
    $('pop-next').setAttribute('aria-label', M.t(TEXT.next));
  }
  // The book as big as the room it has: first as wide as it can be, then its page as tall as what is left
  function size() {
    const t = theatre();
    if (!t) return;
    const top = $('repair').getBoundingClientRect().top + window.scrollY;
    $('repair').style.setProperty('--top', `${Math.round(top)}px`);
    // Her words as big as they fit, the same size and the same room on every page, so that the book stays where it is.
    // Upright the card takes up to a quarter of the screen; sideways it is a tall box beside the book.
    const cap = $('cap'), now = cap.innerHTML, sideways = getComputedStyle(t).position === 'absolute', rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    cap.style.minHeight = '';
    const room = sideways ? cap.clientHeight : window.innerHeight * .245;
    const most = Math.round((sideways ? 22 : Math.max(20, Math.min(25, window.innerWidth * .061))) * Math.max(1, rem / 16));
    let tall = 0;
    for (let px = most; px >= 16; px--) {
      cap.style.fontSize = `${px}px`;
      tall = Math.max(...pages.map((pg) => { cap.innerHTML = words(pg); return cap.scrollWidth > cap.clientWidth ? Infinity : sideways ? cap.scrollHeight : cap.offsetHeight; }));
      if (tall <= room) break;
    }
    if (!sideways && tall < Infinity) cap.style.minHeight = `${tall}px`;
    cap.innerHTML = now;
    const wide = sideways ? 1.2 : 1.13;   // sideways it has neighbours
    const FLOOR = sideways ? .31 : .37;                                              // what the floor takes on the screen, in widths of the book
    const w = Math.max(150, Math.min((t.clientWidth - 4) / wide, t.clientHeight / (.62 + FLOOR), 560)), ph = Math.max(.62, Math.min(1.08, t.clientHeight / w - FLOOR - .03));
    t.style.setProperty('--w', `${w.toFixed(1)}px`);
    t.style.setProperty('--ph', ph.toFixed(3));
    t.style.setProperty('--up', `${(FLOOR * w + Math.max(0, t.clientHeight - (ph + FLOOR + .03) * w) * .45).toFixed(1)}px`);
  }
  window.addEventListener('resize', size);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', size); // its own letters may arrive later

  // ---------- Her voice ----------
  function play(pg) {
    stopVoice();
    const p = player = new Audio(pg.rec.url), last = pages.findIndex((x, i) => i > at && x.rec), rec = pg.rec;
    // the end of this part: on to the next part (its strips may still be waiting for their turn)
    p.onended = () => { if (player !== p) return; const to = last < 0 ? pages.length - 1 : last; if (to > at + 1) at = to - 1; stopVoice(); next(); };
    p.play().catch(() => { if (player !== p) return; stopVoice(); voiced = false; render(); });   // the phone would not play it: her finger turns the pages
    if (M.calm) return;
    let level = 0, peak = 0;
    const tick = () => {
      if (player !== p) return;
      const t = p.currentTime, now = Date.now(), v = rec.env ? rec.env[Math.floor(t * 20)] || 0 : p.paused ? 0 : .45 + .3 * Math.sin(t * 9) + .2 * Math.sin(t * 23);
      level += (v - level) * .4;
      if (theatre()) theatre().style.setProperty('--loud', Math.max(0, level).toFixed(2));
      if (v > .75 && now - peak > 900) { peak = now; const a = pickOne(actors()); if (a) sparks(a, ['🎵', '✨', '💬'], 1); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  // How loud a recording is, 20 times a second, from 0 to 1 (if the phone can't tell, the characters move as if they were talking)
  async function measure(rec) {
    try {
      const C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const sound = await new C(1, 1, 22050).decodeAudioData(await (await fetch(rec.url)).arrayBuffer());
      const d = sound.getChannelData(0), n = Math.floor(sound.sampleRate / 20), env = [];
      for (let i = 0; i + n <= d.length; i += n) { let s = 0; for (let k = i; k < i + n; k += 4) s += d[k] * d[k]; env.push(Math.sqrt(s / (n / 4))); }
      const sorted = env.slice().sort((a, b) => a - b), low = sorted[Math.floor(sorted.length * .1)] || 0, high = sorted[Math.floor(sorted.length * .92)] || 0;
      if (high - low > .002) rec.env = env.map((x) => Math.max(0, Math.min(1, (x - low) / (high - low))));
    } catch (e) { /* no measure */ }
  }
  function stopVoice() {
    cancelAnimationFrame(raf);
    if (theatre()) theatre().style.removeProperty('--loud');
    if (player) { const p = player; player = null; p.pause(); }
  }
  window.addEventListener('mellis-mute', () => { if (M.isMuted() && player) { stopVoice(); voiced = false; render(); } });

  // ---------- Always something moving ----------
  const move = (el, frames, ms, o) => (M.calm || !el ? null : el.animate(frames, { duration: ms, easing: 'ease-in-out', ...o }));
  const jump = (el, delay, high) => move(el, [{ transform: 'none' }, { transform: 'scale(1.1, .84)', offset: .15 }, { transform: `translateY(-${high || 42}%) scale(.95, 1.08) rotate(${pickOne([-8, 8])}deg)`, offset: .5 }, { transform: 'scale(1.1, .88)', offset: .85 }, { transform: 'none' }], 620, { delay: delay || 0 });
  const wiggle = (el, delay) => move(el, [{ transform: 'none' }, { transform: 'rotate(-13deg) scale(1.1)' }, { transform: 'rotate(11deg) scale(1.12)' }, { transform: 'rotate(-6deg)' }, { transform: 'none' }], 620, { delay: delay || 0 });
  // Little pieces of paper that jump out of something (or of a point of the screen)
  function sparks(from, list, n) {
    const box = document.querySelector('.sparks');
    if (M.calm || !box) return;
    const b = box.getBoundingClientRect(), r = from.getBoundingClientRect ? from.getBoundingClientRect() : { left: from.x, top: from.y, width: 0, height: 0 };
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span'), dx = (Math.random() - .5) * b.width * .7, up = b.height * (.2 + Math.random() * .3);
      el.className = 'bit';
      el.innerHTML = ART.actorHTML(ART.actors(pickOne(list))[0]);
      el.style.left = `${r.left - b.left + r.width / 2}px`;
      el.style.top = `${r.top - b.top + r.height * .3}px`;
      box.appendChild(el);
      el.animate([{ transform: 'translate(-50%, -50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx * .7}px), ${-up}px) rotate(${dx}deg) scale(1.15)`, opacity: 1, offset: .5, easing: 'ease-in' }, { transform: `translate(calc(-50% + ${dx}px), ${-up * .1}px) rotate(${dx * 2}deg) scale(.8)`, opacity: 0 }],
        { duration: 1100 + Math.random() * 500, delay: i * 45, easing: 'ease-out', fill: 'both' }).onfinish = () => el.remove();
    }
  }
  function flyBy(set) {                 // something crosses the sky, in front of the back page
    const air = scene() && scene().querySelector('.air');
    if (M.calm || !air) return;
    const el = document.createElement('span'), left = Math.random() < .5, y = 12 + Math.random() * 26;
    el.className = 'flyer';
    el.innerHTML = ART.actorHTML(ART.actors(set.fly)[0]);
    air.appendChild(el);
    const at_ = (x, dy, r) => ({ left: `${left ? x : 88 - x}%`, top: `${y + dy}%`, transform: `scaleX(${left ? -1 : 1}) rotate(${r}deg)` });
    el.animate([{ ...at_(-4, 0, 0), opacity: 0 }, { ...at_(8, -5, 8), opacity: 1 }, at_(30, 5, -8), at_(52, -5, 8), { ...at_(78, 4, -8), opacity: 1 }, { ...at_(92, 0, 0), opacity: 0 }], { duration: 3400, fill: 'both' }).onfinish = () => el.remove();
  }
  const BEATS = {
    turns: (a) => a.forEach((x, i) => jump(x, i * 190)),
    swap: (a) => {
      if (a.length < 2) { BEATS.come(a); return; }
      const [x, y] = M.shuffle(a), d = y.offsetLeft + y.offsetWidth / 2 - x.offsetLeft - x.offsetWidth / 2;
      [[x, d, 46], [y, -d, 12]].forEach(([el, dx, up]) => move(el, [{ transform: 'none' }, { transform: `translate(${dx / 2}px, -${up}%)`, offset: .14 }, { transform: `translate(${dx}px, 0)`, offset: .28 }, { transform: `translate(${dx}px, -9%) rotate(6deg)`, offset: .42 },
        { transform: `translate(${dx}px, 0)`, offset: .56 }, { transform: `translate(${dx / 2}px, -${up}%)`, offset: .86 }, { transform: 'none' }], 2300));
    },
    twirl: (a) => move(pickOne(a), [{ transform: 'none' }, { transform: 'translateY(-30%) scaleX(-1)', offset: .3 }, { transform: 'translateY(-34%) scaleX(1)', offset: .5 }, { transform: 'translateY(-20%) scaleX(-1)', offset: .75 }, { transform: 'none' }], 1100),
    come: (a) => move(pickOne(a), [{ transform: 'none' }, { transform: 'translateY(5%) scale(1.34)', offset: .3 }, { transform: 'translateY(5%) scale(1.34) rotate(7deg)', offset: .5 }, { transform: 'translateY(5%) scale(1.34) rotate(-7deg)', offset: .7 }, { transform: 'none' }], 1600),
    things: (a, set) => { const p = [...scene().querySelectorAll('.pr, .hang')]; p.forEach((x, i) => wiggle(x, i * 90)); sparks(pickOne(p), set.bits.split(' '), 4); },
    fly: (a, set) => flyBy(set),
  };
  // One big moment halfway: a different one on each page
  const MOMENTS = [
    (a, set) => {                       // a somersault and a fountain of what the page is about
      const lead = a[0], last = a[a.length - 1];
      zoom(1.13, 2000);
      move(lead, [{ transform: 'none' }, { transform: 'scale(1.15, .75)', offset: .12 }, { transform: 'translateY(-95%) rotate(-360deg) scale(1.15)', offset: .55 }, { transform: 'scale(1.2, .8)', offset: .82 }, { transform: 'none' }], 1300);
      later(() => sparks(last, [last.dataset.id + '-', ...set.bits.split(' ')], 14), 500);
    },
    (a, set) => {                       // lights out: a spotlight on one of them, and lights on with everybody jumping
      const sc = scene(), star = a[Math.floor(a.length / 2)];
      sc.classList.add('dim');
      sc.querySelector('.beam').style.left = `${star.offsetLeft + star.offsetWidth / 2}px`;
      star.classList.add('star');
      move(star, [{ transform: 'none' }, { transform: 'scale(1.4)', offset: .2 }, { transform: 'scale(1.4) rotate(-9deg)', offset: .4 }, { transform: 'scale(1.45) rotate(9deg)', offset: .6 }, { transform: 'scale(1.4)', offset: .82 }, { transform: 'none' }], 2000);
      later(() => { sc.classList.remove('dim'); star.classList.remove('star'); [...a, ...sc.querySelectorAll('.pr, .fil-in')].forEach((x, i) => jump(x, i * 50)); sparks(star, set.bits.split(' '), 10); }, 1900);
    },
    (a, set) => {                       // a parade, one after the other: off one side and back on the other, while the whole set dances
      const w = theatre().clientWidth;
      if (a.length < 2) {               // nobody else on stage: from side to side, never out of it
        move(a[0], [{ transform: 'none' }, { transform: `translate(${w * .24}px, -16%) rotate(9deg)`, offset: .25 }, { transform: `translate(${-w * .24}px, -16%) rotate(-9deg)`, offset: .72 }, { transform: 'none' }], 2000);
      } else [...a].reverse().forEach((x, i) => move(x, [{ transform: 'none' }, { transform: `translate(${w * .3}px, -18%) rotate(9deg)`, offset: .22 }, { transform: `translate(${w * .8}px, 0)`, opacity: 1, offset: .42 }, { transform: `translate(${w * .85}px, 0)`, opacity: 0, offset: .45 },
        { transform: `translate(${-w * .85}px, 0)`, opacity: 0, offset: .46 }, { transform: `translate(${-w * .8}px, 0)`, opacity: 1, offset: .49 }, { transform: `translate(${-w * .3}px, -18%) rotate(-9deg)`, offset: .74 }, { transform: 'none' }], 1300, { delay: i * 620 }));
      BEATS.things(a, set);
      later(() => BEATS.things(a, set), 1100);
      flyBy(set);
    },
  ];
  const zoom = (k, ms) => move(theatre(), [{ transform: 'none' }, { transform: `scale(${k})`, offset: .25 }, { transform: `scale(${k})`, offset: .75 }, { transform: 'none' }], ms);
  function moment(k) {
    const a = actors(), set = SETS[pages[at].place];
    if (!a.length) return;
    quietUntil = Date.now() + 1500 + 620 * a.length;
    theatre().dataset.moment = +(theatre().dataset.moment || 0) + 1;
    if (!voiced) M.sounds.boing();       // while her voice plays, nothing sounds over it
    MOMENTS[k % MOMENTS.length](a, set);
    jump(document.querySelector('.sc:not(.out) .fil-in'), 300, 60);
  }
  function live(pg) {
    if (M.calm) return;
    const set = SETS[pg.place], names = M.shuffle(Object.keys(BEATS));
    let n = 0;
    const beat = () => {
      if (Date.now() > quietUntil) BEATS[names[n++ % names.length]](actors(), set);
      later(beat, voiced || n < 4 ? 1400 + Math.random() * 600 : 2600);
    };
    quietUntil = 0;
    later(beat, 1300);
    const long = voiced ? pg.ms : 0, many = Math.max(1, Math.round(long / 9000));
    for (let k = 1; k <= many; k++) later(() => moment(at + k - 1), long ? Math.max(1500, long * k / (many + 1)) : 2800);
  }

  // ---------- The end of her story: everybody bows and the book closes by itself ----------
  const bow = (el, delay) => move(el, [{ transform: 'none' }, { transform: 'translateY(-14%)', offset: .15 }, { transform: 'perspective(300px) rotateX(-48deg) scale(1.08, .86)', offset: .42 }, { transform: 'perspective(300px) rotateX(-48deg) scale(1.08, .86)', offset: .66 }, { transform: 'none' }], 1050, { delay: delay || 0 });
  async function theEnd() {
    const all = () => [...actors(), ...document.querySelectorAll('.sc:not(.out) .friend, .sc:not(.out) .fil-in')];
    await nap(M.calm ? 0 : 900);
    if (job.fresh) { M.sounds.win(); M.confetti(); } else { M.sounds.match(); M.confetti(['✨', '⭐', '📖']); }
    if (M.calm) await nap(1600);
    else {
      all().forEach((x, i) => bow(x, i * 220));                   // one by one…
      sparks(document.querySelector('.sign'), ['⭐', '✨'], 8);
      await nap(1250 + all().length * 220);
      all().forEach((x) => bow(x));                               // …and all together
      zoom(1.08, 1500);
      sparks(document.querySelector('.cast'), ['🌷', '🌸', '⭐'], 14);
      await nap(1500);
      scene().classList.add('out');
      M.sounds.whoosh();
      await nap(420);
    }
    const me = run;
    await api.close(job.stars);
    if (me === run) next();
  }

  // ---------- Her finger: look round the book, wake things up, find who is hiding ----------
  let look = null, looked = false;
  $('r-body').addEventListener('pointerdown', (e) => { looked = false; if (e.target.closest('.theatre')) look = { x: e.clientX }; });
  window.addEventListener('pointermove', (e) => {
    const t = look && document.querySelector('.tilt');
    if (!t) return;
    if (Math.abs(e.clientX - look.x) > 9) looked = true;
    if (!looked) return;
    t.classList.add('held');
    t.style.setProperty('--ry', `${Math.max(-28, Math.min(28, (e.clientX - look.x) * .25))}deg`);
  });
  const letGo = () => { const t = look && document.querySelector('.tilt'); look = null; if (t) { t.classList.remove('held'); t.style.removeProperty('--ry'); } };
  window.addEventListener('pointerup', letGo);
  window.addEventListener('pointercancel', letGo);
  $('r-body').addEventListener('click', (e) => {
    if (!pages[at] || !e.target.closest('.theatre') || looked) return;
    const hit = (s) => e.target.closest(s), set = SETS[pages[at].place], bits = set.bits.split(' ');
    if (hit('.sur')) { surprise(hit('.sur')); return; }
    if (hit('.act')) { M.sounds.giggle(); jump(hit('.act'), 0, 60); sparks(hit('.act'), bits, 3); return; }
    if (hit('.pr') || hit('.hang')) { M.sounds.pop(); wiggle(hit('.pr') || hit('.hang')); sparks(e.target, bits, 4); return; }
    M.sounds.tick();
    sparks({ getBoundingClientRect: () => ({ left: e.clientX, top: e.clientY, width: 0, height: 0 }) }, bits, 3);
  });
  function surprise(box) {
    const [, friend] = SURPRISE[job.story.id];
    found = true;
    const holder = document.createElement('div');
    holder.innerHTML = friendHTML(friend);
    const el = holder.firstChild;
    sparks(box, ['✨', '⭐', '💛'], 14);
    box.replaceWith(el);
    move(el, [{ transform: 'translateY(40%) scale(.2)' }, { transform: 'translateY(-130%) rotate(-200deg) scale(1.5)', offset: .45 }, { transform: 'translateY(-60%) rotate(-360deg) scale(1.4)', offset: .7 }, { transform: 'rotate(-360deg)' }], 1200);
    M.sounds.match();
    M.buzz(30);
    actors().forEach((a, i) => jump(a, 500 + i * 120));
  }

  // ---------- Leaving ----------
  function halt() { run++; timers.forEach(clearTimeout); timers = []; }
  function stop() { halt(); stopVoice(); }
  return { open, next, stop, render() { render(); size(); } };
};

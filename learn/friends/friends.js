// Bons amics: a school yard where somebody always needs a friend. She goes to a cloud, sees what happens, tells how the friend feels,
// chooses what to do and does it with her finger. If it does not work she sees why in the friend's face, turns back time and tries
// again. After three stories, the mission: the same yard, full of faces to read. No hearts are lost here (rule 7 of the Mellis rule):
// stars come from first-try answers. Data in friends-data.js, how it is acted in plays.js, on stage.js.
(function () {
  'use strict';
  const M = window.Mellis, F = window.FriendsPeople, S = window.FriendsProps, D = window.FRIENDS, Plays = window.FriendsPlays;
  const { KIDS, FEELINGS, LESSONS, SAY } = D;
  const KEY = { hearts: 'mellis.friends.stickers', stars: 'mellis.friends.lessons', me: 'mellis.friends.me', now: 'mellis.friends.now' };   // { "lesson-story": 1 }, { lesson: best stars }, 'rosa' | 'lila', { lesson: { list, at, misses } }
  const TOTAL = LESSONS.reduce((n, l) => n + l.stories.length, 0);
  const GLAD = ['happy', 'proud', 'relieved'];
  const $ = (id) => document.getElementById(id);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const load = (key) => M.store.get(key, {}) || {};
  const t = M.t;
  const one = (k) => (new RegExp(`[?&]${k}=([\\w-]+)`).exec(window.location?.search || '') || [])[1];
  const firstVisit = one('go') === '1';

  // ---------- what is said ----------
  const adj = (mood, who) => { const a = FEELINGS[mood].adj[M.lang] || FEELINGS[mood].adj.ca; return a[!KIDS[who] || KIDS[who].f ? 1 : 0]; };
  const fill = (line, who, mood) => { const the = t(KIDS[who].the), s = t(line).replace('{the}', the).replace('{The}', cap(the)); return mood ? s.replace('{adj}', adj(mood, who)) : s; };
  const feelAsk = (who) => fill(SAY.feelAsk, who), feelIs = (who, mood) => fill(SAY.feelIs, who, mood);
  const meLine = (mood, who) => t(FEELINGS[mood].me[!KIDS[who] || KIDS[who].f ? 1 : 0]);

  // ---------- one thing at a time: whatever is going on stops when she goes somewhere else ----------
  let run = 0, release = null;
  const alive = (id) => id === run;
  const LEFT = Symbol('left');
  const check = (id) => { if (!alive(id)) throw LEFT; };
  const start = (fn) => { const id = ++run; if (release) release(); stage?.clear(); breath?.stop(); breath = null; return fn(id).catch((e) => { if (e !== LEFT) throw e; }); };
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  // reads aloud and says when it is over; with no sound it leaves the time to read
  let saying = 0;
  function say(text) {
    const me = ++saying, quiet = M.isMuted() ? 500 + text.length * 42 : 250;
    return new Promise((resolve) => {
      let over = false;
      const done = () => { if (!over) { over = true; resolve(); } };
      M.speak(M.spoken(text), M.lang, { onend: () => setTimeout(done, me === saying ? quiet : 0) });
      setTimeout(done, 2500 + text.length * 130);             // a phone with no voice never ends
    });
  }

  // ---------- the panel: who tells it, the words and what she can touch ----------
  // step(spec, tap): spec() gives { text, ask, tray, cls }; it is drawn again if the language changes. A finger that is still hammering the
  // last button answers nothing: taps count when the panel has been there a moment and the finger has rested.
  const REST = 420;
  let spec = null, onTap = null, shownAt = 0, blockedAt = 0, spoken = '';
  function draw() {
    if (!spec) return;
    const v = spec();
    $('panel').dataset.kind = v.cls || '';
    $('ask').innerHTML = (v.text ? `<span class="tell">${v.text}</span> ` : '') + (v.ask ? `<b>${v.ask}</b>` : '');
    $('tray').className = 'tray ' + (v.cls || '');
    $('tray').innerHTML = v.tray || '';
    $('tray').querySelectorAll('[data-face]').forEach((n) => n.prepend(F.portrait(n.dataset.who, n.dataset.face)));
    spoken = v.say || [v.text, v.ask].filter(Boolean).join(' ');
    $('say').hidden = !spoken;
    $('panel').scrollTop = 0;
    $('hedgehog').hidden = !(v.calm && calmable);
    if ($('for-prize')) M.world.shadow($('for-prize'), 'friends');
    layout();
  }
  // The scene goes from edge to edge; what is told and touched floats over it. The rest of the screen is for the faces.
  function free() {
    const a = $('app').getBoundingClientRect(), p = $('panel').getBoundingClientRect(), top = document.querySelector('.topbar').offsetHeight, side = p.left - a.left > a.width * .3, tall = Math.min(a.height, window.innerHeight);
    return side ? { left: 0, top, width: p.left - a.left, height: tall - top } : { left: 0, top, width: a.width, height: Math.max(150, p.top - a.top - top) };
  }
  function layout(quick) {
    const f = free();
    if (firstVisit) { // keep the cloud and the knee in the same picture, even on a wide tablet
      const size = Math.min(f.width, f.height / 1.1);
      f.left += (f.width - size) / 2;
      f.width = size;
      f.height = (f.height + size) / 2;
    }
    for (const [k, v] of Object.entries(f)) $('scene').style.setProperty('--f-' + k, v + 'px');
    if (stage) stage.fit(f, quick);
  }
  function step(fn, tap = null) {
    shownAt = firstVisit && !spec ? 0 : Date.now(); // no previous button on the opening picture
    spec = fn; onTap = tap; draw();
  }
  const words = (text, more = {}) => step(() => ({ text: typeof text === 'function' ? text() : t(text), ...more }));
  // a question: resolves with what she touched
  const ask = (fn, tap) => new Promise((resolve) => step(fn, (b) => tap(b, resolve)));
  function tooSoon() {
    const now = Date.now();
    if (now - shownAt > 650 && now - blockedAt > REST) return false;
    blockedAt = now;
    return true;
  }
  $('tray').addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b || !onTap || breath || tooSoon()) return;
    onTap(b);
  });
  $('say').addEventListener('click', () => { if (spoken) say(spoken); });

  // ---------- the stage ----------
  let stage = null, breath = null, me = M.store.get(KEY.me, 'rosa') === 'lila' ? 'lila' : 'rosa';
  const sister = () => (me === 'rosa' ? 'lila' : 'rosa');
  function theatre(place, star = null) { if (!stage || !$('view').querySelector('.fs')) { stage = window.FriendsStage.mount($('view'), place); layout(true); } stage.clear(place, star); }
  // The hedgehog is at hand in every story where somebody is angry or nervous. Breathing with him stops nothing: she comes back to where she was
  let calmable = false;
  $('hedgehog').addEventListener('click', async () => {
    if (breath || !spec || stage?.playing || tooSoon()) return;
    const id = run, was = [spec, onTap];
    M.hush(); M.sounds.pop();
    try { await breathe(id, 3); } catch (e) { if (e === LEFT) return; throw e; }
    step(...was); shownAt = 0;
  });
  // Plays a scene, with its words. ⏭️ is there after a moment, for a scene she has already seen.
  async function act(id, fn, text) {
    const voice = text ? say(text) : null;
    let hurry;
    const cut = new Promise((r) => { hurry = r; });
    release = () => { stage?.skip(); hurry(); };
    const later = setTimeout(() => { if (!firstVisit && alive(id)) $('skip').hidden = false; }, 1300);
    await stage.perform(fn);
    if (voice) await Promise.race([voice, cut]);
    clearTimeout(later);
    $('skip').hidden = true;
    release = null;
    check(id);
  }
  const fast = async (id, fn) => { const p = stage.perform(fn); stage.skip(); await p; check(id); };
  $('skip').addEventListener('click', () => { M.hush(); if (release) release(); });

  // ---------- the yard ----------
  const W = M.world, saved = () => load(KEY.hearts);
  const has = (l, i) => !!saved()[`${l.id}-${i}`];
  const nextOf = (l) => l.stories.findIndex((_, i) => !has(l, i));
  const helped = () => LESSONS.reduce((n, l) => n + l.stories.filter((_, i) => has(l, i)).length, 0);
  function at(name, title) {
    $('app').dataset.at = name;
    $('back').hidden = firstVisit || name === 'yard';
    document.querySelector('a.home').hidden = !$('back').hidden;
    $('win').hidden = true; $('skip').hidden = true; $('hedgehog').hidden = true; calmable = false; $('dots').hidden = name !== 'story';
    titled = title; heading();
  }
  let titled = null, hostMood = 'happy';
  function heading() { $('title').textContent = t(titled || SAY.unit); document.title = t(SAY.title) + ' · Laboratorio Mellis'; $('host').replaceChildren(F.portrait(sister(), hostMood)); }
  // the friend ▶️ goes to: the one she plays for on the island, if there is one; if not, the first who still needs her
  const storyOf = (kid) => { for (const l of LESSONS) { const i = l.stories.findIndex((q) => q.kid === kid); if (i >= 0) return { l, i }; } return null; };
  function next() {
    const w = W.target('friends'), it = w && storyOf(w.id), open = LESSONS.find((l) => nextOf(l) >= 0);
    if (it && (!has(it.l, it.i) || !open || W.state().c.friends?.t)) return it;
    return open ? { l: open, i: nextOf(open) } : { l: LESSONS[helped() % LESSONS.length], i: 0 };
  }
  function yardArt() {
    const best = load(KEY.stars), to = next();
    window.FriendsYard.draw($('view'), {
      me, total: TOTAL, gold: W.read('friends').gold, next: to.l.id, friends: LESSONS.flatMap((l) => l.stories.filter((q, i) => (has(l, i) || W.levels('friends')[q.kid]) && (i || nextOf(l) >= 0)).map((q) => q.kid)), helped: helped(),
      lessons: LESSONS.map((l) => ({ id: l.id, spot: l.spot, name: l.name, kids: l.stories.map((x) => x.kid), moods: l.stories.map((x) => (x.feel ? x.feel.mood : 'sad')), now: l === to.l && !has(l, to.i) ? to.i : nextOf(l), stars: best[l.id] || 0 })),
    }, { tree: t(SAY.tree), mirror: t(SAY.mirror), calm: t(SAY.calm), lesson: (l) => t(l.name) });
  }
  function yard(quiet) {
    start(async () => {
      if (stage) { stage.destroy(); stage = null; }
      at('yard', null);
      yardArt();
      const line = () => t(helped() === TOTAL ? SAY.allDone : SAY.yard);
      step(() => ({ text: line(), cls: 'home-tray', tray: `<div class="prize" id="for-prize"></div><button class="big-btn go" data-a="go" aria-label="▶️">▶️</button>` }), () => { M.sounds.pop(); const to = next(); lesson(to.l, false, to.i); });
      if (!quiet) say(line());
    });
  }
  $('view').addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b || tooSoon()) return;
    M.sounds.pop();
    const go = b.dataset.go;
    if (go === 'me') { me = sister(); M.store.set(KEY.me, me); heading(); yardArt(); } else if (go === 'tree') document.querySelector('a.home').click(); else if (go === 'mirror') mirror(); else if (go === 'calm') calm(); else lesson(LESSONS.find((l) => l.spot === go));
  });

  // ---------- a lesson: its three stories and the mission, one after the other; it goes on where she left it ----------
  let round = null, asked = '';
  const keep = (l, r) => { const all = load(KEY.now); if (r) all[l.id] = r; else delete all[l.id]; M.store.set(KEY.now, all); };
  function lesson(l, again, first = -1) {
    const was = !again && load(KEY.now)[l.id], all = l.stories.map((_, i) => i), open = all.filter((i) => !has(l, i));
    const fit = was && Array.isArray(was.list) && was.list.every((i) => l.stories[i]) && was.at >= 0;
    round = { l, ...(fit ? { list: was.list, at: Math.min(was.at, was.list.length), misses: was.misses || 0, won: was.won || 0 } : { list: open.length && !again ? open : all, at: 0, misses: 0, won: 0 }) };
    if (first >= 0 && !(fit && was.at)) { const rest = round.list.filter((i) => i !== first); round.list = open.length && !open.includes(first) ? [first] : [first, ...rest]; }   // the friend she plays for goes first
    start(async (id) => {
      for (; round.at < round.list.length;) {
        await story(id, l, round.list[round.at]);
        round.at++;
        save();
      }
      await mission(id, l);
    });
  }
  function dots(l, now) {
    const list = round ? round.list : [];
    $('dots').hidden = !round;
    $('dots').innerHTML = list.map((i, k) => `<i class="${k < now ? 'done' : k === now ? 'now' : ''}">${k < now ? '💛' : ''}</i>`).join('') + `<i class="flag ${now >= list.length ? 'now' : ''}">🔍</i>`;
  }
  const save = () => keep(round.l, { list: round.list, at: round.at, misses: round.misses, won: round.won });
  let slips = 0;                                             // in this story
  const miss = () => { slips++; if (round) { round.misses++; save(); } };
  // The friend she has helped comes to the tree of the island: three stars with no mistakes, two with one. What she had chosen to play for stays chosen
  function comes(kid, stars) {
    if (stars <= (W.levels('friends')[kid] || 0)) return false;
    const wanted = W.state().c.friends?.t;
    W.choose('friends', kid);
    W.win('friends', stars);
    if (wanted && wanted !== kid) W.choose('friends', wanted);
    if (round) { round.won++; save(); }
    return true;
  }

  // How does the friend feel? The camera goes near; a wrong face is tried on, and it does not fit
  async function feel(id, who, q) {
    const order = M.shuffle([q.mood, ...q.others]), tried = new Set();
    let hint = false, done = false;
    asked = q.mood;
    const friend = stage.s.things.find((x) => x.id === who);
    say(feelAsk(who));
    stage.near(friend);
    await ask(() => ({
      text: done ? feelIs(who, q.mood) : hint ? t(SAY.feelWrong) : '', ask: done ? '' : feelAsk(who), cls: 'faces', calm: !done,
      tray: order.map((m) => `<button class="face${tried.has(m) ? ' tried' : ''}${done && m === q.mood ? ' right' : ''}" data-a="${m}" data-who="${me}" data-face="${m}" style="--c:${FEELINGS[m].color};--l:${adj(m, who).length}"${tried.has(m) || done ? ' disabled' : ''}><span>${cap(adj(m, who))}</span></button>`).join(''),
    }), async (b, resolve) => {
      const m = b.dataset.a;
      if (done || tried.has(m) || stage.playing) return;
      if (m === q.mood) { done = true; draw(); M.sounds.match(); await Promise.race([say(feelIs(who, m)), pause(6000)]); resolve(); return; }
      tried.add(m); hint = true; miss(); draw(); M.sounds.oops(); say(t(SAY.feelWrong));
      stage.perform((s) => { s.feel(friend, m, 0); s.no(friend, 420, 2); s.feel(friend, q.mood, 1350); return 1700; }, true);
    });
    check(id);
    await stage.far();
    check(id);
  }

  // The film of what has just happened: she drags it back with her finger, or the ⏪ does it
  function rewind(id, mark, text) {
    const long = stage.since(mark);
    let back = false;
    return new Promise((resolve) => {
      const end = () => { if (!alive(id)) { resolve(); return; } stage.undo(mark); M.sounds.pop(); resolve(); };
      const auto = (from) => {
        if (back) return;
        back = true; stage.noise.rewind();
        if (M.calm) { end(); return; }
        const t0 = Date.now(), ms = 300 + 900 * from;
        const tick = () => { if (!alive(id)) { resolve(); return; } const k = Math.max(0, from * (1 - (Date.now() - t0) / ms)); move(k); if (k > 0) requestAnimationFrame(tick); else end(); };
        requestAnimationFrame(tick);
      };
      const move = (k) => { $('tray').querySelector('.film')?.style.setProperty('--k', k); stage.scrub(mark, k * long); };
      step(() => ({ text: t(text), ask: t(SAY.rewind), cls: 'back-tray', say: t(SAY.rewind), tray: `<button class="big-btn wind" data-a="back" aria-label="⏪">⏪</button><div class="film" style="--k:1"><i></i><b>◀</b></div>` }), () => auto(1));
      say(t(SAY.rewind));
      let held = null, last = 0;
      const where = (e) => { const r = $('tray').querySelector('.film').getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left - 22) / (r.width - 44))); };
      $('tray').onpointerdown = (e) => { if (back || !e.target.closest('.film') || tooSoon()) return; e.preventDefault(); held = { from: where(e), k: 1 }; $('tray').setPointerCapture(e.pointerId); };
      $('tray').onpointermove = (e) => { if (!held || back) return; held.k = Math.max(0, Math.min(1, 1 + (where(e) - held.from) / Math.max(.3, held.from))); move(held.k); if (Math.abs(held.k - last) > .09) { last = held.k; stage.noise.tick(); } if (held.k < .04) { held = null; back = true; end(); } };
      $('tray').onpointerup = $('tray').onpointercancel = () => { if (!held || back) return; const k = held.k; held = null; auto(k); };
    }).then(() => { $('tray').onpointerdown = $('tray').onpointermove = $('tray').onpointerup = $('tray').onpointercancel = null; check(id); });
  }

  // The friend, mended: she chooses, does her part and the story ends well
  async function good(id, way, c, quick) {
    // her part: one thing for her finger, or several one after the other (each may be a function: it is asked when its moment comes)
    const hands = () => [].concat(typeof way.hand === 'function' ? way.hand() : way.hand), get = (q) => (typeof q === 'function' ? q() : q);
    if (quick) {
      await fast(id, () => way.a());
      for (const one of hands()) { const q = get(one); if (!q.breathe) for (let i = 0; i < (q.n || 1); i++) await fast(id, (s) => { if (q.carry) s.to(q.carry, { x: q.x, y: q.y }, 0, 1); return q.each(s, i); }); }
      await fast(id, () => way.b());
      if (way.c) await fast(id, () => way.c());
      return;
    }
    words(() => t(c.t));
    await act(id, () => way.a());
    for (const one of hands()) { const q = get(one); if (q.breathe) await breathe(id, q.breathe); else { words(() => t(c.t), { cls: 'yours' }); await stage.hand(q); check(id); } }
    return async () => { words(() => t(c.res)); if (!way.c) { await act(id, () => way.b(), t(c.res)); return; } await act(id, () => way.b()); await act(id, () => way.c(), t(c.res)); };
  }
  async function breathe(id, n) {
    let out = false, first = true;
    const line = () => t(out ? SAY.out : SAY.in);
    words(line, { cls: 'air' });
    breath = window.FriendsCalm.breathe($('scene'), { n, turn(p, i) { if (!alive(id)) return; out = p === 'out'; words(line, { cls: 'air' }); if (first) { first = false; say(t(SAY.hold)); } else if (i < 2) say(line()); } });
    await breath.over;
    breath = null;
    check(id);
  }

  function choose(id, q, tried) {
    const order = q.order || (q.order = M.shuffle([0, 1, 2]));
    let on = -1, onAt = 0;
    say(t(SAY.ask));
    return ask(() => ({
      text: '', ask: t(SAY.ask), cls: 'choices', calm: true, say: on >= 0 ? t(q.choices[on].t) : t(q.text) + ' ' + t(SAY.ask),
      tray: order.map((i) => `<button class="choice${tried.has(i) ? ' tried' : ''}${on === i ? ' on' : ''}" data-a="${i}"${tried.has(i) ? ' disabled' : ''}><span class="ch-e">${q.e[i]}</span><span class="ch-t">${t(q.choices[i].t)}</span><i class="ch-go">▶️</i></button>`).join(''),
    }), (b, resolve) => {
      const i = +b.dataset.a;
      if (tried.has(i)) return;
      if (on !== i) { on = i; onAt = Date.now(); M.sounds.pop(); draw(); say(t(q.choices[i].t)); return; }   // the first tap reads it, the second one does it
      if (Date.now() - onAt < 700) return;
      M.hush(); resolve(i);
    });
  }

  async function story(id, l, i) {
    const q = l.stories[i];
    at('story', q.name); dots(l, round ? round.at : 0);
    calmable = !!q.calm; slips = 0;
    theatre(q.place, q.kid);
    let play = Plays.PLAYS[q.id](stage.s, me);
    words(q.text);
    await act(id, () => play.open(), t(q.text));
    if (q.feel) await feel(id, q.kid, q.feel);
    const m = stage.mark(), tried = new Set();
    let stars = 3;
    for (;;) {
      const c = await choose(id, q, tried);
      check(id);
      const way = play.ways[c];
      if (c > 0) {
        tried.add(c); miss();
        words(q.choices[c].res);
        await act(id, () => way(), t(q.choices[c].res));
        await rewind(id, m, q.choices[c].res);
        continue;
      }
      const end = await good(id, way, q.choices[0]);
      const all = saved();
      stars = Math.max(1, 3 - slips);
      all[`${l.id}-${i}`] = 1; M.store.set(KEY.hearts, all); comes(q.kid, stars);     // the heart and the prize are hers before anything moves
      await end();
      if (q.after) await feel(id, q.kid, q.after);
      break;
    }
    // what she takes with her; and, for free, what would have happened the other way
    for (;;) {
      const rest = [1, 2].filter((k) => !tried.has(k));
      say(t(q.end));
      const go = await ask(() => ({ text: t(q.end), cls: 'after', tray: `${rest.length ? `<div class="whatif"><b>${t(SAY.whatIf)}</b>${rest.map((k) => `<button class="choice small" data-a="${k}"><span class="ch-e">${q.e[k]}</span><span class="ch-t">${t(q.choices[k].t)}</span></button>`).join('')}</div>` : ''}<div class="home-tray"><span class="got">${W.pic('friends', q.kid, W.levels('friends')[q.kid] || 1)}<b>${'⭐'.repeat(stars)}</b></span><button class="big-btn go" data-a="go" aria-label="➡️">➡️</button></div>` }), (b, resolve) => { M.sounds.pop(); resolve(b.dataset.a); });
      check(id);
      if (go === 'go') { M.hush(); return; }
      const k = +go;
      tried.add(k);
      stage.clear(q.place);
      play = Plays.PLAYS[q.id](stage.s, me);
      await fast(id, () => play.open());
      const from = stage.mark();
      words(q.choices[k].res);
      await act(id, () => play.ways[k](), t(q.choices[k].res));
      await rewind(id, from, q.choices[k].res);
      await good(id, play.ways[0], q.choices[0], true);
    }
  }

  // The first visit is Jan's story alone. The laugh leaves him embarrassed until she chooses again.
  async function firstStory(id) {
    const q = LESSONS[0].stories.find((item) => item.id === 'jan');
    let stars = 3;
    hostMood = 'sorry';
    at('first', q.name);
    theatre(q.place, q.kid);
    const play = Plays.PLAYS.jan(stage.s, me, () => {
      if (!comes(q.kid, stars)) W.win('friends', stars);
    });
    await fast(id, () => play.open());
    const mark = stage.mark();
    say(t(SAY.jan));
    for (;;) {
      const choice = await ask(() => ({
        text: t(stars === 3 ? SAY.jan : q.choices[2].res), cls: 'pictures',
        tray: `<button class="choice first-touch" data-a="0" aria-label="${t(q.choices[0].t)}">${S.draw('plaster')}</button>
          <button class="choice${stars === 2 ? ' tried' : ''}" data-a="2" aria-label="${t(q.choices[2].t)}"${stars === 2 ? ' disabled' : ''}>${q.e[2]}</button>`,
      }), (b, resolve) => resolve(+b.dataset.a));
      check(id);
      M.hush();
      if (!choice) break;
      stars = 2;
      words(q.choices[choice].res);
      await act(id, play.ways[choice], t(q.choices[choice].res));
    }
    stage.undo(mark);
    const end = await good(id, play.ways[0], q.choices[0]);
    hostMood = 'happy'; heading();
    await end();
    win(stars, [q.kid]);
  }

  // ---------- the mission: the yard is full of friends; only the face and the body tell who needs what ----------
  async function mission(id, l) {
    at('story', l.name); dots(l, round.list.length);
    theatre('pati');
    const kids = M.shuffle(Plays.ALL.slice()), moods = M.shuffle(l.crowd.slice());
    let list;
    words(SAY.mission);
    await act(id, (s) => { list = Plays.crowd(s, moods.map((mood, i) => ({ id: kids[i], mood }))); return moods.length * 130 + 500; }, t(SAY.mission));
    // the glad ones first: a friend she has helped is glad too, and there must be only one answer
    const order = M.shuffle(l.ask.slice()).sort((a, b) => GLAD.includes(b) - GLAD.includes(a)), over = new Set();
    for (const mood of order) {
      const tried = new Set();
      let line = null;
      asked = mood;
      say(t(FEELINGS[mood].who));
      const found = await new Promise((resolve) => {
        step(() => ({ text: line ? line() : '', ask: t(FEELINGS[mood].who), cls: 'look' }));
        picks(list, (p) => {
          if (stage.playing || tooSoon()) return;
          if (over.has(p)) { stage.perform((s) => s.wave(p, 'l', 0, 2)); return; }
          if (p.asked === mood) { resolve(p); return; }
          if (!tried.has(p)) { tried.add(p); miss(); }
          line = () => `<q>${meLine(p.asked, p.id)}</q>`;
          draw(); spoken = t(FEELINGS[mood].who);
          M.sounds.miss(); say(meLine(p.asked, p.id));
          stage.perform((s) => { s.talk(p, 0, 1100); return s.no(p, 0, 2); });
        });
      });
      check(id);
      picks([]);
      over.add(found);
      M.sounds.match();
      words(() => `<q>${meLine(mood, found.id)}</q>`);
      await act(id, (s) => Plays.helped(s, me, found), meLine(mood, found.id));
    }
    const stars = round.misses === 0 ? 3 : round.misses <= 3 ? 2 : 1, best = load(KEY.stars), kids3 = round.list.map((i) => l.stories[i].kid);
    best[l.id] = Math.max(best[l.id] || 0, stars); M.store.set(KEY.stars, best);
    if (!round.won) {                                        // the same stories again: the friend of hers who can still learn something, or whoever is next
      const has_ = W.levels('friends'), up = kids3.concat(Object.keys(has_)).find((k) => has_[k] && has_[k] < stars);
      if (!up || !comes(up, stars)) W.win('friends', stars);
    }
    keep(l, null);
    theatre('pati');
    words(SAY.win);
    await act(id, (s) => Plays.FINALES[l.id](s, me, sister()));
    win(stars, kids3);
  }
  function win(stars, kids) {
    $('again').hidden = $('to-yard').hidden = firstVisit;
    $('win-twins').innerHTML = M.mascotsSVG('cheer');
    $('win-text').textContent = t(SAY.win);
    $('win-stars').innerHTML = M.starsHTML(stars);
    $('win-cards').innerHTML = kids.map((k) => W.pic('friends', k, W.levels('friends')[k] || 1)).join('');
    W.gift($('gift'), 'friends');
    $('win').hidden = false; shownAt = Date.now();
    M.sounds.win(); M.confetti(); say(t(SAY.win));
  }
  // the people of the mission are buttons
  function picks(list, tap) {
    stage.cam.querySelectorAll('.fs-pick').forEach((n) => n.remove());
    list.forEach((p) => {
      const b = document.createElement('button');
      b.className = 'fs-pick'; b.dataset.mood = p.asked; b.setAttribute('aria-label', cap(t(KIDS[p.id].the)));
      Object.assign(b.style, { left: p.x - p.wide * .32 + 'cqw', top: p.y - p.high + 'cqw', width: p.wide * .64 + 'cqw', height: p.high + 'cqw' });
      b.onclick = () => tap(p);
      stage.cam.append(b);
    });
  }
  const leaveWin = (fn) => () => { if (tooSoon()) return; M.sounds.pop(); $('win').hidden = true; fn(); };
  $('again').addEventListener('click', leaveWin(() => lesson(round.l, true)));
  $('to-yard').addEventListener('click', leaveWin(() => yard()));

  // ---------- the mirror: every feeling on her own twin, face and body; she does it too ----------
  function mirror() {
    start(async (id) => {
      at('mirror', null);
      theatre('mirall');
      let who, on = 'happy';
      const all = Object.keys(FEELINGS);
      await fast(id, (s) => { who = s.kid(me, 50, { y: 79, k: 1.34, mood: 'happy' }); return 1; });
      say(t(SAY.mirror));
      let line = () => t(SAY.mirror);
      step(() => ({ text: line(), cls: 'nine', tray: all.map((m) => `<button class="face small${m === on ? ' on' : ''}" data-a="${m}" data-who="${me}" data-face="${m}" style="--c:${FEELINGS[m].color};--l:${adj(m, me).length}"><span>${cap(adj(m, me))}</span></button>`).join('') }), (b) => {
        on = b.dataset.a; line = () => meLine(on, me);
        stage.skip(); draw(); shownAt = 0;
        stage.perform((s) => { s.feel(who, on, 0, 420); s.sound(on === 'angry' ? 'grr' : on === 'sad' ? 'sob' : on === 'relieved' ? 'phew' : on === 'scared' ? 'gasp' : on === 'happy' ? 'laugh' : on === 'nervous' ? 'heart' : 'pop', 0); if (GLAD.includes(on)) s.hop(who, 200, 4, 2); else s.shake(who, 300, 2, 2); return 1000; });
        say(meLine(on, me));
      });
    });
  }

  // ---------- the hedgehog that breathes, whenever she wants it ----------
  function calm(n = 5) {
    start(async (id) => {
      at('calm', SAY.calm);
      theatre('parc');
      for (let k = n; ;) {
        await breathe(id, k);
        stage.perform((s) => { const h = s.put('hogBloom', { x: 50, y: 82, k: 1.7, o: 0 }); return s.pop(h, 0); });
        say(t(SAY.calmEnd));
        const go = await ask(() => ({ text: t(SAY.calmEnd), cls: 'home-tray', tray: `<button class="big-btn word" data-a="more">${t(SAY.more)}</button><button class="big-btn word go" data-a="ok">${t(SAY.better)}</button>` }), (b, resolve) => { M.sounds.pop(); resolve(b.dataset.a); });
        check(id);
        if (go === 'ok') { yard(true); return; }
        stage.clear('parc'); k = 3;
      }
    });
  }

  // ---------- wiring ----------
  M.mountControls($('controls'));
  $('hedgehog').innerHTML = S.draw('hog'); $('hedgehog').setAttribute('aria-label', '🦔');
  window.addEventListener('resize', () => layout(true));
  if (window.ResizeObserver) new ResizeObserver(() => { if ($('app').dataset.at === 'yard') layout(true); }).observe($('panel'));   // the letters arrive after the first picture
  $('back').addEventListener('click', () => { M.sounds.pop(); M.hush(); round = null; yard(true); });
  M.onLang(() => { heading(); if ($('app').dataset.at === 'yard') yardArt(); draw(); if (!$('win').hidden) $('win-text').textContent = t(SAY.win); });

  // Every line this page builds from its cards, in M.lang, so each can be recorded (speech/phrases.mjs). A new way to build one goes here too.
  window.MELLIS_LINES = () => [
    ...Object.entries(SAY).filter(([k]) => !['title', 'unit', 'tree', 'whatIf', 'better', 'more', 'feelAsk', 'feelIs'].includes(k)).map(([, v]) => t(v)),
    ...LESSONS.flatMap((l) => l.stories.flatMap((q) => [t(q.text), t(q.text) + ' ' + t(SAY.ask), t(q.end), ...q.choices.flatMap((c) => [t(c.t), t(c.res)]),
      ...[q.feel, q.after].filter(Boolean).flatMap((f) => [feelAsk(q.kid), feelIs(q.kid, f.mood)])])),
    ...Object.values(FEELINGS).flatMap((f) => [t(f.who), ...f.me.map(t)]),
  ];
  window.__friends = () => ({ at: $('app').dataset.at, round: round && { lesson: round.l.id, list: round.list, at: round.at, misses: round.misses }, playing: !!(stage && stage.playing), me, asked });   // for automated testing

  // Straight to one thing, to look at it: ?story=nur, ?mission=3, ?finale=2, ?calm=1, ?mirror=1 (all=1: every heart on it)
  if (firstVisit) { start(firstStory); return; }
  if (one('all')) M.store.set(KEY.hearts, Object.fromEntries(LESSONS.flatMap((l) => l.stories.map((_, i) => [`${l.id}-${i}`, 1]))));
  if (one('story')) { const l = LESSONS.find((x) => x.stories.some((q) => q.id === one('story'))); if (l) { const i = l.stories.findIndex((q) => q.id === one('story')); start(async (id) => { await story(id, l, i); yard(); }); } }
  else if (one('mission')) { const l = LESSONS[one('mission') - 1]; round = { l, list: [0, 1, 2], at: 3, misses: 0 }; start((id) => mission(id, l)); }
  else if (one('finale')) { const l = LESSONS[one('finale') - 1]; start(async (id) => { at('story', l.name); theatre('pati'); words(SAY.win); await act(id, (s) => Plays.FINALES[l.id](s, me, sister())); yard(); }); }
  else if (one('calm')) calm(); else if (one('mirror')) mirror(); else yard();
})();

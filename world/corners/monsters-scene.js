// The scene of monsters: brought when she goes in (docs/WORLD.md, "Two files"). Its prizes and its building are in monsters.js.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const M = window.Mellis || Mellis, W = M.world;
  const DEF = W.def('monsters'), { K, o, eyes, HOUSE, N, nap, ended, use, playing } = DEF.own;

  // ---------- The scene: three wings of the school, four things in front of each, and her monsters in between ----------
  const PER = 4;
  // where the things stand, in % of the scene (their feet): upright two rows, sideways one
  const SPOTS = [[24, 57], [76, 58.5], [27, 81], [76, 81]], WIDE = [13, 38, 63, 88];
  const HOME = [[9.5, 99], [24.5, 96.5], [39.5, 99.5], [54, 96], [68.5, 99]];                    // the monsters' row, with the megaphone at its right
  const YARD = HOME.length, SEEN = 8;                                                      // at most eight of them on the screen
  const TXT = {
    mega: L('Cridau els monstres!', '¡Llamad a los monstruos!', 'Call the monsters!'),
    megaName: L('El megàfon', 'El megáfono', 'The megaphone'),
    door: L('La classe dels meus monstres', 'La clase de mis monstruos', "My monsters' class"),
    more: L('Cada premi nou duu una placa nova!', '¡Cada premio nuevo trae una placa nueva!', 'Every new prize brings a new button!'),
    make: L("Feim-ne un!", '¡Hacemos uno!', "Let's make one!"),
    color: L('Color', 'Color', 'Colour'), part: L('Com és', 'Cómo es', 'What it\'s like'), act: L('Què ha de fer', 'Qué tiene que hacer', 'What to do'),
    close: L('Tanca', 'Cerrar', 'Close'),
  };

  const css = `
  .ms { position: absolute; inset: 0; container-type: size; overflow: hidden; touch-action: pan-y; }
  .ms-hill { position: absolute; inset: 31% -12% -10%; border-radius: 50% 50% 0 0 / 9% 9% 0 0; background: linear-gradient(var(--grass), var(--grass2)); border-top: 4px solid var(--ink); }
  .ms-line { position: absolute; inset: 0; transition: transform .45s cubic-bezier(.3, .9, .4, 1); }
  .ms-part { position: absolute; top: 0; bottom: 0; width: 100%; }
  .ms-house { position: absolute; left: 50%; top: 38.5%; width: min(100cqw, 37cqh * 2.4); aspect-ratio: 2.4; transform: translate(-50%, -100%); line-height: 0; }
  .ms-house > svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .ms-win { position: absolute; width: 15.4%; height: 38%; padding: 0; background: linear-gradient(#8fd8ff, #d5f2ff); border: 3px solid var(--ink); border-radius: 40% 40% 6px 6px / 34% 34% 6px 6px; overflow: hidden; }
  .ms-win:active { transform: none; }
  .ms-win > svg { position: absolute; left: 3%; bottom: -26%; width: 94%; height: auto; overflow: visible; transform-origin: 50% 100%; }
  [data-night="yes"] .ms-win { background: linear-gradient(#ffd76a, #fff0b0); }
  .ms-win.off { background: linear-gradient(#6d86b8, #9db4d9); } [data-night="yes"] .ms-win.off { background: linear-gradient(#b98a3a, #f2c65a); }
  .ms-door { position: absolute; left: 41%; top: 41%; width: 18%; height: 58%; padding: 0; background: none; }
  .ms-door b { position: absolute; left: 50%; bottom: 5%; translate: -50% 0; min-width: 34px; padding: 3px 7px; line-height: 1.1; font-size: 1rem; white-space: nowrap; color: var(--on-light); background: var(--yellow); border: 3px solid var(--ink); border-radius: 999px; }
  .ms-p { position: absolute; left: calc(var(--x) * 1%); top: calc(var(--y) * 1%); width: min(29cqw, 21.5cqh, 150px); transform: translate(-50%, -100%); }
  .ms-p:active { transform: translate(-50%, -100%) scale(.95); }
  .ms-p.ms-front { z-index: 106 !important; }
  .ms-m { position: absolute; left: calc(var(--x) * 1%); bottom: calc(100% - var(--y) * 1%); width: var(--mw); margin-left: calc(var(--mw) / -2); aspect-ratio: 200 / 250; padding: 0; background: none; line-height: 0; transform-origin: 50% 96%; --mw: min(17cqw, 13.4cqh, 92px); }
  .ms-m:active { transform: none; }
  .ms-b { position: absolute; inset: 0; transform-origin: 50% 96%; } .ms-b > svg { width: 100%; height: 100%; overflow: visible; display: block; }
  .ms-m.bub::after { content: ''; position: absolute; inset: -12% -22%; border-radius: 50%; border: 3px solid rgba(255, 255, 255, .95); background: radial-gradient(circle at 30% 25%, rgba(255, 255, 255, .95) 0 7%, rgba(160, 230, 255, .3) 9% 60%, rgba(200, 150, 255, .5)); }
  .ms-say { position: absolute; z-index: 125; max-width: 78%; padding: 5px 12px; font-weight: 700; font-size: 1.15rem; line-height: 1.15; text-align: center; color: #3a3a5c; background: #fff; border: 3px solid var(--ink); border-radius: 16px; pointer-events: none; }
  .ms .yard-nav { justify-content: space-between; padding: 0 8px; align-items: flex-start; } .ms .yard-nav span { padding-top: 4px; }
  #corner > .w-chip { left: 50% !important; top: calc(var(--bar, 62px) + 4px) !important; translate: -50% 0; }   /* never over what her monsters are doing */
  .ms-mega { position: absolute; right: 2%; bottom: 1.5%; z-index: 118; width: min(21cqw, 27cqh, 96px); aspect-ratio: 1; padding: 0; background: var(--yellow); border: 4px solid var(--ink); border-radius: 50%; box-shadow: 0 5px 0 var(--ink); line-height: 0; }
  .ms-mega svg { width: 82%; margin: 9%; overflow: visible; animation: ms-call 5s ease-in-out infinite; transform-origin: 30% 70%; }
  .ms-hint { position: absolute; z-index: 119; right: calc(2% + min(21cqw, 27cqh, 96px) + 14px); bottom: 2.5%; margin: 0; width: max-content; max-width: calc(6.9em + 30px); text-wrap: balance; text-align: center; font-weight: 700; font-size: min(1.1rem, 5.2cqw); line-height: 1.15; --kit-bubble-edge-width: 3px; --kit-tail-at: 50%; --kit-bubble-pad-y: 7px; --kit-bubble-pad-x: 12px; pointer-events: none; }   /* beside the megaphone, over their feet: no prize behind it */
  @keyframes ms-call { 0%, 78%, 100% { transform: none; } 82%, 90% { transform: rotate(-11deg) scale(1.08); } 86%, 94% { transform: rotate(7deg) scale(1.08); } }
  @media (min-aspect-ratio: 1/1) {
    .ms-hill { inset: 46% -12% -10%; }
    .ms-house { top: 54%; width: min(100cqw, 47cqh * 2.4); }
    .ms-p { left: calc(var(--wx) * 1%); top: 71%; width: min(20cqw, 36cqh, 170px); }
    .ms-m { --mw: min(12cqw, 21cqh, 92px); }
    /* visitors sit on the roof: there is no room between the things */
    #stage > .w-guest { width: min(13%, 18.5dvh); top: 30.5% !important; left: 29% !important; } #stage > .w-guest:nth-of-type(2) { left: 71% !important; } #stage > .w-guest:nth-of-type(3) { left: 50% !important; top: 27% !important; }
  }
  /* the megaphone: a field for eight of them, and the plates */
  .ms-call { position: absolute; inset: 0; z-index: 130; display: grid; grid-template-rows: minmax(0, 1fr) auto; --air: #bfe9ff; background: linear-gradient(var(--air) 0 14%, var(--ink) 14% 14.8%, var(--grass) 14.8%, var(--grass2) 50%); }
  [data-night="yes"] .ms-call { --air: #262a66; }
  .ms-call[hidden] { display: none; }
  .ms-field { position: relative; min-height: 0; overflow-x: clip; }
  .ms-x { position: absolute; left: 6px; top: 4px; z-index: 20; width: 48px; height: 48px; padding: 0; font-size: 1.3rem; font-weight: 700; line-height: 1; color: var(--text); background: var(--surface); border: 3px solid var(--ink); border-radius: 50%; }
  .ms-who { position: absolute; padding: 0; background: none; line-height: 0; aspect-ratio: 200 / 250; transform-origin: 50% 96%; }
  .ms-who:active { transform: none; }
  .ms-weed { position: absolute; left: 0; bottom: 3%; z-index: 12; width: min(30%, 110px); line-height: 0; pointer-events: none; } .ms-weed svg { width: 100%; height: auto; overflow: visible; }
  .ms-res { position: absolute; left: 60px; right: 6px; top: 5px; z-index: 20; text-align: center; pointer-events: none; }
  .ms-res b { display: inline-block; padding: 5px 12px; font-size: min(1.15rem, 4.7vw, 8dvh); line-height: 1.15; color: #3a3a5c; background: #fff; border: 3px solid var(--ink); border-radius: 16px; }
  .ms-res button { pointer-events: auto; display: inline-block; min-height: 46px; margin-top: 4px; padding: 4px 14px; font-weight: 700; font-size: 1.1rem; color: #fff; text-shadow: 0 2px 0 rgba(0, 0, 0, .25); background: var(--orange); border: 3px solid var(--ink); border-radius: 999px; }
  .ms-board { padding: 7px 8px 8px; background: var(--cream); border-top: 4px solid var(--ink); border-radius: 22px 22px 0 0; display: grid; gap: 6px; }
  .ms-go { display: flex; align-items: center; gap: 8px; }
  .ms-line2 { flex: 1; min-width: 0; margin: 0; font-weight: 700; font-size: clamp(1.1rem, 5.2vw, 1.5rem); line-height: 1.12; color: var(--text); min-height: 2.24em; display: flex; align-items: center; }
  .ms-shout { flex: none; width: 74px; height: 60px; padding: 0; background: var(--orange); border: 4px solid var(--ink); border-radius: 20px; box-shadow: 0 5px 0 var(--ink); line-height: 0; }
  .ms-shout svg { width: 56px; height: 46px; overflow: visible; } .ms-shout:active { transform: translateY(4px); box-shadow: 0 1px 0 var(--ink); }
  .ms-tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .ms-tab { height: 44px; padding: 0 4px; font-weight: 700; font-size: min(1.05rem, 4.6vw); line-height: 1; overflow: hidden; color: var(--text); background: var(--surface); border: 3px solid var(--ink); border-radius: 14px; }
  .ms-tab.on { background: var(--teal); color: #fff; text-shadow: 0 2px 0 rgba(0, 0, 0, .3); }
  .ms-plates { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); grid-auto-rows: 46px; gap: 5px; min-height: 97px; align-content: start; }
  .ms-plate { position: relative; min-width: 0; padding: 0; line-height: 0; background: #fff; border: 3px solid var(--ink); border-radius: 13px; overflow: hidden; display: grid; place-items: center; }
  .ms-plate svg { width: 100%; height: 38px; } .ms-plate.on { box-shadow: 0 0 0 4px #ff9f1c; z-index: 1; }
  .ms-plate.none { opacity: .42; } .ms-plate.more { border-style: dashed; background: rgba(120, 110, 170, .16); font-size: 1.35rem; line-height: 1; }
  @media (max-aspect-ratio: 1/1) { .ms-call.show .ms-plates { display: none; } }   /* the act takes the room of the plates; a tab brings them back */
  @media (min-aspect-ratio: 1/1) {
    .ms-call { grid-template-rows: none; grid-template-columns: minmax(0, 1fr) clamp(262px, 44%, 330px); }
    .ms-board { border-top: 0; border-left: 4px solid var(--ink); border-radius: 22px 0 0 22px; align-content: center; }
    .ms-tab { font-size: min(1.05rem, 2.5vw); } .ms-res b { font-size: min(1.15rem, 2.9vw); }
    .ms-line2 { font-size: clamp(1.05rem, 3vw, 1.4rem); min-height: 3.36em; }
    .ms-plates { grid-template-columns: repeat(5, minmax(0, 1fr)); min-height: 148px; }
  }`;

  // The three wings: the door and the classrooms, the gym, the observatory. Windows are places for her monsters.
  const box = (d, c, w) => `<path d="${d}" fill="${c}" ${o(w)}/>`;
  const WINGS = [
    { wins: [[9.4, 49], [75.2, 49]], art: `${box('M18 58 H342 V149 H18 z', '#ffd9a0')}${box('M6 62 L32 36 H328 L354 62 z', '#e5684a')}${box('M116 62 V40 L180 6 L244 40 V149 H116 z', '#ffe6bf')}${box('M106 44 L180 2 L254 44 L246 53 L180 17 L114 53 z', '#e5684a')}
      ${eyes(2, '', [[159, 46, 11], [201, 46, 11]])}${box('M144 149 V96 a36 32 0 0 1 72 0 V149 z', '#7b2550')}<path d="M149 80 l9 15 10 -20 12 18 12 -18 10 20 9 -15" fill="#fff" ${o(3)}/>` },
    { wins: [[11, 47], [42.3, 47], [73.6, 47]], art: `${box('M22 60 H338 V149 H22 z', '#c8efdc')}${box('M10 64 Q180 -28 350 64 z', '#3fae9a')}<path d="M94 38 Q180 4 266 38" fill="none" ${o(3)}/>${box('M172 14 V-4 H204 L196 4 L204 12 H172 z', '#ff6fb5', 3)}<path d="M22 138 H338" ${o(3)}/>` },
    { wins: [[11, 49], [42.3, 53], [73.6, 49]], art: `${box('M18 62 H342 V149 H18 z', '#ddd0ff')}${box('M6 66 L30 44 H330 L354 66 z', '#6f4fd0')}${box('M124 149 V52 H236 V149 z', '#efe7ff')}${box('M116 54 a64 50 0 0 1 128 0 z', '#4aa3ff')}${box('M180 26 L238 -4 L247 12 L192 42 z', '#ffe066')}${eyes(2, '', [[158, 36, 9]])}` },
  ];

  function mount(stage, api) {
    const ids = DEF.prizes.map((p) => p.id), els = {}, parts = Math.ceil(ids.length / PER);
    let page = 0, dead = false, S = null, A = null, mine = [], crowd = [], rest = [], sayT = 0;
    stage.innerHTML = `<style>${css}</style><div class="ms"><div class="ms-hill"></div><div class="ms-line">${WINGS.slice(0, parts).map((w, p) => `<div class="ms-part" style="left:${p * 100}%"><div class="ms-house"><svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${w.art}</svg>${
      w.wins.map(([x, y]) => `<button class="ms-win off" tabindex="-1" style="left:${x}%;top:${y}%"></button>`).join('')}${p ? '' : `<button class="ms-door"><b hidden></b></button>`}</div></div>`).join('')}</div>
      <div class="yard-nav"><button data-turn="-1" aria-label="⬅️">◀</button><span></span><button data-turn="1" aria-label="➡️">▶</button></div></div>`;
    const root = stage.querySelector('.ms'), line = root.querySelector('.ms-line'), nav = root.querySelector('.yard-nav'), partEls = [...root.querySelectorAll('.ms-part')];
    ids.forEach((id, i) => {
      const el = (els[id] = api.prize(id)), [x, y] = SPOTS[i % PER];
      el.classList.add('ms-p');
      el.style.cssText = `--x:${x};--y:${y};--wx:${WIDE[i % PER]};z-index:${Math.round(y)}`;
      partEls[Math.floor(i / PER)].appendChild(el);
    });
    const pageOf = (id) => Math.floor(ids.indexOf(id) / PER);

    // Whatever they were riding, they are back in their row
    function settle() {
      scene.epoch++;
      hush();
      crowd.forEach((m) => { if (m.anim) { m.anim.cancel(); m.anim = null; } m.x = m.y = 0; m.el.classList.remove('bub'); m.el.style.zIndex = ''; });
    }
    // ---------- Which wing she is looking at. Her monsters come along ----------
    function turn(to, now_) {
      const was = page;
      page = Math.max(0, Math.min(parts - 1, to));
      line.style.transition = now_ || M.calm ? 'none' : '';
      line.style.transform = `translateX(${-100 * page}%)`;
      nav.querySelector('span').innerHTML = Array.from({ length: parts }, (_, i) => `<i class="${i === page ? 'on' : ''}"></i>`).join('');
      nav.querySelectorAll('button').forEach((b) => { b.disabled = b.dataset.turn < 0 ? !page : page === parts - 1; });
      if (was === page) return;
      settle();
      const d = page > was ? 1 : -1;
      crowd.forEach((m, i) => {
        if (!now_ && !M.calm) { m.el.animate([{ translate: `${d * 60}px 0` }, { translate: '0 0' }], { duration: 450 + i * 60, easing: 'ease-out' }); steps(m, 450 + i * 60); }
      });
      windows();
    }
    nav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { M.sounds.flip(); turn(page + Number(b.dataset.turn)); } });
    let sx = null, swiped = false;
    root.addEventListener('pointerdown', (e) => { sx = e.clientX; swiped = false; });
    const lift = (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 45) { swiped = true; setTimeout(() => { swiped = false; }, 80); M.sounds.flip(); turn(page + (dx < 0 ? 1 : -1)); } };
    root.addEventListener('pointerup', lift);
    root.addEventListener('pointercancel', () => { sx = null; });
    root.addEventListener('click', (e) => { if (swiped) { e.stopPropagation(); e.preventDefault(); } }, true);

    // ---------- Her monsters ----------
    const steps = (m, ms) => { const n = Math.max(1, Math.round(ms / 170)); m.body.animate(Array.from({ length: n * 2 + 1 }, (_, i) => ({ transform: i % 2 ? `translateY(-14%) rotate(${i % 4 === 1 ? 5 : -5}deg)` : 'none' })), { duration: ms }); };
    const hop = (m, high, delay) => { if (!M.calm) m.body.animate([{ transform: 'none' }, { transform: 'scale(1.1, .84)' }, { transform: `translateY(${-(high || 30)}%) scale(.95, 1.07)` }, { transform: 'scale(1.1, .88)' }, { transform: 'none' }], { duration: 560, delay: delay || 0, easing: 'ease-in-out' }); };
    // A place of a thing, as px from this monster's own place
    function toPx(m, host, x, y) {
      const r = host.getBoundingClientRect(), s = root.getBoundingClientRect(), h = m.el.offsetHeight;
      return { x: r.left - s.left + x / 100 * r.width - (m.el.offsetLeft + m.el.offsetWidth / 2), y: r.bottom - s.top - y / 100 * r.width - (m.el.offsetTop + h * 0.96) };
    }
    function glide(m, frames, ms, last, opts) {
      const old = m.anim, a = (m.anim = m.el.animate(frames, { duration: ms, fill: 'forwards', easing: 'linear', ...opts }));
      if (old) old.cancel();
      m.x = last.x; m.y = last.y;
      return ended(a, ms + ((opts && opts.delay) || 0));
    }
    const px = (p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`;
    const scene = {
      epoch: 0,
      has: (host) => root.contains(host) && crowd.length > 0,
      // how far the edges of the scene are, in % of the thing's width
      room(host) { const r = host.getBoundingClientRect(), s = root.getBoundingClientRect(); return { left: (r.right - s.left) / r.width * 100, right: (s.right - r.left) / r.width * 100 }; },
      call(n, host) {
        const r = host.getBoundingClientRect(), x = r.left + r.width / 2, far = (m) => { const q = m.el.getBoundingClientRect(); return Math.abs(q.left + q.width / 2 - x); };
        const go = crowd.filter((m) => m.free).sort((a, b) => far(a) - far(b)).slice(0, n);
        go.forEach((m) => { m.free = false; A.stop(m.body); m.body.innerHTML = A.svg(m.s); });
        hush();
        return go;
      },
      run(m, host, [x, y]) {
        const to = toPx(m, host, x, y), d = Math.hypot(to.x - m.x, to.y - m.y), ms = Math.max(240, Math.min(720, d * 2.6));
        m.el.style.zIndex = '112';
        steps(m, ms);
        return glide(m, [{ translate: `${m.x}px ${m.y}px` }, { translate: px(to) }], ms, to, { easing: 'ease-in-out' });
      },
      ride(m, host, path, ms, delay, bubble) {
        const at = path.map(([t, x, y, r, s, sq]) => ({ t, p: toPx(m, host, x, y), r: r || 0, s: s || 1, q: sq || 1 }));
        if (bubble) bubble.forEach((t, k) => api.after(delay + ms * t, () => m.el.classList.toggle('bub', !k && !m.free)));
        return glide(m, at.map((f) => ({ offset: Math.min(1, f.t), translate: px(f.p), rotate: `${f.r}deg`, scale: `${(f.s / Math.sqrt(f.q)).toFixed(3)} ${(f.s * f.q).toFixed(3)}` })), ms, at[at.length - 1].p, { delay });
      },
      async home(m) {
        const d = Math.hypot(m.x, m.y), ms = Math.max(240, Math.min(720, d * 2.6));
        m.el.classList.remove('bub');
        steps(m, ms);
        await glide(m, [{ translate: `${m.x}px ${m.y}px` }, { translate: '0px 0px' }], ms, { x: 0, y: 0 }, { easing: 'ease-in-out' });
        if (m.anim) { m.anim.cancel(); m.anim = null; }
        m.el.style.zIndex = '';
      },
      cheer(but) { crowd.filter((m) => !but || !but.includes(m)).forEach((m, i) => { hop(m, 34, i * 80); hop(m, 34, 600 + i * 80); }); root.querySelectorAll('.ms-win:not(.off) > svg').forEach((g) => g.animate([{ transform: 'none' }, { transform: 'translateY(-14%)' }, { transform: 'none' }], { duration: 380, iterations: 3 })); },
    };
    const visible = () => partEls[page].querySelectorAll('.ms-win');
    function windows() {
      if (!A) return;
      const wins = [...visible()];
      wins.forEach((w, i) => {
        const m = i < Math.min(wins.length, rest.length, SEEN - crowd.length) ? rest[(page * wins.length + i) % rest.length] : null;
        w._m = m;
        w.classList.toggle('off', !m);
        w.innerHTML = m ? A.svg(m, { box: '10 -34 180 230' }) : '';
      });
    }
    function people() {
      const read = (k) => { const v = M.store.get(k, []); return Array.isArray(v) ? v.filter((m) => m && m.s && typeof m.s === 'object').map((m) => m.s) : []; };
      const hers = [...read('mellis.monsters.waiting'), ...read('mellis.monsters.album')];
      mine = hers.length < 3 ? [...hers, ...HOUSE.slice(0, 3 - hers.length)] : hers;
      // the two newest are always there; the others take turns, a different few at every visit
      const show = [...mine.slice(0, 2), ...M.shuffle(mine.slice(2))], n = Math.min(YARD, Math.max(3, Math.ceil(mine.length * 0.6)));
      rest = show.slice(n, n + 9);
      crowd = show.slice(0, n).map((s, i) => {
        const el = document.createElement('button'), [x0, y] = HOME[i], x = n < 5 ? 11 + i * (56 / (n - 1)) : x0;
        el.className = 'ms-m';
        el.style.cssText = `--x:${x};--y:${y};z-index:${Math.round(y)}`;
        el.setAttribute('aria-label', S.describe(s));
        el.innerHTML = `<div class="ms-b lively">${A.svg(s)}</div>`;
        root.appendChild(el);
        return { s, el, body: el.firstElementChild, free: true, x: 0, y: 0, anim: null };
      });
      const count = root.querySelector('.ms-door b');
      count.hidden = !hers.length;
      count.textContent = `👾 ${hers.length}`;
      windows();
      crowd.forEach((m, i) => hop(m, 26, i * 110));
    }

    // One of them says something in English, over its head
    function hush() { clearTimeout(sayT); stage.querySelectorAll('.ms-say').forEach((b) => b.remove()); }
    function tell(el, text) {
      hush();
      const b = document.createElement('p'), r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
      b.className = 'ms-say'; b.lang = 'en'; b.textContent = text;
      b.style.margin = 0;
      stage.appendChild(b);
      b.style.left = `${Math.max(6, Math.min(s.width - b.offsetWidth - 6, r.left - s.left + r.width / 2 - b.offsetWidth / 2))}px`;
      b.style.top = `${Math.max(4, r.top - s.top - b.offsetHeight - 10)}px`;
      sayT = setTimeout(() => b.remove(), 3000);
      M.speak(text, 'en', { rate: 0.85 });
    }
    function own(m) {                                        // what this one can do, likes or feels: one of its own things
      const s = m.s, acts = ['can', 'cant', 'likes', 'nolikes', 'feel'].filter((k) => s[k] && S.wordOf(S.keyOf(k, s[k])));
      const k = acts.length ? M.pick(acts) : 'can', id = acts.length ? s[k] : 'hop';
      m.free = false;
      m.el.style.zIndex = '112';
      M.sounds.pop();
      tell(m.el, S.say(k, id));
      A.perform(m.body, s, k, id).then((whole) => { if (!whole || dead) return; m.body.innerHTML = A.svg(s); m.free = true; m.el.style.zIndex = ''; });
    }
    root.addEventListener('click', (e) => {
      const el = e.target.closest('.ms-m'), win = e.target.closest('.ms-win');
      if (el) { const m = crowd.find((c) => c.el === el); if (m && m.free) own(m); return; }
      if (win && win._m) {
        M.sounds.boing();
        win.firstElementChild.animate([{ transform: 'none' }, { transform: 'translateY(-20%) rotate(-8deg)' }, { transform: 'none' }, { transform: 'translateY(-20%) rotate(8deg)' }, { transform: 'none' }], { duration: M.calm ? 1 : 900 });
        tell(win, win._m.feel ? S.say('feel', win._m.feel).replace(/^It's/, "Hello! I'm") : 'Hello!');
        return;
      }
      if (e.target.closest('.ms-door')) { M.sounds.pop(); location.href = `${W.BASE}games/monsters/index.html${mine.some((s) => !HOUSE.includes(s)) ? '#album' : ''}`; }
    });
    // Now and then one of them plays by itself with something that works (no sound), or hops
    api.every(6500, () => {
      if (M.calm || calling || !crowd.length || crowd.some((c) => !c.free)) return;   // one game at a time
      const ready = ids.slice(page * PER, page * PER + PER).filter((id) => api.levels[id] > 1 && !els[id].dataset.moved && !api.away.includes(id));
      if (ready.length && Math.random() < 0.75) {
        const id = M.pick(ready);
        if (window.WorldLife) window.WorldLife.wake(els[id]);
        use(id, els[id].firstElementChild, 2, true);
      } else { const m = M.pick(crowd.filter((c) => c.free)); if (m) hop(m, 40); }
    });

    // What the megaphone is for, until she has used it once
    function hint() {
      const b = document.createElement('p');
      b.className = 'ms-hint kit-bubble pop'; b.dataset.tail = 'right'; b.textContent = M.t(TXT.mega);
      root.appendChild(b);
      api.say(TXT.mega);
      setTimeout(() => b.remove(), 4000);
    }

    // ---------- Start: the scene stands at once, her monsters come in as soon as the game's drawings are here ----------
    let calling = false, call = null;
    const next = api.target();
    turn(next ? pageOf(next.id) : 0, true);
    playing(scene);
    root.querySelector('.ms-door').setAttribute('aria-label', M.t(TXT.door));
    bring().then(() => {
      if (dead) return;
      S = window.MonsterSchool; A = window.MonsterArt;
      people();
      const b = document.createElement('button');
      b.className = 'ms-mega';
      b.setAttribute('aria-label', M.t(TXT.megaName));
      b.innerHTML = MEGA;
      root.appendChild(b);
      call = megaphone({ stage, api, S, A, mine, hush });
      // the yard rests while she calls
      b.addEventListener('click', () => { api.set('mega', 1); settle(); M.hush(); document.querySelectorAll('.w-say, .ms-hint').forEach((x) => x.remove()); M.sounds.pop(); calling = true; root.style.display = 'none'; call.open(() => { calling = false; root.style.display = ''; }); });
      if (!api.get('mega', 0)) { const t = api.every(3500, () => { clearInterval(t); if (!calling) hint(); }); }
    }).catch((e) => console.error(e));
    return {
      arrive(id, level) {
        turn(pageOf(id), true);
        if (level === 1) api.after(300, () => scene.cheer());
        return api.paint(els[id]);
      },
      destroy() { dead = true; scene.epoch++; if (playing() === scene) playing(null); clearTimeout(sayT); if (call) call.stop(); },
    };
  }
  // The game's own files, once
  let brought = null;
  function bring() {
    if (window.MonsterArt) return Promise.resolve();
    const js = (f) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `${W.BASE}games/monsters/${f}`; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(`${f} did not load`)); }; document.head.appendChild(s); });
    const css2 = document.createElement('link');
    css2.rel = 'stylesheet'; css2.href = `${W.BASE}games/monsters/monsters-acts.css`;
    if (!brought) document.head.appendChild(css2);
    return (brought = brought || js('monsters-data.js').then(() => js('monsters-art.js')).catch((e) => { brought = null; throw e; }));
  }

  // ---------- The megaphone ----------
  const MEGA = `<svg viewBox="0 0 100 82" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M20 50 l6 24 h14 l-5 -22" fill="#fff" ${o()}/><path d="M6 34 Q2 42 8 52 L28 54 L68 74 V8 L28 30 z" fill="#ff5a5a" ${o()}/><ellipse cx="68" cy="41" rx="9" ry="33" fill="#7bdff2" ${o()}/><path d="M84 26 Q92 41 84 56" fill="none" ${o(5)}/><path d="M92 14 Q106 41 92 68" fill="none" ${o(5)}/></svg>`;
  const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
  // The plates, in the order she gets them. What it is like: only what some monster of hers has.
  const PARTS = ['top:horns', 'eyes:3', 'back:wings', 'mouth:smile', 'eyes:1', 'pattern:spots', 'top:hat', 'back:tail', 'mouth:teeth', 'size:big', 'arms:4', 'top:ears', 'size:small', 'top:bow', 'wear:boots', 'wear:scarf', 'wear:tshirt', 'pattern:stripes', 'mouth:tongue',
    'feel:happy', 'feel:sad', 'feel:angry', 'feel:scared', 'arms:6', 'wear:dress', 'wear:trousers', 'wear:gloves', 'eyes:2', 'eyes:4', 'eyes:5'];
  const DO = ['can:hop', 'can:fly', 'food:cake', 'can:dance', 'can:climb', 'food:soup', 'can:football', 'can:bike', 'food:apples', 'can:draw', 'can:catch', 'food:bananas', 'can:read'];
  const ROOM = 13;                                            // plates in one tab: two rows
  // The order in English: who, and what they have to do
  function order(S, color, part, act) {
    const [kind, id] = part ? part.split(':') : [], w = part && S.wordOf(part).en;
    const before = [kind === 'feel' || kind === 'size' ? w : '', color ? S.wordOf(color).en : ''].filter(Boolean);
    const after = !part || kind === 'feel' || kind === 'size' ? '' : kind === 'wear' ? ` wearing ${w}` : ` with ${w}`;
    const who = [...before, `monsters${after}`].join(' ');
    const [what, thing] = act.split(':'), en = S.wordOf(act).en;
    const verb = what === 'food' ? `${thing === 'milk' ? 'drink' : 'eat'} the ${en}` : thing === 'catch' ? 'catch the ball' : en;
    return { who, id, text: `${who[0].toUpperCase()}${who.slice(1)}, ${verb}!` };
  }
  // What happened, in English: yes = how many did it (or liked it), no = how many did not
  function report(S, act, yes, no) {
    const [what] = act.split(':'), en = S.wordOf(act).en, food = what === 'food', many = (n) => n !== 1, low = (n) => NUM[n].toLowerCase();
    const good = (n) => (food ? `${many(n) ? 'like' : 'likes'} ${en}` : `can ${en}`), bad = (n) => (food ? `${many(n) ? "don't" : "doesn't"} like ${en}` : `can't ${en}`);
    if (!no) return `${many(yes) ? 'They' : 'It'} ${good(yes)}!`;
    if (!yes) return `${many(no) ? 'They' : 'It'} ${bad(no)}!`;
    return `${NUM[yes]} ${good(yes)}, but ${low(no)} ${food ? (many(no) ? "don't" : "doesn't") : "can't"}!`;
  }
  // Who comes: the ones with something to show first (it says they can, or they can't), then the newest
  function match(S, all, keys, act) {
    const [what, id] = act.split(':'), sure = (s) => (what === 'food' ? s.likes === id || s.nolikes === id : s.can === id || s.cant === id || (id === 'fly' && s.back === 'wings'));
    const them = all.filter((s) => keys.every((k) => S.has(s, k)));
    return [...them.filter(sure), ...them.filter((s) => !sure(s))].map((s) => ({ s, ok: what === 'food' ? s.nolikes !== id : S.able(s, id) }));
  }

  function megaphone({ stage, api, S, A, mine, hush }) {
    const have = () => Object.values(api.levels).filter(Boolean).length;
    let el = null, cast = [], tab = 'color', color = '', part = '', act = 'can:hop', turnNo = 0, onClose = null, dead = false;
    const pics = {};
    const pic = (key) => (pics[key] = pics[key] || (() => {
      const [kind, id] = key.split(':'), v = /^\d+$/.test(id) ? +id : id, base = { eyes: 2, arms: 2, size: 'normal', color: 'yellow' };
      if (kind === 'color') return `<svg viewBox="0 0 50 50"><path d="M25 5 C39 3 47 14 44 26 C42 40 34 46 24 45 C12 46 4 37 6 24 C6 12 13 6 25 5 z" fill="${S.wordOf(key).hex}" ${o(3)}/></svg>`;
      if (kind === 'can' || kind === 'food') return A.icon(kind, id);
      const crop = { top: '15 -34 170 112', mouth: '50 112 100 56', pattern: '30 30 140 180', size: '-10 -40 220 260', feel: '28 44 144 118', eyes: '30 50 140 90', arms: '-14 80 228 130', back: '-24 10 248 210', wear: '-6 108 212 108' }[kind];
      return A.svg(kind === 'pattern' ? { ...base, pattern: id, pcolor: 'purple' } : kind === 'wear' ? { ...base, wear: [id] } : kind === 'mouth' ? { mouth: id, color: 'yellow' } : { ...base, [kind]: v }, { box: crop });
    })());
    const got = (key) => mine.some((s) => S.has(s, key));
    const plates = {
      color: () => S.LISTS.color.map((c) => `color:${c.id}`).filter(got), part: () => PARTS.filter(got), act: () => DO,
    };
    const start = { color: 3, part: 3, act: 3 };               // and one more of each with every prize
    const count = (t) => Math.min(ROOM, plates[t]().length, start[t] + have());
    const word = (key) => S.wordOf(key).en;

    function draw() {
      const all = plates[tab](), n = count(tab), on = { color, part, act }[tab];
      el.querySelector('.ms-line2').textContent = order(S, color, part, act).text;
      el.querySelectorAll('.ms-tab').forEach((b) => { const t = b.dataset.t, v = { color, part, act }[t]; b.classList.toggle('on', t === tab); b.textContent = v ? word(v) : { color: '🎨', part: '👀', act: '🤸' }[t]; });
      el.querySelector('.ms-plates').innerHTML = all.slice(0, n).map((k) => {
        const keys = tab === 'color' ? [k, part] : tab === 'part' ? [color, k] : [];
        const none = keys.length && !mine.some((s) => keys.filter(Boolean).every((x) => S.has(s, x)));
        return `<button class="ms-plate${k === on ? ' on' : ''}${none ? ' none' : ''}" data-k="${k}" aria-label="${word(k)}" aria-pressed="${k === on}">${pic(k)}</button>`;
      }).join('') + (n < Math.min(ROOM, all.length) ? `<button class="ms-plate more" data-more aria-label="🎁">🎁</button>` : '');
    }
    const say = (text) => new Promise((r) => { M.speak(text, 'en', { rate: 0.85, onend: r }); setTimeout(r, 5000); });

    // The field: up to eight, in the rows that let them be biggest. `front`: the ones who answer stand near and big, with room
    // for their act; the others make a ring behind them and look on
    let front = [], size0 = '';
    const RING = [[], [[0.12, 0.3], [0.88, 0.3], [0.25, 0.5], [0.75, 0.5], [0.09, 0.56], [0.91, 0.56], [0.5, 0.58]], [[0.5, 0.36], [0.09, 0.5], [0.91, 0.5], [0.34, 0.56], [0.66, 0.56], [0.5, 0.6]]];
    function lay(ms) {
      const f = el.querySelector('.ms-field'), w = f.clientWidth, h = f.clientHeight, n = cast.length;
      size0 = `${w} ${h}`;
      const [size, rows, cols, step] = [[1, 0.73, 0], [2, 0.52, 0.35], [3, 0.4, 0.25]].map(([r, tall, up]) => { const c = Math.ceil(n / r); return [Math.min(w / (0.66 * (c - 1) + 0.9), h * tall, 230), r, c, up]; }).reduce((best, x) => (x[0] > best[0] + 1 ? x : best));
      const gap = cols > 1 ? Math.min((w - size * 0.9) / (cols - 1), size * 1.1) : 0;
      if (!front.length) {
        cast.forEach((c, i) => {
          const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols);
          place(c, w / 2 + (i % cols - (inRow - 1) / 2 + (rows === 1 ? 0 : row % 2 ? 0.05 : -0.05)) * gap, h * (0.02 + row * step), size, 4 - row, ms, h);
        });
        return;
      }
      const v = A.view([act.startsWith('food') ? ['likes', ''] : act.split(':')]), k = front.length;
      const big = Math.max(size, 200 * Math.min(w / ((v.x1 - v.x0) * (k > 1 ? 1.6 : 1)), h * 0.98 / (210 + v.head * 0.6)));
      front.forEach((c, i) => place(c, k > 1 ? w * (0.27 + 0.46 * i) : w / 2 - big / 200 * ((v.x0 + v.x1) / 2 - 100), h * 0.01, big, 10, ms, h));
      const byX = (a, b) => a.x - b.x, others = cast.filter((c) => !front.includes(c)).sort(byX), small = Math.min(size * 0.8, h * 0.36);
      RING[k].slice(0, others.length).map(([x, y]) => ({ x, y })).sort(byX).forEach((p, i) => place(others[i], w * p.x, h * p.y, small, Math.round(9 - p.y * 10), ms, h));
    }
    // It stands there from now on (its real size, so the drawing stays sharp) and is seen to walk from where it was
    function place(c, x, bottom, size, z, ms, h) {
      const was = c.at;
      c.at = { x, size, feet: h - bottom - size * 0.05 };     // the feet from the top: the field grows downwards
      c.x = x;
      c.el.style.cssText = `width:${size}px;left:${x - size / 2}px;bottom:${bottom}px;z-index:${z}`;
      if (c.trip) { c.trip.cancel(); c.trip = null; }
      if (!was || !ms || M.calm || (Math.abs(was.x - x) < 2 && Math.abs(was.size - size) < 2 && Math.abs(was.feet - c.at.feet) < 2)) return;
      c.trip = c.el.animate([{ translate: `${was.x - x}px ${was.feet - c.at.feet}px`, scale: was.size / size }, { translate: '0 0', scale: 1 }], { duration: ms, easing: 'ease-in-out' });
      stride(c, ms, 0);
    }
    function add(s) {
      const b = document.createElement('button');
      b.className = 'ms-who';
      b.setAttribute('aria-label', S.describe(s));
      b.innerHTML = `<div class="ms-b lively">${A.svg(s)}</div>`;
      el.querySelector('.ms-field').appendChild(b);
      return { s, el: b, body: b.firstElementChild };
    }
    // Bigger field, or the plates back
    function room(big) {
      const board = el.querySelector('.ms-board'), was = board.getBoundingClientRect().top;
      if (el.classList.contains('show') === big) return;
      el.classList.toggle('show', big);
      const d = was - board.getBoundingClientRect().top;
      if (d && !M.calm) board.animate([{ translate: `0 ${d}px` }, { translate: '0 0' }], { duration: 320, easing: 'ease-in-out' });
      if (!big) lay(320);
    }
    const stride = (c, ms, delay) => { const n = Math.max(2, Math.round(ms / 160)); c.body.animate(Array.from({ length: n * 2 + 1 }, (_, i) => ({ transform: i % 2 ? `translateY(-14%) rotate(${i % 4 === 1 ? 6 : -6}deg)` : 'none' })), { duration: ms, delay: delay || 0 }); };
    const walk = (c, from, to, ms, delay) => {
      if (M.calm) return Promise.resolve();
      stride(c, ms, delay);
      return ended(c.el.animate([{ translate: `${from}px 0` }, { translate: `${to}px 0` }], { duration: ms, delay: delay || 0, easing: 'ease-in-out', fill: 'both' }), ms + (delay || 0));
    };
    const still = (c) => { A.stop(c.body); c.body.innerHTML = A.svg(c.s); };
    const result = (text, more) => { el.querySelector('.ms-res').innerHTML = text ? `<b lang="en">${text}</b>${more || ''}` : ''; };

    async function shout() {
      const my = ++turnNo, on = () => !dead && my === turnNo && !el.hidden, w = el.querySelector('.ms-field').clientWidth;
      const line = order(S, color, part, act), found = match(S, mine, [color, part].filter(Boolean), act);
      // at most eight: the ones called, and somebody who looks round
      const them = found.slice(0, mine.length > found.length ? SEEN - 2 : SEEN), [what, id] = act.split(':');
      result('');
      el.querySelectorAll('.ms-weed').forEach((b) => b.remove());
      cast.forEach((c) => { still(c); c.el.getAnimations().forEach((a) => a.cancel()); });
      if (!M.calm) el.querySelector('.ms-shout svg').animate([{ transform: 'none' }, { transform: 'rotate(-14deg) scale(1.25)' }, { transform: 'rotate(8deg) scale(1.2)' }, { transform: 'none' }], { duration: 700 });
      [523, 784].forEach((f, i) => W.note(f, i * 0.13, 0.2, 'square', 0.06));
      const spoken = say(line.text);
      front = []; lay(320);                                   // whoever was at the front goes back to the group
      cast.forEach((c, i) => { if (!M.calm) c.body.animate([{ transform: 'none' }, { transform: 'translateY(-16%) scale(.96, 1.06)' }, { transform: 'none' }], { duration: 360, delay: i * 40 }); });
      await Promise.all([Promise.race([spoken, nap(2600)]), nap(700)]);
      if (!on()) return;
      // who leaves to make room, who comes running
      const inside = cast.filter((c) => them.some((m) => m.s === c.s)), others = cast.filter((c) => !inside.includes(c)), newer = them.filter((m) => !cast.some((c) => c.s === m.s));
      const out = others.slice(0, Math.max(0, cast.length + newer.length - Math.min(SEEN, Math.max(cast.length, mine.length > SEEN ? SEEN : mine.length))));
      if (out.length) W.note(500, 0, 0.3, 'sine', 0.08, 260);
      await Promise.all(out.map((c, i) => walk(c, 0, c.x < w / 2 ? -c.x - 90 : w - c.x + 90, 480, i * 50)));
      if (!on()) return;
      const free = [];
      out.forEach((c) => { free.push(cast.indexOf(c)); c.el.remove(); });
      const come = newer.map((m) => { const c = add(m.s), at = free.shift(); if (at == null) cast.push(c); else cast[at] = c; return c; });
      lay(350);
      if (come.length) [0, 1, 2, 3, 4, 5].forEach((k) => W.note(220 + k * 30, k * 0.09, 0.07, 'triangle', 0.12));
      await Promise.all(come.map((c, i) => walk(c, c.x < w / 2 ? -c.x - 90 : w - c.x + 90, 0, 620, i * 90)));
      if (!on()) return;
      const doing = cast.filter((c) => them.some((m) => m.s === c.s)), idle = cast.filter((c) => !doing.includes(c));
      if (!doing.length) {                                    // nobody like that yet: not a mistake, an idea
        const text = `No ${line.who} yet!`;
        await nobody(idle);
        if (!on()) return;
        result(text, `<br><button data-make>➕ ${M.t(TXT.make)}</button>`);
        say(text);
        return;
      }
      // One of them comes to the front (two when some can and some can't) and does it, big; then the rest who were called join in
      const isOk = (c) => them.find((x) => x.s === c.s).ok, able = doing.filter(isOk), not = doing.filter((c) => !isOk(c)), yes = able.length, no = not.length;
      const play = (c) => A.perform(c.body, c.s, what === 'food' ? (isOk(c) ? 'likes' : 'nolikes') : isOk(c) ? 'can' : 'cant', id).then((whole) => { if (whole && on()) still(c); });
      front = [able[0], not[0]].filter(Boolean).slice(0, el.querySelector('.ms-field').clientWidth < 320 ? 1 : 2);   // sideways there is room for one
      room(true);
      lay(480);
      await nap(M.calm ? 0 : 500);
      if (!on()) return;
      const rest = doing.filter((c) => !front.includes(c)), mid = front.reduce((t, c) => t + c.x, 0) / front.length;
      const look = (c, i) => { if (M.calm) return; const d = c.x < mid ? 8 : -8; c.body.animate([{ transform: 'none' }, { transform: `rotate(${d}deg)`, offset: 0.12 }, { transform: `rotate(${d}deg) translateY(-7%)`, offset: 0.5 }, { transform: `rotate(${d}deg)`, offset: 0.88 }, { transform: 'none' }], { duration: rest.includes(c) ? 1100 : 2600, delay: i * 60 }); };
      cast.filter((c) => !front.includes(c)).forEach(look);
      if (yes) M.sounds[what === 'food' ? 'pop' : id === 'fly' ? 'whoosh' : 'boing'](); if (no) api.after(700, () => { if (on()) M.sounds.raspberry(); });
      const acts = front.map(play);
      await nap(1300);
      if (!on()) return;
      if (rest.length) { M.sounds.pop(); acts.push(...rest.map(play)); }
      const text = report(S, act, yes, no);
      result(text);
      const told = say(text);
      await Promise.all([...acts, Promise.race([told, nap(3200)])]);
      if (!on()) return;
      if (no) { api.after(900, () => { if (on()) room(false); }); return; }
      // all of them could: everybody jumps
      result(`${text} Hooray!`);
      say('Hooray!');
      M.sounds.match();
      M.confetti(['⭐', '🎉', '👾']);
      if (!M.calm) cast.forEach((c, i) => c.body.animate([{ transform: 'none' }, { transform: 'scale(1.1, .84)', offset: 0.2 }, { transform: 'translateY(-26%) scale(.95, 1.07)', offset: 0.55 }, { transform: 'scale(1.08, .9)', offset: 0.88 }, { transform: 'none' }], { duration: 520, delay: (i % 3) * 70, iterations: 3, easing: 'ease-in-out' }));
      api.after(3000, () => { if (on()) room(false); });
    }
    // Crickets, and a ball of dry grass that rolls by. They all watch it pass
    const WEED = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="50" cy="50" r="38" fill="#e2b873" opacity=".55"/><g fill="none" stroke-linecap="round">${[['#5f3b1a', 7], ['#c98d45', 3.4]].map(([c, w]) => `<g stroke="${c}" stroke-width="${w}"><ellipse cx="50" cy="50" rx="42" ry="20" transform="rotate(10 50 50)"/><ellipse cx="50" cy="50" rx="40" ry="24" transform="rotate(55 50 50)"/><ellipse cx="50" cy="50" rx="43" ry="18" transform="rotate(100 50 50)"/><ellipse cx="50" cy="50" rx="38" ry="26" transform="rotate(145 50 50)"/><ellipse cx="50" cy="50" rx="30" ry="12" transform="rotate(30 50 50)"/><ellipse cx="50" cy="50" rx="28" ry="14" transform="rotate(120 50 50)"/><path d="M8 34 l-10 -9 M92 30 l11 -6 M78 88 l7 11 M20 86 l-9 9 M52 7 l3 -11"/></g>`).join('')}</g></svg>`;
    async function nobody(all) {
      [0, 0.14, 0.7, 0.84, 1.5, 1.64].forEach((t) => W.note(1900, t, 0.07, 'square', 0.03));
      if (M.calm) { await nap(500); return; }
      const f = el.querySelector('.ms-field'), w = f.clientWidth, b = document.createElement('div'), ms = 2300;
      b.className = 'ms-weed'; b.innerHTML = WEED;
      f.appendChild(b);
      const s = b.offsetWidth, N = 12;
      b.animate(Array.from({ length: N + 1 }, (_, i) => ({ translate: `${-s + (w + 2 * s) * i / N}px ${i % 2 ? -s * (i % 4 === 1 ? 0.75 : 0.35) : 0}px`, easing: i % 2 ? 'ease-in' : 'ease-out' })), { duration: ms, fill: 'both' });
      b.firstElementChild.animate([{ rotate: '0deg' }, { rotate: '900deg' }], { duration: ms });
      all.forEach((c) => {                                    // to the left, and round as it goes by
        const t = Math.max(0.1, Math.min(0.8, (c.x + s) / (w + 2 * s)));
        c.body.animate([{ transform: 'none' }, { transform: 'rotate(-9deg)', offset: t * 0.5 }, { transform: 'rotate(-9deg)', offset: t }, { transform: 'rotate(9deg)', offset: t + 0.12 }, { transform: 'rotate(9deg)', offset: 0.95 }, { transform: 'none' }], { duration: ms });
      });
      await nap(ms);
      b.remove();
      if (all[0]) W.bits(all[0].el, ['❓'], 1, { up: true });
    }

    function build() {
      el = document.createElement('div');
      el.className = 'ms-call';
      el.hidden = true;
      el.innerHTML = `<div class="ms-field"><button class="ms-x" aria-label="${M.t(TXT.close)}">✕</button><div class="ms-res" role="status"></div></div>
        <div class="ms-board"><div class="ms-go"><p class="ms-line2" lang="en"></p><button class="ms-shout" aria-label="${M.t(TXT.megaName)}">${MEGA}</button></div>
        <div class="ms-tabs">${['color', 'part', 'act'].map((t) => `<button class="ms-tab" lang="en" data-t="${t}" aria-label="${M.t(TXT[t])}"></button>`).join('')}</div><div class="ms-plates"></div></div>`;
      stage.appendChild(el);
      el.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.matches('.ms-x')) { M.sounds.pop(); shut(); return; }
        if (b.matches('.ms-shout')) { shout(); return; }
        if (b.dataset.t) { M.sounds.flip(); tab = b.dataset.t; draw(); room(false); return; }
        if ('more' in b.dataset) { M.sounds.pop(); api.say(TXT.more, b); return; }
        if ('make' in b.dataset) { api.go(); return; }
        if (b.dataset.k) {
          const k = b.dataset.k;
          M.sounds.pop();
          if (tab === 'act') act = k; else if (tab === 'color') color = color === k ? '' : k; else part = part === k ? '' : k;
          draw();
          M.speak(word(k), 'en', { rate: 0.85 });
          return;
        }
        const c = cast.find((x) => x.el === b);
        if (c) { M.sounds.boing(); A.perform(c.body, c.s, 'alive', null, { ms: 1100 }).then((whole) => { if (whole) still(c); }); M.speak(S.describe(c.s), 'en', { rate: 0.85 }); }
      });
    }
    const resize = window.ResizeObserver && new ResizeObserver(() => { if (el && !el.hidden && size0 !== `${el.querySelector('.ms-field').clientWidth} ${el.querySelector('.ms-field').clientHeight}`) lay(); });
    function open(done) {
      onClose = done;
      document.querySelectorAll('.w-chip').forEach((c) => c.remove());
      if (!el) { build(); if (resize) resize.observe(el); }
      cast.forEach((c) => c.el.remove());
      front = [];
      el.querySelectorAll('.ms-weed').forEach((b) => b.remove());
      el.hidden = false;
      el.classList.remove('show');
      result('');
      cast = [...mine.slice(0, 2), ...M.shuffle(mine.slice(2))].slice(0, SEEN).map(add);
      // the first order is one that works: the newest of hers, as it is
      if (!color) { const k = `color:${mine[0].color}`; color = plates.color().slice(0, count('color')).includes(k) ? k : ''; }
      if (!S.wordOf(act)) act = 'can:hop';
      draw(); lay();
      cast.forEach((c, i) => { if (!M.calm) c.el.animate([{ translate: '0 -40px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 260, delay: i * 40, fill: 'backwards' }); });
    }
    function shut() { turnNo++; M.hush(); cast.forEach((c) => A.stop(c.body)); cast.forEach((c) => c.el.remove()); cast = []; el.hidden = true; if (onClose) onClose(); }
    return { open, stop() { dead = true; turnNo++; if (resize) resize.disconnect(); } };
  }
  // for the tests: the pure parts of the megaphone
  DEF.english = { order, report, match, PARTS, DO };
  W.mount('monsters', mount);
})();

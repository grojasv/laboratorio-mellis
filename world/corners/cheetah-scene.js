// The scene of cheetah: brought when she goes in (docs/WORLD.md, "Two files"). Its prizes and its building are in cheetah.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const { svg, path, group, art, face, star, icon, rainbow, land, byId, picture, readLap, tricks, prizes } = W.def('cheetah').own;
  const tap = L('Toca una peça!', '¡Toca una pieza!', 'Tap a piece!');
  const sprint = L('Corre, Chita!', '¡Corre, Chita!', 'Run, Chita!');

  // Clockwise from the starting flag. Sample the same smooth curve for the road
  // and Chita, so a change of orientation never takes her off the track.
  const anchors = [[17,15],[39,12],[61,12],[83,15],[89,38],[89,62],
    [83,85],[61,88],[39,88],[17,85],[11,62],[11,38]];
  function point(t) {
    const i = Math.floor(t), f = t - i;
    const [a,b,c,d] = [-1,0,1,2].map(n => anchors[(i+n+12)%12]);
    return [0,1].map(k => b[k] + .5*f*(c[k]-a[k] + f*(2*a[k]-5*b[k]+4*c[k]-d[k] +
      f*(3*b[k]-3*c[k]+d[k]-a[k]))));
  }
  const steps = 120;
  const course = Array.from({length: 12*steps}, (_, i) => point(i/steps));
  const lane = 'M' + course.filter((_,i) => i%12 === 0).map(([x,y]) => x.toFixed(2)+','+y.toFixed(2)).join(' ') + 'Z';
  function board() {
    return `<svg class="ct-land" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#fff3" d="M-200 10H0Q25 23 49 12T100 20H300V100H-200Z"/>
      <path fill="#47743b44" d="M-200 62H0Q20 50 50 70T100 55H300V100H-200Z"/>
      <g fill="none" stroke-linejoin="round">
        <path d="${lane}" stroke="#373254" stroke-width="17"/>
        <path d="${lane}" stroke="#fff4d5" stroke-width="15"/>
        <path d="${lane}" stroke="#ec6253" stroke-width="15" stroke-dasharray="3 3"/>
        <path d="${lane}" stroke="#706083" stroke-width="12"/>
        <path d="${lane}" stroke="#ffedb4" stroke-width=".92" stroke-dasharray="3 3"/>
        <g class="ct-lights" stroke-linecap="round" stroke-width="1.45" stroke-dasharray=".1 8">
          <path d="${lane}" stroke="#ffea6e" transform="translate(-10 -10) scale(1.2)"/>
          <path d="${lane}" stroke="#93f6ff" transform="translate(-7 -7) scale(1.14)"/>
        </g>
        <g transform="translate(9.7 24) rotate(30)" stroke-width="2.8" stroke-dasharray="2.8 2.8">
          <path d="M-6 0h12m-12 2.8h12" stroke="#fff" stroke-dasharray="none"/>
          <path d="M-6 0h11.2m-8.4 2.8h9" stroke="#322953"/>
        </g>
      </g>
    </svg>`;
  }
  const css = `
  .ct-toy { height:100%; display:grid; grid-template-rows:minmax(0,1fr) auto; user-select:none; touch-action:none; }
  .ct-board { position:relative; margin:auto; width:min(100%,74dvh); height:100%; }
  .ct-land { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .ct-toy button { padding:0; border:0; background:none; touch-action:none; }
  .ct-toy .ct-socket { width:46px; height:46px; position:absolute; translate:-50% -50%; border-radius:50%; color:#fff9d6; font-size:26px; }
  .ct-socket.ct-next, .ct-socket.ct-hover { background:#ffc73e; color:#47345c; border:3px solid #fff; box-shadow:0 3px 0 #373254; font-weight:bold; }
  .ct-stand { position:relative; display:grid; grid-template-columns:repeat(6,1fr); gap:4px 1px; border-top:4px solid #453963; background:#ffd88c; padding:6px; justify-items:center; }
  .ct-well { width:clamp(56px,15.6vw,86px); aspect-ratio:1; border-radius:32%; background:#fff3ce; box-shadow:inset 0 3px 1px #b47236aa; display:grid; place-items:center; }
  .ct-well:empty::after { content:''; width:65%; height:65%; background:var(--imprint) center/contain no-repeat; filter:brightness(0); opacity:.12; }
  .ct-toy .ct-piece { position:relative; display:block; width:100%; aspect-ratio:1; z-index:2; cursor:grab; }
  .ct-toy .ct-placed { position:absolute; width:clamp(56px,17vw,86px); translate:-50% -50%; }
  .ct-toy .ct-stand.ct-return { box-shadow:inset 0 0 0 5px #5effc3; }
  .ct-toy .ct-well.ct-home { background:#fffba8; box-shadow:inset 0 0 0 4px #098163, 0 0 12px #fff775; }
  .ct-toy .ct-well.ct-home::after { opacity:1; filter:none; width:80%; height:80%; }
  .ct-toy .ct-held { z-index:140; filter:drop-shadow(0 6px 6px #392d5480); }
  /* Even a prize walking about the island can be underneath Chita. */
  .ct-toy .ct-car { position:absolute; top:0; left:0; z-index:130; width:clamp(54px,16vw,86px); aspect-ratio:1; will-change:transform; }
  .ct-car svg { width:100%; display:block; overflow:visible; }
  .ct-car::before { content:''; position:absolute; background:#36234855; width:60%; height:21%; border-radius:50%; left:18%; bottom:0; z-index:-1; }
  .ct-car.ct-fast:not(.ct-ready)::after { content:'⚡'; font-size:25px; position:absolute; top:0; right:-8%; }
  .ct-car.ct-ready::after { content:'▶︎'; position:absolute; right:0; bottom:0; width:23px; line-height:23px; font-size:15px; color:white; background:#008567; border:2px solid white; border-radius:50%; rotate:var(--upright); }
  .ct-car i { position:absolute; bottom:0; left:-6%; font-style:normal; font-size:16px; }
  .ct-toy .ct-show { position:absolute; inset:21.5% 21%; container-type:size; overflow:hidden; border:3px solid #5b9449; border-radius:27%; background:linear-gradient(#89dcff,#fffbd4 69%,#a2db58 69%); box-shadow:0 4px 0 #457341; }
  .ct-show::before { content:''; position:absolute; left:10%; top:13%; height:18%; aspect-ratio:1; border-radius:50%; background:#fff47a; box-shadow:0 0 0 5px #fff5b079; }
  .ct-show b { position:absolute; left:0; right:0; bottom:6%; font-size:min(1rem,4vw); line-height:1; color:#373254; }
  .ct-show svg:not(.w-crown,.ct-arch) { display:block; overflow:visible; width:100%; height:auto; }
  .ct-star,.ct-hero,.ct-extra,.ct-fx { position:absolute; left:50%; top:50%; translate:-50% -50%; }
  .ct-star { width:78cqmin; }
  .ct-hero { width:62cqmin; }
  .ct-extra { width:39cqmin; }
  .ct-fx { font-size:10cqmin; line-height:1; }
  .ct-idle .ct-hero { top:43%; }
  .ct-lights { display:none; }
  .ct-night .ct-lights { display:block; }
  .ct-night .ct-board { background:radial-gradient(ellipse at 32% 42%,#65519f,#282951 74%); }
  .ct-toy.ct-night .ct-show { background:linear-gradient(#141855,#6b4bb1 69%,#337660 69%); border-color:#8de6ed; }
  .ct-night .ct-show::before { background:#fff6c1; box-shadow:0 0 15px #fffca6; }
  .ct-night .ct-stand { background:#372d68; }
  .ct-night .ct-well { background:#695b9b; }
  .ct-night .ct-well:empty::after { filter:brightness(0) invert(1); opacity:.55; }
  .ct-show .ct-arch { position:absolute; inset:0; width:100%; height:100%; }
  .ct-show .ct-tape { position:absolute; top:68%; width:42%; height:6%; background:#ff334e; border:2px solid #b72344; }
  .ct-tape.ct-left { left:8%; transform-origin:left; }
  .ct-tape.ct-right { right:8%; transform-origin:right; }
  .ct-march { position:absolute; left:0; bottom:0; width:100%; display:flex; align-items:flex-end; }
  .ct-march span { width:24cqmin; flex:none; }
  .ct-toy ~ .w-guest { width:clamp(56px,14%,60px); }
  [data-night="yes"] .ct-stand { background:#49395d; } [data-night="yes"] .ct-well { background:#665184; box-shadow:inset 0 4px 0 #2a2549; }
  [data-night="yes"] .ct-toy .ct-show { background:linear-gradient(#372e72,#a55995 69%,#598e56 69%); border-color:#ffde8d; }
  [data-night="yes"] .ct-show b { color:#fff; } [data-night="yes"] .ct-show::before { background:#fdf3cf; box-shadow:0 0 14px #dfe3ff; }
  @media (orientation:landscape) {
    .ct-toy { grid-template-columns:minmax(0,1fr) auto; grid-template-rows:100%; }
    .ct-board { width:min(100%,113dvh); }
    .ct-stand { grid-template-columns:repeat(3,1fr); align-content:space-evenly; border:0; border-left:4px solid #453963; }
    .ct-well,.ct-toy .ct-placed { width:clamp(56px,16dvh,86px); }
    .ct-toy .ct-car { width:clamp(48px,15dvh,86px); }
    .ct-show b { font-size:clamp(13px,4dvh,20px); }
  }
  `;
  // Centre coordinates are percentages of the window. Keep the final pose
  // until the next friend arrives, even on a lap with only one piece.
  const pose = (x,y,s=1,a=0) => `translate(${x-50}cqw,${y-50}cqh) scale(${s}) rotate(${a}deg)`;
  function motion(el, frames, ms, calm) {
    el.style.transform = frames.at(-1);
    if (!calm) el.animate(frames.map(transform => ({transform})), {duration: ms, easing:'ease-in-out'});
  }
  function prop(screen, className, content) {
    const el = document.createElement('span');
    el.className = className;
    el.innerHTML = content;
    screen.appendChild(el);
    return el;
  }
  function fireworks(screen, ms, calm) {
    const sparks = Array.from({length:10}, (_,i) =>
      group(path('M50 12V28','none',['#ff5a92','#fff','#ffd452','#64e6ff'][i%4],5), `rotate(${i*36} 50 50)`)).join('');
    for (const [x,y,delay] of [[24,25,0],[75,22,.21],[50,32,.4]]) {
      const spark = prop(screen,'ct-extra',svg(sparks));
      spark.style.transform = pose(x,y);
      if (calm) continue;
      spark.animate([{transform:pose(x,76,.05),opacity:0},{transform:pose(x,y,.23),opacity:1,offset:.36},
        {transform:pose(x,y,1.34),opacity:1,offset:.78},{transform:pose(x,y,1.55),opacity:0}],
      {duration:ms*.59,delay:ms*delay,fill:'both'});
    }
  }
  function showTrick(el, id, level, face, calm, fast) {
    const gold = level === 3, ms = fast ? 520 : 1030;
    el.className = 'ct-show';
    el.replaceChildren();
    if (id === 'rainbow' && level >= 2) {
      // The big arch and its reflection spring from the elephant's trunk.
      const arc = prop(el,'ct-extra',svg(rainbow + (gold ? group(rainbow,'translate(14 15) scale(.72)') : '')));
      arc.style.width = '103%';
      motion(arc,[pose(20,66,.08),pose(50,45,1.08),pose(50,47)],ms*.72,calm);
    }
    const starEl = prop(el,'ct-star', W.pic('cheetah',id,level));
    const hero = prop(el,'ct-hero',face);
    let leap = pose(72,59,.96), peak = pose(32,55,.86);
    switch (id) {
      case 'whale': leap = pose(42,29,.84); peak = pose(50,66,1.02,-4); break;
      case 'bridge': leap = pose(51,32,.9); peak = pose(50,63,1.05); break;
      case 'tunnel': leap = pose(50,64,.85); peak = pose(50,54,1.18); break;
      case 'flutter': peak = pose(69,54,1,-17); leap = pose(30,57,1,14); break;
      case 'rainbow': peak = pose(29,62,.94,-7); leap = pose(71,61,.96,8); break;
      case 'orbit': leap = pose(68,37,.9,360); peak = pose(35,63,.95,20); break;
      case 'flight': leap = pose(47,66,.93); peak = pose(50,34,.86); break;
      case 'gulls': leap = pose(31,61,1); peak = pose(69,55,1); break;
      case 'regatta': leap = pose(42,43,.9,-8); peak = pose(50,60,1.08,-7); break;
      case 'comet': leap = pose(30,59,.96,-9); peak = pose(66,42,.91,18); break;
      case 'bats': leap = pose(50,66,.97); peak = pose(50,29,1.05,10); break;
    }
    motion(starEl,[pose(55,69,.65),peak,peak],ms,calm);
    motion(hero,[pose(20,62,.77),leap,leap],ms,calm);
    if (level < 2) return;
    if (id === 'mill' && !calm) {
      // Turn both copies of the blades, including the island's gold edging.
      for (const blades of starEl.querySelectorAll('svg > g > g')) {
        blades.style.transformOrigin = '50px 50px';
        blades.animate({rotate:['0deg',gold?'720deg':'360deg']},{duration:ms});
      }
    }
    if (gold && (id === 'gulls' || id === 'comet')) fireworks(el,ms,calm);
    const extras = { bridge:'fish', gulls:'gull', orbit:'star', tunnel:'star', bats:'bat', comet:'star',
      regatta:'ship', flight:'balloon', whale:'fish' };
    const extra = extras[id];
    if (extra) {
      for (let i=0;i<(gold ? 3 : 1);i++) {
        const companion = prop(el,'ct-extra',svg(art[extra]));
        const flying = ['gulls','bats','comet','tunnel','flight'].includes(id);
        const y = flying ? 26 : 86, x = i%2 ? 85 : 12;
        motion(companion,[pose(118,y,.4),pose(86-i*20,y-16,.74,-25),pose(x,y-i*12,.56,22),pose(-22,y,.5)],ms,calm);
        if (calm) companion.style.transform = pose(x,y-i*13,.56);
      }
    }
    for (let i=0;i<(gold ? 7 : 3);i++) {
      const bit = prop(el,'ct-fx',tricks[id][gold && i%3 === 2 && id !== 'rainbow' ? 2 : 1]);
      const x = i%2 ? 82 + i*2 : 18 - i*2;
      if (id === 'rainbow') motion(bit,[pose(42,76,.4),pose(49,31),pose(60+i*4,32+i*3),pose(84,84,.4)],ms,calm);
      else if (id === 'whale') motion(bit,[pose(37,56,.3),pose(29,23),pose(x,10+i*5),pose(x,82,.6)],ms,calm);
      else motion(bit,[pose(52,85,.2),pose(x,32+i*6),pose(x,9+i*5),pose(x,1,.25)],ms,calm);
      if (calm) bit.style.transform = pose(x,12+i*9,.84);
      else bit.animate({opacity:[0,1,1,0]},{duration:ms,fill:'forwards'});
    }
  }
  const finishArch = `<svg class="ct-arch" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true">
    <path d="M7 198L82 81H118L193 198" fill="#806887" stroke="#fff4d1" stroke-width="6"/>
    <path d="M100 88V200" stroke="#ffecba" stroke-width="4" stroke-dasharray="9 6"/>
    <path d="M17 166V54Q100 0 183 54V166" fill="none" stroke="#373254" stroke-width="15"/>
    <path d="M17 166V54Q100 0 183 54V166" fill="none" stroke="#ffb02d" stroke-width="9"/>
    <path d="M14 39H186V63H14Z" fill="#fff" stroke="#373254" stroke-width="4"/>
    <path d="M16 46H184M28 57H184" stroke="#373254" stroke-dasharray="12 12" stroke-width="11"/>
    ${icon('star',76,11,.48)}
  </svg>`;
  function finishLap(screen, friends, face, calm) {
    const parade = friends.length >= 6;
    const ms = parade ? 2300 + friends.length * 140 : 1920;
    screen.className = 'ct-show ct-finish';
    screen.innerHTML = finishArch;
    const hero = prop(screen,'ct-hero',face);
    motion(hero,[pose(50,52,.28),pose(50,63,.67),pose(50,parade?44:49,1.05),pose(50,parade?50:60,1)],1440,calm);
    for (const side of [-1,1]) {
      const tape = prop(screen,'ct-tape '+(side<0?'ct-left':'ct-right'),'');
      motion(tape,['none','none',`rotate(${side*47}deg) scaleX(.32)`],1280,calm);
    }
    if (parade) {
      const row = prop(screen,'ct-march',friends.map(id=>`<span>${picture(byId[id],2)}</span>`).join(''));
      if (calm) {
        row.style.flexWrap = 'wrap';
        for (const item of row.children) item.style.width = '16.66%';
      } else {
        row.animate({transform:['translateX(100%)','translateX(-'+friends.length*24+'cqmin)']},
          {delay:680,duration:ms-680,fill:'both'});
        [...row.children].forEach((item,i) => item.animate({transform:['translateY(0)','translateY(-19%)']},
          {duration:190,delay:i*81,iterations:Math.ceil(ms/190),direction:'alternate'}));
      }
    }
    if (friends.length === 12) fireworks(screen,ms,calm);
    if (!calm) { W.note(659,0,.2,'triangle',.11); W.note(988,.28,.35,'triangle',.12); }
    return ms;
  }

  function mount(stage, api) {
    const bySlot = readLap(api.get('track', []), api.levels), buttons = {}, wells = {};
    stage.innerHTML = `<style>${css}</style><div class="ct-toy">
      <div class="ct-board">${board()}
        <button class="ct-show" data-toy="hop" aria-label="${M.t(sprint)}"></button>
        <button class="ct-car" aria-label="${M.t(sprint)}"></button>
      </div>
      <div class="ct-stand"></div>
    </div>`;
    const toy = stage.querySelector('.ct-toy'), stand = toy.lastElementChild, track = toy.firstElementChild;
    const car = track.querySelector('.ct-car'), screen = track.querySelector('.ct-show');
    const slots = anchors.map(([x,y],i) => {
      const el = document.createElement('button');
      el.className = 'ct-socket';
      el.style.cssText = `left:${x}%;top:${y}%`;
      el.setAttribute('aria-label','＋ '+(i+1));
      track.appendChild(el);
      return el;
    });
    let cursor = 0, drag = null, frame = 0, last = 0, alive = 0, position = -1, fast = 0;
    let started = false, finishTime = 0, finishDuration = 0, previewTime = 0;
    let face = '', width, height, size;
    const resize = () => {
      width = track.clientWidth; height = track.clientHeight; size = car.offsetWidth;
      drawCar();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(track);
    const wear = M.store.get('mellis.cheetah', {})?.wear || {};
    const trail = { stars:'⭐', hearts:'💗', rainbow:'🌈' }[wear.trail] || '';
    function idle() {
      screen.className = 'ct-show ct-idle';
      screen.innerHTML = `<div class="ct-hero">${face}</div><b>${bySlot.some(Boolean) ? M.t(sprint) : prizes.some(p => api.levels[p.id]) ? M.t(tap) : '▶️ ⭐ 🎁'}</b>`; // no piece yet: a round brings one
    }
    function dress() {
      if (!stage.isConnected || !window.CHITA) return;
      face = window.CHITA.front(wear,'happy');
      car.innerHTML = window.CHITA.back(wear) + `<i>${trail}</i>`;
      idle();
    }
    if (window.CHITA) dress();
    else {
      const script = document.createElement('script');
      script.src = W.BASE + 'games/cheetah/cheetah-art.js';
      script.onload = dress;
      document.head.appendChild(script);
    }
    function drawCar() {
      // In step-by-step play, park between sockets so the piece stays tappable.
      const n = Math.round((position + 12 + (api.calm ? .5 : 0)) * steps) % course.length;
      const [x,y] = course[n], next = course[(n+2)%course.length];
      const angle = Math.atan2((next[1]-y)*height,(next[0]-x)*width) + Math.PI/2;
      car.style.transform = `translate(${x*width/100-size/2}px,${y*height/100-size/2}px) rotate(${angle}rad)`;
      const ready = !!(api.calm || previewTime || finishTime) && bySlot.some(Boolean);
      car.classList.toggle('ct-ready',ready);
      if (ready) car.style.setProperty('--upright', -angle+'rad');
    }
    function play(index) {
      const id = bySlot[index];
      if (!id || !face || buttons[id].classList.contains('w-away')) return;
      showTrick(screen,id,api.levels[id],face,api.calm,fast > 0 && !previewTime);
      if (!api.calm) {
        const s = api.levels[id] === 3 ? 1.24 : 1.08;
        buttons[id].animate({ transform:['none',`translateY(-16%) scale(${s})`,'none'] }, {duration:520});
      }
    }
    // The bars above and below follow the lap into the night, and back
    function night(on) {
      toy.classList.toggle('ct-night', on);
      api.sky(on && '#282951'); api.ground(on && '#372d68');
    }
    function finish() {
      const friends = bySlot.filter(id => id && !buttons[id].classList.contains('w-away'));
      night(friends.length === 12 && !toy.classList.contains('ct-night'));
      finishDuration = finishTime = finishLap(screen,friends,face,api.calm);
      started = false;
    }
    function startLap() {
      position = finishTime = 0;
      started = true;
      if (bySlot[0] && !buttons[bySlot[0]].classList.contains('w-away')) play(0); else idle();
    }
    function tick(now) {
      frame = 0;
      if (now - alive > 180 || document.hidden || !bySlot.some(Boolean)) return;
      const dt = Math.min(50, Math.max(0,now-last)); last = now;
      if (fast > 0 && (fast -= dt) <= 0) car.classList.remove('ct-fast');
      if (!drag && previewTime > 0) {
        // Give a tapped friend its whole turn before the next bend can replace it.
        previewTime = Math.max(0,previewTime-dt);
        if (!previewTime) {
          if (finishTime) startLap();
          drawCar();
        }
      } else if (!drag && finishTime > 0) {
        // Coast from the stripe to the first bend during the celebration.
        finishTime = Math.max(0,finishTime-dt);
        position = 12 - .27 * finishTime/finishDuration;
        if (!finishTime) startLap();
        drawCar();
      } else if (!drag) {
        const prev = Math.floor(position);
        position = (position + dt / (fast > 0 ? 530 : 1120) + 12) % 12;
        if (started && position >= 11.73) finish();
        else if (position < 1 && prev === 11) startLap();
        else if (Math.floor(position) !== prev) play(Math.floor(position));
        drawCar();
      }
      frame = requestAnimationFrame(tick);
    }
    // The island rests this heartbeat during arrivals, cards and background tabs.
    if (!api.calm) api.every(90, () => {
      alive = performance.now();
      if (!frame && bySlot.some(Boolean)) { last = alive; frame = requestAnimationFrame(tick); }
    });
    function boost() {
      M.sounds.whoosh();
      if (!bySlot.some(Boolean)) {
        const p = prizes.find(p => api.levels[p.id]);
        if (p) api.poke(buttons[p.id]); else api.open(api.target()?.id || prizes[0].id);
        return;
      }
      previewTime = 0;
      if (api.calm) {
        const prev = position;
        do { position = (Math.floor(position)+1)%12; } while (!bySlot[position]);
        if (position <= prev && !finishTime) { position = prev; finish(); }
        else { finishTime = 0; play(position); }
        drawCar();
      } else {
        if (finishTime) startLap();
        fast = 3000;
        car.classList.add('ct-fast');
        drawCar();
      }
    }
    // On touch, Chrome can send the synthetic click to the prize Chita just
    // ran past, even with pointer capture. Handle that tap at its source.
    car.addEventListener('touchstart', e => {
      e.preventDefault();
      boost();
    }, { passive:false });
    car.onpointerdown = e => { if (e.pointerType === 'mouse') car.setPointerCapture(e.pointerId); };
    car.onclick = screen.onclick = boost;
    function layout() {
      const empty = bySlot.indexOf(null);
      if (bySlot[cursor] || cursor < 0) cursor = empty;
      slots.forEach((s,i) => {
        s.hidden = !!bySlot[i];
        s.classList.toggle('ct-next',i===cursor);
        s.textContent = i===cursor ? '＋' : '·';
      });
      for (const [id,el] of Object.entries(buttons)) {
        const i = bySlot.indexOf(id);
        const parent = i < 0 ? wells[id] : track;
        if (el.parentNode !== parent) parent.appendChild(el);
        el.classList.toggle('ct-placed',i >= 0);
        if (i < 0) { el.style.left = el.style.top = ''; }
        else { el.style.left = anchors[i][0]+'%'; el.style.top = anchors[i][1]+'%'; }
      }
    }
    function put(id, i) {
      const old = bySlot.indexOf(id), other = bySlot[i] || null;
      if (old >= 0) bySlot[old] = other;
      if (i >= 0) bySlot[i] = id;
      if (old === i) return;
      previewTime = finishTime = 0;
      started = false;
      if (bySlot.includes(null)) night(false);
      api.set('track',bySlot.slice());
      cursor = bySlot.indexOf(null);
      layout();
      if (i >= 0) {
        position = api.calm ? i : (i+11.48)%12;
        play(i);
      } else {
        if (!bySlot.some(Boolean)) {
          position = -1; fast = 0; car.classList.remove('ct-fast');
        }
        idle();
      }
      drawCar();
    }
    slots.forEach((s,i) => {
      s.onclick = () => { cursor = i; layout(); M.sounds.pop(); };
    });
    function start(e) {
      const el = e.currentTarget, id = el.dataset.prize;
      if (drag || !api.levels[id] || el.classList.contains('w-away')) return;
      drag = { id, el, x:e.clientX, y:e.clientY, rect:track.getBoundingClientRect(), pointer:e.pointerId, to:-1 };
      el.setPointerCapture(e.pointerId);
    }
    function move(e) {
      if (!drag || drag.pointer !== e.pointerId) return;
      const {x,y,el,rect} = drag, dx = e.clientX-x, dy = e.clientY-y;
      if (!el.dataset.moved && Math.hypot(dx,dy)<7) return;
      if (!el.dataset.moved) {
        window.WorldLife.wake(el);
        el.getAnimations().forEach(a => a.cancel());
        if (el.classList.contains('ct-placed')) {
          stand.classList.add('ct-return');
          wells[drag.id].classList.add('ct-home');
        }
      }
      el.dataset.moved = '1';
      el.classList.add('ct-held');
      el.style.transform = `translate(${dx}px,${dy}px) scale(1.14)`;
      const px = e.clientX-rect.left, py = e.clientY-rect.top;
      let best = Infinity;
      drag.to = -1;
      // Drag off the road in either direction, including into the infield.
      if (px>=0 && py>=0 && px<=width && py<=height) {
        anchors.forEach(([ax,ay],i) => {
          const dist = Math.hypot(px/width-ax/100,py/height-ay/100);
          if (dist<best && dist<.16) { best=dist; drag.to=i; }
        });
      }
      slots.forEach((s,i) => s.classList.toggle('ct-hover',i===drag.to));
    }
    function end(e) {
      if (!drag || drag.pointer !== e.pointerId) return;
      const {id,el,to} = drag;
      drag = null;
      if (!el.dataset.moved) return;
      el.style.transform = ''; el.classList.remove('ct-held');
      stand.classList.remove('ct-return');
      wells[id].classList.remove('ct-home');
      slots.forEach(s => s.classList.remove('ct-hover'));
      if (e.type === 'pointerup') { put(id,to); M.sounds.pop(); }
      api.after(80,()=>{ delete el.dataset.moved; });
    }
    for (const {id} of prizes) {
      const well = wells[id] = document.createElement('div');
      well.className = 'ct-well';
      const imprint = picture(byId[id],1).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      well.style.setProperty('--imprint',`url("data:image/svg+xml,${encodeURIComponent(imprint)}")`);
      stand.appendChild(well);
      const el = buttons[id] = api.prize(id);
      el.classList.add('ct-piece');
      el.onpointerdown = start;
      el.onpointermove = move;
      el.onpointerup = el.onpointercancel = el.onlostpointercapture = end;
      el.onclick = e => {
        if (!api.levels[id] || el.dataset.moved || el.classList.contains('w-away')) return;
        // The prize card in the backpack handles trips. Editing a lap is a
        // single action, so it must not also open the island's visit chip.
        e.stopPropagation();
        window.WorldLife.wake(el);
        const index = bySlot.indexOf(id);
        if (index < 0) put(id,cursor);
        else {
          previewTime = 1120;
          play(index);
          drawCar();
        }
        M.sounds.pop();
      };
    }
    layout(); resize();
    return {
      arrive(id) {
        const element = api.paint(buttons[id]);
        layout();
        if (!bySlot.some(Boolean)) idle(); // her first piece: now there is one to tap
        return element;
      },
      destroy() { cancelAnimationFrame(frame); observer.disconnect(); },
    };
  }
  W.mount('cheetah', mount);
})();

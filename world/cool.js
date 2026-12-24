// The phone stays cool inside a corner too: when nobody touches for a while, fewer pictures a second, the same for every corner, which has
// nothing to do for it. The land has its own (land/map.js), with the same steps: 30 five seconds after her last touch, 15 after twenty, 8 after
// a minute, 2 after three. The first touch brings all of them back at once.
//   WorldCool.start(on)   from now on, while on() is true (a corner is open, and no parcel or party in it)
// How: what a scene asks with requestAnimationFrame waits for the next picture there is; and the movements that never end (CSS or WAAPI,
// iterations: infinite) stand still and are taken forward by hand at each picture, because one of them alone makes the phone paint sixty. They
// keep their place, so nothing jumps, going to rest or waking up. Where nothing makes the page itself paint (no scene asks
// for pictures, and they only move or fade) they are left alone for the first minute, or for twenty seconds inside a drawing: they cost less than
// taking them by hand. What moves for a moment (a hop, a jump) is left alone.
window.WorldCool = (() => {
  const STEPS = [[180e3, 500], [60e3, 125], [20e3, 66], [5e3, 33]], ask = window.requestAnimationFrame.bind(window), drop = window.cancelAnimationFrame.bind(window), clock = () => performance.now();
  let on = null, touched = clock(), gap = 0, timer = 0, last = 0, looked = 0, asked = 0, ids = 0, queue = new Map(), held = new Map();   // held: movement → { v: its own speed, t: where it is }
  const run = (t) => { const now = queue; queue = new Map(); for (const [, fn] of now) { try { fn(t); } catch (e) { setTimeout(() => { throw e; }); } } };
  const cheap = new WeakMap(), EASY = /^(offset|computedOffset|easing|composite|transform|opacity|translate|rotate|scale)$/;
  const easy = (a) => { let e = cheap.get(a); if (e === undefined) cheap.set(a, (e = a.effect.getKeyframes().every((k) => Object.keys(k).every((p) => EASY.test(p))))); return e && (gap < 50 || !(a.effect.target && a.effect.target.ownerSVGElement)); };
  const free = () => { for (const [a, q] of held) if (a.playbackRate === 0) a.playbackRate = q.v; held.clear(); };
  // the endless movements there are now; a scene may have given one another speed, or stopped it
  // (first everything is read and then everything is written: one after the other, the page would be worked out again for each)
  function look() {
    const some = document.getAnimations().filter((a) => a.effect && a.playbackRate !== 0 && a.playState === 'running' && a.effect.getTiming().iterations === Infinity); if (gap < 100 && clock() - asked > 1500 && some.every(easy) && [...held.keys()].every(easy)) { free(); return; }
    const all = some.map((a) => [a, { v: a.playbackRate, t: a.currentTime }]).filter(([, q]) => typeof q.t === 'number');
    for (const [a, q] of all) { held.set(a, q); a.playbackRate = 0; }
  }
  function step(t) {
    if (!gap) return; const dt = Math.min(gap * 2, t - last); last = t;
    const are = [...held].map(([a, q]) => [a, q, a.playbackRate ? 'its own' : a.playState]);
    for (const [a, q, is] of are) { if (is === 'running') a.currentTime = q.t += dt * q.v; else if (is === 'its own') { held.delete(a); looked = 0; } else if (is === 'idle') { held.delete(a); a.playbackRate = q.v; } }
    run(t);
  }
  function rest() {
    const s = clock() - touched, now = on && on() && !document.hidden ? (STEPS.find(([after]) => s > after) || [0, 0])[1] : 0;
    if (now && !gap) { last = clock(); looked = 0; } if (!now && gap) { wake(); return; } gap = now; clearTimeout(timer); timer = setTimeout(beat, gap || 500);
  }
  const beat = () => { const t = clock(); if (gap && t - looked > 600) { looked = t; look(); } if (gap && (queue.size || held.size)) ask(step); rest(); };
  function wake() { if (!gap) return; gap = 0; free(); if (queue.size) ask(run); clearTimeout(timer); timer = setTimeout(beat, 500); }
  const touch = () => { touched = clock(); wake(); };
  return {
    start(when) {
      if (on) return; on = when; for (const e of ['pointerdown', 'pointermove', 'click', 'keydown', 'wheel']) addEventListener(e, touch, { capture: true, passive: true });
      window.requestAnimationFrame = (fn) => { if (!gap) return ask(fn); asked = clock(); queue.set(--ids, fn); return ids; }; window.cancelAnimationFrame = (id) => { if (id < 0) queue.delete(id); else drop(id); };
      touched = clock(); rest();
    },
    touch, get every() { return gap; },
  };
})();

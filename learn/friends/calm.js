// The hedgehog that breathes: the way to calm down, in the yard whenever she wants it and inside two stories.
// He is all spikes when he is upset. She keeps a finger on him while the air goes in (his tummy grows), lets go while it goes out, longer
// than in, which is what slows the heart; with each breath the spikes go down and flowers open on them. It can be done with closed eyes:
// the phone buzzes softly at each turn and the air sounds. If nobody touches him he breathes by himself, so she can just breathe along.
(function () {
  'use strict';
  const S = window.FriendsProps, NOISE = window.FriendsStage.NOISE;
  const IN = 3600, OUT = 5200, IDLE = 3200;
  const buzz = () => { try { navigator.vibrate?.(35); } catch (e) { /* not on this phone */ } };

  // n breaths over `root`; turn('in' | 'out', number of the breath) tells the page what to say. Resolves when he is calm; stop() leaves.
  function breathe(root, { n, turn, late = 0 }) {
    const box = document.createElement('div');
    box.className = 'hog';
    box.innerHTML = `<div class="hog-in"><svg class="hog-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="go" cx="50" cy="50" r="46" pathLength="1"/></svg>${S.draw('hogLive')}<i class="hog-hand">👆</i></div><div class="hog-dots">${'<b></b>'.repeat(n)}</div>`;
    root.append(box);
    const put = (k, v) => box.style.setProperty(k, v.toFixed(3));
    let phase = 'wait', air = 0, done = 0, held = false, auto = false, since = -late, last = 0, raf = 0, resolve;
    const over = new Promise((r) => { resolve = r; });
    const say = (p) => { box.dataset.phase = p; };
    const go = (p) => {
      phase = p; since = 0; say(p);
      if (p === 'in') { NOISE.inhale(); if (air < .05) turn('in', done); }
      if (p === 'out') { NOISE.exhale(); buzz(); turn('out', done); }
    };
    function frame(now) {
      const dt = Math.min(60, now - (last || now)); last = now; since += dt;
      if (phase === 'wait') { air = Math.max(0, air - dt / 2600); if (held) { auto = false; go('in'); } else if (since > IDLE) { auto = true; go('in'); } }
      else if (phase === 'in') {
        if (held) auto = false;
        if (held || auto) air = Math.min(1, air + dt / IN);
        else if (air > .5) go('out');                     // she let go a bit early: that was a breath too
        else { phase = 'wait'; since = 0; say('wait'); }
        if (air >= 1) go('out');
      } else if (phase === 'out') {
        air = Math.max(0, air - dt / OUT);
        if (air <= 0) {
          done++; put('--calm', done / n); box.querySelectorAll('.hog-dots b')[done - 1].className = 'on'; NOISE.twinkle(); buzz();
          if (done >= n) { phase = 'end'; say('end'); box.classList.add('calm'); setTimeout(() => { box.classList.add('bye'); setTimeout(() => { box.remove(); resolve(); }, 350); }, 1300); return; }
          phase = 'wait'; since = 0; say('wait'); turn('in', done);
        }
      }
      put('--air', air * (2 - air) * .5 + air * .5);
      raf = requestAnimationFrame(frame);
    }
    box.onpointerdown = (e) => { e.preventDefault(); held = true; box.setPointerCapture?.(e.pointerId); };
    box.onpointerup = box.onpointercancel = () => { held = false; };
    box.oncontextmenu = (e) => e.preventDefault();
    put('--air', 0); put('--calm', 0); say('wait'); turn('in', 0);
    raf = requestAnimationFrame(frame);
    return { over, stop() { cancelAnimationFrame(raf); box.remove(); }, get state() { return { phase, air, done }; } };
  }
  window.FriendsCalm = { breathe, IN, OUT };
})();

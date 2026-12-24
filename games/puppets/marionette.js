// Marionette physics & multi-touch string stage for Teatre de titelles.
// Features:
// - Long swinging legs, wooden control bars, dynamic pixel-aligned strings
// - Drag to walk, flick up to jump, hold (~420 ms) to bow, tap to hop
// - Two-finger simultaneous multi-touch for two puppets on one phone
// - Continuous entrances/exits from the wings (no harsh cuts between lines!)
// - Rich theatrical choreography: pull, tumble, huff, wolf-red, lie, ride-fox, snap, leap, dance, shiver
// - Motion recording in ALL modes (mic, no-mic, puppet voice, and 60s Free Stage shows)
// - First-visit animated finger demo on Free Stage
// - For the theatre of the island (world/corners/puppets-scene.js): options.tick(dt, now, actors) before each physics step,
//   options.fit(size) → how wide a puppet is, and on an actor `reach` (how high her finger lifts it, 0.22) and `unhooked` (no
//   strings: it is falling through the trapdoor)
(function () {
  const M = window.Mellis;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function stepSound() {
    if (!M || !M.sounds) return;
    try { M.sounds.flip(); } catch (e) { /* ignore */ }
  }

  function createStage(container, opts) {
    const options = opts || {};
    const interactive = options.interactive !== false;
    const calm = !!(M && M.calm);

    container.classList.add('m-stage');
    container.innerHTML = `
      <div class="m-backdrop"></div>
      <div class="m-props m-props-back"></div>
      <div class="m-actors"></div>
      <div class="m-props m-props-front"></div>
      <svg class="m-strings" viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true"></svg>
      <div class="m-fx" aria-hidden="true"></div>
    `;

    const backdropEl = container.querySelector('.m-backdrop');
    const propsBackEl = container.querySelector('.m-props-back');
    const propsFrontEl = container.querySelector('.m-props-front');
    const actorsEl = container.querySelector('.m-actors');
    const stringsSvg = container.querySelector('.m-strings');
    const fxEl = container.querySelector('.m-fx');

    if (options.backdropHTML) backdropEl.innerHTML = options.backdropHTML;
    if (options.propHTML) propsBackEl.innerHTML = options.propHTML;

    const actors = new Map();
    const pointers = new Map();
    let raf = 0;
    let lastTime = 0;
    let destroyed = false;
    let recording = null;
    let playback = null;
    let userTouched = false;

    function stageRect() {
      const r = container.getBoundingClientRect();
      const w = Math.max(200, r.width || 360), h = Math.max(160, r.height || 240);
      return { w, h, width: w, height: h, left: r.left, top: r.top };
    }
    // Its own size, whatever the camera does to it (the theatre of the island is drawn smaller from afar)
    function ownSize() {
      return { w: Math.max(200, container.offsetWidth || 360), h: Math.max(160, container.offsetHeight || 240) };
    }

    function addActor({ id, svg, x = 0.5, y = 0.88, tx, scale = 1, facing = 1, label = '' }) {
      removeActor(id);
      const wrap = document.createElement('div');
      wrap.className = 'm-actor';
      wrap.dataset.actor = id;
      wrap.innerHTML = `<div class="m-body">${svg}</div>${label ? `<span class="m-tag">${label}</span>` : ''}`;
      actorsEl.appendChild(wrap);

      const state = {
        id, el: wrap, bodyEl: wrap.querySelector('.m-body'),
        x, y, baseY: y,
        tx: tx !== undefined ? tx : x, ty: y,
        vx: 0, vy: 0,
        jumpY: 0, jumpV: 0,
        tilt: 0, vTilt: 0,
        stride: 0,
        legL: 0, legR: 0,
        armL: 0, armR: 0,
        squashX: 1, squashY: 1,
        bow: 0, targetBow: 0,
        scale, facing,
        grabbedBy: null,
        talkAmp: 0,
        choreo: null,
        exiting: false,
        stepAcc: 0,
        barX: x, barTilt: 0,
        idlePhase: Math.random() * Math.PI * 2,
      };
      actors.set(id, state);
      applyActorVisual(state);
      ensureLoop();
      return state;
    }

    function removeActor(id) {
      const a = actors.get(id);
      if (a) { a.el.remove(); actors.delete(id); }
    }

    function exitActor(id, side = 'right') {
      const a = actors.get(id);
      if (!a) return;
      a.exiting = true;
      a.choreo = null;
      a.tx = side === 'left' ? -0.18 : 1.18;
      a.ty = a.baseY;
    }

    function clearActors() {
      for (const a of actors.values()) a.el.remove();
      actors.clear();
      stringsSvg.innerHTML = '';
    }

    function setBackdrop(html, opts2) {
      if (opts2 && opts2.slide && !calm && backdropEl.firstElementChild) {
        const old = document.createElement('div');
        old.className = 'm-bg-layer m-bg-out';
        old.innerHTML = (backdropEl.querySelector('.m-bg-in') || backdropEl).innerHTML;   // only the place she sees, not its own slide again
        const fresh = document.createElement('div');
        fresh.className = 'm-bg-layer m-bg-in';
        fresh.innerHTML = html || '';
        backdropEl.innerHTML = '';
        backdropEl.appendChild(old);
        backdropEl.appendChild(fresh);
        setTimeout(() => { if (old.parentNode) old.remove(); fresh.classList.remove('m-bg-in'); }, 720);
        return;
      }
      backdropEl.innerHTML = html || '';
    }
    function setProps(backHtml, frontHtml) {
      propsBackEl.innerHTML = backHtml || '';
      if (frontHtml !== undefined) propsFrontEl.innerHTML = frontHtml || '';
      else propsFrontEl.innerHTML = '';
    }

    function setJaw(id, v) {
      const a = actors.get(id);
      if (!a) return;
      a.talkAmp = clamp(v, 0, 1);
      const jaw = a.el.querySelector('.jaw');
      const cav = a.el.querySelector('.cavity');
      if (jaw) jaw.setAttribute('transform', `translate(0 ${(a.talkAmp * 18).toFixed(1)})`);
      if (cav) cav.setAttribute('height', (4 + a.talkAmp * 18).toFixed(1));
    }

    function triggerJump(id, power = 1) {
      const a = actors.get(id);
      if (!a) return;
      a.jumpV = -1.42 * power;
      a.squashX = 0.84;
      a.squashY = 1.18;
      a.targetBow = 0;
      if (M && M.sounds) try { M.sounds.boing(); } catch (e) { /* ignore */ }
      if (options.onAction) options.onAction('jump', id);
    }

    function triggerBow(id, hold) {
      const a = actors.get(id);
      if (!a) return;
      a.targetBow = hold ? 1 : 0;
      if (hold && options.onAction) options.onAction('bow', id);
    }

    function triggerHop(id) {
      const a = actors.get(id);
      if (!a) return;
      a.jumpV = -0.72;
      a.squashX = 0.9;
      a.squashY = 1.12;
      setJaw(id, 0.85);
      setTimeout(() => setJaw(id, 0), 220);
      if (M && M.sounds) try { M.sounds.pop(); } catch (e) { /* ignore */ }
      if (options.onAction) options.onAction('tap', id);
    }

    function walkTo(id, targetX, opts2) {
      const a = actors.get(id);
      if (!a) return;
      a.exiting = false;
      a.tx = clamp(targetX, 0.08, 0.92);
      if (opts2 && opts2.y !== undefined) { a.ty = opts2.y; a.baseY = opts2.y; }
      if (opts2 && opts2.scale !== undefined) a.scale = opts2.scale;
      if (opts2 && opts2.jump) triggerJump(id, 0.9);
    }

    function setChoreo(id, kind) {
      const a = actors.get(id);
      if (!a) return;
      a.choreo = kind ? { kind, t0: performance.now() } : null;
      a.el.classList.toggle('is-red', kind === 'wolf-red');
      a.el.classList.toggle('is-lying', kind === 'lie');
      if (kind === 'bow') a.targetBow = 1;
      else if (!a.grabbedBy) a.targetBow = 0;
      if (kind === 'jump' || kind === 'leap') triggerJump(id, kind === 'leap' ? 1.25 : 1.02);
      if (kind === 'tumble') a.jumpV = -0.75;
    }

    // ---------- Motion recording & playback ----------
    function startRecording() {
      userTouched = false;
      recording = { t0: performance.now(), lastSample: 0, frames: [] };
      sampleFrame(recording.t0);
    }
    function sampleFrame(now) {
      if (!recording) return;
      const snap = { t: Math.round(now - recording.t0), a: {} };
      for (const [id, a] of actors) {
        if (a.exiting) continue;
        snap.a[id] = {
          x: +a.x.toFixed(3),
          y: +a.y.toFixed(3),
          j: +a.jumpY.toFixed(3),
          b: +a.bow.toFixed(2),
          f: a.facing,
        };
      }
      recording.frames.push(snap);
      recording.lastSample = now;
    }
    function stopRecording() {
      if (!recording) return { frames: [], touched: false };
      sampleFrame(performance.now());
      const out = { frames: recording.frames, touched: userTouched };
      recording = null;
      return out;
    }
    function startPlayback(frames) {
      if (!frames || frames.length < 2) { playback = null; return false; }
      playback = { t0: performance.now(), frames, idx: 0 };
      ensureLoop();
      return true;
    }
    function stopPlayback() { playback = null; }

    // ---------- Multi-touch Pointer Events ----------
    function findNearestActor(nx, ny, excludeIds) {
      let best = null, bestDist = Infinity;
      for (const a of actors.values()) {
        if (a.exiting || excludeIds.has(a.id)) continue;
        const dx = a.x - nx;
        const dy = (a.y - 0.28) - ny;
        const d = Math.hypot(dx * 1.1, dy * 0.7);
        if (d < bestDist) { bestDist = d; best = a; }
      }
      return best;
    }

    function onPointerDown(e) {
      if (!interactive || !actors.size) return;
      if (e.target && e.target.closest && e.target.closest('button')) return;
      const r = stageRect();
      const nx = clamp((e.clientX - r.left) / r.w, 0.08, 0.92);
      const ny = clamp((e.clientY - r.top) / r.h, 0.14, 0.94);
      const taken = new Set([...pointers.values()].map((p) => p.actorId));
      const actor = findNearestActor(nx, ny, taken);
      if (!actor) return;

      e.preventDefault();
      userTouched = true;
      if (container.setPointerCapture) {
        try { container.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
      }
      actor.grabbedBy = e.pointerId;
      actor.choreo = null;
      actor.el.classList.remove('is-red', 'is-lying');
      const pState = {
        actorId: actor.id,
        startX: nx, startY: ny,
        lastX: nx, lastY: ny,
        lastT: performance.now(),
        vySmooth: 0,
        moved: false,
        bowing: false,
        holdTimer: setTimeout(() => {
          if (!pState.moved && pointers.has(e.pointerId)) {
            pState.bowing = true;
            triggerBow(actor.id, true);
          }
        }, 420),
      };
      pointers.set(e.pointerId, pState);
      actor.tx = nx;
      actor.ty = clamp(Math.max(actor.baseY - 0.16, ny + 0.14), 0.56, actor.baseY);
      ensureLoop();
    }

    function onPointerMove(e) {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      const a = actors.get(p.actorId);
      if (!a) return;
      e.preventDefault();
      userTouched = true;
      const r = stageRect();
      const nx = clamp((e.clientX - r.left) / r.w, 0.08, 0.92);
      const ny = clamp((e.clientY - r.top) / r.h, 0.12, 0.94);
      const now = performance.now();
      const dt = Math.max(8, now - p.lastT) / 1000;
      const vy = (ny - p.lastY) / dt;
      p.vySmooth = lerp(p.vySmooth, vy, 0.45);

      if (Math.hypot(nx - p.startX, ny - p.startY) > 0.04) {
        p.moved = true;
        clearTimeout(p.holdTimer);
        if (p.bowing) { p.bowing = false; triggerBow(a.id, false); }
      }
      if (p.vySmooth < -1.4 && a.jumpY > -0.05) {
        triggerJump(a.id, clamp(-p.vySmooth / 2.2, 0.85, 1.35));
      }
      a.tx = nx;
      a.ty = clamp(Math.max(a.baseY - (a.reach || 0.22), ny + 0.15), 0.54, a.baseY);
      p.lastX = nx; p.lastY = ny; p.lastT = now;
    }

    function onPointerUp(e) {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      clearTimeout(p.holdTimer);
      const a = actors.get(p.actorId);
      if (a) {
        a.grabbedBy = null;
        a.ty = a.baseY;
        if (p.bowing) triggerBow(a.id, false);
        else if (!p.moved) triggerHop(a.id);
        else if (p.vySmooth < -1.1 && a.jumpY > -0.06) triggerJump(a.id, 1.1);
      }
      pointers.delete(e.pointerId);
    }

    if (interactive) {
      container.addEventListener('pointerdown', onPointerDown);
      container.addEventListener('pointermove', onPointerMove);
      container.addEventListener('pointerup', onPointerUp);
      container.addEventListener('pointercancel', onPointerUp);
    }

    // ---------- First-visit drawn finger demo (C13) ----------
    async function runFingerDemo(actorId) {
      if (calm || !actors.has(actorId)) return;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const finger = document.createElement('div');
      finger.className = 'm-demo-finger';
      finger.textContent = '👆';
      fxEl.appendChild(finger);
      const moveFinger = (nx, ny) => {
        finger.style.left = (nx * 100).toFixed(1) + '%';
        finger.style.top = (ny * 100).toFixed(1) + '%';
      };
      const a = actors.get(actorId);
      const homeX = a ? a.x : 0.32;
      moveFinger(homeX, 0.56);
      await wait(350);
      if (destroyed || userTouched) { finger.remove(); return; }
      // 1. Walk
      moveFinger(homeX + 0.16, 0.56);
      walkTo(actorId, homeX + 0.16);
      await wait(700);
      if (destroyed || userTouched) { finger.remove(); return; }
      // 2. Flick up -> Jump!
      moveFinger(homeX + 0.16, 0.24);
      triggerJump(actorId, 1.0);
      await wait(700);
      if (destroyed || userTouched) { finger.remove(); return; }
      // 3. Hold -> Bow!
      moveFinger(homeX, 0.56);
      walkTo(actorId, homeX);
      await wait(380);
      if (destroyed || userTouched) { finger.remove(); return; }
      finger.classList.add('is-hold');
      triggerBow(actorId, true);
      await wait(750);
      triggerBow(actorId, false);
      finger.remove();
    }

    // ---------- Physics step ----------
    function step(now) {
      if (destroyed) return;
      if (container.offsetParent === null) { raf = 0; return; }
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      if (playback) {
        const elapsed = now - playback.t0;
        const frames = playback.frames;
        while (playback.idx < frames.length - 2 && frames[playback.idx + 1].t <= elapsed) playback.idx++;
        const f0 = frames[playback.idx];
        const f1 = frames[Math.min(frames.length - 1, playback.idx + 1)];
        const span = Math.max(1, f1.t - f0.t);
        const u = clamp((elapsed - f0.t) / span, 0, 1);
        for (const [id, a] of actors) {
          const s0 = f0.a[id], s1 = f1.a[id];
          if (s0 && s1) {
            a.tx = lerp(s0.x, s1.x, u);
            a.ty = lerp(s0.y, s1.y, u);
            a.targetBow = lerp(s0.b, s1.b, u);
            if (s1.j < -0.04 && a.jumpY > -0.02) a.jumpV = -1.0;
          }
        }
      }

      if (options.tick) options.tick(dt, now, actors);
      const toRemove = [];
      for (const a of actors.values()) {
        let overrideTilt = null;
        if (a.choreo && !a.grabbedBy && !playback) {
          const t = (now - a.choreo.t0) / 1000;
          const k = a.choreo.kind;
          if (k === 'pull') {
            overrideTilt = -16 + Math.sin(t * 7.5) * 11;
            a.armL = -52 + Math.sin(t * 7.5) * 16;
            a.armR = -52 + Math.sin(t * 7.5) * 16;
          } else if (k === 'tumble') {
            overrideTilt = -66 + Math.sin(t * 9) * 8;
            a.legL = 42; a.legR = 24;
            a.armL = 75; a.armR = -75;
          } else if (k === 'huff' || k === 'wolf-red') {
            const p = Math.sin(t * 6);
            a.squashX = 1 + Math.max(0, p) * 0.18;
            a.squashY = 1 - Math.max(0, p) * 0.06;
            overrideTilt = p * 12;
          } else if (k === 'lie') {
            overrideTilt = -84;
            a.ty = Math.min(0.92, a.baseY + 0.04);
          } else if (k === 'carry-fox') {
            a.tx = clamp(0.28 + Math.min(1, t * 0.28) * 0.34, 0.2, 0.68);
            overrideTilt = Math.sin(t * 4.5) * 4;
          } else if (k === 'ride-fox') {
            // Sit HIGH ON TOP of the fox's nose so the biscuit is clearly visible riding across the river!
            const fox = actors.get('fox');
            const fx = fox ? fox.x : clamp(0.28 + Math.min(1, t * 0.28) * 0.34, 0.2, 0.68);
            a.x = clamp(fx + 0.09, 0.22, 0.82);
            a.tx = a.x;
            a.y = 0.58 + Math.sin(t * 5) * 0.015;
            a.ty = a.y;
            a.el.style.zIndex = '8';
            overrideTilt = 6 + Math.sin(t * 5) * 5;
          } else if (k === 'snap') {
            overrideTilt = 16 + Math.sin(t * 14) * 14;
            a.squashX = 1.12;
          } else if (k === 'run' || k === 'run-right') {
            if (k === 'run-right') a.tx = clamp(a.x + dt * 0.32, 0.14, 0.82);
            overrideTilt = 9 + Math.sin(t * 14) * 5;
            a.stride += dt * 16;
            if (Math.sin(t * 10) > 0.85 && a.jumpY > -0.01) a.jumpV = -0.58;
          } else if (k === 'dance') {
            a.tx = clamp(a.x + Math.sin(t * 4.5) * 0.005, 0.14, 0.86);
            if (Math.sin(t * 6) > 0.9 && a.jumpY > -0.01) a.jumpV = -0.78;
          } else if (k === 'shiver') {
            overrideTilt = Math.sin(t * 28) * 7;
          }
        }

        const springK = a.grabbedBy ? 54 : (a.exiting ? 22 : 28);
        const damp = a.grabbedBy ? 9.5 : 7.5;
        const ax = (a.tx - a.x) * springK - a.vx * damp;
        const ay = (a.ty - a.y) * 40 - a.vy * 8;
        a.vx += ax * dt;
        a.vy += ay * dt;
        a.x = a.exiting ? a.x + a.vx * dt : clamp(a.x + a.vx * dt, 0.06, 0.94);
        a.y = clamp(a.y + a.vy * dt, 0.45, 0.94);

        if (a.exiting && (a.x < -0.14 || a.x > 1.14)) {
          toRemove.push(a.id);
          continue;
        }
        if (Math.abs(a.vx) > 0.16) a.facing = a.vx > 0 ? 1 : -1;

        if (a.jumpY < 0 || a.jumpV < 0) {
          a.jumpV += 5.0 * dt;
          a.jumpY = Math.max(-0.22, a.jumpY + a.jumpV * dt);
          if (a.jumpY >= 0) {
            a.jumpY = 0;
            if (a.jumpV > 0.35) { a.squashX = 1.16; a.squashY = 0.84; }
            a.jumpV = 0;
          }
        }

        a.squashX = lerp(a.squashX, 1, Math.min(1, dt * 11));
        a.squashY = lerp(a.squashY, 1, Math.min(1, dt * 11));
        a.bow = lerp(a.bow, a.targetBow, Math.min(1, dt * 9));

        const targetTilt = overrideTilt !== null
          ? overrideTilt
          : clamp(-a.vx * 24, -22, 22) + a.bow * (28 * a.facing) + Math.sin(now / 1400 + a.idlePhase) * (calm ? 0 : 1.6);
        const aTilt = (targetTilt - a.tilt) * 42 - a.vTilt * 8;
        a.vTilt += aTilt * dt;
        a.tilt += a.vTilt * dt;

        // Swinging legs: bold, joyful walking & running stride!
        const isRunning = !!(a.choreo && (a.choreo.kind === 'run' || a.choreo.kind === 'run-right'));
        const speed = Math.abs(a.vx);
        if (speed > 0.03) {
          a.stride += speed * dt * 24;
          a.stepAcc += speed * dt;
          if (a.stepAcc > 0.36) { a.stepAcc = 0; stepSound(); }
        } else if (!isRunning) {
          a.stride = lerp(a.stride, Math.round(a.stride / Math.PI) * Math.PI, Math.min(1, dt * 6));
        }
        if (!(a.choreo && a.choreo.kind === 'tumble')) {
          const walkAmp = isRunning ? 42 : clamp(speed * 56, 0, 44);
          const jumpKick = a.jumpY < -0.02 ? clamp(-a.jumpY * 165, 0, 38) : 0;
          const targetLegL = Math.sin(a.stride) * walkAmp - jumpKick;
          const targetLegR = -Math.sin(a.stride) * walkAmp + jumpKick;
          a.legL = lerp(a.legL, targetLegL, Math.min(1, dt * 18));
          a.legR = lerp(a.legR, targetLegR, Math.min(1, dt * 18));

          const talkWave = a.talkAmp * 46;
          const jumpLift = a.jumpY < -0.02 ? clamp(-a.jumpY * 220, 0, 75) : 0;
          const bowSweep = a.bow * 52;
          const tArmL = clamp(-Math.sin(a.stride) * walkAmp * 0.75 + jumpLift + talkWave + bowSweep, -45, 95);
          const tArmR = clamp(Math.sin(a.stride) * walkAmp * 0.75 - jumpLift - talkWave - bowSweep, -95, 45);
          a.armL = lerp(a.armL, tArmL, Math.min(1, dt * 14));
          a.armR = lerp(a.armR, tArmR, Math.min(1, dt * 14));
        }

        a.barX = lerp(a.barX, a.tx, Math.min(1, dt * 18));
        a.barTilt = lerp(a.barTilt, clamp(a.vx * 18, -16, 16) + a.bow * 20, Math.min(1, dt * 14));
        applyActorVisual(a);
      }

      for (const id of toRemove) removeActor(id);
      drawStrings();

      if (recording && now - recording.lastSample >= 65) sampleFrame(now);
      raf = requestAnimationFrame(step);
    }

    // Item 1: Scale puppets dynamically with stage height (~54% of stage height for 1-3 puppets, ~44% for 5-6!)
    function computeActorWidth(r) {
      if (options.fit) return options.fit(r);
      let active = 0;
      for (const a of actors.values()) if (!a.exiting) active++;
      const frac = active <= 3 ? 0.55 : active === 4 ? 0.49 : 0.43;
      const targetH = r.h * frac;
      const maxW = r.w * (active <= 3 ? 0.34 : active === 4 ? 0.27 : 0.22);
      return clamp(targetH * (200 / 352), 62, Math.max(76, maxW));
    }

    function applyActorVisual(a) {
      const r = ownSize();
      const baseW = computeActorWidth(r);
      const baseH = baseW * (352 / 200);
      a.el.style.width = baseW.toFixed(1) + 'px';
      a.el.style.marginLeft = (-baseW * 0.5).toFixed(1) + 'px';
      a.el.style.marginTop = (-baseH * 0.94).toFixed(1) + 'px';
      if (!(a.choreo && a.choreo.kind === 'ride-fox')) a.el.style.zIndex = '';

      const px = a.x * r.w;
      const py = (a.y + a.jumpY) * r.h;
      const talkBob = a.talkAmp * -10;
      const bowDrop = a.bow * 10;

      a.el.style.transform = `translate3d(${px.toFixed(1)}px, ${(py + talkBob + bowDrop).toFixed(1)}px, 0)`;
      a.bodyEl.style.transform = `scale(${(a.scale * a.squashX).toFixed(3)}, ${(a.scale * a.squashY).toFixed(3)}) rotate(${a.tilt.toFixed(1)}deg)`;

      const legL = a.el.querySelector('.leg-l');
      const legR = a.el.querySelector('.leg-r');
      if (legL) legL.setAttribute('transform', `rotate(${a.legL.toFixed(1)} 74 244)`);
      if (legR) legR.setAttribute('transform', `rotate(${a.legR.toFixed(1)} 126 244)`);

      const armL = a.el.querySelector('.arm-l-wrap') || a.el.querySelector('.arm-l');
      const armR = a.el.querySelector('.arm-r-wrap') || a.el.querySelector('.arm-r');
      if (armL) armL.setAttribute('transform', `rotate(${a.armL.toFixed(1)} 37 154)`);
      if (armR) armR.setAttribute('transform', `rotate(${a.armR.toFixed(1)} 163 154)`);

      a.el.classList.toggle('is-grabbed', a.grabbedBy !== null);
      a.el.classList.toggle('is-bowing', a.bow > 0.35);
    }

    function drawStrings() {
      const r = ownSize();
      const W = Math.round(r.w), H = Math.round(r.h);
      stringsSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      let html = '';

      for (const a of actors.values()) {
        if (a.unhooked || (a.choreo && (a.choreo.kind === 'lie' || a.choreo.kind === 'tumble'))) continue;
        const cx = a.x * W;
        const footY = (a.y + a.jumpY) * H;
        const actorW = computeActorWidth(r) * a.scale;
        const actorH = actorW * (352 / 200);
        const headY = footY - actorH * 0.80;
        const handY = footY - actorH * 0.38;
        const handSpread = actorW * 0.34;
        const rad = a.tilt * Math.PI / 180;
        const cos = Math.cos(rad), sin = Math.sin(rad);

        const bx = a.barX * W;
        const by = 12;
        const barW = Math.max(22, actorW * 0.38);
        const bRad = a.barTilt * Math.PI / 180;
        const blx = bx - Math.cos(bRad) * barW, bly = by - Math.sin(bRad) * barW;
        const brx = bx + Math.cos(bRad) * barW, bry = by + Math.sin(bRad) * barW;

        const headX = cx - sin * (actorH * 0.40);
        const hTopY = Math.max(by + 10, headY + a.bow * 14);
        const lHandX = cx - cos * handSpread - a.armL * 0.14;
        const lHandY = handY - a.armL * 0.25;
        const rHandX = cx + cos * handSpread - a.armR * 0.14;
        const rHandY = handY + a.armR * 0.25;

        const slack = a.jumpY < -0.02 ? Math.min(20, -a.jumpY * 60) : 0;
        const sLine = (x1, y1, x2, y2, op) => slack > 1
          ? `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${((x1 + x2) / 2 + slack * 0.5).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="rgba(58,58,92,${(op * 0.42).toFixed(2)})" stroke-width="2.8" fill="none"/>
             <path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${((x1 + x2) / 2 + slack * 0.5).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="rgba(255,246,220,${op})" stroke-width="1.5" fill="none"/>`
          : `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(58,58,92,${(op * 0.42).toFixed(2)})" stroke-width="2.8"/>
             <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(255,246,220,${op})" stroke-width="1.5"/>`;

        html += `
          <g class="m-rig">
            ${sLine(bx, by + 3, headX, hTopY, 0.88)}
            ${sLine(blx, bly + 2, lHandX, lHandY, 0.65)}
            ${sLine(brx, bry + 2, rHandX, rHandY, 0.65)}
            <line x1="${blx.toFixed(1)}" y1="${bly.toFixed(1)}" x2="${brx.toFixed(1)}" y2="${bry.toFixed(1)}" stroke="#8a4b1f" stroke-width="6" stroke-linecap="round"/>
            <line x1="${blx.toFixed(1)}" y1="${bly.toFixed(1)}" x2="${brx.toFixed(1)}" y2="${bry.toFixed(1)}" stroke="#d99b52" stroke-width="2.8" stroke-linecap="round"/>
            <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="4.5" fill="#ffd23f" stroke="#3a3a5c" stroke-width="1.5"/>
          </g>`;
      }
      stringsSvg.innerHTML = html;
    }

    function ensureLoop() {
      if (!raf && !destroyed) {
        lastTime = 0;
        raf = requestAnimationFrame(step);
      }
    }

    function spawnBurst(emoji, xPct = 50, yPct = 40) {
      const s = document.createElement('span');
      s.className = 'm-burst';
      s.textContent = emoji;
      s.style.left = xPct + '%';
      s.style.top = yPct + '%';
      fxEl.appendChild(s);
      setTimeout(() => s.remove(), 1100);
    }

    function getState(id) {
      const a = actors.get(id);
      if (!a) return null;
      return { x: a.x, y: a.y, jumpY: a.jumpY, bow: a.bow, tilt: a.tilt, legL: a.legL, legR: a.legR, grabbed: a.grabbedBy !== null };
    }

    function destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      raf = 0;
      for (const p of pointers.values()) clearTimeout(p.holdTimer);
      pointers.clear();
      if (interactive) {
        container.removeEventListener('pointerdown', onPointerDown);
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerup', onPointerUp);
        container.removeEventListener('pointercancel', onPointerUp);
      }
    }

    return {
      addActor, removeActor, exitActor, clearActors,
      setBackdrop, setProps, setJaw,
      triggerJump, triggerBow, triggerHop, walkTo, setChoreo,
      startRecording, stopRecording, startPlayback, stopPlayback,
      runFingerDemo, spawnBurst, getState, wake: ensureLoop, destroy,
      get actors() { return actors; },
      get userTouched() { return userTouched; },
    };
  }

  window.PuppetMarionette = { createStage };
})();

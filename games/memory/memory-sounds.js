// El bosc de la Nou: the noises behind the doors and the notes of the path, made on the phone like every sound of the lab
// (no files). NouSounds.play(id) → ms it lasts (0 when muted). render(id, seconds) → samples, to check them without ears.
(function () {
  const M = window.Mellis;
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const freq = (n) => 440 * Math.pow(2, (NOTE[n] - 9 + 12) / 12);   // from the C above middle C up

  // One little orchestra on any AudioContext: each line starts at a moment (s) and dies by itself
  function band(ac, out, at) {
    const env = (g, t, dur, vol, soft = 0.008) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
    let hiss = null;
    const noiseBuffer = () => { if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return hiss; };
    return {
      // glide: [f0, f1, …] spread over the note
      tone(glide, t, dur, vol, type = 'sine', { soft, wobble, band: q } = {}) {
        const o = ac.createOscillator(), g = ac.createGain(), f = [].concat(glide), t0 = at + t;
        o.type = type;
        o.frequency.setValueAtTime(f[0], t0);
        f.slice(1).forEach((x, i) => o.frequency.exponentialRampToValueAtTime(x, t0 + dur * (i + 1) / (f.length - 1)));
        if (wobble) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = wobble[0]; lg.gain.value = wobble[1]; l.connect(lg).connect(o.frequency); l.start(t0); l.stop(t0 + dur); }
        env(g, t0, dur, vol, soft);
        let tail = o;
        if (q) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q[1]; [].concat(q[0]).forEach((x, i, a) => (i ? b.frequency.linearRampToValueAtTime(x, t0 + dur * i / (a.length - 1)) : b.frequency.setValueAtTime(x, t0))); o.connect(b); tail = b; }
        tail.connect(g).connect(out);
        o.start(t0); o.stop(t0 + dur + 0.05);
      },
      noise(t, dur, vol, type, f, q = 1, soft) {
        const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t0 = at + t;
        s.buffer = noiseBuffer(); b.type = type; b.frequency.value = f; b.Q.value = q;
        env(g, t0, dur, vol, soft);
        s.connect(b).connect(g).connect(out);
        s.start(t0, Math.random() * 0.2); s.stop(t0 + dur + 0.05);
      },
    };
  }

  // id: [how long (s), how it is played, how loud: so that all are heard the same]
  const NOISES = {
    door: [1.1, (b) => { [0, 0.2, 0.4].forEach((t) => { b.tone([280, 150], t, 0.13, 0.6, 'sine'); b.noise(t, 0.05, 0.5, 'bandpass', 700, 2); }); b.tone([420, 640, 560], 0.72, 0.36, 0.05, 'sawtooth', { band: [900, 5] }); }, 1.3],
    frog: [1.1, (b) => { [0, 0.26, 0.62, 0.86].forEach((t, i) => b.tone([i % 2 ? 170 : 125, i % 2 ? 235 : 160], t, 0.2, 0.7, 'sawtooth', { wobble: [34, 40], band: [[700, 1150], 4], soft: 0.02 })); }, 4.8],
    rain: [1.5, (b) => { b.noise(0, 1.45, 0.16, 'highpass', 2600, 0.7, 0.25); for (let i = 0; i < 16; i++) { const f = 1500 + (i * 577) % 1700; b.tone([f, f * 0.6], 0.08 + i * 0.08, 0.05, 0.12, 'sine'); } }, 2],
    bell: [1.6, (b) => { [[1, 0.34], [2.01, 0.2], [2.76, 0.16], [4.07, 0.1], [5.4, 0.07]].forEach(([k, v], i) => b.tone(523 * k, 0, 1.55 - i * 0.24, v, 'sine', { soft: 0.004 })); }, .62],
    train: [1.5, (b) => { [[311, 0.12], [370, 0.12], [466, 0.1]].forEach(([f, v]) => { b.tone(f, 0, 0.2, v, 'square', { soft: 0.03, band: [900, 0.7] }); b.tone(f, 0.26, 0.42, v, 'square', { soft: 0.03, band: [900, 0.7] }); }); [0.8, 0.96, 1.12, 1.28].forEach((t, i) => b.noise(t, 0.12, i % 2 ? 0.3 : 0.5, 'bandpass', 420, 1.2)); }, 3],
    duck: [0.95, (b) => { [0, 0.27, 0.54].forEach((t) => b.tone([330, 270, 215], t, 0.21, 0.55, 'sawtooth', { band: [[1500, 950], 5], soft: 0.015 })); }, 7],
    clock: [1.35, (b) => { [0, 0.32, 0.64, 0.96].forEach((t, i) => { b.tone(i % 2 ? 1350 : 1900, t, 0.045, 0.5, 'square', { soft: 0.002, band: [i % 2 ? 1350 : 1900, 6] }); b.noise(t, 0.025, 0.4, 'bandpass', i % 2 ? 2300 : 3300, 4, 0.002); }); }, 1.6],
    bee: [1.3, (b) => { b.tone([205, 245, 190, 265, 205], 0, 1.25, 0.3, 'sawtooth', { wobble: [27, 14], band: [620, 0.9], soft: 0.12 }); b.tone([410, 490, 380, 530, 410], 0, 1.25, 0.09, 'sawtooth', { wobble: [27, 20], soft: 0.12 }); }, 2.3],
    drum: [1.2, (b) => { [0, 0.3, 0.45, 0.6, 0.9].forEach((t, i) => { b.tone([i === 1 || i === 2 ? 330 : 230, 105], t, 0.24, 0.85, 'sine', { soft: 0.003 }); b.noise(t, 0.035, 0.24, 'lowpass', 900, 0.7, 0.002); }); }, .6],
    owl: [1.6, (b) => { b.tone([350, 370, 340], 0, 0.24, 0.5, 'sine', { soft: 0.06 }); b.tone([370, 345], 0.36, 0.2, 0.42, 'sine', { soft: 0.05 }); b.tone([335, 390, 370, 320], 0.68, 0.8, 0.55, 'sine', { soft: 0.12, wobble: [6, 7] }); }, .62],
    horse: [1.3, (b) => { [0, 0.15, 0.42, 0.57, 0.84, 0.99].forEach((t, i) => { b.tone([i % 2 ? 620 : 880, i % 2 ? 430 : 610], t, 0.06, 0.6, 'triangle', { soft: 0.002 }); b.noise(t, 0.03, 0.4, 'bandpass', i % 2 ? 900 : 1350, 3, 0.002); }); }, 1.45],
    cat: [1.05, (b) => { b.tone([460, 690, 740, 610, 420], 0, 0.95, 0.5, 'sawtooth', { band: [[800, 1700, 1900, 1200, 700], 3.5], soft: 0.09, wobble: [7, 9] }); }, 2.6],
  };

  let bus = null, last = null;
  function stop() { if (last) { try { last.gain.setTargetAtTime(0, last.context.currentTime, 0.02); } catch (e) { /* closed */ } last = null; } }
  function open() {
    const ac = M.audio();
    if (!ac || M.isMuted()) return null;
    if (!bus || bus.context !== ac) { bus = ac.createGain(); bus.gain.value = 0.7; bus.connect(ac.destination); }
    return ac;
  }
  function play(id) {
    const ac = open(), n = NOISES[id];
    if (!ac || !n) return 0;
    stop();                                        // one door at a time
    last = ac.createGain(); last.connect(bus);
    last.gain.value = n[2];
    n[1](band(ac, last, ac.currentTime + 0.02));
    return n[0] * 1000;
  }
  // A stone of the path sings: a wooden xylophone note. sour = the stone that was not there
  function note(n, { sour = false, soft = 1 } = {}) {
    const ac = open();
    if (!ac) return;
    const b = band(ac, bus, ac.currentTime + 0.005), f = freq(n);
    if (sour) { b.tone([300, 80], 0, 0.4, 0.4, 'sine'); b.noise(0.05, 0.5, 0.35, 'bandpass', 900, 0.8, 0.03); return; }
    b.tone(f, 0, 0.7, 0.34 * soft, 'sine', { soft: 0.004 }); b.tone(f * 4, 0, 0.16, 0.1 * soft, 'sine', { soft: 0.003 }); b.tone(f / 2, 0, 0.3, 0.12 * soft, 'triangle');
  }
  // The feast: how each friend arrives, what it plays (a turn in C, so it goes with every song), the beat and the toast
  const band1 = (fn) => { const ac = open(); if (ac) fn(band(ac, bus, ac.currentTime + 0.01)); };
  const ARRIVE = {
    frog: (b) => { b.tone([180, 520], 0, 0.22, 0.4); b.tone([150, 90], 0.62, 0.16, 0.5); },
    owl: (b) => { [0, 0.18, 0.36].forEach((t) => b.noise(t, 0.14, 0.2, 'lowpass', 600, 0.8, 0.04)); b.tone([350, 370, 340], 0.6, 0.24, 0.3, 'sine', { soft: 0.05 }); },
    mole: (b) => { [0, 0.12, 0.24, 0.36].forEach((t) => b.noise(t, 0.1, 0.3, 'lowpass', 420, 1)); b.tone([140, 420], 0.5, 0.14, 0.4); },
    ladybird: (b) => b.tone([420, 620, 380, 520], 0, 0.8, 0.12, 'sawtooth', { wobble: [30, 20], band: [900, 1], soft: 0.08 }),
    rabbit: (b) => [0, 0.25, 0.5].forEach((t) => b.tone([260, 420], t, 0.12, 0.35)),
    mouse: (b) => [0, 0.09, 0.18, 0.27, 0.36, 0.45].forEach((t, i) => b.tone(900 + (i % 2) * 180, t, 0.05, 0.16, 'triangle', { soft: 0.003 })),
    hedgehog: (b) => b.noise(0, 0.7, 0.22, 'bandpass', 520, 1.2, 0.2),
    fox: (b) => [0, 0.22, 0.44].forEach((t) => b.tone([330, 300], t, 0.12, 0.2, 'triangle')),
    pica: (b) => [0.3, 0.46].forEach((t) => b.tone([1050, 720], t, 0.11, 0.24, 'sawtooth', { band: [1700, 2.5] })),
    nou: (b) => [0, 0.14].forEach((t, i) => b.tone([420 + i * 160, 640 + i * 160], t, 0.12, 0.3)),
  };
  const arrive = (id) => band1(ARRIVE[id] || ARRIVE.nou);
  const RIFFS = ['C E G E', 'G E C G', 'E G A G', 'A G E C'].map((r) => r.split(' '));
  const JAM = {
    frog: (b, f, t, i) => { b.tone([i % 2 ? 330 : 220, 105], t, 0.24, 0.7, 'sine', { soft: 0.003 }); b.noise(t, 0.035, 0.24, 'lowpass', 900, 0.7, 0.002); },
    owl: (b, f, t) => b.tone(f / 2, t, 0.22, 0.42, 'sawtooth', { band: [900, 1.4], soft: 0.03, wobble: [6, 5] }),
    mouse: (b, f, t) => b.tone(f, t, 0.24, 0.2, 'sawtooth', { band: [2000, 0.9], soft: 0.05, wobble: [6, 9] }),
    rabbit: (b, f, t) => b.tone(f, t, 0.18, 0.2, 'square', { band: [1500, 1], soft: 0.02 }),
    hedgehog: (b, f, t) => { b.tone(f, t, 0.45, 0.3, 'triangle', { soft: 0.004 }); b.tone(f * 2, t, 0.2, 0.08, 'sine', { soft: 0.004 }); },
    mole: (b, f, t) => b.tone(f / 2, t, 0.24, 0.3, 'square', { band: [600, 1.2], soft: 0.04 }),
    ladybird: (b, f, t) => { b.tone(f * 2, t, 0.6, 0.18, 'sine', { soft: 0.003 }); b.tone(f * 5.4, t, 0.25, 0.05, 'sine', { soft: 0.003 }); },
    fox: (b, f, t) => { b.tone(f / 2, t, 0.5, 0.4, 'triangle', { soft: 0.004 }); b.tone(f, t + 0.02, 0.3, 0.12, 'sawtooth', { band: [1200, 1], soft: 0.004 }); },
    pica: (b, f, t) => b.tone([f, f * 1.03, f], t, 0.2, 0.3, 'sawtooth', { band: [[900, 1400], 3], soft: 0.03 }),
    nou: (b, f, t) => { b.tone(f * 2, t, 0.06, 0.4, 'triangle', { soft: 0.002 }); b.noise(t, 0.03, 0.3, 'bandpass', 1800, 4, 0.002); },
  };
  let riff = 0;
  const jam = (id) => band1((b) => RIFFS[riff++ % RIFFS.length].forEach((n, i) => (JAM[id] || JAM.nou)(b, freq(n), i * 0.19, i)));
  const beat = (strong) => band1((b) => (strong ? b.tone([150, 70], 0, 0.16, 0.35, 'sine', { soft: 0.003 }) : b.noise(0, 0.05, 0.1, 'highpass', 5000, 0.8, 0.003)));
  const toast = () => band1((b) => { [2100, 2650, 3150].forEach((f, i) => b.tone(f, i * 0.05, 0.5, 0.12, 'sine', { soft: 0.002 })); ['C', 'E', 'G'].forEach((n) => { b.tone(freq(n) / 2, 0.12, 1.1, 0.16, 'triangle', { soft: 0.02 }); b.tone(freq(n), 0.12, 1.1, 0.1, 'triangle', { soft: 0.02 }); }); });
  // One more group of a table: up the scale
  const count = (k) => band1((b) => b.tone(freq('CDEFGAB'[k % 7]) * (k > 6 ? 2 : 1), 0, 0.22, 0.26, 'triangle', { soft: 0.004 }));
  const plop = () => band1((b) => { b.tone([260, 700], 0, 0.1, 0.12); b.noise(0.03, 0.2, 0.08, 'bandpass', 1100, 0.9, 0.02); });
  const crunch = () => { const ac = open(); if (!ac) return; const b = band(ac, bus, ac.currentTime); [0, 0.09, 0.2, 0.29].forEach((t, i) => b.noise(t, 0.06, 0.4 - i * 0.06, 'bandpass', 1500 + i * 350, 1.4, 0.003)); };
  const flap = () => { const ac = open(); if (!ac) return; const b = band(ac, bus, ac.currentTime); [0, 0.13, 0.26, 0.39, 0.52].forEach((t) => b.noise(t, 0.11, 0.3, 'lowpass', 700, 0.8, 0.03)); };
  const croak = () => { const ac = open(); if (!ac) return; const b = band(ac, bus, ac.currentTime); [0, 0.16].forEach((t) => b.tone([1050, 720], t, 0.11, 0.24, 'sawtooth', { band: [1700, 2.5] })); };   // Pica: cra, cra!
  const rustle = (kind) => {
    const ac = open(); if (!ac) return;
    const b = band(ac, bus, ac.currentTime);
    if (kind === 'stone') { b.tone([150, 90], 0, 0.22, 0.4, 'triangle'); b.noise(0, 0.2, 0.2, 'lowpass', 500, 1); } else if (kind === 'door') { b.tone([380, 560], 0, 0.2, 0.05, 'sawtooth', { band: [900, 5] }); b.tone([210, 120], 0.02, 0.09, 0.3); } else if (kind === 'mound') { b.tone([180, 420], 0, 0.14, 0.32); b.noise(0, 0.14, 0.16, 'lowpass', 900, 1); } else [0, 0.05, 0.11].forEach((t) => b.noise(t, 0.09, 0.16, 'bandpass', 3400, 0.8, 0.01));
  };
  async function render(id, rate = 22050) {
    const n = NOISES[id], ac = new OfflineAudioContext(1, Math.round(rate * n[0]), rate), g = ac.createGain();
    g.gain.value = n[2]; g.connect(ac.destination);
    n[1](band(ac, g, 0));
    return (await ac.startRendering()).getChannelData(0);
  }
  window.NouSounds = { play, stop, note, arrive, jam, beat, toast, count, plop, crunch, flap, croak, rustle, render, ids: Object.keys(NOISES) };
})();

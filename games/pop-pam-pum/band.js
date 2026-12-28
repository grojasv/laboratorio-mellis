// One short, synthesised sample per sound. Keep the low drum's second harmonic
// audible on phone speakers. Three staggered bursts make the hands sound broad.
(function () {
  const tau = 2 * Math.PI;
  function sample(ac, length, wave) {
    const b = ac.createBuffer(1, Math.ceil(length * ac.sampleRate), ac.sampleRate);
    const data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ac.sampleRate;
      data[i] = wave(t) * Math.min(1, t * 1200, (length - t) * 500);
    }
    return b;
  }

  function instruments(ac) {
    let low = 0, high = 0;
    return [
      sample(ac, .19, t => {
        const noise = Math.random() * 2 - 1;
        low += .12 * (noise - low);
        high += .55 * (noise - high);
        const age = t < .026 ? t % .013 : t - .026;
        return .6 * (high - low) * Math.exp(-age * (t < .026 ? 140 : 32));
      }),
      sample(ac, .2, t => .26 * Math.sin(tau * (224 * t + .75 * (1 - Math.exp(-t * 75)))) * Math.exp(-24 * t)
        + .18 * Math.sin(tau * 389 * t) * Math.exp(-48 * t)),
      sample(ac, .42, t => {
        const phase = tau * (91 * t + 1.6 * (1 - Math.exp(-t * 40)));
        return (.36 * Math.sin(phase) + .17 * Math.sin(2 * phase)) * Math.exp(-12 * t);
      }),
      sample(ac, .095, t => (.18 * Math.sin(tau * 880 * t) + .08 * Math.sin(tau * 1380 * t)) * Math.exp(-52 * t)),
    ];
  }

  // The audio clock sets the pace. Frames only refill a short lookahead and
  // reveal the notes already queued once their playback time arrives.
  window.PumBand = function (M) {
    let ac, sounds, output, frame, level = 1, speaking = false;
    const now = () => ac ? ac.currentTime : performance.now() / 1000;
    function volume() {
      if (!output) return;
      const gain = M.isMuted() ? 0 : level * (speaking ? .22 : .8);
      output.gain.setTargetAtTime(gain, ac.currentTime, .005);
    }
    function stop() {
      cancelAnimationFrame(frame);
      if (output) output.disconnect();
      output = null;
    }
    function hit(index, when, gain, rate = 1) {
      if (!output || !gain) return;
      const source = ac.createBufferSource(), gainNode = ac.createGain();
      source.buffer = sounds[index];
      source.playbackRate.value = rate;
      gainNode.gain.value = gain;
      source.connect(gainNode).connect(output);
      source.start(when);
    }
    function tap(index) {
      if (M.isMuted()) return;
      ac = M.audio(); // wake audio on the very first touch, even before a loop starts
      if (!ac) return;
      sounds ||= instruments(ac);
      if (!output) {
        output = ac.createGain();
        output.connect(ac.destination);
        volume();
      }
      hit(index, now(), 1);
    }
    function start({ bpm, length = Infinity, score, show, done, from = 0, delay = .09 }) {
      stop();
      ac = M.audio();
      level = 1;
      if (ac) {
        if (ac.state === 'interrupted') ac.resume();
        sounds ||= instruments(ac);
        output = ac.createGain();
        output.connect(ac.destination);
        volume();
      }
      const beat = 60 / bpm;
      // A quick cover pick can land before the twins' win jingle ends.
      const origin = now() + Kit.sound.left() / 1000 + delay - from * beat;
      let next = from;
      const queue = [];
      function pump() {
        const t = now();
        if (t >= origin + length * beat) {
          stop();
          done();
          return;
        }
        while (next < length && origin + next * beat < t + .2) {
          const when = origin + next * beat;
          const note = score(next);
          if (when >= t - .05) {
            if (note.tick) hit(3, when, note.tick, next % 4 ? .88 : 1.15);
            note.parts.forEach((on, i) => { if (on) hit(i, when, note.gain); });
            if (note.applause) {
              // Scatter short claps like a little audience, with different pitches.
              for (let j = 0; j < 11; j++) {
                hit(0, when + beat * (j + Math.random()) / 11, .8 - next * .18, .72 + Math.random() * .65);
              }
            }
            if (note.roll) {
              for (let j = 0; j < 6; j++) hit(1, when + beat * j / 6, .28 + .11 * (next % 4) + .04 * j, 1 + .14 * (next % 4));
            }
          }
          queue.push({ n: next++, when, note });
        }
        let current;
        while (queue.length && queue[0].when <= t) current = queue.shift();
        if (current) show(current.n, current.note);
        frame = requestAnimationFrame(pump);
      }
      pump();
    }
    return {
      start, stop, volume, tap,
      dynamics(value) { level = value; volume(); },
      duck(value) { speaking = value; volume(); },
    };
  };
})();

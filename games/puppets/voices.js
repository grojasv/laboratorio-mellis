// What the puppets say of themselves (All about me, its show, the little words between questions), and how any line of the theatre is said:
// PuppetVoices.say(role, text). Role → voice: ROLE_VOICE in plays-data.js. What is recorded is read from the texts here, in plays-data.js
// and in units/ (speech/puppets/lines.mjs), so a new line goes in one of them, never in the code that says it.
(function () {
  const M = window.Mellis, A = window.PuppetArt, PD = window.PuppetPlaysData;

  // ---------- All about me ----------
  const NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const FOOD = [['pizza', '🍕'], ['ice cream', '🍦'], ['apples', '🍎'], ['chocolate', '🍫'], ['carrots', '🥕'], ['bananas', '🍌'],
    ['broccoli', '🥦'], ['fish', '🐟'], ['tomatoes', '🍅'], ['cheese', '🧀'], ['pasta', '🍝'], ['onions', '🧅']].map(([en, icon]) => ({ id: en, en, icon }));
  const ABOUT = [
    { id: 'name', q: "What's your name?", sub: { ca: 'Com et dius?', es: '¿Cómo te llamas?', en: 'Type your name' } },
    { id: 'age', q: 'How old are you?', sub: { ca: 'Quants anys tens?', es: '¿Cuántos años tienes?', en: 'Pick a number' },
      opts: [5, 6, 7, 8, 9, 10].map((n) => ({ id: n, en: NUMS[n] })) },
    { id: 'colour', q: "What's your favourite colour?", sub: { ca: 'Quin és el teu color preferit?', es: '¿Cuál es tu color favorito?', en: 'Pick one' },
      opts: Object.keys(A.COLOURS).map((c) => ({ id: c, en: c, swatch: A.COLOURS[c] })) },
    { id: 'like', q: 'What food do you like?', sub: { ca: "Quin menjar t'agrada?", es: '¿Qué comida te gusta?', en: 'Pick one' }, opts: FOOD },
    { id: 'dislike', q: "What food don't you like?", sub: { ca: "Quin menjar no t'agrada?", es: '¿Qué comida no te gusta?', en: 'Pick one' }, opts: FOOD },
    { id: 'pet', q: "What's your favourite pet?", sub: { ca: 'Quin és el teu animal preferit?', es: '¿Cuál es tu animal favorito?', en: 'Pick one' },
      opts: [['dog', '🐶'], ['cat', '🐱'], ['fish', '🐠'], ['rabbit', '🐰'], ['bird', '🐦'], ['hamster', '🐹'], ['horse', '🐴'], ['turtle', '🐢'], ['snake', '🐍']].map(([en, icon]) => ({ id: en, en, icon })) },
    { id: 'can', q: 'What can you do?', sub: { ca: 'Què saps fer?', es: '¿Qué sabes hacer?', en: 'Pick one' },
      opts: [['swim', '🏊'], ['dance', '💃'], ['sing', '🎤'], ['draw', '🎨'], ['ride a bike', '🚲'], ['jump', '🤸'], ['read', '📖'], ['run', '🏃'], ['cook', '🍳'],
      ['catch', '🤾'], ['hop', '🦘'], ['climb', '🧗'], ['play football', '⚽'], ['write', '✍️']].map(([en, icon]) => ({ id: en, en, icon })) },
  ];
  // The lines of its show. The first one has a name in it: always the phone's voice (or hers).
  const aboutMe = (me) => [
    `Hello! My name is <b>${me.name}</b>.`,
    `I am <b>${NUMS[me.age]}</b> years old.`,
    `My favourite colour is <b>${me.colour}</b>.`,
    `I like <b>${me.like}</b>.`,
    `I don't like <b>${me.dislike}</b>.`,
    `My favourite pet is a <b>${me.pet}</b>.`,
    `I can <b>${me.can}</b>.`,
  ];
  const SAY = {
    look: 'Look!', wrong: 'No, I was wrong!', thanks: 'Oops! Thank you!',                          // «teach the puppet»
    bow: 'Thank you, thank you!', oops: 'Oops!', sneezing: 'Aaah... aaah...', sneeze: 'Atishoo!', sneezed: 'Excuse me!',   // the silly endings
    spin: "Wheee! I'm so dizzy!", burp: 'Oh! Excuse me!', jump: 'Ta-da!',
  };

  // ---------- Saying a line ----------
  const TICK = 60; // ms between two shapes of the mouth
  let flap = 0;
  // How open the mouth is every TICK of a line's clips, 0 to 1, from how loud they are. Worked out once, when the line starts, off the main
  // thread: nothing listens to the sound while it plays. null when it cannot be known.
  async function loudness(line, voice) {
    try {
      const { clips } = await Kit.speech.load(), out = [];
      for (const s of Kit.speech.sentences(M.spoken(line))) {
        const clip = await caches.match(Kit.url(`speech/${clips[`puppet-${voice}`][Kit.speech.key(s)]}`));
        const sound = await M.audio().decodeAudioData(await clip.arrayBuffer()), x = sound.getChannelData(0), n = Math.round(sound.sampleRate * TICK / 1000);
        for (let at = 0; at < x.length; at += n) {
          let sum = 0;
          for (let i = at; i < at + n && i < x.length; i += 4) sum += x[i] * x[i];
          const v = Math.sqrt(sum / (n / 4)) * 6;
          out.push(v < 0.08 ? 0 : Math.min(1, v));
        }
      }
      return out;
    } catch (e) { return null; }
  }
  // Says a line (its HTML is dropped) as a role of ROLE_VOICE: its recording, else the phone's voice bent by its pitch and rate.
  //   mouth(v)       from 0, shut, to 1, wide open, while it is heard      start(), then()   it begins; it is over (or cut)
  //   rate, pitch    instead of the role's, for the phone's voice
  function say(role, text, { mouth, start, then, ...bend } = {}) {
    const { voice, rate, pitch } = { ...(PD.ROLE_VOICE[role] || PD.ROLE_VOICE.player), ...bend };
    const line = String(text || '').replace(/<[^>]+>/g, ''), clips = M.recorded(line, `puppet-${voice}`);
    clearInterval(flap);
    M.speak(line, 'en', {
      voice, rate, pitch,
      onstart() {
        if (start) start();
        if (!mouth) return;
        let from = 0, loud = null, n = 0;
        flap = setInterval(() => {
          if (clips && !from) { // still on its way
            if (!Kit.speech.talking) return;
            from = performance.now();
            loudness(line, voice).then((l) => { loud = l; });
          }
          if (loud) mouth(loud[Math.floor((performance.now() - from) / TICK)] || 0);
          else if (n++ % 2 === 0) mouth(Math.random() < 0.25 ? 0 : 0.4 + Math.random() * 0.6);
        }, TICK);
      },
      onend() {
        clearInterval(flap);
        if (mouth) mouth(0);
        if (then) then();
      },
    });
  }
  const hush = () => { clearInterval(flap); M.hush(); };

  window.PuppetVoices = { NUMS, FOOD, ABOUT, SAY, aboutMe, say, hush };
})();

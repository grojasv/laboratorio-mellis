// The studio gives the stage its cue at each sound effect. Keep the scenery
// mounted throughout so curtains, actors and audience can cross between acts.
window.RadioTheatre = (function () {
  const M = window.Mellis;
  const stage = document.getElementById('scene');
  function envelope(audio, duration) {
    const samples = audio.getChannelData(0);
    const levels = new Float32Array(Math.ceil(duration * 25));
    const stride = samples.length / levels.length;
    let peak = 0.035;
    for (let i = 0; i < levels.length; i++) {
      const a = Math.floor(i * stride), b = Math.floor((i + 1) * stride);
      let energy = 0;
      for (let k = a; k < b; k++) energy += samples[k] ** 2;
      levels[i] = Math.sqrt(energy / Math.max(1, b - a));
      peak = Math.max(peak, levels[i]);
    }
    return levels.map(v => Math.sqrt(v / peak));
  }

  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const clouds = ['', 'translate(218 38) scale(.8)', 'translate(86 -12) scale(.55)'].map(transform =>
    `<path fill="#fffbed" opacity=".8" transform="${transform}" d="M5 112q-9-24 21-23a27 27 0 0 1 53-2q35-2 28 25Z"/>`).join('');
  const flags = `<path d="M0 26 Q180 124 360 26" fill="none" stroke="#542947" stroke-width="4"/>${repeat(12, i =>
    `<path d="M${i * 30} ${26 + i*(12-i)*1.36} l15 27 12 -25Z" fill="${['#ffe46a','#fb576d','#6ee7de'][i % 3]}"/>`)}`;
  const scenery = {
    royal: `${clouds}<circle cx="252" cy="112" r="52" fill="#ffef9f"/>
      <path d="M0 265L70 135 120 189 210 83 360 243V330H0Z" fill="#9571be"/>
      <path d="M151 152L210 83 257 134 214 117 202 137 191 125Z" fill="#ffe4ea"/>
      <path d="M0 207Q146 176 360 266V365H0Z" fill="#5955a3"/>
      <g fill="#fccdbd" stroke="#674170" stroke-width="3">${[22,79,265,305].map((x,i) =>
        `<g transform="translate(${x} ${i%2 ? 145 : 190})"><rect width="38" height="130" rx="5"/>
        <path d="M-5 0L19 -50 43 0Z" fill="#ce3175"/><path d="M19-50V-76l23 7-22 8" fill="#ffd543"/>
        <rect x="14" y="12" width="10" height="26" rx="5" fill="#664678"/></g>`).join('')}</g>
      <path d="M0 221Q81 297 195 253T360 211V340H0Z" fill="#297275"/>
      <path d="M0 249Q128 201 360 296V344H0Z" fill="#3ba990"/>`,
    sea: `<circle cx="263" cy="104" r="47" fill="#fff8b6"/>${clouds}
      <path d="M0 171 Q90 146 180 171T360 171V340H0Z" fill="#0c93bf"/>
      <path d="M0 238 Q44 225 68 180Q144 256 360 216V340H0Z" fill="#057caa"/>
      <path d="M0 220Q100 272 177 237T360 240V310H0Z" fill="#35decd" stroke="#e0fff8" stroke-width="7"/>
      <path d="M0 245Q123 278 360 265V340H0Z" fill="#ffe19c"/>
      <path d="M5 282Q65 235 58 147" stroke="#99502d" stroke-width="16" fill="none"/>
      <path d="M58 148Q2 96 -20 174Q17 143 50 154Q5 150 20 210Q49 164 58 156Q77 177 84 209Q99 173 68 148Q111 138 133 164Q120 97 58 148" fill="#14855f"/>
      <path d="M129 98q11-10 22 5q6-17 19-14M97 71q9-8 17 2q6-12 15-10" fill="none" stroke="#3a376c" stroke-width="4" stroke-linecap="round"/>`,
    circus: `<path d="M0 0L49 0 206 300 117 300ZM270 0H330L251 300H156Z" fill="#ffd36c" opacity=".28"/>
      <path d="M18 275V165L105 83 192 165V274Z" fill="#fff2b3"/>
      <path d="M18 268V165L105 83 49 165V270M84 270V165L105 83 121 165V270M154 270V165L105 83 192 165V270" fill="#f84953"/>
      <path d="M6 172H201" stroke="#fcae46" stroke-width="15"/>
      <g fill="none" stroke="#ffc476" stroke-width="5"><circle cx="291" cy="183" r="73"/><path d="M250 290L290 183 330 290"/>
        ${repeat(8, i => `<g transform="rotate(${45*i} 291 183)"><path d="M291 183V111"/><circle cx="291" cy="110" r="10" fill="#f16384"/></g>`)}</g>
      <ellipse cx="153" cy="290" rx="235" ry="66" fill="#9a3462"/>${flags}`,
    space: `${repeat(72, i => `<circle cx="${(i * 137) % 360}" cy="${(i * i * 19) % 260}" r="${i%4*.6+.8}" fill="#fffada"/>`)}
      <g transform="rotate(-24 265 126)"><circle cx="265" cy="126" r="48" fill="#ec7aaf"/>
      <path d="M224 103Q256 132 312 116M219 128Q247 156 300 150" fill="none" stroke="#ffb38f" stroke-width="10"/>
      <ellipse cx="265" cy="131" rx="88" ry="12" fill="none" stroke="#ffef9a" stroke-width="6"/></g>
      <path d="M0 239Q138 192 360 251V363H0Z" fill="#8070c5"/>
      <path d="M0 225Q90 276 360 231V343H0Z" fill="#bba7f4"/>
      <g fill="#7765bf"><ellipse cx="61" cy="257" rx="22" ry="9"/><ellipse cx="252" cy="280" rx="32" ry="12"/>
      <ellipse cx="305" cy="251" rx="11" ry="5"/></g>`,
  };
  function backdrop(theme) {
    return `<svg class="scenery" viewBox="0 0 360 420" preserveAspectRatio="none" aria-hidden="true">${scenery[theme]}</svg>`;
  }

  // Each mishap has its own stage direction, keyed by its picture.
  const directions = {
    '🐸': ['rain', 17], '🍕': ['rain', 16], '🧦': ['socks', 14], '🫧': ['rise', 15],
    '🌪️': ['storm', 1], '🧊': ['frost', 13], '🗝️': ['lost', 1], '🐭': ['pirates', 7],
    '🌊': ['surf', 3], '🎺': ['blast', 10], '🧁': ['cake', 1], '👟': ['shoes', 7],
    '🍉': ['rain', 14], '🧹': ['socks', 11], '🍦': ['cake', 1], '🎩': ['shoes', 9],
  };
  function particles(n, picture) {
    return repeat(n, i => `<i style="--i:${i};--x:${(i*41+4)%97}%;--y:${(i*23+9)%68}%;--delay:${-(i*.73)%2.35}s;--size:${9+(i*31)%12}cqw">${picture(i)}</i>`);
  }
  function mount([hero, place, trouble]) {
    const [mode, n] = directions[trouble.e];
    stage.className = place.sound;
    stage.dataset.effect = mode;
    stage.innerHTML = `<div class="set">${backdrop(place.sound)}
      <div class="location">${place.e}</div><div class="boards"></div><div class="light"></div>
      <div class="event ${mode}">${particles(n,i => mode === 'blast' && i ? '🎶' : mode === 'pirates' && i%3 === 1 ? '🏴‍☠️' : trouble.e)}</div>
      <div class="actor"><div><b>${hero.e}</b></div></div>
      <div class="sparkles">${particles(15, i => ['🎊','🎵','✨'][i%3])}</div>
      <div class="velvet left"></div><div class="velvet right"></div><div class="valance"></div>
      <div class="announcement"><strong></strong><span></span></div><b class="act"></b>
      <div class="crowd">${repeat(10, i => `<div style="--i:${i}"><i></i><i></i></div>`)}
        <aside data-host="quiet">${M.mascotsSVG('cheer')}</aside></div>
      <div class="flowers">${particles(12, i => ['🌷','🌼','🌹'][i%3])}</div></div>`;
  }
  function play(cards, beat, title, label, bow) {
    if (beat === -5 || (beat === -4 && stage.dataset.beat !== '-5') || !stage.querySelector('.actor')) mount(cards);
    stage.dataset.beat = beat;
    stage.dataset.bow = bow ?? '';
    stage.querySelector('.announcement strong').textContent = title;
    stage.querySelector('.announcement span').textContent = beat === -5 ? '🎙️' : beat < -1 ? -1 - beat : '🎶';
    stage.querySelector('.act').textContent = label || '';
  }
  return { play, envelope, backdrop, directions };
})();

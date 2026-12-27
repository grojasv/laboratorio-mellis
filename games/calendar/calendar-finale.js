// 12 bespoke close-up storybook Feast Finales (day & golden night) for La roda de l'any.
// viewBox="0 -100 360 500" + preserveAspectRatio="xMidYMax slice" fills 100% of the stage from the smallest phone to a wide screen
// 3-5 big expressive characters (>= 95u tall) with varied poses, clear spot for Full, two-beat 6-8s stories, and tap reactions.
(function () {
  const INK = '#3a3a5c';
  const S = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const S2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  let uid = 0;

  // ---------- Big storybook character builder (~105 SVG units tall, 4 distinct lively poses!) ----------
  function bigPerson(id, x, y, o) {
    const shirt = o.shirt || '#3a86ff';
    const pants = o.pants || '#3d405b';
    const hair = o.hair || '#5c3d2e';
    const skin = o.skin || '#ffd9b8';
    const hat = o.hat || '';
    const prop = o.prop || '';
    const cls = o.cls || '';
    const pose = o.pose || 0;
    const flip = o.flip ? 'scale(-1 1)' : '';
    const tilt = pose === 1 ? 'rotate(-4)' : pose === 3 ? 'rotate(5)' : '';

    // Distinct leg stances per pose
    const legs = pose === 3
      ? `<rect x="-15" y="28" width="11" height="22" rx="5" fill="${pants}" ${S} transform="rotate(10 -10 30)"/>
         <rect x="4" y="27" width="11" height="22" rx="5" fill="${pants}" ${S} transform="rotate(-22 8 30)"/>
         <ellipse cx="-13" cy="50" rx="8" ry="4.5" fill="#4f4a63" ${S2}/>
         <ellipse cx="16" cy="48" rx="8" ry="4.5" fill="#4f4a63" ${S2}/>`
      : pose === 1
      ? `<rect x="-16" y="28" width="11" height="22" rx="5" fill="${pants}" ${S} transform="rotate(12 -10 30)"/>
         <rect x="5" y="28" width="11" height="22" rx="5" fill="${pants}" ${S} transform="rotate(-12 10 30)"/>
         <ellipse cx="-14" cy="50" rx="8" ry="4.5" fill="#4f4a63" ${S2}/>
         <ellipse cx="14" cy="50" rx="8" ry="4.5" fill="#4f4a63" ${S2}/>`
      : `<rect x="-14" y="28" width="11" height="22" rx="5" fill="${pants}" ${S}/>
         <rect x="3" y="28" width="11" height="22" rx="5" fill="${pants}" ${S}/>
         <ellipse cx="-9" cy="50" rx="8" ry="4.5" fill="#4f4a63" ${S2}/>
         <ellipse cx="9" cy="50" rx="8" ry="4.5" fill="#4f4a63" ${S2}/>`;

    // Distinct arm gestures per pose (0: hip + wave, 1: cheering wide, 2: holding/clapping forward, 3: skipping swing)
    const armPaths = pose === 1
      ? ['M-19 0 q-16 -10 -20 -20', 'M19 0 q16 -10 20 -20']
      : pose === 2
      ? ['M-19 4 q-10 12 4 16', 'M19 4 q10 12 -4 16']
      : pose === 3
      ? ['M-19 0 q-14 -12 -16 -22', 'M19 6 q14 10 16 14']
      : ['M-19 4 q-12 12 -2 20', 'M19 1 q14 -8 18 -18'];
    const arms = armPaths.map((d) =>
      `<path d="${d}" fill="none" stroke="${skin}" stroke-width="9" stroke-linecap="round"/>
       <path d="${d}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`).join('');

    return `<g class="fin-actor" data-actor="${id}" transform="translate(${x} ${y}) ${flip}">
      <g class="fin-anim ${cls}"><g${tilt ? ` transform="${tilt}"` : ''}>
        <ellipse cx="0" cy="54" rx="22" ry="6" fill="rgba(58,58,92,.2)"/>
        ${legs}
        <path d="M-20 32 v-28 q0 -16 20 -16 q20 0 20 16 v28 z" fill="${shirt}" ${S}/>
        ${arms}
        <circle cx="0" cy="-28" r="22" fill="${skin}" ${S}/>
        <path d="M-22 -30 q6 -24 22 -24 q16 0 22 24 q-8 -9 -22 -8 q-14 -1 -22 8 z" fill="${hair}" ${S}/>
        <ellipse cx="-8" cy="-28" rx="3.4" ry="4.4" fill="${INK}"/><ellipse cx="8" cy="-28" rx="3.4" ry="4.4" fill="${INK}"/>
        <circle cx="-6.8" cy="-29.5" r="1.4" fill="#fff"/><circle cx="9.2" cy="-29.5" r="1.4" fill="#fff"/>
        <circle cx="-14" cy="-21" r="4" fill="#ff9ec7" opacity=".7"/><circle cx="14" cy="-21" r="4" fill="#ff9ec7" opacity=".7"/>
        <path d="M-7 -18 q7 7 14 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
        ${hat}
        ${prop}
      </g></g>
    </g>`;
  }

  // Big costumed Full placed directly inside the scene (~95u tall, dedicated clear spot!)
  function sceneFull(x, y, m, abbr, extra) {
    const inner = window.CAL_ART ? window.CAL_ART.fullSVG(abbr, { month: m }) : '';
    const stripped = inner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    return `<g class="fin-actor" data-actor="full" transform="translate(${x} ${y})">
      <g class="fin-anim v-hop-soft">
        <ellipse cx="0" cy="50" rx="28" ry="7" fill="rgba(58,58,92,.22)"/>
        <g transform="translate(-48 -52) scale(0.95)">${stripped}</g>
        ${extra || ''}
      </g>
    </g>`;
  }

  function svgOpen(gold) {
    return `<svg class="finale-svg is-feast${gold ? ' is-gold' : ''}" viewBox="0 -100 360 500" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">`;
  }

  function skyGrad(id, c1, c2) {
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect class="fin-bg-fill" x="0" y="-100" width="360" height="500" fill="url(#${id})"/>`;
  }

  function starsAndLanterns(gold, lanternY) {
    let s = '';
    if (gold) {
      s += `<g class="v-twinkle">${[[38, -56], [116, -72], [202, -60], [296, -68], [34, 24], [92, 12], [156, 28], [218, 14], [284, 26], [330, 42], [62, 56], [254, 52]].map(([x, y], i) =>
        `<circle cx="${x}" cy="${y}" r="${i % 2 ? 3.2 : 2.2}" fill="${i % 3 ? '#fff3b0' : '#ffd23f'}"/>`).join('')}</g>`;
      if (lanternY) {
        s += `<path d="M-6 ${lanternY} Q180 ${lanternY + 28} 366 ${lanternY}" fill="none" stroke="#ffd23f" stroke-width="2.6"/>
          ${[56, 118, 180, 242, 304].map((x) => `<circle class="v-twinkle" cx="${x}" cy="${lanternY + (x === 180 ? 14 : x === 118 || x === 242 ? 10 : 4)}" r="7" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/>`).join('')}`;
      }
    } else {
      // Soft storybook clouds in the upper sky so tall screens (390x844) look lively all the way up
      s += `<g opacity=".72" fill="#fff">
        <g transform="translate(88 -24)"><ellipse cx="0" cy="4" rx="28" ry="11"/><circle cx="-10" cy="-2" r="11"/><circle cx="8" cy="-4" r="13"/></g>
        <g transform="translate(274 -36)"><ellipse cx="0" cy="4" rx="24" ry="10"/><circle cx="-8" cy="-2" r="10"/><circle cx="6" cy="-3" r="11"/></g>
      </g>`;
    }
    return s;
  }

  function stoneFacade(y, gold) {
    const wall = gold ? '#574e78' : '#f5dfc2';
    const roof = gold ? '#8c3d35' : '#d96b43';
    const win = '#ffe066';
    return `<g ${S}>
      <rect x="-4" y="${y}" width="112" height="170" fill="${wall}"/>
      <polygon points="-8,${y} 52,${y - 36} 112,${y}" fill="${roof}"/>
      <rect x="20" y="${y + 24}" width="26" height="34" rx="4" fill="${win}"/><rect x="62" y="${y + 24}" width="26" height="34" rx="4" fill="${win}"/>
      <rect x="252" y="${y - 6}" width="112" height="176" fill="${wall}"/>
      <polygon points="248,${y - 6} 308,${y - 42} 368,${y - 6}" fill="${roof}"/>
      <rect x="272" y="${y + 20}" width="26" height="34" rx="4" fill="${win}"/><rect x="314" y="${y + 20}" width="26" height="34" rx="4" fill="${win}"/>
      <rect x="108" y="${y + 18}" width="144" height="152" fill="${gold ? '#4a4369' : '#edd2af'}"/>
      <rect x="148" y="${y - 54}" width="64" height="78" fill="${gold ? '#5c5380' : '#f2d8b6'}"/>
      <polygon points="142,${y - 54} 180,${y - 84} 218,${y - 54}" fill="${roof}"/>
      <path d="M168 ${y - 12} v-20 a12 12 0 0 1 24 0 v20 z" fill="#3a335c"/><circle cx="180" cy="${y - 22}" r="6" fill="#ffd23f"/>
    </g>`;
  }

  // ---------- 12 Bespoke Month Compositions ----------
  function finaleSVG(m, opts) {
    const o = opts || {};
    const gold = !!o.gold;
    const lang = o.lang || 'ca';
    const abbr = window.CAL_DATA ? window.CAL_DATA.MONTHS_SHORT[lang][m] : 'GEN';
    const id = `fin${++uid}`;

    switch (m) {
      case 0: // GENER: Act 1 (0..4.4s) = ALL THREE Kings whole on camels crossing the plaza with falling sweets; Act 2 (4.0s+) = Fogueró & dimonis!
        return `${svgOpen(gold)}
          ${skyGrad(id, gold ? '#11163d' : '#7ab8f5', gold ? '#2d2866' : '#dceeff')}
          ${starsAndLanterns(gold, 124)}
          ${stoneFacade(126, gold)}
          <path d="M0 234 Q180 220 360 234 V400 H0 Z" fill="${gold ? '#353159' : '#d6c5ae'}" ${S}/>
          <ellipse cx="180" cy="316" rx="145" ry="26" fill="${gold ? 'rgba(255,170,60,.16)' : 'rgba(255,210,120,.25)'}"/>

          <!-- ACT 1 (0..4.4s): ALL THREE Kings WHOLE riding slowly across the cobblestone square tossing sweets! -->
          <g class="fin-actor fin-kings-act" data-actor="kings" transform="translate(0 248)">
            <g class="fin-anim">
              ${[90, 178, 266].map((kx, idx) => `<g transform="translate(${kx} 0)">
                <ellipse cx="0" cy="46" rx="30" ry="7" fill="rgba(58,58,92,.24)"/>
                <path d="M-18 44 v-22 M-7 44 v-22 M7 44 v-22 M18 44 v-22" stroke="#b87e3c" stroke-width="5.2" stroke-linecap="round"/>
                <path d="M-24 18 q6 -22 15 -13 q9 -20 20 -4 q13 2 17 -16 q5 -8 10 -2 q3 7 -7 11 q-4 16 -8 24 H-24 Z" fill="#d9a05b" ${S}/>
                <circle cx="31" cy="-12" r="2" fill="${INK}"/>
                <rect x="-11" y="-32" width="22" height="28" rx="7" fill="${['#9b5de5', '#2ec4b6', '#e5383b'][idx]}" ${S}/>
                <circle cx="0" cy="-44" r="12.5" fill="${idx === 2 ? '#8d5524' : '#ffd9b8'}" ${S}/>
                ${idx === 0 ? `<path d="M-8 -38 q8 13 16 0 z" fill="#fff"/>` : idx === 1 ? `<path d="M-7 -38 q7 10 14 0 z" fill="#8d5a2b"/>` : ''}
                <circle cx="-4" cy="-45" r="2" fill="${INK}"/><circle cx="4" cy="-45" r="2" fill="${INK}"/>
                <path d="M-4 -39 q4 4 8 0" fill="none" stroke="${INK}" stroke-width="2"/>
                <path d="M-11 -54 l4 -11 l7 5 l7 -5 l4 11 z" fill="#ffd23f" ${S2}/>
                <!-- Falling colourful wrapped sweets raining down! -->
                <g class="fin-sweets-rain" style="animation-delay:${idx * 0.35}s">
                  <ellipse cx="-16" cy="-18" rx="6" ry="3.5" fill="${['#ff6fb5', '#ffd23f', '#4cc9f0'][idx]}" ${S2}/>
                  <ellipse cx="18" cy="-26" rx="5.5" ry="3.5" fill="${['#ffd23f', '#8ac926', '#ff6fb5'][idx]}" ${S2}/>
                  <circle cx="0" cy="-10" r="4" fill="#fff3b0" ${S2}/>
                </g>
              </g>`).join('')}
            </g>
          </g>

          <!-- ACT 2 (4.0s+): Giant Sant Antoni fogueró ignites & TWO BIG smiling dimonis dance around it! -->
          <g class="fin-sant-act">
            <g class="fin-actor" data-actor="foguero" transform="translate(206 314)">
              <g class="fin-anim">
                <rect x="-42" y="10" width="84" height="15" rx="5" fill="#7a4a2a" ${S} transform="rotate(-7)"/>
                <rect x="-42" y="10" width="84" height="15" rx="5" fill="#9c6239" ${S} transform="rotate(8)"/>
                <g class="v-flame">
                  <path d="M-38 14 Q-44 -48 0 -84 Q44 -48 38 14 Z" fill="#ff5a26" ${S}/>
                  <path d="M-23 14 Q-26 -28 0 -58 Q26 -28 23 14 Z" fill="#ffd23f"/>
                  <path d="M-11 14 Q-12 -10 0 -28 Q12 -10 11 14 Z" fill="#fff6c9"/>
                </g>
                <g class="v-sparks">
                  <circle cx="-26" cy="-86" r="4.5" fill="#ffd23f"/><circle cx="24" cy="-96" r="4" fill="#ff7b26"/>
                  <circle cx="0" cy="-108" r="5" fill="#fff099"/><circle cx="34" cy="-68" r="3.5" fill="#ffd23f"/>
                </g>
              </g>
            </g>
            ${[[130, 298, 'dimoni-l', false], [282, 298, 'dimoni-r', true]].map(([dx, dy, aid, flip]) => `
              <g class="fin-actor" data-actor="${aid}" transform="translate(${dx} ${dy}) ${flip ? 'scale(-1 1)' : ''}">
                <g class="fin-anim v-hop">
                  <ellipse cx="0" cy="54" rx="24" ry="7" fill="rgba(58,58,92,.24)"/>
                  <rect x="-15" y="28" width="11" height="24" rx="5" fill="#9b1b1b" ${S}/>
                  <rect x="4" y="28" width="11" height="24" rx="5" fill="#9b1b1b" ${S}/>
                  <path d="M-22 32 v-34 q0 -22 22 -22 q22 0 22 22 v34 z" fill="#d62828" ${S}/>
                  <path d="M-12 6 h24 M-14 18 h28" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round"/>
                  <circle cx="0" cy="-32" r="20" fill="#e63946" ${S}/>
                  <path d="M-14 -46 l-10 -18 l16 8 M14 -46 l10 -18 l-16 8" fill="#ffd23f" ${S}/>
                  <circle cx="-7" cy="-34" r="3.5" fill="#fff"/><circle cx="7" cy="-34" r="3.5" fill="#fff"/>
                  <circle cx="-6" cy="-34" r="1.8" fill="${INK}"/><circle cx="8" cy="-34" r="1.8" fill="${INK}"/>
                  <path d="M-9 -22 q9 9 18 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
                  <path d="M22 4 l22 -30 m-8 2 l10 -12 m-4 14 l10 -12" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
                </g>
              </g>`).join('')}
          </g>
          <!-- Full cleanly in bottom-left foreground, completely clear of both Acts! -->
          ${sceneFull(60, 344, 0, abbr)}
        </svg>`;

      case 1: // FEBRER: Beat 1 Carnival parade -> Beat 2 (~2.5s) drummer throws sticks into the air & catches them with petal shower!
        return `${svgOpen(gold)}
          ${skyGrad(id, gold ? '#1d1642' : '#9ed4ff', gold ? '#422861' : '#fff0f7')}
          ${starsAndLanterns(gold, 108)}
          <path d="M0 212 Q90 144 180 184 Q270 140 360 202 V400 H0 Z" fill="${gold ? '#38305c' : '#8fd18b'}"/>
          <path d="M116 244 V142 a64 64 0 0 1 128 0 V244 Z" fill="${gold ? '#564c7a' : '#f4dfc1'}" ${S}/>
          <path d="M140 244 V160 a40 40 0 0 1 80 0 V244 Z" fill="${gold ? '#28234a' : '#bce6ff'}" ${S}/>
          <path d="M0 242 Q180 226 360 242 V400 H0 Z" fill="${gold ? '#3a345e' : '#e6d8c3'}" ${S}/>
          <g class="fin-actor" data-actor="tree">
            <g class="fin-anim">
              ${[[28, 168], [332, 168]].map(([tx, ty]) => `<g transform="translate(${tx} ${ty})">
                <rect x="-12" y="16" width="24" height="90" rx="8" fill="#8d5a3b" ${S}/>
                <circle cx="-10" cy="-22" r="44" fill="#ffd6e7" ${S}/><circle cx="22" cy="-6" r="36" fill="#ffeaf3" ${S}/>
                <circle cx="-18" cy="6" r="34" fill="#fff" ${S}/><circle cx="6" cy="-42" r="34" fill="#fff" ${S}/>
                <circle cx="-8" cy="-18" r="6" fill="#ff9ec7"/><circle cx="16" cy="-14" r="5" fill="#ff9ec7"/><circle cx="-14" cy="4" r="5" fill="#ffb8d6"/>
              </g>`).join('')}
            </g>
          </g>
          <path d="M30 124 Q180 154 330 124" fill="none" stroke="${INK}" stroke-width="2.4"/>
          ${[76, 128, 180, 232, 284].map((x, i) => `<polygon points="${x - 12},136 ${x + 12},136 ${x},158" fill="${['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#9b5de5'][i]}" ${S2}/>`).join('')}
          ${bigPerson('drummer', 108, 294, {
            shirt: '#ff595e', pants: '#ffd23f', hair: '#3a2a1d', cls: 'fin-march', pose: 2,
            hat: `<polygon points="-14,-46 0,-74 14,-46" fill="#9b5de5" ${S}/><circle cx="0" cy="-76" r="5" fill="#ffd23f" ${S2}/>`,
            prop: `<rect x="-18" y="6" width="36" height="24" rx="6" fill="#fff" ${S}/><path d="M-16 10 l10 16 l10 -16 l10 16" fill="none" stroke="#ff595e" stroke-width="3"/>
              <!-- Beat 2 (~2.5s): drumsticks tossed high spinning & caught! -->
              <g class="fin-sticks-toss">
                <line x1="-22" y1="-6" x2="2" y2="10" stroke="#c98b49" stroke-width="4.5" stroke-linecap="round"/>
                <circle cx="-23" cy="-7" r="4.5" fill="#ffd23f" ${S2}/>
                <line x1="22" y1="-6" x2="-2" y2="10" stroke="#c98b49" stroke-width="4.5" stroke-linecap="round"/>
                <circle cx="23" cy="-7" r="4.5" fill="#ffd23f" ${S2}/>
              </g>`,
          })}
          ${bigPerson('harlequin', 202, 302, {
            shirt: '#9b5de5', pants: '#2ec4b6', hair: '#8d5a2b', cls: 'v-hop', pose: 1,
            hat: `<path d="M-18 -42 q-12 -22 4 -24 q10 8 14 18 q4 -10 14 -18 q16 2 4 24 z" fill="#ffca3a" ${S}/>`,
            prop: `<path d="M-18 -30 q9 -8 18 -2 q9 -6 18 2 q-7 10 -18 5 q-11 5 -18 -5 z" fill="#ff6fb5" ${S2}/>`,
          })}
          ${sceneFull(296, 338, 1, abbr)}
          <!-- Beat 2 petal & confetti burst when sticks soar -->
          <g class="fin-feb-burst">
            ${[[96, 152, '#ff6fb5'], [142, 134, '#ffd23f'], [182, 160, '#4cc9f0'], [234, 140, '#ffb3d1'], [118, 186, '#8ac926'], [258, 178, '#ff595e']].map(([x, y, c]) =>
              `<circle cx="${x}" cy="${y}" r="6.5" fill="${c}" stroke="${INK}" stroke-width="1.4"/>`).join('')}
          </g>
          <g class="v-drift">
            ${[[86, 76, '#ffb3d1'], [152, 62, '#ffd23f'], [216, 84, '#fff'], [278, 70, '#ffb3d1'], [124, 192, '#4cc9f0'], [246, 182, '#8ac926']].map(([x, y, c]) =>
              `<ellipse cx="${x}" cy="${y}" rx="7" ry="4.5" fill="${c}" stroke="${INK}" stroke-width="1.3" transform="rotate(24 ${x} ${y})"/>`).join('')}
          </g>
        </svg>`;

      case 2: // MARÇ: Giant kite lifts a laughing neighbour off the ground!
        return `${svgOpen(gold)}
          ${skyGrad(id, gold ? '#15224a' : '#6cc2ff', gold ? '#2d456b' : '#e4f8ff')}
          ${starsAndLanterns(gold, 0)}
          ${!gold ? `<circle cx="64" cy="46" r="28" fill="#ffd942" ${S}/>` : ''}
          <path d="M0 236 Q96 168 200 212 Q290 168 360 222 V400 H0 Z" fill="${gold ? '#2d4a3e' : '#74c67a'}"/>
          <g transform="translate(36 142)" ${S}>
            <rect x="0" y="26" width="38" height="68" fill="${gold ? '#564e78' : '#f2d8b6'}"/>
            <polygon points="-4,26 19,2 42,26" fill="#c95936"/>
            <path d="M12 52 v-14 a7 7 0 0 1 14 0 v14 z" fill="#3a335c"/>
          </g>
          <path d="M0 258 Q180 226 360 262 V400 H0 Z" fill="${gold ? '#355c47' : '#9ee082'}" ${S}/>
          <path d="M12 198 Q180 228 348 198" fill="none" stroke="${INK}" stroke-width="2.2"/>
          ${[68, 124, 180, 236, 292].map((x, i) => `<rect x="${x - 10}" y="206" width="20" height="14" rx="2" fill="${i % 2 ? '#ffd23f' : '#e5383b'}" ${S2}/>`).join('')}
          <path d="M26 102 q32 -14 62 0 t56 -4" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-linecap="round"/>
          <g class="v-float" transform="translate(288 78)"><polygon points="0,-18 14,0 0,18 -14,0" fill="#ff6fb5" ${S2}/><polygon points="0,-18 14,0 0,0" fill="#ffd23f"/></g>
          <g class="fin-actor fin-kite-lift" data-actor="lifted">
            <g class="fin-anim">
              <line x1="184" y1="120" x2="176" y2="220" stroke="${INK}" stroke-width="2.6"/>
              <g data-actor="kite" transform="translate(184 92)">
                <path d="M0 32 Q-26 62 -10 92" fill="none" stroke="#ff6fb5" stroke-width="3.5" stroke-dasharray="8 6"/>
                <polygon points="0,-42 32,0 0,42 -32,0" fill="#ffd23f" ${S}/>
                <polygon points="0,-42 32,0 0,0" fill="#e5383b"/>
                <polygon points="0,42 -32,0 0,0" fill="#9b5de5"/>
                <line x1="-32" y1="0" x2="32" y2="0" stroke="${INK}" stroke-width="2.2"/>
                <line x1="0" y1="-42" x2="0" y2="42" stroke="${INK}" stroke-width="2.2"/>
              </g>
              ${bigPerson('lifted-kid', 176, 252, { shirt: '#2ec4b6', pants: '#3a86ff', hair: '#8d5a2b', pose: 1 })}
            </g>
          </g>
          ${bigPerson('friend', 82, 314, { shirt: '#ff9f1c', pants: '#4f4a63', hair: '#5c3d2e', cls: 'v-hop', pose: 3 })}
          ${sceneFull(296, 334, 2, abbr)}
          ${[44, 132, 224, 318].map((x, i) => `<g transform="translate(${x} 374)"><line x1="0" y1="0" x2="0" y2="18" stroke="#2d8a4e" stroke-width="3"/><circle cx="0" cy="-2" r="8" fill="${['#ff6fb5', '#ffd23f', '#fff', '#9b5de5'][i]}" ${S2}/></g>`).join('')}
        </svg>`;

      case 3: // ABRIL: Bakery oven slides out steaming panades + friendly dragon breathes red roses!
        return `${svgOpen(gold)}
          ${skyGrad(id, gold ? '#1d1642' : '#96d8ff', gold ? '#3c2e69' : '#fff6de')}
          ${starsAndLanterns(gold, 108)}
          <rect x="0" y="130" width="360" height="128" fill="${gold ? '#524975' : '#f4dfc2'}" ${S}/>
          <g transform="translate(64 180)">
            <path d="M-42 66 V-8 a42 42 0 0 1 84 0 V66 Z" fill="#c95936" ${S}/>
            <path d="M-26 66 V6 a26 26 0 0 1 52 0 V66 Z" fill="#ff9f1c" ${S}/>
            <path class="v-flame" d="M-16 64 q0 -24 16 -34 q16 10 16 34 z" fill="#ffe066"/>
          </g>
          <path d="M0 246 Q180 234 360 246 V400 H0 Z" fill="${gold ? '#353159' : '#dcc9ae'}" ${S}/>
          ${bigPerson('baker', 130, 272, {
            shirt: '#fff', pants: '#3a86ff', hair: '#8d5a2b', cls: 'v-hop', pose: 2,
            hat: `<path d="M-18 -46 q-4 -20 10 -20 q8 -8 16 0 q14 0 10 20 z" fill="#fff" ${S}/>`,
          })}
          <g class="fin-actor fin-panades-slide" data-actor="panades" transform="translate(174 328)">
            <g class="fin-anim">
              <rect x="-56" y="0" width="112" height="14" rx="5" fill="#fff" ${S}/>
              <rect x="-46" y="14" width="9" height="30" fill="#9c6239" ${S}/><rect x="37" y="14" width="9" height="30" fill="#9c6239" ${S}/>
              ${[-30, 0, 30].map((px) => `<g transform="translate(${px} -12)">
                <ellipse cx="0" cy="8" rx="16" ry="7.5" fill="#e6a23c" ${S}/>
                <path d="M-14 6 q4 -14 14 -14 q10 0 14 14 z" fill="#f3bd5b" ${S}/>
                <path class="v-float" d="M-4 -14 q4 -8 0 -16 M5 -16 q4 -8 0 -16" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
              </g>`).join('')}
            </g>
          </g>
          <g class="fin-actor" data-actor="dragon" transform="translate(284 274)">
            <g class="fin-anim v-hop">
              <ellipse cx="0" cy="64" rx="34" ry="8" fill="rgba(58,58,92,.24)"/>
              <path d="M22 24 q30 -10 26 16 q-16 8 -28 4 z" fill="#ffd23f" ${S}/>
              <ellipse cx="4" cy="24" rx="30" ry="34" fill="#44c767" ${S}/>
              <ellipse cx="-2" cy="28" rx="16" ry="22" fill="#d9f99d"/>
              <circle cx="-10" cy="-22" r="24" fill="#52d677" ${S}/>
              <path d="M-2 -44 l6 -12 l8 10 M-18 -42 l-6 -12 l12 8" fill="#ffd23f" ${S2}/>
              <circle cx="-18" cy="-26" r="4" fill="${INK}"/><circle cx="-2" cy="-26" r="4" fill="${INK}"/>
              <circle cx="-17" cy="-27.5" r="1.5" fill="#fff"/><circle cx="-1" cy="-27.5" r="1.5" fill="#fff"/>
              <path d="M-22 -14 q10 8 20 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
              <g class="fin-rose-breath">
                ${[[-50, -34], [-86, -54], [-124, -40], [-72, -12]].map(([rx, ry]) => `<g transform="translate(${rx} ${ry})">
                  <ellipse cx="7" cy="6" rx="6" ry="3" fill="#2d8a4e" ${S2}/>
                  <circle r="11" fill="#e5383b" ${S2}/><path d="M-4 -2 q4 -4 8 0 q-3 5 -7 3" fill="none" stroke="#ff9aa2" stroke-width="2.2"/>
                </g>`).join('')}
              </g>
            </g>
          </g>
          ${sceneFull(58, 342, 3, abbr, `<path d="M-18 18 Q-9 10 0 18 Q9 10 18 18 V32 Q9 24 0 32 Q-9 24 -18 32 Z" fill="#fff8e7" ${S2}/>`)}
        </svg>`;

      case 4: // MAIG: Beat 1 sunlit poppy meadow -> Beat 2 (~2.4s) the two smiling bees swoop down & lift the gardener's straw hat!
        return `${svgOpen(gold)}
          ${skyGrad(id, gold ? '#18244a' : '#74ceff', gold ? '#2c4a59' : '#e6fbff')}
          ${starsAndLanterns(gold, 114)}
          <path d="M0 212 Q100 148 200 192 Q290 156 360 208 V400 H0 Z" fill="${gold ? '#284a39' : '#64bf6b'}"/>
          <g transform="translate(154 142)" ${S2}>
            <rect x="0" y="18" width="46" height="36" fill="${gold ? '#564e78' : '#f4dfc2'}"/><polygon points="-4,18 23,0 50,18" fill="#d96b43"/>
            <rect x="14" y="28" width="12" height="14" rx="2" fill="#ffe066"/>
            <rect x="46" y="26" width="34" height="28" fill="${gold ? '#4e466e' : '#f0d6b2'}"/><polygon points="43,26 63,12 83,26" fill="#c95936"/>
          </g>
          <path d="M0 242 Q180 214 360 242 V400 H0 Z" fill="${gold ? '#336144' : '#9ee884'}" ${S}/>
          <g class="fin-actor" data-actor="poppies">
            <g class="fin-anim">
              ${[[48, 266, '#e5383b'], [118, 252, '#fff'], [184, 262, '#e5383b'], [254, 250, '#fff'], [318, 268, '#e5383b']].map(([fx, fy, col], i) => `
                <g transform="translate(${fx} ${fy})"><g class="v-sway" style="animation-delay:${i * 0.18}s">
                  <line x1="0" y1="0" x2="0" y2="54" stroke="#2d8a4e" stroke-width="5"/>
                  <circle cx="0" cy="-4" r="22" fill="${col}" ${S}/><circle cx="0" cy="-4" r="8" fill="${col === '#fff' ? '#ffd23f' : INK}"/>
                </g></g>`).join('')}
            </g>
          </g>
          ${bigPerson('gardener', 98, 314, {
            shirt: '#52b788', pants: '#3a86ff', hair: '#8d5a2b', cls: 'v-hop', pose: 0,
            hat: `<g class="fin-hat-lift"><ellipse cx="0" cy="-46" rx="28" ry="7" fill="#f3c669" ${S}/><path d="M-16 -46 q4 -16 16 -16 q12 0 16 16 z" fill="#f8d88a" ${S}/></g>`,
            prop: `<path d="M-22 14 H22 L16 34 H-16 Z" fill="#c98b49" ${S}/><circle cx="-8" cy="10" r="7" fill="#e5383b" ${S2}/><circle cx="6" cy="9" r="7" fill="#e5383b" ${S2}/>`,
          })}
          ${bigPerson('daisy-kid', 196, 312, {
            shirt: '#ff6fb5', pants: '#ffd23f', hair: '#3a2a1d', cls: 'v-hop', pose: 3,
            hat: `<circle cx="-14" cy="-46" r="6" fill="#fff" ${S2}/><circle cx="0" cy="-50" r="6" fill="#ffd23f" ${S2}/><circle cx="14" cy="-46" r="6" fill="#fff" ${S2}/>`,
          })}
          <!-- Beat 2 (~2.4s): Both bees swoop together to lift the straw hat up! -->
          ${[[96, 146, 'bee-1', 'fin-bee-swoop-l', 0], [264, 138, 'bee-2', 'fin-bee-swoop-r', 0.35]].map(([bx, by, aid, scls, del]) => `
            <g class="fin-actor" data-actor="${aid}" transform="translate(${bx} ${by})">
              <g class="${scls}"><g class="fin-anim v-float" style="animation-delay:${del}s">
                <ellipse cx="-8" cy="-22" rx="16" ry="11" fill="#e8f8ff" ${S}/><ellipse cx="10" cy="-22" rx="16" ry="11" fill="#e8f8ff" ${S}/>
                <ellipse cx="0" cy="0" rx="26" ry="18" fill="#ffd23f" ${S}/>
                <line x1="-8" y1="-17" x2="-8" y2="17" stroke="${INK}" stroke-width="5"/><line x1="8" y1="-17" x2="8" y2="17" stroke="${INK}" stroke-width="5"/>
                <circle cx="-15" cy="-4" r="3" fill="${INK}"/><path d="M-20 4 q4 4 8 0" fill="none" stroke="${INK}" stroke-width="2"/>
              </g></g>
            </g>`).join('')}
          ${sceneFull(296, 332, 4, abbr)}
        </svg>`;

      case 5: // JUNY: Sant Joan on the beach — rockets launch & burst vividly over shimmering sea + bonfire!
        return `${svgOpen(gold)}
          ${skyGrad(id, gold ? '#0b1033' : '#4a2e7a', gold ? '#242966' : '#ff8a5b')}
          ${starsAndLanterns(true, 0)}
          <g class="fin-actor" data-actor="rockets">
            <g class="fin-anim">
              ${[[82, 98, '#ffe033', 0], [182, 64, '#4ef5e2', 0.3], [280, 102, '#ff66c4', 0.6]].map(([fx, fy, col, del]) => `
                <g transform="translate(${fx} ${fy})">
                  <line class="fin-rocket-trail" x1="0" y1="150" x2="0" y2="14" stroke="${col}" stroke-width="3.6" stroke-dasharray="8 7" style="animation-delay:${del}s"/>
                  <g class="v-burst" style="animation-delay:${del}s">
                    ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => {
                      const x2 = (Math.cos(a * Math.PI / 180) * 44).toFixed(1), y2 = (Math.sin(a * Math.PI / 180) * 44).toFixed(1);
                      return `<line x1="0" y1="0" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="4.4" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="3.4" fill="#fff"/>`;
                    }).join('')}
                    <circle r="9" fill="#fff" stroke="${col}" stroke-width="3"/>
                  </g>
                </g>`).join('')}
            </g>
          </g>
          <rect x="0" y="194" width="360" height="78" fill="${gold ? '#173a6b' : '#246eb0'}" ${S}/>
          <g opacity=".75">
            <ellipse cx="82" cy="218" rx="26" ry="6" fill="#ffe033"/><ellipse cx="182" cy="230" rx="32" ry="7" fill="#4ef5e2"/><ellipse cx="280" cy="216" rx="26" ry="6" fill="#ff66c4"/>
            <path d="M12 246 q24 -6 48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
          </g>
          <path d="M0 262 Q180 248 360 262 V400 H0 Z" fill="${gold ? '#5e5045' : '#f5d693'}" ${S}/>
          <g class="fin-actor" data-actor="bonfire" transform="translate(154 326)">
            <g class="fin-anim">
              <rect x="-36" y="10" width="72" height="13" rx="4" fill="#7a4a2a" ${S}/>
              <g class="v-flame">
                <path d="M-34 12 Q-38 -42 0 -72 Q38 -42 34 12 Z" fill="#ff5a26" ${S}/>
                <path d="M-20 12 Q-22 -24 0 -46 Q22 -24 20 12 Z" fill="#ffd23f"/>
              </g>
            </g>
          </g>
          ${bigPerson('friend-l', 72, 314, { shirt: '#ff6fb5', pants: '#3a86ff', hair: '#5c3d2e', cls: 'v-hop', pose: 1 })}
          ${bigPerson('friend-r', 228, 312, { shirt: '#2ec4b6', pants: '#ffd23f', hair: '#3a2a1d', cls: 'v-hop', pose: 0, prop: `<line x1="28" y1="-10" x2="40" y2="-32" stroke="#ffd23f" stroke-width="3"/><circle class="v-twinkle" cx="40" cy="-34" r="7" fill="#fff3b0"/>` })}
          ${sceneFull(298, 332, 5, abbr)}
        </svg>`;

      case 6: // JULIOL: Beat 1 sailboat + 3-scoop cart -> Beat 2 (~2.4s) 4th purple scoop + cherry drops from above & whole tower wobbles!
        return `${svgOpen(gold)}
          ${skyGrad(id, gold ? '#11224a' : '#4ab8ff', gold ? '#244070' : '#d2f4ff')}
          ${starsAndLanterns(gold, 0)}
          ${!gold ? `<circle cx="294" cy="44" r="28" fill="#ffd23f" ${S}/>` : ''}
          <g transform="translate(34 102)" ${S2}>
            <rect x="0" y="18" width="22" height="38" fill="#fff"/><rect x="0" y="28" width="22" height="10" fill="#e5383b"/>
            <polygon points="-2,18 11,6 24,18" fill="#e5383b"/><circle cx="11" cy="14" r="4" fill="#ffd23f"/>
            <rect x="28" y="28" width="32" height="28" fill="${gold ? '#5c5380' : '#ffd8a8'}"/><polygon points="26,28 44,16 62,28" fill="#d96b43"/>
          </g>
          <rect x="0" y="154" width="360" height="106" fill="${gold ? '#174869' : '#1cb5cb'}" ${S}/>
          <g class="fin-actor fin-sail-glide" data-actor="sailor" transform="translate(228 192)">
            <g class="fin-anim v-float">
              <path d="M-54 14 H54 L38 34 H-38 Z" fill="#e5383b" ${S}/>
              <polygon points="0,14 0,-64 48,4" fill="#fff" ${S}/>
              <polygon points="-4,14 -4,-48 -36,4" fill="#ffe08a" ${S}/>
              <circle cx="-14" cy="2" r="9" fill="#ffd9b8" ${S2}/><circle cx="-17" cy="1" r="1.5" fill="${INK}"/><circle cx="-11" cy="1" r="1.5" fill="${INK}"/>
            </g>
          </g>
          <rect x="0" y="250" width="360" height="150" fill="${gold ? '#3b3c63' : '#f7e1b2'}" ${S}/>
          ${bigPerson('vendor', 92, 296, {
            shirt: '#2ec4b6', pants: '#3d405b', hair: '#5c3d2e', cls: 'v-hop', pose: 0,
            hat: `<rect x="-20" y="-50" width="40" height="12" rx="4" fill="#fff" ${S}/><line x1="-18" y1="-44" x2="18" y2="-44" stroke="#ff595e" stroke-width="3"/>`,
          })}
          <g class="fin-actor" data-actor="cone" transform="translate(190 328)">
            <g class="fin-anim v-hop-soft">
              <rect x="-42" y="-12" width="84" height="44" rx="8" fill="#ff9ec7" ${S}/>
              <rect x="-42" y="-12" width="84" height="14" rx="4" fill="#fff" ${S}/>
              <circle cx="-24" cy="36" r="13" fill="#ffd23f" ${S}/><circle cx="24" cy="36" r="13" fill="#ffd23f" ${S}/>
              <!-- Beat 2 (~2.4s): 4th scoop & cherry drop onto tower, whole tower wobbles! -->
              <g class="fin-cone-wobble">
                <polygon points="-16,-12 16,-12 0,-56" fill="#e8a956" ${S}/>
                <circle cx="-10" cy="-24" r="12" fill="#8ef0d0" ${S}/><circle cx="10" cy="-24" r="12" fill="#ff6fb5" ${S}/>
                <circle cx="0" cy="-39" r="12" fill="#fff2a6" ${S}/>
                <g class="fin-scoop-drop">
                  <circle cx="0" cy="-56" r="12" fill="#9b5de5" ${S}/>
                  <circle cx="0" cy="-70" r="6" fill="#e5383b" ${S2}/>
                  <path d="M1 -75 q6 -8 10 -4" fill="none" stroke="#2d8a4e" stroke-width="2.4" stroke-linecap="round"/>
                </g>
              </g>
            </g>
          </g>
          ${sceneFull(296, 330, 6, abbr)}
        </svg>`;

      case 7: // AGOST: Beat 1 calm cala -> Beat 2 (~2.4s) rolling turquoise wave sweeps in & tips the pink flamingo sideways with splashes!
        return `${svgOpen(gold)}
          ${skyGrad(id, gold ? '#111e45' : '#35aeff', gold ? '#243a69' : '#c8f0ff')}
          ${starsAndLanterns(gold, 0)}
          ${!gold ? `<circle cx="180" cy="54" r="32" fill="#ffcb2b" ${S}/>` : ''}
          <path d="M0 128 L78 164 L58 242 H0 Z" fill="${gold ? '#423c5e' : '#c99c6b'}" ${S}/>
          <path d="M360 124 L280 162 L302 242 H360 Z" fill="${gold ? '#423c5e' : '#c99c6b'}" ${S}/>
          <circle cx="28" cy="114" r="28" fill="#2d8a4e" ${S}/><circle cx="332" cy="110" r="30" fill="#2d8a4e" ${S}/>
          <rect x="0" y="176" width="360" height="108" fill="${gold ? '#144363' : '#14a6cc'}" ${S}/>
          <path d="M16 216 q24 -7 48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>
          <!-- Beat 2 (~2.4s): Swelling turquoise wave crest rolling under the flamingo! -->
          <g class="fin-big-wave">
            <path d="M40 248 Q110 198 180 230 Q250 194 316 248 Z" fill="#4cc9f0" stroke="#fff" stroke-width="4"/>
            <circle cx="122" cy="202" r="6" fill="#fff"/><circle cx="236" cy="198" r="7" fill="#fff"/><circle cx="182" cy="188" r="5" fill="#fff"/>
          </g>
          <g class="fin-actor" data-actor="swimmer" transform="translate(178 228) scale(1.12)">
            <g class="fin-flamingo-tip"><g class="fin-anim v-float">
              <path d="M-54 18 q8 -12 16 0 M42 18 q8 -12 16 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
              <ellipse cx="0" cy="10" rx="44" ry="18" fill="#ff6fb5" ${S}/>
              <path d="M34 4 q14 -34 2 -40 q-10 -2 -10 10" fill="none" stroke="#ff6fb5" stroke-width="11" stroke-linecap="round"/>
              <path d="M34 4 q14 -34 2 -40" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
              <circle cx="0" cy="-16" r="18" fill="#ffd9b8" ${S}/>
              <circle cx="-6" cy="-18" r="2.8" fill="${INK}"/><circle cx="6" cy="-18" r="2.8" fill="${INK}"/>
              <path d="M-6 -10 q6 6 12 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
            </g></g>
          </g>
          <path d="M0 274 Q180 256 360 274 V400 H0 Z" fill="${gold ? '#5e5045' : '#fae09e'}" ${S}/>
          <g transform="translate(78 286)">
            <line x1="0" y1="-44" x2="0" y2="54" stroke="${INK}" stroke-width="4"/>
            <path d="M-52 -28 Q0 -74 52 -28 Z" fill="#ff595e" ${S}/><path d="M-18 -28 Q0 -70 18 -28 Z" fill="#fff" ${S}/>
          </g>
          ${bigPerson('beach-kid', 94, 318, { shirt: '#ffd23f', pants: '#2ec4b6', hair: '#5c3d2e', cls: 'v-hop', pose: 3 })}
          <g class="fin-actor" data-actor="melon" transform="translate(194 342)">
            <g class="fin-anim v-hop">
              <path d="M-46 0 A46 46 0 0 0 46 0 Z" fill="#2ec4b6" ${S}/>
              <path d="M-38 0 A38 38 0 0 0 38 0 Z" fill="#ff595e"/>
              <circle cx="-14" cy="12" r="3.4" fill="${INK}"/><circle cx="0" cy="19" r="3.4" fill="${INK}"/><circle cx="14" cy="12" r="3.4" fill="${INK}"/>
            </g>
          </g>
          ${sceneFull(296, 330, 7, abbr)}
        </svg>`;

      case 8: // SETEMBRE: La festa del Vermar — grape treaders in tub with purple splashes & basket helper!
        return `${svgOpen(gold)}
          ${skyGrad(id, gold ? '#1d1642' : '#8acaf5', gold ? '#3d2a61' : '#fff0cf')}
          ${starsAndLanterns(gold, 118)}
          <path d="M0 192 Q180 142 360 192 V400 H0 Z" fill="${gold ? '#453e5e' : '#a9b865'}" ${S}/>
          ${[56, 126, 234, 304].map((vx) => `<g transform="translate(${vx} 200)">
            <line x1="0" y1="0" x2="0" y2="34" stroke="#7a4a2a" stroke-width="4"/>
            <circle cx="-12" cy="2" r="14" fill="#52b788" ${S2}/><circle cx="12" cy="2" r="14" fill="#74c69d" ${S2}/>
            <circle cx="0" cy="14" r="6" fill="#7b2cbf" ${S2}/><circle cx="-6" cy="20" r="6" fill="#9d4edd" ${S2}/><circle cx="6" cy="20" r="6" fill="#7b2cbf" ${S2}/>
          </g>`).join('')}
          <path d="M0 252 Q180 238 360 252 V400 H0 Z" fill="${gold ? '#3b3357' : '#e0ca8f'}" ${S}/>
          <path d="M10 138 Q180 168 350 138" fill="none" stroke="${INK}" stroke-width="2.4"/>
          ${[66, 122, 180, 238, 294].map((x, i) => `<polygon points="${x - 13},150 ${x + 13},150 ${x},172" fill="${i % 2 ? '#7b2cbf' : '#ffd23f'}" ${S2}/>`).join('')}
          ${bigPerson('treader-1', 152, 292, { shirt: '#ff9f1c', pants: '#7b2cbf', hair: '#5c3d2e', cls: 'v-hop', pose: 1 })}
          ${bigPerson('treader-2', 218, 292, { shirt: '#ffd23f', pants: '#7b2cbf', hair: '#3a2a1d', cls: 'v-hop', pose: 3 })}
          <g class="fin-actor" data-actor="harvester" transform="translate(184 346)">
            <g class="fin-anim">
              <ellipse cx="0" cy="-26" rx="76" ry="18" fill="#7b2cbf" ${S}/>
              ${[-44, -22, 0, 22, 44].map((gx) => `<circle cx="${gx}" cy="-28" r="10" fill="#9d4edd" ${S2}/>`).join('')}
              <path d="M-76 -26 H76 L64 32 H-64 Z" fill="#a86a38" ${S}/>
              <line x1="-72" y1="-6" x2="72" y2="-6" stroke="${INK}" stroke-width="4"/><line x1="-68" y1="14" x2="68" y2="14" stroke="${INK}" stroke-width="4"/>
              <g class="v-sparks">
                <circle cx="-54" cy="-54" r="7.5" fill="#9d4edd" stroke="#fff" stroke-width="1.8"/>
                <circle cx="0" cy="-68" r="8.5" fill="#c77dff" stroke="#fff" stroke-width="1.8"/>
                <circle cx="54" cy="-52" r="7.5" fill="#7b2cbf" stroke="#fff" stroke-width="1.8"/>
                <circle cx="-26" cy="-78" r="5.5" fill="#e0aaff"/><circle cx="28" cy="-76" r="5.5" fill="#e0aaff"/>
              </g>
            </g>
          </g>
          ${bigPerson('grape-helper', 298, 314, { shirt: '#52b788', pants: '#4f4a63', hair: '#5c3d2e', cls: 'v-hop', pose: 2, prop: `<path d="M-20 14 H20 L14 34 H-14 Z" fill="#c98b49" ${S}/><circle cx="-6" cy="10" r="6" fill="#7b2cbf" ${S2}/><circle cx="6" cy="10" r="6" fill="#9d4edd" ${S2}/>` })}
          ${sceneFull(60, 336, 8, abbr)}
        </svg>`;

      case 9: // OCTUBRE: Bunyols per les Verges — bunyolera flips golden bunyols + guitarist serenades!
        return `${svgOpen(gold)}
          ${skyGrad(id, gold ? '#21153b' : '#ffb87c', gold ? '#48284f' : '#ffeed4')}
          ${starsAndLanterns(gold, 126)}
          ${stoneFacade(136, gold)}
          <path d="M0 244 Q180 230 360 244 V400 H0 Z" fill="${gold ? '#3b2e4f' : '#e0b984'}" ${S}/>
          ${bigPerson('cook', 124, 296, {
            shirt: '#e5383b', pants: '#3d405b', hair: '#5c3d2e', cls: 'v-hop', pose: 0,
            hat: `<circle cx="-18" cy="-44" r="9" fill="#e5383b" ${S2}/>`,
          })}
          <g class="fin-actor" data-actor="cauldron" transform="translate(198 336)">
            <g class="fin-anim">
              <ellipse cx="0" cy="-6" rx="44" ry="12" fill="#e89b3c" ${S}/>
              <path d="M-44 -6 Q-42 36 0 36 Q42 36 44 -6 Z" fill="#4f4a63" ${S}/>
              ${[[-48, -108, 0], [0, -142, 0.2], [52, -112, 0.4], [-22, -72, 0.55], [26, -78, 0.7]].map(([bx, by, del]) => `
                <g transform="translate(${bx} ${by})"><g class="v-hop" style="animation-delay:${del}s">
                  <circle r="15" fill="#f3a63b" ${S}/><circle r="5" fill="#fff4d6"/>
                  <circle cx="-7" cy="-5" r="2" fill="#fff"/><circle cx="7" cy="3" r="2" fill="#fff"/>
                </g></g>`).join('')}
            </g>
          </g>
          ${bigPerson('guitarist', 290, 298, {
            shirt: '#2ec4b6', pants: '#4f4a63', hair: '#3a2a1d', cls: 'v-hop', pose: 2,
            prop: `<ellipse cx="-8" cy="18" rx="18" ry="13" fill="#e76f51" ${S}/><rect x="2" y="-8" width="7" height="24" fill="#8d5a3b" ${S2} transform="rotate(30 5 4)"/><text x="-28" y="-36" font-size="24" class="v-float">🎶</text>`,
          })}
          ${sceneFull(58, 340, 9, abbr)}
        </svg>`;

      case 10: // NOVEMBRE: Beat 1 castanyera & brazier -> Beat 2 (~2.4s) child leaps high & splashes into giant leaf pile!
        return `${svgOpen(gold)}
          ${skyGrad(id, gold ? '#1e1533' : '#e69b73', gold ? '#422540' : '#ffe3c7')}
          ${starsAndLanterns(gold, 126)}
          <g transform="translate(124 148)" ${S2}>
            <rect x="0" y="24" width="54" height="72" fill="${gold ? '#564e78' : '#f4dfc2'}"/><polygon points="-4,24 27,4 58,24" fill="#c95936"/>
            <rect x="16" y="38" width="18" height="22" rx="3" fill="#ffe066"/>
            <rect x="54" y="14" width="58" height="82" fill="${gold ? '#4e466e' : '#eed4b2'}"/><polygon points="50,14 83,-8 116,14" fill="#b84a2a"/>
            <rect x="74" y="30" width="18" height="22" rx="3" fill="#ffe066"/>
          </g>
          <g ${S}>
            <rect x="10" y="152" width="28" height="114" fill="#7a4a2a"/><rect x="322" y="152" width="28" height="114" fill="#7a4a2a"/>
            <circle cx="34" cy="128" r="56" fill="#e87a24"/><circle cx="88" cy="140" r="42" fill="#f2b705"/>
            <circle cx="326" cy="128" r="56" fill="#d64527"/><circle cx="272" cy="140" r="42" fill="#e87a24"/>
          </g>
          <path d="M0 244 Q180 228 360 244 V400 H0 Z" fill="${gold ? '#3b2b42' : '#d1a471'}" ${S}/>
          ${bigPerson('castanyera', 126, 296, {
            shirt: '#9b5de5', pants: '#4f4a63', hair: '#d8d8e6', cls: 'v-hop', pose: 0,
            hat: `<path d="M-24 -34 q24 -28 48 0 l-8 14 h-32 z" fill="#e76f51" ${S}/>`,
          })}
          <g class="fin-actor" data-actor="brazier" transform="translate(200 334)">
            <g class="fin-anim">
              <path d="M-34 0 H34 L26 34 H-26 Z" fill="#4f4a63" ${S}/>
              <ellipse cx="0" cy="0" rx="34" ry="10" fill="#ff7043" ${S}/>
              <g class="v-hop">
                ${[[-16, -8], [0, -14], [16, -8], [-8, -24], [9, -22]].map(([cx, cy]) =>
                  `<path d="M${cx - 9} ${cy + 4} q9 -20 18 0 q-9 7 -18 0 z" fill="#7a3e1d" ${S}/>`).join('')}
              </g>
            </g>
          </g>
          <!-- Giant leaf mound + Beat 2 (~2.4s) child leaps high & splashes leaves everywhere! -->
          <g transform="translate(286 356)">
            <ellipse cx="0" cy="10" rx="44" ry="18" fill="#e87a24" ${S}/><ellipse cx="-16" cy="4" rx="22" ry="11" fill="#f2b705" ${S2}/><ellipse cx="18" cy="4" rx="22" ry="11" fill="#d64527" ${S2}/>
          </g>
          <g class="fin-leaf-jump">
            ${bigPerson('leaf-kid', 286, 294, { shirt: '#2ec4b6', pants: '#3a86ff', hair: '#5c3d2e', cls: 'v-hop-soft', pose: 1 })}
          </g>
          <g class="fin-leaf-splash">
            ${[[246, 298, '#f2b705'], [270, 268, '#d64527'], [296, 256, '#e87a24'], [322, 274, '#f2b705'], [258, 322, '#e87a24'], [316, 316, '#d64527']].map(([lx, ly, c]) =>
              `<ellipse cx="${lx}" cy="${ly}" rx="11" ry="6" fill="${c}" stroke="${INK}" stroke-width="1.6" transform="rotate(-24 ${lx} ${ly})"/>`).join('')}
          </g>
          ${sceneFull(58, 340, 10, abbr)}
          <g class="v-drift">
            ${[[76, 76, '#e87a24'], [148, 58, '#f2b705'], [224, 70, '#d64527'], [288, 84, '#f2b705']].map(([x, y, c]) =>
              `<ellipse cx="${x}" cy="${y}" rx="10" ry="5.5" fill="${c}" stroke="${INK}" stroke-width="1.6" transform="rotate(-20 ${x} ${y})"/>`).join('')}
          </g>
        </svg>`;

      default: // 11 DESEMBRE: Snow falls, Bethlehem star glides in & lights the crib + blinking Christmas tree!
        return `${svgOpen(gold)}
          ${skyGrad(id, gold ? '#0d143b' : '#6aa7e3', gold ? '#242b66' : '#dceeff')}
          ${starsAndLanterns(gold, 126)}
          ${stoneFacade(138, gold)}
          <path d="M0 244 Q180 230 360 244 V400 H0 Z" fill="${gold ? '#333b66' : '#eaf2fc'}" ${S}/>
          <g class="fin-actor fin-star-glide" data-actor="star" transform="translate(150 94)">
            <g class="fin-anim">
              <polygon class="fin-star-beam" points="0,12 -74,230 74,230" fill="rgba(255,224,102,.32)"/>
              <path class="v-twinkle" d="M0 -26 l9 18 l20 3 l-15 13 l4 20 l-18 -10 l-18 10 l4 -20 l-15 -13 l20 -3 z" fill="#ffd23f" ${S}/>
            </g>
          </g>
          <g class="fin-actor" data-actor="crib" transform="translate(150 318)">
            <g class="fin-anim">
              <path d="M-64 44 V-22 L0 -62 L64 -22 V44 Z" fill="#c9935b" ${S}/>
              <path d="M-52 44 V-14 L0 -46 L52 -14 V44 Z" fill="#4a3859"/>
              <ellipse cx="0" cy="14" rx="44" ry="26" fill="rgba(255,224,102,.38)"/>
              <rect x="-36" y="4" width="22" height="36" rx="7" fill="#3a86ff" ${S2}/><circle cx="-25" cy="-4" r="11" fill="#ffd9b8" ${S2}/>
              <rect x="14" y="4" width="22" height="36" rx="7" fill="#9b5de5" ${S2}/><circle cx="25" cy="-4" r="11" fill="#ffd9b8" ${S2}/>
              <ellipse cx="0" cy="30" rx="18" ry="9" fill="#ffd23f" ${S2}/><circle cx="0" cy="22" r="8" fill="#ffd9b8" ${S2}/>
            </g>
          </g>
          <g class="fin-actor" data-actor="tree" transform="translate(298 288)">
            <g class="fin-anim">
              <rect x="-12" y="44" width="24" height="28" fill="#7a4a2a" ${S}/>
              <polygon points="0,-78 -48,48 48,48" fill="#2d8a4e" ${S}/>
              <path d="M0 -88 l4 8 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1 z" fill="#ffd23f" ${S2}/>
              ${[[-16, -24, '#ff595e'], [14, -10, '#ffd23f'], [-20, 12, '#68c5ff'], [18, 22, '#ff6fb5'], [0, 32, '#ffd23f'], [0, -40, '#fff']].map(([lx, ly, c], i) =>
                `<circle class="v-twinkle" cx="${lx}" cy="${ly}" r="5.5" fill="${c}" stroke="${INK}" stroke-width="1.4" style="animation-delay:${i * 0.22}s"/>`).join('')}
              <rect x="-36" y="54" width="22" height="18" rx="3" fill="#ff595e" ${S2}/><line x1="-25" y1="54" x2="-25" y2="72" stroke="#ffd23f" stroke-width="3"/>
              <rect x="14" y="56" width="20" height="16" rx="3" fill="#ffd23f" ${S2}/><line x1="24" y1="56" x2="24" y2="72" stroke="#e5383b" stroke-width="3"/>
            </g>
          </g>
          ${bigPerson('caroller', 238, 324, { shirt: '#e5383b', pants: '#3d405b', hair: '#5c3d2e', cls: 'v-hop', pose: 0, prop: `<text x="14" y="-36" font-size="22" class="v-float">🎵</text>` })}
          ${sceneFull(58, 340, 11, abbr)}
          <g class="v-drift">
            ${[[44, 52], [108, 34], [198, 46], [264, 32], [326, 58], [76, 138], [234, 142], [316, 158]].map(([x, y]) =>
              `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#8ec5ff" stroke-width="1.2"/>`).join('')}
          </g>
        </svg>`;
    }
  }

  window.CAL_FINALE = { finaleSVG };
})();

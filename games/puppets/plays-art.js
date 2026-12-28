// Expressive marionette cast (with long swinging legs + FULL role costumes on her/sister's puppets),
// giant stage-scaled story props (towering turnip, walk-in flying houses with pigs inside,
// 3-sized Bear bowls/chairs/beds, opening oven & river), 4-place Gingerbread journey backdrops,
// big recognisable Lab Audience from behind/side with body reactions, and Theatre Door Posters.
(function () {
  const INK = '#3a3a5c';
  const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const T = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  let bgUid = 0;

  function characterShell({ bodyFill, accentFill, shoeFill, armFill, legFill, head, extraBody = '', back = '' }) {
    return `<svg class="puppet is-marionette tale-puppet" viewBox="0 -28 200 352" xmlns="http://www.w3.org/2000/svg">
      ${back}
      <g class="legs">
        <g class="leg-l" data-pivot="74,244">
          <rect x="64" y="242" width="20" height="58" rx="10" fill="${legFill || bodyFill}" ${S}/>
          <ellipse cx="69" cy="304" rx="18" ry="11" fill="${shoeFill || '#5c3c24'}" ${S}/>
        </g>
        <g class="leg-r" data-pivot="126,244">
          <rect x="116" y="242" width="20" height="58" rx="10" fill="${legFill || bodyFill}" ${S}/>
          <ellipse cx="131" cy="304" rx="18" ry="11" fill="${shoeFill || '#5c3c24'}" ${S}/>
        </g>
      </g>
      <g class="upper">
        <rect x="44" y="136" width="112" height="112" rx="16" fill="${bodyFill}" ${S}/>
        ${accentFill ? `<rect x="62" y="144" width="76" height="94" rx="12" fill="${accentFill}" ${T}/>` : ''}
        ${extraBody}
        <g class="arm-l-wrap"><rect class="arm-l" x="24" y="150" width="26" height="60" rx="13" fill="${armFill || bodyFill}" ${S}/></g>
        <g class="arm-r-wrap"><rect class="arm-r" x="150" y="150" width="26" height="60" rx="13" fill="${armFill || bodyFill}" ${S}/></g>
        ${head}
      </g>
    </svg>`;
  }

  function eyes(L = 76, R = 124, Y = 68, r = 11) {
    return `<g class="eyes">
      <circle cx="${L}" cy="${Y}" r="${r}" fill="#fff" ${T}/><circle cx="${L + 2}" cy="${Y + 1}" r="${(r * 0.5).toFixed(1)}" fill="${INK}"/><circle cx="${L + 4}" cy="${Y - 2}" r="2.2" fill="#fff"/>
      <circle cx="${R}" cy="${Y}" r="${r}" fill="#fff" ${T}/><circle cx="${R + 2}" cy="${Y + 1}" r="${(r * 0.5).toFixed(1)}" fill="${INK}"/><circle cx="${R + 4}" cy="${Y - 2}" r="2.2" fill="#fff"/>
    </g>`;
  }

  function mouth(jawFill, y = 104) {
    return `<rect class="cavity" x="64" y="${y}" width="72" height="4" rx="4" fill="#5a1a3a"/>
      <g class="jaw"><rect x="56" y="${y}" width="88" height="24" rx="12" fill="${jawFill}" ${S}/>
      <rect class="face-flush" x="56" y="${y}" width="88" height="24" rx="12" fill="#ff3b4e"/></g>`;
  }

  // ---------- FULL Role Costumes for her / her sister's puppet (Item 4!) ----------
  // Her face colour and eyes STAY recognisable; hat, hair ornament and clothes are REPLACED by the full costume!
  function roleCostumeSpec(roleId) {
    switch (roleId) {
      case 'grandad':
        return {
          bodyFill: '#4a8fe7', armFill: '#ffd23f', legFill: '#4a8fe7', shoeFill: '#6b3f2a',
          body: `<rect x="42" y="132" width="116" height="32" rx="10" fill="#ffd23f" ${S}/>
            <rect x="58" y="154" width="84" height="94" rx="10" fill="#3b73c2" ${T}/>
            <path d="M68 134 v26 M132 134 v26" stroke="#4a8fe7" stroke-width="12" stroke-linecap="round"/>
            <circle cx="68" cy="164" r="6" fill="#ffd23f" ${T}/><circle cx="132" cy="164" r="6" fill="#ffd23f" ${T}/>`,
          head: `<ellipse cx="100" cy="24" rx="76" ry="14" fill="#f3c669" ${S}/>
            <path d="M56 24 q4 -36 44 -36 q40 0 44 36 z" fill="#f8d88a" ${S}/>
            <path d="M56 18 h88" stroke="#e05245" stroke-width="7"/>`,
          face: `<path d="M58 96 q20 -16 42 -2 q22 -14 42 2 q-20 14 -42 4 q-22 10 -42 -4 z" fill="#fff" ${T}/>`,
        };
      case 'grandma':
        return {
          bodyFill: '#9b5de5', armFill: '#9b5de5', legFill: '#9b5de5', shoeFill: '#6b3f2a',
          body: `<rect x="62" y="146" width="76" height="96" rx="12" fill="#fff5e6" ${T}/>
            <circle cx="88" cy="184" r="7" fill="#ff6fb5"/><circle cx="114" cy="204" r="7" fill="#ffd23f"/><circle cx="90" cy="222" r="6" fill="#5ccf7a"/>`,
          hoodBack: `<circle cx="100" cy="-2" r="24" fill="#dfe4ea" ${S}/>`,
          head: `<path d="M36 52 q4 -32 64 -32 q60 0 64 32 q-26 -14 -64 -14 q-38 0 -64 14 z" fill="#dfe4ea" ${S}/>`,
          face: `<g fill="rgba(255,255,255,.22)" ${T}><circle cx="74" cy="66" r="17"/><circle cx="126" cy="66" r="17"/><path d="M91 66 h18" fill="none"/></g>`,
        };
      case 'wolf':
        return {
          bodyFill: '#5c6b8a', armFill: '#5c6b8a', legFill: '#5c6b8a', shoeFill: '#3a3a5c',
          back: `<path d="M150 222 q48 -14 42 -58 q-18 10 -26 24" fill="#5c6b8a" ${S}/>`,
          hoodBack: `<rect x="24" y="16" width="152" height="114" rx="44" fill="#5c6b8a" ${S}/>
            <polygon points="36,46 22,-14 78,24" fill="#5c6b8a" ${S}/><polygon points="164,46 178,-14 122,24" fill="#5c6b8a" ${S}/>
            <polygon points="44,38 36,4 68,24" fill="#ff9ec7"/><polygon points="156,38 164,4 132,24" fill="#ff9ec7"/>`,
          body: `<rect x="62" y="148" width="76" height="92" rx="12" fill="#8d9bb8" ${T}/>
            <path d="M40 134 h120 v22 h-120 z" fill="#ff5a5a" ${S}/>
            <path d="M68 134 v22 M100 134 v22 M132 134 v22" stroke="#ffd23f" stroke-width="7"/>`,
          head: `<path d="M36 42 q64 -26 128 0 q-64 -10 -128 0 z" fill="#5c6b8a" ${T}/>`,
          face: `<ellipse cx="100" cy="96" rx="32" ry="17" fill="#cbd5e8" ${T}/>
            <ellipse cx="100" cy="87" rx="12" ry="7.5" fill="${INK}"/>
            <polygon points="82,110 88,120 94,110" fill="#fff" stroke="${INK}" stroke-width="2"/>
            <polygon points="106,110 112,120 118,110" fill="#fff" stroke="${INK}" stroke-width="2"/>`,
        };
      case 'pig1':
      case 'pig2':
      case 'pig3': {
        const outfit = roleId === 'pig1' ? ['#ffd23f', '#f4a261'] : roleId === 'pig2' ? ['#5ccf7a', '#3b9b57'] : ['#4aa3ff', '#ff5a5a'];
        const hat = roleId === 'pig1'
          ? `<ellipse cx="100" cy="20" rx="64" ry="11" fill="#f8d88a" ${S}/><path d="M62 20 q6 -28 38 -28 q32 0 38 28 z" fill="#ffd23f" ${S}/>`
          : roleId === 'pig2'
            ? `<path d="M42 32 q58 -24 116 0 l-8 14 q-50 -14 -100 0 z" fill="#5ccf7a" ${S}/>`
            : `<path d="M44 30 q56 -44 112 0 z" fill="#ff5a5a" ${S}/><rect x="36" y="26" width="128" height="11" rx="5" fill="#ffd23f" ${S}/>`;
        return {
          bodyFill: outfit[0], armFill: '#ffa8cf', legFill: '#ffa8cf', shoeFill: '#6b3f2a',
          back: `<path d="M154 206 q22 -14 14 2 q-6 10 12 4" fill="none" stroke="#ff7aa8" stroke-width="6" stroke-linecap="round"/>`,
          hoodBack: `<polygon points="40,48 28,2 78,28" fill="#ff8cc6" ${S}/><polygon points="160,48 172,2 122,28" fill="#ff8cc6" ${S}/>`,
          body: `<rect x="62" y="148" width="76" height="94" rx="12" fill="${outfit[1]}" ${T}/>
            <circle cx="74" cy="160" r="5" fill="#ffd23f" ${T}/><circle cx="126" cy="160" r="5" fill="#ffd23f" ${T}/>`,
          head: hat,
          face: `<ellipse cx="100" cy="92" rx="24" ry="15" fill="#ff6fb5" ${S}/>
            <circle cx="92" cy="92" r="4" fill="${INK}"/><circle cx="108" cy="92" r="4" fill="${INK}"/>`,
        };
      }
      case 'goldilocks':
        return {
          bodyFill: '#4aa3ff', armFill: '#bfe2ff', legFill: '#fff', shoeFill: '#e0245e',
          back: `<circle cx="28" cy="68" r="22" fill="#ffd23f" ${S}/><circle cx="172" cy="68" r="22" fill="#ffd23f" ${S}/>
            <circle cx="32" cy="104" r="19" fill="#ffd23f" ${S}/><circle cx="168" cy="104" r="19" fill="#ffd23f" ${S}/>`,
          body: `<polygon points="46,136 154,136 168,248 32,248" fill="#4aa3ff" ${S}/>
            <rect x="66" y="146" width="68" height="90" rx="10" fill="#bfe2ff" ${T}/>
            <text x="100" y="198" font-size="26" text-anchor="middle">⭐</text>`,
          head: `${[48, 74, 100, 126, 152].map((x, i) => `<circle cx="${x}" cy="${22 - (i % 2) * 7}" r="18" fill="#ffd23f" ${S}/>`).join('')}
            <g transform="translate(142 10) rotate(14)"><path d="M0 0 L-18 -11 L-18 11 Z M0 0 L18 -11 L18 11 Z" fill="#4aa3ff" ${T}/><circle r="5" fill="#4aa3ff" ${T}/></g>`,
        };
      case 'papaBear':
      case 'mamaBear':
      case 'babyBear': {
        const fur = roleId === 'papaBear' ? '#8c5332' : roleId === 'mamaBear' ? '#b87642' : '#d6985e';
        const outfit = roleId === 'papaBear' ? ['#2e6f40', '#ffd23f'] : roleId === 'mamaBear' ? ['#ff8cc6', '#fff5e6'] : ['#4aa3ff', '#ffd23f'];
        const neck = roleId === 'papaBear'
          ? `<path d="M80 134 l20 12 l20 -12 v22 l-20 -12 l-20 12 z" fill="#ff5a5a" ${S}/>`
          : roleId === 'mamaBear'
            ? `<g transform="translate(142 14) rotate(14)"><path d="M0 0 L-18 -10 L-18 10 Z M0 0 L18 -10 L18 10 Z" fill="#ff6fb5" ${T}/></g>`
            : `<rect x="50" y="132" width="100" height="18" rx="8" fill="#ff5a5a" ${T}/>`;
        return {
          bodyFill: outfit[0], armFill: fur, legFill: fur, shoeFill: '#5a3018',
          hoodBack: `<rect x="24" y="16" width="152" height="114" rx="44" fill="${fur}" ${S}/>
            <circle cx="40" cy="22" r="22" fill="${fur}" ${S}/><circle cx="40" cy="22" r="11" fill="#f2c49b"/>
            <circle cx="160" cy="22" r="22" fill="${fur}" ${S}/><circle cx="160" cy="22" r="11" fill="#f2c49b"/>`,
          body: `<rect x="62" y="148" width="76" height="92" rx="12" fill="${outfit[1]}" ${T}/>${neck}`,
          face: `<ellipse cx="100" cy="94" rx="24" ry="14" fill="#f2c49b" ${T}/><ellipse cx="100" cy="87" rx="10" ry="6.5" fill="${INK}"/>`,
        };
      }
      case 'gingerbread':
        return {
          bodyFill: '#c97a3a', armFill: '#c97a3a', legFill: '#c97a3a', shoeFill: '#8c4e1f',
          hoodBack: `<circle cx="100" cy="70" r="68" fill="#c97a3a" ${S}/>`,
          body: `<path d="M44 156 q14 -10 28 0 t28 0 t28 0 t28 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
            <path d="M82 136 l18 11 l18 -11 v20 l-18 -11 l-18 11 z" fill="#ff6fb5" ${S}/>
            <circle cx="100" cy="180" r="11" fill="#ff5a5a" ${S}/><circle cx="100" cy="212" r="11" fill="#5ccf7a" ${S}/>
            <path d="M44 236 q14 -8 28 0 t28 0 t28 0 t28 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
          head: `<path d="M46 34 q14 -14 28 0 t28 0 t28 0 t26 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
        };
      case 'fox':
        return {
          bodyFill: '#f27824', armFill: '#f27824', legFill: '#f27824', shoeFill: '#3a3a5c',
          back: `<path d="M150 222 q52 -16 44 -64 q-18 10 -28 26" fill="#f27824" ${S}/><circle cx="190" cy="164" r="14" fill="#fff"/>`,
          hoodBack: `<rect x="24" y="16" width="152" height="114" rx="44" fill="#f27824" ${S}/>
            <polygon points="38,48 26,-12 80,26" fill="#f27824" ${S}/><polygon points="162,48 174,-12 120,26" fill="#f27824" ${S}/>
            <polygon points="46,40 40,8 68,26" fill="#3a3a5c"/><polygon points="154,40 160,8 132,26" fill="#3a3a5c"/>`,
          body: `<rect x="64" y="146" width="72" height="94" rx="14" fill="#fff4e0" ${T}/>`,
          face: `<ellipse cx="100" cy="96" rx="26" ry="14" fill="#fff4e0" ${T}/><ellipse cx="100" cy="88" rx="10" ry="6.5" fill="${INK}"/>`,
        };
      case 'mouse':
        return {
          bodyFill: '#a6b1c2', armFill: '#a6b1c2', legFill: '#a6b1c2', shoeFill: '#6e7787',
          back: `<path d="M150 226 q42 4 36 -30 q-4 -18 14 -16" fill="none" stroke="#ff9ec7" stroke-width="7" stroke-linecap="round"/>`,
          hoodBack: `<rect x="28" y="18" width="144" height="110" rx="44" fill="#a6b1c2" ${S}/>
            <circle cx="38" cy="22" r="28" fill="#a6b1c2" ${S}/><circle cx="38" cy="22" r="15" fill="#ffb3c6"/>
            <circle cx="162" cy="22" r="28" fill="#a6b1c2" ${S}/><circle cx="162" cy="22" r="15" fill="#ffb3c6"/>`,
          body: `<rect x="64" y="148" width="72" height="92" rx="14" fill="#e8edf5" ${T}/>`,
          face: `<circle cx="100" cy="90" r="8" fill="#ff6fb5" ${T}/>
            <path d="M40 88 h26 M40 96 h26 M134 88 h26 M134 96 h26" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
        };
      case 'baker':
        return {
          bodyFill: '#ff6f61', armFill: '#ff6f61', legFill: '#ff6f61', shoeFill: '#6b3f2a',
          body: `<rect x="56" y="142" width="88" height="104" rx="10" fill="#fff" ${S}/>
            <path d="M74 134 v12 M126 134 v12" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
            <rect x="74" y="196" width="52" height="32" rx="6" fill="#fff5e6" ${T}/>`,
          head: `<circle cx="70" cy="2" r="22" fill="#fff" ${S}/><circle cx="100" cy="-8" r="26" fill="#fff" ${S}/><circle cx="130" cy="2" r="22" fill="#fff" ${S}/>
            <rect x="50" y="14" width="100" height="20" rx="6" fill="#fff" ${S}/>`,
        };
      default:
        return null;
    }
  }

  // ---------- Cast of Folk-Tale Marionette Puppets ----------
  function castSVG(roleId, assignedProfile) {
    if (roleId === 'player' && assignedProfile && assignedProfile.puppet) {
      return window.PuppetArt.puppetSVG(assignedProfile.puppet, null, { marionette: true });
    }
    if (assignedProfile && assignedProfile.puppet) {
      const rc = roleCostumeSpec(roleId);
      return window.PuppetArt.puppetSVG(assignedProfile.puppet, null, { marionette: true, roleCostume: rc });
    }
    switch (roleId) {
      case 'player':
      case 'helper':
        // Friendly folk-tale helper puppet (used when both twins are cast in other roles so nobody appears twice!)
        return characterShell({
          bodyFill: '#2ec4b6', accentFill: '#ffd23f', shoeFill: '#6b3f2a', armFill: '#2ec4b6', legFill: '#2ec4b6',
          head: `${mouth('#ffd6b3', 108)}
            <rect x="38" y="30" width="124" height="86" rx="34" fill="#ffd6b3" ${S}/>
            <path d="M40 48 q60 -36 120 0 q-32 -12 -60 -12 q-28 0 -60 12 z" fill="#8b4d24" ${S}/>
            <ellipse cx="62" cy="92" rx="10" ry="6" fill="#ff9ec7" opacity=".75"/>
            <ellipse cx="138" cy="92" rx="10" ry="6" fill="#ff9ec7" opacity=".75"/>
            ${eyes(76, 124, 68, 10)}`,
        });
      case 'grandad':
        return characterShell({
          bodyFill: '#4a8fe7', accentFill: '#3b73c2', shoeFill: '#6b3f2a', armFill: '#ffd23f', legFill: '#4a8fe7',
          extraBody: `<circle cx="72" cy="158" r="5" fill="#ffd23f" ${T}/><circle cx="128" cy="158" r="5" fill="#ffd23f" ${T}/>`,
          head: `${mouth('#ffd6b3', 108)}
            <rect x="38" y="30" width="124" height="86" rx="34" fill="#ffd6b3" ${S}/>
            <ellipse cx="62" cy="92" rx="10" ry="6" fill="#ff9ec7" opacity=".7"/>
            <ellipse cx="138" cy="92" rx="10" ry="6" fill="#ff9ec7" opacity=".7"/>
            ${eyes(76, 124, 68, 10)}
            <path d="M58 50 q16 -8 30 0 M112 50 q16 -8 30 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
            <path d="M62 96 q20 -16 38 -2 q18 -14 38 2 q-18 14 -38 4 q-20 10 -38 -4 z" fill="#fff" ${T}/>
            <ellipse cx="100" cy="28" rx="74" ry="14" fill="#f3c669" ${S}/>
            <path d="M56 26 q4 -36 44 -36 q40 0 44 36 z" fill="#f8d88a" ${S}/>
            <path d="M56 20 h88" stroke="#e05245" stroke-width="7"/>`,
        });
      case 'grandma':
        return characterShell({
          bodyFill: '#9b5de5', accentFill: '#fff5e6', shoeFill: '#6b3f2a', armFill: '#9b5de5', legFill: '#9b5de5',
          extraBody: `<circle cx="88" cy="186" r="7" fill="#ff6fb5"/><circle cx="114" cy="204" r="7" fill="#ffd23f"/><circle cx="90" cy="218" r="6" fill="#5ccf7a"/>`,
          head: `<circle cx="100" cy="4" r="24" fill="#dfe4ea" ${S}/>
            ${mouth('#ffd6b3', 108)}
            <rect x="38" y="30" width="124" height="86" rx="34" fill="#ffd6b3" ${S}/>
            <path d="M38 62 q4 -36 62 -36 q58 0 62 36 q-26 -14 -62 -14 q-36 0 -62 14 z" fill="#dfe4ea" ${S}/>
            <ellipse cx="62" cy="94" rx="10" ry="6" fill="#ff9ec7" opacity=".75"/>
            <ellipse cx="138" cy="94" rx="10" ry="6" fill="#ff9ec7" opacity=".75"/>
            ${eyes(76, 124, 70, 10)}
            <g fill="rgba(255,255,255,.25)" ${T}><circle cx="76" cy="70" r="16"/><circle cx="124" cy="70" r="16"/><path d="M92 70 h16" fill="none"/></g>
            <path d="M84 96 q16 14 32 0" fill="none" ${T}/>`,
        });
      case 'dog':
        return characterShell({
          bodyFill: '#d9925c', accentFill: '#fff1d6', shoeFill: '#8b522a', armFill: '#d9925c', legFill: '#d9925c',
          extraBody: `<rect x="44" y="134" width="112" height="16" rx="6" fill="#ff5a5a" ${T}/><circle cx="100" cy="152" r="8" fill="#ffd23f" ${T}/>`,
          back: `<path d="M150 214 q34 -16 28 -44" fill="none" stroke="#d9925c" stroke-width="14" stroke-linecap="round"/>`,
          head: `<ellipse cx="32" cy="84" rx="18" ry="38" transform="rotate(14 32 84)" fill="#8b522a" ${S}/>
            <ellipse cx="168" cy="84" rx="18" ry="38" transform="rotate(-14 168 84)" fill="#8b522a" ${S}/>
            ${mouth('#ffe6c7', 106)}
            <rect x="36" y="24" width="128" height="92" rx="38" fill="#d9925c" ${S}/>
            <circle cx="72" cy="58" r="22" fill="#8b522a" opacity=".55"/>
            <ellipse cx="100" cy="92" rx="30" ry="20" fill="#ffe6c7" ${T}/>
            <ellipse cx="100" cy="84" rx="12" ry="8" fill="${INK}"/>
            ${eyes(74, 126, 62, 11)}`,
        });
      case 'cat':
        return characterShell({
          bodyFill: '#ff9f1c', accentFill: '#fff3d6', shoeFill: '#c96f10', armFill: '#ff9f1c', legFill: '#ff9f1c',
          back: `<path d="M152 216 q38 -12 30 -52" fill="none" stroke="#ff9f1c" stroke-width="12" stroke-linecap="round"/>`,
          head: `<polygon points="42,50 38,4 82,34" fill="#ff9f1c" ${S}/><polygon points="158,50 162,4 118,34" fill="#ff9f1c" ${S}/>
            <polygon points="48,42 46,16 70,34" fill="#ffb3c6"/><polygon points="152,42 154,16 130,34" fill="#ffb3c6"/>
            ${mouth('#ff9f1c', 106)}
            <rect x="36" y="28" width="128" height="88" rx="38" fill="#ff9f1c" ${S}/>
            <path d="M88 30 v14 M100 28 v18 M112 30 v14" stroke="#c96f10" stroke-width="5" stroke-linecap="round"/>
            ${eyes(74, 126, 68, 11)}
            <polygon points="100,82 92,90 108,90" fill="#ff6fb5" ${T}/>
            <path d="M30 82 h28 M30 92 h28 M142 82 h28 M142 92 h28" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
        });
      case 'mouse':
        return characterShell({
          bodyFill: '#a6b1c2', accentFill: '#e8edf5', shoeFill: '#6e7787', armFill: '#a6b1c2', legFill: '#a6b1c2',
          back: `<path d="M150 226 q40 4 34 -28 q-4 -18 14 -16" fill="none" stroke="#ff9ec7" stroke-width="6" stroke-linecap="round"/>`,
          head: `<circle cx="42" cy="30" r="28" fill="#a6b1c2" ${S}/><circle cx="42" cy="30" r="16" fill="#ffb3c6"/>
            <circle cx="158" cy="30" r="28" fill="#a6b1c2" ${S}/><circle cx="158" cy="30" r="16" fill="#ffb3c6"/>
            ${mouth('#c5cdd9', 106)}
            <rect x="42" y="34" width="116" height="82" rx="38" fill="#b7c1d1" ${S}/>
            ${eyes(78, 122, 68, 10)}
            <circle cx="100" cy="86" r="8" fill="#ff6fb5" ${T}/>
            <path d="M40 84 h26 M40 94 h26 M134 84 h26 M134 94 h26" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
        });
      case 'pig1':
      case 'pig2':
      case 'pig3': {
        const outfit = roleId === 'pig1' ? ['#ffd23f', '#f4a261'] : roleId === 'pig2' ? ['#5ccf7a', '#3b9b57'] : ['#4aa3ff', '#ff5a5a'];
        const hat = roleId === 'pig1'
          ? `<ellipse cx="100" cy="24" rx="64" ry="12" fill="#f8d88a" ${S}/><path d="M62 24 q6 -30 38 -30 q32 0 38 30 z" fill="#ffd23f" ${S}/>`
          : roleId === 'pig2'
            ? `<path d="M44 38 q56 -24 112 0 l-8 14 q-48 -14 -96 0 z" fill="#5ccf7a" ${S}/>`
            : `<path d="M46 34 q54 -44 108 0 z" fill="#ff5a5a" ${S}/><rect x="38" y="30" width="124" height="10" rx="5" fill="#ffd23f" ${S}/>`;
        return characterShell({
          bodyFill: outfit[0], accentFill: outfit[1], shoeFill: '#6b3f2a', armFill: '#ffa8cf', legFill: '#ffa8cf',
          back: `<path d="M154 206 q22 -14 14 2 q-6 10 12 4" fill="none" stroke="#ff7aa8" stroke-width="6" stroke-linecap="round"/>`,
          head: `<polygon points="44,54 34,12 78,34" fill="#ff8cc6" ${S}/><polygon points="156,54 166,12 122,34" fill="#ff8cc6" ${S}/>
            ${mouth('#ffa8cf', 108)}
            <rect x="36" y="28" width="128" height="88" rx="38" fill="#ffa8cf" ${S}/>
            ${eyes(74, 126, 62, 11)}
            <ellipse cx="100" cy="88" rx="26" ry="17" fill="#ff6fb5" ${S}/>
            <circle cx="91" cy="88" r="4.5" fill="${INK}"/><circle cx="109" cy="88" r="4.5" fill="${INK}"/>
            ${hat}`,
        });
      }
      case 'wolf':
        return characterShell({
          bodyFill: '#5c6b8a', accentFill: '#8d9bb8', shoeFill: '#3a3a5c', armFill: '#5c6b8a', legFill: '#5c6b8a',
          extraBody: `<path d="M42 138 h116 v20 h-116 z" fill="#ff5a5a" ${T}/><path d="M64 138 v20 M94 138 v20 M124 138 v20" stroke="#ffd23f" stroke-width="6"/>`,
          back: `<path d="M150 220 q44 -14 40 -54 q-16 10 -24 22" fill="#5c6b8a" ${S}/>`,
          head: `<polygon points="44,54 32,0 82,32" fill="#5c6b8a" ${S}/><polygon points="156,54 168,0 118,32" fill="#5c6b8a" ${S}/>
            <polygon points="48,44 42,14 70,32" fill="#ff9ec7"/><polygon points="152,44 158,14 130,32" fill="#ff9ec7"/>
            ${mouth('#8d9bb8', 106)}
            <rect class="wolf-face" x="34" y="26" width="132" height="90" rx="34" fill="#6d7e9e" ${S}/>
            <rect class="face-flush" x="34" y="26" width="132" height="90" rx="34" fill="#ff3b4e"/>
            <ellipse cx="100" cy="92" rx="34" ry="20" fill="#cbd5e8" ${T}/>
            <ellipse cx="100" cy="82" rx="13" ry="8" fill="${INK}"/>
            <path class="wolf-brows" d="M60 44 l28 10 M140 44 l-28 10" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
            ${eyes(74, 126, 62, 11)}`,
        });
      case 'goldilocks':
        return characterShell({
          bodyFill: '#4aa3ff', accentFill: '#bfe2ff', shoeFill: '#c0392b', armFill: '#ffd6b3', legFill: '#ffd6b3',
          extraBody: `<text x="100" y="196" font-size="28" text-anchor="middle">⭐</text>`,
          back: `<circle cx="32" cy="74" r="22" fill="#ffd23f" ${S}/><circle cx="168" cy="74" r="22" fill="#ffd23f" ${S}/>
            <circle cx="36" cy="108" r="18" fill="#ffd23f" ${S}/><circle cx="164" cy="108" r="18" fill="#ffd23f" ${S}/>`,
          head: `${mouth('#ffd6b3', 108)}
            <rect x="38" y="30" width="124" height="86" rx="34" fill="#ffd6b3" ${S}/>
            ${[52, 76, 100, 124, 148].map((x, i) => `<circle cx="${x}" cy="${28 - (i % 2) * 6}" r="18" fill="#ffd23f" ${S}/>`).join('')}
            <g transform="translate(136 16) rotate(14)"><path d="M0 0 L-18 -11 L-18 11 Z M0 0 L18 -11 L18 11 Z" fill="#4aa3ff" ${T}/><circle r="5" fill="#4aa3ff" ${T}/></g>
            <ellipse cx="62" cy="92" rx="10" ry="6" fill="#ff9ec7" opacity=".75"/><ellipse cx="138" cy="92" rx="10" ry="6" fill="#ff9ec7" opacity=".75"/>
            ${eyes(76, 124, 68, 11)}`,
        });
      case 'papaBear':
      case 'mamaBear':
      case 'babyBear': {
        const fur = roleId === 'papaBear' ? '#8c5332' : roleId === 'mamaBear' ? '#b87642' : '#d6985e';
        const outfit = roleId === 'papaBear' ? ['#2e6f40', '#ffd23f'] : roleId === 'mamaBear' ? ['#ff8cc6', '#fff5e6'] : ['#4aa3ff', '#ffd23f'];
        const extra = roleId === 'papaBear'
          ? `<g fill="rgba(255,255,255,.22)" ${T}><circle cx="76" cy="66" r="15"/><circle cx="124" cy="66" r="15"/><path d="M91 66 h18" fill="none"/></g>`
          : roleId === 'mamaBear'
            ? `<g transform="translate(140 20) rotate(15)"><path d="M0 0 L-18 -10 L-18 10 Z M0 0 L18 -10 L18 10 Z" fill="#ff6fb5" ${T}/><circle r="5" fill="#ff6fb5" ${T}/></g>`
            : `<rect x="52" y="128" width="96" height="16" rx="8" fill="#ff5a5a" ${T}/>`;
        return characterShell({
          bodyFill: outfit[0], accentFill: outfit[1], shoeFill: '#5a3018', armFill: fur, legFill: fur,
          head: `<circle cx="44" cy="30" r="22" fill="${fur}" ${S}/><circle cx="44" cy="30" r="11" fill="#f2c49b"/>
            <circle cx="156" cy="30" r="22" fill="${fur}" ${S}/><circle cx="156" cy="30" r="11" fill="#f2c49b"/>
            ${mouth('#f2c49b', 106)}
            <rect x="36" y="28" width="128" height="88" rx="38" fill="${fur}" ${S}/>
            <ellipse cx="100" cy="92" rx="28" ry="18" fill="#f2c49b" ${T}/>
            <ellipse cx="100" cy="84" rx="11" ry="7" fill="${INK}"/>
            ${eyes(76, 124, 66, 10)}${extra}`,
        });
      }
      case 'gingerbread':
        return characterShell({
          bodyFill: '#c97a3a', accentFill: '', shoeFill: '#a65e26', armFill: '#c97a3a', legFill: '#c97a3a',
          extraBody: `<path d="M46 154 q14 -10 28 0 t28 0 t28 0 t24 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
            <circle cx="100" cy="176" r="10" fill="#ff5a5a" ${T}/><circle cx="100" cy="206" r="10" fill="#5ccf7a" ${T}/>
            <path d="M84 140 l16 10 l16 -10 v18 l-16 -10 l-16 10 z" fill="#ff6fb5" ${T}/>`,
          head: `${mouth('#c97a3a', 106)}
            <circle cx="100" cy="72" r="54" fill="#c97a3a" ${S}/>
            <path d="M58 46 q14 -12 28 0 t28 0 t28 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
            <ellipse cx="66" cy="86" rx="9" ry="6" fill="#ff8cc6" opacity=".8"/><ellipse cx="134" cy="86" rx="9" ry="6" fill="#ff8cc6" opacity=".8"/>
            ${eyes(78, 122, 66, 10)}
            <path d="M78 92 q22 18 44 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
        });
      case 'baker':
        return characterShell({
          bodyFill: '#ff6f61', accentFill: '#fff', shoeFill: '#6b3f2a', armFill: '#ff6f61', legFill: '#ff6f61',
          head: `${mouth('#ffd6b3', 108)}
            <rect x="38" y="34" width="124" height="82" rx="34" fill="#ffd6b3" ${S}/>
            <circle cx="72" cy="8" r="22" fill="#fff" ${S}/><circle cx="100" cy="0" r="26" fill="#fff" ${S}/><circle cx="128" cy="8" r="22" fill="#fff" ${S}/>
            <rect x="52" y="20" width="96" height="20" rx="6" fill="#fff" ${S}/>
            <ellipse cx="62" cy="92" rx="9" ry="6" fill="#ff9ec7" opacity=".75"/><ellipse cx="138" cy="92" rx="9" ry="6" fill="#ff9ec7" opacity=".75"/>
            ${eyes(76, 124, 68, 10)}`,
        });
      case 'cow':
        return characterShell({
          bodyFill: '#fff', accentFill: '', shoeFill: '#3a3a5c', armFill: '#fff', legFill: '#fff',
          extraBody: `<circle cx="76" cy="176" r="16" fill="${INK}"/><circle cx="122" cy="212" r="14" fill="${INK}"/><circle cx="100" cy="148" r="9" fill="#ffd23f" ${T}/>`,
          head: `<path d="M58 34 q-18 -18 -4 -26 q12 4 18 18 M142 34 q18 -18 4 -26 q-12 4 -18 18" fill="#ffd23f" ${S}/>
            <ellipse cx="38" cy="56" rx="20" ry="10" transform="rotate(-18 38 56)" fill="#fff" ${S}/>
            <ellipse cx="162" cy="56" rx="20" ry="10" transform="rotate(18 162 56)" fill="#fff" ${S}/>
            ${mouth('#ffb3c6', 106)}
            <rect x="38" y="28" width="124" height="88" rx="34" fill="#fff" ${S}/>
            <circle cx="126" cy="50" r="18" fill="${INK}" opacity=".85"/>
            <ellipse cx="100" cy="92" rx="34" ry="20" fill="#ffb3c6" ${S}/>
            <circle cx="88" cy="90" r="4" fill="${INK}"/><circle cx="112" cy="90" r="4" fill="${INK}"/>
            ${eyes(74, 126, 62, 10)}`,
        });
      case 'fox':
        return characterShell({
          bodyFill: '#f27824', accentFill: '#fff4e0', shoeFill: '#3a3a5c', armFill: '#f27824', legFill: '#f27824',
          back: `<path d="M150 220 q48 -14 42 -58 q-18 8 -26 24" fill="#f27824" ${S}/><circle cx="188" cy="166" r="12" fill="#fff"/>`,
          head: `<polygon points="44,54 34,2 82,34" fill="#f27824" ${S}/><polygon points="156,54 166,2 118,34" fill="#f27824" ${S}/>
            <polygon points="48,44 44,16 70,34" fill="#3a3a5c"/><polygon points="152,44 156,16 130,34" fill="#3a3a5c"/>
            ${mouth('#fff4e0', 106)}
            <rect x="34" y="28" width="132" height="88" rx="36" fill="#f27824" ${S}/>
            <path d="M36 82 q32 36 64 34 q32 2 64 -34 q-32 4 -64 16 q-32 -12 -64 -16 z" fill="#fff4e0"/>
            <ellipse cx="100" cy="88" rx="12" ry="8" fill="${INK}"/>
            ${eyes(74, 126, 64, 10)}`,
        });
      default:
        return window.PuppetArt.puppetSVG({ colour: 'blue' }, null, { marionette: true });
    }
  }

  // ---------- Painted Full-Frame Stage Backdrops (including Gingerbread's 4-place journey!) ----------
  function backdropSVG(theme) {
    const gid = 'bg-' + (++bgUid);
    switch (theme) {
      case 'farm':
        return `<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice">
          <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#89d4ff"/><stop offset="66%" stop-color="#dff6ff"/><stop offset="100%" stop-color="#fff0c9"/></linearGradient></defs>
          <rect width="400" height="280" fill="url(#${gid})"/>
          <circle cx="340" cy="46" r="24" fill="#ffd23f" stroke="#f5a623" stroke-width="4"/>
          <ellipse cx="88" cy="48" rx="38" ry="15" fill="#fff" opacity=".9"/><ellipse cx="114" cy="44" rx="26" ry="13" fill="#fff" opacity=".9"/>
          <path d="M0 174 Q100 138 220 166 T400 158 V280 H0 Z" fill="#8ad878"/>
          <rect x="24" y="114" width="76" height="62" rx="4" fill="#e04f47" stroke="${INK}" stroke-width="3"/>
          <polygon points="16,118 62,82 108,118" fill="#a8322b" stroke="${INK}" stroke-width="3"/>
          <rect x="50" y="140" width="24" height="36" fill="#7a3e1f" stroke="${INK}" stroke-width="3"/>
          <path d="M0 198 Q200 184 400 198 V280 H0 Z" fill="#63be62"/>
          <path d="M0 232 H400 V280 H0 Z" fill="#9c6639"/>
          <line x1="0" y1="232" x2="400" y2="232" stroke="#6e4220" stroke-width="4"/>
        </svg>`;
      case 'forest':
        return `<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice">
          <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9fe0ff"/><stop offset="70%" stop-color="#d8f5d2"/></linearGradient></defs>
          <rect width="400" height="280" fill="url(#${gid})"/>
          <circle cx="348" cy="42" r="22" fill="#ffd23f"/>
          <path d="M0 186 Q120 154 260 180 T400 174 V280 H0 Z" fill="#7bd389"/>
          ${[34, 304, 366].map((x, i) => `<rect x="${x - 8}" y="${126 + (i % 2) * 8}" width="16" height="66" fill="#8a522a" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="${x}" cy="${114 + (i % 2) * 8}" r="30" fill="${i % 2 ? '#43a862' : '#58c474'}" stroke="${INK}" stroke-width="2.5"/>`).join('')}
          <path d="M0 220 H400 V280 H0 Z" fill="#5fb567"/>
          <path d="M110 280 Q200 226 290 280" fill="#e6c48c"/>
        </svg>`;
      case 'cottage':
        return `<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice">
          <rect width="400" height="280" fill="#fff0d4"/>
          <rect x="34" y="34" width="84" height="62" rx="8" fill="#a8e2ff" stroke="#8a4b1f" stroke-width="5"/>
          <path d="M76 34 V96 M34 65 H118" stroke="#8a4b1f" stroke-width="4"/>
          <rect x="282" y="34" width="84" height="62" rx="8" fill="#a8e2ff" stroke="#8a4b1f" stroke-width="5"/>
          <path d="M324 34 V96 M282 65 H366" stroke="#8a4b1f" stroke-width="4"/>
          <rect x="170" y="34" width="60" height="44" rx="6" fill="#ffd9a0" stroke="#8a4b1f" stroke-width="4"/>
          <text x="200" y="66" font-size="26" text-anchor="middle">🐻</text>
          <rect y="206" width="400" height="74" fill="#c98b4f"/>
          <line x1="0" y1="206" x2="400" y2="206" stroke="#7a4a1f" stroke-width="4"/>
          <ellipse cx="200" cy="244" rx="146" ry="20" fill="#ff8cc6" opacity=".6"/>
        </svg>`;
      case 'party':   // the first round: the little pig's house from inside, with its flags up
        return `<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice">
          <rect width="400" height="280" fill="#ffe9b0"/>
          ${[96, 148, 200, 252, 304].map((x) => `<path d="M${x} 0 V206" stroke="#f3d27e" stroke-width="10"/>`).join('')}
          <path d="M60 14 Q200 58 340 14" fill="none" stroke="${INK}" stroke-width="2.5"/>
          ${[88, 122, 156, 190, 224, 258, 292].map((x, i) => { const y = 36 - ((x - 200) / 140) ** 2 * 22; return `<polygon points="${x},${y} ${x + 22},${y} ${x + 11},${y + 24}" fill="${['#ff6fb5', '#4aa3ff', '#ffd23f', '#5ccf7a'][i % 4]}" stroke="${INK}" stroke-width="2.5"/>`; }).join('')}
          <rect y="206" width="400" height="74" fill="#c98b4f"/>
          <line x1="0" y1="206" x2="400" y2="206" stroke="#7a4a1f" stroke-width="4"/>
          <ellipse cx="200" cy="246" rx="118" ry="19" fill="#ff8cc6" opacity=".6"/>
        </svg>`;
      // --- Gingerbread Man's 4-place journey (Item 2!): bakery -> meadow -> riverbank -> farbank ---
      case 'bakery':
        return `<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice">
          <rect width="400" height="280" fill="#fff2d9"/>
          <rect x="240" y="34" width="110" height="66" rx="8" fill="#a8e2ff" stroke="#8a4b1f" stroke-width="5"/>
          <path d="M295 34 V100 M240 67 H350" stroke="#8a4b1f" stroke-width="4"/>
          <rect x="28" y="42" width="140" height="12" rx="4" fill="#c98b4f" stroke="${INK}" stroke-width="3"/>
          <circle cx="58" cy="30" r="12" fill="#e6c48c" stroke="${INK}" stroke-width="2.5"/>
          <rect x="86" y="18" width="24" height="24" rx="4" fill="#ff8cc6" stroke="${INK}" stroke-width="2.5"/>
          <circle cx="138" cy="30" r="12" fill="#ffd23f" stroke="${INK}" stroke-width="2.5"/>
          <rect y="210" width="400" height="70" fill="#f3d5a5"/>
          ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 50}" y="${i % 2 ? 210 : 245}" width="50" height="35" fill="#e0a96d" opacity=".65"/>`).join('')}
          <line x1="0" y1="210" x2="400" y2="210" stroke="#8a4b1f" stroke-width="4"/>
        </svg>`;
      case 'meadow':
        return `<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice">
          <rect width="400" height="280" fill="#a8e2ff"/>
          <circle cx="332" cy="40" r="24" fill="#ffd23f" stroke="#f5a623" stroke-width="4"/>
          <ellipse cx="96" cy="46" rx="34" ry="13" fill="#fff" opacity=".9"/><ellipse cx="122" cy="42" rx="22" ry="11" fill="#fff" opacity=".9"/>
          <path d="M0 162 Q120 128 240 156 T400 148 V280 H0 Z" fill="#8ad878"/>
          <path d="M0 190 H400" stroke="#9c5c32" stroke-width="6"/>
          ${[30, 90, 150, 210, 270, 330, 380].map((x) => `<rect x="${x - 4}" y="172" width="8" height="36" rx="2" fill="#9c5c32" stroke="${INK}" stroke-width="2"/>`).join('')}
          <rect y="206" width="400" height="74" fill="#58b867"/>
          <circle cx="58" cy="242" r="7" fill="#ff6fb5"/><circle cx="152" cy="256" r="7" fill="#ffd23f"/><circle cx="288" cy="246" r="7" fill="#fff"/><circle cx="348" cy="258" r="7" fill="#ff6fb5"/>
        </svg>`;
      case 'riverbank':
      case 'river':
        return `<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice">
          <rect width="400" height="280" fill="#a8e2ff"/>
          <circle cx="338" cy="40" r="22" fill="#ffd23f"/>
          <path d="M0 168 Q120 140 240 164 T400 160 V280 H0 Z" fill="#7cd37b"/>
          <rect y="204" width="168" height="76" fill="#58b867"/>
          <path d="M156 204 Q174 240 150 280 H400 V204 Z" fill="#3a9bff"/>
          <path d="M188 228 q20 -7 40 0 t40 0 t40 0 t40 0 M176 254 q20 -7 40 0 t40 0 t40 0 t40 0" fill="none" stroke="#fff" stroke-width="3.5" opacity=".82" stroke-linecap="round"/>
        </svg>`;
      case 'farbank':
        return `<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice">
          <rect width="400" height="280" fill="#a8e2ff"/>
          <circle cx="72" cy="42" r="22" fill="#ffd23f"/>
          <path d="M0 168 Q160 138 300 160 T400 156 V280 H0 Z" fill="#7cd37b"/>
          <rect x="0" y="204" width="218" height="76" fill="#3a9bff"/>
          <path d="M22 230 q20 -7 40 0 t40 0 t40 0 t40 0 M16 256 q20 -7 40 0 t40 0 t40 0 t40 0" fill="none" stroke="#fff" stroke-width="3.5" opacity=".82" stroke-linecap="round"/>
          <path d="M210 204 Q194 242 216 280 H400 V204 Z" fill="#58b867"/>
          <circle cx="290" cy="242" r="8" fill="#ff6fb5"/><circle cx="348" cy="252" r="8" fill="#ffd23f"/>
        </svg>`;
      case 'castle':
        return `<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice">
          <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3c2a6e"/><stop offset="100%" stop-color="#7c5cbf"/></linearGradient></defs>
          <rect width="400" height="280" fill="url(#${gid})"/>
          ${[[56,34],[144,24],[256,36],[344,28],[198,48],[310,60]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#ffd23f"/>`).join('')}
          <circle cx="88" cy="54" r="22" fill="#fff2b2"/>
          <rect x="130" y="106" width="140" height="104" fill="#d5cbe8" stroke="${INK}" stroke-width="3"/>
          <rect x="108" y="82" width="38" height="128" fill="#c3b6de" stroke="${INK}" stroke-width="3"/>
          <rect x="254" y="82" width="38" height="128" fill="#c3b6de" stroke="${INK}" stroke-width="3"/>
          <polygon points="104,84 127,44 150,84" fill="#ff6fb5" stroke="${INK}" stroke-width="3"/>
          <polygon points="250,84 273,44 296,84" fill="#ff6fb5" stroke="${INK}" stroke-width="3"/>
          <path d="M178 210 V166 A22 22 0 0 1 222 166 V210 Z" fill="#6b3f2a" stroke="${INK}" stroke-width="3"/>
          <rect y="208" width="400" height="72" fill="#4f9e66"/>
        </svg>`;
      default:
        return `<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice">
          <defs>
            <radialGradient id="${gid}" cx="50%" cy="22%" r="68%">
              <stop offset="0%" stop-color="#ffe7a3" stop-opacity=".42"/>
              <stop offset="65%" stop-color="#5a1e3c" stop-opacity=".1"/>
              <stop offset="100%" stop-color="#280b19" stop-opacity=".6"/>
            </radialGradient>
          </defs>
          <rect width="400" height="280" fill="#4b1a34"/>
          <rect width="400" height="280" fill="url(#${gid})"/>
          ${[[72,42],[140,28],[200,36],[262,28],[328,42]].map(([x,y]) => `<text x="${x}" y="${y}" font-size="16" text-anchor="middle" opacity=".55">✨</text>`).join('')}
          <rect y="206" width="400" height="74" fill="#a66232"/>
          <line x1="0" y1="206" x2="400" y2="206" stroke="#ffd23f" stroke-width="4"/>
          <path d="M40 206 L10 280 M120 206 L100 280 M200 206 V280 M280 206 L300 280 M360 206 L390 280" stroke="#7a421c" stroke-width="3" opacity=".55"/>
        </svg>`;
    }
  }

  // ---------- GIANT Stage-Scaled Story Props (Item 1: Turnip taller than puppets, Walk-In Houses with pigs INSIDE!) ----------
  function propLayers(propState) {
    if (!propState) return { back: '', front: '' };

    // 1. THE ENORMOUS TURNIP — taller than any puppet, half-buried in a rich foreground soil mound!
    if (propState.startsWith('turnip')) {
      const popped = propState === 'turnip-pop';
      const heave = propState === 'turnip-heave';
      const turnip = `<div class="play-prop prop-giant-turnip${popped ? ' is-popped' : ''}${heave ? ' is-wiggle' : ''}">
        <svg viewBox="0 0 180 230">
          <path d="M90 92 Q28 4 12 46 Q44 76 80 98 M90 92 Q86 0 118 18 Q118 60 96 96 M90 92 Q152 6 168 50 Q134 78 98 98" fill="#43b564" ${S}/>
          <path d="M18 136 C18 72 162 72 162 136 C162 186 114 214 90 226 C66 214 18 186 18 136 Z" fill="#fff4e0" ${S}/>
          <path d="M18 136 C18 72 162 72 162 136 C132 152 48 152 18 136 Z" fill="#a86bea" ${S}/>
          <circle cx="70" cy="150" r="5.5" fill="${INK}"/><circle cx="110" cy="150" r="5.5" fill="${INK}"/>
          <path d="M76 168 q14 12 28 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        </svg>
      </div>`;
      const soilMound = `<div class="play-prop prop-soil">
        <svg viewBox="0 0 210 68">
          <path d="M6 64 Q42 14 105 16 Q168 14 204 64 Z" fill="#7a4a24" ${S}/>
          <ellipse cx="66" cy="46" rx="16" ry="6.5" fill="#5e3618"/><ellipse cx="138" cy="50" rx="18" ry="7" fill="#5e3618"/>
          ${popped ? '<circle cx="38" cy="14" r="6" fill="#7a4a24"/><circle cx="164" cy="10" r="7" fill="#7a4a24"/><circle cx="104" cy="6" r="5" fill="#7a4a24"/>' : ''}
        </svg>
      </div>`;
      return { back: turnip, front: soilMound };
    }

    // 2. THREE LITTLE PIGS — HUGE walk-in houses! Back = interior & roof, Front = front wall with big open doorway/window so the pig is INSIDE!
    if (propState.startsWith('house-')) {
      const [, kind, mode] = propState.split('-');
      const fill = kind === 'straw' ? '#ffd23f' : kind === 'sticks' ? '#c9884e' : '#e05245';
      const roof = kind === 'straw' ? '#e6a825' : kind === 'sticks' ? '#8a4b1f' : '#7a2c24';
      const inside = kind === 'straw' ? '#7a5216' : kind === 'sticks' ? '#4a2910' : '#5e1d18';
      if (mode === 'blown') {
        const pieceColor = kind === 'straw' ? '#ffd23f' : '#9c5c32';
        const bits = Array.from({ length: 12 }, (_, i) =>
          `<rect class="fly-bit" style="--tx:${(45 + i * 26)}px;--ty:${(-64 - (i % 4) * 34)}px;--rot:${(i * 55 - 120)}deg" x="${24 + (i % 5) * 32}" y="${80 + Math.floor(i / 5) * 36}" width="${kind === 'straw' ? 32 : 38}" height="${kind === 'straw' ? 8 : 10}" rx="3" fill="${pieceColor}" ${T}/>`
        ).join('');
        return {
          back: `<div class="play-prop prop-big-house is-shattered"><svg viewBox="0 0 220 200">${bits}</svg></div>`,
          front: `<div class="wind-gust">💨 🌬️ 💨</div>`,
        };
      }
      const wallLines = kind === 'bricks'
        ? `<path d="M8 72 H192 M8 98 H34 M166 98 H192 M8 126 H34 M166 126 H192 M8 154 H34 M166 154 H192 M8 182 H34 M166 182 H192 M8 210 H34 M166 210 H192 M8 236 H34 M166 236 H192" stroke="#a62e24" stroke-width="4"/>
           <rect x="142" y="4" width="26" height="48" fill="#c0392b" ${S}/><path d="M155 0 q7 -8 2 -14" fill="none" stroke="#fff" stroke-width="5" opacity=".8" stroke-linecap="round"/>`
        : kind === 'sticks'
          ? `<path d="M10 74 L190 78 M10 112 L34 110 M166 110 L190 114 M10 156 L34 160 M166 160 L190 154 M10 204 L34 200 M166 200 L190 206" stroke="#6b3f2a" stroke-width="6" stroke-linecap="round"/>`
          : `<path d="M18 70 V256 M28 70 V256 M172 70 V256 M182 70 V256" stroke="#d99a1e" stroke-width="4" stroke-linecap="round"/>`;
      const shake = mode === 'shake' ? ' is-wiggle' : '';
      // Back: tall cosy house interior + peaked roof towering cleanly ABOVE the pig's hat
      const back = `<div class="play-prop prop-big-house${shake}">
        <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMax meet">
          <rect x="8" y="60" width="184" height="196" rx="8" fill="${inside}" ${S}/>
          <polygon points="0,66 100,4 200,66" fill="${roof}" ${S}/>
        </svg>
      </div>`;
      // Front: solid left/right walls + tall open doorway (y=72..256) framing the pig's whole face & body!
      const front = `<div class="play-prop prop-big-house prop-house-facade${shake}">
        <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMax meet">
          <path d="M8 60 H192 V256 H166 V72 H34 V256 H8 Z" fill="${fill}" ${S}/>
          ${wallLines}
          <polygon points="0,66 100,4 200,66" fill="${roof}" ${S}/>
          <rect x="34" y="72" width="132" height="184" fill="none" stroke="#4b2914" stroke-width="5"/>
          <rect x="12" y="106" width="18" height="36" rx="3" fill="#bfe8ff" ${T}/>
          <rect x="170" y="106" width="18" height="36" rx="3" fill="#bfe8ff" ${T}/>
        </svg>
      </div>`;
      return { back, front };
    }

    // 3. GOLDILOCKS — 3 Bowls ON TOP of table, 3 Chairs, 3 Beds!
    if (propState === 'bears-porridge') {
      return {
        back: '',
        front: `<div class="play-prop prop-front-wide">
          <svg viewBox="0 0 260 98">
            <rect x="10" y="58" width="240" height="14" rx="5" fill="#b86b3a" ${T}/>
            <rect x="24" y="72" width="12" height="24" fill="#8a4b1f" ${T}/>
            <rect x="224" y="72" width="12" height="24" fill="#8a4b1f" ${T}/>
            <path d="M22 32 a32 26 0 0 0 64 0 z" fill="#ff5a5a" ${T}/>
            <ellipse cx="54" cy="32" rx="32" ry="6" fill="#fff3d6" ${T}/>
            <path d="M44 22 q6 -9 0 -16 M62 22 q6 -9 0 -16" fill="none" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M104 38 a24 20 0 0 0 48 0 z" fill="#ffd23f" ${T}/>
            <ellipse cx="128" cy="38" rx="24" ry="5" fill="#fff3d6" ${T}/>
            <path d="M128 28 q4 -7 0 -13" fill="none" stroke="#ff9f1c" stroke-width="3" stroke-linecap="round"/>
            <path d="M174 44 a18 14 0 0 0 36 0 z" fill="#4aa3ff" ${T}/>
            <ellipse cx="192" cy="44" rx="18" ry="4" fill="#fff3d6" ${T}/>
          </svg>
        </div>`,
      };
    }
    if (propState === 'bears-chairs' || propState === 'bears-chairs-break') {
      const broken = propState === 'bears-chairs-break';
      return {
        back: '',
        front: `<div class="play-prop prop-front-wide">
          <svg viewBox="0 0 260 98">
            <g transform="translate(18 4)">
              <rect x="8" y="4" width="12" height="84" rx="4" fill="#8c5332" ${T}/>
              <rect x="8" y="48" width="48" height="12" rx="4" fill="#8c5332" ${T}/>
              <rect x="44" y="60" width="12" height="28" rx="4" fill="#6b3f2a" ${T}/>
            </g>
            <g transform="translate(102 18)">
              <rect x="8" y="8" width="11" height="66" rx="4" fill="#ff8cc6" ${T}/>
              <rect x="8" y="42" width="42" height="11" rx="4" fill="#ff8cc6" ${T}/>
              <rect x="39" y="53" width="11" height="21" rx="4" fill="#d96aa2" ${T}/>
            </g>
            <g class="${broken ? 'chair-broken' : ''}" transform="${broken ? 'translate(184 52) rotate(68)' : 'translate(184 34)'}">
              <rect x="6" y="8" width="10" height="50" rx="3" fill="#4aa3ff" ${T}/>
              <rect x="6" y="34" width="34" height="10" rx="3" fill="#4aa3ff" ${T}/>
              <rect x="30" y="44" width="10" height="14" rx="3" fill="#2f6fd6" ${T}/>
            </g>
            ${broken ? '<text x="214" y="44" font-size="22">💥</text>' : ''}
          </svg>
        </div>`,
      };
    }
    if (propState === 'bears-beds') {
      return {
        back: `<div class="play-prop prop-front-wide prop-beds-back">
          <svg viewBox="0 0 280 94">
            <rect x="8" y="44" width="96" height="30" rx="6" fill="#5ccf7a" ${T}/>
            <rect x="8" y="24" width="12" height="58" rx="4" fill="#6b3f2a" ${T}/>
            <rect x="94" y="36" width="10" height="46" rx="4" fill="#6b3f2a" ${T}/>
            <rect x="22" y="34" width="22" height="12" rx="4" fill="#fff" ${T}/>
            <rect x="112" y="50" width="76" height="26" rx="6" fill="#ff8cc6" ${T}/>
            <rect x="112" y="34" width="10" height="48" rx="4" fill="#8a4b1f" ${T}/>
            <rect x="178" y="44" width="10" height="38" rx="4" fill="#8a4b1f" ${T}/>
            <rect x="124" y="42" width="18" height="10" rx="4" fill="#fff" ${T}/>
            <rect x="196" y="56" width="72" height="22" rx="6" fill="#4aa3ff" ${T}/>
            <rect x="196" y="44" width="10" height="38" rx="4" fill="#8a4b1f" ${T}/>
            <rect x="258" y="52" width="10" height="30" rx="4" fill="#8a4b1f" ${T}/>
            <rect x="208" y="48" width="16" height="10" rx="4" fill="#fff" ${T}/>
          </svg>
        </div>`,
        front: '',
      };
    }

    // 4. GINGERBREAD MAN — Big Bakery Oven + River SNAP!
    if (propState === 'oven-closed' || propState === 'oven-open') {
      const open = propState === 'oven-open';
      return {
        back: `<div class="play-prop prop-big-oven">
          <svg viewBox="0 0 156 156">
            <rect x="14" y="20" width="124" height="122" rx="12" fill="#ff6f61" ${S}/>
            <circle cx="42" cy="38" r="6" fill="#fff" ${T}/><circle cx="76" cy="38" r="6" fill="#fff" ${T}/><circle cx="110" cy="38" r="6" fill="#fff" ${T}/>
            <rect x="28" y="54" width="96" height="68" rx="8" fill="#3a3a5c" ${T}/>
            <rect x="34" y="60" width="84" height="56" rx="5" fill="${open ? '#ffe066' : '#f4a261'}"/>
            ${open ? `<polygon points="28,122 124,122 142,150 10,150" fill="#e05245" ${S}/><text x="76" y="96" font-size="28" text-anchor="middle">✨</text>` : `<rect x="46" y="70" width="60" height="8" rx="4" fill="#fff"/>`}
          </svg>
        </div>`,
        front: '',
      };
    }
    if (propState === 'river-snap') {
      return {
        back: '',
        front: `<div class="snap-burst">SNAP! 💥</div>`,
      };
    }
    return { back: '', front: '' };
  }

  // ---------- BIG Recognisable Lab Audience from Behind/Side with Body Reactions (Item 7!) ----------
  // 5 double-size Lab characters (Na Guardiola, Twin 1, Purple Monster, Twin 2, En Nou) — heads, shoulders,
  // raised arms on cheer/jump, and a flying hat on gasp/jump!
  function audienceSVG() {
    return `<svg class="aud-svg" viewBox="0 0 360 104" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="0" y="74" width="360" height="30" fill="#3b0f20"/>
      <!-- 1. Na Guardiola (big pink piggy bank seen three-quarter, ears, snout & waving hooves) -->
      <g transform="translate(42 64)"><g class="aud-char" style="--d:0s">
        <path class="aud-arm-l" d="M-24 14 q-16 -12 -10 -28" fill="none" stroke="#ff7899" stroke-width="9" stroke-linecap="round"/>
        <path class="aud-arm-r" d="M24 14 q16 -12 10 -28" fill="none" stroke="#ff7899" stroke-width="9" stroke-linecap="round"/>
        <ellipse cx="0" cy="28" rx="30" ry="20" fill="#ff7899" ${T}/>
        <polygon points="-22,-18 -28,-40 -6,-26" fill="#ff7899" ${T}/><polygon points="22,-18 28,-40 6,-26" fill="#ff7899" ${T}/>
        <circle cy="-2" r="28" fill="#ffb4d2" ${T}/>
        <line x1="-10" y1="-20" x2="10" y2="-20" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="8" cy="-6" r="3.5" fill="${INK}"/>
        <ellipse cx="18" cy="4" rx="11" ry="7.5" fill="#ff7899" ${T}/>
        <circle cx="15" cy="4" r="2" fill="${INK}"/><circle cx="22" cy="4" r="2" fill="${INK}"/>
      </g></g>
      <!-- 2. Twin 1 (seen from behind/three-quarter: pigtails, teal bow, green hoodie, cheering hands!) -->
      <g transform="translate(112 64)"><g class="aud-char" style="--d:.12s">
        <path class="aud-arm-l" d="M-24 14 q-14 -14 -8 -30" fill="none" stroke="#2ec4b6" stroke-width="9" stroke-linecap="round"/>
        <path class="aud-arm-r" d="M24 14 q14 -14 8 -30" fill="none" stroke="#2ec4b6" stroke-width="9" stroke-linecap="round"/>
        <ellipse cx="0" cy="28" rx="28" ry="20" fill="#2ec4b6" ${T}/>
        <circle cx="-28" cy="-4" r="13" fill="#6b3f2a" ${T}/><circle cx="28" cy="-4" r="13" fill="#6b3f2a" ${T}/>
        <circle cy="-2" r="26" fill="#6b3f2a" ${T}/>
        <path d="M12 -18 a18 22 0 0 1 12 24 a18 18 0 0 1 -16 10" fill="#ffd6b3"/>
        <circle cx="14" cy="-4" r="3" fill="${INK}"/>
        <g class="aud-hat"><circle cx="-18" cy="-22" r="8" fill="#2ec4b6" ${T}/></g>
      </g></g>
      <!-- 3. Purple Monster (big horns, yellow party hat that pops on gasp/jump, hands up!) -->
      <g transform="translate(182 64)"><g class="aud-char" style="--d:.24s">
        <path class="aud-arm-l" d="M-26 14 q-16 -16 -8 -34" fill="none" stroke="#aa86ed" stroke-width="10" stroke-linecap="round"/>
        <path class="aud-arm-r" d="M26 14 q16 -16 8 -34" fill="none" stroke="#aa86ed" stroke-width="10" stroke-linecap="round"/>
        <ellipse cx="0" cy="28" rx="32" ry="20" fill="#8b62d9" ${T}/>
        <polygon points="-16,-20 -28,-44 -4,-26" fill="#ffd23f" ${T}/><polygon points="16,-20 28,-44 4,-26" fill="#ffd23f" ${T}/>
        <circle cy="-2" r="28" fill="#aa86ed" ${T}/>
        <circle cx="-9" cy="-6" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="9" cy="-6" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
        <circle cx="-9" cy="-7" r="2.4" fill="${INK}"/><circle cx="9" cy="-7" r="2.4" fill="${INK}"/>
        <g class="aud-hat"><polygon points="-12,-28 0,-52 12,-28" fill="#ff6fb5" ${T}/><circle cx="0" cy="-54" r="4.5" fill="#ffd23f" stroke="${INK}" stroke-width="2"/></g>
      </g></g>
      <!-- 4. Twin 2 (three-quarter view facing left: pigtails, pink bow, coral jumper) -->
      <g transform="translate(252 64)"><g class="aud-char" style="--d:.18s">
        <path class="aud-arm-l" d="M-24 14 q-14 -14 -8 -30" fill="none" stroke="#ff6fb5" stroke-width="9" stroke-linecap="round"/>
        <path class="aud-arm-r" d="M24 14 q14 -14 8 -30" fill="none" stroke="#ff6fb5" stroke-width="9" stroke-linecap="round"/>
        <ellipse cx="0" cy="28" rx="28" ry="20" fill="#ff6fb5" ${T}/>
        <circle cx="-28" cy="-4" r="13" fill="#6b3f2a" ${T}/><circle cx="28" cy="-4" r="13" fill="#6b3f2a" ${T}/>
        <circle cy="-2" r="26" fill="#6b3f2a" ${T}/>
        <path d="M-12 -18 a18 22 0 0 0 -12 24 a18 18 0 0 0 16 10" fill="#ffd6b3"/>
        <circle cx="-14" cy="-4" r="3" fill="${INK}"/>
        <g class="aud-hat"><circle cx="18" cy="-22" r="8" fill="#ff6fb5" ${T}/></g>
      </g></g>
      <!-- 5. En Nou (big squirrel with giant fluffy tail & pointy ears!) -->
      <g transform="translate(320 64)"><g class="aud-char" style="--d:.08s">
        <path d="M16 18 Q44 -14 26 -38 Q8 -32 14 -6" fill="#cc723f" ${T}/>
        <path class="aud-arm-l" d="M-22 14 q-14 -14 -8 -28" fill="none" stroke="#eb9152" stroke-width="9" stroke-linecap="round"/>
        <path class="aud-arm-r" d="M22 14 q14 -14 8 -28" fill="none" stroke="#eb9152" stroke-width="9" stroke-linecap="round"/>
        <ellipse cx="0" cy="28" rx="28" ry="20" fill="#cc723f" ${T}/>
        <polygon points="-18,-18 -22,-40 -4,-24" fill="#eb9152" ${T}/><polygon points="18,-18 22,-40 4,-24" fill="#eb9152" ${T}/>
        <circle cy="-2" r="26" fill="#eb9152" ${T}/>
        <circle cx="-10" cy="-6" r="3.5" fill="${INK}"/>
        <rect x="-15" y="6" width="9" height="7" rx="1.5" fill="#fff" stroke="${INK}" stroke-width="2"/>
      </g></g>
    </svg>`;
  }

  // ---------- Theatre Door Poster ----------
  function posterHTML(play, info, leadProfile, coProfile) {
    const stars = (info && info.stars) || 0;
    const gold = stars === 3;
    const starText = stars ? '⭐'.repeat(stars) : '';
    const lead = castSVG(play.posterCast[0], leadProfile || null);
    const co = castSVG(play.posterCast[1], coProfile || null);
    const name = (info && info.starName) || (leadProfile && leadProfile.me && leadProfile.me.name) || '';
    return `<div class="door-poster${gold ? ' is-gold' : ''}" style="--pfrom:${play.poster.from};--pto:${play.poster.to}">
      <div class="dp-top">${play.icon} ${play.title.en}</div>
      <div class="dp-art">
        <div class="dp-char">${lead}</div>
        <div class="dp-char">${co}</div>
      </div>
      <div class="dp-foot">
        <span class="dp-star-name">${name ? `★ ${name}` : ''}</span>
        <span class="dp-stars">${starText}</span>
      </div>
    </div>`;
  }

  window.PuppetPlayArt = { castSVG, roleCostumeSpec, backdropSVG, propLayers, audienceSVG, posterHTML };
})();

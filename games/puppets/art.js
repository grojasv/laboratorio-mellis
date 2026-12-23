// Drawings for the Puppet Show: paper-bag puppet (with long swinging marionette legs),
// scene windows, school things, and interactive vector scenes for the extra topic packs.
(function () {
  const INK = '#3a3a5c';
  const line = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const thin = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

  const COLOURS = {
    red: '#ff5a5a', orange: '#ff9f1c', yellow: '#ffd23f', green: '#5ccf7a',
    blue: '#4aa3ff', purple: '#a86bea', pink: '#ff8cc6',
  };
  const shade = (hex, f) => {
    const n = parseInt((hex || '#4aa3ff').slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
    return `rgb(${c.join(',')})`;
  };

  // ---------- Puppet ----------
  // p = { colour, eyes, hair, extra, costume }, feel = happy|sad|angry|scared|dizzy|null
  // opts = { marionette?: boolean, roleCostume?: { back?, body?, head?, face? }, roleOverlay?: string }
  function puppetSVG(p, feel, opts) {
    const safe = p || {};
    const c = COLOURS[safe.colour] || COLOURS.blue;
    const dark = shade(c, 0.8);
    const shoe = shade(c, 0.56);
    const mar = !!(opts && opts.marionette);
    const rc = (opts && opts.roleCostume) || null;
    const roleOverlay = (opts && opts.roleOverlay) || '';

    // Long expressive swinging legs so walking & kicking are clearly visible even under costumes!
    const legCol = (rc && rc.legFill) || c;
    const shoeCol = (rc && rc.shoeFill) || shoe;
    const legs = mar ? `
      <g class="legs">
        <g class="leg-l" data-pivot="74,244">
          <rect x="64" y="242" width="20" height="58" rx="10" fill="${legCol}" ${line}/>
          ${rc ? '' : '<path d="M64 260 h20 M64 272 h20 M64 284 h20" stroke="#fff" stroke-width="3.5" opacity=".75"/>'}
          <ellipse cx="69" cy="304" rx="18" ry="11" fill="${shoeCol}" ${line}/>
          <ellipse cx="62" cy="300" rx="5.5" ry="2.8" fill="#fff" opacity=".48"/>
        </g>
        <g class="leg-r" data-pivot="126,244">
          <rect x="116" y="242" width="20" height="58" rx="10" fill="${legCol}" ${line}/>
          ${rc ? '' : '<path d="M116 260 h20 M116 272 h20 M116 284 h20" stroke="#fff" stroke-width="3.5" opacity=".75"/>'}
          <ellipse cx="131" cy="304" rx="18" ry="11" fill="${shoeCol}" ${line}/>
          <ellipse cx="136" cy="300" rx="5.5" ry="2.8" fill="#fff" opacity=".48"/>
        </g>
      </g>` : '';

    const armCol = (rc && rc.armFill) || c;
    const body = `
      <rect x="42" y="132" width="116" height="118" rx="10" fill="${(rc && rc.bodyFill) || dark}" ${line}/>
      ${rc && rc.body ? rc.body : '<path d="M62 140 v104 M138 140 v104" stroke="rgba(0,0,0,.12)" stroke-width="5"/>'}
      <g class="arm-l-wrap">
        <rect class="arm-l" x="24" y="150" width="26" height="62" rx="13" fill="${armCol}" ${line}/>
      </g>
      <g class="arm-r-wrap">
        <rect class="arm-r" x="150" y="150" width="26" height="62" rx="13" fill="${armCol}" ${line}/>
      </g>`;

    const cavity = `<rect class="cavity" x="58" y="112" width="84" height="4" rx="4" fill="#5a1a3a"/>`;
    const jaw = `<g class="jaw">
      <rect x="48" y="110" width="104" height="30" rx="14" fill="${c}" ${line}/>
      <rect class="face-flush" x="48" y="110" width="104" height="30" rx="14" fill="#ff3b4e"/>
      <ellipse cx="100" cy="114" rx="18" ry="5" fill="#ff7aa8" opacity=".0" class="tongue"/>
    </g>`;

    const head = `<rect x="34" y="26" width="132" height="92" rx="34" fill="${c}" ${line}/>
      <rect class="face-flush" x="34" y="26" width="132" height="92" rx="34" fill="#ff3b4e"/>
      <ellipse cx="62" cy="96" rx="9" ry="6" fill="#ff9ec7" opacity=".75"/>
      <ellipse cx="138" cy="96" rx="9" ry="6" fill="#ff9ec7" opacity=".75"/>`;

    const vb = mar ? '0 -28 200 352' : '0 -24 200 282';
    // When wearing a full role costume: her face & eyes stay, while hat/hair ornament/clothes are replaced by the role's full costume!
    return `<svg class="puppet${feel === 'scared' ? ' shiver' : ''}${mar ? ' is-marionette' : ''}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">
      ${rc && rc.back ? rc.back : (safe.hair === 'pigtails' ? hairSVG(safe.hair, c, 'back') : '')}
      ${legs}
      <g class="upper">
        ${body}${cavity}${jaw}
        ${rc && rc.hoodBack ? rc.hoodBack : ''}
        ${head}
        ${rc ? '' : `<g class="hair">${hairSVG(safe.hair, c, 'front')}</g>`}
        <g class="eyes">${eyesSVG(safe.eyes, feel)}</g>
        ${feelSVG(feel)}
        ${rc ? '' : `<g class="extra">${extraSVG(safe.extra)}</g>`}
        ${rc ? '' : `<g class="costume">${costumeSVG(safe.costume)}</g>`}
        ${rc && rc.head ? `<g class="role-head">${rc.head}</g>` : ''}
        ${rc && rc.face ? `<g class="role-face">${rc.face}</g>` : ''}
        ${roleOverlay ? `<g class="role-overlay">${roleOverlay}</g>` : ''}
      </g>
    </svg>`;
  }

  function eyesSVG(type, feel) {
    const L = 74, R = 126, Y = 66;
    if (feel === 'dizzy') {
      return [L, R].map((x) => `<circle cx="${x}" cy="${Y}" r="14" fill="#fff" ${line}/><path d="M${x} ${Y} m-2 0 a2 2 0 1 1 4 0 a4 4 0 1 1 -8 0 a6 6 0 1 1 12 0 a8 8 0 1 1 -16 0" fill="none" stroke="${INK}" stroke-width="2.5"/>`).join('');
    }
    if (feel === 'scared') {
      return [L, R].map((x) => `<circle cx="${x}" cy="${Y}" r="15" fill="#fff" ${line}/><circle cx="${x}" cy="${Y}" r="4" fill="${INK}"/>`).join('');
    }
    if (type === 'googly') {
      return [L, R].map((x, i) => `<circle cx="${x}" cy="${Y}" r="16" fill="#fff" ${line}/><circle cx="${x + (i ? -5 : 5)}" cy="${Y + 5}" r="7" fill="${INK}"/>`).join('');
    }
    if (type === 'sleepy') {
      return [L, R].map((x) => `<circle cx="${x}" cy="${Y}" r="12" fill="#fff" ${line}/><path d="M${x - 12} ${Y} q12 -14 24 0 z" fill="${INK}" opacity=".85"/><circle cx="${x}" cy="${Y + 4}" r="5" fill="${INK}"/>`).join('');
    }
    if (type === 'lashes') {
      return [L, R].map((x) => `<ellipse cx="${x}" cy="${Y}" rx="9" ry="12" fill="${INK}"/><circle cx="${x + 3}" cy="${Y - 4}" r="3" fill="#fff"/><path d="M${x - 9} ${Y - 10} l-6 -6 M${x} ${Y - 13} v-8 M${x + 9} ${Y - 10} l6 -6" ${line} stroke-width="3"/>`).join('');
    }
    return [L, R].map((x) => `<circle cx="${x}" cy="${Y}" r="12" fill="#fff" ${line}/><circle cx="${x + 2}" cy="${Y + 2}" r="6" fill="${INK}"/><circle cx="${x + 4}" cy="${Y - 1}" r="2" fill="#fff"/>`).join('');
  }

  function feelSVG(feel) {
    if (!feel) return '';
    if (feel === 'dizzy') return `<path d="M78 104 q5 -6 10 0 t10 0 t10 0 t10 0 t10 0" fill="none" ${line}/>`;
    const brows = {
      happy: 'M60 44 q14 -10 28 0 M112 44 q14 -10 28 0',
      sad: 'M60 46 l26 -8 M140 46 l-26 -8',
      angry: 'M60 38 l26 10 M140 38 l-26 10',
      scared: 'M58 38 q16 -14 32 0 M110 38 q16 -14 32 0',
    }[feel];
    const mouth = {
      happy: `<path d="M78 98 q22 22 44 0" fill="#5a1a3a" ${line}/>`,
      sad: `<path d="M80 108 q20 -16 40 0" fill="none" ${line}/>`,
      angry: `<rect x="80" y="96" width="40" height="12" rx="3" fill="#fff" ${line}/><path d="M90 96 v12 M100 96 v12 M110 96 v12" stroke="${INK}" stroke-width="2"/>`,
      scared: `<ellipse cx="100" cy="102" rx="9" ry="11" fill="#5a1a3a" ${line}/>`,
    }[feel];
    const extra = {
      happy: '',
      sad: `<path d="M126 80 q-6 10 0 14 q6 -4 0 -14 z" fill="#7ec8ff" stroke="${INK}" stroke-width="2"/>`,
      angry: `<path d="M44 20 q-6 -10 2 -16 M156 20 q6 -10 -2 -16" fill="none" stroke="#999" stroke-width="4" stroke-linecap="round"/><ellipse cx="62" cy="96" rx="11" ry="7" fill="#ff5a5a" opacity=".7"/><ellipse cx="138" cy="96" rx="11" ry="7" fill="#ff5a5a" opacity=".7"/>`,
      scared: `<path d="M150 46 q-6 10 0 14 q6 -4 0 -14 z" fill="#7ec8ff" stroke="${INK}" stroke-width="2"/>`,
    }[feel];
    return `<path d="${brows}" fill="none" ${line} stroke-width="5"/>${mouth}${extra}`;
  }

  function hairSVG(type, c, layer) {
    const hair = '#6b3f2a';
    if (type === 'spiky' && layer === 'front') {
      return `<path d="M44 40 l10 -26 l12 20 l12 -28 l12 26 l12 -30 l12 28 l12 -26 l10 24 l10 -18 l4 30 z" fill="${hair}" ${line}/>`;
    }
    if (type === 'curly' && layer === 'front') {
      return [52, 74, 96, 118, 140].map((x, i) => `<circle cx="${x + 4}" cy="${30 - (i % 2) * 6}" r="16" fill="#f2a541" ${line}/>`).join('');
    }
    if (type === 'tuft' && layer === 'front') {
      return `<path d="M100 28 q-6 -26 -22 -28 q14 8 10 28 M100 28 q4 -30 22 -32 q-14 10 -10 32" fill="#2ec4b6" ${line}/>`;
    }
    if (type === 'pigtails') {
      if (layer === 'back') return `<ellipse cx="28" cy="64" rx="18" ry="30" fill="${hair}" ${line}/><ellipse cx="172" cy="64" rx="18" ry="30" fill="${hair}" ${line}/>`;
      return `<path d="M40 52 q4 -36 60 -34 q56 -2 60 34 q-20 -16 -60 -14 q-40 -2 -60 14 z" fill="${hair}" ${line}/>`;
    }
    return '';
  }

  function costumeSVG(id) {
    const c = id && id !== 'none' && window.PuppetUnits && window.PuppetUnits.costume(id);
    return c ? c.svg : '';
  }

  function extraSVG(type) {
    if (type === 'bow') return `<g transform="translate(140 22) rotate(15)"><path d="M0 0 L-20 -13 L-20 13 Z M0 0 L20 -13 L20 13 Z" fill="#ff6fb5" ${line}/><circle r="6" fill="#ff6fb5" ${line}/></g>`;
    if (type === 'hat') return `<g transform="rotate(-6 100 20)"><rect x="62" y="-20" width="76" height="40" rx="6" fill="${INK}"/><rect x="62" y="8" width="76" height="8" fill="#ff5a5a"/><rect x="44" y="18" width="112" height="10" rx="5" fill="${INK}"/></g>`;
    if (type === 'glasses') return `<g fill="rgba(255,255,255,.25)" ${line}><circle cx="74" cy="66" r="19"/><circle cx="126" cy="66" r="19"/><path d="M93 64 h14" fill="none"/></g>`;
    if (type === 'crown') return `<path d="M64 24 l6 -32 l16 18 l14 -26 l14 26 l16 -18 l6 32 z" fill="#ffd23f" ${line}/><circle cx="100" cy="6" r="5" fill="#ff5a5a"/>`;
    return '';
  }

  // ---------- Scene windows ----------
  let winUid = 0;
  function windowSVG(kind) {
    const skies = {
      sunny: '#8fd3ff', windy: '#b9d7ea', rainy: '#8e9aaf', snowy: '#c9d6e3', hot: '#ffd79a', cold: '#bfe3ff',
      spring: '#bfe8ff', summer: '#7fd0ff', autumn: '#ffd8a8', winter: '#d9e4ee',
    };
    const ground = { snowy: '#ffffff', winter: '#ffffff', autumn: '#d9a066', hot: '#f4d35e', summer: '#f4e1a1', cold: '#e6f2ff' }[kind] || '#7bd389';
    let scene = '';
    const em = (x, y, s, e, cls) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle"${cls ? ` class="${cls}"` : ''}>${e}</text>`;
    switch (kind) {
      case 'sunny': scene = em(150, 52, 44, '☀️', 'spin-slow') + em(60, 112, 30, '🌳') + em(110, 118, 22, '🌼'); break;
      case 'windy': scene = em(60, 50, 30, '☁️', 'drift') + em(110, 100, 34, '🌬️') + em(160, 60, 26, '🪁', 'drift') + em(70, 92, 18, '🍃', 'blow') + em(40, 70, 16, '🍃', 'blow2') + em(30, 116, 32, '🌳', 'bend'); break;
      case 'rainy': scene = em(70, 44, 40, '🌧️') + em(150, 44, 40, '🌧️') + [30, 60, 90, 120, 150, 180].map((x, i) => `<path class="drop d${i % 3}" d="M${x} 60 v12" stroke="#2f6fd6" stroke-width="4" stroke-linecap="round"/>`).join('') + em(110, 118, 30, '☔'); break;
      case 'snowy': scene = em(100, 40, 34, '☁️') + [25, 55, 85, 115, 145, 175].map((x, i) => em(x, 60, 14, '❄️', 'flake f' + (i % 3))).join('') + em(150, 120, 38, '⛄'); break;
      case 'hot': scene = `<rect x="22" y="22" width="16" height="80" rx="8" fill="#fff" ${line} stroke-width="3"/><rect x="25" y="28" width="10" height="72" rx="5" fill="#ff3b3b"/><circle cx="30" cy="104" r="12" fill="#ff3b3b" ${line} stroke-width="3"/>` + em(110, 92, 50, '🥵') + em(170, 70, 30, '🍦', 'melt') + `<path d="M70 30 q8 -8 0 -16 M90 30 q8 -8 0 -16 M110 30 q8 -8 0 -16" fill="none" stroke="#ff7a00" stroke-width="3"/>`; break;
      case 'cold': scene = `<rect x="22" y="22" width="16" height="80" rx="8" fill="#fff" ${line} stroke-width="3"/><rect x="25" y="84" width="10" height="16" rx="5" fill="#3a86ff"/><circle cx="30" cy="104" r="12" fill="#3a86ff" ${line} stroke-width="3"/>` + em(110, 92, 50, '🥶', 'shiver') + em(165, 92, 34, '🧣') + `<path d="M60 22 l6 14 l6 -14 M140 22 l5 12 l5 -12" fill="#e0f4ff" stroke="#7ec8ff" stroke-width="2"/>`; break;
      case 'spring': scene = em(50, 116, 28, '🌷') + em(90, 118, 24, '🌸') + em(130, 116, 28, '🌷') + em(150, 50, 26, '🦋', 'drift') + em(60, 50, 26, '🐣'); break;
      case 'summer': scene = em(160, 46, 40, '☀️', 'spin-slow') + `<rect x="0" y="80" width="200" height="22" fill="#4aa3ff"/>` + em(60, 118, 30, '🏖️') + em(130, 118, 26, '🍉'); break;
      case 'autumn': scene = em(60, 100, 40, '🌳') + em(120, 50, 20, '🍂', 'fall f0') + em(150, 40, 20, '🍁', 'fall f1') + em(90, 40, 18, '🍂', 'fall f2') + em(160, 118, 22, '🍄') + em(130, 120, 18, '🌰'); break;
      case 'winter': scene = em(60, 118, 40, '⛄') + em(150, 116, 38, '🌲') + [30, 80, 120, 170].map((x, i) => em(x, 40, 14, '❄️', 'flake f' + (i % 3))).join(''); break;
    }
    const cid = 'win-clip-' + (++winUid);
    return `<svg class="window" viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg">
      <defs><clipPath id="${cid}"><rect x="8" y="8" width="184" height="124" rx="10"/></clipPath></defs>
      <g clip-path="url(#${cid})">
        <rect x="0" y="0" width="200" height="140" fill="${skies[kind]}"/>
        <rect x="0" y="104" width="200" height="40" fill="${ground}"/>
        ${scene}
      </g>
      <rect x="8" y="8" width="184" height="124" rx="10" fill="none" stroke="#8a4b1f" stroke-width="10"/>
      <path d="M100 8 v124 M8 70 h184" stroke="#8a4b1f" stroke-width="6"/>
    </svg>`;
  }

  // ---------- School things ----------
  const THINGS = {
    desk: `<svg viewBox="0 0 100 100"><rect x="10" y="30" width="80" height="12" rx="3" fill="#4aa3ff" ${line}/><path d="M18 42 v44 M82 42 v44 M30 42 v30 M70 42 v30" ${line} stroke="#3a3a5c"/></svg>`,
    jumper: `<svg viewBox="0 0 100 100"><path d="M32 16 q18 12 36 0 l18 8 l8 50 h-14 l-6 -36 v50 h-48 v-50 l-6 36 h-14 l8 -50 z" fill="#4aa3ff" ${line}/><rect x="6" y="72" width="14" height="8" rx="2" fill="#2f6fd6" ${line} stroke-width="3"/><rect x="80" y="72" width="14" height="8" rx="2" fill="#2f6fd6" ${line} stroke-width="3"/><rect x="26" y="80" width="48" height="8" rx="2" fill="#2f6fd6" ${line} stroke-width="3"/><path d="M40 17 q10 9 20 0" fill="none" ${line} stroke-width="3"/><path d="M38 40 h24 M38 52 h24" stroke="#fff" stroke-width="3" opacity=".6"/></svg>`,
    rubber: `<svg viewBox="0 0 100 100"><g transform="rotate(-18 50 50)"><rect x="18" y="36" width="64" height="30" rx="5" fill="#fff" ${line}/><rect x="48" y="36" width="34" height="30" rx="4" fill="#ff5a5a" ${line}/></g></svg>`,
    pencilcase: `<svg viewBox="0 0 100 100"><path d="M24 26 l6 -14 l4 14 M40 26 l8 -18 l4 18" fill="#ffd23f" ${line} stroke-width="3"/><rect x="10" y="26" width="80" height="52" rx="22" fill="#3a86ff" ${line}/><path d="M18 34 h64" stroke="#ffd23f" stroke-width="4" stroke-dasharray="4 4"/><circle cx="80" cy="34" r="4" fill="#ffd23f" ${line} stroke-width="2"/></svg>`,
  };
  const EMOJI_THINGS = { chair: '🪑', ruler: '📏', pencil: '✏️', pen: '🖊️', book: '📕', bag: '🎒' };
  function thingHTML(id) {
    return THINGS[id] || `<span class="thing-emoji">${EMOJI_THINGS[id]}</span>`;
  }

  function pencilsSVG(n) {
    const cols = ['#ff5a5a', '#ff9f1c', '#ffd23f', '#5ccf7a', '#4aa3ff', '#a86bea', '#ff8cc6'];
    let out = '';
    for (let i = 0; i < n; i++) {
      const g = Math.floor(i / 5), k = i % 5;
      const x = 14 + g * 48 + k * 8, col = cols[i % cols.length];
      out += `<g transform="translate(${x} 10)"><rect width="6" height="62" rx="2" fill="${col}" stroke="${INK}" stroke-width="1.5"/><path d="M0 62 l3 10 l3 -10 z" fill="#f2d1a0" stroke="${INK}" stroke-width="1.5"/></g>`;
    }
    return `<svg class="table" viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="196" height="96" rx="12" fill="#e9c88f" stroke="#8a4b1f" stroke-width="4"/>
      ${out}</svg>`;
  }

  // ---------- My House: Dollhouse interactive tap + Rooms + Drag Prepositions ----------
  function dollhouseSVG(mode) {
    // mode = 'rooms' (6 tappable rooms inside one drawn house!)
    return `<svg class="scene-art interactive-svg" viewBox="0 0 280 180" xmlns="http://www.w3.org/2000/svg">
      <rect width="280" height="180" rx="12" fill="#bfe8ff"/>
      <polygon points="10,44 106,6 202,44" fill="#e05245" ${thin}/>
      <!-- Upstairs left: Bedroom -->
      <g class="hot-zone" data-hit="bedroom" role="button" tabindex="0">
        <rect x="18" y="44" width="88" height="62" fill="#ffe6f2" ${thin}/>
        <rect x="26" y="82" width="66" height="18" rx="4" fill="#a86bea" ${thin}/>
        <rect x="26" y="72" width="12" height="28" rx="3" fill="#8a4b1f" ${thin}/>
        <rect x="38" y="76" width="18" height="8" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/>
        <circle cx="88" cy="58" r="7" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>
      </g>
      <!-- Upstairs right: Bathroom -->
      <g class="hot-zone" data-hit="bathroom" role="button" tabindex="0">
        <rect x="106" y="44" width="88" height="62" fill="#d6f5ff" ${thin}/>
        <path d="M118 82 h62 v10 a12 12 0 0 1 -12 12 h-38 a12 12 0 0 1 -12 -12 z" fill="#fff" ${thin}/>
        <path d="M168 54 q10 -4 10 12" fill="none" stroke="#6d7e9e" stroke-width="3"/>
        <circle cx="136" cy="76" r="6" fill="#eefaff" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="148" cy="74" r="7" fill="#eefaff" stroke="${INK}" stroke-width="1.8"/>
      </g>
      <!-- Downstairs left: Kitchen -->
      <g class="hot-zone" data-hit="kitchen" role="button" tabindex="0">
        <rect x="18" y="106" width="64" height="64" fill="#fff3cc" ${thin}/>
        <rect x="24" y="120" width="22" height="46" rx="3" fill="#e8f6ff" ${thin}/>
        <rect x="50" y="140" width="26" height="26" rx="3" fill="#ff9f1c" ${thin}/>
        <rect x="55" y="146" width="16" height="12" rx="2" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>
        <rect x="56" y="130" width="14" height="10" rx="2" fill="#ff5a5a" stroke="${INK}" stroke-width="2"/>
      </g>
      <!-- Downstairs middle: Hall -->
      <g class="hot-zone" data-hit="hall" role="button" tabindex="0">
        <rect x="82" y="106" width="44" height="64" fill="#ffe8d1" ${thin}/>
        <rect x="92" y="122" width="24" height="46" rx="4" fill="#b86b3a" ${thin}/>
        <circle cx="111" cy="146" r="2.6" fill="#ffd23f"/>
      </g>
      <!-- Downstairs right: Living room -->
      <g class="hot-zone" data-hit="living room" role="button" tabindex="0">
        <rect x="126" y="106" width="68" height="64" fill="#e9e1ff" ${thin}/>
        <rect x="134" y="140" width="50" height="22" rx="6" fill="#ff6f61" ${thin}/>
        <rect x="150" y="114" width="32" height="20" rx="3" fill="#3a3a5c"/>
        <rect x="154" y="117" width="24" height="14" rx="2" fill="#7ec8ff"/>
      </g>
      <!-- Right side outside: Garden -->
      <g class="hot-zone" data-hit="garden" role="button" tabindex="0">
        <rect x="194" y="44" width="80" height="126" fill="#bfe8ff" stroke="none"/>
        <rect x="194" y="134" width="80" height="36" fill="#63be62" stroke="${INK}" stroke-width="2.5"/>
        <rect x="228" y="96" width="12" height="42" fill="#8a522a" ${thin}/>
        <circle cx="234" cy="84" r="22" fill="#43b564" ${thin}/>
        <circle cx="212" cy="150" r="7" fill="#ff6fb5" stroke="${INK}" stroke-width="2"/>
        <circle cx="256" cy="148" r="7" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>
      </g>
      <rect x="2" y="2" width="276" height="176" rx="10" fill="none" stroke="${INK}" stroke-width="4"/>
    </svg>`;
  }

  function roomSVG(room) {
    const walls = { bedroom: '#ffe6f2', bathroom: '#d6f5ff', kitchen: '#fff3cc', 'living room': '#e9e1ff', garden: '#a7e2ff', hall: '#ffe8d1' };
    const floors = { bedroom: '#d6a470', bathroom: '#9bd3e6', kitchen: '#f0cfa0', 'living room': '#c99361', garden: '#67c873', hall: '#c58f5e' };
    let art = '';
    if (room === 'bedroom') {
      art = `<rect x="24" y="18" width="54" height="44" rx="6" fill="#bfe8ff" ${thin}/><path d="M51 18 v44 M24 40 h54" ${thin}/>
        <rect x="26" y="88" width="144" height="36" rx="8" fill="#ff8cc6" ${thin}/>
        <rect x="26" y="72" width="22" height="52" rx="5" fill="#a8643a" ${thin}/>
        <rect x="156" y="80" width="16" height="44" rx="5" fill="#a8643a" ${thin}/>
        <rect x="48" y="78" width="34" height="14" rx="6" fill="#fff" ${thin}/>
        <rect x="84" y="88" width="76" height="24" rx="6" fill="#a86bea" ${thin}/>
        <circle cx="152" cy="36" r="14" fill="#ffd23f" ${thin}/><path d="M152 50 v24" ${thin}/>`;
    } else if (room === 'bathroom') {
      art = `<rect x="34" y="16" width="56" height="40" rx="20" fill="#eefaff" ${thin}/>
        <path d="M112 24 q24 -8 24 22" fill="none" stroke="#8898aa" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="136" cy="48" rx="12" ry="5" fill="#8898aa" ${thin}/>
        <path d="M128 58 l-4 14 M136 58 v16 M144 58 l4 14" stroke="#4aa3ff" stroke-width="3" stroke-linecap="round"/>
        <path d="M30 82 h140 v20 a24 24 0 0 1 -24 24 h-92 a24 24 0 0 1 -24 -24 z" fill="#fff" ${thin}/>
        <circle cx="62" cy="76" r="10" fill="#e6f9ff" ${thin}/><circle cx="78" cy="72" r="12" fill="#e6f9ff" ${thin}/><circle cx="96" cy="76" r="9" fill="#e6f9ff" ${thin}/>`;
    } else if (room === 'kitchen') {
      art = `<rect x="18" y="20" width="46" height="106" rx="8" fill="#e8f6ff" ${thin}/><path d="M18 64 h46 M54 42 v14 M54 74 v18" ${thin}/>
        <rect x="74" y="66" width="108" height="60" rx="6" fill="#f7b267" ${thin}/>
        <rect x="82" y="76" width="46" height="40" rx="5" fill="#525272" ${thin}/><rect x="90" y="84" width="30" height="20" rx="3" fill="#ffd23f"/>
        <rect x="88" y="48" width="34" height="18" rx="4" fill="#ff5a5a" ${thin}/><path d="M98 44 q4 -10 0 -16 M110 44 q4 -10 0 -16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="154" cy="60" rx="16" ry="7" fill="#fff" ${thin}/><circle cx="154" cy="54" r="8" fill="#ff5a5a" ${thin}/>`;
    } else if (room === 'living room') {
      art = `<rect x="134" y="22" width="52" height="36" rx="6" fill="#3a3a5c" ${thin}/><rect x="140" y="27" width="40" height="26" rx="3" fill="#7ec8ff"/>
        <rect x="20" y="70" width="114" height="46" rx="14" fill="#ff6f61" ${thin}/>
        <rect x="14" y="84" width="20" height="36" rx="8" fill="#e05245" ${thin}/>
        <rect x="120" y="84" width="20" height="36" rx="8" fill="#e05245" ${thin}/>
        <rect x="36" y="76" width="36" height="24" rx="8" fill="#ff8f82" ${thin}/>
        <rect x="78" y="76" width="36" height="24" rx="8" fill="#ff8f82" ${thin}/>
        <ellipse cx="100" cy="126" rx="64" ry="10" fill="#ffd23f" ${thin}/>`;
    } else if (room === 'garden') {
      art = `<circle cx="164" cy="30" r="18" fill="#ffd23f" ${thin}/>
        <rect x="38" y="64" width="16" height="52" rx="4" fill="#8b5a2b" ${thin}/>
        <circle cx="46" cy="50" r="28" fill="#43b564" ${thin}/><circle cx="28" cy="58" r="18" fill="#5ccf7a" ${thin}/><circle cx="64" cy="58" r="18" fill="#5ccf7a" ${thin}/>
        <path d="M90 116 v-22 M122 118 v-24 M156 116 v-20" stroke="#2f8f46" stroke-width="4" stroke-linecap="round"/>
        <circle cx="90" cy="90" r="9" fill="#ff6fb5" ${thin}/><circle cx="122" cy="90" r="9" fill="#ffd23f" ${thin}/><circle cx="156" cy="92" r="9" fill="#a86bea" ${thin}/>`;
    } else {
      art = `<rect x="66" y="24" width="68" height="100" rx="8" fill="#c77d42" ${thin}/>
        <rect x="76" y="34" width="48" height="34" rx="4" fill="#a86432" ${thin}/>
        <circle cx="122" cy="80" r="5" fill="#ffd23f" ${thin}/>
        <rect x="150" y="54" width="6" height="68" rx="3" fill="#6b3f2a" ${thin}/>
        <path d="M140 66 l13 -12 l13 12" fill="none" ${thin}/><circle cx="140" cy="66" r="5" fill="#ff5a5a" ${thin}/>
        <ellipse cx="100" cy="128" rx="36" ry="8" fill="#5ccf7a" ${thin}/>`;
    }
    return `<svg class="scene-art" viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="140" rx="14" fill="${walls[room] || '#fff4e0'}"/>
      <rect y="102" width="200" height="38" fill="${floors[room] || '#d4a373'}"/>
      <line x1="0" y1="102" x2="200" y2="102" stroke="${INK}" stroke-width="3"/>
      ${art}
      <rect x="2" y="2" width="196" height="136" rx="12" fill="none" stroke="${INK}" stroke-width="4"/>
    </svg>`;
  }

  function subjectArt(subject, x, y) {
    if (subject === 'cat') {
      return `<g transform="translate(${x} ${y})">
        <path d="M-16 -12 l-4 -14 l14 6 M16 -12 l4 -14 l-14 6" fill="#ff9f1c" ${thin}/>
        <ellipse cx="0" cy="6" rx="18" ry="14" fill="#ff9f1c" ${thin}/>
        <circle cx="0" cy="-8" r="15" fill="#ff9f1c" ${thin}/>
        <circle cx="-5" cy="-10" r="2.6" fill="${INK}"/><circle cx="5" cy="-10" r="2.6" fill="${INK}"/>
        <polygon points="0,-6 -3,-2 3,-2" fill="#ff6fb5"/>
        <path d="M-20 -4 h10 M-20 -1 h10 M10 -4 h10 M10 -1 h10" stroke="${INK}" stroke-width="1.8"/>
      </g>`;
    }
    if (subject === 'ball') {
      return `<g transform="translate(${x} ${y})">
        <circle r="17" fill="#ff5a5a" ${thin}/>
        <path d="M-12 -12 q12 12 0 24 M12 -12 q-12 12 0 24" fill="none" stroke="#ffd23f" stroke-width="4"/>
        <circle r="17" fill="none" ${thin}/>
      </g>`;
    }
    return `<g transform="translate(${x} ${y})">
      <circle cx="-13" cy="-18" r="7" fill="#c78150" ${thin}/><circle cx="13" cy="-18" r="7" fill="#c78150" ${thin}/>
      <ellipse cx="0" cy="7" rx="15" ry="13" fill="#c78150" ${thin}/>
      <circle cx="0" cy="-8" r="14" fill="#d9925c" ${thin}/>
      <ellipse cx="0" cy="-4" rx="7" ry="5" fill="#ffebc4"/>
      <circle cx="-5" cy="-11" r="2.5" fill="${INK}"/><circle cx="5" cy="-11" r="2.5" fill="${INK}"/><circle cx="0" cy="-6" r="2.5" fill="${INK}"/>
    </g>`;
  }

  function prepositionSVG(prep, subject, furniture) {
    let furnBack = '', furnFront = '', sx = 100, sy = 76;
    if (furniture === 'box') {
      furnBack = `<rect x="52" y="64" width="96" height="58" rx="6" fill="#d99b52" ${line}/>
        <polygon points="52,64 68,48 132,48 148,64" fill="#b87c38" ${line}/>`;
      furnFront = `<rect x="52" y="72" width="96" height="50" rx="6" fill="#e6ab62" ${line}/>
        <path d="M52 72 l-16 -12 M148 72 l16 -12" ${line}/>`;
      if (prep === 'in') { sx = 100; sy = 64; }
      else if (prep === 'on') { furnFront = `<rect x="52" y="64" width="96" height="58" rx="6" fill="#e6ab62" ${line}/>`; furnBack = ''; sx = 100; sy = 44; }
      else { furnBack = `<rect x="52" y="34" width="96" height="52" rx="6" fill="#e6ab62" ${line}/>`; furnFront = ''; sx = 100; sy = 106; }
    } else if (furniture === 'table') {
      const tbl = `<rect x="34" y="62" width="132" height="14" rx="5" fill="#c77d42" ${line}/>
        <rect x="46" y="76" width="12" height="48" rx="3" fill="#a86432" ${line}/>
        <rect x="142" y="76" width="12" height="48" rx="3" fill="#a86432" ${line}/>`;
      if (prep === 'on') { furnBack = tbl; sx = 100; sy = 42; }
      else if (prep === 'in') {
        furnBack = tbl + `<rect x="64" y="42" width="72" height="22" rx="4" fill="#e6ab62" ${thin}/>`;
        furnFront = `<rect x="64" y="48" width="72" height="16" rx="3" fill="#f0bc75" ${thin}/>`;
        sx = 100; sy = 44;
      } else { furnFront = tbl; sx = 100; sy = 104; }
    } else if (furniture === 'bed') {
      const bed = `<rect x="30" y="70" width="140" height="26" rx="8" fill="#a86bea" ${line}/>
        <rect x="30" y="50" width="16" height="72" rx="5" fill="#9c5c32" ${line}/>
        <rect x="154" y="62" width="16" height="60" rx="5" fill="#9c5c32" ${line}/>
        <rect x="48" y="60" width="28" height="14" rx="6" fill="#fff" ${thin}/>`;
      if (prep === 'on') { furnBack = bed; sx = 110; sy = 50; }
      else if (prep === 'in') {
        furnBack = bed;
        furnFront = `<rect x="74" y="68" width="80" height="28" rx="8" fill="#ff8cc6" ${line}/>`;
        sx = 94; sy = 68;
      } else { furnFront = bed; sx = 100; sy = 108; }
    } else {
      const ch = `<rect x="64" y="34" width="14" height="88" rx="5" fill="#4aa3ff" ${line}/>
        <rect x="64" y="72" width="72" height="14" rx="5" fill="#4aa3ff" ${line}/>
        <rect x="122" y="86" width="14" height="36" rx="5" fill="#2f6fd6" ${line}/>`;
      if (prep === 'on') { furnBack = ch; sx = 104; sy = 52; }
      else if (prep === 'in') {
        furnBack = ch + `<rect x="82" y="48" width="44" height="26" rx="4" fill="#e6ab62" ${thin}/>`;
        furnFront = `<rect x="82" y="56" width="44" height="18" rx="3" fill="#f0bc75" ${thin}/>`;
        sx = 104; sy = 54;
      } else { furnFront = ch; sx = 102; sy = 106; }
    }
    return `<svg class="scene-art" viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="140" rx="14" fill="#fff5df"/>
      <rect y="114" width="200" height="26" fill="#d9b382"/>
      <line x1="0" y1="114" x2="200" y2="114" stroke="${INK}" stroke-width="3"/>
      ${furnBack}${subjectArt(subject, sx, sy)}${furnFront}
      <rect x="2" y="2" width="196" height="136" rx="12" fill="none" stroke="${INK}" stroke-width="4"/>
    </svg>`;
  }

  // Interactive DO scene: BIG bed + toy box + glowing landing pads (Item 6!)
  function dragPrepositionHTML(subject, placedPrep) {
    const spots = {
      on: { x: 108, y: 66 },
      under: { x: 108, y: 146 },
      in: { x: 232, y: 118 },
    };
    const subPos = placedPrep && spots[placedPrep] ? spots[placedPrep] : { x: 150, y: 28 };
    return `<div class="do-scene do-drag" data-subject="${subject}">
      <svg class="scene-art interactive-svg" viewBox="0 0 300 186" xmlns="http://www.w3.org/2000/svg">
        <rect width="300" height="186" rx="12" fill="#fff5df"/>
        <rect y="148" width="300" height="38" fill="#d9b382"/>
        <line x1="0" y1="148" x2="300" y2="148" stroke="${INK}" stroke-width="3.5"/>
        <!-- Big purple bed -->
        <rect x="26" y="96" width="154" height="30" rx="9" fill="#a86bea" ${line}/>
        <rect x="26" y="68" width="18" height="90" rx="5" fill="#9c5c32" ${line}/>
        <rect x="164" y="84" width="18" height="74" rx="5" fill="#9c5c32" ${line}/>
        <rect x="46" y="82" width="32" height="16" rx="6" fill="#fff" ${thin}/>
        <!-- Big toy box on right -->
        <rect x="196" y="106" width="84" height="54" rx="7" fill="#e6ab62" ${line}/>
        <polygon points="196,106 208,90 268,90 280,106" fill="#c98842" ${line}/>
        <!-- 3 clear, big landing pads (tap or drag into!) -->
        <g class="drop-zone hot-zone" data-hit="on" role="button" tabindex="0">
          <rect x="74" y="44" width="76" height="48" rx="14" fill="rgba(255,210,63,.35)" stroke="#d99a1e" stroke-width="3.5" stroke-dasharray="7 4"/>
          ${placedPrep ? '' : '<text x="112" y="74" font-size="20" text-anchor="middle" opacity=".55">⬇️</text>'}
        </g>
        <g class="drop-zone hot-zone" data-hit="under" role="button" tabindex="0">
          <rect x="66" y="128" width="84" height="44" rx="14" fill="rgba(74,163,255,.28)" stroke="#2f6fd6" stroke-width="3.5" stroke-dasharray="7 4"/>
          ${placedPrep ? '' : '<text x="108" y="156" font-size="20" text-anchor="middle" opacity=".55">⬇️</text>'}
        </g>
        <g class="drop-zone hot-zone" data-hit="in" role="button" tabindex="0">
          <rect x="200" y="80" width="76" height="54" rx="14" fill="rgba(92,207,122,.28)" stroke="#2f8f46" stroke-width="3.5" stroke-dasharray="7 4"/>
          ${placedPrep ? '' : '<text x="238" y="114" font-size="20" text-anchor="middle" opacity=".55">📦</text>'}
        </g>
        <g class="drag-item">${subjectArt(subject, subPos.x, subPos.y)}</g>
        <rect x="2" y="2" width="296" height="182" rx="10" fill="none" stroke="${INK}" stroke-width="4"/>
      </svg>
    </div>`;
  }

  // ---------- Animals & the Farm ----------
  function farmAnimalBody(animal) {
    const face = (ey, mx, my, nose) => `<circle cx="${mx - 12}" cy="${ey}" r="4.5" fill="${INK}"/><circle cx="${mx + 12}" cy="${ey}" r="4.5" fill="${INK}"/>
      <circle cx="${mx - 10.5}" cy="${ey - 1.5}" r="1.6" fill="#fff"/><circle cx="${mx + 13.5}" cy="${ey - 1.5}" r="1.6" fill="#fff"/>${nose || ''}`;
    switch (animal) {
      case 'cow':
        return `<ellipse cx="100" cy="86" rx="46" ry="30" fill="#fff" ${line}/>
          <circle cx="82" cy="80" r="12" fill="${INK}"/><circle cx="118" cy="92" r="10" fill="${INK}"/>
          <rect x="68" y="106" width="12" height="24" rx="4" fill="#fff" ${thin}/><rect x="120" y="106" width="12" height="24" rx="4" fill="#fff" ${thin}/>
          <path d="M72 34 q-14 -12 -6 -20 q8 4 14 14 M128 34 q14 -12 6 -20 q-8 4 -14 14" fill="#ffd23f" ${thin}/>
          <ellipse cx="66" cy="42" rx="14" ry="8" transform="rotate(-20 66 42)" fill="#fff" ${thin}/>
          <ellipse cx="134" cy="42" rx="14" ry="8" transform="rotate(20 134 42)" fill="#fff" ${thin}/>
          <circle cx="100" cy="52" r="28" fill="#fff" ${line}/>
          <ellipse cx="100" cy="64" rx="22" ry="13" fill="#ffb3c6" ${thin}/>
          <circle cx="92" cy="63" r="3" fill="${INK}"/><circle cx="108" cy="63" r="3" fill="${INK}"/>
          ${face(46, 100, 52)}`;
      case 'pig':
        return `<ellipse cx="100" cy="86" rx="44" ry="30" fill="#ff9ec7" ${line}/>
          <path d="M144 82 q14 -10 10 2 q-4 8 8 4" fill="none" stroke="#ff7aa8" stroke-width="4" stroke-linecap="round"/>
          <rect x="72" y="106" width="12" height="22" rx="5" fill="#ff9ec7" ${thin}/><rect x="116" y="106" width="12" height="22" rx="5" fill="#ff9ec7" ${thin}/>
          <path d="M72 36 l-8 -20 l22 10 M128 36 l8 -20 l-22 10" fill="#ff7aa8" ${thin}/>
          <circle cx="100" cy="54" r="28" fill="#ff9ec7" ${line}/>
          <ellipse cx="100" cy="62" rx="16" ry="11" fill="#ff6fb5" ${thin}/>
          <circle cx="94" cy="62" r="3" fill="${INK}"/><circle cx="106" cy="62" r="3" fill="${INK}"/>
          ${face(46, 100, 54)}`;
      case 'sheep':
        return `<rect x="74" y="102" width="10" height="26" rx="4" fill="${INK}"/><rect x="116" y="102" width="10" height="26" rx="4" fill="${INK}"/>
          ${[[74,74],[100,66],[126,74],[66,92],[100,96],[134,92],[84,88],[116,88]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#fffaf0" ${thin}/>`).join('')}
          <ellipse cx="70" cy="48" rx="14" ry="7" transform="rotate(-25 70 48)" fill="#525272" ${thin}/>
          <ellipse cx="130" cy="48" rx="14" ry="7" transform="rotate(25 130 48)" fill="#525272" ${thin}/>
          <circle cx="100" cy="54" r="22" fill="#525272" ${line}/>
          <circle cx="92" cy="34" r="10" fill="#fffaf0" ${thin}/><circle cx="108" cy="34" r="10" fill="#fffaf0" ${thin}/><circle cx="100" cy="31" r="11" fill="#fffaf0" ${thin}/>
          <circle cx="91" cy="54" r="4" fill="#fff"/><circle cx="109" cy="54" r="4" fill="#fff"/>
          <circle cx="91" cy="54" r="2" fill="${INK}"/><circle cx="109" cy="54" r="2" fill="${INK}"/>
          <path d="M94 64 q6 5 12 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`;
      case 'hen':
        return `<path d="M88 106 v20 M112 106 v20" stroke="#ff9f1c" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="100" cy="84" rx="38" ry="28" fill="#fff3d6" ${line}/>
          <path d="M132 72 l18 -14 l-6 20 l16 -2 l-22 14" fill="#f0b86e" ${thin}/>
          <path d="M92 30 q-4 -14 6 -10 q6 -12 12 0 q10 -4 6 10 z" fill="#ff5a5a" ${thin}/>
          <circle cx="88" cy="52" r="22" fill="#fff3d6" ${line}/>
          <polygon points="68,54 52,60 68,66" fill="#ff9f1c" ${thin}/>
          <circle cx="84" cy="48" r="4" fill="${INK}"/><circle cx="85.5" cy="46.5" r="1.5" fill="#fff"/>
          <ellipse cx="106" cy="86" rx="18" ry="12" fill="#f7d794" ${thin}/>`;
      case 'duck':
        return `<path d="M86 108 v18 l-10 4 M112 108 v18 l10 4" fill="none" stroke="#ff9f1c" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="104" cy="86" rx="38" ry="26" fill="#ffd23f" ${line}/>
          <circle cx="84" cy="50" r="22" fill="#ffd23f" ${line}/>
          <ellipse cx="60" cy="56" rx="16" ry="7" fill="#ff9f1c" ${thin}/>
          <circle cx="80" cy="46" r="4.5" fill="${INK}"/><circle cx="81.5" cy="44.5" r="1.6" fill="#fff"/>
          <ellipse cx="110" cy="86" rx="18" ry="11" fill="#f5bd2a" ${thin}/>`;
      case 'horse':
        return `<rect x="70" y="102" width="12" height="28" rx="4" fill="#9c5c32" ${thin}/><rect x="118" y="102" width="12" height="28" rx="4" fill="#9c5c32" ${thin}/>
          <ellipse cx="102" cy="88" rx="42" ry="26" fill="#b86b3a" ${line}/>
          <path d="M76 34 q-14 14 -6 34" fill="none" stroke="#5a3018" stroke-width="10" stroke-linecap="round"/>
          <path d="M78 30 l-6 -18 l14 10 M116 30 l6 -18 l-14 10" fill="#b86b3a" ${thin}/>
          <rect x="74" y="28" width="48" height="52" rx="22" fill="#b86b3a" ${line}/>
          <ellipse cx="98" cy="64" rx="20" ry="14" fill="#e6b083" ${thin}/>
          <circle cx="91" cy="63" r="3" fill="${INK}"/><circle cx="105" cy="63" r="3" fill="${INK}"/>
          ${face(45, 98, 52)}`;
      case 'goat':
        return `<rect x="74" y="102" width="10" height="26" rx="4" fill="#d9cbb8" ${thin}/><rect x="116" y="102" width="10" height="26" rx="4" fill="#d9cbb8" ${thin}/>
          <ellipse cx="100" cy="86" rx="38" ry="26" fill="#f2eadc" ${line}/>
          <path d="M84 32 q-8 -18 4 -22 M116 32 q8 -18 -4 -22" fill="none" stroke="#8a7a68" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="70" cy="48" rx="14" ry="6" transform="rotate(-20 70 48)" fill="#d9cbb8" ${thin}/>
          <ellipse cx="130" cy="48" rx="14" ry="6" transform="rotate(20 130 48)" fill="#d9cbb8" ${thin}/>
          <circle cx="100" cy="52" r="24" fill="#f2eadc" ${line}/>
          <path d="M92 74 l8 14 l8 -14 z" fill="#b5a592" ${thin}/>
          ${face(48, 100, 52, '<path d="M94 62 q6 5 12 0" fill="none" stroke="#3a3a5c" stroke-width="2.5" stroke-linecap="round"/>')}`;
      case 'dog':
        return `<rect x="74" y="104" width="12" height="24" rx="5" fill="#d9925c" ${thin}/><rect x="114" y="104" width="12" height="24" rx="5" fill="#d9925c" ${thin}/>
          <ellipse cx="100" cy="88" rx="38" ry="26" fill="#d9925c" ${line}/>
          <ellipse cx="66" cy="56" rx="12" ry="22" transform="rotate(14 66 56)" fill="#8b522a" ${thin}/>
          <ellipse cx="134" cy="56" rx="12" ry="22" transform="rotate(-14 134 56)" fill="#8b522a" ${thin}/>
          <circle cx="100" cy="52" r="26" fill="#d9925c" ${line}/>
          <ellipse cx="100" cy="60" rx="16" ry="11" fill="#ffe6c7"/>
          <ellipse cx="100" cy="56" rx="7" ry="5" fill="${INK}"/>
          <path d="M94 64 q6 6 12 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
          <ellipse cx="100" cy="70" rx="5" ry="6" fill="#ff7aa8"/>
          ${face(44, 100, 52)}`;
      default:
        return `<path d="M134 94 q24 -6 20 -28" fill="none" stroke="#ff9f1c" stroke-width="9" stroke-linecap="round"/>
          <ellipse cx="100" cy="90" rx="34" ry="24" fill="#ff9f1c" ${line}/>
          <path d="M76 38 l-6 -22 l20 12 M124 38 l6 -22 l-20 12" fill="#ff9f1c" ${thin}/>
          <circle cx="100" cy="54" r="26" fill="#ff9f1c" ${line}/>
          <polygon points="100,58 95,63 105,63" fill="#ff6fb5"/>
          <path d="M62 56 h16 M62 62 h16 M122 56 h16 M122 62 h16" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
          ${face(48, 100, 54)}`;
    }
  }

  function farmAnimalSVG(animal) {
    return `<svg class="scene-art" viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="140" rx="14" fill="#bfe8ff"/>
      <rect y="96" width="200" height="44" fill="#7bd389"/>
      <circle cx="170" cy="24" r="14" fill="#ffd23f"/>
      ${farmAnimalBody(animal)}
      <rect x="2" y="2" width="196" height="136" rx="12" fill="none" stroke="${INK}" stroke-width="4"/>
    </svg>`;
  }

  // Interactive Farmyard DO scene: 4 BIG drawn farm animals in a clean 2x2 grid — zero overlap (Item 6!)
  function farmyardTapSVG(list) {
    const spots = [[78, 66], [222, 66], [78, 152], [222, 152]];
    const items = list.slice(0, 4).map((an, i) => {
      const [x, y] = spots[i];
      return `<g class="hot-zone" data-hit="${an}" role="button" tabindex="0" transform="translate(${x - 62} ${y - 48}) scale(0.62)">
        <rect x="20" y="6" width="160" height="132" rx="22" fill="rgba(255,255,255,.01)"/>
        ${farmAnimalBody(an)}
      </g>`;
    }).join('');
    return `<svg class="scene-art interactive-svg" viewBox="0 0 300 206" xmlns="http://www.w3.org/2000/svg">
      <rect width="300" height="206" rx="12" fill="#bfe8ff"/>
      <circle cx="272" cy="24" r="15" fill="#ffd23f"/>
      <rect y="52" width="300" height="154" fill="#7bd389"/>
      <path d="M8 56 H292 M30 44 V60 M90 44 V60 M150 44 V60 M210 44 V60 M270 44 V60" stroke="#9c5c32" stroke-width="4" stroke-linecap="round"/>
      ${items}
      <rect x="2" y="2" width="296" height="202" rx="10" fill="none" stroke="${INK}" stroke-width="4"/>
    </svg>`;
  }

  // Clue scene that draws what is actually said (milk, wool, eggs, pond...) — never a random tractor!
  function farmClueSVG(animal) {
    let art = '';
    if (animal === 'cow') {
      art = `<rect x="76" y="42" width="48" height="74" rx="12" fill="#fff" ${line}/><rect x="84" y="26" width="32" height="18" rx="5" fill="#4aa3ff" ${thin}/><rect x="84" y="64" width="32" height="28" rx="6" fill="#bfe8ff"/>`;
    } else if (animal === 'sheep') {
      art = `${[[74,72],[100,60],[126,72],[84,88],[116,88],[100,90]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="22" fill="#fffaf0" ${thin}/>`).join('')}`;
    } else if (animal === 'duck') {
      art = `<ellipse cx="100" cy="96" rx="68" ry="24" fill="#4aa3ff" ${thin}/><path d="M56 96 q14 -8 28 0 t28 0 t28 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
    } else if (animal === 'pig') {
      art = `<ellipse cx="100" cy="100" rx="64" ry="22" fill="#a8643a" ${thin}/><path d="M78 64 q22 -24 34 0 q12 16 24 -8" fill="none" stroke="#ff7aa8" stroke-width="8" stroke-linecap="round"/>`;
    } else if (animal === 'hen') {
      art = `<ellipse cx="100" cy="100" rx="56" ry="20" fill="#d99b52" ${thin}/><ellipse cx="82" cy="84" rx="14" ry="18" fill="#fff6e0" ${thin}/><ellipse cx="106" cy="82" rx="14" ry="18" fill="#fff6e0" ${thin}/><ellipse cx="122" cy="88" rx="13" ry="16" fill="#fff6e0" ${thin}/>`;
    } else if (animal === 'horse') {
      art = `<path d="M62 96 A38 42 0 1 1 138 96" fill="none" stroke="#f2a541" stroke-width="14" stroke-linecap="round"/><path d="M62 96 A38 42 0 1 1 138 96" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="1 16" stroke-linecap="round"/>`;
    } else {
      art = `<ellipse cx="100" cy="98" rx="44" ry="16" fill="#ff8cc6" ${thin}/><ellipse cx="100" cy="94" rx="34" ry="10" fill="#fff"/><path d="M44 64 h34 M44 74 h34 M122 64 h34 M122 74 h34" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    return `<svg class="scene-art" viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="140" rx="14" fill="#fff7e6"/>
      ${art}
      <rect x="2" y="2" width="196" height="136" rx="12" fill="none" stroke="${INK}" stroke-width="4"/>
    </svg>`;
  }

  function farmMeadowSVG(emoji, n) {
    let items = '';
    const cols = Math.min(n, 6);
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / 6), c = i % 6;
      const countInRow = r === 0 ? cols : n - 6;
      const step = 168 / Math.max(countInRow, 1);
      const x = 16 + step * (c + 0.5);
      const y = n <= 6 ? 92 : (r === 0 ? 74 : 114);
      items += `<text x="${x.toFixed(1)}" y="${y}" font-size="${n > 8 ? 26 : 30}" text-anchor="middle">${emoji}</text>`;
    }
    return `<svg class="scene-art" viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="140" rx="14" fill="#bfe8ff"/>
      <circle cx="170" cy="24" r="14" fill="#ffd23f"/>
      <rect y="48" width="200" height="92" fill="#7bd389"/>
      <path d="M8 52 h184 M20 42 v14 M60 42 v14 M100 42 v14 M140 42 v14 M180 42 v14" stroke="#9c5c32" stroke-width="4" stroke-linecap="round"/>
      ${items}
      <rect x="2" y="2" width="196" height="136" rx="12" fill="none" stroke="${INK}" stroke-width="4"/>
    </svg>`;
  }

  // ---------- My Body: HER OWN BIG PUPPET on strings with tappable body parts (Item 6!) ----------
  function touchPuppetSVG(puppet, feel) {
    const safe = puppet || { colour: 'pink', eyes: 'round', hair: 'none', extra: 'none' };
    const c = COLOURS[safe.colour] || COLOURS.pink;
    const inner = puppetSVG(safe, feel || null, { marionette: true }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    return `<svg class="scene-art interactive-svg touch-puppet-svg" viewBox="0 0 260 280" xmlns="http://www.w3.org/2000/svg">
      <rect width="260" height="280" rx="14" fill="#4b1a34"/>
      <rect y="226" width="260" height="54" fill="#a66232"/>
      <line x1="0" y1="226" x2="260" y2="226" stroke="#ffd23f" stroke-width="3.5"/>
      <!-- Wooden control bar & crisp strings -->
      <line x1="78" y1="12" x2="182" y2="12" stroke="#8a4b1f" stroke-width="7" stroke-linecap="round"/>
      <line x1="78" y1="12" x2="182" y2="12" stroke="#d99b52" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="130" cy="12" r="4.5" fill="#ffd23f" stroke="${INK}" stroke-width="1.6"/>
      <line x1="130" y1="15" x2="130" y2="48" stroke="rgba(255,246,220,.88)" stroke-width="1.8"/>
      <line x1="84" y1="14" x2="72" y2="152" stroke="rgba(255,246,220,.65)" stroke-width="1.6"/>
      <line x1="176" y1="14" x2="188" y2="152" stroke="rgba(255,246,220,.65)" stroke-width="1.6"/>
      <!-- HER puppet, big, hanging right in the centre! -->
      <g class="touch-her-puppet" transform="translate(52 44) scale(0.78)">
        ${inner}
        <!-- Cute visible ears sticking out beside her head so ears are unmistakable even with pigtails! -->
        <g class="hot-zone tp-ears" data-hit="ears" role="button" tabindex="0">
          <circle cx="18" cy="70" r="18" fill="${c}" ${line}/><circle cx="18" cy="70" r="8" fill="#ff9ec7"/>
          <circle cx="182" cy="70" r="18" fill="${c}" ${line}/><circle cx="182" cy="70" r="8" fill="#ff9ec7"/>
        </g>
        <!-- Cute button nose right on her face so nose is clear to tap/honk! -->
        <g class="hot-zone tp-nose" data-hit="nose" role="button" tabindex="0">
          <circle cx="100" cy="86" r="12" fill="#ff8cc6" ${thin}/>
        </g>
        <!-- Generous transparent hit targets for every body part (each >= 48px on screen!) -->
        <g class="hot-zone tp-head" data-hit="head" role="button" tabindex="0">
          <rect x="34" y="-12" width="132" height="52" rx="18" fill="rgba(255,255,255,.01)"/>
        </g>
        <g class="hot-zone tp-eyes" data-hit="eyes" role="button" tabindex="0">
          <rect x="44" y="42" width="112" height="38" rx="14" fill="rgba(255,255,255,.01)"/>
        </g>
        <g class="hot-zone tp-mouth" data-hit="mouth" role="button" tabindex="0">
          <rect x="48" y="100" width="104" height="42" rx="14" fill="rgba(255,255,255,.01)"/>
        </g>
        <g class="hot-zone tp-hands" data-hit="hands" role="button" tabindex="0">
          <rect x="8" y="144" width="52" height="82" rx="18" fill="rgba(255,255,255,.01)"/>
          <rect x="140" y="144" width="52" height="82" rx="18" fill="rgba(255,255,255,.01)"/>
        </g>
        <g class="hot-zone tp-feet" data-hit="feet" role="button" tabindex="0">
          <rect x="42" y="236" width="116" height="84" rx="18" fill="rgba(255,255,255,.01)"/>
        </g>
      </g>
      <rect x="2" y="2" width="256" height="276" rx="12" fill="none" stroke="${INK}" stroke-width="4"/>
    </svg>`;
  }

  function senseActionSVG(part) {
    let art = '';
    if (part === 'eyes') {
      art = `<path d="M36 96 Q68 82 100 96 Q132 82 164 96 V40 Q132 26 100 40 Q68 26 36 40 Z" fill="#fff3c9" ${line}/><line x1="100" y1="40" x2="100" y2="96" ${thin}/><circle cx="132" cy="64" r="14" fill="#ff8cc6" ${thin}/>`;
    } else if (part === 'ears') {
      art = `<ellipse cx="90" cy="84" rx="34" ry="26" fill="#ff5a5a" ${line}/><ellipse cx="90" cy="64" rx="34" ry="12" fill="#fff3d6" ${thin}/><path d="M138 56 q14 14 0 28 M152 46 q20 24 0 48" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>`;
    } else if (part === 'nose') {
      art = `<path d="M100 124 V74" stroke="#43b564" stroke-width="7" stroke-linecap="round"/>${[[100,48],[118,62],[112,82],[88,82],[82,62]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="14" fill="#ff6fb5" ${thin}/>`).join('')}<circle cx="100" cy="68" r="11" fill="#ffd23f" ${thin}/><path d="M134 42 q10 -12 0 -22 M148 54 q10 -12 0 -22" fill="none" stroke="#a86bea" stroke-width="3.5" stroke-linecap="round"/>`;
    } else if (part === 'mouth') {
      art = `<text x="64" y="84" font-size="44">🎵</text><text x="114" y="64" font-size="36">🎶</text><text x="130" y="106" font-size="34">🎤</text>`;
    } else if (part === 'hands') {
      art = `<text x="100" y="92" font-size="58" text-anchor="middle">👏</text><path d="M50 38 l12 10 M150 38 l-12 10 M100 24 v14" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>`;
    } else {
      art = `<path d="M44 104 Q100 12 156 104" fill="none" stroke="#ff6fb5" stroke-width="5" stroke-dasharray="8 6"/><ellipse cx="100" cy="112" rx="46" ry="10" fill="#7bd389" ${thin}/><text x="100" y="88" font-size="44" text-anchor="middle">🤸</text>`;
    }
    return `<svg class="scene-art" viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="140" rx="14" fill="#f5f0ff"/>
      ${art}
      <rect x="2" y="2" width="196" height="136" rx="12" fill="none" stroke="${INK}" stroke-width="4"/>
    </svg>`;
  }

  function sillyBodySVG(puppet, part, count) {
    const c = COLOURS[(puppet && puppet.colour) || 'green'] || COLOURS.green;
    const dark = shade(c, 0.8);
    let eyes = `<circle cx="82" cy="56" r="10" fill="#fff" ${thin}/><circle cx="83" cy="56" r="4.5" fill="${INK}"/>
      <circle cx="118" cy="56" r="10" fill="#fff" ${thin}/><circle cx="119" cy="56" r="4.5" fill="${INK}"/>`;
    let arms = `<rect x="44" y="88" width="16" height="32" rx="8" fill="${c}" ${thin}/><rect x="140" y="88" width="16" height="32" rx="8" fill="${c}" ${thin}/>`;
    let ears = '';
    let feet = `<ellipse cx="82" cy="128" rx="14" ry="8" fill="${dark}" ${thin}/><ellipse cx="118" cy="128" rx="14" ry="8" fill="${dark}" ${thin}/>`;
    if (part === 'eyes') {
      const xs = count === 1 ? [100] : count === 3 ? [72, 100, 128] : count === 4 ? [66, 89, 111, 134] : [82, 118];
      eyes = xs.map((x) => `<circle cx="${x}" cy="56" r="10" fill="#fff" ${thin}/><circle cx="${x}" cy="56" r="4.5" fill="${INK}"/>`).join('');
    } else if (part === 'arms') {
      const ys = count === 4 ? [82, 104] : count === 6 ? [76, 94, 112] : [88];
      arms = ys.map((y) => `<rect x="42" y="${y}" width="18" height="14" rx="7" fill="${c}" ${thin}/><rect x="140" y="${y}" width="18" height="14" rx="7" fill="${c}" ${thin}/>`).join('');
    } else if (part === 'ears') {
      const ys = count === 4 ? [40, 62] : count === 6 ? [30, 50, 70] : [52];
      ears = ys.map((y) => `<ellipse cx="52" cy="${y}" rx="12" ry="9" fill="#ffd23f" ${thin}/><ellipse cx="148" cy="${y}" rx="12" ry="9" fill="#ffd23f" ${thin}/>`).join('');
    } else if (part === 'feet') {
      const xs = count === 3 ? [72, 100, 128] : count === 4 ? [62, 87, 113, 138] : [82, 118];
      feet = xs.map((x) => `<ellipse cx="${x}" cy="128" rx="11" ry="8" fill="#ffd23f" ${thin}/>`).join('');
    }
    return `<svg class="scene-art" viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="140" rx="14" fill="#fff2fb"/>
      ${ears}${feet}${arms}
      <rect x="62" y="80" width="76" height="46" rx="12" fill="${dark}" ${line}/>
      <rect x="58" y="24" width="84" height="60" rx="24" fill="${c}" ${line}/>
      ${eyes}
      <path d="M86 70 q14 12 28 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="2" y="2" width="196" height="136" rx="12" fill="none" stroke="${INK}" stroke-width="4"/>
    </svg>`;
  }

  // ---------- Toys & Colours ----------
  function toySVG(toy, colName) {
    const c = colName === 'white' ? '#f5f6fa' : (COLOURS[colName] || '#4aa3ff');
    const d = colName === 'white' ? '#e3e6f0' : shade(c, 0.78);
    let body = '';
    switch (toy) {
      case 'ball':
        body = `<circle cx="50" cy="50" r="36" fill="${c}" ${line}/>
          <path d="M24 26 q26 24 0 48 M76 26 q-26 24 0 48" fill="none" stroke="#fff" stroke-width="6" opacity=".8"/>
          <circle cx="50" cy="50" r="36" fill="none" ${line}/>`;
        break;
      case 'teddy':
        body = `<circle cx="28" cy="24" r="11" fill="${c}" ${line}/><circle cx="72" cy="24" r="11" fill="${c}" ${line}/>
          <ellipse cx="50" cy="70" rx="24" ry="22" fill="${d}" ${line}/>
          <circle cx="26" cy="64" r="10" fill="${c}" ${line}/><circle cx="74" cy="64" r="10" fill="${c}" ${line}/>
          <circle cx="50" cy="38" r="22" fill="${c}" ${line}/>
          <ellipse cx="50" cy="44" rx="10" ry="7" fill="#fff3d6"/>
          <circle cx="42" cy="34" r="3.5" fill="${INK}"/><circle cx="58" cy="34" r="3.5" fill="${INK}"/><circle cx="50" cy="42" r="3.5" fill="${INK}"/>`;
        break;
      case 'train':
        body = `<rect x="14" y="42" width="54" height="32" rx="6" fill="${c}" ${line}/>
          <rect x="54" y="22" width="32" height="52" rx="6" fill="${d}" ${line}/>
          <rect x="62" y="30" width="16" height="16" rx="3" fill="#e8f6ff" ${thin}/>
          <rect x="24" y="24" width="12" height="18" rx="3" fill="${INK}"/>
          <circle cx="28" cy="78" r="11" fill="#ffd23f" ${line}/><circle cx="68" cy="78" r="11" fill="#ffd23f" ${line}/>`;
        break;
      case 'kite':
        body = `<path d="M50 78 q18 8 4 16" fill="none" stroke="${INK}" stroke-width="3.5"/>
          <polygon points="50,10 86,44 50,80 14,44" fill="${c}" ${line}/>
          <path d="M50 10 v70 M14 44 h72" stroke="#fff" stroke-width="3.5"/>
          <polygon points="50,10 86,44 50,80 14,44" fill="none" ${line}/>`;
        break;
      case 'robot':
        body = `<line x1="50" y1="8" x2="50" y2="22" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="8" r="5" fill="#ffd23f" ${thin}/>
          <rect x="26" y="22" width="48" height="32" rx="8" fill="${c}" ${line}/>
          <circle cx="40" cy="38" r="6" fill="#fff" ${thin}/><circle cx="60" cy="38" r="6" fill="#fff" ${thin}/>
          <circle cx="40" cy="38" r="2.5" fill="${INK}"/><circle cx="60" cy="38" r="2.5" fill="${INK}"/>
          <rect x="22" y="58" width="56" height="32" rx="8" fill="${d}" ${line}/>
          <rect x="36" y="68" width="28" height="12" rx="4" fill="#ffd23f" ${thin}/>`;
        break;
      case 'bike':
        body = `<circle cx="24" cy="70" r="17" fill="none" stroke="${INK}" stroke-width="5"/>
          <circle cx="76" cy="70" r="17" fill="none" stroke="${INK}" stroke-width="5"/>
          <path d="M24 70 L46 42 H66 L76 70 M46 42 L52 70 H24 M62 28 H74 M38 34 H52" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
        break;
      case 'doll':
        body = `<circle cx="50" cy="32" r="20" fill="#ffd9b8" ${line}/>
          <path d="M30 30 q6 -20 20 -18 q14 -2 20 18 q-12 -8 -20 -8 q-8 0 -20 8 z" fill="#6b3f2a" ${thin}/>
          <circle cx="43" cy="32" r="3" fill="${INK}"/><circle cx="57" cy="32" r="3" fill="${INK}"/>
          <path d="M44 40 q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
          <polygon points="50,50 76,88 24,88" fill="${c}" ${line}/>`;
        break;
      case 'scooter':
        body = `<circle cx="24" cy="78" r="10" fill="#ffd23f" ${line}/><circle cx="76" cy="78" r="10" fill="#ffd23f" ${line}/>
          <path d="M24 74 H72 L64 20 H50 M64 20 H78" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M24 74 H72 L64 20 H50 M64 20 H78" fill="none" stroke="${c}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="20" y="68" width="52" height="10" rx="5" fill="${c}" ${thin}/>`;
        break;
      default:
        body = `<rect x="16" y="54" width="68" height="32" rx="6" fill="${c}" ${line}/>
          <rect x="24" y="44" width="16" height="10" rx="3" fill="${c}" ${thin}/><rect x="60" y="44" width="16" height="10" rx="3" fill="${c}" ${thin}/>
          <rect x="30" y="20" width="40" height="24" rx="5" fill="${d}" ${line}/>
          <rect x="42" y="12" width="16" height="8" rx="2" fill="${d}" ${thin}/>`;
        break;
    }
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }

  function toyShelfSVG(toy, col, count) {
    let items = '';
    const step = 180 / count;
    for (let i = 0; i < count; i++) {
      const x = 10 + step * i + (step - 38) / 2;
      items += `<g transform="translate(${x.toFixed(1)} 44) scale(0.38)">${toySVG(toy, col).replace(/<\/?svg[^>]*>/g, '')}</g>`;
    }
    return `<svg class="scene-art" viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="120" rx="14" fill="#fff5df"/>
      <rect x="12" y="84" width="176" height="12" rx="5" fill="#c77d42" ${thin}/>
      ${items}
      <rect x="2" y="2" width="196" height="116" rx="12" fill="none" stroke="${INK}" stroke-width="4"/>
    </svg>`;
  }

  window.PuppetArt = {
    COLOURS, shade, puppetSVG, windowSVG, thingHTML, pencilsSVG,
    dollhouseSVG, roomSVG, prepositionSVG, dragPrepositionHTML,
    farmAnimalSVG, farmyardTapSVG, farmClueSVG, farmMeadowSVG,
    touchPuppetSVG, senseActionSVG, sillyBodySVG,
    toySVG, toyShelfSVG,
  };
})();

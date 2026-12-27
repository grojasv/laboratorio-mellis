// Rich Mallorcan village scenes (12 unmistakable months, 6 progressive build stages,
// full-screen day & night feast finales), costumed Full host, 7-carriage week train illustrations,
// real frog SVG, 12-month Wheel of the Year, and 4-season Wheel.
// All animations use CSS transforms/opacity on inner <g> wrappers (no SMIL).
(function () {
  const D = window.CAL_DATA;
  const INK = '#3a3a5c';
  const S = `stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  let uid = 0;

  // ---------- Monthly costumes for Full (sits on top/side, never covers <g class="eyes">) ----------
  function fullCostume(m) {
    switch (m) {
      case 0: // Jan: Three Kings crown
        return `<path d="M32 14 l4 -12 l14 7 l14 -7 l4 12 z" fill="#ffd23f" ${S}/><circle cx="50" cy="10" r="2.2" fill="#e5383b"/>`;
      case 1: // Feb: Carnival feathered mask perched on header
        return `<path d="M24 20 q13 -9 26 -2 q13 -7 26 2 q-10 8 -26 4 q-16 4 -26 -4 z" fill="#9b5de5" ${S}/><path d="M74 16 q10 -12 4 -18 q-5 4 -6 14 z" fill="#ff6fb5" ${S}/>`;
      case 2: // Mar: Spring daisy tucked on ring
        return `<g transform="translate(76 16)"><circle cx="0" cy="-6" r="4" fill="#fff" ${S}/><circle cx="6" cy="0" r="4" fill="#fff" ${S}/><circle cx="0" cy="6" r="4" fill="#fff" ${S}/><circle cx="-6" cy="0" r="4" fill="#fff" ${S}/><circle r="3.5" fill="#ffd23f"/></g>`;
      case 3: // Apr: Sant Jordi red rose
        return `<g transform="translate(77 16)"><path d="M-2 6 q-6 5 -10 2" fill="none" stroke="#2d8a4e" stroke-width="3" stroke-linecap="round"/><circle r="7" fill="#e5383b" ${S}/><path d="M-3 -1 q3 -3 6 0 q-2 4 -5 2" fill="none" stroke="#ff9aa2" stroke-width="1.6"/></g>`;
      case 4: // May: Flower crown
        return `<g transform="translate(50 11)"><circle cx="-18" cy="2" r="5" fill="#ff6fb5" ${S}/><circle cx="-6" cy="-1" r="5.5" fill="#ffd23f" ${S}/><circle cx="7" cy="-1" r="5.5" fill="#fff" ${S}/><circle cx="19" cy="2" r="5" fill="#e5383b" ${S}/></g>`;
      case 5: // Jun: Sant Joan straw hat
        return `<ellipse cx="50" cy="14" rx="34" ry="5" fill="#f3c669" ${S}/><path d="M30 14 q4 -16 20 -16 q16 0 20 16 z" fill="#f8d88a" ${S}/><path d="M31 11 h38" stroke="#e5383b" stroke-width="3"/>`;
      case 6: // Jul: Cool sunglasses perched on top
        return `<rect x="24" y="8" width="20" height="10" rx="4" fill="#2ec4b6" ${S}/><rect x="56" y="8" width="20" height="10" rx="4" fill="#2ec4b6" ${S}/><line x1="44" y1="13" x2="56" y2="13" stroke="${INK}" stroke-width="2.5"/>`;
      case 7: // Aug: Beach goggles & snorkel
        return `<rect x="26" y="7" width="48" height="11" rx="5" fill="#4cc9f0" ${S}/><path d="M78 14 v-16 q0 -5 6 -4" fill="none" stroke="#ff9f1c" stroke-width="4" stroke-linecap="round"/>`;
      case 8: // Sep: Grape-leaf wreath (verema)
        return `<g transform="translate(77 16)"><circle cx="-3" cy="2" r="4" fill="#7b2cbf" ${S}/><circle cx="3" cy="2" r="4" fill="#9d4edd" ${S}/><circle cx="0" cy="7" r="4" fill="#5a189a" ${S}/><ellipse cx="0" cy="-4" rx="7" ry="4" fill="#52b788" ${S}/></g>`;
      case 9: // Oct: Red carnation (les Verges)
        return `<g transform="translate(23 16)"><circle r="7.5" fill="#e5383b" ${S}/><circle r="3.5" fill="#ff758f"/><path d="M0 7 v8" stroke="#2d8a4e" stroke-width="2.6"/></g>`;
      case 10: // Nov: Cosy autumn beanie
        return `<path d="M22 16 q4 -18 28 -18 q24 0 28 18 z" fill="#e76f51" ${S}/><rect x="20" y="12" width="60" height="7" rx="3.5" fill="#f4a261" ${S}/><circle cx="50" cy="-4" r="5" fill="#ffd23f" ${S}/>`;
      case 11: // Dec: Santa hat
        return `<path d="M24 15 q10 -22 44 -15 q-6 9 4 14 z" fill="#e5383b" ${S}/><rect x="22" y="11" width="56" height="7" rx="3.5" fill="#fff" ${S}/><circle cx="72" cy="8" r="5.5" fill="#fff" ${S}/>`;
      default:
        return '';
    }
  }

  // ---------- Host: Full the tear-off calendar page (with monthly costume) ----------
  function fullSVG(abbr, opts) {
    const o = opts || {};
    const m = typeof o.month === 'number' ? ((o.month % 12) + 12) % 12 : -1;
    return `<svg viewBox="0 -10 100 118" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M36 94 v9 h-7 M64 94 v9 h7" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="12" y="14" width="76" height="82" rx="11" fill="#fff" stroke="${INK}" stroke-width="3"/>
      <path d="M12 40 V25 a11 11 0 0 1 11 -11 H77 a11 11 0 0 1 11 11 V40 Z" fill="#e5383b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <text x="50" y="34" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="Fredoka, sans-serif">${abbr}</text>
      <rect x="29" y="5" width="7" height="17" rx="3.5" fill="#cfd4db" stroke="${INK}" stroke-width="2.5"/>
      <rect x="64" y="5" width="7" height="17" rx="3.5" fill="#cfd4db" stroke="${INK}" stroke-width="2.5"/>
      <path d="M88 78 L72 96 H77 a11 11 0 0 0 11 -11 Z" fill="#ffe08a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <g class="eyes"><ellipse cx="37" cy="59" rx="4.5" ry="6" fill="${INK}"/><ellipse cx="63" cy="59" rx="4.5" ry="6" fill="${INK}"/>
        <circle cx="38.5" cy="57" r="1.7" fill="#fff"/><circle cx="64.5" cy="57" r="1.7" fill="#fff"/></g>
      <path d="M40 73 q10 9 20 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="27" cy="70" r="5" fill="#ff9ec7" opacity=".7"/><circle cx="73" cy="70" r="5" fill="#ff9ec7" opacity=".7"/>
      ${m >= 0 ? fullCostume(m) : ''}
    </svg>`;
  }

  // ---------- Illustrated En Full doing each activity (inside the 7-carriage week train!) ----------
  function miniFull(x, y, extra) {
    return `<g transform="translate(${x} ${y})">
      <rect x="-11" y="-12" width="22" height="24" rx="4" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="-11" y="-12" width="22" height="7" rx="2" fill="#e5383b" stroke="${INK}" stroke-width="2"/>
      <circle cx="-4" cy="1" r="1.7" fill="${INK}"/><circle cx="4" cy="1" r="1.7" fill="${INK}"/>
      <path d="M-3 6 q3 3 6 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      ${extra || ''}
    </g>`;
  }
  function activitySVG(actId) {
    let body = '';
    switch (actId) {
      case 'swim':
        body = `<rect width="64" height="52" fill="#d9f4ff"/>
          ${miniFull(32, 24, '<rect x="-8" y="-3" width="6" height="4" rx="1.5" fill="#4cc9f0" stroke="#3a3a5c" stroke-width="1.3"/><rect x="2" y="-3" width="6" height="4" rx="1.5" fill="#4cc9f0" stroke="#3a3a5c" stroke-width="1.3"/>')}
          <path d="M0 36 q8 -6 16 0 t16 0 t16 0 t16 0 V52 H0 Z" fill="#2ec4b6" stroke="${INK}" stroke-width="2"/>
          <path d="M4 44 q7 -3 14 0 t14 0 t14 0 t14 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`;
        break;
      case 'music':
        body = `<rect width="64" height="52" fill="#fff3d6"/>
          ${miniFull(24, 29)}
          <ellipse cx="42" cy="34" rx="9" ry="7" fill="#e76f51" stroke="${INK}" stroke-width="2"/>
          <rect x="44" y="16" width="4" height="16" fill="#8d5a3b" stroke="${INK}" stroke-width="1.6" transform="rotate(24 46 24)"/>
          <circle cx="42" cy="34" r="2.5" fill="#3a3a5c"/>
          <text x="48" y="16" font-size="14">🎵</text>`;
        break;
      case 'library':
        body = `<rect width="64" height="52" fill="#f1e8ff"/>
          ${miniFull(32, 21)}
          <path d="M12 32 Q22 26 32 32 Q42 26 52 32 V46 Q42 40 32 46 Q22 40 12 46 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>
          <line x1="32" y1="32" x2="32" y2="46" stroke="${INK}" stroke-width="2"/>`;
        break;
      case 'paint':
        body = `<rect width="64" height="52" fill="#ffeaf4"/>
          ${miniFull(22, 30)}
          <rect x="37" y="12" width="18" height="22" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/>
          <circle cx="44" cy="20" r="4" fill="#ff595e"/><circle cx="49" cy="26" r="4" fill="#2ec4b6"/>
          <line x1="40" y1="34" x2="37" y2="48" stroke="#8d5a3b" stroke-width="2.5"/><line x1="52" y1="34" x2="55" y2="48" stroke="#8d5a3b" stroke-width="2.5"/>`;
        break;
      case 'bike':
        body = `<rect width="64" height="52" fill="#e6f9e8"/>
          ${miniFull(32, 18)}
          <circle cx="19" cy="39" r="9" fill="none" stroke="${INK}" stroke-width="2.6"/>
          <circle cx="45" cy="39" r="9" fill="none" stroke="${INK}" stroke-width="2.6"/>
          <path d="M19 39 L31 28 H42 L45 39 M31 28 L33 39 H19" fill="none" stroke="#e5383b" stroke-width="2.5" stroke-linejoin="round"/>`;
        break;
      case 'party':
        body = `<rect width="64" height="52" fill="#fff0f7"/>
          ${miniFull(23, 30, '<polygon points="-6,-12 0,-23 6,-12" fill="#9b5de5" stroke="#3a3a5c" stroke-width="1.6"/>')}
          <rect x="38" y="28" width="18" height="16" rx="3" fill="#ff9ec7" stroke="${INK}" stroke-width="2"/>
          <rect x="38" y="28" width="18" height="5" fill="#fff"/>
          <line x1="47" y1="19" x2="47" y2="28" stroke="#ffd23f" stroke-width="2.6"/>
          <circle cx="47" cy="17" r="3" fill="#ff5a26"/>`;
        break;
      case 'football':
        body = `<rect width="64" height="52" fill="#dcf7d4"/>
          <rect x="0" y="38" width="64" height="14" fill="#52b788"/>
          ${miniFull(24, 26)}
          <circle cx="46" cy="38" r="8.5" fill="#fff" stroke="${INK}" stroke-width="2"/>
          <polygon points="46,34 49,37 48,41 44,41 43,37" fill="${INK}"/>`;
        break;
      case 'picnic':
        body = `<rect width="64" height="52" fill="#e6f8de"/>
          <polygon points="4,48 16,32 52,32 60,48" fill="#ff595e" stroke="${INK}" stroke-width="2"/>
          <line x1="22" y1="32" x2="18" y2="48" stroke="#fff" stroke-width="3"/><line x1="40" y1="32" x2="44" y2="48" stroke="#fff" stroke-width="3"/>
          ${miniFull(23, 25)}
          <rect x="38" y="26" width="14" height="12" rx="2" fill="#c98b49" stroke="${INK}" stroke-width="1.8"/>
          <path d="M40 26 q5 -8 10 0" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
        break;
      case 'bake':
        body = `<rect width="64" height="52" fill="#fff2e6"/>
          ${miniFull(24, 30, '<path d="M-9 -12 q-2 -9 4 -9 q5 -5 10 0 q6 0 4 9 z" fill="#fff" stroke="#3a3a5c" stroke-width="1.6"/>')}
          <polygon points="40,34 54,34 52,45 42,45" fill="#f4a261" stroke="${INK}" stroke-width="1.8"/>
          <path d="M38 34 q9 -14 18 0 z" fill="#ff9ec7" stroke="${INK}" stroke-width="1.8"/>
          <circle cx="47" cy="24" r="2.6" fill="#e5383b"/>`;
        break;
      case 'park':
        body = `<rect width="64" height="52" fill="#dff5ff"/>
          <rect x="0" y="40" width="64" height="12" fill="#74c69d"/>
          <line x1="12" y1="8" x2="52" y2="8" stroke="#8d5a3b" stroke-width="3"/>
          <line x1="24" y1="8" x2="24" y2="34" stroke="${INK}" stroke-width="1.8"/>
          <line x1="40" y1="8" x2="40" y2="34" stroke="${INK}" stroke-width="1.8"/>
          <rect x="20" y="34" width="24" height="4" rx="2" fill="#ffd23f" stroke="${INK}" stroke-width="1.6"/>
          ${miniFull(32, 24)}`;
        break;
      case 'theatre':
        body = `<rect width="64" height="52" fill="#2e2048"/>
          <path d="M0 0 H14 Q10 26 4 52 H0 Z M64 0 H50 Q54 26 60 52 H64 Z" fill="#c1121f" stroke="${INK}" stroke-width="1.8"/>
          ${miniFull(32, 30)}
          <circle cx="32" cy="9" r="4" fill="#ffd23f"/>`;
        break;
      case 'beach':
        body = `<rect width="64" height="52" fill="#ccf0ff"/>
          <rect x="0" y="32" width="64" height="10" fill="#2ab7ca"/>
          <rect x="0" y="40" width="64" height="12" fill="#fae1a5"/>
          <line x1="46" y1="16" x2="46" y2="42" stroke="${INK}" stroke-width="2.4"/>
          <path d="M32 19 Q46 5 60 19 Z" fill="#ff595e" stroke="${INK}" stroke-width="1.8"/>
          ${miniFull(22, 32)}`;
        break;
      default: // Rest day (Full snoozing peacefully!)
        body = `<rect width="64" height="52" fill="#eef1ff"/>
          <ellipse cx="32" cy="40" rx="20" ry="7" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/>
          <g transform="translate(32 28)">
            <rect x="-11" y="-10" width="22" height="20" rx="4" fill="#fff" stroke="${INK}" stroke-width="2"/>
            <rect x="-11" y="-10" width="22" height="6" rx="2" fill="#e5383b" stroke="${INK}" stroke-width="2"/>
            <path d="M-6 1 q2 2 4 0 M2 1 q2 2 4 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
          </g>
          <text x="45" y="16" font-size="11" font-weight="700" fill="#7c6bb8" font-family="Fredoka, sans-serif">zZ</text>`;
    }
    return `<svg class="train-pic" viewBox="0 0 64 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  }

  // ---------- The first round: the engine en Full drives, and the face of a day waiting on its pad ----------
  function engineSVG() {
    return `<svg viewBox="0 0 80 92" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g class="puffs" fill="#fff" ${S}><circle cx="19" cy="22" r="6"/><circle cx="27" cy="11" r="8"/></g>
      <path d="M13 50 V32 H9 V26 H29 V32 H25 V50 Z" fill="#ffd23f" ${S}/>
      <rect x="6" y="46" width="42" height="28" rx="10" fill="#e5383b" ${S}/>
      <circle cx="13" cy="58" r="4.5" fill="#fff6c9" ${S}/>
      <rect x="42" y="24" width="33" height="50" rx="4" fill="#2ec4b6" ${S}/>
      <rect x="47" y="31" width="23" height="25" rx="4" fill="#dff5ff" ${S}/>
      ${miniFull(58.5, 44)}
      <rect x="38" y="18" width="41" height="8" rx="4" fill="#9b5de5" ${S}/>
      <path d="M2 82 L10 72 H78 V78 H12 Z" fill="#4f4a63" ${S}/>
      <circle cx="20" cy="80" r="8" fill="#ffd23f" ${S}/><circle cx="39" cy="80" r="8" fill="#ffd23f" ${S}/><circle cx="62" cy="77" r="11" fill="#ffd23f" ${S}/>
    </svg>`;
  }
  const FACE = `<svg viewBox="0 0 60 34" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="17" cy="11" rx="4" ry="5.5" fill="${INK}"/><ellipse cx="43" cy="11" rx="4" ry="5.5" fill="${INK}"/>
    <circle cx="18.4" cy="9" r="1.5" fill="#fff"/><circle cx="44.4" cy="9" r="1.5" fill="#fff"/><circle cx="8" cy="21" r="4.5" fill="#ff9ec7" opacity=".7"/><circle cx="52" cy="21" r="4.5" fill="#ff9ec7" opacity=".7"/>
    <path d="M21 22 q9 8 18 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></svg>`;

  // ---------- Real big illustrated Frog SVG (sits on lily pads & jumps with splash!) ----------
  function frogSVG() {
    return `<svg class="frog-svg" viewBox="0 0 64 54" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="14" cy="42" rx="10" ry="6" fill="#2d9e4f" stroke="${INK}" stroke-width="2.4" transform="rotate(-18 14 42)"/>
      <ellipse cx="50" cy="42" rx="10" ry="6" fill="#2d9e4f" stroke="${INK}" stroke-width="2.4" transform="rotate(18 50 42)"/>
      <ellipse cx="32" cy="34" rx="20" ry="15" fill="#44c767" stroke="${INK}" stroke-width="2.6"/>
      <ellipse cx="32" cy="39" rx="13" ry="8" fill="#d9f99d"/>
      <circle cx="21" cy="17" r="9.5" fill="#44c767" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="43" cy="17" r="9.5" fill="#44c767" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="21" cy="17" r="6" fill="#fff"/><circle cx="43" cy="17" r="6" fill="#fff"/>
      <circle cx="22.5" cy="17" r="3.2" fill="${INK}"/><circle cx="44.5" cy="17" r="3.2" fill="${INK}"/>
      <circle cx="23.5" cy="15.5" r="1.2" fill="#fff"/><circle cx="45.5" cy="15.5" r="1.2" fill="#fff"/>
      <circle cx="16" cy="30" r="3.5" fill="#ff9ec7" opacity=".75"/><circle cx="48" cy="30" r="3.5" fill="#ff9ec7" opacity=".75"/>
      <path d="M22 30 q10 8 20 0" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  }

  // ---------- Expressive village neighbours with real faces, varied poses (0..3) & carried feast pieces! ----------
  function person(x, y, shirt, hair, opts) {
    const o = opts || {};
    const pose = o.pose || 0;
    const anim = o.react ? 'v-cheer' : (o.wave ? 'v-hop' : '');
    const carry = o.carry || '';
    const tilt = pose === 1 ? 'rotate(-5)' : pose === 3 ? 'rotate(5)' : '';
    const legs = pose === 2
      ? `<rect x="-8" y="13" width="5.5" height="10" rx="2.5" fill="#4f4a63" stroke="${INK}" stroke-width="1.6" transform="rotate(14 -5 14)"/>
         <rect x="2.5" y="13" width="5.5" height="10" rx="2.5" fill="#4f4a63" stroke="${INK}" stroke-width="1.6" transform="rotate(-18 5 14)"/>`
      : pose === 1
      ? `<rect x="-7.5" y="13" width="5.5" height="10" rx="2.5" fill="#4f4a63" stroke="${INK}" stroke-width="1.6" transform="rotate(8 -4 14)"/>
         <rect x="2" y="13" width="5.5" height="10" rx="2.5" fill="#4f4a63" stroke="${INK}" stroke-width="1.6"/>`
      : `<rect x="-7" y="13" width="5.5" height="10" rx="2.5" fill="#4f4a63" stroke="${INK}" stroke-width="1.6"/>
         <rect x="1.5" y="13" width="5.5" height="10" rx="2.5" fill="#4f4a63" stroke="${INK}" stroke-width="1.6"/>`;
    const arms = pose === 1
      ? `<path d="M-9 3 l-9 -2 M9 3 q7 5 3 9" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
      : pose === 2
      ? `<path d="M-9 1 l-9 -7 M9 1 l9 -7" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
      : pose === 3
      ? `<path d="M-9 4 l-6 7 M9 1 l10 -7" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
      : `<path d="M-9 3 q-6 5 -2 9 M9 2 l8 ${o.wave || o.react ? '-9' : '2'}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
    return `<g transform="translate(${x} ${y})"><g class="${anim}"><g${tilt ? ` transform="${tilt}"` : ''}>
      <ellipse cx="0" cy="24" rx="10" ry="3.2" fill="rgba(58,58,92,.2)"/>
      ${legs}
      <path d="M-9 15 v-12 q0 -7 9 -7 q9 0 9 7 v12 z" fill="${shirt}" stroke="${INK}" stroke-width="1.9"/>
      ${arms}
      <circle cx="0" cy="-10" r="9.5" fill="#ffd9b8" stroke="${INK}" stroke-width="2"/>
      <path d="M-9.5 -11 q3 -10 9.5 -10 q6.5 0 9.5 10 q-4 -3.5 -9.5 -3 q-5.5 -.5 -9.5 3 z" fill="${hair}" stroke="${INK}" stroke-width="1.7"/>
      <circle cx="-3.4" cy="-10" r="1.7" fill="${INK}"/><circle cx="3.4" cy="-10" r="1.7" fill="${INK}"/>
      <circle cx="-2.9" cy="-10.6" r=".6" fill="#fff"/><circle cx="3.9" cy="-10.6" r=".6" fill="#fff"/>
      <circle cx="-6" cy="-7" r="1.9" fill="#ff9ec7" opacity=".75"/><circle cx="6" cy="-7" r="1.9" fill="#ff9ec7" opacity=".75"/>
      <path d="M-3.2 -5.5 q3.2 3.2 6.4 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      ${carry}
    </g></g></g>`;
  }

  // ---------- Palettes per month (day & golden/night) ----------
  const PAL = [
    { d1: '#a8d5ff', d2: '#e8f5ff', n1: '#151942', n2: '#2f2963', h1: '#7a9ec2', h2: '#94b59a', g: '#d6e4cc', sea: false, sun: '#ffe878' }, // 0 Jan
    { d1: '#c4e3ff', d2: '#fff0f7', n1: '#231a47', n2: '#472a5e', h1: '#8db3a2', h2: '#a4d197', g: '#d5f0be', sea: false, sun: '#ffe478' }, // 1 Feb
    { d1: '#88ccff', d2: '#e5f9ff', n1: '#18254a', n2: '#2d4563', h1: '#68b581', h2: '#88d489', g: '#c0eba4', sea: false, sun: '#ffd942' }, // 2 Mar
    { d1: '#9edbff', d2: '#fff6df', n1: '#261e4a', n2: '#3f356e', h1: '#6eb878', h2: '#92d682', g: '#c8f0a4', sea: false, sun: '#ffd23f' }, // 3 Apr
    { d1: '#7eceff', d2: '#e4fbff', n1: '#1d274f', n2: '#2e4959', h1: '#5db367', h2: '#84d474', g: '#b8eb92', sea: false, sun: '#ffd23f' }, // 4 May
    { d1: '#ff8a65', d2: '#ffdf9e', n1: '#10163b', n2: '#272963', h1: '#7466a3', h2: '#567d6a', g: '#f2d69b', sea: true, seaD: '#2a80c4', seaN: '#173866', sun: '#ff6d3f' }, // 5 Jun
    { d1: '#55beff', d2: '#d6f4ff', n1: '#13224a', n2: '#253f70', h1: '#70ab85', h2: '#95c476', g: '#f5dc9f', sea: true, seaD: '#1bb3c9', seaN: '#174869', sun: '#ffd23f' }, // 6 Jul
    { d1: '#3db2ff', d2: '#ccf2ff', n1: '#142047', n2: '#263a6b', h1: '#7fad80', h2: '#acc979', g: '#f8df9c', sea: true, seaD: '#169ec4', seaN: '#144363', sun: '#ffca24' }, // 7 Aug
    { d1: '#9ad0f7', d2: '#ffefd0', n1: '#221a45', n2: '#3f2c63', h1: '#95a668', h2: '#b3b564', g: '#e0cb90', sea: false, sun: '#ffcb52' }, // 8 Sep
    { d1: '#ffc694', d2: '#fff0d6', n1: '#28193d', n2: '#4d2b4f', h1: '#b5845e', h2: '#c99759', g: '#e5be82', sea: false, sun: '#ffa938' }, // 9 Oct
    { d1: '#eba983', d2: '#ffe4ca', n1: '#241838', n2: '#452842', h1: '#966b58', h2: '#b37f54', g: '#d1a471', sea: false, sun: '#ff8e47' }, // 10 Nov
    { d1: '#8abbe8', d2: '#dfeeff', n1: '#10183d', n2: '#242b61', h1: '#7391b8', h2: '#92acc7', g: '#e6f0fa', sea: false, sun: '#fff19c' }, // 11 Dec
  ];

  // ---------- 12 Unmistakable Month Scenes with 6 Progressive Build Stages (stage 0..6) ----------
  // Coordinates are in a base 360×170 band; when `tall: true` (full-screen finale) we expand sky & plaza cleanly!
  function buildMonthLayers(m, st, feast, tall, oReact) {
    const cls = feast ? 'v-feast-on' : 'v-feast-live';
    const yOff = tall ? 260 : 0; // 360×460 portrait theatre: full village width fits edge-to-edge with lush sky!
    let out = '';

    // Stage 2: festive bunting / string lights (unique colour scheme per month)
    if (st >= 2) {
      const cols = [
        ['#ff5a26', '#ffd23f'], ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#9b5de5'],
        ['#ffd23f', '#e5383b'], ['#e5383b', '#ff9ec7', '#ffd23f'],
        ['#ff6fb5', '#ffd23f', '#52b788'], ['#ffd23f', '#ff6fb5', '#68f0d8'],
        ['#4cc9f0', '#ffd23f', '#ff6fb5'], ['#ff595e', '#2ec4b6', '#ffd23f'],
        ['#7b2cbf', '#ffd23f'], ['#e87a24', '#e5383b', '#ffd23f'],
        ['#d64527', '#f2b705', '#8d5a3b'], ['#ffd23f', '#e5383b', '#2ec4b6'],
      ][m];
      const by = 88 + yOff;
      out += `<g class="stage-pop">
        <path d="M58 ${by} Q180 ${by + 20} 302 ${by}" fill="none" stroke="${INK}" stroke-width="2"/>
        ${[92, 128, 162, 198, 232, 268].map((x, i) => `<polygon points="${x - 8},${by + 6 + (i === 2 || i === 3 ? 4 : 1)} ${x + 8},${by + 6 + (i === 2 || i === 3 ? 4 : 1)} ${x},${by + 20 + (i === 2 || i === 3 ? 4 : 1)}" fill="${cols[i % cols.length]}" stroke="${INK}" stroke-width="1.6"/>`).join('')}
      </g>`;
    }

    // Stage 1+: lively expressive neighbours carrying pieces & reacting to every right answer!
    const carryLantern = `<circle cx="17" cy="-8" r="4.5" fill="#ffd23f" stroke="${INK}" stroke-width="1.4"/>`;
    const carryFlag = `<polygon points="15,-14 27,-10 15,-6" fill="#e5383b" stroke="${INK}" stroke-width="1.3"/>`;
    const carryBasket = `<rect x="-21" y="-8" width="12" height="9" rx="2" fill="#c98b49" stroke="${INK}" stroke-width="1.4"/><circle cx="-15" cy="-10" r="3" fill="#ff6fb5"/>`;
    if (st >= 1) {
      out += `<g class="stage-pop">${person(102, 134 + yOff, '#3a86ff', '#5c3d2e', { pose: 0, wave: true, react: oReact === 1 || oReact === 4, carry: carryLantern })}</g>`;
    }
    if (st >= 3) {
      out += `<g class="stage-pop">${person(258, 134 + yOff, '#ff6fb5', '#3a2a1d', { pose: 1, wave: true, react: oReact === 2 || oReact === 3, carry: carryBasket })}</g>`;
    }
    if (st >= 5) {
      out += `<g class="stage-pop">${person(58, 138 + yOff, '#2ec4b6', '#8d5a2b', { pose: 3, wave: true, react: oReact === 5, carry: carryFlag })}${person(302, 138 + yOff, '#9b5de5', '#2a2238', { pose: 2, wave: true, react: oReact === 6, carry: carryLantern })}</g>`;
    }

    // Month-specific iconic centerpieces (stages 1, 4, 5, 6)
    const gy = 138 + yOff;
    switch (m) {
      case 0: // GENER: Fogueró + dancing dimonis + Three Kings parade!
        if (st >= 1) {
          out += `<g class="stage-pop" transform="translate(180 ${gy})">
            <ellipse cx="0" cy="15" rx="34" ry="7" fill="rgba(58,58,92,.2)"/>
            <rect x="-24" y="4" width="48" height="9" rx="3" fill="#7a4a2a" ${S} transform="rotate(-7)"/>
            <rect x="-24" y="4" width="48" height="9" rx="3" fill="#9c6239" ${S} transform="rotate(8)"/>
          </g>`;
        }
        if (st >= 4) {
          out += `<g class="stage-pop" transform="translate(180 ${gy})"><g class="v-flame">
            <path d="M-22 6 Q-25 -26 0 -44 Q25 -26 22 6 Z" fill="#ff5a26" ${S}/>
            <path d="M-13 6 Q-14 -15 0 -30 Q14 -15 13 6 Z" fill="#ffd23f"/>
          </g><g class="v-sparks">
            <circle cx="-16" cy="-46" r="3.2" fill="#ffd23f"/><circle cx="14" cy="-54" r="3" fill="#ff7b26"/>
            <circle cx="0" cy="-62" r="3.4" fill="#fff099"/><circle cx="22" cy="-38" r="2.6" fill="#ffd23f"/>
          </g></g>`;
        }
        if (st >= 5) {
          // Two dancing Mallorcan dimonis around the bonfire!
          const dimoni = (x, flip) => `<g transform="translate(${x} ${gy - 10}) scale(${flip ? -1 : 1} 1)"><g class="v-hop">
            <path d="M-13 26 v-18 q0 -15 13 -15 q13 0 13 15 v18 z" fill="#d62828" ${S}/>
            <circle cx="0" cy="-13" r="10.5" fill="#e63946" ${S}/>
            <path d="M-8 -21 l-5 -10 l9 4 M8 -21 l5 -10 l-9 4" fill="#ffd23f" ${S}/>
            <circle cx="-3.5" cy="-14" r="2" fill="#fff"/><circle cx="3.5" cy="-14" r="2" fill="#fff"/>
            <path d="M-5 -8 q5 5 10 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
            <path d="M12 4 l14 -16 m-5 0 l6 -6 m-2 8 l6 -6" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
          </g></g>`;
          out += `<g class="stage-pop">${dimoni(232, false)}${dimoni(128, true)}</g>`;
        }
        if (st >= 6 || feast) {
          // Three Kings parade riding camels along the hillside ridge + Bethlehem star!
          const ky = tall ? 266 : 44;
          out += `<g class="stage-pop">
            <path class="v-twinkle" d="M294 ${tall ? 120 : 24} l5 11 l12 2 l-9 8 l2 12 l-10 -6 l-10 6 l2 -12 l-9 -8 l12 -2 z" fill="#ffd23f" ${S}/>
            <g transform="translate(178 ${ky})"><g class="v-float">
              ${[-66, 0, 66].map((kx, idx) => `<g transform="translate(${kx} 0)">
                <path d="M-12 22 v-10 M-5 22 v-10 M7 22 v-10 M13 22 v-10" stroke="#a66f34" stroke-width="3" stroke-linecap="round"/>
                <ellipse cx="0" cy="8" rx="16" ry="9" fill="#d9a05b" ${S}/>
                <path d="M13 4 q8 -12 10 -6 q2 6 -6 10" fill="#d9a05b" ${S}/>
                <rect x="-7" y="-12" width="14" height="16" rx="4" fill="${['#9b5de5', '#2ec4b6', '#e5383b'][idx]}" ${S}/>
                <circle cx="0" cy="-18" r="6" fill="${idx === 2 ? '#8d5524' : '#ffd9b8'}" ${S}/>
                <path d="M-6 -23 l2 -7 l4 4 l4 -4 l2 7 z" fill="#ffd23f" stroke="${INK}" stroke-width="1.5"/>
              </g>`).join('')}
            </g></g>
          </g>`;
        }
        break;

      case 1: // FEBRER: Almond blossom orchards + Carnival parade & masks!
        if (st >= 1) {
          out += `<g class="stage-pop">${[56, 128, 232, 304].map((x, idx) => `<g transform="translate(${x} ${gy - 12 + (idx % 2) * 6})">
            <rect x="-4" y="0" width="8" height="24" rx="3" fill="#8d5a3b" ${S}/>
            <circle cx="-13" cy="-7" r="14" fill="#ffd6e7" ${S}/><circle cx="13" cy="-6" r="13" fill="#ffeaf3" ${S}/>
            <circle cx="0" cy="-17" r="16" fill="#fff" ${S}/>
            <circle cx="-6" cy="-14" r="3" fill="#ff9ec7"/><circle cx="7" cy="-11" r="3" fill="#ff9ec7"/>
          </g>`).join('')}</g>`;
        }
        if (st >= 4) {
          out += `<g class="stage-pop" transform="translate(180 ${gy + 2})"><g class="v-hop">
            <path d="M-30 0 Q-16 -16 0 -5 Q16 -16 30 0 Q19 18 0 10 Q-19 18 -30 0 Z" fill="#9b5de5" ${S}/>
            <ellipse cx="-12" cy="1" rx="6.5" ry="4.5" fill="#fff" ${S}/><ellipse cx="12" cy="1" rx="6.5" ry="4.5" fill="#fff" ${S}/>
            <circle cx="0" cy="-5" r="4.5" fill="#ffd23f" ${S}/>
            <path d="M-24 -8 q-12 -14 -4 -22 q8 4 8 18 z M24 -8 q12 -14 4 -22 q-8 4 -8 18 z" fill="#ff6fb5" ${S}/>
          </g></g>`;
        }
        if (st >= 6 || feast) {
          out += `<g class="v-drift">
            ${[[66, 48, '#ffb3d1'], [118, 34, '#ffd23f'], [176, 52, '#fff'], [234, 38, '#ffb3d1'], [288, 56, '#4cc9f0'], [148, 86, '#8ac926'], [216, 82, '#ff595e']].map(([x, y, c]) =>
              `<circle cx="${x}" cy="${y + (tall ? 54 : 0)}" r="5" fill="${c}" stroke="${INK}" stroke-width="1.2"/>`).join('')}
          </g>`;
        }
        break;

      case 2: // MARÇ: Balearic Day + 3 Giant Soaring Kites & Wildflowers!
        if (st >= 1) {
          out += `<g class="stage-pop">${[52, 96, 142, 182, 224, 268, 312].map((x, i) => `<g transform="translate(${x} ${gy + 8 + (i % 2) * 5})">
            <line x1="0" y1="0" x2="0" y2="12" stroke="#2d8a4e" stroke-width="2.2"/>
            <circle cx="0" cy="-1" r="5.5" fill="${['#ff6fb5', '#ffd23f', '#fff', '#9b5de5', '#ff9f1c'][i % 5]}" stroke="${INK}" stroke-width="1.5"/>
          </g>`).join('')}</g>`;
        }
        if (st >= 4) {
          const ky = tall ? 96 : 44;
          out += `<g class="stage-pop">${[[112, ky + 14, '#2ec4b6'], [182, ky - 8, '#ffd23f'], [264, ky + 10, '#ff6fb5']].map(([x, y, col], i) => `
            <g transform="translate(${x} ${y})"><g class="v-float" style="animation-delay:${i * 0.3}s">
              <path d="M0 20 Q-16 42 -6 66" fill="none" stroke="${INK}" stroke-width="1.8" stroke-dasharray="5 3"/>
              <polygon points="0,-20 15,0 0,20 -15,0" fill="${col}" ${S}/>
              <polygon points="0,-20 15,0 0,0" fill="#e5383b"/>
              <line x1="-15" y1="0" x2="15" y2="0" stroke="${INK}" stroke-width="1.6"/>
              <line x1="0" y1="-20" x2="0" y2="20" stroke="${INK}" stroke-width="1.6"/>
            </g></g>`).join('')}</g>`;
        }
        break;

      case 3: // ABRIL: Panades de Pasqua + Sant Jordi Roses, Books & Friendly Dragon!
        if (st >= 1) {
          out += `<g class="stage-pop" transform="translate(180 ${gy + 4})">
            <rect x="-54" y="-2" width="108" height="12" rx="4" fill="#fff" ${S}/>
            <rect x="-46" y="10" width="7" height="14" fill="#9c6239" ${S}/><rect x="39" y="10" width="7" height="14" fill="#9c6239" ${S}/>
          </g>`;
        }
        if (st >= 4) {
          out += `<g class="stage-pop" transform="translate(180 ${gy - 6})">
            ${[-30, -2, 26].map((x) => `<g transform="translate(${x} 0)"><g class="v-hop">
              <ellipse cx="0" cy="6" rx="14" ry="6.5" fill="#e6a23c" ${S}/>
              <path d="M-12 4 q3 -11 12 -11 q9 0 12 11 z" fill="#f3bd5b" ${S}/>
              <path d="M-9 3 q4.5 3.5 9 0 q4.5 3.5 9 0" fill="none" stroke="#c97f20" stroke-width="2"/>
            </g></g>`).join('')}
          </g>`;
        }
        if (st >= 5) {
          // Friendly green Sant Jordi dragon holding a red rose & open book!
          out += `<g class="stage-pop" transform="translate(248 ${gy - 16})"><g class="v-hop">
            <ellipse cx="0" cy="14" rx="16" ry="13" fill="#44c767" ${S}/>
            <circle cx="-4" cy="-4" r="11" fill="#52d677" ${S}/>
            <circle cx="-8" cy="-6" r="2.2" fill="${INK}"/><circle cx="0" cy="-6" r="2.2" fill="${INK}"/>
            <path d="M-8 1 q4 4 8 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
            <path d="M12 6 q12 -8 10 8 q-6 4 -10 2 z" fill="#ffd23f" ${S}/>
            <line x1="-18" y1="6" x2="-18" y2="-8" stroke="#2d8a4e" stroke-width="2.5"/>
            <circle cx="-18" cy="-10" r="6" fill="#e5383b" ${S}/>
          </g></g>`;
        }
        if (st >= 6 || feast) {
          out += `<g class="v-drift">${[[96, 48], [180, 36], [262, 52]].map(([x, y]) =>
            `<circle cx="${x}" cy="${y + (tall ? 54 : 0)}" r="5" fill="#e5383b" stroke="${INK}" stroke-width="1.3"/>`).join('')}</g>`;
        }
        break;

      case 4: // MAIG: Giant Poppies, Daisies, Strawberries & Zooming Bees!
        if (st >= 1) {
          out += `<g class="stage-pop">${[44, 88, 134, 180, 226, 272, 316].map((x, i) => `<g transform="translate(${x} ${gy + 4 + (i % 2) * 6})"><g class="${feast ? 'v-sway' : ''}">
            <line x1="0" y1="0" x2="0" y2="16" stroke="#2d8a4e" stroke-width="2.6"/>
            <circle cx="0" cy="-2" r="${i % 2 ? 9 : 8}" fill="${i % 2 ? '#e5383b' : '#fff'}" ${S}/>
            <circle cx="0" cy="-2" r="3" fill="${i % 2 ? INK : '#ffd23f'}"/>
          </g></g>`).join('')}</g>`;
        }
        if (st >= 4) {
          const by = tall ? 114 : 62;
          out += `<g class="stage-pop">${[[112, by], [186, by - 16], [258, by + 6]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="v-float" style="animation-delay:${i * 0.25}s">
            <ellipse cx="-3" cy="-8" rx="7" ry="4.5" fill="#e8f8ff" ${S}/><ellipse cx="5" cy="-8" rx="7" ry="4.5" fill="#e8f8ff" ${S}/>
            <ellipse cx="0" cy="0" rx="11" ry="7.5" fill="#ffd23f" ${S}/>
            <line x1="-3" y1="-7" x2="-3" y2="7" stroke="${INK}" stroke-width="2.4"/><line x1="4" y1="-7" x2="4" y2="7" stroke="${INK}" stroke-width="2.4"/>
          </g></g>`).join('')}</g>`;
        }
        break;

      case 5: // JUNY: Sant Joan Bonfires + Big Fireworks Over the Sea!
        if (st >= 1) {
          out += `<g class="stage-pop" transform="translate(180 ${gy + 6})">
            <rect x="-22" y="4" width="44" height="9" rx="3" fill="#7a4a2a" ${S}/>
            <g class="v-flame"><path d="M-20 5 Q-22 -22 0 -36 Q22 -22 20 5 Z" fill="#ff5a26" ${S}/><path d="M-11 5 Q-12 -11 0 -22 Q12 -11 11 5 Z" fill="#ffd23f"/></g>
          </g>`;
        }
        if (st >= 4) {
          const fy = tall ? 90 : 38;
          const bursts = [[88, fy + 16, '#ffd23f'], [182, fy - 6, '#68f0d8'], [274, fy + 12, '#ff6fb5'], ...(tall ? [[136, fy + 54, '#ff9f1c'], [232, fy + 48, '#a0e7e5']] : [])];
          out += `<g class="stage-pop">${bursts.map(([x, y, col], idx) => `
            <g transform="translate(${x} ${y})"><g class="v-burst" style="animation-delay:${idx * 0.25}s">
              ${[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => `<line x1="0" y1="0" x2="${(Math.cos(a * Math.PI / 180) * (feast ? 26 : 16)).toFixed(1)}" y2="${(Math.sin(a * Math.PI / 180) * (feast ? 26 : 16)).toFixed(1)}" stroke="${col}" stroke-width="2.8" stroke-linecap="round"/>`).join('')}
              <circle r="4" fill="#fff"/>
            </g></g>`).join('')}</g>`;
        }
        break;

      case 6: // JULIOL: Sailboats on turquoise bay + Ice-Cream Cart!
        if (st >= 1) {
          out += `<g class="stage-pop">${[[86, gy - 14, '#e5383b'], [274, gy - 18, '#ff6fb5'], [180, gy - 26, '#ffd23f']].slice(0, st >= 4 ? 3 : 2).map(([x, y, col], i) => `
            <g transform="translate(${x} ${y})"><g class="v-float" style="animation-delay:${i * 0.3}s">
              <path d="M-19 5 H19 L13 13 H-13 Z" fill="${col}" ${S}/>
              <polygon points="0,5 0,-22 17,2" fill="#fff" ${S}/><polygon points="-2,5 -2,-16 -13,2" fill="#ffe08a" ${S}/>
            </g></g>`).join('')}</g>`;
        }
        if (st >= 4) {
          out += `<g class="stage-pop" transform="translate(180 ${gy + 4})"><g class="v-hop">
            <rect x="-22" y="-2" width="44" height="16" rx="4" fill="#ff9ec7" ${S}/>
            <circle cx="-12" cy="16" r="6" fill="#fff" ${S}/><circle cx="12" cy="16" r="6" fill="#fff" ${S}/>
            <polygon points="-8,-2 8,-2 0,-26" fill="#fff2a6" ${S}/>
            <circle cx="-8" cy="-10" r="8" fill="#8ef0d0" ${S}/><circle cx="8" cy="-10" r="8" fill="#ff6fb5" ${S}/><circle cx="0" cy="-19" r="8" fill="#ffd23f" ${S}/>
          </g></g>`;
        }
        break;

      case 7: // AGOST: Mediterranean Cove, Striped Parasols, Swimmers & Watermelon!
        if (st >= 1) {
          out += `<g class="stage-pop">
            <path d="M16 ${gy - 12} q22 -6 44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
            ${[96, 266].map((x, i) => `<g transform="translate(${x} ${gy + 4})">
              <line x1="0" y1="-22" x2="0" y2="14" stroke="${INK}" stroke-width="3"/>
              <path d="M-26 -14 Q0 -40 26 -14 Z" fill="${i ? '#2ec4b6' : '#ff595e'}" ${S}/>
              <path d="M-9 -14 Q0 -38 9 -14 Z" fill="#fff" ${S}/>
            </g>`).join('')}
          </g>`;
        }
        if (st >= 4) {
          out += `<g class="stage-pop" transform="translate(180 ${gy + 6})"><g class="v-hop">
            <path d="M-28 0 A28 28 0 0 0 28 0 Z" fill="#2ec4b6" ${S}/>
            <path d="M-22 0 A22 22 0 0 0 22 0 Z" fill="#ff595e"/>
            <circle cx="-9" cy="6" r="2" fill="${INK}"/><circle cx="0" cy="10" r="2" fill="${INK}"/><circle cx="9" cy="6" r="2" fill="${INK}"/>
          </g></g>`;
        }
        break;

      case 8: // SETEMBRE: Grape Harvest & la festa del Vermar!
        if (st >= 1) {
          out += `<g class="stage-pop">${[116, 244].map((x) => `<g transform="translate(${x} ${gy + 4})">
            <path d="M-20 0 H20 L15 16 H-15 Z" fill="#c98b49" ${S}/>
            ${[[-8, -4], [0, -7], [8, -4], [-4, 1], [4, 1]].map(([gx, gy2]) => `<circle cx="${gx}" cy="${gy2}" r="5.5" fill="#7b2cbf" stroke="${INK}" stroke-width="1.6"/>`).join('')}
          </g>`).join('')}</g>`;
        }
        if (st >= 4) {
          // Big wooden grape barrel + giant bouncing purple grape cluster!
          out += `<g class="stage-pop" transform="translate(180 ${gy + 4})">
            <rect x="-24" y="-8" width="48" height="24" rx="5" fill="#a86a38" ${S}/>
            <line x1="-24" y1="0" x2="24" y2="0" stroke="${INK}" stroke-width="2.5"/><line x1="-24" y1="9" x2="24" y2="9" stroke="${INK}" stroke-width="2.5"/>
            <g class="v-hop">
              <path d="M-12 -22 q12 -10 22 -2" fill="none" stroke="#3fa34d" stroke-width="3.5" stroke-linecap="round"/>
              ${[[-9, -14], [0, -14], [9, -14], [-5, -6], [5, -6], [0, 1]].map(([gx, gy2]) => `<circle cx="${gx}" cy="${gy2}" r="6" fill="#9d4edd" stroke="${INK}" stroke-width="1.7"/>`).join('')}
            </g>
          </g>`;
        }
        break;

      case 9: // OCTUBRE: Les Verges — Flying Golden Bunyols & Guitar Serenades!
        if (st >= 1) {
          out += `<g class="stage-pop" transform="translate(180 ${gy + 10})">
            <ellipse cx="0" cy="4" rx="34" ry="8" fill="#fff" ${S}/>
            ${[[-16, -2], [0, -1], [16, -2], [-8, -12], [8, -12], [0, -21]].map(([bx, by]) => `
              <g transform="translate(${bx} ${by})"><circle r="8.5" fill="#e89b3c" ${S}/><circle r="3" fill="#fff2d6"/></g>`).join('')}
          </g>`;
        }
        if (st >= 4) {
          // Flying bunyols soaring into the air + carnations + musical notes!
          const fy = tall ? 130 : 76;
          out += `<g class="stage-pop">
            ${[[114, fy, 0], [180, fy - 18, 0.2], [248, fy + 4, 0.4]].map(([x, y, del]) => `
              <g transform="translate(${x} ${y})"><g class="v-hop" style="animation-delay:${del}s">
                <circle r="10" fill="#f3a63b" ${S}/><circle r="3.4" fill="#fff4d6"/>
                <circle cx="-5" cy="-4" r="1.4" fill="#fff"/><circle cx="5" cy="2" r="1.4" fill="#fff"/>
              </g></g>`).join('')}
            <text x="86" y="${gy - 22}" font-size="18" class="v-float">🎶</text>
            <text x="256" y="${gy - 24}" font-size="18" class="v-float">🎸</text>
          </g>`;
        }
        break;

      case 10: // NOVEMBRE: Tots Sants — Glowing Chestnut Brazier & Swirling Golden Leaves!
        if (st >= 1) {
          out += `<g class="stage-pop" transform="translate(180 ${gy + 4})">
            <path d="M-24 2 H24 L18 20 H-18 Z" fill="#4f4a63" ${S}/>
            <ellipse cx="0" cy="2" rx="24" ry="6.5" fill="#ff7043" ${S}/>
          </g>`;
        }
        if (st >= 4) {
          out += `<g class="stage-pop" transform="translate(180 ${gy + 2})"><g class="v-hop">
            ${[[-12, -2], [0, -6], [12, -2], [-6, -12], [6, -12]].map(([cx, cy]) =>
              `<path d="M${cx - 6} ${cy + 2} q6 -13 12 0 q-6 5 -12 0 z" fill="#7a3e1d" ${S}/>`).join('')}
          </g></g>`;
        }
        if (st >= 5) {
          out += `<g class="v-drift">
            ${[[66, 56, '#e87a24'], [126, 38, '#f2b705'], [234, 42, '#d64527'], [294, 62, '#e87a24'], [182, 52, '#f2b705']].map(([x, y, c]) =>
              `<ellipse cx="${x}" cy="${y + (tall ? 58 : 0)}" rx="8" ry="4.5" fill="${c}" stroke="${INK}" stroke-width="1.5" transform="rotate(-18 ${x} ${y + (tall ? 58 : 0)})"/>`).join('')}
          </g>`;
        }
        break;

      default: // 11 DESEMBRE: Glowing Pessebre + Bethlehem Star + Giant Christmas Tree & Snow!
        if (st >= 1) {
          out += `<g class="stage-pop" transform="translate(180 ${gy + 2})">
            <path d="M-36 18 V-8 L0 -30 L36 -8 V18 Z" fill="#c9935b" ${S}/>
            <path d="M-28 18 V-4 L0 -22 L28 -4 V18 Z" fill="#4a3859"/>
          </g>`;
        }
        if (st >= 4) {
          out += `<g class="stage-pop">
            <path class="v-twinkle" d="M180 ${tall ? 76 : 22} l6 13 l14 2 l-10 9 l3 14 l-13 -7 l-13 7 l3 -14 l-10 -9 l14 -2 z" fill="#ffd23f" ${S}/>
            <g transform="translate(180 ${gy + 2})">
              <circle cx="-12" cy="4" r="5.5" fill="#ffd9b8" ${S}/><circle cx="12" cy="4" r="5.5" fill="#ffd9b8" ${S}/>
              <ellipse cx="0" cy="13" rx="10" ry="5" fill="#ffd23f" ${S}/><circle cx="0" cy="9" r="4" fill="#ffd9b8" ${S}/>
            </g>
            <g transform="translate(268 ${gy - 2})">
              <rect x="-5" y="10" width="10" height="12" fill="#7a4a2a" ${S}/>
              <polygon points="0,-30 -20,12 20,12" fill="#2d8a4e" ${S}/>
              <circle class="v-twinkle" cx="-6" cy="-8" r="3" fill="#ff595e"/><circle class="v-twinkle" cx="7" cy="0" r="3" fill="#ffd23f"/><circle class="v-twinkle" cx="-7" cy="5" r="3" fill="#68c5ff"/>
            </g>
          </g>`;
        }
        if (st >= 5) {
          out += `<g class="v-drift">
            ${[[54, 42], [116, 62], [188, 48], [248, 36], [306, 56], [84, 84], [278, 86]].map(([x, y]) =>
              `<circle cx="${x}" cy="${y + (tall ? 54 : 0)}" r="3.6" fill="#fff"/>`).join('')}
          </g>`;
        }
        break;
    }

    return `<g class="${cls}">${out}</g>`;
  }

  function villageSVG(monthIdx, opts) {
    const o = opts || {};
    const m = ((monthIdx % 12) + 12) % 12;
    const p = PAL[m];
    const feast = !!o.feast;
    const gold = !!o.gold;
    const tall = !!o.tall;
    const st = typeof o.stage === 'number' ? o.stage : (feast ? 6 : 4);
    const oReact = o.react || 0;
    const id = `vs${++uid}`;
    const H = tall ? 460 : 170;
    const yOff = tall ? 260 : 0;

    const sky1 = gold ? p.n1 : p.d1;
    const sky2 = gold ? p.n2 : p.d2;
    const hill1 = gold ? '#2e2d5c' : p.h1;
    const hill2 = gold ? '#3f3d70' : p.h2;
    const ground = gold ? '#36355e' : p.g;
    const winFill = gold || st >= 2 || m === 11 || m === 5 || m === 0 ? '#ffe066' : '#8ecae6';

    return `<svg class="village-svg${feast ? ' is-feast' : ''}${gold ? ' is-gold' : ''}${tall ? ' is-tall' : ''}" viewBox="0 0 360 ${H}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${sky1}"/><stop offset="100%" stop-color="${sky2}"/>
        </linearGradient>
      </defs>
      <rect width="360" height="${H}" fill="url(#${id}sky)"/>
      ${gold ? `<g class="v-twinkle">
        ${[[40, 26], [112, 18], [198, 24], [274, 16], [326, 36], [76, 58], [238, 52], [308, 72], ...(tall ? [[54, 110], [150, 96], [286, 118]] : [])].map(([x, y], i) =>
          `<circle cx="${x}" cy="${y}" r="${i % 2 ? 2.4 : 1.8}" fill="${i % 3 ? '#fff3b0' : '#ffd23f'}"/>`).join('')}
      </g>` : `<circle cx="48" cy="${tall ? 54 : 32}" r="${tall ? 24 : 16}" fill="${p.sun}" ${S}/>`}
      ${!gold ? `<g fill="rgba(255,255,255,.78)">
        <ellipse cx="144" cy="${tall ? 64 : 30}" rx="24" ry="10"/><ellipse cx="160" cy="${tall ? 60 : 26}" rx="17" ry="8"/>
        <ellipse cx="294" cy="${tall ? 72 : 34}" rx="22" ry="9"/><ellipse cx="310" cy="${tall ? 68 : 30}" rx="15" ry="7"/>
      </g>` : ''}
      <!-- Serra de Tramuntana hills -->
      <path d="M0 ${122 + yOff} Q64 ${72 + yOff} 134 ${104 + yOff} Q206 ${64 + yOff} 278 ${100 + yOff} Q324 ${76 + yOff} 360 ${102 + yOff} V${H} H0 Z" fill="${hill1}"/>
      <path d="M0 ${130 + yOff} Q96 ${94 + yOff} 184 ${118 + yOff} Q276 ${92 + yOff} 360 ${120 + yOff} V${H} H0 Z" fill="${hill2}"/>
      ${p.sea ? `<rect x="0" y="${118 + yOff}" width="360" height="${H - (118 + yOff)}" fill="${gold ? p.seaN : p.seaD}"/>` : ''}
      <!-- Village plaza ground -->
      <path d="M0 ${136 + yOff} Q180 ${122 + yOff} 360 ${136 + yOff} V${H} H0 Z" fill="${ground}" stroke="${INK}" stroke-width="2"/>
      <!-- Mallorcan stone houses & bell tower -->
      <g ${S}>
        <rect x="16" y="${94 + yOff}" width="46" height="36" rx="3" fill="#f7e3c6"/>
        <polygon points="11,${94 + yOff} 39,${74 + yOff} 67,${94 + yOff}" fill="#d96b43"/>
        <rect x="26" y="${104 + yOff}" width="10" height="12" rx="2" fill="${winFill}"/><rect x="44" y="${104 + yOff}" width="10" height="12" rx="2" fill="${winFill}"/>
        <rect x="70" y="${62 + yOff}" width="28" height="66" rx="3" fill="#f0d6b2"/>
        <polygon points="67,${62 + yOff} 84,${44 + yOff} 101,${62 + yOff}" fill="#c95936"/>
        <path d="M78 ${86 + yOff} v-10 a6 6 0 0 1 12 0 v10 z" fill="#4f4a63"/><circle cx="84" cy="${81 + yOff}" r="3.5" fill="#ffd23f"/>
        <rect x="264" y="${90 + yOff}" width="42" height="38" rx="3" fill="#fae8cd"/>
        <polygon points="259,${90 + yOff} 285,${72 + yOff} 311,${90 + yOff}" fill="#d96b43"/>
        <rect x="274" y="${100 + yOff}" width="10" height="12" rx="2" fill="${winFill}"/><rect x="290" y="${100 + yOff}" width="10" height="12" rx="2" fill="${winFill}"/>
        <rect x="308" y="${100 + yOff}" width="36" height="30" rx="3" fill="#f3d8b8"/>
        <polygon points="304,${100 + yOff} 326,${84 + yOff} 348,${100 + yOff}" fill="#c95936"/>
        <rect x="321" y="${109 + yOff}" width="10" height="11" rx="2" fill="${winFill}"/>
      </g>
      ${gold ? `<path d="M56 ${80 + yOff} Q180 ${102 + yOff} 304 ${80 + yOff}" fill="none" stroke="#ffd23f" stroke-width="2.2"/>
        ${[96, 138, 180, 222, 264].map((x) => `<circle class="v-twinkle" cx="${x}" cy="${88 + yOff + (x === 180 ? 3 : 0)}" r="5" fill="#ffd23f" stroke="${INK}" stroke-width="1.4"/>`).join('')}` : ''}
      ${buildMonthLayers(m, st, feast, tall, oReact)}
    </svg>`;
  }

  // ---------- 12-Month Wheel of the Year SVG ----------
  const SEASON_COLORS = { winter: '#cde7ff', spring: '#d6f5c9', summer: '#ffebb0', autumn: '#ffd6b0' };
  const SEASON_RIM = { winter: '#5aa9e6', spring: '#52b788', summer: '#ffb703', autumn: '#e76f51' };

  function polar(deg, r) {
    const rad = ((deg - 90) * Math.PI) / 180;
    return [Math.cos(rad) * r, Math.sin(rad) * r];
  }
  function wedgePath(a0, a1, rIn, rOut) {
    const [x1, y1] = polar(a0, rOut), [x2, y2] = polar(a1, rOut);
    const [x3, y3] = polar(a1, rIn), [x4, y4] = polar(a0, rIn);
    const large = a1 - a0 > 180 ? 1 : 0;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOut} ${rOut} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rIn} ${rIn} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
  }

  function wheelSVG(opts) {
    const o = opts || {};
    const lang = o.lang || 'ca';
    const selected = o.selected || 0;
    const nowM = o.nowM;
    const hideIcons = !!o.hideIcons;
    const doneSet = o.doneSet || new Set();
    const rot = -selected * 30;
    const wedges = [];

    for (let m = 0; m < 12; m++) {
      const a0 = m * 30 - 15, a1 = m * 30 + 15, mid = m * 30;
      const s = D.MONTH_SEASON[m];
      const [lx, ly] = polar(mid, 96);
      const [ix, iy] = polar(mid, 63);
      const [dx, dy] = polar(mid, 126);
      const isOn = m === selected;
      const abbr = D.MONTHS_SHORT[lang][m];
      const icon = D.VILLAGE_MONTHS[m].icon;
      wedges.push(`<g class="wheel-wedge${isOn ? ' on' : ''}" data-m="${m}" role="button" tabindex="0" aria-label="${D.MONTHS[lang][m]}">
        <path d="${wedgePath(a0, a1, 34, 134)}" fill="${isOn ? '#ffe066' : SEASON_COLORS[s]}" stroke="${INK}" stroke-width="2.4"/>
        <path d="${wedgePath(a0, a1, 120, 134)}" fill="${SEASON_RIM[s]}" stroke="${INK}" stroke-width="2"/>
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
          font-size="13.5" font-weight="700" fill="${INK}" font-family="Fredoka, sans-serif"
          transform="rotate(${mid} ${lx.toFixed(1)} ${ly.toFixed(1)})">${abbr}</text>
        ${!hideIcons ? `<text x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
          font-size="16" transform="rotate(${mid} ${ix.toFixed(1)} ${iy.toFixed(1)})">${icon}</text>` : ''}
        ${nowM === m ? `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.8" fill="#ff4d8d" stroke="#fff" stroke-width="1.6"/>` : ''}
        ${doneSet.has(m) && nowM !== m ? `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4" fill="#2ec4b6" stroke="#fff" stroke-width="1.4"/>` : ''}
      </g>`);
    }
    return `<svg class="year-wheel-svg" viewBox="-146 -152 292 298" xmlns="http://www.w3.org/2000/svg">
      <g class="wheel-rotor" style="transform: rotate(${rot}deg)">
        <circle r="136" fill="${INK}" opacity=".14" cy="4"/>
        ${wedges.join('')}
        <circle r="34" fill="#fff" stroke="${INK}" stroke-width="3"/>
        <circle r="24" fill="#ffe066" stroke="${INK}" stroke-width="2.2"/>
        <text x="0" y="1" text-anchor="middle" dominant-baseline="central" font-size="22">☀️</text>
      </g>
      <polygon points="0,-125 -12,-148 12,-148" fill="#e5383b" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    </svg>`;
  }

  // ---------- 4-Season Spinnable Wheel SVG (Level 5 season questions, no month clues inside!) ----------
  function seasonWheelSVG(opts) {
    const o = opts || {};
    const lang = o.lang || 'ca';
    const selectedIdx = o.selectedIdx || 0;
    const rot = -selectedIdx * 90;
    const wedges = D.SEASONS.map((s, idx) => {
      const a0 = idx * 90 - 45, a1 = idx * 90 + 45, mid = idx * 90;
      const [lx, ly] = polar(mid, 96);
      const [ix, iy] = polar(mid, 60);
      const isOn = idx === selectedIdx;
      const name = D.SEASON_NAME[s][lang];
      const capName = name.charAt(0).toUpperCase() + name.slice(1);
      return `<g class="wheel-wedge${isOn ? ' on' : ''}" data-m="${idx}" data-season="${s}" role="button" tabindex="0" aria-label="${capName}">
        <path d="${wedgePath(a0, a1, 30, 134)}" fill="${isOn ? '#ffe066' : SEASON_COLORS[s]}" stroke="${INK}" stroke-width="2.8"/>
        <path d="${wedgePath(a0, a1, 118, 134)}" fill="${SEASON_RIM[s]}" stroke="${INK}" stroke-width="2.2"/>
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
          font-size="14" font-weight="700" fill="${INK}" font-family="Fredoka, sans-serif"
          transform="rotate(${mid} ${lx.toFixed(1)} ${ly.toFixed(1)})">${capName}</text>
        <text x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
          font-size="24" transform="rotate(${mid} ${ix.toFixed(1)} ${iy.toFixed(1)})">${D.SEASON_ICON[s]}</text>
      </g>`;
    });
    return `<svg class="year-wheel-svg season-wheel-svg" viewBox="-146 -152 292 298" xmlns="http://www.w3.org/2000/svg">
      <g class="wheel-rotor" style="transform: rotate(${rot}deg)">
        <circle r="136" fill="${INK}" opacity=".14" cy="4"/>
        ${wedges.join('')}
        <circle r="30" fill="#fff" stroke="${INK}" stroke-width="3"/>
        <text x="0" y="1" text-anchor="middle" dominant-baseline="central" font-size="22">🌍</text>
      </g>
      <polygon points="0,-125 -12,-148 12,-148" fill="#e5383b" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    </svg>`;
  }

  // ---------- Animated Daily Village Vignette (90px tall picture on the tear-off screen!) ----------
  function dailyVignetteSVG(artKey, monthIdx) {
    const id = `dv${++uid}`;
    if (artKey === 'feast' || String(artKey || '').startsWith('eve-')) {
      return villageSVG(monthIdx || 0, { stage: 5, feast: true, gold: false });
    }
    let inner = '';
    switch (artKey) {
      case 'cat':
        inner = `<rect width="140" height="92" fill="#d9f0ff"/>
          <circle cx="116" cy="22" r="14" fill="#ffd942" ${S}/>
          <rect x="0" y="58" width="140" height="34" fill="#e6cfa8" ${S}/>
          <line x1="0" y1="74" x2="140" y2="74" stroke="#bfa278" stroke-width="2"/>
          <g transform="translate(68 48)"><g class="v-hop-soft">
            <path class="v-sway" d="M22 6 q14 -8 12 -18" fill="none" stroke="#f49739" stroke-width="6" stroke-linecap="round"/>
            <ellipse cx="0" cy="8" rx="22" ry="13" fill="#f49739" ${S}/>
            <circle cx="-18" cy="-2" r="13" fill="#f7a952" ${S}/>
            <polygon points="-28,-11 -24,-22 -16,-13" fill="#f49739" ${S}/><polygon points="-16,-13 -9,-22 -6,-10" fill="#f49739" ${S}/>
            <path d="M-24 -2 q3 2 6 0 M-14 -2 q3 2 6 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
            <circle cx="-18" cy="2" r="2" fill="#ff758f"/>
          </g></g>`;
        break;
      case 'baker':
        inner = `<rect width="140" height="92" fill="#fff2de"/>
          <rect x="0" y="64" width="140" height="28" fill="#dfc49d" ${S}/>
          <path d="M12 66 V22 a26 26 0 0 1 52 0 V66 Z" fill="#c95936" ${S}/>
          <path d="M22 66 V30 a16 16 0 0 1 32 0 V66 Z" fill="#ffe08a"/>
          <g transform="translate(92 52)"><g class="v-hop">
            <rect x="-12" y="0" width="24" height="26" rx="6" fill="#fff" ${S}/>
            <circle cx="0" cy="-12" r="12" fill="#ffd9b8" ${S}/>
            <path d="M-12 -20 q-2 -11 6 -11 q6 -5 12 0 q8 0 6 11 z" fill="#fff" ${S}/>
            <circle cx="-4" cy="-12" r="1.8" fill="${INK}"/><circle cx="4" cy="-12" r="1.8" fill="${INK}"/>
            <path d="M-4 -7 q4 4 8 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
            <!-- Steaming tray of golden ensaïmades -->
            <rect x="-34" y="6" width="38" height="6" rx="2" fill="#8d5a3b" ${S}/>
            <ellipse cx="-22" cy="3" rx="10" ry="5" fill="#e8a23c" ${S}/><ellipse cx="-8" cy="3" rx="9" ry="5" fill="#f3bd5b" ${S}/>
            <path class="v-float" d="M-24 -8 q3 -5 0 -10 M-10 -9 q3 -5 0 -10" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
          </g></g>`;
        break;
      case 'almond':
        inner = `<rect width="140" height="92" fill="#d8f0ff"/>
          <path d="M0 72 Q70 60 140 72 V92 H0 Z" fill="#a8e69a" ${S}/>
          <rect x="26" y="42" width="12" height="44" rx="4" fill="#8d5a3b" ${S}/>
          <g transform="translate(34 38)"><g class="v-sway">
            <circle cx="0" cy="-6" r="22" fill="#ffd6e7" ${S}/><circle cx="18" cy="2" r="16" fill="#fff" ${S}/>
            <circle cx="-12" cy="4" r="14" fill="#ffeaf3" ${S}/><circle cx="4" cy="-6" r="4" fill="#ff9ec7"/>
          </g></g>
          <g class="v-drift"><ellipse cx="86" cy="30" rx="5" ry="3" fill="#ffb8d6" ${S}/><ellipse cx="114" cy="48" rx="5" ry="3" fill="#fff" ${S}/></g>`;
        break;
      case 'poppy':
        inner = `<rect width="140" height="92" fill="#dcf4ff"/>
          <rect x="0" y="62" width="140" height="30" fill="#9ae086" ${S}/>
          ${[[32, 56, '#e5383b'], [70, 52, '#fff'], [108, 56, '#e5383b']].map(([x, y, col], i) => `<g transform="translate(${x} ${y})"><g class="v-sway" style="animation-delay:${i * 0.2}s">
            <line x1="0" y1="0" x2="0" y2="26" stroke="#2d8a4e" stroke-width="3.5"/>
            <circle cx="0" cy="-4" r="12" fill="${col}" ${S}/><circle cx="0" cy="-4" r="4.5" fill="${col === '#fff' ? '#ffd23f' : INK}"/>
          </g></g>`).join('')}`;
        break;
      case 'berry':
        inner = `<rect width="140" height="92" fill="#fff3e0"/>
          <rect x="0" y="64" width="140" height="28" fill="#e6c89c" ${S}/>
          <g transform="translate(70 58)"><g class="v-hop-soft">
            <path d="M-34 0 H34 L26 24 H-26 Z" fill="#c98b49" ${S}/>
            ${[[-16, -6], [0, -10], [16, -6], [-8, -16], [9, -15]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="8" fill="#e5383b" ${S}/><path d="M-4 -7 l4 4 l4 -4" fill="#2d8a4e"/></g>`).join('')}
          </g></g>`;
        break;
      case 'sunflower':
        inner = `<rect width="140" height="92" fill="#b8e8ff"/>
          <circle cx="118" cy="20" r="13" fill="#ffd23f" ${S}/>
          <rect x="0" y="64" width="140" height="28" fill="#8fd682" ${S}/>
          ${[36, 76, 112].map((x, i) => `<g transform="translate(${x} ${50 + (i % 2) * 4})"><g class="v-sway" style="animation-delay:${i * 0.2}s">
            <line x1="0" y1="0" x2="0" y2="30" stroke="#2d8a4e" stroke-width="4"/>
            <circle cx="0" cy="-4" r="15" fill="#ffd23f" ${S}/><circle cx="0" cy="-4" r="7" fill="#7a4a2a" ${S}/>
          </g></g>`).join('')}`;
        break;
      case 'orange':
        inner = `<rect width="140" height="92" fill="#d4f0ff"/>
          <rect x="0" y="68" width="140" height="24" fill="#e6d6bc" ${S}/>
          <rect x="63" y="44" width="14" height="34" fill="#8d5a3b" ${S}/>
          <g transform="translate(70 36)"><g class="v-sway">
            <circle cx="0" cy="-4" r="28" fill="#3fa34d" ${S}/>
            ${[[-14, -10], [12, -12], [-6, 6], [14, 4], [0, -20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#ff9f1c" ${S}/>`).join('')}
          </g></g>`;
        break;
      case 'clouds':
        inner = `<rect width="140" height="92" fill="#9cd8ff"/>
          <path d="M0 68 Q40 42 84 62 Q114 44 140 64 V92 H0 Z" fill="#6cc276" ${S}/>
          <g transform="translate(46 30)"><g class="v-float">
            <circle cx="-12" cy="4" r="11" fill="#fff" ${S}/><circle cx="2" cy="-2" r="13" fill="#fff" ${S}/><circle cx="15" cy="4" r="10" fill="#fff" ${S}/>
            <circle cx="21" cy="7" r="6" fill="#5c5670" ${S}/><circle cx="23" cy="6" r="1.4" fill="#fff"/>
          </g></g>
          <g transform="translate(106 24)"><g class="v-float" style="animation-delay:.4s">
            <circle cx="-8" cy="3" r="9" fill="#fff" ${S}/><circle cx="4" cy="-1" r="10" fill="#fff" ${S}/><circle cx="13" cy="3" r="8" fill="#fff" ${S}/>
          </g></g>`;
        break;
      case 'bee':
      case 'butterfly':
      case 'robin':
      case 'swallow':
        inner = `<rect width="140" height="92" fill="#d2f0ff"/>
          <rect x="0" y="68" width="140" height="24" fill="#9be08c" ${S}/>
          ${artKey === 'swallow' ? `<rect x="14" y="24" width="32" height="68" fill="#f0d6b2" ${S}/><polygon points="10,24 30,8 50,24" fill="#c95936" ${S}/>` : ''}
          <g transform="translate(76 42)"><g class="v-float">
            <ellipse cx="-10" cy="-12" rx="12" ry="8" fill="${artKey === 'butterfly' ? '#4cc9f0' : '#fff'}" ${S}/>
            <ellipse cx="10" cy="-12" rx="12" ry="8" fill="${artKey === 'butterfly' ? '#4cc9f0' : '#fff'}" ${S}/>
            <ellipse cx="0" cy="2" rx="16" ry="11" fill="${artKey === 'bee' ? '#ffd23f' : artKey === 'robin' ? '#e5383b' : '#5a4fcf'}" ${S}/>
            ${artKey === 'bee' ? `<line x1="-4" y1="-8" x2="-4" y2="12" stroke="${INK}" stroke-width="3.5"/><line x1="5" y1="-8" x2="5" y2="12" stroke="${INK}" stroke-width="3.5"/>` : ''}
            <circle cx="-8" cy="0" r="2.2" fill="${INK}"/>
          </g></g>
          <text x="108" y="34" font-size="16" class="v-hop">🎵</text>`;
        break;
      case 'boat':
      case 'waves':
        inner = `<rect width="140" height="92" fill="#9ee0ff"/>
          <circle cx="114" cy="20" r="13" fill="#ffd23f" ${S}/>
          <rect x="0" y="54" width="140" height="38" fill="#1cb5cb" ${S}/>
          <path d="M4 72 q14 -5 28 0 t28 0 t28 0 t28 0 t28 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
          ${artKey === 'boat' ? `<g transform="translate(68 54)"><g class="v-float">
            <path d="M-28 0 H28 L20 12 H-20 Z" fill="#e5383b" ${S}/>
            <polygon points="0,0 0,-34 24,-3" fill="#fff" ${S}/><polygon points="-3,0 -3,-24 -18,-3" fill="#ffe08a" ${S}/>
          </g></g>` : `<g class="v-twinkle"><circle cx="42" cy="64" r="3" fill="#fff"/><circle cx="76" cy="60" r="3.5" fill="#fff"/><circle cx="104" cy="66" r="2.6" fill="#fff"/></g>`}`;
        break;
      case 'icecream':
        inner = `<rect width="140" height="92" fill="#d8f4ff"/>
          <rect x="0" y="66" width="140" height="26" fill="#f2dcb8" ${S}/>
          <g transform="translate(70 58)"><g class="v-hop-soft">
            <rect x="-26" y="-2" width="52" height="22" rx="5" fill="#ff9ec7" ${S}/>
            <circle cx="-14" cy="22" r="7" fill="#ffd23f" ${S}/><circle cx="14" cy="22" r="7" fill="#ffd23f" ${S}/>
            <polygon points="-10,-2 10,-2 0,-30" fill="#e8a956" ${S}/>
            <circle cx="-7" cy="-12" r="8" fill="#8ef0d0" ${S}/><circle cx="7" cy="-12" r="8" fill="#ff6fb5" ${S}/><circle cx="0" cy="-23" r="8" fill="#ffd23f" ${S}/>
          </g></g>`;
        break;
      case 'melon':
        inner = `<rect width="140" height="92" fill="#fff3c4"/>
          <rect x="0" y="64" width="140" height="28" fill="#8fd682" ${S}/>
          <g transform="translate(70 54)"><g class="v-hop-soft">
            <path d="M-36 0 A36 36 0 0 0 36 0 Z" fill="#2ec4b6" ${S}/>
            <path d="M-29 0 A29 29 0 0 0 29 0 Z" fill="#ff595e"/>
            <circle cx="-10" cy="9" r="2.6" fill="${INK}"/><circle cx="0" cy="14" r="2.6" fill="${INK}"/><circle cx="10" cy="9" r="2.6" fill="${INK}"/>
          </g></g>`;
        break;
      case 'pine':
        inner = `<rect width="140" height="92" fill="#a8e2ff"/>
          <circle cx="116" cy="20" r="12" fill="#ffd23f" ${S}/>
          <path d="M0 68 Q70 52 140 68 V92 H0 Z" fill="#74c67a" ${S}/>
          ${[38, 86].map((x, i) => `<g transform="translate(${x} ${52 - i * 4})">
            <rect x="-4" y="6" width="8" height="22" fill="#7a4a2a" ${S}/>
            <polygon points="0,-24 -20,10 20,10" fill="#2d8a4e" ${S}/>
          </g>`).join('')}
          <text x="58" y="34" font-size="16" class="v-hop">🎵</text>`;
        break;
      case 'kite':
        inner = `<rect width="140" height="92" fill="#a8dcff"/>
          <path d="M0 70 Q70 54 140 70 V92 H0 Z" fill="#8fd682" ${S}/>
          <g transform="translate(74 36)"><g class="v-float">
            <path d="M0 20 Q-14 34 -4 48" fill="none" stroke="#ff6fb5" stroke-width="2.6" stroke-dasharray="5 4"/>
            <polygon points="0,-20 16,0 0,20 -16,0" fill="#ffd23f" ${S}/><polygon points="0,-20 16,0 0,0" fill="#e5383b"/>
          </g></g>`;
        break;
      case 'rainbow':
        inner = `<rect width="140" height="92" fill="#bfe6ff"/>
          <path d="M16 78 A54 54 0 0 1 124 78" fill="none" stroke="#ff595e" stroke-width="8"/>
          <path d="M24 78 A46 46 0 0 1 116 78" fill="none" stroke="#ffd23f" stroke-width="8"/>
          <path d="M32 78 A38 38 0 0 1 108 78" fill="none" stroke="#2ec4b6" stroke-width="8"/>
          <path d="M0 74 Q70 62 140 74 V92 H0 Z" fill="#8fd682" ${S}/>`;
        break;
      case 'owl':
      case 'bell':
        inner = `<rect width="140" height="92" fill="${artKey === 'owl' ? '#1c204f' : '#cde8ff'}"/>
          ${artKey === 'owl' ? `<circle class="v-twinkle" cx="24" cy="22" r="3" fill="#ffd23f"/><circle class="v-twinkle" cx="116" cy="24" r="2.6" fill="#fff"/>` : ''}
          <rect x="46" y="28" width="48" height="64" fill="#f0d6b2" ${S}/>
          <polygon points="40,28 70,8 100,28" fill="#c95936" ${S}/>
          <path d="M56 70 v-22 a14 14 0 0 1 28 0 v22 z" fill="#3a335c"/>
          ${artKey === 'owl' ? `<g transform="translate(70 56)"><g class="v-hop-soft">
            <circle cx="0" cy="0" r="11" fill="#b88456" ${S}/>
            <circle cx="-4" cy="-2" r="3.5" fill="#fff"/><circle cx="4" cy="-2" r="3.5" fill="#fff"/>
            <circle cx="-4" cy="-2" r="1.6" fill="${INK}"/><circle cx="4" cy="-2" r="1.6" fill="${INK}"/>
            <polygon points="-2,2 2,2 0,6" fill="#ffd23f"/>
          </g></g>` : `<g transform="translate(70 46)"><g class="v-sway"><path d="M-10 14 Q-10 -6 0 -10 Q10 -6 10 14 Z" fill="#ffd23f" ${S}/><circle cx="0" cy="15" r="3.5" fill="#e89b3c"/></g></g><text x="104" y="34" font-size="16" class="v-hop">🔔</text>`}`;
        break;
      case 'stars':
        inner = `<rect width="140" height="92" fill="#141945"/>
          <path d="M0 74 Q70 58 140 74 V92 H0 Z" fill="#2c315c"/>
          <path d="M28 24 a14 14 0 1 0 14 18 a10 10 0 1 1 -14 -18 z" fill="#ffe066"/>
          <g class="v-twinkle">
            ${[[66, 22, 4.2], [96, 18, 3.2], [116, 36, 4], [80, 42, 3], [52, 44, 2.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f"/>`).join('')}
          </g>`;
        break;
      case 'grape':
        inner = `<rect width="140" height="92" fill="#ffeec8"/>
          <rect x="0" y="64" width="140" height="28" fill="#b5c267" ${S}/>
          <g transform="translate(70 44)"><g class="v-sway">
            <path d="M-14 -18 q14 -10 26 -2" fill="none" stroke="#3fa34d" stroke-width="4" stroke-linecap="round"/>
            ${[[-12, -8], [0, -8], [12, -8], [-6, 2], [6, 2], [0, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#8b3dff" ${S}/>`).join('')}
          </g></g>`;
        break;
      case 'leaves':
        inner = `<rect width="140" height="92" fill="#ffe2c2"/>
          <rect x="0" y="66" width="140" height="26" fill="#d6b07c" ${S}/>
          <g class="v-drift">
            ${[[32, 30, '#e87a24'], [72, 22, '#f2b705'], [108, 34, '#d64527'], [54, 52, '#d64527'], [94, 54, '#e87a24']].map(([x, y, c]) =>
              `<ellipse cx="${x}" cy="${y}" rx="10" ry="5.5" fill="${c}" ${S} transform="rotate(-22 ${x} ${y})"/>`).join('')}
          </g>`;
        break;
      case 'chestnut':
        inner = `<rect width="140" height="92" fill="#ffe6cc"/>
          <rect x="0" y="64" width="140" height="28" fill="#c99b63" ${S}/>
          ${[[48, 56], [74, 48], [98, 58]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="v-hop-soft" style="animation-delay:${i * 0.25}s">
            <path d="M-12 6 q12 -24 24 0 q-12 8 -24 0 z" fill="#7a3e1d" ${S}/><ellipse cx="0" cy="7" rx="8" ry="3.5" fill="#d9a066"/>
          </g></g>`).join('')}`;
        break;
      case 'mushroom':
        inner = `<rect width="140" height="92" fill="#e6f0d8"/>
          <rect x="0" y="66" width="140" height="26" fill="#74b86a" ${S}/>
          ${[[48, 54, 1], [94, 58, 0.8]].map(([x, y, sc]) => `<g transform="translate(${x} ${y}) scale(${sc})"><g class="v-hop-soft">
            <rect x="-8" y="0" width="16" height="20" rx="4" fill="#fff4e0" ${S}/>
            <path d="M-22 2 Q0 -26 22 2 Z" fill="#e5383b" ${S}/>
            <circle cx="-8" cy="-7" r="3.5" fill="#fff"/><circle cx="7" cy="-9" r="3.5" fill="#fff"/><circle cx="0" cy="-2" r="2.8" fill="#fff"/>
          </g></g>`).join('')}`;
        break;
      case 'book':
        inner = `<rect width="140" height="92" fill="#fff0d6"/>
          <rect x="0" y="68" width="140" height="24" fill="#d9a97c" ${S}/>
          <g transform="translate(70 54)"><g class="v-hop-soft">
            <path d="M-36 -14 Q-18 -22 0 -12 Q18 -22 36 -14 V16 Q18 8 0 18 Q-18 8 -36 16 Z" fill="#fff" ${S}/>
            <line x1="0" y1="-12" x2="0" y2="18" stroke="${INK}" stroke-width="2.4"/>
            <line x1="-26" y1="-4" x2="-8" y2="-2" stroke="#8a7fb0" stroke-width="2.2"/><line x1="8" y1="-2" x2="26" y2="-4" stroke="#8a7fb0" stroke-width="2.2"/>
          </g></g>
          <text x="60" y="26" font-size="16" class="v-float">✨</text>`;
        break;
      default: // pumpkin
        inner = `<rect width="140" height="92" fill="#ffe8cc"/>
          <rect x="0" y="64" width="140" height="28" fill="#d6ad78" ${S}/>
          <g transform="translate(70 54)"><g class="v-hop">
            <ellipse cx="-10" cy="4" rx="14" ry="16" fill="#f48c06" ${S}/><ellipse cx="10" cy="4" rx="14" ry="16" fill="#f48c06" ${S}/>
            <ellipse cx="0" cy="4" rx="12" ry="18" fill="#ff9f1c" ${S}/>
            <path d="M-3 -14 q3 -10 8 -8" fill="none" stroke="#2d8a4e" stroke-width="4" stroke-linecap="round"/>
          </g></g>
          <g class="v-drift"><ellipse cx="28" cy="26" rx="7" ry="4" fill="#d64527" ${S}/><ellipse cx="114" cy="30" rx="7" ry="4" fill="#f2b705" ${S}/></g>`;
    }
    return `<svg class="daily-vig-svg is-feast" viewBox="0 0 140 92" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  }

  window.CAL_ART = {
    fullSVG,
    activitySVG, engineSVG, FACE,
    frogSVG,
    villageSVG,
    dailyVignetteSVG,
    wheelSVG,
    seasonWheelSVG,
  };
})();

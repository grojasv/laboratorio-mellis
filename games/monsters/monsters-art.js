// L'escola dels monstres: every drawing and every act (no texts, no page state), so the island's corner can use the same monsters.
//   A.svg(monster, { box, cls, think, asleep, gold })   one monster (old ones too: they lack the new fields). With no eyes chosen it has
//                                           two plain ones; asleep: closed, only while she is still building it. gold: the pupil of ⭐⭐⭐
//   A.icon(kind, id)                        the small picture of an action or a food, for chips and plates
//   A.perform(el, monster, kind, id, opts)  acts it out inside el → Promise: kind 'can' | 'cant' | 'likes' | 'nolikes' | 'feel' | 'wear' | 'alive' | 'wake'
//   A.still(monster, kind, id)              one frozen instant of an act (a photo)
//   A.view([[kind, id]…])                   how much room those acts need: { x0, x1, head } in drawing units
//   A.dr(), A.school(monsters)              Doctora Bombolles; the school with up to six of her monsters at the windows
// The acts move whole layers (transform and opacity only: monsters-acts.css), so several can run at once on a modest phone.
(function () {
  const S = window.MonsterSchool, M = window.Mellis;
  const INK = '#3a3a5c';
  const GREY = '#d9d9e3';     // not painted yet
  const st = (w, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const line = st(4), thin = st(2.5), t = st(2.6);
  const hexOf = (id) => (S.find('color', id) || {}).hex;

  // ---------- One monster ----------
  // The body stands on y = 210 in a 200 × 250 box; the new parts (clothes, feelings) are drawn over the first version's body.
  const EYE_LAYOUT = {
    1: [[100, 92, 22]],
    2: [[76, 92, 15], [124, 92, 15]],
    3: [[68, 98, 13], [100, 80, 13], [132, 98, 13]],
    4: [[62, 100, 11], [87, 84, 11], [113, 84, 11], [138, 100, 11]],
    5: [[60, 104, 10], [80, 86, 10], [100, 76, 10], [120, 86, 10], [140, 104, 10]],
  };
  const ARM_Y = { 2: [148], 4: [126, 160], 6: [112, 140, 168] };
  const BODY = 'M45 205 C30 150 25 80 60 50 C85 28 115 28 140 50 C175 80 170 150 155 205 ' +
    'Q141 194 127 205 Q114 194 100 205 Q86 194 73 205 Q59 194 45 205 Z';
  const BOX = '0 -30 200 250';
  let uid = 0;                // unique clipPath ids: many monsters share one page

  function back(s, fill) {
    if (s.back === 'wings') {
      const wing = 'M64 92 Q30 40 -6 52 Q8 66 4 80 Q16 78 22 92 Q32 86 40 100 Q50 92 64 112 Z';
      return `<g class="wing wl"><path d="${wing}" fill="#4b3a6e" ${line}/></g>` +
        `<g class="wing wr"><path d="${wing}" transform="translate(200 0) scale(-1 1)" fill="#4b3a6e" ${line}/></g>`;
    }
    if (s.back === 'tail') {
      const tail = 'M140 190 Q186 196 190 160 Q192 140 178 134';
      return `<g class="tail"><path d="${tail}" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>` +
        `<path d="${tail}" fill="none" stroke="${fill}" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="M178 134 l-10 -14 l18 2 z" fill="${fill}" ${line}/></g>`;
    }
    return '';
  }

  // Arms carry their sleeve and their glove, so both wave with them.
  function arms(s, fill, wears) {
    return ARM_Y[s.arms || 2].map((y, i) => {
      const r = 28 + i * 8;
      const one = `<g transform="rotate(${r} 34 ${y})"><ellipse cx="34" cy="${y}" rx="12" ry="22" fill="${fill}" ${line}/>` +
        (wears('tshirt') ? `<path d="M19 ${y - 4} Q20 ${y - 25} 34 ${y - 25} Q48 ${y - 25} 49 ${y - 4} Q34 ${y + 3} 19 ${y - 4} Z" fill="#ff6f91" ${line}/>` : '') +
        (wears('dress') ? `<circle cx="36" cy="${y - 13}" r="14" fill="#2ec4b6" ${line}/>` : '') +
        (wears('gloves') ? `<ellipse cx="47" cy="${y + 14}" rx="7" ry="5" transform="rotate(-40 47 ${y + 14})" fill="#ff9f1c" ${thin}/>` +
          `<path d="M20 ${y + 8} h28 v10 a14 14 0 0 1 -28 0 z" fill="#ff9f1c" ${line}/><rect x="17" y="${y + 2}" width="34" height="9" rx="4.5" fill="#fff4d6" ${thin}/>` : '') + '</g>';
      return `<g class="arm al">${one}</g><g class="arm ar"><g transform="translate(200 0) scale(-1 1)">${one}</g></g>`;
    }).join('');
  }

  function top(s, fill) {     // [behind the body, in front of it]
    if (s.top === 'ears') {
      return [`<ellipse cx="42" cy="70" rx="16" ry="28" transform="rotate(-35 42 70)" fill="${fill}" ${line}/>` +
        `<ellipse cx="42" cy="70" rx="7" ry="16" transform="rotate(-35 42 70)" fill="#ffb3d0"/>` +
        `<ellipse cx="158" cy="70" rx="16" ry="28" transform="rotate(35 158 70)" fill="${fill}" ${line}/>` +
        `<ellipse cx="158" cy="70" rx="7" ry="16" transform="rotate(35 158 70)" fill="#ffb3d0"/>`, ''];
    }
    if (s.top === 'horns') {
      return ['', `<path d="M70 56 Q50 30 56 10 Q72 32 88 46 Z" fill="#fff4d6" ${line}/>` +
        `<path d="M130 56 Q150 30 144 10 Q128 32 112 46 Z" fill="#fff4d6" ${line}/>`];
    }
    if (s.top === 'hat') {
      return ['', `<g transform="rotate(-8 100 40)">` +
        `<path d="M72 42 L106 -26 Q110 -30 112 -24 L128 42 Z" fill="#3a2a5c" ${line}/>` +
        `<path d="M76 32 L126 32 L128 42 L72 42 Z" fill="#ff9f1c" ${line}/>` +
        `<ellipse cx="100" cy="44" rx="54" ry="9" fill="#3a2a5c" ${line}/></g>`];
    }
    if (s.top === 'bow') {
      return ['', `<g transform="translate(140 44) rotate(15)">` +
        `<path d="M0 0 L-20 -12 L-20 12 Z M0 0 L20 -12 L20 12 Z" fill="#ff6fb5" ${line}/>` +
        `<circle r="6" fill="#ff6fb5" ${line}/></g>`];
    }
    return ['', ''];
  }

  function pattern(s) {
    if (!s.pattern) return '';
    const id = 'mb' + (++uid);
    const pc = s.pcolor ? hexOf(s.pcolor) : 'rgba(255,255,255,.7)';
    const marks = s.pattern === 'spots'
      ? [[70, 70, 11], [128, 62, 9], [52, 130, 12], [150, 120, 10], [96, 196, 9], [140, 176, 11], [62, 182, 8]]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${pc}" stroke="${INK}" stroke-width="2"/>`).join('')
      : [62, 108, 150, 192].map((y) =>
        `<path d="M20 ${y} Q60 ${y - 10} 100 ${y} T180 ${y} v13 Q140 ${y + 3} 100 ${y + 13} T20 ${y + 13} Z" fill="${pc}" stroke="${INK}" stroke-width="2"/>`).join('');
    return `<clipPath id="${id}"><path d="${BODY}"/></clipPath><g clip-path="url(#${id})">${marks}</g><path d="${BODY}" fill="none" ${line}/>`;
  }

  // T-shirt and trousers follow the body (clipped to it); the dress is wider; the scarf goes over them and the boots stick out below.
  function clothes(wears) {
    let out = '', inside = '';
    if (wears('tshirt')) {
      inside += `<path d="M10 132 Q100 198 190 132 V${wears('trousers') ? 192 : 200} H10 Z" fill="#ff6f91" ${line}/>` +
        `<path d="M10 132 Q100 198 190 132" fill="none" stroke="#fff" stroke-width="3" transform="translate(0 6)"/>`;
    }
    if (wears('trousers')) {
      inside += `<path d="M10 ${wears('tshirt') ? 184 : 174} H190 V215 H10 Z" fill="#3f6fd8" ${line}/><path d="M10 ${wears('tshirt') ? 190 : 181} H190" stroke="#ffd23f" stroke-width="2.5" stroke-dasharray="7 5"/>` +
        `<path d="M100 188 V215" ${line}/><path d="M56 190 q8 8 18 6 M144 190 q-8 8 -18 6" fill="none" ${thin}/><circle cx="100" cy="${wears('tshirt') ? 187 : 178}" r="3.5" fill="#ffd23f" ${thin}/>`;
    }
    if (inside) {
      const id = 'mw' + (++uid);
      out += `<clipPath id="${id}"><path d="${BODY}"/></clipPath><g clip-path="url(#${id})">${inside}</g><path d="${BODY}" fill="none" ${line}/>`;
      if (wears('tshirt')) out += `<path d="M100 0 l3.5 7.2 7.9 1.1 -5.7 5.5 1.3 7.8 -7 -3.7 -7 3.7 1.3 -7.8 -5.7 -5.5 7.9 -1.1 z" transform="translate(${wears('trousers') ? 38 : 0} ${wears('trousers') ? 160 : 173})" fill="#ffd23f" ${st(1.5)}/>`;
    }
    if (wears('dress')) {
      out += `<path d="M36 146 Q100 200 164 146 L186 206 Q172 217 158 207 Q143 218 129 207 Q114 218 100 207 Q86 218 71 207 Q57 218 42 207 Q28 217 14 206 Z" fill="#2ec4b6" ${line}/>` +
        `<path d="M36 146 Q100 200 164 146" fill="none" stroke="#fff" stroke-width="4" transform="translate(0 6)"/>` +
        [[52, 176], [40, 196], [76, 194], [100, 186], [124, 194], [148, 176], [160, 196]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff"/>`).join('');
    }
    if (wears('scarf')) {
      out += `<path d="M124 166 L140 158 L150 200 L130 205 Z" fill="#e5383b" ${line}/><path d="M127.5 180 l16 -5 M130 192 l17 -4" stroke="#fff" stroke-width="5"/>` +
        `<path d="M133 205 v7 M140 203 v7 M147 201 v7" ${thin}/>` +
        `<path d="M29 142 Q100 196 171 142 L173 158 Q100 214 27 158 Z" fill="#e5383b" ${line}/>` +
        `<path d="M50 156 l-3 13 M74 167 l-2 14 M100 171 v14 M126 167 l2 14 M150 156 l3 13" stroke="#fff" stroke-width="6"/>` +
        `<path d="M29 142 Q100 196 171 142 L173 158 Q100 214 27 158 Z" fill="none" ${line}/>`;
    }
    if (wears('boots')) {
      const boot = `<path d="M60 184 h28 v26 q0 6 -6 6 h-34 q-9 0 -9 -7 q0 -7 9 -8 q12 -2 12 -9 z" fill="#ffd23f" ${line}/><path d="M60 192 h28" stroke="${INK}" stroke-width="3"/><path d="M41 211 h46" stroke="#c98b00" stroke-width="3"/>`;
      out += boot + `<g transform="translate(200 0) scale(-1 1)">${boot}</g>`;
    }
    return out;
  }

  // Eyes, brows and mouth. A feeling moves the brows and adds its own signs; the mouth is its own only when she gave it none.
  function face(s) {
    let eyes = '', brows = '', signs = '', under = '';
    const e = s.eyes ? EYE_LAYOUT[s.eyes] : s.asleep ? null : EYE_LAYOUT[2], f = s.feel;
    if (e) {
      eyes = e.map(([x, y, r]) => {
        const pupil = f === 'scared' ? 0.24 : f === 'happy' ? 0.58 : 0.5;
        return `<g class="blink"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3.5"/>` +
          `<circle cx="${x + r * 0.15}" cy="${y + r * 0.2}" r="${r * pupil}" fill="${INK}"/>` +
          `<circle cx="${x + r * 0.35}" cy="${y - r * 0.05}" r="${r * (f === 'happy' ? 0.24 : 0.18)}" fill="#fff"/></g>`;
      }).join('');
    } else if (s.asleep) {
      eyes = `<path d="M64 94 q12 9 24 0 M112 94 q12 9 24 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
    }
    if (f) {
      // where the outer brows go: over the outer eyes (over both halves of a single one)
      const all = e || [[76, 92, 13], [124, 92, 13]], one = all.length === 1;
      const l = one ? [86, all[0][1], 22] : all[0], r = one ? [114, all[0][1], 22] : all[all.length - 1];
      const brow = ([x, y, rr], side, a, b, w) => {           // a = the outer end's height, b = the inner end's
        const h = y - rr - 4, d = one ? 12 : rr + 3;
        return `<path d="M${x - side * d} ${h + a} L${x + side * d} ${h + b}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
      };
      if (f === 'sad') {
        brows = brow(l, 1, 6, -5, 5) + brow(r, -1, 6, -5, 5);
        const drop = (x, y, c) => `<path class="tear ${c}" d="M${x} ${y} q8 12 0 18 q-8 -6 0 -18 z" fill="#7cc7ff" ${thin}/>`;
        signs = drop(l[0] - 4, l[1] + l[2] + 1, '') + drop(r[0] + 4, r[1] + r[2] + 1, 't2');
      } else if (f === 'angry') {
        brows = brow(l, 1, -7, 8, 7) + brow(r, -1, -7, 8, 7);
        under = `<circle cx="56" cy="126" r="11" fill="#ff3b3b" opacity=".55"/><circle cx="144" cy="126" r="11" fill="#ff3b3b" opacity=".55"/>`;
        const puff = (x, d) => `<g class="puff"><path d="M${x} 44 q${d * 4} -14 ${d * 14} -10 q${d * 10} -12 ${d * 16} 0 q${d * 12} 2 ${d * 4} 12 q${-d * 16} 8 ${-d * 34} -2 z" fill="#fff" ${thin}/></g>`;
        signs = puff(38, -1) + puff(162, 1);
      } else if (f === 'scared') {
        brows = brow(l, 1, 1, -7, 4) + brow(r, -1, 1, -7, 4);
        signs = [[30, 62, 20], [170, 62, -20], [24, 88, 40], [176, 88, -40]].map(([x, y, a]) => `<path class="sweat" d="M${x} ${y} q7 10 0 15 q-7 -5 0 -15 z" transform="rotate(${a} ${x} ${y})" fill="#7cc7ff" ${thin}/>`).join('');
      } else {
        under = `<ellipse cx="56" cy="127" rx="12" ry="8" fill="#ff7aa8" opacity=".75"/><ellipse cx="144" cy="127" rx="12" ry="8" fill="#ff7aa8" opacity=".75"/>`;
        signs = [[22, 44, 1], [178, 40, 1.15], [12, 74, 0.75]].map(([x, y, k], i) => `<g class="love l${i}"><path transform="translate(${x} ${y}) scale(${k})" d="M0 9 l-10 -10 a5.6 5.6 0 0 1 10 -7 a5.6 5.6 0 0 1 10 7 z" fill="#ff4d6d" ${thin}/></g>`).join('');
      }
    }
    let mouth;
    if (s.mouth === 'smile') {
      mouth = `<path d="M70 130 Q100 170 130 130 Z" fill="#5a1a3a" ${line}/><ellipse cx="100" cy="146" rx="12" ry="5" fill="#ff7aa8"/>`;
    } else if (s.mouth === 'teeth') {
      let teeth = '';
      for (let x = 72; x < 128; x += 9.5) teeth += `<path d="M${x} 131 l4.75 10 l4.75 -10 z" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
      mouth = `<g class="chomp"><path d="M70 130 Q100 166 130 130 Z" fill="#5a1a3a" ${line}/>${teeth}</g>`;
    } else if (s.mouth === 'tongue') {
      mouth = `<path class="tongue" d="M92 138 v18 a9 9 0 0 0 18 0 v-18 z" fill="#ff7aa8" ${line}/>` +
        `<path d="M78 134 q22 12 44 0" fill="none" ${line}/>`;
    } else if (f === 'sad') mouth = `<path d="M82 148 q18 -18 36 0" fill="none" ${line}/><path d="M94 153 q6 -4 12 0" fill="none" ${thin}/>`;
    else if (f === 'angry') mouth = `<path d="M78 134 h44 v14 h-44 z" fill="#fff" ${line}/><path d="M78 141 h44 M89 134 v14 M100 134 v14 M111 134 v14" ${thin}/>`;
    else if (f === 'scared') mouth = `<path d="M80 140 q5 -9 10 0 t10 0 t10 0 t10 0" fill="none" ${line}/>`;
    else if (f === 'happy') mouth = `<path d="M76 132 q24 24 48 0" fill="none" ${line}/><path d="M72 134 q3 -6 8 -5 M128 134 q-3 -6 -8 -5" fill="none" ${thin}/>`;
    else mouth = `<path d="M86 138 q14 6 28 0" fill="none" ${line}/>`;
    const cheeks = `<circle cx="58" cy="128" r="7" fill="#ff9ec7" opacity=".6"/><circle cx="142" cy="128" r="7" fill="#ff9ec7" opacity=".6"/>`;
    return [(under || cheeks) + eyes, mouth, brows + (s.quiet ? '' : signs)];
  }

  const crown = `<path d="M58 44 L50 4 L78 22 L100 -10 L122 22 L150 4 L142 44 Q100 58 58 44 Z" fill="#ffd23f" ${line}/><circle cx="100" cy="34" r="7" fill="#ff4d6d" ${thin}/><circle cx="74" cy="36" r="5" fill="#4aa3ff" ${thin}/><circle cx="126" cy="36" r="5" fill="#4aa3ff" ${thin}/>`;

  // What it can do and what it likes, as two thought bubbles over its head: green for yes, red and crossed for no.
  function thoughts(s) {
    const yes = s.can ? ['can', s.can] : s.likes ? ['food', s.likes] : null, no = s.cant ? ['can', s.cant] : s.nolikes ? ['food', s.nolikes] : null;
    const bubble = (it, x, d, good) => `<g class="think"><circle cx="${x + d * 24}" cy="40" r="5" fill="#fff" ${thin}/><circle cx="${x + d * 16}" cy="28" r="7" fill="#fff" ${thin}/>` +
      `<circle cx="${x}" cy="0" r="29" fill="#fff" stroke="${good ? '#2fa866' : '#e5383b'}" stroke-width="6"/><g transform="translate(${x - 21} -21) scale(.875)">${art(it[0], it[1])}</g>` +
      (good ? '' : `<path d="M${x - 19} 19 L${x + 19} -19" stroke="#e5383b" stroke-width="6" stroke-linecap="round"/>`) + '</g>';
    return (yes ? bubble(yes, 4, 1, true) : '') + (no ? bubble(no, 196, -1, false) : '');
  }

  const sizeOf = (s) => ({ small: 0.7, big: 1.14 }[s.size] || 1);
  const grow = (k) => `translate(100 210) scale(${k}) translate(-100 -210)`;   // from its feet up
  function svg(s, { box, cls, think, asleep, gold } = {}) {
    const shine = gold ? 'mg' + (++uid) : '';
    const fill = gold ? `url(#${shine})` : s.color ? hexOf(s.color) || GREY : GREY;
    if (asleep) s = { ...s, asleep };
    const wears = (id) => (s.wear || []).includes(id);
    const [behind, front] = top(s, fill), [eyes, mouth, signs] = face(s);
    const k = sizeOf(s);
    return `<svg viewBox="${box || BOX}" xmlns="http://www.w3.org/2000/svg"${cls ? ` class="${cls}"` : ''}>` +
      (gold ? `<linearGradient id="${shine}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".35" stop-color="#ffd23f"/><stop offset=".55" stop-color="#fff0a0"/><stop offset=".75" stop-color="#f5b400"/><stop offset="1" stop-color="#c98b00"/></linearGradient>` : '') +
      `<g transform="${grow(k)}">${back(s, fill)}${arms(s, fill, wears)}${behind}` +
      `<path d="${BODY}" fill="${fill}" ${line}/>${pattern(s)}<ellipse cx="100" cy="170" rx="34" ry="24" fill="rgba(255,255,255,.28)"/>` +
      `${clothes(wears)}${eyes}${mouth}${front}${gold ? crown : ''}${signs}</g>${think ? thoughts(s) : ''}</svg>`;
  }

  // ---------- Things: actions and foods, each in a 48 × 48 box ----------
  const foot = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${t}/><path d="M${x} ${y - r * 0.45} l${r * 0.43} ${r * 0.31} l${-r * 0.16} ${r * 0.5} h${-r * 0.54} l${-r * 0.16} ${-r * 0.5} z" fill="${INK}"/>` +
    `<path d="M${x} ${y - r * 0.45} V${y - r} M${x + r * 0.43} ${y - r * 0.14} L${x + r * 0.95} ${y - r * 0.31} M${x + r * 0.27} ${y + r * 0.36} L${x + r * 0.59} ${y + r * 0.81} M${x - r * 0.27} ${y + r * 0.36} L${x - r * 0.59} ${y + r * 0.81} M${x - r * 0.43} ${y - r * 0.14} L${x - r * 0.95} ${y - r * 0.31}" ${st(Math.max(1.6, r * 0.15))}/>`;
  const beach = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff5a5a" ${t}/><path d="M${x - r * 0.96} ${y - r * 0.25} Q${x} ${y + r * 0.3} ${x + r * 0.96} ${y - r * 0.25} L${x + r * 0.96} ${y + r * 0.25} Q${x} ${y + r * 0.85} ${x - r * 0.96} ${y + r * 0.25} Z" fill="#fff" ${st(Math.max(1.6, r * 0.12))}/><circle cx="${x - r * 0.35}" cy="${y - r * 0.55}" r="${r * 0.16}" fill="#fff"/>`;
  const THINGS = {
    can: {
      hop: `<path d="M15 44 h18 M15 44 L33 39 L15 34 L33 29" fill="none" ${st(3.4)}/><path d="M12 27 C9 13 14 3 24 3 C34 3 39 13 36 27 q-4 -3 -8 0 q-4 3 -8 0 q-4 -3 -8 0 z" fill="#6fd36f" ${t}/><circle cx="19" cy="14" r="4" fill="#fff" ${st(1.8)}/><circle cx="29" cy="14" r="4" fill="#fff" ${st(1.8)}/><circle cx="19.5" cy="14.5" r="1.8" fill="${INK}"/><circle cx="29.5" cy="14.5" r="1.8" fill="${INK}"/><path d="M4 34 V22 M1 25 l3 -4 l3 4 M44 34 V22 M41 25 l3 -4 l3 4" fill="none" ${st(3, '#2fa866')}/>`,
      climb: `<path d="M14 45 L18 3 M34 45 L30 3" ${st(7)}/><path d="M14 45 L18 3 M34 45 L30 3" ${st(3, '#e8a75a')}/>` +
        [11, 20, 29, 38].map((y) => `<path d="M${17.5 - (y - 11) * 0.09} ${y} H${30.5 + (y - 11) * 0.09}" ${st(6)}/><path d="M${17.5 - (y - 11) * 0.09} ${y} H${30.5 + (y - 11) * 0.09}" ${st(2.4, '#ffd59a')}/>`).join(''),
      dance: `<path d="M17 36 V11 L38 6 V31" fill="none" ${st(4)}/><path d="M17 17 L38 12" ${st(4)}/><ellipse cx="12" cy="37" rx="6.5" ry="5" fill="#ff6fb5" ${t}/><ellipse cx="33" cy="32" rx="6.5" ry="5" fill="#a86bea" ${t}/>`,
      catch: `${beach(24, 14, 10)}<path d="M5 28 q-1 -7 4 -7 q4 0 5 6 q8 7 20 0 q1 -6 5 -6 q5 0 4 7 q-2 14 -19 15 q-17 -1 -19 -15 z" fill="#ffd9b8" ${t}/>`,
      football: `<path d="M27 7 h16 v26 h-5" fill="none" ${st(3.5, '#9aa4b2')}/><path d="M30 7 v14 M36 7 v20 M27 13 h16 M31 20 h12 M40 7 v26" stroke="#c4cbd6" stroke-width="1.5"/>${foot(17, 31, 12)}`,
      bike: `<circle cx="11" cy="33" r="9" fill="#fff" ${t}/><circle cx="37" cy="33" r="9" fill="#fff" ${t}/><path d="M11 33 L18 18 H32 L37 33 M18 18 L24 33 L32 18 M11 33 H24" fill="none" ${st(3.5, '#e5383b')}/><path d="M14 15 h8 M32 18 l-2 -7 h7" fill="none" ${st(3.5)}/>`,
      draw: `<rect x="6" y="8" width="29" height="33" rx="3" fill="#fff" ${t}/><circle cx="16" cy="19" r="5" fill="#ffd23f"/><path d="M9 36 q6 -11 11 -4 q5 -9 12 4 z" fill="#6fd36f"/><path d="M42 8 l4 4 l-15 20 l-6 3 l1 -7 z" fill="#ff5a5a" ${t}/>`,
      read: `<path d="M24 13 Q14 5 4 10 V38 Q14 33 24 41 Q34 33 44 38 V10 Q34 5 24 13 Z" fill="#fff" ${t}/><path d="M24 13 V41" ${t}/><path d="M9 17 q6 -2 10 1 M9 24 q6 -2 10 1 M9 31 q6 -2 10 1 M39 17 q-6 -2 -10 1 M39 24 q-6 -2 -10 1 M39 31 q-6 -2 -10 1" fill="none" ${st(2.6, '#4aa3ff')}/>`,
      write: `<rect x="5" y="7" width="31" height="35" rx="3" fill="#fff8dc" ${t}/><path d="M10 33 h20 M10 38 h14" stroke="#9fb7d9" stroke-width="2"/><text x="9" y="26" font-family="Fredoka, sans-serif" font-size="17" font-weight="700" fill="${INK}">ab</text><path d="M42 5 l4 4 l-14 21 l-6 3 l1 -7 z" fill="#ffd23f" ${t}/>`,
      fly: `<path d="M22 25 Q14 5 1 8 Q5 13 3 18 Q9 18 8 24 Q14 24 14 30 Z" fill="#bfe3ff" ${t}/><path d="M26 25 Q34 5 47 8 Q43 13 45 18 Q39 18 40 24 Q34 24 34 30 Z" fill="#bfe3ff" ${t}/><circle cx="24" cy="25" r="9" fill="#6fd36f" ${t}/><circle cx="21" cy="23.5" r="2.6" fill="#fff" ${st(1.2)}/><circle cx="27" cy="23.5" r="2.6" fill="#fff" ${st(1.2)}/><circle cx="21.3" cy="24" r="1.1" fill="${INK}"/><circle cx="27.3" cy="24" r="1.1" fill="${INK}"/><path d="M13 43 q-6 0 -5 -5 q5 -3 8 0 q3 -5 9 -2 q7 -3 9 2 q6 1 3 5 z" fill="#fff" ${t}/>`,
    },
    food: {
      apples: `<path d="M24 15 C16 8 5 13 6 26 C7 38 16 45 24 41 C32 45 41 38 42 26 C43 13 32 8 24 15 Z" fill="#ff5a5a" ${t}/><path d="M24 15 Q23 8 27 4" fill="none" ${t}/><path d="M27 9 Q35 2 40 7 Q35 13 27 9 Z" fill="#6fd36f" ${t}/><path d="M12 22 q1 -5 5 -6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
      bananas: `<path d="M12 5 Q9 30 33 40 Q42 43 44 37 Q26 34 19 7 Z" fill="#ffd23f" ${t}/><path d="M12 5 Q0 25 14 42 Q21 47 24 42 Q12 27 19 7 Z" fill="#ffe27a" ${t}/><path d="M11 5 q4 -4 9 0 l-1 4 h-7 z" fill="#a9793a" ${t}/>`,
      cheese: `<path d="M4 25 L34 8 Q44 13 44 25 Z" fill="#ffe27a" ${t}/><path d="M4 25 H44 V40 H4 Z" fill="#ffc93f" ${t}/><circle cx="14" cy="33" r="4" fill="#e8a200"/><circle cx="29" cy="31" r="3" fill="#e8a200"/><circle cx="36" cy="37" r="2.5" fill="#e8a200"/><circle cx="31" cy="18" r="2.5" fill="#e8b93a"/>`,
      milk: `<path d="M11 6 H37 L34 43 H14 Z" fill="#eaf4ff" ${t}/><path d="M12.5 17 H35.5 L33.3 41 H14.7 Z" fill="#fff"/><path d="M12.5 17 q6 4 11.5 0 t11.5 0" fill="none" ${st(2.6, '#9cc3e8')}/><path d="M11 6 H37 L34 43 H14 Z" fill="none" ${t}/><path d="M29 6 L34 -3" ${st(4, '#ff6fb5')}/>`,
      eggs: `<path d="M17 13 C25 13 30 26 29 33 C28 41 6 41 5 33 C4 26 9 13 17 13 Z" fill="#fff4e0" ${t}/><path d="M33 9 C41 9 46 22 45 30 C44 39 23 39 22 30 C21 22 25 9 33 9 Z" fill="#fff" ${t}/><path d="M27 24 q0 -7 5 -9" fill="none" stroke="#e6ddd0" stroke-width="3" stroke-linecap="round"/>`,
      bread: `<path d="M7 20 Q2 8 15 8 H34 Q46 8 41 20 V38 Q41 41 38 41 H10 Q7 41 7 38 Z" fill="#e0a35a" ${t}/><path d="M12 20 Q8 13 16 13 H32 Q40 13 36 20 V36 H12 Z" fill="#ffe3b5"/><path d="M18 21 l3 4 M27 19 l3 4 M21 30 l3 3" ${st(2.6, '#c98b3f')}/>`,
      soup: `<path d="M15 14 q-4 -4 0 -8 M24 13 q-4 -4 0 -9 M33 14 q-4 -4 0 -8" fill="none" ${st(2.6, '#b9c2d6')}/><path d="M3 23 H45 Q44 42 30 42 H18 Q4 42 3 23 Z" fill="#4aa3ff" ${t}/><ellipse cx="24" cy="23" rx="21" ry="6" fill="#ff9f1c" ${t}/><circle cx="17" cy="23" r="2.5" fill="#6fd36f"/><circle cx="29" cy="22" r="2.5" fill="#fff4d6"/><path d="M9 32 q15 7 30 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
      cake: `<path d="M5 25 L31 13 Q43 16 43 25 Z" fill="#ffd0e4" ${t}/><path d="M5 25 H43 V41 H5 Z" fill="#fff1cf" ${t}/><path d="M5 25 H43 V30 q-3 5 -6 0 q-3 5 -7 0 q-3 5 -6 0 q-3 5 -7 0 q-3 5 -6 0 q-3 4 -6 0 z" fill="#ff8cc6" ${t}/><circle cx="29" cy="12" r="5" fill="#ff3b3b" ${t}/><path d="M29 7 q1 -5 5 -5" fill="none" ${t}/>`,
    },
  };
  const art = (kind, id) => (THINGS[kind] && THINGS[kind][id]) || '';
  const icon = (kind, id) => `<svg viewBox="-1 -4 50 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${art(kind, id)}</svg>`;

  // ---------- Acts ----------
  // Three layers on the same 200 × 250 box: things behind, the monster, things in front. ok = it does it; not ok = it tries, and fails in a silly way.
  const board = (inner) => `<path d="M158 208 L172 150 M232 208 L218 150" ${line}/><rect x="148" y="76" width="94" height="86" rx="6" fill="#fff" ${line}/>${inner}`;
  const cloud = (x, y, k, c) => `<g class="${c}"><path transform="translate(${x} ${y}) scale(${k})" d="M14 24 q-14 0 -12 -12 q12 -6 18 0 q8 -14 22 -4 q18 -8 22 6 q14 2 6 10 z" fill="#fff" ${thin}/></g>`;
  const stars = `<g class="dizzy">${[[70, 14], [100, 4], [130, 14]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 -8 l2.5 5 5.5 .8 -4 3.9 1 5.5 -5 -2.7 -5 2.7 1 -5.5 -4 -3.9 5.5 -.8 z" fill="#ffd23f" ${thin}/>`).join('')}</g>`;
  const wheel = (x, c) => `<g class="${c}"><circle cx="${x}" cy="186" r="25" fill="rgba(255,255,255,.55)" stroke="${INK}" stroke-width="7"/><path d="M${x - 21} 186 h42 M${x} 165 v42 M${x - 15} 171 l30 30 M${x + 15} 171 l-30 30" stroke="#8a90a8" stroke-width="2"/><circle cx="${x}" cy="186" r="4" fill="${INK}"/></g>`;
  const bike = `<path d="M44 186 L70 146 H132 L156 186 M70 146 L96 186 L132 146 M44 186 H96 M132 146 l-5 -20 h22" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><path d="M44 186 L70 146 H132 L156 186 M70 146 L96 186 L132 146 M44 186 H96 M132 146 l-5 -20 h22" fill="none" stroke="#e5383b" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ACTS = {
    hop: { back: () => '<ellipse class="shade" cx="100" cy="212" rx="56" ry="7" fill="rgba(20,20,50,.3)"/>' },
    climb: { back: () => `<path d="M66 214 V-190 M134 214 V-190" stroke="${INK}" stroke-width="15"/><path d="M66 214 V-190 M134 214 V-190" stroke="#e8a75a" stroke-width="8"/>` +
      Array.from({ length: 13 }, (_, i) => `<path d="M66 ${200 - i * 32} H134" stroke="${INK}" stroke-width="13"/><path d="M66 ${200 - i * 32} H134" stroke="#ffd59a" stroke-width="6"/>`).join('') },
    dance: { front: () => [[14, 60, '#ff6fb5'], [186, 40, '#a86bea'], [176, 110, '#ffd23f'], [20, 120, '#4aa3ff']].map(([x, y, c], i) => `<g class="note n${i}"><path d="M${x} ${y} v-26 l16 -5 v8 l-16 5" fill="${c}" ${thin}/><ellipse cx="${x - 5}" cy="${y}" rx="7" ry="5.5" fill="${c}" ${thin}/></g>`).join('') },
    catch: { front: (ok) => `<g class="ball">${beach(100, 172, 24)}</g>${ok ? '' : stars}` },
    football: { back: () => `<g class="goal"><path d="M222 96 H284 V212 M222 96 V212" fill="none" stroke="${INK}" stroke-width="11"/><path d="M222 96 H284 V212 M222 96 V212" fill="none" stroke="#fff" stroke-width="5"/>${[112, 130, 148, 166, 184, 202].map((y) => `<path d="M226 ${y} H280" stroke="#fff" stroke-width="2" opacity=".85"/>`).join('')}${[238, 253, 268].map((x) => `<path d="M${x} 100 V210" stroke="#fff" stroke-width="2" opacity=".85"/>`).join('')}</g>`,
      front: (ok) => `<g class="ball">${foot(160, 192, 20)}</g>${ok ? '' : stars}` },
    bike: { front: () => `${wheel(44, 'wheel w1')}${wheel(156, 'wheel w2')}${bike}` },
    draw: { front: (ok, hex) => board(ok
      ? `<g fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path class="ink i0" pathLength="1" d="M176 148 C168 118 176 94 195 94 C214 94 222 118 214 148 Z" stroke="${hex}"/><path class="ink i1" pathLength="1" d="M186 112 v1 M204 112 v1" stroke="${INK}" stroke-width="8"/><path class="ink i2" pathLength="1" d="M184 126 q11 12 22 0" stroke="${INK}"/><path class="ink i3" pathLength="1" d="M182 96 l-6 -10 M208 96 l6 -10" stroke="#ff9f1c"/></g>`
      : `<path class="ink i0 slow" pathLength="1" d="M160 100 q30 -20 50 10 q-40 40 -44 10 q30 -30 60 0 q-10 30 -50 24 q-10 -30 40 -40 q20 30 -10 36 q-30 -10 -30 -30" fill="none" stroke="${hex}" stroke-width="5" stroke-linecap="round"/>`) +
      `<g class="pen"><path d="M226 66 l9 7 l-24 40 l-12 6 l1 -14 z" fill="#ff5a5a" ${thin}/></g>` },
    write: { front: (ok) => board(`<path d="M158 118 H232 M158 146 H232" stroke="#b7cbe8" stroke-width="2.5"/><g font-family="Fredoka, sans-serif" font-weight="700" font-size="30" fill="${INK}">` + (ok
      ? ['H', 'e', 'l', 'l', 'o', '!'].map((c, i) => `<text class="ink i${i}" x="${[160, 182, 199, 207, 215, 231][i]}" y="116">${c}</text>`).join('') + '</g><path class="ink i5" d="M195 142 l-9 -9 a5 5 0 0 1 9 -6 a5 5 0 0 1 9 6 z" fill="#ff4d6d"/>'
      : ['ƨ', '?', 'ʞ', '#', '~'].map((c, i) => `<g class="ink i${i}"><text x="${158 + i * 15}" y="${114 + (i % 2) * 12}" transform="rotate(${i % 2 ? 24 : -20} ${166 + i * 15} 110)">${c}</text></g>`).join('') + '</g><path class="ink i4" d="M196 128 q12 -4 16 6 q14 2 6 12 q-8 10 -18 4 q-16 4 -14 -10 q-2 -10 10 -12 z" fill="#2a2a5c"/>')) +
      `<g class="pen"><path d="M226 66 l9 7 l-24 40 l-12 6 l1 -14 z" fill="#ffd23f" ${thin}/></g>` },
    read: { front: (ok) => `<g class="book"><g transform="${ok ? '' : 'rotate(180 100 178)'}"><path d="M100 156 Q72 138 44 150 V208 Q72 196 100 214 Q128 196 156 208 V150 Q128 138 100 156 Z" fill="${ok ? '#4aa3ff' : '#ff9f1c'}" ${line}/><path d="M100 156 V214" ${line}/><text x="58" y="190" font-size="26" font-weight="700" font-family="Fredoka, sans-serif" fill="#fff">A</text><text x="120" y="190" font-size="26" font-weight="700" font-family="Fredoka, sans-serif" fill="#fff">B</text></g></g>` +
      (ok ? ['a', 'b', 'c', 'd'] : ['?', '?', '?', '?']).map((c, i) => `<text class="note n${i}" x="${[26, 164, 44, 184][i]}" y="${[70, 60, 26, 100][i]}" font-size="32" font-weight="700" font-family="Fredoka, sans-serif" fill="${['#ff6fb5', '#2ec4b6', '#ff9f1c', '#9b5de5'][i]}" stroke="#fff" stroke-width="5" paint-order="stroke">${c}</text>`).join('') },
    fly: { back: (ok) => (ok ? cloud(-70, 30, 1.1, 'cloud c1') + cloud(200, 70, 0.9, 'cloud c2') + cloud(-40, 150, 0.8, 'cloud c3') : '<ellipse class="shade" cx="100" cy="212" rx="56" ry="7" fill="rgba(20,20,50,.3)"/>'),
      front: (ok) => (ok ? '' : stars) },
  };
  const hearts = [[34, 60], [166, 50], [150, 16]].map(([x, y], i) => `<g class="note n${i}"><path transform="translate(${x} ${y}) scale(1.5)" d="M0 9 l-10 -10 a5.6 5.6 0 0 1 10 -7 a5.6 5.6 0 0 1 10 7 z" fill="#ff4d6d" ${thin}/></g>`).join('');
  const food = (id) => `<g class="food"><g transform="translate(68 118) scale(1.35)">${art('food', id)}</g></g>`;
  const sparkle = [[20, 40], [180, 30], [10, 130], [190, 120]].map(([x, y], i) => `<path class="note n${i}" d="M${x} ${y - 14} l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" fill="#ffd23f" ${thin}/>`).join('');

  // Coming alive: the hair stands up behind its head (round its hat too), the eyes pop open and it says its first word
  const hair = `<g class="hair">${[[58, -34], [74, -20], [90, -7], [106, 7], [122, 20], [140, 34]].map(([x, a], i) => `<path transform="rotate(${a} ${x} 60)" d="M${x - 9} 62 L${x + (i % 2 ? 4 : -4)} ${i % 2 ? -18 : -8} L${x + 9} 62 Z" fill="#5a4a8a" ${thin}/>`).join('')}</g>`;
// The word starts beside its head and ends inside the room of the act (ROOM.wake): a long word is written smaller
  const pen = document.createElement('canvas').getContext('2d');
  const word = (w, k) => {
    pen.font = '700 31px Fredoka, sans-serif';
    const x = 146 + 46 * (k - 1), size = Math.min(31, (31 * (ROOM.wake[1] - 8 - x)) / (pen.measureText(w).width * 1.1));
    return `<g class="shout"><text x="${x}" y="${8 + 202 * (1 - k)}" transform="rotate(8 ${x} ${8 + 202 * (1 - k)})" font-size="${size.toFixed(1)}" font-weight="700" font-family="Fredoka, sans-serif" fill="#ff4d6d" stroke="#fff" stroke-width="8" stroke-linejoin="round" paint-order="stroke">${w}</text></g>`;
  };

  // The room an act needs round the 200 units of the monster's box: from x0 to x1, and above the box
  const ROOM = { climb: [-20, 220, 84], fly: [-52, 252, 80], hop: [-10, 210, 64], football: [-32, 290, 34], draw: [-40, 250, 10], write: [-40, 250, 10], bike: [-65, 265, 40], catch: [-25, 235, 60], dance: [-40, 240, 24],
    wake: [-20, 238, 30], alive: [-30, 230, 24], likes: [-25, 235, 36], nolikes: [-30, 240, 36], wear: [-45, 245, 26], feel: [-20, 220, 40] };
  function view(acts) {
    const all = acts.map(([kind, id]) => ROOM[kind === 'can' || kind === 'cant' ? id : kind] || ROOM.alive);
    return { x0: Math.min(...all.map((r) => r[0])), x1: Math.max(...all.map((r) => r[1])), head: Math.max(...all.map((r) => r[2])) };
  }

  const ACT_MS = 2800, CALM_MS = 1500;
  const running = new WeakMap();                           // el → the token of its act: a new one takes over at once
  function scene(s, kind, id, { css, cls = '', asleep, says } = {}) {
    const ok = kind !== 'cant' && kind !== 'nolikes', act = kind === 'can' || kind === 'cant' ? ACTS[id] || {} : {};
    // the face of the act: proud when it does it, worried when it does not, disgusted with food it does not like
    const who = kind === 'nolikes' ? { ...s, mouth: 'tongue', feel: 'angry' } : { ...s, feel: s.feel || (kind === 'alive' || kind === 'wake' ? undefined : ok ? 'happy' : 'scared'), quiet: !s.feel };
    let behind = act.back ? act.back(ok) : '', front = act.front ? act.front(ok, hexOf(s.color) || GREY) : '';
    if (kind === 'wear') front = sparkle;
    // what goes on its head or in its mouth follows the size of the monster
    const k = sizeOf(s), plate = `<g transform="translate(0 ${60 * (1 - k)})">${food(id)}</g>`;
    if (kind === 'likes') front = plate + hearts;
    if (kind === 'nolikes') front = plate;
    if (kind === 'wake') { behind = `<g transform="${grow(k)}">${hair}</g>`; front = word(says || 'Hello!', k); }
    const lay = (c, inner) => (inner ? `<svg class="lay ${c}" viewBox="${BOX}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>` : '');
    const name = kind === 'can' || kind === 'cant' ? id : kind === 'feel' ? `feel-${id}` : kind;
    return `<div class="actor act-${name} ${ok ? 'ok' : 'no'}${cls}" style="${css}">${lay('behind', behind)}${svg(who, { cls: 'lay who', asleep })}${lay('front', front)}</div>`;
  }
  // The pose of each act is its resting transform in monsters-acts.css; there --u follows the box, so a photo can change size.
  const still = (s, kind, id) => scene(s, kind, id, { css: '', cls: ' still' });
  // opts: { ms } how long it lasts, { asleep } it has no eyes yet, { says } its first word (wake).
  // Resolves with true when it ended by itself, false when another act (or stop) took its place.
  function perform(el, s, kind, id, { ms, asleep, says } = {}) {
    const box = el.getBoundingClientRect();
    el.innerHTML = scene(s, kind, id, { asleep, says, css: `--u:${(Math.min(box.width / 200, box.height / 250) || 1).toFixed(3)}px;--act:${(ms || ACT_MS)}ms` });
    const token = {};
    if (running.get(el)) running.get(el).end(false);
    return new Promise((resolve) => {
      const timer = setTimeout(() => token.end(true), M.calm ? CALM_MS : ms || ACT_MS);
      token.end = (whole) => { clearTimeout(timer); if (running.get(el) === token) running.delete(el); token.end = () => {}; resolve(whole); };
      running.set(el, token);
    });
  }
  const stop = (el) => { if (running.get(el)) running.get(el).end(false); };

  // Doctora Bombolles: pink cloud hair, goggles, lab coat
  function drSVG() {
    const line = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
    return `<svg viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg">
      <path d="M22 130 Q24 96 60 94 Q96 96 98 130 Z" fill="#fff" ${line}/>
      <path d="M60 94 L50 130 M60 94 L70 130" stroke="${INK}" stroke-width="3"/>
      <circle cx="52" cy="112" r="3" fill="${INK}"/>
      <g class="dr-hair" fill="#ff8cc6" ${line}>
        <circle cx="26" cy="46" r="16"/><circle cx="94" cy="46" r="16"/><circle cx="34" cy="24" r="16"/>
        <circle cx="86" cy="24" r="16"/><circle cx="60" cy="14" r="18"/>
      </g>
      <ellipse cx="60" cy="56" rx="32" ry="34" fill="#ffd9b8" ${line}/>
      <g fill="#bfe9ff" ${line}><circle cx="46" cy="52" r="12"/><circle cx="74" cy="52" r="12"/></g>
      <path d="M58 52 h4" stroke="${INK}" stroke-width="4"/>
      <g class="eyes"><circle cx="47" cy="54" r="4" fill="${INK}"/><circle cx="75" cy="54" r="4" fill="${INK}"/></g>
      <path d="M46 72 Q60 86 74 72 Z" fill="#5a1a3a" ${line}/>
      <circle cx="34" cy="70" r="5" fill="#ff9ec7" opacity=".7"/><circle cx="86" cy="70" r="5" fill="#ff9ec7" opacity=".7"/>
    </svg>`;
  }

  // She calls the order through a megaphone (the listening level); the waves move while she speaks
  function megaphone() {
    return `<svg viewBox="0 0 230 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <svg x="0" y="0" width="120" height="130" viewBox="0 0 120 130">${drSVG().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
      <g class="mega"><path d="M74 84 L82 66 L140 38 V112 L82 92 Z" fill="#ff5a5a" ${line}/><ellipse cx="140" cy="75" rx="10" ry="37" fill="#ffd23f" ${line}/><path d="M92 95 l4 17 h12 l-4 -13" fill="#fff" ${line}/><circle cx="96" cy="103" r="9" fill="#ffd9b8" ${line}/></g>
      <g fill="none" stroke-linecap="round" stroke-width="7"><path class="wave v0" d="M162 56 Q174 75 162 94" stroke="#2ec4b6"/><path class="wave v1" d="M180 44 Q199 75 180 106" stroke="#a86bea"/><path class="wave v2" d="M198 32 Q224 75 198 118" stroke="#ff6fb5"/></g>
    </svg>`;
  }

  // The school: her latest monsters look out of the windows (the door to the class; it is also what the island will show)
  function school(monsters = [], { night = false } = {}) {
    const wall = night ? '#c9a6e8' : '#ffd9a0', roof = night ? '#4b3a6e' : '#e5684a';
    const pane = (x, y, m) => {
      const id = 'sw' + (++uid);
      return `<clipPath id="${id}"><path d="M${x} ${y + 40} V${y + 14} a17 14 0 0 1 34 0 V${y + 40} Z"/></clipPath><path d="M${x} ${y + 40} V${y + 14} a17 14 0 0 1 34 0 V${y + 40} Z" fill="#7fd0ff"/>` +
        (m ? `<g clip-path="url(#${id})">${svg(m, { box: '10 -34 180 230' }).replace('<svg ', `<svg x="${x - 1}" y="${y + 3}" width="36" height="44" `)}</g>` : `<path d="M${x + 5} ${y + 22} l10 -10 M${x + 5} ${y + 32} l18 -18" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`) +
        `<path d="M${x} ${y + 40} V${y + 14} a17 14 0 0 1 34 0 V${y + 40} Z" fill="none" ${st(3)}/><path d="M${x - 4} ${y + 41} h42" ${st(5)}/>`;
    };
    return `<svg viewBox="0 0 260 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M4 144 H256" ${st(7, '#5da66b')}/>
      <rect x="18" y="62" width="224" height="80" rx="4" fill="${wall}" ${line}/>
      <path d="M10 64 L30 40 H230 L250 64 Z" fill="${roof}" ${line}/>
      <path d="M92 64 V34 L130 8 L168 34 V64" fill="${wall}" ${line}/><path d="M84 38 L130 5 L176 38" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><path d="M84 38 L130 5 L176 38" fill="none" stroke="${roof}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
      <g class="bell"><path d="M118 48 q2 -18 12 -18 q10 0 12 18 q4 3 4 6 h-32 q0 -3 4 -6 z" fill="#ffd23f" ${thin}/><circle cx="130" cy="57" r="3.5" fill="${INK}"/></g>
      ${pane(28, 78, monsters[0])}${pane(70, 78, monsters[1])}${pane(156, 78, monsters[2])}${pane(198, 78, monsters[3])}
      <path d="M112 142 V94 a18 17 0 0 1 36 0 V142 Z" fill="#9b5de5" ${line}/><circle cx="141" cy="117" r="3" fill="#ffd23f"/><path d="M118 104 h24 M130 82 v22" ${thin}/>
      <path d="M130 5 V-8" ${line}/><path class="flag" d="M130 -9 h20 l-6 6 l6 6 h-20 z" fill="#2ec4b6" ${thin}/>
    </svg>`;
  }

  window.MonsterArt = { svg, icon, art, perform, still, view, stop, dr: drSVG, megaphone, school, ACT_MS };
})();

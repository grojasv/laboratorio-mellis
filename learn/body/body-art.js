// El cos humà: the drawings the eight places share. Na Bruna is one puppet with real joints (neck, shoulders, elbows, wrists, hips, knees,
// ankles) drawn twice in the same place, in flesh and in bones, so everything she does the skeleton does too.
(function () {
  const INK = '#3a3a5c', SKIN = '#d79a6b', SKIN2 = '#c4844f', HAIR = '#3b2420';
  const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const circles = (list, f, w = 3) => `<g stroke="${INK}" stroke-width="${w * 2}">${list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('')}</g><g>${list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('')}</g>`;
  const line = `fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;

  // ---------- Faces (centre 0,0, radius 44) ----------
  const EYE = (x, y = -2, rx = 4.6, ry = 6) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}"/><circle cx="${x + 1.6}" cy="${y - 2.2}" r="1.7" fill="#fff"/>`;
  const shut = (x, y = 0) => `<path d="M${x - 7} ${y} q7 6 14 0" ${line}/>`, joy = (x, y = 0) => `<path d="M${x - 7} ${y + 2} q7 -9 14 0" ${line}/>`;
  const brow = (x, a, b) => `<path d="M${x - 7} ${a} L${x + 7} ${b}" ${line}/>`;
  const MOUTH = {
    smile: `<path d="M-12 18 q12 11 24 0" ${line}/>`, open: `<path d="M-14 16 q14 22 28 0 z" fill="#8a2a43" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-7 24 q7 -5 14 0 q-7 6 -14 0z" fill="#ff7aa8"/>`,
    o: `<ellipse cx="0" cy="21" rx="6" ry="8" fill="#8a2a43" stroke="${INK}" stroke-width="3"/>`, big: `<ellipse cx="0" cy="22" rx="13" ry="13" fill="#8a2a43" stroke="${INK}" stroke-width="3"/><path d="M-8 28 q8 -7 16 0 q-8 7 -16 0z" fill="#ff7aa8"/>`,
    sad: `<path d="M-10 24 q10 -9 20 0" ${line}/>`, flat: `<path d="M-9 20 h18" ${line}/>`, wavy: `<path d="M-13 21 q4 -6 8.6 0 t8.6 0 t8.6 0" ${line}/>`,
    grit: `<rect x="-13" y="15" width="26" height="11" rx="5" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M-6 15 v11 M0 15 v11 M6 15 v11" stroke="${INK}" stroke-width="1.6"/>`,
    tongue: `<path d="M-13 16 q13 12 26 0" ${line}/><path d="M-6 21 v9 a6.5 6.5 0 0 0 13 0 v-9.6" fill="#ff7aa8" stroke="${INK}" stroke-width="3"/>`, puff: `<circle cx="0" cy="20" r="4" fill="#8a2a43" stroke="${INK}" stroke-width="3"/>`,
  };
  const FACES = {
    happy: `<g class="eyes">${EYE(-15)}${EYE(15)}</g>${MOUTH.smile}`, laugh: joy(-15) + joy(15) + MOUTH.open, sleep: shut(-15) + shut(15) + `<path d="M-6 20 q6 4 12 0" ${line}/>`,
    yawn: shut(-15) + shut(15) + MOUTH.big, wow: EYE(-15, -3, 6, 8) + EYE(15, -3, 6, 8) + MOUTH.o, sad: `<g class="eyes">${EYE(-15, 1)}${EYE(15, 1)}</g>` + brow(-16, -12, -17) + brow(16, -17, -12) + MOUTH.sad,
    angry: `<g class="eyes">${EYE(-15)}${EYE(15)}</g>` + brow(-16, -17, -10) + brow(16, -10, -17) + MOUTH.grit, fear: EYE(-15, -3, 6, 8) + EYE(15, -3, 6, 8) + brow(-16, -15, -20) + brow(16, -20, -15) + MOUTH.wavy,
    nerves: `<g class="eyes">${EYE(-15)}${EYE(15)}</g>` + brow(-16, -13, -17) + brow(16, -17, -13) + MOUTH.grit, shy: `<g class="eyes">${EYE(-13, 3, 4.6, 5)}${EYE(17, 3, 4.6, 5)}</g>` + brow(-15, -12, -15) + brow(16, -15, -12) + MOUTH.wavy,
    eat: `<g class="eyes">${EYE(-15)}${EYE(15)}</g>` + MOUTH.big, chew: joy(-15) + joy(15) + `<g class="chew">${MOUTH.flat}</g>`, tongue: joy(-15) + joy(15) + MOUTH.tongue, puff: `<g class="eyes">${EYE(-15)}${EYE(15)}</g><circle cx="-27" cy="15" r="11" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/><circle cx="27" cy="15" r="11" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>` + MOUTH.puff,
    effort: `<path d="M-21 -5 l11 5 l-11 5 M21 -5 l-11 5 l11 5" ${line}/>` + MOUTH.grit, calm: shut(-15) + shut(15) + MOUTH.smile, blind: `<path d="M-43 -12 Q0 -20 43 -12 L43 8 Q0 1 -43 8 Z" fill="#9b5de5" stroke="${INK}" stroke-width="3"/><path d="M42 -6 l16 -9 M42 0 l17 5" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` + MOUTH.smile,
  };
  const ear = (s) => `<g class="ear" data-ear="${s}"><ellipse cx="${s * 44}" cy="4" rx="9" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="3"/><path d="M${s * 45} -2 q${s * 5} 6 0 11" fill="none" stroke="${SKIN2}" stroke-width="2.6" stroke-linecap="round"/></g>`;
  function head(mood = 'happy') {
    return `<g class="hd">${circles([[-34, -24, 17], [-22, -42, 17], [0, -48, 18], [22, -42, 17], [34, -24, 17], [-40, -6, 11], [40, -6, 11], [-13, -62, 12], [12, -63, 13]], HAIR)}
      ${ear(-1)}${ear(1)}<circle r="43" fill="${SKIN}" stroke="${INK}" stroke-width="3.6"/>
      ${circles([[-30, -27, 11], [-16, -35, 12], [0, -37, 12], [16, -35, 12], [30, -27, 11]], HAIR, 0)}
      <path d="M-42 -14 Q0 -38 42 -14" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M-42 -14 Q0 -38 42 -14" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/>
      <circle class="cheek" cx="-26" cy="13" r="7.5" fill="#ff7f7a" opacity=".5"/><circle class="cheek" cx="26" cy="13" r="7.5" fill="#ff7f7a" opacity=".5"/>
      <path class="nose" d="M-4 9 q4 4 8 0" fill="none" stroke="${SKIN2}" stroke-width="3" stroke-linecap="round"/>
      <g class="face">${FACES[mood]}</g></g>`;
  }

  // ---------- Bones ----------
  const BO = '#fffdf2';
  const st = `fill="${BO}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"`;
  // a long bone from (0,a) down to (0,b)
  const long = (a, b, w = 5) => `<path d="M${-w * 0.5} ${a + w * 1.5} C${-w * 2.2} ${a + w * 1.6} ${-w * 2} ${a - w * 1.1} 0 ${a} C${w * 2} ${a - w * 1.1} ${w * 2.2} ${a + w * 1.6} ${w * 0.5} ${a + w * 1.5} L${w * 0.5} ${b - w * 1.5} C${w * 2.2} ${b - w * 1.6} ${w * 2} ${b + w * 1.1} 0 ${b} C${-w * 2} ${b + w * 1.1} ${-w * 2.2} ${b - w * 1.6} ${-w * 0.5} ${b - w * 1.5} Z" ${st}/>`;
  const SKULL = `<path d="M-34 -6 C-36 -44 36 -44 34 -6 C35 8 25 12 22 16 L21 27 Q0 36 -21 27 L-22 16 C-25 12 -35 8 -34 -6 Z" ${st}/><ellipse cx="-14" cy="-3" rx="9" ry="10" fill="${INK}"/><ellipse cx="14" cy="-3" rx="9" ry="10" fill="${INK}"/><path d="M0 6 l-4 8 h8 z" fill="${INK}"/><path d="M-14 22 h28 M-9 17.5 v9 M-3 17.5 v10 M3 17.5 v10 M9 17.5 v9" stroke="${INK}" stroke-width="2.2" fill="none"/>`;
  const RIBS = `<g fill="none" stroke-linecap="round">${[0, 1, 2, 3, 4].map((i) => { const y = -78 + i * 11, w = [17, 22, 24, 23, 19][i]; const d = `M0 ${y} C${w * 0.7} ${y - 6} ${w * 1.25} ${y + 3} ${w} ${y + 10} M0 ${y} C${-w * 0.7} ${y - 6} ${-w * 1.25} ${y + 3} ${-w} ${y + 10}`; return `<path d="${d}" stroke="${INK}" stroke-width="7.6"/><path d="${d}" stroke="${BO}" stroke-width="4"/>`; }).join('')}</g>`;
  const SPINE = [-100, -92, -84, -73, -62, -51, -40, -30, -21, -12].map((y) => `<rect x="-5.5" y="${y}" width="11" height="7.4" rx="3" ${st}/>`).join('');
  const PELVIS = `<path d="M0 -4 C-9 -14 -25 -13 -26 -3 C-27 8 -17 12 -11 13 L0 8 L11 13 C17 12 27 8 26 -3 C25 -13 9 -14 0 -4 Z" ${st}/><circle cx="-12" cy="4" r="3.4" fill="${INK}" opacity=".35"/><circle cx="12" cy="4" r="3.4" fill="${INK}" opacity=".35"/>`;
  const HAND = `<g ${st}><rect x="-6" y="0" width="12" height="8" rx="3"/>${[-6.5, -2.2, 2.2, 6.5].map((x, i) => `<rect x="${x - 1.7}" y="9" width="3.4" height="${[8, 10, 10, 8][i]}" rx="1.7"/>`).join('')}</g>`;
  const FOOT = (s) => `<g ${st}><path d="M${-6 * s} -3 h${11 * s} l${11 * s} 8 v5 h${-22 * s} z"/></g>`;
  const RIB_SHADE = `<path d="M-24 -84 h48 l6 46 q-30 16 -60 0 z" fill="#fff" opacity="0"/>`;

  // ---------- Organs ----------
  const heart = (x, y, s = 1, cls = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="or-heart ${cls}"><path d="M4 -13 q2 -9 9 -10 M-5 -12 q-1 -8 -8 -10" fill="none" stroke="#c22b3d" stroke-width="6" stroke-linecap="round"/><path d="M0 18 C-24 2 -20 -16 -8 -16 C-2 -16 0 -11 0 -10 C0 -11 3 -17 10 -15 C22 -12 20 4 0 18 Z" fill="#ff4d5e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-11 -8 q-4 4 -1 10" fill="none" stroke="#ffb3ba" stroke-width="3" stroke-linecap="round"/></g></g>`;
  const LUNG = 'M-4 -20 C-14 -22 -25 -4 -25 12 C-25 22 -16 21 -9 17 C-4 14 -3 8 -3 0 Z';
  const lungs = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="or-lungs"><path d="M0 -36 V-20 M0 -21 L-9 -10 M0 -21 L9 -10" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M0 -36 V-20 M0 -21 L-9 -10 M0 -21 L9 -10" fill="none" stroke="#bfe8ff" stroke-width="3.4" stroke-linecap="round"/><path d="${LUNG}" fill="#ffa9c0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="${LUNG}" transform="scale(-1 1)" fill="#ffa9c0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g></g>`;
  const STOMACH = 'M-4 -20 C-5 -8 -2 -10 -10 -7 C-27 0 -24 24 -4 24 C16 24 25 10 21 -4 C18 -14 6 -13 5 -9 C5 -13 4 -16 4 -20';
  const stomach = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="or-stomach"><path d="${STOMACH}" fill="#ff9ec7" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g></g>`;
  const GUT_D = 'M-14 -6 H12 Q18 -6 18 -1 Q18 4 12 4 H-10 Q-16 4 -16 9 Q-16 14 -10 14 H12';
  const gut = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="or-gut"><path d="M-22 18 V-12 Q-22 -17 -16 -17 H18 Q25 -17 25 -11 V16 Q25 22 18 22 H2 V28" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M-22 18 V-12 Q-22 -17 -16 -17 H18 Q25 -17 25 -11 V16 Q25 22 18 22 H2 V28" fill="none" stroke="#e58f6e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="${GUT_D}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="${GUT_D}" fill="none" stroke="#ffc1a8" stroke-width="5" stroke-linecap="round"/></g></g>`;
  const brain = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="or-brain"><path d="M-2 18 C-26 22 -34 4 -27 -5 C-32 -20 -14 -28 -6 -22 C2 -30 20 -26 21 -16 C32 -14 34 4 24 9 C22 18 8 20 6 16 Z" fill="#ffb0c8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-19 -9 q8 -5 12 3 M-14 8 q8 5 12 -4 M0 -20 q-3 9 5 11 M10 -10 q9 -1 9 7 M6 6 q6 4 11 -1" fill="none" stroke="#d9668c" stroke-width="3" stroke-linecap="round"/></g></g>`;

  // ---------- Na Bruna, the puppet. (0,0) is the middle of her hips; she stands on y = 124 and her hair reaches y = -218 ----------
  const J = { neck: [0, -98], shoulder: [27, -84], elbow: 40, wrist: 36, hip: [14, 6], knee: 52, ankle: 50 };
  const cyl = (d, w, c, cls = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" class="${cls}"/>`;
  const seg = (len, w, c, child, over = '') => cyl(`M0 0 V${len}`, w + 6, INK, 'ink') + child + cyl(`M0 0 V${len}`, w, c, 'sk') + over;
  function flesh(mood) {
    const arm = (s) => `<g transform="translate(${s * J.shoulder[0]} ${J.shoulder[1]})"><g data-j="shoulder${s}">${seg(J.elbow, 13, SKIN,
      `<g transform="translate(0 ${J.elbow})"><g data-j="elbow${s}">${seg(J.wrist, 12, SKIN, `<g transform="translate(0 ${J.wrist})"><g data-j="wrist${s}"><path d="M${-7 * s} 6 q${-6 * s} 1 ${-5 * s} 8" ${line} stroke-width="8"/><circle cy="7" r="9.5" fill="${SKIN}" stroke="${INK}" stroke-width="3" class="sk2"/><g class="hold" data-hold="${s}"></g></g></g>`)}</g></g>`,
      cyl('M0 0 V15', 22, INK, 'ink') + cyl('M0 0 V15', 16, '#ffd23f', 'cloth'))}</g></g>`;
    const leg = (s) => `<g transform="translate(${s * J.hip[0]} ${J.hip[1]})"><g data-j="hip${s}">${seg(J.knee, 15, SKIN,
      `<g transform="translate(0 ${J.knee})"><g data-j="knee${s}">${seg(J.ankle, 14, SKIN, `<g transform="translate(0 ${J.ankle})"><g data-j="ankle${s}"><path d="M-9 1 h${s > 0 ? 15 : 3} q${s > 0 ? 12 : 0} 1 ${s > 0 ? 12 : 0} 9 v5 h${s > 0 ? -27 : -15} q${s > 0 ? 0 : -3} 0 ${s > 0 ? 0 : -9} -1 q0 -10 ${s > 0 ? 0 : 12} -13 z" fill="#ff5a4f" stroke="${INK}" stroke-width="3" stroke-linejoin="round" class="cloth"/></g></g>`)}</g></g>`,
      cyl('M0 0 V20', 24, INK, 'ink') + cyl('M0 0 V20', 18, '#2ec4b6', 'cloth'))}</g></g>`;
    return `<g class="fl">${leg(-1)}${leg(1)}${arm(-1)}
      <g data-j="chest"><path d="M-24 -96 Q0 -102 24 -96 Q33 -92 31 -80 L27 -8 Q27 8 14 10 H-14 Q-27 8 -27 -8 L-31 -80 Q-33 -92 -24 -96 Z" fill="#ffd23f" stroke="${INK}" stroke-width="3.4" class="cloth"/><path d="M-27 -10 Q-28 10 -14 11 H14 Q28 10 27 -10 Q0 -4 -27 -10 Z" fill="#2ec4b6" stroke="${INK}" stroke-width="3" class="cloth"/><g class="badge"><path d="M0 -38 c-14 -9 -11 -19 -5 -19 c4 0 5 4 5 4 s1 -4 5 -4 c6 0 9 10 -5 19z" fill="#ff5a7a"/></g></g>
      ${arm(1)}
      <g transform="translate(${J.neck[0]} ${J.neck[1]})"><g data-j="neck"><rect x="-8" y="-12" width="16" height="18" rx="6" fill="${SKIN}" stroke="${INK}" stroke-width="3" class="sk2"/><g transform="translate(0 -49)">${head(mood)}</g></g></g></g>`;
  }
  function bones() {
    const w = (id, d) => `<g data-bone="${id}">${d}</g>`;
    const arm = (s) => `<g transform="translate(${s * J.shoulder[0]} ${J.shoulder[1]})"><g data-j="shoulder${s}">${w('arm', long(1, J.elbow - 1, 4.4))}<g transform="translate(0 ${J.elbow})"><g data-j="elbow${s}">${w('arm', long(1, J.wrist - 1, 3.8))}<g transform="translate(0 ${J.wrist})"><g data-j="wrist${s}">${w('hand', HAND)}<circle class="jt" data-joint="wrist" r="8"/></g></g><circle class="jt" data-joint="elbow" r="9"/></g></g><circle class="jt" data-joint="shoulder" r="9"/></g></g>`;
    const leg = (s) => `<g transform="translate(${s * J.hip[0]} ${J.hip[1]})"><g data-j="hip${s}">${w('femur', long(1, J.knee - 1, 5.4))}<g transform="translate(0 ${J.knee})"><g data-j="knee${s}">${w('shin', long(1, J.ankle - 1, 4.6))}<g transform="translate(0 ${J.ankle})"><g data-j="ankle${s}">${w('foot', FOOT(s))}<circle class="jt" data-joint="ankle" r="8"/></g></g><circle class="jt" data-joint="knee" r="9.5"/></g></g><circle class="jt" data-joint="hip" r="9"/></g></g>`;
    return `<g class="bo">${leg(-1)}${leg(1)}${arm(-1)}<g data-j="chest">${w('spine', SPINE)}${w('ribs', RIBS + RIB_SHADE)}${w('pelvis', PELVIS)}</g>${arm(1)}<g transform="translate(${J.neck[0]} ${J.neck[1]})"><g data-j="neck"><g transform="translate(0 -46)">${w('skull', SKULL)}</g><circle class="jt" data-joint="neck" cy="-8" r="9"/></g></g></g>`;
  }
  // look: 'flesh' | 'xray' (see-through, bones on top) | 'glass' (flesh, organs drawn over)
  const girl = (o = {}) => `<g class="girl ${o.look || 'flesh'}" data-girl="${o.id || 'bruna'}" transform="translate(${o.x || 0} ${o.y || 0}) scale(${o.s || 1})"><g data-j="all">${flesh(o.mood || 'happy')}${o.organs || ''}${o.look === 'xray' || o.bones ? bones() : ''}</g></g>`;

  // Angles go outwards from the body on both sides; the second letter is her left (-1) or right (1) on the screen.
  const REST = { neck: 0, chest: 0, all: 0, x: 0, y: 0, 'shoulder-1': 12, 'shoulder1': 12, 'elbow-1': 6, 'elbow1': 6, 'wrist-1': 0, 'wrist1': 0, 'hip-1': 3, 'hip1': 3, 'knee-1': -2, 'knee1': -2, 'ankle-1': 0, 'ankle1': 0 };
  const both = (o) => { const p = { ...REST }; for (const [k, v] of Object.entries(o)) { if (k in REST) p[k] = v; else { p[k + '-1'] = v; p[k + '1'] = v; } } return p; };
  const POSES = {
    stand: both({}), cheer: both({ shoulder: 150, elbow: 14, hip: 12 }), wave: both({ shoulder1: 132, elbow1: 34 }), hug: both({ shoulder: 62, elbow: -112 }), sit: both({ shoulder: 20, elbow: -40, hip: 74, knee: -72, y: 44 }),
    reach: both({ shoulder: 78, elbow: 8, hip: 10 }), eat: both({ shoulder1: 40, elbow1: -152 }), tense: both({ shoulder: 24, elbow: -30, hip: 5 }), small: both({ shoulder: 8, elbow: -120, hip: 0, knee: 2 }), star: both({ shoulder: 100, hip: 26, elbow: 0 }),
    kick: both({ hip1: 78, knee1: -4, shoulder: 60 }), tiptoe: both({ shoulder: 150, y: -10, ankle: 0 }),
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const wave = (t, a, b = 0) => a * Math.sin(t) + b;
  // What she does on and on: t in radians → a pose
  const LOOPS = {
    walk: (t) => both({ 'hip-1': wave(t, 20, 4), hip1: wave(t, -20, 4), 'knee-1': wave(t + 1.2, 18, -18), knee1: wave(t + 4.3, 18, -18), 'shoulder-1': wave(t, -22, 14), shoulder1: wave(t, 22, 14), elbow: 14, y: -Math.abs(wave(t, 5)) }),
    run: (t) => both({ 'hip-1': wave(t, 44, 8), hip1: wave(t, -44, 8), 'knee-1': wave(t + 1.2, 42, -42), knee1: wave(t + 4.3, 42, -42), 'shoulder-1': wave(t, -46, 30), shoulder1: wave(t, 46, 30), elbow: 74, y: -Math.abs(wave(t, 15)), chest: 4 }),
    jump: (t) => { const u = Math.max(0, Math.sin(t)); return both({ shoulder: 60 + u * 80, elbow: 24, hip: 8 + u * 20, knee: -10 - u * 26, y: -u * 40 }); },
    dance: (t) => both({ 'shoulder-1': 92 + wave(t, 52), shoulder1: 92 - wave(t, 52), 'elbow-1': wave(t * 2, 46, 40), elbow1: wave(t * 2 + 1, 46, 40), 'hip-1': 16 + wave(t, 16), hip1: 16 - wave(t, 16), 'knee-1': wave(t, 28, -28), knee1: wave(t + 3.1, 28, -28), neck: wave(t, 15), x: wave(t, 12), y: -Math.abs(wave(t, 13)), wrist: wave(t * 2, 34) }),
    floss: (t) => both({ 'shoulder-1': 44 + wave(t, 40), shoulder1: 44 - wave(t, 40), elbow: -6, 'hip-1': 10 + wave(t, 10), hip1: 10 - wave(t, 10), neck: wave(t, -10), x: wave(t, -12), y: -Math.abs(wave(t * 2, 5)) }),
    breathe: (t) => both({ shoulder: 14 + wave(t, 2), y: wave(t, 1) }), shiver: (t) => both({ shoulder: 14, elbow: -104, x: wave(t * 9, 2.4), knee: wave(t * 9, 4), hip: 2 }), puff: (t) => both({ shoulder: 34, elbow: -64, y: wave(t * 2, 5, 3), neck: wave(t, 4) }),
    climb: (t) => both({ 'hip-1': wave(t, 34, 26), hip1: wave(t, -34, 26), 'knee-1': wave(t, 30, -34), knee1: wave(t, -30, -34), 'shoulder-1': wave(t, -26, 20), shoulder1: wave(t, 26, 20), elbow: 30, y: -Math.abs(wave(t, 7)) }),
    kick: (t) => both({ 'hip-1': wave(t, 26, 14), hip1: wave(t, -26, 14), 'knee-1': wave(t + 1, 24, -26), knee1: wave(t + 4, 24, -26), shoulder: 128 + 10 * Math.sin(t * 2), elbow: 16, x: 0 }),
    clap: (t) => both({ shoulder: 56, elbow: -96 + wave(t * 2, 18), y: -Math.abs(wave(t, 8)) }), waving: (t) => both({ shoulder1: 136, elbow1: 22 + wave(t * 1.5, 24), wrist1: wave(t * 1.5, 14) }),
  };
  function apply(el, p) {
    el.__pose = p;
    el.querySelectorAll('[data-j]').forEach((g) => {
      const j = g.dataset.j;
      if (j === 'all') { g.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.all.toFixed(2)})`); return; }
      const side = j.endsWith('-1') ? 1 : j.endsWith('1') ? -1 : 1; // outwards on both sides
      const extra = el.__stuck && el.__stuck[j] !== undefined ? el.__stuck[j] : p[j];
      g.setAttribute('transform', `rotate(${(side * extra).toFixed(2)})`);
    });
  }
  const stopLoop = (el) => { cancelAnimationFrame(el.__raf); el.__raf = 0; };
  function pose(el, to, ms = 350) {
    if (!el) return Promise.resolve();
    stopLoop(el);
    const a = el.__pose || REST, b = typeof to === 'string' ? POSES[to] : both(to);
    if (calm || !ms) { apply(el, { ...b }); return Promise.resolve(); }
    return new Promise((done) => {
      const t0 = performance.now();
      (function step(now) {
        const t = Math.min(1, Math.max(0, (now - t0) / ms)), e = 1 - (1 - t) ** 3;
        apply(el, Object.fromEntries(Object.keys(REST).map((k) => [k, lerp(a[k], b[k], e)])));
        if (t < 1 && el.isConnected) el.__raf = requestAnimationFrame(step); else done();
      })(t0);
    });
  }
  function loop(el, name, speed = 1) {
    if (!el) return;
    stopLoop(el);
    const f = LOOPS[name], from = el.__pose || REST, t0 = performance.now();
    let at = 0, last = t0;
    el.__speed = speed; // a place may change it while she moves
    if (calm) { apply(el, f(1.2)); return; }
    (function step(now) {
      const s = (now - t0) / 1000, k = Math.min(1, s / 0.3);
      at += Math.max(0, now - last) / 1000 * 6 * el.__speed; last = now;
      const p = f(at);
      apply(el, k < 1 ? Object.fromEntries(Object.keys(REST).map((j) => [j, lerp(from[j], p[j], k)])) : p);
      if (el.isConnected) el.__raf = requestAnimationFrame(step);
    })(t0);
  }
  function mood(el, m) { const f = el && el.querySelector('.face'); if (f) f.innerHTML = FACES[m]; }

  // Pull a hand or a foot to (x, y), in the puppet's own units: the two bones find their angles.
  function pull(el, part, s, x, y) {
    stopLoop(el);
    const arm = part === 'arm', ox = s * (arm ? J.shoulder[0] : J.hip[0]), oy = arm ? J.shoulder[1] : J.hip[1], a = arm ? J.elbow : J.knee, b = (arm ? J.wrist : J.ankle) + 6;
    const dx = (x - ox) * s, dy = y - oy, d = Math.min(a + b - 1, Math.max(Math.abs(a - b) + 6, Math.hypot(dx, dy)));
    const base = Math.atan2(dx, dy), k = Math.acos((a * a + d * d - b * b) / (2 * a * d)), e = Math.PI - Math.acos((a * a + b * b - d * d) / (2 * a * b));
    const deg = 180 / Math.PI, p = { ...(el.__pose || REST) }, n = s < 0 ? '-1' : '1';
    if (arm) { p['shoulder' + n] = (base - k) * deg; p['elbow' + n] = e * deg; } else { p['hip' + n] = (base + k) * deg; p['knee' + n] = -e * deg; }
    apply(el, p);
  }

  // ---------- The Bubble: a glass submarine with the twins inside (0,0 = its middle, radius 40) ----------
  const bubble = (o = {}) => `<g class="bub" transform="translate(${o.x || 0} ${o.y || 0}) scale(${o.s || 1})"><g class="bub-in"><g class="prop"><path d="M41 0 q16 -17 17 -3 q0 6 -17 3 q17 -2 17 5 q-1 13 -17 -5z" fill="#ffd23f" stroke="${INK}" stroke-width="3"/></g>
    <circle r="40" fill="#e6f8ff"/><svg x="-37" y="-30" width="74" height="60" viewBox="40 34 220 175" class="crew">${window.Mellis && window.Mellis.mascotsSVG ? window.Mellis.mascotsSVG('wave').replace(/<svg[^>]*>|<\/svg>/g, '') : ''}</svg>
    <path d="M-37 14 A40 40 0 0 0 37 14 Q0 27 -37 14 Z" fill="#ff6fb5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="-16" cy="27" r="3.6" fill="#ffd23f"/><circle cx="0" cy="30" r="3.6" fill="#ffd23f"/><circle cx="16" cy="27" r="3.6" fill="#ffd23f"/>
    <circle r="40" fill="none" stroke="${INK}" stroke-width="3.6"/><path d="M-27 -20 Q-18 -31 -5 -33" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/></g></g>`;

  // ---------- Small things ----------
  // a thing of body-things.js when it is drawn there; an emoji for what only flies by for a second
  const THINGS = window.BODY_THINGS || {};
  const emo = (e, x, y, size = 40, cls = '', more = '') => (THINGS[e] ? `<g transform="translate(${x} ${y}) scale(${(size / 92).toFixed(3)})"><g class="emo ${cls}" ${more}>${THINGS[e]}</g></g>` : `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" class="emo ${cls}" ${more}>${e}</text>`);
  const germ = (x, y, s, c, i = 0) => `<g class="germ" data-germ="${i}" transform="translate(${x} ${y}) scale(${s})"><g class="germ-in" style="--i:${i}"><path d="M0 -22 v-8 M16 -15 l6 -6 M22 0 h8 M16 15 l6 6 M0 22 v8 M-16 15 l-6 6 M-22 0 h-8 M-16 -15 l-6 -6" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle r="20" fill="${c}" stroke="${INK}" stroke-width="3.4"/><circle cx="-7" cy="-4" r="5" fill="#fff"/><circle cx="7" cy="-4" r="5" fill="#fff"/><circle cx="-6" cy="-3" r="2.4" fill="${INK}"/><circle cx="8" cy="-3" r="2.4" fill="${INK}"/><path d="M-7 7 q7 7 14 0" ${line}/></g></g>`;
  const butterfly = (x, y, c, i = 0, s = 1) => `<g class="fly" transform="translate(${x} ${y}) scale(${s})"><g class="fly-in" style="--i:${i}"><g class="wing"><path d="M0 0 C-20 -22 -26 4 -4 4 C-20 8 -14 22 0 6 Z" fill="${c}" stroke="${INK}" stroke-width="2.4"/></g><g class="wing"><path d="M0 0 C20 -22 26 4 4 4 C20 8 14 22 0 6 Z" fill="${c}" stroke="${INK}" stroke-width="2.4"/></g><path d="M0 -4 V9" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g></g>`;
  const dog = (x, y, s = 1) => `<g class="dog" transform="translate(${x} ${y}) scale(${s})"><g class="dog-in"><path d="M-34 -30 Q0 -40 34 -32" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M-34 -30 Q0 -40 34 -32" fill="none" stroke="${BO}" stroke-width="5.4" stroke-linecap="round" stroke-dasharray="5 3"/>${[-18, -8, 2, 12].map((a) => `<path d="M${a} -36 q-6 10 0 20" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${a} -36 q-6 10 0 20" fill="none" stroke="${BO}" stroke-width="3.6" stroke-linecap="round"/>`).join('')}<g transform="translate(-31 -28)"><g class="paw a">${long(0, 30, 3.4)}</g></g><g transform="translate(-24 -28)"><g class="paw b">${long(0, 30, 3.4)}</g></g><g transform="translate(26 -30)"><g class="paw b">${long(0, 32, 3.4)}</g></g><g transform="translate(33 -30)"><g class="paw a">${long(0, 32, 3.4)}</g></g><g transform="translate(-34 -32)"><g class="tail"><path d="M0 0 Q-16 -4 -20 -20" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M0 0 Q-16 -4 -20 -20" fill="none" stroke="${BO}" stroke-width="4" stroke-linecap="round"/></g></g><path d="M30 -46 Q36 -64 50 -58 L74 -48 Q78 -40 68 -38 L44 -34 Q30 -36 30 -46 Z" ${st}/><circle cx="49" cy="-50" r="4.4" fill="${INK}"/><circle cx="73" cy="-45" r="3" fill="${INK}"/><path d="M52 -39 h16 M57 -42 v6 M63 -42 v6" stroke="${INK}" stroke-width="2"/></g></g>`;
  const poo = (x, y, s = 1, crown) => `<g class="poo" transform="translate(${x} ${y}) scale(${s})"><g class="poo-in"><path d="M-26 20 C-34 8 -22 2 -18 2 C-24 -8 -10 -13 -7 -12 C-10 -22 4 -28 8 -32 C6 -22 16 -20 12 -11 C22 -10 22 0 17 3 C28 4 32 14 25 20 Z" fill="#9a6239" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><circle cx="-7" cy="3" r="4.6" fill="#fff"/><circle cx="7" cy="3" r="4.6" fill="#fff"/><circle cx="-6" cy="4" r="2.2" fill="${INK}"/><circle cx="8" cy="4" r="2.2" fill="${INK}"/><path d="M-6 11 q6 6 12 0" ${line}/>${crown ? `<path d="M-10 -28 l-3 -17 l9 7 l8 -12 l7 12 l10 -6 l-4 17 z" fill="#ffd23f" stroke="${INK}" stroke-width="3" stroke-linejoin="round" transform="translate(3 0)"/>` : ''}</g></g>`;

  // a little face in a cloud of its colour: the feelings, always drawn
  const face = (m, x, y, k = 0.6) => `<g transform="translate(${x} ${y}) scale(${k})">${FACES[m]}</g>`;
  // the star she wins, and the crown of the three stars
  const star = (x, y, k = 1, c = '#ffd23f') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -46 L14 -15 L47 -11 L23 12 L29 45 L0 29 L-29 45 L-23 12 L-47 -11 L-14 -15 Z" fill="${c}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M0 -34 L9 -11 L-14 -8 Z" fill="#fff" opacity=".7"/></g>`;
  const crown = `<g class="crown"><path d="M-26 -52 L-32 -84 L-14 -70 L0 -92 L14 -70 L32 -84 L26 -52 Q0 -60 -26 -52 Z" fill="#ffd23f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="0" cy="-68" r="5" fill="#ff5a7a"/><circle cx="-17" cy="-64" r="3.6" fill="#3a86ff"/><circle cx="17" cy="-64" r="3.6" fill="#3a86ff"/></g>`;

  window.BODY_ART = { face, star, crown, INK, SKIN, SKIN2, HAIR, calm, line, st, BO, head, FACES, girl, bones, long, SKULL, RIBS, SPINE, PELVIS, HAND, FOOT, heart, lungs, stomach, gut, brain, LUNG, STOMACH, pose, loop, stopLoop, mood, pull, apply, POSES, REST, both, J, bubble, emo, germ, butterfly, dog, poo, circles };
})();

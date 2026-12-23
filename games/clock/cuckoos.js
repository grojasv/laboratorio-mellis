// 24 distinct cuckoos for Rellotgeria Tic-Tac & Phase 2's La torre del rellotge.
// Each cuckoo has its own silhouette, drawn SVG prop, sound cue and trick (so even as a
// shadow in draw(0), every bird is recognizable). All 20 original ids are kept so saved
// mellis.clock.album entries keep working; 4 new birds bring the flock to 24 (one per hour).
(function () {
  const INK = '#3a3a5c';
  const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const S2 = `stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  let uid = 0;

  // Palette helper: turns any bird golden at level 3 (⭐⭐⭐) while keeping its shape & props crisp.
  const pal = (level, body, accent, dark) => (level >= 3
    ? { b: '#ffd23f', a: '#fff0a6', d: '#d98a00', belly: '#fff7cc', beak: '#ff7b00' }
    : { b: body, a: accent, d: dark || body, belly: '#fff7ea', beak: '#ff9f1c' });

  const eye = (cx, cy, r = 4.2) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${INK}"/><circle cx="${cx + r * 0.32}" cy="${cy - r * 0.32}" r="${(r * 0.36).toFixed(1)}" fill="#fff"/>`;
  const goldSparkles = (level) => (level >= 3
    ? `<path d="M12 16 l2.5 5 5 2.5 -5 2.5 -2.5 5 -2.5-5 -5-2.5 5-2.5z M86 14 l2 4 4 2 -4 2 -2 4 -2-4 -4-2 4-2z" fill="#fff3a8" stroke="#d98a00" stroke-width="1.4" stroke-linejoin="round"/>`
    : level === 2
      ? `<path d="M14 18 l2 4 4 2 -4 2 -2 4 -2-4 -4-2 4-2z" fill="#ffd23f" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`
      : '');

  const wrap = (id, level, inner, extra) =>
    `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="bird-svg${level >= 3 ? ' gold' : ''}" data-cuckoo="${id}"${extra || ''}>${inner}${goldSparkles(level)}</svg>`;

  const CUCKOOS = [
    {
      id: 'classic', hour: 12, trick: 'hop',
      name: { ca: 'Cucut clàssic', es: 'Cuco clásico', en: 'Classic cuckoo' },
      call: { ca: 'Cucut!', es: '¡Cucú!', en: 'Cuckoo!' },
      draw(lv = 1) {
        const p = pal(lv, '#a85c32', '#e09f5a', '#7c3f1d');
        return wrap('classic', lv, `
          <path d="M26 66 L8 58 L16 70 L9 79 L28 73 Z" fill="${p.d}" ${S}/>
          <ellipse cx="48" cy="65" rx="26" ry="22" fill="${p.b}" ${S}/>
          <ellipse cx="55" cy="70" rx="14" ry="12" fill="${p.belly}"/>
          <path d="M30 62 Q44 50 56 64 Q42 74 30 62 Z" fill="${p.a}" ${S2}/>
          <path d="M44 21 Q52 8 60 19 Q64 11 66 23" fill="${p.a}" ${S2}/>
          <circle cx="54" cy="36" r="18" fill="${p.b}" ${S}/>
          <path d="M70 31 L90 36 L70 42 Z" fill="${p.beak}" ${S}/>
          ${eye(60, 32)}
          <path d="M55 62 a4 4 0 1 1 0 8 a4 4 0 1 1 0-8 M55 70 v7 M55 74 h4" fill="none" stroke="${p.a}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M41 86 v8 M36 94 h9 M55 86 v8 M50 94 h9" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'sneezy', hour: 7, trick: 'hop', fx: 'sneeze',
      name: { ca: 'Cucut esternudador', es: 'Cuco estornudador', en: 'Sneezy cuckoo' },
      call: { ca: 'Cu-cu… ATXIM!', es: 'Cu-cu… ¡ACHÍS!', en: 'Cuck… ACHOO!' },
      draw(lv = 1) {
        const p = pal(lv, '#7fb069', '#e63946', '#588157');
        return wrap('sneezy', lv, `
          <path d="M20 68 Q8 60 14 52 Q24 58 28 64 Z" fill="${p.d}" ${S}/>
          <ellipse cx="44" cy="64" rx="28" ry="24" fill="${p.b}" ${S}/>
          <circle cx="50" cy="38" r="19" fill="${p.b}" ${S}/>
          <path d="M32 52 Q50 58 67 51 L65 60 Q50 66 34 60 Z" fill="${p.a}" ${S2}/>
          <path d="M38 58 L30 78 L42 78 L46 60 Z" fill="${p.a}" ${S2}/>
          <circle cx="38" cy="68" r="2.2" fill="#fff"/><circle cx="50" cy="57" r="2" fill="#fff"/>
          <path d="M67 34 L84 31 L69 44 Z" fill="${p.beak}" ${S}/>
          <path d="M51 31 L59 35 L51 39" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M84 22 Q92 18 90 26 Q86 27 84 22 Z M87 38 Q96 36 93 44 Q88 44 87 38 Z M77 18 Q82 12 83 19 Z" fill="#64d2ff" ${S2}/>
          <path d="M36 86 v8 M50 86 v8" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'sleepy', hour: 23, trick: 'wave', fx: 'yawn',
      name: { ca: 'Cucut dormilega', es: 'Cuco dormilón', en: 'Sleepy cuckoo' },
      call: { ca: 'Cu… cut… rooonc…', es: 'Cu… cú… zzz', en: 'Cuck… oo… zzz' },
      draw(lv = 1) {
        const p = pal(lv, '#8e9aaf', '#5e60ce', '#6c757d');
        return wrap('sleepy', lv, `
          <rect x="64" y="60" width="24" height="18" rx="6" fill="#fff3d6" ${S2}/>
          <ellipse cx="46" cy="68" rx="27" ry="22" fill="${p.b}" ${S}/>
          <ellipse cx="50" cy="72" rx="15" ry="13" fill="${p.belly}"/>
          <circle cx="48" cy="42" r="18" fill="${p.b}" ${S}/>
          <path d="M31 35 Q45 8 72 16 Q56 26 66 36 Z" fill="${p.a}" ${S}/>
          <circle cx="74" cy="18" r="6" fill="#fff" ${S2}/>
          <path d="M64 42 L77 45 L64 49 Z" fill="${p.beak}" ${S2}/>
          <path d="M51 39 Q56 44 61 39" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
          <path d="M77 32 h8 l-8 7 h8 M85 20 h6 l-6 5 h6" fill="none" stroke="${p.a}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M38 89 v6 M52 89 v6" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'opera', hour: 19, trick: 'sing', fx: 'opera',
      name: { ca: 'Cucut cantant', es: 'Cuco cantante', en: 'Opera cuckoo' },
      call: { ca: 'Cuuuuu-cuuuuut!', es: '¡Cuuuuu-cúúúú!', en: 'Cuuuuck-ooooo!' },
      draw(lv = 1) {
        const p = pal(lv, '#e56b6f', '#ffd23f', '#b56576');
        return wrap('opera', lv, `
          <path d="M22 62 Q10 46 28 52 Z" fill="${p.d}" ${S}/>
          <ellipse cx="48" cy="67" rx="28" ry="23" fill="${p.b}" ${S}/>
          <path d="M28 56 Q34 64 40 56 Q46 64 52 56 Q58 64 64 56 Q68 62 66 66 Q48 73 28 65 Z" fill="#fff" ${S2}/>
          <circle cx="48" cy="40" r="18" fill="${p.b}" ${S}/>
          <path d="M31 34 Q48 16 65 34 Z" fill="${p.a}" ${S}/>
          <path d="M33 28 Q16 14 22 6 Q28 16 37 22 Z M63 28 Q80 14 74 6 Q68 16 59 22 Z" fill="#fffaf0" ${S2}/>
          <path d="M64 35 L86 30 L72 41 L84 48 L63 45 Z" fill="${p.beak}" ${S2}/>
          <path d="M52 36 Q56 32 60 36" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M84 18 v12 M84 18 l9-3 v11" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="81" cy="30" r="3" fill="${p.b}"/><circle cx="90" cy="27" r="3" fill="${p.b}"/>
          <path d="M40 89 v6 M56 89 v6" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'pirate', hour: 15, trick: 'dance',
      name: { ca: 'Cucut pirata', es: 'Cuco pirata', en: 'Pirate cuckoo' },
      call: { ca: 'Cucut, arr!', es: '¡Cucú, arr!', en: 'Cuckoo, arr!' },
      draw(lv = 1) {
        const p = pal(lv, '#5c4d7d', '#e63946', '#3d345c');
        return wrap('pirate', lv, `
          <ellipse cx="48" cy="66" rx="25" ry="21" fill="${p.b}" ${S}/>
          <path d="M34 62 H68 M32 70 H67 M37 78 H62" stroke="#fff" stroke-width="3" opacity=".8"/>
          <path d="M26 60 Q14 66 20 75 Q26 78 24 72" fill="none" stroke="#c0c8d0" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="52" cy="40" r="17" fill="${p.b}" ${S}/>
          <path d="M22 30 Q52 4 82 30 Q66 36 52 34 Q38 36 22 30 Z" fill="#2b2d42" ${S}/>
          <circle cx="52" cy="21" r="4.5" fill="#fff"/><path d="M46 27 L58 21 M46 21 L58 27" stroke="#fff" stroke-width="2"/>
          <path d="M68 37 L86 41 L68 46 Z" fill="${p.beak}" ${S}/>
          <line x1="37" y1="35" x2="66" y2="39" stroke="${INK}" stroke-width="2.5"/>
          <circle cx="56" cy="38" r="5.5" fill="#1e1e2e" ${S2}/>
          <path d="M42 87 v8" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M56 87 L59 95 L53 95 Z" fill="#a0522d" ${S2}/>
        `);
      },
    },
    {
      id: 'king', hour: 13, trick: 'glow',
      name: { ca: 'Cucut rei', es: 'Cuco rey', en: 'King cuckoo' },
      call: { ca: 'Cucut reial!', es: '¡Cucú real!', en: 'Royal cuckoo!' },
      draw(lv = 1) {
        const p = pal(lv, '#ff9f1c', '#d62828', '#e07a00');
        return wrap('king', lv, `
          <path d="M30 50 L12 88 Q36 94 56 86 L46 50 Z" fill="${p.a}" ${S}/>
          <path d="M14 85 Q34 91 54 84" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
          <ellipse cx="52" cy="66" rx="22" ry="22" fill="${p.b}" ${S}/>
          <ellipse cx="57" cy="68" rx="12" ry="13" fill="${p.belly}"/>
          <circle cx="54" cy="39" r="17" fill="${p.b}" ${S}/>
          <path d="M38 28 L35 10 L46 19 L54 7 L62 19 L73 10 L70 28 Z" fill="#ffd23f" ${S}/>
          <circle cx="54" cy="18" r="2.8" fill="#e63946"/><circle cx="43" cy="22" r="2.2" fill="#3a86ff"/><circle cx="65" cy="22" r="2.2" fill="#2ec4b6"/>
          <path d="M70 35 L86 39 L70 44 Z" fill="${p.beak}" ${S}/>
          ${eye(60, 36)}
          <line x1="80" y1="54" x2="80" y2="88" stroke="#d98a00" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="80" cy="52" r="5.5" fill="#ffd23f" ${S2}/>
          <path d="M46 87 v7 M58 87 v7" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'cool', hour: 16, trick: 'dance',
      name: { ca: 'Cucut molt guai', es: 'Cuco muy guay', en: 'Cool cuckoo' },
      call: { ca: 'Cucut, yeah!', es: '¡Cucú, yeah!', en: 'Cuckoo, yeah!' },
      draw(lv = 1) {
        const p = pal(lv, '#3a86ff', '#ff006e', '#1d5bbf');
        return wrap('cool', lv, `
          <path d="M22 70 L8 60 L24 56 Z" fill="${p.d}" ${S}/>
          <ellipse cx="46" cy="67" rx="24" ry="21" fill="${p.b}" ${S}/>
          <path d="M28 54 L66 56 L62 67 L32 65 Z" fill="#2b2d42" ${S2}/>
          <circle cx="52" cy="38" r="18" fill="${p.b}" ${S}/>
          <path d="M35 28 Q30 12 52 14 Q68 12 72 22 Q58 24 44 26 Z" fill="#1e1e2e" ${S}/>
          <path d="M68 37 L86 41 L68 46 Z" fill="${p.beak}" ${S}/>
          <path d="M42 32 H72 L69 43 H59 L56 38 L53 43 H44 Z" fill="#1b1b2f" ${S2}/>
          <line x1="46" y1="35" x2="51" y2="39" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
          <line x1="62" y1="35" x2="67" y2="39" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
          <path d="M34 36 C30 22 40 16 40 28" fill="none" stroke="${p.a}" stroke-width="3.5" stroke-linecap="round"/>
          <rect x="30" y="32" width="7" height="12" rx="3" fill="${p.a}" ${S2}/>
          <path d="M40 87 v7 M54 87 v7" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'pizza', hour: 14, trick: 'spin', fx: 'yum',
      name: { ca: 'Cucut pizzer', es: 'Cuco pizzero', en: 'Pizza cuckoo' },
      call: { ca: 'Cucut… nyam!', es: 'Cucú… ¡ñam!', en: 'Cuckoo… yum!' },
      draw(lv = 1) {
        const p = pal(lv, '#f4a261', '#e63946', '#e76f51');
        return wrap('pizza', lv, `
          <ellipse cx="44" cy="68" rx="26" ry="22" fill="${p.b}" ${S}/>
          <path d="M28 58 Q44 64 60 58 L58 86 Q44 90 30 86 Z" fill="#fff" ${S2}/>
          <circle cx="46" cy="40" r="17" fill="${p.b}" ${S}/>
          <path d="M30 28 C24 12 40 10 46 14 C54 8 70 14 62 28 Z" fill="#fff" ${S}/>
          <path d="M62 38 L78 41 L62 45 Z" fill="${p.beak}" ${S}/>
          ${eye(52, 35)}
          <path d="M54 45 Q62 42 66 47 M54 45 Q46 42 42 47" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
          <path d="M66 56 L94 46 L86 72 Z" fill="#ffd66b" ${S2}/>
          <path d="M66 56 L94 46" stroke="#e07a24" stroke-width="5" stroke-linecap="round"/>
          <circle cx="78" cy="58" r="3" fill="#c0392b"/><circle cx="85" cy="56" r="2.6" fill="#c0392b"/><circle cx="82" cy="64" r="2.5" fill="#3fa34d"/>
          <path d="M38 89 v6 M50 89 v6" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'party', hour: 17, trick: 'dance', fx: 'giggle',
      name: { ca: 'Cucut de festa', es: 'Cuco de fiesta', en: 'Party cuckoo' },
      call: { ca: 'Cucut, festa!', es: '¡Cucú, fiesta!', en: 'Cuckoo, party!' },
      draw(lv = 1) {
        const p = pal(lv, '#ff6fb5', '#2ec4b6', '#d63384');
        return wrap('party', lv, `
          <ellipse cx="46" cy="68" rx="24" ry="21" fill="${p.b}" ${S}/>
          <path d="M26 56 Q32 64 38 56 Q44 64 50 56 Q56 64 62 56 Q64 64 46 66 Q28 66 26 56 Z" fill="#ffd23f" ${S2}/>
          <circle cx="48" cy="41" r="17" fill="${p.b}" ${S}/>
          <path d="M35 28 L49 4 L62 28 Z" fill="${p.a}" ${S}/>
          <line x1="41" y1="20" x2="57" y2="20" stroke="#ffd23f" stroke-width="3"/>
          <circle cx="49" cy="5" r="4" fill="#ff6fb5" ${S2}/>
          <path d="M64 38 L78 41 L64 45 Z" fill="${p.beak}" ${S}/>
          <path d="M77 41 L92 38 C96 37 96 44 90 44 C87 44 87 40 90 40" fill="none" stroke="${p.a}" stroke-width="3.2" stroke-linecap="round"/>
          ${eye(54, 37)}
          <circle cx="18" cy="24" r="3" fill="#ffd23f"/><circle cx="80" cy="20" r="3" fill="#3a86ff"/><rect x="16" y="42" width="5" height="5" fill="#2ec4b6" transform="rotate(25 18 44)"/>
          <path d="M40 88 v7 M52 88 v7" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'wizard', hour: 21, trick: 'glow', fx: 'magic',
      name: { ca: 'Cucut mag', es: 'Cuco mago', en: 'Wizard cuckoo' },
      call: { ca: 'Abracadacucut!', es: '¡Abracadacucú!', en: 'Abracadacuckoo!' },
      draw(lv = 1) {
        const p = pal(lv, '#6a4c93', '#ffd23f', '#48316b');
        return wrap('wizard', lv, `
          <path d="M30 52 L22 88 Q48 94 70 88 L64 52 Z" fill="${p.b}" ${S}/>
          <circle cx="40" cy="72" r="2.5" fill="${p.a}"/><circle cx="56" cy="78" r="2.5" fill="${p.a}"/>
          <circle cx="48" cy="40" r="16" fill="${p.d}" ${S}/>
          <path d="M38 48 Q48 70 60 48 Q50 56 38 48 Z" fill="#f4f4f8" ${S2}/>
          <path d="M22 31 Q48 24 74 31 Q56 34 22 31 Z" fill="${p.b}" ${S}/>
          <path d="M34 28 L46 3 L66 12 L58 14 L62 28 Z" fill="${p.b}" ${S}/>
          <path d="M62 37 L77 40 L62 44 Z" fill="${p.beak}" ${S}/>
          ${eye(54, 37)}
          <line x1="70" y1="68" x2="88" y2="48" stroke="#8d5a2b" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M89 40 l2.5 5 5.5 1 -4 4 1 5.5 -5-2.5 -5 2.5 1-5.5 -4-4 5.5-1 z" fill="${p.a}" ${S2}/>
          <path d="M42 89 v6 M54 89 v6" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'space', hour: 0, trick: 'fly',
      name: { ca: 'Cucut astronauta', es: 'Cuco astronauta', en: 'Astronaut cuckoo' },
      call: { ca: 'Cucut… des de la Lluna!', es: 'Cucú… ¡desde la Luna!', en: 'Cuckoo… from the Moon!' },
      draw(lv = 1) {
        const p = pal(lv, '#e9eef2', '#3a86ff', '#90a4ae');
        return wrap('space', lv, `
          <rect x="14" y="50" width="16" height="28" rx="6" fill="${p.d}" ${S}/>
          <path d="M17 78 L21 90 L26 78 Z" fill="#ff9f1c"/>
          <rect x="30" y="54" width="38" height="34" rx="14" fill="${p.b}" ${S}/>
          <rect x="42" y="64" width="16" height="10" rx="3" fill="${p.a}" ${S2}/>
          <circle cx="50" cy="34" r="24" fill="#d9f4ff" fill-opacity=".55" ${S}/>
          <circle cx="50" cy="36" r="15" fill="${p.d}" ${S2}/>
          <path d="M64 33 L76 36 L64 40 Z" fill="${p.beak}" ${S2}/>
          ${eye(56, 33, 3.8)}
          <path d="M36 16 Q42 12 48 15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
          <line x1="36" y1="13" x2="30" y2="5" stroke="${INK}" stroke-width="2.5"/><circle cx="29" cy="5" r="3" fill="#ff595e"/>
          <rect x="36" y="86" width="10" height="8" rx="3" fill="${p.a}" ${S2}/>
          <rect x="52" y="86" width="10" height="8" rx="3" fill="${p.a}" ${S2}/>
        `);
      },
    },
    {
      id: 'detective', hour: 11, trick: 'wave',
      name: { ca: 'Cucut detectiu', es: 'Cuco detective', en: 'Detective cuckoo' },
      call: { ca: 'Cucut! Pista trobada!', es: '¡Cucú! ¡Pista encontrada!', en: 'Cuckoo! Clue found!' },
      draw(lv = 1) {
        const p = pal(lv, '#bc6c25', '#dda15e', '#8d4f1a');
        return wrap('detective', lv, `
          <path d="M24 52 Q46 46 68 58 L64 86 Q44 92 22 84 Z" fill="${p.b}" ${S}/>
          <path d="M26 56 Q44 64 64 58 L60 72 Q44 76 24 70 Z" fill="${p.a}" ${S2}/>
          <circle cx="48" cy="38" r="16" fill="${p.a}" ${S}/>
          <path d="M28 30 Q48 14 68 30 Z" fill="${p.b}" ${S}/>
          <path d="M22 30 Q30 27 36 30 M60 30 Q68 27 74 30" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M62 35 L77 38 L62 42 Z" fill="${p.beak}" ${S}/>
          ${eye(54, 35)}
          <line x1="78" y1="74" x2="90" y2="88" stroke="#6b3f2a" stroke-width="5" stroke-linecap="round"/>
          <circle cx="72" cy="66" r="12" fill="#e0f7ff" stroke="${INK}" stroke-width="3.5"/>
          <path d="M66 61 Q70 57 75 60" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M36 86 v8 M50 86 v8" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'fancy', hour: 18, trick: 'hop',
      name: { ca: 'Cucut elegant', es: 'Cuco elegante', en: 'Fancy cuckoo' },
      call: { ca: 'Cucut, senyoretes!', es: '¡Cucú, señoritas!', en: 'Cuckoo, ladies!' },
      draw(lv = 1) {
        const p = pal(lv, '#d4a373', '#e63946', '#9c6644');
        return wrap('fancy', lv, `
          <ellipse cx="46" cy="70" rx="20" ry="22" fill="${p.b}" ${S}/>
          <path d="M40 54 L46 78 L52 54 Z" fill="#fff"/>
          <path d="M36 53 L46 58 L36 63 Z M56 53 L46 58 L56 63 Z" fill="${p.a}" ${S2}/>
          <circle cx="48" cy="40" r="15" fill="${p.b}" ${S}/>
          <rect x="36" y="4" width="24" height="22" rx="3" fill="#2b2d42" ${S}/>
          <rect x="36" y="20" width="24" height="5" fill="${p.a}"/>
          <line x1="28" y1="26" x2="68" y2="26" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M62 37 L78 40 L62 44 Z" fill="${p.beak}" ${S}/>
          ${eye(53, 37, 3.5)}
          <circle cx="53" cy="37" r="6.5" fill="none" stroke="#ffd23f" stroke-width="2.2"/>
          <path d="M76 58 Q82 50 86 58 L86 92" fill="none" stroke="#6b3f2a" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M40 90 v5 M52 90 v5" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'rock', hour: 20, trick: 'dance', fx: 'rock',
      name: { ca: 'Cucut rocker', es: 'Cuco rockero', en: 'Rock cuckoo' },
      call: { ca: 'Cucuuut! Rock and roll!', es: '¡Cucúúú! ¡Rock and roll!', en: 'Cuckooo! Rock and roll!' },
      draw(lv = 1) {
        const p = pal(lv, '#343a40', '#ff006e', '#212529');
        return wrap('rock', lv, `
          <ellipse cx="48" cy="68" rx="23" ry="20" fill="${p.b}" ${S}/>
          <circle cx="50" cy="40" r="17" fill="${p.b}" ${S}/>
          <path d="M36 27 L32 10 L44 19 L49 4 L56 19 L68 10 L62 27 Z" fill="${p.a}" ${S}/>
          <path d="M66 37 L84 40 L66 45 Z" fill="${p.beak}" ${S}/>
          <path d="M47 32 L54 36 L50 38 L57 44" fill="none" stroke="#ffd23f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          ${eye(56, 36)}
          <path d="M20 74 L48 64 L40 84 L12 88 Z" fill="#e63946" ${S2}/>
          <line x1="46" y1="68" x2="86" y2="54" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>
          <circle cx="88" cy="53" r="4" fill="#2b2d42" ${S2}/>
          <path d="M42 87 v7 M54 87 v7" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'baby', hour: 8, trick: 'hop',
      name: { ca: 'Cucut nadó', es: 'Cuco bebé', en: 'Baby cuckoo' },
      call: { ca: 'Cucutet!', es: '¡Cuquito!', en: 'Cuckoo-coo!' },
      draw(lv = 1) {
        const p = pal(lv, '#ffc8dd', '#ffafcc', '#ff8fab');
        return wrap('baby', lv, `
          <circle cx="50" cy="48" r="24" fill="${p.b}" ${S}/>
          <path d="M48 24 Q42 12 52 14 Q56 8 58 22" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
          <path d="M22 58 L32 66 L41 56 L50 66 L59 56 L68 66 L78 58 C78 86 64 94 50 94 C36 94 22 86 22 58 Z" fill="#fffaf0" ${S}/>
          <path d="M66 44 L79 47 L66 51 Z" fill="${p.beak}" ${S2}/>
          ${eye(56, 42, 4.8)}
          <circle cx="48" cy="49" r="3.6" fill="#ff8fab" opacity=".7"/>
        `);
      },
    },
    {
      id: 'ghost', hour: 1, trick: 'fly',
      name: { ca: 'Cucut fantasma', es: 'Cuco fantasma', en: 'Ghost cuckoo' },
      call: { ca: 'Cucuuuuu-uuuu!', es: '¡Cucúúúú-uuuu!', en: 'Cuckooooo-oooo!' },
      draw(lv = 1) {
        const p = pal(lv, '#eef2ff', '#a5b4fc', '#c7d2fe');
        return wrap('ghost', lv, `
          <path d="M24 54 C24 22 72 22 72 54 L76 86 Q66 78 58 88 Q48 78 38 88 Q30 78 20 86 Z" fill="${p.b}" ${S}/>
          <path d="M70 42 L86 46 L70 50 Z" fill="${lv >= 3 ? p.beak : '#a5b4fc'}" ${S2}/>
          <ellipse cx="44" cy="44" rx="5" ry="6.5" fill="${INK}"/><ellipse cx="58" cy="44" rx="5" ry="6.5" fill="${INK}"/>
          <circle cx="45" cy="42" r="2" fill="#fff"/><circle cx="59" cy="42" r="2" fill="#fff"/>
          <ellipse cx="51" cy="56" rx="4" ry="5" fill="${INK}"/>
          <line x1="84" y1="54" x2="84" y2="62" stroke="${INK}" stroke-width="2.2"/>
          <rect x="78" y="62" width="12" height="14" rx="4" fill="#ffd23f" ${S2}/>
        `, lv >= 3 ? '' : ' opacity=".92"');
      },
    },
    {
      id: 'rainbow', hour: 10, trick: 'spin',
      name: { ca: 'Cucut de colors', es: 'Cuco arcoíris', en: 'Rainbow cuckoo' },
      call: { ca: 'Cucut de colors!', es: '¡Cucú de colores!', en: 'Colourful cuckoo!' },
      draw(lv = 1) {
        const g = `ck-rb-${++uid}`;
        const p = pal(lv, `url(#${g})`, '#ffca3a', '#6a4c93');
        return wrap('rainbow', lv, `
          ${lv >= 3 ? '' : `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff595e"/><stop offset=".35" stop-color="#ffca3a"/><stop offset=".65" stop-color="#8ac926"/><stop offset="1" stop-color="#1982c4"/></linearGradient></defs>`}
          <ellipse cx="24" cy="40" rx="18" ry="8" fill="${lv >= 3 ? '#ffd23f' : '#ff595e'}" transform="rotate(35 24 40)" ${S2}/>
          <ellipse cx="18" cy="52" rx="19" ry="8" fill="${lv >= 3 ? '#ffe066' : '#ffca3a'}" transform="rotate(15 18 52)" ${S2}/>
          <ellipse cx="18" cy="65" rx="19" ry="8" fill="${lv >= 3 ? '#ffc300' : '#8ac926'}" transform="rotate(-8 18 65)" ${S2}/>
          <ellipse cx="24" cy="77" rx="18" ry="8" fill="${lv >= 3 ? '#f4a261' : '#1982c4'}" transform="rotate(-28 24 77)" ${S2}/>
          <ellipse cx="52" cy="66" rx="22" ry="20" fill="${p.b}" ${S}/>
          <circle cx="56" cy="39" r="17" fill="${p.b}" ${S}/>
          <path d="M40 24 C38 14 48 12 52 16 C56 10 68 14 66 24 Z" fill="#fff" ${S2}/>
          <path d="M72 35 L89 39 L72 44 Z" fill="${p.beak}" ${S}/>
          ${eye(61, 36)}
          <path d="M46 86 v8 M58 86 v8" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'frog', hour: 6, trick: 'hop', fx: 'boing',
      name: { ca: 'Cucut granota', es: 'Cuco rana', en: 'Frog cuckoo' },
      call: { ca: 'Cuc-rac! Cuc-rac!', es: '¡Cuc-rac! ¡Cuc-rac!', en: 'Cuck-ribbit!' },
      draw(lv = 1) {
        const p = pal(lv, '#5cc95c', '#a7f3a7', '#3b9c3b');
        return wrap('frog', lv, `
          <ellipse cx="48" cy="86" rx="34" ry="8" fill="#2a9d8f" ${S2}/>
          <ellipse cx="48" cy="66" rx="29" ry="20" fill="${p.b}" ${S}/>
          <ellipse cx="50" cy="70" rx="18" ry="12" fill="${p.a}"/>
          <circle cx="38" cy="34" r="11" fill="${p.b}" ${S}/><circle cx="60" cy="34" r="11" fill="${p.b}" ${S}/>
          <circle cx="38" cy="34" r="6" fill="#fff"/><circle cx="60" cy="34" r="6" fill="#fff"/>
          ${eye(39, 34, 3.2)}${eye(61, 34, 3.2)}
          <ellipse cx="49" cy="48" rx="22" ry="13" fill="${p.b}" ${S}/>
          <path d="M34 50 Q50 58 66 50" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
          <path d="M62 51 Q82 48 88 38" fill="none" stroke="#ff6fb5" stroke-width="4" stroke-linecap="round"/>
          <circle cx="89" cy="36" r="3" fill="${INK}"/>
        `);
      },
    },
    {
      id: 'robot', hour: 4, trick: 'spin', fx: 'beep',
      name: { ca: 'Cucut robot', es: 'Cuco robot', en: 'Robot cuckoo' },
      call: { ca: 'CU-CUT. BIP.', es: 'CU-CÚ. BIP.', en: 'CUCK-OO. BEEP.' },
      draw(lv = 1) {
        const p = pal(lv, '#9aa5b1', '#38bdf8', '#64748b');
        return wrap('robot', lv, `
          <path d="M24 62 H12 M10 55 a7 7 0 1 0 0 14 M10 55 a7 7 0 1 1 0 14" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="50" y1="22" x2="50" y2="9" stroke="${INK}" stroke-width="3.5"/>
          <circle cx="50" cy="8" r="5" fill="#ff595e" ${S2}/>
          <rect x="26" y="54" width="46" height="34" rx="8" fill="${p.b}" ${S}/>
          <circle cx="49" cy="71" r="8" fill="${p.a}" ${S2}/><circle cx="49" cy="71" r="3" fill="${p.b}"/>
          <rect x="30" y="22" width="38" height="30" rx="7" fill="${p.b}" ${S}/>
          <rect x="36" y="29" width="26" height="12" rx="4" fill="#1e293b"/>
          <circle cx="44" cy="35" r="3.2" fill="#38bdf8"/><circle cx="55" cy="35" r="3.2" fill="#38bdf8"/>
          <path d="M68 34 L86 38 L68 43 Z" fill="${p.beak}" ${S}/>
          <rect x="36" y="88" width="8" height="7" rx="2" fill="${p.d}" ${S2}/>
          <rect x="54" y="88" width="8" height="7" rx="2" fill="${p.d}" ${S2}/>
        `);
      },
    },
    {
      id: 'vampire', hour: 22, trick: 'fly',
      name: { ca: 'Cucut vampir', es: 'Cuco vampiro', en: 'Vampire cuckoo' },
      call: { ca: 'Cucut… muahaha!', es: 'Cucú… ¡muajaja!', en: 'Cuckoo… mwahaha!' },
      draw(lv = 1) {
        const p = pal(lv, '#3d405b', '#d62828', '#25273a');
        return wrap('vampire', lv, `
          <path d="M32 58 L6 38 L14 60 L8 72 L24 68 L30 78 Z M66 58 L94 38 L86 60 L92 72 L76 68 L70 78 Z" fill="${p.d}" ${S}/>
          <path d="M28 52 L22 30 L40 46 Z M70 52 L76 30 L58 46 Z" fill="${p.a}" ${S2}/>
          <ellipse cx="49" cy="68" rx="21" ry="20" fill="${p.b}" ${S}/>
          <circle cx="49" cy="38" r="17" fill="#e5e5f0" ${S}/>
          <path d="M33 34 Q42 20 49 30 Q56 20 65 34 Q62 18 49 18 Q36 18 33 34 Z" fill="${p.d}" ${S2}/>
          <path d="M62 39 L78 42 L62 46 Z" fill="${p.beak}" ${S2}/>
          <path d="M44 47 L46 53 L49 47 M54 47 L56 53 L59 47" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
          ${eye(44, 36, 3.6)}${eye(56, 36, 3.6)}
          <path d="M42 87 v7 M56 87 v7" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'diver', hour: 9, trick: 'splash',
      name: { ca: 'Cucut bussejador', es: 'Cuco buceador', en: 'Diver cuckoo' },
      call: { ca: 'Cu-glup-cut!', es: '¡Cu-glup-cú!', en: 'Cuck-bloop!' },
      draw(lv = 1) {
        const p = pal(lv, '#0096c7', '#ffb703', '#0077b6');
        return wrap('diver', lv, `
          <path d="M72 34 V14 Q72 8 79 8" fill="none" stroke="${p.a}" stroke-width="5" stroke-linecap="round"/>
          <circle cx="84" cy="14" r="3.5" fill="#caf0f8" ${S2}/><circle cx="88" cy="23" r="2.5" fill="#caf0f8" ${S2}/>
          <ellipse cx="46" cy="66" rx="26" ry="20" fill="${p.b}" ${S}/>
          <path d="M24 66 H68" stroke="${p.a}" stroke-width="5"/>
          <circle cx="50" cy="38" r="18" fill="${p.b}" ${S}/>
          <rect x="42" y="29" width="24" height="14" rx="7" fill="#caf0f8" ${S}/>
          ${eye(50, 36, 3.5)}${eye(60, 36, 3.5)}
          <path d="M66 41 L82 44 L66 48 Z" fill="${p.beak}" ${S2}/>
          <path d="M36 84 L26 94 L42 94 Z M52 84 L46 94 L64 94 Z" fill="${p.a}" ${S2}/>
        `);
      },
    },
    {
      id: 'chef', hour: 5, trick: 'hop', fx: 'yum',
      name: { ca: 'Cucut forner', es: 'Cuco panadero', en: 'Baker cuckoo' },
      call: { ca: 'Cucut! Ensaïmada calenta!', es: '¡Cucú! ¡Ensaimada calentita!', en: 'Cuckoo! Fresh from the oven!' },
      draw(lv = 1) {
        const p = pal(lv, '#c88d55', '#fff8eb', '#9a6136');
        return wrap('chef', lv, `
          <ellipse cx="44" cy="68" rx="26" ry="22" fill="${p.b}" ${S}/>
          <path d="M26 58 H62 L60 87 Q44 92 28 87 Z" fill="${p.a}" ${S2}/>
          <circle cx="46" cy="40" r="17" fill="${p.b}" ${S}/>
          <path d="M32 28 C24 14 36 6 46 10 C54 4 70 12 60 28 Z" fill="#fff" ${S}/>
          <line x1="34" y1="24" x2="58" y2="24" stroke="${INK}" stroke-width="2"/>
          <path d="M62 36 L78 40 L62 44 Z" fill="${p.beak}" ${S}/>
          ${eye(52, 36)}
          <rect x="64" y="64" width="28" height="6" rx="3" fill="#8d5a2b" ${S2}/>
          <circle cx="78" cy="57" r="10" fill="#e9a94b" ${S2}/>
          <path d="M78 57 m-6 0 a6 6 0 1 1 12 0 a4 4 0 1 1 -8 0 a2 2 0 1 1 4 0" fill="none" stroke="#fff7ea" stroke-width="2" stroke-linecap="round"/>
          <path d="M38 89 v6 M50 89 v6" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'painter', hour: 10, trick: 'wave',
      name: { ca: 'Cucut pintor', es: 'Cuco pintor', en: 'Painter cuckoo' },
      call: { ca: 'Cucut! Quina obra!', es: '¡Cucú! ¡Qué obra!', en: 'Cuckoo! A masterpiece!' },
      draw(lv = 1) {
        const p = pal(lv, '#f7ede2', '#e63946', '#d6ccc2');
        return wrap('painter', lv, `
          <ellipse cx="44" cy="68" rx="22" ry="21" fill="${p.b}" ${S}/>
          <circle cx="48" cy="40" r="16" fill="${p.b}" ${S}/>
          <path d="M26 28 Q44 10 68 24 Q58 32 32 30 Z" fill="${p.a}" ${S}/>
          <line x1="46" y1="16" x2="48" y2="10" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
          <path d="M63 37 L79 40 L63 44 Z" fill="${p.beak}" ${S}/>
          ${eye(54, 36)}
          <ellipse cx="76" cy="68" rx="16" ry="13" fill="#dda15e" ${S2}/>
          <circle cx="70" cy="63" r="3" fill="#e63946"/><circle cx="79" cy="62" r="3" fill="#3a86ff"/><circle cx="83" cy="70" r="3" fill="#ffd23f"/><circle cx="72" cy="73" r="2.8" fill="#2ec4b6"/>
          <line x1="16" y1="42" x2="34" y2="66" stroke="#8d5a2b" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M12 34 Q18 36 18 44 Q11 43 12 34 Z" fill="#2ec4b6" ${S2}/>
          <path d="M38 88 v7 M50 88 v7" stroke="${p.beak}" stroke-width="3.5" stroke-linecap="round"/>
        `);
      },
    },
    {
      id: 'dragon', hour: 3, trick: 'fly',
      name: { ca: 'Cucut drac', es: 'Cuco dragón', en: 'Dragon cuckoo' },
      call: { ca: 'Cu-fiuuu-cut!', es: '¡Cu-fiuuu-cú!', en: 'Cuck-woosh!' },
      draw(lv = 1) {
        const p = pal(lv, '#2a9d8f', '#ff9f1c', '#1d6f65');
        return wrap('dragon', lv, `
          <path d="M24 72 Q6 70 8 56 L16 62 L24 64 Z" fill="${p.d}" ${S2}/>
          <path d="M28 56 L8 34 L22 50 L14 58 L30 62 Z" fill="${p.a}" ${S2}/>
          <path d="M34 26 L28 18 L37 22 M30 38 L22 36 L30 43 M28 50 L20 50 L28 56" fill="${p.a}" ${S2}/>
          <ellipse cx="48" cy="66" rx="23" ry="21" fill="${p.b}" ${S}/>
          <ellipse cx="54" cy="70" rx="13" ry="13" fill="#ffe699"/>
          <circle cx="52" cy="38" r="17" fill="${p.b}" ${S}/>
          <path d="M42 23 L38 8 L48 20 Z M56 22 L62 8 L63 23 Z" fill="#ffe699" ${S2}/>
          <path d="M68 35 L84 39 L68 44 Z" fill="${p.beak}" ${S}/>
          <path d="M84 39 Q94 33 96 40 Q91 45 84 41 Z" fill="#ff595e" stroke="#ff9f1c" stroke-width="1.5"/>
          ${eye(58, 35)}
          <path d="M42 86 v8 M54 86 v8" stroke="${p.d}" stroke-width="4" stroke-linecap="round"/>
        `);
      },
    },
  ];

  // Give each cuckoo a unique hour 0..23 for Phase 2's 24-hour Clock Tower.
  CUCKOOS.forEach((c, i) => { c.hour = i; });

  const byId = (id) => CUCKOOS.find((c) => c.id === id);
  const draw = (c, level) => {
    const bird = typeof c === 'string' ? byId(c) : c;
    return bird ? bird.draw(level === undefined ? 1 : level) : '';
  };

  window.CLOCK_CUCKOOS = { list: CUCKOOS, byId, draw };
})();

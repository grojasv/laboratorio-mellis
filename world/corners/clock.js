// La torre del rellotge: Rellotgeria Tic-Tac's corner on L'illa de les Mellis (docs/WORLD.md).
// 24 distinct cuckoos (one for every hour of the 24h day, arranged in 4 stacked tower floors of 6 arched doors).
// Standalone file: loaded by world/index.html AND games/clock/index.html without needing games/clock/*.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const INK = '#3a3a5c';
  const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const S2 = `stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  const mod = (n, d) => ((n % d) + d) % d;
  const pad = (n) => String(n).padStart(2, '0');

  // ---------- Reviewed time phrases (Catalan quarts, Spanish, English) ----------
  const HOURS = {
    ca: ['dotze', 'una', 'dues', 'tres', 'quatre', 'cinc', 'sis', 'set', 'vuit', 'nou', 'deu', 'onze', 'dotze'],
    es: ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'],
    en: ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  };
  const caArt = (h) => (h === 1 ? 'la una' : 'les ' + HOURS.ca[h]);
  const caDe = (h) => (h === 1 || h === 11 ? "d'" : 'de ') + HOURS.ca[h];
  const esArt = (h) => (h === 1 ? 'la una' : 'las ' + HOURS.es[h]);
  const enH = (h) => HOURS.en[h];
  const QUART_PHRASES = {
    ca: {
      0: (h) => `${caArt(h)} en punt`,
      15: (h, n) => `un quart ${caDe(n)}`,
      30: (h, n) => `dos quarts ${caDe(n)}`,
      45: (h, n) => `tres quarts ${caDe(n)}`,
    },
    es: {
      0: (h) => `${esArt(h)} en punto`,
      15: (h) => `${esArt(h)} y cuarto`,
      30: (h) => `${esArt(h)} y media`,
      45: (h, n) => `${esArt(n)} menos cuarto`,
    },
    en: {
      0: (h) => `${enH(h)} o'clock`,
      15: (h) => `quarter past ${enH(h)}`,
      30: (h) => `half past ${enH(h)}`,
      45: (h, n) => `quarter to ${enH(n)}`,
    },
  };
  const PERIODS = {
    ca: (H) => (H >= 5 && H < 12 ? 'del matí' : H >= 12 && H < 14 ? 'del migdia' : H >= 14 && H < 20 ? 'de l’horabaixa' : H >= 20 && H < 22 ? 'del vespre' : 'de la nit'),
    es: (H) => (H >= 5 && H < 12 ? 'de la mañana' : H >= 12 && H < 14 ? 'del mediodía' : H >= 14 && H < 21 ? 'de la tarde' : 'de la noche'),
    en: (H) => (H >= 5 && H < 12 ? 'in the morning' : H === 12 ? 'at midday' : H > 12 && H < 18 ? 'in the afternoon' : H >= 18 && H < 21 ? 'in the evening' : 'at night'),
  };
  function timeWords(H, m, lang) {
    const l = lang || M.lang || 'ca';
    const h = H % 12 || 12, n = h % 12 + 1;
    const base = (QUART_PHRASES[l] || QUART_PHRASES.ca)[m](h, n);
    return `${base} ${PERIODS[l](H)}`;
  }

  // ---------- 24 distinct cuckoos (1 per hour of the 24h day, 4 floors × 6 doors) ----------
  // Each draw(lv) returns one standalone <svg viewBox="0 -6 100 108"> with NO ids, classes, variables or <text>.
  // Level 0 = silhouette (shadow), Level 1 = moved in, Level 2 = trick sparkle/note, Level 3 = keeps its own
  // middle colours so the engine's gilding (golden rim, halo, crown & twinkle) makes it golden while still itself!
  const eye = (cx, cy, r = 4.2) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${INK}"/><circle cx="${cx + r * 0.32}" cy="${cy - r * 0.32}" r="${(r * 0.36).toFixed(1)}" fill="#fff"/>`;
  const flair = (lv) => (lv >= 2
    ? `<path d="M12 12 l2.2 4.4 4.4 2.2 -4.4 2.2 -2.2 4.4 -2.2-4.4 -4.4-2.2 4.4-2.2z" fill="#ffd23f" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`
    : '');
  const wrap = (lv, inner) =>
    `<svg viewBox="0 -6 100 108" xmlns="http://www.w3.org/2000/svg">${inner}${flair(lv)}</svg>`;

  // At level >= 2, each cuckoo learns BOTH its funny call and its signature trick!
  const cuckooTrick = (kind, call, fx) => (el) => {
    if (M.sounds && M.sounds.cuckoo) M.sounds.cuckoo();
    if (fx && M.sounds && M.sounds[fx]) setTimeout(() => { if (M.sounds && M.sounds[fx]) M.sounds[fx](); }, 340);
    if (call && M.speak) {
      const txt = M.spoken ? M.spoken(M.t(call)) : M.t(call);
      M.speak(txt, M.lang, { pitch: 1.65, rate: 1.05 });
    }
    return W.make(kind, el);
  };

  // Ordered by floors: Floor 0 = Migdia (12–17h, starting with Classic at 12:00!),
  // Floor 1 = Matí (6–11h), Floor 2 = Vespre (18–23h), Floor 3 = Nit (0–5h).
  const BIRDS = [
    // --- Floor 0: Migdia (12h–17h) ---
    {
      id: 'classic', hour: 12, kind: 'hop',
      name: L('Cucut clàssic', 'Cuco clásico', 'Classic cuckoo'),
      call: L('Cucut!', '¡Cucú!', 'Cuckoo!'),
      draw: (lv) => wrap(lv, `
        <path d="M26 66 L8 58 L16 70 L9 79 L28 73 Z" fill="#7c3f1d" ${S}/>
        <ellipse cx="48" cy="65" rx="26" ry="22" fill="#a85c32" ${S}/>
        <ellipse cx="55" cy="70" rx="14" ry="12" fill="#fff7ea"/>
        <path d="M30 62 Q44 50 56 64 Q42 74 30 62 Z" fill="#e09f5a" ${S2}/>
        <path d="M44 21 Q52 8 60 19 Q64 11 66 23" fill="#e09f5a" ${S2}/>
        <circle cx="54" cy="36" r="18" fill="#a85c32" ${S}/>
        <path d="${lv >= 2 ? 'M70 30 L91 32 L72 38 L88 44 L70 43 Z' : 'M70 31 L90 36 L70 42 Z'}" fill="#ff9f1c" ${S}/>
        ${eye(60, 32)}
        <path d="M55 62 a4 4 0 1 1 0 8 a4 4 0 1 1 0-8 M55 70 v7 M55 74 h4" fill="none" stroke="#e09f5a" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M41 86 v8 M36 94 h9 M55 86 v8 M50 94 h9" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
    {
      id: 'king', hour: 13, kind: 'glow',
      name: L('Cucut rei', 'Cuco rey', 'King cuckoo'),
      call: L('Cucut reial!', '¡Cucú real!', 'Royal cuckoo!'),
      draw: (lv) => wrap(lv, `
        <path d="M30 50 L12 88 Q36 94 56 86 L46 50 Z" fill="#d62828" ${S}/>
        <path d="M14 85 Q34 91 54 84" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
        <ellipse cx="52" cy="66" rx="22" ry="22" fill="#ff9f1c" ${S}/>
        <ellipse cx="57" cy="68" rx="12" ry="13" fill="#fff7ea"/>
        <circle cx="54" cy="39" r="17" fill="#ff9f1c" ${S}/>
        <path d="M38 28 L35 10 L46 19 L54 7 L62 19 L73 10 L70 28 Z" fill="#ffd23f" ${S}/>
        <circle cx="54" cy="18" r="2.8" fill="#e63946"/><circle cx="43" cy="22" r="2.2" fill="#3a86ff"/><circle cx="65" cy="22" r="2.2" fill="#2ec4b6"/>
        <path d="M70 35 L86 39 L70 44 Z" fill="#ff7b00" ${S}/>
        ${eye(60, 36)}
        <line x1="80" y1="54" x2="80" y2="88" stroke="#d98a00" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="80" cy="52" r="5.5" fill="#ffd23f" ${S2}/>
        <path d="M46 87 v7 M58 87 v7" stroke="#ff7b00" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
    {
      id: 'pizza', hour: 14, kind: 'spin', fx: 'pop',
      name: L('Cucut pizzer', 'Cuco pizzero', 'Pizza cuckoo'),
      call: L('Cucut… nyam!', 'Cucú… ¡ñam!', 'Cuckoo… yum!'),
      draw: (lv) => wrap(lv, `
        <ellipse cx="44" cy="68" rx="26" ry="22" fill="#f4a261" ${S}/>
        <path d="M28 58 Q44 64 60 58 L58 86 Q44 90 30 86 Z" fill="#fff" ${S2}/>
        <circle cx="46" cy="40" r="17" fill="#f4a261" ${S}/>
        <path d="M30 28 C24 12 40 10 46 14 C54 8 70 14 62 28 Z" fill="#fff" ${S}/>
        <path d="M62 38 L78 41 L62 45 Z" fill="#ff9f1c" ${S}/>
        ${eye(52, 35)}
        <path d="M54 45 Q62 42 66 47 M54 45 Q46 42 42 47" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <path d="M66 56 L94 46 L86 72 Z" fill="#ffd66b" ${S2}/>
        <path d="M66 56 L94 46" stroke="#e07a24" stroke-width="5" stroke-linecap="round"/>
        <circle cx="78" cy="58" r="3" fill="#c0392b"/><circle cx="85" cy="56" r="2.6" fill="#c0392b"/><circle cx="82" cy="64" r="2.5" fill="#3fa34d"/>
        <path d="M38 89 v6 M50 89 v6" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
    {
      id: 'pirate', hour: 15, kind: 'dance',
      name: L('Cucut pirata', 'Cuco pirata', 'Pirate cuckoo'),
      call: L('Cucut, arr!', '¡Cucú, arr!', 'Cuckoo, arr!'),
      draw: (lv) => wrap(lv, `
        <ellipse cx="48" cy="66" rx="25" ry="21" fill="#5c4d7d" ${S}/>
        <path d="M34 62 H68 M32 70 H67 M37 78 H62" stroke="#fff" stroke-width="3" opacity=".85"/>
        <path d="M26 60 Q14 66 20 75 Q26 78 24 72" fill="none" stroke="#c0c8d0" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="52" cy="40" r="17" fill="#5c4d7d" ${S}/>
        <path d="M22 30 Q52 4 82 30 Q66 36 52 34 Q38 36 22 30 Z" fill="#2b2d42" ${S}/>
        <circle cx="52" cy="21" r="4.5" fill="#fff"/><path d="M46 27 L58 21 M46 21 L58 27" stroke="#fff" stroke-width="2"/>
        <path d="M68 37 L86 41 L68 46 Z" fill="#ff9f1c" ${S}/>
        <line x1="37" y1="35" x2="66" y2="39" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="56" cy="38" r="5.5" fill="#1e1e2e" ${S2}/>
        <path d="M42 87 v8" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M56 87 L59 95 L53 95 Z" fill="#a0522d" ${S2}/>
      `),
    },
    {
      id: 'cool', hour: 16, kind: 'dance',
      name: L('Cucut molt guai', 'Cuco muy guay', 'Cool cuckoo'),
      call: L('Cucut, yeah!', '¡Cucú, yeah!', 'Cuckoo, yeah!'),
      draw: (lv) => wrap(lv, `
        <path d="M22 70 L8 60 L24 56 Z" fill="#1d5bbf" ${S}/>
        <ellipse cx="46" cy="67" rx="24" ry="21" fill="#3a86ff" ${S}/>
        <path d="M28 54 L66 56 L62 67 L32 65 Z" fill="#2b2d42" ${S2}/>
        <circle cx="52" cy="38" r="18" fill="#3a86ff" ${S}/>
        <path d="M35 28 Q30 12 52 14 Q68 12 72 22 Q58 24 44 26 Z" fill="#1e1e2e" ${S}/>
        <path d="M68 37 L86 41 L68 46 Z" fill="#ff9f1c" ${S}/>
        <path d="M42 32 H72 L69 43 H59 L56 38 L53 43 H44 Z" fill="#1b1b2f" ${S2}/>
        <line x1="46" y1="35" x2="51" y2="39" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
        <line x1="62" y1="35" x2="67" y2="39" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
        <path d="M34 36 C30 22 40 16 40 28" fill="none" stroke="#ff006e" stroke-width="3.5" stroke-linecap="round"/>
        <rect x="30" y="32" width="7" height="12" rx="3" fill="#ff006e" ${S2}/>
        <path d="M40 87 v7 M54 87 v7" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
    {
      id: 'party', hour: 17, kind: 'dance', fx: 'giggle',
      name: L('Cucut de festa', 'Cuco de fiesta', 'Party cuckoo'),
      call: L('Cucut, festa!', '¡Cucú, fiesta!', 'Cuckoo, party!'),
      draw: (lv) => wrap(lv, `
        <ellipse cx="46" cy="68" rx="24" ry="21" fill="#ff6fb5" ${S}/>
        <path d="M26 56 Q32 64 38 56 Q44 64 50 56 Q56 64 62 56 Q64 64 46 66 Q28 66 26 56 Z" fill="#ffd23f" ${S2}/>
        <circle cx="48" cy="41" r="17" fill="#ff6fb5" ${S}/>
        <path d="M35 28 L49 4 L62 28 Z" fill="#2ec4b6" ${S}/>
        <line x1="41" y1="20" x2="57" y2="20" stroke="#ffd23f" stroke-width="3"/>
        <circle cx="49" cy="5" r="4" fill="#ff6fb5" ${S2}/>
        <path d="M64 38 L78 41 L64 45 Z" fill="#ff9f1c" ${S}/>
        <path d="M77 41 L92 38 C96 37 96 44 90 44 C87 44 87 40 90 40" fill="none" stroke="#2ec4b6" stroke-width="3.2" stroke-linecap="round"/>
        ${eye(54, 37)}
        <circle cx="18" cy="24" r="3" fill="#ffd23f"/><circle cx="80" cy="20" r="3" fill="#3a86ff"/><rect x="16" y="42" width="5" height="5" fill="#2ec4b6" transform="rotate(25 18 44)"/>
        <path d="M40 88 v7 M52 88 v7" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },

    // --- Floor 1: Matí (6h–11h) ---
    {
      id: 'frog', hour: 6, kind: 'hop', fx: 'boing',
      name: L('Cucut granota', 'Cuco rana', 'Frog cuckoo'),
      call: L('Cuc-rac! Cuc-rac!', '¡Cuc-rac! ¡Cuc-rac!', 'Cuck-ribbit!'),
      draw: (lv) => wrap(lv, `
        <ellipse cx="48" cy="86" rx="34" ry="8" fill="#2a9d8f" ${S2}/>
        <ellipse cx="48" cy="66" rx="29" ry="20" fill="#5cc95c" ${S}/>
        <ellipse cx="50" cy="70" rx="18" ry="12" fill="#a7f3a7"/>
        <circle cx="38" cy="34" r="11" fill="#5cc95c" ${S}/><circle cx="60" cy="34" r="11" fill="#5cc95c" ${S}/>
        <circle cx="38" cy="34" r="6" fill="#fff"/><circle cx="60" cy="34" r="6" fill="#fff"/>
        ${eye(39, 34, 3.2)}${eye(61, 34, 3.2)}
        <ellipse cx="49" cy="48" rx="22" ry="13" fill="#5cc95c" ${S}/>
        <path d="M34 50 Q50 58 66 50" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <path d="M62 51 Q82 48 88 38" fill="none" stroke="#ff6fb5" stroke-width="4" stroke-linecap="round"/>
        <circle cx="89" cy="36" r="3" fill="${INK}"/>
      `),
    },
    {
      id: 'sneezy', hour: 7, kind: 'hop', fx: 'sneeze',
      name: L('Cucut esternudador', 'Cuco estornudador', 'Sneezy cuckoo'),
      call: L('Cu-cu… ATXIM!', 'Cu-cu… ¡ACHÍS!', 'Cuck… ATISHOO!'),
      draw: (lv) => wrap(lv, `
        <path d="M20 68 Q8 60 14 52 Q24 58 28 64 Z" fill="#588157" ${S}/>
        <ellipse cx="44" cy="64" rx="28" ry="24" fill="#7fb069" ${S}/>
        <circle cx="50" cy="38" r="19" fill="#7fb069" ${S}/>
        <path d="M32 52 Q50 58 67 51 L65 60 Q50 66 34 60 Z" fill="#e63946" ${S2}/>
        <path d="M38 58 L30 78 L42 78 L46 60 Z" fill="#e63946" ${S2}/>
        <circle cx="38" cy="68" r="2.2" fill="#fff"/><circle cx="50" cy="57" r="2" fill="#fff"/>
        <path d="M67 34 L84 31 L69 44 Z" fill="#ff9f1c" ${S}/>
        <path d="M51 31 L59 35 L51 39" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M84 22 Q92 18 90 26 Q86 27 84 22 Z M87 38 Q96 36 93 44 Q88 44 87 38 Z M77 18 Q82 12 83 19 Z" fill="#64d2ff" ${S2}/>
        <path d="M36 86 v8 M50 86 v8" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
    {
      id: 'baby', hour: 8, kind: 'hop',
      name: L('Cucut nadó', 'Cuco bebé', 'Baby cuckoo'),
      call: L('Cucutet!', '¡Cuquito!', 'Cuckoo-coo!'),
      draw: (lv) => wrap(lv, `
        <circle cx="50" cy="48" r="24" fill="#ffc8dd" ${S}/>
        <path d="M48 24 Q42 12 52 14 Q56 8 58 22" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <path d="M22 58 L32 66 L41 56 L50 66 L59 56 L68 66 L78 58 C78 86 64 94 50 94 C36 94 22 86 22 58 Z" fill="#fffaf0" ${S}/>
        <path d="M66 44 L79 47 L66 51 Z" fill="#ff9f1c" ${S2}/>
        ${eye(56, 42, 4.8)}
        <circle cx="48" cy="49" r="3.6" fill="#ff8fab" opacity=".75"/>
      `),
    },
    {
      id: 'diver', hour: 9, kind: 'splash',
      name: L('Cucut bussejador', 'Cuco buceador', 'Diver cuckoo'),
      call: L('Cu-glup-cut!', '¡Cu-glup-cú!', 'Cuck-bloop!'),
      draw: (lv) => wrap(lv, `
        <path d="M72 34 V14 Q72 8 79 8" fill="none" stroke="#ffb703" stroke-width="5" stroke-linecap="round"/>
        <circle cx="84" cy="14" r="3.5" fill="#caf0f8" ${S2}/><circle cx="88" cy="23" r="2.5" fill="#caf0f8" ${S2}/>
        <ellipse cx="46" cy="66" rx="26" ry="20" fill="#0096c7" ${S}/>
        <path d="M24 66 H68" stroke="#ffb703" stroke-width="5"/>
        <circle cx="50" cy="38" r="18" fill="#0096c7" ${S}/>
        <rect x="42" y="29" width="24" height="14" rx="7" fill="#caf0f8" ${S}/>
        ${eye(50, 36, 3.5)}${eye(60, 36, 3.5)}
        <path d="M66 41 L82 44 L66 48 Z" fill="#ff9f1c" ${S2}/>
        <path d="M36 84 L26 94 L42 94 Z M52 84 L46 94 L64 94 Z" fill="#ffb703" ${S2}/>
      `),
    },
    {
      id: 'rainbow', hour: 10, kind: 'spin',
      name: L('Cucut de colors', 'Cuco arcoíris', 'Rainbow cuckoo'),
      call: L('Cucut de colors!', '¡Cucú de colores!', 'Colourful cuckoo!'),
      draw: (lv) => wrap(lv, `
        <ellipse cx="24" cy="38" rx="18" ry="8" fill="#ff595e" transform="rotate(36 24 38)" ${S2}/>
        <ellipse cx="18" cy="51" rx="19" ry="8" fill="#ffca3a" transform="rotate(15 18 51)" ${S2}/>
        <ellipse cx="18" cy="64" rx="19" ry="8" fill="#8ac926" transform="rotate(-8 18 64)" ${S2}/>
        <ellipse cx="24" cy="77" rx="18" ry="8" fill="#1982c4" transform="rotate(-28 24 77)" ${S2}/>
        <ellipse cx="52" cy="66" rx="22" ry="20" fill="#6a4c93" ${S}/>
        <path d="M33 60 Q52 50 71 60" fill="none" stroke="#ff595e" stroke-width="5"/>
        <path d="M32 67 Q52 57 72 67" fill="none" stroke="#ffca3a" stroke-width="5"/>
        <path d="M34 74 Q52 65 70 74" fill="none" stroke="#8ac926" stroke-width="5"/>
        <circle cx="56" cy="39" r="17" fill="#1982c4" ${S}/>
        <path d="M40 24 C38 14 48 12 52 16 C56 10 68 14 66 24 Z" fill="#fff" ${S2}/>
        <path d="M72 35 L89 39 L72 44 Z" fill="#ff9f1c" ${S}/>
        ${eye(61, 36)}
        <path d="M46 86 v8 M58 86 v8" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
    {
      id: 'detective', hour: 11, kind: 'wave',
      name: L('Cucut detectiu', 'Cuco detective', 'Detective cuckoo'),
      call: L('Cucut! Pista trobada!', '¡Cucú! ¡Pista encontrada!', 'Cuckoo! Clue found!'),
      draw: (lv) => wrap(lv, `
        <path d="M24 52 Q46 46 68 58 L64 86 Q44 92 22 84 Z" fill="#bc6c25" ${S}/>
        <path d="M26 56 Q44 64 64 58 L60 72 Q44 76 24 70 Z" fill="#dda15e" ${S2}/>
        <circle cx="48" cy="38" r="16" fill="#dda15e" ${S}/>
        <path d="M28 30 Q48 14 68 30 Z" fill="#bc6c25" ${S}/>
        <path d="M22 30 Q30 27 36 30 M60 30 Q68 27 74 30" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M62 35 L77 38 L62 42 Z" fill="#ff9f1c" ${S}/>
        ${eye(54, 35)}
        <line x1="78" y1="74" x2="90" y2="88" stroke="#6b3f2a" stroke-width="5" stroke-linecap="round"/>
        <circle cx="72" cy="66" r="12" fill="#e0f7ff" stroke="${INK}" stroke-width="3.5"/>
        <path d="M66 61 Q70 57 75 60" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M36 86 v8 M50 86 v8" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },

    // --- Floor 2: Vespre (18h–23h) ---
    {
      id: 'fancy', hour: 18, kind: 'hop',
      name: L('Cucut elegant', 'Cuco elegante', 'Fancy cuckoo'),
      call: L('Cucut, senyoretes!', '¡Cucú, señoritas!', 'Cuckoo, ladies!'),
      draw: (lv) => wrap(lv, `
        <ellipse cx="46" cy="70" rx="20" ry="22" fill="#d4a373" ${S}/>
        <path d="M40 54 L46 78 L52 54 Z" fill="#fff"/>
        <path d="M36 53 L46 58 L36 63 Z M56 53 L46 58 L56 63 Z" fill="#e63946" ${S2}/>
        <circle cx="48" cy="40" r="15" fill="#d4a373" ${S}/>
        <rect x="36" y="4" width="24" height="22" rx="3" fill="#2b2d42" ${S}/>
        <rect x="36" y="20" width="24" height="5" fill="#e63946"/>
        <line x1="28" y1="26" x2="68" y2="26" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M62 37 L78 40 L62 44 Z" fill="#ff9f1c" ${S}/>
        ${eye(53, 37, 3.5)}
        <circle cx="53" cy="37" r="6.5" fill="none" stroke="#ffd23f" stroke-width="2.2"/>
        <path d="M76 58 Q82 50 86 58 L86 92" fill="none" stroke="#6b3f2a" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M40 90 v5 M52 90 v5" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
    {
      id: 'opera', hour: 19, kind: 'sing', fx: 'win',
      name: L('Cucut cantant', 'Cuco cantante', 'Opera cuckoo'),
      call: L('Cuuuuu-cuuuuut!', '¡Cuuuuu-cúúúú!', 'Cuuuuck-ooooo!'),
      draw: (lv) => wrap(lv, `
        <path d="M22 62 Q10 46 28 52 Z" fill="#b56576" ${S}/>
        <ellipse cx="48" cy="67" rx="28" ry="23" fill="#e56b6f" ${S}/>
        <path d="M28 56 Q34 64 40 56 Q46 64 52 56 Q58 64 64 56 Q68 62 66 66 Q48 73 28 65 Z" fill="#fff" ${S2}/>
        <circle cx="48" cy="40" r="18" fill="#e56b6f" ${S}/>
        <path d="M31 34 Q48 16 65 34 Z" fill="#ffd23f" ${S}/>
        <path d="M33 28 Q16 14 22 6 Q28 16 37 22 Z M63 28 Q80 14 74 6 Q68 16 59 22 Z" fill="#fffaf0" ${S2}/>
        <path d="M64 35 L86 30 L72 41 L84 48 L63 45 Z" fill="#ff9f1c" ${S2}/>
        <path d="M52 36 Q56 32 60 36" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M84 18 v12 M84 18 l9-3 v11" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="81" cy="30" r="3" fill="#e56b6f"/><circle cx="90" cy="27" r="3" fill="#e56b6f"/>
        <path d="M40 89 v6 M56 89 v6" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
    {
      id: 'rock', hour: 20, kind: 'dance', fx: 'raspberry',
      name: L('Cucut rocker', 'Cuco rockero', 'Rock cuckoo'),
      call: L('Cucuuut! Rock and roll!', '¡Cucúúú! ¡Rock and roll!', 'Cuckooo! Rock and roll!'),
      draw: (lv) => wrap(lv, `
        <ellipse cx="48" cy="68" rx="23" ry="20" fill="#343a40" ${S}/>
        <circle cx="50" cy="40" r="17" fill="#343a40" ${S}/>
        <path d="M36 27 L32 10 L44 19 L49 4 L56 19 L68 10 L62 27 Z" fill="#ff006e" ${S}/>
        <path d="M66 37 L84 40 L66 45 Z" fill="#ff9f1c" ${S}/>
        <path d="M47 32 L54 36 L50 38 L57 44" fill="none" stroke="#ffd23f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        ${eye(56, 36)}
        <path d="M20 74 L48 64 L40 84 L12 88 Z" fill="#e63946" ${S2}/>
        <line x1="46" y1="68" x2="86" y2="54" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>
        <circle cx="88" cy="53" r="4" fill="#2b2d42" ${S2}/>
        <path d="M42 87 v7 M54 87 v7" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
    {
      id: 'wizard', hour: 21, kind: 'glow', fx: 'match',
      name: L('Cucut mag', 'Cuco mago', 'Wizard cuckoo'),
      call: L('Abracadacucut!', '¡Abracadacucú!', 'Abracadacuckoo!'),
      draw: (lv) => wrap(lv, `
        <path d="M30 52 L22 88 Q48 94 70 88 L64 52 Z" fill="#6a4c93" ${S}/>
        <circle cx="40" cy="72" r="2.5" fill="#ffd23f"/><circle cx="56" cy="78" r="2.5" fill="#ffd23f"/>
        <circle cx="48" cy="40" r="16" fill="#48316b" ${S}/>
        <path d="M38 48 Q48 70 60 48 Q50 56 38 48 Z" fill="#f4f4f8" ${S2}/>
        <path d="M22 31 Q48 24 74 31 Q56 34 22 31 Z" fill="#6a4c93" ${S}/>
        <path d="M34 28 L46 3 L66 12 L58 14 L62 28 Z" fill="#6a4c93" ${S}/>
        <path d="M62 37 L77 40 L62 44 Z" fill="#ff9f1c" ${S}/>
        ${eye(54, 37)}
        <line x1="70" y1="68" x2="88" y2="48" stroke="#8d5a2b" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M89 40 l2.5 5 5.5 1 -4 4 1 5.5 -5-2.5 -5 2.5 1-5.5 -4-4 5.5-1 z" fill="#ffd23f" ${S2}/>
        <path d="M42 89 v6 M54 89 v6" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
    {
      id: 'vampire', hour: 22, kind: 'fly',
      name: L('Cucut vampir', 'Cuco vampiro', 'Vampire cuckoo'),
      call: L('Cucut… muahaha!', 'Cucú… ¡muajajaja!', 'Cuckoo… mwahaha!'),
      draw: (lv) => wrap(lv, `
        <path d="M32 58 L6 38 L14 60 L8 72 L24 68 L30 78 Z M66 58 L94 38 L86 60 L92 72 L76 68 L70 78 Z" fill="#25273a" ${S}/>
        <path d="M28 52 L22 30 L40 46 Z M70 52 L76 30 L58 46 Z" fill="#d62828" ${S2}/>
        <ellipse cx="49" cy="68" rx="21" ry="20" fill="#3d405b" ${S}/>
        <circle cx="49" cy="38" r="17" fill="#e5e5f0" ${S}/>
        <path d="M33 34 Q42 20 49 30 Q56 20 65 34 Q62 18 49 18 Q36 18 33 34 Z" fill="#25273a" ${S2}/>
        <path d="M62 39 L78 42 L62 46 Z" fill="#ff9f1c" ${S2}/>
        <path d="M44 47 L46 53 L49 47 M54 47 L56 53 L59 47" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
        ${eye(44, 36, 3.6)}${eye(56, 36, 3.6)}
        <path d="M42 87 v7 M56 87 v7" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
    {
      id: 'sleepy', hour: 23, kind: 'wave', fx: 'miss',
      name: L('Cucut dormilega', 'Cuco dormilón', 'Sleepy cuckoo'),
      call: L('Cu… cut… rooonc…', 'Cu… cú… zzz', 'Cuck… oo… zzz'),
      draw: (lv) => wrap(lv, `
        <rect x="64" y="60" width="24" height="18" rx="6" fill="#fff3d6" ${S2}/>
        <ellipse cx="46" cy="68" rx="27" ry="22" fill="#8e9aaf" ${S}/>
        <ellipse cx="50" cy="72" rx="15" ry="13" fill="#fff7ea"/>
        <circle cx="48" cy="42" r="18" fill="#8e9aaf" ${S}/>
        <path d="M31 35 Q45 8 72 16 Q56 26 66 36 Z" fill="#5e60ce" ${S}/>
        <circle cx="74" cy="18" r="6" fill="#fff" ${S2}/>
        <path d="M64 42 L77 45 L64 49 Z" fill="#ff9f1c" ${S2}/>
        <path d="M51 39 Q56 44 61 39" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <path d="M77 32 h8 l-8 7 h8 M85 20 h6 l-6 5 h6" fill="none" stroke="#5e60ce" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M38 89 v6 M52 89 v6" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },

    // --- Floor 3: Nit (0h–5h) ---
    {
      id: 'space', hour: 0, kind: 'fly',
      name: L('Cucut astronauta', 'Cuco astronauta', 'Astronaut cuckoo'),
      call: L('Cucut… des de la Lluna!', 'Cucú… ¡desde la Luna!', 'Cuckoo… from the Moon!'),
      draw: (lv) => wrap(lv, `
        <rect x="14" y="50" width="16" height="28" rx="6" fill="#90a4ae" ${S}/>
        <path d="M17 78 L21 90 L26 78 Z" fill="#ff9f1c"/>
        <rect x="30" y="54" width="38" height="34" rx="14" fill="#e9eef2" ${S}/>
        <rect x="42" y="64" width="16" height="10" rx="3" fill="#3a86ff" ${S2}/>
        <circle cx="50" cy="34" r="24" fill="#d9f4ff" fill-opacity=".6" ${S}/>
        <circle cx="50" cy="36" r="15" fill="#90a4ae" ${S2}/>
        <path d="M64 33 L76 36 L64 40 Z" fill="#ff9f1c" ${S2}/>
        ${eye(56, 33, 3.8)}
        <path d="M36 16 Q42 12 48 15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        <line x1="36" y1="13" x2="30" y2="5" stroke="${INK}" stroke-width="2.5"/><circle cx="29" cy="5" r="3" fill="#ff595e"/>
        <rect x="36" y="86" width="10" height="8" rx="3" fill="#3a86ff" ${S2}/>
        <rect x="52" y="86" width="10" height="8" rx="3" fill="#3a86ff" ${S2}/>
      `),
    },
    {
      id: 'ghost', hour: 1, kind: 'fly',
      name: L('Cucut fantasma', 'Cuco fantasma', 'Ghost cuckoo'),
      call: L('Cucuuuuu-uuuu!', '¡Cucúúúú-uuuu!', 'Cuckooooo-oooo!'),
      draw: (lv) => wrap(lv, `
        <path d="M24 54 C24 22 72 22 72 54 L76 86 Q66 78 58 88 Q48 78 38 88 Q30 78 20 86 Z" fill="#eef2ff" ${S}/>
        <path d="M70 42 L86 46 L70 50 Z" fill="#a5b4fc" ${S2}/>
        <ellipse cx="44" cy="44" rx="5" ry="6.5" fill="${INK}"/><ellipse cx="58" cy="44" rx="5" ry="6.5" fill="${INK}"/>
        <circle cx="45" cy="42" r="2" fill="#fff"/><circle cx="59" cy="42" r="2" fill="#fff"/>
        <ellipse cx="51" cy="56" rx="4" ry="5" fill="${INK}"/>
        <line x1="84" y1="54" x2="84" y2="62" stroke="${INK}" stroke-width="2.2"/>
        <rect x="78" y="62" width="12" height="14" rx="4" fill="#ffd23f" ${S2}/>
      `),
    },
    {
      id: 'painter', hour: 2, kind: 'wave',
      name: L('Cucut pintor', 'Cuco pintor', 'Painter cuckoo'),
      call: L('Cucut! Quina obra!', '¡Cucú! ¡Qué obra!', 'Cuckoo! A masterpiece!'),
      draw: (lv) => wrap(lv, `
        <ellipse cx="44" cy="68" rx="22" ry="21" fill="#f7ede2" ${S}/>
        <circle cx="48" cy="40" r="16" fill="#f7ede2" ${S}/>
        <path d="M26 28 Q44 10 68 24 Q58 32 32 30 Z" fill="#e63946" ${S}/>
        <line x1="46" y1="16" x2="48" y2="10" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <path d="M63 37 L79 40 L63 44 Z" fill="#ff9f1c" ${S}/>
        ${eye(54, 36)}
        <ellipse cx="76" cy="68" rx="16" ry="13" fill="#dda15e" ${S2}/>
        <circle cx="70" cy="63" r="3" fill="#e63946"/><circle cx="79" cy="62" r="3" fill="#3a86ff"/><circle cx="83" cy="70" r="3" fill="#ffd23f"/><circle cx="72" cy="73" r="2.8" fill="#2ec4b6"/>
        <line x1="16" y1="42" x2="34" y2="66" stroke="#8d5a2b" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M12 34 Q18 36 18 44 Q11 43 12 34 Z" fill="#2ec4b6" ${S2}/>
        <path d="M38 88 v7 M50 88 v7" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
    {
      id: 'dragon', hour: 3, kind: 'fly',
      name: L('Cucut drac', 'Cuco dragón', 'Dragon cuckoo'),
      call: L('Cu-fiuuu-cut!', '¡Cu-fiuuu-cú!', 'Cuck-woosh!'),
      draw: (lv) => wrap(lv, `
        <path d="M24 72 Q6 70 8 56 L16 62 L24 64 Z" fill="#1d6f65" ${S2}/>
        <path d="M28 56 L8 34 L22 50 L14 58 L30 62 Z" fill="#ff9f1c" ${S2}/>
        <path d="M34 26 L28 18 L37 22 M30 38 L22 36 L30 43 M28 50 L20 50 L28 56" fill="#ff9f1c" ${S2}/>
        <ellipse cx="48" cy="66" rx="23" ry="21" fill="#2a9d8f" ${S}/>
        <ellipse cx="54" cy="70" rx="13" ry="13" fill="#ffe699"/>
        <circle cx="52" cy="38" r="17" fill="#2a9d8f" ${S}/>
        <path d="M42 23 L38 8 L48 20 Z M56 22 L62 8 L63 23 Z" fill="#ffe699" ${S2}/>
        <path d="M68 35 L84 39 L68 44 Z" fill="#ff9f1c" ${S}/>
        <path d="M84 39 Q94 33 96 40 Q91 45 84 41 Z" fill="#ff595e" stroke="#ff9f1c" stroke-width="1.5"/>
        ${eye(58, 35)}
        <path d="M42 86 v8 M54 86 v8" stroke="#1d6f65" stroke-width="4" stroke-linecap="round"/>
      `),
    },
    {
      id: 'robot', hour: 4, kind: 'spin', fx: 'flip',
      name: L('Cucut robot', 'Cuco robot', 'Robot cuckoo'),
      call: L('CU-CUT. BIP.', 'CU-CÚ. BIP.', 'CUCK-OO. BEEP.'),
      draw: (lv) => wrap(lv, `
        <path d="M24 62 H12 M10 55 a7 7 0 1 0 0 14 M10 55 a7 7 0 1 1 0 14" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="50" y1="22" x2="50" y2="9" stroke="${INK}" stroke-width="3.5"/>
        <circle cx="50" cy="8" r="5" fill="#ff595e" ${S2}/>
        <rect x="26" y="54" width="46" height="34" rx="8" fill="#9aa5b1" ${S}/>
        <circle cx="49" cy="71" r="8" fill="#38bdf8" ${S2}/><circle cx="49" cy="71" r="3" fill="#9aa5b1"/>
        <rect x="30" y="22" width="38" height="30" rx="7" fill="#9aa5b1" ${S}/>
        <rect x="36" y="29" width="26" height="12" rx="4" fill="#1e293b"/>
        <circle cx="44" cy="35" r="3.2" fill="#38bdf8"/><circle cx="55" cy="35" r="3.2" fill="#38bdf8"/>
        <path d="M68 34 L86 38 L68 43 Z" fill="#ff9f1c" ${S}/>
        <rect x="36" y="88" width="8" height="7" rx="2" fill="#64748b" ${S2}/>
        <rect x="54" y="88" width="8" height="7" rx="2" fill="#64748b" ${S2}/>
      `),
    },
    {
      id: 'chef', hour: 5, kind: 'hop', fx: 'pop',
      name: L('Cucut forner', 'Cuco panadero', 'Baker cuckoo'),
      call: L('Cucut! Ensaïmada calenta!', '¡Cucú! ¡Ensaimada calentita!', 'Cuckoo! Fresh from the oven!'),
      draw: (lv) => wrap(lv, `
        <path d="M10 66 H66 L62 72 H10 Z" fill="#8d5a2b" ${S2}/>
        <ellipse cx="44" cy="68" rx="25" ry="21" fill="#c88d55" ${S}/>
        <path d="M27 59 H61 L59 87 Q44 92 29 87 Z" fill="#fff8eb" ${S2}/>
        <circle cx="46" cy="40" r="17" fill="#c88d55" ${S}/>
        <path d="M26 30 Q46 18 68 30 L64 35 Q46 31 28 35 Z" fill="#3a86ff" ${S}/>
        <path d="M62 36 L77 40 L62 44 Z" fill="#ff9f1c" ${S}/>
        ${eye(52, 36)}
        <rect x="64" y="64" width="32" height="6" rx="3" fill="#8d5a2b" ${S2}/>
        <circle cx="80" cy="53" r="13" fill="#e9a94b" ${S2}/>
        <path d="M80 53 m-8 0 a8 8 0 1 1 16 0 a5.5 5.5 0 1 1 -11 0 a3 3 0 1 1 6 0" fill="none" stroke="#fff7ea" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M38 89 v6 M50 89 v6" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
      `),
    },
  ];

  // How each one goes about the island: what it meets there comes from here (docs/WORLD.md, traits)
  const GOES = {
    classic: 'flies sings', king: 'walks strong', pizza: 'walks runs', pirate: 'walks strong', cool: 'walks dances', party: 'walks dances',
    frog: 'walks plays', sneezy: 'flies runs', baby: 'walks plays', diver: 'swims plays', rainbow: 'flies dances', detective: 'walks runs',
    fancy: 'walks dances', opera: 'walks sings', rock: 'walks sings', wizard: 'walks glows', vampire: 'flies sleeps', sleepy: 'walks sleeps',
    space: 'flies plays', ghost: 'flies glows', painter: 'walks plays', dragon: 'flies glows', robot: 'walks rolls', chef: 'walks strong',
  };
  const PRIZES = BIRDS.map((b) => ({
    id: b.id,
    name: b.name,
    traits: (GOES[b.id] || 'walks').split(' '),
    trick: cuckooTrick(b.kind, b.call, b.fx),
    draw: b.draw,
  }));
  const byId = (id) => BIRDS.find((b) => b.id === id);
  const byHour = (H) => BIRDS.find((b) => b.hour === mod(H, 24));

  // ---------- Landmark: village clock tower that grows floor by floor (0 -> 6 -> 12 -> 24) ----------
  function landmark({ have, total, gold }) {
    const tiers = have >= total ? 4 : have >= 12 ? 3 : have >= 6 ? 2 : 1;
    const allGold = gold >= total && total > 0;
    const stone = allGold ? '#ffe394' : '#e6c79c';
    const stone2 = allGold ? '#f5c242' : '#d4aa78';
    const roof = allGold ? '#d98a00' : '#c75b39';
    const bell = allGold || tiers >= 3 ? '#ffd23f' : '#e09f5a';
    const lit = (i) => (have > i ? '#ffe27a' : '#4a3a5c');
    const door = (x, y, i) => `<path d="M${x} ${y + 15} v-9 a6 6 0 0 1 12 0 v9 z" fill="${lit(i)}" stroke="${INK}" stroke-width="2.2"/>`;
    const baseH = tiers === 1 ? 62 : tiers === 2 ? 84 : tiers === 3 ? 104 : 114;
    const topY = 140 - baseH;
    const clockY = topY + 26;
    return `<svg viewBox="0 0 170 146" xmlns="http://www.w3.org/2000/svg">
      <rect x="12" y="108" width="38" height="32" fill="#e8c39e" ${S}/>
      <polygon points="8,108 31,90 54,108" fill="#b84a39" ${S}/>
      <rect x="24" y="122" width="10" height="18" rx="4" fill="#6b3f2a" stroke="${INK}" stroke-width="2"/>
      <rect x="120" y="112" width="38" height="28" fill="#d99a6c" ${S}/>
      <polygon points="116,112 139,94 162,112" fill="#c75b39" ${S}/>
      <rect x="134" y="124" width="10" height="16" rx="4" fill="#6b3f2a" stroke="${INK}" stroke-width="2"/>
      <rect x="52" y="${topY}" width="66" height="${baseH}" rx="4" fill="${stone}" ${S}/>
      ${tiers >= 2 ? `<rect x="48" y="${topY + 46}" width="74" height="6" rx="2" fill="${stone2}" stroke="${INK}" stroke-width="2"/>` : ''}
      ${tiers >= 3 ? `<rect x="48" y="${topY + 72}" width="74" height="6" rx="2" fill="${stone2}" stroke="${INK}" stroke-width="2"/>` : ''}
      ${tiers >= 4 ? `<rect x="48" y="${topY + 94}" width="74" height="6" rx="2" fill="${stone2}" stroke="${INK}" stroke-width="2"/>` : ''}
      ${tiers >= 3 ? `<rect x="68" y="${Math.max(8, topY - 22)}" width="34" height="22" fill="${stone2}" ${S}/>
        <path d="M76 ${Math.max(12, topY - 4)} v-10 a9 9 0 0 1 18 0 v10 z" fill="#3a2c4a" stroke="${INK}" stroke-width="2"/>
        <path d="M81 ${Math.max(10, topY - 8)} q4 -7 8 0 l2 6 h-12 z" fill="${bell}" stroke="${INK}" stroke-width="1.8"/>
        <polygon points="62,${Math.max(8, topY - 22)} 85,${Math.max(1, topY - 36)} 108,${Math.max(8, topY - 22)}" fill="${roof}" ${S}/>` : `
        <polygon points="46,${topY} 85,${topY - 26} 124,${topY}" fill="${roof}" ${S}/>`}
      ${tiers >= 4 ? `<path d="M85 1 l2.5 5 5.5 1 -4 4 1 5.5 -5-2.5 -5 2.5 1-5.5 -4-4 5.5-1 z" fill="#ffd23f" stroke="${INK}" stroke-width="1.6"/>` : ''}
      <circle cx="85" cy="${clockY}" r="18" fill="#fffaf0" stroke="${INK}" stroke-width="3.2"/>
      <circle cx="85" cy="${clockY}" r="14" fill="none" stroke="#d4aa78" stroke-width="1.5"/>
      <line x1="85" y1="${clockY}" x2="85" y2="${clockY - 11}" stroke="#e63946" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="85" y1="${clockY}" x2="94" y2="${clockY}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="85" cy="${clockY}" r="2.6" fill="${INK}"/>
      ${door(60, 122, 0)}${door(79, 122, 2)}${door(98, 122, 4)}
      ${tiers >= 2 ? door(60, topY + 54, 6) + door(79, topY + 54, 8) + door(98, topY + 54, 10) : ''}
      ${tiers >= 3 ? door(60, topY + 78, 12) + door(79, topY + 78, 15) + door(98, topY + 78, 18) : ''}
      <path d="M6 140 H164" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    </svg>`;
  }

  W.add({
    id: 'clock',
    name: L('La torre del rellotge', 'La torre del reloj', 'The Clock Tower'),
    light: false, // the clock has its own sun and moon
    sky: ['#6ec6f8', '#141a46'],
    ground: ['#8d5a2b', '#45291a'],
    // Visitors perch in the open sky beside the belfry, or in the village between it and the gallery: never on a button or a door
    spots: { up: [[12, 37], [88, 15], [12, 20]], side: [[37.5, 64], [37.5, 34], [37.5, 92]] },
    prizes: PRIZES,
    landmark,
    mount: 'scene',
    own: { INK, mod, pad, timeWords, BIRDS, PRIZES, byId, byHour },
  });
})();

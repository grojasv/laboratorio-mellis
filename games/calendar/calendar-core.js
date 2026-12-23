// Pure calendar logic, date math, feast countdown, weak-skill tracking and mission generation
// for La roda de l'any (El calendari d'en Full). Plain script (no DOM needed) for scripts/test.mjs.
(function () {
  const M = window.Mellis || {};
  const D = window.CAL_DATA;
  const ROUND = 6;
  const WEAK_KEY = 'mellis.calendar.weak';
  const TORN_KEY = 'mellis.calendar.torn';
  const ALBUM_KEY = 'mellis.memory.calendar';

  const pick = (a) => (M.pick ? M.pick(a) : a[Math.floor(Math.random() * a.length)]);
  const shuffle = (a) => {
    const out = a.slice();
    if (M.shuffle) return M.shuffle(out);
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sample = (list, n) => shuffle(list).slice(0, n);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');
  const L = (ca, es, en) => ({ ca, es, en });

  // ---------- Date math (local calendar dates, DST-safe integer day diffs) ----------
  function parseToday(search, fallback) {
    const base = fallback && typeof fallback.getTime === 'function' && !Number.isNaN(fallback.getTime()) ? fallback : new Date();
    const qs = typeof search === 'string' ? search : '';
    const m = /[?&]today=(\d{4})-(\d{2})-(\d{2})(?:&|$)/.exec(qs);
    if (m) {
      const y = +m[1], mo = +m[2] - 1, da = +m[3];
      const dt = new Date(y, mo, da);
      if (dt.getFullYear() === y && dt.getMonth() === mo && dt.getDate() === da) return dt;
    }
    return new Date(base.getFullYear(), base.getMonth(), base.getDate());
  }

  function toISO(dt) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function yesterdayOf(dt) {
    return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() - 1);
  }

  function daysBetween(a, b) {
    const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((ub - ua) / 86400000);
  }

  const daysIn = (year, m) => new Date(year, m + 1, 0).getDate();
  const firstDow = (year, m) => (new Date(year, m, 1).getDay() + 6) % 7; // Monday = 0
  const dowOf = (year, m, d) => (firstDow(year, m) + d - 1) % 7;
  const tail = (year, m) => (7 - ((firstDow(year, m) + daysIn(year, m)) % 7)) % 7;

  // ---------- Events & feasts per year ----------
  function eventsOf(year) {
    const list = D.FIXED_FEASTS.map((f) => ({ ...f, y: year, m: f.m - 1 }));
    const [sp, su, au, wi] = D.seasonDaysOf(year);
    const EN = D.EXTRA_EVENT_NAMES;
    list.push(
      { id: 'spring-start', y: year, m: 2, d: sp, e: '🌸', feast: false, tells: true, name: EN['spring-start'] },
      { id: 'summer-start', y: year, m: 5, d: su, e: '☀️', feast: false, tells: true, name: EN['summer-start'] },
      { id: 'autumn-start', y: year, m: 8, d: au, e: '🍂', feast: false, tells: true, name: EN['autumn-start'] },
      { id: 'winter-start', y: year, m: 11, d: wi, e: '❄️', feast: false, tells: true, name: EN['winter-start'] }
    );
    const E = D.easterSunday(year);
    const C = D.carnivalSunday(year);
    list.push({ id: 'pasqua', y: year, m: E.m, d: E.d, e: '🐣', feast: true, name: EN.pasqua });
    list.push({ id: 'carnaval', y: year, m: C.m, d: C.d, e: '🎭', feast: true, name: EN.carnaval });
    list.sort((a, b) => a.m - b.m || a.d - b.d || (a.feast ? -1 : 1));
    return list;
  }

  function eventsIn(year, m) {
    return eventsOf(year).filter((ev) => ev.m === m);
  }

  // Finds today's feast (if any) and the strictly next upcoming feast (rolling cleanly into year + 1).
  function nextFeast(today) {
    const y = today.getFullYear();
    const candidates = [
      ...eventsOf(y).filter((e) => e.feast),
      ...eventsOf(y + 1).filter((e) => e.feast),
    ];
    let todayFeast = null;
    let next = null;
    let nextDays = Infinity;
    for (const ev of candidates) {
      const dt = new Date(ev.y, ev.m, ev.d);
      const diff = daysBetween(today, dt);
      if (diff === 0 && !todayFeast) todayFeast = ev;
      if (diff > 0 && diff < nextDays) {
        next = ev;
        nextDays = diff;
      }
    }
    return { todayFeast, next, days: nextDays, date: next ? new Date(next.y, next.m, next.d) : null };
  }

  // ---------- Natural language formatting (CA Balearic / ES / EN) ----------
  const langOf = (lang) => lang || M.lang || 'ca';
  const dayName = (i, lang) => D.DAYS[langOf(lang)][i];
  const monthName = (m, lang) => D.MONTHS[langOf(lang)][m];
  const ofMonth = (m, lang) => {
    const l = langOf(lang);
    if (l === 'ca') return (/^[aeiou]/i.test(D.MONTHS.ca[m]) ? "d'" : 'de ') + D.MONTHS.ca[m];
    if (l === 'es') return 'de ' + D.MONTHS.es[m];
    return D.MONTHS.en[m];
  };
  const nth = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const dateLabel = (d, m, lang) => {
    const l = langOf(lang);
    if (l === 'ca') return `${d} ${ofMonth(m, 'ca')}`;
    if (l === 'es') return `${d} de ${D.MONTHS.es[m]}`;
    return `${D.MONTHS.en[m]} ${d}`;
  };
  const fullDateLabel = (dt, lang) => {
    const l = langOf(lang);
    const dow = (dt.getDay() + 6) % 7;
    const d = dt.getDate(), m = dt.getMonth(), y = dt.getFullYear();
    if (l === 'ca') return `${cap(dayName(dow, 'ca'))}, ${d} ${ofMonth(m, 'ca')} de ${y}`;
    if (l === 'es') return `${cap(dayName(dow, 'es'))}, ${d} de ${D.MONTHS.es[m]} de ${y}`;
    return `${dayName(dow, 'en')}, ${D.MONTHS.en[m]} ${d}, ${y}`;
  };
  const pretend = (d, lang) => {
    const l = langOf(lang);
    if (l === 'ca') return `Feim veure que avui és el ${d}.`;
    if (l === 'es') return `Imagina que hoy es el ${d}.`;
    return `Let's pretend today is the ${nth(d)}.`;
  };
  const perA = (ev, lang) => {
    const l = langOf(lang);
    if (l === 'ca') {
      if (ev.caPerA) return ev.caPerA;
      return `per a ${ev.name.ca}`.replace('per a el ', 'per al ').replace('per a els ', 'per als ');
    }
    if (l === 'es') return `para ${ev.name.es}`;
    return `until ${ev.name.en}`;
  };
  const finsA = (ev, lang) => {
    const l = langOf(lang);
    if (l === 'ca') {
      if (ev.caFinsA) return ev.caFinsA;
      return `fins a ${ev.name.ca}`.replace('fins a el ', 'fins al ').replace('fins a els ', 'fins als ');
    }
    if (l === 'es') return `hasta ${ev.name.es}`;
    return `until ${ev.name.en}`;
  };
  function countdownLine(info, lang) {
    const l = langOf(lang);
    const { next, days } = info;
    if (!next) return '';
    if (days === 1) {
      if (l === 'ca') return `${next.e} Demà és ${next.name.ca}!`;
      if (l === 'es') return `${next.e} ¡Mañana es ${next.name.es}!`;
      return `${next.e} Tomorrow is ${next.name.en}!`;
    }
    if (l === 'ca') return `${next.e} Falten ${days} dies ${perA(next, 'ca')}!`;
    if (l === 'es') return `${next.e} ¡Faltan ${days} días ${perA(next, 'es')}!`;
    return `${next.e} ${days} days ${perA(next, 'en')}!`;
  }
  function todayFeastLine(ev, lang) {
    if (!ev) return '';
    const l = langOf(lang);
    if (l === 'ca') return `${ev.e} Avui és ${ev.name.ca}!`;
    if (l === 'es') return `${ev.e} ¡Hoy es ${ev.name.es}!`;
    return `${ev.e} Today is ${ev.name.en}!`;
  }
  function dailyVillageMoment(today, info, lang) {
    const l = langOf(lang);
    if (info && info.todayFeast) {
      const vm = D.VILLAGE_MONTHS[today.getMonth()];
      return { kind: 'feast', e: info.todayFeast.e, art: 'feast', text: vm.celebrate[l] };
    }
    if (info && info.days === 1 && info.next) {
      const prep = D.EVE_PREPS[info.next.id] || D.EVE_PREPS.default;
      return { kind: 'eve', e: info.next.e, art: 'eve-' + info.next.id, text: prep[l] };
    }
    const season = D.MONTH_SEASON[today.getMonth()];
    const pool = D.DAILY_MOMENTS[season] || D.DAILY_MOMENTS.winter;
    const startOfYear = new Date(today.getFullYear(), 0, 1);
    const doy = daysBetween(startOfYear, today);
    const idx = ((today.getFullYear() * 31 + doy) % pool.length + pool.length) % pool.length;
    const item = pool[idx];
    return { kind: 'daily', e: item.e, art: item.art || 'cat', text: item.text[l] };
  }
  function weeksDaysLabel(days, lang) {
    const l = langOf(lang);
    const w = Math.floor(days / 7), r = days % 7;
    if (l === 'ca') {
      const ws = w === 1 ? '1 setmana' : `${w} setmanes`;
      if (!r) return ws;
      return `${ws} i ${r === 1 ? '1 dia' : `${r} dies`}`;
    }
    if (l === 'es') {
      const ws = w === 1 ? '1 semana' : `${w} semanas`;
      if (!r) return ws;
      return `${ws} y ${r === 1 ? '1 día' : `${r} días`}`;
    }
    const ws = w === 1 ? '1 week' : `${w} weeks`;
    if (!r) return ws;
    return `${ws} and ${r === 1 ? '1 day' : `${r} days`}`;
  }

  // ---------- Weak skills tracking (mellis.calendar.weak) ----------
  function readWeak() {
    const raw = M.store ? M.store.get(WEAK_KEY, {}) : {};
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? { ...raw } : {};
  }
  function saveWeak(map) {
    if (M.store) M.store.set(WEAK_KEY, map);
  }
  function recordWeakMiss(map, skill) {
    if (!skill) return map;
    const next = { ...map };
    next[skill] = 0;
    const keys = Object.keys(next);
    if (keys.length > 10) delete next[keys[0]];
    return next;
  }
  function recordWeakRight(map, skill) {
    if (!skill || !(skill in map)) return map;
    const next = { ...map };
    next[skill] = (next[skill] || 0) + 1;
    if (next[skill] >= 2) delete next[skill];
    return next;
  }

  // ---------- Option helpers ----------
  const CD = (d) => 'd' + d;
  const weekOpts = { ids: [0, 1, 2, 3, 4, 5, 6], label: (i, lang) => cap(dayName(i, lang)) };
  const numOpts = (n, pool) => {
    const src = (pool || [n - 2, n - 1, n + 1, n + 2, n + 3]).filter((v) => v > 0 && v !== n);
    return { ids: [n, ...sample(src, 3)].sort((a, b) => a - b), label: (i) => String(i) };
  };
  const seasonOpts = {
    ids: D.SEASONS,
    label: (s, lang) => `${D.SEASON_ICON[s]} ${cap(D.SEASON_NAME[s][langOf(lang)])}`,
  };

  function shuffledNotSorted(items) {
    const base = items.slice();
    const isSorted = (arr) => arr.every((x, i) => i === 0 || arr[i - 1].rank < x.rank);
    for (let tries = 0; tries < 24; tries++) {
      const s = shuffle(base);
      if (!isSorted(s)) return s;
    }
    return [base[1], base[2], base[0]];
  }

  // Guaranteed wrong starting month on the wheel (at least 2 months away from right month).
  function wrongStartMonth(rightM) {
    const far = range(0, 11).filter((m) => {
      const dist = Math.min(Math.abs(m - rightM), 12 - Math.abs(m - rightM));
      return dist >= 2;
    });
    return pick(far);
  }

  // ---------- Mission makers by level ----------
  // Each maker: (year, pageM) => mission | null
  // Mission shape:
  // { key, skill, kind: 'grid'|'opts'|'planner'|'frog-count'|'order'|'wheel', text(lang), right: [...], ... }
  function plannerMission() {
    const week = pick(D.PLANNER_WEEKS);
    const counts = {};
    week.forEach((a) => { if (a) counts[a] = (counts[a] || 0) + 1; });
    const singles = Object.keys(counts).filter((a) => counts[a] === 1);
    const doubles = Object.keys(counts).filter((a) => counts[a] === 2);
    const afterPairs = singles
      .map((a) => {
        const idx = week.indexOf(a);
        const nxt = idx >= 0 && idx < 6 ? week[idx + 1] : null;
        return nxt && nxt !== a ? { a, idx, nxt } : null;
      })
      .filter(Boolean);

    const sub = pick(['which-day', 'what-plan', 'how-many', 'day-after']);
    if (sub === 'which-day' && singles.length) {
      const act = pick(singles);
      const dayIdx = week.indexOf(act);
      const info = D.PLANNER_ACTIVITIES[act];
      return {
        key: `plan-day:${week.join(',')}:${act}`,
        skill: 'planner-day',
        kind: 'planner',
        plannerTap: true,
        week,
        right: [dayIdx],
        text: (lang) => {
          const l = langOf(lang);
          const v = info.ask[l];
          if (l === 'ca') return `${info.e} Quin dia ${v} en Full? Toca el vagó!`;
          if (l === 'es') return `${info.e} ¿Qué día ${v} Hojita? ¡Toca el vagón!`;
          return `${info.e} Which day does Paige ${v}? Tap the carriage!`;
        },
      };
    }
    if (sub === 'how-many' && doubles.length) {
      const act = pick(Math.random() < 0.7 ? doubles : singles);
      const n = counts[act];
      const info = D.PLANNER_ACTIVITIES[act];
      return {
        key: `plan-cnt:${week.join(',')}:${act}`,
        skill: 'planner-count',
        kind: 'planner',
        plannerTap: false,
        week,
        ...numOpts(n, [1, 2, 3, 4]),
        right: [n],
        text: (lang) => {
          const l = langOf(lang);
          const v = info.ask[l];
          if (l === 'ca') return `${info.e} Quants dies ${v} en Full aquesta setmana?`;
          if (l === 'es') return `${info.e} ¿Cuántos días ${v} Hojita esta semana?`;
          return `${info.e} How many days does Paige ${v} this week?`;
        },
      };
    }
    if (sub === 'day-after' && afterPairs.length) {
      const pair = pick(afterPairs);
      const aInfo = D.PLANNER_ACTIVITIES[pair.a];
      const decoys = sample(Object.keys(D.PLANNER_ACTIVITIES).filter((k) => k !== pair.nxt && k !== pair.a), 3);
      const ids = shuffle([pair.nxt, ...decoys]);
      return {
        key: `plan-next:${week.join(',')}:${pair.a}`,
        skill: 'planner-next',
        kind: 'planner',
        plannerTap: false,
        week,
        ids,
        label: (id, lang) => `${D.PLANNER_ACTIVITIES[id].e} ${D.PLANNER_ACTIVITIES[id].opt[langOf(lang)]}`,
        right: [pair.nxt],
        text: (lang) => {
          const l = langOf(lang);
          const aft = aInfo.after[l];
          if (l === 'ca') return `${aInfo.e} Què fa en Full l'endemà ${aft}?`;
          if (l === 'es') return `${aInfo.e} ¿Qué hace Hojita el día después ${aft}?`;
          return `${aInfo.e} What does Paige do the day after ${aft}?`;
        },
      };
    }
    // Fallback: what does Full do on a specific planned day
    const plannedDays = week.map((a, i) => (a ? i : -1)).filter((i) => i >= 0);
    const dayIdx = pick(plannedDays);
    const act = week[dayIdx];
    const decoys = sample(Object.keys(D.PLANNER_ACTIVITIES).filter((k) => k !== act), 3);
    const ids = shuffle([act, ...decoys]);
    return {
      key: `plan-what:${week.join(',')}:${dayIdx}`,
      skill: 'planner-what',
      kind: 'planner',
      plannerTap: false,
      week,
      ids,
      label: (id, lang) => `${D.PLANNER_ACTIVITIES[id].e} ${D.PLANNER_ACTIVITIES[id].opt[langOf(lang)]}`,
      right: [act],
      text: (lang) => {
        const l = langOf(lang);
        if (l === 'ca') return `Què fa en Full el ${dayName(dayIdx, 'ca')}?`;
        if (l === 'es') return `¿Qué hace Hojita el ${dayName(dayIdx, 'es')}?`;
        return `What does Paige do on ${dayName(dayIdx, 'en')}?`;
      },
    };
  }

  function orderMission(year, pageM, forceSub) {
    const sub = forceSub || pick(['month-dates', 'year-dates', 'feasts', 'months']);
    if (sub === 'month-dates') {
      const n = daysIn(year, pageM);
      const picks = sample(range(1, n), 3).sort((a, b) => a - b);
      const ordered = picks.map((d) => ({
        id: `md-${d}`,
        rank: d,
        icon: '📅',
        label: (lang) => dateLabel(d, pageM, lang),
      }));
      return {
        key: `ord-md:${pageM}:${picks.join('-')}`,
        skill: 'order-dates',
        kind: 'order',
        ordered,
        cards: shuffledNotSorted(ordered),
        right: ordered.map((c) => c.id),
        text: (lang) => {
          const l = langOf(lang);
          if (l === 'ca') return 'Ordena aquestes dates de la primera a la darrera!';
          if (l === 'es') return '¡Ordena estas fechas de la primera a la última!';
          return 'Order these dates from first to last!';
        },
      };
    }
    if (sub === 'year-dates') {
      // Different months where the day number intentionally misleads (earlier month has a HIGHER day than a later month!)
      const ms = sample(range(0, 11), 3).sort((a, b) => a - b);
      const pattern = pick([
        [rand(19, 28), rand(10, 18), rand(1, 9)],   // strictly descending day numbers: e.g. 28 març, 15 maig, 3 juny
        [rand(18, 28), rand(1, 9), rand(10, 17)],   // first day bigger than both others
        [rand(10, 17), rand(19, 28), rand(1, 9)],   // last day smallest of all
      ]);
      const ordered = ms.map((m, idx) => {
        const d = Math.min(pattern[idx], daysIn(year, m));
        return {
          id: `yd-${m}-${d}`,
          rank: m * 100 + d,
          dayNum: d,
          monthNum: m,
          icon: D.SEASON_ICON[D.MONTH_SEASON[m]],
          label: (lang) => dateLabel(d, m, lang),
        };
      });
      return {
        key: `ord-yd:${ordered.map((c) => c.id).join(',')}`,
        skill: 'order-year-dates',
        kind: 'order',
        misleadingDays: true,
        ordered,
        cards: shuffledNotSorted(ordered),
        right: ordered.map((c) => c.id),
        text: (lang) => {
          const l = langOf(lang);
          if (l === 'ca') return 'Penja les dates per ordre, de la primera de l’any a la darrera!';
          if (l === 'es') return '¡Cuelga las fechas en orden, de la primera del año a la última!';
          return 'Hang the dates in order, from the first of the year to the last!';
        },
      };
    }
    if (sub === 'feasts') {
      // Pick 3 well-known feasts in 3 strictly distinct months of `year` so order is crystal clear.
      const wellKnownIds = new Set(['cap-any', 'reis', 'sant-antoni', 'carnaval', 'illes-balears', 'pasqua', 'sant-jordi', 'sant-joan', 'mare-deu-agost', 'les-verges', 'halloween', 'tots-sants', 'nadal']);
      const pool = eventsOf(year).filter((ev) => ev.feast && wellKnownIds.has(ev.id));
      const byMonth = {};
      for (const ev of pool) {
        if (!byMonth[ev.m]) byMonth[ev.m] = [];
        byMonth[ev.m].push(ev);
      }
      const distinctMonths = sample(Object.keys(byMonth).map(Number), 3).sort((a, b) => a - b);
      const chosen = distinctMonths.map((m) => pick(byMonth[m]));
      const ordered = chosen.map((ev) => ({
        id: `fe-${ev.id}`,
        rank: ev.m * 100 + ev.d,
        icon: ev.e,
        label: (lang) => cap(ev.name[langOf(lang)].replace(/^(el |la |els |les |l')/i, '')),
      }));
      return {
        key: `ord-fe:${chosen.map((c) => c.id).join(',')}`,
        skill: 'order-feasts',
        kind: 'order',
        ordered,
        cards: shuffledNotSorted(ordered),
        right: ordered.map((c) => c.id),
        text: (lang) => {
          const l = langOf(lang);
          if (l === 'ca') return 'Ordena aquestes festes de gener a desembre!';
          if (l === 'es') return '¡Ordena estas fiestas de enero a diciembre!';
          return 'Order these feasts from January to December!';
        },
      };
    }
    // Three months in chronological order Jan -> Dec
    const ms = sample(range(0, 11), 3).sort((a, b) => a - b);
    const ordered = ms.map((m) => ({
      id: `mo-${m}`,
      rank: m,
      icon: D.VILLAGE_MONTHS[m].icon,
      label: (lang) => cap(monthName(m, lang)),
    }));
    return {
      key: `ord-mo:${ms.join('-')}`,
      skill: 'order-months',
      kind: 'order',
      ordered,
      cards: shuffledNotSorted(ordered),
      right: ordered.map((c) => c.id),
      text: (lang) => {
        const l = langOf(lang);
        if (l === 'ca') return 'Ordena aquests mesos de gener a desembre!';
        if (l === 'es') return '¡Ordena estos meses de enero a diciembre!';
        return 'Order these months from January to December!';
      },
    };
  }

  const MAKERS = {
    // Level 1: The week & En Full's planner
    1: [
      {
        skill: 'week-seq',
        make: () => {
          const i = rand(0, 6), fwd = Math.random() < 0.5;
          return {
            key: `seq${fwd}${i}`, skill: 'week-seq', kind: 'opts', ...weekOpts,
            right: [(i + (fwd ? 1 : 6)) % 7],
            text: (lang) => {
              const l = langOf(lang);
              if (fwd) {
                if (l === 'ca') return `Quin dia ve després de ${dayName(i, 'ca')}?`;
                if (l === 'es') return `¿Qué día viene después del ${dayName(i, 'es')}?`;
                return `Which day comes after ${dayName(i, 'en')}?`;
              }
              if (l === 'ca') return `Quin dia ve abans de ${dayName(i, 'ca')}?`;
              if (l === 'es') return `¿Qué día viene antes del ${dayName(i, 'es')}?`;
              return `Which day comes before ${dayName(i, 'en')}?`;
            },
          };
        },
      },
      {
        skill: 'week-rel',
        make: () => {
          const i = rand(0, 6), fwd = Math.random() < 0.5;
          return {
            key: `rel${fwd}${i}`, skill: 'week-rel', kind: 'opts', ...weekOpts,
            right: [(i + (fwd ? 1 : 6)) % 7],
            text: (lang) => {
              const l = langOf(lang);
              if (fwd) {
                if (l === 'ca') return `Avui és ${dayName(i, 'ca')}. Quin dia serà demà?`;
                if (l === 'es') return `Hoy es ${dayName(i, 'es')}. ¿Qué día será mañana?`;
                return `Today is ${dayName(i, 'en')}. What day is tomorrow?`;
              }
              if (l === 'ca') return `Avui és ${dayName(i, 'ca')}. Quin dia era ahir?`;
              if (l === 'es') return `Hoy es ${dayName(i, 'es')}. ¿Qué día fue ayer?`;
              return `Today is ${dayName(i, 'en')}. What day was yesterday?`;
            },
          };
        },
      },
      {
        skill: 'week-near',
        make: (year, pageM) => {
          const d = rand(3, daysIn(year, pageM) - 2), k = pick([1, -1, 2]);
          return {
            key: `near${k}:${d}`, skill: 'week-near', kind: 'grid', mark: d, right: [CD(d + k)],
            text: (lang) => {
              const l = langOf(lang);
              const p = pretend(d, l);
              if (k === 1) return `${p} ${l === 'ca' ? 'Toca demà.' : l === 'es' ? 'Toca mañana.' : 'Tap tomorrow.'}`;
              if (k === -1) return `${p} ${l === 'ca' ? 'Toca ahir.' : l === 'es' ? 'Toca ayer.' : 'Tap yesterday.'}`;
              return `${p} ${l === 'ca' ? 'Toca passat demà.' : l === 'es' ? 'Toca pasado mañana.' : 'Tap the day after tomorrow.'}`;
            },
          };
        },
      },
      {
        skill: 'week-any',
        make: (year, pageM) => {
          const i = rand(0, 6);
          return {
            key: `any${i}`, skill: 'week-any', kind: 'grid',
            right: range(1, daysIn(year, pageM)).filter((d) => dowOf(year, pageM, d) === i).map(CD),
            text: (lang) => {
              const l = langOf(lang);
              if (l === 'ca') return `Toca un ${dayName(i, 'ca')}.`;
              if (l === 'es') return `Toca un ${dayName(i, 'es')}.`;
              return `Tap a ${dayName(i, 'en')}.`;
            },
          };
        },
      },
      {
        skill: 'week-weekend',
        make: (year, pageM) => ({
          key: 'weekend', skill: 'week-weekend', kind: 'grid',
          right: range(1, daysIn(year, pageM)).filter((d) => dowOf(year, pageM, d) > 4).map(CD),
          text: (lang) => {
            const l = langOf(lang);
            if (l === 'ca') return 'Toca un dia del cap de setmana.';
            if (l === 'es') return 'Toca un día del fin de semana.';
            return 'Tap a weekend day.';
          },
        }),
      },
      { skill: 'planner-day', make: () => plannerMission() },
      { skill: 'planner-count', make: () => plannerMission() },
      { skill: 'planner-next', make: () => plannerMission() },
    ],

    // Level 2: The month
    2: [
      {
        skill: 'month-dow',
        make: (year, pageM) => {
          const d = rand(1, daysIn(year, pageM));
          return {
            key: `dow${d}`, skill: 'month-dow', kind: 'opts', ...weekOpts, right: [dowOf(year, pageM, d)],
            text: (lang) => {
              const l = langOf(lang);
              if (l === 'ca') return `Quin dia de la setmana és el ${d}?`;
              if (l === 'es') return `¿Qué día de la semana es el ${d}?`;
              return `What day of the week is the ${nth(d)}?`;
            },
          };
        },
      },
      {
        skill: 'month-nth',
        make: (year, pageM) => {
          const i = rand(0, 6), k = rand(0, 3);
          const d = 1 + ((i - firstDow(year, pageM) + 7) % 7) + 7 * k;
          return {
            key: `nth${k}:${i}`, skill: 'month-nth', kind: 'grid', right: [CD(d)],
            text: (lang) => {
              const l = langOf(lang);
              if (l === 'ca') return `Toca el ${D.ORD.ca[k]} ${dayName(i, 'ca')} del mes.`;
              if (l === 'es') return `Toca el ${D.ORD.es[k]} ${dayName(i, 'es')} del mes.`;
              return `Tap the ${D.ORD.en[k]} ${dayName(i, 'en')} of the month.`;
            },
          };
        },
      },
      {
        skill: 'month-last',
        make: (year, pageM) => ({
          key: 'last', skill: 'month-last', kind: 'grid', right: [CD(daysIn(year, pageM))],
          text: (lang) => {
            const l = langOf(lang);
            if (l === 'ca') return 'Toca el darrer dia del mes.';
            if (l === 'es') return 'Toca el último día del mes.';
            return 'Tap the last day of the month.';
          },
        }),
      },
      {
        skill: 'month-count',
        make: (year, pageM) => {
          const i = rand(0, 6);
          const n = range(1, daysIn(year, pageM)).filter((d) => dowOf(year, pageM, d) === i).length;
          return {
            key: `count${i}`, skill: 'month-count', kind: 'opts', ...numOpts(n, [3, 4, 5, 6]), right: [n],
            text: (lang) => {
              const l = langOf(lang);
              if (l === 'ca') return `Quants ${D.DAYS_PL.ca[i]} té aquest mes?`;
              if (l === 'es') return `¿Cuántos ${D.DAYS_PL.es[i]} tiene este mes?`;
              return `How many ${D.DAYS_PL.en[i]} are there this month?`;
            },
          };
        },
      },
      {
        skill: 'month-len',
        make: (year, pageM) => ({
          key: 'len', skill: 'month-len', kind: 'opts', ...numOpts(daysIn(year, pageM), [28, 29, 30, 31]), right: [daysIn(year, pageM)],
          text: (lang) => {
            const l = langOf(lang);
            if (l === 'ca') return 'Quants dies té aquest mes?';
            if (l === 'es') return '¿Cuántos días tiene este mes?';
            return 'How many days does this month have?';
          },
        }),
      },
      {
        skill: 'month-feast',
        make: (year, pageM) => {
          const evs = eventsIn(year, pageM);
          if (!evs.length) return null;
          const ev = pick(evs);
          return {
            key: `evdow${ev.d}`, skill: 'month-feast', kind: 'opts', ...weekOpts, right: [dowOf(year, pageM, ev.d)],
            text: (lang) => {
              const l = langOf(lang);
              if (l === 'ca') return `${ev.e} ${cap(ev.name.ca)}: quin dia de la setmana és?`;
              if (l === 'es') return `${ev.e} ${cap(ev.name.es)}: ¿qué día de la semana es?`;
              return `${ev.e} ${cap(ev.name.en)}: what day of the week is it?`;
            },
          };
        },
      },
      {
        skill: 'month-find',
        make: (year, pageM) => {
          const evs = eventsIn(year, pageM);
          if (!evs.length) return null;
          const ev = pick(evs);
          return {
            key: `evtap${ev.d}`, skill: 'month-find', kind: 'grid', right: [CD(ev.d)],
            text: (lang) => {
              const l = langOf(lang);
              if (l === 'ca') return `Cerca al calendari: ${ev.name.ca}.`;
              if (l === 'es') return `Busca en el calendario: ${ev.name.es}.`;
              return `Find on the calendar: ${ev.name.en}.`;
            },
          };
        },
      },
    ],

    // Level 3: Frog jumps & how long until (days + weeks & days)
    3: [
      {
        skill: 'jump-in',
        make: (year, pageM) => {
          const k = rand(2, 6), d = rand(1, daysIn(year, pageM) - k);
          return {
            key: `in${k}:${d}`, skill: 'jump-in', kind: 'grid', frog: true, mark: d, right: [CD(d + k)],
            text: (lang) => {
              const l = langOf(lang);
              const p = pretend(d, l);
              if (l === 'ca') return `${p} Toca el dia d'aquí a ${k} dies.`;
              if (l === 'es') return `${p} Toca el día de dentro de ${k} días.`;
              return `${p} Tap the day ${k} days from now.`;
            },
          };
        },
      },
      {
        skill: 'jump-ago',
        make: (year, pageM) => {
          const k = rand(2, 6), d = rand(k + 1, daysIn(year, pageM));
          return {
            key: `ago${k}:${d}`, skill: 'jump-ago', kind: 'grid', frog: true, mark: d, right: [CD(d - k)],
            text: (lang) => {
              const l = langOf(lang);
              const p = pretend(d, l);
              if (l === 'ca') return `${p} Toca el dia de fa ${k} dies.`;
              if (l === 'es') return `${p} Toca el día de hace ${k} días.`;
              return `${p} Tap the day ${k} days ago.`;
            },
          };
        },
      },
      {
        skill: 'jump-weeks',
        make: (year, pageM) => {
          const w = pick([1, 1, 2]), fwd = Math.random() < 0.6;
          const n = daysIn(year, pageM);
          const d = fwd ? rand(1, n - 7 * w) : rand(7 * w + 1, n);
          return {
            key: `week${fwd}${w}:${d}`, skill: 'jump-weeks', kind: 'grid', frog: true, mark: d, right: [CD(d + (fwd ? 7 : -7) * w)],
            text: (lang) => {
              const l = langOf(lang);
              const p = pretend(d, l);
              const ws = w === 1
                ? (l === 'ca' ? 'una setmana' : l === 'es' ? 'una semana' : 'one week')
                : (l === 'ca' ? 'dues setmanes' : l === 'es' ? 'dos semanas' : 'two weeks');
              if (fwd) {
                if (l === 'ca') return `${p} Toca el dia d'aquí a ${ws}.`;
                if (l === 'es') return `${p} Toca el día de dentro de ${ws}.`;
                return `${p} Tap the day ${ws} from now.`;
              }
              if (l === 'ca') return `${p} Toca el dia de fa ${ws}.`;
              if (l === 'es') return `${p} Toca el día de hace ${ws}.`;
              return `${p} Tap the day ${ws} ago.`;
            },
          };
        },
      },
      {
        skill: 'until-days',
        make: (year, pageM) => {
          const k = rand(2, 9), d = rand(1, daysIn(year, pageM) - k);
          return {
            key: `left${k}:${d}`, skill: 'until-days', kind: 'frog-count', frog: true, mark: d, target: d + k,
            ...numOpts(k), right: [k],
            text: (lang) => {
              const l = langOf(lang);
              const p = pretend(d, l);
              if (l === 'ca') return `${p} Quants dies falten per al dia ${d + k}?`;
              if (l === 'es') return `${p} ¿Cuántos días faltan para el día ${d + k}?`;
              return `${p} How many days until the ${nth(d + k)}?`;
            },
          };
        },
      },
      {
        skill: 'until-feast',
        make: (year, pageM) => {
          const evs = eventsIn(year, pageM).filter((e) => e.d > 2);
          if (!evs.length) return null;
          const ev = pick(evs);
          const k = rand(2, Math.min(9, ev.d - 1)), d = ev.d - k;
          return {
            key: `evleft${ev.d}:${k}`, skill: 'until-feast', kind: 'frog-count', frog: true, mark: d, target: ev.d,
            ...numOpts(k), right: [k],
            text: (lang) => {
              const l = langOf(lang);
              const p = pretend(d, l);
              if (l === 'ca') return `${p} Quants dies falten ${finsA(ev, 'ca')}?`;
              if (l === 'es') return `${p} ¿Cuántos días faltan ${finsA(ev, 'es')}?`;
              return `${p} How many days ${finsA(ev, 'en')}?`;
            },
          };
        },
      },
      {
        skill: 'until-weeks-days',
        make: (year, pageM) => {
          const n = daysIn(year, pageM);
          const k = pick([8, 9, 10, 11, 12, 14, 15, 16, 17, 18]);
          if (n - k < 1) return null;
          const d = rand(1, n - k);
          const pool = [k - 7, k - 2, k - 1, k + 1, k + 2, k + 7].filter((v) => v >= 7 && v <= 21 && v !== k);
          const ids = [k, ...sample(pool, 3)].sort((a, b) => a - b);
          return {
            key: `wkleft${k}:${d}`, skill: 'until-weeks-days', kind: 'frog-count', frog: true, mark: d, target: d + k,
            ids, label: (v, lang) => weeksDaysLabel(v, lang), right: [k],
            text: (lang) => {
              const l = langOf(lang);
              const p = pretend(d, l);
              if (l === 'ca') return `${p} Quant falta per al dia ${d + k}?`;
              if (l === 'es') return `${p} ¿Cuánto falta para el día ${d + k}?`;
              return `${p} How long until the ${nth(d + k)}?`;
            },
          };
        },
      },
    ],

    // Level 4: What comes first? (Order 3 dates, feasts or months)
    4: [
      { skill: 'order-dates', make: (y, m) => orderMission(y, m, 'month-dates') },
      { skill: 'order-year-dates', make: (y, m) => orderMission(y, m, 'year-dates') },
      { skill: 'order-feasts', make: (y, m) => orderMission(y, m, 'feasts') },
      { skill: 'order-months', make: (y, m) => orderMission(y, m, 'months') },
    ],

    // Level 5: The wheel, seasons & months
    5: [
      {
        skill: 'wheel-seq',
        make: () => {
          const m = rand(0, 11), fwd = Math.random() < 0.6, r = (m + (fwd ? 1 : 11)) % 12;
          return {
            key: `wseq${fwd}${m}`, skill: 'wheel-seq', kind: 'wheel',
            hideIcons: false, startM: wrongStartMonth(r), right: [r],
            text: (lang) => {
              const l = langOf(lang);
              if (fwd) {
                if (l === 'ca') return `Gira la roda al mes que ve després ${ofMonth(m, 'ca')}!`;
                if (l === 'es') return `¡Gira la rueda al mes que viene después ${ofMonth(m, 'es')}!`;
                return `Turn the wheel to the month after ${ofMonth(m, 'en')}!`;
              }
              if (l === 'ca') return `Gira la roda al mes que ve abans ${ofMonth(m, 'ca')}!`;
              if (l === 'es') return `¡Gira la rueda al mes que viene antes ${ofMonth(m, 'es')}!`;
              return `Turn the wheel to the month before ${ofMonth(m, 'en')}!`;
            },
          };
        },
      },
      {
        skill: 'wheel-date',
        make: () => {
          const m = rand(0, 11), d = rand(1, 28);
          const date = `${d}/${String(m + 1).padStart(2, '0')}`;
          return {
            key: `wmnum${m}:${d}`, skill: 'wheel-date', kind: 'wheel',
            hideIcons: false, startM: wrongStartMonth(m), right: [m],
            text: (lang) => {
              const l = langOf(lang);
              if (l === 'ca') return `La data ${date} és de quin mes? Gira la roda!`;
              if (l === 'es') return `La fecha ${date}, ¿de qué mes es? ¡Gira la rueda!`;
              return `Which month is ${date}? Turn the wheel!`;
            },
          };
        },
      },
      {
        skill: 'wheel-feast',
        make: (year) => {
          const ev = pick(eventsOf(year).filter((e) => e.feast && !e.tells));
          return {
            key: `wevm${ev.id}`, skill: 'wheel-feast', kind: 'wheel',
            hideIcons: true, startM: wrongStartMonth(ev.m), right: [ev.m],
            text: (lang) => {
              const l = langOf(lang);
              if (l === 'ca') return `${ev.e} En quin mes és ${ev.name.ca}? Gira la roda!`;
              if (l === 'es') return `${ev.e} ¿En qué mes es ${ev.name.es}? ¡Gira la rueda!`;
              return `${ev.e} Which month is ${ev.name.en}? Turn the wheel!`;
            },
          };
        },
      },
      {
        skill: 'year-season',
        make: () => {
          const m = pick(D.PURE_SEASON_MONTHS);
          const rightS = D.MONTH_SEASON[m];
          const startS = pick(D.SEASONS.filter((s) => s !== rightS));
          return {
            key: `season${m}`, skill: 'year-season', kind: 'wheel-season',
            monthIdx: m, startSeason: startS, right: [rightS],
            text: (lang) => {
              const l = langOf(lang);
              if (l === 'ca') return `El mes ${ofMonth(m, 'ca')}, de quina estació és? Gira la roda!`;
              if (l === 'es') return `El mes ${ofMonth(m, 'es')}, ¿de qué estación es? ¡Gira la rueda!`;
              return `Which season is ${ofMonth(m, 'en')} in? Turn the wheel!`;
            },
          };
        },
      },
      {
        skill: 'year-mlen',
        make: (year) => {
          const m = rand(0, 11);
          const len = daysIn(year, m);
          return {
            key: `mlen${m}`, skill: 'year-mlen', kind: 'month-card', monthIdx: m,
            ...numOpts(len, [28, 29, 30, 31]), right: [len],
            text: (lang) => {
              const l = langOf(lang);
              if (l === 'ca') return `Quants dies té el mes ${ofMonth(m, 'ca')}?`;
              if (l === 'es') return `¿Cuántos días tiene el mes ${ofMonth(m, 'es')}?`;
              return `How many days does ${ofMonth(m, 'en')} have?`;
            },
          };
        },
      },
      {
        skill: 'year-cross',
        make: (year, pageM) => {
          const t = tail(year, pageM);
          if (t < 2) return null;
          const n = daysIn(year, pageM), into = rand(1, t), k = rand(into + 1, into + 4), d = n - (k - into);
          return {
            key: `cross${k}:${d}`, skill: 'year-cross', kind: 'grid', frog: true, next: true, mark: d, right: ['n' + into],
            text: (lang) => {
              const l = langOf(lang);
              const p = pretend(d, l);
              if (l === 'ca') return `${p} Toca el dia d'aquí a ${k} dies.`;
              if (l === 'es') return `${p} Toca el día de dentro de ${k} días.`;
              return `${p} Tap the day ${k} days from now.`;
            },
          };
        },
      },
    ],
  };

  function todayMission(today) {
    const d = today.getDate();
    return {
      key: `today:${toISO(today)}`,
      skill: 'today',
      kind: 'grid',
      right: [CD(d)],
      text: (lang) => {
        const l = langOf(lang);
        if (l === 'ca') return "Quin dia és avui de veritat? Toca'l!";
        if (l === 'es') return '¿Qué día es hoy de verdad? ¡Tócalo!';
        return 'What day is it today for real? Tap it!';
      },
    };
  }

  function buildRound(level, year, pageM, today, opts) {
    const o = opts || {};
    const makers = MAKERS[level] || MAKERS[1];
    const weakMap = o.weak || {};
    const avoidKeys = new Set(o.avoidKeys || []);
    const seen = new Set();
    const list = [];

    const tryAdd = (m, allowWeak) => {
      if (!m || !m.right || !m.right.length) return false;
      if (seen.has(m.key) || (!allowWeak && avoidKeys.has(m.key))) return false;
      seen.add(m.key);
      list.push(m);
      return true;
    };

    // Mission 0: on Level 1 or 2 when playing on the real current month for the first time, ask real today!
    if ((level === 1 || level === 2) && !o.greeted && pageM === today.getMonth() && year === today.getFullYear()) {
      tryAdd(todayMission(today), true);
    } else if (level === 1) {
      // Ensure Level 1 starts on the calendar grid so she touches the real month page immediately.
      const gridMakers = makers.filter((x) => x.skill === 'week-near' || x.skill === 'week-any' || x.skill === 'week-weekend');
      for (let i = 0; i < 12 && !list.length; i++) tryAdd(pick(gridMakers).make(year, pageM), false);
    }

    // Inject up to 2 weak skills belonging to this level (fresh random examples, marked review: true).
    const weakMatches = shuffle(makers.filter((x) => Object.prototype.hasOwnProperty.call(weakMap, x.skill)));
    let weakAdded = 0;
    for (const wm of weakMatches) {
      if (weakAdded >= 2 || list.length >= ROUND) break;
      for (let tries = 0; tries < 10; tries++) {
        const q = wm.make(year, pageM);
        if (q) {
          q.review = true;
          if (tryAdd(q, false)) { weakAdded++; break; }
        }
      }
    }

    // Guarantee variety of the signature new toy in each level!
    if (level === 1) {
      const planMakers = makers.filter((x) => x.skill.startsWith('planner'));
      let pCount = list.filter((x) => x.kind === 'planner').length;
      for (let tries = 0; tries < 24 && pCount < 2 && list.length < ROUND; tries++) {
        if (tryAdd(pick(planMakers).make(year, pageM), false)) pCount++;
      }
    } else if (level === 3) {
      const countMakers = makers.filter((x) => x.skill.startsWith('until'));
      let cCount = list.filter((x) => x.kind === 'frog-count').length;
      for (let tries = 0; tries < 24 && cCount < 2 && list.length < ROUND; tries++) {
        if (tryAdd(pick(countMakers).make(year, pageM), false)) cCount++;
      }
    } else if (level === 5) {
      const wheelMakers = makers.filter((x) => x.skill.startsWith('wheel'));
      let wCount = list.filter((x) => x.kind === 'wheel').length;
      for (let tries = 0; tries < 24 && wCount < 2 && list.length < ROUND; tries++) {
        if (tryAdd(pick(wheelMakers).make(year, pageM), false)) wCount++;
      }
      const seasonMaker = makers.find((x) => x.skill === 'year-season');
      if (seasonMaker && !list.some((x) => x.skill === 'year-season') && list.length < ROUND) {
        tryAdd(seasonMaker.make(year, pageM), false);
      }
    }

    // Level 4: balanced variety (at least 2/3 of date questions use misleading cross-month dates, never same prompt consecutively!)
    if (level === 4) {
      const plan = ['year-dates', 'feasts', 'year-dates', 'months', 'feasts', pick(['year-dates', 'month-dates'])];
      const out = [];
      for (const sub of plan) {
        let added = false;
        for (let tries = 0; tries < 24 && !added; tries++) {
          const m = orderMission(year, pageM, sub);
          if (m && !seen.has(m.key) && !avoidKeys.has(m.key)) {
            seen.add(m.key);
            if (Object.prototype.hasOwnProperty.call(weakMap, m.skill)) m.review = true;
            out.push(m);
            added = true;
          }
        }
        if (!added) out.push(orderMission(year, pageM, sub));
      }
      // Shuffle while strictly avoiding consecutive identical skills/prompts
      for (let tries = 0; tries < 24; tries++) {
        const cand = shuffle(out);
        if (cand.every((x, i) => i === 0 || cand[i - 1].skill !== x.skill)) return cand.slice(0, ROUND);
      }
      return out.slice(0, ROUND);
    }

    // Fill the rest up to ROUND
    for (let tries = 0; tries < 120 && list.length < ROUND; tries++) {
      tryAdd(pick(makers).make(year, pageM), false);
    }
    for (let tries = 0; tries < 60 && list.length < ROUND; tries++) {
      tryAdd(pick(makers).make(year, pageM), true);
    }

    // Keep index 0 fixed (todayMission or grid start on Level 1), shuffle the remaining slots
    if (list.length > 2) {
      const rest = shuffle(list.slice(1));
      return [list[0], ...rest].slice(0, ROUND);
    }
    return list.slice(0, ROUND);
  }

  window.CAL_CORE = {
    ROUND, WEAK_KEY, TORN_KEY, ALBUM_KEY,
    parseToday, toISO, yesterdayOf, daysBetween,
    daysIn, firstDow, dowOf, tail,
    eventsOf, eventsIn, nextFeast,
    dayName, monthName, ofMonth, nth, dateLabel, fullDateLabel, pretend,
    perA, finsA, countdownLine, todayFeastLine, dailyVillageMoment, weeksDaysLabel, cap,
    readWeak, saveWeak, recordWeakMiss, recordWeakRight,
    MAKERS, todayMission, buildRound, plannerMission, orderMission,
  };
})();

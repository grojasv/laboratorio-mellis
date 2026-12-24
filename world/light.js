// One world, one light: a corner has the hour, the season and the feast of the land under it (world/land/life.js and year.js know them),
// and a corner gets it for free: the sky with its sun, moon and stars, what falls from the sky, the lights of the feast, its lamps at night.
//   WorldLight.on(date) → { night: 0…1, dark, top, low, season, feast }      dark: the lamps are lit, and [day, night] colours take the second one
//   WorldLight.dress(corner, def, date) paints it on an open corner. A corner with its own sun and moon says light: false (the clock)
window.WorldLight = (() => {
  const M = window.Mellis, css = (c, a = 1) => `rgba(${c.map((x) => Math.round(Math.max(0, Math.min(1, x)) * 255)).join(',')},${a})`;
  function on(date) {
    const hour = window.Life.hourOf(date), l = window.Life.light(hour), feast = window.Year.feastAt(date);
    return { hour, night: l.night, dark: l.night >= 0.5, top: css(l.top), low: css(l.low), tint: l.light, season: window.Year.seasonAt(date).season, feast };
  }
  const LAMP = `<svg viewBox="0 0 30 80"><path d="M15 80 V28" stroke="#3a3a5c" stroke-width="7" stroke-linecap="round"/><path d="M15 80 V28" stroke="#7a5a8c" stroke-width="2.6" stroke-linecap="round"/><path class="lit" d="M6 10 h18 l-3 18 h-12 z" stroke="#3a3a5c" stroke-width="3" stroke-linejoin="round"/><path d="M4 10 Q15 -4 26 10 z" fill="#7a5a8c" stroke="#3a3a5c" stroke-width="3" stroke-linejoin="round"/></svg>`;
  // The string over the scene: little lights where the land has them (Christmas, the Three Kings), paper flags in the other feasts
  const BULBS = ['#ffd23f', '#ff7f9f', '#7fd8f0', '#8bd450'];
  function string(lights) {
    const n = 12, at = (i) => { const x = 10 + (i * 380) / (n - 1), k = ((i * 2) / (n - 1)) % 1; return [x, 5 + 4 * 15 * k * (1 - k)]; };
    const one = (i) => { const [x, y] = at(i), c = BULBS[i % 4]; return lights ? `<g class="wl-b" style="--i:${i % 3}"><circle cx="${x}" cy="${y + 6}" r="11" fill="${c}" opacity=".35"/><circle cx="${x}" cy="${y + 6}" r="5" fill="${c}" stroke="#3a3a5c" stroke-width="2"/></g>` : `<path d="M${x - 10} ${y} h20 l0 20 -10 -6 -10 6 z" fill="${c}" stroke="#3a3a5c" stroke-width="2" stroke-linejoin="round"/>`; };
    return `<svg viewBox="0 0 400 44"><path d="M0 3 Q100 37 200 3 Q300 37 400 3" fill="none" stroke="#3a3a5c" stroke-width="2.4"/>${Array.from({ length: n }, (_, i) => one(i)).join('')}</svg>`;
  }
  // What falls: the same as on the land, only where it falls everywhere there (the snow stays on the mountains)
  function falling(l) {
    const a = (l.feast && l.feast.air) || window.Year.SEASONS[l.season].air, box = window.Pieces;
    if (!a || !box || M.calm || !(a.where === 'all' || (a.where === 'night' && l.dark))) return '';
    const kinds = [a.piece, ...(a.more || [])], up = a.fall < 0, n = a.fall ? Math.min(12, a.n) : 4;
    return Array.from({ length: n }, (_, i) => `<i style="left:${(i * 61.8) % 100}%;--w:${(a.fall ? 9 : 20) * (a.size || 1)}px;--t:${(9 + ((i * 37) % 60) / 10) / Math.max(0.6, Math.abs(a.fall) || 0.7)}s;--d:${-((i * 73) % 150) / 10}s"${up ? ' class="up"' : ''}>${box.svg(kinds[i % kinds.length])}</i>`).join('');
  }
  function dress(corner, def, date) {
    const own = def.light === false, l = on(date), dark = own ? matchMedia('(prefers-color-scheme: dark)').matches : l.dark, back = corner.querySelector('.c-back'), stage = corner.querySelector('.c-stage');
    document.body.dataset.night = dark ? 'yes' : 'no';
    corner.querySelectorAll('.wl').forEach((x) => x.remove());
    if (own) return l;
    // the sky: the corner's own colours if it has them (a scene seen from above has no sky)
    if (!def.sky) {
      const day = (l.hour - 7) / 12, moon = day < 0 || day > 1, k = moon ? ((l.hour < 12 ? l.hour + 24 : l.hour) - 19) / 12 : day;
      back.style.cssText = `--a:${l.top};--b:${l.top}`;
      back.insertAdjacentHTML('beforeend', `<div class="wl wl-sky" style="background:linear-gradient(${l.top}, ${l.low} 62%)">${l.night > 0.3 ? `<div class="wl-stars" style="opacity:${l.night}"></div>` : ''}${def.orb === false ? '' : `<b class="${moon ? 'moon' : 'sun'}" style="left:${80 - Math.max(0, Math.min(1, k)) * 58}%;top:${26 - Math.sin(Math.max(0, Math.min(1, k)) * Math.PI) * 14}%"></b>`}</div>`);
    }
    const lampsAt = def.lamps || (def.mount ? [] : [[6, 21], [94, 21]]);
    const spots = lampsAt && (Array.isArray(lampsAt) ? lampsAt : lampsAt[matchMedia('(min-aspect-ratio: 1/1)').matches ? 'side' : 'up']);
    const lamps = (spots || []).map(([x, y]) => `<div class="wl wl-lamp" style="left:${x}%;top:${y}%">${LAMP}</div>`).join('');
    const evening = l.night > 0.05 && l.night < 0.95 ? `<div class="wl wl-air" style="background:${css(l.tint.map((c, i) => c * [1, 0.72, 0.62][i]), 0.13)}"></div>` : '';
    stage.insertAdjacentHTML('beforeend', `${lamps}${evening}<div class="wl wl-fall">${falling(l)}</div>${l.feast ? `<div class="wl wl-feast">${string(l.feast.lights)}</div>` : ''}`);
    return l;
  }
  return { on, dress, string, falling };
})();

// "El meu poble": the seven missions are things that are in the town: the mayor at her door, the lost tools, the balloon tied in the square,
// en Bip at the post office, the drawing board in the park, the grandmother on her bench with the crank, the bins. Where each one stands,
// and its drawing (w × h, the ground at the bottom).
(function () {
  const TK = window.TK, A = window.TOWN_ART, { r, c, p, NO, thin, INK, many } = A;
  const who = (id, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${A.body(A.LOOK[id])}</g>`;
  const wheel = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" class="crank-t">${c(0, 0, 12, '#c98b5a') + c(0, 0, 8, '#f3dcb7') + p('M0 0V-13', 'none', 'stroke="#8a93a8" stroke-width="3.500"') + c(0, -14, 3.500, '#e5383b')}</g>`;
  const binlet = (x, f) => r(x, 10, 13, 18, f, 2) + p(`M${x - 1} 10c0-6 15-6 15 0z`, f) + r(x + 2.500, 12, 8, 2.500, '#2a2030', 1, NO) + `<g class="eyes" ${NO}>${c(x + 4, 18, 1.300, INK, NO) + c(x + 9, 18, 1.300, INK, NO)}</g>` + p(`M${x + 4} 22q2.500 2 5 0`, 'none', 'stroke-width="1.200"');
  const THINGS = {
    1: { at: ['townhall', 46, 66], w: 34, h: 52, art: () => who('townhall', -2, -5, 1) },
    2: { at: ['fire', 30, 68], w: 56, h: 40, art: () => r(3, 16, 50, 20, '#e5383b', 3) + r(3, 16, 50, 6, '#ff8f80', 2, thin) + p('M18 16c0-9 20-9 20 0', 'none', 'stroke-width="3"') + r(24, 22, 8, 5, '#ffd23f', 1, thin) + p('M8 16V5l4-4 4 4v11', '#cfd8e6', thin) + p('M44 16V6c-4-1-4-6 0-6l1 3 3-3c4 2 2 6-1 6v10z', '#9fb0c8', thin) + c(10, 38, 2.500, INK) + c(46, 38, 2.500, INK) },
    3: { at: ['square', 88, 0], w: 60, h: 100, art: () => `<g class="bob">${TK.LESSONS[3].gift.replace(/^<svg[^>]*><g[^>]*>/, '<g stroke-width="2">').replace(/<\/g><\/svg>$/, '</g>')}</g>` + p('M24 82L14 99M36 82l10 17', 'none') + r(10, 96, 8, 4, '#8a5a38', 1, thin) + r(42, 96, 8, 4, '#8a5a38', 1, thin) },
    4: { at: ['post', 86, 68], w: 40, h: 44, art: () => TK.LESSONS[4].gift.replace(/^<svg[^>]*><g[^>]*>/, '<g stroke-width="1.800">').replace(/<\/g><\/svg>$/, '</g>') },
    5: { at: ['park', 66, 40], w: 44, h: 50, art: () => p('M10 48L18 8M34 48L26 8M22 48V30', 'none', 'stroke="#8a5a38" stroke-width="3"') + r(3, 8, 38, 28, '#fff', 1.500) + r(7, 12, 12, 9, '#ff9f1c', 1, thin) + r(24, 12, 13, 7, '#9b5de5', 1, thin) + c(15, 28, 3.500, '#5fbf6a', thin) + p('M7 24h30M21 12v20', 'none', 'stroke="#3a86ff" stroke-width="1.300"') + p('M34 34l7-9 3 2-7 9-3 1z', '#ffd23f', thin) + r(4, 36, 36, 3, '#a8703f', 1, thin) },
    6: { at: ['square', 14, 50], w: 74, h: 56, art: () => r(2, 26, 44, 5, '#c98b5a', 1) + r(2, 36, 44, 4, '#b5723c', 1) + p('M7 40v14M41 40v14', 'none', 'stroke-width="2.400"') + `<g transform="translate(4 0) scale(.95)">${A.body({ ...A.LOOK.old, stick: 0 })}</g>` + p('M60 56V34', 'none', 'stroke="#8a5a38" stroke-width="4"') + wheel(60, 24, 1) },
    7: { at: ['market', 4, 72], w: 78, h: 30, art: () => ['#2f6fde', '#ffc400', '#2a9d4a', '#8a5a38', '#7b8190'].map((f, i) => binlet(1 + i * 15.500, f)).join('') },
  };
  // the ones she has done carry their stars; today's glows
  function set(map, best, next, order) {
    return order.map((i) => {
      const t = THINGS[i], q = map.spot(...t.at), l = TK.LESSONS[i], b = best[i], el = document.createElement('div');
      el.className = 'ob todo pr' + (i === next ? ' today' : ''); el.dataset.id = i;
      el.style.setProperty('--x', q.x.toFixed(1)); el.style.setProperty('--y', q.y.toFixed(1)); el.style.setProperty('--bh', t.h); el.style.zIndex = Math.round(q.y);
      el.innerHTML = `${i === next ? '<i class="halo2"></i>' : ''}<span class="pr-front" style="width:calc(${t.w} * var(--u));height:calc(${t.h} * var(--u))">${A.svg(t.w, t.h, t.art())}</span><span class="mb kit-bubble" data-tail="bottom">${l.icon}${b ? `<em>${l.free ? '✨' : b === 3 ? '🥇' : '⭐'.repeat(b)}</em>` : ''}</span>`;
      map.objs.appendChild(el);
      return { id: i, el, x: q.x, y: q.y, h: t.h };
    });
  }
  window.TOWN_HOME = { THINGS, set, many };
})();

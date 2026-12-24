// How the land goes on this very phone, in a corner and big enough for a photograph: world/index.html?meter=1. Nobody gets it without asking.
// Pictures a second now and in the worst second (once it has settled), how many dots each has, what the phone was given, the milliseconds of our
// own work in a picture (the middle one and the longest), the ground (its memory, and pieces still to paint) and the name of the chip.
(() => {
  const T = Mellis.island.land.test, box = document.createElement('div'), t = Mellis.t, born = performance.now(); let n = 0, at = born, page = 0, worst = Infinity, gap = 0, last = born, long = 0;
  box.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99;padding:6px 10px;border-radius:10px;background:#000c;color:#fff;font:700 17px/1.3 ui-monospace,Menlo,monospace;white-space:pre;pointer-events:none'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
  const count = (now) => { page++; gap = Math.max(gap, now - last); if (now - born > 4000) long = Math.max(long, now - last); last = now; requestAnimationFrame(count); }; requestAnimationFrame(count);
  setInterval(() => {
    const p = T.paint(), now = performance.now(); if (!p || document.hidden) { at = now; page = gap = 0; return; }
    const c = p.gl.canvas, s = (now - at) / 1000, f = Math.round((p.T.n - n) / s), js = T.js.slice(-60).sort((a, b) => a - b), d = T.dots, mb = (x) => Math.round(x / 1e6); if (now - born > 4000 && f > 0) worst = Math.min(worst, f);
    box.textContent = [`${f} ${t({ ca: 'imatges/s', es: 'imágenes/s', en: 'pictures/s' })} · ${t({ ca: 'pitjor', es: 'peor', en: 'worst' })} ${worst === Infinity ? '…' : worst}`, `${t({ ca: 'aturada', es: 'parón', en: 'stop' })} ${Math.round(gap)} ms · ${t({ ca: 'la més llarga', es: 'el mayor', en: 'longest' })} ${Math.round(long)} ms`,
      `${c.width}×${c.height} = ${(c.width * c.height / 1e6).toFixed(2)} M`, `${t({ ca: 'nivell', es: 'nivel', en: 'level' })} ${T.level} · ×${d.ease.toFixed(2)}${d.steady ? ' · 30' : ''}`, `${t({ ca: 'feina', es: 'trabajo', en: 'work' })} ${(js[js.length >> 1] || 0).toFixed(1)} ms · max ${(js.at(-1) || 0).toFixed(1)}`,
      `${t({ ca: 'terra', es: 'suelo', en: 'ground' })} ${mb(p.held)} MB · ${p.T.fine} · ${p.T.spr}`, String(d.chip).replace(/ANGLE \(|\)$/g, '').slice(0, 34), `v${Mellis.VERSION || ''}`].join('\n');
    n = p.T.n; at = now; page = gap = 0;
  }, 1000);
})();

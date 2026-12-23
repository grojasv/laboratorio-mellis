// El bosc de la Nou: the wood she plays in. The glade (trunks, moss, a path, light through the leaves), a beetle that crosses it,
// and the time that passes: NouScene.time(0…1) brings the afternoon from day to gold to dusk, so a round ends where its feast begins.
// It all lies behind the page (#scenery, z-index -1), so nothing here can ever cover a card. Colours and movement: memory.css.
(function () {
  const M = window.Mellis, A = window.NouArt;
  const root = document.getElementById('scenery');
  // What grows on the ground: [x %, y % of the ground, drawing, size in px]
  const PLANTS = [
    [4, 6, 'tuft', 40], [26, 3, 'clover', 26], [70, 5, 'tuft', 34], [93, 10, 'fern', 54], [14, 20, 'pebbles', 34], [84, 24, 'clover', 28], [36, 25, 'leaf', 22], [62, 30, 'tuft', 32],
    [3, 38, 'fern', 56], [22, 44, 'daisies', 32], [90, 43, 'mushrooms', 36], [50, 50, 'leaf', 22], [72, 54, 'pebbles', 30], [10, 62, 'mushrooms', 36], [34, 66, 'tuft', 36], [96, 66, 'fern', 58],
    [80, 74, 'daisies', 34], [56, 78, 'clover', 26], [20, 84, 'leaf', 24], [40, 93, 'daisies', 32], [68, 95, 'tuft', 38], [6, 95, 'clover', 28],
  ];
  const layer = (cls, html = '') => `<div class="${cls}">${html}</div>`, times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  // The same glade three times, each in its own light (memory.css gives .day, .golden and .dusk their colours): the next one appears
  // over the last, so the colours stay clean and nothing is ever tinted on top of the green
  const glade = (light, more = '') => layer('time ' + light, '<i class="sky"></i><i class="sun"></i>' + layer('far', A.trees('far')) + layer('near', A.trees('near')) +
    layer('ground', A.trail() + PLANTS.map(([x, y, what, size]) => `<span class="plant" style="left:${x}%;top:${y}%;width:${size}px">${A.plant(what)}</span>`).join('') + '<i class="shine"></i>') +
    layer('trunk left', A.trunk()) + layer('trunk right', A.trunk()) + more);
  const beams = layer('beams', '<i></i><i></i><i></i>');
  root.innerHTML = glade('day', beams) + glade('golden', beams) + glade('dusk', layer('stars', times(14, (i) => `<b style="left:${(i * 29 + 7) % 98}%;top:${(i * 17 + 5) % 60}%;--i:${i}"></b>`)) +
    layer('flies', times(16, (i) => `<b style="left:${(i * 41 + 9) % 97}%;top:${22 + (i * 47) % 74}%;--i:${i}"></b>`))) + `<span class="beetle">${A.beetle()}</span>`;

  // The first thing she finds warms the light a little, and soon it is all gold (never half way: green and gold make mud). Then the sun sets, the lanterns light up, and the
  // evening only gets deeper. It never goes back, not even when the fox hides a pair again.
  let now = 0;
  function time(t) {
    now = t ? Math.max(now, Math.min(1, t)) : 0;
    const s = document.body.style, evening = now > 0.55;
    s.setProperty('--gold', (now < 0.22 ? now * 1.5 : 1).toFixed(3));
    s.setProperty('--deep', (evening ? (now - 0.55) / 0.45 : 0).toFixed(3));
    document.body.classList.toggle('warm', now > 0);
    document.body.classList.toggle('late', evening);
  }

  // The beetle walks between two rows of cards, behind them: rows() gives the free heights of the board on the screen
  let rows = () => [];
  const beetle = root.querySelector('.beetle');
  function walk() {
    setTimeout(walk, 9000 + Math.random() * 9000);
    const free = document.hidden || M.calm ? [] : rows();
    if (!free.length || beetle.getAnimations().length) return;
    const back = Math.random() < 0.5, W = innerWidth, y = free[Math.floor(Math.random() * free.length)] - 14, turn = back ? ' scaleX(-1)' : '';
    const at = (x, dy) => ({ transform: `translate(${back ? W - x : x}px, ${y + dy}px)${turn}` });
    // it stops half way to look round
    beetle.animate([at(-40, 0), { ...at(W * 0.45, 3), offset: 0.42 }, { ...at(W * 0.45, 3), offset: 0.56 }, at(W + 40, -2)], { duration: 5200 + W * 6 });
  }
  setTimeout(walk, 3500);

  window.NouScene = { time, now: () => now, walk, beetleRows: (fn) => { rows = fn; } };
})();

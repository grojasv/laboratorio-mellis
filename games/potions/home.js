// Xiruca's shop: the counter with today's customer and one big button, and what is one step behind it: the recipe book and the shelf
// of potions. The places she can go to are things of the shop: the window is the garden, the shelf her bottles, the glassware the bench.
(function () {
  'use strict';
  const M = window.Mellis, C = window.PotionCast, S = window.PotionSets, { flask } = window.PotionArt;
  const { p, e, r, at, dot, pair, each, star, spark, frame, ink, cream, gold, pink } = C;
  const L = (ca, es, en) => ({ ca, es, en });
  const $ = id => document.getElementById(id);

  // ---------- the recipe book: what each level practises ----------
  const chapters = [
    { name: L('Calcula', 'Calcula', 'Work it out'), color: '#ff8b7b', recipes: [
      [1, L('Fins a 20', 'Hasta 20', 'Up to 20'), '7 + 5'],
      [2, L('Fins a 100', 'Hasta 100', 'Up to 100'), '34 + 5'],
      [3, L('Repte 100', 'Reto 100', '100 Challenge'), '38 + 7'],
      [9, L('Fins a 999', 'Hasta 999', 'Up to 999'), '435 + 12'],
      [4, L('Ingredient secret', 'Ingrediente secreto', 'Secret ingredient'), '? + 4 = 9'],
      [5, L('Doble i meitat', 'Doble y mitad', 'Double and half'), '14 → 7'],
    ] },
    { name: L('Ordena', 'Ordena', 'Put in order'), color: '#6fcf8d', recipes: [
      [6, L('Salts màgics', 'Saltos mágicos', 'Magic jumps'), '15, 20, ?'],
      [7, L('El prestatge', 'El estante', 'The shelf'), '44, 47, 74'],
      [8, L('La sèrie trencada', 'La serie rota', 'Broken pattern'), '60, ?, 54'],
    ] },
    { name: L('Mesura', 'Mide', 'Measure'), color: '#5fc3f5', recipes: [[10, L('Les gerres', 'Las jarras', 'Measuring jugs'), '½ L']] },
    { name: L('Mescla', 'Mezcla', 'Mix'), color: '#c29bff', recipes: [
      [11, L('Les mescles', 'Las mezclas', 'Mixtures'), ''],
      [12, L('Un poc de tot', 'Un poco de todo', 'Mix it up'), '? ½ 25'],
    ] },
  ];
  const recipes = chapters.flatMap(c => c.recipes.map(([level, name]) => ({ level, name, color: c.color })));
  const nameOf = level => recipes.find(x => x.level === level).name;
  const stars = n => `<span class="tiny-stars" aria-label="${n}/3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

  const text = {
    brew: L('Feim la poció!', '¡A hacer la poción!', "Let's make the potion!"),
    book: L('Receptes', 'Recetas', 'Recipes'),
    shelf: L('Les meves pocions', 'Mis pociones', 'My potions'),
    garden: L('El jardí', 'El jardín', 'Garden'),
    invent: L('Inventa!', '¡Inventa!', 'Invent!'),
    clients: L('Dels clients', 'De los clientes', "Customers'"),
    mine: L('Inventades', 'Inventadas', 'Invented'),
    none: L('Encara no n’has inventat cap!', '¡Aún no has inventado ninguna!', "You haven't invented any yet!"),
  };

  const openBook = frame(p('M2 30V92Q28 84 50 97Q72 84 98 92V30Z', '#a83f63') + p('M50 28Q30 12 7 20V84Q30 77 50 91Q70 77 93 84V20Q70 12 50 28Z', cream) + p('M50 28V91') +
    p('M16 34q12-3 24 4M16 46q12-3 24 4M16 58q8-2 16 2', 'none', '#c9a983', 4) + `<g transform="translate(59 30) scale(.27)">${flask('#ff6fb5', 0).replace(/<\/?svg[^>]*>/g, '')}</g>` + at(star, 27, 72, 18) + p('M82 18V44L88 38L94 44V16', '#ff5f6d', ink, 3));
  const tube = (x, c, h) => r(x, 22, 13, 58, '#e4fbff', 6, ink, 3) + r(x + 2, 80 - h, 9, h - 2, c, 4, 'none') + r(x - 2, 18, 17, 7, '#90dbed', 3, ink, 3);
  const glassware = frame(tube(8, '#ff6fb5', 34) + tube(28, '#ffd23f', 24) + r(2, 46, 45, 9, '#c98250', 3, ink, 3) + r(2, 82, 45, 10, '#c98250', 3, ink, 3) +
    p('M66 36V54Q46 66 50 80Q52 92 74 92Q96 92 98 80Q100 66 82 54V36Z', '#e4fbff', ink, 3.4) + p('M52 72Q60 68 74 73T96 72Q98 89 74 89Q50 89 52 72Z', '#6be0cf', 'none') +
    r(62, 30, 24, 8, '#90dbed', 4, ink, 3) + dot(70, 20, 5, '#6be0cf') + dot(82, 11, 7, '#ffd23f') + dot(68, 5, 4, '#ff8aa9') + at(spark, 88, 66, 18));

  // a bottle with its spell drawn on the label
  const bottle = (color, art, i = 0) => `<span class="kept">${flask(color, i % 3)}<i>${art ? S.draw(art) : ''}</i></span>`;

  window.PotionHome = function (game) {
    let customers = true, page = 0;
    const { orders, by } = window.PotionOrders;

    // ---------- the shop ----------
    function shop() {
      const level = game.suggest(), done = game.stars(), friends = game.friends(), mine = game.bottles();
      $('open-garden').innerHTML = `<span class="view">${friends.slice(0, 5).map((c, i) => `<i class="${c.gold ? 'gold' : ''}" style="--i:${i}">${c.e}</i>`).join('') || '<i style="--i:2">🥚</i>'}</span>
        <b class="sign"><span id="garden-label">${M.t(text.garden)}</span> <span id="garden-count">${game.count()}</span></b>`;
      const kept = [...mine.slice(0, 3).map(b => [b.color, by(b.trick).art]), ...game.found().slice().reverse().map(t => [by(t).color, by(t).art])].slice(0, 6);
      $('open-shelf').innerHTML = [0, 1].map(row => `<span class="plank">${[0, 1, 2].map(i => { const b = kept[row * 3 + i]; return b ? bottle(...b, i) : `<span class="kept empty">${flask('#ffffff00', i)}</span>`; }).join('')}</span>`).join('') +
        `<b class="sign">${M.t(text.shelf)}</b>`;
      $('open-book').innerHTML = `${openBook}<b class="sign">${M.t(text.book)}</b>`;
      $('toy').innerHTML = `${glassware}<b class="sign">${M.t(text.invent)}</b>`;
      $('brew').dataset.level = level;
      $('brew').innerHTML = `<b>${M.t(text.brew)}</b><small>${M.t(nameOf(level))} ${stars(done[level] || 0)}</small>`;
    }

    // ---------- the recipe book ----------
    function book() {
      const done = game.stars(), now = game.suggest();
      $('book').innerHTML = `<div class="pages">${chapters.map((c, i) => `<section class="chapter c${i}" style="--card:${c.color}"><h2>${M.t(c.name)}</h2>${c.recipes.map(([level, name, sample]) =>
        `<button class="level${level === now ? ' now' : ''}" data-level="${level}"><b class="level-name">${M.t(name)}</b><span class="level-sub">${sample || window.PotionGlass.pictures.magnet + window.PotionGlass.pictures.salt}</span>${stars(done[level] || 0)}</button>`).join('')}</section>`).join('')}
        <button class="round-btn" id="close-book" aria-label="↩️">↩️</button></div>`;
    }

    // ---------- the shelf: the sixteen customers' potions, and hers ----------
    function shelf() {
      const found = game.found(), golden = game.effects(), mine = game.bottles(), size = 12;
      page = Math.min(page, Math.max(0, Math.ceil(mine.length / size) - 1));
      const cells = customers
        ? orders.map((o, i) => found.includes(o.trick)
          ? `<button data-story="${o.trick}" class="${golden.includes(o.trick) ? 'gilded' : ''}">${bottle(o.color, o.art, i)}<span class="face">${window.PotionOrders.actor(o.who, 'grin')}</span></button>`
          : `<span class="secret">${flask('#ffffff30', i % 3)}<b>?</b></span>`)
        : mine.slice(page * size, page * size + size).map((b, i) => `<button data-kept="${page * size + i}">${bottle(b.color, by(b.trick).art, b.sound)}<span class="tag">${game.label(b)}</span></button>`);
      if (!customers && cells.length) while (cells.length < size) cells.push('<span></span>');
      $('shelf-room').innerHTML = `<div class="tabs"><button class="round-btn" id="close-shelf" aria-label="↩️">↩️</button>
          <button id="tab-customers" aria-pressed="${customers}">${M.t(text.clients)} <b>${found.length}/${orders.length}</b></button><button id="saved" aria-pressed="${!customers}">${M.t(text.mine)} <b>${mine.length}</b></button></div>
        <div class="boards ${customers ? 'all' : 'hers'}">${cells.join('') || `<p>${M.t(text.none)}</p><button id="go-invent">${glassware}<b class="sign">${M.t(text.invent)}</b></button>`}</div>
        ${!customers && mine.length > size ? `<div class="turn"><button class="round-btn" id="prev" ${page ? '' : 'disabled'}>◀</button><button class="round-btn" id="next" ${mine.length > (page + 1) * size ? '' : 'disabled'}>▶</button></div>` : ''}`;
    }

    // ---------- going from one place to another ----------
    const screens = ['levels', 'book', 'shelf-room'];
    const sideways = matchMedia('(orientation:landscape) and (max-height:520px)');    // the customer's bubble is then beside, not above
    const tail = () => { $('wish').dataset.tail = sideways.matches ? 'right' : 'bottom'; };
    sideways.addEventListener?.('change', tail); tail();
    function open(id) {
      screens.forEach(s => { $(s).hidden = s !== id; });
      $('songs').hidden = !id;
      if (id === 'levels') shop(); else if (id === 'book') book(); else if (id === 'shelf-room') shelf();
    }
    const tap = (id, fn) => $(id).addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) fn(b); });
    tap('open-book', () => { M.sounds.flip(); open('book'); });
    tap('open-shelf', () => { M.sounds.pop(); customers = true; open('shelf-room'); });
    tap('brew', b => { M.sounds.pop(); game.play(+b.dataset.level); });
    tap('book', b => {
      if (b.id === 'close-book') { M.sounds.flip(); open('levels'); }
      else { M.sounds.pop(); game.play(+b.dataset.level, true); }
    });
    tap('shelf-room', b => {
      M.sounds.pop();
      if (b.id === 'close-shelf') return open('levels');
      if (b.id === 'go-invent') return game.invent();
      if (b.dataset.story) return game.watch(b.dataset.story);
      if (b.dataset.kept) return game.taste(+b.dataset.kept);
      if (b.id === 'prev' || b.id === 'next') page += b.id === 'next' ? 1 : -1;
      else { customers = b.id === 'tab-customers'; page = 0; }
      shelf();
    });
    return { open, draw() { const now = screens.find(s => !$(s).hidden); if (now) open(now); }, mine() { customers = false; open('shelf-room'); }, nameOf };
  };
  window.PotionHome.bottle = bottle;
  window.PotionHome.stars = stars;
})();

// Puppet Show units: one file per school unit (units/u1.js, units/u2.js ...) registers itself here.
// The game (puppets.js) reads PuppetUnits.list(), newest first, so a new school sheet = a new unit file.
//
// Adding a unit (no build step, so 3 small touches):
//   1. units/uN.js  → PuppetUnits.add({ id, order, icon, name, poster, backdrop, costume, scenes })
//   2. index.html   → <script src="units/uN.js"></script> (after units.js, before puppets.js)
//   3. sw.js        → './games/puppets/units/uN.js' in PRECACHE (and bump CACHE)
//
// A unit:
//   id       stable id, also the key of the saved stamp count (profile.units[id]) — never rename
//   order    higher = newer = the big card on top of the picker
//   icon, name (string, English like the sheet), poster: { from, to, props: '🏫⚽🛝' }
//   backdrop { sky, ground, props }  painted behind its scenes on the stage
//   costume  { id, emoji, name: {ca,es,en}, svg }  unlocked by 3 stamps; svg is drawn on the
//            puppet (viewBox 0 -24 200 282, head 34..166 × 26..118, body 42..158 × 132..254)
//   scenes   { topicId: (ctx) => scene }  ctx = { puppet }
//
// A scene (what a maker returns; the templates below build most of it):
//   q, a          what the puppet asks / says when it is right (HTML allowed: <b>)
//   stage         HTML for the stage  ·  opts: values  ·  ans: the right value
//   label(v)      text of an option   ·  pic(v): HTML of a picture option (instead of label)
//   cols          1 | 3 (default 2)   ·  fly: 'bag' (stage has #bag) | 'host' (to the puppet)
//   speakerStage  true = the puppet drawn on the stage talks (the host hides)
//   line          a first-person sentence for the finale ("I can climb.")
//   act           { anim: hop|twirl|climb|wiggle|slide|squash, prop: '⚽' } — the puppet acts it out
//   claim(v)      the puppet's (wrong) claim for "teach the puppet" — only on scenes whose
//                 stage picture alone shows the right answer, with 3+ options
(function () {
  const units = [];
  const M = window.Mellis;

  // four options: the right one + 3 others (or fewer when the list is short)
  function others(list, ans, n = 4) {
    return M.shuffle([ans, ...M.shuffle(list.filter((x) => x !== ans)).slice(0, n - 1)]);
  }
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  // Template: pick the PICTURE for a word. items = { word: emoji }
  function pickPicture({ items, ans, q, a, stage, fly, line, act }) {
    const ids = Object.keys(items);
    ans = ans || M.pick(ids);
    return { ans, opts: others(ids, ans), pic: (v) => `<span class="thing-emoji">${items[v]}</span>`,
      q: q(ans), a: a(ans), stage: typeof stage === 'function' ? stage(ans) : stage, fly, line: line && line(ans), act: act && act(ans) };
  }
  // Template: pick the WORD for what the stage shows. list = words (or values with label)
  function pickWord({ list, ans, n, q, a, stage, label, line, act, claim, cols }) {
    ans = ans === undefined ? M.pick(list) : ans;
    return { ans, opts: others(list, ans, n), label, cols, q: typeof q === 'function' ? q(ans) : q, a: a(ans),
      stage: stage(ans), line: line && line(ans), act: act && act(ans), claim };
  }
  // Template: two sentences, one is true for the stage (can / can't, is / is not)
  function twoSentences({ yes, no, isYes, q, a, stage, line, act }) {
    const ans = isYes ? yes : no;
    return { ans, opts: M.shuffle([yes, no]), cols: 1, q, a: a || ans, stage, line, act };
  }

  window.PuppetUnits = {
    add(u) { units.push(u); },
    list() { return units.slice().sort((x, y) => y.order - x.order); },
    get(id) { return units.find((u) => u.id === id); },
    costume(id) { const u = units.find((x) => x.costume && x.costume.id === id); return u ? u.costume : (window.PuppetUnits.extraCostumes[id] || null); },
    extraCostumes: {},   // costumes not tied to one unit (the surprise mix)
    T: { others, cap, pickPicture, pickWord, twoSentences },
  };
  const ink = 'stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  // The surprise mix's costume (it belongs to no single unit)
  window.PuppetUnits.extraCostumes.magic = { id: 'magic', emoji: '🎩', name: { ca: 'Barret de mag', es: 'Sombrero de mago', en: 'Magic hat' },
    svg: `<g transform="rotate(-8 100 20)"><rect x="64" y="-30" width="72" height="54" rx="5" fill="#2a2a3a" ${ink}/>
      <rect x="64" y="10" width="72" height="9" fill="#a86bea"/><rect x="42" y="20" width="116" height="11" rx="5" fill="#2a2a3a" ${ink}/>
      <text x="100" y="2" font-size="22" text-anchor="middle">⭐</text></g>` };
})();

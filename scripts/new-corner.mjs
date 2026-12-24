// A new corner on the island, already working: node scripts/new-corner.mjs <game id>
// It writes world/corners/<id>.js (twelve prizes to draw again one by one), and joins it: corner: 12 in games.js, PRECACHE in sw.js,
// the two script tags in the game's page. What is left to do by hand is printed at the end (docs/WORLD.md, "How a game joins").
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { housesFile } from './houses.mjs';

const root = process.env.LAB_ROOT || join(dirname(fileURLToPath(import.meta.url)), '..'), id = process.argv[2];
const read = (f) => readFileSync(join(root, f), 'utf8'), stop = (why) => { console.error(`new-corner: ${why}`); process.exit(1); };
const box = { window: {} };
vm.runInNewContext(read('games.js'), box);
const all = [...box.window.MELLIS_GAMES, ...box.window.MELLIS_LEARN], game = all.find((g) => g.id === id), file = `world/corners/${id}.js`;
if (!game) stop(`use a game's id: ${all.filter((g) => !g.corner).map((g) => g.id).join(', ')}`);
if (game.corner || existsSync(join(root, file))) stop(`${id} already has its corner`);

// ---------- Everything is worked out before anything is written ----------
let games = read('games.js'), sw = read('sw.js');
const at = games.indexOf(`id: '${id}'`), plot = games.indexOf('plot:', at), line = games.indexOf('\n', plot);
if (at < 0 || plot < 0) stop(`no plot for ${id} in games.js`);
games = `${games.slice(0, line)}\n    corner: 12,${games.slice(line)}`;
const list = sw.indexOf("  './world/corners/");
sw = `${sw.slice(0, list)}  './${file}',\n${sw.slice(list)}`;
const page = game.path.split(/[?#]/)[0], html = read(page), up = relative(dirname(page), '.').replace(/\\/g, '/') || '.';
const app = html.split('\n').find((l) => l.includes('shared/app.js"></script>'));
if (!app) stop(`${page} does not load shared/app.js`);
const tag = (f) => `${app.match(/^\s*/)[0]}<script src="${up}/${f}"></script>`, own = html.includes('shared/world.js"') ? [file] : ['shared/world.js', file];
const joined = html.replace(app, [app, ...own.map(tag)].join('\n'));

const text = (o) => `L(${['ca', 'es', 'en'].map((l) => JSON.stringify(o[l])).join(', ')})`;
const corner = `// The corner of ${id} on the island (docs/WORLD.md, "How a game joins"). Written by scripts/new-corner.mjs, to be made its own.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const O = 'stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  // TO DO: twelve different characters, told apart by their silhouette. Never rename an id once it is released
  const WHO = [['one', '#ff8a80'], ['two', '#ffd23f'], ['three', '#7bdff2'], ['four', '#b8a1ff'], ['five', '#8fdc7c'], ['six', '#ffb3d9'], ['seven', '#ff9f1c'], ['eight', '#2ec4b6'], ['nine', '#e07a5f'], ['ten', '#9b5de5'], ['eleven', '#4ea8de'], ['twelve', '#c8733a']];
  // Level 1 as it arrives, 2 with what its trick needs (a scarf here), 3 may add something. The gold is the island's
  const draw = (i, color) => (level) => {
    const n = i + 3, ears = Array.from({ length: n }, (_, k) => { const a = Math.PI * (1 + (k + 0.5) / n); return \`<circle cx="\${(50 + Math.cos(a) * 38).toFixed(1)}" cy="\${(58 + Math.sin(a) * 38).toFixed(1)}" r="\${(30 / Math.sqrt(n)).toFixed(1)}" fill="\${color}" \${O}/>\`; }).join('');
    return \`<svg viewBox="0 0 100 100">\${ears}<circle cx="50" cy="60" r="36" fill="\${color}" \${O}/><circle cx="38" cy="54" r="5" fill="#3a3a5c"/><circle cx="62" cy="54" r="5" fill="#3a3a5c"/><path d="M40 68 q10 10 20 0" fill="none" \${O}/>\${level > 1 ? \`<path d="M20 78 q30 18 60 0 l-2 10 q-28 16 -56 0 z" fill="#fff" \${O}/>\` : ''}</svg>\`;
  };
  // TO DO: its building. It has to grow for all to see between 0, 6, 12 and all
  const landmark = ({ have, total, gold }) => {
    const floors = 1 + Math.floor((have / total) * 3);
    return \`<svg viewBox="0 0 170 146">\${Array.from({ length: floors }, (_, i) => \`<rect x="\${35 + i * 8}" y="\${110 - i * 30}" width="\${100 - i * 16}" height="32" fill="${game.color}" \${O}/><rect x="77" y="\${117 - i * 30}" width="16" height="16" fill="#ffe27a" \${O}/>\`).join('')}<path d="M\${30 + floors * 8} \${112 - floors * 30 + 28} L85 \${100 - floors * 30 + 6} L\${140 - floors * 8} \${112 - floors * 30 + 28} z" fill="\${gold ? '#ffd23f' : '#e5383b'}" \${O}/></svg>\`;
  };
  Mellis.world.add({
    id: '${id}',
    name: ${text(game.name)}, // TO DO: the name of the place, not of the game
    landmark,
    prizes: WHO.map(([id, color], i) => ({ id, name: L(\`En \${i + 1}\`, \`El \${i + 1}\`, \`Number \${i + 1}\`), draw: draw(i, color) })),
    ground: ['#8fdc7c', '#2f7450'],
    // With no mount it has the yard. A scene of its own: mount(stage, api) here, or mount: 'scene' and ${id}-scene.js when it is big
  });
})();
`;
writeFileSync(join(root, file), corner);
writeFileSync(join(root, 'games.js'), games);
writeFileSync(join(root, 'sw.js'), sw);
writeFileSync(join(root, page), joined);
writeFileSync(join(root, 'world/houses.js'), housesFile(root));
console.log(`new-corner: ${id} is on the island (${file}, world/houses.js, games.js, sw.js, ${page}). Look at it:
  npm start, then /world/index.html?fixture=1&corner=${id}&levels=32100#${id}
Left to do, in the game (docs/WORLD.md, "How a game joins"):
  M.world.shadow(el, '${id}')     in the level picker
  M.world.win('${id}', stars)     once, when a round ends, before any animation
  M.world.gift(el, '${id}')       the big button of the win box
and then draw its characters and its building (npm run houses after each change of the building or of its name).`);

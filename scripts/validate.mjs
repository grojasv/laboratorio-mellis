// Checks the data, the strings, the version and the offline list: node scripts/validate.mjs
// - one version in shared/app.js, the newest CHANGELOG.md entry and the service worker's cache name (laboratorio-mellis-x.y.z);
//   one id for the repo, the intro key and the cache
// - every file in the service worker's PRECACHE exists, and every file a page loads (hub, games, lessons, families,
//   the island) is in PRECACHE, so the whole lab works offline from the first visit
// - the catalogue (games.js): unique ids, a page that exists, a known shelf, name, tagline and guide in CA, ES and EN
// - the kids' news (data/news.json): valid JSON, newest first with ids that keep increasing, a date, an emoji, title and text
//   in CA, ES and EN, a known game, a version (x.y.z) when it has one; what is read aloud (`say` or else `text`) has no
//   address (a spoken form `say` for an item whose written line has one)
// - every content file that loads without a page (games.js, data/news.json, the Aprenem data, the radio and reading stories,
//   the puppet units): every { ca, es, en } text has all three languages
// - spoken lines: the twins read the news aloud; lines over 12 words are listed as a warning only (changing them
//   changes what the girls hear, so it is a content decision, not a fix)
// - the language switch and the speech bubbles are the kit's (kit 1.5): no language buttons or switch styles of the lab's own,
//   no first-open default of its own, no bubble tail or outline of its own (every page, script and stylesheet outside kit/)
// - index.html has the tags in the RV Labs conventions, icons/og.png is 1200 × 630, the manifest is complete
// The app is a hub of games for children: this script only reads files and never changes anything.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import vm from 'node:vm';
import { checkIcons } from '../kit/tools/icons.mjs';
import { langProblems } from '../kit/tools/langs.mjs';
import { bubbleProblems } from '../kit/tools/bubble.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const has = (f) => existsSync(join(root, f));
const LANGS = ['ca', 'es', 'en']; // CA is the app's default language
const errors = [], warnings = [];
const err = (m) => errors.push(m);
const words = (s) => s.trim().split(/\s+/).length;
const tri = (o, where) => { for (const l of LANGS) if (!o || typeof o[l] !== 'string' || !o[l].trim()) err(`${where}: missing ${l}`); };

// Runs plain content files (they only set window.X) in a sandbox and returns that window.
function load(...files) {
  const ctx = vm.createContext({ window: {} });
  for (const f of files) vm.runInContext(read(f), ctx, { filename: f });
  return ctx.window;
}

// ---------- the version, the id and the changelog ----------
const ID = json('package.json').name; // = the repo (the cache name and the intro key use it)
const app = read('shared/app.js'), sw = read('sw.js'), html = read('index.html'), changelog = read('CHANGELOG.md');
const VERSION = app.match(/const VERSION = '([^']+)'/)?.[1];
const releases = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\] [-—–] (\d{4}-\d{2}-\d{2})$/gm)].map((m) => m[1]);
const CACHE = sw.match(/const CACHE = '([^']+)'/)?.[1];
if (!/^\d+\.\d+\.\d+$/.test(VERSION || '')) err(`shared/app.js: VERSION ${VERSION} is not x.y.z`);
if (releases[0] !== VERSION) err(`shared/app.js VERSION ${VERSION} != newest CHANGELOG.md entry ${releases[0]} (heading: ## [x.y.z] — YYYY-MM-DD)`);
if (CACHE !== `${ID}-${VERSION}`) err(`sw.js CACHE ${CACHE} != ${ID}-${VERSION}`);
if (!html.includes(`<script src="kit/intro.js" data-id="${ID}"`)) err(`index.html: kit/intro.js must be in <head> with data-id="${ID}" (the intro key '${ID}.intro')`);

// ---------- the service worker's file list ----------
const precache = [...(sw.match(/const PRECACHE = \[([\s\S]*?)\];/)?.[1] || '').matchAll(/'([^']+)'/g)].map((m) => m[1].replace(/^\.\//, ''));
if (!precache.length) err('sw.js: no PRECACHE list');
const listed = new Set(precache);
if (listed.size !== precache.length) err('sw.js PRECACHE: a file is listed twice');
for (const f of precache) if (f && !has(f)) err(`sw.js PRECACHE: ${f} does not exist`);
const pages = execSync('git ls-files "*.html"', { cwd: root }).toString().trim().split('\n').filter(Boolean);
// a page for whoever builds the corners: nothing links to it, no phone needs it offline
const BUILDERS = new Set(['world/workshop.html', 'world/workshop.js']);
for (const page of pages) {
  if (!listed.has(page) && !BUILDERS.has(page)) err(`${page} is not in sw.js PRECACHE`);
  for (const m of read(page).matchAll(/<(?:script|link|img)[^>]+(?:src|href)="([^"#?]+)/g)) {
    if (/^(?:https?:|data:|mailto:)/.test(m[1])) continue;
    const f = posix.normalize(posix.join(posix.dirname(page), m[1]));
    if (!has(f)) err(`${page} loads ${f}, which does not exist`);
    else if (!listed.has(f) && f !== 'icons/og.png' && !BUILDERS.has(f)) err(`${page} loads ${f}, which is not in sw.js PRECACHE`);
  }
}
for (const [, f] of read('shared/styles.css').matchAll(/url\((fonts\/[^)]+)\)/g)) if (!has(`shared/${f}`) || !listed.has(`shared/${f}`)) err(`shared/styles.css: shared/${f} is missing or not in sw.js PRECACHE`);

// ---------- the catalogue ----------
const cat = load('games.js');
const shelves = new Set((cat.MELLIS_SHELVES || []).map((s) => s.id));
for (const s of cat.MELLIS_SHELVES || []) tri(s.name, `shelf ${s.id} name`);
const gameIds = new Set();
for (const g of [...(cat.MELLIS_GAMES || []), ...(cat.MELLIS_LEARN || [])]) {
  const w = `games.js ${g.id}`;
  if (!/^[a-z0-9-]+$/.test(g.id || '') || gameIds.has(g.id)) err(`${w}: id missing, not lower-case or repeated`);
  gameIds.add(g.id);
  if (!g.path || !has(g.path)) err(`${w}: path ${g.path} does not exist`);
  else if (!listed.has(g.path)) err(`${w}: ${g.path} is not in sw.js PRECACHE`);
  else {
    // 🏠 goes to the game's own house on the island, never to another one nor back to the hub
    const homes = [...read(g.path).matchAll(/<a\b[^>]*\bhref="([^"]*(?:index\.html|\/)(?:#[^"]*)?)"/g)].map((m) => m[1]).filter((h) => /^\.\.\/\.\.\/(world\/)?(index\.html)?(#|$)/.test(h));
    if (!homes.length || homes.some((h) => h !== `../../world/index.html#${g.id}`)) err(`${g.path}: every 🏠 must go to ../../world/index.html#${g.id} (found: ${homes.join(', ') || 'none'})`);
  }
  if (!shelves.has(g.shelf)) err(`${w}: shelf ${g.shelf} is not in MELLIS_SHELVES`);
  if (!g.icon) err(`${w}: no icon`);
  tri(g.name, `${w} name`);
  tri(g.tagline, `${w} tagline`);
  tri(g.guide, `${w} guide`);
  if (g.go !== true) err(`${w}: no first round (go: true): the first time she opens a game she is already playing (CLAUDE.md, "The first round teaches")`);
}

// ---------- the kids' news ----------
// data/news.json, newest first (the RV Labs standard; the hub sorts by id itself). The hub fetches it, and so does rvlabs.app.
let news = [];
try { news = json('data/news.json'); } catch (e) { err(`data/news.json: not valid JSON (${e.message})`); }
if (!Array.isArray(news)) { err('data/news.json: must be an array'); news = []; }
news.forEach((n, i) => {
  const w = `news ${n.id}`;
  if (!Number.isInteger(n.id) || (i && n.id >= news[i - 1].id)) err(`${w}: ids must be whole numbers that keep increasing, the newest first in the file`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(n.date || '')) err(`${w}: date must be YYYY-MM-DD`);
  if (!n.emoji) err(`${w}: no emoji`);
  if ('icon' in n) err(`${w}: 'icon' is now 'emoji'`);
  if ('version' in n && !/^\d+\.\d+\.\d+$/.test(n.version)) err(`${w}: version ${n.version} is not x.y.z`);
  if (n.type === 'game' && !n.game) err(`${w}: type 'game' needs a game id`);
  if (n.game && !gameIds.has(n.game)) err(`${w}: game ${n.game} is not in games.js`);
  tri(n.title, `${w} title`);
  tri(n.text, `${w} text`);
  // Spoken lines: the twins read title + text aloud (emoji stripped). A warning only, see the top of this file.
  // `say` (optional): what is read aloud instead of `text`, when the written line has what a voice reads badly (an address,
  // an email: the voice splits sentences at every dot). A written line with an address must have a `say`.
  if ('say' in n) tri(n.say, `${w} say`);
  const said = n.say || n.text;
  for (const l of LANGS) if (said?.[l] && words(said[l]) > 12) warnings.push(`news ${n.id} ${l}: ${words(said[l])} words read aloud (over 12)`);
  for (const l of LANGS) if (said?.[l] && /\p{L}\.\p{L}|:\/\/|\w@\w/u.test(said[l])) err(`${w} ${l}: the line read aloud has an address (read as pieces, a pause at every dot)${n.say ? '' : ': give the item a spoken form, say: { ca, es, en }'}`);
});

// ---------- every { ca, es, en } in the content files is complete ----------
const CONTENT = [['games.js'], ['data/news.json'], ['learn/animals/animals-data.js'], ['learn/animals/reserve-data.js'], ['learn/body/body-data.js'], ['learn/friends/friends-data.js'],
  ['learn/town/town-data.js'], ['games/radio/radio-stories.js'], ['games/reading/stories.js'], ['games/reading/repair-data.js'], ['games/hat/hat-data.js'], ['games/monsters/monsters-data.js'], ['games/press/press-data.js'], ['games/memory/memory-data.js'],
  ['games/cards/wonders-data.js'], ['games/cards/space-data.js'], ['games/cards/dinos-data.js'], ['games/cards/inventions-data.js'],
  ['games/puppets/plays-data.js'],
  ['games/puppets/units/units.js', 'games/puppets/units/u1.js', 'games/puppets/units/u2.js', 'games/puppets/units/house.js', 'games/puppets/units/farm.js', 'games/puppets/units/body.js', 'games/puppets/units/toys.js']];
let texts = 0;
for (const files of CONTENT) {
  const seen = new Set();
  (function walk(v, where) {
    if (!v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    if (!Array.isArray(v) && LANGS.some((l) => l in v)) {
      texts++;
      for (const l of LANGS) {
        const x = v[l];
        if (!(typeof x === 'string' && x.trim()) && !(Array.isArray(x) && x.length)) err(`${files[0]} ${where}: missing ${l}`);
      }
    }
    for (const [k, x] of Object.entries(v)) walk(x, `${where}.${k}`);
  })(files[0].endsWith('.json') ? json(files[0]) : load(...files), files[0].endsWith('.json') ? 'news' : 'window');
}

// ---------- the twins' recorded voice ----------
// Every game and lesson of the catalogue has its lines in the list to record (speech/phrases.mjs reads them from games.js), unless it is
// named in NOT_RECORDED with its reason; a name there must still be in the catalogue.
const speech = await import(join(root, 'speech/phrases.mjs'));
const recorded = new Set(speech.FILES(root));
for (const g of [...(cat.MELLIS_GAMES || []), ...(cat.MELLIS_LEARN || [])]) {
  if (speech.NOT_RECORDED[g.id] || !g.path) continue;
  const dir = posix.dirname(g.path);
  const js = readdirSync(join(root, dir)).filter((f) => f.endsWith('.js') && !f.endsWith('-data.js'));
  for (const f of js) if (!recorded.has(`${dir}/${f}`)) err(`speech/phrases.mjs: ${dir}/${f} (${g.id}) is not recorded and not in NOT_RECORDED`);
}
for (const id of Object.keys(speech.NOT_RECORDED)) if (!gameIds.has(id)) err(`speech/phrases.mjs: NOT_RECORDED ${id} is not in games.js`);
// speech/cards.json names the clips a phone brings only with their page.
if (readFileSync(join(root, 'speech/cards.json'), 'utf8') !== (await import(join(root, 'speech/cards.mjs'))).cardsFile(root)) err('speech/cards.json is out of date: npm run speech');
// speech/puppets/parts.json: the same for the puppets, a play or a unit at a time.
if (readFileSync(join(root, 'speech/puppets/parts.json'), 'utf8') !== (await import(join(root, 'speech/puppets/lines.mjs'))).partsFile(root)) err('speech/puppets/parts.json is out of date: npm run speech');
// The form a line is recorded and looked up in (Mellis.spoken) keeps a sentence break where it drops a "!" or "…", and no
// page drops them by hand before speaking (that ran two sentences into one: "Oh, oh No quedan corazones").
const spoken = new Function(`${app.slice(app.indexOf('// spoken:start'), app.indexOf('// spoken:end'))}\nreturn spoken;`)();
for (const [line, want] of [['¡Oh, oh! ¡No quedan corazones!', 'Oh, oh. No quedan corazones'], ['¿¡Eh?! ¿Ya está?', 'Eh? Ya está?'],
  ['Columna vertebral 🦴. ¡Los otros, no!', 'Columna vertebral. Los otros, no'], ['¡Hala… qué bonito!', 'Hala qué bonito'], ['Pensando… ¡Ya está!', 'Pensando. Ya está']]) {
  if (spoken(line) !== want) err(`shared/app.js spoken(${JSON.stringify(line)}) = ${JSON.stringify(spoken(line))}, not ${JSON.stringify(want)}`);
}
// (Ràdio Mellis is left as it is: it never plays clips.)
const pageScripts = [...(cat.MELLIS_GAMES || []), ...(cat.MELLIS_LEARN || [])].filter((g) => g.id !== 'radio' && g.path)
  .flatMap((g) => readdirSync(join(root, posix.dirname(g.path))).filter((x) => x.endsWith('.js')).map((x) => `${posix.dirname(g.path)}/${x}`));
for (const f of ['index.html', 'families/families.js', ...pageScripts]) {
  if (/\.replace\(\/\[[^\]]*!/.test(read(f))) err(`${f}: drops "!" by hand before speaking; pass the line through M.spoken() instead`);
}
if (/\.replace\(\/\[[^\]]*!/.test(app.slice(app.indexOf('// spoken:end')))) err('shared/app.js: drops "!" by hand before speaking; use spoken()');

// ---------- index.html: browser-facing conventions ----------
const tag = (re, what) => { const m = html.match(re); if (!m) err(`index.html: no ${what}`); return m?.[1]; };
if (/(?:src|href)="\//.test(html)) err('index.html: an absolute path (/…): use relative paths, so the app works at its own address (mellis.rvlabs.app) and from a folder on a local server');
tag(/<html lang="(ca)"/, '<html lang="ca"> (Catalan is the default language)');
tag(/name="viewport" content="[^"]*viewport-fit=cover/, 'viewport with viewport-fit=cover (safe areas)');
// The twins have no name of their own, so the title is the app's name alone (no " · Mascot").
const title = tag(/<title>([^<]+)<\/title>/, '<title>');
tag(/<meta name="description" content="([^"]{20,})">/, 'meta description (one sentence)');
tag(/<meta name="theme-color" content="(#\w+)" media="\(prefers-color-scheme: light\)">/, 'theme-color for the light theme (with its media query)');
tag(/<meta name="theme-color" content="(#\w+)" media="\(prefers-color-scheme: dark\)">/, 'theme-color for the dark theme (with its media query)');
tag(/<link rel="icon" href="(icons\/icon\.svg)" type="image\/svg\+xml">/, 'SVG favicon icons/icon.svg');
tag(/<link rel="icon" href="(icons\/[\w-]+\.png)"[^>]*type="image\/png"/, 'PNG favicon fallback');
tag(/<link rel="apple-touch-icon" href="([^"]+)">/, 'apple-touch-icon');
tag(/<link rel="manifest" href="(manifest\.webmanifest)">/, 'manifest link');
const ogUrl = tag(/<meta property="og:url" content="(https:\/\/[^"]+\/)">/, 'og:url');
const appUrl = json('app.json').url;
if (ogUrl && ogUrl !== appUrl) err(`index.html: og:url ${ogUrl} != ${appUrl} (app.json url)`);
tag(/<meta property="og:type" content="(website)">/, 'og:type website');
if (tag(/<meta property="og:title" content="([^"]+)">/, 'og:title') !== title) err('index.html: og:title must match <title>');
tag(/<meta property="og:description" content="([^"]+)">/, 'og:description');
const ogImage = tag(/<meta property="og:image" content="([^"]+)">/, 'og:image');
if (ogImage && !ogImage.startsWith(`${ogUrl}icons/og.png`)) err(`index.html: og:image must be ${ogUrl}icons/og.png (absolute)`);
tag(/<meta property="og:image:width" content="(1200)">/, 'og:image:width 1200');
tag(/<meta property="og:image:height" content="(630)">/, 'og:image:height 630');
tag(/<meta name="twitter:card" content="(summary_large_image)">/, 'twitter:card summary_large_image');
const png = (f) => { const b = readFileSync(join(root, f)); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`; };
if (!has('icons/og.png')) err('icons/og.png is missing');
else if (png('icons/og.png') !== '1200x630') err(`icons/og.png is ${png('icons/og.png')}, not 1200x630`);
for (const [f, size] of [['icons/favicon-32.png', '32x32'], ['icons/apple-touch-icon.png', '180x180'], ['icons/icon-192.png', '192x192'],
  ['icons/icon-512.png', '512x512'], ['icons/maskable-192.png', '192x192'], ['icons/maskable-512.png', '512x512']]) {
  if (!has(f)) err(`${f} is missing`);
  else if (png(f) !== size) err(`${f} is ${png(f)}, not ${size}`);
}
if (!has('docs/mascot.svg')) err('docs/mascot.svg is missing (the README mascot)');

// ---------- manifest ----------
const manifest = json('manifest.webmanifest');
for (const k of ['name', 'short_name', 'description', 'start_url', 'scope', 'display', 'background_color', 'theme_color']) if (!manifest[k]) err(`manifest: no ${k}`);
if (manifest.start_url !== './' || manifest.scope !== './') err('manifest: start_url and scope must be "./"');
for (const i of manifest.icons || []) if (!has(i.src)) err(`manifest: ${i.src} does not exist`);
if (!(manifest.icons || []).some((i) => i.purpose === 'maskable')) err('manifest: no maskable icon');
for (const m of checkIcons(root)) err(m);

// ---------- the language switch, the first open and the speech bubbles (kit 1.5, the skeleton's docs/CONVENTIONS.md § 4) ----------
// The kit builds the switch (L.switcher: CA · ES · EN) and draws the bubbles (.kit-bubble, data-tail); the lab sets only their tokens.
const SKIP = new Set(['node_modules', 'kit', 'docs', 'speech', 'icons', 'scripts', 'data']);
const own = (function walk(d) {
  return readdirSync(join(root, d), { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith('.')) return [];
    const p = d === '.' ? e.name : `${d}/${e.name}`;
    if (e.isDirectory()) return d === '.' && SKIP.has(e.name) ? [] : walk(p);
    return /\.(html|js|css)$/.test(e.name) && p !== 'sw.js' ? [p] : [];
  });
})('.');
const ofType = (ext) => own.filter((f) => f.endsWith(ext)).map(read).join('\n');
const ownHtml = ofType('.html');
const inlineOf = (tag) => [...ownHtml.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'g'))].map((m) => m[1]).join('\n');
const ownSources = { html: ownHtml, js: `${ofType('.js')}\n${inlineOf('script')}`, css: `${ofType('.css')}\n${inlineOf('style')}` };
for (const m of langProblems(ownSources)) err(`language switch: ${m}`);
for (const m of bubbleProblems(ownSources)) err(`speech bubble: ${m}`);
if (!/\.switcher\(/.test(read('shared/app.js'))) err('shared/app.js: the language switch must be the kit\'s (L.switcher(el) on an empty element)');
if (!/class="[^"]*\bkit-bubble\b[^"]*" data-tail="(?:left|right|top|bottom|none)"/.test(read('index.html'))) err('index.html: the twins\' bubble must be the kit\'s: <p class="… kit-bubble" data-tail="…">');

if (warnings.length) console.warn(`warnings (not errors):\n  ${warnings.join('\n  ')}`);
if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problem(s)`); process.exit(1); }
console.log(`validate: ok (version ${VERSION}, ${gameIds.size} games and lessons, ${news.length} news, ${texts} CA/ES/EN texts, ${precache.length} PRECACHE files)`);

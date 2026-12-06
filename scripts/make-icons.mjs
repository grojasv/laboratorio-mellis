// Draws the app's icons and its portrait from the twins in shared/app.js: npm run icons (node scripts/make-icons.mjs [--out <dir>])
// The recipe is the kit's, the same for every RV Labs app (kit/tools/icons.mjs; docs/CONVENTIONS.md § 8 in the skeleton): the mascot's
// real drawing, big, on one flat colour (app.json colors.icon), with a thicker outline in its ink (colors.ink) and without its
// decoration; a maskable set fitted inside the safe circle; docs/mascot.svg, the whole mascot in the frame all the apps share.
// The twins live inside shared/app.js (Mellis.mascotsSVG), which needs a page, so Google Chrome (through playwright-core) runs it
// first; the kit then composes everything. There is no single head to show: the pair is the mascot, so the icon is both twins.
// It writes icons/icon.svg, favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png, maskable-192.png, maskable-512.png and
// docs/mascot.svg, and the manifest's icon list. --out <dir> writes them there instead (to compare with the committed files first).
// Look at the result before committing: the icons are what the girls tap on the home screen.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeIcons } from '../kit/tools/icons.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8'));
const outArg = process.argv.indexOf('--out');

let chromium;
try { ({ chromium } = await import('playwright-core')); } catch { console.error('playwright-core is missing: run `npm install` first'); process.exit(1); }
const browser = await chromium.launch({ channel: 'chrome' });

// The twins, drawn by the app's own code, on an empty page of a made-up origin: nothing else is served there, so no app.json
// (the twins wear no seasonal costume: the icons stay the same all year), no service worker, and nothing saved in the app's storage.
// shared/app.js configures the RV Labs kit as it loads, so the kit's scripts go first (core.js leads). (The kit cannot load on
// about:blank: it works out the app's address from the page's.)
const ctx = await browser.newContext({ serviceWorkers: 'block' });
await ctx.route('**/*', (r) => (new URL(r.request().url()).pathname === '/' ? r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body></body></html>' }) : r.fulfill({ status: 404, body: '' })));
const page = await ctx.newPage();
await page.goto('http://icons.invalid/');
for (const f of ['core', 'update', 'install', 'i18n', 'footer', 'backup', 'season', 'secrets']) await page.addScriptTag({ content: readFileSync(join(root, `kit/${f}.js`), 'utf8') });
await page.addScriptTag({ content: readFileSync(join(root, 'shared/app.js'), 'utf8') });
const twins = await page.evaluate(() => ({ wave: window.Mellis.mascotsSVG('wave'), cheer: window.Mellis.mascotsSVG('cheer') }));
await browser.close();

// The arm strokes are styled in shared/styles.css; a standalone SVG needs them inline.
const ARMS = '<style>.arm-o{fill:none;stroke:#3a3a5c;stroke-width:20;stroke-linecap:round}.arm{fill:none;stroke:#fff;stroke-width:14;stroke-linecap:round}</style>';
const withArms = (svg) => svg.replace(/^(<svg[^>]*>)/, `$1${ARMS}`);

// The drawing's box is 220 × 175; the icon needs a square one that holds both twins (the kit fits it by what is painted).
const square = (svg) => svg.replace('viewBox="40 20 220 175"', 'viewBox="40 -2.5 220 220"');
if (square(twins.cheer) === twins.cheer) throw new Error('make-icons: the twins\' viewBox changed in shared/app.js; update square()');

await makeIcons({
  root, out: outArg > 0 ? resolve(process.argv[outArg + 1]) : root,
  head: square(withArms(twins.cheer)), // what the icon shows: both twins cheering
  whole: withArms(twins.wave),         // what the README and the rvlabs.app shelf show: the twins waving
  bg: app.colors.icon, ink: app.colors.ink,
  deco: ['.bubble'],                   // the flask's bubble floats off the figure
});
// The twins' drawing has no gradients or clip paths, so there are no ids to keep apart (the kit suffixes any it finds).

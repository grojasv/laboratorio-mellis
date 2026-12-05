// Builds the app icons and the README mascot from the twins in shared/app.js: node scripts/make-icons.mjs [--svg-only] [--out <dir>]
// The twins live inside shared/app.js (Mellis.mascotsSVG), which needs a page, so Google Chrome (through playwright-core)
// runs it and draws the PNGs: no other tools.
// Writes:
//   docs/mascot.svg          the twins waving, with the arm styles inline so GitHub shows it on its own (the README mascot)
//   icons/icon.svg           the favicon: the first twin's head on a pink tile
//   icons/favicon-32.png, apple-touch-icon.png (180), icon-192.png, icon-512.png
//                            the twins cheering on the pink-to-blue background with two soft bubbles
//   icons/maskable-192.png, maskable-512.png
//                            the same, with the twins smaller so they sit inside the maskable safe circle
// --out <dir> writes everything there instead of into the repo (to compare with the committed files first).
// Look at the result before committing: the icons are what the girls tap on the home screen.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outArg = process.argv.indexOf('--out');
const out = outArg > 0 ? resolve(process.argv[outArg + 1]) : root;
const at = (dir, name) => { mkdirSync(join(out, dir), { recursive: true }); return join(out, dir, name); };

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
await page.close();

// The arm strokes are styled in shared/styles.css; a standalone SVG needs them inline.
const ARMS = '<style>.arm-o{fill:none;stroke:#3a3a5c;stroke-width:20;stroke-linecap:round}.arm{fill:none;stroke:#fff;stroke-width:14;stroke-linecap:round}</style>';
const withArms = (svg) => svg.replace(/^(<svg[^>]*>)/, `$1${ARMS}`);

// ---------- docs/mascot.svg ----------
writeFileSync(at('docs', 'mascot.svg'), withArms(twins.wave));
console.log('docs/mascot.svg');

// ---------- icons/icon.svg: the first twin's head (no arms, no flask, no coat button) on a pink tile ----------
const first = twins.wave.match(/<g class="kid" data-x="100">([\s\S]*?)\n\s*<\/g>/)[1];
const parts = first.split('\n').map((l) => l.trim()).filter((l) => l && !/class="arm/.test(l) && !/cx="114" cy="160"/.test(l))
  .flatMap((l) => {
    const face = l.match(/^<g class="face"><g class="eyes">(.*?)<\/g>(.*)<\/g>$/);
    if (face) return [face[1], face[2]];
    return l.split(/(?<=\/>)(?=<path d="M\d+ 72 )/); // one bow per line
  });
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="36 21 128 128" width="128" height="128">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb3d9"/><stop offset="1" stop-color="#d4b8ff"/></linearGradient>
    <clipPath id="tile"><rect x="36" y="21" width="128" height="128" rx="28"/></clipPath>
  </defs>
  <rect x="36" y="21" width="128" height="128" rx="28" fill="url(#bg)"/>
  <g clip-path="url(#tile)">
${parts.map((l) => `    ${l}`).join('\n')}
  </g>
</svg>
`;
writeFileSync(at('icons', 'icon.svg'), favicon);
console.log('icons/icon.svg');
if (process.argv.includes('--svg-only')) { await browser.close(); process.exit(0); }

// ---------- the PNG icons: the twins cheering on the app's gradient ----------
// The twins' box on the 512 canvas (left, top, width): the full icon fills it; the maskable one keeps them inside the safe circle (radius 205).
function icon(x, y, w) {
  const h = (w * 175) / 220;
  const art = twins.cheer.replace('<svg ', `<svg x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h.toFixed(1)}" `);
  // the same line as CSS linear-gradient(150deg, …) on a square
  const a = (150 * Math.PI) / 180, dx = Math.sin(a), dy = -Math.cos(a), half = (256 * (Math.abs(dx) + Math.abs(dy)));
  const end = (s) => [256 + s * dx * half, 256 + s * dy * half].map((v) => v.toFixed(1));
  const [x1, y1] = end(-1), [x2, y2] = end(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
<stop offset="0" stop-color="#ff8cc6"/><stop offset=".55" stop-color="#c38cff"/><stop offset="1" stop-color="#7ec8ff"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#g)"/>
<circle cx="128" cy="100" r="70" fill="#fff" opacity=".22"/>
<circle cx="410" cy="430" r="100" fill="#fff" opacity=".22"/>
${withArms(art)}
</svg>`;
}
async function png(svg, size, name) {
  const p = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await p.setContent(`<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
  await p.screenshot({ path: at('icons', name) });
  await p.close();
  console.log(`icons/${name} ${size}`);
}
const full = icon(45, 100, 420), maskable = icon(86, 126, 338);
await png(full, 32, 'favicon-32.png');
await png(full, 180, 'apple-touch-icon.png');
await png(full, 192, 'icon-192.png');
await png(full, 512, 'icon-512.png');
await png(maskable, 192, 'maskable-192.png');
await png(maskable, 512, 'maskable-512.png');
await browser.close();

// Phone screenshots of the lab for the README: node scripts/shots.mjs [outDir]
// The hub with the twins, a sum in the Potion Lab and the pizza clock, at 390 × 844 (deviceScaleFactor 3), English, light, no
// seasonal costume (the README is seen all year), from this copy; then frames them into docs/phones.png (scripts/frame.mjs, the
// RV Labs look). The single shots stay in outDir (default: a temporary folder) to look at. Redo it when the hub or the twins change.
import { chromium } from 'playwright-core';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve, ROOT } from './serve.mjs';
import { frame } from './frame.mjs';

const out = process.argv[2] || mkdtempSync(join(tmpdir(), 'laboratorio-mellis-shots-'));
const server = await serve();
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, locale: 'en-GB', colorScheme: 'light', hasTouch: true, isMobile: true, serviceWorkers: 'block' });
const page = await ctx.newPage();
// English, muted, no intro, and a few prizes so the hub's rings and the trophy room have something to show.
await page.addInitScript(() => {
  sessionStorage.setItem('laboratorio-mellis.intro', '1');
  if (localStorage.getItem('mellis.lang')) return;
  localStorage.setItem('mellis.lang', 'en'); localStorage.setItem('mellis.muted', '1'); localStorage.setItem('mellis.music', '0');
  const seed = { 'mellis.memory.pantry': { 'classic-0': 2, 'classic-1': 1, 'sums-0': 2 }, 'mellis.potions.creatures': ['🐉', '🦄', '🐸'], 'mellis.potions.gold': ['🦄'], 'mellis.shop.items': { '🍎': 2 } };
  for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, JSON.stringify(v));
});
// A real phone has a status bar on top (env(safe-area-inset-top)); the frame's camera pill stands for it, so leave it room.
const shot = async (name) => { await page.addStyleTag({ content: '.topbar { padding-top: 40px !important; }' }); await page.waitForTimeout(300); await page.screenshot({ path: join(out, `${name}.png`) }); };

await page.goto(`${server.url}?season=none`); await page.waitForTimeout(1500);
await page.evaluate(() => { const g = document.getElementById('greeting'); g.textContent = "Hi! We're the Mellis. What shall we play today?"; g.classList.add('tapped'); });
await shot('1-hub');
await page.goto(`${server.url}games/potions/index.html?season=none&book`); await page.waitForTimeout(800);
await page.locator('.level[data-level="1"]').click(); await page.waitForTimeout(1500);
await shot('2-potions');
await page.goto(`${server.url}games/clock/index.html?season=none`); await page.waitForTimeout(800);
await page.locator('.level[data-level="1"]').click(); await page.waitForTimeout(1500);
await shot('3-clock');

await browser.close(); await server.close();
await frame(join(ROOT, 'docs', 'phones.png'), ['1-hub', '2-potions', '3-clock'].map((n) => ({ file: join(out, `${n}.png`) })));
console.log(`docs/phones.png (single shots in ${out})`);

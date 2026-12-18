// The lab on emulated phones (Google Chrome through playwright-core): node scripts/test-phone.mjs
//   node scripts/test-phone.mjs --live <url>   the smoke check of a release that is live (loads, no errors, the service
//                                              worker controls the page with this version's cache, the kit is there)
// As close to a phone as Chrome gets without one: an iPhone (Safari's user agent, 390×844 and 375×667, DPR 3) and an
// Android phone (Chrome's user agent, 412×915, and the RV Labs floor 360×640 / 640×360), touch only (taps, never a mouse, hover or keyboard). It covers:
// - every page by tap: each game and lesson opened from its card on the hub and left with its home button, the trophy
//   room and the families page; a round of potions and a memory board played by tap
// - the install help each phone gets on the families page (the iPhone's Share steps; the browser's own prompt on Android)
// - the notch and the home bar: viewport-fit=cover with simulated safe-area insets, nothing to tap under them
// - the app installed (display-mode standalone; iOS's navigator.standalone): no install offers left
// - turning the phone sideways (the manifest allows any orientation), and a larger system font (root font 125%)
// - the update flow and offline with a real service worker
// What only a real phone can confirm is in docs/PHONE-CHECK.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { serve, ROOT } from './serve.mjs';

let chromium;
try { ({ chromium } = await import('playwright-core')); } catch { console.error('playwright-core is missing: run `npm install` first'); process.exit(1); }

const ID = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).name;
const VERSION = readFileSync(join(ROOT, 'shared/app.js'), 'utf8').match(/const VERSION = '([^']+)'/)[1];
const IOS_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const PHONES = [
  { name: 'iPhone 390×844', ios: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, userAgent: IOS_UA, insets: { top: 47, bottom: 34, left: 0, right: 0 }, side: { top: 0, bottom: 21, left: 47, right: 47 } },
  { name: 'iPhone 375×667', ios: true, viewport: { width: 375, height: 667 }, deviceScaleFactor: 3, userAgent: IOS_UA, insets: { top: 20, bottom: 0, left: 0, right: 0 }, side: { top: 0, bottom: 0, left: 0, right: 0 } },
  { name: 'Android 412×915', ios: false, viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, userAgent: ANDROID_UA, insets: { top: 24, bottom: 16, left: 0, right: 0 }, side: { top: 0, bottom: 16, left: 24, right: 0 } },
  // the RV Labs floor: the smallest common Android, 360×640 upright and 640×360 sideways (smaller screens are not supported)
  { name: 'Android 360×640', ios: false, viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, userAgent: ANDROID_UA, insets: { top: 24, bottom: 0, left: 0, right: 0 }, side: { top: 0, bottom: 0, left: 24, right: 0 } },
];

const live = process.argv.includes('--live') ? process.argv[process.argv.indexOf('--live') + 1] : null;
let bumped = false; // the update test flips this to serve a newer sw.js
const server = live ? null : await serve({ rewrite: (file, body) => (bumped && file === '/sw.js' ? body.toString().replace(/const CACHE = '([^']+)'/, "const CACHE = '$1-next'") : body) });
const URL_ = live || server.url;
const browser = await chromium.launch({ channel: 'chrome' });

let passed = 0, failed = 0;
async function test(name, phone, { sw = false, standalone = false, offlineFonts = true } = {}, fn) {
  if (process.env.ONLY && !name.includes(process.env.ONLY)) return;
  const { viewport, deviceScaleFactor, userAgent } = phone;
  const ctx = await browser.newContext({ viewport, deviceScaleFactor, userAgent, isMobile: true, hasTouch: true, locale: 'ca-ES', serviceWorkers: sw ? 'allow' : 'block' });
  if (offlineFonts) await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  const page = await ctx.newPage();
  const errors = [];
  // Chrome's own report when it skips a page-to-page view transition (the page still navigates; no app code takes part)
  // is not an app error: emulated phones resize the viewport mid-navigation.
  const browserNote = (t) => /^Transition was (aborted|skipped)/.test(t);
  page.on('pageerror', (e) => { if (!browserNote(e.message)) errors.push(e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !browserNote(m.text())) errors.push(m.text()); });
  await page.addInitScript(({ standalone, ios }) => {
    try { if (!sessionStorage.getItem('test.init')) { sessionStorage.setItem('test.init', '1'); localStorage.setItem('mellis.muted', '1'); } } catch (e) { /* ignore */ }
    // Chrome cannot emulate an installed app's display mode: say what the phone would say (iOS: navigator.standalone).
    if (standalone) {
      if (ios) Object.defineProperty(navigator, 'standalone', { value: true });
      const mm = window.matchMedia.bind(window);
      const yes = (q) => ({ matches: true, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false });
      window.matchMedia = (q) => (/display-mode:\s*standalone/.test(q) ? yes(q) : mm(q));
    }
  }, { standalone, ios: phone.ios });
  const cdp = await ctx.newCDPSession(page);
  try {
    await fn(page, { ctx, cdp });
    assert.deepEqual(errors, [], 'page errors');
    passed++;
  } catch (e) { failed++; console.error(`✗ ${name} (${phone.name})\n  ${e.message.split('\n').slice(0, 10).join('\n  ')}`); }
  await ctx.close();
}

// ---------- helpers ----------
const notIntro = (page) => page.waitForFunction(() => !document.documentElement.classList.contains('kit-intro') && !document.querySelector('.intro'), null, { timeout: 6000 });
async function hub(page) {
  await page.goto(URL_);
  await page.locator('#shelves .game').first().waitFor({ state: 'attached' });
  if (await page.locator('.intro').count()) await page.locator('.intro').tap({ force: true }).catch(() => {}); // a tap skips the intro
  await notIntro(page);
  await page.waitForTimeout(800); // the twins drop in
}
// Nothing wider than the screen, and no text cut by its own box.
async function fits(page, selectors, where) {
  const bad = await page.evaluate((sels) => {
    const out = [], W = innerWidth;
    if (document.documentElement.scrollWidth > W + 1) out.push(`page is ${document.documentElement.scrollWidth}px wide, screen ${W}px`);
    for (const sel of sels) {
      const all = document.querySelectorAll(sel);
      if (!all.length) out.push(`${sel} is missing`);
      for (const e of all) {
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const text = `${sel} «${e.textContent.trim().slice(0, 24)}»`;
        if (r.left < -1 || r.right > W + 1) out.push(`${text} leaves the screen (${Math.round(r.left)} to ${Math.round(r.right)})`);
        const cs = getComputedStyle(e);
        // a new game's NOU! ribbon crosses its card's corner and is clipped there on purpose: it is not cut text
        const ribbon = e.querySelector(':scope > .new-sticker');
        if (ribbon) ribbon.style.display = 'none';
        const cut = e.scrollWidth > e.clientWidth + 1;
        if (ribbon) ribbon.style.display = '';
        if (cut && cs.overflow !== 'visible' && cs.overflowX !== 'auto' && cs.textOverflow !== 'ellipsis') out.push(`${text} is cut (${e.scrollWidth}px in ${e.clientWidth}px)`);
      }
    }
    return out;
  }, selectors);
  assert.deepEqual(bad, [], where);
}
// Nothing to tap under the notch, the rounded corners or the home bar (the page at its top; what stays put, at any time).
// Entrance animations (shelves sliding in) end first; the endless ones (the twins bobbing) are left alone.
const settle = (page) => page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
async function clearOfInsets(page, ins, where, root = 'body') {
  await settle(page);
  const bad = await page.evaluate(([ins, root]) => {
    const out = [], W = innerWidth, H = innerHeight;
    for (const e of document.querySelector(root).querySelectorAll('button, a, input, select, [role=button], #greeting')) {
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (!r.width || !r.height || cs.visibility === 'hidden' || r.bottom <= 0 || r.top >= H) continue;
      let fixed = false;
      for (let x = e; x; x = x.parentElement) if (['fixed', 'sticky'].includes(getComputedStyle(x).position)) { fixed = true; break; }
      // what a box that scrolls cuts off is not on screen: only the part inside it counts (a long What's new list)
      let bottom = r.bottom;
      for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) {
        if (['auto', 'scroll', 'hidden'].includes(getComputedStyle(x).overflowY)) bottom = Math.min(bottom, x.getBoundingClientRect().bottom);
      }
      const label = `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''} «${e.textContent.trim().slice(0, 16)}»`;
      // 4px of slack at the top: the chosen flag is drawn 10% bigger (scale), its box stays below the inset
      if (r.top < ins.top - 4) out.push(`${label} under the top inset (${Math.round(r.top)} < ${ins.top})`);
      if (r.left < ins.left - 1 || r.right > W - ins.right + 1) out.push(`${label} under a side inset (${Math.round(r.left)} to ${Math.round(r.right)})`);
      if (fixed && bottom > H - ins.bottom + 1) out.push(`${label} under the home bar (${Math.round(bottom)} > ${H - ins.bottom})`);
    }
    return out;
  }, [ins, root]);
  assert.deepEqual(bad, [], where);
}
const insets = (cdp, i) => cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: i });
const TOP = ['.topbar', '#controls .langs button', '#controls .mute'];

// ---------- the live smoke check (after a release) ----------
if (live) {
  for (const phone of [PHONES[0], PHONES[2]]) {
    await test('live: loads, no errors, the service worker serves this version, the kit is there', phone, { sw: true, offlineFonts: false }, async (page) => {
      await hub(page);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20000 });
      const keys = await page.evaluate(() => caches.keys());
      assert.ok(keys.includes(`${ID}-${VERSION}`), `cache ${ID}-${VERSION} (have ${keys})`);
      const sw = await page.evaluate(() => fetch('sw.js', { cache: 'no-store' }).then((r) => r.text()));
      assert.ok(sw.includes(`'${ID}-${VERSION}'`), 'the live sw.js names this version');
      const kit = await page.evaluate(() => ({ kit: !!window.Kit, version: window.Kit?.VERSION, update: !!window.Kit?.update, season: !!window.Kit?.season, secrets: !!window.Kit?.secrets, foot: !!document.querySelector('.version .kit-ver-name'), app: Mellis.VERSION }));
      assert.deepEqual([kit.kit, kit.update, kit.season, kit.secrets, kit.foot], [true, true, true, true, true], `the kit (${JSON.stringify(kit)})`);
      assert.equal(kit.app, VERSION);
      await page.reload(); // now through the service worker
      await page.locator('#shelves .game').first().waitFor({ state: 'attached' });
      await page.goto(`${URL_}families/index.html`);
      await page.locator('#backup .kit-bk-export, #backup button').first().waitFor({ state: 'attached' });
      console.log(`  ${phone.name}: ${URL_} v${kit.app}, kit ${kit.version}, cache ${keys.join(', ')}`);
    });
  }
  await browser.close();
  console.log(`test-phone (live): ${passed} passed${failed ? `, ${failed} FAILED` : ''}`);
  process.exit(failed ? 1 : 0);
}

// ---------- every page by tap ----------
for (const phone of PHONES) {
  await test('touch: every game and lesson from its card and home again, trophies, families, a round of potions and memory', phone, {}, async (page, { cdp }) => {
    await insets(cdp, phone.insets);
    await hub(page);
    await fits(page, [...TOP, '#mascots', '#greeting', '.trophy-door', '#shelves .game', '.hub-foot .install', '.version'], 'hub');
    await clearOfInsets(page, phone.insets, 'hub');
    await page.locator('#controls .langs [data-lang=es]').tap();
    assert.equal(await page.evaluate(() => document.documentElement.lang), 'es', 'a tap on a flag');
    await page.locator('#controls .langs [data-lang=ca]').tap();
    await page.locator('#mascots .kid-b').tap({ force: true });
    assert.ok(await page.locator('#mascots .kid-b').getAttribute('data-expr'), 'a tap on a twin');
    await page.locator('#news-all').tap();
    await page.locator('#news-pop:not([hidden])').waitFor();
    await clearOfInsets(page, phone.insets, 'What\'s new', '#news-pop');
    await page.locator('#news-ok').tap();
    const paths = await page.evaluate(() => [...new Set([...document.querySelectorAll('#shelves a.game')].map((a) => a.getAttribute('href')))]);
    const catalogue = await page.evaluate(() => [...MELLIS_GAMES, ...MELLIS_LEARN].map(g => g.path));
    assert.deepEqual(paths.sort(), catalogue.sort(), 'every game and lesson on the shelves');
    for (const path of paths) {
      const card = page.locator(`#shelves a.game[href="${path}"]`).last();
      await card.scrollIntoViewIfNeeded();
      await card.tap();
      await page.waitForURL(`**/${path}`);
      await page.locator('a.home').waitFor();
      await fits(page, TOP, path);
      await clearOfInsets(page, phone.insets, path);
      await page.locator('a.home').tap();
      await page.locator('#shelves .game').first().waitFor({ state: 'attached' });
      await notIntro(page);
    }
    for (const [door, page2, ready] of [['#trophy-door', 'trophies/index.html', 'a.home'], ['.families-link', 'families/index.html', '#install-btn']]) {
      await page.locator(door).scrollIntoViewIfNeeded();
      await page.locator(door).tap();
      await page.waitForURL(`**/${page2}`);
      await page.locator(ready).waitFor();
      await fits(page, TOP, page2);
      await clearOfInsets(page, phone.insets, page2);
      await page.locator('a.home').tap();
      await page.locator('#shelves .game').first().waitFor({ state: 'attached' });
    }
    // a round of potions by tap: the right bottle
    await page.goto(`${URL_}games/potions/index.html`);
    await page.locator('.level[data-level="1"]').tap();
    await page.locator('#answers .bottle').first().waitFor();
    const q = await page.locator('#question').innerText();
    const [left] = q.replace(/−/g, '-').split('=');
    const answer = String(Function(`return (${left.replace(/[^\d+\- ]/g, '')})`)());
    await page.locator('#answers .bottle', { hasText: new RegExp(`^\\s*${answer}\\s*$`) }).first().tap();
    await page.waitForFunction((q) => document.getElementById('question').innerText !== q, q, { timeout: 5000 });
    // a memory board by tap: a card turns over
    await page.goto(`${URL_}games/memory/index.html`);
    await page.locator('.deck').first().tap();
    await page.locator('#board > *').first().waitFor();
    await fits(page, [...TOP, '.status', '#board'], 'memory: board');
    await page.locator('#board > *').first().tap();
  });
}

// ---------- install help, and the app once installed ----------
for (const phone of PHONES) {
  await test('install: the families page gives this phone its own way to install', phone, {}, async (page) => {
    if (!phone.ios) {
      // Chrome on Android offers its own prompt: the button uses it.
      await page.addInitScript(() => addEventListener('load', () => {
        const e = new Event('beforeinstallprompt', { cancelable: true });
        e.prompt = () => { window.__prompted = true; };
        e.userChoice = Promise.resolve({ outcome: 'accepted' });
        setTimeout(() => dispatchEvent(e), 50);
      }));
    }
    await page.goto(`${URL_}families/index.html`);
    await page.locator('#install-btn').waitFor();
    await page.waitForTimeout(200);
    await page.locator('#install-btn').tap();
    if (phone.ios) {
      await page.locator('#install-help:not([hidden])').waitFor();
      assert.match(await page.locator('#install-help').innerText(), /A l'iPhone o l'iPad: toqueu Comparteix/, 'the iPhone\'s Share steps');
      await fits(page, ['#install-help', '#install-btn'], 'install help');
    } else {
      await page.waitForFunction(() => window.__prompted === true, null, { timeout: 3000 });
      assert.ok(await page.locator('#install-help').isHidden(), 'the browser\'s own prompt, no steps');
      await page.goto(URL_);
      await page.locator('#shelves .game').first().waitFor({ state: 'attached' });
      await page.waitForFunction(() => !document.getElementById('install').hidden, null, { timeout: 3000 });
    }
    // Without a prompt (Firefox, Samsung's other modes…) Android gets the browser-menu steps.
    if (!phone.ios) {
      const help = await page.evaluate(() => Mellis.installHelp());
      assert.match(help, /Obriu el menú del navegador/, 'the browser-menu steps');
    }
  });
  await test('installed: in display-mode standalone, no install offer anywhere', phone, { standalone: true }, async (page) => {
    await page.goto(`${URL_}families/index.html`);
    await page.locator('#backup-panel').waitFor();
    assert.ok(await page.evaluate(() => Mellis.standalone()), 'standalone');
    assert.ok(await page.locator('#install-panel').isHidden(), 'no install panel');
    await hub(page);
    assert.ok(await page.locator('#install').isHidden(), 'no install button on the hub');
  });
}

// ---------- sideways, notch and a bigger system font ----------
for (const phone of [PHONES[0], PHONES[2], PHONES[3]]) {
  await test('sideways: the hub, a game, a lesson and the families page fit, clear of the notch', phone, {}, async (page, { cdp }) => {
    await page.setViewportSize({ width: phone.viewport.height, height: phone.viewport.width });
    await insets(cdp, phone.side);
    for (const [path, sels] of [['', ['#mascots', '#greeting', '#shelves .game', '.trophy-door']], ['games/potions/index.html', ['.level']], ['learn/animals/index.html', ['#lessons .lesson']], ['families/index.html', ['#install-btn', '#backup-panel']]]) {
      if (path) await page.goto(URL_ + path); else await hub(page);
      await page.locator(sels[0]).first().waitFor();
      await fits(page, [...TOP, ...sels], `sideways: ${path || 'hub'}`);
      await clearOfInsets(page, phone.side, `sideways: ${path || 'hub'}`);
    }
    // turned back upright mid-game
    await page.locator('#install-btn').tap();
    await page.setViewportSize(phone.viewport);
    await insets(cdp, phone.insets);
    await fits(page, [...TOP, '#install-btn', '#backup-panel'], 'upright again');
  });
}
for (const phone of [PHONES[1], PHONES[2], PHONES[3]]) {
  await test('bigger text: the system font at 125%, nothing cut on the main screens', phone, {}, async (page, { cdp }) => {
    await cdp.send('Page.setFontSizes', { fontSizes: { standard: 20 } });
    await hub(page);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), '20px', 'the larger root font applies');
    await fits(page, [...TOP, '#greeting', '.trophy-door', '.shelf-title', '#shelves .game', '#shelves .game *', '.hub-foot .install', '.version'], 'hub');
    await page.locator('#news-all').tap();
    await page.locator('#news-pop:not([hidden])').waitFor();
    await fits(page, ['.news-box', '.news-item', '#news-ok'], 'What\'s new');
    await page.goto(`${URL_}games/potions/index.html`);
    await page.locator('.level[data-level="1"]').tap();
    await page.locator('#answers .bottle').first().waitFor();
    await fits(page, [...TOP, '#hearts', '#question', '.bottle'], 'potions');
    await page.goto(`${URL_}learn/animals/index.html`);
    await page.locator('#lessons .lesson').first().waitFor();
    await fits(page, [...TOP, '#unit-title', '#lessons .lesson', '#album-btn'], 'animals');
    await page.goto(`${URL_}families/index.html`);
    await page.locator('#backup .kit-bk-export, #backup button').first().waitFor();
    await fits(page, [...TOP, '.panel', '.panel h3', '#install-btn', '#backup button'], 'families');
  });
}

// ---------- updates and offline, on a phone ----------
for (const phone of [PHONES[0], PHONES[2]]) {
  await test('updates and offline: a new release reloads the hub once; a game is never reloaded; works offline', phone, { sw: true }, async (page, { ctx }) => {
    bumped = false;
    await hub(page);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10000 });
    assert.deepEqual(await page.evaluate(() => caches.keys().then((k) => k.filter((n) => !n.endsWith('-speech')))), [`${ID}-${VERSION}`]); // the recorded voice has a cache of its own
    await page.locator('#shelves a.game[href="games/potions/index.html"]').last().tap();
    await page.locator('.level[data-level="1"]').tap();
    await page.locator('#answers .bottle').first().waitFor();
    await page.evaluate(() => { window.__same = 1; });
    bumped = true; // a release is out while a child is playing
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await page.waitForFunction((v) => caches.keys().then((k) => k.filter((n) => !n.endsWith('-speech'))).then((k) => k.length === 1 && k[0] === v), `${ID}-${VERSION}-next`, { timeout: 8000, polling: 200 });
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => window.__same), 1, 'the game was not reloaded');
    await page.locator('a.home').tap();
    await page.locator('#shelves .game').first().waitFor({ state: 'attached' });
    bumped = false;
    await ctx.setOffline(true);
    await page.reload();
    await page.locator('#shelves .game').first().waitFor({ state: 'attached' });
    await notIntro(page);
    await page.locator('#shelves a.game[href="learn/animals/index.html"]').last().scrollIntoViewIfNeeded();
    await page.locator('#shelves a.game[href="learn/animals/index.html"]').last().tap();
    await page.locator('#lessons .lesson').first().waitFor();
    await page.goto(`${URL_}families/index.html`);
    await page.locator('#install-btn').waitFor();
    await ctx.setOffline(false);
  });
}

await browser.close();
await server.close();
console.log(`test-phone: ${passed} passed${failed ? `, ${failed} FAILED` : ''}`);
if (failed) process.exit(1);

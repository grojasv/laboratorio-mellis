// The lab in a real browser (Google Chrome through playwright-core): node scripts/test-browser.mjs
// Needs `npm install` once (dev tooling only: the app itself has no dependencies) and Google Chrome.
// A smoke test of what the app does today, not of every game. It covers:
// - the hub: the intro (plays, covers the hub from the first frame, a tap skips it, no replay in the same session,
//   ?intro forces it, never with reduced motion, never on a game page, the tap that skips it opens nothing), the language switch (from the phone, by tap,
//   remembered, also in the games), What's new, the footer, mute, and a card opening its game
// - a few representative pages, not all of them: Laboratori de pocions (a Mellis-rule game: a wrong answer breaks a
//   heart, the 2nd miss on the same question shows the answer), Memory de la Nou (picker and board), Contes en veu alta
//   (the bookshelf), Teatre de titelles (the wardrobe, with the unit files), Aprenem Els animals (a lesson unit),
//   the families guide (with the install help: the browser's prompt, or the steps for an iPhone or another browser)
//   and the trophy room
// - nothing wider than the screen at 360×640, 375×667, 390×844, 412×915, 640×360 and 844×390, light and dark, and with text at
//   130 % on 360×640 and 160 % on 390×844; the main buttons on screen without scrolling in portrait at normal text,
// - the dark theme: dark pages, text that reads, dark ink on the bright parts, the dark theme-color; light stays as it was
//   with the fallback font (Google Fonts are stubbed), which is wider than Fredoka
// - the service worker: the cache named after the version, the first install does not reload, a release in that same
//   first session reloads the hub once (waiting while M.busy(true)) and deletes the old cache, the hub and a game work
//   offline, and a game is never reloaded mid-play
// - kit 1.3: the twins' jingle on a tap (and the line after it), nothing before the first tap or while muted, ordinary taps
//   silent, a game's win with quiet stars; the trophy share card (size, not blank, the twins, the longest texts, light and
//   dark), Save without navigator.share, Share with it, a typed name never saved, and the panel and sheet at the floor
// - El conte desendreçat (Contes en veu alta): from a whole reading aloud to the restored book, with her own voice in the
//   pop-up; tapping and dragging the strips; the Mellis rule in the marking, with other questions after 0 hearts; an old
//   shelf; the story's question that changes without reading again; every screen at every size, language and text size
// Any page error or console error fails the test. Sound is muted and Google Fonts are stubbed, so it runs offline.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { serve, ROOT } from './serve.mjs';

let chromium;
try { ({ chromium } = await import('playwright-core')); } catch { console.error('playwright-core is missing: run `npm install` first'); process.exit(1); }

const ID = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).name;
const VERSION = readFileSync(join(ROOT, 'shared/app.js'), 'utf8').match(/const VERSION = '([^']+)'/)[1];
let bumped = false; // the update test flips this to serve a newer sw.js
const server = await serve({ rewrite: (file, body) => (bumped && file === '/sw.js' ? body.toString().replace(/const CACHE = '([^']+)'/, "const CACHE = '$1-next'") : body) });
const URL_ = server.url;
const browser = await chromium.launch({ channel: 'chrome' });

let passed = 0, failed = 0;
// text: the player's text size in per cent (130 = 130 %): the browser's default font size, as a phone's text-size setting sets it.
async function test(name, { width = 390, height = 844, dark = false, motion = 'no-preference', locale = 'ca-ES', sw = false, userAgent, text = 100 } = {}, fn) {
  if (process.env.ONLY && !name.includes(process.env.ONLY)) return; // ONLY=backup node scripts/test-browser.mjs runs the tests whose name has it
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: dark ? 'dark' : 'light', reducedMotion: motion, locale, hasTouch: true, serviceWorkers: sw ? 'allow' : 'block', ...(userAgent ? { userAgent } : {}) });
  // The hub loads Fredoka from Google Fonts: an empty stylesheet keeps the test offline and quiet.
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  const page = await ctx.newPage();
  if (text !== 100) await (await ctx.newCDPSession(page)).send('Page.setFontSizes', { fontSizes: { standard: Math.round(16 * text / 100), fixed: Math.round(13 * text / 100) } });
  const errors = [];
  // Chrome's own report when it skips a page-to-page view transition (the page still navigates; no app code takes part)
  // is not an app error: emulated phones resize the viewport mid-navigation.
  const browserNote = (t) => /^Transition was (aborted|skipped)/.test(t);
  page.on('pageerror', (e) => { if (!browserNote(e.message)) errors.push(e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !browserNote(m.text())) errors.push(m.text()); });
  // Muted from the start, so the test makes no noise; the first-frame probe records what the first frame would show.
  await page.addInitScript(() => {
    // the recorded voice keeps its clips in a cache of its own (`<id>-speech`), across releases: the app's shell caches are the others
    window.shellCaches = () => caches.keys().then((k) => k.filter((n) => !n.endsWith('-speech')));
    try { if (!sessionStorage.getItem('test.init')) { sessionStorage.setItem('test.init', '1'); localStorage.setItem('mellis.muted', '1'); } } catch (e) { /* ignore */ }
    requestAnimationFrame(() => {
      const top = document.querySelector('.topbar');
      const covered = document.documentElement.classList.contains('kit-intro') || !!document.querySelector('.intro');
      window.__firstFrame = { covered, hubShown: !!top && getComputedStyle(top).visibility !== 'hidden' && !document.querySelector('.intro') };
    });
  });
  try {
    await fn(page, ctx);
    assert.deepEqual(errors, [], 'page errors');
    passed++;
  } catch (e) { failed++; console.error(`✗ ${name} (${width}×${height}${dark ? ' dark' : ''}${text !== 100 ? ` text ${text} %` : ''})\n  ${e.message.split('\n').slice(0, 10).join('\n  ')}`); }
  await ctx.close();
}

// ---------- helpers ----------
const playing = (page) => page.evaluate(() => !!document.querySelector('.intro:not(.out):not(.skip)'));
async function hub(page, url = URL_) { // open the hub and wait until the intro (if any) is over
  await page.goto(url);
  await page.locator('#shelves .game').first().waitFor({ state: 'attached' });
  await page.waitForFunction(() => !document.documentElement.classList.contains('kit-intro') && !document.querySelector('.intro'), null, { timeout: 4000 });
}
// Nothing wider than the screen, nothing that leaves it sideways, and no text cut by its own box.
async function fits(page, selectors, where) {
  const bad = await page.evaluate((sels) => {
    const out = [], W = innerWidth;
    if (document.documentElement.scrollWidth > W + 1) out.push(`page is ${document.documentElement.scrollWidth}px wide, screen ${W}px`);
    for (const sel of sels) {
      const all = document.querySelectorAll(sel);
      if (!all.length) out.push(`${sel} is missing`);
      for (const e of all) {
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height) continue; // hidden at this size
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
// The main action is on screen without scrolling (CLAUDE.md, small phones).
async function onScreen(page, selector, where) {
  const off = await page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => {
    const r = e.getBoundingClientRect();
    return r.width && r.height && (r.top < -1 || r.bottom > innerHeight + 1);
  }).map((e) => `${sel} «${e.textContent.trim().slice(0, 16)}» at ${Math.round(e.getBoundingClientRect().top)}–${Math.round(e.getBoundingClientRect().bottom)} of ${innerHeight}`), selector);
  assert.deepEqual(off, [], `${where}: the main action is off screen`);
}
const TOP = ['.topbar', '#controls .langs button', '#controls .mute'];
// The answer to a sum written as "7 + 5 = ?" (Laboratori de pocions, level 1).
const answerOf = (text) => {
  const [left] = text.replace(/−/g, '-').split('=');
  return Function(`return (${left.replace(/[^\d+\- ]/g, '')})`)();
};

// ---------- every screen we cover, at every test size (the RV Labs floor: 360×640 portrait, 640×360 landscape) ----------
// oneScreen: the main action is on screen without scrolling (portrait, normal text: CONVENTIONS.md § 10).
async function everyScreen(page, oneScreen) {
  await hub(page);
  await fits(page, [...TOP, '.logo', '#mascots', '#greeting', '.trophy-door', '.shelf-title', '#shelves .game', '.hub-foot .install', '.version'], 'hub');
  await page.locator('#news-all').click();
  await page.locator('#news-pop:not([hidden])').waitFor();
  await fits(page, ['.news-box', '.news-item', '#news-ok'], 'What\'s new');
  if (oneScreen) await onScreen(page, '#news-ok', 'What\'s new');
  await page.locator('#news-ok').click();
  assert.ok(await page.locator('#news-pop').isHidden(), 'Entesos! closes What\'s new');

  await page.goto(`${URL_}games/potions/index.html`);
  await fits(page, [...TOP, '#xiruca-levels', '.level'], 'potions: levels');
  await page.locator('.level[data-level="1"]').click();
  await page.locator('#answers .bottle').first().waitFor();
  await fits(page, [...TOP, '#hearts', '#question', '.cauldron', '.bottle'], 'potions: a question');
  if (oneScreen) await onScreen(page, '.bottle', 'potions: the answer bottles');

  await page.goto(`${URL_}games/memory/index.html`);
  await fits(page, [...TOP, '#size-seg', '#players-seg', '.deck'], 'memory: picker');
  await page.locator('.deck').first().click();
  await page.locator('#board > *').first().waitFor();
  await fits(page, [...TOP, '.status', '#board'], 'memory: board');

  await page.goto(`${URL_}games/reading/index.html`);
  await page.locator('#books .book').first().waitFor();
  await fits(page, [...TOP, '.tab', '#books .book'], 'reading: bookshelf');

  await page.goto(`${URL_}games/puppets/index.html`);
  await page.locator('#cards > *').first().waitFor();
  await fits(page, [...TOP, '#pick-label', '#cards'], 'puppets: wardrobe');

  await page.goto(`${URL_}learn/animals/index.html`);
  await page.locator('#lessons .lesson').first().waitFor();
  await fits(page, [...TOP, '#unit-title', '#lessons .lesson', '#album-btn'], 'animals: unit');
  if (oneScreen) await onScreen(page, '#album-btn', 'animals: the album button');

  await page.goto(`${URL_}families/index.html`);
  await fits(page, [...TOP, '.guide .btn', '.panel', '#install-btn'], 'families');
  await page.locator('#install-btn').click();
  await fits(page, [...TOP, '#install-help'], 'families: install help');

  await page.goto(`${URL_}trophies/index.html`);
  await fits(page, [...TOP, '.room-head', '#case'], 'trophies');
}
const SIZES = [[360, 640], [375, 667], [390, 844], [412, 915], [640, 360], [844, 390]];
const SCREENS = 'screens fit: hub, What\'s new, potions, memory, reading, puppets, animals, families, trophies';
for (const [width, height] of SIZES) for (const dark of [false, true]) {
  await test(SCREENS, { width, height, dark }, (page) => everyScreen(page, height > width));
}
await test(`${SCREENS}, text at 130 % on the floor`, { width: 360, height: 640, text: 130 }, (page) => everyScreen(page, false));
await test(`${SCREENS}, text at 160 % on 390×844`, { width: 390, height: 844, text: 160 }, (page) => everyScreen(page, false));

// ---------- the dark theme (follows the phone) ----------
// Text against what is really behind it (the nearest opaque background), as WCAG computes it.
const contrastOf = (page, sel) => page.locator(sel).first().evaluate((el) => {
  const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  let e = el, bg = null;
  // the kit's speech bubble (kit 1.5) paints its fill as the first layer of its background-image
  const fill = (x) => x.classList.contains('kit-bubble') && rgb(getComputedStyle(x).backgroundImage.match(/rgba?\([^)]+\)/)?.[0] || '');
  while (e && !bg) { const c = rgb(getComputedStyle(e).backgroundColor), f = fill(e); if (c.length === 3 || c[3] >= 0.9) bg = c; else if (f && f.length >= 3) bg = f.slice(0, 3); e = e.parentElement; }
  const a = lum(rgb(getComputedStyle(el).color)), b = lum(bg || [255, 255, 255]);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
});
// The page's own colour: the last colour of the body's background (the base gradient under the scene).
const pageIsDark = (page) => page.evaluate(() => { const c = [...getComputedStyle(document.body).backgroundImage.matchAll(/rgba?\(([^)]+)\)/g)].pop()?.[1]; return c ? c.split(',').slice(0, 3).map(Number).reduce((a, v) => a + v, 0) / 3 < 90 : false; });
await test('dark theme: dark pages, light text that reads, the bright parts keep dark ink, the matching theme-color', { dark: true }, async (page) => {
  await hub(page);
  assert.equal(await page.locator('meta[name=theme-color][media="(prefers-color-scheme: dark)"]').count(), 1, 'a dark theme-color');
  assert.ok(await pageIsDark(page), 'the hub sky is dark');
  for (const sel of ['#trophy-label', '#news-banner-label']) assert.equal(await page.locator(sel).evaluate((e) => getComputedStyle(e).color), 'rgb(58, 58, 92)', `${sel}: dark ink on its yellow button`);
  for (const sel of ['#greeting', '.game .tag', '#trophy-count', '.version']) assert.ok(await contrastOf(page, sel) >= 4.5, `${sel} reads in dark (${(await contrastOf(page, sel)).toFixed(2)})`);
  await page.goto(`${URL_}games/potions/index.html`);
  assert.ok(await contrastOf(page, '.level-sub') >= 4.5, 'the level cards\' pills read');
  for (const path of ['games/calendar/', 'games/memory/', 'games/shop/', 'games/cheetah/', 'games/passport/', 'games/reading/', 'games/clock/', 'learn/animals/', 'learn/body/', 'learn/friends/', 'learn/town/', 'families/', 'trophies/']) {
    await page.goto(`${URL_}${path}index.html`);
    assert.ok(await pageIsDark(page), `${path} has a dark background`);
  }
  await page.goto(`${URL_}games/calendar/index.html`);
  await page.locator('.level').first().click();
  await page.locator('#grid button.cell').first().waitFor();
  assert.ok(await contrastOf(page, '#grid button.cell:not(.off)') >= 4.5, 'the calendar days read');
  await page.goto(`${URL_}games/shop/index.html`);
  await page.locator('.level').first().click();
  assert.ok(await contrastOf(page, '#price') >= 4.5, 'the price on its yellow tag keeps dark ink');
});
await test('light theme stays as it was', {}, async (page) => {
  await hub(page);
  assert.ok(!(await pageIsDark(page)), 'the hub sky is light');
  assert.match(await page.locator('#greeting').evaluate((e) => getComputedStyle(e).backgroundImage), /^linear-gradient\(rgb\(255, 255, 255\)/, 'the twins\' bubble is white');
});

// ---------- the intro ----------
await test('intro: covers the hub from the first frame, a tap skips it, no replay, ?intro forces it, the hub works after', {}, async (page) => {
  await page.goto(URL_);
  await page.locator('.intro').waitFor();
  assert.ok(await playing(page), 'the intro plays when the app opens');
  const first = await page.evaluate(() => window.__firstFrame);
  assert.ok(first.covered && !first.hubShown, `the first frame hides the hub (${JSON.stringify(first)})`);
  await page.mouse.click(20, 500); // a tap anywhere
  assert.ok(!(await playing(page)), 'a tap skips the intro');
  await page.locator('.intro').waitFor({ state: 'detached', timeout: 1000 });
  await page.reload();
  await page.locator('#shelves .game').first().waitFor();
  assert.ok(!(await page.locator('.intro').count()), 'a reload in the same session does not replay it');
  await page.goto(`${URL_}?intro`);
  await page.locator('.intro').waitFor();
  assert.ok(await playing(page), '?intro forces the intro');
  await page.locator('.intro').waitFor({ state: 'detached', timeout: 3500 }); // it ends by itself, in about 2 s
  await page.locator('.game[href="games/potions/index.html"]').first().click(); // nothing left on top of the hub
  await page.waitForURL(/games\/potions\/index\.html$/);
});
await test('intro: never on a game page, even the first one opened', {}, async (page) => {
  await page.goto(`${URL_}games/potions/index.html`);
  await page.locator('.level').first().waitFor();
  assert.equal(await page.locator('.intro').count(), 0, 'no intro outside the hub');
  assert.ok(!(await page.evaluate(() => document.documentElement.classList.contains('kit-intro'))));
});
await test('reduced motion: no intro, not even with ?intro (the RV Labs rule: reduce motion wins)', { motion: 'reduce' }, async (page) => {
  await page.goto(URL_);
  await page.locator('#shelves .game').first().waitFor();
  assert.ok(!(await page.locator('.intro').count()) && !(await page.evaluate(() => document.documentElement.classList.contains('kit-intro'))), 'no intro with reduced motion');
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(`${URL_}?intro`);
  await page.locator('#shelves .game').first().waitFor();
  await page.waitForTimeout(300);
  assert.ok(!(await page.locator('.intro').count()), '?intro does not override reduce motion');
});
await test('intro: the tap that skips it never opens the game under it (touch)', { width: 390, height: 844 }, async (page, ctx) => {
  await page.goto(`${URL_}?intro`);
  await page.locator('.intro').waitFor();
  await page.waitForTimeout(400);
  // a tap where a game card is, under the intro, held a little (the layer is gone before the finger lifts)
  const box = await page.locator('#shelves .game').first().boundingBox();
  const x = box.x + box.width / 2, y = Math.min(box.y + box.height / 2, 800);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await page.waitForTimeout(250);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.locator('.intro').waitFor({ state: 'detached', timeout: 1500 });
  await page.waitForTimeout(400);
  assert.ok(!/games\//.test(page.url()), `still on the hub (${page.url()})`);
});

// ---------- languages ----------
await test('languages: English when the phone speaks none of the three (kit 1.5), CA by tap, remembered, also in the games', { locale: 'fr-FR' }, async (page) => {
  await hub(page);
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en', 'English when the phone speaks none of the three');
  assert.equal((await page.locator('#trophy-label').innerText()).trim(), 'Trophy room');
  await page.locator('#controls .langs [data-lang=ca]').click();
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'ca');
  assert.equal((await page.locator('#trophy-label').innerText()).trim(), 'Sala de trofeus');
  await page.locator('#controls .langs [data-lang=en]').click();
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
  assert.equal(await page.locator('#controls .langs [data-lang=en]').getAttribute('aria-pressed'), 'true', 'the EN flag is marked');
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.lang')), 'en', 'saved');
  await page.reload();
  await page.locator('#shelves .game').first().waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en', 'the choice is remembered');
  await page.goto(`${URL_}games/potions/index.html`);
  assert.equal((await page.locator('#title').innerText()).trim(), 'Potion Lab', 'the games follow the choice');
  await page.locator('#controls .langs [data-lang=es]').click();
  assert.equal((await page.locator('#title').innerText()).trim(), 'Laboratorio de pociones');
});
await test('languages: Spanish from a Spanish phone', { locale: 'es-ES' }, async (page) => {
  await hub(page);
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'es');
  assert.equal((await page.locator('#trophy-label').innerText()).trim(), 'Sala de trofeos');
});

// ---------- the hub ----------
await test('hub: footer, mute, a card opens its game, back home without the intro', {}, async (page) => {
  await hub(page);
  assert.equal((await page.locator('.version .kit-ver-name').innerText()).trim(), `v${VERSION}`, 'the footer shows the version');
  assert.equal(await page.locator('.version a.kit-lab').getAttribute('href'), 'https://rvlabs.app/');
  assert.equal((await page.locator('#controls .mute').innerText()).trim(), '🔇', 'muted for the test');
  await page.locator('#controls .mute').click();
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.muted')), '0', 'one tap unmutes, saved');
  await page.locator('#controls .mute').click();
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.muted')), '1');
  const cards = await page.locator('#shelves .game').count();
  const games = (await page.evaluate(() => [...window.MELLIS_GAMES, ...window.MELLIS_LEARN].length));
  assert.ok(cards >= games, `every game and lesson has a card (${cards} cards, ${games} games)`);
  await page.locator('#shelves .game[href="games/potions/index.html"]').first().click();
  await page.waitForURL(/games\/potions\/index\.html$/);
  await page.locator('.level').first().waitFor();
  await page.locator('a.home').click();
  await page.locator('#shelves .game').first().waitFor();
  assert.equal(await page.locator('.intro').count(), 0, 'coming back to the hub does not replay the intro');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.played'))), ['potions'], 'the game counts as played');
});

// ---------- install help, on the families page (for the parents, out of the children's way) ----------
await test('install help: where the browser cannot prompt, the button shows the steps for this phone, in every language', {}, async (page) => {
  await page.goto(`${URL_}families/index.html`);
  assert.ok(await page.locator('#install-panel').isVisible(), 'the install section is there');
  assert.ok(await page.locator('#install-help').isHidden());
  await page.locator('#install-btn').click(); // no install prompt in a test browser: the help shows instead
  assert.ok(await page.locator('#install-help').isVisible(), 'the steps show when the browser cannot prompt');
  assert.match(await page.locator('#install-help').innerText(), /menú del navegador \(⋮\)/, 'the browser-menu steps, in Catalan');
  await page.locator('#controls .langs [data-lang=es]').click();
  assert.match(await page.locator('#install-help').innerText(), /Abrid el menú del navegador/);
  await page.locator('#controls .langs [data-lang=en]').click();
  assert.match(await page.locator('#install-help').innerText(), /Open the browser menu/);
  assert.equal((await page.locator('#install-label').innerText()).trim(), 'Install the lab');
  await page.locator('#install-btn').click();
  assert.ok(await page.locator('#install-help').isHidden(), 'a second tap hides it');
});
await test('install help: the iPhone steps on an iPhone', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' }, async (page) => {
  await page.goto(`${URL_}families/index.html`);
  await page.locator('#install-btn').click();
  assert.match(await page.locator('#install-help').innerText(), /iPhone o l'iPad: tocau Comparteix/);
  await page.locator('#controls .langs [data-lang=en]').click();
  assert.match(await page.locator('#install-help').innerText(), /Add to Home Screen/);
});

// ---------- seasonal costumes and secrets (Kit.season, Kit.secrets) ----------
await test('costumes: each twin wears her own Santa hat in December, none with ?season=none, a hat never takes a tap', { width: 360, height: 640 }, async (page) => {
  await hub(page, `${URL_}?season=christmas`);
  assert.equal(await page.locator('#mascots .kid:not(.kid-b) .kit-costume-christmas').count(), 1, 'the first twin');
  assert.equal(await page.locator('#mascots .kid-b .kit-costume-christmas').count(), 1, 'the second twin');
  for (const sel of ['#controls .langs [data-lang=ca]', '#controls .mute', '#greeting']) {
    const ok = await page.locator(sel).evaluate((el) => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.left + r.width / 2, r.bottom - 4)); });
    assert.ok(ok, `${sel} still takes its tap`);
  }
  await page.goto(`${URL_}games/reading/index.html?season=halloween`);
  await page.locator('#twins .kit-costume-halloween').first().waitFor({ state: 'attached' });
  assert.equal(await page.locator('#twins .kit-costume').count(), 2, 'the twins in a game are dressed too');
  await hub(page, `${URL_}?season=none`);
  assert.equal(await page.locator('.kit-costume').count(), 0);
});
await test('costumes: the Sant Jordi rose is tucked by each twin\'s outer ear, clear of her goggles, in every pose', { width: 360, height: 640 }, async (page) => {
  await hub(page, `${URL_}?season=santjordi`);
  for (const pose of ['wave', 'cheer', 'oops']) {
    await page.evaluate((p) => { const d = document.createElement('div'); d.id = `rose-${p}`; d.style.cssText = 'position:fixed;inset:20px auto auto 20px;width:320px;z-index:99999;background:#fff'; d.innerHTML = Mellis.mascotsSVG(p); document.body.append(d); }, pose);
    await page.locator(`#rose-${pose} .kit-costume-santjordi`).nth(1).waitFor({ state: 'attached' });
    const kids = await page.locator(`#rose-${pose} .kid`).evaluateAll((all) => all.map((kid) => {
      const box = (el) => el.getBoundingClientRect();
      const rose = box(kid.querySelector('.kit-costume-santjordi'));
      const head = box(kid.querySelector('circle[r="38"]'));
      // Points on each lens and just outside its outline: none of them may land on the rose.
      const touched = [...kid.querySelectorAll('circle[r="11"]')].some((lens) => {
        const g = box(lens), cx = (g.left + g.right) / 2, cy = (g.top + g.bottom) / 2, rr = g.width / 2 + 2;
        return [[0, 0], ...Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8), Math.sin(i * Math.PI / 8)])]
          .some(([dx, dy]) => document.elementFromPoint(cx + dx * rr, cy + dy * rr)?.closest('.kit-costume-santjordi'));
      });
      return { b: kid.classList.contains('kid-b'), rose, head, touched };
    }));
    for (const { b, rose, head, touched } of kids) {
      const who = `${pose}, ${b ? 'second' : 'first'} twin`;
      const mid = (rose.left + rose.right) / 2, centre = (head.left + head.right) / 2, r = head.width / 2;
      assert.ok(b ? mid > centre + r * 0.7 : mid < centre - r * 0.7, `${who}: the rose is on her outer side (${Math.round(mid)} vs head ${Math.round(centre)})`);
      assert.ok(!touched, `${who}: the rose touches her goggles`);
      assert.ok(rose.top > head.top, `${who}: the rose sits by the ear, not on top of the head`);
    }
    await page.evaluate((p) => document.getElementById(`rose-${p}`).remove(), pose);
  }
});
await test('secrets: five quick taps on the twins (each tap still makes a face), the party, never in a game', {}, async (page) => {
  await hub(page);
  const kid = page.locator('#mascots .kid-b');
  for (let i = 0; i < 4; i++) await kid.click({ force: true });
  assert.ok(await kid.getAttribute('data-expr'), 'a tap still makes a face');
  await kid.click({ force: true });
  await page.waitForFunction(() => /secret|Abracadabra/.test(document.getElementById('greeting').textContent), null, { timeout: 2000 }).catch(() => {});
  const said = (await page.locator('#greeting').innerText()).trim();
  assert.ok(['botó secret', 'Abracadabra', 'científiques secretes'].some((w) => said.includes(w)), `a secret line (${said})`);
  for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']) await page.keyboard.press(k);
  await page.locator('.kit-party img').first().waitFor({ state: 'attached' });
  assert.equal(await page.locator('.kit-party').evaluate((e) => getComputedStyle(e).pointerEvents), 'none', 'the party never takes a tap');
  await page.locator('.kit-party').waitFor({ state: 'detached', timeout: 8000 });
  // a long press on the version, for phones
  await page.locator('.kit-ver-name').scrollIntoViewIfNeeded();
  const v = await page.locator('.kit-ver-name').boundingBox();
  await page.mouse.move(v.x + v.width / 2, v.y + v.height / 2); await page.mouse.down(); await page.waitForTimeout(900); await page.mouse.up();
  await page.locator('.kit-party').waitFor({ state: 'attached' });
  // a game page is busy the whole time it is open: no party there
  await page.goto(`${URL_}games/potions/index.html`);
  await page.locator('.level').first().waitFor();
  for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']) await page.keyboard.press(k);
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.kit-party').count(), 0, 'no party in a game');
});

// ---------- kit 1.3: the twins' jingle and the shared moments (kit/sound.js through Mellis.moment) ----------
// Counts what Web Audio is asked to make, what the phone is asked to vibrate, and when the phone's voice is asked to speak
// (a stub that says each line at once). The tests run muted; these switch the sound on before the page loads.
const audioProbe = () => {
  window.__osc = 0; window.__vib = []; window.__said = [];
  const A = window.AudioContext;
  if (A) { const make = A.prototype.createOscillator; A.prototype.createOscillator = function () { window.__osc++; return make.call(this); }; }
  Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value(p) { window.__vib.push(p); return true; } });
  if (window.speechSynthesis) {
    speechSynthesis.getVoices = () => []; // no voices, as on GitHub's runner: every line goes to speak()
    speechSynthesis.speak = (u) => { if (u.text && u.text.trim()) window.__said.push([u.text, performance.now()]); setTimeout(() => u.onend && u.onend(), 30); };
    speechSynthesis.cancel = () => {};
  }
};
const soundOn = () => { try { localStorage.setItem('mellis.muted', '0'); } catch (e) { /* ignore */ } };
const probe = (page) => page.evaluate(() => ({ osc: window.__osc, kitVib: window.__vib.filter(Array.isArray).length, last: window.__vib.filter(Array.isArray).pop() || null }));
await test('sound: nothing before the first tap; a tap on the twins plays their jingle and vibrates, the line waits for it; ordinary taps stay silent', {}, async (page) => {
  await page.addInitScript(audioProbe);
  await page.addInitScript(soundOn);
  await hub(page);
  assert.equal(await page.evaluate(() => Kit.sound.play('success')), 0, 'no sound before a gesture');
  assert.equal((await probe(page)).osc, 0);
  const t0 = await page.evaluate(() => performance.now());
  await page.locator('#mascots .kid-b').click({ force: true });
  await page.waitForFunction(() => window.__osc > 0, null, { timeout: 2000 });
  const after = await probe(page);
  assert.ok(after.osc >= 10, `the jingle scheduled its notes (${after.osc} oscillators)`);
  assert.ok(after.last && after.last.length >= 5 && after.last.every((x) => x > 0), `vibrated with the jingle's pattern (${JSON.stringify(after.last)})`);
  assert.ok(await page.evaluate(() => Kit.sound.unlocked && Kit.sound.left() > 600), 'the jingle rings for about a second');
  await page.waitForFunction(() => window.__said.length > 0, null, { timeout: 3000 });
  const [line, at] = await page.evaluate(() => window.__said[0]);
  assert.ok(at - t0 > 800, `the reaction line waited for the jingle (${Math.round(at - t0)} ms): «${line}»`);
  assert.ok((await page.evaluate(() => document.getElementById('greeting').textContent)).startsWith(line.trim()), `it is the line in the bubble («${line}»)`);
  // ordinary taps: a language, the news button and its close button, What's new aside (a soft ding when it opens)
  await page.waitForTimeout(1300);
  let before = (await probe(page)).osc;
  await page.locator('#controls .langs [data-lang=es]').click();
  await page.locator('#controls .langs [data-lang=ca]').click();
  assert.equal((await probe(page)).osc, before, 'a language tap makes no sound');
  await page.locator('#news-all').click();
  await page.locator('#news-pop:not([hidden])').waitFor();
  assert.ok((await probe(page)).osc > before, 'What\'s new opens with a soft ding');
  before = (await probe(page)).osc;
  await page.locator('#news-ok').click();
  assert.equal((await probe(page)).osc, before, 'closing it makes no sound');
});
await test('sound: muted means silent and still (the jingle too); the sound coming back is a soft ding', {}, async (page) => {
  await page.addInitScript(audioProbe);
  await hub(page); // muted, as every test starts
  await page.locator('#mascots .kid').first().click({ force: true });
  await page.waitForTimeout(300);
  assert.deepEqual(await probe(page), { osc: 0, kitVib: 0, last: null }, 'muted: no jingle, no vibration');
  assert.equal(await page.evaluate(() => Kit.sound.play('win')), 0);
  await page.locator('#controls .mute').click(); // sound on
  await page.waitForFunction(() => window.__osc > 0, null, { timeout: 2000 });
  await page.locator('#controls .mute').click(); // muted again: what rings stops
  assert.equal(await page.evaluate(() => Kit.sound.left()), 0, 'muting cuts the sound');
});
await test('sound: a finished game is the kit\'s win (it ends on the jingle), the stars drop quietly, and the win line waits for it', {}, async (page) => {
  await page.addInitScript(audioProbe);
  await page.addInitScript(soundOn);
  await page.goto(`${URL_}games/potions/index.html`);
  await page.locator('.level').first().waitFor();
  await page.keyboard.press('Shift'); // a first gesture
  const r = await page.evaluate(async () => {
    const o0 = window.__osc;
    Mellis.starsHTML(3);
    const stars = window.__osc - o0;
    Mellis.speak('Una frase llarga que encara sona', 'ca');
    Mellis.sounds.win();
    const left = Kit.sound.left(), o1 = window.__osc;
    const t0 = performance.now();
    Mellis.speak('Molt bé!', 'ca');
    await new Promise((res) => setTimeout(res, 2600));
    const said = window.__said.filter(([t]) => t === 'Molt bé!').map(([, at]) => Math.round(at - t0));
    return { stars, left, win: o1 - o0, said };
  });
  assert.equal(r.stars, 0, 'the stars make no sound of their own');
  assert.ok(r.win >= 20 && r.left > 1500, `the win fanfare and the jingle (${r.win} oscillators, ${r.left} ms)`);
  assert.equal(r.said.length, 1);
  assert.ok(r.said[0] > r.left - 150, `the line came after the win (${r.said[0]} ms, the win lasts ${r.left} ms)`);
});

// ---------- kit 1.3: share a trophy (kit/share.js), from the families page (the trophy room links to it) ----------
// A collection in every game, the longest names possible.
const WON = {
  'mellis.memory.pantry': JSON.stringify(Object.fromEntries(['classic', 'sums', 'friends', 'doubles', 'clock', 'money', 'english', 'mix'].flatMap((d) => [0, 1, 2, 3, 4].map((i) => [`${d}-${i}`, 2])))),
  'mellis.memory.calendar': '{"0-0":2,"1-1":1}', 'mellis.potions.creatures': '["🐸","🦄"]', 'mellis.potions.gold': '["🦄"]',
  'mellis.shop.items': '{"🍎":2}', 'mellis.monsters.album': '[{"g":true}]', 'mellis.detective.solved': '12', 'mellis.detective.gold': '1',
  'mellis.clock.album': '{"a":2}', 'mellis.cheetah': '{"stars":21,"gold":true}', 'mellis.reading.done': '["a"]', 'mellis.reading.gold': '["a"]',
  'mellis.puppets': '[{"name":"Lola","stickers":2,"units":{"u1":3}}]', 'mellis.passport.books': '[{"emoji":"📗"}]', 'mellis.crafts.board': '[{"img":"x"}]',
  'mellis.animals.cards': '{"a":1}', 'mellis.body.stickers': '{"a":1}', 'mellis.town.learned': '{"places":{"a":1},"jobs":{"b":1}}', 'mellis.friends.stickers': '{"a":1}',
};
const seed = (page, data) => page.evaluate((d) => { for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v); }, data);
// A card read back from its PNG: size, colours, whether the twins' box holds a drawing, every line inside the card.
const readCard = (page, id, name) => page.evaluate(async ([id, name]) => {
  const spec = Mellis.trophyCard(id, name);
  const c = await Kit.share.card(spec);
  const bmp = await createImageBitmap(c.blob);
  const cv = Object.assign(document.createElement('canvas'), { width: bmp.width, height: bmp.height });
  const g = cv.getContext('2d'); g.drawImage(bmp, 0, 0);
  const px = (x, y) => Array.from(g.getImageData(x, y, 1, 1).data.slice(0, 3)).join();
  const colours = new Set();
  for (let y = 5; y < bmp.height; y += 37) for (let x = 5; x < bmp.width; x += 37) colours.add(px(x, y));
  let inked = 0, total = 0;
  const m = c.layout.mascot;
  if (m) { const bg = px(3, Math.round(m.y + m.h / 2)); for (let y = m.y; y < m.y + m.h; y += 9) for (let x = m.x; x < m.x + m.w; x += 9) { total++; if (px(x, y) !== bg) inked++; } }
  const gm = c.canvas.getContext('2d'), out = [];
  for (const b of c.layout.blocks) for (const l of b.lines) {
    gm.font = `${b.weight} ${b.size.toFixed(1)}px ${getComputedStyle(document.body).fontFamily}`;
    const w = gm.measureText(l.text).width;
    if (w > c.layout.inner + 1 || l.y + b.size / 2 > c.layout.band.y) out.push(`${b.kind} «${l.text}» ${Math.round(w)} > ${c.layout.inner}`);
  }
  const words = [spec.title, spec.value, spec.label, ...spec.lines].join(' ').replace(/\s+/g, '');
  return { type: c.blob.type, w: bmp.width, h: bmp.height, colours: colours.size, mascot: m ? inked / total : 0, cut: out, fits: c.layout.fits,
    all: c.layout.blocks.flatMap((b) => b.lines.map((l) => l.text)).join('').replace(/\s+/g, '') === words, text: c.text, file: c.name };
}, [id, name]);
for (const dark of [false, true]) await test('share: a trophy card is a PNG of the size, not blank, with the twins; the longest trophy, game and name in every language still fit', { dark }, async (page) => {
  await page.goto(`${URL_}families/index.html`);
  await seed(page, WON);
  for (const lang of ['ca', 'es', 'en']) {
    await page.evaluate((l) => localStorage.setItem('mellis.lang', l), lang);
    await page.reload();
    await page.locator('#trophy-pick option').first().waitFor({ state: 'attached' });
    // the trophy whose card says the most in this language
    const id = await page.evaluate(() => [...document.querySelectorAll('#trophy-pick option')].map((o) => o.value)
      .map((id) => { const s = Mellis.trophyCard(id, 'Maria Antònia Ferrer Gil'); return [id, [s.title, s.label, ...s.lines].join(' ').length]; })
      .sort((a, b) => b[1] - a[1])[0][0]);
    const r = await readCard(page, id, 'Maria Antònia Ferrer Gil');
    assert.equal(r.type, 'image/png');
    assert.deepEqual([r.w, r.h], [1080, 1350], 'portrait');
    assert.ok(r.colours >= 6, `not blank (${r.colours} colours)`);
    assert.ok(r.mascot > 0.1, `the twins are drawn (${Math.round(r.mascot * 100)} % of their box)`);
    assert.ok(r.fits, `${lang} ${id}: it fits`);
    assert.deepEqual(r.cut, [], `${lang} ${id}: nothing cut`);
    assert.ok(r.all, `${lang} ${id}: every word is on the card`);
    assert.match(r.text, /Maria Antònia Ferrer Gil/, 'a typed name goes on the card');
    assert.equal(r.file, `laboratorio-mellis-${id}.png`);
  }
  const plain = await readCard(page, 'memory', '   ');
  assert.equal(plain.text.split('\n')[0], 'Look at this trophy!', 'no name typed: no name on the card');
  assert.match(plain.text, /^Look at this trophy!\nNou's pantry: 40\/40\n🐿️ Nou's Memory\nCollection complete! 🏆\n🥇 40 golden prizes\nPlay it too on Laboratorio Mellis: https:\/\/mellis\.rvlabs\.app\/$/);
});
await test('share: with no navigator.share (GitHub\'s Linux Chrome) Save downloads the card and copies the text; the name is never kept', {}, async (page) => {
  await page.addInitScript(() => {
    delete Navigator.prototype.share; delete Navigator.prototype.canShare;
    window.__copied = [];
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (s) => { window.__copied.push(s); } } });
  });
  await page.goto(`${URL_}trophies/index.html`);
  assert.ok(await page.locator('#room-share').isHidden(), 'nothing won yet: no share link in the trophy room');
  await seed(page, WON);
  await page.reload();
  await page.locator('#room-share a').click(); // the trophy room sends the grown-ups to the families page
  await page.waitForURL(/families\/index\.html#trophy-share$/);
  await page.locator('#trophy-pick').selectOption('detective');
  await page.locator('#trophy-name').fill('Júlia');
  const before = await page.evaluate(() => Object.keys(localStorage).sort().join());
  await page.locator('#trophy-btn').click();
  await page.locator('.kit-sh-img').waitFor();
  assert.equal(await page.locator('.kit-sh-share').count(), 0, 'no Share button where the browser cannot share');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.kit-sh-save').click()]);
  assert.equal(dl.suggestedFilename(), 'laboratorio-mellis-detective.png');
  const buf = readFileSync(await dl.path());
  assert.deepEqual([buf.readUInt32BE(16), buf.readUInt32BE(20)], [1080, 1350], 'the downloaded PNG');
  await page.locator('.kit-sh-msg:not([hidden])').waitFor();
  const copied = await page.evaluate(() => window.__copied);
  assert.equal(copied.length, 1);
  assert.match(copied[0], /^Mira quin trofeu ha guanyat Júlia!\nLladres atrapats: 10\/10\n\S+ Agència de detectives/);
  assert.equal(await page.evaluate(() => Object.keys(localStorage).sort().join()), before, 'the name is not saved anywhere');
  assert.ok(!(await page.evaluate(() => JSON.stringify(localStorage))).includes('Júlia'));
});
await test('share: where the phone can share files, Share sends one PNG through navigator.share', {}, async (page) => {
  await page.addInitScript(() => {
    window.__shared = [];
    Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: (d) => !!(d && d.files && d.files.length) });
    Object.defineProperty(Navigator.prototype, 'share', { configurable: true, value: async (d) => { window.__shared.push({ files: (d.files || []).map((f) => [f.name, f.type, f.size]), text: d.text }); } });
  });
  await page.goto(`${URL_}families/index.html`);
  await seed(page, WON);
  await page.reload();
  await page.locator('#trophy-btn').click();
  await page.locator('.kit-sh-share:not([disabled])').click();
  await page.waitForFunction(() => window.__shared.length === 1, null, { timeout: 3000 });
  const [s] = await page.evaluate(() => window.__shared);
  assert.equal(s.files.length, 1);
  assert.deepEqual(s.files[0].slice(0, 2), ['laboratorio-mellis-memory.png', 'image/png']);
  assert.ok(s.files[0][2] > 20000, 'a real image');
  assert.match(s.text, /^Mira quin trofeu!\n/, 'no name typed: none on the card');
});
for (const [width, height, text] of [[360, 640, 100], [360, 640, 130], [390, 844, 160], [640, 360, 100]]) for (const dark of [false, true]) {
  await test('share: the trophy panel, the trophy room\'s link and the preview sheet fit', { width, height, dark, text }, async (page) => {
    await page.goto(`${URL_}trophies/index.html`);
    await seed(page, WON);
    await page.reload();
    await fits(page, [...TOP, '#room-share a'], 'trophy room with its share link');
    await page.goto(`${URL_}families/index.html#trophy-share`);
    await page.locator('#trophy-pick option').first().waitFor({ state: 'attached' });
    await fits(page, ['#trophy-share', '#trophy-pick', '#trophy-name', '#trophy-btn'], 'the trophy panel');
    await page.locator('#trophy-btn').click();
    await page.locator('.kit-sh-img').waitFor();
    await page.locator('.kit-sh-img').evaluate((img) => img.decode());
    await fits(page, ['.kit-sheet', '.kit-sh-hint', '.kit-sh-img', '.kit-sh-save'], 'share sheet');
  });
}

// ---------- backup and restore (Kit.backup, on the families page) ----------
// Realistic data: settings saved as plain strings, progress and collections as JSON, a photo on the craft board.
const PHOTO = `data:image/jpeg;base64,${'/9j/4AAQSkZJRgABAQ'.repeat(40)}`;
const SAVED = {
  'mellis.lang': 'es', 'mellis.muted': '1', 'mellis.music': '0',
  'mellis.played': '["potions","memory","cheetah","puppets"]', 'mellis.recent': '["puppets","cheetah","memory","potions"]',
  'mellis.news.seen': '41', 'mellis.news.base': '38',
  'mellis.memory.pantry': '{"classic-0":2,"classic-1":1,"sums-3":1}', 'mellis.memory.opts': '{"size":12,"players":1}',
  'mellis.potions.creatures': '["🐸","🦄","🐙"]', 'mellis.potions.gold': '["🦄"]',
  'mellis.detective.solved': '3', 'mellis.detective.gold': '1',
  'mellis.cheetah': '{"stars":11,"gold":true}',
  'mellis.puppets': '[{"name":"Lola","color":"pink","stickers":4,"units":{"u1":3}}]',
  'mellis.crafts.board': JSON.stringify([{ img: PHOTO, at: '2026-12-01' }]),
};
const snapshot = (page) => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('mellis.') && k !== 'mellis.backupAt').sort().map((k) => [k, localStorage.getItem(k)])));
// Ràdio Mellis shows live in IndexedDB ('mellis-radio' → 'shows'), the audio as Blobs: put one there, or read them back.
const radioDo = (page, put) => page.evaluate((put) => new Promise((res, rej) => {
  const r = indexedDB.open('mellis-radio', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('shows', { keyPath: 'id' });
  r.onerror = () => rej(r.error);
  r.onsuccess = () => {
    const d = r.result, tx = d.transaction('shows', 'readwrite'), st = tx.objectStore('shows');
    if (put === 'clear') st.clear();
    else if (put === 'oversize') st.put({
      id: 'large', date: '2026-12-02', storyId: 'premiere', lang: 'ca', readers: ['m1'], parts: { 0: 'm1' },
      premiere: { reels: [0, 0, 0], authors: [{ id: 'm1', name: '', e: '👧' }] },
      cover: new Blob([new Uint8Array(20 * 1024 * 1024)], { type: 'image/jpeg' }), takes: [new Blob(['audio'])],
    });
    else if (put) st.put({ id: 's1', date: '2026-12-01T10:00:00.000Z', storyId: 'wolf', lang: 'ca', readers: ['m1'], parts: { a: 'm1' }, takes: [new Blob([new Uint8Array([1, 2, 3, 250, 0, 7])], { type: 'audio/webm' }), null] });
    const all = st.getAll();
    tx.oncomplete = async () => { d.close(); res(await Promise.all(all.result.map(async (sh) => ({ id: sh.id, takes: await Promise.all(sh.takes.map(async (b) => (b ? [b.type, ...new Uint8Array(await b.arrayBuffer())] : null))) })))); };
    tx.onerror = () => rej(tx.error);
  };
}), put);
await test('backup: export, wipe, import: every key and the Ràdio Mellis shows come back as they were; another app\'s file is refused', { locale: 'es-ES' }, async (page) => {
  await page.goto(`${URL_}families/index.html`);
  await page.evaluate((saved) => { localStorage.clear(); for (const [k, v] of Object.entries(saved)) localStorage.setItem(k, v); }, SAVED);
  await radioDo(page, 'clear'); await radioDo(page, true);
  await page.reload();
  const before = await snapshot(page);
  assert.deepEqual(before, Object.fromEntries(Object.entries(SAVED).sort()), 'the data is in place');
  assert.match(await page.locator('#backup-panel').innerText(), /Aún no habéis guardado ninguna copia/, 'the families\' words, in Spanish');
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.kit-bk-export').click()]);
  assert.match(download.suggestedFilename(), /^laboratorio-mellis-\d{4}-\d{2}-\d{2}\.json$/);
  const file = JSON.parse(readFileSync(await download.path(), 'utf8'));
  assert.equal(file.app, 'laboratorio-mellis'); assert.equal(file.prefix, 'mellis'); assert.equal(file.version, VERSION);
  assert.equal(file.raw?.lang, 'es', 'a plain-string value travels as it is');
  assert.deepEqual(file.data.played, ['potions', 'memory', 'cheetah', 'puppets']);
  assert.equal(file.data['crafts.board'][0].img, PHOTO, 'the photo is in the file');
  assert.equal(file.extra?.radio?.length, 1, 'the Ràdio Mellis show is in the file');
  await page.locator('#backup-msg:not([hidden])').waitFor();
  assert.match(await page.locator('.kit-bk-last').innerText(), /Última copia/, 'it says when the last copy was made');
  // a new phone: nothing saved
  await page.evaluate(() => localStorage.clear());
  await radioDo(page, 'clear');
  await page.reload();
  assert.deepEqual(await snapshot(page), {}, 'wiped');
  // another app's backup is refused, and says whose it is
  await page.locator('.kit-bk-import input').setInputFiles({ name: 'gym.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ rvlabs: 'backup', app: 'gym-coach', data: { log: [] } })) });
  await page.locator('.kit-bk-msg', { hasText: 'gym-coach' }).waitFor({ timeout: 3000 }); // the file is read in the background: wait for the message
  await page.locator('.kit-bk-import input').setInputFiles(await download.path());
  const facts = await page.locator('.kit-bk-facts').innerText();
  assert.match(facts, /Juegos jugados: 4/, facts);
  assert.match(facts, /Premios en la sala de trofeos: [1-9]\d*/, facts);
  assert.match(facts, /Emisiones de la Radio Mellis: 1/, facts);
  const reloaded = page.waitForEvent('load');
  await page.locator('.kit-bk-yes').click();
  await reloaded;
  assert.deepEqual(await snapshot(page), before, 'every key is back, byte for byte');
  assert.deepEqual(await radioDo(page), [{ id: 's1', takes: [['audio/webm', 1, 2, 3, 250, 0, 7], null] }], 'the Ràdio Mellis show is back, byte for byte');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'es', 'the language came back too');
  await page.goto(URL_);
  await page.locator('#shelves .game').first().waitFor();
  assert.ok(+(await page.locator('#trophy-count').innerText()) > 0, 'the trophy room has the prizes again');
});
await test('backup: an older file of the app (without raw or recordings) imports too; cancel changes nothing', {}, async (page) => {
  await page.goto(`${URL_}families/index.html`);
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('mellis.played', '["clock"]'); });
  await radioDo(page, 'clear'); await radioDo(page, true);
  await page.reload();
  const old = { app: 'laboratorio-mellis', version: '1.40.0', at: '2026-11-30T10:00:00Z', data: { played: ['memory'], 'potions.creatures': ['🐸'] } };
  await page.locator('.kit-bk-import input').setInputFiles({ name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(old)) });
  await page.locator('.kit-bk-no').click();
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.played')), '["clock"]', 'cancel keeps the data');
  await page.locator('.kit-bk-import input').setInputFiles({ name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(old)) });
  const reloaded = page.waitForEvent('load');
  await page.locator('.kit-bk-yes').click();
  await reloaded;
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.played')), '["memory"]');
  assert.equal((await radioDo(page)).length, 1, 'a file with no recordings leaves the shows on the device alone');
});

// ---------- Ràdio Mellis: paper stories in the same studio as the family plays ----------
await test('radio: a cover and its takes count together towards the 20 MB backup limit', {}, async page => {
  await page.addInitScript(() => { delete Navigator.prototype.canShare; });
  await page.goto(`${URL_}families/index.html`);
  await radioDo(page, true);
  await radioDo(page, 'oversize');
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('.kit-bk-export').click()]);
  const { radio, left } = JSON.parse(readFileSync(await file.path(), 'utf8')).extra;
  assert.equal(left, 1);
  assert.deepEqual(radio.map(s => s.id), ['s1'], 'skip the whole oversize show, still include the smaller play');
});

// She is learning to write these words: none may break over two lines, above all «revisa-la».
async function wholeWords(page, where) {
  const split = await page.evaluate(() => {
    const out = [], walk = document.createTreeWalker(document.querySelector('main:not([hidden])'), NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const node = walk.currentNode;
      if (!node.parentElement.checkVisibility({ visibilityProperty: true })) continue;
      for (const m of node.data.matchAll(/[\p{L}·’'\u2060-]{2,}/gu)) {
        const range = document.createRange();
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        if (new Set([...range.getClientRects()].filter(r => r.width > 1).map(r => Math.round(r.top / 8))).size > 1) out.push(m[0]);
      }
    }
    return out;
  });
  assert.deepEqual(split, [], `${where}: words cut in two`);
}

async function resumeRadio(page, selector) {
  const snapshot = () => page.evaluate(() => Mellis.store.get('mellis.radio.draft', null));
  const before = await snapshot();
  const deck = () => page.evaluate(() => RADIO_PROMPTS.reels.map(d => d.map(c => c.e)));
  const pictures = await deck();
  assert.ok(before);
  await page.reload();
  await page.locator('#resume').tap();
  await page.locator(selector).waitFor();
  assert.deepEqual(await deck(), pictures, 'the spinning animation must leave saved picture indices stable');
  assert.deepEqual(await snapshot(), before, 'resume at the same step, with the same pictures and progress');
}

// Whoever reads sees the line and the microphone together, without scrolling.
for (const [width, height] of [[640, 360], [844, 390], [360, 640], [390, 844]]) for (const text of [100, 130]) {
  await test('radio: every line of the family plays fits beside the microphone', { width, height, text }, async page => {
    await page.addInitScript(() => {
      navigator.mediaDevices.getUserMedia = async () => new AudioContext().createMediaStreamDestination().stream;
    });
    await page.goto(`${URL_}games/radio/index.html`);
    const fresh = await page.locator('.story .s-new').count();
    assert.equal(fresh, 4, 'four new plays');
    await page.locator('.story').first().tap();
    assert.deepEqual(await page.evaluate(() => Mellis.store.get('mellis.radio.opened', [])), ['kings']);
    await page.locator('.member').first().tap();
    await page.locator('#who-next').tap();
    // the roulette is not under test: go straight to the first line
    await page.evaluate(() => document.getElementById('roles-go').click());
    await page.locator('#mic').waitFor();
    for (const lang of ['ca', 'es', 'en']) {
      await page.locator(`.langs [data-lang=${lang}]`).tap();
      const off = await page.evaluate(lang => {
        const out = [], $ = id => document.getElementById(id);
        for (const story of RADIO_STORIES) for (const line of story.lines) {
          const c = story.cast.find(x => x.id === line.who);
          $('l-char').textContent = c.e;
          $('l-name').textContent = c.name[lang];
          $('l-text').textContent = line.t[lang];
          const mic = $('mic').getBoundingClientRect(), card = $('l-card').getBoundingClientRect(), said = $('l-text').getBoundingClientRect();
          const apart = mic.left >= card.right || mic.top >= card.bottom;
          if (mic.bottom > innerHeight || said.bottom > innerHeight || card.top < 0 || !apart || $('l-text').scrollWidth > $('l-text').clientWidth + 1)
            out.push(`${story.id}: ${line.t[lang]} (mic ${Math.round(mic.bottom)}, line ${Math.round(said.bottom)} of ${innerHeight})`);
        }
        return out;
      }, lang);
      assert.deepEqual(off, [], lang);
    }
  });
}

async function paperStory(page, pair) {
  await page.goto(`${URL_}games/radio/index.html`);
  await page.locator('#premiere-door').tap();
  await page.locator('.member').first().tap();
  if (pair) {
    await page.locator('.member').nth(1).tap();
    await page.locator('.member').nth(2).tap();
    assert.equal(await page.locator('.member.on').count(), 2);
  }
  if (pair) await resumeRadio(page, '.member.on >> nth=1');
  await page.locator('#who-next').tap();
  if (pair) await resumeRadio(page, '#lever');
  if (pair) {
    const lever = await page.locator('#lever i').boundingBox();
    await page.mouse.move(lever.x + 10, lever.y + 10);
    await page.mouse.down();
    await page.mouse.move(lever.x + 10, lever.y + 50, { steps: 4 });
    await page.mouse.up();
  } else await page.locator('#lever').tap();
  await page.locator('button.reel').first().waitFor();
  if (pair) await resumeRadio(page, 'button.reel >> nth=0');
  const first = await page.evaluate(() => __radio().premiere.draft.reels);
  await page.locator('button.reel').nth(1).tap();
  await page.locator('#keep:enabled').waitFor();
  const second = await page.evaluate(() => __radio().premiere.draft.reels);
  await wholeWords(page, 'the three pictures');
  assert.ok(await page.locator('.quip').evaluate(e => +getComputedStyle(e).zIndex > 50), "the twins' line is read in front of the confetti");
  assert.deepEqual(second.map((n, i) => n !== first[i]), [false, true, false]);
  assert.equal(await page.locator('button.reel').count(), 0, 'only one swap');
  if (pair) await resumeRadio(page, '#keep');
  await page.locator('#keep').tap();
  if (pair) await resumeRadio(page, '#told');
  await page.locator(pair ? '#told' : '#skip').tap();
  if (!pair) assert.equal(await page.evaluate(() => window.awake), true);
  if (pair) {
    await resumeRadio(page, '#written');
    await page.locator('#p-back').tap();
    await page.locator('#p-back').tap();
    assert.equal(await page.locator('button.reel').count(), 0, 'going back never grants another swap');
    await page.locator('#keep').tap();
    await page.locator('#skip').tap();
  }
  await onScreen(page, '#written', 'paper mission');
  await wholeWords(page, 'paper mission');
  assert.equal(await page.locator('.line').count(), 3);
  assert.equal(await page.evaluate(() => __radio().premiere.pattern), null);
  await page.locator('#written').tap();
  for (let i = 0; i < 4; i++) {
    if (!i) {
      await page.locator('#p-back').tap();
      await page.locator('#written').tap();
    }
    assert.ok(await page.locator('#fine').isHidden());
    await page.locator('[data-tick="0"]').tap();
    if (pair) {
      await resumeRadio(page, '[data-tick="0"][aria-pressed=true]');
      await page.locator('#peek').tap();
      if (i === 2) await resumeRadio(page, '#written');
      await page.locator('#written').tap();
    }
    await page.locator('[data-tick="2"]').tap();
    assert.ok(await page.locator('#fine').isHidden());
    await page.locator('[data-tick="1"]').tap();
    await page.locator('#fine').waitFor();
    assert.equal(await page.locator('.demo').getAttribute('data-demo'), String(i));
    if (i === 3) {
      await page.locator('[data-tick="1"]').tap();
      assert.ok(await page.locator('#fine').isHidden());
      await page.locator('[data-tick="1"]').tap();
      await page.locator('.langs [data-lang=en]').tap();
      assert.equal(await page.evaluate(() => __radio().premiere.pattern.lang), 'en');
      assert.equal(await page.locator('.demo mark').count(), 2);
      await page.locator('.langs [data-lang=ca]').tap();
      assert.equal(await page.evaluate(() => __radio().premiere.pattern.lang), 'ca');
    }
    await onScreen(page, '#fine, #fixed', 'both choices on the check card');
    await wholeWords(page, `check card ${i + 1}`);
    const demo = await page.locator('.demo').evaluate(e => ({ wide: e.scrollWidth - e.clientWidth, text: e.textContent, i: e.dataset.demo, size: parseFloat(getComputedStyle(e).fontSize) }));
    assert.ok(demo.wide < 2 && demo.size > 24, `the example is big and on one line: ${JSON.stringify(demo)}`);
    await page.locator(i % 2 ? '#fine' : '#fixed').tap();
    const praise = await page.locator('.praise').boundingBox();
    const above = await page.locator('.ticks').boundingBox();
    assert.ok(praise.y >= above.y + above.height, 'the praise covers nothing');
    await onScreen(page, '.praise', 'praise');
    await page.waitForFunction(i => i === 3 ? __radio().premiere.step === 'robot' : __radio().premiere.check === i + 1, i);
  }
  await wholeWords(page, 'robot reader');
  if (pair) await resumeRadio(page, '#ready');
  await page.locator(pair ? '#ready' : '#skip').tap();
}

await test('radio: a live premiere without microphone access, solo, with wake lock and a replay', { width: 360, height: 640, text: 130, dark: true }, async page => {
  await page.addInitScript(audioProbe);
  await page.addInitScript(soundOn);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => {
      window.awake = true;
      return { release: async () => { window.awake = false; } };
    } } });
    navigator.mediaDevices.getUserMedia = async () => { throw new Error('refused'); };
  });
  await paperStory(page, false);
  assert.equal(await page.evaluate(() => window.awake), false);
  await page.locator('#p-back').tap();
  await page.locator('#skip').tap();
  await page.locator('#air').tap();
  await page.locator('#cue').waitFor();
  assert.ok(await page.locator('#on-air').isVisible(), 'she is reading live: the sign is lit');
  assert.ok(await page.evaluate(() => window.__said.some(([s]) => s === Mellis.spoken(__radio().story.title.ca))), 'the twins announce the poster title');
  for (let i = 0; i < 3; i++) {
    assert.equal(await page.evaluate(() => __radio().beat), i);
    await onScreen(page, '#cue', 'live cue');
    const selectors = ['.actor', '.location', '.crowd aside'];
    if (i) selectors.push(i === 1 ? '.event i' : '.sparkles i');
    for (const selector of selectors) {
      assert.ok((await page.locator('#scene ' + selector).first().boundingBox()).width > 5, selector);
    }
    if (i === 1) {
      await page.locator('#cue-back').tap();
      assert.equal(await page.evaluate(() => __radio().beat), 0);
      await page.locator('#cue').tap();
    }
    await page.locator('#cue').tap();
  }
  await page.locator('#again').waitFor();
  assert.ok(await page.locator('#share').isHidden(), 'no audio to share');
  assert.ok(await page.locator('#on-air').isHidden(), 'the show is over: the sign is off');
  await onScreen(page, '.credits .book, #encore, #replay, #again', 'end of the show');
  await wholeWords(page, 'end of the show');
  assert.ok((await page.locator('.credits .poster b').boundingBox()).width > 60, 'the hero is big on the poster');
  const bows = [];
  for (let i = 0; i < 3; i++) {
    await page.locator('#encore').tap();
    bows.push(await page.locator('.act').textContent());
    assert.ok(await page.locator('.actor').isVisible() && await page.locator('#show-end').isHidden());
    await page.locator('#show-end').waitFor();
  }
  assert.equal(new Set(bows).size, 3, 'three different bows');
  assert.ok(await page.locator('#encore').isHidden(), 'then the hero sleeps');
  await page.locator('#again').tap();
  await page.locator('[data-show]').tap();
  await page.locator('#cue').waitFor();
  assert.equal(await page.evaluate(() => __radio().live), true);
});

await test('radio: record a pair, share WAV and replay from a restored photo cover beside an older play', { width: 640, height: 360, locale: 'ca-ES' }, async page => {
  await page.addInitScript(() => {
    delete Navigator.prototype.share; delete Navigator.prototype.canShare;
    // Real MediaRecorder, an oscillator instead of a physical microphone.
    navigator.mediaDevices.getUserMedia = async () => {
      const ctx = new AudioContext(), out = ctx.createMediaStreamDestination(), tone = ctx.createOscillator();
      window.volume = ctx.createGain();
      tone.connect(window.volume).connect(out);
      tone.start();
      return out.stream;
    };
  });
  await paperStory(page, true);
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(i => !document.getElementById('read').hidden && __radio().idx === i, i);
    await resumeRadio(page, '#mic');
    assert.equal(await page.evaluate(() => __radio().takes.length), i);
    await onScreen(page, '#l-prompt, #mic', 'recording');
    const r = await page.locator('#mic').boundingBox();
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await page.evaluate(() => { window.volume.gain.value = 0.6; });
    await page.mouse.down();
    await page.waitForTimeout(550);
    if (!i) {
      await page.evaluate(() => { window.volume.gain.value = 0.2; }); // a loud start and a soft end
      await page.waitForTimeout(550);
    }
    await page.mouse.up();
  }
  await page.locator('#air').waitFor();
  await resumeRadio(page, '#air');
  await page.locator('#p-back').tap();
  await page.locator('#l-next').tap();
  const sheet = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 1600; c.height = 2400;
    c.getContext('2d').fillText('ABC', 10, 10);
    return c.toDataURL().split(',')[1];
  });
  await page.locator('#page-file').setInputFiles({ name: 'paper.png', mimeType: 'image/png', buffer: Buffer.from(sheet, 'base64') });
  await page.locator('.book img').evaluate(img => img.decode());
  await resumeRadio(page, '.book img');
  await page.locator('.book img').evaluate(img => img.decode());
  assert.deepEqual(await page.locator('.book img').evaluate(img => [img.naturalWidth, img.naturalHeight]), [1200, 1800]);
  await page.locator('#air').tap();
  await page.locator('#pause').waitFor();
  assert.equal(await page.evaluate(() => Mellis.store.get('mellis.radio.draft', null)), null);
  assert.ok(await page.evaluate(() => __radio().timeline.length === 3 && __radio().timeline.every(t => t.dur > 0 && t.levels.some(v => v > 0)) && __radio().wavBlob.size > 10000));
  // The hero follows the recording itself: big on her loud words, small on the soft ones, still when she is silent.
  assert.ok((await page.locator('#scene').boundingBox()).width > 520, 'sideways the stage takes nearly the whole width');
  assert.match(await page.locator('#on-air').textContent(), /Estrena/, 'a recording is a premiere, not live');
  const seen = await page.evaluate(async () => {
    const out = [], hero = document.querySelector('.actor b'), ev = __radio().timeline[0];
    const clip = await new AudioContext().decodeAudioData(await __radio().takes[0].arrayBuffer());
    const rms = (from, to) => Math.sqrt(clip.getChannelData(0).slice(from * clip.length, to * clip.length).reduce((n, v) => n + v * v, 0) / ((to - from) * clip.length));
    while (__radio().beat < 1) {
      const level = +document.getElementById('scene').style.getPropertyValue('--level');
      if (__radio().beat === 0) out.push([level, new DOMMatrix(getComputedStyle(hero).transform).d]);
      await new Promise(requestAnimationFrame);
    }
    const mean = a => a.reduce((n, v) => n + v, 0) / a.length, n = ev.levels.length;
    return { frames: out, loud: mean(Array.from(ev.levels.slice(n * .15, n * .35))), soft: mean(Array.from(ev.levels.slice(n * .65, n * .85))), take: [rms(.15, .35), rms(.65, .85)] };
  });
  assert.ok(seen.take[0] > seen.take[1] * 2, `the recording is loud, then soft: ${seen.take}`);
  assert.ok(seen.loud > seen.soft + 0.25, `so is what moves the hero: ${seen.loud} ${seen.soft}`);
  assert.ok(seen.frames.some(([level, size]) => level > 0.8 && size > 1.2), 'the hero grows on her loud words');
  assert.ok(seen.frames.some(([level, size]) => !level && size < 1.02), 'and rests in the silence');
  await page.locator('#stop').tap();
  assert.ok(await page.locator('#on-air').isHidden());
  assert.ok((await page.locator('.credits .poster b').boundingBox()).width > 60, 'the poster keeps its hero when there is a photo');
  await onScreen(page, '.credits .book, #encore, #share, #to-passport, #replay, #again', 'end of the show sideways');
  await page.locator('.credit-art button').tap();
  await page.locator('#page-zoom').tap();
  await page.locator('#page-close').tap();
  const [wav] = await Promise.all([page.waitForEvent('download'), page.locator('#share').click()]);
  assert.equal(readFileSync(await wav.path()).subarray(0, 4).toString(), 'RIFF');
  await radioDo(page, true); // a legacy show with no photo or premiere fields
  await page.goto(`${URL_}families/index.html`);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.kit-bk-export').click()]);
  const json = JSON.parse(readFileSync(await download.path(), 'utf8'));
  const show = json.extra.radio.find(s => s.premiere);
  assert.equal(show.premiere.authors.length, 2);
  assert.equal(show.cover.type, 'image/jpeg');
  assert.ok(Buffer.from(show.cover.base64, 'base64').length <= 768 * 1024);
  assert.equal(show.takes.length, 3);
  await radioDo(page, 'clear');
  await page.evaluate(() => localStorage.clear());
  await page.locator('.kit-bk-import input').setInputFiles(await download.path());
  const loaded = page.waitForEvent('load');
  await page.locator('.kit-bk-yes').click();
  await loaded;
  assert.equal(await page.evaluate(() => MELLIS_REWARDS.read('radio').have), 1);
  const [again] = await Promise.all([page.waitForEvent('download'), page.locator('.kit-bk-export').click()]);
  assert.deepEqual(JSON.parse(readFileSync(await again.path(), 'utf8')).extra.radio, json.extra.radio, 'all audio, author, picture and reel data survive');
  await page.goto(`${URL_}games/radio/index.html`);
  await page.locator('#newsstand img').evaluate(img => img.decode());
  await page.locator('[data-page]').tap();
  await page.locator('#page-close').tap();
  await page.locator('[data-show]').tap();
  await page.locator('#pause').waitFor();
  assert.ok(await page.locator('#on-air').isHidden(), 'an old recording is not live');
  await page.locator('#stop').tap();
  await page.locator('#again').tap();
  await page.locator('.saved').tap();
  await page.locator('#pause').waitFor();
  assert.ok(await page.locator('#on-air').isHidden(), 'nor is an older family play');
  await page.locator('#stop').tap();
  assert.ok(await page.locator('#encore').isHidden(), 'the encore belongs to her premieres');
  await page.locator('#again').tap();
  await page.locator('.story').first().tap();
  await page.locator('.member').first().tap();
  await page.locator('#who-next').tap();
  await page.locator('#spin').waitFor();
});

// ---------- the Mellis rule in a representative game ----------
await test('potions: a wrong answer breaks a heart, the 2nd miss shows the answer, a right one moves on', {}, async (page) => {
  await page.goto(`${URL_}games/potions/index.html`);
  await page.locator('.level[data-level="1"]').click();
  await page.locator('#answers .bottle').first().waitFor();
  const q1 = await page.locator('#question').innerText();
  const answer = answerOf(q1);
  const wrong = page.locator(`#answers .bottle:not([data-n="${answer}"])`);
  assert.equal(await page.locator('#hearts span').count(), 3, 'three hearts');
  await wrong.first().click();
  await page.waitForFunction(() => document.querySelectorAll('#hearts span.lost').length === 1, null, { timeout: 2000 });
  assert.equal(await page.locator('.bottle.reveal').count(), 0, 'no hint on the 1st miss');
  await page.waitForTimeout(2300); // everything pauses 2 s
  await wrong.nth(1).click();
  await page.locator('.bottle.reveal').waitFor({ timeout: 4000 });
  assert.equal(await page.locator('.bottle.reveal').getAttribute('data-n'), String(answer), 'the 2nd miss shows the right bottle');
  // the game moves on to a new question by itself
  await page.waitForFunction((q) => document.getElementById('question').innerText !== q, q1, { timeout: 8000 });
  const q2 = await page.locator('#question').innerText();
  await page.locator(`#answers .bottle[data-n="${answerOf(q2)}"]`).click();
  await page.waitForFunction((q) => document.getElementById('question').innerText !== q, q2, { timeout: 8000 });
  assert.equal(await page.locator('#hearts span.lost').count(), 2, 'a right answer costs nothing (two hearts lost in all)');
});

// ---------- Què tinc al cap?: the family judges (the Mellis rule's exception 9) ----------
// Every screen of a round at the floor, upright (the turn turns itself sideways) and sideways, with bigger text and dark.
for (const [width, height, text, dark] of [[360, 640, 100, false], [390, 844, 100, true], [640, 360, 100, false], [844, 390, 100, true], [360, 640, 130, false], [390, 844, 160, false]]) {
  await test('hat: a round of Què tinc al cap? (setup, pass the phone, the sideways turn, a pass breaks a heart at once, no hearts ends the turn, the family total gives the stars and a hat)', { width, height, text, dark }, async (page) => {
    const upright = height > width, oneScreen = upright && text === 100;
    const state = () => page.evaluate(() => { const s = window.__hat(); return { screen: s.screen, turn: s.turn, total: s.total, playing: s.playing, out: s.out, hearts: s.hearts, got: s.got.length, card: s.current && s.current.k, won: s.won }; });
    await page.goto(`${URL_}games/hat/index.html`);
    await page.evaluate(() => localStorage.setItem('mellis.passport.family', JSON.stringify([{ id: 'm1', e: '👧', name: 'Ona' }, { id: 'm2', e: '👧🏻', name: 'Mar' }, { id: 'm3', e: '👩', name: 'Mama' }, { id: 'm4', e: '👨', name: 'Papa' }])));
    await page.reload();
    await fits(page, [...TOP, '#capell', '#say', '.member', '.deck', '#go', '#open-album'], 'hat: setup');
    assert.equal(await page.locator('.member.on').count(), 3, 'the two girls and one grown-up to start with');
    assert.ok(await page.locator('#go').isDisabled(), 'no start without a deck');
    const decks = await page.evaluate(() => window.__hat().decks.map((d) => [d.id, d.cards.length, new Set(d.cards.map((c) => c.k)).size, d.cards.every((c) => c.pic && c.name.ca && c.name.es && c.name.en)]));
    for (const [id, n, unique, whole] of decks) assert.ok(n >= 20 && unique === n && whole, `the ${id} deck: ${n} cards, each once, with a picture and CA/ES/EN`);
    await page.locator('.deck[data-id=animals]').click();
    if (oneScreen) await onScreen(page, '#go', 'hat: setup');
    if (!upright) { // sideways: the start row is on screen and never sits on a deck or a player
      await onScreen(page, '#go, #open-album, .deck, .member', 'hat: setup sideways');
      const covered = await page.evaluate(() => {
        const r = (e) => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        const nav = [...document.querySelectorAll('#go, #open-album')].map(r);
        return [...document.querySelectorAll('.deck, .member')].filter((e) => nav.some((n) => hit(n, r(e)))).length;
      });
      assert.equal(covered, 0, 'hat: no deck or player under the start row');
    }
    await page.evaluate(() => window.__hat.speed(5000, 40));
    await page.locator('#go').click();
    await fits(page, [...TOP, '.wearer', '.steps li', '.teller', '#ready'], 'hat: pass the phone');
    if (oneScreen) await onScreen(page, '#ready', 'hat: pass the phone');
    assert.equal(await page.locator('.teller').count(), 2, 'the two others describe');

    // turn 1: the layout, then three passes
    await page.locator('#ready').click();
    await page.waitForFunction(() => window.__hat().playing);
    const lay = await page.evaluate(() => {
      const r = (sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
      return { W: innerWidth, H: innerHeight, stage: r('.stage'), got: r('#got'), skip: r('#skip'), card: r('#card'), gl: r('.grip-l'), gr: r('.grip-r'), brim: r('.brim'), word: r('#card-word'), scroll: document.documentElement.scrollWidth };
    });
    const inside = (b) => b.l >= -1 && b.t >= -1 && b.r <= lay.W + 1 && b.b <= lay.H + 1;
    const apart = (a, b) => a.r <= b.l + 1 || b.r <= a.l + 1 || a.b <= b.t + 1 || b.b <= a.t + 1;
    assert.ok(Math.abs(lay.stage.w - lay.W) < 2 && Math.abs(lay.stage.h - lay.H) < 2, 'the turn fills the screen, upright or sideways');
    for (const k of ['got', 'skip', 'card', 'word', 'brim']) assert.ok(inside(lay[k]), `hat: ${k} is on screen`);
    assert.ok(Math.min(lay.got.w, lay.got.h, lay.skip.w, lay.skip.h) >= 100, 'two huge buttons');
    assert.ok(apart(lay.got, lay.skip) && apart(lay.got, lay.card) && apart(lay.skip, lay.card), 'the buttons and the card never overlap');
    for (const g of [lay.gl, lay.gr]) {
      assert.ok(Math.min(g.w, g.h) >= 56, 'a grip zone wide enough for the fingers');
      assert.ok(apart(g, lay.got) && apart(g, lay.skip) && apart(g, lay.card), 'nothing to tap under the wearer\'s fingers');
    }
    // the grips are the short edges of the sideways screen
    if (upright) assert.ok(lay.gl.t < 1 || lay.gl.b > lay.H - 1, 'upright: the screen turned itself, the grips are at the top and bottom');
    else assert.ok(lay.gl.l < 1 && lay.gr.r > lay.W - 1, 'sideways: the grips are left and right');
    // the hat: the brim runs along the bottom edge of the sideways screen, the crown fills the rest
    const hat = await page.evaluate(() => { const r = (s) => document.querySelector(s); return { brimTop: r('.brim').offsetTop, bandTop: r('.band').offsetTop, cardBottom: r('#card').offsetTop + r('#card').offsetHeight, stage: r('.stage').offsetHeight, crown: r('.crown').offsetHeight }; });
    assert.ok(hat.cardBottom <= hat.bandTop + 1 && hat.bandTop < hat.brimTop && hat.crown > hat.stage * 0.85, 'the crown, then its gold band, then the brim at the bottom');
    // the word is read from across the table: as big as the card allows, never cut
    const word = await page.evaluate(() => { const w = document.getElementById('card-word'), c = document.getElementById('card'); return { size: parseFloat(getComputedStyle(w).fontSize) / document.querySelector('.stage').offsetHeight, cutW: w.scrollWidth > w.clientWidth + 1, cutH: c.scrollHeight > c.clientHeight + 1, text: w.textContent }; });
    assert.ok(word.size >= 0.085 && !word.cutW && !word.cutH, `the word «${word.text}» is big (${(word.size * 100).toFixed(1)} % of the screen's short side) and whole`);
    const first = (await state()).card;
    await page.locator('#skip').click();
    await page.waitForTimeout(120);
    let s = await state();
    assert.equal(s.hearts, 2, 'a pass breaks a heart at once');
    assert.notEqual(s.card, first, 'and the next card is up with no pause');
    assert.ok(await page.locator('#mellis-rule .ohoh:not([hidden])').count() === 0, 'no oh-oh layer over a timed turn');
    await page.waitForTimeout(400);
    await page.locator('#got').click();
    await page.waitForTimeout(400);
    assert.equal(await page.locator('#tally').innerText(), '1', 'a guessed card counts');
    await page.locator('#skip').click();
    await page.waitForTimeout(400);
    await page.locator('#skip').click();
    s = await state();
    assert.ok(s.out && !s.playing && s.hearts === 0, 'the 3rd pass ends the turn early');
    await page.locator('#summary:not([hidden])').waitFor();
    assert.match(await page.locator('#sum-say').innerText(), /No queden cors/, 'Capell says the hearts ran out');
    assert.equal(await page.locator('#pile .mini').count(), 1, 'the guessed card');
    assert.equal(await page.locator('#missed .mini').count(), 3, 'and the three passed ones, so she sees what they were');
    await fits(page, [...TOP, '#sum-say', '.mini', '#sum-next'], 'hat: after a turn');
    if (oneScreen) await onScreen(page, '#sum-next', 'hat: after a turn');

    // turns 2 and 3: guessed cards until the time runs out
    for (const turn of [1, 2]) {
      await page.locator('#sum-next').click();
      assert.equal((await state()).turn, turn, 'the next one wears the hat');
      await page.locator('#ready').click();
      await page.waitForFunction(() => window.__hat().playing);
      for (let i = 0; i < 7; i++) { await page.locator('#got').click(); await page.waitForTimeout(380); }
      await page.locator('#summary:not([hidden])').waitFor({ timeout: 8000 });
      assert.match(await page.locator('#sum-say').innerText(), /^Temps!/, 'time is up');
    }
    await page.locator('#sum-next').click();
    await page.locator('#win:not([hidden])').waitFor();
    s = await state();
    assert.equal(s.total, 15, '1 + 7 + 7 cards for the family');
    assert.deepEqual(s.won, { stars: 3, hat: 0, gold: true }, '15 cards in 3 turns: three stars and the first hat, golden');
    assert.equal(await page.locator('#win-stars .stars span:not(.off)').count(), 3);
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.hat.hats'))), { 0: 2 }, 'the hat is saved');
    await fits(page, ['.win-box', '#win-text', '.big-btn'], 'hat: the family total');
    if (oneScreen || (!upright && text === 100)) await onScreen(page, '.big-btn, #win-text, .fam, .crowned', 'hat: the family total');
    await page.locator('#to-album').click();
    assert.equal(await page.locator('#album-grid button.gold').count(), 1, 'the golden hat is in the collection');
    await fits(page, ['.album-box', '#album-grid button'], 'hat: the collection');
    // the trophy room reads it
    await page.goto(`${URL_}trophies/index.html`);
    const r = await page.evaluate(() => { const x = window.MELLIS_REWARDS.read('hat'); return [x.have, x.total, x.gold]; });
    assert.deepEqual(r, [1, 12, 1], 'the trophy room shows 1 of 12 hats, golden');
  });
}
await test('hat: two players (one describes every card), a slow round gives one star and a plain hat; the timed turn keeps the Mellis rule\'s own layers away', { width: 360, height: 640 }, async (page) => {
  await page.goto(`${URL_}games/hat/index.html`);
  await page.locator('.member.on').nth(2).click();
  assert.equal(await page.locator('.member.on').count(), 2);
  await page.locator('.member.on').first().click();
  assert.ok(await page.locator('#go').isDisabled(), 'one player is not enough');
  await page.locator('.member').first().click();
  await page.locator('.deck[data-id=all]').click();
  await page.evaluate(() => window.__hat.speed(700, 30, 250));
  await page.locator('#go').click();
  for (const turn of [0, 1]) {
    assert.equal(await page.locator('.teller').count(), 1, 'one describer');
    if (turn === 1) await page.evaluate(() => window.__hat.speed(20000, 30, 250)); // a long turn, started by mistake
    await page.locator('#ready').click();
    if (turn === 1) { // ⏹️ for the grown-up: a brush does nothing, a finger that stays ends the turn
      await page.waitForFunction(() => window.__hat().playing);
      await page.locator('#stop').dispatchEvent('pointerdown');
      await page.waitForTimeout(80);
      await page.locator('#stop').dispatchEvent('pointerup');
      await page.waitForTimeout(350);
      assert.ok((await page.evaluate(() => window.__hat().playing)), 'a brush on ⏹️ does not stop the turn');
      await page.locator('#stop').dispatchEvent('pointerdown');
      await page.waitForFunction(() => !window.__hat().playing, null, { timeout: 2000 });
    }
    await page.locator('#summary:not([hidden])').waitFor({ timeout: 6000 });
    assert.equal(await page.locator('#missed .mini').count(), 1, 'the card that was up when the time ran out is shown');
    await page.locator('#sum-next').click();
  }
  const won = await page.evaluate(() => window.__hat().won);
  assert.deepEqual(won, { stars: 1, hat: 0, gold: false }, 'no cards: one star, and still a (plain) hat for playing');
  assert.equal(await page.locator('#mellis-rule .out:not([hidden])').count(), 0, 'never the "no hearts" restart layer');
});

// ---------- what the polish pass of 1.45.2 fixed (each stays fixed) ----------
const box = (page, sel) => page.locator(sel).first().evaluate((e) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; });
const overlap = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
for (const [width, height] of [[360, 640], [640, 360]]) {
  await test(`What's new: the twins' seasonal hat stays inside the box (${width}×${height})`, { width, height }, async (page) => {
    for (const season of ['christmas', 'newyear', 'halloween']) {
      await hub(page, `${URL_}?season=${season}`);
      await page.locator('#news-all').click();
      await page.locator('#news-twins svg [class*="kit-costume"]').first().waitFor({ state: 'attached' });
      await page.waitForTimeout(500); // the box has popped in
      const r = await page.evaluate(() => {
        const box = document.querySelector('.news-box').getBoundingClientRect();
        let top = Infinity;
        document.querySelectorAll('#news-twins svg *').forEach((e) => { const b = e.getBoundingClientRect(); if (b.height) top = Math.min(top, b.top); });
        return { box: box.top, top };
      });
      assert.ok(r.top >= r.box, `${season}: the hat is cut by the box (${Math.round(r.top)} < ${Math.round(r.box)})`);
      if (height < 500) {
        const first = await box(page, '.news-item'), ok = await box(page, '#news-ok');
        assert.ok(first.top < ok.top, 'sideways: the first item starts above the sticky button');
      }
    }
  });
}
await test('hub: at 130 % the speech bubble keeps every word whole', { width: 360, height: 640, text: 130 }, async (page) => {
  await hub(page);
  const broken = await page.evaluate(() => {
    const g = document.getElementById('greeting');
    g.textContent = "Hola, científiques! Toca'ns i farem cares divertides!";
    const node = g.firstChild, out = [];
    for (const m of node.textContent.matchAll(/\S+/g)) {
      const r = document.createRange(); r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length);
      if (new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1) out.push(m[0]);
    }
    return out;
  });
  assert.deepEqual(broken, [], 'words broken across lines');
});
await test('clock: the green ring that shows the answer is round, like the clock', { width: 360, height: 640 }, async (page) => {
  await page.goto(`${URL_}games/clock/index.html`);
  await page.locator('.level[data-level="1"]').click();
  await page.locator('#clock-wrap svg').waitFor();
  await page.evaluate(() => document.getElementById('clock-wrap').classList.add('reveal'));
  assert.equal(await page.locator('#clock-wrap').evaluate((e) => getComputedStyle(e).borderTopLeftRadius), '50%');
});
await test('Bons amics: a result never leaves the story peeking out above it', { width: 360, height: 640 }, async (page) => {
  await page.goto(`${URL_}learn/friends/index.html`);
  await page.locator('button.lesson').first().waitFor();
  await page.evaluate(() => { document.getElementById('story').hidden = false; const m = document.getElementById('story-msg'); m.textContent = 'Short.'; m.hidden = false; });
  assert.equal(await page.locator('#story .say-row').evaluate((e) => getComputedStyle(e).visibility), 'hidden');
});
await test('Monster Lab sideways: Doctor Bubbles and It\'s alive! keep clear of the order', { width: 640, height: 360 }, async (page) => {
  await page.goto(`${URL_}games/monsters/index.html`);
  await page.locator('.level').first().click();
  await page.locator('#order-en b').first().waitFor();
  const order = await box(page, '.order');
  assert.ok(!overlap(order, await box(page, '#dr')), 'Doctor Bubbles covers the order');
  assert.ok(!overlap(order, await box(page, '#alive')), 'It\'s alive! covers the order');
});
await test('share sheet in the dark theme: its title and hint read (light text on the dark box)', { dark: true }, async (page) => {
  await page.addInitScript(() => { localStorage.setItem('mellis.potions.creatures', '["🐉"]'); });
  await page.goto(`${URL_}families/`);
  await page.locator('#trophy-btn').click();
  await page.locator('.kit-sheet[open] .kit-sheet-head h2').waitFor();
  const [ink, bg] = await page.locator('.kit-sheet[open]').evaluate((d) => [getComputedStyle(d.querySelector('h2')).color, getComputedStyle(d).backgroundColor]);
  const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map(Number); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  assert.ok(lum(ink) - lum(bg) > 120, `title ${ink} on ${bg}`);
});
await test('screen readers: the icon buttons are named in the language in use', { locale: 'es-ES' }, async (page) => {
  await page.goto(`${URL_}games/potions/index.html`);
  await page.locator('#controls .mute').waitFor();
  assert.equal(await page.locator('.topbar .home').getAttribute('aria-label'), 'Inicio');
  assert.equal(await page.locator('#controls [data-lang="ca"]').getAttribute('aria-label'), 'Català');
  assert.equal(await page.locator('#controls .mute').getAttribute('aria-label'), 'Sonido');
  assert.equal(await page.locator('#controls .mute').getAttribute('aria-pressed'), 'false', 'muted: the sound is not on');
  await page.locator('#controls [data-lang="en"]').click();
  await page.waitForFunction(() => document.querySelector('.topbar .home').getAttribute('aria-label') === 'Home');
  await page.goto(`${URL_}games/memory/index.html`);
  assert.equal(await page.locator('[data-players="2"]').getAttribute('aria-label'), 'Two players');
});

// ---------- the service worker: offline and updates ----------
await test('service worker: cache named after the version, no reload on first install, a release in that same session waits while busy, then reloads once, offline', { sw: true }, async (page, ctx) => {
  bumped = false;
  await hub(page);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10000 });
  await page.evaluate(() => { window.__same = 1; });
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => window.__same), 1, 'the first install does not reload the page');
  assert.deepEqual(await page.evaluate(() => shellCaches()), [`${ID}-${VERSION}`], 'the cache is named after the version');
  // No reload in between: a release that comes out during the very first session must apply too.
  bumped = true; // a new release is out
  await page.evaluate(() => { Mellis.busy(true); document.dispatchEvent(new Event('visibilitychange')); }); // the app comes back to the screen
  await page.waitForFunction((v) => shellCaches().then((k) => k.length === 1 && k[0] === v), `${ID}-${VERSION}-next`, { timeout: 8000, polling: 200 });
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => window.__same), 1, 'no reload while the page says it is busy');
  const reloaded = page.waitForEvent('load', { timeout: 10000 });
  await page.evaluate(() => Mellis.busy(false));
  await reloaded;
  await page.locator('#shelves .game').first().waitFor();
  assert.equal(await page.evaluate(() => window.__same), undefined, 'the hub reloaded to show the new version once it was free');
  await page.evaluate(() => { window.__same = 2; });
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => window.__same), 2, 'only once');
  bumped = false;
  await ctx.setOffline(true);
  await page.reload();
  await page.locator('#shelves .game').first().waitFor();
  await page.goto(`${URL_}games/potions/index.html`);
  await page.locator('.level').first().waitFor();
  await page.goto(`${URL_}learn/animals/index.html`);
  await page.locator('#lessons .lesson').first().waitFor();
  await ctx.setOffline(false);
});
await test('service worker: an update never reloads a game mid-play, even in the first session; home gets the new version', { sw: true }, async (page) => {
  bumped = false;
  await page.goto(`${URL_}games/potions/index.html`); // the very first page opened, no worker yet
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10000 });
  await page.locator('.level[data-level="1"]').click();
  await page.locator('#answers .bottle').first().waitFor();
  await page.evaluate(() => { window.__same = 1; });
  bumped = true;
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForFunction((v) => shellCaches().then((k) => k.length === 1 && k[0] === v), `${ID}-${VERSION}-next`, { timeout: 8000, polling: 200 });
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => window.__same), 1, 'the game was not reloaded');
  assert.ok(await page.locator('#play').isVisible(), 'still playing');
  await page.locator('a.home').click();
  await page.locator('#shelves .game').first().waitFor();
  await page.evaluate(() => { window.__same = 3; });
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => window.__same), 3, 'the hub opened with the new version does not reload again');
  bumped = false;
});

// ---------- the language switch (kit 1.5): the kit's, CA · ES · EN, 44 × 44 to tap, the flags only CSS, the mute beside it ----------
for (const [width, height, text, dark] of [[360, 640, 100, false], [360, 640, 130, true], [390, 844, 100, false]]) {
  await test('language switch (kit 1.5): CA · ES · EN with their flags, 44 × 44 taps that never overlap, the mute beside it, the top bar fits', { width, height, text, dark }, async (page) => {
    for (const url of [URL_, `${URL_}games/clock/index.html`, `${URL_}learn/animals/index.html`, `${URL_}trophies/index.html`]) {
      if (url === URL_) await hub(page); else await page.goto(url);
      await page.locator('#controls .langs button').first().waitFor();
      const s = await page.evaluate(() => {
        const g = document.querySelector('#controls .langs'), btns = [...g.querySelectorAll('button')];
        const taps = btns.map((b) => { const r = b.getBoundingClientRect(), a = getComputedStyle(b, '::after'); return { l: r.left, r: r.right, w: r.width, h: r.height + 2 * Math.max(0, -parseFloat(a.top)) }; });
        return {
          kit: g.classList.contains('kit-langs') && g.getAttribute('role') === 'group', langs: btns.map((b) => b.dataset.lang), labels: btns.map((b) => b.getAttribute('aria-label')),
          flags: btns.map((b) => /gradient/.test(getComputedStyle(b).backgroundImage)), pressed: btns.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.lang),
          taps, muteOutside: !g.querySelector('.mute') && !!document.querySelector('#controls > .mute'), lang: document.documentElement.lang,
        };
      });
      assert.ok(s.kit, `${url}: the kit's switch`);
      assert.deepEqual(s.langs, ['ca', 'es', 'en'], `${url}: CA · ES · EN`);
      assert.deepEqual(s.labels, ['Català', 'Español', 'English'], `${url}: each says its own name`);
      assert.deepEqual(s.flags, [true, true, true], `${url}: each wears its flag`);
      assert.deepEqual(s.pressed, [s.lang], `${url}: the language in use is pressed`);
      assert.ok(s.muteOutside, `${url}: the mute button is beside the switch, not in it`);
      for (const [i, t] of s.taps.entries()) {
        assert.ok(t.w >= 44 && t.h >= 44, `${url}: ${s.langs[i]} takes a 44 × 44 tap (${t.w.toFixed(1)} × ${t.h.toFixed(1)})`);
        if (i) assert.ok(t.l >= s.taps[i - 1].r - 0.5, `${url}: ${s.langs[i]}'s tap does not overlap ${s.langs[i - 1]}'s`);
      }
      await fits(page, TOP, url);
    }
  });
}

// ---------- the speech bubbles (kit 1.5): the kit's .kit-bubble, the tail where the speaker is, steady from one line to three ----------
const SHORT = 'Hola!', LONG = 'Benvingudes al laboratori! Compte, que les pocions fan bombolles i el gat del costat vol tastar-les totes!';
// The tail's middle along its side, from the bubble's box, and whether the page fits.
const tailIn = (page, sel, text) => page.evaluate(([sel, text]) => {
  const b = document.querySelector(sel), target = b.querySelector('.req, #mission, #line') || b;
  target.textContent = text;
  const cs = getComputedStyle(b), t = getComputedStyle(b, '::before'), side = b.dataset.tail, r = b.getBoundingClientRect();
  const along = side === 'left' || side === 'right' ? parseFloat(t.top) + parseFloat(cs.borderTopWidth) : parseFloat(t.left) + parseFloat(cs.borderLeftWidth);
  const lines = Math.round((target === b ? b : target).getBoundingClientRect().height / parseFloat(getComputedStyle(target).lineHeight || 20));
  return { kit: b.classList.contains('kit-bubble'), side, along, top: r.top, height: r.height, lines, wide: document.documentElement.scrollWidth > innerWidth, content: t.content };
}, [sel, text]);
for (const [width, height, season] of [[360, 640, 'none'], [390, 844, 'christmas'], [360, 640, 'christmas']]) {
  await test(`bubble (kit 1.5): the twins' tail on the right twin's mouth, one line or four (${season})`, { width, height, motion: 'reduce' }, async (page) => {
    await hub(page, `${URL_}?season=${season}`);
    const seen = [];
    for (const text of [SHORT, LONG]) {
      const t = await tailIn(page, '#greeting', text);
      assert.ok(t.kit && t.side === 'left' && t.content === '""', 'the hub\'s bubble is the kit\'s, its tail on the left');
      assert.ok(!t.wide, `«${text.slice(0, 10)}»: nothing wider than the screen`);
      const { tail, mouth, gap } = await page.evaluate(() => {
        const b = document.getElementById('greeting'), r = b.getBoundingClientRect();
        const m = document.querySelector('#mascots .kid-b .face > :last-child').getBoundingClientRect(), face = document.querySelector('#mascots .kid-b circle[r="38"]').getBoundingClientRect();
        return { tail: r.top + parseFloat(getComputedStyle(b, '::before').top) + parseFloat(getComputedStyle(b).borderTopWidth), mouth: m.top + m.height / 2, gap: r.left - face.right };
      });
      assert.ok(Math.abs(tail - mouth) <= 8, `«${text.slice(0, 10)}»: the tail at ${tail.toFixed(1)}, the right twin's mouth at ${mouth.toFixed(1)}`);
      assert.ok(gap >= 12, `the bubble leaves the tail its room beside her face (${gap.toFixed(1)}px)`);
      seen.push(t);
    }
    assert.ok(seen[1].height > seen[0].height + 40, 'the long line takes more lines');
    assert.ok(Math.abs(seen[0].along - seen[1].along) < 0.5 && Math.abs(seen[0].top - seen[1].top) < 0.5, 'the bubble and its tail stay put from one line to four');
  });
}
// Every game whose character speaks in a bubble: the kit's, the tail on the side its speaker is, steady for a short and a long line.
const GAME_BUBBLES = [
  ['games/cheetah/index.html', null, '#home-say', 'left'],
  ['games/detective/index.html', null, '#owl-lobby-say', 'left'],
  ['games/potions/index.html', '.level', '#say', 'bottom'],
  ['games/clock/index.html', '.level', '#bubble', 'top'],
  ['games/shop/index.html', '.level', '#play .bubble', 'left'],
  ['games/calendar/index.html', '.level', '#bubble', 'left'],
  ['games/cards/index.html', null, '#setup-say', 'left'],
  ['games/press/index.html', null, '#say', 'left'],
];
for (const [width, height, text] of [[360, 640, 100], [390, 844, 100], [360, 640, 130]]) {
  await test('bubble (kit 1.5): every game\'s speech bubble is the kit\'s, its tail steady from one line to three, nothing sideways', { width, height, text, motion: 'reduce' }, async (page) => {
    for (const [path, start, sel, side] of GAME_BUBBLES) {
      await page.goto(URL_ + path);
      if (start) await page.locator(start).first().click();
      await page.locator(sel).waitFor();
      const a = await tailIn(page, sel, SHORT), b = await tailIn(page, sel, LONG);
      assert.ok(a.kit && a.side === side && a.content === '""', `${path}: the kit's bubble, its tail ${side} (${a.side})`);
      assert.ok(b.height > a.height, `${path}: the long line is longer`);
      assert.ok(Math.abs(a.along - b.along) < 0.5, `${path}: the tail stays put (${a.along} → ${b.along})`);
      assert.ok(!a.wide && !b.wide, `${path}: nothing wider than the screen`);
    }
  });
}

// ---------- La baralla de la Pica: setup, adult-plays-last, table, album, sideways (640×360 & 844×390) & Mellis rule ----------
const inViewport = (page, sels, where) => page.evaluate(([sels, where]) => {
  const bad = [], H = innerHeight, W = innerWidth;
  for (const sel of sels) {
    const el = document.querySelector(sel);
    if (!el) { bad.push(`${sel} missing`); continue; }
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) { bad.push(`${sel} zero-sized`); continue; }
    if (r.top < -1 || r.bottom > H + 1) bad.push(`${sel} outside height (${Math.round(r.top)}..${Math.round(r.bottom)} vs ${H})`);
    if (r.left < -1 || r.right > W + 1) bad.push(`${sel} outside width (${Math.round(r.left)}..${Math.round(r.right)} vs ${W})`);
  }
  return { bad, where };
}, [sels, where]).then(({ bad, where }) => assert.deepEqual(bad, [], where));

for (const [width, height, text, dark] of [
  [360, 640, 100, false], [360, 640, 130, true], [390, 844, 100, false],
  [640, 360, 100, true], [844, 390, 100, false],
]) {
  await test('cards: setup, table and album fit on phone sizes in light and dark', { width, height, text, dark, motion: 'reduce' }, async (page) => {
    await page.goto(`${URL_}games/cards/index.html`);
    await page.evaluate(() => {
      localStorage.setItem('mellis.cards.album', JSON.stringify({ w01: 1, s12: 2, d12: 1, i12: 2 }));
      localStorage.setItem('mellis.passport.family', JSON.stringify([
        { id: 'm1', e: '👧', name: 'Olivia' }, { id: 'm2', e: '👧🏻', name: 'Martina' }, { id: 'm3', e: '👩', name: 'Mama' },
      ]));
    });
    await page.reload();
    await page.locator('#start-btn').waitFor();
    await fits(page, [...TOP, '#start-btn', '#decks'], 'cards setup');
    // Start button must never overlap deck buttons
    const overlap = await page.evaluate(() => {
      const a = document.getElementById('start-btn').getBoundingClientRect();
      const b = document.getElementById('decks').getBoundingClientRect();
      return !(a.right <= b.left + 1 || a.left >= b.right - 1 || a.bottom <= b.top + 1 || a.top >= b.bottom - 1);
    });
    assert.equal(overlap, false, 'start button never covers decks');
    if (height <= 500) await inViewport(page, ['#start-btn', '#decks'], 'cards setup sideways above fold');
    assert.equal((await page.locator('#album-badge').innerText()).trim(), '4/48');
    // Open album and inspect all 4 tabs + card modal
    await page.locator('#album-btn').click();
    await page.locator('#album:not([hidden])').waitFor();
    assert.equal(await page.locator('#album-grid .album-cell').count(), 12, '12 cards on wonders tab');
    await fits(page, [...TOP, '#album-tabs'], 'cards album');
    await page.locator('#album-grid .album-cell:not([disabled])').first().click();
    await page.locator('#card-modal:not([hidden])').waitFor();
    await fits(page, ['#modal-close'], 'cards detail modal');
    if (height <= 500) await inViewport(page, ['#modal-name', '#modal-fact', '#modal-close'], 'cards modal sideways above fold');
    await page.locator('#modal-close').click();
    await page.locator('#album-back').click();
    // Start a 3-player game with adult-plays-last ON
    await page.locator('#start-btn').click();
    await page.locator('#play:not([hidden])').waitFor();
    await fits(page, ['#target-bar', '#hand-cards', '#play-btn'], 'cards table');
    if (text === 100) await inViewport(page, ['#target-bar', '#slots', '#hand-cards', '#play-btn'], 'cards table above fold');
    // Teammates' names are not cut to 1-2 letters
    const mateNames = await page.locator('#teammates .mate-who').allInnerTexts();
    assert.ok(mateNames.some((n) => n.includes('Martina') || n.includes('Olivia')), `full teammate names shown (${mateNames.join(', ')})`);
    assert.ok(await page.locator('#turn-tabs .turn-tab.locked').count() === 1, 'adult seat is locked until kids place');
    // Place kid 1 and kid 2 cards -> adult unlocks
    await page.locator('#hand-cards [data-hand]').first().click();
    await page.locator('#hand-cards [data-hand]').first().click();
    assert.equal(await page.locator('#turn-tabs .turn-tab.locked').count(), 0, 'adult seat unlocks once kids placed');
    await page.locator('#hand-cards [data-hand]').first().click();
    assert.ok(!(await page.locator('#play-btn').isDisabled()), 'Juguem! enabled once all 3 slots filled');
  });
}

const parseNumCard = (txt) => ({ num: +(txt.match(/\d+/) || [0])[0], suit: (txt.match(/🌋|🦕|🚀|💡/) || [''])[0] });
const matchesNumTarget = (title, pair) => {
  const [a, b] = pair;
  const sumM = title.match(/(\d+)/);
  if (/Sumau|Sumad|Add up/i.test(title) && sumM) return a.num + b.num === +sumM[1];
  if (/seguits|seguidos|in a row/i.test(title)) return Math.abs(a.num - b.num) === 1;
  if (/mateix color|mismo color|same colour/i.test(title)) return a.suit === b.suit;
  if (/d’un color|distintos|different/i.test(title)) return a.suit !== b.suit;
  if (/parells|pares|even/i.test(title)) return a.num % 2 === 0 && b.num % 2 === 0;
  if (/senars|impares|odd/i.test(title)) return a.num % 2 === 1 && b.num % 2 === 1;
  if (/iguals|iguales|matching/i.test(title)) return a.num === b.num;
  return false;
};

for (const [width, height, dark] of [[360, 640, false], [640, 360, true]]) {
  await test('cards: Pica tap quip, Market swap, full 5-target round, 3-tap foil pack rip and 3D flips into album', { width, height, dark, motion: 'reduce' }, async (page) => {
    await page.goto(`${URL_}games/cards/index.html`);
    await page.evaluate(() => { localStorage.removeItem('mellis.cards.album'); });
    await page.reload();
    await page.locator('#start-btn').waitFor();
    // Tapping Pica drops a magpie quip
    const beforeSay = (await page.locator('#setup-say').innerText()).trim();
    await page.locator('#pica-setup').click();
    assert.notEqual((await page.locator('#setup-say').innerText()).trim(), beforeSay, 'Pica says a quip when tapped');
    // Switch to 2 players (deselect 3rd chip) for fast full-round playtest on Numbers deck
    await page.locator('#family-chips .fam-chip.on').last().click();
    await page.locator('#start-btn').click();
    await page.locator('#play:not([hidden])').waitFor();
    // Test Market swap: tap market card 0 then hand card 0
    const m0Before = parseNumCard(await page.locator('#market-cards [data-market="0"]').innerText());
    const h0Before = parseNumCard(await page.locator('#hand-cards [data-hand="0"]').innerText());
    await page.locator('#market-cards [data-market="0"]').click();
    await page.locator('#hand-cards [data-hand="0"]').click();
    assert.deepEqual(parseNumCard(await page.locator('#hand-cards [data-hand="0"]').innerText()), m0Before, 'Market card moved to hand');
    assert.deepEqual(parseNumCard(await page.locator('#market-cards [data-market="0"]').innerText()), h0Before, 'Hand card moved to market');
    // Swap back so original deal is intact, then solve all 5 targets!
    await page.locator('#market-cards [data-market="0"]').click();
    await page.locator('#hand-cards [data-hand="0"]').click();

    for (let t = 0; t < 5; t++) {
      await page.waitForFunction((n) => document.querySelector('#target-sub')?.textContent.includes(`${n}/5`), t + 1, { timeout: 6000 });
      const title = (await page.locator('#target-title').innerText()).trim();
      const p0Hand = (await page.locator('#hand-cards [data-hand]').allInnerTexts()).map(parseNumCard);
      const market = (await page.locator('#market-cards [data-market]').allInnerTexts()).map(parseNumCard);
      const p1Hand = (await page.locator('#teammates .mini-pill').allInnerTexts()).map(parseNumCard);
      let plan = null;
      for (let i = 0; i < p0Hand.length && !plan; i++) {
        for (let j = 0; j < p1Hand.length && !plan; j++) {
          if (matchesNumTarget(title, [p0Hand[i], p1Hand[j]])) plan = { swap: null, i, j };
        }
      }
      if (!plan) {
        for (let hi = 0; hi < p0Hand.length && !plan; hi++) {
          for (let mi = 0; mi < market.length && !plan; mi++) {
            for (let j = 0; j < p1Hand.length && !plan; j++) {
              if (matchesNumTarget(title, [market[mi], p1Hand[j]])) plan = { swap: { p: 0, hi, mi }, i: hi, j };
            }
          }
        }
      }
      if (!plan) {
        for (let i = 0; i < p0Hand.length && !plan; i++) {
          for (let hj = 0; hj < p1Hand.length && !plan; hj++) {
            for (let mi = 0; mi < market.length && !plan; mi++) {
              if (matchesNumTarget(title, [p0Hand[i], market[mi]])) plan = { swap: { p: 1, hi: hj, mi }, i, j: hj };
            }
          }
        }
      }
      assert.ok(plan, `Target ${t + 1} (${title}) must be solvable from visible hands + market`);
      if (plan.swap && plan.swap.p === 0) {
        await page.locator(`#market-cards [data-market="${plan.swap.mi}"]`).click();
        await page.locator(`#hand-cards [data-hand="${plan.swap.hi}"]`).click();
      }
      await page.locator(`#hand-cards [data-hand="${plan.i}"]`).click();
      if (plan.swap && plan.swap.p === 1) {
        await page.locator(`#market-cards [data-market="${plan.swap.mi}"]`).click();
        await page.locator(`#hand-cards [data-hand="${plan.swap.hi}"]`).click();
      }
      await page.locator(`#hand-cards [data-hand="${plan.j}"]`).click();
      await page.locator('#play-btn:not([disabled])').click();
    }

    // Foil booster pack arrives with 3 stars!
    await page.locator('#pack:not([hidden])').waitFor({ timeout: 6000 });
    await fits(page, ['#rip-btn'], 'cards foil pack');
    await inViewport(page, ['#rip-btn'], 'cards foil pack above fold');
    // 3-tap cooperative countdown rip: 1 -> 2 -> 3 RIP!
    await page.locator('#rip-btn').click();
    await page.locator('#rip-btn').click();
    await page.locator('#rip-btn').click();
    await page.locator('#pack-cards:not([hidden]) .flip-wrap').first().waitFor({ timeout: 5000 });
    assert.equal(await page.locator('#pack-cards .flip-wrap').count(), 3, '3-star pack reveals 3 Wonder Cards');
    // Flip all 3 Wonder Cards
    for (let i = 0; i < 3; i++) await page.locator(`#pack-cards .flip-wrap[data-pack-i="${i}"]`).click();
    await page.locator('#pack-fact:not([hidden])').waitFor();
    await page.locator('#pack-actions:not([hidden])').waitFor();
    await fits(page, ['#pack-album-btn', '#pack-again'], 'cards pack flipped');
    await inViewport(page, ['#pack-cards', '#pack-again', '#pack-album-btn'], 'cards pack flipped above fold');
    // Fly into Album and verify 3 cards saved (including 1 golden foil!)
    await page.locator('#pack-album-btn').click();
    await page.locator('#album:not([hidden])').waitFor();
    const album = await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.cards.album') || '{}'));
    assert.equal(Object.keys(album).length, 3, '3 Wonder Cards saved in mellis.cards.album');
    assert.ok(Object.values(album).includes(2), '3-star pack includes at least 1 Golden Foil card');
  });
}

await test('cards: Mellis rule 1st miss bounces back, 2nd miss reveals valid combo without awarding, 0 hearts restarts fresh', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}games/cards/index.html`);
  await page.locator('#family-chips .fam-chip.on').last().click(); // 2 players
  await page.locator('#start-btn').click();
  await page.locator('#play:not([hidden])').waitFor();

  const pickWrongPair = async () => {
    const title = (await page.locator('#target-title').innerText()).trim();
    const p0Hand = (await page.locator('#hand-cards [data-hand]').allInnerTexts()).map(parseNumCard);
    const p1Hand = (await page.locator('#teammates .mini-pill').allInnerTexts()).map(parseNumCard);
    for (let i = 0; i < p0Hand.length; i++) {
      for (let j = 0; j < p1Hand.length; j++) {
        if (!matchesNumTarget(title, [p0Hand[i], p1Hand[j]])) return [i, j];
      }
    }
    return null;
  };

  // Ensure Target 1 has a wrong combo available (if a rare deal had all pairs valid, restart)
  let wrong = await pickWrongPair();
  for (let tries = 0; !wrong && tries < 5; tries++) {
    await page.locator('#back-btn').click();
    await page.locator('#start-btn').click();
    await page.locator('#play:not([hidden])').waitFor();
    wrong = await pickWrongPair();
  }
  assert.ok(wrong, 'found a wrong pair on Target 1');

  // 1st miss -> breaks heart 1, 2s pause, no hint, cards bounce back
  await page.locator(`#hand-cards [data-hand="${wrong[0]}"]`).click();
  await page.locator(`#hand-cards [data-hand="${wrong[1]}"]`).click();
  await page.locator('#play-btn:not([disabled])').click();
  await page.waitForFunction(() => document.querySelectorAll('#hearts .lost').length === 1, null, { timeout: 4000 });
  await page.waitForFunction(() => document.querySelectorAll('#slots .filled').length === 0, null, { timeout: 4000 });
  assert.ok(await page.locator('#reveal-bar').isHidden(), '1st miss shows no hint/reveal');
  assert.ok((await page.locator('#target-sub').innerText()).includes('1/5'), 'still on Target 1 after 1st miss');

  // 2nd miss on same target -> reveals valid combo, marks target missed (pouch stays 0/5), advances to Target 2
  await page.locator(`#hand-cards [data-hand="${wrong[0]}"]`).click();
  await page.locator(`#hand-cards [data-hand="${wrong[1]}"]`).click();
  await page.locator('#play-btn:not([disabled])').click();
  await page.locator('#reveal-bar:not([hidden])').waitFor({ timeout: 5000 });
  assert.ok(await page.locator('#slots .slot.bad').count() >= 1, '2nd miss highlights mismatched slot(s)');
  assert.equal((await page.locator('#pouch-count').innerText()).trim(), '0/5', 'missed target is NOT awarded to pack pouch');
  await page.waitForFunction(() => document.querySelector('#target-sub')?.textContent.includes('2/5'), null, { timeout: 5000 });
  assert.equal(await page.locator('#progress .pip.missed').count(), 1, 'Target 1 pip marked missed (not gold)');

  // 3rd miss (0 hearts) -> silly-sad twins overlay -> fresh deal with 3 hearts and 1/5!
  const wrong2 = await pickWrongPair();
  assert.ok(wrong2, 'found a wrong pair on Target 2');
  await page.locator(`#hand-cards [data-hand="${wrong2[0]}"]`).click();
  await page.locator(`#hand-cards [data-hand="${wrong2[1]}"]`).click();
  await page.locator('#play-btn:not([disabled])').click();
  await page.locator('#mellis-rule .out:not([hidden]) .out-btn').waitFor({ timeout: 5000 });
  await page.locator('#mellis-rule .out .out-btn').click();
  await page.waitForFunction(() => document.querySelectorAll('#hearts .lost').length === 0, null, { timeout: 4000 });
  assert.ok((await page.locator('#target-sub').innerText()).includes('1/5'), 'restarted at Target 1/5 with 3 hearts');
  assert.equal((await page.locator('#pouch-count').innerText()).trim(), '0/5', 'pack pouch reset to 0/5');
});

// ---------- El conte desendreçat: repairing a book she has read (games/reading/repair.js) ----------
const READING = `${URL_}games/reading/index.html`;
const shelfWith = (page, books, { done, gold = [], lang = 'ca' } = {}) => page.addInitScript(([books, done, gold, lang]) => {
  if (sessionStorage.getItem('test.shelf')) return;
  sessionStorage.setItem('test.shelf', '1');
  localStorage.setItem('mellis.lang', lang);
  localStorage.setItem('mellis.reading.done', JSON.stringify(done));
  localStorage.setItem('mellis.reading.gold', JSON.stringify(gold));
  if (books) localStorage.setItem('mellis.reading.books', JSON.stringify(books));
}, [books, done || Object.keys(books), gold, lang]);
const savedBooks = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('mellis.reading.books') || '{}'));
const stage = (page, s) => page.waitForFunction((s) => document.getElementById('repair').dataset.stage === s && document.getElementById('bind').hidden && !document.getElementById('repair').hidden, s, { timeout: 9000 });
const stripsNow = (page) => page.locator('.strip').evaluateAll((all) => all.map((e) => +e.dataset.strip));
const shortTexts = (page) => page.locator('.strip .s-text').allInnerTexts();
const lives = (page, box = '#r-hearts') => page.locator(`${box} span:not(.lost)`).count();
async function putInOrder(page, want = [0, 1, 2, 3]) { // by tapping: the strip on a place, then the one that goes there
  for (let i = 0; i < 4; i++) {
    const now = await stripsNow(page);
    if (now[i] === want[i]) continue;
    await page.locator('.strip').nth(i).click();
    await page.locator(`.strip[data-strip="${want[i]}"]`).click();
    await page.waitForTimeout(360);
  }
  assert.deepEqual(await stripsNow(page), want, 'tapping two strips swaps them');
}
// No word is cut in two by a narrow column: every word takes a single line
async function unbroken(page, selector) {
  const cut = await page.locator(selector).evaluateAll((all) => all.flatMap((el) => {
    const out = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) for (const m of n.data.matchAll(/[\p{L}\d']+/gu)) {
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      if (new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size > 1) out.push(m[0]);
    }
    return out;
  }));
  assert.deepEqual(cut, [], 'no word is broken');
}
async function useWords(page, words = [0, 0]) { // the word for each gap, in the page's order (0 = the right one)
  for (const w of words) { await page.locator(`.word[data-word="${w}"]`).click(); await page.waitForFunction(() => !document.querySelector('.fly, .mellis-fly')); await page.waitForTimeout(420); }
  await stage(page, 'look');
}

await test('repair: a whole story read aloud, the offer, the repair by tapping, her own voice in the pop-up, the golden binding', { width: 360, height: 640 }, async (page) => {
  await page.addInitScript(() => {
    localStorage.setItem('mellis.muted', '0');
    // a voice that never stops for breath, and a clock eight times faster for the voice meter
    navigator.mediaDevices.getUserMedia = async () => { const c = new AudioContext(), o = c.createOscillator(), g = c.createGain(), d = c.createMediaStreamDestination(), l = c.createOscillator(), lg = c.createGain();
      g.gain.value = .3; l.frequency.value = 2; lg.gain.value = .3; l.connect(lg).connect(g.gain); l.start(); o.connect(g).connect(d); o.start(); return d.stream; };
    const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window);
    performance.now = () => now() * 8;
    window.requestAnimationFrame = (f) => raf((t) => f(t * 8));
  });
  await page.goto(READING);
  await page.locator('.book[data-id="dragon"]').click();
  for (const to of ['a', 'e1', '#quiz']) {
    await page.locator('#mic').click();
    await page.locator('#after:not([hidden])').waitFor({ timeout: 20000 });
    await page.locator('#listen:not([hidden])').waitFor();
    await page.locator(`.choice[data-to="${to}"]`).click();
  }
  await page.locator('.answer[data-i="0"]').click();
  await page.locator('#win:not([hidden])').waitFor();
  assert.deepEqual((await savedBooks(page)).dragon.path, ['start', 'a', 'e1'], 'the branch she read is saved');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.reading.done'))), ['dragon'], 'the book is hers before any repair');
  await onScreen(page, '#messy, #win .big-btn', 'story finished');
  await fits(page, ['#messy', '#win .win-box'], 'story finished');
  await page.locator('#messy').click();
  await page.locator('#bind.gust').waitFor();
  await stage(page, 'order');
  const texts = await shortTexts(page);
  const theirs = await page.evaluate(() => MELLIS_REPAIR.sheet('dragon', ['start', 'a', 'e1'], 'A').strips.map((s) => MELLIS_REPAIR.parse(s.text.ca).short));
  assert.deepEqual(texts.slice().sort(), theirs.slice().sort(), 'the strips of the branch she read');
  assert.notDeepEqual(await stripsNow(page), [0, 1, 2, 3], 'never handed over in order');
  await page.waitForTimeout(900);
  await onScreen(page, '.strip, #r-ordered', 'the four pages');
  await putInOrder(page);
  await page.locator('#r-ordered').click();
  assert.equal(await page.locator('.word').count(), 3);
  await onScreen(page, '.word, .gap', 'the words');
  await useWords(page);
  await onScreen(page, '.r-line, #r-close', 'the whole little story');
  await page.locator('#r-close').click();
  await page.locator('#bind.snap.r3').waitFor();
  await page.waitForFunction(() => document.getElementById('repair').dataset.stage === 'pop');
  await page.locator('.my-voice').waitFor();
  assert.equal(await page.locator('.cast .act').count() > 0, true, 'characters stand up');
  await page.waitForFunction(() => +document.getElementById('theatre').style.getPropertyValue('--loud') > .3); // they move with her voice…
  await page.locator('#theatre[data-moment]').waitFor();           // …and something happens halfway
  await page.locator('.sign').waitFor({ timeout: 40000 });
  await page.locator('#rwin:not([hidden])').waitFor({ timeout: 40000 }); // her voice turns the pages by itself
  const { fixed } = (await savedBooks(page)).dragon;
  assert.deepEqual(fixed, { path: ['start', 'a', 'e1'], sheet: 'A', stars: 3 });
  await onScreen(page, '#rwin .big-btn', 'restored');
  await page.locator('#rwin-shelf').click();
  await page.locator('#books .book.restored.r3[data-id="dragon"]').waitFor();
  await page.waitForTimeout(900);
  await page.locator('.fix[data-fix="dragon"]').click();
  await stage(page, 'pop');
  await page.locator('.my-voice').waitFor(); // still in memory
  await page.evaluate(() => Mellis.setMuted(true));
  await page.waitForFunction(() => !document.querySelector('.my-voice')); // muted: the voice stops and her finger turns the pages
  while (!await page.locator('.sign').count()) { await page.locator('#pop-next').click(); await page.waitForTimeout(60); }
  await page.locator('#pop-next').click();                          // the last ➡️ needs no waiting for the bows
  await page.locator('#rwin:not([hidden])').waitFor({ timeout: 1000 });
  await page.reload();
  await page.evaluate(() => Mellis.setMuted(false));
  await page.locator('.fix[data-fix="dragon"]').click();
  await stage(page, 'pop');
  assert.equal(await page.locator('.my-voice').count(), 0, 'her voice is never saved');
  // somebody hides in the first scene: found, that friend stays to the end; then everybody bows and the book closes by itself
  await page.waitForTimeout(1500);                                  // the scene stands up
  assert.ok((await page.locator('.sur').boundingBox()).width >= 44);
  await page.locator('.sur').click({ force: true });
  await page.locator('.friend').waitFor();
  for (let i = 0; i < 4; i++) { assert.equal(await page.locator('#r-dots .done').count(), i); assert.equal(await page.locator('.sc:not(.out) .friend').count(), 1); await page.locator('#pop-next').click(); await page.waitForTimeout(60); }
  assert.equal(await page.locator('.sign').innerText(), 'Fi!');
  await page.locator('#bind.snap.r3').waitFor();
  await page.locator('#rwin:not([hidden])').waitFor();
});

await test('repair: a strip can be dragged to its place, with a finger too', { width: 390, height: 844 }, dragStrips);
await test('repair: strips are dragged with big text on the smallest phone too', { width: 360, height: 640, text: 130 }, dragStrips);
async function dragStrips(page, ctx) {
  await shelfWith(page, { dragon: { path: ['start', 'b', 'e2'], sheet: 'B' } });
  await page.goto(READING);
  await page.locator('.fix').click();
  await stage(page, 'order');
  await page.waitForTimeout(1100);
  const move = async (from, to, touch) => {
    const a = await page.locator('.strip').nth(from).boundingBox(), b = await page.locator('.strip').nth(to).boundingBox();
    const before = await stripsNow(page), x = a.x + 150, y0 = a.y + a.height / 2, y1 = b.y + b.height / 2;
    const cdp = touch && await ctx.newCDPSession(page), pt = (y) => ({ touchPoints: [{ x, y }] });
    if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', ...pt(y0) }); else { await page.mouse.move(x, y0); await page.mouse.down(); }
    for (let i = 1; i <= 24; i++) {
      const y = y0 + (y1 - y0) * i / 24;
      if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', ...pt(y) }); else await page.mouse.move(x, y);
      await page.waitForTimeout(16);
    }
    if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else await page.mouse.up();
    await page.waitForTimeout(400);
    const want = before.slice(); want.splice(to, 0, want.splice(from, 1)[0]);
    assert.deepEqual(await stripsNow(page), want, `dragged from ${from} to ${to}${touch ? ' by touch' : ''}`);
    assert.equal(await page.locator('.strip.drag, .strip.up').count(), 0, 'let go');
  };
  await move(0, 3); await move(2, 1); await move(3, 0, true); await move(0, 2, true);
  await putInOrder(page); // and tapping still works after it
}

await test('repair: the Mellis rule: no hint on the 1st miss, the 2nd shows it and she reads again, 0 hearts brings other questions, then another book', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await shelfWith(page, { dragon: { path: ['start', 'a', 'e1'], q: 0 }, alien: { path: ['start', 'b', 'e2'] } });
  await page.goto(READING);
  await page.locator('.fix[data-fix="dragon"]').click();
  await stage(page, 'order');
  const first = await shortTexts(page);
  const again = () => page.waitForFunction(() => document.getElementById('repair').dataset.stage === 'look' && document.getElementById('bind').hidden && document.getElementById('r-say').textContent.includes("no es tanca bé"), null, { timeout: 9000 });
  // wrong order and a wrong word: only one heart, and nothing says which or how many
  await putInOrder(page, [1, 0, 2, 3]);
  await page.locator('#r-ordered').click();
  await useWords(page, [0, 1]); // the page's order: the first gap is strip 0's, the second strip 3's
  await page.locator('#r-close').click();
  await again();
  assert.equal(await lives(page), 2);
  assert.equal(await page.locator('.reveal, .wrong, .bad').count(), 0, 'the 1st miss marks nothing');
  assert.deepEqual(await page.locator('.r-line').evaluateAll((l) => l.map((e) => +e.dataset.line)), [1, 0, 2, 3], 'her page as she left it');
  // the same order again: shown. The word is a question of its own (its 1st miss: a heart)
  await page.locator('#r-close').click();
  await stage(page, 'show');
  assert.equal(await lives(page), 1);
  assert.deepEqual(await stripsNow(page), [0, 1, 2, 3], 'the 2nd miss shows the order');
  await page.evaluate(() => Mellis.setLang('es')); // the language can change at any point
  assert.equal(await page.locator('#r-say').innerText(), 'Mira: el cuento iba así.');
  await page.evaluate(() => Mellis.setLang('ca'));
  // after it she is back at her page: she can read it again and change the words, and she closes the book herself
  await page.locator('#r-shown').click();
  await stage(page, 'look');
  assert.equal(await lives(page), 1, 'nothing is marked by itself');
  assert.deepEqual(await page.locator('.r-line').evaluateAll((l) => l.map((e) => +e.dataset.line)), [0, 1, 2, 3]);
  await page.locator('.gap').last().click();
  await page.locator('.word[data-word="2"]').click();
  await stage(page, 'look');
  await page.locator('#r-close').click();
  await page.locator('#mellis-rule .out:not([hidden]) .out-btn').waitFor({ timeout: 9000 });
  await page.locator('#mellis-rule .out .out-btn').click();
  await stage(page, 'order');
  assert.equal(await lives(page), 3);
  const second = await shortTexts(page);
  assert.deepEqual(second.filter((t) => first.includes(t)), [], 'other strips of the same book after 0 hearts');
  assert.equal((await savedBooks(page)).dragon.fixed, undefined, 'nothing is restored yet');
  assert.deepEqual((await savedBooks(page)).dragon.path, ['start', 'a', 'e1']);
  // both sheets of this book without hearts: another book she has read
  const lose = async () => {
    await putInOrder(page, [1, 0, 2, 3]);
    await page.locator('#r-ordered').click();
    await useWords(page, [1, 1]);
    await page.locator('#r-close').click(); await again();
    await page.locator('#r-close').click(); await stage(page, 'show');
    await page.locator('#r-shown').click(); await stage(page, 'look');
    await page.locator('#r-close').click();
    await page.locator('#mellis-rule .out:not([hidden]) .out-btn').waitFor({ timeout: 9000 });
    await page.locator('#mellis-rule .out .out-btn').click();
    await stage(page, 'order');
  };
  await lose();
  await page.locator('#r-ordered').click();
  assert.equal(await page.locator('.r-title').innerText(), 'La pizza de l\'espai', 'another book she has read');
  // two misses on a word: it is shown, and the book closes with the hearts that are left
  await page.locator('.gap').first().waitFor();
  await useWords(page, [0, 0]);
  await page.locator('#r-reorder').click();
  await putInOrder(page);
  await page.locator('#r-ordered').click();
  await stage(page, 'look');
  await page.locator('.gap').first().click();
  await page.locator('.word[data-word="2"]').click();
  await stage(page, 'look');
  await page.locator('#r-close').click(); await again();
  await page.locator('#r-close').click(); await stage(page, 'show');
  assert.equal(await page.locator('.gap.reveal').count(), 1);
  await page.locator('#r-shown').click();
  await stage(page, 'look');
  await page.locator('#r-close').click();
  await stage(page, 'pop');
  assert.equal((await savedBooks(page)).alien.fixed.stars, 1, 'hearts left = stars');
  for (let i = 0; i < 4; i++) { await page.locator('#pop-next').click(); await page.waitForTimeout(40); }
  await page.locator('#rwin:not([hidden])').waitFor();
  assert.equal(await page.locator('#rwin-text').innerText(), 'Llibre restaurat!');
  await page.locator('#rwin-shelf').click();
  await page.locator('#books .book.restored.r1[data-id="alien"]').waitFor();
});

await test('repair: with only one book, each restart changes the strips, and in Catalan the words too the second time round', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await shelfWith(page, { robot: { path: ['start', 'p2', 'a1', 'a2', 'e1'] } });
  await page.goto(READING);
  await page.locator('#tab-long').click();
  await page.locator('.fix').click();
  const seen = [];
  for (const sheet of ['A', 'B', 'A2', 'B2']) {
    await stage(page, 'order');
    assert.equal((await savedBooks(page)).robot.sheet, sheet);
    await putInOrder(page, [1, 0, 2, 3]);
    await page.locator('#r-ordered').click();
    await useWords(page, [0, 0]);
    seen.push((await page.locator('.gap').allInnerTexts()).join());
    if (sheet === 'B2') break;
    await page.locator('.gap').first().click(); await page.locator('.word[data-word="1"]').click(); await stage(page, 'look');
    await page.locator('.gap').last().click(); await page.locator('.word[data-word="1"]').click(); await stage(page, 'look');
    await page.locator('#r-close').click();
    await page.waitForFunction(() => document.getElementById('bind').hidden && document.getElementById('r-say').textContent.includes('no es tanca bé'), null, { timeout: 9000 });
    await page.locator('#r-close').click(); await stage(page, 'show');
    await page.locator('#r-shown').click(); await stage(page, 'look');
    await page.locator('#r-close').click();
    await page.locator('#mellis-rule .out:not([hidden]) .out-btn').waitFor({ timeout: 9000 });
    await page.locator('#mellis-rule .out .out-btn').click();
  }
  assert.equal(new Set(seen).size, 4, `the missing words change every time: ${seen.join(' / ')}`);
});

await test('repair: a coherent order that is not the story\'s own is right too', { width: 390, height: 844, motion: 'reduce' }, async (page) => {
  await shelfWith(page, { fridge: { path: ['start', 'p2', 'a1', 'a2', 'e1'], sheet: 'A' } });
  await page.goto(READING);
  await page.locator('#tab-long').click();
  await page.locator('.fix').click();
  await stage(page, 'order');
  const other = await page.evaluate(() => MELLIS_REPAIR.sheet('fridge', ['start', 'p2', 'a1', 'a2', 'e1'], 'B').orders[1]);
  await putInOrder(page, other);
  await page.locator('#r-ordered').click();
  await useWords(page);
  await page.locator('#r-close').click();
  await stage(page, 'pop');
  assert.equal((await savedBooks(page)).fridge.fixed.stars, 3);
});

await test('repair: a shelf from before the branches were saved: she says what happened (or reads it again), and keeps every book and star', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await shelfWith(page, null, { done: ['dragon', 'robot'], gold: ['robot'] });
  await page.goto(READING);
  assert.equal(await page.locator('.fix').count(), 1, 'only a book she has read can be repaired');
  await page.locator('#tab-long').click();
  assert.equal(await page.locator('.book.golden').count(), 1);
  await page.locator('.fix[data-fix="robot"]').click();
  await stage(page, 'pick');
  await onScreen(page, '#r-picked, .choice', 'what happened?');
  assert.ok(await page.locator('#r-picked').isDisabled());
  await page.locator('.choice[data-to="b1"]').click();
  await page.locator('.choice[data-to="e2"]').click();
  await page.locator('#r-picked').click();
  await stage(page, 'order');
  assert.deepEqual((await savedBooks(page)).robot.path, ['start', 'p2', 'b1', 'b2', 'e2']);
  await page.locator('#r-back').click();
  await page.locator('.fix[data-fix="robot"]').click();
  await stage(page, 'order'); // asked only once
  await page.locator('#r-back').click();
  await page.locator('#tab-short').click();
  await page.locator('.fix[data-fix="dragon"]').click();
  await stage(page, 'pick');
  await page.locator('#r-read').click();
  await page.locator('#read:not([hidden]) #mic').waitFor();
  assert.deepEqual(await page.evaluate(() => [localStorage.getItem('mellis.reading.done'), localStorage.getItem('mellis.reading.gold')]), ['["dragon","robot"]', '["robot"]']);
  // odd saved data never breaks the shelf
  await page.evaluate(() => localStorage.setItem('mellis.reading.books', '{"dragon":{"path":["start","zz"],"fixed":{"path":["x"],"sheet":"C","stars":9}},"robot":7}'));
  await page.reload();
  assert.equal(await page.locator('.book.restored').count(), 0);
  await page.locator('.fix[data-fix="dragon"]').click();
  await stage(page, 'pick');
});

await test('reading: a shown answer or no hearts left brings another question, and never the story again', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = async () => { throw new Error('no'); }; });
  await page.goto(READING);
  await page.locator('.book[data-id="sock"]').click();
  await page.locator('#mic').click(); // no microphone: her word is enough
  for (const to of ['b', 'e2', '#quiz']) { await page.locator('#mic').click(); await page.locator(`.choice[data-to="${to}"]`).click(); }
  const q = () => page.locator('#q').innerText(), changed = (was) => page.waitForFunction((w) => document.getElementById('q').textContent !== w, was, { timeout: 9000 });
  const q1 = await q();
  await page.locator('.answer[data-i="1"]').click();
  await page.waitForFunction(() => document.querySelectorAll('#hearts .lost').length === 1);
  await page.waitForTimeout(2300);
  assert.equal(await page.locator('.answer.reveal').count(), 0, 'the 1st miss shows nothing');
  await page.locator('.answer[data-i="2"]').click();
  await page.locator('.answer.reveal').waitFor({ timeout: 9000 });
  await changed(q1);
  const q2 = await q();
  assert.equal(await lives(page, '#hearts'), 1);
  await page.locator('.answer[data-i="1"]').click();
  await page.locator('#mellis-rule .out:not([hidden]) .out-btn').waitFor({ timeout: 9000 });
  await page.locator('#mellis-rule .out .out-btn').click();
  await changed(q2);
  const q3 = await q();
  assert.equal(new Set([q1, q2, q3]).size, 3, 'three different questions');
  assert.ok(await page.locator('#read').isHidden(), 'she does not read the story again');
  assert.equal(await lives(page, '#hearts'), 3);
  await page.locator('.answer[data-i="0"]').click();
  await page.locator('#win:not([hidden])').waitFor();
  assert.deepEqual((await savedBooks(page)).sock, { q: 2, path: ['start', 'b', 'e2'] });
  await page.locator('#to-shelf').click(); // the repair is never forced
  assert.equal(await page.locator('#books .book[data-id="sock"] .b-done').count(), 1);
});

for (const [width, height, dark, text, lang, id, path] of [[360, 640, false, 100, 'ca', 'fridge', 'start-p2-b1-b2-e2'], [360, 640, true, 130, 'es', 'fridge', 'start-p2-a1-a2-e1'], [390, 844, true, 100, 'en', 'umbrella', 'start-a-e1'],
  [390, 844, false, 160, 'ca', 'dragon', 'start-a-e2'], [360, 640, true, 130, 'ca', 'robot', 'start-p2-b1-b2-e1'], [390, 844, true, 100, 'ca', 'sock', 'start-a-e2'], [412, 915, false, 100, 'es', 'sock', 'start-b-e1'], [640, 360, false, 100, 'ca', 'alien', 'start-a-e1'], [844, 390, true, 100, 'en', 'robot', 'start-p2-a1-a2-e1']]) {
  await test('repair: every screen fits, with its main action in sight', { width, height, dark, text, motion: 'reduce' }, async (page) => {
    await shelfWith(page, { [id]: { path: path.split('-'), sheet: 'B' } }, { done: ['dragon', 'sock', 'fridge', id], lang });
    await page.goto(READING);
    if (path.split('-').length > 3) await page.locator('#tab-long').click();
    await fits(page, ['.book .b-title', '.fix', '.tab'], 'shelf');
    await page.locator(`.fix[data-fix="${id}"]`).click();
    await stage(page, 'order');
    await fits(page, ['.r-say', '.strip', '.strip .s-text', '#r-ordered'], 'the pages');
    await onScreen(page, '.strip, #r-ordered', 'the pages'); // the four of them in view, with big text too
    await unbroken(page, '.strip .s-text');
    await putInOrder(page);
    await page.locator('#r-ordered').click();
    for (const l of ['ca', 'es', 'en', lang]) {
      await page.evaluate((l) => Mellis.setLang(l), l);
      await fits(page, ['.r-say', '.r-page', '.r-line .s-text', '.word'], `the words, ${l}`);
      await onScreen(page, '.word, .gap.on, .r-line', `the words, ${l}`);
      await unbroken(page, '.r-line .s-text, .word');
    }
    await useWords(page);
    await fits(page, ['.r-page', '#r-close', '#r-reorder'], 'the whole story');
    await onScreen(page, '.r-line, #r-close, #r-reorder', 'the whole story');
    const touch = await page.locator('.gap').evaluateAll((all) => all.map((g) => { const r = g.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return [-20, 20].every((d) => document.elementFromPoint(x, y + d) === g); }));
    assert.deepEqual(touch, [true, true], 'a word is at least 40 px high for a finger');
    await page.locator('#r-close').click();
    await stage(page, 'pop');
    for (let i = 0; i < 4; i++) {
      await page.waitForTimeout(80);
      await fits(page, ['.cap', '#pop-next'], 'the pop-up book');
      await onScreen(page, '.cap, #pop-next, .sc:not(.out) .cast .act', 'the pop-up book');
      const [floor, words] = await page.evaluate(() => ['.sc:not(.out) .floor', '.cap'].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.right, y: r.bottom, l: r.left, t: r.top }; }));
      assert.ok(floor.y < words.t || floor.x < words.l + 8, 'the book never covers her words');
      await page.locator('#pop-next').click();
    }
    await page.locator('#rwin:not([hidden])').waitFor();
    await fits(page, ['#rwin .win-box', '#rwin .big-btn'], 'restored');
    if (text === 100) await onScreen(page, '#rwin .big-btn', 'restored');
  });
}

// What moves in the pop-up, watched frame by frame through a whole book: 1 fountain, 2 spotlight, 3 parade, 4 fountain, the curtain call.
for (const [width, height, font, id, path, sheet] of [[360, 640, 19, 'dragon', 'start-a-e1', 'A'], [390, 844, 21, 'fridge', 'start-p2-b1-b2-e2', 'B'], [640, 360, 19, 'umbrella', 'start-b-e2', 'B']]) {
  await test('repair: in the pop-up nothing widens the page or covers 🏠, the stage is never empty, the friend covers nobody', { width, height }, async (page) => {
    await shelfWith(page, { [id]: { path: path.split('-'), fixed: { path: path.split('-'), sheet, stars: 3 } } });
    await page.addInitScript(() => localStorage.setItem('mellis.muted', '1'));
    await page.goto(READING);
    if (path.split('-').length > 3) await page.locator('#tab-long').click();
    await page.locator(`.fix[data-fix="${id}"]`).click();
    await stage(page, 'pop');
    for (let i = 0; i < 5; i++) {
      const seen = await page.evaluate((ms) => new Promise((done) => {
        const t0 = performance.now(), r = { wide: 0, actors: 99, under: '', covered: 0 };
        const box = (e) => e.getBoundingClientRect();
        (function look() {
          const t = performance.now() - t0, cast = [...document.querySelectorAll('.sc:not(.out) .cast .act')];
          r.wide = Math.max(r.wide, document.documentElement.scrollWidth - document.documentElement.clientWidth);
          if (t > 1400 && cast.length) r.actors = Math.min(r.actors, cast.filter((a) => { const b = box(a); return Math.min(b.right, innerWidth) - Math.max(b.left, 0) > b.width / 2; }).length);
          if (document.getElementById('rwin').hidden && document.getElementById('bind').hidden) for (const e of document.querySelectorAll('.topbar .home, .topbar button')) {
            const b = box(e);
            if (!e.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2))) r.under = e.outerHTML.slice(0, 60);
          }
          const friend = document.querySelector('.sc:not(.out) .friend .em, .sc:not(.out) .sur .em');
          if (friend && t > 1400 && t < 1700) for (const a of cast) {
            const f = box(friend), b = box(a.querySelector('.em'));
            const both = Math.max(0, Math.min(f.right, b.right) - Math.max(f.left, b.left)) * Math.max(0, Math.min(f.bottom, b.bottom) - Math.max(f.top, b.top));
            r.covered = Math.max(r.covered, both / (b.width * b.height));
          }
          if (t < ms) requestAnimationFrame(look); else done(r);
        })();
      }), i === 4 ? 2500 : 5400);
      assert.equal(seen.wide, 0, `page ${i + 1}: as wide as the phone`);
      assert.ok(seen.actors >= 1, `page ${i + 1}: somebody is always on stage`);
      assert.equal(seen.under, '', `page ${i + 1}: 🏠, the flags and 🔊 stay on top`);
      assert.ok(seen.covered < .05, `page ${i + 1}: the hidden friend covers ${Math.round(seen.covered * 100)} % of an actor`);
      const cap = await page.evaluate(() => { const c = document.querySelector('.cap'); return { font: parseFloat(getComputedStyle(c).fontSize), right: innerWidth - c.getBoundingClientRect().right }; });
      assert.ok(cap.font >= font, `her sentence is big: ${cap.font} px`);
      assert.ok(cap.right >= 10, 'the words keep a margin');
      if (i < 4) await page.locator('#pop-next').click();
    }
  });
}

// ---------- La impremta boja: a whole page, the proof, the lever, the jam, the living page, the shelf ----------
const press = async (page, book = 'dog') => {
  await page.goto(`${URL_}games/press/index.html`);
  await page.waitForFunction(() => window.__press);
  await page.evaluate((b) => { window.__press.speed(0.05); if (b) window.__press.play(b); }, book);
};
const pressLines = (page, i) => page.evaluate((n) => { const l = window.__press.state.lines[n]; return { printed: l.printed, right: window.PRESS_CORE.isRight(l), text: window.PRESS_CORE.printed(l) }; }, i);
// Works the four lines with the test hook; wrong: the lines to get wrong
const pressPage = async (page, wrong = []) => {
  for (let i = 0; i < 4; i++) {
    await page.waitForFunction((n) => window.__press.state.phase === 'work' && window.__press.state.at === n, i);
    await page.evaluate((ok) => window.__press.answer(ok), !wrong.includes(i));
    await page.locator('#done:not([disabled])').click();
  }
  await page.locator('#paper .pl').nth(3).waitFor();
};
for (const [width, height, text, dark, lang] of [
  [360, 640, 100, false, 'ca'], [360, 640, 130, true, 'es'], [390, 844, 100, true, 'en'], [390, 844, 160, false, 'ca'], [640, 360, 100, false, 'es'], [844, 390, 100, true, 'ca'],
]) {
  await test('press: every step fits, its main action on screen, in light and dark', { width, height, text, dark, motion: 'reduce', locale: `${lang}-ES` }, async (page) => {
    const main = (sel, where) => text <= 130 ? onScreen(page, sel, where) : Promise.resolve();
    await press(page, null);
    await fits(page, [...TOP, '#say', '.lvl', '.lvl-name', '#open-shelf'], 'press: start');
    await main('.lvl, #open-shelf', 'press: start');
    // the longest page of each kind of task
    for (const book of ['croc', 'giraffe', 'gorilla']) {
      await page.evaluate((b) => window.__press.play(b), book);
      for (let i = 0; i < 4; i++) {
        const where = `press: ${book}, line ${i + 1}`;
        await page.waitForFunction((n) => window.__press.state.at === n, i);
        await main('#done, .cell, .tile, .gap, .chip', where);
        await page.evaluate(() => window.__press.answer(true));
        await fits(page, ['#bench', '#bench > *', '#bench button', '#done'], where);
        await main('#done, .cell, .tile, .gap, .chip', `${where}, done`);
        const small = await page.evaluate(() => [...document.querySelectorAll('.cell, .tray .tile:not(.gone), .gap, .chip')].map((e) => e.getBoundingClientRect()).filter((r) => r.width < 43.5 || r.height < 43.5).length);
        assert.equal(small, 0, `${where}: every target is 44 px or more`);
        await page.locator('#done').click();
      }
      await page.locator('#paper .pl').nth(3).waitFor();
      await fits(page, ['.pl', '.pl-text', '#lever', '#lever-label'], `press: ${book}, proof`);
      await main('.pl, #lever', `press: ${book}, proof`);
    }
    await page.locator('#lever').click();
    await page.locator('#living-buttons:not(.later)').waitFor();
    await fits(page, ['#sheet', '.tl', '#living-buttons .big-btn', '#prize-text'], 'press: living page');
    await main('#living-buttons .big-btn', 'press: living page');
    await page.evaluate(() => window.__press.unlock());
    await page.locator('#open-shelf').click();
    await fits(page, ['.shelf-box', '.book', '#close-shelf'], 'press: shelf');
    assert.equal(await page.locator('#books .book:not(.shut)').count(), 12, 'twelve books');
  });
}
await test('press: a page by touch: tap the letters, the tiles and the gaps, read the proof, pull the lever; the page comes alive and the book is hers', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await press(page, null);
  await page.evaluate(() => { window.__press.play('dog'); });
  for (let i = 0; i < 4; i++) {
    await page.waitForFunction((n) => window.__press.state.at === n, i);
    const l = await page.evaluate((n) => { const x = window.__press.state.lines[n]; return { kind: x.kind, right: x.right && [...x.right], tiles: x.tiles, fixed: x.fixed, gaps: x.gaps && x.gaps.map((g) => g.right) }; }, i);
    assert.ok(await page.locator('#done').isDisabled(), 'nothing to hand in yet');
    if (l.kind === 'c') {
      await page.locator('.cell').nth(1).click(); await page.locator('.cell').nth(1).click(); // a cut she takes back
      for (const c of l.right.slice(1)) await page.locator('.cell').nth(c).click();
    } else if (l.kind === 'b') {
      const tap = (w) => page.locator('.tray .tile:not(.gone)').filter({ hasText: new RegExp(`^${w}$`) }).click();
      await tap(l.tiles[l.tiles.length - 1]);
      await page.locator('.compose .tile').nth(l.fixed).click(); // back to the tray
      for (const w of l.tiles.slice(l.fixed)) await tap(w);
    } else for (const [n, g] of l.gaps.entries()) { await page.locator('.gap').nth(n).click(); await page.locator(`.chip[data-o="${g}"]`).click(); }
    assert.ok((await pressLines(page, i)).right, `line ${i + 1} is right`);
    await page.locator('#done').click();
  }
  assert.equal(await page.locator('#paper .pl').count(), 4, 'the whole page in the proof');
  await page.locator('#lever').click();
  await page.locator('#living-buttons:not(.later)').waitFor();
  assert.equal(await page.locator('#beam i.lit').count(), 4, 'a lamp for each printed line');
  assert.equal(await page.locator('#pic .tap-me').count(), 1, 'a finger asks her to tap the drawing');
  await page.locator('#pic').click();
  assert.equal(await page.locator('.tap-me').count(), 0, 'and goes at the first tap');
  assert.equal(await page.locator('#win-stars .stars.gold').count(), 1, 'three stars');
  assert.equal(await page.locator('#colour .sc.on4').count(), 1, 'the drawing has told its four moments');
  assert.ok(await page.locator('#stamp').isHidden(), 'nothing to catch, no stamp');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.press.books'))), { dog: { ca: 1, g: 1 } });
  await page.locator('#to-shelf').click();
  assert.equal(await page.locator('#books .book:not(.shut)').count(), 1);
  await page.locator('#books .book:not(.shut)').click();
  await page.locator('#living-buttons:not(.later)').waitFor();
  assert.equal(await page.locator('#tale .tl').count(), 4, 'the book opens and reads again');
  await page.locator('#again').click();
  assert.ok(await page.locator('#shelf').isVisible(), 'and back to the shelf');
});
await test('press: the proof never says what is wrong; the press jams at the first wrong line, printed lines stay, the 2nd miss shows it, a mistake she catches earns the stamp', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await press(page);
  const looks = () => page.evaluate(() => [...document.querySelectorAll('#paper .pl')].map((e) => e.className).concat(document.getElementById('lever').className, document.getElementById('say').textContent));
  await pressPage(page);
  const clean = await looks();
  await press(page);
  await pressPage(page, [1, 2]);
  assert.deepEqual(await looks(), clean, 'a page with mistakes looks and sounds just like a clean one');
  // she catches line 3 herself
  await page.locator('#paper .pl').nth(2).click();
  await page.evaluate(() => window.__press.answer(true));
  await page.locator('#done').click();
  await page.locator('#lever').click();
  await page.waitForFunction(() => document.querySelectorAll('#hearts .lost').length === 1);
  await page.waitForFunction(() => !window.__press.state.busy, null, { timeout: 5000 });
  assert.deepEqual(await Promise.all([0, 1, 2, 3].map(async (i) => (await pressLines(page, i)).printed)), [true, false, false, false], 'line 1 stays printed, the press stopped at line 2');
  assert.equal(await page.locator('.pl.shown').count(), 0, 'the 1st miss shows nothing');
  assert.equal(await page.locator('#beam i.lit').count(), 1, 'one lamp for the printed line');
  const pencil = await page.locator('.pl.stuck .pl-pen').boundingBox();
  assert.ok(pencil.width >= 44 && pencil.height >= 44, 'a big pencil on the stuck line');
  assert.equal(await page.locator('.pl.stuck').count(), 1, 'and only on that one');
  // the same answer again does not even try: no heart lost
  await page.locator('#lever').click();
  assert.equal(await page.locator('#hearts .lost').count(), 1);
  assert.ok(!(await page.evaluate(() => window.__press.state.busy)), 'the lever waits for a change');
  await page.locator('#paper .pl').nth(0).click();
  assert.ok(await page.locator('#proof').isVisible(), 'a printed line is dry: it does not open');
  // another wrong answer: the 2nd miss shows the line and the rest prints
  await page.locator('#paper .pl').nth(1).click();
  await page.evaluate(() => { const l = window.__press.state.lines[1]; l.ans = l.gaps.map((g, i) => (i ? g.opts.find((o) => o !== g.right) : g.right)); });
  await page.locator('#done').click();
  await page.locator('#lever').click();
  await page.locator('.pl.shown').waitFor({ timeout: 6000 });
  assert.ok((await pressLines(page, 1)).right, 'the right line is shown');
  await page.locator('#living-buttons:not(.later)').waitFor({ timeout: 15000 });
  assert.equal(await page.locator('#win-stars .stars span:not(.off)').count(), 1, 'one heart left, one star');
  assert.ok(await page.locator('#stamp').isVisible(), 'she caught line 3 herself');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.press.books'))), { dog: { ca: 1, c: 1 } });
});
for (const [width, height] of [[360, 640], [640, 360], [844, 390]]) {
  await test('press: a closed book shows who is inside, all in shadow, with a "?"; the start, the shelf and the jammed press do not scroll', { width, height, motion: 'reduce' }, async (page) => {
    await press(page, null);
    const still = (where) => page.evaluate(() => document.documentElement.scrollHeight - innerHeight).then((n) => assert.ok(n <= 0, `${where} scrolls by ${n} px`));
    await still('the start');
    await page.locator('#open-shelf').click();
    const shut = await page.evaluate(() => [...document.querySelectorAll('#books .book.shut .cover')].map((c) => [!!c.querySelector('svg'), c.querySelector('i').textContent, c.querySelector('svg').outerHTML]));
    assert.equal(shut.length, 12);
    assert.ok(shut.every(([svg, mark]) => svg && mark === '?'), 'a shadow and a "?" on each');
    assert.equal(new Set(shut.map((x) => x[2])).size, 12, 'twelve different shadows');
    await still('the shelf');
    await page.evaluate(() => window.__press.play('snail'));
    await pressPage(page, [1]);
    await still('the proof');
    await page.locator('#lever').click();
    await page.locator('#machine.asleep').waitFor();
    await still('the jammed press');
  });
}
for (const [width, height, text, lang] of [[360, 640, 130, 'es'], [390, 844, 160, 'ca'], [360, 640, 100, 'ca'], [640, 360, 100, 'en']]) {
  await test('press: on the bench nothing moves while she works, the joined line stays in one row, and the drawing is the same right or wrong', { width, height, text, motion: 'reduce', locale: `${lang}-ES` }, async (page) => {
    await press(page, null);
    const places = () => page.evaluate(() => [...document.querySelectorAll('#bench, #done, .compose, .tray, .slot-t, .cell, .strip-read, .broken, .gap')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.bottom].map(Math.round); }));
    for (const book of ['gorilla', 'mouse', 'ghost', 'croc']) {
      await page.evaluate((b) => window.__press.play(b), book);
      for (let i = 0; i < 4; i++) {
        const where = `${book} (${lang}), line ${i + 1}`;
        await page.waitForFunction((n) => window.__press.state.at === n, i);
        const row = () => page.evaluate(() => { const s = document.getElementById('strip-read'); return !s || (s.offsetHeight < parseFloat(getComputedStyle(s).fontSize) * 1.6 && s.offsetWidth <= s.parentElement.clientWidth); });
        const was = await places(), drawing = await page.locator('#peek').innerHTML();
        assert.ok(await row(), `${where}: joined, in one row`);
        await page.evaluate(() => window.__press.answer(false));
        assert.equal(await page.locator('#peek').innerHTML(), drawing, `${where}: the drawing says nothing`);
        await page.evaluate(() => window.__press.answer(true));
        assert.ok(await row(), `${where}: cut, in one row`);
        const now = await places();
        assert.ok(was.length === now.length && was.every((r, k) => r.every((v, q) => Math.abs(v - now[k][q]) <= 1)), `${where}: something moved`);
        assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight), `${where}: no scroll`);
        await page.locator('#done').click();
      }
    }
  });
}
for (const [width, height, text, lang] of [[360, 640, 100, 'ca'], [360, 640, 130, 'es'], [390, 844, 100, 'ca'], [640, 360, 100, 'ca']]) {
  await test('press: the hearts are never covered; the page is read in big letters, in the press and finished; nothing scrolls while it shakes, and nothing jumps when the buttons come', { width, height, text, locale: `${lang}-ES` }, async (page) => {
    await press(page);
    await page.evaluate(() => window.__press.speed(0.6));
    const px = (sel) => page.locator(sel).first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    const least = height === 844 ? 26 : 20;
    for (let i = 0; i < 4; i++) {
      await page.waitForFunction((n) => window.__press.state.at === n, i);
      const covered = await page.evaluate(() => { const [h, m, p] = ['hearts', 'mini', 'peek'].map((id) => document.getElementById(id).getBoundingClientRect()); return [h, m].some((r) => r.right > p.left && r.left < p.right && r.bottom > p.top && r.top < p.bottom); });
      assert.ok(!covered, `line ${i + 1}: the sketch covers the hearts or the little page`);
      await page.evaluate((ok) => window.__press.answer(ok), i !== 3);
      await page.locator('#done').click();
    }
    assert.ok(await page.evaluate(() => +getComputedStyle(document.getElementById('say')).zIndex > +getComputedStyle(window.PressLife.stage()).zIndex), "Tinta's arm goes behind her words");
    assert.ok(await px('.pl-text') >= least, `the proof: ${await px('.pl-text')} px`);
    await page.evaluate(() => { window.most = 0; window.tops = new Set(); (function look() { const e = document.documentElement; window.most = Math.max(window.most, e.scrollHeight - innerHeight, e.scrollWidth - innerWidth); window.tops.add(document.getElementById('machine').offsetTop); if (window.__press.state.phase === 'proof') requestAnimationFrame(look); })(); });
    await page.evaluate(() => window.__press.pull());
    await page.locator('.pl.stuck .ink-blot').waitFor();
    assert.deepEqual(await page.evaluate(() => [window.most, window.tops.size]), [0, 1], 'no scroll while the press shakes, and it stays in its place');
    await page.evaluate(() => { window.__press.speed(0.1); window.__press.solve(); window.__press.pull(); });
    await page.locator('#living .tl').first().waitFor();
    const places = () => page.evaluate(() => [...document.querySelectorAll('.tl, #pic, #living-buttons')].map((e) => [e.offsetTop, e.offsetHeight]).join(' '));
    const before = await places();
    assert.ok(await px('.tl') >= least, `the finished page: ${await px('.tl')} px`);
    await page.locator('#living-buttons:not(.later)').waitFor();
    await page.locator('.prize.asks').waitFor();
    assert.equal(await places(), before, 'the lines, the drawing and the buttons keep their places');
    assert.ok(await page.evaluate(() => document.getElementById('living').scrollHeight <= document.getElementById('living').clientHeight), 'and all of it on screen');
  });
}
await test('press: a new book asks once to be read to someone at home; the sign that is never cut at is said in words', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await press(page, null);
  await page.evaluate(() => { window.said = []; const speak = window.Mellis.speak; window.Mellis.speak = (text, ...more) => { window.said.push(text); return speak(text, ...more); }; });
  const print = async () => { await page.evaluate(() => { window.said.length = 0; window.__press.play('cow'); window.__press.solve(); window.__press.pull(); }); await page.locator('#living-buttons:not(.later)').waitFor({ timeout: 15000 }); await page.waitForTimeout(300); return page.evaluate(() => window.said.join(' | ')); };
  assert.match(await print(), /Llegeix la pàgina a algú de casa!/);
  assert.equal(await page.locator('#prize-text').textContent(), 'Llegeix la pàgina a algú de casa!');
  assert.doesNotMatch(await print(), /algú de casa/, 'only the first time');
  assert.equal(await page.locator('.prize-who').count(), 0);
  await page.evaluate(() => { localStorage.clear(); window.said.length = 0; window.__press.play('cow'); window.__press.answer(true); });
  await page.locator('#done').click();
  assert.equal(await page.locator('.tip').innerText().then((x) => x.replace(/\s+/g, ' ').trim()), "' L'apòstrof no es talla mai.");
  assert.equal(await page.evaluate(() => window.said[window.said.length - 1]), "Toca la lletra on comença cada paraula. L'apòstrof no es talla mai.");
});
await test('press: a reload comes back to the same line, answers, hearts and jam; it never saves a heart, and the page is gone once printed', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  const reload = async () => { await page.reload(); await page.waitForFunction(() => window.__press); await page.evaluate(() => window.__press.speed(0.05)); };
  const look = () => page.evaluate(() => { const s = window.__press.state; return JSON.stringify({ phase: s.phase, book: s.book, at: s.at, hearts: s.hearts, bench: document.querySelector(s.phase === 'work' ? '#bench' : '#paper').innerText, lines: s.lines.map((l) => [window.PRESS_CORE.printed(l), l.jams, l.printed]) }); });
  const same = async (what) => { const was = await look(); await reload(); assert.equal(await look(), was, what); };
  await press(page);
  await page.evaluate(() => window.__press.answer(true));
  await page.locator('#done').click();
  await page.evaluate(() => window.__press.answer(false));
  await same('in the middle of line 2');
  // out to the books and back
  await page.locator('#leave').click();
  await page.locator('#resume').click();
  assert.equal(await page.evaluate(() => window.__press.state.at), 1);
  await page.locator('#done').click();
  for (let i = 2; i < 4; i++) { await page.evaluate(() => window.__press.answer(true)); await page.locator('#done').click(); }
  await same('in the proof');
  // the lever goes down and the phone reloads at once: the press goes on and jams all the same
  await page.evaluate(() => { window.__press.speed(1); window.__press.pull(); });
  await reload();
  await page.waitForFunction(() => document.querySelectorAll('#hearts .lost').length === 1);
  await reload(); // during the oh-oh
  assert.equal(await page.locator('#hearts .lost').count(), 1, 'the heart stays lost');
  assert.equal(await page.locator('.pl.stuck').count(), 1, 'and the line stuck');
  await same('jammed');
  await page.locator('.pl.stuck').click();
  await page.evaluate(() => { const l = window.__press.state.lines[1]; l.ans = l.gaps.map((g, i) => (i ? g.opts.find((o) => o !== g.right) : g.right)); });
  await page.locator('#done').click();
  await page.locator('#lever').click();
  await page.waitForFunction(() => document.querySelectorAll('#hearts .lost').length === 2);
  await reload(); // during the 2nd miss: the line is shown and the page prints
  await page.locator('#living-buttons:not(.later)').waitFor({ timeout: 15000 });
  assert.equal(await page.locator('#win-stars .stars span:not(.off)').count(), 1, 'one star, as before the reload');
  await reload();
  assert.ok(await page.locator('#setup').isVisible(), 'a printed page is not in progress any more');
  // no hearts left: a reload is not a way back to the page
  await page.evaluate(() => window.__press.play('cow'));
  await pressPage(page, [0, 1, 2]);
  for (let n = 1; n <= 3; n++) {
    await page.locator('#lever').click();
    await page.waitForFunction((k) => document.querySelectorAll('#hearts .lost').length === k, n);
    if (n === 3) break;
    await page.waitForFunction(() => !window.__press.state.busy, null, { timeout: 5000 });
    await page.locator('#paper .pl').nth(n - 1).click();
    await page.evaluate(() => window.__press.answer(true));
    await page.locator('#done').click();
  }
  await reload();
  assert.ok(await page.locator('#setup').isVisible());
  // odd data in storage: the start, as if nothing were there
  for (const odd of ['{"v":1,"id":"dog","lang":"ca","jobs":{"ca":7}}', '"x"', '{broken', '[1]']) {
    await page.evaluate((o) => { localStorage.setItem('mellis.press.page', o); localStorage.setItem('mellis.press.books', o); localStorage.setItem('mellis.press.setup', o); }, odd);
    await reload();
    assert.equal(await page.locator('#levels .lvl').count(), 3, odd);
    await page.locator('#levels .lvl').first().click();
    assert.ok(await page.locator('#bench').isVisible(), odd);
  }
});
await test('press: no hearts left is another page, never the same one; a gatecrasher the second time', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await press(page);
  await pressPage(page, [0, 1, 2]);
  for (let n = 1; n <= 3; n++) {
    await page.locator('#lever').click();
    await page.waitForFunction((k) => document.querySelectorAll('#hearts .lost').length === k, n);
    if (n === 3) break;
    await page.waitForFunction(() => !window.__press.state.busy, null, { timeout: 5000 });
    const at = n - 1; // each jam is on the next line: she puts the jammed one right
    await page.locator('#paper .pl').nth(at).click();
    await page.evaluate(() => window.__press.answer(true));
    await page.locator('#done').click();
  }
  await page.locator('#mellis-rule .out:not([hidden]) .out-btn').click({ timeout: 6000 });
  const s = await page.evaluate(() => { const x = window.__press.state; return { phase: x.phase, book: x.book, hearts: x.hearts, saved: localStorage.getItem('mellis.press.books') }; });
  assert.ok(s.phase === 'work' && s.book !== 'dog' && s.hearts === 3 && !s.saved, `a new page with three hearts (${JSON.stringify(s)})`);
  await page.evaluate(() => { window.__press.play('cow', 1); window.__press.solve(); });
  await page.locator('#lever').click();
  await page.locator('#living-buttons:not(.later)').waitFor({ timeout: 15000 });
  assert.equal(await page.locator('#colour .guest').count(), 1, 'someone sneaked in');
});
await test('press: the longest pages end with their buttons on screen with bigger text; Catalan has two pages that take turns', { width: 360, height: 640, text: 130, motion: 'reduce' }, async (page) => {
  const end = async (lang, book, times) => {
    await page.evaluate(([l, b, n]) => { window.Mellis.setLang(l); window.__press.play(b, n); window.__press.solve(); }, [lang, book, times]);
    await page.locator('#lever').click();
    await page.locator('#living-buttons:not(.later)').waitFor({ timeout: 15000 });
    await onScreen(page, '#living-buttons .big-btn', `press: ${book} (${lang}), the end`);
    return (await page.locator('#tale').innerText()).trim();
  };
  await press(page, null);
  const [a, b, again] = [await end('ca', 'croc', 0), await end('ca', 'croc', 1), await end('ca', 'croc', 2)];
  assert.notEqual(a, b, 'the second time is the other page');
  assert.equal(a, again, 'then the first one comes back');
  await end('es', 'croc', 0);
  await end('es', 'gorilla', 0);
});
await test('press: changing the language in the middle gives that language\'s page, keeps the other one as she left it, and the hearts', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await press(page);
  await page.evaluate(() => window.__press.answer(true));
  await page.locator('#done').click();
  await page.locator('#controls [data-lang="es"]').click();
  let s = await page.evaluate(() => { const x = window.__press.state; return { at: x.at, lang: x.lang, book: x.book, text: x.lines[0].text }; });
  assert.ok(s.at === 0 && s.lang === 'es' && s.book === 'dog' && /perro/.test(s.text), JSON.stringify(s));
  await pressPage(page, [0]);
  await page.locator('#controls [data-lang="ca"]').click();
  assert.equal(await page.evaluate(() => window.__press.state.at), 1, 'the Catalan page is where she left it');
  await page.locator('#controls [data-lang="es"]').click();
  assert.ok(await page.locator('#proof').isVisible(), 'and the Spanish one in its proof');
  await page.locator('#lever').click();
  await page.waitForFunction(() => document.querySelectorAll('#hearts .lost').length === 1);
  await page.evaluate(() => window.Mellis.setLang('en')); // while the press is jammed: it waits, then changes
  await page.waitForFunction(() => !window.__press.state.busy && window.__press.state.lang === 'en', null, { timeout: 6000 });
  assert.equal(await page.locator('#hearts .lost').count(), 1, 'the heart stays lost');
  await page.evaluate(() => window.__press.solve());
  await page.locator('#lever').click();
  await page.waitForFunction(() => window.__press.state.phase === 'living');
  await page.locator('#living-buttons:not(.later)').waitFor({ timeout: 15000 });
  assert.match(await page.locator('#tale .tl').first().innerText(), /hungry/);
});

// ---------- Laboratori de pocions: Levels 7 (El prestatge) & 8 (La sèrie trencada) ----------
for (const [width, height, text, dark] of [[360, 640, 100, false], [640, 360, 100, false], [360, 640, 130, false], [390, 844, 100, true]]) {
  await test('potions: 8-level picker and levels 7 & 8 fit cleanly with main action on screen', { width, height, text, dark, motion: 'reduce' }, async (page) => {
    const oneScreen = text === 100;
    await page.goto(`${URL_}games/potions/index.html`);
    assert.equal(await page.locator('.level').count(), 8, '8 levels in picker');
    await fits(page, [...TOP, '#xiruca-levels', '.level', '#open-garden'], 'potions: 8-level picker');
    if (oneScreen) await onScreen(page, '.level, #open-garden', 'potions: 8-level picker');

    // Level 7: El prestatge
    await page.locator('.level[data-level="7"]').click();
    await page.locator('#shelf-slots .s-bottle').first().waitFor();
    await fits(page, [...TOP, '#hearts', '#shelf-banner', '#wood-shelf', '.s-bottle', '#stir-btn'], 'potions L7');
    if (oneScreen) await onScreen(page, '#stir-btn', 'potions L7 stir button');

    // Level 8: La sèrie trencada
    await page.goto(`${URL_}games/potions/index.html`);
    await page.locator('.level[data-level="8"]').click();
    await page.locator('#bottle-rack .s-bottle').first().waitFor();
    await fits(page, [...TOP, '#hearts', '#shelf-banner', '#wood-shelf', '#bottle-rack', '#stir-btn'], 'potions L8');
    if (oneScreen) await onScreen(page, '#stir-btn', 'potions L8 stir button');
  });
}

await test('potions level 7 (El prestatge): tap-to-swap, drag-outside safety, mid-game language switch, Mellis rule & full 5-shelf win preserving 30 existing creatures', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}games/potions/index.html`);
  // Seed a player who already had all 30 original creatures: she must not lose any and must hatch a new one!
  await page.evaluate(() => {
    const orig30 = window.__potions().CREATURES.slice(0, 30).map((c) => c.e);
    localStorage.setItem('mellis.potions.creatures', JSON.stringify(orig30));
  });
  await page.reload();
  assert.equal((await page.locator('#garden-count').innerText()).trim(), '30/38', 'keeps all 30 existing creatures out of 38');

  await page.locator('.level[data-level="7"]').click();
  await page.locator('#shelf-slots .s-bottle').first().waitFor();

  const getVals = () => page.evaluate(() => window.__potions().orderItems.map((x) => x.value));
  const initialVals = await getVals();
  assert.equal(initialVals.length, 4, '4 bottles on shelf');

  // Drag bottle 0 far outside the shelf -> nothing may be lost!
  const b0 = await page.locator('#shelf-slots .s-bottle[data-slot="0"]').boundingBox();
  await page.mouse.move(b0.x + b0.width / 2, b0.y + b0.height / 2);
  await page.mouse.down();
  await page.mouse.move(10, 10, { steps: 6 });
  await page.mouse.up();
  assert.deepEqual(await getVals(), initialVals, 'dropping outside keeps all 4 bottles intact');

  // Mid-shelf language switch (CA -> ES -> EN -> CA) must preserve arrangement
  await page.locator('#controls [data-lang="es"]').click();
  assert.ok((await page.locator('#stir-btn').innerText()).includes('Remueve'), 'ES stir button');
  await page.locator('#controls [data-lang="en"]').click();
  assert.ok((await page.locator('#stir-btn').innerText()).includes('Stir'), 'EN stir button');
  await page.locator('#controls [data-lang="ca"]').click();
  assert.deepEqual(await getVals(), initialVals, 'language switch preserves bottle arrangement');

  // 1st miss (initial arrangement is guaranteed unsorted): heart breaks, no reveal, arrangement stays, magnifying glass lifts!
  await page.locator('#stir-btn').click();
  await page.waitForFunction(() => document.querySelectorAll('#hearts span.lost').length === 1, null, { timeout: 2500 });
  assert.equal(await page.locator('.s-bottle.reveal').count(), 0, 'no reveal on 1st miss');
  await page.waitForFunction(() => !window.__potions().busy, null, { timeout: 4000 });
  assert.deepEqual(await getVals(), initialVals, '1st miss keeps her exact arrangement so she can look again');
  assert.ok(!(await page.locator('#xi-loupe').isHidden()), 'Xiruca lifts her magnifying glass after a miss');
  assert.ok(!(await page.locator('#inspect-btn').isHidden()), 'optional inspect button appears');
  await page.locator('#inspect-btn').click();
  await page.locator('#loupe-readout:not([hidden])').waitFor({ timeout: 2000 });
  const firstLabel = await page.locator('#shelf-slots .s-bottle[data-slot="0"]').getAttribute('data-label');
  assert.equal((await page.locator('#loupe-readout').innerText()).trim(), firstLabel, 'magnifying glass shows exact label as written');
  const loupeAligned = await page.evaluate(() => {
    const b = document.querySelector('#shelf-slots .s-bottle[data-slot="0"]').getBoundingClientRect();
    const r = document.getElementById('loupe-readout').getBoundingClientRect();
    const bc = b.left + b.width / 2, rc = r.left + r.width / 2;
    return { inBounds: r.left >= 0 && r.right <= innerWidth + 1, nearBottle: Math.abs(rc - bc) <= Math.max(24, r.width / 2) };
  });
  assert.ok(loupeAligned.inBounds && loupeAligned.nearBottle, 'magnifying glass bubble is centered on its bottle and inside screen');

  // 2nd miss on same shelf -> reveals right order and advances to shelf 2 (done === 1)
  await page.locator('#stir-btn').click();
  await page.locator('.s-bottle.reveal').first().waitFor({ timeout: 4500 });
  await page.waitForFunction(() => window.__potions().done === 1 && !window.__potions().busy, null, { timeout: 7000 });

  // Solve shelves 2..5 via tap-to-swap + stir button
  for (let s = 1; s < 5; s++) {
    const { dir, sortedValues } = await page.evaluate(() => ({ dir: window.__potions().current.dir, sortedValues: window.__potions().current.sortedValues }));
    // Selection-sort using real taps on the bottle buttons
    for (let pos = 0; pos < 4; pos++) {
      const vals = await getVals();
      const targetVal = sortedValues[pos];
      const idx = vals.indexOf(targetVal);
      if (idx !== pos) {
        await page.locator(`#shelf-slots .s-bottle[data-slot="${idx}"]`).click();
        await page.locator(`#shelf-slots .s-bottle[data-slot="${pos}"]`).click();
      }
    }
    assert.deepEqual(await getVals(), sortedValues, `shelf ${s} arranged (${dir})`);
    await page.locator('#stir-btn').click();
    if (s < 4) {
      await page.waitForFunction((want) => window.__potions().done === want && !window.__potions().busy, s + 1, { timeout: 6000 });
    }
  }

  await page.locator('#win:not([hidden])').waitFor({ timeout: 8000 });
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.potions.creatures')));
  assert.equal(after.length, 31, 'all 30 original creatures kept + 1 new creature hatched');
  const newPool = await page.evaluate(() => window.__potions().CREATURES.slice(30).map((c) => c.e));
  assert.ok(newPool.includes(after[30]), 'hatched one of the 8 new creatures');

  // Open the magic garden and tap the newly hatched creature -> bespoke magical trick triggers!
  await page.locator('#to-garden').click();
  await page.locator('#garden:not([hidden])').waitFor();
  const newCritter = page.locator(`#garden-field .critter[data-e="${after[30]}"]`);
  await newCritter.click();
  const trickName = await newCritter.getAttribute('data-trick');
  assert.ok(trickName && (await newCritter.evaluate((el, tr) => el.classList.contains(`trick-${tr}`), trickName)), 'new creature performs its magical garden trick');
});

await test('potions level 8 (La sèrie trencada): stir waits for 2 gaps, Mellis rule (1st miss keeps bottles, 2nd reveals, 0 hearts restarts) & full 5-shelf 3-star win', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}games/potions/index.html`);
  await page.locator('.level[data-level="8"]').click();
  await page.locator('#bottle-rack .s-bottle').first().waitFor();

  assert.ok(await page.locator('#stir-btn').isDisabled(), 'stir disabled with 0 gaps filled');
  // Fixed bottles use vibrant jewel theme (never grey #56667a)
  const fixedBg = await page.locator('#shelf-slots .s-bottle.is-fixed').first().evaluate((el) => getComputedStyle(el).backgroundColor);
  assert.notEqual(fixedBg, 'rgb(86, 102, 122)', 'level 8 fixed bottles are coloured, never grey');

  const fillWrong = async () => {
    const info = await page.evaluate(() => {
      const st = window.__potions();
      const [g1, g2] = st.current.gaps;
      const ans1 = st.current.seq[g1], ans2 = st.current.seq[g2];
      const distractors = st.rackItems.filter((r) => r.value !== ans1 && r.value !== ans2);
      return { g1, g2, d1: distractors[0].id, d2: distractors[1].id };
    });
    await page.locator(`#bottle-rack .s-bottle[data-rack-id="${info.d1}"]`).click();
    await page.locator(`.shelf-gap[data-gap="${info.g1}"]`).click();
    assert.ok(await page.locator('#stir-btn').isDisabled(), 'stir still disabled with only 1 gap filled');
    await page.locator(`#bottle-rack .s-bottle[data-rack-id="${info.d2}"]`).click();
    await page.locator(`.shelf-gap[data-gap="${info.g2}"]`).click();
    assert.ok(!(await page.locator('#stir-btn').isDisabled()), 'stir enabled once both gaps filled');
    return info;
  };

  // 1st miss: heart breaks, no reveal, placed bottles stay in the gaps
  const w1 = await fillWrong();
  await page.locator('#stir-btn').click();
  await page.waitForFunction(() => document.querySelectorAll('#hearts span.lost').length === 1, null, { timeout: 2500 });
  assert.equal(await page.locator('.s-bottle.reveal').count(), 0, 'no reveal on 1st miss');
  await page.waitForFunction(() => !window.__potions().busy, null, { timeout: 4000 });
  const stayed = await page.evaluate(() => window.__potions().placedByGap);
  assert.equal(stayed[w1.g1], w1.d1, 'gap 1 keeps placed bottle after 1st miss');
  assert.equal(stayed[w1.g2], w1.d2, 'gap 2 keeps placed bottle after 1st miss');

  // 2nd miss -> reveals exact right 2 bottles and moves to shelf 2
  await page.locator('#stir-btn').click();
  await page.locator('.s-bottle.reveal').first().waitFor({ timeout: 4500 });
  await page.waitForFunction(() => window.__potions().done === 1 && !window.__potions().busy, null, { timeout: 7000 });

  // 3rd miss (0 hearts) -> out overlay -> retry restarts with 3 hearts & fresh shelf 0
  await fillWrong();
  await page.locator('#stir-btn').click();
  await page.locator('#mellis-rule .out:not([hidden]) .out-btn').waitFor({ timeout: 5000 });
  await page.locator('#mellis-rule .out .out-btn').click();
  await page.waitForFunction(() => document.querySelectorAll('#hearts span.lost').length === 0 && window.__potions().done === 0, null, { timeout: 4000 });

  // Now play a clean 3-star 5-shelf round!
  for (let s = 0; s < 5; s++) {
    const plan = await page.evaluate(() => {
      const st = window.__potions();
      return st.current.gaps.map((g) => ({
        g,
        id: st.rackItems.find((r) => r.value === st.current.seq[g]).id,
      }));
    });
    for (const step of plan) {
      await page.locator(`#bottle-rack .s-bottle[data-rack-id="${step.id}"]`).click();
      await page.locator(`.shelf-gap[data-gap="${step.g}"]`).click();
    }
    if (s === 0) {
      // Optional magnifying glass in Level 8 makes Xiruca mention looking at the jumps (hint-free!)
      await page.locator('#inspect-btn:not([hidden])').click();
      await page.locator('#loupe-readout:not([hidden])').waitFor({ timeout: 2000 });
      const sayTxt = (await page.locator('#say').innerText()).toLowerCase();
      assert.ok(/salt/.test(sayTxt), `Level 8 loupe says something about jumps (got: "${sayTxt}")`);
    }
    await page.locator('#stir-btn').click();
    if (s < 4) {
      await page.waitForFunction((want) => window.__potions().done === want && !window.__potions().busy, s + 1, { timeout: 6000 });
    }
  }

  await page.locator('#win:not([hidden])').waitFor({ timeout: 8000 });
  assert.equal(await page.locator('#win-stars .stars.gold').count(), 1, '3-star win gives golden reward');
  const gold = await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.potions.gold')));
  assert.equal(gold.length, 1, 'golden creature saved to mellis.potions.gold');
});

await browser.close();
await server.close();
console.log(`test-browser: ${passed} passed${failed ? `, ${failed} FAILED` : ''}`);
if (failed) process.exit(1);

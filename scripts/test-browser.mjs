// The lab in a real browser (Google Chrome through playwright-core): node scripts/test-browser.mjs
// Needs `npm install` once (dev tooling only: the app itself has no dependencies) and Google Chrome.
// What has to be true before a commit: one full round of the games with the newest code, the Mellis rule (hearts, the 2nd miss,
// 0 hearts, stars), nothing wider than the screen and the main button in sight (the floor both ways, normal and bigger text,
// light and dark), the backup, the service worker (offline, updates, never mid-game), the intro, the language and mute.
// A new game brings one full round at 360×640 and its screens in one check of the sizes; its questions go in a unit test
// (scripts/test.mjs), which is faster and tries thousands. See docs/DEVELOPMENT.md, "Tests".
// Any page error or console error fails the test. Sound is muted and the fonts are the app's own, so it runs offline.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { faster, pool } from './pool.mjs';
import { serve, ROOT } from './serve.mjs';
import { NOW, OLD } from './house-saves.mjs';

let chromium;
try { ({ chromium } = await import('playwright-core')); } catch { console.error('playwright-core is missing: run `npm install` first'); process.exit(1); }

const ID = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).name;
const VERSION = readFileSync(join(ROOT, 'shared/app.js'), 'utf8').match(/const VERSION = '([^']+)'/)[1];
let bumped = false; // the update test flips this to serve a newer sw.js
const server = await serve({ rewrite: (file, body) => (bumped && file === '/sw.js' ? body.toString().replace(/const CACHE = '([^']+)'/, "const CACHE = '$1-next'") : body) });
const URL_ = server.url;
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] }); // a machine with no graphics card (GitHub's) paints the island by hand

// first: a child who has never been here, with the island still under its clouds; without it, all of the island is open, as for who played before.
// text: the player's text size in per cent (130 = 130 %): the browser's default font size, as a phone's text-size setting sets it.
const { test, run } = pool('test-browser', async (name, { width = 390, height = 844, dark = false, motion = 'no-preference', locale = 'ca-ES', sw = false, text = 100, first = false, pace = +process.env.PACE || (/^(first visit|radio)/.test(name) ? 1 : 3) } = {}, fn) => {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: dark ? 'dark' : 'light', reducedMotion: motion, locale, hasTouch: true, serviceWorkers: sw ? 'allow' : 'block' });
  const page = await ctx.newPage();
  if (text !== 100) await (await ctx.newCDPSession(page)).send('Page.setFontSizes', { fontSizes: { standard: Math.round(16 * text / 100), fixed: Math.round(13 * text / 100) } });
  if (pace !== 1) await faster(ctx, page, pace);
  if (process.env.CPU) await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.CPU });
  const errors = [];
  // Chrome's own report when it skips a page-to-page view transition (the page still navigates; no app code takes part)
  // is not an app error: emulated phones resize the viewport mid-navigation.
  const browserNote = (t) => /^Transition was (aborted|skipped)/.test(t);
  page.on('pageerror', (e) => { if (!browserNote(e.message)) errors.push(e.message); });
  // With no network a voice clip still on its way does not arrive: the phone's voice reads instead, it is not an error.
  const voiceOffline = (m) => /ERR_INTERNET_DISCONNECTED/.test(m.text()) && /\/speech\//.test(m.location().url);
  page.on('console', (m) => { if (m.type() === 'error' && !browserNote(m.text()) && !voiceOffline(m)) errors.push(`${m.text()} ${m.location().url}`); });
  // Muted from the start, so the test makes no noise; the first-frame probe records what the first frame would show.
  await page.addInitScript((whole) => {
    // the recorded voice keeps its clips in a cache of its own (`<id>-speech`), across releases: the app's shell caches are the others
    window.shellCaches = () => caches.keys().then((k) => k.filter((n) => !n.endsWith('-speech')));
    try { if (!sessionStorage.getItem('test.init')) { sessionStorage.setItem('test.init', '1'); localStorage.setItem('mellis.muted', '1'); if (whole) localStorage.setItem('mellis.played', '["-"]'); } } catch (e) { /* ignore */ }
    requestAnimationFrame(() => {
      const top = document.querySelector('.topbar');
      const covered = document.documentElement.classList.contains('kit-intro') || !!document.querySelector('.intro');
      window.__firstFrame = { covered, hubShown: !!top && getComputedStyle(top).visibility !== 'hidden' && !document.querySelector('.intro') };
    });
  }, !first);
  try {
    await fn(page, ctx);
    assert.deepEqual(errors, [], 'page errors');
  } catch (e) { const line = (/test-browser\.mjs:(\d+)/.exec(e.stack) || [])[1]; e.message = `(${width}×${height}${dark ? ' dark' : ''}${text !== 100 ? ` text ${text} %` : ''}${line ? `, line ${line}` : ''}) ${e.message}`; throw e; } finally { await ctx.close(); }
});

// ---------- helpers ----------
const playing = (page) => page.evaluate(() => !!document.querySelector('.intro:not(.out):not(.skip)'));
async function hub(page, url = URL_) { // open the hub, the intro (2 s) already seen: it has its own test
  await page.addInitScript((k) => { try { sessionStorage.setItem(k, '1'); } catch (e) { /* ignore */ } }, `${ID}.intro`);
  await page.goto(url);
  await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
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
        const cut = e.scrollWidth > e.clientWidth + 1;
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
// On screen, and nothing lies on it: what she must see or tap answers at its middle and near its four corners.
async function inTheClear(page, selector, where) {
  await onScreen(page, selector, where);
  const covered = await page.evaluate((sel) => [...document.querySelectorAll(sel)].flatMap((e) => {
    const r = e.getBoundingClientRect(), over = [[.5, .5], [.2, .2], [.8, .2], [.2, .8], [.8, .8]].map(([x, y]) => document.elementFromPoint(r.left + r.width * x, r.top + r.height * y)).find((h) => h && !e.contains(h) && !h.contains(e));
    return r.width && over ? [`«${e.textContent.trim().slice(0, 24)}» is under ${over.id || over.className || over.tagName}`] : [];
  }), selector);
  assert.deepEqual(covered, [], where);
}
const TOP = ['.topbar', '#controls .langs button', '#controls .mute'];
// The answer to a sum written as "7 + 5 = ?" (Laboratori de pocions, level 1).
const answerOf = (text) => {
  const [left] = text.replace(/−/g, '-').split('=');
  return Function(`return (${left.replace(/[^\d+\- ]/g, '')})`)();
};

// ---------- every screen we cover, at every test size (phones are upright only: the RV Labs floor, 360×640; and a tablet lying down) ----------
// oneScreen: the main action is on screen without scrolling (portrait, normal text: CONVENTIONS.md § 10).
async function everyScreen(page, oneScreen) {
  await hub(page);
  await fits(page, [...TOP, '.logo', '#mascots', '#greeting', '.wd-sign', '.wd-play', '.hub-foot .install', '.version'], 'hub');
  // the sea cuts the clouds at the edge of the door on purpose, so the door itself is not in that list
  await onScreen(page, '#world-door, .wd-sign, .wd-play', 'the hub: the door to the island'); // at every size and text
  // one way to What's new at a time: the banner while there is news, then the button of the footer
  assert.deepEqual([await page.locator('#news-banner').isVisible(), await page.locator('#news-all').isVisible()], [true, false], 'only the banner');
  await page.locator('#news-banner').click();
  await page.locator('#news-pop:not([hidden])').waitFor();
  await fits(page, ['.news-box', '.news-item', '#news-ok'], 'What\'s new');
  if (oneScreen) await onScreen(page, '#news-ok', 'What\'s new');
  await page.locator('#news-ok').click();
  assert.ok(await page.locator('#news-pop').isHidden(), 'Entesos! closes What\'s new');
  assert.deepEqual([await page.locator('#news-banner').isVisible(), await page.locator('#news-all').isVisible()], [false, true], 'only the button');

  await page.goto(`${URL_}games/potions/index.html`);
  await fits(page, [...TOP, '#xiruca-levels', '#order', '#brew', '#open-book'], 'potions: the shop');
  if (oneScreen) await onScreen(page, '#brew,#open-book', 'potions: the shop');
  await page.locator('#brew').click();
  await page.locator('#answers .bottle').first().waitFor();
  await fits(page, [...TOP, '#hearts', '#question', '.cauldron', '.bottle'], 'potions: a question');
  if (oneScreen) await onScreen(page, '.bottle', 'potions: the answer bottles');

  await page.goto(`${URL_}games/memory/index.html`);
  await fits(page, [...TOP, '.host-row', '.place', '.sign-post', '#players-seg'], 'memory: the wood');

  await page.goto(`${URL_}games/reading/index.html`);
  await page.locator('#books .book').first().waitFor();
  await fits(page, [...TOP, '.tab', '#books .book'], 'reading: bookshelf');

  await page.goto(`${URL_}games/puppets/index.html`);
  await page.locator('#cards > *').first().waitFor();
  await fits(page, [...TOP, '#pick-label', '#cards'], 'puppets: wardrobe');

  await page.goto(`${URL_}learn/animals/index.html`);
  await page.locator('#map .lesson').first().waitFor();
  await fits(page, [...TOP, '.host-row', '#for-prize a', '#map .lesson', '#book-btn'], 'animals: the reserve');
  if (oneScreen) await onScreen(page, '#map .lesson, #book-btn', 'animals: every mission');

  await page.goto(`${URL_}families/index.html`);
  await fits(page, [...TOP, '.guide .btn', '.panel', '#install-btn'], 'families');
  await page.locator('#install-btn').click();
  await fits(page, [...TOP, '#install-help'], 'families: install help');

}
// The floor, a tablet lying down, and bigger text at both ends: sizes in between never failed alone.
for (const [width, height, text, dark] of [[360, 640, 100, false], [1280, 720, 100, true], [360, 640, 130, true], [390, 844, 160, false]]) {
  test('screens fit: hub, What\'s new, potions, memory, reading, puppets, animals, families', { width, height, text, dark }, (page) => everyScreen(page, height > width && text === 100));
}

// ---------- the dark theme (follows the phone) ----------
// Text against what is really behind it (the nearest opaque background), as WCAG computes it.
const contrastOf = (page, sel) => page.locator(sel).first().evaluate((el) => {
  // a color-mix() comes back as color(srgb 1 0.9 0.8), from 0 to 1
  const rgb = (c) => (c.match(/[\d.]+/g) || []).map((v, i) => (c.startsWith('color(') && i < 3 ? v * 255 : +v));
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
test('dark theme: dark pages, light text that reads, the bright parts keep dark ink, the matching theme-color', { dark: true }, async (page) => {
  await hub(page);
  assert.equal(await page.locator('meta[name=theme-color][media="(prefers-color-scheme: dark)"]').count(), 1, 'a dark theme-color');
  assert.ok(await pageIsDark(page), 'the hub sky is dark');
  for (const sel of ['#world-label', '#world-play', '#news-banner-label']) assert.equal(await page.locator(sel).evaluate((e) => getComputedStyle(e).color), 'rgb(58, 58, 92)', `${sel}: dark ink on its yellow button`);
  for (const sel of ['#greeting', '.version']) assert.ok(await contrastOf(page, sel) >= 4.5, `${sel} reads in dark (${(await contrastOf(page, sel)).toFixed(2)})`);
  await page.goto(`${URL_}games/potions/index.html`);
  await page.locator('#open-book').click();
  assert.ok(await contrastOf(page, '.level-sub') >= 4.5, 'the recipes\' pills read');
  for (const path of ['games/calendar/', 'games/memory/', 'games/shop/', 'games/cheetah/', 'games/passport/', 'games/reading/', 'games/clock/', 'learn/animals/', 'learn/body/', 'learn/friends/', 'learn/town/', 'families/']) {
    await page.goto(`${URL_}${path}index.html`);
    assert.ok(await pageIsDark(page), `${path} has a dark background`);
  }
  await page.goto(`${URL_}games/calendar/index.html?tear=0`);
  await page.locator('.level').first().click();
  await page.locator('#grid button.cell').first().waitFor();
  assert.ok(await contrastOf(page, '#grid button.cell:not(.off)') >= 4.5, 'the calendar days read');
  await page.goto(`${URL_}games/shop/index.html`);
  await page.locator('.level').first().click();
  assert.ok(await contrastOf(page, '#price') >= 4.5, 'the price on its yellow tag keeps dark ink');
});
test('light theme stays as it was', {}, async (page) => {
  await hub(page);
  assert.ok(!(await pageIsDark(page)), 'the hub sky is light');
  assert.match(await page.locator('#greeting').evaluate((e) => getComputedStyle(e).backgroundImage), /^linear-gradient\(rgb\(255, 255, 255\)/, 'the twins\' bubble is white');
});

// ---------- the intro ----------
test('intro: covers the hub from the first frame, a tap skips it, no replay, ?intro forces it, the hub works after', {}, async (page) => {
  await page.goto(URL_);
  await page.locator('.intro').waitFor();
  assert.ok(await playing(page), 'the intro plays when the app opens');
  const first = await page.evaluate(() => window.__firstFrame);
  assert.ok(first.covered && !first.hubShown, `the first frame hides the hub (${JSON.stringify(first)})`);
  await page.mouse.click(20, 500); // a tap anywhere
  assert.ok(!(await playing(page)), 'a tap skips the intro');
  await page.locator('.intro').waitFor({ state: 'detached', timeout: 1000 });
  await page.reload();
  await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
  assert.ok(!(await page.locator('.intro').count()), 'a reload in the same session does not replay it');
  await page.goto(`${URL_}?intro`);
  await page.locator('.intro').waitFor();
  assert.ok(await playing(page), '?intro forces the intro');
  await page.locator('.intro').waitFor({ state: 'detached', timeout: 3500 }); // it ends by itself, in about 2 s
  await page.locator('#world-door').click(); // nothing left on top of the hub
  await page.waitForURL(/world\/index\.html/);
});

// ---------- languages ----------
test('languages: English when the phone speaks none of the three (kit 1.5), CA by tap, remembered, also in the games', { locale: 'fr-FR' }, async (page) => {
  await hub(page);
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en', 'English when the phone speaks none of the three');
  assert.equal((await page.locator('#world-label').innerText()).trim(), 'Mellis Island');
  await page.locator('#controls .langs [data-lang=ca]').click();
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'ca');
  assert.equal((await page.locator('#world-label').innerText()).trim(), "L'illa de les Mellis");
  await page.locator('#controls .langs [data-lang=en]').click();
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
  assert.equal(await page.locator('#controls .langs [data-lang=en]').getAttribute('aria-pressed'), 'true', 'the EN flag is marked');
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.lang')), 'en', 'saved');
  await page.reload();
  await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en', 'the choice is remembered');
  await page.goto(`${URL_}games/potions/index.html`);
  assert.equal((await page.locator('#title').innerText()).trim(), 'Potion Lab', 'the games follow the choice');
  await page.locator('#controls .langs [data-lang=es]').click();
  assert.equal((await page.locator('#title').innerText()).trim(), 'Laboratorio de pociones');
});

// ---------- the hub ----------
test('hub: footer, mute, every house on the door, and the back button comes back to it', {}, async (page) => {
  await hub(page);
  assert.equal((await page.locator('.version .kit-ver-name').innerText()).trim(), `v${VERSION}`, 'the footer shows the version');
  assert.equal(await page.locator('.version a.kit-lab').getAttribute('href'), 'https://rvlabs.app/');
  assert.equal((await page.locator('#controls .mute').innerText()).trim(), '🔇', 'muted for the test');
  await page.locator('#controls .mute').click();
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.muted')), '0', 'one tap unmutes, saved');
  await page.locator('#controls .mute').click();
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.muted')), '1');
  assert.equal(await page.locator('#wd-houses .wd-pin').count(), await page.evaluate(() => [...MELLIS_GAMES, ...MELLIS_LEARN].length), 'the house of every game and lesson is on the island of the door');
  await page.evaluate(() => { window.__sent = []; navigator.share = async (x) => { window.__sent.push(x); }; });
  await page.locator('#share').click();
  const [sent] = await page.evaluate(() => window.__sent);
  assert.equal(sent.url, URL_, 'the button of the footer sends the lab\'s address');
  assert.match(sent.text, /^Mirau el Laboratorio Mellis: .+ sense anuncis:$/);
  await page.locator('#world-door').click();
  await page.waitForURL(/world\/index\.html$/);
  await page.evaluate(() => history.back());
  await page.waitForURL(URL_);
  await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
  assert.equal(await page.locator('.intro').count(), 0, 'coming back to the hub does not replay the intro');
});

// ---------- install help, on the families page (for the parents, out of the children's way) ----------
test('install help: where the browser cannot prompt, the button shows the steps for this phone, in every language', {}, async (page) => {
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
const probe = (page) => page.evaluate(() => ({ osc: window.__osc, kitVib: window.__vib.filter(Array.isArray).length, last: window.__vib.filter(Array.isArray).pop() || null }));
test('sound: muted means silent and still (the jingle too); the sound coming back is a soft ding', {}, async (page) => {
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

// ---------- kit 1.3: share a prize (kit/share.js), from the families page ----------
test('share: with no navigator.share (GitHub\'s Linux Chrome) Save downloads the card and copies the text; the name is never kept', {}, async (page) => {
  await page.addInitScript(() => {
    delete Navigator.prototype.share; delete Navigator.prototype.canShare;
    window.__copied = [];
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (s) => { window.__copied.push(s); } } });
  });
  await page.goto(`${URL_}families/index.html`);
  assert.ok(await page.locator('#trophy-form').isHidden() && await page.locator('#trophy-none').isVisible(), 'nothing won yet: nothing to share');
  await page.evaluate(() => localStorage.setItem('mellis.world', JSON.stringify({ c: { memory: { p: { frog: 2 } } } })));
  await page.reload();
  await page.locator('#trophy-pick option[value="memory/frog"]').waitFor({ state: 'attached' });
  await page.locator('#trophy-pick').selectOption('memory/frog');
  await page.locator('#trophy-name').fill('Júlia');
  const before = await page.evaluate(() => Object.keys(localStorage).sort().join());
  await page.locator('#trophy-btn').click();
  await page.locator('.kit-sh-img').waitFor();
  assert.equal(await page.locator('.kit-sh-share').count(), 0, 'no Share button where the browser cannot share');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.kit-sh-save').click()]);
  assert.equal(dl.suggestedFilename(), 'laboratorio-mellis-memory.png');
  const buf = readFileSync(await dl.path());
  assert.deepEqual([buf.readUInt32BE(16), buf.readUInt32BE(20)], [1080, 1350], 'the downloaded PNG');
  await page.locator('.kit-sh-msg:not([hidden])').waitFor();
  const copied = await page.evaluate(() => window.__copied);
  assert.equal(copied.length, 1);
  assert.match(copied[0], /^Mira quin premi ha guanyat Júlia!\n.+ ⭐⭐\n\S+ /);
  assert.equal(await page.evaluate(() => Object.keys(localStorage).sort().join()), before, 'the name is not saved anywhere');
  assert.ok(!(await page.evaluate(() => JSON.stringify(localStorage))).includes('Júlia'));
});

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
  'mellis.crafts.board': JSON.stringify([{ img: PHOTO, at: '2026-12-01', prize: 'boat' }]),
  // the island as it is once Lola's costume (three stamps) and the pantry's friend have come over: nothing more to add when the page opens
  'mellis.world': JSON.stringify({ f: 2, c: { crafts: { p: { boat: 1 }, t: null, w: [], s: {} }, memory: { p: { frog: 2 }, t: null, w: [], s: {} }, puppets: { p: { light: 2 }, t: null, w: [], s: {} } }, v: [], b: { memory: [], puppets: ['light'] }, l: { c: 'puppets', p: 'light' } }),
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
test('backup: export, wipe, import: every key and the Ràdio Mellis shows come back as they were; another app\'s file is refused', { locale: 'es-ES' }, async (page) => {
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
  assert.match(facts, /Premios ganados: [1-9]\d*/, facts);
  assert.match(facts, /Emisiones de Radio Mellis: 1/, facts);
  const reloaded = page.waitForEvent('load');
  await page.locator('.kit-bk-yes').click();
  await reloaded;
  assert.deepEqual(await snapshot(page), before, 'every key is back, byte for byte');
  assert.deepEqual(await radioDo(page), [{ id: 's1', takes: [['audio/webm', 1, 2, 3, 250, 0, 7], null] }], 'the Ràdio Mellis show is back, byte for byte');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'es', 'the language came back too');
  await page.goto(URL_);
  await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
  assert.ok(await page.locator('#world-finger').isHidden(), 'the prizes are back');
});
test('backup: an older file of the app (without raw or recordings) imports too; cancel changes nothing', {}, async (page) => {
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
test('radio: a cover and its takes count together towards the 20 MB backup limit', {}, async page => {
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
for (const [width, height, text] of [[412, 915, 100], [360, 640, 130]]) {
  test('radio: every line of the family plays fits beside the microphone', { width, height, text }, async page => {
    await page.addInitScript(() => {
      navigator.mediaDevices.getUserMedia = async () => new AudioContext().createMediaStreamDestination().stream;
    });
    await page.goto(`${URL_}games/radio/index.html`);
    const fresh = await page.locator('.story .s-new').count();
    assert.equal(fresh, 3, 'three new plays');
    await page.locator('.story').first().tap();
    assert.deepEqual(await page.evaluate(() => Mellis.store.get('mellis.radio.opened', [])), ['whisper']);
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

async function paperStory(page) {
  await page.goto(`${URL_}games/radio/index.html`);
  await page.locator('#premiere-door').tap();
  await page.locator('.member').first().tap();
  await page.locator('.member').nth(1).tap();
  await page.locator('.member').nth(2).tap();
  assert.equal(await page.locator('.member.on').count(), 2);
  await resumeRadio(page, '.member.on >> nth=1');
  await page.locator('#who-next').tap();
  await resumeRadio(page, '#lever');
  const lever = await page.locator('#lever i').boundingBox();
  await page.mouse.move(lever.x + 10, lever.y + 10);
  await page.mouse.down();
  await page.mouse.move(lever.x + 10, lever.y + 50, { steps: 4 });
  await page.mouse.up();
  await page.locator('button.reel').first().waitFor();
  await resumeRadio(page, 'button.reel >> nth=0');
  const first = await page.evaluate(() => __radio().premiere.draft.reels);
  await page.locator('button.reel').nth(1).tap();
  await page.locator('#keep:enabled').waitFor();
  const second = await page.evaluate(() => __radio().premiere.draft.reels);
  await wholeWords(page, 'the three pictures');
  assert.ok(await page.locator('.quip').evaluate(e => +getComputedStyle(e).zIndex > 50), "the twins' line is read in front of the confetti");
  assert.deepEqual(second.map((n, i) => n !== first[i]), [false, true, false]);
  assert.equal(await page.locator('button.reel').count(), 0, 'only one swap');
  await resumeRadio(page, '#keep');
  await page.locator('#keep').tap();
  await resumeRadio(page, '#told');
  await page.locator('#told').tap();
  await resumeRadio(page, '#written');
  await page.locator('#p-back').tap();
  await page.locator('#p-back').tap();
  assert.equal(await page.locator('button.reel').count(), 0, 'going back never grants another swap');
  await page.locator('#keep').tap();
  await page.locator('#skip').tap();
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
    await resumeRadio(page, '[data-tick="0"][aria-pressed=true]');
    await page.locator('#peek').tap();
    if (i === 2) await resumeRadio(page, '#written');
    await page.locator('#written').tap();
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
  await resumeRadio(page, '#ready');
  await page.locator('#ready').tap();
}


test('radio: record a pair, share WAV and replay from a restored photo cover beside an older play', { width: 360, height: 640, locale: 'ca-ES' }, async page => {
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
  await paperStory(page);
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
  assert.ok((await page.locator('#scene').boundingBox()).width > 300, 'the stage takes nearly the whole width');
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
  await onScreen(page, '.credits .book, #encore, #share, #to-passport, #replay, #again', 'end of the show');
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
  assert.equal(await page.evaluate(() => Mellis.store.get('mellis.radio.premieres', 0)), 1);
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
  await page.locator('#roles-go').waitFor(); // alone she has every part: no lots to draw
});

// A microphone that hears a tone as loud as window.volume says
const toneMic = () => {
  if (!navigator.mediaDevices) return; // about:blank
  navigator.mediaDevices.getUserMedia = async () => {
    const ctx = new AudioContext(), out = ctx.createMediaStreamDestination(), tone = ctx.createOscillator();
    window.volume = ctx.createGain(); window.volume.gain.value = window.loud || 0;
    tone.connect(window.volume).connect(out); tone.start();
    return out.stream;
  };
};
test('radio: a short play for two: half of it is still there after closing, silence brings no parcel, their voices bring one, a replay none', { width: 360, height: 640 }, async page => {
  await page.addInitScript(toneMic);
  await page.goto(`${URL_}games/radio/index.html`);
  await onScreen(page, '#for-prize .w-for, #premiere-door, .story[data-id=whisper]', 'the first screen');
  assert.deepEqual(await page.evaluate(() => { const f = (n, v) => Array.from({ length: n }, (_, i) => v * (1 + (i % 3) * 0.05)), said = (r, v) => [...f(20, r), ...f(12, v), ...f(10, r)], { ear } = __radio(); return [ear([f(50, 0), f(50, 0)]), ear([f(50, 0.003), f(50, 0.003)]), ear([said(0.001, 0.003), said(0.001, 0.002), f(40, 0.001)]), ear([said(0.004, 0.2), null, true])]; }), [0, 0, 2, 2], 'a whisper over the noise of the phone is a voice; the noise alone is not');
  await page.locator('.story[data-id=whisper]').tap();
  await page.locator('.member').nth(0).tap(); await page.locator('.member').nth(1).tap();
  await page.locator('#who-next').tap();
  await page.locator('#spin').tap(); // one turn gives out all the parts
  await page.locator('#roles-go').tap();
  const read = async (from, to) => {
    for (let i = from; i < to; i++) {
      await page.waitForFunction(i => !document.getElementById('read').hidden && __radio().idx === i, i);
      const b = await page.locator('#mic').boundingBox();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await page.mouse.down(); await page.waitForTimeout(520); await page.mouse.up();
    }
  };
  const world = () => page.evaluate(() => JSON.parse(localStorage.getItem('mellis.world') || 'null')?.c?.radio || null);
  await read(0, 3);
  await page.waitForFunction(() => __radio().idx === 3);
  await page.waitForTimeout(200);
  await page.reload();
  await page.locator('#resume-play').tap();
  await read(3, 14);
  await page.locator('#stop').tap({ timeout: 20000 });
  assert.equal(await world(), null, 'nobody was heard: no parcel');
  assert.ok(await page.locator('#gift').isHidden());
  assert.match(await page.locator('#end-text').innerText(), /El paquet vos espera/, 'and nobody is blamed');
  await onScreen(page, '#retry, #share, #to-passport, #replay, #again', 'no parcel yet');
  await page.evaluate(() => { window.loud = 0.5; });
  await page.locator('#retry').tap();
  await read(0, 14);
  await page.locator('#pause').waitFor({ timeout: 20000 });
  const won = await world();
  assert.deepEqual([won.p, won.w.length, won.s.plays], [{ shell: 2 }, 1, { whisper: 1 }], 'saved before the show begins: a short play read by two');
  await page.locator('#stop').tap();
  await page.locator('#gift .w-gift').waitFor();
  await page.waitForTimeout(1000);
  await onScreen(page, '#gift .w-gift, #share, #to-passport, #replay, #again', 'the parcel');
  await page.locator('#replay').tap(); await page.locator('#stop').tap();
  await page.locator('#again').tap();
  assert.ok(await page.locator('#resume-play').isHidden(), 'nothing is left half way');
  assert.equal(await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('mellis-radio-draft'); r.onsuccess = () => { const db = r.result, q = db.transaction(db.objectStoreNames[0]).objectStore(db.objectStoreNames[0]).get('play'); q.onsuccess = () => { db.close(); ok(!!q.result); }; }; })), false, 'nor kept');
  await page.locator('.saved').first().tap(); await page.locator('#stop').tap();
  assert.ok(await page.locator('#gift').isHidden(), 'an old show brings no parcel');
  assert.deepEqual(await world(), won);
});
test('radio lighthouse: it says back her voice, the singers change it, the family\'s plays are its boats and stay as they were, and the great broadcast', { width: 360, height: 640 }, async page => {
  await page.addInitScript(toneMic);
  const door = `${URL_}world/index.html?fixture=1&corner=radio&levels=2212&land=double`, look = () => page.evaluate(() => Mellis.world.def('radio').own.look());
  const open = async () => { await page.goto('about:blank'); await page.goto(`${door}#radio`); await page.waitForFunction(() => window.Mellis?.world?.def('radio')?.own.look?.()); await page.waitForTimeout(1200); };
  await open();
  assert.ok(!(await page.evaluate(() => indexedDB.databases())).some((d) => d.name === 'mellis-radio'), 'the island never makes the database of the game');
  assert.equal((await look()).boats, 0);
  await radioDo(page, true);
  const was = await radioDo(page);
  await open();
  const first = await look();
  assert.deepEqual([first.boats, first.houses], [1, 1], 'a boat and a house for the play of before');
  await page.locator('.radio-boat').tap(); // a take that cannot be played stops nothing
  await page.waitForFunction(() => Mellis.world.def('radio').own.look().said === 1);
  // her voice: held while she speaks
  await page.evaluate(() => { window.loud = 0.5; });
  const m = await page.locator('.radio-mic').boundingBox();
  await page.mouse.move(m.x + m.width / 2, m.y + m.height / 2); await page.mouse.down();
  await page.waitForFunction(() => Mellis.world.def('radio').own.look().rec); await page.waitForTimeout(900);
  assert.ok((await look()).seen > 0.5 && await page.evaluate(() => [...document.querySelectorAll('.radio-wave')].some((e) => +e.style.opacity > 0.5)), 'she sees her voice go up the tower while she speaks'); await page.mouse.up();
  await page.waitForFunction(() => Mellis.world.def('radio').own.look().voice === 'mic');
  const key = (await look()).last.key;
  assert.ok(Math.abs(key / 440 - 1) < 0.05, `what it says back is what it has heard: ${key}`);
  for (const id of ['walrus', 'balloon', 'shell']) { await page.locator(`.radio-w [data-prize=${id}]`).tap(); await page.waitForFunction((id) => Mellis.world.def('radio').own.look().last.cast?.includes(id), id); }
  await page.waitForFunction(() => document.querySelector('.radio-w [data-prize=shell]').getBoundingClientRect().width > 1.7 * document.querySelector('.radio-w [data-prize=alien]').getBoundingClientRect().width);   // the one that speaks is the star…
  assert.ok((await look()).things > 4 && (await look()).last.star === 'shell', '…and the place goes its way');
  assert.deepEqual((await look()).stand, ['walrus', 'balloon', 'shell']);
  await page.locator('.radio-air.ready').tap({ force: true }); // it beats
  await page.waitForFunction(() => Mellis.world.def('radio').own.look().on);
  assert.ok(await page.locator('#trip').isHidden(), 'nothing covers the show');
  await page.locator('.radio-w [data-prize=alien]').tap({ force: true });
  assert.deepEqual((await look()).stand, ['walrus', 'balloon', 'shell'], 'during the show nobody moves from the balcony');
  await page.waitForFunction(() => !Mellis.world.def('radio').own.look().on, null, { timeout: 25000 });
  { const l = await look(); assert.ok(l.last.beats >= 30, 'the whole tune'); assert.deepEqual([l.last.stars, l.things, l.going], [['walrus', 'balloon', 'shell'], 0, 0], 'each has its turn in front, and nothing is left behind'); }
  assert.deepEqual(await radioDo(page), was, 'what the family recorded is as it was, byte for byte');
  assert.ok(!(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).includes('audio'), 'her voice is not kept anywhere');
});

// ---------- the Mellis rule in a representative game ----------
test('potions: from the shop to a dose changed, two misses, the story, a replay, an invention on her shelf', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}games/potions/index.html`);
  await page.locator('#brew').tap(); // the big button: a new girl starts at level 1
  await page.locator('#answers .bottle').first().waitFor();
  const task = () => page.evaluate(() => __potions().task);
  assert.equal(await page.evaluate(() => __potions().level), 1);
  const answer = answerOf(await page.locator('#question').innerText());
  const wrong = page.locator(`#answers .bottle:not([data-n="${answer}"])`);
  assert.equal(await page.locator('#hearts span').count(), 3, 'three hearts');
  const tip = () => page.locator('#mix').tap();
  const ready = () => page.waitForFunction(() => !__potions().busy);
  await wrong.nth(1).tap();
  await page.locator('[data-lang=es]').tap();
  await page.locator('[data-lang=ca]').tap();
  assert.equal(await page.locator('#answers .chosen').count(), 1);
  assert.equal(await page.locator('#answers .chosen').getAttribute('data-symbol'), await page.locator('#progress span').first().getAttribute('data-symbol'));
  await wrong.first().tap();
  assert.equal(await page.locator('#hearts .lost').count(), 0, 'she can still change her mind');
  await tip();
  await ready();
  assert.equal(await page.locator('#hearts .lost').count(), 1);
  assert.equal(await page.locator('.bottle.reveal').count(), 0, 'no hint on the first miss');
  await wrong.nth(1).tap();
  await tip();
  await page.locator('.bottle.reveal').waitFor();
  assert.equal(await page.locator('.bottle.reveal').getAttribute('data-n'), String(answer));
  const gestures = [];
  for (let i = 1; i < 6; i++) {
    await ready();
    const gesture = await task();
    if (gesture) {
      gestures.push(gesture);
      await page.locator('#' + gesture).tap();
      await page.waitForFunction(() => !__potions().busy && !__potions().task);
    }
    const n = answerOf(await page.locator('#question').innerText());
    await page.locator('#answers .bottle[data-n="' + n + '"]').tap();
    await tip();
  }
  assert.equal(new Set(gestures).size, 2, 'two different gestures between the doses');
  await page.locator('#shaker').waitFor();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.potions.creatures')).length), 1, 'saved before the bottle is shaken');
  for (let i = 0; i < 3; i++) await page.locator('#shaker').tap();
  await page.locator('#win').waitFor();
  assert.equal(await page.locator('#hearts .lost').count(), 2);
  assert.equal(await page.locator('#win-stars .stars.gold').count(), 0);
  await onScreen(page, '#gift .w-gift, #replay, #again, #to-garden, #other', 'potions: the win box');
  await page.locator('#replay').tap();
  await page.locator('#win').waitFor({ state: 'hidden' });
  await page.locator('#win').waitFor();
  assert.deepEqual(await page.evaluate(() => [Mellis.world.read('potions').have, Mellis.world.levels('potions').snail]), [1, 1], 'the customer she helped comes to the wood, once');
  await page.locator('#other').tap();
  // the bench of inventions: a colour, two spells and a voice
  await page.locator('#toy').tap();
  for (let i = 0; i < 4; i++) {
    await page.locator('#answers .bottle').first().tap();
    await ready();
  }
  await page.locator('[data-bit="0"]').tap();
  const name = await page.locator('#saved-note').textContent();
  await page.locator('#keep').tap();
  await page.reload();
  await page.locator('#open-shelf').tap();
  assert.equal(await page.locator('[data-story]').count(), 1, 'the customer she has helped is on the shelf');
  await page.locator('#saved').tap();
  assert.equal((await page.locator('[data-kept] .tag').innerText()).toLowerCase(), name.toLowerCase());
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.potions.creatures')).length), 1, 'neither replay nor invention pays twice');
});

// Shorten the empty road, but play the actual gates, retry, four performances and finish.
test('cheetah: a mixed race through four landscapes, a miss and a new example next time', { width: 360, height: 640 }, async page => {
  await page.goto(URL_ + 'games/cheetah/index.html');
  await page.locator('[data-mode=mix]').tap();
  await page.waitForFunction(() => window.__chita.race.gate);
  const first = await page.evaluate(() => {
    const r = window.__chita.race;
    // Put a wrong option in the starting lane, then let the gate arrive without input.
    if (r.gate.opts[1] === r.gate.q.answer) [r.gate.opts[0], r.gate.opts[1]] = [r.gate.opts[1], r.gate.opts[0]];
    r.gate.d = 10;
    return r.gate.q.show;
  });
  await onScreen(page, '#question, #lanes span, #dash', 'cheetah gate');
  assert.ok(await page.locator('#dash').isDisabled(), 'sprint rests at a new gate');
  await page.waitForFunction(() => window.__chita.race.frozen, null, { timeout: 5000 });
  assert.equal(await page.locator('#lanes .ok').count(), 0);
  assert.equal(await page.locator('#hearts .lost').count(), 1);
  const seen = new Set();
  const track = await page.locator('#track canvas').boundingBox();
  const tapLane = lane => page.touchscreen.tap(track.x + (lane + 1.5)*track.width/3, track.y + track.height*.55);
  for (let i = 0; i < 10; i++) {
    await page.waitForFunction(() => {
      const r = window.__chita.race;
      return r.gate && !r.gate.result && !r.frozen;
    });
    const lane = await page.evaluate(() => {
      const g = window.__chita.race.gate;
      g.d = Math.max(g.d, 30); // the race runs in real time: the gate must not get past a slow machine's tap
      return g.opts.indexOf(g.q.answer) - 1;
    });
    await tapLane(lane);
    assert.equal(await page.evaluate(() => window.__chita.race.lane), lane);
    assert.ok(await page.locator('#dash').isEnabled(), 'a lane tap arms the sprint');
    await page.evaluate(() => { window.__chita.race.gate.d = 2; });
    // The sign can already be off screen when Chrome gives control back to the test.
    await page.waitForFunction(i => {
      const r = window.__chita.race;
      if (r.qi !== i+1 || r.results[i] !== 'on') return false;
      if (r.gate?.result === 'right') r.gate.d = -10;
      return true;
    }, i);
    if (i === 9) break;
    await page.waitForFunction(() => window.__chita.race.showT || window.__chita.race.rocks.length || window.__chita.race.gate?.result === null);
    const scene = await page.evaluate(() => {
      const r = window.__chita.race;
      if (r.showT) return r.section.landscape;
      if (r.rocks.length) return 'rocks';
    });
    if (scene === 'rocks') {
      if (i === 1) {
        await page.evaluate(() => {
          const r = window.__chita.race;
          r.jumpT = 0; // the shortened gate can leave a same-lane jump in progress
          r.rocks[0].lane = r.lane;
          r.rocks[0].d = 2.4;
        });
        await page.waitForFunction(() => window.__chita.race.tripT > 0);
        await tapLane(-1);
        await tapLane(1);
        await page.waitForFunction(() => window.__chita.race.tripT <= 0);
        assert.equal(await page.evaluate(() => window.__chita.race.lane), 1, 'last tap during a trip wins');
      }
      await page.evaluate(() => { window.__chita.race.rocks.forEach(o => { o.d = -4; }); });
    } else if (scene) {
      seen.add(scene);
      assert.equal(await page.locator('#lanes span').count(), 0);
      assert.equal(await page.evaluate(() => window.__chita.race.lane), 0);
      await tapLane(1);
      if (i === 0) {
        await page.evaluate(() => { window.__chita.race.showT = .85; });
        const dash = await page.locator('#dash').boundingBox();
        for (let j = 0; j < 13; j++) {
          await page.touchscreen.tap(dash.x + dash.width/2, dash.y + dash.height/2);
          await page.waitForTimeout(200);
        }
        assert.equal(await page.evaluate(() => window.__chita.race.gate.committed), false, 'repeated rolls never sprint into a new gate');
        assert.ok(await page.locator('#dash').isDisabled());
      } else await page.evaluate(() => { window.__chita.race.showT = .999; });
      await page.waitForFunction(() => !window.__chita.race.showT);
      assert.equal(await page.evaluate(() => window.__chita.race.lane), 1, 'a lane tap beside Chita survives a surprise');
    }
  }
  assert.equal(seen.size, 4);
  await page.waitForFunction(() => window.__chita.race.phase === 'arrival');
  assert.equal(await page.evaluate(() => window.__chita.race.lane), 0);
  await page.locator('#track').tap();
  assert.ok(await page.evaluate(() => window.__chita.race.done), 'tap skips the celebration');
  await page.locator('#win:not([hidden])').waitFor();
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 2);
  await onScreen(page, '#again, #gift .w-gift', 'cheetah win');
  assert.equal(await page.evaluate(() => Mellis.world.read('cheetah').have), 1);
  await page.locator('#gift .w-gift').tap();
  await atTheDoor(page, 'cheetah');
  await page.locator('#arrival').tap();
  await page.locator('.arrival.named').waitFor();
  await page.locator('.a-thing').first().tap();
  await page.locator('#arrival').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('.ct-piece').count(), 12);
  const piece = page.locator('.ct-piece.w-lv2');
  const id = await piece.getAttribute('data-prize');
  assert.ok((await piece.boundingBox()).width >= 56);
  await piece.tap();
  await page.locator('.ct-placed').waitFor();
  await page.locator('#play').tap();
  await page.locator('[data-mode=mix]').tap();
  assert.deepEqual(await page.evaluate(() => window.__chita.race.route.map(p => p.id)), [id]);
  assert.ok(await page.evaluate(old => window.__chita.race.qs.some(q => q.review && q.show !== old), first));
});

// ---------- El mercat de la Guardiola ----------
test('market: check and correct the change, no early rewards, miss returns after the parade', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await page.goto(URL_ + 'games/shop/');
  await page.locator('[data-level="7"]').tap();
  const first = await page.evaluate(() => __shop().current);
  const verdict = (yes) => page.locator('[data-answer="' + (yes ? 'yes' : 'fix') + '"]');
  const coin = v => page.locator('#wallet [data-v="' + v + '"]');
  const pay = page.locator('#pay');
  await verdict(first.offer !== first.target).tap();
  if (first.offer === first.target) await coin(100).tap();
  await pay.tap();
  await page.waitForFunction(() => !__shop().busy && document.querySelectorAll('#hearts .lost').length === 1);
  assert.ok(await pay.isDisabled(), 'change the answer before trying again');
  for (let i = 0; i < 8; i++) {
    const q = await page.evaluate(() => __shop().current);
    assert.equal(await page.evaluate(() => localStorage.getItem('mellis.shop.items')), null);
    await verdict(q.offer === q.target).tap();
    if (q.offer !== q.target) {
      for (const v of await page.evaluate(() => __shop().fewest(__shop().current.target, 7))) await coin(v).tap();
    }
    await pay.tap();
    if (i < 7) await page.waitForFunction(i => __shop().done === i + 1 && !__shop().busy, i);
  }
  await page.locator('#show.party').waitFor();
  assert.equal(await page.locator('#queue .walker .use').count() >= 8, true, 'everybody uses what they bought');
  await page.locator('#win').waitFor();
  assert.equal(await page.locator('#paper .row').count(), 10);
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 2);
  assert.equal(await page.evaluate(() => Object.keys(JSON.parse(localStorage['mellis.shop.items'])).length), 8);
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage['mellis.shop.weak'])), [first.key]);
  assert.deepEqual(await page.evaluate(() => Mellis.world.parcels('shop')), [{ prize: 'gum', level: 2, from: 0 }], 'a parcel for her stall on the island');
  await onScreen(page, '#gift .w-gift, #again', 'market win');
  await page.locator('#again').tap();
  assert.ok(await page.evaluate(() => __shop().done === 0 && !document.querySelector('#play').hidden), 'the next round starts');
});

test('market: what she had sold is already her stall, a parcel opens there, and she serves: a machine, the till, Guardiola, the basket, the photo', { width: 360, height: 640 }, async (page) => {
  await page.goto(URL_ + 'games/shop/');
  await page.evaluate(() => { localStorage.removeItem('mellis.world'); localStorage.setItem('mellis.shop.items', JSON.stringify({ '🍎': 2, '🎈': 2, '🧦': 2, '🍦': 1, '🎩': 1 })); });
  await page.evaluate(() => Mellis.world.win('shop', 2));               // she had not been on the island yet
  await page.goto(`${URL_}world/index.html?land=double#shop`);
  await atTheDoor(page, 'shop');
  await page.waitForFunction(() => Mellis.world.parcels('shop').length === 0 && document.querySelector('#stage .w-lv2[data-prize="gum"]') && !Mellis.island.room.busy, null, { timeout: 20000 });
  assert.deepEqual(await page.evaluate(() => [Mellis.world.state().c.shop.p, Object.keys(Mellis.store.get('mellis.shop.items')).length]), [{ gum: 2, scale: 3, parrot: 1 }, 5], 'the album of the game brings two more, and stays');
  await onScreen(page, '.shop-c, .shop-desk button, .shop-drum', 'her stall');
  const price = +(await page.locator('.shop-tag').innerText()).match(/\d+/)[0];
  await page.locator('#stage [data-prize=gum]').click();
  await page.locator('.shop-c [data-on=gum]').waitFor();                // the splat stays on the customer
  assert.equal(await page.locator('.w-chip').count(), 0, 'a machine serves: no trip is offered');
  await page.locator('.shop-basket').click();
  await onScreen(page, '.shop-x, .shop-all button', 'the basket');
  assert.equal(await page.locator('.shop-all button:not(:disabled)').count(), 5);
  await page.locator('.shop-all button:not(:disabled)').first().click();
  await page.locator('.shop-c [data-on^=ware]').first().waitFor();
  await page.locator('.shop-till').click();
  await page.waitForFunction((n) => Mellis.world.get('shop', 'pig', 0) >= n, price * 2);
  await page.waitForFunction(() => document.querySelector('.shop-c') && !document.querySelector('.shop-c [data-on]'), null, { timeout: 9000 }); // the next one
  await page.locator('.shop-pig').click();
  await page.locator('.shop-party').waitFor();
  assert.equal(await page.evaluate(() => Mellis.world.get('shop', 'pig', 0)), 0, 'the money is spent on the party');
  // every machine on one customer, piled up: the face is free, and their photo stays in the stall
  await page.goto(`${URL_}world/index.html?fixture=1&land=double&corner=shop&n=12&all=2#shop`);
  await page.locator('.shop-c').waitFor();
  await page.waitForFunction(() => !Mellis.island.room.busy);
  for (const id of await page.evaluate(() => Mellis.world.def('shop').prizes.map((p) => p.id))) await page.locator(`#stage [data-prize=${id}]`).click();
  await page.waitForFunction(() => document.querySelector('.shop-wall .shop-snap'), null, { timeout: 15000 });
  const hidden = await page.evaluate(() => {
    const face = document.querySelector('.shop-c .shop-face').getBoundingClientRect(), css = document.createElement('style');
    css.textContent = '.shop-c .shop-on, .shop-c .shop-on * { pointer-events: auto !important; }'; document.head.append(css);
    return [[37, 49], [63, 49], [50, 66]].filter(([x, y]) => document.elementsFromPoint(face.left + face.width * x / 100, face.top + face.height * y / 100).some((el) => el.closest('.shop-on') && el.tagName !== 'svg' && el.tagName !== 'SPAN'));
  });
  assert.deepEqual(hidden, [], 'both eyes and the mouth are in sight under the pile');
  assert.equal(await page.evaluate(() => Object.values(Mellis.world.get('shop', 'photos', {})).flat().length), 1);
  await page.locator('.shop-wall').click();
  await onScreen(page, '.shop-x, .shop-photos button', 'the photos');
});
for (const [width, height, text] of [[360, 640, 100], [1280, 720, 100], [360, 640, 130]]) {
  test('market: basket, change and cents fit the counter', { width, height, text }, async page => {
    for (const n of [5, 6, 7, 8]) {
      await page.goto(URL_ + 'games/shop/');
      await onScreen(page, '.level', 'market levels');
      await page.locator('[data-level="' + n + '"]').tap();
      await onScreen(page, '#choices button, #verdict button, #pay', 'market options');
      if (n === 7) await page.locator('[data-answer="fix"]').tap();
      await fits(page, ['#order', '#price', '#line', '#task', '#pay'], 'market question');
      await onScreen(page, '#wallet button, #pay', 'market checkout');
    }
  });
}

// ---------- The smallest phone: the older games show their whole play screen ----------
// Everything she needs to answer (the clock face, the last day of the month, the button) is on screen without scrolling.
test('clock, calendar, cheetah, shop and monsters fit the play screen at 360 × 640', { width: 360, height: 640 }, async (page) => {
  for (const [game, start, parts] of [
    ['clock', '.level[data-level="1"]', ['#clock', '#done']],
    ['clock', '.level[data-level="4"]', ['#clock', '#done']],
    ['calendar', '.level[data-level="1"]', ['#bubble', '#grid .cell:last-child']],
    ['cheetah', '#modes button:nth-child(1)', ['#hearts', '#question', '#track', '#dash']],
    ['shop', '.level[data-level="4"]', ['#tray', '#wallet', '#pay']],
    ['monsters', '.level[data-level="3"]', ['#order-en', '#monster', '#panel', '#alive']],
  ]) {
    await page.goto(`${URL_}games/${game}/index.html${game === 'calendar' ? '?tear=0' : ''}`);
    await page.locator(start).click();
    await page.locator(parts[parts.length - 1]).waitFor();
    const off = await page.evaluate((sel) => sel.filter((q) => {
      const r = document.querySelector(q).getBoundingClientRect(), bar = document.querySelector('.topbar').getBoundingClientRect().bottom;
      return !(r.height > 20 && r.top >= bar - 8 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1);
    }), parts);
    assert.deepEqual(off, [], `${game} (${start}): off the screen`);
  }
});

// ---------- Què tenc al cap?: the family judges (the Mellis rule's exception 9) ----------
// Every screen of a round at the floor, upright (the turn turns itself sideways) and on its side from "pass the phone" on, with bigger text and dark.
for (const [width, height, text, dark] of [[360, 640, 100, false], [640, 360, 130, true], [360, 640, 130, false]]) {
  test('hat: a round of Què tenc al cap? (setup, pass the phone, the sideways turn, a pass breaks a heart at once, no hearts ends the turn, the parade finale and island parcel)', { width: 360, height: 640, text, dark }, async (page) => {
    const upright = height > width, oneScreen = upright && text === 100;
    const state = () => page.evaluate(() => { const s = window.__hat(); return { screen: s.screen, turn: s.turn, total: s.total, playing: s.playing, out: s.out, hearts: s.hearts, got: s.got.length, card: s.current && s.current.k, won: s.won }; });
    await page.goto(`${URL_}games/hat/index.html`);
    await page.evaluate(() => localStorage.setItem('mellis.passport.family', JSON.stringify([{ id: 'm1', e: '👧', name: 'Ona' }, { id: 'm2', e: '👧🏻', name: 'Mar' }, { id: 'm3', e: '👩', name: 'Mama' }, { id: 'm4', e: '👨', name: 'Papa' }])));
    await page.reload();
    await fits(page, [...TOP, '#capell', '#say', '.member', '.deck', '#for-prize .w-for', '#go'], 'hat: setup');
    assert.equal(await page.locator('.member.on').count(), 3, 'the two girls and one grown-up to start with');
    assert.ok(await page.locator('#go').isDisabled(), 'no start without a deck');
    const decks = await page.evaluate(() => window.__hat().decks.map((d) => [d.id, d.cards.length, new Set(d.cards.map((c) => c.k)).size, d.cards.every((c) => c.pic && c.name.ca && c.name.es && c.name.en)]));
    assert.equal(decks.length, 8, 'eight decks including Actions and Feasts');
    for (const [id, n, unique, whole] of decks) assert.ok(n >= 20 && unique === n && whole, `the ${id} deck: ${n} cards, each once, with a picture and CA/ES/EN`);
    await page.locator('.deck[data-id=animals]').click();
    if (oneScreen) await onScreen(page, '#go', 'hat: setup');
    await page.evaluate(() => window.__hat.speed(60000, 40, 1000, 600)); // the first turn ends by its hearts: a busy machine must not run out of time in it
    await page.locator('#go').click();
    if (!upright) { await page.setViewportSize({ width, height }); assert.equal(await page.evaluate(() => Kit.turn.up), false, 'the only game played on its side'); }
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
    if (upright) assert.ok(lay.gl.t < 1 || lay.gl.b > lay.H - 1, 'upright: the screen turned itself, the grips are at the top and bottom');
    else assert.ok(lay.gl.l < 1 && lay.gr.r > lay.W - 1, 'sideways: the grips are left and right');
    const hat = await page.evaluate(() => { const r = (s) => document.querySelector(s); return { brimTop: r('.brim').offsetTop, bandTop: r('.band').offsetTop, cardBottom: r('#card').offsetTop + r('#card').offsetHeight, stage: r('.stage').offsetHeight, crown: r('.crown').offsetHeight }; });
    assert.ok(hat.cardBottom <= hat.bandTop + 1 && hat.bandTop < hat.brimTop && hat.crown > hat.stage * 0.85, 'the crown, then its gold band, then the brim at the bottom');
    const word = await page.evaluate(() => { const w = document.getElementById('card-word'), c = document.getElementById('card'); return { size: parseFloat(getComputedStyle(w).fontSize) / document.querySelector('.stage').offsetHeight, cutW: w.scrollWidth > w.clientWidth + 1, cutH: c.scrollHeight > c.clientHeight + 1, text: w.textContent }; });
    assert.ok(word.size >= 0.085 && !word.cutW && !word.cutH, `the word «${word.text}» is big (${(word.size * 100).toFixed(1)} % of the screen's short side) and whole`);
    if (!oneScreen) return;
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
    if (oneScreen) await inTheClear(page, '.mini, #sum-next', 'hat: after a turn');

    // turns 2 and 3: guessed cards until the time runs out (the clock jumps to its end: nobody waits for it, and a busy machine has time for its seven cards)
    await page.evaluate(() => window.__hat.speed(60000, 40));
    for (const turn of [1, 2]) {
      await page.locator('#sum-next').click();
      assert.equal((await state()).turn, turn, 'the next one wears the hat');
      assert.ok(await page.locator('#steps').isHidden(), 'turns 2+ show the quick swap card instead of repeating rules');
      await page.locator('#ready').click();
      await page.waitForFunction(() => window.__hat().playing);
      for (let i = 0; i < 7; i++) { await page.locator('#got').click(); await page.waitForTimeout(380); }
      await page.evaluate(() => { const now = performance.now; performance.now = () => now.call(performance) + 60000; setTimeout(() => { performance.now = now; }, 900); });
      await page.locator('#summary:not([hidden])').waitFor({ timeout: 20000 });
      assert.match(await page.locator('#sum-say').innerText(), /^Temps!/, 'time is up');
    }
    await page.locator('#sum-next').click();
    await page.locator('#finale:not([hidden])').waitFor();
    assert.equal(await page.locator('#fin-cast .fin-player').count(), 3, 'the Hat Parade shows all players');
    await page.locator('#win:not([hidden])').waitFor({ timeout: 5000 });
    s = await state();
    assert.equal(s.total, 15, '1 + 7 + 7 cards for the family');
    assert.deepEqual(s.won, { stars: 3, prize: 'tophat', level: 3, gold: true, again: false }, '15 cards in 3 turns: three stars and the first hat, golden, saved to the island');
    assert.equal(await page.locator('#win-stars .stars span:not(.off)').count(), 3);
    assert.deepEqual(await page.evaluate(() => Mellis.world.read('hat')), { have: 1, total: 12, gold: 1 }, 'the golden hat is saved on the island');
    assert.ok(await page.locator('#gift .w-gift').isVisible(), 'the parcel button leads to the island');
    await fits(page, ['.win-box', '#win-text', '#gift .w-gift', '#again'], 'hat: the family total');
    if (oneScreen) await onScreen(page, '#gift .w-gift, #again, #win-text, .fam, .crowned', 'hat: the family total');
  });
}
test('hat: two players (one describes every card), a slow round gives one star and a plain hat; the timed turn keeps the Mellis rule\'s own layers away', { width: 360, height: 640 }, async (page) => {
  await page.goto(`${URL_}games/hat/index.html`);
  await page.locator('.member.on').nth(2).click();
  assert.equal(await page.locator('.member.on').count(), 2);
  await page.locator('.member.on').first().click();
  assert.ok(await page.locator('#go').isDisabled(), 'one player is not enough');
  await page.locator('.member').first().click();
  await page.locator('.deck[data-id=all]').click();
  await page.evaluate(() => window.__hat.speed(700, 30, 250, 200));
  await page.locator('#go').click();
  for (const turn of [0, 1]) {
    assert.equal(await page.locator('.teller').count(), 1, 'one describer');
    if (turn === 1) await page.evaluate(() => window.__hat.speed(20000, 30, 700, 200)); // a long turn, started by mistake
    await page.locator('#ready').click();
    if (turn === 1) { // ⏹️ for the grown-up: a brush does nothing, a finger that stays ends the turn
      await page.waitForFunction(() => window.__hat().playing);
      await page.locator('#stop').dispatchEvent('pointerdown');
      await page.waitForTimeout(80);
      await page.locator('#stop').dispatchEvent('pointerup');
      await page.waitForTimeout(800);
      assert.ok((await page.evaluate(() => window.__hat().playing)), 'a brush on ⏹️ does not stop the turn');
      await page.locator('#stop').dispatchEvent('pointerdown');
      await page.waitForFunction(() => !window.__hat().playing, null, { timeout: 2000 });
    }
    await page.locator('#summary:not([hidden])').waitFor({ timeout: 6000 });
    assert.equal(await page.locator('#missed .mini').count(), 1, 'the card that was up when the time ran out is shown');
    await page.locator('#sum-next').click();
  }
  await page.locator('#win:not([hidden])').waitFor({ timeout: 5000 });
  const won = await page.evaluate(() => window.__hat().won);
  assert.deepEqual(won, { stars: 1, prize: 'tophat', level: 1, gold: false, again: false }, 'no cards: one star, and still a (plain) hat for playing');
  assert.equal(await page.locator('#mellis-rule .out:not([hidden])').count(), 0, 'never the "no hearts" restart layer');
});
test('hat corner: La capelleria d\'en Capell opens 12 worlds, mixes all layers, turns the tiered stand, runs the Mallorcan parade, and migrates old saves', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}${FIX}&corner=hat&levels=222000032&guests=3#hat`);
  await page.locator('.hat-shop-model').waitFor();
  assert.equal(await page.locator('.hat-shop-model svg.hat-twin .kid').count(), 1, 'uses a single shared lab twin drawing');
  // Unwon hats show as soft silhouettes on the tiered stand; top row has 48px+ targets
  assert.ok(await page.locator('.hat-slot.hat-ghost').count() >= 1, 'unwon hats show as soft silhouettes');
  const topSizes = await page.evaluate(() => [...document.querySelectorAll('.hat-top button')].filter((b) => !b.hidden).map((b) => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height); }));
  assert.ok(topSizes.every((s) => s >= 47), `all top buttons >= 48px (${topSizes})`);
  // Off-screen stand side is inert and cannot scroll the corner off-centre on focus!
  const focusCheck = await page.evaluate(() => {
    const offSide = document.querySelector('.hat-side.off');
    const offBtn = offSide && offSide.querySelector('button');
    if (offBtn) offBtn.focus();
    const focused = document.activeElement;
    const scrolled = ['#stage', '.hat-w', '.hat-shop', '.hat-carousel', '.hat-sides']
      .map((s) => { const e = document.querySelector(s); return e ? [s, e.scrollLeft, e.scrollTop] : null; })
      .filter((x) => x && (x[1] !== 0 || x[2] !== 0));
    return { inert: !!(offSide && offSide.inert), tookFocus: !!(offSide && offSide.contains(focused)), scrolled };
  });
  assert.deepEqual(focusCheck, { inert: true, tookFocus: false, scrolled: [] }, 'off-screen stand side is inert and never scrolls the stage');
  // Turn tiered stand to side 2 (party..crown) and put chef hat on twin 1 -> opens Kitchen world!
  await page.locator('.hat-turn-btn[data-dir="1"]').click();
  await page.locator('.hat-slot[data-prize=chef]').click();
  assert.equal(await page.locator('.hat-model .hat-worn').count(), 1, 'one hat worn');
  assert.ok(await page.locator('.hat-w.in-world').count() === 1, 'world mode opens into the Kitchen');
  assert.ok(await page.locator('.hat-prop:not([hidden])').isVisible(), 'interactive soup pot gesture is ready');
  assert.match(await page.locator('.hat-cap').innerText(), /sopa/i, 'Kitchen soup reaction active');
  assert.ok(await page.locator('#trip').isHidden(), 'putting a hat on uses the tap without opening trip bar');
  // Tap the middle of the world backdrop -> launches the big full-scene event!
  await page.locator('.hat-world').click({ position: { x: 180, y: 180 } });
  assert.ok(await page.locator('.hat-event-layer .he-actor').count() >= 4, 'tapping the world launches big full-scene event actors');
  // Tap the scene gesture -> soup boils over
  await page.locator('.hat-prop').click();
  // Stack witch hat from the world dock -> Kitchen + Witch = Sopa de granotes (transforms sky, ground & bespoke cauldron!)
  await page.locator('.hat-pick[data-pick=witch]').click();
  assert.equal(await page.locator('.hat-model .hat-worn').count(), 2, 'two hats stacked');
  assert.match(await page.locator('.hat-cap').innerText(), /granotes/i, 'special two-hat mixed world');
  assert.ok(await page.locator('.hw-bespoke svg').count() === 1, 'bespoke mixed world layer active');
  // Stack a 3rd hat -> wobbly Hat Tower, tap model -> sneeze & back to shop
  await page.locator('.hat-pick[data-pick=tophat]').click();
  assert.equal(await page.locator('.hat-model .hat-worn').count(), 3, 'three-hat tower');
  assert.match(await page.locator('.hat-cap').innerText(), /Torre de capells/, 'three hats form a tower');
  await page.locator('.hat-model').click();
  await page.waitForFunction(() => !document.querySelector('.hat-w.in-world'));
  // Switch to En Boli -> independent outfit; cap opens the Skatepark
  await page.locator('.hat-av[data-m=boli]').click();
  await page.locator('.hat-turn-btn[data-dir="-1"]').click();
  await page.locator('.hat-slot[data-prize=cap]').click();
  assert.match(await page.locator('.hat-cap').innerText(), /pastilla/i, 'Skatepark world opens for En Boli');
  // Launch Mallorcan street parade with scrolling houses, balconies & 4 models
  await page.locator('.hat-parade-btn').click();
  await page.locator('.hat-parade:not([hidden])').waitFor();
  assert.equal(await page.locator('.hat-p-walk').count(), 4, 'all 4 models march in the street parade');
  assert.ok(await page.locator('.hat-p-scroll > svg').count() === 1, 'scrolling Mallorcan street present');
  await page.locator('.hat-p-close').click();
  // Direct ?step= URL hooks work immediately & fit without scrolling
  await page.goto(`${URL_}games/hat/index.html?step=finale&gold=1&hat=witch`);
  await page.locator('#finale:not([hidden])').waitFor();
  assert.ok(await page.locator('#fin-world svg').count() === 1, 'finale opens the hat living world');
  await page.goto(`${URL_}games/hat/index.html?step=win&gold=1&hat=crown`);
  await page.locator('#win:not([hidden])').waitFor();
  await onScreen(page, '#win-stars, #gift, #again', 'hat win upright');
  // Old save migration on the real island
  await page.goto(`${URL_}index.html`);
  await page.evaluate(() => { localStorage.removeItem('mellis.world'); localStorage.setItem('mellis.hat.hats', JSON.stringify({ 0: 1, 7: 2 })); });
  await page.reload();
  assert.deepEqual(await page.evaluate(() => Mellis.world.state().c.hat.p), { tophat: 1, witch: 3 }, 'old mellis.hat.hats migrated cleanly');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.hat.hats'))), { 0: 1, 7: 2 }, 'old key is never deleted');
});

// ---------- what the polish pass of 1.45.2 fixed (each stays fixed) ----------
const box = (page, sel) => page.locator(sel).first().evaluate((e) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; });
const overlap = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
test('L\'escola dels monstres: Doctor Bubbles and It\'s alive! keep clear of the order', { width: 360, height: 640 }, async (page) => {
  await page.goto(`${URL_}games/monsters/index.html`);
  await page.locator('.level').first().click();
  await page.locator('#order-en .w').first().waitFor();
  const order = await box(page, '.order');
  assert.ok(!overlap(await box(page, '#order-en'), await box(page, '#dr')), 'Doctor Bubbles covers the sentence');
  assert.ok(!overlap(order, await box(page, '#alive')), 'It\'s alive! covers the order');
});
test('screen readers: the icon buttons are named in the language in use', { locale: 'es-ES' }, async (page) => {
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
// Waits until this is the only shell cache (waitForFunction takes a promise for a yes, so it cannot ask the caches).
async function onlyShell(page, name) {
  let have = [];
  for (const end = Date.now() + 90000; Date.now() < end; await page.waitForTimeout(100)) { // a busy machine downloads the whole app slowly
    have = await page.evaluate(() => shellCaches());
    if (have.length === 1 && have[0] === name) return;
  }
  assert.fail(`the caches are ${have.join(', ')}, not only ${name}`);
}
test('service worker: cache named after the version, no reload on first install, a release in that same session waits while busy, then reloads once, offline', { sw: true }, async (page, ctx) => {
  bumped = false;
  await hub(page);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 90000 });
  await page.evaluate(() => { window.__same = 1; });
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => window.__same), 1, 'the first install does not reload the page');
  assert.deepEqual(await page.evaluate(() => shellCaches()), [`${ID}-${VERSION}`], 'the cache is named after the version');
  // No reload in between: a release that comes out during the very first session must apply too.
  bumped = true; // a new release is out
  await page.evaluate(() => { Mellis.busy(true); document.dispatchEvent(new Event('visibilitychange')); }); // the app comes back to the screen
  await onlyShell(page, `${ID}-${VERSION}-next`);
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => window.__same), 1, 'no reload while the page says it is busy');
  const reloaded = page.waitForEvent('load', { timeout: 30000 });
  await page.evaluate(() => Mellis.busy(false));
  await reloaded;
  await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
  assert.equal(await page.evaluate(() => window.__same), undefined, 'the hub reloaded to show the new version once it was free');
  await page.evaluate(() => { window.__same = 2; });
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => window.__same), 2, 'only once');
  bumped = false;
  await ctx.setOffline(true);
  await page.reload();
  await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
  await page.goto(`${URL_}games/potions/index.html`);
  await page.locator('#brew').waitFor();
  await page.goto(`${URL_}learn/animals/index.html`);
  await page.locator('#map .lesson').first().waitFor();
  await ctx.setOffline(false);
});
test('service worker: an update never reloads a game mid-play, even in the first session; home gets the new version', { sw: true }, async (page) => {
  bumped = false;
  await page.goto(`${URL_}games/potions/index.html`); // the very first page opened, no worker yet
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 90000 });
  await page.locator('#brew').click();
  await page.locator('#answers .bottle').first().waitFor();
  await page.evaluate(() => { window.__same = 1; });
  bumped = true;
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await onlyShell(page, `${ID}-${VERSION}-next`);
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => window.__same), 1, 'the game was not reloaded');
  assert.ok(await page.locator('#play').isVisible(), 'still playing');
  await page.goto(URL_);
  await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
  await page.evaluate(() => { window.__same = 3; });
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => window.__same), 3, 'the hub opened with the new version does not reload again');
  bumped = false;
});

// ---------- La baralla de la Pica: setup, adult-plays-last, table, album & Mellis rule ----------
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
  [360, 640, 130, true], [1280, 720, 100, false],
]) {
  test('cards: setup, table and album fit on phone sizes in light and dark', { width, height, text, dark, motion: 'reduce' }, async (page) => {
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
    await inViewport(page, ['#start-btn', '#decks', '#shadow .w-for'], 'cards setup above fold');
    assert.deepEqual(await page.evaluate(() => Mellis.world.state().c.cards.p), { serra: 1, comet: 3, rex: 1, rocket: 3 });
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage['mellis.cards.album'])), { w01: 1, s12: 2, d12: 1, i12: 2 });
    assert.equal((await page.locator('#album-badge').innerText()).trim(), '4/48');
    // Open album and inspect all 4 tabs + card modal
    await page.locator('#album-btn').click();
    await page.locator('#album:not([hidden])').waitFor();
    assert.equal(await page.locator('#album-grid .album-cell').count(), 12, '12 cards on wonders tab');
    await fits(page, [...TOP, '#album-tabs'], 'cards album');
    await page.locator('#album-grid .album-cell:not([disabled])').first().click();
    await page.locator('#card-modal:not([hidden])').waitFor();
    await fits(page, ['#modal-close'], 'cards detail modal');
    await inViewport(page, ['#modal-name', '#modal-fact', '#modal-close'], 'cards modal above fold');
    await page.locator('#modal-close').click();
    await page.locator('#album-back').click();
    // Start a 3-player game with adult-plays-last ON
    await page.locator('#start-btn').click();
    await page.locator('#play:not([hidden])').waitFor();
    await fits(page, ['#target-bar', '#hand-cards', '#play-btn'], 'cards table');
    await inViewport(page, ['#target-bar', '#slots', '#hand-cards', '#play-btn'], 'cards table above fold');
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

for (const [width, height, dark] of [[360, 640, false]]) {
  test('cards: Pica tap quip, Market swap, full 5-target round, 3-tap foil pack rip and 3D flips into album', { width, height, dark, motion: 'reduce' }, async (page) => {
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
    assert.equal(await page.locator('.turn-tab.locked').count(), 0, 'neither child is an adult');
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
    assert.deepEqual(await page.evaluate(() => Mellis.world.state().c.cards.w), [{ p: 'tri', l: 3, f: 0 }], 'saved before opening the pack');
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
    await inViewport(page, ['#pack-cards', '#pack-again', '#pack-album-btn', '#gift .w-gift', '#nest'], 'cards pack flipped above fold');
    // Fly into Album and verify 3 cards saved (including 1 golden foil!)
    await page.locator('#pack-album-btn').click();
    await page.locator('#album:not([hidden])').waitFor();
    const album = await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.cards.album') || '{}'));
    assert.equal(Object.keys(album).length, 3, '3 Wonder Cards saved in mellis.cards.album');
    assert.ok(Object.values(album).includes(2), '3-star pack includes at least 1 Golden Foil card');
    await page.locator('#album-back').click();
    await page.locator('#gift .w-gift').waitFor();
    await page.reload();
    assert.deepEqual(await page.evaluate(() => Mellis.world.state().c.cards.w), [{ p: 'tri', l: 3, f: 0 }], 'new cards cannot be imported again as old prizes');
  });
}

test('cards: Mellis rule 1st miss bounces back, 2nd miss reveals valid combo without awarding, 0 hearts restarts fresh', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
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
  await page.locator('#next-target').click();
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

// ---------- El bosc de la Nou (games/memory/): its questions are in scripts/test.mjs ----------
const WOOD = `${URL_}games/memory/index.html`;
const wood = (page) => page.evaluate(() => window.__memory());
// The two places of one pair still hidden, and a place that is not its partner
const hidden = (page) => page.evaluate(() => {
  const { cards } = window.__memory(), left = [...document.querySelectorAll('.card')].map((e, i) => (e.classList.contains('found') ? -1 : i)).filter((i) => i >= 0);
  const a = left[0], b = left.find((i) => i !== a && cards[i].pairId === cards[a].pairId);
  return { a, b, other: left.find((i) => i !== a && i !== b) };
});
// The island's first three doors. The ordinary rounds, including misses and reveals, have their own tests.
async function firstGift(page, id, box = '#win') {
  const gift = page.locator(box + ' .w-gift');
  await gift.waitFor();
  await inTheClear(page, box + ' .w-gift', id + ': the way to the parcel');
  assert.equal(await page.locator(box + ' :is(a,button):visible').count(), 1);
  assert.equal(await gift.getAttribute('href'), URL_ + 'world/index.html#' + id);
  assert.equal(await page.evaluate(id => Mellis.world.parcels(id).length, id), 1);
}

test('first visit: memory opens on pictures and finishes without the feast arrow', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await page.goto(WOOD + '?go=1');
  const { deck, cards } = await wood(page);
  assert.equal(deck, 'classic');
  assert.equal(cards.length, 8);
  assert.equal(await page.locator('.card.first-touch').count(), 1);
  await inTheClear(page, '.card', 'the little board');
  for (let i = 0; i < cards.length / 2; i++) {
    await page.waitForFunction(() => !__memory().locked);
    const { a, b } = await hidden(page);
    await page.locator('.card').nth(a).tap();
    if (!i) {
      await page.locator('[data-lang=es]').tap();
      assert.equal(await page.locator('.first-touch').count(), 0);
    }
    await page.locator('.card').nth(b).tap();
    await page.locator('#show').waitFor();
    await page.waitForTimeout(500);
    await page.locator('#show').tap();
  }
  await firstGift(page, 'memory');
});

test('first visit: potions from the first bottle to the parcel', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await page.goto(URL_ + 'games/potions/index.html?go=1');
  assert.equal(await page.locator('.bottle.first-touch').count(), 1);
  await inTheClear(page, '#answers .bottle', 'the first dose');
  for (let i = 0; i < 4; i++) {
    await page.waitForFunction(i => __potions().done === i && !__potions().busy, i);
    const task = await page.evaluate(() => __potions().task);
    if (task) {
      await page.locator('#' + task).tap();
      await page.waitForFunction(() => !__potions().busy && !__potions().task);
    }
    const n = answerOf(await page.locator('#question').innerText());
    await page.locator('#answers [data-n="' + n + '"]').tap();
    if (!i) await page.locator('[data-lang=en]').tap();
    assert.equal(await page.locator('.first-touch').count(), 0);
    await page.locator('#mix').tap();
  }
  for (let i = 0; i < 3; i++) await page.locator('#shaker').tap();
  await firstGift(page, 'potions');
});

test('first visit: Chita waits for a lane and keeps the full race record separate', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await page.goto(URL_ + 'games/cheetah/index.html?go=1');
  await page.locator('#lanes span').first().waitFor();
  assert.equal(await page.locator('#lanes .first-touch').count(), 1);
  assert.ok(await page.locator('#dash').isHidden());
  assert.ok(await page.evaluate(() => __chita.race.gate.waiting));
  await onScreen(page, '#lanes span, #question', 'the first gate');
  for (let i = 0; i < 5; i++) {
    await page.waitForFunction(i => {
      const r = __chita.race;
      if (r.showT) r.showT = .999;
      if (r.gate?.result === 'right') r.gate.d = -10;
      return r.qi === i && r.gate && !r.gate.result;
    }, i);
    const lane = await page.evaluate(() => {
      const g = __chita.race.gate;
      return g.opts.indexOf(g.q.answer);
    });
    const sign = await page.locator('#lanes span').nth(lane).boundingBox();
    await page.touchscreen.tap(sign.x + sign.width / 2, sign.y + sign.height / 2);
    if (!i) await page.locator('[data-lang=es]').tap();
    assert.equal(await page.locator('.first-touch').count(), 0);
    await page.evaluate(() => { __chita.race.gate.d = 2; });
  }
  await page.waitForFunction(() => {
    const r = __chita.race;
    if (r.gate?.result === 'right') r.gate.d = -10;
    return r.phase === 'arrival';
  });
  await firstGift(page, 'cheetah');
  assert.equal(await page.evaluate(() => Mellis.store.get('mellis.cheetah', {}).best?.num), undefined);
});

test('first visit: friends: a laugh hurts Jan, then two tears and a plaster bring him to the island', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await hurry(page);
  const saved = { 1: { list: [0, 1, 2], at: 1, misses: 1, won: 1 } };
  await page.addInitScript(s => localStorage.setItem('mellis.friends.now', JSON.stringify(s)), saved);
  await page.goto(FRIENDS_ + '?go=1');
  assert.equal(await page.locator('.choice').count(), 2);
  await inTheClear(page, 'a.home, .choice', 'Jan and the two pictures');
  await page.locator('.choice:not(.first-touch)').tap();
  await page.locator('.choice.tried:disabled').waitFor();
  assert.equal(await page.locator('#ask').innerText(), await page.evaluate(() => FRIENDS.LESSONS[0].stories[1].choices[2].res.ca));
  assert.equal(await page.evaluate(() => Mellis.world.parcels('friends').length), 0);
  await page.waitForTimeout(700);
  await page.locator('.first-touch').tap();
  for (const gesture of ['rub', 'rub', 'carry']) {
    const hand = page.locator('.fs-hand.' + gesture);
    await hand.waitFor();
    await inTheClear(page, '.fs-hand', 'Jan: ' + gesture);
    await hand.tap();
  }
  await firstGift(page, 'friends');
  assert.equal(await page.evaluate(() => Mellis.world.levels('friends').jan), 2);
  assert.deepEqual(await page.evaluate(() => ['now', 'stickers', 'lessons'].map(k => Mellis.store.get('mellis.friends.' + k, null))), [saved, null, null]);
});


test('first visit: shop serves four customers with whole-euro coins to the parcel', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await page.goto(URL_ + 'games/shop/index.html?go=1');
  const coin = v => page.locator('#wallet [data-v="' + v + '"]');
  const pay = page.locator('#pay');
  await page.locator('#wallet .money.first-touch').waitFor();
  assert.equal(await page.locator('#progress span').count(), 4);
  assert.deepEqual(await page.locator('#wallet .money').evaluateAll(els => els.map(e => Number(e.dataset.v))), [100, 200]);
  assert.ok(await page.locator('#line').isHidden() && await page.locator('#till').isHidden());
  await inTheClear(page, '#wallet .money, #pay', 'shop: the first customer');
  const first = await page.evaluate(() => __shop().current);
  assert.equal(await page.locator(`#wallet [data-v="${first.target}"].first-touch`).count(), 1);
  await coin(first.target).tap();
  assert.equal(await page.locator('#wallet .first-touch').count(), 0);
  assert.equal(await page.locator('#pay.first-touch').count(), 1);
  await pay.tap();
  await page.locator('[data-lang=es]').tap();
  assert.equal(await page.locator('.first-touch').count(), 0);
  for (let i = 1; i < 4; i++) {
    await page.waitForFunction(n => __shop().done === n && !__shop().busy, i);
    const q = await page.evaluate(() => __shop().current);
    if (i === 1) {
      await page.waitForTimeout(350); // a coin in the same run of taps as the flag would not count (a slow machine taps it late)
      await coin(q.target === 100 ? 200 : 100).tap();
      await pay.tap();
      await page.waitForFunction(() => !__shop().busy && document.querySelectorAll('#hearts .lost').length === 1);
      assert.ok(await pay.isDisabled(), 'change the coins before trying again');
      assert.equal(await page.locator('.first-touch').count(), 0);
      await page.locator('#tray .money').first().tap();
    }
    for (const v of await page.evaluate(() => __shop().fewest(__shop().current.target, 1))) await coin(v).tap();
    await pay.tap();
  }
  await page.locator('#show.party').waitFor();
  assert.equal(await page.locator('#queue .walker').count(), 4);
  await firstGift(page, 'shop');
  assert.ok(await page.locator('#reel').isHidden(), 'no long ticket on the first visit');
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 2);
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.shop.items')), null);
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.shop.weak')), null);
});


test('first visit: hat: three guesses upright, one miss, then she describes and judges Capell', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await page.goto(URL_ + 'games/hat/index.html?go=1');
  await page.evaluate(() => __hat.speed(0, 0, 0, 0, 0)); // skip the pause for her to speak
  const pictures = page.locator('#guesses button');
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(i => [...document.querySelectorAll('#collection span')].filter(s => s.textContent !== '?').length === i, i);
    assert.equal(await page.locator('html[data-sideways]').count(), 0);
    assert.equal(await pictures.count(), 3);
    await inTheClear(page, '#guesses button, #clue, #secret', 'hat: her guesses');
    assert.ok((await page.locator('#secret').boundingBox()).width >= 44);
    const pic = await page.evaluate(() => __hat().current.pic);
    const answer = pictures.filter({ hasText: pic });
    assert.equal(await answer.evaluate(b => b.classList.contains('first-touch')), !i);
    if (i === 1) {
      const clue = await page.locator('#clue').innerText();
      await pictures.filter({ hasNotText: pic }).first().tap();
      await page.locator('#mellis-rule .ohoh').waitFor();
      await page.waitForFunction(() => document.querySelector('#mellis-rule .ohoh').hidden);
      assert.equal(await page.locator('#clue').innerText(), clue);
      assert.equal(await page.locator('#secret').innerText(), '?');
      assert.equal(await page.locator('#solo-hearts .lost').count(), 1);
    }
    await answer.tap();
  }
  await page.locator('#yes').waitFor();
  await inTheClear(page, '#no, #yes', 'hat: her turn to describe');
  assert.ok(await page.locator('#solo-hearts').isHidden());
  assert.equal(await page.locator('html[data-sideways]').count(), 0);
  const card = await page.locator('#secret').textContent();
  for (const [i, button] of ['#yes', '#no', '#yes'].entries()) {
    const guess = await page.locator('#clue').getAttribute('data-pic');
    assert.equal(guess === card, i === 2);
    await page.locator(button).tap();
    if (i < 2) await page.waitForFunction(pic => {
      const next = document.querySelector('#clue').dataset.pic;
      return next && next !== pic;
    }, guess);
  }
  await firstGift(page, 'hat');
  assert.equal(await page.locator('#win-stars .stars span:not(.off)').count(), 2);
  assert.ok(await page.locator('#win #forehead-demo svg').isVisible());
});


test('first visit: the detective finds two traces with the torch, names somebody wrong once, and her casebook stays shut', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await page.goto(URL_ + 'games/detective/index.html?go=1');
  await page.locator('.hand').waitFor();
  await onScreen(page, '#question, .corners i', 'the dark scene');
  for (let i = 0; i < 2; i++) {
    const at = await page.evaluate(i => { const r = document.querySelector('.search').getBoundingClientRect(), it = __detective().items[i]; return [r.left + it.x / 100 * r.width, r.top + it.y / 100 * r.height]; }, i);
    await page.mouse.move(180, 200); await page.mouse.down(); await page.mouse.move(...at, { steps: 4 }); await page.mouse.up();   // she carries the light there
    await page.locator('.pin').first().waitFor();
    await inTheClear(page, '.pin', 'the trace that shines');
    if (!i) { await page.locator('[data-lang=es]').tap(); await page.waitForTimeout(340); }   // a run of taps never crosses to a new screen
    await page.locator('.pin').first().tap({ force: true });
    assert.equal(await page.locator('.hand').count(), 0);
    assert.equal(await page.locator('.corners .had').count(), i + 1);
  }
  await page.locator('.board .person').first().waitFor();
  await inTheClear(page, '.person', 'the three suspects');
  const answer = await page.evaluate(() => __detective().answer);
  await page.waitForTimeout(340);
  for (const n of [(answer + 1) % 3, answer]) {
    await page.locator('.person').nth(n).tap();
    await inTheClear(page, '#accuse', 'It is you!');
    await page.locator('#accuse').tap();
    if (n === answer) break;
    assert.equal(await page.locator('#hearts .lost').count(), 1);
    await page.locator('#mellis-rule .ohoh').waitFor({ state: 'hidden' });
    assert.ok(await page.locator('#accuse').isHidden(), 'she points again');
  }
  await page.waitForTimeout(340);
  await page.locator('.theatre .on').tap();
  await firstGift(page, 'detective');
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('mellis.detective'))), []);
});

test('first visit: press cuts two short lines, jams once on the lever, fixes it and prints to the parcel without touching saved books', { width: 360, height: 640, motion: 'reduce' }, async page => {
  const half = { v: 1, id: 'cow', lang: 'ca', jobs: {} };
  await page.addInitScript(s => localStorage.setItem('mellis.press.page', JSON.stringify(s)), half);
  await page.goto(URL_ + 'games/press/index.html?go=1');
  await page.waitForFunction(() => window.__press && window.__press.state.phase === 'work');
  await page.evaluate(() => window.__press.speed(0.05));
  assert.equal(await page.locator('.cell.first-touch').count(), 1);
  assert.ok(await page.locator('#leave').isHidden());
  await inTheClear(page, '.cell, #done', 'press: first line to cut');
  const firstCut = await page.evaluate(() => [...window.__press.state.lines[0].right][1]);
  await page.locator(`.cell[data-i="${firstCut}"]`).tap();
  assert.equal(await page.locator('.first-touch').count(), 0);
  await page.locator('[data-lang=es]').tap();
  assert.equal(await page.locator('.first-touch').count(), 0);
  // cut line 1 wrongly (only one wrong cut) and line 2 rightly, so the lever jams on line 1
  await page.locator('.cell[data-i="1"]').tap();
  await page.locator('#done').tap();
  await page.waitForFunction(() => window.__press.state.phase === 'work' && window.__press.state.at === 1);
  for (const i of await page.evaluate(() => [...window.__press.state.lines[1].right].slice(1))) await page.locator(`.cell[data-i="${i}"]`).tap();
  await page.locator('#done').tap();
  await page.waitForFunction(() => window.__press.state.phase === 'proof');
  assert.equal(await page.locator('#paper .pl').count(), 2);
  assert.equal(await page.locator('#lever.first-touch').count(), 1);
  await inTheClear(page, '#paper .pl, #lever', 'press: proof with red lever');
  await page.locator('#lever').tap();
  await page.waitForFunction(() => !window.__press.state.busy && document.querySelectorAll('#hearts .lost').length === 1);
  assert.equal(await page.locator('.first-touch').count(), 0);
  assert.ok(await page.locator('#lever').evaluate(el => el.classList.contains('blocked')));
  await page.locator('#paper .pl.stuck').tap();
  await page.waitForFunction(() => window.__press.state.phase === 'work' && window.__press.state.at === 0);
  await page.locator('.cell[data-i="1"]').tap(); // undo wrong cut
  for (const i of await page.evaluate(() => [...window.__press.state.lines[0].right].slice(1))) await page.locator(`.cell[data-i="${i}"]`).tap();
  await page.locator('#done').tap();
  await page.waitForFunction(() => window.__press.state.phase === 'proof');
  await page.locator('#lever').tap();
  await firstGift(page, 'press');
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 2);
  assert.ok(await page.locator('#replay').isHidden());
  assert.deepEqual(await page.evaluate(() => ['books', 'setup', 'old', 'page'].map(k => Mellis.store.get('mellis.press.' + k, null))), [null, null, null, half]);
});


test('first visit: monsters: one pupil after a wrong try, then a friend for it, the photo of the two and the parcel', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await hurry(page);
  await page.goto(MONSTERS + '?go=1');
  const pot = page.locator('#panel .opt.first-touch'), alive = page.locator('#alive');
  await pot.waitFor();
  await inTheClear(page, '.home, #order-en, #monster, #panel .row:not(.later) .opt', 'the first pupil');
  assert.ok(await page.locator('#tabs, #hint, #levels').evaluateAll(els => els.every(e => !e.offsetWidth)), 'nothing but the monster');
  await pot.tap();
  assert.ok(await alive.isDisabled(), 'something is still missing');
  for (let i = 0; i < 2; i++) {
    await page.waitForFunction(i => __order().made === i && !__order().busy, i);
    const { need, rows } = await page.evaluate(() => __order().order);
    const choose = (p, id) => page.locator(`#panel [data-part="${p}"][data-id="${id}"]`).tap();
    if (!i) {
      await choose('eyes', rows.eyes.find(n => n !== need.eyes));
      await alive.tap();
      await page.waitForFunction(() => !__order().busy);
      assert.equal(await page.locator('#hearts .lost').count(), 1);
      assert.ok(await alive.isDisabled() && !await page.locator('.w.wrong, .row.wrong').count(), 'no hint, and not the same one again');
    }
    for (const p in need) await choose(p, need[p]);
    await inTheClear(page, '#alive, #panel .opt', 'a whole monster');
    await alive.tap();
  }
  await page.locator('#snap').waitFor();
  assert.equal(await page.evaluate(() => Mellis.world.parcels('monsters').length), 1, 'saved before the photo');
  await page.locator('#snap').tap();
  await firstGift(page, 'monsters');
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 2);
  assert.deepEqual(await page.evaluate(() => ['words', 'weak', 'best'].map(k => localStorage.getItem('mellis.monsters.' + k))), [null, null, null]);
  assert.equal(await page.evaluate(() => Mellis.store.get('mellis.monsters.album', []).length), 2, 'the two friends live in her school');
});


test('first visit: clock: the short hand takes her cuckoo through a day, with one o\'clock wrong, and he is the one in the parcel', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await hurry(page);
  await page.goto(URL_ + 'games/clock/index.html?go=1');
  const now = () => page.evaluate(() => { const c = __clock(); return { at: c.t / 60, to: c.q.ans.h }; });
  const turn = async to => {   // she drags the short hand, never past half a turn at a time
    const { at } = await now(), r = await page.locator('#clock').boundingBox(), way = ((to - at) % 12 + 12) % 12;
    const go = h => [r.x + r.width / 2 + Math.sin(h * Math.PI / 6) * r.width / 5, r.y + r.height / 2 - Math.cos(h * Math.PI / 6) * r.width / 5];
    await page.mouse.move(...go(at)); await page.mouse.down();
    for (let i = 1; i <= 4; i++) await page.mouse.move(...go(at + way * i / 4));
    await page.mouse.up();
  };
  const done = page.locator('#done'), sun = () => page.evaluate(() => document.getElementById('window').className);
  assert.equal(await page.locator('#clock-wrap.first-touch').count(), 1);
  assert.ok(await done.isDisabled(), 'the hand first');
  await inTheClear(page, '#clock, #done, #req', 'clock: the first o\'clock');
  assert.equal(await sun(), 'window night');
  for (let i = 0; i < 4; i++) {
    await page.waitForFunction(i => __clock().served === i && !__clock().busy, i);
    const { to } = await now();
    if (i === 1) {
      await turn(to + 2);
      assert.equal(await page.locator('.first-touch').count(), 0);
      await done.tap();
      await page.waitForFunction(() => !__clock().busy && document.querySelectorAll('#hearts .lost').length === 1);
      assert.ok(await done.isDisabled(), 'she turns the hand again');
      assert.equal((await now()).at, to + 2, 'no hint');
    }
    await turn(to);
    assert.equal((await now()).at, to % 12);
    if (!i) { assert.equal(await sun(), 'window d' + (to === 7 ? 'awn' : 'ay')); assert.equal(await page.locator('#done.first-touch').count(), 1); await page.locator('[data-lang=es]').tap(); }
    await done.tap();
    await page.locator('#act-who svg').waitFor();
  }
  await firstGift(page, 'clock');
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 2);
  assert.equal(await page.locator('#win-tt').innerHTML(), await page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = Mellis.world.svgOf('clock', Mellis.world.parcels('clock')[0].prize, 1); return d.innerHTML; }));
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.clock.weak')), null);
});


test('first visit: calendar: she tears yesterday off, puts three days on the week train with one miss, and it brings her parcel', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await page.goto(URL_ + 'games/calendar/index.html?go=1&today=2026-12-27');   // a Sunday
  await page.evaluate(() => Mellis.setMuted(true));   // no waiting for the voice
  await inTheClear(page, '#yest-sheet.first-touch, .train-car:nth-child(-n + 4), a.home', 'calendar: yesterday');
  const b = await page.locator('#yest-sheet').boundingBox();
  await page.mouse.move(b.x + 70, b.y + 60); await page.mouse.down(); await page.mouse.move(b.x + 80, b.y + 130, { steps: 4 }); await page.mouse.up();
  assert.equal(await page.locator('.first-touch').count(), 0);
  for (let i = 1; i < 4; i++) {
    await page.waitForFunction(i => __calendar().done === i && !__calendar().busy, i);
    await page.waitForTimeout(240);   // a run of taps never crosses to a new question
    await inTheClear(page, '.day-pads .sheet', 'calendar: three days');
    const pad = d => page.locator(`.day-pads .sheet[data-id="${d}"]`);
    assert.equal(await page.evaluate(() => __calendar().q.right), i - 1, 'Monday, Tuesday, Wednesday');
    if (i === 2) {
      await page.locator('[data-lang=es]').tap();
      await page.locator('.day-pads .sheet:not([data-id="1"])').first().tap();
      await page.waitForFunction(() => !__calendar().busy && document.querySelectorAll('#hearts .lost').length === 1);
      assert.equal(await page.locator('.day-pads .sheet:visible').count(), 3, 'the page is back on its pad');
      await page.waitForTimeout(200);
    }
    await pad(i - 1).tap();
  }
  await firstGift(page, 'calendar');
  assert.deepEqual(await page.locator('.train-day').allInnerTexts(), ['Sábado', 'Domingo', 'Lunes', 'Martes', 'Miércoles']);
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 2);
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('mellis.calendar'))), [], 'nothing of hers is touched');
});


test('first visit: animals: four pairs of eyes, a photo of each one after a wrong one, and the photographer in the last picture', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await quicker(page); await quicker(page);   // twice: thirty-six times
  await page.goto(RESERVE + '?go=1');
  await page.locator('.cover.first-touch').waitFor();
  await inTheClear(page, 'a.home, .cover', 'the four pairs of eyes');
  for (const id of ['erico', 'oliba', 'ratpenat', 'tortuga']) await page.locator(`.cover[data-hides=${id}]`).tap();
  assert.equal(await page.locator('.first-touch').count(), 0);
  for (let i = 0; i < 4; i++) {
    await page.waitForFunction(i => __reserve.q() && document.querySelectorAll('.pola:not(.none)').length === i && document.querySelector('#shot:disabled'), i);
    const ok = await page.evaluate(() => __reserve.q().ok), snap = async id => { await page.locator(`.sp[data-id=${id}]`).tap(); await inTheClear(page, '#shot', 'the camera'); await page.locator('#shot').tap(); };
    if (!i) {
      await page.waitForTimeout(500);   // a finger still hammering the last photo does not count
      await snap(ok === 'erico' ? 'tortuga' : 'erico');
      await page.waitForFunction(() => __reserve.round().hearts === 2 && document.querySelector('#shot:disabled') && !document.querySelector('.finder'));
      assert.equal(await page.evaluate(() => __reserve.q().ok), ok, 'the same question, and no hint');
    }
    await page.waitForTimeout(500);
    await snap(ok);
  }
  await page.locator('.sp[data-id=ferreret]').waitFor();
  assert.equal(await page.evaluate(() => Mellis.world.parcels('animals').length), 1, 'saved before the big photo');
  await page.locator('#shot.first-touch').tap();
  await firstGift(page, 'animals');
  assert.equal(await page.locator('#prize .bigphoto > span').count(), 5, 'the four and en Ferreret');
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 2);
  assert.deepEqual(await page.evaluate(() => ['reserve', 'old'].map(k => localStorage.getItem('mellis.animals.' + k))), [null, null], 'her reserve is untouched');
});


test('first visit: body: a sleeping Bruna finds out sense by sense what is in the pot, with one miss, and her hiccup jumps out into the parcel', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await hurry(page, 400);
  await page.goto(URL_ + 'learn/body/index.html?go=1');
  const ready = () => page.waitForFunction(() => __body().waiting).then(() => page.evaluate(() => __body()));
  const touch = async v => { const r = await page.locator(`#world .sense[data-t="${v}"] .hit`).first().boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); };
  const first = (await ready()).right, seen = [];
  assert.equal(await page.locator('#world .first-touch').count(), 1);
  await touch('taste');
  assert.equal((await ready()).hearts, 3, 'only what the finger shows can be touched first');
  for (let i = 0; i < 5; i++) {
    const { right } = await ready();
    if (i === 1) {
      assert.equal(await page.locator('.first-touch').count(), 0);
      await touch('taste');
      await page.waitForFunction(() => __body().hearts === 2);
      assert.equal((await ready()).right, right, 'the same one again');
      assert.equal(await page.locator('#world .shown').count(), 0, 'no hint');
    }
    assert.equal(await page.locator('#world.grey').count(), seen.includes('sight') ? 0 : 1, 'the colours come with her eyes');
    seen.push(right); await touch(right);
  }
  assert.equal(seen[0], first);
  assert.deepEqual([...seen].sort(), ['hearing', 'sight', 'smell', 'taste', 'touch']);
  await page.locator('#win.ready').waitFor();
  await firstGift(page, 'body');
  assert.equal(await page.locator('#world .star-in').count(), 2);
  assert.deepEqual(await page.evaluate(() => [Mellis.world.parcels('body')[0].prize, ...['lessons', 'stickers'].map(k => Mellis.store.get('mellis.body.' + k, null))]), ['hiccup', null, null]);
});


test('first visit: town leads three neighbours, visits a wrong door once, lights the village and wins a parcel without touching saved progress', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await hurry(page, 200);
  const had = { learned: '{"places":{"bakery":1},"jobs":{}}', lessons: '{"2":2}' };
  await page.addInitScript(s => { localStorage.setItem('mellis.town.learned', s.learned); localStorage.setItem('mellis.town.lessons', s.lessons); }, had);
  await page.goto(`${URL_}learn/town/index.html?go=1`);
  await page.locator('.finger').waitFor();
  await page.evaluate(() => { __town.map.fast = 5; });
  assert.ok(await page.locator('#back').isHidden() && await page.locator('#hint').isHidden());
  assert.equal(await page.locator('#dots i').count(), 3);
  await inTheClear(page, 'a.home, #ask', 'town: first neighbour');
  await page.locator('[data-lang=es]').tap();
  assert.equal(await page.locator('.finger').count(), 1, 'language switch keeps the waiting finger');
  await page.waitForTimeout(200);   // the sentence has another height now, and the view follows it
  const sees = async (right) => {
    const [dx, dy] = await page.evaluate(id => { const { map } = __town.TK, a = map.at(TOWN_CORE.door(id)), z = map.screen(a.x, a.y - 14), b = map.host.getBoundingClientRect(); return [b.left + z.x, b.top + z.y]; }, right);
    assert.ok(dx > 16 && dx < 344 && dy > 90 && dy < await page.locator('#ask').evaluate(e => e.getBoundingClientRect().top), `the right door is in sight: ${right} at ${dx | 0},${dy | 0}`);
  };
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(k => __town.TK.cur?.now?.i === k && __town.TK.touch && __town.TK.free(), i, { timeout: 10000, polling: 50 });
    const right = await page.evaluate(() => __town.TK.cur.now.right);
    if (i > 0) await page.waitForTimeout(470);
    await sees(right);
    if (i === 1) {
      await page.touchscreen.tap(...await townDoor(page, right === 'bakery' ? 'market' : 'bakery'));
      await page.waitForFunction(() => __town.TK.round.hearts === 2);
      assert.equal(await page.locator('.bl.good').count(), 0, 'no hint on first miss');
      await page.waitForFunction(() => __town.TK.free() && __town.TK.touch);
      await page.waitForTimeout(470);
      await sees(right);
    }
    await page.touchscreen.tap(...await townDoor(page, right));
    if (!i) assert.equal(await page.locator('.finger').count(), 0, 'finger leaves on first touch');
    await page.locator(`#inside[data-id="${right}"]:not([hidden])`).waitFor({ timeout: 10000 });
    const hot = await page.locator('#inside .hitme').boundingBox();
    await page.touchscreen.tap(hot.x + hot.width / 2, hot.y + hot.height / 2);
    await page.locator('#inside .room.done').waitFor();
  }
  await page.waitForFunction(() => __town.TK.cur?.now?.step === 'party' && __town.TK.touch, null, { timeout: 10000, polling: 50 });
  assert.equal(await page.evaluate(() => Mellis.world.parcels('town').length), 1, 'parcel saved before the night lights');
  const doors = await page.evaluate(() => Object.values(__town.TK.cur.now.at).map(q => [q.x, q.y]));
  await page.mouse.move(...doors[0]); await page.mouse.down();
  for (const d of doors) await page.mouse.move(...d, { steps: 2 });
  await page.mouse.up();
  await firstGift(page, 'town');
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 2);
  assert.deepEqual(await page.evaluate(() => ['learned', 'lessons', 'weak'].map(k => localStorage.getItem('mellis.town.' + k))), [had.learned, had.lessons, null]);
});


test('first visit: reading: her voice stands the page up, he eats what she has read after one miss, and burps out the parcel', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = async () => { const c = new AudioContext(), o = c.createOscillator(), g = c.createGain(), d = c.createMediaStreamDestination(); g.gain.value = .4; o.connect(g).connect(d); o.start(); return d.stream; }; });
  await hurry(page, 600);
  await page.goto(READING + '?go=1');
  const mic = page.locator('#mic'), grown = v => page.evaluate(v => +document.getElementById('scene').style.getPropertyValue(v), v);
  await inTheClear(page, '#mic.first-touch, #text, a.home', 'reading: the sleeping book');
  const read = async (v) => {   // she reads, and says she has finished before the bar is full: that is enough
    if (v === '--o') await mic.tap(); else await page.waitForFunction(() => { const m = document.getElementById('mic'); if (!m.classList.contains('live')) m.click(); return m.classList.contains('live'); }, null, { polling: 60 });   // a new page takes no tap for half a second
    await page.waitForFunction(v => +document.getElementById('scene').style.getPropertyValue(v) > .05, v);
    assert.equal(await page.locator('.first-touch').count(), 0);
    if (v === '--o') await page.locator('[data-lang=es]').tap();
    assert.ok(await grown(v) < 1, 'only as much as she has read');
    await page.waitForFunction(v => { document.getElementById('mic').click(); return +document.getElementById('scene').style.getPropertyValue(v) === 1; }, v, { polling: 60 });
  };
  await read('--o');
  await page.waitForFunction(() => /^Tiene hambre/.test(document.getElementById('text').textContent) && !document.getElementById('mic-panel').hidden);
  await read('--f');
  await page.locator('.food:enabled').first().waitFor();
  await inTheClear(page, '.food, #text', 'reading: what will you give him?');
  const text = await page.locator('#text').innerText(), right = { sandía: '🍉', queso: '🧀', zanahoria: '🥕', manzana: '🍎' }[text.match(/(\p{L}+)\.$/u)[1]];
  await page.locator(`.food:not([data-e="${right}"])`).first().tap();
  await page.waitForFunction(() => document.querySelectorAll('#hearts .lost').length === 1 && document.querySelector('.food.no'));
  assert.equal(await page.locator('.food:enabled').count(), 2, 'what he did not want is back');
  await page.locator('.ohoh').waitFor({ state: 'hidden' });
  await page.locator(`.food[data-e="${right}"]`).tap();
  await page.locator('#mic-panel:not([hidden])').waitFor({ state: 'visible' });
  await read('--b');
  await firstGift(page, 'reading');
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 2);
  assert.equal(await page.evaluate(() => Mellis.world.parcels('reading')[0].prize), 'drac', 'he is the one in the parcel');
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('mellis.reading'))), [], 'nothing of hers is touched');
});


test('first visit: cards: three quick goals with Pica including a table swap and one miss, then rip her first pack to the parcel', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await hurry(page, 200);
  await page.goto(URL_ + 'games/cards/index.html?go=1');
  await page.locator('#hand-cards .play-card.first-touch').waitFor();
  assert.ok(await page.locator('#setup').isHidden() && await page.locator('#back-btn').isHidden());
  assert.ok(await page.locator('#teammates').isHidden() && await page.locator('#play .market-wrap').isHidden());
  assert.equal(await page.locator('#progress .pip').count(), 3);
  assert.equal(await page.locator('#slots .slot.filled').count(), 1, 'Pica already placed her card');
  await inTheClear(page, 'a.home, #slots .slot, #hand-cards .play-card, #play-btn', 'cards: goal 1 with Pica');

  // Goal 1 (same colour): tap the guided card, finger moves to Check, switch language mid-flow
  await page.locator('#hand-cards .play-card.first-touch').tap();
  await page.locator('#play-btn.first-touch:not([disabled])').waitFor();
  await page.locator('[data-lang=es]').tap();
  assert.equal(await page.locator('#hand-cards .first-touch').count(), 0);
  await page.locator('#play-btn').tap();

  // Goal 2 (easy sum): miss once first -> heart breaks, no hint, Pica keeps her card -> then pick right card
  await page.waitForFunction(() => __cards().roundIdx === 1 && !__cards().busy);
  assert.equal(await page.locator('.first-touch').count(), 0);
  const g2 = await page.evaluate(() => {
    const c = __cards();
    const right = c.hands[1].findIndex(x => x.uid === c.deal.rightUid);
    const wrong = c.hands[1].findIndex(x => x.uid !== c.deal.rightUid);
    return { right, wrong };
  });
  await page.locator(`#hand-cards [data-hand="${g2.wrong}"]`).tap();
  await page.locator('#play-btn:not([disabled])').tap();
  await page.waitForFunction(() => !__cards().busy && document.querySelectorAll('#hearts .lost').length === 1);
  assert.ok(await page.locator('#reveal-bar').isHidden(), 'no hint on 1st miss');
  assert.equal(await page.locator('#slots .slot.filled').count(), 1, 'Pica kept her card on the felt');
  assert.equal(await page.locator('.first-touch').count(), 0, 'no finger returns after a miss');
  await page.locator(`#hand-cards [data-hand="${g2.right}"]`).tap();
  await page.locator('#play-btn:not([disabled])').tap();

  // Goal 3 (market swap): market appears with finger on the matching card -> swap -> play -> pack!
  await page.waitForFunction(() => __cards().roundIdx === 2 && !__cards().busy);
  await page.locator('#market-cards .play-card.first-touch').waitFor();
  await inTheClear(page, '#market-cards .play-card, #slots .slot, #hand-cards .play-card, #play-btn', 'cards: goal 3 table swap');
  await page.locator('#market-cards .play-card.first-touch').tap();
  await page.locator('#hand-cards [data-hand="0"].first-touch').waitFor();
  await page.locator('#hand-cards [data-hand="0"]').tap();
  await page.waitForFunction(() => !__cards().busy && __cards().hands[1][0].uid === __cards().deal.rightUid);
  assert.equal(await page.locator('.first-touch').count(), 0);
  await page.locator('#hand-cards [data-hand="0"]').tap();
  await page.locator('#play-btn:not([disabled])').tap();

  // Foil Booster Pack arrives with 2 stars (saved before ripping!), rip in 3 taps, flip both cards -> only 🎁 forward
  await page.locator('#pack:not([hidden])').waitFor();
  assert.equal(await page.evaluate(() => Mellis.world.parcels('cards').length), 1, 'parcel saved before ripping pack');
  assert.equal(await page.locator('#foil-stage.first-touch').count(), 1);
  await inTheClear(page, '#rip-btn', 'cards: first foil pack');
  for (let i = 0; i < 3; i++) await page.locator('#rip-btn').tap();
  await page.locator('#pack-cards:not([hidden]) .flip-wrap.first-touch').waitFor();
  assert.equal(await page.locator('#pack-cards .flip-wrap').count(), 2, '2 stars -> 2 Wonder Cards');
  for (let i = 0; i < 2; i++) await page.locator(`#pack-cards .flip-wrap[data-pack-i="${i}"]`).tap();
  await firstGift(page, 'cards', '#pack-actions');
  assert.equal(await page.locator('#pack-stars .stars > span:not(.off)').count(), 2);
  assert.ok(await page.locator('#pack-again').isHidden() && await page.locator('#pack-album-btn').isHidden());
  assert.equal(await page.evaluate(() => Object.keys(Mellis.store.get('mellis.cards.album', {})).length), 2, 'her 2 Wonder Cards stay in her album');
});


test('first visit: puppets: she walks the wolf to the door, bows, brings what he asks for in English after a wrong one, and blows out his candles', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await hurry(page, 450);   // a finger held for 420 ms is a bow: that clock stays as it is
  await page.goto(URL_ + 'games/puppets/index.html?go=1');
  const wolf = page.locator('[data-actor=wolf]'), finger = kind => page.locator('.first-touch.is-' + kind).waitFor();
  const pull = async (dx, dy, hold = 0) => {   // her finger on the wolf
    const r = await wolf.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 4 });
    if (hold) await page.waitForFunction(() => !document.querySelector('.first-touch'));
    await page.mouse.up();
  };
  await finger('walk');
  await inTheClear(page, 'a.home, #opening-line', 'the wolf far from the door');
  await onScreen(page, '#opening-curtains, #opening-pit', 'the whole theatre');
  await pull(-80, 0);
  await finger('bow');
  await pull(0, 0, 1);
  const asked = [];
  for (let i = 0; i < 2; i++) {
    await page.waitForFunction(was => window.__first && __first.open && __first.ask !== was, asked.at(-1));
    await inTheClear(page, '.first-thing i', 'the three things');
    const ask = await page.evaluate(() => __first.ask);
    asked.push(ask);
    if (!i) {
      await page.locator(`.first-thing:not([data-id=${ask}])`).first().tap();
      await page.waitForFunction(() => __first.open && __first.round.hearts === 2);
      assert.equal(await page.locator('.first-thing.told').count(), 0, 'no hint');
      await page.locator('[data-lang=es]').tap();
    }
    await page.locator(`.first-thing[data-id=${ask}]`).tap();
  }
  await finger('jump');
  await pull(0, -150);
  await page.locator('.first-cake.is-out').waitFor();
  await finger('hold');
  for (let i = 0; i < 3; i++) await pull(0, 0);   // who only taps gets there too
  await firstGift(page, 'puppets');
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 2);
  assert.deepEqual(await page.evaluate(() => ['', '.plays', '.shows', '.demoSeen'].map(k => localStorage.getItem('mellis.puppets' + k))), [null, null, null, null], 'her puppets, posters and films are left alone');
});


test('first visit: radio: her roar and her hello come out of the wrong mouths on the air, and the balloon waits in the parcel', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await hurry(page, 150);
  await page.addInitScript(toneMic);
  await page.goto(`${URL_}games/radio/index.html?go=1`);
  await radioDo(page, true);   // a play the family has already saved
  const was = await radioDo(page), mic = page.locator('#mic'), says = () => page.locator('.says').innerText();
  await inTheClear(page, '#mic.first-touch, a.home', 'radio: the curtain is down');
  await mic.tap();
  const hold = async (words) => {
    await page.locator('#mic.hold.first-touch').waitFor();
    await inTheClear(page, '#mic, .says', 'radio: ' + words);
    assert.equal(await says(), words);
    const r = await mic.boundingBox();
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await page.evaluate(() => { window.volume.gain.value = 0.5; });
    await page.mouse.down();
    await page.waitForTimeout(420);
    assert.ok(await page.evaluate(() => [...document.querySelectorAll('.who')].some(e => +e.style.getPropertyValue('--level') > .3)), 'the mouth opens with her voice');
    await page.mouse.up();
    await page.locator('#mic.first-touch').waitFor({ state: 'detached' });
  };
  await hold('ROAAAR!');
  await page.locator('[data-lang=es]').tap();
  await hold('¡Hola!');
  await hold('¡Adiós!');
  await page.locator('#mic.red.first-touch').tap();
  await page.waitForFunction(() => document.querySelector('.says.lion')?.textContent === '¡Hola!');
  assert.ok(await page.locator('#on-air.lit').isVisible());
  await page.waitForFunction(() => document.querySelector('.says.balloon')?.textContent === '¡ROAAAR!');
  await firstGift(page, 'radio');
  assert.equal(await page.evaluate(() => Mellis.world.parcels('radio')[0].prize), 'balloon', 'it is the one in the parcel');
  assert.deepEqual(await radioDo(page), was, 'the shelf of her shows is as it was');
  await radioDo(page, 'clear');
});


test('first visit: crafts: she folds, cuts whatever she likes and opens her own flake, it snows until the snowman is under his hat, and the menu asks for a real one', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await hurry(page);
  await page.goto(URL_ + 'games/crafts/index.html?go=1');
  await page.evaluate(() => Mellis.setMuted(true));
  const now = () => page.evaluate(() => { const { doing, n, cuts, busy } = __crafts().first; return { doing, n, cuts, busy }; });
  const ready = (doing, n) => page.waitForFunction(([d, n]) => { const f = __crafts().first; return f.doing === d && f.n === n && !f.busy; }, [doing, n]);
  const draw = async pts => {   // on the paper: 0, 0 is the middle of the open sheet
    const s = await page.evaluate(l => { const b = document.getElementById('first').getBoundingClientRect(); return l.map(p => __crafts().first.toScreen(p)).map(([x, y]) => [x + b.left, y + b.top]); }, pts);
    await page.mouse.move(...s[0]); await page.mouse.down();
    for (const p of s.slice(1)) await page.mouse.move(...p, { steps: 6 });
    await page.mouse.up();
  };
  assert.equal(await page.locator('.first-touch .fr-hand:visible').count(), 1);
  await inTheClear(page, 'a.home, .fr-say', 'crafts: the sheet');
  await draw([[-.8, -.8], [-.7, -.7]]);
  assert.equal(await page.locator('.first-touch').count(), 0);
  await ready('fold', 0);   // let go too soon: the corner goes back, and nothing is lost
  await draw([[-.8, -.8], [.6, .6]]); await ready('fold', 1);
  await draw([[.8, -.8], [-.6, .6]]); await ready('fold', 2);
  await draw([[.8, .8], [-.6, .8]]); await ready('cut', 3);
  await draw([[.1, .2], [-.14, .3], [.1, .4]]);        // a notch in a fold
  await page.locator('[data-lang=es]').tap();
  await draw([[-.2, .5]]);                             // a tap: a little window
  assert.equal(await page.locator('.fr-open:visible').count(), 0);
  await draw([[.05, .05], [-.05, .98]]);               // all along a fold: the flake would come to pieces, so it bites less
  assert.equal((await now()).cuts, 3);
  await inTheClear(page, '.fr-open', 'crafts: open it');
  await page.locator('.fr-open').tap(); await ready('open', 1);
  await draw([[0, .5], [.7, .1]]); await ready('open', 0);
  assert.equal(await page.evaluate(() => Mellis.world.parcels('crafts').length), 0);
  await draw([[.2, .2]]);
  await page.waitForFunction(() => Mellis.world.parcels('crafts').length === 1);   // hers as soon as it is open
  await ready('snow', 0);
  for (let i = 0; i < 4; i++) await page.touchscreen.tap(60 + 70 * i, 260);
  await firstGift(page, 'crafts');
  assert.deepEqual(await page.evaluate(() => __crafts().board.map(p => [p.craft, p.lv, p.prize, p.photo.startsWith('data:image/jpeg')])), [['snow', 2, 'boat', true]]);
  await page.goto(URL_ + 'games/crafts/index.html?today=2026-07-01');
  assert.equal(await page.locator('.craft:visible').first().getAttribute('data-id'), 'snow', 'a real one, when she likes');
});


test('first visit: pop-pam-pum: her claps and stomps wake the band on the audio clock, she plays and conducts to the parcel', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await hurry(page, 600);
  await page.goto(`${URL_}games/pop-pam-pum/index.html?go=1`);
  await page.locator('[data-screen="edit"]').waitFor();
  await inTheClear(page, '.beat.first-touch, #next, a.home', 'pop-pam-pum: first clap beat');
  assert.equal(await page.locator('.beat.lit').count(), 0, 'nothing runs before her first tap');
  assert.equal(await page.locator('.bandmate:not(.asleep)').count(), 0, 'band waits asleep');
  assert.ok(await page.locator('#next').isDisabled(), 'next waits for at least one beat');
  // Take control of the shared AudioContext clock so the test runs fast with no shortcuts in the game.
  await page.evaluate(() => {
    const ac = Mellis.audio();
    window.__clk = ac.currentTime;
    Object.defineProperty(ac, 'currentTime', { get: () => window.__clk });
  });
  const advance = s => page.evaluate(async d => {
    window.__clk += d;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  }, s);
  const step = 60 / 72;
  await page.locator('.beat[data-step="0"]').tap();
  assert.equal(await page.locator('.beat.first-touch').count(), 0, 'finger leaves beat 1');
  assert.ok(await page.locator('#next').isEnabled());
  await page.locator('.beat[data-step="0"]').tap();
  assert.ok(await page.locator('#next').isDisabled(), 'clearing all beats disables next');
  await page.locator('.beat[data-step="0"]').tap();
  await page.locator('.beat[data-step="2"]').tap();
  await page.locator('#next.first-touch').waitFor();
  await page.locator('#next').tap();
  assert.equal(await page.locator('.bandmate:not(.asleep)').count(), 1, 'her parcel musician wakes up');
  await inTheClear(page, '.beat, #next', 'pop-pam-pum: stomp beats');
  await page.locator('.beat[data-step="0"]').tap();
  await page.locator('.beat[data-step="3"]').tap();
  await page.locator('#next').tap();
  await page.locator('[data-screen="play"]').waitFor();
  assert.equal(await page.locator('.bandmate:not(.asleep)').count(), 3, 'the whole tiny orchestra is awake');
  await inTheClear(page, '.beat, #pause, #progress', 'pop-pam-pum: play together');
  await advance(.12 + 12 * step);
  await page.locator('[data-screen="conduct"]').waitFor();
  await inTheClear(page, '.cue, #finish', 'pop-pam-pum: conduct');
  assert.ok(await page.locator('#finish').isDisabled(), 'finale waits for a conducting cue');
  for (const [i, sym] of ['🐭', '🦖', '🧊'].entries()) {
    await page.locator(`[data-cue="${i}"]`).tap();
    assert.equal(await page.locator('#gesture').innerText(), sym);
  }
  await page.locator('#finish').tap();
  await page.locator('[data-screen="finale"]').waitFor();
  assert.equal(await page.evaluate(() => Mellis.world.parcels('pop-pam-pum').length), 1, 'prize saved before finale animation');
  await advance(.12 + 4 * step);
  await page.locator('[data-screen="bow"]').waitFor();
  await advance(.12 + 3 * step);
  await firstGift(page, 'pop-pam-pum');
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 3);
  assert.equal(await page.evaluate(() => Mellis.world.parcels('pop-pam-pum')[0].prize), 'drum', 'her bandmate waits in the parcel');
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('mellis.pop-pam-pum'))), [], 'saved records stay untouched');
});


test('first visit: passport: a colour she changes her mind about, how the book makes her feel, the stamp, and she opens it to see who lives there; her stamp stays only in an empty passport', { width: 360, height: 640, motion: 'reduce' }, async page => {
  await hurry(page, 150);
  const books = () => page.evaluate(() => JSON.parse(localStorage.getItem('mellis.passport.books')));
  const play = async (feel, look = async () => {}) => {
    await page.goto(URL_ + 'games/passport/index.html?go=1');
    await look('a.home, .first-pick.first-touch .swatch, #stamp-cover, .first-friend', 'passport: the paints');
    await page.evaluate(() => { const paints = document.querySelectorAll('.swatch'); paints[2].click(); paints[3].click(); }); // in one go: hurried, the paints wait less than a slow machine takes between two taps
    await page.locator(`[data-t=${feel}]`).waitFor();
    await look('.first-pick .face, #stamp-cover', 'passport: how it makes her feel');
    await page.locator(`[data-t=${feel}]`).tap();
    await page.locator('#stamp[data-phase=press]').waitFor();
    await look('#stamp-hit, #stamp-say', 'passport: the stamp');
    await page.locator('#stamp-hit').tap();
  };
  await play('scary', (sel, where) => inTheClear(page, sel, where));
  assert.equal(await page.evaluate(() => Mellis.world.parcels('passport').length), 1, 'saved before the stamp moves');
  const [{ id, date, ...mine }, ...others] = await books();
  assert.deepEqual([mine, others], [{ title: '', cover: null, emoji: '😱', color: '#2ec4b6', lang: 'ca', readers: {}, tags: ['scary'] }, []], 'her first stamp, in the shape of always');
  await page.locator('.bl-book.first-touch').waitFor();
  await inTheClear(page, '.bl-book', 'passport: the book that knocks');
  assert.ok(await page.locator('#stamp-end').isHidden(), 'the book waits for her');
  await page.locator('[data-lang=es]').tap();
  await page.waitForFunction(() => document.getElementById('stamp-say').textContent === '¡Toc, toc! ¡Abre el libro!');
  await page.locator('.bl-book').tap();
  await firstGift(page, 'passport', '#stamp-end');
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.passport.family')), null, 'nobody is put in the family');
  // the next time it is the passport, with her stamp in it; it brings no second parcel, and it goes away as any other
  await page.goto(URL_ + 'games/passport/index.html');
  await page.locator('.stamp-card').tap();
  assert.deepEqual(await page.evaluate(() => [Mellis.world.parcels('passport').length, Mellis.world.read('passport').have]), [1, 1]);
  await page.locator('#b-del').tap(); await page.locator('#b-del').tap();
  assert.deepEqual(await books(), []);
  // played again from the families' guide in a passport with books: nothing of theirs is touched
  await page.evaluate(([b, f]) => { localStorage.setItem('mellis.passport.books', b); localStorage.setItem('mellis.passport.family', f); localStorage.setItem('mellis.passport.pending', '{"title":"x"}'); }, [PASSPORT_1, FAMILY_1]);
  await play('sweet');
  await page.locator('.bl-book.first-touch').waitFor();
  assert.deepEqual(await page.evaluate(() => ['books', 'family', 'pending'].map(k => localStorage.getItem('mellis.passport.' + k))), [PASSPORT_1, FAMILY_1, '{"title":"x"}']);
});

test('memory: a round of What\'s missing? (no hint on the 1st miss, the 2nd shows it, one star), the feast, one parcel and one food for all the taps', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(WOOD);
  await page.locator('.place[data-place="blanket"]').click();
  for (let i = 0; i < 5; i++) {
    await page.waitForFunction((n) => window.__memory().at === n && window.__memory().phase === 'look', i);
    await page.locator('#ready').click();
    await page.waitForFunction(() => window.__memory().phase === 'ask');
    const { q } = await wood(page), choose = async (list) => { for (const x of list) await page.locator(`${q.kind === 'swap' ? '.thing' : '.option'}[data-x="${x}"]`).click(); };
    if (!i) for (const miss of [1, 2]) {
      await choose([q.options.find((x) => !q.right.includes(x))]);
      await page.locator('#ready').click();
      await page.waitForFunction((n) => window.__memory().hearts === 3 - n && !window.__memory().busy, miss);
      assert.equal(await page.locator('.option.told').count(), miss - 1, miss === 1 ? 'no hint on the 1st miss' : 'the 2nd miss shows it');
    } else { await choose(q.right); await page.locator('#ready').click(); }
  }
  await page.locator('#feast').waitFor();
  assert.equal(await page.locator('.plate').count(), 6, 'what she found is on the cookies, not the one she was shown');
  assert.equal(await page.evaluate(() => window.NouScene.now()), 1, 'the evening has come');
  await page.locator('.plate').first().click();
  await onScreen(page, '#feast-go', 'memory: the feast');
  await page.locator('#feast-go:enabled').waitFor();
  // a friend eats, then plays, then eats: whatever she taps, the last cookie ends in the toast
  for (let i = 0; i < 20 && await page.locator('.plate:not(.eaten)').count(); i++) await page.locator('.guest.here').nth(i % 2).click();
  await page.locator('#feast.cheers').waitFor();
  await page.locator('#cake').click();
  await page.locator('#cake.cut').waitFor();
  await page.evaluate(() => { for (let i = 0; i < 5; i++) document.getElementById('feast-go').click(); document.getElementById('again').click(); });
  assert.ok(await page.locator('#win').isVisible(), 'a finger still tapping the feast does not choose in the win box');
  assert.equal(await page.locator('#win-stars .stars span:not(.off)').count(), 1, 'one heart left, one star');
  await onScreen(page, '#gift .w-gift, #again', 'memory: the win box');
  assert.equal(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('mellis.memory.pantry'))).length), 1, 'one food a round');
  assert.deepEqual(await page.evaluate(() => Mellis.world.parcels('memory')), [{ prize: 'frog', level: 1, from: 0 }], 'and one parcel for the tree house');
});
// The tree house: her finger moves them and pulls the rope, and what rolls down is what they have made of it (its rules: scripts/test.mjs)
test('memory: in the tree house the light put first lights the lanterns, an animal in the basket rolls down and goes home, and her order stays', { width: 360, height: 640 }, async (page) => {
  const door = `${URL_}world/index.html?fixture=1&corner=memory&levels=22000100&land=double`, look = () => page.evaluate(() => Mellis.world.def('memory').own.look());
  await page.goto(`${door}#memory`);
  await page.locator('.memory-rope').waitFor();
  await page.waitForTimeout(1200);                                     // the corner has opened
  const mid = async (sel) => { const b = await page.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const drag = async (from, to) => { await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move(...to, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(450); };
  await drag(await mid('[data-prize=firefly]'), await mid('[data-prize=mouse]'));   // a shadow's place is a place too
  assert.equal((await look()).order[0], 'firefly');
  await drag(await mid('[data-prize=frog]'), await mid('.memory-basket'));
  assert.deepEqual([(await look()).load, await page.locator('.memory-p.out').getAttribute('data-prize')], [2, 'frog'], 'a walnut and the frog');
  const r = await page.locator('.memory-rope').boundingBox();
  await drag([r.x + r.width - 14, r.y + 60], [r.x + r.width - 14, r.y + r.height - 20]);
  await page.waitForFunction(() => { const l = Mellis.world.def('memory').own.look(); return l.items.filter((x) => x.light).length === 2; });
  await page.waitForFunction(() => { const l = Mellis.world.def('memory').own.look(); return !l.items.length && !l.lift; }, null, { timeout: 40000 });
  const end = await look();
  assert.equal(end.pile, 1, 'the walnut is by Nou'); assert.equal(end.lit, 12, 'all the lanterns: the party');
  assert.equal(await page.locator('.memory-p.out').count(), 0, 'and the frog is at home');
  assert.ok(await page.locator('#trip').isHidden() && await page.locator('.pc-box').isHidden(), 'moving is not a tap');
  const pull = () => drag([r.x + r.width - 14, r.y + 60], [r.x + r.width - 14, r.y + r.height - 20]);
  await drag(await mid('[data-prize=firefly]'), await mid('[data-prize=pica]'));    // now the light comes last
  await pull();
  assert.equal((await look()).lit, 0, 'after the party, a new night');
  await page.waitForFunction(() => { const l = Mellis.world.def('memory').own.look(); return !l.items.length && !l.lift; }, null, { timeout: 40000 });
  const few = (await look()).lit;
  assert.ok(few > 0 && few < 12, `${few} lanterns`);
  await pull();
  assert.equal((await look()).lit, few, 'they stay lit while nobody moves');
  await page.goto('about:blank');
  await page.goto(`${door}&keep=1#memory`);
  await page.locator('.memory-rope').waitFor();
  assert.equal((await look()).order[11], 'firefly', 'they live where she put them');
});
// Only a browser sees these two: the fox undoes a found pair, and the path starts over after a splash.
test('memory: as a team the fox hides a pair again after four slips; on the path a wrong stone costs a heart, she sees it again and the 2nd miss lights the stones', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(WOOD);
  await page.locator('[data-players="2"]').click();
  await page.locator('.place[data-place="pairs"]').click();
  await page.locator('.deck[data-deck="rhymes"]').click();
  await page.locator('.twin.t1').click();                          // each girl taps her own bow, and then it begins
  await page.locator('.twin.t0').click();
  await page.locator('#bows').waitFor({ state: 'hidden' });
  const turn = () => page.evaluate(() => document.getElementById('play').dataset.who);
  const open = async (...cards) => { await page.waitForFunction(() => !window.__memory().locked); for (const i of cards) await page.locator('.card').nth(i).click(); };
  const p = await hidden(page);
  assert.equal(await turn(), '0');
  await open(p.a, p.b);
  await page.waitForFunction(() => window.__memory().found === 1);
  assert.equal(await turn(), '1', 'who turned the 2nd card begins the next pair');
  const n = await hidden(page), places = () => page.locator('.card').evaluateAll((all) => all.map((c) => [c.offsetLeft, c.offsetTop].join()).join(' ')), before = await places();
  for (let i = 0; i < 5; i++) await open(n.a, n.other);          // the first look is free, then four slips
  await page.waitForFunction(() => window.__memory().visits === 1 && window.__memory().found === 0 && !window.__memory().locked);
  assert.equal(await page.locator('.card.found').count(), 0, 'the pair is hidden again');
  assert.equal(await places(), before, 'where it was, and no card has moved');
  await page.locator('#back').click();
  await page.locator('#glade-back').click();
  await page.locator('.place[data-place="path"]').click();
  const walking = (hearts) => page.waitForFunction((h) => window.__memory().phase === 'walk' && window.__memory().hearts === h, hearts, { timeout: 15000 });
  for (const hearts of [3, 2]) {
    await walking(hearts);
    const { path } = await wood(page);
    await page.locator(`.stone[data-r="0"][data-c="${(path[0] + 1) % 3}"]`).click();
  }
  await walking(1);
  const { path } = await wood(page);
  assert.equal(await page.locator('.stone.guide').getAttribute('data-c'), String(path[0]), 'the next stone is lit');
  await page.locator('.stone.guide').click();
  await page.waitForFunction(() => window.__memory().step === 1);
});
for (const [width, height, text, dark] of [[360, 640, 100, false], [1280, 720, 100, true], [360, 640, 130, false]]) {
  test('memory: the decks, the biggest board, the fox, the blanket, the river and the feast fit without scrolling', { width, height, text, dark, motion: 'reduce' }, async (page) => {
    const one = async (sel, where) => { await fits(page, [...TOP, ...sel], where); await onScreen(page, sel.join(', '), where); };
    await page.goto(WOOD);
    await one(['.place', '#for-prize .w-for', '#players-seg button'], 'memory: the wood');
    await page.locator('.place[data-place="pairs"]').click();
    await one(['#size-seg', '.deck'], 'memory: the decks');
    await page.locator('[data-size="10"]').click();
    await page.locator('.deck[data-deck="mix"]').click();
    await one(['.status', '.say', '.card'], 'memory: 20 cards');
    await page.locator('.card').first().click();
    await fits(page, ['.card.open .sign'], 'memory: an open card');
    await page.evaluate(() => { window.__memory().opts.players = 2; window.__memory.enter('doubles'); });
    await one(['.twin', '#bows-text'], 'memory: a bow each');
    for (const b of ['.t0', '.t1']) await page.locator(b).click();
    await page.locator('#bows').waitFor({ state: 'hidden' });
    await one(['.status', '.fox-row', '.say', '.card'], 'memory: the fox');
    await page.evaluate(() => { localStorage.setItem('mellis.memory.grow', '{"blanket":2,"path":1}'); window.__memory.enter('blanket'); });
    await one(['#cloth', '.tip', '#ready'], 'memory: the blanket');
    await page.waitForFunction(() => window.__memory().phase === 'look');
    await page.locator('#ready').click();
    await page.waitForFunction(() => window.__memory().phase === 'ask');
    await one(['.thing', '.option', '#ready'], 'memory: what is missing');
    await page.evaluate(() => window.__memory.enter('path'));
    await one(['.stone', '.say', '#look-again'], 'memory: the river');
    await page.evaluate(() => window.__memory.feast(3, Array(10).fill('🍎')));
    await one(['#feast-title', '.guest', '.plate', '#cake', '#feast-go'], 'memory: the feast');
  });
}

// ---------- La Reserva de les Mellis (learn/animals/) ----------
const RESERVE = `${URL_}learn/animals/index.html`;
const quicker = (page) => page.addInitScript(() => { const wait = window.setTimeout; window.setTimeout = (f, ms, ...a) => wait(f, ms / 6, ...a); }); // what is said takes its time
test('animals: a mission of beaks (a miss gives no hint, the 2nd shows it, 0 hearts deals other questions with 🔁 in reach; a clean round, the grey flamingos fed, five golden birds kept)', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await quicker(page);
  await page.goto(RESERVE);
  await page.evaluate(() => { window.Mellis.setMuted(true); window.__reserve.play('beak', 'mission'); });
  const now = () => page.evaluate(() => { const q = window.__reserve.q(); return q && { id: q.id, ok: q.ok, hearts: window.__reserve.round().hearts }; });
  const answer = async (right) => {
    await page.locator('.opt').first().waitFor();
    await page.waitForTimeout(400);                            // a finger still hammering the last screen does not count
    const q = await now();
    await page.locator(right ? `.opt[data-opt="${q.ok}"]` : `.opt:not([data-opt="${q.ok}"])`).first().click();
    await page.locator('#done').click();
    return q;
  };
  const hearts = (n) => page.waitForFunction((k) => window.__reserve.round().hearts === k, n);
  const lost = new Set();
  const first = await answer(false); lost.add(first.id);
  await hearts(2);
  assert.equal(await page.locator('#go').count(), 0, 'nothing is given away');
  assert.equal((await answer(false)).id, first.id, 'the same question again');
  await hearts(1);
  await page.locator('#go').click({ delay: 0, timeout: 15000 }).catch(() => {});
  await page.waitForFunction((id) => window.__reserve.q().id !== id || document.querySelector('#go'), first.id);
  if (await page.locator('#go').count()) { await page.waitForTimeout(400); await page.locator('#go').click(); }
  await page.waitForFunction((id) => window.__reserve.q().id !== id, first.id);
  lost.add((await answer(false)).id);
  await hearts(0);
  await page.locator('#mellis-rule .out-btn').click();
  await hearts(3);
  for (let i = 0; i < 6; i++) {
    const q = await answer(true);
    assert.ok(!lost.has(q.id), 'a question of the lost round comes back');
    await page.locator('#go').waitFor();
    await page.waitForTimeout(400);
    await page.locator('#go').click();
  }
  await page.waitForFunction(() => document.getElementById('play').dataset.step === 'finale');
  assert.equal(await page.evaluate(() => window.__reserve.state().kept.stars.beak), 3, 'kept before the party');
  while (await page.locator('.sp[data-id=shoal]:not(.going)').count()) { await page.locator('.sp[data-id=shoal]:not(.going)').first().click({ force: true }); await page.waitForTimeout(150); }
  await page.locator('#win').waitFor();
  await onScreen(page, '#gift a, #again, #other', 'animals: the end');
  assert.deepEqual(await page.evaluate(() => Mellis.world.parcels('animals')), [{ prize: 'tortuga', level: 3, from: 0 }], 'and one parcel for the refuge');
  const won = await page.evaluate(() => window.__reserve.state().kept.won);
  assert.ok(Object.keys(won).length >= 4 && Object.values(won).every((v) => v === 2), JSON.stringify(won));
  await page.locator('#other').click();
  assert.equal(await page.locator('.lives.gold').count(), Object.keys(won).length, 'they live in the reserve');
});
// The refuge: the land is hers (its rules: scripts/test.mjs). Only a browser sees that a finger moves it, who comes home, and the burst.
test('animals: in the refuge the land goes up with her finger and the vulture finds its top, a mountain up to the sky bursts and throws everybody, and her land stays', { width: 360, height: 640, pace: 1 }, async (page) => {
  const door = `${URL_}world/index.html?fixture=1&corner=animals&all=1&land=double`, look = () => page.evaluate(() => { const { land, g, x, ...l } = Mellis.world.def('animals').own.look(); return { ...l, land, g }; });
  await page.goto(`${door}#animals`);
  await page.locator('.animals-w').waitFor();
  await page.waitForTimeout(1200);                                     // the corner has opened
  const first = await look();
  assert.ok(!first.home.includes('voltor'));
  const pull = async (i, up, done) => {                               // where the land is free: who stands on it would be carried
    for (let left = 4; ; left--) {                                      // on a slow computer somebody walks under the finger first: let go, and again
      const [x, y] = await page.evaluate((c) => { const { land, g } = Mellis.world.def('animals').own.look(), b = document.querySelector('.animals-w').getBoundingClientRect(), px = b.x + c * g.dx; let py = b.y + g.sea - land[c] * g.up + 12; while (document.elementFromPoint(px, py).closest('button')) py += 6; return [px, py]; }, i);
      await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, up(y), { steps: 10 });
      try { return await page.waitForFunction(done, null, { timeout: left > 1 ? 6000 : 15000 }); } catch (e) { if (left <= 1) throw e; await page.mouse.up(); await page.waitForTimeout(600); }
    }
  };
  await pull(13, (y) => y - 50, () => Mellis.world.def('animals').own.look().home.includes('voltor'));
  await page.mouse.up();
  const mine = await look();
  assert.ok(mine.land[13] > 0.76 && Math.abs(mine.sand - first.sand) < 1e-3, 'the same sand, a higher mountain: the vulture is at home');
  await page.goto('about:blank');
  await page.goto(`${door}&keep=1#animals`);
  await page.locator('.animals-w').waitFor();
  await page.waitForTimeout(1200);
  const kept = await look();
  assert.ok(kept.home.includes('voltor'), 'her land is as she left it');
  // who has no place shows its land, large and over nobody; and from whoever stands on the top, a slow pull down moves the land
  await page.locator('.animals-at[data-home=no] .animals-p').first().click();
  await page.locator('.animals-wish.on').waitFor();
  assert.ok((await page.locator('.animals-wish').boundingBox()).width > kept.g.S * 1.3, 'the wish, large');
  const top = kept.land.indexOf(Math.max(...kept.land)), who = await page.evaluate((x) => { const { rules, look: see } = Mellis.world.def('animals').own, l = see(); return rules.IDS.filter((id) => l.x(id)[2] === 'ground').sort((a, b) => Math.abs(l.x(a)[0] - x) - Math.abs(l.x(b)[0] - x))[0]; }, top * kept.g.dx);
  const b = await page.locator(`.animals-p[data-prize=${who}]`).boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  for (let i = 1; i < 6; i++) { await page.waitForTimeout(40); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 + i * 6); }
  await page.waitForFunction((h) => Math.max(...Mellis.world.def('animals').own.look().land) < h - 0.05, kept.land[top]);
  assert.equal(await page.locator('.animals-at.held').count(), 0, 'nobody is carried');
  await page.mouse.up();
  await pull(13, (y) => y - 120, () => Mellis.world.def('animals').own.look().burst);
  await page.waitForFunction(() => document.querySelectorAll('.animals-at.air').length > 6);
  await page.mouse.up();
  await page.waitForFunction(() => !Mellis.world.def('animals').own.look().burst && !document.querySelector('.animals-at.air'), null, { timeout: 30000 });
  assert.ok(Math.abs((await look()).sand - first.sand) < 0.05, 'the sand has all come down again');
  assert.ok(await page.locator('.pc-box').isHidden(), 'pulling is not a tap');
});
for (const [width, height, text, dark] of [[360, 640, 100, false], [360, 640, 130, true]]) {
  test('animals: every kind of question, the workshop, the seed, the example and the notebook fit without scrolling', { width, height, text, dark, motion: 'reduce' }, async (page) => {
    await quicker(page);
    await page.goto(RESERVE);
    await page.evaluate(() => window.Mellis.setMuted(true));
    await inTheClear(page, '.lesson .disc, .lesson .name, .lesson .st, #book-btn', 'animals: the lessons');
    if (text === 100) { // the girls' tablet, lying down under the browser's bars
      await page.setViewportSize({ width: 1280, height: 680 });
      await inTheClear(page, '.lesson .disc, .lesson .name, .lesson .st, #book-btn', 'animals: the lessons on a tablet');
      await page.setViewportSize({ width, height });
    }
    const one = async (sel, where) => { await fits(page, [...TOP, ...sel], where); await onScreen(page, sel.join(', '), where); };
    // the first question of a kind, put first in the round
    const ask = (lesson, kind) => page.evaluate(([l, k]) => {
      const D = window.RESERVE_DATA, deal = window.__deal || (window.__deal = { ...D.DEAL });
      D.DEAL[l] = (...a) => { const r = deal[l](...a); if (l === 'chain') return r.map((d) => ({ ...d, questions: [...d.questions].sort((x, y) => (y.kind === k) - (x.kind === k)) })); return [...r].sort((x, y) => (y.kind === k) - (x.kind === k)); };
      window.__reserve.play(l, 'mission');
    }, [lesson, kind]);
    // what is under her hands before she answers: she lifts the kind out into the basket, and only then the question comes
    for (const [lesson, kind, sel] of [['care', 'sort', '#sack'], ['care', 'help', '.opt'], ['care', 'place', '#done'], ['care', 'tap', '.opt'], ['safari', 'photo', '#shot'], ['chain', 'if', '.opt'], ['chain', 'sick', '.opt'], ['beak', 'beak', '.opt'], ['beak', 'meal', '.opt'], ['beak', 'feet', '.opt'], ['birth', 'order', '.mcard'], ['birth', 'born', '.opt'], ['seed', 'part', '#done'], ['seed', 'sick', '.opt'], ['seed', 'life', '.opt']]) {
      await ask(lesson, kind);
      if (kind === 'if') {
        await page.waitForFunction(() => window.__reserve.state().lifting);
        await one(['#basket', '#say'], 'animals: the basket');
        await page.evaluate(() => { const q = window.__reserve.q(); document.querySelector(`.sp[data-id=${q.chain.who[q.gone]}]`).click(); });
      }
      await page.locator(sel).first().waitFor();
      assert.equal(await page.evaluate(() => window.__reserve.q().kind), kind);
      await one([...new Set([sel, lesson === 'safari' ? '#shot' : '#done']), '#back', '#say', '#example-btn'], `animals: ${lesson}, ${kind}`);
    }
    await page.locator('#example-btn').click();
    await one(['.ex-o', '#ex-ok'], 'animals: the solved example');
    await page.locator('#ex-ok').click();
    for (const [lesson, sel] of [['care', '.hold'], ['beak', '.link'], ['seed', '.sp[data-id=llavor]'], ['chain', '.link'], ['birth', '.stop']]) {
      await page.evaluate((l) => { window.__reserve.play(l); }, lesson);
      await page.locator(sel).first().waitFor();
      await one([sel, '#say'], `animals: ${lesson}, exploring`);
    }
    await page.evaluate(() => { window.__reserve.lessons.chain.finale = async () => {}; window.__reserve.lessons.chain.wins = () => window.RESERVE_DATA.SAFARI.slice(0, 8); window.__reserve.play('chain', 'finale'); });   // the most that can come at once
    await page.locator('#win').waitFor();
    await page.waitForTimeout(600);
    await one(['#win .new', '#gift a', '#again', '#other'], 'animals: the end');
    await page.locator('#other').click();
    await page.locator('#book-btn').click();
    await fits(page, ['.card'], 'animals: the notebook');
    await onScreen(page, '#book-ok', 'animals: the notebook');
  });
}

// ---------- L'escola dels monstres (games/monsters/) ----------
const MONSTERS = `${URL_}games/monsters/index.html`;
const monster = (page) => page.evaluate(() => { const o = window.__order(); return { need: o.order.need, never: o.order.never, built: o.built, made: o.made, busy: o.busy }; });
test('monsters: a round of level 3 (it arrives wearing the forbidden part; no hint on the 1st miss, the wrong words on the 2nd; one star; five in the photo; the parcel, and the megaphone of her corner)', { width: 360, height: 640 }, async (page) => {
  await page.goto(MONSTERS);
  await page.locator('.level[data-level="3"]').click();
  await page.locator('#order-en .w').first().waitFor();
  const first = await monster(page), [[part, id]] = Object.entries(first.never);
  assert.equal(first.built[part], id, 'it arrives with what it must not have');
  for (const miss of [1, 2]) {
    await page.locator('#alive').click();
    await page.waitForFunction((n) => document.querySelectorAll('#hearts .lost').length === n && !window.__order().busy, miss, { timeout: 6000 });
    const shown = await page.locator('.tab.wrong').count();
    if (miss === 1) assert.equal(shown, 0, 'no hint on the 1st miss');
    else assert.ok(shown > 0 && await page.locator('#order-en .w.wrong').count() > 0, 'the 2nd miss shows which words');
  }
  const set = async (tab, value) => { await page.locator(`.tab[data-tab="${tab}"]`).click(); await page.locator(`#panel .opt[data-id="${value}"]`).first().click(); };
  await set(part, 'none');
  for (const [f, v] of Object.entries(first.need)) {
    if (f === 'pcolor') continue;
    await set(f, v);
    if (f === 'pattern') await page.locator(`#panel .opt[data-part="pcolor"][data-id="${first.need.pcolor}"]`).click();
  }
  for (let i = 0; i < 5; i++) {
    if (i) await page.evaluate(() => window.__solve());
    await page.locator('#alive').click();
    await page.waitForFunction((n) => window.__order().made === n, i + 1);
    await onScreen(page, '#skip', 'monsters: next');
    await page.locator('#skip').click();
  }
  await page.locator('#win').waitFor();
  await onScreen(page, '#snap', 'monsters: the camera');
  await page.locator('#snap').click();
  assert.equal(await page.locator('#win-stars .stars span:not(.off)').count(), 1, 'one heart left, one star');
  assert.equal(await page.locator('#parade .mate').count(), 5);
  await onScreen(page, '.w-gift, #again', 'monsters: the photo');
  await page.locator('.w-gift').click();
  // her corner: the parcel, her five monsters, and the megaphone calls the ones of a colour
  await atTheDoor(page, 'monsters');
  await page.waitForFunction(() => Mellis.world.parcels('monsters').length === 0 && document.querySelector('#stage .w-lv1[data-prize="bell"]') && !Mellis.island.room.busy, null, { timeout: 20000 });
  assert.equal(await page.locator('.ms-m').count() + await page.locator('.ms-win:not(.off)').count(), 5, 'three in the yard and two at the windows');
  await page.locator('.ms-mega').click();
  await onScreen(page, '.ms-shout, .ms-tab, .ms-plate, .ms-x', 'monsters: the megaphone');
  const colour = await page.locator('.ms-plate').first().getAttribute('aria-label');
  if (await page.locator('.ms-plate').first().getAttribute('aria-pressed') !== 'true') await page.locator('.ms-plate').first().click();
  assert.ok((await page.locator('.ms-line2').innerText()).toLowerCase().startsWith(`${colour} monsters`), 'the order in English');
  await page.locator('.ms-shout').click();
  await page.locator('.ms-res b').waitFor({ timeout: 9000 });
  assert.match(await page.locator('.ms-res').innerText(), /can('t)? hop/, 'and what they can do');
  await page.locator('.ms-x').click();
  await page.locator('.ms-door').click();                              // the school's door: all of hers
  await page.locator('.album-item').first().waitFor();
  assert.equal(await page.locator('.album-item').count(), 5, 'they live in the school');
});
for (const [width, height, text, dark] of [[360, 640, 100, false], [360, 640, 130, true]]) {
  test('monsters: the school, an order with two rows of chips and a word\'s meaning fit', { width, height, text, dark }, async (page) => {
    await page.goto(MONSTERS);
    await fits(page, [...TOP, '#album-btn', '.level'], 'monsters: the levels');
    if (text === 100) await onScreen(page, '.level', 'monsters: the levels');
    // the longest order there is, never the one that luck brings
    await page.evaluate(() => {
      const need = { color: 'orange', pattern: 'stripes', pcolor: 'purple', mouth: 'tongue', likes: 'bananas', nolikes: 'cheese' };
      window.MonsterSchool.newOrder = () => ({ level: 5, then: 'food', need, never: {}, tray: { food: ['bananas', 'cheese', 'cake', 'soup', 'eggs'] },
        tabs: window.MonsterSchool.LEVELS[5].tabs, start: { arms: 2, size: 'normal' } });
    });
    await page.locator('.level[data-level="5"]').click();
    await onScreen(page, '.order, #alive, #panel', 'monsters: an order, the colours');
    await page.locator('.tab[data-tab="food"]').click();
    await fits(page, [...TOP, '#hearts', '.order', '.tab', '.opt', '#alive'], 'monsters: an order');
    await onScreen(page, '.order, #alive, #panel', 'monsters: an order');
    await page.locator('#hint').click();
    await page.locator('#order-en .w').last().click();
    await page.locator('#dr-say:not([hidden]) .meaning').waitFor();
    await fits(page, ['#dr-say'], 'monsters: a word');
    assert.equal(await page.locator('#order-en .w.asked').count(), 1, 'the word she asked about stays marked');
    // nothing covers the monster, nor the sentence: not the bubble, the ⚡, the order or the parts; nor while it acts
    const clear = async (when) => {
      const its = await box(page, '#monster');
      for (const other of ['#dr-say', '#dr', '#alive', '#order', '#tabs', '#panel']) {
        if (await page.locator(other).isVisible()) assert.ok(!overlap(its, await box(page, other)), `${when}: ${other} covers the monster`);
      }
      if (await page.locator('#dr-say').isVisible()) assert.ok(!overlap(await box(page, '#order-en'), await box(page, '#dr-say')), `${when}: the bubble covers the sentence`);
    };
    await clear('building');
    await page.evaluate(() => window.__solve());
    await page.locator('#alive').click();
    await clear('coming alive');
    assert.ok(await page.locator('#monster .blink').count() >= 1, 'its eyes are open');
  });
}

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
const won = (page) => page.evaluate(() => Object.fromEntries(Object.entries(Mellis.world.levels('reading')).filter(([, n]) => n))); // who lives in the village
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
  for (const w of words) { await page.locator(`#r-foot .word[data-word="${w}"]`).click(); await page.waitForFunction(() => !document.querySelector('.fly, .mellis-fly')); await page.waitForTimeout(420); }
  await stage(page, 'look');
}

test('repair: a whole story read aloud, the offer, the repair by tapping, her own voice in the pop-up, the golden binding', { width: 360, height: 640 }, async (page) => {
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
    await page.locator('#after:not([hidden])').waitFor({ timeout: 90000 }); // the voice meter runs in real time: a busy machine needs longer
    await page.locator('#listen:not([hidden])').waitFor();
    await page.locator(`.choice[data-to="${to}"]`).click();
  }
  await page.locator('.answer[data-i="0"]').click();
  await page.locator('#win:not([hidden])').waitFor();
  assert.deepEqual((await savedBooks(page)).dragon.path, ['start', 'a', 'e1'], 'the branch she read is saved');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.reading.done'))), ['dragon'], 'the book is hers before any repair');
  assert.deepEqual(await won(page), { drac: 3 }, 'reading brings the first of the story, before any drawing moves');
  await onScreen(page, '#messy, #gift .w-gift, #win .big-btn', 'story finished');
  assert.equal(await page.locator('#last .act').count() > 0, true, 'the last page of her story stands up');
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
  assert.deepEqual(await won(page), { drac: 3, oliba: 3 }, 'and mending it, the second');
  await onScreen(page, '#rwin-gift .w-gift', 'the parcel of the repair');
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

test('reading: a voice that stops halfway keeps what it had read, also in another language', { width: 360, height: 640 }, async (page) => {
  await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = async () => { const c = new AudioContext(), o = c.createOscillator(), g = c.createGain(), d = c.createMediaStreamDestination(); g.gain.value = .4; o.connect(g).connect(d); o.start(); return d.stream; }; });
  await page.goto(READING);
  await page.locator('.book[data-id="sock"]').click();
  const bar = () => page.evaluate(() => parseFloat(document.getElementById('meter-fill').style.width) || 0);
  await page.locator('#mic').click();
  await page.waitForFunction(() => parseFloat(document.getElementById('meter-fill').style.width) > 15);
  await page.locator('#mic').click();
  const had = await bar();
  assert.ok(had > 15 && had < 80 && await page.locator('#meter').isVisible(), 'the bar stays where it was');
  await page.locator('[data-lang="es"]').click();
  await page.locator('#mic').click();
  await page.waitForTimeout(500);
  assert.ok(await bar() >= had - 1, 'and goes on from there');
  await page.locator('#mic').click();
});

// The village: with books she had before the island, her keys untouched
test('reading corner: her old books bring their people, one of them goes into another book, the stories mix, and the page turns', { width: 360, height: 640 }, async (page) => {
  const books = { dragon: { path: ['start', 'a', 'e2'], q: 1, sheet: 'A', fixed: { path: ['start', 'a', 'e2'], sheet: 'A', stars: 2 } }, alien: { path: ['start', 'b', 'e1'] } };
  await shelfWith(page, books, { gold: ['alien'] });
  await page.goto(READING);
  assert.deepEqual(await won(page), { drac: 1, oliba: 2, alien: 3 });
  assert.equal(await page.locator('.book .b-who .w-l0').count(), 7, 'who has not come is a shadow'); // the five short books
  const keys = () => page.evaluate(() => ['done', 'gold', 'books'].map((k) => localStorage.getItem(`mellis.reading.${k}`)).join('|')), before = await keys();
  await page.goto(`${URL_}world/index.html?fixture=1&land=double&corner=reading&levels=2222222222222222&at=2026-04-20T12:00#reading`);
  await page.locator('.reading-lead').waitFor();                          // a finger shows what to do until her first mix
  const at = () => page.evaluate(() => document.querySelector('.reading').readingTest.here());
  await page.evaluate(() => document.querySelector('.reading').readingTest.goTo('dragon'));
  await page.waitForFunction(() => document.querySelector('.reading').readingTest.here() === 'dragon');
  await page.waitForTimeout(1500);
  const b = await page.locator('.reading-wait[data-story="alien"] .w-prize').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(180, 330, { steps: 10 }); await page.mouse.up();
  await page.locator('.reading-show[data-mix="alien+dragon"]').waitFor();
  assert.deepEqual(await page.evaluate(() => Mellis.world.get('reading', 'mix', {})), { 'alien+dragon': 1 }, 'saved before it moves');
  await page.waitForFunction(() => !document.querySelector('.reading-show'), null, { timeout: 15000 });
  assert.equal(await page.locator('.reading-wait[data-story="alien"]').count(), 0, 'the next of the queue has come');
  assert.equal(await page.locator('.reading-wait').count(), 5);
  await page.waitForFunction(() => document.querySelectorAll('.reading-house [data-on]').length === 2); // a window opens in each of the two houses
  await page.locator('.reading-corner').last().click();
  await page.waitForFunction(() => document.querySelector('.reading').readingTest.here() !== 'dragon');
  assert.notEqual(await at(), 'dragon');
  assert.equal(await keys(), before, 'her books are only read');
});

test('repair: strips are dragged with big text on the smallest phone too', { width: 360, height: 640, text: 130, pace: 1 }, dragStrips);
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

test('repair: the Mellis rule: no hint on the 1st miss, the 2nd shows it and she reads again, 0 hearts brings other questions, then another book', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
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
  assert.equal(await page.locator('#rwin-text').innerText(), 'Llibre arreglat!');
  await page.locator('#rwin-shelf').click();
  await page.locator('#books .book.restored.r1[data-id="alien"]').waitFor();
});



test('repair: a shelf from before the branches were saved: she says what happened (or reads it again), and keeps every book and star', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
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

test('reading: a shown answer or no hearts left brings another question, and never the story again', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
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

for (const [width, height, dark, text, lang, id, path] of [[360, 640, true, 130, 'es', 'fridge', 'start-p2-a1-a2-e1'], [390, 844, false, 160, 'ca', 'dragon', 'start-a-e2'], [1280, 720, false, 100, 'ca', 'alien', 'start-a-e1']]) {
  test('repair: every screen fits, with its main action in sight', { width, height, dark, text, motion: 'reduce' }, async (page) => {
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
for (const [width, height, font, id, path, sheet] of [[360, 640, 19, 'dragon', 'start-a-e1', 'A']]) {
  test('repair: in the pop-up nothing widens the page or covers 🏠, the stage is never empty, the friend covers nobody', { width, height, pace: 2 }, async (page) => {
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
  [360, 640, 130, true, 'es'], [390, 844, 160, false, 'ca'], [1280, 720, 100, false, 'en'],
]) {
  test('press: every step fits, its main action on screen, in light and dark', { width, height, text, dark, motion: 'reduce', locale: `${lang}-ES` }, async (page) => {
    const main = (sel, where) => text <= 130 ? onScreen(page, sel, where) : Promise.resolve();
    await press(page, null);
    await fits(page, [...TOP, '#say', '.lvl', '.lvl-name', '#for-prize .w-for', '#open-shelf'], 'press: start');
    await main('.lvl, #for-prize .w-for, #open-shelf', 'press: start');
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
    await fits(page, ['#sheet', '.tl', '#gift .w-gift', '#again', '#prize-text'], 'press: living page');
    await main('#gift .w-gift, #again, #replay', 'press: living page');
    await page.evaluate(() => { document.getElementById('living').hidden = true; window.__press.unlock(); });
    await page.locator('#open-shelf').click();
    await fits(page, ['.shelf-box', '.book', '#close-shelf'], 'press: shelf');
    assert.equal(await page.locator('#books .book:not(.shut)').count(), 15, 'fifteen books');
  });
}
test('press: a page by touch: tap the letters, the tiles and the gaps, read the proof, pull the lever; the page comes alive and the book is hers', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await press(page, null);
  assert.equal(await page.locator('.lvl1 .tap-me').count(), 1, 'the first time, a finger shows where to begin');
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
  assert.deepEqual(await page.evaluate(() => [document.querySelectorAll('.hero, #colour .left').length, document.querySelectorAll('.tap-me').length]), [2, 0], 'the hero is out of the paper, its shape stays in it, and nothing but the parcel asks for a tap');
  assert.equal(await page.locator('#win-stars .stars.gold').count(), 1, 'three stars');
  assert.equal(await page.locator('#colour .sc.on4').count(), 1, 'the drawing has told its four moments');
  assert.ok(await page.locator('#stamp').isHidden(), 'nothing to catch, no stamp');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.press.books'))), { dog: { ca: 1, g: 1 } });
  assert.deepEqual(await page.evaluate(() => [Mellis.world.parcels('press').length, localStorage.getItem('mellis.press.old')]), [1, '{}'], 'a parcel waits; nothing had been printed before the island');
  await page.locator('#replay').click();
  await page.locator('#replay:not(.later)').waitFor();
  assert.equal(await page.evaluate(() => Mellis.world.parcels('press').length), 1, 'still one, after reading the page again');
  await page.reload();
  await page.locator('#open-shelf').click();
  assert.equal(await page.locator('#books .book:not(.shut)').count(), 1);
  await page.locator('#books .book:not(.shut)').click();
  await page.locator('#living-buttons:not(.later)').waitFor();
  assert.equal(await page.locator('#tale .tl').count(), 4, 'the book opens and reads again');
  assert.equal(await page.locator('#pic .tap-me').count(), 1, 'a finger asks her to tap the drawing');
  await page.locator('#pic').click();
  assert.equal(await page.locator('.tap-me').count(), 0, 'and goes at the first tap');
  await page.locator('#again').click();
  assert.ok(await page.locator('#shelf').isVisible(), 'and back to the shelf');
});
test('press: the proof never says what is wrong; the press jams at the first wrong line, printed lines stay, the 2nd miss shows it, a mistake she catches earns the stamp', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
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
for (const [width, height] of [[360, 640]]) {
  test('press: a closed book shows who is inside, all in shadow, with a "?"; the start, the shelf and the jammed press do not scroll', { width, height, motion: 'reduce' }, async (page) => {
    await press(page, null);
    const still = (where) => page.evaluate(() => document.documentElement.scrollHeight - innerHeight).then((n) => assert.ok(n <= 0, `${where} scrolls by ${n} px`));
    await still('the start');
    await page.locator('#open-shelf').click();
    const shut = await page.evaluate(() => [...document.querySelectorAll('#books .book.shut .cover')].map((c) => [!!c.querySelector('svg'), c.querySelector('i').textContent, c.querySelector('svg').outerHTML]));
    assert.equal(shut.length, 15);
    assert.ok(shut.every(([svg, mark]) => svg && mark === '?'), 'a shadow and a "?" on each');
    assert.equal(new Set(shut.map((x) => x[2])).size, 15, 'fifteen different shadows');
    await still('the shelf');
    await page.evaluate(() => window.__press.play('snail'));
    await pressPage(page, [1]);
    await still('the proof');
    await page.locator('#lever').click();
    await page.locator('#machine.asleep').waitFor();
    await still('the jammed press');
  });
}
for (const [width, height, text, lang] of [[360, 640, 130, 'es']]) {
  test('press: on the bench nothing moves while she works, the joined line stays in one row, and the drawing is the same right or wrong', { width, height, text, motion: 'reduce', locale: `${lang}-ES` }, async (page) => {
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
for (const [width, height, text, lang] of [[360, 640, 100, 'ca']]) {
  test('press: the hearts are never covered; the page is read in big letters, in the press and finished; nothing scrolls while it shakes, and nothing jumps when the buttons come', { width, height, text, locale: `${lang}-ES` }, async (page) => {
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
test('press: a reload comes back to the same line, answers, hearts and jam; it never saves a heart, and the page is gone once printed', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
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
test("press: Inky's workshop: two at work make one print, a sheet of the rope prints her hero, six new prints and the ink spills over", { width: 360, height: 640 }, async (page) => {
  const hers = JSON.stringify({ dog: { ca: 2, g: 1 }, cow: { ca: 1 } });
  await page.goto(`${URL_}world/index.html`);
  await page.evaluate((b) => localStorage.setItem('mellis.press.books', b), hers);
  await page.goto(`${URL_}world/index.html?fixture=1&land=double&corner=press&all=2#press`);
  await page.locator('.press-tinta svg').waitFor();
  await page.waitForFunction(() => !Mellis.island.room.busy);
  await onScreen(page, '.press-seat .w-prize, .press-lever', 'the workshop');
  assert.equal(await page.locator('.press-sheet:not(.shut)').count(), 2, 'the two books she has printed hang on the rope');
  const at = (id) => page.locator(`.press-seat [data-prize=${id}]`), shop = () => page.evaluate(() => Mellis.world.get('press', 'shop', {}));
  const idle = () => page.waitForFunction(() => !document.querySelector('.press-run, .press-fx .press-doll, .press-wave, .press-tongue.out'), null, { timeout: 20000 });
  await at('flip').tap(); await at('glue').tap();                      // the 2nd one is called while the page runs: it is still in time
  await page.locator('.press-fx .press-doll').first().waitFor();
  await page.waitForFunction(() => document.querySelector('.press-glass .press-blob'), null, { timeout: 15000 });
  assert.equal(await page.locator('.w-chip').count(), 0, 'they work: no trip is offered');
  await idle();
  let s = await shop();
  assert.deepEqual([s.on, s.out.map((x) => x.fx), s.ink], [['flip', 'glue'], [['flip', 'glue']], 1], 'the print is kept as it came out, and the ink goes up');
  const other = s.out[0].id === 'dog' ? 'cow' : 'dog';
  await page.locator(`[data-sheet=${other}]`).evaluate((e) => e.click());   // the rope never stops: a tap would wait for it
  await idle();
  s = await shop();
  assert.deepEqual([s.out[s.out.length - 1].id, s.ink, await page.locator('[data-hero]').count()], [other, 2, 2], 'the one she asked for, and both are out');
  await page.locator('[data-sheet=ghost]').evaluate((e) => e.click());
  assert.deepEqual(await page.evaluate(() => !document.querySelector('.press-run')), true, 'a page she has not printed is not');
  // hammering: helpers, lever and sheets at once
  for (let i = 0; i < 3; i++) for (const el of ['[data-prize=pump]', '.press-lever', `[data-sheet=${other}]`, '[data-prize=motor]']) await page.locator(`#stage ${el}`).first().evaluate((e) => e.click());
  await idle();
  await page.evaluate(() => Mellis.world.set('press', 'shop', { on: ['stamp'], seen: {}, ink: 5, out: 'x', wall: 0 }));
  await page.goto(`${URL_}world/index.html?fixture=1&keep=1&land=double&corner=press#press`);
  await page.reload();
  await page.locator('.press-tinta svg').waitFor();
  await page.waitForFunction(() => !Mellis.island.room.busy);
  await page.locator('.press-lever').tap();
  await page.locator('.press-wave').waitFor({ timeout: 15000 });
  await idle();
  s = await shop();
  assert.deepEqual([s.ink, s.wall], [0, 1], 'the ink spills over and the workshop is another colour');
  assert.ok(await page.evaluate(() => {
    const l = document.querySelector('.press-lever').getBoundingClientRect();
    document.querySelector('[data-hero]').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: l.left + l.width / 2, clientY: l.top + l.height / 2 }));
    return !!document.querySelector('.press-run');
  }), 'a hero walking past the lever does not take the pull from her');
  await idle();
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.press.books')), hers, 'her books are only read');
});
test("press: Inky's workshop: a tap before its drawings are here waits for them; with no helper the lever prints a disaster, and the finger is now on it, now on ▶️", { width: 360, height: 640 }, async (page) => {
  let come;
  const here = new Promise((ok) => { come = ok; });
  await page.route('**/press-cast.js', async (route) => { await here; await route.continue(); });
  await page.goto(`${URL_}world/index.html?fixture=1&land=double&corner=press&all=2#press`, { waitUntil: 'commit' });
  await page.locator('.press-seat [data-prize=pump]').waitFor();
  assert.equal(await page.locator('.press-tinta svg').count(), 0, 'the drawings are still on their way');
  await page.evaluate(() => { document.querySelector('.press-seat [data-prize=pump]').click(); document.querySelector('.press-lever').click(); });
  come();
  await page.locator('.press-fx .press-doll').first().waitFor({ timeout: 15000 });   // and no error on the page: every test checks that
  const small = await page.evaluate(() => Math.min(...[...document.querySelectorAll('.press-seat .w-prize')].map((e) => e.offsetWidth)));
  assert.ok(small >= 74, `the helpers are ${small} px`);
  await page.goto(`${URL_}world/index.html?fixture=1&land=double&corner=press&all=0&books=0#press`);
  await page.reload();
  await page.locator('.press-tinta svg').waitFor();
  const fingers = () => page.evaluate(() => [!!document.querySelector('.press-hand'), [...document.querySelectorAll('.c-play .w-finger')].some((e) => getComputedStyle(e).visibility === 'visible')].join());
  await page.locator('.press-hand').waitFor(); for (let i = 0; i < 100 && await fingers() !== 'true,false'; i++) await page.waitForTimeout(100);   // on a slow computer ▶️ gets its finger while the lever still has its own: they take turns from the next one on
  assert.equal(await fingers(), 'true,false', 'first the lever');
  await page.waitForFunction(() => !document.querySelector('.press-hand'), null, { timeout: 9000 });
  assert.equal(await fingers(), 'false,true', 'then the button to play');
  await page.locator('.press-lever').tap();
  await page.waitForFunction(() => document.querySelectorAll('[data-hero=blot]').length === 3, null, { timeout: 20000 });
  await page.locator('.press-lever').tap();
  await page.locator('.press-glass .press-mark').first().waitFor({ timeout: 9000 });
  await page.waitForFunction(() => !document.querySelector('.press-glass .press-mark'), null, { timeout: 15000 });
  assert.equal(await page.locator('[data-hero=blot]').count(), 3, 'the paper is in again, and three little blots are out');
});
test('press: no hearts left is another page, never the same one; a gatecrasher the second time', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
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

// ---------- Laboratori de pocions: Levels 7 (El prestatge) & 8 (La sèrie trencada) ----------
for (const [width, height, text, dark] of [[1280, 720, 100, false], [360, 640, 130, true]]) {
  test('potions: the shop, the book, the shelf, levels 7 & 8, the jug, the glass and the bench fit cleanly with main action on screen', { width, height, text, dark, motion: 'reduce' }, async (page) => {
    const oneScreen = text === 100;
    await page.goto(`${URL_}games/potions/index.html`);
    await fits(page, [...TOP, '#xiruca-levels', '#order', '#brew', '#open-garden', '#open-shelf', '#open-book', '#toy'], 'potions: the shop');
    await onScreen(page, '#brew, #for-prize, #open-garden, #open-shelf, #open-book, #toy', 'potions: the shop');
    await page.locator('#open-book').click();
    assert.equal(await page.locator('.level').count(), 12, 'twelve recipes in the book');
    await fits(page, ['.level', '#close-book'], 'potions: the book');
    if (oneScreen) await onScreen(page, '.level, #close-book', 'potions: the book');

    // Level 7: El prestatge
    await page.locator('.level[data-level="7"]').click();
    await page.locator('#shelf-slots .s-bottle').first().waitFor();
    await fits(page, [...TOP, '#hearts', '#shelf-banner', '#wood-shelf', '.s-bottle', '#stir-btn'], 'potions L7');
    if (oneScreen) await onScreen(page, '#stir-btn', 'potions L7 stir button');

    // Level 8: La sèrie trencada
    await page.goto(`${URL_}games/potions/index.html?book`);
    await page.locator('.level[data-level="8"]').click();
    await page.locator('#bottle-rack .s-bottle').first().waitFor();
    await fits(page, [...TOP, '#hearts', '#shelf-banner', '#wood-shelf', '#bottle-rack', '#stir-btn'], 'potions L8');
    if (oneScreen) await onScreen(page, '#stir-btn', 'potions L8 stir button');
    for (const [query, actions] of [['level=10', '#more,#less,#measure'], ['level=11', '#materials button,#use-mixture'], ['bench', '#stages button,#answers button,#to-shelf'], ['shelf', '#tab-customers,#saved,#close-shelf']]) {
      await page.goto(URL_ + 'games/potions/index.html?' + query);
      await onScreen(page, actions, 'potions ' + query);
      if (query === 'level=11') {
        await page.locator('#use-mixture').tap();
        await onScreen(page, '#answers .bottle', 'mixing');
      }
    }
  });
}

test('potions level 7 (El prestatge): tap-to-swap, drag-outside safety, mid-game language switch, Mellis rule & full 5-shelf win preserving 30 existing creatures', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}games/potions/index.html`);
  // Seed a player who already had all 30 original creatures: she must not lose any and must hatch a new one!
  await page.evaluate(() => {
    const orig30 = window.__potions().CREATURES.slice(0, 30).map((c) => c.e);
    localStorage.setItem('mellis.potions.creatures', JSON.stringify(orig30));
  });
  await page.reload();
  assert.equal((await page.locator('#garden-count').innerText()).trim(), '30/38', 'keeps all 30 existing creatures out of 38');

  await page.locator('#open-book').click();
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
  // the glass goes along the shelf by itself: every stop is noted as it happens, not looked at later
  const stops = await page.evaluate(() => new Promise((done) => {
    const out = [], glass = document.getElementById('loupe-readout');
    new MutationObserver((_, o) => {
      const b = document.querySelector('#shelf-slots .s-bottle.is-scanning');
      if (glass.hidden || !b || (out.length && out.at(-1).slot === b.dataset.slot)) return;
      const r = glass.getBoundingClientRect(), q = b.getBoundingClientRect();
      out.push({ slot: b.dataset.slot, exact: glass.textContent.trim() === b.dataset.label, inBounds: r.left >= 0 && r.right <= innerWidth + 1, near: Math.abs(r.left + r.width / 2 - q.left - q.width / 2) <= Math.max(24, r.width / 2) });
      if (out.length === 4) { o.disconnect(); done(out); }
    }).observe(glass, { childList: true, attributes: true });
    document.getElementById('inspect-btn').click();
  }));
  assert.deepEqual(stops, ['0', '1', '2', '3'].map((slot) => ({ slot, exact: true, inBounds: true, near: true })), 'the magnifying glass shows each label as written, over its bottle and inside the screen');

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
      if (s === 1) {
        await page.locator('#mix').tap();
        await page.waitForFunction(() => !__potions().busy && !__potions().task);
      }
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

test('potions level 8 (La sèrie trencada): stir waits for 2 gaps, Mellis rule (1st miss keeps bottles, 2nd reveals, 0 hearts restarts) & full 5-shelf 3-star win', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}games/potions/index.html?book`);
  await page.locator('.level[data-level="8"]').click();
  await page.locator('#bottle-rack .s-bottle').first().waitFor();

  assert.ok(await page.locator('#stir-btn').isDisabled(), 'stir disabled with 0 gaps filled');
  assert.equal(await page.locator('#shelf-slots .s-bottle.is-fixed .juice, #bottle-rack .juice').count(), 4 + await page.locator('#bottle-rack .s-bottle').count(), 'every bottle is drawn, with its potion inside');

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
      if (s === 1) {
        await page.locator('#mix').tap();
        await page.waitForFunction(() => !__potions().busy && !__potions().task);
      }
    }
  }

  await page.locator('#win:not([hidden])').waitFor({ timeout: 8000 });
  assert.equal(await page.locator('#win-stars .stars.gold').count(), 1, '3-star win gives golden reward');
  const gold = await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.potions.gold')));
  assert.equal(gold.length, 1, 'golden creature saved to mellis.potions.gold');
});

// ---------- L'illa de les Mellis (world/): its rules are in scripts/test.mjs ----------
const FIX = 'world/index.html?land=double&fixture=1';   // on the land's double: these are about what she has won
test('cheetah: tap Chita to run, tap a piece to replay it, drag it off to return it', { width:360, height:640, motion:'reduce' }, async page => {
  await page.goto(`${URL_}${FIX}&corner=cheetah&n=12&levels=3#cheetah`);
  await page.locator('.ct-car svg').waitFor();
  const whale = page.locator('.ct-piece[data-prize=whale]');
  await whale.tap();
  await page.locator('.ct-placed').waitFor();
  assert.equal(await page.locator('.w-chip').count(), 0);
  assert.equal(await whale.locator('.w-crown').count(), 1);
  const car = page.locator('.ct-car.ct-ready');
  // Tap the overlap. Chita gets it, even when the island raises the prize for a visit.
  await whale.evaluate(el => { el.style.zIndex = '105'; });
  const w = await whale.boundingBox(), c = await car.boundingBox();
  const x = w.x+w.width/2, y = w.y+w.height/2;
  await page.touchscreen.tap((x+c.x+c.width/2)/2,(y+c.y+c.height/2)/2);
  await page.locator('.ct-finish').waitFor();
  await car.tap();
  await page.locator('.ct-star [data-tune=whale]').waitFor();
  await car.tap();
  await page.locator('.ct-finish').waitFor();
  await whale.tap();
  await page.locator('.ct-star [data-tune=whale]').waitFor();
  assert.equal(await page.locator('.ct-placed').count(), 1);
  assert.equal(await page.locator('.w-chip').count(), 0);
  assert.deepEqual(await page.evaluate(() => Mellis.world.get('cheetah','track',[]).filter(Boolean)), ['whale']);
  const tray = await page.locator('.ct-stand').boundingBox();
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(tray.x+30,tray.y+30,{steps:5});
  await page.locator('.ct-return .ct-home').waitFor();
  await page.mouse.up();
  assert.equal(await page.locator('.ct-placed, .w-chip, .ct-home, .ct-return, .ct-ready').count(), 0);
  assert.ok(await page.evaluate(() => Mellis.world.get('cheetah','track',[]).every(x => !x)));
});
test('potions: in the enchanted wood a friend jumps into the cauldron, she takes the cloud for a walk, and two spells that meet light a lamp', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}${FIX}&corner=potions&levels=11111111#potions`);
  const wood = page.locator('.po'), cloud = () => wood.getAttribute('data-cloud'), levels = () => page.evaluate(() => JSON.stringify(Mellis.world.levels('potions')));
  await page.locator('.po-cloud svg').waitFor();
  const saved = await levels(), box = await page.locator('#stage').boundingBox(), at = (x, y) => [box.x + box.width * x, box.y + box.height * y];
  const at_ = (where) => page.locator(`.po-t[data-at=${where}] .w-prize:not(.w-lv0)`), one = await at_('home').evaluateAll((all) => all.find((b) => { const r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }).dataset.prize); // the homes are dealt by chance: one that no bush covers
  assert.equal(await at_('open').count(), 5, 'eight friends: five out in the open, the others at home');
  await page.locator(`#stage [data-prize="${one}"]`).tap();
  await page.locator(`.po-t[data-at=open] [data-prize="${one}"]`).waitFor();   // a tap on a home and its friend comes out
  assert.equal(await at_('open').count(), 5);
  await page.waitForFunction(() => document.querySelector('.po').dataset.cloud);
  await page.locator('#stage [data-prize="snail"]').tap();
  await page.waitForFunction(() => /dash/.test(document.querySelector('.po').dataset.cloud));
  await page.locator('#stage [data-prize="ghost"]').tap();
  await page.waitForFunction(() => document.querySelector('.po').dataset.cloud === 'dash light');
  await page.mouse.move(...at(.5, .35)); await page.mouse.down();       // one finger, from anywhere
  for (const [x, y] of [[.2, .35], [.42, .4], [.75, .45], [.5, .62], [.7, .6], [.5, .62]]) { await page.mouse.move(...at(x, y), { steps: 4 }); await page.waitForTimeout(700); }
  await page.locator('[data-lamp]').waitFor();                         // the wood answered, and it stays in the garland
  await page.mouse.up();
  const big = await wood.getAttribute('data-big');
  assert.deepEqual(await page.evaluate(() => Mellis.world.get('potions', 'seen')), [big]);
  assert.ok(await page.locator('.po [data-spell]').count() <= 5, 'the magic has room');
  await page.locator('.po:not(.hush)').waitFor();
  await page.locator(`[data-lamp="${big}"]`).tap();                    // and it happens again
  await page.locator('.po.hush').waitFor();
  assert.equal(await cloud(), 'dash light');
  assert.equal(await page.locator('.w-pop, .w-card').count(), 0, 'a drag opens nothing');
  assert.equal(await levels(), saved, 'nothing to win or lose here');
});

test('detective: hide and seek in the house: she finds them with the torch, then hides one herself for her sister', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}${FIX}&corner=detective&levels=211#detective`);
  await page.locator('.dh-go[data-go=seek]').waitFor();
  const stage = await page.locator('#stage').boundingBox(), mid = [stage.x + stage.width / 2, stage.y + stage.height / 2], saved = await page.evaluate(() => JSON.stringify(Mellis.world.levels('detective')));
  const drag = async (from, to) => { await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2); await page.mouse.move(...to); await page.waitForTimeout(250); await page.mouse.up(); };
  const hidden = () => page.evaluate(() => [...document.querySelectorAll('.dh-h.in:not(.none)')].map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.55]; }));
  const left = () => page.locator('.dh-hud b').innerText();
  await page.locator('.dh-go[data-go=seek]').tap();
  await page.locator('.dh.dark.near').waitFor();                       // touched nowhere: the torch goes in by itself
  assert.match(await left(), /3$/);
  assert.equal(await page.locator('.dh .w-prize').count(), 0, 'in the dark a tap never opens a card');
  assert.deepEqual([await page.locator('#play').isVisible(), await page.locator('#back').isVisible(), await page.locator('.dh-on').isVisible()], [false, true, true], 'the bar goes dark with the house; the ways out stay');
  for (let i = 0; i < 60 && await page.locator('.dh.dark').count(); i++) {
    const all = await hidden(), near = all.find(([x, y]) => x > stage.x + 12 && x < stage.x + stage.width - 12 && y > stage.y + 60 && y < stage.y + stage.height - 70);
    if (near) { await page.touchscreen.tap(...near); await page.waitForTimeout(300); } else if (all.length) await drag(mid, [Math.max(stage.x + 6, Math.min(stage.x + stage.width - 6, all[0][0])), Math.max(stage.y + 6, Math.min(stage.y + stage.height - 6, all[0][1]))]);
    else await page.waitForTimeout(200);
  }
  await page.locator('.dh:not(.play)').waitFor();                      // all found: down the slide and home
  await page.locator('#play').waitFor();
  assert.equal(await page.locator('.dh .w-prize:not(.w-lv0)').count(), 3);
  // she hides the fox downstairs, and the curtain closes until her sister takes the torch
  await page.locator('.dh-go[data-go=hide]').tap();
  const centre = async (sel) => { const b = await page.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height * 0.6]; };
  await page.waitForTimeout(300);
  await drag(await centre('.dh-h:has([data-prize=fox])'), await centre('.dh-room[data-room="6"]'));
  const [fox] = await hidden(), room = await page.locator('.dh-room[data-room="6"]').boundingBox();
  assert.ok(fox[0] > room.x && fox[0] < room.x + room.width && fox[1] > room.y && fox[1] < room.y + room.height, 'the fox is hidden where she let go of it');
  await page.touchscreen.tap(...await centre('.dh-go[data-go=sister]'));
  await page.locator('.dh-hand button').tap();
  await page.locator('.dh.dark').waitFor();
  assert.match(await left(), /3$/);
  await page.locator('.dh-on').tap();                                  // 💡 whenever she likes: everybody jumps out
  await page.locator('.dh:not(.play)').waitFor();
  assert.equal(await page.evaluate(() => JSON.stringify(Mellis.world.levels('detective'))), saved, 'nothing to win or lose here');
});
test('cards: Pica’s pack and exchange previews leave the album and prizes alone', { width:360, height:640, motion:'reduce' }, async page=>{
  await page.goto(URL_+'games/cards/index.html?fixture=1&show=exchange');
  await page.locator('#market-cards [data-market]').first().waitFor();
  await page.locator('[data-hand]').first().tap();
  const read = () => page.evaluate(()=>[Mellis.store.get('mellis.cards.album',{}),Mellis.world.levels('cards')]);
  const before=await read();
  await page.goto(URL_+'games/cards/index.html?fixture=1&show=pack');
  await page.evaluate(()=>{for(let i=0;i<3;i++) document.getElementById('rip-btn').click();});
  await page.locator('.flip-wrap').first().waitFor();
  await page.evaluate(()=>document.querySelectorAll('.flip-wrap').forEach(el=>el.click()));
  assert.match(await page.locator('#gift a').getAttribute('href'), /fixture=1.*gift=3/);
  assert.deepEqual(await read(),before);
});

test('cards: change Pica’s flight and trace a path without earning more prizes', { width:360, height:640, motion:'reduce' }, async page=>{
  await page.goto(`${URL_}${FIX}&corner=cards&all=3&guests=3#cards`);
  await page.locator('.cards-fly.with-guests[data-ready]').waitFor();
  const saved=await page.evaluate(()=>Mellis.world.levels('cards'));
  for(const id of ['rex','rocket','comet','fuji']) {
    await page.locator(`.cards-roost [data-prize="${id}"]`).tap();
    await bigPrizes(page,'cards');
  }
  const r=await page.locator('.cards-fly').boundingBox();
  await page.mouse.move(r.x+r.width*.5,r.y+r.height*.36);
  await page.mouse.down();
  await page.mouse.move(r.x+r.width*.84,r.y+80,{steps:6});
  await page.mouse.up();
  await page.locator('.cards-repeat').tap();
  assert.ok(await page.locator('.cards-ink polyline').first().evaluate(el=>el.points.length>2));
  assert.deepEqual(await page.evaluate(()=>Mellis.world.get('cards','crew')),['rex','rocket','comet','fuji']);
  assert.deepEqual(await page.evaluate(()=>Mellis.world.levels('cards')),saved);
  await page.locator('.cards-home').tap();
  await page.setViewportSize({width:640,height:360});
  await page.waitForFunction(()=>document.querySelector('.cards-roost').clientWidth>450);
  await bigPrizes(page,'cards');
});

test('cards: only her own cards are places, the others wait in the mist, and she draws again after a trip home', { width:360, height:640, motion:'reduce' }, async page=>{
  await page.goto(URL_+'games/cards/index.html');
  await page.evaluate(()=>Mellis.store.set('mellis.cards.album',{s05:2}));
  await page.goto(URL_+'world/index.html#cards');
  await page.locator('.cards-fly[data-ready]').press('Enter');
  const mine=page.locator('.cards-place:not(.mist)');
  assert.equal(await mine.count(),1);
  assert.equal(await mine.getAttribute('data-card'),'s05');
  assert.ok(await page.locator('.cards-place.mist').count()>0);
  assert.deepEqual(await page.evaluate(()=>Mellis.world.get('cards','stop')),{id:'s05'});
  await page.locator('.cards-home').tap();
  await page.locator('.cards-roost').waitFor();
  const r=await page.locator('.cards-fly').boundingBox();
  await page.mouse.move(r.x+r.width*.5,r.y+r.height*.45);
  await page.mouse.down();
  await page.mouse.move(r.x+r.width*.8,r.y+r.height*.4,{steps:6});
  await page.mouse.up();
  assert.ok(await page.locator('.cards-home').isVisible());
  assert.equal(await mine.count(),0,'nothing of hers down here yet');
  assert.deepEqual(await page.evaluate(()=>Mellis.store.get('mellis.cards.album',{})),{s05:2});
});

test('cards: all 48 cards are places with one true sentence of the card, said aloud, and no card means only mist', { width:360, height:640, motion:'reduce' }, async page=>{
  await page.goto(`${URL_}${FIX}&corner=cards&all=3#cards`);
  await page.locator('.cards-fly[data-ready]').waitFor();
  const result=await page.evaluate(()=>{
    const fly=document.querySelector('.cards-fly'), visits=new Set(), heard=[];
    Mellis.speak=text=>heard.push(text);
    for(let i=0;i<48;i++){
      fly.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));
      const {id}=Mellis.world.get('cards','stop');
      const card=window.PICA_WONDERS.find(x=>x.id===id);
      const line=document.querySelector('.cards-fact').textContent;
      if(!document.querySelector(`.cards-place[data-card="${id}"]:not(.mist)`))throw new Error('no place for '+id);
      if(!line || !Mellis.t(card.fact).includes(line.replace(Mellis.t(card.name)+'. ',''))) throw new Error(id+' '+line);
      if(heard.at(-1)!==Mellis.spoken(line))throw new Error('missing speech for '+id);
      visits.add(id);
    }
    return visits.size;
  });
  assert.equal(result,48);
  await page.goto(`${URL_}${FIX}&corner=cards&levels=0#cards`);
  await page.locator('.cards-fly[data-ready]').press('Enter');
  assert.equal(await page.locator('.cards-place:not(.mist)').count(),0);
  assert.ok(await page.locator('.cards-place.mist').count()>0);
});

test('cards: a friend dragged aboard, a road longer than the screen, an act, and the nest never ends under a button', { width:360, height:640 }, async page=>{
  await page.goto(`${URL_}${FIX}&corner=cards&all=3#cards`);
  await page.locator('.cards-fly[data-ready]').waitFor();
  const middle=async sel=>{const b=await page.locator(sel).boundingBox();return [b.x+b.width/2,b.y+b.height/2];};
  await page.locator('.cards-roost [data-prize="stego"]').waitFor();
  await page.waitForTimeout(400);
  const from=await middle('.cards-roost [data-prize="stego"]'), nest=await middle('.cards-plane');
  await page.mouse.move(...from); await page.mouse.down();
  await page.mouse.move(...nest,{steps:8}); await page.mouse.up();
  await page.waitForFunction(()=>document.querySelector('.cards-roost [data-prize="stego"]').classList.contains('aboard'));
  assert.equal(await page.evaluate(()=>Mellis.world.get('cards','crew')[0]),'stego');
  await page.waitForTimeout(700);
  const x=()=>page.locator('.cards-world').evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).e), start=await x(), r=await page.locator('.cards-fly').boundingBox();
  await page.mouse.move(...nest); await page.mouse.down();
  await page.mouse.move(r.x+r.width-30,r.y+r.height*.45,{steps:8});    // and there the finger stays: the world goes on under it
  await page.locator('.cards-sky.acting').waitFor({timeout:9000});
  await page.mouse.up();
  assert.ok(start-await x()>60,'the world has moved');
  assert.ok(await page.locator('.cards-fact').isVisible());
  await page.locator('.cards-sky:not(.acting)').waitFor({timeout:12000});
  await page.waitForTimeout(1200);
  const under=await page.evaluate(()=>{const box=s=>document.querySelector(s).getBoundingClientRect(),n=box('.cards-plane');return ['.cards-home','.cards-repeat','.cards-fact','#play'].filter(s=>{const b=box(s);return b.width&&b.left<n.right-8&&b.right>n.left+8&&b.top<n.bottom-8&&b.bottom>n.top+8;});});
  assert.deepEqual(under,[],'the nest rests in the open');
});

// Its door opens with a zoom: what is measured in that moment is tiny, and once the whole corner was drawn for it
test('cards: a parcel opened at the door: the nest in view, the tree whole, the new friend climbs aboard and the nest flies a turn', { width:360, height:640 }, async page=>{
  await page.goto(`${URL_}${FIX}&corner=cards&levels=111111111&gift=3#cards`);
  await atTheDoor(page,'cards');
  await page.evaluate(()=>new MutationObserver(()=>{if(document.querySelector('.cards-lift .cards-plane'))window.turned=true;}).observe(document.querySelector('.cards-lift'),{childList:true}));
  await page.locator('#arrival').click();
  await page.locator('.arrival.named').waitFor({timeout:9000});
  await page.locator('.a-thing').first().click();                       // one of the two things for the land, and the friend flies to its seat
  await page.locator('#arrival').waitFor({state:'hidden',timeout:9000});
  await bigPrizes(page,'cards');
  await page.waitForFunction(()=>window.turned&&document.querySelector('.cards-world > .cards-plane'),null,{timeout:20000}); // the turn around the tree, and back
  await page.waitForTimeout(900);
  const seen=await page.evaluate(()=>{
    const box=e=>e.getBoundingClientRect(), n=box(document.querySelector('.cards-plane')), st=box(document.getElementById('stage')), levels=Mellis.world.levels('cards');
    return {wide:n.width/st.width, inside:n.left>=st.left&&n.right<=st.right&&n.top>=st.top&&n.bottom<=st.bottom, crew:Mellis.world.get('cards','crew'), fresh:Object.keys(levels).find(id=>levels[id]===3), tree:document.querySelector('.cards-wood svg').getAttribute('viewBox').split(' ').slice(2).map(Number), stage:[st.width,st.height]};
  });
  assert.ok(seen.wide>.35&&seen.wide<.6&&seen.inside,'the nest is whole and in view: '+JSON.stringify(seen));
  assert.ok(seen.crew.includes(seen.fresh),'the new friend is aboard: '+JSON.stringify(seen));
  assert.ok(await page.locator(`.cards-roost [data-prize="${seen.fresh}"].aboard`).count(),'and its seat says so');
  seen.tree.forEach((v,i)=>assert.ok(Math.abs(v-seen.stage[i])<3,'the tree is drawn for the whole corner'));
});

test('cards: a short road ends in the open sky, with a place or its shape in the mist in view', { width:360, height:640 }, async page=>{
  await page.goto(`${URL_}${FIX}&corner=cards&levels=1010011000100010#cards`);
  await page.locator('.cards-fly[data-ready]').waitFor();
  await page.waitForTimeout(400);
  const n=await page.locator('.cards-plane').boundingBox(), x=n.x+n.width/2, y=n.y+n.height/2;
  await page.mouse.move(x,y); await page.mouse.down(); await page.mouse.move(x-90,y-10,{steps:6}); await page.mouse.up();
  const at=()=>page.evaluate(()=>{const box=e=>e.getBoundingClientRect(),mid=e=>box(e).left+box(e).width/2,plane=document.querySelector('.cards-plane'),n=box(plane),w=innerWidth,tree=document.querySelector('.cards-wood');return {out:!!document.querySelector('.cards-sky.out'),place:[...document.querySelectorAll('.cards-place')].some(e=>mid(e)>20&&mid(e)<w-20),clear:tree.hidden||Math.abs(mid(tree)-mid(plane))>180,whole:n.left>-12&&n.right<w+12};});
  const rests=async()=>Object.values(await at()).every(Boolean);
  let twice=0; for(let i=0;i<30&&twice<3;i++){ await page.waitForTimeout(400); twice=await rests()?twice+1:0; }
  assert.equal(twice,3,'a place in view, away from the trunk, the nest whole: '+JSON.stringify(await at()));
});

test('pop-pam-pum: bandstand conducts tempo/volume, combos light lanterns, plays family records read-only, runs street parade, migrates old save', { width: 360, height: 640 }, async (page) => {
  const oldRecs = [{ cover: 0, bpm: 72, patterns: [5, 10, 1] }, { cover: 8, bpm: 90, patterns: [9, 6, 5] }];
  await page.addInitScript((recs) => {
    localStorage.setItem('mellis.muted', '1');
    if (!localStorage.getItem('mellis.pop-pam-pum.records')) localStorage.setItem('mellis.pop-pam-pum.records', JSON.stringify(recs));
  }, oldRecs);
  await hub(page);
  assert.deepEqual(await page.evaluate(() => Mellis.world.state().c['pop-pam-pum'].p), { drum: 1, bagpipe: 1 }, 'old records bring their musicians');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.pop-pam-pum.records'))), oldRecs, 'old family records stay untouched');
  await page.goto(`${URL_}${FIX}&corner=pop-pam-pum&all=2#pop-pam-pum`);
  await page.locator('#stage [data-prize=bagpipe]').waitFor();
  const look = () => page.evaluate(() => Mellis.world.def('pop-pam-pum').own.look());
  await page.locator('#stage [data-prize=bagpipe]').click();
  assert.ok((await look()).onStage.includes('bagpipe'), 'musician hops onto the bandstand');
  await page.waitForFunction(() => Mellis.world.def('pop-pam-pum').own.look().concerts.length >= 1); // up there, the band sets off its event and lights its lantern
  // A finger that starts on a musician conducts, it does not tap (a touch: the browser gives the finger to the musician first)
  const seat = await page.locator('#stage [data-prize=bagpipe]').boundingBox(), cdp = await page.context().newCDPSession(page), from = { x: seat.x + seat.width / 2, y: seat.y + seat.height / 2 };
  const finger = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  await finger('touchStart', from);
  for (let i = 1; i <= 6; i++) await finger('touchMove', { x: from.x + (30 - from.x) * i / 6, y: from.y });
  await finger('touchEnd');
  const slow = await look();
  assert.ok(slow.tempo < 75 && slow.soloId === null, 'a drag from a musician conducts to the end');
  const pad = await page.locator('.ppm-conduct-pad').boundingBox();
  await page.mouse.move(pad.x + pad.width * 0.9, pad.y + pad.height * 0.15);
  await page.mouse.down();
  await page.mouse.move(pad.x + pad.width * 0.92, pad.y + pad.height * 0.12, { steps: 3 });
  await page.mouse.up();
  const afterCond = await look();
  assert.ok(afterCond.tempo > 110 && afterCond.volume > 0.85, 'finger conducting shifts tempo and volume');
  await page.locator('.ppm-ctrl.vinyl').click();
  assert.equal((await look()).recIndex, 0, 'family record plays on the bandstand');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.pop-pam-pum.records'))), oldRecs, 'corner only reads saved songs');
  await page.locator('.ppm-ctrl.parade').click();
  assert.equal((await look()).paradeOn, true, 'street parade opens');
  await page.locator('.ppm-p-close').click();
  assert.equal((await look()).paradeOn, false, 'street parade closes');
});
// Every prize on the screen is big enough (docs/WORLD.md: 56 px), inside it and over the bar with ▶️; a yard may have more meadows aside.
async function bigPrizes(page, id) {
  await page.waitForFunction(() => !document.querySelector('#stage [data-turns=now]')); // a place she turns has stopped
  await page.waitForTimeout(300);   // and it has seen its new size (a frame cannot be asked for: on its side the phone's time stands still)
  await fits(page, ['#play', '#tray-btn'], id);
  await onScreen(page, '#play, #tray-btn', id);
  const bad = await page.evaluate(() => {
    const st = document.getElementById('stage').getBoundingClientRect(), own = [...document.querySelectorAll('#stage .w-prize:not(.w-guest)')].map((e) => [e.dataset.prize, e.getBoundingClientRect()]);
    const now = own.filter(([, b]) => b.left + b.width / 2 > st.left && b.left + b.width / 2 < st.right);
    return { shown: now.length, all: own.length, bad: now.filter(([, b]) => b.width < 56 || b.left < st.left - 6 || b.right > st.right + 6 || b.bottom > st.bottom + 2 || b.top < 0).map(([p, b]) => `${p} ${Math.round(b.width)}px at ${Math.round(b.left)},${Math.round(b.top)}`) };
  });
  assert.deepEqual(bad.bad, [], `${id}: prizes too small or out of the stage`);
  const hidden = await page.evaluate(() => [...document.querySelectorAll('#stage button:not(.w-guest)')].filter((b) => { const r = b.getBoundingClientRect(), hit = r.width && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return hit && hit.closest('.w-guest'); }).map((b) => b.dataset.prize || b.className || b.id));
  assert.deepEqual(hidden, [], `${id}: its visitors stand on something she taps (def.spots)`);
  assert.ok(bad.shown === bad.all || await page.locator('.yard-nav, #stage [data-turns]').isVisible(), `${id}: ${bad.all - bad.shown} prizes out of sight and no arrows`); // data-turns: she turns the place itself with her finger
}
// From a game with a parcel: straight into its corner, where it falls and she pops it
async function atTheDoor(page, id) {
  await page.waitForURL(new RegExp(`#${id}$`));
  await page.locator('.landed .a-parcel').click();
  await page.locator('.arrival.popped').waitFor();
}
test('island: a round won, the parcel saved and waiting, popped, the golden prize goes visiting and comes home', { width: 360, height: 640 }, async (page) => {
  await page.goto(`${URL_}${FIX}&levels=0&play=fixture`);
  await page.locator('#fake .w-for .w-l0').waitFor();                  // "you play for this": a shadow
  await page.locator('#fake [data-n="3"]').click();
  assert.deepEqual(await page.evaluate(() => JSON.parse(document.getElementById('fake').dataset.got)), { prize: 'pom1', level: 3, from: 0, fresh: true });
  await page.locator('#fake .w-gift').click();
  await page.locator('.arrival').waitFor();                             // straight into its corner
  assert.match(page.url(), /#fixture$/);
  await page.goto(`${URL_}${FIX}&keep=1`);                              // she leaves without opening it: the next time it comes to meet her
  await page.locator('.w-plate[data-corner=fixture]:has(.w-got)').click();
  await page.locator('.arrival.popped').waitFor();
  await page.locator('#arrival').click();                              // a tap skips the show, another one its last line
  await page.locator('.arrival.named.gold').waitFor({ timeout: 4000 });
  assert.equal(await page.evaluate(() => Mellis.world.things.due()), 1, 'every round brings a thing too');
  await page.locator('.a-thing').nth(1).click();                       // one of the two, and it goes on by itself
  await page.locator('#arrival').waitFor({ state: 'hidden', timeout: 4000 });
  assert.deepEqual(await page.evaluate(() => [Mellis.world.things.due(), Mellis.world.things.bag().map((t) => t.id).join()]), [0, 'lamp']);
  assert.ok(await page.locator('#trip .thing').isVisible(), '✋ takes it to the land now');
  assert.equal((await page.locator('#tray-n').innerText()).trim(), '1/12');
  assert.deepEqual(await page.evaluate(() => Mellis.world.parcels('fixture')), [], 'opened once');
  await onScreen(page, '#play', 'the corner: play');
  await page.locator('#stage [data-prize=pom1].w-lv3').click();        // golden: beside 🎒, over nothing, it can go visiting
  await page.locator('#trip').waitFor();
  await fits(page, ['#tray-btn', '#trip', '#play'], 'the corner: a trip');
  await onScreen(page, '#tray-btn, #trip, #play', 'the corner: a trip');
  await page.locator('#trip').click();
  await page.locator('.dest[data-to=fixture36]').click();
  await page.waitForURL(/#fixture36$/);
  await page.locator('.w-guest[data-prize=pom1]').waitFor();
  await page.waitForTimeout(1000);                                     // it lands from the sky
  await page.locator('.w-guest').click();                              // a tap: they do something together, and she can go home
  await page.locator('#trip').click();
  await page.locator('.w-guest').waitFor({ state: 'detached' });
  assert.match(await page.locator('#play').innerText(), /A fer-ne un!/, 'a corner with its own words');
  await page.locator('#stage [data-prize=pom3]').click();              // she chooses the next one
  assert.match(await page.locator('.pc-line').innerText(), /Feis un pompon/);
  await page.locator('#pc-want').click();
  assert.equal(await page.evaluate(() => Mellis.world.target('fixture36').id), 'pom3');
  await page.locator('#back').click();                                  // out of the door, and she is where she was
  await page.locator('.w-plate[data-corner=fixture36]').waitFor();
  assert.ok(await page.locator('#corner').isHidden() || await page.locator('#corner').waitFor({ state: 'hidden' }).then(() => true));
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.world')), null, 'the test corners never touch real prizes');
});
test('island: the first minute with no land painted: a finger to the place and to the house, and straight into its game; the first corner', { width: 360, height: 640, first: true }, async (page) => {
  await hub(page);
  assert.ok(await page.locator('#world-finger').isVisible() && await page.locator('#world-last').isHidden(), 'a finger on ▶, and no prize yet');
  await page.goto(`${URL_}world/index.html?land=double`);
  const starts = (world) => page.evaluate((w) => { const was = localStorage.getItem('mellis.world'); localStorage.setItem('mellis.world', JSON.stringify(w)); const go = Mellis.world.play('memory').endsWith('?go=1'); if (was === null) localStorage.removeItem('mellis.world'); else localStorage.setItem('mellis.world', was); return go; }, world);
  assert.deepEqual([await starts({}), await starts({ c: { memory: { p: { frog: 1 } } } })], [true, false], 'the first round is for who has no prize of the game, also with the whole island open');
  const click = async (sel) => { await page.locator(`${sel}:has(.w-finger)`).waitFor(); assert.equal(await page.locator('.view:not([hidden]) .w-finger:visible').count(), 1, 'one finger'); await page.locator(`${sel}:has(.w-finger)`).click(); };
  await click('.w-sign');
  await click('.w-plate');
  await page.waitForURL(/games\/memory\/index\.html\?go=1$/);
  await page.goto(`${URL_}${FIX}&levels=0#fixture`);
  await page.locator('#play:has(.w-finger)').waitFor();
  await onScreen(page, '#play', 'the first corner');
  // the corner's own sky, and a tap that is the corner's own: no trip is offered
  await page.goto(`${URL_}${FIX}&levels=3&at=2026-12-24T12:00#fixture`);
  const prize = page.locator('#stage [data-prize=pom1].w-lv3');
  await prize.waitFor();
  assert.equal(await page.evaluate(() => { const a = Mellis.island.room.api, was = document.body.dataset.tone; a.sky('#101030'); const night = document.body.dataset.tone; a.sky(); return [was, night, document.body.dataset.tone].join(); }), 'light,dark,light');
  await prize.evaluate((el) => el.addEventListener('click', (e) => Mellis.island.room.api.used(e), { once: true }));
  await prize.click();
  assert.ok(await page.locator('#trip').isHidden(), 'no trip for a tap of the corner');
});
test('island: the cuckoos of the last album and the crafts on the board are already there: one moment, once', { width: 360, height: 640 }, async (page) => {
  // and a game that joined later says it in games.js alone (before): the hub knows with no corner file
  await page.goto(`${URL_}families/index.html`);
  await page.evaluate(() => localStorage.setItem('mellis.memory.calendar', JSON.stringify({ '0-0': 1, '2-0': 1, '2-1': 1, '11-2': 2 })));
  const ids = ['classic', 'king', 'pizza', 'pirate', 'cool', 'party', 'frog', 'sneezy', 'baby', 'diver', 'rainbow', 'detective', 'fancy', 'opera', 'rock', 'wizard', 'vampire', 'sleepy', 'space', 'ghost', 'painter', 'dragon', 'robot', 'chef'];
  await page.evaluate((l) => { localStorage.removeItem('mellis.world'); localStorage.setItem('mellis.clock.album', JSON.stringify(Object.fromEntries(l.map((x, i) => [x, i % 5 ? 1 : 2])))); localStorage.setItem('mellis.crafts.board', JSON.stringify([{ id: 'new', craft: 'snow', date: '2026-12-20', photo: null, lv: 3 }, { id: 'old', craft: 'mummy', date: '2026-10-31', photo: 'data:x' }])); }, ids);
  await hub(page);
  assert.ok(await page.locator('#world-new').isVisible(), 'the hub says there is something new');
  assert.deepEqual(await page.evaluate(() => Mellis.world.state().c.calendar.p), { dimoni: 1, milotxa: 2, estrella: 3 });
  assert.deepEqual(await page.evaluate(() => Mellis.world.read('clock')), { have: 24, total: 24, gold: 5 });
  await page.goto(`${URL_}world/index.html?land=double`);
  await page.locator('.c-here .h-all > span').nth(25).waitFor();
  await page.evaluate(() => { const el = document.querySelector('.c-here'); if (el) el.click(); });                               // a tap: everybody at once
  await fits(page, ['.c-here .m-word', '.h-all', '.h-all > span'], 'who is already here');
  await onScreen(page, '.c-here .m-word, .h-all > span', 'who is already here');
  assert.deepEqual(await page.evaluate(() => { const s = Mellis.world.state(); return [Object.values(s.c.clock.p).filter((l) => l === 3).length, s.c.clock.w.length, Mellis.world.already().length]; }), [5, 0, 0]);
  assert.deepEqual(await page.evaluate(() => [Mellis.world.state().c.crafts.p, Mellis.store.get('mellis.crafts.board').map((p) => p.id + p.craft + p.prize + p.photo)]), [{ boat: 1, frog: 3 }, ['newsnowfrognull', 'oldmummyboatdata:x']], 'the oldest first, each pin remembers its own');
  await page.evaluate(() => { const el = document.querySelector('.c-here'); if (el) el.click(); });
  await page.locator('.c-here').waitFor({ state: 'detached' });
  await page.locator('.w-sign[data-place=maths] .w-finger').waitFor();   // and where they live
  await page.reload();
  await page.locator('.w-sign[data-place=maths]').click();
  await page.locator('.w-plate[data-corner=clock] [data-walk]').first().waitFor();   // some of them are seen outside
  assert.equal(await page.locator('.c-here').count(), 0, 'only once');
});
test('island: the sixth prize makes the corner grow, a visitor and its hosts play together, everybody goes back to their place', { width: 360, height: 640 }, async (page) => {
  const tap = (sel) => page.evaluate((q) => { const el = document.querySelector(q); if (el) el.click(); }, sel); // these screens also go on by themselves
  await page.goto(`${URL_}${FIX}&levels=11111&gift=1&guests=1#fixture`);
  await page.locator('.landed .a-parcel').click();
  await page.locator('.arrival.popped').waitFor();
  await tap('#arrival');
  await page.locator('.arrival.named').waitFor();
  await tap('.a-thing');
  await page.locator('.c-moment .m-word:not([hidden])').waitFor({ timeout: 9000 });
  await tap('.c-moment');
  await page.locator('.c-moment').waitFor({ state: 'detached' });
  await page.waitForFunction(() => !Mellis.island.room.busy);
  await page.locator('.w-guest').click();
  await page.waitForFunction(() => document.querySelectorAll('#stage .w-out').length === 4); // three hosts and the guest
  await page.waitForFunction(() => !document.querySelector('#stage .w-out') && !Mellis.island.room.together, null, { timeout: 15000 });
  assert.equal(await page.evaluate(() => Mellis.world.last().id), 'pom6', 'the last one to arrive waves from the hub\'s door');
  await page.locator('#back').click();                                  // back on the land, her prizes have built a wonder: one each time she comes
  await page.waitForFunction(() => Mellis.world.state().o);
  assert.deepEqual(await page.evaluate(() => Mellis.world.state().o), ['lighthouse']);
});
// Any game of the catalogue, joined: the hub's door, the old address of the trophy room, a prize on the families' share card.
test('island: a joined game on the hub and on the families page, and an old link to the trophy room', { width: 360, height: 640 }, async (page) => {
  await page.route('**/games.js', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: `${await res.text()}\nMELLIS_GAMES.find((g) => g.id === 'clock').corner = 12;` }); });
  await page.route('**/world/corners/clock.js', (r) => r.fulfill({ contentType: 'text/javascript', body: `Mellis.world.add({ id: 'clock', name: { ca: 'Racó', es: 'Rincón', en: 'Corner' },
    prizes: Array.from({ length: 12 }, (_, i) => ({ id: 't' + i, name: { ca: 'Tic ' + i, es: 'Tic ' + i, en: 'Tick ' + i }, draw: () => '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#7bdff2"/></svg>' })) });` }));
  await hub(page);
  await page.evaluate(() => localStorage.setItem('mellis.world', JSON.stringify({ c: { clock: { p: { t0: 3, t1: 1 }, w: [{ p: 't1', l: 1, f: 0 }] } } })));
  await page.reload();
  await page.locator('#world-gift').waitFor();
  await page.evaluate(() => Mellis.world.opened('clock', 't1'));
  await page.reload();
  await page.locator('#world-last .w-l1').waitFor();                   // the last prize she opened waves from the door
  await page.goto(`${URL_}trophies/index.html`);
  await page.waitForURL(/world\/index\.html$/);
  await page.goto(`${URL_}families/index.html`);
  await page.locator('#trophy-pick option[value="clock/t0"]').waitFor({ state: 'attached' });
  const card = await page.evaluate(async () => { const c = await Kit.share.card(Mellis.trophyCard('clock/t0', 'Júlia')); return { text: c.text, size: c.blob.size }; });
  assert.ok(/Júlia/.test(card.text) && /Tic 0 ⭐⭐⭐/.test(card.text) && card.size > 5000, card.text);
});
test('island: a thing out of her bag stands where she puts it, moves, turns round and goes back to the bag', { width: 360, height: 640 }, async (page) => {
  await page.goto(`${URL_}${FIX}&things=duck&due=1#maths`);        // she left a parcel without choosing: the two are in her bag
  const saved = () => page.evaluate(() => Mellis.world.things.all().filter((t) => t.id === 'lamp').concat(Mellis.world.things.all().filter((t) => t.id !== 'lamp')).map((t) => [t.id, !!t.at, t.flip]));
  assert.deepEqual(await page.evaluate(() => WorldThings.list.filter((t) => !/<svg[^]*<(path|circle|text|g|rect|ellipse)/.test(WorldThings.svg(t.id))).map((t) => t.id)), [], 'every thing has a drawing');
  await onScreen(page, '#all, #bag', 'the land: its two buttons');
  assert.equal(await page.locator('#bag .n').innerText(), '2');
  await page.locator('#bag').click();
  await page.locator('[data-pick="lamp"]').click();
  assert.equal(await page.locator('.bag-two').count(), 0, 'one round, one thing');
  await page.locator('[data-take]').first().click();                    // the newest first
  await page.locator('[data-held]').waitFor();
  assert.deepEqual(await saved(), [['lamp', true, false], ['duck', false, false]], 'saved before she does anything');
  assert.ok(await page.locator('#all, #bag').first().isHidden(), 'only 🎒 and ✅');
  const first = await page.evaluate(() => Mellis.world.things.placed()[0].at.join());
  await onScreen(page, '[data-hand]', 'a thing in her hand');
  await page.locator('[data-spot="2"]').click();
  await page.locator('[data-held]').click();
  assert.notEqual(await page.evaluate(() => Mellis.world.things.placed()[0].at.join()), first);
  assert.deepEqual((await saved())[0], ['lamp', true, true]);
  await page.locator('[data-hand="stay"]').click();
  await page.locator('[data-thing]').click();                           // it answers, and ✋ moves it
  await page.locator('[data-hand="lift"]').click();
  await page.locator('[data-hand="bag"]').click();
  await page.locator('#all').waitFor();
  assert.deepEqual((await saved())[0], ['lamp', false, false]);
});
// Nothing won yet: one hand and one house. Then somebody at the cove with a wish, and the dragon with a scale for each game
// The island's time three times as quick: the trips and the walks are the same, only shorter
const quick = (page) => { page.setDefaultTimeout(60000); return page.addInitScript(() => { window.landPace = 3; }); };   // and patience: with no graphics card each picture takes long
// The middle of a sign, once the land has arrived where it was going (a trip starts so slowly that it looks still) and the sign has not moved in twelve pictures
const stillAt = (page, sel, text = '') => page.waitForFunction(([s, t]) => {
  const all = [...document.querySelectorAll(s)].filter((x) => !t || x.innerText.replace(/\s+/g, ' ') === t), r = all[0] && all[0].getBoundingClientRect(), now = r && [r.x + r.width / 2, r.y + r.height / 2], was = window.was, T = Mellis.island.land.test;
  if (!now || !was || T.going || Math.hypot(now[0] - was[0], now[1] - was[1]) > 0.3) window.was = now && [...now, 0]; else if (++was[2] >= 12) { window.was = null; return now; }
  return false;
}, [sel, text], { polling: 'raf' }).then((h) => h.jsonValue());
test('island: the first visit: three houses among the clouds, one tap into a game and back before its house; the first prize, and the clouds go; the list opens all the rest', { width: 360, height: 640, first: true }, async (page) => {
  await quick(page);
  const homes = () => page.evaluate(() => [...Mellis.island.land.test.homes.keys()].sort()), three = ['cheetah', 'memory', 'potions'], ready = () => page.waitForFunction(() => window.Mellis && Mellis.island && Mellis.island.land && !Mellis.island.land.test.going);
  await hub(page);
  assert.deepEqual([await page.locator('.wd-pin').count(), await page.locator('#news-all, #news-banner').filter({ visible: true }).count()], [3, 0], 'three houses on the door, and no news for who is new');
  await page.locator('#world-door').click(); await page.waitForURL(/world\//); await ready();
  await page.locator('.i-note.on').waitFor();
  assert.deepEqual(await homes(), three);
  // the three of them whole and in sight, with nothing over them, and one hand
  assert.deepEqual(await page.evaluate(() => { const T = Mellis.island.land.test, r = document.getElementById('land').getBoundingClientRect(), n = document.querySelector('.i-note').getBoundingClientRect(); return [...T.homes.values()].filter((t) => { const [x, y, w, h] = T.seenAt(t); return x - w / 2 < 0 || x + w / 2 > r.width || y - h / 2 < 60 || r.y + y + h / 2 > n.top; }).map((t) => t.corner); }), [], 'whole');
  const hand = await stillAt(page, '.i-do.on'); assert.equal(await page.locator('.i-do.on').count(), 1);
  // all of that house is its door, whoever is behind it or before it: a child with a kite behind the tree took the tap under the hand
  assert.deepEqual(await page.evaluate(([x, y]) => {
    const T = Mellis.island.land.test, home = [...T.homes.values()].find((t) => t.corner === T.hint()), folk = T.live.filter((t) => t.folk && !t.hidden).slice(0, 2), r = document.getElementById('land').getBoundingClientRect();
    folk.forEach((t, i) => { t.x = home.x; t.z = home.z + (i ? 1.5 : -1.5); t.y = home.y; });
    const out = []; for (const dx of [-14, 0, 14]) for (const dy of [-34, -17, 0]) out.push((T.under(x - r.x + dx, y - r.y + dy) || {}).corner);
    return [folk.length, [...new Set(out)], home.corner];
  }, hand), [2, ['memory'], 'memory'], 'nobody takes the tap from the house the hand is on');
  await page.touchscreen.tap(...hand); await page.waitForURL(/games\/memory\/index\.html\?go=1$/);
  await page.locator('a.home').first().click(); await page.waitForURL(/world\/index\.html#pla$/); await ready();
  assert.deepEqual([await homes(), await page.locator('#corner').isHidden()], [three, true], 'she left it: back on the land, and nothing has changed');
  // the first prize: only the prize in its parcel, and the one big button of her corner is the way to the clouds
  await page.evaluate(async () => { await Mellis.world.load('memory'); Mellis.world.win('memory', 3); });
  await page.goto(`${URL_}families/index.html`); await page.goto(`${URL_}world/index.html#memory`);
  await page.locator('.landed .a-parcel').click(); await page.locator('.arrival.popped').waitFor();
  assert.equal(await page.locator('.a-thing').count(), 0, 'nothing to choose yet');
  for (let i = 0; i < 40 && await page.locator('#arrival').isVisible(); i++) { await page.evaluate(() => document.getElementById('arrival').click()); await page.waitForTimeout(250); }
  await page.locator('#play.clouds:has(.w-finger)').waitFor(); await fits(page, ['#play em', '#tray-btn'], 'the way to the clouds'); await onScreen(page, '#play', 'the way to the clouds');
  await page.evaluate(async () => { await Mellis.world.load('potions'); Mellis.world.opened('potions', Mellis.world.win('potions', 3).prize); });   // and a second round: both steps, one after the other
  await page.locator('#play').click();
  await page.waitForFunction(() => Mellis.world.state().u.s === 2, null, { timeout: 60000 }); await ready();
  assert.deepEqual(await page.evaluate(() => [Mellis.world.things.due(), ...['bag', 'snap'].map((id) => { const e = document.getElementById(id); return !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; }), document.querySelectorAll('.i-plate.on').length]), [0, false, false, 0], 'only games, prizes and clouds');
  const seen = await page.evaluate(() => [[...Mellis.island.land.test.homes.values()].map((t) => t.region), MELLIS_GAMES.concat(MELLIS_LEARN).filter((g) => ['maths', 'language'].includes(g.shelf)).length]);
  assert.deepEqual([[...new Set(seen[0])].sort(), seen[0].length], [['pla', 'serra'], seen[1]], 'two regions, whole');
  // the list: what is open, and a button for the rest
  await page.locator('#all').click(); await page.locator('.g-more').scrollIntoViewIfNeeded(); await fits(page, ['.g', '.g-sky p', '.g-more'], 'the list under the clouds');
  assert.equal(await page.evaluate(() => new Set([...document.querySelectorAll('.g-play')].map((a) => a.pathname)).size), seen[1]);
  await page.locator('.g-more').click(); await page.waitForFunction((n) => document.querySelectorAll('.g-play').length >= n, 21);
  assert.deepEqual([await page.locator('.g-more').count(), await page.evaluate(() => Mellis.world.whole())], [0, true]);
  await page.locator('.list .x').click(); await page.waitForFunction(() => Mellis.island.land.test.homes.size === 21 && !Mellis.island.land.test.shown().some((t) => t.puff));
  // by the link of a game: she is as new, and she finds that game again, with its own house
  await page.goto(`${URL_}families/index.html`); await page.evaluate(() => { localStorage.clear(); localStorage.setItem('mellis.muted', '1'); });
  await page.goto(`${URL_}games/shop/index.html`); await page.locator('a.home').first().click(); await page.waitForURL(/world\/index\.html(#(?!shop$)|$)/); await ready();
  assert.deepEqual([await homes(), await page.locator('#corner').isHidden()], [[...three, 'shop'], true], 'before its house, as from any first round');
  await page.evaluate(async () => { await Mellis.world.load('shop'); Mellis.world.win('shop', 2); });
  await hub(page); assert.deepEqual([await page.locator('.wd-pin').count(), await page.locator('#news-banner').isVisible()], [4, false], 'four houses, and nothing from before her first day is new');
});
test('island: on the painted land, a visitor is helped with a tap and is not lost; the dragon has a scale for each game', { width: 360, height: 640 }, async (page) => {
  await quick(page);
  const still = (sel) => stillAt(page, sel);
  await page.goto(`${URL_}families/index.html`);
  await page.evaluate(() => { const c = {}; for (const [id, n] of [['clock', 3], ['shop', 4], ['monsters', 3], ['crafts', 1]]) c[id] = n; localStorage.setItem('test.c', JSON.stringify(c)); });
  await page.goto(`${URL_}world/index.html#clock`);
  await page.evaluate(async () => { const c = {}; for (const [id, n] of Object.entries(JSON.parse(localStorage.getItem('test.c')))) { const d = await Mellis.world.load(id); c[id] = { p: Object.fromEntries(d.prizes.slice(0, n).map((x) => [x.id, 1])) }; } localStorage.setItem('mellis.world', JSON.stringify({ c, o: ['lighthouse', 'train'] })); });
  await page.goto(`${URL_}world/index.html?2`);
  // who has prizes already is told once what the island is for, and her finger ends it; from high up every house shows the drawing of its game, with no sign over it
  await page.locator('.i-note.on').waitFor();
  assert.deepEqual(await page.evaluate(() => Mellis.world.state().y), { circle: 1 });
  await page.waitForFunction(() => Mellis.island.land.test.at[2] > 100);
  await page.touchscreen.tap(20, 560);
  await page.waitForFunction(() => !document.querySelector('.i-note') && Mellis.island.land.test.doors().length === 21);
  await page.waitForFunction(() => { const r = document.getElementById('land').getBoundingClientRect(), signs = [...document.querySelectorAll('.i-hud .on')].flatMap((e) => [...e.children]).map((e) => e.getBoundingClientRect()); return Mellis.island.land.test.doors().filter(([, x, y]) => signs.some((s) => r.x + x > s.left && r.x + x < s.right && r.y + y > s.top && r.y + y < s.bottom)).length === 0; });   // every game can be seen, no sign over it
  await page.locator('#all').click();                                    // the list: each game, and ▶️ straight into it
  const plays = await page.evaluate(() => [...document.querySelectorAll('.g-play')].map((a) => [new URL(a.href).pathname.replace(/index\.html$/, ''), a.getBoundingClientRect().width >= 44]));
  assert.deepEqual([...new Set(plays.map(([p]) => p))].sort(), await page.evaluate(() => [...MELLIS_GAMES, ...MELLIS_LEARN].filter((g) => g.plot).map((g) => new URL('../' + g.path, location.href).pathname.replace(/index\.html$/, '')).sort()));
  assert.ok(plays.every(([, big]) => big));
  await page.goto(`${URL_}world/index.html?3`);
  await page.waitForFunction(() => window.Mellis && Mellis.island && Mellis.island.land.test.doors().length === 21);
  assert.equal(await page.locator('.i-note').count(), 0, 'told once');
  assert.equal(await page.locator('.i-found.on').count(), 0, 'from high up only the games call');
  await page.touchscreen.tap(...await stillAt(page, '.i-hud .on b', await page.evaluate(() => Mellis.t(Mellis.island.land.regions.find((r) => r.id === 'cala').name))));   // down to the coves: there it waits
  assert.equal(await page.locator('.i-found.guest em').count(), 1, 'its sign says what it asks for');
  await page.touchscreen.tap(...await still('.i-found.guest.on'));
  await page.waitForFunction(() => { const m = Mellis.island.land.test.mine.visit; return m && m.wish && m.friends.length > 1 && Mellis.island.land.test.toy === 'visit'; });
  await page.waitForFunction(() => { const { W, mine: { visit: m }, at } = Mellis.island.land.test, was = window.wasAt, now = at.join(); window.wasAt = now; return W.now > Math.max(...m.friends.map((f) => f.in)) + 1500 && was && was.split(',').every((x, i) => Math.abs(x - at[i]) < 0.02); }, null, { polling: 200 });   // they have come, and the land is still
  const sizes = await page.evaluate(() => { const T = Mellis.island.land.test, m = T.mine.visit, d = Toys.get('visit'); return m.friends.map((f, i) => { const [x, z] = d.spot(m, i), s = T.W.screen(x, T.W.ground(x, z), z); return [Math.round(s.x), Math.round(4 * s.s)]; }); });
  assert.ok(sizes.every(([x, w]) => x > 40 && x < 320 && w >= 84) && sizes.every(([x], i) => !i || x - sizes[i - 1][0] >= 70), `big and apart: ${JSON.stringify(sizes)}`);
  const friend = (can) => page.evaluate((can) => { const T = Mellis.island.land.test, m = T.mine.visit, i = m.friends.findIndex((f) => f.can === can), [x, z] = Toys.get('visit').spot(m, i), s = T.W.screen(x, T.W.ground(x, z) + 2, z), r = document.getElementById('land').getBoundingClientRect(); return [r.x + s.x, r.y + s.y]; }, can);
  const guest = () => page.evaluate(() => [Mellis.world.state().g, Mellis.island.land.test.mine.visit.day.done]);
  await page.touchscreen.tap(...await friend(false)); await page.waitForTimeout(300);
  assert.deepEqual(await guest(), [undefined, false], 'another one does its trick, and nothing is lost');
  await page.touchscreen.tap(...await friend(true)); await page.waitForTimeout(300);
  const [saved, done] = await guest(); assert.ok(saved.n === 1 && /^\d{4}-\d\d-\d\d$/.test(saved.d) && done, 'saved before anything moves');
  await page.waitForFunction(() => Mellis.island.land.test.mine.visit.won.over);
  await page.locator('#back').click();
  await page.waitForFunction(() => !Mellis.island.land.test.toy && !document.querySelector('.i-found.guest'));

  const scales = await page.evaluate(() => Mellis.island.land.test.shown().filter((t) => t.part === 'scale').map((t) => [t.q.id, t.q.k]));
  assert.deepEqual([scales.length, Object.fromEntries(scales.filter((q) => q[1]))], [await page.evaluate(() => [...MELLIS_GAMES, ...MELLIS_LEARN].filter((g) => g.plot).length), { clock: 2, shop: 2, monsters: 2, crafts: 1 }]);
  // awake (the day all of them are whole): it takes off with her finger, greets the houses it goes over, and what she had is as it was
  await page.evaluate(() => { const M = Mellis.world, was = M.wonders; M.wonders = (l) => was(l).map((w) => (w.team ? { ...w, open: true, scales: w.scales.map((q) => ({ ...q, k: 2 })) } : w)); return Mellis.island.land.change(); });
  assert.ok(await page.evaluate(() => Mellis.island.land.test.play('drac')));
  const met = await page.evaluate(async () => { const T = Mellis.island.land.test, m = T.mine.drac, r = document.getElementById('land'), end = performance.now() + 50000, h = T.homes.get('monsters'); while (!m.met.size && performance.now() < end) { const s = T.W.screen(h.x, h.y + 3, h.z); m.finger = [Math.max(20, Math.min(r.clientWidth - 20, s.x)), Math.max(80, Math.min(r.clientHeight - 60, s.y))]; await new Promise((ok) => setTimeout(ok, 60)); } m.finger = null; return [m.met.size > 0, m.y > 6, Object.keys(m.crew).length > 0]; });
  assert.deepEqual(met, [true, true, true]);
  await page.locator('#back').click();
  assert.deepEqual(await page.evaluate(() => [Mellis.world.state().g.n, Object.keys(Mellis.world.state().c.clock.p).length]), [1, 3]);
});
test('island: on the painted land, a card that breaks when it copies (Pixel 10) is never asked to; a canvas taken away comes back, and if the browser gives no more she gets the list of games, never the clouds for ever', { width: 360, height: 640 }, async (page) => {
  await quick(page);
  await page.addInitScript(() => {
    const C = HTMLCanvasElement.prototype, G = WebGL2RenderingContext.prototype, get = C.getContext, ask = G.getParameter; window.copies = 0;
    C.getContext = function (kind, ...a) { return kind === 'webgl2' && sessionStorage.getItem('test.blocked') ? null : get.call(this, kind, ...a); };
    G.getParameter = function (k) { return k === 0x9246 ? 'ANGLE (Imagination Technologies, PowerVR D-Series DXT-48-1536, OpenGL ES 3.2)' : ask.call(this, k); };
    for (const f of ['copyTexSubImage2D', 'copyTexSubImage3D']) { const was = G[f]; G[f] = function (...a) { window.copies++; return was.apply(this, a); }; }
  });
  await page.goto(`${URL_}world/index.html?paint=1`);
  const up = () => page.waitForFunction(() => { const t = Mellis.island && Mellis.island.land.test; return t && document.querySelector('.isle.ready') && !t.paint().gl.isContextLost(); });
  const fall = () => page.evaluate(() => { window.before = 1; Mellis.island.land.test.paint().gl.getExtension('WEBGL_lose_context').loseContext(); });
  await up();
  assert.deepEqual(await page.evaluate(() => { const t = Mellis.island.land.test, gl = t.paint().gl; return [t.dots.care, window.copies, gl.getError(), !!t.paint().art.casa]; }), [true, 0, 0, true], 'every drawing went up without one copy');
  await fall();
  await page.waitForFunction(() => !document.querySelector('.isle.ready')); await up();
  assert.deepEqual(await page.evaluate(() => [window.before, Mellis.island.land.test.dots.fallen, window.copies, Mellis.island.land.test.paint().gl.getError()]), [1, 1, 0, 0], 'the same visit goes on, on a new canvas');
  await page.evaluate(() => sessionStorage.setItem('test.blocked', '1'));
  await fall();
  await page.waitForFunction(() => !window.before && document.querySelectorAll('#island a[href*="games/"], #tray a[href*="games/"]').length > 10);
  assert.equal(await page.locator('.i-veil:visible').count(), 0, 'no clouds before the list');
});
test('island: on the painted land, the balloon brings the parcel and she opens it; the four corners open in two taps and close at their door, with what was saved before', { width: 360, height: 640 }, async (page) => {
  await quick(page);
  // What 1.59 left on a phone: no format number, no wonders
  const saved = { c: { clock: { p: { classic: 3, king: 1 }, t: 'king' }, cheetah: { p: { whale: 1, mill: 2 }, w: [{ p: 'mill', l: 2, f: 0 }] }, monsters: { p: { bell: 2 } }, crafts: { p: { boat: 2 } } }, l: { c: 'clock', p: 'king' }, o: ['lighthouse', 'train'] };
  await page.addInitScript((d) => { if (!localStorage.getItem('mellis.world')) localStorage.setItem('mellis.world', JSON.stringify(d)); }, saved);
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));   // the quiet loading has its own test
  await page.goto(`${URL_}world/index.html`);
  const tap = async (text, sel = '.i-hud .on b') => page.touchscreen.tap(...await stillAt(page, sel, text));
  const back = () => page.locator('#back').innerText();
  await page.waitForFunction(() => window.Mellis && Mellis.island && Mellis.island.brought.has('cheetah'));
  await page.evaluate(() => Mellis.world.once('circle'));               // how it goes, told once, flies over the land by itself: it has its own test
  // All the houses from the first picture; the files of the corners that are far away have not come
  assert.deepEqual(await page.evaluate(() => [[...Mellis.island.land.test.homes.values()].every((t) => t.svg), !!Mellis.world.def('crafts')]), [true, false]);
  await tap('', '.i-parcel.on:not(.air)');                               // down at the door, one tap
  await page.locator('.arrival.popped').waitFor();
  await page.locator('.named .a-thing').first().click();                // once the prize has said its name, they stand beside it
  await page.waitForFunction(() => !Mellis.world.waiting().length && document.getElementById('arrival').hidden);
  await page.locator('#back').click();
  await page.waitForFunction(() => document.getElementById('corner').hidden);
  await page.locator('#back').click();
  for (const id of ['clock', 'cheetah', 'monsters', 'crafts']) {
    await page.waitForFunction(() => Mellis.island.land.where.whole && !location.hash);
    assert.equal((await back()).trim(), '🏠', 'from the whole island, back to the games');
    const [shelf, place, name] = await page.evaluate((x) => { const g = MELLIS_GAMES.concat(MELLIS_LEARN).find((y) => y.id === x), r = Mellis.island.land.regions.find((y) => y.shelf === g.shelf); return [r.id, Mellis.t(r.name), Mellis.t(g.name)]; }, id);
    await tap(place);
    // every house of the region says who it is, with its name or (no room) the game's own drawing, and no plate lies on another one
    await page.waitForFunction((n) => { const on = [...document.querySelectorAll('.i-plate.on')], k = on.map((e) => e.style.transform).join(); const still = window.plates === k; window.plates = k; return still && on.some((e) => e.querySelector('b').textContent === n); }, name, { polling: 300 });
    await page.waitForFunction((x) => Mellis.world.def(x), id);                    // …and they come when she flies to their region
    const plates = await page.evaluate((r) => ({ homes: [...Mellis.island.land.test.homes.values()].filter((t) => t.region === r).length, on: [...document.querySelectorAll('.i-plate.on')].map((e) => { const b = e.getBoundingClientRect(); return [e.querySelector('b').textContent, b.x, b.y, b.right, b.bottom]; }) }), shelf);
    assert.equal(plates.on.length, plates.homes, `${shelf}: every house has its plate`);
    for (const a of plates.on) for (const b of plates.on) if (a !== b) assert.ok(Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])) * Math.max(0, Math.min(a[4], b[4]) - Math.max(a[2], b[2])) < 0.1 * Math.min((a[3] - a[1]) * (a[4] - a[2]), (b[3] - b[1]) * (b[4] - b[2])), `${a[0]} lies on ${b[0]}`);
    const mine = plates.on.find((x) => x[0] === name);
    await page.touchscreen.tap(mine[1] + 30, (mine[2] + mine[4]) / 2);   // on its name: ▶️, at the other end, has its own test
    await page.waitForFunction((x) => location.hash === `#${x}`, id, { timeout: 8000 }).catch(() => tap(name, '.i-plate.on b')).then(() => page.waitForFunction((x) => location.hash === `#${x}`, id));   // on a very slow computer the plate may have moved meanwhile: once more
    await page.locator('#stage .w-prize, #stage [data-prize]').first().waitFor();
    await page.waitForFunction(() => document.getElementById('island').hidden);   // the land rests under it
    await page.locator('#back').click();
    await page.waitForFunction((r) => location.hash === `#${r}` && document.getElementById('corner').hidden, shelf);
    assert.equal((await back()).trim(), '⬅️', 'one step nearer: ⬅️');
    await page.locator('#back').click();
  }
  const now = await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.world') || '{}'));
  for (const id in saved.c) assert.deepEqual(now.c[id].p, saved.c[id].p, `${id}: her prizes`);
  assert.deepEqual([now.l, now.o, now.c.clock.t, now.c.cheetah.w], [{ c: 'cheetah', p: 'mill' }, saved.o, 'king', []]);
  // Everything answers a finger: one drawing of each answer (Life.VERBS), and none breaks, neither at once nor in the pictures after it
  const broken = await page.evaluate(async () => {
    const T = Mellis.island.land.test, box = Pieces.box, own = { fly: 'gull', rain: 'cloud' }, bad = [];
    for (const verb of Object.keys(Life.VERBS)) {
      const of = (t) => (t.tapAs || (t.prize ? 'prize' : box[t.piece] && box[t.piece].tap) || '').split(':')[0], piece = own[verb] || Object.keys(box).find((id) => (box[id].tap || '').split(':')[0] === verb);
      const t = T.live.find((x) => of(x) === verb) || (piece && T.W.add(piece, 0, 12, { tapAs: box[piece].tap || verb }));
      if (!t) { bad.push(`${verb}: nothing on the land answers like this`); continue; }
      try { T.act(t); } catch (e) { bad.push(`${verb} (${t.piece}): ${e.message}`); }
      await new Promise((ok) => setTimeout(ok, 60));
    }
    await new Promise((ok) => setTimeout(ok, 900));
    return bad;
  });
  assert.deepEqual(broken, []);
  // Each wonder in her hands, each thing out of her bag and touched, and one she takes, turns round and leaves on free ground
  const hers = await page.evaluate(async () => {
    const W = Mellis.world, L = Mellis.island.land, T = L.test, bad = [], nap = (ms) => new Promise((ok) => setTimeout(ok, ms)), saved = (k) => W.things.placed().find((t) => t.key === k);
    WorldWonders.forEach((w) => W.wonder(w.id));
    const keys = WorldThings.list.map((t, i) => { const k = W.things.give(t.id); W.things.put(k, t.on === 'sea' ? [i, 66] : [(i % 7) * 5 - 15, 20 - Math.floor(i / 7) * 5]); return k; });
    L.change();
    await nap(300);
    for (const d of Object.values(Toys.list)) try {
      if (!d.on) { bad.push(`${d.id} is not open`); continue; }
      if (!d.start && !d.down) continue;
      const me = T.mine[d.id]; T.W.toy = d;
      for (const [f, ...a] of [['start'], ['move', 0.05, true], ['down', 100, 300], ['drag', 140, 260], ['move', 0.05, true], ['up', 140, 260, 300, true], ['move', 0.05, true], ['down', 180, 300], ['up', 180, 300, 60, false], ['move', 0.05, true], ['stop'], ['move', 0.05, false]]) if (d[f]) d[f](T.W, me, ...a);
      if (d.hand) d.hand(T.W, me);
    } catch (e) { bad.push(`${d.id}: ${e.message}`); }
    T.W.toy = null;
    // She flies to each one: it is in the middle, no corner's name is over it, and a finger beside it touches it and nobody else
    for (const d of Object.values(Toys.list)) {
      await L.flyTo({ wonder: d.id });
      const wrong = () => {                                                // '' when all is right; the camera follows the ones that move, slower on a busy machine
        const t = [...T.shown(), ...T.live].find((o) => (d.own === 'train' ? o.piece === 'engine' : d.own ? o.piece === d.own : T.mine[d.id].t && T.mine[d.id].t.piece ? o === T.mine[d.id].t : o.wonder === d.id && o.tapAs === 'toy')), a = t && (t.box || t.a);
        if (!a) return `${d.id} is not there`;
        const s = T.screen(t), k = (t.size || 1) * s.s, x = s.x - (a.w * k * 0.86) / 2 - 20, y = s.y - (t.mid ? 0 : (a.h * k) / 2), got = T.under(Math.max(6, x), y);
        if (s.x < innerWidth * 0.25 || s.x > innerWidth * 0.8 || y < 60 || y > innerHeight * 0.75) return `${d.id} is at ${Math.round(s.x)}, ${Math.round(y)}`;
        if (!got || !(got.wonder === d.id || got.piece === d.own || (d.own === 'train' && (got.train || got.car)))) return `beside ${d.id}: ${got && (got.prize || got.piece)}`;
        return T.signs.some((q) => q.on && q.corner) ? `a name over ${d.id}` : '';
      };
      let no = 'x'; for (const end = performance.now() + 90000; no && performance.now() < end;) { await nap(100); no = wrong(); }
      if (no) bad.push(no);
    }
    if (T.hands.all.size !== keys.length) bad.push(`${T.hands.all.size} things stand`);
    for (const t of T.hands.all.values()) { try { T.hands.touch(t); if (t.def.tick) t.def.tick(t, T.W, 0.05); if (t.def.shift) t.def.shift(t, T.W, 0.05); } catch (e) { bad.push(`${t.id}: ${e.message}`); } await nap(30); }
    const k = keys[1], g = T.hands.ground(), before = saved(k).at; await L.hold({ key: k, id: saved(k).id, at: before, flip: false });
    if (!T.hands.held) bad.push('nothing in her hand');
    await L.drop();
    if (T.hands.held || !saved(k) || !g.free(...saved(k).at, 0.5)) bad.push(`left at ${saved(k) && saved(k).at}`);
    await L.hold({ key: k, id: saved(k).id, at: saved(k).at, flip: false }); await L.drop([180, 600]);
    if (saved(k)) bad.push('it did not go back to her bag');
    await nap(700);
    return bad;
  });
  assert.deepEqual(hers, []);
  // 📷 stays while she plays a wonder, and the fireworks that have just gone out are in the picture
  const lit = await page.evaluate(async () => {
    const L = Mellis.island.land, T = L.test, n0 = T.mine.fireworks.n || 0; await T.play('fireworks'); for (let was = -1, n = 0; n < 160 && !(T.W.light.night > 0.5 && T.W.light.night === was && T.mine.fireworks.n > n0 && !Toys.get('fireworks').busy(T.mine.fireworks)); n++) { was = T.W.light.night; await new Promise((ok) => setTimeout(ok, 100)); } /* by day the night falls first, and the harbour's own first rocket has to be over */ const me = T.mine.fireworks, d = Toys.get('fireworks'), t0 = T.W.now, cam = getComputedStyle(document.getElementById('snap')).display !== 'none', others = getComputedStyle(document.getElementById('all')).display;
    me.fire = []; me.last = []; d.burst(T.W, me, d.at[0], 14, 1, 0, d.COLORS[0]); me.last[0].t0 = t0 - 3000; me.fire = [];
    const light = () => { const p = L.picture(), x = p.getContext('2d').getImageData(0, 0, p.width, p.height / 2).data; let n = 0; for (let i = 0; i < x.length; i += 164) n += x[i]; return n; }, up = me.last, on = light(), back = me.fire.length === 0 && me.last[0].t0 === t0 - 3000; me.last = []; const off = light(); me.last = up; const again = light(); T.leave(); return [cam, others, on + again > off * 2.03, back];
  });
  assert.deepEqual(lit, [true, 'none', true, true]);
  // The land gives its picture for a postcard, big and with something on it; and the twins' house opens with one tap on it, and closes at its door
  const seen = await page.evaluate(async () => {
    const L = Mellis.island.land, T = L.test, c = document.querySelector('#land canvas'), was = `${c.width}x${c.height}`, p = L.picture(), d = p.getContext('2d').getImageData(0, 0, p.width, p.height).data, tones = new Set(); for (let i = 0; i < d.length; i += 4004) tones.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`);
    const kept = was === `${c.width}x${c.height}`; await L.flyTo({ corner: 'casa' }); const t = T.shown().find((o) => o.piece === 'casa'), s = T.screen(t); T.tap(s.x, s.y - 2 * s.s);
    return [p.width >= 1000, tones.size > 12, kept];
  });
  assert.deepEqual(seen, [true, true, true]);
  await page.waitForFunction(() => location.hash === '#casa' && window.House && document.querySelector('.h-stage'));
  await page.locator('#back').click();
  await page.waitForFunction(() => document.body.dataset.view === 'island' && document.querySelector('#corner').hidden && ((c, [x, z]) => Math.hypot(x - c.x, z - c.z) < 9)(Mellis.island.land.test.shown().find((t) => t.piece === 'casa') || {}, Mellis.island.land.test.at));
});
test('island: on the painted land, a region is its games: each name at the foot of its house with a ▶️ that starts it, also right after moving; the neighbours go pale, one house calls and one prize waits at each door', { width: 360, height: 640 }, async (page) => {
  await quick(page);
  await page.goto(`${URL_}world/index.html`);
  await page.evaluate(async () => { const c = {}; for (const [id, n] of [['crafts', 5], ['cards', 2], ['clock', 3], ['pop-pam-pum', 2]]) { const d = await Mellis.world.load(id); c[id] = { p: Object.fromEntries(d.prizes.slice(0, n).map((x) => [x.id, 1])) }; } localStorage.setItem('mellis.world', JSON.stringify({ c, o: ['lighthouse', 'train'], y: { circle: 1 } })); });
  await page.goto(`${URL_}world/index.html?2`);
  await page.waitForFunction(() => window.Mellis && Mellis.island && Mellis.island.land && Mellis.island.land.test.doors().length === 21);
  await page.evaluate(() => Mellis.island.land.flyTo({ region: 'poble' }));
  await stillAt(page, '.i-plate.on');
  const look = () => page.evaluate(async () => {
    while ([...Mellis.island.land.test.homes.values()].some((t) => t.region === 'poble' && !t.a)) await new Promise(requestAnimationFrame);   // on a slow machine a house may still be on its way
    const T = Mellis.island.land.test, R = document.getElementById('land').getBoundingClientRect(), box = (e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.right, b.bottom]; };
    const mine = [...T.homes.values()].filter((t) => t.region === 'poble');
    return { here: T.W.here, homes: mine.length, doors: T.doors().map((d) => T.homes.get(d[0]).region), plates: [...document.querySelectorAll('.i-plate.on')].map((e) => ({ name: e.querySelector('b').textContent, all: box(e), go: box(e.querySelector('em')) })),
      houses: mine.map((t) => { const s = T.W.screen(t.x, t.y + t.a.h * T.W.scale(t) * 0.5, t.z); return [t.corner, R.x + s.x, R.y + s.y]; }),
      calls: [...document.querySelectorAll('.i-found.on, .i-parcel.on, .i-seats.on')].length, peeks: T.live.filter((t) => /^peek/.test(t.id || t.piece || t.key || '')).length, out: T.live.filter((t) => t.prize && t.corner === 'crafts').map((t) => [!!t.lead, (t.fade == null ? 1 : t.fade) > 0.5]).sort().join(' ') };
  });
  const seen = await look();
  assert.deepEqual([seen.here, seen.plates.length], ['poble', seen.homes], 'every game of the region says its name');
  assert.ok(seen.doors.every((r) => r === 'poble'), 'the neighbours have no signs');
  assert.deepEqual([seen.calls, seen.peeks], [0, 1], 'one house calls, no more');
  assert.equal(seen.out, `${'false,false '.repeat(4)}true,true`, 'one prize at the door, the newest; the others when she comes near');
  for (const p of seen.plates) assert.ok(p.go[2] - p.go[0] > 35.5 && p.all[3] - p.all[1] > 43.5 && p.all[0] >= 0 && p.all[2] <= 360 && p.all[3] <= 640, `${p.name}: big and whole: ${JSON.stringify(p)}`);
  // in every region, upright, on a tablet lying down and with big text: the houses first (no name covers more than a third of its own, two thirds of the upper part of each are seen) and no name on the ▶️ of another
  const cdp = await page.context().newCDPSession(page);
  for (const [width, height, text] of [[1280, 720, 16], [360, 640, 21], [360, 640, 16]]) {
    await page.setViewportSize({ width: 500, height: 500 }); await cdp.send('Page.setFontSizes', { fontSizes: { standard: text, fixed: 13 } }); await page.setViewportSize({ width, height }); await page.waitForFunction(([w, h]) => { const c = Mellis.island.land.test.cam(); return c.w === w && c.h === h; }, [width, height]);   // the land has seen its new size
    for (const r of ['pla', 'serra', 'pinar', 'cala', 'poble']) {
      await page.evaluate((region) => Mellis.island.land.flyTo({ region }), r); await page.waitForFunction((r) => [...Mellis.island.land.test.homes.values()].every((t) => t.region !== r || t.a), r); await stillAt(page, '.i-plate.on');
      const bad = await page.evaluate(async (r) => {
        while ([...Mellis.island.land.test.homes.values()].some((t) => t.region === r && !t.a)) await new Promise(requestAnimationFrame);   // a house just asked for again
        const T = Mellis.island.land.test, R = document.getElementById('land').getBoundingClientRect(), box = (e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.right, b.bottom]; }, words = (x) => x.replace(/\s+/g, ' ');
        const part = (a, b) => (Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))) / ((a[2] - a[0]) * (a[3] - a[1]));   // how much of a is under b
        const plates = [...document.querySelectorAll('.i-plate.on:not(.pin)')].map((e) => ({ name: words(e.querySelector('b').textContent), all: box(e), go: box(e.querySelector('em')) })), out = [];
        for (const t of [...T.homes.values()].filter((t) => t.region === r)) {
          const s = T.W.screen(t.x, t.y, t.z), k = T.W.scale(t) * s.s, x = R.x + s.x, y = R.y + s.y, w = t.a.w * k * 0.4, h = t.a.h * k, own = plates.find((p) => p.name === words(Mellis.t(t.c.game)));
          if (!own) { out.push(`${t.corner}: no name`); continue; }
          const under = part([x - w, y - h, x + w, y], own.all), seen = 1 - plates.reduce((n, p) => n + part([x - w, y - h, x + w, y - h / 3], p.all), 0); if (under > 0.34 || seen < 0.65) out.push(`${t.corner}: ${under.toFixed(2)} under its name, ${seen.toFixed(2)} seen`);
        }
        for (const a of plates) for (const b of plates) if (a !== b && part(a.go, b.all) > 0.05) out.push(`${b.name} on the ▶️ of ${a.name}`);
        return out;
      }, r);
      assert.deepEqual(bad, [], `${r} at ${width}×${height}, text ${text}`);
    }
  }
  // a finger on the house of a game she has played opens its home (one she has not, its first round); on ▶️, the game, though the land is still moving under it
  const free = seen.houses.find(([id, x, y]) => ['crafts', 'cards', 'clock', 'pop-pam-pum'].includes(id) && !seen.plates.some((p) => x > p.all[0] - 8 && x < p.all[2] + 8 && y > p.all[1] - 8 && y < p.all[3] + 8));   // one with no name over it
  await page.touchscreen.tap(...free.slice(1));
  await page.waitForFunction((id) => location.hash === `#${id}`, free[0]);
  await page.locator('#back').click();
  await stillAt(page, '.i-plate.on');
  const b = await page.evaluate(async () => {
    const T = Mellis.island.land.test, land = document.getElementById('land'), at = T.at; T.at = [at[0] + 2.5, at[1] + 1.5, at[2] * 0.94];
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    const e = [...document.querySelectorAll('.i-plate.on')].find((x) => x.querySelector('b').textContent === Mellis.t(MELLIS_GAMES.find((g) => g.id === 'crafts').name)).querySelector('em').getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2];
  });
  await page.touchscreen.tap(...b);
  await page.waitForURL(/games\/crafts\//);
});
test('island: a real place of Mallorca is found from the list, does its act where it stands, and says so; a region says where it is once', { width: 360, height: 640, pace: 1 }, async (page) => {
  await page.goto(`${URL_}world/index.html`);
  await page.evaluate(() => localStorage.setItem('mellis.world', JSON.stringify({ c: { clock: { p: { owl: 2, cat: 1 } } } })));
  await page.goto(`${URL_}world/index.html?2`);
  await page.waitForFunction(() => window.WorldPlaces && Mellis.island.land.test.marks && document.querySelector('.i-note.on'), null, { timeout: 25000 });   // the island is telling what it is for: what she asks for ends it
  await page.evaluate(() => { window.said = []; const speak = Mellis.speak; Mellis.speak = (text, lang, o) => { said.push(text); return speak(text, lang, o); }; });
  await page.locator('#all').click();
  assert.deepEqual(await page.evaluate(() => [document.querySelectorAll('.p-mark.dark').length, document.querySelectorAll('.p-map').length, document.querySelector('.places').scrollWidth <= document.querySelector('.places').clientWidth]), [10, await page.evaluate(() => Land.REGIONS.length), true]);
  await page.locator('[data-mark="albufera"]').click();                 // a shadow: she is taken near it, and it calls
  await page.waitForFunction(() => location.hash === '#pinar' && Mellis.island.land.test.at[2] < 28, null, { timeout: 25000 });
  await page.waitForFunction(() => Mellis.world.knows('r-pinar') && said.includes(WorldPlaces.PLACES.pinar.line.ca), null, { timeout: 25000 });
  const at = () => page.evaluate(() => { const T = Mellis.island.land.test, t = T.live.find((x) => x.piece === 'landmark-albufera'), s = T.screen(t), r = document.getElementById('land').getBoundingClientRect(); return [r.x + s.x, r.y + s.y - (t.a.h * T.W.scale(t) * s.s) / 2]; });
  await page.waitForFunction(() => Mellis.island.land.test.live.some((x) => x.piece === 'landmark-albufera' && x.a));   // its drawing is here
  await page.touchscreen.tap(...await at());
  await page.locator('.i-mark.on').waitFor({ timeout: 25000 });
  const seen = await page.evaluate(() => { const b = document.querySelector('.i-big').getBoundingClientRect(), s = document.querySelector('.i-mark').getBoundingClientRect(), n = document.querySelector('.w-nav').getBoundingClientRect(); return [b.width > 170 && b.left > 0 && b.right < 360, b.bottom <= s.top, s.bottom <= document.getElementById('all').getBoundingClientRect().top, document.querySelector('.i-big svg').getAnimations({ subtree: true }).length > 0, Mellis.world.knows('m-albufera')]; });
  assert.deepEqual(seen, [true, true, true, true, true], 'big, whole, with its words under it');
  await page.locator('#all').click();
  assert.equal(await page.locator('.p-mark.dark').count(), 9, 'in colour once touched');
  await page.locator('.tray .x').click();
  await page.locator('#back').click();                                  // away: the land is as it was
  await page.waitForFunction(() => !document.querySelector('.i-big, .i-mark') && !Mellis.island.land.test.live.some((t) => t.alpha === 0), null, { timeout: 25000 });
});
// She has a prize of this game already, so the island opens its corner and not its first round
const owns = (page, id) => page.evaluate(async (g) => { await Mellis.world.load(g); Mellis.world.opened(g, Mellis.world.win(g, 3).prize); }, id);
test('island: home from a game, the land is made ready under the corner, so ⬅️ shows it at once; the twins\' house is in Palma', { width: 360, height: 640 }, async (page) => {
  await page.goto(`${URL_}world/index.html#casa`);
  await page.locator('.h-stage').waitFor();
  await page.locator('#back').click();
  await page.waitForFunction(() => Mellis.island.land.test.full);
  await page.waitForTimeout(300);
  assert.equal(new URL(page.url()).hash, '#poble');
  const day = await page.context().newPage();                          // a tab of its own: ⬅️ goes back over the steps of the first
  await owns(page, 'calendar');
  await day.goto(`${URL_}world/index.html#calendar`);                  // the corner with the most drawings of the land, also the ones that come late
  await day.waitForFunction(() => document.querySelector('.yw-t[data-t="xmas"] svg') && document.querySelector('.isle.full') && document.getElementById('island').hidden, null, { timeout: 25000 });
  const up = await day.evaluate(async () => { document.getElementById('back').click(); let n = 0; const T = Mellis.island.land.test; while (!(T.W.at && T.cam().w > 2 && getComputedStyle(document.querySelector('.i-veil')).display === 'none') && n < 60) { n++; await new Promise(requestAnimationFrame); } const h = T.homes.get('calendar'); return [n < 20, Math.hypot(T.at[0] - h.x, T.at[1] - h.z) < 6]; });
  assert.deepEqual(up, [true, true], 'the land, at the door she has come out of');
});
test('island: every game is one tap away with no land painted: the last one first, NEW! until played; a corner, back to the list, home', { width: 360, height: 640 }, async (page) => {
  await page.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return k === 'webgl2' ? null : get.call(this, k, ...a); }; });
  await page.goto(`${URL_}families/index.html`);
  await page.evaluate(() => { localStorage.setItem('mellis.recent', '["shop"]'); localStorage.setItem('mellis.news.base', '1'); localStorage.setItem('mellis.played', '["shop","press"]'); });
  await owns(page, 'clock');
  await page.goto(`${URL_}world/index.html`);
  await page.locator('.g-new').first().waitFor();
  const seen = await page.evaluate(async () => { await Promise.all(document.querySelector('.tray-box').getAnimations().map((x) => x.finished)); const box = document.querySelector('.places').getBoundingClientRect(), rows = [...document.querySelectorAll('.g')].map((g) => g.getBoundingClientRect()); return [document.querySelector('.places .g').querySelector('.g-play').pathname.includes('/shop/'), rows.filter((r) => r.bottom <= Math.min(box.bottom, innerHeight)).length >= 4, !!document.querySelector('[data-g="press"] .g-new')]; });
  assert.deepEqual(seen, [true, true, false]);
  await page.locator('[data-g="clock"] [data-go]').click();
  await page.locator('#play').waitFor();
  await page.locator('#back').click();
  await page.locator('.g').first().waitFor();
  assert.match(await page.locator('.tray a.x').getAttribute('href'), /index\.html$/);
});
test('island: the phone\'s back and ⬅️ take the same steps: prize, album, house, the list where she was, whole island, hub; also after a game', { width: 360, height: 640, motion: 'reduce', pace: 1 }, async (page) => {
  await page.goto(URL_);
  await page.evaluate(() => localStorage.setItem('mellis.world', JSON.stringify({ c: { clock: { p: { owl: 2 } }, press: { p: { pump: 1 } } }, y: { circle: 1 } })));
  const at = () => page.evaluate(() => (window.Mellis && Mellis.island ? [document.getElementById('pcard').hidden ? '' : 'prize', document.getElementById('tray').hidden ? '' : document.querySelector('.places') ? 'list' : 'album', location.hash, document.querySelector('.places') ? (WorldList.place(document.getElementById('tray')) || []).join() : ''].join(' ').replace(/ +/g, ' ').trim() : 'hub'));
  const until = async (want) => { for (let i = 0, now; ; i++) { now = await at().catch(() => ''); if (now === want) return; assert.ok(i < 100, `${want}, and it is: ${now}`); await page.waitForTimeout(100); } };
  const ways = { 'the phone': () => page.evaluate(() => history.back()), '⬅️': () => page.evaluate(() => { const x = [...document.querySelectorAll('.pcard:not([hidden]) .x, .tray:not([hidden]) .x')].pop(); (x || document.getElementById('back')).click(); }) };
  for (const [how, back] of Object.entries(ways)) {
    await page.goto(`${URL_}index.html?${how.length}`); await page.goto(`${URL_}world/index.html`);
    await page.locator('#all').click();
    await page.evaluate(() => { document.querySelector('[data-g="press"]').scrollIntoView({ block: 'center' }); });
    await page.waitForTimeout(200);
    const list = await at(); assert.match(list, /^list #list \w+/);
    await page.locator('[data-g="press"] .g-play').click();              // straight into the game, and 🏠 is its house: twice, and nothing more behind her
    for (let round = 0; round < 2; round++) { await page.waitForURL(/games\/press/); await page.locator('a.home').click(); await until('#press'); if (!round) await page.locator('#play').click(); }
    await page.locator('#tray-btn:has(#tray-n:not(:empty))').click(); await until('album #press');
    await page.locator('.tile').first().click(); await until('prize album #press');
    for (const want of ['album #press', '#press', list, '']) { await back(); await until(want); }
    assert.equal(await page.locator('#title').innerText(), "L'illa de les Mellis", how);
    await page.waitForTimeout(800);                                      // a double tap never takes her out
    await back(); await until('hub');
  }
  // Come straight to a house: the same steps are there, and the region is its own
  await page.goto(`${URL_}world/index.html#press`); await until('#press');
  await ways['the phone'](); await until('#serra'); await ways['⬅️'](); await until('');
});
test('island: when she lets it be, the corners that are far away come by themselves, one at a time; never on a phone that saves data', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.addInitScript(() => {
    localStorage.setItem('mellis.world', JSON.stringify({ f: 2, c: { clock: { p: { king: 1 } }, monsters: { p: { bell: 2 } }, puppets: { p: {} } }, l: { c: 'clock', p: 'king' }, o: ['lighthouse'] }));
    window.net = { saveData: true }; Object.defineProperty(navigator, 'connection', { value: window.net });
  });
  await page.goto(`${URL_}world/index.html`);
  await page.waitForFunction(() => document.querySelector('.full'));
  await page.waitForTimeout(6500);
  assert.equal(await page.evaluate(() => !!Mellis.world.def('monsters')), false, 'it saves data: only what she goes to see');
  await page.evaluate(() => { window.net.saveData = false; });
  await page.waitForFunction(() => Mellis.world.def('monsters') && Mellis.island.land.test.homes.get('monsters').c.out.length === 1, null, { timeout: 30000 });
  assert.equal(await page.evaluate(() => !!Mellis.world.def('puppets')), false, 'nobody lives there yet: nothing to bring');
});
// ---------- La casa de les Mellis and the postcards ----------
const HOME = { // what the games keep on a phone, one or two of each
  'mellis.crafts.board': Array.from({ length: 8 }, (_, i) => ({ id: `p${i}`, craft: 'star', date: '2026-12-01', photo: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="30" height="40"/>', cut: [0, 0, 1, 0], lv: 3, prize: 'cat' })),
  'mellis.monsters.album': [{ id: 1, s: { color: 'green', eyes: 2, arms: 2, top: 'horns', mouth: 'smile', back: 'none', size: 'big', can: 'dance', likes: 'pizza' }, g: 1 }], 'mellis.press.books': { dog: { ca: 2, g: 1 } },
  'mellis.pop-pam-pum.records': [{ cover: 0, bpm: 90, patterns: [5, 10, 15] }], 'mellis.puppets': [{ id: 1, puppet: { colour: 'pink', eyes: 'round', hair: 'spiky', extra: 'none' } }],
};
const atHome = async (page, data) => {
  await page.addInitScript((d) => { for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(d[k])); }, data);
  await page.goto(`${URL_}${FIX}&at=2026-05-12T11:30#maths`);   // 📷 is there from a region
};
const room = async (page, id) => { await page.locator('.h-stage').waitFor(); await page.evaluate((x) => House.walk(HouseRooms.rooms.findIndex((r) => r.id === x)), id); await page.waitForFunction((x) => House.room === x && House.state.ready, id); };
test("house: she goes in from the list, she moves a twin and cooks, a photo comes off the wall, a book opens, a record plays, an empty place invites; a postcard goes to the fridge and stays where she moves it, and the thirteenth waits for her", { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await atHome(page, HOME);
  const before = JSON.stringify(HOME['mellis.crafts.board']);
  await page.locator('#snap').click();
  await page.locator('.pt [data-pt="keep"]').click();
  await page.locator('.pt a.pc-go').click();                             // 🏡: to see it on the fridge
  await page.waitForFunction(() => location.hash === '#casa' && window.House && House.room === 'kitchen');
  await page.locator('.h-mag img').waitFor();
  const drag = async (from, to) => { const [a, b] = [await page.locator(from).boundingBox(), Array.isArray(to) ? { x: to[0], y: to[1], width: 0, height: 0 } : await page.locator(to).boundingBox()]; await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 }); await page.mouse.up(); };
  await page.locator('.s-fridge').click();                               // its door: what she moves stays there
  await drag('.fd-card', [200, 420]); await drag('.fd-mag >> nth=0', [90, 300]);
  assert.ok(await page.evaluate(() => Postcard.list()[0].at.length === 2 && Mellis.store.get('mellis.house', {}).mag[0].length === 2));
  await page.locator('.h-big .x').click();
  // two things in the pot, a stir, and somebody eats it
  await page.locator('[data-tap="stove"]').click();
  await page.locator('[data-food="0"]').click(); await page.locator('[data-food="2"]').click();
  await page.locator('.ck-pot').click();
  await page.locator('.h-dish').waitFor();
  await drag('.h-dish', '[data-who="t1"]');
  await page.locator('.h-dish').waitFor({ state: 'detached' });
  await page.locator('#back').click();
  await page.locator('#all').click();
  await page.locator('[data-go="casa"]').click();
  await room(page, 'living');
  for (let go = 1, off = false; !off; go++) {                             // she carries a twin to the lamp, and the twin turns it off; on a slow machine the twin may just be walking away: she takes it again
    await drag('[data-who="t0"]', '[data-room="1"] [data-t="lamp"]');
    off = await page.waitForFunction(() => House.folk.twin(0).place.id === 'lamp' && House.state.off, null, { timeout: 8000 }).then(() => true, (e) => { if (go === 3) throw e; return false; });
  }
  await page.locator('[data-tap="lamp"]').click();
  await page.locator('.h-frame').first().click();
  assert.match(await page.locator('.h-big .h-tag').getAttribute('aria-label'), /\S/, 'and a button to its game');
  await page.locator('.h-big .x').click();
  assert.ok(await page.locator('.h-big').isHidden() && await page.evaluate(() => location.hash === '#casa'));
  await page.locator('[data-spot="jukebox"]').click();
  await page.locator('.h-rack .rk').first().click();
  await page.waitForFunction(() => House.state.playing);
  await page.locator('[data-bar="stop"]').click();
  await room(page, 'library');
  await page.locator('.s-books .h-book').first().click();
  await page.locator('.hb-corner.r').click();
  await page.locator('.h-big .x').click();
  await page.locator('[data-none="tales"]').first().click();             // nothing there yet: an invitation
  await page.locator('.h-tagged [data-play="reading"]').waitFor();
  // Twelve on the fridge: the thirteenth goes up only when she says which one comes down, and none goes by itself
  await page.evaluate(() => { const [one] = Postcard.list(); localStorage.setItem('mellis.postcards', JSON.stringify(Array.from({ length: 12 }, (_, i) => ({ ...one, id: `c${i}` })))); });
  const ids = () => page.evaluate(() => Postcard.list().map((c) => c.id));
  await page.locator('#back').click();                                  // the list, where she was, and then the land
  await page.locator('.tray .x').click();
  await page.locator('#snap').click();
  await page.locator('.pt [data-pt="keep"]').click();
  await page.locator('.pt-grid [data-i="4"]').waitFor();
  assert.equal((await ids()).length, 12);
  await page.locator('.pt-grid [data-i="4"]').click();
  await page.locator('.pt [data-pt="off"]').click();
  assert.ok(await ids().then((l) => l.length === 12 && !l.includes('c4') && l.includes('c11')));
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.crafts.board')), before, 'the house only reads');
});
// What each piece holds, with what the games write today and with what their first versions wrote. An error in the page fails any test
for (const [when, save, holds] of [['as the games keep it today', NOW, { wall: 6, flowers: 7, books: 6, tales: 6, stamps: 6, cabinet: 3, board: 6, herd: 5, trunk: 2, cobwebs: 0 }], ['as it was in the first versions', OLD, { wall: 2, flowers: 2, books: 1, tales: 2, stamps: 1, cabinet: 0, board: 2, herd: 2, trunk: 2, cobwebs: 0 }]]) {
  test(`house: the five rooms with a full save, ${when}: each thing in its place, and every one of them comes to her and moves`, { width: 360, height: 640, motion: 'reduce' }, async (page) => {
    await atHome(page, save);
    // her voice in the first line of a play, where the theatre keeps it
    const kept = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('mellis-puppets-recordings', 1); r.onupgradeneeded = () => r.result.createObjectStore('shows'); r.onsuccess = () => { const x = r.result.transaction('shows', 'readwrite'); x.objectStore('shows').put({ lines: [{ blob: new Blob(['x'], { type: 'audio/webm' }), motion: [] }] }, 'turnip::1'); x.oncomplete = () => { r.result.close(); ok(1); }; }; }));
    assert.equal(kept, 1);
    const before = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter((k) => k.startsWith('mellis.') && !/^mellis\.(house|world)/.test(k)).sort().map((k) => [k, localStorage.getItem(k)])));
    await page.goto(`${URL_}${FIX}&at=2026-05-12T11:30#casa`);
    for (const id of ['garden', 'living', 'kitchen', 'library', 'bedroom']) { await room(page, id); await page.waitForFunction((n) => [...document.querySelectorAll(`[data-room="${n}"] [data-spot]:not(.s-fridge)`)].every((e) => e.classList.contains('in')), await page.evaluate(() => House.at)); }
    const seen = await page.evaluate(() => {
      const n = (q) => document.querySelectorAll(q).length;
      return { wall: n('.h-frame:not(.none)') + n('.m-wall'), flowers: n('.h-flower') + n('.m-flowers'), books: n('.s-books .h-book') + n('.m-books'), tales: n('.s-tales .h-book') + n('.m-tales'), stamps: n('.s-stamps .h-book') + n('.m-stamps'), cabinet: n('.h-j:not(.none)'), board: n('.h-pin:not(.none) b svg, .h-pin:not(.none) b .hb-mug:not(:has(svg))'), herd: House.folk.all().filter((a) => a.home).length, trunk: n('.tk-in svg'), cobwebs: n('.s-books .web, .s-tales .web, .s-stamps .web') };
    });
    assert.deepEqual(seen, holds);
    // Every single thing there is, big: it is drawn, it turns its pages, and it does something when she touches it
    const bad = await page.evaluate(async () => {
      const out = [], nap = (ms) => new Promise((r) => setTimeout(r, ms));
      for (const spot of ['wall', 'books', 'tales', 'stamps', 'board', 'cabinet']) {
        const all = [...new Map(HouseBrings.map((b, i) => [b, (House.state.have[i] || []).length])).entries()].filter(([b]) => b.spot === spot).reduce((n, [, k]) => n + k, 0);
        if (!all) continue;                                              // an empty place: nothing to look at
        House.walk(HouseRooms.rooms.findIndex((r) => (spot === 'wall' ? r.id === 'living' : spot === 'cabinet' ? r.id === 'kitchen' : r.id === 'library')));
        for (let i = 0; i < (spot === 'board' ? 1 : all); i++) {
          await House.look(spot, i); await nap(40);
          const art = document.querySelector('.hb-art'), name = document.querySelector('.hb-now').getAttribute('aria-label'), s = House.state.shown;
          if (!art || !art.innerHTML.trim() || /undefined|NaN/.test(art.innerHTML)) out.push(`${spot} ${i} is empty`);
          if (!name || /undefined/.test(name)) out.push(`${spot} ${i}: ${name}`);
          const [w, h] = [art.offsetWidth, art.offsetHeight]; if (w < 100 || h < 100) out.push(`${spot} ${i}: ${w}×${h}`);
          for (let n = 1; n < Math.min(s.pages || 1, 12); n++) s.turn(n);
          if (s.act) s.act(document.querySelector('.hb-cork i') || art);
          await nap(20);
        }
        if (spot === 'board' && !document.querySelector('.hb-cork > p').textContent) out.push('the board says nothing');
        document.querySelector('.h-big .x').click(); await nap(60);
      }
      return out;
    });
    assert.deepEqual(bad, []);
    assert.equal(await page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter((k) => k.startsWith('mellis.') && !/^mellis\.(house|world)/.test(k)).sort().map((k) => [k, localStorage.getItem(k)]))), before, 'the house only reads');
  });
}
for (const [width, height, text, dark] of [[360, 640, 100, true], [1280, 720, 100, false], [360, 640, 130, false]]) {
  test("house: every room, what she looks at and a postcard fit", { width, height, text, dark, motion: 'reduce' }, async (page) => {
    await atHome(page, HOME);
    await page.locator('#snap').click();
    await page.locator('.pt-img').waitFor();
    await fits(page, ['.pc-box', '.pt .pc-go'], 'a postcard');
    await onScreen(page, '.pt .pc-go, .pt .x', 'a postcard');
    await page.locator('.pt .x').click();
    await page.goto(`${URL_}${FIX}&at=2026-12-24T21:00#casa`);
    for (const id of ['garden', 'living', 'kitchen', 'library', 'bedroom']) {
      await room(page, id);
      await fits(page, [...TOP, '.h-nav button'], id);
      await onScreen(page, '.h-nav button', id);
      const bad = await page.evaluate(() => [...document.querySelectorAll(`[data-room="${House.at}"] :is([data-in], [data-none], [data-all], button.h-t)`)].map((e) => [e.className, e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.right < 24 || r.left > innerWidth - 24 || r.bottom > innerHeight + 1)).map(([c, r]) => `${c} at ${Math.round(r.left)},${Math.round(r.top)}`));
      assert.deepEqual(bad, [], `${id}: everything can be reached`);
    }
    await room(page, 'living');
    await page.locator('.h-frame').first().click();
    await fits(page, ['.hb-now', '.hb-now > .h-tag'], 'a photo');
    await onScreen(page, '.hb-now > .h-tag, .h-big .x', 'a photo');
    await page.locator('.h-big .x').click();
    await room(page, 'library');
    await page.locator('.s-books .h-book').first().click();
    await onScreen(page, '.hb-corner.r, .hb-ear, .hb-now > .h-tag, .h-big .x', 'a book');
    await page.locator('.h-big .x').click();
    await room(page, 'kitchen');
    await page.locator('[data-tap="stove"]').click();
    await onScreen(page, '.ck-row button, .ck-pot, .h-big .x', 'the pot');
  });
}
for (const [width, height, text, dark] of [[360, 640, 100, true], [360, 640, 130, false]]) {
  test('island: the buttons over the land, a corner, its prizes and one of them fit', { width, height, text, dark }, async (page) => {
    await page.goto(`${URL_}${FIX}&levels=321&guests=2`);
    await page.locator('.w-sign').first().waitFor();
    await fits(page, [...TOP, '.w-nav button'], 'over the land');
    await onScreen(page, '.w-nav button', 'over the land');
    await page.locator('#all').click();                               // every game, two taps away
    await fits(page, ['.tray-box', '.g', '.g-play'], 'every game');
    for (const id of ['fixture', 'fixture36']) {
      await page.goto(`${URL_}${FIX}&corner=${id}&levels=321&guests=3#${id}`);
      await page.locator('.w-guest').nth(2).waitFor();
      await bigPrizes(page, id);
    }
    await page.locator('.yard-nav [data-turn="1"]').click();          // 36: the next meadow
    await page.waitForFunction(() => {                               // it has passed, and nothing has moved in twelve pictures
      const st = document.getElementById('stage').getBoundingClientRect(), all = [...document.querySelectorAll('#stage .w-prize:not(.w-guest)')].map((e) => Math.round(e.getBoundingClientRect().left)), still = window.wasAt === all.join();
      window.wasAt = all.join(); window.stillFor = still ? window.stillFor + 1 : 0;
      return all[0] < st.left - 20 && window.stillFor >= 12;
    });
    await bigPrizes(page, 'fixture36, second meadow');
    for (const id of await page.evaluate(() => Mellis.world.joined().map((g) => g.id).filter((x) => !x.startsWith('fixture')))) { // the real corners
      await page.goto(`${URL_}${FIX}&corner=${id}&all=3&guests=3#${id}`);
      await page.locator('.w-guest').nth(2).waitFor();
      await bigPrizes(page, id);
    }
    await page.goto(`${URL_}${FIX}&levels=321#fixture`);
    await page.locator('#stage .w-prize').first().waitFor();
    await page.locator('#tray-btn').click();
    await fits(page, ['.tray-box', '.tile'], 'the prizes');
    await page.locator('.tile').nth(3).click();
    await fits(page, ['.pc-box', '#pc-want'], 'a prize');
    await onScreen(page, '#pc-want', 'a prize');
  });
}


// ---------- Passaport lector ----------
// What 1.66 left on a phone, never to be edited: these books are the family's
const PASSPORT_1 = JSON.stringify([
  { id: 'b1764600000000', date: '2026-05-02T16:20:00.000Z', title: 'La lluna i el moix', cover: 'data:image/gif;base64,R0lGODlhAQABAIAAAP8AAAAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==', emoji: '📕', color: '#ff6fb5', lang: 'ca', readers: { m1: 4, m3: 0 }, tags: ['funny', 'animals'] },
  { id: 'b1764500000000', date: '2026-04-20T16:20:00.000Z', title: '', cover: null, emoji: '🐉', color: '#3a86ff', lang: 'es', readers: {}, tags: [] },
  { id: 'b1764400000000', date: '2026-04-01T16:20:00.000Z', title: 'El drac', cover: null, emoji: '🐉', color: '#2ec4b6', lang: 'en', readers: { m2: 3 }, tags: ['scary', 'sad', 'wow'], later: { x: 1 } }]);
const FAMILY_1 = JSON.stringify([{ id: 'm1', e: '👧', name: 'Ona' }, { id: 'm2', e: '👧🏻', name: 'Mar' }, { id: 'm3', e: '👩', name: '' }]);
const passport = (page) => page.addInitScript(([b, f]) => { if (!localStorage.getItem('mellis.passport.books')) { localStorage.setItem('mellis.passport.books', b); localStorage.setItem('mellis.passport.family', f); } }, [PASSPORT_1, FAMILY_1]);
const step = async (page, name) => { await page.waitForFunction((n) => document.getElementById('w-body').dataset.step === n, name); await page.waitForTimeout(380); }; // ➡️ rests a moment after a tap
test('passport: a book from the cover to the stamp, its land and one parcel; they talk and it turns golden; the books of before stay as they were', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.clock.install({ time: new Date('2026-12-23T17:00:00') });
  await passport(page);
  await page.goto(`${URL_}games/passport/index.html`);
  const now = () => page.evaluate(() => ({ books: JSON.parse(localStorage.getItem('mellis.passport.books')), lv: Mellis.world.levels('passport'), par: Mellis.world.parcels('passport') }));
  const [first, second, third, fourth] = await page.evaluate(() => Mellis.world.def('passport').prizes.map((p) => p.id));
  let s = await now();
  assert.deepEqual([[s.lv[first], s.lv[second], s.lv[third], s.lv[fourth] || 0], s.par.length], [[2, 2, 2, 0], 0], 'the three books of before have brought three of the crew');
  const add = async (title) => {
    await page.locator('#add').tap(); await step(page, 'cover');
    await page.locator('[data-emoji="🦖"]').tap();
    await page.locator('#w-next').tap(); await step(page, 'title');
    if (title) await page.locator('#title-in').fill(title);
  };
  await add('');
  assert.ok(await page.locator('#w-next').isDisabled(), 'no photo and no title: not yet a book');
  await page.locator('#title-in').fill('El dinosaure que tenia son');
  await page.locator('#w-next').tap(); await step(page, 'readers');
  assert.ok(await page.locator('#w-next').isDisabled(), 'somebody has read it');
  await page.locator('.rate-row:nth-child(1) .face:nth-child(5)').tap();
  await page.locator('.rate-row:nth-child(2) .face:nth-child(2)').tap();
  await page.locator('#w-next').tap(); await step(page, 'tags');
  await page.locator('[data-t=animals]').tap(); await page.locator('[data-t=sweet]').tap();
  assert.deepEqual(await page.locator('#w-land .bl-t').evaluateAll((l) => l.map((x) => x.dataset.tag)), ['animals', 'sweet'], 'its land grows with her stickers');
  await onScreen(page, '#w-next, .tag', 'the stickers');
  await page.locator('#w-next').tap();
  await page.locator('#stamp[data-phase=press]').waitFor();
  s = await now();                                                       // saved before the stamp comes down
  assert.equal(JSON.stringify(s.books.slice(1)), PASSPORT_1, 'the books of before, letter by letter');
  const { id, date, ...mine } = s.books[0];
  assert.deepEqual(mine, { title: 'El dinosaure que tenia son', cover: null, emoji: '🦖', color: '#ff6fb5', lang: 'ca', readers: { m1: 4, m2: 1 }, tags: ['animals', 'sweet'] }, 'a new book has the shape of always');
  assert.deepEqual(s.par.map((p) => [p.prize, p.level]), [[fourth, 2]], 'one parcel');
  await page.locator('#stamp-hit').tap();
  await page.locator('#stamp-end').waitFor();
  await onScreen(page, '#stamp-end button', 'after the stamp');
  await page.locator('#stamp-talk').tap();
  for (let i = 0; i < 2; i++) {
    await page.clock.runFor(700);
    assert.ok(await page.locator('#dice-told').isDisabled(), 'its friend is still listening');
    await page.clock.runFor(9000);
    await page.locator('#dice-told').tap();
  }
  await page.locator('#gold').waitFor();
  s = await now();
  assert.deepEqual([s.lv[fourth], s.par.length], [3, 1], 'golden, and still one parcel');
  await page.locator('#gold-ok').tap();
  // the same book again: whoever has read it is added to the one that is there, and it brings nothing twice
  await add('el DINOSAURE que tenia son!');
  await page.locator('#w-next').tap();
  await page.locator('#same-yes').tap(); await step(page, 'readers');
  await page.locator('.rate-row:nth-child(3) .face:nth-child(4)').tap();
  await page.locator('#w-next').tap(); await step(page, 'tags');
  await page.locator('#w-next').tap();
  await page.locator('#book').waitFor();
  s = await now();
  assert.deepEqual([s.books.length, s.books[0].id, s.books[0].readers, s.par.length], [4, id, { m1: 4, m2: 1, m3: 3 }, 1]);
  assert.equal(JSON.stringify(s.books.slice(1)), PASSPORT_1);
});
test('passport: the ship sails to the land of every book, a friend ashore sets off its great moment, the log opens any book; the books are only read', { width: 360, height: 640 }, async (page) => {
  await passport(page);
  await page.goto(`${URL_}${FIX}&corner=passport&levels=222#passport`);
  // the land in front of the ship, once she has arrived (the deck rocks: the taps do not wait for it to be still)
  const land = async (i) => { await page.locator(`.pb-sea[data-at="${i}"]`).waitFor({ state: 'attached' }); return page.locator(`.pb-isle[data-i="${i}"] .bl-t`).evaluateAll((l) => l.map((x) => x.dataset.tag).join()); };
  const tap = (sel) => page.locator(sel).tap({ force: true });
  assert.equal(await land(1), 'funny,animals', 'the newest book first');
  assert.equal(await page.locator('.pb').getAttribute('data-ship'), '1', 'three friends: a sailing boat');
  await tap('[data-crew=gull] button');
  await page.locator('[data-crew=gull].out').waitFor();
  await page.waitForFunction(() => document.querySelector('[data-crew=gull] > div').getAnimations().length > 1 && document.querySelector('.bl-fx b'));   // its own kind of book: the hill laughs and shakes it off
  await tap('[data-crew=gull] button');
  await page.waitForFunction(() => !document.querySelector('.pb-c.out') && !document.querySelector('[data-crew=gull] > div').getAnimations().length);   // and home, in the middle of it all
  const box = await page.locator('#stage').boundingBox(), y = box.y + 90;
  await page.mouse.move(box.x + 300, y); await page.mouse.down();
  for (let x = 280; x >= 60; x -= 40) await page.mouse.move(box.x + x, y);
  await page.mouse.up();                                                                // with a finger
  assert.equal(await land(2), 'tree,tree', 'a book with no stickers has its trees');
  await tap('.pb-helm');
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.pb-covers button').count(), 3);
  await page.locator('.pb-covers button').nth(2).tap({ force: true });
  assert.equal(await land(3), 'scary,sad,wow');
  assert.deepEqual(await page.evaluate(() => [localStorage.getItem('mellis.passport.books'), localStorage.getItem('mellis.passport.family')]), [PASSPORT_1, FAMILY_1]);
});
test('passport: every step, the stamp, every question in the three languages and the ship\'s log fit at 360×640 with 130 % text and on a tablet lying down', { width: 360, height: 640, text: 130, motion: 'reduce' }, async (page) => {
  await passport(page);
  for (const [width, height] of [[360, 640], [1280, 720]]) {
    const at = `${width}×${height}`;
    await page.setViewportSize({ width, height });
    await page.goto(`${URL_}games/passport/index.html`);
    await fits(page, [...TOP, '.pass-cover, #head', '#add', '.stamp-card'], `${at}: the passport`); await onScreen(page, '#add', `${at}: the passport`);
    await page.locator('#add').tap(); await step(page, 'cover');
    await onScreen(page, '#photo-btn, .pick, .swatch, #w-next', `${at}: the cover`); await fits(page, ['#photo-btn', '.pick', '#w-ask'], `${at}: the cover`);
    await page.locator('#w-next').tap(); await step(page, 'title');
    await page.locator('#title-in').fill(`Les extraordinàries aventures de la tortuga ${width}`);
    await onScreen(page, '#title-in, [data-book-lang], #w-next', `${at}: the title`);
    await page.locator('#w-next').tap(); await step(page, 'readers');
    await page.locator('.rate-row:nth-child(1) .face:nth-child(5)').tap();
    await onScreen(page, '.face, #w-next', `${at}: the readers`); await fits(page, ['.rate-row', '.face'], `${at}: the readers`);
    await page.waitForTimeout(380); await page.locator('#w-next').tap(); await step(page, 'tags');
    for (const t of ['learn', 'adventure', 'wow']) await page.locator(`[data-t=${t}]`).tap();
    await onScreen(page, '.tag, #w-next', `${at}: the stickers`); await fits(page, ['.tag', '#w-land'], `${at}: the stickers`);
    await page.locator('#w-next').tap();
    await onScreen(page, '#stamp-hit', `${at}: the stamp`);
    await page.locator('#stamp-hit').tap(); await page.locator('#stamp-end').waitFor();
    await onScreen(page, '#stamp-end button', `${at}: after the stamp`); await fits(page, ['#stamp-end button'], `${at}: after the stamp`);
    await page.locator('#stamp-talk').tap(); await page.waitForTimeout(700);
    const bad = await page.evaluate(() => Object.values(BOOK_TALK.QUESTIONS).flatMap((k) => k.list.flatMap((q) => ['ca', 'es', 'en'].filter((l) => {
      document.getElementById('q-cat').textContent = `${k.e} ${k.name[l]}`; document.getElementById('q-text').textContent = q[l];
      const r = document.getElementById('dice-told').getBoundingClientRect(), c = document.getElementById('q-card');
      return r.bottom > innerHeight + 1 || document.getElementById('dice-close').getBoundingClientRect().top < -1 || c.scrollWidth > c.clientWidth + 1;
    }).map((l) => q[l]))));
    assert.deepEqual(bad, [], `${at}: questions too long`);
    await page.locator('#dice-close').tap();
    await page.locator('.stamp-card').first().tap();
    await onScreen(page, '#book button:not(.bl button)', `${at}: a book`); await fits(page, ['#b-title', '#b-dice', '.b-buttons'], `${at}: a book`);
    await page.locator('#b-close').tap();
    await page.goto(`${URL_}${FIX}&corner=passport&levels=222#passport`);
    await page.locator('.pb-sea[data-at="1"]').waitFor({ state: 'attached' }); await page.locator('.pb-helm').tap();
    await fits(page, ['.pb-medals button', '.pb-covers button', '.pb-log h3'], `${at}: the log`);
  }
});

test('friends: on the island, the finger shows once how a ribbon is drawn; a chain ends big in the middle; the eighteen in one chain make the tree dance, and everybody goes back to their place', { width: 360, height: 640 }, async (page) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${URL_}${FIX}&corner=friends&all=2#friends`);
  await page.locator('.friends-hand').waitFor();
  const at = (id) => page.evaluate((id) => { const r = document.querySelector(`[data-seat="${id}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top - r.width * .35]; }, id);
  const draw = async (a, b) => { await page.mouse.move(...await at(a)); await page.mouse.down(); await page.mouse.move(...await at(b), { steps: 4 }); await page.mouse.up(); };
  const order = ['tomeu', 'neus', 'bel', 'sira', 'luka', 'nil', 'lin', 'toni', 'aina', 'pol', 'marc', 'guiem', 'samir', 'laia', 'jan', 'nur', 'biel', 'martina'];
  await draw('tomeu', 'neus');
  assert.equal(await page.locator('.friends-hand').count(), 0, 'she has done it: the finger goes');
  await draw('neus', 'bel');
  await page.locator('.friends-big').waitFor();
  assert.ok(await page.locator('.friends-big').evaluate((e) => e.offsetWidth) > 130, 'from three on, it is seen from across the room');
  for (let i = 2; i + 1 < order.length; i++) await draw(order[i], order[i + 1]);
  assert.equal(await page.evaluate(() => Mellis.world.get('friends', 'ties').length), 17);
  await page.locator('.friends-dance .friends-face').waitFor({ timeout: 15000 });
  await page.locator('.friends-dance').waitFor({ state: 'detached', timeout: 10000 });
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.friends-seat')].filter((b) => b.style.transform).length), 0, 'each one in their place');
  await page.touchscreen.tap(...await at('marc'));                    // both hands taken: a tap shows, it never undoes
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => Mellis.world.get('friends', 'ties').length), 17);
  assert.deepEqual(errors, []);
});


// ---------- Taller Mellis ----------
const CRAFTS = `${URL_}games/crafts/index.html?today=2026-12-23`;
test('crafts: the lantern from the first step to the light and the board; a full board never loses a photo, the new one waits for her', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(CRAFTS);
  assert.equal(await page.locator('.craft:visible').first().getAttribute('data-id'), 'fortune', "New Year's craft first");
  assert.equal(await page.locator('.craft[data-id="ghosts"]:visible').count(), 0, 'Halloween stays in the drawer');
  await page.locator('#drawer-btn').click();
  await page.locator('.craft[data-id="ghosts"]:visible').waitFor();
  await page.locator('.craft[data-id="lantern"]').click();
  assert.match(await page.locator('#need').innerText(), /Mai una espelma/, 'never a candle');
  await page.locator('#go').click();
  for (let i = 1; i <= 8; i++) {
    await page.waitForFunction((n) => document.getElementById('step-num').textContent === String(n) && !document.getElementById('fet').disabled, i);
    await page.locator('#fet').click();
  }
  await page.locator('#light-btn').click();
  await page.locator('#light:not([hidden])').waitFor();
  await page.locator('#light-off').click();
  await page.locator('#light').waitFor({ state: 'hidden' });
  // the phone fills up: 45 photos on the board (more than the old limit) and other games' things
  const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await page.evaluate(() => {
    localStorage.setItem('mellis.crafts.board', JSON.stringify(Array.from({ length: 45 }, (_, i) => ({ id: `old${i}`, craft: 'snow', date: '2026-12-01', photo: `data:image/gif;pad=${'A'.repeat(i === 44 ? 70000 : 400)};base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7` }))));
    for (const n of [100000, 1000]) try { for (let i = 0; ; i++) localStorage.setItem(`mellis.fill.${n}.${i}`, 'x'.repeat(n)); } catch (e) { /* full */ }
  });
  await page.locator('#photo-in').setInputFiles({ name: 'craft.png', mimeType: 'image/png', buffer: PNG });
  await page.locator('#cut-go').click();
  await page.locator('#full:not([hidden])').waitFor();
  assert.equal(await page.evaluate(() => window.__crafts().board.length), 45, 'no photo was dropped');
  await page.locator('#full-room').click();
  page.once('dialog', (d) => d.accept());
  await page.locator('.polaroid[data-id="old44"]').click();
  await page.locator('#zoom-del').click();
  await page.waitForFunction(() => window.__crafts().board.length === 45 && window.__crafts().board[0].craft === 'lantern' && window.__crafts().board[0].photo);
  assert.ok(await page.locator('#full').isHidden(), 'the waiting photo went up by itself');
  await page.locator('#alive .lv-a').first().waitFor();                  // and comes alive
});
test('crafts: her photo goes through the window, comes alive, is tried and changed; a photo of before comes alive too, and stays as it was', { width: 360, height: 640 }, async (page) => {
  const asked = [];
  page.on('request', (r) => { if (!r.url().startsWith(URL_) && !/^(data|blob):/.test(r.url())) asked.push(r.url()); });
  await page.goto(CRAFTS);
  const photo = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#b98a5a'; g.fillRect(0, 0, 400, 300); g.fillStyle = '#e5383b'; g.fillRect(120, 60, 180, 180); const old = c.toDataURL('image/jpeg'); localStorage.setItem('mellis.crafts.board', JSON.stringify([{ id: 'old', craft: 'mummy', date: '2026-10-31', photo: old }])); return old; });
  await page.evaluate(() => { window.__crafts().openIntro('camel'); window.__crafts().finish(); });
  await page.locator('#photo-in').setInputFiles({ name: 'craft.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(photo.split(',')[1], 'base64') });
  const at = () => page.evaluate(() => document.getElementById('cut-win').toDataURL().length + document.getElementById('cut-win').toDataURL().slice(-4000));
  const box = await page.locator('#cut-win').boundingBox(), before = await at();
  await page.mouse.move(box.x + 60, box.y + 80); await page.mouse.down(); await page.mouse.move(box.x + 100, box.y + 110, { steps: 4 }); await page.mouse.up();
  assert.notEqual(await at(), before, 'the photo follows her finger');
  await page.locator('#cut-go').click();
  await page.waitForFunction(() => document.getElementById('alive-say').textContent, null, { timeout: 15000 });
  assert.ok(await page.locator('#alive-next').isHidden(), 'first she plays');
  for (let i = 0; i < 4; i++) { await page.locator('#stage').click({ position: { x: 60 + 50 * i, y: 120 } }); await page.waitForTimeout(120); }
  await page.locator('#alive-next').click();
  assert.equal(await page.evaluate(() => window.__crafts().board[0].lv), 2, 'tried');
  await page.locator('#change-did').click();
  await page.locator('#change-saw button').last().click();
  assert.deepEqual(await page.evaluate(() => [window.__crafts().board[0].lv, window.__crafts().board.length]), [3, 2], 'changed and tried again: any answer is good');
  await page.locator('#alive-next').click();
  await page.locator('.polaroid[data-id="old"]').click();
  await page.locator('#zoom-alive').click();
  await page.locator('#cut-more').click();
  await page.locator('#cut-go').click();
  await page.waitForFunction(() => /mòmia/.test(document.getElementById('alive-say').textContent), null, { timeout: 15000 });
  const old = await page.evaluate(() => window.__crafts().board[1]);
  assert.equal(old.photo, photo, 'the photo of before is untouched'); assert.equal(old.cut[2], 1.15);
  // one craft, one prize, whatever she did with it; and the photo of before, tried, would bring its own
  assert.deepEqual(await page.evaluate(() => [window.__crafts().board[0].prize, Mellis.world.levels('crafts').boat, Mellis.world.parcels('crafts')]), ['boat', 3, [{ prize: 'boat', level: 3, from: 0 }]]);
  await page.locator('#alive-back').click();
  await page.locator('#board-gift').click();                            // the parcel waits on the board as well
  await page.waitForURL(/world\//);
  await atTheDoor(page, 'crafts');
  await page.locator('#arrival').click();
  await page.locator('.arrival.named').waitFor();
  await page.locator('.a-thing').first().click();
  await page.locator('#arrival').waitFor({ state: 'hidden' });
  await page.locator('.crafts-mine[data-craft=camel]').waitFor();       // her own camel lives in the paper town
  const town = await page.locator('#stage').boundingBox();
  await page.mouse.move(town.x + 40, town.y + town.height * 0.9); await page.mouse.down();
  await page.mouse.move(town.x + town.width - 60, town.y + town.height * 0.88, { steps: 12 });
  await page.waitForFunction(() => Math.abs(parseFloat(document.querySelector('[data-prize=boat]').style.rotate)) > 2);   // her finger is the wind
  await page.mouse.up();
  assert.equal(await page.locator('#trip').getAttribute('data-for'), '✋', 'a blow is not a tap: the button is still for the thing she chose, no prize has taken it');
  assert.deepEqual(asked, [], 'and nothing left the phone');
});
test('crafts: in the paper town her own crafts keep to their places in the wind, and the devil\'s bubble leaves', { width: 360, height: 640 }, async (page) => {
  await page.addInitScript(() => { localStorage.setItem('mellis.muted', '1'); localStorage.setItem('mellis.crafts.board', JSON.stringify(['camel', 'dimoni', 'ghosts', 'snow', 'star', 'lantern'].map((craft, i) => ({ id: `c${i}`, craft, date: '2026-12-20', photo: null })))); });
  for (const size of [{ width: 360, height: 640 }, { width: 1280, height: 720 }]) {
    await page.setViewportSize(size);
    await page.goto(`${URL_}world/index.html?fixture=1&corner=crafts&all=2&w=${size.width}#crafts`);
    await page.waitForFunction(() => document.querySelectorAll('.crafts-mine').length === 4);
    await page.locator('.crafts-mine[data-craft=dimoni]').dispatchEvent('click');
    await page.locator('.crafts-say').waitFor();
    await page.evaluate(() => { const from = performance.now(); new MutationObserver((_, o) => { if (!document.querySelector('.crafts-say')) { o.disconnect(); window.stayed = performance.now() - from; } }).observe(document.querySelector('.crafts-w'), { childList: true }); });
    const town = await page.locator('.crafts-w').boundingBox(), y = town.y + town.height * 0.7;
    await page.evaluate(() => { window.leant = 0; window.enough = false; });
    const looking = page.evaluate(async () => {   // from before her finger comes until it has leant them, however long the machine takes
      let over = 0, out = 0, lean = 0;
      const seen = new Map(), paper = (c) => {
        if (!seen.has(c)) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, l = []; for (let y = 0; y < c.height; y += 4) for (let x = 0; x < c.width; x += 4) if (d[(y * c.width + x) * 4 + 3] > 120) l.push([x, y]); seen.set(c, l); }
        return seen.get(c);
      };
      for (; !window.enough; await new Promise(requestAnimationFrame)) {
        const w = document.querySelector('.crafts-w').getBoundingClientRect(), mine = [...document.querySelectorAll('.crafts-mine')];
        const r = mine.map((x) => {                                   // where its paper really is: the empty corners of its box do not count
          const c = x.firstElementChild, box = c.getBoundingClientRect(), k = c.offsetWidth / c.width, t = getComputedStyle(c).transform;
          const m = new DOMMatrix().rotate(parseFloat(x.style.rotate) || 0).multiply(new DOMMatrix(t === 'none' ? '' : t)), xs = [], ys = [];
          for (const [px, py] of paper(c)) { const dx = (px - c.width / 2) * k, dy = (py - c.height / 2) * k; xs.push(box.left + box.width / 2 + m.a * dx + m.c * dy); ys.push(box.top + box.height / 2 + m.b * dx + m.d * dy); }
          return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
        }).sort((a, b) => a.left - b.left);
        r.forEach((b, i) => { out = Math.max(out, w.left - b.left, b.right - w.right, w.top - b.top, b.bottom - w.bottom); if (i) over = Math.max(over, r[i - 1].right - b.left); });
        mine.forEach((x) => { lean = window.leant = Math.max(lean, Math.abs(parseFloat(x.style.rotate) || 0)); }); window.looking = true;
      }
      return { over, out, lean };
    });
    await page.waitForFunction(() => window.looking);
    await page.mouse.move(town.x + 6, y); await page.mouse.down();       // her finger starts on a craft: it does not jump away either
    await page.mouse.move(town.x + town.width - 10, y, { steps: 14 });
    await page.waitForFunction(() => window.leant > 4, null, { timeout: 8000 }).catch(() => {});
    await page.evaluate(() => { window.enough = true; });
    const worst = await looking;
    await page.mouse.up();
    assert.ok(worst.lean > 4, `the wind leans them (${worst.lean})`);
    assert.ok(worst.over < 1 && worst.out < 1, `${size.width}: each in its place: ${JSON.stringify(worst)}`);
    const stayed = await (await page.waitForFunction(() => window.stayed)).jsonValue();
    assert.ok(stayed < 4500, `with the sound off the bubble leaves after about 4 seconds (${Math.round(stayed)} ms)`);
  }
});
test('crafts: a drawing moves as soon as its step opens (these two stood still for their whole first loop)', { width: 360, height: 640 }, async (page) => {
  await page.goto(CRAFTS);
  for (const [id, step] of [['camel', 7], ['snow', 1]]) {
    // real time, on purpose: setting the clock by hand hides it
    const seen = await page.evaluate(async ([craft, k]) => {
      window.__crafts().openIntro(craft); window.__crafts().openStep(k);
      const places = new Set(), end = performance.now() + 3000;
      while (places.size < 4 && performance.now() < end) {
        places.add([...document.querySelectorAll('#art svg *')].map((e) => { const m = e.getCTM && e.getCTM(); return m ? `${m.d.toFixed(1)} ${m.f.toFixed(1)}` : ''; }).join());
        await new Promise((r) => setTimeout(r, 150));
      }
      return places.size;
    }, [id, step]);
    assert.ok(seen >= 4, `crafts: ${id}, step ${step + 1}: ${seen} different pictures in 3 seconds`);
  }
});
for (const [width, height, text, dark] of [[360, 640, 100, false], [1280, 720, 100, true], [360, 640, 130, false]]) {
  test('crafts: the season, a craft, its longest step, the end and the light fit, the button in sight', { width, height, text, dark, motion: 'reduce' }, async (page) => {
    await page.goto(CRAFTS);
    await fits(page, [...TOP, '.craft', '#drawer-btn', '.tiso-say'], 'crafts: home');
    await page.locator('.craft[data-id="lantern"]').click();
    await fits(page, [...TOP, '#intro-title', '.need li', '#intro-light', '#go'], 'crafts: what you need');
    await onScreen(page, '#go', 'crafts: what you need');
    await page.evaluate(() => window.__crafts().openIntro('camel'));     // the longest list: the last one is not behind the button
    await onScreen(page, '#go, .need li', 'crafts: the longest list');
    assert.ok(await page.evaluate(() => { const go = document.getElementById('go').getBoundingClientRect(), box = document.querySelector('.need').getBoundingClientRect(); return go.top >= box.bottom || go.bottom <= box.top; }), 'crafts: the button covers no material');
    await page.evaluate(() => { window.__crafts().openIntro('fortune'); window.__crafts().openStep(7); });
    await page.locator('#idea').click();
    await fits(page, [...TOP, '#art', '#caption', '#idea', '#fet'], 'crafts: a step');
    await onScreen(page, '#fet, #idea', 'crafts: a step');
    await page.evaluate(() => { for (let i = 0; i < 6; i++) window.__crafts().pinAndShow([]); });
    await page.waitForFunction(() => document.querySelector('.lv-colours'));
    await fits(page, [...TOP, '#alive-back', '#alive-say', '#alive-steps span', '.lv-colours button'], 'crafts: alive');
    await onScreen(page, '#stage, #alive-say, .lv-colours button', 'crafts: alive');
    await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 40; window.__crafts().openCut(c); });
    await fits(page, [...TOP, '#cut-win', '.cut-row button'], 'crafts: the window');
    await onScreen(page, '#cut-win, .cut-row button', 'crafts: the window');
    await page.evaluate(() => window.__crafts().openAlive(window.__crafts().board[0].id));
    await page.evaluate(() => window.__crafts().openChange());
    await onScreen(page, '#change-did, #change-later', 'crafts: change one thing');
    await page.locator('#change-did').click();
    await fits(page, ['#change-saw button'], 'crafts: what she saw');
    await onScreen(page, '#change-saw button', 'crafts: what she saw');
    await page.locator('#change-saw button').first().click();
    await onScreen(page, '#alive-next, #alive-say', 'crafts: back to the board');
    await page.locator('#alive-next').click();
    await onScreen(page, '#board-close', 'crafts: the board');
    await page.locator('#board-close').click();
    await page.evaluate(() => { window.__crafts().openIntro('lantern'); window.__crafts().finish(); });
    await fits(page, ['.done-btns button', '#done-text'], 'crafts: the end');
    await onScreen(page, '.done-btns button', 'crafts: the end');
    await page.locator('#light-btn').click();
    await fits(page, ['#light-hint', '#light-off'], 'crafts: the light');
    await onScreen(page, '#light-off', 'crafts: the light');
  });
}

// ---------- Rellotgeria Tic-Tac: Taller dels quarts, Un dia al poble, island parcel at round end, weak items, sizes ----------
test('clock: Taller dels quarts (2nd-miss hour-hand reveal, weak kept after round, island parcel only at round end) + Un dia al poble (read clocks, sky strip & day play)', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}games/clock/index.html`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  assert.equal(await page.locator('#levels .level').count(), 6, '6 levels on picker');
  await page.locator('#world-shadow .w-for .w-l0').waitFor();
  await onScreen(page, '#levels .level', 'clock picker');
  await onScreen(page, '#free-btn', 'clock picker');
  const subFont = await page.locator('#levels .level-sub').first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  assert.ok(subFont >= 12, `picker sub labels readable (${subFont}px >= 12px)`);

  // Start Taller dels quarts (level 5)
  await page.locator('.level[data-level="5"]').click();
  await page.locator('#play:not([hidden])').waitFor();
  const q0 = await page.evaluate(() => window.__clock().q);
  assert.equal(q0.mode, 'set', 'Taller dels quarts starts with set');
  assert.ok([15, 30, 45].includes(q0.ans.m), 'quarts only');

  // 1st miss: heart breaks, NO quart-guide reveal, weak saved
  await page.locator('#done').click();
  await page.waitForFunction(() => document.querySelectorAll('#hearts span.lost').length === 1 && !window.__clock().busy, null, { timeout: 6000 });
  assert.equal(await page.locator('#dig-chip.quart-guide:not([hidden])').count(), 0, 'no hour-hand guide on 1st miss');
  const weakAfterMiss = await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.clock.weak') || '{}'));
  assert.equal(weakAfterMiss['m' + q0.ans.m], 0, 'missed quart stored in mellis.clock.weak');

  // 2nd miss: shows hour-hand travel guide (h -> n) and advances to question 2
  await page.locator('#done').click();
  await page.locator('#dig-chip.quart-guide:not([hidden])').waitFor({ timeout: 5000 });
  const guideTxt = await page.locator('#dig-chip').innerText();
  assert.ok(guideTxt.includes('→'), `quarts reveal shows h → n (${guideTxt})`);
  await page.waitForFunction(() => window.__clock().served === 1 && !window.__clock().busy, null, { timeout: 8000 });

  // Answer remaining 4 questions correctly: verify NO mid-round island reward & weak NOT cleared in same round
  for (let i = 1; i < 5; i++) {
    const cur = await page.evaluate(() => window.__clock());
    if (cur.q.mode === 'set') {
      await page.evaluate(() => { const c = window.__clock(); c.setClock(c.key(c.q.ans)); });
      await page.locator('#done').click();
    } else {
      const k = await page.evaluate(() => { const c = window.__clock(); return c.key(c.q.ans); });
      await page.locator(`#opts button[data-k="${k}"]`).click();
    }
    if (i < 4) {
      await page.waitForFunction((want) => window.__clock().served === want && !window.__clock().busy, i + 1, { timeout: 6000 });
      const midParcels = await page.evaluate(() => Mellis.world.parcels('clock').length);
      assert.equal(midParcels, 0, `no island parcel saved mid-round after Q${i + 1}`);
    }
  }
  await page.locator('#win:not([hidden])').waitFor({ timeout: 8000 });
  await page.locator('#world-gift .w-gift').waitFor();
  const endParcels = await page.evaluate(() => Mellis.world.parcels('clock'));
  assert.equal(endParcels.length, 1, 'exactly 1 island parcel saved at end of round');
  const weakAfterRound = await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.clock.weak') || '{}'));
  assert.equal(weakAfterRound['m' + q0.ans.m], 0, 'weak item missed in this round is NOT cleared in the same round');

  // Now play Un dia al poble (level 6): read the actual clock SVGs + sun/moon (no period badges or words before answering!)
  await page.locator('#other').click();
  await page.locator('.level[data-level="6"]').click();
  await page.locator('#day-tray .day-tile').first().waitFor();
  assert.equal(await page.locator('#day-stage .tile-words').count(), 0, 'no time words shown before answering');
  const trayTxt = await page.locator('#day-tray').innerText();
  assert.ok(!/\b(Matí|Migdia|Horabaixa|Vespre)\b/i.test(trayTxt), `no period badges before answering (${trayTxt})`);

  // Read each tray card's real time strictly from its SVG hour hand rotation + sun/moon icon!
  const orderByClock = await page.locator('#day-tray .day-tile').evaluateAll((tiles) =>
    tiles.map((el) => {
      const idx = +el.dataset.card;
      const deg = parseFloat(el.querySelector('svg g[transform*="rotate"]').getAttribute('transform').match(/rotate\(([\d.]+)\)/)[1]);
      const mins12 = Math.round(deg * 2); // 0..719 (12:00 = 0, 1:00 = 60, 4:00 = 240, 8:00 = 480)
      const isMoon = el.querySelector('.tile-sky').textContent.includes('🌙');
      // Map 12h clock + sun/moon to day order: morning (6-11☀️) < midday (12-1☀️) < afternoon (4-6☀️) < evening (🌙)
      const h12 = Math.floor(mins12 / 60) || 12;
      const m = mins12 % 60;
      const H = isMoon ? (h12 === 12 ? 0 : h12 + 12) : (h12 >= 6 && h12 <= 11 ? h12 : h12 === 12 ? 12 : h12 + 12);
      return { idx, abs: H * 60 + m };
    }).sort((a, b) => a.abs - b.abs).map((x) => x.idx));

  for (let slot = 0; slot < 3; slot++) {
    await page.locator(`#day-tray .day-tile[data-card="${orderByClock[slot]}"]`).click();
    await page.locator(`#day-slots .day-slot[data-slot="${slot}"]`).click();
  }
  await page.locator('#done').click();
  // Day plays! Full-stage show with 1 spotlight card at a time (clock + time words) & big walking actor, skippable via ⏭️
  await page.locator('#day-stage.playing').waitFor({ timeout: 3000 });
  await page.locator('#day-spotlight:not([hidden]) .spot-words').waitFor({ timeout: 2000 });
  const actorH = await page.locator('#day-actor-who').evaluate((e) => e.getBoundingClientRect().height);
  assert.ok(actorH >= 56, `day-show character is big (${actorH.toFixed(0)}px >= 56px)`);
  await page.locator('#day-skip').click();
  await page.waitForFunction(() => window.__clock().served === 1 && !window.__clock().busy, null, { timeout: 5000 });

  // Question 2 is elapsed duration: two clocks + 3 duration buttons
  await page.locator('#elapsed-stage:not([hidden]) .elapsed-box').nth(1).waitFor();
  const ansD = await page.evaluate(() => window.__clock().q.d);
  await page.locator(`#opts button[data-d="${ansD}"]`).click();
  await page.waitForFunction(() => window.__clock().served === 2 && !window.__clock().busy, null, { timeout: 6000 });
});

test('clock: 6-level picker and new levels fit at 360×640 with 130% text', { width: 360, height: 640, text: 130, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}games/clock/index.html`);
  await onScreen(page, '#levels .level', 'picker 130%');
  await onScreen(page, '#free-btn', 'picker 130%');
  await page.locator('.level[data-level="6"]').click();
  await onScreen(page, '#day-slots .day-slot', 'day-strip 130%');
  await onScreen(page, '#day-tray .day-tile', 'day-tray 130%');
  await onScreen(page, '#done', 'day-order 130%');
  // the days are drawn at random: 25 of them, so a long one cannot hide
  const low = await page.evaluate(() => Math.max(...Array.from({ length: 25 }, () => { window.__clock().start(6); return document.querySelector('#done').getBoundingClientRect().bottom; })));
  assert.ok(low <= 640, `day-order 130%: ✅ reaches ${Math.round(low)} of 640 on the longest day`);
  await page.evaluate(() => { window.__clock().start(5); });
  await onScreen(page, '#clock, #done', 'quarts 130%');
});

// ---------- Aprenem: El meu poble ----------
// the camera goes to a building, as her finger would take it there; where its door is on the screen then
const townDoor = (page, id) => page.evaluate(async (id) => { const { map } = __town, q = map.spot(id, 52, 62); await map.look(q.x, q.y, { ms: 0, rest: null }); const b = map.host.getBoundingClientRect(), s = map.screen(q.x, q.y - 30); return [b.left + s.x, b.top + s.y]; }, id);
test('town: a day in town, a wrong door, everybody helped, and the town keeps what she learned', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.addInitScript(() => { if (!localStorage.getItem('mellis.town.learned')) { localStorage.setItem('mellis.town.learned', '{"places":{"bakery":1},"jobs":{"post":1}}'); localStorage.setItem('mellis.town.lessons', '{"1":1}'); } }); // what she had before this version
  await page.goto(`${URL_}learn/town/index.html`);
  await page.locator('.mission[data-id="1"]').click(); // the camera goes there; ▶️ starts it
  await page.waitForTimeout(500);
  await page.locator('#go').click();
  const now = () => page.evaluate(() => { const n = __town.TK.cur?.now; return n ? { i: n.i, right: n.right, free: __town.TK.free() && !!__town.TK.touch } : null; });
  const helped = [];
  for (let i = 0; i < 8; i++) {
    await page.waitForFunction((k) => { const n = __town.TK.cur?.now, go = document.getElementById('go'); if (n?.i !== k && !go.hidden) go.click(); return n?.i === k && __town.TK.touch && __town.TK.free(); }, i, { timeout: 20000, polling: 100 });
    await page.waitForTimeout(500); // a tap just after the last scene is not an answer to this one
    const { right } = await now();
    if (i === 2) { // a door that cannot help: a heart breaks, nothing is told, and the neighbour still waits
      await page.touchscreen.tap(...await townDoor(page, right === 'bakery' ? 'market' : 'bakery'));
      await page.waitForFunction(() => __town.TK.round.hearts === 2);
      assert.equal(await page.locator('.bl.good').count(), 0, 'no hint after the first miss');
      await page.waitForFunction(() => __town.TK.free() && __town.TK.touch);
      assert.equal((await now()).right, right);
      await page.waitForTimeout(500);
    }
    await page.touchscreen.tap(...await townDoor(page, right));
    await page.locator(`#inside[data-id="${right}"]:not([hidden])`).waitFor({ timeout: 15000 });
    await page.waitForTimeout(400);
    const hot = await page.locator('#inside .hitme').boundingBox();
    await page.touchscreen.tap(hot.x + hot.width / 2, hot.y + hot.height / 2); // the one thing to do in each place
    await page.locator('#inside .room.done').waitFor();
    helped.push(right);
  }
  assert.equal(new Set(helped).size, 8);
  // the party: the windows shine as her finger passes over the houses
  await page.waitForFunction(() => { const go = document.getElementById('go'); if (!go.hidden) go.click(); return __town.TK.cur?.now?.step === 'party' && __town.TK.touch; }, null, { timeout: 20000, polling: 100 });
  const doors = await page.evaluate(() => Object.values(__town.TK.cur.now.at).map((q) => [q.x, q.y]));
  assert.ok(doors.length >= 5, 'enough houses to light');
  assert.equal(await page.locator('.bl.lit').count(), 1, 'the first light is on already');
  await page.mouse.move(...doors[0]); await page.mouse.down();
  for (const d of doors) await page.mouse.move(...d, { steps: 3 });
  await page.mouse.up();
  await page.waitForFunction(() => __town.TK.cur.now.step === 'dance');
  await page.waitForFunction(() => { const go = document.getElementById('go'); if (!go.hidden) go.click(); return !document.getElementById('win').hidden; }, null, { timeout: 20000, polling: 100 });
  assert.equal(await page.locator('#win-stars .stars span:not(.off)').count(), 2);
  await onScreen(page, '.w-gift, #again, #to-town', 'town: the end');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.world')).c.town.w.map((x) => [x.p, x.l])), [['baker', 2]], 'one mission, one parcel');
  await page.locator('#to-town').click();
  const kept = await page.evaluate(() => ({ s: JSON.parse(localStorage.getItem('mellis.town.learned')), l: JSON.parse(localStorage.getItem('mellis.town.lessons')) }));
  assert.deepEqual([Object.keys(kept.s.places).sort(), kept.s.jobs, kept.l], [[...new Set(['bakery', ...helped])].sort(), { post: 1 }, { 1: 2 }]);
});
for (const [width, height, text] of [[360, 640, 100], [1280, 720, 100], [360, 640, 130]]) {
  test('town: every mission and every text of it leaves her buttons on the screen', { width, height, text, motion: 'reduce' }, async (page) => {
    await page.goto(`${URL_}learn/town/index.html`);
    await fits(page, ['.mission', '#ask'], 'town: home');
    await onScreen(page, '.mission', 'town: home');
    for (let id = 1; id <= 7; id++) {
      await page.evaluate((n) => __town.TK.begin(n), id);
      const bad = await page.evaluate((n) => { // the longest things said in each mission, with ▶️ out, in the three languages
        const T = TOWN, out = [], long = (list, l) => list.map((x) => x[l]).sort((a, b) => b.length - a.length).slice(0, 2);
        const SAID = { 1: [...T.PLACES.map((p) => p.fact), ...T.NEEDS.map((x) => x.t)], 6: [...Object.values(T.SPOTS).flatMap((s) => Object.values(s))], 7: [...T.CASES.map((c) => c.t)] };
        for (const l of ['ca', 'es', 'en']) {
          Mellis.setLang(l);
          for (const line of [null, ...long(SAID[n] || [], l)]) {
            if (line) { __town.TK.ask(() => line, { quiet: true }); __town.TK.go(() => {}); }
            for (const e of document.querySelectorAll('#panel button, #ask, #bar .sq')) { const r = e.getBoundingClientRect(); if (r.width && getComputedStyle(e).visibility !== 'hidden' && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1)) out.push(`${n} ${l} ${e.id || e.className} ${Math.round(r.bottom)}×${Math.round(r.right)}: ${line}`); }
          }
        }
        return out;
      }, id);
      assert.deepEqual(bad, []);
    }
  });
}

test('town: on the island a finger that moves brings the giants wherever it starts, the camera goes with them, the neighbours they pass make a big tower, and a finger that stays on a house moves it', { width: 360, height: 640 }, async (page) => {
  const open = async (levels) => {
    await page.goto(`${URL_}world/index.html?fixture=1&corner=town&n=12&levels=${levels}&z=${levels}#town`);
    await page.waitForFunction(() => window.Mellis?.world?.def('town')?.own?.look && Mellis.island.room && !Mellis.island.room.busy);
    await page.waitForTimeout(800);
    await page.waitForFunction(() => !document.querySelector('.c-moment')); // with nothing won, the land tells first how it goes
  };
  const look = () => page.evaluate(() => { const o = Mellis.world.def('town').own.look(), b = document.querySelector('.town-w').getBoundingClientRect(); return { ...o, b: [b.left, b.top, b.right, b.bottom] }; });
  const state = (x) => page.waitForFunction((v) => Mellis.world.def('town').own.look().state === v, x, { timeout: 25000 });
  const at = (o, [x, y]) => [Math.max(o.b[0] + 5, Math.min(o.b[2] - 5, (x - o.seen.x) * o.seen.z + o.b[0])), Math.max(o.b[1] + 5, Math.min(o.b[3] - 5, (y - o.seen.y) * o.seen.z + o.b[1]))];
  const cdp = await page.context().newCDPSession(page), touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] }); // a real finger: it belongs to what it touched first
  for (const [levels, starts] of [['0', ['fountain', 'sky']], ['2222', ['house', 'neighbour', 'tree']]]) {
    await open(levels);
    for (const from of starts) {
      const o = await look(), [x, y] = { fountain: [180, 330], sky: [120, o.b[1] + 6], house: at(o, [o.doors.fire[0] - 50, o.doors.fire[1] - 25]), neighbour: at(o, [o.doors.gardener[0], o.doors.gardener[1] - 30]), tree: [o.b[0] + 30, o.start[1] + o.b[1] - 35] }[from];
      const step = (k) => touch('touchMove', [x + (x > 100 ? -k : k) * 9, y + k * 14]);
      await Promise.all([touch('touchStart', [x, y]), step(1)]);     // together: on a slow computer a finger that waits picks the house up
      for (let k = 2; k <= 8; k++) { await step(k); await page.waitForTimeout(60); }
      await page.waitForFunction(([a, b]) => { const l = Mellis.world.def('town').own.look(); return l.state === 'walk' && l.seen.z > 1.5 && Math.hypot(l.head[0] - a, l.head[1] - b) > 30; }, o.start, { timeout: 6000 }).catch(() => assert.fail(`a finger from the ${from} with ${levels} does not bring them`));
      await touch('touchEnd'); await state('idle'); await page.waitForTimeout(700);
      assert.deepEqual((await look()).order, o.order, 'and no house moves');
    }
  }
  const o = await look(); await page.mouse.move(...at(o, o.start)); await page.mouse.down();
  for (const id of ['fire', 'baker']) {                            // the village goes by under her finger: she follows the door
    for (let k = 0; k < 160; k++) { const l = await look(); if (l.line.includes(id)) break; assert.ok(k < 159, `${id} joins in`); await page.mouse.move(...at(l, [l.doors[id][0], l.doors[id][1] + 3])); await page.waitForTimeout(60); }
  }
  await page.mouse.up(); await state('tower');
  const people = () => page.locator('.town-p.walk').evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().height)));
  await page.waitForFunction(() => { const l = [...document.querySelectorAll('.town-p.walk')]; return l.length >= 2 && l.every((e) => e.getBoundingClientRect().height > 150); }).catch(async () => assert.fail(`they fill the screen: ${await people()}`));
  await state('idle'); await page.waitForTimeout(700);
  const end = await look();
  assert.ok(end.last.people >= 2 && end.paved > 0 && end.seen.z === 1, 'they climbed, the streets they walked are paved, and the whole village is back');
  const bakery = at(end, [end.doors.baker[0], end.doors.baker[1] - 25]);
  await page.waitForFunction(([x, y]) => Mellis.world.def('town').own.look().state === 'idle' && !document.querySelector('.c-moment') && document.elementFromPoint(x, y)?.closest('.town-h, .town-p'), bakery); // nobody of the walk is left in front of it
  await page.mouse.move(...bakery); await page.mouse.down();
  await page.locator('.town-mark').first().waitFor();                        // a finger that stays picks the house up: every plot says so
  await page.mouse.move(...at(end, [end.doors.gardener[0], end.doors.gardener[1] - 20]), { steps: 12 }); await page.mouse.up();
  await page.waitForFunction(([a, b]) => { const q = Mellis.world.def('town').own.look().order; return q[a] === 'gardener' && q[b] === 'baker'; }, [end.order.indexOf('baker'), end.order.indexOf('gardener')]);
});

// ---------- La roda de l'any (games/calendar): daily tear-off, year wheel, full round with miss + village feast finale ----------
test('calendar: daily tear-off (?today=2026-12-31), wheel spin, full round with wrong answer + weak skill + village feast finale', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}games/calendar/index.html?today=2026-12-31`);
  // Daily tear-off shows Dec 30 on top, Dec 31 underneath; tearing reveals Nit de Cap d'Any + 1 day to Cap d'Any 2027
  await page.locator('#tear:not([hidden])').waitFor();
  assert.equal((await page.locator('#yest-num').innerText()).trim(), '30');
  assert.equal((await page.locator('#today-num').innerText()).trim(), '31');
  await page.locator('#yest-sheet').click();
  await page.locator('#tear-after:not([hidden])').waitFor();
  assert.match(await page.locator('#today-feast-pill').innerText(), /Nit de Cap d'Any/);
  assert.match(await page.locator('#countdown-pill').innerText(), /Demà és Cap d'Any/);
  await page.waitForTimeout(400);
  await page.locator('#tear-go').click();
  await page.locator('#levels:not([hidden])').waitFor();

  // Turn the wheel to January (Sant Antoni) and check village backdrop updates
  await page.locator('#wheel-next').click();
  assert.equal(await page.evaluate(() => window.__calendar().pageM), 0);
  assert.match(await page.locator('#village-feast').innerText(), /Sant Antoni/);

  // Play a full Level 4 (clothesline order 3 dates/feasts) round with 1 wrong answer -> progressive village -> full-screen interactive finale -> 2 stars
  await page.locator('.level[data-level="4"]').click();
  await page.locator('#order-box:not([hidden])').waitFor();
  await page.locator('#play-village:not([hidden])').waitFor();
  let missedOnce = false;
  for (let i = 0; i < 6; i++) {
    await page.waitForFunction((d) => { const s = window.__calendar(); return s.done === d && !s.busy; }, i, { timeout: 6000 });
    await page.waitForTimeout(240);
    const { right } = await page.evaluate(() => { const q = window.__calendar().q; return { right: q.right }; });
    if (!missedOnce) {
      missedOnce = true;
      const wrong = [right[2], right[1], right[0]];
      for (const cid of wrong) await page.locator(`#order-bank button[data-cid="${cid}"]`).click();
      await page.locator('#order-check').click();
      await page.waitForFunction(() => !window.__calendar().busy, null, { timeout: 5000 });
      assert.equal(await page.locator('#hearts .lost').count(), 1, 'wrong order breaks a heart');
      assert.ok(await page.evaluate(() => Object.keys(window.__calendar().weakMap).length >= 1), 'miss saved to mellis.calendar.weak');
      for (let k = 0; k < 3; k++) await page.locator('#order-slots button[data-slot="0"]').click();
      await page.waitForTimeout(200);
    }
    for (const cid of right) await page.locator(`#order-bank button[data-cid="${cid}"]`).click();
    await page.locator('#order-check').click();
  }
  // Full-screen interactive Feast Finale opens before the win box and tapping a character makes THAT character react!
  await page.locator('#finale:not([hidden])').waitFor({ timeout: 6000 });
  assert.equal(await page.locator('#finale-art svg.finale-svg').count(), 1, 'full-screen bespoke month feast theatre');
  await page.locator('#finale-art .fin-actor[data-actor="full"]').click({ force: true });
  assert.ok(await page.locator('#finale-bursts .f-burst').count() >= 1, 'tapping a character in the feast spawns bursts');
  await page.locator('#finale-go:not([hidden])').waitFor({ timeout: 3000 });
  await page.locator('#finale-go').click();
  await page.locator('#win:not([hidden])').waitFor({ timeout: 4000 });
  assert.equal(await page.locator('#win-stars .stars > span:not(.off)').count(), 2, '2 stars after 1 miss');
  assert.deepEqual(await page.evaluate(() => Mellis.world.parcels('calendar').map((x) => x.level)), [2], 'one parcel for the island, once');
  await onScreen(page, '#world-gift .w-gift', 'the parcel in the win box');
});

test('calendar corner: she turns the year with a finger, takes a friend to another month, and two taps bring its neighbour', { width: 360, height: 640 }, async (page) => {
  await page.goto(`${URL_}world/index.html?fixture=1&land=double&corner=calendar&levels=222222222222&at=2026-01-20T12:00#calendar`);
  const turn = () => page.evaluate(() => +document.querySelector('.yw-back').style.transform.match(/rotate\((.*?)deg/)[1]), still = (n) => page.waitForFunction((m) => Math.abs(+document.querySelector('.yw-back').style.transform.match(/rotate\((.*?)deg/)[1] + m * 30) < 0.01, n);
  const at = async (id) => { const b = await page.locator(`#stage [data-prize=${id}]`).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2, b.width]; };
  await still(0);
  await page.waitForFunction(() => document.querySelector('#stage [data-prize=dimoni]').getBoundingClientRect().width >= 110);   // big at the top (it grows as it arrives)
  // a slow drag to the left: the next month, and it stops in it
  await page.mouse.move(250, 470); await page.mouse.down(); await page.mouse.move(150, 470, { steps: 12 }); await page.waitForTimeout(160); await page.mouse.up();
  await still(1);
  // a flick: several months go by
  await page.mouse.move(300, 470); await page.mouse.down(); await page.mouse.move(100, 470, { steps: 3 }); await page.mouse.up();
  await page.waitForTimeout(3500);
  assert.ok(await turn() < -75, 'it goes on turning by itself');
  // the ice cream of July goes up with the finger, the year turns under it at the edge, and in winter it wears a hat
  await page.locator('[data-sign="6"]').evaluate((e) => e.click());
  await page.waitForFunction(() => Math.abs((+document.querySelector('.yw-back').style.transform.match(/rotate\((.*?)deg/)[1] + 180) % 360) < 0.01);
  const [x, y] = await at('gelat');
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y - 60, { steps: 6 }); await page.mouse.move(345, y - 60, { steps: 6 });
  await page.waitForFunction(() => { const d = +document.querySelector('.yw-back').style.transform.match(/rotate\((.*?)deg/)[1]; return Math.round((((-d / 30) % 12) + 12) % 12) === 11; }, null, { timeout: 8000 });
  await page.mouse.move(180, y - 60, { steps: 4 }); await page.mouse.up();
  await page.locator('.w-say').waitFor();
  assert.ok(await page.evaluate(() => [11, 0].includes(Mellis.world.get('calendar', 'at', {}).gelat)), 'it stays in winter');
  assert.equal(await page.locator('.yw-f:has([data-prize=gelat]) .yw-wear').count(), 1);
  // two taps: together with a neighbour of the year · the feast: everybody, and back home
  await page.goto(`${URL_}world/index.html?fixture=1&land=double&corner=calendar&levels=222222222222&at=2026-04-20T12:00#calendar`);
  await still(3);
  const drac = page.locator('#stage [data-prize=drac]');
  await drac.click(); await page.waitForTimeout(300); await drac.click();
  await page.locator('.w-say', { hasText: 'Draquet' }).waitFor();
  await page.waitForTimeout(5000);
  await page.locator('.yw-party').click();
  await page.waitForFunction(() => document.querySelectorAll('.yw-f:not(.off)').length === 12);
  await page.locator('.yw-party').click();
  await page.waitForFunction(() => document.querySelectorAll('.yw-f:not(.off)').length < 8);
});

test('calendar: tear-off, wheel picker, all 5 levels and the finales fit at 360×640 with 130% text and on a tablet', { width: 360, height: 640, text: 130, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}games/calendar/index.html?today=2028-02-29&tear=1`);
  await fits(page, [...TOP, '#yest-sheet', '#tear-bubble'], 'calendar tear 130%');
  await page.locator('#yest-sheet').click();
  await page.locator('#tear-after:not([hidden])').waitFor();
  await fits(page, [...TOP, '#countdown-pill', '#tear-go'], 'calendar tear after 130%');
  await page.waitForTimeout(400);
  await page.locator('#tear-go').click();
  await fits(page, [...TOP, '#year-wheel', '#levels .level'], 'calendar picker 130%');

  // Check every level toy fits without horizontal overflow at 360×640 130% text
  for (const lvl of [1, 2, 3, 4, 5]) {
    await page.evaluate((l) => window.__calendar().start(l), lvl);
    await fits(page, [...TOP, '#bubble'], `calendar L${lvl} 130%`);
  }
  // Every month finale covers 100% of #finale-stage at 360x640, 390x844 and 1280x720 with zero height jump when #finale-go appears!
  for (const [w, h] of [[360, 640], [390, 844], [1280, 720]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(() => { const c = window.__calendar(); c.start(1); c.setMonth(0); c.openFinale(); });
    const hBefore = await page.locator('#finale-stage').evaluate((el) => Math.round(el.getBoundingClientRect().height));
    await page.locator('#finale-go:not([hidden])').waitFor({ timeout: 3000 });
    const hAfter = await page.locator('#finale-stage').evaluate((el) => Math.round(el.getBoundingClientRect().height));
    assert.equal(hAfter, hBefore, `calendar finale ${w}x${h}: stage jumped ${hBefore} -> ${hAfter}`);
    for (let m = 0; m < 12; m++) {
      await page.evaluate((m) => { const c = window.__calendar(); c.start(1); c.setMonth(m); c.openFinale(); }, m);
      const cov = await page.evaluate(() => {
        const st = document.getElementById('finale-stage');
        const bg = document.querySelector('#finale-art .fin-bg-fill');
        const sr = st.getBoundingClientRect();
        const bw = parseFloat(getComputedStyle(st).borderLeftWidth) || 0;
        const br = bg.getBoundingClientRect();
        return {
          l: br.left - (sr.left + bw), r: (sr.right - bw) - br.right,
          t: br.top - (sr.top + bw), b: (sr.bottom - bw) - br.bottom,
        };
      });
      assert.ok(cov.l <= 1 && cov.r <= 1 && cov.t <= 1 && cov.b <= 1, `calendar finale ${w}x${h} m=${m}: gap ${JSON.stringify(cov)}`);
    }
  }
});

// ---------- Teatre de titelles: saved data compatibility, marionette multi-touch, full play to opening night & screen sizes ----------
test('puppets: saved data opens intact, two-finger marionettes move, full play with a miss reaches opening night', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  const saved = [
    {
      id: 1700000001,
      puppet: { colour: 'pink', eyes: 'lashes', hair: 'pigtails', extra: 'bow', costume: 'backpack' },
      me: { name: 'Lola', age: 7, colour: 'pink', like: 'pizza', dislike: 'onions', pet: 'cat', can: 'dance' },
      stickers: 3,
      units: { u1: 3, u2: 1 },
    },
    {
      id: 1700000002,
      puppet: { colour: 'blue', eyes: 'googly', hair: 'spiky', extra: 'crown' },
      me: { name: 'Mia', age: 7, colour: 'blue', like: 'ice cream', dislike: 'broccoli', pet: 'dog', can: 'climb' },
      stickers: 1,
      units: { u1: 2 },
    },
  ];
  await page.addInitScript((profs) => {
    localStorage.setItem('mellis.puppets', JSON.stringify(profs));
    // Simulate no microphone so the full play proves no-mic fallback works end to end
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(new Error('NotAllowedError')) }, configurable: true });
  }, saved);
  await page.goto(`${URL_}games/puppets/index.html`);
  await page.locator('#cards .card').first().waitFor();
  // Saved puppets, names, stickers, costumes and stamps open exactly as before
  assert.equal(await page.locator('#cards .c-name').nth(0).textContent(), 'Lola', 'first saved puppet name');
  assert.equal(await page.locator('#cards .c-name').nth(1).textContent(), 'Mia', 'second saved puppet name');
  assert.equal(await page.locator('#cards .c-stickers').nth(0).textContent(), '⭐⭐⭐', 'saved golden stickers');

  // Edit screen preserves unlocked backpack costume and All about me text
  await page.locator('[data-edit="0"]').click();
  await page.locator('#build:not([hidden])').waitFor();
  assert.equal(await page.locator('#build-pickers [data-part="costume"][data-v="backpack"].on').count(), 1, 'unlocked costume preserved');
  await page.locator('#build-next').click();
  await page.locator('#about:not([hidden])').waitFor();
  assert.ok((await page.locator('#name-box').textContent()).includes('Lola'), 'All about me name preserved');

  // Two-finger marionette physics: drag BOTH puppets simultaneously + jump + bow
  await page.goto(`${URL_}games/puppets/index.html?screen=freestage`);
  await page.locator('#free-stage-box .m-actor').first().waitFor();
  const phys = await page.evaluate(async () => {
    const st = document.getElementById('free-stage-box');
    const r = st.getBoundingClientRect();
    const fire = (type, id, nx, ny) => st.dispatchEvent(new PointerEvent(type, {
      pointerId: id, pointerType: 'touch', isPrimary: id === 1, bubbles: true, cancelable: true,
      clientX: r.left + r.width * nx, clientY: r.top + r.height * ny,
    }));
    // frame by frame until it is seen (a busy machine takes longer), never a fixed time
    const seen = async (what) => { for (const end = performance.now() + 5000; !what() && performance.now() < end;) await new Promise(requestAnimationFrame); };
    const b1 = window.__freeStage.getState('p1'), b2 = window.__freeStage.getState('p2'), m1 = {}, m2 = {};
    fire('pointerdown', 1, 0.32, 0.65);
    fire('pointerdown', 2, 0.70, 0.65);
    fire('pointermove', 1, 0.16, 0.62);
    fire('pointermove', 2, 0.86, 0.28);
    await seen(() => {
      const a = window.__freeStage.getState('p1'), b = window.__freeStage.getState('p2');
      Object.assign(m1, { grabbed: a.grabbed, x: a.x, legL: Math.max(m1.legL || 0, Math.abs(a.legL)) });
      Object.assign(m2, { grabbed: b.grabbed, x: b.x, jumpY: Math.min(m2.jumpY || 0, b.jumpY) });
      return m1.x < b1.x - 0.02 && m2.x > b2.x + 0.02 && m1.legL > 2 && m2.jumpY < -0.02;
    });
    fire('pointerup', 1, 0.16, 0.62);
    fire('pointerup', 2, 0.86, 0.28);
    fire('pointerdown', 3, 0.22, 0.65);
    await seen(() => window.__freeStage.getState('p1').bow > 0.3);
    const bow = window.__freeStage.getState('p1');
    fire('pointerup', 3, 0.22, 0.65);
    return { b1, b2, m1, m2, bow };
  });
  assert.ok(phys.m1.grabbed && phys.m2.grabbed, 'two fingers grab both puppets at once');
  assert.ok(phys.m1.x < phys.b1.x - 0.02 && phys.m2.x > phys.b2.x + 0.02, 'both puppets move simultaneously');
  assert.ok(phys.m1.legL > 2, 'legs swing when walking');
  assert.ok(phys.m2.jumpY < -0.02, 'flick up jumps the puppet');
  assert.ok(phys.bow.bow > 0.3, 'holding makes the puppet bow');

  // Lobby shows saved unit stamps (u1 has 3 stamps + unlocked costume, u2 has 1 stamp) and all 4 plays
  await page.locator('#free-back').click();
  await page.locator('#units:not([hidden])').waitFor();
  assert.equal(await page.locator('#plays-list .play-card').count(), 4, 'four plays on the theatre door');
  await page.locator('#tab-units').click();
  assert.equal(await page.locator('.unit[data-u="u1"] .stamp.on').count(), 3, 'saved u1 stamps intact');
  assert.equal(await page.locator('.unit[data-u="u1"] .u-costume.won').count(), 1, 'saved u1 costume unlocked');
  assert.equal(await page.locator('.unit[data-u="u2"] .stamp.on').count(), 1, 'saved u2 stamp intact');

  // Full play (The Enormous Turnip): Casting -> Rehearsal (word gloss, option 🔊, 💡 help, 1 miss) -> Perform (no-mic WITH finger motion saved!) -> Opening Night -> Poster Win
  await page.locator('#tab-plays').click();
  await page.locator('.pc-go[data-play-id="turnip"]').click();
  await page.locator('#play-cast:not([hidden])').waitFor();
  assert.ok((await page.locator('#play-cast-grid .cast-card.is-star').count()) >= 2, 'both twins cast by default');
  await page.locator('#play-cast-go').click();
  await page.locator('#play-rehearse:not([hidden])').waitFor();
  // Tap a word in prompt for Catalan help tooltip
  await page.locator('#play-prompt .en-w').first().click();
  await page.locator('#word-gloss:not([hidden])').waitFor();
  assert.ok((await page.locator('#word-gloss').textContent()).includes('padrí'), 'Catalan word-tap gloss appears');
  // D15: Option 🔊 button reads without submitting, 💡 toggle allows word help inside options without submitting
  await page.locator('#play-options .opt-say').first().click();
  assert.equal((await page.evaluate(() => window.__playState().lineIdx)), 0, 'option 🔊 does not submit answer');
  await page.locator('#play-help-toggle').click();
  await page.locator('#play-options .play-opt .en-w').first().click();
  assert.equal((await page.evaluate(() => window.__playState().lineIdx)), 0, '💡 word-help tap in option does not submit');
  await page.locator('#play-help-toggle').click();

  let missedOnce = false;
  for (let i = 0; i < 7; i++) {
    const st = await page.evaluate(() => window.__playState());
    if (!missedOnce) {
      missedOnce = true;
      const wrongIdx = st.opts.findIndex((o) => o !== st.currentLine);
      await page.locator(`#play-options [data-idx="${wrongIdx}"]`).click();
      await page.waitForFunction(() => document.querySelectorAll('#play-hearts .lost').length === 1, null, { timeout: 4000 });
      await page.waitForFunction(() => !document.querySelector('#mellis-rule .ohoh:not([hidden])') && !window.__playState().busy, null, { timeout: 5000 });
    }
    const rightIdx = st.opts.findIndex((o) => o === st.currentLine);
    await page.locator(`#play-options [data-idx="${rightIdx}"]`).click();
    if (i < 6) {
      await page.waitForFunction((n) => window.__playState().lineIdx === n, i + 1, { timeout: 5000 });
    }
  }
  await page.locator('#play-perform:not([hidden])').waitFor({ timeout: 5000 });
  // Trigger no-mic fallback, drag a puppet on stage (A3), and advance all 7 lines
  await page.locator('#play-mic').click();
  await page.locator('#play-mic-note:not([hidden])').waitFor();
  await page.evaluate(async () => {
    const st = document.getElementById('play-perf-stage');
    const r = st.getBoundingClientRect();
    const fire = (type, nx, ny) => st.dispatchEvent(new PointerEvent(type, {
      pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true,
      clientX: r.left + r.width * nx, clientY: r.top + r.height * ny,
    }));
    fire('pointerdown', 0.36, 0.72);
    await new Promise((res) => setTimeout(res, 90));
    fire('pointermove', 0.55, 0.72);
    await new Promise((res) => setTimeout(res, 110));
    fire('pointerup', 0.55, 0.72);
  });
  for (let i = 0; i < 7; i++) {
    await page.locator('#play-mic').click();
  }
  const perfState = await page.evaluate(() => window.__playState());
  assert.ok(perfState.takesSummary[0].motionLen > 2, 'A3: finger motion recorded even without microphone');
  await page.locator('#play-start-opening:not([hidden])').waitFor();
  await page.locator('#play-start-opening').click();
  await page.locator('#opening-night:not([hidden])').waitFor();
  await page.locator('#opening-skip').click();
  await page.locator('#poster-win:not([hidden])').waitFor({ timeout: 5000 });
  assert.equal(await page.locator('#poster-win-stars .stars > span:not(.off)').count(), 2, '2 stars after 1 miss');
  const savedPlaysAfterA = await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.puppets.plays') || '{}'));
  assert.equal(savedPlaysAfterA['turnip::1700000001']?.stars, 2, 'A2: play poster saved per play AND per puppet');
  assert.deepEqual(await page.evaluate(() => Mellis.world.parcels('puppets')), [{ prize: 'light', level: 2, from: 0 }], 'one prize of the island for the play');
  await onScreen(page, '#poster-gift .w-gift, #poster-rewatch, #poster-again, #poster-lobby', 'puppets: the end of a play');

  // A1 & A2 regression: switch to Mia, perform pigs, then rewatch Lola's turnip — takesKey must switch cleanly!
  await page.locator('#poster-lobby').click();
  await page.locator('#units-back').click();
  await page.locator('#cards [data-play="1"]').first().click();
  await page.locator('.pc-go[data-play-id="pigs"]').click();
  await page.locator('#play-cast-go').click();
  await page.evaluate(() => { window.__jumpToPerform(); });
  await page.locator('#play-perform:not([hidden])').waitFor();
  await page.evaluate(() => { window.__jumpToOpening(); });
  await page.locator('#opening-night:not([hidden])').waitFor();
  await page.locator('#opening-skip').click();
  await page.locator('#poster-win:not([hidden])').waitFor({ timeout: 5000 });
  await page.locator('#poster-lobby').click();
  await page.locator('#units:not([hidden])').waitFor();
  const savedBoth = await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.puppets.plays') || '{}'));
  assert.ok(savedBoth['turnip::1700000001'] && savedBoth['pigs::1700000002'], 'A2: both twins keep their own shows');
  await page.locator('.pc-watch[data-watch-id="turnip"]').first().click();
  await page.locator('#opening-night:not([hidden])').waitFor();
  const rewatchState = await page.evaluate(() => window.__playState());
  assert.equal(rewatchState.takesKey, 'turnip::1700000001', 'A1: watching play A after play B loads play A, never play B');
  await page.locator('#opening-skip').click();
  await page.locator('#poster-win:not([hidden])').waitFor({ timeout: 5000 });
  assert.equal(await page.evaluate(() => Mellis.world.parcels('puppets').length), 2, 'the film again brings nothing new');
  assert.ok(await page.locator('#poster-gift').isHidden());
});

test('puppets: our theatre: her puppets act, the company works (jobs that mix), the rope closes the show and its poster brings that evening back', { width: 360, height: 640 }, async (page) => {
  const hers = JSON.stringify([{ id: 1700000001, puppet: { colour: 'pink', eyes: 'lashes', hair: 'pigtails', extra: 'bow', costume: 'none' }, me: { name: 'Lola', age: 7, colour: 'pink', like: 'pizza' }, stickers: 3, units: { u1: 3 } }]);
  await page.goto(`${URL_}world/index.html`);
  await page.evaluate((h) => localStorage.setItem('mellis.puppets', h), hers);
  await page.goto(`${URL_}world/index.html?fixture=1&land=double&corner=puppets&n=12&all=2#puppets`);
  await page.locator('.puppets-w[data-ready]').waitFor();
  await page.waitForFunction(() => !Mellis.island.room.busy);
  await onScreen(page, '.puppets-door, .puppets-room, .puppets-rope, .puppets-crew .w-prize', 'our theatre');
  await page.evaluate(() => Mellis.world.set('puppets', 'shown', 1));   // without the finger of the first time, which moves them too
  await page.locator('.puppets-rope').click();
  await page.locator('.puppets-near.puppets-open').waitFor();
  // the camera is near: the stage is the screen, and each one of the company stands round it, where a finger reaches it
  await page.waitForFunction(() => { const s = document.querySelector('.puppets-w').getBoundingClientRect(), h = document.querySelector('.puppets-house').getBoundingClientRect(); return h.width === s.width && h.height > s.height * .6; });
  await page.waitForFunction(() => !document.querySelector('.puppets-moves'));
  await onScreen(page, '.puppets-rope, .puppets-crew .w-prize', 'the show');
  const work = (id) => page.locator(`#stage [data-prize=${id}]`).click();
  await work('rain'); await work('light');
  await page.locator('.puppets-rainbow').waitFor();                     // rain and light at the same time
  assert.equal(await page.locator('.w-chip').count(), 0, 'they work: no trip is offered');
  const x0 = await page.evaluate(() => document.querySelector('.m-actor[data-actor=a0]').getBoundingClientRect().x), at = await page.locator('.m-actor[data-actor=a0]').boundingBox();
  await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2); await page.mouse.down(); await page.mouse.move(at.x + 130, at.y + at.height / 2, { steps: 5 });
  await page.waitForFunction((x) => document.querySelector('.m-actor[data-actor=a0]').getBoundingClientRect().x > x + 30, x0);   // on its strings, after her finger
  await page.mouse.up();
  const show = () => page.locator('.puppets-rope').click(), over = () => page.waitForFunction(() => !document.querySelector('.puppets-near, .puppets-clap'), null, { timeout: 15000 });
  await show(); await over();
  await page.locator('.puppets-room').click();
  await onScreen(page, '.puppets-mirror button, .puppets-head button, [data-who]:nth-child(-n + 4), [data-wear]:nth-child(-n + 4)', 'the dressing room');
  await page.locator('[data-wear=backpack]').click();                   // the costume she won with three shows, on its rail
  await page.locator('[data-shut]').click();
  await show(); await page.locator('.puppets-near').waitFor(); await work('rain'); await work('light');
  await show(); await over();
  const [night] = await page.evaluate(() => Mellis.world.get('puppets', 'nights', []));
  assert.deepEqual([night.c[0], night.j], [{ w: 'p:1700000001', c: 'backpack' }, ['light', 'rain']], 'the evening is kept: who acted, dressed how, and who worked');
  await page.evaluate(() => Mellis.world.set('puppets', 'cast', [{ w: 'fox' }]));
  await page.locator('.puppets-door').click();
  await onScreen(page, '.puppets-bill, .puppets-night, .puppets-head button', 'the door of the theatre');
  await page.locator('.puppets-night').click();
  await page.locator('.puppets-open').waitFor();
  assert.deepEqual(await page.evaluate(() => Mellis.world.get('puppets', 'cast', [])), night.c, 'that evening is on the stage again');
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.puppets')), hers, 'her puppets are only read');
});

test('puppets: marionette stage, plays, and topic packs fit at 360×640 with 130% text', { width: 360, height: 640, text: 130, motion: 'reduce' }, async (page) => {
  await page.addInitScript(() => {
    localStorage.setItem('mellis.puppets', JSON.stringify([
      { id: 1, puppet: { colour: 'pink', eyes: 'lashes', hair: 'pigtails', extra: 'bow' }, me: { name: 'Lola', age: 7, colour: 'pink', like: 'pizza', dislike: 'onions', pet: 'cat', can: 'dance' }, stickers: 1, units: {} },
    ]));
    localStorage.setItem('mellis.puppets.demoSeen', 'true');
  });
  await page.goto(`${URL_}games/puppets/index.html?screen=freestage`);
  await fits(page, [...TOP, '#free-stage-box', '#free-bgs', '#free-rec', '#free-swap', '#free-bow'], 'puppets: free stage 130%');
  await page.goto(`${URL_}games/puppets/index.html?play=goldilocks`);
  await fits(page, [...TOP, '#play-cast-grid', '#play-cast-go'], 'puppets: play cast 130%');
  await page.locator('#play-cast-go').click();
  await fits(page, [...TOP, '#play-reh-stage', '#play-prompt', '#play-options .play-opt'], 'puppets: play rehearse 130%');
  await onScreen(page, '#play-options .play-opt', 'puppets: play options on screen at 130%');
  await page.evaluate(() => window.__jumpToPerform());
  await fits(page, [...TOP, '#play-perf-stage', '#play-perf-line', '#play-mic'], 'puppets: play perform 130%');
  await page.evaluate(() => window.__jumpToOpening());
  await page.locator('#opening-night:not([hidden])').waitFor();
  await page.locator('#opening-skip').click();
  await page.locator('#poster-win:not([hidden])').waitFor({ timeout: 5000 });
  await onScreen(page, '#poster-rewatch, #poster-again, #poster-lobby', 'A4: the 3 buttons of the poster on screen');
});

// ---------- Aprenem: El cos humà ----------
const bodyReady = (page) => page.waitForFunction(() => { const s = window.__body(); return s.won || ((s.waiting || s.gesture) && !s.early) ? s : null; }, null, { timeout: 20000 }).then((h) => h.jsonValue());
test('body: from the map into the machines; a food dragged to the wrong one twice is shown, and the mission ends in its finale with its star', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await page.goto(`${URL_}learn/body/index.html`);
  await page.locator('.door[data-id="5"]').click();
  for (const m of ['engine', 'crane', 'shield', 'water']) { // she feeds the machines, one food at a time
    await page.waitForFunction(() => !document.querySelector('#top > *'));
    await page.locator(`.dish[data-t="${m}"]`).dispatchEvent('pointerdown');
    await page.locator(`.dish.seen[data-t="${m}"]`).waitFor({ state: 'attached' });
    await page.waitForFunction(() => document.querySelector('#top > *')).catch(() => {});
  }
  await page.locator('#go').click();
  const drag = async (kind) => { // with a real finger, from where the thing is now to where it goes
    const at = () => page.evaluate((k) => window.__body.hand()[k], kind), [from] = await at();
    await page.mouse.move(...from); await page.mouse.down();
    const to = (await at())[1];
    await page.mouse.move(...to, { steps: 6 }); await page.mouse.up();
  };
  const first = await bodyReady(page);
  assert.deepEqual([first.place, first.hearts, first.drag], [5, 3, true]);
  await onScreen(page, '#help', 'body: the first question');
  await drag('wrong');
  await page.waitForFunction(() => window.__body().hearts === 2);        // a miss breaks a heart, and shows nothing
  assert.equal(await page.locator('#world .showing').count(), 0);
  await bodyReady(page);
  await drag('wrong');
  await page.waitForFunction(() => window.__body().hearts === 1);        // the second one is done for her, and the mission goes on
  await bodyReady(page);
  await drag('right');
  for (let n = 0, s; !(s = await bodyReady(page)).won; n++) {
    assert.ok(n < 20, 'the mission ends');
    await page.evaluate(() => window.__body.auto());
  }
  assert.equal(await page.locator('#world .star-in').count(), 1, 'one heart left: one star has come down into the finale');
  assert.deepEqual(await page.evaluate(() => [JSON.parse(localStorage['mellis.body.lessons']), Object.keys(JSON.parse(localStorage['mellis.body.stickers'])).length]), [{ 5: 1 }, 2]);
  await onScreen(page, '#again, #gift .w-gift, #to-map', 'body: the end');
  assert.deepEqual(await page.evaluate(() => Mellis.world.parcels('body')), [{ prize: 'hiccup', level: 1, from: 0 }], 'and one parcel for the giant');
  await page.locator('#win.ready #to-map').click();                      // (a finger still tapping the finale chooses nothing)
  await page.locator('.door.lit[data-id="5"]').waitFor();
  await page.locator('[data-in="3"]').dispatchEvent('click');            // touching her chest opens the chest
  await page.waitForFunction(() => window.__body().place === 3);
});
test('body: the map, and every question and line of the unit on the desk, fit at every size', { width: 360, height: 640, motion: 'reduce' }, async (page, ctx) => {
  const size = await ctx.newCDPSession(page);
  for (const [width, height, text, lang] of [[360, 640, 130, 'ca'], [1280, 720, 100, 'es'], [360, 640, 100, 'en']]) {
    await page.setViewportSize({ width, height });
    await size.send('Page.setFontSizes', { fontSizes: { standard: Math.round(16 * text / 100), fixed: 13 } });
    await page.goto(`${URL_}learn/body/index.html`);
    await page.evaluate((l) => window.Mellis.setLang(l), lang);
    await fits(page, [...TOP, '.door', '#for-prize .w-for'], `body: the map ${text} %`);
    await onScreen(page, '.door, #for-prize .w-for', 'body: the eight doors and the prize');
    assert.ok(await page.evaluate(() => [...document.querySelectorAll('.door-n')].every((n) => parseFloat(getComputedStyle(n).fontSize) >= 14)), 'body: the names of the doors, 14 px or more');
    await page.goto(`${URL_}learn/body/index.html?place=6&at=mission`);
    await bodyReady(page);
    assert.deepEqual(await page.evaluate(() => {
      const U = window.BODY_UNIT, S = U.S, L = window.Mellis.lang, out = [], lay = (say, list) => out.push(...window.__body.lay(say, list));
      const longest = (o, n) => Object.entries(o).map(([id, x]) => ({ id: x.id || id, ...x })).sort((a, b) => b.name[L].length - a.name[L].length).slice(0, n);
      U.SPOKEN.forEach((t) => lay([t]));
      U.WONDERS.forEach((w) => lay([w.ask, S[1].how])); lay([S[1].what], U.BOX.slice(0, 4));
      Object.values(U.JOINTS).forEach((j) => lay([j.stuck, S[2].joint])); U.ORDERS.forEach((o) => lay([o.ask, S[2].path])); U.DOING.forEach((d) => lay([d.ask, S[3].pace]));
      U.HELPS.forEach((g) => lay([g.ask], g.opts)); U.SIGNS.forEach((q) => lay([q.ask, S[7].needs])); U.MOMENTS.forEach((m) => lay([m.ask, S[8].feel]));
      return out;
    }), [], `body: ${width}×${height}, ${text} %, ${lang}`);
  }
});
// The giant: her finger puts them inside him, and he sneezes them out (its rules: scripts/test.mjs)
test('body: the giant swallows an inhabitant, another one is taken to the organ she wants, his nose makes him sneeze, and the handkerchief stays', { width: 360, height: 640 }, async (page) => {
  const door = `${URL_}world/index.html?fixture=1&corner=body&levels=211000000000&land=double`, look = () => page.evaluate(() => Mellis.world.def('body').own.look());
  const until = (f, a) => page.waitForFunction(new Function('a', `const s = Mellis.world.def('body').own.look && Mellis.world.def('body').own.look(); return s && (${f})(s, a);`), a, { timeout: 30000 });
  await page.goto(`${door}#body`);
  await page.locator('.body-nose').waitFor();
  await page.waitForTimeout(1200);                                     // the corner has opened
  const mid = async (sel) => { const b = await page.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  await page.mouse.click(...await mid('[data-prize=hiccup]'));
  await until('(s) => s.seats.belly === "hiccup" && !s.busy.length');
  await page.mouse.move(...await mid('[data-prize=microbe]')); await page.mouse.down();
  await page.mouse.move(...await mid('[data-organ=head]'), { steps: 8 }); await page.mouse.up();
  await until('(s) => s.seats.head === "microbe" && !s.busy.length');
  const levels = await page.evaluate(() => JSON.stringify(Mellis.world.read('body')));
  for (let i = 0; i < 3; i++) { await page.locator('.body-nose').dispatchEvent('pointerdown'); await page.locator('.body-nose').dispatchEvent('click'); }
  await until('(s) => s.sneezing');
  await until('(s) => !s.sneezing && !s.busy.length');
  const end = await look();
  assert.deepEqual([end.seats, end.hankies, end.last.inside.sort()], [{}, ['microbe'], ['hiccup', 'microbe']], 'the last one in decides the sneeze; everybody is out again');
  assert.equal(await page.evaluate(() => JSON.stringify(Mellis.world.read('body'))), levels, 'a toy: nothing is won or lost');
  assert.ok(await page.locator('#trip').isHidden() && await page.locator('.pc-box').isHidden(), 'moving is not a tap');
  await page.locator('.body-line [data-kind=microbe]').dispatchEvent('click');
  await until('(s) => s.sneezing && s.last.kind === "microbe"');       // the handkerchief plays it again
});
// ---------- Bons amics (learn/friends/): a whole lesson with a wrong answer and time turned back; what every step shows, in one size check ----------
const FRIENDS_ = `${URL_}learn/friends/index.html`;
const hurry = (page, over = 900) => page.addInitScript((over) => { const wait = window.setTimeout; window.setTimeout = (f, ms, ...a) => wait(f, ms > over ? ms / 8 : ms, ...a); }, over); // what is said takes its time
const kindOf = (page) => page.evaluate(() => (document.getElementById('win').hidden ? document.getElementById('panel').dataset.kind : 'win'));
// one step of a story or a mission, answered well (bad: the first choice is the wrong one)
async function friendly(page, { bad, kind } = {}) {
  kind = kind ?? await kindOf(page);
  const rest = () => page.waitForTimeout(720), tap = (sel) => page.locator(sel).first().click({ timeout: 1500 }).catch(() => {});
  if (kind === 'faces') { await rest(); await tap(`.face[data-a="${await page.evaluate(() => window.__friends().asked)}"]:not(:disabled)`); } else if (kind === 'choices') { await rest(); const c = `.choice[data-a="${bad ? 1 : 0}"]`; await tap(c); await rest(); await tap(c); } else if (kind === 'back-tray') { await rest(); await tap('.wind'); } else if (kind === 'after') { await rest(); await tap('.after .go'); } else if (kind === 'look') { await rest(); await tap(`.fs-pick[data-mood="${await page.evaluate(() => window.__friends().asked)}"]`); } else if (await page.locator('.fs-hand:not([hidden])').count()) { const r = await page.locator('.fs-hand:not([hidden])').first().boundingBox().catch(() => null); if (r) await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); } else if (await page.locator('.hog').count()) await page.waitForTimeout(400); else await page.waitForTimeout(100);
  return kind;
}
test('friends: a lesson with a wrong choice (its consequence, time turned back, chosen again), three friends on the tree kept at once, their prizes, the mission and two stars', { width: 360, height: 640, motion: 'reduce' }, async (page) => {
  await hurry(page);
  await page.addInitScript(() => { if (!localStorage.getItem('mellis.friends.stickers')) localStorage.setItem('mellis.friends.stickers', '{"1-0":1}'); }); // from the old unit
  await page.goto(FRIENDS_);
  assert.equal(await page.locator('.y-corner').count(), 6);
  await page.waitForTimeout(700);
  await page.locator('[data-go="swing"]').click();
  let wrong = 0;
  const seen = new Set();
  for (const end = Date.now() + 90000; Date.now() < end;) {
    const kind = await friendly(page, { bad: !wrong });
    seen.add(kind);
    if (kind === 'choices' && !wrong) { wrong = 1; await page.waitForFunction(() => document.getElementById('panel').dataset.kind === 'back-tray'); assert.equal(await page.evaluate(() => window.__friends().round.misses), 1); await page.waitForTimeout(720); await page.locator('.wind').click(); await page.locator('.choice.tried').waitFor(); }
    if (kind === 'win') break;
  }
  assert.equal(await kindOf(page), 'win');
  await onScreen(page, '#gift .w-gift, #again, #to-yard', 'friends: the end');
  assert.deepEqual(await page.evaluate(() => ['stickers', 'lessons', 'now'].map((k) => JSON.parse(localStorage.getItem(`mellis.friends.${k}`)))), [{ '1-0': 1, '2-0': 1, '2-1': 1, '2-2': 1 }, { 2: 2 }, {}]);
  assert.deepEqual(await page.evaluate(() => { const c = Mellis.world.state().c.friends; return [c.p, c.t, c.w.length]; }), [{ biel: 2, aina: 3, pol: 3 }, null, 3], 'each friend she helped is a prize: two stars where she went wrong once');
  await page.waitForTimeout(700);
  await page.locator('#to-yard').click();
  assert.equal(await page.locator('.y-friend').count(), 3, 'four friends helped: one stays happy in the corner of the lesson, the others are on the tree');
  assert.equal(await page.locator('.next .y-cloud').count(), 1, 'only one cloud glows');
});
for (const [width, height, text, dark] of [[360, 640, 100, false], [360, 640, 130, true]]) {
  test('friends: the yard, the mirror and the longest story fit at every step, the answers on screen', { width, height, text, dark, motion: 'reduce' }, async (page) => {
    await hurry(page);
    await page.goto(FRIENDS_);
    await fits(page, [...TOP, '#ask', '.home-tray button'], 'friends: the yard');
    await onScreen(page, '.y-spot, .y-me, .home-tray button, #for-prize .w-for', 'friends: the yard');
    await page.goto(`${FRIENDS_}?mirror=1`);
    await fits(page, ['#ask', '.face', '.face span'], 'friends: the mirror');
    await onScreen(page, '.face', 'friends: the mirror');
    await page.goto(`${FRIENDS_}?all=1`);
    await onScreen(page, '.y-friend, .home-tray button', 'friends: everybody on the tree');
    await page.goto(`${FRIENDS_}?story=secret`);
    const seen = new Set();
    for (const end = Date.now() + 40000; Date.now() < end && !seen.has('after');) {
      const kind = await kindOf(page);
      if (['faces', 'choices', 'back-tray', 'after'].includes(kind)) { await fits(page, ['#ask', '#tray button'], `friends: ${kind}`); await onScreen(page, '#tray button', `friends: ${kind}`); seen.add(kind); }
      if (kind !== 'after') await friendly(page, { kind, bad: !seen.has('back-tray') });
    }
    assert.deepEqual([...seen].sort(), ['after', 'back-tray', 'choices', 'faces']);
  });
}

await run();
await browser.close();
await server.close();

// The lab on emulated phones (Google Chrome through playwright-core): node scripts/test-phone.mjs
//   node scripts/test-phone.mjs --live <url>   the smoke check of a release that is live (loads, no errors, the service
//                                              worker controls the page with this version's cache, the kit is there)
// As close to a phone as Chrome gets without one: an iPhone (Safari's user agent, 390×844) and an Android phone (Chrome's user
// agent, the floor 360×640), touch only (taps, never a mouse, hover or keyboard). It covers:
// - every game, lesson, and the families page: opens with no errors and fits; a card and home again by tap;
//   a round of potions and a memory board played by tap
// - the install help each phone gets on the families page (the iPhone's Share steps; the browser's own prompt on Android)
// - the notch and the home bar: viewport-fit=cover with simulated safe-area insets, nothing to tap under them
// - the app installed (display-mode standalone; iOS's navigator.standalone): no install offers left
// - the phone on its side: the twins ask to turn it (kit/turn.js), and upright again everything goes on where it was
// Bigger text, updates and offline are in test-browser.mjs.
// What only a real phone can confirm is in docs/PHONE-CHECK.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { faster, pool } from './pool.mjs';
import { serve, ROOT } from './serve.mjs';

let chromium;
try { ({ chromium } = await import('playwright-core')); } catch { console.error('playwright-core is missing: run `npm install` first'); process.exit(1); }

const ID = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).name;
const VERSION = readFileSync(join(ROOT, 'shared/app.js'), 'utf8').match(/const VERSION = '([^']+)'/)[1];
const IOS_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const PHONES = [
  { name: 'iPhone 390×844', ios: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, userAgent: IOS_UA, insets: { top: 47, bottom: 34, left: 0, right: 0 } },
  // the RV Labs floor: the smallest common Android, 360×640 (smaller screens are not supported)
  { name: 'Android 360×640', ios: false, viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, userAgent: ANDROID_UA, insets: { top: 24, bottom: 0, left: 0, right: 0 } },
];

const live = process.argv.includes('--live') ? process.argv[process.argv.indexOf('--live') + 1] : null;
const server = live ? null : await serve();
const URL_ = live || server.url;
const browser = await chromium.launch({ channel: 'chrome' });

const { test, run } = pool(live ? 'test-phone (live)' : 'test-phone', async (name, phone, { sw = false, standalone = false, pace = live ? 1 : 3 } = {}, fn) => {
  const { viewport, userAgent } = phone;
  // a phone's dots (9 for each one of the page) change no size and no place, and GitHub's computer paints them all by hand: only the live check has them
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: live ? phone.deviceScaleFactor : 1, userAgent, isMobile: true, hasTouch: true, locale: 'ca-ES', serviceWorkers: sw ? 'allow' : 'block' });
  const page = await ctx.newPage();
  if (pace !== 1) await faster(ctx, page, pace);
  const errors = [];
  // Chrome's own report when it skips a page-to-page view transition (the page still navigates; no app code takes part)
  // is not an app error: emulated phones resize the viewport mid-navigation.
  const browserNote = (t) => /^Transition was (aborted|skipped)/.test(t);
  page.on('pageerror', (e) => { if (!browserNote(e.message)) errors.push(e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !browserNote(m.text())) errors.push(m.text()); });
  await page.addInitScript(({ standalone, ios }) => {
    try { if (!sessionStorage.getItem('test.init')) { sessionStorage.setItem('test.init', '1'); localStorage.setItem('mellis.muted', '1'); localStorage.setItem('mellis.news.seen', '100'); localStorage.setItem('mellis.news.base', '100'); } } catch (e) { /* ignore */ }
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
  } catch (e) { e.message = `(${phone.name}) ${e.message}`; throw e; } finally { await ctx.close(); }
});

// ---------- helpers ----------
const notIntro = (page) => page.waitForFunction(() => !document.documentElement.classList.contains('kit-intro') && !document.querySelector('.intro'), null, { timeout: 6000 });
async function hub(page) {
  await page.goto(URL_);
  await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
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
        const cut = e.scrollWidth > e.clientWidth + 1;
        if (cut && cs.overflow !== 'visible' && cs.overflowX !== 'auto' && cs.textOverflow !== 'ellipsis') out.push(`${text} is cut (${e.scrollWidth}px in ${e.clientWidth}px)`);
      }
    }
    return out;
  }, selectors);
  assert.deepEqual(bad, [], where);
}
// Nothing to tap under the notch, the rounded corners or the home bar (the page at its top; what stays put, at any time).
// Entrance animations end first; the endless ones (the twins bobbing) are left alone.
// What comes and goes by itself (ants that take half a minute to cross the reserve) is not waited for.
const settle = (page) => page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime < 5000).map((a) => a.finished.catch(() => {}))));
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
  for (const phone of PHONES) {
    test('live: loads, no errors, the service worker serves this version, the kit is there', phone, { sw: true }, async (page) => {
      await hub(page);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 60000 });
      const keys = await page.evaluate(() => caches.keys());
      assert.ok(keys.includes(`${ID}-${VERSION}`), `cache ${ID}-${VERSION} (have ${keys})`);
      const sw = await page.evaluate(() => fetch('sw.js', { cache: 'no-store' }).then((r) => r.text()));
      assert.ok(sw.includes(`'${ID}-${VERSION}'`), 'the live sw.js names this version');
      const kit = await page.evaluate(() => ({ kit: !!window.Kit, version: window.Kit?.VERSION, update: !!window.Kit?.update, season: !!window.Kit?.season, secrets: !!window.Kit?.secrets, foot: !!document.querySelector('.version .kit-ver-name'), app: Mellis.VERSION }));
      assert.deepEqual([kit.kit, kit.update, kit.season, kit.secrets, kit.foot], [true, true, true, true, true], `the kit (${JSON.stringify(kit)})`);
      assert.equal(kit.app, VERSION);
      await page.reload(); // now through the service worker
      await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
      await page.goto(`${URL_}families/index.html`);
      await page.locator('#backup .kit-bk-export, #backup button').first().waitFor({ state: 'attached' });
      console.log(`  ${phone.name}: ${URL_} v${kit.app}, kit ${kit.version}, cache ${keys.join(', ')}`);
    });
  }
  await run();
  await browser.close();
  process.exit();
}

// ---------- every page by tap ----------
for (const phone of PHONES) {
  test('touch: every game and lesson opens and fits, home to its house, the island and families, a round of potions and memory', phone, {}, async (page, { cdp }) => {
    await insets(cdp, phone.insets);
    await hub(page);
    await fits(page, [...TOP, '#mascots', '#greeting', '.wd-play', '.hub-foot .install', '.version'], 'hub');
    await clearOfInsets(page, phone.insets, 'hub');
    await page.locator('#controls .langs [data-lang=es]').tap();
    assert.equal(await page.evaluate(() => document.documentElement.lang), 'es', 'a tap on a flag');
    await page.locator('#controls .langs [data-lang=ca]').tap();
    await page.locator('#mascots .kid-b').tap({ force: true });
    assert.ok(await page.locator('#mascots .kid-b').getAttribute('data-expr'), 'a tap on a twin');
    await page.locator('#news-banner').tap();
    await page.locator('#news-pop:not([hidden])').waitFor();
    await clearOfInsets(page, phone.insets, 'What\'s new', '#news-pop');
    await page.locator('#news-ok').tap();
    const paths = await page.evaluate(() => [...MELLIS_GAMES, ...MELLIS_LEARN].map((g) => g.path));
    for (const path of paths) {
      await page.goto(URL_ + path);
      await page.locator('a.home').waitFor();
      await fits(page, TOP, path);
      await clearOfInsets(page, phone.insets, path);
    }
    await page.locator('a.home').tap(); // the last one: its house (the address of each is checked in scripts/validate.mjs)
    await page.waitForURL(`**/world/index.html#${paths.at(-1).split('/')[1]}`);
    await page.goto(URL_);
    await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
    for (const [door, page2, ready] of [['#world-door', 'world/index.html', '#all'], ['.hub-foot a', 'families/index.html', '#install-btn']]) {
      await page.locator(door).scrollIntoViewIfNeeded();
      await page.locator(door).tap();
      await page.waitForURL(`**/${page2}`);
      await page.locator(ready).waitFor();
      await fits(page, TOP, page2);
      await clearOfInsets(page, phone.insets, page2);
      if (door === '#world-door') { // the first visit to the island is down at its first three houses: ⬅️ goes up to the whole of it, and there it is 🏠
        await page.locator('a.home[data-a11y=back]').waitFor();
        await page.locator('a.home').tap();
        await page.locator('a.home[data-a11y=home]').waitFor();
        await page.waitForTimeout(800); // a second tap at once is a double tap, and stays on the island
      }
      await page.locator('a.home').tap();
      await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
    }
    // a round of potions by tap: the right bottle
    await page.goto(`${URL_}games/potions/index.html`);
    await page.locator('#open-book').tap();
    await page.locator('.level[data-level="1"]').tap();
    await page.locator('#answers .bottle').first().waitFor();
    const q = await page.locator('#question').innerText();
    const [left] = q.replace(/−/g, '-').split('=');
    const answer = String(Function(`return (${left.replace(/[^\d+\- ]/g, '')})`)());
    await page.locator('#answers .bottle', { hasText: new RegExp(`^\\s*${answer}\\s*$`) }).first().tap();
    await page.locator('#mix').tap();
    await page.waitForFunction((q) => document.getElementById('question').innerText !== q, q, { timeout: 5000 });
    // a memory board by tap: a card turns over
    await page.goto(`${URL_}games/memory/index.html`);
    await page.locator('.place[data-place="pairs"]').tap();
    await page.locator('.deck').first().tap();
    await page.locator('#board > *').first().waitFor();
    await fits(page, [...TOP, '.status', '#board'], 'memory: board');
    await page.locator('#board > *').first().tap();
  });
}

// ---------- install help, and the app once installed ----------
for (const phone of PHONES) {
  test('install: the families page gives this phone its own way to install', phone, {}, async (page) => {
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
      assert.match(await page.locator('#install-help').innerText(), /A l'iPhone o l'iPad: tocau Comparteix/, 'the iPhone\'s Share steps');
      await fits(page, ['#install-help', '#install-btn'], 'install help');
    } else {
      await page.waitForFunction(() => window.__prompted === true, null, { timeout: 3000 });
      assert.ok(await page.locator('#install-help').isHidden(), 'the browser\'s own prompt, no steps');
      await page.goto(URL_);
      await page.locator('#wd-houses .wd-pin').first().waitFor({ state: 'attached' });
      await page.waitForFunction(() => !document.getElementById('install').hidden, null, { timeout: 3000 });
    }
    // Without a prompt (Firefox, Samsung's other modes…) Android gets the browser-menu steps.
    if (!phone.ios) {
      const help = await page.evaluate(() => Mellis.installHelp());
      assert.match(help, /Obriu el menú del navegador/, 'the browser-menu steps');
    }
  });
  test('installed: in display-mode standalone, no install offer anywhere', phone, { standalone: true }, async (page) => {
    await page.goto(`${URL_}families/index.html`);
    await page.locator('#backup-panel').waitFor();
    assert.ok(await page.evaluate(() => Mellis.standalone()), 'standalone');
    assert.ok(await page.locator('#install-panel').isHidden(), 'no install panel');
    await hub(page);
    assert.ok(await page.locator('#install').isHidden(), 'no install button on the hub');
  });
}

// ---------- the phone on its side ----------
// The screen itself is the kit's and has its tests there. Here, what is the lab's: the twins on it, and time that stands still under it.
test('on its side: the twins ask to turn the phone, no time goes by and a recording waits; upright again the same question, hearts and line', PHONES[1], { pace: 1 }, async (page) => {
  const { width, height } = PHONES[1].viewport;
  const turn = async (rest) => {
    await page.setViewportSize({ width: height, height: width });
    await page.waitForTimeout(300);
    assert.deepEqual(await page.evaluate(() => [Kit.turn.up, document.querySelectorAll('dialog.kit-turn .kid').length]), [true, 2], 'the twins ask to turn it');
    await page.waitForTimeout(rest);
  };
  const back = async () => { await page.setViewportSize({ width, height }); await page.waitForTimeout(200); assert.equal(await page.locator('.kit-turn').count(), 0, 'upright: the screen is gone'); };
  await page.addInitScript(() => {
    window.spoken = []; speechSynthesis.speak = (u) => spoken.push(u.text);   // a voice that never ends its line
    window.recs = []; window.MediaRecorder = class extends MediaRecorder { constructor(...a) { super(...a); recs.push(this); } };
    navigator.mediaDevices.getUserMedia = async () => { const c = new AudioContext(), o = c.createOscillator(), d = c.createMediaStreamDestination(); o.connect(d); o.start(); return d.stream; };
  });
  // a miss just given: its 2 s pause is not over when the phone is upright again, however long it was on its side
  await page.goto(`${URL_}games/potions/index.html`);
  await page.locator('#brew').tap();
  await page.locator('#answers .bottle').first().waitFor();
  const look = () => page.evaluate(() => ({ q: document.getElementById('question').textContent, lost: document.querySelectorAll('#hearts .lost').length, busy: __potions().busy, answers: [...document.querySelectorAll('#answers .bottle')].map((b) => b.dataset.n).join() }));
  const right = (await page.evaluate(() => document.getElementById('question').textContent)).split('=')[0].match(/\d+/g).reduce((a, b) => +a + +b);
  await page.locator(`#answers .bottle:not([data-n="${right}"])`).first().tap();
  await page.locator('#mix').tap();
  await page.locator('#hearts .lost').waitFor();
  const missed = await look();
  assert.deepEqual([missed.lost, missed.busy], [1, true]);
  await turn(2500);
  assert.deepEqual(await look(), missed, 'nothing moves under it');
  await back();
  assert.deepEqual(await look(), missed, 'the same question, the same hearts, and the pause goes on');
  await page.waitForFunction(() => !__potions().busy, null, { timeout: 5000 });
  assert.equal((await look()).lost, 1);
  // a line only the phone can say (a name in it) is said again from its start
  await page.evaluate(() => { Mellis.setMuted(false); spoken.length = 0; Mellis.speak('Hola, Ona!', 'ca'); });
  await turn(0); await back();
  assert.deepEqual(await page.evaluate(() => spoken), ['Hola, Ona!', 'Hola, Ona!']);
  // reading aloud: the recording waits, and she goes on
  await page.goto(`${URL_}games/reading/index.html`);
  await page.locator('.book[data-id="dragon"]').tap();
  await page.locator('#mic').tap();
  await page.waitForFunction(() => window.recs[0]?.state === 'recording');
  await turn(0);
  assert.deepEqual(await page.evaluate(() => recs.map((r) => r.state)), ['paused'], 'nothing is recorded under it');
  await back();
  await page.locator('#mic').tap();
  await page.waitForFunction(() => recs.length === 1 && recs[0].state === 'recording');
});
await run();
await browser.close();
await server.close();

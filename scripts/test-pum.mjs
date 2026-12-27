// Play a whole song by touch. Advance the shared audio clock between beats so
// the four-minute performance can run in a few seconds without game test hooks.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
import { serve, ROOT } from './serve.mjs';
import phrases from '../speech/phrases.mjs';

const server = await serve();
const browser = await chromium.launch({ channel: 'chrome' });
const key = 'mellis.pop-pam-pum.records';
const toRecord = new Set(phrases({ root: ROOT }).es.flatMap(createRequire(import.meta.url)('../kit/speech.js').sentences));

async function play(width, height, font, locale, colorScheme, bpm) {
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: true, isMobile: true, locale, colorScheme,
    reducedMotion: colorScheme === 'dark' ? 'reduce' : 'no-preference', serviceWorkers: 'block',
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(20000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: font } });
  const family = locale === 'en' ? ['Eva', 'Violeta', 'Marc'] : [];
  await page.addInitScript(names => {
    localStorage.setItem('mellis.muted', '1');
    localStorage.setItem('mellis.passport.family', JSON.stringify(names.map((name,i) => ({name, e: i === 2 ? '👨' : '👧'}))));
  }, family);
  await page.goto(server.url + 'games/pop-pam-pum/index.html');
  assert.equal(await page.evaluate(() => Mellis.lang), locale);
  if (locale === 'es') {
    await page.evaluate(() => {
      const speak = Mellis.speak;
      window.spoken = [];
      Mellis.speak = (line, ...args) => {
        spoken.push(...Kit.speech.sentences(Mellis.spoken(line)));
        speak(line, ...args);
      };
    });
  }
  const tap = selector => page.locator(selector).first().tap();
  async function check(screen) {
    await page.locator(`[data-screen="${screen}"]`).waitFor();
    const bad = await page.evaluate(() => {
      const bad = [];
      if (document.documentElement.scrollWidth > innerWidth || scrollY) bad.push('page overflow or scroll');
      for (const el of document.querySelectorAll('button, .job, .track, .beat, h3')) {
        const r = el.getBoundingClientRect();
        if (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < -1 || (el.closest('main') && el.scrollWidth > el.clientWidth + 2))
          bad.push([el.id || el.className, r.left, r.right, r.bottom, el.scrollWidth, el.clientWidth]);
      }
      return bad;
    });
    assert.deepEqual(bad, [], `${screen} at ${width}×${height}, ${font}px, ${locale}`);
  }
  await check('home');
  if (family.length) assert.deepEqual(await page.locator('.person').allTextContents(), family);
  await tap('#say');
  if (bpm === 90) await tap('#speed');
  await tap('#start');
  await check('edit');
  assert.equal(await page.locator('.beat').first().innerText(), '👏');
  await tap('#pause');
  await page.evaluate(() => {
    const start = AudioBufferSourceNode.prototype.start;
    window.taps = [];
    AudioBufferSourceNode.prototype.start = function (when) { taps.push(this.buffer.duration); start.call(this, when); };
    Mellis.setMuted(false);
  });
  await tap('.beat');
  assert.deepEqual(await page.evaluate(() => taps.map(t => Math.round(t * 100))), [19]);
  await page.evaluate(() => Mellis.setMuted(true));
  await tap('#pause');
  await tap('#next');
  await check('edit');
  await tap('#back');
  assert.equal(await page.locator('.beat').first().getAttribute('aria-pressed'), 'false');
  await tap('#next');
  await tap('[data-step="2"]');
  await tap('#next');
  await tap('[data-step="2"]');
  await check('edit');
  await page.evaluate(() => {
    const ac = Mellis.audio();
    window.clock = ac.currentTime;
    window.notes = [];
    Object.defineProperty(ac, 'currentTime', { get: () => window.clock });
    AudioBufferSourceNode.prototype.start = function (when) { window.notes.push([when, this.buffer.duration]); };
  });
  const advance = seconds => page.evaluate(async s => {
    window.clock += s;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }, seconds);
  await tap('#next');
  await advance(.1);
  await check('play');
  const step = 60 / bpm;
  await advance(4 * step);
  assert.equal(await page.locator('.beat.lit').innerText(), '1');
  await advance(2 * step);
  assert.deepEqual(await page.locator('#hits span').allTextContents(), ['👏','🥁','🦶']);
  await check('play');
  await advance(62 * step);
  assert.equal(await page.locator('#hits').innerText(), '🦶', 'keep the cue through the fade');
  assert.equal(await page.locator('#prompt').innerText(), {ca:'Ara vosaltres!', es:'¡Ahora vosotros!', en:'Your turn!'}[locale]);
  await tap('#keep');
  assert.equal(await page.locator('#keep').getAttribute('aria-pressed'), 'true');
  await advance(32 * step);
  for (let turn = 0; turn < 3; turn++) {
    await check('pass');
    assert.equal(await page.locator('.person').getAttribute('class'), 'person p' + turn);
    await tap('#conduct');
    await advance(.1);
    await check('conduct');
    for (const [i, symbol] of ['🐭', '🦖', '🧊'].entries()) {
      await tap(`[data-cue="${i}"]`);
      assert.equal(await page.locator('#gesture').innerText(), symbol);
    }
    await tap('[data-cue="2"]');
    await advance(30 - step);
    assert.equal(await page.locator('#time').innerText(), '1 s');
    await advance(step);
  }
  await check('finale');
  await page.locator('.shades').waitFor();
  await advance(.1 + 28 * step);
  await page.locator('[data-phase=roll]').waitFor();
  const roll = await page.evaluate(() => notes.slice(-6));
  assert.ok(Math.abs(roll[5][0] - roll[0][0] - step * 5 / 6) < .001, 'six taps in the drumroll');
  const before = await page.evaluate(() => notes.length);
  await advance(4 * step + .01);
  await page.locator('#pum.point').waitFor();
  await check('finale');
  await advance(7 * step);
  assert.equal(await page.evaluate(() => notes.length), before, 'live ending');
  await advance(step);
  await check('bow');
  assert.ok(await page.evaluate(n => notes.length >= n + 10, before), 'applause');
  await advance(.1 + 3 * step);
  await check('choose');
  assert.equal(await page.locator('[data-cover]').count(), 3);
  const cover = Number(await page.locator('[data-cover]').first().getAttribute('data-cover'));
  await tap('[data-cover]');
  await page.locator('#deck:not(.dropping) .platter').waitFor();
  await check('encore');
  if (family.length) assert.deepEqual(await page.locator('#label .person').allTextContents(), family);
  const take = await page.evaluate(() => notes.slice(-2).map(([, duration]) => duration));
  assert.ok(take[0] < .1 && take[1] > .4, 'first beat plays the saved bass and pulse');
  await advance(4 * step + .1);
  await check('album');
  assert.match(await page.locator('#total').innerText(), /1\/12/);
  assert.deepEqual(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key), [{cover, patterns: [4,14,5], bpm}]);
  if (locale === 'es') assert.deepEqual((await page.evaluate(() => spoken)).filter((s) => !toRecord.has(s)), [], 'every Spanish prompt is in the list to record');
  await page.reload();
  assert.equal(await page.locator('.person').first().getAttribute('class'), 'person p1');
  await tap('#album');
  await tap('[data-song]');
  await check('replay');
  assert.equal(await page.locator('.hit').count(), 6);
  await tap('#back');
  await tap('#home');
  await check('home');
  assert.deepEqual(errors, []);
  await page.close();
}

try {
  // the floor, the biggest text, a tablet lying down; the three languages, light and dark
  await Promise.all([[360,640,16,'ca','light',72], [390,844,26,'es','light',90], [1280,720,16,'en','dark',72]].map(args => play(...args)));
  console.log('Pop, pam, pum! Touch, clock, finale, collection and replay passed.');
} finally {
  await browser.close();
  await server.close();
}

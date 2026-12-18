// Play a whole song by touch. Advance the shared audio clock between beats so
// the four-minute performance can run in a few seconds without game test hooks.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';

const server = await serve();
const browser = await chromium.launch({ channel: 'chrome' });
const key = 'mellis.pop-pam-pum.records';

async function play(width, height, font, locale, colorScheme, bpm) {
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: true, isMobile: true, locale, colorScheme,
    reducedMotion: colorScheme === 'dark' ? 'reduce' : 'no-preference', serviceWorkers: 'block',
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(4000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: font } });
  await page.addInitScript(() => localStorage.setItem('mellis.muted', '1'));
  await page.goto(server.url + 'games/pop-pam-pum/index.html');
  assert.equal(await page.evaluate(() => Mellis.lang), locale);
  if (locale === 'es') {
    await page.evaluate(async () => {
      await Kit.speech.load();
      const speak = Mellis.speak;
      window.unrecorded = [];
      Mellis.speak = (line, ...args) => {
        if (!Kit.speech.has(line, 'es')) unrecorded.push(line);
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
  await tap('#say');
  if (bpm === 90) await tap('#speed');
  await tap('#start');
  await check('edit');
  await tap('.beat');
  await tap('#pause');
  await tap('#pause');
  await tap('#next');
  await check('edit');
  await tap('#back');
  assert.equal(await page.locator('.beat').first().getAttribute('aria-pressed'), 'false');
  await tap('#next');
  await tap('#next');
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
  await advance(64 * step);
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
  await advance(.09 + 28 * step);
  const roll = await page.evaluate(() => notes.slice(-6));
  assert.ok(Math.abs(roll[5][0] - roll[0][0] - step * 5 / 6) < .001, 'six taps in the drumroll');
  const before = await page.evaluate(() => notes.length);
  await advance(4 * step + .01);
  await page.locator('#pum.point').waitFor();
  await advance(8 * step);
  assert.equal(await page.evaluate(() => notes.length), before, 'live ending');
  await check('choose');
  assert.equal(await page.locator('[data-cover]').count(), 3);
  const cover = Number(await page.locator('[data-cover]').first().getAttribute('data-cover'));
  await tap('[data-cover]');
  await check('album');
  assert.deepEqual(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key), [{cover, patterns: [4,10,1], bpm}]);
  if (locale === 'es') assert.deepEqual(await page.evaluate(() => unrecorded), [], 'Spanish prompts have clips');
  await page.reload();
  await page.addScriptTag({ url: server.url + 'shared/rewards.js' });
  assert.equal(await page.evaluate(() => MELLIS_REWARDS.read('pop-pam-pum').have), 1);
  assert.equal(await page.locator('.person').first().getAttribute('class'), 'person p1');
  await tap('#album');
  await tap('[data-song]');
  await check('replay');
  assert.equal(await page.locator('.hit').count(), 4);
  await tap('#back');
  await tap('#home');
  await check('home');
  assert.deepEqual(errors, []);
  await page.close();
}

try {
  for (const args of [
    [360,640,16,'ca','light',72], [390,844,16,'en','dark',90],
    [360,640,21,'es','dark',72], [390,844,26,'ca','light',90],
    [640,360,16,'en','light',72], [844,390,16,'es','dark',90],
    [412,915,16,'es','light',72],
  ]) await play(...args);
  console.log('Pop, pam, pum! Touch, clock, finale, collection and replay passed.');
} finally {
  await browser.close();
  await server.close();
}

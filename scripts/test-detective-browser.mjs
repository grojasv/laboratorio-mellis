// The real detective screens, storage, touch controls and Mellis round in Chrome.
// Give puzzles two test controls to exercise every transition independently of puzzle choice.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';

const server = await serve();
const browser = await chromium.launch({ channel: 'chrome' });

async function game(width, height, colorScheme, locale, play, solved = 0) {
  const ctx = await browser.newContext({
    viewport: { width, height }, colorScheme, locale, reducedMotion: 'reduce',
    isMobile: true, hasTouch: true, serviceWorkers: 'block',
  });
  const errors = [];
  try {
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, route => route.fulfill({ contentType: 'text/css', body: '' }));
    const page = await ctx.newPage();
    page.setDefaultTimeout(5000);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.addInitScript(n => {
      localStorage.setItem('mellis.muted', '1');
      if (n && !localStorage.getItem('mellis.detective.solved')) {
        localStorage.setItem('mellis.detective.solved', String(n));
        localStorage.setItem('mellis.detective.caught', JSON.stringify([{ s: { animal: '🐼' }, item: '🎂', g: 1 }]));
      }
    }, solved);
    await page.goto(server.url + 'games/detective/index.html');
    assert.deepEqual(errors, [], 'loading detective');
    await page.evaluate(() => {
      const make = DCases.make;
      DCases.make = (...args) => (window.latest = make(...args));
      DPuzzles.mount = (el, { id, win, wrong }) => {
        el.innerHTML = '<button id="hit">✓</button><button id="miss">✗</button>';
        el.dataset.puzzle = id;
        el.querySelector('#hit').onclick = () => win();
        el.querySelector('#miss').onclick = async () => {
          const result = await wrong();
          if (result.reveal) win();
        };
        return () => el.replaceChildren();
      };
    });
    await play(page);
    assert.deepEqual(errors, [], 'detective browser errors');
  } catch (e) {
    throw new Error([width + '×' + height, colorScheme, locale, ...errors, e.message].join(' — '), { cause: e });
  } finally { await ctx.close(); }
}

// Check before Playwright has a chance to scroll a control into view.
async function fits(page, selector) {
  await page.locator(selector).first().waitFor();
  const problems = await page.evaluate(sel => {
    const bad = [];
    if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('horizontal overflow');
    for (const el of document.querySelectorAll(sel)) {
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height || box.left < -1 || box.right > innerWidth + 1 ||
          box.top < -1 || box.bottom > innerHeight + 1) {
        bad.push([el.id || el.className, box.left, box.top, box.right, box.bottom]);
      }
    }
    return bad;
  }, selector);
  assert.deepEqual(problems, [], selector + ' should fit without scrolling');
}

async function tap(page, selector) {
  await fits(page, selector);
  await page.locator(selector).first().tap();
}

const current = page => page.evaluate(() => window.latest);
const progress = page => page.evaluate(() => ['solved', 'gold'].map(k => Number(localStorage.getItem('mellis.detective.' + k))));
const pins = '.pin:not(.found)';

async function solve(page, team) {
  const round = await current(page);
  const [before] = await progress(page);
  const puzzles = [];
  for (let i = 0; i < round.clues.length; i++) {
    if (team) {
      assert.ok(await page.locator('#book').isHidden());
      assert.ok((await page.locator('#view h2').innerText()).endsWith(String(1 + i % 2)));
      if (i === 0) {
        await tap(page, '#back');
        await tap(page, '#resume');
      }
      await tap(page, '#pass');
      assert.equal(await page.locator('#active .twin').getAttribute('data-twin'), String(1 + i % 2));
      assert.equal(await page.locator('#suspects, .pin.found').count(), 0, 'keep clues private');
    }
    assert.equal(await page.locator(pins).count(), round.clues.length - i);
    const clue = round.clues[Number(await page.locator(pins).first().getAttribute('data-id'))];
    await tap(page, pins);
    if (team) assert.equal(await page.locator('#active .twin').getAttribute('data-twin'), String(1 + i % 2));
    puzzles.push(await page.locator('#hit').evaluate(el => Number(el.parentElement.dataset.puzzle)));
    await tap(page, '#hit');
    if (team) assert.equal(await page.locator('#active .twin').getAttribute('data-twin'), String(1 + i % 2));
    assert.equal(await page.locator('#view h2').textContent(), clue.text[await page.evaluate(() => Mellis.lang)]);
    await tap(page, '#next');
    if (i === 1 && before === 4) {
      await tap(page, '#back');
      await tap(page, '#resume');
      await tap(page, '#unlock');
      const bonus = await page.locator('#hit').evaluate(el => Number(el.parentElement.dataset.puzzle));
      assert.ok(!round.clues.some(c => c.puzzle === bonus), 'an extra challenge opens the passage');
      await tap(page, '#hit');
      const next = await page.locator('.painting img').getAttribute('src');
      assert.notEqual(next, 'scenes/' + round.location + '.webp');
    }
  }
  assert.deepEqual(puzzles.sort(), round.clues.map(c => c.puzzle).sort());
  await fits(page, '.person[data-id]');
  assert.equal(await page.locator('.person[data-id]').count(), round.people.length);
  assert.equal(await page.locator('.note, #swap').count(), 0);
  assert.equal(await page.locator('.covered').count(), round.clues.length);
  if (!before) {
    await tap(page, '#book');
    await tap(page, '#replay');
    await tap(page, '#try');
    await page.waitForTimeout(3000);
    assert.equal(await page.locator('.note').count(), 0);
    await page.locator('.note').first().waitFor();
    assert.equal(await page.locator('.note').count(), 1);
    await tap(page, '.person[data-id="0"]');
    await page.waitForTimeout(5200);
    await tap(page, '#back');
    assert.equal(await page.locator('.note').count(), 1);
    await page.locator('.note').nth(1).waitFor({ timeout: 6000 });
    assert.deepEqual(await page.locator('.note').evaluateAll(ns => ns.map(n => n.dataset.id)), ['0','1']);
  }
  await tap(page, '.person[data-id="' + round.answer + '"]');
  await tap(page, '#accuse');
  await fits(page, '#again, #homebase');
  assert.equal(await page.locator('.stars.gold').count(), 1);
  assert.deepEqual(await progress(page), [before + 1, 1]);
}

async function solo(page) {
  await fits(page, '.place[data-id], #random, #gallery, #office');
  assert.equal(await page.locator('.place[data-id]').count(), 6);
  assert.ok(await page.locator('.place img').evaluateAll(imgs => imgs.length === 6 && imgs.every(img => img.naturalWidth)));
  await tap(page, '.place[data-id="bakery"]');
  const round = await current(page);
  assert.equal(round.location, 'bakery');
  assert.equal(await page.locator('#hearts span').count(), 3);
  await tap(page, '#controls [data-lang="en"]');
  assert.ok((await page.locator('#question').textContent()).includes(round.title.en));
  await tap(page, '#back');
  await tap(page, '#resume');
  await tap(page, '#book');
  await tap(page, '.person[data-id="0"]');
  assert.equal(await page.locator('#accuse').count(), 0, 'no accusations without evidence');
  await tap(page, '#cross');
  await tap(page, '.person.out');
  await tap(page, '#cross');
  assert.equal(await page.locator('.person.out').count(), 0);
  await tap(page, '#search');
  await solve(page, false);
  await tap(page, '#homebase');
  await tap(page, '#office');
  assert.equal(await page.locator('.decor:enabled').count(), 1);
  await tap(page, '.decor:enabled');
  await page.reload();
  assert.deepEqual(await progress(page), [1, 1]);
  await tap(page, '#office');
  assert.equal(await page.locator('.decor:enabled').getAttribute('aria-pressed'), 'false');
  await tap(page, '#return');
  await tap(page, '#gallery');
  await tap(page, '.archive .memory');
  assert.ok((await page.locator('#view h2').textContent()).includes(round.title.en));
  assert.ok((await page.locator('#portrait').textContent()).includes(round.people[round.answer].name));
  assert.ok((await page.locator('#view p').textContent()).includes(round.ending.en));
  await tap(page, '#controls [data-lang="ca"]');
  assert.ok((await page.locator('#view p').textContent()).includes(round.ending.ca));
  await tap(page, '#return');
  await tap(page, '#return');
  await fits(page, '#random');

  // Reload removed the stub. Exercise one real minigame by counting the remaining diamonds.
  await page.evaluate(() => {
    const make = DCases.make;
    DCases.make = (...args) => {
      const round = make(...args);
      round.clues[0].puzzle = 14;
      return round;
    };
  });
  await tap(page, '#random');
  await tap(page, '.pin[data-id="0"]');
  await fits(page, '.dp-keys button');
  const puzzle = await page.locator('.dp-scene').innerHTML();
  await tap(page, '.dp-help');
  await tap(page, '.dp-demo button:first-of-type');
  await tap(page, '.dp-demo button:last-of-type');
  assert.equal(await page.locator('.dp-scene').innerHTML(), puzzle);
  const total = Number((await page.locator('.dp-prompt').textContent()).match(/\d+/)[0]);
  const missing = total - await page.locator('.dp-box span').count();
  await page.locator('.dp-keys').getByRole('button', { name: String(missing), exact: true }).tap();
  await fits(page, '#next');
  assert.equal(await page.locator('#hearts .lost').count(), 0);
}

async function pair(page) {
  await tap(page, '.difficulty[data-id="3"]');
  await tap(page, '#team');
  await tap(page, '#random');
  assert.equal((await current(page)).clues.length, 5);
  await solve(page, true);
  const first = await current(page);
  await tap(page, '#again');
  assert.notEqual((await current(page)).id, first.id);
  await fits(page, '#pass');
  assert.equal(await page.locator('.handoff .twin').getAttribute('data-twin'), '2');
}

async function golden(page) {
  await tap(page, '.difficulty[data-id="2"]');
  await tap(page, '#random');
  assert.equal((await current(page)).clues.length, 4);
  await solve(page, false);
  await tap(page, '#homebase');
  await tap(page, '#gallery');
  assert.match(await page.locator('.legacy').textContent(), /🐼.*🎂/);
  assert.equal(await page.locator('.archive .memory').count(), 1);
}

async function restart(page) {
  await tap(page, '#random');
  const first = await current(page);
  await tap(page, pins);
  for (let lost = 1; lost <= 3; lost++) {
    await tap(page, '#miss');
    assert.equal(await page.locator('#hearts .lost').count(), lost);
    await page.locator('#mellis-rule .ohoh').waitFor({ state: 'hidden' });
    if (lost === 1) assert.equal(await page.locator('#next').count(), 0, 'no clue on a first miss');
    if (lost === 2) {
      await tap(page, '#next');
      await tap(page, pins);
    }
  }
  await tap(page, '#mellis-rule .out-btn');
  assert.notEqual((await current(page)).id, first.id);
  assert.deepEqual(await progress(page), [0, 0]);
  assert.equal(await page.locator('#hearts span:not(.lost)').count(), 3);
  assert.equal(await page.locator('.pin.found').count(), 0);
}

try {
  await game(360, 640, 'light', 'ca-ES', solo);
  await game(390, 844, 'dark', 'es-ES', pair);
  await game(360, 640, 'light', 'es-ES', golden, 4);
  await game(640, 360, 'dark', 'en-GB', restart);
  console.log('detective browser: solo, team, golden trail, album, office, puzzle, hearts and restart passed');
} finally {
  await browser.close();
  await server.close();
}

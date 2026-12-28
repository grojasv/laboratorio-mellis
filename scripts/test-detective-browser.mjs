// The detective agency in Chrome, with real taps: one whole case at the smallest phone with a wrong answer in it, what she had
// saved before the renewal, the secret friend, a case one twin makes for the other, and every screen's size.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { faster } from './pool.mjs';
import { serve } from './serve.mjs';

const server = await serve();
const browser = await chromium.launch({ channel: 'chrome' });

async function open({ w = 360, h = 640, lang = 'ca', dark = false, big = 1, seed = {} }, play) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce', isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const errors = [];
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    await faster(ctx, page, 4);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.addInitScript(([lang, seed, big]) => {
      if (!localStorage.getItem('mellis.lang')) {
        localStorage.setItem('mellis.lang', lang);
        localStorage.setItem('mellis.muted', '1');
        for (const [k, v] of Object.entries(seed)) localStorage.setItem('mellis.detective.' + k, JSON.stringify(v));
      }
      document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = big * 100 + '%'; });
    }, [lang, seed, big]);
    await page.goto(server.url + 'games/detective/index.html');
    await page.evaluate(() => {   // the test only reads what was dealt; every answer goes through the real buttons
      for (const k of ['make', 'from']) { const real = DCases[k]; DCases[k] = (...a) => (window.dealt = real(...a)); }
      const mount = DPuzzles.mount;
      DPuzzles.mount = (el, o) => { window.clue = o.clue; return mount(el, o); };
    });
    await play(page);
    assert.deepEqual(errors, []);
  } catch (e) {
    if (process.env.SHOT) await ctx.pages()[0].screenshot({ path: `${process.env.SHOT}/fail-${w}-${lang}.png` });
    throw new Error([w + '×' + h, lang, ...errors, e.message].join(' — '), { cause: e });
  } finally { await ctx.close(); }
}
// Everything to tap is on the screen before she scrolls, and nothing is wider than the phone.
async function fits(page, selector, name = selector) {
  await page.locator(selector).first().waitFor();
  const bad = await page.evaluate(sel => {
    const out = document.documentElement.scrollWidth > innerWidth + 1 ? ['too wide'] : [];
    for (const el of document.querySelectorAll(sel)) {
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height || b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1) out.push([el.id || el.className, ...[b.left, b.top, b.right, b.bottom].map(Math.round)].join(' '));
    }
    return out;
  }, selector);
  assert.deepEqual(bad, [], name + ' fits without scrolling');
}
// A pause like a child's: the game ignores a run of taps that crosses from one screen to the next.
async function tap(page, selector, n = 0) {
  await page.waitForTimeout(340);
  await fits(page, selector);
  await page.locator(selector).nth(n).tap();
}
const saved = (page, key) => page.evaluate(k => JSON.parse(localStorage.getItem('mellis.detective.' + k)), key);
const text = (page, selector) => page.locator(selector).first().textContent();

// The torch is carried over the dark scene until something shines.
async function find(page) {
  await page.waitForTimeout(400);
  for (let round = 0; round < 3; round++) {
    const b = await page.locator('.search').boundingBox();
    for (let y = 30; y < b.height; y += 55) for (let x = 25; x < b.width; x += 55) {
      const pin = page.locator('.pin:not([hidden]):not(.found)');
      if (await pin.count()) { await page.waitForTimeout(500); await pin.first().tap(); await page.locator('.dp').waitFor(); return; }
      await page.touchscreen.tap(b.x + x, b.y + y);
      await page.waitForTimeout(280);
      if (await page.locator('.dp').count()) return;
      if (await page.locator('.evidence #next').count()) { await tap(page, '#next'); await page.waitForTimeout(400); }   // a trace already read tells its clue again
    }
  }
  throw new Error('no trace found');
}
// One right answer for each kind of task, through its own buttons.
const solve = page => page.evaluate(async () => {
  const c = window.clue, t = c.task, $ = q => [...document.querySelectorAll('.dp ' + q)], key = i => $('.dp-keys > button')[i].click();
  switch (c.kind) {
    case 'photo': case 'order': { const l = [...t.order]; l.forEach((_, i) => { if (l[i] === i) return; const j = l.indexOf(i), b = $('.dp-scene button'); b[i].click(); b[j].click(); [l[i], l[j]] = [l[j], l[i]]; }); $('.dp-ok')[0].click(); break; }
    case 'mirror': $('canvas')[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); key(t.options.findIndex(o => o.bit === c.bit && o.on === c.on)); break;
    case 'music': $('.dp-play')[0].click(); await new Promise(r => setTimeout(r, t.tune.length * 570 + 100)); t.tune.forEach(n => key(n - 1)); break;
    case 'witness': $('.said')[t.lines.findIndex(l => l.says !== t.state[l.fact])].firstElementChild.click(); break;
    case 'tuft': t.animals.forEach((id, i) => DClues.FUR[c.is].includes(id) && $('.heads-grid button')[i].click()); $('.dp-ok')[0].click(); break;
    case 'prints': key(t.options.indexOf(c.is)); break;
    case 'shadow': { const r = $('input')[0]; r.value = 60; r.dispatchEvent(new Event('input')); key(t.options.indexOf(c.is)); break; }
    case 'lock': t.digits.forEach((d, i) => { for (let k = 0; k < d; k++) $('.wheel')[i].firstElementChild.click(); }); $('.dp-ok')[0].click(); break;
    case 'scales': key(t.options.indexOf(c.limit)); break;
    case 'watch': key(t.options.indexOf(c.at)); break;
    case 'route': $('.map > *')[t.end].click(); break;
    case 'reach': $('.plan button')[window.dealt.people.findIndex(p => p.id === c.not)].click(); break;
  }
});
async function gather(page) {
  const n = await page.evaluate(() => window.dealt.clues.length);
  for (let i = 0; i < n; i++) {
    await find(page);
    await solve(page);
    await fits(page, '.evidence #next');
    assert.equal(await text(page, '#view h2'), await page.evaluate(() => Mellis.t(DClues.text(window.clue))));
    await tap(page, '#next');
  }
  await fits(page, '.person');
}

async function wholeCase(page) {
  await fits(page, '.place, #random, #for-prize .w-for, .rooms button');
  await tap(page, '.place[data-id="bakery"]');
  await page.locator('#suspects').waitFor();
  assert.equal(await page.evaluate(() => window.dealt.location), 'bakery');
  await tap(page, '#suspects');
  await tap(page, '.person');
  assert.equal(await page.locator('#accuse').count(), 0, 'no accusation without the clues');
  await tap(page, '#cross');
  assert.equal(await page.locator('.person.out').count(), 1);
  await tap(page, '#search');
  await gather(page);
  assert.equal(await page.locator('.covered').count(), 3, 'the notebook opens one clue at a time');
  await page.locator('.note').first().waitFor();
  // a wrong name: one heart, no hint, and the case goes on
  const { answer, people, id } = await page.evaluate(() => window.dealt);
  await tap(page, '.person', (answer + 1) % people.length);
  await tap(page, '#accuse');
  assert.equal(await page.locator('#hearts .lost').count(), 1);
  await page.locator('.board .person').first().waitFor();
  assert.equal(await saved(page, 'solved'), 0);
  await tap(page, '.person', answer);
  await tap(page, '#accuse');
  // La reconstrucció: everything is saved before it starts, and hammering its button leaves it only once
  await fits(page, '.theatre .on, .theatre .again, .theatre .line');
  assert.deepEqual([await saved(page, 'solved'), await saved(page, 'gold'), (await saved(page, 'caught')).length, await saved(page, 'friend')], [1, null, 1, { story: 0, traces: 1, stars: [] }]);
  await page.waitForTimeout(500);
  for (let i = 0; i < 6; i++) await page.touchscreen.tap(250, 560).catch(() => {});
  if (await page.locator('.theatre').count()) await tap(page, '.theatre .on');
  await fits(page, '#gift .w-gift, .bearer, #again, #homebase, #portrait, #odd');
  assert.deepEqual(await page.evaluate(() => [Object.entries(Mellis.world.levels('detective')).filter(([, level]) => level), Mellis.world.parcels('detective').length]), [[['fox', 2]], 1], 'one prize, with its two stars, waits at the house');
  assert.equal(await saved(page, 'solved'), 1);
  await tap(page, '#portrait');
  await tap(page, '.theatre .on');
  await tap(page, '#homebase');
  assert.match(await text(page, '.place[data-id="bakery"] .tally'), /1\/6/);
  await tap(page, '#gallery');
  await fits(page, '.tab, .file, #return');
  assert.deepEqual([await page.locator('.file').count(), await page.locator('.file.solved').count()], [6, 1]);
  await tap(page, '.file.solved');
  assert.ok((await text(page, '.theatre .line')).includes(await page.evaluate(i => Mellis.t(DCases.find(i).ending), id)));
  await tap(page, '.theatre .on');
  // a closed folder opens that very case
  const next = await page.locator('.file:not(.solved)').first().getAttribute('data-id');
  await tap(page, '.file:not(.solved)');
  assert.equal(await page.evaluate(() => window.dealt.id), next);
}

async function oldSave(page) {   // from before the renewal: a legacy sticker, a remembered case, the office she had arranged
  assert.match(await text(page, '#gallery b'), /1\/36/);
  await tap(page, '#office');
  assert.equal(await page.locator('.decor[aria-pressed=true]').count(), 5);
  assert.equal(await page.locator('.suit:enabled').count(), 4);
  await tap(page, '#return');
  await tap(page, '#gallery');
  assert.match(await text(page, '.legacy'), /⭐🦊 🧁/u);
  assert.equal(await page.locator('.file.gold').getAttribute('data-id'), 'cake');
  await tap(page, '#return');
  // six traces: the portrait, first wrong twice (the second time it shows which part), then right
  await tap(page, '#mystery');
  await tap(page, '#sketch');
  await fits(page, '.clip, .option, #done');
  assert.ok(await page.locator('#done').isDisabled(), 'an untouched portrait cannot be handed in');
  const answers = await page.evaluate(() => { const s = DFriends.STORIES[0]; return Object.entries(s.is).map(([k, v]) => k + ':' + s.looks[k].indexOf(v)); });
  const wrong = answers[0].replace(/\d$/, d => 1 - d);
  for (const o of answers) await tap(page, `.option[data-id="${o}"]`);
  for (let miss = 1; miss <= 2; miss++) {
    if (miss === 2) await tap(page, `.option[data-id="${answers[0]}"]`);
    await tap(page, `.option[data-id="${wrong}"]`);
    await tap(page, '#done');
    assert.equal(await page.locator('#hearts .lost').count(), miss);
    await page.locator('#mellis-rule .ohoh').waitFor({ state: 'hidden' });
    assert.equal(await page.locator('.part.off').count(), miss - 1, 'which part is wrong, only at the second miss');
  }
  await tap(page, `.option[data-id="${answers[0]}"]`);
  await tap(page, '#done');
  await page.locator('.theatre').waitFor();
  assert.deepEqual(await saved(page, 'friend'), { story: 1, traces: 0, stars: [1] });
  assert.equal(await page.evaluate(() => Mellis.world.target('detective').id), 'bru', 'the friend she has met comes in the next parcel');
  assert.ok(await page.evaluate(() => { const home = Mellis.world.def('detective').prizes.map(p => p.id); return DFriends.STORIES.map(s => ({ giant: 'bru', star: 'guspira', water: 'gota' })[s.id]).every(id => home.includes(id)); }), 'each friend has a place in the house');
  await tap(page, '.theatre .on');
  assert.equal(await page.locator('button.frame').count(), 1);
  await tap(page, '#return');
  await tap(page, '#office');
  await tap(page, '.pal');
}

async function forHerSister(page) {
  await tap(page, '#sister');
  await tap(page, '.maker', 1);
  await tap(page, '.place', 2);
  await tap(page, '.folder', 1);
  await fits(page, '.pick');
  await tap(page, '.pick', 13);
  await tap(page, '.cloth', 1);
  await tap(page, '#next');
  await fits(page, '.leave, #ready');
  assert.ok(await page.locator('#ready').isDisabled());
  while (await page.locator('.leave:enabled[aria-pressed=false]').count()) await tap(page, '.leave:enabled[aria-pressed=false]');
  const at = await page.locator('.laid').first().boundingBox(), floor = await page.locator('.floor').boundingBox();
  await page.mouse.move(at.x + 20, at.y + 20); await page.mouse.down(); await page.mouse.move(floor.x + floor.width * .3, floor.y + floor.height * .45, { steps: 5 }); await page.mouse.up();
  await tap(page, '#ready');
  const [made] = await saved(page, 'made');
  assert.deepEqual([made.by, made.who, made.kinds.length, made.done], [2, 13, 3, false]);
  await page.reload();   // she keeps it, also if the phone changes hands tomorrow
  await page.evaluate(() => { for (const k of ['make', 'from']) { const real = DCases[k]; DCases[k] = (...a) => (window.dealt = real(...a)); } const mount = DPuzzles.mount; DPuzzles.mount = (el, o) => { window.clue = o.clue; return mount(el, o); }; });
  await tap(page, '#sister');
  await tap(page, '.folder');
  await tap(page, '#solve');
  assert.deepEqual(await page.evaluate(() => window.dealt.spots), made.at);
  await gather(page);
  const answer = await page.evaluate(() => window.dealt.answer);
  assert.equal(await page.evaluate(() => window.dealt.people[window.dealt.answer].id), 13);
  await tap(page, '.person', answer);
  await tap(page, '#accuse');
  await tap(page, '.theatre .on');
  await fits(page, '#gift .w-gift, #again, #homebase');
  assert.equal((await saved(page, 'made'))[0].done, true);
}

// Every task and every reconstruction with its longest text, at one size.
async function sizes(page) {
  await fits(page, '.place, #random, #for-prize .w-for, .rooms button, #team');
  const wide = await page.evaluate(async () => {
    const bad = [], over = name => { if (document.documentElement.scrollWidth > innerWidth + 1) bad.push(name + ' too wide'); };
    const view = document.getElementById('view');
    document.getElementById('status').hidden = false; document.getElementById('brief').hidden = true; view.className = 'puzzle'; document.body.classList.add('at-place', 'in-case');
    const seen = new Set();
    for (let n = 0; n < 400 && seen.size < 13; n++) {
      const round = DCases.make(1 + n % 3);
      for (const clue of round.clues) {
        if (seen.has(clue.kind)) continue;
        seen.add(clue.kind);
        view.replaceChildren();
        const task = DPuzzles.mount(view, { clue, level: round.level, people: round.people, item: round.item, wrong: async () => ({}), win() {} });
        await new Promise(r => setTimeout(r, 30));
        over(clue.kind);
        for (const b of view.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (r.width && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1)) { bad.push(clue.kind + ' ' + (b.className || b.textContent) + ' ' + Math.round(r.bottom)); break; } }
        task.destroy();
      }
    }
    if (seen.size < 13) bad.push('only ' + [...seen]);
    for (const story of DCases.stories) {
      const show = DStage.show({ id: story.id, who: 3, look: 15, place: DCases.placeOf(story.id), line: () => Mellis.t(story.ending), crowd: [1, 2, 5], next: () => Mellis.t({ ca: 'Continua', es: 'Continuar', en: 'Continue' }), onNext() {} });
      if (show.length < 6000 || show.length > 10000) bad.push(story.id + ' lasts ' + show.length);
      show.seek(show.length);   // at the end whoever did it is whole on the stage
      const p = document.querySelector('.theatre .culprit .art').getBoundingClientRect(), st = document.querySelector('.theatre .stage').getBoundingClientRect();
      if (p.width < 20 || p.left < st.left - 1 || p.right > st.right + 1 || p.top < st.top - 1 || p.bottom > st.bottom + 1) bad.push('culprit cut in ' + story.id + ' ' + [p.left, p.top, p.right, p.bottom].map(Math.round));
      const b = document.querySelector('.theatre .on').getBoundingClientRect(), l = document.querySelector('.theatre .line');
      if (b.bottom > innerHeight + 1 || l.scrollWidth > l.clientWidth + 1) bad.push('theatre ' + story.id + ' ' + Math.round(b.bottom));
      show.close();
    }
    return bad;
  });
  assert.deepEqual(wide, []);
}

const before = { solved: 12, gold: 5, outfit: 3, hidden: [2], caught: [{ id: 'cake', who: 3, look: 9, g: true }, { s: { animal: '🦊' }, item: '🧁', g: true }], friend: { story: 0, traces: 6, stars: [] } };
try {
  await Promise.all([
    open({ seed: { solved: 0 } }, wholeCase),
    open({ w: 390, h: 844, lang: 'es', dark: true, seed: before }, oldSave),
    open({ w: 412, h: 915, lang: 'en' }, forHerSister),
  ]);
  await Promise.all([open({ big: 1.3, lang: 'es' }, sizes), open({ w: 1280, h: 720 }, sizes)]);
  console.log('detective browser: a whole case with a wrong name, old saves, the secret friend, a case for her sister and every screen size passed');
} finally {
  await browser.close();
  await server.close();
}

// Tests for the logic that runs without a page: node scripts/test.mjs
// Most of the lab's logic lives inside each game's page script (it needs the DOM), so it is covered by the browser
// test instead. What does run without a page, as it is (no code moved), is tested here:
// - Teatre de titelles: the school units (games/puppets/units/*.js) and their scene makers. Every scene, made many
//   times with every puppet colour, has a question, an answer among 2–4 different options, a label or picture for each
//   option, a stage, and (for "teach the puppet") a wrong claim only where there are 3+ options, as units.js says.
// The units use Mellis.shuffle / Mellis.pick from shared/app.js, which needs a page; plain versions stand in for them.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.message.split('\n').slice(0, 8).join('\n  ')}`); }
}

// ---------- the puppet units, loaded in the order games/puppets/index.html loads them ----------
const html = readFileSync(join(root, 'games/puppets/index.html'), 'utf8');
const files = [...html.matchAll(/<script src="((?:art|units\/[\w-]+)\.js)"><\/script>/g)].map((m) => `games/puppets/${m[1]}`);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const ctx = vm.createContext({ window: { Mellis: { shuffle, pick } } });
for (const f of files) vm.runInContext(readFileSync(join(root, f), 'utf8'), ctx, { filename: f });
const { PuppetUnits: U, PuppetArt: A } = ctx.window;
const units = U.list();
const LANGS = ['ca', 'es', 'en'];
const str = (s) => typeof s === 'string' && s.trim().length > 0;

test('puppets: every unit file in the folder is loaded by the page', () => {
  assert.ok(files.includes('games/puppets/art.js') && files.includes('games/puppets/units/units.js'), `loaded: ${files.join(', ')}`);
  const inFolder = readdirSync(join(root, 'games/puppets/units')).filter((f) => f.endsWith('.js')).map((f) => `games/puppets/units/${f}`);
  assert.deepEqual(inFolder.filter((f) => !files.includes(f)), [], 'a unit file the page does not load');
  assert.ok(units.length >= 2, `${units.length} units`);
});

test('puppets: units have a stable id, their own order, a name, a poster, a backdrop and a costume', () => {
  const ids = new Set(), orders = new Set();
  for (const u of units) {
    assert.ok(/^[\w-]+$/.test(u.id) && !ids.has(u.id), `unit id ${u.id} missing or repeated (it keys saved stamps)`);
    assert.ok(Number.isFinite(u.order) && !orders.has(u.order), `unit ${u.id}: order missing or repeated`);
    ids.add(u.id); orders.add(u.order);
    assert.ok(str(u.name) && str(u.icon), `unit ${u.id}: name and icon`);
    assert.ok(u.poster && u.backdrop, `unit ${u.id}: poster and backdrop`);
    assert.ok(u.costume && str(u.costume.id) && str(u.costume.emoji) && str(u.costume.svg), `unit ${u.id}: costume`);
    for (const l of LANGS) assert.ok(str(u.costume.name?.[l]), `unit ${u.id}: costume name in ${l}`);
    assert.equal(U.costume(u.costume.id), u.costume, `unit ${u.id}: its costume is found by id`);
    assert.ok(Object.keys(u.scenes || {}).length > 0, `unit ${u.id}: no scenes`);
  }
  assert.ok(U.costume('magic'), 'the surprise mix has its costume');
  assert.equal(U.list()[0].order, Math.max(...units.map((u) => u.order)), 'newest first');
});

test('puppets: every scene, many times over, has a question, the answer among 2–4 options, and a way to show each option', () => {
  const colours = Object.keys(A.COLOURS);
  let made = 0;
  for (const u of units) {
    for (const [topic, make] of Object.entries(u.scenes)) {
      for (let i = 0; i < 150; i++) {
        const puppet = { colour: colours[i % colours.length], eyes: 'round', hair: 'none', extra: 'none' };
        const s = make({ puppet });
        const w = `${u.id}:${topic}`;
        made++;
        assert.ok(str(s.q) && str(s.a), `${w}: question and answer line`);
        assert.ok(str(s.stage), `${w}: a stage`);
        assert.ok(Array.isArray(s.opts) && s.opts.length >= 2 && s.opts.length <= 4, `${w}: ${s.opts?.length} options`);
        assert.equal(new Set(s.opts.map(String)).size, s.opts.length, `${w}: options repeat: ${s.opts.join(' | ')}`);
        assert.ok(s.opts.includes(s.ans), `${w}: the answer ${s.ans} is not an option`);
        for (const v of s.opts) {
          const shown = s.pic ? s.pic(v) : s.label ? s.label(v) : v;
          assert.ok(str(String(shown)), `${w}: option ${v} shows nothing`);
        }
        if (s.line !== undefined) assert.ok(str(s.line), `${w}: an empty finale line`);
        if (s.claim) {
          assert.ok(s.opts.length >= 3, `${w}: "teach the puppet" needs 3+ options`);
          for (const v of s.opts) if (v !== s.ans) assert.ok(str(s.claim(v)), `${w}: no claim for ${v}`);
        }
      }
    }
  }
  assert.ok(made > 0);
});

console.log(`test: ${passed} passed${failed ? `, ${failed} FAILED` : ''}`);
if (failed) process.exit(1);

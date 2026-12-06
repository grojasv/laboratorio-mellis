// The twins' voice (kit/speech.js through Mellis.speak in shared/app.js): node scripts/test-speech.mjs
// 1. The recordings are complete (kit/tools/speech.mjs --check) and the lines the lab says most are among them, in the form
//    the lab says them (Mellis.spoken).
// 2. Real Chrome, with the real speech/manifest.json: a recorded Spanish line plays its clips and the phone stays quiet; Catalan,
//    English and a text built at run time are read by the phone's voice as before (rate 0.85, pitch 1.1, a Spanish voice for
//    Catalan when the Catalan one fails); What's new reads its items from clips; mute stops a clip mid-line and keeps both
//    quiet; Ràdio Mellis never plays clips; the voice picker on the families page chooses the phone's voice.
//    The phone's voices are faked (a headless Chrome has none) and every clip is a silent WAV, so the test makes no noise.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { serve, ROOT } from './serve.mjs';

const Speech = createRequire(import.meta.url)(join(ROOT, 'kit/speech.js'));
let passed = 0, failed = 0;
const fail = (name, e) => { failed++; console.error(`✗ ${name}\n  ${String(e.message).split('\n').slice(0, 8).join('\n  ')}`); };
async function test(name, fn) { if (process.env.ONLY && !name.includes(process.env.ONLY)) return; try { await fn(); passed++; } catch (e) { fail(name, e); } }

// ---------- 1. the recordings ----------
const manifest = JSON.parse(readFileSync(join(ROOT, 'speech/manifest.json'), 'utf8'));
const app = readFileSync(join(ROOT, 'shared/app.js'), 'utf8');
const spoken = new Function(`${app.slice(app.indexOf('// spoken:start'), app.indexOf('// spoken:end'))}\nreturn spoken;`)();
const recorded = (text) => Speech.sentences(spoken(text)).every((s) => manifest.clips.es[Speech.key(s)]);
await test('the recordings are complete, and they cover the hub, the Mellis rule and What\'s new', () => {
  execFileSync('node', [join(ROOT, 'kit/tools/speech.mjs'), '--check'], { stdio: 'pipe' });
  for (const line of ['¡Hola! Somos las Mellis. ¿A qué jugamos hoy?', '¿Sabes qué? ¡Los pulpos tienen tres corazones! 🐙', '¡Oh, oh!', '¡Oh, oh! ¡No quedan corazones!']) {
    assert.ok(recorded(line), `recorded: ${line}`);
  }
  const box = { window: {} };
  new Function('window', readFileSync(join(ROOT, 'news.js'), 'utf8'))(box.window);
  for (const n of box.window.MELLIS_NEWS) assert.ok(recorded(`${n.title.es} ${n.text.es}`), `What's new ${n.id} is recorded`);
  assert.ok(!recorded('Hola, Lola.'), 'a name is left to the phone');
  assert.equal(spoken('¡Muy **BIEN**! 🎉 «Hola»… ¿Sí? NO.'), 'Muy bien. Hola. Sí? no.', 'one spoken form, and a dropped ! or … still ends its sentence');
  assert.deepEqual(Speech.sentences(spoken('¡Oh, oh! ¡No quedan corazones!')), ['Oh, oh.', 'No quedan corazones'], 'two sentences, never one run-on');
});

// ---------- 2. the browser ----------
let chromium;
try { ({ chromium } = await import('playwright-core')); } catch { console.error('playwright-core is missing: run `npm install` first'); process.exit(1); }
const ID = JSON.parse(readFileSync(join(ROOT, 'app.json'), 'utf8')).id;
function wav(seconds) { // silent, 8-bit mono
  const n = Math.round(8000 * seconds), b = Buffer.alloc(44 + n, 128);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(n, 40);
  return b;
}
const V = (name, lang, voiceURI) => ({ name, lang, voiceURI, localService: true, default: false });
const VOICES = [ // an iPhone lists them by name: the robotic Eddy first; Montse is listed but not downloaded (she fails)
  V('Eddy', 'es-ES', 'com.apple.eloquence.es-ES.Eddy'), V('Mónica', 'es-ES', 'com.apple.voice.compact.es-ES.Monica'), V('Paulina', 'es-MX', 'com.apple.voice.compact.es-MX.Paulina'),
  V('Montse', 'ca-ES', 'com.apple.voice.compact.ca-ES.Montserrat'), V('Daniel', 'en-GB', 'com.apple.voice.compact.en-GB.Daniel'),
];
const server = await serve();
const browser = await chromium.launch({ channel: 'chrome' });
async function open(ctx, path, { muted = false, lang = 'es', clipSeconds = 0.15 } = {}) {
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text()); });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.route('**/speech/es/*', (r) => r.fulfill({ body: wav(clipSeconds), contentType: 'audio/wav' }));
  // The phone's voices and what was said and played: window.__said, window.__played (and the players, to see one stop).
  await page.addInitScript(([voices, muted, lang]) => {
    if (!sessionStorage.getItem('test.init')) { // the first load only: a reload keeps what the page saved
      sessionStorage.setItem('test.init', '1');
      localStorage.setItem('mellis.muted', muted ? '1' : '0');
      localStorage.setItem('mellis.lang', lang);
    }
    window.__said = []; window.__played = []; window.__players = [];
    const fake = {
      speaking: false, getVoices: () => voices, cancel() {}, addEventListener() {},
      speak(u) {
        if (!u.text.trim()) return;
        if (u.voice && u.voice.lang === 'ca-ES') { setTimeout(() => u.onerror && u.onerror({ error: 'synthesis-failed' }), 20); return; } // listed, not installed
        window.__said.push({ text: u.text, voice: u.voice && u.voice.name, lang: u.lang, pitch: u.pitch, rate: u.rate });
        setTimeout(() => u.onend && u.onend(), 60);
      },
    };
    Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
    window.SpeechSynthesisUtterance = function (text) { this.text = text; this.rate = 1; this.pitch = 1; this.volume = 1; }; // the real one refuses a fake voice
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { if (this.src.startsWith('blob:')) { window.__played.push(this.src); window.__players.push(this); } return play.call(this); };
  }, [VOICES, muted, lang]);
  await page.goto(server.url + path);
  if (!path.includes('radio')) await page.waitForFunction(() => window.Kit && Kit.speech && Kit.speech.load().then(() => Kit.speech.has('Te queremos', 'es')));
  await page.locator('#controls .mute').waitFor();
  return page;
}
async function browserTest(name, fn) {
  if (process.env.ONLY && !name.includes(process.env.ONLY)) return;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', locale: 'es-ES', hasTouch: true, serviceWorkers: 'block' });
  try { await fn(ctx); passed++; } catch (e) { fail(name, e); }
  await ctx.close();
}
const idle = (page) => page.waitForFunction(() => !Kit.speech.talking, null, { timeout: 5000 });

await browserTest('the hub in Spanish: a tap on the bubble plays the recorded line, the phone stays quiet, the clips are cached', async (ctx) => {
  const page = await open(ctx, '');
  await page.locator('#greeting').click();
  await page.waitForFunction(() => window.__played.length >= 1);
  await idle(page);
  const line = await page.locator('#greeting').textContent();
  assert.equal(await page.evaluate(() => window.__played.length), Speech.sentences(spoken(line)).length, `one clip per sentence: ${line}`);
  assert.deepEqual(await page.evaluate(() => window.__said), [], 'the phone\'s voice stays quiet');
  await page.waitForFunction((id) => caches.open(`${id}-speech`).then((c) => c.keys()).then((k) => k.length > 100), ID, { timeout: 20000 }); // the rest arrive by themselves
  assert.deepEqual(page.errors, []);
});
await browserTest('a line with no clip falls back to the phone\'s voice as before: a name, Catalan (a Spanish voice when the Catalan one fails), English', async (ctx) => {
  const page = await open(ctx, '');
  await page.locator('.logo').click(); // a tap, so sound may start
  await page.evaluate(() => Mellis.speak('Hola, Lola.', 'es'));
  await page.waitForFunction(() => window.__said.length === 1);
  assert.deepEqual(await page.evaluate(() => window.__said[0]), { text: 'Hola, Lola.', voice: 'Mónica', lang: 'es-ES', pitch: 1.1, rate: 0.85 }, 'the best Spanish voice, not the robotic one listed first');
  await page.evaluate(() => Mellis.speak("T'estimem!", 'ca'));
  await page.waitForFunction(() => window.__said.length === 2);
  assert.deepEqual(await page.evaluate(() => window.__said[1]), { text: "T'estimem!", voice: 'Mónica', lang: 'es-ES', pitch: 1.1, rate: 0.85 }, 'Catalan: the listed voice fails, a Spanish one reads it');
  await page.evaluate(() => Mellis.speak('We love you!', 'en'));
  await page.waitForFunction(() => window.__said.length === 3);
  assert.equal(await page.evaluate(() => window.__said[2].voice), 'Daniel');
  await page.evaluate(() => Mellis.speak('Cucú', 'es', { pitch: 1.9, rate: 1.05 }));
  await page.waitForFunction(() => window.__said.length === 4);
  assert.equal(await page.evaluate(() => window.__said[3].pitch), 1.9, 'a character\'s own pitch is the phone\'s voice');
  assert.equal(await page.evaluate(() => window.__played.length), 0, 'no clip for any of them');
  assert.deepEqual(page.errors, []);
});
await browserTest('What\'s new reads its items from clips, one after another; Entendido stops it', async (ctx) => {
  const page = await open(ctx, '', { clipSeconds: 0.05 });
  await page.locator('#news-all').click();
  await page.locator('#news-pop:not([hidden])').waitFor();
  await page.waitForFunction(() => window.__played.length >= 3, null, { timeout: 8000 });
  assert.deepEqual(await page.evaluate(() => window.__said), [], 'every item is recorded');
  await page.locator('#news-ok').click();
  await idle(page);
  assert.deepEqual(page.errors, []);
});
await browserTest('mute stops a clip mid-line, is remembered, and keeps the recorded and the phone\'s voice quiet', async (ctx) => {
  const page = await open(ctx, '', { clipSeconds: 4 });
  await page.locator('#greeting').click();
  await page.waitForFunction(() => Kit.speech.talking && window.__players.some((a) => !a.paused));
  await page.locator('#controls .mute').click();
  assert.ok(await page.evaluate(() => !Kit.speech.talking && window.__players.every((a) => a.paused)), 'the clip stopped');
  assert.equal(await page.evaluate(() => localStorage.getItem('mellis.muted')), '1');
  const before = await page.evaluate(() => window.__played.length);
  await page.reload();
  await page.locator('#controls .mute').waitFor();
  assert.equal((await page.locator('#controls .mute').innerText()).trim(), '🔇', 'still muted after a reload');
  await page.locator('#greeting').click();
  await page.evaluate(() => Mellis.speak('Hola, Lola.', 'es'));
  await page.waitForTimeout(400);
  assert.deepEqual(await page.evaluate(() => [window.__played.length, window.__said.length]), [0, 0], `nothing said (${before} clip before the mute)`);
});
await browserTest('Ràdio Mellis is left as it was: no recorded voice there, the phone\'s voice reads', async (ctx) => {
  const page = await open(ctx, 'games/radio/index.html');
  assert.equal(await page.evaluate(() => !!(window.Kit && Kit.speech)), false, 'the page does not load the kit\'s voice');
  await page.locator('#controls .mute').click(); await page.locator('#controls .mute').click(); // a tap, still unmuted
  await page.evaluate(() => Mellis.speak('Te queremos', 'es'));
  await page.waitForFunction(() => window.__said.length === 1);
  assert.equal(await page.evaluate(() => window.__played.length), 0);
});
await browserTest('the families page: the voice picker lists the phone\'s voices best first, and the choice reads what is not recorded', async (ctx) => {
  const page = await open(ctx, 'families/index.html');
  const pick = page.locator('#voice .kit-sp-pick');
  assert.deepEqual((await pick.locator('option').allTextContents()).slice(0, 3).map((s) => s.trim()), ['Automática: Mónica', 'Mónica', 'Paulina (es-MX)']);
  await pick.selectOption({ label: 'Paulina (es-MX)' });
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.voice.es'))), 'com.apple.voice.compact.es-MX.Paulina');
  await page.evaluate(() => Mellis.speak('Hola, Lola.', 'es'));
  await page.waitForFunction(() => window.__said.length === 1);
  assert.equal(await page.evaluate(() => window.__said[0].voice), 'Paulina');
  await page.locator('#controls .flag[data-lang=ca]').click();
  assert.match(await page.locator('#voice').innerText(), /veu del dispositiu/, 'in the page\'s language');
  assert.deepEqual(page.errors, []);
});

await browser.close();
await server.close();
console.log(`test-speech: ${passed} passed${failed ? `, ${failed} FAILED` : ''}`);
process.exit(failed ? 1 : 0);

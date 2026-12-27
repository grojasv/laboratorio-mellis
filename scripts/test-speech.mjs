// The twins' voice (kit/speech.js through Mellis.speak in shared/app.js): node scripts/test-speech.mjs
// 1. The clips that exist are sound (kit/tools/speech.mjs --check: a sentence with none is only a warning) and the lines the lab says most
//    are in the list to record, in the form the lab says them (Mellis.spoken), in the three languages. What the Catalan voice is given
//    to say (numbers in words, its ! and …) and how a take is judged are tested without Python, the voice or the recogniser.
// 2. Real Chrome, with a manifest made here in which every line of the list has a clip, so nothing depends on how far the recording
//    is: a recorded line plays its clips and the phone stays quiet, an English word on a Spanish screen too; a line with a sentence
//    missing and a text built at run time are read whole by the phone's voice (rate 0.85, pitch 1.1, a Spanish voice for Catalan when
//    the Catalan one fails); only the clips of the language in use come down; What's new reads its items from clips; mute stops a clip
//    mid-line and keeps both quiet; Ràdio Mellis never plays clips; each puppet of the theatre plays the clips of its own voice; the voice picker on the families page chooses the phone's voice.
//    The phone's voices are faked (a headless Chrome has none) and every clip is a silent WAV, so the test makes no noise.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { faster, pool } from './pool.mjs';
import { serve, ROOT } from './serve.mjs';
import { compare, number, numbers, voiceText } from '../speech/catalan/words.mjs';
import { judgeWith, pairs } from '../speech/recorder.mjs';
import { judge } from '../speech/catalan/record.mjs';
import { measure, norms, odd, pitch } from '../speech/odd.mjs';
import * as lively from '../speech/lively/words.mjs';
import { parts } from '../speech/puppets/lines.mjs';
import phrases, { CARD_PAGES, cardLines, heardWords, texts } from '../speech/phrases.mjs';

const Speech = createRequire(import.meta.url)(join(ROOT, 'kit/speech.js'));
let passed = 0, failed = 0;
const fail = (name, e) => { failed++; console.error(`✗ ${name}\n  ${String(e.message).split('\n').slice(0, 8).join('\n  ')}`); };
async function test(name, fn) { if (process.env.ONLY && !name.includes(process.env.ONLY)) return; try { await fn(); passed++; } catch (e) { fail(name, e); } }

// ---------- 1. the recordings ----------
const app = readFileSync(join(ROOT, 'shared/app.js'), 'utf8');
const spoken = new Function(`${app.slice(app.indexOf('// spoken:start'), app.indexOf('// spoken:end'))}\nreturn spoken;`)();
// The manifest once everything is recorded
const manifest = { clips: Object.fromEntries(Object.entries(phrases({ root: ROOT })).map(([lang, list]) => [lang,
  Object.fromEntries(list.flatMap(Speech.sentences).map((s) => [Speech.key(s), `${lang}/${Speech.key(s)}-abc123.m4a`]))])) };
await test('the clips there are are sound, and the list to record covers the hub, the Mellis rule and What\'s new in the three languages', () => {
  execFileSync('node', [join(ROOT, 'kit/tools/speech.mjs'), '--check'], { stdio: 'pipe' });
  const listed = (text, lang) => Speech.sentences(spoken(text)).every((s) => manifest.clips[lang][Speech.key(s)]);
  const news = JSON.parse(readFileSync(join(ROOT, 'data/news.json'), 'utf8'));
  for (const [lang, lines] of Object.entries({
    ca: ['Hola! Som les Mellis. A què jugam avui?', 'No queden cors!', "T'estimam!", 'Molt bé!'],
    es: ['¡Hola! Somos las Mellis. ¿A qué jugamos hoy?', '¿Sabes qué? ¡Los pulpos tienen tres corazones! 🐙', '¡No quedan corazones!'],
    en: ["Hi! We're the Mellis. What shall we play today?", 'No hearts left!', 'We love you!', 'watermelon', 'schoolbag'], // the last two: the English words of the games
  })) {
    for (const line of lines) assert.ok(listed(line, lang), `${lang}: ${line}`);
    for (const n of news) assert.ok(listed(`${n.title[lang]} ${(n.say || n.text)[lang]}`, lang), `What's new ${n.id}, ${lang}`);
    for (const s of texts(ROOT, lang)) assert.doesNotMatch(s, /^[a-z]{2}-[A-Z]{2}$|\{\w*\}|\$\{/, 'no language tag, nothing built at run time');
  }
  assert.ok(!listed('Hola, Lola.', 'es'), 'a name is left to the phone');
  assert.equal(spoken('¡Muy **BIEN**! 🎉 «Hola»… ¿Sí? NO.'), 'Muy bien. Hola. Sí? no.', 'one spoken form, and a dropped ! or … still ends its sentence');
  assert.deepEqual(Speech.sentences(spoken('¡Oh, oh! ¡No quedan corazones!')), ['Oh, oh.', 'No quedan corazones'], 'two sentences, never one run-on');
});
await test('Catalan: numbers in words, with the gender of what they count and the forms of Mallorca', () => {
  assert.deepEqual([2, 17, 18, 19, 21, 22, 32, 100, 200, 1783].map((n) => number(n)), ['dos', 'desset', 'devuit', 'denou', 'vint-i-un', 'vint-i-dos', 'trenta-dos', 'cent', 'dos-cents', 'mil set-cents vuitanta-tres']);
  assert.deepEqual([1, 2, 22, 200].map((n) => number(n, 'f')), ['una', 'dues', 'vint-i-dues', 'dues-centes']);
  assert.equal(numbers('A les 12, les 2 i les 5.'), 'A les dotze, les dues i les cinc.');
  assert.equal(numbers('Salts de 2 en 2, 2 cartes i 2 cors'), 'Salts de dos en dos, dues cartes i dos cors');
  assert.equal(numbers('Estrella 1'), 'Estrella u');
  assert.deepEqual(pairs('Fa més de 5.000 anys! En té 200.', spoken, Speech.sentences).map(([s, w]) => [s, voiceText(w)]), [['Fa més de 5000 anys.', 'Fa més de cinc mil anys!'], ['En té 200.', 'En té dos-cents.']], 'the dot of the thousands ends no sentence');
  assert.throws(() => numbers('2 xiulets'), /dos or dues/, 'a noun it does not know is asked for, never guessed');
  for (const t of texts(ROOT, 'ca', { cards: true })) for (const [, w] of pairs(t, spoken, Speech.sentences)) assert.doesNotMatch(voiceText(w), /\d|[^\p{L}\s',.!?…·–—-]/u, t);
});
await test('Catalan: the voice gets the sentence as it is written, the app looks it up as it is said', () => {
  assert.deepEqual(pairs('Oh, oh! No queden cors! 💔', spoken, Speech.sentences), [['Oh, oh.', 'Oh, oh!'], ['No queden cors', 'No queden cors!']]);
  assert.deepEqual(pairs('Hala… que **BÉ**! Sí?', spoken, Speech.sentences).map((x) => x[1]), ['Hala… que BÉ!', 'Sí?']);
  assert.equal(voiceText('SEGELLAT!'), 'Segellat!');
  assert.equal(voiceText('Un rotllo de paper (buit!)'), 'Un rotllo de paper, buit!');
  assert.equal(voiceText('Aquí us esper', (t) => t), 'Aquí us esper.');
});
await test('Catalan: a take is judged by its sound, not its spelling', () => {
  assert.deepEqual(compare('Hem perdut la lupa…', 'em perdut la lupa'), { miss: 0, lost: [], extra: 0 });
  assert.deepEqual(compare('El lleó.', 'el lleó'), { miss: 0, lost: [], extra: 0 }, 'el + lleó, never elll…');
  assert.deepEqual(compare('Tenc desset cartes i devuit punts!', 'tenc de set cartes i de vuit punts').lost, []);
  const clock = ['A les dotze, les dues, les cinc, les set i les deu.', 'a les dotze les dues les set i les deu'];
  assert.deepEqual(compare(...clock).lost, ['cinc'], 'one word skipped in a long sentence');
  assert.deepEqual(judge(clock[0], { heard: clock[1], seconds: 3.6, gap: 0.3 }).why, ['words']);
  assert.deepEqual(judge('Som les Mellis.', { heard: 'a som les mellis', seconds: 1, gap: 0.01 }).why, ['extra'], 'a stray sound before the first word');
  assert.deepEqual(judge('Hi ha coses noves!', { heard: 'i ha coses noves', seconds: 1.3, gap: 0.05 }).why, []);
  assert.deepEqual(judge('Hi ha coses noves!', { heard: 'i ha noves', seconds: 1.3, gap: 0.05 }).why, ['words'], 'a word missing');
  assert.deepEqual(judge('Hi ha coses noves!', { heard: 'hi ha coses noves', seconds: 4, gap: 0.8 }).why, ['slow', 'gap'], 'far too long, with a hole');
});
await test('Catalan: a clip that is higher, louder or quicker than the rest stands out', () => {
  const tone = (hz, gain, seconds) => Float32Array.from({ length: Math.round(16000 * seconds) }, (_, i) => gain * [1, 0.5, 0.3].reduce((s, a, h) => s + a * Math.sin((2 * Math.PI * hz * (h + 1) * i) / 16000), 0));
  const say = 'Hola! Som les Mellis.', like = (hz, gain, s) => measure(say, tone(hz, gain, s));
  assert.ok(Math.abs(pitch(tone(260, 0.2, 1)) - 260) < 6, 'the pitch, not an octave off');
  const rest = norms([250, 255, 260, 265, 270].map((hz) => like(hz, 0.2, 1.4)));
  assert.deepEqual(odd(like(262, 0.2, 1.4), rest).why, []);
  assert.deepEqual(odd(like(340, 0.2, 1.4), rest).why, ['high']);
  assert.deepEqual(odd(like(260, 0.1, 1.4), rest).why, ['quiet']);
  assert.deepEqual(odd(like(260, 0.2, 2.4), rest).why, ['slow']);
  assert.deepEqual(odd(like(330, 0.2, 1.4), norms([150, 175, 200, 230, 270].map((hz) => like(hz, 0.2, 1.4)))).why, ['high'], 'however much they go up and down');
});
await test('the cards: every page that builds its lines lists them, whole, in the three languages', () => {
  assert.deepEqual(CARD_PAGES(ROOT).sort(), ['games/cards', 'games/memory', 'games/press', 'learn/animals', 'learn/body', 'learn/friends', 'learn/town']);
  const has = (dir, lang, line) => assert.ok(cardLines(ROOT, dir, lang).includes(line), `${dir}: ${line}`);
  has('learn/animals', 'ca', 'El sard menja eriçons.');
  has('learn/town', 'es', 'La maestra enseña a leer y a contar.');
  has('games/press', 'ca', 'El ca té gana.');
  has('games/memory', 'es', 'gato, pato');
  has('learn/town', 'en', 'The teacher! Where do they work?');
  for (const dir of CARD_PAGES(ROOT)) for (const lang of ['ca', 'es', 'en']) for (const l of cardLines(ROOT, dir, lang)) assert.doesNotMatch(l, /undefined|\[object|\[\w+\/|function/, l);
});

await test('Spanish and English: what their voices are given, and what counts as said', () => {
  const written = (raw, sentence) => new Map(pairs(raw, spoken, Speech.sentences)).get(sentence);
  assert.equal(lively.voiceText(written('¡Hola! ¿Qué come el dimoni?', 'Qué come el dimoni?'), 'es'), '¿Qué come el dimóni?', 'the opening mark comes back');
  assert.equal(lively.voiceText('¡En 1783, los primeros! (¡ACHÍS!)', 'es'), '¡En mil setecientos ochenta y tres, los primeros!, ¡Achís!');
  assert.equal(lively.voiceText('We ring 112 & wait 21 mins… OK?', 'en'), 'We ring one, one, two and wait twenty-one minutes… OK?');
  assert.equal(lively.voiceText('In 1903, 36 metres', 'en'), 'In nineteen oh three, thirty-six metres.');
  const judge = (lang) => judgeWith({ compare: (a, b) => lively.compare(a, b, lang), usual: (t) => lively.usual(t, lang) });
  assert.deepEqual(judge('es')('Llamamos al uno, uno, dos.', { heard: 'Llamamos al 1, 1, 2.', seconds: 1.8, gap: 0.2, flat: 1 }).why, []);
  assert.deepEqual(judge('es')('La vaca come plantas.', { heard: 'La vaca plantas.', seconds: 1.5, gap: 0.1, flat: 1 }).why, ['words']);
  assert.deepEqual(judge('en')('The knight can write.', { heard: 'The night can right.', seconds: 1.5, gap: 0.1, flat: 1 }).why, []);
  assert.deepEqual(judge('en')('Find the hidden cat.', { heard: 'Find the hidden dog.', seconds: 1.5, gap: 0.1, flat: 900 }).why, ['words', 'clipped'], 'another word, and a wave cut flat');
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
// Each test has a server of its own, with this list of clips and a silent one for each: hundreds of them come down, and through
// the browser's own interception every one of them took a trip to the test and back. fetched: the ones asked for ('ca/…', 'es/…', 'puppets/…').
async function voices({ seconds = 0.15, clips = manifest.clips, puppets } = {}) {
  const site = { fetched: [], clips, seconds };
  const { url, close } = await serve({ instead(path) {
    const file = path.split('/speech/')[1];
    if (file === 'manifest.json') return JSON.stringify({ clips: site.clips });
    if (file === 'puppets/manifest.json') return puppets && JSON.stringify({ clips: puppets.clips });
    if (!/^(es|ca|en|puppets\/\w+)\//.test(file || '')) return null;
    site.fetched.push(file);
    return wav(file.startsWith('puppets/') && puppets ? puppets.seconds(file.split('/')[1]) : site.seconds);
  } });
  return Object.assign(site, { url, close });
}
const browser = await chromium.launch({ channel: 'chrome' });
async function open(ctx, path, { muted = false, lang = 'es' } = {}) {
  const page = await ctx.newPage();
  if (ctx.pace) await faster(ctx, page, ctx.pace);
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text()); });
  // The phone's voices and what was said and played: window.__said, window.__played (and the players, to see one stop).
  await page.addInitScript(([voices, muted, lang]) => {
    if (!sessionStorage.getItem('test.init')) { // the first load only: a reload keeps what the page saved
      sessionStorage.setItem('test.init', '1');
      localStorage.setItem('mellis.muted', muted ? '1' : '0'); localStorage.setItem('mellis.played', '["-"]'); // she has been here before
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
  await page.goto(ctx.site.url + path);
  if (!path.includes('radio')) assert.ok(await page.evaluate(() => Kit.speech.load().then(() => Kit.speech.has('Te queremos', 'es'))));
  await page.locator('#controls .mute').waitFor();
  return page;
}
const { test: browserTest, run } = pool('test-speech, in Chrome', async (name, { pace, ...own }, fn) => { // pace: for those that wait for the clips, which a page asks for nine seconds after it opens
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', locale: 'es-ES', hasTouch: true, serviceWorkers: 'block' });
  ctx.pace = pace; ctx.site = await voices(own);
  try { await fn(ctx, ctx.site); } finally { await ctx.close(); await ctx.site.close(); }
});
// Waits until n clips are in the cache (waitForFunction takes a promise for a yes, so it cannot ask the cache).
async function inCache(page, n) {
  let have = 0;
  for (const end = Date.now() + 60000; Date.now() < end; await page.waitForTimeout(100)) {
    have = await page.evaluate((id) => caches.open(`${id}-speech`).then((c) => c.keys()).then((k) => k.length), ID);
    if (have >= n) return;
  }
  assert.fail(`${have} clips in the cache, not ${n}`);
}
const idle = (page) => page.waitForFunction(() => !Kit.speech.talking, null, { timeout: 5000 });

browserTest('the hub in Spanish: a tap on the bubble plays the recorded line, the phone stays quiet, the clips are cached', { pace: 6 }, async (ctx, site) => {
  const page = await open(ctx, '');
  await page.locator('#greeting').click();
  await page.waitForFunction(() => window.__played.length >= 1);
  await idle(page);
  const line = await page.locator('#greeting').textContent();
  assert.equal(await page.evaluate(() => window.__played.length), Speech.sentences(spoken(line)).length, `one clip per sentence: ${line}`);
  assert.deepEqual(await page.evaluate(() => window.__said), [], 'the phone\'s voice stays quiet');
  await inCache(page, 40); // the rest arrive by themselves
  assert.deepEqual(page.errors, []);
});
browserTest('a line with no clip falls back to the phone\'s voice: a name, Catalan (a Spanish voice when the Catalan one fails), English; an English word on a Spanish screen plays its clip', {}, async (ctx, site) => {
  const page = await open(ctx, '');
  await page.locator('.logo').click(); // a tap, so sound may start
  await page.evaluate(() => Mellis.speak('Hola, Lola.', 'es'));
  await page.waitForFunction(() => window.__said.length === 1);
  assert.deepEqual(await page.evaluate(() => window.__said[0]), { text: 'Hola, Lola.', voice: 'Mónica', lang: 'es-ES', pitch: 1.1, rate: 0.85 }, 'the best Spanish voice, not the robotic one listed first');
  await page.evaluate(() => Mellis.speak("T'estimem!", 'ca'));
  await page.waitForFunction(() => window.__said.length === 2);
  assert.deepEqual(await page.evaluate(() => window.__said[1]), { text: "T'estimem!", voice: 'Mónica', lang: 'es-ES', pitch: 1.1, rate: 0.85 }, 'Catalan: the listed voice fails, a Spanish one reads it');
  await page.evaluate(() => Mellis.speak('We love you! Hello, Lola.', 'en')); // one sentence of the two has a clip
  await page.waitForFunction(() => window.__said.length === 3);
  assert.deepEqual(await page.evaluate(() => [window.__said[2].text, window.__said[2].voice]), ['We love you! Hello, Lola.', 'Daniel'], 'all of it, in one voice');
  await page.evaluate(() => Mellis.speak('Cucú', 'es', { pitch: 1.9, rate: 1.05 }));
  await page.waitForFunction(() => window.__said.length === 4);
  assert.equal(await page.evaluate(() => window.__said[3].pitch), 1.9, 'a character\'s own pitch is the phone\'s voice');
  assert.equal(await page.evaluate(() => window.__played.length), 0, 'no clip for any of them');
  await page.evaluate(() => Mellis.speak('watermelon', 'en'));
  await page.waitForFunction(() => window.__played.length === 1);
  await idle(page);
  assert.equal(await page.evaluate(() => window.__said.length), 4, 'the phone stays quiet');
  assert.deepEqual(site.fetched.filter((f) => f.startsWith('en/')), [manifest.clips.en[Speech.key('watermelon')]], 'that clip, and no other in English');
  assert.deepEqual(page.errors, []);
});
browserTest('Catalan: a recorded line plays its clips; one sentence missing and the phone reads it whole; mute stops a clip', { seconds: 0.3 }, async (ctx, site) => {
  const page = await open(ctx, '', { lang: 'ca' });
  await page.locator('.logo').click(); // a tap, so sound may start
  await page.evaluate(() => Mellis.hush());
  await page.evaluate(() => { window.__played.length = 0; window.__said.length = 0; Mellis.speak('Hola! Som les Mellis. A què jugam avui?', 'ca'); });
  await page.waitForFunction(() => window.__played.length === 3);
  await idle(page);
  assert.deepEqual(await page.evaluate(() => window.__said), [], 'the phone\'s voice stays quiet');
  assert.equal(await page.evaluate(() => Mellis.recorded('Hola! Som les Mellis. A què jugam avui?', 'ca') && !Mellis.recorded('Hola! Aquesta frase no hi és.', 'ca')), true);
  await page.evaluate(() => Mellis.speak('Hola! Aquesta frase no hi és.', 'ca'));
  await page.waitForFunction(() => window.__said.length === 1);
  assert.deepEqual(await page.evaluate(() => [window.__said[0].text, window.__played.length]), ['Hola! Aquesta frase no hi és.', 3], 'all of it, in one voice');
  await idle(page);
  await page.evaluate(() => Mellis.speak('Hola! Som les Mellis. A què jugam avui?', 'ca'));
  await page.waitForFunction(() => window.__players.some((a) => !a.paused && a.src.startsWith('blob:')));
  await page.locator('#controls .mute').click();
  assert.ok(await page.evaluate(() => !Kit.speech.talking && window.__players.every((a) => a.paused)), 'the clip stopped');
  const played = await page.evaluate(() => window.__played.length);
  await page.evaluate(() => Mellis.speak("T'estimam!", 'ca'));
  await page.waitForTimeout(400);
  assert.deepEqual(await page.evaluate(() => [window.__played.length, window.__said.length]), [played, 1], 'nothing more once muted');
  assert.deepEqual(page.errors, []);
});
const cards = JSON.parse(readFileSync(join(ROOT, 'speech/cards.json'), 'utf8')), cardKeys = new Set(Object.values(cards).flat());
const cardFiles = new Set(['es', 'ca', 'en'].flatMap((l) => Object.entries(manifest.clips[l]).filter(([k]) => cardKeys.has(k)).map(([, f]) => f)));
const own = (lang, clips = manifest.clips) => Object.keys(clips[lang]).filter((k) => !cardKeys.has(k)).length; // the lab's own lines: not a page's cards
// a sixth of the clips and the line it says: enough to see which ones come, and all of them have to
const some = Object.fromEntries(Object.entries(manifest.clips).map(([lang, all]) => [lang, Object.fromEntries(Object.entries(all).filter(([k], i) => !(i % 6) || k === Speech.key('We love you')))]));
browserTest('a lesson brings its own cards, before the rest and never another page\'s, and says them with the twins\' voice', { pace: 6 }, async (ctx, site) => {
  const page = await open(ctx, 'learn/town/');
  const mine = cards['learn/town'].map((k) => manifest.clips.es[k]).filter(Boolean);
  await inCache(page, mine.length + own('es'));
  assert.deepEqual(site.fetched.filter((f) => cardFiles.has(f)).sort(), [...mine].sort());
  assert.ok(site.fetched.slice(0, mine.length).every((f) => mine.includes(f)), 'the cards first');
  await page.evaluate(() => __town.TK.begin(2));
  await page.waitForFunction(() => window.__played.length >= 1); // what the mission is about
  await page.waitForFunction(() => { const go = document.getElementById('go'); if (!go.hidden) go.click(); return !!__town.TK.cur?.now; });
  await page.waitForFunction(() => window.__played.length >= 2); // «¡La maestra! ¿Dónde trabaja?»
  for (const lang of ['es', 'ca', 'en']) assert.equal(await page.evaluate((l) => { Mellis.setLang(l); return MELLIS_LINES().filter((x) => /\{|undefined|\[object/.test(x)).length; }, lang), 0);
  assert.deepEqual(await page.evaluate(() => window.__said), [], 'the phone never speaks');
  assert.deepEqual(page.errors, []);
});
browserTest('only the clips of the language in use come down; switching the language brings the other\'s and speaks with them', { clips: some, pace: 6 }, async (ctx, site) => {
  const page = await open(ctx, '');
  await inCache(page, own('es', some));
  assert.ok(site.fetched.every((f) => f.startsWith('es/')), 'Spanish: nothing else is fetched');
  await page.locator('#controls .langs [data-lang=en]').click();
  await inCache(page, own('es', some) + own('en', some));
  assert.ok(site.fetched.every((f) => /^e[sn]\//.test(f)), 'then English: nothing in Catalan');
  assert.equal(site.fetched.filter((f) => cardFiles.has(f)).length, 0, 'the hub brings no cards');
  await page.evaluate(() => { Mellis.hush(); window.__played.length = 0; window.__said.length = 0; Mellis.speak('We love you!', 'en'); });
  await page.waitForFunction(() => window.__played.length === 1);
  assert.deepEqual(await page.evaluate(() => window.__said), []);
  assert.deepEqual(page.errors, []);
});
browserTest('the Cheetah asks her to listen to a word when it is recorded, also on a phone with no Catalan voice; never with the Spanish one', {}, async (ctx, site) => {
  const words = heardWords(ROOT);
  assert.ok(words.length > 20 && words.includes('sol'));
  const race = async (withClips) => {
    const page = await ctx.newPage();
    const ca = withClips ? Object.fromEntries(words.map((w) => [Speech.key(w), `ca/${Speech.key(w)}-abc123.m4a`])) : {};
    site.clips = { ...manifest.clips, ca };
    await page.addInitScript((voices) => {
      localStorage.setItem('mellis.lang', 'ca'); localStorage.setItem('mellis.muted', '0');
      Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => voices, cancel() {}, addEventListener() {}, speak(u) { setTimeout(() => u.onend && u.onend(), 20); } }, configurable: true });
      window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    }, VOICES.filter((v) => v.lang !== 'ca-ES'));
    await page.goto(`${site.url}games/cheetah/index.html`);
    await page.evaluate(() => Kit.speech.load());
    await page.locator('.mode[data-mode=abc]').click();
    const kinds = await page.evaluate(() => window.__chita.race.qs.map((q) => q.kind));
    await page.close();
    return kinds;
  };
  assert.ok((await race(true)).includes('heard'), 'recorded: she listens');
  assert.ok(!(await race(false)).includes('heard'), 'not recorded: only pictures, as before');
});
browserTest('What\'s new reads its items from clips, one after another; Entendido stops it', { seconds: 0.05 }, async (ctx, site) => {
  const page = await open(ctx, '');
  await page.locator('#news-banner').click();
  await page.locator('#news-pop:not([hidden])').waitFor();
  await page.waitForFunction(() => window.__played.length >= 3, null, { timeout: 8000 });
  assert.deepEqual(await page.evaluate(() => window.__said), [], 'every item is recorded');
  await page.locator('#news-ok').click();
  await idle(page);
  assert.deepEqual(page.errors, []);
});
browserTest('mute stops a clip mid-line, is remembered, and keeps the recorded and the phone\'s voice quiet', { seconds: 4 }, async (ctx, site) => {
  const page = await open(ctx, '');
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
const all = parts(), names = [...new Set(Object.values(all).flatMap(Object.keys))], secs = (v) => 0.1 + 0.05 * names.indexOf(v), missing = Speech.key('My house is made of straw');
const clips = Object.fromEntries(names.map((v) => [v, Object.fromEntries(Object.values(all).flatMap((p) => p[v] || []).filter((k) => k !== missing).map((k) => [k, `puppets/${v}/${k}-abc123.m4a`]))]));
browserTest('the puppets: each one plays the clips of its own voice, only those of the play she opened; a line with a sentence missing is the phone\'s, bent', { puppets: { clips, seconds: secs } }, async (ctx, site) => {
  const here = new Set(Object.entries(all.pigs).flatMap(([v, keys]) => keys.map((k) => clips[v][k])).filter(Boolean)), fetched = () => new Set(site.fetched.filter((f) => f.startsWith('puppets/')));
  const page = await open(ctx, 'games/puppets/index.html?play=pigs&cast=0', { lang: 'en' });
  // whose clips have been played: each voice's last a different time
  const heard = async () => { const sizes = await page.evaluate(() => Promise.all(window.__played.map((u) => fetch(u).then((r) => r.arrayBuffer()).then((b) => b.byteLength)))); return sizes.map((n) => names.find((v) => wav(secs(v)).length === n)); };
  const fresh = async () => { await page.evaluate(() => { Mellis.hush(); window.__played.length = 0; window.__said.length = 0; }); };
  await page.locator('#play-options .play-opt').first().waitFor();
  for (const end = Date.now() + 30000; fetched().size < here.size && Date.now() < end;) await page.waitForTimeout(100);
  assert.deepEqual([...fetched()].sort(), [...here].sort(), 'the clips of this play, and no others');
  await page.locator('#play-reh-stage').click({ position: { x: 5, y: 5 } }); // a tap, so sound may start
  await page.waitForTimeout(300); await fresh();
  await page.locator('#play-say').click();
  await page.waitForFunction(() => window.__played.length === 1);
  await idle(page);
  assert.deepEqual([await heard(), await page.evaluate(() => window.__said)], [['narrator'], []], 'the cue: the narrator');
  const options = await page.locator('#play-options .play-opt').allInnerTexts(), right = options.findIndex((x) => /made of straw/.test(x)), other = options.findIndex((_, i) => i !== right);
  await fresh();
  await page.locator('#play-options .opt-say').nth(other).click();
  await page.waitForFunction((n) => window.__played.length === n, Speech.sentences(spoken(options[other])).length);
  await idle(page);
  assert.deepEqual([[...new Set(await heard())], await page.evaluate(() => window.__said)], [['small'], []], 'a line of the first pig: the first pig');
  await fresh();
  await page.locator('#play-options .opt-say').nth(right).click();
  await page.waitForFunction(() => window.__said.length === 1);
  assert.deepEqual(await page.evaluate(() => [window.__said[0], window.__played.length]), [{ text: 'Look! My house is made of straw!', voice: 'Daniel', lang: 'en-GB', pitch: 1.08, rate: 0.88 }, 0], 'all of it, in one voice');
  await idle(page); await fresh();
  const mouth = await page.evaluate(() => new Promise((ok) => { const v = []; PuppetVoices.say('wolf', 'Little pig, little pig, let me in!', { mouth: (x) => v.push(x), then: () => ok(v) }); }));
  assert.deepEqual([await heard(), await page.evaluate(() => window.__said)], [['wolf'], []], 'the wolf\'s: the wolf');
  assert.ok(mouth.length > 3 && mouth.slice(-3).every((x) => x === 0), `the mouth follows the clip, a silent one: ${mouth}`);
  assert.deepEqual(page.errors, []);
});
browserTest('Ràdio Mellis is left as it was: no recorded voice there, the phone\'s voice reads', {}, async (ctx, site) => {
  const page = await open(ctx, 'games/radio/index.html');
  assert.equal(await page.evaluate(() => !!(window.Kit && Kit.speech)), false, 'the page does not load the kit\'s voice');
  await page.locator('#controls .mute').click(); await page.locator('#controls .mute').click(); // a tap, still unmuted
  await page.evaluate(() => Mellis.speak('Te queremos', 'es'));
  await page.waitForFunction(() => window.__said.length === 1);
  assert.equal(await page.evaluate(() => window.__played.length), 0);
});
browserTest('the families page: the voice picker lists the phone\'s voices best first, and the choice reads what is not recorded', {}, async (ctx, site) => {
  const page = await open(ctx, 'families/index.html');
  const pick = page.locator('#voice .kit-sp-pick');
  assert.deepEqual((await pick.locator('option').allTextContents()).slice(0, 3).map((s) => s.trim()), ['Automática: Mónica', 'Mónica', 'Paulina (es-MX)']);
  await pick.selectOption({ label: 'Paulina (es-MX)' });
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('mellis.voice.es'))), 'com.apple.voice.compact.es-MX.Paulina');
  await page.evaluate(() => Mellis.speak('Hola, Lola.', 'es'));
  await page.waitForFunction(() => window.__said.length === 1);
  assert.equal(await page.evaluate(() => window.__said[0].voice), 'Paulina');
  await page.locator('#controls .langs [data-lang=ca]').click();
  assert.match(await page.locator('#voice').innerText(), /veu del dispositiu/, 'in the page\'s language');
  for (const [lang, say] of [['ca', /fetes amb ordinador/], ['es', /hechas con ordenador/], ['en', /made by a computer/]]) { // the licences ask for it: never without these
    await page.locator(`#controls .langs [data-lang=${lang}]`).click();
    const credit = page.locator('#voice-credit');
    assert.match(await credit.innerText(), say);
    assert.match(await credit.innerText(), /F5-CaTTS.*Barcelona Supercomputing Center.*Chatterbox.*Resemble AI.*OpenSLR 69.*2018, 2019 Google.*CC BY-SA 4\.0.*modif.*Ming-3\.0-tts.*inclusionAI/s);
    assert.deepEqual(await credit.locator('a').evaluateAll((a) => a.map((x) => x.href)), ['https://huggingface.co/BSC-LT/F5-CaTTS', 'https://huggingface.co/ResembleAI/Chatterbox-Multilingual-es-es', 'https://www.openslr.org/69/', 'https://creativecommons.org/licenses/by-sa/4.0/', 'https://huggingface.co/inclusionAI/Ming-3.0-tts-0.5B']);
  }
  assert.deepEqual(page.errors, []);
});

await run();
await browser.close();
console.log(`test-speech, without a browser: ${passed} passed${failed ? `, ${failed} FAILED` : ''}`);
if (failed) process.exitCode = 1;

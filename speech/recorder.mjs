// The recorder every voice shares: which sentences have no clip, several takes of each until one is good, the clip, the list of
// what was done. Each voice brings its own worker and its own words: speech/catalan/ (npm run speech:ca), speech/lively/
// (npm run speech:es, npm run speech:en) and speech/puppets/ (npm run speech:puppets, a voice for each character). On the family's Mac
// only; the tests and GitHub never need it. docs/DEVELOPMENT.md, "The voices".
//   npm run speech:<ca|es|en|puppets>     records the new and the changed lines, takes out the clips nothing says any more
//     -- --setup                          once: the voice and the recogniser, OUTSIDE the repo
//     -- --last <folder>[,<folder>]       those pages after everything else (their texts are still being written)
//     -- --only <file>                    only the lines of a text file (one a line, as they are written in the lab); removes nothing
//     -- --clean                          only takes out the clips nothing says any more (needs no voice)
//     -- --dry                            what it would record, what the voice would be given, and about how long that takes
//     -- --doubts                         the clips the recogniser was not sure of, to listen to
//     -- --odd                            the clips that are higher, louder or quicker than the rest: records them again, nearer to it
//     -- --keep <key>[,<key>]             a person has listened: this clip is fine
//     -- --redo <key>[,<key>]             a person has listened: record it again with other seeds
// It can be stopped at any time (Ctrl-C) and run again: every clip is written down as soon as it is good.
//
// One clip a sentence: speech/<lang>/<key>-<tag>.m4a and clips.<lang> in speech/manifest.json, which the kit plays ("external" in
// speech/config.json). takes.json remembers, for each key, what the voice was given (say), the seed, and, when the recogniser was
// not sure, why (doubt) and what it heard; ear: true once a person has said it is fine. No text is ever sent anywhere.
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { heardWords, texts, spokenForm } from './phrases.mjs';
import { encode, voiceTag } from '../kit/tools/speech.mjs';
import { measure, norms, odd } from './odd.mjs';

const SPEECH = dirname(fileURLToPath(import.meta.url)), ROOT = join(SPEECH, '..');
const Speech = createRequire(import.meta.url)(join(ROOT, 'kit/speech.js'));
export const CACHE = process.env.RVLABS_SPEECH_CACHE || join(homedir(), '.cache', 'rvlabs-speech');
const json = (f, d) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return d; } };
const save = (f, x) => { writeFileSync(`${f}.new`, `${JSON.stringify(x, null, 1)}\n`); renameSync(`${f}.new`, f); };
export const config = json(join(SPEECH, 'config.json'));

// ---------- the sentences, and what the voice is given for each ----------
const plain = (s) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\p{Extended_Pictographic}|\u{FE0F}|\u{200D}/gu, '');
// The sentences of a written text as [spoken, written]: spoken is what the app looks up, written the same words with their own ! ? …
// Both have the same letters and digits in the same order, so each sentence takes its stretch of the written text.
export function pairs(raw, spoken, sentences) {
  const text = plain(raw).normalize('NFC'), out = [];
  const mark = (c) => /[\p{L}\p{N}]/u.test(c);
  let at = 0;
  for (const s of sentences(spoken(raw))) {
    let left = [...s].filter(mark).length, from = -1;
    for (; at < text.length && left; at++) if (mark(text[at])) { if (from < 0) from = at; left--; }
    while (from > 0 && /[¡¿]/.test(text[from - 1])) from--; // Spanish opens its questions too
    while (at < text.length && !/[\s\p{L}\p{N}]/u.test(text[at])) at++; // its closing punctuation
    out.push([s, text.slice(Math.max(0, from), at)]);
  }
  return out;
}
export function sentencesOf(list, voiceText) {
  const spoken = spokenForm(ROOT), out = new Map();
  for (const raw of list) for (const [text, written] of pairs(raw, spoken, Speech.sentences)) {
    const key = Speech.key(text);
    if (/\p{L}/u.test(text) && !out.has(key)) out.set(key, { key, text, say: voiceText(written) });
  }
  return out;
}

// ---------- the worker (voice.py): says a text, and tells what a recogniser hears in it ----------
export async function startWorker(python, args) {
  const p = spawn(python, ['-I', ...args], { stdio: ['pipe', 'pipe', 'pipe'] });
  let log = '';
  p.stderr.on('data', (d) => { log = (log + d).slice(-3000); });
  const lines = createInterface({ input: p.stdout })[Symbol.asyncIterator]();
  const next = async () => { const { value, done } = await lines.next(); if (done) throw new Error(`the voice stopped:\n${log}`); return JSON.parse(value); };
  await next(); // ready
  return { say: async (text, seed, out, voice) => { p.stdin.write(`${JSON.stringify({ text, seed, out, voice })}\n`); const r = await next(); if (r.error) throw new Error(`${text}: ${r.error}`); return r; }, stop: () => p.stdin.end() };
}

// ---------- the check: is this take good? ----------
// score 0 is perfect; why says what is doubtful. words: too much of it sounds like something else, or a word is not there at all.
// extra: something nobody wrote. slow, fast: how long it lasts against what this voice takes for a text that long. gap: a silence too
// long for its commas. clipped: the top of the wave is cut flat, which a loudspeaker plays as a crackle. All by sound, not by
// spelling: a recogniser writes «sóc», «quan» or «a chim» in its own way. dull: an exclamation with no life in it, worth another take
// but never a doubt.
export function judgeWith({ compare, usual }) {
  return (say, take) => {
    const { miss, lost, extra } = compare(say, take.heard), letters = (say.match(/\p{L}/gu) || []).length;
    const pace = take.seconds / usual(say);
    const gap = take.gap > (/[,:…!?.](?=\s)/.test(say) ? 0.9 : 0.35);
    const why = [];
    if (lost.length || miss > (letters < 12 ? 0.3 : 0.15)) why.push('words');
    if (extra) why.push('extra');
    if (pace > 1.7 || pace < 0.55) why.push(pace > 1 ? 'slow' : 'fast');
    if (gap) why.push('gap');
    if (take.flat > 12) why.push('clipped');
    const dull = take.move != null && say.includes('!') && letters > 7 && take.move < 9;
    return { score: miss + lost.length * 0.5 + (extra ? 0.1 : 0) + Math.max(0, Math.abs(Math.log(pace)) - 0.35) + (gap ? 0.3 : 0) + (take.flat > 12 ? 1 : 0) + (dull ? 0.03 : 0), miss, pace, why, dull };
  };
}
export const SEEDS = [7, 42, 11, 23, 101]; // 7 is the one the family listened to

// The best of the takes: the first good one, else the least bad after trying every seed. also(take): one more check of it.
export async function record(w, say, tmp, judge, { seeds = SEEDS, also = () => ({ why: [], far: 0 }) } = {}) {
  let best = null;
  for (const [i, seed] of seeds.entries()) {
    const file = join(tmp, `${seed}.wav`);
    let take;
    try { take = { seed, file, ...(await w.say(say, seed, file)) }; } catch (e) { if (/stopped/.test(e.message)) throw e; continue; } // a take with no sound in it
    Object.assign(take, judge(say, take));
    const more = also(take);
    take.why.push(...more.why.filter((x) => !take.why.includes(x)));
    take.score += more.why.length * 0.2 + more.far * 0.02;
    if (!best || take.score < best.score) best = take;
    if (!best.why.length && (!best.dull || i >= 2)) break;
  }
  return best;
}

// ---------- WAV → the clip: every one as loud as the next, then AAC as the kit makes it ----------
export function clip(wavFile, tmp, { rms, peak }) {
  const b = readFileSync(wavFile), at = b.indexOf('data', 12, 'latin1') + 8, n = (b.length - at) >> 1;
  let sum = 0, count = 0, top = 0;
  for (let i = 0; i < n; i++) { const v = b.readInt16LE(at + i * 2) / 32768, a = Math.abs(v); if (a > top) top = a; if (a > 0.005) { sum += v * v; count++; } }
  const gain = Math.min(rms / Math.sqrt(sum / count), peak / top);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(b.readInt16LE(at + i * 2) * gain))), at + i * 2);
  writeFileSync(wavFile, b);
  return encode(wavFile, tmp);
}

// The clip as the phones play it, 16 kHz: how high, loud and quick it is (odd.mjs).
function heardAs(say, file, tmp, usual) {
  const wav = join(tmp, 'heard.wav');
  execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@16000', '-c', '1', file, wav]);
  const b = readFileSync(wav), at = b.indexOf('data', 12, 'latin1') + 8;
  return measure(say, Float32Array.from({ length: (b.length - at) >> 1 }, (_, i) => b.readInt16LE(at + i * 2) / 32768), usual);
}

// ---------- run ----------
// of: lang, takesFile, voiceText, compare, usual, worker, setup, seconds (about how long a sentence takes to record)
// A voice that is not one of the twins' three brings its own: list (its lines), voice (as in speech/config.json), folder (of its clips, in
// speech/), manifestFile, and name and names, what it and its fellows are called there, in order.
let tmpDir = null;
const workFolder = () => { if (!tmpDir) { tmpDir = mkdtempSync(join(tmpdir(), 'speech-')); process.on('exit', () => rmSync(tmpDir, { recursive: true, force: true })); } return tmpDir; };
export async function recorder({ lang, takesFile, voiceText, compare, usual, worker, setup, seconds, extra = [], list = null, voice = config.voices[lang], folder = lang, manifestFile: MANIFEST = join(SPEECH, 'manifest.json'), name = lang, names = ['es', 'ca', 'en'] }) {
  const VOICE = voiceTag({ provider: voice.provider, voice: voice.voice, settings: voice.settings }), judge = judgeWith({ compare, usual });
  // The tag in a clip's name: a new voice, new words or another take is a new file, so the phones fetch it.
  const tagOf = (say, seed) => createHash('sha256').update(`${VOICE}|${say}|${seed}`).digest('hex').slice(0, 6);
  const cards = (config.cards || []).includes(lang), sentences = (list) => sentencesOf(list, voiceText), TAKES = takesFile;
  const argv = process.argv.slice(2), flag = (n) => argv.includes(`--${n}`), opt = (n) => { const i = argv.indexOf(`--${n}`); return i < 0 ? undefined : argv[i + 1]; };
  if (flag('setup')) return setup();
  const last = (opt('last') || '').split(',').filter(Boolean);
  for (const d of last) if (!existsSync(join(ROOT, d))) throw new Error(`no folder ${d}`);
  const all = sentences(list || [...texts(ROOT, lang, { cards, only: (d) => !last.includes(d) }), ...extra, ...(last.length ? texts(ROOT, lang, { cards, only: (d) => last.includes(d) }) : [])]);
  const takes = json(TAKES, {}), manifest = json(MANIFEST, { clips: {} });
  const clips = manifest.clips[name] || {};
  const write = () => {
    save(TAKES, Object.fromEntries(Object.entries(takes).sort(([a], [b]) => (a < b ? -1 : 1))));
    const now = { ...json(MANIFEST, manifest).clips, [name]: Object.fromEntries(Object.entries(clips).sort()) };
    manifest.clips = Object.fromEntries(names.filter((l) => now[l] && Object.keys(now[l]).length).map((l) => [l, now[l]])); // the kit's order
    writeFileSync(`${MANIFEST}.new`, `${JSON.stringify(manifest, null, 2)}\n`);
    renameSync(`${MANIFEST}.new`, MANIFEST); // whole or not at all: it may be stopped at any moment
  };
  const keys = (n) => { const list = (opt(n) || '').split(',').filter(Boolean); for (const k of list) if (!takes[k]) throw new Error(`no clip with the key ${k}`); return list; };
  const text = (k) => all.get(k)?.text ?? takes[k].say;
  if (flag('doubts')) {
    const list = Object.entries(takes).filter(([, t]) => t.doubt && !t.ear);
    for (const [k, t] of list) console.log(`${k}  ${t.doubt.padEnd(12)}  ${text(k)}  →  heard: ${t.heard || '(nothing)'}\n             speech/${clips[k]}`);
    return console.log(`${list.length} clip(s) to listen to: --keep <key> if it is fine, --redo <key> to try again`);
  }
  if (flag('keep')) { for (const k of keys('keep')) takes[k].ear = true; return write(); }

  const redo = new Set(keys('redo')), tmp = workFolder();
  let rest = null; // how the whole set sounds, for --odd
  const before = new Map(); // and how far from it each clip that is recorded again was
  if (flag('odd')) {
    const all = Object.keys(clips).filter((k) => takes[k]).map((k) => ({ k, m: heardAs(takes[k].say, join(SPEECH, clips[k]), tmp, usual) }));
    rest = norms(all.map((x) => x.m));
    const far = all.map((x) => ({ ...x, ...odd(x.m, rest) })).filter((x) => x.why.length && !takes[x.k].ear);
    for (const { k, why, m } of far) console.log(`${k}  ${why.join(' ').padEnd(10)}  ${m.pitch == null ? '' : `${Math.round(200 * 2 ** (m.pitch / 12))} Hz  `}${m.loud.toFixed(1)} dB  ×${(2 ** m.pace).toFixed(2)}  ${text(k)}`);
    console.log(`${far.length} of ${all.length} clips stand out`);
    if (flag('dry')) return;
    const said = new Set();
    for (const { k } of far) if (!said.has(takes[k].say)) { said.add(takes[k].say); redo.add(k); }
    for (const { k, why, far: by } of far) before.set(k, { why, score: why.length * 0.2 + by * 0.02 });
  }
  const some = opt('only') && [...sentences(readFileSync(opt('only'), 'utf8').split('\n').filter(Boolean)).values()];
  for (const x of some || []) if (!all.has(x.key)) console.log(`not in the lab, left out: ${x.text}`);
  const wanted = some ? new Map(some.filter((x) => all.has(x.key)).map((x) => [x.key, all.get(x.key)])) : all; // said as the lab writes it
  const fresh = (x) => takes[x.key]?.say === x.say && clips[x.key] === `${folder}/${x.key}-${tagOf(x.say, takes[x.key].seed)}.m4a` && existsSync(join(SPEECH, clips[x.key]));
  const again = flag('redo') || flag('odd');
  const todo = flag('clean') ? [] : [...wanted.values()].filter((x) => (again ? redo.has(x.key) : !fresh(x)));
  const letters = todo.reduce((n, x) => n + x.say.length, 0);
  if (flag('dry')) {
    for (const x of todo) console.log(`${x.key}  ${x.say}`);
    return console.log(`would record ${todo.length} sentences (${letters} characters), about ${Math.ceil(todo.length * seconds / 60)} minutes`);
  }
  let done = 0, doubts = 0, removed = 0;
  if (todo.length) {
    const w = await worker(), start = Date.now();
    mkdirSync(join(SPEECH, folder), { recursive: true });
    try {
      for (const x of todo) {
        const used = takes[x.key]?.seed, seeds = redo.has(x.key) ? [1, 2, 3, 4, 5].map((i) => used + i * 1000) : SEEDS;
        // «Perfecte!» alone and before another sentence are two keys and one sound: said once, the same clip for both
        const twin = !redo.has(x.key) && Object.keys(takes).find((k) => k !== x.key && takes[k].say === x.say && clips[k]?.endsWith(`-${tagOf(x.say, takes[k].seed)}.m4a`));
        const take = twin ? { ...takes[twin], why: takes[twin].doubt ? takes[twin].doubt.split(' ') : [] } : await record(w, x.say, tmp, judge, { seeds, also: rest && ((t) => { const loud = join(tmp, 'loud.m4a'); writeFileSync(loud, clip(t.file, tmp, voice.settings)); return odd(heardAs(x.say, loud, tmp, usual), rest); }) || undefined });
        if (!take) { console.log(`${++done}/${todo.length}  ✗ no take has any sound, left to the phone  ${x.say}`); continue; }
        const was = before.get(x.key);
        if (was && take.why.length && take.score >= was.score) { // no new take is nearer: the clip stays, for a person to listen to
          for (const k of Object.keys(takes)) if (takes[k].say === x.say) takes[k].doubt = was.why.join(' ');
          write();
          done++; doubts++;
          console.log(`${done}/${todo.length}  ? ${was.why.join(' ')}, as before  ${x.say}`);
          continue;
        }
        const sound = twin ? readFileSync(join(SPEECH, clips[twin])) : clip(take.file, tmp, voice.settings);
        for (const key of redo.has(x.key) ? Object.keys(takes).filter((k) => takes[k].say === x.say) : [x.key]) {
          const file = `${folder}/${key}-${tagOf(x.say, take.seed)}.m4a`, old = clips[key];
          writeFileSync(join(SPEECH, file), sound);
          if (old && old !== file) rmSync(join(SPEECH, old), { force: true });
          clips[key] = file;
          takes[key] = { say: x.say, seed: take.seed, ...(take.why.length && { doubt: take.why.join(' '), heard: take.heard }) };
        }
        write();
        done++; if (take.why.length) doubts++;
        console.log(`${done}/${todo.length}  ${take.why.length ? `? ${take.why.join(' ')} (heard: ${take.heard})` : 'ok'}  ${x.say}`);
      }
    } finally { w.stop(); }
    console.log(`${done} recorded in ${Math.round((Date.now() - start) / 60000)} minutes`);
  }
  if (!opt('only') && !again) { // what nothing says any more goes
    for (const k of Object.keys(clips)) if (!all.has(k)) { delete clips[k]; removed++; }
    for (const k of Object.keys(takes)) if (!clips[k]) delete takes[k];
    const named = new Set(Object.values(clips));
    if (existsSync(join(SPEECH, folder))) for (const f of readdirSync(join(SPEECH, folder))) if (!named.has(`${folder}/${f}`)) rmSync(join(SPEECH, folder, f));
    write();
  }
  const size = Object.values(clips).reduce((n, f) => n + statSync(join(SPEECH, f)).size, 0);
  console.log(`${name === lang ? `speech:${lang}` : name}: ${done} recorded, ${removed} removed, ${Object.keys(clips).length} of ${all.size} sentences have a clip (${Math.round(size / 1024)} KB)${doubts ? `; ${doubts} to listen to: npm run speech:${name === lang ? lang : 'puppets'} -- --doubts` : ''}`);
}

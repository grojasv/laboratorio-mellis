// Records the Catalan lines with F5-CaTTS, on the family's Mac only: npm run speech:ca. Optional: the tests, `npm run speech` and
// GitHub never need it, and a Catalan line with no clip is read by the phone's voice. docs/DEVELOPMENT.md, "The Catalan voice".
//   npm run speech:ca -- --setup          once: the Python environment, the voice and the recogniser, about 5 GB, OUTSIDE the repo
//   npm run speech:ca                     records the new and the changed lines, takes out the clips nothing says any more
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
// One clip a sentence, like the Spanish: speech/ca/<key>-<tag>.m4a and clips.ca in speech/manifest.json, which the kit plays
// ("external" in speech/config.json). speech/catalan/takes.json remembers, for each key, what the voice was given (say), the seed,
// and, when the recogniser was not sure, why (doubt) and what it heard; ear: true once a person has said it is fine.
// Everything runs here: no text is ever sent anywhere.
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { createWriteStream, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { heardWords, texts, spokenForm } from '../phrases.mjs';
import { encode, respell, voiceTag } from '../../kit/tools/speech.mjs';
import { compare, pairs, voiceText } from './words.mjs';
import { measure, norms, odd, usual } from './odd.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '../..'), SPEECH = join(ROOT, 'speech');
const Speech = createRequire(import.meta.url)(join(ROOT, 'kit/speech.js'));
export const HOME = join(process.env.RVLABS_SPEECH_CACHE || join(homedir(), '.cache', 'rvlabs-speech'), 'f5-cattts');
const json = (f, d) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return d; } };
const save = (f, x) => { writeFileSync(`${f}.new`, `${JSON.stringify(x, null, 1)}\n`); renameSync(`${f}.new`, f); };
const config = json(join(SPEECH, 'config.json')), voice = config.voices.ca;
const TAKES = join(HERE, 'takes.json'), MANIFEST = join(SPEECH, 'manifest.json');

// ---------- the sentences, and what the voice is given for each ----------
const cards = (config.cards || []).includes('ca');
export function sentences(list = [...texts(ROOT, 'ca', { cards }), ...heardWords(ROOT)]) {
  const spoken = spokenForm(ROOT), out = new Map();
  for (const raw of list) for (const [text, written] of pairs(raw, spoken, Speech.sentences)) {
    const key = Speech.key(text);
    if (/\p{L}/u.test(text) && !out.has(key)) out.set(key, { key, text, say: voiceText(written, (t) => respell(t, voice.respell)) });
  }
  return out;
}
// The tag in a clip's name: a new voice, new words or another take is a new file, so the phones fetch it.
const VOICE = voiceTag({ provider: voice.provider, voice: voice.voice, settings: voice.settings });
const tagOf = (say, seed) => createHash('sha256').update(`${VOICE}|${say}|${seed}`).digest('hex').slice(0, 6);

// ---------- the worker (voice.py): says a text, and tells what a recogniser hears in it ----------
export async function worker() {
  if (!existsSync(join(HOME, 'ready'))) throw new Error('the Catalan voice is not on this computer yet: npm run speech:ca -- --setup (Apple Silicon Mac, about 5 GB outside the repo)');
  const p = spawn(join(HOME, 'env/bin/python'), ['-I', join(HERE, 'voice.py'), HOME, JSON.stringify(voice.settings)], { stdio: ['pipe', 'pipe', 'pipe'] });
  let log = '';
  p.stderr.on('data', (d) => { log = (log + d).slice(-3000); });
  const lines = createInterface({ input: p.stdout })[Symbol.asyncIterator]();
  const next = async () => { const { value, done } = await lines.next(); if (done) throw new Error(`the voice stopped:\n${log}`); return JSON.parse(value); };
  await next(); // ready
  return { say: async (text, seed, out) => { p.stdin.write(`${JSON.stringify({ text, seed, out })}\n`); const r = await next(); if (r.error) throw new Error(`${text}: ${r.error}`); return r; }, stop: () => p.stdin.end() };
}

// ---------- the check: is this take good? ----------
// score 0 is perfect; why says what is doubtful. words: too much of it sounds like something else, or a word is not there at all.
// extra: something nobody wrote. slow, fast: how long it lasts against what this voice takes for a text that long. gap: a silence too
// long for its commas. All by sound, not by spelling: the recogniser writes «sóc», «quan» or «a chim» in its own way.
export function judge(say, take) {
  const { miss, lost, extra } = compare(say, take.heard), letters = (say.match(/\p{L}/gu) || []).length;
  const pace = take.seconds / usual(say);
  const gap = take.gap > (/[,…!?.](?=\s)/.test(say) ? 0.9 : 0.35);
  const why = [];
  if (lost.length || miss > (letters < 12 ? 0.3 : 0.15)) why.push('words');
  if (extra) why.push('extra');
  if (pace > 1.7 || pace < 0.55) why.push(pace > 1 ? 'slow' : 'fast');
  if (gap) why.push('gap');
  return { score: miss + lost.length * 0.5 + (extra ? 0.1 : 0) + Math.max(0, Math.abs(Math.log(pace)) - 0.35) + (gap ? 0.3 : 0), miss, pace, why };
}
export const SEEDS = [7, 42, 11, 23, 101]; // 7 is the one the family listened to

// The best of the takes: the first good one, else the least bad after trying every seed. also(take): one more check of it.
export async function record(w, say, tmp, { seeds = SEEDS, also = () => ({ why: [], far: 0 }) } = {}) {
  let best = null;
  for (const seed of seeds) {
    const file = join(tmp, `${seed}.wav`), take = { seed, file, ...(await w.say(say, seed, file)) };
    Object.assign(take, judge(say, take));
    const more = also(take);
    take.why.push(...more.why.filter((x) => !take.why.includes(x)));
    take.score += more.why.length * 0.2 + more.far * 0.02;
    if (!best || take.score < best.score) best = take;
    if (!take.why.length) break;
  }
  return best;
}

// ---------- WAV → the clip: every one as loud as the next, then AAC as the kit makes it ----------
export function clip(wavFile, tmp) {
  const b = readFileSync(wavFile), at = b.indexOf('data', 12, 'latin1') + 8, n = (b.length - at) >> 1, { rms, peak } = voice.settings;
  let sum = 0, count = 0, top = 0;
  for (let i = 0; i < n; i++) { const v = b.readInt16LE(at + i * 2) / 32768, a = Math.abs(v); if (a > top) top = a; if (a > 0.005) { sum += v * v; count++; } }
  const gain = Math.min(rms / Math.sqrt(sum / count), peak / top);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(b.readInt16LE(at + i * 2) * gain))), at + i * 2);
  writeFileSync(wavFile, b);
  return encode(wavFile, tmp);
}

// The clip as the phones play it, 16 kHz: how high, loud and quick it is (odd.mjs).
function heardAs(say, file, tmp) {
  const wav = join(tmp, 'heard.wav');
  execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@16000', '-c', '1', file, wav]);
  const b = readFileSync(wav), at = b.indexOf('data', 12, 'latin1') + 8;
  return measure(say, Float32Array.from({ length: (b.length - at) >> 1 }, (_, i) => b.readInt16LE(at + i * 2) / 32768));
}

// ---------- setup ----------
const HF = 'https://huggingface.co';
const VOICE_REPO = `${HF}/BSC-LT/F5-CaTTS/resolve/71aca8ca205811edc24a541e929c9a24eb018dc1`, VOCOS = `${HF}/charactr/vocos-mel-24khz/resolve/0feb3fdd929bcd6649e0e7c5a688cf7dd012ef21`;
const EARS = `${HF}/OpenVoiceOS-Model-Exports/stt-ca-es-conformer-transducer-large-onnx/resolve/c43ddeda9f8bb739deb26162a6727cd47d52484a`;
const FILES = [ // where it goes, where it comes from (a fixed version of each), and its SHA-256
  ['model/model.pt', `${VOICE_REPO}/Small/model_660000.pt`, 'a25c0627d8c74bf7e617dd1fe046848aaeab53c876676df74c87c02931dd6023'],
  ['model/vocab.txt', `${VOICE_REPO}/Small/vocab.txt`, '19b70941c105742b57aa33043c150483a2613dc0a9b8d424b270f32b94c1b577'],
  ['model/ref.wav', `${VOICE_REPO}/f5_catts_samples/caf_07803/caf_07803_ref.wav`, '9c7d53c046a1275820143730209b537aa03b9999a33258526b11c72d84fc4e10'],
  ['model/card.md', `${VOICE_REPO}/README.md`, '411dafa2749ba93c1b2fab54d54e66080169e8d7fa629bb853ecee3e110f59b0'],
  ['vocos/config.yaml', `${VOCOS}/config.yaml`, 'da9033922f969a47f0c160010226919e59f27761fd5066f3828d46de6650b0fc'],
  ['vocos/pytorch_model.bin', `${VOCOS}/pytorch_model.bin`, '97ec976ad1fd67a33ab2682d29c0ac7df85234fae875aefcc5fb215681a91b2a'],
  ['asr/config.json', `${EARS}/config.json`, '52ddc59a5cd0dee495aa8c7196a7ceddca224a56fdafb9f862348692378c1d23'],
  ['asr/vocab.txt', `${EARS}/vocab.txt`, '0451223f8209d957022aa856857a470731b2dbbcf2ea39e83dee2f298d45682c'],
  ['asr/encoder-model.onnx', `${EARS}/encoder-model.onnx`, 'f5fb13ac7822767c38e93c034ae1f43dcd138517ccccba6a6d3fe32cad06c6ac'],
  ['asr/decoder_joint-model.onnx', `${EARS}/decoder_joint-model.onnx`, '62a7a0581e0d17d451a93e764ef356815acc2a41814e9078a72cd9fac5a1e433'],
];
async function sha(file) { const h = createHash('sha256'); const { createReadStream } = await import('node:fs'); for await (const c of createReadStream(file)) h.update(c); return h.digest('hex'); }
async function setup() {
  if (process.platform !== 'darwin' || process.arch !== 'arm64') throw new Error('the Catalan recorder only runs on an Apple Silicon Mac');
  mkdirSync(HOME, { recursive: true });
  rmSync(join(HOME, 'ready'), { force: true });
  const env = { ...process.env, UV_PYTHON_INSTALL_DIR: join(HOME, 'python'), UV_CACHE_DIR: join(HOME, 'uv-cache'), VIRTUAL_ENV: join(HOME, 'env') };
  const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit', env, cwd: HOME });
  const uv = join(HOME, 'boot/bin/uv');
  if (!existsSync(uv)) { run('/usr/bin/python3', ['-m', 'venv', 'boot']); run(join(HOME, 'boot/bin/pip'), ['-q', '--disable-pip-version-check', 'install', 'uv==0.9.18']); }
  if (!existsSync(join(HOME, 'env/bin/python'))) run(uv, ['venv', '-q', '--python', '3.12.12', '--managed-python', 'env']);
  run(uv, ['pip', 'sync', '-q', join(HERE, 'requirements.txt')]);
  rmSync(join(HOME, 'uv-cache'), { recursive: true, force: true });
  for (const [to, from, want] of FILES) {
    const file = join(HOME, to);
    mkdirSync(dirname(file), { recursive: true });
    if (existsSync(file) && await sha(file) === want) continue;
    console.log(`downloading ${to}${to.endsWith('model.pt') ? ' (2.5 GB)' : ''}…`);
    const res = await fetch(from);
    if (!res.ok) throw new Error(`${from}: ${res.status}`);
    await pipeline(Readable.fromWeb(res.body), createWriteStream(file));
    if (await sha(file) !== want) { rmSync(file); throw new Error(`${to} is not the file it should be: run the setup again`); }
  }
  // What the reference clip says, from the model's own card: the voice needs it, the repo and the site never carry it.
  const said = readFileSync(join(HOME, 'model/card.md'), 'utf8').match(/Reference Prompt 1[^|]*\|\s*\*(.+?)\*\s*\|/)[1].replace(/2000$/, 'dos mil');
  writeFileSync(join(HOME, 'model/ref.txt'), `${said}. `);
  writeFileSync(join(HOME, 'ready'), '');
  console.log(`the Catalan voice is ready in ${HOME}: npm run speech:ca`);
}

// ---------- run ----------
async function main() {
  const argv = process.argv.slice(2), flag = (n) => argv.includes(`--${n}`), opt = (n) => { const i = argv.indexOf(`--${n}`); return i < 0 ? undefined : argv[i + 1]; };
  if (flag('setup')) return setup();
  const last = (opt('last') || '').split(',').filter(Boolean);
  for (const d of last) if (!existsSync(join(ROOT, d))) throw new Error(`no folder ${d}`);
  const all = last.length ? sentences([...texts(ROOT, 'ca', { cards, only: (d) => !last.includes(d) }), ...heardWords(ROOT), ...texts(ROOT, 'ca', { cards, only: (d) => last.includes(d) })]) : sentences();
  const takes = json(TAKES, {}), manifest = json(MANIFEST, { clips: {} });
  const clips = manifest.clips.ca || {};
  const write = () => {
    save(TAKES, Object.fromEntries(Object.entries(takes).sort(([a], [b]) => (a < b ? -1 : 1))));
    const { es, en } = json(MANIFEST, manifest).clips, ca = Object.fromEntries(Object.entries(clips).sort());
    manifest.clips = { ...(es && { es }), ...(Object.keys(ca).length && { ca }), ...(en && { en }) }; // the kit's order
    writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  };
  const keys = (n) => { const list = (opt(n) || '').split(',').filter(Boolean); for (const k of list) if (!takes[k]) throw new Error(`no clip with the key ${k}`); return list; };
  const text = (k) => all.get(k)?.text ?? takes[k].say;
  if (flag('doubts')) {
    const list = Object.entries(takes).filter(([, t]) => t.doubt && !t.ear);
    for (const [k, t] of list) console.log(`${k}  ${t.doubt.padEnd(12)}  ${text(k)}  →  heard: ${t.heard || '(nothing)'}\n             speech/${clips[k]}`);
    return console.log(`${list.length} clip(s) to listen to: --keep <key> if it is fine, --redo <key> to try again`);
  }
  if (flag('keep')) { for (const k of keys('keep')) takes[k].ear = true; return write(); }

  const redo = new Set(keys('redo')), tmp = mkdtempSync(join(tmpdir(), 'speech-ca-'));
  process.on('exit', () => rmSync(tmp, { recursive: true, force: true }));
  let rest = null; // how the whole set sounds, for --odd
  const before = new Map(); // and how far from it each clip that is recorded again was
  if (flag('odd')) {
    const all = Object.keys(clips).filter((k) => takes[k]).map((k) => ({ k, m: heardAs(takes[k].say, join(SPEECH, clips[k]), tmp) }));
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
  const fresh = (x) => takes[x.key]?.say === x.say && clips[x.key] === `ca/${x.key}-${tagOf(x.say, takes[x.key].seed)}.m4a` && existsSync(join(SPEECH, clips[x.key]));
  const again = flag('redo') || flag('odd');
  const todo = flag('clean') ? [] : [...wanted.values()].filter((x) => (again ? redo.has(x.key) : !fresh(x)));
  const letters = todo.reduce((n, x) => n + x.say.length, 0);
  if (flag('dry')) {
    for (const x of todo) console.log(`${x.key}  ${x.say}`);
    return console.log(`would record ${todo.length} sentences (${letters} characters), about ${Math.ceil(todo.length * 10 / 60)} minutes`);
  }
  let done = 0, doubts = 0, removed = 0;
  if (todo.length) {
    const w = await worker(), start = Date.now();
    mkdirSync(join(SPEECH, 'ca'), { recursive: true });
    try {
      for (const x of todo) {
        const used = takes[x.key]?.seed, seeds = redo.has(x.key) ? [1, 2, 3, 4, 5].map((i) => used + i * 1000) : SEEDS;
        // «Perfecte!» alone and before another sentence are two keys and one sound: said once, the same clip for both
        const twin = !redo.has(x.key) && Object.keys(takes).find((k) => k !== x.key && takes[k].say === x.say && clips[k]?.endsWith(`-${tagOf(x.say, takes[k].seed)}.m4a`));
        const take = twin ? { ...takes[twin], why: takes[twin].doubt ? takes[twin].doubt.split(' ') : [] } : await record(w, x.say, tmp, { seeds, also: rest && ((t) => { const loud = join(tmp, 'loud.m4a'); writeFileSync(loud, clip(t.file, tmp)); return odd(heardAs(x.say, loud, tmp), rest); }) || undefined });
        const was = before.get(x.key);
        if (was && take.why.length && take.score >= was.score) { // no new take is nearer: the clip stays, for a person to listen to
          for (const k of Object.keys(takes)) if (takes[k].say === x.say) takes[k].doubt = was.why.join(' ');
          write();
          done++; doubts++;
          console.log(`${done}/${todo.length}  ? ${was.why.join(' ')}, as before  ${x.say}`);
          continue;
        }
        const sound = twin ? readFileSync(join(SPEECH, clips[twin])) : clip(take.file, tmp);
        for (const key of redo.has(x.key) ? Object.keys(takes).filter((k) => takes[k].say === x.say) : [x.key]) {
          const file = `ca/${key}-${tagOf(x.say, take.seed)}.m4a`, old = clips[key];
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
  if (!opt('only') && !again) { // what nothing says any more goes, like the Spanish
    for (const k of Object.keys(clips)) if (!all.has(k)) { delete clips[k]; removed++; }
    for (const k of Object.keys(takes)) if (!clips[k]) delete takes[k];
    const named = new Set(Object.values(clips));
    if (existsSync(join(SPEECH, 'ca'))) for (const f of readdirSync(join(SPEECH, 'ca'))) if (!named.has(`ca/${f}`)) rmSync(join(SPEECH, 'ca', f));
    write();
  }
  const size = Object.values(clips).reduce((n, f) => n + statSync(join(SPEECH, f)).size, 0);
  console.log(`speech:ca: ${done} recorded, ${removed} removed, ${Object.keys(clips).length} of ${all.size} sentences have a clip (${Math.round(size / 1024)} KB)${doubts ? `; ${doubts} to listen to: npm run speech:ca -- --doubts` : ''}`);
}
if (process.argv[1] && process.argv[1].endsWith('record.mjs')) await main().catch((e) => { console.error(e.message); process.exit(1); });

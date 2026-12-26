// Records the puppets of the English theatre, a voice for each character, on the family's Mac only: npm run speech:puppets, after
// npm run speech:en has been set up (the same model). Its options are the recorder's (speech/recorder.mjs), and
//   -- --voice <name>[,<name>]   only those voices; --keep and --redo need one, for two voices may say the same sentence
// Optional: a line with no clip is read by the phone's voice, bent for its character. docs/DEVELOPMENT.md, "The voices".
//
// What each voice says: lines.mjs. How it sounds: cast.json, its "voices", a name of ROLE_VOICE (games/puppets/plays-data.js) → { who:
// a note for people, and any of
//   voice      a voice of the model (UK_Charlotte…)
//   instruct   how it speaks: with a voice, the model's own fields ({ "emotion", "speed", "pitch", "volume", "style" }, in its Chinese
//              words, as { "speed": "慢速" }); with no voice, a description in English (a voice made up from it)
//   ref        a clip to imitate, never in the repo: cast/<ref>.wav and what it says, cast/<ref>.txt, in the lively folder of the cache
//   pitch      semitones up or down, the whole voice with it (small creatures, big ones)      speed   1.1 is a tenth quicker }
// A change in any of them but who records that voice again, and only that one.
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CACHE, recorder, startWorker } from '../recorder.mjs';
import { compare, usual, voiceText } from '../lively/words.mjs';
import { lines } from './lines.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), HOME = join(CACHE, 'lively'), argv = process.argv.slice(2);
const cast = JSON.parse(readFileSync(join(HERE, 'cast.json'), 'utf8')), all = lines(), names = [...new Set(all.map((x) => x.voice))];
const at = argv.indexOf('--voice'), only = at < 0 ? names : argv[at + 1].split(',');
const fail = (why) => { console.error(why); process.exit(1); };
for (const n of only) if (!names.includes(n)) fail(`no voice called ${n}: ${names.join(', ')}`);
for (const n of names) if (!cast.voices[n]) fail(`speech/puppets/cast.json has no voice called ${n}`);
for (const [n, v] of Object.entries(cast.voices)) if (v.voice && typeof v.instruct === 'string') fail(`cast.json, ${n}: the model takes a voice or a description, not both (with a voice, instruct is { emotion, speed, pitch, volume, style })`);
if (at < 0 && ['--keep', '--redo'].some((x) => argv.includes(x))) fail(`whose clip? --voice ${names.join('|')}`);

let model = null;   // one for all of them: it takes a while to wake up
const wake = () => {
  if (!existsSync(join(HOME, 'ready'))) throw new Error('the voices are not on this computer yet: npm run speech:en -- --setup');
  return startWorker(join(HOME, 'env/bin/python'), [join(HERE, '../lively/voice.py'), HOME, join(CACHE, 'f5-cattts'), 'en', JSON.stringify(cast.settings)]);
};
try {
  for (const name of only) {
    const { who, ...sound } = cast.voices[name];
    await recorder({
      lang: 'en', name, names, list: all.filter((x) => x.voice === name).map((x) => x.text),
      voice: { provider: 'external', voice: cast.model, settings: { ...cast.settings, ...sound } },
      folder: `puppets/${name}`, manifestFile: join(HERE, 'manifest.json'), takesFile: join(HERE, `takes.${name}.json`),
      voiceText: (t) => voiceText(t, 'en'), compare: (a, b) => compare(a, b, 'en'), usual: (s) => usual(s, 'en') / (sound.speed || 1), seconds: 5,
      worker: async () => { const w = await (model = model || wake()); return { say: (text, seed, out) => w.say(text, seed, out, sound), stop() {} }; },
      setup: () => { throw new Error('they speak with the English voice\'s model: npm run speech:en -- --setup'); },
    });
  }
  if (!argv.some((x) => ['--dry', '--doubts', '--keep'].includes(x))) for (const f of readdirSync(HERE)) {   // a voice nobody has any more
    const gone = f.match(/^takes\.(.+)\.json$/)?.[1];
    if (gone && !names.includes(gone)) for (const x of [f, gone]) rmSync(join(HERE, x), { recursive: true, force: true });
  }
} catch (e) { fail(e.message); } finally { if (model) (await model.catch(() => null))?.stop(); }

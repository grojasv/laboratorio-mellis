// Records the Spanish and the English lines with their lively voices, on the family's Mac only: npm run speech:es, npm run speech:en
// (their options: speech/recorder.mjs). Optional: a line with no clip is read by the phone's voice. docs/DEVELOPMENT.md, "The voices".
// Spanish: Chatterbox Multilingual es-es, with the voice of the Catalan recordings. English: Ming 3.0 with one of its own voices.
// Everything runs here, offline once it is set up: no text is ever sent anywhere.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CACHE, config, recorder, startWorker } from '../recorder.mjs';
import { compare, usual, voiceText } from './words.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), HOME = join(CACHE, 'lively'), OTHER = join(CACHE, 'f5-cattts'), lang = process.argv[2];
if (!['es', 'en'].includes(lang)) { console.error('which language? npm run speech:es or npm run speech:en'); process.exit(2); }
const worker = () => {
  if (!existsSync(join(HOME, 'ready'))) throw new Error(`the Spanish and English voices are not on this computer yet: npm run speech:${lang} -- --setup (Apple Silicon Mac, about 8 GB outside the repo)`);
  return startWorker(join(HOME, 'env/bin/python'), [join(HERE, 'voice.py'), HOME, OTHER, lang, JSON.stringify(config.voices[lang].settings)]);
};
function setup() { // after `npm run speech:ca -- --setup`: the Spanish voice is the Catalan one's
  if (!existsSync(join(OTHER, 'ready'))) throw new Error('first the Catalan voice: npm run speech:ca -- --setup');
  mkdirSync(HOME, { recursive: true });
  rmSync(join(HOME, 'ready'), { force: true });
  const env = { ...process.env, UV_PYTHON_INSTALL_DIR: join(OTHER, 'python'), UV_CACHE_DIR: join(HOME, 'uv-cache'), VIRTUAL_ENV: join(HOME, 'env') };
  const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit', env, cwd: HOME }), uv = join(OTHER, 'boot/bin/uv');
  if (!existsSync(join(HOME, 'env/bin/python'))) run(uv, ['venv', '-q', '--python', '3.12.12', '--managed-python', 'env']);
  run(uv, ['pip', 'sync', '-q', join(HERE, 'requirements.txt')]);
  rmSync(join(HOME, 'uv-cache'), { recursive: true, force: true });
  run(join(HOME, 'env/bin/python'), ['-I', join(HERE, 'fetch.py'), HOME]);
  writeFileSync(join(HOME, 'ready'), '');
  console.log(`the Spanish and English voices are ready in ${HOME}: npm run speech:es, npm run speech:en`);
}
await recorder({ lang, takesFile: join(HERE, `takes.${lang}.json`), voiceText: (t) => voiceText(t, lang), compare: (a, b) => compare(a, b, lang), usual: (s) => usual(s, lang), worker, setup, seconds: { es: 9, en: 5 }[lang] })
  .catch((e) => { console.error(e.message); process.exit(1); });

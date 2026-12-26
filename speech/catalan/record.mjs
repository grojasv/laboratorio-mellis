// Records the Catalan lines with F5-CaTTS, on the family's Mac only: npm run speech:ca (its options: speech/recorder.mjs). Optional:
// a Catalan line with no clip is read by the phone's voice. docs/DEVELOPMENT.md, "The voices". Everything runs here.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { heardWords } from '../phrases.mjs';
import { respell } from '../../kit/tools/speech.mjs';
import { CACHE, config, judgeWith, recorder, startWorker } from '../recorder.mjs';
import { compare, voiceText } from './words.mjs';
import { usual } from '../odd.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '../..'), HOME = join(CACHE, 'f5-cattts');
const voice = config.voices.ca;
export const judge = judgeWith({ compare, usual });
const worker = () => {
  if (!existsSync(join(HOME, 'ready'))) throw new Error('the Catalan voice is not on this computer yet: npm run speech:ca -- --setup (Apple Silicon Mac, about 5 GB outside the repo)');
  return startWorker(join(HOME, 'env/bin/python'), [join(HERE, 'voice.py'), HOME, JSON.stringify(voice.settings)]);
};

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
async function sha(file) { const h = createHash('sha256'); for await (const c of createReadStream(file)) h.update(c); return h.digest('hex'); }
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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await recorder({ lang: 'ca', takesFile: join(HERE, 'takes.json'), voiceText: (t) => voiceText(t, (x) => respell(x, voice.respell)), compare, usual, worker, setup, seconds: 10, extra: heardWords(ROOT) })
    .catch((e) => { console.error(e.message); process.exit(1); });
}

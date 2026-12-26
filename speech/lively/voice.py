# The Spanish and English voices' worker, started by speech/lively/record.mjs and never by hand: it says one text at a time and listens
# to what it said. argv: the lively folder, the Catalan voice's folder, es or en, the settings (speech/config.json).
#   in, one JSON a line:   { text, seed, out }   the text in words (no digits), where to write the WAV (24 kHz, 16-bit)
#                          and voice, only for a puppet's (English): its entry in speech/puppets/cast.json, which says what each part does
#   out, one JSON a line:  { seconds, took, heard, gap, flat, move, pitch }   as in speech/catalan/voice.py; flat: how many points of
#                          the wave are at its very top (a cut wave crackles); move: how much the voice goes up and down, in semitones
import json, os, sys, time
home, other, lang, cfg = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(sys.argv[4])
answers = os.fdopen(os.dup(1), 'w', buffering=1)  # the libraries print to stdout: only the answers go down the pipe
os.dup2(2, 1)
os.environ.update(HF_HOME=f'{home}/hf', HF_HUB_OFFLINE='1')  # everything is on this computer: nothing is fetched and nothing is sent
from pathlib import Path
sys.dont_write_bytecode = True
sys.path[:0] = [str(Path(__file__).resolve().parent.parent), str(Path(__file__).resolve().parent)]
import mlx.core as mx, mlx.nn as nn, numpy as np, soundfile as sf, soxr
from huggingface_hub import snapshot_download
from mlx_audio.stt.utils import load_model as load_ears
from mlx_audio.tts.utils import load_model
from trim import longest_gap, trim
from shape import shape

RATE = 24000
folder = lambda repo: Path(snapshot_download(repo, local_files_only=True))
mx.set_cache_limit(256 * 1024 * 1024)
if lang == 'es':
    voice = load_model(Path(home, 'chatterbox-es-es'))
    x, sr = sf.read(f'{other}/model/ref.wav', dtype='float32')
    who = voice.prepare_conditionals(mx.array(x), sr, .7)
    def say(text, seed, _):  # an exclamation gets more life than a fact
        return voice.generate(text, conds=who, exaggeration=cfg['lively'] if '!' in text else cfg['exaggeration'], cfg_weight=cfg['cfg'], lang_code='es', verbose=False)
else:
    voice = load_model(folder('mlx-community/Ming-3.0-tts-0.5B-bf16'))
    def say(text, seed, who):  # the first take is always the same one
        return voice.generate(text=text, voice=(who or {}).get('voice', 'UK_Charlotte'), temperature=0.0 if seed == 7 else cfg['temperature'])

# A puppet's voice (speech/puppets/cast.json): the line is said by one of the two British voices ("voice"), then given the colour of an
# invented one ("as": a clip in speech/puppets/cast/, made from a description, nobody's real voice), so the accent stays British.
# tune: that clip a few semitones lower or higher first. Then shape.py: pitch and speed of the result.
maker, colours = None, {}
def recolour(x, who):
    global maker
    from mlx_audio.tts.models.chatterbox.chatterbox import log_mel_spectrogram
    if maker is None:
        maker = load_model(Path(home, 'chatterbox-es-es'))
        maker.t3 = None  # only its sound model is needed
        mx.clear_cache()
    key = (who['as'], who.get('tune', 0))
    if key not in colours:
        r, sr = sf.read(Path(__file__).resolve().parent.parent / 'puppets/cast' / f"{who['as']}.flac", dtype='float32')
        r = mx.array(shape(r, sr, who.get('tune', 0)))
        mel = log_mel_spectrogram(soxr_to(r, sr))[None]
        few, n = maker._s3_tokenizer(mel, mx.array([mel.shape[2]]))
        colours[key] = maker.s3gen.embed_ref(ref_wav=r[None], ref_sr=sr, ref_speech_tokens=few, ref_speech_token_lens=n)
    y = np.pad(soxr.resample(x, RATE, 16000), 1600)
    mel = log_mel_spectrogram(mx.array(y.astype('float32')))[None]
    said, _ = maker._s3_tokenizer(mel, mx.array([mel.shape[2]]))
    return trim(np.array(maker.s3gen(speech_tokens=said, ref_dict=colours[key], finalize=True), dtype='float32').reshape(-1), RATE)
def soxr_to(r, sr):
    return mx.array(soxr.resample(np.array(r), sr, 16000).astype('float32')[:160000])


ears = load_ears(folder('mlx-community/whisper-large-v3-turbo-asr-fp16'))
nn.quantize(ears, bits=4, class_predicate=lambda _, m: isinstance(m, nn.Linear))  # a third of the memory: with 8 GB, two models at once must fit
mx.eval(ears.parameters())
mx.clear_cache()


def heights(x):  # the voice's height in Hz, every 10 ms it is sounding (x: 16 kHz)
    N, out = 640, []
    for a in range(0, len(x) - N - 200, 160):
        w = x[a:a + N + 200]
        if (w[:N] ** 2).mean() < .0004:
            continue
        s = np.lib.stride_tricks.sliding_window_view(w, N)[27:180]
        r = s @ w[:N] / np.sqrt((w[:N] ** 2).sum() * (s ** 2).sum(1) + 1e-9)
        k = int(np.argmax(r > r.max() - .03))
        while k + 1 < len(r) and r[k + 1] > r[k]:
            k += 1
        if r.max() > .7:
            out.append(16000 / (k + 27))
    return np.array(out)


print(json.dumps({'ready': True}), file=answers)
for line in sys.stdin:
    job = json.loads(line)
    try:
        t = time.time()
        mx.random.seed(job['seed'])
        x = np.concatenate([np.array(g.audio, dtype='float32').reshape(-1) for g in say(job['text'], job['seed'], job.get('voice'))])
        x = trim(soxr.resample(x, voice.sample_rate, RATE).astype('float32'), RATE)
        if job.get('voice', {}).get('as'):
            x = recolour(x, job['voice'])
        if job.get('voice'):
            x = shape(x, RATE, job['voice'].get('pitch', 0), job['voice'].get('speed', 1))
        top = np.abs(x).max()
        flat = int((np.abs(x) > top * .995).sum())
        sf.write(job['out'], x if top < 1 else x / top * .99, RATE, 'PCM_16')
        y = soxr.resample(x, RATE, 16000)
        y = (y / max(1e-6, np.abs(y).max()) * .6).astype('float32')
        quiet = np.zeros(4800, 'float32')
        heard = ears.generate(mx.array(np.concatenate([quiet, y, quiet])), language=lang, verbose=False).text.strip()
        q = heights(y)
        tone = 12 * np.log2(q / 200) if len(q) > 7 else None
        mx.clear_cache()
        print(json.dumps({'seconds': round(len(x) / RATE, 3), 'took': round(time.time() - t, 2), 'heard': heard, 'gap': longest_gap(x, RATE), 'flat': flat,
                          'move': None if tone is None else round(float(np.percentile(tone, 90) - np.percentile(tone, 10)), 1),
                          'pitch': None if tone is None else round(float(np.median(q)))}, ensure_ascii=False), file=answers)
    except Exception as e:  # one bad line never stops the rest
        print(json.dumps({'error': f'{type(e).__name__}: {e}'}, ensure_ascii=False), file=answers)

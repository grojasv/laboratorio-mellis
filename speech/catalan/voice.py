# The Catalan voice's worker, started by speech/catalan/record.mjs and never by hand: it says one text at a time and listens to
# what it said. Needs the environment `npm run speech:ca -- --setup` makes outside the repo (the folder in argv[1]).
#   in, one JSON a line:   { text, seed, out }            the text in words (no digits), where to write the WAV (24 kHz, 16-bit)
#   out, one JSON a line:  { seconds, took, heard, gap }  seconds: how long it lasts, trimmed; heard: what a Catalan recogniser
#                                                         understands; gap: the longest silence inside, in seconds
# The voice is F5-CaTTS Small with the sample voice of its own model card. The settings are the ones the family chose by ear:
# they come from speech/config.json (voices.ca.settings) in argv[2]; do not change them here.
import json, os, sys, time
home, cfg = sys.argv[1], json.loads(sys.argv[2])
answers = os.fdopen(os.dup(1), 'w', buffering=1)  # the libraries print to stdout: only the answers go down the pipe
os.dup2(2, 1)
os.environ['HF_HUB_OFFLINE'] = '1'  # everything is on this computer: nothing is fetched and nothing is sent
import numpy as np, onnx_asr, soundfile as sf, soxr, torch
import f5_tts.infer.utils_infer as infer
from f5_tts.model import CFM, DiT
from f5_tts.model.utils import get_tokenizer

infer.convert_char_to_pinyin = lambda texts, polyphone=True: [list(t) for t in texts]  # the model card: skip it for Catalan
device = 'mps' if torch.backends.mps.is_available() else 'cpu'
vocab, size = get_tokenizer(f'{home}/model/vocab.txt', 'custom')
net = CFM(
    transformer=DiT(dim=768, depth=18, heads=12, ff_mult=2, text_dim=512, text_mask_padding=False, conv_layers=4, pe_attn_head=1, text_num_embeds=size, mel_dim=100),
    mel_spec_kwargs=dict(n_fft=1024, hop_length=256, win_length=1024, n_mel_channels=100, target_sample_rate=24000, mel_spec_type='vocos'),
    odeint_kwargs=dict(method='euler'), vocab_char_map=vocab)
saved = torch.load(f'{home}/model/model.pt', map_location='cpu', weights_only=True, mmap=True)['ema_model_state_dict']
net.load_state_dict({k.replace('ema_model.', ''): v for k, v in saved.items() if k not in ('initted', 'step', 'update')}, strict=False)
del saved
net = net.to(device).eval()
vocoder = infer.load_vocoder('vocos', is_local=True, local_path=f'{home}/vocos', device=device)
wave, rate = sf.read(f'{home}/model/ref.wav', dtype='float32')
reference = (torch.from_numpy(wave)[None], rate)
said = open(f'{home}/model/ref.txt', encoding='utf8').read()  # what the reference clip says, from the model card (never in the repo)
ears = onnx_asr.load_model('nemo-conformer-rnnt', f'{home}/asr')
# A character the voice does not know is read as a space, in silence: better to stop than to record a hole.
known = set(vocab)


def listen(x, sr):
    x = soxr.resample(x, sr, 16000)
    quiet = np.zeros(6400, 'float32')
    return ears.recognize(np.concatenate([quiet, x / max(1e-6, np.abs(x).max()) * .6, quiet]).astype('float32'), sample_rate=16000)


def longest_gap(x, sr):
    n = sr // 100
    loud = np.array([np.abs(x[i:i + n]).max() > .015 for i in range(0, len(x) - n, n)])
    best = run = 0
    for v in loud:
        run = 0 if v else run + 1
        best = max(best, run)
    return best / 100


def trim(x, sr):
    # The silence around, cut. On a very short word the voice often leaves a faint breath, a long silence and then the word: a
    # first or last sound that is short, faint and far from the rest goes too.
    loud = np.where(np.abs(x) > .01)[0]
    if not len(loud):
        raise ValueError('silence')
    holes = np.where(np.diff(loud) > .2 * sr)[0]
    faint = lambda a, b: b - a < .16 * sr and np.abs(x[a:b + 1]).max() < .2 * np.abs(x).max()
    first, last = loud[0], loud[-1]
    if len(holes) and faint(first, loud[holes[0]]):
        first = loud[holes[0] + 1]
    if len(holes) and faint(loud[holes[-1] + 1], last):
        last = loud[holes[-1]]
    return x[max(0, first - 360):last + 1500]


print(json.dumps({'ready': True, 'device': device}), file=answers)
for line in sys.stdin:
    job = json.loads(line)
    try:
        odd = sorted(set(job['text']) - known)
        if odd:
            raise ValueError(f'the voice has no sound for {odd}')
        t = time.time()
        torch.manual_seed(job['seed'])
        x, sr, _ = next(infer.infer_batch_process(reference, said, [job['text']], net, vocoder, nfe_step=cfg['steps'], cfg_strength=cfg['cfg'], speed=cfg['speed'], progress=None, device=device))
        x = trim(x, sr)
        sf.write(job['out'], x, sr, 'PCM_16')
        print(json.dumps({'seconds': round(len(x) / sr, 3), 'took': round(time.time() - t, 2), 'heard': listen(x.astype('float32'), sr), 'gap': longest_gap(x, sr)}, ensure_ascii=False), file=answers)
    except Exception as e:  # one bad line never stops the rest
        print(json.dumps({'error': f'{type(e).__name__}: {e}'}, ensure_ascii=False), file=answers)

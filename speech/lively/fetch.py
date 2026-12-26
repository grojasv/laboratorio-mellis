# The models of the Spanish and English voices, a fixed version of each, into argv[1]: npm run speech:es -- --setup runs it once.
import os, shutil, sys
from pathlib import Path
home = Path(sys.argv[1])
os.environ['HF_HOME'] = str(home / 'hf')
from huggingface_hub import snapshot_download
get = lambda repo, rev, only=None: Path(snapshot_download(repo, revision=rev, allow_patterns=only))
get('mlx-community/Ming-3.0-tts-0.5B-bf16', '283b3c342c6fb69a7a87832c97f9799567efe05d')
get('mlx-community/whisper-large-v3-turbo-asr-fp16', '624c19c9af5603fa73b83bce14d4aeea96156d18')
get('mlx-community/S3TokenizerV2', 'e0c9886f0e1c35ae85b1f27277416fb19fc72bec')
base = get('mlx-community/chatterbox-multilingual-v3', '03565773edd72e949572557597af8063bb49a18a')
spain = get('ResembleAI/Chatterbox-Multilingual-es-es', '7262b364e3222ba9446c9289e7485eadc47ed902', ['t3_es_es.safetensors', '*.json', '*.md'])

# The Spanish of Spain in the form mlx-audio reads: its own text model over the multilingual one. The sound model stays the
# multilingual one: the es-es sound model does not work in mlx-audio (it clips, and the clips crackle).
out = home / 'chatterbox-es-es'
if not (out / 'model.safetensors').exists():
    import json, mlx.core as mx
    from mlx_audio.tts.models.chatterbox.chatterbox import Model
    from mlx_audio.tts.models.chatterbox.config import ModelConfig
    model = Model(ModelConfig.from_dict(json.loads((base / 'config.json').read_text())))
    whole = mx.load(str(base / 'model.safetensors'))
    for k, v in model.t3.sanitize(mx.load(str(spain / 't3_es_es.safetensors'))).items():
        if f't3.{k}' in whole:
            whole[f't3.{k}'] = v.astype(whole[f't3.{k}'].dtype)
    out.mkdir(exist_ok=True)
    for f in base.iterdir():
        if f.is_file() and f.name != 'model.safetensors':
            shutil.copy(f, out / f.name)
    mx.save_safetensors(str(out / 'model.safetensors'), whole)
print('models ready')

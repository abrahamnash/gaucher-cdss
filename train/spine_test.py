"""Does an AI that learned thigh bones learn the spine faster?   python train/spine_test.py <real-scan folder>
Compares starting from the thigh-bone AI with starting from nothing, on 8 scans and on all of them, 170 seconds each.
Needs <folder>/raw/<id>_vertebrae.nii.gz beside the other files. Tidied from the code that gave the results in DECISIONS.md; not rerun in this form."""
import base64, json, os, sys
import numpy as np, jax.numpy as jnp
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(__file__)); import real as R, train as T

def thigh():
    j = json.load(open(os.path.dirname(__file__) + '/../tool/net.json')); v = np.frombuffer(base64.b64decode(j['data']), '<i2'); P, p = {}, 0
    for n, i, o, sw, sb in j['layers']: w = v[p:p + 9 * i * o] * sw; p += 9 * i * o; b = v[p:p + o] * sb; p += o; P[n] = [jnp.array(w.reshape(o, i, 3, 3).transpose(2, 3, 1, 0), 'float32'), jnp.array(b, 'float32')]
    return P
def nothing(s=70): return {n: [jnp.array(np.random.default_rng(s + k).normal(0, (2 / (9 * i)) ** .5 * (.3 if n == 'o' else 1), (3, 3, i, o)), 'float32'), jnp.zeros(o, 'float32')] for k, (n, i, o) in enumerate(T.L)}
def spine(folder, d):
    f = f"{folder}/raw/{d['id']}_vertebrae.nii.gz"
    if not os.path.exists(f): return None
    m = R.nii(f)[0] > 0; out = d['img'].shape; sig = [max(0, (n / o - 1) * .42) for n, o in zip(m.shape, out)]; m = ndi.zoom(ndi.gaussian_filter(m.astype('f4'), sig), [y / x for x, y in zip(m.shape, out)], order=1, grid_mode=True, mode='nearest') > .5
    return m if m.sum() * np.prod(d['vox']) / 1000 > 40 else None
def overlap(P, d, m):
    n, h, w = d['img'].shape; q = np.pad(d['img'], ((1, 1), (0, -h % 8), (0, -w % 8)), mode='edge'); x = np.stack([q[:-2], q[1:-1], q[2:]], -1).astype('f4') / 170 - .5; y = np.concatenate([np.asarray(T.net(P, jnp.array(x[i:i + 8])).argmax(-1)) for i in range(0, n, 8)])[:, :h, :w] > 0; return 2 * (y & m).sum() / (y.sum() + m.sum())
if __name__ == '__main__':
    folder = sys.argv[1]; scans = R.load(folder); S = {k: spine(folder, d) for k, d in scans.items()}; S = {k: m for k, m in S.items() if m is not None}; test = [k for k in R.parts(folder, scans)['test'] if k in S]; learn = [k for k in S if k not in test]
    for ks in (list(np.random.default_rng(1).permutation(learn)[:8]), learn):
        X = [(np.pad(scans[k]['img'], ((1, 1), (0, 0), (0, 0)), mode='edge')[z:z + 3], S[k][z].astype('u1')) for k in ks for z in range(len(S[k])) if S[k][z].sum() > 8 or z % 4 == 0]
        for name, P in (('thigh bones', thigh()), ('nothing', nothing())): T.rng = np.random.default_rng(3); P = T.run(P, [(X, None, 8)], 170, 3e-3); print(len(ks), 'scans, from', name, np.percentile([overlap(P, scans[k], S[k]) for k in test], [25, 50, 75]).round(2))

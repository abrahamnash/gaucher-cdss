"""Teach the small outlining network.   python train/train.py <real-scan folder> <a.bin> <b.bin> <val.bin>
The .bin files come from train/make_slices.js. Needs numpy, scipy and jax. About 45 minutes on two processor cores.
It learns from made-up slices first, then from real and made-up slices together, and writes tool/net.json."""
import base64, json, os, sys, time
import numpy as np, jax, jax.numpy as jnp
from jax import lax
sys.path.insert(0, os.path.dirname(__file__)); import real as R
S = 160; L = [('a1', 3, 8), ('a2', 8, 8), ('b1', 8, 16), ('b2', 16, 16), ('c1', 16, 32), ('c2', 32, 32), ('d1', 32, 48), ('d2', 48, 48), ('e1', 80, 32), ('f1', 48, 16), ('g1', 24, 12), ('o', 12, 3)]
rng = np.random.default_rng(0); act = lambda x: jnp.where(x > 0, x, .1 * x)
def conv(P, n, x): return lax.conv_general_dilated(x, P[n][0], (1, 1), 'SAME', dimension_numbers=('NHWC', 'HWIO', 'NHWC')) + P[n][1]
pool = lambda x: lax.reduce_window(x, -jnp.inf, lax.max, (1, 2, 2, 1), (1, 2, 2, 1), 'VALID'); up = lambda x: jnp.repeat(jnp.repeat(x, 2, 1), 2, 2); cat = lambda a, b: jnp.concatenate([up(a), b], -1)
def net(P, x):
    two = lambda m, n, x: act(conv(P, n, act(conv(P, m, x)))); a = two('a1', 'a2', x); b = two('b1', 'b2', pool(a)); c = two('c1', 'c2', pool(b)); d = two('d1', 'd2', pool(c))
    c = act(conv(P, 'e1', cat(d, c))); b = act(conv(P, 'f1', cat(c, b))); a = act(conv(P, 'g1', cat(b, a))); return conv(P, 'o', a)
def loss(P, x, y):
    lp = jax.nn.log_softmax(net(P, x)); o = jax.nn.one_hot(y, 3); ce = -(lp * o * jnp.array([1., 1.5, 3.])).sum(-1).mean(); p = jnp.exp(lp); d = 1 - (2 * (p * o).sum((0, 1, 2)) + 50) / (p.sum((0, 1, 2)) + o.sum((0, 1, 2)) + 50); return ce + .35 * d[1] + .65 * d[2]
@jax.jit
def step(P, m, v, t, lr, x, y):
    l, g = jax.value_and_grad(loss)(P, x, y); n = jnp.sqrt(sum((q ** 2).sum() for q in jax.tree.leaves(g))); g = jax.tree.map(lambda q: q * jnp.minimum(1, 1 / n), g); m = jax.tree.map(lambda a, b: .9 * a + .1 * b, m, g); v = jax.tree.map(lambda a, b: .999 * a + .001 * b * b, v, g)
    return jax.tree.map(lambda p, a, b: p - lr * (a / (1 - .9 ** t)) / (jnp.sqrt(b / (1 - .999 ** t)) + 1e-8), P, m, v), m, v, l
def aug(im, l, sz=112):
    h, w = l.shape
    if h < sz or w < sz: q = (max(0, sz - h), max(0, sz - w)); im = np.pad(im, ((0, 0), (0, q[0]), (0, q[1]))); l = np.pad(l, ((0, q[0]), (0, q[1]))); h, w = l.shape
    if (l > 0).any() and rng.random() < .8: ys, xs = np.nonzero(l); i = rng.integers(len(ys)); y0, x0 = int(np.clip(ys[i] - rng.integers(0, sz), 0, h - sz)), int(np.clip(xs[i] - rng.integers(0, sz), 0, w - sz))
    else: y0, x0 = rng.integers(0, h - sz + 1), rng.integers(0, w - sz + 1)
    im, l = im[:, y0:y0 + sz, x0:x0 + sz], l[y0:y0 + sz, x0:x0 + sz]
    if rng.random() < .5: im, l = im[:, :, ::-1], l[:, ::-1]
    if rng.random() < .5: im = im[::-1]
    f = np.clip(im.astype('f4') / 170, 0, 1.5) ** np.exp(rng.normal(0, .18)) * np.exp(rng.normal(0, .12))
    if rng.random() < .3: f = f + rng.normal(0, rng.uniform(0, .05), f.shape)
    if rng.random() < .3: f = f * (1 + (np.linspace(-1, 1, sz) * rng.normal(0, .2))[None, None] + (np.linspace(-1, 1, sz) * rng.normal(0, .2))[None, :, None])
    return np.clip(f, 0, 1.5).transpose(1, 2, 0) - .5, l
def run(P, sets, seconds, top):
    m = jax.tree.map(jnp.zeros_like, P); v = m; t0 = time.time(); T = 0
    while time.time() - t0 < seconds:
        T += 1; f = (time.time() - t0) / seconds; q = [aug(*X[i]) for X, w, n in sets for i in rng.choice(len(X), n, p=w)]; P, m, v, l = step(P, m, v, T, top * min(1, T / 100) * max(.01, .5 * (1 + np.cos(np.pi * f))), jnp.array(np.stack([a for a, _ in q]).astype('f4')), jnp.array(np.stack([b for _, b in q]).astype('i4')))
        if T % 500 == 0: print(T, round(time.time() - t0), 's', float(l), flush=True)
    return P
def export(P, path):
    out, blob = [], b''
    for n, i, o in L: w = np.asarray(P[n][0]).transpose(3, 2, 0, 1).ravel(); b = np.asarray(P[n][1]); sw, sb = float(abs(w).max() / 32767), float(max(abs(b).max(), 1e-6) / 32767); blob += np.round(w / sw).astype('<i2').tobytes() + np.round(b / sb).astype('<i2').tobytes(); out.append([n, i, o, sw, sb])
    json.dump({'about': 'Small outlining network, 85,771 numbers. Learned from made-up scans and openly licensed real scans (TotalSegmentator MRI v3, CC BY 4.0, doi 10.5281/zenodo.22688334).', 'layers': out, 'data': base64.b64encode(blob).decode()}, open(path, 'w'))
def weigh(X, w, n): p = np.array([w if (l == 2).sum() > 8 else 1. for _, l in X]); return X, p / p.sum(), n
if __name__ == '__main__':
    folder, *bins = sys.argv[1:]; made = [(q[:3], q[3]) for f in bins[:2] for q in np.fromfile(f, 'u1').reshape(-1, 4, S, S)]; scans = R.load(folder); r = np.random.default_rng(5); X = []
    for k in R.parts(folder, scans)['train']:
        for j in range(4):
            f, l = R.paint(scans[k], r, 0 if j == 0 else int(r.integers(1, 5))); f = np.pad(np.clip(f, 0, 255).astype('u1'), ((1, 1), (0, 0), (0, 0)), mode='edge'); X += [(f[z:z + 3], l[z]) for z in range(len(l)) if (l[z] > 0).sum() > 15 or r.random() < .25]
    P = {n: [jnp.array(rng.normal(0, (2 / (9 * i)) ** .5 * (.3 if n == 'o' else 1), (3, 3, i, o)), 'float32'), jnp.zeros(o, 'float32')] for n, i, o in L}
    P = run(P, [weigh(made, 2., 8)], 560, 3e-3); both = [weigh(X, 3., 6), weigh(made, 2., 2)]; P = run(P, both, 780, 3e-3); P = run(P, both, 840, 2e-3); export(P, os.path.dirname(__file__) + '/../tool/net.json')

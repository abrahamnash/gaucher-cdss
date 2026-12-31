"""Real scans: turn each into front-view slices with a marrow outline, and paint dead bone into copies."""
import csv, glob, gzip, hashlib, os, struct, sys
from itertools import permutations
import numpy as np
from scipy import ndimage as ndi

def nii(f):
    """Read a NIfTI file, turned so that z runs back to front, y head to foot, x from the patient's right to left."""
    b = gzip.open(f).read(); d = np.frombuffer(b, '<i2', 8, 40)[1:4]; ty = struct.unpack('<h', b[70:72])[0]; off = int(struct.unpack('<f', b[108:112])[0]); sl, ic = struct.unpack('<ff', b[112:120])
    R = np.frombuffer(b, '<f4', 12, 280).reshape(3, 4)[:, :3] if struct.unpack('<h', b[254:256])[0] > 0 else np.diag(np.frombuffer(b, '<f4', 3, 80))
    a = np.frombuffer(b, {2: 'u1', 4: '<i2', 8: '<i4', 16: '<f4', 64: '<f8', 256: 'i1', 512: '<u2', 768: '<u4'}[ty], int(np.prod(d.astype(int))), off).reshape(d, order='F').astype('f4')
    if np.isfinite(sl) and sl not in (0, 1): a = a * sl + ic
    p = max(permutations(range(3)), key=lambda p: sum(abs(R[i, p[i]]) / np.linalg.norm(R[:, p[i]]) for i in range(3))); vox = [float(np.linalg.norm(R[:, p[i]])) for i in range(3)]; a = a.transpose(p)
    if R[0, p[0]] < 0: a = a[::-1]
    if R[1, p[1]] < 0: a = a[:, ::-1]
    if R[2, p[2]] > 0: a = a[:, :, ::-1]
    return np.nan_to_num(a.transpose(1, 2, 0)), (vox[1], vox[2], vox[0])

def prep(folder, k):
    """2.4 mm pixels, slices at least 5 mm apart. Keeps only scans where marrow is clearly brighter than muscle, as on T1."""
    a, v = nii(f'{folder}/raw/{k}_mri.nii.gz'); m = (nii(f'{folder}/raw/{k}_femur_left.nii.gz')[0] > 0) | (nii(f'{folder}/raw/{k}_femur_right.nii.gz')[0] > 0)
    if m.shape != a.shape or a.shape[0] * v[0] < 60: return None
    a = np.clip(a - min(0, np.percentile(a, .5)), 0, None); st = max(v[0], 5.0); out = (int(a.shape[0] * v[0] / st), int(a.shape[1] * v[1] / 2.4), int(a.shape[2] * v[2] / 2.4))
    if out[0] < 5 or min(out[1:]) < 60: return None
    sig = [max(0, (n / o - 1) * .42) for n, o in zip(a.shape, out)]; z = lambda q: ndi.zoom(q, [y / x for x, y in zip(q.shape, out)], order=1, grid_mode=True, mode='nearest')
    f = np.clip(z(ndi.gaussian_filter(a, sig)), 0, None); mm = z(ndi.gaussian_filter(m.astype('f4'), sig)) > .5
    if mm.sum() * 2.4 * 2.4 * st / 1000 < 60: return None
    S = np.ones((1, 3, 3)); ring = ndi.binary_dilation(mm, S, 8) & ~ndi.binary_dilation(mm, S, 3); med, mus, top = np.median(f[mm]), np.median(f[ring]), np.percentile(f, 99)
    if not (med > 1.35 * mus and med > .3 * top): return None
    lab = ndi.binary_opening(mm & (ndi.binary_erosion(mm, S, 2) | (f > .62 * med)), np.ones((1, 2, 2)))                                   # the published outline includes the dark outer shell; marrow does not
    return dict(id=k, img=np.clip(f / top * 170, 0, 255).astype('u1'), lab=lab.astype('u1'), vox=(st, 2.4, 2.4))

def paint(d, r, n):
    """Dead bone painted into a real scan: a dark wavy rim round a patch that keeps some, or nearly all, of its fat signal."""
    f = d['img'].astype('f4').copy(); lab = d['lab'].copy(); st, py, px = d['vox']; M = lab > 0
    if n == 0 or not M.any(): return f, lab
    med = np.median(f[M]); zz, yy, xx = np.nonzero(ndi.binary_erosion(M, np.ones((1, 3, 3)), 2) | (M & (r.random(M.shape) < .02))); half = M.shape[2] / 2; sm = ndi.gaussian_filter(f, (0, 1.2, 1.2)); G = np.indices(M.shape).astype('f4'); D = np.zeros_like(f)
    for _ in range(n):
        s = (xx < half) if r.random() < .5 else (xx >= half); idx = np.nonzero(s)[0]
        if not len(idx): continue
        near = idx[(yy[idx] - yy[idx].min()) * py < 30]; head = r.random() < .6 and len(near) > 0; i = r.choice(near if head else idx)
        R = (r.uniform(7, 17), r.uniform(7, 15), r.uniform(8, 19)) if head else (r.uniform(5, 11), r.uniform(12, 45), r.uniform(5, 11))
        g = np.sqrt(((G[0] - zz[i]) * st / R[0]) ** 2 + ((G[1] - yy[i]) * py / R[1]) ** 2 + ((G[2] - xx[i]) * px / R[2]) ** 2); w = r.normal(size=f.shape).astype('f4')
        w1 = ndi.gaussian_filter(w, (4 / st, 4 / py, 4 / px)); w2 = ndi.gaussian_filter(w[::-1], (.3, 1.3, 1.3)); g = (g - 1) * min(R) + min(R) * r.uniform(.1, .35) * (w1 / w1.std() * .8 + w2 / w2.std() * .35)
        ins = (g < 0) & M & (D == 0)
        if ins.sum() * st * py * px < 700: continue
        rim = ins & (g > -r.uniform(2, 4.2)); c = r.choice([r.uniform(.35, .7), r.uniform(.7, 1.05)]); dark = r.uniform(.28, .52); core = ins & ~rim
        new = f.copy(); new[core] = f[core] * c; new[core & (w2 / w2.std() > 1.2)] *= r.uniform(.5, .9); new[rim] = med * dark + (f[rim] - sm[rim]); f = np.clip(f + ndi.gaussian_filter((new - f) * ins, (0, .55, .55)), 0, 255); D[ins] = 1
    lab[D > 0] = 2; return f, lab

def parts(folder, ids):
    """Learning / checking / final test. Scans with the same age, sex and scanner stay together, in case they are one person."""
    meta = {r['image_id']: r for r in csv.DictReader(open(folder + '/meta.csv', encoding='utf-8-sig'), delimiter=';')}; out = {'train': [], 'val': [], 'test': []}
    for k in ids:
        y = meta[k]; q = k if not y['age'].strip() or not y['gender'].strip() else '|'.join((y['age'], y['gender'], y['scanner_model'])); h = int(hashlib.sha256(q.encode()).hexdigest(), 16) % 100; out['test' if h < 20 else 'val' if h < 27 else 'train'].append(k)
    return out

def load(folder):
    r = {}
    for f in sorted(glob.glob(folder + '/raw/*_mri.nii.gz')):
        k = os.path.basename(f)[:-11]
        try: d = prep(folder, k)
        except (OSError, KeyError, ValueError): d = None
        if d: r[k] = d
    return r

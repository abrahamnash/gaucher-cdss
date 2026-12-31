"""Pack one openly licensed real scan (visit 1) and the same scan with osteonecrosis painted in (visit 2) for the page.
python train/pack_real.py <clean folder> <painted folder> <scan id> <out.json>   Keep the output outside this repo."""
import base64, json, sys
import numpy as np
clean, painted, k, out = sys.argv[1:]
h = json.load(open(f'{clean}/{k}.json')); n = int(np.prod(h['dim'])); A = np.fromfile(f'{clean}/{k}.u8', 'u1'); B = np.fromfile(f'{painted}/{k}.u8', 'u1'); a, ta, b, tb = A[:n], A[n:], B[:n], B[n:]
X, Y, Z = h['dim']; box = ta.reshape(Z, Y, X); y = np.nonzero(box.any((0, 2)))[0]; x = np.nonzero(box.any((0, 1)))[0]; z = np.nonzero(box.any((1, 2)))[0]
y0, y1 = max(0, y[0] - 30), min(Y, y[0] + 130); x0, x1 = max(0, x[0] - 25), min(X, x[-1] + 26); z0, z1 = max(0, z[0] - 2), min(Z, z[-1] + 3)
cut = lambda q: np.ascontiguousarray(q.reshape(Z, Y, X)[z0:z1, y0:y1, x0:x1]).ravel()
a, ta, b, tb = map(cut, (a, ta, b, tb)); at = np.nonzero(a != b)[0]; b64 = lambda q: base64.b64encode(np.ascontiguousarray(q).tobytes()).decode()
def runs(t):
    o, i = [], 0
    while i < len(t):
        j = i
        while j < len(t) and t[j] == t[i] and j - i < 255: j += 1
        o += [int(t[i]), j - i]; i = j
    return o
json.dump({'credit': f'Visit 1 is a real hip scan from the open TotalSegmentator MRI dataset, version 3 (Wasserthal and Akinci D\u2019Antonoli, <a href="https://doi.org/10.5281/zenodo.22688334">Zenodo</a>, CC BY 4.0), made smaller and cropped. The AI did not learn from it. This person is not known to have Gaucher disease. Visit 2 is the same scan with osteonecrosis painted in by us. The true outline of the bone comes from the dataset.', 'dim': [int(x1 - x0), int(y1 - y0), int(z1 - z0)], 'vox': h['vox'], 't1': b64(a), 'at': [int(q) for q in np.diff(at, prepend=0)], 'patch': b64(b[at]), 'truth1': runs(ta), 'truth2': runs(tb)}, open(out, 'w'), separators=(',', ':'))
print('dead bone painted', int((tb == 2).sum()) * np.prod(h['vox']) / 1000, 'mL', [x1 - x0, y1 - y0, z1 - z0])

"""Fetch only the scans that show both thigh bones from the open TotalSegmentator MRI dataset (v3, CC BY 4.0),
without downloading the whole 15 GB archive.     python train/fetch_real.py <folder outside this repo>
Dataset: https://doi.org/10.5281/zenodo.22688334   Never commit these files: this repo holds no scans of real people."""
import csv, io, os, struct, sys, time, urllib.request, zipfile, zlib
from concurrent.futures import ThreadPoolExecutor
URL, SIZE = 'https://zenodo.org/api/records/22688334/files/TotalsegmentatorMRI_dataset_v300.zip/content', 15201570846

def part(a, n):
    for t in range(6):
        try:
            b = urllib.request.urlopen(urllib.request.Request(URL, headers={'Range': f'bytes={a}-{a+n-1}'}), timeout=90).read()
            assert len(b) == min(n, SIZE - a); return b
        except Exception: time.sleep(4 * (t + 1))
    raise OSError('download failed')

class Remote(io.RawIOBase):
    p = 0; c = (0, b'')
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0): s.p = o + (0, s.p, SIZE)[w]; return s.p
    def read(s, k=-1):
        k = min(SIZE - s.p if k < 0 else k, SIZE - s.p)
        if k <= 0: return b''
        a, b = s.c
        if not (a <= s.p and s.p + k <= a + len(b)): a, b = s.c = (s.p, part(s.p, min(max(k, 1 << 20), SIZE - s.p)))
        o = b[s.p - a:s.p - a + k]; s.p += k; return o
    def readinto(s, b): d = s.read(len(b)); b[:len(d)] = d; return len(d)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out + '/raw', exist_ok=True); z = zipfile.ZipFile(Remote()); info = {i.filename.split('/', 1)[-1]: i for i in z.infolist()}
    open(out + '/meta.csv', 'wb').write(z.read(info['meta.csv'])); ids = [r['image_id'] for r in csv.DictReader(open(out + '/meta.csv', encoding='utf-8-sig'), delimiter=';')]
    side = lambda k, s: info.get(f'{k}/segmentations/femur_{s}.nii.gz')                              # an empty outline packs down to almost nothing
    keep = [k for k in ids if all(side(k, s) and side(k, s).compress_size > 1500 for s in ('left', 'right')) and info[k + '/mri.nii.gz'].compress_size < 40e6]; print(len(keep), 'scans')
    def one(f):
        i = info[f]; o = out + '/raw/' + f.replace('/segmentations/', '_').replace('/', '_')
        if os.path.exists(o): return
        b = part(i.header_offset, i.compress_size + 400); s = 30 + sum(struct.unpack('<HH', b[26:30])); d = b[s:s + i.compress_size]; d = d if i.compress_type == 0 else zlib.decompress(d, -15); assert zlib.crc32(d) == i.CRC; open(o, 'wb').write(d)
    with ThreadPoolExecutor(5) as p: list(p.map(one, [k + s for k in keep for s in ('/segmentations/femur_left.nii.gz', '/segmentations/femur_right.nii.gz', '/mri.nii.gz')]))

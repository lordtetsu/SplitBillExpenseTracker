# QA-013 I11 corpus additions. usage: python -I gen-intake-fixtures.py <outdir> <dir holding MO genfx.py and fx/receipt-small.jpg>. Synthetic only.
import sys, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
src = open(os.path.join(sys.argv[2], 'genfx.py')).read().split('small = receipt(')[0]  # helpers only
g = {}; exec(src.replace("OUT = sys.argv[1]", "OUT = None"), g)
OUT = sys.argv[1]
def big(w, h, name):
    im = g['receipt'](w, h, max(48, min(w, h) // 40)); im.save(f'{OUT}/{name}', quality=85, exif=g['exif']()); del im
big(16000, 16000, 'jpeg-256mp-exact.jpg')          # 256,000,000 px: accept
big(10426, 24554, 'jpeg-256000004.jpg')            # smallest legal area > 256,000,000 (256,000,001 has no factor pair <= 32768)
Image.new('1', (3561, 14041), 1).save(f'{OUT}/png-50000001.png', optimize=True)   # 50 MP + 1: reject
Image.new('1', (5000, 10000), 1).save(f'{OUT}/png-50000000.png', optimize=True)   # 50 MP exact: accept (boundary control)
Image.new('L', (3561, 14041), 255).save(f'{OUT}/webp-50000001.webp', lossless=True)  # WebP 50 MP + 1: reject
sm = Image.open(f'{sys.argv[2]}/fx/receipt-small.jpg').convert('RGB')
sm.save(f'{OUT}/receipt-small.png'); sm.save(f'{OUT}/receipt-small.webp', quality=90)
for n in ['receipt-small.png', 'receipt-small.webp']:
    b = open(f'{OUT}/{n}', 'rb').read(); open(f'{OUT}/truncated50-{n}', 'wb').write(b[: len(b) // 2])
# 64 MiB boundary streams: valid JPEG + trailing zero bytes after FFD9 (legal trailer data).
j = open(f'{sys.argv[2]}/fx/receipt-small.jpg', 'rb').read()
for n, size in [('stream-64mib.jpg', 64 * 2**20), ('stream-64mib-plus1.jpg', 64 * 2**20 + 1)]:
    open(f'{OUT}/{n}', 'wb').write(j + b'\0' * (size - len(j)))

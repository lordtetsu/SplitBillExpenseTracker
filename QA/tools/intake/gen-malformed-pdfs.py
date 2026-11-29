# QA-013 / MO-056 (D-1, ST-RCP-02 AC3): QA's own PDF corpus, built independently of MO's genpdf.py.
# usage: python -I gen-malformed-pdfs.py <outdir>   (needs Pillow + pypdf). Synthetic content only.
import io, os, random, sys
from PIL import Image, ImageDraw
from pypdf import PdfReader, PdfWriter

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
w = lambda n, b: open(os.path.join(OUT, n), 'wb').write(b)

def page(t):
    im = Image.new('RGB', (600, 800), 'white'); d = ImageDraw.Draw(im)
    for i, s in enumerate(['WARUNG FIKTIF QA', t, 'TOTAL 45.000']): d.text((40, 60 + 40 * i), s, fill='black')
    return im

buf = io.BytesIO(); a, b = page('page 1'), page('page 2')
a.save(buf, 'PDF', save_all=True, append_images=[b], resolution=72); valid = buf.getvalue()
w('qa-valid-2p.pdf', valid)                                  # control: OK, 2 pages (Pillow writer, not MO's)

def enc(alg):
    wr = PdfWriter(clone_from=PdfReader(io.BytesIO(valid))); wr.encrypt('qa-user', 'qa-owner', algorithm=alg)
    o = io.BytesIO(); wr.write(o); return o.getvalue()
w('qa-enc-rc4-128.pdf', enc('RC4-128'))                      # ENCRYPTED (different revision than MO's RC4-40)
try: w('qa-enc-aes128.pdf', enc('AES-128'))                  # needs a crypto provider for pypdf; skipped if absent
except Exception as e: print('skip qa-enc-aes128.pdf:', type(e).__name__)
w('qa-header-only.pdf', b'%PDF-1.7\n%%EOF\n')                # CORRUPT: no objects at all
w('qa-random.pdf', random.Random(24).randbytes(40_000))     # CORRUPT: no %PDF- header
w('qa-trunc70.pdf', valid[: len(valid) * 7 // 10])         # CORRUPT: cut inside page 2's image stream
x = valid.rfind(b'startxref')                                 # startxref points past EOF, and the xref table is zeroed
bad = bytearray(valid[:x] + b'startxref\n99999999\n%%EOF\n')
xs = bad.find(b'xref\n'); bad[xs + 5: x] = bytes(c if c in b'\n ' else 0x30 for c in bad[xs + 5: x])
w('qa-bad-xref.pdf', bytes(bad))
zero = (b'%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n'
        b'2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\n')
w('qa-zero-pages.pdf', zero + b'xref\n0 3\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n'
  b'trailer\n<< /Size 3 /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n' % len(zero))  # CORRUPT: 0 pages
for n in sorted(os.listdir(OUT)): print(f'{n:22s} {os.path.getsize(os.path.join(OUT, n)):>8d} B')

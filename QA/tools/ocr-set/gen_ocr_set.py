"""QA-004 OCR evaluation set generator (ST-RCP-03 AC1, HO-0171). Synthetic, fictitious receipts only.

usage: python -I gen_ocr_set.py --seed <int> --n <count> --out <dir> [--font <ttf>]
  dev set : any seed, MO may tune on it.   gate set: a FRESH seed at measurement time (never tuned on).
Writes <out>/<id>.jpg|.pdf, <out>/<id>.json (ground truth) and <out>/manifest.json.
Needs Pillow only. All names, addresses and phones are fictitious ("Jl. Contoh", 555 numbers); no person names,
card numbers or member IDs; images are saved without EXIF. Money is integer minor units end to end.
"""
import argparse, json, math, os, random, sys, time
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

CUR = {  # code: (ISO exponent, app_digits, prefix, thousands sep, decimal sep) -- same as MOBILE/src/domain/money/currency.ts
    'IDR': (2, 0, 'Rp', '.', ','),  # app_digits 0 (MONEY_RULES B1): printed without decimals, quantum 100 minor units
    'USD': (2, 2, '$', ',', '.'),
    'SGD': (2, 2, 'S$', ',', '.'),
}
# Receipts are built in app units (rupiah, cents); ground truth is ISO minor units = app units * quantum.
MERCHANTS = ['WARUNG CONTOH', 'TOKO FIKTIF JAYA', 'KEDAI CONTOH RASA', 'RUMAH MAKAN CONTOH', 'KOPI FIKTIF',
             'SAMPLE BISTRO', 'EXAMPLE MART', 'DEMO NOODLE BAR', 'PLACEHOLDER CAFE', 'BAKERY CONTOH']
ITEMS = {
    'id': [('NASI GORENG', 25000), ('MIE AYAM', 18000), ('ES TEH MANIS', 6000), ('SATE AYAM 10TK', 30000),
           ('AYAM BAKAR', 32000), ('TAHU GORENG', 8000), ('KOPI SUSU', 15000), ('JUS ALPUKAT', 17000),
           ('SOTO BETAWI', 28000), ('KERUPUK', 3000), ('AIR MINERAL', 5000), ('PISANG GORENG', 12000)],
    'en': [('CHICKEN RICE', 650), ('ICED LATTE', 480), ('BEEF NOODLES', 890), ('CAESAR SALAD', 920),
           ('MINERAL WATER', 150), ('FRIES', 375), ('CLUB SANDWICH', 1150), ('LEMON TEA', 325),
           ('MUSHROOM SOUP', 560), ('BROWNIE', 410), ('ORANGE JUICE', 495), ('GREEN TEA', 300)],
}
FIXED = time.gmtime(1767225600)  # 2026-01-01T00:00Z, pinned PDF dates
TOTAL_LABELS = ['TOTAL', 'GRAND TOTAL', 'JUMLAH', 'TOTAL BAYAR']
LBL = {'id': dict(sub='SUBTOTAL', disc='DISKON', svc='SERVIS 5%', tax='PPN 10%', thanks='TERIMA KASIH'),
       'en': dict(sub='SUBTOTAL', disc='DISCOUNT', svc='SERVICE 5%', tax='TAX 10%', thanks='THANK YOU')}


def fmt(minor, ccy):  # minor = ISO minor units
    iso, e, pre, ts, ds = CUR[ccy]
    assert minor % 10 ** (iso - e) == 0, 'amount not on the currency quantum'
    neg = minor < 0; q, r = divmod(abs(minor) // 10 ** (iso - e), 10 ** e)
    s = f'{q:,}'.replace(',', ts) + (ds + str(r).zfill(e) if e else '')
    return ('-' if neg else '') + pre + ' ' + s if ccy == 'IDR' else ('-' if neg else '') + pre + s


def pct(base, bp):  # half-up on integers: base * bp / 10000
    return (base * bp + 5000) // 10000


def make_receipt(rng, i, lang, ccy, layout, long_):
    iso, e = CUR[ccy][:2]; qn = 10 ** (iso - e)  # quantum
    pool = ITEMS['id'] if ccy == 'IDR' else ITEMS['en']
    n = rng.randint(26, 34) if long_ else rng.randint(2, 7)
    lines = []
    for _ in range(n):
        name, base = rng.choice(pool)
        unit = base * qn  # id prices are rupiah, en prices are cents
        qty = rng.choice([1, 1, 1, 2, 3])
        lines.append(dict(name=name, qty=qty, unit_minor=unit, amount_minor=qty * unit))
    sub = sum(l['amount_minor'] for l in lines)
    disc = pct(sub // qn, rng.choice([0, 0, 500, 1000])) * qn if rng.random() < 0.5 else 0  # rounded to the quantum
    svc = pct((sub - disc) // qn, 500) * qn if rng.random() < 0.5 else 0
    tax = pct((sub - disc + svc) // qn, 1000) * qn if rng.random() < 0.7 else 0
    total = sub - disc + svc + tax
    assert sub == sum(l['qty'] * l['unit_minor'] for l in lines) and total == sub - disc + svc + tax and total > 0
    y, m, d = 2026, rng.randint(1, 11), rng.randint(1, 28)
    return dict(id=f'r{i:03d}', lang=lang, currency=ccy, exponent=iso, app_digits=e, quantum=qn, layout=layout, long=long_,
                merchant=rng.choice(MERCHANTS), address=f'Jl. Contoh No. {rng.randint(1, 199)}, Kota Fiktif',
                phone=f'021-555-01{rng.randint(10, 99)}', date=f'{y}-{m:02d}-{d:02d}',
                date_printed=(f'{d:02d}/{m:02d}/{y}' if lang == 'id' else f'{y}-{m:02d}-{d:02d}'),
                items=lines, subtotal_minor=sub, discount_minor=disc, service_minor=svc, tax_minor=tax,
                total_minor=total, total_label=rng.choice(TOTAL_LABELS))


def render(r, font_path):
    two = r['layout'] == 'two-column'
    W = 1600 if two else 720
    fs = 26; f = ImageFont.truetype(font_path, fs); fb = ImageFont.truetype(font_path, fs + 6)
    rows = [('c', r['merchant'], fb), ('c', r['address'], f), ('c', 'TEL ' + r['phone'], f), ('c', r['date_printed'], f), ('-',)]
    for l in r['items']:
        if l['qty'] > 1:
            rows.append(('l', l['name'], f)); rows.append(('lr', f"  {l['qty']} x {fmt(l['unit_minor'], r['currency'])}", fmt(l['amount_minor'], r['currency']), f))
        else:
            rows.append(('lr', l['name'], fmt(l['amount_minor'], r['currency']), f))
    rows.append(('-',)); L = LBL[r['lang']]; c = r['currency']
    rows.append(('lr', L['sub'], fmt(r['subtotal_minor'], c), f))
    if r['discount_minor']: rows.append(('lr', L['disc'], fmt(-r['discount_minor'], c), f))
    if r['service_minor']: rows.append(('lr', L['svc'], fmt(r['service_minor'], c), f))
    if r['tax_minor']: rows.append(('lr', L['tax'], fmt(r['tax_minor'], c), f))
    rows.append(('lr', r['total_label'], fmt(r['total_minor'], c), fb)); rows.append(('-',)); rows.append(('c', L['thanks'], f))
    H = 60 + sum(fs + 14 for _ in rows) + 60
    im = Image.new('L', (W, H), 255); d = ImageDraw.Draw(im); y = 60; mx = 40
    for row in rows:
        if row[0] == '-': d.line([(mx, y + fs // 2), (W - mx, y + fs // 2)], fill=60, width=2)
        elif row[0] == 'c':
            w = d.textlength(row[1], font=row[2]); d.text(((W - w) / 2, y), row[1], font=row[2], fill=0)
        elif row[0] == 'l': d.text((mx, y), row[1], font=row[2], fill=0)
        else:  # label left, amount right-aligned; on two-column the gap is ~1000 px, so OCR returns separate blocks
            d.text((mx, y), row[1], font=row[3], fill=0); w = d.textlength(row[2], font=row[3]); d.text((W - mx - w, y), row[2], font=row[3], fill=0)
        y += fs + 14
    return im


def degrade(im, rng):
    p = dict(rotate_deg=round(rng.uniform(3, 15) * rng.choice([-1, 1]), 1), skew=round(rng.uniform(0.02, 0.08), 3),
             blur=round(rng.uniform(0.6, 1.8), 2), noise_sigma=rng.randint(8, 22), contrast=round(rng.uniform(0.45, 0.75), 2),
             shadow=round(rng.uniform(0.25, 0.55), 2), crumple_px=rng.randint(0, 6), jpeg_quality=rng.randint(40, 60))
    W, H = im.size
    tex = Image.effect_noise((W, H), 30).filter(ImageFilter.GaussianBlur(3))           # paper texture
    im = Image.blend(im, ImageOps.autocontrast(tex).point(lambda v: 200 + v // 5), 0.15)
    im = im.point(lambda v: int(255 - (255 - v) * p['contrast']))                      # faded thermal paper
    if p['crumple_px']:                                                                 # crumple: jittered mesh warp
        g, mesh = 8, []; cw, ch = W // 8, H // 8
        jit = lambda: rng.randint(-p['crumple_px'], p['crumple_px'])
        for gx in range(g):
            for gy in range(g):
                box = (gx * cw, gy * ch, (gx + 1) * cw, (gy + 1) * ch); x0, y0, x1, y1 = box
                mesh.append((box, (x0 + jit(), y0 + jit(), x0 + jit(), y1 + jit(), x1 + jit(), y1 + jit(), x1 + jit(), y0 + jit())))
        im = im.transform((W, H), Image.MESH, mesh, Image.BILINEAR, fillcolor=255)
    k = p['skew'] * W; pad = int(k) + 20                                                # perspective skew (pad first: no text cropped)
    im = ImageOps.expand(im, border=pad, fill=235); W, H = im.size
    im = im.transform((W, H), Image.QUAD, (k, 0, 0, H, W, H, W - k, 0), Image.BILINEAR, fillcolor=235)
    im = im.rotate(p['rotate_deg'], resample=Image.BICUBIC, expand=True, fillcolor=110)  # table behind the paper
    W, H = im.size
    o = rng.choice([None, Image.ROTATE_180, 'h', 'h180'])                               # shadow from one of 4 sides, full coverage
    sh = Image.linear_gradient('L').resize((H, W) if o in ('h', 'h180') else (W, H))
    if o in ('h', 'h180'): sh = sh.transpose(Image.ROTATE_90)
    if o in (Image.ROTATE_180, 'h180'): sh = sh.transpose(Image.ROTATE_180)
    im = Image.composite(im.point(lambda v: int(v * (1 - p['shadow']))), im, sh)        # shadow gradient
    im = Image.blend(im, Image.effect_noise((W, H), p['noise_sigma']), 0.12)           # sensor noise
    return im.filter(ImageFilter.GaussianBlur(p['blur'])), p


def plan(n, rng):
    """Composition per ST-RCP-03 AC1: ~40 % clean, >= 1/3 two-column, >= 2 long, >= 2 single-page PDFs, en+id."""
    clean = round(n * 0.4); twocol = math.ceil(n / 3)
    tiers = ['clean'] * clean + ['degraded'] * (n - clean); rng.shuffle(tiers)
    layouts = ['two-column'] * twocol + ['single-column'] * (n - twocol); rng.shuffle(layouts)
    longs = [True, True] + [False] * (n - 2); rng.shuffle(longs)
    pdf_idx = set(rng.sample([i for i in range(n) if tiers[i] == 'clean'], 2))
    ccys = ['USD'] * max(2, n // 5) + ['SGD'] * max(2, n // 10); ccys += ['IDR'] * (n - len(ccys)); rng.shuffle(ccys)
    return [dict(tier=tiers[i], layout=layouts[i], long=longs[i], pdf=i in pdf_idx, currency=ccys[i],
                 lang='id' if ccys[i] == 'IDR' and rng.random() < 0.8 else 'en') for i in range(n)]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--seed', type=int, required=True); ap.add_argument('--n', type=int, default=40)
    ap.add_argument('--out', required=True); ap.add_argument('--font', default='/System/Library/Fonts/Supplemental/Courier New.ttf')
    a = ap.parse_args()
    assert a.n >= 30, 'gate set must be >= 30 (target 40)'
    os.makedirs(a.out, exist_ok=True); rng = random.Random(a.seed); rows = []
    for i, c in enumerate(plan(a.n, rng)):
        r = make_receipt(rng, i + 1, c['lang'], c['currency'], c['layout'], c['long'])
        im = render(r, a.font); r['tier'] = c['tier']; r['degradations'] = None
        if c['tier'] == 'degraded': im, r['degradations'] = degrade(im, rng)
        if c['pdf']:
            r['file'] = r['id'] + '.pdf'; im.convert('RGB').save(os.path.join(a.out, r['file']), 'PDF', resolution=150, creationDate=FIXED, modDate=FIXED)  # reproducible bytes
        else:
            q = r['degradations']['jpeg_quality'] if r['degradations'] else 90
            r['file'] = r['id'] + '.jpg'; im.convert('RGB').save(os.path.join(a.out, r['file']), 'JPEG', quality=q)  # no exif= : EXIF-free
        json.dump(r, open(os.path.join(a.out, r['id'] + '.json'), 'w'), indent=1, ensure_ascii=False)
        rows.append({k: r[k] for k in ('id', 'file', 'tier', 'layout', 'long', 'lang', 'currency', 'exponent', 'app_digits', 'merchant', 'date',
                                       'subtotal_minor', 'discount_minor', 'service_minor', 'tax_minor', 'total_minor', 'total_label')}
                    | {'item_lines': len(r['items']), 'degradations': r['degradations']})
    m = dict(generator='QA/tools/ocr-set/gen_ocr_set.py', seed=a.seed, n=a.n, font=os.path.basename(a.font), receipts=rows)
    json.dump(m, open(os.path.join(a.out, 'manifest.json'), 'w'), indent=1, ensure_ascii=False)
    # Self-check: the composition rules hold for this set.
    t = lambda k, v: sum(1 for x in rows if x[k] == v)
    assert t('layout', 'two-column') * 3 >= a.n and t('long', True) >= 2 and sum(x['file'].endswith('.pdf') for x in rows) >= 2
    assert abs(t('tier', 'clean') - 0.4 * a.n) <= 1 and t('lang', 'en') > 0 and t('lang', 'id') > 0 and t('currency', 'IDR') > 0
    print(f"seed {a.seed}: {a.n} receipts -> {a.out} | clean {t('tier', 'clean')} degraded {t('tier', 'degraded')} | "
          f"two-column {t('layout', 'two-column')} | long {t('long', True)} | pdf {sum(x['file'].endswith('.pdf') for x in rows)} | "
          f"IDR {t('currency', 'IDR')} USD {t('currency', 'USD')} SGD {t('currency', 'SGD')} | id {t('lang', 'id')} en {t('lang', 'en')}")


if __name__ == '__main__':
    main()

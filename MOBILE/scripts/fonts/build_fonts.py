#!/usr/bin/env python3
"""Builds the bundled fonts (TOKENS.md §2) from pinned upstream sources.

Dev-time tool, not an app dependency. Needs fontTools in a throwaway venv:
    python3 -m venv /tmp/ft && /tmp/ft/bin/pip install fonttools==4.60.1
    /tmp/ft/bin/python MOBILE/scripts/fonts/build_fonts.py

google/fonts ships only variable fonts for Space Grotesk, Geist and JetBrains Mono, so each
weight is instanced to a static TTF (TOKENS §2.2 step 4: static files for predictable Android
rendering). Material Symbols Outlined is not in google/fonts; it comes from the official
google/material-design-icons repo and is subset to the codepoints in ICONS (TOKENS §2.4).
Source sha256 values are verified before use; output sha256 values are printed for FONTS.md.
"""
import hashlib
import os
import subprocess
import sys
import tempfile

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

GF = 'https://raw.githubusercontent.com/google/fonts/06bfe0d62a98375cb09c942fa18e68bd32cff057'
MDI = 'https://raw.githubusercontent.com/google/material-design-icons/10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7'
MS = 'variablefont/MaterialSymbolsOutlined%5BFILL,GRAD,opsz,wght%5D'

# url -> pinned sha256 (a mismatch aborts).
SOURCES = {
    'SpaceGrotesk': (GF + '/ofl/spacegrotesk/SpaceGrotesk%5Bwght%5D.ttf',
                     'acad6de1fc93436f5c0f1f4137751ef04f1aea3063e7036535970ffcfbd79f72'),
    'Geist': (GF + '/ofl/geist/Geist%5Bwght%5D.ttf',
              '73894e0448cae90a92b6c2f8732b7bb9acb7b94c418bff559dad4a18e1de9659'),
    'JetBrainsMono': (GF + '/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf',
                      '48715a42ec242c21e9f02692891e147d022299a52e48d5e413e1a942193ffeda'),
    'MaterialSymbols': (MDI + '/' + MS + '.ttf',
                        'f7837ba8573d9a7a74931618ced8307bc81f96d49af296bf6c8052c772ed5282'),
    'MaterialSymbolsCodepoints': (MDI + '/' + MS + '.codepoints',
                                  'a7404d9e5a1b63f496cf05ace45d386075886b5a7f123fba9f29527cb6006fde'),
}
LICENSES = {
    'OFL-SpaceGrotesk.txt': GF + '/ofl/spacegrotesk/OFL.txt',
    'OFL-Geist.txt': GF + '/ofl/geist/OFL.txt',
    'OFL-JetBrainsMono.txt': GF + '/ofl/jetbrainsmono/OFL.txt',
    'LICENSE-MaterialSymbols.txt': MDI + '/LICENSE',
}
STATICS = {
    'SpaceGrotesk': {'SemiBold': 600, 'Bold': 700},
    'Geist': {'Regular': 400, 'Medium': 500, 'SemiBold': 600},
    'JetBrainsMono': {'Medium': 500, 'SemiBold': 600, 'Bold': 700},
}
# Keep in sync with src/presentation/components/Icon.tsx iconCodepoints (a test checks it).
ICONS = """account_balance_wallet add arrow_back arrow_drop_down arrow_forward call_made call_received
call_split check check_circle chevron_left chevron_right close delete delete_forever document_scanner
download edit edit_note error expand_less expand_more filter_list group history home image info lock
lock_open lock_reset more_vert open_in_new pending percent person photo_camera picture_as_pdf
receipt_long schedule search send settings smartphone timelapse warning""".split()

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'android', 'app', 'src', 'main', 'assets', 'fonts')


def sha256(path):
    with open(path, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def fetch(url, dest):
    # curl, not urllib: uses the system trust store.
    subprocess.run(['curl', '-fsSL', '-o', dest, url], check=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    tmp = tempfile.mkdtemp()
    src = {}
    for name, (url, want) in SOURCES.items():
        dest = os.path.join(tmp, name)
        fetch(url, dest)
        got = sha256(dest)
        if want and got != want:
            sys.exit(f'{name}: sha256 {got} != pinned {want}')
        print(f'source {name} {got}')
        src[name] = dest

    for family, weights in STATICS.items():
        for style, wght in weights.items():
            font = instantiateVariableFont(TTFont(src[family], recalcTimestamp=False), {'wght': wght})
            out = os.path.join(OUT, f'{family}-{style}.ttf')
            font.save(out)

    codepoints = {}
    with open(src['MaterialSymbolsCodepoints']) as f:
        for line in f:
            n, cp = line.split()
            codepoints[n] = int(cp, 16)
    missing = [i for i in ICONS if i not in codepoints]
    if missing:
        sys.exit(f'unknown icons: {missing}')
    ms = instantiateVariableFont(
        TTFont(src['MaterialSymbols'], recalcTimestamp=False), {'FILL': 0, 'GRAD': 0, 'opsz': 24, 'wght': 400})
    opts = Options()
    opts.layout_features = []  # codepoints only, no ligature tables (TOKENS §2.4)
    sub = Subsetter(opts)
    sub.populate(unicodes=[codepoints[i] for i in ICONS])
    sub.subset(ms)
    ms.save(os.path.join(OUT, 'MaterialSymbolsOutlined.ttf'))

    for out_name, url in LICENSES.items():
        fetch(url, os.path.join(OUT, out_name))

    for f in sorted(os.listdir(OUT)):
        print(f'output {f} {sha256(os.path.join(OUT, f))}')
    for i in ICONS:
        print(f'icon {i} {codepoints[i]:x}')


if __name__ == '__main__':
    main()

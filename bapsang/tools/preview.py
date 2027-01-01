#!/usr/bin/env python3
"""Builds the preview page for the artifact: python3 tools/preview.py <out folder>
The same page as index.html, with smaller copies of all photos in one file (photos.js) instead of 500 separate ones."""
import base64, io, json, pathlib, re, shutil, sys
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
page = (R / 'index.html').read_text(encoding='utf-8')
old = '''src="${PH}${big?'':'s/'}${r.id}.webp?v=${r.p}"'''
assert page.count(old) == 1, 'pic() in src/app.js changed: update tools/preview.py'
page = page.replace(old, 'src="${window.PHOTOS[r.id]}"')
page, n = re.subn(r"(window\.__fb\|\|\{project:')[^']*'", r"\1'", page)  # an artifact cannot reach the shared store
assert n == 1, 'FB in src/app.js changed: update tools/preview.py'
assert page.count('<script id="data"') == 1
page = page.replace('<script id="data"', '<script src="photos.js"></script>\n<script id="data"')
ph = {}
for i in json.loads((R / 'data/photos.json').read_text(encoding='utf-8')):
    b = io.BytesIO(); Image.open(R / f'photo/{i}.webp').convert('RGB').resize((480, 360), Image.LANCZOS).save(b, 'WEBP', quality=72, method=4)
    ph[i] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
(out / 'photos.js').write_text('window.PHOTOS=' + json.dumps(ph) + ';\n')
(out / 'index.html').write_text(page, encoding='utf-8')
for f in ('bagel.woff2', 'pretendard.woff2'): shutil.copy(R / f, out / f)
print(len(ph), 'photos', (out / 'photos.js').stat().st_size // 1024, 'KB')

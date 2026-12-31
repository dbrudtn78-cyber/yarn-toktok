"""Copies the page, its fonts and their licences into the app so it works offline.
Run before every build (after tools/build.py in the project root): python3 tools/build_assets.py"""
import os, re, shutil
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
top = os.path.dirname(root)
page = open(os.path.join(top, 'index.html'), encoding='utf-8').read()
assert re.search(r'<meta name="duri-bapsang-build" content="\d{14}">', page), 'missing build stamp: run python3 tools/build.py'
assert '<script id="data"' in page and '/*DATA*/' not in page, 'index.html is not a built page'
assets = os.path.join(root, 'app', 'src', 'main', 'assets')
os.makedirs(os.path.join(assets, 'licenses'), exist_ok=True)
for f in ('index.html', 'bagel.woff2', 'pretendard.woff2'):
    shutil.copy(os.path.join(top, f), os.path.join(assets, f))
for f in os.listdir(os.path.join(top, 'licenses')):
    shutil.copy(os.path.join(top, 'licenses', f), os.path.join(assets, 'licenses', f))
print('assets ready:', len(page.encode()) // 1024, 'KB page')

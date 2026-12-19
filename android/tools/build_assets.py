"""Copies the game into the app (page, font, licence) so the app works offline.
Run before every build: python3 tools/build_assets.py"""
import os, re, shutil, sys
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
top = os.path.dirname(root)
page = open(os.path.join(top, 'index.html'), encoding='utf-8').read()
assert 'fonts.googleapis' not in page, 'the page must use the bundled jua.woff2, not web fonts'
assert re.search(r'<meta name="yarn-toktok-build" content="\d{14}">', page), 'missing build stamp: run python3 tools/stamp.py'
assets = os.path.join(root, 'app', 'src', 'main', 'assets')
os.makedirs(os.path.join(assets, 'licenses'), exist_ok=True)
shutil.copy(os.path.join(top, 'index.html'), os.path.join(assets, 'index.html'))
shutil.copy(os.path.join(top, 'jua.woff2'), os.path.join(assets, 'jua.woff2'))
shutil.copy(os.path.join(top, 'licenses', 'Jua-OFL.txt'), os.path.join(assets, 'licenses', 'Jua-OFL.txt'))
print('assets ready:', len(page.encode()), 'bytes page,', os.path.getsize(os.path.join(assets, 'jua.woff2')), 'bytes font')

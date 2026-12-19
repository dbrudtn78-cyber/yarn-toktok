"""Sets the game's build stamp to now (UTC). Run after every change to index.html, before pushing:
the app only takes a page whose stamp is later than the one it has."""
import datetime, os, re
p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html')
s = open(p, encoding='utf-8').read()
now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d%H%M%S')
s, n = re.subn(r'(<meta name="yarn-toktok-build" content=")\d{14}(">)', r'\g<1>' + now + r'\g<2>', s)
assert n == 1, 'build stamp not found'
open(p, 'w', encoding='utf-8').write(s)
print('build', now)

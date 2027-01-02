import hashlib, os, subprocess, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAG = sys.argv[1] if len(sys.argv) > 1 else 'v' + subprocess.check_output(
    ['git', '-C', ROOT, 'log', '-1', '--format=%cd', '--date=format:%Y.%m.%d'], text=True
).strip()
OUT = os.environ.get('RELEASE_ASSETS_DIR') or os.path.join('D:' + os.sep, 'dsh-tmp', 'release')
os.makedirs(OUT, exist_ok=True)

source = os.path.join(OUT, 'source.zip')
# 完整源码必须来自 HEAD 的全部 tracked 文件，避免漏掉 skills.js / assets / 根静态文件。
subprocess.run(['git', '-C', ROOT, 'archive', '--format=zip', '-o', source, 'HEAD'], check=True)

static = os.path.join(OUT, 'sike-cuotiben-static-' + TAG + '.zip')
files = ['index.html', '404.html', 'favicon.svg', 'manifest.webmanifest', 'robots.txt', 'sitemap.xml',
         'sw.js', 'skills.js', '_headers', '.nojekyll']
import json
with open(os.path.join(ROOT,'tools','guide-locales.json'),encoding='utf8') as f: locales=json.load(f)

with zipfile.ZipFile(static, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for f in files:
        p = os.path.join(ROOT, f)
        if os.path.exists(p):
            z.write(p, f)
    # Use the same generated guide and its same-origin repository media.
    from html.parser import HTMLParser
    class GuideImages(HTMLParser):
        def __init__(self):
            super().__init__(); self.paths=set()
        def handle_starttag(self, tag, attrs):
            if tag != 'img': return
            value=dict(attrs).get('src','')
            if value.startswith('./assets/'):
                rel=value[2:]
                if '..' in rel.split('/') or os.path.isabs(rel): raise ValueError('unsafe guide media')
                self.paths.add(rel)
    guide=GuideImages()
    for l in locales:
        with open(os.path.join(ROOT,'readme',l+'.json'),encoding='utf8') as f: guide.feed(json.load(f)['page']['body'])
    for rel in sorted(guide.paths):
        z.write(os.path.join(ROOT,*rel.split('/')),rel)
    for sub in ('admin','changelog','readme'):
        for dirpath, _, names in os.walk(os.path.join(ROOT, sub)):
            for n in sorted(names):
                p = os.path.join(dirpath, n)
                z.write(p, os.path.relpath(p, ROOT).replace(os.sep, '/'))
    for dirpath, _, names in os.walk(os.path.join(ROOT, 'data')):
        for n in names:
            p = os.path.join(dirpath, n)
            rel = os.path.relpath(p, ROOT).replace(os.sep, '/')
            if rel == 'data/state.json':
                continue
            z.write(p, rel)

lines = []
for p in [source, static]:
    h = hashlib.sha256(open(p, 'rb').read()).hexdigest()
    lines.append('%s  %s' % (h, os.path.basename(p)))
open(os.path.join(OUT, 'SHA256SUMS'), 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
for p in [source, static, os.path.join(OUT, 'SHA256SUMS')]:
    print(os.path.basename(p), os.path.getsize(p))

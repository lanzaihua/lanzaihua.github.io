"""Rehydrate exactly the frozen homepage and one closed static overlay."""
from importlib.util import spec_from_file_location, module_from_spec
from pathlib import Path
import json,re,shutil,sys

def verify_closed(inputs, out):
    lib=spec_from_file_location('archive',inputs/'verify-package-source.py')
    m=module_from_spec(lib);lib.loader.exec_module(m)
    b=json.loads((inputs/'closed-rehearsal.json').read_text())
    need=m.require
    need(b.get('repo')=='lanzaihua/lanzaihua.github.io' and b.get('site')=='https://lanzaihua.github.io/' and
         b.get('temporaryRef')=='review/notebook-main-acceptance' and re.fullmatch('[a-f0-9]{40}',b.get('mainCommit','')),
         'scope mismatch')
    need(b.get('strictlyClosed') is True and b.get('noBackendOrAccountAccess') is True and b.get('testOnly')==['test/index.html'],
         'not an account-disabled one-page rehearsal')
    actual_names={'rollback-pages.tar.gz','closed-test-only.tar.gz'}
    need(set(b['files'])==actual_names,'unexpected archive input')
    m.EXPECTED={k:b['files'][k]['sha256'] for k in actual_names}
    closed=out/'candidate'; baseline=out/'baseline'
    out.mkdir();baseline.mkdir()
    m.unpack(inputs/'rollback-pages.tar.gz',baseline,False)
    original=m.files(baseline)
    need(len(original)==15 and original.get('index.html')==m.HOME and m.manifest(original)==b['baselineManifest'],
         'frozen official baseline differs')
    shutil.copytree(baseline,closed)
    m.unpack(inputs/'closed-test-only.tar.gz',closed,True)
    contents=m.files(closed)
    need({k:v for k,v in contents.items() if k!='test/index.html'}==original and len(contents)==16 and
         m.manifest(contents)==b['candidateManifest'] and contents['test/index.html']==b['testIndexSha256'],
         'only the exact closed page can change')
    from html.parser import HTMLParser
    class StrictClosed(HTMLParser):
        def handle_starttag(self,t,attrs):
            need(t in ('html','meta','title','p'),'non static element')
            if t=='meta':
                fields=dict(attrs)
                need(fields in ({'charset':'utf-8'},{'name':'robots','content':'noindex,nofollow'},
                  {'http-equiv':'Content-Security-Policy','content':"default-src 'none'; base-uri 'none'; form-action 'none'"}),'unexpected metadata')
            else:
                need(not attrs or (t=='html' and attrs==[('lang','zh-CN')]),'unexpected element attributes')
    StrictClosed().feed((closed/'test/index.html').read_text())
    return b

if __name__=='__main__':
    verify_closed(Path(sys.argv[1]),Path(sys.argv[2]))

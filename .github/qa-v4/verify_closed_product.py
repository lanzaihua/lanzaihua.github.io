"""Verify exact closed product and archived sources, run local mock/DOM regressions. No deployment path."""
from pathlib import Path
import hashlib,json,os,re,subprocess,sys,tarfile,tempfile
from verify_closed_v4 import PINS_SHA,need,sha
HERE=Path(__file__).resolve().parent
def unpack(tar,prefix,out,count,cap):
    seen={};total=0
    with tarfile.open(tar,'r:gz') as t:
        for e in t:
            name=e.name
            need(e.isfile() and not e.linkname and name.startswith(prefix+'/') and all(re.fullmatch('[A-Za-z0-9_.-]+',k) and k not in ('.','..') for k in name.split('/')),'unsafe product member')
            rel=name[len(prefix)+1:];need(rel not in seen and len(seen)<count and e.size<=65_000_000,'duplicate/oversize member');total+=e.size;need(total<=cap,'package size limit')
            b=t.extractfile(e).read();f=out/rel;f.parent.mkdir(parents=True,exist_ok=True)
            with f.open('xb') as s:s.write(b)
            seen[rel]=sha(b)
    need(len(seen)==count,'package count changed');return seen
def verify(repo,node_root,browser_only=False):
    raw=(HERE/'formal-template-pins.json').read_bytes();need(sha(raw)==PINS_SHA,'pins changed');p=json.loads(raw)
    need(p['authorizesDeployment'] is False and p['sourceFileCount']==351,'scope')
    closed=HERE/'closed-formal-template.tar.gz';source=HERE/'formal-source-overlay.tar.gz'
    for file,key in [(closed,'templateSha256'),(source,'sourceOverlaySha256')]:need(sha(file.read_bytes())==p[key],'archive drift')
    with tempfile.TemporaryDirectory(prefix='notebook-product-qa-') as tmp:
        stage=Path(tmp);o=stage/'static-stage/formal-review';f=stage/'formal-output'
        s=unpack(source,'formal-review',o,351,64_000_000);m=json.loads((o/'review-files.json').read_text())
        need(s.pop('review-files.json')==p['sourceManifestSha256'] and s==m['files'] and m['authorizesDeployment'] is False,'source manifest drift')
        actual=unpack(closed,'formal',f,286,160_000_000)
        need(actual==p['resources']==m['expectedOutput'] and actual['index.html']==p['formalIndexSha256'],'source/output pin drift')
        paths={}
        for n in ['src','tools','skills','assets','infrastructure','lib']:
            for x in sorted((repo/n).rglob('*')):
                need(not x.is_symlink(),'unexpected baseline symlink')
                if x.is_file():paths[str(x.relative_to(repo))]=sha(x.read_bytes())
        for n in ['README.md','CHANGELOG.md','server.js','package.json','package-lock.json','skills.js','build.js']:
            x=repo/n;need(x.is_file() and not x.is_symlink(),'baseline file missing');paths[n]=sha(x.read_bytes())
        need(paths==m['baselineInputs'] and len(paths)==492,'source baseline changed')
        env={**os.environ,'FORMAL_PRODUCT_STAGE':str(stage),'FORMAL_NODE_ROOT':str(node_root),'FORMAL_QA_REPO':str(repo)}
        if browser_only:
            subprocess.run(['node',str(HERE/'browser.test.cjs')],env=env,check=True)
            subprocess.run(['node',str(HERE/'ai-input-privacy.browser.cjs')],env=env,check=True)
            subprocess.run(['node',str(HERE/'latest-note-edit.browser.cjs')],env=env,check=True)
            return
        subprocess.run(['node','--test',str(HERE/'latest-ai-region.test.cjs'),str(HERE/'latest-ark-lifecycle.test.cjs'),str(HERE/'latest-capacity-curves.test.mjs')],env=env,check=True)
        # Do not call providers or open a real site. These fixtures exercise
        # both checked source and the exact closed compiled artifacts.
        for compiled in ('0','1'):
            subprocess.run(['node','--test',str(HERE/'privacy.test.mjs'),str(HERE/'stream.test.mjs'),str(HERE/'signup-clock.test.mjs'),str(HERE/'exam-trash.test.mjs'),str(HERE/'retention.test.mjs'),str(HERE/'inverse-curves.test.mjs'),str(HERE/'mistral-hosted.test.cjs')],env={**env,'COMPILED':compiled},check=True)
        for zone in ('Asia/Shanghai','America/Los_Angeles'):
            subprocess.run(['node','--test',str(HERE/'record-localtime.test.mjs')],env={**env,'TZ':zone},check=True)
        for zone in ('Asia/Shanghai','America/Los_Angeles','Europe/Berlin'):
            for settings in ({'SOURCE_ROOT':str(o),'COMPILED_HTML':''},{'SOURCE_ROOT':str(o),'COMPILED_HTML':str(f/'index.html')}):
                subprocess.run(['node','--test',str(HERE/'localtime-stats.test.mjs')],env={**env,'TZ':zone,**settings},check=True)
        subprocess.run(['node','--test',str(HERE/'curve.test.mjs'),str(HERE/'legal-settings.test.cjs'),str(HERE/'trash-failclosed-compiled.test.cjs')],env=env,check=True)
        subprocess.run(['node','--test',*[str(o/'tools'/n) for n in ['qa-account-flow-locales.test.cjs','qa-sync-state-locales.test.cjs','qa-storage-hints-locales.test.cjs','qa-tax-bank-figures.test.cjs','qa-tax-locales.test.cjs','qa-monopoly-fixes.test.cjs','qa-monopoly-locales.test.cjs','qa-projection-figures.test.cjs','qa-projection-locales.test.cjs']]],env={**env,'ACCOUNT_TEST_COMPILED':str(f/'index.html'),'SYNC_TEST_COMPILED':str(f/'index.html'),'TAX_TEST_COMPILED':str(f/'index.html'),'TAX_LOCALE_COMPILED':str(f),'MONOPOLY_COMPILED':str(f),'MONOPOLY_LOCALE_COMPILED':str(f),'PROJECTION_COMPILED':str(f)},check=True)
    print(json.dumps({'closedSourceFiles':351,'closedProductFiles':286,'unchangedBaselineFiles':492,'authorizesDeployment':False,'provesMainlandAcceptance':False}))
if __name__=='__main__':
    repo=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve();node_root=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else repo
    verify(repo,node_root,browser_only=os.environ.get("FORMAL_BROWSER_ONLY")=="1")

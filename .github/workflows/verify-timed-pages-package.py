"""Bind the archive bytes, extracted tree, and frontend clock to one explicit candidate."""
import hashlib
import json
from pathlib import Path
import re
import shutil
import sys
from importlib.util import spec_from_file_location, module_from_spec

def helper(path):
    spec=spec_from_file_location('verified_transport',path)
    mod=module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

def validate_batch(b, check):
    for k in ('baselineArchiveSha256','testArchiveSha256','testIndexSha256','baselineManifest','candidateManifest'):
        check(re.fullmatch(r'[0-9a-f]{64}',b.get(k,'')) is not None,'invalid digest: '+k)
    check(re.fullmatch(r'[0-9a-f]{40}',b.get('mainCommit','')) is not None and
          re.fullmatch(r'[0-9a-f]{8}',b.get('batch','')) is not None,'invalid pinned batch')
    check(isinstance(b.get('start'),int) and isinstance(b.get('end'),int) and
          (0<b['end']-b['start']<=900 or b['end']-b['start']==3900),'invalid batch clock')
    check(b.get('mainOrigin')=='https://lanzaihua.github.io' and b.get('qaPath')=='/test/',
          'unexpected account origin')
    check(b.get('proxyOrigin')=='https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev',
          'unexpected isolated proxy')
    check(re.fullmatch(r'main-pages-qa-[0-9a-f]{12}',b.get('rollout','')) is not None,'wrong workspace rollout')
    if 'qaShareContract' in b or 'wiringContract' in b:
        check(b.get('qaShareContract')=='account-share-history-v1' and
              re.fullmatch(r'[0-9a-f]{64}', b.get('wiringContract','')) is not None,
              'unbound share-history window')
    check(b['baselineManifest']!=b['candidateManifest'],'empty or unisolated overlay')
def verify(inputs,out):
    raw=helper(inputs/'verify-package-source.py')
    b=json.loads((inputs/'batch.json').read_text())
    validate_batch(b,raw.require)
    old_zip,new_zip='rollback-pages.tar.gz','test-only.tar.gz'
    raw.EXPECTED={old_zip:b['baselineArchiveSha256'],new_zip:b['testArchiveSha256']}
    out.mkdir()
    baseline,candidate=out/'baseline',out/'candidate'
    baseline.mkdir()
    raw.unpack(inputs/old_zip,baseline,False)
    old=raw.files(baseline)
    raw.require(len(old)==15 and old.get('index.html')==raw.HOME and raw.manifest(old)==b['baselineManifest'],'baseline mismatch')
    shutil.copytree(baseline,candidate)
    raw.unpack(inputs/new_zip,candidate,True)
    new=raw.files(candidate)
    raw.require({p:h for p,h in new.items() if not p.startswith('test/')}==old,'baseline overwritten')
    raw.require(15<len(new)<=415 and raw.manifest(new)==b['candidateManifest'] and new.get('test/index.html')==b['testIndexSha256'],'candidate digest mismatch')
    html=(candidate/'test/index.html').read_text(encoding='utf-8')
    matches=re.findall(r'__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter\((\{[^\n]+\})\);',html)
    raw.require(len(matches)==1,'exact frontend configuration required')
    front=json.loads(matches[0])
    share_scope=b.get('qaShareContract')
    if share_scope is not None:
        parts=[b['mainOrigin']+b['qaPath'], b['proxyOrigin'], 'four-subject-notebook-human-check',
               {'QA_AUTH':'fe393d16-9cfa-4cb5-8508-1f14aeaceefa','QA_NOTEBOOK':'5da24a1c-1e5a-431c-a8d6-f048f6512114'},
               b['start']*1000, b['end']*1000, b['rollout'], b['batch'], front.get('qaSiteKey'), share_scope]
        raw.require(hashlib.sha256(json.dumps(parts,separators=(',',':')).encode()).hexdigest()==b['wiringContract'],
                    'share-history wiring contract differs from the tested frontend')
    raw.require(front.get('shareHistoryEnabled') is (share_scope is not None) and
                front.get('qaShareContract')==share_scope,
                'unexpected share-history frontend capability')
    raw.require(front.get('mode')=='main-lifecycle-acceptance' and front.get('frontendOrigin')==b['mainOrigin'] and
      front.get('authorizationUrl')==b['mainOrigin']+b['qaPath'] and front.get('backendOrigin')==b['proxyOrigin'] and
      front.get('rollout')==b['rollout'] and front.get('qaWindow')=={'startMs':b['start']*1000,'endMs':b['end']*1000} and
      all(front.get(k) is False for k in ('accountDeletionEnabled','restoreEnabled','attachmentsEnabled')),
      'frontend window, origin or account permissions do not match batch')
    print(json.dumps({'baselineFiles':len(old),'testFiles':len(new)-len(old),'activeRelease':False}))
if __name__=='__main__':
    verify(Path(sys.argv[1]),Path(sys.argv[2]))

"""Bind the archive bytes, extracted tree, and frontend clock to one explicit candidate."""
import argparse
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

def validate_baseline_receipt(pin, check):
    check(isinstance(pin, dict) and set(pin)=={'id','sha','releaseRun'} and
          all(type(pin[k]) is int and pin[k]>0 for k in ('id','releaseRun')) and
          isinstance(pin['sha'],str) and re.fullmatch(r'[a-f0-9]{40}',pin['sha']) is not None,
          'missing or invalid immutable recovered baseline receipt')
    return pin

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
    if 'qaRemountScope' in b:
        check(b['qaRemountScope']=='inline-remount-v1' and
              b.get('qaShareContract')=='account-share-history-v1' and b['end']-b['start']==3900,
              'remount only allowed in an isolated full-length batch')
    check(b['baselineManifest']!=b['candidateManifest'],'empty or unisolated overlay')
def verify(inputs,out, *, local_fixture=False):
    raw=helper(inputs/'verify-package-source.py')
    b=json.loads((inputs/'batch.json').read_text())
    validate_batch(b,raw.require)
    raw.require(b.get('fixtureOnly',False) is local_fixture, 'fixture must never enter the live inspection')
    if not local_fixture:
        validate_baseline_receipt(b.get('baselineReceipt'), raw.require)
    if local_fixture:
        raw.require(b.get('qaRemountScope')=='inline-remount-v1','fixture must exercise the exact new capability')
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
    remount=b.get('qaRemountScope')
    if remount is not None:
        widget=front.get('qaSiteKey')
        raw.require(isinstance(widget,str) and re.fullmatch(r'0x[A-Za-z0-9_-]{10,100}',widget) and
          (widget=='0xOfflineOnlyNotForProvider' if local_fixture else not re.search(r'offline|local|fixture|example|invalid',widget,re.I)),
          'invalid widget for this inspection mode')
        raw.require(front.get('inlineRemountEnabled') is True and front.get('qaRemountScope')==remount,
          'frontend is not bound to the reviewed remount capability')
    else:
        raw.require('inlineRemountEnabled' not in front and 'qaRemountScope' not in front,
          'legacy manifest unexpectedly carries the new frontend capability')
    if share_scope is not None:
        parts=[b['mainOrigin']+b['qaPath'], b['proxyOrigin'], 'four-subject-notebook-human-check',
               {'QA_AUTH':'fe393d16-9cfa-4cb5-8508-1f14aeaceefa','QA_NOTEBOOK':'5da24a1c-1e5a-431c-a8d6-f048f6512114'},
               b['start']*1000, b['end']*1000, b['rollout'], b['batch'], front.get('qaSiteKey'), share_scope]+([remount] if remount is not None else [])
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
    cli=argparse.ArgumentParser()
    cli.add_argument('inputs',type=Path)
    cli.add_argument('out',type=Path)
    cli.add_argument('--local-fixture',action='store_true')
    args=cli.parse_args()
    verify(args.inputs,args.out,local_fixture=args.local_fixture)

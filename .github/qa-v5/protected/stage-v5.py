"""Runner-local, read-only packaging stage. No activation or Pages write.
The closed provider reader must query actual provider metadata. Recovery
has a separately protected lease and does not use Cloudflare.
"""
from pathlib import Path
import base64,importlib.util,json,re,sys
sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
import reconstruct as rec
def load(name,file):
 s=importlib.util.spec_from_file_location(name,Path(__file__).with_name(file));m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
closed=load('closed','closed-provider-v5.py');restore=load('restore','restore-baseline-v5.py');l=rec.literal;need=l.req
def raw_literal(e):
 b64=e.get('LITERAL_MANIFEST_B64','');digest=e.get('APPROVED_MANIFEST_SHA256','')
 need(type(b64) is str and 0<len(b64)<=16000 and type(digest) is str and l.H64.fullmatch(digest),'invalid literal input')
 raw=base64.b64decode(b64,validate=True)
 need(base64.b64encode(raw).decode()==b64 and l.sha(raw)==digest,'noncanonical or changed literal')
 return raw,digest
def stage(e,phase,checkout,gh,cf,template,baseline,out,now):
 restore.runtime(e);need(e.get('GITHUB_SHA')==checkout and l.H40.fullmatch(checkout),'wrong checkout')
 raw,digest=raw_literal(e)
 main=gh('git/ref/heads/main')['object']['sha'];review=gh('git/ref/heads/'+closed.REF)['object']['sha'];need(review==checkout,'review branch changed')
 b=l.validate_shape(raw,digest,actual_review=review,actual_main=main,now=now,phase='verify')
 # Restore cannot revalidate the historic closed versions as current. The
 # lease must pin all fields and later ownership guard checks live Pages.
 if phase=='restore-deploy':
  result=restore.restore(raw,digest,e,json.loads(e['APPROVED_TIMED_RESTORE_LEASE']),main,review,baseline,out/'baseline',now)
 elif phase=='publish-deploy':
  need(b['start']<=now<=b['start']+150,'publisher package deadline')
  publish=json.loads(e['APPROVED_TIMED_PUBLISH_LEASE']);recovery=json.loads(e['APPROVED_TIMED_RESTORE_LEASE'])
  import importlib
  active=importlib.import_module('active-provider-v5')
  active.active_pins(b,publish,digest,recovery)
  need(publish.get('commit')==recovery.get('commit')==checkout and publish.get('actor')==recovery.get('actor')==e['GITHUB_ACTOR'],'wrong protected actor or commit')
  need(publish.get('publishNumber')==recovery.get('publishNumber')==int(e['GITHUB_RUN_NUMBER']) and publish.get('watchNumber')==recovery.get('watchNumber')==int(e['GITHUB_RUN_NUMBER'])-1,'wrong publish sequence')
  need(publish.get('watchRun')==recovery.get('watchRun') and publish.get('inspectionRun')==recovery.get('inspectionRun') and len({int(e['GITHUB_RUN_ID']),publish.get('watchRun'),publish.get('inspectionRun')})==3 and all(type(publish.get(k)) is int and publish[k]>0 for k in ('watchRun','inspectionRun')),'wrong independent runs')
  # Active service must never be compared to historic closed pins. The actual
  # provider gate is mandatory after byte reconstruction and final artifact pin.
  result=rec.reconstruct_verified_bytes(raw,template,baseline,out)
 elif phase=='restore-record':
  need(b['end']<=now<=b['end']+900,'restore recording deadline')
  need(not out.exists(),'output exists')
  result=restore.baseline_source(b,baseline,out/'baseline')
 elif phase in ('inspection','watch-package','watch-arm','watch-observer','publish-package','publish-preflight'):
  need(callable(cf),'closed provider evidence unavailable')
  actual=closed.closed_actual(gh,cf,checkout,b['closedPreview'])
  mode={'inspection':'prepare','watch-package':'watch','watch-arm':'watch','watch-observer':'watch','publish-package':'publish-package','publish-preflight':'preflight'}[phase]
  if phase=='publish-preflight':
   for key,m in [('APPROVED_TIMED_PUBLISH_LEASE','timed-v5-publish-only'),('APPROVED_TIMED_RESTORE_LEASE','timed-v5-restore-only')]:
    lease=json.loads(e[key])
    need(lease.get('mode')==m and lease.get('manifestSha256')==digest and lease.get('commit')==checkout and all(lease.get(k)==b[k] for k in l.FIELDS),'wrong protected literal lease')
  if phase=='watch-arm':result=restore.arm_package(raw,digest,e,actual,baseline,out/'baseline',now)
  else:result=rec.reconstruct(raw,digest,actual,template,baseline,out,now=now,phase=mode)
  if phase=='watch-observer':
   with (out/'closed-provider.json').open('xb') as f:f.write(l.canon(actual))
 else:raise ValueError('unknown stage')
 need(gh('git/ref/heads/main')['object']['sha']==main and gh('git/ref/heads/'+closed.REF)['object']['sha']==review,'repo changed while packaging')
 # Manifest is stored only in the freshly created runner directory.
 with (out/'batch.json').open('xb') as f:f.write(raw)
 return {**result,'manifestSha256':digest,'scope':b['scope'],'authorizesDeployment':False}

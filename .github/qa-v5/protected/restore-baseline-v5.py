"""Independent baseline-only restoration package verification.
No Cloudflare dependencies. No candidate archive, browser or observer dependencies.
This does not authorize deployment: the provider ownership guard must independently
verify the current exact owned terminal publisher and watcher before a Pages write.
"""
from pathlib import Path
import json,re,sys
sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
import reconstruct as rec
l=rec.literal; need=l.req
REPO='lanzaihua/lanzaihua.github.io'
REF='refs/heads/review/notebook-main-acceptance'
def positive(v):return type(v) is int and v>0
def runtime(e):
 need(e.get('GITHUB_REPOSITORY')==REPO and e.get('GITHUB_REPOSITORY_ID')=='1429997824' and e.get('GITHUB_REF')==REF and e.get('GITHUB_EVENT_NAME')=='workflow_dispatch' and e.get('GITHUB_RUN_ATTEMPT')=='1','wrong recovery runtime')
 need(re.fullmatch(r'[1-9][0-9]*',e.get('GITHUB_RUN_ID','')) and re.fullmatch(r'[1-9][0-9]*',e.get('GITHUB_RUN_NUMBER','')) and e.get('GITHUB_ACTOR') and e['GITHUB_ACTOR']==e.get('GITHUB_TRIGGERING_ACTOR'),'wrong recovery identity')
 return int(e['GITHUB_RUN_ID']),int(e['GITHUB_RUN_NUMBER'])
def baseline_source(b,archive,out):
 pinpath=rec.H/'static-pins.json'
 pbytes=pinpath.read_bytes();need(l.sha(pbytes)==rec.PINFILE,'pin file changed')
 pins=json.loads(pbytes);need(len(pins['baseline'])==15,'wrong rollback count')
 rec.extract(archive,pins['baseline'],out,'',b['pins']['baselineArchive'])
 old=rec.inventory(out)
 need(len(old)==15 and l.sha(l.canon(sorted(old.items())))==b['pins']['baselineManifest'] and not any(k.startswith('test/') for k in old),'wrong original bytes')
 return {'baselineFiles':15,'baselineManifest':b['pins']['baselineManifest'],'authorizesDeployment':False,'candidateReconstructionRequired':False,'requiresProviderOwnershipGate':True}
def restore(raw,digest,e,lease,actual_main,actual_review,archive,out,now):
 wid,num=runtime(e)
 need(actual_review==e.get('GITHUB_SHA'),'review moved')
 b=l.validate_shape(raw,digest,actual_review=actual_review,actual_main=actual_main,now=now,phase='restore')
 # All fields, including immutable former baseline receipt, must be bound by
 # the independently protected lease. No attempt to compare historical closed
 # Cloudflare metadata to the active service at cutoff, which may be offline.
 need(lease.get('mode')=='timed-v5-restore-only' and lease.get('manifestSha256')==digest and lease.get('commit')==actual_review and lease.get('watchRun')==wid and lease.get('watchNumber')==num and lease.get('publishNumber')==num+1 and lease.get('actor')==e['GITHUB_ACTOR'] and lease.get('baselineDeployment')==b['baselineReceipt']['id'] and all(lease.get(k)==b[k] for k in l.FIELDS),'wrong complete restore lease')
 need(positive(lease.get('inspectionRun')) and lease['inspectionRun']!=wid,'independent inspection absent')
 return {**baseline_source(b,archive,out),'manifestSha256':digest,'watchRun':wid}
def arm_package(raw,digest,e,actual,archive,out,now):
 runtime(e)
 need(actual['actual_review']==e.get('GITHUB_SHA'),'wrong review checkout')
 l.parse(raw,digest,**actual,now=now,phase='watch')
 return {**baseline_source(json.loads(raw),archive,out),'manifestSha256':digest}

"""Protected publish runner: no provider mutation; action only after all gates."""
import importlib,json,os,sys,time
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
p=importlib.import_module('publish-ownership-v5');w=importlib.import_module('watcher-v5');a=importlib.import_module('active-provider-v5');readers=importlib.import_module('runner-readers-v5');o=importlib.import_module('observer-v5')
gate=p.gate
def main():
 e=os.environ;raw=Path(e['VERIFIED_LITERAL_MANIFEST']).read_bytes();digest=e['APPROVED_MANIFEST_SHA256']
 b=gate.l.validate_shape(raw,digest,actual_review=e['GITHUB_SHA'],actual_main=gate.api('git/ref/heads/main')['object']['sha'],now=int(time.time()),phase='verify')
 if sys.argv[1:]==['verify-published']:
  gate.verify_live('publish',b,expected_root=gate.baseline_urls(Path(e['VERIFIED_BASELINE_DIR']),b));return
 gate.need(e['GITHUB_REPOSITORY']==gate.REPO and e.get('GITHUB_REPOSITORY_ID')=='1429997824' and e['GITHUB_REF']==gate.REF and e['GITHUB_RUN_ATTEMPT']=='1' and e['GITHUB_EVENT_NAME']=='workflow_dispatch','wrong runtime')
 lease=json.loads(e['APPROVED_TIMED_PUBLISH_LEASE']);restore=json.loads(e['APPROVED_TIMED_RESTORE_LEASE']);wid=lease['watchRun']
 a.active_pins(b,lease,digest,restore)
 def watch():return gate.api('actions/runs/'+str(wid)),gate.api('actions/runs/'+str(wid)+'/jobs?per_page=30')
 if sys.argv[1:]==['preflight-leases']:
  run,jobs=watch();fault=p.precheck_failure(e,run,jobs,lease,restore,b,int(time.time()));gate.need(fault is None,fault);return
 if sys.argv[1:]==['wait-observer-readonly']:
  p.wait_observer(e,b,lease,restore,gate.api);return
 gate.need(sys.argv[1:]==[],'unknown publisher mode')
 def check_watch():
  run,jobs=watch();fault=p.watch_failure(e,run,jobs,lease,restore,b,int(time.time()));gate.need(fault is None,fault)
 # Signed pre-open exact isolated metadata from an external operator, never
 # GitHub infrastructure credentials. The live 28 routes still recheck all
 # singleton markers and guard SQL in the exact active worker bundles.
 att=importlib.import_module('isolated-attestation-v5')
 import base64
 rr=base64.b64decode(e['NOTEBOOK_QA_SCOPED_RECEIPT_B64'],validate=True)
 att.verify(rr,e['NOTEBOOK_QA_SCOPED_RECEIPT_SIG'],e['NOTEBOOK_QA_OPERATOR_PUBLIC_KEY'],b,lease,restore,digest,int(time.time()))
 check_watch();owner=(int(e['GITHUB_RUN_ID']),e['GITHUB_SHA']);queue=importlib.import_module('active-pages-operations');own=gate.api('actions/runs/'+str(owner[0]));peer=gate.api('actions/runs/'+str(wid));queue.no_other_active_actions(gate.api,own,allowed_peer=peer);baseline=gate.deployments(*owner);w.verify_batch_baseline(b,baseline)
 roots=gate.baseline_urls(Path(e['VERIFIED_BASELINE_DIR']),b);gate.verify_root_files(roots)
 gate.need(all(gate.public(x)[0]==404 for x in ('/test/','/test/index.html')),'already open')
 # Verify exact protected preflight step from the authenticated own run, not
 # a caller-provided timestamp or a job name alone.
 cross=importlib.import_module('cross-run-v5')
 jobs=gate.api('actions/runs/'+str(owner[0])+'/jobs?per_page=30')
 j=cross.job(jobs,owner[0],'inspect-protected-lease-before-open','completed','success')
 step=cross.step(j,'Verify protected lease pins and independent watch before enabling isolated accounts','completed','success')
 completed=int(cross.ts(step['completed_at']))
 pr=base64.b64decode(e['NOTEBOOK_QA_TIMED_PREVIEW_RECEIPT_B64'],validate=True)
 preview=att.verify_preview(pr,e['NOTEBOOK_QA_TIMED_PREVIEW_RECEIPT_SIG'],e['NOTEBOOK_QA_OPERATOR_PUBLIC_KEY'],b,lease,restore,digest,int(time.time()),owner[0],completed)
 cf,_=readers.cloud_reader(e['NOTEBOOK_QA_READ_ONLY_TOKEN'])
 a.verify_active(cf,b,lease,digest,restore,time.time,preview)
 with ThreadPoolExecutor(max_workers=28) as pool:
  rows=list(pool.map(o.options,o.r.ROUTES))
 gate.need(len(rows)==28 and {tuple(x['route']) for x in rows}==set(o.r.ROUTES) and all(x['verified'] and x['status']==204 for x in rows),'route preflight failed')
 a.verify_active(cf,b,lease,digest,restore,time.time,preview)
 check_watch();queue.no_other_active_actions(gate.api,own,allowed_peer=peer);gate.need(gate.deployments(*owner)==baseline and gate.api('git/ref/heads/main')['object']['sha']==b['mainCommit'],'baseline changed')
 gate.need(b['start']<=int(time.time())<=b['start']+150,'publish time expired')
 with open(e['GITHUB_OUTPUT'],'a') as f:f.write('action=publish\n')
if __name__=='__main__':main()

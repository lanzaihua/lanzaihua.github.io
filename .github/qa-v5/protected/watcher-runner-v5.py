"""Independent Pages watcher runner. Reads exact staged manifest and provider only."""
import importlib,json,os,re,sys,time
from pathlib import Path
w=importlib.import_module('watcher-v5')
gate=w.gate
def main():
 e=os.environ
 raw=e['EXPECTED_PUBLISH_NUMBER'],e['CUTOFF'],e['GITHUB_RUN_NUMBER']
 gate.need(all(re.fullmatch('[1-9][0-9]{0,11}',x) for x in raw),'invalid watcher inputs')
 number,end,watch=map(int,raw)
 base=e['EXPECTED_BASELINE_DEPLOYMENT']
 gate.need(re.fullmatch('[1-9][0-9]{0,15}',base),'invalid baseline pin')
 baseline_id=int(base)
 gate.need(e['GITHUB_REPOSITORY']==gate.REPO and e.get('GITHUB_REPOSITORY_ID')=='1429997824' and e['GITHUB_REF']==gate.REF and e['GITHUB_EVENT_NAME']=='workflow_dispatch' and e['GITHUB_RUN_ATTEMPT']=='1' and e['GITHUB_ACTOR']==e['GITHUB_TRIGGERING_ACTOR'] and number==watch+1,'wrong watcher identity')
 branch=gate.REF.removeprefix('refs/heads/')
 actor=e['GITHUB_ACTOR']
 raw=Path(e['VERIFIED_LITERAL_MANIFEST']).read_bytes()
 b=gate.l.validate_shape(raw,e['APPROVED_MANIFEST_SHA256'],actual_review=e['GITHUB_SHA'],actual_main=gate.api('git/ref/heads/main')['object']['sha'],now=int(time.time()),phase='verify')
 arming=sys.argv[1:]==['arm']
 if arming:w.await_arming_slot(b,end)
 else:w.validate_window(b,int(time.time()),end,arming=False)
 receipt=Path(e['RUNNER_TEMP'])/'notebook-v5-watch.json'
 roots=gate.baseline_urls(Path(e['VERIFIED_BASELINE_DIR']),b)
 if arming:
  original=gate.deployments();w.validate_baseline(original,baseline_id);w.verify_batch_baseline(b,original)
  gate.need(gate.public('/')==(200,gate.HOME) and gate.public('/test/')[0]==404 and gate.public('/test/index.html')[0]==404 and gate.deployments()==original,'baseline not closed')
  gate.verify_root_files(roots);w.require_latest_baseline_receipt(baseline_id,original,batch=b)
  w.validate_window(b,int(time.time()),end,arming=True)
  with receipt.open('x') as f:json.dump(dict(deployment=original,batch=b['batch'],digest=gate.l.sha(raw),cutoff=end,sha=e['GITHUB_SHA']),f)
  print('Independent watcher armed; no write token in this job.',flush=True);return
 gate.need(sys.argv[1:]==[],'unknown watcher operation')
 saved=json.loads(receipt.read_text())
 gate.need((saved.get('batch'),saved.get('digest'),saved.get('cutoff'),saved.get('sha'))==(b['batch'],gate.l.sha(raw),end,e['GITHUB_SHA']),'watch receipt changed')
 original=saved['deployment'];w.validate_baseline(original,baseline_id);w.verify_batch_baseline(b,original)
 while time.time()<end:
  now=time.time()
  if b['start']+150<now<min(end,b['start']+270) and w.verify_early_closed_noop(b,original,e['GITHUB_SHA'],branch,number,actor,roots,now):
   print('Exact publisher skipped deployment; original files closed.');return
  time.sleep(min(8,max(0,end-time.time())))
 deadline=end+380;query=w.publisher_query(b,branch)
 while time.time()<deadline:
  pub=w.find_publisher(gate.api(query),e['GITHUB_SHA'],branch,number,actor)
  if pub or time.time()>=end+75:
   live=w.resolve_cancelled_overlay(gate.deployments(),pub,b);d=w.decision(live,original,pub)
   if d=='restore':
    with open(e['GITHUB_OUTPUT'],'a') as f:f.write('publish_run='+str(pub['id'])+'\n')
    return
   if d=='baseline':
    gate.verify_live('restore',b,expected_root=roots);gate.need(gate.deployments()==original,'baseline changed')
    print('No overlay remained active; independent root and alias verification passed.');return
  time.sleep(8)
 raise ValueError('could not establish safe terminal owner')
if __name__=='__main__':main()

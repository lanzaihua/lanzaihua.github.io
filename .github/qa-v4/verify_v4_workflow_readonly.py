"""CI executes only expired synthetic materialization and local guard checks."""
from pathlib import Path
import json,sys,tempfile,base64,re
here=Path(__file__).resolve().parent
work=here.parent/'workflows'
sys.path.insert(0,str(work))
from v4_literal import *
from v4_materialize import reconstruct
from v4_stage_literal_job import source_paths
from v4_restore_baseline import restore_baseline
from v4_observe_full_window import pinned_site_key,observe
from v4_isolated_route_contract import routes_for
def expect_failure(fn):
 try:fn()
 except ValueError:return
 raise AssertionError('unexpected acceptance')
def verify_postdeploy_token(text):
 # Every post-deploy readback invokes gh; only the job's native token is required.
 # Match the exact job and step, not an unrelated env or token declaration.
 for job,mode,step in (
  ('publish-timed-overlay','publish','Verify only test aliases were added'),
  ('restore-timed-overlay','restore','Verify restored public files'),
 ):
  lines=text.splitlines()
  starts=[i for i,l in enumerate(lines) if l=='  '+job+':']
  if len(starts)!=1:raise ValueError('missing or duplicate readback job: '+job)
  start=starts[0]+1
  end=next((i for i in range(start,len(lines)) if re.match(r'^  [A-Za-z0-9_-]+:',lines[i])),len(lines))
  joblines=lines[start:end]
  steps=[i for i,l in enumerate(joblines) if l=='      - name: '+step]
  if len(steps)!=1:raise ValueError('missing or duplicate readback step: '+step)
  start=steps[0]+1
  end=next((i for i in range(start,len(joblines)) if joblines[i].startswith('      - ')),len(joblines))
  lines=joblines[start:end]
  block='\n'.join(lines)
  if lines.count("        if: steps.gate.outputs.action == '"+mode+"'")!=1:
   raise ValueError('readback gate mismatch: '+job)
  env=[i for i,l in enumerate(lines) if l=='        env:']
  if len(env)!=1:raise ValueError('missing or duplicate readback env: '+job)
  start=env[0]+1
  end=next((i for i in range(start,len(lines)) if not lines[i].startswith('          ')),len(lines))
  if lines[start:end]!=['          GH_TOKEN: ${{ github.token }}']:
   raise ValueError('post-deploy readback requires only native GH_TOKEN: '+job)
  if block.count('v4_authorize_timed_pages_'+mode+'.py verify-'+('published' if mode=='publish' else 'restored'))!=1:
   raise ValueError('readback invocation mismatch: '+job)
 return True
assert verify_postdeploy_token((work/'pages.yml').read_text())
def verify_authenticated_watch_receipt(raw,b,text):
 from datetime import datetime,timezone
 from v4_watch_provider_receipt import create_receipt
 import hashlib
 digest=hashlib.sha256(raw).hexdigest();start=b['start'];now=start-600;sha=b['reviewCommit'];repo=1429997824;wf=393135586
 def at(n):return datetime.fromtimestamp(n,timezone.utc).isoformat()
 def identity(i,n,st,when):
  return dict(id=i,run_number=n,workflow_id=wf,event='workflow_dispatch',head_sha=sha,head_branch='review/notebook-main-acceptance',run_attempt=1,status=st,conclusion='success' if st=='completed' else None,created_at=at(when),repository={'id':repo},head_repository={'id':repo},actor={'login':'lanzaihua'},triggering_actor={'login':'lanzaihua'},url='private-extra-field',token='MUST NEVER EMIT')
 def step(n,st,fin):return dict(name=n,status='completed',conclusion='success',started_at=at(st),completed_at=at(fin))
 def fixture():
  i=identity(11,12,'completed',start-6000);w=identity(13,14,'in_progress',start-1500)
  ij=dict(id=111,run_id=11,name='inspect-dispatch-manifest-only',status='completed',conclusion='success',steps=[step('Verify literal manifest '+digest+' and exact current closed baseline',start-5000,start-4990)])
  wj=dict(id=131,run_id=13,name='rollback-watch',status='in_progress',conclusion=None,steps=[step(f"Arm exact timed overlay recovery for Pages {b['baselineReceipt']['id']} and cutoff {b['end']}",start-1199,start-1190),step('Verify same-run closed routes for literal '+digest,start-1180,start-1170),step('Seal armed literal manifest '+digest,start-1160,start-1150),dict(name='Wait for owned release to reach terminal state',status='in_progress',conclusion=None,started_at=at(start-1145))])
  env={'GITHUB_REPOSITORY':'lanzaihua/lanzaihua.github.io','GITHUB_REPOSITORY_ID':str(repo),'GITHUB_REF':'refs/heads/review/notebook-main-acceptance','GITHUB_EVENT_NAME':'workflow_dispatch','GITHUB_RUN_ATTEMPT':'1','GITHUB_SHA':sha,'GITHUB_ACTOR':'lanzaihua','GITHUB_TRIGGERING_ACTOR':'lanzaihua','GITHUB_RUN_ID':'13','GITHUB_RUN_NUMBER':'14','EXPECTED_PUBLISH_NUMBER':'15','EXPECTED_BASELINE_DEPLOYMENT':str(b['baselineReceipt']['id']),'CUTOFF':str(b['end']),'APPROVED_MANIFEST_SHA256':digest}
  data={'git/ref/heads/main':{'object':{'sha':b['mainCommit']}},'git/ref/heads/review/notebook-main-acceptance':{'object':{'sha':sha}},'actions/runs/11':i,'actions/runs/13':w,'actions/runs/12':identity(12,13,'completed',start-4000),'actions/runs/12/jobs?per_page=30':{'total_count':1,'jobs':[dict(id=121,run_id=12,name='observe-closed-account-routes',status='completed',conclusion='success',steps=[step('Observe the fixed closed public account routes without credentials',start-3990,start-3980)])]},'actions/runs/11/jobs?per_page=30':{'total_count':1,'jobs':[ij]},'actions/runs/13/jobs?per_page=30':{'total_count':2,'jobs':[wj,dict(id=132,run_id=13,name='record-watch-provider-identity',status='in_progress',conclusion=None,steps=[step('Reconstruct exact literal for read-only watcher identity',start-1400,start-1390)])]},f'actions/workflows/{wf}/runs?head_sha={sha}&event=workflow_dispatch&per_page=100':{'total_count':3,'workflow_runs':[w,identity(12,13,'completed',start-4000),i]}}
  return env,data,i,w,ij,wj
 e,d,i,w,ij,wj=fixture();out=create_receipt(e,raw,d.__getitem__,now)
 assert out['inspection']['id']==11 and out['watch']['id']==13 and out['receiptJobId']==132
 assert out['authorizesDeployment'] is False and out['provesMainlandAcceptance'] is False and 'MUST NEVER EMIT' not in json.dumps(out)
 cases=[('actor',lambda e,d,i,w,j,k:w['actor'].update(login='not-owner')),('triggering',lambda e,d,i,w,j,k:w['triggering_actor'].update(login='not-owner')),('attempt',lambda e,d,i,w,j,k:w.update(run_attempt=2)),('wrong workflow',lambda e,d,i,w,j,k:w.update(workflow_id=2)),('different repo',lambda e,d,i,w,j,k:w['head_repository'].update(id=7)),('wrong sha',lambda e,d,i,w,j,k:w.update(head_sha='0'*40)),('wrong branch',lambda e,d,i,w,j,k:w.update(head_branch='main')),('early',lambda e,d,i,w,j,k:w.update(created_at=at(start-1801))),('inspection failed',lambda e,d,i,w,j,k:i.update(conclusion='failure')),('inspection attempt',lambda e,d,i,w,j,k:i.update(run_attempt=2)),('missing inspect step',lambda e,d,i,w,j,k:j.update(steps=[])),('stale inspection',lambda e,d,i,w,j,k:j['steps'][0].update(completed_at=at(start-7201))),('closure failed',lambda e,d,i,w,j,k:k['steps'][1].update(conclusion='failure')),('seal missing',lambda e,d,i,w,j,k:k['steps'].pop(2)),('wrong watch job',lambda e,d,i,w,j,k:k.update(run_id=12)),('wrong actor env',lambda e,d,i,w,j,k:e.update(GITHUB_TRIGGERING_ACTOR='other')),('wrong next',lambda e,d,i,w,j,k:e.update(EXPECTED_PUBLISH_NUMBER='16')),('wrong baseline',lambda e,d,i,w,j,k:e.update(EXPECTED_BASELINE_DEPLOYMENT='1')),('wrong end',lambda e,d,i,w,j,k:e.update(CUTOFF='1')),('branch moved',lambda e,d,i,w,j,k:d['git/ref/heads/review/notebook-main-acceptance']['object'].update(sha='0'*40)),('unrelated predecessor',lambda e,d,i,w,j,k:d['actions/runs/12/jobs?per_page=30']['jobs'][0].update(name='inspect-watch-provider-context')),('failed predecessor',lambda e,d,i,w,j,k:d['actions/runs/12'].update(conclusion='failure')),('late predecessor',lambda e,d,i,w,j,k:d['actions/runs/12/jobs?per_page=30']['jobs'][0]['steps'][0].update(completed_at=at(start-1499))),('stale closed proof',lambda e,d,i,w,j,k:k['steps'][0].update(completed_at=at(start-1360)))]
 for name,change in cases:
  e,d,i,w,ij,wj=fixture();change(e,d,i,w,ij,wj)
  try:create_receipt(e,raw,d.__getitem__,now)
  except (ValueError,KeyError):pass
  else:raise AssertionError(name)
 for t in [start-1201,start-179]:
  e,d,*_=fixture()
  try:create_receipt(e,raw,d.__getitem__,t)
  except ValueError:pass
  else:raise AssertionError("bad time")
 block=text.split('  record-watch-provider-identity:\n',1)[1].split('  restore-timed-overlay:\n',1)[0]
 assert text.count('  record-watch-provider-identity:\n')==1 and block.count('GH_TOKEN: ${{ github.token }}')==2
 assert 'pages: write' not in block and 'id-token: write' not in block and 'environment:' not in block and 'secrets.' not in block
 assert 'v4_watch_provider_receipt.py' in block and 'actions: read' in block and 'contents: read' in block and 'deployments: read' in block
 assert "inputs.operation == 'restore-watch'" in block and 'github.run_attempt == 1' in block

from v4_watch_timed_pages_overlay import resolve_cancelled_overlay
def verify_recovery_ownership():
 # Synthetic provider records model the real failure class: a deploy step
 # succeeds and the subsequent named readback fails. No provider traffic.
 from copy import deepcopy
 active={**BASELINE,'pending':[]};rid=71;commit='c'*40
 pub={'id':rid,'head_sha':commit,'status':'completed','conclusion':'failure'}
 batch={'testIndexSha256':'a'*64}
 row={'id':9999,'sha':commit,'ref':'review/notebook-main-acceptance','environment':'github-pages'}
 status={'state':'failure','log_url':'https://github.com/lanzaihua/lanzaihua.github.io/actions/runs/71/job/72'}
 steps=[{'name':'Run actions/deploy-pages@pin','number':6,'status':'completed','conclusion':'success'},{'name':'Verify only test aliases were added','number':7,'status':'completed','conclusion':'failure'}]
 owned={'name':'publish-timed-overlay','run_id':rid,'status':'completed','conclusion':'failure','steps':steps}
 jobs={'total_count':1,'jobs':[owned]}
 def attempt(job_rows=jobs,publisher=pub,deployment=row,provider_status=status,alias=(200,'a'*64),changed=False):
  calls=0
  def read(path):
   nonlocal calls
   if path.startswith('deployments?'):
    calls+=1
    return [{**deployment,'id':deployment['id']+1} if changed and calls>2 else deployment]
   if path.startswith('deployments/'):return [provider_status]
   if path=='actions/runs/71/jobs?per_page=30':return job_rows
   raise AssertionError(path)
  return resolve_cancelled_overlay(active,publisher,batch,read=read,request=lambda _:alias)
 assert attempt()=={'id':9999,'sha':commit,'releaseRun':71,'pending':[]}
 for params in [{'alias':(404,'')},{'deployment':{**row,'sha':'b'*40}},{'changed':True},{'provider_status':{**status,'log_url':'https://github.com/lanzaihua/lanzaihua.github.io/actions/runs/73'}}]:
  expect_failure(lambda:attempt(**params))
 for step,conclusion in [(0,'failure'),(1,'success'),(1,'skipped')]:
  altered=deepcopy(jobs);altered['jobs'][0]['steps'][step]['conclusion']=conclusion
  expect_failure(lambda:attempt(job_rows=altered))
 cancelled=deepcopy(jobs);cancelled['jobs'][0]['conclusion']='cancelled'
 assert attempt(job_rows=cancelled,publisher={**pub,'conclusion':'cancelled'})['releaseRun']==rid
verify_recovery_ownership()

resource_pins=json.loads((here/'formal-template-pins.json').read_text())
resource_count=len(resource_pins['resources'])
b={'schemaVersion':4,'scope':SCOPE,'purpose':'isolated-v4-technical-preflight','batch':'a0b1c2d3','start':10000,'end':13900,'reviewCommit':'c'*40,'mainCommit':MAIN,'baselineReceipt':BASELINE,'mainOrigin':'https://lanzaihua.github.io','qaPath':'/test/','proxyOrigin':'https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev','accountNameDigests':expected_names('a0b1c2d3'),'shortlinkScopeApproved':False,'routes':ROUTES,'guardCounts':{'auth':27,'data':42},'resourceCount':resource_count,'pins':PINS,'closedVersion':'a9268e4d-900b-4c69-bbd4-7b15309da392','qualityCommit':'c'*40,**{k:'a'*64 for k in ARTIFACTS}}
b['wiringContract']=contract(b)
with tempfile.TemporaryDirectory() as td:
 p=Path(td);paths=source_paths(work);raw=canonical(b)
 first=reconstruct(raw,sha(raw),b['reviewCommit'],MAIN,BASELINE,paths,p/'proposal',False)
 b.update({k:first[k] for k in ARTIFACTS});raw=canonical(b);d=sha(raw)
 strict=reconstruct(raw,d,b['reviewCommit'],MAIN,BASELINE,paths,p/'strict',True);assert first==strict and strict['testFiles']==resource_count and strict['baseFiles']==15
 # Exercise the actual independent cross-run inventory guard on every native
 # materialization, not a mocked count or a frozen earlier 241-resource fixture.
 from v4_cross_run_manifest_proof import inventory,verify_reconstructed_inventory
 roots=inventory(p/'strict/baseline');overlay=inventory(p/'strict/candidate')
 assert verify_reconstructed_inventory(b,roots,overlay)
 assert len(overlay)==15+resource_count
 for count in (241,resource_count-1,resource_count+1):
  expect_failure(lambda:verify_reconstructed_inventory({**b,'resourceCount':count},roots,overlay))
 for damaged in ({k:v for k,v in overlay.items() if k!='test/index.html'},
                 {**overlay,'unapproved.txt':'a'*64},
                 {**overlay,'index.html':'b'*64},
                 {**overlay,'test/index.html':'c'*64}):
  expect_failure(lambda:verify_reconstructed_inventory(b,roots,damaged))
 html=(p/'strict/candidate/test/index.html').read_bytes();assert pinned_site_key(b,html)=='0x4AAAAAAGwugM_xU7bd0dLP'
 # Every locale shard must resolve to the exact relocated archive path;
 # a relative data/ path under /test/ does not exist in the overlay.
 from urllib.parse import urljoin,urlparse
 base='/test/assets-'+sha(b['batch'].encode())[:12]+'/data/'
 root=p/'strict/candidate'
 app='https://lanzaihua.github.io/test/'
 assert ("new URL('"+base+"bank-locales/'+meta.file,location.href)").encode() in html
 assert b"new URL('data/bank-locales/'+meta.file,location.href)" not in html
 for subject in ('gaodai','shufen','jieji','xijing'):
  for lang in ('zh-TW','en','fr','de','ja','ko','es','ru','pt'):
   uri=urljoin(app,base+'bank-locales/'+subject+'-'+lang+'.json')
   assert (root/urlparse(uri).path.lstrip('/')).is_file(),uri
 for suffix in ('','-zh-TW','-en','-fr','-de','-ja','-ko','-es','-ru','-pt'):
  guide='guide'+suffix+'.html'
  doc=(root/'test'/guide).read_bytes()
  assert b'href="./"' in doc and b'href="./index.html"' not in doc
  assert urljoin(app+guide,'./')==app
 for name in ('legal/privacy.html','legal/terms.html','404.html'):
  assert b'href="/test/favicon.svg"' in (root/'test'/name).read_bytes()
 assert b'href="/test/"' in (root/'test/404.html').read_bytes()
 assert len(routes_for(b))==23
 # New watcher closure is bound to the same literal and uses no credentials.
 from check_closed_account_routes import bound_watch
 from v4_cross_run_manifest_proof import verify_watch_closed_step
 from datetime import datetime,timezone
 now=b['start']-1190
 watchenv={'GITHUB_REPOSITORY':'lanzaihua/lanzaihua.github.io','GITHUB_REPOSITORY_ID':'1429997824','GITHUB_REF':'refs/heads/review/notebook-main-acceptance','GITHUB_EVENT_NAME':'workflow_dispatch','GITHUB_RUN_ATTEMPT':'1','GITHUB_SHA':b['reviewCommit'],'GITHUB_RUN_ID':'7','NOTEBOOK_CLOSED_ROUTE_PHASE':'watch-after-arm','LITERAL_MANIFEST_B64':base64.b64encode(raw).decode(),'APPROVED_MANIFEST_SHA256':d}
 assert bound_watch(watchenv,raw,now)==d
 for key in watchenv:expect_failure(lambda:bound_watch({**watchenv,key:'wrong'},raw,now))
 for key in ('GH_TOKEN','GITHUB_TOKEN','APPROVED_TIMED_PUBLISH_LEASE','APPROVED_TIMED_RESTORE_LEASE'):expect_failure(lambda:bound_watch({**watchenv,key:'forbidden'},raw,now))
 expect_failure(lambda:bound_watch(watchenv,raw+b'\n',now))
 expect_failure(lambda:bound_watch(watchenv,raw,b['start']-1201))
 expect_failure(lambda:bound_watch(watchenv,raw,b['start']-179))
 fmt=lambda t:datetime.fromtimestamp(t,timezone.utc).isoformat()
 arm={'completed_at':fmt(now)}
 probe={'name':'Verify same-run closed routes for literal '+d,'status':'completed','conclusion':'success','started_at':fmt(now+1),'completed_at':fmt(now+2)}
 seal={'completed_at':fmt(now+3)};wait={'started_at':fmt(now+4)}
 verify_watch_closed_step({'steps':[probe]},arm,seal,wait,d,b,now-30,now+5)
 expect_failure(lambda:verify_watch_closed_step({'steps':[]},arm,seal,wait,d,b,now-30,now+5))
 expect_failure(lambda:verify_watch_closed_step({'steps':[{**probe,'conclusion':'failure'}]},arm,seal,wait,d,b,now-30,now+5))
 expect_failure(lambda:verify_watch_closed_step({'steps':[{**probe,'completed_at':fmt(now+181)}]},arm,seal,wait,d,b,now-30,now+200))
 watch_text=(work/'pages.yml').read_text().split('  rollback-watch:',1)[1].split('  restore-timed-overlay:',1)[0]
 assert watch_text.count('python3 .github/workflows/check_closed_account_routes.py --watch-bound')==1
 assert watch_text.index('Arm exact timed overlay recovery')<watch_text.index('Verify same-run closed routes for literal')<watch_text.index('Seal armed literal manifest')
 calls=[]
 r=observe(b,html,examine=lambda q:{'path':q[0],'method':q[1],'verified':True,'status':204},proof=lambda *a,**k:calls.append(1) or True,now=lambda:b['start'],sleep=lambda x:None)
 assert r['verified'] and calls==[1] and r['aiRelayOptionsOnly']

 # A fast closed response must not exhaust retries at ~40 seconds.
 # This reproduces batch 36f59669, then opens at +64s; only OPTIONS
 # is repeated and the one POST may be made only after exact 23/23.
 def model_observer(open_at=None, poison=False, proof_result=True):
  tick=[b['start']]; calls=[]
  def clock():return tick[0]
  def sleep(n):tick[0]+=n
  def examine(q):
   status=503 if poison else (204 if open_at is not None and tick[0]>=b['start']+open_at else 404)
   return {'path':q[0],'method':q[1],'verified':status==204,'status':status}
  def proof(*a,**k):calls.append(clock());return proof_result
  out=observe(b,html,examine=examine,proof=proof,now=clock,sleep=sleep)
  assert tick[0]<=b['start']+115 and len(calls)<=1
  return out,calls
 late,calls=model_observer(64)
 assert late['verified'] and len(late['rounds'])==9 and calls==[b['start']+64]
 never,calls=model_observer()
 assert not never['verified'] and not never['signupProofPostAttempted'] and calls==[] and len(never['rounds'])>5
 too_late,calls=model_observer(112)
 assert not too_late['verified'] and calls==[]
 poison,calls=model_observer(poison=True)
 assert not poison['verified'] and len(poison['rounds'])==1 and calls==[]
 rejected,calls=model_observer(64,proof_result=False)
 assert not rejected['verified'] and rejected['signupProofPostAttempted'] and len(calls)==1
 env={'GITHUB_REPOSITORY':'lanzaihua/lanzaihua.github.io','GITHUB_REPOSITORY_ID':'1429997824','GITHUB_REF':'refs/heads/review/notebook-main-acceptance','GITHUB_EVENT_NAME':'workflow_dispatch','GITHUB_RUN_ATTEMPT':'1','GITHUB_SHA':'c'*40,'GITHUB_RUN_ID':'7','GITHUB_RUN_NUMBER':'9','GITHUB_ACTOR':'owner','GITHUB_TRIGGERING_ACTOR':'owner'}
 lease={'mode':'timed-v4-restore-only','manifestSha256':d,'commit':'c'*40,'watchRun':7,'watchNumber':9,'publishNumber':10,'actor':'owner','baselineDeployment':BASELINE['id']}
 result=restore_baseline(raw,d,env,lease,MAIN,BASELINE,paths['baseline'],p/'restore',13900)
 assert result['originalFiles']==15 and not result['candidateReconstructionRequired'] and not result['authorizesDeployment']
 expect_failure(lambda:parse(raw,'0'*64,b['reviewCommit'],MAIN,BASELINE))
 # A successful restoring publication is a new provider receipt, even when all
 # 15 restored files are byte-identical. Reject stale and field-spliced receipts.
 prior={'id':8783013581,'sha':'231555d48f3edc14083a3bf9d01a1cb142171403','releaseRun':51252862053}
 for stale_baseline in (prior, {**BASELINE,'id':prior['id']}, {**BASELINE,'sha':prior['sha']}, {**BASELINE,'releaseRun':prior['releaseRun']}):
  expect_failure(lambda:parse(raw,d,b['reviewCommit'],MAIN,stale_baseline))
  stale={**b,'baselineReceipt':stale_baseline};stale['wiringContract']=contract(stale);oldraw=canonical(stale)
  expect_failure(lambda:parse(oldraw,sha(oldraw),b['reviewCommit'],MAIN,BASELINE))
  expect_failure(lambda:parse(oldraw,sha(oldraw),b['reviewCommit'],MAIN,stale_baseline))
 # The historical v98 has different D1 bindings; do not silently roll back to it.
 for incorrect in ('d0e99635-b9fe-45ae-b6a1-b4ccbc65cc13','00000000-0000-0000-0000-000000000000'):
  stale={**b,'closedVersion':incorrect};stale['wiringContract']=contract(stale);bad=canonical(stale);expect_failure(lambda:parse(bad,sha(bad),b['reviewCommit'],MAIN,BASELINE))
 for wrong_count in (241,resource_count-1,resource_count+1):
  wrong=canonical({**b,'resourceCount':wrong_count});expect_failure(lambda:parse(wrong,sha(wrong),b['reviewCommit'],MAIN,BASELINE))
 expect_failure(lambda:restore_baseline(raw,d,env,{**lease,'watchRun':8},MAIN,BASELINE,paths['baseline'],p/'bad',13900))
 verify_authenticated_watch_receipt(raw,b,(work/'pages.yml').read_text())
 text=(work/'pages.yml').read_text();assert 'workflow_dispatch:' in text and 'options: [template-only,' in text and 'default: template-only' in text
 assert text.count('pages: write')==2 and text.count('id-token: write')==2 and text.count('if: steps.gate.outputs.action ==')>=4
 for name in ['v4_stage_literal_job.py','v4_watch_timed_pages_overlay.py','v4_provider_cross_run_gate.py','v4_authorize_timed_pages_publish.py','v4_authorize_timed_pages_restore.py','v4_observe_full_window.py','v4_inspect_dispatch_manifest.py']:
  assert name in text and (work/name).is_file()
 for old in ['v3_stage_literal_job.py','v3_observe_full_window.py','v3_provider_cross_run_gate.py','v3_authorize_timed_pages_publish.py']:assert old not in text
 print(json.dumps({'scope':SCOPE,'closedOnly':True,'testFiles':resource_count,'originalFiles':15,'routeCount':23,'guards':69,'independentRestore':True,'authorizesDeployment':False},sort_keys=True))

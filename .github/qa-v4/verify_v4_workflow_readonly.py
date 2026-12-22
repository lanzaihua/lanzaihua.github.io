"""CI executes only expired synthetic materialization and local guard checks."""
from pathlib import Path
import json,sys,tempfile,base64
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
b={'schemaVersion':4,'scope':SCOPE,'purpose':'isolated-v4-technical-preflight','batch':'a0b1c2d3','start':10000,'end':13900,'reviewCommit':'c'*40,'mainCommit':MAIN,'baselineReceipt':BASELINE,'mainOrigin':'https://lanzaihua.github.io','qaPath':'/test/','proxyOrigin':'https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev','accountNameDigests':expected_names('a0b1c2d3'),'shortlinkScopeApproved':False,'routes':ROUTES,'guardCounts':{'auth':27,'data':42},'resourceCount':241,'pins':PINS,'closedVersion':'f632b794-91c2-4581-8906-9fd98ad5f7f4','qualityCommit':'4c168f9a5ec3512d4dc8049959b28f09710498bc',**{k:'a'*64 for k in ARTIFACTS}}
b['wiringContract']=contract(b)
with tempfile.TemporaryDirectory() as td:
 p=Path(td);paths=source_paths(work);raw=canonical(b)
 first=reconstruct(raw,sha(raw),b['reviewCommit'],MAIN,BASELINE,paths,p/'proposal',False)
 b.update({k:first[k] for k in ARTIFACTS});raw=canonical(b);d=sha(raw)
 strict=reconstruct(raw,d,b['reviewCommit'],MAIN,BASELINE,paths,p/'strict',True);assert first==strict
 html=(p/'strict/candidate/test/index.html').read_bytes();assert pinned_site_key(b,html)=='0x4AAAAAAGwugM_xU7bd0dLP'
 assert len(routes_for(b))==23
 calls=[]
 r=observe(b,html,examine=lambda q:{'path':q[0],'method':q[1],'verified':True,'status':204},proof=lambda *a,**k:calls.append(1) or True,now=lambda:b['start'],sleep=lambda x:None)
 assert r['verified'] and calls==[1] and r['aiRelayOptionsOnly']
 env={'GITHUB_REPOSITORY':'lanzaihua/lanzaihua.github.io','GITHUB_REPOSITORY_ID':'1429997824','GITHUB_REF':'refs/heads/review/notebook-main-acceptance','GITHUB_EVENT_NAME':'workflow_dispatch','GITHUB_RUN_ATTEMPT':'1','GITHUB_SHA':'c'*40,'GITHUB_RUN_ID':'7','GITHUB_RUN_NUMBER':'9','GITHUB_ACTOR':'owner','GITHUB_TRIGGERING_ACTOR':'owner'}
 lease={'mode':'timed-v4-restore-only','manifestSha256':d,'commit':'c'*40,'watchRun':7,'watchNumber':9,'publishNumber':10,'actor':'owner','baselineDeployment':BASELINE['id']}
 result=restore_baseline(raw,d,env,lease,MAIN,BASELINE,paths['baseline'],p/'restore',13900)
 assert result['originalFiles']==15 and not result['candidateReconstructionRequired'] and not result['authorizesDeployment']
 expect_failure(lambda:parse(raw,'0'*64,b['reviewCommit'],MAIN,BASELINE))
 expect_failure(lambda:restore_baseline(raw,d,env,{**lease,'watchRun':8},MAIN,BASELINE,paths['baseline'],p/'bad',13900))
 text=(work/'pages.yml').read_text();assert 'workflow_dispatch:' in text and 'options: [template-only,' in text and 'default: template-only' in text
 assert text.count('pages: write')==2 and text.count('id-token: write')==2 and text.count('if: steps.gate.outputs.action ==')>=4
 for name in ['v4_stage_literal_job.py','v4_watch_timed_pages_overlay.py','v4_provider_cross_run_gate.py','v4_authorize_timed_pages_publish.py','v4_authorize_timed_pages_restore.py','v4_observe_full_window.py','v4_inspect_dispatch_manifest.py']:
  assert name in text and (work/name).is_file()
 for old in ['v3_stage_literal_job.py','v3_observe_full_window.py','v3_provider_cross_run_gate.py','v3_authorize_timed_pages_publish.py']:assert old not in text
 print(json.dumps({'scope':SCOPE,'closedOnly':True,'testFiles':241,'originalFiles':15,'routeCount':23,'guards':69,'independentRestore':True,'authorizesDeployment':False},sort_keys=True))

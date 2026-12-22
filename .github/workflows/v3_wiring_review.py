"""Local-only byte materializer. Does NOT authorize or invoke publication.
A future protected runner must separately verify provider state, exact private
resources, the user's specific window approval and independent rollback lease.
"""
import json,re,hashlib
from pathlib import Path
from copy import deepcopy
SCOPE='account-share-trash-ledger-v3'
MAIN='https://lanzaihua.github.io'
EDGE='https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev'
WORKER='four-subject-notebook-human-check'
ZERO='0'*64
DEF=b'export default createTimedProxy();'
HEX64=re.compile(r'[a-f0-9]{64}')
HEX40=re.compile(r'[a-f0-9]{40}')
def need(ok,message):
 if not ok:raise ValueError(message)
def packed(v):return json.dumps(v,ensure_ascii=False,separators=(',',':'),sort_keys=True).encode()
def sha(x):return hashlib.sha256(x).hexdigest()
def exact(s,old,new):
 need(s.count(old)==1,'ambiguous substitution')
 return s.replace(old,new,1)
def contract(batch,receipt,*,now,expected_main,expected_review,expected_baseline,expected_bindings):
 need(receipt.get('scope')==SCOPE and receipt.get('authorizesDeployment') is False and receipt.get('closedClocks') is True and receipt.get('closedWiring')==ZERO,'not closed candidate receipt')
 need(isinstance(batch,dict) and set(batch)=={'scope','purpose','batch','start','end','mainCommit','reviewCommit','baselineReceipt','bindings','accountNameDigests'},'unexpected manifest fields')
 need(batch['scope']==SCOPE and batch['purpose']=='synthetic-technical-only' and re.fullmatch(r'[a-f0-9]{8}',batch['batch']),'wrong scope')
 need(type(batch['start']) is int and type(batch['end']) is int and type(now) is int and 300<=batch['start']-now<=7200 and batch['end']-batch['start']==3900,'stale or invalid window')
 need(batch['mainCommit']==expected_main==receipt['mainCommit'] and HEX40.fullmatch(expected_main) and batch['reviewCommit']==expected_review and HEX40.fullmatch(expected_review),'wrong repository versions')
 need(isinstance(expected_baseline,dict) and expected_baseline==batch['baselineReceipt'] and set(expected_baseline)=={'id','releaseRun','sha'} and all(type(expected_baseline[k]) is int and expected_baseline[k]>0 for k in ('id','releaseRun')) and HEX40.fullmatch(expected_baseline['sha']),'wrong independently verified baseline')
 need(batch['bindings']==expected_bindings and isinstance(expected_bindings,dict) and set(expected_bindings)=={'QA_AUTH','QA_NOTEBOOK'} and expected_bindings['QA_AUTH']!=expected_bindings['QA_NOTEBOOK'] and all(re.fullmatch(r'[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}',v) for v in expected_bindings.values()),'wrong isolated resources')
 names=sorted(sha(('qa-smoke-'+batch['batch']+'-'+x).encode()) for x in ('a','b'))
 need(sorted(batch['accountNameDigests'])==names,'wrong fresh synthetic accounts')
 fields=['frontSourceSha256','indexSha256','candidateArchiveSha256','baselineArchiveSha256','closedWorkerSha256','closedWorkerBundleSha256','ledgerHelperSha256','closedProxySha256']
 need(all(isinstance(receipt[k],str) and HEX64.fullmatch(receipt[k]) for k in fields),'missing pins')
 need(len(receipt['routes'])==len(set(receipt['routes']))==16 and 'POST /v1/notebook/share-history/check' in receipt['routes'],'incomplete route inventory')
 return sha(packed({'batch':batch,'pins':{k:receipt[k] for k in fields},'routes':receipt['routes'],'main':MAIN+'/test/','edge':EDGE,'worker':WORKER}))
def materialize_review(front,worker,proxy,ledger,receipt,batch,*,now,expected_main,expected_review,expected_baseline,expected_bindings):
 # This function only creates bytes in memory. It never writes or contacts any service.
 digest=contract(batch,receipt,now=now,expected_main=expected_main,expected_review=expected_review,expected_baseline=expected_baseline,expected_bindings=expected_bindings)
 for value,key in ((front,'indexSha256'),(worker,'closedWorkerSha256'),(proxy,'closedProxySha256'),(ledger,'ledgerHelperSha256')):need(sha(value)==receipt[key],key+' mismatch')
 start,end=batch['start']*1000,batch['end']*1000
 m=list(re.finditer(rb'__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter\((\{[^\n]+\})\);',front));need(len(m)==1,'missing config')
 cfg=json.loads(m[0][1]);need(cfg['qaFullScope']==SCOPE and cfg['qaWindow']=={'startMs':0,'endMs':0} and cfg['qaWiringDigest']==ZERO and cfg['shareHistoryLedgerEnabled'] is True,'front not closed')
 new_cfg=deepcopy(cfg);new_cfg['qaWindow']={'startMs':start,'endMs':end};new_cfg['qaWiringDigest']=digest
 new_raw=json.dumps(new_cfg,ensure_ascii=False,separators=(',',':')).encode()
 front_open=exact(front,m[0][1],new_raw);front_open=exact(front_open,b'Date.now()>=0&&Date.now()<0;',f'Date.now()>={start}&&Date.now()<{end};'.encode())
 term=b'var _l=zo({scope:"account-share-trash-ledger-v3",start:0,end:0,digest:"'+ZERO.encode()+b'",trashEnabled:!0,shareLedgerEnabled:!0,accountNameDigests:[]});'
 new_term=('var _l=zo({scope:'+json.dumps(SCOPE)+',start:'+str(start)+',end:'+str(end)+',digest:'+json.dumps(digest)+',trashEnabled:!0,shareLedgerEnabled:!0,accountNameDigests:'+json.dumps(sorted(batch['accountNameDigests']),separators=(',',':'))+'});').encode()
 worker_open=exact(worker,term,new_term)
 proxy_term=('export default createTimedProxy({startMs:'+str(start)+',endMs:'+str(end)+',contract:'+json.dumps(digest)+',scope:'+json.dumps(SCOPE)+'});').encode()
 proxy_open=exact(proxy,DEF,proxy_term)
 need(exact(exact(front_open,new_raw,m[0][1]),f'Date.now()>={start}&&Date.now()<{end};'.encode(),b'Date.now()>=0&&Date.now()<0;')==front and exact(worker_open,new_term,term)==worker and exact(proxy_open,proxy_term,DEF)==proxy,'non-window bytes changed')
 return {'wiringDigest':digest,'front':front_open,'worker':worker_open,'proxy':proxy_open,'authorizesDeployment':False}

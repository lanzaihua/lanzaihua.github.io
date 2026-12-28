"""Read-only provider evidence from the authenticated independent watcher.

This prints only validated, bounded, non-secret identity fields. The protected
publisher must still independently perform all existing live GET/lease gates.
No write token, credentials, leases, or deployment information is emitted.
"""
import hashlib,json,os,re,time,importlib
c=importlib.import_module('cross-run-v5');l=c.literal;canonical=l.canon
from pathlib import Path
ident,job,step,ts,need,REPO_ID,WORKFLOW,BRANCH,verify_watch_closed_step=(getattr(c,k) for k in ('ident','job','step','ts','need','REPO_ID','WORKFLOW','BRANCH','verify_watch_closed_step'))
from v4_preparation_timing import preflight_time

def safe_identity(r):
    return {**{k:r[k] for k in ('id','run_number','workflow_id','event','head_sha','head_branch','run_attempt','status','conclusion','created_at')},
            'repository':{'id':r['repository']['id']},'head_repository':{'id':r['head_repository']['id']},
            'actor':{'login':r['actor']['login']},'triggering_actor':{'login':r['triggering_actor']['login']}}

def create_receipt(env,raw,read,now):
    digest=hashlib.sha256(raw).hexdigest()
    sha=env.get('GITHUB_SHA');actor=env.get('GITHUB_ACTOR');rid=env.get('GITHUB_RUN_ID');num=env.get('GITHUB_RUN_NUMBER')
    need(env.get('GITHUB_REPOSITORY')=='lanzaihua/lanzaihua.github.io' and env.get('GITHUB_REPOSITORY_ID')==str(REPO_ID) and
         env.get('GITHUB_REF')=='refs/heads/'+BRANCH and env.get('GITHUB_EVENT_NAME')=='workflow_dispatch' and
         env.get('GITHUB_RUN_ATTEMPT')=='1' and actor=='lanzaihua' and env.get('GITHUB_TRIGGERING_ACTOR')==actor and
         isinstance(rid,str) and re.fullmatch('[1-9][0-9]*',rid) and isinstance(num,str) and re.fullmatch('[1-9][0-9]*',num),
         'unexpected watcher runtime')
    b=l.validate_shape(raw,env.get('APPROVED_MANIFEST_SHA256',''),actual_review=sha,actual_main=read('git/ref/heads/main')['object']['sha'],now=now,phase='watch')
    need(preflight_time(b,now),'outside bounded preparation')
    rid,num=int(rid),int(num)
    need(num>2 and env.get('EXPECTED_PUBLISH_NUMBER')==str(num+1) and env.get('EXPECTED_BASELINE_DEPLOYMENT')==str(b['baselineReceipt']['id']) and env.get('CUTOFF')==str(b['end']),'wrong watch input pins')
    w=read('actions/runs/'+str(rid));ident(w,rid,num,sha,actor,'in_progress')
    need(w.get('conclusion') is None and b['start']-1800<=ts(w['created_at'])<=now,'watch arrival mismatch')
    rows=read('actions/workflows/'+str(WORKFLOW)+'/runs?head_sha='+sha+'&event=workflow_dispatch&per_page=100')
    items=rows.get('workflow_runs')
    need(isinstance(items,list) and type(rows.get('total_count')) is int and len(items)==rows['total_count'] and len(items)<=100,'incomplete provider run inventory')
    approved=[]
    for x in items:
        if x.get('run_number')!=num-2:continue
        i=x.get('id');need(type(i) is int and i>0 and i!=rid,'bad inspection ID')
        d=read('actions/runs/'+str(i));ident(d,i,num-2,sha,actor,'completed')
        need(d.get('conclusion')=='success','inspection failed')
        j=job(read('actions/runs/'+str(i)+'/jobs?per_page=30'),i,'inspect-dispatch-manifest-only','completed','success')
        s=step(j,'Verify literal manifest '+digest+' and exact current closed baseline','completed','success')
        completed=ts(s['completed_at']);need(b['start']-7200<=completed<=ts(w['created_at'])<=now,'inspection chronology')
        approved.append((d,completed))
    need(len(approved)==1,'missing or ambiguous exact inspection')
    d,completed=approved[0]
    # Do not mistake an unrelated dispatch between inspection and watch for
    # the explicitly required all-routes-closed predecessor.
    preceding=[x for x in items if x.get('run_number')==num-1]
    need(len(preceding)==1,'missing or ambiguous closed-route predecessor')
    cid=preceding[0].get('id')
    need(type(cid) is int and cid>0 and cid not in (rid,d['id']),'invalid closed-route run')
    cr=read('actions/runs/'+str(cid));ident(cr,cid,num-1,sha,actor,'completed')
    need(cr.get('conclusion')=='success','closed-route predecessor failed')
    cj=job(read('actions/runs/'+str(cid)+'/jobs?per_page=30'),cid,'observe-closed-account-routes','completed','success')
    cs=step(cj,'Observe the fixed closed public account routes without credentials','completed','success')
    need(completed<=ts(cr['created_at'])<=ts(cs['started_at'])<=ts(cs['completed_at'])<=ts(w['created_at']),'closed-route predecessor chronology')
    live_jobs=read('actions/runs/'+str(rid)+'/jobs?per_page=30')
    wj=job(live_jobs,rid,'rollback-watch','in_progress',None)
    recorder=job(live_jobs,rid,'record-watch-provider-identity','in_progress',None)
    step(recorder,'Reconstruct exact literal for read-only watcher identity','completed','success')
    need(recorder['id']!=wj['id'],'recorder cannot be watcher')
    arm=step(wj,f"Arm exact timed overlay recovery for Pages {b['baselineReceipt']['id']} and cutoff {b['end']}",'completed','success')
    close=step(wj,'Verify same-run closed routes for literal '+digest,'completed','success')
    seal=step(wj,'Seal armed literal manifest '+digest,'completed','success')
    wait=step(wj,'Wait for owned release to reach terminal state','in_progress',None)
    armed=ts(arm['completed_at']); closed=ts(close['completed_at']); sealed=ts(seal['completed_at']); waiting=ts(wait['started_at'])
    verify_watch_closed_step(wj,arm,seal,wait,digest,batch=b,inspected=ts(cs['completed_at']),now=now)
    need(b['start']-1200<=armed<=closed,'watch action chronology')
    need(read('git/ref/heads/'+BRANCH)['object']['sha']==sha and read('git/ref/heads/main')['object']['sha']==b['mainCommit'],'branch changed')
    return {'schema':1,'purpose':'read-only-watch-identity','manifestSha256':digest,'batch':b['batch'],'inspection':safe_identity(d),'watch':safe_identity(w),
            'observedAt':now,'watchJobId':wj['id'],'receiptJobId':recorder['id'],'watchArmSealVerified':True,'authorizesDeployment':False,'provesMainlandAcceptance':False}

if __name__=='__main__':
    gate=importlib.import_module('pages-provider-v5')
    raw=Path(os.environ['VERIFIED_LITERAL_MANIFEST']).read_bytes()
    b=json.loads(raw)
    # This is a distinct read-only job in the same run, not the long watch job.
    # Poll only the authenticated same-run job readiness before the immutable cutoff.
    rid=os.environ['GITHUB_RUN_ID'];deadline=b['start']-300
    while True:
        now=int(time.time())
        if now>deadline:raise SystemExit('watch receipt deadline')
        rows=gate.api('actions/runs/'+rid+'/jobs?per_page=30')
        watch=[j for j in rows.get('jobs',[]) if j.get('name')=='rollback-watch']
        if len(watch)==1 and watch[0].get('status')=='completed':raise SystemExit('watch terminated')
        if len(watch)==1 and any(x.get('name')=='Wait for owned release to reach terminal state' and x.get('status')=='in_progress' for x in watch[0].get('steps',[])):break
        time.sleep(min(5,max(1,deadline-now)))
    receipt=create_receipt(os.environ,raw,gate.api,int(time.time()))
    if int(time.time())>deadline:raise SystemExit('provider proof late')
    print('NOTEBOOK_WATCH_PROVIDER_RECEIPT '+canonical(receipt).decode(),flush=True)


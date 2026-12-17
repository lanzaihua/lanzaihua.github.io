"""Safety-only restore for the exact cancelled topical deployment; never opens a QA path."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import importlib,json,os,re,sys,time

gate=importlib.import_module('authorize-pages-operation')
archive=importlib.import_module('prepare-closed-baseline-reassert')
active=importlib.import_module('active-pages-operations')
observe=importlib.import_module('authorize-timed-pages-restore')
BATCH='6eb3e5da'
HEAD='414013592e6d6b5feaa6cfe41dceba6a328cc833'
PUBLISHER=50114696060
PUBLISH_DEPLOYMENT=8640204867
WATCHER=50113483480
INDEX='0eb449fda80ed5d64e6887cfec950116e29286b7de9dc078d62361b7cfcbbe65'
END=1797529500
WORKFLOW=393135586
BRANCH=gate.REF.removeprefix('refs/heads/')

def verify_context(env,lease,now):
    run=int(env['GITHUB_RUN_ID'])
    sha=env['GITHUB_SHA']
    gate.need(END<=now<END+900 and env.get('GITHUB_REPOSITORY')==gate.REPO and env.get('GITHUB_REF')==gate.REF and
       env.get('GITHUB_EVENT_NAME')=='workflow_dispatch' and env.get('GITHUB_RUN_ATTEMPT')=='1' and
       env.get('GITHUB_ACTOR')==env.get('GITHUB_TRIGGERING_ACTOR')=='lanzaihua' and re.fullmatch('[0-9a-f]{40}',sha) and sha!=HEAD,
       'not the approved branch, actor, time, and first attempt')
    gate.need(lease=={'action':'restore-owned-cancelled-overlay-only','batch':BATCH,'restoreRun':run,'restoreHead':sha,
                    'publisher':PUBLISHER,'watcher':WATCHER,'publisherHead':HEAD,'originalManifest':archive.TREE,'end':END},
       'wrong exact restore-only lease')
    return {'id':run,'head_sha':sha,'workflow_id':WORKFLOW}

def owned(receipts,api,own):
    gate.need(receipts and len(receipts)<=15,'missing recent deployment receipts')
    for dep in receipts:
        states=api('deployments/'+str(dep['id'])+'/statuses?per_page=1')
        gate.need(isinstance(states,list) and len(states)==1,'unrecognized deployment statuses')
        last=states[0]
        link=gate.deployment_status_run(last)
        if link==own['id'] and dep.get('sha')==own['head_sha'] and dep.get('ref') in (BRANCH,gate.REF) and last.get('state') in ('queued','pending','in_progress'):
            continue
        gate.need(dep.get('id')==PUBLISH_DEPLOYMENT and link==PUBLISHER and dep.get('sha')==HEAD and dep.get('ref') in (BRANCH,gate.REF) and dep.get('environment')=='github-pages' and last.get('state') in ('error','failure'),
           'most recent terminal deployment is not the exact cancelled publisher')
        return (dep['id'],last['state'],link)
    raise ValueError('no eligible publisher record')

def require_run(api,id,number,conclusion):
    r=api('actions/runs/'+str(id))
    gate.need(r.get('id')==id and r.get('run_number')==number and r.get('workflow_id')==WORKFLOW and
      r.get('run_attempt')==1 and r.get('event')=='workflow_dispatch' and r.get('head_sha')==HEAD and
      r.get('head_branch')==BRANCH and r.get('actor',{}).get('login')=='lanzaihua' and r.get('status')=='completed' and
      r.get('conclusion') in conclusion,'exact provider run is not terminal as expected')
    jobs=api(f'actions/runs/{id}/jobs?per_page=30')
    rows=jobs.get('jobs')
    gate.need(isinstance(rows,list) and 0<len(rows)==jobs.get('total_count')<=30,'incomplete authorized run records')
    return rows

def verify(env,lease,roots,api=gate.api,public=gate.public,clock=time.time):
    own=verify_context(env,lease,int(clock()))
    original=require_run(api,PUBLISHER,100,{'cancelled'})
    p=[j for j in original if j.get('name')=='publish-timed-overlay' and j.get('run_id')==PUBLISHER]
    gate.need(len(p)==1 and p[0].get('conclusion')=='cancelled' and
      sum(s.get('name','').startswith('Run actions/deploy-pages@') and s.get('conclusion')=='success' for s in p[0].get('steps',[]))==1,
      'cancelled publisher never confirmed a deploy')
    restore=require_run(api,WATCHER,99,{'failure','success'})
    gate.need(all(j.get('conclusion')=='skipped' for j in restore if j.get('name') in ('restore-timed-overlay','record-timed-overlay-restore')) and
      len([j for j in restore if j.get('name')=='restore-timed-overlay'])==1,
      'independent watcher may have started a restore; do not duplicate')
    query='deployments?environment=github-pages&per_page=15'
    before=owned(api(query),api,own)
    baseline=gate.deployments(own['id'],own['head_sha'])
    gate.need(baseline.get('pending')==[] and api('git/ref/heads/main')['object']['sha']==archive.COMMIT,
      'a conflicting deployment or main modification is present')
    active.no_other_active_actions(api,own)
    gate.need(len(roots)==15,'original file count mismatch')
    with ThreadPoolExecutor(max_workers=5) as pool:
        paths={**roots,'/test/':INDEX,'/test/index.html':INDEX}
        gate.need(all(v==(200,h) for h,v in zip(paths.values(),pool.map(public,paths),strict=True)),'exact live overlay ownership or original content could not be proven')
    gate.need(owned(api(query),api,own)==before and gate.deployments(own['id'],own['head_sha'])==baseline and
      api('git/ref/heads/main')['object']['sha']==archive.COMMIT,'deployment changed during restore authorization')
    active.no_other_active_actions(api,own)
    verify_context(env,lease,int(clock()))

if __name__=='__main__':
    e=os.environ
    root=Path(e['VERIFIED_BASELINE_DIR'])
    urls=gate.baseline_urls(root,{'baselineManifest':archive.TREE})
    if sys.argv[1:]==['before']:verify(e,json.loads(e['EMERGENCY_RESTORE_LEASE']),urls)
    elif sys.argv[1:]==['after']:gate.verify_live('restore',{},expected_root=urls)
    elif sys.argv[1:]==['receipt']:
        value=observe.finalized_recovery_receipt(int(e['GITHUB_RUN_ID']),e['GITHUB_SHA'],gate.deployments)
        print(json.dumps({'restoredOriginalFiles':len(urls),'emergencyRestoreReceipt':value}))
    else:raise SystemExit('expected before, after or receipt')

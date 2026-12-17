"""Local review draft for a one-shot, baseline-only Pages reassertion."""
from concurrent.futures import ThreadPoolExecutor
import importlib
import json
import os
from pathlib import Path
import re
import sys
import time

verified=importlib.import_module('prepare-closed-baseline-reassert')
active=importlib.import_module('active-pages-operations')
ends=importlib.import_module('authorize-timed-pages-restore')
gate=active.gate
WORKFLOW=393135586
BRANCH=gate.REF.removeprefix('refs/heads/')
OWNER='lanzaihua'
BUCKET='github-pages'

def validate(env,lease,now):
    gate.need(env.get('GITHUB_REPOSITORY')==gate.REPO and env.get('GITHUB_REF')==gate.REF and
              env.get('GITHUB_EVENT_NAME')=='workflow_dispatch' and env.get('GITHUB_RUN_ATTEMPT')=='1',
              'not the first dispatch from the approved review branch')
    sha=env.get('GITHUB_SHA','')
    gate.need(re.fullmatch('[0-9a-f]{40}',sha),'missing exact workflow commit')
    run=int(env['GITHUB_RUN_ID']);number=int(env['GITHUB_RUN_NUMBER'])
    gate.need(run>0 and number>0 and env.get('GITHUB_ACTOR')==env.get('GITHUB_TRIGGERING_ACTOR')==OWNER,
              'incorrect dispatch identity')
    gate.need(lease.get('action')=='closed-baseline-reassert-once' and
              (lease.get('run'),lease.get('number'),lease.get('head'))==(run,number,sha) and
              (lease.get('baselineArchive'),lease.get('baselineTree'),lease.get('main'))==
              (verified.PIN,verified.TREE,verified.COMMIT),
              'approval is not bound to this one run and original bytes')
    start,end=lease.get('start'),lease.get('expiry')
    gate.need(type(start) is int and type(end) is int and 0<end-start<=600 and start<=now<end,
              'outside the single approved window')
    return {'id':run,'head_sha':sha,'workflow_id':WORKFLOW}

def read_control(reader,own):
    ds=reader(active.RECENT_DEPLOYMENTS)
    gate.need(isinstance(ds,list) and 0<len(ds)<=30,'no current Pages deployment evidence')
    known_pending={'queued','pending','in_progress'}
    def confirm(dep):
        ident=dep.get('id')
        gate.need(type(ident) is int and ident>0 and dep.get('environment')==BUCKET,'unexpected Pages deployment')
        latest=reader(f'deployments/{ident}/statuses?per_page=1')
        gate.need(isinstance(latest,list) and len(latest)==1,'missing latest Pages deployment status')
        status=latest[0]
        phase=status.get('state')
        linked=gate.deployment_status_run(status)
        if (phase in known_pending and linked==own['id'] and dep.get('sha')==own['head_sha'] and
            dep.get('ref') in {BRANCH,gate.REF}):
            return None
        gate.need(phase in {'success','failure','inactive','error'},'another Pages deployment is not terminal')
        return (phase,ident,linked)
    with ThreadPoolExecutor(max_workers=5) as pool:
        observed=[row for row in pool.map(confirm,ds) if row is not None]
    gate.need(observed and observed[0]==active.old.EXPECTED_OLD,'latest terminal Pages record has changed')
    gate.need(reader('git/ref/heads/main')['object']['sha']==verified.COMMIT,'main changed')
    active.no_other_active_actions(reader,own)
    return observed

def reassert_gate(env,lease,paths,reader,request,clock=time.time):
    own=validate(env,lease,int(clock()))
    before=read_control(reader,own)
    proof=active.file_probe(paths,request)
    gate.need(len(paths)==15 and len(proof)==17 and all(ok for _,ok,_ in proof),'original site bytes or test closure unverified')
    gate.need(read_control(reader,own)==before,'Pages changed during the exact-byte comparison')
    validate(env,lease,int(clock()))
    return own

if __name__=='__main__':
    path=Path(os.environ['VERIFIED_BASELINE_DIR'])
    urls=gate.baseline_urls(path,{'baselineManifest':verified.TREE})
    mode=sys.argv[1:]
    if mode==['before']:
        reassert_gate(os.environ,json.loads(os.environ['APPROVED_CLOSED_REASSERT_LEASE']),urls,gate.api,active.old.req)
    elif mode==['public-readback']:
        # Do not require GitHub to finish its own status while this job is running.
        gate.verify_live('restore',{},expected_root=urls)
    elif mode==['finalized-receipt']:
        live=ends.finalized_recovery_receipt(int(os.environ['GITHUB_RUN_ID']),os.environ['GITHUB_SHA'],gate.deployments)
        print(json.dumps({'originalBaselineReasserted':True,'verifiedFiles':len(urls),'live':live},sort_keys=True))
    else:
        raise SystemExit('expected before, public-readback or finalized-receipt')

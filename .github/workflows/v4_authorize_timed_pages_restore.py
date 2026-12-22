"""Local review only: verify independent recovery of the exact owned test overlay."""
import importlib
import json
import os
import re
import sys
import time
from pathlib import Path

gate=importlib.import_module('v4_pages_live_gate')
operations=importlib.import_module('active-pages-operations')
WORKFLOW=393135586

def authorize(env, batch, lease, active, observer, publisher, now):
    need=gate.need
    start,end=batch['start'],batch['end']
    run=int(env['GITHUB_RUN_ID'])
    number=int(env['GITHUB_RUN_NUMBER'])
    owner=int(env['ORIGINAL_PUBLISH_RUN'])
    need(end-start==3900 and end<=now<=end+600, 'outside the bounded restore period')
    need(env['GITHUB_REPOSITORY']==gate.REPO and env['GITHUB_REF']==gate.REF and
         env['GITHUB_RUN_ATTEMPT']=='1' and env['GITHUB_EVENT_NAME']=='workflow_dispatch',
         'not the exact workflow context')
    need(lease.get('mode')=='timed-v4-restore-only' and
         lease.get('commit')==env['GITHUB_SHA'] and lease.get('watchNumber')==number and
         lease.get('publishNumber')==number+1 and lease.get('actor')==env['GITHUB_ACTOR']==env['GITHUB_TRIGGERING_ACTOR'] and
         type(lease.get('baselineDeployment')) is int and lease['baselineDeployment']>0 and
         lease.get('batch')==batch['batch'] and re.fullmatch(r'[a-f0-9]{8}',batch['batch']) and
         (lease.get('start'),lease.get('end'))==(start,end) and
         all(re.fullmatch(r'[a-f0-9]{64}',batch[k]) and lease.get(k)==batch[k]
             for k in ('candidateManifest','testIndexSha256')),
         'restore lease does not match this frozen batch')
    from v4_literal import FIELDS,canonical,sha
    need(lease.get('manifestSha256')==sha(canonical(batch)) and all(lease.get(k)==batch[k] for k in FIELDS) and lease.get('watchRun')==run and lease.get('baselineDeployment')==batch['baselineReceipt']['id'],'wrong full V4 lease')
    branch=gate.REF.removeprefix('refs/heads/')
    def same(row,rid,n):
        return (row.get('id')==rid and row.get('run_number')==n and row.get('workflow_id')==WORKFLOW and
                row.get('head_sha')==env['GITHUB_SHA'] and row.get('head_branch')==branch and
                row.get('event')=='workflow_dispatch' and row.get('run_attempt')==1 and
                row.get('actor',{}).get('login')==lease['actor'])
    need(owner!=run and same(observer,run,number) and observer.get('status')=='in_progress' and
         same(publisher,owner,number+1) and publisher.get('status')=='completed',
         'provider does not attest separate watcher and terminal publisher')
    need(type(active.get('id')) is int and active.get('pending')==[] and
         active.get('releaseRun')==owner and active.get('sha')==env['GITHUB_SHA'],
         'the owned overlay is no longer the active deployment')
    jobs=observer.get('watchJobs',[])
    need(len(jobs)==1 and jobs[0].get('run_id')==run and jobs[0].get('conclusion')=='success' and
         all(any(s.get('name')==name and s.get('conclusion')=='success' for s in jobs[0].get('steps',[]))
             for name in (f"Arm exact timed overlay recovery for Pages {lease['baselineDeployment']} and cutoff {end}",
                          'Wait for owned release to reach terminal state')),
         'provider does not attest the independently armed watcher')
    return 'restore'

def finalized_recovery_receipt(run, commit, read, *, clock=time.monotonic, pause=time.sleep, timeout=60):
    deadline=clock()+timeout
    while clock()<deadline:
        live=read()
        if live.get('pending')==[] and live.get('releaseRun')==run and live.get('sha')==commit:
            gate.need(type(live.get('id')) is int and live['id']>0,'the provider deployment ID is missing')
            return live
        pause(4)
    raise ValueError('the independent restore run has no live provider receipt')

def recheck_restore_surface(batch, roots, observer, owner, before, *, read=gate.api,
                            deployments=gate.deployments, request=gate.public, pause=time.sleep):
    # Recheck the actual site and the whole live queue at the point of write.
    # Only this independently armed run is allowed to be active. The cancelled
    # publisher is explicitly not an exception: it must remain terminal.
    operations.no_other_active_actions(read,observer,pause=pause)
    gate.verify_root_files(roots,request)
    expected=(200,batch['testIndexSha256'])
    gate.need(all(request(path)==expected for path in ('/test/','/test/index.html')),
              'live overlay changed after root verification')
    operations.no_other_active_actions(read,observer,pause=pause)
    gate.need(read('git/ref/heads/main')['object']['sha']==batch['mainCommit'],'main moved before restore')
    gate.need(deployments(*owner)==before,'Pages changed at the point of restore')

def main():
    env=os.environ
    from v4_literal import parse,BASELINE
    raw=Path(__file__).with_name('batch.json').read_bytes()
    batch=parse(raw,env['APPROVED_MANIFEST_SHA256'],env['GITHUB_SHA'],gate.api('git/ref/heads/main')['object']['sha'],BASELINE)
    roots=gate.baseline_urls(Path(env['VERIFIED_BASELINE_DIR']),batch)
    if sys.argv[1:]==['verify-restored']:
        gate.verify_live('restore',batch,expected_root=roots)
        return
    if sys.argv[1:]==['verify-provider-receipt']:
        # The protected job itself creates the environment deployment status.
        # Reading it while that same job is still running is circular.
        run=int(env['GITHUB_RUN_ID'])
        live=finalized_recovery_receipt(run,env['GITHUB_SHA'],gate.deployments)
        print(json.dumps({'restoredByIndependentRun':run,'live':live},sort_keys=True))
        return
    lease=json.loads(env['APPROVED_TIMED_RESTORE_LEASE'])
    owner=(int(env['GITHUB_RUN_ID']),env['GITHUB_SHA'])
    gate.need(gate.api('git/ref/heads/main')['object']['sha']==batch['mainCommit'],'main moved')
    before=gate.deployments(*owner)
    here=gate.api('actions/runs/'+str(owner[0]))
    tasks=gate.api('actions/runs/'+str(owner[0])+'/jobs?per_page=30')
    gate.need(type(tasks.get('total_count')) is int and isinstance(tasks.get('jobs'),list) and
              0<len(tasks['jobs'])==tasks['total_count']<=30,'incomplete provider job observation')
    here['watchJobs']=[j for j in tasks['jobs'] if j['name']=='rollback-watch']
    pub=gate.api('actions/runs/'+str(int(env['ORIGINAL_PUBLISH_RUN'])))
    after=gate.deployments(*owner)
    gate.need(before==after,'Pages changed during provider observation')
    watch=importlib.import_module('v4_watch_timed_pages_overlay')
    gate.need(lease.get('baselineDeployment')==batch.get('baselineReceipt',{}).get('id'),
              'restore lease does not identify the frozen baseline receipt')
    active=watch.resolve_cancelled_overlay(after,pub,batch,restore_owner=owner)
    gate.need(gate.deployments(*owner)==after,'Pages changed during cancelled-overlay verification')
    authorize(env,batch,lease,active,here,pub,int(time.time()))
    recheck_restore_surface(batch,roots,here,owner,after)
    authorize(env,batch,lease,active,here,pub,int(time.time()))
    # This recovery cannot depend on a healthy Cloudflare endpoint: a backend
    # outage must not leave the frontend overlay published. Its separate
    # absolute expiry is a prerequisite to publishing, not to restoring.
    with open(env['GITHUB_OUTPUT'],'a') as f: f.write('action=restore\n')

if __name__=='__main__': main()

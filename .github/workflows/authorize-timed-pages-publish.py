"""Environmental checks for the exact test-only publish, before any Pages write."""
import importlib
import json
import os
import re
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from datetime import datetime

gate=importlib.import_module('authorize-pages-operation')
restore=importlib.import_module('authorize-timed-pages-restore')
from isolated_route_contract import (PROXY, routes_for, OBSERVER_STEP, verify_options_probe,
                                     CURL_TIMEOUT_SECONDS, PROCESS_TIMEOUT_SECONDS)

FULL_OBSERVER_STEP='Verify exact public route and signup proof POST without credentials'

def probe(route):
    path,method,headers=route
    raw=subprocess.check_output(['curl','--silent','--show-error','--suppress-connect-headers','--max-time',str(CURL_TIMEOUT_SECONDS),
        '--proto','=https','--header','Cache-Control: no-cache','-X','OPTIONS','-D','-','-o','/dev/null','-H','Origin: '+gate.BASE,
        '-H','Access-Control-Request-Method: '+method,'-H','Access-Control-Request-Headers: '+headers,PROXY+'/v1/'+path],timeout=PROCESS_TIMEOUT_SECONDS)
    return verify_options_probe(raw,method,headers)

def exact_observer_receipt(jobs, watch_id, batch, now):
    """Count only the expected job from the exact live watch in this batch."""
    if batch.get('qaFullScope')!='account-share-restore-v2': return False
    rows=[j for j in jobs if j.get('name')=='observe-isolated-account-window']
    if len(rows)!=1:
        return False
    job=rows[0]
    if (job.get('run_id')!=watch_id or job.get('status')!='completed' or
            job.get('conclusion')!='success'):
        return False
    steps=[s for s in job.get('steps',[]) if s.get('name')==FULL_OBSERVER_STEP]
    if len(steps)!=1 or steps[0].get('status')!='completed' or steps[0].get('conclusion')!='success':
        return False
    completed=steps[0].get('completed_at')
    if not isinstance(completed,str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})",completed):
        return False
    try:
        finished=datetime.fromisoformat(completed.replace('Z','+00:00')).timestamp()
    except (ValueError,OverflowError):
        return False
    # The observer itself stops under 115 seconds. Allow for provider clocks
    # and recording overhead without accepting a pre-window or expired proof.
    return batch['start'] <= finished <= min(now,batch['start']+150,batch['end']-180)


def watch_is_armed(env, run, jobs, lease, rollback, batch, now):
    number=int(env['GITHUB_RUN_NUMBER'])
    actor=env['GITHUB_ACTOR']
    commit=env['GITHUB_SHA']
    windowFields=('start','end','batch','baselineManifest','candidateManifest','testIndexSha256')
    def match(x): return all(x.get(k)==batch[k] for k in windowFields)
    start, end = batch['start'], batch['end']
    latest_publish = start + 150 if end - start == 3900 else end - 180
    # Reserve the remainder of the setup buffer for verified public readback
    # and participant notice. The operator must not invite after end - 3600.
    if not (start <= now <= latest_publish and
            lease.get('mode')=='timed-dynamic-publish-only' and
            lease.get('publishNumber')==number and lease.get('watchNumber')==number-1 and
            rollback.get('mode')=='timed-dynamic-restore-only' and
            rollback.get('watchNumber')==number-1 and rollback.get('publishNumber')==number and
            type(lease.get('baselineDeployment')) is int and lease.get('baselineDeployment')==rollback.get('baselineDeployment') and
            rollback.get('actor')==actor==lease.get('actor')==env.get('GITHUB_TRIGGERING_ACTOR') and
            rollback.get('commit')==commit==lease.get('commit') and match(lease) and match(rollback)):
        return False
    rid=lease.get('watchRun')
    if not (type(rid) is int and rid>0 and rid!=int(env['GITHUB_RUN_ID']) and
            run.get('id')==rid and run.get('run_number')==number-1 and run.get('workflow_id')==restore.WORKFLOW and
            run.get('event')=='workflow_dispatch' and run.get('run_attempt')==1 and
            run.get('head_branch')==gate.REF.removeprefix('refs/heads/') and run.get('head_sha')==commit and
            run.get('actor',{}).get('login')==actor and run.get('status')=='in_progress'):
        return False
    package=[x for x in jobs if x.get('name')=='package']
    if len(package)!=1 or package[0].get('run_id')!=rid or package[0].get('status')!='completed' or package[0].get('conclusion')!='success':
        return False
    watch=[x for x in jobs if x.get('name')=='rollback-watch']
    if len(watch)!=1 or watch[0].get('run_id')!=rid or watch[0].get('status')!='in_progress': return False
    steps={s.get('name'):s for s in watch[0].get('steps',[])}
    return (steps.get(f"Arm exact timed overlay recovery for Pages {lease['baselineDeployment']} and cutoff {batch['end']}",{}).get('conclusion')=='success' and
            steps.get('Wait for owned release to reach terminal state',{}).get('status')=='in_progress')

def watch_failure(env, run, jobs, lease, rollback, batch, now):
    # Keep the exact conjunctive gate. Report which prerequisite failed rather
    # than incorrectly reporting an observer failure as an unarmed watcher.
    rows=jobs.get('jobs',[])
    if jobs.get('total_count')!=len(rows): return 'independent recovery job inventory incomplete'
    if not watch_is_armed(env,run,rows,lease,rollback,batch,now):
        return 'protected independent recovery is not currently armed'
    if not exact_observer_receipt(rows,lease['watchRun'],batch,now):
        return 'isolated route and signup proof observer has no valid success receipt'
    return None

def main():
    env=os.environ
    b=json.loads(Path(__file__).with_name('batch.json').read_text())
    roots=gate.baseline_urls(Path(env['VERIFIED_BASELINE_DIR']),b)
    if sys.argv[1:]==['verify-published']:
        gate.verify_live('publish',b,expected_root=roots)
        return
    need=gate.need
    need(env['GITHUB_REPOSITORY']==gate.REPO and env['GITHUB_REF']==gate.REF and
         env['GITHUB_RUN_ATTEMPT']=='1' and env['GITHUB_EVENT_NAME']=='workflow_dispatch', 'wrong workflow scope')
    lease=json.loads(env['APPROVED_TIMED_PUBLISH_LEASE'])
    rollback=json.loads(env['APPROVED_TIMED_RESTORE_LEASE'])
    owner=(int(env['GITHUB_RUN_ID']),env['GITHUB_SHA'])
    watch_id=lease['watchRun']
    need(type(watch_id) is int and watch_id>0, 'missing independent watch run ID')
    def current_watch_failure():
        run=gate.api('actions/runs/'+str(watch_id))
        jobs=gate.api('actions/runs/'+str(watch_id)+'/jobs?per_page=30')
        return watch_failure(env,run,jobs,lease,rollback,b,int(time.time()))
    failure=current_watch_failure()
    need(failure is None,failure or 'protected independent recovery and observer ready')
    baseline=gate.deployments(*owner)
    need(type(lease.get('baselineDeployment')) is int and baseline['id']==lease['baselineDeployment'] and
         baseline['pending']==[] and gate.api('git/ref/heads/main')['object']['sha']==b['mainCommit'],
         'unexpected main, active Pages, or pending deploy')
    watch=importlib.import_module('watch-timed-pages-overlay')
    watch.verify_batch_baseline(b,baseline)
    need(gate.public('/test/')[0]==404 and gate.public('/test/index.html')[0]==404,'public test overlay already exists')
    gate.verify_root_files(roots)
    with ThreadPoolExecutor(max_workers=6) as pool:
        need(all(pool.map(probe,routes_for(b))),'isolated backend preflight not ready on all routes')
    failure=current_watch_failure()
    need(failure is None,failure or 'protected independent recovery and observer ready')
    need(gate.deployments(*owner)==baseline,'Pages baseline changed')
    with open(env['GITHUB_OUTPUT'],'a') as out: out.write('action=publish\n')

if __name__=='__main__': main()


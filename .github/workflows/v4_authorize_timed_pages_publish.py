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
from v4_preparation_timing import preflight_time

gate=importlib.import_module('v4_pages_live_gate')
restore=importlib.import_module('v4_authorize_timed_pages_restore')
from v4_isolated_route_contract import (PROXY, routes_for, OBSERVER_STEP, verify_options_probe,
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
    if batch.get('scope')!='formal-product-mainland-v4': return False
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


def watch_arm_faults(env, run, jobs, lease, rollback, batch, now, *, preflight=False):
    """Return field names only, never lease content, actor values or tokens."""
    faults=[]
    def check(condition, code):
        if not condition: faults.append(code)
    number=int(env['GITHUB_RUN_NUMBER'])
    actor=env['GITHUB_ACTOR']
    commit=env['GITHUB_SHA']
    from v4_literal import FIELDS,canonical,sha
    windowFields=sorted(FIELDS)
    check(lease.get('manifestSha256')==rollback.get('manifestSha256')==sha(canonical(batch)),'manifest-digest')
    check(lease.get('baselineDeployment')==rollback.get('baselineDeployment')==batch['baselineReceipt']['id'],'baseline-receipt-pin')
    start,end=batch['start'],batch['end']
    latest_publish=start+150 if end-start==3900 else end-180
    if preflight:
        check(preflight_time(batch,now),'lease-preflight-time')
    else:
        check(start<=now<=latest_publish,'publish-time')
    check(lease.get('mode')=='timed-v4-publish-only','publish-lease-mode')
    check(lease.get('publishNumber')==number,'publish-lease-number')
    check(lease.get('watchNumber')==number-1,'publish-lease-watch-number')
    check(rollback.get('mode')=='timed-v4-restore-only','restore-lease-mode')
    check(rollback.get('watchNumber')==number-1,'restore-lease-watch-number')
    check(rollback.get('publishNumber')==number,'restore-lease-publish-number')
    check(type(lease.get('baselineDeployment')) is int and lease.get('baselineDeployment')==rollback.get('baselineDeployment'),'lease-baseline')
    check(rollback.get('actor')==actor==lease.get('actor')==env.get('GITHUB_TRIGGERING_ACTOR'),'lease-actor')
    check(rollback.get('commit')==commit==lease.get('commit'),'lease-commit')
    for k in windowFields:
        check(lease.get(k)==batch[k],'publish-lease-'+k)
        check(rollback.get(k)==batch[k],'restore-lease-'+k)
    rid=lease.get('watchRun')
    check(type(rid) is int and rid>0 and rid!=int(env['GITHUB_RUN_ID']),'watch-run-pin')
    check(run.get('id')==rid,'watch-run-id')
    check(run.get('run_number')==number-1,'watch-run-number')
    check(run.get('workflow_id')==restore.WORKFLOW,'watch-workflow-id')
    check(run.get('event')=='workflow_dispatch','watch-run-event')
    check(run.get('run_attempt')==1,'watch-run-attempt')
    check(run.get('head_branch')==gate.REF.removeprefix('refs/heads/'),'watch-run-branch')
    check(run.get('head_sha')==commit,'watch-run-commit')
    check(run.get('actor',{}).get('login')==actor,'watch-run-actor')
    check(run.get('status')=='in_progress','watch-run-status')
    package=[x for x in jobs if x.get('name')=='package']
    check(len(package)==1,'watch-package-cardinality')
    if len(package)==1:
        check(package[0].get('run_id')==rid,'watch-package-run-id')
        check(package[0].get('status')=='completed','watch-package-status')
        check(package[0].get('conclusion')=='success','watch-package-conclusion')
    watch=[x for x in jobs if x.get('name')=='rollback-watch']
    check(len(watch)==1,'watch-job-cardinality')
    if len(watch)==1:
        check(watch[0].get('run_id')==rid,'watch-job-run-id')
        check(watch[0].get('status')=='in_progress','watch-job-status')
        steps={s.get('name'):s for s in watch[0].get('steps',[])}
        check(steps.get(f"Arm exact timed overlay recovery for Pages {lease.get('baselineDeployment')} and cutoff {batch['end']}",{}).get('conclusion')=='success','watch-arm-conclusion')
        check(steps.get('Wait for owned release to reach terminal state',{}).get('status')=='in_progress','watch-wait-status')
    return faults


def watch_is_armed(env, run, jobs, lease, rollback, batch, now):
    return not watch_arm_faults(env,run,jobs,lease,rollback,batch,now)

def watch_failure(env, run, jobs, lease, rollback, batch, now):
    # Keep the exact conjunctive gate. Report which prerequisite failed rather
    # than incorrectly reporting an observer failure as an unarmed watcher.
    rows=jobs.get('jobs',[])
    if jobs.get('total_count')!=len(rows): return 'independent recovery job inventory incomplete'
    faults=watch_arm_faults(env,run,rows,lease,rollback,batch,now)
    if faults:
        return 'protected independent recovery rejected: '+','.join(faults)
    if not exact_observer_receipt(rows,lease['watchRun'],batch,now):
        return 'isolated route and signup proof observer has no valid success receipt'
    return None

def retryable_watch_status(failure):
    prefix='protected independent recovery rejected: '
    if not isinstance(failure,str) or not failure.startswith(prefix):return False
    fields=failure[len(prefix):].split(',')
    return bool(fields) and all(f in {'watch-run-status','watch-package-status','watch-package-conclusion',
        'watch-job-status','watch-arm-conclusion','watch-wait-status'} for f in fields)


def precheck_failure(env,run,jobs,lease,rollback,batch,now):
    rows=jobs.get('jobs',[])
    if jobs.get('total_count')!=len(rows):return 'independent recovery job inventory incomplete'
    faults=watch_arm_faults(env,run,rows,lease,rollback,batch,now,preflight=True)
    return ('protected lease precheck rejected: '+','.join(faults)) if faults else None


def wait_observer(env, batch, lease, rollback, read, *, clock=time.time, pause=time.sleep):
    # No Pages API, writes, or route probes here. The independent observer
    # alone issues the single empty signup-proof POST; it must really succeed.
    if batch['end']-batch['start']!=3900:raise ValueError('preflight is restricted to 65 minute batch')
    rid=lease['watchRun']
    if type(rid) is not int or rid<=0:raise ValueError('missing scoped watch')
    start=batch['start'];deadline=start+115
    while clock()<start:
        pause(min(3,start-clock()))
    while clock()<=deadline:
        now=int(clock())
        run=read('actions/runs/'+str(rid));jobs=read('actions/runs/'+str(rid)+'/jobs?per_page=30')
        rows=jobs.get('jobs',[])
        if jobs.get('total_count')!=len(rows):raise ValueError('independent recovery job inventory incomplete')
        faults=watch_arm_faults(env,run,rows,lease,rollback,batch,now)
        if faults:raise ValueError('post-opening watch rejected: '+','.join(faults))
        if exact_observer_receipt(rows,rid,batch,now):
            print('Read-only protected lease and exact independent observer verified; no deployment authorization emitted.',flush=True)
            return
        observer=[j for j in rows if j.get('name')=='observe-isolated-account-window']
        if len(observer)!=1 or observer[0].get('status')=='completed':raise ValueError('independent observer missing or failed')
        pause(min(3,max(0.1,deadline-clock())))
    raise ValueError('independent observer exceeded read-only readiness deadline')


def main():
    env=os.environ
    from v4_literal import parse,BASELINE
    raw=Path(__file__).with_name('batch.json').read_bytes()
    b=parse(raw,env['APPROVED_MANIFEST_SHA256'],env['GITHUB_SHA'],gate.api('git/ref/heads/main')['object']['sha'],BASELINE)
    if sys.argv[1:]==['verify-published']:
        roots=gate.baseline_urls(Path(env['VERIFIED_BASELINE_DIR']),b)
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
    if sys.argv[1:]==['preflight-leases']:
        run=gate.api('actions/runs/'+str(watch_id))
        jobs=gate.api('actions/runs/'+str(watch_id)+'/jobs?per_page=30')
        failure=precheck_failure(env,run,jobs,lease,rollback,b,int(time.time()))
        need(failure is None,failure or 'protected lease precheck ready')
        print('Protected lease pins and independent watcher verified before opening; no deployment authorization emitted.',flush=True)
        return
    if sys.argv[1:]==['wait-observer-readonly']:
        wait_observer(env,b,lease,rollback,gate.api)
        return
    need(not sys.argv[1:], 'unknown publish guard operation')
    roots=gate.baseline_urls(Path(env['VERIFIED_BASELINE_DIR']),b)
    def current_watch_failure():
        run=gate.api('actions/runs/'+str(watch_id))
        jobs=gate.api('actions/runs/'+str(watch_id)+'/jobs?per_page=30')
        return watch_failure(env,run,jobs,lease,rollback,b,int(time.time()))
    # Retry only a transient provider status read, never identity, lease, time
    # or proof errors. This is a GET-only check, not a workflow/job/POST retry.
    failure=current_watch_failure()
    if failure and retryable_watch_status(failure):
        latest=b['start']+150 if b['end']-b['start']==3900 else b['end']-180
        if int(time.time())+4<=latest:
            time.sleep(3)
            failure=current_watch_failure()
    need(failure is None,failure or 'protected independent recovery and observer ready')
    baseline=gate.deployments(*owner)
    need(type(lease.get('baselineDeployment')) is int and baseline['id']==lease['baselineDeployment'] and
         baseline['pending']==[] and gate.api('git/ref/heads/main')['object']['sha']==b['mainCommit'],
         'unexpected main, active Pages, or pending deploy')
    watch=importlib.import_module('v4_watch_timed_pages_overlay')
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


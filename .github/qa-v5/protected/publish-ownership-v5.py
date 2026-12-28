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

gate=importlib.import_module('pages-provider-v5')
restore=importlib.import_module('restore-ownership-v5')
FULL_OBSERVER_STEP='Verify exact public route and signup proof POST without credentials'

def exact_observer_receipt(jobs, watch_id, batch, now):
    """Count only the expected job from the exact live watch in this batch."""
    if batch.get('scope')!='formal-product-mainland-v4' or batch.get('schemaVersion')!=5: return False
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
    FIELDS,canonical,sha=gate.l.FIELDS,gate.l.canon,gate.l.sha
    windowFields=sorted(FIELDS)
    check(lease.get('manifestSha256')==rollback.get('manifestSha256')==sha(canonical(batch)),'manifest-digest')
    check(lease.get('baselineDeployment')==rollback.get('baselineDeployment')==batch['baselineReceipt']['id'],'baseline-receipt-pin')
    start,end=batch['start'],batch['end']
    latest_publish=start+150 if end-start==3900 else end-180
    if preflight:
        check(preflight_time(batch,now),'lease-preflight-time')
    else:
        check(start<=now<=latest_publish,'publish-time')
    check(lease.get('mode')=='timed-v5-publish-only','publish-lease-mode')
    check(lease.get('publishNumber')==number,'publish-lease-number')
    check(lease.get('watchNumber')==number-1,'publish-lease-watch-number')
    check(rollback.get('mode')=='timed-v5-restore-only','restore-lease-mode')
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
    check(run.get('actor',{}).get('login')==actor and run.get('triggering_actor',{}).get('login')==actor,'watch-run-actor')
    check(run.get('repository',{}).get('id')==1429997824 and run.get('head_repository',{}).get('id')==1429997824,'watch-run-repository')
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



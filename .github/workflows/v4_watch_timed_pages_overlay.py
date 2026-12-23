"""Dynamic QA overlay recovery observer. No deployment or permission changes."""
from datetime import datetime, timezone
import json
import os
import re
import sys
import time
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parent))
import importlib
gate=importlib.import_module('v4_pages_live_gate')
WORKFLOW=393135586
from v4_preparation_timing import arm_lead,arrival_lead

def publisher_query(batch, branch):
    start, end = batch['start'], batch['end']
    gate.need(type(start) is int and type(end) is int and (0 < end-start <= 900 or end-start == 3900),
              'invalid publisher lookup window')
    # A 65-minute run is already older than 30 minutes at cutoff. Anchor to
    # the opening and allow only the bounded preparation margin (30 minutes for the 65-minute flow).
    after=datetime.fromtimestamp(start-arrival_lead(batch),tz=timezone.utc).isoformat(timespec='seconds')
    return ('actions/workflows/'+str(WORKFLOW)+'/runs?event=workflow_dispatch&per_page=100&branch='+
            gate.quote(branch,safe='')+'&created='+gate.quote('>='+after,safe=''))

def find_publisher(response, sha, ref, number, actor):
    rows = response.get('workflow_runs')
    total = response.get('total_count')
    if (type(total) is not int or not isinstance(rows,list) or len(rows)!=total or not 0<=total<=100
            or any(not isinstance(row,dict) for row in rows)):
        raise ValueError('publisher listing is not exhaustive')
    matched=[row for row in rows if row.get('run_number')==number]
    if not matched:
        return None
    if len(matched)!=1:
        raise ValueError('ambiguous publishing run')
    row=matched[0]
    rid=row.get('id')
    gate.need(type(rid) is int and rid>0 and row.get('workflow_id')==WORKFLOW and
              row.get('head_sha')==sha and row.get('head_branch')==ref and
              row.get('event')=='workflow_dispatch' and row.get('run_attempt')==1 and
              row.get('actor',{}).get('login')==actor,'pinned publisher does not match')
    return row

def resolve_cancelled_overlay(active,publisher,batch,read=None,request=None,restore_owner=None):
    # GitHub can mark a cancelled or post-deploy-failed environment job failed
    # even after deploy-pages switched the public version. A previous successful deployment is not proof
    # that the overlay was closed. Bind recovery to the latest exact provider
    # record, successful deployment step, and both currently served overlay hashes.
    if (not publisher or publisher.get('status')!='completed' or
        publisher.get('conclusion') not in ('cancelled','failure') or active.get('pending')):
        return active
    read=read or gate.api
    request=request or gate.public
    rid=publisher['id']
    sha=publisher['head_sha']
    query='deployments?environment=github-pages&per_page=5'
    rows=read(query)
    gate.need(isinstance(rows,list) and rows,'no GitHub Pages deployment records')
    branch=gate.REF.removeprefix('refs/heads/')
    def current():
        for row in read(query):
            if restore_owner and row.get('sha')==restore_owner[1] and row.get('ref') in (branch,gate.REF):
                states=read(f"deployments/{row['id']}/statuses?per_page=1")
                if (len(states)==1 and states[0].get('state') in ('queued','pending','in_progress') and
                    gate.deployment_status_run(states[0])==restore_owner[0]):
                    continue
            return row
        raise ValueError('no terminal provider deployment evidence')
    row=current()
    ident=row.get('id')
    gate.need(type(ident) is int and ident>0,'invalid deployment record')
    status_path=f'deployments/{ident}/statuses?per_page=1'
    states=read(status_path)
    gate.need(isinstance(states,list) and len(states)==1,'missing latest deployment status')
    state=states[0]
    if not (row.get('environment')=='github-pages' and row.get('sha')==sha and
            row.get('ref') in (branch,gate.REF) and state.get('state') in ('failure','error') and
            gate.deployment_status_run(state)==rid):
        gate.need(row.get('id')==active.get('id') and state.get('state')=='success' and
                  gate.deployment_status_run(state)==active.get('releaseRun'),
                  'latest deployment is not the known baseline or the terminal publisher')
        return active
    listing=read(f'actions/runs/{rid}/jobs?per_page=30')
    jobs=listing.get('jobs')
    gate.need(isinstance(jobs,list) and len(jobs)==listing.get('total_count')<=30,
              'incomplete publisher jobs')
    owned=[job for job in jobs if job.get('name')=='publish-timed-overlay' and job.get('run_id')==rid]
    gate.need(len(owned)==1 and owned[0].get('status')=='completed' and
              owned[0].get('conclusion')==publisher.get('conclusion'),
              'terminal publisher job does not match run conclusion')
    steps=owned[0].get('steps',[])
    deployed=[s for s in steps if s.get('name','').startswith('Run actions/deploy-pages@')]
    gate.need(len(deployed)==1 and deployed[0].get('status')=='completed' and
              deployed[0].get('conclusion')=='success',
              'terminal publication never confirmed a Pages deploy')
    if publisher.get('conclusion')=='failure':
        # A failing run before deployment, or for an unknown reason, may not
        # claim an overlay. Only the exact post-deploy readback failure is
        # eligible, with the same provider receipt and public-byte proof.
        verified=[s for s in steps if s.get('name')=='Verify only test aliases were added']
        gate.need(len(verified)==1 and verified[0].get('status')=='completed' and
                  verified[0].get('conclusion')=='failure' and
                  type(deployed[0].get('number')) is int and
                  type(verified[0].get('number')) is int and
                  verified[0]['number']>deployed[0]['number'],
                  'failed publication lacks exact post-deploy readback failure')
    expected=(200,batch['testIndexSha256'])
    gate.need(all(request(path)==expected for path in ('/test/','/test/index.html')),
              'cannot show the terminal run owns both public aliases')
    gate.need(current()==row and read(status_path)==states,'new deployment during ownership verification')
    return {'id':ident,'sha':sha,'releaseRun':rid,'pending':[]}

def decision(active, original, pub):
    if active.get('pending') or (pub and pub.get('status')!='completed'):
        return 'wait'
    if pub and active.get('releaseRun')==pub['id'] and active.get('sha')==pub['head_sha']:
        return 'restore'
    if active==original:
        return 'baseline'
    raise ValueError('a different Pages deployment won; do not overwrite')

def early_noop_candidate(pub, jobs_response):
    # A terminal publisher may have failed before any Pages deployment was
    # even attempted. A failure/cancellation alone is NOT sufficient.
    if not pub or pub.get('status')!='completed' or pub.get('conclusion') not in ('failure','cancelled'):
        return False
    rows=jobs_response.get('jobs')
    total=jobs_response.get('total_count')
    if not isinstance(rows,list) or type(total) is not int or len(rows)!=total or not 1<=total<=30:
        return False
    owned=[j for j in rows if j.get('name')=='publish-timed-overlay']
    if len(owned)!=1 or owned[0].get('run_id')!=pub.get('id') or owned[0].get('status')!='completed' or owned[0].get('conclusion') not in ('failure','cancelled','skipped'):
        return False
    # The exact deployment step must be present and explicitly skipped.
    # Any other deploy-pages step with uncertain or non-skipped status forbids early exit.
    deploy=[]
    for job in rows:
        if not isinstance(job,dict) or job.get('run_id')!=pub.get('id') or job.get('status')!='completed':
            return False
        for step in job.get('steps') or []:
            if step.get('name','').startswith('Run actions/deploy-pages@'):
                if step.get('status')!='completed' or step.get('conclusion')!='skipped':return False
                if job is owned[0]:deploy.append(step)
    if len(deploy)==1:return True
    # A new pre-open lease-only job has no deployment permissions or object.
    # A terminal explicit rejection there makes the protected publisher skip
    # without steps. Never treat a missing publisher job or ambiguous state
    # as this newer case; still require the same external original-byte and
    # no-pending-deployment checks in verify_early_closed_noop.
    if deploy or owned[0].get('conclusion')!='skipped' or owned[0].get('steps')!=[]:return False
    pre=[j for j in rows if j.get('name')=='inspect-protected-lease-before-open']
    if len(pre)!=1 or pre[0].get('conclusion') not in ('failure','cancelled'):return False
    expected={'Verify protected lease pins and independent watch before enabling isolated accounts',
              'Wait for independent observer at immutable opening without publishing'}
    rejected=[s for s in pre[0].get('steps',[]) if s.get('name') in expected and
              s.get('status')=='completed' and s.get('conclusion') in ('failure','cancelled')]
    return bool(rejected)

def verify_early_closed_noop(batch, original, sha, branch, number, actor, roots, now,
                             *, read=None, deployments=None, verify=None):
    # Never shorten a successful human window. Wait until the precise publish
    # authorization has elapsed, then permit early NO-OP only for the unique
    # attempt-one publisher with its deploy step verified skipped, no pending
    # deploy, all original bytes and both aliases confirmed. On unknown/error
    # leave the independent watcher running to its ordinary immutable cutoff.
    start,end=batch['start'],batch['end']
    if end-start!=3900:return False
    latest_publish=start+150
    if not latest_publish < now < end:return False
    read=read or gate.api
    deployments=deployments or gate.deployments
    verify=verify or gate.verify_live
    query=publisher_query(batch,branch)
    try:
        before=find_publisher(read(query),sha,branch,number,actor)
        if not before:return False
        jobs_path=f"actions/runs/{before['id']}/jobs?per_page=30"
        if not early_noop_candidate(before,read(jobs_path)):return False
        if deployments()!=original or original.get('pending')!=[]:return False
        if read('git/ref/heads/main')['object']['sha']!=batch['mainCommit']:return False
        verify('restore',batch,expected_root=roots)
        after=find_publisher(read(query),sha,branch,number,actor)
        if after!=before or not early_noop_candidate(after,read(jobs_path)):return False
        return deployments()==original and read('git/ref/heads/main')['object']['sha']==batch['mainCommit']
    except Exception:
        return False

def validate_window(batch, now, cutoff, *, arming):
    start,end=batch.get('start'),batch.get('end')
    gate.need(type(start) is int and type(end) is int and (0<end-start<=900 or end-start==3900) and cutoff==end,
              'cutoff is not the immutable batch end')
    if arming:
        gate.need(30<=start-now<=arm_lead(batch), 'watcher must arm before the opening')
    else:
        gate.need(start-arm_lead(batch)<=now<=end+380, 'watch must start in the bounded recovery window')

def await_arming_slot(batch, cutoff, clock=time.time, sleep=time.sleep):
    # Reserve a runner early without reading or writing the live deployment.
    # The existing arm deadline and checks stay in force.
    start, end = batch.get('start'), batch.get('end')
    gate.need(type(start) is int and type(end) is int and (0<end-start<=900 or end-start==3900) and cutoff == end,
              'cutoff is not the immutable batch end')
    now = clock()
    gate.need(30 <= start-now <= arrival_lead(batch), 'watch runner arrived outside the bounded preparation window')
    while now < start-arm_lead(batch):
        sleep(min(5, start-arm_lead(batch)-now))
        now = clock()
    validate_window(batch, now, cutoff, arming=True)

def verify_closed_failed_publisher(record, pin, expected_id, read):
    gate.need(type(record.get('id')) is int and record['id']>0 and
              record.get('environment')=='github-pages' and record.get('sha')==pin['commit'] and
              record.get('ref') in (gate.REF,gate.REF.removeprefix('refs/heads/')),
              'unmatched failed receipt in original baseline history')
    failed=read('deployments/'+str(record['id'])+'/statuses?per_page=1')
    gate.need(isinstance(failed,list) and len(failed)==1 and failed[0].get('state') in ('failure','error') and
              gate.deployment_status_run(failed[0])==pin['run'],'latest receipt not exact failed publisher')
    def valid_run(run,ident,number):
        return (run.get('id')==ident and run.get('run_number')==number and run.get('workflow_id')==WORKFLOW and
                run.get('head_sha')==pin['commit'] and run.get('head_branch')==gate.REF.removeprefix('refs/heads/') and
                run.get('actor',{}).get('login')==pin['actor'] and run.get('event')=='workflow_dispatch' and
                run.get('run_attempt')==1 and run.get('status')=='completed')
    publisher=read('actions/runs/'+str(pin['run']))
    gate.need(valid_run(publisher,pin['run'],pin['number']) and early_noop_candidate(publisher,read('actions/runs/'+str(pin['run'])+'/jobs?per_page=30')),
              'publisher did not prove deployment skipped')
    watcher=read('actions/runs/'+str(pin['watchRun']))
    gate.need(valid_run(watcher,pin['watchRun'],pin['number']-1),'independent previous watcher not terminal')
    job_list=read('actions/runs/'+str(pin['watchRun'])+'/jobs?per_page=30')
    jobs=job_list.get('jobs')
    gate.need(isinstance(jobs,list) and len(jobs)==job_list.get('total_count')<=30,'incomplete previous watcher jobs')
    owned=[j for j in jobs if j.get('name')=='rollback-watch' and j.get('run_id')==pin['watchRun']]
    gate.need(len(owned)==1 and owned[0].get('status')=='completed' and owned[0].get('conclusion')=='success',
              'independent previous watcher did not finish successfully')
    arm=[x for x in owned[0].get('steps',[]) if x.get('name')==f"Arm exact timed overlay recovery for Pages {expected_id} and cutoff {pin['cutoff']}"]
    gate.need(len(arm)==1 and arm[0].get('status')=='completed' and arm[0].get('conclusion')=='success',
              'previous independent watcher was not armed for this baseline/cutoff')
    steps=[x for x in owned[0].get('steps',[]) if x.get('name')=='Wait for owned release to reach terminal state']
    gate.need(len(steps)==1 and steps[0].get('status')=='completed' and steps[0].get('conclusion')=='success',
              'previous independent baseline closure not confirmed')
    gate.need(read('deployments/'+str(record['id'])+'/statuses?per_page=1')==failed,
              'failed receipt changed during read')
    return failed

def require_latest_baseline_receipt(expected_id, original, read=None, batch=None):
    # Every newer receipt must be individually pinned in provider order.
    # A bounded chain is accepted only when each exact publisher never
    # deployed, its independent watcher closed the original baseline, and
    # there are precisely no intervening unexplained receipts or state changes.
    read=read or gate.api
    batch=batch or {}
    supplied=batch.get('closedFailedPublisher')
    pins=[supplied] if isinstance(supplied,dict) else supplied if isinstance(supplied,list) else []
    gate.need(supplied is None or isinstance(supplied,(dict,list)) and 1<=len(pins)<=4,
              'invalid bounded closed failed publisher chain')
    ids=set()
    for i,pin in enumerate(pins):
        gate.need(isinstance(pin,dict) and set(pin)=={'run','watchRun','number','commit','actor','cutoff'} and
                  all(type(pin[k]) is int and pin[k]>0 for k in ('run','watchRun','number','cutoff')) and
                  type(batch.get('start')) is int and pin['cutoff']<batch['start'] and
                  pin['run']!=pin['watchRun'] and pin['run'] not in ids and pin['watchRun'] not in ids and
                  isinstance(pin['commit'],str) and re.fullmatch(r'[a-f0-9]{40}',pin['commit']) and
                  pin['actor']=='lanzaihua' and (i==0 or (pins[i-1]['cutoff']>pin['cutoff'] and pins[i-1]['number']>pin['number'])),
                  'invalid or duplicate pinned closed failed publisher')
        ids.update((pin['run'],pin['watchRun']))
    page_size=max(2,len(pins)+1)
    query=f'deployments?environment=github-pages&per_page={page_size}'
    rows=read(query)
    gate.need(isinstance(rows,list) and 1<=len(rows)<=page_size and all(isinstance(x,dict) for x in rows) and
              all(type(x.get('id')) is int and x['id']>0 for x in rows) and len({x['id'] for x in rows})==len(rows),
              'missing or ambiguous latest Pages receipts')
    record=rows[0]
    checked=[]
    if record.get('id')!=expected_id:
        gate.need(bool(pins) and len(rows)==len(pins)+1 and rows[-1].get('id')==expected_id,
                  'failed receipt chain does not end immediately at the exact original baseline')
        for failed_record,pin in zip(rows[:-1],pins):
            checked.append((failed_record['id'],verify_closed_failed_publisher(failed_record,pin,expected_id,read)))
        record=rows[-1]
    gate.need(record.get('id')==expected_id and record.get('sha')==original.get('sha'), 'baseline receipt commit changed')
    states=read('deployments/'+str(expected_id)+'/statuses?per_page=1')
    gate.need(isinstance(states,list) and len(states)==1 and states[0].get('state')=='success' and
              gate.deployment_status_run(states[0])==original.get('releaseRun'),
              'baseline receipt is not the exact finalized GitHub success')
    for ident,status in checked:
        gate.need(read('deployments/'+str(ident)+'/statuses?per_page=1')==status,
                  'failed receipt changed during chain read')
    gate.need(read('deployments/'+str(expected_id)+'/statuses?per_page=1')==states and read(query)==rows,
              'baseline receipt changed during the read')

def verify_batch_baseline(batch, deployment):
    # The fresh batch must name an independently confirmed provider receipt.
    # An identical build is not evidence that the deployment itself is the same.
    pin=batch.get('baselineReceipt')
    gate.need(isinstance(pin,dict) and set(pin)=={'id','sha','releaseRun'} and
              all(type(pin[k]) is int and pin[k]>0 for k in ('id','releaseRun')) and
              isinstance(pin['sha'],str) and re.fullmatch(r'[a-f0-9]{40}',pin['sha']),
              'missing immutable recovered baseline receipt')
    gate.need(deployment.get('pending')==[] and
              all(deployment.get(k)==value for k,value in pin.items()),
              'live Pages differs from the pinned baseline receipt')


def validate_baseline(active, expected_id):
    gate.need(type(expected_id) is int and expected_id>0 and
              active.get('id')==expected_id and active.get('pending')==[],
              'the pinned closed deployment is not active and idle')

def main():
    e=os.environ
    raw=e['EXPECTED_PUBLISH_NUMBER'],e['CUTOFF'],e['GITHUB_RUN_NUMBER']
    gate.need(all(re.fullmatch('[1-9][0-9]{0,11}',x) for x in raw),'invalid bounded watcher inputs')
    number,end,watch=map(int,raw)
    gate.need(re.fullmatch('[1-9][0-9]{0,15}', e['EXPECTED_BASELINE_DEPLOYMENT']), 'invalid deployment pin')
    baseline_id=int(e['EXPECTED_BASELINE_DEPLOYMENT'])
    gate.need(e['GITHUB_REPOSITORY']==gate.REPO and e['GITHUB_REF']==gate.REF and
              e['GITHUB_RUN_ATTEMPT']=='1' and number==watch+1,'watcher is not ready before the exact cutoff')
    branch=gate.REF.removeprefix('refs/heads/')
    actor=e['GITHUB_ACTOR']
    from v4_literal import parse,BASELINE
    raw=(Path(__file__).parent/'batch.json').read_bytes()
    b=parse(raw,e['APPROVED_MANIFEST_SHA256'],e['GITHUB_SHA'],gate.api('git/ref/heads/main')['object']['sha'],BASELINE)
    arming=sys.argv[1:]==['arm']
    if arming:
        await_arming_slot(b,end)
    else:
        validate_window(b,int(time.time()),end,arming=False)
    receipt=Path(e['RUNNER_TEMP'])/'notebook-watcher-baseline.json'
    if arming:
        original=gate.deployments()
        validate_baseline(original,baseline_id)
        verify_batch_baseline(b,original)
        gate.need(gate.api('git/ref/heads/main')['object']['sha']==b['mainCommit'],'main moved')
        gate.need(gate.public('/')==(200,gate.HOME) and gate.public('/test/')[0]==404 and
                  gate.public('/test/index.html')[0]==404 and gate.deployments()==original,
                  'the watcher was not armed against the closed baseline')
        roots=gate.baseline_urls(Path(e['VERIFIED_BASELINE_DIR']),b)
        gate.verify_root_files(roots)
        validate_window(b,int(time.time()),end,arming=True)
        gate.need(gate.deployments()==original,'baseline moved before arming')
        require_latest_baseline_receipt(baseline_id,original,batch=b)
        validate_window(b,time.time(),end,arming=True)
        with receipt.open('x') as f:
            json.dump({'deployment':original,'batch':b['batch'],'cutoff':end,'sha':e['GITHUB_SHA']},f)
        print('Armed against the closed baseline; no write token present in this job.',flush=True)
        return
    saved=json.loads(receipt.read_text())
    gate.need((saved.get('batch'),saved.get('cutoff'),saved.get('sha'))==(b['batch'],end,e['GITHUB_SHA']),
              'arming receipt does not belong to this watch')
    original=saved['deployment']
    validate_baseline(original,baseline_id)
    verify_batch_baseline(b,original)
    # Only the failed-before-deploy path can finish early; hold successful,
    # missing, ambiguous and potentially deployed cases to the original cutoff.
    latest_publish=b['start']+150 if end-b['start']==3900 else end-180
    early_deadline=min(end,latest_publish+120)
    while time.time()<end:
        now=time.time()
        if end-b['start']==3900 and latest_publish<now<early_deadline:
            try:roots=gate.baseline_urls(Path(e['VERIFIED_BASELINE_DIR']),b)
            except Exception:roots=None
            if roots is not None and verify_early_closed_noop(b,original,e['GITHUB_SHA'],branch,number,actor,roots,now):
                print('Exact failed publisher skipped deployment; all baseline bytes and closed aliases independently verified. No restore needed.',flush=True)
                return
            time.sleep(min(20,max(0,end-time.time())))
        else:
            time.sleep(min(5,max(0,end-time.time())))
    deadline=end+380
    query=publisher_query(b, branch)
    missing_after=end+75
    while time.time()<deadline:
        pub=find_publisher(gate.api(query),e['GITHUB_SHA'],branch,number,actor)
        if pub or time.time()>=missing_after:
            live=gate.deployments()
            live=resolve_cancelled_overlay(live,pub,b)
            d=decision(live,original,pub)
            if d=='restore':
                with open(e['GITHUB_OUTPUT'],'a') as f:
                    f.write('publish_run='+str(pub['id'])+'\n')
                return
            if d=='baseline':
                roots=gate.baseline_urls(Path(e['VERIFIED_BASELINE_DIR']),b)
                gate.verify_live('restore',b,expected_root=roots)
                gate.need(gate.deployments()==original,'baseline changed during no-op verification')
                print('No overlay remained active; all baseline bytes and both closed aliases verified.')
                return
        time.sleep(8)
    raise ValueError('could not establish safe terminal publishing state before restore deadline')

if __name__=='__main__':
    main()

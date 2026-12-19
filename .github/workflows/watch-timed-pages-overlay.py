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
gate=importlib.import_module('authorize-pages-operation')
WORKFLOW=393135586

def publisher_query(batch, branch):
    start, end = batch['start'], batch['end']
    gate.need(type(start) is int and type(end) is int and (0 < end-start <= 900 or end-start == 3900),
              'invalid publisher lookup window')
    # A 65-minute run is already older than 30 minutes at cutoff. Anchor to
    # the opening and allow only the existing 15-minute preparation margin.
    after=datetime.fromtimestamp(start-900,tz=timezone.utc).isoformat(timespec='seconds')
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
    # GitHub can mark a cancelled environment job failed even after deploy-pages
    # switched the public version. A previous successful deployment is not proof
    # that the overlay was closed. Bind recovery to the latest exact provider
    # record, successful deployment step, and both currently served overlay hashes.
    if (not publisher or publisher.get('status')!='completed' or
        publisher.get('conclusion')!='cancelled' or active.get('pending')):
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
                  'latest deployment is not the known baseline or the cancelled publisher')
        return active
    listing=read(f'actions/runs/{rid}/jobs?per_page=30')
    jobs=listing.get('jobs')
    gate.need(isinstance(jobs,list) and len(jobs)==listing.get('total_count')<=30,
              'incomplete publisher jobs')
    owned=[job for job in jobs if job.get('name')=='publish-timed-overlay' and job.get('run_id')==rid]
    gate.need(len(owned)==1 and owned[0].get('status')=='completed' and
              owned[0].get('conclusion')=='cancelled' and
              any(s.get('name','').startswith('Run actions/deploy-pages@') and s.get('conclusion')=='success'
                  for s in owned[0].get('steps',[])), 'cancelled publication never confirmed a Pages deploy')
    expected=(200,batch['testIndexSha256'])
    gate.need(all(request(path)==expected for path in ('/test/','/test/index.html')),
              'cannot show the cancelled run owns both public aliases')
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

def validate_window(batch, now, cutoff, *, arming):
    start,end=batch.get('start'),batch.get('end')
    gate.need(type(start) is int and type(end) is int and (0<end-start<=900 or end-start==3900) and cutoff==end,
              'cutoff is not the immutable batch end')
    if arming:
        gate.need(30<=start-now<=300, 'watcher must arm before the opening')
    else:
        gate.need(start-300<=now<=end+380, 'watch must start in the bounded recovery window')

def await_arming_slot(batch, cutoff, clock=time.time, sleep=time.sleep):
    # Reserve a runner early without reading or writing the live deployment.
    # The existing arm deadline and checks stay in force.
    start, end = batch.get('start'), batch.get('end')
    gate.need(type(start) is int and type(end) is int and (0<end-start<=900 or end-start==3900) and cutoff == end,
              'cutoff is not the immutable batch end')
    now = clock()
    gate.need(30 <= start-now <= 900, 'watch runner arrived outside the bounded preparation window')
    while now < start-300:
        sleep(min(5, start-300-now))
        now = clock()
    validate_window(batch, now, cutoff, arming=True)

def require_latest_baseline_receipt(expected_id, original, read=None):
    # A newer failed environment job can still have changed the public bytes.
    # Do not treat the most recent SUCCESS found by a scan as the latest receipt.
    read=read or gate.api
    query='deployments?environment=github-pages&per_page=1'
    rows=read(query)
    gate.need(isinstance(rows,list) and len(rows)==1 and rows[0].get('id')==expected_id,
              'a newer Pages receipt exists; verify a new closed baseline before arming')
    record=rows[0]
    gate.need(record.get('sha')==original.get('sha'), 'baseline receipt commit changed')
    states=read('deployments/'+str(expected_id)+'/statuses?per_page=1')
    gate.need(isinstance(states,list) and len(states)==1 and states[0].get('state')=='success' and
              gate.deployment_status_run(states[0])==original.get('releaseRun'),
              'baseline receipt is not the exact finalized GitHub success')
    gate.need(read(query)==rows,'baseline receipt changed during the read')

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
    b=json.loads((Path(__file__).parent/'batch.json').read_text())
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
        require_latest_baseline_receipt(baseline_id,original)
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
    while time.time()<end:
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

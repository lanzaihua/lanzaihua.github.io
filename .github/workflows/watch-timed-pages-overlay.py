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

def find_publisher(response, sha, ref, number, actor):
    if type(response.get('total_count')) is not int or response['total_count']>100:
        raise ValueError('publisher listing is not exhaustive')
    matched=[row for row in response.get('workflow_runs',[]) if row.get('run_number')==number]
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
    gate.need(type(start) is int and type(end) is int and 0<end-start<=900 and cutoff==end,
              'cutoff is not the immutable batch end')
    if arming:
        gate.need(30<=start-now<=300, 'watcher must arm before the opening')
    else:
        gate.need(start-300<=now<=end+380, 'watch must start in the bounded recovery window')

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
    validate_window(b,int(time.time()),end,arming=arming)
    receipt=Path(e['RUNNER_TEMP'])/'notebook-watcher-baseline.json'
    if arming:
        original=gate.deployments()
        validate_baseline(original,baseline_id)
        gate.need(gate.api('git/ref/heads/main')['object']['sha']==b['mainCommit'],'main moved')
        gate.need(gate.public('/')==(200,gate.HOME) and gate.public('/test/')[0]==404 and
                  gate.public('/test/index.html')[0]==404 and gate.deployments()==original,
                  'the watcher was not armed against the closed baseline')
        roots=gate.baseline_urls(Path(e['VERIFIED_BASELINE_DIR']),b)
        gate.verify_root_files(roots)
        validate_window(b,int(time.time()),end,arming=True)
        gate.need(gate.deployments()==original,'baseline moved before arming')
        with receipt.open('x') as f:
            json.dump({'deployment':original,'batch':b['batch'],'cutoff':end,'sha':e['GITHUB_SHA']},f)
        print('Armed against the closed baseline; no write token present in this job.',flush=True)
        return
    saved=json.loads(receipt.read_text())
    gate.need((saved.get('batch'),saved.get('cutoff'),saved.get('sha'))==(b['batch'],end,e['GITHUB_SHA']),
              'arming receipt does not belong to this watch')
    original=saved['deployment']
    validate_baseline(original,baseline_id)
    while time.time()<end:
        time.sleep(min(5,max(0,end-time.time())))
    deadline=end+380
    after=datetime.fromtimestamp(end-1800,tz=timezone.utc).isoformat(timespec='seconds')
    query='actions/workflows/'+str(WORKFLOW)+'/runs?event=workflow_dispatch&per_page=100&branch='+gate.quote(branch,safe='')+'&created='+gate.quote('>='+after,safe='')
    missing_after=end+75
    while time.time()<deadline:
        pub=find_publisher(gate.api(query),e['GITHUB_SHA'],branch,number,actor)
        if pub or time.time()>=missing_after:
            live=gate.deployments()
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

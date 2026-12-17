"""Read-only watcher. Outputs a run ID, never deploys or changes permissions."""
from datetime import datetime, timezone
import json
import os
import re
import sys
import time
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parent))
import importlib
guard=importlib.import_module('authorize-closed-pages-operation')
gate=guard.gate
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

def main():
    e=os.environ
    raw=e['EXPECTED_PUBLISH_NUMBER'],e['CUTOFF'],e['GITHUB_RUN_NUMBER']
    gate.need(all(re.fullmatch('[1-9][0-9]{0,11}',x) for x in raw),'invalid bounded watcher inputs')
    number,end,watch=map(int,raw)
    gate.need(e['GITHUB_REPOSITORY']==gate.REPO and e['GITHUB_REF']==gate.REF and
              e['GITHUB_RUN_ATTEMPT']=='1' and number==watch+1 and
              120<=end-int(time.time())<=900,'watcher is not ready before the exact cutoff')
    branch=gate.REF.removeprefix('refs/heads/')
    actor=e['GITHUB_ACTOR']
    b=json.loads((Path(__file__).parent/'closed-rehearsal.json').read_text())
    receipt=Path(e['RUNNER_TEMP'])/'notebook-watcher-baseline.json'
    if sys.argv[1:]==['arm']:
        original=gate.deployments()
        gate.need(original.get('pending')==[],'another Pages deployment is pending at arming')
        gate.need(gate.api('git/ref/heads/main')['object']['sha']==b['mainCommit'],'main moved')
        gate.need(gate.public('/')==(200,gate.HOME) and gate.public('/test/')[0]==404 and
                  gate.public('/test/index.html')[0]==404 and gate.deployments()==original,
                  'the watcher was not armed against the closed baseline')
        with receipt.open('x') as f:
            json.dump(original,f)
        print('Armed against the closed baseline; no write token present in this job.',flush=True)
        return
    original=json.loads(receipt.read_text())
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

"""Read-only draft: focus on current Pages operations rather than historic pages."""
from concurrent.futures import ThreadPoolExecutor
import importlib
import time

gate=importlib.import_module('pages-provider-v5')
RECENT_DEPLOYMENTS='deployments?environment=github-pages&per_page=30'
ACTIVE={'queued','pending','in_progress','waiting','requested'}
STATUS_QUERY='actions/workflows/{workflow}/runs?status={state}&per_page=20'
BUILT_IN_PAGES='pages/pages-build-deployment'
PUBLISHERS={'pages.yml':393135586,BUILT_IN_PAGES:None}

def publishing_workflow_ids(read):
    # The Actions UI path for Github's built-in Pages workflow is not a
    # filename usable by every API endpoint. Resolve the immutable numeric ID.
    view=read('actions/workflows?per_page=100')
    rows=view.get('workflows') if isinstance(view,dict) else None
    gate.need(isinstance(rows,list) and len(rows)==view.get('total_count')<=100,
              'workflow inventory is incomplete')
    relevant=[]
    for row in rows:
        path=row.get('path','').removeprefix('.github/workflows/')
        ident=row.get('id')
        if path in PUBLISHERS:
            gate.need(type(ident) is int and ident>0 and PUBLISHERS[path] in (None,ident),
                      'unexpected Pages workflow identity')
            relevant.append(ident)
    gate.need(len(relevant)==2 and len(set(relevant))==2,
              'cannot establish both Pages workflow identities')
    return sorted(relevant)

def workflow_is_clear(read, workflows, own=None):
    # Query current state from Actions rather than inferring it from an
    # arbitrary number of historical data pages. A queue can predate a
    # deployment record entirely.
    for workflow in workflows:
        for state in sorted(ACTIVE):
            answer=read(STATUS_QUERY.format(workflow=workflow,state=state))
            rows=answer.get('workflow_runs') if isinstance(answer,dict) else None
            gate.need(isinstance(rows,list) and len(rows)==answer.get('total_count')<=20,
                      f'Workflow {workflow} has an incomplete {state} view')
            for run in rows:
                ours=(own is not None and run.get('id')==own['id'] and
                    run.get('head_sha')==own['head_sha'] and run.get('workflow_id')==own['workflow_id'] and
                    run.get('head_branch')==gate.REF.removeprefix('refs/heads/') and
                    run.get('event')=='workflow_dispatch' and run.get('run_attempt')==1)
                gate.need(ours,f'Workflow {workflow} has another {state} run')

def no_other_active_actions(read, own, *, allowed_peer=None, pause=time.sleep, sizes=(25,50,100)):
    # Fresh bounded reads are permitted when GitHub reports an inconsistent
    # count. A foreign run, ambiguous row, or persistent incompleteness blocks
    # immediately; never turn several partial responses into one authorization.
    gate.need(type(own.get('id')) is int and own['id']>0,'missing exact current inspection ID')
    def identity(run,expected):
        return isinstance(run,dict) and run.get('id')==expected['id'] and run.get('head_sha')==expected.get('head_sha') and (
            run.get('workflow_id')==expected.get('workflow_id') and
            run.get('head_branch')==gate.REF.removeprefix('refs/heads/') and run.get('event')=='workflow_dispatch' and
            run.get('run_attempt')==1 and run.get('actor',{}).get('login')==expected.get('actor',{}).get('login'))
    def exact(run):return identity(run,own) or (allowed_peer is not None and identity(run,allowed_peer))
    for status in sorted(ACTIVE):
        complete=False
        for i,size in enumerate(sizes):
            data=read(f'actions/runs?status={status}&per_page={size}')
            runs=data.get('workflow_runs') if isinstance(data,dict) else None
            count=data.get('total_count') if isinstance(data,dict) else None
            gate.need(runs is None or isinstance(runs,list),'malformed activity rows')
            if runs is not None:
                for row in runs:
                    gate.need(exact(row),f'another repository workflow is {status}; do not publish')
                if type(count) is int and 0<=count<=size and len(runs)==count and len(runs)<=(2 if allowed_peer is not None else 1) and len({r['id'] for r in runs})==len(runs):
                    complete=True
                    break
            if i+1<len(sizes):
                pause(i+1)
        gate.need(complete,f'incomplete current {status} view after fresh bounded reads')


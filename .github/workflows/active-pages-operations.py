"""Read-only draft: focus on current Pages operations rather than historic pages."""
from concurrent.futures import ThreadPoolExecutor
import importlib

old=importlib.import_module('preflight-closed-baseline-readonly')
gate=old.gate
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

def deployment_window(read):
    # Reuse the recent-receipt window proven to work in the earlier batch;
    # a full response is normal and is not a statement about older history.
    recent=read(RECENT_DEPLOYMENTS)
    gate.need(isinstance(recent,list) and 0<len(recent)<=30,'recent deployment receipt unavailable')
    gate.need(all(type(x.get('id')) is int and x.get('environment')=='github-pages' for x in recent),
              'unexpected deployment in the Pages receipt window')
    def confirm(row):
        items=read(f"deployments/{row['id']}/statuses?per_page=1")
        gate.need(isinstance(items,list) and len(items)<=1,'invalid status read')
        status=items[0] if items else {}
        phase=status.get('state')
        gate.need(phase in {'success','failure','inactive','error'},'a recent deployment is not terminal')
        return (phase,row['id'],gate.deployment_status_run(status))
    with ThreadPoolExecutor(max_workers=5) as worker:
        head=tuple(worker.map(confirm,recent))
    gate.need(head[0]==old.EXPECTED_OLD,'latest receipt is not the known failed baseline')
    return head

def file_probe(files, request):
    expected={**{path:(200,digest) for path,digest in files.items()},
              '/test/':(404,None),'/test/index.html':(404,None)}
    def observe(pair):
        path,(wanted,digest)=pair
        try:
            status,sha=request(path)
        except (TimeoutError,OSError,old.subprocess.SubprocessError):
            return path,False,'transport-error'
        return path,(status==wanted and (digest is None or sha==digest)),str(status)
    with ThreadPoolExecutor(max_workers=5) as pool:
        return list(pool.map(observe,expected.items()))

def diagnostics(files, request, read, workflows, own=None):
    # Run verified read-only measurements independently. A provider error does
    # not hide the live result, but neither observation can authorize a write.
    def control():
        before=deployment_window(read)
        workflow_is_clear(read,workflows or publishing_workflow_ids(read),own)
        gate.need(read('git/ref/heads/main')['object']['sha']==old.pins.COMMIT,'main moved')
        return before
    before=None
    try:
        before=control()
        provider={'before':True,'after':False}
    except (ValueError,TimeoutError,OSError,old.subprocess.SubprocessError) as error:
        provider={'before':False,'after':False,'reason':type(error).__name__}
        if isinstance(error,ValueError):provider['detail']=str(error)
    observed=file_probe(files,request)
    if before is not None:
        try:
            gate.need(control()==before,'deployment changed between the two reads')
            provider['after']=True
        except (ValueError,TimeoutError,OSError,old.subprocess.SubprocessError) as error:
            provider['reason']=type(error).__name__
            if isinstance(error,ValueError):provider['detail']=str(error)
    return {'provider':provider,'passed':sum(ok for _,ok,_ in observed),
            'checked':len(observed),'unverified':[(path,status) for path,ok,status in observed if not ok],
            'ok':provider['before'] and provider['after'] and all(ok for _,ok,_ in observed),
            'writeAuthorizedByThisCheck':False}

def no_other_active_actions(read, own):
    # Refuse publication while any other repo action is queued/running; do
    # not depend on a provider-private workflow path or display name.
    gate.need(type(own.get('id')) is int and own['id']>0,'missing exact current inspection ID')
    for status in sorted(ACTIVE):
        data=read(f'actions/runs?status={status}&per_page=25')
        runs=data.get('workflow_runs') if isinstance(data,dict) else None
        gate.need(isinstance(runs,list) and len(runs)==data.get('total_count')<=25,
                  f'incomplete current {status} view')
        for run in runs:
            gate.need(run.get('id')==own['id'] and run.get('head_sha')==own.get('head_sha') and
                      run.get('workflow_id')==own.get('workflow_id') and
                      run.get('head_branch')==gate.REF.removeprefix('refs/heads/') and
                      run.get('event')=='workflow_dispatch' and run.get('run_attempt')==1,
                      f'another repository workflow is {status}; do not publish')

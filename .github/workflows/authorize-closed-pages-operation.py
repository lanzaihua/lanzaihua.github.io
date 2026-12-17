"""Fail-closed dispatcher for one static page. No account setting or backend access."""
import json, os, sys, time, re, subprocess
from pathlib import Path
from importlib.util import spec_from_file_location,module_from_spec
here=Path(__file__).resolve().parent
spec=spec_from_file_location('published_guard',here/'authorize-pages-operation.py')
gate=module_from_spec(spec)
spec.loader.exec_module(gate)
need=gate.need

def valid_approval_target(env, lease):
    # An already-issued authorization can use a known provider run ID.
    # To authorize BEFORE dispatch, bind the exact workflow sequence, actor,
    # and a distinct non-secret ticket. This never replaces the protected lease.
    op=env.get('OPERATION')
    if lease.get('operation')!=op or lease.get('commit')!=env.get('GITHUB_SHA') or lease.get('mode')!='static-closed-only':
        return False
    if lease.get('run') is not None:
        return type(lease.get('run')) is int and str(lease['run'])==env.get('GITHUB_RUN_ID')
    expected=lease.get('reservedRunNumber')
    ticket=lease.get('publicDispatchTicket','')
    actor=lease.get('expectedActor','')
    return (type(expected) is int and expected>0 and str(expected)==env.get('GITHUB_RUN_NUMBER') and
            re.fullmatch('[a-f0-9]{32}',ticket) is not None and ticket==env.get('CLOSED_DISPATCH_TICKET') and
            re.fullmatch('[a-zA-Z0-9][a-zA-Z0-9-]{0,38}',actor) is not None and
            actor==env.get('GITHUB_ACTOR')==env.get('GITHUB_TRIGGERING_ACTOR') and
            env.get('GITHUB_EVENT_NAME')=='workflow_dispatch')

def pinned_publication_matches(provider, lease, env, original):
    actor=lease.get('expectedActor')
    return (type(lease.get('ownedPublishRunNumber')) is int and lease['ownedPublishRunNumber']>0 and
            isinstance(actor,str) and actor and provider.get('id')==original and
            provider.get('run_number')==lease['ownedPublishRunNumber'] and
            provider.get('workflow_id')==393135586 and provider.get('head_sha')==env.get('GITHUB_SHA') and
            provider.get('head_branch')==gate.REF.removeprefix('refs/heads/') and
            provider.get('event')=='workflow_dispatch' and provider.get('run_attempt')==1 and
            provider.get('actor',{}).get('login')==actor)

def provider_watch_matches(env,recovery,publish_lease,batch,api):
    run=recovery.get('watchRun')
    number=recovery.get('watchRunNumber')
    pub_number=int(env['GITHUB_RUN_NUMBER'])
    if not (type(run) is int and run>0 and run!=int(env['GITHUB_RUN_ID']) and
            type(number) is int and number+1==pub_number):
        return False
    try:
        restore=json.loads(env.get('APPROVED_RESTORE_LEASE') or '{}')
    except (TypeError, ValueError):
        return False
    cutoff=publish_lease['window']['end']
    observed_at=restore.get('observedAt')
    ticket=restore.get('publicDispatchTicket')
    if not (restore.get('window')==publish_lease['window'] and
            restore.get('operation')=='restore' and restore.get('mode')=='static-closed-only' and
            restore.get('commit')==env.get('GITHUB_SHA')==restore.get('ownedPublishCommit') and
            restore.get('reservedRunNumber')==number and restore.get('run') in (None,run) and
            restore.get('ownedPublishRunNumber')==pub_number and
            restore.get('ownedPublishRun') in (None,int(env['GITHUB_RUN_ID'])) and
            restore.get('expectedActor')==env.get('GITHUB_ACTOR') and
            type(observed_at) is int and publish_lease['window']['start']-300<=observed_at<=publish_lease['observedAt'] and
            restore.get('observedDeploymentId') is None and
            isinstance(ticket,str) and re.fullmatch('[a-f0-9]{32}',ticket) and
            ticket!=env.get('CLOSED_DISPATCH_TICKET') and
            all(restore.get(k)==batch[k] for k in ('baselineManifest','candidateManifest','testIndexSha256'))):
        return False
    row=api('actions/runs/'+str(run))
    if not (row.get('id')==run and row.get('run_number')==number and
            row.get('workflow_id')==393135586 and row.get('head_sha')==env.get('GITHUB_SHA') and
            row.get('head_branch')==gate.REF.removeprefix('refs/heads/') and
            row.get('event')=='workflow_dispatch' and row.get('run_attempt')==1 and
            row.get('actor',{}).get('login')==env.get('GITHUB_ACTOR') and row.get('status')=='in_progress'):
        return False
    jobs=api('actions/runs/'+str(run)+'/jobs?per_page=30')
    if not (type(jobs.get('total_count')) is int and 0<jobs['total_count']<=30):
        return False
    watch=[j for j in jobs.get('jobs',[]) if j.get('name')=='rollback-watch']
    if len(watch)!=1 or watch[0].get('status')!='in_progress' or watch[0].get('run_id')!=run:
        return False
    steps={s.get('name'):s for s in watch[0].get('steps',[])}
    return (steps.get('Arm independent rollback against verified closed site',{}).get('conclusion')=='success' and
            steps.get(f'Watch closed Pages through cutoff {cutoff} for publish {pub_number} ticket {ticket}',{}).get('status')=='in_progress')

def validate(env, b, lease, now, active, root, test, alias, read_publisher=None, provider_api=None):
    need(env.get('GITHUB_REPOSITORY')==gate.REPO and env.get('GITHUB_REF')==gate.REF and env.get('GITHUB_RUN_ATTEMPT')=='1','wrong workflow scope')
    need(b.get('strictlyClosed') is True and b.get('noBackendOrAccountAccess') is True and b.get('testOnly')==['test/index.html'],'not static closed-only')
    op=env.get('OPERATION')
    run=int(env['GITHUB_RUN_ID'])
    need(valid_approval_target(env,lease),'wrong ephemeral approval')
    need(all(re.fullmatch('[a-f0-9]{64}',b.get(k,'')) and lease.get(k)==b[k] for k in ('baselineManifest','candidateManifest','testIndexSha256')),
         'scope does not match frozen archive')
    window=lease.get('window',{}); start,end=window.get('start'),window.get('end')
    observed_at=lease.get('observedAt')
    need(type(start) is int and type(end) is int and 0<end-start<=900 and
         type(observed_at) is int and observed_at<=now,'stale or unbounded approval')
    need(type(active.get('id')) is int and active.get('id')>0 and active.get('pending')==[],
         'active or pending deployment changed')
    if op=='publish':
        need(now-180<=observed_at and active['id']==lease.get('observedDeploymentId'),
             'publish baseline receipt no longer matches')
        need(start<=now<end and end-now>=90,'opening has no safe time left')
        need(root==(200,gate.HOME) and test[0]==404 and alias[0]==404,'current public baseline not confirmed')
        recovery=lease.get('independentRecovery',{})
        need(recovery.get('baselineManifest')==b['baselineManifest'] and callable(provider_api) and
             provider_watch_matches(env,recovery,lease,b,provider_api),
             'independent rollback has no live provider-verified watcher')
        return op
    need(op=='restore' and start<=now<=end+600 and observed_at>=start-300 and
         (now>=end or lease.get('earlyRestore') is True),'restore is outside its bounded authorization')
    # A prearmed independent recovery cannot know its future deployment row ID.
    # With no fixed ID, the provider-verified active publish run below is required.
    if lease.get('observedDeploymentId') is not None:
        need(active['id']==lease['observedDeploymentId'],'active deployment changed')
    original=env.get('ORIGINAL_PUBLISH_RUN','')
    need(re.fullmatch('[1-9][0-9]*',original) and int(original)!=run and int(original)==active.get('releaseRun') and
         active.get('sha')==lease.get('ownedPublishCommit')==env.get('GITHUB_SHA'),
         'not our exact prior publishing run')
    if lease.get('ownedPublishRun') is None:
        need(callable(read_publisher) and pinned_publication_matches(read_publisher(int(original)),lease,env,int(original)),
             'creator or reserved publishing run did not match')
    else:
        need(int(original)==lease['ownedPublishRun'],'publisher run ID did not match')
    expected=(200,b['testIndexSha256'])
    # Recovery must still work if the owned release is active but its routes
    # are broken or an edge is serving a cached 404. A different live 200,
    # redirect, or other unexpected response is conflicting evidence.
    def compatible(view):
        return view==expected or view[0] in (None,404,500,502,503,504)
    need(compatible(test) and compatible(alias),'public response conflicts with owned test page')
    return op

def main():
    env=os.environ
    b=json.loads((here/'closed-rehearsal.json').read_text())
    roots=gate.baseline_urls(Path(env['VERIFIED_BASELINE_DIR']),b)
    if sys.argv[1:] in (['post-publish'],['post-restore']):
        gate.verify_live(sys.argv[1].removeprefix('post-'),b,expected_root=roots)
        return
    lease_key={'publish':'APPROVED_PUBLISH_LEASE','restore':'APPROVED_RESTORE_LEASE'}.get(env.get('OPERATION'))
    need(lease_key,'invalid operation')
    lease=json.loads(env.get(lease_key) or '{}')
    expected_main=b.get('mainCommit','')
    need(re.fullmatch('[a-f0-9]{40}',expected_main) and gate.api('git/ref/heads/main').get('object',{}).get('sha')==expected_main,'main moved')
    owner=(int(env['GITHUB_RUN_ID']),env['GITHUB_SHA'])
    before=gate.deployments(*owner)
    def observe_public(path):
        try:
            return gate.public(path)
        except subprocess.CalledProcessError as error:
            if env['OPERATION']=='restore' and error.returncode==28:
                return None, None  # Not evidence of success; verify after restore.
            raise
    public=tuple(observe_public(p) for p in ('/','/test/','/test/index.html'))
    if env['OPERATION']=='publish':
        gate.verify_root_files(roots)
    after=gate.deployments(*owner)
    need(before==after,'deployment changed during read')
    approved=validate(env,b,lease,int(time.time()),after,*public,read_publisher=lambda n:gate.api("actions/runs/"+str(n)),provider_api=gate.api)
    with open(env['GITHUB_OUTPUT'],'a') as out:
        out.write('action='+approved+'\n')

if __name__=='__main__':
    main()

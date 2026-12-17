"""Fail-closed dispatcher for one static page. No account setting or backend access."""
import json, os, sys, time, re
from pathlib import Path
from importlib.util import spec_from_file_location,module_from_spec
here=Path(__file__).resolve().parent
spec=spec_from_file_location('published_guard',here/'authorize-pages-operation.py')
gate=module_from_spec(spec)
spec.loader.exec_module(gate)
need=gate.need

def validate(env, b, lease, now, active, root, test, alias):
    need(env.get('GITHUB_REPOSITORY')==gate.REPO and env.get('GITHUB_REF')==gate.REF and env.get('GITHUB_RUN_ATTEMPT')=='1','wrong workflow scope')
    need(b.get('strictlyClosed') is True and b.get('noBackendOrAccountAccess') is True and b.get('testOnly')==['test/index.html'],'not static closed-only')
    op=env.get('OPERATION')
    run=int(env['GITHUB_RUN_ID'])
    need(lease.get('operation')==op and lease.get('run')==run and lease.get('commit')==env.get('GITHUB_SHA') and
         lease.get('mode')=='static-closed-only','wrong ephemeral approval')
    need(all(re.fullmatch('[a-f0-9]{64}',b.get(k,'')) and lease.get(k)==b[k] for k in ('baselineManifest','candidateManifest','testIndexSha256')),
         'scope does not match frozen archive')
    window=lease.get('window',{}); start,end=window.get('start'),window.get('end')
    observed_at=lease.get('observedAt')
    need(type(start) is int and type(end) is int and 0<end-start<=900 and
         type(observed_at) is int and now-180<=observed_at<=now,'stale or unbounded approval')
    need(type(active.get('id')) is int and active.get('id')==lease.get('observedDeploymentId') and active.get('pending')==[],
         'active or pending deployment changed')
    if op=='publish':
        need(start<=now<end and end-now>=90,'opening has no safe time left')
        need(root==(200,gate.HOME) and test[0]==404 and alias[0]==404,'current public baseline not confirmed')
        recovery=lease.get('independentRecovery',{})
        need(recovery.get('verified') is True and recovery.get('survivesPublishingRunner') is True and
            recovery.get('baselineManifest')==b['baselineManifest'] and recovery.get('owner') and recovery.get('owner')!=str(run),
            'independent rollback is not demonstrably available')
        return op
    need(op=='restore' and start<=now and (now>=end or lease.get('earlyRestore') is True),'restore is not yet authorized')
    original=env.get('ORIGINAL_PUBLISH_RUN','')
    need(re.fullmatch('[1-9][0-9]*',original) and int(original)!=run and int(original)==lease.get('ownedPublishRun')==active.get('releaseRun') and
         active.get('sha')==lease.get('ownedPublishCommit')==env.get('GITHUB_SHA'),
         'not our exact prior publishing run')
    expected=(200,b['testIndexSha256'])
    need(test==expected and alias==expected,'unable to confirm our test page')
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
    public=(gate.public('/'),gate.public('/test/'),gate.public('/test/index.html'))
    if env['OPERATION']=='publish':
        gate.verify_root_files(roots)
    after=gate.deployments(*owner)
    need(before==after,'deployment changed during read')
    approved=validate(env,b,lease,int(time.time()),after,*public)
    with open(env['GITHUB_OUTPUT'],'a') as out:
        out.write('action='+approved+'\n')

if __name__=='__main__':
    main()

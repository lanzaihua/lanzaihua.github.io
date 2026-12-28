"""Review-only guarded dispatch for a single test overlay; never issues writes itself."""
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time

REPO = 'lanzaihua/lanzaihua.github.io'
REF = 'refs/heads/review/notebook-main-acceptance'
BASE = 'https://lanzaihua.github.io'
HOME = 'f3813d0cb0d71a73a17e42c9b839eb6f59118a3a359f0316e040114923ee03e9'
def need(v, why):
    if not v:
        raise ValueError(why)
def api(path):
    return json.loads(subprocess.check_output(['gh', 'api', 'repos/'+REPO+'/'+path], timeout=12))
def public(path):
    r = subprocess.run(['curl','--silent','--show-error','--max-time','10','--proto','=https',
        '--header','Cache-Control: no-cache, max-age=0','--header','Pragma: no-cache',
        '--max-filesize','67108864','--write-out','%{http_code}', BASE+path], check=True, capture_output=True, timeout=12)
    return int(r.stdout[-3:]), hashlib.sha256(r.stdout[:-3]).hexdigest()
def check(env, batch, lease, now, active, home, entry):
    need(env['GITHUB_REPOSITORY']==REPO and env['GITHUB_REF']==REF and env['GITHUB_RUN_ATTEMPT']=='1', 'wrong workflow context')
    need(lease.get('operation')==env['OPERATION'] and lease.get('commit')==env['GITHUB_SHA'] and lease.get('run')==int(env['GITHUB_RUN_ID']), 'wrong scoped lease')
    need(lease.get('batch')==batch.get('batch') and re.fullmatch(r'[0-9a-f]{8}',batch.get('batch','')), 'wrong batch')
    need(lease.get('baselineArchiveSha256')==batch.get('baselineArchiveSha256') and lease.get('testArchiveSha256')==batch.get('testArchiveSha256') and
         all(re.fullmatch(r'[0-9a-f]{64}',batch.get(k,'')) for k in ('baselineArchiveSha256','testArchiveSha256','testIndexSha256')), 'wrong same-run package hashes')
    start,end=batch['start'],batch['end']
    need(isinstance(start,int) and isinstance(end,int) and 0<end-start<=900 and lease.get('start')==start and lease.get('end')==end, 'wrong window')
    need(now-180<=lease.get('observedAt',-1)<=now, 'expired observation')
    need(isinstance(active.get('id'),int) and active.get('id')==lease.get('observedDeploymentId') and active.get('pending')==[], 'deployment changed or pending')
    if env['OPERATION']=='publish':
        need(home==(200,HOME), 'live homepage differs from verified baseline')
        need(start-300<=now<start and entry[0]==404 and lease.get('closedOutsideWindow') is True, 'not a clean bounded opening')
        need(lease.get('independentRollbackReady') is True and lease.get('proxyAndWorkerAligned') is True and
             lease.get('recoveryOwner') and lease['recoveryOwner']!=str(lease['run']), 'recovery or Cloudflare route is not proven')
        return 'publish'
    early = lease.get('emergencyRestore') is True and start-300<=now<end
    need(env['OPERATION']=='restore' and (now>=end or early) and lease.get('proxyClosed') is True, 'rollback scope or cutoff invalid')
    need(re.fullmatch(r'[1-9][0-9]*',env.get('ORIGINAL_PUBLISH_RUN','')) and
         active.get('releaseRun')==int(env['ORIGINAL_PUBLISH_RUN'])==lease.get('ownedPublishRun') and
         active.get('sha')==lease.get('ownedPublishCommit') and entry==(200,batch['testIndexSha256']), 'not our live test overlay')
    return 'restore'
def deployment_status_run(status):
    # deploy-pages can emit the same Pages ID for separate artifacts built
    # from the same commit. Only the GitHub Actions run link distinguishes them.
    url=status.get('log_url','')
    match=re.fullmatch(r'https://github\.com/'+re.escape(REPO)+r'/actions/runs/([1-9][0-9]*)(?:/job/[1-9][0-9]*)?/?',url)
    return int(match[1]) if match else None

def deployments(owner_run=None, owner_sha=None):
    ds=api('deployments?environment=github-pages&per_page=30')
    need(isinstance(ds,list) and ds and len(ds)<=30, 'cannot establish recent deployment order')
    active=None
    pending=[]
    def statuses_for(d):
        need(type(d.get('id')) is int and d['id']>0,'bad deployment id')
        return api('deployments/'+str(d['id'])+'/statuses?per_page=1')
    with ThreadPoolExecutor(max_workers=8) as pool: statuses_list=list(pool.map(statuses_for,ds))
    for d,statuses in zip(ds,statuses_list):
        newest=statuses[0] if statuses else {}
        state=newest.get('state')
        if state in ('error','failure','inactive'):
            continue
        if state in ('queued','pending','in_progress',None):
            # GitHub may register the protected job itself before it starts.
            # Exclude only a provider-linked record from this exact workflow
            # run and ref. A pending record without that evidence still blocks.
            if not (isinstance(owner_run,int) and owner_run>0 and
                    re.fullmatch(r'[a-f0-9]{40}',owner_sha or '') and
                    deployment_status_run(newest)==owner_run and d.get('sha')==owner_sha and
                    d.get('ref') in (REF,REF.removeprefix('refs/heads/'))):
                pending.append(d['id'])
            continue
        need(state=='success','unexpected deployment status')
        if active is None:
            active={'id':d['id'],'sha':d.get('sha'),'releaseRun':deployment_status_run(newest)}
    need(active is not None,'could not establish active deployment')
    return {**active,'pending':pending}
def baseline_urls(baseline, batch):
    need(baseline.is_dir(), 'verified baseline directory is missing')
    files = {}
    for item in baseline.rglob('*'):
        if item.is_file():
            path = item.relative_to(baseline).as_posix()
            need(not item.is_symlink() and not path.startswith('test/'), 'unsafe baseline path')
            with item.open('rb') as stream:
                files[path] = hashlib.file_digest(stream, 'sha256').hexdigest()
    manifest = hashlib.sha256(json.dumps(sorted(files.items()), ensure_ascii=False,
                                            separators=(',', ':')).encode()).hexdigest()
    need(len(files)==15 and files.get('index.html')==HOME and manifest==batch.get('baselineManifest'),
         'baseline verification digest mismatch')
    return {'/' if name=='index.html' else '/'+quote(name, safe='/'): digest
            for name, digest in files.items()}

def verify_root_files(expected, request=public):
    def read_with_timeout_retry(path):
        # The hosted outbound network can time out one request while subsequent
        # requests succeed. Retry only that transport failure, never bad bytes
        # or an HTTP response (including redirects). A second timeout fails closed.
        try:
            return request(path)
        except subprocess.CalledProcessError as error:
            if error.returncode != 28:  # curl operation timeout
                raise
        return request(path)
    with ThreadPoolExecutor(max_workers=6) as pool:
        responses = pool.map(read_with_timeout_retry, expected)
        for (path, digest), (code, read_digest) in zip(expected.items(), responses, strict=True):
            need(code!=200 or digest==read_digest, 'public baseline digest changed: '+path)
            if code!=200:
                raise OSError('public baseline unavailable: '+path)

def verify_live(operation, batch, request=public, sleep=time.sleep, clock=time.monotonic, expected_root=None):
    """Check actual public bytes, not only the deploy action's receipt."""
    need(operation in ('publish','restore'), 'unknown public check')
    expected = (200,batch['testIndexSha256']) if operation=='publish' else None
    deadline=clock()+55
    consecutive=0
    while clock()<deadline:
        try:
            home,entry=request('/'),request('/test/')
            alias=request('/test/index.html') if expected_root is not None else entry
            if expected_root is not None:
                verify_root_files(expected_root, request)
        except (subprocess.SubprocessError, OSError):
            consecutive=0
        else:
            # A changed root is never a CDN propagation success.
            need(home[0]!=200 or home[1]==HOME, 'public homepage digest changed')
            good=home==(200,HOME) and (entry==expected and alias==expected if expected else entry[0]==404 and alias[0]==404)
            consecutive=consecutive+1 if good else 0
            if consecutive==2:
                return
        sleep(2)
    raise ValueError('deploy action completed, but public Pages state was not verified')

def main():
    env=os.environ
    batch=json.loads(Path(__file__).resolve().with_name('batch.json').read_text())
    expected_root=baseline_urls(Path(env['VERIFIED_BASELINE_DIR']), batch)
    if sys.argv[1:] in (['post-publish'],['post-restore']):
        verify_live(sys.argv[1].removeprefix('post-'),batch,expected_root=expected_root)
        return
    lease_variable={'publish':'APPROVED_PUBLISH_LEASE','restore':'APPROVED_RESTORE_LEASE'}.get(env.get('OPERATION'))
    need(lease_variable is not None,'unknown operation')
    lease=json.loads(env.get(lease_variable) or '{}')
    owner=(int(env['GITHUB_RUN_ID']),env['GITHUB_SHA'])
    expected_main=batch.get('mainCommit')
    need(re.fullmatch(r'[a-f0-9]{40}',expected_main or '') and api('git/ref/heads/main').get('object',{}).get('sha')==expected_main,'main commit moved')
    before=deployments(*owner)
    home=public('/')
    entry=public('/test/')
    # A known overlay with bad root bytes is exactly what restore fixes.
    # Its exact live identity (deployment, commit and QA entry) is still required.
    if env['OPERATION']=='publish':
        verify_root_files(expected_root)
    after=deployments(*owner)
    need(before==after,'deployment changed during observation')
    action=check(env,batch,lease,int(time.time()),after,home,entry)
    with open(env['GITHUB_OUTPUT'],'a') as output:
        output.write('action='+action+'\n')
if __name__=='__main__':
    main()


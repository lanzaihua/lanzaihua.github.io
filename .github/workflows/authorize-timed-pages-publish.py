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

gate=importlib.import_module('authorize-pages-operation')
restore=importlib.import_module('authorize-timed-pages-restore')
PROXY='https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev'
ROUTES=(
 ('account/signup-proof','POST','content-type'),('account/register','POST','content-type'),
 ('account/login','POST','content-type'),('account/change-password','POST','authorization,content-type'),
 ('auth/logout','POST','authorization'),('notebook/meta','GET','authorization'),
 ('notebook/state','GET','authorization'),('notebook/state','PUT','authorization,content-type'),
 ('notebook/import','PUT','authorization,content-type'))

def verify_options_probe(response, method, headers):
    rows=response.decode('latin1').replace('\r\n','\n').split('\n',1)
    if not re.fullmatch(r'HTTP/\d(?:\.\d)? 204(?: .*)?',rows[0]): return False
    fields={}
    for line in rows[1].split('\n'):
        if not line: break
        key,sep,val=line.partition(':')
        if not sep: return False
        fields.setdefault(key.strip().lower(),[]).append(val.strip())
    return (fields.get('access-control-allow-origin')==[gate.BASE] and
            fields.get('access-control-allow-methods')==[method] and
            [','.join(sorted(item.strip().lower() for item in row.split(',')))
             for row in fields.get('access-control-allow-headers',[])]==[headers] and
            not set(fields)&{'location','set-cookie','access-control-allow-credentials','x-notebook-qa-batch'})

def probe(route):
    path,method,headers=route
    raw=subprocess.check_output(['curl','--silent','--show-error','--suppress-connect-headers','--max-time','9',
        '--proto','=https','--header','Cache-Control: no-cache','-X','OPTIONS','-D','-','-o','/dev/null','-H','Origin: '+gate.BASE,
        '-H','Access-Control-Request-Method: '+method,'-H','Access-Control-Request-Headers: '+headers,PROXY+'/v1/'+path],timeout=11)
    return verify_options_probe(raw,method,headers)

def watch_is_armed(env, run, jobs, lease, rollback, batch, now):
    number=int(env['GITHUB_RUN_NUMBER'])
    actor=env['GITHUB_ACTOR']
    commit=env['GITHUB_SHA']
    windowFields=('start','end','batch','baselineManifest','candidateManifest','testIndexSha256')
    def match(x): return all(x.get(k)==batch[k] for k in windowFields)
    if not (batch['start']<=now<=batch['end']-180 and
            lease.get('mode')=='timed-dynamic-publish-only' and
            lease.get('publishNumber')==number and lease.get('watchNumber')==number-1 and
            rollback.get('mode')=='timed-dynamic-restore-only' and
            rollback.get('watchNumber')==number-1 and rollback.get('publishNumber')==number and
            type(lease.get('baselineDeployment')) is int and lease.get('baselineDeployment')==rollback.get('baselineDeployment') and
            rollback.get('actor')==actor==lease.get('actor')==env.get('GITHUB_TRIGGERING_ACTOR') and
            rollback.get('commit')==commit==lease.get('commit') and match(lease) and match(rollback)):
        return False
    rid=lease.get('watchRun')
    if not (type(rid) is int and rid>0 and rid!=int(env['GITHUB_RUN_ID']) and
            run.get('id')==rid and run.get('run_number')==number-1 and run.get('workflow_id')==restore.WORKFLOW and
            run.get('event')=='workflow_dispatch' and run.get('run_attempt')==1 and
            run.get('head_branch')==gate.REF.removeprefix('refs/heads/') and run.get('head_sha')==commit and
            run.get('actor',{}).get('login')==actor and run.get('status')=='in_progress'):
        return False
    package=[x for x in jobs if x.get('name')=='package']
    if len(package)!=1 or package[0].get('run_id')!=rid or package[0].get('status')!='completed' or package[0].get('conclusion')!='success':
        return False
    watch=[x for x in jobs if x.get('name')=='rollback-watch']
    if len(watch)!=1 or watch[0].get('run_id')!=rid or watch[0].get('status')!='in_progress': return False
    steps={s.get('name'):s for s in watch[0].get('steps',[])}
    return (steps.get(f"Arm exact timed overlay recovery for Pages {lease['baselineDeployment']} and cutoff {batch['end']}",{}).get('conclusion')=='success' and
            steps.get('Wait for owned release to reach terminal state',{}).get('status')=='in_progress')

def main():
    env=os.environ
    b=json.loads(Path(__file__).with_name('batch.json').read_text())
    roots=gate.baseline_urls(Path(env['VERIFIED_BASELINE_DIR']),b)
    if sys.argv[1:]==['verify-published']:
        gate.verify_live('publish',b,expected_root=roots)
        return
    need=gate.need
    need(env['GITHUB_REPOSITORY']==gate.REPO and env['GITHUB_REF']==gate.REF and
         env['GITHUB_RUN_ATTEMPT']=='1' and env['GITHUB_EVENT_NAME']=='workflow_dispatch', 'wrong workflow scope')
    lease=json.loads(env['APPROVED_TIMED_PUBLISH_LEASE'])
    rollback=json.loads(env['APPROVED_TIMED_RESTORE_LEASE'])
    owner=(int(env['GITHUB_RUN_ID']),env['GITHUB_SHA'])
    watch_id=lease['watchRun']
    need(type(watch_id) is int and watch_id>0, 'missing independent watch run ID')
    def watch_ready():
        run=gate.api('actions/runs/'+str(watch_id))
        jobs=gate.api('actions/runs/'+str(watch_id)+'/jobs?per_page=30')
        return jobs.get('total_count')==len(jobs.get('jobs',[])) and watch_is_armed(env,run,jobs['jobs'],lease,rollback,b,int(time.time()))
    need(watch_ready(),'protected independent recovery is not currently armed')
    baseline=gate.deployments(*owner)
    need(type(lease.get('baselineDeployment')) is int and baseline['id']==lease['baselineDeployment'] and
         baseline['pending']==[] and gate.api('git/ref/heads/main')['object']['sha']==b['mainCommit'],
         'unexpected main, active Pages, or pending deploy')
    watch=importlib.import_module('watch-timed-pages-overlay')
    watch.verify_batch_baseline(b,baseline)
    need(gate.public('/test/')[0]==404 and gate.public('/test/index.html')[0]==404,'public test overlay already exists')
    gate.verify_root_files(roots)
    with ThreadPoolExecutor(max_workers=6) as pool:
        need(all(pool.map(probe,ROUTES)),'isolated backend preflight not ready on all routes')
    need(watch_ready() and gate.deployments(*owner)==baseline,'independent recovery or Pages baseline changed')
    with open(env['GITHUB_OUTPUT'],'a') as out: out.write('action=publish\n')

if __name__=='__main__': main()

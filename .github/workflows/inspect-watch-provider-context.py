"""Read-only diagnostic of GitHub workflow context. No secret lease or Pages API."""
import json,os,subprocess
from datetime import datetime
REPO='lanzaihua/lanzaihua.github.io'
REF='refs/heads/review/notebook-main-acceptance'
WORKFLOW=393135586
OLD_WATCH=50730294174
OLD_PUBLISH=50731967043
OLD_SHA='9943a0951001c35c6d913f92116ce89b74f22c0e'
FAILED_AT='2026-12-21T05:01:11Z'
def ts(v):return datetime.fromisoformat(v.replace('Z','+00:00')).timestamp()
def api(path):
 if not path.startswith('actions/runs/'):raise ValueError('read only run paths')
 return json.loads(subprocess.check_output(['gh','api','repos/'+REPO+'/'+path],timeout=12))
def context_checks(e,current):
 return {
  'repository':e.get('GITHUB_REPOSITORY')==REPO,
  'ref':e.get('GITHUB_REF')==REF,
  'event':e.get('GITHUB_EVENT_NAME')==current.get('event')=='workflow_dispatch',
  'run-id':str(current.get('id'))==e.get('GITHUB_RUN_ID'),
  'run-number':str(current.get('run_number'))==e.get('GITHUB_RUN_NUMBER'),
  'run-attempt':str(current.get('run_attempt'))==e.get('GITHUB_RUN_ATTEMPT')=='1',
  'commit':current.get('head_sha')==e.get('GITHUB_SHA'),
  'branch':current.get('head_branch')==REF.removeprefix('refs/heads/'),
  'actor':e.get('GITHUB_ACTOR')==current.get('actor',{}).get('login')=='lanzaihua',
  'triggering-actor':e.get('GITHUB_TRIGGERING_ACTOR')==current.get('triggering_actor',{}).get('login')=='lanzaihua',
  'workflow-id':current.get('workflow_id')==WORKFLOW,
  'provider-run-active':current.get('status')=='in_progress'
 }
def historic_checks(w,p,rows):
 def same(x,n):return x.get('run_number')==n and x.get('workflow_id')==WORKFLOW and x.get('head_sha')==OLD_SHA and x.get('head_branch')==REF.removeprefix('refs/heads/') and x.get('run_attempt')==1 and x.get('actor',{}).get('login')=='lanzaihua' and x.get('triggering_actor',{}).get('login')=='lanzaihua'
 jobs=rows.get('jobs',[]);pk=[x for x in jobs if x.get('name')=='package'];watch=[x for x in jobs if x.get('name')=='rollback-watch'];observer=[x for x in jobs if x.get('name')=='observe-isolated-account-window']
 at=ts(FAILED_AT)
 checks={'watch-identity':w.get('id')==OLD_WATCH and same(w,144),'publish-identity':p.get('id')==OLD_PUBLISH and same(p,145),
  'job-inventory':rows.get('total_count')==len(jobs),'watch-unique':len(watch)==1,'package-unique':len(pk)==1,'observer-unique':len(observer)==1}
 if len(pk)==1:checks['package-complete-at-failure']=pk[0].get('conclusion')=='success' and ts(pk[0]['completed_at'])<=at
 if len(watch)==1:
  st={x['name']:x for x in watch[0].get('steps',[])}
  arm=st.get('Arm exact timed overlay recovery for Pages 8707212561 and cutoff 1797833100',{})
  wait=st.get('Wait for owned release to reach terminal state',{})
  checks['arm-before-failure']=arm.get('conclusion')=='success' and ts(arm['completed_at'])<=at
  checks['wait-spans-failure']=wait.get('conclusion')=='success' and ts(wait['started_at'])<=at<ts(wait['completed_at'])
 if len(observer)==1:
  step=[x for x in observer[0].get('steps',[]) if x.get('name')=='Verify exact public route and signup proof POST without credentials']
  checks['observer-before-failure']=len(step)==1 and step[0].get('conclusion')=='success' and ts(step[0]['completed_at'])<=at
 return checks
def main():
 e=os.environ
 if e.get('GITHUB_REPOSITORY')!=REPO or e.get('GITHUB_REF')!=REF:raise ValueError('wrong context')
 current=api('actions/runs/'+e['GITHUB_RUN_ID'])
 c=context_checks(e,current)
 h=historic_checks(api('actions/runs/'+str(OLD_WATCH)),api('actions/runs/'+str(OLD_PUBLISH)),api('actions/runs/'+str(OLD_WATCH)+'/jobs?per_page=30'))
 print(json.dumps({'currentContext':c,'archivedChronology':h,'historicalLiveResponseNotRecorded':True,'readsProtectedLease':False,'authorizesDeploy':False}),flush=True)
 # Negative output remains visible, no implicit authorization.
 if not all(c.values()) or not all(h.values()):raise SystemExit(1)
if __name__=='__main__':main()

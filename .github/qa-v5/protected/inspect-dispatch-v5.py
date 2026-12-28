"""Protected read-only exact inspection; no activation or Pages write."""
import importlib,json,os,re,sys,time
from pathlib import Path
s=importlib.import_module('stage-v5');g=importlib.import_module('pages-provider-v5');w=importlib.import_module('watcher-v5');q=importlib.import_module('active-pages-operations');r=importlib.import_module('runner-readers-v5');c=importlib.import_module('cross-run-v5');old=importlib.import_module('v3_manifest_only_quality')
def inspect_quality(gh,run,tree):
 sha=run['head_sha']
 def unique(wid):
  rows=gh(f'actions/workflows/{wid}/runs?head_sha={sha}&event=push&per_page=30');items=rows.get('workflow_runs')
  c.need(type(items) is list and len(items)==rows.get('total_count')==1,'not unique full quality push')
  rid=items[0].get('id');c.need(type(rid) is int and rid>0,'invalid quality run')
  d=gh('actions/runs/'+str(rid));jobs=gh('actions/runs/'+str(rid)+'/jobs?per_page=30')
  c.need(d.get('id')==rid and d.get('head_sha')==sha and d.get('head_commit',{}).get('tree_id')==tree and d.get('head_branch')==c.BRANCH and d.get('workflow_id')==wid and d.get('event')=='push' and d.get('status')=='completed' and d.get('conclusion')=='success' and d.get('run_attempt')==1 and d.get('repository',{}).get('id')==c.REPO_ID and d.get('head_repository',{}).get('id')==c.REPO_ID,'wrong quality run')
  return rid,d,jobs
 rid,d,jobs=unique(old.WORKFLOW_ID);old.verified_full_quality(d,jobs,sha,tree)
 vid,v,jobs=unique(464148415)
 i=c.job(jobs,vid,'inspect','completed','success')
 for name in ('Verify closed V5 candidate and independently pinned old website','Verify V5 timed materialization and fail-closed orchestration','Verify exact closed product regressions and source overlay','Verify exact closed product browser layouts'):
  c.step(i,name,'completed','success')
 return {'general':rid,'v5':vid}
def main():
 e=os.environ;s.restore.runtime(e);raw,digest=s.raw_literal(e);b=json.loads(raw)
 run=g.api('actions/runs/'+e['GITHUB_RUN_ID']);c.ident(run,int(e['GITHUB_RUN_ID']),int(e['GITHUB_RUN_NUMBER']),e['GITHUB_SHA'],e['GITHUB_ACTOR'],'in_progress')
 commit=g.api('git/commits/'+e['GITHUB_SHA']);tree=commit.get('tree',{}).get('sha');g.need(commit.get('sha')==e['GITHUB_SHA'] and c.HEX40.fullmatch(tree or ''),'invalid source tree')
 quality=inspect_quality(g.api,run,tree)
 q.no_other_active_actions(g.api,run)
 before=g.deployments();w.verify_batch_baseline(b,before);w.require_latest_baseline_receipt(before['id'],before,batch=b)
 cf,_=r.cloud_reader(e['NOTEBOOK_QA_READ_ONLY_TOKEN']);out=Path(e['RUNNER_TEMP'])/'notebook-literal-inspection'
 result=s.stage(e,'inspection',e['GITHUB_SHA'],g.api,cf,s.rec.H/'closed-main-template-v5.tar.gz',s.rec.H/'rollback-pages.tar.gz',out,int(time.time()))
 roots=g.baseline_urls(out/'baseline',b);g.verify_live('restore',b,expected_root=roots)
 q.no_other_active_actions(g.api,run)
 g.need(g.api('git/ref/heads/main')['object']['sha']==b['mainCommit'] and g.api('git/ref/heads/'+c.BRANCH)['object']['sha']==e['GITHUB_SHA'] and g.deployments()==before and int(time.time())<b['start']-900,'closed baseline drift or preparation deadline')
 print(json.dumps({'manifestSha256':digest,'qualityRun':quality,'originalFiles':len(roots),'candidateManifest':result['candidateManifest'],'opensNothing':True,'authorizesDeployment':False,'provesMainlandAcceptance':False},sort_keys=True))
if __name__=='__main__':main()

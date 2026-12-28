"""Read-only provider evidence adapter, usable from a separately authorized runner.
No Cloudflare write endpoint, no secret output, no accepting caller-supplied IDs
as evidence. Recovery MUST remain independent of the Cloudflare service.
"""
from pathlib import Path
from datetime import datetime,timezone
import json,re,subprocess,time,importlib.util
from concurrent.futures import ThreadPoolExecutor
s=importlib.util.spec_from_file_location('literal',Path(__file__).resolve().parent.parent/'literal-v5.py')
l=importlib.util.module_from_spec(s);s.loader.exec_module(l)
need=l.req
REPO='lanzaihua/lanzaihua.github.io';REF='review/notebook-main-acceptance'
NAMES={
'journal':('four-subject-notebook-qa-erasure-journal-v2','RECOVERY_JOURNAL_ENABLED'),
'vault':('four-subject-notebook-qa-vault-erasure','QA_VAULT_ERASURE_ENABLED'),
'share':('four-subject-shortlink-qa-isolated','QA_SHORTLINK_ENABLED'),
'account':('four-subject-notebook-human-check','QA_FULL_PRODUCT_ENABLED'),
'rollback':('four-subject-notebook-qa-close-only','QA_CUTOFF_WATCH_ENABLED'),
'open':('four-subject-notebook-qa-open-only','QA_OPEN_ENABLED')}
EDGE='https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev'
ACCOUNT='6adb16db9467e2c0a0f0dd638c482e1c'
UID=re.compile('[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}')
def active_baseline(gh):
 rows=gh('deployments?environment=github-pages&per_page=30')
 need(isinstance(rows,list) and 0<len(rows)<=30,'no deployment history')
 active=None
 def state(d):
  i=d.get('id');need(type(i) is int and i>0 and d.get('environment')=='github-pages','invalid deployment identity')
  return gh(f'deployments/{i}/statuses?per_page=1')
 with ThreadPoolExecutor(max_workers=8) as pool:statuses=list(pool.map(state,rows))
 for d,states in zip(rows,statuses):
  i=d['id']
  need(isinstance(states,list) and len(states)==1,'missing provider deployment state')
  st=states[0];status=st.get('state')
  need(status not in ('queued','pending','in_progress'),'unrelated pending Pages deployment')
  need(status in ('success','failure','error','inactive'),'unknown provider deployment state')
  if status=='success' and active is None:
   u=re.fullmatch(r'https://github\.com/'+re.escape(REPO)+r'/actions/runs/([1-9][0-9]*)(?:/job/[1-9][0-9]*)?/?',st.get('log_url',''))
   need(u is not None,'unowned Pages success')
   active=dict(id=i,sha=d.get('sha'),releaseRun=int(u[1]))
 need(active is not None,'no active deployment')
 l.check_receipt(active)
 return active
def cloud_closed(cf,preview):
 """cf(path) must perform actual authorized GET and return result only."""
 need(type(preview) is str and UID.fullmatch(preview),'invalid preview id')
 versions={}
 def check(item):
  role,(service,flag)=item
  path=f'/accounts/{ACCOUNT}/workers/scripts/{service}'
  raw=cf(path+'/deployments');rows=raw if isinstance(raw,list) else raw.get('deployments')
  need(isinstance(rows,list) and len(rows)>0,'no active worker deployment')
  active=rows[0].get('versions')
  need(isinstance(active,list) and len(active)==1 and active[0].get('percentage')==100,'split active worker')
  v=active[0].get('version_id');need(type(v) is str and UID.fullmatch(v),'invalid active version')
  data=cf(path+'/versions/'+v)
  bs=data.get('resources',{}).get('bindings',[])
  selected=[x for x in bs if x.get('name')==flag]
  need(data.get('id')==v and len(selected)==1 and selected[0].get('type')=='plain_text' and selected[0].get('text')=='0','worker not closed')
  need(cf(path+'/schedules').get('schedules')==[],'unexpected worker schedule')
  return role,v
 with ThreadPoolExecutor(max_workers=6) as pool:versions=dict(pool.map(check,NAMES.items()))
 need(len(set(versions.values()))==len(NAMES),'ambiguous worker version identities')
 p=f'/accounts/{ACCOUNT}/pages/projects/four-subject-notebook-accounts'
 d=cf(p+'/deployments/'+preview)
 need(d.get('id')==preview and d.get('environment')=='preview' and d.get('aliases')==[EDGE] and d.get('latest_stage',{}).get('status')=='success','wrong closed preview')
 e=d.get('env_vars',{});need(all(e.get(k,{}).get('value')=='0' for k in ('ACCOUNT_GATEWAY_ENABLED','QA_ENABLED','QA_SHORTLINK_ENABLED')),'preview not closed')
 need(set(d.get('services',{}))=={'QA_NOTEBOOK_SERVICE','QA_SHORTLINK'},'wrong preview binding inventory')
 # The observed preview receipt is corroborated by the list, not merely a lookup
 # of a historical deployment ID. Multiple aliases are not silently accepted.
 listing=[]
 # The provider's first page alone is not an exhaustive alias check.
 # cf must return the envelope for this paginated metadata endpoint.
 pages=None;total=None
 for page in range(1,11):
  env=cf(p+'/deployments?per_page=20&page='+str(page))
  items=env.get('result');info=env.get('result_info',{})
  need(type(items) is list and type(info.get('total_count')) is int and type(info.get('total_pages')) is int and info.get('page')==page and info.get('per_page')==20 and info.get('count')==len(items),'incomplete preview pagination')
  if pages is None:pages,total=info['total_pages'],info['total_count']
  need(1<=pages<=10 and 0<total<=200 and (pages,total)==(info['total_pages'],info['total_count']),'preview listing drift or bound')
  listing.extend(items)
  if page==pages:break
 need(len(listing)==total and len({x.get('id') for x in listing})==total,'incomplete or duplicate preview list')
 aliased=[x for x in listing if EDGE in (x.get('aliases') or [])]
 need(len(aliased)==1 and aliased[0].get('id')==preview,'wrong current preview alias')
 return versions,d['id']
def closed_actual(gh,cf,checkout,preview):
 """Read independent evidence at both sides of snapshot; reject drift."""
 def branches():
  return gh('git/ref/heads/main')['object']['sha'],gh('git/ref/heads/'+REF)['object']['sha']
 main,review=branches();need(review==checkout,'wrong review head')
 baseline=active_baseline(gh)
 v,p=cloud_closed(cf,preview)
 need(branches()==(main,review) and active_baseline(gh)==baseline,'GitHub changed')
 v2,p2=cloud_closed(cf,preview);need((v,p)==(v2,p2),'Cloudflare changed')
 return dict(actual_review=review,actual_main=main,actual_baseline=baseline,actual_versions=v,actual_preview=p)

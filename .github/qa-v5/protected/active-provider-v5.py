"""Read-only active isolated provider verification candidate.
Separate full protected approval pins closed AND timed identities; never use
current active values as their own expected identity. No writes.
"""
from pathlib import Path
import importlib,importlib.util,json,re
from concurrent.futures import ThreadPoolExecutor
s=importlib.util.spec_from_file_location('closed',Path(__file__).with_name('closed-provider-v5.py'));c=importlib.util.module_from_spec(s);s.loader.exec_module(c)
l=c.l;need=l.req
AUTH='37f732fa-ce8c-4960-8149-2888ba7f3089';DATA='d0264f84-6ea8-443e-9141-1912786ac869';SHARE='1387b43e-f197-49d4-8563-aec37b65aa8f'
D1={'account':{'QA_AUTH':AUTH,'QA_NOTEBOOK':DATA},'share':{'QA_SHARE_DB':SHARE},'rollback':{'QA_CLOSE_AUTH':AUTH,'QA_CLOSE_APP':DATA,'QA_CLOSE_SHARE':SHARE},'open':{'QA_OPEN_AUTH':AUTH,'QA_OPEN_APP':DATA,'QA_OPEN_SHARE':SHARE},'journal':{},'vault':{}}
CONTRACT_FIELDS={'journal':'RECOVERY_JOURNAL_GENERATION','share':'QA_BATCH','account':'QA_RECOVERY_GENERATION','rollback':'QA_CUTOFF_WATCH_CONTRACT','open':'QA_OPEN_CONTRACT'}
def active_pins(b,lease,digest,restore):
 need(lease.get('mode')=='timed-v5-publish-only' and lease.get('manifestSha256')==digest and all(lease.get(k)==b[k] for k in l.FIELDS),'wrong full protected lease')
 need(restore.get('mode')=='timed-v5-restore-only' and restore.get('manifestSha256')==digest and all(restore.get(k)==lease.get(k)==b[k] for k in l.FIELDS) and all(restore.get(k)==lease.get(k) for k in ('timedCloudVersions','timedPreviewPlan','timedGuardHashes','operatorKeySha256','operatorReceiptSha256')),'restore scope differs')
 need(all(type(lease.get(k)) is str and l.H64.fullmatch(lease[k]) and int(lease[k],16)>0 for k in ('operatorKeySha256','operatorReceiptSha256')),'missing independent operator pins')
 v=lease.get('timedCloudVersions');p=lease.get('timedPreviewPlan')
 need(type(v) is dict and set(v)==set(c.NAMES) and len(set(v.values()))==6 and all(isinstance(x,str) and c.UID.fullmatch(x) for x in v.values()) and not set(v.values())&set(b['cloudVersions'].values()),'invalid independent timed versions')
 need('timedPreview' not in lease and 'timedPreview' not in restore,'legacy or mixed preview pin')
 need(type(p) is dict and set(p)=={'project','branch','closedPreview','workerSha256','routesSha256','contract','start','end'}
      and p['project']=='four-subject-notebook-accounts' and p['branch']=='qa-main-site-acceptance'
      and p['closedPreview']==b['closedPreview'] and p['contract']==b['contract'] and p['start']==b['start'] and p['end']==b['end']
      and all(type(p[k]) is str and l.H64.fullmatch(p[k]) and int(p[k],16)>0 for k in ('workerSha256','routesSha256')),'invalid independent timed preview plan')
 return v,p
def check_marker(db,role,b):
 # reader returns only exact marker rows and complete normalized guard inventory.
 need(type(db) is dict and set(db)=={'markers','guardCount','guardSha','temporaryCount'},'missing DB readback')
 if role=='share':expected={'batch':b['contract'],'generation':b['contract'],'starts_at':b['start'],'expires_at':b['end'],'enabled':1}
 else:expected={'slot':1,'role':role,'scope':b['scope'],'batch':b['contract'],'starts':b['start'],'expires':b['end'],'ready':1}
 need(db['markers']==[expected] and db['guardCount']==b['guards'][role] and db['temporaryCount']==0,'wrong active DB marker')
 need(type(db['guardSha']) is str and l.H64.fullmatch(db['guardSha']),'bad guard receipt')
def observed(cf,b,lease,digest,restore,now,preview):
 need(type(now) is int and b['start']<=now<=b['start']+150 and now<b['end']-180,'outside activation observation')
 versions,plan=active_pins(b,lease,digest,restore)
 need(type(preview) is str and c.UID.fullmatch(preview) and preview!=plan['closedPreview'],'invalid attested timed preview')
 def check_service(item):
  role,(service,flag)=item
  path=f'/accounts/{c.ACCOUNT}/workers/scripts/{service}'
  raw=cf(path+'/deployments');rows=raw if isinstance(raw,list) else raw.get('deployments')
  need(type(rows) is list and rows and rows[0].get('versions')==[{'version_id':versions[role],'percentage':100}],'active version drift')
  v=cf(path+'/versions/'+versions[role]);bindings=v.get('resources',{}).get('bindings',[])
  need(v.get('id')==versions[role] and type(bindings) is list and len({x.get('name') for x in bindings})==len(bindings),'invalid version binding inventory')
  d={x['name']:x for x in bindings}
  need(d.get(flag,{}).get('type')=='plain_text' and d[flag].get('text')=='1','service is closed')
  need({x['name']:x.get('id') for x in bindings if x.get('type')=='d1'}==D1[role],'D1 binding mismatch')
  def plain(k,v):need(d.get(k,{}).get('type')=='plain_text' and d[k].get('text')==v,'timed contract mismatch '+k)
  if role in CONTRACT_FIELDS:plain(CONTRACT_FIELDS[role],b['contract'])
  if role=='share':
   plain('QA_GENERATION',b['contract']);plain('QA_START',str(b['start']));plain('QA_END',str(b['end']))
  if role=='vault':
   expect={'scope':b['scope'],'contract':b['contract'],'startMs':b['start']*1000,'endMs':b['end']*1000,'accountNameDigests':b['accountNameDigests']}
   need(d.get('QA_VAULT_BATCH_JSON',{}).get('type')=='plain_text' and json.loads(d['QA_VAULT_BATCH_JSON']['text'])==expect,'vault scope differs')
  sched=cf(path+'/schedules').get('schedules');need(type(sched) is list,'missing schedules')
  need([x.get('cron') for x in sched]==(['* * * * *'] if role in ('rollback','open') else []),'wrong timed schedules')
 with ThreadPoolExecutor(max_workers=6) as pool:
  list(pool.map(check_service,c.NAMES.items()))
 p=f'/accounts/{c.ACCOUNT}/pages/projects/four-subject-notebook-accounts'
 d=cf(p+'/deployments/'+preview);need(d.get('id')==preview and d.get('environment')=='preview' and d.get('aliases')==[c.EDGE] and d.get('latest_stage',{}).get('status')=='success' and d.get('deployment_trigger',{}).get('metadata',{}).get('branch')==plan['branch'],'wrong timed preview')
 e=d.get('env_vars',{});flags={'ACCOUNT_GATEWAY_ENABLED':'0','QA_ENABLED':'1','QA_SHORTLINK_ENABLED':'1','QA_CONTRACT_HASH':b['contract'],'QA_BATCH':b['contract'],'QA_GENERATION':b['contract'],'QA_START':str(b['start']),'QA_END':str(b['end'])}
 need(all(e.get(k,{}).get('value')==v for k,v in flags.items()) and d.get('services')=={'QA_NOTEBOOK_SERVICE':{'service':'four-subject-notebook-human-check','environment':'production'},'QA_SHORTLINK':{'service':'four-subject-shortlink-qa-isolated','environment':'production'}},'preview scope mismatch')
 listing=[];total=pages=None
 for page in range(1,11):
  q=cf(p+'/deployments?per_page=20&page='+str(page));info=q.get('result_info',{});rows=q.get('result')
  need(type(rows) is list and info.get('page')==page and info.get('per_page')==20 and info.get('count')==len(rows) and type(info.get('total_count')) is int and type(info.get('total_pages')) is int,'incomplete current active preview')
  if total is None:total,pages=info['total_count'],info['total_pages']
  need((total,pages)==(info['total_count'],info['total_pages']) and 0<total<=200 and 1<=pages<=10,'active preview listing drift')
  listing.extend(rows)
  if page==pages:break
 need(len(listing)==total and len({x.get('id') for x in listing})==total and [x.get('id') for x in listing if c.EDGE in (x.get('aliases') or [])]==[preview],'active alias drift')
 # Actual scoped DB readiness is proven separately at runtime on every
 # account and share preflight, after exact version and binding validation.
 # The immutable operator lease separately binds all 84 guard hashes and the
 # exact pre-open connector receipt, never a broad provider DB credential.
 guards=lease.get('timedGuardHashes');need(type(guards) is dict and set(guards)=={'auth','data','share'} and all(type(x) is str and l.H64.fullmatch(x) and int(x,16)>0 for x in guards.values()),'unapproved guard hashes')
 return {'contract':b['contract'],'versions':versions,'preview':preview,'guardHashes':guards,'authorizesDeployment':False}
def verify_active(cf,b,lease,digest,restore,clock,preview):
 first=observed(cf,b,lease,digest,restore,int(clock()),preview)
 second=observed(cf,b,lease,digest,restore,int(clock()),preview)
 need(first==second,'active provider drift')
 return first

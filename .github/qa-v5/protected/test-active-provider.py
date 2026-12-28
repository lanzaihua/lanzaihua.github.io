import importlib.util,copy,runpy,json
from pathlib import Path
p=Path(__file__).resolve().parent
s=importlib.util.spec_from_file_location('active',p/'active-provider-v5.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
b=json.loads((p.parent/'compile-fixture.json').read_text());raw=m.l.canon(b);digest=m.l.sha(raw)
v={k:'22345678-1234-1234-1234-123456789ab'+str(i) for i,k in enumerate(sorted(m.c.NAMES))};preview='22345678-1234-1234-1234-123456789ab9'
h={k:str(i+1)*64 for i,k in enumerate(('auth','data','share'))}
lease=dict(**b,mode='timed-v5-publish-only',manifestSha256=digest,timedCloudVersions=v,timedPreviewPlan={'project':'four-subject-notebook-accounts','branch':'qa-main-site-acceptance','closedPreview':b['closedPreview'],'workerSha256':'9'*64,'routesSha256':'8'*64,'contract':b['contract'],'start':b['start'],'end':b['end']},timedGuardHashes=h,operatorKeySha256="5"*64,operatorReceiptSha256="6"*64)
def fixture():
 c={};db={}
 def plain(k,val):return {'name':k,'type':'plain_text','text':val}
 for role,(service,flag) in m.c.NAMES.items():
  path=f'/accounts/{m.c.ACCOUNT}/workers/scripts/{service}'
  c[path+'/deployments']={'deployments':[{'versions':[{'version_id':v[role],'percentage':100}]}]}
  bs=[plain(flag,'1')]+[{'name':k,'type':'d1','id':id} for k,id in m.D1[role].items()]
  if role in m.CONTRACT_FIELDS:bs.append(plain(m.CONTRACT_FIELDS[role],b['contract']))
  if role=='share':bs.extend([plain('QA_GENERATION',b['contract']),plain('QA_START',str(b['start'])),plain('QA_END',str(b['end']))])
  if role=='vault':bs.append(plain('QA_VAULT_BATCH_JSON',json.dumps(dict(scope=b['scope'],contract=b['contract'],startMs=b['start']*1000,endMs=b['end']*1000,accountNameDigests=b['accountNameDigests']))))
  c[path+'/versions/'+v[role]]={'id':v[role],'resources':{'bindings':bs}}
  c[path+'/schedules']={'schedules':[{'cron':'* * * * *'}] if role in ('rollback','open') else []}
 d=f'/accounts/{m.c.ACCOUNT}/pages/projects/four-subject-notebook-accounts/deployments/{preview}'
 flags={'ACCOUNT_GATEWAY_ENABLED':'0','QA_ENABLED':'1','QA_SHORTLINK_ENABLED':'1','QA_CONTRACT_HASH':b['contract'],'QA_BATCH':b['contract'],'QA_GENERATION':b['contract'],'QA_START':str(b['start']),'QA_END':str(b['end'])}
 c[d]={'id':preview,'environment':'preview','aliases':[m.c.EDGE],'latest_stage':{'status':'success'},'deployment_trigger':{'metadata':{'branch':'qa-main-site-acceptance'}},'env_vars':{k:{'value':v} for k,v in flags.items()},'services':{'QA_NOTEBOOK_SERVICE':{'service':'four-subject-notebook-human-check','environment':'production'},'QA_SHORTLINK':{'service':'four-subject-shortlink-qa-isolated','environment':'production'}}}
 c[d.rsplit('/',1)[0]+'?per_page=20&page=1']={'result':[{'id':preview,'aliases':[m.c.EDGE]}],'result_info':{'page':1,'per_page':20,'count':1,'total_count':1,'total_pages':1}}
 for role,id in [('auth',m.AUTH),('data',m.DATA),('share',m.SHARE)]:
  row=dict(batch=b['contract'],generation=b['contract'],starts_at=b['start'],expires_at=b['end'],enabled=1) if role=='share' else dict(slot=1,role=role,scope=b['scope'],batch=b['contract'],starts=b['start'],expires=b['end'],ready=1)
  db[id]={'markers':[row],'guardCount':b['guards'][role],'guardSha':h[role],'temporaryCount':0}
 return c,db,d
def check(c,db,ls=lease,now=b['start']+20):return m.verify_active(lambda k:copy.deepcopy(c[k]),b,ls,digest,lease|{'mode':'timed-v5-restore-only'},lambda:now,preview)
c,db,d=fixture();assert check(c,db)['authorizesDeployment'] is False
a=f'/accounts/{m.c.ACCOUNT}/workers/scripts/{m.c.NAMES["account"][0]}';r=f'/accounts/{m.c.ACCOUNT}/workers/scripts/{m.c.NAMES["rollback"][0]}'
def reject(fn,ls=lease,now=b['start']+20):
 c,db,d=fixture();fn(c,db,d)
 try:check(c,db,ls,now)
 except (ValueError,KeyError):return
 raise AssertionError('active mismatch accepted')
reject(lambda c,db,d:c[a+'/deployments']['deployments'][0]['versions'][0].update(percentage=99))
reject(lambda c,db,d:c[a+'/versions/'+v['account']]['resources']['bindings'][0].update(text='0'))
reject(lambda c,db,d:c[a+'/versions/'+v['account']]['resources']['bindings'][1].update(id=m.SHARE))
reject(lambda c,db,d:c[r+'/schedules'].update(schedules=[]))
reject(lambda c,db,d:c[d]['env_vars']['QA_BATCH'].update(value='0'*64))
reject(lambda c,db,d:c[d]['services'].update(ACCOUNT_SERVICE={}))
reject(lambda c,db,d:c[d]['services']['QA_NOTEBOOK_SERVICE'].update(service='formal-worker'))
reject(lambda *x:None,ls=lease|{'timedCloudVersions':b['cloudVersions']})
reject(lambda c,db,d:c[d.rsplit('/',1)[0]+'?per_page=20&page=1']['result'][0].update(id=b['closedPreview']))
reject(lambda *x:None,now=b['start']-1)
reject(lambda *x:None,now=b['start']+151)
reject(lambda *x:None,ls=lease|{'timedPreview':b['closedPreview']})
reject(lambda c,db,d:c[d]['deployment_trigger']['metadata'].update(branch='main'))
reject(lambda *x:None,ls=lease|{'timedPreviewPlan':lease['timedPreviewPlan']|{'branch':'main'}})
print('Active V5 provider gate: six distinct preapproved versions, two schedulers, timed preview, exact D1 bindings and independently pinned guard hashes; 14 closed/mismatched cases refused, fixture-only.')

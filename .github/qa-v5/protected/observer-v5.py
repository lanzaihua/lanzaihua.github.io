"""Bound credential-free observer. No deployment, accounts or secrets.
Callable only with the independently validated exact V5 manifest, before cutoff.
"""
import importlib.util,json,re,subprocess,time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
s=importlib.util.spec_from_file_location('literal',Path(__file__).resolve().parent.parent/'literal-v5.py');literal=importlib.util.module_from_spec(s);s.loader.exec_module(literal)
r=literal.routes
SITEKEY='0x4AAAAAAGwugM_xU7bd0dLP'
SEP=b'\nNOTEBOOK_OBSERVER_METRICS\n'
def transport(raw,code,expected):
 try:
  h,sep,m=raw.rpartition(SEP);x=json.loads(m)
  if not sep or code!=0 or x.get('http_connect') not in (0,200) or x.get('num_redirects')!=0 or x.get('url_effective')!=expected or x.get('ssl_verify_result')!=0 or x.get('time_appconnect',0)<=0:return None
  status,headers=r.headers(h)
  if status!=x.get('http_code'):return None
  return h,status
 except (TypeError,ValueError,AttributeError):return None
def options(route,run=subprocess.run,opened=True):
 m,p,h=route;url=r.EDGE+p
 args=['curl','--silent','--show-error','--suppress-connect-headers','--proto','=https','--connect-timeout','4','--max-time','10','--max-filesize','8192','-X','OPTIONS','-D','-','-o','/dev/null','-w',SEP.decode()+'%{json}','-H','Cache-Control: no-cache','-H','Origin: '+r.MAIN,'-H','Access-Control-Request-Method: '+m]
 if h:args+=['-H','Access-Control-Request-Headers: '+h]
 try:
  p=run(args+[url],capture_output=True,timeout=12,check=False);v=transport(p.stdout,p.returncode,url)
  return {'route':list(route),'status':v[1] if v else None,'verified':v is not None and r.check(v[0],route,opened)}
 except (OSError,subprocess.SubprocessError):return {'route':list(route),'status':None,'verified':False}
def proof_response(response,now):
 if not isinstance(response,bytes) or len(response)>8192:return False
 h,s,b=response.partition(b'\r\n\r\n')
 if not s:return False
 try:status,headers=r.headers(h);x=json.loads(b,object_pairs_hook=literal.dupe)
 except (ValueError,UnicodeError):return False
 return status==200 and headers.get('access-control-allow-origin')==[r.MAIN] and len(headers.get('content-type',[]))==1 and bool(re.fullmatch(r'application/json(?:\s*;.*)?',headers['content-type'][0],re.I)) and not set(headers)&{'location','set-cookie','access-control-allow-credentials','x-notebook-qa-wiring','x-notebook-qa-batch'} and type(x) is dict and set(x)=={'siteKey','nonce','signature','until','cdata'} and x['siteKey']==SITEKEY and all(type(x[k]) is str and re.fullmatch('[A-Za-z0-9_-]{43}',x[k]) for k in ('nonce','signature')) and type(x['cdata']) is str and bool(re.fullmatch('[a-f0-9]{64}',x['cdata'])) and type(x['until']) is int and now<x['until']<=now+255
def probe_proof(batch,clock=time.time,run=subprocess.run):
 now=int(clock())
 if not batch['start']<=now<batch['end']-180:return False
 try:
  p=run(['curl','--silent','--show-error','--suppress-connect-headers','--proto','=https','--connect-timeout','4','--max-time','14','--max-filesize','4096','-H','Cache-Control: no-cache','-H','Origin: '+r.MAIN,'-H','Content-Type: application/json','-X','POST','--data-binary','{}','--include','--write-out',SEP.decode()+'%{json}',r.EDGE+'/v1/account/signup-proof'],capture_output=True,timeout=16,check=False)
  ended=int(clock());raw,sep,metrics=p.stdout.rpartition(SEP)
  if not sep or p.returncode!=0 or not now<=ended<batch['end']-180:return False
  try:
   meta=json.loads(metrics)
   if meta.get('http_connect') not in (0,200) or meta.get('num_redirects')!=0 or meta.get('url_effective')!=r.EDGE+'/v1/account/signup-proof' or meta.get('ssl_verify_result')!=0 or meta.get('time_appconnect',0)<=0 or meta.get('http_code')!=200:return False
  except (ValueError,TypeError,AttributeError):return False
  return proof_response(raw,ended)
 except (OSError,subprocess.SubprocessError):return False
def observe(raw,digest,provider,html,clock=time.time,pause=time.sleep,examine=options,proof=probe_proof):
 now=int(clock());literal.parse(raw,digest,**provider,now=now,phase='observe');b=json.loads(raw)
 if literal.sha(html)!=b['candidateIndexSha']:raise ValueError('frontend pin mismatch')
 configs=re.findall(rb'const qaConfig=(\{[^\n]+\});',html)
 if len(configs)!=1:raise ValueError('one config required')
 cfg=json.loads(configs[0],object_pairs_hook=literal.dupe)
 if not all(cfg.get(k) is True for k in ('qaProductAcceptance','qaShortlinkEnabled','enabled','accountFlowsEnabled','registrationEnabled','rotationEnabled','onboardingEnabled','autosyncEnabled','offlineWorkspaces','shareHistoryEnabled','shareHistoryLedgerEnabled','restoreEnabled','trashEnabled','accountDeletionEnabled','attachmentsEnabled')) or cfg.get('mode')!='main-lifecycle-acceptance' or cfg.get('qaFullScope')!=b['scope'] or cfg.get('rollout')!='main-pages-qa-'+b['contract'][:12] or cfg.get('maxSnapshotBytes')!=6*1024*1024-128 or set(cfg)&{'vaultBrokerOrigin','formalSignupCandidate','formalSignupSiteKey','localSignupFixture','inlineRemountEnabled'}:raise ValueError('frontend feature scope mismatch')
 if cfg.get('qaWiringDigest')!=b['contract'] or cfg.get('qaShortlinkWiringDigest')!=b['contract'] or cfg.get('qaWindow')!={'startMs':b['start']*1000,'endMs':b['end']*1000} or cfg.get('frontendOrigin')!=r.MAIN or cfg.get('backendOrigin')!=r.EDGE or cfg.get('authorizationUrl')!=r.MAIN+'/test/' or cfg.get('qaSiteKey')!=SITEKEY or cfg.get('aiRelayEnabled') is not False:raise ValueError('frontend contract mismatch')
 deadline=min(b['start']+115,b['end']-240)
 rounds=[];attempted=False;verified=False
 while clock()+28<=deadline and len(rounds)<15:
  with ThreadPoolExecutor(max_workers=28) as pool:rows=list(pool.map(examine,r.ROUTES))
  rounds.append(rows)
  if clock()+16<=deadline and len(rows)==28 and {tuple(x.get('route',[])) for x in rows}==set(r.ROUTES) and all(x.get('verified') is True and x.get('status')==204 for x in rows):
   attempted=True;verified=bool(proof(b,clock));break
  if any(x.get('status') not in (None,404,204) or x.get('status')==204 and not x.get('verified') for x in rows):break
  if clock()+36<=deadline:pause(8)
  else:break
 return {'contract':b['contract'],'manifestSha':digest,'routeCount':28,'rounds':rounds,'proofAttempted':attempted,'proofVerified':verified,'verified':attempted and verified and clock()<deadline,'authorizesDeployment':False,'provesMainlandAcceptance':False}

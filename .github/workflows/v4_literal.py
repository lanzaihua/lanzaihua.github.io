"""Strict V4 literal parser for an isolated window and independent restore pin.
Pure functions; this module cannot publish or set provider state.
"""
import hashlib,json,re
HEX64=re.compile('[0-9a-f]{64}');HEX40=re.compile('[0-9a-f]{40}')
SCOPE='formal-product-mainland-v4'
MAIN='feda3d00cb8117ad05b1d2da936cb3e5556df54b'
BASELINE={'id':8783013581,'sha':'231555d48f3edc14083a3bf9d01a1cb142171403','releaseRun':51252862053}
PINS={'formalIndex':'b58d2d8b422d92b8aaa50ce127743a5db3de863b6e61bbc44d1c42f9856edf98','closedTemplate':'2288ad849222df44da3784c21005154800957d0f09da246b5055c8ed02a52c32','resourcePins':'7735cc38639c230d85d8616dbeba6790c0300be24e6d096c80e95fe4fd2c8a42','closedWorker':'3ca8b26add4ee25d82e8aeb3c6c5df1d89762736ba2967ad24e808a90ec30675','closedProxy':'76787e0be56963e8ae7c945f59d24fdd7e0c901800759dfe8f5f88d542fdf81e','publicRecovery':'f755835a369ea3db992d8f56c2f2351b2ea6de2bfb526e6bde056ce1e661b344','baselineArchive':'2a4ec7d06c42955bed123ef0ba6d22c0f11fd6d8f31eef97918866c33d0ce243','baselineManifest':'59d59f4df2338be4e2788f37e684eaab30422b46b740379de68d831bb62a7577'}
A='a'*64;G='12345678-1234-1234-1234-123456789abc'
ROUTES=sorted(['POST /v1/account/signup-proof','POST /v1/account/register','POST /v1/account/login','POST /v1/account/change-password','POST /v1/auth/logout','GET /v1/notebook/meta','GET /v1/notebook/state','PUT /v1/notebook/state','PUT /v1/notebook/import','GET /v1/notebook/restore','PUT /v1/notebook/restore','GET /v1/notebook/trash','POST /v1/notebook/trash','POST /v1/notebook/trash/restore','POST /v1/notebook/trash/purge','POST /v1/notebook/share-history/check','POST /v1/account/delete','POST /v1/notebook/ai/relay',f'GET /v1/notebook/attachments/{A}',f'POST /v1/notebook/attachments/{A}',f'GET /v1/notebook/attachments/{A}/{G}/parts/0',f'PUT /v1/notebook/attachments/{A}/{G}/parts/0',f'POST /v1/notebook/attachments/{A}/{G}/finish'])
ARTIFACTS={'testArchiveSha256','testIndexSha256','candidateManifest','timedWorkerSha256','timedProxySha256'}
BASE_FIELDS={'schemaVersion','scope','purpose','batch','start','end','reviewCommit','mainCommit','baselineReceipt','mainOrigin','qaPath','proxyOrigin','accountNameDigests','shortlinkScopeApproved','routes','guardCounts','resourceCount','pins','closedVersion','qualityCommit'}
FIELDS=BASE_FIELDS|ARTIFACTS|{'wiringContract'}
def sha(v):return hashlib.sha256(v).hexdigest()
def canonical(v):return json.dumps(v,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()
def require(x,reason):
 if not x:raise ValueError(reason)
def dupe(seq):
 d={}
 for k,v in seq:
  require(k not in d,'duplicate key')
  d[k]=v
 return d
def expected_names(batch):return sorted(sha(('qa-v4-'+batch+'-'+x).encode()) for x in ('a','b'))
def contract(v):return sha(canonical({k:v[k] for k in BASE_FIELDS}))
def parse(raw,digest,expected_review,actual_main,actual_baseline,phase='verify',now=None):
 require(type(raw) is bytes and 0<len(raw)<=8192 and HEX64.fullmatch(digest) and sha(raw)==digest,'raw manifest pin mismatch')
 b=json.loads(raw,object_pairs_hook=dupe,parse_constant=lambda t:(_ for _ in ()).throw(ValueError('non-JSON constant')))
 require(type(b) is dict and set(b)==FIELDS and raw==canonical(b),'invalid manifest shape/encoding')
 require(b['schemaVersion']==4 and b['scope']==SCOPE and b['purpose'] in {'isolated-v4-technical-preflight','mainland-human-acceptance'} and b['mainCommit']==actual_main==MAIN and b['reviewCommit']==expected_review and HEX40.fullmatch(expected_review),'wrong repository or scope')
 require(b['baselineReceipt']==actual_baseline==BASELINE and b['qualityCommit']==expected_review and b['closedVersion']=='d0e99635-b9fe-45ae-b6a1-b4ccbc65cc13','wrong immutable closed evidence')
 require(b['pins']==PINS and b['routes']==ROUTES and b['guardCounts']=={'auth':27,'data':42} and b['resourceCount']==241,'wrong candidate pin')
 require(b['mainOrigin']=='https://lanzaihua.github.io' and b['qaPath']=='/test/' and b['proxyOrigin']=='https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev' and type(b['shortlinkScopeApproved']) is bool,'wrong origin')
 require((b['purpose']=='mainland-human-acceptance')==b['shortlinkScopeApproved'],'share creation requires distinct human-purpose scope')
 require(type(b['batch']) is str and re.fullmatch('[0-9a-f]{8}',b['batch']) and b['batch']!='72a9529b' and type(b['start']) is int and type(b['end']) is int and b['start']>0 and b['end']-b['start']==3900 and b['accountNameDigests']==expected_names(b['batch']),'invalid exact window or account scope')
 require(b['purpose']!='mainland-human-acceptance' or b['batch'] not in {'c2eff135','019d6b9c','cdbc18cd','72a9529b'},'historical technical-only batch cannot be reused as human scope')
 require(all(type(b[x]) is str and HEX64.fullmatch(b[x]) and int(b[x],16)>0 for x in ARTIFACTS) and b['wiringContract']==contract(b),'invalid wiring or materialized digest')
 if phase=='prepare':require(type(now) is int and 300<=b['start']-now<=7200,'outside preparation window')
 elif phase=='publish-package':require(type(now) is int and b['start']-1200<=now<=b['start']+150,'outside publication package window')
 elif phase=='publish':require(type(now) is int and b['start']<=now<=b['start']+150,'outside publication window')
 elif phase=='restore':require(type(now) is int and b['end']<=now<=b['end']+600,'outside bounded restore window')
 else:require(phase=='verify','unknown phase')
 return b
def protected_restore_pin(raw,digest,env,lease,actual_main,actual_baseline,now):
 require(env.get('GITHUB_REPOSITORY')=='lanzaihua/lanzaihua.github.io' and env.get('GITHUB_REPOSITORY_ID')=='1429997824' and env.get('GITHUB_REF')=='refs/heads/review/notebook-main-acceptance' and env.get('GITHUB_EVENT_NAME')=='workflow_dispatch' and env.get('GITHUB_RUN_ATTEMPT')=='1','wrong recovery repository runtime')
 b=parse(raw,digest,env.get('GITHUB_SHA'),actual_main,actual_baseline,'restore',now)
 require(lease.get('mode')=='timed-v4-restore-only' and lease.get('manifestSha256')==digest and lease.get('commit')==b['reviewCommit'] and lease.get('watchRun')==int(env['GITHUB_RUN_ID']) and lease.get('watchNumber')==int(env['GITHUB_RUN_NUMBER']) and lease.get('publishNumber')==lease['watchNumber']+1 and lease.get('actor')==env.get('GITHUB_ACTOR')==env.get('GITHUB_TRIGGERING_ACTOR') and lease.get('baselineDeployment')==BASELINE['id'],'wrong protected recovery lease')
 # This only returns the verified bytes pin; provider cross-run/live ownership checks remain mandatory.
 return {'baselineArchiveSha256':PINS['baselineArchive'],'baselineManifest':PINS['baselineManifest'],'originalFiles':15,'manifestSha256':digest,'candidateReconstructionRequired':False,'authorizesDeployment':False}

"""Strict V5 batch contract candidate. Pure validation, no deployment authorization.
The live provider receipt must be supplied independently, never from the manifest."""
import json,hashlib,re,importlib.util
from pathlib import Path
here=Path(__file__).resolve().parent
s=importlib.util.spec_from_file_location('routes_v5',here/'routes-v5.py')
routes=importlib.util.module_from_spec(s);s.loader.exec_module(routes)
sha=lambda x:hashlib.sha256(x).hexdigest()
canon=lambda x:json.dumps(x,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()
def req(ok,msg):
 if not ok:raise ValueError(msg)
def dupe(pairs):
 d={}
 for k,v in pairs:
  req(k not in d,'duplicate key');d[k]=v
 return d
H64=re.compile(r'[a-f0-9]{64}');H40=re.compile(r'[a-f0-9]{40}')
MAIN='feda3d00cb8117ad05b1d2da936cb3e5556df54b'
PINNED={'templateSha':'6f934e1772c794aa3f6646f285131f168d0fa1566475004073bf3452911054da','sourceIndex':'c5624f2cf33f8b4348b4017a0b7bb0a488f1555deb188869646d9ed66c6e1003','assetRoot':'281e5ca9211699e98f253c430f87d979c2ba27b6de8bdd4809866da57a36d3e9','baselineArchive':'2a4ec7d06c42955bed123ef0ba6d22c0f11fd6d8f31eef97918866c33d0ce243','baselineManifest':'59d59f4df2338be4e2788f37e684eaab30422b46b740379de68d831bb62a7577'}
ROUTES=[list(r) for r in routes.ROUTES]
BASE={'schemaVersion','scope','purpose','batch','start','end','mainCommit','reviewCommit','baselineReceipt','mainOrigin','qaPath','proxyOrigin','accountNameDigests','guards','resourceCount','routes','pins','cloudVersions','closedPreview','sourceNonce'}
FIELDS=BASE|{'contract','candidateIndexSha','overlaySha','candidateManifest'}
ROLES={'account','share','vault','journal','rollback','open'}
CONTRACT_INPUTS=BASE-{'cloudVersions','closedPreview','reviewCommit'}
# Runtime wiring is computed before cloud uploads or the review commit. The
# separate full literal SHA binds provider version IDs and the actual commit.
def contract(b):return sha(canon({k:b[k] for k in CONTRACT_INPUTS}))
def check_receipt(r):
 req(type(r) is dict and set(r)=={'id','sha','releaseRun'} and type(r['id']) is int and r['id']>0 and type(r['releaseRun']) is int and r['releaseRun']>0 and isinstance(r['sha'],str) and H40.fullmatch(r['sha']),'bad remote baseline receipt')
def validate_shape(raw,digest,*,actual_review,actual_main,now,phase='prepare'):
 req(type(raw) is bytes and 0<len(raw)<12000 and H64.fullmatch(digest) and sha(raw)==digest,'literal digest')
 b=json.loads(raw,object_pairs_hook=dupe,parse_constant=lambda _:(_ for _ in ()).throw(ValueError('non-json')))
 req(type(b) is dict and set(b)==FIELDS and canon(b)==raw,'literal shape')
 req(b['schemaVersion']==5 and b['scope']=='formal-product-mainland-v4' and b['purpose'] in ('technical-only','human-acceptance'),'scope')
 req(b['mainCommit']==actual_main==MAIN and b['reviewCommit']==actual_review and H40.fullmatch(actual_review),'repo drift')
 check_receipt(b['baselineReceipt'])
 req(b['mainOrigin']==routes.MAIN and b['qaPath']=='/test/' and b['proxyOrigin']==routes.EDGE,'route origin')
 req(b['resourceCount']==292 and b['guards']=={'auth':30,'data':45,'share':9} and b['pins']==PINNED and b['routes']==ROUTES,'inventory drift')
 req(type(b['start']) is int and type(b['end']) is int and b['start']>0 and b['start']%60==0 and b['end']-b['start']==3900,'time')
 req(type(b['batch']) is str and H64.fullmatch(b['batch']) and type(b['sourceNonce']) is str and H64.fullmatch(b['sourceNonce']) and b['batch']!=b['sourceNonce'],'fresh id')
 req(b['batch']!='2642e351413184feabdbcb59711a8bcaba08fe77b2fbd170ce689f44d1ea7adc','expired batch')
 req(type(b['accountNameDigests']) is list and len(b['accountNameDigests'])==2 and len(set(b['accountNameDigests']))==2 and all(isinstance(x,str) and H64.fullmatch(x) for x in b['accountNameDigests']),'accounts')
 req(type(b['cloudVersions']) is dict and set(b['cloudVersions'])==ROLES and len(set(b['cloudVersions'].values()))==len(ROLES) and all(type(v) is str and re.fullmatch('[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}',v) for v in b['cloudVersions'].values()),'worker version drift')
 req(type(b['closedPreview']) is str and re.fullmatch('[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}',b['closedPreview']),'preview format')
 req(all(type(b[x]) is str and H64.fullmatch(b[x]) and int(b[x],16)>0 for x in ('contract','candidateIndexSha','overlaySha','candidateManifest')) and b['contract']==contract(b),'contract digest')
 # Preparation must be before the 15 minute deadline. Live activation is a
 # separate protected operator, not this offline parser.
 req(type(now) is int,'time unavailable')
 if phase=='prepare':req(900<=b['start']-now<=7200,'preparation deadline')
 elif phase=='verify':pass
 elif phase=='watch':req(b['start']-1800<=now<=b['start']-180,'watch preparation deadline')
 elif phase=='publish-package':req(b['start']-1200<=now<=b['start']+150,'publish package deadline')
 elif phase=='preflight':req(b['start']-1200<=now<=b['start']-180,'protected preflight deadline')
 elif phase=='observe':req(b['start']<=now<b['end']-180,'outside technical observation')
 elif phase=='restore':req(b['end']<=now<=b['end']+600,'restore deadline')
 else:raise ValueError('unknown phase')
 return b

def parse(raw,digest,*,actual_review,actual_main,actual_baseline,actual_versions,actual_preview,now,phase='prepare'):
 b=validate_shape(raw,digest,actual_review=actual_review,actual_main=actual_main,now=now,phase=phase)
 check_receipt(actual_baseline);req(b['baselineReceipt']==actual_baseline,'baseline drift')
 req(b['cloudVersions']==actual_versions,'worker version drift')
 req(b['closedPreview']==actual_preview,'preview drift')
 return {'validated':True,'contract':b['contract'],'purpose':b['purpose'],'authorizesDeployment':False,'requiresActualProviderGate':True}

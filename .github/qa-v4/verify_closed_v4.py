"""Read-only CI preflight for a closed V4 template and independent immutable rollback archive."""
import hashlib,json,re,sys,tarfile
from pathlib import Path,PurePosixPath
ROOT=Path(__file__).resolve().parent
PINS_SHA='7735cc38639c230d85d8616dbeba6790c0300be24e6d096c80e95fe4fd2c8a42'
def sha(b):return hashlib.sha256(b).hexdigest()
def need(condition,reason):
 if not condition:raise ValueError(reason)
def files(archive,prefix=None):
 result={};seen=set()
 with tarfile.open(archive,'r:gz') as t:
  for x in t:
   raw=x.name.rstrip('/') if x.isdir() else x.name
   need(raw and not raw.startswith('/') and all(re.fullmatch('[A-Za-z0-9_.-]+',v) and v not in ('.','..') for v in raw.split('/')),'unsafe archive entry')
   need(raw not in seen,'duplicate archive entry');seen.add(raw)
   need(len(seen)<=600 and (x.isdir() or (x.isfile() and not x.linkname)),'unexpected archive item')
   if x.isdir():continue
   if prefix:
    need(raw.startswith(prefix+'/'),'archive prefix mismatch');name=raw[len(prefix)+1:]
   else:
    need(not raw.startswith('test/') and not raw.startswith('formal/'),'rollback contains test path');name=raw
   stream=t.extractfile(x);need(x.size<=65_000_000 and stream is not None,'oversize archive entry')
   data=stream.read();result[name]=(sha(data),data if name=='index.html' else None)
 return result
def verify(template,baseline,worker,proxy,pins=ROOT/'formal-template-pins.json',attest=ROOT/'public-safe-recovery-attestation.json'):
 raw=pins.read_bytes();need(sha(raw)==PINS_SHA,'pin file changed');p=json.loads(raw)
 need(p['scope']=='formal-product-mainland-v4' and p['authorizesDeployment'] is False,'scope changed')
 for f,h in [(template,p['templateSha256']),(baseline,p['baselineArchiveSha256']),(worker,p['workerSha256']),(proxy,p['proxySha256']),(attest,p['safeProviderAttestationSha256'])]:need(f.is_file() and not f.is_symlink() and sha(f.read_bytes())==h,'file pin drift: '+f.name)
 a=json.loads(attest.read_text());need(a['authorizesDeployment'] is False and a['provesMainlandAcceptance'] is False and a['summary']['writeGatesClosed'] is True and a['summary']['guards']=={'auth':27,'data':42},'invalid redacted attestation')
 original=files(baseline);o={k:v[0] for k,v in original.items()}
 need(len(o)==15 and sha(json.dumps(sorted(o.items()),ensure_ascii=False,separators=(',',':')).encode())==p['baselineManifest'],'rollback drift')
 candidate=files(template,'formal');c={k:v[0] for k,v in candidate.items()}
 need(len(c)==241 and c==p['resources'] and c['index.html']==p['formalIndexSha256'],'closed template content drift')
 idx=candidate['index.html'][1];need(b'notebook-formal-review.invalid' in idx and b'Local review artifact: public deployment prohibited' in idx and b'bootstrapFormalLocal(window,closedConfig)' in idx,'closed index guard missing')
 for f in [worker,proxy]:
  need(b'contract:"'+b'0'*64+b'",startMs:0,endMs:0' in f.read_bytes(),'nonclosed bundle')
 return {'scope':p['scope'],'originalFiles':15,'closedTemplateFiles':241,'workerProxyClosed':True,'authorizesDeployment':False,'provesMainlandAcceptance':False}
if __name__=='__main__':
 need(len(sys.argv)==5,'four file paths required');print(json.dumps(verify(*map(Path,sys.argv[1:])),sort_keys=True))

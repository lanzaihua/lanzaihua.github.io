"""Read-only, deterministic reconstruction from exact committed V4 closed template.
It may prepare a timed artifact but never grants a live publication.
"""
from pathlib import Path,PurePosixPath
import gzip,hashlib,io,json,re,tarfile
from v4_literal import sha,canonical,parse,contract,require,PINS,BASELINE,MAIN,SCOPE
SITE='https://lanzaihua.github.io';EDGE='https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev'
def one(s,a,b):
 require(s.count(a)==1,'expected one exact replacement')
 return s.replace(a,b)
def compact(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def prepare_index(s,b):
 require(sha(s.encode())==PINS['formalIndex'],'formal index bytes changed')
 rollout='main-pages-qa-'+sha(b['batch'].encode())[:12];base='/test/assets-'+rollout[-12:]+'/data/'
 cfg={'mode':'main-lifecycle-acceptance','frontendOrigin':SITE,'authorizationUrl':SITE+'/test/','backendOrigin':EDGE,'qaSiteKey':'0x4AAAAAAGwugM_xU7bd0dLP','rollout':rollout,'qaWindow':{'startMs':b['start']*1000,'endMs':b['end']*1000},'qaFullScope':SCOPE,'qaProductAcceptance':True,'qaWiringDigest':b['wiringContract'],'restoreEnabled':True,'shareHistoryEnabled':True,'trashEnabled':True,'enabled':True,'accountFlowsEnabled':True,'registrationEnabled':True,'rotationEnabled':True,'onboardingEnabled':True,'autosyncEnabled':True,'offlineWorkspaces':True,'attachmentsEnabled':True,'accountDeletionEnabled':True,'maxSnapshotBytes':6*1024*1024-128,'shareHistoryLedgerEnabled':True,'aiRelayEnabled':False}
 oldBoot='bootstrapFormalLocal(window,closedConfig);\nmountNotebookLegalLinks(window,notebookLegalDocuments);'
 oldGuard='if(location.origin!=="https://notebook-formal-review.invalid")throw Error("Local review artifact: public deployment prohibited");'
 code='// Isolated acceptance entry only. No production storage namespace or provider inference.\nconst qaConfig='+compact(cfg)+''';
window.__NOTEBOOK_MAIN_QA__=true;window.__NOTEBOOK_ISOLATED_PREVIEW__=true;window.__NOTEBOOK_PILOT_PENDING_NOTICE__=true;
window.__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter(qaConfig,window,undefined,{releaseAttachmentCandidate:true,formalDeletionCandidate:true});
if(!window.__NOTEBOOK_CLOUD_MIGRATION__)throw Error('当前验收入口未开放或已结束');
const qaReturn=new URLSearchParams(String(window.location.hash||'').slice(1)).has('cloud_ticket');
window.__NOTEBOOK_WORKSPACE_READY__=selectNotebookLocalWorkspace(window,window.__NOTEBOOK_CLOUD_MIGRATION__,{authReturn:qaReturn,strictIsolation:true});
mountNotebookLegalLinks(window,notebookLegalDocuments);'''
 guard='if(location.origin!=="https://lanzaihua.github.io"||location.pathname!=="/test/")throw Error("仅允许主站精确隔离入口");'
 swaps=[(oldGuard,guard),(oldBoot,code),
 ("var BANK_DATA_URL = '/data/bank.json';","var BANK_DATA_URL = '"+base+"bank.json';"),
 ("var BANK_INDEX_URL = '/data/bank-index.json';","var BANK_INDEX_URL = '"+base+"bank-index.json';"),
 ("var BANK_SPLIT_PREFIX = '/data/bank-';","var BANK_SPLIT_PREFIX = '"+base+"bank-';"),
 ("var BANK_DB_NAME = 'sanke-bank-cache-v1';","var BANK_DB_NAME = 'sanke-bank-cache-v1:qa-"+rollout+"';"),
 ("fetch('/data/skills-pack.json.gz?v='","fetch('"+base+"skills-pack.json.gz?v='"),
 ("new URL('data/bank-locales/'+meta.file,location.href)","new URL('"+base+"bank-locales/'+meta.file,location.href)"),
 ('<title>【本地审阅，禁止发布】四科错题本</title>','<title>【限时隔离验收】四科错题本</title>'),
 ('<link rel="canonical" href="https://lanzaihua.github.io/">','<link rel="canonical" href="https://lanzaihua.github.io/test/">'),
 ('<meta property="og:url" content="https://lanzaihua.github.io/">','<meta property="og:url" content="https://lanzaihua.github.io/test/">'),
 ('<link rel="icon" href="/favicon.svg"','<link rel="icon" href="/test/favicon.svg"')]
 if b['shortlinkScopeApproved']:
  swaps.append(('window.__SHORTLINK_API_BASE__ = window.__SHORTLINK_API_BASE__ || ""; window.__SHORTLINK_TURNSTILE_SITE_KEY__ = window.__SHORTLINK_TURNSTILE_SITE_KEY__ || "";','window.__SHORTLINK_API_BASE__ = window.__SHORTLINK_API_BASE__ || "https://four-subject-notebook.pages.dev/api"; window.__SHORTLINK_TURNSTILE_SITE_KEY__ = window.__SHORTLINK_TURNSTILE_SITE_KEY__ || "0x4AAAAAAGXCoHTpX5KkMS_z";'))
 out=s
 for a,z in swaps:out=one(out,a,z)
 rev=out
 for a,z in reversed(swaps):rev=one(rev,z,a)
 require(rev==s,'nonallowlisted alteration')
 return out.encode(),base
def prepare_document(rel,data):
 # The isolated route deliberately rejects /test/index.html. The guide
 # return link must use the same canonical /test/ as the app entry.
 if re.fullmatch(r'guide(?:-(?:zh-TW|en|fr|de|ja|ko|es|ru|pt))?\.html',rel):
  return one(data,b'href="./index.html"',b'href="./"')
 if rel=='404.html':
  return one(one(data,b'href="/"',b'href="/test/"'),b'href="/favicon.svg"',b'href="/test/favicon.svg"')
 if rel in ('legal/privacy.html','legal/terms.html'):
  return one(data,b'href="/favicon.svg"',b'href="/test/favicon.svg"')
 return data
def prepare_bundles(w,p,b):
 require(sha(w)==PINS['closedWorker'] and sha(p)==PINS['closedProxy'],'closed bundle pin mismatch')
 old='scope:"formal-product-mainland-v4",contract:"'+'0'*64+'",startMs:0,endMs:0'
 new='scope:"formal-product-mainland-v4",contract:"'+b['wiringContract']+'",startMs:'+str(b['start']*1000)+',endMs:'+str(b['end']*1000)
 a=old+',accountNameDigests:[]';z=new+',accountNameDigests:'+compact(b['accountNameDigests'])
 ww=one(w,a.encode(),z.encode());pp=one(p,old.encode(),new.encode())
 require(one(ww,z.encode(),a.encode())==w and one(pp,new.encode(),old.encode())==p,'bundle scope drift')
 return ww,pp
def archive_rows(path,prefix=None):
 seen=set();total=0
 with tarfile.open(path,'r:gz') as t:
  for x in t:
   raw=x.name.rstrip('/') if x.isdir() else x.name
   require(raw and not raw.startswith('/') and all(re.fullmatch('[A-Za-z0-9_.-]+',v) and v not in ('.','..') for v in raw.split('/')) and raw not in seen,'unsafe archive member')
   seen.add(raw);require(len(seen)<=600 and (x.isdir() or x.isfile() and not x.linkname),'archive bound/type')
   if x.isdir():continue
   require((raw.startswith(prefix+'/') if prefix else not raw.startswith('test/') and not raw.startswith('formal/')),'archive prefix drift')
   total+=x.size;require(total<=160_000_000 and x.size<=65_000_000,'archive too large')
   yield (raw[len(prefix)+1:] if prefix else raw,t.extractfile(x).read())
def manifest(rows):return sha(canonical(sorted(rows.items())))
def write_tree(path,rows):
 for rel,data in rows:
  f=path/rel;f.parent.mkdir(parents=True,exist_ok=True)
  with f.open('xb') as o:o.write(data)
def pack_overlay(path,rows):
 with path.open('xb') as out:
  with gzip.GzipFile(filename='',fileobj=out,mode='wb',mtime=0) as g:
   with tarfile.open(fileobj=g,mode='w',format=tarfile.USTAR_FORMAT) as t:
    for k,data in sorted(rows):
     i=tarfile.TarInfo(k);i.size=len(data);i.mode=0o644;i.mtime=0;t.addfile(i,io.BytesIO(data))
def reconstruct(raw,digest,expected_review,actual_main,actual_baseline,paths,out,verify_artifacts=True):
 b=parse(raw,digest,expected_review,actual_main,actual_baseline)
 require(not out.exists(),'new output required')
 expected={'template':'closedTemplate','pins':'resourcePins','worker':'closedWorker','proxy':'closedProxy','baseline':'baselineArchive','attestation':'publicRecovery'}
 for k,pin in expected.items():require(paths[k].is_file() and not paths[k].is_symlink() and sha(paths[k].read_bytes())==PINS[pin],'source pin drift '+k)
 pin=json.loads(paths['pins'].read_text());formal=dict(archive_rows(paths['template'],'formal'));old=dict(archive_rows(paths['baseline']))
 fm={k:sha(v) for k,v in formal.items()};om={k:sha(v) for k,v in old.items()}
 require(len(fm)==b['resourceCount'] and fm==pin['resources'] and len(om)==15 and manifest(om)==PINS['baselineManifest'],'resource inventory drift')
 index,base=prepare_index(formal['index.html'].decode('utf8'),b);w,p=prepare_bundles(paths['worker'].read_bytes(),paths['proxy'].read_bytes(),b)
 overlay={}
 for k,data in formal.items():overlay[(base.lstrip('/')+k[5:] if k.startswith('data/') else 'test/'+k)]=index if k=='index.html' else prepare_document(k,data)
 require(len(overlay)==b['resourceCount'] and not set(overlay)&set(old),'overlay escapes root')
 out.mkdir();pack_overlay(out/'test-overlay.tar.gz',list(overlay.items()))
 proof={'testArchiveSha256':sha((out/'test-overlay.tar.gz').read_bytes()),'testIndexSha256':sha(index),'candidateManifest':manifest({**om,**{k:sha(v) for k,v in overlay.items()}}),'timedWorkerSha256':sha(w),'timedProxySha256':sha(p)}
 if verify_artifacts:require(all(b[k]==v for k,v in proof.items()),'materialized artifact pin drift')
 write_tree(out/'baseline',old.items());write_tree(out/'candidate',list(old.items())+list(overlay.items()))
 (out/'timed-worker.mjs').write_bytes(w);(out/'timed-proxy.mjs').write_bytes(p)
 return {**proof,'baseFiles':15,'testFiles':b['resourceCount'],'authorizesDeployment':False}

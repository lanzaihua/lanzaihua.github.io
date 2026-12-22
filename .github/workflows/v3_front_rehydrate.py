"""Exact closed-package reconstruction only; no deployment, secrets, or network."""
import hashlib,json,re,shutil,tempfile
from pathlib import Path
from materialize_frozen_test import load_helper,write_canonical_test
from v3_wiring_review import SCOPE,ZERO
def need(ok,why):
 if not ok:raise ValueError(why)
def sha(b):return hashlib.sha256(b).hexdigest()
def exact(data,before,after):
 need(data.count(before)==1,'ambiguous field')
 return data.replace(before,after,1)
def active_index(front,b,receipt):
 need(sha(front)==receipt['indexSha256'],'closed index changed')
 found=list(re.finditer(rb'__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter\((\{[^\n]+\})\);',front))
 need(len(found)==1,'missing exact adapter config')
 m=found[0];cfg=json.loads(m[1])
 need(cfg['qaFullScope']==SCOPE and cfg['qaWindow']=={'startMs':0,'endMs':0} and cfg['qaWiringDigest']==ZERO and cfg['shareHistoryLedgerEnabled'] is True and cfg['rollout']==b['rollout'],'not exact closed frontier')
 cfg['qaWindow']={'startMs':b['start']*1000,'endMs':b['end']*1000};cfg['qaWiringDigest']=b['wiringContract']
 new=json.dumps(cfg,ensure_ascii=False,separators=(',',':')).encode()
 opened=exact(front,m[1],new);clock=f"Date.now()>={b['start']*1000}&&Date.now()<{b['end']*1000};".encode();opened=exact(opened,b'Date.now()>=0&&Date.now()<0;',clock)
 need(exact(exact(opened,new,m[1]),clock,b'Date.now()>=0&&Date.now()<0;')==front,'non-window bytes changed')
 return opened
def compute(source,b,output,*,verify_pins=True):
 source,output=Path(source),Path(output)
 need(not output.exists(),'output must be new')
 r=json.loads((source/'package-receipt.json').read_text())
 need(r['scope']==SCOPE and r['authorizesDeployment'] is False and r['closedClocks'] is True and r['closedWiring']==ZERO and len(r['candidateFiles'])==221 and len(r['baselineFiles'])==15,'closed package receipt invalid')
 need(all(r[k]==v for k,v in b['wiringPins'].items()) and r['baselineManifest']==b['baselineManifest'] and r['mainCommit']==b['mainCommit'],'candidate pin mismatch')
 for name in ('rollback-pages.tar.gz','frozen-test-template.tar.gz','verify-package-source.py'):
  p=source/name;need(p.is_file() and not p.is_symlink(),'missing immutable input')
 helper=load_helper(source/'verify-package-source.py')
 helper.EXPECTED={'rollback-pages.tar.gz':r['baselineArchiveSha256'],'frozen-test-template.tar.gz':r['candidateArchiveSha256']}
 with tempfile.TemporaryDirectory() as d:
  root=Path(d);baseline=root/'baseline';candidate=root/'candidate';baseline.mkdir()
  helper.unpack(source/'rollback-pages.tar.gz',baseline,False)
  need(helper.files(baseline)==r['baselineFiles'] and helper.manifest(helper.files(baseline))==r['baselineManifest'],'baseline hash drift')
  shutil.copytree(baseline,candidate)
  closed_archive=source/'frozen-test-template.tar.gz'
  if sha(closed_archive.read_bytes())!=r['candidateArchiveSha256']:
   from rebuild_v3_closed_from_patch import build
   rebuilt=root/'frozen-test-template.tar.gz'
   build(closed_archive,source/'closed-v3-index.patch.b64',rebuilt,r)
   closed_archive=rebuilt
  helper.unpack(closed_archive,candidate,True)
  allfiles=helper.files(candidate);need(allfiles=={**r['baselineFiles'],**r['candidateFiles']},'closed candidate hash drift')
  index=candidate/'test/index.html';data=active_index(index.read_bytes(),b,r);index.write_bytes(data)
  after=helper.files(candidate);need([k for k in sorted(after) if after[k]!=allfiles[k]]==['test/index.html'],'materialized scope drift')
  archive=root/'test-only.tar.gz';write_canonical_test(candidate,archive)
  result={'testArchiveSha256':sha(archive.read_bytes()),'testIndexSha256':sha(data),'candidateManifest':helper.manifest(after)}
  # Production-capable workflow must always require all three exact pins.
  if verify_pins:need(all(b[k]==v for k,v in result.items()),'active package digest drift')
  if verify_pins:
   output.mkdir();shutil.copytree(baseline,output/'baseline');shutil.copytree(candidate,output/'candidate')
  return {**result,'baselineFiles':15,'templateFiles':221,'authorizesDeployment':False,'provesMainlandAcceptance':False}

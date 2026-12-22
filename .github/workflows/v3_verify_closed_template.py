"""Only verifies exact closed review package and untouched root rollback, no provider writes."""
import hashlib,json,re,tempfile,sys,subprocess
from html.parser import HTMLParser
from pathlib import Path
from rebuild_v3_closed_from_patch import build
from materialize_frozen_test import load_helper
def need(ok,why):
 if not ok:raise ValueError(why)
class ScriptCollector(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=False);self.scripts=[];self.current=None
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='script' and not a.get('src') and a.get('type','') in ('','text/javascript','application/javascript','module'):self.current=[]
 def handle_endtag(self,tag):
  if tag=='script' and self.current is not None:self.scripts.append(''.join(self.current));self.current=None
 def handle_data(self,data):
  if self.current is not None:self.current.append(data)
def verify(source):
 source=Path(source);r=json.loads((source/'package-receipt.json').read_text());p=json.loads((source/'template-pin.json').read_text())
 need(r.get('scope')=='account-share-trash-ledger-v3' and r.get('authorizesDeployment') is False and r.get('provesMainlandAcceptance') is False and r.get('closedClocks') is True and r.get('closedWiring')=='0'*64,'not exact closed review')
 need(p['baselineArchiveSha256']==r['baselineArchiveSha256'] and p['baselineManifest']==r['baselineManifest'] and p.get('closedClocks') is True and p.get('authorizesDeployment') is False,'rollback pin changed')
 proxy=source/'closed-v3-runtime-proxy.mjs';proxytest=source/'closed-v3-runtime-proxy.test.mjs'
 need(proxy.is_file() and proxytest.is_file() and not proxy.is_symlink() and not proxytest.is_symlink(),'missing reviewed proxy and regression')
 need(hashlib.sha256(proxy.read_bytes()).hexdigest()==r['closedProxySha256'],'closed proxy exact source mismatch')
 tested=subprocess.run(['node','--test',str(proxytest)],capture_output=True,timeout=60)
 need(tested.returncode==0,'isolated runtime binding projection regression failed')
 print(tested.stdout.decode('utf-8',errors='replace'),file=sys.stderr,end='')
 with tempfile.TemporaryDirectory() as tmp:
  root=Path(tmp);archive=root/'frozen-test-template.tar.gz';build(source/'frozen-test-template.tar.gz',source/'closed-v3-index.patch.b64',archive,r)
  helper=load_helper(source/'verify-package-source.py');helper.EXPECTED={'rollback-pages.tar.gz':r['baselineArchiveSha256'],'frozen-test-template.tar.gz':r['candidateArchiveSha256']}
  baseline=root/'baseline';candidate=root/'candidate';baseline.mkdir();candidate.mkdir()
  helper.unpack(source/'rollback-pages.tar.gz',baseline,False);helper.unpack(archive,candidate,True)
  need(helper.files(baseline)==r['baselineFiles'] and len(r['baselineFiles'])==15 and helper.manifest(helper.files(baseline))==r['baselineManifest'],'original rollback differs')
  need(helper.files(candidate)==r['candidateFiles'] and len(r['candidateFiles'])==221,'candidate differs')
  index=(candidate/'test/index.html').read_text()
  cfgs=re.findall(r'__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter\((\{[^\n]+\})\);',index);need(len(cfgs)==1,'ambiguous config')
  scripts=ScriptCollector();scripts.feed(index);need(len(scripts.scripts)==8,'inline script inventory changed')
  for i,script in enumerate(scripts.scripts):
   file=root/('inline-'+str(i)+'.mjs');file.write_text(script)
   result=subprocess.run(['node','--check',str(file)],capture_output=True,timeout=30)
   need(result.returncode==0,'inline script syntax error')
  c=json.loads(cfgs[0]);need(c['qaFullScope']==r['scope'] and c['qaWindow']=={'startMs':0,'endMs':0} and c['qaWiringDigest']=='0'*64 and c['shareHistoryLedgerEnabled'] is True and c['trashEnabled'] is True and c['accountDeletionEnabled'] is False and c['attachmentsEnabled'] is False,'candidate not closed')
 return {'baselineFiles':15,'templateFiles':221,'closedClocks':True,'authorizesDeployment':False,'provesMainlandAcceptance':False}
if __name__=='__main__':print(json.dumps(verify(Path(sys.argv[1]))))

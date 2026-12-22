"""Strict per-job ephemeral reconstruction. No provider or Git writes."""
import base64,importlib,json,os,re,subprocess,sys,time
from pathlib import Path
from v4_literal import parse,sha,BASELINE,require
from v4_materialize import reconstruct,archive_rows,manifest,write_tree
from v4_restore_baseline import restore_baseline
REPO='lanzaihua/lanzaihua.github.io';REF='refs/heads/review/notebook-main-acceptance';REPO_ID='1429997824'
def raw_literal(e):
 b64=e.get('LITERAL_MANIFEST_B64','');digest=e.get('APPROVED_MANIFEST_SHA256','')
 require(type(b64) is str and 0<len(b64)<=10924 and re.fullmatch('[a-f0-9]{64}',digest),'invalid literal dispatch input')
 b=base64.b64decode(b64,validate=True);require(base64.b64encode(b).decode()==b64 and sha(b)==digest,'noncanonical or changed literal')
 return b,digest
def runtime(e,checkout):
 require(e.get('GITHUB_REPOSITORY')==REPO and e.get('GITHUB_REPOSITORY_ID')==REPO_ID and e.get('GITHUB_REF')==REF and e.get('GITHUB_EVENT_NAME')=='workflow_dispatch' and e.get('GITHUB_RUN_ATTEMPT')=='1' and re.fullmatch('[a-f0-9]{40}',checkout) and e.get('GITHUB_SHA')==checkout,'wrong checkout runtime')
def source_paths(workflows):
 q=workflows.parent/'qa-v4'
 return {'template':q/'closed-formal-template.tar.gz','pins':q/'formal-template-pins.json','worker':q/'closed-worker.bundle.mjs','proxy':q/'closed-proxy.bundle.mjs','attestation':q/'public-safe-recovery-attestation.json','baseline':workflows/'rollback-pages.tar.gz'}
def baseline_only(b,archive,out):
 require(not out.exists() and sha(archive.read_bytes())==b['pins']['baselineArchive'],'wrong output or baseline pin')
 old=dict(archive_rows(archive));require(len(old)==15 and manifest({k:sha(v) for k,v in old.items()})==b['pins']['baselineManifest'],'baseline differs')
 out.mkdir(parents=True);write_tree(out,old.items())
 return {'baselineFiles':15,'authorizesDeployment':False,'candidateRequired':False}
def stage(e,source,out,actual_main,now,phase,checkout):
 runtime(e,checkout);raw,digest=raw_literal(e);source=Path(source);out=Path(out)
 p=source_paths(source);target=source/'batch.json';require(target.is_file() and not target.is_symlink(),'missing runner-local manifest')
 b=parse(raw,digest,checkout,actual_main,BASELINE)
 if phase in ('watch-package','watch-arm','watch-observer'):
  require(b['start']-1800<=now<=b['start']-180,'outside watcher prep')
  result=baseline_only(b,p['baseline'],out/'baseline') if phase=='watch-arm' else reconstruct(raw,digest,checkout,actual_main,BASELINE,p,out)
 elif phase in ('publish-package','publish-preflight','publish-deploy'):
  parse(raw,digest,checkout,actual_main,BASELINE,'publish-package',now)
  if phase!='publish-package':
   l=json.loads(e['APPROVED_TIMED_PUBLISH_LEASE']);r=json.loads(e['APPROVED_TIMED_RESTORE_LEASE'])
   require(l.get('mode')=='timed-v4-publish-only' and r.get('mode')=='timed-v4-restore-only' and l.get('manifestSha256')==r.get('manifestSha256')==digest and l.get('commit')==r.get('commit')==checkout,'wrong protected V4 pins')
  result=reconstruct(raw,digest,checkout,actual_main,BASELINE,p,out)
 elif phase=='restore-deploy':
  lease=json.loads(e['APPROVED_TIMED_RESTORE_LEASE']);out.mkdir()
  result=restore_baseline(raw,digest,e,lease,actual_main,BASELINE,p['baseline'],out/'baseline',now)
 elif phase=='restore-record':
  require(b['end']<=now<=b['end']+900,'outside restore record period');result=baseline_only(b,p['baseline'],out/'baseline')
 else:raise ValueError('unknown stage phase')
 tmp=source/'.v4-manifest-ephemeral';require(not tmp.exists(),'manifest already staged')
 with tmp.open('xb') as f:f.write(raw)
 os.replace(tmp,target)
 return {**result,'scope':b['scope'],'manifestSha256':digest,'authorizesDeployment':False}
if __name__=='__main__':
 gate=importlib.import_module('v4_pages_live_gate')
 e=os.environ;source=Path(__file__).parent
 checkout=subprocess.check_output(['git','rev-parse','HEAD'],cwd=source,text=True,timeout=5).strip()
 main=gate.api('git/ref/heads/main')['object']['sha']
 print(json.dumps(stage(e,source,Path(sys.argv[2]),main,int(time.time()),sys.argv[1],checkout),sort_keys=True))

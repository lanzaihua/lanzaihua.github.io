"""Executable runner-local packaging entry point (no deployment).
Usage: runner-v5.py <stage> <fresh output directory>. No credential output.
The actual deployment and restoration gates are intentionally separate.
"""
import importlib,json,os,subprocess,sys,time
from pathlib import Path
s=importlib.import_module('stage-v5');readers=importlib.import_module('runner-readers-v5')
H=Path(__file__).resolve().parent.parent
def main(argv,e=os.environ):
 if len(argv)!=2:raise SystemExit('expected stage and new output directory')
 phase,output=argv;out=Path(output).resolve();temp=Path(e['RUNNER_TEMP']).resolve()
 s.need(temp in out.parents and not out.exists(),'runner-local fresh output required')
 checkout=subprocess.check_output(['git','rev-parse','HEAD'],cwd=H,encoding='utf8',timeout=5).strip()
 cf=None
 if phase not in ('restore-deploy','restore-record','publish-deploy'):
  token=e.get('NOTEBOOK_QA_READ_ONLY_TOKEN','')
  cf,_=readers.cloud_reader(token)
 x=s.stage(e,phase,checkout,readers.github_reader,cf,H/'closed-main-template-v5.tar.gz',H/'rollback-pages.tar.gz',out,int(time.time()))
 # Keep only allowlisted non-sensitive result fields.
 print(json.dumps({k:x[k] for k in ('manifestSha256','scope','authorizesDeployment')},sort_keys=True))
if __name__=='__main__':main(sys.argv[1:])

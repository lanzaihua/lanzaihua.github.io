"""Read-only independent route observer, exact pre-open staging plus one proof POST."""
import importlib,json,os,sys,time
from pathlib import Path
s=importlib.import_module('stage-v5');o=importlib.import_module('observer-v5');readers=importlib.import_module('runner-readers-v5')
def main():
 e=os.environ;root=Path(e['RUNNER_TEMP'])/'notebook-observe';raw,digest=s.raw_literal(e);b=json.loads(raw)
 # The previous protected same-job step captured and verified actual provider
 # metadata. Refuse any credential in this public observation step.
 s.need(not any(e.get(k) for k in ('GH_TOKEN','NOTEBOOK_QA_READ_ONLY_TOKEN','NOTEBOOK_QA_D1_READ_TOKEN','APPROVED_TIMED_PUBLISH_LEASE','APPROVED_TIMED_RESTORE_LEASE')),'observer must be credential-free')
 s.need((root/'batch.json').read_bytes()==raw,'same-job manifest changed')
 actual=json.loads((root/'closed-provider.json').read_bytes(),object_pairs_hook=s.l.dupe)
 while time.time()<b['start']:time.sleep(min(3,b['start']-time.time()))
 html=(root/'candidate/test/index.html').read_bytes()
 r=o.observe(raw,digest,actual,html)
 s.need(r['verified'] is True and r['routeCount']==28 and r['proofVerified'] is True,'independent observer failed')
 print(json.dumps({k:r[k] for k in ('contract','manifestSha','routeCount','proofVerified','verified','authorizesDeployment')},sort_keys=True))
if __name__=='__main__':main()

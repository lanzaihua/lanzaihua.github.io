"""Check exact staged sources and orchestration fixtures without provider credentials."""
import json,os,subprocess,tempfile,sys
from pathlib import Path
import reconstruct as r
H=Path(__file__).resolve().parent
def main():
 b=json.loads((H/'compile-fixture.json').read_text());raw=r.literal.canon(b);digest=r.sha(raw)
 actual=dict(actual_review=b['reviewCommit'],actual_main=b['mainCommit'],actual_baseline=b['baselineReceipt'],actual_versions=b['cloudVersions'],actual_preview=b['closedPreview'])
 # The fixture is an offline-only fixed batch in the distant future. Never
 # substitute current clocks or create real credentials from this test.
 with tempfile.TemporaryDirectory() as d:
  d=Path(d)
  p=r.reconstruct(raw,digest,actual,H/'closed-main-template-v5.tar.gz',H/'rollback-pages.tar.gz',d/'a',now=b['start']-1000,verify=False)
  for k in ('candidateIndexSha','overlaySha','candidateManifest'):b[k]=p[k]
  raw=r.literal.canon(b);digest=r.sha(raw)
  q=r.reconstruct(raw,digest,actual,H/'closed-main-template-v5.tar.gz',H/'rollback-pages.tar.gz',d/'b',now=b['start']-1000)
  assert p==q and len(r.inventory(d/'b/candidate'))==307 and len(r.inventory(d/'b/baseline'))==15
 for name in ('test-runner-readers.py','test-active-provider.py','test-isolated-attestation-v5.py','test-two-stage-preview.py','test-closed-surface.py','test-queue-v5.py'):
  subprocess.run([sys.executable,str(H/'protected'/name)],cwd=H,check=True,timeout=30)
 print(json.dumps({'deterministicCandidateFiles':307,'recoverableOriginalFiles':15,'authorizesDeployment':False,'provesMainlandAcceptance':False}))
if __name__=='__main__':main()

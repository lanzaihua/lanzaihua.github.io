"""Check both immutable archive inventories without provider credentials."""
import importlib,json,tempfile
from pathlib import Path
s=importlib.import_module('stage-v5');r=s.rec;h=r.H
def main():
 raw=(h/'static-pins.json').read_bytes();r.req(r.sha(raw)==r.PINFILE,'static pins drift')
 p=json.loads(raw)
 with tempfile.TemporaryDirectory() as tmp:
  t=Path(tmp)
  r.extract(h/'closed-main-template-v5.tar.gz',p['files'],t/'src','formal',r.literal.PINNED['templateSha'])
  r.extract(h/'rollback-pages.tar.gz',p['baseline'],t/'base','',r.literal.PINNED['baselineArchive'])
  a=r.inventory(t/'src');b=r.inventory(t/'base')
  r.req(len(a)==292 and len(b)==15 and r.sha(r.canon(sorted(b.items())))==r.literal.PINNED['baselineManifest'],'archive inventory drift')
  r.req(a['index.html']==r.literal.PINNED['sourceIndex'],'closed index mismatch')
  print(json.dumps({'closedTemplateFiles':len(a),'originalFiles':len(b),'authorizesDeployment':False,'provesMainlandAcceptance':False},sort_keys=True))
if __name__=='__main__':main()

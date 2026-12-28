"""Exact closed V5 source + artifact gate; no write or deployment authority.
Run against a separately restored source tree and immutable pinned archive.
Does not waive browser, legal, or real-mainland acceptance gates.
"""
import hashlib,json,os,re,subprocess,sys,tempfile
from pathlib import Path
import reconstruct as r
H=Path(__file__).resolve().parent
SOURCE_PINS="f063ee2471a96ad2ebdcd7bedffec663735d9476ff3ae4e46735b18e5d500a5a"
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def main():
 if len(sys.argv)!=3:raise SystemExit('usage: quality-v5-product.py <restored source root> <node dependency root>')
 src=Path(sys.argv[1]).resolve();node=Path(sys.argv[2]).resolve()
 pins_bytes=(H/'quality-v5-source-pins.json').read_bytes()
 r.req(sha(H/'quality-v5-source-pins.json')==SOURCE_PINS,'source pin manifest mismatch')
 pins=json.loads(pins_bytes)
 r.req(type(pins) is dict and len(pins)>50,'source inventory invalid')
 for name,digest in pins.items():
  r.req(r.safe(name),'unsafe pinned source path')
  file=src/name;r.req(file.is_file() and not file.is_symlink() and sha(file)==digest,'restored source differs '+name)
 pbytes=(H/'static-pins.json').read_bytes();r.req(r.sha(pbytes)==r.PINFILE,'artifact pins changed');p=json.loads(pbytes)
 archive=Path(os.environ.get('NOTEBOOK_V5_TEMPLATE_ARCHIVE',str(H/'closed-main-template-v5.tar.gz')))
 with tempfile.TemporaryDirectory(prefix='notebook-v5-quality-') as tmp:
  out=Path(tmp)/'closed'
  r.extract(archive,p['files'],out,'formal',r.literal.PINNED['templateSha'])
  html=out/'index.html';r.req(sha(html)==r.literal.PINNED['sourceIndex'],'closed index changed')
  # compiled flags and exact source/closed candidate first. Playwright cannot
  # connect to real provider: synthetic HTTPS origin interception only.
  s=html.read_text();r.req('notebook-formal-review.invalid' in s and 'Local review artifact: public deployment prohibited' in s,'not closed review artifact')
  env={**os.environ,'FORMAL_NODE_ROOT':str(node),'NODE_PATH':str(node/'node_modules'),'ACCOUNT_TEST_COMPILED':str(html),'SYNC_TEST_COMPILED':str(html),'TAX_TEST_COMPILED':str(html),'TAX_LOCALE_COMPILED':str(out),'MONOPOLY_COMPILED':str(out),'MONOPOLY_LOCALE_COMPILED':str(out),'PROJECTION_COMPILED':str(out)}
  if os.environ.get('FORMAL_BROWSER_ONLY')=='1':
   subprocess.run(['node',str(H/'quality-v5-browser.cjs'),str(out)],env=env,cwd=src,check=True,timeout=240)
   return
  selected=['account-flow-locales','home-footer-locales','sync-state-locales','storage-hints-locales','trash-dialog-locales','share-safety-locales','main-test-no-provider','main-test-share-session','formal-deeplink','review-ui','tangent-approx-locales','tax-bank-figures','tax-locales','monopoly-fixes','monopoly-locales','projection-figures','projection-locales']
  tests=['tools/qa-'+n+'.test.cjs' for n in selected]
  r.req(all(n in pins for n in tests),'unbound test input')
  subprocess.run(['node','--test',*tests],env=env,cwd=src,check=True,timeout=120)
  # Verify docs against independently pinned source and built guide links;
  # retain old release gate asserting legal effectiveness is not yet proven.
  subprocess.run(['node','--test','tools/qa-full-document-release-gate-2037.cjs'],env=env,cwd=src,check=True,timeout=30)
  from html.parser import HTMLParser
  class Links(HTMLParser):
   def __init__(self):super().__init__();self.links=[]
   def handle_starttag(self,t,a):
    a=dict(a)
    if t=='a' and 'github.com' in a.get('href',''):self.links.append(a['href'])
  for language in ('zh-CN','zh-TW','en','de','fr','es','ja','ko','ru','pt'):
   sfx='' if language=='zh-CN' else '-'+language
   f=out/('guide'+sfx+'.html');r.req(f.is_file(),'missing guide')
   q=Links();q.feed(f.read_text())
   suffix='' if language=='zh-CN' else '.'+language
   r.req(len(q.links)==1 and q.links[0].endswith('/README'+suffix+'.md'),'wrong single guide repository link')
 print(json.dumps({'closedSourceFiles':len(pins),'closedProductFiles':292,'authorizesDeployment':False,'provesMainlandAcceptance':False,'requiresRealBrowser':True}))
if __name__=='__main__':main()

"""Offline provider-job package builder. Retains independent rollback artifact.
No provider access, workflow dispatch, credentials, or deployment authority.
"""
from pathlib import Path
import hashlib,importlib.util,json,re,subprocess,tarfile,tempfile
H=Path(__file__).resolve().parent
s=importlib.util.spec_from_file_location('literal',H/'literal-v5.py')
literal=importlib.util.module_from_spec(s);s.loader.exec_module(literal)
sha=literal.sha;canon=literal.canon;req=literal.req
PINFILE='8ac839f76c39ae8b9983a4d853ee3de38c1d87426e71e3942d512cc8c0bdacc1'
def safe(name):
 return bool(name) and all(re.fullmatch(r'[A-Za-z0-9_.-]+',x) and x not in ('.','..') for x in name.split('/'))
def extract(archive,rows,out,prefix,archive_pin):
 req(archive.is_file() and not archive.is_symlink() and sha(archive.read_bytes())==archive_pin,'archive pin changed')
 req(not out.exists(),'target exists')
 expected={r['name']:r for r in rows};req(len(expected)==len(rows),'duplicate pin')
 seen=set();files=set();total=0
 with tarfile.open(archive,'r:gz') as t:
  for x in t:
   n=x.name.rstrip('/') if x.isdir() else x.name
   req(len(seen)<600 and safe(n) and n not in seen and not x.linkname,'unsafe member')
   seen.add(n)
   if x.isdir():
    if prefix and n==prefix:continue
    rel=n[len(prefix)+1:] if prefix and n.startswith(prefix+'/') else n
    req(any(k.startswith(rel+'/') for k in expected),'unexpected directory');continue
   req(x.isfile() and (not prefix or n.startswith(prefix+'/')),'unsafe file type or prefix')
   rel=n[len(prefix)+1:] if prefix else n;r=expected.get(rel)
   req(r is not None and rel not in files and x.size==r['bytes'] and 0<=x.size<=65_000_000,'file inventory mismatch')
   total+=x.size;req(total<=160_000_000,'archive too large')
   b=t.extractfile(x).read();req(len(b)==x.size and sha(b)==r['sha256'],'file pin mismatch')
   p=out/rel;p.parent.mkdir(parents=True,exist_ok=True)
   with p.open('xb') as f:f.write(b)
   files.add(rel)
 req(files==set(expected),'missing archive files')
def inventory(root):
 result={}
 for p in root.rglob('*'):
  req(not p.is_symlink(),'symlink in output')
  if p.is_dir():continue
  rel=p.relative_to(root).as_posix();req(p.is_file() and safe(rel),'unsafe output')
  result[rel]=sha(p.read_bytes())
 return result
def reconstruct(raw,digest,actual,template,baseline,out,*,now,phase='prepare',verify=True):
 literal.parse(raw,digest,**actual,now=now,phase=phase)
 return reconstruct_verified_bytes(raw,template,baseline,out,verify=verify)

def reconstruct_verified_bytes(raw,template,baseline,out,*,verify=True):
 # Caller must first validate independent metadata, or a protected full lease
 # and follow the separate live active-provider gate. This only verifies bytes.
 b=json.loads(raw);pinpath=H/'static-pins.json'
 pbytes=pinpath.read_bytes();req(sha(pbytes)==PINFILE,'pin file changed')
 pins=json.loads(pbytes);req(len(pins['files'])==292 and len(pins['baseline'])==15,'wrong count')
 req(not out.exists(),'output exists');out.mkdir()
 with tempfile.TemporaryDirectory(prefix='notebook-v5-build-') as work:
  work=Path(work);src=work/'source';test=work/'test-overlay';batch=work/'batch.json';batch.write_bytes(raw)
  extract(baseline,pins['baseline'],out/'baseline','',b['pins']['baselineArchive'])
  old=inventory(out/'baseline');req(len(old)==15 and sha(canon(sorted(old.items())))==b['pins']['baselineManifest'],'rollback manifest changed')
  extract(template,pins['files'],src,'formal',b['pins']['templateSha'])
  receipt=json.loads(subprocess.check_output(['node',str(H/'invoke-materialize.mjs'),str(src),str(test),str(batch),str(pinpath)],timeout=90))
  new=inventory(test)
  req(len(new)==292 and all(k.startswith('test/') for k in new) and not set(new)&set(old),'overlay escaped root')
  req(new.get('test/index.html')==receipt['testIndexSha256'],'HTML pin mismatch')
  req(new=={r['name']:r['sha256'] for r in receipt['files']},'rendered files differ')
  proof={'candidateIndexSha':new['test/index.html'],'overlaySha':receipt['overlayManifest'],'candidateManifest':sha(canon(sorted({**old,**new}.items()))),'testFiles':292,'rootFiles':15,'authorizesDeployment':False}
  if verify:req(all(proof[k]==b[k] for k in ('candidateIndexSha','overlaySha','candidateManifest')),'materialized artifact digest drift')
  candidate=out/'candidate'
  import shutil
  shutil.copytree(out/'baseline',candidate)
  shutil.copytree(test/'test',candidate/'test')
  req(inventory(candidate)=={**old,**new},'combined output drift')
 return proof

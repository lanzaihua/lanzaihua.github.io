"""Rebuild the new closed test-only archive from the already pinned old archive
and one byte-pinned patch. No network, publication, clocks or credentials.
"""
import base64,gzip,hashlib,io,json,re,subprocess,tarfile,tempfile
from pathlib import Path,PurePosixPath
def need(ok,why):
 if not ok:raise ValueError(why)
def sha(b):return hashlib.sha256(b).hexdigest()
OLD_ARCHIVE='b45f62b206693702e2f61d2c891946e8206364c4c03fb7c6d5650f0333f772db'
OLD_INDEX='e38ad8876ddccebe1a2f52b3578656ba892e91e5a5b7f3c286b3a60c84f8d79e'
PATCH='f7531c27b413ae7231d53d23751c1435f90fe055f4bb4080db844b018f9c4f1a'
def build(old_archive,patch_file,out,receipt):
 old_archive,patch_file,out=map(Path,(old_archive,patch_file,out))
 need(old_archive.is_file() and not old_archive.is_symlink() and patch_file.is_file() and not patch_file.is_symlink() and not out.exists(),'unsafe source or destination')
 need(sha(old_archive.read_bytes())==OLD_ARCHIVE,'old archive changed')
 enc=patch_file.read_bytes()
 need(len(enc)<100000,'patch too large')
 patch=base64.b64decode(enc,validate=True)
 need(base64.b64encode(patch)==enc and sha(patch)==PATCH,'patch bytes differ')
 files={};total=0;seen=set()
 with tarfile.open(old_archive,'r:gz') as tf:
  for f in tf:
   p=PurePosixPath(f.name)
   need(not p.is_absolute() and p.parts and p.parts[0]=='test' and '..' not in p.parts and all(re.fullmatch(r'[A-Za-z0-9_.-]+',x) for x in p.parts) and p not in seen,'unsafe package path')
   seen.add(p);need(len(seen)<=400 and not f.linkname,'unsafe archive inventory')
   if f.isdir():continue
   need(f.isfile() and f.size<=64000000,'unsafe archive member')
   total+=f.size;need(total<125000000,'archive limit')
   files[str(p)]=tf.extractfile(f).read()
 need(len(files)==221 and sha(files['test/index.html'])==OLD_INDEX,'old index differs')
 with tempfile.TemporaryDirectory() as tmp:
  root=Path(tmp);entry=root/'original-index.html';entry.write_bytes(files['test/index.html']);p=root/'patch';p.write_bytes(patch)
  result=subprocess.run(['patch','--batch','--binary','--fuzz=0','--no-backup-if-mismatch','--output',str(root/'candidate-index.html'),str(entry),str(p)],cwd=root,capture_output=True,timeout=30)
  need(result.returncode==0,'patch did not apply precisely')
  files['test/index.html']=(root/'candidate-index.html').read_bytes()
 need(sha(files['test/index.html'])==receipt['indexSha256'] and {k:sha(v) for k,v in files.items()}==receipt['candidateFiles'],'patched file digest mismatch')
 with out.open('xb') as raw:
  with gzip.GzipFile(filename='',fileobj=raw,mode='wb',mtime=0) as z:
   with tarfile.open(mode='w|',fileobj=z) as tf:
    for k,v in sorted(files.items()):
     f=tarfile.TarInfo(k);f.size=len(v);f.mode=0o644;f.mtime=0;tf.addfile(f,io.BytesIO(v))
 need(sha(out.read_bytes())==receipt['candidateArchiveSha256'],'closed rebuilt archive changed')
 return {'testFiles':221,'closed':True,'authorizesDeployment':False}

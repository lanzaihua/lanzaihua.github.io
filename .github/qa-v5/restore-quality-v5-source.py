"""Read deterministic archive into fresh runner temp; reject all unpinned bytes."""
import json,hashlib,tarfile,sys
from pathlib import Path
import reconstruct as r
import importlib
q=importlib.import_module('quality-v5-product')
H=Path(__file__).resolve().parent
ARCHIVE_SHA='4ef062311f6f5b5e369ae66abdd0a43d113f2f10e708a6d5f5e0fb475d28f231'
def restore(archive,out):
 r.req(archive.is_file() and not archive.is_symlink() and q.sha(archive)==ARCHIVE_SHA,'source archive mismatch')
 pins=H/'quality-v5-source-pins.json';r.req(q.sha(pins)==q.SOURCE_PINS,'manifest mismatch')
 expected=json.loads(pins.read_bytes());seen=set();total=0
 r.req(not out.exists(),'restore output exists')
 with tarfile.open(archive,'r:gz') as t:
  for x in t:
   r.req(x.isfile() and not x.linkname and x.name.startswith('source/') and 0<=x.size<=65_000_000,'unsafe source member')
   name=x.name[7:];r.req(r.safe(name) and name in expected and name not in seen,'unexpected source member')
   total+=x.size;r.req(total<=200_000_000,'archive limit')
   body=t.extractfile(x).read();r.req(len(body)==x.size and r.sha(body)==expected[name],'source bytes mismatch')
   p=out/name;p.parent.mkdir(parents=True,exist_ok=True)
   with p.open('xb') as f:f.write(body)
   seen.add(name)
 r.req(seen==set(expected),'source inventory missing')
 return len(seen)
if __name__=='__main__':print(restore(Path(sys.argv[1]),Path(sys.argv[2])))

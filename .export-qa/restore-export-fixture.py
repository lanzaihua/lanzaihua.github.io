import hashlib, io, json, tarfile, sys
from pathlib import Path
p=Path(__file__).resolve().parent
bundle=(p/'export-candidate.tar.gz').read_bytes()
lock=json.loads((p/'candidate-manifest.json').read_text())
dig=lambda x:hashlib.sha256(x).hexdigest()
assert lock['publish'] is False and dig(bundle)==lock['archive']
dest=Path(sys.argv[1])
with tarfile.open(fileobj=io.BytesIO(bundle),mode='r:gz') as t:
 members=t.getmembers()
 assert {m.name for m in members}==set(lock['files']) and len(members)==len(lock['files'])
 for m in members:
  assert m.isfile() and not m.name.startswith('/') and '..' not in Path(m.name).parts
  blob=t.extractfile(m).read()
  assert dig(blob)==lock['files'][m.name]
  dest.joinpath(m.name).parent.mkdir(parents=True,exist_ok=True)
  dest.joinpath(m.name).write_bytes(blob)
print('Candidate HTML SHA-256: '+lock['files']['index.html'])

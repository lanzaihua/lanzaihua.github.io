import importlib,base64,os,json,contextlib,io
from pathlib import Path
m=importlib.import_module('closed-surface-v5');b=json.loads((Path(__file__).resolve().parent.parent/'compile-fixture.json').read_text())
raw=m.s.l.canon(b);d=m.s.l.sha(raw)
os.environ.update(LITERAL_MANIFEST_B64=base64.b64encode(raw).decode(),APPROVED_MANIFEST_SHA256=d,GITHUB_SHA=b['reviewCommit'])
import time
old=time.time;time.time=lambda:b['start']-1000
try:
 calls=[]
 def route(r,opened):calls.append(r);assert not opened;return dict(route=r,verified=True,status=404)
 m.o.options=route
 with contextlib.redirect_stdout(io.StringIO()) as out:m.main()
 assert len(calls)==28 and json.loads(out.getvalue())['closedRoutes']==28
 m.o.options=lambda r,opened:dict(route=r,verified=False,status=204)
 try:m.main()
 except ValueError:pass
 else:raise AssertionError('open response accepted')
finally:time.time=old
print('28 exact closed route fixture, no proof POST; unexpected open response rejected.')

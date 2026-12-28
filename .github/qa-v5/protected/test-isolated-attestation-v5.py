import importlib,runpy,json,tempfile,base64,subprocess,copy
from pathlib import Path
m=importlib.import_module('isolated-attestation-v5')
f=runpy.run_path(str(Path(__file__).with_name('test-active-provider.py')))
b=f['b'];digest=f['digest'];lease=copy.deepcopy(f['lease']);t=b['start']
x={'schema':1,'purpose':'closed-scoped-db-preopen','manifestSha256':digest,'contract':b['contract'],'reviewCommit':b['reviewCommit'],'start':t,'end':b['end'],'observedAt':t-220,'guardHashes':lease['timedGuardHashes'],'closedVersions':b['cloudVersions'],'closedPreview':b['closedPreview'],'databases':{r:{'id':id,'closedMarker':0,'guardCount':b['guards'][r],'temporaryCount':0} for r,id in [('auth',m.a.AUTH),('data',m.a.DATA),('share',m.a.SHARE)]}}
with tempfile.TemporaryDirectory() as root:
 p=Path(root);key=p/'private.pem';subprocess.run(['openssl','genpkey','-algorithm','ED25519','-out',str(key)],check=True,capture_output=True)
 pub=subprocess.check_output(['openssl','pkey','-in',str(key),'-pubout'],encoding='ascii')
 def sign(raw):
  (p/'receipt').write_bytes(raw)
  return base64.b64encode(subprocess.check_output(['openssl','pkeyutl','-sign','-inkey',str(key),'-rawin','-in',str(p/'receipt')])).decode()
 raw=m.l.canon(x);sig=sign(raw)
 lease.update(operatorReceiptSha256=m.l.sha(raw),operatorKeySha256=m.l.sha(pub.encode()))
 restore=lease|{'mode':'timed-v5-restore-only'}
 assert m.verify(raw,sig,pub,b,lease,restore,digest,t+20)['verified']
 def reject(q,sig=sig,key=pub,now=t+20,ls=lease,rs=restore):
  try:m.verify(q,sig,key,b,ls,rs,digest,now)
  except (ValueError,KeyError):return
  raise AssertionError('bad receipt accepted')
 reject(raw,sig=base64.b64encode(b'x'*64).decode());reject(raw,now=t+151);reject(raw,rs=restore|{'operatorKeySha256':'0'*64})
 for change in [lambda z:z.update(observedAt=t-601),lambda z:z.update(contract='0'*64),lambda z:z['databases']['auth'].update(closedMarker=1),lambda z:z['databases']['share'].update(id=m.a.DATA),lambda z:z['databases']['data'].update(temporaryCount=1),lambda z:z['guardHashes'].update(data='0'*64),lambda z:z.update(unexpected='private-row')]:
  v=copy.deepcopy(x);change(v);new=m.l.canon(v);ls=lease|{'operatorReceiptSha256':m.l.sha(new)};rs=restore|{'operatorReceiptSha256':m.l.sha(new)}
  reject(new,sig=sign(new),ls=ls,rs=rs)
print('Actual Ed25519 detached signature verified; 10 stale, invalid-scope, wrong guard or tampered signatures fail. No real credential or provider write.')

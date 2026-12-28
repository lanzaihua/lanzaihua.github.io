import base64,copy,importlib,json,runpy,subprocess,tempfile
from pathlib import Path
a=importlib.import_module('active-provider-v5');s=importlib.import_module('isolated-attestation-v5')
f=runpy.run_path(str(Path(__file__).with_name('test-active-provider.py')))
b=f['b'];digest=f['digest'];preview=f['preview'];lease=copy.deepcopy(f['lease']);start=b['start']
with tempfile.TemporaryDirectory() as root:
 p=Path(root);key=p/'key';subprocess.run(['openssl','genpkey','-algorithm','ED25519','-out',str(key)],check=True,capture_output=True)
 pub=subprocess.check_output(['openssl','pkey','-in',str(key),'-pubout'],encoding='ascii')
 def sign(raw):
  (p/'receipt').write_bytes(raw)
  return base64.b64encode(subprocess.check_output(['openssl','pkeyutl','-sign','-inkey',str(key),'-rawin','-in',str(p/'receipt')])).decode()
 lease.update(watchRun=12,operatorKeySha256=a.l.sha(pub.encode()))
 restore=lease|{'mode':'timed-v5-restore-only'}
 receipt={'schema':1,'purpose':'timed-preview-after-protected-preflight','manifestSha256':digest,'contract':b['contract'],'previewPlan':lease['timedPreviewPlan'],'timedPreview':preview,'watchRun':12,'publisherRun':13,'protectedPreflightCompletedAt':start-210,'observedAt':start-90,'closedReceiptSha256':lease['operatorReceiptSha256']}
 raw=a.l.canon(receipt);sig=sign(raw)
 assert s.verify_preview(raw,sig,pub,b,lease,restore,digest,start+20,13,start-210)==preview
 def reject(x, signature=None, pubkey=pub, when=start+20, ls=lease, rs=restore, owner=13, pre=start-210):
  data=a.l.canon(x)
  try:s.verify_preview(data,signature or sign(data),pubkey,b,ls,rs,digest,when,owner,pre)
  except (ValueError,KeyError):return
  raise AssertionError('bad preview receipt accepted')
 for field,bad in [('timedPreview',b['closedPreview']),('manifestSha256','0'*64),('watchRun',13),('publisherRun',14),('protectedPreflightCompletedAt',start-209),('observedAt',start-211),('closedReceiptSha256','0'*64),('observedAt',start)]:
  reject(receipt|{field:bad})
 reject(receipt|{'previewPlan':lease['timedPreviewPlan']|{'workerSha256':'0'*64}})
 reject(receipt,when=start+151);reject(receipt,signature=base64.b64encode(b'x'*64).decode())
 reject(receipt,ls=lease|{'timedPreview':'22222222-2222-2222-2222-222222222222'})
 reject(receipt,ls=lease|{'operatorKeySha256':'0'*64})
 print('Two-stage late-ID receipt: 13 wrong digest, signature, run, plan, time and legacy pin variants refused; local real Ed25519 signing only.')

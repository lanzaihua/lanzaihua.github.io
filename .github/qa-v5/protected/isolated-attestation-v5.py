"""No DB credential in GitHub. Independently observed scoped pre-open receipt.
Verify a detached Ed25519 signature using a public key pinned in both protected
leases. The operator key stays outside GitHub; a fresh live route gate must
also verify the active exact guarded Worker versions and all 28 OPTIONS.
This module never reads business rows or issues database queries.
"""
import importlib,json,re,base64,subprocess,tempfile
from pathlib import Path
a=importlib.import_module('active-provider-v5');l=a.l;need=l.req
KEYS={'schema','purpose','manifestSha256','contract','reviewCommit','start','end','observedAt','guardHashes','closedVersions','closedPreview','databases'}
def signature_valid(raw,signature,public_key):
 need(type(raw) is bytes and 0<len(raw)<5000 and type(signature) is str and re.fullmatch(r'[A-Za-z0-9+/]{86}==',signature),'invalid evidence encoding')
 need(type(public_key) is str and len(public_key)<180 and re.fullmatch(r'-----BEGIN PUBLIC KEY-----\n[A-Za-z0-9+/]{59}=\n-----END PUBLIC KEY-----\n',public_key),'wrong key shape')
 with tempfile.TemporaryDirectory() as d:
  p=Path(d);(p/'key.pem').write_text(public_key);(p/'receipt').write_bytes(raw);(p/'sig').write_bytes(base64.b64decode(signature,validate=True))
  result=subprocess.run(['openssl','pkeyutl','-verify','-pubin','-inkey',str(p/'key.pem'),'-rawin','-in',str(p/'receipt'),'-sigfile',str(p/'sig')],capture_output=True,timeout=5)
  need(result.returncode==0,'operator signature invalid')

def verify(raw,signature,public_key,b,lease,restore,digest,now):
 need(type(raw) is bytes and 0<len(raw)<5000 and type(signature) is str and re.fullmatch(r'[A-Za-z0-9+/]{86}==',signature),'invalid evidence encoding')
 x=json.loads(raw,object_pairs_hook=l.dupe);need(type(x) is dict and set(x)==KEYS and l.canon(x)==raw,'invalid signed receipt')
 need(x['schema']==1 and x['purpose']=='closed-scoped-db-preopen' and x['manifestSha256']==digest and x['contract']==b['contract'] and x['reviewCommit']==b['reviewCommit'] and x['start']==b['start'] and x['end']==b['end'],'receipt scope differs')
 need(type(x['observedAt']) is int and b['start']-600<=x['observedAt']<=b['start']-180 and x['observedAt']<=now<=b['start']+150,'receipt stale or outside preparation')
 need(x['guardHashes']==lease.get('timedGuardHashes')==restore.get('timedGuardHashes') and x['closedVersions']==b['cloudVersions'] and x['closedPreview']==b['closedPreview'],'receipt guard or version mismatch')
 need(type(x['databases']) is dict,'wrong database evidence shape')
 for role,id in [('auth',a.AUTH),('data',a.DATA),('share',a.SHARE)]:
  d=x['databases'].get(role)
  need(d=={'id':id,'closedMarker':0,'guardCount':b['guards'][role],'temporaryCount':0},'receipt contains wrong DB scope')
 need(set(x['databases'])=={'auth','data','share'},'unexpected DB receipt')
 need(type(public_key) is str and l.sha(public_key.encode())==lease.get('operatorKeySha256')==restore.get('operatorKeySha256') and l.sha(raw)==lease.get('operatorReceiptSha256')==restore.get('operatorReceiptSha256'),'protected receipt or key pin differs')
 signature_valid(raw,signature,public_key)
 return {'verified':True,'manifestSha256':digest,'authorizesDeployment':False}

PREVIEW_KEYS={'schema','purpose','manifestSha256','contract','previewPlan','timedPreview','watchRun','publisherRun','protectedPreflightCompletedAt','observedAt','closedReceiptSha256'}
def verify_preview(raw,signature,public_key,b,lease,restore,digest,now,publisher_run,preflight_completed):
 # Separate late receipt, signed by the SAME pinned private operator key.
 # It cannot be authored by the publisher or substituted across runs.
 a.active_pins(b,lease,digest,restore)
 need(type(public_key) is str and l.sha(public_key.encode())==lease.get('operatorKeySha256')==restore.get('operatorKeySha256'),'operator key pin differs')
 signature_valid(raw,signature,public_key)
 x=json.loads(raw,object_pairs_hook=l.dupe)
 need(type(x) is dict and set(x)==PREVIEW_KEYS and l.canon(x)==raw,'invalid preview receipt')
 need(x['schema']==1 and x['purpose']=='timed-preview-after-protected-preflight' and x['manifestSha256']==digest and x['contract']==b['contract'] and x['previewPlan']==lease['timedPreviewPlan']==restore['timedPreviewPlan'],'preview receipt scope differs')
 need(type(x['watchRun']) is int and x['watchRun']==lease.get('watchRun')==restore.get('watchRun') and type(publisher_run) is int and x['publisherRun']==publisher_run and publisher_run!=x['watchRun'],'wrong run ownership')
 need(type(preflight_completed) is int and x['protectedPreflightCompletedAt']==preflight_completed and b['start']-1200<=preflight_completed<=b['start']-180,'protected preflight missing or invalid')
 need(type(x['observedAt']) is int and preflight_completed<=x['observedAt']<b['start'] and b['start']<=now<=b['start']+150,'preview receipt not after protected preflight and before opening')
 need(x['closedReceiptSha256']==lease.get('operatorReceiptSha256')==restore.get('operatorReceiptSha256'),'closed receipt pin differs')
 p=x['timedPreview'];need(type(p) is str and a.c.UID.fullmatch(p) and p!=b['closedPreview'],'timed preview id invalid')
 return p

"""Exact restore ownership runner. Independent of Cloudflare and candidate."""
import importlib,json,os,sys,time
from pathlib import Path
r=importlib.import_module('restore-ownership-v5');w=importlib.import_module('watcher-v5');gate=r.gate
# Reuse the existing provider queue validator as a separately pinned module.
def main():
 e=os.environ;raw=Path(e['VERIFIED_LITERAL_MANIFEST']).read_bytes();digest=e['APPROVED_MANIFEST_SHA256']
 b=gate.l.validate_shape(raw,digest,actual_review=e['GITHUB_SHA'],actual_main=gate.api('git/ref/heads/main')['object']['sha'],now=int(time.time()),phase='verify')
 roots=gate.baseline_urls(Path(e['VERIFIED_BASELINE_DIR']),b)
 if sys.argv[1:]==['verify-restored']:
  gate.verify_live('restore',b,expected_root=roots);return
 if sys.argv[1:]==['verify-provider-receipt']:
  live=r.finalized_recovery_receipt(int(e['GITHUB_RUN_ID']),e['GITHUB_SHA'],gate.deployments);print(json.dumps({'restoredByIndependentRun':int(e['GITHUB_RUN_ID']),'live':live},sort_keys=True));return
 gate.need(sys.argv[1:]==[],'bad recovery mode')
 operations=importlib.import_module('active-pages-operations')
 lease=json.loads(e['APPROVED_TIMED_RESTORE_LEASE']);owner=(int(e['GITHUB_RUN_ID']),e['GITHUB_SHA'])
 before=gate.deployments(*owner);here=gate.api('actions/runs/'+str(owner[0]));tasks=gate.api('actions/runs/'+str(owner[0])+'/jobs?per_page=30')
 gate.need(type(tasks.get('total_count')) is int and 0<len(tasks['jobs'])==tasks['total_count']<=30,'incomplete job observation')
 here['watchJobs']=[j for j in tasks['jobs'] if j['name']=='rollback-watch']
 pub=gate.api('actions/runs/'+str(int(e['ORIGINAL_PUBLISH_RUN'])))
 after=gate.deployments(*owner);gate.need(before==after,'Pages drift')
 active=w.resolve_cancelled_overlay(after,pub,b,restore_owner=owner)
 gate.need(gate.deployments(*owner)==after,'provider drift')
 r.authorize(e,b,lease,active,here,pub,int(time.time()))
 r.recheck_restore_surface(b,roots,here,owner,after,operations=operations)
 r.authorize(e,b,lease,active,here,pub,int(time.time()))
 with open(e['GITHUB_OUTPUT'],'a') as f:f.write('action=restore\n')
if __name__=='__main__':main()

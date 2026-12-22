"""Independently reconstruct the exact original site after cutoff.
Never reads the timed candidate, Worker, proxy, or test package.
"""
from pathlib import Path
from v4_literal import protected_restore_pin,require,sha
from v4_materialize import archive_rows,manifest,write_tree
def restore_baseline(raw,digest,env,lease,actual_main,actual_baseline,baseline_archive,out,now):
 proof=protected_restore_pin(raw,digest,env,lease,actual_main,actual_baseline,now)
 require(baseline_archive.is_file() and not baseline_archive.is_symlink() and sha(baseline_archive.read_bytes())==proof['baselineArchiveSha256'],'wrong independent baseline archive')
 old=dict(archive_rows(baseline_archive))
 require(len(old)==15 and manifest({k:sha(v) for k,v in old.items()})==proof['baselineManifest'] and not any(k.startswith('test/') for k in old),'wrong original website')
 require(not out.exists(),'new restore directory required');out.mkdir();write_tree(out,old.items())
 return {**proof,'candidateReconstructionRequired':False,'originalFiles':len(old),'authorizesDeployment':False,'requiresProviderOwnershipGate':True}

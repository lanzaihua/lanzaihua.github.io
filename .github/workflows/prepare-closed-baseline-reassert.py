"""Build a local, baseline-only review package. This never uploads or deploys."""
import argparse
import hashlib
import importlib
import json
from pathlib import Path
import shutil

PIN='2a4ec7d06c42955bed123ef0ba6d22c0f11fd6d8f31eef97918866c33d0ce243'
TREE='59d59f4df2338be4e2788f37e684eaab30422b46b740379de68d831bb62a7577'
COMMIT='feda3d00cb8117ad05b1d2da936cb3e5556df54b'
gate=importlib.import_module('authorize-pages-operation')

def stage(source, output):
    from importlib.util import spec_from_file_location,module_from_spec
    baseline=source/'rollback-pages.tar.gz'
    with baseline.open('rb') as f:
        gate.need(hashlib.file_digest(f,'sha256').hexdigest()==PIN,'frozen baseline archive differs')
    spec=spec_from_file_location('transport',source/'verify-package-source.py')
    verify=module_from_spec(spec);spec.loader.exec_module(verify)
    verify.EXPECTED={baseline.name:PIN}
    output.mkdir()
    content=output/'site';content.mkdir()
    verify.unpack(baseline,content,False)
    paths=gate.baseline_urls(content,{'baselineManifest':TREE})
    gate.need(not any(k.startswith('/test/') for k in paths),'baseline includes a test entry')
    sealed=output/'original-pages.tar.gz'
    shutil.copyfile(baseline,sealed)
    with sealed.open('rb') as f:
        gate.need(hashlib.file_digest(f,'sha256').hexdigest()==PIN,'baseline copy failed')
    (output/'REVIEW.json').write_text(json.dumps({
        'mainCommit':COMMIT,'archiveSha256':PIN,'fileManifest':TREE,'publicFileCount':len(paths),
        'testEntryIncluded':False,'liveVerification':False,'authorizationApplied':False,
    },indent=2)+'\n')
    return paths

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('frozen_source',type=Path)
    p.add_argument('new_review_directory',type=Path)
    a=p.parse_args()
    print('Verified frozen original file count:',len(stage(a.frozen_source,a.new_review_directory)))

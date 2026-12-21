"""Verify the closed immutable archive independently of any nominated window."""
import argparse
import json
from pathlib import Path
import tempfile
import shutil
from frozen_front_template import fields, sha, require, ZERO, HEX64
from materialize_frozen_test import manifest, load_helper

def verify(inputs, output=None):
    pin=json.loads((inputs/'template-pin.json').read_text())
    require(pin.get('authorizesDeployment') is False and pin.get('provesMainlandAcceptance') is False and
            pin.get('closedClocks') is True and type(pin.get('files')) is int and 0<pin['files']<=400,
            'template is not a disabled review artifact')
    for key in ('templateArchiveSha256','templateSha256','templateTreeSha256','frontSourceSha256',
                'baselineManifest','baselineArchiveSha256'):
        require(isinstance(pin.get(key),str) and HEX64.fullmatch(pin[key]),'missing immutable '+key)
    helper=load_helper(inputs/'verify-package-source.py')
    helper.EXPECTED={'frozen-test-template.tar.gz':pin['templateArchiveSha256'],
                     'rollback-pages.tar.gz':pin['baselineArchiveSha256']}
    with tempfile.TemporaryDirectory() as path:
        root=Path(path)
        (root/'baseline').mkdir();(root/'scoped').mkdir()
        helper.unpack(inputs/'rollback-pages.tar.gz',root/'baseline',False)
        prior=helper.files(root/'baseline')
        require(len(prior)==15 and prior.get('index.html')==helper.HOME and
                helper.manifest(prior)==pin['baselineManifest'],'rollback baseline differs')
        helper.unpack(inputs/'frozen-test-template.tar.gz',root/'scoped',True)
        state,tree=manifest(root/'scoped'/'test')
        entry=(root/'scoped'/'test'/'index.html').read_bytes()
        cfg=fields(entry)
        require(len(state)==pin['files'] and tree==pin['templateTreeSha256'] and
                sha(entry)==pin['templateSha256'] and cfg['qaWindow']=={'startMs':0,'endMs':0} and
                cfg['qaWiringDigest']==ZERO and cfg['rollout']=='main-pages-qa-'+pin['frontSourceSha256'][:12],
                'template is not the pinned closed source')
        if output is not None:
            require(not output.exists(), 'inspection output must be new')
            output.mkdir()
            shutil.copytree(root/'baseline',output/'baseline')
            shutil.copytree(root/'scoped'/'test',output/'test')
    return dict(baselineFiles=15,templateFiles=len(state),closedClocks=True,
                authorizesDeployment=False,provesMainlandAcceptance=False)
if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('inputs',type=Path)
    cli.add_argument('--inspection-output',type=Path,help='copy verified closed files for local read-only inspection')
    a=cli.parse_args()
    print(json.dumps(verify(a.inputs,a.inspection_output),separators=(',',':')))

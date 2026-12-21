"""Rehydrate a previously pinned batch from the immutable closed template.

A future workflow can use this instead of transferring a giant per-window
archive. It invokes the existing exact package verifier without modification;
all live authorization, watch and provider checks remain mandatory.
"""
import argparse
import json
from pathlib import Path
import shutil
import tempfile
import time
from materialize_frozen_test import prepare
from importlib.util import spec_from_file_location, module_from_spec
_s=spec_from_file_location("pinned_timed_verifier",Path(__file__).with_name("verify-timed-pages-package.py"))
_m=module_from_spec(_s);_s.loader.exec_module(_m)
verify=_m.verify

def run(inputs, output):
    inputs=inputs.resolve()
    pin=json.loads((inputs/'template-pin.json').read_text())
    batch=json.loads((inputs/'batch.json').read_text())
    with tempfile.TemporaryDirectory() as path:
        stage=Path(path)
        for name in ('rollback-pages.tar.gz','verify-package-source.py','batch.json'):
            shutil.copyfile(inputs/name,stage/name)
        prepare(inputs/'frozen-test-template.tar.gz',pin,batch,
                inputs/'verify-package-source.py',stage/'test-only.tar.gz',
                int(time.time()),reconstruct_pinned=True)
        verify(stage,output,local_fixture=False)

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('inputs',type=Path);cli.add_argument('output',type=Path)
    a=cli.parse_args()
    run(a.inputs,a.output)

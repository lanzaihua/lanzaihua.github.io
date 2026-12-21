"""Produce one batch archive from a fixed, closed, reviewed test-only template.

Runs locally (or in a future separately approved package-only runner).
No credentials, network, production or publication operations.
"""
import argparse
import hashlib
import importlib.util
import json
import re
from pathlib import Path
import shutil
import struct
import tarfile
import tempfile
import time
import zlib
from frozen_front_template import materialize, sha, packed, require

def manifest(root):
    files={}
    for p in root.rglob('*'):
        require(not p.is_symlink(), 'symbolic link rejected')
        if p.is_file():
            files[p.relative_to(root).as_posix()]=sha(p.read_bytes())
    return files,sha(packed(sorted(files.items())))

def gzip_stored(source, target):
    """Canonical gzip, using bounded stored deflate blocks and fixed headers."""
    crc=0
    size=0
    with source.open('rb') as f, target.open('xb') as out:
        out.write(bytes.fromhex('1f8b08000000000000ff'))
        block=f.read(65535)
        while block:
            next_block=f.read(65535)
            n=len(block)
            out.write(bytes([0 if next_block else 1])+struct.pack('<HH',n,65535-n))
            out.write(block)
            crc=zlib.crc32(block,crc)
            size+=n
            block=next_block
        require(size>0,'empty tar')
        out.write(struct.pack('<II',crc,size & 0xffffffff))

def write_canonical_test(root, out):
    require((root/'test').is_dir() and not (root/'test').is_symlink(),'missing test root')
    with tempfile.TemporaryDirectory() as tmp:
        raw=Path(tmp)/'canonical.tar'
        with tarfile.open(raw,'w',format=tarfile.USTAR_FORMAT) as archive:
            for p in sorted((root/'test').rglob('*')):
                require(not p.is_symlink() and (p.is_file() or p.is_dir()),'unsafe member')
                rel=p.relative_to(root).as_posix()
                info=tarfile.TarInfo(rel)
                info.mtime=0;info.uid=0;info.gid=0;info.uname='';info.gname=''
                if p.is_dir():
                    info.type=tarfile.DIRTYPE;info.mode=0o755
                    archive.addfile(info)
                else:
                    info.mode=0o644;info.size=p.stat().st_size
                    with p.open('rb') as f: archive.addfile(info,f)
        gzip_stored(raw,out)

def load_helper(path):
    s=importlib.util.spec_from_file_location('verified_archive_reader',path)
    m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
    return m

def prepare(template_archive,pin,batch,helper_path,destination, now, *, reconstruct_pinned=False):
    require(sha(template_archive.read_bytes()) == pin['templateArchiveSha256'],'template archive mismatch')
    require(pin.get('authorizesDeployment') is False and pin.get('closedClocks') is True,'closed template only')
    require(not destination.exists(),'destination must be new')
    if reconstruct_pinned:
        require(all(isinstance(batch.get(k),str) and re.fullmatch(r'[a-f0-9]{64}',batch[k]) for k in ('testArchiveSha256','testIndexSha256')),
                'reconstruction requires both exact digests')
    helper=load_helper(helper_path)
    helper.EXPECTED={template_archive.name:pin['templateArchiveSha256']}
    with tempfile.TemporaryDirectory() as current:
        root=Path(current)
        helper.unpack(template_archive,root,True)
        original,old_tree=manifest(root/'test')
        require(old_tree==pin['templateTreeSha256'] and len(original)==pin['files'],'template tree drift')
        entry=root/'test/index.html'
        data=materialize(entry.read_bytes(),pin,batch,now,reconstruct_pinned=reconstruct_pinned)
        entry.write_bytes(data)
        new,tree=manifest(root/'test')
        require(set(new)==set(original) and [k for k in sorted(original) if original[k]!=new[k]]==['index.html'],
                'materialization modified non-window files')
        temporary=root/'canonical-test.tar.gz'
        write_canonical_test(root,temporary)
        result={'testArchiveSha256':sha(temporary.read_bytes()),'testIndexSha256':sha(data),
                'testTreeSha256':tree,'files':len(new),'authorizesDeployment':False}
        for k in ('testArchiveSha256','testIndexSha256'):
            if k in batch:
                require(batch[k]==result[k],'materialized archive or entry diverged from approved batch')
        with destination.open('xb') as dst,temporary.open('rb') as src:
            shutil.copyfileobj(src,dst)
        return result

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('archive',type=Path);cli.add_argument('pin',type=Path)
    cli.add_argument('batch',type=Path);cli.add_argument('helper',type=Path);cli.add_argument('output',type=Path)
    cli.add_argument('--reconstruct-pinned',action='store_true',help='only reproduce exact previously pinned bytes; never authorizes an opening')
    args=cli.parse_args()
    print(json.dumps(prepare(args.archive,json.loads(args.pin.read_text()),json.loads(args.batch.read_text()),
                             args.helper,args.output,int(time.time()),reconstruct_pinned=args.reconstruct_pinned),separators=(',',':')))

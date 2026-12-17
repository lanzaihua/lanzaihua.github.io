"""No cloud or credential operations. Verify byte-pinned source packages before local extraction."""
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import shutil
import sys
import tarfile

EXPECTED = {
    'rollback-pages.tar.gz': '72b84c13bf10e3dc46ba5c1f72790cc75a17a4cc70af2e785f7eb29a219d7924',
    'test-only.tar.gz': '23c6cde0c94ef72e30bf7259fbe8c59f721b928e73ca78f365b2d02461238d63',
}
BASELINE = '59d59f4df2338be4e2788f37e684eaab30422b46b740379de68d831bb62a7577'
CANDIDATE = '15513a532bc5b629964310a2e91c1ee39efe328de1e76d9983f9f180c5135df0'
HOME = 'f3813d0cb0d71a73a17e42c9b839eb6f59118a3a359f0316e040114923ee03e9'
ENTRY = 'f5271aac2d9fcd19edd39ae4d710da663468321f0c2e3930789fdf433ccb2a62'
def require(condition, reason):
    if not condition:
        raise RuntimeError(reason)
def digest_file(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()
def unpack(archive, destination, overlay):
    require(not archive.is_symlink() and archive.is_file(), 'archive must be a regular file')
    require(digest_file(archive) == EXPECTED[archive.name], 'archive digest mismatch')
    with tarfile.open(archive, mode='r:gz') as t:
        total = 0
        seen = set()
        for member in t:
            name = PurePosixPath(member.name)
            require(not name.is_absolute() and all(re.fullmatch(r'[a-zA-Z0-9_.-]+', p) and p != '..' for p in name.parts),
                    'archive path is unsafe')
            require((member.isdir() or member.isfile()) and not member.linkname, 'archive member type is unsafe')
            if not name.parts and member.isdir():
                require(not overlay, 'overlay must stay under test/')
                continue
            require(bool(name.parts) and (name.parts[0] == 'test') == overlay, 'archive member outside approved scope')
            require(name not in seen, 'duplicate archive path')
            seen.add(name)
            total += member.size
            require(len(seen) <= 400 and total <= 125_000_000, 'archive bounds exceeded')
            dest = destination.joinpath(*name.parts)
            if member.isdir():
                dest.mkdir(parents=True, exist_ok=True)
            else:
                dest.parent.mkdir(parents=True, exist_ok=True)
                with dest.open('xb') as out, t.extractfile(member) as src:
                    shutil.copyfileobj(src, out)
def files(root):
    return {p.relative_to(root).as_posix(): digest_file(p) for p in root.rglob('*') if p.is_file()}
def manifest(files):
    return hashlib.sha256(json.dumps(sorted(files.items()), ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()
def verify(inputs, output):
    output.mkdir()
    baseline, candidate = output/'baseline', output/'candidate'
    baseline.mkdir()
    unpack(inputs/'rollback-pages.tar.gz', baseline, False)
    old = files(baseline)
    require(len(old) == 15 and old.get('index.html') == HOME and manifest(old) == BASELINE, 'wrong root baseline')
    shutil.copytree(baseline, candidate)
    unpack(inputs/'test-only.tar.gz', candidate, True)
    new = files(candidate)
    require({p: h for p, h in new.items() if not p.startswith('test/')} == old, 'baseline file changed')
    require(len(new) == 234 and new.get('test/index.html') == ENTRY and manifest(new) == CANDIDATE, 'wrong candidate')
    print('Verified 15 baseline files, 219 scoped test files; package only, no deploy.')
if __name__ == '__main__':
    require(len(sys.argv) == 3, 'need archive directory and new output path')
    verify(Path(sys.argv[1]), Path(sys.argv[2]))

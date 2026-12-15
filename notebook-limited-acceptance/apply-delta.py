import base64,gzip,hashlib,json,pathlib,sys
src,pkg,out=map(pathlib.Path,sys.argv[1:])
source=src.read_bytes()
def digest(b): return hashlib.sha256(b).hexdigest()
assert digest(source)=='f3813d0cb0d71a73a17e42c9b839eb6f59118a3a359f0316e040114923ee03e9'
assert digest(pkg.read_bytes())=='91ab5ca2bf2b1ad63f4f7630bbae7c7a37f30baf3983809b5de6f5aaf33bc3b6'
with gzip.open(pkg,'rb') as f: raw=f.read(1255077)
assert len(raw)==1255076
ops=json.loads(raw)
assert type(ops) is list and 0<len(ops)<2000
rebuilt=bytearray()
for x in ops:
    if type(x) is list:
        i,n=x
        assert type(i) is int and type(n) is int and 0<=i<len(source) and 0<n<=len(source)-i
        rebuilt.extend(source[i:i+n])
    else:
        assert type(x) is str
        rebuilt.extend(base64.b64decode(x,validate=True))
    assert len(rebuilt)<4000000
assert digest(rebuilt)=='d274c0da23150108ba227cfb1ad5b58539783d3bb558142cb506d2593ec11318'
with out.open('xb') as f: f.write(rebuilt)

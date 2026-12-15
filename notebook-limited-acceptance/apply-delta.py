import base64,gzip,hashlib,json,pathlib,sys
src,pkg,out=map(pathlib.Path,sys.argv[1:])
source=src.read_bytes()
def digest(b): return hashlib.sha256(b).hexdigest()
assert digest(source)=='f3813d0cb0d71a73a17e42c9b839eb6f59118a3a359f0316e040114923ee03e9'
assert digest(pkg.read_bytes())=='821025091662bb177267f237eb03b454ae925bf9d039255239edcca3f2a4ade5'
with gzip.open(pkg,'rb') as f: raw=f.read(1254946)
assert len(raw)==1254945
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
assert digest(rebuilt)=='9be91d5d7f7359b2006536761230955b212c30b6611f41e815b663bd9d56c55f'
with out.open('xb') as f: f.write(rebuilt)

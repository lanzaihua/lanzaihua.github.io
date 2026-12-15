import base64,gzip,hashlib,json,pathlib,sys
src,pkg,out=map(pathlib.Path,sys.argv[1:])
data=src.read_bytes()
assert hashlib.sha256(data).hexdigest()=='f3813d0cb0d71a73a17e42c9b839eb6f59118a3a359f0316e040114923ee03e9'
assert hashlib.sha256(pkg.read_bytes()).hexdigest()=='130530fa694be19cd96ad7afecd1d87d32289b5af6a9275d4aac7f3ae8526137'
with gzip.open(pkg,'rb') as stream: raw=stream.read(400000)
assert len(raw)<400000
cmd=json.loads(raw)
assert type(cmd) is list and 0<len(cmd)<1000
result=bytearray()
for x in cmd:
    if type(x) is list:
        i,n=x
        assert type(i) is int and type(n) is int and 0<=i<len(data) and 0<n<=len(data)-i
        result.extend(data[i:i+n])
    else:
        assert type(x) is str
        result.extend(base64.b64decode(x,validate=True))
    assert len(result)<4000000
assert hashlib.sha256(result).hexdigest()=='faf206feb8b6e7cbca27349a55a14924e8ee3e374860e9948d2896e1a9f2df6d'
with out.open('xb') as stream: stream.write(result)

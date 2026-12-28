import importlib,json,urllib.parse,io
m=importlib.import_module('runner-readers-v5')
class Read:
 def __init__(self,req,result):self.req=req;self.raw=io.BytesIO(json.dumps({'success':True,'errors':[],'result':result}).encode());self.status=200
 def geturl(self):return self.req.full_url
 def read(self,n):return self.raw.read(n)
 def __enter__(self):return self
 def __exit__(self,*a):pass
class Transport:
 def __init__(self):self.calls=[]
 def open(self,req,timeout):
  p=urllib.parse.urlsplit(req.full_url);self.calls.append((req.method,p.path))
  assert p.scheme=='https' and p.netloc=='api.cloudflare.com'
  assert req.get_header('Authorization')=='Bearer '+('x'*40 if req.method=='GET' else 'y'*40)
  if req.method=='GET':return Read(req,{'mock':True})
  b=json.loads(req.data)
  assert b['sql'].startswith('SELECT ')
  if 'sqlite_schema' in b['sql']:rows=[{'name':'full_qa_a','sql':'CREATE TRIGGER  a;'}]
  else:rows=[{'slot':1,'ready':0}]
  return Read(req,[{'success':True,'results':rows}])
t=Transport();get,db=m.cloud_reader('x'*40,t)
path='/accounts/'+m.c.ACCOUNT+'/workers/scripts/'+m.c.NAMES['account'][0]+'/schedules'
assert get(path)=={'mock':True} and db is None
for fn in [lambda:get('/accounts/'+m.c.ACCOUNT+'/workers/scripts/formal/deployments'),lambda:get(path+'/delete'),lambda:get('/accounts/other/workers/scripts/foo/deployments'),lambda:get('/accounts/'+m.c.ACCOUNT+'/d1/database/'+m.a.AUTH+'/query'),lambda:m.cloud_reader('')]:
 try:fn()
 except ValueError:pass
 else:raise AssertionError('bad scope accepted')
assert len(t.calls)==1 and t.calls[0][0]=='GET'
print('Metadata-only transport fixture: exact metadata GET; D1 paths unavailable, 5 scope/token errors refused. No POST method.')

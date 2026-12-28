"""Bounded authenticated provider readers for a protected runner.
Metadata GET only. D1 query is deliberately absent due account-wide scope.
Token provision is a separate operator action, never performed here.
"""
import hashlib,json,os,re,subprocess,urllib.parse,urllib.request,sys
from pathlib import Path
import importlib
c=importlib.import_module('closed-provider-v5');a=importlib.import_module('active-provider-v5')
need=c.need
MAX=4_000_000
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*a,**kw):raise ValueError('provider redirect refused')
def response(req,opener):
 with opener.open(req,timeout=12) as r:
  need(r.status==200 and r.geturl()==req.full_url,'provider HTTP status or redirect')
  raw=r.read(MAX+1);need(len(raw)<=MAX,'provider response too large')
  return json.loads(raw,object_pairs_hook=c.l.dupe)
def github_reader(path):
 need(type(path) is str and not path.startswith('/') and '..' not in path and re.fullmatch(r'[A-Za-z0-9_./?=&%+-]+',path),'invalid Github read path')
 p=subprocess.run(['gh','api','--method','GET','repos/'+c.REPO+'/'+path],capture_output=True,check=False,timeout=15)
 need(p.returncode==0 and len(p.stdout)<=MAX,'GitHub read failed')
 return json.loads(p.stdout,object_pairs_hook=c.l.dupe)
def cloud_reader(token,opener=None):
 need(type(token) is str and re.fullmatch(r'[A-Za-z0-9_-]{20,256}',token),'missing exact read-only provider token')
 opener=opener or urllib.request.build_opener(NoRedirect())
 base='/accounts/'+c.ACCOUNT
 def req(path):
  need(type(path) is str and path.startswith(base+'/') and '..' not in path and re.fullmatch(r'[A-Za-z0-9_./?=&%+-]+',path),'wrong account or path')
  url='https://api.cloudflare.com/client/v4'+path
  h={'Authorization':'Bearer '+token,'Accept':'application/json'}
  e=response(urllib.request.Request(url,headers=h,method='GET'),opener)
  need(type(e) is dict and e.get('success') is True and not e.get('errors'),'provider receipt failed')
  return e
 def get(path):
  # Only worker deployment/version/schedules and exact account Pages project.
  worker=base+'/workers/scripts/'
  page=base+'/pages/projects/four-subject-notebook-accounts'
  ok=any(re.fullmatch(re.escape(worker+name)+r'/(?:deployments|schedules|versions/[0-9a-f-]{36})',path) for name,_ in c.NAMES.values())
  ok=ok or bool(re.fullmatch(re.escape(page)+r'/deployments(?:/[0-9a-f-]{36}|\?per_page=20&page=(?:[1-9]|10))',path))
  need(ok,'GET outside allowed scope')
  e=req(path)
  return e if '?' in path else e['result']
 return get,None

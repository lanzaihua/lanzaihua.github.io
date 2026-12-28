"""Credential-free closed route check for independent watcher."""
import importlib,json,os,sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
o=importlib.import_module('observer-v5');s=importlib.import_module('stage-v5')
def main():
 e=os.environ
 if sys.argv[1:]==['--standalone']:
  s.restore.runtime(e);s.need(not e.get('LITERAL_MANIFEST_B64') and not e.get('APPROVED_MANIFEST_SHA256'),'standalone closure must not have manifest')
  digest=None
 else:
  s.need(sys.argv[1:]==[],'unknown closed route operation');raw,digest=s.raw_literal(e)
  s.l.validate_shape(raw,digest,actual_review=e['GITHUB_SHA'],actual_main=s.l.MAIN,now=int(__import__('time').time()),phase='watch')
 with ThreadPoolExecutor(max_workers=28) as pool:rows=list(pool.map(lambda r:o.options(r,opened=False),o.r.ROUTES))
 s.need(len(rows)==28 and all(x['verified'] and x['status']==404 for x in rows),'closed preview mismatch')
 print(json.dumps({'manifestSha':digest,'closedRoutes':28,'opensNothing':True,'authorizesDeployment':False}))
if __name__=='__main__':main()

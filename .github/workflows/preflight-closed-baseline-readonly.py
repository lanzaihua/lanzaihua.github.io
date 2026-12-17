"""Read-only one-shot byte and deployment check for reissuing a closed baseline."""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import importlib
import json
from pathlib import Path
import subprocess
import sys

gate=importlib.import_module('authorize-pages-operation')
pins=importlib.import_module('prepare-closed-baseline-reassert')
QUERY='deployments?environment=github-pages&per_page=30'
EXPECTED_OLD=('failure',8633805501,50063365926)
PENDING={'queued','pending','in_progress',None}

def details(read):
    records=read(QUERY)
    gate.need(isinstance(records,list) and 0<len(records)<30,'deployment history is incomplete')
    out=[]
    for record in records:
        ident=record.get('id')
        gate.need(type(ident) is int and ident>0 and record.get('environment')=='github-pages','unexpected Pages deployment')
        states=read(f'deployments/{ident}/statuses?per_page=1')
        gate.need(isinstance(states,list) and len(states)<=1,'unexpected deployment statuses')
        status=states[0] if states else {}
        phase=status.get('state')
        gate.need(phase in PENDING|{'success','inactive','failure','error'},'unknown Pages status')
        out.append((phase,ident,gate.deployment_status_run(status)))
    return out

def checked(files, request, read):
    before=details(read)
    gate.need(before[0]==EXPECTED_OLD,'latest deployment is not the known closed-but-failed receipt')
    gate.need(not any(v[0] in PENDING for v in before),'a Pages deployment is not terminal')
    gate.need(read('git/ref/heads/main').get('object',{}).get('sha')==pins.COMMIT,'main moved')
    with ThreadPoolExecutor(max_workers=4) as pool:
        result=dict(zip(files,pool.map(request,files),strict=True))
    for path,digest in files.items():
        gate.need(result[path]==(200,digest),f'live original bytes unverified: {path}')
    statuses=[request(p)[0] for p in ('/test/','/test/index.html')]
    gate.need(statuses==[404,404],'temporary aliases are not both closed')
    gate.need(details(read)==before,'Pages changed during byte verification')
    return {'matchedFiles':len(files),'testStatuses':statuses,'priorReceipt':before[0],'writeAuthorizedByThisCheck':False}

def req(path):
    r=subprocess.run(['curl','--silent','--show-error','--connect-timeout','8','--max-time','30',
        '--proto','=https','--header','Cache-Control: no-cache, max-age=0','--header','Pragma: no-cache',
        '--max-filesize','67108864','--write-out','%{http_code}',gate.BASE+path],check=True,capture_output=True,timeout=32)
    return int(r.stdout[-3:]),hashlib.sha256(r.stdout[:-3]).hexdigest()

if __name__=='__main__':
    root=Path(sys.argv[1])
    files=gate.baseline_urls(root,{'baselineManifest':pins.TREE})
    print(json.dumps(checked(files,req,gate.api),sort_keys=True))

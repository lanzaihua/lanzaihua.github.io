"""Next-window, read-only preflight on the independent GitHub run."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import re
import subprocess
import time
from isolated_route_contract import (MAIN_ORIGIN, PROXY, routes_for, verify_options_probe,
                                     CURL_TIMEOUT_SECONDS, PROCESS_TIMEOUT_SECONDS)

def inspect(route):
    path, method, headers = route
    try:
        raw = subprocess.check_output([
            'curl','--silent','--show-error','--suppress-connect-headers',
            '--max-time',str(CURL_TIMEOUT_SECONDS),'--proto','=https','-H','Cache-Control: no-cache',
            '-X','OPTIONS','-D','-','-o','/dev/null','-H','Origin: '+MAIN_ORIGIN,
            '-H','Access-Control-Request-Method: '+method,
            '-H','Access-Control-Request-Headers: '+headers,PROXY+'/v1/'+path,
        ],stderr=subprocess.DEVNULL,timeout=PROCESS_TIMEOUT_SECONDS)
        found = re.match(rb'HTTP/\d(?:\.\d)? (\d{3})(?:[ \r\n]|$)',raw)
        status = int(found[1]) if found else None
        verified = status == 204 and verify_options_probe(raw,method,headers)
    except subprocess.SubprocessError:
        status, verified = None, False
    return {'path':path,'method':method,'status':status,'verified':verified}

def observe(batch, routes, examine, now=time.time, sleep=time.sleep):
    start,end=batch['start'],batch['end']
    if type(start) is not int or type(end) is not int or end-start not in (900,3900):
        raise ValueError('only exact 15-minute technical or 65-minute full test windows are supported')
    if not re.fullmatch(r'[0-9a-f]{8}',batch.get('batch','')) or not start-900 <= now() < start+115:
        raise ValueError('observer not attached to the intended window')
    if tuple(routes)!=routes_for(batch):
        raise ValueError('observer requires the exact batch route/method/header checks')
    deadline=min(start+115,end-240)  # Same early cutoff for both modes.
    # Start near the cutoff, not during the pre-window closed state.
    while now()<start:
        sleep(min(4,max(0,start-now())))
    rounds=[]
    # Do not start a round that cannot fit before the original evidence cutoff.
    while now()+PROCESS_TIMEOUT_SECONDS<=deadline and len(rounds)<8:
        with ThreadPoolExecutor(max_workers=len(routes)) as pool:
            rows=list(pool.map(examine,routes))
        rounds.append(rows)
        checked_at=now()
        if start<=checked_at<deadline and all(
                row.get('path')==path and row.get('method')==method and
                row.get('status')==204 and row.get('verified') is True
                for row,(path,method,_) in zip(rows,routes,strict=True)):
            return {'batch':batch['batch'],'checkedAt':int(checked_at),'verified':True,'rounds':rounds,'routeCount':len(routes),'authorizesDeployment':False}
        # Never retry a redirect, denial, rate limit, or malformed apparent success.
        if any(row['status'] not in (None,404,204) or
               (row['status']==204 and not row['verified']) for row in rows):
            break
        if now()<deadline:
            sleep(min(8,max(0,deadline-now())))
    return {'batch':batch['batch'],'checkedAt':int(now()),'verified':False,'rounds':rounds,'routeCount':len(routes),'authorizesDeployment':False}

if __name__=='__main__':
    b=json.loads(Path(__file__).with_name('batch.json').read_text())
    receipt=observe(b,routes_for(b),inspect)
    print(json.dumps(receipt),flush=True)
    raise SystemExit(not receipt['verified'])

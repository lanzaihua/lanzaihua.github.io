"""Local review source for the next independently authorized full-window observer.
Never deploys, logs in, or calls a provider with credentials. Actual POST is
limited to one empty signup-proof request after exact routes and frontend pin.
"""
import hashlib
import json
import re
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from v3_isolated_route_contract import (
    MAIN_ORIGIN, PROXY, routes_for, verify_options_probe, probe_signup_proof,
    CURL_TIMEOUT_SECONDS, PROCESS_TIMEOUT_SECONDS
)

def pinned_site_key(batch, html):
    if hashlib.sha256(html).hexdigest() != batch.get('testIndexSha256'):
        raise ValueError('frontend digest mismatch')
    if batch.get('qaFullScope')!='account-share-trash-ledger-v3' or batch.get('mainOrigin')!=MAIN_ORIGIN or batch.get('qaPath')!='/test/' or batch.get('proxyOrigin')!=PROXY:
        raise ValueError('wrong batch origin or scope')
    routes_for(batch)
    configs=re.findall(rb'__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter\((\{[^\n]+\})\);',html)
    if len(configs)!=1: raise ValueError('missing exact config')
    c=json.loads(configs[0]);key=c.get('qaSiteKey')
    if (key!='0x4AAAAAAGwugM_xU7bd0dLP' or c.get('qaWiringDigest')!=batch['wiringContract'] or
        c.get('qaWindow')!={'startMs':batch['start']*1000,'endMs':batch['end']*1000} or
        c.get('rollout')!=batch.get('rollout') or c.get('mode')!='main-lifecycle-acceptance' or
        c.get('frontendOrigin')!=MAIN_ORIGIN or c.get('authorizationUrl')!=MAIN_ORIGIN+'/test/' or
        c.get('backendOrigin')!=PROXY or c.get('qaFullScope')!=batch['qaFullScope'] or
        c.get('trashEnabled',False) is not batch.get('trashEnabled',False) or c.get('shareHistoryLedgerEnabled') is not True or
        not all(c.get(k) is True for k in ('enabled','accountFlowsEnabled','registrationEnabled',
              'rotationEnabled','onboardingEnabled','autosyncEnabled','offlineWorkspaces',
              'shareHistoryEnabled','restoreEnabled')) or
        not all(c.get(k) is False for k in ('accountDeletionEnabled','attachmentsEnabled')) or
        set(c)&{'vaultBrokerOrigin','formalSignupCandidate','formalSignupSiteKey','localSignupFixture',
                'legalConsentManifest','qaRemountScope','inlineRemountEnabled','qaShareContract'} or
        type(c.get('maxSnapshotBytes')) is not int or c['maxSnapshotBytes']!=512*1024):
        raise ValueError('wrong exact acceptance frontend')
    return key

def inspect(route):
    path,method,headers=route
    try:
        raw=subprocess.check_output(['curl','--silent','--show-error','--suppress-connect-headers',
            '--max-time',str(CURL_TIMEOUT_SECONDS),'--proto','=https','-H','Cache-Control: no-cache',
            '-X','OPTIONS','-D','-','-o','/dev/null','-H','Origin: '+MAIN_ORIGIN,
            '-H','Access-Control-Request-Method: '+method,'-H','Access-Control-Request-Headers: '+headers,
            PROXY+'/v1/'+path],stderr=subprocess.DEVNULL,timeout=PROCESS_TIMEOUT_SECONDS)
        match=re.match(rb'HTTP/\d(?:\.\d)? (\d{3})(?:[ \r\n]|$)',raw)
        status=int(match[1]) if match else None
        return {'path':path,'method':method,'status':status,'verified':status==204 and verify_options_probe(raw,method,headers)}
    except (subprocess.SubprocessError,OSError): return {'path':path,'method':method,'status':None,'verified':False}

def observe(batch, html, examine=inspect, proof=probe_signup_proof, now=time.time, sleep=time.sleep):
    key=pinned_site_key(batch,html)
    start,end=batch['start'],batch['end']
    from v3_preparation_timing import arrival_lead
    if not re.fullmatch(r'[0-9a-f]{8}',batch.get('batch','')) or not start-arrival_lead(batch)<=now()<start+115:
        raise ValueError('observer outside intended window')
    deadline=min(start+115,end-240)
    routes=routes_for(batch)
    # pinned_site_key accepts only the full v3 contract, including trash and
    # the added account-scoped share-history ledger. Do not inherit the v2
    # 15-route count or silently accept an omitted ledger route.
    expected=16
    ledger=('notebook/share-history/check','POST','authorization,content-type')
    if len(routes)!=expected or len(set(routes))!=expected or ledger not in routes:
        raise ValueError('unexpected v3 route inventory')
    while now()<start: sleep(min(4,max(0,start-now())))
    rounds=[];posted=False;proof_ok=False
    # Reserve time for the one real POST and never retry it.
    while now()+PROCESS_TIMEOUT_SECONDS+16<=deadline and len(rounds)<5:
        with ThreadPoolExecutor(max_workers=expected) as pool: rows=list(pool.map(examine,routes))
        rounds.append(rows)
        if (now()+16<=deadline and len(rows)==expected and
            {(r.get('path'),r.get('method')) for r in rows}=={(p,m) for p,m,_ in routes} and
            all(r.get('verified') is True and r.get('status')==204 for r in rows)):
            posted=True;proof_ok=bool(proof(batch,key,clock=now));break
        if any(r.get('status') not in (None,404,204) or r.get('status')==204 and not r.get('verified') for r in rows):break
        if now()<deadline:sleep(min(8,max(0,deadline-now())))
    return {'batch':batch['batch'],'checkedAt':int(now()),'routeChecks':expected,'rounds':rounds,
        'signupProofPostAttempted':posted,'signupProofPostVerified':proof_ok,
        'verified':posted and proof_ok and now()<deadline,'authorizesDeployment':False}

if __name__=='__main__':
    import sys
    batch,html=(Path(x) for x in sys.argv[1:]);receipt=observe(json.loads(batch.read_text()),html.read_bytes())
    # Receipt contains no proof body, password, token, or provider credentials.
    print(json.dumps(receipt),flush=True)
    raise SystemExit(not receipt['verified'])

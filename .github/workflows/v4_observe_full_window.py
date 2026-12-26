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
from v4_isolated_route_contract import (
    MAIN_ORIGIN, PROXY, routes_for, verify_options_probe, probe_signup_proof,
    CURL_TIMEOUT_SECONDS, PROCESS_TIMEOUT_SECONDS
)

def pinned_site_key(batch, html):
    if hashlib.sha256(html).hexdigest() != batch.get('testIndexSha256'):
        raise ValueError('frontend digest mismatch')
    if batch.get('scope')!='formal-product-mainland-v4' or batch.get('mainOrigin')!=MAIN_ORIGIN or batch.get('qaPath')!='/test/' or batch.get('proxyOrigin')!=PROXY:
        raise ValueError('wrong batch origin or scope')
    routes_for(batch)
    configs=re.findall(rb'const qaConfig=(\{[^\n]+\});',html)
    if len(configs)!=1: raise ValueError('missing exact config')
    c=json.loads(configs[0]);key=c.get('qaSiteKey')
    rollout='main-pages-qa-'+hashlib.sha256(batch['batch'].encode()).hexdigest()[:12]
    if (key!='0x4AAAAAAGwugM_xU7bd0dLP' or c.get('qaWiringDigest')!=batch['wiringContract'] or
        c.get('qaWindow')!={'startMs':batch['start']*1000,'endMs':batch['end']*1000} or
        c.get('rollout')!=rollout or c.get('mode')!='main-lifecycle-acceptance' or
        c.get('frontendOrigin')!=MAIN_ORIGIN or c.get('authorizationUrl')!=MAIN_ORIGIN+'/test/' or
        c.get('backendOrigin')!=PROXY or c.get('qaFullScope')!=batch['scope'] or
        not all(c.get(k) is True for k in ('qaProductAcceptance','trashEnabled','shareHistoryLedgerEnabled','enabled','accountFlowsEnabled','registrationEnabled',
              'rotationEnabled','onboardingEnabled','autosyncEnabled','offlineWorkspaces',
              'shareHistoryEnabled','restoreEnabled','accountDeletionEnabled','attachmentsEnabled')) or c.get('aiRelayEnabled') is not False or
        set(c)&{'vaultBrokerOrigin','formalSignupCandidate','formalSignupSiteKey','localSignupFixture',
                'legalConsentManifest','qaRemountScope','inlineRemountEnabled','qaShareContract'} or
        type(c.get('maxSnapshotBytes')) is not int or c['maxSnapshotBytes']!=6*1024*1024-128):
        raise ValueError('wrong exact V4 acceptance frontend')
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
    from v4_preparation_timing import arrival_lead
    if not re.fullmatch(r'[0-9a-f]{8}',batch.get('batch','')) or not start-arrival_lead(batch)<=now()<start+115:
        raise ValueError('observer outside intended window')
    deadline=min(start+115,end-240)
    routes=routes_for(batch)
    expected=23
    if len(routes)!=expected or len(set(routes))!=expected: raise ValueError('unexpected route inventory')
    while now()<start: sleep(min(4,max(0,start-now())))
    rounds=[];posted=False;proof_ok=False
    # Reserve time for the one real POST and never retry it.
    # A fast run of closed responses can exhaust a fixed five-round cap
    # long before the immutable readiness deadline. Poll only the same
    # credential-free OPTIONS inventory at eight-second intervals; retain
    # the original deadline and reserve for a single proof POST.
    max_rounds=1+(deadline-start)//8
    while now()+PROCESS_TIMEOUT_SECONDS+16<=deadline and len(rounds)<max_rounds:
        with ThreadPoolExecutor(max_workers=expected) as pool: rows=list(pool.map(examine,routes))
        rounds.append(rows)
        if (now()+16<=deadline and len(rows)==expected and
            {(r.get('path'),r.get('method')) for r in rows}=={(p,m) for p,m,_ in routes} and
            all(r.get('verified') is True and r.get('status')==204 for r in rows)):
            posted=True;proof_ok=bool(proof(batch,key,clock=now));break
        if any(r.get('status') not in (None,404,204) or r.get('status')==204 and not r.get('verified') for r in rows):break
        if now()<deadline:sleep(min(8,max(0,deadline-now())))
    return {'batch':batch['batch'],'checkedAt':int(now()),'routeChecks':expected,'rounds':rounds,
        'scope':'formal-product-mainland-v4','aiRelayOptionsOnly':True,'signupProofPostAttempted':posted,'signupProofPostVerified':proof_ok,
        'verified':posted and proof_ok and now()<deadline,'authorizesDeployment':False}

if __name__=='__main__':
    import sys
    batch,html=(Path(x) for x in sys.argv[1:]);receipt=observe(json.loads(batch.read_text()),html.read_bytes())
    # Receipt contains no proof body, password, token, or provider credentials.
    print(json.dumps(receipt),flush=True)
    raise SystemExit(not receipt['verified'])

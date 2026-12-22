"""Pure route contract; no provider clients, credentials, or I/O."""
import json
import re
import subprocess
import time
MAIN_ORIGIN="https://lanzaihua.github.io"

PROXY='https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev'
# The proxy permits its private readiness lookup to take up to seven seconds.
# Leave time for public DNS, TLS and the edge round trip without widening the window.
CURL_TIMEOUT_SECONDS=10
PROCESS_TIMEOUT_SECONDS=12
from v4_literal import ROUTES as OPERATIONS,SCOPE,contract
OBSERVER_STEP='Observe exact public V4 proxy routes without account credentials'
def routes_for(batch):
    if batch.get('scope')!=SCOPE or batch.get('routes')!=OPERATIONS or batch.get('wiringContract')!=contract(batch) or batch.get('end')-batch.get('start')!=3900:raise ValueError('invalid V4 route scope')
    routes=[]
    for x in OPERATIONS:
        method,path=x.split(' ',1)
        headers='content-type' if path in ('/v1/account/signup-proof','/v1/account/register','/v1/account/login') else ('authorization,content-type' if method in ('POST','PUT') and path!='/v1/auth/logout' else 'authorization')
        routes.append((path.removeprefix('/v1/'),method,headers))
    if len(routes)!=23 or len(set(routes))!=23:raise ValueError('wrong route inventory')
    return tuple(routes)

def verify_options_probe(response, method, headers):
    rows=response.decode('latin1').replace('\r\n','\n').split('\n',1)
    if not re.fullmatch(r'HTTP/\d(?:\.\d)? 204(?: .*)?',rows[0]): return False
    fields={}
    for line in rows[1].split('\n'):
        if not line: break
        key,sep,val=line.partition(':')
        if not sep: return False
        fields.setdefault(key.strip().lower(),[]).append(val.strip())
    return (fields.get('access-control-allow-origin')==[MAIN_ORIGIN] and
            fields.get('access-control-allow-methods')==[method] and
            [','.join(sorted(item.strip().lower() for item in row.split(',')))
             for row in fields.get('access-control-allow-headers',[])]==[headers] and
            not set(fields)&{'location','set-cookie','access-control-allow-credentials','x-notebook-qa-batch','x-notebook-qa-wiring'})

def verify_signup_proof_probe(response, expected_site_key, now):
    """Validate actual empty-JSON POST, not just OPTIONS. Do not log proof material.

    Caller must use the exact isolated proxy, without cookies or credentials;
    the response may mint a short-lived proof and count one safe rate-limit hit.
    """
    if not isinstance(response, bytes) or len(response)>8192: return False
    head, separator, body=response.partition(b'\r\n\r\n')
    if not separator: return False
    rows=head.decode('latin1').split('\r\n')
    if not re.fullmatch(r'HTTP/\d(?:\.\d)? 200(?: .*)?',rows[0]): return False
    headers={}
    for line in rows[1:]:
        key, sep, value=line.partition(':')
        if not sep: return False
        headers.setdefault(key.strip().lower(),[]).append(value.strip())
    if (headers.get('access-control-allow-origin')!=[MAIN_ORIGIN] or
        not re.fullmatch(r'application/json(?:\s*;.*)?',','.join(headers.get('content-type',[])),re.I) or
        set(headers)&{'location','set-cookie','access-control-allow-credentials','x-notebook-qa-batch','x-notebook-qa-wiring'}):
        return False
    try: proof=json.loads(body)
    except (UnicodeDecodeError,ValueError): return False
    return (isinstance(proof,dict) and set(proof)=={'siteKey','nonce','signature','until','cdata'} and
            proof['siteKey']==expected_site_key and isinstance(expected_site_key,str) and
            bool(re.fullmatch(r'0x[A-Za-z0-9_-]{10,100}',expected_site_key)) and
            all(isinstance(proof[k],str) and re.fullmatch(r'[A-Za-z0-9_-]{43}',proof[k]) for k in ('nonce','signature')) and
            isinstance(proof['cdata'],str) and bool(re.fullmatch(r'[a-f0-9]{64}',proof['cdata'])) and
            type(proof['until']) is int and now<proof['until']<=now+255)

def probe_signup_proof(batch, expected_site_key, clock=time.time, run=subprocess.check_output):
    """One explicit live POST during the approved full window, no credentials.

    never print raw output; fail on unknown scope, expired window, HTTP error,
    overflow, invalid body, or expired proof. No retries or registration.
    """
    if batch.get('scope')!=SCOPE: return False
    try: routes_for(batch)
    except (KeyError,ValueError,TypeError): return False
    now=int(clock())
    if not batch['start']<=now<batch['end']-15: return False
    try:
        response=run(['curl','--silent','--show-error','--suppress-connect-headers',
          '--proto','=https','--connect-timeout','4','--max-time','14','--max-filesize','4096',
          '--header','Cache-Control: no-cache','--header','Origin: '+MAIN_ORIGIN,
          '--header','Content-Type: application/json','--request','POST','--data-binary','{}',
          '--include',PROXY+'/v1/account/signup-proof'],timeout=16)
        ended=int(clock())
        return now<=ended<batch['end'] and verify_signup_proof_probe(response,expected_site_key,ended)
    except (subprocess.SubprocessError,OSError,ValueError,TypeError): return False

"""Strict, read-only independent closed-state observation (no deployment authority).

Run only once under a fresh, separately approved closed-only observation. Do not switch transport,
proxy settings, credentials, or network after a rejection. This module does not
start a watch, modify a database, or perform any account operation.
"""
import concurrent.futures
import json
import re
import subprocess
import sys
import time

from v4_isolated_route_contract import MAIN_ORIGIN, PROXY, OPERATIONS
import os
import base64
import hashlib
from pathlib import Path

SEP=b'\nNOTEBOOK_CURL_METRICS\n'
FORBIDDEN={'location','set-cookie','access-control-allow-origin','access-control-allow-credentials','access-control-max-age','x-notebook-qa-batch','x-notebook-qa-wiring'}

def command(route):
    path,method,headers=route
    return ['curl','--silent','--suppress-connect-headers','--proto','=https',
            '--connect-timeout','6','--max-time','10','--request','OPTIONS',
            '--dump-header','-','--output','/dev/null','--write-out',SEP.decode()+'%{json}',
            '--header','Cache-Control: no-cache','--header','Origin: '+MAIN_ORIGIN,
            '--header','Access-Control-Request-Method: '+method,
            '--header','Access-Control-Request-Headers: '+headers,PROXY+'/v1/'+path]

def classify(raw,exit_code,expected_url):
    def failure(reason,status=None,connect=None):
        return {'closed':False,'status':status,'connectStatus':connect,'reason':reason}
    try:
        head,sep,data=raw.rpartition(SEP)
        if not sep: return failure('missing-metrics')
        m=json.loads(data)
        if not isinstance(m,dict):return failure('invalid-metrics')
        status=m.get('http_code');connect=m.get('http_connect')
        if type(connect) is not int or type(status) is not int:return failure('invalid-status')
        # A proxy's rejected CONNECT cannot establish an application response,
        # even if its synthetic body/headers also carry a status code.
        if connect not in (0,200):return failure('proxy-connect-rejected',None,connect)
        if exit_code!=0:return failure('transport-failed',None,connect)
        if m.get('num_redirects')!=0 or m.get('url_effective')!=expected_url:return failure('redirect-or-target-mismatch',status,connect)
        if m.get('ssl_verify_result')!=0 or not isinstance(m.get('time_appconnect'),(int,float)) or m['time_appconnect']<=0:return failure('tls-unverified',status,connect)
        if status!=404:return failure('unexpected-http-status',status,connect)
        blocks=head.replace(b'\r\n',b'\n').strip().split(b'\n\n')
        if len(blocks)!=1:return failure('ambiguous-response',status,connect)
        lines=blocks[0].decode('latin1').split('\n')
        if not re.fullmatch(r'HTTP/\d(?:\.\d)? 404(?: .*)?',lines[0]):return failure('http-status-mismatch',status,connect)
        fields={}
        for row in lines[1:]:
            k,s,v=row.partition(':')
            if not s:return failure('malformed-header',status,connect)
            fields.setdefault(k.strip().lower(),[]).append(v.strip())
        if set(fields)&FORBIDDEN:return failure('unexpected-sensitive-or-cors-header',status,connect)
        if fields.get('cache-control')!=['private, no-store'] or fields.get('x-content-type-options')!=['nosniff'] or fields.get('x-robots-tag')!=['noindex'] or fields.get('referrer-policy')!=['no-referrer']:
            return failure('closed-proxy-header-mismatch',status,connect)
        vary=fields.get('vary',[])
        if len(vary)!=1 or set(x.strip().lower() for x in vary[0].split(','))!={'origin','access-control-request-method','access-control-request-headers'}:
            return failure('closed-proxy-vary-mismatch',status,connect)
        return {'closed':True,'status':404,'connectStatus':connect,'reason':'verified-closed-response'}
    except (ValueError,TypeError,AttributeError,UnicodeDecodeError):
        return failure('invalid-evidence')

def examine(route,run=subprocess.run):
    expected=PROXY+'/v1/'+route[0]
    try:
        p=run(command(route),capture_output=True,timeout=12,check=False)
        return {'route':route[1]+' /v1/'+route[0],**classify(p.stdout,p.returncode,expected)}
    except (OSError,subprocess.SubprocessError):
        return {'route':route[1]+' /v1/'+route[0],'closed':False,'status':None,'connectStatus':None,'reason':'observer-error'}

def fixed_routes():
    out=[]
    for op in OPERATIONS:
        method,path=op.split(' ',1)
        headers='content-type' if path in ('/v1/account/signup-proof','/v1/account/register','/v1/account/login') else ('authorization,content-type' if method in ('POST','PUT') and path!='/v1/auth/logout' else 'authorization')
        out.append((path.removeprefix('/v1/'),method,headers))
    if len(out)!=23 or len(set(out))!=23:
        raise ValueError('wrong fixed route inventory')
    return tuple(out)

def report(rows,started,ended):
    expected={m+' /v1/'+p for p,m,h in fixed_routes()}
    valid=(len(rows)==len(expected)==23 and len({r.get('route') for r in rows})==23 and {r.get('route') for r in rows}==expected)
    fresh=type(started) is int and type(ended) is int and started<=ended<=started+24
    return {'purpose':'closed-routes-only','roundStartedAt':started,'roundEndedAt':ended,
            'rows':rows,'verifiedClosedRouteInventory':valid and fresh and all(x.get('closed') is True and x.get('status')==404 for x in rows),
            'authorizesDeployment':False,'provesMainlandAcceptance':False,'technicalWindowProven':False,
            'note':'Independent closed-state observation; cannot authorize any future batch or take the place of a fresh same-batch preflight.'}

def context(env):
    return (env.get('GITHUB_REPOSITORY')=='lanzaihua/lanzaihua.github.io'
            and env.get('GITHUB_REPOSITORY_ID')=='1429997824'
            and env.get('GITHUB_REF')=='refs/heads/review/notebook-main-acceptance'
            and env.get('GITHUB_EVENT_NAME')=='workflow_dispatch' and env.get('GITHUB_RUN_ATTEMPT')=='1'
            and not env.get('LITERAL_MANIFEST_B64') and not env.get('APPROVED_MANIFEST_SHA256'))

def bound_watch(env, staged, now):
    """Only the same checked-out restore watcher may obtain this evidence."""
    if not (
        env.get('GITHUB_REPOSITORY')=='lanzaihua/lanzaihua.github.io'
        and env.get('GITHUB_REPOSITORY_ID')=='1429997824'
        and env.get('GITHUB_REF')=='refs/heads/review/notebook-main-acceptance'
        and env.get('GITHUB_EVENT_NAME')=='workflow_dispatch'
        and env.get('GITHUB_RUN_ATTEMPT')=='1'
        and re.fullmatch(r'[1-9][0-9]*',env.get('GITHUB_RUN_ID',''))
        and env.get('NOTEBOOK_CLOSED_ROUTE_PHASE')=='watch-after-arm'
        and not any(env.get(k) for k in ('GH_TOKEN','GITHUB_TOKEN','APPROVED_TIMED_PUBLISH_LEASE','APPROVED_TIMED_RESTORE_LEASE'))
    ): raise ValueError('wrong bound watcher context')
    digest=env.get('APPROVED_MANIFEST_SHA256','')
    token=env.get('LITERAL_MANIFEST_B64','')
    if not re.fullmatch(r'[a-f0-9]{64}',digest) or not 0<len(token)<=10924:
        raise ValueError('missing immutable literal')
    if hashlib.sha256(staged).hexdigest()!=digest or base64.b64encode(staged).decode()!=token:
        raise ValueError('staged literal mismatch')
    x=json.loads(staged)
    routes={m+' /v1/'+p for p,m,h in fixed_routes()}
    if not (x.get('reviewCommit')==env.get('GITHUB_SHA') and re.fullmatch(r'[a-f0-9]{40}',env.get('GITHUB_SHA',''))
            and x.get('scope')=='formal-product-mainland-v4' and x.get('mainOrigin')==MAIN_ORIGIN and x.get('proxyOrigin')==PROXY
            and type(x.get('start')) is int and type(x.get('end')) is int and x['end']-x['start']==3900
            and type(now) is int and x['start']-1200<=now<=x['start']-180
            and isinstance(x.get('routes'),list) and len(x['routes'])==23 and set(x['routes'])==routes):
        raise ValueError('wrong literal scope, time, or checked-out route contract')
    return digest

def watch_main():
    started=int(time.time())
    path=Path(__file__).with_name('batch.json')
    if not path.is_file() or path.is_symlink():raise SystemExit('missing staged watcher manifest')
    digest=bound_watch(os.environ,path.read_bytes(),started)
    with concurrent.futures.ThreadPoolExecutor(max_workers=23) as pool:
        rows=list(pool.map(examine,fixed_routes()))
    ended=int(time.time())
    r=report(rows,started,ended)
    # Verify the immutable manifest and preparation deadline again at completion.
    bound_watch(os.environ,path.read_bytes(),ended)
    r.update(purpose='same-run-watch-closed-routes',manifestSha256=digest,watchRun=int(os.environ['GITHUB_RUN_ID']))
    print(json.dumps(r,ensure_ascii=False))
    raise SystemExit(not r['verifiedClosedRouteInventory'])

def main():
    if len(sys.argv)!=1 or not context(os.environ):raise SystemExit('wrong closed observer context')
    routes=fixed_routes();started=int(time.time())
    with concurrent.futures.ThreadPoolExecutor(max_workers=23) as pool:rows=list(pool.map(examine,routes))
    r=report(rows,started,int(time.time()));print(json.dumps(r,ensure_ascii=False))
    raise SystemExit(not r['verifiedClosedRouteInventory'])

if __name__=='__main__':
    if sys.argv[1:]==['--watch-bound']:watch_main()
    else:main()

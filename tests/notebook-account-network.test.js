'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('network probe distinguishes a closed route, mutual CORS and widget connectivity without authenticating',async()=>{
 const {checkAccountNetwork}=await import('../tools/check-notebook-account-network.mjs');
 const captured=[];
 const checks=await checkAccountNetwork({fetchImpl:async(url,opts)=>{
  captured.push({url,opts});
  if(opts.method==='OPTIONS')return new Response(null,{status:204,headers:{
   'Access-Control-Allow-Origin':'https://lanzaihua.github.io','Access-Control-Allow-Methods':opts.headers['Access-Control-Request-Method'],'Access-Control-Allow-Headers':opts.headers['Access-Control-Request-Headers']}});
  if(url.endsWith('/register'))return new Response(null,{status:404});
  if(url.endsWith('/password'))return new Response(null,{status:401});
  if(url.endsWith('/api.js'))return new Response('',{headers:{'Content-Type':'application/javascript'}});
  return new Response('',{headers:{'Content-Type':'text/html'}});
 }});
 assert.deepEqual(checks.map(x=>x.outcome),['page-reached-not-tested','page-reached-not-tested','preflight-ok','preflight-ok','preflight-ok','preflight-ok','account-route-not-open','reachable-sign-in-required','script-reached-not-verified']);
 assert.equal(captured.length,9);
 assert.ok(captured.every(({opts})=>['GET','OPTIONS'].includes(opts.method)&&opts.credentials==='omit'&&!opts.body&&opts.redirect==='manual'));
 assert.ok(captured.every(({opts})=>!opts.headers.Authorization&&!opts.headers.Cookie));
 await assert.rejects(checkAccountNetwork({target:'https://example.com',fetchImpl:async()=>assert.fail('not allowed')}),/exact known/);
});
test('DNS and timeout stay distinct from HTTP failures and do not imply a geographic block',async()=>{
 const {checkAccountNetwork}=await import('../tools/check-notebook-account-network.mjs');
 const checks=await checkAccountNetwork({fetchImpl:async url=>{throw Object.assign(new Error('fake failure'),{cause:{code:url.includes('api.js')?'ENOTFOUND':'ETIMEDOUT'}});}});
 assert.equal(checks.at(-1).outcome,'dns-unresolved');
 assert.ok(checks.slice(0,-1).every(x=>x.outcome==='network-timeout'&&x.http===null));
});

test('callback and account switch must pass their own exact CORS preflights',async()=>{
 const {checkAccountNetwork}=await import('../tools/check-notebook-account-network.mjs');
 const options=[];
 const checks=await checkAccountNetwork({target:'isolated',fetchImpl:async(url,opts)=>{
  if(opts.method!=='OPTIONS')return new Response(null,{status:404});
  options.push([new URL(url).pathname,opts.headers]);
  const method=opts.headers['Access-Control-Request-Method'];
  const auth=opts.headers['Access-Control-Request-Headers'];
  return new Response(null,{status:url.endsWith('/exchange')?403:204,headers:{
   'Access-Control-Allow-Origin':'https://lanzaihua.github.io',
   'Access-Control-Allow-Methods':method,
   'Access-Control-Allow-Headers':url.endsWith('/logout')?'*':auth}});
 }});
 assert.deepEqual(options.map(([path,h])=>[path,h['Access-Control-Request-Method'],h['Access-Control-Request-Headers']]),[
  ['/v1/auth/start','POST','content-type'],['/v1/auth/exchange','POST','content-type'],
  ['/v1/notebook/meta','GET','authorization'],['/v1/auth/logout','POST','authorization']]);
 assert.deepEqual(checks.slice(2,6).map(x=>x.outcome),['preflight-ok','preflight-rejected','preflight-ok','preflight-cors-mismatch']);
});

test('closed main-site test entry and redirected verification script are not readiness signals',async()=>{
 const {checkAccountNetwork}=await import('../tools/check-notebook-account-network.mjs');
 const checks=await checkAccountNetwork({target:'isolated',fetchImpl:async url=>
  new Response(null,{status:url.endsWith('/api.js')?302:404})});
 assert.equal(checks.find(x=>x.check==='site').outcome,'acceptance-entry-closed');
 assert.equal(checks.find(x=>x.check==='verificationScript').outcome,'redirect-not-followed');
});

test('main-site inline candidate checks only new API preflights, no password or redirect',async()=>{
 const {checkAccountNetwork}=await import('../tools/check-notebook-account-network.mjs');
 const paths=[];
 const checks=await checkAccountNetwork({target:'inline',fetchImpl:async(url,opts)=>{
  const u=new URL(url);
  if(u.hostname==='lanzaihua.github.io'){assert.equal(u.pathname,'/test/');return new Response(null,{status:404});}
  if(u.hostname==='challenges.cloudflare.com')return new Response('',{headers:{'Content-Type':'application/javascript'}});
  assert.equal(u.hostname,'four-subject-notebook-human-check.lanzaihua.workers.dev');
  assert.equal(opts.method,'OPTIONS');
  assert.equal(opts.credentials,'omit');
  assert.equal(opts.redirect,'manual');
  assert.equal(opts.body,undefined);
  paths.push(u.pathname);
  return new Response(null,{status:204,headers:{
   'Access-Control-Allow-Origin':'https://lanzaihua.github.io',
   'Access-Control-Allow-Methods':opts.headers['Access-Control-Request-Method'],
   'Access-Control-Allow-Headers':u.pathname.endsWith('change-password')?'content-type':
     opts.headers['Access-Control-Request-Headers'],
   ...(u.pathname.endsWith('/login')?{'Access-Control-Allow-Credentials':'true'}:{})}});
 }});
 assert.deepEqual(paths,['/v1/account/login','/v1/account/signup-proof','/v1/account/register',
  '/v1/account/change-password','/v1/notebook/meta','/v1/auth/logout']);
 assert.deepEqual(checks.map(x=>x.outcome),['acceptance-entry-closed','preflight-cors-mismatch','preflight-ok',
   'preflight-ok','preflight-cors-mismatch','preflight-ok','preflight-ok','script-reached-not-verified']);
});

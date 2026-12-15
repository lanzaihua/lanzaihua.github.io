'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('network probe distinguishes a closed route, mutual CORS and widget connectivity without authenticating',async()=>{
 const {checkAccountNetwork}=await import('../tools/check-notebook-account-network.mjs');
 const captured=[];
 const checks=await checkAccountNetwork({fetchImpl:async(url,opts)=>{
  captured.push({url,opts});
  if(opts.method==='OPTIONS')return new Response(null,{status:204,headers:{
   'Access-Control-Allow-Origin':'https://lanzaihua.github.io','Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'content-type'}});
  if(url.endsWith('/register'))return new Response(null,{status:404});
  if(url.endsWith('/password'))return new Response(null,{status:401});
  if(url.endsWith('/api.js'))return new Response('',{headers:{'Content-Type':'application/javascript'}});
  return new Response('',{headers:{'Content-Type':'text/html'}});
 }});
 assert.deepEqual(checks.map(x=>x.outcome),['page-reached-not-tested','page-reached-not-tested','preflight-ok','account-route-not-open','reachable-sign-in-required','script-reached-not-verified']);
 assert.equal(captured.length,6);
 assert.ok(captured.every(({opts})=>['GET','OPTIONS'].includes(opts.method)&&opts.credentials==='omit'&&!opts.body&&opts.redirect==='manual'));
 assert.ok(captured.every(({opts})=>!opts.headers.Authorization&&!opts.headers.Cookie));
 await assert.rejects(checkAccountNetwork({target:'https://example.com',fetchImpl:async()=>assert.fail('not allowed')}),/exact known/);
});
test('DNS and timeout stay distinct from HTTP failures and do not imply a geographic block',async()=>{
 const {checkAccountNetwork}=await import('../tools/check-notebook-account-network.mjs');
 const checks=await checkAccountNetwork({fetchImpl:async url=>{throw Object.assign(new Error('fake failure'),{cause:{code:url.includes('api.js')?'ENOTFOUND':'ETIMEDOUT'}});}});
 assert.equal(checks.at(-1).outcome,'dns-unresolved');
 assert.ok(checks.slice(0,5).every(x=>x.outcome==='network-timeout'&&x.http===null));
});

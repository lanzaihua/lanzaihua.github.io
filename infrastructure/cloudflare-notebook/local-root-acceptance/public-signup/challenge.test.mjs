import test from 'node:test';
import assert from 'node:assert/strict';
import {publicRegistrationChallengeBinding as bind,verifyPublicRegistrationChallenge as verify} from './challenge.mjs';
const audience='https://notebook.example.invalid',nonce='a'.repeat(43),now=Date.parse('2026-12-12T01:37:00Z');
const cfg={enabled:true,secret:'synthetic-test-secret-001',token:'synthetic-test-token',audience,formNonce:nonce,now};
const verified={success:true,hostname:'notebook.example.invalid',action:'notebook-public-registration',cdata:bind(nonce),challenge_ts:new Date(now-3000).toISOString()};
const response=(body=verified,status=200)=>new Response(JSON.stringify(body),{status});
test('accepts only fixed provider and exact challenge claims',async()=>assert.equal(await verify({...cfg,fetchImpl:async(u,o)=>{
 assert.equal(u,'https://challenges.cloudflare.com/turnstile/v0/siteverify');assert.equal(o.redirect,'manual');assert.equal(o.method,'POST');
 assert.deepEqual([...o.body.keys()],['secret','response']);assert.equal(o.body.get('response'),cfg.token);return response();
}}),true));
test('refuses before network for absent config, malformed nonce, malformed token and wrong origin',async()=>{
 for (const t of [{enabled:false},{audience:'http://notebook.example.invalid'},{audience:audience+'/path'},{audience:audience+':123'},{secret:''},{token:'a'.repeat(2049)},{token:' xx'},{formNonce:'missing'}]){
  let contacts=0;assert.equal(await verify({...cfg,...t,fetchImpl:()=>{++contacts;return response();}}),false);assert.equal(contacts,0);
 }
});
test('rejects verification for other origin, form and action, all strictly',async()=>{
 for(const t of [{hostname:'other.example.invalid'},{action:'other'},{cdata:bind('b'.repeat(43))},{success:false},{success:1}])
  assert.equal(await verify({...cfg,fetchImpl:()=>response({...verified,...t})}),false);
});
test('rejects provider failure, stale, malformed and future proof',async()=>{
 for(const f of [()=>response(verified,502),()=>new Response('not-json'),()=>{throw Error('provider error');},()=>response({...verified,challenge_ts:'bad'}),
 ()=>response({...verified,challenge_ts:new Date(now-300001).toISOString()}),()=>response({...verified,challenge_ts:new Date(now+15001).toISOString()})])
  assert.equal(await verify({...cfg,fetchImpl:f}),false);
});
test('form binding is distinct and malformed nonce rejected',()=>{assert.match(bind(nonce),/^[a-f0-9]{64}$/);assert.notEqual(bind(nonce),bind('b'.repeat(43)));assert.equal(bind(null),'');});


test('redirect response fails closed without a follow-up verification request',async()=>{
 let calls=0;
 assert.equal(await verify({...cfg,fetchImpl:async(url,req)=>{calls++;assert.equal(req.redirect,'manual');return new Response(null,{status:307,headers:{Location:'https://unexpected.example.invalid'}})}}),false);
 assert.equal(calls,1);
});

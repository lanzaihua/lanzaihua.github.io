import test from 'node:test';
import assert from 'node:assert/strict';
import {createRootAcceptance} from './gate.mjs';
const front='https://lanzaihua.github.io';
const back='https://four-subject-notebook-cloud-release.lanzaihua.workers.dev';
const keyA='a'.repeat(64), keyB='b'.repeat(64), mark='7'.repeat(64);
function setup(){
 let calls=[],time=1010,keys=[keyA,keyB],marker=mark,reads=0;
 const d1=role=>({withSession:()=>({prepare:sql=>({
  first:async()=>{reads++;return {role,marker};},
  all:async()=>{reads++;return {results:keys.map(account_key=>({account_key}))};}
 })})});
 const env={ROOT_ACCEPTANCE_ENABLED:'1',ROOT_ACCEPTANCE_START:'1000',ROOT_ACCEPTANCE_END:'1100',
 ROOT_FIXTURE_MARKER:mark,ROOT_FIXTURE_KEYS:keyA+','+keyB,FIXTURE_AUTH:d1('auth'),FIXTURE_DATA:d1('data'),
 NOTEBOOK_PASSWORD_COMPUTE:{},NOTEBOOK_RELEASE_RATE_KEY:'fixture',NOTEBOOK_PASSWORD_REGISTRATION_ENABLED:'1',
 NOTEBOOK_RELEASE_ACCOUNT_DELETION_ENABLED:'1'};
 const w=createRootAcceptance({fetch:async(_r,e)=>{calls.push(e);return new Response('fixture');}},()=>time);
 return {env,w,calls,setTime:t=>time=t,getReads:()=>reads,setKeys:k=>keys=k,setMark:m=>marker=m};
}
const req=(p='/v1/notebook/state',origin=front,host=back)=>new Request(host+p,{headers:{Origin:origin}});
test('active exact root pair only uses isolated D1 and strips destructive flags',async()=>{
 const t=setup(),r=await t.w.fetch(req(),t.env);
 assert.equal(r.status,200);
 assert.equal(t.calls[0].DB,t.env.FIXTURE_DATA);
 assert.equal(t.calls[0].NATIVE_AUTH_DB,t.env.FIXTURE_AUTH);
 assert.equal(t.calls[0].NOTEBOOK_FRONTEND,front);
 assert.equal(t.calls[0].NOTEBOOK_PASSWORD_REGISTRATION_ENABLED,undefined);
 assert.equal(t.calls[0].NOTEBOOK_RELEASE_ACCOUNT_DELETION_ENABLED,undefined);
 assert.equal(t.w.scheduled,undefined);
});
test('expired, early, overlong and disabled windows perform no D1 reads',async()=>{
 const t=setup();
 for(const tm of [999,1100,1101]){t.setTime(tm);assert.equal((await t.w.fetch(req(),t.env)).status,404);}
 t.setTime(1010);
 for(const o of [{ROOT_ACCEPTANCE_END:'2801'},{ROOT_ACCEPTANCE_ENABLED:'0'},{ROOT_ACCEPTANCE_END:'?'}])
   assert.equal((await t.w.fetch(req(),{...t.env,...o})).status,404);
 assert.equal(t.getReads(),0);
});
test('registration, deletion, password changes and requests outside exact pair remain closed',async()=>{
 const t=setup();
 for(const r of [req('/notebook-account/register'),req('/notebook-account/delete'),req('/notebook-account/password'),req(undefined,'https://else.invalid'),req(undefined,front,'https://else.invalid')])
   assert.equal((await t.w.fetch(r,t.env)).status,404);
 assert.equal(t.getReads(),0);
});
test('production bindings, wrong fixture marker, additional or missing users fail closed',async()=>{
 const t=setup();
 assert.equal((await t.w.fetch(req(),{...t.env,DB:{}})).status,404);
 assert.equal((await t.w.fetch(req(),{...t.env,FIXTURE_AUTH:t.env.FIXTURE_DATA})).status,404);
 t.setMark('x');assert.equal((await t.w.fetch(req(),t.env)).status,404);
 t.setMark(mark);
 for(const keys of [[keyA,keyB,'c'.repeat(64)],[keyA],[keyA,'c'.repeat(64)]]){
  t.setKeys(keys);assert.equal((await t.w.fetch(req(),t.env)).status,404);
 }
 assert.equal(t.calls.length,0);
});
test('an expired window is rechecked after asynchronous fixture verification',async()=>{
 const t=setup(), db=t.env.FIXTURE_AUTH, prior=db.withSession;
 db.withSession=()=>({prepare:sql=>{
  const s=prior().prepare(sql);
  return {...s,all:async()=>{t.setTime(1100);return s.all();}};
 }});
 assert.equal((await t.w.fetch(req(),t.env)).status,404);
 assert.equal(t.calls.length,0);
});

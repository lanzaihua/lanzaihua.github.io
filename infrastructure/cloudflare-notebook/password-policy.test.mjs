import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {isPasswordInput,meetsPasswordPolicy,scoreNewPassword} from './native-credentials.mjs';
import {destinationRoute,browserHandoff} from './native-hosted.mjs';

const backend='https://private-test.invalid', front='https://front-test.invalid';
const digest=p=>createHash('sha256').update(p).digest();
const makePost=(path,values,headers={})=>new Request(backend+path,{
 method:'POST',headers:{Origin:backend,'Content-Type':'application/x-www-form-urlencoded',...headers},body:new URLSearchParams(values)
});
const common={registrationEnabled:true,rotationEnabled:true,rateLimit:async()=>true,
 config:{enabled:true,audience:backend,keyId:'test-qa',derivePassword:async p=>digest(p)}};
function fakeAuth(stored){
 let minted=0;
 return {get minted(){return minted;},withSession:()=>({prepare(sql){
  return {bind(){return this;},first:async()=>sql.includes('password_hash')?{
   account_key:'a'.repeat(64),password_salt:'b'.repeat(64),password_hash:digest(stored).toString('hex'),credential_version:'scrypt-v1-32768-8-3'
  }:null,run:async()=>{minted++;return {meta:{changes:1}};}};
 }})};
}
test('exactly eight characters qualifies; case, digit and length rule is not optional',()=>{
 for(const x of ['Aa123456','Ab3!cdef','Xy3'+'.'.repeat(80)])assert.equal(meetsPasswordPolicy(x),true);
 for(const x of ['Aa12345','ABCDEFG1','abcdefg1','ABCDEFGh','12345678','Aa123456'+'.'.repeat(121),'Ａ→a123456'])assert.equal(meetsPasswordPolicy(x),false);
 assert.ok(isPasswordInput('lowercase-only'));assert.equal(isPasswordInput(''),false);
});
test('strength indicator rates locally and never calls a noncompliant password medium or high',()=>{
 assert.equal(scoreNewPassword(''),0);
 assert.equal(scoreNewPassword('a'.repeat(40)),1);
 assert.equal(scoreNewPassword('Fixture9'),2);
 assert.equal(scoreNewPassword('Password1234567890'),2);
 assert.equal(scoreNewPassword('N4x1ZdLm0QvR6wpG'),3);
});
test('registration rejects weak password with a visible server-side message before consuming a grant',async()=>{
 const config={...common,destinationDb:{withSession(){assert.fail('Weak password must not read or change credential data.');}}};
 const get=await destinationRoute(new Request(backend+'/notebook-account/register'),config);
 assert.match(await get.text(),/至少 8 位/);
 const cookie=get.headers.get('set-cookie').split(';')[0];
 const csrf=cookie.split('=')[1];
 const r=await destinationRoute(makePost('/notebook-account/register',{
  csrf,username:'fixture-one',password:'weak-passphrase',confirmPassword:'weak-passphrase',consent:'yes',grant:'x'.repeat(43)
 },{Cookie:cookie}),config);
 assert.equal(r.status,400);assert.match(await r.text(),/密码强度不足/);
});
test('weak new password in settings receives an explanation without saving',async()=>{
 const db={withSession(){assert.fail('Weak new password must not be saved.');}};
 const r=await destinationRoute(makePost('/notebook-account/password',{
  currentPassword:'oldweak',password:'Too1234',confirmPassword:'Too1234'
 }),{...common,destinationDb:db});
 assert.equal(r.status,400);assert.match(await r.text(),/密码强度不足/);
});
test('only correct but weak old logins get the advisory, and they still receive a session',async()=>{
 for(const [stored,entered,success,notice] of [
  ['weakpass','weakpass',true,true],['Strong99','Strong99',true,false],['Strong99','weakpass',false,false]
 ]){
  const db=fakeAuth(stored);
  let shown=false;
  const result=await destinationRoute(makePost('/notebook-account/login',{
   username:'fixture-one',password:entered,cloud_flow:'y'.repeat(43)
  }),{...common,destinationDb:db,afterLogin:({passwordNotice,result})=>{
   shown=passwordNotice;
   return browserHandoff(front+'/#cloud_ticket='+'z'.repeat(43),front,'/',()=>true,result.headers.get('Set-Cookie'),passwordNotice);
  }});
  assert.equal(result.ok,success);assert.equal(shown,notice);assert.equal(db.minted,Number(success));
  assert.equal(result.headers.has('Set-Cookie'),success);
  const body=await result.text();assert.equal(body.includes('密码强度不足'),notice);
  if(success){assert.match(body,/id="notebook-handoff"/);assert.equal(body.includes('location.replace'),!notice);}
  assert.ok(!body.includes(entered));
 }
});

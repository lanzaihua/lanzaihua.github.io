import test from 'node:test';
import assert from 'node:assert/strict';
import {guardHostedAccountSubmit} from './hosted-account-submit.mjs';
import {loginMarkup} from './hosted-login-ui.mjs';
function simulate({online=true,kind='password'}={}){
 const events={}, attrs={},status={},input={value:'synthetic-test-password'};let timer;
 const button={setAttribute:(k,v)=>{attrs[k]=v;},removeAttribute:k=>{delete attrs[k];}};
 const form={dataset:{accountSubmit:kind},querySelector:()=>button,querySelectorAll:()=>[input],addEventListener:(n,fn)=>{events[n]=fn;}};
 const win={navigator:{onLine:online},setTimeout:fn=>{timer=fn;return 1;},clearTimeout:()=>{timer=null;},addEventListener:(n,fn)=>{events[n]=fn;}};
 guardHostedAccountSubmit(form,status,win);
 return {status,attrs,input,win,slow:()=>timer?.(),back:()=>events.pageshow({persisted:true}),
  submit(){let prevented=false;events.submit({preventDefault(){prevented=true;}});return !prevented;}};
}
test('offline submit does not send password or lock future attempts',()=>{
 const f=simulate({online:false});
 assert.equal(f.submit(),false);assert.match(f.status.textContent,/未联网/);
 f.win.navigator.onLine=true;assert.equal(f.submit(),true);
});
test('slow password submit cannot send twice or give false confirmation',()=>{
 const f=simulate();assert.equal(f.submit(),true);
 f.slow();assert.match(f.status.textContent,/暂不能确认密码是否已修改/);
 assert.equal(f.submit(),false);assert.equal(f.attrs['aria-disabled'],'true');
});
test('back cache clears leftover password without automatic resend',()=>{
 const f=simulate();f.submit();f.back();assert.equal(f.input.value,'');
 assert.equal(f.attrs['aria-disabled'],undefined);assert.match(f.status.textContent,/未确认/);
});
test('branded form still does standard POST and attaches only a nonce script',()=>{
 const html=loginMarkup({nonce:'testnonce',escape:String,action:'/notebook-account/login'});
 assert.match(html,/<form data-account-submit="login" method="post" action="\/notebook-account\/login">/);
 assert.match(html,/<script nonce="testnonce">/);
 assert.doesNotMatch(html,/fetch\s*\(/);
});

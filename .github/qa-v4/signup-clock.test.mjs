import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';import path from 'node:path';
const src=readFileSync(path.join(process.env.FORMAL_PRODUCT_STAGE,process.env.COMPILED==='1'?'formal-output/index.html':'static-stage/formal-review/recovered-bootstrap.js'),'utf8');
const start=src.indexOf("const FRONT='https://lanzaihua.github.io';"),end=src.indexOf('// Existing dialog styles only;',start);
assert(start>=0&&end>start);
function make({wall=1760000000000,mono=500,latency=5,widgetLatency=5,until=1760000240,fail=false}={}){
 let widget,scheduled,requests=[],events=[],removed=0;
 const FakeDate=class extends Date { static now(){return wall;} };
 const ctx=vm.createContext({Date:FakeDate,setTimeout,clearTimeout});
 vm.runInContext(src.slice(start,end)+'\nglobalThis.create=createMainSignupProof;',ctx);
 const location={origin:'https://lanzaihua.github.io',pathname:'/'};
 const key='0xLocalFixture1234';
 const w={location,navigator:{onLine:true},performance:{now(){return mono;}}};
 const c=ctx.create(w,{enabled:true,siteKey:key,request:async(path,body)=>{
  requests.push({path,body:{...body}});
  if(path==='/v1/account/signup-proof'){mono+=latency;return {siteKey:key,nonce:'a'.repeat(43),signature:'b'.repeat(43),cdata:'c'.repeat(64),until};}
  if(fail)throw Object.assign(Error('expired at server'),{status:400});
  return {ok:true};
 },loadWidget:async()=>{mono+=widgetLatency;return {render(_,v){widget=v;return 1;},remove(){removed++;}}},setDeadline(fn,ms){scheduled={fn,ms};return 1;},clearDeadline(){scheduled=null;},onStatus:s=>events.push(s)});
 return {c,events,requests,token:()=>widget.callback('synthetic-token'),deadline:()=>scheduled,now:()=>mono,move:v=>mono+=v,wall:v=>wall=v,removed:()=>removed};
}
const fields={username:'sample-qa',password:'OnlyFixture9',confirmPassword:'OnlyFixture9',consent:true};
test('server proof usable despite client wall clock one day ahead',async()=>{const a=make({wall:1760086400000});assert(await a.c.begin({}));a.token();assert(a.c.canSubmit());assert(await a.c.submit(fields));});
test('server proof usable despite wall clock one day behind',async()=>{const a=make({wall:1759913600000});assert(await a.c.begin({}));a.token();assert(a.c.canSubmit());assert(a.deadline().ms<240000);});
test('wall-clock jump forward and backward does not influence proof lifetime',async()=>{const a=make();assert(await a.c.begin({}));a.token();a.wall(1790000000000);assert(a.c.canSubmit());a.wall(1700000000000);assert(a.c.canSubmit());a.move(239000);assert.equal(a.c.canSubmit(),false);await assert.rejects(a.c.submit(fields));assert.equal(a.requests.length,1);});
test('latency consumes conservative budget, even if widget does not expire',async()=>{const a=make({latency:10000,widgetLatency:8000});assert(await a.c.begin({}));assert.equal(a.deadline().ms,221000);a.token();a.move(220999);assert(a.c.canSubmit());a.move(1);assert(!a.c.canSubmit());a.deadline().fn();assert.equal(a.removed(),1);assert.equal(a.events.at(-1),'verification_expired');});
test('stale proof response after entire budget fails closed',async()=>{const a=make({latency:239001});await assert.rejects(a.c.begin({}));assert(!a.c.canSubmit());assert.equal(a.events.at(-1),'verification_expired');});
test('malformed signed server expiry is refused',async()=>{for(const until of [0,-1,NaN,1.5,Infinity]){const a=make({until});await assert.rejects(a.c.begin({}));assert(!a.c.canSubmit());}});
test('server remains final authority; no retry or success on 400',async()=>{const a=make({wall:1759913600000,fail:true});await a.c.begin({});a.token();await assert.rejects(a.c.submit(fields));assert.equal(a.events.at(-1),'registration_request_rejected');assert(!a.c.canSubmit());assert.equal(a.requests.length,2);assert.equal(a.requests[1].body.until,1760000240);});
test('abnormal backward monotonic clock fails closed',async()=>{const a=make();await a.c.begin({});a.token();a.move(-1000);assert(!a.c.canSubmit());});

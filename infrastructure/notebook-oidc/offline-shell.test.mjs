import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('offline-shell.js',import.meta.url),'utf8');
function fixture(){
  const origin='https://offline-fixture.test', handlers=new Map(), matched=[], dropped=[], added=[];
  const self={location:new URL(origin+'/notebook-offline-shell.js?v=test'),addEventListener:(name,fn)=>handlers.set(name,fn),
    clients:{claim:()=>{}},skipWaiting:()=>{}};
  const cache={match:async key=>(matched.push(key),'public'),addAll:async requests=>added.push(...requests)};
  class LocalRequest{constructor(path,options){this.path=path;this.options=options;}}
  const caches={open:async()=>cache,keys:async()=>['unrelated','notebook-isolated-offline-shell-old'],delete:async key=>dropped.push(key)};
  vm.runInNewContext(source,{self,caches,URL,Request:LocalRequest,Response,fetch:async()=>{throw Error('offline');}});
  function dispatch(path,{method='GET',headers={}}={}){
    let result=null;
    handlers.get('fetch')({request:{url:new URL(path,origin).href,method,headers:new Headers(headers)},respondWith:value=>{result=value;}});
    return result;
  }
  return {handlers,dispatch,matched,dropped,added};
}
test('offline shell caches public allowlisted assets only; never serves credentials or account paths',async()=>{
  const x=fixture();let work;
  x.handlers.get('install')({waitUntil:p=>{work=p;}});await work;
  assert.ok(x.added.some(r=>r.path==='/'));
  assert.ok(x.added.every(r=>r.options.credentials==='omit'&&!r.path.startsWith('/v1/')));
  for(const [path,options] of [['/v1/notebook/state'],['/api/state'],['https://offline-other.test/'],['/?private=1'],['/',{method:'POST'}],['/',{headers:{Authorization:'Bearer synthetic-test'}}]])assert.equal(x.dispatch(path,options),null);
  assert.equal(await x.dispatch('/index.html'),'public');
  assert.deepEqual(x.matched,['/']);
  x.handlers.get('activate')({waitUntil:p=>{work=p;}});await work;
  assert.deepEqual(x.dropped,['notebook-isolated-offline-shell-old']);
});

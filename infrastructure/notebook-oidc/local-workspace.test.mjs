import test from 'node:test';
import assert from 'node:assert/strict';
import {selectNotebookLocalWorkspace as select} from './local-workspace.mjs';
const a='a'.repeat(43),b='b'.repeat(43),r='isolated-preview';
const tab='notebook-offline-tab-v1:'+r,old='notebook-local-owner-v1:'+r;
const storage=()=>{const items=new Map();return {getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v),removeItem:k=>items.delete(k)};};
const adapter=s=>({rollout:r,hasSession:async()=>Boolean(s),resolveDraftScope:async()=>s});
const w=()=>({sessionStorage:storage(),localStorage:storage()});
test('legacy workspace belongs only to its verified original account; new accounts and guests never mount it',async()=>{
  const f=w();f.localStorage.setItem(old,a);
  const own=await select(f,adapter(a),{authReturn:true});
  const other=await select(f,adapter(b),{authReturn:true});
  const guest=await select(f,adapter(null),{authReturn:true});
  assert.equal(own.name('db'),'db');assert.equal(other.scope,b);assert.notEqual(other.name('db'),own.name('db'));
  assert.equal(guest.scope,null);assert.notEqual(guest.name('db'),'db');
});
test('offline reload resumes only the verified tab; an unsuccessful callback never inherits it',async()=>{
  const f=w();const own=await select(f,adapter(a),{authReturn:true});
  assert.equal(f.sessionStorage.getItem(tab),a);
  const offline=await select(f,adapter(null));
  assert.equal(offline.name('db'),own.name('db'));
  const newTab=await select({...f,sessionStorage:storage()},adapter(null));
  assert.equal(newTab.scope,null);
  const rejected=await select(f,adapter(null),{authReturn:true});
  assert.equal(rejected.scope,null);assert.equal(f.sessionStorage.getItem(tab),null);
  (await select(f,adapter(b))).clear();assert.equal((await select(f,adapter(null))).scope,null);
});
test('damaged historical ownership never mounts an unpartitioned notebook for a guest',async()=>{
  const f=w();f.localStorage.setItem(old,'corrupt');
  assert.equal((await select(f,adapter(null))).legacy,false);
  assert.equal((await select(f,adapter(a))).legacy,false);
});

test('guest import reads only the actual unowned workspace and rechecks historical ownership',async()=>{
  const f=w(),target=await select(f,adapter(a),{authReturn:true});
  const base='sanke-cuotiben-v1';
  assert.equal(target.guestName(base),base);
  f.localStorage.setItem(old,b);
  assert.equal(target.guestName(base),base+':offline-v1:'+r+':guest');
  f.localStorage.setItem(old,'bad');
  assert.equal(target.guestName(base),null);
  f.localStorage.removeItem(old);
  f.localStorage.setItem('sanke-notebook-autosync-v1:'+r,'invalid');
  assert.equal(target.guestName(base),null);
});

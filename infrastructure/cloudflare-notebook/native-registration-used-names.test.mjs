import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createHash,randomBytes} from 'node:crypto';
import {registerNative} from './native-credentials.mjs';
const salt='a'.repeat(64),hash='b'.repeat(64),origin='https://native.fixture.invalid';
const schema=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const hex=()=>randomBytes(32).toString('hex');
function fixture(){
 const d=new DatabaseSync(':memory:');
 d.exec(schema('native-credentials.sql'));d.exec(schema('native-registration.sql'));
 const auth={withSession:()=>({prepare(sql){const st=d.prepare(sql);let p=[];return {bind(...v){p=v;return this;},first(){return st.get(...p);},run(){return {meta:{changes:Number(st.run(...p).changes)}};}};}})};
 function grant(name){const raw=randomBytes(32).toString('base64url');
  const lookup=createHash('sha256').update(raw).digest('hex');
  d.prepare('INSERT INTO native_registration_grants VALUES (?,?,?,?)').run(lookup,name,hex(),Math.floor(Date.now()/1000)+90);
  return raw;
 }
 function tryName(username,g,derivePassword=async()=>Buffer.alloc(32,7)){const password='synthetic-fixture-passphrase';
  return registerNative({request:new Request(origin+'/notebook-account/register',{method:'POST',headers:{Origin:origin}}),
   fields:{username,grant:g,password,confirmPassword:password,consent:'yes'},db:auth,rateLimit:async()=>true,
   config:{enabled:true,audience:origin,keyId:'fixture',derivePassword}});
 }
 function addHistorical(username){
  d.prepare('INSERT INTO notebook_credentials VALUES(?,?,?,?,?,?,?,?)').run(hex(),username,salt,hash,hex(),hex(),'fixture',0);
 }
 return {d,auth,grant,tryName,addHistorical};
}
test('history and newly used names are permanently reserved even without a live credential',async t=>{
 const f=fixture();t.after(()=>f.d.close());
 f.addHistorical('occupied-in-d1');
 f.d.prepare('INSERT INTO native_registration_reserved(username) VALUES(?)').run('Old-Not-Linked');
 f.d.exec(schema('native-registration-used-names.sql'));
 const oldGrant=f.grant('old-not-linked');
 assert.equal(await f.tryName('old-not-linked',oldGrant),false,'legacy reservations compare case-insensitively');
 const currentGrant=f.grant('occupied-in-d1');assert.equal(await f.tryName('occupied-in-d1',currentGrant),false);
 f.d.prepare('DELETE FROM notebook_credentials WHERE username=?').run('occupied-in-d1');
 assert.equal(await f.tryName('occupied-in-d1',currentGrant),false,'migration retained the old name');
 const fresh=f.grant('fresh-name');
 assert.equal(await f.tryName('fresh-name',fresh),false,'no registration before inventory sign-off');
 f.d.exec('INSERT INTO native_registration_control VALUES(1,1)');
 assert.equal(await f.tryName('old-not-linked',oldGrant),false);
 assert.equal(await f.tryName('occupied-in-d1',currentGrant),false);
 assert.equal(await f.tryName('fresh-name',fresh),true);
 assert.equal(f.d.prepare('SELECT COUNT(*) AS n FROM native_registration_reserved WHERE username=?').get('fresh-name').n,1);
 f.d.prepare('DELETE FROM notebook_credentials WHERE username=?').run('fresh-name');
 f.d.prepare('DELETE FROM native_registration_grants WHERE username=?').run('fresh-name');
 assert.equal(await f.tryName('fresh-name',f.grant('fresh-name')),false,'fresh grant cannot reuse an occupied historical name');
 f.addHistorical('renamed-old');
 f.d.prepare('UPDATE notebook_credentials SET username=? WHERE username=?').run('renamed-new','renamed-old');
 assert.equal(f.d.prepare("SELECT COUNT(*) AS n FROM native_registration_reserved WHERE username LIKE 'renamed-%'").get().n,2);
});
test('registration stays closed if permanent reservation migration has not been applied',async t=>{
 const f=fixture();t.after(()=>f.d.close());
 f.d.exec('INSERT INTO native_registration_control VALUES(1,1)');
 assert.equal(await f.tryName('unused-name',f.grant('unused-name')),false);
});

test('unproven legacy names cannot be deleted, renamed or made releasable by a normal data write',async t=>{
 const f=fixture();t.after(()=>f.d.close());
 f.d.exec(schema('native-registration-used-names.sql'));
 f.d.prepare('INSERT INTO native_registration_reserved(username) VALUES(?)').run('known-older');
 for(const operation of [
  ()=>f.d.prepare('DELETE FROM native_registration_reserved WHERE username=?').run('known-older'),
  ()=>f.d.prepare('UPDATE native_registration_reserved SET username=? WHERE username=?').run('new-name','known-older'),
  ()=>f.d.prepare('UPDATE native_registration_reserved SET release_owner=? WHERE username=?').run(hex(),'known-older')
 ])assert.throws(operation,/legacy username hold/);
 assert.deepEqual({...f.d.prepare('SELECT username,release_owner FROM native_registration_reserved').get()},{username:'known-older',release_owner:null});
 f.d.exec('INSERT INTO native_registration_control VALUES(1,1)');
 assert.equal(await f.tryName('known-older',f.grant('known-older')),false);
});
test('an incomplete hold installation keeps invitation registration closed',async t=>{
 const f=fixture();t.after(()=>f.d.close());
 f.d.exec(schema('native-registration-used-names.sql'));
 f.d.exec('INSERT INTO native_registration_control VALUES(1,1)');
 f.d.exec('DROP TRIGGER native_hold_legacy_username_update');
 assert.equal(await f.tryName('still-closed',f.grant('still-closed')),false);
 assert.equal(f.d.prepare('SELECT COUNT(*) AS n FROM notebook_credentials').get().n,0);
});
test('a newly held historic username wins over a registration already preparing the password',async t=>{
 const f=fixture();t.after(()=>f.d.close());
 f.d.exec(schema('native-registration-used-names.sql'));
 f.d.exec('INSERT INTO native_registration_control VALUES(1,1)');
 const invite=f.grant('newly-discovered');
 let reached=false;
 const ok=await f.tryName('newly-discovered',invite,async()=>{
   reached=true;
   f.d.prepare('INSERT INTO native_registration_reserved(username) VALUES(?)').run('newly-discovered');
   return Buffer.alloc(32,7);
 });
 assert.equal(reached,true);
 assert.equal(ok,false);
 assert.equal(f.d.prepare('SELECT COUNT(*) AS n FROM notebook_credentials').get().n,0);
});

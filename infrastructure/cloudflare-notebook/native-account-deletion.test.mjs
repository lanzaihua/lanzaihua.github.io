import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {registerNative} from './native-credentials.mjs';
import {queueNativeAccountDeletion,purgeQueuedNativeAccount} from './native-account-deletion.mjs';
const src=f=>readFileSync(new URL(f,import.meta.url),'utf8');
function wrap(sqlite,onBatch){
 const view={prepare(sql){let params=[];return {bind(...v){params=v;return this;},first(){return sqlite.prepare(sql).get(...params);},run(){return {meta:{changes:Number(sqlite.prepare(sql).run(...params).changes)}};}};},
 batch(items){onBatch?.();sqlite.exec('BEGIN');try{const rs=items.map(x=>x.run());sqlite.exec('COMMIT');return rs;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};
 return {withSession:()=>view};
}
test('confirmed current password revokes sessions; retryable scoped D1 purge preserves other account and username history',async t=>{
 const au=new DatabaseSync(':memory:'), ap=new DatabaseSync(':memory:');
 t.after(()=>{au.close();ap.close();});
 au.exec('PRAGMA foreign_keys=ON');ap.exec('PRAGMA foreign_keys=ON');
 for(const f of ['native-credentials.sql','native-registration.sql','native-registration-used-names.sql','native-account-deletion.sql'])au.exec(src(f));
 for(const f of ['recovered-gateway/schema.sql','recovered-gateway/restore-migration.sql','recovered-gateway/d1-release-snapshots.sql','native-session-lineage.sql','recovered-gateway/account-deletion.sql'])ap.exec(src(f));
 const a='a'.repeat(64),b='b'.repeat(64),token='z'.repeat(43),hex=(x)=>createHash('sha256').update(x).digest('hex');
 const origin='https://test-delete.invalid', correct='synthetic-passphrase-1', key=id=>'notebooks/'+id+'/00000000-0000-0000-0000-000000000000.json';
 for(const [id,u] of [[a,'owner-qa'],[b,'other-qa']]){
  au.prepare('INSERT INTO notebook_credentials VALUES(?,?,?,?,?,?,?,?)').run(id,u,'c'.repeat(64),hex(correct),id===a?'native:'+id:id,id,'fixture',1);
  ap.prepare('INSERT INTO notebook_release_snapshot_objects VALUES(?,?,?,?)').run(key(id),3,1,'c'.repeat(64));
  ap.prepare('INSERT INTO notebook_release_snapshot_parts VALUES(?,?,?)').run(key(id),0,'YWJj');
  ap.prepare('INSERT INTO notebook_accounts VALUES(?,?,?,?,?,?,?)').run(id,1,'write',key(id),String(Date.now()),null,null);
  ap.prepare('INSERT INTO oidc_admissions VALUES(?,?,?,?)').run(id,id,u,'owner');
  ap.prepare('INSERT INTO notebook_write_receipts VALUES(?,?,?,?,?)').run(id,'write','digest',1,'test-time');
 }
 au.prepare('INSERT INTO notebook_sessions VALUES(?,?,?)').run(hex(token),a,Math.floor(Date.now()/1000)+120);
 au.prepare('INSERT INTO native_registration_grants VALUES(?,?,?,?)').run(a,'owner-qa',a,Math.floor(Date.now()/1000)+120);
 const conf={enabled:true,audience:origin,keyId:'fixture',accountDeletionEnabled:true,derivePassword:async p=>Buffer.from(hex(p),'hex')};
 const post=new Request(origin+'/notebook-account/delete',{method:'POST',headers:{Origin:origin,Cookie:'__Host-notebook-continuity='+token}});
 let fail=true,appDb=wrap(ap,()=>{if(fail)throw Error('fixture outage');}),authDb=wrap(au);
 const fields={decision:'permanently-delete',currentPassword:correct,expectedUsername:'owner-qa'};
 const queue=(f=fields)=>queueNativeAccountDeletion({request:post,config:conf,authDb,fields:f,rateLimit:async()=>true});
 assert.equal(await queue({...fields,decision:'cancel'}),false);
 assert.equal(await queue({...fields,currentPassword:'synthetic-wrong-password'}),false);
 assert.equal(await queue({...fields,expectedUsername:'other-qa'}),false);
 assert.equal(await queue(),a);
 assert.equal(au.prepare('SELECT count(*) n FROM notebook_sessions WHERE account_key=?').get(a).n,0);
 await assert.rejects(purgeQueuedNativeAccount({appDb,authDb,accountKey:a}),/fixture outage/);
 assert.equal(au.prepare('SELECT count(*) n FROM native_account_deletion_jobs WHERE account_key=?').get(a).n,1);
 assert.equal(au.prepare('SELECT count(*) n FROM native_registration_reserved WHERE username=?').get('owner-qa').n,1);
 assert.equal(au.prepare('SELECT count(*) n FROM native_registration_grants WHERE username=?').get('owner-qa').n,1);
 fail=false;assert.equal(await purgeQueuedNativeAccount({appDb,authDb,accountKey:b}),false);
 assert.deepEqual(await purgeQueuedNativeAccount({appDb,authDb,accountKey:a}),{removed:true,usernameReleased:true});
 assert.equal(await purgeQueuedNativeAccount({appDb,authDb,accountKey:a}),false);
 assert.deepEqual(ap.prepare('SELECT account_key FROM notebook_accounts').all().map(x=>x.account_key),[b]);
 assert.deepEqual(ap.prepare('SELECT object_key FROM notebook_release_snapshot_parts').all().map(x=>x.object_key),[key(b)]);
 assert.throws(()=>ap.prepare('INSERT INTO notebook_release_snapshot_objects VALUES(?,?,?,?)').run(key(a),3,1,'c'.repeat(64)),/unavailable/);
 assert.equal(au.prepare('SELECT count(*) n FROM notebook_credentials').get().n,1);
 assert.equal(au.prepare('SELECT count(*) n FROM native_registration_reserved WHERE username=?').get('owner-qa').n,0);
 assert.equal(au.prepare('SELECT count(*) n FROM native_registration_grants WHERE username=?').get('owner-qa').n,0);
 au.exec('INSERT INTO native_registration_control VALUES(1,1)');
 const grant='G'.repeat(43);
 au.prepare('INSERT INTO native_registration_grants VALUES(?,?,?,?)').run(hex(grant),'owner-qa','d'.repeat(64),Math.floor(Date.now()/1000)+60);
 const registered=await registerNative({request:new Request(origin+'/notebook-account/register',{method:'POST',headers:{Origin:origin}}),
   fields:{username:'owner-qa',grant,password:'Fixture9',confirmPassword:'Fixture9',consent:'yes'},config:conf,db:authDb,rateLimit:async()=>true});
 assert.equal(registered,true);
 const newOwner=au.prepare("SELECT account_key FROM notebook_credentials WHERE username='owner-qa'").get().account_key;
 assert.notEqual(newOwner,a);
 assert.equal(ap.prepare('SELECT count(*) n FROM notebook_accounts WHERE account_key=?').get(newOwner).n,0);
 au.prepare('INSERT INTO native_account_deletion_jobs VALUES(?,?)').run(b,Math.floor(Date.now()/1000));
 assert.deepEqual(await purgeQueuedNativeAccount({appDb,authDb,accountKey:b}),{removed:true,usernameReleased:false});
 assert.equal(au.prepare("SELECT count(*) n FROM native_registration_reserved WHERE username='other-qa'").get().n,1);
});

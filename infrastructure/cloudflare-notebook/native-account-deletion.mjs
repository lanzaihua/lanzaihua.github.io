// Deletion core for separately scoped D1-only test/release configurations.
// Routes, user confirmation UI, and a recovery scheduler are separate gates.
import {timingSafeEqual} from 'node:crypto';
import {deriveNotebookPassword} from './password-compute.mjs';
import {getHostedSession,samePost} from './native-credentials.mjs';
const hex=/^[a-f0-9]{64}$/;
const sec=()=>Math.floor(Date.now()/1000);
// The job drain stays enabled during rollback while the interactive app is closed.
export function canRecoverNativeAccountDeletion(env){
 return env.NOTEBOOK_RELEASE_DELETION_RECOVERY_ENABLED==='1'&&env.NOTEBOOK_RELEASE_D1_SNAPSHOTS==='1'&&
   env.NOTEBOOK_RELEASE_SESSION_LINEAGE==='1'&&env.NOTEBOOK_FRONTEND==='https://lanzaihua.github.io'&&
   env.NOTEBOOK_PILOT_MODE!=='1'&&env.NOTEBOOK_PILOT_D1_SNAPSHOTS!=='1'&&env.NOTEBOOK_MAIN_ACCEPTANCE!=='1'&&
   !env.NOTEBOOKS&&!env.NOTEBOOK_VAULT_DB&&!env.API_VAULT_DB&&env.NOTEBOOK_ATTACHMENTS_ENABLED!=='1'&&
   env.DB&&env.NATIVE_AUTH_DB&&env.DB!==env.NATIVE_AUTH_DB;
}
export async function recoverQueuedNativeAccountDeletions(env){
 if(!canRecoverNativeAccountDeletion(env))return;
 const app=env.DB.withSession('first-primary'),auth=env.NATIVE_AUTH_DB.withSession('first-primary');
 const jobs=await auth.prepare('SELECT account_key FROM native_account_deletion_jobs ORDER BY requested_at LIMIT 8').all();
 for(const job of jobs.results??[]){
  try{await purgeQueuedNativeAccount({appDb:env.DB,authDb:env.NATIVE_AUTH_DB,accountKey:job.account_key});}
  catch{/* Keep the durable job for the next scheduled retry. */}
 }
 await app.prepare('DELETE FROM notebook_deleted_account_fences WHERE expires_at<=?').bind(sec()).run();
}

// Shared-account holders must reauthenticate with that single account's latest
// password and explicitly confirm. Never select a target from an account ID field.
export async function queueNativeAccountDeletion({request,config,authDb,fields,rateLimit}){
 if(config?.accountDeletionEnabled!==true||!samePost(request,config.audience)||!authDb||
    fields?.decision!=='permanently-delete'||typeof fields.currentPassword!=='string'||
    [...fields.currentPassword].length<12||fields.currentPassword.length>256||typeof rateLimit!=='function')return false;
 const s=await getHostedSession({request,config,db:authDb});
 if(!s||!hex.test(s.account_id)||s.username!==fields.expectedUsername||!await rateLimit('delete:'+s.account_id))return false;
 const d=authDb.withSession('first-primary');
 const row=await d.prepare('SELECT password_salt,password_hash FROM notebook_credentials WHERE account_key=?').bind(s.account_id).first();
 if(!hex.test(row?.password_hash)||!hex.test(row?.password_salt))return false;
 const expected=Uint8Array.from(row.password_hash.match(/../g),x=>parseInt(x,16));
 const actual=await (config.derivePassword||deriveNotebookPassword)(fields.currentPassword,row.password_salt);
 if(actual.byteLength!==expected.length||!timingSafeEqual(actual,expected))return false;
 const [queued]=await d.batch([
  d.prepare(`INSERT INTO native_account_deletion_jobs SELECT account_key,? FROM notebook_credentials
   WHERE account_key=? AND username=? AND password_hash=? AND password_salt=? AND EXISTS
     (SELECT 1 FROM notebook_sessions WHERE token_hash=? AND account_key=? AND expires_at>?)
   ON CONFLICT DO NOTHING`).bind(sec(),s.account_id,s.username,row.password_hash,row.password_salt,s.native_hash,s.account_id,sec()),
  d.prepare('DELETE FROM notebook_sessions WHERE account_key=? AND EXISTS(SELECT 1 FROM native_account_deletion_jobs WHERE account_key=?)').bind(s.account_id,s.account_id)
 ]);
 return queued.meta.changes===1?s.account_id:false;
}
// Internal runner only; safe to retry after either database transaction fails.
// A job is authority; the applicant cannot directly invoke this by account ID.
export async function purgeQueuedNativeAccount({appDb,authDb,accountKey}){
 if(!appDb||!authDb||!hex.test(accountKey||''))return false;
 const auth=authDb.withSession('first-primary'), app=appDb.withSession('first-primary');
 if(!await auth.prepare('SELECT 1 FROM native_account_deletion_jobs WHERE account_key=?').bind(accountKey).first())return false;
 const prefix='notebooks/'+accountKey+'/', upper=prefix.slice(0,-1)+'0';
 await app.batch([
  app.prepare('INSERT INTO notebook_deleted_account_fences VALUES(?,?) ON CONFLICT(account_key) DO UPDATE SET expires_at=max(expires_at,excluded.expires_at)').bind(accountKey,sec()+86400),
  app.prepare("DELETE FROM native_session_lineage WHERE (kind='ticket' AND token_hash IN (SELECT ticket_hash FROM oidc_tickets WHERE account=?)) OR (kind='session' AND token_hash IN (SELECT token_hash FROM oidc_sessions WHERE account=?))").bind(accountKey,accountKey),
  ...['oidc_tickets','oidc_sessions','oidc_admissions'].map(x=>app.prepare('DELETE FROM '+x+' WHERE account=?').bind(accountKey)),
  ...['notebook_accounts','notebook_write_receipts'].map(x=>app.prepare('DELETE FROM '+x+' WHERE account_key=?').bind(accountKey)),
  ...['notebook_release_snapshot_parts','notebook_release_snapshot_objects'].map(x=>app.prepare('DELETE FROM '+x+' WHERE object_key>=? AND object_key<?').bind(prefix,upper))
 ]);
 const remaining=await app.prepare(`SELECT 1 AS remaining WHERE
   EXISTS(SELECT 1 FROM notebook_accounts WHERE account_key=?) OR
   EXISTS(SELECT 1 FROM notebook_write_receipts WHERE account_key=?) OR
   EXISTS(SELECT 1 FROM oidc_admissions WHERE account=?) OR
   EXISTS(SELECT 1 FROM oidc_tickets WHERE account=?) OR
   EXISTS(SELECT 1 FROM oidc_sessions WHERE account=?) OR
   EXISTS(SELECT 1 FROM notebook_release_snapshot_parts WHERE object_key>=? AND object_key<?) OR
   EXISTS(SELECT 1 FROM notebook_release_snapshot_objects WHERE object_key>=? AND object_key<?)
 `).bind(accountKey,accountKey,accountKey,accountKey,accountKey,prefix,upper,prefix,upper).first();
 if(remaining)throw Error('cloud_account_cleanup_not_verified');

 const results=await auth.batch([
  auth.prepare('INSERT OR IGNORE INTO native_registration_reserved(username) SELECT username FROM notebook_credentials WHERE account_key=?').bind(accountKey),
  auth.prepare('DELETE FROM notebook_sessions WHERE account_key=?').bind(accountKey),
  auth.prepare(`DELETE FROM native_registration_grants WHERE token_hash IN (
   SELECT consent_jti FROM notebook_credentials WHERE account_key=? AND source_subject LIKE 'native:%')
  `).bind(accountKey),
  auth.prepare('DELETE FROM notebook_credentials WHERE account_key=?').bind(accountKey),
  // Release only a reservation explicitly assigned to this D1-only account.
  // Imported historical reservations remain held until their legacy data is proved gone.
  auth.prepare(`DELETE FROM native_registration_reserved WHERE release_owner=?
   AND EXISTS(SELECT 1 FROM native_account_deletion_jobs WHERE account_key=?)
   AND NOT EXISTS(SELECT 1 FROM notebook_credentials WHERE account_key=?)
   AND NOT EXISTS(SELECT 1 FROM notebook_sessions WHERE account_key=?)
   AND NOT EXISTS(SELECT 1 FROM notebook_credentials c WHERE c.username=native_registration_reserved.username)
   RETURNING username`).bind(accountKey,accountKey,accountKey,accountKey),
  auth.prepare('DELETE FROM native_account_deletion_jobs WHERE account_key=?').bind(accountKey)
 ]);
 return {removed:true,usernameReleased:(results[4]?.results?.length??results[4]?.meta?.changes??0)===1};
}

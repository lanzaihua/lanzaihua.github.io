import {createHmac,randomBytes} from 'node:crypto';
import {Buffer} from 'node:buffer';
import {authMutationWindowPredicate,buildAuthMutationWindowBindings} from './isolated-mutation-window.mjs';

const name=/^[A-Za-z0-9][A-Za-z0-9_.-]{2,31}$/;
const version='scrypt-v1-32768-8-3';
export const publicRegistrationLedgerSchema=`
CREATE TABLE IF NOT EXISTS native_public_signup_uses(
 proof_digest TEXT PRIMARY KEY NOT NULL CHECK(length(proof_digest)=64),
 claim_id TEXT UNIQUE NOT NULL CHECK(length(claim_id)=64),
 expire_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS native_public_signup_expiry ON native_public_signup_uses(expire_at);`;
const policySql=`EXISTS (SELECT 1 FROM native_registration_control WHERE id=1 AND reservation_inventory_complete=1)
 AND (SELECT COUNT(*) FROM sqlite_schema WHERE type='trigger' AND name IN (
 'native_reserve_used_username_insert','native_reserve_used_username_update',
 'native_hold_legacy_username_delete','native_hold_legacy_username_update'))=4`;
const hex=()=>randomBytes(32).toString('hex');
const digest=(key,label,value)=>createHmac('sha256',key).update(JSON.stringify([label,value])).digest('hex');

// Internal handler, after exact-origin and form CSRF validation. Never mount by default.
// The caller supplies tested password policy, private compute, the official verifier and per-edge/global/name throttles.
async function commitRegistration({enabled,db,token,nonce,username,password,confirmation,consent,
 digestKey,verifyChallenge,derivePassword,meetsPasswordPolicy,rateLimit}={},windowBindings=null){
 const windowSql=windowBindings?' AND '+authMutationWindowPredicate:'';
 const windowParams=windowBindings??[];
 if(enabled!==true||!db||typeof db.withSession!=='function'||typeof username!=='string'||!name.test(username)
    ||typeof token!=='string'||token.length<1||token.length>2048||/[^\x21-\x7e]/.test(token)
    ||typeof nonce!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(nonce)||typeof digestKey!=='string'||!/^[-A-Za-z0-9_]{43}$/.test(digestKey)
    ||typeof meetsPasswordPolicy!=='function'||typeof derivePassword!=='function'||typeof verifyChallenge!=='function'||typeof rateLimit!=='function'
    ||consent!=='yes'||password!==confirmation||!meetsPasswordPolicy(password))return false;
 const normalized=username.toLowerCase();
 const memberHash=digest(digestKey,'signup-name-limit/v1',normalized);
 try{
  if(await rateLimit('public-signup:edge')!==true||await rateLimit('public-signup:global')!==true||
     await rateLimit('public-signup:name:'+memberHash)!==true)return false;
  const s=db.withSession('first-primary');
  if(!await s.prepare('SELECT 1 AS ready WHERE '+policySql+windowSql).bind(...windowParams).first())return false;
  if(await verifyChallenge({token,formNonce:nonce})!==true)return false;
  const proof=digest(digestKey,'signup-proof/v1',token);
  const claim=hex(),acct=hex(),src='native:'+hex(),salt=hex();
  const verifier=Buffer.from(await derivePassword(password,salt));
  if(verifier.length!==32)return false;
  const [claimResult,result]=await s.batch([
   s.prepare(`INSERT INTO native_public_signup_uses (proof_digest,claim_id,expire_at)
     SELECT ?,?,unixepoch()+360 WHERE ${policySql}${windowSql}
     ON CONFLICT DO NOTHING RETURNING 1 AS inserted`).bind(proof,claim,...windowParams),
   s.prepare(`INSERT INTO notebook_credentials (username,account_key,source_subject,consent_jti,credential_version,password_salt,password_hash,enrolled_at)
     SELECT ?,?,?,?,?,?,?,unixepoch() FROM native_public_signup_uses u
     WHERE u.proof_digest=? AND u.claim_id=? AND u.expire_at>unixepoch() AND ${policySql}${windowSql}
     AND NOT EXISTS (SELECT 1 FROM native_registration_reserved WHERE username=?)
     AND NOT EXISTS (SELECT 1 FROM notebook_credentials WHERE username=?)
     ON CONFLICT DO NOTHING RETURNING 1 AS inserted`).bind(normalized,acct,src,proof,version,salt,verifier.toString('hex'),proof,claim,...windowParams,normalized,normalized)
  ]);
  const directWrite=x=>x?.success!==false&&Array.isArray(x?.results)&&x.results.length===1&&x.results[0]?.inserted===1;
  return directWrite(claimResult)&&directWrite(result);
 }catch{return false;}
}


// Prototype used by previous local tests; not a hosted production entry.
export const commitPublicRegistration=options=>commitRegistration(options);
export async function commitWindowedPublicRegistration(options,trustedRuntimeWindow){
 const values=buildAuthMutationWindowBindings(trustedRuntimeWindow);
 return values?commitRegistration(options,values):false;
}

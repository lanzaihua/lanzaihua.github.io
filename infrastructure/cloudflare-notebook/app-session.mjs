import {createHash, randomBytes} from 'node:crypto';
import {getHostedSession,activeNativeHash,browserChallenge,isOpaque,exactOrigin,isVerifiedLegacyEnrollment} from './native-credentials.mjs';
const random=()=>randomBytes(32).toString('base64url');
const hash=x=>createHash('sha256').update(x).digest('base64url');
const identity=id=>hash(JSON.stringify(['notebook-password-v1',id]));
const now=()=>Math.floor(Date.now()/1000);
const requestOrigin=(r,to,from)=>new URL(r.url).origin===to&&r.headers.get('Origin')===from;
const post=(r,to,from)=>r.method==='POST'&&requestOrigin(r,to,from);
export function createPasswordAppBridge({enabled,frontend,backend,loginPath,registrationEnabled,rotationEnabled,legacyAdmissionEnabled,returnPath='/',appDb,credentialDb,loginConfig,rateLimit}){
 if(enabled!==true||!exactOrigin(frontend)||!exactOrigin(backend)||frontend===backend||loginConfig?.audience!==backend||
  loginConfig.enabled!==true||!['/','/test/'].includes(returnPath)||loginPath!=='/notebook-account/login'||!appDb||!credentialDb||typeof rateLimit!=='function')return null;
 return {
  async start(request,{challenge,mode}){
   if(!post(request,backend,frontend)||!isOpaque(challenge)||mode!==undefined&&(mode!=='register'||registrationEnabled!==true)||!await rateLimit('password-app-start',request))return null;
   const flow=random();
   await appDb.withSession('first-primary').prepare('INSERT INTO app_password_flows VALUES (?,?,?)').bind(hash(flow),challenge,now()+300).run();
   const u=new URL(mode==='register'?'/notebook-account/register':loginPath,backend);u.searchParams.set('cloud_flow',flow);
   return {authorizationUrl:u.href};
  },
  async completeHosted(request,{flow}){
   if(!post(request,backend,backend)||!isOpaque(flow)||!await rateLimit('password-app-handoff',request))return null;
   const native=await getHostedSession({request,config:loginConfig,db:credentialDb});
   if(typeof native?.account_id!=='string'||!/^[a-f0-9]{64}$/.test(native.account_id))return null;
   const id=identity(native.account_id), db=appDb.withSession('first-primary');
   const admission=()=>db.prepare('SELECT role FROM oidc_admissions WHERE identity=? AND account=?').bind(id,native.account_id).first();
   let admitted=await admission();
   // Only a verified credential on the live flow can receive admission.
   // Never promote existing roles or treat an unmarked legacy row as proof.
   const verifiedNew=registrationEnabled===true&&/^native:[a-f0-9]{64}$/.test(native.source_subject||'');
   const verifiedLegacy=legacyAdmissionEnabled===true&&isVerifiedLegacyEnrollment(loginConfig,native);
   if(!admitted&&(verifiedNew||verifiedLegacy)&&/^[a-z0-9][a-z0-9_.-]{2,31}$/.test(native.username||'')){
    await db.prepare(`INSERT INTO oidc_admissions(identity,account,display_label,role)
      SELECT ?,?,?,'owner' WHERE EXISTS(SELECT 1 FROM app_password_flows WHERE state_hash=? AND expires>?)
      ON CONFLICT DO NOTHING`).bind(id,native.account_id,native.username,hash(flow),now()).run();
    admitted=await admission();
   }
   if(admitted?.role!=='owner')return null;
   const tx=await db.prepare('DELETE FROM app_password_flows WHERE state_hash=? AND expires>? RETURNING browser_challenge').bind(hash(flow),now()).first();
   if(!tx)return null;
   const ticket=random();
   const expires=now()+60;
   const ticketRow=db.prepare('INSERT INTO oidc_tickets VALUES (?,?,?,?,?)').bind(hash(ticket),id,native.account_id,tx.browser_challenge,expires);
   if(rotationEnabled===true)await db.batch([ticketRow,db.prepare("INSERT INTO native_session_lineage VALUES('ticket',?,?,?)").bind(hash(ticket),native.native_hash,expires)]);
   else await ticketRow.run();
   const u=new URL(returnPath,frontend);u.hash=new URLSearchParams({cloud_ticket:ticket});return {location:u.href};
  }
 };
}
export async function exchangeAppTicket({request,frontend,backend,db,ticket,verifier,credentialDb}){
 if(!exactOrigin(frontend)||!exactOrigin(backend)||!post(request,backend,frontend)||!isOpaque(ticket)||!isOpaque(verifier))return null;
 const p=db.withSession('first-primary');
 const got=await p.prepare(`DELETE FROM oidc_tickets WHERE ticket_hash=? AND browser_challenge=? AND expires>?
  AND EXISTS (SELECT 1 FROM oidc_admissions a WHERE a.identity=oidc_tickets.identity AND a.account=oidc_tickets.account)
  RETURNING identity,account`).bind(hash(ticket),browserChallenge(verifier),now()).first();
 if(!got)return null;
 const token=random(),expires=now()+600;
 const statement=p.prepare('INSERT INTO oidc_sessions VALUES (?,?,?,?)').bind(hash(token),got.identity,got.account,expires);
 if(credentialDb){
   const native=await p.prepare("DELETE FROM native_session_lineage WHERE kind='ticket' AND token_hash=? AND expires>? RETURNING native_hash").bind(hash(ticket),now()).first('native_hash');
   if(!await activeNativeHash(credentialDb,native,got.account))return null;
   await p.batch([statement,p.prepare("INSERT INTO native_session_lineage VALUES('session',?,?,?)").bind(hash(token),native,expires)]);
 }else await statement.run();
 return {token,expiresIn:600};
}
export async function resolveAppPrincipal({request,frontend,backend,db,credentialDb}){
 if(!exactOrigin(frontend)||!exactOrigin(backend)||!requestOrigin(request,backend,frontend))return null;
 const parsed=/^Bearer ([A-Za-z0-9_-]{43})$/.exec(request.headers.get('Authorization')||'');
 if(!parsed)return null;
 const d=db.withSession('first-primary');
 const result=await d.prepare(`SELECT a.account,a.identity,a.display_label,a.role
  FROM oidc_sessions s JOIN oidc_admissions a ON a.identity=s.identity AND a.account=s.account
  WHERE s.token_hash=? AND s.expires>?`).bind(hash(parsed[1]),now()).first();
 if(result&&credentialDb){
   const native=await d.prepare("SELECT native_hash FROM native_session_lineage WHERE kind='session' AND token_hash=? AND expires>?").bind(hash(parsed[1]),now()).first('native_hash');
   if(!await activeNativeHash(credentialDb,native,result.account))return null;
 }
 return result;
}

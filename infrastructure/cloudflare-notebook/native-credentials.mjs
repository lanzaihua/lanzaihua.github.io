import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
import {Buffer} from 'node:buffer';
import {deriveNotebookPassword} from './password-compute.mjs';
import {jwtVerify} from 'jose';
const derive=(config,password,salt)=>(config.derivePassword||deriveNotebookPassword)(password,salt);
const version='scrypt-v1-32768-8-3', cookie='__Host-notebook-continuity';
const name=/^[a-z0-9][a-z0-9_.-]{2,31}$/, opaque=/^[A-Za-z0-9_-]{43}$/, hex=/^[a-f0-9]{64}$/;
const nowSec=()=>Math.floor(Date.now()/1000);
const sha=s=>createHash('sha256').update(s).digest('hex');
const legacyPrefix=c=>'legacy-v1:'+sha(JSON.stringify([c.issuer,c.keyId]))+':';
export function isVerifiedLegacyEnrollment(config,row){
 const prefix=legacyPrefix(config), marker=row?.consent_jti;
 return exactOrigin(config.issuer)&&hex.test(row?.source_subject||'')&&typeof marker==='string'&&marker.startsWith(prefix)&&hex.test(marker.slice(prefix.length));
}
const rand=()=>randomBytes(32).toString('base64url');
const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const invalid={ok:false,code:'NOT_VERIFIED'};
const reply=(body,status=200,h={})=>Response.json(body,{status,headers:{...headers,...h}});
export function exactOrigin(s){try{const u=new URL(s);return u.protocol==='https:'&&u.origin===s;}catch{return false;}}
export function samePost(r,origin){return exactOrigin(origin)&&r.method==='POST'&&new URL(r.url).origin===origin&&r.headers.get('Origin')===origin;}
export function isOpaque(v){return typeof v==='string'&&opaque.test(v);}
export function browserChallenge(v){return typeof v==='string'&&/^[A-Za-z0-9._~-]{43,128}$/.test(v)?createHash('sha256').update(v).digest('base64url'):'';}
export const isPasswordInput=p=>typeof p==='string'&&p.length>0&&p.length<=256&&[...p].length<=128;
// Self-contained so the hosted forms can reuse exactly the same local calculation.
export function scoreNewPassword(p){
 if(typeof p!=='string'||!p.length)return 0;
 if(p.length>256)return 1;
 const chars=[...p];
 if(chars.length<8||chars.length>128||!/[A-Z]/.test(p)||!/[a-z]/.test(p)||!/[0-9]/.test(p))return 1;
 if(chars.length<16||new Set(chars).size<10||/(?:password|qwerty|12345|abcdef)/i.test(p))return 2;
 return 3;
}
export const meetsPasswordPolicy=p=>scoreNewPassword(p)>=2;
const goodName=n=>typeof n==='string'&&name.test(n);
export const passwordConfigOk=c=>c?.enabled===true&&exactOrigin(c.audience)&&(c.issuer==null||exactOrigin(c.issuer)&&c.issuer!==c.audience)&&typeof c.keyId==='string'&&/^[A-Za-z0-9_-]{3,40}$/.test(c.keyId);
const setCookie=(v,ttl)=>cookie+'='+v+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+ttl;
function getToken(request){
 const hits=(request.headers.get('Cookie')||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(cookie+'=')).map(x=>x.slice(cookie.length+1));
 return hits.length===1&&isOpaque(hits[0])?hits[0]:'';
}
export async function redeemContinuityProof({request,fields,config,verificationKey,db,rateLimit,now=nowSec()}){
 if(!passwordConfigOk(config)||!exactOrigin(config.issuer)||!samePost(request,config.audience)||fields?.consent!=='yes'||!verificationKey||!db||typeof rateLimit!=='function'||
  typeof fields.proof!=='string'||fields.proof.length>3072||!meetsPasswordPolicy(fields.password)||fields.password!==fields.confirmPassword)return invalid;
 const challenge=browserChallenge(fields.verifier);if(!challenge)return invalid;
 let verified;try{verified=await jwtVerify(fields.proof,verificationKey,{algorithms:['ES256'],issuer:config.issuer,audience:config.audience,
  typ:'notebook-continuity+jwt',maxTokenAge:90,currentDate:new Date(now*1000),requiredClaims:['sub','jti','iat','exp','iss','aud']});}catch{return invalid;}
 const {payload:p,protectedHeader:h}=verified;
 if(h.kid!==config.keyId||p.aud!==config.audience||p.action!=='enroll-one'||p.exp-p.iat!==90||!goodName(p.name)||
  p.challenge!==challenge||typeof p.sub!=='string'||!hex.test(p.sub)||!isOpaque(p.jti))return invalid;
 if(!await rateLimit('enroll:'+p.sub))return {ok:false,code:'WAIT'};
 const salt=randomBytes(32).toString('hex'), hash=(await derive(config,fields.password,salt)).toString('hex');
 const result=await db.withSession('first-primary').prepare(`INSERT INTO notebook_credentials
  (username,account_key,source_subject,consent_jti,credential_version,password_salt,password_hash,enrolled_at)
  VALUES(?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING RETURNING username`).bind(p.name,randomBytes(32).toString('hex'),p.sub,legacyPrefix(config)+sha(p.jti),version,salt,hash,now).first();
 return result?.username===p.name?{ok:true,username:p.name}:{ok:false,code:'NEEDS_REVIEW'};
}
export async function hostedLogin({request,fields,config,db,rateLimit,now=nowSec()}){
 if(!passwordConfigOk(config)||!samePost(request,config.audience)||!db||typeof rateLimit!=='function')return reply(invalid,403);
 if(!goodName(fields?.username)||!isPasswordInput(fields?.password))return reply(invalid,401);
 if(!await rateLimit('login:'+sha(fields.username)))return reply({ok:false,code:'WAIT'},429);
 const d=db.withSession('first-primary');
 const row=await d.prepare('SELECT account_key,credential_version,password_salt,password_hash FROM notebook_credentials WHERE username=?').bind(fields.username).first();
 const derived=await derive(config,fields.password,row?.password_salt??'0'.repeat(64));
 const expected=Buffer.from(row?.password_hash??'0'.repeat(64),'hex');
 if(expected.length!==derived.length||!timingSafeEqual(derived,expected)||row?.credential_version!==version)return reply(invalid,401);
 const tok=rand();
 const committed=await d.prepare(`INSERT INTO notebook_sessions (token_hash,account_key,expires_at)
  SELECT ?,account_key,? FROM notebook_credentials WHERE username=? AND account_key=? AND password_hash=? AND password_salt=?`)
  .bind(sha(tok),now+600,fields.username,row.account_key,row.password_hash,row.password_salt).run();
 if(committed.meta.changes!==1)return reply(invalid,401);
 return reply({ok:true},200,{'Set-Cookie':setCookie(tok,600)});
}
export async function getHostedSession({request,config,db,now=nowSec()}){
 if(!passwordConfigOk(config)||new URL(request.url).origin!==config.audience||!db)return null;
 const token=getToken(request);if(!token)return null;
 return db.withSession('first-primary').prepare(`SELECT s.account_key AS account_id,s.token_hash AS native_hash,c.username,c.source_subject,c.consent_jti
  FROM notebook_sessions s JOIN notebook_credentials c USING(account_key)
  WHERE s.token_hash=? AND s.expires_at>?`)
  .bind(sha(token),now).first();
}
export async function hostedLogout({request,config,db}){
 if(!passwordConfigOk(config)||!samePost(request,config.audience)||!db)return reply(invalid,403);
 const token=getToken(request);if(token)await db.withSession('first-primary').prepare('DELETE FROM notebook_sessions WHERE token_hash=?').bind(sha(token)).run();
 return reply({ok:true},200,{'Set-Cookie':setCookie('',0)});
}

// Account rotation is atomic with revocation in the credentials database.
export async function rotateHostedPassword({request,fields,config,db,rateLimit,now=nowSec()}){
 if(!passwordConfigOk(config)||!samePost(request,config.audience)||!db||typeof rateLimit!=='function')return reply(invalid,403);
 if(!isPasswordInput(fields?.currentPassword)||!meetsPasswordPolicy(fields?.password)||fields.password!==fields.confirmPassword||fields.password===fields.currentPassword)return reply(invalid,400);
 const session=await getHostedSession({request,config,db,now});
 if(!session||config.requireRotationAccount===true&&fields.expectedUsername!==session.username||!await rateLimit('rotate:'+session.account_id))return reply(invalid,403);
 const d=db.withSession('first-primary');
 const row=await d.prepare('SELECT password_salt,password_hash,credential_version FROM notebook_credentials WHERE account_key=?').bind(session.account_id).first();
 if(!row||row.credential_version!==version)return reply(invalid,403);
 const computed=await derive(config,fields.currentPassword,row.password_salt),old=Buffer.from(row.password_hash,'hex');
 if(old.length!==computed.length||!timingSafeEqual(old,computed))return reply(invalid,403);
 const salt=randomBytes(32).toString('hex'),next=(await derive(config,fields.password,salt)).toString('hex');
 const [changed]=await d.batch([
  d.prepare(`UPDATE notebook_credentials SET password_salt=?,password_hash=?
    WHERE account_key=? AND password_salt=? AND password_hash=? AND EXISTS (
      SELECT 1 FROM notebook_sessions WHERE token_hash=? AND account_key=? AND expires_at>?
    )`).bind(salt,next,session.account_id,row.password_salt,row.password_hash,session.native_hash,session.account_id,nowSec()),
  d.prepare(`DELETE FROM notebook_sessions WHERE account_key=? AND EXISTS (
    SELECT 1 FROM notebook_credentials WHERE account_key=? AND password_salt=? AND password_hash=?
  )`).bind(session.account_id,session.account_id,salt,next)
 ]);
 return changed.meta.changes===1?reply({ok:true},200,{'Set-Cookie':setCookie('',0)}):reply(invalid,403);
}

export async function activeNativeHash(db,hash,account,now=nowSec()){
 if(!db||!hex.test(hash||'')||!hex.test(account||''))return false;
 return Boolean(await db.withSession('first-primary').prepare('SELECT 1 AS active FROM notebook_sessions WHERE token_hash=? AND account_key=? AND expires_at>?')
   .bind(hash,account,now).first('active'));
}

export async function registerNative({request,fields,config,db,rateLimit,now=nowSec()}){
 if(!passwordConfigOk(config)||!samePost(request,config.audience)||!db||typeof rateLimit!=='function'||
  !goodName(fields?.username)||!meetsPasswordPolicy(fields?.password)||fields.password!==fields.confirmPassword||
  !isOpaque(fields.grant)||fields.consent!=='yes')return false;
 if(!await rateLimit('register:global')||!await rateLimit('register:'+sha(fields.username)))return false;
 const d=db.withSession('first-primary'), grant=sha(fields.grant);
 const eligible=`SELECT g.verified_subject,g.token_hash FROM native_registration_grants g
 JOIN native_registration_control c ON c.id=1 AND c.reservation_inventory_complete=1
 WHERE g.token_hash=? AND g.username=? AND g.expires_at>?
 AND (SELECT COUNT(*) FROM sqlite_schema WHERE type='trigger' AND name IN (
  'native_reserve_used_username_insert','native_reserve_used_username_update',
  'native_hold_legacy_username_delete','native_hold_legacy_username_update'))=4
 AND NOT EXISTS(SELECT 1 FROM native_registration_reserved r WHERE r.username=g.username)
 AND NOT EXISTS(SELECT 1 FROM notebook_credentials a WHERE a.username=g.username OR a.consent_jti=g.token_hash OR a.source_subject='native:'||g.verified_subject)`;
 if(!await d.prepare(eligible).bind(grant,fields.username,now).first())return false;
 const salt=randomBytes(32).toString('hex'), digest=(await derive(config,fields.password,salt)).toString('hex');
 // Recheck eligibility at mutation time. The credential's uniqueness constraints also consume
 // the grant and prevent retry from changing the existing password, even across concurrent requests.
 const result=await d.prepare(`INSERT INTO notebook_credentials
 (username,account_key,source_subject,consent_jti,credential_version,password_salt,password_hash,enrolled_at)
 SELECT ?,?,'native:'||e.verified_subject,e.token_hash,?,?,?,? FROM (${eligible}) e WHERE 1 ON CONFLICT DO NOTHING RETURNING username`)
 .bind(fields.username,randomBytes(32).toString('hex'),version,salt,digest,now,grant,fields.username,nowSec()).first();
 return result?.username===fields.username;
}

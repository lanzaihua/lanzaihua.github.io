// Mount only in the private legacy application under trusted Platform ingress.
// This source adapter is deliberately not copied by apply-to-restored-b.py.
import {createHash,createHmac,randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {Buffer} from 'node:buffer';
import {promisify} from 'node:util';
import {SignJWT} from 'jose';
import {exactOrigin,isOpaque} from './native-credentials.mjs';
import {page,browserHandoff,passwordInput,consent,readNativeForm} from './native-hosted.mjs';
const derive=promisify(scrypt),sha=x=>createHash('sha256').update(x).digest('hex');
const oldOpts={N:16384,r:8,p:5,maxmem:24*1024*1024};
const SESSION='__Host-notebook-session=',NAME=/^[a-z0-9][a-z0-9_.-]{2,31}$/,PATH='/notebook-account/connect';
const esc=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const denied=()=>page('无法继续接续','<p>请在原错题本确认本人身份后重试。</p>',403);
const notFound=()=>new Response(null,{status:404,headers:{'Cache-Control':'private, no-store'}});
export async function verifiedLegacyOwner({request,password,db,rateLimit,resolveVerifiedIdentity,now=Date.now()}){
 if(!request||typeof resolveVerifiedIdentity!=='function'||typeof rateLimit!=='function'||!db||
   typeof password!=='string'||password.length>256||[...password].length<12||[...password].length>128)return null;
 const began=Date.now(), platformId=await resolveVerifiedIdentity(request);
 const cookies=(request.headers.get('Cookie')||'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(SESSION)).map(s=>s.slice(SESSION.length));
 if(typeof platformId!=='string'||!platformId||platformId.length>128||cookies.length!==1||!isOpaque(cookies[0]))return null;
 const scoped=sha(platformId), token=sha(cookies[0]), primary=db.withSession('first-primary');
 if(!await rateLimit('legacy-reauth:'+scoped,request))return null;
 const where=`FROM notebook_account_sessions s JOIN notebook_credentials c USING (account_key)
    WHERE s.token_hash=? AND s.identity_key=? AND s.account_key=s.identity_key AND s.expires_at>?`;
 const row=await primary.prepare('SELECT c.account_key AS account,c.username,c.password_salt,c.password_hash '+where).bind(token,scoped,now).first();
 // Additional account membership does not prove its original owner.
 if(!row||!NAME.test(row.username)||!/^[a-f0-9]{32}$/.test(row.password_salt)||!/^[a-f0-9]{64}$/.test(row.password_hash))return null;
 const computed=await derive(password,row.password_salt,32,oldOpts);
 if(!timingSafeEqual(computed,Buffer.from(row.password_hash,'hex')))return null;
 const match=await primary.prepare('SELECT 1 AS ok '+where+' AND c.username=? AND c.password_salt=? AND c.password_hash=?')
 .bind(token,scoped,now+Math.max(0,Date.now()-began),row.username,row.password_salt,row.password_hash).first();
 return match?{owned:true,reauthenticated:true,account:row.account,username:row.username}:null;
}
export async function legacyProofSource(request,{config,oldDb,signingKey,subjectKey,rateLimit,resolveVerifiedIdentity}={}){
 const u=new URL(request.url);
 if(config?.enabled!==true||!exactOrigin(config.issuer)||!exactOrigin(config.audience)||config.issuer===config.audience||
   u.origin!==config.issuer||u.pathname!==PATH||!oldDb||!signingKey||!(subjectKey instanceof Uint8Array)||subjectKey.length<32||
   typeof resolveVerifiedIdentity!=='function'||typeof rateLimit!=='function'||!/^[A-Za-z0-9_-]{3,40}$/.test(config.keyId??''))return notFound();
 if(request.method==='GET'){
  const challenge=u.searchParams.get('challenge');
  if(u.searchParams.size!==1||!isOpaque(challenge))return denied();
  return page('接续原错题本账号','<p>新站：'+esc(config.audience)+'</p><p>仅验证本人原账号；不转移笔记。</p><form method="post" action="'+PATH+'"><input type="hidden" name="challenge" value="'+esc(challenge)+'">'+passwordInput('password','current-password','原账号密码')+consent+'<button>验证并继续</button></form>');
 }
 const f=await readNativeForm(request,config.issuer);
 if(!f||u.search||!isOpaque(f.challenge)||f.consent!=='yes'||!await rateLimit('legacy-proof:edge',request))return denied();
 const owner=await verifiedLegacyOwner({request,password:f.password,db:oldDb,rateLimit,resolveVerifiedIdentity});
 if(!owner)return denied();
 const sub=createHmac('sha256',subjectKey).update('notebook-continuity-v1\0').update(owner.account).digest('hex');
 const now=Math.floor(Date.now()/1000);
 const token=await new SignJWT({name:owner.username,challenge:f.challenge,action:'enroll-one'})
  .setProtectedHeader({alg:'ES256',typ:'notebook-continuity+jwt',kid:config.keyId}).setIssuer(config.issuer)
  .setAudience(config.audience).setSubject(sub).setJti(randomBytes(32).toString('base64url')).setIssuedAt(now).setExpirationTime(now+90).sign(signingKey);
 return browserHandoff(config.audience+'/notebook-account/callback#proof='+encodeURIComponent(token),
   config.audience,'/notebook-account/callback',t=>!t.search&&/^#proof=[A-Za-z0-9_.-]{1,3072}$/.test(t.hash));
}

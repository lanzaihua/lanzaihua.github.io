import {createHash} from 'node:crypto';
const provider='https://challenges.cloudflare.com/turnstile/v0/siteverify';
const action='notebook-public-registration';
const csrfShape=/^[A-Za-z0-9_-]{43}$/;

export function publicRegistrationChallengeBinding(formNonce) {
 if(typeof formNonce!=='string'||!csrfShape.test(formNonce))return '';
 return createHash('sha256').update(JSON.stringify([action,formNonce])).digest('hex');
}

export async function verifyPublicRegistrationChallenge({
 enabled, audience, secret, token, formNonce, fetchImpl=(...args)=>globalThis.fetch(...args), now=Date.now()
}={}) {
 if(enabled!==true||typeof audience!=='string'||typeof secret!=='string'||secret.length<20||secret.length>256||/\s/.test(secret)||
    typeof token!=='string'||token.length<1||token.length>2048||/[^\x21-\x7e]/.test(token)||
    typeof fetchImpl!=='function'||!Number.isFinite(now))return false;
 const binding=publicRegistrationChallengeBinding(formNonce);
 if(!binding)return false;
 try{
  const u=new URL(audience);
  if(u.protocol!=='https:'||u.origin!==audience||u.port)return false;
  const response=await fetchImpl(provider,{method:'POST',redirect:'manual',cache:'no-store',
   headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({secret,response:token}),
   signal:AbortSignal.timeout(3500)});
  if(!response.ok)return false;
  const result=await response.json();
  const timestamp=typeof result?.challenge_ts==='string'?Date.parse(result.challenge_ts):NaN;
  const age=now-timestamp;
  return result?.success===true&&result.hostname===u.hostname&&result.action===action&&result.cdata===binding&&
    Number.isFinite(age)&&age>=-15000&&age<=300000;
 }catch{return false;}
}

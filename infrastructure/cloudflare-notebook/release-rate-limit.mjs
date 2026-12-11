import {createHmac,randomBytes} from 'node:crypto';
import {Buffer} from 'node:buffer';

const authGate={name:'auth-flow',seconds:60,perKey:30,global:480};
const formGate={name:'auth-form',seconds:60,perKey:12,global:240};
const verifyGate={name:'auth-verification',seconds:600,perKey:6,global:1200};
const workspaceGate={name:'workspace',seconds:60,perKey:90,global:1200};
const registrationGate={name:'registration',seconds:600,perKey:20,global:20};
function policy(k){
 if(typeof k!=='string'||k.length>180)return null;
 // Only keys constructed by the Worker. No request value determines its policy.
 if(k==='release-registration-global')return registrationGate;
 if(/^native-app:[0-9A-Fa-f:.]{1,64}$/.test(k)||k==='native-app:unknown')return authGate;
 if(/^native-edge:password-app-(?:start|handoff):(?:[0-9A-Fa-f:.]{1,64}|unknown)$/.test(k))return authGate;
 if(/^native-edge:(?:login|start|claim|rotate|register|delete):edge:(?:[0-9A-Fa-f:.]{1,64}|unknown)$/.test(k))return formGate;
 if(/^native-account:(?:login|enroll|rotate|register|register-name|delete):[a-f0-9]{64}$/.test(k))return verifyGate;
 if(/^native-account:[a-f0-9]{64}$/.test(k))return workspaceGate;
 return null;
}
const deny=()=>({success:false});
const squeeze=`ON CONFLICT(bucket,window_start) DO UPDATE SET count=count+1,claim=excluded.claim
 WHERE count<? RETURNING count`;
export function createReleaseRateLimiter(db,secret,{clock=()=>Math.floor(Date.now()/1000)}={}){
 if(!db||typeof db.withSession!=='function'||typeof secret!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(secret))return null;
 const decoded=Buffer.from(secret,'base64url');
 if(decoded.length!==32||decoded.toString('base64url')!==secret)return null;
 const hid=value=>createHmac('sha256',decoded).update(JSON.stringify(value)).digest('hex');
 return Object.freeze({async limit({key}={}){
   const p=policy(key);if(!p)return deny();
   const now=clock();if(!Number.isSafeInteger(now)||now<0)return deny();
   const start=now-now%p.seconds,end=start+p.seconds,claim=randomBytes(16).toString('hex');
   const g=hid(['release-rate:v1','global',p.name]);
   const k=hid(['release-rate:v1','scoped',p.name,key]);
   try{
    const d=db.withSession('first-primary');
    // The nonce ties the scoped increment to this very transaction, not just
    // an earlier request in the same window. Never allocate a row after denial.
    const [global,scoped]=await d.batch([
      d.prepare(`INSERT INTO notebook_release_rate_buckets VALUES(?,?,?,1,?) ${squeeze}`)
       .bind(g,start,end,claim,p.global),
      d.prepare(`INSERT INTO notebook_release_rate_buckets SELECT ?,?,?,1,?
       WHERE EXISTS(SELECT 1 FROM notebook_release_rate_buckets WHERE bucket=? AND window_start=? AND claim=?)
       ${squeeze}`).bind(k,start,end,claim,g,start,claim,p.perKey)
    ]);
    return {success:global.results?.length===1&&scoped.results?.length===1};
   }catch{return deny();}
  },async prune(){
   const now=clock();if(!Number.isSafeInteger(now)||now<0)return;
   await db.withSession('first-primary').prepare(`DELETE FROM notebook_release_rate_buckets WHERE (bucket,window_start) IN
    (SELECT bucket,window_start FROM notebook_release_rate_buckets WHERE expires_at<=? ORDER BY expires_at LIMIT 4000)`).bind(now).run();
  }});
}

export function releaseRateLimitedEnvironment(env){
 if(env.NOTEBOOK_RELEASE_D1_SNAPSHOTS!=='1'||env.NOTEBOOK_PILOT_MODE==='1')return env;
 if(env.NOTEBOOK_FRONTEND!=='https://lanzaihua.github.io'||env.NOTEBOOK_PASSWORD_ENABLED!=='1')return null;
 const gate=createReleaseRateLimiter(env.NATIVE_AUTH_DB,env.NOTEBOOK_RELEASE_RATE_KEY);
 return gate?{...env,AUTH_LIMIT:gate}:null;
}

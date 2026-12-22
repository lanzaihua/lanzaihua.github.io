// New isolated v3 candidate. No live configuration or credentials. Never fallback to production.
const site='https://lanzaihua.github.io',edge='https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev',privateOrigin='https://four-subject-notebook-human-check.lanzaihua.workers.dev',wiring='X-Notebook-QA-Wiring';
const auth='authorization',json='content-type',both='authorization,content-type';
export const routes=Object.freeze([
 ['POST','/v1/account/signup-proof',json],['POST','/v1/account/register',json],['POST','/v1/account/login',json],
 ['POST','/v1/account/change-password',both],['POST','/v1/auth/logout',auth],['GET','/v1/notebook/meta',auth],
 ['GET','/v1/notebook/state',auth],['PUT','/v1/notebook/state',both],['PUT','/v1/notebook/import',both],
 ['GET','/v1/notebook/restore',auth],['PUT','/v1/notebook/restore',both],
 ['GET','/v1/notebook/trash',auth],['POST','/v1/notebook/trash',both],['POST','/v1/notebook/trash/restore',both],['POST','/v1/notebook/trash/purge',both],
 ['POST','/v1/notebook/share-history/check',both]
].map(Object.freeze));
const map=new Map(routes.map(([m,p,h])=>[m+' '+p,h]));
const base={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer','Vary':'Origin, Access-Control-Request-Method, Access-Control-Request-Headers'};
const cors={...base,'Access-Control-Allow-Origin':site};
const closed=()=>new Response(null,{status:404,headers:base});
const error=(status)=>Response.json({error:status===413?'snapshot_too_large':status===400?'invalid_request':'account_service_unavailable'},{status,headers:cors});
const normalize=h=>h==null?'':h.split(',').map(v=>v.trim().toLowerCase()).sort().join(',');
const mime=v=>/^application\/json(?:\s*;|$)/i.test(v??'');
async function bounded(request,max){
 const contentLength=request.headers.get('Content-Length');
 if(contentLength!==null&&(!/^\d+$/.test(contentLength)||Number(contentLength)>max))throw RangeError('limit');
 if(!request.body)throw Error('missing body');
 const reader=request.body.getReader(),chunks=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if((size+=value.length)>max){await reader.cancel().catch(()=>{});throw RangeError('limit')}chunks.push(value)}}finally{reader.releaseLock()}
 if(!size)throw Error('empty body');
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}return bytes;
}
function eligibleResponse(res,digest){return !res.redirected&&!['Set-Cookie','Location','Access-Control-Allow-Credentials'].some(k=>res.headers.has(k))&&res.headers.get('Access-Control-Allow-Origin')===site&&res.headers.get(wiring)===digest;}
async function boundedFetch(binding,url,init,ms){
 const abort=new AbortController();let timer;
 try{return await Promise.race([binding.fetch(new Request(url,{...init,signal:abort.signal,redirect:'manual'})),new Promise((_,reject)=>timer=setTimeout(()=>{abort.abort();reject(Error('deadline'))},ms))]);}
 finally{clearTimeout(timer)}
}
export function createTimedProxy({startMs=0,endMs=0,contract='0'.repeat(64),scope='account-share-trash-ledger-v3'}={},clock=Date.now){
 const valid=scope==='account-share-trash-ledger-v3'&&Number.isSafeInteger(startMs)&&Number.isSafeInteger(endMs)&&startMs>0&&startMs%1000===0&&endMs-startMs===3900000&&/^[a-f0-9]{64}$/.test(contract)&&!/^0{64}$/.test(contract);
 const open=()=>valid&&clock()>=startMs&&clock()<endMs;
 return {async fetch(request,env={}){
  // Deployment metadata independently attests exactly three configured flags and the isolated QA service.
  // Pages may add platform-managed runtime bindings that were not present in that inventory.
  // Never inspect or use their values. Reject any extra application-scope binding (including the actual
  // formal ACCOUNT_SERVICE), and project only the four expected QA inputs before any request forwarding.
  const recognized=new Set(['QA_ENABLED','ACCOUNT_GATEWAY_ENABLED','QA_CONTRACT_HASH','QA_NOTEBOOK_SERVICE']);
  const unsafe=('ACCOUNT_SERVICE' in env)||Object.getOwnPropertyNames(env).some(k=>(/^(?:QA_|NOTEBOOK_|NATIVE_|ACCOUNT_|AUTH_)/.test(k)&&!recognized.has(k))||['DB','AUTH','NATIVE_AUTH_DB'].includes(k));
  if(!open()||unsafe||env.QA_ENABLED!=='1'||env.ACCOUNT_GATEWAY_ENABLED!=='0'||env.QA_CONTRACT_HASH!==contract)return closed();
  const qaBinding=env.QA_NOTEBOOK_SERVICE;
  const u=new URL(request.url),h=request.headers;if(u.origin!==edge||u.href!==edge+u.pathname||h.get('Origin')!==site||['Cookie','Proxy-Authorization',wiring].some(k=>h.has(k)))return closed();
  const pre=request.method==='OPTIONS',method=pre?h.get('Access-Control-Request-Method'):request.method,expected=map.get(method+' '+u.pathname);
  if(!expected)return closed();
  const hasAuth=expected.includes(auth),hasJson=expected.includes(json);
  if(pre){if(request.body||h.has('Authorization')||normalize(h.get('Access-Control-Request-Headers'))!==expected)return closed();}
  else if((hasAuth?!/^Bearer [A-Za-z0-9_-]{43}$/.test(h.get('Authorization')??''):h.has('Authorization'))||(hasJson?!mime(h.get('Content-Type')):h.has('Content-Type')||request.body))return closed();
  const binding=qaBinding;if(typeof binding?.fetch!=='function')return error(503);
  const privateUrl=privateOrigin+u.pathname;
  try{
   const check=await boundedFetch(binding,privateUrl,{method:'OPTIONS',headers:{Origin:site,[wiring]:contract,'Access-Control-Request-Method':method,'Access-Control-Request-Headers':expected}},7000);
   if(!open()||check.status===404)return closed();
   if(check.status!==204||!eligibleResponse(check,contract)||normalize(check.headers.get('Access-Control-Allow-Methods'))!==method.toLowerCase()||normalize(check.headers.get('Access-Control-Allow-Headers'))!==expected)return error(503);
   if(pre)return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Methods':method,'Access-Control-Allow-Headers':expected,'Access-Control-Max-Age':'0'}});
   const max=method==='PUT'&&['/v1/notebook/state','/v1/notebook/import'].includes(u.pathname)?512*1024+2048:u.pathname.endsWith('/share-history/check')?8192:4096;
   let body;try{if(hasJson)body=await bounded(request,max);}catch(e){return error(e instanceof RangeError?413:400);}
   if(!open())return closed();
   const headers=new Headers({Origin:site,[wiring]:contract});
   if(hasAuth)headers.set('Authorization',h.get('Authorization'));if(hasJson)headers.set('Content-Type',h.get('Content-Type'));
   const ip=request.cf&&h.get('CF-Connecting-IP');if(ip&&/^[0-9a-f:.]{1,64}$/i.test(ip))headers.set('CF-Connecting-IP',ip);
   const response=await boundedFetch(binding,privateUrl,{method,headers,body},method==='PUT'?30000:15000);
   if(!open()||response.status===404){await response.body?.cancel().catch(()=>{});return closed();}
   if(!eligibleResponse(response,contract)||![200,201,400,401,403,409,410,413,423,429,500,503].includes(response.status)||!mime(response.headers.get('Content-Type')))return error(503);
   return new Response(response.body,{status:response.status,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}});
  }catch{return open()?error(503):closed();}
 }};
}
// Deliberately disabled: fresh independently reviewed materialization is required.
export default createTimedProxy();

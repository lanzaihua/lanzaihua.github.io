import {Buffer} from 'node:buffer';
import {scrypt} from 'node:crypto';
import {promisify} from 'node:util';

const compute=promisify(scrypt);
const cost=Object.freeze({N:32768,r:8,p:3,maxmem:48*1024*1024});
const saltPattern=/^[a-f0-9]{64}$/;
const valid=(password,salt)=>typeof password==='string'&&password.length<=256&&typeof salt==='string'&&saltPattern.test(salt);
export const deriveNotebookPassword=(password,salt)=>compute(password,salt,32,cost);

// Internal, stateless compute only. Credentials still live exclusively in D1.
// This class must be bound as a SQLite Durable Object, never exposed as a route.
export class NotebookPasswordCompute {
 #busy=false;
 async fetch(request){
  const headers={'Cache-Control':'no-store'};
  if(request.method!=='POST'||request.url!=='https://notebook-kdf.internal/derive')return new Response(null,{status:404,headers});
  let input;
  try{const raw=await request.text();if(raw.length>2048)return new Response(null,{status:400,headers});input=JSON.parse(raw);}
  catch{return new Response(null,{status:400,headers});}
  if(!valid(input?.password,input?.salt))return new Response(null,{status:400,headers});
  if(this.#busy)return new Response(null,{status:503,headers});
  this.#busy=true;
  try{
   const digest=await deriveNotebookPassword(input.password,input.salt);
   return new Response(digest,{headers:{...headers,'Content-Type':'application/octet-stream'}});
  }finally{this.#busy=false;}
 }
}

export function bindNotebookPasswordCompute(namespace){
 if(!namespace||typeof namespace.idFromName!=='function'||typeof namespace.get!=='function')return null;
 return async(password,salt)=>{
  if(!valid(password,salt))throw new Error('Invalid password computation input');
  // Spread unrelated salts over 256 objects so one shard cannot block them all.
  const stub=namespace.get(namespace.idFromName('scrypt-v1:'+salt.slice(0,2)));
  const r=await stub.fetch('https://notebook-kdf.internal/derive',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password,salt})});
  if(!r.ok||r.headers.get('content-type')!=='application/octet-stream')throw new Error('Password computation unavailable');
  const digest=Buffer.from(await r.arrayBuffer());
  if(digest.length!==32)throw new Error('Invalid password computation response');
  return digest;
 };
}


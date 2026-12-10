import {createHash,randomUUID} from 'node:crypto';
import {readJson} from './notebook-store.mjs';
export const PART=262144,MAX_FILE=8388608,MAX_OWNER=32*1024*1024,MAX_FILES=64;
const LIFE=24*60*60,ROOT='/v1/notebook/attachments/';
const hex=/^[a-f0-9]{64}$/,uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const now=()=>Math.floor(Date.now()/1000);
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const err=status=>reply({error:status===409?'attachment_conflict':status===413?'attachment_limit':'request_not_accepted'},status);
const hashed=b=>createHash('sha256').update(b).digest('hex');
export function attachmentRoute(path){
 if(!path.startsWith(ROOT))return null;
 const [d,g,a,n,...rest]=path.slice(ROOT.length).split('/');
 if(!hex.test(d)||rest.length)return null;
 if(g===undefined)return {digest:d,methods:'GET,POST',kind:'file'};
 if(!uuid.test(g))return null;
 if(a==='finish'&&n===undefined)return {digest:d,generation:g,methods:'POST',kind:'finish'};
 if(a==='parts'&&/^(?:0|[1-9]|[12][0-9]|3[01])$/.test(n??''))return {digest:d,generation:g,index:Number(n),methods:'GET,PUT',kind:'part'};
 return null;
}
const meta=(db,account,d)=>db.prepare('SELECT generation,size,part_count,completed,expires FROM notebook_attachment_files WHERE account_key=? AND digest=?').bind(account,d).first();
const partLen=(row,n)=>n===row.part_count-1?row.size-n*PART:PART;
const descriptor=async(db,account,d,row)=>{
 const parts=row.completed?[]:(await db.prepare('SELECT part_no FROM notebook_attachment_parts WHERE account_key=? AND digest=? AND generation=? ORDER BY part_no').bind(account,d,row.generation).all()).results.map(x=>x.part_no);
 return reply({digest:d,generation:row.generation,size:row.size,partSize:PART,parts:row.part_count,complete:!!row.completed,received:parts});
};
async function exactBody(request,n){
 if(request.headers.get('Content-Type')?.toLowerCase()!=='application/octet-stream'||!request.body)return null;
 const declared=request.headers.get('Content-Length');
 if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)!==n))return null;
 const reader=request.body.getReader(),bytes=new Uint8Array(n);let have=0;
 try{
  for(;;){const t=await reader.read();if(t.done)break;if(have+t.value.length>n){await reader.cancel();return null;}bytes.set(t.value,have);have+=t.value.length;}
  return have===n?bytes:null;
 }finally{reader.releaseLock();}
}
const getBytes=v=>v instanceof ArrayBuffer?new Uint8Array(v):ArrayBuffer.isView(v)?new Uint8Array(v.buffer,v.byteOffset,v.byteLength):Array.isArray(v)?Uint8Array.from(v):null;
export async function serveAttachments(request,dbh,principal,route,sweep=null){
 if(!hex.test(principal?.account||'')||principal.role!=='owner')return err(403);
 const account=principal.account,d=route.digest,db=dbh.withSession('first-primary');
 let row=await meta(db,account,d);
 if(route.kind==='file'){
  if(request.method==='GET'){
   if(!row||(!row.completed&&row.expires<=now()))return err(404);
   return descriptor(db,account,d,row);
  }
  let spec;try{spec=await readJson(request,256);}catch{return err(400);}
  if(!spec||Object.keys(spec).join()!=='size'||!Number.isSafeInteger(spec.size)||spec.size<1||spec.size>MAX_FILE)return err(413);
  if(sweep){
   await sweep(dbh,account).catch(()=>{});
   row=await meta(db,account,d);
  }
  if(row&&!row.completed&&row.expires<=now()){
   await db.prepare('DELETE FROM notebook_attachment_files WHERE account_key=? AND digest=? AND generation=? AND completed=0 AND expires<=?').bind(account,d,row.generation,now()).run();
   row=await meta(db,account,d);
  }
  if(!row){
   await db.prepare(`INSERT OR IGNORE INTO notebook_attachment_files(account_key,digest,generation,size,part_count,expires)
    SELECT ?,?,?,?,?,? WHERE (SELECT COALESCE(SUM(size),0) FROM notebook_attachment_files WHERE account_key=?)+? <= ?
      AND (SELECT COUNT(*) FROM notebook_attachment_files WHERE account_key=?) < ?`).bind(account,d,randomUUID(),spec.size,Math.ceil(spec.size/PART),now()+LIFE,account,spec.size,MAX_OWNER,account,MAX_FILES).run();
   row=await meta(db,account,d);
  }
  if(!row)return err(413);
  if(row.size!==spec.size||(!row.completed&&row.expires<=now()))return err(409);
  if(row.completed&&row.expires>0){
   // The client is about to reference a deduplicated upload. Renew its
   // grace window, so this request does not return a stale generation.
   const renewed=await db.prepare('UPDATE notebook_attachment_files SET expires=? WHERE account_key=? AND digest=? AND generation=? AND completed=1')
    .bind(now()+2*LIFE,account,d,row.generation).run();
   if(renewed.meta.changes!==1)return err(409);
  }
  return descriptor(db,account,d,row);
 }
 const gen=route.generation;
 if(!row||row.generation!==gen||(!row.completed&&row.expires<=now()))return err(404);
 if(route.kind==='part'){
  const n=route.index;
  if(n>=row.part_count)return err(404);
  const part=db.prepare('SELECT checksum,bytes FROM notebook_attachment_parts WHERE account_key=? AND digest=? AND generation=? AND part_no=?').bind(account,d,gen,n);
  if(request.method==='GET'){
   if(!row.completed)return err(404);
   const stored=await part.first(),bytes=getBytes(stored?.bytes);
   if(!bytes||bytes.length!==partLen(row,n)||hashed(bytes)!==stored.checksum)return err(503);
   return new Response(bytes,{headers:{'Content-Type':'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  }
  const bytes=await exactBody(request,partLen(row,n));if(!bytes)return err(400);
  const checksum=hashed(bytes);
  await db.prepare(`INSERT OR IGNORE INTO notebook_attachment_parts(account_key,digest,generation,part_no,checksum,bytes)
    SELECT ?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM notebook_attachment_files WHERE account_key=? AND digest=? AND generation=? AND completed=0 AND expires>?)`)
    .bind(account,d,gen,n,checksum,bytes.buffer,account,d,gen,now()).run();
  const result=await part.first();
  return result?.checksum===checksum?reply({ok:true,index:n}):err(409);
 }
 if(request.body){try{const payload=await readJson(request,64);if(!payload||Array.isArray(payload)||Object.keys(payload).length)return err(400);}catch{return err(400);}}
 if(row.completed)return descriptor(db,account,d,row);
 const got=(await db.prepare('SELECT part_no,checksum,bytes FROM notebook_attachment_parts WHERE account_key=? AND digest=? AND generation=? ORDER BY part_no').bind(account,d,gen).all()).results;
 if(got.length!==row.part_count)return err(409);
 const digest=createHash('sha256');
 for(let i=0;i<got.length;i++){
  const bytes=getBytes(got[i].bytes);if(!bytes||got[i].part_no!==i||bytes.length!==partLen(row,i)||hashed(bytes)!==got[i].checksum)return err(409);
  digest.update(bytes);
 }
 if(digest.digest('hex')!==d)return err(409);
 await db.prepare('UPDATE notebook_attachment_files SET completed=1,expires=0 WHERE account_key=? AND digest=? AND generation=? AND completed=0 AND expires>?')
  .bind(account,d,gen,now()).run();
 const finished=await meta(db,account,d);
 return finished?.generation===gen&&finished.completed?descriptor(db,account,d,finished):err(409);
}
export async function expireIncompleteAttachments(dbh){
 const db=dbh.withSession('first-primary');
 return db.prepare(`DELETE FROM notebook_attachment_files WHERE (account_key,digest) IN
  (SELECT account_key,digest FROM notebook_attachment_files WHERE completed=0 AND expires<=? ORDER BY expires LIMIT 32) AND completed=0 AND expires<=?`)
  .bind(now(),now()).run();
}

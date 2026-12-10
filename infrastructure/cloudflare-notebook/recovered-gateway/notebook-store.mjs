import {createHash} from 'node:crypto';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const supported=new Set(['version','entries','notes','noteBooks','knowledgeNotes','kbSeeded','userTemplates','userBank','bankPracticeHistory','finalExam','difficultyVersion','chapterOrderVersion','chapterValueVersion','prefs']);
const prefs=new Set(['theme','userName','lang','finalSection','reviewScope','reviewGoal']);
const subjects=new Set(['gaodai','shufen','jieji','xijing']);
const denied=/^(?:__proto__|constructor|prototype|api(?:access)?key|accessToken|refreshToken|idToken|dshToken|syncToken|ownerToken|authorization|password|secret|token|sessionToken|clientSecret|credential|credentials|cookie|setCookie|codeVerifier)$/i;
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const reply=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'private, no-store'}});
const MAX=24*1024*1024;
export async function readJson(req,max=MAX){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('Content-Type')||'')||!req.body)throw new TypeError();
 if(Number(req.headers.get('Content-Length'))>max)throw new RangeError();
 const r=req.body.getReader(),dec=new TextDecoder('utf-8',{fatal:true});let n=0, parts=[];
 try{for(;;){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>max){await r.cancel();throw new RangeError();}parts.push(dec.decode(value,{stream:true}));}
 return JSON.parse(parts.join('')+dec.decode());
 }finally{r.releaseLock();}
}
export function validState(s){
 if(!plain(s)||!plain(s.entries)||Object.keys(s).some(k=>!supported.has(k)))return false;
 for(const k of ['entries','notes','userTemplates','userBank']){
  if(s[k]!==undefined&&(!plain(s[k])||Object.entries(s[k]).some(([name,v])=>!subjects.has(name)||!Array.isArray(v))))return false;
 }
 if(s.prefs!==undefined&&(!plain(s.prefs)||Object.entries(s.prefs).some(([key,v])=>!prefs.has(key)||!['string','number','boolean'].includes(typeof v))))return false;
 const seen=new Set();
 function safe(v,depth){
  if(depth>48)return false;
  if(Array.isArray(v))return v.every(x=>safe(x,depth+1));
  if(!plain(v))return true;
  if(seen.has(v))return false;seen.add(v);
  return Object.entries(v).every(([key,x])=>!denied.test(key)&&!denied.test(key.replace(/[^a-z]/gi,''))&&safe(x,depth+1));
 }
 return safe(s,0);
}
const binaryFields=new Set(['data','src','thumb','cover','image','imageData','background','backgroundImage']);
export function collectAttachmentReferences(s,enabled) {
 const refs=new Map();let count=0;
 function walk(x,k){
  if(!x||typeof x!=='object')return true;
  if(Array.isArray(x))return x.every(v=>walk(v,k));
  if(x.kind==='notebook-d1-attachment-v1'){
   if(!enabled||!binaryFields.has(k)||++count>16||Object.keys(x).length!==5||
      !/^[0-9a-f]{64}$/.test(x.digest??'')||
      !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x.generation??'')||
      !Number.isSafeInteger(x.bytes)||x.bytes<1||x.bytes>8388608||
      !/^image\/(png|jpeg|webp|gif)$/.test(x.mime??''))return false;
   const old=refs.get(x.digest);
   if(old&&(old.generation!==x.generation||old.bytes!==x.bytes))return false;
   refs.set(x.digest,x);return true;
  }
  return Object.entries(x).every(([key,v])=>walk(v,key));
 }
 return walk(s,'')?[...refs.values()]:null;
}
// The same proof is checked within the atomic pointer write, not only at
// request validation. A sweep winning the race must not leave a dangling pointer.
function attachmentProof(account,refs) {
 if(!refs.length)return {sql:'1',params:[]};
 const tests=[],params=[account];
 for(const x of refs){tests.push('(digest=? AND generation=? AND size=?)');params.push(x.digest,x.generation,x.bytes);}
 params.push(refs.length);
 return {sql:'(SELECT count(*) FROM notebook_attachment_files WHERE account_key=? AND completed=1 AND ('+tests.join(' OR ')+'))=?',params};
}
export const validObjectKey=(account,key)=>typeof key==='string'&&key.startsWith('notebooks/'+account+'/')&&key.endsWith('.json')&&UUID.test(key.slice(('notebooks/'+account+'/').length,-5));
const metadata=r=>({rev:r?.revision??0,updatedAt:r?.updated_at??null,writeId:r?.write_id??null});
const stateRow=(db,account)=>db.prepare('SELECT revision,write_id,object_key,updated_at,previous_revision,previous_object_key FROM notebook_accounts WHERE account_key=?').bind(account).first();
const ack=(db,account,id)=>db.prepare('SELECT request_digest,committed_revision,committed_at FROM notebook_write_receipts WHERE account_key=? AND write_id=?').bind(account,id).first();
const receipt=(r,id)=>({rev:r.committed_revision,updatedAt:r.committed_at,writeId:id});
async function stateResponse(db,bucket,account,row){
 if(!row)return reply({...metadata(null),state:null});
 if(!validObjectKey(account,row.object_key))return reply({error:'temporarily_unavailable'},503);
 let object=await bucket.get(row.object_key);
 if(!object){
  const fresh=await stateRow(db,account);
  if(fresh&&fresh.revision!==row.revision&&validObjectKey(account,fresh.object_key)){row=fresh;object=await bucket.get(row.object_key);}
 }
 if(!object?.body)return reply({error:'temporarily_unavailable'},503);
 const prefix=JSON.stringify(metadata(row)).slice(0,-1)+',"state":', enc=new TextEncoder(),reader=object.body.getReader();
 const body=new ReadableStream({start(c){c.enqueue(enc.encode(prefix));},async pull(c){
  const x=await reader.read();if(!x.done){c.enqueue(x.value);return;}c.enqueue(enc.encode('}'));c.close();
 },cancel(reason){return reader.cancel(reason);}});
 return new Response(body,{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store'}});
}
export async function notebookStore(req,env,ctx,principal,action){
 const account=principal.account;
 if(action==='restore'&&(!['GET','PUT'].includes(req.method)||principal.role!=='owner'))return reply({error:'request_not_accepted'},403);
 if(typeof account!=='string'||!/^[a-f0-9]{64}$/.test(account))return reply({error:'request_not_accepted'},403);
 const db=env.DB.withSession('first-primary'),bucket=env.NOTEBOOKS;
 const row=await stateRow(db,account);
 if(row&&!validObjectKey(account,row.object_key))return reply({error:'temporarily_unavailable'},503);
 if(action==='meta')return reply({rev:row?.revision??0,hasCloudState:!!row,accountLabel:principal.display_label,
    ...(env.AUTOSYNC_SCOPE==='1'?{syncScope:createHash('sha256').update('notebook-autosync-scope-v1\0'+account).digest('base64url')}:{})});
 if(action==='restore'&&req.method==='GET'){
  const previous=validObjectKey(account,row?.previous_object_key)?row.previous_revision:null;
  return reply({rev:row?.revision??0,previousRev:previous??null});
 }

 if(req.method==='GET')return stateResponse(db,bucket,account,row);
 let p;try{p=await readJson(req);}catch(e){return reply({error:'request_not_accepted'}, e instanceof RangeError?413:400);}
 const restoring=action==='restore';
 const goodRev=x=>Number.isSafeInteger(x)&&x>=0&&x<Number.MAX_SAFE_INTEGER;
 if(!plain(p)||Object.keys(p).some(k=>!(restoring?['baseRev','writeId','restoreRev']:['baseRev','writeId','state']).includes(k))||
  !goodRev(p.baseRev)||typeof p.writeId!=='string'||!UUID.test(p.writeId)||(restoring?(!goodRev(p.restoreRev)||p.restoreRev<1||p.restoreRev>=p.baseRev):!validState(p.state)))
  return reply({error:'request_not_accepted'},400);
 if(action==='import'&&p.baseRev!==0)return reply(metadata(row),409);
 const id=p.writeId.toLowerCase();
 const intent=restoring?{operation:'restore',baseRev:p.baseRev,restoreRev:p.restoreRev}:{baseRev:p.baseRev,state:p.state};
 const digest=createHash('sha256').update(JSON.stringify(intent)).digest('hex');
 const existing=await ack(db,account,id);
 if(existing)return existing.request_digest===digest?reply(receipt(existing,id)):reply(metadata(row),409);
 if(p.baseRev!==(row?.revision??0))return reply(metadata(row),409);
 let data=p.state;
 if(restoring){
  if(row?.previous_revision!==p.restoreRev||!validObjectKey(account,row.previous_object_key))return reply(metadata(row),409);
  const saved=await bucket.get(row.previous_object_key);
  if(!saved?.body||saved.size>MAX+256)return reply({error:'temporarily_unavailable'},503);
  try{
   const {rev:embeddedRev,updatedAt,...payload}=await saved.json();
   if(embeddedRev!==p.restoreRev||!validState(payload))return reply({error:'temporarily_unavailable'},503);
   data=payload;
  }catch{return reply({error:'temporarily_unavailable'},503);}
 }
 const refs=collectAttachmentReferences(data,env.ATTACHMENTS_ENABLED==='1');
 if(!refs)return reply({error:'unavailable_attachment_reference'},409);
 const proof=attachmentProof(account,refs);
 if(refs.length&&!(await db.prepare('SELECT '+proof.sql+' AS ok').bind(...proof.params).first('ok')))return reply({error:'unavailable_attachment_reference'},409);
 const rev=p.baseRev+1,ts=new Date().toISOString(),objectKey='notebooks/'+account+'/'+crypto.randomUUID()+'.json';
 const content=JSON.stringify({...data,rev,updatedAt:ts});
 if(bucket.accepts&&!bucket.accepts(content))return reply({error:'pilot_snapshot_too_large'},413);
 try{await bucket.put(objectKey,content);}
 catch{return reply({error:'not_saved'},503);}
 // Keep the object on an ambiguous DB error (might already have committed).
 // Do not blindly delete possible authoritative state. Deferred orphan
 // recovery should enumerate current pointers before deleting anything.
 const write=row?db.prepare('UPDATE notebook_accounts SET previous_revision=revision,previous_object_key=object_key,revision=?,write_id=?,object_key=?,updated_at=? WHERE account_key=? AND revision=? AND NOT EXISTS (SELECT 1 FROM notebook_write_receipts WHERE account_key=? AND write_id=?) AND '+proof.sql)
  .bind(rev,id,objectKey,ts,account,p.baseRev,account,id,...proof.params):
  db.prepare('INSERT INTO notebook_accounts (account_key,revision,write_id,object_key,updated_at) SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM notebook_write_receipts WHERE account_key=? AND write_id=?) AND '+proof.sql+' ON CONFLICT DO NOTHING')
  .bind(account,rev,id,objectKey,ts,account,id,...proof.params);
 const log=db.prepare('INSERT INTO notebook_write_receipts SELECT ?,?,?,?,? WHERE EXISTS (SELECT 1 FROM notebook_accounts WHERE account_key=? AND object_key=?)')
  .bind(account,id,digest,rev,ts,account,objectKey);
 let done,receiptWritten;
 const clearQuarantine=refs.length?db.prepare('UPDATE notebook_attachment_files SET expires=0 WHERE account_key=? AND completed=1 AND expires<>0 AND digest IN ('+refs.map(()=>'?').join(',')+') AND EXISTS (SELECT 1 FROM notebook_accounts WHERE account_key=? AND object_key=?)')
  .bind(account,...refs.map(x=>x.digest),account,objectKey):null;
 try{[done,receiptWritten]=await db.batch(clearQuarantine?[write,log,clearQuarantine]:[write,log]);}
 catch{return reply({error:'save_unconfirmed'},503);}
 if(done.meta.changes===1&&receiptWritten.meta.changes===1){
  // The replaced current version is now the rollback checkpoint. Only
  // compact its predecessor, never a current or retained checkpoint pointer.
  if(validObjectKey(account,row?.previous_object_key)&&row.previous_object_key!==row.object_key){
   ctx.waitUntil((async()=>{
    const fresh=await stateRow(db,account);
    if(fresh&&fresh.object_key!==row.previous_object_key&&fresh.previous_object_key!==row.previous_object_key)
     await bucket.delete(row.previous_object_key);
   })().catch(()=>{}));
  }
  return reply({rev,updatedAt:ts,writeId:id});
 }
 if(done.meta.changes!==0||receiptWritten.meta.changes!==0)return reply({error:'save_unconfirmed'},503);
 ctx.waitUntil(bucket.delete(objectKey).catch(()=>{}));
 const found=await ack(db,account,id);
 return found?.request_digest===digest?reply(receipt(found,id)):reply(metadata(await stateRow(db,account)),409);
}

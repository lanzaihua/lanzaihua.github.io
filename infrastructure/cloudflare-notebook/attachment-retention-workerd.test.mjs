import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const here=new URL('./recovered-gateway/',import.meta.url).pathname;
const h=x=>createHash('sha256').update(x).digest('hex');
const DAY=86400,START=60*DAY,A='a'.repeat(64),B='b'.repeat(64);
test('private D1 attachment retention: old/current restore, age, wrong owner, damaged checkpoints and racing save', {timeout:45000},async t=>{
 const tmp=await mkdtemp(join(tmpdir(),'notebook-retention-'));t.after(()=>rm(tmp,{recursive:true,force:true}));
 const input=join(tmp,'entry.mjs'),bundle=join(tmp,'worker.mjs');
 await writeFile(input,`
 import {sweepUnreferencedAttachments} from ${JSON.stringify(join(here,'attachment-retention.mjs'))};
 import {notebookStore} from ${JSON.stringify(join(here,'notebook-store.mjs'))};
 import {snapshotStorage} from ${JSON.stringify(join(here,'pilot-snapshots.mjs'))};
 import {attachmentRoute,serveAttachments} from ${JSON.stringify(join(here,'attachment-chunks.mjs'))};
 export default {async fetch(req,env,ctx){
  const u=new URL(req.url),who=u.searchParams.get('owner')==='b'?'b'.repeat(64):'a'.repeat(64);
  if(u.pathname==='/test-sweep'){
   const n=Number(u.searchParams.get('now'));
   const raceDigest=u.searchParams.get('raceDigest'),raceGeneration=u.searchParams.get('raceGeneration');
   const guarded=raceDigest?{withSession(mode){
    const real=env.DB.withSession(mode);
    return {prepare:q=>real.prepare(q),async batch(statements){
     const inserted=await notebookStore(new Request('https://fixture.invalid/v1/notebook/state',{method:'PUT',
      headers:{'Content-Type':'application/json'},body:JSON.stringify({baseRev:3,writeId:crypto.randomUUID(),
       state:{entries:{gaodai:[{attachments:[{data:{kind:'notebook-d1-attachment-v1',digest:raceDigest,generation:raceGeneration,bytes:Number(u.searchParams.get('size')),mime:'image/png'}}]}]}}})}),
      {...env,NOTEBOOKS:snapshotStorage({...env,NOTEBOOK_PILOT_D1_SNAPSHOTS:'1',NOTEBOOK_PILOT_MODE:'1',NOTEBOOK_PILOT_FRONTEND:'https://fixture.invalid'}),ATTACHMENTS_ENABLED:'1'},ctx,{account:who,role:'owner'},'state');
     if(inserted.status!==200)throw Error('interleaved save did not commit');
     return real.batch(statements);
    }};
   }}:env.DB;
   return Response.json(await sweepUnreferencedAttachments(guarded,who,n));
  }
  const principal={account:who,role:'owner'}, route=attachmentRoute(u.pathname);
  if(route)return serveAttachments(req,env.DB,principal,route);
  const bucket=snapshotStorage({...env,NOTEBOOK_PILOT_D1_SNAPSHOTS:'1',NOTEBOOK_PILOT_MODE:'1',NOTEBOOK_PILOT_FRONTEND:'https://fixture.invalid'});
  const wrapped=u.searchParams.has('race')?{...bucket,async put(key,value){
    await bucket.put(key,value);
    await sweepUnreferencedAttachments(env.DB,who,Number(u.searchParams.get('race')));
  }}:bucket;
  return notebookStore(req,{...env,NOTEBOOKS:wrapped,ATTACHMENTS_ENABLED:'1'},ctx,principal,u.pathname.split('/').pop());
 }};`);
 const b=spawnSync(join(here,'../node_modules/@esbuild/linux-x64/bin/esbuild'),[input,'--bundle','--platform=browser','--target=es2022','--format=esm','--external:node:*','--outfile='+bundle],{encoding:'utf8'});
 assert.equal(b.status,0,b.stderr);
 const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,workers:[{name:'retention-fixture',compatibilityDate:'2025-11-01',compatibilityFlags:['nodejs_compat'],modules:[{type:'ESModule',path:'x.mjs',contents:await readFile(bundle,'utf8')}],d1Databases:{DB:'isolated-retention-fixture'}}]}));t.after(()=>mf.dispose());
 const db=await mf.getD1Database('DB');
 for(const f of ['schema.sql','restore-migration.sql','pilot-snapshots.sql','attachment-chunks.sql']){
  const s=await readFile(join(here,f),'utf8');
  await db.batch(s.replace(/^--.*$/gm,'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>db.prepare(x)));
 }
 const http=(path,method='GET',body)=>mf.dispatchFetch('https://fixture.invalid'+path,{method,
  ...(body?{headers:{'Content-Type':Buffer.isBuffer(body)?'application/octet-stream':'application/json'},body:Buffer.isBuffer(body)?body:JSON.stringify(body)}:{})});
 const base='/v1/notebook/attachments/';
 async function upload(content,owner='a'){
  const raw=Buffer.from(content),digest=h(raw),p=base+digest;
  const start=await http(p+'?owner='+owner,'POST',{size:raw.length});
  assert.equal(start.status,200);
  const {generation}=await start.json();
  assert.equal((await http(p+'/'+generation+'/parts/0?owner='+owner,'PUT',raw)).status,200);
  assert.equal((await http(p+'/'+generation+'/finish?owner='+owner,'POST',{})).status,200);
  return {raw,p,ref:{kind:'notebook-d1-attachment-v1',digest,generation,bytes:raw.length,mime:'image/png'}};
 }
 const save=(rev,file,extra='')=>http('/v1/notebook/'+(rev?'state':'import')+extra,'PUT',{baseRev:rev,writeId:randomUUID(),state:{entries:{gaodai:file?[{id:'test',attachments:[{data:file.ref}]}]:[]}}});
 const sweep=async(time,owner='a')=>{const r=await http('/test-sweep?now='+time+'&owner='+owner);assert.equal(r.status,200);return r.json();};
 const live=(x,owner='a')=>http(x.p+'/'+x.ref.generation+'/parts/0?owner='+owner);
 const actual=async(x)=>{const r=await live(x);assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),x.raw);};
 const gone=async x=>assert.equal((await live(x)).status,404);
 const old=await upload('old fixture bytes'),latest=await upload('current bytes'),orphan=await upload('unused bytes'),foreign=await upload('unused bytes','b');
 assert.equal((await save(0,old)).status,200);
 assert.equal((await save(1,latest)).status,200);
 let q=await sweep(START);assert.equal(q.deleted,0);assert.equal(q.quarantined,1);
 q=await sweep(START+2*DAY-1);assert.equal(q.deleted,0);await actual(orphan);
 q=await sweep(START+2*DAY);assert.equal(q.deleted,1);
 await gone(orphan);await actual(old);await actual(latest);
 assert.equal((await live(foreign,'b')).status,200);
 assert.equal(await db.prepare('SELECT expires FROM notebook_attachment_files WHERE account_key=? AND digest=?').bind(B,foreign.ref.digest).first('expires'),0);
 assert.equal(await db.prepare('SELECT count(*) n FROM notebook_attachment_parts WHERE account_key=? AND digest=?').bind(A,orphan.ref.digest).first('n'),0);

 const restored=await http('/v1/notebook/restore','PUT',{baseRev:2,restoreRev:1,writeId:randomUUID()});
 assert.equal(restored.status,200);assert.equal((await restored.json()).rev,3);
 const saved=await (await http('/v1/notebook/state')).json();
 assert.equal(saved.state.entries.gaodai[0].attachments[0].data.digest,old.ref.digest);
 await actual(old);await actual(latest);

 const racing=await upload('racing bytes'),next=START+3*DAY;
 await sweep(next);
 const missed=await save(3,racing,'?race='+(next+2*DAY));assert.equal(missed.status,409);
 const still=await (await http('/v1/notebook/state')).json();assert.equal(still.rev,3);await actual(old);
 assert.equal(await db.prepare('SELECT count(*) n FROM notebook_write_receipts WHERE account_key=?').bind(A).first('n'),3);
 await gone(racing);

 // Nothing is removed if a stored checkpoint cannot be read.
 const savedDuringSweep=await upload('saved before cleanup commits');
 await sweep(next+3*DAY);
 const race=new URLSearchParams({now:String(next+5*DAY),raceDigest:savedDuringSweep.ref.digest,raceGeneration:savedDuringSweep.ref.generation,size:String(savedDuringSweep.ref.bytes)});
 const lostSweep=await (await http('/test-sweep?'+race)).json();
 assert.equal(lostSweep.deleted,0);
 const afterRace=await (await http('/v1/notebook/state')).json();assert.equal(afterRace.rev,4);
 await actual(savedDuringSweep);
 assert.equal(await db.prepare('SELECT expires FROM notebook_attachment_files WHERE account_key=? AND digest=?').bind(A,savedDuringSweep.ref.digest).first('expires'),0);

 const pending=await upload('protected on missing pointer');
 await sweep(next+3*DAY);
 const prev=await db.prepare('SELECT previous_object_key FROM notebook_accounts WHERE account_key=?').bind(A).first('previous_object_key');
 const checkpoint=await db.prepare('SELECT content FROM notebook_pilot_snapshots WHERE object_key=?').bind(prev).first('content');
 const original=JSON.parse(checkpoint);
 const corrupted=[
  '{"rev":',
  JSON.stringify({...original,rev:original.rev+1}),
  JSON.stringify({...original,entries:'not a notebook document'}),
 ];
 for(const content of corrupted){
  await db.prepare('UPDATE notebook_pilot_snapshots SET content=? WHERE object_key=?').bind(content,prev).run();
  assert.deepEqual(await sweep(next+6*DAY),{status:'blocked_snapshot',deleted:0});
  await actual(pending);await actual(old);await actual(savedDuringSweep);
 }
 await db.prepare('UPDATE notebook_pilot_snapshots SET content=? WHERE object_key=?').bind(checkpoint,prev).run();
 assert.deepEqual(await sweep(next+4*DAY),{status:'checked',deleted:0,quarantined:0});
 await actual(pending);await actual(old);await actual(savedDuringSweep);
 await db.prepare('DELETE FROM notebook_pilot_snapshots WHERE object_key=?').bind(prev).run();
 assert.equal((await sweep(next+6*DAY)).status,'blocked_snapshot');await actual(pending);await actual(old);await actual(savedDuringSweep);
});

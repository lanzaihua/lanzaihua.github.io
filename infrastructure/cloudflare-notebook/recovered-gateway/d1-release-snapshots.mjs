import {createHash} from 'node:crypto';
import {Buffer} from 'node:buffer';

const objectKey=/^notebooks\/[0-9a-f]{64}\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.json$/;
const partBytes=512*1024;
// Deliberate free-tier rollout ceiling for structured JSON; media are separate.
export const maxD1SnapshotBytes=6*1024*1024;
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const checkKey=k=>{if(typeof k!=='string'||!objectKey.test(k))throw new Error('invalid_snapshot_key');};

export function releaseD1SnapshotStore(env){
 if(env.NOTEBOOK_RELEASE_D1_SNAPSHOTS!=='1'||env.NOTEBOOK_FRONTEND!=='https://lanzaihua.github.io'||
  env.NOTEBOOK_PILOT_MODE==='1'||env.NOTEBOOK_PILOT_D1_SNAPSHOTS==='1'||env.NOTEBOOKS||!env.DB)return null;
 const db=()=>env.DB.withSession('first-primary');
 return {
  accepts:(content)=>typeof content==='string'&&Buffer.byteLength(content,'utf8')<=maxD1SnapshotBytes,
  async put(key,content){
   checkKey(key);
   if(typeof content!=='string'||Buffer.byteLength(content,'utf8')>maxD1SnapshotBytes)throw new RangeError('snapshot_size');
   const bytes=Buffer.from(content,'utf8');
   if(bytes.length===0)throw new RangeError('snapshot_size');
   const n=Math.ceil(bytes.length/partBytes),d=db();
   const all=[d.prepare('INSERT INTO notebook_release_snapshot_objects VALUES (?,?,?,?)').bind(key,bytes.length,n,digest(bytes))];
   for(let i=0;i<n;i++)all.push(d.prepare('INSERT INTO notebook_release_snapshot_parts VALUES (?,?,?)')
    .bind(key,i,bytes.subarray(i*partBytes,(i+1)*partBytes).toString('base64')));
   await d.batch(all);
  },
  async get(key){
   checkKey(key);
   const d=db();
   const [m,p]=await d.batch([
    d.prepare('SELECT bytes,part_count,digest FROM notebook_release_snapshot_objects WHERE object_key=?').bind(key),
    d.prepare('SELECT part_no,base64 FROM notebook_release_snapshot_parts WHERE object_key=? ORDER BY part_no').bind(key)
   ]);
   const row=m.results?.[0], parts=p.results;
   if(!row)return null;
   if(!Number.isSafeInteger(row.bytes)||row.bytes<=0||row.bytes>maxD1SnapshotBytes||
    row.part_count!==Math.ceil(row.bytes/partBytes)||parts?.length!==row.part_count)return null;
   const out=Buffer.alloc(row.bytes);
   for(const [i,part] of parts.entries()){
    const wanted=Math.min(partBytes,row.bytes-i*partBytes);
    if(part.part_no!==i||typeof part.base64!=='string'||part.base64.length!==4*Math.ceil(wanted/3))return null;
    const value=Buffer.from(part.base64,'base64');
    if(value.length!==wanted||value.toString('base64')!==part.base64)return null;
    out.set(value,i*partBytes);
   }
   if(digest(out)!==row.digest)return null;
   const res=new Response(out);
   return {body:res.body,size:out.length,json:()=>res.json()};
  },
  async delete(key){
   checkKey(key);
   await db().prepare('DELETE FROM notebook_release_snapshot_objects WHERE object_key=?').bind(key).run();
  }
 };
}

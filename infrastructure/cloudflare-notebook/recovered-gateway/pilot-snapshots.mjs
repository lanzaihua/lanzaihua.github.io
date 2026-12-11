import {releaseD1SnapshotStore} from './d1-release-snapshots.mjs';
// Narrow interface for small synthetic pilot records only, not file storage.
const maximum=512*1024;
const pattern=/^notebooks\/[0-9a-f]{64}\/[0-9a-f-]{36}\.json$/;
export function snapshotStorage(env){
 if(env.NOTEBOOK_RELEASE_D1_SNAPSHOTS==='1')return releaseD1SnapshotStore(env);
 if(env.NOTEBOOK_PILOT_D1_SNAPSHOTS!=='1')return env.NOTEBOOKS??null;
 if(env.NOTEBOOK_PILOT_MODE!=='1'||!env.DB||env.NOTEBOOKS||
    env.NOTEBOOK_PILOT_FRONTEND==='https://lanzaihua.github.io')return null;
 const database=()=>env.DB.withSession('first-primary');
 const key=x=>{if(typeof x!=='string'||!pattern.test(x))throw Error('invalid_object_key');return x;};
 return {
  accepts(content){return new TextEncoder().encode(content).byteLength<=maximum;},
  async get(id){
   const row=await database().prepare('SELECT content FROM notebook_pilot_snapshots WHERE object_key=?').bind(key(id)).first();
   if(!row)return null;
   const response=new Response(row.content);
   return {body:response.body,size:new TextEncoder().encode(row.content).byteLength,json:()=>response.json()};
  },
  async put(id,content){
   await database().prepare('INSERT INTO notebook_pilot_snapshots (object_key,content) VALUES (?,?)').bind(key(id),content).run();
  },
  async delete(id){
   await database().prepare('DELETE FROM notebook_pilot_snapshots WHERE object_key=?').bind(key(id)).run();
  }
 };
}

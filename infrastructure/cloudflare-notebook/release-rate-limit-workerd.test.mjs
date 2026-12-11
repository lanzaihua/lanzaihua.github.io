import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,createHmac} from 'node:crypto';
import {mkdtemp,rm,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {releaseRateLimitedEnvironment} from './release-rate-limit.mjs';

const here=dirname(fileURLToPath(import.meta.url));
const secret=randomBytes(32).toString('base64url');
test('release requires shared D1 counters and a canonical secret, no mock/edge-only fallback',()=>{
 const front='https://lanzaihua.github.io';
 const env={NOTEBOOK_RELEASE_D1_SNAPSHOTS:'1',NOTEBOOK_FRONTEND:front,NOTEBOOK_PASSWORD_ENABLED:'1',AUTH_LIMIT:{limit:async()=>({success:true})}};
 assert.equal(releaseRateLimitedEnvironment(env),null);
 assert.equal(releaseRateLimitedEnvironment({...env,NOTEBOOK_RELEASE_RATE_KEY:secret,NATIVE_AUTH_DB:{}}),null);
 const ready={...env,NOTEBOOK_RELEASE_RATE_KEY:secret,NATIVE_AUTH_DB:{withSession(){}}};
 assert.notEqual(releaseRateLimitedEnvironment(ready)?.AUTH_LIMIT,env.AUTH_LIMIT);
 assert.equal(releaseRateLimitedEnvironment({...ready,NOTEBOOK_PASSWORD_ENABLED:'0'}),null);
 const pilot={...env,NOTEBOOK_PILOT_MODE:'1'};
 assert.equal(releaseRateLimitedEnvironment(pilot),pilot);
});

test('real Workerd D1 serializes limits across workers, expires buckets and never stores raw identifiers',{timeout:45000},async t=>{
 const dir=await mkdtemp(join(tmpdir(),'release-rate-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const entry=join(dir,'entry.mjs'),output=join(dir,'worker.mjs');
 await writeFile(entry,`import {createReleaseRateLimiter} from ${JSON.stringify(join(here,'release-rate-limit.mjs'))};
 export default {async fetch(req,env){const b=await req.json(),gate=createReleaseRateLimiter(b.broken?env.EMPTY:env.DB,env.KEY,{clock:()=>b.now});
 if(b.prune){await gate.prune();return new Response(null,{status:204});}
 const res=await gate.limit({key:b.key});return Response.json(res);}};`);
 const esbuild=process.env.NOTEBOOK_ESBUILD_BIN||join(here,'node_modules/@esbuild/linux-x64/bin/esbuild');
 const b=spawnSync(esbuild,[entry,'--bundle','--platform=neutral','--format=esm','--external:node:*','--outfile='+output],{encoding:'utf8'});assert.equal(b.status,0,b.stderr);
 const contents=await readFile(output,'utf8');
 const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,workers:['a','b'].map(name=>({
  name,routes:[name+'.fixture.invalid/*'],compatibilityDate:'2026-12-11',compatibilityFlags:['nodejs_compat'],
  modules:[{type:'ESModule',path:'worker.mjs',contents}],d1Databases:{DB:'shared-limit',EMPTY:'no-schema'},bindings:{KEY:secret}
 }))}));t.after(()=>mf.dispose());
 const db=await mf.getD1Database('DB','a'),sql=await readFile(join(here,'release-rate-limit.sql'),'utf8');
 await db.batch(sql.replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean).map(s=>db.prepare(s)));
 const request=(i,key,now=1200,options={})=>mf.dispatchFetch('https://'+(i%2?'a':'b')+'.fixture.invalid/',{
  method:'POST',body:JSON.stringify({key,now,...options}),headers:{'Content-Type':'application/json'}});
 const limited=async (...args)=>(await (await request(...args)).json()).success;
 const key='native-edge:login:edge:192.0.2.10';
 const many=await Promise.all(Array.from({length:28},(_,i)=>limited(i,key)));
 assert.equal(many.filter(Boolean).length,12);
 assert.equal(await limited(0,'native-edge:login:edge:192.0.2.11'),true);
 const acct='native-account:login:'+'a'.repeat(64);
 assert.equal((await Promise.all(Array.from({length:12},(_,i)=>limited(i,acct)))).filter(Boolean).length,6);
 assert.equal(await limited(0,'native-account:login:'+'b'.repeat(64)),true);
 assert.equal(await limited(0,'native-account:'+'a'.repeat(64)),true);
 assert.equal(await limited(0,'unrecognised:'+'x'.repeat(250)),false);
 assert.equal(await limited(0,key,1260),true);
 assert.equal(await limited(0,key,1260,{broken:true}),false);
 const g=createHmac('sha256',Buffer.from(secret,'base64url')).update(JSON.stringify(['release-rate:v1','global','auth-form'])).digest('hex');
 await db.prepare('UPDATE notebook_release_rate_buckets SET count=240 WHERE bucket=? AND window_start=1260').bind(g).run();
 const n=await db.prepare('SELECT count(*) AS n FROM notebook_release_rate_buckets').first('n');
 assert.equal(await limited(1,'native-edge:login:edge:192.0.2.12',1260),false);
 assert.equal(await db.prepare('SELECT count(*) AS n FROM notebook_release_rate_buckets').first('n'),n);
 const rows=(await db.prepare('SELECT bucket,claim FROM notebook_release_rate_buckets').all()).results;
 assert.ok(rows.every(x=>/^[a-f0-9]{64}$/.test(x.bucket)&&/^[a-f0-9]{32}$/.test(x.claim)));
 assert.ok(!JSON.stringify(rows).includes('192.0.2.')&&!JSON.stringify(rows).includes(secret));
 assert.equal((await request(0,'',1860,{prune:true})).status,204);
 assert.equal(await db.prepare('SELECT count(*) AS n FROM notebook_release_rate_buckets').first('n'),0);
});

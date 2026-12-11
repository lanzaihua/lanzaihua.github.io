import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {snapshotStorage} from './recovered-gateway/pilot-snapshots.mjs';
import {maxD1SnapshotBytes} from './recovered-gateway/d1-release-snapshots.mjs';

const here=dirname(fileURLToPath(import.meta.url)),frontend='https://lanzaihua.github.io';
const env={DB:{},NOTEBOOK_RELEASE_D1_SNAPSHOTS:'1',NOTEBOOK_FRONTEND:frontend};
test('release D1 snapshot selection is opt-in, mutually exclusive and pinned',()=>{
 assert.ok(snapshotStorage(env));
 for (const bad of [{NOTEBOOK_FRONTEND:'https://staging.example'},{NOTEBOOK_PILOT_D1_SNAPSHOTS:'1'},
  {NOTEBOOK_PILOT_MODE:'1'},{NOTEBOOKS:{}},{DB:null}])assert.equal(snapshotStorage({...env,...bad}),null);
 assert.equal(snapshotStorage({...env,NOTEBOOK_RELEASE_D1_SNAPSHOTS:'0'}),null);
 const old={};assert.equal(snapshotStorage({NOTEBOOKS:old}),old);
});

test('real Workerd D1: multi-part import retains previous state, oversized writes do not overwrite', {timeout:45000}, async t=>{
 const dir=await mkdtemp(join(tmpdir(),'release-d1-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const input=join(dir,'entry.mjs'),output=join(dir,'worker.mjs');
 await writeFile(input,`import {snapshotStorage} from ${JSON.stringify(join(here,'recovered-gateway/pilot-snapshots.mjs'))};
 import {notebookStore} from ${JSON.stringify(join(here,'recovered-gateway/notebook-store.mjs'))};
 export default {fetch(request,env,ctx){return notebookStore(request,{DB:env.DB,NOTEBOOKS:snapshotStorage({...env,NOTEBOOK_RELEASE_D1_SNAPSHOTS:'1',NOTEBOOK_FRONTEND:'https://lanzaihua.github.io'})},ctx,{account:(request.headers.get('x-fixture')==='b'?'b':'a').repeat(64),role:'owner'},new URL(request.url).pathname.slice(1));}};`);
 const esbuild=process.env.NOTEBOOK_ESBUILD_BIN||join(here,'node_modules/@esbuild/linux-x64/bin/esbuild');
 const built=spawnSync(esbuild,[input,'--bundle','--platform=neutral','--format=esm','--external:node:*','--outfile='+output],{encoding:'utf8'});assert.equal(built.status,0,built.stderr);
 const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,workers:[{name:'release-d1-fixture',compatibilityDate:'2025-11-01',compatibilityFlags:['nodejs_compat'],modules:[{type:'ESModule',path:'worker.mjs',contents:await readFile(output,'utf8')}],d1Databases:{DB:'local-release-d1-fixture'}}]}));
 t.after(()=>mf.dispose());
 const db=await mf.getD1Database('DB');
 for(const file of ['schema.sql','restore-migration.sql','d1-release-snapshots.sql']){
  const sql=await readFile(join(here,'recovered-gateway',file),'utf8');await db.batch(sql.replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean).map(s=>db.prepare(s)));
 }
 const call=(route,method='GET',body,who='a')=>mf.dispatchFetch('https://fixture.test/'+route,{method,headers:{'x-fixture':who,...body?{'content-type':'application/json'}:{}},...body?{body:JSON.stringify(body)}:{}});
 const payload=title=>({entries:{shufen:[{id:'synthetic',title}]}});
 const title='多段🧮'.repeat(310000);
 const one=await call('import','PUT',{baseRev:0,writeId:crypto.randomUUID(),state:payload(title)});assert.equal(one.status,200);
 assert.equal((await (await call('state')).json()).state.entries.shufen[0].title,title);
 assert.equal((await (await call('state','GET',null,'b')).json()).state,null);
 const count=await db.prepare('SELECT COUNT(*) AS n FROM notebook_release_snapshot_parts').first('n');assert.ok(count>2);
 const over=await call('state','PUT',{baseRev:1,writeId:crypto.randomUUID(),state:payload('x'.repeat(maxD1SnapshotBytes))});assert.equal(over.status,413);
 assert.equal((await (await call('meta')).json()).rev,1);
 assert.equal((await call('state','PUT',{baseRev:1,writeId:crypto.randomUUID(),state:payload('new')})).status,200);
 assert.deepEqual(await (await call('restore')).json(),{rev:2,previousRev:1});
 assert.deepEqual(await (await call('restore','GET',null,'b')).json(),{rev:0,previousRev:null});
 assert.equal((await call('restore','PUT',{baseRev:2,writeId:crypto.randomUUID(),restoreRev:1},'b')).status,409);
 const restore={baseRev:2,writeId:crypto.randomUUID(),restoreRev:1};
 const confirmed=await call('restore','PUT',restore);
 assert.equal(confirmed.status,200);
 const receipt=await confirmed.json();
 assert.equal(receipt.rev,3);
 assert.equal((await (await call('restore','PUT',restore)).json()).rev,3);
 assert.equal((await call('restore','PUT',{...restore,writeId:crypto.randomUUID()})).status,409);
 assert.equal((await (await call('state')).json()).state.entries.shufen[0].title,title);
 assert.deepEqual(await (await call('restore')).json(),{rev:3,previousRev:2});
 const undo=await call('restore','PUT',{baseRev:3,writeId:crypto.randomUUID(),restoreRev:2});
 assert.equal(undo.status,200);
 assert.equal((await (await call('state')).json()).state.entries.shufen[0].title,'new');
 const corrupt=await db.prepare("SELECT object_key FROM notebook_accounts WHERE account_key=?").bind('a'.repeat(64)).first('object_key');
 await db.prepare('DELETE FROM notebook_release_snapshot_parts WHERE object_key=? AND part_no=0').bind(corrupt).run();
 assert.equal((await call('state')).status,503);
 assert.equal((await (await call('state','GET',null,'b')).json()).state,null);
});

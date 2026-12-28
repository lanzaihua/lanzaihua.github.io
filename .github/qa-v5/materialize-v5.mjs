// Pure, offline timed overlay assembly. No provider API or deployment.
// A fixture batch is used in tests; live batch must be newly approved separately.
import {readFile,writeFile,mkdir,lstat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join,dirname,resolve} from 'node:path';
import {render,inventory} from './render-base.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const MAIN='https://lanzaihua.github.io',EDGE='https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev';
const safe=p=>p.split('/').every(x=>/^[a-zA-Z0-9_.-]+$/.test(x)&&x!=='.'&&x!=='..');
const canon=x=>JSON.stringify(x);
export function renderPinned(source,batch){
 if(batch.scope!=='formal-product-mainland-v4'||batch.endMs-batch.startMs!==3900000||!Number.isSafeInteger(batch.startMs)||batch.startMs%60000!==0||!/^[a-f0-9]{64}$/.test(batch.contract)||/^0+$/.test(batch.contract))throw Error('batch mismatch');
 const r=render(source,batch);
 const marker='<title>【本地审阅，禁止发布】四科错题本</title>';
 if(r.html.split(marker).length!==2)throw Error('missing title guard');
 const html=r.html.replace(marker,'<title>四科错题本</title>');
 if(r.config.frontendOrigin!==MAIN||r.config.backendOrigin!==EDGE||r.config.authorizationUrl!==MAIN+'/test/'||r.config.qaWiringDigest!==batch.contract||r.config.qaShortlinkWiringDigest!==batch.contract||r.config.aiRelayEnabled!==false||!html.includes('noindex,nofollow')||!html.includes('location.pathname!=="/test/"'))throw Error('bad overlay guard');
 return {html,config:r.config};
}
export async function materializePinned({sourceDir,targetDir,batch,pins}){
 if(!Array.isArray(pins.files)||pins.files.length!==292||new Set(pins.files.map(r=>r.name)).size!==292||pins.files[0].name!=='index.html')throw Error('inventory mismatch');
 const source=await readFile(join(sourceDir,'index.html'));const rows=await inventory(sourceDir);
 if(sha(source)!==pins.indexSha||sha(canon(rows))!==pins.assetRoot||canon(rows)!==canon(pins.files.slice(1)))throw Error('source changed');
 for(const r of pins.files){if(!safe(r.name)||r.name.startsWith('test/')||(await lstat(join(sourceDir,r.name))).isSymbolicLink())throw Error('unsafe input')}
 const {html,config}=renderPinned(source.toString(),batch);
 const files=[{name:'test/index.html',bytes:Buffer.byteLength(html),sha256:sha(html)}];
 await mkdir(targetDir);await mkdir(join(targetDir,'test'));await writeFile(join(targetDir,'test/index.html'),html,{flag:'wx'});
 for(const r of rows){const b=await readFile(join(sourceDir,r.name));if(sha(b)!==r.sha256||b.length!==r.bytes)throw Error('asset drift');const p=join(targetDir,'test',r.name);await mkdir(dirname(p),{recursive:true});await writeFile(p,b,{flag:'wx'});files.push({...r,name:'test/'+r.name})}
 const roots=pins.baseline;if(roots.length!==15||roots.some(x=>!safe(x.name)||x.name.startsWith('test/')))throw Error('bad restore inventory');
 const merged=[...roots,...files].sort((a,b)=>a.name.localeCompare(b.name,'en'));
 if(new Set(merged.map(x=>x.name)).size!==307)throw Error('unsafe root overlay');
 return {batch,config,sourceSha:pins.indexSha,testIndexSha256:files[0].sha256,assetRoot:pins.assetRoot,overlayManifest:sha(canon(merged)),testFiles:files.length,rootFiles:roots.length,files,authorizesDeployment:false};
}

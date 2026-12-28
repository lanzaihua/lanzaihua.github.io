// Offline candidate assembly from immutable closed formal output. NEVER deploys.
import {readFile,writeFile,mkdir,readdir,lstat} from 'node:fs/promises';
import {resolve,join,relative} from 'node:path';
import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
const FRONT='https://lanzaihua.github.io',EDGE='https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev';
export function render(source,batch){
 const {contract,startMs,endMs}=batch;
 if(!/^[a-f0-9]{64}$/.test(contract)||/^0{64}$/.test(contract)||!Number.isSafeInteger(startMs)||startMs<=0||startMs%1000!==0||endMs-startMs!==3900000)throw Error('invalid QA batch');
 let html=source;
 const once=(before,after)=>{if(html.split(before).length!==2)throw Error('missing unique integration point '+before.slice(0,75));html=html.replace(before,()=>after);};
 const config={mode:'main-lifecycle-acceptance',enabled:true,frontendOrigin:FRONT,backendOrigin:EDGE,authorizationUrl:FRONT+'/test/',rollout:'main-pages-qa-'+contract.slice(0,12),qaFullScope:'formal-product-mainland-v4',qaProductAcceptance:true,qaWindow:{startMs,endMs},qaSiteKey:'0x4AAAAAAGwugM_xU7bd0dLP',qaWiringDigest:contract,qaShortlinkEnabled:true,qaShortlinkWiringDigest:contract,accountFlowsEnabled:true,onboardingEnabled:true,registrationEnabled:true,rotationEnabled:true,accountDeletionEnabled:true,attachmentsEnabled:true,trashEnabled:true,restoreEnabled:true,shareHistoryEnabled:true,shareHistoryLedgerEnabled:true,autosyncEnabled:true,offlineWorkspaces:true,aiRelayEnabled:false,maxSnapshotBytes:6*1024*1024-128};
 // Fail before any application storage reads on wrong origin, wrong path or expired window.
 once('if(location.origin!=="https://notebook-formal-review.invalid")throw Error("Local review artifact: public deployment prohibited");',
  'if(location.origin!=='+JSON.stringify(FRONT)+'||location.pathname!=="/test/"||Date.now()<'+startMs+'||Date.now()>='+endMs+'){document.body.textContent="当前验收入口未开放或已结束。正式站资料未读取、未改动。";throw Error("isolated QA closed");}');
 const pattern=/const closedConfig=\{[^\n]+\};\nbootstrapFormalLocal\(window,closedConfig\);/g;
 const matches=[...html.matchAll(pattern)];if(matches.length!==1)throw Error('unexpected closed source');
 once(matches[0][0],`const qaConfig=${JSON.stringify(config)};
window.__NOTEBOOK_MAIN_QA__=true;window.__NOTEBOOK_ISOLATED_PREVIEW__=true;
window.__NOTEBOOK_CLOUD_MIGRATION__=createPagesCloudAdapter(qaConfig,window,undefined,{releaseAttachmentCandidate:true,formalDeletionCandidate:true});
if(!window.__NOTEBOOK_CLOUD_MIGRATION__)throw Error("isolated QA adapter refused");
const qaReturn=new URLSearchParams(String(window.location.hash||'').slice(1)).has('cloud_ticket');
window.__NOTEBOOK_WORKSPACE_READY__=selectNotebookLocalWorkspace(window,window.__NOTEBOOK_CLOUD_MIGRATION__,{authReturn:qaReturn,strictIsolation:true});`);
 // Closed-formal bootstrap must never be reachable on this variant.
 once('w.__NOTEBOOK_CLOUD_RELEASE__=true;','throw Error("formal bootstrap forbidden in QA");');
 once("var BANK_DB_NAME = 'sanke-bank-cache-v1';","var BANK_DB_NAME = 'sanke-bank-cache-v1:main-pages-qa-"+contract.slice(0,12)+"';");
 once("var BANK_DATA_URL = '/data/bank.json';","var BANK_DATA_URL = '/test/data/bank.json';");
 once("var BANK_INDEX_URL = '/data/bank-index.json';","var BANK_INDEX_URL = '/test/data/bank-index.json';");
 once("var BANK_SPLIT_PREFIX = '/data/bank-';","var BANK_SPLIT_PREFIX = '/test/data/bank-';");
 once("fetch('/data/skills-pack.json.gz?","fetch('/test/data/skills-pack.json.gz?");
 once('<link rel="canonical" href="https://lanzaihua.github.io/">','<link rel="canonical" href="https://lanzaihua.github.io/test/">');
 once('<meta property="og:url" content="https://lanzaihua.github.io/">','<meta property="og:url" content="https://lanzaihua.github.io/test/">');
 once('<link rel="icon" href="/favicon.svg"','<link rel="icon" href="/test/favicon.svg"');
 if(!html.includes('name="robots" content="noindex,nofollow"')||/__NOTEBOOK_CLOUD_RELEASE__\s*=\s*true/.test(html))throw Error('unsafe markup');
 return {html,config};
}
export async function inventory(dir){
 let result=[];async function walk(d){for(const e of await readdir(d,{withFileTypes:true})){const p=join(d,e.name);if(e.isSymbolicLink())throw Error('unexpected symlink');if(e.isDirectory())await walk(p);else if(e.isFile()){const name=relative(dir,p);if(/^(?:guide(?:-[a-zA-Z-]+)?\.html|guide-media\/|legal\/|data\/|vendor\/|favicon\.svg$)/.test(name)) {const b=await readFile(p);result.push({name,bytes:b.length,sha256:sha(b)});}}else throw Error('unexpected entry');}}
 await walk(dir);return result.sort((a,b)=>a.name.localeCompare(b.name,'en'));
}
export async function prepare({sourceDir,targetDir,batch,expectedSourceSha}){
 const source=await readFile(join(sourceDir,'index.html'));if(sha(source)!==expectedSourceSha)throw Error('source SHA mismatch');
 const {html,config}=render(source.toString('utf8'),batch),assets=await inventory(sourceDir);
 if(assets.length<100||!assets.some(x=>x.name==='data/bank-index.json'))throw Error('missing candidate assets');
 await mkdir(targetDir);await writeFile(join(targetDir,'index.html'),html,{flag:'wx'});
 const receipt={sourceSha:expectedSourceSha,qaHtmlSha:sha(html),batch,config,assets,assetRoot:sha(JSON.stringify(assets)),opensNothing:true,authorizesDeployment:false};
 await writeFile(join(targetDir,'manifest.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
 return receipt;
}

export async function materialize({sourceDir,targetDir,batch,expectedSourceSha}){
 const receipt=await prepare({sourceDir,targetDir,batch,expectedSourceSha});
 for(const a of receipt.assets){
  const bytes=await readFile(join(sourceDir,a.name));if(sha(bytes)!==a.sha256||bytes.length!==a.bytes)throw Error('asset changed: '+a.name);
  const dst=join(targetDir,a.name);await mkdir(resolve(dst,'..'),{recursive:true});await writeFile(dst,bytes,{flag:'wx'});
 }
 return receipt;
}

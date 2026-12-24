'use strict';
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{parseHTML}=require('node:module').createRequire(require('node:path').join(process.env.FORMAL_NODE_ROOT,'package.json'))('linkedom');
const path=require('node:path');const root=process.env.FORMAL_PRODUCT_STAGE;const read=p=>fs.readFileSync(path.join(root,p),'utf8');const source=read('static-stage/formal-review/recovered-bootstrap.js'),index=read('formal-output/index.html');

const section=(s,start,end)=>s.slice(s.indexOf(start),s.indexOf(end,s.indexOf(start)));
const mount=section(source,'function mountNotebookLegalLinks','async function selectNotebookLocalWorkspace');
const action=section(source,'function notebookLegalAction','function mountNotebookLegalLinks');
const bundle={status:'draft',version:'test',documents:{terms:{title:'服务协议',sections:[{heading:'条款',paragraphs:['条款正文']}]},privacy:{title:'隐私政策',sections:[{heading:'隐私',paragraphs:['隐私正文']}]}}};
function harness(){
 const {document,window}=parseHTML(index);
 const context=vm.createContext({});vm.runInContext(action+mount,context);
 for(const dialog of document.querySelectorAll('dialog')){dialog.showModal=function(){this.setAttribute('open','');};dialog.close=function(){this.removeAttribute('open');this.dispatchEvent(new window.Event('close'));};}
 // For newly created reading modals only, model native lifecycle.
 const create=document.createElement.bind(document);
 document.createElement=(tag)=>{const e=create(tag);if(tag==='dialog'){e.showModal=function(){this.setAttribute('open','');};e.close=function(){this.removeAttribute('open');this.dispatchEvent(new window.Event('close'));};}return e};
 return {document,window,context};
}
test('actual settings-only location; homepage and app footer never populated; idempotent',()=>{
 const {document,window,context}=harness();context.mountNotebookLegalLinks(window,bundle);context.mountNotebookLegalLinks(window,bundle);
 a.equal(document.querySelectorAll('.notebook-legal-settings').length,1);
 const nav=document.querySelector('dialog#settings > nav.notebook-legal-settings');a.ok(nav);
 a.deepEqual(Array.from(nav.querySelectorAll('button'),x=>x.textContent),['服务协议','隐私政策']);
 a.equal(document.querySelectorAll('.home-foot-actions .notebook-account-legal-link,.foot .notebook-account-legal-link').length,0);
 document.querySelector('#settingsBody').innerHTML='<p>settings rerendered</p>';
 a.equal(document.querySelectorAll('#settings > nav button').length,2);
});
test('both existing reading modals open from settings and return without navigation',()=>{
 const {document,window,context}=harness();context.mountNotebookLegalLinks(window,bundle);
 for(const link of document.querySelectorAll('#settings > nav button')){
  link.onclick();let d=document.querySelector('.notebook-account-legal-dialog[open]');a.ok(d);a.ok(d.textContent.includes(link.textContent));
  a.ok(d.querySelector('article[tabindex="0"]'));d.querySelector('.dlg-foot button').onclick();
  a.equal(document.querySelectorAll('.notebook-account-legal-dialog').length,0);
 }
});
test('source and compiled both contain same new mount; consent and legal reading implementations untouched',()=>{
 a.ok(index.includes(mount));a.ok(index.includes(action));

 a.ok(index.includes('input.checked=false;input.autocomplete='));
 a.ok(index.includes('我同意服务协议，并确认已阅读隐私政策'));
});
test('moderate legal reading fonts and actual legal page contents',()=>{
 a.ok(index.includes('font-size:.9375rem; line-height:1.75; color:var(--ink);'));
 for(const name of ['terms.html','privacy.html']){
  const text=read('formal-output/legal/'+name);const fresh=parseHTML(text).document;
  a.ok(fresh.body.textContent.length>800);
  a.ok(text.includes('font:.9375rem/1.75 var(--font-sans)'));
  a.ok(text.includes('font:700 clamp(1.25rem,2.5vw,1.5rem)'));
 }
});

test('closed product guide has a single off-site README anchor, no new icon links, retained site legal reading links',()=>{
 const d=parseHTML(index).document,guide=parseHTML(read('formal-output/guide.html')).document;
 for(const g of d.querySelectorAll('.home-icon-group'))for(const act of ['open-changelog','open-language','open-settings','open-notifications']){
  a.equal(g.querySelectorAll('button.icon-btn[data-act="'+act+'"]').length,1);a.equal(g.querySelectorAll('a[data-act="'+act+'"]').length,0);
 }
 const links=Array.from(guide.querySelectorAll('a[href]')).map(x=>[x.textContent,x.getAttribute('href')]);
 a.deepEqual(links.filter(x=>/^https?:\/\//.test(x[1])&&new URL(x[1]).origin!=='https://lanzaihua.github.io').map(x=>x[1]),['https://github.com/lanzaihua/lanzaihua.github.io/blob/main/README.md']);
 a.ok(!links.some(x=>x[0]==='CHANGELOG.md'));a.ok(links.some(x=>x[1]==='./legal/terms.html'));a.ok(links.some(x=>x[1]==='./legal/privacy.html'));
});

test('operator and child privacy responsible person are named without disclosure labels; draft UI hides internal metadata',()=>{
 const actual=JSON.parse(source.match(/const notebookLegalDocuments=(\{[^\n]+\});/)[1]);
 a.equal(actual.status,'draft');
 for(const name of ['terms','privacy']){
  const md=read('static-stage/formal-review/docs/legal/'+name+'.md'),html=read('formal-output/legal/'+name+'.html');
  a.ok(!md.includes('公开名称')&&!html.includes('公开名称'));
  a.ok(!md.includes('验收草案')&&!html.includes('验收草案'));
  a.ok(!md.includes('-draft.')&&!html.includes('-draft.'));
 }
 a.ok(source.includes('儿童个人信息保护负责人：澜栽花（lanzaihua）'));
 const {document,window,context}=harness();context.mountNotebookLegalLinks(window,actual);
 for(const link of document.querySelectorAll('#settings > nav button')){
  link.onclick();const d=document.querySelector('.notebook-account-legal-dialog[open]');
  a.equal(d.querySelector('.notebook-account-legal-meta').textContent,'尚未正式生效');
  a.ok(!d.textContent.includes('公开名称')&&!d.textContent.includes('验收草案')&&!d.textContent.includes('-draft.'));
  d.querySelector('.dlg-foot button').onclick();
 }
});

test('legal canonical bundle, compiled frontend, static reading and isolated worker use identical draft content',async()=>{
 const raw=source.match(/const notebookLegalDocuments=(\{.*\});/)[1],bundle=JSON.parse(raw);
 const worker=fs.readFileSync(path.join(__dirname,'closed-worker.bundle.mjs'),'utf8');
 a.ok(worker.includes('var Fn='+raw));a.ok(index.includes('const notebookLegalDocuments='+raw));
 const parseMD=text=>{const parts=text.trim().split('\n\n'),sections=[];for(const x of parts.slice(1)){if(x.startsWith('## '))sections.push({heading:x.replace(/^## \d+\. /,''),paragraphs:[]});else if(x.trim()&&!x.startsWith('>'))sections.at(-1).paragraphs.push(x.trim())}return {title:parts[0].slice(2),sections}};
 for(const k of ['terms','privacy']){a.deepEqual(bundle.documents[k],parseMD(read('static-stage/formal-review/docs/legal/'+k+'.md')));const html=parseHTML(read('formal-output/legal/'+k+'.html')).document;for(const section of bundle.documents[k].sections)for(const p of section.paragraphs)a.ok(html.body.textContent.includes(p),p.slice(0,70));}
 const consent=section(source,'const exact=(o,fields)','// Local candidate. Transport');const ctx=vm.createContext({TextEncoder,crypto:require('node:crypto').webcrypto});vm.runInContext(consent+'\nthis.model=createConsentModel',ctx);
 const calc=k=>require('node:crypto').createHash('sha256').update(JSON.stringify([bundle.version,k,bundle.documents[k].title,bundle.documents[k].sections.map(s=>[s.heading,s.paragraphs])])).digest('hex');
 const model=await ctx.model(bundle,{version:bundle.version,termsSha256:calc('terms'),privacySha256:calc('privacy')});model.set({termsAccepted:true,privacyNoticeRead:true,ageEligible14:true});a.equal(model.ready,false);a.equal(model.receipt(),null);
});
test('mixed region model configuration exact allowlist and consent identity',()=>{
 const conf=read('static-stage/formal-review/src/js/44-ai-config.js'),ctx=vm.createContext({URL,console,JSON,safeStorage:{readPersisted:()=>null,getJSON:()=>null},notebookStorageName:x=>'ownerA:'+x});vm.runInContext(conf,ctx);a.equal(ctx.aiValidateModelCatalog().length,0);a.equal(Object.keys(ctx.AI_PROTOCOL_PRESETS).length,15);a.equal(Object.values(ctx.AI_MODEL_PRESETS).flat().length,115);for(const model of ['zai-glm-5-4','zai-glm-5-3-flash','zai-glm-5-3','deepseek-v4-1-flash-1017']){a.ok(ctx.AI_MODEL_PRESETS.mistral.includes(model));a.equal(ctx.aiDetectModelVendor(model),'mistral');}
 const targets=['https://tokenhub.tencentmaas.com/v1','https://tokenhub.tencentmaas.cn/v1','https://tokenhub-intl.tencentmaas.com/v1','https://tokenhub-intl.tencentmaas.cn/v1'];const ids=new Set();for(const baseUrl of targets){const cfg={protocol:'hunyuan',baseUrl,model:'hy4',keyRevision:'fixture',apiKey:'synthetic-only'};a.ok(ctx.aiHunyuanEndpointId(cfg));a.equal(ctx.aiRelayTarget(cfg),baseUrl+'/chat/completions');ids.add(ctx.aiRelayIdentity(cfg))}a.equal(ids.size,4);a.equal(ctx.aiHunyuanEndpointId({protocol:'hunyuan',baseUrl:targets[0]+'.invalid'}),'');a.equal(ctx.aiModelCanChat('hunyuan','hy3'),false);
});

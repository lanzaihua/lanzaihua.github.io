'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {parseHTML}=require('linkedom');
const {parse}=require('../src/vendor/marked.umd.js');
const REPO='https://github.com/lanzaihua/lanzaihua.github.io';
const allowed=new Set('div p a img h1 h2 h3 h4 h5 h6 b strong em i del s code pre blockquote ol ul li table thead tbody tfoot tr td th br hr details summary sub sup kbd samp dl dt dd span'.split(' '));
const discard=new Set('script style iframe object embed template form input button select textarea svg math link meta'.split(' '));
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=s=>s.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}_ -]/gu,'').replace(/ /g,'-');
function readmeGuide(readme,{ref='main',asset=()=>'',sourceFile='README.md'}={}){
 if(!/^(?:main|[0-9a-f]{40})$/.test(ref))throw Error('Invalid README source ref');
 if(!/^README(?:\.(?:zh-TW|en|fr|de|ja|ko|es|ru|pt))?\.md$/.test(sourceFile))throw Error('Invalid README locale path');
 const source=REPO+'/blob/'+ref+'/'+sourceFile;
 const {document}=parseHTML('<html><body><main></main></body></html>');
 const holder=document.querySelector('main');
 holder.innerHTML=parse(readme.replace(/<!-- locale-links:start -->[\s\S]*?<!-- locale-links:end -->\n\n/,''),{gfm:true,breaks:false});
 const seen=new Map();
 function url(value,image){
  const candidate=(value||'').trim();
  if(!candidate||/[\u0000-\u001f\u007f\\]/.test(candidate)||candidate.startsWith('//'))return '';
  if(candidate.startsWith('#'))return image?'':candidate;
  if(/^https:\/\//i.test(candidate)){
   let absolute;
   try{absolute=new URL(candidate);}catch{return '';}
   if(absolute.username||absolute.password)return '';
   if(image)return '';
   // Keep README text/layout intact without turning every upstream link
   // into a way out of the app. The pinned source link is in the header.
   return absolute.origin==='https://lanzaihua.github.io'?absolute.href:'';
  }
  if(/^[a-z][a-z0-9+.-]*:/i.test(candidate))return '';
  if(image)return asset(candidate);
  // Repository-relative legal sources remain Markdown links in GitHub. In
  // the main-site guide, route only this explicit allowlist to same-site
  // reading pages; never forward an arbitrary path to GitHub or the network.
  const locale=sourceFile.match(/^README\.(zh-TW|en|fr|de|ja|ko|es|ru|pt)\.md$/)?.[1]||'zh-CN';
  const suffix=locale==='zh-CN'?'':'-'+locale;
  const legalLinks={'docs/legal/terms.md':'./legal/terms'+suffix+'.html','docs/legal/privacy.md':'./legal/privacy'+suffix+'.html'};
  if(locale!=='zh-CN')for(const kind of ['terms','privacy'])legalLinks['docs/legal/'+kind+'.'+locale+'.md']='./legal/'+kind+suffix+'.html';
  return Object.prototype.hasOwnProperty.call(legalLinks,candidate)?legalLinks[candidate]:(candidate==='/'?'/':'');
 }
 function node(n){
  if(n.nodeType===3)return escape(n.nodeValue);
  if(n.nodeType!==1)return '';
  const tag=n.localName;
  if(discard.has(tag))return '';
  const child=Array.from(n.childNodes,node).join('');
  if(!allowed.has(tag))return child;
  const attrs={};
  if(tag==='a'){const h=url(n.getAttribute('href'),false);if(h){attrs.href=h;if(/^https:\/\//.test(h))attrs.rel='noopener noreferrer';}}
  if(tag==='img'){
   const alt=n.getAttribute('alt')||'',src=url(n.getAttribute('src'),true);
   if(!src)return alt?'<span>'+escape(alt)+'</span>':'';
   Object.assign(attrs,{src,alt,loading:'lazy',decoding:'async',referrerpolicy:'no-referrer'});
  }
  if(/^h[1-6]$/.test(tag)){
   const key=slug(n.textContent),i=seen.get(key)||0;seen.set(key,i+1);
   if(key)attrs.id=i?key+'-'+i:key;
  }
  const align=n.getAttribute('align');if((tag==='div'||tag==='p')&&['center','right','left'].includes(align))attrs['data-align']=align;
  for(const key of ['width','height','rowspan','colspan','start']){const v=n.getAttribute(key);if(/^\d{1,4}$/.test(v||'')&&['img','td','th','ol'].includes(tag))attrs[key]=v;}
  if(tag==='details'&&n.hasAttribute('open'))attrs.open='';
  const properties=Object.entries(attrs).map(([k,v])=>' '+k+'="'+escape(v)+'"').join('');
  return '<'+tag+properties+'>'+(['img','br','hr'].includes(tag)?'':child+'</'+tag+'>');
 }
 return {body:Array.from(holder.childNodes,node).join(''),source,sha256:crypto.createHash('sha256').update(readme).digest('hex')};
}
function buildReadmeGuide(root,out,ref){
 const assets=new Map(),readme=fs.readFileSync(path.join(root,'README.md'));
 function asset(value){
  const rel=value.replace(/^\.\//,'');
  if(!/^assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(?:png|webp|jpe?g|gif)$/i.test(rel))return '';
  const src=path.resolve(root,rel);
  if(fs.lstatSync(src).isSymbolicLink()||!fs.realpathSync(src).startsWith(fs.realpathSync(path.join(root,'assets'))+path.sep))throw Error('README media outside repository assets');
  const target=rel;
  assets.set(target,src);return './'+target;
 }
 const page=readmeGuide(readme.toString('utf8'),{ref,asset});
 const template=fs.readFileSync(path.join(root,'src','readme-guide.template.html'),'utf8');
 const theme=fs.readFileSync(path.join(root,'src','styles.css'),'utf8').match(/:root\s*\{[^}]+\}/)?.[0];
 if(!theme)throw Error('README guide requires the site theme');

 const output=template.replace('__THEME__',()=>theme).replace('__README_SHA__',page.sha256)
   .replace('__README_SOURCE__',page.source).replace('__GUIDE_TIME_CSP__','').replace('__GUIDE_TIME_SCRIPT__','')
   .replace('__README_HTML__',()=>page.body);
 for(const [name,original] of assets){
  const dest=path.join(out,name);
  fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(original,dest);
 }
 fs.writeFileSync(path.join(out,'guide.html'),output);
 return page;
}
module.exports={readmeGuide,buildReadmeGuide};

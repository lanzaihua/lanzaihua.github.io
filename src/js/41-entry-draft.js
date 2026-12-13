/* Private recovery copy. A draft is not an entry and never enters cloud snapshots. */
var entryDraftFields=['f-code','f-date','f-chapter','f-template','f-points','f-source','f-stars','f-status','f-summary','f-errornote','tn-features','tn-method','tn-skeleton','tn-pitfalls'];
function entryDraftScope(){
  if(window.__NOTEBOOK_LOCAL_WORKSPACE__)return window.__NOTEBOOK_LOCAL_WORKSPACE__.scope||'device';
  var adapter=typeof notebookCloudPilotAvailable==='function'&&notebookCloudPilotAvailable();
  return adapter?.autosyncEnabled&&typeof adapter.draftScope==='function'?adapter.draftScope():'device';
}
function entryDraftRead(key){
  var raw=safeStorage.get(key);
  try{
    var row=JSON.parse(raw);
    return row&&row.v===1&&typeof row.id==='string'&&typeof row.base==='string'&&row.form&&
      Array.isArray(row.form.blocks)&&Array.isArray(row.form.variants)&&Array.isArray(row.form.errors)&&
      Array.isArray(row.form.figures)&&row.form.fields&&typeof row.form.fields==='object'?row:null;
  }catch{return null;}
}
function entryDraftCapture(d){
  var fields={};
  entryDraftFields.forEach(function(id){var e=d.querySelector('#'+id);if(e)fields[id]=e.value;});
  var val=function(n,sel){var e=n.querySelector(sel);return e?e.value:'';};
  return {
    fields:fields,errors:Array.from(d.querySelectorAll('#f-errtypes input:checked'),function(e){return e.value;}),
    blocks:Array.from(d.querySelectorAll('#blockEditors [data-block]'),function(n){return {key:n.dataset.key||'extra',title:val(n,'.b-title'),md:val(n,'.b-md')};}),
    variants:Array.from(d.querySelectorAll('#variantEditors [data-variant]'),function(n){return {title:val(n,'.v-title'),q:val(n,'.v-q'),a:val(n,'.v-a')};}),
    figures:JSON.parse(JSON.stringify(d._newFigures||[])),
    removedFigures:(function(){
      try{
        var original=(d._draft?.attachments||[]).filter(function(a){return a&&a.figure;});
        var retained=JSON.parse(d.querySelector('#f-attachments').value||'[]');
        return original.filter(function(a){return !retained.some(function(b){return b&&b.id===a.id;});}).map(function(a){return a.id;});
      }catch{return [];}
    })()
  };
}
function entryDraftApply(d,form){
  entryDraftFields.forEach(function(id){var e=d.querySelector('#'+id);if(e&&typeof form.fields[id]==='string')e.value=form.fields[id];});
  d.querySelectorAll('#f-errtypes input').forEach(function(e){e.checked=form.errors.includes(e.value);});
  var blocks=d.querySelector('#blockEditors'),variants=d.querySelector('#variantEditors');
  blocks.innerHTML=form.blocks.map(function(b){return blockEditorHtml({key:String(b.key||'extra'),title:String(b.title||''),md:String(b.md||'')});}).join('');
  blocks.querySelectorAll('.b-title').forEach(function(e,i){e.value=String(form.blocks[i].title||'');});
  variants.innerHTML=form.variants.map(function(v){return variantEditorHtml({q:String(v.q||''),a:String(v.a||'')});}).join('');
  variants.querySelectorAll('.v-title').forEach(function(e,i){e.value=String(form.variants[i].title||'');});
  d._newFigures=form.figures;
  var attachments=d.querySelector('#f-attachments');
  if(attachments&&Array.isArray(form.removedFigures)){
    var retained=JSON.parse(attachments.value||'[]');
    attachments.value=JSON.stringify(retained.filter(function(a){return !a.figure||!form.removedFigures.includes(a.id);}));
  }
  if(typeof figureRefreshEditorList==='function')figureRefreshEditorList(d);
}
function entryDraftBind(d){
  if(d._recoveryDraft)d._recoveryDraft.stop();
  var subject=d.dataset.subject,entry=d.dataset.entry;
  if(!['gaodai','shufen','jieji','xijing'].includes(subject)||entry.length>250)return;
  var scope=entryDraftScope();
  if(!scope){
    var notice=document.createElement('div');notice.className='restore-banner';notice.setAttribute('role','status');
    notice.textContent='正在确认云端账号，暂不读取或保存草稿。请先保存当前编辑，或稍后重新打开编辑器。';
    d.querySelector('#editorBody').prepend(notice);return;
  }
  var key='sanke-entry-draft-v1:'+scope+':'+subject+':'+(entry?'edit-'+encodeURIComponent(entry):'new');
  var base=entry?String(d._draft?.updatedAt||d._draft?.createdAt||''):'new';
  var previous=entryDraftRead(key),anchor=entryDraftCapture(d),last=JSON.stringify(anchor),own=null,done=false,applying=false,restored=false;
  var strip=document.createElement('div');strip.className='restore-banner';
  strip.innerHTML='<span role="status" data-entry-draft-status></span> <button type="button" class="btn btn-xs" data-entry-draft-restore hidden>恢复草稿</button> <button type="button" class="btn btn-xs" data-entry-draft-discard hidden>丢弃草稿</button> <button type="button" class="btn btn-xs" data-entry-draft-export hidden>导出这份草稿</button>';
  d.querySelector('#editorBody').prepend(strip);
  var msg=strip.querySelector('[data-entry-draft-status]'),restore=strip.querySelector('[data-entry-draft-restore]'),discard=strip.querySelector('[data-entry-draft-discard]'),exportButton=strip.querySelector('[data-entry-draft-export]');
  function render(text){
    msg.textContent=text;restore.hidden=!previous||previous.base!==base;
    discard.hidden=!previous;exportButton.hidden=!previous;
  }
  var draftScopeChanged=false;
  function ownsDraft(){
    if(entryDraftScope()!==scope)draftScopeChanged=true;
    return !draftScopeChanged;
  }
  function write(){
    if(done||applying)return;
    try{
      if(!ownsDraft()){render('账号范围已变化，本页草稿没有覆盖原有记录。');return;}
      var form=entryDraftCapture(d),serialized=JSON.stringify(form);
      if(serialized===last)return;
      var current=entryDraftRead(key);
      if(previous||current&&current.id!==own){
        if(current)previous=current;
        render('已有一份草稿未处理。请先核对，当前编辑暂未自动保存。');return;
      }
      var row={v:1,id:crypto.randomUUID(),base:base,at:Date.now(),form:form};
      var raw=JSON.stringify(row);
      if(new TextEncoder().encode(raw).length>384*1024){render('草稿太大，最新改动尚未自动保存。请保留页面并手动保存。');return;}
      if(!safeStorage.set(key,raw,{silent:true})){render('本机存储不可写，最新改动尚未自动保存。请保留页面并手动保存。');return;}
      own=row.id;last=serialized;render('草稿已存本机 · 未上传');
    }catch{render('未能自动保存草稿，请保留页面并手动保存。');}
  }
  restore.onclick=function(){
    if(done||!ownsDraft())return;
    var saved=entryDraftRead(key);
    if(!saved||saved.id!==previous?.id||saved.base!==base)return;
    if(JSON.stringify(entryDraftCapture(d))!==last){
      render('编辑器已有新输入。请先备份新输入，再重新打开编辑器恢复。');return;
    }
    applying=true;
    try{
      entryDraftApply(d,saved.form);own=saved.id;previous=null;restored=true;last=JSON.stringify(entryDraftCapture(d));render('已恢复本机草稿，请核对后保存。');
    }catch{render('无法恢复该草稿，原草稿仍保留。');}
    finally{applying=false;}
  };
  exportButton.onclick=function(){
    if(done||!ownsDraft())return;
    var saved=entryDraftRead(key);if(!saved||saved.id!==previous?.id)return;
    var url=URL.createObjectURL(new Blob([JSON.stringify(saved.form,null,2)],{type:'application/json'}));
    var link=document.createElement('a');link.href=url;link.download='错题本机草稿-'+subject+'.json';link.click();
    setTimeout(function(){URL.revokeObjectURL(url);},1000);
  };
  discard.onclick=function(){
    if(done||!ownsDraft())return;
    var saved=entryDraftRead(key);
    if(!saved||saved.id!==previous?.id)return;
    confirmDialog('丢弃本机草稿？','只删除这份未保存的草稿，不会改动已保存的错题。',function(){
      if(done||!ownsDraft()||entryDraftRead(key)?.id!==saved.id)return;
      safeStorage.remove(key);
      if(entryDraftRead(key)?.id===saved.id){render('未能丢弃草稿。');return;}
      previous=null;own=null;render('已丢弃原草稿；新的编辑会继续自动保存。');write();
    },true);
  };
  function writeOnHidden(){if(document.hidden)write();}
  function stop(){done=true;observer.disconnect();d.removeEventListener('input',write);d.removeEventListener('change',write);
    d.removeEventListener('close',close);window.removeEventListener('pagehide',write);document.removeEventListener('visibilitychange',writeOnHidden);}
  function close(){write();stop();}
  var observer=new MutationObserver(write);
  ['#blockEditors','#variantEditors','#f-figures-list'].forEach(function(sel){var el=d.querySelector(sel);if(el)observer.observe(el,{childList:true,subtree:false});});
  d.addEventListener('input',write);d.addEventListener('change',write);d.addEventListener('close',close);
  window.addEventListener('pagehide',write);document.addEventListener('visibilitychange',writeOnHidden);
  d._recoveryDraft={stop:stop,invalidateForWorkspaceChange:function(){draftScopeChanged=true;},scopeChanged:function(){return !ownsDraft();},mayCommit:function(){
    if(done||!ownsDraft())return false;
    if(!restored||!entry)return true;
    var latest=findEntry(subject,entry), disk=safeStorage.get(STORAGE_KEY);
    if(!latest||String(latest.updatedAt||latest.createdAt||'')!==base)return false;
    if(disk&&lastWrittenRaw!==null&&disk!==lastWrittenRaw)return false;
    return true;
  },saved:function(confirmed){
    stop();
    Promise.resolve(confirmed).then(function(ok){if(ok&&own&&ownsDraft()&&entryDraftRead(key)?.id===own)safeStorage.remove(key);}).catch(function(){});
  }};
  render(previous?(previous.base===base?'找到这道题的未保存草稿，可选择恢复。':'原题已更新，旧草稿不会覆盖新版。'):'未提交的编辑会自动保留在本机。');
}

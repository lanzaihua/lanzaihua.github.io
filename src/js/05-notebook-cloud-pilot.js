/* 云端账号与同步界面：普通 Pages 构建排除，显式试点和正式发布候选构建包含。 */
function notebookCloudPilotAvailable() {
  var a=window.__NOTEBOOK_CLOUD_MIGRATION__;
  return PAGES && a && a.enabled===true && a.frontendOrigin===location.origin &&
    /^[a-z0-9-]{1,40}$/.test(a.rollout||'') && typeof a.hasSession==='function' &&
    typeof a.beginAuth==='function' && typeof a.previewTarget==='function' &&
    typeof a.commitImport==='function' && typeof a.getState==='function' && typeof a.saveState==='function' ? a : null;
}
function notebookPilotSnapshot(value) {
  var result={};
  var names=['version','entries','notes','noteBooks','knowledgeNotes','kbSeeded','userTemplates','userBank',
    'bankPracticeHistory','finalExam','difficultyVersion','chapterOrderVersion','chapterValueVersion'];
  names.forEach(function(k){if(Object.hasOwn(value,k))result[k]=value[k];});
  if(!result.entries || typeof result.entries!=='object' || Array.isArray(result.entries)) throw Error('local notebook unavailable');
  result.prefs={};
  ['theme','userName','lang','finalSection','reviewScope','reviewGoal'].forEach(function(k){
    var v=value.prefs&&value.prefs[k];if(['string','number','boolean'].includes(typeof v))result.prefs[k]=v;
  });
  return JSON.stringify(result,function(k,v){
    return /^(apikey|accesstoken|refreshtoken|idtoken|dshtoken|synctoken|ownertoken|authorization|password|secret|token|sessiontoken|clientsecret|credentials|cookie|setcookie|codeverifier)$/i.test(k.replace(/[^a-z]/gi,''))?undefined:v;
  });
}
function notebookPilotCounts(s) {
  function len(a){return Array.isArray(a)?a.length:0;}
  function subjects(x){return ['gaodai','shufen','jieji','xijing'].reduce(function(n,k){return n+len(x&&x[k]);},0);}
  var exam=s.finalExam||{};
  return {entries:subjects(s.entries),notes:len(s.notes)+subjects(s.notes)+len(s.noteBooks)+
      (Array.isArray(s.knowledgeNotes)?s.knowledgeNotes.filter(function(n){
        return n&&(!['kb-welcome','kb-review','kb-formula'].includes(n.id)||n.createdAt!==n.updatedAt);
      }).length:0),
    library:subjects(s.userTemplates)+subjects(s.userBank),
    practice:s.bankPracticeHistory?Object.values(s.bankPracticeHistory).reduce(function(n,v){return n+len(v);},0):0,
    exams:len(exam.papers)+len(exam.examHistory)+len(exam.items)+(exam.mock?1:0)+(exam.date?1:0)+
      Object.values(exam.done||{}).filter(Boolean).length};
}
function notebookPilotHasLocal(){return Object.values(notebookPilotCounts(state)).some(Boolean);}
function notebookPilotDialog(kind,title,html) {
  if(document.querySelector('[data-notebook-pilot="'+kind+'"]'))return null;
  var d=document.createElement('dialog');
  d.dataset.notebookPilot=kind;
  d.setAttribute('aria-labelledby','notebook-pilot-title-'+kind);
  d.innerHTML='<div class="dlg-head"><h2 id="notebook-pilot-title-'+kind+'" tabindex="-1">'+title+'</h2></div>'+html;
  d.addEventListener('close',function(){
    d.remove();
    if(window.__NOTEBOOK_ISOLATED_PREVIEW__ && typeof scheduleApiWelcome==='function')scheduleApiWelcome();
  });
  document.body.append(d);
  d.showModal();
  d.querySelector('h2').focus();
  return d;
}
function notebookAccountRequestHint(error,fallback){
  if(error?.code==='notebook_account_unreachable'||error?.message==='account changes require a connection')
    return '当前网络连不上账号服务。可继续使用本机，网络恢复后再试。本机资料未移动。';
  if(error?.status===404||error?.status===503||error?.message==='native_registration_not_configured')
    return '账号入口暂不可用。本机资料未移动。';
  return fallback;
}
async function bootNotebookCloudPilot() {
  // Public recipient routes never prompt for a notebook account or read its workspace.
  if (state.activeView==='share') return;
  var a=notebookCloudPilotAvailable();
  if(!a)return;
  if(a.autosyncEnabled&&typeof a.resolveDraftScope==='function')await a.resolveDraftScope();
  var bindingError=a.takeAccountReturnError?.();
  if(bindingError){
    await notebookCloudBindings(bindingError==='wrong-account'?'登录的不是所选账号，未打开任何云端资料。':'暂时无法核对所选账号，请重新登录。');
    return;
  }
  var ws=window.__NOTEBOOK_LOCAL_WORKSPACE__;
  if(ws&&ws.scope&&!await a.hasSession()){notebookAutoNotify(navigator.onLine?'login':'offline');return;}
  var bindingReturn=a.takeBindingReturn?.();
  var resumed=a.autosyncEnabled&&await notebookAutoResume(a);
  if(bindingReturn){await notebookCloudBindings();return;}
  if(resumed){
    if(typeof a.takeAuthenticatedReturn==='function')a.takeAuthenticatedReturn();
    if(typeof a.takeWorkspaceReturn==='function')a.takeWorkspaceReturn();
    return;
  }
  if(typeof a.takeAuthenticatedReturn==='function'&&a.takeAuthenticatedReturn()) {
    if(ws?.scope&&!notebookPilotHasLocal())await notebookGuestCopyDialog(true);
    else await notebookCloudPilotPreview(a);
    return;
  }
  if(typeof a.takeWorkspaceReturn==='function'&&a.takeWorkspaceReturn()) { if(a.autosyncEnabled)await notebookAutoSettings();else notebookCloudPilotOpen(true);return; }
  if(a.onboardingEnabled!==true||await a.hasSession()||state.activeView==='share'||document.querySelector('dialog[open]')||
      (typeof examAccessLocked==='function'&&examAccessLocked()))return;
  var key='sanke-notebook-onboarding:'+a.rollout;
  if(safeStorage.get(key))return;
  var old=notebookPilotHasLocal();
  var d=notebookPilotDialog('onboarding','要开启跨设备同步吗？',
    '<div class="dlg-body"><p>'+(a.registrationEnabled!==true?'已有账号可登录，也可以继续本机使用。':'新用户可选择「注册账号」，填写用户名并设置密码。')+'</p>'+
    '<p><strong>使用账号：</strong>跨设备同步已保存的错题、笔记和复习进度，换设备登录即可继续。</p>'+
    '<p><strong>继续本机：</strong>无需注册，只在当前浏览器保存；清除浏览器数据可能丢失资料，建议先导出备份。</p>'+
    (old?'<p>不会自动上传旧资料。登录后你可以先预览，再决定是否导入。</p>':'')+
    '<p role="status" data-error hidden>暂时无法登录，本机资料没有变化。</p></div>'+
    '<div class="dlg-foot" style="flex-wrap:wrap">'+(a.registrationEnabled!==true?'':'<button class="btn" data-mode="register">注册账号</button>')+
    '<button class="btn" data-mode="login">登录已有账号</button><button class="btn" data-mode="guest">继续本机</button>'+
    '<button class="btn" data-mode="close" aria-label="关闭介绍">关闭</button></div>');
  if(!d)return;
  safeStorage.set(key,'1',{silent:true});
  var busy=false;
  d.addEventListener('cancel',function(e){if(busy)e.preventDefault();});
  d.querySelectorAll('[data-mode]').forEach(function(b){
    b.onclick=async function(){
      if(busy)return;
      var mode=b.dataset.mode;
      if(mode==='guest'||mode==='close'){d.close();return;}
      busy=true;
      try{
        var result=await a.beginAuth({mode:mode,intent:old?'legacy-import-preview':'cloud-workspace'});
        if(result&&result.authenticated){d.close();if(old)await notebookCloudPilotPreview(a);else notebookCloudPilotOpen(true);}
      }catch(error){
        var notice=d.querySelector('[data-error]');
        notice.textContent=notebookAccountRequestHint(error,mode==='register'?'暂时无法打开注册，本机资料没有变化。':'暂时无法登录，本机资料没有变化。');
        notice.hidden=false;
      }
      finally{busy=false;}
    };
  });
}
// Read the guest workspace without mounting it, creating a database, or modifying it.
function notebookReadOtherIdb(name){
  if(!storageIdbSupported())return Promise.resolve(null);
  return new Promise(function(resolve,reject){
    var missing=false, req=indexedDB.open(name);
    req.onupgradeneeded=function(event){missing=event.oldVersion===0;req.transaction.abort();};
    req.onerror=function(){if(missing)resolve(null);else reject(Error('访客资料无法读取'));};
    req.onblocked=function(){reject(Error('访客资料正在使用'));};
    req.onsuccess=function(){
      var db=req.result;
      if(!db.objectStoreNames.contains(IDB_STORE)){db.close();reject(Error('资料存储结构不完整'));return;}
      try{
        var tx=db.transaction(IDB_STORE,'readonly'), row=tx.objectStore(IDB_STORE).get(IDB_KEY);
        tx.oncomplete=function(){db.close();resolve(row.result||null);};
        tx.onabort=tx.onerror=function(){db.close();reject(Error('访客资料无法读取'));};
      }catch(e){db.close();reject(e);}
    };
  });
}
function notebookGuestRaw(raw){
  if(raw==null)return null;
  if(typeof raw!=='string')throw Error('本机资料格式不正确');
  var value=JSON.parse(raw);
  if(!stateCollectionsIntact(value))throw Error('本机资料格式不正确');
  return {raw:raw,value:value,rev:Number(value.rev)||0};
}
async function notebookGuestSnapshot(ws){
  var key=ws.guestName('sanke-cuotiben-v1'), name=ws.guestName('sanke-cuotiben-store'), metaKey=ws.guestName('sanke-cuotiben-meta-v2');
  if(!key||!name||!metaKey)return null;
  var rec=await notebookReadOtherIdb(name);
  // Ownership can change in another tab while IndexedDB is opening.
  if(key!==ws.guestName('sanke-cuotiben-v1')||name!==ws.guestName('sanke-cuotiben-store'))throw Error('访客资料归属已变化');
  var mirror=notebookGuestRaw(safeStorage.readPersisted(key)),disk=rec?notebookGuestRaw(rec.raw):null;
  var meta=JSON.parse(safeStorage.readPersisted(metaKey));
  var best=mirror&&(!disk||mirror.rev>=disk.rev)?mirror:disk;
  if(meta?.backend==='idb'&&(!best||Number(meta.rev)>best.rev))throw Error('访客资料尚未完整保存');
  if(!best)return null;
  var clean=JSON.parse(notebookAutoCopy(best.value));
  return {raw:best.raw, value:clean, counts:notebookPilotCounts(clean)};
}
async function notebookGuestCopyDialog(silent){
  var ws=window.__NOTEBOOK_LOCAL_WORKSPACE__,a=notebookCloudPilotAvailable();
  if(!ws?.scope||!a){if(!silent)toast('请先登录目标账号。');return;}
  var src, baseline, baselineDisk;
  function eligible(){
    return !storageUnsaved&&!storageRecoveryBlocked&&!notebookPilotHasLocal()&&!notebookAutoRead(a);
  }
  async function verify(){
    if(!eligible())throw Error('目标工作区已有资料或已开启同步，没有覆盖。');
    var meta=await a.previewTarget();
    if(meta.syncScope!==ws.scope||meta.rev!==0||meta.hasCloudState)throw Error('目标账号已有云端资料或登录已变化，没有覆盖。');
    if(!eligible())throw Error('目标工作区有新改动，没有覆盖。');
    var targetLs=notebookGuestRaw(safeStorage.readPersisted(STORAGE_KEY));
    var targetIdb=storageIdbSupported()?await storageIdbGet():null;
    var targetDisk=targetIdb?notebookGuestRaw(targetIdb.raw):null;
    if([targetLs,targetDisk].some(function(x){return x&&Object.values(notebookPilotCounts(x.value)).some(Boolean);}))
      throw Error('目标工作区已有本机资料，没有覆盖。');
    return [targetLs?.raw||null,targetDisk?.raw||null];
  }
  try{
    await idbWriteChain;
    baselineDisk=await verify();
    baseline=notebookAutoCopy(state);
    src=await notebookGuestSnapshot(ws);
    if(!src||!Object.values(src.counts).some(Boolean)){if(!silent)toast('没有可复制的访客学习资料。');return;}
  }catch(e){if(!silent)toast(e.message||'无法安全复制访客资料。');return;}
  var d=notebookPilotDialog('guest-copy','复制本浏览器的旧学习资料',
    '<div class="dlg-body"><p data-source-count></p><p>原访客资料保留，复制内容只写入当前账号的本机工作区。不会上传，也不包含密码、AI 密钥或未保存的草稿。</p><p data-copy-status role="status"></p></div>'+
    '<div class="dlg-foot"><button class="btn" type="button" data-copy-close>暂不复制</button><button class="btn btn-primary" type="button" data-copy-confirm>确认复制到本机</button></div>');
  if(!d)return;
  var c=src.counts, report=d.querySelector('[data-copy-status]'),go=d.querySelector('[data-copy-confirm]'),close=d.querySelector('[data-copy-close]'), busy=false;
  d.querySelector('[data-source-count]').textContent='错题 '+c.entries+' 条、笔记 '+c.notes+' 项、题库与模板 '+c.library+' 项、练习 '+c.practice+' 项、考试或复习 '+c.exams+' 项。';
  close.onclick=function(){if(!busy)d.close();};
  d.addEventListener('cancel',function(e){if(busy)e.preventDefault();});
  go.onclick=async function(){
    if(busy||go.disabled)return;
    busy=true;go.disabled=true;close.disabled=true;
    try{
      var newest=await notebookGuestSnapshot(ws);
      var actual=await verify();
      if(!eligible()||notebookAutoCopy(state)!==baseline||JSON.stringify(actual)!==JSON.stringify(baselineDisk)||
         !newest||newest.raw!==src.raw)throw Error('源资料或目标工作区有新改动，请关闭后重新预览。');
      if(!notebookAutoApply(newest.value)||!await lastLocalSaveConfirmed)throw Error('无法确认本机保存；原访客资料仍保留。');
      report.textContent='已复制到此账号的本机工作区，未上传云端。';
      close.textContent='关闭';
    }catch(e){report.textContent=e.message||'未确认复制，原访客资料仍保留。';}
    finally{busy=false;close.disabled=false;}
  };
}
async function notebookCloudPilotImport() {
  var a=notebookCloudPilotAvailable();
  if(!a||!notebookPilotHasLocal())return;
  try{
    if(await a.hasSession())return notebookCloudPilotPreview(a);
    var reply=await a.beginAuth({mode:'login',intent:'legacy-import-preview'});
    if(reply&&reply.authenticated)await notebookCloudPilotPreview(a);
  }catch{toast('暂时无法打开云端导入，本机资料不变。');}
}
async function notebookCloudPilotPreview(a) {
  try{
    if(!notebookPilotHasLocal())return false;
    var payload=notebookPilotSnapshot(state),target=await a.previewTarget();
    var auto=a.autosyncEnabled===true&&notebookAutoAvailable()&&notebookAutoValidScope(target.syncScope);
    var d=notebookPilotDialog('import','预览旧资料导入',
      '<div class="dlg-body"><p data-account></p><p data-summary></p><p role="status" data-state>只在你确认后上传，本机原件保留。'+(auto?'确认后，之后保存的学习资料会自动同步；可在设置关闭。':'')+'</p></div>'+
      '<div class="dlg-foot"><button class="btn" data-close>保留本机并关闭</button>'+
      '<button class="btn btn-primary" data-submit>'+(auto?'确认导入并开启自动同步':'确认导入云端')+'</button></div>');
    if(!d)return false;
    d.querySelector('[data-account]').textContent='目标：'+String(target.accountLabel||'当前账号');
    var c=notebookPilotCounts(state);
    d.querySelector('[data-summary]').textContent='错题 '+c.entries+' 条、笔记 '+c.notes+' 项、题库/模板 '+c.library+' 项、练习 '+c.practice+' 项、考试/复习 '+c.exams+' 项。';
    var button=d.querySelector('[data-submit]'),status=d.querySelector('[data-state]'),p=null,busy=false;
    var binding=auto&&notebookAutoRead(a);
    if((binding&&binding.scope!==target.syncScope)||(auto&&notebookAutoOwner(a)!==null&&notebookAutoOwner(a)!==target.syncScope)){button.disabled=true;status.textContent='本机已绑定其他账号，未上传任何资料。';}
    else if(target.rev!==0||target.hasCloudState){button.disabled=true;status.textContent='已有云端记录，不会覆盖。';}
    d.querySelector('[data-close]').onclick=function(){if(!busy)d.close();};
    d.addEventListener('cancel',function(e){if(busy)e.preventDefault();});
    button.onclick=async function(){
      if(busy || button.disabled)return;
      if(auto&&!notebookAutoPinOwner(a,target.syncScope)){button.disabled=true;status.textContent='无法验证本机资料所属账号，未上传。';return;}
      if(notebookPilotSnapshot(state)!==payload){button.disabled=true;status.textContent='本机记录已变化，请重新预览。';return;}
      if(a.maxSnapshotBytes&&new TextEncoder().encode(payload).length>a.maxSnapshotBytes){
        status.textContent='超过云端单次同步上限（约 6 MiB），没有上传。本机资料仍保留，可在数据管理中导出备份。';return;
      }
      p=p||{baseRev:0,writeId:crypto.randomUUID(),state:JSON.parse(payload)};
      if(new TextEncoder().encode(JSON.stringify(p)).length>24*1024*1024){button.disabled=true;status.textContent='超过 24 MiB，请先备份。';return;}
      busy=true;button.disabled=true;status.textContent='等待云端确认…';
      try{
        var ack=await a.commitImport(p);
        if(!ack||ack.rev!==1||ack.writeId!==p.writeId)throw Error('unconfirmed');
        status.textContent='云端已确认导入，本机原件仍保留。';
        if(auto){
          var outcome=await notebookAutoController(a).open({confirmed:true,imported:{rev:ack.rev,raw:payload}});
          if(outcome==='ready'||outcome==='pending'){status.textContent+=' 自动同步已开启。';notebookAutoSchedule();}
          else status.textContent+=' 自动同步尚未开启，可在设置中核对。';
        }
      }catch(e){
        if(e?.status===413)status.textContent='超过云端单次同步上限，未覆盖资料。本机原件仍保留，可在数据管理中导出。';
        else if([401,403,409].includes(e&&e.status))status.textContent='账号或云端版本已变化，未覆盖资料。请重新预览。';
        else{status.textContent='未收到成功确认，本机原件仍保留，可用同一次提交重试。';button.disabled=false;}
      }finally{busy=false;}
    };
    return true;
  }catch{toast('无法预览云端资料，未上传本机资料。');return false;}
}

function notebookCloudPilotOpen(returning) {
  var a=notebookCloudPilotAvailable();
  if(!a)return;
  var d=notebookPilotDialog('workspace','云端学习工作区',
    '<div class="dlg-body"><p>单独编辑云端资料，不会读取或覆盖本机草稿。</p><p role="status" data-ws-state>先读取云端版本，再编辑。</p>'+
    '<div data-ws-fields hidden><label>类型 <select data-ws-domain><option value="entry">错题</option><option value="note">知识笔记</option><option value="exam">模拟考文字作答</option></select></label>'+
    '<div data-ws-entry-panel><label>学科 <select data-ws-subject><option value="gaodai">高等代数</option><option value="shufen">数学分析</option><option value="jieji">解析几何</option><option value="xijing">西方经济学</option></select></label></div>'+
    '<label>记录 <select data-ws-record></select></label> <button data-ws-new class="btn btn-xs">新建</button><br>'+
    '<label data-ws-title-row hidden>标题 <input data-ws-title maxlength="300"></label>'+
    '<label>正文或摘要 <textarea data-ws-text rows="6" maxlength="200000"></textarea></label></div>'+
    '<div data-ws-conflict hidden><h3>比较冲突内容</h3><label>本次草稿<textarea data-ws-mine readonly></textarea></label>'+
    '<label>当前云端<textarea data-ws-remote readonly></textarea></label><button data-ws-reload class="btn">放弃本次草稿并读取云端</button></div></div>'+
    '<div data-ws-restore-review hidden class="dlg-body"><p data-ws-restore-info></p>'+
    '<button type="button" class="btn" data-ws-restore-cancel>取消</button> '+
    '<button type="button" class="btn btn-primary" data-ws-restore-confirm>确认恢复</button></div>'+
    '<div class="dlg-foot" style="flex-wrap:wrap"><button class="btn" data-ws-close>关闭</button><button class="btn" data-ws-export hidden>导出未保存草稿</button>'+
    '<button class="btn" data-ws-discard hidden>放弃草稿并关闭</button><button class="btn btn-primary" data-ws-open>读取云端并启用编辑</button>'+
    '<button class="btn btn-primary" data-ws-save hidden>保存到云端</button><button type="button" class="btn" data-ws-restore hidden>恢复上一个云端版本</button><button type="button" class="btn" data-ws-vault hidden>云端 API 密钥</button></div>');
  if(!d)return;
  function ui(k){return d.querySelector('[data-ws-'+k+']');}
  function msg(m){ui('state').textContent=m;}
  function newSession(){
    return window.createCloudEditSession(a,{normalizeSnapshot:notebookPilotSnapshot,mergeOnConflict:window.mergeNotebookTypedDomains});
  }
  var s=newSession(),draft,rowId='',lastChange,loading=false,oversize=false,restoreBusy=false,restorePlan=null,restoreSent=false,restoreAvailable=false;
  var canRestore=typeof a.previewRestore==='function'&&typeof a.restorePrevious==='function';
  var stateName=function(){return s.status().status;};
  function activeMock(value){
    var m=value&&value.finalExam&&value.finalExam.mock;
    return m&&m.status==='active'&&Date.parse(m.endsAt)>Date.now()&&Array.isArray(m.questions)?m:null;
  }
  function getRows(value){
    switch(ui('domain').value){
      case 'note':return Array.isArray(value.knowledgeNotes)?value.knowledgeNotes:[];
      case 'exam':
        var m=activeMock(value);
        return m?m.questions.filter(function(q){return q&&q.type!=='choice'&&typeof q.id==='string'&&
          !['__proto__','prototype','constructor'].includes(q.id);}):[];
      default:return value.entries[ui('subject').value]||[];
    }
  }
  function editorValue(value,item,field){
    if(!item)return '';
    var mode=ui('domain').value;
    if(mode==='exam'){
      var m=activeMock(value);
      return m&&m.answers&&Object.hasOwn(m.answers,item.id)?String(m.answers[item.id].text||''):'';
    }
    return String(item[field]===undefined?(mode==='entry'?item.title||'':''):item[field]);
  }
  function draw(){
    if(!draft)return;
    var mode=ui('domain').value,rows=getRows(draft).filter(function(x){return x&&typeof x.id==='string';});
    ui('entry-panel').hidden=mode!=='entry';
    ui('title-row').hidden=mode!=='note';
    ui('new').hidden=mode==='exam';
    var record=ui('record');
    record.replaceChildren();
    rows.forEach(function(row,index){ var opt=document.createElement('option');opt.value=row.id;
      opt.textContent=(mode==='exam'?'文字题 '+(index+1):String(row.title||row.summary||'未命名记录')).slice(0,80);record.append(opt); });
    if(rows.some(function(row){return row.id===rowId;}))record.value=rowId;
    rowId=record.value;
    var row=rows.find(function(x){return x.id===rowId;});
    ui('title').value=mode==='note'?editorValue(draft,row,'title'):'';
    ui('text').value=editorValue(draft,row,mode==='note'?'body':mode==='exam'?'text':'summary');
    reflect();
  }
  function reflect(){
    var state=stateName(),locked=restoreBusy||!!restorePlan||state==='saving'||state==='conflict'||state==='relogin-required'||state==='too-large';
    ['domain','subject','record','new','title','text'].forEach(function(k){
      ui(k).disabled=locked||(!rowId&&['record','title','text'].includes(k));
    });
    ui('save').hidden=!draft;ui('save').disabled=locked||state!=='unsaved'||oversize;
    ui('restore').hidden=!draft||!restoreAvailable;
    ui('restore').disabled=locked||oversize||state!=='clean';
    ui('close').disabled=restoreBusy||!!restorePlan&&restoreSent;
    ui('export').hidden=!oversize&&!['saving','unsaved','conflict','relogin-required','too-large'].includes(state);
    ui('discard').hidden=ui('export').hidden||state==='saving';
  }
  function stage(){
    try{if(a.maxSnapshotBytes&&new TextEncoder().encode(notebookPilotSnapshot(draft)).length>a.maxSnapshotBytes)throw Error('too_large');s.stage(draft);oversize=false;msg('草稿尚未保存到云端。');}
    catch{oversize=true;msg('草稿超出上传能力，可以先导出。');}
    reflect();
  }
  async function load(auth){
    if(loading||draft||!d.open)return;
    loading=true;ui('open').disabled=true;msg('正在读取云端…');
    try{
      var result;
      try{result=await s.open();}
      catch(e){
        if(!auth||e.status!==401)throw e;
        var reply=await a.beginAuth({mode:'login',intent:'cloud-workspace'});
        if(!reply||!reply.authenticated)return;
        result=await s.open();
      }
      if(!d.open)return;
      draft=result.state;
      ui('open').hidden=true;ui('fields').hidden=false;ui('conflict').hidden=true;
      msg('已读取云端版本 '+result.status.revision+'。');draw();
      if(canRestore){
        try{var info=await a.previewRestore();restoreAvailable=Number.isSafeInteger(info.previousRev)&&info.previousRev>0;}
        catch{restoreAvailable=false;}
        if(d.open)reflect();
      }
    }catch{msg('未读取到云端记录，编辑未启用。');}
    finally{loading=false;ui('open').disabled=false;}
  }
  function change(field){
    if(!draft||restoreBusy||restorePlan)return;
    var mode=ui('domain').value,row=getRows(draft).find(function(x){return x.id===rowId;});
    if(!row)return;
    var value=ui(field).value,source=field==='title'?'title':mode==='note'?'body':mode==='exam'?'text':'summary';
    if(mode==='exam'){
      var m=activeMock(draft);
      if(!m)return;
      if(!m.answers)m.answers={};
      if(!Object.hasOwn(m.answers,rowId))m.answers[rowId]={choice:'',text:'',draw:'',mode:'text',canvasH:340,tool:'pen',penW:2.4,eraserW:22};
      m.answers[rowId].text=value;
    }else{row[source]=value;row.updatedAt=new Date().toISOString();}
    lastChange={mode:mode,id:rowId,subject:ui('subject').value,field:source,value:value};
    stage();
  }
  function showConflict(){
    var r=s.conflictVersion(),c=lastChange;
    if(!r||!c)return;
    var row;
    if(c.mode==='entry')row=(r.entries[c.subject]||[]).find(function(x){return x.id===c.id;});
    if(c.mode==='note')row=(r.knowledgeNotes||[]).find(function(x){return x.id===c.id;});
    if(c.mode==='exam'){var m=activeMock(r);row=m&&m.answers&&m.answers[c.id];}
    ui('mine').value=c.value;ui('remote').value=row?String(row[c.field]||''):'（对应内容不存在）';
    ui('conflict').hidden=false;
  }
  ui('vault').hidden=!a.vault;
  ui('vault').onclick=async function(){
    if(restoreBusy||restorePlan)return;
    try{if(await a.hasSession())await notebookCloudVaultOpen(a.vault);else msg('请先登录账号，再打开密钥设置。');}
    catch{msg('暂时无法打开密钥设置。');}
  };
  ui('open').onclick=function(){return load(true);};
  ['domain','subject'].forEach(function(k){ui(k).onchange=function(){rowId='';draw();};});
  ui('record').onchange=function(){rowId=ui('record').value;draw();};
  ui('title').oninput=function(){change('title');};
  ui('text').oninput=function(){change('text');};
  ui('new').onclick=function(){
    if(!draft||restoreBusy||restorePlan)return;
    var mode=ui('domain').value,now=new Date().toISOString(),rows;
    if(mode==='note'){
      if(!Array.isArray(draft.knowledgeNotes))draft.knowledgeNotes=[];
      rows=draft.knowledgeNotes;rowId='kb-'+crypto.randomUUID();
      rows.push({id:rowId,title:'未命名笔记',body:'',createdAt:now,updatedAt:now});
    }else if(mode==='entry'){
      var sid=ui('subject').value;
      if(!Array.isArray(draft.entries[sid]))draft.entries[sid]=[];
      rowId='cloud-'+crypto.randomUUID();
      draft.entries[sid].push({id:rowId,subject:sid,summary:'',status:'unmastered',blocks:[],review:{},createdAt:now,updatedAt:now});
    }else return;
    draw();stage();
  };
  ui('save').onclick=async function(){
    if(restoreBusy||restorePlan)return;
    msg('正在等待云端确认…');
    var saving=s.flush();reflect();var result;
    try{result=await saving;}catch{msg('保存未确认。可导出草稿。');reflect();return;}
    if(!d.open)return;
    if(result.status==='clean'){
      draft=s.currentState();draw();
      msg(result.outcome==='verified-existing'?'已核对云端：改动已存在，未重复写入。':
        result.outcome==='receipt-refreshed'?'本次改动已确认，并已读取更新的云端版本 '+result.revision+'。':
        result.outcome==='saved-refresh-pending'?'本次改动已保存；暂未能读取其他设备的更新。':
        '已保存到云端，版本 '+result.revision+'。');
    }else if(result.status==='conflict'){msg('云端已有不同改动，未覆盖任何版本。可比较并导出草稿。');showConflict();}
    else if(result.status==='too-large')msg('超过云端单次同步上限，未覆盖任何版本。草稿可导出。');
    else if(result.status==='relogin-required')msg('会话已失效，未确认保存，请先导出草稿。');
    else msg('尚未收到保存确认；草稿保留，可重试。');
    reflect();
  };
  ui('export').onclick=function(){
    var out=oversize?JSON.parse(notebookPilotSnapshot(draft)):s.exportUncommitted();
    if(!out)return;
    var url=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'})),link=document.createElement('a');
    link.href=url;link.download='云端未保存草稿.json';link.click();setTimeout(function(){URL.revokeObjectURL(url);},1000);
  };
  ui('reload').onclick=function(){
    if(stateName()!=='conflict'||!window.confirm('明确放弃全部未保存草稿，只重新读取当前云端？'))return;
    s.close({discard:true});s=newSession();draft=null;lastChange=null;oversize=false;
    ui('fields').hidden=true;ui('conflict').hidden=true;reflect();load(false);
  };
  function resetRestore(){
    restorePlan=null;restoreSent=false;ui('restore-review').hidden=true;
    ui('restore-cancel').hidden=false;
    ui('restore-confirm').textContent='确认恢复';reflect();
  }
  async function rereadAfterRestore(message){
    s.close({discard:true});s=newSession();draft=null;rowId='';lastChange=null;
    ui('fields').hidden=true;ui('open').hidden=false;restoreAvailable=false;resetRestore();
    await load(false);
    if(d.open)msg(draft?message:message+' 请重新读取云端。');
  }
  ui('restore').onclick=async function(){
    if(!canRestore||!draft||oversize||stateName()!=='clean'||restoreBusy||restorePlan)return;
    restoreBusy=true;reflect();
    try{
      var info=await a.previewRestore(),current=s.status().revision;
      if(!d.open)return;
      if(info.rev!==current){
        await rereadAfterRestore('另一台设备已更新云端，未发起恢复。请核对后重新选择。');return;
      }
      if(!Number.isSafeInteger(info.previousRev)||info.previousRev<1||info.previousRev>=info.rev){
        restoreAvailable=false;msg('当前没有可恢复的上一版本。');return;
      }
      restorePlan={baseRev:info.rev,restoreRev:info.previousRev,writeId:crypto.randomUUID()};
      ui('restore-info').textContent='将版本 '+info.previousRev+' 恢复为最新版本。当前版本 '+info.rev+' 会保留为上一版本，本机资料不受影响。';
      ui('restore-review').hidden=false;
    }catch{msg('暂时无法核对可恢复版本，未发起恢复。');}
    finally{restoreBusy=false;reflect();}
  };
  ui('restore-cancel').onclick=function(){if(!restoreBusy&&!restoreSent)resetRestore();};
  ui('restore-confirm').onclick=async function(){
    if(!restorePlan||restoreBusy||oversize||stateName()!=='clean')return;
    restoreBusy=true;restoreSent=true;reflect();
    ui('restore-confirm').disabled=true;ui('restore-cancel').hidden=true;
    msg('正在等待云端恢复回执…');
    try{
      var ack=await a.restorePrevious(restorePlan);
      if(ack?.writeId!==restorePlan.writeId||ack.rev!==restorePlan.baseRev+1)throw Error('unconfirmed receipt');
      await rereadAfterRestore('云端已确认恢复为版本 '+ack.rev+'，并保留恢复前的版本。');
    }catch(e){
      if(e?.status===409){await rereadAfterRestore('云端版本已变化，本次恢复没有执行。请核对后重试。');}
      else if(e?.status===401||e?.status===403){
        resetRestore();restoreAvailable=false;
        msg('会话已失效或没有权限，无法确认恢复结果。请重新登录后读取云端。');
      }else{msg('尚未收到恢复回执。重试会沿用同一请求，不会重复恢复。');ui('restore-confirm').textContent='核对并重试';}
    }finally{restoreBusy=false;ui('restore-confirm').disabled=false;reflect();}
  };
  function couldClose(){return !restoreBusy&&!restoreSent&&!oversize&&s.close();}
  ui('close').onclick=function(){if(couldClose())d.close();else msg('请先保存、导出或明确放弃草稿。');};
  ui('discard').onclick=function(){s.close({discard:true});d.close();};
  d.addEventListener('cancel',function(e){if(!couldClose())e.preventDefault();});
  function beforeunload(e){if(restoreBusy||restoreSent||oversize||['saving','unsaved','conflict','relogin-required','too-large'].includes(stateName())){e.preventDefault();e.returnValue='';}}
  window.addEventListener('beforeunload',beforeunload);
  d.addEventListener('close',function(){window.removeEventListener('beforeunload',beforeunload);});
  if(returning===true)load(false);
}


function notebookCloudVaultAiButton(){
  return notebookCloudPilotAvailable()?.vault?
    '<button class="btn" type="button" data-act="ai-cloud-vault">用云端密钥解答文字题</button>':'';
}
async function notebookCloudVaultAiEntry() {
  var a=notebookCloudPilotAvailable();
  if(!a?.vault)return;
  try{
    if(!await a.hasSession()){toast('请先在云端工作区登录，再使用云端密钥。');return;}
    var input=document.querySelector('#aiText');
    var text=String(input?.value||'');
    if(text.length>3000){toast('题干超过 3000 字，请先缩短再使用云端解答。');return;}
    return notebookCloudVaultOpen(a.vault,{prompt:text,fromAi:true});
  }catch{toast('暂时无法打开云端解答。');}
}
async function notebookCloudVaultOpen(api,options={}) {
  var d=notebookPilotDialog('vault','云端 API 密钥',
    '<div class="dlg-body"><p>默认关闭。开启后，登录同一账号的设备可使用已保存的密钥，不显示密钥原文。主动调用服务商时，只发送你在下方输入的问题，可能消耗服务商额度。</p>'+
    '<p role="status" data-vault-status>正在核对账号设置…</p>'+
    '<button type="button" class="btn" data-vault-enable hidden>同意开启密钥同步</button>'+
    '<section data-vault-controls hidden><label>服务商 <select data-vault-provider><option value="deepseek">DeepSeek</option><option value="azure-openai">Azure OpenAI</option></select></label>'+
    '<p data-vault-summary></p><label>新 API 密钥 <input type="password" data-vault-secret maxlength="512" autocomplete="off" autocorrect="off" spellcheck="false"></label> '+
    '<button type="button" class="btn" data-vault-save>加密保存或替换</button> <button type="button" class="btn" data-vault-revoke>撤销此密钥</button>'+
    '<p><label>试用问题 <textarea data-vault-prompt rows="3" maxlength="3000"></textarea></label></p>'+
    '<button type="button" class="btn" data-vault-infer>确认向所选服务商发送问题</button><p data-vault-answer role="status"></p>'+
    '<button type="button" class="btn" data-vault-disable>关闭同步并移除云端密钥</button></section></div>'+
    '<div class="dlg-foot"><button type="button" class="btn" data-vault-close>关闭</button></div>');
  if(!d)return;
  function q(k){return d.querySelector('[data-vault-'+k+']');}
  function msg(s){q('status').textContent=s;}
  if(options.fromAi){
    q('prompt').value=String(options.prompt||'').slice(0,3000);
    var notice=document.createElement('p');
    notice.textContent='只带入文字题干，不发送图片、错解或知识点提示。解答只在此查看，不会自动入库。';
    q('status').before(notice);
  }
  var state=null,busy=false;
  function selected(){return q('provider').value||'deepseek';}
  function record(){return state?.records.find(function(row){return row.provider===selected();});}
  function paint(){
    q('enable').hidden=state?.enabled!==false;q('controls').hidden=state?.enabled!==true;
    q('enable').disabled=busy;
    ['provider','secret','save','revoke','infer','prompt','disable','close'].forEach(function(k){q(k).disabled=busy;});
    q('revoke').disabled=busy||!record();q('infer').disabled=busy||!record();
    q('summary').textContent=record()?'已保存，可替换或撤销（不显示原文）。':'尚未为此服务商保存密钥。';
  }
  async function fresh(){
    var next=await api.metadata();
    if(typeof next?.enabled!=='boolean'||!Number.isSafeInteger(next.epoch)||next.epoch<0||!Array.isArray(next.records))throw Error();
    state=next;
  }
  async function act(fn,success,{refresh=true}={}){
    if(busy)return;
    busy=true;paint();
    try{await fn();if(refresh)await fresh();msg(success);}
    catch(e){
      state=null;q('secret').value='';q('answer').textContent='';
      if(e?.status!==401&&e?.status!==403){try{await fresh();}catch{}}
      msg(e?.status===401?'会话已失效，请重新登录。':e?.status===409?
        '未确认执行；设置可能已在别的设备更改，请核对当前状态。':'操作未确认，请核对当前状态后再试。');
    }finally{busy=false;if(d.open)paint();}
  }
  q('provider').onchange=function(){if(busy)return;q('secret').value='';q('answer').textContent='';paint();};
  q('enable').onclick=function(){if(state?.enabled!==false)return;return act(()=>api.enable(state.epoch),'已开启。现在可以按需保存密钥。');};
  q('disable').onclick=function(){
    if(busy||state?.enabled!==true||!window.confirm('关闭后，这个账号的所有设备都不能再用原云端密钥。继续？'))return;
    q('secret').value='';q('answer').textContent='';
    return act(()=>api.disable(state.epoch),'已关闭密钥同步，云端密钥已移除。');
  };
  q('save').onclick=function(){
    if(busy||state?.enabled!==true)return;
    var secret=q('secret').value.trim(),r=record();
    q('secret').value='';
    if(!secret){msg('请填写新的 API 密钥。');return;}
    return act(()=>api.set({provider:selected(),expectedEpoch:state.epoch,expectedRevision:r?.revision??0,
      ...(r?{credentialId:r.credentialId}:{}),secret:secret}),'已加密保存。密钥不会保留在页面上。');
  };
  q('revoke').onclick=function(){
    var r=record();
    if(busy||!r||!window.confirm('撤销所选服务商的云端密钥？'))return;
    q('answer').textContent='';
    return act(()=>api.revoke({provider:selected(),credentialId:r.credentialId,expectedEpoch:state.epoch,expectedRevision:r.revision}),
      '已撤销所选密钥。');
  };
  q('infer').onclick=function(){
    var prompt=q('prompt').value.trim();
    if(busy||!record())return;
    if(!prompt){msg('请填写要发送的问题。');return;}
    q('answer').textContent='';
    return act(async function(){
      var response=await api.infer({provider:selected(),prompt:prompt});
      if(typeof response?.answer!=='string')throw Error();
      q('answer').textContent=response.answer+(response.truncated?'\n（回复已达输出上限，可能未完整。）':'');
    },'已收到服务商回复。',{refresh:false});
  };
  q('close').onclick=function(){if(!busy)d.close();};
  d.addEventListener('cancel',function(e){if(busy)e.preventDefault();});
  d.addEventListener('close',function(){q('secret').value='';q('prompt').value='';q('answer').textContent='';});
  await act(async()=>{},'已读取当前账号的密钥设置。');
  return d;
}

/* Account-scoped automatic sync; the release candidate requires explicit enablement. */
var notebookAutoEngine=null,notebookAutoTimer=null,notebookAutoPolling=null,notebookAutoApplying=false;
var notebookAutoStatus='off';
function notebookAutoValidScope(value){return typeof value==='string'&&/^[a-zA-Z0-9_-]{43}$/.test(value);}
function notebookAutoAvailable(){var a=notebookCloudPilotAvailable();return !!(a&&a.autosyncEnabled&&window.createNotebookAutosync&&!sync.available);}
function notebookAutoKey(a){return notebookStorageName('sanke-notebook-autosync-v1:'+a.rollout);}
function notebookAutoRead(a){return safeStorage.getJSON(notebookAutoKey(a),null);}
function notebookAutoHasWorkspaceConsent(){
  if(!notebookAutoAvailable())return false;
  var a=notebookCloudPilotAvailable(), saved=notebookAutoRead(a);
  var workspace=window.__NOTEBOOK_LOCAL_WORKSPACE__;
  var scope=workspace ? workspace.scope : notebookAutoEngine?.enabled() ? notebookAutoOwner(a) : null;
  // A reload may keep the account's local workspace but require a fresh login.
  // In that case don't advertise first-time opt-in; Settings reports the real connection status.
  return notebookAutoValidScope(scope)&&saved?.scope===scope&&
    Number.isSafeInteger(saved.rev)&&saved.rev>=0&&/^[a-f0-9]{64}$/.test(saved.stamp||'');
}

// This marker is independent of consent and excluded from exports/snapshots.
// It remains in place until a confirmed successful local reset.
function notebookAutoOwnerKey(a){return 'notebook-local-owner-v1:'+a.rollout;}
function notebookAutoOwner(a){
  if(window.__NOTEBOOK_LOCAL_WORKSPACE__)return window.__NOTEBOOK_LOCAL_WORKSPACE__.scope;
  var marker=safeStorage.get(notebookAutoOwnerKey(a)),old=notebookAutoRead(a);
  return marker!==null?marker:(notebookAutoValidScope(old?.scope)?old.scope:null);
}
function notebookAutoPinOwner(a,scope){
  var owner=notebookAutoOwner(a);
  if(!notebookAutoValidScope(scope)||owner!==null&&owner!==scope)return false;
  if(window.__NOTEBOOK_LOCAL_WORKSPACE__)return owner===scope;
  return safeStorage.set(notebookAutoOwnerKey(a),scope,{silent:true});
}
function notebookAutoAfterLocalReset(){
  var a=notebookCloudPilotAvailable();if(a&&!window.__NOTEBOOK_LOCAL_WORKSPACE__&&!notebookPilotHasLocal())safeStorage.remove(notebookAutoOwnerKey(a));
}
// A binding is a local display name and a verified opaque account scope, not a credential.
function notebookCloudBindingsKey(a){return 'sanke-notebook-account-bindings-v1:'+a.rollout;}
function notebookCloudBindingLabel(value){
  return typeof value==='string'&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(value)?value.trim().slice(0,40):'';
}
function notebookCloudBindingsRead(a){
  var raw=safeStorage.getJSON(notebookCloudBindingsKey(a),null),seen=new Set();
  if(!Array.isArray(raw))return [];
  return raw.slice(0,12).flatMap(function(row){
    var label=notebookCloudBindingLabel(row?.label);
    if(!label||!notebookAutoValidScope(row?.scope)||seen.has(row.scope))return [];
    seen.add(row.scope);return [{scope:row.scope,label:label}];
  });
}
async function notebookCloudBindings(notice){
  var a=notebookCloudPilotAvailable();
  if(!a||typeof a.takeBindingReturn!=='function')return;
  var d=notebookPilotDialog('accounts','管理云端账号',
    '<div class="dlg-body"><p>此浏览器只保存你取的昵称，不保存密码。登录其他账号前会先退出当前账号。若登录失败，需重新登录；各账号的资料仍分别保存。</p>'+
    '<p role="status" data-bind-status></p><ul data-bind-list></ul>'+
    '<form data-bind-form hidden><label>当前账号的本机昵称 <input maxlength="40" required autocomplete="off"></label> '+
    '<button class="btn btn-xs">保存昵称</button></form></div>'+
    '<div class="dlg-foot" style="flex-wrap:wrap"><button type="button" class="btn" data-bind-close>关闭</button>'+
    '<button type="button" class="btn" data-bind-other>登录并绑定其他账号</button>'+
    (a.registrationEnabled===true?'<button type="button" class="btn" data-bind-register>注册并绑定新账号</button>':'')+'</div>');
  if(!d)return;
  var el=function(x){return d.querySelector('[data-bind-'+x+']');};
  var rows=notebookCloudBindingsRead(a),scope=null,busy=false;
  function status(s){el('status').textContent=s;}
  status(notice||'正在核对当前登录。');
  async function use(mode,expected){
    if(busy)return;
    busy=true;
    try{
      await notebookCloudSwitchAccount({mode:mode,intent:expected?'cloud-workspace':'bind-account',...(expected?{expectedScope:expected}:{})},true);
    }catch(error){status(notebookAccountRequestHint(error,'暂时无法打开登录，本机资料没有移动。'));busy=false;}
  }
  function write(next){
    if(!safeStorage.set(notebookCloudBindingsKey(a),JSON.stringify(next),{silent:true})){status('无法保存此浏览器的账号列表。');return false;}
    rows=next;draw();return true;
  }
  function button(text,action){
    var b=document.createElement('button');b.className='btn btn-xs';b.type='button';b.textContent=text;b.onclick=action;return b;
  }
  function draw(){
    var list=el('list'),current=rows.find(function(row){return row.scope===scope;});
    list.replaceChildren();
    rows.forEach(function(row){
      var li=document.createElement('li'),label=document.createElement('span');
      label.textContent=row.label+(row.scope===scope?'（当前）':'');
      li.append(label,document.createTextNode(' '));
      if(row.scope!==scope)li.append(button('登录 '+row.label,function(){use('login',row.scope);}),document.createTextNode(' '));
      li.append(button('移除 '+row.label,function(){
        if(!busy&&write(rows.filter(function(x){return x.scope!==row.scope;})))status('已移除此浏览器的快捷入口；账号和资料未删除。');
      }));list.append(li);
    });
    if(!rows.length){var empty=document.createElement('li');empty.textContent='此浏览器还没有绑定账号。';list.append(empty);}
    var form=el('form');form.hidden=!notebookAutoValidScope(scope);
    form.querySelector('input').value=current?.label||'';
  }
  el('close').onclick=function(){if(!busy)d.close();};
  d.addEventListener('cancel',function(e){if(busy)e.preventDefault();});
  el('other').onclick=function(){use('login');};
  if(el('register'))el('register').onclick=function(){use('register');};
  el('form').onsubmit=function(e){
    e.preventDefault();
    if(busy||!notebookAutoValidScope(scope)||scope!==a.draftScope()){status('登录已改变，请重新核对账号。');return;}
    var label=notebookCloudBindingLabel(el('form').querySelector('input').value);
    if(!label||rows.some(function(row){return row.scope!==scope&&row.label===label;})){status('请输入一个还未使用的昵称。');return;}
    var next=rows.filter(function(x){return x.scope!==scope;});
    if(next.length>=12){status('此浏览器最多记住 12 个账号。请先移除不用的快捷入口。');return;}
    next.push({scope:scope,label:label});
    if(write(next))status('已为这个浏览器记住账号快捷入口；账号里的学习资料仍按你的云同步设置处理。');
  };
  draw();
  try{scope=await a.resolveDraftScope();}catch{}
  if(!d.isConnected)return;
  draw();
  if(!notice)status(notebookAutoValidScope(scope)?'可为当前账号取一个昵称。':'未登录。先登录，再保存一个本机昵称。');
}
function notebookOfflineWorkspaceControls(){
  var ws=window.__NOTEBOOK_LOCAL_WORKSPACE__;
  return ws?.scope?'<div class="setting-row"><div><div class="st">账号离线工作区</div><div class="sd">本标签页可断网继续使用；重新登录前不会上传。退出后须重新登录该账号。</div></div><div class="multi-actions"><button class="btn btn-xs" data-act="copy-guest-workspace" type="button">复制访客旧资料</button><button class="btn btn-xs" data-act="leave-offline-workspace" type="button">退出本机工作区</button></div></div>':'';
}
async function notebookFlushForWorkspaceChange(){
  if(typeof flushLearningEditsOnLeave==='function')flushLearningEditsOnLeave();
  await idbWriteChain;
  if(storageUnsaved||storageRecoveryBlocked)throw Error('本机改动尚未确认保存');
}
function notebookInvalidateDraftForWorkspaceChange(){
  document.getElementById('editor')?._recoveryDraft?.invalidateForWorkspaceChange?.();
}
function notebookPauseForWorkspaceChange(){
  if(notebookAutoEngine)notebookAutoEngine.pauseForAccountSwitch();
  clearTimeout(notebookAutoTimer);clearInterval(notebookAutoPolling);
  notebookAutoTimer=notebookAutoPolling=null;
  window.removeEventListener('online',notebookAutoSchedule);
}
var notebookLeavingWorkspace=false;
async function notebookLeaveOfflineWorkspace(){
  var ws=window.__NOTEBOOK_LOCAL_WORKSPACE__;
  if(!ws?.scope||notebookLeavingWorkspace)return;
  notebookLeavingWorkspace=true;
  try{
    await notebookFlushForWorkspaceChange();
    if(!ws.clear())throw Error('无法清除本标签页访问状态');
    notebookPauseForWorkspaceChange();
    var a=notebookCloudPilotAvailable();
    if(navigator.onLine&&a)await Promise.race([a.logout().catch(function(){}),new Promise(function(resolve){setTimeout(resolve,1800);})]);
    notebookInvalidateDraftForWorkspaceChange();
    location.reload();
  }catch{notebookLeavingWorkspace=false;toast('暂时无法退出。请先保存或导出本机改动。');}
}
async function notebookCloudSwitchAccount(input,propagate){
  var a=notebookCloudPilotAvailable();if(!a)return;
  try{
    // Refuse a stale or unconfigured registration action before changing local/login state.
    if(input?.mode==='register'&&a.registrationEnabled!==true)throw Error('native_registration_not_configured');
    var localWorkspace=window.__NOTEBOOK_LOCAL_WORKSPACE__,startingScope=localWorkspace?.scope;
    function unchanged(){return window.__NOTEBOOK_LOCAL_WORKSPACE__===localWorkspace&&localWorkspace?.scope===startingScope;}
    if(localWorkspace){
      if(!navigator.onLine)throw Error('account changes require a connection');
      await notebookFlushForWorkspaceChange();
      if(!unchanged())throw Error('local scope changed during account switch');
    }
    var owner=notebookAutoOwner(a);
    if(owner!==null&&!notebookAutoPinOwner(a,owner))throw Error('unconfirmed local owner');
    var requested=input||{mode:'login',intent:'cloud-workspace'};
    // Save any legacy owner marker before stopping automatic sync.
    function retire(){
      if(!unchanged())throw Error('local scope changed during account switch');
      if(localWorkspace&&localWorkspace.scope&&!localWorkspace.clear())throw Error('local scope cannot be cleared');
      notebookPauseForWorkspaceChange();
      notebookInvalidateDraftForWorkspaceChange();
    }
    if(typeof a.switchAuth==='function'){
      await a.switchAuth(requested,{unchanged:unchanged,flush:localWorkspace?notebookFlushForWorkspaceChange:null,retire:retire});
    }else{
      // Keep the existing isolated/legacy adapter contract.
      if(localWorkspace&&localWorkspace.scope&&!localWorkspace.clear())throw Error('local scope cannot be cleared');
      notebookPauseForWorkspaceChange();
      await a.logout();
      await a.beginAuth(requested);
      notebookInvalidateDraftForWorkspaceChange();
    }
  }catch(error){if(propagate)throw error;toast(notebookAccountRequestHint(error,'暂时无法切换账号，本机资料未移动。'));}
}
function notebookAutoCopy(value){
  // Use exactly the same allowlist as manual import. Device-only data remains local.
  var parsed=JSON.parse(notebookPilotSnapshot(value));
  function sorted(x){
    if(!x||typeof x!=='object')return x;
    if(Array.isArray(x))return x.map(sorted);
    return Object.fromEntries(Object.keys(x).filter(function(k){return !['__proto__','constructor','prototype'].includes(k);})
      .sort().map(function(k){return [k,sorted(x[k])];}));
  }
  return JSON.stringify(sorted(parsed));
}
function notebookAutoFingerprint(raw){
  var parsed=JSON.parse(raw);
  // Identical empty defaults may be materialized when the workspace reloads.
  // Normalize those values before comparing sync fingerprints.
  if(parsed.finalExam&&typeof parsed.finalExam==='object'&&!Array.isArray(parsed.finalExam)){
    if(!Object.hasOwn(parsed.finalExam,'mock'))parsed.finalExam.mock=null;
    if(!Object.hasOwn(parsed.finalExam,'samePointAttempts'))parsed.finalExam.samePointAttempts=[];
  }
  if(parsed.notes===undefined||(Array.isArray(parsed.notes)&&!parsed.notes.length))parsed.notes={};
  if(parsed.notes&&typeof parsed.notes==='object'&&!Array.isArray(parsed.notes)){
    Object.keys(SUBJ_BY_ID).forEach(function(k){
      if(!Object.hasOwn(parsed.notes,k))parsed.notes[k]=[];
    });
  }
  if(!Object.hasOwn(parsed,'difficultyVersion')&&
      Object.keys(parsed.entries).length===SUBJECTS.length&&
      SUBJECTS.every(function(s){var rows=parsed.entries[s.id];return Array.isArray(rows)&&!rows.length;})){
    parsed.difficultyVersion=DIFFICULTY_VERSION;
  }
  function sorted(x){
    if(!x||typeof x!=='object')return x;
    if(Array.isArray(x))return x.map(sorted);
    return Object.fromEntries(Object.keys(x).sort().map(function(k){return [k,sorted(x[k])];}));
  }
  return JSON.stringify(sorted(parsed));
}
function notebookAutoLegacyEmpty(raw){
  var parsed=JSON.parse(notebookAutoFingerprint(raw)),e=parsed.finalExam;
  if(Object.keys(parsed.entries).length!==SUBJECTS.length||
      !SUBJECTS.every(function(s){var rows=parsed.entries[s.id];return Array.isArray(rows)&&!rows.length;})||
      !parsed.notes||Array.isArray(parsed.notes)||Object.keys(parsed.notes).length!==SUBJECTS.length||
      !SUBJECTS.every(function(s){var rows=parsed.notes[s.id];return Array.isArray(rows)&&!rows.length;})||
      !e||e.mock!==null||!Array.isArray(e.samePointAttempts)||e.samePointAttempts.length||
      parsed.difficultyVersion!==DIFFICULTY_VERSION)return null;
  // This is the exact historical empty-default form verified in the fixture.
  parsed.notes={};delete e.mock;delete e.samePointAttempts;delete parsed.difficultyVersion;
  return JSON.stringify(parsed);
}
async function notebookAutoHashText(raw){
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),function(x){return x.toString(16).padStart(2,'0');}).join('');
}
async function notebookAutoLegacyMatches(input){
  if(input.rev===0&&input.cloudRaw===null){
    if(await notebookAutoHashText(input.raw)===input.stamp)return true;
    var older=notebookAutoLegacyEmpty(input.raw);
    return older!==null&&await notebookAutoHashText(older)===input.stamp;
  }
  if(input.cloudRaw===null||notebookAutoFingerprint(input.raw)!==notebookAutoFingerprint(input.cloudRaw))return false;
  return await notebookAutoHashText(input.raw)===input.stamp||
    await notebookAutoHashText(input.cloudRaw)===input.stamp;
}
function notebookAutoCanApply(){
  if(storageRecoveryBlocked||storageUnsaved||ui.noteDirty||(state.finalExam?.mock?.status==='active')||examAccessLocked())return false;
  var focus=document.activeElement,disk=safeStorage.get(STORAGE_KEY);
  if(disk&&lastWrittenRaw!==null&&disk!==lastWrittenRaw)return false;
  if(focus&&focus.matches('textarea,[contenteditable="true"],input:not([type="button"]):not([type="checkbox"]):not([type="radio"])'))return false;
  return !Array.from(document.querySelectorAll('dialog[open]')).some(function(d){return d.id!=='settings'&&d.dataset.notebookPilot!=='autosync';});
}
function notebookAutoApply(value){
  var previous=state;
  notebookAutoApplying=true;
  try{
    var incoming=JSON.parse(notebookAutoCopy(value)), defaults=seedState(), original=JSON.parse(JSON.stringify(previous));
    Object.keys(JSON.parse(notebookAutoCopy(previous))).forEach(function(k){
      if(k==='prefs')return;
      if(Object.hasOwn(incoming,k))original[k]=incoming[k];
      else if(Object.hasOwn(defaults,k))original[k]=defaults[k];
      else delete original[k];
    });
    Object.keys(incoming).forEach(function(k){if(k!=='prefs')original[k]=incoming[k];});
    original.prefs=Object.assign({},original.prefs,incoming.prefs);original.updatedAt=nowIso();original.rev=(previous.rev||0)+1;
    if(!stateCollectionsIntact(original))return false;
    state=migrateState(original);
    if(!persistLocal(false)){state=previous;return false;}
    applyTheme();render();return true;
  }catch{state=previous;return false;}
  finally{notebookAutoApplying=false;}
}
function notebookAutoText(s){
  return ({
    off:'尚未开启。',offline:'当前离线，未同步的更改留在本机。',ready:'自动云同步已开启。',saving:'正在同步…',pending:'本机有改动，等待同步。',
    retry:'未收到同步确认，将重试；本机资料仍保留。',login:'登录已失效，重新登录原账号后可继续。',
    'different-account':'本机已绑定其他账号，没有上传。',conflict:'本机和云端不同，已暂停；不会自动覆盖。',
    'needs-review':'本机与云端已有不同资料，先核对或导出，未覆盖。',
    'local-changed':'处理期间本机有新改动，请重试。','local-error':'无法确认本机保存，已暂停。',
    'too-large':'资料超过云同步上限，已保留在本机。可下载备份，或缩小图片后继续同步。',
    restoring:'正在恢复云端版本…','retry-restore':'未收到恢复确认，请重试同一次恢复。'
  })[s]||'正在检查云同步…';
}
function notebookAutoNotify(s){
  var last=notebookAutoStatus;notebookAutoStatus=s;
  if(typeof refreshNotebookStorageSurface==='function')refreshNotebookStorageSurface();
  document.querySelectorAll('[data-cloud-autosync-status]').forEach(function(p){p.textContent=notebookAutoText(s);});
  document.querySelectorAll('dialog[data-notebook-pilot=autosync] [data-auto-backup]').forEach(function(b){b.hidden=s!=='conflict'&&s!=='too-large';});
  if((s==='conflict'||s==='local-error'||s==='too-large'||s==='login')&&last!==s)toast(notebookAutoText(s));
}
function notebookAutoController(a){
  if(notebookAutoEngine)return notebookAutoEngine;
  notebookAutoEngine=window.createNotebookAutosync({
    adapter:a,capture:function(value){return notebookAutoCopy(value===undefined?state:value);},
    apply:notebookAutoApply,canApply:notebookAutoCanApply,
    read:function(){return notebookAutoRead(a);},
    readOwner:function(){return notebookAutoOwner(a);},retainOwner:function(scope){return notebookAutoPinOwner(a,scope);},
    write:function(v){return safeStorage.set(notebookAutoKey(a),JSON.stringify(v),{silent:true});},
    erase:function(){safeStorage.remove(notebookAutoKey(a));},
    hash:async function(v){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(notebookAutoFingerprint(v)))),function(x){return x.toString(16).padStart(2,'0');}).join('');},
    id:function(){return crypto.randomUUID();},notify:notebookAutoNotify,matchesLegacyStamp:notebookAutoLegacyMatches,maxBytes:a.maxSnapshotBytes||(a.attachmentsEnabled?16*1024*1024:500*1024)
  });
  return notebookAutoEngine;
}
function notebookAutoSchedule(){
  if(!notebookAutoEngine||!notebookAutoEngine.enabled()||notebookAutoApplying)return;
  clearTimeout(notebookAutoTimer);
  notebookAutoTimer=setTimeout(async function(){
    if(!navigator.onLine){notebookAutoNotify('offline');return;}
    if(await notebookAutoEngine.flush()==='pending')notebookAutoSchedule();
  },750);
  if(!notebookAutoPolling){
    notebookAutoPolling=setInterval(async function(){
      if(!notebookAutoEngine.enabled()||!navigator.onLine||document.hidden)return;
      var s=await notebookAutoEngine.flush();
      if(s==='ready')await notebookAutoEngine.pull();
    },20000);
    window.addEventListener('online',notebookAutoSchedule);
  }
}
function notebookAutoAfterLocalSave(){if(notebookAutoEngine&&notebookAutoEngine.enabled())notebookAutoSchedule();}
function notebookAutoBeforeLocalReset(){
  if(notebookAutoEngine)notebookAutoEngine.disable();
  if(notebookAutoTimer)clearTimeout(notebookAutoTimer);
  if(notebookAutoPolling)clearInterval(notebookAutoPolling);
  notebookAutoTimer=notebookAutoPolling=null;
  window.removeEventListener('online',notebookAutoSchedule);
}
async function notebookAutoResume(a){
  if(!notebookAutoAvailable()||!notebookAutoRead(a)||!await a.hasSession())return false;
  var outcome=await notebookAutoController(a).open();
  if(outcome==='ready'||outcome==='pending'){notebookAutoSchedule();return true;}
  return outcome==='conflict';
}
function notebookPasswordManagementControls(){
  var a=notebookCloudPilotAvailable();
  if(!a||!a.passwordManagementUrl||typeof a.isAuthenticatedNow==='function'&&!a.isAuthenticatedNow())return '';
  return '<div class="setting-row"><div><div class="st">错题本账号密码</div><div class="sd">用当前密码验证。修改后须在其他设备重新登录。</div></div>'+
    '<a class="btn btn-xs" href="'+attr(a.passwordManagementUrl)+'" target="_blank" rel="noopener noreferrer">修改账号密码</a></div>';
}
function notebookCloudDeletionControls(){
  var a=notebookCloudPilotAvailable();
  if(!a?.accountDeletionUrl||!a.isAuthenticatedNow?.())return '';
  return '<div class="setting-row"><div><div class="st">永久删除云端账号</div><div class="sd">需要当前密码与二次确认；会影响所有共用者。</div></div>'+
    '<a class="btn btn-xs" target="_blank" rel="noopener noreferrer" href="'+attr(a.accountDeletionUrl)+'">删除账号…</a></div>';
}
function notebookAutoControls(){
  return notebookAutoAvailable()?'<div class="setting-row"><div><div class="st">自动云同步与恢复</div><div class="sd" role="status" data-cloud-autosync-status>'+notebookAutoText(notebookAutoStatus)+'</div></div><button class="btn btn-xs" data-act="open-cloud-autosync" type="button">管理</button></div>':'';
}
async function notebookAutoSettings(){
  if(!notebookAutoAvailable())return;
  var a=notebookCloudPilotAvailable(),engine=notebookAutoController(a);
  var d=notebookPilotDialog('autosync','自动云同步与恢复',
    '<div class="dlg-body"><p>开启后，日常保存的错题和笔记等学习资料会同步至当前账号。不发送 API 密钥。</p>'+
    '<p role="status" data-cloud-autosync-status>'+notebookAutoText(notebookAutoStatus)+'</p><p data-auto-preview hidden></p></div>'+
    '<div class="dlg-foot" style="flex-wrap:wrap"><button class="btn" data-auto-close>关闭</button>'+
    '<button class="btn btn-primary" data-auto-enable>确认开启自动同步</button><button class="btn" data-auto-disable>关闭自动同步</button>'+
    '<button class="btn" type="button" data-auto-backup hidden>下载本机改动备份</button>'+
    '<button class="btn" data-auto-restore>查看可恢复版本</button><button class="btn btn-primary" data-auto-confirm hidden>确认恢复</button>'+
    '<button class="btn" data-auto-cancel hidden>取消恢复</button></div>');
  if(!d)return;
  var el=function(k){return d.querySelector('[data-auto-'+k+']');},working=false,pendingRestore=false;
  function renderControls(){
    el('enable').hidden=engine.enabled()&&notebookAutoStatus!=='login';
    el('enable').textContent=notebookAutoStatus==='login'?'重新登录':'确认开启自动同步';
    el('disable').hidden=!engine.enabled()&&!notebookAutoRead(a)||pendingRestore;
    el('restore').hidden=!engine.enabled()||pendingRestore||typeof a.previewRestore!=='function';
    el('backup').hidden=notebookAutoStatus!=='conflict'&&notebookAutoStatus!=='too-large';
    el('confirm').hidden=!pendingRestore;el('cancel').hidden=!pendingRestore;
  }
  function close(){if(!working&&(!pendingRestore||engine.cancelRestore()))d.close();}
  el('close').onclick=close;
  el('backup').onclick=function(){
    if(working||!['conflict','too-large'].includes(notebookAutoStatus))return;
    try{
      var json=notebookAutoCopy(state);
      var link=document.createElement('a'),url=URL.createObjectURL(new Blob([json],{type:'application/json'}));
      link.href=url;link.download='错题本本机改动-'+todayStamp()+'.json';
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(function(){URL.revokeObjectURL(url);},1000);
      toast('已请求下载本机改动备份，未覆盖云端。');
    }catch{toast('暂时无法生成本机备份，未改动原资料。');}
  };
  d.addEventListener('cancel',function(e){if(working||pendingRestore)e.preventDefault();});
  el('disable').onclick=function(){if(!working){var owner=notebookAutoOwner(a);if(owner!==null&&!notebookAutoPinOwner(a,owner)){notebookAutoNotify('local-error');return;}engine.disable();renderControls();}};
  el('enable').onclick=async function(){
    if(working)return;
    working=true;el('enable').disabled=true;
    try{
      if(!await a.hasSession()){await a.beginAuth({mode:'login',intent:'cloud-workspace'});return;}
      if(a.maxSnapshotBytes&&!notebookAutoRead(a)&&notebookPilotHasLocal()){
        var target=await a.previewTarget();
        if(target.rev===0&&!target.hasCloudState){d.close();await notebookCloudPilotPreview(a);return;}
      }
      var result=await engine.open({confirmed:true,acceptCloud:!notebookPilotHasLocal()});
      if(result==='ready'||result==='pending')notebookAutoSchedule();
    }catch{notebookAutoNotify('retry');}
    finally{working=false;el('enable').disabled=false;renderControls();}
  };
  el('restore').onclick=async function(){
    if(working)return;
    working=true;el('restore').disabled=true;
    try{
      var point=await engine.prepareRestore();el('preview').hidden=false;
      if(!point){el('preview').textContent='暂无可恢复版本，或本机还有未同步的更改。';return;}
      pendingRestore=true;el('preview').textContent='当前是第 '+point.current+' 版，将恢复到第 '+point.previous+' 版。当前云端版本会保留为上一版。';
    }finally{working=false;el('restore').disabled=false;renderControls();}
  };
  el('cancel').onclick=function(){
    if(working)return;
    if(!engine.cancelRestore()){el('preview').textContent='恢复请求可能已提交。请先重试确认结果。';return;}
    pendingRestore=false;el('preview').hidden=true;renderControls();
  };
  el('confirm').onclick=async function(){
    if(working)return;
    working=true;el('confirm').disabled=true;
    try{
      var result=await engine.restore();
      if(result!=='retry-restore'){pendingRestore=false;el('preview').textContent=result==='ready'?'已恢复，本机已更新。':notebookAutoText(result);}
      else el('preview').textContent='未确认恢复结果，可重试同一次请求。';
    }finally{working=false;el('confirm').disabled=false;renderControls();}
  };
  renderControls();
}

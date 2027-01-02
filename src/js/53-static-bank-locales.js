/* Static bank translations: only verified canonical built-in rows are eligible. */
var staticBankLocaleCache = new Map(), staticBankLocalePending = new Map(), staticBankLocaleFailed = new Map(), staticBankLocaleArrays = new Map();
var staticBankSourceFields = ['id','subject','chapter','type','templateId','pointKeys','title','question','answer','solution','standardSolution','detailedAnalysis','verification','pitfalls','points','tags','source','templateTitle','examOrigin','options','correct','category','difficulty'];
var staticBankViewFields = new Set(['chapter','title','question','answer','solution','standardSolution','detailedAnalysis','verification','pitfalls','points','pointKeys','tags','category','source','templateTitle','examOrigin','options']);
function staticBankSourceText(row) { return JSON.stringify(Object.fromEntries(staticBankSourceFields.filter(k=>Object.hasOwn(row,k)).map(k=>[k,row[k]]))); }
function staticBankHash(bytes) { return crypto.subtle.digest('SHA-256',bytes).then(x=>Array.from(new Uint8Array(x),v=>v.toString(16).padStart(2,'0')).join('')); }
function staticBankCanonical(row,subject) { return !!row && row.subject===subject && (BANKS[subject]?.items||[]).includes(row); }
function staticBankMeta(subject,lang) {
  if (!['gaodai','shufen','jieji','xijing'].includes(subject)||!['zh-TW','en','de','fr','ja','ko','es','pt','ru'].includes(lang)) return null;
  var manifest=window.__NOTEBOOK_STATIC_BANK_LOCALES__,key=subject+':'+lang;
  if(manifest?.version!==1||!Object.hasOwn(manifest.shards||{},key))return null;
  var m=manifest.shards[key];return m.file===subject+'-'+lang+'.json'&&/^[a-f0-9]{64}$/.test(m.sha256||'')&&Number.isSafeInteger(m.bytes)&&m.bytes>0&&m.bytes<=12*1024*1024&&Number.isSafeInteger(m.count)&&m.count>0&&m.count<=15010?m:null;
}
async function staticBankFetch(subject,lang) {
  var m=staticBankMeta(subject,lang), key=subject+':'+lang;
  if(!m||!(/^(https?|file):$/.test(location.protocol))||!globalThis.crypto?.subtle||!(BANKS[subject]?.items||[]).length)return null;
  if(staticBankLocaleCache.has(key)&&staticBankLocaleArrays.get(key)===BANKS[subject].items)return staticBankLocaleCache.get(key);
  if(staticBankLocaleArrays.get(key)!==BANKS[subject].items){staticBankLocaleCache.delete(key);staticBankLocaleArrays.delete(key);}
  if(staticBankLocalePending.has(key))return staticBankLocalePending.get(key);
  if((staticBankLocaleFailed.get(key)||0)>Date.now())return null;
  // Snapshot canonical rows; if a bank reload replaces them during the fetch, reject cached identities.
  var canonicalArray=BANKS[subject].items, canon=new Map(canonicalArray.map(row=>[row.id,row]));
  var pending=(async()=>{
    var bytes,at;
    if(location.protocol==='file:'){var embedded=window.__NOTEBOOK_OFFLINE_BANK_LOCALES__?.[m.file];if(typeof embedded!=='string')throw Error('missing_embedded');bytes=new TextEncoder().encode(embedded);at=bytes.length;}else{
    var url=new URL('data/bank-locales/'+m.file,location.href);if(url.origin!==location.origin||url.search||url.hash)throw Error('origin');url.searchParams.set('v',m.sha256);
    var response=await fetch(url.href,{credentials:'omit',redirect:'error',cache:'force-cache'});if(!response.ok||response.redirected||!response.body)throw Error('fetch');
    var len=response.headers.get('Content-Length'),enc=response.headers.get('Content-Encoding');if(len!==null&&(!enc||enc==='identity')&&Number(len)!==m.bytes)throw Error('length');
    var read=response.body.getReader();bytes=new Uint8Array(m.bytes);at=0;try{for(;;){var {done,value}=await read.read();if(done)break;if(at+value.byteLength>bytes.length){await read.cancel().catch(()=>{});throw Error('length');}bytes.set(value,at);at+=value.byteLength;}}finally{read.releaseLock();}
    }
    if(at!==m.bytes||await staticBankHash(bytes)!==m.sha256)throw Error('digest');
    var p=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));if(p?.version!==1||p.subject!==subject||p.lang!==lang||!p.rows||Array.isArray(p.rows)||Object.keys(p.rows).length!==m.count)throw Error('shape');
    var verified=new Map();for(var id of Object.keys(p.rows)){var t=p.rows[id],row=canon.get(id);if(!row||!t||!Object.hasOwn(t,'sourceSha256')||!Object.hasOwn(t,'view')||!(/^[a-f0-9]{64}$/.test(t.sourceSha256))||!t.view||typeof t.view!=='object'||Array.isArray(t.view)||Object.keys(t.view).some(k=>!staticBankViewFields.has(k)))throw Error('row');if(t.view.options&&(!Array.isArray(row.options)||!Array.isArray(t.view.options)||JSON.stringify(t.view.options.map(o=>o.key))!==JSON.stringify(row.options.map(o=>o.key))))throw Error('options');var source=staticBankSourceText(row);if(await staticBankHash(new TextEncoder().encode(source))!==t.sourceSha256)continue;verified.set(id,{row,source,view:t.view});}
    if(BANKS[subject].items!==canonicalArray)throw Error('canonical_replaced');staticBankLocaleArrays.set(key,canonicalArray);staticBankLocaleCache.set(key,verified);return verified;
  })().catch(()=>{staticBankLocaleFailed.set(key,Date.now()+30000);return null;}).finally(()=>staticBankLocalePending.delete(key));staticBankLocalePending.set(key,pending);return pending;
}
function staticBankDisplay(row,lang) {
  if(!staticBankCanonical(row,row?.subject)||lang==='zh-CN')return {row,translated:false,builtin:false};
  var x=staticBankLocaleCache.get(row.subject+':'+lang)?.get(row.id);
  if(x&&x.row===row&&x.source===staticBankSourceText(row))return {row:Object.assign({},row,x.view),translated:true,builtin:true};
  return {row,translated:false,builtin:true};
}

var staticBankLabels={"zh-TW":["原文（尚無已核實譯本）","正在載入已核實譯本"],"en":["Original (verified translation unavailable)","Loading verified translation"],"de":["Original (keine geprüfte Übersetzung verfügbar)","Geprüfte Übersetzung wird geladen"],"fr":["Original (traduction vérifiée indisponible)","Chargement de la traduction vérifiée"],"ja":["原文（検証済み翻訳なし）","検証済み翻訳を読み込み中"],"ko":["원문(검증된 번역 없음)","검증된 번역 불러오는 중"],"es":["Original (traducción verificada no disponible)","Cargando traducción verificada"],"pt":["Original (tradução verificada indisponível)","Carregando tradução verificada"],"ru":["Оригинал (проверенный перевод недоступен)","Загрузка проверенного перевода"]};
function staticBankFallback(row,lang){var key=row.subject+':'+lang;return (staticBankLabels[lang]||staticBankLabels.en)[staticBankLocalePending.has(key)?1:0];}
function staticBankSearchText(row,lang){var x=staticBankLocaleCache.get(row.subject+':'+lang)?.get(row.id);return x&&x.row===row&&x.source===staticBankSourceText(row)?[x.view.title,x.view.question,x.view.chapter,...(x.view.tags||[])].join(' '):'';}

var staticBankMarkdownLabels={"zh-CN":["模板","难度","题目","考试标准解答","详细解析","答案","解题要点","易错点"],"zh-TW":["模板","難度","題目","考試標準解答","詳細解析","答案","解題要點","易錯點"],"en":["Template","Difficulty","Question","Standard solution","Detailed analysis","Answer","Solution steps","Common mistakes"],"de":["Vorlage","Schwierigkeit","Aufgabe","Musterlösung","Detaillierte Analyse","Antwort","Lösungsschritte","Häufige Fehler"],"fr":["Modèle","Difficulté","Énoncé","Solution type","Analyse détaillée","Réponse","Étapes de résolution","Erreurs fréquentes"],"ja":["テンプレート","難易度","問題","標準解答","詳細解説","答え","解法の要点","よくある誤り"],"ko":["템플릿","난이도","문제","표준 풀이","상세 해설","정답","풀이 단계","흔한 오류"],"es":["Plantilla","Dificultad","Enunciado","Solución modelo","Análisis detallado","Respuesta","Pasos de resolución","Errores frecuentes"],"pt":["Modelo","Dificuldade","Enunciado","Resolução padrão","Análise detalhada","Resposta","Etapas da resolução","Erros comuns"],"ru":["Шаблон","Сложность","Задача","Образцовое решение","Подробный разбор","Ответ","Этапы решения","Типичные ошибки"]};

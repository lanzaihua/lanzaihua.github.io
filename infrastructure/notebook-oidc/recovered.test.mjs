import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mergeNotebookTypedDomains as merge} from './domain-merge.mjs';
import {createCloudEditSession as create} from './cloud-edit-session.mjs';
const seed=()=>({entries:{gaodai:[{id:'old-a',summary:'旧错题',attachments:[{id:'pic',data:'data:image/png;base64,AQID'}]}]},knowledgeNotes:[{id:'note-a',title:'旧笔记',body:'老式 $f(x)$',figures:[{id:'kbf1',spec:{formula:'f(x)'}}]}],finalExam:{mock:{id:'exam-a',status:'active',questions:[{id:'q1'},{id:'q2'}],answers:{q1:{text:'老式作答',draw:'data:image/png;base64,AQID'}}}}});
const copy=structuredClone;
test('typed merge preserves note figures, study formulas, mock drawings and distinct new attachment IDs',()=>{
  const b=seed(),l=copy(b),r=copy(b);
  l.knowledgeNotes[0].title='笔记新标题'; r.knowledgeNotes[0].body='新公式 $a^2+b^2$';
  l.finalExam.mock.answers.q1.text='甲作答';r.finalExam.mock.answers.q2={text:'乙作答'};
  l.entries.gaodai[0].attachments.push({id:'left',data:'data:image/png;base64,BAUG'});
  r.entries.gaodai[0].attachments.push({id:'right',data:'data:image/png;base64,AAEC'});
  const result=merge(b,l,r);
  assert.equal(result.knowledgeNotes[0].title,'笔记新标题');
  assert.equal(result.knowledgeNotes[0].body,'新公式 $a^2+b^2$');
  assert.equal(result.knowledgeNotes[0].figures[0].spec.formula,'f(x)');
  assert.equal(result.finalExam.mock.answers.q1.draw,'data:image/png;base64,AQID');
  assert.equal(result.finalExam.mock.answers.q2.text,'乙作答');
  assert.deepEqual(result.entries.gaodai[0].attachments.map(x=>x.id),['pic','right','left']);
  assert.deepEqual(merge(b,l,result),result);
});
test('same field, delete-vs-edit, submitted exams and ambiguous attachment IDs stop without mutating',()=>{
  for(const [lEdit,rEdit] of [
    [x=>{x.knowledgeNotes[0].body='甲';},x=>{x.knowledgeNotes[0].body='乙';}],
    [x=>{x.knowledgeNotes=[];},x=>{x.knowledgeNotes[0].body='不应消失';}],
    [x=>{x.finalExam.mock.status='submitted';},x=>{x.finalExam.mock.answers.q1.text='不得覆盖';}],
    [x=>{x.entries.gaodai[0].attachments=[];},x=>{x.entries.gaodai[0].attachments[0].data='替换图片';}],
    [x=>{x.entries.gaodai[0].attachments.push({data:'无 ID'});},x=>{x.entries.gaodai[0].summary='不得误合并';}]
  ]){
    const b=seed(),l=copy(b),r=copy(b);lEdit(l);rEdit(r);
    const before=JSON.stringify([l,r]);
    assert.equal(merge(b,l,r),null);assert.equal(merge(b,r,l),null);assert.equal(JSON.stringify([l,r]),before);
  }
});
test('lost acknowledgement plus newer commit is observed without duplicate revisions or entries',async()=>{
  let state=seed(),rev=10,op=null,drop=true;
  const api={getState:async()=>({state:copy(state),rev}),saveState:async p=>{
    if(op===p.writeId&&rev===p.baseRev+1)return {rev,writeId:op};
    if(rev!==p.baseRev)throw Object.assign(Error('stale'),{status:409});
    state=copy(p.state);rev++;op=p.writeId;
    if(drop){drop=false;throw Object.assign(Error('lost'),{status:503});}
    return {rev,writeId:op};
  }};
  const make=()=>create(api,{normalizeSnapshot:copy,mergeOnConflict:merge});
  const a=make(),b=make();
  assert.throws(()=>a.stage(seed()),/cannot_edit/);
  const [one,two]=await Promise.all([a.open(),b.open()]);
  one.state.entries.gaodai.push({id:'甲',summary:'同账号设备甲'});
  two.state.entries.gaodai.push({id:'乙',summary:'同账号设备乙'});
  a.stage(one.state);b.stage(two.state);
  assert.equal((await a.flush()).status,'unsaved');
  assert.equal((await b.flush()).status,'clean');
  assert.equal((await a.flush()).outcome,'verified-existing');
  assert.equal(rev,12);
  assert.deepEqual(state.entries.gaodai.map(x=>x.id),['old-a','甲','乙']);
});
test('revision and operation must both match, otherwise exact retry and draft are preserved',async()=>{
  const attempts=[];
  const s=create({getState:async()=>({rev:1,state:seed()}),saveState:async p=>{
    attempts.push(copy(p));return {rev:2,writeId:attempts.length>1?p.writeId:'wrong-ticket'};
  }},{normalizeSnapshot:copy,mergeOnConflict:merge});
  const snapshot=(await s.open()).state;snapshot.entries.gaodai[0].summary='未确认数据';s.stage(snapshot);
  assert.equal((await s.flush()).status,'unsaved');
  assert.equal(s.close(),false);
  assert.equal(s.exportUncommitted().entries.gaodai[0].summary,'未确认数据');
  assert.equal((await s.flush()).status,'clean');
  assert.deepEqual(attempts[0],attempts[1]);
});
test('older durable receipt restores the latest authoritative display without inventing a new write',async()=>{
  let data=seed(),rev=1,record=new Map(),lose=true;
  const adapter={
    getState:async()=>({rev,state:copy(data)}),
    saveState:async p=>{
      if(record.has(p.writeId))return record.get(p.writeId);
      if(rev!==p.baseRev)throw Object.assign(Error('stale'),{status:409});
      data=copy(p.state);
      const confirm={rev:++rev,writeId:p.writeId};record.set(p.writeId,confirm);
      if(lose){lose=false;throw Object.assign(Error('lost'),{status:503});}
      return confirm;
    }};
  const a=create(adapter,{normalizeSnapshot:copy,mergeOnConflict:merge}), b=create(adapter,{normalizeSnapshot:copy,mergeOnConflict:merge});
  const [first,second]=await Promise.all([a.open(),b.open()]);
  first.state.entries.gaodai.push({id:'first-ack',summary:'A'});
  second.state.entries.gaodai.push({id:'second-ack',summary:'B'});
  a.stage(first.state);b.stage(second.state);
  assert.equal((await a.flush()).status,'unsaved');
  assert.equal((await b.flush()).revision,3);
  const final=await a.flush();
  assert.equal(final.revision,3);
  assert.equal(final.outcome,'receipt-refreshed');
  assert.equal(record.size,2);
  assert.deepEqual(a.currentState().entries.gaodai.map(x=>x.id),['old-a','first-ack','second-ack']);
});

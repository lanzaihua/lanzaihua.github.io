'use strict';
const fs=require('fs'), path=require('path');
const FILES=[['gaodai','bank-algebra.json'],['shufen','bank-analysis.json'],['jieji','bank-geometry.json'],['xijing','bank-western.json']];
const ADV=/(证明|讨论|构造反例|存在性|唯一性|充要|分类|参数|估计|不等式|收敛|一致连续|可微|隐函数|重积分|曲面积分|曲线积分|级数|对角化|若尔当|合同|相似|特征值|特征向量|秩|维数|线性相关|基|度量|主方向|不变量|拉格朗日|中值定理|泰勒|洛必达|极限)/g;
const RECALL=/(默写|背诵|直接写出|写出公式|写出定义|判断下列|下列哪个|下列说.*正确|下列说.*错误|填空)/;
const SUB=/(^|\n)\s*(?:\(\d+\)|（\d+）|\d+[.、])/g;
function score(it){
  const type=it.type||'subjective';
  const q=String(it.question||''), sol=String(it.standardSolution||'')+String(it.detailedAnalysis||'');
  const steps=(it.solution||[]).length, opts=(it.options||[]).length;
  let s=type==='choice'?2.2:type==='fill'?2.4:3.0;
  s+=Math.min(1.1, q.length/420*1.1);
  const subs=(q.match(SUB)||[]).length; s+=Math.min(0.8, subs*0.16);
  const adv=(q.match(ADV)||[]).length; s+=Math.min(1.0, adv*0.2);
  if(RECALL.test(q)) s-=0.55;
  s+=Math.min(0.8, sol.length/1100*0.8);
  s+=Math.min(0.5, steps*0.06);
  if(type==='choice' && opts>=4) s+=0.1;
  return s;
}
function targets(n){
  if(n<50){const out=[1,2,3,4,5].map(()=>Math.floor(n/5));for(let i=0;i<n-out.reduce((a,b)=>a+b,0);i++)out[i%5]++;return out;}
  const w=[0.12,0.22,0.32,0.22,0.12];let left=n-50;const out=[10,10,10,10,10];
  const raw=w.map(x=>x*left);const base=raw.map(Math.floor);let used=base.reduce((a,b)=>a+b,0);
  base.forEach((v,i)=>out[i]+=v);
  let rem=left-used;const order=raw.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]);
  for(let i=0;i<rem;i++)out[order[i%5][1]]++;
  return out;
}
const report={};
for(const [subject,file] of FILES){
  const fp=path.join('src/data',file);const doc=JSON.parse(fs.readFileSync(fp,'utf8'));
  const groups=new Map();
  for(const it of doc.items){const k=it.chapter+'|'+it.type;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(it);}
  let changed=0;const dist={1:0,2:0,3:0,4:0,5:0};
  for(const [k,arr] of groups){
    const base=arr.filter(it=>it.examOrigin!=='教材课后习题');
    const other=arr.filter(it=>it.examOrigin==='教材课后习题');
    const sorted=base.slice().sort((a,b)=>score(a)-score(b)||String(a.id).localeCompare(String(b.id)));
    const t=targets(sorted.length);let idx=0;const bounds=[];
    for(let star=1;star<=5;star++){
      let hi=-Infinity;
      for(let i=0;i<t[star-1]&&idx<sorted.length;i++,idx++){const it=sorted[idx];it.difficulty=star;dist[star]++;hi=Math.max(hi,score(it));}
      bounds[star]=hi;
    }
    for(const it of other){
      if(!sorted.length){it.difficulty=Math.max(1,Math.min(5,Math.round(score(it)/1.4)));dist[it.difficulty]++;continue;}
      const sc=score(it);let star=5;
      for(let s=1;s<=5;s++){if(sc<=bounds[s]+1e-9){star=s;break;}}
      it.difficulty=star;dist[star]++;
    }
  }
  fs.writeFileSync(fp,JSON.stringify(doc,null,2)+'\n');
  report[subject]={count:doc.items.length,changed,dist,groups:groups.size};
}
console.log(JSON.stringify(report,null,2));

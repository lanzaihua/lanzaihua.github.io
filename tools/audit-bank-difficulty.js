'use strict';
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
const FILES=[['gaodai','bank-algebra.json'],['shufen','bank-analysis.json'],['jieji','bank-geometry.json'],['xijing','bank-western.json']];
const ADV=/(证明|讨论|构造反例|存在性|唯一性|充要|分类|参数|估计|不等式|收敛|一致连续|可微|隐函数|重积分|曲面积分|曲线积分|级数|对角化|若尔当|合同|相似|特征值|特征向量|秩|维数|线性相关|基|度量|主方向|不变量|拉格朗日|中值定理|泰勒|洛必达|极限)/g;
const RECALL=/(默写|背诵|直接写出|写出公式|写出定义|判断下列|下列哪个|下列说.*正确|下列说.*错误|填空)/;
const SUB=/(^|\n)\s*(?:\(\d+\)|（\d+）|\d+[.、])/g;
function score(it){
  const type=it.type||'subjective';
  const q=String(it.question||''),sol=String(it.standardSolution||'')+String(it.detailedAnalysis||'');
  const steps=(it.solution||[]).length,opts=(it.options||[]).length;
  let s=type==='choice'?2.2:type==='fill'?2.4:3.0;
  s+=Math.min(1.1,q.length/420*1.1);
  s+=Math.min(0.8,(q.match(SUB)||[]).length*0.16);
  s+=Math.min(1.0,(q.match(ADV)||[]).length*0.2);
  if(RECALL.test(q))s-=0.55;
  s+=Math.min(0.8,sol.length/1100*0.8);
  s+=Math.min(0.5,steps*0.06);
  if(type==='choice'&&opts>=4)s+=0.1;
  return s;
}
const problems=[];let baseCount=0;const groups=new Map();const dist={1:0,2:0,3:0,4:0,5:0};let inversions=0;
for(const [subject,file] of FILES){
  const data=JSON.parse(fs.readFileSync(path.join(ROOT,'src','data',file),'utf8')).items;
  for(const q of data){const star=Number(q.difficulty);dist[star]=(dist[star]||0)+1;if(!Number.isInteger(star)||star<1||star>5){problems.push(q.id+' 难度不是 1-5');continue;}if(q.examOrigin==='教材课后习题')continue;baseCount++;const k=subject+'|'+q.chapter+'|'+q.type;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q);}
}
for(const [k,arr] of groups){
  const counts={1:0,2:0,3:0,4:0,5:0};for(const q of arr)counts[q.difficulty]++;
  for(let s=1;s<=5;s++)if(counts[s]<10)problems.push(k+' 第 '+s+' 星仅 '+counts[s]+' 题');
  const sorted=arr.slice().sort((a,b)=>score(a)-score(b)||String(a.id).localeCompare(String(b.id)));
  for(let i=1;i<sorted.length;i++){if(sorted[i].difficulty<sorted[i-1].difficulty){inversions++;if(inversions<=10)problems.push(k+' 难度与内容复杂度逆序：'+sorted[i-1].id+' ('+sorted[i-1].difficulty+'★) < '+sorted[i].id+' ('+sorted[i].difficulty+'★)');}}
}
console.log(JSON.stringify({baseCount,groups:groups.size,dist,inversions,problems:problems.length},null,2));
if(problems.length){console.log('DIFFICULTY PROBLEMS:\n'+problems.slice(0,30).join('\n'));process.exit(1);}
console.log('BANK DIFFICULTY PASS');

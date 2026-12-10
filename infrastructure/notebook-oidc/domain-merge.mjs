// Scoped, structured three-way merge. Never timestamps or list indices as identity.
const BAD=Symbol('conflict'), ABSENT=Symbol('absent');
const own=(o,k)=>Object.hasOwn(o,k)?o[k]:ABSENT;
const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const safe=k=>!['__proto__','prototype','constructor'].includes(k);
export function notebookDataEqual(a,b) {
  if(a===b) return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b)) return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&notebookDataEqual(a[k],b[k]));
}
const eq=notebookDataEqual;
function scalar(b,l,r) {
  if(eq(b,l)||eq(l,r)) return r;
  return eq(b,r)?l:BAD;
}
function mapOf(apply) {
  return (b,l,r)=>{
    if(!obj(l)||!obj(r)||(b!==ABSENT&&!obj(b))) return scalar(b,l,r);
    const base=b===ABSENT?{}:b, parts=[];
    for(const k of new Set([...Object.keys(base),...Object.keys(l),...Object.keys(r)])) {
      if(!safe(k)) return BAD;
      const result=apply(own(base,k),own(l,k),own(r,k),k);
      if(result===BAD) return BAD;
      if(result!==ABSENT) parts.push([k,result]);
    }
    return Object.fromEntries(parts);
  };
}
const fields=rules=>mapOf((b,l,r,k)=>Object.hasOwn(rules,k)?rules[k](b,l,r):eq(b,l)?r:BAD);
function rows(idOf,merge=scalar) {
  return (b,l,r)=>{
    if(eq(b,l)&&eq(b,r)) return r; // old ID-less collections may travel without modification
    if(eq(b,l)&&r===ABSENT) return ABSENT;
    if(!Array.isArray(l)||(r!==ABSENT&&!Array.isArray(r))||(b!==ABSENT&&!Array.isArray(b))||
       (r===ABSENT&&b!==ABSENT)) return BAD;
    function index(list) {
      const result=new Map();
      for(const row of list) {
        const id=obj(row)?idOf(row):null;
        if(typeof id!=='string'||!id||id.length>256||!safe(id)||result.has(id)) return null;
        result.set(id,row);
      }
      return result;
    }
    const bb=index(b===ABSENT?[]:b),ll=index(l),rr=index(r===ABSENT?[]:r);
    if(!bb||!ll||!rr||!eq([...bb.keys()].filter(k=>ll.has(k)),[...ll.keys()].filter(k=>bb.has(k)))) return BAD;
    const out=[];
    for(const id of new Set([...rr.keys(),...ll.keys(),...bb.keys()])) {
      const old=bb.get(id)??ABSENT,local=ll.get(id)??ABSENT,remote=rr.get(id)??ABSENT;
      const result=(old===ABSENT||local===ABSENT||remote===ABSENT?scalar:merge)(old,local,remote);
      if(result===BAD) return BAD;
      if(result!==ABSENT) out.push(result);
    }
    return out;
  };
}
const id=r=>r.id;
const metadata=(_b,_l,r)=>r;
const entries=mapOf((b,l,r,k)=>['gaodai','shufen','jieji','xijing'].includes(k)
  ?rows(id,fields({summary:scalar,attachments:rows(id),updatedAt:metadata}))(b,l,r):eq(b,l)?r:BAD);
const knowledgeNotes=rows(id,fields({title:scalar,body:scalar,tags:scalar,category:scalar,updatedAt:metadata}));
const notebookPages=rows(id,fields({title:scalar,thumb:metadata,items:rows(id),strokes:scalar,updatedAt:metadata}));
const noteBooks=rows(id,fields({title:scalar,pages:notebookPages,updatedAt:metadata}));
const examAnswers=mapOf(scalar);
const finalExam=fields({
  examHistory:rows(x=>x.historyId||x.id),
  mock:(b,l,r)=>{
    if(eq(b,l)||eq(l,r)) return r;
    if(!obj(b)||!obj(l)||!obj(r)||typeof b.id!=='string'||l.id!==b.id||r.id!==b.id) return BAD;
    const {answers:old,...frame}=b,{answers:ours,...f1}=l,{answers:theirs,...f2}=r;
    if(!eq(frame,f1)||!eq(frame,f2)) return BAD;
    const answers=examAnswers(old??{},ours??{},theirs??{});
    return answers===BAD?BAD:{...f2,answers};
  },
  done:mapOf(scalar)
});
const data=fields({entries,knowledgeNotes,noteBooks,finalExam});
export function mergeNotebookTypedDomains(base,desired,latest) {
  if(!obj(base)||!obj(desired)||!obj(latest)) return null;
  const result=data(base,desired,latest);
  return result===BAD?null:structuredClone(result);
}

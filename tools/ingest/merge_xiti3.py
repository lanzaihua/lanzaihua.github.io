# -*- coding: utf-8 -*-
import json, os, re, glob
ROOT=r'D:\学习\大一\错题本网页';DATA=os.path.join(ROOT,'src','data');OUT=os.path.join(ROOT,'tools','ingest','out')
def norm(q):
 s=str(q or '').replace('\\left','').replace('\\right','')
 s=re.sub(r'\s+','',s).replace('$','')
 for a,b in [('，',','),('。','.'),('；',';'),('：',':'),('（','('),('）',')'),('、',',')]: s=s.replace(a,b)
 return s
bank=json.load(open(os.path.join(DATA,'bank-algebra.json'),encoding='utf-8'));items=bank['items']
seen={norm(q.get('question')):q['id'] for q in items}
maxnum=max(int(q['id'][4:]) for q in items if re.match(r'^GA-B\d+$',q['id']));nxt=max(2021,maxnum+1)
report={'files':{},'added':0,'duplicates':[],'invalid':[]}
for f in sorted(glob.glob(os.path.join(OUT,'xiti3-ch*.json'))):
 arr=json.load(open(f,encoding='utf-8'));added=0
 for q in arr:
  src=os.path.basename(f);key=norm(q.get('question'))
  if not q.get('question') or not q.get('standardSolution') or not q.get('answer'):
   report['invalid'].append([src,q.get('id'),'missing question/solution/answer']);continue
  if key in seen:
   report['duplicates'].append([src,q.get('id'),seen[key]]);continue
  if q.get('type')=='choice':
   if len(q.get('options') or [])!=4 or q.get('correct') not in list('ABCD'):
    report['invalid'].append([src,q.get('id'),'bad choice']);continue
  if q.get('type')=='fill' and str(q.get('question','')).count('____')!=1:
   report['invalid'].append([src,q.get('id'),'bad fill']);continue
  q['id']='GA-B%04d'%nxt;q['subject']='gaodai';q['examOrigin']='习题集'
  if q.get('type')!='choice': q['correct']=''
  if q.get('type')=='subjective': q['options']=[]
  if not q.get('pointKeys'): q['pointKeys']=q.get('points') or []
  if not q.get('solution'): q['solution']=[x for x in re.split(r'\n\s*\n',str(q['standardSolution']).strip()) if x]
  if '习题精选精解' not in str(q.get('source','')):
   q['source']='习题集（高等代数习题精选精解 · '+str(q.get('chapter',''))+'）'
  if not str(q.get('title','')).startswith(str(q.get('category',''))+' · '):
   q['title']=str(q.get('category','综合题'))+' · '+str(q.get('title',''))
  items.append(q);seen[key]=q['id'];nxt+=1;added+=1
 report['files'][os.path.basename(f)]=added;report['added']+=added
json.dump(bank,open(os.path.join(DATA,'bank-algebra.json'),'w',encoding='utf-8',newline='\n'),ensure_ascii=False,indent=2);open(os.path.join(DATA,'bank-algebra.json'),'a',encoding='utf-8',newline='\n').write('\n')
print(json.dumps(report,ensure_ascii=False,indent=1));print('total',len(items))

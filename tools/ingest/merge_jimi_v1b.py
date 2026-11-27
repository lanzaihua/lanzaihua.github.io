import glob,json,re
P='src/data/bank-analysis.json'
d=json.load(open(P,encoding='utf-8'))
items=d['items']
def norm(s):
    s=re.sub(r'\s+','',s or '')
    return s.replace('$','').replace('\\left','').replace('\\right','')
seen={norm(x.get('question','')) for x in items}
maxn=0
for x in items:
    m=re.match(r'MA-(\d+)$',x.get('id',''))
    if m: maxn=max(maxn,int(m.group(1)))
added=[];dups=[];bad=[]
for f in sorted(glob.glob('tools/ingest/out/jimi-v1b-*.json')):
    data=json.load(open(f,encoding='utf-8'))
    if isinstance(data,dict): data=data.get('items') or data.get('questions') or []
    for x in data:
        q=x.get('question','')
        if not q or norm(q) in seen: dups.append(x.get('id')); continue
        sol=x.get('standardSolution','')
        if not sol.startswith(('解：','证明：','答：')): bad.append((x.get('id'),'solution-prefix')); continue
        maxn+=1; x['id']=f'MA-{maxn:04d}'
        for k in ['options','points','pitfalls','tags','relatedEntries']:
            if not isinstance(x.get(k),list): x[k]=[]
        if not isinstance(x.get('solution'),list) or not x['solution']:
            x['solution']=re.split(r'\n{2,}',sol)
        for k in ['correct','answer','detailedAnalysis','verification']:
            x.setdefault(k,'')
        x.setdefault('subject','shufen'); x.setdefault('examOrigin','习题集'); x.setdefault('type','subjective')
        x.setdefault('pointKeys',[]); x.setdefault('templateId','')
        items.append(x); seen.add(norm(q)); added.append(x['id'])
json.dump(d,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
open(P,'a',encoding='utf-8').write('\n')
print(json.dumps({'added':len(added),'dups':dups,'bad':bad,'first':added[:3],'last':added[-3:]},ensure_ascii=False))

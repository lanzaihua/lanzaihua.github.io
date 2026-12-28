import re,yaml,subprocess,sys
from pathlib import Path
base=Path(__file__).resolve().parent
old=yaml.safe_load((base/'original-pages-v4.yml').read_text());actual=base.parent/'workflows'/'pages.yml';w=yaml.safe_load((actual if actual.is_file() else base/'pages-v5.candidate.yml').read_text())
assert w['on']==old[True] and w['permissions']=={} and w['concurrency']==old['concurrency']
assert set(w['jobs'])==set(old['jobs'])
assert all(j['if']==old['jobs'][name]['if'] for name,j in w['jobs'].items())
p={'publish-timed-overlay','restore-timed-overlay'}
refs=[]
for name,j in w['jobs'].items():
 assert all(v!='write' for k,v in j['permissions'].items()) if name not in p else j['permissions']['pages']==j['permissions']['id-token']=='write'
 assert all(v not in ('pull_request','push') for v in j.get('on',{}))
 for st in j['steps']:
  env=st.get('env',{})
  if 'NOTEBOOK_QA_READ_ONLY_TOKEN' in env:assert j.get('environment',{}).get('name') in ('github-pages','notebook-qa-readonly')
  if 'NOTEBOOK_QA_TIMED_PREVIEW_RECEIPT_B64' in env or 'NOTEBOOK_QA_TIMED_PREVIEW_RECEIPT_SIG' in env:assert name=='publish-timed-overlay' and st.get('id')=='gate' and j.get('environment',{}).get('name')=='github-pages'
  if 'NOTEBOOK_QA_D1_READ_TOKEN' in env:assert name=='publish-timed-overlay' and st.get('id')=='gate'
  if 'APPROVED_TIMED_PUBLISH_LEASE' in env or 'APPROVED_TIMED_RESTORE_LEASE' in env:assert j.get('environment',{}).get('name')=='github-pages'
  if 'uses' in st:
   assert re.fullmatch(r'actions/[a-z-]+@[0-9a-f]{40}',st['uses'])
   if 'deploy-pages' in st['uses']:assert name in p and st['if']=='steps.gate.outputs.action == '+("'publish'" if name.startswith('publish') else "'restore'")
  for f in re.findall(r'\.github/qa-v5/([A-Za-z0-9_./-]+\.py)',st.get('run','')):
   q=base/f;assert q.is_file(),f;refs.append(q);compile(q.read_bytes(),str(q),'exec')
  if 'batch.json' in st.get('run',''):assert '.github/workflows/batch.json' not in st['run']
  if st.get('name')=='Verify exact public route and signup proof POST without credentials':assert not env
 for s in old['jobs'][name]['steps']:
  if 'name' in s:assert sum(x.get('name')==s['name'] for x in j['steps'])==1,(name,s['name'])
assert set(w['jobs']['restore-timed-overlay']['needs'])=={'package','rollback-watch'}
assert set(w['jobs']['publish-timed-overlay']['needs'])=={'package','inspect-protected-lease-before-open'}
assert w['jobs']['rollback-watch']['environment']=={'name':'notebook-qa-readonly','deployment':False}
assert w['jobs']['inspect-protected-lease-before-open']['environment']=={'name':'github-pages','deployment':False}
assert 'NOTEBOOK_QA_READ_ONLY_TOKEN' not in str(w['jobs']['restore-timed-overlay'])
assert 'NOTEBOOK_QA_TIMED_PREVIEW_RECEIPT' not in str(w['jobs']['restore-timed-overlay'])
assert 'NOTEBOOK_QA_D1_READ_TOKEN' not in str(w['jobs']['restore-timed-overlay'])
print(f'Workflow static wiring: {len(w["jobs"])} original jobs, {len(set(refs))} V5 scripts compiled, exact original protected step labels, isolated credential scope, restore independent of CF secrets; no dispatch.')

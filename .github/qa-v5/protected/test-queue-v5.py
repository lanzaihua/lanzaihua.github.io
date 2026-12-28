import importlib
q=importlib.import_module('active-pages-operations')
own={'id':1,'head_sha':'a'*40,'workflow_id':393135586,'head_branch':q.gate.REF.removeprefix('refs/heads/'),'event':'workflow_dispatch','run_attempt':1,'actor':{'login':'fixture'}}
peer=own|{'id':2}
def read(rows):
 return lambda path:{'workflow_runs':rows if 'status=in_progress' in path else [],'total_count':len(rows) if 'status=in_progress' in path else 0}
q.no_other_active_actions(read([own]),own,pause=lambda x:None)
q.no_other_active_actions(read([own,peer]),own,allowed_peer=peer,pause=lambda x:None)
for rows in [[own,peer],[own|{'head_sha':'b'*40}],[own|{'actor':{'login':'foreign'}}],[own,own]]:
 try:q.no_other_active_actions(read(rows),own,pause=lambda x:None)
 except ValueError:pass
 else:raise AssertionError('foreign/duplicate run accepted')
print('Exact current queue isolation, authorized peer only, 4 mismatch/duplicate cases refused.')

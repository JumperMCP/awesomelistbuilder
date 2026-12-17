"""Offline check of model outputs, browser runs and the frozen comparisons."""
import json
from pathlib import Path
from narrow import cases, entries, evaluate, schemas, task

folder=Path(__file__).resolve().parents[2]/'PRD/evidence'
previous=json.loads((folder/'2026-12-17_audit.json').read_text())
study=json.loads((folder/'2026-12-17_evidence-only.json').read_text())
assert study["baseline"]=="21950c54c1f3885302b924ada116e7b75acd6bd1"
assert len(entries)==5
for name in ["1.5B","3B"]:
    old=previous['calls'][name]
    new=study['models'][name]
    assert new['model']==old['model']
    assert sorted(r['index'] for r in new['choices'])==list(range(5))
    for row in new['choices']:
        i=row['index']
        result=evaluate(i,row['raw'])
        assert all(row[k]==v for k,v in result.items())
        full,prompt=task(i,False)
        narrow,shorter=task(i)
        assert shorter==prompt.replace('Include the required name. ','')
        assert list(narrow['parameters']['properties'])==['evidence']
        assert full['parameters']['properties']['evidence']==narrow['parameters']['properties']['evidence']
    print(name,'full / alias / link only',*[sum(r['accepted'] for r in old['choices'] if r['arm']==a)
        for a in ('current','alias')],sum(r['accepted'] for r in new['choices']))
    print('Narrow extra fields',sum(bool(r['extras']) for r in new['choices']))
rows=study['browser']['reader']
assert sorted(r['index'] for r in rows)==list(range(5))
for r in rows:
    x=entries[r['index']]
    assert r['from']=='single' and r['matchesIntent'] and (r['url'],r['evidence'])==(x['home'],x['proof'])
assert set(study['browser']['guards'])=={'correct','undo','wrong','stale','extra','cancel'}
assert study['chatgptUI']['nativeTools']==0
print('Native controlled reader checks',len(rows))
print('Separate UI observation',study['chatgptUI']['verified'])
print('Wide-form control',study['browser']['control'])

frontier=json.loads((folder/'2026-12-17_frontier.json').read_text())
for case,response in zip(cases(),frontier['responses'],strict=True):
    assert case['id']==response['id']
    index,arm=case['id'].split('-')
    i=int(index)
    call=json.loads(response['raw'])
    tool=case['tools'][0]['function']
    assert call['name']==tool['name']
    args=call['arguments']
    assert set(tool['parameters']['required'])<=args.keys()<=tool['parameters']['properties'].keys()
    assert args['evidence']==entries[i]['proof']
    for k,v in args.items():
        if k!='evidence':
            assert schemas[i]['fixed'][k]==v
    print('ChatGPT schema',case['id'],'exact, keys',list(args))

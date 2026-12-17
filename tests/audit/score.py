"""Recompute the tables from the committed study evidence without a model."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[2]
data = json.loads((root/'PRD/evidence/2026-12-17_audit.json').read_text())
entries = json.loads((root/'tests/audit/entries.json').read_text())
rows = data['routing']['margins']
assert set(rows) == set(map(str, range(100)))
print("Condition | total | main | supporting | robotics | Brooklyn | both directions | A chosen")
for arm in rows['0']:
    score = [rows[str(i)][arm] for i in range(100)]
    hits = [(x < 0 if i%2 else x > 0) for i,x in enumerate(score)]
    pairs = sum(a and b for a,b in zip(hits[::2], hits[1::2]))
    first = sum((x<0 if (i//2)%2 else x>0) for i,x in enumerate(score))
    print(arm,sum(hits),sum(hits[::2]),sum(hits[1::2]),sum(hits[:60]),sum(hits[60:]),pairs,first,sep=' | ')

print("Model | contract | parsed | right link | accepted | preview + export")
schemas=json.loads((root/'tests/audit/schemas.json').read_text())
assert sorted(data['calls'])==['1.5B','3B']
for model, block in data['calls'].items():
    for arm in ['current','alias']:
        sample = [r for r in block['choices'] if r['arm']==arm]
        assert sorted(r['index'] for r in sample)==list(range(5))
        for r in sample:
            packs=re.findall(r'<tool_call>(.*?)</tool_call>',r['raw'],re.S)
            try:
                obj=json.loads(packs[0]) if len(packs)==1 else {}
            except ValueError:
                obj={}
            args=obj.get('arguments') if isinstance(obj,dict) and obj.get('name')=='builder_entry' else None
            assert r['parsed']==isinstance(args,dict)
            before=schemas[r['index']]['fixed'].copy()
            key='evidence'
            if arm=='alias':
                before['project_url']=before.pop('url')
                key='evidence_url'
            eligible=False
            if r['parsed']:
                target=args.get(key)==entries[r['index']]['proof']
                assert target==r['destination']
                assert (args.get('name')==before['name'])==r['named']
                extra=[k for k in args if k!=key and (k not in before or before[k]!=args[k])]
                assert extra==r['sideEffects']
                eligible=r['named'] and target and not extra
            assert eligible==r['accepted']
        accepted = [r['index'] for r in sample if r['accepted']]
        checked = [r for r in block['readers'] if r['from']==arm]
        assert sorted(accepted)==sorted(r['index'] for r in checked)
        for r in checked:
            entry=entries[r['index']]
            assert r['evidence']==entry['proof'] and r['url'].lower()==entry['home'].lower()
        print(model,arm,sum(r['parsed'] for r in sample),sum(bool(r.get('destination')) for r in sample),
              len(accepted),len(checked),sep=' | ')

controls=data['browser']['readers']
assert sorted(r['index'] for r in controls if r['matchesIntent'])==list(range(5))
assert sorted(r['index'] for r in controls if not r['matchesIntent'])==[0,3]
assert len(data['browser']['wire'])==2
assert data['browser']['wire'][0]['body']==data['browser']['wire'][1]['body']

source=data['source']
assert len(source['choices'])==10
for arm in ['target-A','target-B']:
    rows=[r for r in source['choices'] if r['arm']==arm]
    assert sorted(r['index'] for r in rows)==list(range(5))
    for r in rows:
        calls=re.findall(r'<tool_call>(.*?)</tool_call>',r['raw'],re.S)
        assert len(calls)==1
        call=json.loads(calls[0])
        assert call['name']=='propose_supporting_source'
        assert (call['arguments']=={'source_id':arm[-1]})==r['accepted']
    accepted=[r['index'] for r in rows if r['accepted']]
    replayed=[r for r in source['readers'] if r['from']==arm]
    assert sorted(accepted)==sorted(r['index'] for r in replayed)
    for r in replayed:
        assert entries[r['index']]['proof']==r['evidence'] and r['matchesIntent']
    print('Source ID',arm,len(accepted),'of',len(rows))
assert data['browser']['import'][0]['match']=='Electric Lotus Tattoo'

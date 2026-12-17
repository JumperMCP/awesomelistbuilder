import test from 'node:test'
import assert from 'node:assert/strict'
import {compareRecommendations,applyRecommendations} from '../docs/reconcile.mjs'
import {project,publication} from '../docs/output.mjs'
import {add,draft,validate} from '../docs/model.mjs'

function example(){
  const d=draft('Create Awesome Robotics. Include Gazebo and ROS 2.',{sources:[],date:'2026-12-17'})
  d.items=[]
  const x=add(d,{name:'Arm [v1]',url:'https://example.com/arm(1)',description:'Use the [manual] for A & B.'},'Hardware')
  x.status='included';x.evidence='https://example.com/docs'
  x.reason='Private rationale';x.insight='Expert wording'
  const p=project(d),base={items:p.doc.items}
  d.history.push(base)
  const {readme}=publication(p)
  return {x,d,compare:text=>compareRecommendations(d,base,text),readme,edited:readme.replace('Use the','Read the')}
}

test('community, convergent and independent edits preserve other fields',()=>{
  const {d,x,readme,compare,edited}=example()
  assert.equal(compare(readme).matched,1)
  assert.deepEqual(compare(readme).changes,[])
  const rows=compare(edited).changes
  assert.equal(rows.length,1)
  assert.equal(rows[0].conflict,false)
  assert.equal(rows[0].incoming,'Read the [manual] for A & B.')
  x.description='My own wording'
  assert.equal(compare(readme).changes.length,0)
  const conflict=compare(edited).changes
  assert.equal(conflict[0].conflict,true)
  assert.throws(()=>applyRecommendations(d,d.rev,rows))
  assert.throws(()=>applyRecommendations(d,d.rev-1,conflict))
  applyRecommendations(d,d.rev,conflict)
  assert.equal(compare(edited).changes.length,0)
  assert.equal(x.reason,'Private rationale')
  assert.equal(x.insight,'Expert wording')
  assert.equal(x.evidence,'https://example.com/docs')
  validate(d)
})
test('skip uncertain identities, inline links, duplicates, fences and exclusions',()=>{
  const {compare,x,edited}=example()
  for(const m of [edited+edited,edited.replace('example.com/arm','example.com/other'),
    edited.replace('Arm','Leg'),edited.replace('Read the','Open [this](https://example.com/) then'),
    '~~~md\n'+edited+'\n~~~',edited.replace('Read the','x'.repeat(1501))]){
    assert.equal(compare(m).skipped.length,1)
    assert.equal(compare(m).changes.length,0)
  }
  x.status='excluded'
  assert.equal(compare(edited).changes.length,0)
})

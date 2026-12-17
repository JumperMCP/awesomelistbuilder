// Isolated test origin only. The served assets and UI remain unchanged.
// Reuse the real editor, native proposal, save, reload, preview and export.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {trial}=require('./reader.cjs')
const entries=require('./entries.json')
const schemas=require('./schemas.json')
const description='Propose a supporting link for the open entry.'
const study={
  module(source){
    function replace(needle,replacement){
      assert.equal(source.split(needle).length,2,needle)
      source=source.replace(needle,()=>replacement)
    }
    replace('  const entry=kind===\'entry\'\n  if(entry){',`
  const entry=kind==='entry'
  const single=!!(entry&&item&&window.testEvidenceOnly)
  if(single){
    // Assemble one form before connection. The original controls remain visible
    // as context. Only the evidence control belongs to this proposal.
    description='${description}'
    const template=document.createElement('template')
    template.innerHTML=body
    for(const control of template.content.querySelectorAll('input,textarea,select')){
      if(control.name==='evidence')control.required=true
      else{
        control.removeAttribute('name')
        control.removeAttribute('toolparamdescription')
        control.disabled=true
      }
    }
    body=template.innerHTML
  }
  if(entry){`)
    replace('editing={kind,k,rev,form,initial:', 'editing={kind,k,rev,form,single,initial:')
    replace("}else if(f.id==='edit')apply(v,actor)",`
  }else if(f.id==='edit'&&editing?.single){
    const {form,k,rev}=editing
    if(f!==form||rev!==d.rev||k!==selected||!findItem(k))throw Error('Stale entry')
    if(Object.keys(v).length!==1||!Object.hasOwn(v,'evidence')||!safe(v.evidence))throw Error('Expected one HTTPS link')
    change('Edited evidence',()=>{
      const target=findItem(k)
      target.evidence=v.evidence
      if(editing.manual.has('evidence'))target.manual=[...new Set([...manualFields(target),'evidence'])]
    },actor,k)
    locate(k)
  }else if(f.id==='edit')apply(v,actor)`)
    // The unnamed Expert insight must not enter the restricted commit path.
    replace('if(insight)fields.insight=', 'if(insight&&!insight.disabled)fields.insight=')
    return source+`
      window.studyRead=()=>structuredClone(d.items)
      window.studyStale=()=>{editing.rev--}
      window.studyWrong=()=>{editing.k=d.items.find(x=>x.id!==selected).id}
    `
  },
  async exercise({current,page,button,field,el,use,edit,read,before,item,index,x,note}){
    assert.deepEqual(current,{name:'builder_entry',description,parameters:{
      type:'object',properties:{evidence:schemas[index].current.parameters.properties.evidence},required:['evidence']
    }})
    this.initial=await page.evaluate(()=>window.studyRead())
    const original=this.initial.find(v=>v.id===item.id)
    assert.equal(original.reason,note)
    this.reminder=original.revisit
    assert(this.reminder)
    this.id=item.id
    if(index!==0)return
    const again=async()=>{
      await button('Cancel').click()
      await el.waitFor({state:'detached'})
      await edit()
      await page.waitForFunction(async()=> (await document.modelContext.getTools()).some(t=>t.name==='builder_entry'))
    }
    const unchanged=async()=>{
      assert.deepEqual(await page.evaluate(()=>window.studyRead()),this.initial)
      assert.equal((await read()).revision,before.revision)
    }
    const start=async args=>{
      const state={result:null}
      state.promise=use('builder_entry',args).then(v=>state.result=v,e=>state.result={error:e.message})
      await el.locator('.agent-note').waitFor()
      return state
    }
    // A cancellation cannot advance the revision or save a value.
    await start({evidence:x.proof})
    await unchanged()
    await again()
    await unchanged()
    // Reject an unexpected named control, a stale revision and a wrong entry.
    for(const fault of ['extra','stale','wrong']){
      const pending=await start({evidence:x.proof})
      await page.evaluate(kind=>{
        if(kind==='extra'){
          const input=document.createElement('input')
          input.type='hidden';input.name='reason';input.value='replace'
          document.querySelector('#edit').append(input)
        }else if(kind==='stale')window.studyStale()
        else window.studyWrong()
      },fault)
      await button('Apply changes').click()
      const response=await pending.promise
      assert.equal(response.ok,false,JSON.stringify(response))
      assert.match(response.error,fault==='extra'?/Expected one/:/Stale/)
      await unchanged()
      await again()
    }
    // The Expert can replace the suggestion. Undo and reopen before the scored edit.
    const pending=await start({evidence:x.home})
    await field('evidence').fill(x.proof)
    await button('Apply changes').click()
    assert((await pending.promise).ok)
    assert.equal((await read()).rows.find(r=>r.id===item.id).evidence,x.proof)
    await button('Undo').click()
    before.revision=(await read()).revision
    assert.deepEqual(await page.evaluate(()=>window.studyRead()),this.initial)
    await edit()
    await page.waitForFunction(async()=> (await document.modelContext.getTools()).some(t=>t.name==='builder_entry'))
    console.log('GUARDS cancel extra stale wrong correct undo')
  },
  async verify(page,link){
    const after=await page.evaluate(()=>window.studyRead())
    assert.deepEqual(after,this.initial.map(item=>item.id===this.id?{...item,evidence:link}:item))
  }
}
async function main(){
  const browser=await chromium.launch({args:['--enable-blink-features=WebMCP']})
  try{
    console.log('BROWSER',browser.version())
    for(const [index,x] of entries.entries()){
      await trial(browser,index,{link:x.proof,arm:'single'},false,study)
    }
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

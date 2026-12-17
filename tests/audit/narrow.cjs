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
  async control({page,button,field,el,use,edit,read,before,item,x,note}){
    // A fixed negative control on the original form, local test data only.
    // Recreate the two blank private arguments observed on Greenpoint.
    await edit()
    await page.waitForFunction(async()=> (await document.modelContext.getTools()).some(t=>t.name==='builder_entry'))
    assert.equal(await field('reason').inputValue(),note)
    const reminder=await field('revisit').inputValue()
    assert(reminder)
    const initial=await page.evaluate(()=>window.studyRead())
    const request=use('builder_entry',{name:item.name,url:item.url,section:item.section,
      description:item.description,status:item.status,evidence:x.proof,reason:'',revisit:''})
    await el.locator('.agent-note').waitFor()
    const preview={reason:await field('reason').inputValue(),revisit:await field('revisit').inputValue()}
    const privateVisible=await field('reason').isVisible()
    assert.deepEqual(await page.evaluate(()=>window.studyRead()),initial)
    await button('Apply changes').click()
    const ack=await request
    assert(ack.ok)
    const changed=(await page.evaluate(()=>window.studyRead())).find(a=>a.id===item.id)
    assert.equal(changed.evidence,x.proof)
    await button('Save').click()
    await page.reload()
    await button('Open draft').click()
    await button(before.title).click()
    await page.waitForFunction(async()=> (await document.modelContext.getTools()).some(t=>t.name==='builder_draft'))
    const reopened=(await page.evaluate(()=>window.studyRead())).find(a=>a.id===item.id)
    assert.deepEqual(reopened,changed)
    console.log('CONTROL',JSON.stringify({privateVisible,preview,receipt:ack.ok,reasonRetained:reopened.reason===note,reminderRetained:reopened.revisit===reminder}))
    assert.deepEqual(preview,{reason:note,revisit:reminder})
    assert.equal(reopened.reason,note)
    assert.equal(reopened.revisit,reminder)
    // Restore the synthetic fixture by ordinary manual editing.
    await edit()
    await field('evidence').fill('')
    await button('Project details').click()
    await field('reason').fill(note)
    await field('revisit').fill(reminder)
    await button('Close details').click()
    await button('Apply changes').click()
    const fresh=await read()
    assert.deepEqual(fresh.rows,before.rows)
    before.revision=fresh.revision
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

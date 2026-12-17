// Run from repo root. Both arms use the same browser, reads and editorial task.
// Only the active entry editor loses the form annotations in the ordinary arm.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {performance}=require('node:perf_hooks')
const {createHash}=require('node:crypto')
const root=path.resolve(__dirname,'../docs')
const origin='https://builder.example.test'
const hash=x=>createHash('sha256').update(x).digest('hex')
const plans=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null
const policy=plans?'model':'fixed'
const tasks=[
  {name:'Gazebo',text:'Check the simulated sensor output before connecting the arm.',guide:'https://gazebosim.org/docs/harmonic/sensors/'},
  {name:'Franka ROS 2',text:'Inspect joint states in RViz during hardware setup.',guide:'https://frankarobotics.github.io/docs/doc/franka_ros2_jazzy/franka_bringup/doc/index.html'}
]
const secret='PRIVATE FIXTURE 7839'
const insight='Recheck the joint limits before a trial.'
const menus={}
const explain=process.env.FIELD_HELP==='1'
const help={}
const rows=[]
const comparable=doc=>{
  const ids=new Map(doc.sections.map(s=>[s.id,s.title]))
  return {...doc,sections:doc.sections.map(({id,...s})=>s),items:doc.items.map(({id,sections,...v})=>({...v,sections:sections.map(k=>{assert(ids.has(k));return ids.get(k)})}))}
}
async function trial(browser,n,task,mode){
  const native=mode==='declarative'
  const stat={n,project:task.name,mode,policy,attempts:0}
  rows.push(stat)
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',serviceWorkers:'block'})
  try{
    const page=await context.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(6000)
    await context.route('**/*',route=>{
      const url=new URL(route.request().url())
      const file=path.resolve(root,url.pathname.slice(1)||'index.html')
      if(url.origin!==origin||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort()
      return route.fulfill({path:file,...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})})
    })
    const button=name=>page.getByRole('button',{name,exact:true})
    const use=(name,args={})=>page.evaluate(async({name,args})=>{
      const mc=document.modelContext
      const tool=(await mc.getTools()).find(t=>t.name===name)
      if(!tool)throw Error('missing '+name)
      const r=await mc.executeTool(tool,args)
      return typeof r==='string'?JSON.parse(r):r
    },{name,args})
    await page.goto(origin)
    await page.waitForFunction(async()=> (await document.modelContext.getTools()).some(x=>x.name==='builder_sources'))
    const sources=await use('builder_sources',{query:'robotics'})
    assert(sources.total>=3)
    stat.sources=sources.total
    // Give both arms identical projects, group decisions and public output.
    await button('Run example').click()
    await button('Require hardware guides').click()
    await button('Edit '+task.name).click()
    const form=page.locator('#edit')
    await form.waitFor()
    const read=()=>use('builder_draft',{query:task.name})
    const cell=name=>form.getByLabel(name,{exact:true})
    // Remove the fixture's answers so an old value cannot pass as a saved correction.
    assert.equal(await cell('Evidence URL').inputValue(),task.guide)
    await cell('Evidence URL').fill('')
    await cell('Recommendation').fill('')
    await button('Apply changes').click()
    const before=await read()
    const item=before.rows.find(r=>r.name===task.name)
    assert.equal(item.evidence,'')
    assert.equal(item.description,'')
    assert.equal(item.status,'included')
    const open=async()=>{
      await button('Edit '+task.name).click()
      if(explain)await form.evaluate(native=>{
        for(const [name,text] of Object.entries({
          url:'The homepage identifying the project. Keep this link unchanged.',
          evidence:'The supporting link for this recommendation, for example a setup guide.'
        })){
          const field=document.querySelector('#edit').elements[name]
          field.setAttribute('title',text)
          if(native)field.setAttribute('toolparamdescription',text)
        }
      },native)
      if(!native)await form.evaluate(el=>{
        for(const a of ['toolname','tooldescription'])el.removeAttribute(a)
        for(const p of el.querySelectorAll('[toolparamdescription]'))p.removeAttribute('toolparamdescription')
      })
      await page.waitForFunction(async expected=>(await document.modelContext.getTools()).some(t=>t.name==='builder_entry')===expected,native)
    }
    await open()
    await page.evaluate(()=>{
      window.submissions=[]
      document.addEventListener('submit',e=>{
        if(e.target.id==='edit')window.submissions.push(!!e.agentInvoked)
      },true)
    })
    const tools=await page.evaluate(async()=> (await document.modelContext.getTools()).map(t=>t.name))
    assert(tools.includes('builder_sources')&&tools.includes('builder_draft'))
    assert.equal(tools.includes('builder_entry'),native)
    const controls=await form.evaluate(el=>Array.from(el.querySelectorAll('input,select,textarea'),x=>[x.name,x.getAttribute('aria-label'),x.type,x.required,x.maxLength]))
    stat.controls=hash(JSON.stringify(controls)).slice(0,10)
    // The model chooses where to put two supplied values. The driver preserves
    // unchanged identity/section/status fields required by the native tool.
    const menu=await page.evaluate(async native=>{
      if(!native)return Array.from(document.querySelectorAll('#edit input,#edit textarea,#edit select')).filter(x=>x.checkVisibility()).map(x=>x.getAttribute('aria-label')||x.labels[0].innerText.split('·')[0].trim())
      const tool=(await document.modelContext.getTools()).find(t=>t.name==='builder_entry')
      const schema=tool.inputSchema||tool.naturalLanguageProperties?.inputSchema
      return Object.keys(schema?.properties||{})
    },native)
    if(explain){
      help[mode]=await page.evaluate(async native=>{
        const tool=native?(await document.modelContext.getTools()).find(t=>t.name==='builder_entry'):null
        const form=document.querySelector('#edit')
        return Object.fromEntries(['url','evidence'].map(key=>{
          const el=form.elements[key]
          return native?[key,(tool.inputSchema||tool.naturalLanguageProperties.inputSchema).properties[key].description]:[el.getAttribute('aria-label'),el.title]
        }))
      },native)
      if(!menus[mode])console.log('HELP',mode,JSON.stringify(help[mode]))
      for(const text of Object.values(help[mode]))assert(text)
      if(plans)assert.deepEqual(help[mode],plans.help[mode])
    }
    if(!menus[mode])console.log('FIELDS',mode,JSON.stringify(menu))
    menus[mode]=menu
    const fields=plans?plans[task.name][mode]:(native?['description','evidence']:['Recommendation','Evidence URL'])
    if(plans)assert.deepEqual(menu,plans.menus[mode])
    stat.fields=fields
    stat.attempts++
    if(!Array.isArray(fields)||fields.length!==2||fields.some(k=>!menu.includes(k))||fields[0]===fields[1])throw Error('Invalid field choice')
    // Only the two expected destinations can receive data. Misrouted
    // suggestions are scored without typing into an unrelated field.
    const expected=native?['description','evidence']:['Recommendation','Evidence URL']
    if(fields.some((field,i)=>field!==expected[i]))throw Error('Wrong destination')
    // No navigation, arbitrary selectors or generated executable code.
    const proposal={[fields[0]]:task.text,[fields[1]]:item.url}
    const started=performance.now()
    let pending
    if(native){
      pending=use('builder_entry',{name:item.name,url:item.url,section:item.section,status:item.status,...proposal}).catch(e=>({error:e.message}))
      await form.locator('.agent-note').waitFor()
    }else{
      for(const [key,value] of Object.entries(proposal))await cell(key).fill(value)
    }
    await page.waitForFunction(({text,url})=>{
      const f=document.querySelector('#edit')
      return f.elements.description.value===text&&f.elements.evidence.value===url
    },{text:task.text,url:item.url})
    stat.handoffMs=Math.round(performance.now()-started)
    stat.proposal=true
    stat.marker=!!await form.locator('.agent-note').count()
    assert.equal(stat.marker,native)
    assert.deepEqual(await read(),before)
    stat.pending=true
    await cell('Evidence URL').fill(task.guide)
    await form.getByLabel(/Expert insight/).fill(insight)
    await button('Project details').click()
    await page.getByLabel(/Why include this/).fill(secret)
    await button('Close details').click()
    const applied=performance.now()
    await button('Apply changes').click()
    const response=await pending
    if(native)assert.equal(response?.ok,true,JSON.stringify(response))
    const after=await read()
    stat.readbackMs=Math.round(performance.now()-applied)
    assert.equal(after.revision,before.revision+1)
    if(native)assert.equal(response.revision,after.revision)
    const check=(d,description=task.text)=>{
      const x=d.rows.find(r=>r.id===item.id)
      for(const [key,v] of Object.entries({description,evidence:task.guide,insight,url:item.url,status:item.status,section:item.section}))assert.equal(x[key],v,key)
    }
    check(after)
    stat.submissions=await page.evaluate(()=>window.submissions)
    assert.deepEqual(stat.submissions,[native])
    stat.corrected=true
    stat.receipt=!!response?.ok
    await button('Save').click()
    await page.reload()
    await button('Open draft').click()
    await button(before.title).click()
    await page.waitForFunction(async()=> (await document.modelContext.getTools()).some(t=>t.name==='builder_draft'))
    await use('builder_sources',{query:'robotics'})
    const reopened=await read()
    check(reopened)
    assert.equal(reopened.revision,after.revision)
    stat.reopened=true
    // Request a description-only revision after reload. Omit evidence, private
    // rationale and the unnamed Expert field so persistence is exercised.
    await open()
    await button('Project details').click()
    const history=await form.locator('#support p').allTextContents()
    const entry=history.find(line=>line.startsWith('r'+after.revision+' · '))
    assert(entry,'missing saved history row')
    stat.history=entry.split(' · ').at(-1)
    assert.equal(stat.history,native?'Agent proposal reviewed':'Edited by you')
    await button('Close details').click()
    const revised=task.text+' See the guide.'
    let follow
    if(native){
      follow=use('builder_entry',{name:item.name,url:item.url,section:item.section,status:item.status,description:revised}).catch(e=>({error:e.message}))
      await form.locator('.agent-note').waitFor()
    }else await cell('Recommendation').fill(revised)
    assert.equal(await cell('Recommendation').inputValue(),revised)
    assert.equal(await cell('Evidence URL').inputValue(),task.guide)
    assert.equal(await form.locator('[data-insight]').inputValue(),insight)
    assert.equal(await form.locator('[name=reason]').inputValue(),secret)
    const waiting=await read()
    check(waiting)
    assert.equal(waiting.revision,reopened.revision)
    await button('Apply changes').click()
    const ack=await follow
    const updated=await read()
    check(updated,revised)
    assert.equal(updated.revision,reopened.revision+1)
    if(native)assert(ack?.ok&&ack.revision===updated.revision)
    stat.revised=true
    await button('Publish').click()
    await page.getByRole('combobox',{name:'Destination'}).selectOption('zip')
    await button('Review files').click()
    await page.locator('#panel summary').filter({hasText:'Public files'}).click()
    await button('site/list.json').click()
    const raw=await page.locator('#textfile').textContent()
    const doc=JSON.parse(raw)
    const x=doc.items.find(r=>r.name===task.name)
    assert.equal(doc.items.length,9)
    assert.equal(x.description,revised)
    assert.equal(x.fields.insight,insight)
    assert.equal(x.fields.evidence,task.guide)
    assert(!raw.includes(secret))
    assert.deepEqual(errors,[])
    stat.export=hash(JSON.stringify(comparable(doc)))
    stat.ok=true
  }catch(err){
    stat.ok=false
    stat.failure=err.message.slice(0,250)
    console.error(err.stack.slice(0,550))
  }finally{
    await context.close()
    console.log('TRIAL '+JSON.stringify(stat))
  }
}
async function main(){
  const browser=await chromium.launch({args:['--enable-blink-features=WebMCP']})
  try{
    console.log('ENV',browser.version(),require('playwright/package.json').version,hash(fs.readFileSync(path.join(root,'sources.json'))))
    for(let n=1;n<=(plans?1:4);n++)for(const [j,task] of tasks.entries()){
      const order=['ordinary','declarative']
      if((n+j)%2===0)order.reverse()
      for(const mode of order)await trial(browser,n,task,mode)
      const [a,b]=rows.slice(-2)
      if(a.ok&&b.ok)assert.deepEqual([a.controls,a.sources,a.export],[b.controls,b.sources,b.export])
    }
    fs.writeFileSync('inputs.json',JSON.stringify({tasks,menus,help}))
    for(const mode of ['ordinary','declarative']){
      const sample=rows.filter(x=>x.mode===mode)
      console.log('SUMMARY '+JSON.stringify({mode,policy,n:sample.length,success:sample.filter(x=>x.ok).length,receipts:sample.filter(x=>x.receipt).length}))
    }
    // Invalid model selections are measured outcomes. Driver failures fail CI.
    if(rows.some(x=>!x.ok&&(!plans||!['Invalid field choice','Wrong destination'].includes(x.failure))))process.exitCode=1
  }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1})

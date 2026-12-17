const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'../../docs')
const origin='https://builder.example.test'

const entries=require('./entries.json')
const replay=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2])):null
const captures=[]
async function trial(browser,index,plan){
  const x=entries[index]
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

    if(x.topic==='brooklyn'){
      await button('New list').click()
      await page.getByLabel('Publication title').fill('Awesome Tattoos Brooklyn')
      await page.locator('#create [name=links]').fill(entries.filter(e=>e.topic===x.topic).map(e=>'['+e.name+']('+e.home+')').join('\n'))
      await button('Build list').click()
    }else{
      await button('Run example').click()
      await button('Require hardware guides').click()
    }
    const read=()=>use('builder_draft',{query:x.name})
    const row=d=>d.rows.find(r=>r.name===x.name)
    const edit=()=>button('Edit '+x.name).click()
    await edit()
    const el=page.locator('#edit')
    const field=k=>el.locator('[name="'+k+'"]')
    const note='PRIVATE-AUDIT-TEST'
    const insight=x.topic==='brooklyn'?'Ask about availability before traveling.':'Check the guide before installation.'
    await field('description').fill(x.copy)
    await field('evidence').fill('')
    await el.locator('[data-insight]').fill(insight)
    await button('Project details').click()
    await field('reason').fill(note)
    await button('Close details').click()
    await button('Apply changes').click()
    const before=await read(),item=row(before)
    assert.equal(item.url.toLowerCase(),x.home.toLowerCase())
    assert.equal(item.evidence,'')
    assert.equal(item.insight,insight)
    await edit()
    const describe=()=>page.evaluate(async()=>{
      const t=(await document.modelContext.getTools()).find(v=>v.name==='builder_entry')
      const p=t.naturalLanguageProperties||t
      return {name:t.name,description:p.description,parameters:p.inputSchema}
    })
    await page.waitForFunction(async()=> (await document.modelContext.getTools()).some(t=>t.name==='builder_entry'))
    const current=await describe()
    assert(current.parameters.properties.evidence&&current.parameters.properties.url)
    const fixed={name:item.name,url:item.url,status:item.status,description:item.description,section:item.section}
    captures.push({current,fixed})
    if(!plan) console.log('SCHEMA',JSON.stringify({index,current,fixed}))
    // Replay a validated single-field patch. The driver copies the existing row.
    const link=plan?plan.link:x.proof
    assert.equal(link,x.proof)
    const pending=use('builder_entry',{...fixed,evidence:link}).catch(e=>({error:e.message}))
    await el.locator('.agent-note').waitFor()
    assert.equal(await field('evidence').inputValue(),link)
    assert.equal(await field('url').inputValue(),item.url)
    assert.equal(await field('reason').inputValue(),note)
    assert.equal((await read()).revision,before.revision)
    await button('Apply changes').click()
    const ack=await pending
    assert(ack.ok,JSON.stringify(ack))
    const saved=await read()
    assert.equal(ack.revision,saved.revision)
    assert.equal(saved.revision,before.revision+1)
    assert.equal(row(saved).evidence,x.proof)
    await button('Save').click()
    await page.reload()
    await button('Open draft').click()
    await button(before.title).click()
    await page.waitForFunction(async()=> (await document.modelContext.getTools()).some(t=>t.name==='builder_draft'))
    const reopened=row(await read())
    assert.equal(reopened.evidence,x.proof)
    assert.equal(reopened.url,item.url)
    await button('Preview').click()
    const reader=page.locator('li').filter({hasText:x.name}).filter({visible:true}).first()
    await reader.waitFor()
    const urls=await reader.locator('a').evaluateAll(as=>as.map(a=>a.href))
    assert(urls.includes(item.url)&&urls.includes(x.proof),JSON.stringify(urls))
    await button('Exit preview').click()
    await button('Publish').click()
    await page.getByRole('combobox',{name:'Destination'}).selectOption('zip')
    await button('Review files').click()
    await page.locator('#panel summary').filter({hasText:'Public files'}).click()
    await button('site/list.json').click()
    const raw=await page.locator('#textfile').textContent()
    const record=JSON.parse(raw).items.find(r=>r.name===x.name)
    assert.equal(record.url,item.url)
    assert.equal(record.fields.evidence,x.proof)
    assert.equal(record.fields.insight,insight)
    assert(!raw.includes(note))
    assert.deepEqual(errors,[])
    console.log('READER',JSON.stringify({index,from:plan?plan.arm:'control',title:before.title,entry:x.name,url:record.url,evidence:record.fields.evidence,revision:saved.revision}))
  }finally{await context.close()}
}

async function main(){
  const browser=await chromium.launch({args:['--enable-blink-features=WebMCP']})
  try{
    console.log('BROWSER',browser.version())
    if(!replay){
      // Reproduce the adapter's unconditional success in two isolated cases.
      const page=await browser.newPage()
      const probe=await page.evaluate(()=>{
        const form=document.createElement('form')
        form.innerHTML='<input required name="topic">'
        document.body.append(form)
        let submissions=0, writes=0
        form.addEventListener('submit',e=>{submissions++;e.preventDefault()})
        function attempt(value){
          form.elements.topic.value=value
          const reply=form.requestSubmit()
          return {valid:form.checkValidity(),reply:typeof reply,submissions,writes}
        }
        return [attempt(''),attempt('hello')]
      })
      assert.deepEqual(probe.map(p=>[p.valid,p.submissions,p.reply]),[[false,0,'undefined'],[true,1,'undefined']])
      console.log('SUBMIT',JSON.stringify(probe))
      await page.close()
      for(const i of entries.keys())await trial(browser,i,null)
      fs.writeFileSync('audit-input.json',JSON.stringify(captures))
    }else for(const plan of replay) await trial(browser,plan.index,plan)
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

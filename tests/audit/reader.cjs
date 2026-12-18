const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'../../docs')
const origin='https://builder.example.test'

const entries=require('./entries.json')
const replay=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2])):null
const captures=[]
async function trial(browser,index,plan,swap=false,study=null){
  assert(!swap||!plan)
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
      if(study&&url.pathname==='/app.mjs')return route.fulfill({body:study.module(fs.readFileSync(file,'utf8')),contentType:'text/javascript'})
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

    if(index===3&&!plan&&!swap){
      await button('Open draft').click()
      const [chooser]=await Promise.all([page.waitForEvent('filechooser'),button('Open a draft file').click()])
      await chooser.setFiles(path.join(__dirname,'awesome-tattoos-brooklyn.draft.json'))
      await button('Edit '+x.name).waitFor()
      await button('Preview').click()
      for(const studio of entries.filter(t=>t.topic==='brooklyn')){
        const li=page.locator('#reader li').filter({hasText:studio.name})
        assert.equal(await li.getByRole('link',{name:studio.name,exact:true}).getAttribute('href'),studio.home)
        assert.equal(await li.getByRole('link',{name:'Evidence',exact:true}).getAttribute('href'),studio.proof)
      }
      const search=page.locator('#reader input[type=search]')
      await search.fill('park slope')
      assert.equal(await page.locator('#reader li:visible').count(),1)
      assert.match(await page.locator('#reader li:visible').innerText(),/Electric Lotus/)
      console.log('IMPORT',JSON.stringify({count:2,query:'park slope',match:'Electric Lotus Tattoo'}))
      await button('Exit preview').click()
      await page.reload()
    }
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
    // A held row stays selected. The draft reports the current reason separately.
    const hardware=x.name==='Franka ROS 2'
    assert.equal(item.status,'included')
    assert.equal(item.publicationHold,hardware?'Add a direct hardware setup guide.':undefined)
    if(study){
      if(index===3)await study.control({page,button,field,el,use,edit,read,before,item,x,note})
      await page.evaluate(()=>{window.testEvidenceOnly=true})
    }
    await edit()
    const describe=()=>page.evaluate(async()=>{
      const t=(await document.modelContext.getTools()).find(v=>v.name==='builder_entry')
      const p=t.naturalLanguageProperties||t
      return {name:t.name,description:p.description,parameters:p.inputSchema}
    })
    await page.waitForFunction(async()=> (await document.modelContext.getTools()).some(t=>t.name==='builder_entry'))
    const current=await describe()
    if(study)await study.exercise({current,page,button,field,el,use,edit,read,before,item,index,x,note})
    else assert(current.parameters.properties.evidence&&current.parameters.properties.url)
    const fixed={name:item.name,url:item.url,status:item.status,description:item.description,section:item.section}
    captures.push({current,fixed})
    if(!plan) console.log('SCHEMA',JSON.stringify({index,current,fixed}))
    // Replay a validated single-field patch. The driver copies the existing row.
    if(plan)assert.equal(plan.link,x.proof)
    const link=swap?item.url:(plan?plan.link:x.proof)
    const address=swap?x.proof:item.url
    let args=study?{evidence:link}:{...fixed,url:address,evidence:link}
    let reminder
    if(plan?.arm==='frontier-full'){
      // Validate against the archived input before rebinding ephemeral section IDs.
      const original=require('./schemas.json')[index].fixed
      const call=JSON.parse(plan.raw)
      assert.equal(call.name,'builder_entry')
      args=call.arguments
      assert.equal(args.name,original.name)
      assert.equal(args.evidence,x.proof)
      for(const [key,val] of Object.entries(args)){
        if(key==='evidence')continue
        assert(Object.hasOwn(original,key))
        assert.equal(val,original[key])
        if(key==='section')args.section=fixed.section
        else assert.equal(val,fixed[key])
      }
      reminder=await field('revisit').inputValue()
      assert(reminder)
    }
    const pending=use('builder_entry',args).catch(e=>({error:e.message}))
    await el.locator('.agent-note').waitFor()
    assert.equal(await field('evidence').inputValue(),link)
    if(!study){
      assert.equal(await field('url').inputValue(),address)
      assert.equal(await field('reason').inputValue(),note)
    }
    const proposed=await read()
    assert.equal(proposed.revision,before.revision)
    assert.deepEqual(row(proposed),item)
    await button('Apply changes').click()
    const ack=await pending
    assert(ack.ok,JSON.stringify(ack))
    const saved=await read()
    assert.equal(ack.revision,saved.revision)
    assert.equal(saved.revision,before.revision+1)
    assert.equal(row(saved).evidence,link)
    assert.equal(row(saved).publicationHold,undefined)
    if(study)await study.verify(page,link)
    await button('Save').click()
    await page.reload()
    await button('Open draft').click()
    await button(before.title).click()
    await page.waitForFunction(async()=> (await document.modelContext.getTools()).some(t=>t.name==='builder_draft'))
    const reopened=row(await read())
    assert.equal(reopened.evidence,link)
    assert.equal(reopened.url,address)
    assert.deepEqual(reopened,row(saved))
    if(study||reminder){
      // Restoring the reviewed guide clears the derived hold on Franka.
      const expected={...item,evidence:link}
      if(hardware)delete expected.publicationHold
      assert.deepEqual(reopened,expected)
      await edit()
      assert.equal(await field('reason').inputValue(),note)
      assert.equal(await field('revisit').inputValue(),reminder||study.reminder)
      await button('Cancel').click()
    }
    await button('Preview').click()
    const reader=page.locator('li').filter({hasText:x.name}).filter({visible:true}).first()
    await reader.waitFor()
    const urls=await reader.locator('a').evaluateAll(as=>as.map(a=>a.href))
    assert(urls.includes(item.url)&&urls.includes(x.proof),JSON.stringify(urls))
    assert.equal(await reader.getByRole('link',{name:x.name,exact:true}).getAttribute('href'),address)
    assert.equal(await reader.getByRole('link',{name:'Evidence',exact:true}).getAttribute('href'),link)
    await button('Exit preview').click()
    await button('Publish').click()
    await page.getByRole('combobox',{name:'Destination'}).selectOption('zip')
    await button('Review files').click()
    await page.locator('#panel summary').filter({hasText:'Public files'}).click()
    await button('site/list.json').click()
    const raw=await page.locator('#textfile').textContent()
    const record=JSON.parse(raw).items.find(r=>r.name===x.name)
    assert.equal(record.url,address)
    assert.equal(record.fields.evidence,link)
    assert.equal(record.fields.insight,insight)
    assert(!raw.includes(note))
    assert.deepEqual(errors,[])
    console.log('READER',JSON.stringify({index,from:swap?'deliberate-swap':plan?plan.arm:'control',matchesIntent:record.url===item.url&&record.fields.evidence===x.proof,title:before.title,entry:x.name,url:record.url,evidence:record.fields.evidence,revision:saved.revision}))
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
        let submissions=0
        form.addEventListener('submit',e=>{submissions++;e.preventDefault()})
        function attempt(value){
          form.elements.topic.value=value
          const reply=form.requestSubmit()
          return {valid:form.checkValidity(),reply:typeof reply,submissions}
        }
        return [attempt(''),attempt('hello')]
      })
      assert.deepEqual(probe.map(p=>[p.valid,p.submissions,p.reply]),[[false,0,'undefined'],[true,1,'undefined']])
      console.log('SUBMIT',JSON.stringify(probe))
      // A site controls the markup but the receiving service needs legacy keys.
      // Intercept the actual POST on a test origin and verify the serialized body.
      const origin='https://mapping.example.test'
      let body=null
      await page.route('**/*',route=>{
        if(route.request().url()===origin+'/save'){
          body=Object.fromEntries(new URLSearchParams(route.request().postData()))
          return route.fulfill({status:200,contentType:'text/html',body:'<p>Fixture received</p>'})
        }
        if(route.request().url()!==origin+'/')return route.abort()
        return route.fulfill({contentType:'text/html',body:`<form method="post" action="/save" toolname="propose_links" tooldescription="Prepare two links for review">
          <label>Homepage<input type="url" required name="project_url"></label>
          <label>Evidence<input type="url" required name="evidence_url"></label>
          <input type="hidden" name="revision" value="7">
          <button>Apply</button></form>
          <script>document.forms[0].addEventListener('formdata',({formData:d})=>{
            for(const [key,old] of [['project_url','ctl00$Main$site'],['evidence_url','vendor_proof']]){
              d.set(old,d.get(key))
              d.delete(key)
            }
          })</script>`})
      })
      for(const driver of ['manual','native']){
        body=null
        await page.goto(origin)
        const keys=await page.evaluate(async()=>{
          const t=(await document.modelContext.getTools()).find(x=>x.name==='propose_links')
          return Object.keys((t.inputSchema||t.naturalLanguageProperties.inputSchema).properties)
        })
        assert(keys.includes('project_url')&&keys.includes('evidence_url'))
        if(driver==='manual'){
          await page.getByLabel('Homepage').fill(entries[3].home)
          await page.getByLabel('Evidence').fill(entries[3].proof)
        }else{
          await page.evaluate(async links=>{
            const mc=document.modelContext
            const tool=(await mc.getTools()).find(x=>x.name==='propose_links')
            window.action=mc.executeTool(tool,links).catch(()=>null)
          },{project_url:entries[3].home,evidence_url:entries[3].proof})
          await page.waitForFunction(home=>document.forms[0].elements.project_url.value===home,entries[3].home)
          assert.equal(await page.getByLabel('Evidence').inputValue(),entries[3].proof)
          assert.equal(body,null)
        }
        await Promise.all([page.waitForResponse(origin+'/save'),page.getByRole('button',{name:'Apply'}).click()])
        assert.deepEqual(body,{'ctl00$Main$site':entries[3].home,vendor_proof:entries[3].proof,revision:'7'})
        console.log('WIRE',JSON.stringify({driver,keys,body}))
      }
      await page.close()
      for(const i of entries.keys())await trial(browser,i,null)
      fs.writeFileSync('audit-input.json',JSON.stringify(captures))
      for(const i of [0,3])await trial(browser,i,null,true)
    }else if(replay.responses){
      const full=replay.responses.filter(v=>v.id.endsWith('-full'))
      assert.deepEqual(full.map(v=>v.id),entries.map((_,i)=>i+'-full'))
      for(const [index,v] of full.entries())await trial(browser,index,{arm:'frontier-full',link:entries[index].proof,raw:v.raw})
    }else for(const plan of replay) await trial(browser,plan.index,plan)
  }finally{await browser.close()}
}
module.exports={trial}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})

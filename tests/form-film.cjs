// Read-only takes for the form-first film. Run from the repository root.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const origin='https://builder.example.test', root=path.resolve('docs'), out='form-take'
const live='https://jumpermcp.github.io/webmcplet/robotics/'
const guide='https://gazebosim.org/docs/harmonic/sensors/'
const trace=[], size={width:1440,height:900}
fs.mkdirSync(out,{recursive:true})
const log=(event,value)=>{trace.push({event,value});console.log(event,JSON.stringify(value))}
async function run(){
 const browser=await chromium.launch({args:['--enable-blink-features=WebMCP']})
 log('Chromium',browser.version())
 const shot=async(p,key)=>{
   await p.waitForTimeout(310)
   await p.screenshot({path:out+'/'+key+'.png',animations:'disabled',caret:'hide'})
   console.log('Captured',key)
 }
 async function call(p,name,args={}){
   await p.waitForFunction(async name=>(await document.modelContext.getTools()).some(t=>t.name===name),name)
   return p.evaluate(async({name,args})=>{
     const ctx=document.modelContext,tool=(await ctx.getTools()).find(t=>t.name===name)
     const r=await ctx.executeTool(tool,args)
     return typeof r==='string'?JSON.parse(r):r
   },{name,args})
 }
 async function take(native){
   const p=await browser.newPage({viewport:size,deviceScaleFactor:2,reducedMotion:'reduce',serviceWorkers:'block'})
   const mode=native?'declarative':'ordinary'
   p.setDefaultTimeout(6500)
   await p.route('**/*',route=>{
     const u=new URL(route.request().url()),file=path.resolve(root,u.pathname.slice(1)||'index.html')
     if(u.origin!==origin||!file.startsWith(root+path.sep))return route.abort()
     return route.fulfill({path:file,...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})})
   })
   const click=name=>p.getByRole('button',{name,exact:true}).click()
   const tool=(name,args)=>call(p,name,args)
   const snap=k=>shot(p,k)
   const field=name=>p.locator('#edit [name="'+name+'"]')
   const center=async selector=>p.locator(selector).first().evaluate(el=>el.scrollIntoView({block:'center'}))
   await p.goto(origin)
   await p.locator('.record').first().waitFor()
   if(native){
     await snap('sheet')
     await p.evaluate(()=>scrollTo(0,420))
     await snap('rows')
   }
   await click('New list')
   const brief='Build a robotics guide for factory engineers. Start with ROS 2, MoveIt, Gazebo and OpenCV.'
   await p.locator('#create [name=brief]').fill(brief)
   if(native)await snap('brief')
   await click('Build list')
   const first=await tool('builder_draft')
   log(mode+' seeds',first.rows.map(x=>x.name))
   assert.equal(first.total,4)
   if(native)await snap('seeds')
   const sources=await tool('builder_sources')
   log(mode+' sources',sources.rows.map(x=>x.url).slice(0,5))
   if(native){
     await click('Find lists')
     await snap('sources')
     await click('Close')
   }
   const found=[]
   for(const query of ['Franka','Universal Robots','Webots','MuJoCo']){
     const candidates=await tool('builder_candidates',{query})
     found.push(...candidates.rows.filter(x=>x.kind&&x.evidence).map(x=>x.name))
   }
   log(mode+' candidates',[...new Set(found)])
   await p.locator('#policy summary').click()
   if(native)await snap('split')
   await click('Add and split')
   const d=await tool('builder_draft')
   assert.equal(d.total,8)
   const section=t=>d.rows.filter(x=>d.sections.find(s=>s.id===x.section).title===t).map(x=>x.name)
   assert.equal(section('Deployment').length,2)
   assert.equal(section('Simulation').length,3)
   log(mode+' decision',{Simulation:section('Simulation'),Deployment:section('Deployment'),revision:d.revision})
   if(native)await snap('after')
   await click('Form')
   await click('Edit Gazebo')
   const gaz=d.rows.find(x=>x.name==='Gazebo')
   const {name,url,description,section:group,status}=gaz
   assert.equal(gaz.evidence,guide)
   await center('#edit')
   if(native){
     await field('url').fill('')
     await field('evidence').fill('')
     await field('url').focus()
     await snap('blank')
     await field('url').fill(url)
     await snap('url')
     await field('evidence').focus()
     await snap('tab')
     await field('evidence').fill(guide)
     await snap('paste')
     await click('Reset')
   }
   // Start both tests with the same empty citation.
   await field('evidence').fill('')
   await click('Apply changes')
   await click('Edit Gazebo')
   await center('#edit')
   const form=p.locator('#edit')
   if(!native)await form.evaluate(el=>{
     for(const a of ['toolname','tooldescription'])el.removeAttribute(a)
     for(const f of el.querySelectorAll('[toolparamdescription]'))f.removeAttribute('toolparamdescription')
   })
   await p.waitForFunction(async b=>(await document.modelContext.getTools()).some(t=>t.name==='builder_entry')===b,native)
   const read=async()=>{const d=await tool('builder_draft',{query:'Gazebo'});return {revision:d.revision,evidence:d.rows.find(x=>x.name==='Gazebo').evidence}}
   const before=await read()
   assert.equal(before.evidence,'')
   let pending
   if(native){
     pending=tool('builder_entry',{name,url,description,section:group,status,evidence:url})
     await form.locator('.agent-note').waitFor()
   }else await field('evidence').fill(url)
   await center('#edit')
   log(mode+' proposed',{evidence:await field('evidence').inputValue(),registered:native,unchanged:await read()})
   assert.deepEqual(await read(),before)
   await snap(mode+'-proposal')
   if(native){
     await click('X-Ray')
     await field('evidence').focus()
     await center('#xray')
     await snap('contract')
     await p.locator('#pair').click()
     await center('#xray')
     await snap('expert')
     await click('X-Ray')
   }
   await center('#edit')
   await field('evidence').fill(guide)
   await snap(mode+'-correction')
   await click('Apply changes')
   if(native){const receipt=await pending;assert(receipt.ok);log('receipt',{ok:receipt.ok,revision:receipt.revision})}
   const after=await read()
   assert.equal(after.evidence,guide)
   assert.equal(after.revision,before.revision+1)
   log(mode+' readback',after)
   await click('Edit Gazebo')
   await center('#edit')
   if(native)await snap('read')
   await click('Project details')
   const line=p.locator('#support p').filter({hasText:'r'+after.revision+' · '}).first()
   await line.scrollIntoViewIfNeeded()
   const history=await line.innerText()
   log(mode+' history',history)
   assert(history.endsWith(native?'Agent proposal reviewed':'Edited by you'))
   await snap(mode+'-history')
   await p.close()
 }
 try{
   await take(true)
   await take(false)
   const reader=await browser.newPage({viewport:size,deviceScaleFactor:2})
   await reader.route('**/*',r=>r.request().url()===live&&r.request().method()==='GET'?r.continue():r.abort())
   await reader.goto(live)
   const result=await call(reader,'list_find',{query:'Simulation Gazebo'})
   const item=await call(reader,'list_get',{id:result.items[0].id})
   assert.equal(item.name,'Gazebo')
   assert(JSON.stringify(item).includes(guide))
   log('reader',{url:live,name:item.name,evidence:guide})
   await shot(reader,'reader')
   await reader.getByRole('searchbox').fill('Gazebo')
   await shot(reader,'gazebo')
   const docs=await browser.newPage({viewport:size,deviceScaleFactor:2})
   await docs.route('**/*',r=>r.request().url().startsWith('https://gazebosim.org/')&&r.request().method()==='GET'?r.continue():r.abort())
   const response=await docs.goto(guide,{waitUntil:'domcontentloaded'})
   if(response.ok())await shot(docs,'guide')
   for(const link of ['https://jumpermcp.dev/jumper01_256.png','https://raw.githubusercontent.com/snlr308/jumpermcp.dev/main/public/jumper01_256.png']){
     const res=await fetch(link)
     if(res.ok&&res.headers.get('content-type')?.includes('image/png')){
       fs.writeFileSync(out+'/jumper.png',Buffer.from(await res.arrayBuffer()));break
     }
   }
 }finally{
   fs.writeFileSync(out+'/trace.json',JSON.stringify(trace,null,2))
   await browser.close()
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})

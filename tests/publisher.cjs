// Opt-in reproduction of the two Publisher archives and read-only live check.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const url='https://awesome-robotics.snlr308.workers.dev/'
const approved={
  "WEBMCPLET-LICENSE.txt": "740b190bc0502234ad70b9ec95ee5a894c7eb38d63736080fb57ca8651343b71",
  "credits.json": "c81387edb953cc30fdbdbd1a578d58ef8a389b08222d34ca5560d281b9a5899f",
  "index.html": "9e67f8aa108f3a12e21009a686b66ecb04f7d3edd1e87e4f6237c5b6ca0427a7",
  "list.json": "e3b00bcb1968046936a6fe46e09dedad0bf9a77ade86f9aab817a8dd69513fb6",
  "site.js": "66e6839a37f544258753a29255f3bd777515ed6bab56252f4b9d397d99041055",
  "webmcplet.js": "ede79f0d6adc3b8a7f3f7feab36955f20e86ec5e8e7b03241d417bb080c3e507"
}

async function reproduce(){
  const {output}=await import('../docs/output.mjs')
  const {zip}=await import('../docs/archive.mjs')
  const read=file=>fs.readFileSync(path.resolve(__dirname,'../docs',file),'utf8')
  const assets=['vendor/webmcplet.js','vendor/LICENSE','bridge.mjs','site.js'].map(read)
  const pages=read('awesome-list/index.html')
  const doc=JSON.parse(pages.match(/<script id="records" type="application\/json">([^<]+)</)[1])
  const {entries:credits,sources:citations}=JSON.parse(pages.match(/<script type="application\/json" id="credits">([^<]+)</)[1])
  const edition={doc,credits,citations,publisher:'Jumper MCP · Robotics showcase',homepage:'https://jumpermcp.dev/',
    license:'All rights reserved',contact:'',contribution:'Propose a correction with an example and the relevant guide.'}
  assert.equal(output(edition,assets,'pages')['docs/awesome-list/index.html'],pages)
  const original=output(edition,assets,'publisher')
  doc.list.page_url=url
  const restored=output(edition,assets,'publisher')
  assert.deepEqual(Object.keys(restored).sort(),Object.keys(approved).sort())
  assert.deepEqual(Object.keys(restored).filter(k=>original[k]!==restored[k]).sort(),['index.html','list.json'])
  for(const [name,digest] of Object.entries(approved))assert.equal(sha(restored[name]),digest,name)
  for(const [files,bytes,digest] of [
    [original,107749,'5c362301ebf14436b9d8d90c8220e4e255408162ba96616f7cbead161d77fad8'],
    [restored,107719,'97a2c1636d3b1c0c9ed09fe936c18659295bcf5227dbb34a44805eb1d5baf52f']
  ]){
    const archive=zip(files)
    assert.equal(archive.size,bytes)
    assert.equal(sha(new Uint8Array(await archive.arrayBuffer())),digest)
    console.log('Reproduced ZIP',JSON.parse(files['list.json']).list.page_url,bytes,digest)
  }
}

async function main(){
  await reproduce()
  if(process.argv.includes('--offline'))return
  const {chromium}=require('playwright')
  const browser=await chromium.launch({args:['--enable-blink-features=WebMCP']})
  try{
    const page=await browser.newPage({serviceWorkers:'block'})
    page.setDefaultTimeout(15000)
    // The site ZIP loads its two scripts separately from the HTML.
    const allowed=new Set([url,url+'webmcplet.js',url+'site.js'])
    await page.route('**/*',route=>allowed.has(route.request().url())?route.continue():route.abort())
    const response=await page.goto(url)
    assert.equal(response.status(),200)
    const hash=sha(await response.body())
    assert.equal(hash,approved['index.html'])
    for(const [path,digest] of Object.entries(approved)){
      const res=await page.request.get(path==='index.html'?url:url+path,{maxRedirects:0})
      assert.equal(res.status(),200,path)
      assert.equal(sha(await res.body()),digest,path)
      if(path==='list.json'){
        const doc=await res.json()
        assert.equal(doc.list.page_url,url)
        assert.equal(doc.items.length,8)
        assert.equal(doc.sections.length,5)
      }
      console.log('Verified',path,digest)
    }
    console.log('Public HTML',page.url(),hash,browser.version())
    const registry=await page.evaluate(async()=>{
      const {provider,registered,failed}=await WebMCPlet.ready
      return {provider,registered,failed,names:(await document.modelContext.getTools()).map(t=>t.name)}
    })
    console.log('Registered',registry)
    assert.deepEqual(registry.failed,[])
    assert.deepEqual(registry.registered.sort(),['list_find','list_get','list_sections'])
    for(const name of registry.registered)assert.ok(registry.names.includes(name),name)
    const use=(name,args={})=>page.evaluate(async({name,args})=>{
      const registry=document.modelContext
      const tool=(await registry.getTools()).find(t=>t.name===name)
      if(!tool)throw Error('Missing tool '+name)
      const result=await registry.executeTool(tool,args)
      return typeof result==='string'?JSON.parse(result):result
    },{name,args})
    assert.ok((await use('list_sections')).ok)
    for(const [query,name] of [['Deployment Franka','Franka ROS 2'],['lidar','Gazebo']]){
      const result=await use('list_find',{query})
      assert.equal(result.total,1)
      const detail=await use('list_get',{id:result.items[0].id})
      assert.equal(detail.name,name)
      assert.match(JSON.stringify(detail),name==='Gazebo'?/The center ray should read 1 m less/:/franka_bringup/)
      console.log('Public list_find and list_get',query,detail.name)
    }
    await page.getByRole('searchbox').fill('Deployment')
    assert.equal(await page.locator('li:visible').count(),2)
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

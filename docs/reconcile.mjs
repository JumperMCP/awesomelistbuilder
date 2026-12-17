// Compare recommendation text in Builder-generated Markdown against a saved export.
// Trust neither the pasted document nor imported draft history. Never render Markdown.
import {safe,manualFields,today} from './model.mjs'
import {available} from './output.mjs'

const flatten=s=>s.replace(/[\r\n]/g,' ').trim()
const address=s=>safe(s).replaceAll('(','%28').replaceAll(')','%29')
const unescape=s=>s.replace(/\\([\\*_\x60<>\[\]#!|&~])/g,'$1')

export function compareRecommendations(d,base,text){
  if(!d.history.includes(base)||!Array.isArray(base.items)||!base.items.length)throw Error('Choose a previous export.')
  if(!text.trim()||text.length>2000000)throw Error('Paste up to two million characters from the README.')
  const rows=new Map(),changes=[],skipped=[]
  const current=new Map(d.items.map(x=>[x.id,x]))
  // Only top-level project bullets. Nested insights, credits and code stay separate.
  let fence=''
  for(const line of text.split(/\r?\n/)){
    const mark=line.match(/^ {0,3}(\x60{3,}|~{3,})/)
    if(mark){
      if(!fence)fence=mark[1]
      else if(mark[1].startsWith(fence)&&line.trim()===mark[1])fence=''
      continue
    }
    if(fence||!line.startsWith('- ['))continue
    const end=line.indexOf(']('),stop=line.indexOf(')',end+2)
    if(end<4||stop<0)continue
    const url=address(line.slice(end+2,stop))
    if(!url)continue
    const name=unescape(line.slice(3,end))
    // Builder escapes literal brackets in text. Source links follow the prose.
    const tail=line.slice(stop+1).trim()
    const [desc,...links]=tail.startsWith('— ')?tail.slice(2).split(' ['):['']
    // Skip inline Markdown instead of accidentally cutting a sentence in half.
    const validLinks=links.every(link=>/^(?:Evidence|[\w.\\-]+\/[\w.\\-]+)\]\(https:\/\/[^\s()]+\)$/.test(link))
    const value=validLinks?unescape(desc.trim()):''
    rows.set(url,rows.has(url)?null:{name,value})
  }
  let matched=0
  for(const old of base.items){
    const x=current.get(old.id)
    if(!x||!available(x)||typeof old.description!=='string'||typeof old.name!=='string')continue
    const url=address(old.url),row=rows.get(url)
    if(!url||address(x.url)!==url||!row||row.name!==flatten(old.name)||x.name!==old.name){
      skipped.push(x.name)
      continue
    }
    const previous=flatten(old.description),local=flatten(x.description)
    if(row.value===previous||row.value===local){matched++;continue}
    if(!row.value||row.value.length>1500||/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(row.value)){
      skipped.push(x.name)
      continue
    }
    matched++
    changes.push({id:x.id,name:x.name,previous,local:x.description,incoming:row.value,conflict:local!==previous})
  }
  return {changes,skipped,matched}
}

export function applyRecommendations(d,rev,rows){
  if(d.rev!==rev)throw Error('The draft changed. Compare the README again.')
  const items=new Map(d.items.map(x=>[x.id,x]))
  for(const row of rows){
    const x=items.get(row.id)
    if(!x||!available(x)||row.local!==x.description)throw Error('This recommendation changed. Compare again.')
  }
  for(const row of rows){
    const x=items.get(row.id)
    x.manual=[...new Set([...manualFields(x),'description'])]
    x.description=row.incoming
    x.date=today()
  }
}

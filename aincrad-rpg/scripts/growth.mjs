import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=n=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+n+'.json'))
const skills=read('skills').skills,characters=read('characters').characters,builder=new Builder({characters,skills})
const cases=JSON.parse(fs.readFileSync('scripts/snapshots.json'))
const panels=[[22, 45], [23, 47], [42, 23], [35, 23], [31, 38], [23, 44], [22, 42], [45, 22]]
for(const [i,[id,levels]] of Object.entries(cases).entries()){
 const make=(等级,extras={})=>builder.build({档案ID:id,等级,...extras},'己方')
 for(const [level,expected] of Object.entries(levels)){
  const u=make(+level)
  assert.deepEqual(Object.values(u.六维),expected,id+level)
  const {P_ATK,M_ATK}=u.常态数值
  if(level==='1')assert.deepEqual([P_ATK,M_ATK],panels[i])
  console.log(id,level,expected.join('/'),P_ATK,M_ATK)
 }
 const old=make(9,{六维:{...make(9).六维,STR:77}})
 assert.equal(old.六维.STR,77)
 const reload=(u,l)=>make(l,JSON.parse(JSON.stringify({六维:u.六维,growthLevel:u.growthLevel})))
 const next=reload(old,10)
 assert.deepEqual(next.六维,reload(next,10).六维)
 assert.equal(Object.values(next.六维).reduce((a,b)=>a+b),Object.values(old.六维).reduce((a,b)=>a+b)+5)
}

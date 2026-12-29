// A wider smoke test with fresh, disposable battles. Only successful, committed actions count.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import {testSkillIds} from '../runtime/aincrad/test-battle.js'
import {roleSkills} from '../runtime/effects/tactical-vfx-kit.js'
import {planBoardAction} from '../runtime/effects/stage-renderer.js'
import {strokeFor} from '../runtime/effects/role-score.js'
const load=k=>JSON.parse(fs.readFileSync(new URL('../runtime/data-schemas/'+k+'.json',import.meta.url),'utf8'))[k]
const dict=Object.fromEntries(['characters','skills','enemies','bosses'].map(k=>[k,load(k)]))
const builder=new Builder(dict)
const p=(列,行)=>({列,行}),dist=(a,b)=>Math.abs(a.列-b.列)+Math.abs(a.行-b.行)
const heroes=Object.keys(dict.characters).filter(k=>roleSkills(k).length)
const make=(key,position)=>{
 const owned=[...new Set(testSkillIds(dict.skills,key))].filter(k=>dict.skills[k]&&(dict.skills[k].minLevel||1)<=49)
 let slots=9
 const gear=owned.filter(k=>dict.skills[k].slotCost===0||dict.skills[k].用途==='被动'||['char-akane-analyze','char-akane-enact','kana-stage-switch'].includes(k)||slots-->0)
 return builder.build({档案ID:key,出场称呼:dict.characters[key].name,等级:49,位置:position,精神判定启用:false,操控:'是',...(owned.length?{learnedSkillIds:owned,equippedSkillIds:gear}:{})},'己方')
}
const dummy=(name,pos)=>{
 const u=builder.build({档案ID:'f01-m1-tusker-boar',等级:49,位置:pos,出场称呼:name,显示名称:name,精神判定启用:false,等阶:'普通'},'敌方')
 u.常态数值.最大生命=u.当前资源.生命=30000
 return u
}

import {prepareTrial,trialSummary} from '../runtime/aincrad/skill-rehearsal.js'
const errors=[],counts={},empty=[]
let total=0
for(const key of heroes){
  for(const id of roleSkills(key)){
    const role=dict.characters[key].name
    try{
      const scene=prepareTrial(builder,key,id)
      if(scene.reason)throw Error(scene.reason)
      const {skill,events,source,state}=scene
      assert.equal(skill.id,id)
      assert(source&&events?.length&&state?.单位?.length)
      assert(events.some(e=>e.类型==='技能'&&e.技能ID===id))
      for(const v of state.单位)for(const n of Object.values(v.当前资源))assert(Number.isFinite(n),id+' 出现异常数值')
      counts[key]=(counts[key]||0)+1;total++
      if(!events.some(e=>['伤害','恢复','获得护盾','护盾','施加状态','状态','位移','放置物件'].includes(e.类型)))empty.push([key,id,[...new Set(events.map(e=>e.类型))].slice(0,5)])
    }catch(err){errors.push([key,id,err.message])}
  }
}
console.log(JSON.stringify({total,roles:Object.keys(counts).length,errors,nonDamage:empty.length}))
if(process.env.AURORA_TRIAL_LOG)fs.writeFileSync(process.env.AURORA_TRIAL_LOG,JSON.stringify({total,counts,errors,otherEvents:empty},null,2))
assert.equal(errors.length,0)
assert.equal(total,585)
assert.equal(heroes.length,66)


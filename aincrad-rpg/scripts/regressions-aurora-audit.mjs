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

import {prepareTrial,trialSummary,trialOutcome} from '../runtime/aincrad/skill-rehearsal.js'
const issues=[],list=[],totals={}
for (const key of heroes)for (const id of roleSkills(key)){
 const scene=prepareTrial(builder,key,id)
 assert(!scene.reason,id+'/'+scene.reason)
 const {events,skill,state,source,before}=scene
 const outcome=trialOutcome(events,scene)
 const report=trialSummary(events,scene)
 const targets=scene.targets.map(u=>u.出场称呼)
 const types=events.map(e=>e.类型)
 const meta=dict.skills[id]||skill
 const attack=meta.用途==='攻击'
 const diff=[]
 for(const u of state.单位){
  const a=before.单位.find(v=>v.出场称呼===u.出场称呼)
  if(a)for(const k of new Set([...Object.keys(a),...Object.keys(u)])){
   if(['技能','当前行动点','冷却','当前资源','属性','常态数值','实时数值','单位状态','本回合已用技能','行动次数','在场技能'].includes(k))continue
   if(JSON.stringify(u[k])!==JSON.stringify(a[k]))diff.push([u.出场称呼,k,JSON.stringify(u[k])?.slice(0,360)])
  }
 }
 const reasons=[]
 if(attack&&!outcome.damage)reasons.push('silent')
 if(!report||/已完成施放|undefined|NaN/.test(report))reasons.push('blank')
 if(outcome.damage&&events.some(e=>e.类型==='伤害'&&state.单位.find(u=>u.出场称呼===e.目标)?.阵营===source.阵营))reasons.push('self')
 const row={key,id,attack,name:skill.名称,use:meta.用途,target:skill.目标,report,outcome,targets,types,reasons}
 if(reasons.length)issues.push({...row,events:events.slice(-5),diff})
 list.push(row)
 for(const t of [meta.用途,...reasons])totals[t]=(totals[t]||0)+1
}
if(process.env.AURORA_AUDIT)fs.writeFileSync(process.env.AURORA_AUDIT,JSON.stringify({issues,list,totals},null,2))
console.log({totals,n:list.length})
for(const x of issues)console.log(x.id,x.reasons.join(','),x.report,x.types.join('|').slice(0,60))


// Two intentional non-HP outcomes in the historical 攻击 group. All other attacks must hit.
assert.equal(list.length,585)
assert.equal(totals.攻击,336)
assert.deepEqual(issues.map(x=>[x.id,...x.reasons]).sort(),[['char-ryo-knuckle-tap','silent'],['char-seika-starry-anchor','silent']])
assert(issues.find(x=>x.id==='char-ryo-knuckle-tap').report.includes('低音锚记'))
assert(issues.find(x=>x.id==='char-seika-starry-anchor').types.includes('节拍音柱'))
assert.equal(list.find(x=>x.id==='skill-megumi-passing-blade').outcome.hits,2)
assert.equal(list.find(x=>x.id==='skill-silica-honey-bread').outcome.healed,2)
assert(!list.some(x=>!x.report||x.report.includes('已完成施放')))
console.log('PASS 585 summaries · 334 direct attacks · bass mark and Starry anchor')

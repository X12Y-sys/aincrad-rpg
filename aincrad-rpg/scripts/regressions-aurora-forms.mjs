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

import {prepareTrial} from '../runtime/aincrad/skill-rehearsal.js'
import {rehearsalForms,formBook} from '../runtime/aincrad/skill-forms.js'
const fails=[]
let n=0,casts=0
for(const k of heroes)for(const id of roleSkills(k)){
 if(formBook.has(id)&&formBook.get(id).forms[0][4]!==id)continue
 const forms=rehearsalForms(id)
 if(!forms.length)continue
 n++
 for(const form of forms)try{
  const scene=prepareTrial(builder,k,id,form.code)
  assert(!scene.reason,scene.reason)
  const {skill,events,source,state,before}=scene
  const self=source.出场称呼,sk=events.find(e=>e.类型==='技能')
  assert(sk&&sk.技能ID===form.id)
  const changed=(from,to)=>to?.当前资源?.生命>from?.当前资源?.生命
  const me=state.单位.find(v=>v.出场称呼===self)
  if(id==='char-eriri-summon-spirit')assert(state.单位.some(x=>x.eririColor===form.code),'缺少绘灵 '+form.code)
  if(id==='skill-megumi-calm-note')assert(form.code==='heal'?state.单位.some(v=>v.阵营===me.阵营&&v.出场称呼!==self&&changed(before.单位.find(x=>x.出场称呼===v.出场称呼),v)):events.some(e=>e.类型==='伤害'),form.code+'未生效')
  if(id==='char-izumi-quick-tint')assert(events.some(e=>e.状态名称===({cherry:'绯樱底色',jade:'芽青底色',gold:'鎏金底色'})[form.code]),form.code+' 颜色')
  if(id==='char-pa-san-gain-boost')assert.equal(me.boost,form.code==='gain2'?2:1)
  if(id==='oshi-aqua-tactical-order')assert(state.单位.some(x=>x.order?.mode===form.code),form.code)
  if(id.startsWith('kana-'))assert.equal(!!me.leading,!!form.opts.leading)
  if(id==='oshi-ruby-supernova'&&form.code==='zenith')assert.equal(events.filter(e=>e.类型==='伤害').length,4)
  if(id.includes('lisbeth'))assert.equal(!!scene.skill.淬火,form.code==='use')
  if(id==='char-kirito-return')assert.equal(!!scene.skill.追击,form.code==='pursue')
  casts++
 }catch(e){fails.push([k,id,form.code,e.message.slice(0,118)])}
}
console.log('多形态',n,'个入口',casts,'种有效形态',fails)
assert.equal(fails.length,0);assert.equal(casts,35)


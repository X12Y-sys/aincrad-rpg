import {createRequire} from 'node:module'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {BattleHost} from '../runtime/ui/battle-host.js'
import {drawTacticalVfx} from '../runtime/effects/tactical-vfx-kit.js'
import {parseSkillMetadata} from '../runtime/effects/stage-renderer.js'
import {testSkillIds} from '../runtime/aincrad/test-battle.js'
import manifest from '../assets/effects/manifest.js'
import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
const require=createRequire(import.meta.url)
const {createCanvas}=require('@napi-rs/canvas')
const sharp=require('sharp')
const load=k=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+k+'.json'))[k]
const skills=load('skills'),characters=load('characters'),builder=new Builder({characters,skills})
const entries=Object.values(manifest).filter(x=>x.vfxGroup)
assert.equal(entries.length,32)
for(const x of entries)assert((await sharp(x.src).metadata()).width>0)
console.log('32 SVG/WebP decoded PASS')
globalThis.document={createElement:()=>({})}
const host=Object.create(BattleHost.prototype)
const list={parentElement:{querySelector:()=>null},before(){}},info={querySelectorAll:()=>[]}
host.$=key=>key==='abilityList'?list:info
host.abilityTab='能力'
let cases=0
for(const id of new Set(entries.map(e=>e.characterId))){
 const ids=testSkillIds(skills,id)
 const a=builder.build({档案ID:id,出场称呼:'A',等级:55,位置:{列:3,行:3},learnedSkillIds:ids,equippedSkillIds:ids},'己方')
 const e=builder.build({档案ID:'enemy',出场称呼:'E',等级:55,位置:{列:4,行:3}},'敌方')
 const g=host.engine=new Engine({单位:[a,e]})
 g.切换验收行动者('A',true)
 const u=g._单位('A')
 if(id.endsWith('ruby'))u.starlight100=15000
 const before=JSON.stringify(g.导出接续())
 for(const section of [1,2]){
   host.section=section;host.renderAbilities()
   assert(info.innerHTML.includes('oshi-hud'))
 }
 host.section=0
 for(const s of u.技能){
   host.selectedSkill=s.名称;host.form=null;host.renderAbilities()
   assert.equal(info.innerHTML.match(/<i class=/g)?.length,8*8)
   if(['oshi-ruby-supernova','kana-active-02','kana-active-05','kana-active-08'].includes(s.id)){
     const prev=info.innerHTML
     host.form=1;host.renderAbilities()
     assert.notEqual(info.innerHTML,prev)
     assert.equal(info.innerHTML.match(/<i class=/g)?.length,8*8)
   }
   const ctx=createCanvas(200,200).getContext('2d')
   drawTacticalVfx(ctx,.5,{origin:{x:20,y:20},targets:[{x:100,y:100}],source:u,meta:parseSkillMetadata(s,u)})
   assert(ctx.getImageData(0,0,200,200).data.some(x=>x))
   cases++
 }
 assert.equal(JSON.stringify(g.导出接续()),before)
 console.log(id,u.技能.length,'三栏片段、64格、无图 Canvas、只读 PASS')
}
console.log('技能样本',cases,'非浏览器测试')
for(const suffix of ['ruby','aqua','kana','miyako','frill']){
 const id='char-oshi-'+suffix
 const make=(name,key,x,side)=>builder.build({档案ID:key,出场称呼:name,位置:{列:x,行:2},等级:55,characterArtifactUnlocks:{'akane-full-immersion':true}},side)
 const g=host.engine=new Engine({单位:[make('A','char-akane',1,'己方'),make('T',id,2,'己方'),make('E','enemy',3,'敌方')]})
 g.切换验收行动者('A',true)
 const a=g._单位('A'),t=g._单位('T')
 g._分析记录(a,t);g._演绎生效(a,{})
 host.section=1;host.renderAbilities()
 assert(info.innerHTML.includes('oshi-copy'))
 if(suffix==='ruby'){a.starlight100=3900;assert.notEqual(t.starlight100,3900);host.renderAbilities();assert(info.innerHTML.includes('39/100'))}
 g._清理演绎(a,true);host.renderAbilities()
 assert(!info.innerHTML.includes('oshi-copy'))
 console.log('演绎槽挂载及清理 PASS',id)
}

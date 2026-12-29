// Run from a clean project. Tests use no save state, player settings or account.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import {testSkillIds} from '../runtime/aincrad/test-battle.js'
import {computeRangePreview} from '../runtime/effects/stage-renderer.js'
const load=k=>JSON.parse(fs.readFileSync(new URL('../runtime/data-schemas/'+k+'.json',import.meta.url),'utf8'))[k]
const dict=Object.fromEntries(['characters','skills','enemies','bosses'].map(k=>[k,load(k)]))
const builder=new Builder(dict),id='skill-ebina-dual-storyboard',skill=dict.skills[id].名称
const p=(列,行)=>({列,行})
function make(key,name,pos){
  const owned=testSkillIds(dict.skills,key).filter(k=>dict.skills[k]&&(dict.skills[k].minLevel||1)<=49)
  return builder.build({档案ID:key,出场称呼:name,等级:49,位置:pos,精神判定启用:false,操控:'是',
   ...(owned.length?{learnedSkillIds:owned,equippedSkillIds:owned.slice(0,9)}:{})},'己方')
}
function foe(name,pos){
  const u=builder.build({档案ID:'f01-m1-tusker-boar',等级:49,位置:pos,出场称呼:name,显示名称:name,精神判定启用:false,等阶:'普通'},'敌方')
  u.常态数值.最大生命=u.当前资源.生命=30000
  u.常态数值.闪避=0
  return u
}
function setup(a=p(2,4),b=p(6,4),enemy=p(4,4),hero=p(3,3)){
  const e=new Engine({战斗名称:'搭档试演',单位:[make('char-hina-ebina','主笔',hero),make('char-ryo','甲',a),make('char-ikuyo','乙',b),foe('野猪',enemy),foe('后卫',p(5,4)),foe('线外',p(7,3))]})
  e.切换验收行动者('主笔',true)
  const u=e._单位('主笔')
  assert.deepEqual(new Set(u.ebinaPair),new Set(['甲','乙']))
  assert.equal(u.技能.find(s=>s.id===id).误伤友方,'否')
  return e
}
const inspect=(e,at,n)=>computeRangePreview(e,'主笔',skill,at,e.获取状态(),n)
const commit=(e,at,n)=>{
  const a=e._单位('主笔'),mp=a.当前资源.魔力,ap=a.当前行动点
  const lives=['甲','乙','线外'].map(t=>e._单位(t).当前资源.生命)
  const r=e.行动('主笔',skill,at,n)
  assert(r.成功,r.错误)
  assert.equal(ap-e._单位('主笔').当前行动点,1)
  assert.equal(mp-e._单位('主笔').当前资源.魔力,12)
  assert.deepEqual(['甲','乙','线外'].map(t=>e._单位(t).当前资源.生命),lives)
  assert.equal(r.事件.filter(v=>v.类型==='获得护盾'&&v.来源==='星盘护笺').length,2)
  for(const t of ['甲','乙']){
    const shield=e._单位(t)._护盾.find(h=>h.来源==='星盘护笺')
    assert.equal(shield.剩余回合,2)
    assert.equal(shield.数值,Math.round(e._数值(e._单位('主笔')).魔攻*.65))
  }
  return r
}
{
 const e=setup(),before=e.导出接续()
 const preview=inspect(e,p(2,4),'甲'),other=inspect(e,p(6,4),'乙')
 assert(preview.preview.合法,preview.preview.原因)
 assert.equal(other.preview.主目标,'乙')
 assert.deepEqual(preview.preview.格子,[2,3,4,5,6].map(x=>p(x,4)))
 assert.deepEqual(preview.impactCells,other.impactCells)
 assert.deepEqual(other.preview.目标,['野猪','后卫'])
 assert.deepEqual(preview.aimCells,[p(2,4),p(6,4)])
 assert(!inspect(e,p(6,4),'甲').preview.合法)
 assert(!inspect(e,p(4,4),'野猪').preview.合法)
 assert.deepEqual(e.导出接续(),before,'preview mutated battle')
 const r=commit(e,p(2,4),'甲')
 assert.deepEqual(r.事件.find(x=>x.类型==='技能').格子,preview.impactCells)
 assert.deepEqual(r.事件.filter(x=>x.类型==='伤害').map(e=>e.目标),['野猪','后卫'])
 for(const n of ['野猪','后卫']){
   assert(e._单位(n).当前资源.生命<30000)
   assert(e._单位(n).状态.some(t=>t.名称==='旁注弱点'&&t.剩余回合===2))
 }
 const re=new Engine(e.导出接续())
 assert.deepEqual(re._单位('主笔').ebinaPair,e._单位('主笔').ebinaPair)
 assert.equal(re.获取状态().单位.find(x=>x.出场称呼==='甲').护盾,e.获取状态().单位.find(x=>x.出场称呼==='甲').护盾)
}
{
 const e=setup(p(2,2),p(6,6),p(4,4),p(3,5))
 const pv=inspect(e,p(2,2),'甲')
 assert.deepEqual(pv.impactCells,[2,3,4,5,6].map(x=>p(x,x)))
 assert.deepEqual(pv.preview.目标,['野猪'])
 const r=commit(e,p(6,6),'乙')
 assert.deepEqual(r.事件.filter(x=>x.类型==='伤害').map(x=>x.目标),['野猪'])
}
{
 const e=setup(p(2,5),p(3,5))
 assert.deepEqual(inspect(e,p(2,5),'甲').preview.目标,[])
 const r=commit(e,p(2,5),'甲')
 assert.equal(r.事件.filter(x=>x.类型==='伤害').length,0)
}
{
 const e=setup(p(2,5),p(8,7))
 assert.deepEqual(e.可选落点('主笔',skill),[p(2,5)])
 assert.deepEqual(e.范围格('主笔',skill,p(2,5)),[p(2,5),p(3,5),p(4,6),p(5,6),p(6,6),p(7,7),p(8,7)])
 assert(!inspect(e,p(8,7),'乙').preview.合法)
 e._单位('乙').退场=true
 const before=e.导出接续()
 assert.deepEqual(e.可选落点('主笔',skill),[])
 assert(!e.行动('主笔',skill,p(2,5),'甲').成功)
 assert.deepEqual(e.导出接续(),before)
}
console.log('PASS partner line, diagonal, shields with no enemy, range, absent ally, no friendly fire, read-only preview and reload')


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


import {prepareCastConditions} from '../runtime/aincrad/skill-rehearsal.js'
let n=0
const pass=s=>{++n;console.log('✓',s)}
const fight=(role='yumiko',friends=[],enemies=[p(5,4),p(6,3),p(6,5)])=>{
 const lead=make('char-'+role,p(3,4)),name=lead.出场称呼
 const team=[lead,...friends.map((k,i)=>make('char-'+k,[p(2,3),p(2,5),p(1,4),p(3,2),p(1,6)][i]))]
 const eng=new Engine({战斗名称:'同屏测试 '+role,单位:[...team,...enemies.map((q,i)=>dummy('木桩'+i,q))]},dict)
 eng._场.testOnly=true
 const u=()=>eng._单位(name)
 const top=()=>{let h=u();h.当前行动点=h.行动点上限;h.当前资源.专注值=100;h.当前资源.魔力=h.常态数值.最大魔力;return h}
 eng.切换验收行动者(name,true)
 top()
 const sk=id=>{const s=u().技能.find(x=>x.id===id);assert(s,id);return s}
 const snap=(id,opts={})=>eng.能力快照(name,sk(id),opts)
 const run=(id,q,who)=>{const r=eng.行动(name,sk(id).名称,q,who);assert.equal(r.成功,true,id+' / '+r.错误);return r}
 const unit=id=>eng._场.单位.find(x=>x.档案ID==='char-'+id)
 return {eng,name,unit,u,top,run,sk,snap}
}
const restore=b=>new Engine(JSON.parse(JSON.stringify(b.导出接续())),dict)
const serial=(b,keys)=>{
 const before=b.导出接续(),c=restore(b),after=c.导出接续()
 for(const k of keys)assert.deepEqual(after[k],before[k],k)
 return c
}
{
 const {eng:e,unit,u,run,snap,top,name,sk}=fight('yumiko',['haruno','yukino','yui'])
 const y=u(),a=unit('haruno'),snow=unit('yukino'),sun=unit('yui')
 e._yumikoPlaceSigil(y,p(4,2));e._yumikoRainsEnsure().push({owner:name,...p(7,6),turns:2})
 e._harunoPlaceMirrorAt(a,p(4,4),3,true)
 e._yuiFieldsEnsure().push({owner:sun.出场称呼,阵营:'己方',...p(4,6),turns:3})
 e._yukinoPlaceCrystal(snow,p(5,6));e._yukinoSpawnHusk(snow,p(6,1))
 const c=serial(e,['harunoMirrors','yumikoSigils','yumikoRains','yuiFields','yukinoCrystals','yukinoHusks'])
 const cannon='ult-yumiko-solar-cannon',rain='ult-yumiko-flame-rain'
 const q=p(5,4),pre=snap(cannon)
 assert(!pre.reason,pre.reason)
 assert.equal(e.范围格(name,sk(cannon).名称,q).length,15)
 const before=e.获取状态(),quote=e.预测行动(name,sk(cannon).名称,q)
 assert.deepEqual(e.获取状态(),before)
 const raw=c.行动(name,sk(cannon).名称,q),r=run(cannon,q)
 assert(raw.成功,raw.错误)
 const damage=b=>b.事件.filter(a=>a.类型==='伤害').map(a=>[a.目标,a.数值??a.本次生命损失??a.伤害])
 assert.deepEqual(damage(raw),damage(r))
 const action=r.事件.find(a=>a.类型==='技能')
 assert.equal(action.目标.length,3)
 assert.equal(e._场.yumikoSigils.length,1)
 assert.equal(u().冷却[sk(rain).名称],3)
 top();assert.match(snap(rain).reason,/冷却/)
 pass('六种春物物件接续，贯界炮三格宽、冷却联动、预测不改战场')
}
{
 const {eng:e,u,sk,snap,run}=fight('yukino')
 const a='ult-yukino-cryo-nuke',b='ult-yukino-mirror-winter'
 assert.match(snap(a).reason,/冰骸/);assert(!snap(b).reason)
 e._yukinoSpawnHusk(u(),p(5,3))
 const r=run(a,p(5,4),'木桩0')
 assert.equal(e._单位('木桩0').当前资源.生命,0)
 assert.equal(e._场.yukinoHusks.length,1)
 assert(e._场.yukinoHusks[0].nuke)
 assert.equal(u().冷却[sk(b).名称],3)
 pass('绝零冰核有材料才允许释放，转化为移动冰核')
}
{
 const {eng:e,u,sk,snap,run}=fight('yukino')
 const a='ult-yukino-cryo-nuke'
 e._yukinoSpawnHusk(u(),p(5,3));e._单位('木桩0').等阶='首领'
 const r=run(a,p(5,4),'木桩0')
 assert(e._单位('木桩0').当前资源.生命>0&&e._单位('木桩0').当前资源.生命<30000)
 assert.equal(e._场.yukinoHusks.length,0)
 assert.equal(r.事件.filter(v=>v.类型==='伤害'&&v.目标==='木桩0').length,1)
 pass('首领改用一次体内碎爆')
}
{
 const {eng:e,u,sk,snap,run,name}=fight('eriri')
 const id='char-eriri-summon-spirit',opt={variant:'blue'}
 const b=snap(id,opt);assert(!b.reason,b.reason)
 assert(!b.aim.some(v=>[0].includes(dist(v,p(5,4)))))
 const bad=e.行动(name,sk(id).名称,{...p(5,4),...opt})
 assert(!bad.成功)
 const s=run(id,{...p(5,3),...opt})
 const r=restore(e),pet=r._场.单位.find(v=>v.eririColor==='blue')
 assert(pet);assert.equal(pet.立绘ID,'spirit-cobalt-guard')
 assert.equal(pet.位置.列,5);assert.equal(pet.位置.行,3)
 pass('禁止叠格召唤，苍晶盾偶使用专用立绘，接续保留')
}
{
 const {eng:e,u,sk,run,name,unit}=fight('tomori',['soyo','taki','mana','mutsumi','silica'])
 const mates=e._场.单位
 e._arPlant(u(),'pebble',p(3,5),1,true);e._arPlant(unit('mana'),'icing',p(5,3),1,true)
 e._arPlant(unit('mutsumi'),'puppet',p(5,5),1,true);e._arLink(unit('silica'),unit('taki'))
 e._arAnchor(unit('soyo'),unit('taki'));e._arBarrier(u(),unit('taki'),122,'星光棉盾',2)
 const c=serial(e,['arFields','arSerial','starPebbles'])
 const t=c._单位(unit('taki').出场称呼),m=t.arMarks
 assert(m.some(x=>x.name==='同行信号'));assert(m.some(x=>x.name==='水影锚点'))
 assert.equal(c._场.arFields.length,3);assert(t._护盾.some(sh=>sh.施加者===name||sh.来源===name))
 const h=t.当前资源.生命
 t.当前资源.生命=0;c._arRecall(t,{})
 assert.equal(t.当前资源.生命,Math.round(h*.60))
 t.当前资源.生命=0;c._arRecall(t,{});assert.equal(t.当前资源.生命,0)
 pass('新物件、连线、盾来源和回溯次数接续')
}
{
 const {eng:e,u,sk,snap,run,name,unit}=fight('mutsumi',['ryo'],[p(4,4)])
 const a='ult-mutsumi-puppet-theater',b='ult-mortis-crimson-finale'
 assert(snap(b).reason)
 prepareCastConditions(e,b,name,unit('ryo').出场称呼,'木桩0')
 assert.equal(u().exp31State.mode,'mortis');assert(!snap(b).reason);assert(snap(a).reason)
 assert.equal(restore(e)._单位(name).exp31State.mode,'mortis')
 const r=run(b,p(4,4),'木桩0')
 assert(u().冷却[sk(a).名称]>0)
 pass('若叶睦与墨提斯变身、共用冷却、接续')
}
console.log('PASS',n,'groups')


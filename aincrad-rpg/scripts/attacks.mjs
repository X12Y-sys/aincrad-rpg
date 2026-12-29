import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=n=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+n+'.json'))
const skills=read('skills').skills,characters=read('characters').characters,builder=new Builder({characters,skills})
// Keep the adjacent-dummy price, equipment and exact multiplier fixtures for
// the original single-target roster. Later skills need real staging, loaded below.
const historical=s=>/^char-(oshi-|akane|kikuri|nijika|hitori)/.test(s.ownerId)
for(const s of Object.values(skills).filter(s=>historical(s)&&s.用途==='攻击'&&s.目标!=='自己'&&!s.starCost)){
 const spec={档案ID:s.ownerId,等级:Math.max(41,s.minLevel||1),出场称呼:'X',位置:{列:1,行:1},equippedSkillIds:[s.id],learnedSkillIds:[s.id]}
 assert.throws(()=>builder.build({...spec,learnedSkillIds:[]},'己方'))
 const x=builder.build(spec,'己方'),y=builder.build({出场称呼:'Y',位置:{列:2,行:1}},'敌方')
 y.常态数值.最大生命=y.当前资源.生命=9999
 const b=new Engine({单位:[x,y]})
 b.切换验收行动者('X',true)
 const u=b._单位('X'),v=b._单位('Y'),ap=u.当前行动点,mp=u.当前资源.魔力
 const pillar=s.targetType==='own_pillar'?{列:3,行:1}:null
 if(pillar)b._place(u,pillar)
 const r=b.行动('X',s.名称,pillar??v.位置,pillar?null:'Y')
 assert(r.成功,r.错误)
 assert.equal(ap-u.当前行动点,s.行动消耗)
 assert.equal(mp-u.当前资源.魔力,s.资源消耗.魔力)
 assert(v.当前资源.生命<9999)
 if(s.ownerId.endsWith('ruby'))assert(u.starlight100>=800)
 if(s.名称==='精准切入')assert.equal(v.tacticalGap.source,'X')
 console.log(s.id,s.名称,'PASS',9999-v.当前资源.生命)
}
for(const s of Object.values(skills).filter(s=>historical(s)&&!s.specialHandler&&!s.starCost&&(s.用途!=='攻击'||s.目标==='自己'))){
 const create=(id,n,x,y,extra={})=>builder.build({档案ID:id,等级:49,出场称呼:n,位置:{列:x,行:y},...extra},n==='Y'?'敌方':'己方')
 const units=[create(s.ownerId,'X',1,1,{learnedSkillIds:[s.id],equippedSkillIds:[s.id]}),create('char-oshi-ruby','R',2,1),create('char-oshi-aqua','A',3,1),create('char-oshi-miyako','M',4,1),create('enemy','Y',1,2)]
 const b=new Engine({单位:units})
 b.切换验收行动者('X',true)
 const target=s.目标==='自己'?'X':s.目标==='敌方单体'?'Y':'R',t=b._单位(target),y=b._单位('Y')
 if(target==='R')t.当前资源.生命=1
 const hp=y.当前资源.生命
 if(s.用途==='被动'){assert.equal(b.行动('X',s.名称,t.位置,target).成功,false);continue}
 const r=s.目标==='指定位置'?b.行动('X',s.名称,{列:2,行:2}):b.行动('X',s.名称,t.位置,target)
 assert(r.成功,s.名称+r.错误)
 if(s.名称==='安可')assert.equal(t.pendingEncore,3)
 if(s.名称==='偶像')assert(t.miracle&&y.当前资源.生命<hp)
 if(s.名称==='心理速写')assert.equal(y.insight.X,5)
 if(s.名称==='虚假的爱')assert(t._护盾.some(x=>x.stageKey==='爱的谎言'))
 if(s.名称==='真实的爱')assert(t.当前资源.生命>1)
 console.log(s.id,s.名称,'PASS')
}
for(const s of Object.values(skills).filter(s=>s.ownerId&&(s.specialHandler||s.starCost))){
 const make=(id,n,x,y,opts={})=>builder.build({档案ID:id,出场称呼:n,等级:49,位置:{列:x,行:y},...opts},n==='Y'?'敌方':'己方')
 const X=make(s.ownerId,'X',1,1,{learnedSkillIds:[s.id],equippedSkillIds:[s.id],characterArtifactUnlocks:{'akane-full-immersion':true}})
 const Y=make('enemy','Y',2,1),M=make('char-oshi-mem','M',1,2)
 Y.常态数值.最大生命=Y.当前资源.生命=9999
 const b=new Engine({单位:[X,Y,M]})
 b.切换验收行动者('X',true)
 const u=b._单位('X'),m=b._单位('M'),y=b._单位('Y')
 m.当前资源.生命=1
 const t=s.目标==='自己'?u:s.目标==='友方单体'?m:y
 const pt=s.名称==='星舞步'?{列:1,行:3}:t.位置
 if(s.starCost){
  assert(!b.预览('X',s.名称,pt,t.出场称呼).合法)
  u.starlight100=10000
 }
 if(['即兴改编','双重角色'].includes(s.名称)){
  assert(!b.预览('X',s.名称,pt,t.出场称呼).合法)
  u.akaneAnalysis={targetId:'A',targetName:'A',active:true,stats:{},skills:[],bonus:{},ratio:.5}
 }
 const r=b.行动('X',s.名称,pt,t.出场称呼)
 assert(r.成功,s.名称+r.错误)
 if(s.用途==='治疗')assert(m.当前资源.生命>1)
 if(s.starCost)assert(y.当前资源.生命<9999&&u.starlight100<10000)
 if(s.名称==='星舞步')assert.equal(u.starSteps,2)
 if(s.名称==='战术指令')assert.equal(m.order.mode,'attack')
 if(s.名称==='自我诠释'){
  assert(u.selfForm)
  const cast=b.行动('X','独幕·星夜璀璨',y.位置,'Y')
  assert(cast.成功,cast.错误)
  assert(y.当前资源.生命<9999)
 }
 console.log(s.id,s.名称,'PASS')
}
{
 const make=(档案ID,出场称呼,列,side='敌方',extra={})=>builder.build({档案ID,出场称呼,位置:{列,行:2},等级:49,...extra},side)
 const id='kana-active-04'
 const b=new Engine({combatId:'guard-test',单位:[make('char-oshi-ai','I',2),make('char-oshi-aqua','A',3),make('char-oshi-ruby','R',4),make('char-oshi-kana','K',1,'己方',{equippedSkillIds:[id],learnedSkillIds:[id]})]})
 b.切换验收行动者('K',true)
 const a=b._单位('A'),i=b._单位('I'),hp=i.当前资源.生命,g=a.当前资源.生命
 assert.equal(a.plans,3)
 const {configureProtection}=await import('../runtime/engine/rules-and-grid.js')
 const wallet=a.当前资源.专注值
 configureProtection(b,{resource:'专注值',cost:10},x=>x.guard==='A'&&x.ally==='I')
 const result=b.行动('K','对手戏',i.位置,'I');assert(result.成功,result.错误)
 assert.equal(i.当前资源.生命,hp)
 assert(a.当前资源.生命<g)
 assert.equal(a.plans,0)
 assert.equal(a.lastProtection.cost,10);assert.equal(a.当前资源.专注值,wallet) // 危机干预返还10点专注
 console.log('配置测试价 · 对手戏两段转移、单次扣费及预案清零 PASS')
}
const values={'开场白':50.4,'即兴补位':58.8,'对手戏':105.84,'演出安排':71.4,'全场共鸣':105.84,'压轴剑技':158.76,'此刻，万众瞩目':332.64,'闪耀宣言':38.5,'星光二重奏':83.3,'追梦流星':56.0,'独占舞台':88.2,'超新星绽放':189.0,'精准切入':37.2,'苍星连斩':78.12,'战术反制':69.44,'归途的誓言':111.6,'星页速写':47.0,'破绽演算':118.44,'群像演绎':78.96,'谎言':45.0}
for(const [name,expected] of Object.entries(values)){
 const s=Object.values(skills).find(x=>x.ownerId&&x.名称===name)
 const u=builder.build({档案ID:s.ownerId,等级:1},'己方')
 Object.assign(u,{leading:true,starlight100:10000,kanaGrowth:true,rubyGrowth:true,aquaGrowth:true})
 const v=Engine.prototype._扩展准备.call(Object.create(Engine.prototype),u,s,{})
 const e=v.效果[0],raw=u.常态数值[e.数值来源]*e.威力*(1+.4*(v.基础威力评级AP-1))
 assert(Math.abs(raw*e.段数-expected)<1e-6,name)
 console.log('裸装系数',name,raw.toFixed(3),'×',e.段数,'=',expected)
}
{
 const sid='oshi-ruby-supernova'
 const u=builder.build({档案ID:'char-oshi-ruby',出场称呼:'R',等级:49,位置:{列:1,行:1},learnedSkillIds:[sid],equippedSkillIds:[sid]},'己方')
 const t=builder.build({出场称呼:'T',位置:{列:2,行:1}},'敌方')
 t.当前资源.生命=t.常态数值.最大生命=9999
 const b=new Engine({单位:[u,t]})
 b.切换验收行动者('R',true)
 const r=b._单位('R');r.starlight100=10000;r.rubyGrowth=true
 const point={列:2,行:1,variant:'zenith'}
 const snap=()=>JSON.stringify(b.导出接续())
 const before=snap()
 assert(b.预览('R','超新星绽放',point,'T').合法)
 assert(!b.预览('R','超新星绽放',{列:3,行:1,variant:'zenith'},'T').合法)
 assert.equal(snap(),before)
 const ap=r.当前行动点
 const cast=b.行动('R','超新星绽放',point,'T')
 assert(cast.成功,cast.错误)
 assert.equal(ap-b._单位('R').当前行动点,2)
 assert.equal(b._场.事件.filter(e=>e.类型==='伤害'&&e.目标==='T').length,4)
 const copy=new Engine(JSON.parse(snap()))
 for(const key of ['afterglow','starlight100','冷却','当前行动点'])assert.deepEqual(copy._单位('R')[key],b._单位('R')[key])
 console.log('极耀距离1、预览无写入、减费2AP、四段、余辉与冷却重接 PASS')
}

await import('./regressions-aurora-audit.mjs')

import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const load=k=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+k+'.json'))[k]
const skills=load('skills'),characters=load('characters'),b=new Builder({characters,skills})
const MI='char-oshi-miyako',FR='char-oshi-frill',AK='char-akane'
const unit=(id,name,x,y,extras={})=>{
 const ids=Object.values(skills).filter(s=>s.ownerId===id).map(s=>s.id)
 if(id===AK)ids.unshift('char-akane-analyze')
 return b.build({档案ID:id,出场称呼:name,等级:55,位置:{列:x,行:y},精神判定启用:false,...([MI,FR,AK].includes(id)?{learnedSkillIds:ids,equippedSkillIds:ids}:{}),...extras},id==='enemy'?'敌方':'己方')
}
const foe=(x,y,name='E',hp=5000)=>{
 const e=unit('enemy',name,x,y)
 e.当前资源.生命=e.常态数值.最大生命=hp;e.常态数值.速度=1
 return e
}
const battle=(...units)=>{
 const g=new Engine({战斗名称:'边界',随机种子:19,单位:units})
 assert(g.切换验收行动者(units[0].出场称呼,true).成功)
 return g
}
const cast=(g,n,s,t)=>{
 const r=g.行动(n,s,g._单位(t).位置,t);assert(r.成功,s+r.错误);return r.事件
}
const copy=g=>new Engine(JSON.parse(JSON.stringify(g.导出接续())))
for(const id of [MI,FR]){
 const fresh=b.build({档案ID:id,等级:1},'己方')
 assert.equal(fresh.技能槽.active.used,2)
 assert.equal(fresh.技能.find(s=>s.名称==='普通武器攻击').slotCost,0)
 const g=battle(unit(id,'A',1,1),foe(2,1)),a=g._单位('A')
 assert.equal(a.零点次数,0)
 if(id===MI){assert.equal(a.domain.left,3);assert.equal(a._护盾.filter(x=>x.windKey==='自持风幕').length,1)}
 else assert.equal(a.opening,'E')
 assert.deepEqual(copy(g).获取状态(),JSON.parse(JSON.stringify(g.获取状态())))
 const skill=a.技能.find(x=>x.行动消耗===3)
 a[id===MI?'windPlus':'edgePlus']=true
 const ult=g._扩展准备(a,skill,a.位置)
 assert.deepEqual([ult.行动消耗,ult.基础威力评级AP,ult.冷却回合,ult.资源消耗.专注值],[2,3,3,id===MI?30:45])
 console.log(id,'开局、槽位、接续、减费不降档 PASS')
}
for(const plus of [false,true]){
 const g=battle(unit(FR,'F',3,3),foe(4,3,'E',1),foe(3,4,'B',1),foe(2,3,'C',1),foe(6,3,'D'))
 const a=g._单位('F');a.edgePlus=plus;a.常态数值.命中=400;a.当前资源.专注值=0
 const snap=g.导出接续(),events=cast(copy(g),'F','普通武器攻击','E')
 const stats=g._数值(a)
 assert.equal(stats.暴击率,1)
 assert(Math.abs(stats.暴击伤害-(2.2+(plus?.25:.15)+(.45+(plus?.2:.15))*.5))<1e-8)
 for(const [i,n] of ['E','B','C'].entries()){
   const before=a.当前行动点
   const es=cast(g,'F','普通武器攻击',n)
   if(!i)assert.deepEqual(es,events)
   assert.equal(es.find(e=>e.类型==='伤害').暴击,'是')
   assert.equal(a.当前行动点,before)
   assert.equal(a.kills,i+1);assert.equal(a.opening,['B','C','D'][i])
   assert.equal(a.当前资源.专注值,Math.min(100,10+(i+1)*((plus?30:25)+6)))
   if(!i)assert(g.后续落点('F').length>0)
 }
 assert(!g.行动('F','普通武器攻击',g._单位('C').位置,'C').成功)
 console.log('连斩 3 次、转标、尸体、错身、溢暴、重放 PASS',plus?30:25)
}
{
 const g=battle(unit(FR,'F',3,3),foe(4,3))
 const a=g._单位('F');a.常态数值.命中=0;a.opening=null
 const snap=g.导出接续(),r=g.预测行动('F','银弧截击',g._单位('E').位置,'E')
 assert.equal(r.事件.find(x=>x.类型==='伤害').暴击,'否')
 assert.deepEqual(g.导出接续(),snap)
 const es=cast(g,'F','银弧截击','E')
 assert.equal(a.当前资源.专注值,92+(es.find(e=>e.类型==='伤害').暴击==='是'?5:0))
 assert.deepEqual(es,cast(new Engine(snap),'F','银弧截击','E'))
 console.log('概率暴击预测隔离、非击杀消耗 PASS')
}
for(const id of [MI,FR]){
 const g=battle(unit(AK,'A',1,1,{characterArtifactUnlocks:{'akane-full-immersion':true}}),unit(id,'M',2,1),foe(3,1))
 const a=g._单位('A'),m=g._单位('M')
 cast(g,'A','分析','M');g.切换验收行动者('A',true);cast(g,'A','演绎','A')
 assert(a.akaneAnalysis.active)
 if(id===MI){assert(a.domain);assert.notEqual(a.domain,m.domain)}
 else assert.equal(a.opening,'E')
 assert(!a.windBond&&!a.edgeBond&&!a.windLove&&!a.edgeLove)
 g.切换验收行动者('A',true);cast(g,'A','自我诠释','A')
 assert(!a.domain&&!a.opening&&!a._护盾.some(x=>x.windSource==='A'))
 assert(m.domain||m.opening)
 console.log('赤音独立建账与自我诠释清理 PASS',id)
}
for(const code of ['ai','aqua','ruby','kana','mem']){
 const g=battle(unit(MI,'M',2,2),unit('char-oshi-'+code,'T',2,3),foe(3,3))
 const t=g._单位('T'),m=g._单位('M'),enemy=g._单位('E')
 enemy.gale=.1;enemy.stall=true;enemy.当前移动额度=3;g._风弧回合(enemy)
 assert.equal(enemy.当前移动额度,1)
 const hit=()=>{
   t._护盾=[];t.当前资源.生命=500;t.常态数值.最大生命=1000
   g._风盾(m,t,'临界',.01)
   const ctx={目标:[t],攻击者:enemy,技能:{名称:'测试',用途:'攻击',目标:'敌方单体',误伤友方:'否'},来源类别:'主动技能',命中单位:[]}
   g._伤害({类型:'造成伤害',数值来源:'固定数值',数值:300,伤害类型:'真实',元素:'无',失衡增加:0},enemy,t,ctx,null)
   g._风弧技能(enemy,ctx.技能,ctx,{})
 }
 hit();assert(t._护盾.some(sh=>sh.windKey==='社长的兜底'))
 t._护盾=[];hit();assert(!t._护盾.some(sh=>sh.windKey==='社长的兜底'))
 console.log(code,'兜底、同轮限额、移动保底 PASS')
}
for(const wall of [true,false]){
 const g=battle(unit(MI,'M',1,1),foe(2,1),foe(4,1,'B'))
 if(wall)g._场.地图.blockedCells=[{列:3,行:1}]
 cast(g,'M','拒止乱流','E')
 assert.equal(g._单位('E').位置.列,wall?2:3)
 assert(g._单位('E').gale)
 const m=g._单位('M')
 g._风弧结束(m);g._风弧结束(m);g._风弧结束(m)
 assert(!m.domain)
 console.log(wall?'墙体阻挡':'单位阻挡','逆风与领域到期 PASS')
}
{
 const g=battle(unit(MI,'M',1,1),foe(2,1))
 const m=g._单位('M'),e=g._单位('E')
 g._伤害({类型:'造成伤害',数值来源:'固定数值',数值:99999,伤害类型:'真实',元素:'无',失衡增加:0},e,m,{目标:[m],攻击者:e,技能:{名称:'测试',用途:'攻击',目标:'敌方单体',误伤友方:'否'},来源类别:'主动技能',命中单位:[]},null)
 assert(m.濒死&&!m.domain)
 console.log('倒地风阵消散 PASS')
}
{
 const g=battle(unit(FR,'F',1,1),foe(2,1))
 const a=g._单位('F')
 cast(g,'F','冷眼收锋','F');assert.equal(a.零点次数||0,0)
 const events=cast(g,'F','普通武器攻击','E')
 assert.equal(events.find(e=>e.类型==='伤害').暴击,'是')
 const mv=a.当前移动额度,ap=a.当前行动点
 assert(g.后续移动('F',{列:1,行:3}).成功)
 assert.deepEqual([a.当前移动额度,a.当前行动点,a.零点次数],[mv,ap,0])
 assert(!a.keen)
 console.log('必暴消耗、错身零成本 PASS')
}
{
 const g=battle(unit('char-oshi-aqua','A',1,1,{equippedSkillIds:['oshi-aqua-azure-star-combo'],learnedSkillIds:['oshi-aqua-azure-star-combo']}),foe(2,1))
 const snap=g.导出接续()
 const replay=()=>cast(new Engine(structuredClone(snap)),'A','苍星连斩','E').filter(e=>e.类型==='伤害').map(e=>[e.暴击,e.暴击率,e.暴击倍率,e.生命损失])
 const first=replay();assert(first.length>1)
 for(let k=0;k<9;k++)assert.deepEqual(replay(),first)
 const a=g._单位('A');a.常态数值.命中=1000
 assert.equal(g._数值(a).暴击伤害,2.2);assert.equal(g._数值(a).暴击率,1)
 console.log('多段十次重放一致、普通暴伤上限 PASS',JSON.stringify(first))
}
{
 const g=battle(unit(MI,'M',2,2),unit('char-oshi-ai','A',1,2),unit('char-oshi-mem','B',2,3),unit('player','P',3,2),foe(4,2))
 const m=g._单位('M'),enemy=g._单位('E')
 m.windLove=true
 const targets=['A','B','P'].map(n=>g._单位(n))
 const ctx={目标:targets,攻击者:enemy,技能:{名称:'边界',用途:'攻击',目标:'指定位置',误伤友方:'否'},来源类别:'主动技能',命中单位:[]}
 for(const t of targets){
   t._护盾=[];t.当前资源.生命=500;t.常态数值.最大生命=1000
   g._风盾(m,t,'薄盾',.01)
   g._伤害({类型:'造成伤害',数值来源:'固定数值',数值:300,伤害类型:'真实',元素:'无',失衡增加:0},enemy,t,ctx,null)
 }
 assert(!targets.some(t=>t._护盾.some(sh=>sh.windKey==='社长的兜底')))
 g._风弧技能(enemy,ctx.技能,ctx,{})
 assert.deepEqual(targets.map(t=>t._护盾.some(sh=>sh.windKey==='社长的兜底')),[true,false,true])
 assert.equal(g._场.事件.filter(e=>e.类型==='逆风').length,1)
 g._退场(m);assert(!m.domain)
 console.log('同包五人组共享、恋人独立、逆风去重、离场清阵 PASS')
}
{
 const g=battle(unit(FR,'F',1,1),foe(2,1))
 const a=g._单位('F');g._闪避=()=>true
 const es=cast(g,'F','银弧截击','E')
 assert(!es.some(e=>e.类型==='伤害'||e.类型==='错身'))
 assert.equal(a.当前资源.专注值,92)
 assert.equal(a.opening,'E')
 console.log('注入闪避后无伤害、无错身、保留标记 PASS')
}
{
 const g=battle(unit(FR,'F',1,1),foe(2,1))
 const a=g._单位('F');a.零点次数=2
 assert(g.行动('F','冷眼收锋',a.位置,'F').成功)
 assert.equal(g._单位('F').当前资源.专注值,80)
 console.log('0 AP 不受旧次数计数拦截，仍正常扣除专注 PASS')
}
{
 const g=battle(unit(MI,'M',2,2),unit(AK,'A',2,2,{characterArtifactUnlocks:{'akane-full-immersion':true}}),unit('player','P',2,3),foe(3,3))
 const m=g._单位('M'),a=g._单位('A'),p=g._单位('P')
 g._分析记录(a,m);g._演绎生效(a,{})
 p.当前移动额度=3;g._风弧回合(p)
 assert.equal(p.当前移动额度,4)
 assert.equal(p._护盾.filter(s=>s.windKey==='风障薄盾').length,1)
 g._清理演绎(a,true)
 assert(!a.domain&&m.domain)
 console.log('同格独立风阵，移动与薄盾不叠加 PASS')
}

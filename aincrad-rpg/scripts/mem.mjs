import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=n=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+n+'.json'))
const engine=Object.create(Engine.prototype), unit={常态数值:{攻击:100},状态:[]}
const stat=(数值,计算方式='增加比例',叠加类别='常规属性变化')=>({类型:'属性修正',属性:'攻击',数值,计算方式,叠加类别})
function check(expected,...effects){
 unit.状态=effects.map((e,i)=>({名称:String(i),生效:true,层数:1,效果:[e]}))
 const result=engine._数值(unit).攻击
 console.log('攻击',result,'期望',expected)
 assert(Math.abs(result-expected)<1e-7)
}
check(140,stat(.2),stat(.3),stat(-.1))
check(150,stat(.2),stat(.3))
check(172.5,stat(.2),stat(1.3,'乘算'),stat(10,'加值'),stat(5,'加值'))
check(72,stat(-10,'加值'),stat(-.2))
check(0,stat(-.8),stat(-.4))
check(180,stat(.2),stat(.3),stat(1.2,'乘算','独立增益'))
const skills=read('skills').skills,characters=read('characters').characters
const builder=new Builder({characters,skills})
const mid='char-oshi-mem',ids=Object.keys(skills).filter(id=>id.startsWith(mid)&&!id.includes('basic'))
function build(id,name,col,side='己方',extra={}){
 return builder.build({档案ID:id,出场称呼:name,位置:{列:col,行:3},等级:41,操控:side==='己方'?'是':'否',精神判定启用:false,...extra},side)
}
for(const [等级,n] of [[1,3],[25,6],[41,8],[49,9]]){
 const a=build(mid,'MEM',1,'己方',{等级})
 console.log(等级,a.技能槽,a.技能.map(s=>s.名称))
 assert.equal(a.技能槽.active.capacity,n);assert.equal(a.技能槽.active.used,2)
}
function battle(){
 const m=build(mid,'MEM',1,'己方',{learnedSkillIds:ids,equippedSkillIds:ids})
 const ally=build('player','玩家',2),other=build('friend','朋友',3)
 const foe=build('monster','敌',5,'敌方'),far=build('monster','远',6,'敌方')
 for(const x of [m,ally,other,foe,far]){x.当前资源.专注值=100;x.常态数值.最大专注值=100}
 m.常态数值.速度=200
 const b=new Engine({单位:[m,ally,other,foe,far]})
 console.log(b.获取状态().当前行动者)
 return b
}
const b=battle()
console.log(b.行动('MEM','满分应援',{列:2,行:3},'玩家').错误,b._单位('玩家').状态.map(a=>a.名称))
function use(b,i,target){
 const u=b._单位('MEM'),t=b._单位(target),s=skills[ids[i-1]],before=structuredClone(u.当前资源),ap=u.当前行动点
 const p=b.预览('MEM',s.名称,t.位置,target)
 assert(p.合法,p.原因)
 const result=b.行动('MEM',s.名称,t.位置,target)
 assert(result.成功,result.错误)
 const now=b._单位('MEM')
 assert.equal(ap-now.当前行动点,s.行动消耗)
 assert.equal(before.魔力-now.当前资源.魔力,s.资源消耗.魔力)
 assert.equal(before.专注值-now.当前资源.专注值,s.资源消耗.专注值)
 console.log(s.名称,p.目标,'AP MP 专注',s.行动消耗,s.资源消耗.魔力,s.资源消耗.专注值)
 return now
}
for(let i=1;i<=8;i++){
 const e=battle()
 if([3,4,6].includes(i))use(e,1,'玩家')
 if(i===5)e._施加状态(e._单位('玩家'),{名称:'虚弱测试',效果:[stat(-.2)],持续回合:2,开始时机:'立即',计时节点:'自身回合结束',触发规则:[]},e._单位('敌'),{})
 use(e,i,i===8?'MEM':i===2?'敌':i===7?'朋友':'玩家')
 const a=e._单位('玩家'),foe=e._单位('敌')
 console.log(a.状态.map(x=>x.名称),foe.状态.map(x=>x.名称))
 if(i===3)assert(e._单位('朋友').状态.some(s=>s.derivedFrom))
 if(i===4||i===6)assert.equal(a.状态[0].剩余回合,3)
 if(i===5)assert(Math.abs(e._常驻(a,'属性修正')[0].数值-.195)<1e-6)
 if(i===7)assert.equal(foe.pendingAP,-1)
 if(i===8){
 const damage=(a,b)=>e._应用伤害修正(100,e._伤害修正(a,'造成',{},false),e._伤害修正(b,'承受',{},false))
 console.log('爆发',damage(a,foe),damage(foe,a))
 }
 const snapshot=e.导出接续()
 const reload=new Engine({...snapshot,装载用途:'接续'})
 assert.deepEqual(reload._单位('玩家').状态.map(s=>s.instanceId),a.状态.map(s=>s.instanceId))
}
const shot='普通武器攻击'
for(const name of ['远','玩家','敌']){
 const e=battle(),t=e._单位(name),m=e._单位('MEM'),ap=m.当前行动点,mp=m.当前资源.魔力
 const result=e.行动('MEM',shot,t.位置,name)
 console.log('普攻',name,result.成功,result.错误)
 assert.equal(result.成功,name==='敌')
 if(name==='敌'){
 assert.equal(ap-e._单位('MEM').当前行动点,1);assert.equal(e._单位('MEM').当前资源.魔力,Math.min(e._单位('MEM').常态数值.最大魔力,mp+4))
 assert.equal(result.事件.filter(x=>x.类型==='伤害').length,1)
 assert.equal(e._单位(name).状态.length,0)
 }
}
{
 const e=battle()
 for(const x of e._场.单位)x.操控='否'
 let steps=0
 while(!e._场.结束&&steps++<300){
 const r=e.执行AI动作()
 assert(r.成功,r.错误)
 for(const x of e._场.单位)assert(x.当前行动点>=0&&x.当前资源.魔力>=0&&x.当前资源.专注值>=0)
 }
 console.log('AI',steps,e._场.结果,e._场.事件.filter(x=>x.行动者==='MEM'&&x.类型==='技能').map(x=>x.技能名称).slice(0,12));assert(e._场.结束)
}
{
 const e=battle(),p=e._单位('玩家'),m=e._单位('MEM')
 p.常态数值.攻击=100
 for(const [名称,n] of [['协同',.3],['虚弱',-.1]])e._施加状态(p,{名称,效果:[stat(n)],持续回合:2,开始时机:'立即',计时节点:'自身回合结束',触发规则:[]},m,{})
 use(e,1,'玩家');use(e,1,'玩家')
 assert.equal(p.状态.filter(s=>s.名称==='满分应援').length,1)
 assert.equal(e._数值(p).攻击,155)
 assert.equal(p.状态[0].效果[0].数值,.3)
 for(let i=0;i<6&&p.状态.some(s=>s.memMark);i++){const r=e.结束行动(e._场.当前行动者);assert(r.成功,r.错误)}
 assert.equal(e._数值(p).攻击,140)
 console.log('同名刷新、原值、到期 155 → 140 PASS')
}
{
 const e=battle(),m=e._单位('MEM')
 e._场.地图.blockedCells=[{列:4,行:3}]
 assert.equal(e.预览('MEM',shot,{列:5,行:3},'敌').合法,false)
 assert.equal(build(mid,'MEM',1,'己方',{equippedWeapon:'单手直剑'}).技能.at(-1).射程,1)
 assert.throws(()=>build(mid,'MEM',1,'己方',{equippedWeapon:'未确认'}))
 assert.throws(()=>build(mid,'MEM',1,'己方',{等级:1,技能:Array.from({length:9},(_,i)=>({...skills['basic-strike'],名称:'招'+i}))}),/超槽/)
 const bad=build('player','测试',1);bad.等级=1;bad.技能=Array.from({length:9},(_,i)=>({...skills['basic-strike'],名称:'招'+i}))
 assert.throws(()=>new Engine({单位:[bad,build('monster','敌',4,'敌方')]}),/超槽/)
 const initial=build(mid,'MEM',1,'己方',{learnedSkillIds:ids})
 assert.equal(initial.技能.filter(x=>!x.ordinary).length,3);assert.deepEqual(initial.技能.filter(x=>x.ordinary).map(x=>x.id),['discipline-oshi-mem']);assert.equal(initial.技能槽.passive.used,1);assert.equal(initial.技能槽.active.used,2)
 console.log('阻挡 / 换剑 / 未定义武器 / 双入口9比3 / 已学未装 PASS')
}
{
 const e=battle()
 use(e,7,'朋友')
 const next=new Engine(e.导出接续())
 for(let i=0;i<5;i++){
 const u=next._单位(next._场.当前行动者)
 if(['朋友','敌'].includes(u.出场称呼)){
 assert.equal(u.当前行动点,u.行动点上限+(u.出场称呼==='朋友'?1:-1))
 assert.equal(u.pendingAP,undefined)
 }
 const r=next.结束行动(u.出场称呼);assert(r.成功,r.错误)
 }
 assert.equal(next._场.事件.filter(e=>e.类型==='节奏结算').length,2)
 console.log('节奏预约读档及两个目标各一次 PASS')
}
{
 const e=battle()
 use(e,8,'MEM')
 const checkDamage=(a,b,n)=>{
 const out=e._伤害修正(e._单位(a),'造成',{},false),inc=e._伤害修正(e._单位(b),'承受',{},false)
 assert.equal(e._应用伤害修正(100,out,inc),n)
 }
 checkDamage('玩家','敌',178);checkDamage('敌','玩家',48)
 assert(e.结束行动('MEM').成功)
 assert(e._单位('MEM').状态.some(s=>s.memMark))
 for(let i=0;i<4;i++)assert(e.结束行动(e._场.当前行动者).成功)
 checkDamage('玩家','敌',160);checkDamage('敌','玩家',60)
 assert(!e.预览('MEM','全场热度爆发',e._单位('MEM').位置,'MEM').合法)
 console.log('自身当前回合不清标、全场限次、178/48 → 160/60 PASS')
}
for(const advanced of [false,true]){
 const m=build(mid,'MEM',1);m.常态数值.速度=500;m.当前资源.专注值=100;m.常态数值.最大专注值=100
 const units=[m]
 for(let i=0;i<6;i++){
 const skill=structuredClone(skills[ids[0]])
 delete skill.id;skill.名称='协作'+i;skill.效果[0].状态.名称='普通增益'+i
 const x=build('ally'+i,'A'+i,i+2,'己方',{技能:[skill]})
 x.当前位置=undefined;x.位置={列:2+i%3,行:2+Math.floor(i/3)*2}
 units.push(x)
 }
 units.push(build('enemy','敌',8,'敌方'))
 let e=new Engine({单位:units})
 if(advanced)e.同步运营档案({player_quests:[{id:'char-mem-support-network',status:'completed',rewardEventId:'character-artifact:reward:char-mem-support-network'}],character_artifact_claims:{'character-artifact:reward:char-mem-support-network':true},character_artifact_unlocks:{[mid]:{'mem-breakout-operation':true}},player_inventory:{'mem-support-notebook':{activated:true}}})
 for(const n of [0,1,2])use(e,1,'A'+n)
 function relay(n,t){
 const name='A'+n,target='A'+t
 assert(e.切换验收行动者(name,true).成功)
 const r=e.行动(name,'协作'+n,e._单位(target).位置,target)
 assert(r.成功,r.错误)
 }
 relay(0,3);relay(0,4)
 assert.equal(e._单位('MEM').memLedger.used,1)
 e=new Engine(e.导出接续())
 relay(3,4)
 assert.equal(e._单位('MEM').memLedger.used,advanced?2:1)
 relay(1,5);relay(2,0)
 assert.equal(e._单位('MEM').memLedger.used,advanced?3:2)
 console.log('接力个人上限及读档',e._单位('MEM').memLedger)
}
{
 const e=battle(),p=e._单位('玩家')
 const def={名称:'层数',触发规则:[],效果:[],每层效果:[stat(1.1,'乘算')],重复施加:'叠层',最大层数:3,开始时机:'立即',持续回合:3,计时节点:'自身回合结束'}
 p.常态数值.攻击=100
 for(let n=0;n<4;n++)e._施加状态(p,def,p,{})
 assert.equal(p.状态[0].层数,3)
 assert(Math.abs(e._数值(p).攻击-130)<1e-6)
 console.log('叠层3次封顶，普通乘算逐层加算 PASS')
}
{
 const e=battle()
 use(e,1,'玩家');use(e,6,'玩家')
 const reload=new Engine(e.导出接续()),x=reload._单位('玩家'),enemy=reload._单位('敌')
 reload._驱散增益(x,1,{},enemy)
 assert(x.状态.some(s=>s.名称==='满分应援'&&!s.pin))
 reload._驱散增益(x,1,{},enemy)
 assert(!x.状态.some(s=>s.名称==='满分应援'))
 console.log('读档置顶拦截一次，第二次驱散 PASS')
}
{
 const e=battle(),t=e._单位('敌')
 t.statusImmunities=['恶作剧']
 use(e,2,'敌')
 assert(!t.状态.length)
 assert(e._场.事件.some(x=>x.类型==='状态免疫'))
 console.log('免疫扣费无标记 PASS')
}
{
 const e=battle()
 const original=e.导出接续()
 const skill=e._单位('MEM').技能.find(x=>x.名称==='满分应援')
 const pred=e._AI估值(e._单位('MEM'),skill,[e._单位('玩家')],e._AI环境(e._单位('MEM')))
 assert.deepEqual(e.导出接续(),original)
 const v=e._AI视图(pred.账本)
 const expected=v._数值(v._单位('玩家')).攻击
 use(e,1,'玩家')
 assert.equal(e._数值(e._单位('玩家')).攻击,expected)
 console.log('AI账本与真实强化一致，预测零写入 PASS')
}

import assert from 'node:assert/strict'
import fs from 'node:fs'
import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
const load=k=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+k+'.json'))[k]
const characters=load('characters'),skills=load('skills'),builder=new Builder({characters,skills})
const K='char-kikuri',H='char-hitori',N='char-nijika',A='char-akane',E='enemy',P='player'
const cell=(列,行)=>({列,行})
const make=(档案ID,x,y,flags={},等级=49)=>builder.build({档案ID,等级,位置:cell(x,y),出场称呼:档案ID,characterArtifactUnlocks:flags,精神判定启用:false},档案ID.startsWith(E)?'敌方':'己方')
const weapons={[K]:'artifact-kikuri-crescent-blade',[H]:'artifact-hitori-blackgold-guitar',[N]:'artifact-nijika-starlight-sticks'}
const ribbons={[K]:'artifact-kikuri-braided-ribbon',[H]:'artifact-hitori-haircube',[N]:'artifact-nijika-ribbon'}
const flag=id=>({[weapons[id]]:true})
function game(...units){
 for(const t of units)if(t.阵营==='敌方'){t.常态数值.最大生命=t.当前资源.生命=10000;t.失衡上限=1000}
 const b=new Engine({单位:units})
 b.切换验收行动者(units[0].出场称呼,true)
 return b
}
const has=(u,n)=>u.状态.find(a=>a.名称===n&&a.生效)
const use=(b,id,name,q=id)=>{
 const r=b.行动(id,name,typeof q==='string'?b._单位(q).位置:q,typeof q==='string'?q:null)
 assert(r.成功,name+' '+r.错误)
 return r
}
const love=(b,k,gear={})=>b.同步运营档案({character_artifact_unlocks:{[k]:{...gear,[ribbons[k]]:true}},relationship_records:{[k]:{status:'lover',mutualConsent:true,ageCompatible:true}}})
const hit=(b,t,n)=>b._伤害({类型:'造成伤害',伤害类型:'真实',数值来源:'固定数值',数值:n,段数:1},b._单位(E),t,{技能:{名称:'敌袭'},来源类别:'主动技能',攻击者:b._单位(E),目标:[t]})
for(const [id,v] of Object.entries(characters)){
 const g=v.combatProfile?.growthV07
 if(!g)continue
 for(const l of [1,2,9,25,41,49]){
  const u=make(id,1,1,{},l),a=Object.values(u.六维)
  assert.equal(a.reduce((n,x)=>n+x,0),60+5*(l-1))
  if(id==='char-oshi-aqua')assert.deepEqual(g[1],[3,5,3,4,5,4])
  else{const locked=g[1].map((x,i)=>x===0?i:-1).filter(i=>i>=0);assert(locked.length,id);for(const i of locked){assert.equal(a[i],g[0][i]);if(weapons[id])assert.equal(a[i],3)}}
  if(l===49&&weapons[id]){
   const v=u.常态数值
   assert.deepEqual([v.最大生命,v.最大魔力,id===K?v.攻击:v.魔攻,v.速度,Math.round(v.暴击率*1000)/10],{[K]:[647,193,167,49,28.9],[H]:[581,354,167,44,28.4],[N]:[644,340,157,49,26.2]}[id])
   if(id===K)assert.equal(v.抗性,47)
  }
  if(l===49)console.log(id,a.join('/'),u.常态数值.最大生命,u.常态数值.最大魔力)
 }
}
console.log('1 growth PASS')
for(const romance of [false,true]){
 const b=game(make(K,1,1),make(P,1,3),make(E,2,1))
 b._单位(K).当前行动点=2
 assert(!b.行动(K,'畅饮',cell(1,1),K).成功)
 const u=b._单位(K),r=u.当前资源
 if(romance)love(b,K)
 assert.equal(b._伤害修正(u,'造成',{},false).最终伤害乘区,romance?.7:.5)
 u.当前行动点=4;r.专注值=0
 const hp=r.生命
 use(b,K,'畅饮')
 assert.equal(r.生命,hp-Math.floor(hp*.12));assert.equal(u.当前行动点,0);assert.equal(r.专注值,100)
 assert(!has(u,'清醒阶段'));assert(has(u,'微醺阶段'));assert.equal(b._伤害修正(u,'造成',{},false).最终伤害乘区,.8)
 assert.equal(has(u,'醉意').层数,3)
 b._解除(u,has(u,'本回合已饮酒'));u._回合++;u.当前行动点=3
 use(b,K,'鬼神醒来');r.生命=1;use(b,K,'畅饮')
 assert.equal(r.生命,1);assert(!has(u,'鬼神醒觉').used)
 assert(!has(u,'微醺阶段'));assert(has(u,'醉酒阶段'))
 hit(b,u,1000)
 assert.equal(r.生命,1);assert(has(u,'鬼神醒觉').used);assert(has(u,'下击吸血'))
 assert.equal(u._护盾.at(-1).数值,Math.floor(hp*(romance?.35:.25)))
 assert.equal(b._伤害修正(u,'造成',{},false).最终伤害乘区,1.5)
 assert.equal(u.当前行动点,romance?1:0)
 hit(b,u,1000);assert.equal(r.生命,0)
}
console.log('2 畅饮 0.8 / 醉酒 1.5 / 单次锁血 25%、35% PASS')
for(const weapon of [false,true]){
 const b=game(make(H,1,1,weapon?flag(H):{}),make(E,5,1)),u=b._单位(H),r=u.当前资源
 r.专注值=0;const mp=r.魔力
 use(b,H,'闷音爬格',E)
 assert.equal(mp-r.魔力,8);assert.equal(r.专注值,13);assert.equal(u.bpm,weapon?40:15)
 u.bpm=60;b._syncHitoriBpmStage(u);b._单位(E).位置=cell(2,1);u._回合++;b._bandStart(u)
 assert.equal(u.bpm,weapon?48:40);hit(b,u,1);assert.equal(u.bpm,weapon?48:40)
 u._回合++;use(b,H,'全神贯注·指板过载');const n=u.bpm;hit(b,u,1);assert.equal(u.bpm,n)
 b._解除(u,has(u,'专注护耳'));u.当前行动点=4;use(b,H,'缩进角落');hit(b,u,1);assert.equal(u.bpm,n)
 b._解除(u,has(u,'角落掩蔽'));u.冷却.缩进角落=0
 u.bpm=100;b._syncHitoriBpmStage(u);r.专注值=100
 const before=b._单位(E).当前资源.生命
 assert.equal(b._准备(H,'吉他英雄·忘我独奏',b._单位(E).位置,E).s.bandAdd,.8)
 use(b,H,'吉他英雄·忘我独奏',E)
 assert(b._单位(E).当前资源.生命<before);assert.equal(u.bpm,weapon?30:20);assert.equal(has(u,'角落掩蔽').剩余回合,1);assert.equal(u.冷却.缩进角落,0)
}
console.log('3 BPM 安全、贴脸、免疫、独处、+80%、回落20/30 PASS')
{
 const b=game(make(N,1,1),make(H,2,2),make(E,4,2),make(E+'2',5,3)),q=cell(5,2)
 for(const name of ['重音收拍·聚律','下北泽大天使·星光安可鼓阵'])assert(!b.行动(N,name,q).成功)
 use(b,N,'立拍定柱',q)
 assert(!b._路径表(b._单位(E)).has('5,2'))
 b.切换验收行动者(H,true);use(b,H,'切分滑音',E)
 const f=b._场,damage=f.事件.filter(e=>e.类型==='伤害').map(e=>e.技能名称)
 for(const x of ['共鸣爆音','撞障重拍','重拍溅射'])assert(damage.includes(x),damage.join())
 assert.equal(b._单位(H).bpm,20)
 for(let i=0;i<3;i++)b._onKnockbackCollide({actor:b._单位(H),target:b._单位(E),pillar:f.pillars[0],obstacleType:'pillar'})
 assert.equal(f.事件.filter(e=>e.类型==='撞障重拍').length,2)
 b.切换验收行动者(N,true);use(b,N,'重音收拍·聚律',q)
}
for(let n=0;n<=3;n++){
 const b=game(make(N,3,3,flag(N)),make(E,4,3)),u=b._单位(N),q=cell(3,4)
 b._place(u,q)
 for(const p of [cell(6,4),cell(3,5),cell(1,4)].slice(0,n))b._place(u,p)
 if(n<3)b._place(u,cell(8,3))
 use(b,N,'下北泽大天使·星光安可鼓阵',q)
 const echoes=b._场.事件.filter(e=>e.类型==='邻柱回响')
 assert.equal(echoes.length,n);assert(!echoes.some(e=>e.落点.列===8))
 assert(b._场.pillars.every(p=>p.remainingTurns===3))
 console.log('4 邻柱',n,'回响',echoes.length,'PASS')
}
for(const id of [K,H,N]){
 const b=game(make(A,1,1),make(id,2,1,flag(id)),make(P,3,1),make(E,5,1))
 love(b,id,flag(id));const a=b._单位(A),o=b._单位(id)
 assert(o.bandWeapon&&b._love(o));b._分析记录(a,o);b._演绎生效(a,{})
 assert(!a.bandWeapon&&!b._love(a))
 if(id===K){assert(has(a,'清醒阶段'));assert(!has(a,'醉意'));assert.equal(a._记录.畅饮次数,0);use(b,A,'畅饮');assert.equal(has(o,'醉意').层数,1)}
 if(id===H){assert.equal(a.bpm,0);use(b,A,'全神贯注·指板过载');assert.equal(o.bpm,20)}
 if(id===N){use(b,A,'立拍定柱',cell(2,2));assert.equal(b._own(o).length,0);assert.equal(b._own(a).length,1)}
 b._清理演绎(a,true);assert(!has(a,'清醒阶段')&&!has(a,'角落缩影'));assert.equal(b._own(a).length,0)
 console.log('5 赤音隔离',id,'PASS')
}
import {BattleHost} from '../runtime/ui/battle-host.js'
import {PerspectiveStage} from '../runtime/ui/perspective-stage.js'
import {computeRangePreview,findMovePath} from '../runtime/effects/stage-renderer.js'
import {PortraitManager} from '../runtime/portrait/portrait-manager.js'
{
 const b=game(make(N,3,2),make(H,1,2),make(E,4,2)),n=b._单位(N),q={...cell(2,3),second:cell(6,3)}
 const snapshot=b.导出接续()
 assert(computeRangePreview(b,N,'双柱封线·鼓阵',q).preview.合法)
 assert.deepEqual(b.导出接续(),snapshot)
 use(b,N,'双柱封线·鼓阵',q)
 assert.equal(b._场.beatLines.length,1)
 const re=new Engine(b.导出接续())
 assert.deepEqual(re._场.pillars,b._场.pillars)
 assert.deepEqual(re._场.beatLines,b._场.beatLines)
 const host=Object.create(BattleHost.prototype);host.perspective=new PerspectiveStage()
 assert(host.beatMarkup(re.获取状态()).includes('beat-wire'))
 const e=re._单位(E)
 assert.deepEqual(findMovePath(re.获取状态(),e,cell(2,3)),[])
 re._执行位移({类型:'强制位移',距离:2,方向:'远离作用来源'}, {...n,位置:cell(4,1)},e,{})
 assert.equal(e.位置.行,4)
 const hp=e.当前资源.生命;assert(hp<10000);re._crossBeat(e,cell(4,3));assert.equal(e.当前资源.生命,hp)
 for(let i=1;i<=3;i++){
  re._bandStart(re._单位(N))
  assert.equal(re._场.beatLines.length,i>=2?0:1)
  assert.equal(re._场.pillars.length,i===3?0:2)
 }
 console.log('双柱预览只读、SVG、存读档、穿线、到期 PASS')
}
{
 const b=game(make(N,3,3,flag(N)),make(H,1,2),make(E,6,3)),n=b._单位(N)
 const mp=n.当前资源.魔力
 use(b,N,'立拍定柱',cell(7,3));use(b,N,'立拍定柱',cell(6,4))
 assert.equal(mp-n.当前资源.魔力,8)
 assert(!b.行动(N,'立拍定柱',cell(3,4)).成功)
 assert.equal(b._场.pillars.length,2)
 use(b,N,'第一步·暖光托底',H)
 assert.equal(b._单位(H).bpm,15)
 assert.equal(b._AI规划(b._单位(N)).s.targetType,'own_pillar')
 for(const p of [cell(3,4),cell(2,3),cell(2,4)])b._place(b._单位(N),p)
 assert.equal(b._场.pillars.length,4);assert(!b._pillar(cell(7,3)))
 assert(!b.可选落点(N,'碎拍爆音').some(p=>p.列===1&&p.行===1))
 console.log('专武减费、次数限制、递台阶、AI选柱、先进先出 PASS')
}
{
 const b=game(make(K,1,1,flag(K)),make(E,3,1)),u=b._单位(K)
 const portraits=new PortraitManager({index:load('portraits')})
 assert.equal(portraits.resolveUnit(u).form,'清醒')
 u.当前资源.生命=100;u.当前资源.专注值=0
 assert.equal(b._AI规划(u).s.id,K+'-oni-awakening')
 use(b,K,'小酌');assert.equal(u.当前资源.生命,95);assert.equal(u.当前资源.专注值,15)
 assert(!b.预览(K,'畅饮',u.位置,K).合法)
 use(b,K,'借酒壮胆·血沸');assert.equal(u.当前资源.生命,81)
 use(b,K,'疯步扑杀',E);assert.deepEqual(u.位置,cell(2,1));assert(u.当前资源.生命>81)
 assert.equal(has(u,'醉意').层数,1)
 b._wine(u,20);assert.equal(has(u,'醉意').层数,8)
 use(b,K,'压抖乱劈',E);assert.equal(has(u,'醉意').层数,7)
 u.当前资源.生命=1;u.当前行动点=2
 assert.equal(b._准备(K,'裂骨重拍',cell(3,1),E).s.bandAdd,.48)
 console.log('菊理 AI、代价、吸血、多段单次扣层、残血封顶 PASS')
}
{
 const b=game(make(H,2,2),make(P,1,2),make(E,7,2)),h=b._单位(H)
 assert(!b._alone(h));love(b,H);assert(b._alone(h))
 for(const x of [0,39,40,79,80,100]){
  h.bpm=x;b._syncHitoriBpmStage(h)
  assert.equal(h.状态.filter(a=>['角落缩影','指板律动','吉他英雄'].includes(a.名称)).length,1)
  assert.equal(b._伤害修正(h,'造成',{},false).最终伤害乘区,x<40?.75:x<80?1.05:1.40)
  assert.equal(b.预览(H,'普通武器攻击',cell(7,2),E).合法,x>=80)
 }
 const v=b._单位(E)
 const projected=b.预测行动(H,'吉他英雄·忘我独奏',v.位置,E)
 const raw=Math.floor(Math.max(b._数值(h).魔攻-b._数值(v).抗性*.75,b._数值(h).魔攻*.1)*2)
 assert.equal(projected.事件.find(e=>e.类型==='伤害').直接伤害,Math.floor(raw*1.8*1.4))
 assert.equal(h.bpm,100)
 console.log('BPM 边界、5格普攻、恋情独处、实伤加算 PASS')
}
{
 const m='char-oshi-miyako',b=game(make(N,2,3),builder.build({档案ID:m,出场称呼:m,等级:49,位置:cell(2,2),equippedSkillIds:[m+'-repel-gale'],learnedSkillIds:[m+'-repel-gale']},'己方'),make(E,4,2))
 use(b,N,'立拍定柱',cell(5,2))
 b.切换验收行动者(m,true);use(b,m,'拒止乱流',E)
 assert.deepEqual(b._单位(E).位置,cell(4,2))
 assert.equal(b._场.事件.find(e=>e.类型==='撞障重拍').倍率,1.15)
 console.log('美弥子独立击退路径撞柱 PASS')
}
{
 const b=game(make(N,1,1),make(P,2,1),make(E,5,1)),u=b._单位(N),p=b._单位(P)
 love(b,N)
 use(b,N,'第一步·暖光托底',P)
 assert.equal(p._护盾.at(-1).数值,Math.floor(b._数值(u).魔攻*1.3))
 assert.equal(u._护盾.at(-1).数值,Math.floor(p._护盾.at(-1).数值/2))
 p.当前资源.专注值=u.当前资源.专注值=0
 b._场.地图.blockedCells.push(cell(6,1))
 b._执行位移({类型:'强制位移',方向:'远离作用来源',距离:1},p,b._单位(E),{})
 assert.equal(p.当前资源.专注值,5);assert.equal(u.当前资源.专注值,5)
 assert.equal(b._场.事件.find(e=>e.类型==='撞障重拍').倍率,.85*1.2)
 console.log('虹夏恋情共鸣盾、玩家撞原生障碍 PASS')
}
{
 const b=game(make(H,1,1),make(N,2,2),make(E,4,1),make(E+'2',5,1),make(E+'3',6,1),make(E+'4',7,1))
 const h=b._单位(H)
 h.bpm=80;b._syncHitoriBpmStage(h);use(b,H,'失真泛音',E)
 assert.equal(b._场.事件.filter(e=>e.类型==='伤害'&&e.技能名称==='失真泛音').length,4)
 b._bandEnd(h);assert.equal(h.bpm,100)
 h.当前行动点=3;use(b,H,'吉他英雄·忘我独奏',E);assert(has(b._单位(N),'结束乐队'))
 console.log('弹射3次、回合末涨拍、满拍队友暴击 PASS')
}
{
 const b=game(make(K,2,2),make('char-seika',4,4),make(E,3,2)),u=b._单位(K)
 const portraits=new PortraitManager({index:load('portraits')})
 for(const form of ['微醺','醉酒']){
  u.当前行动点=4;use(b,K,'畅饮');assert.equal(portraits.resolveUnit(u).form,form)
  b._解除(u,has(u,'本回合已饮酒'));u._回合++
 }
 assert(has(b._单位('char-seika'),'星歌助兴'))
 const a=b._单位('char-seika'),hp=u.当前资源.生命
 for(let i=0;i<2;i++)b._bandAfter(a,{用途:'防护',效果:[]},{目标:[u],命中单位:[]},u.位置)
 assert.equal(u.当前资源.生命,hp+Math.floor(b._数值(u).最大生命*.05))
 const old=u.当前资源.生命;u.当前行动点=3;use(b,K,'血月狂澜')
 assert(u.当前资源.生命>old)
 console.log('星歌羁绊、阶段立绘、狂澜吸血 PASS')
}
{
 globalThis.document={createElement:()=>({})}
 const list={parentElement:{querySelector:()=>null},before(){}},info={querySelectorAll:()=>[]}
 const host=Object.create(BattleHost.prototype)
 host.$=key=>key==='abilityList'?list:info
 host.abilityTab='能力';host.section=0
 let total=0
 for(const id of [K,H,N]){
  const b=host.engine=game(make(id,2,2),make(E,3,2))
  if(id===N)b._place(b._单位(id),cell(4,2))
  const before=b.导出接续()
  for(const section of [1,2]){host.section=section;host.renderAbilities();assert(info.innerHTML.includes('band-hud'))}host.section=0
  for(const s of b._单位(id).技能.filter(s=>s.用途!=='被动')){
   host.selectedSkill=s.名称;host.form=null;host.renderAbilities()
   assert(info.innerHTML.includes(s.显示名称||s.名称),s.id)
   assert(!info.innerHTML.includes('NaN'))
   total++
  }
  assert.deepEqual(b.导出接续(),before)
 }
 console.log('战斗技能菜单预览只读 PASS',total)
}
{
 const b=game(make(K,2,2),make(E,3,2)),u=b._单位(K)
 b._mark(u,'眩晕',1,[{类型:'限制行动',限制项目:'正常行动'}],b._单位(E),true)
 assert(!b.预览(K,'普通武器攻击',cell(3,2),E).合法)
 use(b,K,'鬼神醒来')
 assert(!has(u,'眩晕'));assert.equal(has(u,'鬼神醒觉').剩余回合,2)
 console.log('鬼神醒来受控解控 PASS')
}

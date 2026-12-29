import assert from 'node:assert/strict'
import fs from 'node:fs'
import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
const load=k=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+k+'.json'))[k]
const builder=new Builder({characters:load('characters'),skills:load('skills')})
const [R,I,S,P,N,H,K]='ryo ikuyo seika pa-san nijika hitori kikuri'.split(' ').map(x=>'char-'+x)
const q=(列,行=4)=>({列,行})
function unit(id,x,y=4,等级=49){
 const u=builder.build({档案ID:id,出场称呼:id,等级,位置:q(x,y),精神判定启用:false},id==='enemy'?'敌方':'己方')
 if(id==='enemy'){u.常态数值.最大生命=u.当前资源.生命=100000;u.失衡上限=1000;u.常态数值.闪避=0}
 return u
}
function game(id,...others){
 const b=new Engine({单位:[unit(id,2),unit('enemy',5),...others]})
 b.切换验收行动者(id,true)
 const u=b._单位(id);u.当前资源.专注值=100
 return b
}
const use=(b,id,key,p,target)=>{
 const s=b._单位(id).技能.find(v=>v.id?.endsWith(key))
 const result=b.行动(id,s.名称,p||b._单位(id).位置,target)
 assert(result.成功,key+': '+result.错误)
 return result
}
const ends=[[78,79,63,32,3,45],[3,47,64,33,76,77],[3,32,47,77,64,77],[3,63,63,32,77,62]]
for(const [j,id] of [R,I,S,P].entries()){
 for(let l=1;l<=49;l++){
  const a=Object.values(unit(id,2,4,l).六维)
  assert.equal(a[j?0:4],3);assert.equal(a.reduce((a,b)=>a+b),55+l*5)
  if(l===49)assert.deepEqual(a,ends[j])
 }
}
const pillar=id=>{
 const b=game(id,unit(N,3,3))
 b._place(b._单位(N),q(6));return b
}
{
 const b=pillar(R)
 use(b,R,'bassline',q(5))
 assert(b._has7(b._单位('enemy'),'眩晕'))
 assert.equal(b._单位('enemy').beatHits.n,1)
}
{
 const b=game(I,unit(N,3))
 b._单位(I).meter=5
 use(b,I,'solar-encore',q(3),N)
 assert.equal(b._单位(N).nextBandAP,1);assert.equal(b._单位(I).meter,2)
}
{
 const b=pillar(S),u=b._单位(S),e=b._单位('enemy')
 b._伤害({类型:'造成伤害',伤害类型:'真实',数值来源:'固定数值',数值:5,段数:1},e,u,{技能:{名称:'敌袭'},来源类别:'主动技能',攻击者:e,目标:[u]})
 assert.equal(e.beatHits.n,1)
 use(b,S,'gravity-ring',q(6))
 assert.equal(b._单位('enemy').beatHits.n,2)
 b._单位(S).meter=4;b._单位(S).当前行动点=3
 use(b,S,'never-closes')
 assert.equal(b._单位(N).nextBandAP,1)
}
{
 const b=game(P),e=b._单位('enemy')
 b._mark(e,'蓄力',2);b._单位(P).当前行动点=3
 use(b,P,'gain-boost',{...b._单位(P).位置,variant:'gain2'})
 use(b,P,'notch-bolt',q(5),'enemy')
 assert.equal(b._单位(P).当前行动点,0)
 assert.equal(b._单位(P).nextBandAP,1)
 assert(b._has7(b._单位('enemy'),'眩晕'))
 b._bandStart(b._单位(P));assert.equal(b._单位(P).当前行动点,1)
}
// Every published action must resolve and survive a continuation round trip.
let count=0
for(const id of [R,I,S,P])for(const s of unit(id,2).技能.filter(s=>s.用途!=='被动')){
 const b=game(id,unit(N,3,3))
 const u=b._单位(id)
 u.meter=id===I?5:4
 const ally=s.目标==='友方单体',self=s.目标==='自己',empty=s.id.endsWith('starry-anchor')
 const p=ally?q(3,3):self?u.位置:empty?q(4):q(5)
 use(b,id,s.id,p,ally?N:undefined)
 new Engine(b.导出接续())
 count++
}
assert.equal(count,34)
console.log('34 actions + continuation PASS')
// Unmet, met and repeated triggers use exactly the same party and turn.
function bonds(id,keys,other=[]){
 const ids=keys.split(' ').map(k=>'char-'+k)
 const b=game(id,...ids.map((k,j)=>unit(k,1,j+1)),...other)
 for(const k of keys.split(' '))assert(!b._bond(b._单位(id),k))
 b.同步运营档案({relationship_records:Object.fromEntries(ids.map(k=>[k,{met:true}]))})
 for(const k of keys.split(' '))assert(b._bond(b._单位(id),k))
 return b
}
{
 const b=bonds(K,'shizuka'),u=b._单位(K)
 u.drinkTurn=0;u.当前资源.生命=10
 for(let j=0;j<2;j++)b._恢复(u,'生命',100,{})
 assert.equal(u.当前资源.生命,220)
}
{
 const b=bonds(H,'tomori sachi tomo shizuka'),u=b._单位(H)
 b._单位('char-shizuka').位置=q(7,7)
 b._单位('char-tomo').位置=q(1)
 assert(b._alone(u));u.bpm=60;b._bandStart(u);assert.equal(u.bpm,64)
 b._beat(u,-1);b._beat(u,-1);assert.equal(u.bpm,48)
}
{
 const b=bonds(N,'anon subaru shizuka'),u=b._单位(N)
 for(const k of ['anon','subaru'])b._单位('char-'+k).当前资源.专注值=0
 b._place(u,q(3));b._place(u,q(4))
 for(const k of ['anon','subaru'])assert.equal(b._单位('char-'+k).当前资源.专注值,5)
}
{
 const b=bonds(R,'lisbeth rana momoka'),u=b._单位(R)
 u.meter=4;use(b,R,'silver-bow',q(5))
 assert.equal(b._场.事件.filter(e=>e.类型==='伤害').length,1)
 assert(Math.abs(b._场.事件.find(e=>e.类型==='伤害').穿透-.36)<1e-6)
 for(const k of ['rana','momoka'])assert.equal(b._单位('char-'+k).bondCrit,.06)
}
{
 const b=bonds(I,'anon yui subaru'),u=b._单位(I)
 u.meter=5
 const v=b._单位('char-anon');v.当前资源.专注值=0
 use(b,I,'kitaura-burst')
 assert.equal(b._单位('char-anon').当前资源.专注值,6)
 assert.equal(b._场.事件.filter(e=>e.类型==='伤害').length,1)
}
{
 const b=bonds(S,'agil shizuka'),u=b._单位(S),v=b._单位('char-agil'),e=b._单位('enemy')
 v.位置=q(2,5);v.当前资源.专注值=0
 for(let j=0;j<3;j++)b._sevenReact(e,v,{})
 assert.equal(v.当前资源.专注值,4)
 assert.equal(b._场.事件.filter(e=>e.类型==='门禁斥力').length,1)
}
{
 const b=bonds(P,'umiri taki shizuka')
 use(b,P,'phase-align',q(2),P)
 const ap=b._单位(P).当前行动点
 use(b,P,'gain-boost',{...b._单位(P).位置,variant:'gain1'});assert.equal(b._单位(P).当前行动点,ap)
 use(b,P,'notch-bolt',q(5))
 for(const k of ['umiri','taki'])assert.equal(b._单位('char-'+k).bondCrit,.08)
 assert.equal(b._场.事件.filter(e=>e.类型==='伤害').length,1)
}
console.log('7 bond groups, contact checks, throttling and follow-up isolation PASS')
{
 const b=game(R,unit(N,3)),u=b._单位(R)
 const hp=u.当前资源.生命
 use(b,R,'beg-ap',q(3),N)
 assert.equal(u.当前资源.生命,hp-1)
 use(b,R,'eat-grass')
 const copy=new Engine(b.导出接续())
 for(const key of ['beg-ap','eat-grass']){
  const k=copy._单位(R).技能.find(s=>s.id.endsWith(key))
  assert.equal(copy.预览(R,k.名称,key==='beg-ap'?q(3):q(2)).合法,false)
 }
}
{
 const b=game(P),u=b._单位(P),s=u.技能.find(x=>x.id.endsWith('noise-gate'))
 for(const g of [0,1,2]){
  if(g)use(b,P,'gain-boost',{...b._单位(P).位置,variant:'gain1'})
  const before=b.导出接续(),snap=b.能力快照(P,s)
  assert.deepEqual(b.导出接续(),before)
  assert.equal(snap.skill.射程,g?5:4)
  assert.equal(snap.skill.范围.宽,g===2?5:3)
  assert.equal(snap.skill.效果[0].威力,1.05*[1,1.35,1.8][g])
 }
}
{
 const b=game(R,unit('enemy2',4))
 const t=b._单位('enemy2')
 t.阵营='敌方';t.当前资源.生命=t.常态数值.最大生命=10000
 use(b,R,'bassline',q(7))
 const rows=b._场.事件.filter(e=>e.类型==='伤害'&&e.行动者===R)
 assert.equal(rows.length,4)
}
console.log('Once-per-battle flags, read-only PA previews and row piercing PASS')
{
 const b=game(S,unit(N,3,3)),u=b._单位(S)
 u.meter=4
 use(b,S,'starry-anchor',q(4))
 const a=b._pillar(q(4))
 assert(a.anchor&&a.hp===130)
 assert(b._blocked(b._单位('enemy'),q(4)))
}
{
 const b=game(I,unit(N,3))
 use(b,I,'warm-heal',q(3),N)
 assert(b._单位(N)._护盾.some(s=>s.stageKey==='喜多光盾'&&s.数值>0))
 assert.equal(b._单位(I).meter,3)
}
{
 const b=game(R)
 use(b,R,'knuckle-tap',q(5))
 use(b,R,'silver-bow',q(5))
 assert.equal(b._has7(b._单位('enemy'),'低音锚记').sevenCount,3)
 assert.equal(b._单位(R).meter,2)
}
console.log('Star anchor, overheal, bass stacks PASS')

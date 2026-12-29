import fs from 'node:fs'
import assert from 'node:assert/strict'
import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import AI from '../runtime/engine/ai.js'
import {BattleHost} from '../runtime/ui/battle-host.js'
const read=k=>JSON.parse(fs.readFileSync(new URL('../runtime/data-schemas/'+k+'.json',import.meta.url)))[k]
const builder=new Builder({characters:read('characters'),skills:read('skills')})
function fixture(){
 const units=Array.from({length:10},(_,i)=>{
  const id=['char-kikuri','char-hitori','char-nijika','char-oshi-kana'][i]||'enemy'
  const u=builder.build({档案ID:id,出场称呼:id==='enemy'?'靶'+i:id,等级:49,操控:'否',移动额度上限:8,精神判定启用:false,位置:{列:i<4?2:7,行:i<4?2+i:i-3}},i<4?'己方':'敌方')
  u.当前资源.生命=u.常态数值.最大生命=5000
  return u
 })
 return new Engine({战斗名称:'4v6',combatId:'bench',单位:units,随机种子:20261223})
}
const sample=fixture(),times=[]
for(const u of sample._场.单位){
 const f=sample._场;f.当前行动者=u.出场称呼;f.阶段='行动中';u.当前行动点=6
 const cells=sample._路径表(u).size-1
 const start=performance.now(),p=sample._AI规划(u),ms=performance.now()-start
 times.push(ms);console.log(u.出场称呼,cells,p?.类型,ms.toFixed(3))
}
const stats=a=>({calls:a.length,mean:a.reduce((x,y)=>x+y,0)/a.length,max:Math.max(...a)})
console.log('opening',stats(times))
const game=fixture(),ai=new AI(game),durations=[]
const original=game._AI规划
game._AI规划=function(...args){
 const t=performance.now(),p=original.apply(this,args)
 durations.push(performance.now()-t);if(durations.at(-1)>18)console.log("long",args[0].出场称呼,durations.at(-1))
 return p
}
console.log('start',game._场.轮次,game._场.阶段,ai.activeUnit()?.出场称呼,game._场.单位.at(-1).技能.map(s=>s.名称))
let steps=0,previous=game._AI进度(),lastTurn=-1,count=0
for(let round=0;round<5&&!game._场.结束;round++){
 const before=game._场.轮次
 await ai.runRound({onStep:r=>{
   assert.ok(r.成功,r.错误)
   assert.ok(!r.警告,r.警告)
   const current=game._AI进度()
   assert.notEqual(current,previous,'empty action')
   previous=current
   const turn=game._场.回合序号
   count=lastTurn===turn?count+1:1
   assert.ok(count<=13)
   lastTurn=turn
   steps++
 }})
 console.log('round',before,'->',game._场.轮次,'steps',steps)
 assert.ok(game._场.结束||game._场.轮次>before)
}
console.log('full',stats(durations))
assert.ok(durations.length>0&&durations.length<=steps)
for(const a of [times,durations])assert.ok(stats(a).max<35&&stats(a).mean<12)
const b=fixture(),player=b._场.单位[0]
b.切换验收行动者(player.出场称呼,true)
b.设置操控(player.出场称呼,'是')
const host=Object.create(BattleHost.prototype),fake={classList:{toggle(){}},setAttribute(){}}
Object.assign(host,{engine:b,ai:new AI(b),autoBattle:false,autoLoopToken:0,logs:[],game:fake,$:()=>fake,
 render(){this.scheduleFeastTurns()},speed:1,skipEffects:true,askProtection:async()=>{},consumeResult:async()=>{}})
let calls=0,plans=0
const run=host.ai.step.bind(host.ai),prepare=host.ai.prepareStep.bind(host.ai)
host.ai.step=t=>{calls++;return run(t)}
host.ai.prepareStep=()=>{plans++;return prepare()}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
for(const mid of [false,true]){
 host.setAutoBattle(true)
 if(mid){for(let i=0;i<100&&!calls;i++)await wait(5);assert.equal(calls,1)}
 const t=performance.now()
 host.setAutoBattle(false)
 console.log('stop ms',performance.now()-t,'plans',plans,'actions',calls)
 assert.equal(host.ai.activeUnit().操控,'是')
 const version=b._AI版本()
 await wait(100)
 assert.equal(version,b._AI版本())
 assert.equal(host._driver,null)
 assert.equal(plans,calls)
 assert.deepEqual(host.logs,[])
}
console.log('PASS cancellation, control restoration, single planning and progress')

// An active hostile turn must not re-arm itself via render() after a stop.
host.feastReady=true
host.testMode=true
b._场.当前行动者=b._场.单位.at(-1).出场称呼
host.setAutoBattle(true)
host.setAutoBattle(false)
const frozen=b._AI版本()
await wait(100)
assert.equal(frozen,b._AI版本())
assert.equal(host._driver,null)
const bad=fixture(),first=bad._场.回合序号
const fail=bad.执行AI动作({version:bad._AI版本(),plan:{类型:'移动',位置:{列:-10,行:-10}}})
assert.ok(fail.成功&&fail.警告&&bad._AI坏招.size===1&&bad._场.回合序号!==first)
const idle=fixture()
idle._执行AI动作=()=>{}
const start=idle._场.回合序号
assert.ok(idle.执行AI动作().成功)
assert.ok(idle.执行AI动作().警告&&idle._场.回合序号!==start)
const capped=fixture(),who=new AI(capped).activeUnit()
who._AI步数=12
assert.ok(capped.执行AI动作().成功&&capped._场.当前行动者!==who.出场称呼)
console.log('PASS hostile pause, failed action, two idle steps and 12-action watchdog')

const {StageRenderer,combatLabels}=await import('../runtime/effects/stage-renderer.js')
const events=[{类型:'伤害',生命损失:184,护盾损失:120},{类型:'伤害',暴击:'是',生命损失:242},{类型:'失衡增加',数值:20},{类型:'BPM',变化:-12}].map(e=>({...e,目标:'u'}))
assert.deepEqual(combatLabels(events).map(l=>l.text),['-184','吸收 -120','暴击 -242!','失衡 +20','BPM -12','合计 -426'])
const mechanism=[['生命代价',48],['醉意',3],['临时AP',1],['鬼神锁血'],['撞障重拍'],['邻柱回响'],['恢复',64],['护盾',162]]
assert.deepEqual(combatLabels(mechanism.map(([类型,数值])=>({类型,数值,来源:'吸血',目标:'u'}))).map(l=>l.text),
 ['代价 -48 HP','醉意 +3','临时 AP +1','鬼神锁血 1 HP!','撞障重拍!','邻柱回响!','吸血 +64 HP','护盾 +162'])
// Isolate DOM writes and capture timer requests without waiting for CSS animations.
const timer=globalThis.setTimeout,delays=[],makeLayer=()=>({append(fragment){this.nodes=fragment.children}})
try{
 globalThis.document={createElement:()=>({style:{}}),createDocumentFragment:()=>({children:[],append(n){this.children.push(n)}})}
 globalThis.setTimeout=(_,ms)=>delays.push(ms)
 const map=makeLayer(),duel=makeLayer(),stage=Object.create(StageRenderer.prototype)
 Object.assign(stage,{mapFloats:map,speed:1,getGroundPoint:()=>({x:500,y:500})})
 stage._floatLabels({damageEvents:events,state:{单位:[{出场称呼:'u',位置:{列:2,行:2}}]}})
 assert.deepEqual(delays,[1950,1950,2410,2110,2110,2170])
 for(const [i,n] of map.nodes.entries()){
   assert.equal(n.style.top,(374-i*34)+'px')
   assert.equal(n.style.left,(i%2?518:482)+'px')
 }
 stage.speed=2
 stage._placeLabels(duel,events,null,[])
 assert.ok(duel.nodes.every(n=>n.style.animationDuration==='1250ms'))
 assert.deepEqual(duel.nodes.map(n=>n.textContent),map.nodes.map(n=>n.textContent))
 assert.equal(duel.nodes.at(-1).style.animationDelay,'220ms')
 console.log('PASS map/duel labels, 110ms hits, 34px stack, 18px stagger, lifetimes, 2x floor')
}finally{globalThis.setTimeout=timer;delete globalThis.document}

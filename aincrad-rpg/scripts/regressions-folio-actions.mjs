import {prepareCastConditions} from '../runtime/aincrad/skill-rehearsal.js'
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
const records=[],skipped=[],snapshotErrors=[]
for(const key of heroes){
 const store=make(key,p(3,4)),actor=store.出场称呼
 const ally=make(key==='char-ryo'?'char-izumi':'char-ryo',p(3,3))
 const helper=make(key==='char-ikuyo'?'char-michiru':'char-ikuyo',p(2,4))
 const list=roleSkills(key)
 for(const id of list){
  const units=structuredClone([store,ally,helper,dummy('前卫',p(4,4)),dummy('后卫',p(6,4)),dummy('侧翼',p(5,3))])
  const engine=new Engine({战斗名称:'AURORA66 试演',单位:units})
  engine.切换验收行动者(actor,true)
  let source=engine._单位(actor)
  source.当前行动点=source.行动点上限
  source.当前资源.专注值=100
  for(const t of [ally,helper]){
   const u=engine._单位(t.出场称呼)
   u.当前资源.生命=Math.max(1,Math.round(u.当前资源.生命*.38))
  }
  if(key==='char-utaha'){
    source.saekanoMeter=4
    engine._utahaPlant(source,p(4,3),true);engine._utahaPlant(source,p(5,4))
  }
  // Prerequisites are created in this disposable battle. The action under test still
  // has to pass all real engine checks and emit its own skill event.
  const prepare=(name,t)=>{
    const result=engine.行动(actor,name,t.位置,t.出场称呼)
    assert(result.成功,id+' / '+name+' / '+result.错误)
    source=engine._单位(actor)
    source.当前行动点=source.行动点上限
    source.当前资源.专注值=100
  }
  if(/^char-nijika-(accent-gather|cymbal-detonate|encore-crescendo)$/.test(id)){
    engine._place(source,p(4,3))
    engine._place(source,p(5,4))
  }
  if(id==='char-ikuyo-kitaura-burst'||id==='char-seika-starry-anchor')source.meter=3
  if(id==='char-oshi-ai-idol')source.stageStars=9
  if(key==='char-oshi-ruby')source.starlight100=10000
  if(key==='char-akane'){
    source.characterArtifactUnlocks={...source.characterArtifactUnlocks,'akane-full-immersion':true}
    if(/-(enact|improvisation|dual-role)$/.test(id))prepare('分析',ally)
    if(/-(improvisation|dual-role)$/.test(id))prepare('演绎',source)
    if(id==='char-akane-solo-finale')prepare('自我诠释',source)
  }
  const memOp=/^char-oshi-mem-(viral-spread|sustain|reverse-edit|pin-trend)$/.test(id)
  if(memOp){
    if(id==='char-oshi-mem-reverse-edit'){
      engine._施加状态(engine._单位(ally.出场称呼),{名称:'试演·虚弱',效果:[{类型:'属性修正',属性:'攻击',数值:-.2,计算方式:'增加比例',叠加类别:'常规属性变化'}],持续回合:2,开始时机:'立即',计时节点:'自身回合结束',触发规则:[]},engine._单位('前卫'),{})
    }else prepare('满分应援',ally)
  }
  source=prepareCastConditions(engine,id,actor,ally.出场称呼,'前卫')
  const equipped=source.技能.find(s=>s.id===id)
  if(!equipped){skipped.push([id,'未装配或需先切换形态']);continue}
  const quoted=engine._arQuote(source,equipped,source.位置)
  const dest=id==='char-akane-dual-role'?p(2,4):quoted.目标==='自己'?p(3,4):memOp||/友方|己方/.test(quoted.目标)?p(3,3):p(4,4)
  const cells=engine.可选落点(actor,equipped.名称).sort((a,b)=>dist(a,dest)-dist(b,dest))
  let failure='无可选落点',seen=false
  const before=engine.获取状态()
  const snap=JSON.stringify(before)
  engine.能力快照(actor,equipped,{})
  assert.equal(snap===JSON.stringify(engine.获取状态()),true,id+' / 查看预览时不应改变战斗')
  for(const at of cells.slice(0,10)){
    const target=before.单位.find(u=>!dist(u.位置,at))
    const n=quoted.目标==='自己'?actor:quoted.目标==='指定位置'||equipped.范围?.形状==='直线'?undefined:target?.出场称呼
    const point={...at}
    if(id==='skill-utaha-detonate-close')point.variant='all'
    if(id==='char-nijika-drum-barricade')point.second=cells.find(q=>dist(q,at)>0)
    if((memOp||id==='char-akane-dual-role')&&n){
      const first=engine.运营候选(actor,equipped.名称,n)[0]
      if(!first)continue
      if(memOp)point.instanceId=first.id
      else point.borrowId=first.id
      if(id==='char-oshi-mem-viral-spread')point.receiverNames=engine.运营接收候选(actor,equipped.名称,n,first.id).slice(0,2).map(r=>r.name)
    }
    const projected=engine.预测行动(actor,equipped.名称,point,n)
    assert.equal(snap===JSON.stringify(engine.获取状态()),true,id+' / 预测污染战斗')
    const result=engine.行动(actor,equipped.名称,point,n)
    if(!result.成功){
      if(!failure.includes('对友方造成技能伤害'))failure=result.错误||'当前条件未满足'
      continue
    }
    const cast=result.事件.find(e=>e.类型==='技能')
    if(cast?.技能ID!==id){failure='未产生对应技能事件';break}
    const state=engine.获取状态(),source=state.单位.find(u=>u.出场称呼===actor)
    try{
      const inc=engine.导出接续(),out=new Engine(JSON.parse(JSON.stringify(inc)),dict).获取状态()
      for(const v of inc.单位){
        const saved=out.单位.find(t=>t.出场称呼===v.出场称呼)
        assert(saved)
        for(const k of ['当前资源','冷却','arMarks','gbcDots','exp31State','eririColor','护盾'])assert.deepEqual(saved[k]??null,JSON.parse(JSON.stringify(v[k]??null)),v.出场称呼+'/'+k)
      }
      for(const k of ['arFields','roseMarks','yukinoHusks','yukinoCrystals','yumikoSigils','yumikoRains','harunoMirrors','yuiFields','pillars'])assert.deepEqual(out[k]||[],JSON.parse(JSON.stringify(inc[k]||[])),k)
    }catch(e){snapshotErrors.push([id,e.message.slice(0,124)])}
    const names=new Set([cast.目标,...result.事件.map(e=>e.目标)].flat())
    const skill={...dict.skills[id],...equipped,...(point.variant?{variant:point.variant}:{}),id,名称:cast.技能名称}
    const plan=planBoardAction({source,skill,events:result.事件,before,state,cells:cast.格子||[],targets:state.单位.filter(u=>names.has(u.出场称呼))})
    assert.equal(plan.meta.skillId,id)
    assert(plan.meta.signature?.role,id)
    const entry=strokeFor(plan.meta.signature.role,id)
    assert(entry?.verb&&entry?.object,id)
    assert(plan.duration>0&&plan.impact>=0&&Number.isFinite(plan.duration),id)
    assert(plan.strikes.every(h=>Number.isFinite(h.at)&&h.at<=plan.duration),id)
    records.push({key,id,role:plan.meta.signature.role,kind:plan.meta.signature.grade,verb:entry.verb,events:result.事件.length})
    seen=true;break
  }
  if(!seen)skipped.push([id,failure])
 }
 const done=records.filter(r=>r.key===key)
 console.log(key,done.length,'of',list.length)
}
const covered=new Set(records.map(r=>r.key))
if(process.env.FOLIO_ACTION_LOG)fs.writeFileSync(process.env.FOLIO_ACTION_LOG,JSON.stringify({records,skipped,snapshotErrors},null,2)+'\n')
assert.equal(covered.size,heroes.length)
assert.equal(heroes.length,66)
assert.equal(new Set(records.map(r=>r.id)).size,records.length)
assert.equal(records.length+skipped.length,585)
assert.deepEqual(skipped,[])
assert.deepEqual(snapshotErrors,[])
assert.equal(records.length,585)
console.log('PASS',covered.size,'characters,',records.length,'committed skill IDs,',skipped.length,'conditional or unavailable in this drill')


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

import {recordArtifactBattle,acceptArtifactQuest,claimArtifactQuest,useCharacterArtifact,syncArtifactStories} from '../runtime/engine/character-artifacts.js'
const read=k=>JSON.parse(fs.readFileSync(new URL('../runtime/data-schemas/'+k+'.json',import.meta.url),'utf8'))
const catalog={...read('character-artifacts'),quests:Object.values(read('quests').boards).flatMap(x=>x.quests)}
let data={}
const bridge={readVariables:async()=>structuredClone(data),patchVariables:async x=>Object.assign(data,structuredClone(x))}
const fresh=names=>data={worldStage:4,relationship_records:Object.fromEntries(names.map(k=>[k,{level:49,met:true}]))}
const story=async (key,id,idx=0)=>{
 const r=data.relationship_records[key]
 r.questEvents??={};r.questEvents[id]={eventId:'story-'+idx,confirmed:true,at:new Date().toISOString()}
 await syncArtifactStories(bridge,catalog)
}
const fight=names=>{
 const side=names.map((k,i)=>make(k,[p(3,4),p(2,4),p(2,5),p(1,1)][i]))
 const bad=dummy('野猪',p(4,4))
 side[0].常态数值.速度=502
 bad.当前资源.生命=1
 const e=new Engine({战斗名称:'专属凭证',单位:[...side,bad]},dict)
 const u=e._单位(side[0].出场称呼)
 const r=e.行动(u.出场称呼,'普通武器攻击',bad.位置,bad.出场称呼)
 assert(r.成功,r.错误)
 assert.equal(e.获取状态().结果,'己方胜利')
 return e
}
const confirm=async(id,item)=>{
 await claimArtifactQuest(bridge,catalog,id,true)
 await useCharacterArtifact(bridge,catalog,item,true)
 await assert.rejects(useCharacterArtifact(bridge,catalog,item,true))
 await assert.rejects(claimArtifactQuest(bridge,catalog,id,true))
}
const qid='char-mutsumi-weapon',mid='char-mutsumi',item='artifact-mutsumi-relic-spool'
fresh([mid])
data.worldStage=2
await assert.rejects(acceptArtifactQuest(bridge,catalog,qid))
data.worldStage=4;await acceptArtifactQuest(bridge,catalog,qid)
const row=()=>data.player_quests[0], noncombat=()=>assert.equal(row().receipts,undefined)
for(let i=1;i<=3;i++){
 const t={startedAt:new Date().toISOString()},e=fight([mid])
 if(i===1){
  await recordArtifactBattle(bridge,catalog,e,{startedAt:'1989-01-01T00:00:00Z'})
  noncombat()
  await recordArtifactBattle(bridge,catalog,{获取状态:()=>e.获取状态()},t);noncombat()
  for(const flag of ['testOnly','test','simulation']){
   e._场[flag]=true;await recordArtifactBattle(bridge,catalog,e,t);noncombat();delete e._场[flag]
  }
 }
 await recordArtifactBattle(bridge,catalog,e,t)
 await recordArtifactBattle(bridge,catalog,new Engine(JSON.parse(JSON.stringify(e.导出接续())),dict),t)
 assert.equal(row().counts.并肩胜利,i)
 assert.equal(row().counts.实战凭证,1)
 assert.equal(row().status,'accepted')
}
await assert.rejects(claimArtifactQuest(bridge,catalog,qid,true))
await story(mid,qid)
assert.equal(row().status,'ready')
await confirm(qid,item)
let battle=new Engine({单位:[make(mid,p(2,3)),dummy('野猪',p(5,4))]},dict)
battle.同步运营档案(data)
assert(battle._场.单位[0].exp31Relic)
assert(new Engine(battle.导出接续())._场.单位[0].exp31Relic)
console.log('实战领取后重载、重复结算、模拟/预测拒绝、剧情与等级门槛 PASS')
const girls=['char-argo','char-sachi','char-silica'],badge='char-sao-girls-bell'
fresh(girls.slice(0,2));await assert.rejects(acceptArtifactQuest(bridge,catalog,badge))
fresh(girls);await acceptArtifactQuest(bridge,catalog,badge)
const t={startedAt:new Date().toISOString()}
await recordArtifactBattle(bridge,catalog,fight(girls.slice(0,2)),t);noncombat()
await recordArtifactBattle(bridge,catalog,fight(girls),t)
assert.equal(row().counts.并肩胜利,1)
await story(girls[1],badge)
assert.equal(row().status,'ready')
await confirm(badge,'artifact-sao-firstbell-emblem')
const guild=names=>new Engine({单位:[...names.map((k,i)=>make(k,p(2,2+i))),dummy('野猪',p(5,4))]},dict)
const squad=guild(girls)
squad.同步运营档案(data)
const players=e=>e._场.单位.filter(v=>v.阵营==='己方')
assert(players(squad).every(u=>u.arMarks?.some(m=>m.name==='稳阵')),'任意三名 SAO 女角含非亚丝娜组')
const state=players(squad).map(u=>u.当前资源.专注值)
squad.同步运营档案(data)
assert.deepEqual(players(squad).map(u=>u.当前资源.专注值),state)
console.log('校验任意三人队、同场开局加成与防重复 PASS')
const pair='char-soyo-anon'
fresh(['char-soyo','char-tomori','char-anon'])
await acceptArtifactQuest(bridge,catalog,pair)
const tt={startedAt:new Date().toISOString()}
await recordArtifactBattle(bridge,catalog,fight(['char-soyo','char-tomori']),tt);noncombat()
await recordArtifactBattle(bridge,catalog,fight(['char-soyo','char-anon']),tt)
assert.equal(row().counts.并肩胜利,1)
assert.equal(row().counts.实战凭证,1)
console.log('素世与爱音同场、误挂灯的旧任务绕过检查 PASS')
let n=0
for(const a of Object.values(catalog.artifacts)){
 const key=a.characterId
 if(a.questId!==key+'-weapon')continue
 const b=guild([key]),u=players(b)[0]
 if(!u.exp31State)continue
 b.同步运营档案({character_artifact_unlocks:{[key]:{[a.effectId]:true}}})
 assert(u.exp31Relic,key);n++
}
assert.equal(n,37)
console.log('成长圣物',n)


{
 const player=builder.build({档案ID:'player',等级:49,出场称呼:'玩家',位置:p(2,1)},'己方')
 const cat=['char-asuna','char-lisbeth','char-argo','char-sachi','char-silica','char-mana']
 const e=new Engine({单位:[player,...cat.map((k,i)=>make(k,p(2,2+i))),dummy('野猪',p(3,4))]},dict)
 const [hero,as,li,ar,sa,si,mana]=players(e),foe=e._单位('野猪')
 const gifts={character_artifact_unlocks:{},relationship_records:{}}
 for(const a of Object.values(catalog.artifacts)){
   if(!cat.includes(a.characterId))continue
   ;(gifts.character_artifact_unlocks[a.characterId]??={})[a.effectId]=true
 }
 e.同步运营档案(gifts)
 assert(li.exp31State.joint&&as.exp31State.joint)
 assert(si.exp31State.bond&&mana.exp31State.bond)
 for(const v of [as,li,ar,sa])assert.equal(v.exp31State.bond,false, v.出场称呼+' 关系未成立')
 for(const v of [as,li,ar,sa])gifts.relationship_records[v.档案ID]={status:'lover',mutualConsent:true,ageCompatible:true,consentEventId:'consent-'+v.档案ID}
 e.同步运营档案(gifts)
 for(const v of [as,li,ar,sa])assert.equal(v.exp31State.bond,true)
 assert(e._arPin(as)&&e._arPin(hero))
 assert.equal(e._exp31Crit(hero,foe,{}),.08)
 const saved={...hero.位置}
 hero.位置=p(8,1)
 assert(!e._arPin(as)&&!e._arPin(hero))
 hero.位置=saved
 hero.当前资源.专注值=20
 e._arTempo(as);assert.equal(hero.当前资源.专注值,26)
 const one=e._arMark(foe,as,'束缚',2,{root:1},true)
 assert.equal(one.turns,1)
 assert.equal(e._arMark(foe,as,'束缚',2,{root:1},true).turns,2)
 e._arMark(ar,foe,'悬赏核验',2,{critTaken:.18},true)
 const act=(v,id,pos,who)=>{
  const s=v.技能.find(s=>s.id===id||s.名称===id)
  e.切换验收行动者(v.出场称呼,true)
  const result=e.行动(v.出场称呼,s.名称,pos,who)
  assert(result.成功,result.错误)
  return result.事件
 }
 act(li,'skill-lisbeth-quick-rivet',as.位置,as.出场称呼)
 assert(as.arMarks.some(m=>m.name==='临时韧化'&&m.mods.critDmg===.12))
 assert.equal(li.exp31State.heatCap,4)
 const ev=act(ar,'普通武器攻击',foe.位置,foe.出场称呼)
 assert(ev.some(x=>x.类型==='恢复'&&x.目标===hero.出场称呼&&x.资源==='专注值'&&x.数值===6))
 e._arLink(si,sa)
 assert.equal(e._arPartner(sa),null)
 assert.equal(e._arPartner(sa,true),si)
 const check=new Engine(JSON.parse(JSON.stringify(e.导出接续())))
 assert(check._单位(li.出场称呼).exp31State.joint)
 delete gifts.relationship_records[as.档案ID].consentEventId
 check.同步运营档案(gifts)
 assert(!check._arPin(check._单位(as.出场称呼)))
 console.log('SAO 羁绊与自律校拍、信赖分流、距离与重载、铭签双向传递、悬赏回馈 PASS')
}
for(const relic of [false,true]){
 const e=guild(['char-nyamu','char-ryo'])
 const [a,b]=players(e),z=e._单位('野猪')
 if(relic)e.同步运营档案({character_artifact_unlocks:{'char-nyamu':{'artifact-nyamu-relic-mirror':true}}})
 e._arMark(a,b,'聚光焦点',99)
 a.exp31State.focus=b.出场称呼
 const rate=relic?4:3
 const trigger=()=>e._exp31After(b,b.技能[0],{目标:[z],命中单位:[z]},z.位置)
 for(let i=0;i<6;i++)trigger()
 assert.equal(a.arBudget['聚光追击'].count,rate)
 assert.equal(a.arBudget['追击回馈'].count,2)
 e._场.轮次++;trigger()
 assert.equal(a.arBudget['聚光追击'].count,1)
}
console.log('若麦整轮追击额度 3 / 4 与跨轮回补 PASS')

{
 const e=guild(['char-asuna','char-argo','char-sachi','char-silica'])
 const [as,ar,sa,si]=players(e),boar=e._单位('野猪')
 boar.位置=p(4,2)
 e.切换验收行动者(as.出场称呼,true)
 const result=e.行动(as.出场称呼,'细步校验',boar.位置,boar.出场称呼)
 assert(result.成功,result.错误)
 const gap=t=>t.arMarks?.find(m=>m.name==='空隙标定')
 assert.equal(gap(boar).turns,2)
 assert.equal(gap(boar).locked,true)
 assert.equal(e._arMarkAlly(ar,boar),as)
 assert.equal(e._arMarkAlly(sa,boar),null)
 assert.equal(e._arHit({威力:1},as,boar,{技能:{id:'skill-asuna-arc-lunge'}},false).穿透,.20)
 e._exp31End(boar)
 assert.equal(gap(boar).turns,1)
 const load=new Engine(JSON.parse(JSON.stringify(e.导出接续())))
 const target=load._单位('野猪')
 assert.equal(gap(target).turns,1)
 load._exp31End(target)
 assert(!gap(target))
 const treat=e._arPlace(sa,'icing','未到触发时机的糖霜',as.位置,2)
 e._arSao({u:ar,k:'argo',id:'skill-argo-smoke-dust',team:players(e),all:[boar],p:as.位置,hits:[]})
 assert(as.arMarks.some(m=>m.name==='脱身'))
 assert(e._场.arFields.includes(treat))
 assert.equal(e._arOwned(ar,'smoke').length,1)
 const team=[as,ar,si]
 for(const v of team)v.当前资源.生命=3
 const skill=sa.技能.find(s=>s.id==='skill-sachi-quiet-wish')
 e._exp31After(sa,{...skill,手动倍率:true},{目标:team,命中单位:[],arLow:team.map(v=>v.出场称呼)},ar.位置)
 assert.equal(team.filter(t=>t.arMarks?.some(m=>m.name==='定心')).length,1)
 console.log('亚丝娜标定时限、相邻破盾、突进穿透、接续，烟雾不触发别的物件，幸每回合一次低血定心 PASS')
}

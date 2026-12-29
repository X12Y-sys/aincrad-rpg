import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import {recordArtifactBattle,acceptArtifactQuest,claimArtifactQuest,useCharacterArtifact,syncArtifactStories} from '../runtime/engine/character-artifacts.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=n=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+n+'.json'))
const catalog={...read('character-artifacts'),quests:Object.values(read('quests').boards).flatMap(x=>x.quests)}
let save={}
const bridge={readVariables:async()=>structuredClone(save),patchVariables:async p=>Object.assign(save,structuredClone(p))}
const id='char-mem-romance',mid='char-oshi-mem',item='mem-sincere-keepsake'
await assert.rejects(acceptArtifactQuest(bridge,catalog,id))
save.relationship_records={[mid]:{met:true,trustConfirmed:true,playerAdult:true}}
await acceptArtifactQuest(bridge,catalog,id)
const skills=read('skills').skills,builder=new Builder({skills,characters:read('characters')})
const act=structuredClone(skills['char-oshi-mem-full-cheer'])
delete act.id;act.名称='测试友方强化';act.效果[0].状态.名称='测试协助'
function fight(){
 const build=(档案ID,出场称呼,列,阵营,技能)=>builder.build({档案ID,出场称呼,位置:{列,行:2},等级:41,精神判定启用:false,...(技能?{技能}:{})},阵营)
 const m=build(mid,'MEM',1,'己方'),p=build('player','玩家',2,'己方',[act]),enemy=build('enemy','敌',4,'敌方')
 m.常态数值.速度=300;p.常态数值.速度=400;enemy.当前资源.生命=1
 const b=new Engine({单位:[p,m,enemy]})
 for(const [who,skill,to] of [['玩家',act.名称,'MEM'],['玩家'],['MEM','满分应援','玩家'],['MEM','普通武器攻击','敌']]){
 const r=skill?b.行动(who,skill,b._单位(to).位置,to):b.结束行动(who)
 assert(r.成功,r.错误)
 }
 assert.equal(b.获取状态().结果,'己方胜利')
 return b
}
for(let n=1;n<=5;n++){
 const startedAt=new Date().toISOString(),b=fight()
 for(const engine of [b,new Engine(b.导出接续())])await recordArtifactBattle(bridge,catalog,engine,{startedAt})
 const row=save.player_quests[0]
 console.log('胜利及重放',n,row.counts)
 assert.equal(row.counts['joint-wins'],n)
 for(const k of ['player-assist-mem','mem-assist-player'])assert.equal(row.counts[k],Math.min(3,n))
 assert.equal(row.status,'accepted')
}
await assert.rejects(claimArtifactQuest(bridge,catalog,id,true))
const now=new Date().toISOString()
save.relationship_records={[mid]:{status:'lover',met:true,trustConfirmed:true,playerAdult:true,mutualConsent:true,consentAt:now,consentEventId:'fixture-consent',questEvents:{[id]:{confirmed:true,at:now,eventId:'fixture-story'}}}}
await syncArtifactStories(bridge,catalog)
await claimArtifactQuest(bridge,catalog,id,true)
await assert.rejects(claimArtifactQuest(bridge,catalog,id,true))
await useCharacterArtifact(bridge,catalog,item,true)
save=JSON.parse(JSON.stringify(save))
assert.equal(save.player_inventory[item].quantity,1)
assert(save.player_inventory[item].activated&&save.character_artifact_unlocks[mid]['mem-sincere-resonance'])
await assert.rejects(useCharacterArtifact(bridge,catalog,item,true))
console.log('测试关系凭证 + 真实五战 / 永久保留 / 拒绝重复领取、使用 PASS')
const {CharacterSheetService}=await import('../runtime/ui/character-sheet.js')
const svc=new CharacterSheetService({bridge})
save.relationship_records[mid].level=41
const skillId=mid+'-viral-spread'
await assert.rejects(svc.memSkills(skillId,'learn',skills))
save.player_events=[{type:'技能领悟',characterId:mid,id:'fixture-skill',skillId,level:41,confirmed:true}]
await svc.memSkills(skillId,'learn',skills)
assert(!save.relationship_records[mid].combatSkills.equippedSkillIds.includes(skillId))
await svc.memSkills(skillId,'toggle',skills)
const u=builder.build({档案ID:mid,出场称呼:'MEM',等级:41,位置:{列:1,行:2}},'己方')
const player=builder.build({档案ID:'player',出场称呼:'玩家',等级:41,位置:{列:2,行:2}},'己方')
const foe=builder.build({档案ID:'enemy',出场称呼:'敌',位置:{列:4,行:2}},'敌方')
const fresh=()=>new Engine({单位:[u,player,foe]})
const game=fresh()
game.载入运营技能(save,skills)
assert.equal(game._单位('MEM').技能槽.active.used,3)
game.同步运营档案(save)
assert(game._单位('玩家').状态.some(x=>x.memMark&&x.depth===0))
save.relationship_records[mid].status='paused'
const paused=fresh();paused.同步运营档案(save)
assert(!paused._单位('玩家').状态.some(x=>x.memMark))
delete save.player_inventory[item]
await syncArtifactStories(bridge,catalog)
assert(save.player_inventory[item].activated)
console.log('领悟、学习、装备、战斗加载 / 关系暂停 / 旧纪念物恢复 PASS')
for(const a of Object.values(catalog.artifacts)){
 save={worldStage:4,relationship_records:{[a.characterId]:{level:55}},player_inventory:{[a.id]:{id:a.id,quantity:1}}}
 await syncArtifactStories(bridge,catalog)
 assert(!save.player_inventory[a.id].activated)
 assert(!save.player_quests)
 await assert.rejects(useCharacterArtifact(bridge,catalog,a.id,false))
 await useCharacterArtifact(bridge,catalog,a.id,true)
 await assert.rejects(useCharacterArtifact(bridge,catalog,a.id,true))
 save={character_artifact_unlocks:save.character_artifact_unlocks}
 await syncArtifactStories(bridge,catalog)
 const before=JSON.stringify(save)
 await syncArtifactStories(bridge,catalog)
 assert.equal(JSON.stringify(save),before)
 assert(save.player_inventory[a.id].activated)
 console.log('旧档迁移 PASS',a.id)
}
const {innateSkill,bandLoadout}=await import('../runtime/ui/character-sheet.js')
for(const s of Object.values(skills).filter(s=>s.ownerId&&s.minLevel)){
 const key=s.ownerId
 save={relationship_records:{[key]:{level:49}}}
 await assert.rejects(svc.memSkills(s.id,'learn',skills))
 if(innateSkill(s)){
   await assert.rejects(svc.memSkills(s.id,'toggle',skills))
   const u=builder.build({档案ID:key,等级:49},'己方')
   if(/^char-pa-san-gain-[12]$/.test(s.id))assert(u.技能.some(x=>x.id==='char-pa-san-gain-boost'))
   else assert(u.技能.some(x=>x.id===s.id)||s.用途==='被动',s.id)
   continue
 }
 if(bandLoadout(key,skills,49)?.learnedSkillIds.includes(s.id)){
   const load=()=>save.relationship_records[key].combatSkills
   const before=builder.build({档案ID:key,等级:49},'己方')
   assert(before.技能.some(k=>k.id===s.id))
   await svc.memSkills(s.id,'toggle',skills)
   assert(!load().equippedSkillIds.includes(s.id))
   const b=new Engine({单位:[{...before,出场称呼:'X',位置:{列:1,行:1}},foe]})
   b.载入运营技能(save,skills)
   assert(!b._单位('X').技能.some(k=>k.id===s.id))
   for(const k of before.技能.filter(k=>innateSkill(k)&&k.id))assert(b._单位('X').技能.some(x=>x.id===k.id))
   await svc.memSkills(s.id,'toggle',skills)
   b.载入运营技能(save,skills)
   assert(b._单位('X').技能.some(k=>k.id===s.id))
   console.log('装卸保留固定技能 PASS',s.id)
   continue
 }
 const extra=['char-oshi-frill','char-oshi-miyako'].includes(key)
 if(extra&&s.minLevel===1){
   const initial=builder.build({档案ID:key,等级:1},'己方')
   assert(initial.技能.some(k=>k.id===s.id))
   await svc.memSkills(s.id,'toggle',skills)
   assert.equal(save.relationship_records[key].combatSkills.equippedSkillIds.length,1)
   await svc.memSkills(s.id,'toggle',skills)
   assert.equal(save.relationship_records[key].combatSkills.equippedSkillIds.length,2)
   console.log('初始招免领悟、卸下、再装配 PASS',s.id)
   continue
 }
 save.player_events=[{id:'fixture-'+s.id,characterId:key,skillId:s.id,type:'技能领悟',confirmed:true,level:49,worldStage:9}]
 if(s.chapterQuest){
   await assert.rejects(svc.memSkills(s.id,'learn',skills))
   save.relationship_records[key].questEvents={[s.chapterQuest]:{chapterOne:{confirmed:true,level:45,worldStage:4}}}
 }
 await svc.memSkills(s.id,'learn',skills)
 await assert.rejects(svc.memSkills(s.id,'learn',skills))
 await svc.memSkills(s.id,'toggle',skills)
 const x=builder.build({档案ID:key,出场称呼:'X',等级:49},'己方')
 const b=new Engine({单位:[x,foe]})
 b.载入运营技能(save,skills)
 assert(b._单位('X').技能.some(t=>t.id===s.id))
 await svc.memSkills(s.id,'toggle',skills)
 assert.equal(save.relationship_records[key].combatSkills.equippedSkillIds.length,extra?2:0)
 console.log('模拟领悟事件→装配→战斗→卸下 PASS',s.id)
}
const {HostBridge}=await import('../runtime/bridge/bridge.js')
const host=new HostBridge({adapter:bridge})
const ai='char-oshi-ai'
save={relationship_records:{[ai]:{level:1,status:'lover',met:true}}}
const training={id:'training-1',characterId:ai,source:'training',type:'训练',confirmed:true}
await assert.rejects(host.recordCharacterEvent({...training,test:true}))
assert(await host.recordCharacterEvent(training))
assert.equal(await host.recordCharacterEvent(training),false)
const learn={characterId:ai,id:'learn-1',source:'progression',type:'技能领悟',confirmed:true,level:1,worldStage:1,skillId:ai+'-lie',requirementsMet:true}
await assert.rejects(host.recordCharacterEvent(learn))
await host.recordCharacterEvent({...learn,evidenceIds:[training.id]})
await new CharacterSheetService({bridge:host}).memSkills(learn.skillId,'learn',skills)
const qid='oshi-ai-your-exclusive-idol'
await acceptArtifactQuest(host,catalog,qid)
const rel={id:'love-1',type:'关系确认',source:'relationship',characterId:ai,confirmed:true,at:new Date().toISOString(),playerConfirmed:true,ageCompatible:true}
await assert.rejects(host.recordCharacterEvent(rel))
await host.recordCharacterEvent({...rel,partnerConfirmed:true})
await host.recordCharacterEvent({id:'story-1',type:'任务剧情',source:'story',characterId:ai,confirmed:true,questId:qid,at:new Date().toISOString()})
await syncArtifactStories(host,catalog)
await assert.rejects(claimArtifactQuest(host,catalog,qid,true))
console.log('HostBridge 模拟存储 · 事件去重、领悟、双方确认、剧情不能替代战斗 PASS')

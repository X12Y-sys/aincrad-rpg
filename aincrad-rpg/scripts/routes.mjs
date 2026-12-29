import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import {recordArtifactBattle,acceptArtifactQuest,claimArtifactQuest,useCharacterArtifact,syncArtifactStories} from '../runtime/engine/character-artifacts.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=n=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+n+'.json'))
const catalog={...read('character-artifacts'),quests:Object.values(read('quests').boards).flatMap(x=>x.quests)}
let save={}
const bridge={readVariables:async()=>structuredClone(save),patchVariables:async p=>Object.assign(save,structuredClone(p))}
for(const a of Object.values(catalog.artifacts)){
 const q=catalog.quests.find(x=>x.id===a.questId),id=q.id,k=a.characterId
 const rel={met:true,trustConfirmed:true,playerAdult:true,bandReunited:true,chapelMutualAid:true,level:55,combatSkills:{learnedSkillIds:Object.keys(read('skills').skills)}}
 save={worldStage:4,relationship_records:{[k]:rel}}
 if(q.groupProof){
  await assert.rejects(acceptArtifactQuest(bridge,catalog,id))
  for(const who of q.participants)if(who!==k)save.relationship_records[who]={met:true}
 }
 await acceptArtifactQuest(bridge,catalog,id)
 await assert.rejects(acceptArtifactQuest(bridge,catalog,id))
 await assert.rejects(claimArtifactQuest(bridge,catalog,id,true))
 const row=save.player_quests[0]
 row.receipts=Object.fromEntries(q.objectives.map(o=>[o.id,Array.from({length:o.count||1},(_,i)=>o.id+i)]))
 await syncArtifactStories(bridge,catalog)
 if(q.requiresStory)await assert.rejects(claimArtifactQuest(bridge,catalog,id,true))
 const at=new Date().toISOString(),chapterOne={at,eventId:'first',confirmed:true,level:45,worldStage:4,learnedFirstSeven:true}
 Object.assign(rel,{ageCompatible:true,status:'lover',mutualConsent:true,consentAt:at,consentEventId:'both',questEvents:{[id]:{eventId:'second',at,confirmed:true,chapterOne,level:55,worldStage:4}}})
 await syncArtifactStories(bridge,catalog)
 await assert.rejects(claimArtifactQuest(bridge,catalog,id,false))
 await claimArtifactQuest(bridge,catalog,id,true)
 save=JSON.parse(JSON.stringify(save))
 await assert.rejects(claimArtifactQuest(bridge,catalog,id,true))
 await assert.rejects(useCharacterArtifact(bridge,catalog,a.id,false))
 bridge.storage={get:key=>key==='party.fight'?{snapshot:{}}:undefined}
 await assert.rejects(useCharacterArtifact(bridge,catalog,a.id,true));delete bridge.storage
 await useCharacterArtifact(bridge,catalog,a.id,true)
 save=JSON.parse(JSON.stringify(save))
 await syncArtifactStories(bridge,catalog)
 assert.equal(save.character_artifact_unlocks[k][a.effectId],true)
 await assert.rejects(useCharacterArtifact(bridge,catalog,a.id,true))
 console.log('模拟目标及剧情 → 交付/取消/激活/读档/防重 PASS',id,a.effectId)
}

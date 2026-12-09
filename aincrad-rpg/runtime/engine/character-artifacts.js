// Canonical registry, quest evidence, and one-time HostBridge transactions.
export async function loadArtifactCatalog() {
  const load = async name => {
    const r = await fetch(new URL('../data-schemas/'+name+'.json',import.meta.url));
    if(!r.ok)throw new Error('专属道具字典加载失败');
    return r.json();
  };
  const [registry,quests] = await Promise.all([load('character-artifacts'),load('quests')]);
  return {artifacts:registry.artifacts,quests:Object.values(quests.boards).flatMap(b=>b.quests)};
}
export function battleActive(bridge) {
  const state=bridge.storage?.get('battle.snapshot');
  return !!state && !state.结束;
}
const read = async bridge => {
  if(bridge.isGenerating?.()) throw new Error('正文仍在生成，请稍后操作');
  return await bridge.readVariables();
};
const outside = bridge => { if(battleActive(bridge))throw new Error('战斗中不能操作角色专属道具或专属任务'); };
const questRows = v => Array.isArray(v.player_quests)?v.player_quests: [];
const artifactFor = (catalog,questId) => Object.values(catalog.artifacts).find(a=>a.questId===questId);
const unlocked = (v,a) => v.character_artifact_unlocks?.[a.characterId]?.[a.effectId]===true;
const rewardId = a => 'character-artifact:reward:'+a.questId;
const transact=(bridge,fn)=>bridge.transactVariables?bridge.transactVariables(fn):fn();
async function verifiedPatch(bridge,patch){
  await bridge.patchVariables(patch);
  const saved=await bridge.readVariables();
  for(const [key,value] of Object.entries(patch))if(JSON.stringify(saved[key])!==JSON.stringify(value))throw new Error('专属道具写入校验失败：'+key);
}
export const acceptArtifactQuest=(bridge,...args)=>transact(bridge,()=>accept(bridge,...args));
async function accept(bridge,catalog,questId) {
  outside(bridge);
  const a=artifactFor(catalog,questId), q=catalog.quests.find(x=>x.id===questId);
  if(!a||!q)throw new Error('未知专属任务');
  const v=await read(bridge), rows=questRows(v);
  if(rows.some(x=>x.id===questId)||unlocked(v,a))throw new Error('专属任务已接取或完成');
  await verifiedPatch(bridge,{player_quests:[...rows,{id:q.id,title:q.title,status:'accepted',acceptedAt:new Date().toISOString(),evidence:[]}]});
}
// Only call with authoritative engine state, never with a narrative panel's supplied status.
export const recordArtifactBattle=(bridge,...args)=>transact(bridge,()=>recordBattle(bridge,...args));
async function recordBattle(bridge,catalog,engine,{startedAt=null}={}) {
  const state=engine.获取状态();
  if(!state.结束 || state.结果!=='己方胜利')return false;
  const v=await read(bridge), rows=questRows(v);
  let changed=false;
  const next=rows.map(row=>{
    const a=artifactFor(catalog,row.id), q=catalog.quests.find(x=>x.id===row.id);
    if(!a||!q||row.status!=='accepted'||(startedAt&&Date.parse(row.acceptedAt)>Date.parse(startedAt)))return row;
    const actors=new Set(state.单位.filter(u=>u.档案ID===a.characterId&&u.阵营==='己方').map(u=>u.出场称呼));
    const events=state.事件.filter(e=>actors.has(e.行动者));
    const evidence=(q.objectives||[]).filter(o=>events.some(e=>e.类型===o.event&&(!o.copied||e.演绎来源))).map(o=>o.id);
    const merged=[...new Set([...(row.evidence||[]),...evidence])];
    if(merged.length===(row.evidence||[]).length)return row;
    changed=true;
    return {...row,evidence:merged,status:q.objectives.every(o=>merged.includes(o.id))?'ready':'accepted'};
  });
  if(changed)await verifiedPatch(bridge,{player_quests:next});
  return changed;
}
export const claimArtifactQuest=(bridge,...args)=>transact(bridge,()=>claim(bridge,...args));
async function claim(bridge,catalog,questId,confirmed=false) {
  outside(bridge);
  if(!confirmed)throw new Error('需要玩家确认专属任务奖励');
  const a=artifactFor(catalog,questId),q=catalog.quests.find(x=>x.id===questId);
  if(!a||!q)throw new Error('未知专属任务');
  const v=await read(bridge),rows=questRows(v),row=rows.find(x=>x.id===questId);
  const claims={...v.character_artifact_claims},inventory={...v.player_inventory};
  if(claims[rewardId(a)]||unlocked(v,a)||inventory[a.id])throw new Error('专属奖励已领取');
  if(row?.status!=='ready'||!q.objectives.every(o=>row.evidence?.includes(o.id)))throw new Error('尚未完成专属任务目标');
  claims[rewardId(a)]=true;
  inventory[a.id]={id:a.id,name:a.name,type:a.type,description:a.description,quantity:1};
  await verifiedPatch(bridge,{player_quests:rows.map(x=>x.id===questId?{...x,status:'completed',rewardEventId:rewardId(a)}:x),character_artifact_claims:claims,player_inventory:inventory});
}
export const useCharacterArtifact=(bridge,...args)=>transact(bridge,()=>use(bridge,...args));
async function use(bridge,catalog,itemId,confirmed=false) {
  outside(bridge);
  if(!confirmed)throw new Error('需要玩家确认使用专属道具');
  const a=catalog.artifacts[itemId];
  if(!a)throw new Error('未知专属道具');
  const v=await read(bridge), inventory={...v.player_inventory},unlocks={...v.character_artifact_unlocks};
  if(unlocked(v,a))throw new Error('永久效果已解锁');
  if(!v.character_artifact_claims?.[rewardId(a)]||!inventory[itemId]||inventory[itemId].quantity!==1)throw new Error('缺少合法专属任务奖励');
  delete inventory[itemId];
  unlocks[a.characterId]={...unlocks[a.characterId],[a.effectId]:true};
  await verifiedPatch(bridge,{player_inventory:inventory,character_artifact_unlocks:unlocks});
  return unlocks;
}

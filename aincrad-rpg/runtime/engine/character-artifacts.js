import Engine from './rules-and-grid.js'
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
  return !!state && !state.结束 || !!bridge.storage?.get('party.fight')?.snapshot;
}
const read = async bridge => {
  if(bridge.isGenerating?.()) throw new Error('正文仍在生成，请稍后操作');
  return await bridge.readVariables();
};
const outside = bridge => { if(battleActive(bridge))throw new Error('战斗中不能操作角色专属道具或专属任务'); };
const questRows = v => Array.isArray(v.player_quests)?v.player_quests: [];
const artifactFor = (catalog,questId) => Object.values(catalog.artifacts).find(a=>a.questId===questId);
const unlocked = (v,a) => v.character_artifact_unlocks?.[a.characterId]?.[a.effectId]===true||
  !!a.previousOwnerId&&v.character_artifact_unlocks?.[a.previousOwnerId]?.[a.effectId]===true;
const relation=(v,q)=>v.relationship_records?.[q.characterId];
const known=rel=>!!rel&&rel.status!=='permanent-death'&&(rel.met===true||rel.contact_confirmed===true)
const groupKnown=(v,q)=>q.groupProof&&q.participants.filter(id=>known(v.relationship_records?.[id])).length>=q.minParticipants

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
  const rel=v.relationship_records?.[a.characterId]
  if(a.minActivationLevel===30&&!(Number(rel?.level??rel?.等级)>=30&&Number(v.worldStage??rel?.worldStage??['','阶段一','阶段二','阶段三','阶段四','阶段五'].indexOf(v.world_stage))>=3))throw Error('专武任务需要角色等级30及世界阶段3')
  if(q.requiresStory&&!(q.groupProof?groupKnown(v,q):known(rel)))throw Error('需要实际相识的角色记录')
  if(questId==='char-mem-romance'&&!(rel.playerAdult===true&&rel.trustConfirmed===true))throw Error('需双方成年且已建立真实信任')
  if(questId==='char-mem-b-komachi'&&rel.bandReunited!==true)throw Error('三人尚未实际重聚')
  if(questId==='char-mem-hiratsuka'&&rel.chapelMutualAid!==true)throw Error('尚未建立教堂互助关系')
  if(rows.some(x=>x.id===questId)||unlocked(v,a))throw new Error('专属任务已接取或完成');
  await verifiedPatch(bridge,{player_quests:[...rows,{id:q.id,title:q.title,status:'accepted',acceptedAt:new Date().toISOString(),evidence:[]}]});
}
// Only call with authoritative engine state, never with a narrative panel's supplied status.
export const recordArtifactBattle=(bridge,...args)=>transact(bridge,()=>recordBattle(bridge,...args));
const need=o=>Math.max(1,Number(o.count)||1)
const count=(row,o)=>Math.max(row.evidence?.includes(o.id)?1:0,new Set(row.receipts?.[o.id]??[]).size)
const memId='char-oshi-mem'
function verifiedStory(v,q,row){
  if(!q.requiresStory)return true
  const people=q.groupProof?q.participants.map(id=>v.relationship_records?.[id]).filter(known):[relation(v,q)]
  if(q.groupProof&&!groupKnown(v,q))return false
  const rel=people.find(r=>r?.questEvents?.[q.id]?.confirmed===true&&Date.parse(r.questEvents[q.id].at)>=Date.parse(row.acceptedAt))||people[0]
  const proof=rel?.questEvents?.[q.id]
  if(rel?.status==='permanent-death')return false
  if(q.id==='char-mem-b-komachi'&&rel?.bandReunited!==true||q.id==='char-mem-hiratsuka'&&rel?.chapelMutualAid!==true)return false
  if(!proof?.eventId||!(Date.parse(proof.at)>=Date.parse(row.acceptedAt))||proof.confirmed!==true)return false
  if(q.independentRomance)return (q.id!=='char-miyako-romance'||rel.playerAdult===true)&&rel.status==='lover'&&rel.mutualConsent===true&&rel.ageCompatible===true&&!!rel.consentEventId&&rel.consentEventId!==proof.eventId
  if(q.plannedQuest){
    const known=rel.combatSkills?.learnedSkillIds||[]
    if(q.id==='oshi-ai-true-idol')return ['false-love','true-love','lie','encore'].every(k=>known.includes('char-oshi-ai-'+k))
    return proof.chapterOne?.confirmed===true&&proof.chapterOne.level>=45&&proof.chapterOne.worldStage>=4&&proof.level>=55&&proof.worldStage>=4
  }
  if(q.id==='kana-growth-our-stage')return proof.level>=55&&proof.worldStage>=4&&proof.chapterOne?.confirmed===true&&proof.chapterOne.level>=45&&proof.chapterOne.worldStage>=4&&proof.chapterOne.learnedFirstSeven===true&&proof.chapterOne.eventId!==proof.eventId&&Date.parse(proof.chapterOne.at)>=Date.parse(row.acceptedAt)&&Date.parse(proof.chapterOne.at)<=Date.parse(proof.at)
  if(q.id==='char-mem-romance')return rel.status==='lover'&&rel.trustConfirmed===true&&
    rel.playerAdult===true&&rel.mutualConsent===true&&rel.consentEventId&&
    Date.parse(rel.consentAt)>=Date.parse(row.acceptedAt)&&proof.eventId!==rel.consentEventId
  return true
}
const ready=(v,q,row)=>verifiedStory(v,q,row)&&q.objectives.every(o=>count(row,o)>=need(o))
function update(v,q,row,receipts){
  const next={...row,receipts}
  next.counts=Object.fromEntries(q.objectives.map(o=>[o.id,Math.min(need(o),count(next,o))]))
  next.status=ready(v,q,next)?'ready':'accepted'
  return next
}
export async function syncArtifactStories(bridge,catalog){
 return transact(bridge,async()=>{
  outside(bridge)
  const v=await read(bridge),rows=questRows(v)
  const inventory={...v.player_inventory}
  const claims={...v.character_artifact_claims},legacy={...v.legacy_artifact_receipts}
  for(const a of Object.values(catalog.artifacts)){
    if(!a.permanent)continue
    const key=rewardId(a),old=inventory[a.id],active=unlocked(v,a)
    if(!active&&!(old?.id===a.id&&old.quantity===1&&(!old.type||old.type===a.type)))continue
    const delivered=rows.some(x=>x.status==='completed'&&x.id===a.questId&&x.rewardEventId===key)
    if(!delivered)legacy[key]=a.id
    claims[key]=true
    inventory[a.id]={...old,id:a.id,name:a.name,quantity:1,activated:active,tradable:false,type:a.type,description:a.description}
  }
  const patch={}
  for(const [k,value] of Object.entries({player_inventory:inventory,character_artifact_claims:claims,legacy_artifact_receipts:legacy}))
    if(JSON.stringify(v[k]||{})!==JSON.stringify(value))patch[k]=value
  if(Object.keys(patch).length)await verifiedPatch(bridge,patch)
  const next=rows.map(row=>{
    const q=catalog.quests.find(q=>q.id===row.id)
    if(!q||!artifactFor(catalog,q.id)||!['accepted','ready'].includes(row.status))return row
    const receipts={...row.receipts}
    if(q.id==='char-mem-romance'&&verifiedStory(v,q,row)){
      const rel=v.relationship_records[memId]
      receipts['real-romance']=[rel.consentEventId]
      receipts['sincere-story']=[rel.questEvents[q.id].eventId]
    }
    return update(v,q,row,receipts)
  })
  if(JSON.stringify(rows)!==JSON.stringify(next))await verifiedPatch(bridge,{player_quests:next})
 })
}
async function recordBattle(bridge,catalog,engine,{startedAt=null}={}) {
  const state=engine.获取状态()
  if(state.testOnly||state.test||state.simulation||engine._预测||engine._场?.testOnly||engine._场?.test||engine._场?.simulation)return false
  if(bridge.adapter?.host&&(!(engine instanceof Engine)||engine._预测||engine._场?.test||state.test||state.simulation))return false
  if(!state.结束||state.结果!=='己方胜利'||!state.combatId||!Number.isFinite(Date.parse(startedAt)))return false
  const v=await read(bridge),rows=questRows(v)
  const members=state.单位.filter(u=>u.阵营==='己方'&&u.召唤兽!=='是')
  const actor=id=>members.find(u=>u.档案ID===id||id==='player'&&!u.档案ID&&u.出场称呼==='玩家')?.出场称呼
  const akane=actor('char-akane')
  if(akane&&bridge.storage&&engine.constructor?.name!=='Object'&&!engine._预测&&!state.test&&!state.simulation){
    const wins=(bridge.campaignStorage||bridge.storage).get('akane.wins',[])
    if(!wins.some(w=>w.id===state.combatId)){
      const ev=state.事件.filter(e=>e.combatId===state.combatId&&e.actionId&&e.eventId&&e.行动者===akane)
      const damage=ev.filter(e=>e.类型==='伤害'&&e.来源类别==='主动技能'&&!e.演绎来源&&(e.生命损失>0||e.护盾损失>0))
      const learned=v.relationship_records?.['char-akane']?.combatSkills?.learnedSkillIds||[]
      const full=learned.includes('char-akane-psychological-sketch')?new Set(damage.filter(e=>e.看穿===5).map(e=>e.actionId)).size:0
      const copied=ev.some(e=>e.类型==='技能'&&e.演绎来源&&!e.取消)
      const natural=ev.some(e=>e.类型==='自然看穿满层')
      const independent=!ev.some(e=>['分析','演绎'].includes(e.类型)||e.演绎来源)&&!!(damage.length||ev.some(e=>e.类型==='有效协助'))
      ;(bridge.campaignStorage||bridge.storage).set('akane.wins',[...wins,{id:state.combatId,startedAt,full,copied,natural,independent}])
    }
  }
  const aliases={mem:memId,ruby:'char-oshi-ruby',kana:'char-oshi-kana',hiratsuka:'char-shizuka'}
  const next=rows.map(row=>{
    const q=catalog.quests.find(x=>x.id===row.id),a=artifactFor(catalog,row.id)
    if(!q||!a||row.status!=='accepted'||!(Date.parse(startedAt)>=Date.parse(row.acceptedAt)))return row
    const present=(q.participants||[]).filter(id=>actor(id)&&(!q.groupProof||known(v.relationship_records?.[id])))
    if(q.participants&&present.length<(q.minParticipants??q.participants.length))return row
    if(!q.groupProof&&!actor(a.characterId)||q.withPlayer&&!actor('player'))return row
    if(q.proofMode&&!(engine instanceof Engine))return row
    const receipts={...row.receipts}
    if(q.id==='char-akane-observation'){
      const events=state.事件.filter(e=>e.combatId===state.combatId&&e.eventId&&e.actionId&&e.行动者===actor('char-akane'))
      const analyze=events.findIndex(e=>e.类型==='分析')
      const act=events.findIndex((e,i)=>i>analyze&&e.类型==='演绎')
      const used=events.findIndex((e,i)=>i>act&&e.类型==='技能'&&e.演绎来源)
      if(analyze<0||act<0||used<0)return row
    }
    for(const o of q.objectives){
      const keys=new Set(receipts[o.id]||[])
      if(keys.size>=need(o))continue
      if(o.kind==='character-proof'&&o.id==='实战凭证'&&q.proofMode){
        if(!(engine instanceof Engine))continue
        const me=actor(a.characterId),player=actor('player')
        const allowed=members.filter(u=>(q.groupProof?present:[a.characterId]).includes(u.档案ID))
        for(const e of state.事件){
          if(keys.size>=need(o))break
          if(e.combatId!==state.combatId||!e.eventId||!e.actionId||e.演绎来源||e.取消||e.结果==='失败')continue
          const own=allowed.find(v=>v.出场称呼===e.行动者)
          const direct=e.类型==='技能'&&e.技能ID&&own?.技能?.some(s=>s.id===e.技能ID&&!s.演绎来源&&s.用途!=='被动')
          const other=e.类型==='协同攻击'?e.协助者:e.目标
          const pair=me&&player&&['协同攻击','有效协助','有效治疗','代为承伤'].includes(e.类型)
            &&((e.行动者===me&&other===player)||(e.行动者===player&&other===me))
          if(q.proofMode==='pair'?pair:direct)keys.add(JSON.stringify([state.combatId,e.actionId]))
        }
      }
      if(q.design){
        const me=actor(a.characterId),player=actor('player')
        const events=state.事件.filter(e=>e.combatId===state.combatId&&e.eventId&&e.actionId&&!e.演绎来源)
        if(o.id==='莓Pro协同'&&['ai','aqua','ruby','kana','mem'].filter(id=>actor('char-oshi-'+id)).length>=2)keys.add(state.combatId)
        for(const e of events){
          const own=e.行动者===me
          const ok={
            风障保护:own&&e.类型==='风障保护'&&e.目标!==me,
            暴击记录:own&&e.类型==='伤害'&&e.暴击==='是',
            一击断影:own&&e.类型==='一击断影',
            风幕协助:own&&e.目标===player&&['风障保护','护盾','顺风调度'].includes(e.类型),
            背靠背:e.类型==='协同攻击'&&((own&&e.协助者===player)||(e.行动者===player&&e.协助者===me))
          }
          if(ok[o.id])keys.add(JSON.stringify([state.combatId,e.actionId]))
        }
      }
      const first={'kana-growth-our-stage':2,'oshi-ruby-three-stars-promise':1,'oshi-aqua-three-stars-homeward':1}[q.id]
      if(first&&q.objectives.indexOf(o)>=first&&!row.chapterOne?.confirmed&&!v.relationship_records?.[a.characterId]?.questEvents?.[q.id]?.chapterOne?.confirmed)continue
      if(q.plannedQuest){
        const me=actor(a.characterId),player=actor('player'),ai=actor('char-oshi-ai'),ruby=actor('char-oshi-ruby'),aqua=actor('char-oshi-aqua')
        const events=state.事件.filter(e=>e.combatId===state.combatId&&e.actionId&&e.eventId&&!e.演绎来源)
        const family=ai&&aqua&&ruby
        const assist=(e,x,y)=>x&&y&&e.行动者===x&&e.目标===y&&['有效协助','有效治疗','代为承伤'].includes(e.类型)
        const pair=(e,x,y)=>x&&y&&e.类型==='协同攻击'&&((e.行动者===x&&e.协助者===y)||(e.行动者===y&&e.协助者===x))
        const shared=e=>assist(e,me,player)||assist(e,player,me)||pair(e,me,player)
        const win={
          共同胜利:player,家庭胜利:family,
          本体合作胜利:!events.some(e=>e.类型==='演绎'&&e.行动者===me)&&events.some(shared),
          奇迹舞台胜利:events.some(e=>e.类型==='奇迹舞台'&&e.行动者===me),
          超新星胜利:events.some(e=>e.类型==='星光'&&e.行动者===me&&e.余额>=100),
          综合胜利:['伤害','有效治疗','有效指令'].every(k=>events.some(e=>e.类型===k&&e.行动者===me))
        }
        if(win[o.id])keys.add(state.combatId)
        for(const e of events){
          if(keys.size>=need(o))break
          const match={
            玩家协助:assist(e,player,me),协助玩家:assist(e,me,player),双方协助:shared(e),
            爱治疗玩家:e.类型==='有效治疗'&&assist(e,ai,player),
            协同攻击:pair(e,me,player),兄妹协同:pair(e,ruby,aqua),
            爱协助露比:assist(e,ai,ruby),
            家庭指令:e.类型==='有效指令'&&e.行动者===me&&[ai,ruby].includes(e.目标),
            家庭救护:e.类型==='有效治疗'&&e.行动者===me&&[ai,ruby].includes(e.目标),
            保护爱:e.类型==='代为承伤'&&assist(e,q.independentRomance?player:me,ai),
            保护露比:e.类型==='代为承伤'&&assist(e,me,ruby)
          }
          if(match[o.id])keys.add(JSON.stringify([state.combatId,e.actionId]))
        }
      }
      const match=o.kind?.match(/^effective-assist-(\w+)-to-(\w+)$/)
      const from=o.actor||aliases[match?.[1]],to=o.target||aliases[match?.[2]]
      const kana=q.id==='kana-growth-our-stage',trio=actor(aliases.ruby)&&actor(memId)&&actor(aliases.kana)
      if(kana&&o.id==='trio-battle-wins'&&trio)keys.add(state.combatId)
      if(!kana&&o.kind?.includes('battle-wins')&&(q.id!=='char-mem-romance'||actor('player')))keys.add(state.combatId)
      for(const e of state.事件){
        if(keys.size>=need(o))break
        if(e.combatId!==state.combatId||!e.actionId||!e.eventId)continue
        if(kana){
          if(e.类型==='完美对手戏'&&e.结果==='命中'&&e.行动者===actor(aliases.kana)){
            if(o.id==='follow-wins')keys.add(state.combatId)
            if(o.id==='ruby-follow'&&actor(aliases.ruby)&&e.协助者===actor(aliases.ruby))keys.add(e.actionId)
          }
          if(o.id==='finale-wins'&&e.类型==='华丽谢幕'&&e.行动者===actor(aliases.kana))keys.add(state.combatId)
          if(o.id==='ruby-support'&&e.类型==='消耗托戏'&&actor(aliases.ruby)&&e.行动者===actor(aliases.ruby))keys.add(e.actionId)
        }
        if(from&&to&&actor(from)&&actor(to)&&e.类型==='有效协助'&&e.行动者===actor(from)&&e.目标===actor(to)&&!e.演绎来源)keys.add(e.actionId)
        if(o.event&&e.类型===o.event&&(e.原主??e.行动者)===actor(a.characterId)&&(!o.copied||e.演绎来源))keys.add(e.actionId)
      }
      receipts[o.id]=[...keys]
    }
    return update(v,q,row,receipts)
  })
  if(JSON.stringify(next)===JSON.stringify(rows))return false
  await verifiedPatch(bridge,{player_quests:next})
  return true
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
  if(row?.status!=='ready'||!ready(v,q,row))throw new Error('尚未完成专属任务目标');
  claims[rewardId(a)]=true;
  inventory[a.id]={id:a.id,name:a.name,type:a.type,description:a.description,quantity:1,...(a.permanent?{activated:false,tradable:false}:{})};
  await verifiedPatch(bridge,{player_quests:rows.map(x=>x.id===questId?{...x,status:'completed',rewardEventId:rewardId(a)}:x),character_artifact_claims:claims,player_inventory:inventory});
}
export const useCharacterArtifact=(bridge,...args)=>transact(bridge,()=>use(bridge,...args));
async function use(bridge,catalog,itemId,confirmed=false) {
  outside(bridge);
  if(!confirmed)throw new Error('需要玩家确认使用专属道具');
  const a=catalog.artifacts[itemId];
  if(!a)throw new Error('未知专属道具');
  const v=await read(bridge), inventory={...v.player_inventory},unlocks={...v.character_artifact_unlocks};
  const rel=v.relationship_records?.[a.characterId]
  if(a.minActivationLevel&&!(Number(rel?.level??rel?.等级)>=a.minActivationLevel&&Number(v.worldStage??rel?.worldStage??['','阶段一','阶段二','阶段三','阶段四','阶段五'].indexOf(v.world_stage))>=a.minActivationStage))throw Error('激活需要角色等级'+a.minActivationLevel+'及世界阶段'+a.minActivationStage)
  if(unlocked(v,a))throw new Error('永久效果已解锁');
  if(!v.character_artifact_claims?.[rewardId(a)]||!inventory[itemId]||inventory[itemId].quantity!==1)throw new Error('缺少合法专属任务奖励');
  if(a.permanent){
    const row=questRows(v).find(x=>x.id===a.questId)
    if(((row?.status!=='completed'||row.rewardEventId!==rewardId(a))&&v.legacy_artifact_receipts?.[rewardId(a)]!==itemId)||inventory[itemId].activated||inventory[itemId].id!==itemId||inventory[itemId].type!==a.type)throw Error('缺少合法交付记录')
    inventory[itemId]={...inventory[itemId],activated:true}
  }else delete inventory[itemId];
  unlocks[a.characterId]={...unlocks[a.characterId],[a.effectId]:true};
  await verifiedPatch(bridge,{player_inventory:inventory,character_artifact_unlocks:unlocks});
  return unlocks;
}

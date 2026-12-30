import * as Loadout from '../engine/loadout.js';
import { contactId, describeEncounter, resolveFoe } from './encounter.js';
import { mountBattle } from '../ui/battle-host.js';
import { createRewardResolver } from '../engine/reward-resolver.js';
import UnitBuilder from '../engine/unit-builder.js';
import { hydratePlayerRoster, getPlayerPortrait } from './player-sync.js';
import { repairJSON } from '../engine/repair.js';
import { loadDictionaries, makeBridge } from './session.js';

export async function mountStatic({ root, payload, kind, readonly, showEncounter = false, immediateStart = false, preloaded = {}, messageKey = '' }) {
  let input = repairJSON(payload);
  const id = String(input.战斗ID || input.combatId || input.battleId || input.encounterId || contactId(input,messageKey)).trim();
  if (!id || id.length > 160) throw new Error('战斗缺少有效的战斗ID或战斗名称。');
  const bridge = makeBridge({ readonly, battleId: id });
  const saved = bridge.storage.get('battle.snapshot');
  if(input.testOnly || saved?.testOnly)throw Error('测试快照只能在测试战棋使用');
  const continuing = kind === 'battle-continue';
  if (continuing && !saved && input.装载用途 !== '接续') throw new Error('没有找到同ID战斗快照，请提供有效的接续快照。');

  const names=['characters','enemies','bosses','skills','maps','progression','portraits','statuses','items'];
  const dictionaries={...preloaded, ...await loadDictionaries(names.filter(k=>!preloaded[k]))};
  const variables = await bridge.readVariables();
  dictionaries.player_inventory = structuredClone(variables.player_inventory ?? {});
  dictionaries.character_artifact_unlocks = variables.character_artifact_unlocks || {};
  const resume = continuing && !saved?.结束 && saved?.等待正文 ? saved : null;
  const flag='battle-result-'+id;
  if (!saved && variables.world_flags?.[flag]) throw Error('此战斗已结算，不能再次开始。');
  if (!saved && input.装载用途 === '接续' && messageKey) throw Error('请从同一战斗的本地快照恢复。');
  if (!saved && !continuing && variables.player_permanent_death) throw Error('此档案已永久死亡，无法再次出战。');
  if (!saved && !continuing && !variables.player_created && Object.hasOwn(variables,'player_created')) throw Error('请先完成玩家建档。');
  if (variables.player_created && dictionaries.portraits?.portraits) {
    const portrait = await getPlayerPortrait(variables);
    dictionaries.portraits.portraits.player = {id:'player',name:String(variables.player_name||'玩家'),src:portrait,width:1024,height:1536,avatar:[0.30,0.03,0.40,0.27],eye:[0.34,0.10,0.32,0.08]};
  }
  if (!saved && !continuing && input.装载用途 !== '接续') {
    const info=describeEncounter(input,dictionaries,variables,messageKey);
    input.战斗ID=id;
    input.combatId=id;
    input.floorId=info.floorId;
    input.地图={...input.地图,floorId:info.floorId};
    input.场景配置={biomeId:info.biomeId,...input.场景配置};
    if (info.zone) input.生态={...input.生态,floorId:info.floorId,subZone:info.zone.id};
    if (messageKey || immediateStart) input.叙事模式='自动战斗';
    if (!input.敌方 && !input.敌人 && !input.单位 && info.roster.length) input.敌方=info.roster;
    const fixEnemy=spec=>{
      const row=resolveFoe(spec,dictionaries,info.floorId);
      if (!row) {
        if (spec?.常态数值 && spec?.技能?.length) return spec;
        throw Error('敌方档案尚未匹配，请核对怪物名称或编号。');
      }
      const raw=typeof spec==='string'?{}:spec;
      const {位置,面向,初始状态,指令}=raw;
      return {档案ID:row.id,出场称呼:row.name||row.名称,显示名称:row.name||row.名称,
        位置,面向,初始状态,指令,阵营:'敌方',操控:'否',floorId:info.floorId};
    };
    for (const key of ['敌方','敌人','对手']) if (input[key]) {
      const foes=Array.isArray(input[key])?input[key]:[input[key]];
      input[key]=foes.flatMap(spec=>{
        const count=Number(spec?.数量??spec?.count??1);
        if(!Number.isSafeInteger(count)||count<1||count>32)throw Error('请核对敌方数量。');
        return Array.from({length:count},(_,i)=>({...fixEnemy(spec),...(i?{位置:undefined}:{})}));
      });
    }
    if(Array.isArray(input.单位))input.单位=input.单位.map(spec=>spec?.阵营==='敌方'||(!spec?.阵营&&resolveFoe(spec,dictionaries,info.floorId))?fixEnemy(spec):spec);
    if (!input.己方 && !input.同伴 && !input.友方 && !input.单位 && variables.player_created) input.己方=['玩家'];
    input = hydratePlayerRoster(input, variables, dictionaries);
    const builder = new UnitBuilder(dictionaries);
    function applyCharacterLevel(spec) {
      const facts = builder.resolve(spec);
      const characterId = facts.档案ID;
      const profile = builder.characters?.[characterId]?.combatProfile;
      const record = variables.relationship_records?.[characterId];
      const level = Number(record?.level ?? record?.等级);
      if (!profile||spec?.阵营==='敌方')return spec;
      if (Loadout.deadCompanion(variables,characterId)) throw Error('永久死亡角色无法再次出战。');
      if (variables.player_created&&record?.in_party!==true)throw Error('同伴尚未正式入队，请先核对编队。');
      const unit = typeof spec === 'string' ? {出场称呼:spec} : spec;
      return {...unit,档案ID:characterId,...(profile.growthV07&&Number.isSafeInteger(level)&&level>=1?{等级:level}:{}),ordinaryPassiveIds:record?.ordinaryPassiveIds};
    }
    for (const key of ['己方','同伴','友方','单位']) {
      if (Array.isArray(input[key])) input[key] = input[key].map(applyCharacterLevel);
    }
  }
  if(bridge.readonly?.()&&!saved)throw Error('历史战斗无本地快照，仅保留原记录。');
  const app = mountBattle({
    root, battleId: id, payload: resume ? input : saved || input, bridge, resumeSnapshot: resume, workbench: false, immediateStart,
    continuation: continuing || !!saved, dictionaries, showEncounter,
    portraits: {...input.立绘索引,...dictionaries.portraits.portraits},
    fallbacks: input.立绘兜底 || dictionaries.portraits.fallbacks,
    scene: saved?.场景配置 || input.场景配置,
    atlasManifest: input.图集表,
    rewardResolver: createRewardResolver(dictionaries.progression, { transactionPrefix: id }),
    onReport(report) { window.AINCRAD_LAST_REPORT = report; }
  });
  window.AINCRAD_BATTLE = app;
  return {
    setVisible(visible) { app.setArchiveVisibility(visible && !bridge.readonly?.()); },
    destroy() { app.destroy(); }
  };
}

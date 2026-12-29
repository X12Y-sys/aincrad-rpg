import { mountBattle } from '../ui/battle-host.js';
import { createRewardResolver } from '../engine/reward-resolver.js';
import UnitBuilder from '../engine/unit-builder.js';
import { hydratePlayerRoster, getPlayerPortrait } from './player-sync.js';
import { repairJSON } from '../engine/repair.js';
import { loadDictionaries, makeBridge } from './session.js';

export async function mountStatic({ root, payload, kind, readonly, showEncounter = false }) {
  let input = repairJSON(payload);
  const id = String(input.战斗ID || input.战斗名称 || '').trim();
  if (!id || id.length > 160) throw new Error('战斗缺少有效的战斗ID或战斗名称。');
  const bridge = makeBridge({ readonly, battleId: id });
  const saved = bridge.storage.get('battle.snapshot');
  if(input.testOnly || saved?.testOnly)throw Error('测试快照只能在测试战棋使用');
  const continuing = kind === 'battle-continue';
  if (continuing && !saved && input.装载用途 !== '接续') throw new Error('没有找到同ID战斗快照，请提供有效的接续快照。');

  const dictionaries = await loadDictionaries(['characters', 'enemies', 'bosses', 'skills', 'maps', 'progression', 'portraits', 'statuses', 'items']);
  const variables = await bridge.readVariables();
  dictionaries.player_inventory = structuredClone(variables.player_inventory ?? {});
  dictionaries.character_artifact_unlocks = variables.character_artifact_unlocks || {};
  const resume = continuing ? saved : null;
  if (variables.player_created && dictionaries.portraits?.portraits) {
    const portrait = await getPlayerPortrait(variables);
    dictionaries.portraits.portraits.player = {id:'player',name:String(variables.player_name||'玩家'),src:portrait,width:1024,height:1536,avatar:[0.30,0.03,0.40,0.27],eye:[0.34,0.10,0.32,0.08]};
  }
  if (!saved && !continuing && input.装载用途 !== '接续') {
    input = hydratePlayerRoster(input, variables, dictionaries);
    const builder = new UnitBuilder(dictionaries);
    function applyCharacterLevel(spec) {
      const facts = builder.resolve(spec);
      const characterId = facts.档案ID;
      const profile = builder.characters?.[characterId]?.combatProfile;
      const record = variables.relationship_records?.[characterId];
      const level = Number(record?.level ?? record?.等级);
      if (!profile?.growthV07 || !Number.isSafeInteger(level) || level < 1) return spec;
      const unit = typeof spec === 'string' ? {出场称呼:spec} : spec;
      if (unit.阵营 === '敌方') return spec;
      return {...unit, 档案ID:characterId, 等级:level};
    }
    for (const key of ['己方','同伴','友方','单位']) {
      if (Array.isArray(input[key])) input[key] = input[key].map(applyCharacterLevel);
    }
  }
  const app = mountBattle({
    root, battleId: id, payload: continuing ? input : saved || input, bridge, resumeSnapshot: resume, workbench: false,
    continuation: continuing || !!saved, dictionaries, showEncounter,
    portraits: input.立绘索引 || dictionaries.portraits.portraits,
    fallbacks: input.立绘兜底 || dictionaries.portraits.fallbacks,
    scene: input.场景配置,
    atlasManifest: input.图集表,
    rewardResolver: createRewardResolver(dictionaries.progression, { transactionPrefix: id }),
    onReport(report) { window.AINCRAD_LAST_REPORT = report; }
  });
  window.AINCRAD_BATTLE = app;
  return {
    setVisible(visible) { app.setArchiveVisibility(visible); },
    destroy() { app.destroy(); }
  };
}

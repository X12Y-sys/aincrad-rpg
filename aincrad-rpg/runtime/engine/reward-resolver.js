/* Configurable, setting-neutral combat reward resolver. It only creates ledger entries;
 * HostBridge/StatusPanelCore remains responsible for idempotent claim and persistence. */
const num = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const safeId = value => String(value ?? 'battle').replace(/[^a-zA-Z0-9_.:-]/g, '_').slice(0, 96);

export function createRewardResolver(config = {}, { transactionPrefix = '' } = {}) {
  const rewards = config.rewards || config;
  const experiencePerDefeat = Math.max(0, num(rewards.experiencePerDefeat ?? 30));
  const proficiencyPerSkillUse = Math.max(0, num(rewards.proficiencyPerSkillUse ?? 1));
  const proficiencyRoot = String(rewards.proficiencyRoot || 'general');
  const prefix = safeId(transactionPrefix || `battle-${Date.now()}`);
  return (report, engine = null) => {
    const defeated = (report?.敌方结果 || []).filter(row => row?.结果 === '失去战斗能力').length;
    const allies = new Set((engine?.获取状态?.().单位 || []).filter(unit => unit.阵营 === '己方').map(unit => unit.出场称呼));
    const skillUses = (report?.技能摘要 || []).filter(row => !allies.size || allies.has(row?.行动者)).reduce((sum, row) => sum + Math.max(0, num(row?.次数)), 0);
    const entries = [];
    const xp = Math.round(defeated * experiencePerDefeat);
    const proficiency = Math.round(skillUses * proficiencyPerSkillUse);
    if (xp > 0) entries.push({ type: 'experience', id: `${prefix}:experience`, delta: xp, payload: { defeated } });
    if (proficiency > 0) entries.push({ type: 'proficiency', id: `${prefix}:proficiency`, delta: proficiency, payload: { root: proficiencyRoot } });
    return entries;
  };
}

export default createRewardResolver;

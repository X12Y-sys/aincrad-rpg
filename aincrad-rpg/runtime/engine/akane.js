import { effective } from './unit-builder.js';

export const mimickedStats = ['最大生命','最大魔力','最大专注值','攻击','防御','魔攻','抗性','速度','命中','闪避'];
export const aliases = { P_ATK:'攻击', M_ATK:'魔攻', P_DEF:'防御', M_DEF:'抗性', ACC:'命中', EVA:'闪避' };
export const isAkane = u => u.档案ID === 'char-akane';
export const immersed = u => u.characterArtifactUnlocks?.['akane-full-immersion'] === true;
export const ratio = u => Math.min(1, .5 + .005 * Math.max(0, effective(u.六维?.INT ?? 10) + effective(u.六维?.WIL ?? 10) - 20));
export const analyzeId = 'char-akane-analyze', enactId = 'char-akane-enact';
export const skillHistoryKey = s => s.id || `${s.演绎来源}:${s.名称}`;
export function enactSkill(u) {
  if(u.akaneEnactDefinition)return {...structuredClone(u.akaneEnactDefinition),行动消耗:immersed(u)?0:1};
  return { id:enactId, 名称:'演绎', 用途:'强化', 行动消耗:immersed(u)?0:1, 资源消耗:{魔力:0,专注值:0}, 目标:'自己', 射程:0, 范围:{形状:'自身'}, 作用自身:'是', 效果:[{类型:'演绎'}], 冷却回合:0, 使用条件:[], 次数限制:null, 标签:['角色专属'], 误伤友方:'否', 说明:'继承分析对象的战斗面板与技能，持续至战斗结束。' };
}
export function syncAliases(v) {
  for (const [alias,key] of Object.entries(aliases)) {
    if(v[key]===undefined&&Number.isFinite(v[alias]))v[key]=v[alias];
    if(v[key]!==undefined&&(alias in v||['命中','闪避'].includes(key)))v[alias]=v[key];
  }
  return v;
}

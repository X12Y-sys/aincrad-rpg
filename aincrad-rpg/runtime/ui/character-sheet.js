/* Generic RPG character sheet: formula-driven derived stats, point allocation, equipment,
 * consumables, skills, records and branch archive controls. No setting-specific data lives here. */

const clone = value => value == null ? value : structuredClone(value);
const asObject = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const asArray = value => Array.isArray(value) ? value : Object.values(asObject(value));
const mergeRecords = (...groups) => { const map=new Map(); for(const row of groups.flatMap(asArray)){ const key=String(row?.id||row?.name||row?.名称||row?.title||row?.name||JSON.stringify(row)); map.set(key,{...(map.get(key)||{}),...row}); } return [...map.values()]; };
const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
const integer = (value, fallback = 0) => Math.floor(finite(value, fallback));
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
import { createPortraitElement } from '../portrait/svg-cropper.js';
import { loadArtifactCatalog, useCharacterArtifact } from '../engine/character-artifacts.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

export const DEFAULT_EQUIPMENT_SLOTS = [
  { id: 'weapon', label: '武器', accepts: ['weapon'] },
  { id: 'armor', label: '防具', accepts: ['armor'] },
  { id: 'accessory-1', label: '饰品 I', accepts: ['accessory'] },
  { id: 'accessory-2', label: '饰品 II', accepts: ['accessory'] }
];

export const AINCRAD_ATTRIBUTES = [
  { id: 'STR', label: '力量' }, { id: 'DEX', label: '灵巧' },
  { id: 'AGI', label: '敏捷' }, { id: 'VIT', label: '体质' },
  { id: 'INT', label: '智力' }, { id: 'WIL', label: '精神 / 意志' }
];

export const DEFAULT_PROGRESSION = {
  maxLevel: null,
  xp: { base: 90, growth: 1.35, rounding: 'ceil' },
  actionPoints: { base: 2, everyLevels: 10, cap: 6, formula: 'min(6,2+floor((L-1)/10))' },
  pointsPerLevel: 5,
  forgetRefundPoints: 1,
  initialAttributes: { STR: 10, DEX: 10, AGI: 10, VIT: 10, INT: 10, WIL: 10 },
  initialFreePoints: 0,
  currency: 'Col',
  startingKit: {
    wallet: 500, currency: 'Col',
    equipment: {
      weapon: { id: 'starter-short-sword', name: '新手短剑', type: 'weapon', slot: 'weapon', weaponType: '剑', bonuses: { weaponAttack: 2 } },
      armor: { id: 'starter-cloth-tunic', name: '新手布衣', type: 'armor', slot: 'armor', bonuses: { armorPhysical: 1 } }
    },
    inventory: { 'small-healing-potion': { id: 'small-healing-potion', name: '小型生命药水', type: 'consumable', quantity: 2 } },
    skills: ['basic-strike', 'starter-slash'],
    proficiency: { '剑': 0 }
  },
  directionPresets: { balanced: {}, frontline: { strength: 12 }, arcane: { magic: 12 }, support: { will: 12 } },
  skillSlots: {
    active: { base: 3, everyLevels: 8, cap: 9 },
    passive: { base: 1, everyLevels: 15, cap: 4 }
  },
  stats: {
    effectiveAttribute: { softCap: 20, scale: 24 },
    hp: { base: 90, perVIT: 7, perLevel: 6 },
    mp: { base: 20, perINT: 3, perWIL: 1.5, perLevel: 2.5 },
    physicalAttack: { base: 8, perSTR: 2.2, perDEX: 0.45, perLevel: 0.65, proficiency: true },
    magicAttack: { base: 8, perINT: 2.2, perWIL: 0.45, perLevel: 0.65, proficiency: true },
    physicalDefense: { base: 5, perVIT: 0.75, perSTR: 0.25, perLevel: 0.4 },
    magicDefense: { base: 5, perWIL: 0.75, perINT: 0.25, perLevel: 0.4 },
    accuracy: { perDEX: 1.2, perAGI: 0.3, proficiency: true },
    evasion: { perAGI: 1.2, perDEX: 0.3 },
    initiative: { source: 'AGI' },
    engineCompatibility: { battleWill: 100, hidden: true }
  }
};

const normalizeAttributes = source => {
  const a = asObject(source);
  const six = {
    STR: Math.max(0, integer(a.STR ?? a.strength ?? a.力量, 10)),
    DEX: Math.max(0, integer(a.DEX ?? a.dexterity ?? a.灵巧, 10)),
    AGI: Math.max(0, integer(a.AGI ?? a.agility ?? a.敏捷, 10)),
    VIT: Math.max(0, integer(a.VIT ?? a.constitution ?? a.体质, 10)),
    INT: Math.max(0, integer(a.INT ?? a.magic ?? a.智力 ?? a.魔力, 10)),
    WIL: Math.max(0, integer(a.WIL ?? a.will ?? a.意志 ?? a.精神, 10))
  };
  // Legacy lower-case aliases remain synchronized for old saves and V1.3 integrations.
  return { ...six, strength:six.STR, dexterity:six.DEX, agility:six.AGI, constitution:six.VIT, magic:six.INT, will:six.WIL };
};
const effectiveAttribute = value => {
  const x = Math.max(0, finite(value));
  return x <= 20 ? x : 20 + 24 * Math.log(1 + (x - 20) / 24);
};
const skillIsPassive = skill => skill?.用途 === '被动' || skill?.type === 'passive' || skill?.slotType === 'passive' || skill?.槽位类型 === '被动';
const slotCapacity = (level, config, equipmentBonus = 0) => Math.min(config.cap, config.base + Math.floor((Math.max(1, level) - 1) / config.everyLevels)) + Math.max(0, integer(equipmentBonus));

export function xpRequired(level, config = DEFAULT_PROGRESSION) {
  const curve = config.xp || DEFAULT_PROGRESSION.xp;
  const value = finite(curve.base, 90) * Math.pow(Math.max(1, level), finite(curve.growth, 1.35));
  return Math.max(1, curve.rounding === 'ceil' || curve.rounding == null ? Math.ceil(value) : Math.round(value));
}

export function actionPointCap(level, config = DEFAULT_PROGRESSION) {
  const rule = { ...DEFAULT_PROGRESSION.actionPoints, ...asObject(config.actionPoints) };
  const L = Math.max(1, integer(level, 1));
  return Math.min(Math.max(1, integer(rule.cap, 6)), Math.max(1, integer(rule.base, 2)) + Math.floor((L - 1) / Math.max(1, integer(rule.everyLevels, 10))));
}

export function levelFromExperience(totalExperience, config = DEFAULT_PROGRESSION) {
  let remaining = Math.max(0, integer(totalExperience));
  let level = 1;
  const maxLevel = config.maxLevel == null ? Infinity : Math.max(1, integer(config.maxLevel, 99));
  while (level < maxLevel) {
    const need = xpRequired(level, config);
    if (remaining < need) break;
    remaining -= need;
    level++;
  }
  return { level, current: remaining, required: Number.isFinite(maxLevel) && level >= maxLevel ? 0 : xpRequired(level, config), maxLevel: Number.isFinite(maxLevel) ? maxLevel : null };
}

export function normalizePlayerVariables(variables = {}) {
  const v = asObject(variables), nested = asObject(v.player);
  return {
    name: String(v.player_name ?? nested.name ?? '未命名冒险者'),
    created: Boolean(v.player_created ?? nested.created),
    portrait: String(v.player_portrait ?? nested.portrait ?? 'default'),
    direction: String(v.player_direction ?? nested.direction ?? 'balanced'),
    level: Math.max(1, integer(v.player_level ?? nested.level, 1)),
    experience: Math.max(0, integer(v.player_experience ?? nested.experience)),
    freePoints: Math.max(0, integer(v.player_free_points ?? nested.freePoints)),
    attributes: normalizeAttributes(v.player_attributes ?? nested.attributes ?? DEFAULT_PROGRESSION.initialAttributes),
    resources: { hp: 0, mp: 0, will: 100, ...asObject(v.player_resources ?? nested.resources) },
    wallet: Math.max(0, finite(v.player_wallet ?? nested.wallet)),
    currency: String(v.player_currency ?? nested.currency ?? 'Col'),
    equipment: clone(asObject(v.player_equipment ?? nested.equipment)),
    inventory: clone(asObject(v.player_inventory ?? nested.inventory)),
    skills: clone(v.player_skills ?? nested.skills ?? []),
    events: clone(mergeRecords(v.event_records, v.player_events ?? nested.events ?? [])),
    history: clone(mergeRecords(v.adventure_records, v.player_history ?? nested.history ?? [])),
    relationships: clone(asObject(v.relationship_records ?? nested.relationships)),
    proficiency: clone(asObject(v.player_proficiency ?? nested.proficiency)),
    mentalTrauma: clone(v.player_mental_trauma ?? nested.mentalTrauma ?? []),
    permanentDeath: Boolean(v.player_permanent_death ?? nested.permanentDeath ?? v.permanentDeath ?? v.永久死亡 ?? false),
    allocatedPoints: Math.max(0, integer(v.player_allocated_points ?? nested.allocatedPoints)),
    quests: clone(v.player_quests ?? nested.quests ?? []),
    characterArtifactUnlocks: clone(asObject(v.character_artifact_unlocks ?? nested.characterArtifactUnlocks)),
    characterArtifactClaims: clone(asObject(v.character_artifact_claims ?? nested.characterArtifactClaims))
  };
}

export function playerVariablesPatch(player) {
  return {
    player_name: player.name, player_created: !!player.created, player_portrait: player.portrait,
    player_direction: player.direction, player_level: player.level, player_experience: player.experience,
    player_free_points: player.freePoints, player_attributes: clone(normalizeAttributes(player.attributes)),
    player_resources: clone(player.resources), player_wallet: player.wallet, player_currency: player.currency || 'Col',
    player_equipment: clone(player.equipment), player_inventory: clone(player.inventory),
    player_skills: clone(player.skills), player_events: clone(player.events),
    player_history: clone(player.history), relationship_records: clone(player.relationships),
    player_proficiency: clone(player.proficiency), player_allocated_points: player.allocatedPoints,
    player_quests: clone(player.quests), player_mental_trauma: clone(player.mentalTrauma || []),
    player_permanent_death: player.permanentDeath === true,
    character_artifact_unlocks: clone(player.characterArtifactUnlocks || {}),
    character_artifact_claims: clone(player.characterArtifactClaims || {})
  };
}

function equipmentBonuses(equipment) {
  const total = {};
  for (const item of Object.values(asObject(equipment))) {
    for (const [key, value] of Object.entries(asObject(item?.bonuses || item?.属性加成))) total[key] = (total[key] || 0) + finite(value);
  }
  return total;
}

export function deriveCharacter(playerInput, formulas = DEFAULT_PROGRESSION) {
  const player = normalizePlayerVariables({
    player_name: playerInput?.name, player_created: playerInput?.created, player_portrait: playerInput?.portrait,
    player_direction: playerInput?.direction, player_level: playerInput?.level, player_experience: playerInput?.experience,
    player_free_points: playerInput?.freePoints, player_attributes: playerInput?.attributes,
    player_resources: playerInput?.resources, player_wallet: playerInput?.wallet, player_currency: playerInput?.currency,
    player_equipment: playerInput?.equipment, player_inventory: playerInput?.inventory,
    player_skills: playerInput?.skills, player_events: playerInput?.events,
    player_history: playerInput?.history, relationship_records: playerInput?.relationships,
    player_proficiency: playerInput?.proficiency, player_allocated_points: playerInput?.allocatedPoints,
    player_mental_trauma: playerInput?.mentalTrauma,
    player_permanent_death: playerInput?.permanentDeath ?? playerInput?.永久死亡,
    player_quests: playerInput?.quests,
    character_artifact_unlocks: playerInput?.characterArtifactUnlocks,
    character_artifact_claims: playerInput?.characterArtifactClaims
  });
  const progression = { ...DEFAULT_PROGRESSION, ...asObject(formulas) };
  progression.skillSlots = { ...DEFAULT_PROGRESSION.skillSlots, ...asObject(formulas?.skillSlots) };
  progression.skillSlots.active = { ...DEFAULT_PROGRESSION.skillSlots.active, ...asObject(formulas?.skillSlots?.active) };
  progression.skillSlots.passive = { ...DEFAULT_PROGRESSION.skillSlots.passive, ...asObject(formulas?.skillSlots?.passive) };
  const level = levelFromExperience(player.experience, progression);
  const attrs = normalizeAttributes(player.attributes);
  const E = Object.fromEntries(Object.entries(attrs).map(([key, value]) => [key, effectiveAttribute(value)]));
  const bonuses = equipmentBonuses(player.equipment);
  const weapon = asObject(player.equipment?.weapon);
  const weaponType = String(weapon.weaponType || weapon.武器类型 || weapon.weapon || '剑');
  const weaponProf = finite(player.proficiency?.[weaponType] ?? player.proficiency?.[`weapon:${weaponType}`] ?? player.proficiency?.weapon ?? player.proficiency?.近战);
  const magicProf = finite(player.proficiency?.magic ?? player.proficiency?.魔法 ?? player.proficiency?.法术);
  const profBonus = value => Math.floor(4 * Math.log(1 + Math.max(0, value) / 100));
  const stats = {
    hp: Math.floor(Math.max(1, 90 + 7 * E.VIT + 6 * (level.level - 1) + finite(bonuses.hp))),
    mp: Math.floor(Math.max(0, 20 + 3 * E.INT + 1.5 * E.WIL + 2.5 * (level.level - 1) + finite(bonuses.mp))),
    will: finite(formulas?.stats?.engineCompatibility?.battleWill, 100),
    attack: Math.floor(Math.max(0, 8 + 2.2 * E.STR + 0.45 * E.DEX + 0.65 * (level.level - 1) + finite(bonuses.weaponAttack ?? bonuses.attack) + profBonus(weaponProf))),
    magicAttack: Math.floor(Math.max(0, 8 + 2.2 * E.INT + 0.45 * E.WIL + 0.65 * (level.level - 1) + finite(bonuses.magicAttack) + profBonus(magicProf))),
    defense: Math.floor(Math.max(0, 5 + 0.75 * E.VIT + 0.25 * E.STR + 0.4 * (level.level - 1) + finite(bonuses.armorPhysical ?? bonuses.defense))),
    resistance: Math.floor(Math.max(0, 5 + 0.75 * E.WIL + 0.25 * E.INT + 0.4 * (level.level - 1) + finite(bonuses.armorMagic ?? bonuses.resistance))),
    speed: Math.max(1, Math.floor(E.AGI)),
    accuracy: Math.round((1.2 * E.DEX + 0.3 * E.AGI + 4 * Math.log(1 + Math.max(0, weaponProf) / 100) + finite(bonuses.accuracy)) * 100) / 100,
    evasion: Math.round((1.2 * E.AGI + 0.3 * E.DEX + finite(bonuses.evasion)) * 100) / 100
  };
  stats.apCap = actionPointCap(level.level, progression);
  stats.P_ATK = stats.attack; stats.M_ATK = stats.magicAttack;
  stats.P_DEF = stats.defense; stats.M_DEF = stats.resistance;
  stats.ACC = stats.accuracy; stats.EVA = stats.evasion;
  const max = { hp: stats.hp, mp: stats.mp, will: stats.will };
  const resources = {
    hp: clamp(integer(player.resources.hp, max.hp), 0, max.hp),
    mp: clamp(integer(player.resources.mp, max.mp), 0, max.mp),
    will: clamp(integer(player.resources.will, max.will), 0, max.will)
  };
  const skillRows = Array.isArray(player.skills) ? player.skills : Object.entries(asObject(player.skills)).map(([id, row]) => ({ id, ...row }));
  const activeCount = skillRows.filter(skill => !skillIsPassive(skill)).length;
  const passiveCount = skillRows.filter(skillIsPassive).length;
  const activeCapacity = slotCapacity(level.level, progression.skillSlots.active, bonuses.activeSlots ?? bonuses.activeSkillSlots);
  const passiveCapacity = slotCapacity(level.level, progression.skillSlots.passive, bonuses.passiveSlots ?? bonuses.passiveSkillSlots);
  const skillSlots = {
    active: { used: activeCount, capacity: activeCapacity, remaining: Math.max(0, activeCapacity - activeCount) },
    passive: { used: passiveCount, capacity: passiveCapacity, remaining: Math.max(0, passiveCapacity - passiveCount) }
  };
  const xpProgress = level.required ? Math.min(1, level.current / level.required) : 1;
  return { ...player, attributes: attrs, level: level.level, levelProgress: xpProgress, xpCurrent: level.current, xpRequired: level.required, stats, max, resources, bonuses, skillSlots, apCap: stats.apCap, weaponType, weaponProficiency: weaponProf, magicProficiency: magicProf };
}

export function allocateAttribute(playerInput, attribute, amount = 1) {
  const player = clone(playerInput), delta = Math.max(1, integer(amount, 1));
  const aliases = { strength: 'STR', dexterity: 'DEX', agility: 'AGI', constitution: 'VIT', magic: 'INT', will: 'WIL', 力量: 'STR', 灵巧: 'DEX', 敏捷: 'AGI', 体质: 'VIT', 智力: 'INT', 意志: 'WIL' };
  const key = aliases[attribute] || attribute;
  if (!['STR','DEX','AGI','VIT','INT','WIL'].includes(key)) throw new Error('未知属性');
  if (integer(player.freePoints) < delta) throw new Error('自由点数不足');
  const attrs = normalizeAttributes(player.attributes);
  attrs[key] = integer(attrs[key]) + delta;
  const legacy = { STR:'strength', DEX:'dexterity', AGI:'agility', VIT:'constitution', INT:'magic', WIL:'will' }[key];
  attrs[legacy] = attrs[key];
  player.attributes = attrs;
  player.freePoints = integer(player.freePoints) - delta;
  player.allocatedPoints = integer(player.allocatedPoints) + delta;
  return player;
}

function inventoryEntries(inventory) { return Object.entries(asObject(inventory)).map(([id, item]) => [id, item]).filter(([, item]) => item && typeof item === 'object'); }
function addInventoryItem(inventory, item) {
  const next = clone(asObject(inventory)), id = String(item.id || item.key || item.name || item.名称 || `item-${Date.now()}`);
  const existing = next[id];
  if (existing) next[id] = { ...existing, quantity: Math.max(0, integer(existing.quantity, 1)) + Math.max(1, integer(item.quantity, 1)) };
  else next[id] = { ...clone(item), id, quantity: Math.max(1, integer(item.quantity, 1)) };
  return next;
}

export function equipItem(playerInput, itemId, slotId, slots = DEFAULT_EQUIPMENT_SLOTS) {
  const player = clone(playerInput), inventory = asObject(player.inventory), item = inventory[itemId];
  if (!item) throw new Error('背包中找不到该装备');
  const slot = slots.find(x => x.id === slotId);
  if (!slot) throw new Error('未知装备槽位');
  const type = String(item.type || item.slotType || '');
  if (slot.accepts?.length && !slot.accepts.includes(type) && item.slot !== slotId) throw new Error('该装备不适合此槽位');
  const old = player.equipment?.[slotId];
  player.equipment = { ...asObject(player.equipment), [slotId]: { ...item, id: item.id || itemId } };
  player.inventory = { ...inventory };
  const quantity = Math.max(1, integer(item.quantity, 1));
  if (quantity > 1) player.inventory[itemId] = { ...item, quantity: quantity - 1 };
  else delete player.inventory[itemId];
  if (old) player.inventory = addInventoryItem(player.inventory, { ...old, quantity: 1 });
  return player;
}

export function unequipItem(playerInput, slotId) {
  const player = clone(playerInput), old = player.equipment?.[slotId];
  if (!old) return player;
  player.equipment = { ...asObject(player.equipment) }; delete player.equipment[slotId];
  player.inventory = addInventoryItem(player.inventory, { ...old, quantity: 1 });
  return player;
}

export function useConsumable(playerInput, itemId, formulas = DEFAULT_PROGRESSION) {
  const player = clone(playerInput), item = player.inventory?.[itemId];
  if (!item) throw new Error('背包中找不到该物品');
  const restore = asObject(item.consumable?.restore || item.restore);
  if (!Object.keys(restore).length) throw new Error('该物品不是可使用的消耗品');
  if ((player.permanentDeath === true || player.永久死亡 === true || player.player_permanent_death === true) && finite(restore.hp ?? restore.生命) > 0) throw new Error('永久死亡角色不能通过消耗品恢复');
  const derived = deriveCharacter(player, formulas), resources = { ...derived.resources };
  const map = { hp: 'hp', mp: 'mp', will: 'will', 生命: 'hp', 魔力: 'mp', 专注值: 'will' };
  let changed = false;
  for (const [key, amount] of Object.entries(restore)) {
    const target = map[key]; if (!target) continue;
    const next = clamp(resources[target] + Math.max(0, integer(amount)), 0, derived.max[target]);
    changed ||= next !== resources[target]; resources[target] = next;
  }
  if (!changed) throw new Error('当前资源已满，使用后不会产生恢复');
  player.resources = resources;
  if (resources.hp > 0) {
    player.downed = false; player.濒死 = false;
    delete player.downedAt; delete player.濒死状态;
  }
  const quantity = Math.max(1, integer(item.quantity, 1));
  player.inventory = { ...player.inventory };
  if (quantity > 1) player.inventory[itemId] = { ...item, quantity: quantity - 1 };
  else delete player.inventory[itemId];
  return player;
}

export function forgetSkill(playerInput, skillId, formulas = DEFAULT_PROGRESSION) {
  const player = clone(playerInput), skills = player.skills;
  const rows = Array.isArray(skills) ? skills : Object.entries(asObject(skills)).map(([id, skill]) => ({ id, ...skill }));
  const target = rows.find(s => String(s.id || s.key || s.name || s.名称) === String(skillId));
  if (!target) throw new Error('没有找到该技能');
  if (target.permanent || target.source === 'bond' || target.取得方式 === '羁绊传授') throw new Error('该技能不可遗忘');
  const refund = Math.max(0, integer(formulas.forgetRefundPoints, 0));
  const next = rows.filter(s => s !== target);
  player.skills = Array.isArray(skills) ? next : Object.fromEntries(next.map(s => [s.id || s.name || s.名称, s]));
  player.freePoints = integer(player.freePoints) + refund;
  return player;
}

export class CharacterSheetService {
  constructor({ bridge, formulas = DEFAULT_PROGRESSION, slots = DEFAULT_EQUIPMENT_SLOTS, artifactCatalog = null } = {}) {
    if (!bridge) throw new Error('CharacterSheetService 需要 HostBridge');
    this.bridge = bridge; this.formulas = { ...DEFAULT_PROGRESSION, ...clone(formulas || {}) }; this.slots = slots;
    this._tail = Promise.resolve();
    this.artifactCatalog=artifactCatalog;
  }
  async read() { return normalizePlayerVariables(await this.bridge.readVariables()); }
  async derived() { return deriveCharacter(await this.read(), this.formulas); }
  async commit(mutator) {
    const run = async () => {
      if (this.bridge.isGenerating?.()) throw new Error('正文仍在生成，请稍后操作');
      const before = await this.read(), after = await mutator(clone(before));
      const derived = deriveCharacter(after, this.formulas);
      after.resources = derived.resources;
      await this.bridge.patchVariables(playerVariablesPatch(after));
      return deriveCharacter(after, this.formulas);
    };
    const transaction=()=>this.bridge.transactVariables?this.bridge.transactVariables(run):run();
    const task = this._tail.then(transaction, transaction); this._tail = task.catch(() => {}); return task;
  }
  allocate(attribute, amount = 1) { return this.commit(p => allocateAttribute(p, attribute, amount)); }
  equip(itemId, slotId) { return this.commit(p => equipItem(p, itemId, slotId, this.slots)); }
  unequip(slotId) { return this.commit(p => unequipItem(p, slotId)); }
  async use(itemId, confirmed=false) {
    const player=await this.read();
    if(player.inventory[itemId]?.type==='character-artifact')return useCharacterArtifact(this.bridge,this.artifactCatalog||await loadArtifactCatalog(),itemId,confirmed);
    return this.commit(p => useConsumable(p, itemId, this.formulas));
  }
  forget(skillId) { return this.commit(p => forgetSkill(p, skillId, this.formulas)); }
  async reconcileProgression() {
    return this.commit(p => {
      const actual = levelFromExperience(p.experience, this.formulas).level;
      const old = Math.max(1, integer(p.level, 1));
      if (actual > old) p.freePoints += (actual - old) * Math.max(0, integer(this.formulas.pointsPerLevel, 0));
      p.level = actual;
      return p;
    });
  }
  async createProfile({ name, portrait = 'default', direction = 'balanced', attributes = null } = {}) {
    if (this.bridge.isGenerating?.()) throw new Error('正文仍在生成，请稍后建档');
    const seed = normalizeAttributes(asObject(this.formulas.initialAttributes || DEFAULT_PROGRESSION.initialAttributes));
    const directionPreset = asObject(this.formulas.directionPresets?.[direction]);
    const directionAttributes = { ...seed };
    const dimensionAliases = { strength:'STR', dexterity:'DEX', agility:'AGI', constitution:'VIT', magic:'INT', will:'WIL', 力量:'STR', 灵巧:'DEX', 敏捷:'AGI', 体质:'VIT', 智力:'INT', 意志:'WIL' };
    for (const [key, value] of Object.entries(directionPreset)) {
      const code = dimensionAliases[key] || key;
      if (['STR','DEX','AGI','VIT','INT','WIL'].includes(code)) directionAttributes[code] = integer(value);
    }
    const kit = asObject(this.formulas.startingKit || DEFAULT_PROGRESSION.startingKit);
    const existing=this.bridge.readVariables?await this.read():normalizePlayerVariables({});
    const player = {
      name: String(name || '冒险者').trim().slice(0, 32) || '冒险者', created: true, portrait, direction,
      level: 1, experience: 0, freePoints: Math.max(0, integer(this.formulas.initialFreePoints)),
      attributes: normalizeAttributes({ ...directionAttributes, ...asObject(attributes) }), resources: {},
      wallet: Math.max(0, integer(kit.wallet, 500)), currency: String(kit.currency || this.formulas.currency || 'Col'),
      equipment: clone(asObject(kit.equipment)), inventory: clone(asObject(kit.inventory)),
      skills: clone(asArray(kit.skills)), events: [], history: [], relationships: {},
      proficiency: clone(asObject(kit.proficiency)), allocatedPoints: 0, quests: existing.quests.filter(q=>q.evidence||q.rewardEventId),
      characterArtifactUnlocks:existing.characterArtifactUnlocks,characterArtifactClaims:existing.characterArtifactClaims
    };
    for(const [id,item] of Object.entries(existing.inventory))if(item.type==='character-artifact')player.inventory[id]=item;
    const derived = deriveCharacter(player, this.formulas); player.resources = { hp: derived.max.hp, mp: derived.max.mp, will: derived.max.will };
    await this.bridge.patchVariables({ ...playerVariablesPatch(player), event_records: {}, adventure_records: {} });
    return deriveCharacter(player, this.formulas);
  }
}

export class CharacterSheet {
  constructor({ root, bridge, formulas = DEFAULT_PROGRESSION, dictionaries = {}, statusCore = null, portraitOptions = {} } = {}) {
    if (!root) throw new Error('CharacterSheet 需要 root 元素');
    this.root = root; this.bridge = bridge; this.formulas = formulas; this.dictionaries = dictionaries;
    this.statusCore = statusCore; this.service = new CharacterSheetService({ bridge, formulas, slots: dictionaries.equipmentSlots || DEFAULT_EQUIPMENT_SLOTS });
    this.portraitOptions = portraitOptions; this.activeTab = 'overview'; this.expanded = false; this.busy = false; this.note = '';
    this.onClick = e => void this.handleClick(e); this.onChange = e => void this.handleChange(e); this.onSubmit = e => void this.handleSubmit(e);
  }
  async mount() {
    this.root.classList.add('rpg-character-sheet');
    try { this.artifactCatalog=await loadArtifactCatalog(); } catch {}
    this.root.addEventListener('click', this.onClick); this.root.addEventListener('change', this.onChange); this.root.addEventListener('submit', this.onSubmit);
    await this.refresh(); return this;
  }
  async refresh() { this.player = await this.service.read(); if(!this.player.created)this.expanded=true; this.derived = deriveCharacter(this.player, this.formulas); this.render(); return this.derived; }
  setNote(text) { this.note = String(text || ''); const node = this.root.querySelector('[data-sheet-note]'); if (node) node.textContent = this.note; }
  async run(operation) { if (this.busy) return; this.busy = true; this.setNote('正在保存…'); try { await operation(); await this.refresh(); this.setNote('已保存'); } catch (error) { this.setNote(error.message || '操作失败'); } finally { this.busy = false; } }
  render() {
    const p = this.player, d = this.derived, vars = this.dictionaries, slots = vars.equipmentSlots || DEFAULT_EQUIPMENT_SLOTS;
    const tabs = [['overview','总览'],['equipment','装备'],['inventory','背包'],['skills','技能'],['records','记录'],['archive','存档']];
    this.root.innerHTML = `
      <button type="button" class="rpg-sheet-toggle" data-action="toggle" aria-expanded="${this.expanded}">角色档案 <span>${esc(p.name)}</span><i>${this.expanded?'收起':'展开'}</i></button>
      <section class="rpg-sheet-shell" ${this.expanded?'':'hidden'}>
        ${!p.created ? this.renderStartMenu() : `
        <header class="rpg-sheet-head"><div class="rpg-sheet-identity"><div class="rpg-sheet-avatar" data-portrait="${esc(p.portrait)}"></div><div><small>角色档案</small><h2>${esc(p.name)}</h2><span>Lv ${d.level} · ${esc(p.direction)} · 钱包 ${p.wallet} Col</span></div></div><div class="rpg-sheet-xp"><div><b>经验</b><span>${d.xpCurrent} / ${d.xpRequired || 'MAX'}</span></div><i><em style="width:${Math.round(d.levelProgress*100)}%"></em></i></div></header>
        <nav class="rpg-sheet-tabs">${tabs.map(([id,label])=>`<button type="button" data-tab="${id}" class="${this.activeTab===id?'is-active':''}">${label}</button>`).join('')}</nav>
        <div class="rpg-sheet-content">${this.renderTab(this.activeTab, p, d, slots)}</div>`}
        <footer class="rpg-sheet-foot"><small data-sheet-note role="status">${esc(this.note)}</small><button type="button" data-action="close">关闭</button></footer>
      </section>`;
    this.paintPortrait();
  }
  renderStartMenu() {
    const portraits = this.dictionaries.portraitChoices || [{ id:'default', label:'默认旅者' }];
    const directions = this.dictionaries.directions || [{ id:'balanced', label:'均衡' },{id:'frontline',label:'近战'},{id:'arcane',label:'术法'},{id:'support',label:'支援'}];
    const attrs = normalizeAttributes(this.formulas.initialAttributes || DEFAULT_PROGRESSION.initialAttributes);
    return `<rpg-start-menu class="rpg-start-menu" data-protocol-tag="rpg_start_menu"><header><small>AINCRAD · ADVENTURER REGISTRY</small><h2>建立角色档案</h2><p>Lv.1 初始六维均为 10；初始自由属性点为 0。升级后每级获得 5 点。</p></header>
      <div class="rpg-start-attributes">${AINCRAD_ATTRIBUTES.map(({id,label})=>`<span><small>${id}</small><b>${attrs[id]}</b><em>${label}</em></span>`).join('')}</div>
      <form data-start-form><label>角色名称<input name="name" maxlength="32" required placeholder="输入你的游戏昵称"></label>
      <label>初始立绘<select name="portrait">${portraits.map(x=>`<option value="${esc(x.id)}">${esc(x.label||x.id)}</option>`).join('')}</select></label>
      <button class="rpg-primary" type="submit">确认建档并开始</button></form></rpg-start-menu>`;
  }
  renderTab(tab, p, d, slots) {
    if (tab === 'overview') {
      const attrs = AINCRAD_ATTRIBUTES;
      const stats = [['hp','HP 上限'],['mp','MP 上限'],['apCap','每回合 AP 上限'],['attack','P_ATK'],['magicAttack','M_ATK'],['defense','P_DEF'],['resistance','M_DEF'],['accuracy','ACC'],['evasion','EVA'],['speed','行动速度']];
      const trauma = asArray(p.mentalTrauma);
      return `<div class="rpg-sheet-overview"><section class="rpg-sheet-panel"><h3>六维属性 <small>自由点数 ${p.freePoints}</small></h3><div class="rpg-attribute-grid rpg-six-attribute-grid">${attrs.map(({id,label})=>`<div><small>${id}</small><span>${label}</span><b>${p.attributes[id]}</b><button type="button" data-action="allocate" data-attribute="${id}" ${p.freePoints<1?'disabled':''}>＋</button></div>`).join('')}</div></section>
        <section class="rpg-sheet-panel"><h3>战斗衍生数值</h3><div class="rpg-derived-grid">${stats.map(([key,label])=>`<div><small>${label}</small><b>${d.stats[key]}</b></div>`).join('')}</div></section>
        <section class="rpg-sheet-panel rpg-resource-panel"><h3>当前资源</h3>${[['hp','HP'],['mp','MP']].map(([key,label])=>`<div class="rpg-resource-row"><span>${label}</span><b>${d.resources[key]} / ${d.max[key]}</b><i><em style="width:${d.max[key]?d.resources[key]/d.max[key]*100:0}%"></em></i></div>`).join('')}<p class="rpg-currency">钱包 <b>${p.wallet} Col</b></p></section></div>
        ${trauma.length?`<section class="rpg-sheet-panel"><h3>跨战精神创伤 · ${trauma.length}</h3>${trauma.map(t=>`<p><b>${esc(t.状态名称||t.type||'精神创伤')}</b> · 严重度 ${integer(t.严重度??t.severity)}<small>${esc(t.缓解条件||t.reliefCondition||'待安全休整处理')}</small></p>`).join('')}</section>`:''}`;
    }
    if (tab === 'equipment') return `<section class="rpg-sheet-panel"><h3>装备栏</h3><div class="rpg-equipment-grid">${slots.map(slot=>{const item=p.equipment[slot.id];const options=Object.entries(p.inventory).filter(([,x])=>slot.accepts?.includes(x.type||x.slotType)||x.slot===slot.id);return `<article class="rpg-equipment-slot"><small>${esc(slot.label)}</small><b>${esc(item?.name||item?.名称||'空槽')}</b>${item?`<p>${esc(item.description||'')}</p><button type="button" data-action="unequip" data-slot="${esc(slot.id)}">卸下</button>`:`<select data-equip-item data-slot="${esc(slot.id)}"><option value="">选择背包装备</option>${options.map(([id,x])=>`<option value="${esc(id)}">${esc(x.name||x.名称||id)}</option>`).join('')}</select>`}</article>`;}).join('')}</div></section>`;
    if (tab === 'inventory') return `<section class="rpg-sheet-panel"><h3>背包 <small>${Object.keys(p.inventory).length} 类物品</small></h3><div class="rpg-item-list">${Object.entries(p.inventory).map(([id,item])=>`<article><div><b>${esc(item.name||item.名称||id)}</b><small>${esc(item.description||item.说明||item.type||'物品')} · ×${Math.max(1,integer(item.quantity,1))}</small></div><div>${item.type==='consumable'||item.type==='character-artifact'||item.consumable?`<button type="button" data-action="use" data-item="${esc(id)}">使用</button>`:item.type==='weapon'||item.type==='armor'||item.type==='accessory'?`<select data-equip-slot data-item-id="${esc(id)}"><option value="">穿戴到…</option>${slots.filter(s=>s.accepts?.includes(item.type)||item.slot===s.id).map(s=>`<option value="${esc(s.id)}">${esc(s.label)}</option>`).join('')}</select>`:''}</div></article>`).join('')||'<p class="rpg-empty">背包目前是空的。</p>'}</div><h3>角色专属 · 永久解锁</h3>${Object.entries(p.characterArtifactUnlocks||{}).flatMap(([character,effects])=>Object.entries(effects).filter(([,v])=>v===true).map(([id])=>`<p>${esc(this.artifactCatalog?.artifacts && Object.values(this.artifactCatalog.artifacts).find(a=>a.effectId===id)?.effectName || id)} · 已永久解锁</p>`)).join('')||'<p>尚未解锁</p>'}</section>`;
    if (tab === 'skills') {
      const rows=Array.isArray(p.skills)?p.skills:Object.entries(asObject(p.skills)).map(([id,x])=>({id,...x}));
      const active=rows.filter(x=>!skillIsPassive(x)), passive=rows.filter(skillIsPassive);
      const proficiency=Object.entries(p.proficiency||{});
      return `<div class="rpg-skill-dashboard"><section class="rpg-sheet-panel"><h3>技能槽</h3><div class="rpg-slot-grid"><div><small>主动槽</small><b>${d.skillSlots.active.used} / ${d.skillSlots.active.capacity}</b><i><em style="width:${d.skillSlots.active.capacity?d.skillSlots.active.used/d.skillSlots.active.capacity*100:0}%"></em></i></div><div><small>被动槽</small><b>${d.skillSlots.passive.used} / ${d.skillSlots.passive.capacity}</b><i><em style="width:${d.skillSlots.passive.capacity?d.skillSlots.passive.used/d.skillSlots.passive.capacity*100:0}%"></em></i></div></div></section>
      <section class="rpg-sheet-panel"><h3>武器熟练度</h3><div class="rpg-proficiency-list">${proficiency.map(([key,value])=>`<div><span>${esc(key)}</span><b>${finite(value).toFixed(1)}</b></div>`).join('')||'<p class="rpg-empty">尚无熟练度记录。</p>'}</div></section></div>
      <section class="rpg-sheet-panel"><h3>主动技能 · ${active.length}</h3><div class="rpg-skill-list">${active.map(s=>`<article><div><b>${esc(s.name||s.名称||s.id)}</b><small>射程 ${esc(s.range?.max??s.射程??'—')} · 消耗 ${esc(s.cost?.ap??s.行动消耗??'—')} AP / ${esc(s.cost?.mp??s.资源消耗?.魔力??0)} MP</small><p>${esc(s.summary||s.description||s.动作描述||'')}</p></div><button type="button" data-action="forget" data-skill="${esc(s.id||s.name||s.名称)}" ${s.permanent||s.source==='bond'?'disabled':''}>遗忘</button></article>`).join('')||'<p class="rpg-empty">尚未装备主动技能。</p>'}</div></section>
      <section class="rpg-sheet-panel"><h3>被动技能 · ${passive.length}</h3><div class="rpg-skill-list">${passive.map(s=>`<article><div><b>${esc(s.name||s.名称||s.id)}</b><small>被动技能</small><p>${esc(s.summary||s.description||s.动作描述||'')}</p></div></article>`).join('')||'<p class="rpg-empty">尚未装备被动技能。</p>'}</div></section>`;
    }
    if (tab === 'records') return `<div class="rpg-record-grid"><section class="rpg-sheet-panel"><h3>当前事件</h3>${asArray(p.events).map(x=>`<p><b>${esc(x.name||x.名称||'事件')}</b> · ${esc(x.status||x.状态||'进行中')}<small>${esc(x.note||x.进展||'')}</small></p>`).join('')||'<p class="rpg-empty">暂无事件。</p>'}</section><section class="rpg-sheet-panel"><h3>冒险履历</h3>${asArray(p.history).map(x=>`<p><b>${esc(x.title||x.name||x.名称||'记录')}</b><small>${esc(x.summary||x.note||x.结局||'')}</small></p>`).join('')||'<p class="rpg-empty">暂无履历。</p>'}</section><section class="rpg-sheet-panel"><h3>羁绊状态</h3>${Object.entries(p.relationships).map(([name,x])=>`<p><b>${esc(name)}</b> · ${esc(x.status||x.line||x.线||'关系记录')}<small>${esc(x.note||x.备注||'')}</small></p>`).join('')||'<p class="rpg-empty">暂无关系记录。</p>'}</section></div>`;
    if (tab === 'archive') return `<section class="rpg-sheet-panel"><h3>分支存档</h3><p>导出当前角色与故事分支的聊天、变量、变更日志及本地账本；导入会覆盖当前分支。</p><div class="rpg-archive-actions"><button type="button" data-action="export">导出完整分支</button><button type="button" data-action="import">导入分支存档</button><input type="file" accept="application/json,.json" data-archive-file hidden></div></section>`;
    return '';
  }
  paintPortrait() {
    const node = this.root.querySelector('[data-portrait]'); if (!node) return;
    const choice = (this.dictionaries.portraitChoices || []).find(x=>x.id===this.player.portrait);
    if (choice?.src) {
      const svg=createPortraitElement({src:choice.src,sourceWidth:choice.width||1,sourceHeight:choice.height||1,region:choice.avatar||[.2,.05,.6,.38],className:'rpg-sheet-portrait',label:choice.label||choice.id,fit:'meet'});
      node.append(svg);
    } else node.textContent = '✦';
  }
  async handleClick(event) {
    const tab=event.target.closest?.('[data-tab]'); if(tab){this.activeTab=tab.dataset.tab;this.render();return;}
    const button=event.target.closest?.('[data-action]'); if(!button)return;
    const action=button.dataset.action;
    if(action==='toggle'){this.expanded=!this.expanded;this.render();return;}
    if(action==='close'){this.expanded=false;this.render();return;}
    if(action==='allocate')return this.run(()=>this.service.allocate(button.dataset.attribute,1));
    if(action==='unequip')return this.run(()=>this.service.unequip(button.dataset.slot));
    if(action==='use'){
      const artifact=this.player.inventory[button.dataset.item]?.type==='character-artifact';
      if(artifact&&this._artifactUsePending!==button.dataset.item){
        this._artifactUsePending=button.dataset.item;
        button.textContent='再次确认永久解锁';
        this.setNote('该操作不可逆：道具将消耗并永久解锁角色效果。再次点击确认。');return;
      }
      this._artifactUsePending=null;
      return this.run(()=>this.service.use(button.dataset.item,artifact));
    }
    if(action==='forget')return this.run(()=>this.service.forget(button.dataset.skill));
    if(action==='export')return this.exportArchive();
    if(action==='import'){this.root.querySelector('[data-archive-file]')?.click();return;}
  }
  async handleChange(event) {
    const byItem=event.target.closest?.('[data-equip-item]');
    if(byItem?.value) return this.run(()=>this.service.equip(byItem.value,byItem.dataset.slot));
    const bySlot=event.target.closest?.('[data-equip-slot]');
    if(bySlot?.value) return this.run(()=>this.service.equip(bySlot.dataset.itemId,bySlot.value));
    const file=event.target.closest?.('[data-archive-file]');
    if(file?.files?.[0]) return this.importArchive(file.files[0]);
  }
  async handleSubmit(event) {
    const form=event.target.closest?.('[data-start-form]'); if(!form)return;event.preventDefault();if(this.busy)return;
    const data=new FormData(form);this.busy=true;this.setNote('正在建立角色档案…');
    try {
      await this.service.createProfile({name:data.get('name'),portrait:data.get('portrait'),direction:data.get('direction')});
      await this.refresh();
      try { await this.bridge.insertIntoComposer(`[角色建档]${JSON.stringify({name:String(data.get('name')||'冒险者'),direction:String(data.get('direction')||'balanced')})}[/角色建档] 请从角色初次抵达当前场景开始叙述。`);this.setNote('建档完成，开场指令已写入输入框'); }
      catch(error) { this.setNote(`建档已保存，但无法写入聊天框：${error.message}`); }
    } catch(error) { this.setNote(error.message||'建档失败'); }
    finally { this.busy=false; }
  }
  async exportArchive() {
    try { const archive=await this.bridge.exportBranchArchive();const blob=new Blob([JSON.stringify(archive,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`aincrad-rpg-${archive?.scope?.branchId||'branch'}-${Date.now()}.json`;a.click();URL.revokeObjectURL(url);this.setNote('分支存档已导出'); }
    catch(error){this.setNote(error.message||'导出失败');}
  }
  async importArchive(file) { try { const archive=JSON.parse(await file.text());await this.bridge.importBranchArchive(archive);this.setNote('分支存档已导入');await this.refresh(); } catch(error){this.setNote(error.message||'导入失败');} }
  destroy() { this.root.removeEventListener('click',this.onClick);this.root.removeEventListener('change',this.onChange);this.root.removeEventListener('submit',this.onSubmit);this.root.innerHTML=''; }
}

export async function loadProgressionConfig(url = new URL('../data-schemas/progression.json', import.meta.url)) {
  try { const response=await fetch(url); if(!response.ok)throw new Error(String(response.status)); return await response.json(); }
  catch { return clone(DEFAULT_PROGRESSION); }
}

export default CharacterSheet;

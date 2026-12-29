import { normalizeAincradWire } from './aincrad-wire.js';
import { BATTLEFIELD_SIZE } from './battlefield-size.js';
import { repairSkillList } from './repair.js';

const clone = x => structuredClone(x);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const DIMENSIONS = [
  ['STR', '力量'], ['DEX', '灵巧'], ['AGI', '敏捷'],
  ['VIT', '体质'], ['INT', '智力'], ['WIL', '意志']
];
export const effective = value => {
  const x = Math.max(0, Number(value) || 0);
  return x <= 20 ? x : 20 + 24 * Math.log(1 + (x - 20) / 24);
};
const actionPointCapForLevel = level => Math.min(6, 2 + Math.floor((Math.max(1, Number(level) || 1) - 1) / 10));
const asTagList = value => Array.isArray(value) ? value : value && typeof value === 'object' ? Object.keys(value) : value == null ? [] : [value];
const pick = (obj, ...keys) => {
  for (const key of keys) if (obj?.[key] != null && Number.isFinite(Number(obj[key]))) return Number(obj[key]);
  return undefined;
};
const asRecordMap = value => value?.characters || value?.enemies || value?.bosses || value || {};
const findByAlias = (map, key) => {
  if (!key) return null;
  if (map[key]) return map[key];
  const normalized = String(key).trim().toLocaleLowerCase();
  for (const [id, record] of Object.entries(map)) {
    if (id.toLocaleLowerCase() === normalized || record?.id?.toLocaleLowerCase() === normalized ||
        (record?.aliases || []).some(alias => String(alias).trim().toLocaleLowerCase() === normalized) ||
        record?.name?.toLocaleLowerCase() === normalized || record?.名称?.toLocaleLowerCase() === normalized) return record;
  }
  return null;
};

const integer = (value, label, min = 1) => {
  if (!Number.isSafeInteger(value) || value < min) throw new Error(label + ' 必须是至少 ' + min + ' 的整数');
  return value;
};

export function weightedSpecies(pool) {
  const total = pool.reduce((sum, entry) => sum + entry.weight, 0);
  if (!pool.length || !Number.isFinite(total) || total <= 0) throw new Error('缺少有效的生态权重');
  let ticket = Math.random() * total;
  for (const entry of pool) {
    ticket -= entry.weight;
    if (ticket < 0) return entry;
  }
  return pool[pool.length - 1];
}


export class UnitBuilder {
  constructor({ characters = {}, enemies = {}, bosses = {}, skills = {}, statuses = {}, formulas = {}, maps = {}, character_artifact_unlocks = null } = {}) {
    this.characters = asRecordMap(normalizeAincradWire(characters));
    this.enemies = asRecordMap(normalizeAincradWire(enemies));
    this.bosses = asRecordMap(normalizeAincradWire(bosses));
    this.skills = normalizeAincradWire(skills?.skills || skills || {});
    this.statuses = normalizeAincradWire(statuses?.statuses || statuses || {});
    this.formulas = normalizeAincradWire(formulas || {});
    this.maps = maps;
    this.characterArtifactUnlocks=character_artifact_unlocks;
  }

  resolve(spec) {
    spec = normalizeAincradWire(spec);
    const raw = typeof spec === 'string' ? { 出场称呼: spec, name: spec } : (spec || {});
    const id = raw.档案ID || raw.id || raw.敌人ID || raw.首领ID || raw.characterId || raw.enemyId || raw.bossId;
    const name = raw.出场称呼 || raw.name || raw.名称 || raw.显示名称;
    const type = raw.档案类型 || raw.recordType || (String(id || '').startsWith('f') && String(id).includes('-boss-') ? 'boss' :
      String(id || '').startsWith('f') ? 'enemy' : String(id || '').startsWith('char-') ? 'character' : '');
    const maps = type === 'boss' ? [this.bosses] : type === 'character' ? [this.characters] :
      type === 'enemy' ? [this.enemies] : [this.characters, this.enemies, this.bosses];
    let source = null;
    for (const map of maps) {
      source = findByAlias(map, id) || findByAlias(map, raw.物种称呼 || name);
      if (source) break;
    }
    const archiveName = source && (name === source.id || raw.物种称呼 === source.id);
    const label = archiveName && (!raw.显示名称 || raw.显示名称 === name)
      ? source.name + (name !== source.id ? '-' + name.slice(source.id.length) : '')
      : raw.显示名称 || raw.出场称呼;
    const mentalTendencies = [...new Set([
      ...asTagList(source?.mentalTendencies),
      ...asTagList(raw.mentalTendencies),
      ...asTagList(raw.经历标签),
      ...asTagList(raw.性格标签),
      ...asTagList(raw.experienceTags),
      ...asTagList(raw.personalityTags)
    ].map(x => String(x).trim()).filter(Boolean))];
    const mentalTendencyWeights = { ...(source?.mentalTendencyWeights || {}), ...(raw.mentalTendencyWeights || {}) };
    for (const value of [raw.经历标签, raw.性格标签, raw.mentalTendencies]) if (value && typeof value === 'object' && !Array.isArray(value)) {
      for (const [tag, weight] of Object.entries(value)) if (Number.isFinite(Number(weight))) mentalTendencyWeights[tag] = Number(weight);
    }
    // 可执行战斗档案统一由 combatProfile 提供；叙事角色只有显式 combatEnabled:true 时才展开，避免把设计稿误当作已解锁技能。
    const combatProfile = source?.combatEnabled === true && source?.combatProfile && typeof source.combatProfile === 'object'
      ? source.combatProfile : {};
    return { ...(source || {}), ...combatProfile, ...raw, ...(mentalTendencies.length ? { mentalTendencies } : {}), ...(Object.keys(mentalTendencyWeights).length ? { mentalTendencyWeights } : {}), ...(label ? { 显示名称: label } : {}), ...(source ? { 档案ID: source.id || source.档案ID, 立绘ID: raw.立绘ID || source.立绘ID || source.portraitId } : {}) };
  }

  normalizeAttributes(facts = {}) {
    const source = facts.六维 || facts.attributes || facts.四维 || facts.属性 || {};
    const attrs = {}; let complete = true;
    for (const [code, label] of DIMENSIONS) {
      const legacy = code === 'INT' ? ['魔力', 'magic'] : code === 'WIL' ? ['精神', '意志', 'will'] : [];
      const value = pick(source, code, code.toLowerCase(), label, ...legacy);
      if (!Number.isSafeInteger(value) || value < 0) complete = false;
      attrs[code] = Math.max(0, Math.floor(value ?? 10));
    }
    const profile = this.characters?.[facts.档案ID || facts.id]?.combatProfile?.growthV07 ?? this.characters?.[facts.档案ID || facts.id]?.growthV07;
    if (!profile) return attrs;
    const [base, weights, main, secondary] = profile;
    const level = Math.max(1, Math.floor(Number(facts.等级 ?? facts.level) || 1));
    if (!Number.isSafeInteger(level) || level > 100000) throw Error('等级越界');
    const prior = complete ? facts.growthLevel ?? level : 1;
    const keys = DIMENSIONS.map(([key]) => key);
    const order = [...new Set([main, secondary, ...keys])].map(k => keys.indexOf(k)).filter(i=>weights[i]>0);
    if (!order.length || weights.some(w=>!Number.isFinite(w)||w<0)) throw Error("无效成长权重");
    const total = weights.reduce((a,b)=>a+b);
    const used = weights.map(()=>0);
    if (!complete) keys.forEach((k,i)=>attrs[k]=base[i]);
    for (let n=1;n<=5*(level-1);n++) {
      const deficit = i => n*weights[i]-total*used[i];
      const best = order.reduce((a,b)=>deficit(b)>deficit(a)?b:a);
      used[best]++;
      if (n>5*(prior-1)) attrs[keys[best]]++;
    }
    return attrs;
  }

  deriveStats(facts = {}) {
    if (facts.常态数值 && !(facts.growthV07 && facts.growthLevel && facts.growthLevel < (facts.等级??facts.level))) return clone(facts.常态数值);
    const a = this.normalizeAttributes(facts);
    const E = Object.fromEntries(Object.entries(a).map(([k, v]) => [k, effective(v)]));
    const level = Math.max(1, Number(facts.等级 || facts.level) || 1);
    const equipment = facts.装备 || facts.equipment || {};
    const equipmentBonuses = Object.values(equipment).reduce((sum, item) => {
      for (const [key, value] of Object.entries(item?.bonuses || item?.属性加成 || {})) sum[key] = (sum[key] || 0) + (Number(value) || 0);
      return sum;
    }, {});
    const gear = facts.装备加成 || facts.gearBonuses || facts.derivedBonuses || equipmentBonuses;
    const proficiency = facts.武器熟练度 || facts.proficiency || {};
    const weaponType = facts.武器类型 || facts.weaponType || equipment?.weapon?.weaponType || equipment?.weapon?.武器类型 || '剑';
    const weaponProf = pick(proficiency, weaponType, `weapon:${weaponType}`, 'weapon', '近战') ?? 0;
    const magicProf = pick(proficiency, 'magic', '魔法', '法术', ...(weaponType === '法杖' || weaponType?.endsWith?.('法杖') ? [weaponType, `weapon:${weaponType}`] : [])) ?? 0;
    const weaponAttack = pick(gear, 'weaponAttack', 'weapon_attack', '武器攻击') ?? 0;
    const magicAttack = pick(gear, 'magicAttack', 'magic_attack', '法器攻击') ?? 0;
    const armorPhysical = pick(gear, 'armorPhysical', 'physicalDefense', '物理防御') ?? 0;
    const armorMagic = pick(gear, 'armorMagic', 'magicDefense', '魔法防御') ?? 0;
    const hpBonus = pick(gear, 'hp', '生命', 'HP') ?? 0;
    const mpBonus = pick(gear, 'mp', '魔力', 'MP') ?? 0;
    const accuracyBonus = pick(gear, 'accuracy', '命中') ?? 0;
    const evasionBonus = pick(gear, 'evasion', '闪避') ?? 0;
    const hp = Math.floor(Math.max(1, 90 + 7 * E.VIT + 6 * (level - 1) + hpBonus));
    const mp = Math.floor(Math.max(0, 20 + 3 * E.INT + 1.5 * E.WIL + 2.5 * (level - 1) + mpBonus));
    const patk = Math.floor(Math.max(0, 8 + 2.2 * E.STR + 0.45 * E.DEX + 0.65 * (level - 1) + weaponAttack + Math.floor(4 * Math.log(1 + weaponProf / 100))));
    const matk = Math.floor(Math.max(0, 8 + 2.2 * E.INT + 0.45 * E.WIL + 0.65 * (level - 1) + magicAttack + Math.floor(4 * Math.log(1 + magicProf / 100))));
    const pdef = Math.floor(Math.max(0, 5 + 0.75 * E.VIT + 0.25 * E.STR + 0.4 * (level - 1) + armorPhysical));
    const mdef = Math.floor(Math.max(0, 5 + 0.75 * E.WIL + 0.25 * E.INT + 0.4 * (level - 1) + armorMagic));
    const acc = 1.2 * E.DEX + 0.3 * E.AGI + 4 * Math.log(1 + weaponProf / 100) + accuracyBonus;
    const critRateBonus=pick(gear,'critRate','暴击率')??0,critDamageBonus=pick(gear,'critDamage','暴击伤害')??0
    const CRIT_RATE=Math.max(0,Math.min(1,.05+Math.round(acc*100)*.000035+critRateBonus))
    const CRIT_DMG=Math.min(2.2,1.35+Math.round(acc*100)*.000035)+critDamageBonus
    const eva = 1.2 * E.AGI + 0.3 * E.DEX + evasionBonus;
    return {
      最大生命: hp, 最大魔力: mp, 最大专注值: 100,
      攻击: patk, 防御: pdef, 魔攻: matk, 抗性: mdef,
      速度: Math.max(1, Math.floor(E.AGI)),
      暴击率:CRIT_RATE,暴击伤害:CRIT_DMG,CRIT_RATE,CRIT_DMG,critRateBonus,critDamageBonus,
      命中: Math.round(acc * 100) / 100, 闪避: Math.round(eva * 100) / 100,
      P_ATK: patk, M_ATK: matk, P_DEF: pdef, M_DEF: mdef,
      ACC: Math.round(acc * 100) / 100, EVA: Math.round(eva * 100) / 100
    };
  }

  build(spec, side = (typeof spec === 'object' ? spec?.阵营 : null) || '敌方') {
    const facts = this.resolve(spec);
    const stats = this.deriveStats(facts);
    let skillIds = facts.equippedSkillIds ?? facts.技能ID ?? facts.skillIds ?? [];
    const bandBasic={'char-kikuri':'basic-kikuri-curved-blade','char-hitori':'basic-hitori-electric-guitar','char-nijika':'basic-nijika-starlight-drumsticks'}[facts.档案ID] ?? facts.basicAttackId
    const free=id=>this.skills[id]?.slotCost===0&&this.skills[id]?.ownerId===facts.档案ID||this.skills[id]?.标签?.includes('03专属技')||id===bandBasic||/^(char-(ryo|ikuyo|seika|pa-san|eriri|izumi|michiru)|skill-(utaha|megumi))-/.test(id)&&this.skills[id]?.slotCost===0||id?.startsWith('passive-')||['char-kikuri-small-sip','char-kikuri-full-drink','char-hitori-hide-corner','char-nijika-place-pillar'].includes(id)
    if(bandBasic&&!facts.equippedSkillIds){const lv=facts.等级??facts.level??1;let slots=3+Math.floor((lv-1)/8);skillIds=skillIds.filter(id=>(this.skills[id]?.minLevel??1)<=lv&&(free(id)||slots-->0))} 
    const learned=facts.learnedSkillIds??(facts.档案ID==='char-oshi-mem'?['char-oshi-mem-full-cheer','char-oshi-mem-prank']:facts.技能ID??facts.skillIds??[])
    if(facts.growthV07&&new Set(skillIds).size!==skillIds.length)throw Error('技能重复装配')
    if(skillIds.some(id=>!learned.includes(id)||this.skills[id]?.minLevel>(facts.等级||facts.level||1)||(!this.skills[id]&&side==='己方'&&facts.equippedSkillIds)))throw Error('未学习或不满足等级')
    
    if(skillIds.some(id=>this.skills[id]?.ownerId && this.skills[id].ownerId!==facts.档案ID))throw Error('角色不匹配')
    if(bandBasic){
      const innate=(this.characters?.[facts.档案ID]?.combatProfile?.技能ID||[]).filter(id=>{
        const sk=this.skills[id]
        return sk&&id!==bandBasic&&free(id)&&!id.startsWith('ult-')&&sk.用途!=='必杀'&&
          (sk.minLevel??1)<=(facts.等级??facts.level??1)&&(sk.用途==='被动'||sk.标签?.includes('03专属技')||learned.includes(id)||sk.slotCost===0&&sk.ownerId===facts.档案ID)
      })
      skillIds=[...new Set([...innate,...skillIds])]
    }
    const rawSkills = [...skillIds.map(id => this.skills[id]).filter(Boolean), ...(facts.技能 || []).filter(s=>s.equipped!==false)];
    const eqWeapon=facts.equipment?.weapon??facts.装备?.weapon
    const weapon=facts.equippedWeapon??facts.武器??facts.weapon??({'char-akane':'魔导书','char-oshi-ai':'金色星芒心形权杖','char-oshi-ruby':'金纹星芒单手细剑','char-oshi-aqua':'单手直剑','char-oshi-kana':'单手长剑'})[facts.档案ID]??(eqWeapon&&eqWeapon.id!=='unarmed'?eqWeapon:undefined)
    const kind=typeof weapon==='string'?weapon:weapon?.武器类型??weapon?.weaponType??weapon?.name
    const customWeapon = spec?.equippedWeapon !== undefined || spec?.武器 !== undefined || spec?.weapon !== undefined;
    const oshiOverride = customWeapon && /^char-(oshi-|akane-)/.test(bandBasic || '');
    const basic=weapon?.basicAttackId ?? (oshiOverride ? undefined : bandBasic) ?? (kind==='绯金契约镯'?'char-oshi-miyako-basic-bangle':kind==='紫晶银弧曲刀'?'char-oshi-frill-basic-blade':kind?.endsWith?.('短法杖')?'char-oshi-mem-basic-wand':kind?.endsWith?.('魔导书')?'char-akane-basic-grimoire':kind?.endsWith?.('权杖')?'char-oshi-ai-basic-scepter':(kind==='法杖'||kind?.endsWith?.('法杖'))?'basic-staff-strike':(kind==='弓'||kind?.endsWith?.('弓'))?'basic-bow-shot':kind?.endsWith?.('剑')?'basic-strike':undefined)
    const actual=weapon?rawSkills.filter(s=>s.名称!=='普通武器攻击'):rawSkills
    if(weapon){
      const strike=this.skills[basic]??rawSkills.find(s=>s.id===basic&&basic)
      if(strike?.名称==='普通武器攻击')actual.push(strike)
      else if(basic==='basic-strike')actual.push(this.defaultAttack())
      else throw Error('武器缺少已确认普攻配置')
    }
    const fixed=repairSkillList(actual.length?actual:[this.defaultAttack()]).skills;
    const current = facts.当前资源 || {};
    const resource = (key, fallback) => {
      const v = Number(current[key] ?? fallback);
      return Number.isFinite(v) ? clamp(v, 0, fallback) : fallback;
    };
    const six = this.normalizeAttributes(facts);
    const level = Math.max(1, Number(facts.等级 || facts.level) || 1);
    const explicitApCap = Number(facts.行动点上限 ?? facts.actionPointCap);
    const apCap = Number.isSafeInteger(explicitApCap) && explicitApCap >= 1
      ? explicitApCap : actionPointCapForLevel(level);
    const traumaKey = facts.档案ID || facts.id || facts.出场称呼 || facts.name;
    const persistedTrauma = facts.精神创伤 || facts.mentalTrauma || facts.player_mental_trauma || facts.mental_trauma_records?.[traumaKey] || [];
    const fourCompat = {
      力量: six.STR, 灵巧: six.DEX, 敏捷: six.AGI,
      体质: six.VIT, 智力: six.INT, 意志: six.WIL
    };
    const control = facts.操控 === true ? '是' : facts.操控 === false ? '否' :
      (['是', '否'].includes(facts.操控) ? facts.操控 : side === '己方' && facts.出场称呼 === '玩家' ? '是' : '否');
    const command = ({ 进攻: '攻击', 防守: '防御', 守势: '防御' })[facts.指令] ||
      (['攻击', '防御', '均衡'].includes(facts.指令) ? facts.指令 : '均衡');
    const move = Math.max(0, Number(facts.移动额度上限 ?? facts.移动 ?? facts.move ?? 4) || 0);
    const permanentlyDead = facts.永久死亡 === true || facts.permanentDeath === true;
    const downed = !permanentlyDead && (facts.濒死 === true || facts.downed === true || Number(current.生命 ?? stats.最大生命) <= 0);
    const status = clone(facts.初始状态 || []);
    const activeUsed = fixed.filter(skill => !free(skill.id)&&skill.用途 !== '被动'&&!['普通武器攻击','防御架势','处决'].includes(skill.名称)&&!['char-akane-enact','char-akane-analyze','kana-stage-switch'].includes(skill.id)).length;
    const activeCapacity = Math.min(9, 3 + Math.floor((Math.max(1, Number(facts.等级 || facts.level) || 1) - 1) / 8));
    if(side==='己方'&&activeUsed>activeCapacity)throw Error('普通主动技能超槽')
    const skillSlots={...(facts.growthV07?{innate:{used:1,capacity:1,remaining:0}}:{}),active:{used:activeUsed,capacity:activeCapacity,remaining:Math.max(0,activeCapacity-activeUsed)}}
    if (downed && !status.some(s => (typeof s === 'string' ? s : s?.名称) === '濒死')) status.push('濒死');
    const unit = {
      出场称呼: String(facts.出场称呼 || facts.name || facts.名称 || facts.id || 'Unit'),
      显示名称: String(facts.显示名称 || facts.name || facts.名称 || facts.出场称呼 || 'Unit'),
      阵营: side,
      体型: facts.体型 === 2 ? 2 : 1,
      footprint: clone(facts.footprint || { width: facts.体型 === 2 ? 2 : 1, height: facts.体型 === 2 ? 2 : 1 }),
      等阶: facts.等阶 || facts.tier || '普通',
      层级: facts.层级 || facts.floorId || 'F01',
      等级: level, ...(facts.growthV07 ? {growthLevel:level}:{}),
      档案ID: facts.档案ID || facts.id || null,
      characterArtifactUnlocks: clone(this.characterArtifactUnlocks!==null?(this.characterArtifactUnlocks[facts.档案ID||facts.id]||{}):(facts.characterArtifactUnlocks || facts.character_artifact_unlocks?.[facts.档案ID || facts.id] || (Array.isArray(facts.unlockedArtifacts)?Object.fromEntries(facts.unlockedArtifacts.map(k=>[k,true])):facts.unlockedArtifacts) || {})),
      ...((facts.档案ID || facts.id)==='char-akane'&&this.skills['char-akane-enact']?{akaneEnactDefinition:clone(this.skills['char-akane-enact'])}:{}),
      档案类型: facts.档案类型 || null,
      tags: clone(asTagList(facts.tags ?? facts.标签 ?? facts.档案标签)),
      档案标签: clone(asTagList(facts.档案标签 ?? facts.tags ?? facts.标签)),
      statusImmunities: clone(asTagList(facts.statusImmunities ?? facts.状态免疫)),
      ...(facts.flying !== undefined ? { flying: facts.flying === true } : {}),
      ...(facts.飞行 !== undefined ? { 飞行: facts.飞行 === true } : {}),
      立绘ID: facts.立绘ID || facts.portraitId || facts.id || null,
      身份: facts.identity || facts.身份 || (facts.档案类型 === 'boss' ? '首领' : facts.档案类型 === 'enemy' ? '怪物' : '角色'),
      位置: clone(facts.位置 || { 列: side === '己方' ? 1 : 5, 行: 3 }),
      六维: clone(six), 四维: clone(fourCompat),
      常态数值: clone(stats),
      当前资源: {
        生命: resource('生命', stats.最大生命),
        魔力: resource('魔力', stats.最大魔力),
        专注值: resource('专注值', stats.最大专注值)
      },
      移动额度上限: move, 当前移动额度: Math.max(0, Number(facts.当前移动额度 ?? move) || 0),
      移动: move,
      武器熟练度: clone(facts.武器熟练度 || facts.proficiency || {}),
      技能槽: clone(skillSlots), learnedSkillIds:clone(learned),武器:weapon,
      ...(facts.固有被动?{固有被动:facts.固有被动}:{}),...(facts.专属机制?{专属机制:facts.专属机制}:{}),memBreakout:false,
      技能: fixed,
      初始状态: status,
      mentalTendencies: clone(facts.mentalTendencies || []),
      mentalTendencyWeights: clone(facts.mentalTendencyWeights || {}),
      精神创伤: clone(persistedTrauma),
      永久死亡: facts.永久死亡 === true || facts.permanentDeath === true,
      精神判定启用: facts.精神判定启用 === false || facts.mentalCheckEnabled === false || facts.精神判定 === false
        ? false : (facts.精神判定启用 === true || facts.mentalCheckEnabled === true || facts.精神判定 === true || side === '己方'),
      ...(facts.mentalCheckRoll !== undefined || facts.精神判定值 !== undefined ? { mentalCheckRoll: facts.mentalCheckRoll ?? facts.精神判定值 } : {}),
      ...(facts.mentalPickRoll !== undefined || facts.精神抽选值 !== undefined ? { mentalPickRoll: facts.mentalPickRoll ?? facts.精神抽选值 } : {}),
      ...(downed ? { 濒死: true, downed: true } : {}),
      ...(facts.永久死亡 || facts.permanentDeath ? { 永久死亡: true, permanentDeath: true } : {}),
      操控: control, 指令: command,
      ...(facts.复活 ? { 复活: clone(facts.复活) } : {}),
      ...(facts.面向 ? { 面向: facts.面向 } : {}),
      行动点上限: apCap,
      ...(facts.失衡上限 ? { 失衡上限: facts.失衡上限 } : {})
    };
    return unit;
  }

  ecologyFor(floorId, subZone, dangerBand) {
    const floor = this.maps.floors?.[floorId];
    if (!floor) throw new Error('生态楼层不存在：' + floorId);
    if (floor.subZones) {
      const zone = subZone == null ? floor.subZones[0] : floor.subZones.find(z => z.id === subZone || z.name === subZone);
      if (!zone) throw new Error(floorId + ' 未收录生境：' + subZone);
      return clone(zone);
    }
    const template = this.maps.highFloorEcology;
    if (!template) throw new Error('缺少高层生态模板');
    const match = text => template.habitats.find(h => h.keywords.some(word => String(text).includes(word)));
    const habitat = match(subZone || '') || match(floor.name + floor.ecology + floor.terrain) || template.defaultHabitat;
    const band = dangerBand ?? 'T' + clamp(Math.floor((floor.floor - 1) / 10), 1, 9);
    if (!/^T[1-9]$/.test(band)) throw new Error('高层危险带须为 T1–T9');
    const pressure = template.pressure.find(p => p.bands.includes(band));
    const species = Object.values(this.enemies).filter(e => e.floorId === floorId && /^M[1-4]$/.test(e.slot));
    if (species.length !== 4) throw new Error(floorId + ' 的 M1–M4 物种目录不完整');
    const residents = species.map(e => ({ id: e.id, weight: habitat.weights[Number(e.slot[1]) - 1] }));
    const spawnPool = species.map((e, i) => ({ id: e.id, weight: residents[i].weight * pressure.multipliers[Number(e.slot[1]) - 1] }));
    return { name: subZone || habitat.name, dangerBand: band, groupSize: pressure.groupSize,
      residents, spawnPool, batchSize: pressure.batchSize, maxActiveEnemies: pressure.maxActiveEnemies };
  }

  buildFeast(config, ecology = null) {
    if (Array.isArray(config.prototypes)) return clone(config);
    const mode = config.mode;
    if (!['waves', 'endless'].includes(mode)) throw new Error('怪物盛宴 mode 须为 waves 或 endless');
    const prototypes = [], keys = new Map();
    const entryFor = raw => {
      const spec = typeof raw === 'string' ? { id: raw } : { ...raw };
      const count = integer(spec.数量 ?? spec.count ?? 1, '增援数量');
      const weight = spec.权重 ?? spec.weight ?? 1;
      if (!Number.isFinite(weight) || weight < 0) throw new Error('增援权重须为非负有限数');
      for (const k of ['数量', 'count', 'weight', '权重', '位置']) delete spec[k];
      const key = JSON.stringify(spec);
      if (!keys.has(key)) {
        const record = this.resolve(spec);
        if (!record.常态数值 && !record.六维 && !record.attributes) throw new Error('增援物种查表失败：' + (spec.id || spec.档案ID || spec.出场称呼));
        keys.set(key, prototypes.length);
        prototypes.push(this.build({ ...record, 操控: '否' }, '敌方'));
      }
      return { prototype: keys.get(key), count, weight };
    };
    const spawnPool = (config.spawnPool ?? config.增援池 ?? ecology?.spawnPool ?? []).map(entryFor).filter(e => e.weight > 0);
    const threshold = n => n == null ? null : integer(n, '敌方存活阈值', 0);
    const waves = (config.waves ?? config.波次 ?? []).map((wave, i) => {
      const condition = wave.条件 ?? wave.触发条件 ?? wave.condition;
      const match = typeof condition === 'string' && /^敌方存活\s*(?:<=|≤)\s*(\d+)$/.exec(condition);
      if (condition != null && !match && condition.enemiesAtMost == null && condition.敌方存活上限 == null) throw new Error('未知的波次条件');
      const enemiesAtMost = threshold(wave.enemiesAtMost ?? wave.敌方存活上限 ?? condition?.enemiesAtMost ?? condition?.敌方存活上限 ?? (match ? Number(match[1]) : null));
      const round = wave.round ?? wave.triggerRound ?? wave.触发回合 ?? wave.回合 ?? (enemiesAtMost == null ? i + 2 : null);
      const units = (wave.units ?? wave.单位 ?? []).map(entryFor);
      const count = units.length ? 0 : integer(wave.count ?? wave.数量 ?? 1, '抽取数量');
      if (!units.length && !spawnPool.length) throw new Error('波次需要单位清单或增援池');
      return { round: round == null ? null : integer(round, '入场回合', 2), enemiesAtMost, units, count, edge: wave.edge ?? wave.边缘 };
    });
    if ((mode === 'waves' && !waves.length) || (mode === 'endless' && !spawnPool.length)) throw new Error('固定潮需要波次，无尽潮需要有效增援池');
    return { mode, trigger: config.trigger ?? config.触发原因, waves, spawnPool, prototypes,
      intervalRounds: integer(config.intervalRounds ?? 2, '增援间隔'),
      enemiesAtMost: threshold(config.enemiesAtMost ?? config.敌方存活上限 ?? config.aliveThreshold),
      maxActiveEnemies: integer(config.maxActiveEnemies ?? ecology?.maxActiveEnemies ?? 7, '敌方并发上限'),
      batchSize: integer(config.batchSize ?? ecology?.batchSize ?? 2, '增援批量'),
      targetRounds: config.targetRounds == null ? null : integer(config.targetRounds, '坚守回合数'),
      edge: config.edge ?? config.边缘 };
  }


  buildEncounter(payload) {
    const sides = payload.单位
      ? payload.单位.map(raw => {
          const spec = typeof raw === 'string' ? { id: raw } : { ...raw };
          const identity = String(spec.档案ID || spec.id || '');
          const inferred = spec.档案类型 === 'character' || spec.档案类型 === 'player' || identity.startsWith('char-') || identity.startsWith('player-') ? '己方' : '敌方';
          return { ...spec, 阵营: spec.阵营 || inferred };
        })
      : [
          ...(payload.己方 || []).map(x => typeof x === 'string' ? { id: x, 阵营: '己方' } : ({ ...x, 阵营: '己方' })),
          ...(payload.敌方 || []).map(x => typeof x === 'string' ? { id: x, 阵营: '敌方' } : ({ ...x, 阵营: '敌方' }))
        ];
    const feast = payload.怪物盛宴配置 || payload.怪物盛宴;
    const habitat = payload.生态 || (feast?.floorId ? feast : null);
    const ecology = habitat && this.ecologyFor(habitat.floorId, habitat.subZone, habitat.dangerBand);
    if (ecology && !sides.some(spec => spec.阵营 === '敌方')) {
      const [min, max] = ecology.groupSize;
      const count = min + Math.floor(Math.random() * (max - min + 1));
      for (let i = 0; i < count; i++) sides.push({ id: weightedSpecies(ecology.residents).id, 阵营: '敌方' });
    }
    const names = new Set();
    const map = { ...payload.地图, ...BATTLEFIELD_SIZE }, occupied = new Set();
    const reserve = (u, p) => {
      const width = Math.max(1, Number(u.footprint?.width) || (u.体型 === 2 ? 2 : 1));
      const height = Math.max(1, Number(u.footprint?.height) || (u.体型 === 2 ? 2 : 1));
      for (let y = p.行; y < p.行 + height; y++) for (let x = p.列; x < p.列 + width; x++) occupied.add(`${x},${y}`);
    };
    const free = (side, width, height) => {
      const cols = Array.from({ length: map.列 }, (_, i) => i + 1), rows = Array.from({ length: map.行 }, (_, i) => i + 1);
      if (side === '敌方') cols.reverse();
      for (const row of rows) for (const col of cols) {
        if (col + width - 1 > map.列 || row + height - 1 > map.行) continue;
        let ok = true;
        for (let y = row; y < row + height; y++) for (let x = col; x < col + width; x++) if (occupied.has(`${x},${y}`)) ok = false;
        if (ok) return { 列: col, 行: row };
      }
      throw new Error(`No free cell for ${side} unit (${width}x${height})`);
    };
    // Keep explicitly placed units free of auto-placed herd members, independent of roster order.
    for (const spec of sides) if (spec.位置) reserve(this.resolve(spec), spec.位置);
    const units = sides.map(raw => {
      const rawSpec = typeof raw === 'string' ? { id: raw } : { ...raw };
      const identity = String(rawSpec.档案ID || rawSpec.id || '');
      const inferred = rawSpec.档案类型 === 'character' || rawSpec.档案类型 === 'player' || identity.startsWith('char-') || identity.startsWith('player-') ? '己方' : '敌方';
      const side = rawSpec.阵营 || inferred;
      const resolved = this.resolve(rawSpec);
      const footprint = resolved.footprint || { width: resolved.体型 === 2 ? 2 : 1, height: resolved.体型 === 2 ? 2 : 1 };
      const spec = { ...resolved, ...rawSpec, 阵营: side };
      if (!spec.位置) spec.位置 = free(side, Math.max(1, Number(footprint.width) || 1), Math.max(1, Number(footprint.height) || 1));
      const unit = this.build(spec, side);
      const base = unit.出场称呼;
      for (let i = 2; names.has(unit.出场称呼); i++) {
        unit.出场称呼 = base + '-' + ('甲乙丙丁戊己庚辛壬癸'[i - 1] || i);
        unit.显示名称 = unit.出场称呼;
      }
      names.add(unit.出场称呼);
      reserve(unit, unit.位置);
      return unit;
    });
    return {
      战斗名称: payload.战斗名称 || '遭遇战',
      地点: payload.地点 || payload.location || '',
      地图: map,
      ...(feast ? { 怪物盛宴配置: this.buildFeast(feast, ecology) } : {}),
      撤离点: clone(payload.撤离点 ?? map.撤离点 ?? feast?.撤离点 ?? feast?.extractionPoints ?? []),
      叙事模式: payload.叙事模式 || '自动战斗',
      ...(payload.当前行动者 ? { 当前行动者: payload.当前行动者 } : {}),
      ...(payload.行动顺序 ? { 行动顺序: clone(payload.行动顺序) } : {}),
      单位: units
    };
  }

  defaultAttack() {
    return {
      名称: '普通武器攻击', 用途: '攻击', 行动消耗: 1,
      资源消耗: { 魔力: 0, 专注值: 0 }, 目标: '敌方单体', 射程: 1,
      范围: { 形状: '单体' },
      效果: [{ 类型: '造成伤害', 伤害类型: '物理', 元素: '无', 数值来源: '攻击', 威力: 1, 段数: 1, 失衡增加: 10 }],
      冷却回合: 0, 使用条件: [], 次数限制: null, 标签: ['basic'], 误伤友方: '否'
    };
  }
}
export default UnitBuilder;

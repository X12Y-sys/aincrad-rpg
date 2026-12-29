import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Engine from '../runtime/engine/rules-and-grid.js';
import Builder from '../runtime/engine/unit-builder.js';
import { OREGAIRU_STATUS_META } from '../runtime/engine/oregairu.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const loadJson = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const dict = {
  characters: loadJson('runtime/data-schemas/characters.json').characters,
  enemies: loadJson('runtime/data-schemas/enemies.json').enemies,
  bosses: loadJson('runtime/data-schemas/bosses.json').bosses,
  skills: loadJson('runtime/data-schemas/skills.json').skills,
  artifacts: loadJson('runtime/data-schemas/character-artifacts.json').artifacts,
  quests: loadJson('runtime/data-schemas/quests.json')
};
const builder = new Builder(dict);

function makeChar(id, pos, lv = 49, relic = false, love = false) {
  const cp = dict.characters[id].combatProfile;
  const ids = [...cp.技能ID];
  const unlocks = {};
  if (relic) unlocks[cp.artifactSlots[0]] = true;
  if (love) unlocks[cp.artifactSlots[1]] = true;
  return builder.build({
    档案ID: id,
    出场称呼: dict.characters[id].name,
    等级: lv,
    位置: pos,
    操控: '是',
    精神判定启用: false,
    learnedSkillIds: ids,
    equippedSkillIds: ids,
    characterArtifactUnlocks: unlocks,
  }, '己方');
}

function makeDummy(name, pos, hp = 15000) {
  const u = builder.build({
    档案ID: 'f01-m1-tusker-boar',
    等级: 49,
    位置: pos,
    出场称呼: name,
    显示名称: name,
    精神判定启用: false,
    等阶: '普通',
  }, '敌方');
  u.常态数值.最大生命 = u.当前资源.生命 = hp;
  u.常态数值.闪避 = 0;
  return u;
}

function newBattle(units, unlocks = {}) {
  return new Engine({
    combatId: 'oregairu5-reg-' + Math.random().toString(36).slice(2),
    战斗名称: 'Oregairu5 回归验证',
    单位: units,
    variables: { character_artifact_unlocks: unlocks, relationship_records: {} },
  });
}

// === Test 1: Schema, growthV07, slotCost, Artifacts, Quests, Worldbook ===
{
  const ids = ['char-shizuka', 'char-haruno', 'char-saki', 'char-iroha', 'char-yui'];
  for (const id of ids) {
    const c = dict.characters[id];
    assert.equal(c.combatEnabled, true, `${id} must be combatEnabled`);
    const cp = c.combatProfile;
    assert.equal(cp.growthV07[0].reduce((a, b) => a + b, 0), 60, `${id} Lv.1 sum must be 60`);
    assert.equal(cp.growthV07[1].reduce((a, b) => a + b, 0), 20, `${id} growth weights sum must be 20`);
    const normalCount = cp.技能ID.filter(sk => dict.skills[sk].slotCost === 1).length;
    assert.equal(normalCount, 6, `${id} must have 6 normal active skills (slotCost=1)`);
  }
  // Pure physical/magic zero-dump checks
  assert.equal(dict.characters['char-saki'].combatProfile.growthV07[0][4], 3, 'Saki pure physical INT=3');
  assert.equal(dict.characters['char-saki'].combatProfile.growthV07[1][4], 0, 'Saki pure physical INT weight=0');
  assert.equal(dict.characters['char-iroha'].combatProfile.growthV07[0][0], 3, 'Iroha pure magic STR=3');
  assert.equal(dict.characters['char-iroha'].combatProfile.growthV07[1][0], 0, 'Iroha pure magic STR weight=0');
  assert.equal(dict.characters['char-yui'].combatProfile.growthV07[0][0], 3, 'Yui pure magic STR=3');
  assert.equal(dict.characters['char-yui'].combatProfile.growthV07[1][0], 0, 'Yui pure magic STR weight=0');

  // 03 exclusive skills are slotCost 0
  assert.equal(dict.skills['char-saki-cross-reckon'].slotCost, 0);
  assert.equal(dict.skills['char-iroha-pact-dividend'].slotCost, 0);
  assert.equal(dict.skills['char-yui-sunflower-rescue'].slotCost, 0);

  // Scope check: Ebina not prematurely enabled
  // oregairu9: char-hina-ebina is now combatEnabled

  // Status metadata checks
  for (const st of ['霜痕', '寒霜护盾', '靠谱靠山', '等价分红', '王牌前辈', '向日葵花冠', '绝不松手', '一起回家']) {
    assert.ok(OREGAIRU_STATUS_META[st], `Missing OREGAIRU_STATUS_META[${st}]`);
  }

  // Story quests check
  const f01Quests = dict.quests.boards['f01-start-town-board'].quests;
  for (const qid of ['char-saki-weapon', 'char-saki-love', 'char-iroha-weapon', 'char-iroha-love', 'char-yui-weapon', 'char-yui-love']) {
    const q = f01Quests.find(x => x.id === qid);
    assert.ok(q && q.requiresStory === true, `Quest ${qid} must exist with requiresStory: true`);
  }

  // Worldbook check
  const wbMain = JSON.parse(fs.readFileSync(path.resolve(root, '../../角色卡/AINCRAD-第一声钟.json'), 'utf8'));
  const entries = Object.values(wbMain.data?.character_book?.entries || wbMain.character_book?.entries || {});
  assert.ok(entries.some(e => (e.comment || '').includes('川崎沙希') && (e.comment || '').includes('任务')), 'Main card has Saki quest entry');
  assert.ok(entries.some(e => (e.comment || '').includes('一色彩羽') && (e.comment || '').includes('任务')), 'Main card has Iroha quest entry');
  assert.ok(entries.some(e => (e.comment || '').includes('由比滨结衣') && (e.comment || '').includes('任务')), 'Main card has Yui quest entry');
  console.log('[PASS] Test 1: Schema, growthV07, slotCost, Quests, Worldbook');
}

// === Test 2: 川崎沙希 (char-saki) ===
{
  const eng = newBattle([
    makeChar('char-saki', { 列: 2, 行: 3 }, 49, true, false),
    makeChar('char-shizuka', { 列: 2, 行: 2 }, 49, false, false),
    makeDummy('冰桩A', { 列: 3, 行: 3 }),
    makeDummy('冰桩B', { 列: 4, 行: 3 }),
  ], {
    'char-saki': { 'artifact-saki-relic-blades': true }
  });
  const saki = eng._场.单位.find(u => u.档案ID === 'char-saki');
  const shizuka = eng._场.单位.find(u => u.档案ID === 'char-shizuka');
  const d1 = eng._场.单位.find(u => u.出场称呼 === '冰桩A');
  const d2 = eng._场.单位.find(u => u.出场称呼 === '冰桩B');

  assert.equal(saki.sakiMeter, 2, 'Saki with relic starts at 2 寒锋刻度');
  eng._场.当前行动者 = saki.出场称呼;
  saki.当前行动点 = 8;
  saki.当前资源.魔力 = 200;

  // Use 双锋并剪 -> +2 霜痕, +1 meter (now 3)
  eng.行动(saki.出场称呼, '双锋并剪 · 寒刃二连', d1.位置, d1.出场称呼);
  assert.equal(d1.sakiFrostStacks, 2, 'Twin shears applies 2 stacks of 霜痕');
  assert.equal(saki.sakiMeter, 3, 'Twin shears grants +1 寒锋刻度');

  // Basic attack -> +1 霜痕 (now 3), +1 meter (now 4)
  eng.行动(saki.出场称呼, '普通武器攻击', d1.位置, d1.出场称呼);
  assert.equal(d1.sakiFrostStacks, 3, 'Basic attack stacks 霜痕 to 3');
  assert.equal(saki.sakiMeter, 4, 'Basic attack caps 寒锋刻度 at 4');

  // 03 Exclusive: 交叉清算 (at 4 meter w/ relic costs only 1!) -> detonates 3 霜痕, grants 寒霜护盾
  const ev0 = eng._场.事件.length;
  eng.行动(saki.出场称呼, '交叉清算 · 冰刃回斩', d1.位置, d1.出场称呼);
  assert.equal(saki.sakiMeter, 3, 'Cross-reckon at 4 stacks with relic spends only 1 meter');
  assert.equal(d1.sakiFrostStacks, 0, 'Cross-reckon detonates all 霜痕');
  assert.ok(saki._护盾.some(sh => sh.来源 === '寒霜护盾'), 'Detonating 霜痕 grants 寒霜护盾');
  assert.ok(eng._场.事件.slice(ev0).some(e => e.类型 === '伤害' && e.技能名称 === '霜痕引爆'), 'Frost detonation damage fired');

  // 针脚加固 on Shizuka -> Shizuka bond (+4 MP & Saki +1 meter)
  shizuka.当前资源.魔力 = 20;
  eng.行动(saki.出场称呼, '针脚加固 · 冰纹护幕', shizuka.位置, shizuka.出场称呼);
  assert.ok(shizuka._护盾.some(sh => sh.来源 === '密缝冰甲'), 'Shizuka receives 密缝冰甲');
  assert.equal(shizuka.当前资源.魔力, 24, 'Saki x Shizuka bond restores +4 MP to Shizuka');
  assert.equal(saki.sakiMeter, 4, 'Saki x Shizuka bond grants +1 寒锋刻度');

  // Ult: 霜刃终账 (at 4 stacks w/ relic spends 3 -> 1 left, splashes d2, resets 03 CD)
  saki.当前资源.专注值 = 100;
  const d2HpBefore = d2.当前资源.生命;
  eng.行动(saki.出场称呼, '霜刃终账 · 极冰六连星', d1.位置, d1.出场称呼);
  assert.equal(saki.sakiMeter, 1, 'Saki Ult at 4 stacks w/ relic spends 3, leaving 1');
  assert.ok(d2.当前资源.生命 < d2HpBefore, 'Saki Ult splashes adjacent 3x3 enemy');
  assert.ok(saki._护盾.some(sh => sh.来源 === '极冰护幕'), 'Saki Ult grants 极冰护幕');
  console.log('[PASS] Test 2: 川崎沙希 (寒锋刻度/霜痕/交叉清算/平冢静羁绊/霜刃终账)');
}

// === Test 3: 一色彩羽 (char-iroha) ===
{
  const eng = newBattle([
    makeChar('char-iroha', { 列: 2, 行: 4 }, 49, true, false),
    makeChar('char-saki', { 列: 3, 行: 4 }, 49, false, false),
    makeDummy('风桩A', { 列: 4, 行: 4 }),
  ], {
    'char-iroha': { 'artifact-iroha-relic-fan': true }
  });
  const iroha = eng._场.单位.find(u => u.档案ID === 'char-iroha');
  const saki = eng._场.单位.find(u => u.档案ID === 'char-saki');
  const d1 = eng._场.单位.find(u => u.出场称呼 === '风桩A');

  assert.equal(iroha.irohaMeter, 2, 'Iroha with relic starts at 2 甜心筹码');
  const sakiAtkBefore = eng._数值(saki).攻击;

  eng._场.当前行动者 = iroha.出场称呼;
  iroha.当前行动点 = 8;
  iroha.当前资源.魔力 = 200;

  // 03 Exclusive: 改约发卡 on Saki (spends 2 chips -> 0) -> binds 靠谱靠山 + 等价分红 + 蝶风护盾
  eng.行动(iroha.出场称呼, '改约发卡 · 蝶风分红', saki.位置, saki.出场称呼);
  assert.equal(iroha.irohaSenpai, saki.出场称呼, 'Saki bound as 靠谱靠山');
  assert.ok(saki.状态.some(st => st.名称 === '靠谱靠山' && st.生效), 'Saki has 靠谱靠山 status');
  assert.ok(saki.状态.some(st => st.名称 === '等价分红' && st.生效), 'Saki has 等价分红 status');
  assert.ok(saki._护盾.some(sh => sh.来源 === '蝶风护盾'), 'Saki gets 蝶风护盾');
  const sakiAtkAfter = eng._数值(saki).攻击;
  assert.ok(sakiAtkAfter >= Math.round(sakiAtkBefore * 1.23), `靠谱靠山 boosts ATK by 24% (${sakiAtkBefore} -> ${sakiAtkAfter})`);

  // Skill: 前辈拜托啦 on Saki -> +1 temp AP, 被寄予厚望, Iroha +1 chip
  const sakiApBefore = saki.当前行动点;
  eng.行动(iroha.出场称呼, '前辈拜托啦 · 焦点推流', saki.位置, saki.出场称呼);
  assert.equal(saki.当前行动点, sakiApBefore + 1, 'Please Senpai grants +1 temp AP');
  assert.ok(saki.状态.some(st => st.名称 === '被寄予厚望' && st.生效), 'Saki gains 被寄予厚望');
  assert.equal(iroha.irohaMeter, 1, 'Casting Please Senpai on Senpai grants Iroha +1 chip');

  // Skill: 顺手甩锅 transfers debuff from Senpai to enemy
  eng._oregairuMark(saki, '冰刃破甲', 2, [], d1, true);
  assert.ok(saki.状态.some(st => st.名称 === '冰刃破甲' && st.生效), 'Debuff applied to Senpai');
  eng.行动(iroha.出场称呼, '顺手甩锅 · 蝶影脱身', d1.位置, d1.出场称呼);
  assert.ok(!saki.状态.some(st => st.名称 === '冰刃破甲' && st.生效), 'Pass-the-buck cleanses debuff from Senpai');
  assert.ok(d1.状态.some(st => st.名称 === '冰刃破甲' && st.生效), 'Pass-the-buck transfers debuff to enemy');
  assert.ok(d1.状态.some(st => st.名称 === '替罪背锅' && st.生效), 'Enemy gains 替罪背锅');

  // Ult: 金蝶满席 with 4 chips + relic -> spends 3, grants 王牌前辈 + 免控护幕
  iroha.irohaMeter = 4;
  iroha.当前资源.专注值 = 100;
  eng.行动(iroha.出场称呼, '金蝶满席 · 前辈全权委托', d1.位置, d1.出场称呼);
  assert.equal(iroha.irohaMeter, 1, 'Iroha Ult at 4 chips w/ relic spends 3, leaving 1');
  assert.ok(saki.状态.some(st => st.名称 === '王牌前辈' && st.生效), 'Senpai gains 王牌前辈');
  assert.ok(saki.状态.some(st => st.名称 === '免控护幕' && st.生效), 'Spending >=3 chips grants 1T 免控护幕');
  assert.ok(d1.状态.some(st => st.名称 === '全额记账' && st.生效), 'Enemy gains 全额记账');
  console.log('[PASS] Test 3: 一色彩羽 (靠谱靠山/蝶风分红/前辈拜托啦/顺手甩锅/金蝶满席)');
}

// === Test 4: 由比滨结衣 (char-yui) ===
{
  const eng = newBattle([
    makeChar('char-yui', { 列: 2, 行: 5 }, 49, true, false),
    makeChar('char-shizuka', { 列: 4, 行: 5 }, 49, false, false),
    makeDummy('光桩A', { 列: 5, 行: 5 }),
  ], {
    'char-yui': { 'artifact-yui-relic-staff': true }
  });
  const yui = eng._场.单位.find(u => u.档案ID === 'char-yui');
  const shizuka = eng._场.单位.find(u => u.档案ID === 'char-shizuka');
  const d1 = eng._场.单位.find(u => u.出场称呼 === '光桩A');

  assert.equal(yui.yuiPetals, 3, 'Yui with relic starts at 3 向日葵花瓣');
  eng._场.当前行动者 = yui.出场称呼;
  yui.当前行动点 = 8;
  yui.当前资源.魔力 = 200;

  // Auto-save: 绝不放手·暖光锁血 when Shizuka takes lethal damage within 4 tiles
  shizuka.当前资源.生命 = 50;
  const evS0 = eng._场.事件.length;
  eng._伤害({ 类型: '造成伤害', 伤害类型: '真实', 数值来源: '固定数值', 数值: 500, 段数: 1 }, d1, shizuka, {
    技能: { 名称: '致命重击' }, 攻击者: d1, 目标: [shizuka], 来源类别: '主动技能'
  });
  assert.ok(!shizuka.濒死 && shizuka.当前资源.生命 > 1, 'Auto-save prevents 濒死 and heals Shizuka');
  assert.ok(shizuka._护盾.some(sh => sh.来源 === '急救护盾'), 'Auto-save grants 急救护盾');
  assert.equal(yui.yuiPetals, 1, 'Auto-save consumes 2 向日葵花瓣');
  assert.ok(eng._场.事件.slice(evS0).some(e => e.类型 === '暖光锁血'), 'Auto-save emits 暖光锁血 event');

  // 绝不松手: single-hit damage capped at 35% max HP
  yui.当前资源.专注值 = 50;
  eng.行动(yui.出场称呼, '药水全在这里 · 紧急输血', shizuka.位置, shizuka.出场称呼);
  assert.ok(shizuka.状态.some(st => st.名称 === '绝不松手' && st.生效), 'Shizuka gains 绝不松手');
  shizuka._护盾 = [];
  const sMaxHp = eng._数值(shizuka).最大生命;
  shizuka.当前资源.生命 = sMaxHp;
  eng._伤害({ 类型: '造成伤害', 伤害类型: '真实', 数值来源: '固定数值', 数值: sMaxHp * 2, 段数: 1 }, d1, shizuka, {
    技能: { 名称: '超量重击' }, 攻击者: d1, 目标: [shizuka], 来源类别: '主动技能'
  });
  const lost = sMaxHp - shizuka.当前资源.生命;
  assert.ok(lost <= Math.floor(sMaxHp * 0.35) + 1, `绝不松手 caps single-hit damage at 35% max HP (lost=${lost}, maxHp=${sMaxHp})`);

  // 03 Exclusive: 快退到我这边 (pull low-HP ally + 向日葵花冠)
  yui.yuiPetals = 4;
  shizuka.当前资源.生命 = Math.floor(sMaxHp * 0.30);
  eng.行动(yui.出场称呼, '快退到我这边 · 暖阳花冠', shizuka.位置, shizuka.出场称呼);
  assert.equal(yui.yuiPetals, 3, 'Yui 03 at 4 petals w/ relic spends only 1 petal');
  assert.ok(shizuka.状态.some(st => st.名称 === '向日葵花冠' && st.生效), 'Shizuka gains 向日葵花冠');
  const distAfterPull = Math.abs(shizuka.位置.列 - yui.位置.列) + Math.abs(shizuka.位置.行 - yui.位置.行);
  assert.equal(distAfterPull, 1, 'Low-HP ally pulled adjacent to Yui');

  // Skill: 向日葵花田 (non-blocking 3×3 field)
  eng.行动(yui.出场称呼, '向日葵花田 · 暖光阵地', { 列: 3, 行: 5 });
  assert.equal(eng._场.yuiFields.length, 1, 'Sunflower field deployed on board');

  // Ult: 向日葵满开 (consumes 3 petals w/ relic at 4 -> resets auto-save CD + full cleanse + 一起回家)
  yui.yuiPetals = 4;
  yui.当前资源.专注值 = 100;
  eng._oregairuMark(shizuka, '破甲', 2, [], d1, true);
  eng.行动(yui.出场称呼, '向日葵满开 · 大家都要回家', yui.位置, yui.出场称呼);
  assert.equal(yui.yuiPetals, 1, 'Yui Ult at 4 petals w/ relic spends 3, leaving 1');
  assert.ok(!shizuka.状态.some(st => st.名称 === '破甲' && st.生效), 'Yui Ult cleanses all debuffs');
  assert.ok(shizuka.状态.some(st => st.名称 === '一起回家' && st.生效), 'Yui Ult grants 一起回家');
  assert.deepEqual(yui.yuiTargetSaveCd, {}, 'Spending >=3 petals resets team auto-save CDs');
  console.log('[PASS] Test 4: 由比滨结衣 (向日葵花瓣/暖光锁血/绝不松手35%上限/暖阳花冠拉回/向日葵花田/向日葵满开)');
}

console.log('ALL OREGAIRU5 REGRESSIONS PASSED!');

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

function makeDummy(name, pos, hp = 12000) {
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
    combatId: 'oregairu2-reg-' + Math.random().toString(36).slice(2),
    战斗名称: 'Oregairu2 回归验证',
    单位: units,
    variables: { character_artifact_unlocks: unlocks, relationship_records: {} },
  });
}

// === Test 1: Schema & growthV07 & slotCost checks ===
{
  const shizuka = dict.characters['char-shizuka'].combatProfile;
  const haruno = dict.characters['char-haruno'].combatProfile;
  assert.equal(shizuka.growthV07[0].reduce((a, b) => a + b, 0), 60, 'Shizuka Lv.1 sum must be 60');
  assert.equal(shizuka.growthV07[1].reduce((a, b) => a + b, 0), 20, 'Shizuka weights sum must be 20');
  assert.equal(shizuka.growthV07[0][4], 3, 'Shizuka pure physical INT=3');
  assert.equal(shizuka.growthV07[1][4], 0, 'Shizuka pure physical INT weight=0');

  assert.equal(haruno.growthV07[0].reduce((a, b) => a + b, 0), 60, 'Haruno Lv.1 sum must be 60');
  assert.equal(haruno.growthV07[1].reduce((a, b) => a + b, 0), 20, 'Haruno weights sum must be 20');
  assert.equal(haruno.growthV07[0][0], 3, 'Haruno pure magic STR=3');
  assert.equal(haruno.growthV07[1][0], 0, 'Haruno pure magic STR weight=0');

  // Verify Haruno 03 exclusive place-mirror is slotCost 0, and 6 active skills are slotCost 1
  assert.equal(dict.skills['char-haruno-place-mirror'].slotCost, 0, 'Haruno place-mirror must be slotCost 0');
  const harunoNormalCount = haruno.技能ID.filter(id => dict.skills[id].slotCost === 1).length;
  assert.equal(harunoNormalCount, 6, 'Haruno must have 6 normal active skills (slotCost=1)');
  const shizukaNormalCount = shizuka.技能ID.filter(id => dict.skills[id].slotCost === 1).length;
  assert.equal(shizukaNormalCount, 6, 'Shizuka must have 6 normal active skills (slotCost=1)');
  assert.ok(OREGAIRU_STATUS_META['热拳迎击'] && OREGAIRU_STATUS_META['特等席主角'], 'Status metadata present');
  console.log('[PASS] Test 1: Schema, growthV07, slotCost (02/03/04 split)');
}

// === Test 2: Shizuka pure-frequency Holy Light CD + 100% actual-damage crittable Light follow-up + Grit + Sett W Ult ===
{
  const eng = newBattle([
    makeChar('char-shizuka', { 列: 2, 行: 3 }, 49, true, true),
    makeChar('char-haruno', { 列: 1, 行: 3 }, 49, false, false),
    makeChar('char-seika', { 列: 2, 行: 2 }, 49, false, false),
    makeDummy('木桩A', { 列: 3, 行: 3 }),
    makeDummy('木桩B', { 列: 4, 行: 3 }),
    makeDummy('木桩侧', { 列: 3, 行: 2 }),
  ], {
    'char-shizuka': { 'artifact-shizuka-relic-gauntlet': true, 'artifact-shizuka-love-coffee': true }
  });

  const shizuka = eng._场.单位.find(u => u.档案ID === 'char-shizuka');
  const haruno = eng._场.单位.find(u => u.档案ID === 'char-haruno');
  const seika = eng._场.单位.find(u => u.档案ID === 'char-seika');
  const d1 = eng._场.单位.find(u => u.出场称呼 === '木桩A');

  // Initial Holy Light CD = 2
  assert.equal(shizuka.shizukaLightCd, 2, 'Shizuka starts with Holy Light CD = 2');
  // Force Shizuka active turn
  eng._场.当前行动者 = shizuka.出场称呼;
  shizuka.当前行动点 = 6;
  shizuka.当前资源.魔力 = 200;

  // Use 燃魂三连打 (3 hits -> CD 2 -> 0)
  eng.行动(shizuka.出场称呼, '燃魂三连打', d1.位置, d1.出场称呼);
  assert.equal(shizuka.shizukaLightCd, 0, '3-hit combo-jab reduces Holy Light CD from 2 to 0');

  // Next basic attack should trigger 100% Light follow-up and reset CD to 4
  const evBefore = eng._场.事件.length;
  eng.行动(shizuka.出场称呼, '普通武器攻击', d1.位置, d1.出场称呼);
  const evAfter = eng._场.事件.slice(evBefore);
  const lightHit = evAfter.find(e => e.类型 === '伤害' && e.元素 === '光' && e.技能名称 === '圣钟圣光·追击');
  assert.ok(lightHit && lightHit.直接伤害 > 0, 'Basic attack at CD=0 triggers 100% Light follow-up');
  assert.equal(shizuka.shizukaLightCd, 4, 'Holy Light CD resets to 4 after firing');

  // Test 旧教堂的守护架势: shield + 2-tile taunt + cross-character bonds (Haruno +1 meter, Seika +4 MP)
  const harunoMeterBefore = haruno.harunoMeter;
  const seikaMpBefore = seika.当前资源.魔力;
  seika.当前资源.魔力 = Math.max(0, seikaMpBefore - 20);
  const seikaMpLow = seika.当前资源.魔力;
  eng.行动(shizuka.出场称呼, '旧教堂的守护架势', shizuka.位置, shizuka.出场称呼);
  assert.ok(shizuka._护盾.some(s => s.来源 === '圣钟护佑'), 'Shizuka gains 圣钟护佑 shield');
  assert.ok(d1.状态.some(s => s.名称 === '嘲讽' && s.生效), 'Enemy within 2 tiles gets 嘲讽');
  assert.equal(haruno.harunoMeter, harunoMeterBefore + 1, 'Shizuka x Haruno bond grants +1 绯月镜韵');
  assert.equal(seika.当前资源.魔力, seikaMpLow + 4, 'Shizuka x Seika bond grants +4 MP');

  // Simulate Shizuka taking damage into shield -> Grit accumulates!
  shizuka.shizukaGrit = 0;
  eng._伤害({ 类型: '造成伤害', 伤害类型: '物理', 数值来源: '固定数值', 数值: 250, 段数: 1 }, d1, shizuka, {
    技能: { 名称: '敌方重击' }, 攻击者: d1, 目标: [shizuka], 来源类别: '主动技能'
  });
  assert.ok(shizuka.shizukaGrit > 0, 'Shield/HP damage taken accumulates Shizuka Grit (炽意值)');

  // Test Ult: 圣钟·蓄意轰拳 (centerline true damage + side physical + shield)
  shizuka.当前资源.专注值 = 100;
  shizuka.shizukaGrit = 300;
  shizuka.shizukaLightCd = 0;
  const evU0 = eng._场.事件.length;
  eng.行动(shizuka.出场称呼, '圣钟·蓄意轰拳', d1.位置, d1.出场称呼);
  const evU = eng._场.事件.slice(evU0);
  const centerTrue = evU.find(e => e.类型 === '伤害' && e.目标 === '木桩A' && e.伤害类型 === '真实');
  const sidePhys = evU.find(e => e.类型 === '伤害' && e.目标 === '木桩侧' && e.伤害类型 === '物理');
  const ultLight = evU.find(e => e.类型 === '伤害' && e.目标 === '木桩A' && e.元素 === '光');
  assert.ok(centerTrue, 'Haymaker centerline target takes TRUE damage');
  assert.ok(sidePhys, 'Haymaker side target takes PHYSICAL damage');
  assert.ok(ultLight, 'Haymaker triggers 100% Light follow-up when ready/high grit');
  assert.equal(shizuka.shizukaGrit, 0, 'Haymaker consumes all Grit');
  console.log('[PASS] Test 2: Shizuka Holy Light, Grit, Church Stance + Bonds, Haymaker Ult');
}

// === Test 3: Haruno non-blocking Crimson Mirror + ranged pass-through boost (+30%/+50%) + enemy -20% + Ult ===
{
  const eng = newBattle([
    makeChar('char-haruno', { 列: 2, 行: 3 }, 49, false, false),
    makeChar('char-ryo', { 列: 1, 行: 3 }, 49, false, false),
    makeDummy('靶子', { 列: 5, 行: 3 }),
  ]);

  const haruno = eng._场.单位.find(u => u.档案ID === 'char-haruno');
  const ryo = eng._场.单位.find(u => u.档案ID === 'char-ryo');
  const dummy = eng._场.单位.find(u => u.出场称呼 === '靶子');

  // Initial mirror placed at (3, 3) in front of Haruno
  assert.equal(eng._场.harunoMirrors.length, 1, 'Haruno starts with 1 initial Crimson Mirror');
  const m1 = eng._场.harunoMirrors[0];
  assert.equal(m1.列, 3, 'Initial mirror placed 1 tile ahead of Haruno');

  // Verify mirror does NOT block movement (Ryo can walk onto/through mirror tile)
  eng._场.当前行动者 = ryo.出场称呼;
  ryo.当前移动额度 = 4;
  if (typeof eng.可移动格 === 'function') {
    const moveRes = eng.可移动格(ryo.出场称呼);
    assert.ok(moveRes.some(p => p.列 === 3 && p.行 === 3), 'Crimson Mirror does NOT block unit movement');
  }

  // Test ranged attack from Ryo (1,3) to dummy (5,3) passing through mirror at (3,3)
  ryo.当前行动点 = 6;
  const meterBefore = haruno.harunoMeter;
  haruno.当前资源.专注值 = 20;
  const focusBefore = haruno.当前资源.专注值;
  const ev0 = eng._场.事件.length;
  eng.行动(ryo.出场称呼, '普通武器攻击', dummy.位置, dummy.出场称呼);
  const ev1 = eng._场.事件.slice(ev0);
  const hit = ev1.find(e => e.类型 === '伤害' && e.行动者 === ryo.出场称呼);
  assert.ok(hit && hit.直接伤害 > 0, 'Ryo ranged shot hits target');
  assert.equal(haruno.harunoMeter, meterBefore + 1, 'Ally ranged shot through mirror grants Haruno +1 绯月镜韵');
  assert.ok(haruno.当前资源.专注值 >= focusBefore + 4, 'Ally ranged shot through mirror grants Haruno +4 focus');

  // Place 2nd mirror via 0-slot skill 立镜·绯月设局 at (4,3)
  eng._场.当前行动者 = haruno.出场称呼;
  haruno.当前行动点 = 6;
  haruno.当前资源.魔力 = 200;
  eng.行动(haruno.出场称呼, '立镜·绯月设局', { 列: 4, 行: 3 });
  assert.equal(eng._场.harunoMirrors.length, 2, 'Haruno now has 2 Crimson Mirrors on board');

  // Cast Ult 绯月万华镜·全盘谢幕
  haruno.当前资源.专注值 = 100;
  const evU0 = eng._场.事件.length;
  eng.行动(haruno.出场称呼, '绯月万华镜·全盘谢幕', dummy.位置);
  const evU = eng._场.事件.slice(evU0);
  assert.ok(evU.some(e => e.类型 === '伤害' && e.目标 === '靶子'), 'Haruno Ult damages target in 3x3');
  assert.equal(haruno.harunoUltBoostTurns, 1, 'Haruno Ult activates 1T upgraded mirror boost');
  console.log('[PASS] Test 3: Haruno Non-blocking Mirrors, Ranged Pass-through Boost, Place Mirror, Ult');
}

console.log('ALL OREGAIRU2 REGRESSIONS PASSED!');

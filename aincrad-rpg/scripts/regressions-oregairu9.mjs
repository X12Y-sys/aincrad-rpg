import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Engine from '../runtime/engine/rules-and-grid.js';
import Builder from '../runtime/engine/unit-builder.js';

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

function makeChar(id, pos, lv = 49, relic = false) {
  const cp = dict.characters[id].combatProfile;
  const ids = [...cp.技能ID];
  const unlocks = {};
  if (relic) unlocks[cp.artifactSlots[0]] = true;
  return builder.build({
    档案ID: id, 出场称呼: dict.characters[id].name, 等级: lv, 位置: pos, 操控: '是',
    精神判定启用: false, learnedSkillIds: ids, equippedSkillIds: ids, characterArtifactUnlocks: unlocks,
  }, '己方');
}

function makeDummy(name, pos, hp = 15000, boss = false) {
  const u = builder.build({
    档案ID: 'f01-m1-tusker-boar', 等级: 49, 位置: pos, 出场称呼: name, 显示名称: name,
    精神判定启用: false, 等阶: boss ? '首领' : '普通',
  }, '敌方');
  u.常态数值.最大生命 = u.当前资源.生命 = hp;
  u.常态数值.闪避 = 0;
  if (boss) u.boss = true;
  return u;
}

function makeBattle(units, unlocks = {}) {
  return new Engine({
    combatId: 'oregairu9-reg-' + Math.random().toString(36).slice(2),
    战斗名称: 'Oregairu9 回归验证',
    单位: units,
    variables: { character_artifact_unlocks: unlocks, relationship_records: {} },
  });
}

// === Test 1: 比企谷小町 + 同阵营可站同格 ===
{
  const komachi = makeChar('char-komachi', { 列: 2, 行: 4 }, 49, true);
  const yumiko = makeChar('char-yumiko', { 列: 3, 行: 4 }, 49, false);
  const enemy = makeDummy('木桩A', { 列: 5, 行: 4 });
  const eng = makeBattle([komachi, yumiko, enemy], { 'char-komachi': { 'artifact-komachi-relic-pendant': true } });
  const km = eng._场.单位.find(u => u.档案ID === 'char-komachi');
  const ym = eng._场.单位.find(u => u.档案ID === 'char-yumiko');
  assert.equal(km.komachiScore, 3, 'Relic Komachi should start with 3 score');

  // Same-faction cell sharing allowed
  eng._场.当前行动者 = km.出场称呼;
  km.当前移动额度 = 4;
  const moves = eng.可移动格(km.出场称呼);
  assert.ok(moves.some(p => p.列 === ym.位置.列 && p.行 === ym.位置.行), 'Same-faction allies MUST be able to stand in the same cell');

  // 3-grid MP discount
  const quoted = eng._oregairuQuote(ym, dict.skills['skill-yumiko-gilded-fall']);
  assert.ok(quoted.资源消耗.魔力 < 18, `Komachi 3-grid MP discount failed: got ${quoted.资源消耗.魔力}`);

  // 03 char-komachi-high-score
  ym.当前资源.魔力 = 10;
  ym.当前资源.专注值 = 10;
  ym.冷却['skill-yumiko-gilded-fall'] = 2;
  km.当前行动点 = 6;
  eng.行动(km.出场称呼, '小町得分很高吧！· 星光加餐', ym.位置, ym.出场称呼);
  assert.equal(ym.当前资源.魔力, 42, 'Relic Komachi 03 should restore +32 MP');
  assert.equal(ym.当前资源.专注值, 32, 'Komachi 03 should restore +22 focus');
  assert.equal(ym.冷却['skill-yumiko-gilded-fall'], 1, 'Komachi 03 should reduce active CD by 1');
  console.log('[PASS] Test 1: 比企谷小町 (同阵营同格/初值3分/3格省蓝/03回蓝回专减CD)');
}

// === Test 2: 三浦优美子 ===
{
  const yumiko = makeChar('char-yumiko', { 列: 2, 行: 4 }, 49, false);
  const ally = makeChar('char-komachi', { 列: 3, 行: 4 }, 49, false);
  const enemy = makeDummy('木桩B', { 列: 5, 行: 4 });
  const eng = makeBattle([yumiko, ally, enemy]);
  const ym = eng._场.单位.find(u => u.档案ID === 'char-yumiko');
  const en = eng._场.单位.find(u => u.出场称呼 === '木桩B');
  assert.equal(ym.yumikoRuby, 1, 'Yumiko starts with 1 ruby');

  // Place skill 2 sigil
  eng._场.当前行动者 = ym.出场称呼;
  ym.当前行动点 = 6; ym.当前资源.魔力 = 200;
  eng.行动(ym.出场称呼, '日冕落印 · 炽焰潜阵', en.位置);
  assert.equal(eng._场.yumikoSigils.length, 1, 'Skill 2 should place 1 sigil');

  // Skill 3 early detonation deals real damage & removes sigil
  const hpBefore = en.当前资源.生命;
  eng.行动(ym.出场称呼, '天坠日冕 · 华金烈焰雨', en.位置);
  assert.equal(eng._场.yumikoSigils.length, 0, 'Skill 3 should detonate and consume sigil');
  assert.ok(en.当前资源.生命 < hpBefore - 300, 'Skill 3 + early detonation must deal heavy real damage');

  // Place sigil again, test Ult A (solar cannon) does NOT detonate or place sigil, shares CD with Ult B
  ym.冷却['skill-yumiko-corona-sigil'] = 0; ym.冷却['日冕落印 · 炽焰潜阵'] = 0;
  eng.行动(ym.出场称呼, '日冕落印 · 炽焰潜阵', en.位置);
  assert.equal(eng._场.yumikoSigils.length, 1);
  ym.当前资源.专注值 = 100; ym.当前行动点 = 6;
  eng.行动(ym.出场称呼, '炽金王冠 · 红宝日冕贯界炮', en.位置, en.出场称呼);
  assert.equal(eng._场.yumikoSigils.length, 1, 'Ult A solar cannon MUST NOT detonate skill 2 sigil');
  assert.equal(ym.冷却['ult-yumiko-flame-rain'], 3, 'Ult A and Ult B must share 3 CD');

  // Test Ult B (flame rain) detonates existing sigil, and places sigil if none exists
  ym.冷却['ult-yumiko-flame-rain'] = 0; ym.冷却['炽金王冠 · 红宝烈焰天雨'] = 0; ym.当前资源.专注值 = 100; ym.当前行动点 = 6;
  eng.行动(ym.出场称呼, '炽金王冠 · 红宝烈焰天雨', en.位置);
  assert.equal(eng._场.yumikoSigils.length, 0, 'Ult B should detonate existing sigil');
  assert.equal(eng._场.yumikoRains.length, 1, 'Ult B should create 2T flame rain');
  ym.冷却['ult-yumiko-flame-rain'] = 0; ym.冷却['炽金王冠 · 红宝烈焰天雨'] = 0; ym.当前资源.专注值 = 100; ym.当前行动点 = 6;
  eng.行动(ym.出场称呼, '炽金王冠 · 红宝烈焰天雨', en.位置);
  assert.equal(eng._场.yumikoSigils.length, 1, 'Ult B should place sigil when none present');
  console.log('[PASS] Test 2: 三浦优美子 (2布印/3提前引爆/大炮不引爆不补印+共用CD/天雨引爆与补印)');
}

// === Test 3: 雪之下雪乃 + 阳乃虚镜联动 + 丽桑卓冰骸 + 移动核弹 ===
{
  const yukino = makeChar('char-yukino', { 列: 2, 行: 4 }, 49, false);
  const haruno = makeChar('char-haruno', { 列: 2, 行: 5 }, 49, false);
  const mob1 = makeDummy('杂兵1', { 列: 6, 行: 4 }, 800);
  const mob2 = makeDummy('杂兵2', { 列: 4, 行: 5 }, 15000);
  const eng = makeBattle([yukino, haruno, mob1, mob2]);
  const yk = eng._场.单位.find(u => u.档案ID === 'char-yukino');
  const hr = eng._场.单位.find(u => u.档案ID === 'char-haruno');
  const m1 = eng._场.单位.find(u => u.出场称呼 === '杂兵1');
  const m2 = eng._场.单位.find(u => u.出场称呼 === '杂兵2');

  // Haruno places mirror at (4,4) right between Yukino (2,4) and mob1 (6,4), adjacent to mob2 (4,5)
  eng._harunoPlaceMirrorAt(hr, { 列: 4, 行: 4 }, 3, true);
  const mirrorCountBefore = eng._场.harunoMirrors.length;
  const targetMirror = eng._场.harunoMirrors.find(m => m.列 === 4 && m.行 === 4);
  assert.ok(targetMirror, 'Mirror at (4,4) should exist');

  const m2HpBefore = m2.当前资源.生命;
  eng._场.当前行动者 = yk.出场称呼;
  yk.当前行动点 = 6; yk.当前资源.魔力 = 200;
  eng.行动(yk.出场称呼, '六花冰弹 · 十字绽裂', m1.位置, m1.出场称呼);

  assert.equal(eng._场.yukinoCrystals.length, 1, 'Yukino projectile should leave 1 Hex Crystal');
  assert.ok(targetMirror.frostedTurns > 0, 'Haruno mirror passed by projectile should become frosted');
  assert.ok(m2.当前资源.生命 < m2HpBefore, 'Haruno mirror MUST echo ice AoE onto adjacent mob2!');

  // Detonate via 03 resonance: Haruno mirror body MUST survive!
  eng.行动(yk.出场称呼, '六花共振 · 冰棱连爆', m2.位置);
  assert.equal(eng._场.yukinoCrystals.length, 0, 'Resonance should consume crystals');
  assert.equal(eng._场.harunoMirrors.length, mirrorCountBefore, 'Resonance MUST NOT destroy Haruno mirror!');
  assert.equal(targetMirror.frostedTurns, 0, 'Resonance clears frosted mark on mirror');

  // Spawn husk & cast Ult A instant-kill into Moving Nuke on non-boss mob2
  eng._yukinoSpawnHusk(yk, { 列: 5, 行: 4 });
  assert.equal(eng._场.yukinoHusks.length, 1);
  yk.当前资源.专注值 = 100; yk.当前行动点 = 6;
  eng.行动(yk.出场称呼, '冰骸灌注 · 绝零冰核', m2.位置, m2.出场称呼);
  assert.equal(m2.当前资源.生命, 0, 'Ult A should instant-kill non-boss target');
  assert.ok(eng._场.yukinoHusks.some(h => h.nuke), 'Killed target should become Moving Cryo Nuke');
  console.log('[PASS] Test 3: 雪之下雪乃 (弹道留冰晶/过阳乃虚镜复刻爆炸/共振不拆镜/冰骸+移动核弹秒杀)');
}

// === Test 4: 海老名姬菜 ===
{
  const ebina = makeChar('char-hina-ebina', { 列: 2, 行: 4 }, 49, false);
  const saki = makeChar('char-saki', { 列: 4, 行: 4 }, 49, false);
  const enemy = makeDummy('木桩C', { 列: 5, 行: 4 });
  const eng = makeBattle([ebina, saki, enemy]);
  const eb = eng._场.单位.find(u => u.档案ID === 'char-hina-ebina');
  const sk = eng._场.单位.find(u => u.档案ID === 'char-saki');
  const en = eng._场.单位.find(u => u.出场称呼 === '木桩C');
  assert.ok(eb.ebinaPair.includes(sk.出场称呼), 'Ebina should auto-bind top ally into pair');

  // Partner attacks enemy -> Ebina triggers 绯羽批注 real follow-up damage & 旁注弱点
  eng._场.当前行动者 = sk.出场称呼;
  sk.当前行动点 = 6;
  eng.行动(sk.出场称呼, '普通武器攻击', en.位置, en.出场称呼);
  assert.ok(en.状态.some(st => st.名称 === '旁注弱点'), 'Ebina partner attack must trigger 绯羽批注 + 旁注弱点');
  console.log('[PASS] Test 4: 海老名姬菜 (双搭档自动绑定/绯羽批注真实追击与弱点标记)');
}

console.log('ALL OREGAIRU9 REAL ENGINE REGRESSIONS PASSED!');

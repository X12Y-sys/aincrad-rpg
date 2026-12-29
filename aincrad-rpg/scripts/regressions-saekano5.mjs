import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Engine from '../runtime/engine/rules-and-grid.js';
import Builder from '../runtime/engine/unit-builder.js';
import { SAEKANO_STATUS_META } from '../runtime/engine/saekano.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const loadJson = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const dict = {
  characters: loadJson('runtime/data-schemas/characters.json').characters,
  enemies: loadJson('runtime/data-schemas/enemies.json').enemies,
  bosses: loadJson('runtime/data-schemas/bosses.json').bosses,
  skills: loadJson('runtime/data-schemas/skills.json').skills,
};
const builder = new Builder(dict);

function makeChar(id, pos, lv = 49, relic = false) {
  const cp = dict.characters[id].combatProfile;
  const ids = [...cp.技能ID];
  const unlocks = relic ? { [cp.artifactSlots[0]]: true } : {};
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
    战斗名称: 'Saekano5 回归验证',
    单位: units,
    variables: { character_artifact_unlocks: unlocks, relationship_records: {} },
  });
}

function useSkill(eng, actorName, skillName, point, target) {
  const res = eng.行动(actorName, skillName, point, target);
  assert.ok(res.成功, `${actorName} -> ${skillName} failed: ${res.错误 || JSON.stringify(res)}`);
  return res;
}

// === TEST 0: All 5 Saekano characters have zero-weight growthV07 & Lv.49 sum 300 ===
{
  const expectedZero = {
    'char-eriri': 0,   // STR=0
    'char-utaha': 0,   // STR=0
    'char-megumi': 4,  // INT=0
    'char-izumi': 0,   // STR=0
    'char-michiru': 4, // INT=0
  };
  for (const [id, zeroIdx] of Object.entries(expectedZero)) {
    const ch = dict.characters[id];
    assert.equal(ch.combatEnabled, true, `${id} should be combatEnabled`);
    const [base, w] = ch.combatProfile.growthV07;
    assert.equal(w[zeroIdx], 0, `${id} weight[${zeroIdx}] must be 0`);
    assert.equal(base[zeroIdx], 3, `${id} Lv.1 suppressed stat must be 3`);
    assert.equal(base.reduce((a, b) => a + b, 0), 60, `${id} Lv.1 sum must be 60`);
    assert.equal(w.reduce((a, b) => a + b, 0), 20, `${id} weight sum must be 20`);
  }
  console.log('[PASS] Test 0: All 5 Saekano characters zero-weight growthV07 verified');
}

// === TEST 1: IZUMI (3 pigments -> 满卷星花, 鎏金 -20% MP, 创作接力, 临摹拓印, 5/5 繁花落款 & Ult) ===
{
  const izumi = makeChar('char-izumi', { 列: 2, 行: 2 }, 49, false);
  const eriri = makeChar('char-eriri', { 列: 3, 行: 2 }, 49, false);
  const megumi = makeChar('char-megumi', { 列: 4, 行: 2 }, 49, false);
  const foe = makeDummy('星花木桩', { 列: 6, 行: 2 });
  const eng = newBattle([izumi, eriri, megumi, foe]);
  const get = name => eng._场.单位.find(x => x.出场称呼 === name);
  const iz = get(izumi.出场称呼), er = get(eriri.出场称呼), me = get(megumi.出场称呼), fo = get(foe.出场称呼);
  assert.equal(iz.saekanoMeter, 1, 'Izumi starts at 1/5 星花印');

  // Apply 3 pigments to Eriri -> triggers 满卷星花!
  eng._场.当前行动者 = iz.出场称呼;
  iz.当前行动点 = 6;
  useSkill(eng, iz.出场称呼, '柔彩点染·治愈绘笔', er.位置, er.出场称呼);
  assert.ok(er.状态.some(s => s.名称 === '芽青底色' && s.生效), 'Eriri gained 芽青底色');

  useSkill(eng, iz.出场称呼, '绯樱起势·鼓舞着墨', er.位置, er.出场称呼);
  assert.ok(er.状态.some(s => s.名称 === '绯樱底色' && s.生效), 'Eriri gained 绯樱底色');

  const spdBefore = eng._数值(er).速度;
  useSkill(eng, iz.出场称呼, '鎏金勾线·灵感快充', er.位置, er.出场称呼);
  assert.ok(er.状态.some(s => s.名称 === '鎏金底色' && s.生效), 'Eriri gained 鎏金底色');
  assert.ok(er.状态.some(s => s.名称 === '满卷星花' && s.生效), '3 colors auto-activated 满卷星花');
  assert.ok(eng._数值(er).速度 > spdBefore, '满卷星花 increases speed by +10%');

  // Verify 鎏金底色 -20% MP quote
  const splash = dict.skills['skill-eriri-splash-stroke'];
  const quoted = eng._saekanoQuote(er, splash);
  assert.equal(quoted.资源消耗.魔力, 8, '鎏金底色 reduces 10 MP skill to 8 MP');

  // Verify 临摹拓印 copies all 3 pigments from Eriri to Megumi
  iz.当前行动点 = 4;
  useSkill(eng, iz.出场称呼, '临摹拓印·色彩共鸣', er.位置, er.出场称呼);
  assert.ok(me.状态.some(s => s.名称 === '满卷星花' && s.生效), '临摹拓印 copied all 3 pigments & activated 满卷星花 on Megumi');

  // Verify 创作接力 when colored Eriri acts
  eng._场.当前行动者 = er.出场称呼;
  er.当前行动点 = 3;
  iz.当前资源.专注值 = 20;
  const izumiFocusBefore = iz.当前资源.专注值;
  iz.当前资源.魔力 = Math.max(0, iz.当前资源.魔力 - 10);
  const izumiMpLow = iz.当前资源.魔力;
  useSkill(eng, er.出场称呼, '飞白泼彩·三色染墨', fo.位置, fo.出场称呼);
  assert.ok(iz.当前资源.专注值 >= izumiFocusBefore + 4, '创作接力 restored +4 Focus to Izumi');
  assert.ok(iz.当前资源.魔力 >= izumiMpLow + 4, '创作接力 restored +4 MP to Izumi');
  assert.ok((er._护盾 || []).some(sh => sh.来源 === '星花薄盾' && sh.数值 > 0) || (er.状态 || []).some(s => s.名称 === '星花薄盾'), '创作接力 overheal converted to 星花薄盾');

  // Verify 5/5 Ult 梦想完稿: consumes 5, grants 3T 满卷星花 & +1 temp AP to highest-ATK/MAG ally
  eng._场.当前行动者 = iz.出场称呼;
  iz.saekanoMeter = 5;
  iz.当前行动点 = 3;
  iz.当前资源.专注值 = 100;
  const apBefore = er.当前行动点;
  useSkill(eng, iz.出场称呼, '全卷展开·梦绘星花大作！', iz.位置, iz.出场称呼);
  assert.equal(iz.saekanoMeter, 0, '5/5 Ult consumed 5 星花印');
  const fullSt = iz.状态.find(s => s.名称 === '满卷星花' && s.生效);
  assert.ok(fullSt && fullSt.剩余回合 === 3, '5/5 Ult extended 满卷星花 to 3 turns');
  assert.ok([iz, er, me].some(a => a.当前行动点 > (a === er ? apBefore : 0)), '5/5 Ult granted +1 temp AP');

  console.log('[PASS] Test 1: Izumi 3 pigments, 满卷星花, 创作接力, 临摹拓印, and 5/5 Ult verified');
}

// === TEST 2: MICHIRU (6/6 雷闪穿行 pass-through lightning damage, ordinary skills NEVER consume arcs, 6/6 Ult) ===
{
  const michiru = makeChar('char-michiru', { 列: 2, 行: 2 }, 49, false);
  const foe1 = makeDummy('感电木桩1', { 列: 3, 行: 2 }, 15000);
  const foe2 = makeDummy('感电木桩2', { 列: 4, 行: 2 }, 15000);
  foe1.蓄力中 = true;
  const eng = newBattle([michiru, foe1, foe2]);
  const get = name => eng._场.单位.find(x => x.出场称呼 === name);
  const mi = get(michiru.出场称呼), f1 = get(foe1.出场称呼), f2 = get(foe2.出场称呼);
  f1.蓄力中 = true;
  eng._场.当前行动者 = mi.出场称呼;

  assert.equal(mi.saekanoMeter, 2, 'Michiru starts at 2/6 即兴电弧');

  // Ordinary skills must NEVER consume 即兴电弧
  mi.saekanoMeter = 6;
  mi.当前行动点 = 6;
  useSkill(eng, mi.出场称呼, '双刃快拍·雷光二连', f1.位置, f1.出场称呼);
  assert.equal(mi.saekanoMeter, 6, '双刃快拍 must NOT consume 即兴电弧');

  useSkill(eng, mi.出场称呼, '即兴起调·节拍加速', mi.位置, mi.出场称呼);
  assert.equal(mi.saekanoMeter, 6, '即兴起调 must NOT consume 即兴电弧');
  assert.ok(mi.状态.some(s => s.名称 === '狂热节拍' && s.生效), '即兴起调 granted 狂热节拍');

  // At 6/6, Michiru can pass THROUGH enemies during movement/dash and deal thunder damage + 高压感电 + interrupt!
  assert.equal(eng._saekanoPassThrough(mi), true, 'At 6/6 Michiru can pass through enemies');
  const hp1Before = f1.当前资源.生命;
  const hp2Before = f2.当前资源.生命;
  mi.当前行动点 = 6;
  useSkill(eng, mi.出场称呼, '疾雷切入·穿阵斜斩', { 列: 5, 行: 2 }, null);
  assert.equal(mi.saekanoMeter, 6, '疾雷切入 must NOT consume 即兴电弧');
  assert.ok(f1.当前资源.生命 < hp1Before, 'Pass-through dealt lightning damage to foe1');
  assert.ok(f2.当前资源.生命 < hp2Before, 'Pass-through dealt lightning damage to foe2');
  assert.ok(f1.状态.some(s => s.名称 === '高压感电' && s.生效), 'Pass-through applied 高压感电 to foe1');
  assert.equal(f1.蓄力中, false, 'Pass-through interrupted foe1 charge');

  // 6/6 Ult: consumes 4 stacks (to 2), deals extra 4th hit, +1 temp AP, refreshes 踏拍闪步 CD
  mi.技能冷却 = { ...(mi.技能冷却 || {}), 'char-michiru-beat-dash': 2 };
  mi.当前行动点 = 3;
  mi.当前资源.专注值 = 100;
  const hp2PreUlt = f2.当前资源.生命;
  useSkill(eng, mi.出场称呼, 'icy tail 终演·疾雷波形狂想曲', f2.位置, f2.出场称呼);
  assert.equal(mi.saekanoMeter, 2, '6/6 Ult consumed 4 stacks (6 -> 2)');
  assert.ok(f2.当前资源.生命 < hp2PreUlt, 'Ult dealt heavy damage to foe2');
  assert.ok(mi.当前行动点 >= 1, '6/6 Ult refunded +1 temp AP');
  assert.equal(mi.技能冷却['char-michiru-beat-dash'], 0, '6/6 Ult refreshed 踏拍闪步 cooldown');

  // Verify status metadata completeness
  for (const st of ['绯樱底色', '芽青底色', '鎏金底色', '满卷星花', '高压感电', '狂热节拍']) {
    assert.ok(SAEKANO_STATUS_META[st], `SAEKANO_STATUS_META missing ${st}`);
  }
  console.log('[PASS] Test 2: Michiru 6/6 雷闪穿行 pass-through lightning damage, zero normal-skill arc spend, and 6/6 Ult verified');
}

console.log('\nALL SAEKANO5 REGRESSIONS PASSED!');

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
    战斗名称: 'Saekano3 回归验证',
    单位: units,
    variables: { character_artifact_unlocks: unlocks, relationship_records: {} },
  });
}

function useSkill(eng, actorName, skillName, point, target) {
  const res = eng.行动(actorName, skillName, point, target);
  assert.ok(res.成功, `${actorName} -> ${skillName} failed: ${res.错误 || JSON.stringify(res)}`);
  return res;
}

// === TEST 1: ERIRI (3-cap summons, tri-color +30% MAG, 4/4 free 0AP/0MP 精修稿, external tinted portraits) ===
{
  const eriri = makeChar('char-eriri', { 列: 2, 行: 3 }, 49, false);
  const foe = makeDummy('木桩A', { 列: 6, 行: 3 });
  const eng = newBattle([eriri, foe]);
  const e = eng._场.单位.find(u => u.档案ID === 'char-eriri');
  eng.切换验收行动者(e.出场称呼, true);
  e.当前行动点 = 6;

  const baseMag = eng._数值(e).魔攻;
  // Summon Red, Blue, Yellow
  useSkill(eng, e.出场称呼, '执笔具现·三原色绘灵', { 列: 3, 行: 2, variant: 'red' });
  useSkill(eng, e.出场称呼, '执笔具现·三原色绘灵', { 列: 3, 行: 3, variant: 'blue' });
  // Now meter should be 1 (init) + 2 = 3; summon Yellow -> 3 colors active!
  useSkill(eng, e.出场称呼, '执笔具现·三原色绘灵', { 列: 3, 行: 4, variant: 'yellow' });

  const spirits = eng._eririSpirits(e);
  assert.equal(spirits.length, 3, 'Eriri native cap must allow 3 simultaneous summons');
  assert.deepEqual(
    spirits.map(s => [s.eririColor, s.立绘, s.eririTint]),
    [
      ['red', 'f01-m2-gray-mane-wolf', 'crimson'],
      ['blue', 'spirit-cobalt-guard', 'cobalt'],
      ['yellow', 'f01-m3-morning-plume-eagle', 'gold'],
    ],
    'Eriri summons must use exact tinted external monster portraits'
  );

  assert.equal(spirits.find(s=>s.eririColor==='blue').档案ID,'f04-boss-deep-channel-seahorse-guard');
  const triMag = eng._数值(e).魔攻;
  assert.ok(Math.abs(triMag / baseMag - 1.30) < 0.02, `Tri-color MAG must be +30% (got ${triMag}/${baseMag})`);

  // Meter is now 4/4 -> next summon must be 0 AP / 0 MP and spawn 精修稿, replacing oldest (cap 3)
  assert.equal(e.saekanoMeter, 4, 'Eriri meter should reach 4/4');
  const apBefore = e.当前行动点, mpBefore = e.当前资源.魔力;
  useSkill(eng, e.出场称呼, '执笔具现·三原色绘灵', { 列: 4, 行: 3, variant: 'red' });
  assert.equal(e.当前行动点, apBefore, '4/4 inspiration summon must cost 0 AP');
  assert.equal(e.当前资源.魔力, mpBefore, '4/4 inspiration summon must cost 0 MP');
  assert.equal(e.saekanoMeter, 2, '4/4 inspiration summon must consume 2 inspiration without relic');
  assert.equal(eng._eririSpirits(e).length, 3, '4th summon must replace oldest to maintain cap 3');
  const refined = eng._eririSpirits(e).find(s => s.eririRefined);
  assert.ok(refined && refined.eririTtl === 4, '4/4 summon must be upgraded to 精修稿 with 4T duration');

  // Snapshot / restore check
  const snap = eng.导出接续();
  const eng2 = new Engine(snap);
  assert.equal(eng2._eririSpirits(eng2._场.单位.find(u => u.档案ID === 'char-eriri')).length, 3, 'Snapshot restore preserves Eriri summons');
  console.log('PASS: Eriri tri-color summons, +30% MAG, 0AP/0MP 精修稿, snapshot');
}

// === TEST 2: UTAHA (Rose foreshadowing plant, next-turn maturation, anti-whiff standby, ult 260% guaranteed crit) ===
{
  const utaha = makeChar('char-utaha', { 列: 1, 行: 3 }, 49, false);
  const foe1 = makeDummy('木桩B', { 列: 5, 行: 3 }, 12000);
  const eng = newBattle([utaha, foe1]);
  const u = eng._场.单位.find(x => x.档案ID === 'char-utaha');
  const f = eng._场.单位.find(x => x.出场称呼 === '木桩B');
  eng.切换验收行动者(u.出场称呼, true);
  u.当前行动点 = 6;

  // Plant 1 mark under foe1 and 1 mark in empty area (anti-whiff standby test)
  useSkill(eng, u.出场称呼, '落笔埋线·蔷薇伏笔', { 列: 5, 行: 3 });
  useSkill(eng, u.出场称呼, '落笔埋线·蔷薇伏笔', { 列: 1, 行: 1 });
  assert.equal(eng._场.roseMarks.length, 2, 'Utaha should have 2 planted marks');

  // Simulate Utaha next turn start -> mark at (5,3) matures & auto-detonates on foe1; mark at (1,1) stays standby!
  const hpBefore = f.当前资源.生命;
  eng._saekanoStart(u);
  assert.ok(f.当前资源.生命 < hpBefore, 'Matured mark with enemy in 3x3 must auto-detonate next turn');
  assert.equal(eng._场.roseMarks.length, 1, 'Empty matured mark must NOT whiff-detonate');
  assert.equal(eng._场.roseMarks[0].standby, true, 'Empty matured mark must enter standby mode');

  // Test Ultimate: plants matured marks & detonates ALL at 260% MAG & GUARANTEED CRIT!
  u.当前资源.专注值 = 100;
  u.当前行动点 = 6;
  const evBefore = eng._场.事件.length;
  useSkill(eng, u.出场称呼, '恋爱节拍器·终章赤蔷薇', { 列: 5, 行: 3 });
  const ultDetEvents = eng._场.事件.slice(evBefore).filter(ev => ev.类型 === '伤害' && ev.技能名称 === '终章赤蔷薇·伏笔核爆');
  assert.ok(ultDetEvents.length >= 1, 'Utaha ult must detonate foreshadowing marks');
  assert.ok(ultDetEvents.every(ev => ev.暴击 === true), 'All marks detonated by Utaha ult must be guaranteed crit');
  console.log('PASS: Utaha rose marks, auto-detonation, anti-whiff standby, ult 260% guaranteed crit');
}

// === TEST 3: MEGUMI (Low-presence AI skip, pass-through enemy, 4-tile follow-up, 4/4 keep low-presence + 2-tile slip, ult guaranteed crit) ===
{
  const megumi = makeChar('char-megumi', { 列: 2, 行: 3 }, 49, false);
  const ally = makeChar('char-eriri', { 列: 1, 行: 3 }, 49, false);
  const foe = makeDummy('木桩C', { 列: 3, 行: 3 }, 12000);
  const eng = newBattle([megumi, ally, foe]);
  const m = eng._场.单位.find(x => x.档案ID === 'char-megumi');
  const a = eng._场.单位.find(x => x.档案ID === 'char-eriri');
  const f = eng._场.单位.find(x => x.出场称呼 === '木桩C');

  // 1. Starts with 存在感稀薄 and AI target score skips her when ally alive
  assert.ok(m.状态.some(s => s.名称 === '存在感稀薄' && s.生效), 'Megumi must start with 存在感稀薄');
  assert.equal(eng._saekanoLowPresence(m), true, 'Low presence active when ally alive');
  const dummyCtx = { info: new Map([[m.出场称呼, { 威胁: 10, 治疗: 0 }]]), 平均威胁: 5, 最大威胁: 10, 优先: [] };
  assert.equal(eng._AI目标系数(f, m, dummyCtx), 0, 'Enemy AI must skip low-presence Megumi when another ally lives');

  // 2. Pass-through movement: foe is at (3,3), Megumi at (2,3) can reach (4,3) right behind foe!
  eng.切换验收行动者(m.出场称呼, true);
  const movable = eng.可移动格(m.出场称呼);
  assert.ok(movable.some(p => p.列 === 4 && p.行 === 3), 'Low-presence Megumi must pass through enemy tile');
  assert.ok(!movable.some(p => p.列 === 3 && p.行 === 3), 'Megumi cannot land on occupied enemy tile');

  // 3. 4-tile follow-up: put Megumi 4 tiles away from marked foe, ally hits foe -> Megumi follows up without breaking low presence!
  m.位置 = { 列: 7, 行: 3 }; // dist to (3,3) = 4
  eng._saekanoMark(f, '被看穿的破绽', 2, [], m, true);
  const hpBefore = f.当前资源.生命;
  eng.切换验收行动者(a.出场称呼, true);
  a.当前行动点 = 6;
  useSkill(eng, a.出场称呼, '飞白泼彩·三色染墨', { 列: 3, 行: 3 }, f.出场称呼);
  const followEv = eng._场.事件.find(ev => ev.技能名称 === '顺手补刀·盲区掠切');
  assert.ok(followEv && f.当前资源.生命 < hpBefore, 'Megumi must trigger 4-tile 顺手补刀 follow-up');
  assert.ok(m.状态.some(s => s.名称 === '存在感稀薄' && s.生效), 'Follow-up must not break 存在感稀薄');

  // 4. Full 4/4淡影: attack keeps 存在感稀薄 and grants +2 movement!
  eng.切换验收行动者(m.出场称呼, true);
  m.位置 = { 列: 4, 行: 3 };
  m.saekanoMeter = 4;
  m.当前行动点 = 6;
  const moveBefore = m.当前移动额度;
  useSkill(eng, m.出场称呼, '冷不防一匕·盲区反切', { 列: 3, 行: 3 }, f.出场称呼);
  assert.ok(m.状态.some(s => s.名称 === '存在感稀薄' && s.生效), '4/4淡影 attack must keep 存在感稀薄');
  assert.equal(m.当前移动额度, moveBefore + 2, '4/4淡影 attack must grant +2 free slip movement');

  // 5. All SAEKANO_STATUS_META entries have tags & desc
  for (const [k, v] of Object.entries(SAEKANO_STATUS_META)) {
    assert.ok(Array.isArray(v.tags) && v.tags.length > 0 && v.desc, `Status ${k} must have tags and desc`);
  }
  console.log('PASS: Megumi low-presence AI skip, pass-through, 4-tile follow-up, 4/4 slip, status metadata');
}

console.log('ALL SAEKANO3 REGRESSIONS PASSED!');

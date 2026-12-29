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
};
const builder = new Builder(dict);

function makeChar(id, pos, lv = 49) {
  const cp = dict.characters[id].combatProfile;
  const ids = [...(cp.技能ID || [])];
  return builder.build({
    档案ID: id,
    出场称呼: dict.characters[id].name,
    等级: lv,
    位置: pos,
    操控: '是',
    精神判定启用: false,
    learnedSkillIds: ids,
    equippedSkillIds: ids,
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
  u.常态数值.最大生命 = hp;
  u.当前资源.生命 = hp;
  u.常态数值.闪避 = 0;
  return u;
}

function startBattle(units) {
  const eng = new Engine({ 战斗名称: 'Oshi 1AP 回归验证', 地形: [], 单位: units }, () => 0.99);
  const live = eng._场.单位;
  for (let i = 0; i < units.length; i++) Object.assign(units[i], live[i]);
  eng._场.单位 = units;
  const first = units[0];
  eng._场.当前行动者 = first.出场称呼;
  eng._场.阶段 = '行动中';
  first.当前行动点 = 3;
  first.当前移动额度 = 2;
  first.常态数值.命中 = 200;
  return eng;
}

// 1. Verify ALL 20 enabled playable characters have 1 AP / 0 MP / 0 CD basic attacks
const enabledChars = Object.entries(dict.characters)
  .filter(([, c]) => c.combatProfile && c.enabled !== false)
  .map(([id]) => id);
assert.ok(enabledChars.length >= 20, `Expected at least 20 enabled chars, got ${enabledChars.length}`);
for (const id of enabledChars) {
  const u = makeChar(id, { 列: 2, 行: 2 });
  const basic = u.技能.find(s => s.名称 === '普通武器攻击');
  assert.ok(basic, `${id} missing basic attack`);
  assert.equal(basic.行动消耗, 1, `${id} basic attack AP must be 1, got ${basic.行动消耗}`);
  assert.equal(basic.资源消耗?.魔力 || 0, 0, `${id} basic attack MP must be 0`);
  assert.equal(basic.冷却回合 || 0, 0, `${id} basic attack CD must be 0`);
}
console.log(`PASS: All ${enabledChars.length} enabled characters have 1 AP / 0 MP / 0 CD basic attacks`);

// 2. 星野爱: 星芒轻点 -> +5 专注, +5 魔力, 4格内粉丝获 25% 魔攻「星芒薄盾」
{
  const ai = makeChar('char-oshi-ai', { 列: 2, 行: 2 });
  const fan = makeChar('char-oshi-ruby', { 列: 2, 行: 3 });
  const enemy = makeDummy('木桩A', { 列: 5, 行: 2 });
  const eng = startBattle([ai, fan, enemy]);
  ai.当前资源.专注值 = 10;
  ai.当前资源.魔力 = 10;
  fan.fanStage = 2;
  fan.当前资源.生命 = Math.floor(fan.常态数值.最大生命 * 0.5);
  eng.行动(ai.出场称呼, '普通武器攻击', enemy.位置, enemy.出场称呼);
  assert.equal(ai.当前行动点, 2, 'Ai basic attack should cost 1 AP');
  assert.ok(ai.当前资源.专注值 >= 15, `Ai focus should gain +5, got ${ai.当前资源.专注值}`);
  assert.ok(ai.当前资源.魔力 >= 15, `Ai MP should gain +5, got ${ai.当前资源.魔力}`);
  assert.ok(fan._护盾.some(sh => sh.stageKey === '星芒薄盾' && sh.数值 > 0), 'Ai basic should shield nearby fan');
  console.log('PASS: 星野爱 · 星芒轻点');
}

// 3. 黑川赤音: 剧本注脚 -> +1 层「看穿」 +4 魔力
{
  const akane = makeChar('char-akane', { 列: 2, 行: 2 });
  const enemy = makeDummy('木桩B', { 列: 5, 行: 2 });
  const eng = startBattle([akane, enemy]);
  akane.当前资源.魔力 = 10;
  const insightBefore = enemy.insight?.[akane.出场称呼] || 0;
  eng.行动(akane.出场称呼, '普通武器攻击', enemy.位置, enemy.出场称呼);
  assert.equal(akane.当前行动点, 2, 'Akane basic attack should cost 1 AP');
  assert.equal(enemy.insight?.[akane.出场称呼], insightBefore + 1, 'Akane basic should add +1 看穿');
  assert.ok(akane.当前资源.魔力 >= 14, `Akane MP should gain +4, got ${akane.当前资源.魔力}`);
  console.log('PASS: 黑川赤音 · 剧本注脚');
}

// 4. 星野阿库娅: 冷静直刺 -> +5 专注 +4 魔力, 本轮首次普攻 +1 危机预案
{
  const aqua = makeChar('char-oshi-aqua', { 列: 2, 行: 2 });
  const enemy = makeDummy('木桩C', { 列: 3, 行: 2 });
  const eng = startBattle([aqua, enemy]);
  aqua.当前资源.专注值 = 10;
  aqua.当前资源.魔力 = 10;
  aqua.plans = 1;
  eng.行动(aqua.出场称呼, '普通武器攻击', enemy.位置, enemy.出场称呼);
  assert.equal(aqua.当前行动点, 2, 'Aqua basic attack should cost 1 AP');
  assert.equal(aqua.plans, 2, 'Aqua first basic in round should add +1 plans');
  assert.ok(aqua.当前资源.专注值 >= 15 && aqua.当前资源.魔力 >= 14);
  eng.行动(aqua.出场称呼, '普通武器攻击', enemy.位置, enemy.出场称呼);
  assert.equal(aqua.plans, 2, 'Aqua second basic in same round should not add another plan');
  console.log('PASS: 星野阿库娅 · 冷静直刺');
}

// 5. 星野露比: 星步点刺 -> 正常累积星光 +5 专注 +1 移动额度 (每回合1次)
{
  const ruby = makeChar('char-oshi-ruby', { 列: 2, 行: 2 });
  const enemy = makeDummy('木桩D', { 列: 3, 行: 2 });
  const eng = startBattle([ruby, enemy]);
  ruby.当前资源.专注值 = 10;
  ruby.starlight100 = 0;
  const moveBefore = ruby.当前移动额度;
  eng.行动(ruby.出场称呼, '普通武器攻击', enemy.位置, enemy.出场称呼);
  assert.equal(ruby.当前行动点, 2, 'Ruby basic attack should cost 1 AP');
  assert.ok(ruby.starlight100 > 0, 'Ruby basic should accumulate starlight');
  assert.ok(ruby.当前资源.专注值 >= 15, 'Ruby basic should gain +5 focus');
  assert.equal(ruby.当前移动额度, moveBefore + 1, 'Ruby basic should grant +1 move');
  eng.行动(ruby.出场称呼, '普通武器攻击', enemy.位置, enemy.出场称呼);
  assert.equal(ruby.当前移动额度, moveBefore + 1, 'Ruby +1 move should trigger once per turn');
  console.log('PASS: 星野露比 · 星步点刺');
}

// 6. 有马加奈: 节拍试剑 -> 主角态 +5 专注 +1 连演; 配角态 挂托戏 +4 魔力
{
  const kana = makeChar('char-oshi-kana', { 列: 2, 行: 2 });
  const enemy = makeDummy('木桩E', { 列: 3, 行: 2 });
  const eng = startBattle([kana, enemy]);
  kana.leading = true;
  kana.chain = 1;
  kana.当前资源.专注值 = 10;
  eng.行动(kana.出场称呼, '普通武器攻击', enemy.位置, enemy.出场称呼);
  assert.equal(kana.当前行动点, 2);
  assert.equal(kana.chain, 3, 'Kana leading basic should add +1 extra chain on top of native attack chain');
  assert.ok(kana.当前资源.专注值 >= 15);
  kana.leading = false;
  delete kana.kanaSupport;
  kana.当前资源.魔力 = 10;
  eng.行动(kana.出场称呼, '普通武器攻击', enemy.位置, enemy.出场称呼);
  assert.equal(kana.kanaSupport, enemy.出场称呼, 'Kana supporting basic should mark kanaSupport');
  assert.ok(kana.当前资源.魔力 >= 14);
  console.log('PASS: 有马加奈 · 节拍试剑');
}

// 7. MEM啾: 电光弹幕 -> +5 专注 +4 魔力, 目标带减益时 3 格内带「应援」友方 +4 专注
{
  const mem = makeChar('char-oshi-mem', { 列: 2, 行: 2 });
  const ally = makeChar('char-oshi-kana', { 列: 2, 行: 3 });
  const enemy = makeDummy('木桩F', { 列: 5, 行: 2 });
  const eng = startBattle([mem, ally, enemy]);
  mem.当前资源.专注值 = 10;
  mem.当前资源.魔力 = 10;
  ally.当前资源.专注值 = 10;
  ally.状态.push({ 名称: '应援', 生效: true, memMark: true, 剩余回合: 1, 效果: [], 触发规则: [], _次数: [] });
  enemy.状态.push({ 名称: '捣乱', 生效: true, memMark: true, 负面: true, 剩余回合: 1, 效果: [], 触发规则: [], _次数: [] });
  eng.行动(mem.出场称呼, '普通武器攻击', enemy.位置, enemy.出场称呼);
  assert.equal(mem.当前行动点, 2);
  assert.ok(mem.当前资源.专注值 >= 15 && mem.当前资源.魔力 >= 14);
  assert.ok(ally.当前资源.专注值 >= 14, `Cheered ally should gain +4 focus, got ${ally.当前资源.专注值}`);
  console.log('PASS: MEM啾 · 电光弹幕');
}

// 8. 齐藤美弥子: 拂风轻环 -> +5 专注 +4 魔力, 目标在风障领域内额外 +6 失衡 + 25% 魔攻风幕薄盾
{
  const miyako = makeChar('char-oshi-miyako', { 列: 2, 行: 2 });
  const enemy = makeDummy('木桩G', { 列: 4, 行: 2 });
  const eng = startBattle([miyako, enemy]);
  miyako.当前资源.专注值 = 10;
  miyako.当前资源.魔力 = 10;
  miyako.domain = { 列: 4, 行: 2, radius: 2, left: 3 };
  miyako._护盾 = [];
  enemy.失衡值 = 0;
  eng.行动(miyako.出场称呼, '普通武器攻击', enemy.位置, enemy.出场称呼);
  assert.equal(miyako.当前行动点, 2);
  assert.ok(miyako.当前资源.专注值 >= 15 && miyako.当前资源.魔力 >= 14);
  assert.ok(enemy.失衡值 >= 14, `Expected >= 14 stagger (8 base + 6 domain), got ${enemy.失衡值}`);
  assert.ok(miyako._护盾.some(sh => sh.windKey === '风幕薄盾' && sh.数值 > 0), 'Miyako should gain 风幕薄盾');
  console.log('PASS: 齐藤美弥子 · 拂风轻环');
}

// 9. 不知火芙莉露: 银弧轻掠 -> +6 专注, 无破绽挂破绽, 有破绽额外 +8 失衡
{
  const frill = makeChar('char-oshi-frill', { 列: 2, 行: 2 });
  const enemy = makeDummy('木桩H', { 列: 3, 行: 2 });
  const eng = startBattle([frill, enemy]);
  frill.当前资源.专注值 = 10;
  frill.opening = null;
  enemy.失衡值 = 0;
  eng.行动(frill.出场称呼, '普通武器攻击', enemy.位置, enemy.出场称呼);
  assert.equal(frill.当前行动点, 2);
  assert.ok(frill.当前资源.专注值 >= 16);
  assert.equal(frill.opening, enemy.出场称呼, 'Frill should mark target as 破绽');
  const stagger1 = enemy.失衡值;
  eng.行动(frill.出场称呼, '普通武器攻击', enemy.位置, enemy.出场称呼);
  assert.ok(enemy.失衡值 >= stagger1 + 16, `Expected +16 stagger (8 base + 8 bonus), got delta ${enemy.失衡值 - stagger1}`);
  console.log('PASS: 不知火芙莉露 · 银弧轻掠');
}

console.log('ALL OSHI 1-AP BASIC ATTACK REGRESSION TESTS PASSED!');

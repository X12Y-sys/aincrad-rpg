// node --experimental-global-webcrypto scripts/regressions-exp60.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readMeter, renderMeter} from '../runtime/ui/resource-hud.js';
import Builder from '../runtime/engine/unit-builder.js';
import Engine from '../runtime/engine/rules-and-grid.js';

const dict = Object.fromEntries(['characters','skills','enemies','bosses','statuses'].map(key => [
  key, JSON.parse(fs.readFileSync(new URL('../runtime/data-schemas/'+key+'.json', import.meta.url)))[key]
]));
const builder = new Builder(dict);
const chars = Object.values(dict.characters).filter(c => c.combatEnabled);
assert.equal(chars.length, 66, `Expected 66 enabled chars, got ${chars.length}`);
assert.equal(Object.keys(dict.characters).length, 68, 'Expected 68 total chars after DD4 removal');
for (const dd of ['char-gbc-hina', 'char-nana', 'char-rin', 'char-ai']) {
  assert.equal(dict.characters[dd], undefined, `${dd} should be removed`);
}

const keys = new Set(), tracks = new Set();
for (const c of chars) {
  const u = builder.build({档案ID: c.id, 出场称呼: c.name, 等级: 49, 操控: '是', 精神判定启用: false, 位置: {列: 2, 行: 4}}, '己方');
  const e = builder.build({档案ID: 'f01-m1-tusker-boar', 等级: 49, 位置: {列: 4, 行: 4}, 出场称呼: '木桩'}, '敌方');
  const engine = new Engine({战斗名称: '66人核验', 单位: [u, e]}, dict);
  const before = engine.导出接续();
  const state = engine.获取状态();
  const m = readMeter(state.单位.find(x => x.档案ID === c.id), state, [], engine);
  assert.ok(m?.name, `Missing HUD meter name for ${c.id}`);
  assert.ok(m.cap > 0 && m.fill >= 0 && m.fill <= 100, `Bad HUD meter values for ${c.id}`);
  keys.add(m.key);
  tracks.add(m.shape);
  const html = renderMeter(m);
  assert.doesNotMatch(html, /NaN|undefined|Infinity/, `Bad HUD HTML for ${c.id}`);
  for (const file of [m.key, 'frame-' + m.frame]) {
    assert.ok(fs.existsSync(new URL('../assets/effects/hud/' + file + '.webp', import.meta.url)), `Missing webp: ${file}`);
  }
  assert.deepEqual(engine.导出接续(), before, `${c.id} readMeter mutated engine`);
}
assert.equal(keys.size, 66, 'Expected 66 unique HUD keys');
assert.equal(tracks.size, 66, 'Expected 66 unique HUD tracks');

// Verify GBC 5-DoT engine mechanics
const nina = builder.build({档案ID: 'char-nina', 出场称呼: '仁菜', 等级: 49, 操控: '是', 精神判定启用: false, 位置: {列: 2, 行: 4}}, '己方');
const tomo = builder.build({档案ID: 'char-tomo', 出场称呼: '智', 等级: 49, 操控: '是', 精神判定启用: false, 位置: {列: 1, 行: 4}}, '己方');
const boar = builder.build({档案ID: 'f01-m1-tusker-boar', 等级: 49, 位置: {列: 3, 行: 4}, 出场称呼: '木桩'}, '敌方');
const eng = new Engine({战斗名称: 'GBC DoT 核验', 单位: [nina, tomo, boar]}, dict);
const uNina = eng._单位('仁菜'), uTomo = eng._单位('智'), uBoar = eng._单位('木桩');
eng._exp31ApplyDot(uBoar, 'dot-nina-scorch', uNina, 2, false);
eng._exp31ApplyDot(uBoar, 'dot-tomo-frost', uTomo, 2, false);
assert.equal(Object.keys(uBoar.gbcDots).length, 2, '2 distinct DoTs coexist without overwriting');
const hpBefore = uBoar.当前资源.生命;
const dmg = eng._exp31TickDots(uBoar, 0.70, false, false);
assert.ok(dmg > 0 && uBoar.当前资源.生命 < hpBefore, 'Detonation deals real HP damage');
assert.equal(uBoar.gbcDots['dot-nina-scorch'].turns, 2, 'Detonation does not consume duration');

// Verify Sakiko chant & Mutsumi mode toggle
const sakiko = builder.build({档案ID: 'char-sakiko', 出场称呼: '祥子', 等级: 49, 操控: '是', 精神判定启用: false, 位置: {列: 2, 行: 4}}, '己方');
const mutsumi = builder.build({档案ID: 'char-mutsumi', 出场称呼: '睦', 等级: 49, 操控: '是', 精神判定启用: false, 位置: {列: 1, 行: 4}}, '己方');
const eng2 = new Engine({战斗名称: 'Ave Mujica 核验', 单位: [sakiko, mutsumi, boar]}, dict);
const uSak = eng2._单位('祥子'), uMut = eng2._单位('睦');
const act=(name,id)=>eng2.行动(name,dict.skills[id].名称,eng2._单位(name).位置,name)
eng2.切换验收行动者('祥子',true)
assert(act('祥子','char-sakiko-crescent-chant').成功);
assert.equal(eng2._单位('祥子').exp31State.chanting,true);
assert.ok(eng2._单位('祥子')._护盾.length);
eng2.切换验收行动者('睦',true);
assert(!act('睦','char-mutsumi-mask-switch').成功);
eng2._单位('睦').exp31State.threads=4;
assert(act('睦','char-mutsumi-mask-switch').成功);
assert.equal(eng2._单位('睦').exp31State.mode,'mortis');
console.log('ALL 66 CHARACTERS (ENGINE + HUD + WEBP + 66 UNIQUE TRACKS + GBC DOT + AVE MUJICA) PASSED!');

import assert from 'node:assert/strict';
import fs from 'node:fs';
import CombatEngine from '../runtime/engine/rules-and-grid.js';
import {createTestBattle,testRoster,testSkillIds} from '../runtime/aincrad/test-battle.js';

const load=k=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+k+'.json'));
const dictionaries=Object.fromEntries(['characters','skills','enemies','statuses','maps','bosses','items'].map(k=>[k,load(k)]));
const registry=load('character-artifacts'),dict=dictionaries.skills.skills;
let skillCount=0;
for(const preset of ['base','upgraded','prepared']){
  const {engine,variables}=createTestBattle(dictionaries,registry,preset);
  const restored=new CombatEngine(engine.导出接续(),dictionaries);
  assert.deepEqual(restored.获取状态(),engine.获取状态());
  for(const [id,name] of testRoster.slice(0,6)){
    const actual=restored._单位(name).技能;
    const expected=testSkillIds(dict,id).filter(k=>!dict[k]?.ordinary);
    assert.deepEqual(actual.filter(x=>x.ordinary).map(x=>x.id),['discipline-'+id.slice(5)]);assert.equal(actual.filter(x=>!x.ordinary).length,expected.length+1);
    assert.deepEqual(new Set(actual.map(s=>s.id).filter(id=>expected.includes(id))),new Set(expected));
    if(preset==='base')skillCount+=expected.length;
  }
  for(const [id,name] of testRoster.slice(6,8)){
    const u=restored._单位(name)
    assert.equal(u.技能.filter(x=>!x.ordinary).length,8);assert.equal(u.技能槽.passive.used,1)
    assert.equal(u.技能槽.active.used,6)
    assert.equal(u.技能.filter(s=>!s.ordinary&&dict[s.id]?.slotCost===1).length,6)
    assert.equal(u.技能槽.innate.used,1)
    assert.equal(id.endsWith('miyako')?u.windPlus:u.edgePlus,preset!=='base')
  }
  assert.equal(Object.keys(variables.character_artifact_unlocks).length>0,preset!=='base');
  if(preset==='prepared'){
    assert.equal(engine._单位('星野露比').starlight100,15000);
    assert.equal(engine._单位('星野阿库娅').plans,4);
  }
  console.log(preset,'八人配装及快照 PASS');
}
assert.equal(skillCount,46); // 44 个主动与 2 个内建机制入口。
const setup=createTestBattle(dictionaries,registry,'prepared').engine;
function action(engine,name,skill,target,extra={}){
  assert(engine.切换验收行动者(name,true).成功);
  const t=engine._单位(target);
  const result=engine.行动(name,skill,{...t.位置,...extra},target);
  assert(result.成功,skill+' '+result.错误);
  return result;
}
for(const variant of ['bloom','zenith']){
  const b=new CombatEngine(setup.导出接续(),dictionaries);
  const result=action(b,'星野露比','超新星绽放',variant === 'bloom' ? '星野露比' : '前排训练靶',{variant});
  assert(result.事件.some(e=>e.类型==='伤害'));
  if(variant==='zenith')assert.equal(result.事件.filter(e=>e.类型==='伤害'&&e.目标==='前排训练靶'&&e.行动者==='星野露比').length,4);
  assert.equal(b._单位('星野露比').starlight100<15000,true);
  console.log('超新星',variant,'PASS');
}
const b=new CombatEngine(setup.导出接续(),dictionaries);
action(b,'黑川赤音','分析','MEM啾');
action(b,'黑川赤音','演绎','黑川赤音');
assert(b._单位('黑川赤音').技能.some(s=>s.演绎来源));
action(b,'黑川赤音','自我诠释','黑川赤音');
assert(b._单位('黑川赤音').技能.some(s=>s.id==='char-akane-solo-finale'));
console.log('分析、演绎、本色演绎、独幕生成 PASS');

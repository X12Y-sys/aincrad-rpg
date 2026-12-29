// node scripts/regressions-hud29.mjs (no browser dependencies)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readMeter,renderMeter} from '../runtime/ui/resource-hud.js';
import Builder from '../runtime/engine/unit-builder.js';
import Engine from '../runtime/engine/rules-and-grid.js';
const dict = Object.fromEntries(['characters','skills','enemies','bosses','statuses'].map(key=>[key,JSON.parse(fs.readFileSync(new URL('../runtime/data-schemas/'+key+'.json',import.meta.url)))[key]]));
const builder=new Builder(dict);
const chars=Object.values(dict.characters).filter(c=>c.combatEnabled);
assert.equal(chars.length,66);
const keys=new Set(), tracks=new Set();
function setup(c,flags={}){
  const u=builder.build({档案ID:c.id,出场称呼:c.name,等级:49,操控:'是',精神判定启用:false,位置:{列:2,行:4},characterArtifactUnlocks:flags},'己方');
  const e=builder.build({档案ID:'f01-m1-tusker-boar',等级:49,位置:{列:6,行:4},出场称呼:'木桩'},'敌方');
  return new Engine({战斗名称:'HUD',单位:[u,e]},dict);
}
for(const c of chars){
  const engine=setup(c), before=engine.导出接续(),state=engine.获取状态();
  const m=readMeter(state.单位.find(x=>x.档案ID===c.id),state,[],engine);
  assert.ok(m?.name,c.name);
  assert.ok(m.cap>0&&m.fill>=0&&m.fill<=100,c.name);
  keys.add(m.key);tracks.add(m.shape);
  const html=renderMeter(m);
  assert.doesNotMatch(html,/NaN|undefined|Infinity/,c.name);
  for(const file of [m.key,'frame-'+m.frame])assert.ok(fs.existsSync(new URL('../assets/effects/hud/'+file+'.webp',import.meta.url)));
  assert.deepEqual(engine.导出接续(),before,c.name+' changed the engine');
}
assert.equal(keys.size,66);assert.equal(tracks.size,66);
assert.equal(readMeter({档案ID:'char-ai'},{}),null);
assert.equal(readMeter({档案ID:'player'},{}),null);
for(const gear of [false,true]){
  const flags={'artifact-utaha-relic-fountain-pen':gear};
  const g=setup(dict.characters['char-utaha'],flags);
  g.同步运营档案({character_artifact_unlocks:{'char-utaha':flags}});
  const author=g._单位('霞之丘诗羽');
  assert.equal(author.saekanoRelic,gear);
  author.saekanoMeter=4;
  g._utahaPlant(author,{列:4,行:5},true);
  g._utahaPlant(author,{列:5,行:3},false);
  const snap=g.导出接续(), restore=new Engine(snap,dict),s=restore.获取状态();
  const meter=readMeter(s.单位.find(x=>x.档案ID==='char-utaha'),s,[],restore);
  assert.equal(meter.limit,gear?5:4);
  assert.equal(meter.mature,1);assert.equal(meter.flowers.length,2);
  assert.equal(meter.hint,'落笔即熟 0 MP');
}
const person=(id,more={})=>({档案ID:'char-'+id,出场称呼:'A',阵营:'己方',当前资源:{生命:1},...more});
const calc=(id,more,state={})=>readMeter(person(id,more),{轮次:1,...state});
assert.equal(calc('oshi-kana',{leading:false,kanaGrowth:true,follow:{round:1,used:1}},{单位:[person('oshi-mem'),person('oshi-ruby')]}).value,3);
assert.equal(calc('oshi-kana',{leading:true,chain:2}).name,'连演');
assert.equal(calc('oshi-ruby',{starlight100:15725}).value,157.25);
assert.equal(calc('oshi-ai',{stageStars:13}).value,13);
assert.equal(calc('oshi-mem',{memLedger:{round:0,used:2}}).value,0);
assert.equal(calc('shizuka',{当前数值:{最大生命:600},shizukaGrit:240}).force,true);
assert.equal(calc('yukino',{oregairuRelic:true},{yukinoCrystals:[{owner:'A',turns:2},{owner:'B',turns:1}]}).value,1);
assert.equal(calc('hina-ebina',{ebinaPair:['B','C'],ebinaPairHitsRound:1,ebinaPairHits:{B:1}}).mates[0].left,0);
assert.equal(calc('akane',{akaneAnalysis:{active:true,role:'char-oshi-ruby'},starlight100:7150}).copy.value,71.5);
assert.doesNotMatch(renderMeter(calc('iroha',{irohaSenpai:'<img src=x>'})),/<img src=x>/);
console.log('PASS · all 66 enabled profiles, artwork, unique tracks, read-only snapshots, rose gear and resume, special modes, escaping');


import assert from 'node:assert/strict';
import fs from 'node:fs';
import {playerCombatFacts,hydratePlayerRoster} from '../runtime/aincrad/player-sync.js';
import UnitBuilder from '../runtime/engine/unit-builder.js';
import {repairBattlePayload} from '../runtime/engine/repair.js';
const dict=Object.fromEntries(['characters','enemies','bosses','skills','maps','progression','portraits','statuses','items'].map(k=>[k,JSON.parse(fs.readFileSync(new URL('../runtime/data-schemas/'+k+'.json',import.meta.url),'utf8'))]));
const sets=[['starter-short-sword','starter-cloth-tunic','剑','basic-strike','starter-slash',1],['starter-apprentice-staff','starter-apprentice-robe','法杖','basic-staff-strike','starter-arcane-bolt',3],['starter-hunting-bow','starter-scout-jerkin','弓','basic-bow-shot','starter-quick-shot',4]];
for(const [weapon,armor,type,basic,active,range] of sets){
 const v={player_created:true,player_name:'测试玩家',player_level:9,player_attributes:{STR:12,DEX:15,AGI:11,VIT:13,INT:18,WIL:17},player_resources:{hp:45,mp:21,will:54},player_equipment:{weapon:{id:weapon},armor:{id:armor}},player_skills:['basic-strike',active,{id:'starter-slash',equipped:false}],player_proficiency:{[type]:200}};
 const q=playerCombatFacts(v,dict), raw={战斗ID:'test',地图:{列:8,行:8},己方:[{出场称呼:'玩家',位置:{列:2,行:2},等级:99,六维:{STR:999},当前资源:{生命:99999}}, {档案ID:'char-kirito',位置:{列:3,行:3}}],敌方:[{档案ID:'f01-m1-tusker-boar',位置:{列:6,行:6}}]};
 const hydrated=hydratePlayerRoster(raw,v,dict);assert.deepEqual(hydrated.己方[1],raw.己方[1]);assert.deepEqual(hydrated.敌方,raw.敌方);assert.equal(raw.己方[0].等级,99);
 const unit=new UnitBuilder(dict).buildEncounter(repairBattlePayload(hydrated,'start').data).单位.find(x=>x.档案ID==='player');
 assert.ok(unit);assert.equal(unit.等级,9);assert.equal(unit.六维.STR,12);assert.equal(unit.当前资源.生命,45);assert.equal(unit.当前资源.魔力,21);assert.equal(unit.当前资源.专注值,54);
 const a=unit.技能.find(s=>s.名称==='普通武器攻击');assert.equal(a.id,basic);assert.equal(a.射程,range);assert.ok(unit.技能.some(s=>s.id===active));assert.deepEqual(unit.常态数值,q.stats);assert.equal(unit.技能槽.active.used,1);assert.ok(q.skills.find(s=>s.id===basic).weaponBasic);console.log(type,'PASS',a.id,a.射程,unit.常态数值.P_ATK,unit.常态数值.M_ATK);
 const dead=hydratePlayerRoster(raw,{...v,player_permanent_death:true},dict);assert.equal(dead.己方[0].永久死亡,true);
 assert.throws(()=>hydratePlayerRoster(raw,{...v,player_created:false},dict),/建档/);
}
console.log('Player variable → UnitBuilder, three weapons, stale model values and no extra equipped skill PASS');

import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as L from '../runtime/aincrad/player-sync.js';
import B from '../runtime/engine/unit-builder.js';
const dict=Object.fromEntries(['characters','items','skills','statuses','portraits'].map(k=>[k,JSON.parse(fs.readFileSync('runtime/data-schemas/'+k+'.json','utf8'))]));
const builder=new B(dict), rows=[];
for(const a of Object.values(builder.characters).filter(x=>x.combatEnabled)){
 const id=a.id,v={relationship_records:{[id]:{in_party:true}}},before=JSON.stringify(v);
 const q=L.companionCombatFacts(id,v,dict,builder),u=q.unit,spec=builder.build(q.spec,'己方'),native=builder.build({档案ID:id,等级:1},'己方');
 assert.deepEqual(spec.常态数值,q.stats);assert.deepEqual(spec.当前资源,q.facts.当前资源);assert.deepEqual(spec.六维,native.六维);assert.deepEqual(u.技能.map(x=>x.id),native.技能.map(x=>x.id),id);
 assert(q.equipment.weapon?.trainingBase&&q.equipment.armor?.trainingBase,id);assert.equal(q.equipment.weapon.basicAttackId,u.技能.find(L.isBasic)?.id,id);
 assert.equal(q.stats.最大生命,u.当前资源.生命);assert.equal(q.stats.最大魔力,u.当前资源.魔力);assert.equal(q.stats.最大专注值,u.当前资源.专注值);
 assert.equal(before,JSON.stringify(v));
 const rel=v.relationship_records[id];Object.assign(rel,{level:9,resources:{hp:1,mp:0,will:34},ordinaryPassiveIds:[]});
 const q2=L.companionCombatFacts(id,v,dict,builder);assert.deepEqual(q2.unit.当前资源,{生命:1,魔力:0,专注值:34});assert(!q2.unit.技能.some(L.ordinaryPassive));assert.deepEqual(q2.unit.六维,builder.build({档案ID:id,等级:9},'己方').六维);
 Object.assign(rel,{attributes:{STR:14,DEX:12,AGI:11,VIT:10,INT:7,WIL:6},equipment:{},inventory:{}});const q3=L.companionCombatFacts(id,v,dict,builder);assert.deepEqual(q3.unit.六维,rel.attributes);assert(!q3.equipment.weapon);assert.equal(q3.unit.技能.find(L.isBasic)?.id,'basic-unarmed');
 rel.permanent_death=true;assert.throws(()=>L.companionCombatFacts(id,v,dict,builder));
 rows.push({id,six:u.六维,stats:q.stats,res:u.当前资源,kit:[q.equipment.weapon.catalogId,q.equipment.armor.catalogId],basic:q.equipment.weapon.basicAttackId,ordinary:u.技能.filter(L.ordinaryPassive).map(x=>x.id)})
}
assert.equal(rows.length,66);console.log('PASS',rows.length,rows.find(x=>x.id==='char-yukino'),Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r.kit[0])).map(([k,v])=>[k,v.length])));
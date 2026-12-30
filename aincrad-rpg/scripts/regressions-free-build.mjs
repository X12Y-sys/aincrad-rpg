import assert from 'node:assert/strict'
import fs from 'node:fs'
import Engine,{normalizeCombatSkill} from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import * as L from '../runtime/aincrad/player-sync.js'
const D=k=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+k+'.json','utf8'));
const dict=Object.fromEntries(['characters','enemies','bosses','skills','maps','progression','portraits','statuses','items','shops'].map(k=>[k,D(k)]));
const builder=new Builder(dict),foe=()=>builder.build({档案ID:'t0-meadow-01',出场称呼:'野猪',位置:{列:6,行:3}},'敌方'),log=console.log;
function make(u,t=foe()){
  const e=new Engine({战斗名称:'验证',单位:[u,t]},dict),a=e._单位(u.出场称呼);
  return {e,a,n:e._数值(a)}
}

import * as W from '../runtime/aincrad/workshop.js'
let v={player_created:true,scene_location:'F01 起始之街 · 铁匠铺',player_level:3,player_attributes:{STR:10,DEX:12,VIT:11,INT:11,WIL:12,AGI:17},player_resources:{hp:135,mp:27,will:70},player_name:'验收',player_wallet:4000,player_proficiency:{剑:0},player_inventory:{'blank-skillbook':{id:'blank-skillbook',quantity:1}},player_equipment:{weapon:{id:'starter-short-sword'},armor:{id:'starter-cloth-tunic'}},player_skills:['basic-strike','starter-slash'],world_flags:{}};
const initial=structuredClone(v),m=dict.items.items,s=dict.skills.skills;
const q=()=>L.playerCombatFacts(v,dict);
function plan(action,data={}){return W.plan(v,dict,{action,revision:W.revision(v),...data})}
function apply(...args){
 const last=structuredClone(v),patch=plan(...args);
 assert.deepEqual(v,last);
 v={...v,...patch};return patch;
}
const buy=id=>{let serial=W.revision(v)+1,cmd={shop:W.shopId,id,price:m[id].price,serial};
 apply('buy',cmd);assert.throws(()=>plan('buy',cmd),/过期/);return 'gear-forge-'+serial};
const wear=(id,slot)=>apply('wear',{id,slot}),rm=slot=>apply('remove',{slot,id:v.player_equipment[slot].id||v.player_equipment[slot]}),skill=(id,enable)=>apply('skill',{id,enable});
const kit=Object.fromEntries(dict.shops.shops[W.shopId].workshopIds.map(id=>[id,buy(id)]));
const old=q();
wear(kit['dawn-edge'],'weapon');wear(kit['dawn-circlet'],'head');wear(kit['rowan-buckler'],'sub');wear(kit['mist-sigil'],'accessory-1');wear(kit['trail-ring'],'accessory-2');wear(kit['trail-coat'],'armor');
let g=q(),z=make({...g.unit,位置:{列:2,行:3}});log('set',g.skills.map(x=>x.id),z.n.命中,g.stats.命中,z.a._护盾.map(x=>x.数值));
assert.equal(z.n.命中,g.stats.命中+2);assert.equal(z.n.闪避,g.stats.闪避+1);assert.equal(z.a._护盾[0].数值,7);assert.equal(z.a.技能槽.passive.used,0);
const unique=()=>{const all=Object.values(v.player_equipment).concat(Object.values(v.player_inventory)).filter(x=>x?.instanceId).map(x=>x.instanceId);assert.equal(all.length,new Set(all).size)};
unique();const rare=structuredClone(v.player_equipment['accessory-1']);
rm('accessory-1');wear(rare.id,'accessory-1');assert.deepEqual(v.player_equipment['accessory-1'],rare);
assert.throws(()=>wear(kit['reed-bow'],'weapon'),/双手/);rm('sub');
assert.throws(()=>wear('starter-short-sword','sub'),/双持/);
v.world_flags.dual_wield_unlocked={value:true};wear('starter-short-sword','sub');
assert.equal(q().stats.攻击,g.stats.攻击+2);assert.throws(()=>rm('weapon'),/双持/);rm('sub');
wear(kit['reed-bow'],'weapon');assert(!q().unit.技能.some(a=>a.id==='starter-slash'));assert(q().facts.learnedSkillIds.includes('starter-slash'));assert.equal(q().unit.技能.find(L.isBasic).射程,4);
rm('weapon');assert.equal(q().unit.技能.find(L.isBasic).id,'basic-unarmed');
wear(kit['dawn-edge'],'weapon');assert(q().unit.技能.some(a=>a.id==='starter-slash'));
let oldCol=v.player_wallet;
apply('forge',{id:kit['dawn-edge'],from:0});assert.equal(q().stats.攻击,g.stats.攻击+1);assert.equal(v.player_wallet,oldCol-20);
assert.throws(()=>plan('forge',{id:kit['dawn-edge'],from:1}),/库存/);
for(let i=0;i<5;i++)buy(W.ore);
apply('forge',{id:kit['dawn-edge'],from:1});apply('forge',{id:kit['dawn-edge'],from:2});assert.equal(q().stats.攻击,g.stats.攻击+3);
assert.throws(()=>apply('forge',{id:kit['dawn-edge'],from:3}));
assert.equal(v.player_inventory[W.ore].quantity,0);unique();
log('wear/forge/dual/two-hand/unarmed/affix pass');
let receipt={quantity:1,source:'矿坑深处的宝箱',item_id:'iron-sword-f01',owner:'玩家',event_id:'f01-gift-1001'};
apply('receipt',{id:receipt.item_id,receipt});assert.throws(()=>apply('receipt',{id:receipt.item_id,receipt}));assert.equal(v.player_inventory['gear-gift-f01-gift-1001'].bonuses.weaponAttack,4);
const book=(id,kind)=>W.validateStudy({id,名称:s[id].名称},{template:id,kind},dict,v.player_skills);
for(const id of Object.keys(s).filter(x=>s[x].studyTemplate))v.player_skills.push({...book(id,s[id].slotType),equipped:false,已装备:false});
assert.throws(()=>book('study-guard','passive'),/相同技能/);
assert.throws(()=>book('study-cover','passive'));
skill('study-guard',true);skill('study-spark',true);skill('study-cover',true);
assert.throws(()=>skill('study-shot',true),/需主手/);assert.throws(()=>skill('study-slash',true),/槽已满/);assert.throws(()=>skill('study-step',true),/槽已满/);
let a=q();assert.equal(a.unit.技能槽.active.used,3);assert.equal(a.unit.技能槽.passive.used,1);z=make({...a.unit,位置:{列:2,行:3}});
assert.equal(z.n.防御,a.stats.防御+1);
skill('study-guard',false);skill('study-step',true);skill('starter-slash',false);assert.equal(q().unit.技能槽.active.used,2);
v.player_level=21;skill('study-focus',true);assert.equal(q().unit.技能槽.passive.used,2);v.player_level=3;
assert.equal(q().unit.技能槽.passive.used,1);skill('starter-slash',true);
log('mixed player skill slots pass');
const testBattle=()=>{
 const self=q().unit;self.位置={列:2,行:3};self.常态数值.速度=110;self.常态数值.命中=1000;const bad=foe();bad.位置={列:3,行:3};bad.当前资源.生命=1;
 const {e,a}=make(self,bad);e.行动('玩家','新手斩',bad.位置,bad.出场称呼);let state=e.获取状态(),report=e.导出回报('整场结算');
 log('practice',state.结束,report.技能摘要,report.战斗结果);
 assert(state.结束);
 return L.practiceReceipt({...report,战斗ID:'abc',event_id:'abc-result'},state);
};
let p=testBattle();assert.equal(p.counts['skill:starter-slash'],1);
assert.throws(()=>apply('evolve',{id:'starter-slash',branch:'force'}));
for(let i=0;i<11;i++){
 let id='test-practice-'+i,event=id+'-result';
 v.world_flags['battle-result-'+id]={source:'battle',event_id:event,value:'胜利'};
 v.world_flags['practice-'+id]={source:'battle',scope:'battle',event_id:event,value:JSON.stringify(p)};
 apply('practice',{id:'practice-'+id});assert.throws(()=>plan('practice',{id:'practice-'+id}));
}
const before=q().unit.技能.find(x=>x.id==='starter-slash');
apply('evolve',{id:'starter-slash',branch:'force'});
const after=q().unit.技能.find(x=>x.id==='starter-slash');
log('evolved',before.效果[0].威力,after.效果[0].威力,after.资源消耗);
assert.equal(after.效果[0].威力,1.24);assert.equal(after.资源消耗.专注值,2);
assert.throws(()=>apply('evolve',{id:'starter-slash',branch:'steady'}));testBattle();
const bad=structuredClone(s['study-guard']);delete bad.studyTemplate;bad.名称='临阵';bad.id='gen-player-tested';
assert.equal(W.validateStudy(bad,{kind:'passive'},dict).slotCost,1);
for(let a of [{行动消耗:1},{slotCost:0},{slotType:'active'},{ownerId:'player'},{资源消耗:{专注值:1,魔力:0}},{射程:3},{冷却回合:2},{效果:[]},{type:'basic'}])assert.throws(()=>W.validateStudy({...bad,...a},{kind:'passive'},dict));
bad.效果[0].状态.触发规则=[{时机:'技能结束'}];assert.throws(()=>W.validateStudy(bad,{kind:'passive'},dict));
v=structuredClone(initial);v.player_equipment.weapon='starter-short-sword';v.player_inventory['starter-short-sword']={...m['starter-short-sword'],quantity:1};rm('weapon');assert.equal(v.player_inventory['starter-short-sword'].quantity,1);wear('starter-short-sword','weapon');assert(!v.player_inventory['starter-short-sword']);unique();
log('old archive & validation pass');log('PASS');

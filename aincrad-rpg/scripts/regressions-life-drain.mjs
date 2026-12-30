import assert from 'node:assert/strict';
import fs from 'node:fs';
import Engine,{normalizeCombatSkill} from '../runtime/engine/rules-and-grid.js';
import Builder from '../runtime/engine/unit-builder.js';
import * as L from '../runtime/aincrad/player-sync.js';
import * as W from '../runtime/aincrad/workshop.js';
const D=k=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+k+'.json','utf8'));
const dict=Object.fromEntries(['characters','enemies','bosses','skills','maps','progression','portraits','statuses','items','shops'].map(k=>[k,D(k)]));
const skill={id:'gen-player-vampiric-slash-001',名称:'吸血斩',用途:'攻击',行动消耗:2,资源消耗:{魔力:0,专注值:10},目标:'敌方单体',射程:1,范围:{形状:'单体'},效果:[{类型:'造成伤害',伤害类型:'物理',元素:'无',数值来源:'攻击',威力:2,段数:1,失衡增加:10},{类型:'吸血',比例:1}],冷却回合:1,使用条件:[],次数限制:null,标签:['武技','吸血'],误伤友方:'否',动作描述:'真实伤害转化为生机。'};
const normalized=normalizeCombatSkill(skill);assert.equal(normalized.效果[0].吸血比例,1);assert.equal(normalized.效果.length,1);const study=W.validateStudy(skill,{kind:'active'},dict,[]);assert(study.动作描述.includes('100%'));assert.throws(()=>normalizeCombatSkill({...skill,效果:[skill.效果[0],{类型:'吸血',比例:1.1}]}));assert.throws(()=>W.validateStudy({...skill,行动消耗:1},{kind:'active'},dict,[]));
const builder=new Builder(dict);
let v={player_created:true,scene_location:'F01 起始之街',player_level:1,player_attributes:{STR:10,DEX:10,VIT:10,INT:10,WIL:10,AGI:10},player_resources:{hp:90,mp:65,will:100},player_name:'验收',player_wallet:500,player_proficiency:{},player_inventory:{},player_equipment:{weapon:{id:'starter-short-sword'},armor:{id:'starter-cloth-tunic'}},player_skills:['starter-slash',{...skill,equipped:false}],world_flags:{}};
const patch=W.plan(v,dict,{action:'skill',id:skill.id,enable:true,revision:W.revision(v)});v={...v,...patch};
assert(v.player_skills[1].equipped);
const cases=[];
for(const hp of [1,20,60,100]){
 let u=L.playerCombatFacts(v,dict).unit;u.位置={列:2,行:3};u.常态数值.速度=110;u.常态数值.攻击=1000;u.常态数值.ACC=999;
 let t=builder.build({档案ID:'t0-meadow-01',出场称呼:'野猪',位置:{列:3,行:3}},'敌方');t.当前资源.生命=hp;
 const e=new Engine({战斗名称:'吸血测试',单位:[u,t]},dict),a=e._单位(u.出场称呼);
 e.行动(u.出场称呼,'吸血斩',t.位置,'野猪');
 let ev=e._场.事件;let hit=ev.find(x=>x.类型==='伤害'&&x.技能名称==='吸血斩'),heal=ev.find(x=>x.类型==='恢复'&&x.来源==='吸血');assert(hit);assert(heal);assert.equal(heal.数值,Math.min(70,hit.生命损失));assert.equal(a.当前资源.生命,90+heal.数值);cases.push([hp,hit.生命损失,heal.数值]);
}
console.log('PASS drain normalized + legacy equip + actual damage capped',JSON.stringify(cases));



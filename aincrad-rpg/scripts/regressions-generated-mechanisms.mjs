import assert from 'node:assert/strict';
import fs from 'node:fs';
import Engine,{normalizeCombatSkill} from '../runtime/engine/rules-and-grid.js';
import Builder from '../runtime/engine/unit-builder.js';
import * as L from '../runtime/aincrad/player-sync.js';
import * as W from '../runtime/aincrad/workshop.js';
const D=k=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+k+'.json','utf8'));
const dict=Object.fromEntries(['characters','enemies','bosses','skills','maps','progression','portraits','statuses','items','shops'].map(k=>[k,D(k)]));
const builder=new Builder(dict);
let serial=0;const base=(fx,opt={})=>({id:'gen-test-mechanism-'+(++serial),名称:'试验机制'+serial,用途:'攻击',行动消耗:2,资源消耗:{魔力:0,专注值:10},目标:'敌方单体',射程:1,范围:{形状:'单体'},效果:fx,冷却回合:3,使用条件:[],次数限制:null,标签:['武技'],误伤友方:'否',动作描述:'经实战验证的技能。',...opt});
const self={用途:'防护',目标:'自己',射程:0,范围:{形状:'自身'},作用自身:'是'};
const passive={...self,用途:'被动',行动消耗:0,冷却回合:0,资源消耗:{魔力:0,专注值:0}};
const hit={类型:'造成伤害',伤害类型:'物理',元素:'无',数值来源:'攻击',威力:1,段数:1,失衡增加:10};
const accepted=[];
function learn(fx,opt={}){const raw=base(fx,opt);const s=W.validateStudy(raw,{kind:raw.用途==='被动'?'passive':'active'},dict,[]);normalizeCombatSkill(s);accepted.push([fx.map(x=>x.类型),s]);return s;}
const skills={
 lock:learn([{类型:'锁血',持续回合:2}],self),
 passiveLock:learn([{类型:'锁血'}],passive),
 burn:learn([{类型:'烧血',比例:.1},hit]),
 upkeep:learn([{类型:'耗血',比例:.05,持续回合:2},{类型:'增伤',比例:.2,持续回合:2}],{...self,用途:'强化'}),
 dot:learn([hit,{类型:'灼烧',比例:.05,持续回合:2}]),
 bleed:learn([{类型:'流血',比例:.04,持续回合:2}]),
 poison:learn([{类型:'中毒',比例:.04,持续回合:2}]),
 heal:learn([{类型:'治疗',数值:20}],{...self,用途:'治疗'}),
 regen:learn([{类型:'再生',比例:.05,持续回合:2}],{...self,用途:'治疗'}),
 guard:learn([{类型:'护盾',数值:25},{类型:'减伤',比例:.2,持续回合:2}],self),
 buff:learn([{类型:'属性强化',属性:'攻击',比例:.2},{类型:'穿透',比例:.15}],{...self,用途:'强化'}),
 debuff:learn([hit,{类型:'破甲',比例:.15}]),
 stun:learn([{类型:'眩晕'}],{用途:'控制'}),
 root:learn([{类型:'定身',持续回合:2}],{用途:'控制'}),
 slow:learn([{类型:'迟缓',比例:.2}],{用途:'控制'}),
 silence:learn([{类型:'沉默'}],{用途:'控制'}),
 push:learn([hit,{类型:'击退',距离:1}]),
 pull:learn([{类型:'拉拽',距离:1}],{用途:'控制',射程:2}),
 move:learn([{类型:'突进',距离:2}],{用途:'位移',目标:'指定位置',射程:2,范围:{形状:'位移',距离:2},作用自身:'是'}),
 cleanse:learn([{类型:'净化',数量:1}],self),
 dispel:learn([{类型:'驱散',数量:1}],{用途:'控制'}),
 passiveDrain:learn([{类型:'吸血',比例:.2}],passive),
 passiveRegen:learn([{类型:'再生',比例:.025}],passive),
 passiveCounter:learn([{类型:'反击',比例:.1}],passive),
 passiveFollow:learn([{类型:'追击',比例:.15}],passive),
 aoe:learn([{...hit,威力:.8}],{目标:'指定位置',射程:2,范围:{形状:'区域',半径:1},requiresWeapon:'弓'}),
 conditional:learn([{类型:'条件执行',条件:{比较对象:'本次目标生命比例',比较方式:'小于等于',比较值:.5},满足时:[{...hit,威力:1.4}],不满足时:[{...hit,威力:.7}]}]),
};
const summon=learn([{类型:'召唤',持续回合:3,召唤兽:{名称:'焰灵',体型:1,常态数值:{最大生命:40,最大魔力:10,最大专注值:20,攻击:15,防御:8,魔攻:12,抗性:8,速度:10},技能:[{id:'gen-spirit-strike',名称:'焰灵击',用途:'攻击',行动消耗:1,资源消耗:{魔力:0,专注值:0},目标:'敌方单体',射程:1,范围:{形状:'单体'},效果:[{...hit,威力:.8}],冷却回合:0,使用条件:[],次数限制:null,标签:['武技'],误伤友方:'否'}]}}],{用途:'召唤',目标:'指定位置',射程:2,范围:{形状:'单体'}});
for(const raw of [base([{类型:'锁血',次数:99}],self),base([{类型:'锁血',持续回合:30}],self),base([{类型:'烧血',比例:.99},hit]),base([{类型:'灼烧',比例:.9,持续回合:2}]),base([{类型:'无限行动'}]),base([{类型:'即死',概率:1}]),base([{类型:'眩晕',持续回合:10}]),base([{类型:'吸血',比例:2},hit])])assert.throws(()=>W.validateStudy(raw,{kind:'active'},dict,[]));
console.log('LEARN PASS',accepted.map(([n])=>n.join('+')).join(' | '));
const data={player_created:true,scene_location:'F01 起始之街',player_level:1,player_attributes:{STR:10,DEX:10,VIT:10,INT:10,WIL:10,AGI:10},player_resources:{hp:90,mp:65,will:100},player_name:'验收',player_wallet:500,player_proficiency:{},player_inventory:{},player_equipment:{weapon:{id:'starter-short-sword'},armor:{id:'starter-cloth-tunic'}},player_skills:['starter-slash'],world_flags:{}};
function battle(s,hp=90,foeHp=140){
 let v=structuredClone(data);v.player_resources.hp=hp;v.player_skills.push({...s,equipped:false});v={...v,...W.plan(v,dict,{action:'skill',id:s.id,enable:true,revision:W.revision(v)})};
 let u=L.playerCombatFacts(v,dict).unit;u.位置={列:2,行:3};u.常态数值.速度=110;u.常态数值.攻击=55;u.常态数值.ACC=999;
 let t=builder.build({档案ID:'t0-meadow-01',出场称呼:'野猪',位置:{列:3,行:3}},'敌方');t.当前资源.生命=foeHp;
 const e=new Engine({战斗名称:'机制验证',单位:[u,t]},dict);return {e,a:e._单位(u.出场称呼),b:e._单位('野猪'),s};
}
function cast(x,pos=x.s.目标==='自己'?x.a.位置:x.b.位置,target=x.s.目标==='自己'?x.a.出场称呼:x.b.出场称呼){x.e.行动(x.a.出场称呼,x.s.名称,pos,target);return x}
function fatal(x){x.e._伤害({类型:'造成伤害',伤害类型:'真实',元素:'无',数值来源:'固定数值',数值:1000,段数:1,无视护盾:'是'},x.b,x.a,{技能:{名称:'致命测试'},攻击者:x.b,目标:[x.a],来源类别:'主动技能'},null)}
const trace=[];
for(const sk of [skills.lock,skills.passiveLock]){
 const x=battle(sk);if(sk.用途!=='被动')cast(x);fatal(x);assert.equal(x.a.当前资源.生命,1);assert(x.e._场.事件.some(e=>e.类型==='锁血'));fatal(x);assert.equal(x.a.当前资源.生命,0);trace.push(['lock once',sk.用途]);
}
let x=cast(battle(skills.burn));assert.equal(x.a.当前资源.生命,74);assert(x.e._场.事件.some(e=>e.类型==='生命代价'&&e.数值===16));trace.push(['cost',74]);
x=battle(skills.burn,10);const rejected=x.e.行动(x.a.出场称呼,x.s.名称,x.b.位置,x.b.出场称呼);assert.equal(rejected.成功,false);assert(String(rejected.错误).includes('生命不足'));assert.equal(x.a.当前资源.生命,10);
x=cast(battle(skills.upkeep));let hp=x.a.当前资源.生命;x.e._触发(x.a,'自身回合开始',{目标:[x.a]});assert.equal(x.a.当前资源.生命,hp-8);trace.push(['upkeep',hp-8]);
for(const sk of [skills.dot,skills.bleed,skills.poison]){x=cast(battle(sk));let before=x.b.当前资源.生命;assert(x.b.状态.some(a=>a.名称.includes(sk.generatedMechanismTags?.at(-1)||'灼烧')));x.e._触发(x.b,'自身回合结束',{目标:[x.b]});assert(x.b.当前资源.生命<before);trace.push(['dot',before-x.b.当前资源.生命]);}
x=cast(battle(skills.heal));assert.equal(x.a.当前资源.生命,110);trace.push(['heal',110]);
x=cast(battle(skills.regen));hp=x.a.当前资源.生命;x.e._触发(x.a,'自身回合开始',{目标:[x.a]});assert.equal(x.a.当前资源.生命,hp+8);trace.push(['regen',hp+8]);
x=cast(battle(skills.guard));assert(x.a._护盾.some(s=>s.数值===25));trace.push(['shield',25]);
x=cast(battle(skills.buff));assert(x.e._数值(x.a).攻击>55);trace.push(['buff',x.e._数值(x.a).攻击]);
x=cast(battle(skills.stun));assert(x.b.状态.some(s=>s.效果.some(f=>f.类型==='限制行动')));trace.push(['stun']);
x=cast(battle(skills.root));assert(x.b.状态.some(s=>s.效果.some(f=>f.类型==='限制移动')));trace.push(['root']);
x=cast(battle(skills.push));assert.equal(x.b.位置.列,4);trace.push(['push',4]);
x=battle(skills.passiveDrain);hp=x.a.当前资源.生命;x.e.行动(x.a.出场称呼,'新手斩',x.b.位置,x.b.出场称呼);assert(x.a.当前资源.生命>hp);trace.push(['passive drain',x.a.当前资源.生命-hp]);
x=battle(skills.passiveFollow);x.e.行动(x.a.出场称呼,'新手斩',x.b.位置,x.b.出场称呼);assert(x.e._场.事件.some(q=>q.类型==='伤害'&&q.来源类别==='追击'));trace.push(['follow']);
x=battle(skills.cleanse);x.e._施加状态(x.a,{名称:'测试负面',持续回合:2,开始时机:'立即',计时节点:'自身回合结束',重复施加:'保持原状',负面:true,效果:[{类型:'属性修正',属性:'攻击',计算方式:'增加比例',数值:-.1}],触发规则:[]},x.b,{目标:[x.a]});assert(x.a.状态.some(s=>s.名称==='测试负面'));cast(x);assert(!x.a.状态.some(s=>s.名称==='测试负面'));trace.push(['cleanse']);
console.log('REAL EVENTS PASS',JSON.stringify(trace));


let y=cast(battle(skills.slow));assert(y.b.状态.some(s=>s.效果.some(f=>f.类型==='属性修正'&&f.属性==='速度')));
y=cast(battle(skills.silence));assert(y.b.状态.some(s=>s.效果.some(f=>f.类型==='限制技能')));
y=cast(battle(skills.debuff));assert(y.b.状态.some(s=>s.效果.some(f=>f.类型==='属性修正'&&f.属性==='防御')));
y=battle(skills.pull);y.b.位置={列:4,行:3};cast(y);assert.equal(y.b.位置.列,3);
y=battle(skills.move);const mv=y.e.行动(y.a.出场称呼,y.s.名称,{列:2,行:5});assert.equal(mv.成功,true,JSON.stringify(mv));assert.equal(y.a.位置.行,5);
y=battle(skills.dispel);y.e._施加状态(y.b,{名称:'测试增益',持续回合:2,开始时机:'立即',计时节点:'自身回合结束',重复施加:'保持原状',效果:[{类型:'属性修正',属性:'攻击',计算方式:'增加比例',数值:.1}],触发规则:[]},y.b,{目标:[y.b]});assert(y.b.状态.some(s=>s.名称==='测试增益'));cast(y);assert(!y.b.状态.some(s=>s.名称==='测试增益'));
y=battle(skills.passiveRegen);let h0=y.a.当前资源.生命;y.e._触发(y.a,'自身回合开始',{目标:[y.a]});assert(y.a.当前资源.生命>h0);
y=battle(skills.passiveCounter);const b0=y.b.当前资源.生命;y.e._伤害({类型:'造成伤害',伤害类型:'物理',元素:'无',数值来源:'固定数值',数值:10,段数:1},y.b,y.a,{技能:{名称:'反击验证'},攻击者:y.b,目标:[y.a],来源类别:'主动技能'},null);assert(y.b.当前资源.生命<b0);
y=battle(skills.conditional,90,52);const d1=y.b.当前资源.生命;cast(y);assert(y.b.当前资源.生命<d1);const hit1=y.e._场.事件.find(q=>q.类型==='伤害'&&q.技能名称===skills.conditional.名称);assert(hit1);
y=battle(summon);const z=y.e.行动(y.a.出场称呼,y.s.名称,{列:2,行:4});assert(z.成功,JSON.stringify(z));assert(y.e._场.单位.some(t=>t.召唤者===y.a.出场称呼&&t.出场称呼.includes('焰灵')));
y=battle(skills.passiveLock);fatal(y);const saved=y.e.导出接续();let restored=new Engine(saved,dict);let a=restored._单位(y.a.出场称呼),b=restored._单位('野猪');fatal({e:restored,a,b});assert.equal(a.当前资源.生命,0);
console.log('ADDITIONAL PASS slow/silence/debuff/pull/move/dispel/regen/counter/conditional/summon/lock reload');


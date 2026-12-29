import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=n=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+n+'.json'))
const skills=read('skills').skills,characters=read('characters').characters,builder=new Builder({characters,skills})
const mid='char-oshi-mem',kid='char-oshi-kana',rid='char-oshi-ruby'
const build=(id,name,x,y,side='己方')=>builder.build({档案ID:id,出场称呼:name,等级:41,位置:{列:x,行:y},精神判定启用:false},side)
const play=(b,actor,skill,target)=>{
 const r=b.行动(actor,skill,b._单位(target).位置,target)
 assert(r.成功,r.错误)
 return r
}
function fixture(id,quest,item,effect){
 const key='character-artifact:reward:'+quest
 return {character_artifact_claims:{[key]:true},player_inventory:{[item]:{activated:true}},character_artifact_unlocks:{[id]:{[effect]:true}},player_quests:[{id:quest,status:'completed',rewardEventId:key}]}
}
for(const mode of [0,1,2]){
 const m=build(mid,'M',1,2),k=build(kid,'K',3,3),r=build(rid,'R',4,3),enemy=build('monster','E',4,2,'敌方')
 k.当前资源.专注值=0;m.常态数值.速度=300;enemy.常态数值.最大生命=enemy.当前资源.生命=20000
 const b=new Engine({单位:[m,k,enemy,...(mode?[r]:[])]})
 if(mode!==1)b.同步运营档案(fixture(kid,'kana-growth-our-stage','kana-stage-medal','kana-stage-growth'))
 const kana=b._单位('K'),focus=kana.当前资源.专注值
 play(b,'M','满分应援','K')
 assert.equal(kana.当前资源.专注值-focus,mode===2?15:10)
 play(b,'M','普通武器攻击','E')
 assert.equal(kana.follow.used,1)
 assert.equal(b._单位('M').memLedger,undefined)
 if(mode){
 for(const name of ['M','R','R']){
 b.切换验收行动者(name,true)
 play(b,name,'普通武器攻击','E')
 }
 assert.equal(kana.follow.used,mode===2?4:3) // 托戏消耗后仍继续判定；强化同台额度为 4
 assert.equal(b._场.事件.filter(e=>e.类型==="消耗托戏").length,1)
 }
 b.切换验收行动者('K',true)
 play(b,'K','临场切换','K')
 assert.equal(kana.chain,mode);assert(!kana.realAttacks)
 console.log('同台/强化',mode,'追击',kana.follow.used,'初始连演',kana.chain,'专注',b._场.事件.find(e=>e.类型==='气氛担当').基础恢复)
}
const a=build('char-akane','A',1,2),m=build(mid,'M',2,2),e=build('enemy','E',4,2,'敌方')
a.常态数值.速度=300
const b=new Engine({单位:[a,m,e]})
b.同步运营档案(fixture(mid,'char-mem-support-network','mem-support-notebook','mem-breakout-operation'))
const ak=b._单位('A')
console.log(ak.技能.map(x=>x.名称))
play(b,'A',skills['char-akane-analyze'].名称,'M')
b.切换验收行动者('A',true)
play(b,'A','演绎','A')
assert(ak.memBreakout&&ak.档案ID==='char-akane'&&!ak.memRomance)
play(b,'A','满分应援','M')
assert(b._单位('M').状态.some(s=>s.memOwner==='A'))
assert(!ak.characterArtifactUnlocks?.['mem-breakout-operation'])
console.log('赤音演绎MEM进阶与原主隔离 PASS')
for(const [id,range,element] of [['char-akane',4,'无'],['char-oshi-ai',4,'光'],[mid,4,'雷'],[kid,1,'无'],[rid,1,'无'],['char-oshi-aqua',1,'无'],['char-kikuri',1,'无']]){
 const x=build(id,'X',1,1),enemy=build('enemy','E',1+range,1,'敌方')
 const engine=new Engine({单位:[x,enemy]})
 const basic=engine._单位('X').技能.find(s=>s.名称==='普通武器攻击')
 assert.equal(basic.射程,range);assert.equal(basic.效果[0].元素,element)
 engine.切换验收行动者('X',true)
 play(engine,'X','普通武器攻击','E')
 console.log(id,'实战普攻',range,element)
}

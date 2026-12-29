import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=n=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+n+'.json'))
const skills=read('skills').skills,characters=read('characters').characters,builder=new Builder({characters,skills})
import {configureProtection} from '../runtime/engine/rules-and-grid.js'
const make=(id,name,x,y,ids=[],side='己方')=>builder.build({档案ID:id,出场称呼:name,等级:55,位置:{列:x,行:y},精神判定启用:false,characterArtifactUnlocks:{'akane-full-immersion':true},...(ids.length?{learnedSkillIds:ids,equippedSkillIds:ids}:{})},side)
const foe=(x,y,n='T')=>{const t=make('enemy',n,x,y,[],'敌方');t.常态数值.最大生命=t.当前资源.生命=20000;return t}
const game=(u,...others)=>{const b=new Engine({combatId:'case-'+u.档案ID,单位:[u,...others]});b.切换验收行动者(u.出场称呼,true);return b}
const play=(b,name,s,t,p)=>{const z=b.行动(name,s,p||b._单位(t).位置,t);assert(z.成功,s+z.错误);return z}
const resume=b=>new Engine(JSON.parse(JSON.stringify(b.导出接续())))
const id='char-akane',self=id+'-self-interpretation'
for(let layers=0;layers<=5;layers++){
 const b=game(make(id,'A',1,1,[self]),foe(2,1))
 play(b,'A','自我诠释','A')
 const v=b._单位('T');v.insight.A=layers
 b._明星盾(v,'测试',17)
 const c=resume(b),hp=c._单位('T').当前资源.生命
 const z=play(c,'A','独幕·星夜璀璨','T')
 const a=z.事件.filter(x=>x.类型==='独幕结算');assert.equal(a.length,1)
 const {魔攻:m,抗性:d,原始:raw}=a[0]
 const coeff=((1.8+.2*layers)*1.4+1)*(1+.1*layers)
 assert(Math.abs(raw-m*coeff)<1e-7)
 const hit=z.事件.find(e=>e.类型==="伤害"&&e.目标==="T")
 const loss=Math.floor(Math.floor(Math.max(m-d,.35*m)*coeff+1e-9)*(hit.暴击==="是"?hit.暴击倍率:1)+1e-9)-17
 assert.equal(hp-c._单位('T').当前资源.生命,loss)
 assert.equal(c.获取状态().单位.find(x=>x.出场称呼==='T').护盾,0)
 console.log('独幕',layers,'M',m,'抗性',d,'原始',raw,'盾17 实际生命损失',loss)
}
for(const mode of ['拒绝','不足','同意']){
 const b=game(make('char-oshi-kana','K',1,1,['kana-active-06']),make('char-oshi-ai','I',2,1,[],'敌方'),make('char-oshi-aqua','G',1,2,[],'敌方'))
 for(const name of ['I','G'])b._单位(name).当前资源.生命=b._单位(name).常态数值.最大生命=10000
 const c=resume(b),g=c._单位('G'),i=c._单位('I')
 let calls=0
 configureProtection(c,{cost:mode==='不足'?101:20,resource:'专注值'},()=>{calls++;return mode==='同意'})
 c.预览('K','全场共鸣',{列:1,行:1},'K')
 assert.equal(calls,0)
 const z=play(c,'K','全场共鸣','K')
 assert.equal(calls,mode==='不足'?0:1)
 const accepted=mode==='同意'
 assert.equal(z.事件.filter(x=>x.类型==='代为承伤').length,accepted?1:0)
 assert.equal(i.当前资源.生命===10000,accepted)
 assert.equal(z.事件.filter(x=>x.类型==='伤害'&&x.目标==='G').length,accepted?2:1)
 assert.equal(resume(c)._单位('G').plans,accepted?0:2)
 assert(!c.行动('K','全场共鸣',{列:1,行:1},'K').成功)
 console.log('保护',mode,'预览隔离、范围份额、重接 PASS')
}
for(const [id,key,skill] of [['char-oshi-ruby','oshi-ruby-dream-meteor','追梦流星'],['char-oshi-kana','kana-active-03','即兴补位']]){
 const b=game(make(id,'X',1,1,[key]),foe(2,1))
 b._单位('X').starlight100=5000
 play(b,'X',skill,'T')
 const c=resume(b),u=c._单位('X'),ap=u.当前行动点,mv=u.当前移动额度
 assert(!c.后续移动('X',{列:2,行:1}).成功)
 assert(c.后续移动('X',{列:1,行:3}).成功)
 assert.equal(c._单位('X').当前行动点,ap);assert.equal(c._单位('X').当前移动额度,mv)
 assert(!c.后续移动('X',{列:1,行:4}).成功)
 if(id.endsWith('ruby'))assert.equal(c._单位('X').starSteps,2)
 console.log(skill,'后续位移、阻挡、重接、一次性 PASS')
}
{
 const b=game(make('char-oshi-ai','I',1,1),make('player','P',2,1),foe(7,7))
 const a=b._单位('I'),p=b._单位('P')
 a.everlasting=true;b._舞台刷新();assert(p.fanStage)
 p.位置={列:6,行:5};b._舞台刷新();assert(p.fanStage)
 p._回合+=2;b._舞台刷新();assert.equal(p.fanStage,0)
 p.位置={列:2,行:1};b._舞台刷新();assert(p.fanStage)
 a.当前资源.生命=0;b._舞台刷新();assert.equal(p.fanStage,0)
 console.log('星野爱 余韵到期、重返、死亡清场 PASS')
}
for(const [key,effect,field] of [
 ['char-oshi-ai','oshi-ai-your-only-starlight','onlyStar'],
 ['char-akane','akane-sincerity','sincere'],
 ['char-oshi-kana','kana-with-you','withYou'],
 ['char-oshi-aqua','oshi-aqua-mutual-watch','mutualWatch'],
 ['char-oshi-ruby','oshi-ruby-twin-stars','twinStars']]){
 const b=game(make(key,'X',1,1),make('player','P',2,1),foe(7,7))
 const v={relationship_records:{[key]:{status:'lover',mutualConsent:true}},character_artifact_unlocks:{[key]:{[effect]:true}}}
 b.同步运营档案(v)
 const c=resume(b),x=c._单位('X')
 assert.equal(x[field],true)
 if(x.withYou||x.mutualWatch){
  x.plans=0;x.当前资源.专注值=1
  for(let i=0;i<2;i++)c._事件({类型:'有效协助',行动者:'P',目标:'X'})
  assert.equal(x.withYou?x.当前资源.专注值:x.plans,x.withYou?11:1)
 }
 if(x.onlyStar){
  c._明星施法(x,skills['char-oshi-ai-encore'],{目标:[c._单位('P')]})
  assert.equal(c._单位('P').pendingEncore,4)
 }
 v.relationship_records[key].mutualConsent=false;c.同步运营档案(v)
 assert.equal(x[field],false)
 console.log('关系生效、重接、暂停 PASS',effect)
}

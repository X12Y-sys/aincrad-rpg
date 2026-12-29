import assert from 'node:assert/strict'
import fs from 'node:fs'
import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import {roseOrder,roseCells,roseForecast,roseLayer} from '../runtime/effects/rose-field.js'
import {planBoardAction} from '../runtime/effects/stage-renderer.js'
import {roleSkills} from '../runtime/effects/tactical-vfx-kit.js'
import {strokeFor} from '../runtime/effects/role-score.js'
const load=k=>JSON.parse(fs.readFileSync(new URL('../runtime/data-schemas/'+k+'.json',import.meta.url),'utf8'))[k]
const dict=Object.fromEntries(['characters','skills','enemies','bosses'].map(k=>[k,load(k)]))
const name='霞之丘诗羽',id='skill-utaha-detonate-close',skill=dict.skills[id]
const p=(列,行)=>({列,行})
const mark=(id,col,row,mature=false,ownerId=name)=>Object.freeze({id,col,row,ownerId,mature})
const a=mark(1,4,2,true),b=mark(2,5,3),c=mark(3,4,5),d=mark(4,6,3),e=mark(5,6,4,true,'other')
const marks=Object.freeze([a,b,c])
assert.deepEqual(roseOrder(marks,p(5,3)),[b])
assert.deepEqual(roseOrder(marks,p(4,2)),[a,b])
assert.deepEqual(roseOrder(marks,p(5,3),true),[a,b,c])
assert.deepEqual(roseOrder([a,c,b,d,e],p(4,2)),[a,b,d])
assert.deepEqual(roseOrder([a,c,b,d],p(4,2),true),[a,b,d,c])
assert.deepEqual(roseOrder([b,c],p(5,4)),[b])
assert.equal(roseCells([b]).size,5)
assert.equal(roseCells([a]).size,9)
assert.equal(roseCells(marks).size,16)
assert.equal(roseCells([mark(7,8,8,true)]).size,4)
assert.equal(roseCells([mark(7,1,1)]).size,3)
assert.equal(roseCells([]).size,0)
const faux={mode:'skill',selectedCell:{...p(5,3),variant:'all'},selectedSkill:skill.名称,
 forecastEvents:[{类型:'伤害',行动者:name,技能名称:'未熟伏笔·提前引爆',目标:'木桩'},{类型:'伤害',行动者:name,技能名称:'熟成伏笔·绽放引爆',目标:'木桩'}],
 perspective:{groundPoint:(col,row)=>({x:col*100,y:row*100}),cellCorners:(col,row)=>[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>({x:x+col,y:y+row}))}}
const state={roseMarks:marks,当前行动者:name,单位:[{出场称呼:'木桩'}]}
const before=JSON.stringify(state)
assert.equal(roseForecast(faux,state).targets.length,1)
assert.match(roseForecast(faux,state).meta,/3 枚 · 16 格/)
const html=roseLayer(faux,state,()=>1,()=>false)
assert.equal((html.match(/data-phase="fire"/g)||[]).length,3)
assert.match(html,/data-size="16"/)
assert.equal(before,JSON.stringify(state))
const overlay={replaceChildren(){this.empty=true}}
const idle={...faux,mode:'inspect',roseOverlay:overlay}
const rest=roseLayer(idle,{...state,roseMarks:[a,b,{...c,standby:true,mature:true}]},()=>1,m=>m.standby)
assert.match(rest,/rose-bud.webp/)
assert.match(rest,/rose-bloom.webp/)
assert.match(overlay.innerHTML,/rose-watch.webp/)
roseLayer(idle,{roseMarks:[]},()=>1,()=>false)
assert.equal(overlay.empty,true)
const fade=planBoardAction({before:{roseMarks:[{...a,standby:true}]},state:{roseMarks:[]}})
assert.equal(fade.marks[0].phase,'fade')
assert.equal(fade.marks[0].burst,false)
console.log('PASS mark states, overlap, bounds, expiry, occupied cell, forecast and immutable order')
const builder=new Builder(dict),char='char-utaha',profile=dict.characters[char].combatProfile
function scenario(){
 const hero=builder.build({档案ID:char,出场称呼:name,等级:49,位置:p(2,4),操控:'是',精神判定启用:false,learnedSkillIds:profile.技能ID,equippedSkillIds:profile.技能ID},'己方')
 const dummy=builder.build({档案ID:'f01-m1-tusker-boar',等级:49,位置:p(5,4),出场称呼:'木桩',显示名称:'木桩',精神判定启用:false,等阶:'普通'},'敌方')
 dummy.常态数值.最大生命=dummy.当前资源.生命=25000
 const eng=new Engine({战斗名称:'FOLIO29',单位:[hero,dummy]})
 eng.切换验收行动者(name,true)
 const u=eng._单位(name)
 u.当前行动点=6;u.saekanoMeter=4
 return {eng,u}
}
for(const [variant,point] of [['single',p(5,3)],['single',p(4,2)],['all',p(5,3)]]){
 const {eng,u}=scenario()
 for(const m of marks)eng._utahaPlant(u,p(m.col,m.row),m.mature)
 const start=eng.获取状态(),pointWithMode={...point,variant}
 const order=roseOrder(start.roseMarks,pointWithMode,variant==='all')
 const seen=[]
 // Observe the real recursive detonation order without changing the rule or returned result.
 const fire=eng._utahaDetonateMark
 eng._utahaDetonateMark=function(owner,m,...args){seen.push(p(m.col,m.row));return fire.call(this,owner,m,...args)}
 const res=eng.行动(name,skill.名称,pointWithMode)
 assert.equal(res.成功,true,res.错误)
 const after=eng.获取状态()
 const plan=planBoardAction({skill:{...skill,variant},source:after.单位.find(u=>u.出场称呼===name),before:start,state:after,events:res.事件})
 assert.deepEqual(seen,order.map(m=>p(m.col,m.row)))
 assert.deepEqual(plan.marks.filter(z=>z.burst).map(z=>z.pos),seen)
 assert.equal(after.roseMarks.length,3-seen.length)
 assert.equal(plan.strikes[0].at,plan.marks.find(m=>m.pos.列===5&&m.pos.行===3).at)
}
{
 const {eng,u}=scenario()
 eng._utahaPlant(u,p(4,3));eng._utahaPlant(u,p(1,1))
 const start=eng.获取状态(),old=eng._场.事件.length
 eng._saekanoStart(u)
 const plan=planBoardAction({before:start,state:eng.获取状态(),events:eng._场.事件.slice(old)})
 assert(plan.marks.some(m=>m.burst&&m.mature))
 assert(plan.marks.some(m=>m.phase==='watch'))
 const next=eng.获取状态()
 eng._saekanoStart(u)
 const done=planBoardAction({before:next,state:eng.获取状态()})
 assert(done.marks.some(m=>m.phase==='fade'&&!m.burst))
}
console.log('PASS actual engine order, automatic bloom, standby, expiration, damage timing')
const ids=new Set(),roles=new Set()
for(const id of Object.keys(dict.characters)){
 const list=roleSkills(id)
 if(!list.length)continue
 roles.add(id)
 for(const k of list){
  const effect=strokeFor('',k)
  assert(effect?.verb&&effect.object&&Number.isFinite(effect.count)&&effect.count>0,k)
  assert(!ids.has(k),k)
  ids.add(k)
 }
}
assert.equal(roles.size,66)
assert.equal(ids.size,585)
console.log('PASS 66 rosters, 585 independent effect definitions')

// Support animations can reflect silent, committed state, but may not award
// a bonus to another side, a distant unit, or a previously downed teammate.
{
 const actor={出场称呼:'加奈',阵营:'己方',档案ID:'char-oshi-kana',位置:p(3,3)}
 const ally=(n,x,y,fields={})=>({出场称呼:n,阵营:'己方',位置:p(x,y),当前资源:{生命:5},nextBoost:{bonus:.3,encore:true,end:2},...fields})
 const team=[ally('甲',4,4),ally('乙',3,5),ally('远',5,4),ally('敌',4,3,{阵营:'敌方'}),ally('倒',2,3,{濒死:true}),ally('无',3,2,{nextBoost:null})]
 const act=(id,source,target,others,previous,extra=[])=>{
   const cast={类型:'技能',技能ID:id,行动者:source.出场称呼,目标:[target.出场称呼],落点:target.位置}
   const events=[cast,...extra],state={单位:[source,...others]},before={单位:previous}
   const text=JSON.stringify({events,state,before})
   const plan=planBoardAction({skill:{...dict.skills[id],id},source,targets:[target],events,state,before})
   assert.equal(JSON.stringify({events,state,before}),text)
   return plan.labels.map(l=>[l.name,l.text])
 }
 assert.deepEqual(act('kana-active-08',actor,actor,team,[]),[['甲','合演 +30%'],['乙','合演 +30%']])
 actor.leading=true
 assert.deepEqual(act('kana-active-08',actor,actor,team,[]),[])
 const giver={...actor,档案ID:'char-oshi-ai',出场称呼:'星野爱'}
 const target={...team[0],护盾:70}
 const shield=(before,extra=[])=>act('char-oshi-ai-false-love',giver,target,[target],before,extra)
 assert.deepEqual(shield([]),[])
 assert.deepEqual(shield([{...target,护盾:20}]),[['甲','护盾 +50']])
 assert.deepEqual(shield([{...target,护盾:20}],[{类型:'获得护盾',目标:'甲',数值:50}]),[['甲','护盾 +50']])
 const wind=amount=>act('char-oshi-miyako-tailwind-shift',{...actor,档案ID:'char-oshi-miyako'},target,[target],[{...target,护盾:amount}],[{类型:'护盾',名称:'风障薄盾',目标:'甲',数值:70}])
 assert.deepEqual(wind(70),[['甲','护盾刷新']])
 assert.deepEqual(wind(20),[['甲','护盾 +50']])
 assert.deepEqual(wind(0),[['甲','护盾 +70']])
 const windCast=(id,recipient)=>act(id,{...actor,档案ID:'char-oshi-miyako'},target,[target],[{...target}],[
   {类型:'恢复',目标:recipient,资源:'专注值',数值:15},{类型:'护盾',名称:'风障薄盾',目标:'甲',数值:70}])
 assert.deepEqual(windCast('char-oshi-miyako-tailwind-shift','甲'),[['甲','护盾刷新 · 专注 +15']])
 assert.deepEqual(windCast('char-oshi-miyako-tailwind-shift','乙'),[['乙','专注 +15'],['甲','护盾刷新']])
 console.log('PASS support recipients, net shield, refresh, no duplicate labels and immutable input')
}


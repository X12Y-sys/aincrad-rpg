import assert from 'node:assert/strict'
import fs from 'node:fs'
import { planBoardAction, parseSkillMetadata, combatLabels } from '../runtime/effects/stage-renderer.js'
import { signatureFor, resolveVfxPalette, resolveVfxKind } from '../runtime/effects/tactical-vfx-kit.js'

const roles='oshi-ai akane oshi-ruby oshi-aqua oshi-kana oshi-mem oshi-miyako oshi-frill hitori nijika kikuri ryo ikuyo seika pa-san eriri utaha megumi izumi michiru shizuka haruno saki iroha yui'.split(' ')
const read=k=>JSON.parse(fs.readFileSync(new URL('../runtime/data-schemas/'+k+'.json',import.meta.url)))[k]
const portraits=read('portraits'),skills=read('skills')
const make=(id,x,y,side='己方')=>({档案ID:'char-'+id,出场称呼:id,位置:{列:x,行:y},阵营:side,操控:'是'})
const styles=new Set()
let cases=0
for(const role of roles){
  const u=make(role,2,4),portrait=portraits[u.档案ID]
  // Portrait media is supplied by the external host. Validate the link contract.
  assert.match(portrait.src,/^(?:https?:\/\/|\.\.\/assets\/portraits\/).+\.(png|webp)(?:[?#].*)?$/i,role)
  const [x,y,w,h]=portrait.eye
  assert(x>=0&&y>=0&&x+w<=1&&y+h<=1&&w*h>0)
  const stream=Object.values(skills).filter(s=>(s.ownerId===u.档案ID||s.id.startsWith(u.档案ID+'-'))&&s.用途!=='被动')
  assert(stream.length>=1,role)
  for(const skill of stream){
    const m=parseSkillMetadata(skill,u),style=signatureFor(u,m)
    assert(style?.cue&&style.role,skill.id)
    styles.add(resolveVfxPalette(m,u).slice(0,2).join('-'))
    cases++
  }
}
assert.equal(styles.size,25)
console.log('PASS 25 distinct palettes, eye crops and external portraits,',cases,'active skills')
const source=make('michiru',6,4),one=make('one',4,4,'敌方'),two=make('two',5,4,'敌方')
const q=列=>({列,行:4})
const state={单位:[source,one,two]}
const hit=(t,n)=>({类型:'伤害',行动者:'michiru',目标:t,技能名称:'雷闪穿行·电弧贯通',实际损失:n,伤害:n+6})
const damageEvents=[hit('one',123),hit('two',235)]
const events=[{类型:'技能',行动者:'michiru',施术位置:q(3),落点:q(6)},
 {类型:'位移',行动者:'michiru',起点:q(3),终点:q(6),路径:[3,4,5,6].map(q)},...damageEvents]
const snapshot=JSON.stringify({state,events})
const plan=planBoardAction({state,events,source,skill:skills['skill-michiru-zip-slash'],damageEvents})
assert.equal(plan.primary,two)
assert.equal(plan.strikes.length,2)
for(const [i,beat] of plan.strikes.entries()){
  const route=plan.tracks[0]
  assert.equal(beat.at,route.start+(i+1)*route.step)
  assert(plan.labels.some(l=>l.at===beat.at&&l.text==='-'+damageEvents[i].实际损失))
}
assert.equal(plan.first,plan.strikes[0].at)
assert(plan.freeze>0)
assert.equal(JSON.stringify({state,events}),snapshot)
console.log('PASS crossing times, actual loss, highest damage portrait and read-only inputs')
const support=make('izumi',2,4)
const relief=[{类型:'治疗',回复量:46,目标:'izumi'},{类型:'获得护盾',目标:'izumi',护盾:127}]
const heal=planBoardAction({source:support,targets:[support],skill:skills['ult-izumi-grand-starflower-scroll'],damageEvents:relief})
assert.equal(heal.primary,null)
assert.equal(heal.freeze+heal.declaration,0)
assert.equal(resolveVfxKind(heal.meta),'buff')
assert(heal.meta.shield)
assert.deepEqual(combatLabels(relief).map(x=>x.text),['+46 HP','护盾 +127'])
const miss=planBoardAction({source,targets:[one],skill:skills['basic-michiru-thunder-daggers'],damageEvents:[{类型:'闪避',目标:'one'}]})
assert.equal(miss.freeze,0)
assert.equal(miss.strikes[0].miss,true)
console.log('PASS shield, healing, self ultimate, evasion')
const pulse=planBoardAction({source,state,events:[{类型:'主鼓浪',落点:q(3)},{类型:'邻柱回响',落点:q(4)},{类型:'邻柱回响',落点:q(5)},
  {类型:'召唤',位置:q(1),颜色:'red'},{类型:'风障领域',落点:q(2)}],
  before:{roseMarks:[{id:'r1',col:4,row:2},{id:'r2',col:4,row:3}]}})
assert.deepEqual(pulse.marks.map(m=>m.kind),['drum','drum','drum','spirit','wind','rose','rose'])
assert(pulse.marks[0].at<pulse.marks[1].at&&pulse.marks[1].at<pulse.marks[2].at)
assert.deepEqual(pulse.marks[2].from,q(4))
assert.deepEqual(pulse.marks.at(-1).from,pulse.marks.at(-2).pos)
console.log('PASS field birth, drum waves, wind barrier and rose chain')


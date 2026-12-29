import { chooseRehearsalForm } from './skill-forms.js'
// Loaded by the standalone developer sandbox, never by a saved encounter.
// There is deliberately no reference to the current host, its engine or any bridge.
import Engine from '../engine/rules-and-grid.js'
import {testSkillIds} from './test-battle.js'

const pos=(列,行)=>({列,行})
const distance=(a,b)=>Math.abs(a.列-b.列)+Math.abs(a.行-b.行)
const ordered=(cells,at)=>cells.slice().sort((a,b)=>distance(a,at)-distance(b,at))
const atCell=(units,point)=>units.find(u=>distance(u.位置,point)===0)
const story='skill-ebina-dual-storyboard'
const detonate='skill-utaha-detonate-close'
const roleOf=(builder,key)=>builder.characters[key]?.name||key
const permittedFailure='海老名的原技能会拦截友方伤害。可点「预览演出」看动作，或用连线修复版试招。'

function ally(builder,key,position){
 const skills=builder.skills
 const learned=[...new Set(testSkillIds(skills,key))].filter(id=>skills[id]&&(skills[id].minLevel||1)<=49)
 let slots=9
 const gear=learned.filter(id=>skills[id].slotCost===0||skills[id].用途==='被动'||
   ['char-akane-analyze','char-akane-enact','kana-stage-switch'].includes(id)||slots-->0)
 return builder.build({档案ID:key,出场称呼:roleOf(builder,key),等级:49,位置:position,精神判定启用:false,操控:'是',
    ...(learned.length?{learnedSkillIds:learned,equippedSkillIds:gear}:{})},'己方')
}

function dummy(builder,n,position){
 const name='演练木桩'+n
 const u=builder.build({档案ID:'f01-m1-tusker-boar',等级:49,位置:position,出场称呼:name,显示名称:name,精神判定启用:false,等阶:'普通'},'敌方')
 u.常态数值.最大生命=u.当前资源.生命=30000
 u.常态数值.闪避=0
 return u
}

function lineup(builder,key,id){
 const span=Number(builder.skills[id]?.射程||0)
 const wide=span>=3&&builder.skills[id]?.目标!=='自己'&&!/cross-slash|dual-role|improvisation/.test(id)
 const first=wide?pos(5,4):pos(4,4)
 let friends=[pos(2,3),pos(2,5)],enemies=[first,pos(6,3),pos(6,5)],hero=pos(3,4)
 if(['skill-silica-assist-lash','skill-silica-honey-bread','skill-sachi-window-rest','skill-momoka-spread','skill-nyamu-prime-time','skill-soyo-tide-reset'].includes(id)){
   enemies=[pos(4,4),pos(6,4),pos(5,3)];friends=[pos(3,3),pos(2,5)]
 }else if(id==='skill-megumi-passing-blade'){
   hero=pos(2,4);enemies=[pos(3,4),pos(4,4),pos(6,4)]
 }else if(id===story){
   hero=pos(4,5);friends=[pos(2,3),pos(6,3)];enemies=[pos(4,3),pos(5,3),pos(6,5)]
 }else if(key==='char-utaha'){
   enemies=id===detonate?[pos(5,4),pos(4,1),pos(4,6)]:[pos(5,4),pos(6,4),pos(5,2)]
 }else if(id==='char-yukino-hex-resonance'){
   enemies=[pos(4,4),pos(5,3),pos(5,5)]
 }else if(/^char-nijika-/.test(id)){
   enemies=[pos(5,4),pos(6,3),pos(6,5)]
 }else if(/dual-pierce|silent-bassline|solar-cannon|passing-blade/.test(id)){
   hero=pos(2,4);friends=[pos(2,2),pos(1,5)];enemies=[pos(4,4),pos(5,4),pos(6,4)]
 }else if(/crimson-maelstrom|winter-sweep|sanctuary-slam|swallowtail-feint|tactical-response|own-the-stage|supernova|kana-active-06/.test(id)){
   friends=[pos(2,2),pos(2,6)];enemies=[pos(4,4),pos(3,3),pos(3,5)]
 }else if(/sunflower-rescue|emergency-care|pact-dividend|shadow-swap/.test(id))friends=[pos(3,2),pos(1,5)]
 return [
   ally(builder,key,hero),
   ally(builder,key==='char-ryo'?'char-izumi':'char-ryo',friends[0]),
   ally(builder,key==='char-ikuyo'?'char-michiru':'char-ikuyo',friends[1]),
   ...enemies.map((q,i)=>dummy(builder,i+1,q))
 ]
}

// Each call constructs fresh units and a disposable field. Unlocks, status instances,
// HP and skill histories below belong to this one rehearsal only.
export function prepareTrial(builder,key,id,variant='single',view=s=>s){
 const form=chooseRehearsalForm(id,variant)
 id=form.id
 const {leading,...options}=form.opts
 if(id===story&&typeof Engine.prototype._分镜搭档!=='function')return {reason:permittedFailure}
 const units=lineup(builder,key,id)
 const [caster,friend,helper,front]=units,actor=caster.出场称呼
 const engine=new Engine({战斗名称:'独立试招',随机种子:290518,单位:units})
 engine._场.testOnly=true
 engine.切换验收行动者(actor,true)
 const unit=t=>engine._单位(t.出场称呼)
 const topUp=()=>{
   const u=unit(caster)
   u.当前行动点=u.行动点上限
   u.当前资源.专注值=100
   u.当前资源.魔力=u.常态数值.最大魔力
   return u
 }
 let source=prepareCastConditions(engine,id,actor,friend.出场称呼,front.出场称呼)
 const prep=(name,t)=>{
   const r=engine.行动(actor,name,t.位置,t.出场称呼)
   if(!r.成功)throw Error(r.错误||'无法准备前置动作')
   source=topUp()
 }
 for(const t of [friend,helper]){
   const v=unit(t)
   v.当前资源.生命=Math.max(1,Math.round(v.当前资源.生命*(/emergency-care/.test(id)?.18:.38)))
   if(/phase-align|spotlight-cheer|tailwind-shift|ikuyo-|encore-crescendo/.test(id))v.当前资源.专注值=40
   if(id==='skill-pa-san-phase-align')v.当前资源.魔力=Math.round(v.常态数值.最大魔力*.50)
 }
 if(id==='skill-heathcliff-calm-mend'||id==='skill-silica-honey-bread')source.当前资源.生命=Math.floor(source.常态数值.最大生命*.5)
 if(/-cold-reset|-honey-bread|-window-rest|-calibrate|-steady-rest|-tempo-fortify|-breeze-parry|-lore-cheer/.test(id)){
   source.当前资源.专注值=40
   source.当前资源.魔力=Math.round(source.常态数值.最大魔力*.60)
 }
 if(/-honey-bread|-window-rest|-tide-reset/.test(id))unit(friend).当前资源.专注值=40
 // These recovery skills need an actual deficit in the disposable drill.
 if(id==='char-ryo-eat-grass')source.当前资源.专注值=40
 if(id==='skill-ryo-cost-calc')source.当前资源.魔力=Math.round(source.常态数值.最大魔力*.50)
 const mem=/^char-oshi-mem-(viral-spread|sustain|reverse-edit|pin-trend)$/.test(id)
 if(key==='char-utaha'){
   source.saekanoMeter=4
   if(id===detonate||id.endsWith('metronome-finale')){
     for(const [x,y,open] of [[4,2,true],[5,3,false],[4,5,false]])engine._utahaPlant(source,pos(x,y),open)
   }else if(/rewrite-draft|venom-critique/.test(id)){
     engine._utahaPlant(source,pos(4,4));engine._utahaPlant(source,pos(5,5))
   }
 }
 if(/^skill-eriri-(recompose|canvas-burst)$/.test(id)){
   prep(source.技能.find(s=>s.id==='char-eriri-summon-spirit').名称,{位置:pos(4,3)})
 }
 if(id==='char-yukino-hex-resonance'){
   engine._yukinoPlaceCrystal(source,pos(4,3))
   engine._yukinoPlaceCrystal(source,pos(4,5))
 }
 if(id==='char-saki-cross-reckon'||id==='skill-saki-zero-reckoning'){
   source.sakiMeter=4
   engine._sakiApplyFrost(source,unit(front),3)
 }
 if(/^char-nijika-(accent-gather|cymbal-detonate|encore-crescendo)$/.test(id)){
   engine._place(source,pos(4,3));engine._place(source,pos(5,5))
 }
 if(id==='char-ikuyo-kitaura-burst'||id==='char-seika-starry-anchor')source.meter=3
 if(id==='char-oshi-ai-idol')source.stageStars=9
 if(key==='char-oshi-ruby')source.starlight100=10000
 if(key==='char-akane'){
   source.characterArtifactUnlocks={...source.characterArtifactUnlocks,'akane-full-immersion':true}
   if(/-(enact|improvisation|dual-role)$/.test(id))prep('分析',friend)
   if(/-(improvisation|dual-role)$/.test(id))prep('演绎',source)
   if(id==='char-akane-solo-finale')prep('自我诠释',source)
 }
 if(id==='char-oshi-mem-reverse-edit'||id==='oshi-aqua-symptomatic-care'){
   engine._施加状态(unit(friend),{名称:'试演·虚弱',效果:[{类型:'属性修正',属性:'攻击',数值:-.2,计算方式:'增加比例',叠加类别:'常规属性变化'}],
     持续回合:2,开始时机:'立即',计时节点:'自身回合结束',触发规则:[]},unit(front),{})
 }else if(mem)prep('满分应援',friend)
 const equipped=source.技能.find(s=>s.id===id)
 if(!equipped)return {reason:'独立阵容未装配此招，仍可预览演出。'}
 if(leading!=null&&!!source.leading!==leading){
   const sw=source.技能.find(s=>s.id==='kana-stage-switch')
   if(!sw)return {reason:'此试招缺少临场切换'}
   prep(sw.名称,source)
 }
 const hint=engine.可选落点(actor,equipped.名称,options)[0]
 const castSkill=engine._扩展准备(source,equipped,{...(hint||source.位置),...options})
 const target=castSkill.目标
 let dest=id==='char-akane-dual-role'?helper.位置:target==='自己'?source.位置:
    mem||/友方|己方/.test(target)?friend.位置:front.位置
 if(id==='skill-megumi-passing-blade')dest=pos(5,4)
 if(id===detonate)dest=pos(5,3)
 if(/place-pillar|drum-barricade|accent-gather|cymbal-detonate|encore-crescendo|summon-spirit|place-mirror|starry-anchor/.test(id))dest=pos(4,3)
 if(/plant-rose|plot-pull|quiet-slip|beat-dash|star-step|eriri-recompose|set-domain/.test(id))dest=pos(4,4)
 if(/group-budget|escape-route|scroll-bloom|sunflower-field/.test(id))dest=pos(2,4)
 if(/quick-tint|warm-biscuit|supply|gentle-mediation|retreat/.test(id))dest=friend.位置
 const before=view(engine.获取状态(),engine._场)
 const cells=ordered(engine.可选落点(actor,equipped.名称,options),dest)
 let reason='当前技能没有合法落点。'
 for(const at of cells){
   const occupant=atCell(before.单位,at)
   const n=target==='自己'?actor:target==='指定位置'||equipped.范围?.形状==='直线'&&id!==story?undefined:occupant?.出场称呼
   const point={...at,...options}
   if(id===detonate)point.variant=variant==='all'?'all':'single'
   if(id==='char-nijika-drum-barricade')point.second=ordered(cells,pos(4,5)).find(q=>distance(q,at)>0)
   if((mem||id==='char-akane-dual-role'||id==='oshi-aqua-symptomatic-care')&&n){
     const first=engine.运营候选(actor,equipped.名称,n)[0]
     if(!first&&id!=='oshi-aqua-symptomatic-care')continue
     if(first){
       if(id==='char-akane-dual-role')point.borrowId=first.id
       else point.instanceId=first.id
       if(id==='char-oshi-mem-viral-spread')point.receiverNames=engine.运营接收候选(actor,equipped.名称,n,first.id).slice(0,2).map(r=>r.name)
     }
   }
   if(id==='char-oshi-miyako-tailwind-shift'&&n){
     point.windDestination=ordered(engine.顺风落点(actor,n),pos(4,2)).find(q=>distance(q,at)>0)
   }
   const r=engine.行动(actor,equipped.名称,point,n)
   if(!r.成功){reason=r.错误||reason;continue}
   const events=r.事件,cast=events.find(e=>e.类型==='技能'&&e.技能ID===id)
   if(!cast)return {reason:'该招未生成技能事件。'}
   const state=view(engine.获取状态(),engine._场),acting=state.单位.find(u=>u.出场称呼===actor)
   const names=new Set([cast.目标,...events.filter(e=>e.类型!=='技能').map(e=>e.目标)].flat())
   const skill={...builder.skills[id],...castSkill,...options,id,名称:cast.技能名称,范围:cast.演出范围||equipped.范围,
     ...(point.variant?{variant:point.variant}:{}),暴击:events.some(e=>e.类型==='伤害'&&(e.暴击==='是'||e.暴击===true))?'是':'否'}
   return {source:acting,skill,events,before,state,cells:cast.格子||[at],
     targets:state.单位.filter(u=>names.has(u.出场称呼)),trial:true,fixture:false}
 }
 return {reason}
}

// Keep only one, short line. The engine has two shield event formats and some
// passives only change the snapshot. A refreshed shield is not a net gain.
export function trialOutcome(events,scene={}){
 const rows=scene.state?.单位||[],old=scene.before?.单位||[]
 const before=new Map(old.map(u=>[u.出场称呼,u]))
 const shieldRows=events.filter(e=>e.类型==='获得护盾'||e.类型==='护盾')
 const grants=new Map()
 for(const e of shieldRows){
   const n=Number(e.数值??e.护盾)||0
   if(n>0&&e.目标)grants.set(e.目标,(grants.get(e.目标)||0)+n)
 }
 const shields=new Map(),counted=new Set()
 for(const unit of rows){
   const n=unit.出场称呼,was=before.get(n)
   if(!was)continue
   if(was.护盾!=null||unit.护盾!=null)counted.add(n)
   const delta=Number(unit.护盾||0)-Number(was.护盾||0)
   if(delta>0)shields.set(n,delta)
 }
 for(const [k,value] of grants)if(!counted.has(k))shields.set(k,value)
 const amounts={生命:0,魔力:0,专注值:0},victims=new Set(),healed=new Set()
 let damage=0
 for(const e of events){
   if(e.类型==='伤害'){
     const dealt=(Number(e.生命损失??e.实际损失??e.伤害)||0)+(Number(e.护盾损失)||0)
     if(dealt>0){damage+=dealt;victims.add(e.目标)}
   }
   const resource=e.类型==='治疗'?'生命':e.类型==='恢复'?e.资源:null
   if(!resource||!Object.hasOwn(amounts,resource))continue
   const n=Number(e.回复量??e.数值??0)
   if(n>0){amounts[resource]+=n;if(resource==='生命')healed.add(e.目标)}
 }
 return {damage:Math.round(damage),hits:victims.size,heal:Math.round(amounts.生命),healed:healed.size,
  mp:Math.round(amounts.魔力),focus:Math.round(amounts.专注值),shield:Math.round([...shields.values()].reduce((a,v)=>a+v,0)),
  shieldCount:shields.size,refresh:!shields.size&&grants.size>0}
}

export function trialSummary(events,scene={}){
 const cast=events.find(e=>e.类型==='技能')||{},id=cast.技能ID
 const now=scene.state?.单位||[],previous=scene.before?.单位||[]
 const source=scene.source||{},target=now.find(v=>v.出场称呼===cast.目标?.[0])||{}
 const old=unit=>previous.find(v=>v.出场称呼===unit.出场称呼)
 const {damage,hits,shield,shieldCount,refresh,heal,healed,mp,focus}=trialOutcome(events,scene)
 const event=t=>events.find(e=>e.类型===t)
 const result=[]
 if(damage)result.push('伤害 '+damage+'（'+hits+' 人）')
 if(shield)result.push('护盾 +'+shield+(shieldCount>1?'（'+shieldCount+' 人）':''))
 else if(refresh)result.push('护盾刷新')
 if(heal)result.push('治疗 +'+heal+(healed>1?'（'+healed+' 人）':''))
 if(result.length&&!refresh)return result.join(' · ')
 const marks=events.filter(e=>e.类型==='埋设伏笔'),pillars=events.filter(e=>e.类型==='节拍音柱')
 if(marks.length)return '埋设 '+marks.length+' 枚伏笔'
 if(pillars.length)return '布置 '+pillars.length+' 根音柱'
 if(event('召唤'))return '召唤 '+event('召唤').目标
 for(const t of ['立镜','展开花田'])if(event(t))return t+' · '+event(t).持续回合+' 回合'
 if(event('临时AP'))return '临时 AP +'+event('临时AP').数值
 if(focus)result.push('专注 +'+focus)
 if(mp)result.push('魔力 +'+mp)
 if(result.length)return result.join(' · ')
 for(const t of ['分析','演绎'])if(event(t))return t+'对象 · '+event(t).目标
 for(const t of ['持续营业中','热搜置顶'])if(event(t))return t+' · 剩余 '+event(t).剩余回合+' 回合'
 if(event('临场切换'))return '切换为'+event('临场切换').模式
 if(event('破绽'))return '标记破绽 · '+event('破绽').目标
 if(event('状态施加')?.状态名称)return '施加「'+event('状态施加').状态名称+'」'
 const move=event('移动')||event('位移')
 if(move?.终点)return '移动至第 '+move.终点.列+' 列第 '+move.终点.行+' 行'
 const bonus=now.filter(v=>v.nextBoost&&!old(v)?.nextBoost)
 if(bonus.length)return '下次技能强化 × '+bonus.length
 if(id?.startsWith('char-pa-san-gain-')&&source.boost)return '推子增压 · '+source.boost+' 档'
 if(id==='skill-iroha-renegotiate'&&source.irohaMeter>old(source)?.irohaMeter)return '甜心筹码 +'+(source.irohaMeter-old(source).irohaMeter)
 if(id==='skill-ebina-plot-twist'&&source.ebinaPlotTwistTurn)return '协同加戏 · 本回合生效'
 if(id==='char-akane-psychological-sketch'&&target.insight?.[cast.行动者])return '洞察 '+target.insight[cast.行动者]+'/5'
 if(id==='char-akane-behavior-rehearsal'&&target.rehearsal)return '预演目标 · '+target.出场称呼
 if(id==='char-akane-improvisation'&&source.improv)return '即兴改编生效'
 if(id==='char-akane-dual-role'&&cast.落点?.borrowId)return '借用技能 · '+target.出场称呼
 if(id==='char-akane-empathic-sketch'&&target.resonance)return '共鸣对象 · '+target.出场称呼
 if(id==='char-akane-self-interpretation'&&source.selfForm)return '进入本色演绎'
 if(id==='char-oshi-ai-encore'&&target.pendingEncore)return '安可待触发 · '+target.出场称呼
 if(id==='oshi-aqua-tactical-order'&&target.order)return '战术指令 · '+target.出场称呼
 if(id==='kana-active-02'&&source.tearTarget)return '迟疑 · '+source.tearTarget.name
 if(id==='char-oshi-frill-calm-stance'&&source.calm&&source.keen)return '见切步 · 锐意'
 // Use actual event targets and remaining duration. Refresh and summons have no HP delta.
 const change=event('切换形态')
 if(change?.形态)return '切换为'+change.形态+(source.exp31State?.duration?' · '+source.exp31State.duration+' 回合':'')
 const objs=events.filter(e=>e.类型==='放置物件')
 if(objs.length){
   const kinds=new Set(objs.map(x=>x.名称))
   const turns=objs[0].持续回合
   return '布置'+[...kinds].join('、')+(objs.length>1?' × '+objs.length:'')+(turns&&turns<100?' · '+turns+' 回合':'')
 }
 if(id==='char-heathcliff-bastion')return source.exp31State?.bastion?'壁垒展开 · 进入防御姿态':'壁垒解除'
 if(id==='skill-soyo-tide-reset'&&source.exp31State?.tide)return '刷新水影锚点 · 下次治疗和护盾 +30%'
 const grants=events.filter(e=>['持续伤害附着','增益','减益'].includes(e.类型)&&e.名称)
 if(grants.length){
   const first=grants[0],other=grants.filter(x=>x.名称===first.名称)
   const n=new Set(other.map(x=>x.目标)).size
   const unit=n>1?n+' 人':first.目标
   return unit+' · '+first.名称+(first.持续回合&&first.持续回合<100?' '+first.持续回合+' 回合':'')
 }
 const cleanse=events.find(e=>['驱散','净化'].includes(e.类型))
 if(cleanse)return cleanse.类型+' '+cleanse.数值+' 项状态'
 const reset=now.flatMap(v=>Object.entries(v.冷却||{}).filter(([name,turns])=>(old(v)?.冷却?.[name]||0)>turns))
 if(reset.length)return '缩短冷却 · '+reset[0][0]

 return '已完成施放'
}


// Independent drills only. Put conditional actions into a playable position with real casts.
export function prepareCastConditions(engine,id,actor,friendName,enemyName){
 const get=n=>engine._单位(n),hero=()=>get(actor),front=()=>get(enemyName)
 const point=(x,y)=>({列:x,行:y})
 const cast=(key,p,who,by=actor)=>{
   const v=get(by),s=v.技能.find(k=>k.id===key||k.名称===key)
   if(!s)throw Error('演练前置技能未装配 '+key)
   const r=engine.行动(by,s.名称,p,who)
   if(!r.成功)throw Error(key+' / '+r.错误)
 }
 if(id==='ult-yukino-cryo-nuke')engine._yukinoSpawnHusk(hero(),point(4,3))
 if(id==='char-yukino-hex-resonance')engine._yukinoPlaceCrystal(hero(),front().位置)
 if(id==='char-yumiko-ruby-verdict')engine._yumikoAddRuby(hero(),1)
 const blank=()=>engine._arNear(hero(),hero().位置,2)[0]
 if(id==='char-kirito-return'||id==='skill-kirito-exit-step'){
   cast('char-kirito-exit',blank())
   if(id==='char-kirito-return')cast('普通武器攻击',front().位置,enemyName)
 }
 if(id==='skill-soyo-tide-reset')cast('char-soyo-water-anchor',get(friendName).位置,friendName)
 if(id==='skill-nyamu-prime-time')cast('char-nyamu-spotlight',get(friendName).位置,friendName)
 if(id==='skill-sakiko-accelerando')cast('char-sakiko-crescent-chant',hero().位置,actor)
 if(id==='skill-tomo-ice-lock')cast('char-tomo-frost-domain',front().位置)
 if(id==='skill-diabel-oath-guard'||id==='ult-diabel-dawn-consensus')cast('char-diabel-flag',hero().位置)
 if(id==='skill-keita-reserve-fund')cast('char-keita-roll',get(friendName).位置,friendName)
 if(id==='skill-momoka-spread')cast('skill-momoka-arc-slash',front().位置,enemyName)
 if(id==='char-mutsumi-mask-switch'||id==='ult-mortis-crimson-finale'){
   cast('char-mutsumi-marionette',blank())
   cast('skill-mutsumi-silence-call',hero().位置,actor)
   const effect={类型:'造成伤害',数值来源:'固定数值',数值:10,伤害类型:'物理',元素:'无',失衡增加:0}
   const u=front(),t=hero(),s={名称:'木桩反击',用途:'攻击',误伤友方:'否',作用自身:'否',范围:{形状:'单体'},效果:[effect]}
   engine._伤害(effect,u,t,{技能:s,技能序号:engine._场.技能序号,攻击者:u,目标:[t],来源类别:'主动技能'},null)
   if(t.exp31State.threads!==4)throw Error('人偶未能正确承担伤害')
   if(id==='ult-mortis-crimson-finale')cast('char-mutsumi-mask-switch',hero().位置,actor)
 }
 if(id==='skill-silica-assist-lash'){
   cast('char-silica-partner-whistle',get(friendName).位置,friendName)
   engine.切换验收行动者(friendName,true)
   cast('skill-ryo-frost-cut',front().位置,enemyName,friendName)
   engine.切换验收行动者(actor,true)
 }
 const u=hero()
 u.当前行动点=u.行动点上限
 u.当前资源.专注值=100
 u.当前资源.魔力=u.常态数值.最大魔力
 return u
}

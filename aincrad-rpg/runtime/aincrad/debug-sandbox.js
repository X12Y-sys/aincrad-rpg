import {formBook,rehearsalForms,chooseRehearsalForm} from './skill-forms.js'
import {roseOrder} from '../effects/rose-field.js'
import {roleSkills} from '../effects/tactical-vfx-kit.js'
import {mountBattle, damageEventsOf, attackTier} from '../ui/battle-host.js'
import {prepareTrial,trialSummary} from './skill-rehearsal.js'
import Engine from '../engine/rules-and-grid.js'
import Builder from '../engine/unit-builder.js'
import {loadArtifactCatalog} from '../engine/character-artifacts.js'
import {loadDictionaries} from './session.js'
import {isolatedBridge,testSkillIds,testRoster} from './test-battle.js'

const presets={relay:'tomori anon soyo sakiko mutsumi',arc:'momoka nina tomo subaru rupa hitori',guard:'keita player tetsuo kirito klein',sao5:'asuna argo sachi lisbeth silica',mana:'mana uika tomori soyo',props:'eriri utaha mutsumi tomori mana',winter:'yumiko yukino haruno yui saki',rose:'utaha eriri megumi izumi michiru',oshi8:'oshi-ai oshi-aqua oshi-ruby oshi-kana oshi-mem oshi-miyako oshi-frill akane',sisters:'seika nijika kikuri','pa-interrupt':'pa-san','ryo-line':'ryo nijika','ikuyo-solar':'ikuyo hitori nijika',oregairu9:'shizuka haruno saki iroha yui komachi yumiko yukino hina-ebina',oregairu5:'shizuka haruno saki iroha yui',oregairu2:'shizuka haruno seika ryo oshi-miyako',saekano5:'eriri utaha megumi izumi michiru',saekano3:'eriri utaha megumi',bocchi7:'ryo ikuyo seika pa-san kikuri hitori nijika',mygo5:'tomori soyo taki rana anon',avemujica5:'sakiko mutsumi nyamu uika umiri',gbc5:'nina momoka subaru tomo rupa',sao6:'kirito klein agil diabel kibaou heathcliff',blackcats4:'keita tetsuo sasamaru ducker',oregairuM4:'hachiman saika zaimokuza hayato',saekanoM2:'tomoya iori','all-stars':'seika nijika ryo ikuyo pa-san oshi-ai oshi-ruby oshi-kana'}
const presetNames={
 relay:'联动 · 递星与咏唱',arc:'联动 · 传导与引爆',guard:'联动 · 代伤与救援',
 props:'画灵、伏笔与人偶',winter:'火雨、花田与冰镜',sao5:'SAO · 女生五人',mana:'真奈 · 一人一半',
 rose:'路人女主 · 蔷薇伏笔',oregairu9:'春物 · 全员',bocchi7:'孤独摇滚 · 全员',oshi8:'我推的孩子 · 全员',
 sisters:'伊地知姐妹与菊里','pa-interrupt':'蓄力打断','ryo-line':'直线贯穿','ikuyo-solar':'喜多 · 救场',
 oregairu5:'春物 · 五人组',oregairu2:'静与阳乃 · 混编',saekano5:'路人女主 · 常规',saekano3:'路人女主 · 三人组',mygo5:'MyGO!!!!! · 五人',avemujica5:'Ave Mujica · 五人',gbc5:'GBC 刺刺 · DoT五人',sao6:'SAO 先遣 · 六人',blackcats4:'月夜黑猫团 · 男队四人',oregairuM4:'春物 · 男生四人',saekanoM2:'路人女主 · 男生二人','all-stars':'跨队联合'
}
const cell=(列,行)=>({列,行}),same=(a,b)=>a.列===b.列&&a.行===b.行
const buttons=labels=>labels.split('|').map(x=>'<button>'+x+'</button>').join('')
export async function mountDebugSandbox(root,options={}){
 const [dict,catalog]=await Promise.all([loadDictionaries(['characters','enemies','bosses','skills','maps','progression','portraits','statuses','items']),loadArtifactCatalog()])
 dict.skills.protectionRule={cost:20,resource:'专注值',side:'己方'}
 const roster=new Map(testRoster.map(([id,n])=>[id,n]))
 for(const c of Object.values(dict.characters.characters))if(c.combatEnabled)roster.set(c.id,c.name)
 const groups=['saekano5','bocchi7','oshi8','oregairu9','mygo5','avemujica5','gbc5','sao6','blackcats4','oregairuM4','saekanoM2','sao5','justmana'].map(k=>new Set((k==='justmana'?'mana':presets[k]).split(' ').map(x=>'char-'+x)))
 const panel=document.createElement('aside'),toggle=document.createElement('button')
 panel.id='lab';toggle.id='toggleLab';toggle.textContent='演练 ◂';panel.hidden=true
 root.after(panel,toggle)
 const $=k=>panel.querySelector('#'+k)
 panel.innerHTML=`<h2>✧　战棋演练室<a id="galleryLink" href="./gallery.html" target="_blank" rel="noopener">角色图鉴 ↗</a></h2>
 <select id="preset" aria-label="演练阵容">${Object.entries(presetNames).map(([k,n])=>'<option value="'+k+'" title="'+k+'">'+n+'</option>').join('')}</select>${buttons('重置预设')}
 <section class="folio-controls">角色 <select id="unit" aria-label="试招角色"></select><br><select id="showSkill" aria-label="预览技能"></select><select id="roseSelect" aria-label="试招形态" hidden><option value="single">定点收束</option><option value="all">全卷引爆</option></select><div class="folio-actions"><button id="playScore" type="button">预览演出</button><button id="playTrial" type="button" aria-describedby="trialHint">独立试招</button></div><small class="trial-tip" id="trialHint">试招会临时排阵并补齐条件，结束后回到原战局。</small><output id="note" aria-live="polite"></output></section>
 <details><summary>自由编成 · <span id="count"></span></summary>
 <select id="filter"><option>全部</option><option>路人女主</option><option>孤独摇滚</option><option>我推的孩子</option><option>春物</option><option>MyGO!!!!!</option><option>Ave Mujica</option><option>GBC</option><option>SAO 先遣</option><option>月夜黑猫团</option><option>春物男生</option><option>路人男生</option><option>SAO 女生</option><option>真奈</option><option>玩家</option></select><input id="rosterSearch" type="search" placeholder="搜角色名…" style="width:100%;margin-top:4px;padding:4px 7px;background:#0f2340;border:1px solid #315271;color:#daedff;border-radius:6px">
 <div id="roster"></div></details>
 <section><b id="lv"></b> <input aria-label="等级" id="level" type="range" min="1" max="49" value="49"><br>
 ${buttons('Lv.1|Lv.30|Lv.49')}<br>
 <label><input type="checkbox" id="gear">专属圣物</label><label><input type="checkbox" id="love">恋情圣物</label></section>
 <section><output id="stats"></output>
 ${buttons('+2 AP|满 AP|满 MP|专注 100|清空 CD|HP 30%|回满 HP|清状态|满专属资源槽|全员满资源')}</section>
 <section>${buttons('挂蓄力|防御增益 ×2|减速 / 失衡|生成木桩|生成蓄力精英')}</section>
 <section>${buttons('放 / 拆墙|瞬移选中单位')}</section>
 <details open><summary>结算战报 · 最新在上</summary><pre id="log"></pre></details>`
 let host,team,mode='',serial=0,selected='',raf=0
 const preset=$('preset'),level=$('level'),unit=$('unit')
 preset.value=Object.hasOwn(presets,options.preset)?options.preset:'saekano5'
 const engine=()=>host.engine,field=()=>engine()._场
 const chosen=()=>field().单位.find(v=>v.出场称呼===selected)
 const builder=new Builder(dict)
 function flags(){
  const variables={character_artifact_unlocks:{},relationship_records:{},player_inventory:{}}
  for(const id of team)variables.relationship_records[id]={met:true,status:$('love').checked?'lover':'friend',consentEventId:$('love').checked?'test-only':undefined,mutualConsent:true,ageCompatible:true,playerAdult:true,trustConfirmed:true,bandReunited:true,chapelMutualAid:true}
  // The three optional presets affect this isolated battle only.
  const example={
    relay:['tomori-anon-bandaid','tomori-mygo-star','soyo-tomori-pebble','tomori-sakiko-sheet','mutsumi-sakiko-ribbon'],
    arc:['duo-nina-momoka','duo-nina-tomo','duo-nina-subaru','duo-tomo-rupa','duo-subaru-tomo','cross-nina-hitori'],
    guard:['duo-keita-tetsuo','keita-five-pouch','tetsuo-hemp-wrap','kirito-bread-charm','klein-pizza-ticket','duo-kirito-klein']
  }[preset.value]||[]
  for(const id of example){
    const a=catalog.artifacts['artifact-'+id]
    if(a&&team.has(a.characterId))(variables.character_artifact_unlocks[a.characterId]??={})[a.effectId]=true
  }
  for(const a of Object.values(catalog.artifacts)){
   const romance=/romance|love|exclusive-idol|starlight-with-you|someone-to-rely-on/.test(a.questId)
   if($(romance?'love':'gear').checked)(variables.character_artifact_unlocks[a.characterId]??={})[a.effectId]=true
  }
  return variables
 }
 function build(id,位置,v){
  const skills=dict.skills.skills,lv=+level.value
  let slots=3+Math.floor((lv-1)/8)
  const ids=[...new Set(testSkillIds(skills,id))].filter(k=>skills[k]&&(skills[k].minLevel||1)<=lv)
  const equipped=ids.filter(k=>skills[k].slotCost===0||skills[k].用途==='被动'||['char-akane-analyze','char-akane-enact','kana-stage-switch'].includes(k)||slots-->0)
  return builder.build({档案ID:id,出场称呼:roster.get(id),等级:lv,位置,操控:'是',精神判定启用:false,characterArtifactUnlocks:v.character_artifact_unlocks[id],...(ids.length?{learnedSkillIds:ids,equippedSkillIds:equipped}:{})},'己方')
 }
 function enemy(位置,elite){
  const 出场称呼=(elite?'蓄力精英':'木桩')+(++serial)
  const u=builder.build({档案ID:'f01-m1-tusker-boar',等级:+level.value,位置,出场称呼,显示名称:出场称呼,精神判定启用:false,等阶:elite?'精英':'普通'},'敌方')
  u.常态数值.最大生命=u.当前资源.生命=elite?15000:8000
  return u
 }
 function list(){
  $('count').textContent=team.size+' 人'
  $('roster').replaceChildren()
  for(const [id,n] of roster){
   const fi=$('filter').selectedIndex,kw=($('rosterSearch')?.value||'').trim()
   if(kw&&!n.includes(kw)&&!id.includes(kw))continue
   if(fi>0&&fi<=groups.length&&!groups[fi-1].has(id))continue
   if(fi>groups.length&&groups.some(group=>group.has(id)))continue
   const label=document.createElement('label'),box=document.createElement('input')
   box.type='checkbox';box.checked=team.has(id)
   box.onchange=()=>{if(!box.checked&&team.size===1){box.checked=true;return}
    if(box.checked&&team.size>=24){box.checked=false;$('note').textContent='己方布阵区只有 24 个空位。请先撤下一位。';return}box.checked?team.add(id):team.delete(id);rebuild()}
   label.append(box,n);$('roster').append(label)
  }
 }
 function units(){
  unit.replaceChildren(...field().单位.map(t=>new Option(t.出场称呼,t.出场称呼)))
  if(!chosen())selected=field().当前行动者
  unit.value=selected
 }
 // Isolated preview uses board coordinates only, never an engine action or a saved result.
 function syncScoreList(){
  const id=chosen()?.档案ID,menu=$('showSkill')
  if(menu.dataset.role===id)return
  menu.dataset.role=id||''
  const key=String(id||'').replace(/^char-(?:oshi-)?/,'')
  $('galleryLink').href='./gallery.html'+(roster.has(id)?'#'+encodeURIComponent(key):'')
  const ids=roleSkills(id)
  const rows=ids.filter(k=>!formBook.has(k)||formBook.get(k).forms.find(f=>ids.includes(f[4]))?.[4]===k)
  menu.replaceChildren(...rows.map(k=>new Option(formBook.get(k)?.name||dict.skills.skills[k]?.显示名称||dict.skills.skills[k]?.名称||(k==='char-akane-solo-finale'?'独幕·星夜璀璨':k),k)))
  if(rows.length)menu.value=id==='char-pa-san'?'ult-pa-san-master-mute':rows.at(-1)
  menu.onchange=()=>{
    $('note').textContent=''
    const select=$('roseSelect'),arr=rehearsalForms(menu.value)
    select.replaceChildren(...arr.map(x=>new Option(x.name,x.code)))
    select.hidden=!arr.length
    if(chosen()?.leading&&arr.some(x=>x.code==='lead'))select.value='lead'
    if(chosen()?.exp31State?.mode==='mortis'&&arr.some(x=>x.code==='ult-mortis-crimson-finale'))select.value='ult-mortis-crimson-finale'
  }
  menu.onchange()
  $('playTrial').disabled=$('playScore').disabled=!rows.length
 }
 $('playScore').onclick=async e=>{
  e.stopPropagation()
  const current=host
  if(!current||current.resolving||current.autoRunning||current.stage.finishAction)return
  const state=current.state(),source=state.单位.find(t=>t.出场称呼===selected)
  if(!source)return
  const form=chooseRehearsalForm($('showSkill').value,$('roseSelect').value)
  const {leading,...opts}=form.opts
  const id=form.id,raw=dict.skills.skills[id]||{名称:'独幕·星夜璀璨',用途:'攻击'}
  const skill={...raw,...opts,id,名称:raw.显示名称||raw.名称}
  if(id==='skill-megumi-calm-note')skill.目标=opts.variant==='heal'?'友方单体':'敌方单体'
  if(id==='oshi-ruby-supernova'&&opts.variant==='zenith')skill.目标='敌方单体'
  const otherMode=leading!=null&&!!source.leading!==leading||formBook.get(id)?.mask&&((id==='ult-mortis-crimson-finale')!==(source.exp31State?.mode==='mortis'))
  if(otherMode||id==='char-eriri-summon-spirit'){
    const hint=$('note')
    hint.textContent='将使用独立试招展示所选形态。'
    return await $('playTrial').onclick(e)
  }
  const attack=skill.用途==='攻击'||skill.用途==='控制'||skill.效果?.some(e=>e.类型==='造成伤害')
  const self=/自己|自身/.test(skill.目标||'')
  const enemy=state.单位.find(t=>t.阵营!==source.阵营&&t.当前资源?.生命>0)
  const ally=state.单位.find(t=>t!==source&&t.阵营===source.阵营&&t.当前资源?.生命>0)
  const partner=id==='skill-ebina-dual-storyboard'&&state.单位.find(t=>source.ebinaPair?.includes(t.出场称呼)&&t.阵营===source.阵营&&t.当前资源?.生命>0&&Math.abs(t.位置.列-source.位置.列)+Math.abs(t.位置.行-source.位置.行)<=skill.射程)
  const target=partner||(self?source:(/友方|己方/.test(skill.目标)?ally:/敌方/.test(skill.目标)||attack?enemy:ally))||source
  const ownerId=source.出场称呼,pt=(列,行)=>({列,行}),front=enemy?.位置||source.位置
  let at=target.位置
  const cell=pt(front.列>1?front.列-1:front.列+1,front.行)
  if(skill.目标==='指定位置'&&!attack)at=cell
  const rawMarks=state.roseMarks||[],own=rawMarks.filter(m=>m.ownerId===ownerId)
  const before={...state},after={...state}
  const event={类型:'技能',行动者:ownerId,目标:[target.出场称呼],落点:at,施术位置:source.位置,技能ID:id,技能名称:skill.名称}
  const events=[event],shadow=(p,i,mature)=>({ownerId,id:'score-'+i,col:p.列,row:p.行,mature})
  if(id.includes('utaha-')){
    const plant=(p,i,mature=false)=>{
      events.push({类型:'埋设伏笔',位置:p,行动者:ownerId,熟成:mature})
      after.roseMarks=[...(after.roseMarks||[]),shadow(p,i,mature)]
    }
    if(id==='ult-utaha-metronome-finale'){
      before.roseMarks=own.length?own:[shadow(front,1,true)]
      after.roseMarks=[shadow(front,9,true)]
    }else if(id.endsWith('detonate-close')){
      const m=own.find(m=>Math.abs(m.col-front.列)+Math.abs(m.row-front.行)<=1)||own[0]||shadow(front,1,true)
      at=pt(m.col,m.row)
      skill.variant=$('roseSelect').value
      before.roseMarks=own.length?own:[m,shadow(cell,2,true)]
      const removed=new Set(roseOrder(before.roseMarks,at,skill.variant==='all'))
      after.roseMarks=before.roseMarks.filter(x=>!removed.has(x))
    }else if(id.endsWith('plant-rose')){
      at=cell;plant(cell,1,(source.saekanoMeter||0)>=4)
    }else if(id.endsWith('plot-pull')){
      at=cell;plant(cell,1)
      if(enemy){
       const moved={...enemy,位置:cell}
       after.单位=state.单位.map(u=>u===enemy?moved:u)
       event.目标=[enemy.出场称呼]
      }
    }else if(id.endsWith('crimson-chapter')){
      at=cell;plant(cell,1);plant(front,2)
    }else{
      let one=false
      after.roseMarks=rawMarks.map(m=>{
       if(m.ownerId!==ownerId||m.mature)return m
       if(!id.endsWith('rewrite-draft')&&Math.max(Math.abs(m.col-front.列),Math.abs(m.row-front.行))>1)return m
       if(id.endsWith('venom-critique')&&one)return m
       one=true
       return {...m,mature:true}
      })
    }
  }
  event.落点=at
  if(id==='char-nijika-drum-barricade'){
    const first=pt(cell.列,Math.min(7,Math.max(2,cell.行))-1)
    const second=pt(first.列,first.行+2)
    at=first;event.落点=first
    events.push({类型:'节拍音柱',落点:first},{类型:'节拍音柱',落点:second})
  }
  const previewTarget=after.单位.find(u=>u.出场称呼===target.出场称呼)||target
  const scene={source,skill,events,before,state:after,cells:[at],targets:[previewTarget],damageEvents:[],fixture:true}
  // Ask the engine's isolated predictor for real marks, paths and impact beats when legal.
  // Skills unavailable in this loadout still have an effects-only preview.
  const equipped=source.技能?.find(s=>s.id===id)
  if(equipped){
   try{
    let point={...at,...opts}
    if(id==='char-nijika-drum-barricade')point.second=events[2].落点
    const actor=source.出场称呼
    const predict=p=>current.engine.预测行动(actor,equipped.名称,p,skill.目标==='指定位置'?null:target.出场称呼)
    let predicted=predict(point)
    if(!predicted.成功&&skill.目标==='指定位置'&&!id.includes('utaha-')&&!point.second){
      const delta=p=>Math.abs(p.列-at.列)+Math.abs(p.行-at.行)
      const candidates=current.engine.可选落点(actor,equipped.名称,point).filter(p=>delta(p)>0)
      for(const p of candidates.sort((a,b)=>delta(a)-delta(b)).slice(0,3)){
        const attempt=predict({...p,...opts})
        if(attempt.成功){point={...p,...opts};predicted=attempt;break}
      }
    }
    const cast=predicted.事件?.find(e=>e.类型==='技能'&&e.技能ID===id)
    if(predicted.成功&&predicted.状态?.单位&&cast){
      const used=new Set([cast.目标,...predicted.事件.filter(e=>e.类型!=='技能').map(e=>e.目标)].flat())
      const affected=predicted.状态.单位.filter(u=>used.has(u.出场称呼))
      const area=current.engine.范围格(actor,equipped.名称,point)||[at]
      const feedback=predicted.事件.filter(e=>['伤害','失衡增加','获得护盾','恢复','治疗','状态施加','闪避','护盾'].includes(e.类型))
      Object.assign(scene,{events:predicted.事件,state:predicted.状态,before:state,cells:area,
         targets:affected,damageEvents:feedback,fixture:false})
    }
   }catch{ /* Some variant-only skills need additional choices. Keep the visual scene. */ }
  }

  if(current.stage.skip||current.stage.reducedMotion){$('note').textContent='关闭简短演出和系统减少动态效果后再预览。';return}
  current.resolving=true
  if(!panel.hidden)toggle.click()
  const release=isolatedLabels(current.stage)
  try{
   await current.playOnBoard({...scene,
     sourcePortrait:current.getPortraitRecord(source),targetPortraits:scene.targets.map(u=>current.getPortraitRecord(u)),board:current.ground,tier:'轻'})
  }finally{
    release()
    current.resolving=false
    if(host===current&&!current.destroyed){current.render();if(panel.hidden)toggle.click();$('note').textContent=scene.fixture?'动作示意 · 本次使用演示目标，不结算。':'战斗预测 · 本次按当前局面演示，不结算。'}
  }
 }

 // A preview may finish before a long-lived damage number finishes fading.
 // Keep its labels and layout slots separate from a running encounter.
 function isolatedLabels(stage){
   const layer=stage.mapFloats,existing=new Set(layer?.children||[])
   const stacks=stage.floatStacks,boxes=stage.labelBoxes
   stage.floatStacks=new Map()
   stage.labelBoxes=[]
   return ()=>{
     for(const node of [...(layer?.children||[])])if(!existing.has(node))node.remove()
     stage.floatStacks=stacks
     stage.labelBoxes=boxes
   }
 }
 $('roseSelect').onchange=()=>{$('note').textContent=''}
 // A rehearsal renders disposable battle snapshots on the existing board.
 // The live Engine and its random state are never swapped or advanced.
 $('playTrial').onclick=async e=>{
  e.stopPropagation()
  const current=host,member=chosen(),id=$('showSkill').value,button=$('playTrial')
  if(!member||!id||!current||current.resolving||current.autoRunning||current.stage.finishAction)return
  const visible=!panel.hidden,priorText=button.textContent
  const keys=['mode','selectedSkill','selectedCell','clickedCell','preview','aimCells','impactCells','targetCells','moveCells','movePath','hoverAi','hoverKey']
  const saved=Object.fromEntries(keys.map(k=>[k,current[k]]))
  const note=$('note')
  let timeout,painted=false,release
  const camera={...current.camera},zoom=current.zoom
  current.resolving=true
  button.disabled=true
  button.textContent='准备中…'
  note.textContent=''
  panel.inert=true
  toggle.disabled=true
  try{
    const scene=prepareTrial(builder,member.档案ID,id,$('roseSelect').value,(s,f)=>current.visualState(s,f))
    if(scene.reason){note.textContent=scene.reason;return}
    const summary='独立试招 · '+(chooseRehearsalForm(id,$('roseSelect').value).name||scene.skill.名称)+' · '+trialSummary(scene.events,scene)+'。原战局未改变。'
    if(current.stage.skip||current.stage.reducedMotion){
      note.textContent=summary+' 当前已跳过动画。'
      return
    }
    await Promise.race([Promise.all([...scene.before.单位,scene.source].map(u=>current.ensurePortrait(u))),
      new Promise(resolve=>{timeout=setTimeout(resolve,1450)})])
    if(host!==current||current.destroyed)return
    if(visible){
      panel.hidden=true;toggle.textContent='演练 ◂';window.dispatchEvent(new Event('resize'))
    }
    painted=true;release=isolatedLabels(current.stage)
    current.trialPlayback=true
    Object.assign(current,{mode:'inspect',selectedSkill:null,selectedCell:null,clickedCell:null,preview:null,
      aimCells:[],impactCells:[],targetCells:[],moveCells:[],movePath:[],hoverAi:null,hoverKey:''})
    current.game.classList.add('solo-trial')
    current.renderScene(scene.before)
    const feedback=damageEventsOf(scene.events)
    await current.playOnBoard({...scene,damageEvents:feedback,tier:attackTier(feedback,scene.targets),
      sourcePortrait:current.getPortraitRecord(scene.source),targetPortraits:scene.targets.map(u=>current.getPortraitRecord(u)),
      board:current.ground,seed:7919+scene.events.length})
    note.textContent=summary
  }catch(err){
    note.textContent='未能完成试招。'+(err?.message||'请再试一次。')
  }finally{
    clearTimeout(timeout)
    release?.()
    current.trialPlayback=false
    current.resolving=false
    button.disabled=false;button.textContent=priorText
    panel.inert=false
    toggle.disabled=false
    if(painted&&host===current&&!current.destroyed){
      current.game.classList.remove('solo-trial')
      Object.assign(current,saved)
      panel.hidden=!visible
      toggle.textContent=visible?'收起 ▸':'演练 ◂'
      window.dispatchEvent(new Event('resize'))
      current.camera=camera;current.zoom=zoom
      current.render();report()
    }
  }
 }


 function report(){
  syncScoreList()
  const u=chosen();if(!u)return
  const a=engine()._数值(u),c=u.当前资源
  $('lv').textContent='Lv.'+level.value
  $('stats').textContent=Object.entries(u.六维).map(([k,v])=>k+v).join(' ')+'\nHP '+c.生命+'/'+a.最大生命+'　MP '+c.魔力+'/'+a.最大魔力+'　AP '+u.当前行动点+'\n物攻 / 魔攻 '+Math.round(a.攻击)+' / '+Math.round(a.魔攻)+'　双防 '+Math.round(a.防御)+' / '+Math.round(a.抗性)+'\nACC '+(a.命中??a.ACC??0).toFixed(1)+'　暴击 '+(a.暴击率*100).toFixed(1)+'% / '+(a.暴击伤害*100).toFixed(1)+'%\n'+(u.bandWeapon?'专武已激活 ':'')+(u.bandLove?'恋情已激活 ':'')+u.状态.filter(a=>a.生效).map(a=>a.名称+(a.sevenCount||'')).join(' ')
  if($('log').parentElement.open)$('log').textContent=field().事件.slice(-90).reverse().map(e=>{
   const parts=[e.类型,e.行动者,e.目标,e.技能名称,e.状态名称,e.来源,e.资源,e.数值,e.支付&&JSON.stringify(e.支付)]
   if(e.类型==='伤害')parts.push(e.元素+e.伤害类型,'HP −'+e.生命损失,'盾 −'+e.护盾损失,'暴击'+e.暴击,'穿透'+Math.round(100*(e.穿透||0))+'%')
   if(e.撞击==='是')parts.push('撞障')
   if(e.下回合)parts.push('次轮')
   if(e.打断)parts.push('打断蓄力')
   return parts.filter(x=>x!=null).join(' ')
  }).join('\n')
  for(const node of root.querySelectorAll('#ground polygon[data-col]')){
   const q=cell(+node.dataset.col,+node.dataset.row)
   node.classList.toggle('testwall',engine()._墙(q))
   node.classList.toggle('quietzone',!!engine()._zone7(q))
  }
 }
 function rebuild(){
  serial=0;list();mode='';$('note').textContent='';panel.querySelectorAll('button.on').forEach(n=>n.classList.remove('on'))
  const v=flags(),k=preset.value
  const order=[[3,4],[2,2],[2,6],[1,3],[1,5],[3,1],[3,7],[1,1],[1,7],[2,4],[3,3],[3,5],[1,2],[1,4],[1,6],[2,1],[2,3],[2,5],[2,7],[3,2],[3,6],[3,8],[1,8],[2,8]]
  if(k==='arc'&&team.size<=6)order[1]=[4,3]
  const allies=[...team].map((id,j)=>build(id,k==='rose'||k==='ryo-line'||k==='sisters'?cell(2+[0,1,-1][Math.floor(j/8)],[4,3,5,2,6,1,7,8][j%8]):cell(...order[j]),v))
  const foes=(k==='ryo-line'?[4,5,6]:[k==='props'||k==='winter'?7:5]).map(x=>enemy(cell(x,4),k==='pa-interrupt'))
  if(k==='arc'||k==='sao5'||k==='mygo5'||k==='avemujica5'||k==='gbc5')foes.push(enemy(cell(6,3)),enemy(cell(6,5)))
  const b=new Engine({战斗名称:'独立演练 · '+(presetNames[k]||k),combatId:crypto.randomUUID(),单位:[...allies,...foes]},dict)
  b._场.testOnly=true;b.同步运营档案(v)
  const find=id=>b._场.单位.find(t=>t.档案ID==='char-'+id)
  // Opt-in preview using ordinary, serializable rose marks. Never applied in live battles.
  if(k==='relay'){
    const s=find('sakiko'),m=find('mutsumi')
    if(s&&!s.exp31State.chanting)b._arChant(s,3,foes[0].位置,b._单位(foes[0].出场称呼))
    if(m)b._arPlant(m,'puppet',m.位置)
    $('note').textContent='已备好示例纪念物。用灯的「递星」选择爱音或祥子，查看固有被动中的剩余次数。'
  }
  if(k==='arc'){
    const n=find('nina'),m=find('momoka'),target=b._单位(foes[0].出场称呼)
    if(n)n.当前资源.专注值=0
    if(m)b._exp31ApplyDot(target,'dot-momoka-shock',m)
    $('note').textContent='已备好示例纪念物。用桃香传导弦颤，再切换仁菜查看必杀的专注消耗。'
  }
  if(k==='guard')$('note').textContent='已备好示例纪念物。启太点名铁雄后，玩家会免费加入连线。'
  if(k==='rose'&&find('utaha')){
    const author=find('utaha')
    author.saekanoMeter=4
    for(const [x,y,bloom] of [[4,2,true],[5,3,false],[4,5,false]]) b._utahaPlant(author,cell(x,y),bloom)
  }
  if(k==='props'){
    const er=find('eriri'),mu=find('mutsumi'),to=find('tomori'),ma=find('mana')
    if(er&&team.size<=5){b._eririSummon(er,'blue',cell(5,4));b._eririSummon(er,'red',cell(4,2));b._eririSummon(er,'yellow',cell(4,6))}
    if(find('utaha')){b._utahaPlant(find('utaha'),cell(6,3),true);b._utahaPlant(find('utaha'),cell(7,5),false)}
    if(mu){b._arPlant(mu,'puppet',cell(6,6),1,true);mu.exp31State.threads=4}
    if(to)b._arPlant(to,'pebble',cell(4,5),1,true)
    if(ma)b._arPlant(ma,'icing',cell(6,2),1,true)
  }
  if(k==='winter'){
    const y=find('yumiko'),snow=find('yukino'),mirror=find('haruno'),sun=find('yui')
    if(y){b._yumikoPlaceSigil(y,cell(5,2));b._yumikoRainsEnsure().push({owner:y.出场称呼,...cell(7,5),turns:2});y.yumikoRuby=4}
    if(snow){b._yukinoPlaceCrystal(snow,cell(6,3));b._yukinoSpawnHusk(snow,cell(6,6))}
    if(mirror)b._harunoPlaceMirrorAt(mirror,cell(5,4),3,true)
    if(sun)b._yuiFieldsEnsure().push({owner:sun.出场称呼,...cell(4,6),阵营:sun.阵营,turns:3})
  }
  const n=find('nijika')
  if(n&&['sisters','ryo-line'].includes(k)){const old=n.位置;n.位置=cell(3,3);b._place(n,cell(k==='sisters'?6:7,4));n.位置=old}
  if(k==='pa-interrupt')b._mark(b._单位(foes[0].出场称呼),'蓄力',4)
  if(k==='ikuyo-solar'&&find('ikuyo')){
   find('ikuyo').meter=5
   for(const t of b._bandUnits(find('ikuyo')))if(t!==find('ikuyo'))t.当前资源.生命=Math.floor(t.常态数值.最大生命*.3)
  }
  const actor=allies.find(a=>a.出场称呼===selected)||allies[0]
  selected=actor.出场称呼;b.切换验收行动者(selected,true)
  b._单位(selected).当前资源.专注值=100
  host?.destroy()
  host=mountBattle({root,payload:b.导出接续(),bridge:isolatedBridge(v,b._场.combatId),dictionaries:dict,workbench:true,testMode:true,immediateStart:true,continuation:true,portraits:dict.portraits.portraits,fallbacks:dict.portraits.fallbacks})
  units();report()
 }
 function adjustLevel(){
  const b=engine(),v=flags()
  for(const u of field().单位){
   const fresh=u.阵营==='己方'?build(u.档案ID,u.位置,v):builder.build({档案ID:u.档案ID,等级:+level.value,位置:u.位置},'敌方')
   if(u.阵营==='敌方')fresh.常态数值.最大生命=u.常态数值.最大生命
   for(const key of ['生命','魔力']){
    const max='最大'+key
    u.当前资源[key]=Math.ceil(fresh.常态数值[max]*u.当前资源[key]/Math.max(1,u.常态数值[max]))
   }
   const prev=u.行动点上限
   for(const k of ['等级','growthLevel','六维','四维','常态数值','行动点上限','技能槽'])u[k]=fresh[k]
   if(u.阵营==='己方'){
    // Normalize equipped skills with the same rules as battle entry.
    const next=b._规范单位(fresh)
    u.技能=next.技能
    u.冷却=Object.fromEntries(next.技能.map(s=>[s.名称,u.冷却[s.名称]||0]))
   }
   u.当前行动点=Math.max(0,u.当前行动点+u.行动点上限-prev)
  }
  refresh()
 }
 function reset(fromCatalog){
  selected='';team=new Set(presets[preset.value].split(' ').map(k=>k==='player'?k:'char-'+k))
  if(typeof fromCatalog==='string'&&team.has(fromCatalog)&&roster.has(fromCatalog))selected=roster.get(fromCatalog)
  else history.replaceState(null,'','?preset='+preset.value)
  rebuild()
 }
 function free(q){return !engine()._墙(q)&&!engine()._pillar(q)&&!field().单位.some(v=>same(v.位置,q))}
 function fill(t){
  const b=engine()
  if(t.档案ID==='char-mutsumi'){if(t.exp31State.mode==='mortis')t.exp31State.echo=3;else t.exp31State.threads=4}
  if(t.档案ID==='char-lisbeth')t.exp31State.heat=t.exp31State.heatCap||3
  if(t.档案ID==='char-mana'||t.档案ID==='char-tomori'||t.档案ID==='char-kirito'){
    if(t.档案ID==='char-kirito'){const p=b._arNear(t,t.位置)[0];if(p)b._arPlace(t,'exit','第二退路',p,3,t.exp31Relic?2:1)}
    else b._arPlant(t,t.档案ID==='char-mana'?'icing':'pebble',t.位置,t.档案ID==='char-mana'?2:t.exp31Relic?4:3)
  }
  if(t.meter!=null)t.meter=t.档案ID==='char-ikuyo'?5:4
   if(t.saekanoMeter!=null)t.saekanoMeter=t.档案ID==='char-izumi'?5:t.档案ID==='char-michiru'?6:4
   if(t.shizukaLightCd!=null){t.shizukaLightCd=0;t.shizukaGrit=Math.round((t.常态数值?.最大生命||500)*0.5)}
   if(t.harunoMeter!=null)t.harunoMeter=4
   if(t.sakiMeter!=null)t.sakiMeter=4
   if(t.irohaMeter!=null)t.irohaMeter=4;if(t.komachiScore!=null)t.komachiScore=5;if(t.yumikoRuby!=null)t.yumikoRuby=4
   if(t.yuiPetals!=null)t.yuiPetals=4
  if(t.档案ID==='char-kikuri')b._wine(t,t.bandWeapon?8:6)
  if(t.档案ID==='char-hitori')b._beat(t,100)
  if(t.档案ID==='char-nijika')for(const q of b._所有格().filter(free).sort((a,c)=>Math.hypot(a.列-t.位置.列,a.行-t.位置.行)-Math.hypot(c.列-t.位置.列,c.行-t.位置.行))){
   if(b._own(t).length>=(t.bandWeapon?4:3))break
   b._place(t,q)
  }
 }
 function refresh(){host.clearAim();host.render();report()}
 function act(key,button){
  const t=chosen(),b=engine(),f=field(),c=t.当前资源,a=b._数值(t)
  if(key.startsWith('Lv.')){level.value=key.slice(3);return adjustLevel()}
  if(key.startsWith('生成')){
   const q=b._所有格().find(p=>p.列>=5&&free(p));if(!q)throw Error('敌方半场已满')
   const v=b._规范单位(enemy(q,key.includes('精英')))
   f.单位.push(v);f.顺序.push(v.出场称呼);selected=v.出场称呼;units()
   if(key.includes('精英'))b._mark(v,'蓄力',4)
  }else if(['挂蓄力','防御增益 ×2','减速 / 失衡'].includes(key)){
   if(t.阵营!=='敌方')throw Error('请先选中敌方单位')
   if(key==='挂蓄力')b._mark(t,'蓄力',4)
   else if(key.startsWith('防御'))for(const i of [1,2])b._mark(t,'防御增益 '+i,3,[{类型:'属性修正',属性:'防御',计算方式:'增加比例',数值:.15}])
   else{b._bad7(t,t,'减速',2);b._累计失衡(t,100000,t,{})}
  }else switch(key){
   case '重置预设':return reset()
   case '+2 AP':t.当前行动点+=2;break
   case '满 AP':t.当前行动点=t.行动点上限;break
   case '满 MP':c.魔力=a.最大魔力;break
   case '专注 100':c.专注值=100;break
   case '清空 CD':for(const k in t.冷却)t.冷却[k]=0;break
   case 'HP 30%':case '回满 HP':c.生命=Math.floor(a.最大生命*(key==='HP 30%'?.3:1));t.濒死=t.downed=false;t.状态=t.状态.filter(x=>x.名称!=='濒死');break
   case '清状态':for(const x of [...t.状态])if(x.名称!=='濒死')b._解除(t,x);t._护盾=[];t.失衡值=0;break
   case '满专属资源槽':fill(t);break
   case '全员满资源':for(const v of f.单位){v.濒死=v.downed=false;v.状态=v.状态.filter(a=>a.名称!=='濒死');v.当前行动点=v.行动点上限;Object.assign(v.当前资源,{生命:v.常态数值.最大生命,魔力:v.常态数值.最大魔力,专注值:100});fill(v)}break
   case '放 / 拆墙':case '瞬移选中单位':
    mode=mode===key?'':key;panel.querySelectorAll('button').forEach(n=>n.classList.toggle('on',n.textContent===mode))
    $('note').textContent=mode?'点击棋盘空格，再按一次退出。':'';return
  }
  refresh()
 }
 panel.onclick=e=>{if(e.target.matches('button')){try{$('note').textContent='';act(e.target.textContent,e.target)}catch(err){$('note').textContent=err.message}}}
 const events=new AbortController()
 root.addEventListener('pointerdown',e=>{
  if(mode&&e.target.closest('polygon[data-col]')){host.dragMoved=false;e.stopPropagation()}
 },{capture:true,signal:events.signal})
 root.addEventListener('click',e=>{
  if(host?.game?.classList.contains('solo-trial'))return
  const tile=e.target.closest('polygon[data-col]'),figure=e.target.closest('.figure[data-unit]')
  if(figure&&!mode&&host.mode!=='skill'){selected=figure.dataset.unit;unit.value=selected;report()}
  if(!mode||!tile||host.dragMoved||host.resolving)return
  e.stopImmediatePropagation()
  const q=cell(+tile.dataset.col,+tile.dataset.row),map=field().地图
  if(mode.startsWith('放')){
   if(engine()._墙(q))map.blockedCells=map.blockedCells.filter(p=>!same(p,q))
   else if(free(q))(map.blockedCells??=[]).push(q)
  }else if(free(q))chosen().位置=q
  refresh()
 },{capture:true,signal:events.signal})
 toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.textContent=panel.hidden?'演练 ◂':'收起 ▸';window.dispatchEvent(new Event('resize'));report()}
 preset.onchange=reset;$('filter').onchange=list;$('rosterSearch').oninput=list
 unit.onchange=()=>{selected=unit.value;if(chosen().阵营==='己方')host.switchControlledAlly(selected,true);report()}
 level.oninput=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(adjustLevel)}
 function adjustGear(){
  const b=engine(),v=flags(),f=field()
  for(const u of f.单位.filter(u=>u.阵营==='己方')){
   u.characterArtifactUnlocks=v.character_artifact_unlocks[u.档案ID]||{}
   if(!$('love').checked){
    for(const a of [...u.状态])if(['私密监听','打烊后特权','太阳偏爱'].includes(a.名称))b._解除(u,a)
    delete u.loveOpened
   }
   if(!$('gear').checked&&!f.技能序号&&u.bandWeapon){
    delete u.bandOpening
    if(u.meter===2)u.meter=u.档案ID==='char-ryo'?0:1
    if(u.档案ID==='char-hitori'){u.bpm=Math.max(0,u.bpm-20);b._syncHitoriBpmStage(u)}
    if(u.档案ID==='char-kikuri'){
     const a=u.状态.find(a=>a.名称==='醉意')
     if(a&&a.层数===1)b._解除(u,a)
    }
   }
  }
  b.同步运营档案(v)
  $('note').textContent=$('love').checked&&!team.has('player')?'恋情联动需玩家同场。':'开局效果可通过重置预设重试。'
  refresh()
 }
 $('gear').onchange=$('love').onchange=adjustGear
 $('log').parentElement.ontoggle=()=>{if(host)report()}
 const incoming=new URLSearchParams(location.search),role=incoming.get('role')
 reset(role)
 // A catalogue can only request the listed character, action and form of this team.
 if(role&&chosen()?.档案ID===role){
   const id=incoming.get('skill'),code=incoming.get('form'),menu=$('showSkill')
   if([...menu.options].some(o=>o.value===id)){
     menu.value=id;menu.onchange()
     const form=$('roseSelect')
     const allowed=code?[...form.options].some(o=>o.value===code):!form.options.length
     if(allowed&&code)form.value=code
     if(allowed&&incoming.get('trial')==='1'){
       const original=host
       const run=async()=>{
         try{
           await Promise.all([document.fonts.ready,...original.state().单位.map(u=>original.ensurePortrait(u))])
           await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
           if(original!==host||original.destroyed||chosen()?.档案ID!==role||menu.value!==id)return
           original.render()
           await $('playTrial').onclick({stopPropagation(){}})
           if(original!==host||original.destroyed)return
           const note=$('note').textContent
           if((!note.startsWith('独立试招')||original.stage.reducedMotion||window.top===window.self)&&panel.hidden)toggle.click()
         }catch(err){
           if(original===host&&!original.destroyed){if(panel.hidden)toggle.click();$('note').textContent='试招未开始。'+err.message}
         }
       }
       void run()
     }else toggle.click()
   }
 }
 let paint=0,lastActor=field().当前行动者
 const observer=new MutationObserver(()=>{
  if(paint)return
  paint=requestAnimationFrame(()=>{
   paint=0
   if(lastActor!==field().当前行动者){
    lastActor=field().当前行动者
    if(lastActor)unit.value=selected=lastActor
   }
   if(!panel.hidden||field().地图.blockedCells?.length||field().单位.some(t=>t.gate))report()
  })
 })
 observer.observe(root,{childList:true,subtree:true})
 return {get host(){return host},destroy(){observer.disconnect();cancelAnimationFrame(paint);events.abort();cancelAnimationFrame(raf);host.destroy();panel.remove();toggle.remove()}}
}

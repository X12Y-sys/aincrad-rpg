import {mountTestBattle} from '../aincrad/test-battle.js'
import {mountStatic as mountTacticalBattle} from '../aincrad/static-battle.js'
import {createRPBridge} from './rp-hub-adapter.js'
import {CharacterSheetService,bandLoadout,innateSkill} from '../ui/character-sheet.js'
import {acceptArtifactQuest,claimArtifactQuest,useCharacterArtifact,loadArtifactCatalog,syncArtifactStories,recordArtifactBattle} from '../engine/character-artifacts.js'
import Engine,{connectProtection} from '../engine/rules-and-grid.js'
import Builder from '../engine/unit-builder.js'
const ak='char-akane',mem='char-oshi-mem',q='char-akane-observation'
const gate={'psychological-sketch':'自然看穿满层','self-interpretation':'属于自己的舞台', 'star-page':'魔导书基础战斗训练','flaw-calculus':'看穿五层攻击','ensemble':'多目标魔法术式训练' }
const levelOf=r=>Number(r?.level??r?.等级??1)
const stageOf=v=>Number(v.worldStage)||['','阶段一','阶段二','阶段三','阶段四','阶段五'].indexOf(v.world_stage)
const load=async k=>(await fetch('/runtime/data-schemas/'+k+'.json')).json()
const now=()=>new Date().toISOString()
export async function mount(proxy){
 document.querySelector('#app').__vue_app__.aincradProxy=proxy
 const [characters,skills,enemies,catalog]=await Promise.all(['characters','skills','enemies'].map(load).concat(loadArtifactCatalog()))
 const dict=skills.skills,builder=new Builder({characters,skills,enemies})
 const open=document.createElement('button'),d=document.createElement('dialog')
 open.textContent='队伍与训练'
 open.id='ain-party-open';open.setAttribute('aria-label','队伍与训练')
 d.id='campaign'
 const skin=document.createElement('style')
 skin.textContent="#ain-party-open,#campaign button,#campaign input,#campaign select,.ain-exit{\n box-sizing:border-box;font:600 14px/1.45 \"Microsoft YaHei\",\"Noto Sans SC\",system-ui,sans-serif;\n padding:8px 13px;color:#ffefd0;background:linear-gradient(140deg,#3d2935,#221c29 70%,#392b33);\n border:1px solid #856451;border-radius:5px;min-height:36px;cursor:pointer;margin:4px\n}\n#ain-party-open{position:fixed;right:18px;bottom:94px;z-index:45;color:#ffe4b0;border-color:#c69f69;box-shadow:0 4px 19px #17081862,inset 0 0 0 2px #140e18}\n#ain-party-open:not([hidden]):before{content:'✦';color:#ecca8a;margin-right:8px}\n.ain-exit{position:absolute;top:6px;right:7px;z-index:100;margin:0;padding:5px 9px;min-height:27px;font-size:12px}\n#campaign{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(830px,94vw);max-height:88dvh;max-width:unset;overflow:auto;overscroll-behavior:contain;padding:20px 24px 24px;background:radial-gradient(ellipse at top left,#502832 0%,transparent 47%),linear-gradient(140deg,#241c29,#15131d 75%,#231b25);color:#fff3dc;border:1px solid #c19865;box-shadow:0 19px 60px #10071580,inset 0 0 0 3px #17101a,inset 0 0 0 4px #bb925555;border-radius:8px;font:14px/1.7 \"Microsoft YaHei\",system-ui,sans-serif;scrollbar-color:#97754e #18111c}\n#campaign::backdrop{background:rgba(7,6,15,.66)}\n#campaign[open]{display:block}\n#campaign h2,#campaign h3{display:flex;align-items:center;color:#ffe4b1;font:700 21px/1.5 \"Noto Serif SC\",\"STSong\",\"SimSun\",serif;letter-spacing:.04em;padding:0 0 11px;margin:0 0 12px;border-bottom:1px solid #e4bd7459}\n#campaign h2:before{content:'✧';font:19px Georgia,serif;margin-right:9px}\n#campaign h2:after{content:'';margin-left:16px;height:1px;background:linear-gradient(90deg,#caa36580,transparent);flex:1}\n#campaign p{font-size:13px;line-height:1.75;color:#ebdece;margin:3px 0 8px;overflow-wrap:anywhere}\n#campaign p.warn{padding:8px 12px;border-left:3px solid #ffb07b;background:#643c4666;color:#ffd1ae}\n#campaign button:hover,#campaign button:focus-visible,#ain-party-open:hover,#campaign button.active{border-color:#f2cd88;color:#fff8e3;background:linear-gradient(120deg,#703543,#3b2634);outline-offset:2px}\n#campaign button.gold{color:#331e25;background:linear-gradient(145deg,#fff0bc,#d19853);border-color:#f9d89e;text-shadow:none}\n#campaign button:disabled{opacity:.5;cursor:default}\n#campaign .row{display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin:12px 0}\n#campaign .row>input,#campaign select{flex:1;min-width:110px;max-width:100%;font-weight:400;margin:0;background:#1a141f;padding:8px 10px;border-color:#997457;outline-color:#cf995f}\n#campaign input[type=search]{flex:2;cursor:text}\n#campaign input::placeholder{color:#b4a39b}\n#campaign .deck{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(318px,100%),1fr));gap:10px;margin:7px 0 14px}\n#campaign .deck article{margin:0;min-width:0;position:relative;padding:13px 15px 11px;background:linear-gradient(135deg,#eac69b0f,#150f1b5c);border:1px solid #c7a57455;border-radius:6px;display:flex;flex-direction:column;gap:6px;align-items:stretch;overflow-wrap:anywhere}\n#campaign article .owner{display:flex;align-items:center;gap:9px;color:#f2cc95;letter-spacing:.03em;font-size:12px;font-weight:600}\n#campaign article .owner span:first-of-type{flex:1}\n#campaign article .owner img{object-fit:contain;width:37px;height:37px}\n#campaign article .flag{border-radius:3px;font-size:11px;color:#f2d595;background:#4f3328;padding:2px 7px}\n#campaign article .flag[data-phase=\"active\"]{color:#91e7c4;background:#173c39}\n#campaign article .flag[data-phase=\"done\"]{background:#382a43;color:#d9c3ea}\n#campaign article .story{color:#d1bfb2;font-size:12px}\n#campaign article p{padding:0;margin:0;line-height:1.65}\n#campaign article b{font:700 17px/1.46 \"Noto Serif SC\",\"STSong\",\"SimSun\",serif;color:#fff0da}\n#campaign article strong{font-weight:650;color:#f3d29c;font-size:13px}\n#campaign article .row{margin:auto 0 0;gap:5px;padding-top:6px}\n#campaign article button{margin:0;padding:5px 10px;font-size:12px;min-height:31px}\n#campaign .row button{margin:0}\n#campaign .spacer{flex:1;min-width:10px}\n#campaign .crew{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(165px,100%),1fr));gap:7px;margin-block:9px}\n#campaign .crew button{display:flex;align-items:center;gap:6px;font-size:13px;line-height:1.45;text-align:left;margin:0;padding:7px}\n#campaign .crew button[aria-pressed=true]{color:#fff2ca;background:linear-gradient(140deg,#723243,#372631);border-color:#f5ca82;box-shadow:inset 3px 0 0 #e4ad62}\n#campaign .crew img{width:32px;height:32px;object-fit:contain}\n#campaign .confirm-veil{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:20px;background:#090612bd}\n#campaign .confirm-card{position:relative;width:min(440px,74vw);border:1px solid #e1c08c;border-radius:6px;padding:22px;background:linear-gradient(125deg,#512733,#211925 64%);box-shadow:0 20px 40px #09081692}\n#campaign .confirm-card .cross{position:absolute;top:8px;right:10px;border:none;font-size:20px;padding:0 10px;min-height:30px;background:transparent}\n@media(max-width:630px){#campaign{padding:15px 14px;max-height:92dvh}#campaign .crew{grid-template-columns:1fr 1fr}#campaign .row{gap:5px}#campaign button{font-size:13px;padding:7px 9px}#campaign .deck{grid-template-columns:1fr}}\n@media(max-height:500px){#campaign{max-height:94dvh;padding:15px 14px}}\n\n\n#campaign [hidden],#ain-party-open[hidden]{display:none!important}\n#campaign .row>input[type=search]::-webkit-search-cancel-button{cursor:pointer;filter:sepia(.6) brightness(1.4)}\n#campaign::selection{background:#ffd895;color:#261620}\n"
 document.head.append(skin)
 document.body.append(open,d)
 setInterval(()=>open.hidden=!proxy.currentCharacter?.uiTemplates?.some(t=>t.name?.includes('星夜琉璃')),300)
 let b,scope,busy=false,roster,view,selected=ak
 const button=(name,fn,parent=d)=>{
  const el=document.createElement('button');el.type='button';el.textContent=name
  el.onclick=async ev=>{
    if(!ev.isTrusted||busy)return
    busy=true
    try{check();await fn()}catch(e){warning(e.message)}finally{busy=false}
  }
  parent.append(el)
  return el
 }
 function note(t){ui('p',t)}
 function check(){if(!b||b.getScope().scopeId!==scope||b.isGenerating())throw Error('角色、分支变化或正在生成，请重新打开')}
 function page(title){d.replaceChildren();d.scrollTop=0;const h=document.createElement('h2');h.textContent=title;h.style.cssText='font-size:21px;font-weight:bold';d.append(h)}
 async function issue(e){
  check()
  const token={},entry={...e,at:now(),confirmed:true}
  b.adapter.consumeAuthority=(t,x)=>{delete b.adapter.consumeAuthority;return t===token&&x===entry}
  b.adapter.commitReceipt=x=>{
    const key=b.adapter.receiptKey(),list=JSON.parse(localStorage.getItem(key)||'[]')
    localStorage.setItem(key,JSON.stringify([...list,x]))
  }
  return b.recordCharacterEvent(entry,token)
 }
 const close=()=>button('关闭',()=>d.close())
 open.onclick=async e=>{
  if(!e.isTrusted||busy)return
  b=createRPBridge();scope=b.getScope().scopeId
  d.showModal()
  try{await home()}catch(e){note(e.message)}
 }
 async function home(){
  check()
  const v=await b.readVariables();roster=v.relationship_records||{}
  page('队伍与训练 · 第一声钟')
  note('当前阶段 '+(v.world_stage||v.worldStage||'尚未登记')+'　训练不会计入任务胜场。')
  button('魔导书基础战斗训练',()=>drill(false))
  button('多目标魔法术式训练',()=>drill(true))
  button('赤音技能',study)
  button('属于自己的舞台',soloQuest)
  button('编队出战',squad)
  button('已学技能装卸',equipment)
  button('基础战斗训练 · 队友',companionTraining)
  button('正式战棋 · 黎明草海',()=>squad([],true))
  button('测试战棋 · 八人全技能',testMenu)
  button('角色任务',tasks)
  button('出战 · 林缘遭遇',()=>encounter(false))
  if(b.storage.get('party.fight'))button('继续林缘遭遇',()=>encounter(true))
  close()
 }
 async function drill(multi){
  page(multi?'多目标魔法术式训练':'魔导书基础战斗训练')
  note(multi?'目标位于 (3,2) 和 (5,2)。以 3×3 正方形同时覆盖两者。':'目标在正前方四格。选择魔导书的普通攻击。')
  const who=builder.build({档案ID:ak,出场称呼:'赤音',位置:{列:1,行:2}},'己方')
  const targets=[3,5].slice(multi?0:1).map(x=>builder.build({出场称呼:'训练靶'+x,位置:{列:x,行:2}},'敌方'))
  const attempts=multi?['中心 (3,2)','中心 (4,2)']:['单手剑刺击','魔导书普通攻击']
  for(const [i,label] of attempts.entries())button(label,async()=>{
   const hit=multi?targets.every(t=>Math.abs(t.位置.列-3-i)<=1):i===1&&who.技能.some(s=>s.名称==='普通武器攻击'&&s.射程>=4)
   if(!hit)throw Error('未覆盖目标，请重新选择')
   const v=await b.readVariables()
   if(!v.relationship_records?.[ak])await b.patchVariables({relationship_records:{...v.relationship_records,[ak]:{level:1}}})
   const key=multi?'ensemble':'star-page'
   await issue({id:'train:'+key,type:'训练',source:'training',characterId:ak,course:gate[key]})
   await study();note('训练完成 · '+gate[key])
  })
  button('返回队伍',home)
 }
 async function soloQuest(){
  const v=await b.readVariables(),key='char-akane-own-stage',rel=v.relationship_records?.[ak]
  if(!v.character_artifact_unlocks?.[ak]?.['akane-full-immersion'])throw Error('需要完全沉浸')
  const rows=v.player_quests||[],row=rows.find(x=>x.id===key)
  page('属于自己的舞台')
  if(!row)button('接取个人舞台',async()=>{
   await b.patchVariables({player_quests:[...rows,{id:key,status:'accepted',title:'属于自己的舞台',acceptedAt:now()}]});await soloQuest()
  })
  else{
   const wins=b.storage.get('akane.wins',[]).filter(x=>x.independent&&Date.parse(x.startedAt)>=Date.parse(row.acceptedAt))
   note('本体贡献胜利 '+wins.length+'/3')
   if(row.status==='completed')note('已交付，请在赤音技能中领悟')
   else if(wins.length>=3)button('完成舞台独白',async()=>{
    page('属于自己的舞台')
    note('赤音合上演绎手记。三次谢幕后，她第一次没有去想别人会怎么说。')
    button('以自己的名字谢幕',async()=>{
     await issue({id:'story:'+key,type:'任务剧情',source:'story',characterId:ak,questId:key})
     await b.patchVariables({player_quests:rows.map(x=>x.id===key?{...x,status:'completed',receipts:wins.map(w=>w.id)}:x)})
     await study()
    })
    button('暂不交付',home)
   })
  }
  button('返回队伍',home)
 }
 async function study(){
  page('黑川赤音 · 技能')
  const v=await b.readVariables(),r=v.relationship_records?.[ak],book=r?.combatSkills
  const svc=new CharacterSheetService({bridge:b})
  note('候选配置 · 等级 1 / 18 / 32 尚待确认')
  for(const key of Object.keys(gate)){
   const id=ak+'-'+key,s=dict[id],known=book?.learnedSkillIds?.includes(id),on=book?.equippedSkillIds?.includes(id)
   button(s.名称+' · '+(known?on?'卸下':'装备':'领悟'),async()=>{
    if(!known){
     const data=await b.readVariables(),rel=data.relationship_records?.[ak],level=levelOf(rel),worldStage=stageOf(data)
     const completed=b.storage.get('akane.wins',[])
     for(const win of completed)await issue({id:'victory:'+win.id,type:'战斗胜利',source:'battle',characterId:ak,combatId:win.id})
     const refreshed=await b.readVariables()
     const ev=Object.values(refreshed.player_events||{}).filter(e=>e.characterId===ak&&b.adapter.hasReceipt(e))
     const proof=ev.filter(e=>e.type==='训练'&&e.course===gate[key])
     const wins=b.storage.get('akane.wins',[])
     if(key==='psychological-sketch'){
      if(!wins.some(w=>w.natural))throw Error('需要自然满层看穿并获胜')
     }else if(key==='self-interpretation'){
      if(!data.player_quests?.some(x=>x.id==='char-akane-own-stage'&&x.status==='completed')||!ev.some(e=>e.questId==='char-akane-own-stage'))throw Error('需要完成属于自己的舞台')
     }else if(key==='flaw-calculus'){
      if(!rel?.combatSkills?.learnedSkillIds.includes(ak+'-psychological-sketch')||wins.reduce((n,w)=>n+w.full,0)<3)throw Error('需要心理速写及胜场中三次五层有效攻击')
     }else if(!proof.length)throw Error('需先完成'+gate[key])
     if(key==='ensemble'&&wins.filter(w=>w.copied).length<3)throw Error('需三场使用演绎技能的胜利')
     if(level<s.minLevel||worldStage<(s.领悟[0]??s.领悟).最低世界阶段)throw Error('等级或世界阶段不足')
     const evidenceIds=[...ev.filter(x=>key==='self-interpretation'&&x.questId==='char-akane-own-stage').map(x=>x.id),...proof.map(x=>x.id),...ev.filter(e=>e.type==='战斗胜利').map(x=>x.id)]
     await issue({type:'技能领悟',source:'progression',characterId:ak,id:'learn:'+id,skillId:id,level,worldStage,evidenceIds,requirementsMet:true})
    }
    await svc.memSkills(id,known?'toggle':'learn',dict);await study()
   })
  }
  button('返回队伍',home)
 }
 const ui=(tag,text,cls,parent=d)=>{
  const node=document.createElement(tag)
  if(text!=null)node.textContent=String(text)
  if(cls)node.className=cls
  parent.append(node)
  return node
 }
 const warning=msg=>{
  const old=d.querySelector('.warn')
  old?.remove()
  const el=ui('p',msg,'warn')
  el.setAttribute('role','alert')
  const anchor=d.querySelector('.row')||d.querySelector('h2')
  anchor?.after(el)
  el.scrollIntoView({block:'nearest'})
 }
 const badge=(key,parent)=>{
  if(!/^char-[\w-]+$/.test(key))return
  const img=ui('img',null,null,parent)
  img.alt='';img.loading='lazy';img.decoding='async'
  img.onerror=()=>img.remove()
  img.src='/assets/effects/hud/'+key.replace(/^char-(?:oshi-)?/,'')+'.webp'
 }
 const tagName=k=>characters.characters[k]?.name||names[k]||k
 const normalize=t=>String(t||'').toLowerCase().replace(/[\s·_-]/g,'')
 const hunt=(text,keyword)=>keyword.trim().split(/\s+/).every(x=>normalize(text).includes(normalize(x)))
 function ask(message){
  return new Promise(resolve=>{
   const prior=document.activeElement
   const veil=ui('div',null,'confirm-veil'),card=ui('section',null,'confirm-card',veil)
   card.setAttribute('role','alertdialog');card.setAttribute('aria-modal','true')
   card.setAttribute('aria-label','确认操作')
   ui('h3','确认操作',null,card)
   ui('p',message,null,card)
   const yes=ui('button','确认','gold',card),no=ui('button','取消',null,card),cross=ui('button','×','cross',card)
   cross.setAttribute('aria-label','关闭')
   const done=v=>{
     document.removeEventListener('keydown',key,true)
     d.removeEventListener('cancel',cancel)
     veil.remove();prior?.focus();resolve(v)
   }
   const cancel=e=>{e.preventDefault();e.stopPropagation();done(false)}
   const key=e=>{
     if(e.key==='Escape')cancel(e)
     if(e.key==='Tab'){
       e.preventDefault()
       const arr=[yes,no,cross],i=arr.indexOf(document.activeElement)
       arr[(i+(e.shiftKey?2:1))%3].focus()
     }
   }
   yes.onclick=e=>{if(e.isTrusted)done(true)}
   no.onclick=cross.onclick=cancel
   veil.onclick=e=>{if(e.target===veil)cancel(e)}
   document.addEventListener('keydown',key,true)
   d.addEventListener('cancel',cancel)
   no.focus()
  })
 }
 const libraryState={search:'',phase:'all',offset:0}
 async function tasks(){
  await syncArtifactStories(b,catalog)
  const v=await b.readVariables(),filters=libraryState
  page('角色任务')
  const first=ui('div',null,'row')
  const input=ui('input',null,null,first)
  input.type='search';input.placeholder='查找角色、任务、奖励或技能';input.autocomplete='off';input.value=filters.search
  input.setAttribute('aria-label','查找角色任务')
  const status=ui('select',null,null,first);status.setAttribute('aria-label','任务进度')
  for(const [key,name] of [['all','全部进度'],['active','进行中'],['available','待接取'],['needed','可领取或激活'],['done','已完成'],['party','已结识角色']])status.add(new Option(name,key))
  status.value=filters.phase
  button('返回队伍',home,first);button('关闭',()=>d.close(),first)
  const pager=ui('div',null,'row')
  const counter=ui('span','',null,pager);counter.setAttribute('aria-live','polite')
  ui('span',null,'spacer',pager)
  const prev=button('上一页',()=>{filters.offset-=size;draw()},pager)
  const next=button('下一页',()=>{filters.offset+=size;draw()},pager)
  const deck=ui('div',null,'deck'),size=6
  const records=Object.values(catalog.artifacts).map(a=>{
    const quest=catalog.quests.find(x=>x.id===a.questId)
    if(!quest)return
    const row=v.player_quests?.find(x=>x.id===a.questId),item=v.player_inventory?.[a.id]
    const active=item?.activated||v.character_artifact_unlocks?.[a.characterId]?.[a.effectId]
    const phase=active?'done':item||row?.status==='ready'?'needed':row?.status==='completed'?'done':row?'active':'available'
    const state=active?'已激活':item?'待激活':({ready:'可领取',accepted:'进行中',completed:'已完成'})[row?.status]||'待接取'
    const keys=quest.groupProof?quest.participants:[a.characterId]
    const label=keys.map(tagName).join(' · ')
    const known=keys.filter(k=>{const r=v.relationship_records?.[k];return r&&r.status!=='permanent-death'&&(r.met||r.contact_confirmed)})
    const acquainted=known.length>=(quest.minParticipants||1)
    const text=[label,a.id,a.name,a.description,a.effectName,quest.id,quest.title,quest.description,...keys].join(' ')
    const score=({needed:0,active:1,available:2,done:4})[phase]+(phase==='available'&&!acquainted?1:0)
    return {a,quest,row,item,state,active,phase,acquainted,text,label,score}
  }).filter(Boolean).sort((a,b)=>a.score-b.score)
  function draw(){
    deck.replaceChildren()
    d.querySelector('.warn')?.remove()
    const rows=records.filter(rec=>(filters.phase==='all'||filters.phase===rec.phase||filters.phase==='party'&&rec.acquainted)&&hunt(rec.text,filters.search))
    const pages=Math.max(1,Math.ceil(rows.length/size))
    filters.offset=Math.max(0,Math.min((pages-1)*size,filters.offset))
    prev.disabled=filters.offset===0;next.disabled=filters.offset+size>=rows.length
    counter.textContent=rows.length+' 项任务　·　第 '+(1+filters.offset/size)+' / '+pages+' 页'
    if(!rows.length)ui('p','没有符合条件的任务，请试试角色名或清除筛选。',null,deck)
    for(const rec of rows.slice(filters.offset,filters.offset+size)){
      const {a,quest,row,item,state,active,phase,label}=rec
      const card=ui('article',null,'task-card',deck)
      const top=ui('div',null,'owner',card)
      badge(a.characterId,top);ui('span',label,null,top);ui('span',state,'flag',top).dataset.phase=phase
      ui('b',quest.title,null,card)
      const needs=[]
      if(quest.requiresStory)needs.push(quest.groupProof?'实际结识 '+quest.minParticipants+' 人并完成剧情':'相识并完成剧情')
      if(quest.independentRomance)needs.push('已确认的适龄自愿关系')
      if(a.minActivationLevel)needs.push('Lv.'+a.minActivationLevel+(a.minActivationStage?' / 世界阶段 '+a.minActivationStage:''))
      if(needs.length)ui('p',needs.join(' · '),'story',card)
      ui('strong',a.name||a.effectName,null,card)
      if(a.description||quest.reward?.summary!==a.name)ui('p',a.description||quest.reward?.summary,null,card)
      if(!active&&!item){
        const goals=(quest.objectives||[]).map(o=>o.id+' '+(row?.counts?.[o.id]||0)+'/'+(o.count||1)).join(' · ')
        if(goals)ui('p',goals,'story',card)
        if(quest.proofHint&&row?.status==='accepted')ui('p',quest.proofHint,'story',card)
      }
      const actions=ui('div',null,'row',card)
      const cmd=(name,fn)=>{const el=button(name,fn,actions);el.setAttribute('aria-label',name+' · '+quest.title);return el}
      if(!row&&!item&&!active)cmd('接取',async()=>{await acceptArtifactQuest(b,catalog,quest.id);await tasks()})
      if(row?.status==='accepted'){
       if(chapters[quest.id]&&!row.chapterOne)cmd('第一章 · '+chapters[quest.id][0],()=>chapter(quest,v,row))
       if(quest.requiresStory)cmd('核验剧情',()=>story(quest,v,row))
      }
      if(row?.status==='ready')cmd('领取',async()=>{if(await ask('确认交付并领取「'+a.name+'」？')){check();await claimArtifactQuest(b,catalog,quest.id,true);await tasks()}}).classList.add('gold')
      if(item&&!active)cmd('激活',async()=>{if(await ask('确认永久激活「'+(a.effectName||a.name)+'」？')){check();await useCharacterArtifact(b,catalog,a.id,true);await tasks()}}).classList.add('gold')
    }
    d.scrollTop=0
  }
  input.oninput=()=>{filters.search=input.value;filters.offset=0;draw()}
  status.onchange=()=>{filters.phase=status.value;filters.offset=0;draw()}
  draw()
 }


 const chapters={
  'char-miyako-shelter-in-wind':['撑起大后方的人','char-oshi-miyako-crimson-bastion',0,'预算可以再调，大家先平安回来。'],
  'char-frill-beyond-the-spotlight':['银弧试刃','char-oshi-frill-amethyst-finale',0,'只要一瞬就够了。'],
  'kana-growth-our-stage':['我才不是配角','kana-active-08',7,'我想站到舞台中央，也想接住每一个人的戏。'],
  'oshi-ruby-three-stars-promise':['成为自己的星光','oshi-ruby-supernova',5,'这一次，我想让他们看见我自己的光。'],
  'oshi-aqua-three-stars-homeward':['不再独自承担','oshi-aqua-vow-of-return',7,'回去的路，我们一起走。']
 }
 async function chapter(quest,v,row){
  const [title,id,n,line]=chapters[quest.id],characterId=quest.characterId,r=v.relationship_records[characterId]
  const level=levelOf(r),worldStage=stageOf(v),book=r.combatSkills?.learnedSkillIds||[]
  const prior=Object.keys(dict).filter(i=>dict[i].ownerId===characterId&&dict[i].minLevel&&i!==id)
  if(quest.design){
   if(level<45||worldStage<4)throw Error('需要 Lv.45 与阶段四')
   const proof=r.completedStories?.[quest.id]?.chapterOne
   if(!proof?.confirmed||!proof.eventId||!(Date.parse(proof.at)>=Date.parse(row.acceptedAt)))throw Error('需要接取后的第一章剧情及验证战记录')
  }else if(level<45||worldStage<4||prior.length!==n||prior.some(i=>!book.includes(i)))throw Error('需要 Lv.45、阶段四及前 '+n+' 项主动')
  if(quest.objectives.slice(0,(n===7&&id.startsWith('kana')||quest.id==='char-frill-beyond-the-spotlight')?2:1).some(o=>!(row.counts?.[o.id]>=o.count)))throw Error('第一章胜场尚未达标')
  page(title);note(names[characterId]+'说「'+line+'」')
  button('完成第一章',async()=>{
   const eventId='chapter1:'+quest.id
   await issue({type:'任务剧情',source:'story',characterId,questId:quest.id,id:eventId,level,worldStage,...(quest.design?{chapterOne:{eventId,confirmed:true,at:now(),level,worldStage}}:{})})
   if(!book.includes(id)){
    await issue({type:'技能领悟',source:'progression',characterId,id:'learn:'+id,skillId:id,level,worldStage,evidenceIds:[eventId],requirementsMet:true})
    await new CharacterSheetService({bridge:b}).memSkills(id,'learn',dict)
   }
   const fresh=await b.readVariables()
   await b.patchVariables({player_quests:fresh.player_quests.map(x=>x.id===quest.id?{...x,chapterOne:{eventId,confirmed:true,at:now(),level,worldStage,learnedFirstSeven:n===7}}:x)})
   await tasks()
  })
  button('取消',tasks)
 }
 async function story(quest,v,row){
  if(chapters[quest.id]&&!row.chapterOne)throw Error('需要先完成第一章')
  const characterId=quest.groupProof?quest.participants.find(k=>{
   const rel=v.relationship_records?.[k]
   return rel&&rel.status!=='permanent-death'&&(rel.met===true||rel.contact_confirmed===true)&&rel.completedStories?.[quest.id]?.completed
  })||quest.characterId:quest.characterId,r=v.relationship_records?.[characterId]
  if(!r||r.status==='permanent-death')throw Error('缺少实际关系')
  const romance=quest.independentRomance||quest.id==='char-mem-romance'
  if(romance){
   if(r.status!=='lover'||!(r.ageCompatible||r.playerAdult&&characterId===mem)||!r.partnerConfirmed)throw Error('需要已成立、适龄且对方已确认的关系记录')
   if(!await ask('确认双方自愿建立恋人关系？'))return
   await issue({type:'关系确认',source:'relationship',characterId,id:'consent:'+quest.id,playerConfirmed:true,partnerConfirmed:true,ageCompatible:true})
  }
  const done=r.completedStories?.[quest.id]
  if(!done?.completed||!done.id||!(Date.parse(done.at)>=Date.parse(row.chapterOne?.at||row.acceptedAt)))throw Error('缺少接取后的剧情完成记录')
  if(!await ask('核验并交付「'+quest.title+'」剧情？'))return
  await issue({type:'任务剧情',source:'story',characterId,questId:quest.id,id:'story:'+done.id,chapterOne:row.chapterOne??done.chapterOne,level:levelOf(r),worldStage:stageOf(v)})
  await tasks()
 }
 const names={...Object.fromEntries(Object.values(characters.characters).filter(c=>c.combatEnabled).map(c=>[c.id,c.name])),player:'玩家',[ak]:'赤音',[mem]:'MEM','char-oshi-ruby':'露比','char-oshi-ai':'爱','char-oshi-kana':'加奈','char-oshi-aqua':'阿库娅','char-shizuka':'静','char-oshi-miyako':'美弥子','char-oshi-frill':'芙莉露'}
 let loadoutKey=''
 async function equipment(){
  const v=await b.readVariables(),svc=new CharacterSheetService({bridge:b})
  page('已学技能装卸')
  const choices=[]
  for(const [k,name] of Object.entries(names)){
   const rel=v.relationship_records?.[k]
   if(!rel||rel.status==='permanent-death')continue
   const book=rel.combatSkills??bandLoadout(k,dict,levelOf(rel))??(['char-oshi-frill','char-oshi-miyako'].includes(k)?{learnedSkillIds:characters.characters[k].combatProfile.技能ID,equippedSkillIds:characters.characters[k].combatProfile.技能ID}:null)
   const skills=(book?.learnedSkillIds||[]).map(id=>dict[id]).filter(s=>s&&!innateSkill(s)&&(s.ownerId===k||s.id.startsWith(k+'-')))
   if(skills.length)choices.push({k,book,skills,level:levelOf(rel)})
  }
  const top=ui('div',null,'row')
  const select=ui('select',null,null,top);select.setAttribute('aria-label','装卸技能的角色')
  for(const {k,level} of choices)select.add(new Option(tagName(k)+' · Lv.'+level,k))
  if(choices.some(x=>x.k===loadoutKey))select.value=loadoutKey
  select.disabled=!choices.length
  button('返回队伍',home,top);button('关闭',()=>d.close(),top)
  const text=ui('p','暂无可装卸的技能。可先结识角色并完成训练。')
  const grid=ui('div',null,'deck')
  function show(){
   const row=choices.find(x=>x.k===select.value)
   if(!row)return
   loadoutKey=row.k
   const {k,book,skills,level}=row,equipped=book.equippedSkillIds||[]
   text.textContent='主动槽 '+equipped.filter(id=>dict[id]&&!innateSkill(dict[id])&&dict[id].slotCost!==0).length+' / '+Math.min(9,3+Math.floor((level-1)/8))+'　·　普攻、固有机制及零槽技能不占普通主动槽。'
   grid.replaceChildren()
   d.querySelector('.warn')?.remove()
   for(const s of skills){
    const card=ui('article',null,'gear-card',grid),on=equipped.includes(s.id)
    const top=ui('div',null,'owner',card)
    ui('span',(s.行动消耗??0)+' AP　·　'+(s.资源消耗?.魔力||0)+' MP　·　冷却 '+(s.冷却回合||0),null,top)
    ui('span',on?'已装备':'待装备','flag',top).dataset.phase=on?'active':''
    ui('b',s.显示名称||s.名称,null,card)
    ui('p',s.动作描述||s.description||[s.用途,s.目标,'射程 '+(s.射程||0)].join(' · '),null,card)
    const foot=ui('div',null,'row',card)
    const cmd=button(on?'卸下':'装备',async()=>{
     const scroll=d.scrollTop
     await svc.memSkills(s.id,'equip',dict);await equipment()
     d.scrollTop=scroll
    },foot)
    cmd.setAttribute('aria-label',tagName(k)+' · '+s.名称+' · '+cmd.textContent)
    if(!on)cmd.classList.add('gold')
   }
  }
  select.onchange=show
  show()
 }


 const foundationalTraining = [
  ...Object.values(dict).filter(s=>['char-oshi-frill','char-oshi-miyako'].includes(s.ownerId)&&s.minLevel>1&&!s.chapterQuest).map(s=>({id:s.id,name:s.名称+' · Lv.'+s.minLevel,correct:s.动作描述.split('。')[0]})),
  {id:'char-oshi-ai-lie', name:'星芒权杖基础光属性魔法训练', correct:'使用光属性权杖攻击'},
  {id:'kana-active-01', name:'基础单手长剑训练', correct:'接近目标至一格后用长剑攻击'},
  {id:'kana-active-02', name:'基础演技适应与战斗训练', correct:'识别目标并选用控制'},
  {id:'oshi-ruby-shine-declaration', name:'细剑基础训练', correct:'接近目标至一格后用细剑攻击'},
  {id:'oshi-aqua-precision-entry', name:'单手直剑基础训练', correct:'接近目标至一格后用直剑攻击'},
  {id:'oshi-aqua-basic-care', name:'游戏内基础救护能力练习', correct:'为有生命损失的队友施加治疗'}
 ]
 async function companionTraining(){
  const v=await b.readVariables();
  page('基础战斗训练 · 队友');
  for (const lesson of foundationalTraining) {
   const skill=dict[lesson.id], rel=v.relationship_records?.[skill.ownerId];
   if (!rel || rel.status==='permanent-death' || !(rel.met || rel.contact_confirmed)) continue;
   if (rel.combatSkills?.learnedSkillIds?.includes(lesson.id)) continue;
   button(names[skill.ownerId]+' · '+lesson.name,()=>{
    page(lesson.name); note('请选择这项训练的正确操作。');
    button('对五格外满生命的敌人使用无属性治疗',()=>{throw Error('操作不符合训练要求')});
    button(lesson.correct,async()=>{
     const fresh=await b.readVariables(), record=fresh.relationship_records?.[skill.ownerId];
     if (!record || record.status==='permanent-death' || !(record.met||record.contact_confirmed)) throw Error('缺少有效角色档案');
     const level=levelOf(record), worldStage=stageOf(fresh);
     if(level < skill.minLevel || worldStage < (skill.领悟?.最低世界阶段||1)) throw Error('等级或世界阶段不足');
     const characterId=skill.ownerId, eventId='train:'+lesson.id;
     await issue({id:eventId,type:'训练',source:'training',characterId,course:lesson.name});
     await issue({id:'learn:'+lesson.id,type:'技能领悟',source:'progression',characterId,skillId:lesson.id,level,worldStage,
       requirementsMet:true,evidenceIds:[eventId]});
     await new CharacterSheetService({bridge:b}).memSkills(lesson.id,'learn',dict);
     await equipment();
    });
    button('取消',companionTraining);
   });
  }
  button('返回队伍',home);
 }
 function testMenu(){
  page('测试战棋 · 八人全技能')
  note('八人 Lv.55。点队伍头像切换操控。测试配装与奖励独立于当前角色和存档。')
  for(const [preset,label] of [['base','基础机制'],['upgraded','纪念物与羁绊'],['prepared','高星光、预案与伤员']]){
   button('开始 · '+label,()=>testEncounter(preset))
   button('续接 · '+label,()=>testEncounter(preset,true))
  }
  button('返回队伍',home)
 }
 function bringBattleStyle(){
  if(document.querySelector('link[data-campaign-battle-style]'))return
  const style=document.createElement('link');style.rel='stylesheet';style.href='/runtime/ui/battle-theme.css'
  style.dataset.campaignBattleStyle='true';document.head.append(style)
 }
 async function testEncounter(preset,resume){
  const panel=document.createElement('div'),root=document.createElement('div'),exit=document.createElement('button')
  panel.style.cssText='position:fixed;inset:0;z-index:90;background:#101c2b'
  exit.className='ain-exit'
  exit.textContent='关闭测试战棋'
  panel.append(root,exit);document.body.append(panel)
  bringBattleStyle()
  try{
   const host=await mountTestBattle(root,{preset,resume})
   d.close()
   exit.onclick=()=>{host.destroy();panel.remove()}
  }catch(error){panel.remove();throw error}
 }
 async function tactical(team){
  const v=await b.readVariables();
  if(!team.length||team.length>14||team.some(k=>k!=='player'&&(!v.relationship_records?.[k]||v.relationship_records[k].status==='permanent-death'||!(v.relationship_records[k].met||v.relationship_records[k].contact_confirmed))))throw Error('队伍记录已有变化，请返回重新编队。')
  const battlefield=document.createElement('div');
  battlefield.style.cssText='position:fixed;inset:0;z-index:90;background:#101c2b';
  const exit=document.createElement('button');
  exit.textContent='关闭正式战棋';
  exit.className='ain-exit';
  const root=document.createElement('div');
  root.style.cssText='width:100%;height:100%';
  battlefield.append(root,exit);
  document.body.append(battlefield);
  bringBattleStyle()
  const longId='party-dawn-'+team.join('-')
  const keys=["player", "char-kirito", "char-asuna", "char-klein", "char-agil", "char-argo", "char-diabel", "char-kibaou", "char-heathcliff", "char-sachi", "char-lisbeth", "char-silica", "char-keita", "char-tetsuo", "char-sasamaru", "char-ducker", "char-tomori", "char-anon", "char-rana", "char-soyo", "char-taki", "char-sakiko", "char-mutsumi", "char-uika", "char-umiri", "char-nyamu", "char-mana", "char-nina", "char-momoka", "char-subaru", "char-tomo", "char-rupa", "char-hitori", "char-nijika", "char-ryo", "char-ikuyo", "char-seika", "char-kikuri", "char-pa-san", "char-tomoya", "char-megumi", "char-eriri", "char-utaha", "char-izumi", "char-iori", "char-michiru", "char-hachiman", "char-yukino", "char-yui", "char-iroha", "char-komachi", "char-shizuka", "char-saika", "char-zaimokuza", "char-hayato", "char-haruno", "char-yumiko", "char-saki", "char-hina-ebina", "char-akane", "char-oshi-ai", "char-oshi-aqua", "char-oshi-ruby", "char-oshi-kana", "char-oshi-mem", "char-oshi-miyako", "char-oshi-frill"]
  const encounterId=longId.length<=150?longId:'party-dawn-66-'+team.map(id=>keys.indexOf(id).toString(36)).join('.')
  const payload={战斗ID:encounterId,战斗名称:'F01 · 黎明草海遭遇',地图:{列:8,行:8},
    单位:[...team.map((id,i)=>({档案ID:id,出场称呼:names[id],阵营:'己方',操控:'是',
      等级:id==='player'?Number(v.player_level||1):levelOf(v.relationship_records?.[id]),
      位置:{列:2+(i%2),行:2+Math.floor(i/2)}})),
      {档案ID:'f01-m1-tusker-boar',出场称呼:'野猪',阵营:'敌方',位置:{列:1,行:3}},{档案ID:'f01-m1-tusker-boar',出场称呼:'远处野猪',阵营:'敌方',位置:{列:8,行:8}}]};
  let mounted;
  try {
   mounted=await mountTacticalBattle({root,payload:JSON.stringify(payload),kind:'battle-start',readonly:()=>false,showEncounter:true});
   d.close();
   exit.onclick=()=>{mounted.destroy();battlefield.remove()};
  } catch(error) {battlefield.remove();throw error}
 }
 function squad(team=[],formal=false){
  page('选择出战成员')
  const max=formal?14:21
  const available=Object.keys(names).filter(k=>{
   const r=roster[k]
   return k==='player'||r&&r.status!=='permanent-death'&&(r.met||r.contact_confirmed)
  })
  const selected=new Set(team),head=ui('div',null,'row')
  const filter=ui('input',null,null,head);filter.type='search';filter.placeholder='搜索角色';filter.setAttribute('aria-label','查找出战角色')
  const enter=button('确认出战',()=>formal?tactical([...selected]):encounter(false,[...selected]),head)
  enter.classList.add('gold')
  button('清空选择',()=>{selected.clear();paint()},head)
  button('返回队伍',home,head)
  const info=ui('p','');info.setAttribute('aria-live','polite')
  const grid=ui('div',null,'crew')
  const list=available.map(id=>{
   const label=tagName(id)
   const el=button(label,()=>{if(selected.has(id))selected.delete(id);else if(selected.size<max)selected.add(id);paint()},grid)
   const title=ui('span',label,null,el)
   el.firstChild.remove()
   badge(id,el)
   el.append(title)
   el.dataset.member=id
   return {el,id,label,title}
  })
  const empty=ui('p','没有符合条件的已结识角色。')
  function paint(){
   info.textContent='已选 '+selected.size+' / '+max+' 人　·　'+([...selected].map(tagName).join('、')||'点选角色加入队伍，再次点选移除。')
   enter.disabled=selected.size===0
   let count=0
   for(const {el,id,label,title} of list){
    el.hidden=!hunt(label+id,filter.value)
    if(!el.hidden)count++
    const on=selected.has(id)
    el.disabled=selected.size>=max&&!on
    el.setAttribute('aria-pressed',String(on))
    title.textContent=(on?'✓ ':'')+label
   }
   empty.hidden=!!count
  }
  filter.oninput=paint
  paint()
 }


 async function encounter(resume,team=[ak,mem]){
  const v=await b.readVariables(),r=v.relationship_records||{}
  if(!resume&&team.some(k=>k!=='player'&&(!r[k]||r[k].status==='permanent-death')))throw Error('缺少有效角色档案')
  const save=b.storage.get('party.fight')
  if(!resume&&save)throw Error('请先继续已有遭遇')
  const make=(id,n,x,side)=>builder.build({档案ID:id,出场称呼:n,位置:{列:side==='己方'?1+(x-1)%3:x,行:side==='己方'?2+Math.floor((x-1)/3):2},等级:id==='player'?Number(v.player_level||1):levelOf(r[id]),操控:side==='己方'?'是':'否',characterArtifactUnlocks:v.character_artifact_unlocks?.[id]},side)
  const startedAt=resume?save.startedAt:now()
  const engine=resume?new Engine(save.snapshot):new Engine({战斗名称:'林缘遭遇',combatId:crypto.randomUUID(),单位:[...team.map((id,i)=>make(id,names[id],i+1,'己方')),make('f01-m1-tusker-boar','野猪',4,'敌方')]})
  connectProtection(engine,skills.protectionRule)
  if(!resume){engine.载入运营技能(v,dict);engine.同步运营档案(v)}
  async function draw(){
   let state=engine.获取状态()
   page('林缘遭遇')
   for(let n=0;!state.结束&&state.当前行动者==='野猪'&&n<20;n++){
    const result=engine.执行AI动作()
    if(!result.成功)throw Error(result.错误)
    state=engine.获取状态()
   }
   b.storage.set('party.fight',{startedAt,snapshot:engine.导出接续()})
   note(state.单位.map(x=>x.出场称呼+' HP '+x.当前资源.生命).join('　'))
   if(state.结束){
    await recordArtifactBattle(b,catalog,engine,{startedAt})
    b.storage.remove('party.fight');note(state.结果);button('角色任务',tasks);button('返回队伍',home);return
   }
   const name=state.当前行动者,u=state.单位.find(x=>x.出场称呼===name)
   note('行动者 '+name+' · '+u.当前行动点+' AP')
   const follow=engine.后续落点(name)
   const move=async cell=>{
    const z=follow.length?engine.后续移动(name,cell):engine.移动(name,cell)
    if(!z.成功)throw Error(z.错误)
    await draw()
   }
   note(state.单位.map(t=>t.出场称呼+' ('+t.位置.列+','+t.位置.行+')').join('　'))
   if(follow.length){
    button('留在原地',()=>move(null))
    for(const cell of follow)button('后续移动 ('+cell.列+','+cell.行+')',()=>move(cell))
    close();return
   }
   for(const s of u.技能.filter(s=>s.用途!=='被动')){
    for(const t of state.单位){
     const choices=engine.运营候选(name,s.名称,t.出场称呼)
     const options=s.id==='oshi-aqua-tactical-order'?[['攻击',{mode:'attack'}],['防御',{mode:'defend'}],['机动',{mode:'move'}]]:
      s.id==='oshi-ruby-supernova'?[['盛放',{}],['极耀',{variant:'zenith'}]]:
      choices.length?choices.map(x=>[x.name,{instanceId:x.id}]):[['',{}]]
     for(const [label,args] of options){
      const point={...t.位置,...args}
      if(!engine.预览(name,s.名称,point,t.出场称呼).合法)continue
      button(s.名称+(label?' · '+label:'')+' → '+t.出场称呼,async()=>{
       const result=engine.行动(name,s.名称,point,t.出场称呼)
       if(!result.成功)throw Error(result.错误)
       await draw()
      })
     }
    }
   }
   const cells=engine.可移动格(name)
   if(cells.length)button('选择移动位置',()=>{
    page('选择移动位置')
    for(const cell of cells)button('移动 ('+cell.列+','+cell.行+')',()=>move(cell))
    button('取消',draw)
   })
   button('结束行动',async()=>{const result=engine.结束行动(name);if(!result.成功)throw Error(result.错误);await draw()})
   close()
  }
  await draw()
 }
}

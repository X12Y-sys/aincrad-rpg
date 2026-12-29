// Browser integration checks. No bridge, network save or live combat data required.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const url=process.env.AINCRAD_URL||'http://127.0.0.1:8765'
const shots=process.env.TRIAL_SHOTS
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true})
 try{
  const p=await browser.newPage({viewport:{width:1440,height:860},deviceScaleFactor:1,reducedMotion:'no-preference'})
  p.setDefaultTimeout(15000)
  const errors=[],rows=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='warning'&&/保留基础|切回基础/.test(m.text()))errors.push(m.text())})
  await p.route('**/runtime/ui/debug-sandbox.html*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:(await response.text()).replace('}).catch(e=>','}).then(app=>window.lab=app).catch(e=>')})
  })
  async function open(preset){
    await p.goto(url+'/runtime/ui/debug-sandbox.html?preset='+preset)
    await p.waitForFunction(()=>window.lab?.host?.engine)
    await p.locator('#actorCard.ms .relic-hud').waitFor()
    await p.click('#toggleLab')
    await p.waitForTimeout(350)
  }
  await open('rose')
  assert.match(await p.locator('#preset option:checked').innerText(),/蔷薇伏笔/)
  const menuCheck=await p.evaluate(()=>{
    const f=document.getElementById('filter'),result=[]
    for(const index of [1,2,3,4,0]){
      f.selectedIndex=index;f.onchange()
      result.push(document.querySelectorAll('#roster label').length)
    }
    return result
  })
  assert.deepEqual(menuCheck.slice(0,4),[5,7,8,9])
  assert(menuCheck[4]>=66)
  const volley=await p.evaluate(()=>{
    const stage=lab.host.stage,layer=stage.mapFloats
    const camera=stage.cameraInfo(),cross=screenX=>(screenX-camera.x)/camera.scale
    const anchor={x:cross(camera.w*.5),y:(camera.h*.5-camera.y)/camera.scale+126}
    const numbers=['破防 暴击 -1288!','暴击 -942!','破防 -1024']
    const specs=[]
    for(let i=0;i<3;i++){
      const name='临时目标'+i,ground={x:anchor.x+128*(i-1),y:anchor.y}
      for(const [kind,text] of [[i===2?'physical':'crit',numbers[i]],['status','被看穿的破绽']]){
        specs.push({name,kind,text,ground,delay:0,compact:true})
      }
    }
    const origStacks=stage.floatStacks,origBoxes=stage.labelBoxes
    stage.floatStacks=new Map();stage.labelBoxes=[]
    stage._placeLabels(layer,[],{单位:[]},null,specs,false)
    const nodes=[...layer.querySelectorAll('.map-float.compact')]
    for(const n of nodes){
      n.style.animation='none'
      n.style.transform='translate(-50%,-50%) scale(1.045)'
    }
    const boxes=nodes.map(n=>n.getBoundingClientRect())
    const overlaps=[]
    const content=nodes.every((n,i)=>n.textContent===specs[i].text)
    for(let i=0;i<nodes.length;i++)for(let j=0;j<i;j++){
      const a=boxes[i],b=boxes[j]
      if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+.5&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+.5)overlaps.push([i,j])
    }
    nodes.forEach(n=>n.remove())
    stage.floatStacks=origStacks;stage.labelBoxes=origBoxes
    return {count:nodes.length,content,overlaps}
  })
  assert.deepEqual(volley,{count:6,content:true,overlaps:[]})
  console.log('PASS six neighboring combat labels at peak size')
  // Observe the original host entry point through a full, real-time cast, then
  // exercise fallback, skip and a second cast with an aim already open.
  const hasPair=await p.evaluate(()=>typeof lab.host.engine._分镜搭档==='function')
  console.log('Partner rules',hasPair)
  await p.selectOption('#showSkill','skill-utaha-detonate-close')
  await p.selectOption('#roseSelect','all')
  await p.evaluate(()=>{
    const h=lab.host
    h.skillOptions={variant:'all'}
    h.selectSkill(h.state().单位.find(u=>u.出场称呼==='霞之丘诗羽').技能.find(s=>s.id==='skill-utaha-detonate-close').名称)
    h.chooseCell({列:5,行:3})
    window.original=h.engine
    window.dump=()=>JSON.stringify([h.engine.导出接续(),h.mode,h.selectedCell,h.preview,h.impactCells,h.aimCells])
    window.pre=dump()
    window.replays=[]
    const old=h.stage.drawDuel.bind(h.stage)
    h.stage.drawDuel=(ms,plan)=>{
      if(plan.art?.id)replays.push([plan.art.id,ms,plan.art.muted])
      return old(ms,plan)
    }
  })
  const clean=async()=>{
    await p.waitForFunction(()=>!lab.host.resolving&&!document.querySelector('#lab').hidden)
    await p.waitForTimeout(130)
    assert(await p.evaluate(()=>{
      const h=lab.host
      return dump()===pre&&original===h.engine&&!h.stage.finishAction&&!h.game.classList.contains('solo-trial')&&
        !h.game.classList.contains('board-action')&&!document.querySelector('#lab').inert&&!document.getElementById('toggleLab').disabled&&
        !h.stage.voice?.hasAttribute('src')&&!replays.some(row=>row[2])&&!h.stage.mapFloats.querySelector('.float-num')&&
        ![...h.figures.children].some(v=>v.dataset.unit.startsWith('演练木桩'))
    }),'a trial failed to release its view or changed the previous encounter')
  }
  await p.click('#playTrial')
  await clean()
  const live=await p.evaluate(()=>[replays.length,document.getElementById('note').textContent])
  assert(live[0]>1&&/独立试招.*伤害.*3 人.*原战局未改变/.test(live[1]),JSON.stringify(live))
  console.log('Real-time',JSON.stringify(live))
  if(shots)await p.screenshot({path:shots+'-result.png'})
  await p.selectOption('#showSkill','ult-utaha-metronome-finale')
  await p.click('#playTrial')
  await p.waitForFunction(()=>lab.host.stage.finishAction&&replays.at(-1)[0]==='ult-utaha-metronome-finale')
  await p.evaluate(()=>lab.host.stage.setSkip(true))
  await clean()
  await p.click('#playTrial')
  await clean()
  assert.match(await p.locator('#note').innerText(),/跳过动画/)
  await p.evaluate(async()=>{
    const h=lab.host,old=h.playOnBoard
    h.stage.setSkip(false)
    h.playOnBoard=async()=>{throw Error('forced test interruption')}
    try{await document.querySelector('#playTrial').onclick({stopPropagation(){}})}finally{h.playOnBoard=old}
  })
  await clean()
  assert.match(await p.locator('#note').innerText(),/forced test interruption/)
  await p.locator('#playTrial').focus()
  await p.keyboard.press('Enter')
  await p.waitForFunction(()=>lab.host.resolving)
  await clean()
  console.log('PASS resume, interruption, skip, keyboard activation and unchanged targeting')
  for(const [width,height] of [[844,390],[390,844]]){
    await p.setViewportSize({width,height})
    await p.selectOption('#showSkill','skill-utaha-detonate-close')
    await p.selectOption('#roseSelect','single')
    const rect=await p.locator('#playTrial').boundingBox()
    assert(rect&&rect.x>=0&&rect.x+rect.width<=width+1&&rect.y>=0&&rect.y+rect.height<=height+1)
    await p.click('#playTrial')
    await clean()
    assert.match(await p.locator('#note').innerText(),/独立试招.*伤害.*1 人/)
    assert(!await p.isVisible('.right-dock .battle-tools'),'buttons obscure the first rose while the small-screen panel is open')
    assert.equal(await p.locator('.rose-sigil.fire text').count(),3)
    if(shots)await p.screenshot({path:shots+'-'+width+'.png'})
  }
  if(process.env.TRIAL_QUICK){assert.deepEqual(errors,[]);console.log('PASS quick trial');return}
  await p.setViewportSize({width:1440,height:860})
  for(const preset of ['rose','oregairu9','bocchi7','oshi8','sao5','mygo5','avemujica5','gbc5','sao6','blackcats4','oregairuM4','saekanoM2','mana']){
   await open(preset)
   const actors=await p.evaluate(()=>lab.host.state().单位.filter(u=>u.阵营==='己方').map(u=>u.出场称呼))
   for(const name of actors){
    if(preset==='mana'&&name!==actors[0])continue
    await p.selectOption('#unit',name)
    await p.waitForTimeout(80)
    const entries=await p.evaluate(async ({name,hasPair})=>{
      const {planBoardAction}=await import('/runtime/effects/stage-renderer.js')
      const {trialOutcome,trialSummary}=await import('/runtime/aincrad/skill-rehearsal.js')
      const {prepareScore,scoreFrame,stopScore}=await import('/runtime/effects/role-score.js')
      const h=lab.host,stage=h.stage,fn=h.playOnBoard,original=h.engine,voice=stage.soundEnabled
      const $=id=>document.getElementById(id)
      const dump=()=>JSON.stringify(h.engine.导出接续())
      const before=dump(),result=[]
      stage.soundEnabled=false
      let chosen
      h.playOnBoard=async opt=>{
        if(!opt.trial||opt.fixture||opt.source.出场称呼!==name||!opt.before.testOnly||!opt.state.testOnly)throw Error('unisolated event '+name)
        const cast=opt.events.find(e=>e.类型==='技能')
        if(!cast||cast.技能ID!==chosen)throw Error('missing cast '+chosen)
        if(!h.getUnitElement('演练木桩1'))throw Error('missing trial figures '+chosen)
        // Simulate a slow portrait completing just after the temporary lineup is shown.
        h.render()
        if(!h.getUnitElement('演练木桩1'))throw Error('late redraw replaced the temporary lineup '+chosen)
        const plan=planBoardAction(opt)
        plan.seed=opt.seed;plan.lastTime=0
        stage._prepareBoard(plan,opt.board)
        try{
          const art=plan.art=prepareScore(stage,plan,opt)
          if(!art?.line?.verb||!plan.models.get(plan.source)?.point||art.id!==chosen)throw Error('missing art '+chosen)
          for(const eco of [false,true]){
           art.eco=eco
           for(const n of [Math.max(0,art.hit-103),art.hit+21,art.hit+138,Math.max(art.hit,art.length-140)]){
            stage.mapCtx.clearRect(0,0,stage.mapWidth,stage.mapHeight)
            scoreFrame(stage,plan,n)
            if(art.muted)throw Error('muted '+chosen)
           }
          }
          if(chosen==='skill-ebina-dual-storyboard'&&(art.partners?.length!==2||plan.strikes.length!==2||plan.buffs.length<2))throw Error('invalid partner line')
          const badge=(who,text)=>plan.labels.filter(l=>l.name===who&&l.text===text).length===1
          if(chosen==='char-oshi-miyako-tailwind-shift'&&(!badge('山田凉','护盾刷新 · 专注 +15')||plan.labels.some(l=>l.text.startsWith('护盾 +')||l.text==='专注 +15')))throw Error('incorrect refresh '+JSON.stringify(plan.labels))
          if(chosen==='char-oshi-miyako-tailwind-shift'){
            const shift=plan.tracks.find(t=>t.unit.出场称呼==='山田凉')
            if(!shift||plan.labels.some(l=>l.name==='山田凉'&&l.at<shift.end))throw Error('benefit appeared before landing')
          }
          if(chosen==='kana-active-05'&&!badge('山田凉','搭档 +25%'))throw Error('missing partner cue')
          if(chosen==='kana-active-02'&&!badge('演练木桩1','迟疑'))throw Error('missing hesitation cue')
          if(chosen==='char-oshi-ai-false-love'&&(!badge('山田凉','护盾 +308')||!plan.meta.shield))throw Error('silent shield '+JSON.stringify(plan.labels))
          if(chosen==='kana-active-08'&&(!['山田凉','喜多郁代'].every(n=>badge(n,'合演 +30%')&&plan.buffs.some(m=>m.unit.出场称呼===n))||plan.labels.filter(l=>l.text.startsWith('合演')).length!==2))throw Error('wrong boost targets '+JSON.stringify(plan.labels))
          result.push({name,id:chosen,variant:opt.skill.variant,grade:art.style.grade,verb:art.line.verb,
            targets:cast.目标,events:opt.events.length,hitCount:opt.events.filter(e=>e.类型==='伤害').length,
            summary:trialSummary(opt.events,opt),...trialOutcome(opt.events,opt)})
        }finally{stage._resetBoard(plan,false);stopScore(stage)}
      }
      try{
        for(const entry of [...$('showSkill').options].map(o=>o.value)){
          $('showSkill').value=entry;$('showSkill').onchange()
          const sub=$('roseSelect'),opts=[...sub.options].filter(o=>o.value.startsWith('ult-')).map(o=>o.value)
          for(const id of opts.length?opts:[entry]){
           if(opts.length)sub.value=id
           chosen=id
          if(id==='skill-utaha-detonate-close')$('roseSelect').value='all'
          await $('playTrial').onclick({stopPropagation(){}})
          if(id==='skill-ebina-dual-storyboard'&&!hasPair){
            if(!$('note').textContent.includes('连线修复版'))throw Error('original engine limitation missing')
            continue
          }
          if(result.at(-1)?.id!==id||!$('note').textContent.startsWith('独立试招'))throw Error(id+' / '+$('note').textContent)
          const summary=result.at(-1).summary
          if(!summary||summary==='已完成施放'||!$('note').textContent.includes(summary))throw Error('incorrect summary '+id+' / '+$('note').textContent)
          if(h.resolving||h.engine!==original||dump()!==before||$('lab').hidden||$('lab').inert||h.game.classList.contains('solo-trial'))throw Error('state leak '+id)
          if(h.getUnitElement('演练木桩1'))throw Error('transient target retained '+id)
          }
        }
      }finally{h.playOnBoard=fn;stage.soundEnabled=voice}
      return result
    },{name,hasPair})
    console.log(name,entries.length)
    rows.push(...entries)
   }
  }
  assert.deepEqual(errors,[])
  assert.equal(new Set(rows.map(r=>r.name)).size,66)
  assert.equal(new Set(rows.map(r=>r.id)).size,hasPair?585:584)
  assert.equal(rows.filter(r=>r.grade==='ultimate').length,70)
  for(const id of ['char-saki-cross-reckon','char-yukino-hex-resonance','skill-eriri-recompose','skill-utaha-detonate-close'])assert(rows.find(v=>v.id===id).hitCount>0,id)
  assert(rows.find(v=>v.id==='skill-komachi-group-budget').shieldCount>=2)
  for(const [id,expected] of Object.entries({
    'char-ryo-eat-grass':'专注 +40','skill-ryo-cost-calc':'魔力 +20',
    'skill-pa-san-phase-align':'专注 +10 · 魔力 +18',
    'skill-komachi-group-budget':'护盾 +411（3 人）',
    'char-oshi-miyako-risk-rebalance':'护盾 +612（3 人）',
    'char-oshi-miyako-tailwind-shift':'护盾刷新 · 专注 +15',
    'char-oshi-ai-false-love':'护盾 +308','kana-active-08':'下次技能强化 × 2'
  }))assert.equal(rows.find(v=>v.id===id)?.summary,expected,id)
  if(process.env.TRIAL_LOG)fs.writeFileSync(process.env.TRIAL_LOG,JSON.stringify(rows,null,2)+'\n')
  console.log('PASS',rows.length,'isolated casts with both rendering branches and no writes to the current engine')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


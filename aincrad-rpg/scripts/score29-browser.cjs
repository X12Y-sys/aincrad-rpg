// With the local launcher running: AINCRAD_URL=http://127.0.0.1:8765 node scripts/score29-browser.cjs
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const url=process.env.AINCRAD_URL||'http://127.0.0.1:8765'
const dir=process.env.ART_SHOTS
if(dir)fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true})
 try{
 const p=await b.newPage({viewport:{width:1440,height:860},deviceScaleFactor:1,reducedMotion:'no-preference'})
 const errors=[],rows=[]
 p.setDefaultTimeout(9000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='warning'&&/保留基础|切回基础/.test(m.text()))errors.push(m.text())})
 await p.route('**/runtime/ui/debug-sandbox.html*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:(await r.text()).replace('}).catch(e=>','}).then(app=>window.lab=app).catch(e=>')})})
 for(const preset of ['rose','oregairu9','bocchi7','oshi8','sao5','mygo5','avemujica5','gbc5','sao6','blackcats4','oregairuM4','saekanoM2','mana']){
  await p.goto(url+'/runtime/ui/debug-sandbox.html?preset='+preset)
  await p.waitForFunction(()=>window.lab?.host?.engine)
  await p.locator('#actorCard.ms .relic-hud').waitFor()
  await p.waitForTimeout(1650)
  const team=await p.evaluate(()=>lab.host.state().单位.filter(u=>u.阵营==='己方').map(u=>u.出场称呼))
  for(const name of team){
    if(preset==='mana'&&name!==team[0])continue
    await p.selectOption('#unit',name,{force:true})
    await p.waitForTimeout(180)
    const panel=p.locator('#actorCard.ms')
    await panel.locator('.rh-art').evaluate(el=>el.decode())
    const key=await panel.locator('.relic-hud').getAttribute('data-relic')
    if(dir)await panel.screenshot({path:path.join(dir,key+'.png')})
    const r=await p.evaluate(async name=>{
      const {planBoardAction}=await import('/runtime/effects/stage-renderer.js')
      const {prepareScore,scoreFrame,stopScore,soundKey}=await import('/runtime/effects/role-score.js')
      const h=lab.host,stage=h.stage,orig=h.playOnBoard,was=stage.soundEnabled
      const state=()=>JSON.stringify(h.engine.导出接续()),before=state()
      const menu=document.querySelector('#showSkill'),result=[]
      const cur=menu.value
      stage.soundEnabled=false
      h.playOnBoard=async opt=>{
        if(opt.source.出场称呼!==name)throw Error('incorrect preview actor '+name)
        const plan=planBoardAction(opt)
        plan.seed=1;plan.lastTime=0
        stage._prepareBoard(plan,opt.board)
        try{
          const a=plan.art=prepareScore(stage,plan,opt)
          if(!a||!plan.models.get(plan.source)?.point)throw Error('no art or source '+opt.skill.id)
          if(!a.line?.verb||!a.line.object)throw Error('missing choreography '+a.id)
          const times=a.rose?[930,3050,3630,4780]:a.ult?[590,1380,1520,1610,1870,2020]:[Math.max(0,a.hit-80),a.hit,a.hit+80,a.hit+188,a.length-50]
          for(const eco of [false,true]){
            a.eco=eco
            for(const n of [...times,Math.max(a.hit,a.length-230)]){
              stage.mapCtx.clearRect(0,0,stage.mapWidth,stage.mapHeight)
              scoreFrame(stage,plan,n)
              if(a.muted)throw Error('drawing failed '+opt.skill.id+' at '+n)
            }
          }
          result.push({id:a.id,role:a.style.role,ult:a.ult,sound:soundKey(a.style,plan.meta.kind,a.id),cue:a.style.cue,...a.line,predicted:!opt.fixture})
        }finally{stage._resetBoard(plan,false);stopScore(stage)}
      }
      try{
       for(const k of [...menu.options].map(o=>o.value)){
        menu.value=k;menu.onchange()
        const sub=document.querySelector('#roseSelect')
        const group=[...sub.options].filter(o=>o.value.startsWith('ult-'))
        for(const which of group.length?group:[null]){
         if(which)sub.value=which.value
        await document.querySelector('#playScore').onclick({stopPropagation(){}})
        if(result.at(-1)?.id!==(which?.value||k))throw Error('preview unavailable '+k+' / '+which?.value)
        }
       }
      }finally{menu.value=cur;h.playOnBoard=orig;stage.soundEnabled=was}
      if(before!==state())throw Error('preview changed engine state '+name)
      return result
    },name)
    console.log(name,key,r.length,r.filter(x=>x.ult).map(x=>x.id).join(' '))
    assert(r.length&&r.every(item=>item.role===r[0].role))
    rows.push({name,key,actions:r})
  }
 }
 const actions=rows.flatMap(x=>x.actions)
 if(dir)fs.writeFileSync(path.join(dir,'index.json'),JSON.stringify(rows,null,2))
 assert.equal(new Set(rows.map(x=>x.key)).size,66)
 assert.equal(new Set(actions.map(x=>x.role)).size,66)
 assert.equal(new Set(actions.map(x=>x.id)).size,585)
 assert.equal(actions.filter(a=>a.ult).length,70)
 assert.equal(new Set(actions.map(x=>x.sound)).size,15)
 assert(actions.some(x=>x.predicted),'isolated action previews not exercised')
 console.log('Isolated predictions',actions.filter(x=>x.predicted).length)
 const missing=await p.evaluate(async()=>{
   const {roleSkills}=await import('/runtime/effects/tactical-vfx-kit.js')
   const d=window.lab.host.dictionaries.skills.skills
   return Object.keys(d).filter(k=>{
     const ids=roleSkills(d[k].ownerId)
     return ids.length&&d[k].type!=='passive'&&!ids.includes(k)&&!(/^char-pa-san-gain-[12]$/.test(k)&&ids.includes('char-pa-san-gain-boost'))
   })
 })
 assert.deepEqual(missing,[])
 for(const sound of new Set(actions.map(x=>x.sound))){
   const r=await p.request.get(url+'/assets/effects/sound/'+sound+'.mp3')
   assert(r.ok()&&r.headers()['content-type'].includes('audio/mpeg'),sound)
 }
 assert.deepEqual(errors,[])
 console.log('PASS',rows.length,'panels',actions.length,'skills',actions.filter(x=>x.ult).length,'ultimate sequences',new Set(actions.map(x=>x.sound)).size,'sound files')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})


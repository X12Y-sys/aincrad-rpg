const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true})
 try{
  const p=await browser.newPage({viewport:{width:1536,height:912},deviceScaleFactor:1,reducedMotion:'no-preference'})
  const errors=[]
  p.setDefaultTimeout(12500)
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='warning'&&/保留基础|切回基础/.test(m.text()))errors.push(m.text())})
  await p.route('**/runtime/ui/debug-sandbox.html*',async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:(await response.text()).replace('}).catch(e=>','}).then(app=>window.lab=app).catch(e=>')})
  })
  await p.goto((process.env.AINCRAD_URL||'http://127.0.0.1:8765')+'/runtime/ui/debug-sandbox.html?preset=oregairu9')
  await p.waitForFunction(()=>window.lab?.host?.engine)
  await p.waitForTimeout(1800)
  const d=await p.evaluate(()=>{
    const menu=document.getElementById('unit')
    menu.value='海老名姬菜'
    menu.dispatchEvent(new Event('change'))
    const h=lab.host,e=h.engine,f=e._场,actor=e._单位(menu.value)
    if(!f.testOnly||!actor||f.当前行动者!==menu.value)throw Error('use test battle only')
    const pair=e._分镜搭档(actor)
    const foe=f.单位.find(t=>t.阵营!==actor.阵营)
    const others=f.单位.filter(t=>t!==foe&&t!==actor&&!pair.includes(t))
    others.forEach((v,i)=>{v.位置={列:1,行:1+i}})
    actor.位置={列:5,行:5}
    pair[0].位置={列:3,行:3}
    pair[1].位置={列:7,行:3}
    foe.位置={列:5,行:3}
    h.stage.soundEnabled=false
    h.clearAim();h.render()
    const sid='skill-ebina-dual-storyboard'
    const s=actor.技能.find(s=>s.id===sid)
    h.selectedSkill=s.名称;h.section=0;h.renderAbilities()
    const diagram=document.querySelector('.diagram[data-variant="partners"]')
    if(!diagram)throw Error('partner diagram unavailable')
    const info={partners:diagram.querySelectorAll('.reach').length,line:diagram.querySelectorAll('.impact').length}
    const before=JSON.stringify(e.导出接续())
    h.selectSkill(s.名称)
    h.chooseCell({...pair[1].位置,selectedTarget:pair[1].出场称呼})
    const check=JSON.stringify(e.导出接续())===before
    return {...info,target:h.preview?.主目标,expected:pair[1].出场称呼,ok:h.preview?.合法,hit:h.preview?.目标.map(u=>u.出场称呼),foe:foe.出场称呼,check,previewCells:h.impactCells.length}
  })
  console.log(JSON.stringify(d))
  assert(d.check&&d.ok&&d.previewCells===5&&d.target===d.expected)
  assert(d.line===d.previewCells&&d.partners===2)
  assert.deepEqual(d.hit,[d.foe])
  await p.waitForTimeout(780)
  if(process.env.FOLIO_SCREENSHOTS)await p.screenshot({path:'folio-pair-aim.png'})
  const r=await p.evaluate(async()=>{
    const h=lab.host,e=h.engine,st=h.stage
    const draw=st.drawDuel.bind(st)
    let frames=0,paired=0,muted=false
    const start=e._场.事件.length
    st.drawDuel=(t,pl)=>{
      if(pl.art?.id==='skill-ebina-dual-storyboard'){
        frames++
        if(pl.art?.partners?.length===2)paired++
        if(pl.art.muted)muted=true
      }
      return draw(t,pl)
    }
    await h.confirmSkill()
    const ev=e._场.事件.slice(start)
    return {frames,paired,muted,done:!st.finishAction&&!h.resolving,
      shields:ev.filter(x=>x.类型==='获得护盾'&&x.来源==='星盘护笺').map(x=>x.目标),
      cast:ev.find(x=>x.类型==='技能')?.技能ID,damage:ev.filter(x=>x.类型==='伤害').map(x=>x.目标)}
  })
  console.log(JSON.stringify(r))
  assert.deepEqual(errors,[])
  assert(r.done&&r.frames>1&&r.paired>0&&!r.muted&&r.cast==='skill-ebina-dual-storyboard')
  assert.equal(r.shields.length,2)
  assert.deepEqual(r.damage,[d.foe])
  console.log('PASS live partner diagram, targeting and full combat animation')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


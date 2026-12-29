// Integration check in a disposable test-only sandbox. No local role card or saved game required.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.AINCRAD_URL||'http://127.0.0.1:8765'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true})
 try{
  const p=await b.newPage({viewport:{width:1440,height:860},deviceScaleFactor:1,reducedMotion:'no-preference'})
  const errors=[],runs=[]
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='warning'&&/保留基础|切回基础/.test(m.text()))errors.push(m.text())})
  await p.route('**/runtime/ui/debug-sandbox.html*',async route=>{
   const r=await route.fetch()
   await route.fulfill({response:r,body:(await r.text()).replace('}).catch(e=>','}).then(app=>window.lab=app).catch(e=>')})
  })
  for(const preset of ['rose','oregairu9','bocchi7','oshi8','sao5','mygo5','avemujica5','gbc5','sao6','blackcats4','oregairuM4','saekanoM2','mana']){
   await p.goto(url+'/runtime/ui/debug-sandbox.html?preset='+preset)
   await p.waitForFunction(()=>window.lab?.host?.engine)
   const names=await p.evaluate(()=>lab.host.state().单位.filter(u=>u.阵营==='己方').map(u=>u.出场称呼))
   for(const name of names){
    if(preset==='mana'&&name!==names[0])continue
    await p.evaluate(name=>{
     document.getElementById('preset').dispatchEvent(new Event('change'))
     const menu=document.getElementById('unit')
     menu.value=name;menu.dispatchEvent(new Event('change'))
     const h=lab.host,eng=h.engine,f=eng._场
     if(!f.testOnly||h.state().当前行动者!==name)throw Error('test-only field required: '+name)
     const u=eng._单位(name),dummy=f.单位.find(t=>t.阵营!==u.阵营)
     // Put the training dummy in reach of short-range abilities. The normal targeting and cost checks stay enabled.
     const behind=f.单位.find(t=>t.位置.列===2&&t.位置.行===4)
     if(behind&&behind!==u)behind.位置={...u.位置}
     u.位置={列:2,行:4}
     const front=f.单位.find(t=>t!==u&&t!==dummy&&t.位置.列===3&&t.位置.行===4)
     if(front)front.位置={...dummy.位置}
     dummy.位置={列:3,行:4}
     h.stage.soundEnabled=false;h.stage.setSpeed(2);h.clearAim();h.render()
    },name)
    await p.waitForTimeout(410)
    const result=await p.evaluate(async name=>{
     const h=lab.host,eng=h.engine,st=h.stage,actor=eng._单位(name),info=h.state()
     const foe=info.单位.find(v=>v.阵营!==actor.阵营)
     const byId=new Map(actor.技能.map(s=>[s.id,s]))
     const {roleSkills}=await import('/runtime/effects/tactical-vfx-kit.js')
     const ids=roleSkills(actor.档案ID).filter(id=>!/^ult-|finale|drum-barricade|tailwind-shift|viral-spread|kana-stage-switch/.test(id))
     const basic=id=>byId.get(id)?.type==='basic'||id.startsWith('basic-')||/-basic-(scepter|sword|rapier|wand|bangle|blade|grimoire)$/.test(id)
     const skills=ids.filter(id=>!basic(id)).concat(ids.filter(basic)).map(id=>byId.get(id)).filter(Boolean)
     let selected
     outer:for(const s of skills){
      const v=s.id==='skill-utaha-detonate-close'?{variant:'all'}:{}
      const cells=eng.可选落点(name,s.名称,v).sort((a,b)=>Math.hypot(a.列-foe.位置.列,a.行-foe.位置.行)-Math.hypot(b.列-foe.位置.列,b.行-foe.位置.行))
      for(const c of cells.slice(0,12)){
       const pt={...v,...c}
       const trg=info.单位.find(t=>t.位置.列===c.列&&t.位置.行===c.行)
       const n=s.目标==='自己'?name:s.目标==='指定位置'?undefined:trg?.出场称呼
       const ok=eng.预测行动(name,s.名称,pt,n)
       if(!ok.成功||!ok.事件.some(e=>e.类型==='技能'&&e.技能ID===s.id))continue
       h.skillOptions=v;h.selectSkill(s.名称);h.chooseCell({...pt,selectedTarget:n})
       if(h.preview?.合法){selected=s;break outer}
       h.clearAim()
      }
     }
     if(!selected)return {name,fail:'no legal action',ids:skills.map(s=>s.id)}
     const plans=new Set()
     const draw=st.drawDuel.bind(st)
     st.drawDuel=(t,plan)=>{plans.add(plan);return draw(t,plan)}
     let frames=0
     const drawMap=st.drawMapEffect.bind(st)
     st.drawMapEffect=(t,p)=>{frames++;return drawMap(t,p)}
     const prev=eng._场.技能序号||0
     const follow=setInterval(()=>{
       if(h.followChoice)h.followChoice(h.followCells?.[0]||null)
     },32)
     let timeout
     try{
       await Promise.race([h.confirmSkill(),new Promise((_,reject)=>{
         timeout=setTimeout(()=>reject(new Error('confirmation timed out for '+name)),11000)
       })])
     }finally{clearInterval(follow);clearTimeout(timeout)}
     const plan=[...plans].find(p=>p.art?.id===selected.id)
     if(!plan)return {name,fail:'no animation',id:selected.id,plans:[...plans].map(v=>v.art?.id),log:h.logs.slice(-2)}
     return {name,id:selected.id,verb:plan.art.line.verb,frames,hits:plan.strikes.length,
       ok:frames>1&&!plan.art.muted&&!st.finishAction&&!h.resolving&&(eng._场.技能序号||0)>prev}
    },name)
    console.log(JSON.stringify(result))
    runs.push(result)
   }
  }
  assert.deepEqual(errors,[])
  assert.equal(runs.length,66)
  assert.equal(new Set(runs.map(r=>r.name)).size,66)
  assert.deepEqual(runs.filter(v=>!v.ok),[])
  console.log('PASS 66 committed actions through the battle host')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path')
const url=process.env.AINCRAD_URL||'http://127.0.0.1:8765'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||process.env.CHROME||undefined})
 const stats={browser:b.version(),time:new Date().toISOString(),rows:[]}
 try{
 for(const eco of [false,true]){
 const p=await b.newPage({viewport:{width:1440,height:860},reducedMotion:'no-preference',deviceScaleFactor:1})
 const cd=await p.context().newCDPSession(p),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/runtime/ui/debug-sandbox.html*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:(await r.text()).replace('}).catch(e=>','}).then(app=>window.lab=app).catch(e=>')})})
 await p.goto(url+'/runtime/ui/debug-sandbox.html?preset=sao5')
 await p.waitForFunction(()=>window.lab?.host?.engine)
 await p.waitForSelector('#actorCard .relic-hud')
 await p.waitForTimeout(900)
 await p.evaluate(async eco=>{
  const $=i=>document.getElementById(i),h=lab.host,st=h.stage
  for(const [id,v] of [['unit','亚丝娜'],['showSkill','ult-asuna-dawn-flurry']]){
   $(id).value=v;$(id).dispatchEvent(new Event('change'))
   if($(id).value!==v)throw Error(v)
  }
  if(eco!==!!st.eco)$('roleEco').click()
  st.soundEnabled=false;h.setSpeed(2)
  await Promise.all(h.state().单位.map(u=>h.ensurePortrait(u)))
  await document.fonts.ready
  window.startState=JSON.stringify(h.engine.导出接续())
  window.metrics={casts:0,frames:0,maxFrame:0,canvas:{}}
  const duel=st.drawDuel.bind(st),play=h.playOnBoard.bind(h)
  h.playOnBoard=o=>{if(o.trial&&!o.fixture)metrics.casts++;return play(o)}
  st.drawDuel=(t,plan)=>{
    const d=performance.now()
    duel(t,plan)
    metrics.frames++
    metrics.maxFrame=Math.max(metrics.maxFrame,performance.now()-d)
    if(metrics.frames===6)metrics.canvas=Array.from(document.querySelectorAll('canvas'),a=>[a.id||a.className,a.width,a.height])
  }
 },eco)
 const n=+(process.env.CYCLES||20)
 const sample=async i=>{
  await p.waitForTimeout(480)
  await cd.send('Runtime.discardConsoleEntries')
  await cd.send('HeapProfiler.collectGarbage')
  const mem=await cd.send('Runtime.getHeapUsage'),dom=await cd.send('Memory.getDOMCounters')
  const ok=await p.evaluate(i=>{
   const h=lab.host
   if(h.stage.finishAction||h.resolving||window.startState!==JSON.stringify(h.engine.导出接续())||window.metrics.casts!==i)throw Error('state mismatch '+i+' '+document.getElementById('note').textContent)
   return {active:document.getElementsByTagName('*').length,map:[h.stage.mapCanvas.width,h.stage.mapCanvas.height],eco:!!h.stage.eco,...metrics}
  },i)
  assert.equal(ok.eco,eco)
  const row={i,heap:+(mem.usedSize/1048576).toFixed(3),embedder:+(mem.embedderHeapUsedSize/1048576).toFixed(3),...dom,...ok}
  stats.rows.push(row);console.log(row.eco,row.i,row.heap,row.nodes,row.frames)
  fs.writeFileSync(path.resolve((process.env.AURORA_MEMORY||'ar-memory')+'.json'),JSON.stringify(stats,null,2))
 }
 await sample(0)
 for(let i=1;i<=n;i++){
  await p.evaluate(async()=>{await document.getElementById('playTrial').onclick({stopPropagation(){}})})
  if(i===1||i%5===0||i===n)await sample(i)
 }
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true})
 try{
 const p=await b.newPage({viewport:{width:1536,height:912},deviceScaleFactor:1,reducedMotion:'no-preference'})
 const errs=[]
 p.on('pageerror',e=>errs.push(e.message))
 await p.route('**/runtime/ui/debug-sandbox.html*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:(await r.text()).replace('}).catch(e=>','}).then(app=>window.lab=app).catch(e=>')})})
 await p.goto((process.env.AINCRAD_URL||'http://127.0.0.1:8765')+'/runtime/ui/debug-sandbox.html?preset=rose')
 await p.waitForFunction(()=>window.lab?.host?.engine)
 await p.waitForTimeout(3400)
 await p.evaluate(()=>window.before=JSON.stringify(lab.host.engine.导出接续()))
 for(const [width,height] of [[1536,912],[1366,768],[844,390],[390,844]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(300)
   await p.click('#toggleLab')
   await p.selectOption('#showSkill','skill-utaha-detonate-close')
   await p.selectOption('#roseSelect','all')
   assert(await p.isVisible('#roseSelect'))
   const menu=await p.evaluate(()=>{const e=document.querySelector('#roseSelect'),r=e.getBoundingClientRect();return [r.x,r.y,r.width,document.documentElement.scrollWidth]})
   if(process.env.FOLIO_SCREENSHOTS)await p.screenshot({path:'folio-lab-'+width+'.png'})
   assert(menu[0]>=0&&menu[1]>=0&&menu[0]+menu[2]<=width+1&&menu[1]+28<=height,'mode selector out of view')
   if(width===390){
    await p.selectOption('#showSkill','skill-utaha-venom-critique')
    assert(!await p.isVisible('#roseSelect'))
   }
   await p.click('#toggleLab')
   await p.evaluate(()=>{
    const h=lab.host,u=h.state().单位.find(u=>u.出场称呼==='霞之丘诗羽')
    h.skillOptions={variant:'all'}
    h.selectSkill(u.技能.find(a=>a.id==='skill-utaha-detonate-close').名称)
    h.chooseCell({列:5,行:3})
   })
   await p.waitForTimeout(745)
   const m=await p.evaluate(()=>{
    const q=k=>document.querySelector(k),r=e=>{let box=e.getBoundingClientRect();return [box.x,box.y,box.width,box.height].map(Math.round)}
    return {labels:[...document.querySelectorAll('.rose-sigil.fire text')].map(e=>[e.textContent,...r(e)]),meta:q('#forecastMeta').innerText,box:r(q('#forecast')),ok:r(q('#confirm')),label:r(q('#forecastMeta')),safe:window.before===JSON.stringify(lab.host.engine.导出接续())}
   })
   console.log(width,JSON.stringify(menu),JSON.stringify(m))
   if(process.env.FOLIO_SCREENSHOTS)await p.screenshot({path:'folio-aim-'+width+'.png'})
   assert(m.safe&&m.labels.length===3&&m.meta.includes('16 格'),width+' targeting')
   const [x,y,w,h]=m.ok
   assert(x>=0&&y>=0&&x+w<=width+1&&y+h<=height+1,'confirm button out of view')
   for(const [text,l,t,w,h] of m.labels){
    assert(t>80&&t+h<=height&&l>=0&&l+w<=width&&h>=11,'hidden or tiny label '+text)
    assert(l+w<=m.box[0]||t+h<=m.box[1],'label obscured by forecast')
   }
   await p.evaluate(()=>lab.host.clearAim())
   await p.waitForTimeout(450)
   assert.equal(await p.locator('.rose-sigil.fire').count(),0)
 }
 assert.deepEqual(errs,[])
 console.log('PASS preview modes, viewport and read-only state')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


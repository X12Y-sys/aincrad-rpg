// Run against a local process on AINCRAD_URL. Mouse and touch only after choosing a test party.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
const url=process.env.AINCRAD_URL||'http://127.0.0.1:8765',errors=[],failed=[],output=process.env.AURORA_SHOTS||'.'
const show=(...x)=>console.log(...x)
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true,args:['--disable-background-timer-throttling']})
try{
const page=async(width,height,mobile=false)=>{
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce',hasTouch:mobile,isMobile:mobile})
 p.setDefaultTimeout(6500)
 p.on('pageerror',e=>errors.push(e.stack.slice(0,358)))
 p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))failed.push([r.status(),r.url().split('/').at(-1).slice(-75)])})
 await p.route('**/runtime/ui/debug-sandbox.html*',async route=>{
  const res=await route.fetch()
  await route.fulfill({response:res,body:(await res.text()).replace('}).catch(e=>','}).then(app=>window.lab=app).catch(e=>')})
 })
 return p
}
const boot=async(p,k)=>{
 await p.goto(url+'/runtime/ui/debug-sandbox.html?preset='+k)
 await p.waitForFunction(()=>window.lab?.host?.engine)
 await p.waitForSelector('#actorCard .relic-hud')
 await p.waitForTimeout(260)
}
const shot=async(p,k)=>{await p.waitForTimeout(200);await p.screenshot({path:output+'/ar-proof-'+k+'.png',animations:'disabled'})}
const choose=async(p,k)=>{
 const name=await p.evaluate(k=>lab.host.state().单位.find(u=>u.档案ID==='char-'+k)?.出场称呼,k)
 assert(name,k)
 if(await p.evaluate(()=>lab.host.state().当前行动者)!==name)await p.locator('#party [data-party="'+name+'"]' ).first().click()
 await p.waitForFunction(name=>lab.host.state().当前行动者===name,name)
}
for(const [width,height,mobile] of [[1440,860,false],[868,410,true]]){
 const p=await page(width,height,mobile)
 await boot(p,'mygo5')
 await choose(p,'tomori')
 const hit=async label=>mobile?p.locator(label).first().tap():p.locator(label).first().click()
 const get=()=>p.evaluate(()=>JSON.stringify(lab.host.engine.导出接续()))
 const count=await p.evaluate(()=>{
  const h=lab.host,e=h.engine
  e.同步运营档案({character_artifact_unlocks:{'char-tomori':{'artifact-tomori-anon-bandaid':true,'artifact-tomori-mygo-star':true,'artifact-soyo-tomori-pebble':true,'artifact-tomori-sakiko-sheet':true,'artifact-tomori-love-pebble':true}}})
  h.render()
  return e._pairList(h.state().当前行动者).filter(a=>a.active).length
 })
 assert.equal(count,3)
 const initial=await get()
 await hit('#ability')
 await hit('#abilityMenu [data-tab="2"]')
 const line='#abilityInfo .duet-book'
 await hit(line+' summary')
 await p.waitForSelector(line+'[open]')
 assert.equal(await p.locator(line+' .ready').count(),3)
 const labels=await p.locator(line).innerText()
 assert(labels.includes('关系未确认')&&labels.includes('同伴未在场')&&labels.includes('星星创可贴')&&labels.includes('未激活'),labels)
 const issues=await p.evaluate(()=>[...document.querySelectorAll('.duet-book, .duet-list, .duet-line, .duet-line p,.duet-line h4')].filter(v=>v.scrollWidth>v.clientWidth+1).map(v=>[v.className,v.scrollWidth,v.clientWidth]))
 assert.deepEqual(issues,[])
 await p.locator(line).evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
 await shot(p,'links-'+width)
 await hit(line+' summary')
 assert.equal(await p.locator(line+'[open]').count(),0)
 assert.equal(await get(),initial)
 await p.keyboard.press('Escape')
 await hit('#actorCard')
 await p.locator('#detailTabs button').nth(1).click()
 await hit('#detailContent .a-codex > summary')
 await hit('#detailContent .duet-book > summary')
 assert.equal(await p.locator('#detailContent .duet-line.ready').count(),3)
 assert.equal(await get(),initial)
 const detail=await p.locator('#detailTabs').evaluate(t=>t.parentElement.textContent.slice(0,150))
 show('PASS links, ready and locked, layout and snapshot invariance',width,'x',height,detail.slice(0,32))
 await p.close()
}

const scene=await page(1420,830)
const press=async id=>scene.locator(id).first().click()
const skill=async id=>{
 const label=await scene.evaluate(id=>{
  const h=lab.host,s=h.state()
  return s.单位.find(x=>x.出场称呼===s.当前行动者).技能.find(a=>a.id===id)?.名称
 },id)
 assert(label,'skill missing '+id)
 if(!await scene.isVisible('#abilityMenu'))await press('#ability')
 await press('#abilityMenu [data-tab="0"]')
 await press('#abilityList [data-skill="'+label+'"]')
 return scene.locator('#abilityInfo').innerText()
}
const send=async(id,coord)=>{
 const before=await scene.evaluate(()=>JSON.stringify(lab.host.engine.导出接续()))
 await skill(id)
 const cell=scene.locator('#abilityInfo [data-map-cell="'+coord+'"]')
 assert(await cell.isEnabled(),id+' '+await scene.locator('#abilityInfo').innerText())
 await cell.click()
 assert(await scene.locator('#confirm').isEnabled(),id)
 const content=await scene.locator('#affected').innerText()
 show('forecast',id,content.slice(0,128))
 if(id==='char-tomori-send-star')assert(content.includes('星星创可贴'))
 if(id==='skill-momoka-arc-slash'){assert(content.includes('生命 −')&&content.includes('连带效果')&&content.includes('木桩2'),content);await shot(scene,'arc-forecast')}
 assert.equal(await scene.evaluate(b=>b===JSON.stringify(lab.host.engine.导出接续()),before),true,id+' preview')
 await press('#confirm')
 await scene.waitForFunction(id=>!lab.host.resolving&&lab.host.engine._场.事件.some(a=>a.类型==='技能'&&a.技能ID===id),id,{timeout:14000})
}
const passives=async()=>{
 if(!await scene.isVisible('#abilityMenu'))await press('#ability')
 await press('#abilityMenu [data-tab="2"]')
 const box=scene.locator('#abilityInfo .duet-book')
 if(!await box.evaluate(el=>el.open))await box.locator('summary').click()
 await box.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
 return box.innerText()
}
await boot(scene,'relay')
show('relay',await scene.evaluate(()=>[lab.host.state().当前行动者,lab.host.engine._场.arPacts?.pairs]))
assert((await passives()).includes('拾星 · 本轮剩 1 次'))
await send('char-tomori-send-star','2,2')
assert((await passives()).includes('拾星 · 本轮剩 0 次'))
await shot(scene,'relay-after')
show('PASS relay with physical skill selection, target, confirmation, quota 1 to 0')
await boot(scene,'guard')
await send('char-keita-roll','2,6')
const linked=await scene.evaluate(()=>lab.host.engine._场.单位.filter(x=>x.arMarks?.find(a=>a.name==='点名连线')).map(x=>x.档案ID))
assert(linked.includes('player')&&linked.length===3,linked)
await press('#toggleLab')
await scene.locator('#love').check()
assert(await scene.evaluate(()=>lab.host.engine._场.testOnly))
await press('#toggleLab')
show('PASS guard',linked)
await boot(scene,'arc')
await send('skill-momoka-arc-slash','5,4')
await choose(scene,'nina')
assert(await scene.evaluate(()=>lab.host.engine._场.单位.find(x=>x.档案ID==='char-nina').arMarks?.some(a=>a.name==='双色拨片')))
const label=await skill('ult-nina-empty-box-blaze')
show('arc cost',label.slice(0,95));assert(label.includes('免专注'))
await shot(scene,'arc-free')
await send('ult-nina-empty-box-blaze','5,4')
show('PASS arc with transmission, switch, ultimate and real cost')
await scene.close()

assert.deepEqual(errors,[])
assert.deepEqual(failed,[])
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

// Run from aincrad-rpg with Playwright and Chromium installed.
const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const url=(process.env.AINCRAD_URL||'http://127.0.0.1:8765')+'/runtime/ui/debug-sandbox.html'
async function run(){
 let server,browser
 try{
  if(!await fetch(url).then(r=>r.ok).catch(()=>false)){
   server=spawn(process.env.PYTHON||'python',['../../启动.py'],{stdio:'ignore'})
   server.on('error',e=>console.error(e.message))
   for(let i=0;i<40;i++){
    await new Promise(resolve=>setTimeout(resolve,100))
    if(await fetch(url).then(r=>r.ok).catch(()=>false))break
   }
  }
  browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{})
  const page=await browser.newPage({viewport:{width:1600,height:960},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url+'?preset=bocchi7')
  await page.waitForSelector('#ground polygon[data-col]')
  assert.equal(await page.locator('#ground polygon[data-col]').count(),64)
  assert.equal(await page.locator('.ally.figure').count(),7)
  const transform=()=>page.locator('#world').evaluate(n=>getComputedStyle(n).transform)
  await page.waitForSelector('#game.laid')
  await page.waitForFunction(()=>document.querySelector('#world').style.transform.includes('scale('))
  const before=await transform()
  await page.mouse.move(550,360);await page.mouse.down()
  await page.mouse.move(663,417,{steps:12});await page.mouse.up()
  await page.waitForTimeout(300)
  assert.notEqual(await transform(),before)
  await page.click('#toggleLab')
  await page.selectOption('#unit',{index:1})
  await page.getByText('Lv.1',{exact:true}).filter({hasNot:page.locator('*')}).first().click()
  assert.equal(await page.inputValue('#level'),'1')
  await page.locator('#lab button').filter({hasText:'Lv.49'}).click()
  await page.check('#gear');await page.check('#love')
  await page.waitForFunction(()=>document.querySelector('#stats').textContent.includes('专武已激活'))
  for(const key of ['sisters','ryo-line','ikuyo-solar','pa-interrupt'])await page.selectOption('#preset',key)
  await page.waitForSelector('#game.laid')
  await page.click('#ability')
  await page.locator('[data-skill]').filter({hasText:'陷波雷矢'}).click()
  await page.click('#chooseAbility')
  await page.click('#confirm')
  await page.waitForFunction(()=>document.querySelector('#log').textContent.includes('穿透'))
  assert.deepEqual(errors,[])
  console.log('Sandbox board, camera drag, party, level, artifacts and combat PASS')
 }finally{await browser?.close();server?.kill()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

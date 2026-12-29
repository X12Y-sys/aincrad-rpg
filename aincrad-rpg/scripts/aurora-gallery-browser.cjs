const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('url')
;(async()=>{
 const url=process.env.AINCRAD_URL||'http://127.0.0.1:8765',fn=process.env.GALLERY_SHOTS
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined})
 try{
 const p=await b.newPage({viewport:{width:1350,height:862},reducedMotion:'no-preference'})
 p.setDefaultTimeout(12000)
 const err=[]
 p.on('pageerror',e=>err.push(e.message));p.on('response',x=>{if(x.status()>=400&&!x.url().includes('favicon'))err.push(x.url()+' '+x.status())})
 await p.goto(url+'/runtime/ui/gallery.html')
 await p.waitForFunction(()=>$('plate').complete&&$('plate').naturalWidth)
 const shoot=async name=>{if(fn)await p.screenshot({path:path.join(fn,'ar-gallery-'+name+'.png')})}
 await shoot('front')
 const result=await p.evaluate(async()=>{
  const rows=[]
  for(const hero of collection){
   $('roster').querySelector('[data-key="'+hero.key+'"]').click()
   if(entry!==hero)throw Error('pick '+hero.key)
   await $('plate').decode()
   let ids=new Set(),choices=0
   for(const btn of $('moves').children){
    btn.click();ids.add(act.i)
    for(const branch of $('forms').children){
     branch.click();if(!form||form[0]!==branch.dataset.variant)throw Error('bad form')
     if(form[0].startsWith('ult-'))ids.add(form[0])
     choices++
    }
   }
   rows.push([hero.key,ids.size,choices,$('plate').naturalWidth])
  }
  return rows
 })
 assert.equal(result.length,66);assert.equal(result.reduce((s,v)=>s+v[1],0),585)
 assert.equal(result.reduce((s,v)=>s+v[2],0),35)
 assert(result.every(v=>v[3]>400))
 const launch=async(term,sid,code,confirmation,repeat)=>{
  await p.fill('#filter',term)
  assert.equal(await p.evaluate(()=>act.i),sid)
  assert.equal(await p.evaluate(()=>form?.[0]||''),code)
  await p.click('#play')
  const el=await p.waitForSelector('#frameBox iframe'),frame=await el.contentFrame()
  await frame.waitForSelector('.solo-trial',{state:'attached'})
  await frame.waitForFunction(()=>!document.querySelector('.solo-trial')&&document.getElementById('note').textContent.startsWith('独立试招'))
  const note=await frame.textContent('#note')
  console.log(term,note)
  assert(note.includes(confirmation))
  if(repeat){
   await p.click('#again')
   await frame.waitForSelector('.solo-trial',{state:'attached'})
   await frame.waitForFunction(()=>!document.querySelector('.solo-trial'))
  }
  await p.click('#back')
  assert.equal(await p.locator('#frameBox iframe').count(),0)
 }
 await launch('墨提斯','ult-mutsumi-puppet-theater','ult-mortis-crimson-finale','荆棘独角戏',true)
 await launch('苍晶盾偶','char-eriri-summon-spirit','blue','苍晶盾偶',false)
 if(process.env.GALLERY_ALL){
  await p.fill('#filter','')
  const cases=await p.evaluate(()=>collection.map(e=>[e.key,e.n,e.a.filter(a=>a.k==='必杀'||(e.key==='pa-san'&&a.i==='ult-pa-san-master-mute'))]))
  let n=0
  for(const [key,name,ult] of cases){
    for(const action of ult){
     for(const code of (action.f.length?action.f.map(t=>t[0]):[''])){
      await p.evaluate(([key,id,code])=>{
       $('roster').querySelector('[data-key="'+key+'"]').click();$('moves').querySelector('[data-id="'+id+'"]').click()
       if(code)$('forms').querySelector('[data-variant="'+code+'"]').click()
      },[key,action.i,code])
      const selected=await p.evaluate(()=>[entry.key,act.i,form?.[0]||''])
      assert.deepEqual(selected,[key,action.i,code])
      await p.click('#play')
      const frame=await(await p.waitForSelector('#frameBox iframe')).contentFrame()
      await frame.waitForFunction(()=>document.getElementById('note')?.textContent!=='',null,{timeout:19000})
      await frame.waitForFunction(()=>!!document.getElementById('note')?.textContent,null,{timeout:19000})
      const result=await frame.evaluate(()=>['unit','showSkill','roseSelect'].map(x=>document.getElementById(x).value).concat(document.getElementById('note').textContent))
      console.log(++n,key,...result)
      assert.equal(result[0],name)
      assert.equal(result[1],action.i)
      assert.equal(result[2],code)
      assert(result[3].startsWith('独立试招')&&result[3].includes('原战局未改变'))
      await p.click('#back')
     }
    }
  }
  assert(n>=70)
 }
 await p.setViewportSize({width:883,height:423})
 await launch('日冕贯界炮','ult-yumiko-solar-cannon','ult-yumiko-solar-cannon','日冕贯界炮',false)
 await p.setViewportSize({width:390,height:844})
 await p.fill('#filter','全卷引爆')
 await p.waitForFunction(()=>$('plate').complete)
 await shoot('phone')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.fill('#filter','不存在的称呼')
 await p.click('#clear')
 assert.equal(await p.locator('#roster button').count(),66)
 if(process.env.GALLERY_FILE){
  await p.goto(pathToFileURL(path.resolve(process.env.GALLERY_FILE)).href)
  await p.waitForFunction(()=>$('plate').complete&&$('plate').naturalWidth)
  assert.equal(await p.evaluate(()=>Object.keys(plates).length),66)
 }
 assert.deepEqual(err,[])
 console.log('PASS 66 real plates, 585 IDs, 35 variants, 3 live casts, replay, search and portrait width')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
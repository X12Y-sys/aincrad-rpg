const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const server=http.createServer((req,res)=>{
 const p=path.resolve('.'+new URL(req.url,'http://localhost').pathname)
 if(req.url==='/'){res.setHeader('content-type','text/html; charset=utf-8');return res.end('<link rel="stylesheet" href="runtime/ui/battle-theme.css"><div id="root"></div>')}
 if(!p.startsWith(process.cwd()+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('content-type',p.endsWith('.js')?'text/javascript':p.endsWith('.css')?'text/css':'application/json');fs.createReadStream(p).pipe(res)
})
server.listen(0,'127.0.0.1',async()=>{
 let browser
 try{
 browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port
 let blocked=0
 await page.route('**/*',route=>{
   const req=route.request()
   if(req.resourceType()==='image'||!req.url().startsWith(url)){blocked++;return route.abort()}
   return route.continue()
 })
 const samples=[]
 for(const reduced of [true,false]){
 await page.goto(url)
 samples.push(await page.evaluate(async reduced=>{
 const {BattleHost}=await import('/runtime/ui/battle-host.js')
 const dictionaries={}
 for(const n of ['characters','skills','statuses','items'])dictionaries[n]=await(await fetch('/runtime/data-schemas/'+n+'.json')).json()
 const id='oshi-ruby-shine-declaration'
 const payload={战斗名称:'重接',随机种子:5,单位:[
 {档案ID:'char-oshi-ruby',出场称呼:'R',阵营:'己方',等级:41,位置:{列:1,行:1},操控:'是',learnedSkillIds:[id],equippedSkillIds:[id]},
 {档案ID:'enemy',出场称呼:'E',等级:41,阵营:'敌方',位置:{列:2,行:1}}]}
 const options={workbench:true,reducedMotion:reduced,immediateStart:true,dictionaries,payload,portraits:{R:'/missing.png'}}
 const host=new BattleHost({...options,root:document.querySelector('#root')})
 host.engine.切换验收行动者('R',true)
 host.selectSkill('闪耀宣言')
 host.chooseCell({列:2,行:1,selectedTarget:'E'})
 if(!host.preview?.合法)throw Error(JSON.stringify(host.preview))
 await host.confirmSkill()
 const read=h=>h.state().单位.map(u=>[u.出场称呼,u.当前资源.生命,u.当前资源.魔力,u.当前行动点,u.starlight100??0])
 const first=read(host)
 if(!first.some(x=>x[4]>0))throw Error('星光未结算')
 const root=document.createElement('div');document.body.appendChild(root)
 const restored=new BattleHost({...options,root,payload:JSON.parse(JSON.stringify(host.engine.导出接续()))})
 return [first,read(restored)]
 },reduced))
 }
 console.log(JSON.stringify({samples,blocked,errors}))
 assert.deepEqual(samples[0],samples[1])
 assert.deepEqual(samples[0][0],samples[0][1])
 assert.equal(errors.length,0)
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.close()}
})

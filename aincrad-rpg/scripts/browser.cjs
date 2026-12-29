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
 page.on('pageerror',e=>console.error(e.message))
 await page.goto('http://127.0.0.1:'+server.address().port)
 const result=await page.evaluate(async()=>{
 const {BattleHost}=await import('/runtime/ui/battle-host.js')
 const dictionaries={}
 for(const name of ['characters','skills','statuses','items'])dictionaries[name]=await(await fetch('/runtime/data-schemas/'+name+'.json')).json()
 const host=new BattleHost({root:document.querySelector('#root'),workbench:true,reducedMotion:true,immediateStart:true,dictionaries,payload:{战斗名称:'浏览器验收',单位:[
 {档案ID:'char-oshi-mem',出场称呼:'MEM',阵营:'己方',等级:41,位置:{列:1,行:2},操控:'是'},
 {档案ID:'enemy',出场称呼:'敌',阵营:'敌方',位置:{列:5,行:2}}]}})
 host.engine.切换验收行动者('MEM',true)
 const r=host.engine.行动('MEM','满分应援',{列:1,行:2},'MEM')
 if(!r.成功)throw Error(r.错误)
 host.openUnitDetail('MEM')
 const stats=host.$('detailContent').innerText
 host.detailTab='状态';host.renderDetail()
 return [stats.slice(-155),host.$('detailContent').innerText]
 })
 console.log(result);assert(result[1].includes('攻击 +26%')&&result[1].includes('魔攻 +26%')&&result[1].includes('应援'))
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.close()}
})

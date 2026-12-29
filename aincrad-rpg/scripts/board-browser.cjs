// Local integration check. Optional BOARD_SHOTS directory for captured frames.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const root=path.resolve(__dirname,'..')
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname)
  if(req.url==='/'){
    res.setHeader('Content-Type','text/html;charset=utf-8')
    return res.end('<meta name="viewport" content="width=device-width"><link rel="stylesheet" href="runtime/ui/battle-theme.css"><link rel="stylesheet" href="runtime/aincrad/sao-theme.css"><style>html,body,#root,#root .game{position:relative;width:100%;height:100%;margin:0}</style><div id="root"></div>')
  }
  if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
    res.writeHead(404);return res.end()
  }
  const types={'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.html':'text/html','.jpg':'image/jpeg'}
  res.setHeader('Content-Type',types[path.extname(file)]||'application/json')
  fs.createReadStream(file).pipe(res)
})
async function main(){
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const url='http://127.0.0.1:'+server.address().port
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||process.env.CHROME})
  try{
    const page=await browser.newPage({viewport:{width:1366,height:820}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(url)
    await page.evaluate(async()=>{
      const {BattleHost}=await import('/runtime/ui/battle-host.js')
      const {loadDictionaries}=await import('/runtime/aincrad/session.js')
      const {UnitBuilder}=await import('/runtime/engine/unit-builder.js')
      const {CombatEngine}=await import('/runtime/engine/rules-and-grid.js')
      const d=await loadDictionaries(['characters','enemies','bosses','skills','maps','progression','portraits','statuses','items'])
      const builder=new UnitBuilder(d)
      window.setup=async function(key){
        window.host?.destroy()
        const cell=(列,行)=>({列,行})
        const add=(id,x,y,side='己方',name)=>{
          const char=d.characters.characters[id]
          const ids=char?.combatProfile?.技能ID||[]
          const u=builder.build({档案ID:id,出场称呼:name||char.name,等级:49,位置:cell(x,y),
            操控:side==='己方'?'是':'否',精神判定启用:false,learnedSkillIds:ids,equippedSkillIds:ids},side)
          if(side==='敌方'){u.常态数值.最大生命=u.当前资源.生命=15000;u.常态数值.闪避=0}
          return u
        }
        const close=['basic','dash','skip','reduced','slide'].includes(key)
        const iz=['heal','shield'].includes(key),ult=key==='ultimate',rose=key==='rose'
        const caster=rose?'utaha':iz?'izumi':key==='slide'?'megumi':close||ult?'michiru':'eriri'
        const actor=add('char-'+caster,close?3:2,4)
        const ally=add(caster==='megumi'?'char-eriri':'char-megumi',3,6)
        const target=add('f01-m1-tusker-boar',close?4:5,4,'敌方','獠牙野猪')
        const units=[actor,ally,target,add('f01-m2-gray-mane-wolf',close?5:6,4,'敌方','灰鬃狼'),add(rose?'char-izumi':'char-utaha',2,2)]
        if(!close)units.push(add('f01-m4-oreback-lizard',5,5,'敌方','矿背蜥蜴'))
        const init=new CombatEngine({单位:units,战斗名称:'星夜琉璃',随机种子:15})
        init.切换验收行动者(actor.出场称呼,true)
        const host=window.host=new BattleHost({root:document.querySelector('#root'),dictionaries:d,
          portraits:d.portraits.portraits,fallbacks:d.portraits.fallbacks,workbench:true,immediateStart:true,
          testMode:true,continuation:true,payload:init.导出接续(),reducedMotion:key==='reduced'})
        // The test clock is paused while a scene mounts. Missing external media must fall back without retry timers.
        host.portraits.maxRetries=0
        await host.ready
        const b=host.engine
        const a=b._单位(actor.出场称呼),foe=b._单位(target.出场称呼),friend=b._单位(ally.出场称呼)
        a.当前行动点=6;a.当前资源.专注值=100
        if(caster==='michiru')a.saekanoMeter=6
        if(iz)friend.当前资源.生命-=38
        if(key==='shield')b._saekanoMark(friend,'芽青底色',2,[],a,false)
        if(rose){b._utahaPlant(a,cell(4,4),true);b._utahaPlant(a,cell(5,4),true)}
        if(key==='follow')b._saekanoMark(foe,'被看穿的破绽',2,[],friend,true)
        host.render()
        const skills={fallback:'飞白泼彩·三色染墨',rose:'恋爱节拍器·终章赤蔷薇',shield:'柔彩点染·治愈绘笔',fast:'飞白泼彩·三色染墨',basic:'普通武器攻击',single:'飞白泼彩·三色染墨',follow:'飞白泼彩·三色染墨',area:'构图展开·三原色泼洒',
          heal:'柔彩点染·治愈绘笔',ultimate:'icy tail 终演·疾雷波形狂想曲',slide:'路过顺手·穿身双切',summon:'执笔具现·三原色绘灵'}
        const skill=skills[key]||'疾雷切入·穿阵斜斩'
        const pos=iz?friend.位置:key==='summon'?{...cell(3,4),variant:'red'}:close&&key!=='basic'?cell(6,4):foe.位置
        const name=iz?friend.出场称呼:['basic','single','follow','fast','fallback'].includes(key)?foe.出场称呼:null
        const result=b.行动(a.出场称呼,skill,pos,name)
        if(!result.成功)throw Error(key+result.错误)
        if(key==="fallback")host.getPortraitRecord=()=>({crest:true})
        const stage=host.stage
        stage.setSpeed(key==="fast"?2:1)
        const seen=window.seen={frames:0,projectiles:0,stabs:0,moved:false,shake:false,dual:false,hurt:false,beats:[],label:[],minCellVisible:1,minVisible:1}
        for(const [fn,field] of [['_drawProjectile','projectiles'],['_drawThrust','stabs']]){
          const original=stage[fn].bind(stage)
          stage[fn]=(...args)=>{seen[field]++;return original(...args)}
        }
        const original=stage.drawDuel.bind(stage)
        stage.drawDuel=(time,plan)=>{
          original(time,plan)
          const visible=!host.duel.hidden&&!host.$('duelTargets').hidden
          seen.frames++
          seen.marks=plan.marks.map(m=>m.kind)
          seen.cast=plan.declaration
          if(visible && host.duel.querySelectorAll('.duel-eye').length!==2)throw Error('duel count')
          if(host.duel.querySelector('canvas:not(.duel-portrait)'))throw Error('off-board effect canvas')
          if(key==="fallback"&&visible)seen.badges=host.duel.querySelectorAll(".duel-eye b").length
          seen.dual||=visible
          seen.shake||=!!host.viewport.style.translate
          seen.hurt||=host.duel.querySelector('.hurt')!==null
          seen.moved||=plan.tracks.some(t=>t.model?.point.x!==t.model?.foot.x)
          seen.beats=plan.strikes.map(h=>[h.unit.出场称呼,h.at,h.follow||false,!!h.fired])
          seen.label=Array.from(host.mapFloats.children,n=>n.textContent)
          if(visible&&time>=0&&seen.frames%5===0&&!window.bench){
            const box=host.game.getBoundingClientRect()
            const strips=[host.$('duelActor'),host.$('duelTargets')]
            const area=strips.reduce((v,n)=>{const q=n.getBoundingClientRect();return v+q.width*q.height},0)
            seen.minVisible=Math.min(seen.minVisible,1-area/(box.width*box.height))
            // Count a conservative intersection using each cell's bounding
            // rectangle and both unclipped strips after the opening camera pan.
            if(time>=170){
              const world=host.world.getBoundingClientRect(),scale=world.width/2000
              const points=[...plan.areas,...plan.strikes.map(h=>h.unit.位置),plan.source.位置]
              for(const cell of points){
                const q=host.perspective.cellCorners(cell.列,cell.行)
                const xs=q.map(p=>world.left+p.x*scale),ys=q.map(p=>world.top+p.y*scale)
                const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
                const covered=strips.reduce((v,n)=>{
                  const s=n.getBoundingClientRect()
                  return v+Math.max(0,Math.min(s.right,r)-Math.max(s.left,l))*Math.max(0,Math.min(s.bottom,b)-Math.max(s.top,t))
                },0)
                seen.minCellVisible=Math.min(seen.minCellVisible,1-covered/((r-l)*(b-t)))
              }
            }
            if(strips.some(n=>getComputedStyle(n).pointerEvents!=='none'))throw Error('strip intercepts pointer')
          }
        }
        window.start=()=>{
          const before=JSON.stringify(b.导出接续())
          window.done=host.consumeResult(result,{actingName:a.出场称呼}).then(()=>{
            seen.unchanged=before===JSON.stringify(b.导出接续())
            const u=host.getUnitElement(a.出场称呼),point=stage.getGroundPoint(a.位置,a)
            seen.landed=Math.abs(Number(u.dataset.worldX)-point.x)<.1&&Math.abs(Number(u.dataset.worldY)-point.y)<.1
            seen.clean=host.duel.hidden&&!host.duel.querySelector('.duel-eye')&&!host.game.querySelector('.board-performing,.figure.hurt')&&!host.viewport.style.translate
            if(key==='skip'||key==='reduced'||!seen.label.length)seen.label=Array.from(host.mapFloats.children,n=>n.textContent)
            return seen
          })
        }
        return units.map(u=>[u.出场称呼,host.getPortraitRecord(u)?.crest||false])
      }
    })
    if(process.env.BOARD_TIMING){
      for(const key of ['area','area','dash','ultimate','rose']){
        await page.evaluate(async k=>{window.bench=true;await setup(k);await new Promise(r=>setTimeout(r,1600))},key)
        const times=await page.evaluate(async()=>{
          const samples=[];const draw=host.stage.drawDuel.bind(host.stage)
          host.stage.drawDuel=(...args)=>{samples.push(performance.now());draw(...args)}
          start();await done;return samples
        })
        const gaps=times.slice(1).map((n,i)=>n-times[i]).sort((a,b)=>a-b)
        console.log(key,'frames',times.length,'fps',(gaps.length*1000/(times.at(-1)-times[0])).toFixed(1),'median ms',gaps[Math.floor(gaps.length*.5)].toFixed(1),'p95 ms',gaps[Math.floor(gaps.length*.95)].toFixed(1))
      }
      assert.deepEqual(errors,[]);return
    }
    await page.clock.install({time:new Date('2026-01-01T12:00:00Z')})
    await page.clock.pauseAt(new Date('2026-01-01T12:00:01Z'))
    const shots=process.env.BOARD_SHOTS
    if(shots)fs.mkdirSync(shots,{recursive:true})
    for(const key of (process.env.CASES||'basic single area dash slide follow heal shield ultimate rose fast summon skip reduced fallback').split(' ')){
      if(process.env.MOBILE)await page.setViewportSize({width:390,height:844})
      const portraits=await page.evaluate(k=>setup(k),key)
      if(key==='basic'){
        assert.equal(portraits.length,5)
        if(fs.existsSync(path.join(root,'assets/portraits/char-michiru.png')))assert(portraits.every(x=>!x[1]),'portrait loading failed')
        else assert(await page.locator('.ally').count()>=3,'allies missing without local art')
      }
      await page.evaluate(()=>start())
      const first={fallback:180,basic:174,single:92,area:190,dash:488,slide:437,follow:764,heal:162,shield:175,ultimate:1140,rose:1120,fast:94,summon:348,skip:192,reduced:0}[key]
      await page.clock.runFor(first)
      if(key==='skip')await page.evaluate(()=>host.$('skip').click())
      if(shots&&!['skip','reduced'].includes(key))await page.screenshot({path:path.join(shots,key+'.png')})
      if(!['skip','reduced'].includes(key))await page.clock.runFor(1340-first)
      // The complete rose finale runs for 5.6 s, with a short allowance for hit stop.
      for(let i=0;i<(key==='rose'?24:14) && await page.evaluate(()=>!('clean' in seen));i++)await page.clock.runFor(220)
      if(!await page.evaluate(()=>'clean' in seen))throw Error('timeline did not settle '+JSON.stringify(await page.evaluate(()=>seen)))
      const seen=await page.evaluate(()=>done)
      console.log(key,JSON.stringify(seen))
      assert(seen.clean&&seen.landed&&seen.unchanged&&seen.minVisible>=.8&&seen.minCellVisible>=.8,key)
      if(key==='reduced'||key==='skip')assert((!seen.dual||key==='skip')&&seen.label.includes('雷闪穿行'))
      else if(['heal','shield','summon'].includes(key))assert(!seen.shake&&!seen.dual&&!seen.hurt)
      else assert(seen.dual&&seen.hurt&&seen.beats.some(x=>x[3]),key)
      if(key==='fallback')assert.equal(seen.badges,2)
      if(key==='single')assert(seen.projectiles)
      if(key==='fast')assert(seen.frames<42)
      if(key==='shield')assert(seen.label.some(s=>s.startsWith('护盾 +')))
      if(key==='heal')assert(seen.label.some(s=>s.includes('HP')))
      if(key==='summon')assert(seen.marks.includes('spirit'))
      if(key==='rose')assert(seen.marks.filter(k=>k==='rose').length>=2)
      if(key==='ultimate')assert(seen.cast===400&&seen.beats.length>=9)
      if(key==='basic')assert(seen.stabs)
      if(key==='follow')assert(seen.beats.some(x=>x[2]))
      if(key==='dash'||key==='slide')assert(seen.moved)
    }
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())


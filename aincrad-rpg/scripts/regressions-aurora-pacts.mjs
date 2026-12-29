// A wider smoke test with fresh, disposable battles. Only successful, committed actions count.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import {testSkillIds} from '../runtime/aincrad/test-battle.js'
import {roleSkills} from '../runtime/effects/tactical-vfx-kit.js'
import {planBoardAction} from '../runtime/effects/stage-renderer.js'
import {strokeFor} from '../runtime/effects/role-score.js'
const load=k=>JSON.parse(fs.readFileSync(new URL('../runtime/data-schemas/'+k+'.json',import.meta.url),'utf8'))[k]
const dict=Object.fromEntries(['characters','skills','enemies','bosses'].map(k=>[k,load(k)]))
const builder=new Builder(dict)
const p=(列,行)=>({列,行}),dist=(a,b)=>Math.abs(a.列-b.列)+Math.abs(a.行-b.行)
const heroes=Object.keys(dict.characters).filter(k=>roleSkills(k).length)
const make=(key,position)=>{
 const owned=[...new Set(testSkillIds(dict.skills,key))].filter(k=>dict.skills[k]&&(dict.skills[k].minLevel||1)<=49)
 let slots=9
 const gear=owned.filter(k=>dict.skills[k].slotCost===0||dict.skills[k].用途==='被动'||['char-akane-analyze','char-akane-enact','kana-stage-switch'].includes(k)||slots-->0)
 return builder.build({档案ID:key,出场称呼:dict.characters[key].name,等级:49,位置:position,精神判定启用:false,操控:'是',...(owned.length?{learnedSkillIds:owned,equippedSkillIds:gear}:{})},'己方')
}
const dummy=(name,pos)=>{
 const u=builder.build({档案ID:'f01-m1-tusker-boar',等级:49,位置:pos,出场称呼:name,显示名称:name,精神判定启用:false,等阶:'普通'},'敌方')
 u.常态数值.最大生命=u.当前资源.生命=30000
 return u
}


// Cooperative unlocks from the current character and legacy owner must agree.
const links={"tomori-mygo-star": ["char-tomori", null, ["char-tomori", "char-soyo", "char-taki", "char-rana", "char-anon"], 2, false], "soyo-anon-tea": ["char-soyo", "char-tomori", ["char-soyo", "char-anon"], 2, false], "soyo-mygo-compass": ["char-soyo", null, ["char-tomori", "char-soyo", "char-taki", "char-rana", "char-anon"], 2, false], "taki-umiri-strap": ["char-taki", "char-tomori", ["char-taki", "char-umiri"], 2, false], "taki-mygo-emblem": ["char-taki", null, ["char-tomori", "char-soyo", "char-taki", "char-rana", "char-anon"], 2, false], "rana-taki-candy": ["char-rana", "char-tomori", ["char-rana", "char-taki"], 2, false], "rana-mygo-pick": ["char-rana", null, ["char-tomori", "char-soyo", "char-taki", "char-rana", "char-anon"], 2, false], "anon-mygo-ribbon": ["char-anon", null, ["char-tomori", "char-soyo", "char-taki", "char-rana", "char-anon"], 2, false], "sakiko-ave-baton": ["char-sakiko", null, ["char-sakiko", "char-mutsumi", "char-nyamu", "char-uika", "char-umiri"], 2, false], "mutsumi-soyo-teacup": ["char-mutsumi", "char-sakiko", ["char-mutsumi", "char-soyo"], 2, false], "mutsumi-ave-badge": ["char-mutsumi", null, ["char-sakiko", "char-mutsumi", "char-nyamu", "char-uika", "char-umiri"], 2, false], "nyamu-mutsumi-ribbon": ["char-nyamu", "char-sakiko", ["char-nyamu", "char-mutsumi"], 2, false], "nyamu-kana-clip": ["char-nyamu", "char-sakiko", ["char-nyamu", "char-oshi-kana"], 2, false], "nyamu-ave-ticket": ["char-nyamu", null, ["char-sakiko", "char-mutsumi", "char-nyamu", "char-uika", "char-umiri"], 2, false], "uika-ave-crest": ["char-uika", null, ["char-sakiko", "char-mutsumi", "char-nyamu", "char-uika", "char-umiri"], 2, false], "umiri-nyamu-pick": ["char-umiri", "char-sakiko", ["char-umiri", "char-nyamu"], 2, false], "umiri-ave-pin": ["char-umiri", null, ["char-sakiko", "char-mutsumi", "char-nyamu", "char-uika", "char-umiri"], 2, false], "togenashi-emblem": ["char-nina", null, ["char-nina", "char-momoka", "char-subaru", "char-tomo", "char-rupa"], 3, true], "nina-band-badge": ["char-nina", null, ["char-nina", "char-momoka", "char-subaru", "char-tomo", "char-rupa"], 3, false], "momoka-band-strap": ["char-momoka", null, ["char-nina", "char-momoka", "char-subaru", "char-tomo", "char-rupa"], 3, false], "subaru-band-pin": ["char-subaru", null, ["char-nina", "char-momoka", "char-subaru", "char-tomo", "char-rupa"], 3, false], "tomo-band-tuner": ["char-tomo", null, ["char-nina", "char-momoka", "char-subaru", "char-tomo", "char-rupa"], 3, false], "rupa-band-apron": ["char-rupa", null, ["char-nina", "char-momoka", "char-subaru", "char-tomo", "char-rupa"], 3, false], "sao-vanguard-badge": ["char-kirito", null, ["char-kirito", "char-klein", "char-agil", "char-diabel", "char-kibaou", "char-heathcliff"], 2, true], "blackcat-bell": ["char-keita", "char-kirito", ["char-keita", "char-tetsuo", "char-sasamaru", "char-ducker"], 2, true], "cross-roundtable-note": ["char-hachiman", "char-kirito", ["char-hachiman", "char-hayato", "char-saika", "char-zaimokuza", "char-tomoya", "char-iori"], 2, true]}
const roster=(id,min=links[id][3])=>{
 const [owner,,group]=links[id]
 return [owner,...group.filter(k=>k!==owner)].slice(0,min)
}
const guild=names=>new Engine({战斗名称:'协作回放',单位:[...names.map((k,i)=>make(k,p(2,2+i))),dummy('野猪',p(5,4))]},dict)
const allies=e=>e._场.单位.filter(v=>v.阵营==='己方')
const party=(id,other=[],extra=[])=>{
 const e=guild([...new Set([...roster(id),...extra])])
 const index={}
 for(const k of [id,...other]){
  const [own,old]=links[k]
  ;(index[old||own]??={})['artifact-'+k]=true
 }
 e.同步运营档案({character_artifact_unlocks:index})
 return [e,...allies(e),e._场.单位.find(q=>q.阵营==='敌方')]
}
const flags=(id,who=links[id][1]||links[id][0])=>({character_artifact_unlocks:{[who]:{['artifact-'+id]:true}}})
const restore=e=>new Engine(JSON.parse(JSON.stringify(e.导出接续())),dict)
const impact=e=>JSON.parse(JSON.stringify([e._场.arPacts,e._场.arFields,e._场.单位.map(x=>[x.arMarks,x._护盾,x.gbcDots,x.exp31State,x.当前资源])]))
let legacyN=0
for(const [id,[owner,old,group,need,shared]]of Object.entries(links)){
 const e=guild(roster(id)),[a,b]=allies(e)
 assert.equal(e._arPact(a,id),false,id)
 e.同步运营档案(flags(id))
 assert.equal(e._arPact(a,id),true,id)
 if(old)legacyN++
 const before=impact(e)
 e.同步运营档案(flags(id,owner))
 assert.deepEqual(impact(e),before,id+' 重复同步')
 const f=restore(e)
 assert.equal(f._arPact(allies(f)[0],id),true,id+' 读档')
 assert.deepEqual(f._场.arPacts,e._场.arPacts,id+' 计数')
 const eff=impact(f)
 f.同步运营档案(flags(id))
 assert.deepEqual(impact(f),eff,id+' 读取后再同步')
 assert.equal(f._arSpendPact('开局·'+id,'battle'),false,id+' 开局仅一次')
 const m=guild(roster(id,need-1))
 m.同步运营档案(flags(id))
 assert(!m._arPact(allies(m)[0],id),id+' 人数不足')
 b.当前资源.生命=0
 assert(!e._arPact(a,id),id+' 减员')
 b.当前资源.生命=1
 assert(e._arPact(a,id),id+' 重新参战')
 e.同步运营档案({character_artifact_unlocks:{}})
 assert(!e._arPact(a,id),id+' 撤销')
 if(shared){
  const g=guild(group.slice(1,need+1))
  g.同步运营档案(flags(id))
  assert(g._arPact(allies(g)[0],id),id+' 共享')
 }
}
assert.equal(legacyN,9)
console.log('✓',Object.keys(links).length,'协作门槛、切换、同步与接续，含',legacyN,'个历史持有者')
const shield=(x,k)=>x._护盾?.find(t=>t.arKey===k)
const has=(x,k)=>x.arMarks?.some(t=>t.name===k)
const fp=x=>x.当前资源.专注值
const set=(...xs)=>xs.forEach(x=>{x.当前资源.专注值=10})
const fire=(e,u,j,t,ctx={})=>e._arPactAfter({u,k:u.档案ID.slice(5),j,hits:[t],ctx,team:allies(e),q:u.exp31State})
{
 const [e,soyo,anon,t]=party('soyo-anon-tea')
 anon.当前资源.生命=10
 fire(e,anon,2,t)
 assert.equal(shield(anon,'琉璃水盾').来源角色ID,soyo.档案ID)
 const f=restore(e),[s,a]=allies(f)
 a._护盾=[]
 fire(f,a,2,t)
 assert(!shield(a,'琉璃水盾'))
 f._场.轮次++
 fire(f,a,2,t)
 assert(shield(a,'琉璃水盾'))
}
{
 const [e,taki,umiri]=party('taki-umiri-strap')
 set(umiri,taki);e._arTakiPair(taki);e._arTakiPair(umiri)
 assert.equal(fp(umiri),16);assert.equal(fp(taki),10)
 umiri.位置=p(8,8);e._场.轮次++;e._arTakiPair(taki)
 assert.equal(fp(umiri),16)
 const [f,rana,x]=party('rana-taki-candy')
 set(x);f._arRanaPair(rana)
 assert.equal(fp(x),16);assert(shield(x,'守望猫爪'))
 const [g,m,s]=party('mutsumi-soyo-teacup')
 const q=m.exp31State.threads
 g._arBarrier(s,m,10,'试验');g._arBarrier(s,m,20,'试验')
 assert.equal(m.exp31State.threads,q+1)
}
{
 const [e,tomori,soyo,t]=party('tomori-mygo-star',['soyo-mygo-compass'])
 assert.equal(e._arOwned(tomori,'pebble').length,2)
 assert(has(tomori,'水影锚点'))
 const [,taki]=party('taki-mygo-emblem');assert(has(taki,'共同底线'))
 const [,rana,m,foe]=party('rana-mygo-pick');assert(has(foe,'有趣'))
 const [,anon,a]=party('anon-mygo-ribbon');assert(has(anon,'冲劲')&&has(a,'同台起跑'))
}
{
 const [e,s,m,t]=party('sakiko-ave-baton',['mutsumi-ave-badge'])
 assert.equal(s.exp31State.chanting,true);assert(shield(s,'弯月咏唱'))
 set(s,m);fire(e,s,7,t);fire(e,s,7,t)
 assert.equal(fp(s),20);assert.equal(fp(m),20)
 e._arForm(m,true);e._arForm(m,false);e._arForm(m,true)
 assert.equal(fp(s),26)
 const [g,n,r,foe]=party('nyamu-mutsumi-ribbon')
 g._arPlant(r,'puppet',p(3,2),1,true)
 const hp0=foe.当前资源.生命
 assert(g._arShare(foe,n,50,true,{})<50)
 assert(foe.当前资源.生命<hp0)
 set(n,r);fire(g,r,8,foe,{arKill:true})
 assert.equal(fp(n),18);assert.equal(fp(r),18)
 const [h,x,y,v]=party('nyamu-ave-ticket')
 assert.equal(x.exp31State.focus,y.出场称呼)
 fire(h,x,7,v);assert(has(y,'全场聚焦'))
 const [a,b,c,d]=party('uika-ave-crest')
 a._arMark(d,c,'污渍',2,{},true)
 fire(a,b,7,d);assert(!has(c,'污渍'))
 const [i,u,k,l]=party('umiri-nyamu-pick',['umiri-ave-pin'])
 assert.equal(i._arOwned(u,'guard').length,1)
 k.exp31State.focus=l.出场称呼;set(k);i._arIntercept(u,l)
 assert.equal(fp(k),16);assert.equal(k.exp31State.nextStagger,6)
}
{
 const [e,n,m,s,t]=party('togenashi-emblem')
 assert.equal(Object.keys(t.gbcDots).length,1)
 const [f,a,b,c,d]=party('nina-band-badge')
 f._exp31ApplyDot(d,'dot-nina-scorch',a)
 assert.equal(d.gbcDots['dot-nina-scorch'].turns,3)
 const [g,r,u,v,w]=party('rupa-band-apron')
 assert(shield(u,'金叶岩盾'));assert.equal(g._arResistance(u,w),.15)
}
{
 const [e,h,b,t]=party('cross-roundtable-note')
 assert.equal(e._arQuote(h,{id:'probe',资源消耗:{魔力:20}}).资源消耗.魔力,18)
 set(h,b)
 for(let i=0;i<2;i++){
  e._arMark(t,h,'沙砾',2,{},true);e._arClean(h,h)
 }
 assert.equal(fp(b),16)
 const [g,k,x,w]=party('blackcat-bell')
 assert.equal(g._arResistance(k,w),.15)
 k.当前资源.生命=100;g._场.结果='己方胜利';g._arPactEnd();g._arPactEnd()
 assert.equal(k.当前资源.生命,100+Math.round(k.常态数值.最大生命*.1))
 const [f,y,z]=party('sao-vanguard-badge')
 assert.equal(shield(z,'先遣约定').数值,Math.round(z.常态数值.最大生命*.15))
}
console.log('✓ 协作触发、护盾来源、减耗、战后、回合与单场限制')

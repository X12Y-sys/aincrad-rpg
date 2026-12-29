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
// Run on one machine, same formation on both builds. This is script time, not render time.
import {computeRangePreview} from '../runtime/effects/stage-renderer.js'
import {performance} from 'node:perf_hooks'
const group=['tomori','anon','soyo','rana','taki']
const party=group.map((x,i)=>make('char-'+x,p(3,2+i)))
const engine=new Engine({战斗名称:'棋盘读数',combatId:'bench-local-standalone',单位:[...party,dummy('甲',p(5,2)),dummy('乙',p(6,2)),dummy('丙',p(5,3))]},dict)
const u=engine._单位(party[0].出场称呼)
engine.切换验收行动者(u.出场称呼,true)
u.当前行动点=u.行动点上限;u.当前资源.专注值=100
const args=[['skill-tomori-star-note',p(5,2)],['skill-tomori-bandaid-stone',p(3,3)],['skill-tomori-azure-wave',p(5,2)],['skill-tomori-lost-march',p(3,3)]]
const list=args.map(([id,pos])=>[engine,u.出场称呼,find(u,id).名称,pos,engine.获取状态()])
function find(u,id){return u.技能.find(x=>x.id===id)}
let calls=0
const fn=engine.预测行动
const proto=Object.getPrototypeOf(engine)
const local=Object.hasOwn(proto,'预测行动')
proto.预测行动=function(...args){calls++;return fn.apply(this,args)}
const history=JSON.stringify(engine.导出接续())
const one=args=>{
 const a=performance.now()
 const out=computeRangePreview(...args)
 const dt=performance.now()-a
 assert(out.preview?.合法,args[2]+' '+out.preview?.原因)
 assert(out.events?.length)
 assert(!('预览事件'in out.preview))
 return [dt,out.events]
}
const warm=list.map(x=>one(x)[1])
for(let i=0;i<3;i++)for(const args of list)one(args)
global.gc?.()
calls=0
const times=[]
for(let i=0;i<16;i++)for(let j=0;j<list.length;j++){
 const [ms,events]=one(list[j])
 assert.deepEqual(events,warm[j])
 times.push(ms)
}
assert.equal(JSON.stringify(engine.导出接续())===history,true)
if(local)proto.预测行动=fn;else delete proto.预测行动
times.sort((a,b)=>a-b)
const report={node:process.version,skills:args.map(x=>x[0]),n:times.length,calls,median:times[32],p95:times[60],times,warm}
if(process.env.AURORA_SPEED_OUT)fs.writeFileSync(process.env.AURORA_SPEED_OUT,JSON.stringify(report))
console.log('PASS',report.n,report.calls,report.median.toFixed(3),report.p95.toFixed(3))

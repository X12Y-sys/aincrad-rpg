import assert from 'node:assert/strict'
import fs from 'node:fs'
import Engine,{normalizeCombatSkill} from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import * as L from '../runtime/aincrad/player-sync.js'
const D=k=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+k+'.json','utf8'));
const dict=Object.fromEntries(['characters','enemies','bosses','skills','maps','progression','portraits','statuses','items','shops'].map(k=>[k,D(k)]));
const builder=new Builder(dict),foe=()=>builder.build({档案ID:'t0-meadow-01',出场称呼:'野猪',位置:{列:6,行:3}},'敌方'),log=console.log;
function make(u,t=foe()){
  const e=new Engine({战斗名称:'验证',单位:[u,t]},dict),a=e._单位(u.出场称呼);
  return {e,a,n:e._数值(a)}
}

const roster=Object.values(dict.characters.characters).filter(x=>x.combatEnabled===true),rows=[],errors=[];
for(const skill of Object.values(dict.skills.skills).filter(x=>x.studyTemplate||x.ordinary||x.id==='basic-unarmed'))normalizeCombatSkill(skill);
for(let level of (process.argv.includes('--all')?[1,9,21,41,61,100]:[1])){
for(const x of roster)try{
 const f={档案ID:x.id,出场称呼:x.name,等级:level,位置:{列:2,行:3},操控:'是',精神判定启用:false},u=builder.build(f,'己方'),off=builder.build({...f,ordinaryPassiveIds:[]},'己方');
 const normal=u.技能.filter(L.ordinaryPassive);
 assert.equal(normal.length,1,x.id+' missing '+JSON.stringify(u.武器));let s=normal[0];assert.equal(s.ownerId,x.id);
 assert.deepEqual(u.技能.filter(z=>z.id!==s.id),off.技能);
 assert.equal(u.技能槽.passive.used,1);assert.equal(off.技能槽.passive.used,0);
 const {a,n,e}=make(u),no=make(off);
 const fx=s.效果[0].状态.效果[0],k=fx.属性,delta=n[k]-no.n[k];
 assert.equal(a.技能槽.passive.used,1);
 assert(delta>0,JSON.stringify([k,fx.数值,no.n[k],n[k],a.状态?.map(x=>x.名称)]));
 const row=[level,x.id,x.name,s.id,s.名称,k,no.n[k],n[k],u.技能槽.active.used,u.武器];
 rows.push(row);
 if(['char-mutsumi','char-sakiko'].includes(x.id)&&level===1&&process.argv.includes('--detail'))log(row,a.技能.map(s=>[s.名称,s.目标]),Object.keys(a),e.获取状态().当前行动);
}catch(e){errors.push([x.id,level,e.message,e.stack.split('\n')[1]?.slice(0,100)])}
}
log('PASS',rows.length,'ERRORS',errors.length,errors.slice(0,7));assert.equal(errors.length,0)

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

const act=(id,off=false)=>{
 const u=builder.build({档案ID:'char-'+id,出场称呼:id,等级:2,位置:{列:2,行:3},操控:'是',精神判定启用:false,...(off?{ordinaryPassiveIds:[]}:{})},'己方');
 u.常态数值.速度=100;u.当前资源.魔力=12;
 const {e,a}=make(u),sk=a.技能[1];log('cost',sk.行动消耗,sk.资源消耗,sk.冷却回合);
 e.行动(id,sk.名称,id==='sakiko'?a.位置:{列:3,行:3},id==='sakiko'?id:undefined);
 const b=e._单位(id);log(id,off,b.当前资源,b._护盾?.map(x=>Object.entries(x).filter(([k,v])=>typeof v==='number')),e._场.事件.map(x=>x.类型+' '+(x.技能名称||x.状态名称||'')).slice(-12),Object.keys(b._次数));
 return {e,b,sk};
};

for(const id of ['sakiko','mutsumi']){
 const {e,b,sk}=act(id),off=act(id,true),status=b.状态.find(x=>x.名称.startsWith('习技 · '));
 assert.equal(status._次数[0],1);const before=b.当前资源.魔力,n=b._护盾.length;
 if(id==='sakiko'){assert.equal(before-off.b.当前资源.魔力,3);assert.equal(before,15)}
 else{assert.equal(b._护盾[0].数值,6);assert.equal(off.b._护盾.length,0)}
 for(let i=0;i<10;i++)e._触发(b,'技能结束',{技能:sk,目标:[b],行动者:b});
 assert.equal(status._次数[0],1);assert.equal(b.当前资源.魔力,before);assert.equal(b._护盾.length,n);
 const saved=e.导出接续(),again=new Engine(saved,dict),a=again._单位(id);
 assert.equal(a.状态.filter(x=>x.名称===status.名称).length,1);
 again._触发(a,'技能结束',{技能:sk,目标:[a],行动者:a});
 assert.equal(a.当前资源.魔力,before);assert.equal(a._护盾.length,n);assert.equal(a.状态.find(x=>x.名称===status.名称)._次数[0],1);
 log('PASS once & reloaded',id);
}
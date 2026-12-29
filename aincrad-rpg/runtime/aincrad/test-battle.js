import {HostBridge} from '../bridge/bridge.js';
import UnitBuilder from '../engine/unit-builder.js';
import CombatEngine from '../engine/rules-and-grid.js';
import {mountBattle} from '../ui/battle-host.js';
import {loadDictionaries} from './session.js';

export const testRoster = [
  ['char-akane','黑川赤音',3,3],
  ['char-oshi-mem','MEM啾',2,3],
  ['char-oshi-ruby','星野露比',4,4],
  ['char-oshi-ai','星野爱',3,4],
  ['char-oshi-kana','有马加奈',4,3],
  ['char-oshi-aqua','星野阿库娅',4,5],
  ['char-oshi-miyako','齐藤美弥子',2,4],
  ['char-oshi-frill','不知火芙莉露',3,2],
  ['player','玩家',3,5],
  ['char-shizuka','平冢静',2,5],
  ['char-kikuri','广井菊理',4,2],
  ['char-hitori','后藤一里',1,4],
  ['char-nijika','伊地知虹夏',2,6]
];
const memSkills = ['full-cheer','prank','viral-spread','sustain','reverse-edit','pin-trend','tempo-control','all-trending']
  .map(id=>'char-oshi-mem-'+id);

export function testSkillIds(dict,id) {
  const skills = Object.values(dict).filter(skill=>skill.ownerId===id&&!skill.id.startsWith("basic-")).map(skill=>skill.id);
  if (id==='char-oshi-mem') return memSkills;
  if (id==='char-akane') return ['char-akane-analyze', ...skills];
  if (id==='char-oshi-kana') return ['kana-stage-switch', ...skills];
  return skills;
}

function makeVariables(registry, upgraded) {
  const v={player_inventory:{},character_artifact_unlocks:{},character_artifact_claims:{},
    legacy_artifact_receipts:{},relationship_records:{}};
  if (!upgraded) return v;
  for(const [id] of testRoster) {
    v.relationship_records[id]={status:'lover',mutualConsent:true,playerAdult:true,ageCompatible:true,trustConfirmed:true,
      consentEventId:'test-only',bandReunited:true,chapelMutualAid:true};
  }
  for (const item of Object.values(registry.artifacts)) {
    const {id,questId,characterId,effectId}=item, reward='character-artifact:reward:'+questId;
    v.player_inventory[id]={id,quantity:1,activated:true,type:item.type};
    v.character_artifact_claims[reward]=true;
    v.legacy_artifact_receipts[reward]=id;
    (v.character_artifact_unlocks[characterId]??={})[effectId]=true;
  }
  return v;
}

export function createTestBattle(dictionaries, registry, preset='base') {
  const upgraded=preset!=='base';
  const variables=makeVariables(registry, upgraded);
  const skills=dictionaries.skills.skills;
  const builder=new UnitBuilder({...dictionaries,character_artifact_unlocks:variables.character_artifact_unlocks});
  const allies=testRoster.map(([id,name,col,row])=>{
    const ids=testSkillIds(skills,id);
    const unit=builder.build({档案ID:id,出场称呼:name,等级:55,位置:{列:col,行:row},操控:'是',
      精神判定启用:false,...(ids.length?{learnedSkillIds:ids,equippedSkillIds:ids}:{}),
      characterArtifactUnlocks:variables.character_artifact_unlocks[id]},'己方');
    if(preset==='prepared' && ['char-oshi-ai','char-oshi-ruby'].includes(id)) {
      unit.当前资源.生命=Math.floor(unit.常态数值.最大生命*.48);
    }
    return unit;
  });
  const targets=[[5,4,'前排训练靶'],[5,3,'左侧训练靶'],[5,5,'右侧训练靶'],[7,7,'远端训练靶']]
    .map(([col,row,name])=>{
      const unit=builder.build({档案ID:'f01-m1-tusker-boar',出场称呼:name,等级:40,
        位置:{列:col,行:row},精神判定启用:false},'敌方');
      unit.常态数值.最大生命=unit.当前资源.生命=8000;
      return unit;
    });
  const engine=new CombatEngine({
    战斗名称:'星夜联合训练',combatId:'isolated-test-'+crypto.randomUUID(),
    随机种子:20261222,单位:[...allies,...targets]
  },dictionaries);
  engine._场.testOnly=true;
  engine.同步运营档案(variables);
  if (preset==='prepared') {
    // 起始快照只提供练习用资源，伤害、命中和技能消耗仍由引擎处理。
    engine._单位('星野露比').starlight100=15000;
    engine._单位('星野阿库娅').plans=4;
  }
  return {engine,variables};
}

const testStorage=new Map();
export function isolatedBridge(variables,preset) {
  const testBridge=new HostBridge({namespace:'isolated-six-character-test',adapter:{
    readVariables:async()=>structuredClone(variables),
    patchVariables:async()=>{throw Error('测试战棋不写入角色进度')}
  }});
  testBridge.storage={
    get:(key,fallback=null)=>structuredClone(testStorage.get(preset+'/'+key)??fallback),
    set:(key,value)=>{testStorage.set(preset+'/'+key,structuredClone(value));return true},
    remove:key=>testStorage.delete(preset+'/'+key)
  };
  return testBridge;
}

export async function mountTestBattle(root,{preset='base',resume=false}={}) {
  const [dictionaries,registry]=await Promise.all([
    loadDictionaries(['characters','enemies','bosses','skills','maps','progression','portraits','statuses','items']),
    fetch(new URL('../data-schemas/character-artifacts.json',import.meta.url)).then(r=>{
      if(!r.ok)throw Error('纪念物配置加载失败');
      return r.json();
    })
  ]);
  const {engine,variables}=createTestBattle(dictionaries,registry,preset);
  const bridge=isolatedBridge(variables,preset);
  const checkpoint=resume ? bridge.storage.get('battle.snapshot') : null;
  if(resume&&!checkpoint)throw Error('当前页面还没有这套测试阵容的快照');
  dictionaries.skills.protectionRule={cost:20,resource:'专注值',side:'己方'};
  const host=mountBattle({
    root,payload:checkpoint||engine.导出接续(),bridge,dictionaries,
    workbench:true,testMode:true,immediateStart:true,continuation:true,
    portraits:dictionaries.portraits.portraits,fallbacks:dictionaries.portraits.fallbacks
  });
  host.game.querySelector('.top .place span').textContent='八人测试战棋 · 不计进度';
  return host;
}

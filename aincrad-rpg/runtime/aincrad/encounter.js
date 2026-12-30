import * as Loadout from '../engine/loadout.js';
// Convert one displayed contact to one board. Never use the model's provisional stats,
// player inventory or reward suggestions as authority for a registered unit.
import { BATTLEFIELD_SIZE } from '../engine/battlefield-size.js';

const object = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
const list = x => Array.isArray(x) ? x : x == null ? [] : [x];
const string = (...xs) => xs.find(x => typeof x === 'string' && x.trim())?.trim() || '';
const keyOf = x => typeof x === 'string' ? x : string(x?.档案ID,x?.enemyId,x?.monsterId,x?.bossId,x?.unitId,x?.templateId,x?.characterId,x?.id,x?.敌人ID,x?.首领ID,x?.怪物ID);
const nameOf = x => typeof x === 'string' ? x : string(x?.物种称呼,x?.name,x?.名称,x?.名字,x?.敌人,x?.怪物,x?.显示名称,x?.出场称呼,x?.label);
const unit = x => typeof x === 'string' ? {name:x} : object(x);
const floorOf = x => {
  const v = String(x ?? '').trim();
  const match = v.match(/^(?:[Ff]|第)?0*(100|[1-9]\d?)(?:层|$|[\s·\-：:])/);
  return match && 'F'+match[1].padStart(2,'0');
};
const validId = val => typeof val === 'string' && /^[\w.:-]{1,80}$/.test(val.trim());
function token(value) {
  let a=2166136261, b=5381;
  for (const c of value) { a=Math.imul(a^c.codePointAt(0),16777619); b=Math.imul(b,33)^c.codePointAt(0); }
  return (a>>>0).toString(36)+'-'+(b>>>0).toString(36);
}
export function contactId(input,messageKey='') {
  const explicit=string(input.encounterId,input.遭遇ID,input.战斗ID,input.combatId,input.battleId,input.battle?.战斗ID,input.id);
  if(validId(explicit))return explicit;
  return 'enc-'+token(messageKey+'|'+JSON.stringify(input));
}
function zoneFor(floor, ref) {
  return floor?.subZones?.find(z=>ref && (z.id===ref||z.name===ref||z.aliases?.includes(ref)));
}
export function resolveFoe(raw,data,floorId) {
  const id=keyOf(raw),name=nameOf(raw),all=data.enemies||{},modern=all.biomeEnemies||{},legacy=all.enemies||{},bosses=data.bosses?.bosses||{};
  const byId=k=>{
    if (!k) return;
    const key=k.toLowerCase();
    if (Object.hasOwn(bosses,key)) return bosses[key];
    if (Object.hasOwn(modern,key)) return modern[key];
    if (Object.hasOwn(legacy,key)) return modern[all.legacyIdMap?.[key]] || legacy[key];
  };
  for(const key of [id,name]){const exact=byId(key);if(exact)return exact;}
  // A recognized ID wins over a display nickname. Never attach a different variant to
  // an unknown template by substring, ordinal, floor prefix or a guessed UUID.
  if(id && /^(?:t\d-|f\d{1,3}-|char-)/i.test(id))return null;
  for(const key of [name,id].filter(Boolean)){
    const k=key.toLowerCase();
    const matches=new Map();
    for(const collection of [modern,bosses,legacy])for(const row of Object.values(collection)){
      if (![row.name,row.名称,...(row.aliases||[])].some(x=>typeof x==='string'&&x.trim().toLowerCase()===k))continue;
      const r=byId(row.id);
      if (r)matches.set(r.id,r);
    }
    if(matches.size===1)return [...matches.values()][0];
    const local=[...matches.values()].filter(x=>x.floorId===floorId&&!x.biomeId);
    if(local.length===1)return local[0];
  }
  return null;
}

const choices=[
  {id:'battle',label:'开战',description:'在此展开战棋',tone:'danger'},
  {id:'negotiate',label:'交涉',description:'尝试沟通'},
  {id:'sneak',label:'潜行',description:'寻找绕行机会'},
  {id:'retreat',label:'撤退',description:'离开当前接触'},
  {id:'free',label:'自行行动',description:'自由输入你的决定'}
];
const aliases={engage:'battle',combat:'battle',fight:'battle',attack:'battle',startbattle:'battle','进入战斗':'battle','战斗':'battle','开战':'battle','交涉':'negotiate','潜行':'sneak','撤退':'retreat','自行行动':'free'};
function normalizeChoices(rows,issue) {
  const result=new Map();
  for(let raw of list(rows)){
    const c=unit(raw),label=string(c.label,c.name,c.名称,c.text),key=string(c.id,c.action,c.value,label).toLowerCase();
    const id=Object.hasOwn(aliases,key)?aliases[key]:Object.hasOwn(aliases,label)?aliases[label]:key;
    if(!id||result.has(id))continue;
    const standard=choices.find(x=>x.id===id);
    result.set(id,{...standard,...c,id,label:id==='battle'?'开战':label||standard?.label||id,
      description:id==='battle'?choices[0].description:c.description||standard?.description});
  }
  for(const c of choices)if(!result.has(c.id))result.set(c.id,{...c});
  const action=result.get('battle');
  if(issue){action.disabled=true;action.description=issue;}
  return [action,...[...result.values()].filter(x=>x!==action)];
}
export function describeEncounter(input,data,variables={},messageKey='') {
  const id=contactId(input,messageKey);
  const presetId=string(input.presetId,input.preset,input.遭遇预设ID,input.id,input.encounterId);
  const preset=data.encounters?.encounters?.[presetId]||{};
  const nested=object(input.battle||input.battlePayload||input.战斗建立||input.战斗);
  const raw={...preset,...input,...nested};
  const eco=object(raw.生态||raw.ecology);
  const location=string(raw.location,raw.地点,raw.位置,raw.场景,raw.subZone,eco.subZone);
  const foes=list(nested.敌方??nested.enemies??input.敌方??input.敌人??input.enemies??input.foes??input.monsters??raw.enemies??raw.enemy??raw.怪物??raw.单位?.filter?.(x=>x.阵营==='敌方'));
  const floorId=[eco.floorId,eco.楼层,raw.floorId,raw.floor,raw.楼层,raw.地图?.floorId,location,variables.scene_location,keyOf(foes[0])].map(floorOf).find(Boolean)||'F01';
  const floor=data.maps?.floors?.[floorId];
  const zone=[eco.subZone,raw.subZone,raw.zoneId,raw.子区,location].map(x=>zoneFor(floor,x)).find(Boolean);
  const rawBiome=string(raw.场景配置?.biomeId,raw.scene?.biomeId,raw.biomeId,eco.biomeId,raw.sceneId,raw.地形ID,raw.场景ID,raw.场景,raw.scene);
  const zoneBiome=data.enemies?.biomeEnemies?.[zone?.residents?.[0]?.id]?.biomeId;
  const biomeId=data.maps?.sceneBiomes?.includes(rawBiome)?rawBiome:zoneBiome||floor?.biomeId;
  const enemies=[],roster=[];
  let issue='';
  for(const foe of foes){
    const row=resolveFoe(foe,data,floorId), count=Number(foe?.数量??foe?.count??foe?.quantity??1);
    if(!Number.isInteger(count)||count<1||count>32||count+roster.length>32){issue='敌方数量超出地图容量';break;}
    if(!row||row.combatEnabled===false){
      issue='缺少匹配的怪物档案，请先核对名称或编号';
      enemies.push({name:nameOf(foe)||keyOf(foe)||'未知目标',identity:'档案待核对',unresolved:true});continue;
    }
    const name=row.name||row.名称, boss=row.档案类型==='boss', level=row.biomeId?Number(floorId.slice(1)):row.等级;
    enemies.push({id:row.id,name:name+(count>1?' × '+count:''),identity:[boss?'守层首领':(row.等阶||'普通')+'怪物',level?'Lv.'+level:'',row.AI].filter(Boolean).join(' · '),portraitId:row.立绘ID||row.portraitId||row.id,summary:string(foe?.summary,foe?.description)});
    for(let i=0;i<count;i++)roster.push({档案ID:row.id,出场称呼:name,显示名称:name,阵营:'敌方',操控:'否',floorId,
      ...(i===0&&foe?.位置?{位置:foe.位置}:{}),...(foe?.面向?{面向:foe.面向}:{}),...(foe?.初始状态?{初始状态:foe.初始状态}:{})});
  }
  if(!foes.length&&!zone)issue='本次遭遇缺少敌方档案或有效生境';
  if(!raw.怪物盛宴配置&&!raw.怪物盛宴&&roster.length>4)issue='普通遭遇最多四名敌人';
  const title=string(raw.title,raw.战斗名称,raw.遭遇名称,raw.encounterName,raw.name,raw.名称)||
    [zone?.name||location,enemies[0]?.name].filter(Boolean).join(' · ')||'野外遭遇';
  const danger=string(raw.danger?.label,raw.dangerLabel,raw.danger,raw.危险度,zone?.danger);
  const panel={...raw,type:'encounter',id,encounterId:id,title,location:location||zone?.name||floor?.name,
    danger:{...object(raw.danger),label:/^[低中高]$/.test(danger)?danger+'危':danger||'危险度未评估'},
    subtitle:floorId+'  ·  '+(floor?.name||'野外遭遇'),description:string(raw.description,raw.描述,raw.说明,raw.summary),
    choices:normalizeChoices(raw.choices||raw.options||raw.选项,issue),enemies};
  return {id,title,floorId,biomeId,zone,panel,raw,roster,issue};
}

function positions(allies,foes,data,map) {
  const used=new Set();
  const cells=(u,pos)=>{
    const r=data.bosses?.bosses?.[u.档案ID] || data.enemies?.biomeEnemies?.[u.档案ID] || data.enemies?.enemies?.[u.档案ID];
    const width=r?.footprint?.width||1,height=r?.footprint?.height||1,result=[];
    for(let a=0;a<width;a++)for(let b=0;b<height;b++) {
      const x=pos?.列+a,y=pos?.行+b;
      if(!Number.isInteger(x)||!Number.isInteger(y)||x<1||x>map.列||y<1||y>map.行||used.has(x+','+y))return null;
      result.push(x+','+y);
    }
    return result;
  };
  for(const u of [...allies,...foes]){
    if(!u.位置)continue;
    const open=cells(u,u.位置);
    if(!open)throw Error('请核对出战站位，格子冲突或超出边界。');
    open.forEach(k=>used.add(k));
  }
  for(const [side,rows] of [allies,foes].entries())for(const u of rows){
    if(u.位置)continue;
    const order=side?[6,7,8,5,4,3,2,1]:[3,2,1,4,5,6,7,8];
    outer:for(const 列 of order)for(const 行 of (side?[3,5,2,6,4,7,1,8]:[4,5,3,6,2,7,1,8])){
      const open=cells(u,{列,行});
      if(open){u.位置={列,行};open.forEach(k=>used.add(k));break outer}
    }
    if(!u.位置)throw Error('没有足够的合法出场格。');
  }
}
export function battleFromContact(contact,variables,data) {
  if(contact.issue)throw Error(contact.issue);
  if(!variables.player_created)throw Error('请先完成建档。');
  if(variables.player_permanent_death)throw Error('此档案已永久死亡，无法再次出战。');
  const {id,title,floorId,biomeId,zone,raw,roster,panel}=contact;
  const rows=list(raw.己方??raw.同伴??raw.友方??raw.party??raw.allies??raw.单位?.filter?.(x=>x.阵营==='己方'));
  const matches=(x,k)=>keyOf(x)===k||nameOf(x)===k;
  const player=rows.find(x=>['player','char-self','char-player','玩家',variables.player_name].some(k=>matches(x,k)));
  const allies=[{档案ID:'player',出场称呼:'玩家',操控:'是',位置:player?.位置,面向:player?.面向}];
  const confirmed=Object.entries(variables.relationship_records||{}).filter(([id,r])=>r?.in_party===true&&!Loadout.deadCompanion(variables,id));
  for(const [key,r] of confirmed){
    if(['char-self','char-player','player'].includes(key))continue;
    const character=data.characters?.characters?.[key];
    if(!character||character.combatEnabled!==true)throw Error('队员档案暂不可用：'+(r.name||key));
    const ref=rows.find(row=>matches(row,key)||matches(row,character.name));
    if(allies.length>=5)throw Error('同队人数超过五人，请先核对编队。');
    allies.push({档案ID:key,出场称呼:character.name,显示名称:character.name,操控:ref?.操控==='是'?'是':'否',
      位置:ref?.位置,面向:ref?.面向,指令:ref?.指令||r.command||'均衡'});
  }
  const map={...object(raw.地图||raw.map),...BATTLEFIELD_SIZE,floorId};
  const foes=structuredClone(roster);
  positions(allies,foes,data,map);
  const result={战斗ID:id,战斗名称:title,encounterId:id,combatId:id,floorId,地点:panel.location,地图:map,
    场景配置:{biomeId},叙事模式:'自动战斗',己方:allies,敌方:foes};
  if(zone)result.生态={floorId,subZone:zone.id};
  for (const key of ['怪物盛宴配置','怪物盛宴','撤离点','exits','blockedCells','mode','initialStatuses','preBattleMitigation']) {
    if(raw[key]!=null)result[key]=structuredClone(raw[key]);
  }
  return result;
}

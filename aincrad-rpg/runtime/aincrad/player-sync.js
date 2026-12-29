import UnitBuilder from '../engine/unit-builder.js';

const clone = x => structuredClone(x);
const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
const number = (x, fallback=0) => Number.isFinite(Number(x)) ? Number(x) : fallback;
const idOf = x => typeof x === 'string' ? x : x?.id || x?.item_id || x?.skillId || x?.技能ID;
const basic = sk => !!sk && (sk.type === 'basic' || sk.名称 === '普通武器攻击' || sk.标签?.includes('basic'));
export function isPlayerSpec(spec, variables) {
  const raw = typeof spec === 'string' ? {出场称呼:spec} : obj(spec);
  const id = raw.档案ID || raw.id || raw.characterId;
  if (id) return ['player','char-player','char-self','玩家',variables?.player_name].includes(String(id)) || /^player[-_:]\d+$/i.test(String(id));
  return ['玩家','player','char-player','char-self',variables?.player_name].filter(Boolean).includes(raw.出场称呼 || raw.name || raw.名称 || raw.显示名称);
}
// Join instance records by their stable ID only. A read never grants equipment,
// creates stock, or converts a different item with a similar display name.
export function carriedItems(variables,dictionaries={}) {
  const source=variables?.player_inventory||{}, dict=dictionaries.items?.items||dictionaries.items||{};
  return Object.entries(source).flatMap(([key,raw])=>{
    const id=idOf(raw)||(Array.isArray(source)?'':key);
    const quantity=Number(typeof raw==='number'?raw:raw?.quantity??raw?.count??raw?.数量);
    if (!id||!Number.isInteger(quantity)||quantity<=0) return [];
    return [{...obj(dict[id]),...obj(raw),id,quantity}];
  });
}
export function equippedItems(variables,dictionaries={}) {
  const items=dictionaries.items?.items||dictionaries.items||{};
  const held=new Map(carriedItems(variables,dictionaries).map(x=>[x.id,x]));
  const equipment={};
  for (const [slot,raw] of Object.entries(obj(variables?.player_equipment))) {
    if (!raw||raw==='未装备'||raw==='none'||raw==='unarmed')continue;
    const id=idOf(raw);
    if(!id)continue;
    const row={...obj(items[id]),...obj(held.get(id)),...obj(raw),id};
    const bonuses=obj(raw?.bonuses||raw?.属性加成||raw?.bonus||row.bonuses||row.属性加成||row.bonus);
    if(Object.keys(bonuses).length)row.bonuses=bonuses;
    if (row.name||row.名称||row.bonuses||row.属性加成)equipment[slot]=clone(row);
  }
  return equipment;
}
export function playerCombatFacts(variables, dictionaries) {
  if (!variables?.player_created) throw Error('请先完成玩家建档，再建立正式战斗。');
  const skills = dictionaries.skills?.skills || dictionaries.skills || {};
  const equipment = equippedItems(variables,dictionaries);
  const rows = Array.isArray(variables.player_skills) ? variables.player_skills : Object.entries(obj(variables.player_skills)).map(([id,r])=>typeof r==='object'?{id,...r}:id);
  const learned = [], selected = [], custom = [], visible = [];
  for (const raw of rows) {
    const def = raw?.skill || raw?.技能 || raw;
    const id = idOf(def) || idOf(raw);
    if (!id) continue;
    const sk = skills[id] || (typeof def==='object' && def?.用途 && Array.isArray(def?.效果) ? def : null);
    if (!sk || basic(sk)) continue;
    if (!learned.includes(id)) learned.push(id);
    const equipped = typeof raw === 'string' || raw.equipped === true || raw.已装备 === true || (raw.equipped !== false && raw.已装备 !== false && raw.status==='equipped');
    if (equipped && !selected.includes(id) && skills[id]) selected.push(id);
    if (equipped && !skills[id] && !custom.some(x=>x.id===id)) custom.push({...clone(sk),id,equipped:true});
    if (!visible.some(x=>x.id===id)) visible.push({...clone(sk),id,equipped});
  }
  const level = Math.max(1, Math.floor(number(variables.player_level,1)));
  const facts = {档案ID:'player',档案类型:'player',出场称呼:'玩家',显示名称:String(variables.player_name||'玩家'),等级:level,
    六维:clone(obj(variables.player_attributes)),装备:equipment,武器熟练度:clone(obj(variables.player_proficiency)),
    equippedSkillIds:selected,learnedSkillIds:learned,技能:custom,立绘ID:'player',操控:'是',
    精神创伤:clone(variables.player_mental_trauma||[]),永久死亡:variables.player_permanent_death===true};
  const builder = new UnitBuilder(dictionaries);
  const trace = {};
  const stats = builder.deriveStats(facts,trace);
  const r = obj(variables.player_resources);
  facts.当前资源 = {生命:Math.max(0, Math.min(stats.最大生命,number(r.hp,stats.最大生命))),
    魔力:Math.max(0, Math.min(stats.最大魔力,number(r.mp,stats.最大魔力))),
    专注值:Math.max(0, Math.min(stats.最大专注值,number(r.will,stats.最大专注值)))};
  const unit = builder.build(facts,'己方');
  const weaponBasic = unit.技能.find(basic);
  if (weaponBasic) visible.unshift({...clone(weaponBasic),equipped:true,weaponBasic:true});
  return {facts,stats,trace,unit,skills:visible,equipment};
}
export function hydratePlayerSpec(spec,variables,dictionaries) {
  if (!isPlayerSpec(spec,variables)) return spec;
  const raw = typeof spec==='string'?{}:obj(spec);
  const {facts} = playerCombatFacts(variables,dictionaries);
  // The model may choose confirmed positioning and instructions only. Character state is host-owned.
  return {...facts,...(raw.位置?{位置:clone(raw.位置)}:{}),...(raw.指令?{指令:raw.指令}:{}),
    ...(raw.面向?{面向:raw.面向}:{}),阵营:'己方'};
}
export function hydratePlayerRoster(input,variables,dictionaries) {
  const out=clone(input);
  if (!Object.hasOwn(variables||{},'player_created')) return out; // legacy standalone input
  for (const key of ['己方','同伴','友方','单位']) {
    if (!Array.isArray(out[key])) continue;
    out[key]=out[key].map(spec=>spec?.阵营==='敌方'?spec:hydratePlayerSpec(spec,variables,dictionaries));
  }
  return out;
}
export async function getPlayerPortrait(variables) {
 const fallback=new URL('../../assets/portraits/player-blue-adventurer.png',import.meta.url).href;
 const key=String(variables?.player_portrait||'default');
 if (/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(key)&&key.length<8000000) return key;
 if (!/^ain2-[0-9a-f]{32}$/.test(key)||typeof indexedDB==='undefined') return fallback;
 try {
   const result=await new Promise((resolve,reject)=>{const req=indexedDB.open('AINCRAD-first-bell-v2',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('profiles');
    req.onerror=()=>reject(req.error); req.onsuccess=()=>{const db=req.result;const get=db.transaction('profiles','readonly').objectStore('profiles').get(key);
     get.onsuccess=()=>{db.close();resolve(get.result)};get.onerror=()=>{db.close();reject(get.error)};};});
   if (typeof result==='string'&&result.length<8000000&&/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(result))return result;
 }catch{}
 return fallback;
}

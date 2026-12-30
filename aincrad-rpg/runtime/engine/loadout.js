// Shared by the roster builder, the battle validator and the equipment panel.
export const wearSlots = Object.freeze(['weapon','sub','head','armor','accessory-1','accessory-2']);
export const slotLabel = Object.freeze({weapon:'主手武器',sub:'副手',head:'头部',armor:'防具衣装','accessory-1':'饰品 Ⅰ','accessory-2':'饰品 Ⅱ'});
export const asSlot = k => ({accessory:'accessory-1',artifact:'accessory-2',shield:'sub',offhand:'sub','武器':'weapon','防具':'armor','副手':'sub','头部':'head','饰品':'accessory-1'})[k]||k;
export const isBasic = k => /^basic-/.test(typeof k==='string'?k:k?.id||'')||k?.type==='basic'||k?.名称==='普通武器攻击'||k?.标签?.includes('basic');
export const ordinaryPassive = k => k?.用途==='被动' && k?.slotType==='passive' && k?.ordinary===true;
export const levelOf = n => Math.max(1,Math.floor(Number(n)||1));
export function capacity(level) {
  const n=levelOf(level)-1;
  return {active:Math.min(9,3+Math.floor(n/8)),passive:Math.min(4,1+Math.floor(n/20))};
}
export const meter = (used,cap) => ({used,capacity:cap,remaining:Math.max(0,cap-used)});
export const deadCompanion = (v,id) => {
  const r=v?.relationship_records?.[id]||{},flag=v?.world_flags?.['dead_'+id];
  return !!(r.permanent_death||r.permanentDeath||r.永久死亡||r.status==='permanent-death'||r.dead||r.isDead||flag===true||flag?.value===true);
};
const clone=x=>structuredClone(x);
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
export const catalogKey=item=>typeof item==='string'?item:item?.catalogId||item?.templateId||item?.item_id||item?.id;
export const quantity=x=>Number(typeof x==='number'?x:x?.quantity??x?.count??x?.数量);
export const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,159}$/.test(id)&&!['__proto__','constructor','prototype'].includes(id);
export const check=(value,msg)=>{if(!value)throw Error(msg)};
export function applyCompanionPassive(facts,dict,archive,weapon,skills,learned,side) {
  if(side!=='己方'||!archive?.combatEnabled||!archive.combatProfile||facts.永久死亡||facts.permanentDeath)return [];
  const id=archive.id,normal=dict['discipline-'+id.slice(5)];
  if(!normal||normal.ownerId!==id||!ordinaryPassive(normal))return [];
  // This channel comes from the roster. A legacy active-skill book cannot
  // duplicate a passive, force it past an empty list, or bypass its weapon.
  for(let i=skills.length-1;i>=0;--i)if(ordinaryPassive(skills[i])||skills[i].id===normal.id)skills.splice(i,1);
  const unlocked=levelOf(facts.等级??facts.level)>=(normal.minLevel||1);
  if(!unlocked)return [];
  if(!learned.includes(normal.id))learned.push(normal.id);
  const load=facts.ordinaryPassiveIds;
  if(load!=null&&(!Array.isArray(load)||new Set(load).size!==load.length||load.some(x=>x!==normal.id)))throw Error('角色的普通被动登记不合法');
  if(load?.length===0)return [];
  const current=typeof weapon==='string'?weapon:weapon?.name||weapon?.名称;
  if(current!==normal.requiresProfileWeapon)return [];
  if(!skills.some(x=>x.id===normal.id))skills.push(clone(normal));
  return [normal.id];
}
export function gearData(key,raw,dict={}) {
  const map=dict.items?.items||dict.items||{},src=obj(raw),id=catalogKey(raw)||key;
  const ref=Object.hasOwn(map,id)?map[id]:{};
  const row={...ref,...src,id:key,catalogId:id,instanceId:src.instanceId||key};
  const bonuses=src.bonuses??src.属性加成??src.bonus??row.bonuses??row.属性加成??row.bonus;
  if(bonuses&&typeof bonuses==='object')row.bonuses={...bonuses};
  return row;
}
export function gearTargets(x) {
  const t=x?.type||x?.类型||x?.slot||x?.槽位,k=asSlot(x?.slot||x?.槽位||t);
  if(['weapon','武器'].includes(t))return x.twoHanded||x.weaponType!=='剑'?['weapon']:['weapon','sub'];
  if(['armor','防具'].includes(t))return ['armor'];
  if(['sub','offhand','shield','副手','盾牌'].includes(t))return ['sub'];
  if(['head','头部'].includes(t))return ['head'];
  if(['character-artifact','material','quest','consumable','skillbook'].includes(t))return [];
  if(t==='accessory'||['饰品','accessory','accessory-1','accessory-2','artifact'].includes(k))return ['accessory-1','accessory-2'];
  return wearSlots.includes(k)?[k]:[];
}
export function owningView(v,dict={}) {
  const storage=v?.player_inventory||{},items=[],equipment={},equipped=new Set(),aliases={},conflicts=[];
  const held=new Map();
  for(const [key,raw] of Object.entries(storage)){
    const id=Array.isArray(storage)?raw?.instanceId||catalogKey(raw):key,q=quantity(raw);
    if(!id||!Number.isSafeInteger(q)||q<1)continue;
    const x=gearData(id,raw,dict);x.quantity=q;
    if(x.slot||gearTargets(x).length){x.slot=asSlot(x.slot||x.type);x.instanceId=raw?.instanceId||id}
    else {delete x.instanceId;if(x.catalogId===id)delete x.catalogId}
    items.push(x);held.set(id,x);
  }
  for(const [slot,raw] of Object.entries(v?.player_equipment||{})){
    if(!raw||['none','unarmed','未装备'].includes(raw))continue;
    const k=asSlot(slot),id=raw?.instanceId||raw?.id||catalogKey(raw);if(!id)continue;
    if(!wearSlots.includes(k)||equipped.has(id)||Object.hasOwn(equipment,k)){conflicts.push(slot);continue}
    const source={...obj(held.get(id)),...obj(raw)};
    const x=gearData(id,source,dict);
    if(!x.name&&!x.名称&&!x.bonuses)continue;
    x.quantity=1;x.instanceId=id;x.slot=k;
    equipment[k]=x;equipped.add(id);aliases[k]=slot;
  }
  return {equipment,items,equipped,aliases,conflicts};
}
export function wearProblem(x,dest,vars,current) {
  if(!x||!wearSlots.includes(dest)||!gearTargets(x).includes(dest))return '装备部位不符';
  if(x.type==='character-artifact'||x.owner&&!['玩家','player','char-self',vars.player_name].includes(x.owner)||x.ownerId&&x.ownerId!=='player'||x.boundTo&&!['player',vars.player_name].includes(x.boundTo))return '专属或绑定装备不可转用';
  const req=x.requirements??x.requirement??x.使用条件??x.conditions??x.equipRequirements;
  const lv=Number(x.minLevel??x.requiredLevel??x.levelRequirement??req?.level??req?.等级??1);
  if(!Number.isSafeInteger(lv)||lv<1||levelOf(vars.player_level)<lv)return '需要 Lv.'+lv;
  if(req&&typeof req==='object'&&Object.keys(req).some(k=>!['level','等级','attributes','六维'].includes(k)))return '附加条件尚未核实';
  if(typeof req==='string'&&req.trim()&&!['无','不限','无要求'].includes(req.trim())){
    const m=req.trim().match(/^(?:等级|Lv\.?)\s*(?:≥|>=)?\s*(\d+)(?:级)?$/i);
    if(!m)return '附加条件尚未核实';if(levelOf(vars.player_level)<Number(m[1]))return '需要 Lv.'+m[1]
  }
  for(const [k,n] of Object.entries(req?.attributes||req?.六维||{}))if(!(Number(vars.player_attributes?.[k])>=Number(n)))return k+' 需达到 '+n;
  if(x.durability!=null&&Number(x.durability)<=0)return '耐久已耗尽';
  const main=dest==='weapon'?x:current.weapon;
  if((dest==='weapon'&&current.sub||dest==='sub')&&(main?.twoHanded||main?.hands===2||main?.weaponType==='弓'||main?.武器类型==='弓'))return '双手武器需要空副手';
  if(dest==='sub'&&['weapon','武器'].includes(x.type||x.类型)){
    const proof=vars.world_flags?.dual_wield_unlocked;
    if(proof!==true&&proof?.value!==true)return '普通双持尚未解锁';
    if(!main||main.twoHanded||x.twoHanded||main.weaponType!=='剑'||x.weaponType!=='剑')return '双持需要两把单手剑';
  }
  if(dest==='weapon'&&current.sub?.type==='weapon'&&x.weaponType!=='剑')return '请先卸下副手武器';
  return '';
}
export function activeGear(vars,dict={}) {
  const {equipment}=owningView(vars,dict),result={};
  for(const slot of wearSlots)if(equipment[slot]){
    const item=equipment[slot],issue=wearProblem(item,slot,vars,result);
    if(!issue)result[slot]=item;
  }
  return result;
}
export function equipmentTraits(gear,items={}) {
  const out=[],sources=new Set();
  const add=(id,title,bonus,shield=0,origin='')=>{
    if(sources.has(id))return;sources.add(id);
    const fx=Object.entries(bonus||{}).map(([属性,数值])=>({类型:'属性修正',属性,计算方式:'加值',数值}));
    const state={名称:'器装 · '+title,持续回合:null,计时节点:'无',开始时机:'立即',重复施加:'保持原状',结束条件:[{事件:'战斗结束'}],效果:fx,负面:false,触发规则:[]};
    if(shield)state.触发规则.push({时机:'状态生效',条件:null,作用对象:'自己',次数限制:{统计周期:'整场战斗',最多次数:1,重置时机:'战斗开始'},执行效果:[{类型:'获得护盾',承伤类型:'全部',数值来源:'固定数值',数值:shield,结束条件:[{事件:'战斗结束'}]}]});
    out.push({id:'gear-effect-'+id,名称:'器装 · '+title,name:title,用途:'被动',type:'passive',equipmentEffect:true,slotCost:0,slotType:'equipment',行动消耗:0,资源消耗:{魔力:0,专注值:0},射程:0,冷却回合:0,目标:'自己',范围:{形状:'自身'},效果:[{类型:'施加状态',状态:state}],使用条件:[],次数限制:null,标签:['装备效果'],作用自身:'是',误伤友方:'否',动作描述:origin+' · 入战'+(shield?'获得全类型护盾 '+shield+'，至耗尽或战斗结束':fx.map(v=>v.属性+' +'+v.数值).join('、')+'，至战斗结束')});
  };
  const present=new Set();
  for(const x of Object.values(gear)){
    const ref=items[catalogKey(x)];if(!ref||ref.craft!=='first-town')continue;
    present.add(ref.id);
    if(ref.openingShield||ref.battleBonus)add(ref.id,ref.name,ref.battleBonus,ref.openingShield,ref.name);
  }
  if(present.has('dawn-edge')&&present.has('dawn-circlet'))add('first-dawn','晨辉齐鸣',{命中:2},0,'晨辉两件套');
  return out;
}
export function skillList(raw){
  if(Array.isArray(raw))return raw;
  return Object.entries(obj(raw)).map(([id,x])=>x&&typeof x==='object'?{id,...x}:id);
}
export function skillId(raw){
  const sk=raw?.skill||raw?.技能||raw;
  return typeof sk==='string'?sk:sk?.id||sk?.skillId||sk?.技能ID||raw?.id;
}
export function weaponIssue(skill,gear) {
  const needed=skill?.requiresWeapon||skill?.所需武器||skill?.requiredWeaponType;
  if(!needed)return '';
  const actual=gear.weapon?.weaponType||gear.weapon?.武器类型;
  const list=Array.isArray(needed)?needed:[needed];
  return list.includes(actual)?'':'需主手'+list.join('或');
}
export function playerLibrary(v,d,gear=activeGear(v,d)) {
  const dict=d?.skills?.skills||d?.skills||{},caps=capacity(v.player_level);
  const learned=[],equipped=[],custom=[],visible=[],taken=new Set(),occupied={active:0,passive:0};
  for(const src of skillList(v.player_skills)){
    const id=skillId(src),record=src?.skill||src?.技能||src;
    const ref=Object.hasOwn(dict,id)?dict[id]:record;
    const def=ref?.id&&dict[id]?enhanced(v,src,ref):ref;
    if(!id||!def?.用途||!Array.isArray(def.效果)||isBasic(def)||taken.has(id))continue;
    if(def.ownerId&&def.ownerId!=='player'||def.equipmentEffect||def.标签?.includes('怪物专属')||/^(?:f\d+-(?:boss|m\d+)-|t\d+-|char-|discipline-|gear-effect-|ult-)/.test(id))continue;
    if(def.用途==='被动'&&!def.效果.length)continue;
    taken.add(id);learned.push(id);
    const kind=def.用途==='被动'?'passive':'active';
    const wants=typeof src==='string'||src?.equipped===true||src?.已装备===true||src?.equipped!==false&&src?.已装备!==false&&src?.status==='equipped';
    const inherent=!!dict[id]&&def.slotCost===0&&(def.ownerId==='player'||def.标签?.includes('固有'));
    const skill={...clone(def),id,slotType:inherent?'innate':kind,ordinary:!inherent,slotCost:inherent?0:1};
    let reason=def.minLevel>levelOf(v.player_level)?'需要 Lv.'+def.minLevel:weaponIssue(def,gear);
    if(!inherent&&wants&&!reason&&occupied[kind]>=caps[kind])reason=kind==='active'?'普通主动槽已满':'普通被动槽已满';
    const on=wants&&!reason;
    if(on){
      if(!inherent)occupied[kind]++;
      if(dict[id]&&!def.evolution&&(kind!=='passive'||ordinaryPassive(def)||inherent))equipped.push(id);else custom.push({...skill,equipped:true});
    }
    visible.push({...skill,equipped:on,selected:wants,unavailable:reason,source_event_id:src?.source_event_id||def.source_event_id,取得方式:src?.取得方式||def.取得方式});
  }
  return {learned,equipped,custom,visible,occupied,caps};
}

// Practice is created from finalized engine reports only. Equipping something,
// rerendering the panel, or training in the sandbox never awards points.
export const pointCount=x=>Math.max(0,Number(x?.points??x?.熟练度??x)||0);
export const practiceKey=id=>'skill:'+id;
export function practiceReceipt(report,state){
  const player=state?.单位?.find(x=>x.阵营==='己方'&&x.档案ID==='player');
  if(!state?.结束||!player||player.永久死亡||!report?.战斗ID||!report.event_id)return null;
  const counts={},names={};
  const add=(id,label,n)=>{counts[id]=Math.min(5,(counts[id]||0)+n);names[id]=label};
  for(const row of report.技能摘要||[]){
    if(row.行动者!==player.出场称呼||!Number.isSafeInteger(row.次数)||row.次数<1)continue;
    const sk=player.技能.find(x=>x.名称===row.技能名称);
    if(!sk||sk.用途==='被动'||!validId(sk.id)||(!isBasic(sk)&&!player.learnedSkillIds?.includes(sk.id)))continue;
    const magical=sk.标签?.includes('法术')||sk.效果.some(x=>x.伤害类型==='魔法');
    const weapon=player.武器?.weaponType||player.武器?.武器类型;
    if(magical)add('magic','法术',row.次数);
    else if(weapon&&weapon!=='徒手'&&(isBasic(sk)||sk.requiresWeapon))add(weapon,weapon,row.次数);
    if(!isBasic(sk))add(practiceKey(sk.id),sk.名称,row.次数);
  }
  return Object.keys(counts).length?{counts,names}:null;
}
export function nextPoints(points,base){
  const p=pointCount(points);
  return Number((p+base/(1+p/200)).toFixed(6));
}
export function branches(skill){
  if(!skill||!['starter-slash','starter-quick-shot','starter-arcane-bolt','study-shot','study-slash','study-spark','study-cover'].includes(skill.id))return [];
  const shield=skill.id==='study-cover',fx=skill.效果[0],mana=skill.资源消耗.魔力>0,stat=mana?'魔力':'专注值';
  const tune=(id,name,amount,extra,desc)=>{
    const sk=clone(skill),detail=sk.效果[0];
    if(shield)detail.数值=fx.数值+amount;else detail.威力=Number((fx.威力+amount).toFixed(2));
    sk.资源消耗[stat]=(sk.资源消耗[stat]||0)+extra;
    sk.动作描述='进阶 · '+name+'，'+(shield?'自身护盾 '+detail.数值:'单段'+detail.伤害类型+'倍率 '+Math.round(detail.威力*100)+'%')+'。'+desc;
    sk.evolution=id;sk.evolutionLabel=name;
    return {id,name,desc,skill:sk};
  };
  const list=[tune('force',shield?'固壁':'强袭',shield?5:.14,2,(shield?'护盾 +5':'倍率 +14 个百分点')+'，'+stat+'消耗 +2')];
  if(skill.冷却回合>=1){
    const alt=tune('tempo','快调',0,1,'冷却 −1 回合，'+stat+'消耗 +1');
    alt.skill.冷却回合--;list.push(alt);
  }else list.push(tune('steady','精研',.06,0,'倍率 +6 个百分点，消耗不变'));
  return list;
}
export function enhanced(v,record,base){
  const pick=record?.evolution,proof=v.world_flags?.['evolution-'+base.id];
  if(!pick||proof?.value!==pick||proof?.source!=='practice'||!proof.event_id||pointCount(v.player_proficiency?.[practiceKey(base.id)])<10||levelOf(v.player_level)<3)return base;
  return branches(base).find(x=>x.id===pick)?.skill||base;
}

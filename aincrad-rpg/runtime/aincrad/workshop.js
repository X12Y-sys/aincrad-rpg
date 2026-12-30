import {systemStock,shopKey} from './market.js';
import * as L from '../engine/loadout.js';
import { playerCombatFacts } from './player-sync.js';
import { normalizeCombatSkill } from '../engine/rules-and-grid.js';
import {compileGeneratedMechanics,hasShorthand,verifyGeneratedStudy,describeMechanicEffect} from '../engine/skill-mechanisms.js';
export {describeMechanicEffect,compileGeneratedMechanics};
const {check,validId,levelOf}=L;
const own=(o,k)=>Object.hasOwn(o||{},k);
const clone=x=>structuredClone(x);
const row=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const whole=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const good=(s,n=100)=>typeof s==='string'&&!!s.trim()&&s.trim()===s&&s.length<=n&&!/[<>\r\n\u0000-\u001f]/.test(s);
const fields=(x,allowed)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>allowed.includes(k));
const flag=(value,event_id,source,scope='player')=>({value,event_id,scope,source,updated_at:new Date().toISOString()});
const choiceKey='loadout-version';
export const revision=v=>Number(v.world_flags?.[choiceKey]?.value||0);
export const shopId='f01-start-town-system-shop';
export const ore='coarse-iron-ore';
export const labels={weaponAttack:'物攻',magicAttack:'魔攻',armorPhysical:'防御',armorMagic:'抗性',accuracy:'命中',evasion:'闪避',hp:'生命上限',mp:'魔力上限',will:'专注上限',speed:'速度'};
export const affixes={凝光:{mp:3},回锋:{accuracy:1},沉着:{armorMagic:1}};
const label=(x)=>x.name||x.名称||x.id;
const reserved=['普通武器攻击','防御架势','处决','撤退','移动','结束行动'];
const safeTag=s=>good(s,16)&&!/(?:basic|专属|固有|必杀|装备|领域|神器|怪物|首领|模仿|演绎|唯一|特殊被动)/i.test(s);
function verifyNumeric(s){
  const bad='普通被动只支持入战一次的自身数值状态。';
  check(s.目标==='自己'&&s.射程===0&&s.行动消耗===0&&s.冷却回合===0&&s.资源消耗.魔力===0&&s.资源消耗.专注值===0&&s.范围?.形状==='自身'&&s.作用自身!=='否'&&s.效果.length===1,bad);
  const entry=s.效果[0],t=entry.状态;
  check(entry.类型==='施加状态'&&fields(entry,['类型','状态'])&&fields(t,['名称','开始时机','计时节点','持续回合','重复施加','结束条件','负面','效果','触发规则']),bad);
  check(!t.负面&&t.持续回合===null&&t.开始时机==='立即'&&t.计时节点==='无'&&t.重复施加==='保持原状'&&Array.isArray(t.结束条件)&&t.结束条件.length===1&&t.结束条件[0]?.事件==='战斗结束'&&Object.keys(t.结束条件[0]).length===1&&(!t.触发规则||Array.isArray(t.触发规则)&&!t.触发规则.length),bad);
  check(Array.isArray(t.效果)&&whole(t.效果.length,1,2),bad);
  let weight=0,seen=new Set();
  for(const f of t.效果){
    check(fields(f,['类型','属性','计算方式','数值'])&&f.类型==='属性修正'&&['攻击','魔攻','防御','抗性','命中','闪避','速度'].includes(f.属性)&&!seen.has(f.属性),'被动属性或叠加方式不合法。');
    seen.add(f.属性);
    if(f.计算方式==='加值'&&f.属性!=='速度'&&whole(f.数值,1,2))weight+=f.数值;
    else if(f.计算方式==='增加比例'&&Number.isFinite(f.数值)&&f.数值>0&&f.数值<=.04)weight+=f.数值*50;
    else throw Error('加值限 1 至 2 点，速度及比例增幅上限为 4%。');
  }
  check(weight<=2.000001,'普通被动数值总量超过上限。');
  t.名称='习技 · '+s.名称;
  s.动作描述='入战至本场结束，'+t.效果.map(f=>f.属性+' +'+(f.计算方式==='加值'?f.数值:Number((f.数值*100).toFixed(2))+'%')).join('、')+'。';
}
function verifyAction(s){
  const r=s.资源消耗;
  check(whole(s.行动消耗,1,3)&&whole(r.魔力,0,50)&&whole(r.专注值,0,50)&&whole(s.射程,0,5)&&whole(s.冷却回合,0,6),'请核对 AP、资源、射程与冷却。');
  const drain=s.效果.filter(e=>e?.类型==='吸血'),damage=s.效果.filter(e=>e?.类型==='造成伤害');
  check(fields(s.范围,['形状'])&&(s.效果.length===1||s.效果.length===2&&drain.length===1&&damage.length===1),'研习仅接受单一效果或攻击附带吸血。');
  const f=damage[0]||s.效果[0],rate=drain[0]?.比例??f.吸血比例??0;
  if(drain.length||f.吸血比例!==undefined){
    check(!(drain.length&&f.吸血比例!==undefined)&&(!drain.length||fields(drain[0],['类型','比例']))&&Number.isFinite(rate)&&rate>0&&rate<=1,'吸血比例不合法。');
    check(s.行动消耗>=2&&r.魔力+r.专注值>=10&&s.冷却回合>=1,'吸血招式至少 2 AP、10 点资源、1 回合冷却。');
  }
  if(f.类型==='造成伤害'){
    check(s.用途==='攻击'&&s.目标==='敌方单体'&&s.射程>=1&&s.范围.形状==='单体'&&s.作用自身!=='是','攻击目标不合法。');
    check(fields(f,['类型','伤害类型','元素','数值来源','威力','段数','失衡增加','吸血比例'])&&['物理','魔法'].includes(f.伤害类型)&&f.数值来源===(f.伤害类型==='魔法'?'魔攻':'攻击')&&Number.isFinite(f.威力)&&f.威力>0&&whole(f.段数,1,2)&&whole(f.失衡增加??0,0,18),'请核对伤害来源、段数与倍率。');
    const bonus=r.魔力+r.专注值>=4&&s.冷却回合>0?.2:0;
    check(f.威力*f.段数<=(rate>0?Math.min(2,1.65+.35*(s.行动消耗-1)):Math.min(1.8,1.1+.35*(s.行动消耗-1)+bonus)),'伤害强度与消耗不匹配。');
    if(f.伤害类型==='物理'&&s.射程>1)check(s.requiresWeapon==='弓','远程物理招式需要弓。');
    if(f.伤害类型==='魔法')check(r.魔力>=3,'法术消耗过低。');
    s.动作描述=f.伤害类型+'攻击 · '+f.段数+' 段，每段 '+Number((100*f.威力).toFixed(2))+'%。'+(rate?'吸取实际生命损失的 '+Math.round(rate*100)+'%，护盾、溢出伤害与未命中不计。':'');
  }else{
    check(s.用途==='防护'&&s.目标==='自己'&&s.射程===0&&s.范围.形状==='自身'&&s.作用自身==='是'&&s.冷却回合>=2&&r.魔力+r.专注值>=5,'仅支持有消耗、有冷却的自身防护。');
    check(f.类型==='获得护盾'&&fields(f,['类型','承伤类型','数值来源','数值','结束条件'])&&f.承伤类型==='全部'&&f.数值来源==='固定数值'&&whole(f.数值,1,16)&&f.结束条件?.length===1&&f.结束条件[0]?.事件==='战斗结束','请核对护盾数值与结束条件。');
    s.动作描述='自身获得全类型护盾 '+f.数值+'，至耗尽或战斗结束。';
  }
}
// Trusted template IDs resolve to the dictionary. A new written study is
// intentionally much narrower than the format used for story characters.
export function validateStudy(raw,request,dict,known=[]){
  const skills=dict.skills?.skills||dict.skills||{},kind=request.kind||'active';
  const id=raw?.id,k=skills[id];
  check(['passive','active'].includes(kind)&&validId(id)&&good(raw.名称,40)&&!reserved.includes(raw.名称)&&!/^(?:gear-|passive-|basic-|ult-|char-|discipline-|artifact-|skill-|enemy-|boss-)/.test(id),'需要新的普通技能，基础、固有与专属招式不可研习。');
  const template=request.template;
  let skill;
  if(template){
    check(id===template&&k?.studyTemplate&&raw.名称===k.名称&&k.slotType===kind,'回执与选定范式不一致。');
    for(const key of ['行动消耗','射程','冷却回合','资源消耗','目标','范围','用途','效果','使用条件','次数限制','requiresWeapon','slotType','slotCost'])if(own(raw,key))check(equal(raw[key],k[key]),'范式回执与战棋字典不一致。');
    skill=clone(k);
  }else{
    check(!k&&!Object.values(skills).some(x=>x.名称===raw.名称),'技能名称或编号已有定义，请核对。');
    const required=['id','名称','用途','行动消耗','资源消耗','目标','射程','范围','效果','冷却回合','使用条件','次数限制','标签','误伤友方'];
    check(required.every(key=>own(raw,key))&&fields(raw,[...required,'显示名称','name','动作描述','作用自身','type','slotType','slotCost','ordinary','minLevel','requiresWeapon']),'需要完整的普通技能记录。');
    check(Array.isArray(raw.效果)&&raw.效果.length&&raw.效果.length<=4&&Array.isArray(raw.使用条件)&&raw.使用条件.length<=2&&(raw.次数限制===null||typeof raw.次数限制==='object')&&raw.误伤友方==='否'&&Array.isArray(raw.标签)&&raw.标签.length<=6&&raw.标签.every(safeTag)&&fields(raw.资源消耗,['魔力','专注值','生命','生命比例']),'尚未支持该触发条件、目标或标签。');
    check(!raw.requiresWeapon||['弓','剑','法杖'].includes(raw.requiresWeapon),'未知武器条件。');
    check((!raw.slotType||raw.slotType===kind)&&(!raw.type||raw.type===kind)&&(raw.slotCost??1)===1&&(!own(raw,'ordinary')||raw.ordinary===true)&&whole(raw.minLevel??1,1,100)&&((raw.用途==='被动')===(kind==='passive')),'技能类型与研习槽位不符。');
    skill={...clone(raw),name:raw.名称,显示名称:raw.名称,type:kind,ordinary:true,slotCost:1,slotType:kind};
    const shorthand=hasShorthand(skill);
    const simplePassive=kind==='passive'&&!shorthand&&skill.效果.length===1&&skill.效果[0]?.类型==='施加状态'&&skill.效果[0]?.状态?.效果?.every(e=>e.类型==='属性修正')&&!(skill.效果[0]?.状态?.触发规则||[]).length&&!skill.使用条件.length&&skill.次数限制===null;
    const simpleActive=kind==='active'&&!shorthand&&!skill.使用条件.length&&skill.次数限制===null&&!skill.资源消耗.生命&&!skill.资源消耗.生命比例&&['自己','敌方单体'].includes(skill.目标)&&fields(skill.范围,['形状'])&&skill.效果.every(e=>['造成伤害','吸血','获得护盾'].includes(e.类型))&&skill.效果.filter(e=>e.类型==='造成伤害').length<=1;
    if(simplePassive)verifyNumeric(skill);
    else if(simpleActive&&skill.效果.length<=2&&(!skill.效果.some(e=>e.类型==='获得护盾')||skill.效果.length===1&&skill.目标==='自己'&&skill.效果[0].数值来源==='固定数值'&&skill.效果[0].数值<=16))verifyAction(skill);
    else {skill=compileGeneratedMechanics(skill);verifyGeneratedStudy(skill);}
  }
  check(!L.skillList(known).some(x=>{const a=x?.skill||x?.技能||x,z=L.skillId(x);return id===z||[a?.名称,a?.name,skills[z]?.名称].includes(skill.名称)}),'已有相同技能，未扣书。');
  normalizeCombatSkill(skill);
  return skill;
}
function equal(a,b){
  if(a===b)return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>own(b,k)&&equal(a[k],b[k]));
}

function roll(id,pool){
  let n=7;
  for(const ch of id)n=(Math.imul(n,31)+ch.codePointAt(0))>>>0;
  return pool[n%pool.length];
}
export function forgePlan(x,d){
  const ref=d.items?.items?.[L.catalogKey(x)]||{},n=x.enhancement??0;
  const field=ref.craft==='first-town'?ref.upgrade:null;
  if(!field||!whole(n,0,2)||!own(labels,field)||!Number.isFinite(x.bonuses?.[field]))return null;
  const gain=field==='mp'?2:field==='hp'?3:1;
  return {from:n,to:n+1,field,gain,price:20*(n+1),ore:n+1,before:x.bonuses[field],after:x.bonuses[field]+gain};
}
export function pendingPractice(v){
  return Object.entries(v.world_flags||{}).flatMap(([key,x])=>{
    if(!key.startsWith('practice-')||x?.source!=='battle'||x?.scope!=='battle'||x?.value==='claimed')return [];
    const id=key.slice(9),proof=v.world_flags['battle-result-'+id];
    if(!id||proof?.event_id!==id+'-result'||proof.source!=='battle'||proof.event_id!==x.event_id)return [];
    try{
      const {counts,names}=JSON.parse(x.value),items=Object.entries(counts).map(([k,n])=>{
        check(whole(n,1,5)&&good(names[k],48)&&(!k.startsWith('skill:')?['magic','弓','剑','法杖'].includes(k):validId(k.slice(6))),'异常练习记录');
        const key=[k,k==='magic'?'法术':'weapon:'+k,k==='magic'?'魔法':k].find(a=>own(v.player_proficiency,a))||k;
        const before=L.pointCount(v.player_proficiency?.[key]);
        return {key,category:k.startsWith('skill:')?'skill':k==='magic'?'magic':'weapon',name:names[k],uses:n,before,after:L.nextPoints(before,n)};
      });
      return items.length?[{id,key,event:x.event_id,items}]:[];
    }catch{return []}
  });
}
export function hasReceipt(v,event){
  return !event||own(v.world_flags,'loot-'+event)||Object.values(v.world_flags||{}).some(f=>f?.event_id===event)||
    [v.player_inventory,v.player_equipment,v.player_events,v.player_skills].some(b=>Object.values(b||{}).some(x=>[x?.source_event_id,x?.event_id,x?.eventId,x?.id].includes(event)));
}
function validateStore(v){
  const raw=v.player_inventory;
  check(!Array.isArray(raw)||raw.every(x=>validId(x?.instanceId||x?.id||x?.item_id)),'旧背包缺少稳定编号，请先核对。');
  const inv=Array.isArray(raw)?Object.fromEntries(raw.map(x=>[x.instanceId||x.id||x.item_id,x])):{...raw};
  check(!Array.isArray(raw)||Object.keys(inv).length===raw.length,'旧背包存在重复编号。');
  for(const [key,x] of Object.entries(inv))if(x?.instanceId)check(x.instanceId===key,'装备编号与背包位置不符。');
  return inv;
}
function stock(inv,id,delta,ref={},extra={}){
  check(validId(id),'未知物品编号。');
  const raw=inv[id],n=raw==null?0:L.quantity(raw);
  check(whole(n,0,Number.MAX_SAFE_INTEGER)&&whole(n+delta,0,Number.MAX_SAFE_INTEGER),'库存不足或数量不明。');
  inv[id]={...ref,...row(raw),...extra,id,item_id:id,quantity:n+delta};
}
function price(v,n){
  check(whole(v.player_wallet,0,Number.MAX_SAFE_INTEGER)&&whole(n,1,Number.MAX_SAFE_INTEGER)&&v.player_wallet>=n,'Col 不足或余额待核对。');
  return v.player_wallet-n;
}
function getGear({equipment,items,equipped},id){
  const at=Object.keys(equipment).find(k=>equipment[k].id===id);
  const item=at?equipment[at]:items.find(x=>x.id===id&&!equipped.has(id));
  check(item&&L.gearTargets(item).length,'装备已不在背包或穿戴栏。');
  return {at,item};
}
function validateGear(v,d){
  const view=L.owningView(v,d);
  check(!view.conflicts.length,'旧装备栏存在重复编号或未知槽位，请先核对。');
  return view;
}
function unique(v,inv,id){
  check(validId(id)&&!own(inv,id)&&!Object.values(v.player_equipment||{}).some(x=>(x?.instanceId||x?.id||x)===id),'该装备编号已经存在。');
}
function createItem(v,d,inv,ref,source,event,id,qty){
  const common={source,event_id:event,owner:'玩家'};
  if(L.gearTargets(ref).length){
    check(qty===1,'每件装备须有独立事件。');
    unique(v,inv,id);
    const gear={...clone(ref),...common,catalogId:ref.id,id,seed:event,instanceId:id,item_id:id,quantity:1,baseStats:{...ref.bonuses},enhancement:0};
    if(ref.affixPool){
      const key=roll(event,ref.affixPool),bonus=affixes[key];
      check(bonus,'未知词条。');
      gear.affixes=[{name:key,bonuses:{...bonus}}];
      for(const [k,n] of Object.entries(bonus))gear.bonuses[k]=(gear.bonuses[k]||0)+n;
    }
    inv[id]=gear;
  }else stock(inv,ref.id,qty,ref,common);
}
export function tradeEligible(id,d){
  const ref=d.items.items[id],s=d.shops?.shops?.[shopId];
  return !!ref&&!!s&&(s.workshopIds?.includes(id)||s.itemIds?.includes(id)&&['iron-sword-f01','leather-armor-f01'].includes(id))&&whole(ref.price,1,1000000)&&ref.currency==='Col';
}

function shopPurchase(v,d,c,patch,flags){
  const event=c.event,key='order-'+event;
  check(c.shop===shopKey&&validId(event)&&/^shop-[A-Za-z0-9_.:-]{1,100}$/.test(event),'本次订单缺少稳定编号。');
  check(!own(flags,key)&&!hasReceipt(v,event),'该订单已经结算。');
  check(Array.isArray(c.items)&&c.items.length>0&&c.items.length<=20,'购物清单无效。');
  const refs=systemStock(v,d),inv=validateStore(v),seen=new Set(),summary=[];
  let total=0;
  for(const q of c.items){
    const item=refs.find(x=>x.id===q?.id);
    check(item&&['consumable','skillbook','material'].includes(item.type)&&!seen.has(item.id)&&whole(q.quantity,1,20),'品种或数量无效。');
    check(q.price===item.price&&(item.stock===null||q.quantity<=item.stock),'单价或库存已变化，请重新核对。');
    total+=q.quantity*item.price;seen.add(item.id);
    if(item.stock!=null){
      const stockId='stock-'+shopKey+'-'+q.id;
      flags[stockId]=flag((flags[stockId]?.value||0)+q.quantity,event,'system-counter','trade');
    }
    stock(inv,item.id,q.quantity,d.items.items[item.id],{owner:'玩家',source:'系统商店',source_event_id:event});
    summary.push(item.name+' × '+q.quantity);
  }
  check(total===c.total,'订单金额不符。');
  patch.player_wallet=price(v,total);patch.player_inventory=inv;
  flags[key]=flag(summary.join('、')+' · 支出 '+total+' Col · 余额 '+patch.player_wallet+' Col',event,'system-shop','trade');
}

function applyTrade(v,d,c,patch,flags,counter){
  const inv=validateStore(v),ref=d.items.items[c.id],order='forge-'+counter;
  check(validId(c.id)&&own(d.items.items,c.id)&&ref?.id===c.id&&ref.type!=='character-artifact'&&!ref.ownerId&&!ref.starter,'没有可核验的物品。');
  if(c.action==='buy'){
    check(c.shop===shopId&&tradeEligible(c.id,d)&&c.price===ref.price,'订单与商店标价不一致。');
    check(c.serial===counter&&!own(flags,'order-'+order),'这笔订单已过期。');
    patch.player_wallet=price(v,ref.price);
    createItem(v,d,inv,ref,'起始之街 · 工坊',order,'gear-'+order,1);
    flags['order-'+order]=flag(ref.id,order,'workshop','trade');
  }else{
    const x=c.receipt,event=x?.event_id;
    check(validId(event)&&event.length<=115&&x.item_id===c.id&&whole(x.quantity,1,99)&&good(x.source,160)&&['玩家','player',v.player_name].includes(x.owner),'需要完整且属于玩家的获取回执。');
    check(!hasReceipt(v,event),'该事件已入账或由其他机制结算。');
    check(['material','consumable','skillbook','weapon','armor','shield','accessory','head'].includes(ref.type)&&!ref.unique&&!ref.questId&&!ref.boundTo&&!ref.artifactId,'请走原专属或任务结算。');
    check(!x.preview&&!x.test&&!x.simulation&&!x.cancelled&&(!x.status||['confirmed','已获得'].includes(x.status))&&!/测试|预览|模拟|初始配给|新手配给/.test(x.source),'预览与模拟不结算。');
    check(!x.shopId&&!x.combatId&&!x.encounterId&&!x.questId&&!x.orderId&&!x.price&&!/(?:购物|购买|交易|战果|商店|战斗奖励|任务结算)/.test(x.source),'交易或结算请由原流程核对。');
    createItem(v,d,inv,ref,x.source,event,'gear-gift-'+event,x.quantity);
    flags['loot-'+event]=flag(ref.id,event,'inventory');
  }
  patch.player_inventory=inv;
}
function applyEquipment(v,d,c,patch,counter){
  const inv=validateStore(v),view=validateGear(v,d),{at,item}=getGear(view,c.id);
  const worn={...v.player_equipment},slot=at||c.slot,src=at?view.aliases[at]:undefined;
  check(validId(c.id)&&L.wearSlots.includes(slot),'部位或装备编号无效。');
  const storeOld=dest=>{
    const old=view.equipment[dest];
    if(!old)return;
    check(validId(old.id),'缺少原装备编号。');
    const previous=inv[old.id];
    if(previous&&L.quantity(previous)>0)check(L.quantity(previous)===1&&L.catalogKey(old)===(L.catalogKey(previous)||old.id),'请核对已穿戴装备与库存。');
    inv[old.id]={...old,slot:old.type==='weapon'?'weapon':dest,quantity:1};
    delete worn[view.aliases[dest]];
  };
  if(c.action==='remove'){
    check(at&&at===c.slot,'装备栏已改变。');
    check(at!=='weapon'||view.equipment.sub?.type!=='weapon','双持时请先卸下副手剑。');
    storeOld(at);
  }else if(c.action==='wear'){
    check(!at,'该装备已穿戴。');
    const problem=L.wearProblem(item,slot,v,view.equipment);
    check(!problem,problem);
    const raw=inv[item.id],n=L.quantity(raw);
    check(whole(n,1,99999)&&(!raw?.instanceId||n===1),'该实例不可重复拆分。');
    let id=item.id;
    if(n===1)delete inv[id];
    else{
      inv[id]={...row(raw),quantity:n-1};
      id='gear-split-'+counter;
      unique(v,inv,id);
    }
    storeOld(slot);
    worn[slot]={...item,id,instanceId:id,item_id:id,slot,quantity:1};
  }else{
    const plan=forgePlan(item,d);
    check(/起始之街|起始城镇|初始之镇/.test(String(v.scene_location||'')),'请返回起始之街的工坊强化。');
    check(plan&&plan.from===c.from&&item.quantity===1,'该装备不可强化或已达上限。');
    check(!at||!inv[item.id]||L.quantity(inv[item.id])<=1,'请核对装备数量。');
    patch.player_wallet=price(v,plan.price);
    stock(inv,ore,-plan.ore,d.items.items[ore]);
    const x={...item,bonuses:{...item.bonuses,[plan.field]:plan.after},enhancement:plan.to,upgradedBy:'temper-'+counter};
    if(at){worn[src]=x;delete inv[x.id]}else inv[x.id]=x;
  }
  patch.player_inventory=inv;patch.player_equipment=worn;
  const next={...v,...patch},gear=L.activeGear(next,d);
  if(c.action==='wear')check(gear[slot]?.id===worn[slot].id,'更换后条件未满足。');
  for(const [k,x] of Object.entries(L.activeGear(v,d)))if(k!==slot)check(gear[k]?.id===x.id,'操作后其他装备将失效，请先卸下。');
}

function applySkill(v,d,c,patch,flags,counter){
  if(c.action==='companion'){
    const id=c.id,r=v.relationship_records?.[id],unit=d.characters.characters?.[id];
    check(r?.in_party===true&&unit?.combatEnabled&&!L.deadCompanion(v,id),'仅限正式入队且存活的队员。');
    const passive=d.skills.skills['discipline-'+id.slice(5)];
    check(passive?.ownerId===id&&L.ordinaryPassive(passive)&&levelOf(r.level??r.等级)>=passive.minLevel,'没有可用的普通被动。');
    const list=r.ordinaryPassiveIds??[passive.id];
    check(Array.isArray(list)&&list.every(x=>x===passive.id)&&list.length<=1&&list.includes(passive.id)!==c.enable,'同伴被动已变更。');
    patch.relationship_records={...v.relationship_records,[id]:{...r,ordinaryPassiveIds:c.enable?[passive.id]:[]}};
    return;
  }
  const lib=L.playerLibrary(v,d),skill=lib.visible.find(x=>x.id===c.id);
  check(validId(c.id)&&skill,'找不到该已学技能。');
  const list=L.skillList(v.player_skills),index=list.findIndex(x=>L.skillId(x)===c.id);
  check(index>=0&&list.filter(x=>L.skillId(x)===c.id).length===1,'技能记录重复，请核对。');
  const raw=list[index],entry=typeof raw==='string'?{id:c.id,equipped:true}:clone(raw);
  if(c.action==='skill'){
    check(typeof c.enable==='boolean'&&c.enable!==skill.selected,'配装已改变。');
    if(c.enable){
      check(!skill.unavailable,skill.unavailable);
      check(lib.occupied[skill.slotType]<lib.caps[skill.slotType],'该类技能槽已满。');
      normalizeCombatSkill(skill);
    }
    entry.equipped=c.enable;entry.已装备=c.enable;
    if('status' in entry)entry.status=c.enable?'equipped':'learned';
  }else{
    const id='evolution-'+skill.id,p=v.player_proficiency?.[L.practiceKey(skill.id)];
    check(!entry.evolution&&!own(flags,id)&&levelOf(v.player_level)>=3&&L.pointCount(p)>=10,'需要 Lv.3 与 10 点该技能实战熟练，且未进阶。');
    const opt=L.branches(d.skills.skills[c.id]).find(x=>x.id===c.branch);
    check(opt,'没有该进阶路线。');normalizeCombatSkill(opt.skill);
    entry.evolution=opt.id;
    flags[id]=flag(opt.id,'focus-'+counter,'practice');
  }
  patch.player_skills=list.map((x,i)=>i===index?entry:x);
}
function applyPractice(v,c,patch,flags){
  const r=pendingPractice(v).find(x=>x.key===c.id);
  check(r,'没有待确认的有效战斗练习。');
  const prof={...v.player_proficiency};
  for(const x of r.items){
    const old=prof[x.key];
    prof[x.key]={...row(old),id:x.key,name:old?.name||x.name,category:old?.category||x.category,points:x.after,last_used:new Date().toISOString(),source_event_id:r.event};
  }
  patch.player_proficiency=prof;
  flags[r.key]={...flags[r.key],value:'claimed',updated_at:new Date().toISOString()};
}
// Every preview and committed action uses the same reducer; it never modifies
// the snapshot it receives. Host writes always read the current revision again.
export function plan(v,d,c){
  check(v.player_created&&!v.player_permanent_death,'当前档案不能操作。');
  const flags={...v.world_flags},patch={},counter=revision(v)+1;
  check(whole(counter,1,Number.MAX_SAFE_INTEGER)&&c.revision===counter-1,'资料已经更新，请重新选择。');
  switch(c.action){
    case 'purchase':shopPurchase(v,d,c,patch,flags);break;
    case 'buy':case 'receipt':applyTrade(v,d,c,patch,flags,counter);break;
    case 'remove':case 'wear':case 'forge':applyEquipment(v,d,c,patch,counter);break;
    case 'companion':case 'skill':case 'evolve':applySkill(v,d,c,patch,flags,counter);break;
    case 'practice':applyPractice(v,c,patch,flags);break;
    default:throw Error('未知的操作。');
  }
  flags[choiceKey]=flag(counter,'loadout-'+counter,c.action);
  patch.world_flags=flags;
  if(patch.player_equipment||patch.player_skills||patch.player_proficiency){
    const after=playerCombatFacts({...v,...patch},d);
    if(patch.player_skills){
      const sk=after.skills.find(x=>x.id===c.id);
      check(sk&&(c.action==='skill'?sk.equipped===c.enable:sk.evolution===c.branch),'配装后技能未生效。');
    }
    if(patch.player_equipment){
      const r=v.player_resources||{},a=after.facts.当前资源;
      if(r.hp>a.生命||r.mp>a.魔力||r.will>a.专注值)patch.player_resources={...r,hp:a.生命,mp:a.魔力,will:a.专注值};
    }
  }
  return patch;
}
export function withBuildLock(bridge,callback){
  const run=()=>bridge.transactVariables(callback);
  return globalThis.navigator?.locks?.request?navigator.locks.request('aincrad-build-'+bridge.getScope().scopeId,run):run();
}
export function ensureAvailable(bridge){
  check(!bridge.readonly?.()&&!bridge.isGenerating?.(),'请在最新消息生成完毕后操作。');
  const doc=bridge.getDocument?.();
  for(const frame of doc?.querySelectorAll?.('[data-chat-index] iframe')||[]){
    let board;
    try{board=frame.contentWindow?.AINCRAD_BATTLE}catch{continue}
    if(board&&!board.destroyed&&!board.testMode&&!board.bridge.readonly?.())check(board.state()?.结束===true,'战斗进行中，请先结算。');
  }
}
export function commit(bridge,d,c,permit=()=>true){
  return withBuildLock(bridge,async()=>{
    ensureAvailable(bridge);const v=await bridge.readVariables();
    check(permit(v),'只可在原始最新记录中确认。');
    const patch=plan(v,d,c);
    ensureAvailable(bridge);
    await bridge.patchVariables(patch);
    const saved=await bridge.readVariables();
    check(Object.entries(patch).every(([k,x])=>equal(saved[k],x)),'存档回执不一致，请刷新核对，勿重复执行。');
    return saved;
  });
}
export function notifySheet(){
  try{window.frameElement?.closest('[data-chat-index]')?.querySelectorAll('iframe.ui-template-iframe').forEach(f=>f.contentWindow.dispatchEvent(new Event('aincrad-sheet-refresh')))}catch{}
}


export function fusionCandidates(v,d){
 const list=L.playerLibrary(v,d).visible;
 return list.filter(s=>s.ordinary===true&&!L.isBasic(s)&&['active','passive'].includes(s.slotType)&&typeof s.id==='string').map(s=>({id:s.id,name:s.名称||s.name||s.id,kind:s.slotType,description:String(s.动作描述||'以技能实际机制为准').slice(0,200)}));
}
export function fusionSelection(v,d,ids){
 check(Array.isArray(ids)&&ids.length===2&&ids[0]!==ids[1],'请选择两种不同的已学普通技能。');
 const list=fusionCandidates(v,d),sources=ids.map(id=>list.find(x=>x.id===id));
 check(sources.every(Boolean),'两种素材均须是已学普通技能，不包括普攻、固有和专属。');
 return {ids:sources.map(x=>x.id),names:sources.map(x=>x.name),kind:sources.every(x=>x.kind==='passive')?'passive':'active',description:sources.map(x=>x.name+'：'+x.description).join('；')};
}
function fusionMechanisms(s){
 let out=new Set(),damageHits=0;
 const scan=(effects=[],inside=false)=>{for(const e of effects){if(!e||typeof e!=='object')continue;
 if(e.类型==='造成伤害'){out.add('伤害:'+e.伤害类型+':'+(e.元素||'无'));damageHits+=e.段数??1;if(e.吸血比例)out.add('吸血');if(e.来源类别==='持续伤害')out.add('持续伤害');if(e.来源类别==='追击')out.add('追击');}
 else if(e.类型==='恢复资源'&&e.数值来源==='本次生命损失')out.add('吸血');
 else if(e.类型==='施加状态'){scan(e.状态?.效果);for(const r of e.状态?.触发规则||[])scan(r.执行效果,true);}
 else if(e.类型==='限制生命损失')out.add('锁血');
 else if(e.类型==='属性修正')out.add('属性:'+e.属性);
 else if(e.类型==='条件执行'){scan(e.满足时);scan(e.不满足时);}
 else out.add(e.类型+(e.类型==='恢复资源'?':'+e.资源:''));
 }};
 scan(normalizeCombatSkill(s).效果);
 if(s.资源消耗?.生命||s.资源消耗?.生命比例)out.add('消耗生命');
 return {features:out,damageHits};
}
export function validateFusion(raw,request,dict,known=[],v=null){
 check(request?.fusion&&Array.isArray(request.fusion.ids)&&request.fusion.ids.length===2&&request.fusion.ids[0]!==request.fusion.ids[1],'融合素材无效。');
 const names=dict.skills?.skills||dict.skills||{},ids=request.fusion.ids;
 const visible=v?L.playerLibrary(v,dict).visible:[]; const sources=ids.map(id=>{const live=visible.find(x=>x.id===id&&x.ordinary===true&&!L.isBasic(x)&&['active','passive'].includes(x.slotType));if(v)return live||null;const row=L.skillList(known).find(x=>L.skillId(x)===id);if(!row)return null;let k=row?.skill||row?.技能||row;const s=typeof k==='string'?names[k]:names[id]||k;return s&&s.ordinary!==false&&!L.isBasic(s)&&!s.inherent&&!s.special&&!s.equipmentEffect&&!/^(?:gear-|basic-|ult-|char-|discipline-|artifact-)/.test(id)?{...s,id,ordinary:true}:null});
 check(sources.every(Boolean),'目前没有两种合法已学普通技能，未扣书。');
 const kind=sources.every(s=>s.用途==='被动')?'passive':'active';check(request.kind===kind&&!request.template,'融合结果类别与素材不一致。');
 const result=validateStudy(raw,{...request,fusion:null},dict,known);
 const actual=fusionMechanisms(result),sets=sources.map(fusionMechanisms);
 for(const [i,v] of sets.entries()){const unique=[...v.features].filter(x=>!sets[1-i].features.has(x));check((unique.length?unique:[...v.features]).some(x=>actual.features.has(x)),'新技能必须真实继承两种素材各至少一种机制，不是仅改名称。');}
 if(sets.every(x=>x.features.size===1)&&[...sets[0].features][0]===[...sets[1].features][0]&&[...sets[0].features][0].startsWith('伤害:'))check(actual.damageHits>=2,'两个同类单段攻击融合须体现多段或连击。');
 return {...result,fusion_sources:sources.map(x=>({id:x.id,name:x.名称||x.name||x.id}))};
}

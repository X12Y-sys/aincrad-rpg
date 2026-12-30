// Canonical stock and disclosure policy used at render time and again before commit.
import {validId, deadCompanion} from '../engine/loadout.js';
const rows=x=>Array.isArray(x)?x:[];
const str=(x,max=240)=>typeof x==='string'&&x.trim().length>0&&x.length<=max&&!/[<>]/.test(x);
const nat=(x,max=10000000)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const evidence=(v,id)=>{const e=v.event_records?.[id];return validId(id)&&e?.event_id===id&&e.confirmed===true&&str(e.evidence||e.public_summary,600)&&!['void','cancelled','撤销','作废'].includes(e.status)?e:null};
const known=(v,id)=>{const r=v.relationship_records?.[id];return validId(id)&&!!r&&!deadCompanion(v,id)&&(r.met===true||r.contact_confirmed===true||r.in_party===true)};
const present=(v,id,view)=>known(v,id)&&[...rows(v.scene_people),...rows(view?.people)].some(x=>[id,v.relationship_records?.[id]?.name].filter(Boolean).includes(x?.id||x?.name||x));
export const shopKey='f01-start-town-system-shop',boardKey='f01-start-town-board';
const contract=(v,key)=>{const r=v.contract_records?.[key];return validId(key)&&r?.contract_id===key&&r.authorized===true&&r.currency==='Col'&&evidence(v,r.authorization_event_id)?r:null};
const openF01=(v,view)=>/^F01(?:\b|[\s·\u4e00-\u9fff])/.test(String(view?.location||v.scene_location||'').trim());
const products=(d,shop)=>rows(shop?.itemIds).map(id=>d.items?.items?.[id]).filter(x=>x&&validId(x.id)&&!x.ownerId&&!x.starter&&!x.notForSale&&!x.unique&&x.acquisition!=='quest-only'&&x.type!=='character-artifact'&&nat(x.price)&&x.price>0&&x.currency==='Col');
export function systemStock(v,d) {
 const shop=d.shops?.shops?.[shopKey],inventory=v.market_records?.[shopKey];
 if(shop?.shopType!=='system'||shop.id!==shopKey)return [];
 const fixed=inventory?.market_id===shopKey&&rows(inventory.source_event_ids).some(k=>evidence(v,k))?inventory.inventory_snapshot:null;
 return products(d,shop).map(item=>{
   const n=fixed?.[item.id];
   const available=nat(n)?n:nat(n?.quantity)?n.quantity:nat(item.stock)?item.stock:null;
   const sold=v.world_flags?.['stock-'+shopKey+'-'+item.id];
   const used=sold?.source==='system-counter'&&nat(sold.value)?sold.value:0;
   return {...item,stock:available==null?null:Math.max(0,available-used)};
 });
}
export function propertyPermit(v,key,owner){
 const grant=contract(v,key);
 if(!grant||grant.type!=='property'||grant.owner_id!==owner||!known(v,owner)||grant.status!=='已结算')return false;
 const paid=evidence(v,grant.settlement_event_id);
 const date=String(v.scene_date||'').match(/(\d{4})[年./-](\d{1,2})[月./-](\d{1,2})/);
 const later=date&&Date.UTC(+date[1],+date[2]-1,+date[3])>Date.UTC(2022,10,6);
 return !!(later&&nat(grant.price)&&grant.price>0&&paid?.owner_id===owner&&paid.amount===grant.price&&paid.currency==='Col'&&grant.elapsed_days>=1&&Number.isSafeInteger(grant.elapsed_days)&&str(grant.proof)&&str(grant.cause));
}
export function resolveShop(input,v,d,view={}){
 const id=input.id||input.shopId,system=d.shops?.shops?.[id];
 const empty={type:'shop',id:'',items:[],services:[],currency:'Col',title:'当前没有可核实的报价',subtitle:'未成交',notice:'请核对商家身份、地点和价签。'};
 if(id===shopKey&&system?.shopType==='system'&&openF01(v,view)&&![input.shopType,input.issuerType,input.npcType].some(x=>['player','玩家NPC','stall'].includes(x))){
   const all=systemStock(v,d),selection=Array.isArray(input.items)?input.items:input.itemIds;
   const ids=new Set(rows(selection).map(x=>typeof x==='string'?x:x?.id||x?.item_id));
   const items=Array.isArray(selection)?all.filter(x=>ids.has(x.id)):all;
   return {type:'shop',id,title:system.title,subtitle:'系统 NPC · 固定价格',currency:'Col',fixed:true,items,services:[],notice:items.length?'明码标价 · 确认前不会扣款':'本次没有可核实的在售物品。'};
 }
 const offer=v.market_records?.[id],owner=offer?.owner_id,rel=v.relationship_records?.[owner];
 if(!validId(id)||id===shopKey||offer?.market_id!==id||offer.issuer_type!=='player'||!present(v,owner,view)||!str(rel?.name,42)||!rows(offer.source_event_ids).some(k=>evidence(v,k)?.owner_id===owner))return empty;
 const property=offer.type==='property'&&propertyPermit(v,offer.contract_id,owner);
 if(!property&&offer.type!=='stall')return empty;
 const items=[];
 for(const offerRow of rows(offer.quotes)){
   const id=offerRow?.item_id,r=d.items?.items?.[id],n=offer.inventory_snapshot?.[id];
   if(!validId(id)||!r||r.starter||r.ownerId||r.notForSale||r.unique||r.type==='character-artifact'||!nat(n)||!n||!nat(offerRow.price)||!offerRow.price||offerRow.currency!=='Col'||offerRow.confirmed!==true||items.some(x=>x.id===id))continue;
   items.push({...r,price:offerRow.price,stock:n});
 }
 return {type:'shop',id,ownerId:owner,items,services:[],currency:'Col',title:rel.name+(property?' · 商铺':' · 随身小摊'),subtitle:'玩家 NPC · 当面报价',notice:'仅发送交易意向，双方确认后再结算。'};
}
export const rewards=Object.freeze({'f01-herb-gathering':80,'f01-boar-report':90,'f01-illfang-scout':120});
const acceptedStates=['accepted','active','ready','complete','已接受','进行中','可交付'];
const closed=q=>q&&(q.claimed||['completed','settled','failed','cancelled','closed','已完成','已结算','失败','已取消'].includes(q.status));
const state=q=>['ready','complete','可交付'].includes(q?.status)?'ready':acceptedStates.includes(q?.status)?'accepted':'available';
function personalOffer(v,view,input,source,record,d){
 const id=input.characterId,rel=v.relationship_records?.[id],q=source.find(x=>x.characterId===id&&x.id===input.questId);
 if(!q||!present(v,id,view)||closed(record)||!str(rel?.name,42))return null;
 const proof=rel.questEvents?.[q.id],event=evidence(v,proof?.eventId);
 if(proof?.confirmed!==true||!event||event.character_id!==id||event.quest_id!==q.id||!str(event.public_summary)||!str(event.condition))return null;
 if(q.groupProof&&rows(q.participants).filter(person=>present(v,person,view)).length<q.minParticipants)return null;
 if(q.independentRomance&&!(rel.trustConfirmed===true&&proof.relationshipConfirmed===true))return null;
 const a=Object.values(d['character-artifacts']?.artifacts||{}).find(x=>x.questId===q.id);
 if(!a||a.characterId!==id||v.character_artifact_unlocks?.[id]?.[a.effectId]===true)return null;
 if((a.minActivationLevel||1)>(rel.level??rel.等级??1)||(a.minActivationStage||1)>['','阶段一','阶段二','阶段三','阶段四','阶段五'].indexOf(v.world_stage))return null;
 if(q.id==='char-mem-romance'&&!(rel.playerAdult===true&&rel.trustConfirmed===true))return null;
 if(q.id==='char-mem-b-komachi'&&rel.bandReunited!==true||q.id==='char-mem-hiratsuka'&&rel.chapelMutualAid!==true)return null;
 return {id:q.id,characterId:id,issuer:rel.name,issuerType:'personal',title:q.title,rank:'私人约定',description:event.public_summary+' · '+event.condition,rewardSummary:'与当事人核对约定',status:state(record)};
}
export function resolveBoard(input,v,d,view={}){
 const id=input.id||input.boardId,board=d.quests?.boards?.[boardKey],catalog=rows(board?.quests);
 const records=rows(v.player_quests),record=k=>records.find(x=>(x.id||x.questId)===k);
 const empty={type:'quest',id:'',title:'委托记录',subtitle:'暂无公开委托',quests:[],notice:'到访当地委托板后，可查看现场开放的委托。'};
 if(input.scope==='personal'){
   const q=personalOffer(v,view,input,catalog,record(input.questId),d);
   return q?{...empty,id:'personal-'+q.characterId,personal:true,quests:[q],title:q.issuer+' · 当面约定',subtitle:'个人委托',notice:''}:{...empty,notice:'目前没有已确认的个人约定。'};
 }
 if(id!==boardKey||!board)return empty;
 const visited=openF01(v,view)&&(
   /(?:委托板|委托大厅|协作站|任务大厅|委托栏|公告栏)/.test(view.location||v.scene_location||'')||
   /(?:来到|到了|抵达|查看|走到|翻看|站在|读到|贴在|看向|正看|走近|面前的).{0,20}(?:委托板|委托栏|公告栏|协作站)|(?:委托板|公告栏|委托栏).{0,12}(?:前|上|贴着|列着)/.test(view.prose||'')&&!/(?:打算|计划|明天|还没|未到|准备|若是|如果).{0,18}(?:委托板|委托栏|公告栏|协作站)/.test(view.prose||'')
 );
 const explicit=Array.isArray(input.quests)||Array.isArray(input.questIds);
 const keys=new Set(rows(input.quests??input.questIds).map(q=>typeof q==='string'?q:q?.id));
 const quests=[];
 for(const q of catalog){
   if(!Object.hasOwn(rewards,q.id)||q.characterId||q.rank==='角色专属')continue;
   const prior=record(q.id),accepted=acceptedStates.includes(prior?.status);
   if(closed(prior)||!accepted&&(!visited||explicit&&!keys.has(q.id)||q.status!=='available'))continue;
   if(q.id==='f01-illfang-scout'&&!accepted&&!Object.values(v.event_records||{}).some(x=>x?.quest_id===q.id&&x?.public===true&&evidence(v,x.event_id)))continue;
   const col=rewards[q.id];
   quests.push({id:q.id,title:q.title,description:q.description,rank:'系统 NPC · '+q.rank,issuer:board.faction,issuerType:'system',reward:{col},rewardSummary:col+' Col · 验收后结算',status:state(prior)});
 }
 for(const id of Object.keys(v.contract_records||{})){
   const r=contract(v,id),prior=record(id);
   if(!r||r.type!=='commission'||r.board_id!==boardKey||!known(v,r.issuer_id)||!str(v.relationship_records[r.issuer_id].name,42)||!nat(r.price)||!r.price||!str(r.title,60)||!str(r.obligations)||!str(r.deadline,64)||r.status!=='开放'&&!(r.status==='已接受'&&acceptedStates.includes(prior?.status))||closed(prior)||catalog.some(q=>q.id===id))continue;
   const funds=evidence(v,r.funding_event_id),mandate=evidence(v,r.authorization_event_id);
   if(!funds||funds.owner_id!==r.issuer_id||mandate.owner_id!==r.issuer_id||funds.amount!==r.price||funds.currency!=='Col'||funds.contract_id!==id||mandate.contract_id!==id||funds.status!=='escrow'||r.funding_event_id===r.authorization_event_id)continue;
   if(!acceptedStates.includes(prior?.status)&&(!visited||explicit&&!keys.has(id)))continue;
   const issuer=v.relationship_records[r.issuer_id].name;
   quests.push({id,title:r.title,description:r.obligations,rank:'玩家 NPC · '+issuer,issuer,issuerId:r.issuer_id,issuerType:'player',deadline:r.deadline,reward:{col:r.price},rewardSummary:r.price+' Col · 已托管',status:state(prior)});
 }
 return {...empty,id:boardKey,title:board.title,subtitle:'公开委托 · '+(visited?'现场公示':'仅已接受'),faction:board.faction,quests,notice:quests.length?'':visited?'本站暂时没有开放的委托。':empty.notice};
}


import * as W from '../aincrad/workshop.js';
import * as L from '../engine/loadout.js';
const V13=(()=>{
 const check=(b,msg)=>{if(!b)throw Error(msg)};
 const n=fl=>/^F(?:0[1-9]|[1-9]\d|100)$/.test(fl)?Number(fl.slice(1)):0,next=fl=>'F'+String(n(fl)+1).padStart(2,'0');
 const here=v=>{const m=String(v.scene_location||'').match(/(?:\b[Ff]|第)\s*0*(100|[1-9]\d?)(?!\d)/);return m?'F'+m[1].padStart(2,'0'):''};
 const room=v=>/(?:守层|楼层|迷宫|层主|首领|头目|boss|领主|守关)(?:boss|首领|头目|领主|区)?(?:房|间|大厅|大殿|大厅|区域|战场|王座|厅|竞技场|之间|场地)|百层终庭|守层战场/i.test(v.scene_location)&&!/安全区|圈内|门外|室外|房外|厅外|门前|门口|入口外|附近|通往|前往|尚未|途中|外围|远眺|准备区|走廊|回忆|投影|模拟/.test(v.scene_location);
 const token=fl=>fl.toLowerCase()+'-floor-clear-token';
 const clear=fl=>'boss-clear-'+fl;
 const proof=(v,fl)=>{
   const x=v.world_flags?.[clear(fl)],i=v.player_inventory?.[token(fl)],k=x?.event_id;
   if(!n(fl)||typeof k!=='string'||typeof x.value!=='string'||!k.endsWith('-result')||x.source!=='boss-v13'||x.scope!=='battle'||!x.value.startsWith(fl.toLowerCase()+'-boss-'))return false;
   const r=v.world_flags['battle-result-'+k.slice(0,-7)];
   return r?.event_id===k&&r.source==='battle'&&r.scope==='battle'&&r.value==='己方胜利'&&i?.item_id===token(fl)&&i.owner==='玩家'&&i.quantity===1&&i.event_id===k&&v.player_history?.some(a=>a.event_id===clear(fl)&&a.floor_id===fl)
 };
 function ready(v,q,d){
   const fl=q.floorId;check(new Set([...String(v.scene_location).matchAll(/(?:\b[Ff]|第)\s*0*(100|[1-9]\d?)(?!\d)/g)].map(a=>Number(a[1]))).size===1,'现场楼层冲突。');
   check(q.combatEnabled&&n(fl)&&d.maps.floors[fl]?.bossId===q.id&&q.floor===n(fl)&&here(v)===fl&&room(v),'请先到达本层守层 Boss 房内，核对楼层与守层者。');
   check(n(v.highest_open_floor)>=n(fl),'该楼层尚未开放。');
   check(v.player_created&&!v.player_permanent_death&&Number.isFinite(v.player_resources.hp)&&v.player_resources.hp>0,'请核对生存状态。');
   check(!v.world_flags?.[clear(fl)]&&!v.player_inventory?.[token(fl)]&&!v.player_history?.some(x=>x.event_id===clear(fl)),'已有首通记录或凭证，请在攻略页核对。')
 }
 function gate(v,fl){
   check(proof(v,fl)&&fl===v.highest_open_floor&&n(fl)<100&&v.player_created&&!v.player_permanent_death&&v.player_resources.hp>0&&here(v)===fl&&room(v),'当前楼层、位置或通层凭据已变化。');
   const to=next(fl),k='boss-gate-'+fl,num=n(to),stage='阶段'+(num<=10?'一':num<=30?'二':num<=50?'三':num<=70?'四':'五');
   check(!v.world_flags[k]&&!v.player_history.some(a=>a.event_id===k),'转移门已有记录。');
   return {highest_open_floor:to,world_stage:stage,world_flags:{...v.world_flags,[k]:flag(to,k)},player_history:[...v.player_history,{event_id:k,date:v.scene_date,floor_id:fl,location:v.scene_location,action:'启动转移门',summary:fl+' 转移门已启动，开放 '+to+'。'}]}
 }
 function flag(value,event_id){return {value,event_id,scope:'battle',source:'boss-v13',updated_at:new Date().toISOString()}}
 const commons='low-grade-magic-crystal canopy-weave-fiber low-grade-magic-crystal f31-40-black-obsidian f41-50-volcanic-glass f51-60-permafrost-shard f61-70-ruin-shard f71-80-cloudglass f81-90-abyssal-silt f91-100-crimson-court-crystal-dust'.split(' ');
 function table(q){return q.dropTable?.length?q.dropTable:/^t\d-/.test(q.biomeId)?[{item_id:commons[+q.biomeId[1]],probability:.30,quantity_min:1,quantity_max:1}]:[]}
 function roll(s){
   let z=12345;for(const c of s)z=Math.imul(z^c.charCodeAt(0),16777619);
   z=Math.imul(z^(z>>>16),2246822507);z=Math.imul(z^(z>>>13),3266489909);
   return ((z^(z>>>16))>>>0)/4294967296
 }
 function settle(v,patch,s,d,id){
   const flags=v.world_flags,win='battle-result-'+id,key=id+'-result',mark=patch.world_flags?.[win];
   if(!id||flags[win]||mark?.event_id!==key||mark.value!=='己方胜利'||mark.source!=='battle'||!s.结束||s.结果!=='己方胜利'||s.testOnly||!v.player_created||v.player_permanent_death||!(patch.player_resources?.hp>0))return;
   const units=s.单位.filter(x=>x.阵营==='敌方');
   if(!units.length||units.some(x=>!(x.当前资源.生命<=0)))return;
   const foes=units.map(x=>d.bosses.bosses[x.档案ID]||d.enemies.biomeEnemies[x.档案ID]||d.enemies.enemies[x.档案ID]);
   const bosses=foes.filter(a=>a&&d.bosses.bosses[a.id]),q=bosses[0],fl=here(v);

   // An exception is valid only for the complete, registered roster on the correct floor.
   const signature=foes.map(x=>x?.id).sort().join('|');
   const registered=!!q&&Object.values(d.encounters?.encounters||{}).some(e=>e.floor===fl&&e.enemies?.map(u=>u.id).sort().join('|')===signature);
   if(!n(fl)||n(v.highest_open_floor)<n(fl)||foes.some(a=>!a||!a.combatEnabled||!registered&&(a.biomeId?a.biomeId!==d.maps.floors[fl]?.biomeId:a.floorId&&a.floorId!==fl)))return;
   if(q){check(bosses.length===1,'守层编组异常。');ready(v,q,d)}
   const inv={...v.player_inventory},loot=[],events={...patch.world_flags};
   for(const [index,a] of foes.entries())for(const row of table(a)){
     const k=row.item_id,item=d.items.items[k],lo=row.quantity_min,hi=row.quantity_max,rate=row.probability;
     check(item?.id===k&&Number.isInteger(lo)&&Number.isInteger(hi)&&lo>0&&hi>=lo&&rate>0&&rate<=1,'掉落表待核对。');
     const seed=key+'|'+a.id+'|'+index+'|'+k;
     if(roll(seed)>=rate)continue;
     const count=lo+Math.floor(roll(seed+'|qty')*(hi-lo+1)),old=inv[k],qty=old?.quantity??0;
     check((!old||[v.player_name,'玩家','player'].includes(old.owner)&&(old.item_id||old.id)===k&&old.type===item.type&&!item.unique)&&Number.isSafeInteger(qty)&&qty>=0&&Number.isSafeInteger(qty+count),'库存冲突，请核对所有权及数量。');
     inv[k]={...(old||item),id:k,item_id:k,owner:'玩家',quantity:qty+count,source:fl+' · '+a.name,event_id:key,source_event_id:key};
     loot.push(item.name+' ×'+count)
   }
   if(q)check(inv[token(fl)]?.event_id===key&&inv[token(fl)].quantity===1,'缺少唯一通层凭证。');
   if(!loot.length)return;
   const old=flags['loadout-version'],r=old?.value??0;
   check(Number.isSafeInteger(r)&&r>=0&&Number.isSafeInteger(r+1)&&(!old||old.event_id==='loadout-'+r),'装备账本版本无效。');
   events['loadout-version']={...flag(r+1,'loadout-'+(r+1)),scope:'player'};
   const e=q?clear(fl):'loot-'+id;
   check(!flags[e]&&!v.player_history.some(x=>x.event_id===e),'重复掉落记录，请核对战报。');
   events[e]=flag(q?q.id:loot.join('、'),key);
   const summary=(q?'首通 '+fl+' · '+q.name:'战利品')+' ｜ '+loot.join('、')+(q?(fl==='F100'?'。百层已通关。':'。前往楼层攻略启动转移门。'):'');
   const history=[...v.player_history,{event_id:e,date:v.scene_date,floor_id:fl,location:v.scene_location,action:q?'守层首通':'战斗掉落',result:'己方胜利',summary}];
   Object.assign(patch,{world_flags:events,player_inventory:inv,player_history:history});
   return summary
 }
 function fix(g,d){
   for(const u of g._场.单位){
     const q=d.bosses.bosses[u.档案ID];
     if(q?.floorId&&u.阵营==='敌方'){
       const a=u.技能.find(x=>x.名称===d.skills.skills[q.技能ID[2]].名称);
       if(a?.效果.some(x=>['定身','致盲','失衡','沉默'].includes(x.状态?.名称)&&x.状态.持续回合>=2))a.冷却回合=Math.max(a.冷却回合,3)
     }
     if(q&&[3,4,5].includes(q.floor)&&u.阵营==='敌方'&&u.常态数值.最大魔力===0){
       u.当前资源.魔力=u.常态数值.最大魔力=24;
       if(!u.常态数值.魔攻)u.常态数值.魔攻=Math.max(1,Math.floor(u.常态数值.攻击*.8))
     }
   }
 }
 function enhance(ai,d){
   if(ai.__v13)return;ai.__v13=true;
   const native=ai.prepareStep.bind(ai);
   ai.prepareStep=()=>{
     const u=ai.activeUnit(),g=ai.engine,q=d.bosses.bosses[u?.档案ID];
     if(!q?.floorId||u.阵营!=='敌方'||u.操控==='是'||g._场.阶段!=='行动中')return native();
     for(const idx of [2,1]){
       const s=u.技能.find(z=>z.名称===d.skills.skills[q.技能ID[idx]].名称);
       if(!s||idx===2&&!u.状态.some(z=>z.名称===q.phaseMechanic.phaseStatus))continue;
       const targets=g._场.单位.filter(z=>z.阵营==='己方'&&z.当前资源.生命>0);
       for(const a of s.目标==='自己'?[u]:targets){
         const pt={p:{...a.位置},name:a.出场称呼},x=g.预览(u.出场称呼,s.名称,pt.p,pt.name);
         if(x.合法&&(s.范围.形状==='自身'||x.目标.some(k=>targets.some(z=>z.出场称呼===k))))return {version:g._AI版本(),plan:{类型:'技能',s,pt}}
       }
     }
     const t=native();
     if(t.plan?.类型==='移动'&&u._AI近用?.[d.skills.skills[q.技能ID[2]].名称]===g._场.轮次)return {version:t.version,plan:null};
     return t
   }
 }
 const textSkill=(s,unit)=>{
   const a=s.范围,k=a.形状,distance=a.半径||a.长度||s.射程||0;
   const tags=[...new Set(s.效果.map(y=>y.状态?.名称||y.类型==='造成伤害'&&(y.元素&&y.元素!=='无'?y.元素+'·':'')+y.伤害类型+(y.段数>1?' ×'+y.段数:'')||y.类型))].join('、');
   const avoid=({直线:'侧移离开直线，避免前后重叠',扇形:'绕向侧后，让队友分站两翼',周围:'与其占格拉开超过 '+distance+' 格',单体:'分散站位，撤出射程再治疗',自身:'等护盾消退再用爆发技'})[k]||'拉开距离';
   return s.名称+' · '+k+(distance?' '+distance+' 格':'')+' · '+tags+' · 冷却 '+s.冷却回合+' 回合'+(unit?.冷却?.[s.名称]?'（剩 '+unit.冷却[s.名称]+'）':'')+'\n'+avoid
 };
 return {textSkill,here,room,n,proof,token,clear,next,gate,ready,settle,fix,enhance,table}
})();

const Master14=(()=>{
 const safe=k=>typeof k==='string'&&/^[\w.:-]{1,100}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
 function matches(s,id,report,loadout){
   if(!s||!s.结束||s.阶段!=='战斗结束'||s.testOnly||!safe(id)||s.战斗ID&&s.战斗ID!==id||s.combatId&&s.combatId!==id||!Array.isArray(s.单位)||!s.单位.some(x=>x.阵营==='敌方')||s.单位.filter(u=>u.阵营==='己方'&&u.档案ID==='player'&&!u.永久死亡).length!==1)return null;
   if(!report){
     if(!Array.isArray(s.事件)||s.事件.length>40000)return null;
     const uses=new Map();
     for(const x of s.事件)if(x.类型==='技能'){
       const k=JSON.stringify([x.行动者,x.技能名称]);
       if(!uses.has(k))uses.set(k,{行动者:x.行动者,技能名称:x.技能名称,次数:0});
       uses.get(k).次数++
     }
     report={战斗ID:id,event_id:id+'-result',战斗结果:s.结果,技能摘要:[...uses.values()]}
   }
   if(report.战斗ID!==id||report.event_id!==id+'-result'||report.战斗结果!==s.结果)return null;
   return loadout.practiceReceipt(report,s)
 }
 function credit(v,patch,s,id,W,L,report){
   const key='practice-'+id,ledger='mastery14-'+id,win='battle-result-'+id,old=v.world_flags,flags=patch.world_flags,f=flags[key],w=flags[win];
   if(!f||!w||old[ledger]||f.value==='claimed'||v.player_permanent_death||patch.player_permanent_death||!v.player_created||report&&(old[win]||old[key])||!s||!['己方胜利','己方撤离','停战','己方失败'].includes(s.结果))return false;
   if(w.value!==s.结果||![w,f].every(x=>x.source==='battle'&&x.scope==='battle'&&x.event_id===id+'-result'&&Number.isFinite(Date.parse(x.updated_at))))return false;
   const proof=matches(s,id,report,L);if(!proof||JSON.stringify(proof)!==f.value)return false;
   const candidate={...v,world_flags:{...old,[win]:w,[key]:f}};
   const rec=W.pendingPractice(candidate).find(x=>x.key===key);
   if(!rec||rec.items.some(a=>!Number.isFinite(a.before)||a.before<0||!Number.isFinite(a.after)||a.after<a.before||!safe(a.key)&&!['剑','弓','法杖','魔法','法术','weapon:剑','weapon:弓','weapon:法杖'].includes(a.key)))return false;
   const prof={...v.player_proficiency};
   for(const a of rec.items){
     const before=prof[a.key],value=before?.points??before?.熟练度??before??0;
     if(before?.source_event_id===f.event_id||!Number.isFinite(value)||value<0||value!==a.before)return false;
     prof[a.key]={...(before&&typeof before==='object'?before:{}),id:a.key,name:before?.name||a.name,category:before?.category||a.category,points:a.after,last_used:f.updated_at,source_event_id:f.event_id}
   }
   const stamp=old['loadout-version'],rev=W.revision(v);
   if(!Number.isSafeInteger(rev)||rev<0||!Number.isSafeInteger(rev+1)||stamp&&(stamp.value!==rev||stamp.event_id!=='loadout-'+rev))return false;
   const now=new Date().toISOString();
   patch.player_proficiency=prof;
   patch.world_flags={...flags,[key]:{...f,value:'claimed',updated_at:now},[ledger]:{value:JSON.stringify(rec.items),event_id:f.event_id,source:'practice-v14',scope:'player',updated_at:now},'loadout-version':{value:rev+1,event_id:'loadout-'+(rev+1),source:'practice',scope:'player',updated_at:now}};
   return true
 }
 function rows(v,W){
   const history=[];
   for(const [k,x] of Object.entries(v.world_flags||{})){
     if(!k.startsWith('mastery14-')||x?.source!=='practice-v14')continue;
     const id=k.slice(10),f=v.world_flags['practice-'+id],w=v.world_flags['battle-result-'+id];
     if(!safe(id)||f?.value!=='claimed'||f.event_id!==id+'-result'||w?.event_id!==f.event_id||x.event_id!==f.event_id||w.source!=='battle')continue;
     try{const a=JSON.parse(x.value);if(a.length&&a.every(y=>y.name&&Number.isFinite(y.before)&&Number.isFinite(y.after)&&y.after>=y.before))history.push({id,a})}catch{}
   }
   return {history:history.reverse(),waiting:W.pendingPractice(v).length}
 }
 return {credit,rows,safe}
})();
export {V13};
export function observe(allowLoot13,allowPractice14,AINCRAD_updateHeight,display){
function bossLive13(app){
 if(!app?.engine||app.workbench||app.testMode||app.__v13)return;
 app.__v13=true;
 const d=app.dictionaries,bridge=app.bridge;
 const write=bridge.patchVariables.bind(bridge);
 let notice='',box,head,body,last='';
 function paint(){
   const g=app.engine,unit=g._场.单位.find(u=>u.阵营==='敌方'&&d.bosses.bosses[u.档案ID]?.floorId);
   if(!unit&&!notice)return;
   if(!box?.isConnected){
     box=document.createElement('details');box.id='boss13';head=document.createElement('summary');body=document.createElement('div');
     box.style.cssText='box-sizing:border-box;background:linear-gradient(108deg,#1c1822f7,#181623f5);color:#d8ebf3;border:1px solid #a2855a;border-radius:7px;box-shadow:0 3px 12px #0005;font:13px/1.55 system-ui;padding:7px 10px;position:absolute;z-index:105;pointer-events:auto;white-space:pre-line;overflow-wrap:anywhere;text-align:left;top:14px;right:14px;width:min(44%,430px)';
     head.style.cssText='cursor:pointer;color:#ffe0a2;font-weight:650;list-style:none';body.style.cssText='padding:7px 2px 3px;max-height:37vh;overflow:auto';
     box.append(head,body);app.game.append(box);const css=document.createElement('style');css.textContent='#boss13 summary{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:22px}#boss13[open] summary{white-space:normal}#boss13[open] {z-index:1200}#boss13 div{border-top:1px solid #a2855a70;margin-top:4px}@media(max-width:720px) and (orientation:portrait){#boss13{top:auto!important;bottom:204px;left:14px;width:auto!important}}@media(max-height:550px){#boss13{width:33%!important;font-size:11px!important}}';app.game.append(css);for(const event of ['pointerdown','touchstart','click','wheel'])box.addEventListener(event,e=>e.stopPropagation());last=''
   }
   if(!unit){head.textContent=notice;return}
   const q=d.bosses.bosses[unit.档案ID],hp=unit.当前资源.生命,max=unit.常态数值.最大生命,phase=unit.状态.some(y=>y.名称===q.phaseMechanic.phaseStatus);
   const skill=i=>unit.技能.find(s=>s.名称===d.skills.skills[q.技能ID[i]].名称),hard=skill(2),norm=skill(1);
   const threshold=Math.floor(max*q.phaseMechanic.threshold);
   const prompt=g._场.结束?notice||g._场.结果:hp<=0?'守层者已倒下，核对剩余敌人':phase?'Ⅱ · '+hard.名称:hp<=threshold?'下次行动警戒 · '+hard.名称:'Ⅰ · '+norm.名称;
   const caption=q.floorId+'  '+q.name+'   '+hp+'/'+max+'  ｜  '+prompt+'   ▾';
   const status=caption+'|'+unit.冷却[norm.名称]+'|'+unit.冷却[hard.名称];if(last===status)return;
   last=status;head.textContent=caption;if(g._场.结束)box.open=false;
   body.textContent='① '+V13.textSkill(norm,unit)+'\n\n② 自身回合开始时生命 ≤ '+threshold+' 触发阶段转化\n'+V13.textSkill(hard,unit)+'。施放后本回合停步，可趁机反击。'+'\n\n首通 · '+q.dropTable.map(a=>d.items.items[a.item_id].name+' '+Math.round(a.probability*10000)/100+'%').join('、')+'\n胜利后在楼层攻略核对通层记录。'
 }
 const sync=()=>{if(!app.ai.__v13){V13.fix(app.engine,d);V13.enhance(app.ai,d)}paint()};
 const render=app.render.bind(app);app.render=(...args)=>{const z=render(...args);sync();return z};
 bridge.patchVariables=async patch=>{
   const id=app.battleId;
   const mark=patch.world_flags?.['battle-result-'+id];
   if(!app.destroyed&&!bridge.readonly?.()&&patch.player_resources&&mark?.event_id===id+'-result'&&app.engine._场.结束){
     const v=await bridge.readVariables(),s=app.engine.获取状态();
     if(app.destroyed||bridge.readonly?.())throw Error('战斗页面已变更。');
     const summary=allowLoot13&&mark.value==='己方胜利'&&V13.settle(v,patch,s,d,id);
     let recorded=false;
     if(allowPractice14&&patch.world_flags['practice-'+id]){
       try{
         
         recorded=Master14.credit(v,patch,s,id,W,L,app.formatHandoffReport())
       }catch{}
     }
     if(app.destroyed||bridge.readonly?.())throw Error('战斗页面已变化，未提交。');
     if(summary||recorded){
       const result=await write(patch),saved=await bridge.readVariables();
       if(!['player_inventory','player_proficiency','world_flags','player_history'].every(k=>!patch[k]||JSON.stringify(saved[k])===JSON.stringify(patch[k])))throw Error('战果回执待核对，勿重复提交。');
       notice=[summary,recorded?'本场熟练度已记录 · 技能页可查':''].filter(Boolean).join(' · ');paint();AINCRAD_updateHeight(false);return result
     }
   }
   return write(patch)
 };

 sync()
}
let current;Object.defineProperty(window,'AINCRAD_BATTLE',{configurable:true,get(){return current},set(app){current=app;bossLive13(app);if(app?.game)display?.(app.game)}});
}

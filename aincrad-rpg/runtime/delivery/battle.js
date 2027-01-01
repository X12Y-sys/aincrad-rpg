import {modules,install,summary,warn} from './common.js';
import {reset,isolate,ally,foe,augment} from './catalog.js';
import {battleFromContact,describeEncounter,resolveFoe,contactId} from '../aincrad/encounter.js';
import {mountStatic as begin} from '../aincrad/static-battle.js';
import {mountStatic as show} from '../aincrad/static-panel.js';
import {observe,V13} from './progress.js';
const {session}=modules;
const asList=a=>a==null?[]:Array.isArray(a)?a:[a];
const id=x=>x?.战斗ID||x?.battleId||x?.combatId||x?.encounterId||x?.遭遇ID;
const floor=x=>{const m=String(x||'').match(/(?:f|第)?0*(100|[1-9]\d?)(?!\d)/i);return m?'F'+m[1].padStart(2,'0'):''};
const name=a=>String(typeof a==='string'?a:a?.名称||a?.name||a?.敌人名称||a?.档案ID||a?.id||'').replace(/[<>\r\n]/g,'').slice(0,50);
export async function normalizeBattlePayload(rawPayload,hostContext={}){
 const {variables:v={},messageKey='',kind,prose='',implicit=false,fallback=false}=hostContext;
 const d=await session.loadDictionaries(['maps','enemies','bosses','characters','encounters']);
 const base=rawPayload||{},a=base.战斗建立||base.遭遇建立||base.战斗续行||base.battle||base;
 const preset=d.encounters?.encounters?.[a.presetId||a.遭遇预设ID||a.preset||a.id||a.encounterId];
 const x={...preset,...a},tips=[];
 const fl=floor(v.scene_location)||floor(x.floorId||x.楼层||x.生态?.floorId)||'F01',map=d.maps.floors[fl]||d.maps.floors.F01;
 const mismatch=floor(x.floorId||x.楼层||x.生态?.floorId);
 let trial=!!(fallback||!v.player_created||v.player_permanent_death||!floor(v.scene_location)||+fl.slice(1)>+floor(v.highest_open_floor).slice(1)||mismatch&&mismatch!==fl||/安全区|圈内|起始之街(?!.*(?:城外|门外|圈外|农田|浅草|林缘))/.test(v.scene_location)||a.testOnly||a.装载用途);
 const zones=map.subZones||[],place=[x.子区,x.subZone,x.生态?.subZone,x.location,x.地点,v.scene_location].filter(Boolean).join(' ');
 let zone=zones.find(z=>[z.id,z.name,...z.aliases||[]].some(n=>n&&place.includes(n)));
 let source=x.敌方??x.enemies??x.怪物??x.enemy??x.敌人??x.foes??x.foe??x.monsters??x.敌人名称??x.enemyName??x.enemyId??x.怪物名称??x.单位?.filter?.(z=>z.阵营==='敌方');
 let arr=asList(source);
 let total=x.数量??x.n??x.count??x.enemyCount??x.敌人数量??x.敌方数量;
 if(typeof source==='number'){total=source;arr=[]}
 if(!arr.length&&total)arr=[{}];
 const residents=zones.flatMap(z=>z.residents||z.spawnPool||[]).map(y=>resolveFoe(y.id,d,fl)).filter(Boolean);
 if(!arr.length&&prose){
   const nearby=prose.replace(/“[^”]*”|「[^」]*」|『[^』]*』/g,'').split(/[。！？\n]/).filter(z=>!/历史|上次|刚才|昨天|不存在|已经倒下|仅听|回忆|如果|没有敌|远处|曾经|未发现/.test(z)&&/扑|攻|逼近|冲|拦住|敌意|刨土|低吼|龇牙|撞向/.test(z)).join(' ');
   const matches=residents.filter(z=>[z.name,...z.aliases||[]].some(n=>n&&nearby.includes(n)));
   if(new Set(matches.map(m=>m.id)).size===1)arr=[matches[0].id];
 }
 if(!arr.length&&implicit)return {silent:true};
 if(!arr.length)return {empty:true};
 // Low-floor registered encounters may contain escorts from another biome.
 const official=!!preset&&preset.floor===fl&&JSON.stringify(arr)===JSON.stringify(preset.enemies);
 const enemies=[],roster=Object.entries(v.relationship_records||{}).filter(([key,r])=>r?.in_party===true&&!['player','char-self','char-player','__proto__','constructor','prototype'].includes(key)&&!modules.loadout.deadCompanion(v,key));
 let remaining=x.怪物盛宴配置||x.怪物盛宴?32:4;
 for(const item of arr){
   if(!remaining){trial=true;tips.push('编组超出场地容量，已缩小预览');break}
   const row=resolveFoe(item,d,fl)||resolveFoe(name(item),d,fl);
   const n=Number(item?.数量??item?.count??item?.quantity??(arr.length===1?total:1)??1);
   let count=Number.isSafeInteger(n)&&n>0&&n<=remaining?n:1;
   if(count!==n){tips.push('数量待核对，先按单只演练');trial=true}
   remaining-=count;
   let k=row?.id;
   if(!row||!row.combatEnabled){
     k='v20-practice-'+enemies.length;
     const label=name(item)||'未知目标';
     const basis=residents.find(z=>z.combatEnabled)||Object.values(d.enemies.biomeEnemies).find(z=>z.combatEnabled);
     foe(k,label,basis);trial=true;tips.push(label+' · 暂用本层基础属性');
   }else if(d.bosses.bosses[k]){
     try{V13.ready(v,row,d);if(count!==1||arr.length!==1&&!official)trial=true}catch{trial=true}
   }else if(!official&&(row.biomeId&&row.biomeId!==map.biomeId||!row.biomeId&&row.floorId&&row.floorId!==fl))trial=true;
   enemies.push({档案ID:k,数量:count});
 }
 if(!zone)zone=zones.find(z=>(z.residents||z.spawnPool||[]).some(r=>r.id===enemies[0].档案ID))||zones[0];
 const level=Math.max(1,Math.min(100,Number(v.player_level)||Number(fl.slice(1))||1));
 if(roster.length>4){trial=true;tips.push('仅预览前四名队员')}
 const temp=structuredClone(v);
 temp.relationship_records=Object.fromEntries(roster.slice(0,4));
 for(const [key,record] of roster.slice(0,4)){
   const row=d.characters.characters[key];
   if(row?.combatEnabled&&row.combatProfile?.basicAttackId)continue;
   const who=name(record)||key;
   ally(key,who,level);
   temp.relationship_records[key]={in_party:true,name:who,level};trial=true;
   tips.push(who+'档案同步中，已使用当前楼层基础属性入场');
 }
 augment(d);
 const battleId=contactId(a,messageKey);
 const data={encounterId:battleId,战斗ID:battleId,floorId:fl,subZone:zone?.id,location:zone?.name||map.name,title:name(x.title||x.战斗名称||x.遭遇名称)||undefined,敌方:enemies};
 if(x.怪物盛宴配置||x.怪物盛宴){data.怪物盛宴配置=x.怪物盛宴配置||x.怪物盛宴}
 if(Array.isArray(x.己方))data.己方=x.己方.filter(k=>k&&typeof k==='object').map(k=>({档案ID:k.档案ID,操控:k.操控}));
 const contact=describeEncounter(data,d,temp,messageKey);
 if(trial){temp.player_created=true;temp.player_permanent_death=false;isolate(temp);tips.push('临时演练 · 不写存档、不扣血、不结算')}
 if(!zone||trial&&!x.subZone&&!x.生态?.subZone&&!x.地图)tips.push('地形与站位已按当前楼层补齐');
 return {battleId,contact,data,d,variables:temp,trial,tips};
}
export async function mountBattle(o){
 const dispose=install(o);
 reset();
 const ro=()=>typeof o.readonly==='function'?o.readonly():!!o.readonly;
 o.notice??=document.createElement('div');
 const x=o.payload||o.rawPayload||{},kind=o.kind||'battle-start',messageKey=o.messageKey||'';
 const bridge=session.makeBridge({readonly:ro});
 const latest=()=>{const h=o.host?.chatHistory;return (h?.value??h)?.[o.index]};
 const before=latest()?.content||'';
 if(!ro()&&/编队回执|组队回执|队伍栏|接受.*邀请/.test(before)){
   for(let i=0;i<14&&!ro();i++){
     let done=false;
     for(const f of o.row?.querySelectorAll('iframe')||[]){
       try{if(await f.contentWindow?.AINCRAD_teamReady14?.(messageKey)){done=true;break}}catch{}
     }
     if(done)break;
     await new Promise(r=>setTimeout(r,110));
   }
 }
 let v=await bridge.readVariables();
 const last=bridge.storage.get('battle.snapshot');
 const continued=kind==='battle-continue',key=continued&&!id(x)&&id(last)?id(last):contactId(x,messageKey);
 const saved=session.makeBridge({readonly:()=>true,battleId:key}).storage.get('battle.snapshot')||(id(last)===key?last:null);
 const mark=v.world_flags?.['battle-result-'+key];
 const receipt=mark?.event_id===key+'-result'||!!(mark?.source==='battle'&&mark?.value&&mark?.scope==='battle');
 if(ro()||receipt){
   const body=[x.title||x.战斗名称||x.地点||'',key,mark?.value||saved?.结果||'只读 · 不会重复提交',...(saved?.单位||[]).map(u=>(u.显示名称||u.出场称呼||u.档案ID)+' · HP '+u.当前资源?.生命)].filter(Boolean);
   if(!saved&&!receipt)body.push(asList(x.enemies||x.敌方||x.foe).map(name).join('、'));
   return summary(o,receipt?'本场已结算 · 只读战报':'历史战斗 / 遭遇 · 只读',body.join('\n'))
 }
 const opts={root:o.root,readonly:ro,messageKey};
 let plan,app,tip;
 if(saved){
   observe(true,true,o.resize);
   app=await begin({...opts,kind:continued?'battle-continue':'battle-start',payload:JSON.stringify({战斗ID:key,战况:'继续'}),immediateStart:true});
 }else{
   const implicit=o.frame?.hasAttribute('data-turn9');
   const prose=(implicit||!Object.keys(x).length)?before.replace(/<ui_template_updates>[\s\S]*/i,''):'';
   plan=await normalizeBattlePayload(x,{variables:v,messageKey,prose,implicit,kind,fallback:o.fallback||continued||latest()?.uiTemplateAnalysisFailure||!!(id(last)&&!last.结束&&id(last)!==key)});
   if(plan.silent){o.frame.style.display='none';return {destroy:dispose}}
   if(plan.empty)return summary(o,continued?'暂无同号快照':'继续探索','没有明确的目标，未发起战斗。');
   if(ro())return summary(o,'记录只读','原消息已归档。');
   if(plan.tips.length)tip=warn(o.root,plan.tips.join(' · '));
   observe(!plan.trial,!plan.trial,o.resize,game=>{
     if(!tip?.isConnected)return;
     tip.style.cssText+=';position:absolute;inset:5px 6px auto;z-index:2147483645;max-width:560px;margin-inline:auto;box-shadow:0 3px 18px #09244366;max-height:32%;overflow:auto';
     tip.querySelector('button').style.cssText+=';min-width:34px;min-height:34px;flex-shrink:0';
     game.append(tip)
   });
   if(kind==='encounter'){
     app=await show({...opts,kind:'encounter',payload:JSON.stringify(plan.data)});
   }else{
     const payload=battleFromContact(plan.contact,plan.variables,plan.d);
     app=await begin({...opts,kind:'battle-start',payload:JSON.stringify(payload),immediateStart:true,preloaded:plan.d})
   }
 }
 o.notice.textContent='';app.setVisible?.(true);o.resize?.();
 return {destroy(){tip?.remove();app.destroy?.();dispose()}}
}
window.AINCRAD_BUNDLE={version:'v20',mountBattle,normalizeBattlePayload,modules};

import {resolveBoard,resolveShop} from './market.js';
import { mountInteractivePanel, buildEncounterChoiceMessage } from '../ui/panel-host.js';
import { repairJSON } from '../engine/repair.js';
import { loadDictionaries, makeBridge } from './session.js';
import { describeEncounter, battleFromContact } from './encounter.js';

function loadBoardStyle() {
  const href=new URL('../ui/battle-theme.css',import.meta.url).href.replace(/(\/gh\/X12Y-sys\/aincrad-rpg@)[a-f0-9]{40}\//,(_,prefix)=>prefix+'527b3bb15ed34e023cf04646be8b9ed0a9dad996/');
  const existing=[...document.styleSheets].find(x=>x.href===href);
  if(existing)return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const link=document.createElement('link');
    const fail=()=>{ clearTimeout(timer); link.remove(); reject(Error('战棋样式暂未加载，请重试。')); };
    const timer=setTimeout(fail,15000);
    link.rel='stylesheet';link.href=href;
    link.onload=()=>{clearTimeout(timer);resolve()};link.onerror=fail;
    document.head.insertBefore(link,[...document.head.querySelectorAll('link')].find(n=>n.href.includes('sao-theme.css'))||null);
  });
}

export async function mountStatic({root,payload,kind,readonly=()=>false,messageKey='',view={}}) {
  const input=repairJSON(payload);
  const type=kind==='generic'?input.type||'encounter':kind;
  if(!['shop','quest','encounter'].includes(type))throw Error('请使用已登记的互动类型。');
  const names={encounter:['portraits','encounters','enemies','bosses','maps','characters'],shop:['shops','items'],quest:['quests',...(input.scope==='personal'?['character-artifacts']:[])]}[type];
  const data=await loadDictionaries(names);
  const panelBridge=makeBridge({readonly});
  const variables=await panelBridge.readVariables();
  const contact=type==='encounter'?describeEncounter(input,data,variables,messageKey):null;
  const merged=type==='shop'?resolveShop(input,variables,data,view):type==='quest'?resolveBoard(input,variables,data,view):
    {...input,...contact?.panel,type,portraits:data.portraits.portraits,fallbacks:data.portraits.fallbacks};
  if(type==='shop'&&merged.fixed)merged.checkout=async(items,total,pending)=>{
    usable();
    const w=await import('./workshop.js'),v=await panelBridge.readVariables();
    const snapshot=resolveShop(input,v,data,view);
    if(!snapshot.fixed||items.some(i=>!snapshot.items.some(x=>x.id===i.id&&x.price===i.price)))throw Error('可用商品已变化。');
    if(!messageKey||!/^[a-zA-Z0-9_.:-]{1,80}$/.test(messageKey))throw Error('无有效报价编号，请重新询价。');
    const basis='shop-'+messageKey+'-'+items.map(x=>snapshot.items.findIndex(r=>r.id===x.id)+'x'+x.quantity).join('-');
    const cmd={action:'purchase',shop:merged.id,items,total,revision:w.revision(v),event:basis};
    if(!pending){
      const patch=w.plan(v,data,cmd);
      return {preview:cmd,message:items.map(x=>data.items.items[x.id].name+' × '+x.quantity).join('、')+'　付款后余额 '+patch.player_wallet+' Col'};
    }
    if(JSON.stringify(cmd)!==JSON.stringify(pending))throw Error('订单已变动，请重新核对。');
    const saved=await w.commit(panelBridge,data,cmd,()=>!locked());
    w.notifySheet();
    return {id:basis,message:saved.world_flags['order-'+basis].value,balance:saved.player_wallet};
  };
  if(type==='quest')merged.verifySelection=async(selected,action)=>{
    usable();
    const v=await panelBridge.readVariables();
    if(!v.player_created||v.player_permanent_death)throw Error('当前档案无法操作。');
    const next=resolveBoard(input,v,data,view);
    for(const q of selected){
      const x=next.quests.find(x=>x.id===q.id);
      if(!x||x.status!==(action==='accept'?'available':'ready')||x.rewardSummary!==q.rewardSummary||x.issuer!==q.issuer||x.description!==q.description)throw Error('当前委托的资格或进度已变化，请刷新核对。');
    }
  };

  const panelRoot=document.createElement('div');
  root.replaceChildren(panelRoot);
  const panel=mountInteractivePanel({root:panelRoot,payload:merged,bridge:panelBridge});
  let board=null, destroyed=false, loading=false, visible=true, queued='';
  const locked=()=>destroyed||!root.isConnected||readonly();
  if(type==='shop'&&merged.fixed&&data.shops.shops[merged.id]?.workshopIds?.length){
    try{const {mountWorkshop}=await import('./workshop-panel.js');await mountWorkshop(root,panelBridge,data,locked)}
    catch(err){panel.status.textContent='工坊暂不可用 · '+err.message}
  }
  function usable(){
    if(locked())throw Error('历史记录仅供查阅。');
    if(panelBridge.isGenerating())throw Error('正文仍在生成，请稍候再操作。');
  }
  async function engage() {
    if(loading||board)return;
    loading=true;
    const next=document.createElement('div');
    try{
      usable();
      panel.status.textContent='正在展开战棋…';
      const [module,,current]=await Promise.all([import('./static-battle.js'),loadBoardStyle(),panelBridge.readVariables()]);
      usable();
      if(queued)await panelBridge.cancelQueuedInteraction(queued);
      const battle=battleFromContact(contact,current,data);
      root.append(next);
      const mounted=await module.mountStatic({root:next,kind:'battle-start',payload:JSON.stringify(battle),readonly:locked,immediateStart:true,preloaded:data,messageKey});
      if(locked()){mounted.destroy();next.remove();return}
      board=mounted;
      panelRoot.hidden=true;
      panel.destroy();
      root.dataset.battleId=contact.id;
      board.setVisible(visible);
      document.dispatchEvent(new CustomEvent('aincrad-board-open'));
      window.updateHeight?.();
    }catch(error){next.remove();panel.status.textContent=error.message||'开战失败，请重试。';}
    finally{loading=false;}
  }
  if(contact){
    root.dataset.encounterId=contact.id;
    const key='battle-result-'+contact.id;
    const saved=makeBridge({readonly:locked,battleId:contact.id}).storage.get('battle.snapshot');
    const receipt=variables.world_flags?.[key];
    panel.onChoice=async button=>{
      if(loading||board||panel.busy)return;
      const action=button.dataset.actionId;
      try{
        usable();
        if(action==='battle')return await engage();
        if(queued)await panelBridge.cancelQueuedInteraction(queued);
        queued='';
        if(action==='free'){
          const field=panelBridge.getDocument()?.querySelector('textarea.island-input, #send_textarea');
          field?.focus();
          panel.status.textContent='请在输入框写下你的行动，当前遭遇保留。';
          return;
        }
        const text=buildEncounterChoiceMessage({encounterId:contact.id,action,label:button.dataset.label});
        await panelBridge.queueInteraction(text,{card:true});
        queued=text;
        panel.status.textContent='已选择「'+button.dataset.label+'」，发送前仍可修改或补充行动。';
      }catch(error){panel.status.textContent=error.message;}
    };
    if(locked()||receipt&&!saved){
      for(const button of panelRoot.querySelectorAll('button'))button.disabled=true;
      panel.status.textContent=receipt||saved?.结束?'已结算 · '+(receipt?.value||saved?.结果):'历史遭遇 · 仅供查阅';
    }else if(saved){
      // Only a genuine checkpoint can open the board without an explicit first click.
      await engage();
    }else if(contact.issue)panel.status.textContent=contact.issue;
  }
  return {
    setVisible(value){visible=value;board?.setVisible(value&&!locked());},
    destroy(){destroyed=true;board?.destroy();panel.destroy();}
  };
}

/* RP-Hub adapter. All private host access is isolated here; engine modules never call these APIs. */
import {HostBridge} from './bridge.js';
const clone=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
const unwrap=x=>{try{return x?.value??x;}catch{return x;}};
export class RPHubAdapter{
  constructor({win=window,templateName=null,namespace='generic-rpg'}={}){this.win=win;this.templateName=templateName;this.namespace=namespace;this._last=null;}
  host(){
    let w=this.win;
    for(let i=0;i<8;i++){
      try{
        const app=w.__vue_app__||w.document?.querySelector('#app')?.__vue_app__;
        const proxy=w.document?.querySelector("#app")?.__vue_app__?.aincradProxy||app?._instance?.proxy||app?._container?._vnode?.component?.proxy;
        if(proxy){const character=unwrap(proxy.currentCharacter);const templates=unwrap(character?.uiTemplates)||unwrap(proxy.currentUiTemplates)||[];const template=templates.find(t=>t&&(!this.templateName||t.name===this.templateName)&&t.enabled!==false&&(t.variableState||t.initialVariableState));return {w,p:proxy,character,templates,template};}
        if(w.parent===w)break;w=w.parent;
      }catch{break;}
    }
    return null;
  }
  getScope(){const h=this.host();if(!h)return {characterId:'unknown',branchId:'main',scopeId:'unknown::main'};const branch=unwrap(h.p.currentStoryBranch)?.id||'main';const scope=h.w.RPHubStoryBranches?.getStoryBranchScopeId?.(h.character?.uuid,branch)||`${h.character?.uuid||'character'}::${branch}`;return {characterId:h.character?.uuid||'character',branchId:branch,scopeId:scope};}
  isGenerating(){const h=this.host();if(!h)return false;const status=unwrap(h.p.uiTemplateUpdateStatus);return !!unwrap(h.p.isConversationBusy)||['running','pending'].includes(status?.state);}
  getDocument(){const h=this.host();return h?.w?.document||null;}
  receiptKey(){return 'aincrad.receipts.v3.'+this.getScope().scopeId}
  hasReceipt(e){
    if(!e?.id)return false
    const rows=JSON.parse((this.host()?.w||this.win).localStorage.getItem(this.receiptKey())||'[]')
    return rows.some(x=>x.id===e.id&&x.characterId===e.characterId&&x.type===e.type&&x.skillId===e.skillId&&x.questId===e.questId&&x.level===e.level&&x.worldStage===e.worldStage)
  }
  async readVariables(){const h=this.host();if(!h?.template)throw new Error('RP-Hub 变量模板尚未就绪');return clone(h.template.variableState||h.template.initialVariableState||{});}
  async patchVariables(patch){
    const h=this.host();if(!h)throw new Error('不在 RP-Hub 对话界面内');if(this.isGenerating())throw new Error('正文仍在生成，稍后再写入变量');
    const utils=h.w.RPHubUiTemplateUtils,t=h.template;if(!utils?.applyUiTemplateUpdateListToTemplate)throw new Error('RP-Hub UI Template 更新 API 不可用');
    // 角色档案是动态 ID 表。带既有档案的导入卡不能以某个旧成员冻结整个表的字段。
    const shape={...t,initialVariableState:{...t.initialVariableState,relationship_records:{},legacy_artifact_receipts:{}}}
    const updates=utils.normalizeUiTemplateUpdateList(utils.parseUiTemplateUpdates(JSON.stringify(patch),[shape]),[shape]);
    const turns=h.w.RPHubContextUtils?.buildConversationTurnSnapshot?.(unwrap(h.p.chatHistory)||[])?.turns?.length||0;
    const meta={turn:turns,source:'generic-rpg-ui'};
    // The classic host merges nested objects. Its updater cannot remove
    // stale fields when a weapon is swapped, or a slot/inventory key vanishes.
    // Stage only versioned full-map transfers, with one reversible log entry.
    const stamp=patch?.world_flags?.['loadout-version'];
    if(stamp&&stamp.event_id!==t.variableState?.world_flags?.['loadout-version']?.event_id){
      const version=Number(t.variableState?.world_flags?.['loadout-version']?.value||0);
      if(!Number.isSafeInteger(version)||stamp.value!==version+1||stamp.event_id!=='loadout-'+stamp.value)throw Error('配装版本已变更，请刷新。');
      const maps=['player_equipment','player_inventory','player_proficiency','world_flags'].filter(k=>Object.hasOwn(patch,k));
      const prior=clone(t.variableState||{}),draft={...t,variableState:{...prior},changeLog:[]};
      for(const k of maps)draft.variableState[k]=null;
      utils.applyUiTemplateUpdateListToTemplate(draft,updates,meta);
      const change=draft.changeLog[0];
      if(!change||maps.some(k=>!change.changes[k]||JSON.stringify(draft.variableState[k])!==JSON.stringify(patch[k])))throw Error('宿主未完整接受配装，未扣款。');
      for(const k of maps)change.changes[k].from=prior[k];
      t.variableState=draft.variableState;
      t.changeLog=[change,...(t.changeLog||[])].slice(0,50);
    }else utils.applyUiTemplateUpdateListToTemplate(t,updates,meta);
    // Keep a full baseline in the bounded host change log, matching the source bridge's rollback strategy.
    const log=t.changeLog||[];if(log.length&&!log.slice(0,10).some(x=>x.全量)){const first=log[0],full=Object.fromEntries(Object.keys(t.variableState||{}).map(k=>[k,{to:clone(t.variableState[k])}]));t.changeLog=[first,{id:(first.id||'')+'-snapshot',time:first.time,source:'generic-rpg-snapshot',model:'',turn:first.turn,changes:full,全量:true},...log.slice(1)].slice(0,50);}
    const scope=this.getScope().scopeId;t.runtimeByCharacter=t.runtimeByCharacter||{};t.runtimeByCharacter[scope]={variableState:clone(t.variableState),changeLog:clone(t.changeLog||[])};h.character.uiTemplates=[...(h.character.uiTemplates||[])];
    return true;
  }
  async insertIntoComposer(text){
    const h=this.host();if(!h)throw new Error('不在 RP-Hub 对话界面内');
    const doc=h.w.document||document;const ta=doc.querySelector('textarea[placeholder="输入消息..."]')||doc.querySelector('textarea');
    if(!ta||ta.disabled||ta.readOnly||!ta.getClientRects().length)throw new Error('当前输入框不可用');
    const old=ta.value||'';const lines=old.split('\n');if(lines.includes(text))return false;
    const view=ta.ownerDocument.defaultView,setter=Object.getOwnPropertyDescriptor(view.HTMLTextAreaElement.prototype,'value')?.set;if(setter)setter.call(ta,old?(old.replace(/\s*$/,'')+'\n'+text):text);else ta.value=old?(old+'\n'+text):text;
    ta.dispatchEvent(new view.Event('input',{bubbles:true}));ta.focus();return true;
  }
  async queueInteraction(text,{maxAttempts=90,interval=2000}={}){
    const h=this.host();if(!h)throw new Error('不在 RP-Hub 对话界面内');
    for(let attempt=0;attempt<=maxAttempts;attempt++){
      if(!this.isGenerating()){
        const old=String(unwrap(h.p.pendingCardInteraction)||''),next=old.includes(text)?old:old+text;
        if(typeof h.w.triggerSlash==='function')h.w.triggerSlash(next);else{const ref=h.p.pendingCardInteraction;if(ref&&typeof ref==='object'&&'value' in ref)ref.value=next;else h.p.pendingCardInteraction=next;}
        h.w.document?.querySelector('textarea')?.focus();return next;
      }
      if(attempt===maxAttempts)throw new Error('正文仍在生成，互动已超时，请稍后重试');
      await new Promise(resolve=>setTimeout(resolve,interval));
    }
  }
  async cancelQueuedInteraction(text){const h=this.host();if(!h)return false;const old=String(unwrap(h.p.pendingCardInteraction)||'');if(!old.includes(text))return false;const next=old.split(text).join('');if(next&&typeof h.w.triggerSlash==='function')h.w.triggerSlash(next);else{const ref=h.p.pendingCardInteraction;if(ref&&typeof ref==='object'&&'value' in ref)ref.value=next;else h.p.pendingCardInteraction=next;}return true;}
  resizeFrame(){try{this.win.parent?.updateHeight?.();}catch{}try{this.win.updateHeight?.();}catch{}}
  getLatestMessage(){const h=this.host();if(!h||this.isGenerating())return null;const chat=unwrap(h.p.chatHistory)||[];for(let i=chat.length-1;i>=0;i--){const m=chat[i];if(m.role==='user')continue;const body=String(m.content||m.mes||'');if(/\[状态行\]|【[^】]*[｜|][^】]*[｜|]/.test(body))return m;}return chat.filter(m=>m.role!=='user').at(-1)||null;}
  async exportBranchArchive(localData={}){
    const h=this.host();if(!h)throw new Error('不在 RP-Hub 对话界面内');if(this.isGenerating())throw new Error('正文仍在生成，写完再导出');
    const scope=this.getScope().scopeId,storage=h.w.RPHubStorage;let memories=[];try{memories=await storage?.getScopedStoredValue?.('classic_memories',scope)||[];}catch{}
    const chat=clone(unwrap(h.p.chatHistory)||[]).map(({uiTemplateBlocks,shouldAnimate,skipReveal,...m})=>m);
    return {type:'generic-rpg-branch',version:1,scope:this.getScope(),exportedAt:new Date().toISOString(),chat,variables:clone(h.template.variableState||{}),changeLog:clone(h.template.changeLog||[]),memories:clone(memories),local:clone(localData)};
  }
  async importBranchArchive(archive,storageNamespace){
    const h=this.host();if(!h)throw new Error('不在 RP-Hub 对话界面内');if(this.isGenerating())throw new Error('正文仍在生成，不能导入');
    if(archive?.type!=='generic-rpg-branch'||!Array.isArray(archive.chat)||!archive.variables||typeof archive.variables!=='object')throw new Error('存档类型或内容不正确');
    const storage=h.w.RPHubStorage;if(!storage)throw new Error('RP-Hub 存储 API 不可用');
    const scope=this.getScope().scopeId,t=h.template,ch=h.character;
    t.variableState=clone(archive.variables);t.changeLog=clone(archive.changeLog||[]);t.runtimeByCharacter=t.runtimeByCharacter||{};t.runtimeByCharacter[scope]={variableState:clone(t.variableState),changeLog:clone(t.changeLog)};
    const chat=clone(archive.chat);const last=[...chat].reverse().find(m=>m.role==='assistant');
    if(last&&h.w.RPHubUiTemplateUtils?.renderUiTemplateHtml)last.uiTemplateBlocks={top:[],bottom:(ch.uiTemplates||[]).filter(x=>x.enabled).map(x=>h.w.RPHubUiTemplateUtils.renderUiTemplateHtml(x))};
    await storage.setScopedStoredValue('chat',scope,chat,{clone:false});
    await storage.setStoredValue('characters',storage.unwrapForStorage(clone(unwrap(h.p.characters))),{clone:false});
    try{if(typeof storage.replaceMemoryScopeList==='function')await storage.replaceMemoryScopeList(scope,clone(archive.memories||[]));else await storage.setScopedStoredValue('classic_memories',scope,clone(archive.memories||[]),{clone:false});}catch{}
    storageNamespace?.restore?.(archive.local||{});
    const verify=(await storage.getStoredValue('characters'))?.find(c=>c.uuid===ch.uuid);if(!verify)throw new Error('写入校验失败');
    storage.setWritesPaused?.(true);h.w.location.reload();return true;
  }
}
export function createRPBridge(options={}){const adapter=new RPHubAdapter(options),scope=adapter.getScope();const namespace=options.namespace||`generic-rpg.${scope.characterId}.${scope.branchId}`;return new HostBridge({namespace,adapter});}
export default RPHubAdapter;

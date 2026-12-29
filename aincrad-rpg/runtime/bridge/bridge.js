/* Host-independent contract + namespaced local persistence. */
const variableTransactions=new Map();
export class NamespaceStorage{
  constructor(namespace='generic-rpg',storage=null){this.namespace=String(namespace).replace(/[^a-zA-Z0-9_.-]/g,'_');try{this.storage=storage||globalThis.localStorage||null;}catch{this.storage=null;}this.memory=new Map();}
  key(k){return `${this.namespace}.${k}`;}
  get(k,fallback=null){const key=this.key(k);try{const raw=this.storage?.getItem(key);if(raw!==null&&raw!==undefined)return JSON.parse(raw);}catch{}return this.memory.has(key)?structuredClone(this.memory.get(key)):fallback;}
  set(k,v){const key=this.key(k),copy=structuredClone(v);this.memory.set(key,copy);try{this.storage?.setItem(key,JSON.stringify(copy));return true;}catch{return false;}}
  remove(k){const key=this.key(k);this.memory.delete(key);try{this.storage?.removeItem(key);}catch{}}
  keys(){const out=new Set(this.memory.keys());try{for(let i=0;i<this.storage.length;i++){const k=this.storage.key(i);if(k?.startsWith(this.namespace+'.'))out.add(k);}}catch{}return [...out].map(k=>k.slice(this.namespace.length+1));}
  dump(){return Object.fromEntries(this.keys().map(k=>[k,this.get(k)]));}
  restore(data={}){for(const k of this.keys())this.remove(k);for(const [k,v] of Object.entries(data||{}))this.set(k,v);}
}
export class HostBridge{
  constructor({namespace='generic-rpg',adapter=null}={}){this.storage=new NamespaceStorage(namespace);this.adapter=adapter;}
  getScope(){return this.adapter?.getScope?.()||{characterId:'local',branchId:'main',scopeId:'local::main'};}
  readVariables(){if(!this.adapter?.readVariables)throw new Error('Host adapter 未配置 readVariables');return this.adapter.readVariables();}
  patchVariables(patch){if(!this.adapter?.patchVariables)throw new Error('Host adapter 未配置 patchVariables');return this.adapter.patchVariables(patch);}
  // 仅由宿主完成事务后的回调传入。事件来源不能来自正文解析器。
  recordCharacterEvent(event,authority){
    if(this.adapter?.host && (!authority||!this.adapter.consumeAuthority?.(authority,event)))return Promise.reject(Error('必须通过宿主已完成操作签发'))

    return this.transactVariables(async()=>{
      if(this.isGenerating?.())throw Error('等待正文生成完成')
      const e=structuredClone(event),v=await this.readVariables()
      const rel=v.relationship_records?.[e.characterId]
      const kinds={'战斗胜利':'battle','训练':'training','技能领悟':'progression','任务剧情':'story','关系确认':'relationship'}
      if(rel?.status==="permanent-death"||!rel||!Object.hasOwn(kinds,e.type)||e.source!==kinds[e.type]||e.confirmed!==true||
        e.simulation||e.copied||e.cancelled||e.test||e.replay||typeof e.id!=='string'||!e.id.trim())throw Error('无效凭证')
      const events=Array.isArray(v.player_events)?v.player_events:Object.values(v.player_events||{})
      if(events.some(x=>x.characterId===e.characterId&&x.id===e.id))return false
      const patch={player_events:[...events,e]}
      if(e.type==='技能领悟'){
        if(!e.skillId||!e.requirementsMet||!Number.isInteger(e.level)||!Number.isInteger(e.worldStage)||!e.evidenceIds?.length||
          !e.evidenceIds.every(id=>events.some(x=>x.id===id&&x.characterId===e.characterId&&x.confirmed&&!x.test&&!x.copied)))throw Error('缺少可追溯领悟证据')
      }
      if(e.type==='任务剧情'||e.type==='关系确认'){
        if(!Number.isFinite(Date.parse(e.at)))throw Error('缺少事件时间')
        const next=structuredClone(rel)
        if(e.type==='任务剧情'){
          if(!v.player_quests?.some(q=>q.id===e.questId&&q.status==='accepted'&&Date.parse(e.at)>=Date.parse(q.acceptedAt)))throw Error('任务未接取')
          ;(next.questEvents??={})[e.questId]={...e,eventId:e.id}
        }else{
          if(rel.status!=='lover'||!e.playerConfirmed||!e.partnerConfirmed||!e.ageCompatible)throw Error('未核实实际双方关系')
          Object.assign(next,{consentAt:e.at,consentEventId:e.id,mutualConsent:true,ageCompatible:true})
        }
        patch.relationship_records={...v.relationship_records,[e.characterId]:next}
      }
      await this.patchVariables(patch)
      const saved=await this.readVariables()
      if(!saved.player_events.some(x=>x.id===e.id&&x.characterId===e.characterId))throw Error('事件写入失败')
      this.adapter?.commitReceipt?.(e)
      return true
    })
  }
  transactVariables(callback){
    const key=`${this.storage.namespace}:${this.getScope().scopeId}`;
    const previous=variableTransactions.get(key)||Promise.resolve();
    const task=previous.catch(()=>{}).then(callback);
    variableTransactions.set(key,task);
    return task.finally(()=>{if(variableTransactions.get(key)===task)variableTransactions.delete(key);});
  }
  isGenerating(){return !!this.adapter?.isGenerating?.();}
  insertIntoComposer(text){if(!this.adapter?.insertIntoComposer)throw new Error('Host adapter 未配置输入框接口');return this.adapter.insertIntoComposer(text);}
  queueInteraction(text,options){return this.adapter?.queueInteraction?.(text,options)??this.insertIntoComposer(text);}
  cancelQueuedInteraction(text){return this.adapter?.cancelQueuedInteraction?.(text);}
  getDocument(){return this.adapter?.getDocument?.()||globalThis.document||null;}
  resizeFrame(){return this.adapter?.resizeFrame?.();}
  getLatestMessage(){return this.adapter?.getLatestMessage?.()||null;}
  exportBranchArchive(){return this.adapter?.exportBranchArchive?.(this.storage.dump());}
  importBranchArchive(archive){return this.adapter?.importBranchArchive?.(archive,this.storage);}
  subscribe(cb){return this.adapter?.subscribe?.(cb)||(()=>{});}
}
export function createBridge(options={}){return new HostBridge(options);}
export default HostBridge;

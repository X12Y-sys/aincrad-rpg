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

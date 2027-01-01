const tables=__PACK20__,loaded=new Map(),allies=new Map(),foes=new Map();
let preview=false,shadow,snapshots;
export async function dictionary(name){
 if(!Object.hasOwn(tables,name))throw Error('未知字典 '+name);
 if(!loaded.has(name))loaded.set(name,(async()=>{
   const z=Uint8Array.from(atob(tables[name]),s=>s.charCodeAt(0));
   return new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 })());
 return structuredClone(await loaded.get(name))
}
export function reset(){preview=false;allies.clear();foes.clear();shadow=null;snapshots=new Map()}
export function trial(){return preview}
export function isolate(v){preview=true;shadow=structuredClone(v);snapshots=new Map()}
export function ephemeral(bridge,readonly){
 const storage={...bridge.storage,get:(k,d)=>structuredClone(snapshots.get(k)??d),set:(k,v)=>{snapshots.set(k,structuredClone(v));return true},remove:k=>snapshots.delete(k)};
 const read=async()=>structuredClone(shadow);
 const patch=async obj=>{if(readonly())throw Error('只读');Object.assign(shadow,structuredClone(obj));return true};
 Object.assign(bridge,{readonly,storage,campaignStorage:storage,readVariables:read,patchVariables:patch,
   subscribe:()=>()=>{},insertIntoComposer:async()=>false,queueInteraction:async()=>false,cancelQueuedInteraction:async()=>false,
   transactVariables:async fn=>{const a=await fn(await read());if(a)await patch(a);return true}});
 if(bridge.adapter)Object.assign(bridge.adapter,{readVariables:read,patchVariables:patch,insertIntoComposer:async()=>false,queueInteraction:async()=>false,subscribe:()=>()=>{}});
 return bridge
}
export function ally(id,name,level){
 allies.set(id,{id,name,名称:name,combatEnabled:true,portraitId:'v20-standin',立绘ID:'v20-standin',combatProfile:{
   称号:'同行剑士',武器:'训练剑',basicAttackId:'basic-strike',技能ID:['starter-slash'],移动:3,element:'无',basicRange:1,
   等级:level,HP:110+level*12,MP:45+level*4,ATK:12+level*2,DEF:8+level,六维:{STR:7,DEX:6,AGI:6,VIT:7,INT:4,WIL:5}
 }})
}
export function foe(id,name,source){foes.set(id,{...structuredClone(source),id,name,名称:name,aliases:[],dropTable:[],drops:[]})}
export function augment(d){
 if(d.characters?.characters)for(const [id,a] of allies)d.characters.characters[id]=a;
 if(d.enemies?.biomeEnemies)for(const [id,a] of foes)d.enemies.biomeEnemies[id]=a;
 if(d.portraits?.portraits)for(const id of [...allies.keys(),'v20-standin'])d.portraits.portraits[id]={id,name:'同行者',src:placeholder,width:120,height:140,avatar:[0,0,1,1],eye:[.3,.2,.4,.15]};
}
export const placeholder='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="140" viewBox="0 0 120 140"><rect width="120" height="140" fill="#1a3447"/><circle cx="60" cy="47" r="26" fill="#9abaca"/><path d="M12 135 Q12 82 60 82T108 135" fill="#9abaca"/></svg>');

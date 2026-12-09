/* Generic always-on status template core: message parsing, idempotent ledgers, branch archive hooks and message actions. */
const list=x=>Array.isArray(x)?x:[];
const textOf=m=>typeof m==='string'?m:(m?.content||m?.mes||m?.text||'');
const clean=s=>String(s||'').replace(/```[\s\S]*?```/g,'').trim();
export function parseStatusLine(message){
  const source=clean(message);const lines=source.split(/\r?\n/);
  for(let i=lines.length-1;i>=0;i--){const line=lines[i].trim();
    let m=line.match(/^\[状态行\]\s*([^｜|\]]+)\s*[｜|]\s*([^｜|\]]+)\s*[｜|]\s*([^｜|\]]+)(?:\s*[｜|]\s*(.*?))?\s*\[\/状态行\]$/);
    if(m)return {stage:m[1].trim().replace(/^(?:世界)?阶段[：:]\s*/,''),date:m[2].trim().replace(/^日期[：:]\s*/,''),location:m[3].trim().replace(/^地点[：:]\s*/,''),people:(m[4]||'').replace(/^眼前[：:]\s*/,'').split(/[、，,]/).map(x=>x.trim()).filter(Boolean)};
    m=line.match(/^[【\[]\s*((?:世界)?阶段[^｜|】\]]*)\s*[｜|]\s*([^｜|】\]]+)\s*[｜|]\s*(?:地点[：:]\s*)?([^｜|】\]]+)(?:\s*[｜|]\s*眼前[：:]\s*(.*?))?\s*[】\]]$/);
    if(m)return {stage:m[1].trim().replace(/^(?:世界)?阶段[：:]\s*/,''),date:m[2].trim().replace(/^日期[：:]\s*/,''),location:m[3].trim().replace(/^地点[：:]\s*/,''),people:(m[4]||'').replace(/^眼前[：:]\s*/,'').split(/[、，,]/).map(x=>x.trim()).filter(Boolean)};
  }
  return null;
}
export function parseEventBlock(message){
  const source=clean(message);const m=source.match(/\[事件\]([\s\S]*?)\[\/事件\]/);if(!m)return [];
  const rows=[];for(const raw of m[1].split(/\r?\n/)){const line=raw.trim().replace(/^(?:[-*·•]|\d+[.、．])\s*/,'');if(!line)continue;
    const p=line.split(/[｜|：:]/);if(p.length<2)continue;const tagged=p[0].trim().match(/^(?:【(必至|重点|特殊)】)?(.+)$/);if(!tagged)continue;
    const name=tagged[2].trim(),tag=tagged[1];let status=p[1].trim();const note=p.slice(2).join('：').trim();
    if(['完成','已完成','结束','已结束','了结'].includes(status))status='完结';if(!['风声','听闻','进行中','完结'].includes(status))continue;
    rows.push({ name, status, note, ...(tag ? { tag } : {}) });}
  return rows;
}
export class LedgerManager{
  constructor(bridge,{prefix='ledger'}={}){this.bridge=bridge;this.storage=bridge.storage;this.prefix=prefix;}
  key(type){return `${this.prefix}.${type}`;}
  entries(type){return list(this.storage.get(this.key(type),[]));}
  record(type,{id=globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`,delta=0,payload={}}={}){
    const rows=this.entries(type);if(rows.some(x=>x.id===id))return false;rows.push({id,delta,payload,createdAt:new Date().toISOString(),claimed:false});this.storage.set(this.key(type),rows);return true;
  }
  async claim(type,{variableKey,apply=(value,row)=>value+Number(row.delta||0)}={}){
    const rows=this.entries(type),pending=rows.filter(x=>!x.claimed);if(!pending.length)return {claimed:0};
    const variables=await this.bridge.readVariables();let value=variables[variableKey]??0;for(const row of pending)value=apply(value,row);
    await this.bridge.patchVariables({[variableKey]:value});const verify=await this.bridge.readVariables();if(JSON.stringify(verify[variableKey])!==JSON.stringify(value))throw new Error(`Ledger commit verification failed for ${variableKey}`);
    const ids=new Set(pending.map(x=>x.id));this.storage.set(this.key(type),rows.map(x=>ids.has(x.id)?{...x,claimed:true,claimedAt:new Date().toISOString()}:x));
    return {claimed:pending.length,value};
  }
}
export class StatusPanelCore{
  constructor({bridge,namespace='generic-rpg'}={}){this.bridge=bridge;this.ledger=new LedgerManager(bridge);this.namespace=namespace;}
  async syncMessage(message){
    const body=textOf(message),status=parseStatusLine(body),events=parseEventBlock(body);if(!status&&!events.length)return {changed:false};
    const current=await this.bridge.readVariables(),patch={};
    if(status){
      const next={world_stage:status.stage,scene_date:status.date,scene_location:status.location,scene_people:status.people};
      const floor=body.match(/^〔AINCRAD-OPEN:(F(?:0[1-9]|[1-9][0-9]|100))〕[ \t]*$/m)?.[1];
      const n=Number(floor?.slice(1));
      const previous=Number(String(current.highest_open_floor||'F01').slice(1));
      const stage=n<=10?'阶段一':n<=30?'阶段二':n<=50?'阶段三':n<=70?'阶段四':'阶段五';
      if(floor&&n>=previous&&status.stage===stage)next.highest_open_floor=floor;
      for(const [k,v] of Object.entries(next))if(JSON.stringify(current[k])!==JSON.stringify(v))patch[k]=v;
    }
    if(events.length){const history={...(current.event_records||{})};let changed=false;for(const ev of events){const key=ev.name,old=history[key]||{};if(ev.status==='完结'){if(old.status!=='完结'){history[key]={...old,name:key,status:'完结',note:ev.note,completedAt:status?.date||current.scene_date||new Date().toISOString(),location:status?.location||current.scene_location||''};changed=true;}}else{const stage=status?.stage||current.world_stage||'';const protectedState=old.stage===stage&&(old.accepted&&ev.status==='风声'||old.status==='放下');const nextStatus=protectedState?(old.accepted?'听闻':'放下'):ev.status;if(old.status!=='完结'&&(old.status!==nextStatus||old.note!==ev.note||old.stage!==stage)){history[key]={...old,...ev,status:nextStatus,stage,updatedAt:status?.date||current.scene_date||''};changed=true;}}}if(changed)patch.event_records=history;}
    if(!Object.keys(patch).length)return {changed:false};await this.bridge.patchVariables(patch);return {changed:true,patch};
  }
  async syncLatest(){if(this.bridge.isGenerating())return {changed:false,reason:'generating'};const m=this.bridge.getLatestMessage();const result=m?await this.syncMessage(m):{changed:false,reason:'no-latest-message'};await this.claimPendingLedgers();return result;}
  async exportBranch(){return this.bridge.exportBranchArchive();}
  async importBranch(archive){return this.bridge.importBranchArchive(archive);}
  async claimExperience(){return this.ledger.claim('experience',{variableKey:'player_experience'});}
  async claimProficiency(){return this.ledger.claim('proficiency',{variableKey:'player_proficiency',apply:(value,row)=>({...value,[row.payload.root]:(value?.[row.payload.root]||0)+Number(row.delta||0)})});}
  async claimResources(){return this.ledger.claim('resources',{variableKey:'player_resources',apply:(value,row)=>({...value,[row.payload.resource]:Math.max(0,Number(value?.[row.payload.resource]||0)+Number(row.delta||0))})});}
  async claimPendingLedgers(){if(this.bridge.isGenerating())return {skipped:true};const results={};for(const [name,fn] of [['experience',()=>this.claimExperience()],['proficiency',()=>this.claimProficiency()],['resources',()=>this.claimResources()]]){try{results[name]=await fn();}catch(e){results[name]={error:e.message};}}return results;}
}
function latestMessageRoot(root,doc){const msg=root?.closest?.('.markdown-body')||root;const all=[...(doc||root?.ownerDocument||document).querySelectorAll('.markdown-body:has(.generic-prose-seed)')];return !all.length||msg===all.at(-1);}
export class ChoiceController{
  constructor({bridge,root=null}={}){this.bridge=bridge;this.root=root||bridge?.getDocument?.()||document;this.handler=e=>this.onClick(e);this.root.addEventListener('click',this.handler);}
  async onClick(e){const button=e.target.closest?.('[data-choice]');if(!button)return;const note=button.closest('.gr-choices')?.querySelector('.gr-choice-note');if(!latestMessageRoot(button,this.root)){if(note)note.textContent='这是较早一轮的选项，请使用最新一轮的建议。';return;}
    const value=button.dataset.choice?.trim();if(!value)return;try{await this.bridge.insertIntoComposer(value);if(note)note.textContent='已放入输入框，可以修改后发送。';button.classList.add('is-selected');}catch(err){if(note)note.textContent=err.message||'当前输入框不可用';}}
  destroy(){this.root.removeEventListener('click',this.handler);}
}
export class EventController{
  constructor({bridge,root=null}={}){this.bridge=bridge;this.root=root||bridge?.getDocument?.()||document;this.handler=e=>this.onClick(e);this.root.addEventListener('click',this.handler);}
  async onClick(e){const button=e.target.closest?.('[data-event-action]');if(!button)return;if(!latestMessageRoot(button,this.root))return;const row=button.closest('[data-event-name]'),name=row?.dataset.eventName;if(!name)return;const action=button.dataset.eventAction,phrase=`（接下「${name}」）`;try{
    const vars=await this.bridge.readVariables(),records={...(vars.event_records||{})},old=records[name]||{name,status:row.dataset.eventStatus||'风声'};
    if(action==='take'){if(row.dataset.eventStatus!=='风声')return;await this.bridge.queueInteraction(phrase);records[name]={...old,status:'听闻',accepted:true,stage:vars.world_stage||''};row.dataset.eventStatus='听闻';}
    else{if(!['风声','听闻'].includes(row.dataset.eventStatus))return;await this.bridge.cancelQueuedInteraction?.(phrase);records[name]={...old,status:'放下',stage:vars.world_stage||'',droppedAt:new Date().toISOString()};row.dataset.eventStatus='放下';}
    await this.bridge.patchVariables({event_records:records});row.classList.toggle('is-muted',action==='drop');const note=row.querySelector('.gr-event-note');if(note)note.textContent=action==='take'?'Queued for the next reply.':'Marked as dropped.';
  }catch(err){const note=row.querySelector('.gr-event-note');if(note)note.textContent=err.message||'Interaction failed';}}
  destroy(){this.root.removeEventListener('click',this.handler);}
}
export function attachReadingSurface(messageRoot){if(!messageRoot||messageRoot.querySelector('.generic-prose-seed'))return false;const marker=document.createElement('hr');marker.className='generic-prose-seed';marker.setAttribute('aria-hidden','true');messageRoot.prepend(marker);return true;}
export async function downloadBranchArchive(core){const archive=await core.exportBranch(),blob=new Blob([JSON.stringify(archive,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`generic-rpg-${archive.scope?.branchId||'branch'}-${Date.now()}.json`;a.click();URL.revokeObjectURL(url);}
export default StatusPanelCore;

export async function importBranchArchiveFile(file,core){const raw=await file.text();let archive;try{archive=JSON.parse(raw);}catch{throw new Error('Archive file is not valid JSON');}return core.importBranch(archive);}
export function installArchiveControls(root,core){
  if(!root||root.querySelector?.('.gr-archive-tools'))return null;
  const bar=document.createElement('div');bar.className='gr-archive-tools';
  const exportButton=document.createElement('button');exportButton.type='button';exportButton.textContent='Export branch archive';
  const importButton=document.createElement('button');importButton.type='button';importButton.textContent='Import branch archive';
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.hidden=true;
  const note=document.createElement('small');note.setAttribute('role','status');
  exportButton.addEventListener('click',async()=>{try{await downloadBranchArchive(core);note.textContent='Archive exported.';}catch(e){note.textContent=e.message||'Export failed';}});
  importButton.addEventListener('click',()=>input.click());
  input.addEventListener('change',async()=>{const file=input.files?.[0];if(!file)return;try{await importBranchArchiveFile(file,core);note.textContent='Archive imported. The host may reload the conversation.';}catch(e){note.textContent=e.message||'Import failed';}finally{input.value='';}});
  bar.append(exportButton,importButton,input,note);root.append(bar);return bar;
}

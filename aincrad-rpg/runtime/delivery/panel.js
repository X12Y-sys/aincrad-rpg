import * as module from '../aincrad/static-panel.js';
import {install,summary,modules} from './common.js';
export async function mountPanel(o){
o.notice??=document.createElement('div');if(typeof o.readonly!=='function'){const locked=!!o.readonly;o.readonly=()=>locked}
 const dispose=install(o);
 const {root:AINCRAD_root,kind:AINCRAD_kind,notice:AINCRAD_notice,readonly:AINCRAD_history,frame:AINCRAD_frame,resize:AINCRAD_updateHeight}=o;
 const AINCRAD_payload={value:JSON.stringify(o.payload)},AINCRAD_reload=document.getElementById('aincrad-retry'),AINCRAD_getHost=()=>({proxy:o.host,view:parent}),AINCRAD_host=parent,AINCRAD_message=()=>o.row,AINCRAD_messageKey=()=>o.messageKey,AINCRAD_finishMount=x=>x;
 let AINCRAD_mounted, AINCRAD_loading=false, AINCRAD_folded=false, AINCRAD_isBattle=false,av13ShopChoice=false;
 if(o.readonly())return summary(o,'历史记录 · 只读',[o.payload.title||o.payload.标题||({shop:'商店',quest:'委托板',generic:'交互记录'})[o.kind], '旧消息不提交申请、不修改存档。'].join(' · '));
 const error15=(e,kind)=>pause15(kind+' · 待核对',e.message||'请核对当前地点与编号。');
 const AV7=(()=>{
 const tags='战斗建立|战斗续行|遭遇建立|商店|委托板|交互面板|技能生成|技能领悟|装备生成|物品获得|升级|战斗回报|换装|换装记录|本轮核对|状态行|选择|事件|交易回执|楼层线索|情报记录|任务通知|永久减员|变量更新|变量块|思考|思维链';
 const safe=o=>o&&typeof o==='object'&&!Array.isArray(o);
 const entity=s=>String(s).replace(/&(amp|lt|gt|quot|apos|nbsp|#(?:[0-9]{1,6}|x[a-f\d]{1,6}));/gi,(v,key)=>{
   if(key[0]!=='#')return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '})[key.toLowerCase()]??v;
   const n=key[1].toLowerCase()==='x'?parseInt(key.slice(2),16):Number(key.slice(1));
   return n>=32&&n<=0x10ffff&&!(n>=55296&&n<=57343)?String.fromCodePoint(n):v;
 });
 const trim=s=>String(s||'').trim().replace(/^(?:\x60{3,5}|~{3,5})(?:json|text|jsonc|javascript|md)?\s*/i,'').replace(/\s*(?:\x60{3,5}|~{3,5})$/,'').trim().replace(/^\uFEFF/,'');
 function decode(raw){
   let i=0,nodes=0,separators=0;const s=trim(raw);
   if(!s||s.length>120000)throw Error('数据长度不合适');
   const fail=()=>{throw Error('记录不完整')};
   const next=()=>{while(i<s.length&&/[\s\u200b]/.test(s[i]))++i;return s[i]||''};
   function string(){
     const start=i,c=s[i++],end=c==='“'?'”':c;
     if(c!=='"'&&c!=='“'&&c!=='＂')fail();
     while(i<s.length){
       const ch=s[i++];if(ch==='\\'){i++;continue}
       if(ch===end)return JSON.parse('"'+s.slice(start+1,i-1)+'"');
     }fail();
   }
   function visit(d){
     if(++nodes>5000||d>20)fail();
     const c=next();
     if(c==='“'||c==='"'||c==='＂')return string();
     if(c==='{'||c==='｛'||c==='['||c==='［'){
       const arr=c==='['||c==='［',end=arr?']］':'}｝',o=arr?[]:{};i++;
       while(i<s.length){
         const k=next();if(!k)fail();
         if(end.includes(k)){i++;return o}
         if(arr)o.push(visit(d+1));
         else{
           const key=string();
           if(['__proto__','constructor','prototype'].includes(key)||Object.hasOwn(o,key)||key.length>120)fail();
           if(!/[:：]/.test(next()))fail();i++;o[key]=visit(d+1);
         }
         const sep=next();if(sep&&end.includes(sep)){i++;return o}
         if(!/[,，]/.test(sep)){
           // RP-Hub's style filter can remove the comma between separately quoted fragments.
           if(++separators>64||!/[\x22“＂]/.test(sep)||!/[\x22”＂]\s*$/.test(s.slice(Math.max(0,i-10),i)))fail();
           continue;
         }i++;
       }fail();
     }
     const word=/^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(s.slice(i,i+64));
     if(!word)fail();i+=word[0].length;
     const v=JSON.parse(word[0]);if(typeof v==='number'&&!Number.isFinite(v))fail();return v;
   }
   let out=visit(0);
   if(next()){
     if(!safe(out))fail();
     out=[out];while(next()){if(/[,，]/.test(next()))i++;if(!/[{｛]/.test(next())||out.length>=12)fail();out.push(visit(0))}
   }
   return out;
 }
 function parse(raw){
   let s=trim(raw);
   for(let n=0;n<3;n++){
     try{return decode(s)}catch{}
     let t=entity(s);if(t===s)break;s=t;
   }
   return null;
 }
 const alias={
   物品获得:{eventId:'event_id',事件编号:'event_id',itemId:'item_id',物品编号:'item_id',数量:'quantity',持有者:'owner',来源:'source',证据:'evidence',物品名:'item_name'},
   换装:{character_id:'characterId',角色ID:'characterId',角色编号:'characterId',角色名:'name',角色:'name',outfit_state:'outfitState',形态:'outfitState',换装状态:'outfitState',地点:'location',证据:'evidence',正文依据:'evidence',衣物:'items'},
   技能生成:{studyId:'研习编号',owner:'持有者',evidence:'取得经过',skill:'技能'},
   楼层线索:{eventId:'event_id',楼层:'floor',来源:'source',地点:'location',时间:'time',目标:'objective',证据:'evidence',线索:'claim',更正:'correctionOf',已验证:'verified'},
   交易回执:{eventId:'event_id',交易编号:'event_id',数量:'quantity',金额:'amount',余额:'balance',物品名:'item_name'}
 };
 function rows(raw,tag){
   let x=parse(raw);if(!x)return [];
   if(safe(x)&&Object.keys(x).length===1)x=x.receipts??x.回执??x.records??(tag==='换装'?x.outfits:null)??x;
   let a=Array.isArray(x)?x:[x];if(a.length>12||!a.every(safe))return [];
   const result=[];
   for(const obj of a){
     const r={};for(const [k,v]of Object.entries(obj)){
       const t=Object.hasOwn(alias[tag]||{},k)?alias[tag][k]:k;
       if(Object.hasOwn(r,t))return [];r[t]=v;
     }
     if(tag==='物品获得'&&typeof r.quantity==='string'&&/^[1-9]\d?$/.test(r.quantity))r.quantity=Number(r.quantity);
     result.push(r);
   }return result;
 }
 const clean=s=>String(s||'').replace(/\[(?=[ \t　]*[\/／]?[ \t　]*(?:战斗建立|战斗续行|遭遇建立|商店|委托板|交互面板|技能生成|装备生成|物品获得|升级|战斗回报|换装|本轮核对|选择|事件|技能领悟|换装记录|楼层线索|任务通知|交易回执|状态行|情报记录|系统公告|游戏系统提示|系统提示|永久减员|私信|远程通讯|好友申请|队伍通讯|公会通讯|组队邀请|楼层解放|公开存档|维护视图|一致性检查|游戏系统消息|系统消息|事件跟进|线索推进|事件完结|角色状态)[ \t　]*[\]】］])(?<=[：:,，\[][\s\u200b]{0,40}"(?:[^"\\\r\n]|\\[^\r\n]){0,4096})/g,'\\u005b').replace(/【(?=[ \t　]*[\/／]?[ \t　]*(?:战斗建立|战斗续行|遭遇建立|商店|委托板|交互面板|技能生成|装备生成|物品获得|升级|战斗回报|换装|本轮核对|选择|事件|技能领悟|换装记录|楼层线索|任务通知|交易回执|状态行|情报记录|系统公告|游戏系统提示|系统提示|永久减员|私信|远程通讯|好友申请|队伍通讯|公会通讯|组队邀请|楼层解放|公开存档|维护视图|一致性检查|游戏系统消息|系统消息|事件跟进|线索推进|事件完结|角色状态)[ \t　]*[\]】］])(?<=[：:,，\[][\s\u200b]{0,40}"(?:[^"\\\r\n]|\\[^\r\n]){0,4096})/g,'\\u3010').replace(/［(?=[ \t　]*[\/／]?[ \t　]*(?:战斗建立|战斗续行|遭遇建立|商店|委托板|交互面板|技能生成|装备生成|物品获得|升级|战斗回报|换装|本轮核对|选择|事件|技能领悟|换装记录|楼层线索|任务通知|交易回执|状态行|情报记录|系统公告|游戏系统提示|系统提示|永久减员|私信|远程通讯|好友申请|队伍通讯|公会通讯|组队邀请|楼层解放|公开存档|维护视图|一致性检查|游戏系统消息|系统消息|事件跟进|线索推进|事件完结|角色状态)[ \t　]*[\]】］])(?<=[：:,，\[][\s\u200b]{0,40}"(?:[^"\\\r\n]|\\[^\r\n]){0,4096})/g,'\\uff3b').replace(/^[ \t　]*(?:#{1,6}[ \t]+)?(?:\*\*|__)?[ \t　]*(?:[\[【［<＜〔][ \t　]*(?:游戏系统提示|系统提示|游戏系统消息|系统消息)[ \t　]*[：:][ \t　]*([^\r\n【】\[\]［］〔〕<>＜＞]{1,500}?)[ \t　]*[\]】］>＞〕](?:\*\*|__)?|(?:[\[【［<＜〔][ \t　]*(?:游戏系统提示|系统提示|游戏系统消息|系统消息)[ \t　]*[\]】］>＞〕]|(?:游戏系统提示|系统提示|游戏系统消息|系统消息))[ \t　]*(?:\*\*|__)?[ \t　]*[：:][ \t　]*(?:\*\*|__)?[ \t　]*([^\r\n\[\]<>]{1,500}?)(?:\*\*|__)?)[ \t　]*(?=\r?$)|^[ \t　]*(?:#{1,6}[ \t]+)?(?:\*\*|__)?[ \t　]*[【［〔](?:游戏系统提示|系统提示|游戏系统消息|系统消息)[】］〕](?:\*\*|__)?[ \t　]*(?![:：])([^\r\n<>\[\]【】［］〔〕{}｛｝\x60]{1,500}?[。！!？?])(?:\*\*|__)?[ \t　]*(?=\r?$)(?![^\[【［〔<＜]*[\[【［〔<＜]\s*[／\/]\s*(?:游戏系统提示|系统提示|游戏系统消息|系统消息)[\]】］〕>＞])/gm,'\n').replace(/[\[【［<＜〔][ \t　]*([\/／]?)[ \t　]*(?:游戏系统提示|系统提示|游戏系统消息|系统消息)[ \t　]*[\]】］>＞〕]/g,'[$$1游戏系统提示]').replace(/\[游戏系统提示\][\s\S]*?(?:\[[\/／]游戏系统提示\]|(?=^[ \t]*\[游戏系统提示\])|(?![\s\S]))/gm,'\n').replace(/<(think(?:ing)?|cot|reasoning|ui_template_updates|variable_update|script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'').replace(/^[ \t]*[\[【［](思考|思维链|变量块|变量更新)[\]】］][\s\S]*?[\[【［][\/／]\1[\]】］]/gm,'');
 const tagName=t=>t==='换装记录'?'换装':t==='技能领悟'?'技能生成':t;
 const blocks=()=>new RegExp('[\\[【［]('+tags+')[\\]】］]([\\s\\S]*?)[\\[【［][\\/／]\\1[\\]】］]','g');
 const entries=(s,tag)=>[...clean(s).matchAll(blocks())].filter(m=>tagName(m[1])===tag).flatMap(m=>rows(m[2],tag));
 const prose=s=>entity(clean(s).replace(blocks(),'\n').replace(/(?:\x60{3}|~{3})[^\n]*\n[\s\S]*?(?:\x60{3}|~{3})/g,'').replace(/^[ \t]*[\[【［](远程通讯|私信|队伍通讯|公会通讯|系统公告|公开存档|维护视图|一致性检查)[\]】］][\s\S]*?[\[【［][\/／]\1[\]】］]/gm,'').replace(/^[ \t]*[〔{]AINCRAD-[^\n]+/gm,'').replace(/<[^<>\n]{0,1200}>/g,'')).trim();
 const plain=s=>typeof s==='string'&&!!s.trim()&&s.length<=600&&!/[<>]/.test(s);
 const state=s=>{let m=[...clean(s).matchAll(/[\[【［]状态行[\]】］]\s*(阶段[一二三四五])\s*[|｜]([^|｜\n]+)[|｜]\s*(F(?:0[1-9]|[1-9]\d|100)[^|｜\n]*)[|｜]([^\[【［\n]*)[\[【［][\/／]状态行[\]】］]/g)].at(-1);return m?m.slice(1).map(s=>s.trim()):[]};
 const stable=x=>JSON.stringify(x,(k,v)=>safe(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 return {parse,rows,entries,entity,plain,safe,prose,clean,stable,state,tagName};
})();

function av12Visible(raw){
 return String(raw||'').replace(/&(?:amp;)?lt;(think|thinking|cot|reasoning|ui_template_updates|variable_update)\b[^\r\n]{0,150}?&(?:amp;)?gt;[\s\S]*?&(?:amp;)?lt;\/\1\s*&(?:amp;)?gt;/gi,'').replace(/[\[【［]\s*(思考|思维链|推理过程|变量块|变量更新)\s*[\]】］][\s\S]*?[\[【［]\s*[\/／]\1\s*[\]】］]/g,'');
}
function av12Panel(){
 const shop=AINCRAD_kind==='shop',key=shop?'f01-start-town-system-shop':'f01-start-town-board';
 const {proxy}=AINCRAD_getHost(),log=proxy.chatHistory?.value??proxy.chatHistory,idx=Number(AINCRAD_message()?.dataset.chatIndex);
 const raw=AV7.clean(av12Visible(log?.[idx]?.role==='assistant'?log[idx].content:'')),[,,loc,people]=AV7.state(raw);
 const saved=proxy.currentCharacter?.uiTemplates?.find(t=>t.enabled!==false&&String(t.htmlTemplate||'').includes('ART_ROSTER'))?.variableState?.scene_location;
 const location=String(loc||saved||'').trim();
 const text=AINCRAD_payload.value.trim(),norm=t=>String(t).normalize('NFKC').trim().replace(/[\s*_\-·.]/g,'').toLowerCase();
 const refuse=()=>{throw Error(shop?'无法确认当前商家。请在店内核对店名与店主。':'无法确认当前委托板。请在板前核对地点与发布方。')};
 if(!raw||text.length>120000||/(?:__proto__|constructor|prototype)/i.test(text))refuse();
 const panels=[...raw.matchAll(/[\[【［](商店|委托板)[\]】］]([\s\S]*?)[\[【［][\/／]\1[\]】］]/g)];
 const same=panels.filter(x=>x[1]===(shop?'商店':'委托板'));
 const peers=[...AINCRAD_message().querySelectorAll('iframe')].filter(f=>f.srcdoc?.includes('id="aincrad-payload" data-kind="'+AINCRAD_kind+'"'));
 const hit=(same.length===1?same[0]:same[peers.indexOf(AINCRAD_frame)])||same.find(m=>AV7.entity(m[2].trim())===text);
 const index=panels.indexOf(hit),prev=panels[index-1];
 const before=hit?AV7.prose(raw.slice(prev?prev.index+prev[0].length:0,hit.index)).slice(-1050):'';
 const after=hit?AV7.prose(raw.slice(hit.index+hit[0].length,panels[index+1]?.index)).slice(0,95):'';
 const clean=t=>t.replace(/『[^』]*』|“[^”]*”|「(?!起始之街系统(?:道具)?店」)[^」]*」|"[^"]*"/g,'').replace(/[*_]/g,'');
 const scene=clean(before),first=clean(after).split(/[。！？\n]/)[0];
 const view={location,people:people?.split(/[、,，]/).map(x=>x.trim()),prose:scene};
 const result=obj=>({payload:JSON.stringify(obj),view});
 const tags=shop?['shop','store','商店']:['board','questBoard','委托板'];
 const keys=shop?['id','shopId','shop_id','storeId','商店ID','商店编号']:['id','boardId','board_id','questBoardId','委托板ID','委托板编号'];
 const canon=t=>typeof t==="string"&&[key,...(shop?['f01-start-town-shop','f01-start-town-item-shop','f01-start-town-system-item-shop','起始之街系统道具店','起始之街系统商店','第一层·起始之街系统商店']:['f01-start-town-quest-board','起始之街协作站委托板','起始之街委托板','协作站委托板'])].some(x=>norm(t)===norm(x));
 let x=AV7.parse(text);
 if(Array.isArray(x)&&x.length===1&&AV7.safe(x[0])&&keys.some(k=>canon(x[0][k])))x=x[0];
 if(AV7.safe(x)&&Object.keys(x).length===1&&tags.includes(Object.keys(x)[0])&&AV7.safe(Object.values(x)[0]))x=Object.values(x)[0];
 const ids=AV7.safe(x)?keys.filter(k=>Object.hasOwn(x,k)).map(k=>x[k]):[];
 const privateData=/(?:玩家\s*(?:NPC|摊|商店|店铺|委托)|个人委托|私有|私人委托|角色专属|personal|player|stall|property|owner[_-]?id|character[_-]?id|contract[_-]?id|market[_-]?id|issuer[_-]?id|摊主|小摊)/i.test(text);
 if(AV7.safe(x)&&x.scope==='personal'&&!shop)return result(x);
 const stop=/(?:打算|计划|准备|想去|尚未|还没|未到|听说|如果|明天|离开|并未|没有|没去|不去|假设|远处的|路过|并非|不是|回忆|想象|转述|拒绝).{0,32}(?:店|协作站|委托板|公告栏|木板|柜台|橱窗)|(?:店|协作站|委托板|公告栏).{0,12}(?:已关门|还没到|并未开放|已经离开|尚未到)/;
 const blocked=stop.test(scene)||/(?:玩家(?:经营|开设|开办|的摊位)|玩家NPC(?:的|经营)|(?:前往|来到|走到|抵达|站在).{0,16}(?:玩家摊|私人店|小摊)|私下委托)/i.test(scene);
 const inTown=/起始之街|起始城镇|起始之城|中央广场|商业街|旅店街|北门|西街|东街|协作站/.test(location+scene);
 const atBoard=/(?:来到|到了|抵达|查看|走到|挤到|来到了|站到|挤进|翻看|站在|读到|走近|走进|走向|朝|奔向|前往|看向|望向|盯着|浏览|扫过|落在|落在了|抬眼看向).{0,36}(?:协作站|委托板|委托栏|公告栏|公告板|木板|大板)|(?:协作站|委托板|委托栏|公告栏|公告板|木板|大板).{0,18}(?:前|上|旁|边|走去|贴着|钉着|挂着|列着|写着|羊皮纸)/.test(scene)||
  /协作站|委托板|委托栏|公告栏|公告板/.test(location)||/(?:挤到前排|看向|走到|站在|落在).{0,35}(?:木板|大板)/.test(scene)&&/(?:站在板前|板前|委托板前|板面上|纸条)/.test(first);
 const atShop=/(?:来到|抵达|走到|进了|站在|进入|走进|来到|柜台前|橱窗前|柜台后|店内|货架上|店员|店里|价目牌)/.test(scene);
 const sysShop=/(?:起始之街系统(?:道具)?店|起始之街系统商店|系统直营.{0,18}(?:店|商铺)|系统(?:NPC|道具店|商店).{0,30}(?:固定价|明码标价|死价|价目牌|店员|统一价))/i.test(scene+location);
 const f01=/^F01(?:\b|[\s·\u4e00-\u9fff])/.test(location)&&!/(?:F(?:0[2-9]|[1-9]\d|100)\b|野外|迷宫区)/i.test(location);
 const onsite=Boolean(hit)&&f01&&inTown&&!blocked&&(shop?atShop&&sysShop:atBoard);
 if(onsite&&!shop&&!/(?:委托板|委托大厅|协作站|任务大厅|委托栏|公告栏)/.test(location))view.location=location+' · 委托板前';
 if(ids.length&&ids.every(canon)&&!privateData){
   if(!f01||blocked||ids.some(t=>t!==key)&&!onsite)refuse();
   const out={id:key};
   if(shop)out.shopType='system';
   const lists=shop?['items','itemIds','item_ids','商品']:['quests','questIds','quest_ids','委托'];
   if(lists.filter(k=>Object.hasOwn(x,k)).length>1)refuse();
   const list=lists.find(k=>Object.hasOwn(x,k));
   if(list){
     if(!Array.isArray(x[list]))refuse();
     out[shop?'itemIds':'questIds']=x[list].map(r=>typeof r==='string'?r:r?.id??(shop?(r?.itemId??r?.item_id):(r?.questId??r?.quest_id))).filter(s=>typeof s==='string'&&/^[a-zA-Z0-9._:-]{1,90}$$/.test(s));
   }
   if(shop&&x.currency&&!/^(?:col|柯尔)$$/i.test(x.currency))refuse();
   if(shop&&[x.shopType,x.issuerType,x.npcType].some(v=>v&&!/^(?:system|system[-_ ]?npc|系统(?:NPC|直营)?)$$/i.test(v)))refuse();
   return result(out);
 }
 if(ids.length){
   if(ids.some(canon))refuse();
   if(shop&&ids.length===1&&typeof ids[0]==='string')return result({...x,id:ids[0]});
   return result(x);
 }
 const vendorEvidence=shop&&Boolean(hit)&&f01&&inTown&&!blocked&&!privateData&&/(?:系统商人|系统商贩|系统店员|系统NPC商人|系统(?:商人|商贩)NPC)/i.test(scene)&&/(?:推车|铃铛|柜台|货架|商品价目|价目牌|货品|明码标价)/.test(scene)&&/(?:走上前|来到|抵达|走到|靠近|站在|柜台前|橱窗前|店员|点(?:了|上|一下|轻轻一点)|触碰|敲|查看)/.test(scene);
 if(privateData||(!onsite&&!vendorEvidence))refuse();
 if(!onsite&&vendorEvidence&&!av13ShopChoice){const e=Error('已看到系统商人，但尚未确认是登记商店。');e.code='AV13_SHOP_CHOICE';throw e;}
 if(!onsite&&vendorEvidence&&av13ShopChoice){if(AV7.safe(x)&&(x.currency&&!/^(?:col|柯尔)$/i.test(x.currency)||[x.shopType,x.issuerType,x.npcType,x.scope].some(v=>v&&!/^(?:public|system|system[-_ ]?npc|系统(?:NPC|直营)?)$/i.test(v))))refuse();return result({id:key,shopType:'system'});}
 const suspect=[...text.normalize('NFKC').matchAll(/(?:^|\{)\s*["“']?(?:id|shop_?id|board_?id|商店ID|委托板ID)["”']?\s*:\s*["“']?([^"”',}\s]+)/gi)];
 if(!AV7.safe(x)&&!Array.isArray(x)&&suspect.length&&!canon(suspect[0][1])&&!/^\s*\[/.test(text))refuse();
 if(AV7.safe(x)&&x.currency&&!/^(?:col|柯尔)$$/i.test(x.currency))refuse();
 if(AV7.safe(x)&&['shopId','shop_id','boardId','board_id','shopType','issuerType','npcType','scope'].some(k=>x[k]&&!/^(?:public|system|system[-_ ]?npc|系统(?:NPC|直营)?)$$/i.test(x[k])))refuse();
 if(Array.isArray(x)&&x.some(o=>AV7.safe(o)&&['shopId','shop_id','boardId','board_id','shopType','issuerType','npcType','scope'].some(k=>Object.hasOwn(o,k))))refuse();
 const out=shop?{id:key,shopType:'system'}:{id:key};
 const list=Array.isArray(x)?x:shop?(x?.items??x?.itemIds??x?.item_ids):(x?.quests??x?.questIds??x?.quest_ids);
 if(Array.isArray(list)){
   const values=list.map(v=>typeof v==='string'?v:v?.id??(shop?(v?.itemId??v?.item_id):(v?.questId??v?.quest_id)));
   const ids=values.filter(v=>typeof v==='string'&&/^[a-zA-Z0-9._:-]{1,90}$$/.test(v));
   if(ids.length||list.length===0)out[shop?'itemIds':'questIds']=ids;
 }
 return result(out);
}



function AV14_parseRawPayload(rawText, isShop) {
  const unwrap = (val) => {
    if (!val) return null;
    if (Array.isArray(val)) {
      if (val.length === 1 && AV7.safe(val[0]) && (Array.isArray(val[0].quests) || Array.isArray(val[0].items) || Array.isArray(val[0].委托) || Array.isArray(val[0].商品))) {
        return val[0];
      }
      if (val.length > 0 && val.every(v => AV7.safe(v))) {
        return isShop ? { id: 'dynamic-shop', items: val } : { id: 'dynamic-board', quests: val };
      }
      return null;
    }
    if (AV7.safe(val)) {
      const ks = Object.keys(val);
      const wrappers = isShop ? ['shop', 'store', '商店'] : ['board', 'questBoard', '委托板'];
      if (ks.length === 1 && wrappers.includes(ks[0]) && AV7.safe(val[ks[0]])) {
        return val[ks[0]];
      }
      return val;
    }
    return null;
  };
  let parsed = AV7.parse(rawText);
  return parsed ? unwrap(parsed) : null;
}

function AV14_getFallbackView() {
  try {
    const { proxy } = AINCRAD_getHost();
    const log = proxy.chatHistory?.value ?? proxy.chatHistory;
    const idx = Number(AINCRAD_message()?.dataset.chatIndex);
    const raw = AV7.clean(av12Visible(log?.[idx]?.role === 'assistant' ? log[idx].content : ''));
    const stateArr = AV7.state(raw);
    const saved = proxy.currentCharacter?.uiTemplates?.find(t => t.enabled !== false && String(t.htmlTemplate || '').includes('ART_ROSTER'))?.variableState?.scene_location;
    return { location: String(stateArr[2] || saved || '').trim() };
  } catch {
    return { location: '' };
  }
}

function AV14_submitIntent(text, statusEl) {
  try {
    if (AINCRAD_history()) return Promise.resolve(false);
    const {view}=AINCRAD_getHost();
    const ta=view.document.querySelector('.island-input, #send_textarea, textarea[placeholder*="输入消息"]');
    if (!ta || ta.disabled || ta.readOnly) throw Error('输入框不可用，请手动说明本次请求。');
    if (ta.value.trim() && ta.value.trim() !== text.trim()) throw Error('输入框已有内容，请先发送或清空原草稿。');
    if (ta.value !== text) {
      const setter=Object.getOwnPropertyDescriptor(view.HTMLTextAreaElement.prototype,'value')?.set;
      if(setter) setter.call(ta,text);else ta.value=text;
      ta.dispatchEvent(new view.Event('input',{bubbles:true}));
    }
    if(statusEl) statusEl.textContent='已写入输入框，请核对并发送；尚未结算。';
    return Promise.resolve(true);
  }catch(e){if(statusEl) statusEl.textContent=e.message||'请手动说明本次请求。';return Promise.resolve(false);}
}

function AV14_renderDynamicQuestBoard(mountPoint, data, view, isReadonly) {
  const rawList = Array.isArray(data?.quests) ? data.quests : (Array.isArray(data?.委托) ? data.委托 : []);
  const boardId=String(data.id||data.boardId||data.board_id||'dynamic-board');
  const internal=new Set(["f01-herb-gathering","f01-boar-report","f01-illfang-scout","char-akane-observation","char-mem-support-network","char-mem-romance","char-mem-b-komachi","char-mem-hiratsuka","kana-growth-our-stage","oshi-ai-your-exclusive-idol","kana-romance-protagonist","akane-romance-sincerity","oshi-ruby-starlight-with-you","oshi-aqua-someone-to-rely-on","oshi-ai-true-idol","oshi-ruby-three-stars-promise","oshi-aqua-three-stars-homeward","char-miyako-shelter-in-wind","char-miyako-hiratsuka","char-miyako-romance","char-frill-beyond-the-spotlight","char-frill-ruby","char-frill-romance","char-kikuri-weapon","char-kikuri-romance","char-hitori-weapon","char-hitori-romance","char-nijika-weapon","char-nijika-romance","char-saki-weapon","char-saki-love","char-iroha-weapon","char-iroha-love","char-yui-weapon","char-yui-love","char-shizuka-weapon","char-shizuka-love","char-haruno-weapon","char-haruno-love","char-komachi-weapon","char-komachi-love","char-yumiko-weapon","char-yumiko-love","char-yukino-weapon","char-yukino-love","char-ebina-weapon","char-ebina-love","char-tomori-weapon","char-tomori-love","char-soyo-tomori","char-tomori-anon","char-tomori-taki","char-tomori-sakiko","char-tomori-mygo","char-soyo-weapon","char-soyo-love","char-soyo-anon","char-soyo-mygo","char-taki-weapon","char-taki-love","char-taki-umiri","char-taki-mygo","char-rana-weapon","char-rana-love","char-rana-tomori","char-rana-taki","char-rana-mygo","char-anon-weapon","char-anon-love","char-anon-mygo","char-sakiko-weapon","char-sakiko-love","char-sakiko-avemujica","char-mutsumi-weapon","char-mutsumi-love","char-mutsumi-sakiko","char-mutsumi-soyo","char-mutsumi-avemujica","char-nyamu-weapon","char-nyamu-love","char-nyamu-sakiko","char-nyamu-mutsumi","char-nyamu-kana","char-nyamu-avemujica","char-uika-weapon","char-uika-love","char-sakiko-uika","char-uika-avemujica","char-umiri-weapon","char-umiri-love","char-umiri-nyamu","char-umiri-avemujica","char-nina-weapon","char-nina-love","char-momoka-weapon","char-momoka-love","char-subaru-weapon","char-subaru-love","char-tomo-weapon","char-tomo-love","char-rupa-weapon","char-rupa-love","coop-togenashi-dot-symphony","band-nina-voice","band-momoka-road","band-subaru-stage","band-tomo-chord","band-rupa-hearth","duo-nina-momoka","duo-tomo-rupa","duo-nina-subaru","duo-momoka-rupa","duo-subaru-tomo","duo-nina-tomo","cross-nina-hitori","cross-momoka-kikuri","cross-tomo-pasan","char-kirito-weapon","char-kirito-bond","char-klein-weapon","char-klein-bond","char-agil-weapon","char-agil-bond","char-diabel-weapon","char-diabel-bond","char-kibaou-weapon","char-kibaou-bond","char-heathcliff-weapon","char-heathcliff-bond","char-keita-weapon","char-keita-bond","char-tetsuo-weapon","char-tetsuo-bond","char-sasamaru-weapon","char-sasamaru-bond","char-ducker-weapon","char-ducker-bond","char-tomoya-weapon","char-tomoya-bond","char-iori-weapon","char-iori-bond","char-hachiman-weapon","char-hachiman-bond","char-saika-weapon","char-saika-bond","char-zaimokuza-weapon","char-zaimokuza-bond","char-hayato-weapon","char-hayato-bond","coop-sao-vanguard-pact","coop-blackcat-safe-return","coop-sobu-saekano-table","duo-kirito-klein","duo-kirito-agil","duo-kirito-heathcliff","duo-diabel-kibaou","duo-diabel-klein","duo-keita-tetsuo","duo-keita-sasamaru","duo-sasamaru-ducker","duo-tetsuo-ducker","duo-hachiman-komachi","duo-hachiman-hayato","duo-hachiman-saika","duo-hachiman-zaimokuza","duo-hayato-saika","duo-tomoya-iori","duo-iori-izumi","cross-kirito-hachiman","cross-agil-iori","cross-diabel-hayato","cross-zaimokuza-ducker","cross-tomoya-hitori","char-asuna-weapon","char-asuna-love","char-asuna-lisbeth","char-argo-weapon","char-argo-love","char-sachi-weapon","char-sachi-love","char-lisbeth-weapon","char-lisbeth-love","char-silica-weapon","char-silica-trust","char-sao-girls-bell","char-mana-weapon","char-mana-friend","char-ryo-weapon","char-ikuyo-weapon","char-seika-weapon","char-pa-san-weapon","char-ryo-romance","char-ikuyo-romance","char-seika-romance","char-pa-san-romance","char-eriri-weapon","char-eriri-love","char-utaha-weapon","char-utaha-love","char-megumi-weapon","char-megumi-love","char-izumi-weapon","char-izumi-love","char-michiru-weapon","char-michiru-love"]);
  const privateOnly=a=>a&&(a.characterId||a.character_id||a.ownerCharacterId||a.owner_character_id||a.角色ID||a.private===true||a.personal===true||a.public===false||/(?:角色专属|个人专属|私人委托|个人委托|仅限本人|私有|私密|character[-_ ]?exclusive|personal|private)/i.test([a.scope,a.category,a.type,a.questType,a.visibility,a.rank,a.issuerType,a.issuer_type,a.类型,a.分类,a.范围].filter(Boolean).join(' ')));
  const idOf=a=>a?.id??a?.questId??a?.quest_id;
  const allowed=id=>typeof id==='string'&&/^[a-zA-Z0-9._:-]{1,90}$/.test(id)&&!/^(?:char-|personal-|private-)/i.test(id)&&!internal.has(id);
  if(privateOnly(data)||[data.id,data.boardId,data.board_id].some(id=>id!=null&&id!==boardId)||/^(?:f01[-_ ]?start[-_ ]?town[-_ ]?(?:quest[-_ ]?)?board|personal-|private-|起始之街(?:协作站)?委托板|协作站委托板)/i.test(boardId))return false;
  const counts=new Map();
  for(const x of rawList)counts.set(idOf(x),(counts.get(idOf(x))||0)+1);
  const quests=rawList.filter(x=>AV7.safe(x)&&allowed(idOf(x))&&counts.get(idOf(x))===1&&[x.id,x.questId,x.quest_id].every(y=>y==null||y===idOf(x))&&!privateOnly(x)&&AV7.plain(x.title||x.name)&&!/^(__proto__|prototype|constructor)$/.test(idOf(x))&&!/^f[0-9]{2,3}-/i.test(idOf(x).replace(new RegExp('^'+boardId.split('-')[0]+'-','i'),'')));
  if(!quests.length)return false;
  const isOnBoard = /(?:协作站|委托板|任务大厅|委托栏|公告栏|公告板|任务板|公示板|布告板|布告栏|发布板|揭示板)/.test(String(view?.location||''));
  const validBoardId=/^[a-zA-Z0-9._:-]{1,90}$$/.test(boardId) && boardId!=='dynamic-board';
  const readOnly=()=>isReadonly()||!isOnBoard||!validBoardId;
  const title = String(data.title || data.name || '当地委托板');
  const faction = String(data.faction || data.issuer || '');
  const locText = [faction, view?.location].filter(Boolean).join(' · ') || '当前区域委托板';
  const statusMap = { available: '开放中', open: '开放中', accepted: '已接取', in_progress: '进行中', completed: '已完成', done: '已完成' };

  const panel = document.createElement('div');
  panel.className = 'rpg-interactive-panel';
  const card = document.createElement('section');
  card.className = 'rpg-panel-card';
  panel.append(card);

  const head = document.createElement('header');
  head.className = 'rpg-panel-card__head';
  const kicker = document.createElement('div');
  kicker.className = 'rpg-panel-card__kicker';
  kicker.textContent = '委托板';
  const h2 = document.createElement('h2');
  h2.textContent = title;
  head.append(kicker, h2);
  card.append(head);

  const body = document.createElement('div');
  body.className = 'rpg-panel-card__body';
  body.style.display = 'grid';
  card.append(body);

  const loc = document.createElement('div');
  loc.className = 'rpg-panel-card__location';
  loc.textContent = locText;
  body.append(loc);

  const list = document.createElement('div');
  list.className = 'rpg-quest-list';
  list.style.display = 'grid';
  list.style.gap = '10px';
  body.append(list);

  const selected = new Map();
  const checkboxes = [];
  const acceptBtn = document.createElement('button');
  acceptBtn.type = 'button';
  acceptBtn.className = 'rpg-panel-card__submit';
  acceptBtn.textContent = '接取所选委托';
  acceptBtn.disabled = true;

  const turnInBtn = document.createElement('button');
  turnInBtn.type = 'button';
  turnInBtn.className = 'rpg-panel-card__submit is-secondary';
  turnInBtn.textContent = '交付所选委托';
  turnInBtn.disabled = true;

  const statusEl = document.createElement('span');
  statusEl.className = 'rpg-panel-card__status';
  statusEl.setAttribute('role', 'status');
  statusEl.setAttribute('aria-live', 'polite');

  const syncButtons = () => {
    const ro = Boolean(readOnly());
    const count = selected.size;
    acceptBtn.disabled = ro || count === 0 || [...selected.values()].some(q=>q.confirmed);
    turnInBtn.disabled = ro || count === 0 || [...selected.values()].some(q=>!q.confirmed);
    for (const cb of checkboxes) cb.disabled = ro;
    if (!statusEl.dataset.submitted) {
      statusEl.textContent = count > 0 ? ('已选择 ' + count + ' 项委托') : '';
    }
  };

  quests.forEach((q, idx) => {
    const qid = String(q.id || q.questId || q.quest_id || ('quest-' + (idx + 1)));
    const qTitle = String(q.title || q.name || qid);
    const qDesc = String(q.description || q.desc || '');
    const qReward = String(q.rewardSummary || q.reward || '');
    const v=AINCRAD_getHost().proxy.currentCharacter?.uiTemplates?.find(t=>(t.id==='aincrad-night-glass-ui-v1'||t.name==='AINCRAD · 星夜琉璃'||String(t.htmlTemplate||'').includes('ART_ROSTER')))?.variableState;
    const records=(v?.player_quests||[]).filter(r=>questId15(r)===qid);
    const q0=records[0],match=records.length===1&&boardId15(q0)===boardId&&q0.title===qTitle;
    const done=!!q0&&stop15(q0),pending=!!q0&&(!match||q0.pending||!['accepted','active','in_progress','ready','ready_to_turn_in','complete','已接取','已接受','进行中','待交付','可交付'].includes(q0.status));
    const confirmed=match&&!pending&&!done,ready=confirmed&&/^(?:ready|ready_to_turn_in|complete|待交付|可交付)$/.test(q0.status);


    const rawSt=confirmed?'accepted':'available';
    const stLabel=done?'已结束 · 不可重复办理':pending?'申请待确认':ready?'可交付（存档）':confirmed?'已接取（存档）':'候选委托 · 待核验';

    const item = document.createElement('article');
    item.className='rpg-quest-card';item.dataset.dailyQuest=qid;
    item.style.display = 'grid';
    item.style.padding = '12px 14px';
    item.style.borderRadius = '11px';
    item.style.border = '1px solid #82d4d440';

    const top = document.createElement('div');
    top.className = 'rpg-quest-card__top';
    const stBadge = document.createElement('small');
    stBadge.textContent = stLabel;
    top.append(stBadge);
    if (q.category && /[\u4e00-\u9fff]/.test(String(q.category))) {
      const catBadge = document.createElement('small');
      catBadge.textContent = String(q.category);
      top.append(catBadge);
    }

    const titleEl = document.createElement('b');
    titleEl.textContent = qTitle;

    const descEl = document.createElement('p');
    descEl.textContent = qDesc;

    item.append(top, titleEl, descEl);

    if (qReward) {
      const rw = document.createElement('div');
      rw.className = 'rpg-quest-card__reward';
      rw.textContent = '报酬：' + qReward;
      item.append(rw);
    }

    const label = document.createElement('label');
    label.className = 'rpg-quest-card__select';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = qid;
    cb.addEventListener('change', () => {
      if(statusEl.dataset.submitted)return;
      if (cb.checked) selected.set(qid, { id: qid, title: qTitle, rewardSummary: qReward, confirmed,ready });
      else selected.delete(qid);
      syncButtons();
    });
    const span = document.createElement('span');
    span.textContent = '选择此委托';
    label.append(cb, span);
    item.append(label);

    if(done||pending||confirmed&&!ready)cb.disabled=true;else checkboxes.push(cb);
    list.append(item);
  });

  const actions = document.createElement('div');
  actions.className = 'rpg-quest-actions';
  actions.append(acceptBtn, turnInBtn);
  body.append(actions);

  const foot = document.createElement('footer');
  foot.className = 'rpg-panel-card__foot';
  const hint = document.createElement('span');
  hint.textContent = readOnly()?'当前位置或委托板身份尚未确认，仅显示候选委托。':'可多选委托后统一提交；实际接取与报酬以核验回执为准。';
  foot.append(hint, statusEl);
  body.append(foot);

  const submit = (actionType) => {
    if (readOnly() || selected.size===0 || (actionType==='accept' && [...selected.values()].some(q=>q.confirmed)) || statusEl.dataset.submitted || (actionType==='deliver' && [...selected.values()].some(q=>!q.confirmed))) return;
        const {proxy}=AINCRAD_getHost(),v=proxy.currentCharacter?.uiTemplates?.find(t=>(t.id==='aincrad-night-glass-ui-v1'||t.name==='AINCRAD · 星夜琉璃'||String(t.htmlTemplate||'').includes('ART_ROSTER')))?.variableState;
    if(!v||v.player_permanent_death||!v.player_created||proxy.pendingCardInteraction?.value||typeof proxy.pendingCardInteraction==='string'&&proxy.pendingCardInteraction||[...selected.values()].some(q=>{
      const rows=v.player_quests?.filter(r=>questId15(r)===q.id)||[],rec=rows[0];
      return actionType==='accept'?rows.length>0:rows.length!==1||rec.pending||stop15(rec)||boardId15(rec)!==boardId||rec.title!==q.title||!/^(?:ready|ready_to_turn_in|complete|待交付|可交付)$/.test(rec.status)
    })){statusEl.textContent='委托状态或待办已变化，请重新核对。';return}

    const payload = {
      action: actionType,
      boardId: boardId,
      boardTitle: title,
      quests: Array.from(selected.values(),({id,title,rewardSummary})=>({id,title,rewardSummary}))
    };
    const msg = '[委托操作]\n' + JSON.stringify(payload) + '\n[/委托操作]';
    statusEl.dataset.submitted='1';acceptBtn.disabled=turnInBtn.disabled=true;for(const c of checkboxes)c.disabled=true;
    void AV14_submitIntent(msg, statusEl).then(ok=>{if(!ok){delete statusEl.dataset.submitted;syncButtons()}});
  };
  acceptBtn.addEventListener('click', () => submit('accept'));
  turnInBtn.addEventListener('click', () => submit('deliver'));

  mountPoint.replaceChildren(panel);
  syncButtons();
  return true;
}

function AV14_renderDynamicShop(mountPoint, data, view, isReadonly) {
  const rawList = Array.isArray(data?.items) ? data.items : (Array.isArray(data?.商品) ? data.商品 : []);
  const shopId=String(data.id||data.shopId||data.shop_id||'dynamic-shop');
  if([data.id,data.shopId,data.shop_id].some(x=>x!=null&&x!==shopId)||/^(?:f01[-_ ]?start[-_ ]?town[-_ ]?(?:system[-_ ]?)?(?:item[-_ ]?)?shop|起始之街系统(?:道具)?商?店|第一层·起始之街系统商店)$/i.test(shopId))return false;
  const itemKey=a=>a?.id??a?.itemId??a?.item_id;
  const counts=new Map();
  for(const x of rawList)counts.set(itemKey(x),(counts.get(itemKey(x))||0)+1);
  const items=rawList.filter(a=>AV7.safe(a)&&AV7.plain(a.name||a.title||a.id));
  if(!items.length)return false;
  const natural=v=>(typeof v==='number'||(typeof v==='string'&&/^(?:0|[1-9]\d{0,9})$/.test(v)))&&Number.isSafeInteger(Number(v))&&Number(v)>=0;
  const explicitlyPlayer = /^(?:player|player[-_ ]?npc|玩家(?:NPC)?|玩家摊位)$/i.test(String(data.shopType ?? data.issuerType ?? data.npcType ?? '')) && /^[a-zA-Z0-9._:-]{1,90}$$/.test(shopId) && !/^(?:dynamic-shop|f01-start-town-system-shop)$$/i.test(shopId) && /(?:商店|店铺|商铺|摊位|市集|商业街|集市)/.test(String(view?.location||''));
  const canOrder = explicitlyPlayer && [data.shopType,data.issuerType,data.npcType].every(v=>v==null||/^(?:player|player[-_ ]?npc|玩家(?:NPC)?|玩家摊位)$/i.test(v)) && /^(?:Col|柯尔)$$/i.test(String(data.currency||'Col'));
  const readOnly = () => isReadonly() || !canOrder;
  const title = String(data.title || data.name || '当地商铺');
  const currency = String(data.currency || 'Col');
  const locText = [data.shopkeeper ? ('店主：' + data.shopkeeper) : '', data.floor || '', view?.location || ''].filter(Boolean).join(' · ') || '当地商铺';

  let balance = null;
  if (balance === null) {
    try {
      const { proxy } = AINCRAD_getHost();
      const vs = proxy.currentCharacter?.uiTemplates?.find(t => t.enabled !== false && String(t.htmlTemplate || '').includes('ART_ROSTER'))?.variableState;
      if (vs && Number.isFinite(Number(vs.player_wallet ?? vs.col ?? vs.currency ?? vs.money))) {
        balance = Number(vs.player_wallet ?? vs.col ?? vs.currency ?? vs.money);
      }
    } catch {}
  }

  const panel = document.createElement('div');
  panel.className = 'rpg-interactive-panel';
  const card = document.createElement('section');
  card.className = 'rpg-panel-card';
  panel.append(card);

  const head = document.createElement('header');
  head.className = 'rpg-panel-card__head';
  const kicker = document.createElement('div');
  kicker.className = 'rpg-panel-card__kicker';
  kicker.textContent = '商业市集';
  const h2 = document.createElement('h2');
  h2.textContent = title;
  head.append(kicker, h2);
  card.append(head);

  const body = document.createElement('div');
  body.className = 'rpg-panel-card__body';
  body.style.display = 'grid';
  card.append(body);

  const loc = document.createElement('div');
  loc.className = 'rpg-panel-card__location';
  loc.textContent = locText;
  body.append(loc);

  const bal = document.createElement('div');
  bal.className = 'rpg-panel-card__balance';
  bal.textContent = balance !== null ? ('当前持有：' + balance + ' ' + currency) : ('结算货币：' + currency);
  body.append(bal);

  const list = document.createElement('div');
  list.className = 'rpg-panel-card__items';
  list.style.display = 'grid';
  list.style.gap = '10px';
  body.append(list);

  const cart = new Map();
  const controls = [];
  const submitBtn = document.createElement('button');
  submitBtn.type = 'button';
  submitBtn.className = 'rpg-panel-card__submit';
  submitBtn.textContent = '确认购买所选商品';
  submitBtn.disabled = true;

  const statusEl = document.createElement('span');
  statusEl.className = 'rpg-panel-card__status';
  statusEl.setAttribute('role', 'status');
  statusEl.setAttribute('aria-live', 'polite');

  const syncCart = () => {
    const ro = Boolean(readOnly());
    let total = 0, count = 0;
    for (const entry of cart.values()) {
      total += entry.price * entry.quantity;
      count += entry.quantity;
    }
    submitBtn.disabled = ro || count === 0;
    submitBtn.textContent = count > 0 ? ('确认购买（' + count + ' 件 · 合计 ' + total + ' ' + currency + '）') : '确认购买所选商品';
    for (const ctrl of controls) ctrl.disabled = ro || ctrl.dataset.unverified==='1';
    if (!statusEl.dataset.submitted) {
      statusEl.textContent = (balance !== null && total > balance) ? '提示：所选总价高于当前持有余额' : '';
    }
  };

  items.forEach((it, idx) => {
    const itemId = String(it.id || it.itemId || it.item_id || ('item-' + (idx + 1)));
    const name = String(it.name || it.title || itemId);
    const identified=typeof itemKey(it)==='string'&&/^[a-zA-Z0-9._:-]{1,90}$/.test(itemKey(it))&&counts.get(itemKey(it))===1&&[it.id,it.itemId,it.item_id].every(v=>v==null||v===itemKey(it));
    const validPrice=identified&&natural(it.price)&&Number(it.price)>0&&Number(it.price)<=1000000000&&(it.currency==null||/^(?:col|柯尔)$/i.test(it.currency));
    const price=validPrice?Number(it.price):0;
    const stock=natural(it.stock)?Math.min(999,Number(it.stock)):0;
    const desc = String(it.desc || it.description || '');

    const row = document.createElement('div');
    row.className = 'rpg-panel-card__item';
    row.style.display = 'flex';
    row.style.justifyContent = 'space-between';
    row.style.alignItems = 'center';
    row.style.flexWrap = 'wrap';
    row.style.border = '1px solid #97d4fe2d';

    const copy = document.createElement('div');
    copy.className = 'rpg-panel-card__item-copy';
    copy.style.flex = '1 1 200px';
    const b = document.createElement('b');
    b.textContent = name;
    copy.append(b);
    if (desc) {
      const p = document.createElement('p');
      p.textContent = desc;
      copy.append(p);
    }
    const meta = document.createElement('div');
    meta.className = 'rpg-panel-card__item-meta';
    const typeMap = { consumable: '消耗品', weapon: '武器', armor: '防具', material: '材料', quest: '任务物品', blueprint: '图纸', buff: '战前增益', safezone: '安全区道具', crystal: '功能水晶', food: '战备食粮' }; const rawType = String(it.type || it.category || '').toLowerCase(); const cnType = Object.prototype.hasOwnProperty.call(typeMap, rawType) ? typeMap[rawType] : (/[\u4e00-\u9fff]/.test(String(it.category || '')) ? String(it.category) : ''); meta.textContent = (!canOrder || !validPrice ? '价格待核验 · ' : '玩家摊位报价 · ') + (canOrder&&validPrice?price:'—') + ' ' + (currency === 'Col' ? '柯尔' : currency) + (natural(it.stock) ? (' · 库存 ' + stock) : '') + (cnType ? (' · ' + cnType) : '');
    copy.append(meta);

    const stepper = document.createElement('div');
    stepper.className = 'rpg-quantity-stepper';
    const minus = document.createElement('button');
    minus.type = 'button';
    minus.dataset.step = '-1';
    minus.textContent = '−';
    const qtyEl = document.createElement('span');
    qtyEl.dataset.quantity = 'true';
    qtyEl.textContent = '0';
    qtyEl.style.minWidth = '24px';
    qtyEl.style.textAlign = 'center';
    const plus = document.createElement('button');
    plus.type = 'button';
    plus.dataset.step = '1';
    plus.textContent = '+';

    const updateQty = (delta) => {
      if (readOnly() || !validPrice || stock===0 || !/^[a-zA-Z0-9._:-]{1,90}$/.test(String(it.id||it.itemId||it.item_id||''))) return;
      delete statusEl.dataset.submitted;
      const cur = cart.get(itemId)?.quantity || 0;
      const next = Math.max(0, Math.min(stock, cur + delta));
      if (next === 0) cart.delete(itemId);
      else cart.set(itemId, { id: itemId, name: name, price: price, quantity: next });
      qtyEl.textContent = String(next);
      syncCart();
    };
    minus.addEventListener('click', () => updateQty(-1));
    plus.addEventListener('click', () => updateQty(1));

    if(!validPrice||!stock)minus.dataset.unverified=plus.dataset.unverified='1';
    controls.push(minus, plus);
    stepper.append(minus, qtyEl, plus);
    row.append(copy, stepper);
    list.append(row);
  });

  body.append(submitBtn);
  const foot = document.createElement('footer');
  foot.className = 'rpg-panel-card__foot';
  const hint = document.createElement('span');
  hint.textContent = canOrder ? '玩家摊位报价，提交后等待实际核对，不直接扣款。' : '当前商家或系统定价未核验：只读预览，不可交易。系统商店价格以正式目录为准。';
  foot.append(hint, statusEl);
  body.append(foot);

  submitBtn.addEventListener('click', () => {
    if (readOnly() || cart.size === 0 || statusEl.dataset.submitted) return;
    let total = 0;
    const picked = Array.from(cart.values());
    for (const e of picked) total += e.price * e.quantity;
    const payload = {
      action: 'buy',
      shopId: shopId,
      shopTitle: title,
      currency: currency,
      total: total,
      items: picked
    };
    const msg = '[商店交易]\n' + JSON.stringify(payload) + '\n[/商店交易]';
    statusEl.dataset.submitted = '1';
    void AV14_submitIntent(msg, statusEl).then(ok=>{if(!ok)delete statusEl.dataset.submitted;});
  });

  mountPoint.replaceChildren(panel);
  syncCart();
  return true;
}

function note15(title,body,action,click){
 const n=document.createElement('section');n.style.cssText='display:grid;gap:7px;box-sizing:border-box;width:100%;border:1px solid #5289a6aa;border-radius:13px;padding:13px 15px;background:linear-gradient(110deg,#173955,#0b1c32);font:14px/1.65 system-ui,sans-serif;color:#e0f0ff;overflow-wrap:anywhere';
 n.dataset.guide15=title;n.setAttribute('role','status');
 const head=document.createElement('strong');head.style.color='#9ee6ff';head.textContent=title;
 const p=document.createElement('div');p.textContent=body;n.append(head,p);
 if(click){
   const a=document.createElement('button');a.type='button';a.textContent=action;a.dataset.choose15='yes';
   a.style.cssText='cursor:pointer;background:#f6deab;color:#1c3040;border:0;border-radius:8px;min-height:40px;padding:8px 11px;font:600 14px system-ui;white-space:normal';
   a.onclick=()=>{if(!a.disabled&&!AINCRAD_history()&&a.isConnected){a.disabled=true;click()}};n.append(a)
 }
 return n
}
function pause15(title,body,action,fn){
 AINCRAD_notice.textContent='';AINCRAD_reload.hidden=true;
 AINCRAD_mounted={setVisible(){},destroy(){}};
 AINCRAD_root.replaceChildren(note15(title,body,action,fn));AINCRAD_updateHeight(false)
}
async function ready15(){
 const {proxy:h}=AINCRAD_getHost(),row=AINCRAD_message(),i=Number(row?.dataset.chatIndex);
 const latest=()=> (h.chatHistory?.value??h.chatHistory)?.[i],busy=()=>h.isGenerating||h.isReceiving||h.isConversationBusy||['pending','running'].includes(h.uiTemplateUpdateStatus?.state);
 const after=ms=>new Promise(r=>setTimeout(r,ms));
 for(let n=0;n<150&&busy()&&!AINCRAD_history()&&AINCRAD_frame.isConnected;n++)await after(200);
 const m=latest(),raw=m?.content||'',turn=m?.id;await after(120);
 const read=()=>h.currentCharacter?.uiTemplates?.find(t=>t.enabled!==false&&(t.id==='aincrad-night-glass-ui-v1'||t.name==='AINCRAD · 星夜琉璃'||String(t.htmlTemplate||'').includes('ART_ROSTER')))?.variableState;
 const v=read(),loc=v?.scene_location,branch=h.currentStoryBranch?.id||'main',uid=h.currentCharacter?.uuid;
 const live=()=>!!turn&&AINCRAD_frame.isConnected&&!AINCRAD_history()&&!busy()&&uid===h.currentCharacter?.uuid&&branch===(h.currentStoryBranch?.id||'main')&&latest()?.id===turn&&latest()?.content===raw&&!latest()?.responseError&&!latest()?.uiTemplateAnalysisFailure&&loc===read()?.scene_location;
 if(!live()||!v||m.role!=='assistant'||typeof raw!=='string'||raw.length>64000||/<ui_template_updates/i.test(raw)&&!/<\/ui_template_updates>\s*$/i.test(raw))return null;
 return {raw,v,read,live,row,h}
}
const Site15=(()=>{
 const board='f01-start-town-board',store='f01-start-town-system-shop';
 const norm=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/[\s·•._\-]/g,'');
 const level=x=>String(x||'').match(/(?:^|\s)F(100|[0-9]{1,2})(?!\d)/i)?.[1]*1||0;
 const spot=/委托板|任务板|任务大厅|委托大厅|委托栏|告示栏|公告板|公告栏|布告栏|布告板|委托牌|委托公示|任务公示|公示板|发布板|揭示板|协作站.{0,5}(?:前台|窗口)/;
 const town=/起始之街|起始镇|起始城镇|起始之城|自治协作站|中央广场|商业街|协作站|任务大厅|委托大厅/;
 const away=/野外|迷宫|城外|荒野|草原|农田|未到|途中|通往|附近|前往|远处|路上|门外|街口|出口外/;
 const vendor=/系统(?:直营|NPC)?(?:道具|药水|杂货|补给)?(?:商店|店铺|店|商铺)|系统商人.{0,6}柜台/;
 function scan(v,state,body){
   const place=String(v?.scene_location||'').trim(),floor=level(place),cap=level(v?.highest_open_floor);
   const text=String(body||'').replace(/“[^”]*”|『[^』]*』|「[^」]*」|"[^"\n]*"|^[ \t]*>[^\n]*/gm,'').replace(/\*/g,'').slice(-2500);
   const conflicting=state&&level(state)&&level(state)!==floor;
   const valid=!!(place&&floor&&floor<=cap&&!conflicting&&!away.test(place)&&!away.test(state));
   const at=spot.test(place),f01=floor===1&&town.test(place),shop=vendor.test(place);
   const sentences=text.split(/[。\n！？；]/).filter(Boolean);
   const moved=sentences.filter(x=>spot.test(x)&&/站在|挤到|走到|走近了|抵达|来到|身前|板前|面前|板上|盯着|正看|正在查看|正翻看|看清|眼前|板面上|正在浏览|挤进|细看|站到|打开了|面板在/.test(x)&&!/明天|准备|打算|计划|还没|并未|尚未|如果|听说|回忆|上次|没有走到|未到|想去|假设|远处|走向|前往|附近|路过|离开|私人|玩家开设/.test(x));
   const leaving=/(?:你|一行人|你们|众人)(?:已|刚|决定|转身|已经|都|仍|尚|还){0,3}(?:离开|没到|没有抵达|未到|走出|告别|不在).{0,9}(?:协作站|委托板|公告栏|任务板|公示板)|(?:没有|还没|尚未|并未)(?:来到|抵达|走到|到达).{0,12}(?:协作站|委托板|公告栏|任务板|公示板)/.test(text);
   const can=valid&&!leaving&&!/(?:还没|未曾|没有|打算|计划|明天再|准备)(?:实际)?(?:来到|抵达|到达|走到|前往|去|查看|看).{0,16}(?:协作站|委托板|公告栏|任务板|公示板)/.test(text)&&!/私人|私有|公会专用|个人委托/.test(place);
   const here=can&&!shop&&(at||moved.length&&(!f01||!/旅店|铁匠|酒馆|南门|旅馆/.test(place)));
   const counter=valid&&f01&&!at&&!/计划|打算|准备前往|明天再去|未到|离开.{0,9}店/.test(text)&&(shop||vendor.test(text)&&/柜台|走进|店内|货架|店里|店员/.test(text)&&/商业街|商店|柜台|药水店/.test(place));
   return {place,floor,cap,text,f01,valid,at,here:!!here,counter:!!counter,maybe:!!(can&&f01&&!shop&&/协作站|任务中心|委托处|任务发布处/.test(place)),moved:!!moved.length}
 }
 const alias=(k,shop=false)=>(shop?[store,'f01-start-town-shop','f01-start-town-item-shop','f01-start-town-system-item-shop','起始之街系统道具店','起始之街系统商店','第一层·起始之街系统商店']:[board,'f01-start-town-quest-board','起始之街协作站委托板','起始之街委托板','协作站委托板','起始之街自治协作站委托板','自治协作站','F01委托板']).some(x=>norm(k)===norm(x));
 return {scan,board,store,level,alias}
})();
let confirmed15=false;
const questId15=x=>x?.id||x?.questId||x?.quest_id;
const boardId15=x=>x?.boardId||x?.board_id;
const stop15=x=>x?.claimed===true||/^(?:completed|settled|failed|cancelled|closed|已完成|已结算|失败|已取消)$/.test(x?.status);
function entry15(c,shop){
 const tag=shop?'商店':'委托板',p=AV7.clean(av12Visible(c.raw)),[,,state,people]=AV7.state(p),view={people:people?.split(/[、,，]/).map(x=>x.trim()),location:c.v.scene_location,prose:AV7.prose(p).slice(-1800)};
 const site=Site15.scan(c.v,state,view.prose);
 const blocks=[...p.matchAll(/[\[【［](商店|委托板)[\]】］]([\s\S]*?)[\[【［][\/／]\1[\]】］]/g)];
 const open=[...p.matchAll(/[\[【［](商店|委托板)[\]】］]/g)];
 const hand=AINCRAD_frame.hasAttribute('data-desk15');
 const wait=reason=>({reason});
 if(!site.valid)return hand?wait('楼层、场所与当前开放范围不一致。请在实际到访后查看。'):{silent:true};
 if(!c.v.player_created||c.v.player_permanent_death)return wait('当前档案无法办理，请核对建档与生存状态。');
 const matching=blocks.filter(a=>a[1]===tag);
 if((!hand&&matching.length!==1)||blocks.length!==open.length||matching.length>1||hand&&blocks.length||/[\[【［](战斗建立|战斗续行|遭遇建立)[\]】］]/.test(p))return wait('交接未闭合、重复或与战斗冲突，请只保留一份当前交接。');
 const text=hand?'{}':matching[0][2].trim();
 if(text.length>24000||/__(?:proto)__|constructor|prototype/i.test(text))return wait('记录超出安全范围。');
 if(!hand){
   const prefix=p.slice(0,matching[0].index);
   if(/(?:示例|假设|回忆|样例|例子|教程|传闻)[^。\n]{0,22}\s*$|[“「『][^”」』]*$/.test(prefix))return wait('引用或历史内容不能作为现场交接。')
 }
 const raw=o.fallback ? AV14_parseRawPayload(text,shop):o.payload,x=raw||{};
 const ids=(shop?['id','shopId','shop_id','storeId','商店ID','商店编号']:['id','boardId','board_id','questBoardId','委托板ID','委托板编号']).filter(k=>x[k]!=null&&x[k]!=='').map(k=>x[k]);
 const id=ids[0]||'';
 if(ids.some(k=>typeof k!=='string'||k!==id&&!(Site15.alias(k,shop)&&Site15.alias(id,shop))))return wait('同一交接中出现不同编号，无法确认发布方。');
 if(x.currency&&!/^(?:col|柯尔)$/i.test(x.currency))return wait('货币与登记目录不一致。');
 const personal=x.scope==='personal'||x.personal===true;
 const special=personal||x.private||x.public===false||x.character_id||x.characterId||/^(?:char-|personal-|private-)/i.test(id);
 if(!shop&&special){
   if(!personal||!x.characterId||!x.questId)return wait('私人委托只在当事人确认后单独办理。');
   return {view,input:{scope:'personal',characterId:x.characterId,questId:x.questId},personal:true}
 }
 if(shop){
   if(id&&Site15.alias(id,true)&&!site.counter)return hand?wait('当前地点尚未核实为登记系统商店。请在店内核对店主和价目。'):{silent:true};
   const privateShop=special||x.owner_id||x.ownerId||/player|stall|摊|玩家|私人/i.test([x.shopType,x.issuerType,x.npcType,x.scope].join(' '));
   if(privateShop&&(!id||Site15.alias(id,true)))return wait('玩家摊位与系统商店分开核验。请核对摊位编号与持有人。');
   if(site.counter&&(!id||Site15.alias(id,true))&&!privateShop){
     if(!raw&&text&&!/^[\s{｛}｝]*$/.test(text))return wait('商店信息不完整。请在系统店使用 [商店]{}[/商店] 核对目录。');
     const rows=x.itemIds??x.item_ids??x.items??x.商品;
     const input={id:Site15.store,shopType:'system'};
     if(rows!==undefined){
       if(!Array.isArray(rows))return wait('商品编号列表不完整。');
       input.itemIds=rows.map(i=>typeof i==='string'?i:i?.itemId||i?.item_id||i?.id).filter(a=>typeof a==='string'&&/^[\w.:-]{1,90}$/.test(a))
     }
     return {input,view,catalog:true}
   }
   return {view,legacy:true}
 }
 if(!site.here&&!site.maybe)return hand?wait('尚未到达可核验的委托板。计划、远望或转述不会开放新委托。'):{silent:true};
 const key=Site15.board;
 const numbered=/^f(\d{2,3})[-_]/i.exec(id);
 const daily=numbered&&Number(numbered[1])===site.floor&&/^[a-z0-9_-]{1,76}board$/i.test(id)&&!Site15.alias(id);
 if(numbered&&Number(numbered[1])!==site.floor)return wait('委托板编号与当前楼层不一致。');
 const input=site.f01?{id:key}:null;
 const candidates=x.quests||x.委托||x.questIds||x.quest_ids;
 const notices=Array.isArray(candidates)&&candidates.length||/纸条|委托单|报酬|(?:\d|十|百)\s*Col|张委托|条委托|羊皮纸/i.test(site.text);
 const foreign=!!(x.owner_id||x.issuer_id||x.issuerId||x.contract_id||/玩家|私人|player|personal|private/i.test([x.发布方,x.issuerType,x.scope,x.faction].join(' ')));
 if(!confirmed15&&(foreign||!site.here||id&&!daily&&!Site15.alias(id)||!raw&&text||x.faction&&!/自治协作站|起始之街|公共委托|系统/.test(x.faction))){
   if(!input)return wait('无法匹配已登记的当地板，未开放申请。');
   return {choose:true,site}
 }
 if(!input&&!daily)return wait('该楼层暂无匹配的公共目录，请核对当地板号。');
 if(!site.here&&!site.maybe)return wait('当前不在委托站。');
 if(input)view.location=site.place+' · 委托板前';
 return {view,input,dynamic:daily&&!foreign&&site.here?x:null,notices:!!notices||!!foreign,site}
}
function lock15(node,c){
 node.addEventListener('click',e=>{
   const btn=e.target.closest('[data-panel-action="quest-accept"],[data-panel-action="quest-deliver"]');if(!btn)return;
   const v=c.read(),records=v.player_quests||[],chosen=[...node.querySelectorAll('[data-quest-select]:checked')].map(x=>x.dataset.questSelect);
   const stale=chosen.some(id=>{
     const a=records.filter(q=>questId15(q)===id);
     return a.length>1||a.some(q=>q.pending||stop15(q)||boardId15(q)&&!Site15.alias(boardId15(q)))
   });
   if(stale||!c.live()||c.h.pendingCardInteraction?.value||typeof c.h.pendingCardInteraction==='string'&&c.h.pendingCardInteraction){
     e.preventDefault();e.stopImmediatePropagation();
     const msg=node.querySelector('.rpg-panel-card__status');if(msg)msg.textContent='原申请、其他待办或回执尚需核对，未重复提交。'
   }
 },true);
 const saved=c.read().player_quests||[];
 const official=saved.filter(q=>Site15.alias(boardId15(q))&&['f01-herb-gathering','f01-boar-report'].includes(questId15(q))&&!q.hidden&&!q.private&&!q.secret&&q.public!==false);
 for(const q of official){
   const text=stop15(q)?(q.claimed&&typeof q.event_id==='string'&&/^[a-zA-Z0-9_:-]{1,90}$/.test(q.event_id)?'已签收 · '+q.event_id:'已结束，未重复办理'):q.pending?'申请待确认':/^(ready|complete|可交付)$/.test(q.status)?'等待交付':'请核对委托记录中的当前进度';
   node.append(note15(questId15(q)==='f01-boar-report'?'黎明草海怪物调查':'采集回复草',text))
 }
 for(const box of node.querySelectorAll('[data-quest-select]')){
   const q=saved.find(k=>questId15(k)===box.dataset.questSelect);
   if(!q)continue;
   const pending=q.pending||boardId15(q)&&!Site15.alias(boardId15(q))||stop15(q)||!['accepted','active','ready','complete','已接受','进行中','可交付'].includes(q.status);
   if(pending){box.disabled=true;box.parentElement.append(document.createTextNode(' · 待核对，勿重复申请'))}
 }
}
async function generic() {
  if (AINCRAD_loading || AINCRAD_mounted || AINCRAD_folded) return;
  AINCRAD_loading = true;
  AINCRAD_reload.hidden = true;
  AINCRAD_notice.textContent = '正在读取场景与档案…';
  let styles = [];
  try {
    const c=await ready15();
    if(!c){pause15('探索记录','本条仅供查阅。');return}
    const raw=AV7.clean(c.raw),list=[...raw.matchAll(/[\[【［]交互面板[\]】］]([\s\S]*?)[\[【［][\/／]交互面板[\]】］]/g)];
    const info=list.length===1?o.payload:null;
    const safeScene=/安全区|起始之街|城门内/.test(c.v.scene_location);
    if(!info||!['investigation','mechanism','noticeboard','lost-person-board','signpost'].includes(info.kind)||info.enemies||info.battle||info.敌方||info.type&&info.type!=='encounter'){
      pause15(safeScene?'城内探索':'现场探索','可以继续观察或使用正文中的行动选择。');return
    }

    const text=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max&&!/[<>{}\x60\[\]\u0000-\u0008]/.test(s);
    const id=s=>typeof s==='string'&&/^[a-zA-Z0-9_.:-]{1,96}$/.test(s);
    if(info&&['investigation','mechanism','noticeboard','lost-person-board','signpost'].includes(info.kind)&&(!info.type||info.type==='encounter')&&!info.enemies&&!info.battle&&!info.敌方){
      const rows=info.actions;
      if(!id(info.id)||!text(info.title,96)||!text(info.summary,720)||!Array.isArray(rows)||rows.length>12||!rows.every(a=>a&&id(a.id)&&text(a.label,72)&&!/\r|\n/.test(a.label)&&(!a.description||text(a.description,280)))||new Set(rows.map(a=>a.id)).size!==rows.length)throw Error('交互信息不完整，请核对面板。');
      const el=(tag,s,css)=>{const n=document.createElement(tag);n.textContent=s;n.style.cssText=css;return n};
      const box=el('section','','display:grid;gap:10px;min-width:0;padding:14px;border:1px solid #5793b6;border-radius:14px;background:linear-gradient(115deg,#13324b,#0a192e);color:#e2f1fc;overflow-wrap:anywhere;font:15px/1.75 system-ui,sans-serif');
      box.append(el('strong',info.title,'color:#9eefff;font-size:16px'),el('div',info.summary,'white-space:pre-wrap'));
      const msg=el('small',AINCRAD_history()?'历史记录 · 仅供查阅':'选择后填入输入框，发送前可编辑。','color:#a5c6d9');
      msg.setAttribute('role','status');
      for(const a of rows){
        const b=el('button',a.label,'cursor:pointer;text-align:left;border:1px solid #98d4fc40;background:#173b56;color:#ffe0a4;border-radius:10px;padding:9px 12px;font:inherit;white-space:normal;overflow-wrap:anywhere');
        b.type='button';b.disabled=!!a.disabled||AINCRAD_history();
        if(a.description)b.append(el('small',a.description,'display:block;color:#c7e2f4'));
        b.onclick=()=>{try{
          const {proxy}=AINCRAD_getHost();
          if(AINCRAD_history()||!b.isConnected||b.disabled||proxy.isConversationBusy)return;
          const draft='在「'+info.title+'」前，'+a.label;
          const field=AINCRAD_host.document.querySelector('#send_textarea, textarea[placeholder="输入消息..."]');
          if(!field||field.disabled||field.readOnly)throw Error();
          const prev=field.value.trimEnd();
          if(!prev.split('\n').includes(draft)){
            const set=Object.getOwnPropertyDescriptor(AINCRAD_host.HTMLTextAreaElement.prototype,'value').set;
            set.call(field,prev?prev+'\n'+draft:draft);field.dispatchEvent(new AINCRAD_host.Event('input',{bubbles:true}));
          }
          msg.textContent='已放入输入框，等待你发送。';field.focus();
        }catch{msg.textContent='请在当前对话输入行动。'}};
        box.append(b);
      }
      box.append(msg);AINCRAD_root.replaceChildren(box);AINCRAD_notice.textContent='';AINCRAD_mounted={setVisible(){}};
      return;
    }

    pause15('现场探索','请按正文和行动选择继续。');
  } catch (error) {
    for (const style of styles) style.remove();
    AINCRAD_root.replaceChildren();
    error15(error,'探索');
  } finally {
    AINCRAD_loading = false;
    AINCRAD_updateHeight(AINCRAD_folded);
  }
}
async function AINCRAD_load() {
  if (AINCRAD_loading || AINCRAD_mounted || AINCRAD_folded) return;
  AINCRAD_loading = true;
  AINCRAD_reload.hidden = true;
  AINCRAD_notice.textContent = '正在核对现场…';
  let styles = [];
  try {
    const c=await ready15(),shop=AINCRAD_kind==='shop';
    if(!c){pause15('只读记录','请在最新且已同步的现场回复中查看。');return}
    const desk=entry15(c,shop);
    if(desk.silent){AINCRAD_notice.textContent='';AINCRAD_reload.hidden=true;AINCRAD_mounted={setVisible(){},destroy(){}};AINCRAD_root.replaceChildren();if(AINCRAD_frame){AINCRAD_frame.style.display='none';AINCRAD_frame.style.height='0px';}return}
    if(desk.reason){pause15(shop?'商店 · 待核对':'委托 · 待核对',desk.reason);return}
    if(desk.choose){
      pause15('委托 · 发布方待核实','当前位置为 '+desk.site.place+'。只列已登记的协作站目录，正文委托需另行核实。','核对并打开 · 起始城镇自治协作站',()=>{
        if(!c.live())return;
        confirmed15=true;AINCRAD_mounted=null;void AINCRAD_load()
      });return
    }
    let av12Data=desk.input?{payload:JSON.stringify(desk.input),view:desk.view}:null;
    if(desk.legacy)av12Data=av12Panel();
    AINCRAD_notice.textContent='正在读取'+(shop?'商店目录':'委托目录')+'…';
    const avPanel=document.getElementById("av-panel");if(avPanel)document.head.append(avPanel);
    AINCRAD_notice.textContent = '正在初始化' + (AINCRAD_isBattle ? '战棋' : '交互面板') + '…';
    const mountPoint = document.createElement('div');
    AINCRAD_root.replaceChildren(mountPoint);
    const av12Readonly=()=>!mountPoint.isConnected||!c.live()||shop&&av13ShopChoice;
    if(av12Readonly()&&!(shop&&av13ShopChoice))throw Error('场景已变化，已停止打开。');
    if(av12Data){
      AINCRAD_mounted=await AINCRAD_finishMount(module.mountStatic({root:mountPoint,kind:AINCRAD_kind,...av12Data,messageKey:AINCRAD_messageKey(),readonly:av12Readonly}));
    }else AINCRAD_mounted={destroy(){},setVisible(){}};
    if(!shop&&!desk.personal){
      if(desk.notices)mountPoint.prepend(note15('现场告示 · 待核实','正文中的任务与报价不自动登记。正式项目以目录为准，申请与交付均须回执确认。'));
      if(desk.input)lock15(mountPoint,c);
      if(desk.dynamic){
        const layer=document.createElement('div');layer.dataset.daily15='true';
        if(AV14_renderDynamicQuestBoard(layer,desk.dynamic,desk.view,av12Readonly))mountPoint.append(layer);
        else if(!desk.input)mountPoint.append(note15('当地委托 · 待核实','需要公开委托的唯一编号、标题和实际发布方。'))
      }
    }
    if(shop&&desk.legacy&&!mountPoint.querySelector('.rpg-panel-card__item')){
      const offer=o.payload;
      if(offer&&!Site15.alias(offer.id,true)&&AV14_renderDynamicShop(mountPoint,offer,av12Data?.view||desk.view,av12Readonly)){
        AINCRAD_mounted?.destroy?.();AINCRAD_mounted={destroy(){},setVisible(){}}
      }
    }
    AINCRAD_notice.textContent=shop&&av13ShopChoice?'系统商店 · 仅预览，不可交易。':'';

    for (const box of mountPoint.querySelectorAll('.rpg-panel-card')){
      const kicker=box.querySelector('.rpg-panel-card__kicker');
      if(kicker?.textContent==='ROLEPLAY INTERACTION')kicker.textContent=box.querySelector('.rpg-quest-list')?'委托板':box.querySelector('.rpg-panel-card__items')?'商业市集':'遭遇事件';
      for(const list of box.querySelectorAll('.rpg-quest-list,.rpg-panel-card__items')){
        list.tabIndex=0;list.setAttribute('role','region');
        list.setAttribute('aria-label',(list.classList.contains('rpg-quest-list')?'委托列表':'商品列表')+'，共 '+list.children.length+' 项，可滚动浏览');
      }
      const status=box.querySelector('.rpg-panel-card__status');
      if(status){status.setAttribute('role','status');status.setAttribute('aria-live','polite')}
      for (const entry of box.querySelectorAll('.rpg-panel-card__item')){
        const tag=entry.querySelector('.rpg-panel-card__item-meta');
        if(tag){
          const types={consumable:'消耗品',weapon:'武器',armor:'防具',material:'材料',quest:'任务物品',blueprint:'图纸',skillbook:'技能书','character-artifact':'专属道具'};
          tag.textContent=tag.textContent.replace(/ · ([a-z-]+)$/i,(whole,t)=>Object.prototype.hasOwnProperty.call(types,t)?' · '+types[t]:whole);
        }
        const what=entry.querySelector('b')?.textContent||'商品';
        for(const step of entry.querySelectorAll('[data-step]'))step.setAttribute('aria-label',(Number(step.dataset.step)>0?'增加':'减少')+what+'数量');
        for(const qty of entry.querySelectorAll('[data-quantity]')){qty.setAttribute('aria-live','polite');qty.setAttribute('aria-atomic','true')}
      }
      for(const sel of box.querySelectorAll('select[data-service-select]'))sel.setAttribute('aria-label',(sel.closest('.rpg-shop-service')?.querySelector('b')?.textContent||'服务')+' · 选择装备');
    }
    AINCRAD_mounted.setVisible?.(!AINCRAD_folded);
  } catch (error) {
    for (const style of styles) style.remove();
    AINCRAD_root.replaceChildren();
    if(error?.code==='AV13_SHOP_CHOICE'){
      AINCRAD_notice.textContent='已看到系统商人，但店铺身份尚未确定。可查看 F01 已登记系统商店的真实目录（仅预览，不扣款；并不确认此摊位身份）。';
      const choose=document.createElement('button');choose.type='button';choose.textContent='查看起始之街系统商店目录';choose.style.cssText='margin:8px 0;padding:10px 14px;background:#153d58;color:#daf5ff;border:1px solid #69c7e9;border-radius:9px;cursor:pointer';choose.addEventListener('click',()=>{if(AINCRAD_history())return;av13ShopChoice=true;void AINCRAD_load()},{once:true});AINCRAD_root.append(choose);AINCRAD_reload.hidden=true;
    }else{error15(error,'商店')}
  } finally {
    AINCRAD_loading = false;
    AINCRAD_updateHeight(AINCRAD_folded);
  }
}
await (o.kind==='generic'?generic():AINCRAD_load());return {destroy(){AINCRAD_mounted?.destroy?.();dispose()}}
}
window.AINCRAD_BUNDLE={version:'v20',mountPanel,modules};

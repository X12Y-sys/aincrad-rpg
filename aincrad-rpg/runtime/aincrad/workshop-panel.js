import * as W from './workshop.js';
import { levelOf } from '../engine/loadout.js';
const element=(tag,text='',cls='')=>{
  const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
};
const button=(text,cls)=>{const b=element('button',text,cls);b.type='button';return b};
function style(root){
  const s=element('style');s.textContent=
'.aincrad-forge{color:#e1f5ff;line-height:1.68;background:radial-gradient(ellipse at top right,#12406590,transparent 62%),linear-gradient(115deg,#091b2e,#071326);border:1px solid #39658a;border-radius:15px;padding:14px;box-shadow:inset 0 1px #82d4fa29;overflow-wrap:anywhere;font-size:14px}'+
'.aincrad-forge summary{cursor:pointer;display:list-item;color:#f6d9a5;font-weight:650;letter-spacing:.07em}.aincrad-forge .forge-strip{color:#a1ddee;margin:7px 0}.aincrad-forge .forge-catalog{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:8px}.aincrad-forge .forge-row{display:flex;flex-direction:column;background:#0d2941b8;border:1px solid #31597ad4;border-radius:11px;gap:5px;padding:11px;min-width:0}.aincrad-forge .forge-row strong{font-size:15px;color:#f4e3bc;letter-spacing:.05em}.aincrad-forge small{color:#b3d7ee;font-size:12px}.aincrad-forge .forge-row span{color:#9ce8f8;font-size:13px}.aincrad-forge button{min-height:38px;font:inherit;line-height:1.5;color:#b3edff;background:#0f3553;border:1px solid #4484a5;border-radius:8px;padding:6px 12px;cursor:pointer;margin-top:auto}.aincrad-forge button:hover{background:#204d6d}.aincrad-forge button:disabled{opacity:.65;cursor:default}.aincrad-forge button:focus-visible,.aincrad-forge summary:focus-visible{outline:2px solid #ffe0a4;outline-offset:3px}.aincrad-forge .forge-select{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:10px 0}.aincrad-forge .forge-select[hidden]{display:none}.aincrad-forge .forge-commit{color:#ffe1a5;border-color:#b4965a;background:#493620}.aincrad-forge .forge-note{color:#c8efd8;font-size:13px}';
  root.append(s);
}
export async function mountWorkshop(root,bridge,data,locked){
  const box=element('details','','aincrad-forge'),summary=element('summary','◇  起始之街  ·  锻造工坊'),balance=element('p','','forge-strip');
  const goods=element('div','','forge-catalog'),choice=element('div','','forge-select'),prompt=element('span'),confirm=button('确认付款','forge-commit'),cancel=button('取消','forge-cancel'),info=element('div','','forge-note');
  choice.hidden=true;info.setAttribute('role','status');choice.append(prompt,confirm,cancel);style(box);
  box.append(summary,balance,goods,choice,info);
  box.style.marginTop='10px';root.append(box);
  let current=null,busy=false,generation=0;
  const fit=()=>window.updateHeight?.();
  async function fill(){
    const rev=++generation,v=await bridge.readVariables();
    if(rev!==generation)return;
    const ids=data.shops.shops[W.shopId].workshopIds;
    balance.textContent=(locked()?'历史报价 · 仅查阅':!v.player_created?'建档后开放购买':'携带 '+v.player_wallet+' Col  ·  每次购入一件，确认即扣款入库。')+' 工坊单独结账，未加入上方订单。';
    goods.replaceChildren();
    for(const id of ids){
      if(!W.tradeEligible(id,data))continue;
      const x=data.items.items[id],tile=element('section','','forge-row'),cost=button(x.price+' Col  ·  查看订单','forge-quote');
      const stats=Object.entries(x.bonuses||{}).map(([k,n])=>(W.labels[k]||k)+' +'+n).join('  ·  ');
      cost.dataset.forgeId=id;
      cost.disabled=locked()||!v.player_created||v.player_permanent_death||v.player_wallet<x.price||busy;
      tile.append(element('strong',x.name),element('small',x.rarity+(x.minLevel?'  ·  Lv.'+x.minLevel+(levelOf(v.player_level)<x.minLevel?' 后可穿戴':''):'  ·  强化材料')),element('span',stats),element('small',x.description||'每阶需 1 / 2 / 3 份，另付 20 / 40 / 60 Col。'),cost);
      cost.onclick=()=>{
        if(busy||locked())return;
        info.textContent='';choice.hidden=false;current={action:'buy',shop:W.shopId,id,price:x.price,revision:W.revision(v),serial:W.revision(v)+1};
        prompt.textContent=x.name+' × 1  ·  '+v.player_wallet+' → '+(v.player_wallet-x.price)+' Col'+(x.affixPool?'  ·  购入时固定一条词条，此后不会重抽。':'');
        fit();confirm.focus({preventScroll:true});choice.scrollIntoView({block:'nearest'});
      };
      goods.append(tile);
    }
    fit();
  }
  cancel.onclick=()=>{if(!busy){current=null;choice.hidden=true;fit()}};
  confirm.onclick=async()=>{
    if(!current||busy||locked())return;
    const cmd=current;busy=true;confirm.disabled=cancel.disabled=true;
    try{
      await W.commit(bridge,data,cmd,()=>!locked()&&box.open&&box.isConnected);
      info.textContent='已入库 · '+data.items.items[cmd.id].name+' × 1 · −'+cmd.price+' Col';W.notifySheet();
    }catch(err){info.textContent=err.message}
    finally{busy=false;current=null;confirm.disabled=cancel.disabled=false;choice.hidden=true;await fill();info.scrollIntoView({block:'nearest'})}
  };
  box.ontoggle=()=>{if(box.open)void fill();else cancel.onclick();fit()};
  await fill();
}

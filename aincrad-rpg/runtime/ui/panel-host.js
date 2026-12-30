/* Generic non-combat RPG panel kit. Encounter, shop and quest panels share one Bridge contract. */
import { PortraitManager } from '../portrait/portrait-manager.js';
import { cropSvg } from '../portrait/svg-cropper.js';
import { syncArtifactStories, loadArtifactCatalog, acceptArtifactQuest, claimArtifactQuest } from '../engine/character-artifacts.js';

const make = (tag, cls = '', text = '') => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
};
const obj = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const arr = value => Array.isArray(value) ? value : Object.values(obj(value));
const num = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function buildEncounterChoiceMessage({ encounterId = '', action = 'negotiate', label = '' } = {}) {
  return `[遭遇选择]\n${JSON.stringify({ encounterId, action, label })}\n[/遭遇选择]`;
}
export function calculateCartTotal(items = [], quantities = {}) {
  return items.reduce((sum, item) => sum + Math.max(0, num(item.price)) * Math.max(0, Math.floor(num(quantities[item.id] || 0))), 0);
}
export function buildShopOrderMessage({ shopId = '', items = [], total = 0, currency = 'Col', service = null } = {}) {
  return `[商店交易]\n${JSON.stringify({ shopId, items: items.map(x => ({ id: x.id, quantity: x.quantity })), total: Math.max(0, num(total)), currency, service })}\n[/商店交易]`;
}
export function buildQuestBatchMessage({ boardId = '', action = 'accept', quests = [] } = {}) {
  return `[委托操作]\n${JSON.stringify({ boardId, action, quests: quests.map(q => ({ id: q.id, title: q.title || q.name || '' })) })}\n[/委托操作]`;
}
export function recordQuestAcceptance(existing = [], boardId = '', quests = [], acceptedAt = new Date().toISOString()) {
  const rows = arr(existing).map(item => ({ ...item }));
  const byId = new Map(rows.map((item, index) => [String(item.id || item.questId || item.title || item.name), index]));
  for (const quest of quests) {
    const id = String(quest.id || quest.title || quest.name || ''); if (!id) continue;
    const index = byId.get(id);
    const next = { ...quest, id, boardId, status: 'accepted', acceptedAt, pending: true };
    if (index === undefined) { byId.set(id, rows.length); rows.push(next); }
    else rows[index] = { ...rows[index], ...next };
  }
  return rows;
}
export function eligibleEquipment(variables = {}, service = {}) {
  const equipment = obj(variables.player_equipment || variables.player?.equipment);
  const inventory = obj(variables.player_inventory || variables.player?.inventory);
  const allowedSlots = new Set(arr(service.slots || service.allowedSlots).map(String));
  const rows = [];
  for (const [slot, item] of Object.entries(equipment)) if (item && (!allowedSlots.size || allowedSlots.has(slot) || allowedSlots.has(item.type))) rows.push({ id: item.id || item.key || slot, name: item.name || item.名称 || slot, slot, equipped: true });
  for (const [id, item] of Object.entries(inventory)) if (item && (!allowedSlots.size || allowedSlots.has(item.slot) || allowedSlots.has(item.type))) rows.push({ id: item.id || id, name: item.name || item.名称 || id, slot: item.slot || item.type || '', equipped: false });
  return rows;
}

export class InteractivePanel {
  constructor({ root, payload = {}, bridge } = {}) {
    if (!root) throw new Error('InteractivePanel 需要 root 元素');
    this.root = root; this.payload = payload || {}; this.bridge = bridge; this.destroyed = false; this.busy = false;
    this.root.replaceChildren(); this.root.classList.add('rpg-interactive-panel');
    this.shell = make('section', 'rpg-panel-card');
    this.header = make('header', 'rpg-panel-card__head');
    this.title = make('h2', '', this.payload.title || '互动面板');
    this.kicker = make('small', 'rpg-panel-card__kicker', this.payload.subtitle || 'ROLEPLAY INTERACTION');
    this.body = make('div', 'rpg-panel-card__body');
    this.footer = make('footer', 'rpg-panel-card__foot');
    this.status = make('small', 'rpg-panel-card__status', '请选择一项操作');
    this.footer.append(this.status); this.header.append(this.kicker, this.title);
    this.shell.append(this.header, this.body, this.footer); this.root.append(this.shell);
    this.root.addEventListener('click', this._onClick = event => void this.handleClick(event));
    this.root.addEventListener('change', this._onChange = event => void this.handleChange(event));
    this.render(); void this.afterMount();
  }
  render() {}
  async afterMount() {}
  async submit(text, button = null) {
    if (!text || this.busy) return;
    this.busy = true; if (button) button.disabled = true;
    try {
      if (!this.bridge?.queueInteraction) throw new Error('Bridge 不支持队列互动');
      await this.bridge.queueInteraction(text);
      this.status.textContent = '操作已加入聊天输入队列，可补充叙述后发送';
      if (button) button.dataset.queued = 'true';
      return true;
    } catch (error) {
      this.status.textContent = error.message || '操作未能加入输入队列';
      if (button) button.disabled = false;
      return false;
    } finally { this.busy = false; }
  }
  actionFor(button) { return `[交互选择]${button.dataset.value || button.dataset.id || ''}[/交互选择]`; }
  async handleClick(event) {
    const button = event.target.closest?.('[data-panel-action]');
    if (!button || !this.root.contains(button) || button.disabled) return;
    const action = this.actionFor(button);
    await this.submit(action, button);
  }
  async handleChange() {}
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true; this.root.removeEventListener('click', this._onClick); this.root.removeEventListener('change', this._onChange); this.root.replaceChildren();
  }
}

export class EncounterPanel extends InteractivePanel {
  async handleClick(event) {
    const button=event.target.closest?.('[data-panel-action="encounter"]');
    if(!button||button.disabled||this.destroyed||!this.root.contains(button))return;
    if(this.onChoice)return this.onChoice(button);
    return super.handleClick(event);
  }
  render() {
    this.title.textContent = this.payload.title || this.payload.encounterName || '遭遇';
    this.body.replaceChildren();
    if (this.payload.location) this.body.append(make('p', 'rpg-panel-card__location', this.payload.location));
    this.body.append(make('p', 'rpg-panel-card__description', this.payload.description || '选择如何回应眼前局面。'));
    const danger = make('div', `rpg-danger rpg-danger--${String(this.payload.danger?.level || this.payload.dangerLevel || 'unknown').toLowerCase()}`);
    danger.append(make('b', '', this.payload.danger?.label || this.payload.dangerLabel || '危险度未评估'));
    if (this.payload.faction) danger.append(make('span', '', this.payload.faction));
    this.body.append(danger);
    this.foes = make('div', 'rpg-encounter-foes');
    for (const foe of arr(this.payload.enemies || this.payload.foes)) {
      const card = make('article', 'rpg-encounter-foe');
      const portrait = make('div', 'rpg-encounter-foe__portrait'); if (!foe.unresolved) portrait.dataset.portraitId = foe.portraitId || foe.portrait || foe.id || foe.name || '';
      const copy = make('div', 'rpg-encounter-foe__copy');
      copy.append(make('b', '', foe.name || foe.label || '未知目标'), make('small', '', foe.identity || foe.faction || '未识别单位'));
      if (foe.summary || foe.description) copy.append(make('p', '', foe.summary || foe.description));
      card.append(portrait, copy); this.foes.append(card);
    }
    if (this.foes.childElementCount) this.body.append(this.foes);
    const choices = arr(this.payload.choices?.length ? this.payload.choices : [
      { id:'battle', label:'开战', description:'进入战斗', tone:'danger' },
      { id:'negotiate', label:'交涉', description:'尝试谈判' },
      { id:'sneak', label:'潜行', description:'寻找绕行机会' },
      { id:'retreat', label:'撤退', description:'离开当前接触' }
    ]);
    const list = make('div', 'rpg-panel-card__choices');
    for (const choice of choices) {
      const button = make('button', `rpg-panel-card__choice ${choice.tone === 'danger' || choice.id === 'battle' ? 'is-danger' : ''}`);
      button.type = 'button'; button.dataset.panelAction = 'encounter'; button.dataset.actionId = choice.id || choice.action || 'negotiate';
      button.dataset.label = choice.label || choice.name || choice.id || '选择';
      button.append(make('b', '', button.dataset.label), make('small', '', choice.description || ''));
      if (choice.disabled) button.disabled = true;
      list.append(button);
    }
    this.body.append(list);
  }
  async afterMount() {
    const index = this.payload.portraits || {};
    const fallbacks = this.payload.fallbacks || { default: { src: '', width: 1, height: 1 } };
    this.portraitManager = new PortraitManager({ index, fallbacks, maxRetries: 1, retryDelay: 150 });
    const nodes = [...(this.foes?.querySelectorAll('[data-portrait-id]') || [])];
    await Promise.all(nodes.map(async node => {
      const record = await this.portraitManager.load(node.dataset.portraitId, { identity: node.closest('.rpg-encounter-foe')?.textContent || '' });
      if (!record?.src) { node.textContent = '✦'; return; }
      const svg = cropSvg({ src: record.src, sourceWidth: record.width || 1, sourceHeight: record.height || 1, region: record.avatar || [.2,.05,.6,.38], className: 'rpg-panel-portrait', label: record.id || 'portrait', fit: 'meet' });
      const wrap = document.createElement('div'); wrap.innerHTML = svg; node.append(wrap.firstElementChild);
      if (record.fallback) node.classList.add('is-fallback');
    }));
  }
  actionFor(button) {
    return buildEncounterChoiceMessage({ encounterId: this.payload.id || this.payload.encounterId || '', action: button.dataset.actionId, label: button.dataset.label });
  }
}

export class ShopPanel extends InteractivePanel {
  render() {
    this.title.textContent = this.payload.title || this.payload.shopName || '商店';
    this.currency = this.payload.currency || 'Col';
    this.items = arr(this.payload.items || this.payload.goods).filter(item=>item.type!=='character-artifact'&&item.acquisition!=='quest-only').map((item, i) => ({ ...item, id: String(item.id || item.key || `item-${i+1}`) }));
    this.quantities = Object.fromEntries(this.items.map(item => [item.id, 0]));
    this.cartTotal = 0; this.balance = Number.isFinite(this.payload.balance) ? this.payload.balance : null;
    this.body.replaceChildren();
    this.balanceNode = make('div', 'rpg-panel-card__balance');
    this.body.append(this.balanceNode);
    this.itemList = make('div', 'rpg-panel-card__items');
    for (const item of this.items) {
      const card = make('article', 'rpg-panel-card__item'); card.dataset.itemId = item.id;
      const detail = make('div', 'rpg-panel-card__item-copy'); detail.append(make('b', '', item.name || item.title || item.id), make('p', '', item.description || item.summary || ''));
      const meta = make('small', 'rpg-panel-card__item-meta', `${Math.max(0,num(item.price))} ${this.currency}${item.type ? ` · ${item.type}` : ''}`); detail.append(meta);
      const stepper = make('div', 'rpg-quantity-stepper');
      const minus = make('button', '', '−'); minus.type='button';minus.dataset.panelAction='step';minus.dataset.itemId=item.id;minus.dataset.step='-1';minus.setAttribute('aria-label','减少数量');
      const count = make('b', '', '0'); count.dataset.quantity=item.id;
      const plus = make('button', '', '+'); plus.type='button';plus.dataset.panelAction='step';plus.dataset.itemId=item.id;plus.dataset.step='1';plus.setAttribute('aria-label','增加数量');
      stepper.append(minus,count,plus);card.append(detail,stepper);this.itemList.append(card);
    }
    this.body.append(this.itemList);
    if(!this.items.length)this.itemList.append(make('p','rpg-panel-card__location',this.payload.notice||'目前没有在售商品。'));
    this.serviceList = make('div', 'rpg-shop-services');
    for (const service of arr(this.payload.services || this.payload.upgrades)) {
      const row=make('section','rpg-shop-service');row.append(make('b','',service.name||service.title||'装备强化 / 定制'),make('p','',service.description||service.summary||'选择当前装备进行强化或定制。'));
      const select=make('select');select.dataset.serviceSelect=service.id||service.name||'service';select.append(new Option('选择要交付的装备',''));
      row.append(select);this.serviceList.append(row);
    }
    if (this.serviceList.childElementCount) this.body.append(this.serviceList);
    const checkout=make('button','rpg-panel-card__submit',this.payload.fixed?'核对订单':'确认所选商品');checkout.type='button';checkout.dataset.panelAction='checkout';this.body.append(checkout);this.checkoutButton=checkout;
    this.updateCart();
  }
  async afterMount() {
    try {
      const variables = await this.bridge?.readVariables?.(); if (!variables) return;
      this.variables = variables;
      const balance = variables.player_wallet ?? variables.player?.wallet ?? this.payload.balance;
      this.balance = Number.isFinite(balance) ? balance : null;
      this.renderEquipmentOptions(); this.updateCart();
    } catch (error) { this.status.textContent = error.message || '无法读取玩家装备与钱包'; }
  }
  renderEquipmentOptions() {
    for (const service of arr(this.payload.services || this.payload.upgrades)) {
      const select=this.serviceList.querySelector(`[data-service-select="${CSS.escape(String(service.id||service.name||'service'))}"]`);if(!select)continue;
      while(select.options.length>1)select.remove(1);
      const candidates=eligibleEquipment(this.variables||{},service);
      for(const item of candidates){const option=new Option(`${item.name}（${item.equipped?'穿戴中':'背包'}）`,item.id);select.add(option);}
    }
  }
  updateCart() {
    this.cartTotal=calculateCartTotal(this.items,this.quantities);
    this.balanceNode.textContent=`余额：${this.balance === null ? '待确认' : this.balance + ' ' + this.currency}　·　已选合计：${this.cartTotal} ${this.currency}`;
    for(const item of this.items){const node=this.itemList.querySelector(`[data-quantity="${CSS.escape(item.id)}"]`);if(node)node.textContent=String(this.quantities[item.id]||0);}
    if(this.checkoutButton)this.checkoutButton.disabled=this.cartTotal<=0||(this.balance !== null && this.cartTotal > this.balance);
    if((this.balance !== null && this.cartTotal > this.balance))this.status.textContent='余额不足，请减少数量或更换商品';
    else if(this.cartTotal>0)this.status.textContent='数量与总价已更新';
    else this.status.textContent=this.payload.notice||'请选择商品';
    for(const row of this.itemList.querySelectorAll('article[data-item-id]')){
      const id=row.dataset.itemId,item=this.items.find(x=>x.id===id);
      if(!item)continue;
      let label=row.querySelector('.item-stock');
      if(!label){label=make('small','item-stock');row.firstElementChild.append(label)}
      label.textContent=item.stock==null?'库存未登记 · 单次最多 20 件':'现货 '+item.stock+' 件';
      for(const key of row.querySelectorAll('[data-step]'))key.disabled=Number(key.dataset.step)>0?this.quantities[id]>=Math.min(item.stock??20,20):this.quantities[id]<=0;
    }
  }
  async handleClick(event) {
    const button=event.target.closest?.('[data-panel-action]');if(!button||!this.root.contains(button)||button.disabled||this.busy)return;
    if(button.dataset.panelAction==='step'){
      const id=button.dataset.itemId,step=num(button.dataset.step),ref=this.items.find(x=>x.id===id);
      if(!ref)return;
      this.pendingOrder=null;this.checkoutButton.textContent=this.payload.fixed?'核对订单':'确认所选商品';
      this.quantities[id]=Math.max(0,Math.min(20,ref.stock??20,(this.quantities[id]||0)+step));this.updateCart();return;
    }
    if(button.dataset.panelAction==='checkout'&&typeof this.payload.checkout==='function'){
      const items=this.items.filter(x=>this.quantities[x.id]>0).map(x=>({id:x.id,quantity:this.quantities[x.id],price:x.price}));
      if(!items.length)return;
      this.busy=true;button.disabled=true;
      try{
        const result=await this.payload.checkout(items,this.cartTotal,this.pendingOrder);
        if(result.preview){
          this.pendingOrder=result.preview;button.textContent='确认付款 · '+this.cartTotal+' Col';
          this.status.textContent=result.message;button.disabled=false;
        }else{
          this.pendingOrder=null;this.balance=result.balance;
          for(const ref of this.items){
            if(ref.stock!=null)ref.stock-=this.quantities[ref.id]||0;
            this.quantities[ref.id]=0;
          }
          this.updateCart();button.textContent='核对订单';
          const receipt=make('div','rpg-panel-card__balance',result.message);
          receipt.dataset.tradeReceipt=result.id;receipt.setAttribute('role','status');this.body.append(receipt);
          this.status.textContent='已写入余额与背包 · 不必再提交交易。';
        }
      }catch(e){this.status.textContent=e.message;button.disabled=false;button.textContent='重新核对';this.pendingOrder=null}
      finally{this.busy=false}
      return;
    }

    if(button.dataset.panelAction==='checkout'){
      const items=this.items.filter(x=>this.quantities[x.id]>0).map(x=>({id:x.id,quantity:this.quantities[x.id]}));
      try { const catalog=await loadArtifactCatalog(); if(items.some(x=>catalog.artifacts[x.id])){this.status.textContent='专属道具不能购买';return;} } catch {this.status.textContent='无法确认商品合法性';return;}
      const services=[...this.serviceList.querySelectorAll('select[data-service-select]')].map(s=>({serviceId:s.dataset.serviceSelect,equipmentId:s.value})).filter(x=>x.equipmentId);
      if((this.balance !== null && this.cartTotal > this.balance)){this.status.textContent='余额不足';return;}
      await this.submit(buildShopOrderMessage({shopId:this.payload.id||'',items,total:this.cartTotal,currency:this.currency,service:services.length?services:null}),button);return;
    }
    await super.handleClick(event);
  }
  actionFor(button) { return super.actionFor(button); }
}

export class QuestPanel extends InteractivePanel {
  render() {
    this.title.textContent=this.payload.title||this.payload.boardName||'委托板';
    this.quests=arr(this.payload.quests||this.payload.contracts).map((q,i)=>({...q,id:String(q.id||`quest-${i+1}`)}));
    this.selected=new Set();this.body.replaceChildren();
    if(this.payload.faction)this.body.append(make('p','rpg-panel-card__location',this.payload.faction));
    this.list=make('div','rpg-quest-list');
    for(const quest of this.quests){
      const card=make('article','rpg-quest-card');card.dataset.questId=quest.id;
      const top=make('div','rpg-quest-card__top');top.append(make('small','',quest.rank||quest.difficulty||'委托'),make('small','',quest.deadline||''));
      const title=make('b','',quest.title||quest.name||quest.id),desc=make('p','',quest.description||quest.summary||'');
      const reward=make('small','rpg-quest-card__reward',quest.reward?.summary||quest.rewardSummary||'报酬待确认');
      const check=make('label','rpg-quest-card__select');const input=make('input');input.type='checkbox';input.dataset.questSelect=quest.id;input.checked=false;
      const status=String(quest.status||'available');const statusLabel=status==='ready'||status==='complete'?'可交付':status==='accepted'||status==='active'?'进行中':'可接取';
      check.append(input,document.createTextNode(statusLabel));card.append(top,title,desc,reward,check);this.list.append(card);
    }
    if(!this.quests.length)this.list.append(make('p','rpg-panel-card__location',this.payload.notice||'没有开放的委托。'));
    this.body.append(this.list);
    const actions=make('div','rpg-quest-actions');this.acceptButton=make('button','rpg-panel-card__submit','接取所选委托');this.acceptButton.type='button';this.acceptButton.dataset.panelAction='quest-accept';
    this.deliverButton=make('button','rpg-panel-card__submit is-secondary','交付所选委托');this.deliverButton.type='button';this.deliverButton.dataset.panelAction='quest-deliver';
    actions.append(this.acceptButton,this.deliverButton);this.body.append(actions);this.updateSelection();
  }
  async afterMount() {
    try {
      this.artifactCatalog={quests:[],artifacts:{}};
      if(this.payload.personal===true){
        this.artifactCatalog=await loadArtifactCatalog();
        if(!this.bridge?.readonly?.())await syncArtifactStories(this.bridge,this.artifactCatalog).catch(()=>{});
      }
      this.variables=await this.bridge?.readVariables?.();
      const stored=arr(this.variables?.player_quests);
      for(const quest of this.quests){
        const record=stored.find(x=>String(x.id||x.questId)===quest.id);
        if(this.artifactCatalog.quests.some(q=>q.id===quest.id&&q.characterId))quest.status=record?.status||'available';
        else if(record&&['available',''].includes(String(quest.status||'available')))quest.status=record.status||'accepted';
        const label=this.list?.querySelector(`[data-quest-id="${CSS.escape(quest.id)}"] .rpg-quest-card__select`);
        if(label&&record&&quest.objectives){
          const progress=document.createElement('small')
          progress.textContent=quest.objectives.map(o=>(o.event||o.id)+' '+(record.counts?.[o.id]??(record.evidence?.includes(o.id)?1:0))+'/'+(o.count||1)).join(' · ')+(quest.requiresStory?' · 需真实剧情凭证':'')
          label.parentElement.querySelector('.mem-progress')?.remove()
          progress.className='mem-progress';label.after(progress)
        }
        if(label?.lastChild)label.lastChild.textContent=quest.status==='completed'?'已领取':quest.status==='ready'?'可交付':quest.status==='accepted'?'进行中':'可接取';
      }
    } catch {}
    this.updateSelection();
  }
  async handleChange(event) { if(event.target.matches?.('[data-quest-select]')){this._artifactClaimPending=null;this.deliverButton.textContent='交付所选委托';const id=event.target.dataset.questSelect;if(event.target.checked)this.selected.add(id);else this.selected.delete(id);this.updateSelection();} }
  updateSelection() {
    const chosen=this.quests.filter(q=>this.selected.has(q.id));
    const canAccept=chosen.some(q=>!['accepted','active','ready','complete','completed'].includes(String(q.status||'available')));
    const canDeliver=chosen.some(q=>q.characterId?q.status==='ready':['ready','complete','completed'].includes(String(q.status||'')));
    if(this.acceptButton)this.acceptButton.disabled=!canAccept;
    if(this.deliverButton)this.deliverButton.disabled=!canDeliver;
    if(this.status)this.status.textContent=chosen.length?`已选择 ${chosen.length} 项委托`:'可多选委托后统一提交';
  }
  async handleClick(event) {
    const button=event.target.closest?.('[data-panel-action]');if(!button||!this.root.contains(button)||button.disabled)return;
    if(button.dataset.panelAction==='quest-accept'||button.dataset.panelAction==='quest-deliver'){
      const action=button.dataset.panelAction==='quest-deliver'?'deliver':'accept';
      const selected=this.quests.filter(q=>this.selected.has(q.id));
      let quests=selected.filter(q=>action==='deliver'?(q.characterId?q.status==='ready':['ready','complete','completed'].includes(String(q.status||''))):!['accepted','active','ready','complete','completed'].includes(String(q.status||'available')));
      if(!quests.length){this.status.textContent=action==='deliver'?'所选委托中没有可交付项目':'所选委托中没有可接取项目';return;}
      try {
        await this.payload.verifySelection?.(quests,action);
        const catalog=this.payload.personal?await loadArtifactCatalog():{artifacts:{}};
        const special=quests.filter(q=>Object.values(catalog.artifacts).some(a=>a.questId===q.id));
        const confirmation=special.map(q=>q.id).sort().join('|');
        if(action==='deliver'&&special.length&&this._artifactClaimPending!==confirmation){
          this._artifactClaimPending=confirmation;button.textContent='再次确认领取专属奖励';this.status.textContent='专属奖励只能领取一次。再次点击确认。';return;
        }
        this._artifactClaimPending=null;this.deliverButton.textContent='交付所选委托';
        for(const q of special){
          if(action==='accept')await acceptArtifactQuest(this.bridge,catalog,q.id);
          else await claimArtifactQuest(this.bridge,catalog,q.id,true);
        }
        quests=quests.filter(q=>!special.includes(q));
        if(special.length)await this.afterMount();
        if(!quests.length)return;
      }catch(error){this.status.textContent=error.message;return;}
      if(this.busy||button.dataset.queued)return;
      const queued=await this.submit(buildQuestBatchMessage({boardId:this.payload.id||'',action,quests}),button);
      if(queued&&action==='accept'){
        try {
          const variables=await this.bridge.readVariables();
          const accepted=recordQuestAcceptance(variables.player_quests||[],this.payload.id||'',quests);
          await this.bridge.patchVariables({player_quests:accepted});
          this.variables={...variables,player_quests:accepted};
          for(const quest of quests)quest.status='accepted';
          this.selected.clear();for(const box of this.list.querySelectorAll('input'))box.checked=false;
          for(const label of this.list.querySelectorAll('.rpg-quest-card__select'))if(quests.some(q=>q.id===label.closest('[data-quest-id]')?.dataset.questId))label.lastChild.textContent='申请待确认';
          delete button.dataset.queued;
          this.payload.notify?.();
          this.updateSelection();this.status.textContent='委托申请已放入输入栏，确认受理后再计进度。';
        } catch(error) { this.status.textContent=`接取请求已排队，但本地记录未写入：${error.message}`; }
      }
      return;
    }
    await super.handleClick(event);
  }
}

export function mountInteractivePanel({ root, payload = {}, bridge } = {}) {
  const kind=String(root?.dataset?.panelKind||payload.type||'encounter').toLowerCase();
  const Panel=kind==='shop'?ShopPanel:kind==='quest'||kind==='questboard'?QuestPanel:EncounterPanel;
  return new Panel({root,payload:{...payload,type:kind},bridge});
}

export default InteractivePanel;

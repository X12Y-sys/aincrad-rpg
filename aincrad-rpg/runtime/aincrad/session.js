import { HostBridge, NamespaceStorage } from '../bridge/bridge.js';
import { normalizeAincradWire } from '../engine/aincrad-wire.js';
import { createRPBridge } from '../bridge/rp-hub-adapter.js';

export function hostWindow() {
  let current = window;
  for (let index = 0; index < 8; index++) {
    try {
      if (current.SillyTavern?.getContext || current.document.querySelector('#send_textarea') ||
          current.__vue_app__ || current.document.querySelector('#app')?.__vue_app__) return current;
      if (current.parent === current) break;
      current = current.parent;
    } catch { break; }
  }
  return null;
}

export function fillComposer(host, text) {
  const field = host?.document.querySelector('#send_textarea, textarea[placeholder="输入消息..."]');
  if (!field || field.disabled || field.readOnly) throw new Error('当前输入框不可用，可复制内容后手动发送。');
  const previous = field.value.trimEnd();
  if (previous === text || previous.endsWith('\n' + text)) return true;
  const set = Object.getOwnPropertyDescriptor(host.HTMLTextAreaElement.prototype, 'value').set;
  set.call(field, previous ? previous + '\n' + text : text);
  field.dispatchEvent(new host.Event('input', { bubbles: true }));
  field.focus();
  return true;
}

export function makeBridge({ readonly, battleId }) {
  const host = hostWindow();
  const rp = createRPBridge({ templateName: 'AINCRAD · 状态与交接' });
  if (!rp.adapter.host()?.template) rp.adapter.templateName = 'AINCRAD · 星夜琉璃';
  if (!rp.adapter.host()?.template) rp.adapter.templateName = null;
  const rpHost = rp.adapter.host()?.template ? rp : null;
  const context = () => host?.SillyTavern?.getContext?.();
  const st = context();
  const scope = rpHost?.getScope() || {
    characterId: String(st?.characterId ?? 'standalone'),
    branchId: String(st?.chatId ?? st?.getCurrentChatId?.() ?? 'main')
  };
  scope.scopeId ||= scope.characterId + '::' + scope.branchId;
  const namespace = 'AINCRAD.' + encodeURIComponent(scope.scopeId).replaceAll('%', '_');
  let storage;
  try { storage = host?.localStorage || window.localStorage; } catch {}
  const variables = new NamespaceStorage(namespace, storage);
  const adapter = {
    ...(rpHost?{host:()=>rpHost.adapter.host(),hasReceipt:e=>rpHost.adapter.hasReceipt(e)}:{}),
    getScope: () => scope,
    getDocument: () => host?.document || document,
    isGenerating: () => !!(rpHost?.isGenerating() || host?.document.querySelector('#stop_but')?.getClientRects().length),
    getLatestMessage: () => rpHost?.getLatestMessage() || context()?.chat?.filter(row => !row.is_user && !row.is_system).at(-1),
    async readVariables() {
      if (rpHost) return normalizeAincradWire(await rpHost.readVariables());
      return normalizeAincradWire(context()?.chatMetadata?.variables?.aincrad_state || variables.get('player.variables', {}));
    },
    async patchVariables(patch) {
      if (readonly() || this.isGenerating()) throw new Error('当前楼层无法写入存档。');
      if (rpHost) return rpHost.patchVariables(patch);
      const next = { ...await this.readVariables(), ...structuredClone(patch) };
      const current = context();
      if (current?.chatMetadata) {
        const locals = current.chatMetadata.variables ||= {};
        locals.aincrad_state = next;
        current.saveMetadata?.();
      } else variables.set('player.variables', next);
      return true;
    },
    async insertIntoComposer(text) {
      if (readonly() || this.isGenerating()) throw new Error('请在最新楼层且生成结束后提交。');
      return fillComposer(host, text);
    },
    async queueInteraction(text) { return this.insertIntoComposer(text); },
    subscribe(callback) { return rpHost?.subscribe(callback) || (() => {}); },
    exportBranchArchive(data) { return rpHost?.adapter.exportBranchArchive(data); },
    importBranchArchive(data, store) { return rpHost?.adapter.importBranchArchive(data, store); }
  };
  const battleNamespace = battleId ? namespace + '.battle.' + Array.from(battleId, c => c.codePointAt(0).toString(16)).join('_') : namespace;
  const bridge = new HostBridge({ namespace: battleNamespace, adapter });
  bridge.storage = new NamespaceStorage(battleNamespace, storage);
  bridge.campaignStorage=rpHost?.storage||variables
  // Expose only the existing variable bridge surface so RP-Hub regex scripts can
  // persist world_flags through the same scoped adapter as the battle host.
  const exposedBridge = Object.freeze({
    getScope: () => bridge.getScope(),
    readVariables: () => bridge.readVariables(),
    patchVariables: patch => bridge.patchVariables(patch),
    transactVariables: callback => bridge.transactVariables(callback)
  });
  for (const target of new Set([host, globalThis].filter(Boolean))) {
    try { Object.defineProperty(target, 'AINCRAD_HOST_BRIDGE', { configurable: true, writable: true, value: exposedBridge }); }
    catch { try { target.AINCRAD_HOST_BRIDGE = exposedBridge; } catch {} }
  }
  const history = bridge.storage;
  const write = history.set.bind(history);
  history.set = (key, value) => {
    if (readonly()) return true;
    const saved = write(key, value);
    if (battleId && key === 'battle.snapshot') variables.set(key, value);
    return saved;
  };
  if (rpHost && battleId && !history.get('battle.snapshot') && !readonly()) {
    const older = rpHost.storage.get('battle.snapshot');
    if (older && (older.战斗ID === battleId || older.战斗名称 === battleId)) history.set('battle.snapshot', older);
  }
  return bridge;
}

export async function loadDictionaries(names) {
  const entries = await Promise.all(names.map(async name => {
    const response = await fetch(new URL('../data-schemas/' + name + '.json', import.meta.url), {
      signal: AbortSignal.timeout(9000)
    });
    if (!response.ok) throw new Error('静态数据字典无法读取：' + name);
    return [name, await response.json()];
  }));
  const dictionaries = Object.fromEntries(entries);
  const base = new URL('../../dev/', import.meta.url);
  const absolute = value => new URL(value, base).href;
  for (const group of [dictionaries.portraits?.portraits, dictionaries.portraits?.fallbacks]) {
    for (const record of Object.values(group || {})) {
      for (const form of [record, ...Object.values(record.forms || {})]) {
        if (form.src) form.src = absolute(form.src);
      }
    }
  }
  for (const floor of Object.values(dictionaries.maps?.floors || {})) {
    for (const key of ['background', 'duel', 'highRes', 'biomeHighRes', 'fallbackSvg']) {
      if (floor.scene?.[key]) floor.scene[key] = absolute(floor.scene[key]);
    }
  }
  return dictionaries;
}

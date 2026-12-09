import { mountInteractivePanel } from '../ui/panel-host.js';
import { repairJSON } from '../engine/repair.js';
import { loadDictionaries, makeBridge } from './session.js';

export async function mountStatic({ root, payload, kind, readonly }) {
  const input = repairJSON(payload);
  const names = { encounter: ['encounters'], shop: ['shops', 'items'], quest: ['quests'] }[kind] || [];
  const data = await loadDictionaries(['portraits', ...names]);
  const type = kind === 'quest' ? 'quest' : kind === 'generic' ? input.type || 'encounter' : kind;
  const records = { encounter: data.encounters?.encounters, shop: data.shops?.shops, quest: data.quests?.boards || data.quests?.quests };
  const preset = records[kind]?.[input.id] || {};
  const merged = { ...preset, ...input, type, portraits: data.portraits.portraits, fallbacks: data.portraits.fallbacks };
  if (kind === 'shop') {
    merged.currency = 'Col';
    const quotes = merged.items || (merged.itemIds || []).map(id => ({ id }));
    merged.items = quotes.map(item => ({ ...data.items.items[item.id], ...item }))
      .filter(item => item.id && Number.isFinite(item.price));
  }
  if (kind === 'quest') merged.currency = 'Col';
  const panel = mountInteractivePanel({ root, payload: merged, bridge: makeBridge({ readonly }) });
  return { destroy() { panel.destroy(); } };
}

import { CharacterSheet, DEFAULT_PROGRESSION } from '../ui/character-sheet.js';
import { StatusPanelCore, installArchiveControls } from '../ui/status-panel-core.js';
import { loadDictionaries, makeBridge } from './session.js';

export async function mountStaticSheet(root) {
  const bridge = makeBridge({ readonly: () => false });
  const data = await loadDictionaries(['progression', 'portraits']);
  const formulas = data.progression || DEFAULT_PROGRESSION;
  const portraitChoices = (formulas.portraitChoices || []).map(item => {
    const portrait = data.portraits.portraits?.[item.id] || {};
    return { ...item, ...portrait, ...portrait.forms?.[portrait.defaultForm || 'default'] };
  });
  root.replaceChildren();
  const sheet = new CharacterSheet({ root, bridge, formulas, dictionaries: { ...formulas, portraitChoices } });
  const core = new StatusPanelCore({ bridge });
  await sheet.mount();
  await core.syncLatest();
  await sheet.service.reconcileProgression();
  await sheet.refresh();
  if (bridge.getDocument().querySelector('#app')?.__vue_app__) installArchiveControls(root, core);
  window.AINCRAD_SHEET = { sheet, core, bridge };
}

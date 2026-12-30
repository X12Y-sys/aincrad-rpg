import * as Loadout from '../engine/loadout.js';
import {formBook,variants} from '../aincrad/skill-forms.js';
import {roseLayer,roseForecast} from '../effects/rose-field.js';
import { roleInk, readMeter, renderMeter, refreshMeter, styleActor } from './resource-hud.js';
import {configureProtection} from '../engine/rules-and-grid.js'
import { CombatEngine, Grid } from '../engine/rules-and-grid.js';
import { BeamSearchAI } from '../engine/ai.js';
import { UnitBuilder } from '../engine/unit-builder.js';
import { loadArtifactCatalog, recordArtifactBattle } from '../engine/character-artifacts.js';
import { enactId, immersed } from '../engine/akane.js';
import { repairBattlePayload } from '../engine/repair.js';
import { cropSvg } from '../portrait/svg-cropper.js';
import { PortraitManager } from '../portrait/portrait-manager.js';
import { StageRenderer, computeRangePreview, findMovePath, parseSkillMetadata } from '../effects/stage-renderer.js';
import { AtlasManager } from '../effects/atlas-manager.js';
import { createBridge } from '../bridge/bridge.js';
import { LedgerManager } from './status-panel-core.js';
import { PerspectiveStage, WORLD_SIZE } from './perspective-stage.js';
import installedSceneWebp from '../../assets/scenes/installed-webp.js';
import effectManifest from '../../assets/effects/manifest.js';
import { EffectAtlas } from '../effects/effect-atlas.js';
import {
  buildEntryPlan, buildEntryTimeline, buildCameraSet, buildDrawLines,
  ENTRY, entryTitle, entryTitleUnits, isSurpriseStart, easeInOut, interpolateCamera
} from './entrance-cinematics.js';

const hasDamageEffect=effects=>(effects||[]).some(e=>e.类型==='造成伤害'||e.类型==='条件执行'&&(hasDamageEffect(e.满足时)||hasDamageEffect(e.不满足时)));
const PAGE_SKELETON = "<main id=\"game\" class=\"game commands-off\" aria-label=\"通用 RPG 战斗\">\n<div class=\"viewport\" id=\"viewport\" aria-label=\"2.5D 战场，可拖动与缩放查看\"><canvas id=\"sceneryFar\" class=\"scenery-far\" width=\"64\" height=\"45\" aria-hidden=\"true\"></canvas><div id=\"world\" class=\"world\"><img class=\"scenery\" src=\"\" alt=\"战场\"><svg id=\"introShade\" class=\"intro-shade\" viewBox=\"0 0 2000 1400\" aria-hidden=\"true\"></svg><div id=\"introZoneA\" class=\"intro-zone ally\" aria-hidden=\"true\"></div><div id=\"introZoneB\" class=\"intro-zone foe\" aria-hidden=\"true\"></div><div id=\"runeLayer\" class=\"rune-layer\"></div><div class=\"intro-wipe\" aria-hidden=\"true\"><svg id=\"introGrid\" class=\"intro-grid\" viewBox=\"0 0 2000 1400\"></svg></div><svg id=\"ground\" class=\"ground\" viewBox=\"0 0 2000 1400\" aria-label=\"战场格线与能力范围\"></svg><svg id=\"path\" class=\"path\" viewBox=\"0 0 2000 1400\" aria-hidden=\"true\"></svg><canvas id=\"mapEffects\" class=\"map-effects\" width=\"2000\" height=\"1400\" data-world-canvas=\"true\" aria-hidden=\"true\"></canvas><div id=\"landRing\" class=\"land-ring\" aria-hidden=\"true\"></div><div id=\"figures\"></div><div id=\"mapFloats\" class=\"map-floats\" aria-hidden=\"true\"></div></div></div><div class=\"speedlines\" aria-hidden=\"true\"></div><div class=\"vignette\" aria-hidden=\"true\"></div>\n<header class=\"top\"><div class=\"place\"><span></span><small id=\"objective\"></small><output id=\"feastStatus\" class=\"feast-status\" aria-live=\"polite\" hidden></output></div><div class=\"party-wrap\"><button id=\"partyPrev\" class=\"party-page prev\" aria-label=\"上一页队伍\" hidden>‹</button><div class=\"party-label\"><span id=\"partyCount\"></span><span>点选人物 · 指示 / 操控 / 详情</span></div><div id=\"party\" class=\"party\" aria-label=\"己方队伍\"></div><button id=\"partyNext\" class=\"party-page next\" aria-label=\"下一页队伍\" hidden>›</button></div></header>\n<div id=\"timeline\" class=\"timeline\" aria-label=\"行动顺序\"></div>\n<div class=\"right-dock\"><div class=\"battle-meta\"><span id=\"counts\"></span><div class=\"battle-tools\"><button id=\"autoBattle\" class=\"icon speed auto\" aria-pressed=\"false\" aria-label=\"全自动：主角也交给指示行动\"><i aria-hidden=\"true\"></i>自动</button><button id=\"skip\" class=\"icon speed\" title=\"跳过演出（Esc）\" hidden>跳过</button><button id=\"speed\" class=\"icon speed\" aria-label=\"演出倍速，点击切换\">1×</button><button id=\"fullscreen\" class=\"icon speed\" aria-label=\"全屏\" hidden>全屏</button><button id=\"settingsButton\" class=\"icon speed\" aria-label=\"战斗设置\">⚙</button></div></div><div class=\"camera-tools\"><button id=\"zoomIn\" aria-label=\"放大视野\" data-g=\"＋\"></button><button id=\"focus\" aria-label=\"定位当前人物\" data-g=\"◎\"></button><button id=\"zoomOut\" aria-label=\"拉远视野\" data-g=\"－\"></button><button id=\"enemyButton\" aria-label=\"查看敌方人物\" data-g=\"敌\"></button></div></div>\n<div id=\"guide\" class=\"guide\" role=\"status\"></div>\n<nav id=\"commands\" class=\"commands sao-dock\" aria-label=\"行动\"><button id=\"move\"><i>◇</i><span>移动</span><small>移动额度</small></button><button id=\"ability\"><i>✧</i><span>能力</span><small>选择</small></button><button id=\"items\" hidden><i>❖</i><span>道具</span><small></small></button><button id=\"flee\"><i>⇢</i><span>撤离</span><small>掷骰</small></button><button id=\"end\"><i>⌁</i><span>结束回合</span></button></nav>\n<section id=\"abilityMenu\" class=\"ability-menu ink\" aria-label=\"能力列表\" hidden><div class=\"panel-title\"><span>能力</span><button id=\"closeAbility\" aria-label=\"收起能力\">×</button></div><div class=\"ability-body\"><div id=\"abilityList\" class=\"ability-list\"></div><div id=\"abilityInfo\" class=\"ability-info\"></div></div></section>\n<button id=\"aimBubble\" class=\"aim-bubble\" hidden aria-hidden=\"true\" tabindex=\"-1\"></button><section id=\"forecast\" class=\"forecast ink\" aria-label=\"行动预览\" hidden><div class=\"panel-title\"><span id=\"forecastName\"></span><button id=\"cancel\" aria-label=\"取消当前选择\">×</button></div><div class=\"forecast-body\"><div id=\"forecastMeta\" class=\"forecast-meta\"></div><div id=\"aimTools\" class=\"aim-tools\"></div><div id=\"affected\" class=\"affected\"></div></div><div class=\"forecast-footer\"><span id=\"warning\"></span><button id=\"confirm\" class=\"primary\">发动</button></div></section>\n<div id=\"unitMenu\" class=\"unit-menu ink\" hidden aria-label=\"人物菜单\"><div class=\"panel-title\"><span id=\"menuName\"></span><button id=\"closeUnitMenu\" aria-label=\"收起人物菜单\">×</button></div><div id=\"menuResource\" class=\"menu-resource\"></div><div id=\"controlRow\" class=\"menu-row\"><span>操控</span><button data-control=\"否\">自动</button><button data-control=\"是\">操控</button></div><div id=\"strategyRow\" class=\"menu-row\"><span>指示</span><button data-strategy=\"攻击\">攻击</button><button data-strategy=\"防御\">防御</button><button data-strategy=\"均衡\">均衡</button></div><button id=\"inspect\" class=\"inspect-link\">查看详情 <span>↗</span></button></div>\n<div class=\"bottom-hud\"><div id=\"actorCard\" class=\"actor-card\"></div></div>\n<section id=\"handoff\" class=\"handoff ink\" hidden><span id=\"handoffText\">行动已交出，等待后续局势</span><button id=\"sendReport\" class=\"primary\" hidden>交给正文</button><button id=\"viewReport\">行动摘要</button><button id=\"copyReport\">复制回报</button></section>\n<div id=\"veil\" class=\"veil\" hidden></div>\n<aside id=\"detail\" class=\"detail ink\" role=\"dialog\" aria-modal=\"true\" aria-label=\"人物详情\" hidden><button id=\"closeDetail\" class=\"modal-close\" aria-label=\"关闭人物详情\">×</button><div id=\"detailPortrait\" class=\"detail-portrait\"></div><div class=\"detail-body\"><div id=\"detailName\" class=\"detail-name\"></div><nav id=\"detailTabs\" class=\"detail-tabs\" aria-label=\"人物资料\"><button data-tab=\"数值\">数值</button><button data-tab=\"能力\">能力</button><button data-tab=\"状态\">状态</button></nav><div id=\"detailContent\" class=\"detail-content\"></div></div></aside>\n<aside id=\"enemyDrawer\" class=\"drawer ink\" hidden aria-label=\"敌方人物\"><div class=\"panel-title\"><span>敌方人物</span><button id=\"closeEnemies\" aria-label=\"关闭敌方人物\">×</button></div><div id=\"enemyList\"></div></aside>\n<aside id=\"settings\" class=\"drawer ink\" hidden aria-label=\"战斗设置\"><div class=\"panel-title\"><span>战斗设置</span><button id=\"closeSettings\" aria-label=\"关闭战斗设置\">×</button></div><label class=\"check\"><input id=\"roleSound\" type=\"checkbox\" checked>技能音效</label><label class=\"check\"><input id=\"roleEco\" type=\"checkbox\">节能特效</label><label class=\"ms-audio\">音量 <input type=\"range\" min=\"0\" max=\"100\" value=\"68\" id=\"roleVolume\"><output id=\"roleLevel\">68%</output></label><label class=\"check\"><input id=\"short\" type=\"checkbox\">简短演出</label><details><summary>作者入口 · 中文数据</summary><p class=\"muted\">开战数据或正文接续快照。接续只装载当前值，不重算正文。</p><textarea id=\"dataInput\" aria-label=\"中文战场数据\" rows=\"9\" spellcheck=\"false\"></textarea><button id=\"applyData\" class=\"secondary\">应用数据</button><button id=\"copyState\" class=\"secondary\">复制当前快照</button><p id=\"dataError\" role=\"alert\"></p><div id=\"supportInfo\" class=\"muted\"></div></details></aside>\n<section id=\"reportPanel\" class=\"report-panel ink\" role=\"dialog\" aria-modal=\"true\" aria-label=\"行动摘要\" hidden><div class=\"panel-title\"><span id=\"reportTitle\">行动摘要</span><button id=\"closeReport\" aria-label=\"关闭行动摘要\">×</button></div><div id=\"reportReadable\"></div><details><summary>中文回报</summary><pre id=\"reportJson\"></pre></details><button id=\"copyReport2\" class=\"primary\">复制回报</button></section>\n<section id=\"dice\" class=\"dice-panel\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"diceTitle\" hidden><div class=\"dice-card\"><h2 id=\"diceTitle\">撤 离</h2><p class=\"dice-rule\" id=\"diceRule\"></p><div class=\"d20\" id=\"d20\" aria-live=\"polite\"><svg viewBox=\"-60 -60 120 120\" aria-hidden=\"true\"><polygon class=\"d20-shell\" points=\"0,-54 47,-27 47,27 0,54 -47,27 -47,-27\"/><polygon class=\"d20-face\" points=\"0,-34 30,18 -30,18\"/><path class=\"d20-edge\" d=\"M0,-54 0,-34 M47,-27 30,18 M47,27 30,18 M0,54 30,18 M0,54 -30,18 M-47,27 -30,18 M-47,-27 -30,18 M-47,-27 0,-34 M47,-27 0,-34\"/></svg><b id=\"d20Num\">?</b></div><p class=\"dice-out\" id=\"diceOut\"></p><div class=\"dice-acts\" id=\"diceActs\"><button id=\"diceRoll\" class=\"primary\">掷骰</button><button id=\"diceCancel\">取消</button></div></div></section>\n\n<section id=\"encounter\" class=\"encounter ink\"><small></small><h1>交锋</h1><p id=\"encounterText\">交锋地点已经确定。按下开始，进入战场。</p><div class=\"encounter-party\" id=\"encounterParty\"></div><div class=\"encounter-actions\"><button id=\"gateTalk\" hidden>交流</button><button id=\"gateFlee\" hidden>逃跑</button><button id=\"gateAuto\" title=\"主角也交给 AI，整场自动打完\">自动</button><button id=\"start\" class=\"primary\">战斗</button></div></section>\n<section id=\"execution\" class=\"execution\" aria-hidden=\"true\" hidden></section><section id=\"duel\" class=\"duel\" role=\"status\" hidden><div id=\"duelActor\" class=\"duel-strip\"></div><div id=\"duelTargets\" class=\"duel-strip\"></div></section>\n<div id=\"resultSplash\" class=\"result-splash\" hidden aria-live=\"polite\"><div class=\"rs-band\"><small class=\"rs-kicker\"></small><strong class=\"rs-title\"></strong><div class=\"rs-stats\"></div></div></div><div id=\"turnBanner\" class=\"turn-banner\" hidden aria-live=\"polite\"><div class=\"tb-band\"><div class=\"tb-eye\"></div><div class=\"tb-text\"><span class=\"tb-side\"></span><span class=\"tb-dot\">·</span><strong class=\"tb-name\"></strong><div class=\"tb-ap\"></div></div></div></div><div id=\"comboStamp\" class=\"combo-stamp\" hidden></div><svg id=\"tracer\" class=\"tracer\" hidden aria-hidden=\"true\"></svg><div id=\"wipe\" class=\"wipe\" hidden aria-hidden=\"true\"><i></i></div><div class=\"gate-dim\" aria-hidden=\"true\"></div><div class=\"gate-grade\" aria-hidden=\"true\"></div><div id=\"locTag\" class=\"loc-tag\" aria-hidden=\"true\" hidden><small></small><b></b><i></i></div><div id=\"battleIntro\" class=\"battle-intro\" hidden aria-hidden=\"true\"></div><div class=\"gate-bars\" aria-hidden=\"true\"><i></i><i></i></div>\n<div id=\"toast\" class=\"toast\" role=\"status\" hidden></div>\n</main>";
const DEFAULT_SCENE = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1400" viewBox="0 0 2000 1400"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#6c95a3"/><stop offset=".7" stop-color="#d5d9bf"/><stop offset="1" stop-color="#7f986e"/></linearGradient><linearGradient id="g" x2="0" y2="1"><stop stop-color="#7f986e"/><stop offset=".5" stop-color="#5d7c54"/><stop offset="1" stop-color="#3b563c"/></linearGradient></defs><rect width="2000" height="350" fill="url(#sky)"/><path d="M0 325 L0 245 Q500 215 1000 248 T2000 238 L2000 325 Z" fill="#52705d" opacity=".6"/><rect y="325" width="2000" height="1075" fill="url(#g)"/><path d="M-40 520 Q500 500 1000 520 T2040 512 M-40 780 Q500 755 1000 780 T2040 770 M-40 1080 Q500 1055 1000 1080 T2040 1068" fill="none" stroke="#f7ecc2" stroke-width="3" opacity=".12"/></svg>'
);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Presentation-only translations: renderer metadata and engine values remain untouched.
const WEAPON_LABELS = Object.freeze({slash:'斩击',thrust:'突刺',impact:'打击',ranged:'远程',arcane:'术法'});
const ELEMENT_LABELS = Object.freeze({thunder:'雷',neutral:'无属性',fire:'火',ice:'冰',lightning:'雷',dark:'暗',light:'光',wind:'风',water:'水',earth:'土',blood:'血',spirit:'精神',wood:'木'});
const TACTICAL_STATUS_LABELS = Object.freeze({blinded:'致盲',chilled:'冷却迟滞',grounded:'断翼失稳','silenced-sense':'静音破隐','shocked-cut':'感电连携截断',weakened:'破甲衰弱',exposed:'破绽'});
export function abilityDisplayMetadata(meta) {
  const weapon = WEAPON_LABELS[meta.weapon] || '其他';
  const element = ELEMENT_LABELS[meta.element] || '其他属性';
  return {weapon, element, mark:meta.element === 'neutral' ? '武' : element.slice(0,1)};
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const cellKey = p => `${p.列},${p.行}`;
const sameCell = (a, b) => !!a && !!b && a.列 === b.列 && a.行 === b.行;
const living = u => (u?.当前资源?.生命 ?? 0) > 0 && !u?.濒死 && !u?.downed && !u?.永久死亡 && !u?.退场;
const onBoard = u => !!u && !u.永久死亡 && !u.permanentDeath && !u.退场;
const downed = u => !!u && (u.濒死 === true || u.downed === true || (u.状态 || []).some(s => s?.名称 === '濒死'));
const num = v => Math.round(Number(v) || 0);
const inventoryRoot = inventory => inventory && typeof inventory === 'object' && !Array.isArray(inventory) &&
  inventory.items && typeof inventory.items === 'object' ? inventory.items : inventory;
const inventoryQuantity = (inventory, itemId) => {
  const root = inventoryRoot(inventory);
  const record = Array.isArray(root) ? root.find(row => (row?.item_id ?? row?.itemId ?? row?.id) === itemId) :
    root && typeof root === 'object' ? root[itemId] : null;
  return typeof record === 'number' ? record : Number(record?.quantity ?? record?.数量 ?? 0);
};
const unitName = u => u?.显示名称 || u?.出场称呼 || '—';
const floorKey = value => {
  if (value == null) return null;
  if (typeof value === 'number' && Number.isFinite(value)) return `F${String(Math.trunc(value)).padStart(2, '0')}`;
  if (typeof value === 'object') return floorKey(value.floorId ?? value.id ?? value.楼层 ?? value.floor ?? value.层级);
  const text = String(value).trim();
  const match = text.match(/F\s*0*(\d{1,3})/i) || text.match(/第\s*(\d{1,3})\s*层/);
  if (match) return `F${String(Number(match[1])).padStart(2, '0')}`;
  if (/^\d{1,3}$/.test(text)) return `F${String(Number(text)).padStart(2, '0')}`;
  return null;
};
function inferBattleFloor(payload, dictionaries) {
  const maps = dictionaries?.maps?.floors || {};
  const direct = [
    payload?.生态?.floorId, payload?.生态?.楼层, payload?.floorId, payload?.floor,
    payload?.楼层, payload?.地图, payload?.地图?.floorId, payload?.地图?.楼层,
    payload?.遭遇?.floorId, payload?.遭遇?.id, payload?.遭遇预设?.floorId, payload?.遭遇预设?.id,
    payload?.遭遇预设ID, payload?.presetId, payload?.preset, payload?.地点, payload?.战斗名称, payload?.id, payload?.遭遇ID
  ];
  for (const value of direct) {
    const key = floorKey(value);
    if (key && maps[key]) return key;
  }
  const units = [
    ...(Array.isArray(payload?.单位) ? payload.单位 : []),
    ...(Array.isArray(payload?.己方) ? payload.己方 : []),
    ...(Array.isArray(payload?.敌方) ? payload.敌方 : [])
  ];
  for (const unit of units) {
    const key = floorKey(unit?.floorId ?? unit?.层级 ?? unit?.楼层 ?? unit?.floor);
    if (key && maps[key]) return key;
    const id = unit?.档案ID || unit?.id || unit?.enemyId || unit?.bossId;
    const record = dictionaries?.bosses?.bosses?.[id] || dictionaries?.enemies?.enemies?.[id] || dictionaries?.bosses?.[id] || dictionaries?.enemies?.[id];
    const recordKey = floorKey(record?.floorId ?? record?.floor);
    if (recordKey && maps[recordKey]) return recordKey;
  }
  return maps.F01 ? 'F01' : null;
}
const BIOME_IDS = Object.freeze([
  't0-meadow', 't1-forest', 't2-marsh', 't3-desert', 't4-volcano',
  't5-glacier', 't6-ruins', 't7-sky', 't8-abyss', 't9-ruby-palace'
]);
const BIOME_RIM_COLORS = Object.freeze({
  't0-meadow': 'rgba(255, 244, 196, 0.36)',
  't1-forest': 'rgba(182, 236, 152, 0.34)',
  't2-marsh': 'rgba(150, 236, 224, 0.34)',
  't3-desert': 'rgba(255, 220, 148, 0.36)',
  't4-volcano': 'rgba(255, 142, 76, 0.44)',
  't5-glacier': 'rgba(196, 244, 255, 0.42)',
  't6-ruins': 'rgba(224, 206, 168, 0.32)',
  't7-sky': 'rgba(210, 238, 255, 0.42)',
  't8-abyss': 'rgba(136, 178, 236, 0.38)',
  't9-ruby-palace': 'rgba(255, 204, 128, 0.44)'
});
const BIOME_AMBIENT = Object.freeze({
  't0-meadow': { count: 34, color: '#fff7d4', alt: '#b8f2d0', vx: [0.22, 0.55], vy: [-0.22, 0.14], r: [1.5, 3.6], style: 'mote' },
  't1-forest': { count: 36, color: '#e6f7b8', alt: '#8be0a4', vx: [-0.14, 0.28], vy: [-0.12, 0.24], r: [1.6, 3.8], style: 'mote' },
  't2-marsh': { count: 32, color: '#a8fff2', alt: '#d9ffea', vx: [-0.25, 0.25], vy: [-0.30, -0.05], r: [1.8, 3.8], style: 'firefly' },
  't3-desert': { count: 40, color: '#ffe5b0', alt: '#e8b66e', vx: [0.65, 1.45], vy: [-0.12, 0.16], r: [1.2, 2.8], style: 'dust' },
  't4-volcano': { count: 44, color: '#ff9642', alt: '#ffd878', vx: [-0.24, 0.35], vy: [-1.15, -0.45], r: [1.5, 3.6], style: 'ember' },
  't5-glacier': { count: 48, color: '#f2fcff', alt: '#b6ecff', vx: [-0.35, 0.45], vy: [0.35, 0.95], r: [1.6, 3.8], style: 'snow' },
  't6-ruins': { count: 30, color: '#efe2c4', alt: '#c8b896', vx: [-0.15, 0.22], vy: [-0.16, 0.16], r: [1.4, 3.0], style: 'mote' },
  't7-sky': { count: 34, color: '#ffffff', alt: '#bae6ff', vx: [0.25, 0.72], vy: [-0.18, 0.12], r: [2.0, 4.2], style: 'mote' },
  't8-abyss': { count: 36, color: '#8ab4f8', alt: '#c084fc', vx: [-0.22, 0.22], vy: [-0.55, -0.14], r: [1.8, 4.0], style: 'firefly' },
  't9-ruby-palace': { count: 42, color: '#ffd98a', alt: '#ff6e84', vx: [-0.18, 0.26], vy: [-0.62, -0.18], r: [1.6, 3.8], style: 'ember' }
});
function biomeIdForFloor(floorId) {
  const key = floorKey(floorId);
  if (!key) return BIOME_IDS[0];
  const n = Math.max(1, Math.min(100, Number(key.slice(1)) || 1));
  return BIOME_IDS[Math.min(BIOME_IDS.length - 1, Math.floor((n - 1) / 10))];
}
// Resolve images alongside the installed scene manifest. A pinned card can map that unchanged manifest to a known-good asset revision.
const battleAssetRoot=typeof import.meta.resolve==='function'?new URL('../../',import.meta.resolve('../../assets/scenes/installed-webp.js')):new URL('../../',import.meta.url);
function resolveSceneAsset(path) {
  if (!path || /^(?:data:|blob:|https?:|\/\/|\/)/i.test(String(path))) return path;
  const value = String(path);
  if (/^(?:(?:\.\.\/|\.\/)+)?assets\//.test(value)) {
    const relative = value.replace(/^(?:\.\.\/|\.\/)+/, '');
    return new URL(relative,battleAssetRoot).href;
  }
  return typeof document !== 'undefined' ? new URL(value, document.baseURI).href : value;
}
function packagedHighRes(override, directory, filename, installed) {
  const path = filename && `../assets/scenes/${directory}${filename}`;
  const candidate = override || path;
  // A package inventory covers its conventional files only. Custom URLs and
  // legacy dictionaries without an inventory continue to use image fallback.
  if (path && Array.isArray(installed) && resolveSceneAsset(candidate) === resolveSceneAsset(path) && !installed.includes(filename)) return null;
  return candidate;
}
function buildSceneCandidates({ floorId = null, floorScene = {}, suppliedScene = {}, kind = 'background', knownHighResScenes } = {}) {
  const explicit = kind === 'duel'
    ? (suppliedScene?.duel || suppliedScene?.background || suppliedScene?.src)
    : (suppliedScene?.background || suppliedScene?.src);
  const fKey = floorKey(floorId);
  const biomeId = suppliedScene?.biomeId || floorScene?.biomeId || biomeIdForFloor(fKey);
  const floorHighRes = packagedHighRes(floorScene?.highRes, '', fKey && `${fKey.toLowerCase()}.webp`, knownHighResScenes?.floors);
  const biomeHighRes = packagedHighRes(biomeId===floorScene?.biomeId?floorScene?.biomeHighRes:null, 'biomes/', biomeId && `${biomeId}.webp`, knownHighResScenes?.biomes);
  const floorFallbackSvg = kind === 'duel'
    ? (floorScene?.fallbackSvg || floorScene?.duel || floorScene?.background || floorScene?.src)
    : (floorScene?.fallbackSvg || floorScene?.background || floorScene?.src);
  const preferred = fKey === 'F100' ? [floorHighRes, biomeHighRes] : [biomeHighRes, floorHighRes];
  const raw = [...preferred, explicit, floorFallbackSvg, new URL("assets/scenes/starlit.jpg",battleAssetRoot).href, DEFAULT_SCENE];
  const seen = new Set(), out = [];
  for (const item of raw) {
    if (!item) continue;
    const resolved = resolveSceneAsset(item);
    if (resolved && !seen.has(resolved)) { seen.add(resolved); out.push(resolved); }
  }
  return out;
}
const unitCenter = (perspective, unit) => perspective.unitCenter(unit);
const temporaryAP = unit => Math.max(0, AP_COUNT(unit) - (unit.行动点上限 ?? 2));
const apText = unit => `${AP_COUNT(unit)}/${unit.行动点上限 ?? 2}${temporaryAP(unit) ? ' · 临时 +' + temporaryAP(unit) : ''}`;
const AP_COUNT = unit => Math.max(0, Number(unit?.当前行动点) || 0);

function svgFace(record, unit, region = 'avatar') {
  const width = Math.max(1, Number(record?.width) || 1);
  const height = Math.max(1, Number(record?.height) || 1);
  return cropSvg({
    src: record?.src || '', sourceWidth: width, sourceHeight: height,
    region: record?.[region] || (region === 'eye' ? [.18, .22, .64, .12] : [.18, .06, .64, .42]),
    label: `${unitName(unit)}${region === 'eye' ? '眼部' : '头像'}`,
    className: 'portrait-crop', fit: 'meet'
  });
}
function hpTierClass(value, max) {
  const ratio = (Number(value) || 0) / Math.max(1, Number(max) || 1);
  return ratio <= .25 ? 'hp-low' : ratio <= .55 ? 'hp-mid' : 'hp-high';
}
function gaugeMarkup(label, value, max, type = '', trailPct = null, shield = '', shieldValue = 0) {
  const pct = clamp((Number(value) || 0) / Math.max(1, Number(max) || 1) * 100, 0, 100);
  const hpClass = !type ? `hp ${hpTierClass(value, max)}` : type;
  const trail = !type && trailPct != null && trailPct > pct
    ? `<span class="gauge-trail" style="width:${clamp(trailPct, pct, 100).toFixed(1)}%"></span>`
    : `<span class="gauge-trail" style="width:${pct.toFixed(1)}%"></span>`;
  return `<div class="gauge ${hpClass}"><div class="gauge-label"><span>${label}</span><span>${shieldValue?`<b class="shield-count">盾 ${num(shieldValue)}</b>`:""}${num(value)} / ${num(max)}</span></div><div class="gauge-bar">${!type ? trail : ''}<i style="width:${pct.toFixed(1)}%">${shield}</i></div></div>`;
}
export function damageEventsOf(events) {
  return (events || []).map(e=>e.类型==='技能'?{类型:'资源支付',目标:e.行动者,支付:e.支付}:e).filter(e => ['治疗','获得护盾','闪避','门禁斥力','满推过载','太阳满溢','被虹夏敲了一下','生命代价','护盾','护盾消耗','醉意','BPM','临时AP','节奏结算','鬼神锁血','锁血','净化','撞障重拍','邻柱回响','失衡增加','资源支付','伤害', '恢复', '状态施加', '失衡', '濒死', '永久死亡', '濒死救援'].includes(e?.类型));
}
export function attackTier(events, targets) {
  if ((events || []).some(e => e.暴击 === '是' || e.暴击 === true)) return '极重';
  const damage = (events || []).filter(e => e.类型 === '伤害').reduce((n, e) => n + (Number(e.生命损失??e.实际损失??e.伤害) || 0) + (Number(e.护盾损失) || 0), 0);
  const maxHp = Math.max(1, ...(targets || []).map(u => Number(u.当前数值?.最大生命 || u.常态数值?.最大生命) || 1));
  return damage >= maxHp * .35 ? '极重' : damage >= maxHp * .2 ? '重' : damage >= 20 ? '中' : '轻';
}

export class BattleHost {
  constructor({
    root, payload, bridge = null, dictionaries = {}, atlasManifest = {},
    portraits = {}, fallbacks = {}, scene = null, onReport = null, resumeSnapshot = null, battleId = null,
    continuation = false, rewardResolver = null, reducedMotion = null, showEncounter = false, immediateStart = false,
    workbench, sandbox, testMode = false
  } = {}) {
    if (!root) throw new Error('BattleHost 需要 root 元素');
    this.root = root;
    if(!root.closest('[data-aincrad-theme]')) root.dataset.aincradTheme='starlit-glass';
    this.testMode = testMode;
    this.workbench = Boolean(workbench ?? sandbox ?? (globalThis.__AINCRAD_WORKBENCH__ === true));
    this.bridge = bridge || createBridge(this.workbench ? { namespace: 'aincrad-workbench' } : undefined);
    this.onReport = onReport;
    this.battleId = battleId || payload?.战斗ID || null;
    this.rewardResolver = rewardResolver;
    this.dictionaries = dictionaries;
    this.itemDefinitions = dictionaries?.items?.items || dictionaries?.items || {};
    this._tacticalInventoryReady = false;
    this._hiddenBattle = !!this.bridge.readonly?.();
    this._tacticalActionSeq = 0;
    this.floorId = inferBattleFloor(payload, dictionaries);
    const floorScene = dictionaries?.maps?.floors?.[this.floorId]?.scene || {};
    const suppliedScene = scene || payload?.场景配置 || {};
    const sceneBackground = suppliedScene.background || suppliedScene.src || floorScene.background || floorScene.src || null;
    const sceneDuel = suppliedScene.duel || ((suppliedScene.background || suppliedScene.src) ? sceneBackground : floorScene.duel) || sceneBackground;
    const knownHighResScenes = installedSceneWebp ?? dictionaries?.maps?.knownHighResScenes;
    const sceneOptions = { floorId: this.floorId, floorScene, suppliedScene, knownHighResScenes };
    const backgroundCandidates = buildSceneCandidates(sceneOptions);
    const duelCandidates = buildSceneCandidates({ ...sceneOptions, kind: 'duel' });
    this.scene = {
      ...floorScene, ...suppliedScene,
      biomeId: suppliedScene.biomeId || floorScene.biomeId || biomeIdForFloor(this.floorId),
      background: resolveSceneAsset(sceneBackground),
      duel: resolveSceneAsset(sceneDuel),
      backgroundCandidates,
      duelCandidates,
      floorId: this.floorId
    };
    this.ledger = new LedgerManager(this.bridge);
    this._ledgerSettled = false;
    this.builder = new UnitBuilder(dictionaries);
    this.atlas = new AtlasManager({ coreAtlases: [] }).register(atlasManifest);
    this.effectAtlas = new EffectAtlas({ manifest: effectManifest });
    this.portraits = portraits instanceof PortraitManager
      ? portraits
      : new PortraitManager({ index: portraits, fallbacks: fallbacks || {}, maxRetries: 2, retryDelay: 220 });
    this.portraitCache = new Map();
    this.portraitPending = new Map();
    this.formOverrides = new Map();
    this.logs = [];
    this.zoom = this.testMode ? .59 : 1;
    this.camera = { x: 0, y: 0, scale: 1 };
    this.nameplateScale = 1;
    this.mode = 'inspect';
    this.selectedCell = null;
    this.selectedSkill = null;
    this.selectedTacticalItemId = null;
    this.selectedTacticalTargetId = null;
    this.moveCells = [];
    this.movePath = [];
    this.aimCells = [];
    this.impactCells = [];
    this.targetCells = [];
    this.preview = null;
    this.autoBattle = false;
    this.autoLoopToken = 0;
    this.speed = 1;
    this.skipEffects = false;
    this.drag = null;
    this.dragMoved = false;
    this.focusName = null;
    this.detailName = null;
    this.detailTab = '数值';
    this.menuName = null;
    this.short = false;
    this.skipEntrance = false;
    this._entranceRunning = false;
    this.continuation = !!continuation || payload?.装载用途 === '接续';
    this.showEncounter = !!showEncounter;
    this.immediateStart = !!immediateStart;
    this.destroyed = false;
    this.listeners = new AbortController();
    this.perspective = new PerspectiveStage(payload?.地图 || { 列: 8, 行: 8 });
    this.init(payload, { resumeSnapshot, continuation, reducedMotion });
  }

  init(payload, { resumeSnapshot = null, continuation = false, reducedMotion = null } = {}) {
    this.artifactBattleStartedAt=(resumeSnapshot||payload?.装载用途==='接续')?this.bridge?.storage?.get('battle.artifactStartedAt'):null;
    this.artifactBattleStartedAt ||= new Date().toISOString();
    this.bridge?.storage?.set('battle.artifactStartedAt',this.artifactBattleStartedAt);
    if (payload?.装载用途 === '接续') {
      this.warnings = [];
      this.engine = new CombatEngine(payload, this.dictionaries);
    } else if (resumeSnapshot) {
      this.warnings = [];
      this.engine = new CombatEngine(resumeSnapshot, this.dictionaries);
      if (this.state().怪物盛宴配置) {
        const result = this.engine.应用续行(payload);
        if (!result.成功) throw new Error(result.错误);
      } else {
        const before = this.state(), names = before.单位.map(u => u.出场称呼);
        const fixed = repairBattlePayload(payload, 'continue', {
          battleName: before.战斗名称, round: before.轮次 + 1, names
        });
        this.warnings = fixed.warnings;
        const delta = fixed.data;
        delta.新加入 = (delta.新加入 || []).map(u => this.builder.build(u, u.阵营 || '敌方'));
        const result = this.engine.应用续行(delta);
        if (!result.成功) throw new Error(result.错误);
      }
    } else {
      const repaired = repairBattlePayload(payload, 'start');
      this.warnings = repaired.warnings;
      const data = this.builder.buildEncounter(repaired.data);
      for (const key of ['preBattleMitigation', 'initialStatuses', 'combatId', 'mode', 'exits', 'blockedCells']) {
        if (repaired.data[key] !== undefined) data[key] = structuredClone(repaired.data[key]);
      }
      data.combatId ||= repaired.data.战斗ID || this.battleId || globalThis.crypto.randomUUID();
      this.engine = new CombatEngine(data, this.dictionaries);
    }
    this.ai = new BeamSearchAI(this.engine);
    configureProtection(this.engine,{resource:'危机预案',cost:1},option=>this._protectionApproval?.guard===option.guard&&this._protectionApproval?.ally===option.ally&&this._protectionApproval?.skill===option.skill)
    this.renderShell();
    this.render();
    const restore = this.restoreMentalTrauma();
    if (reducedMotion !== null) this.stage.setReducedMotion(!!reducedMotion);
    this.game.classList.toggle("quiet-vfx",this.stage.reducedMotion);
    if (!this.continuation && !this.immediateStart) this.parkGate();
    this.ready = Promise.all([this.preloadPortraits(), restore, this.persistPreBattleInventory()]);
    this.ready.then(([, , inventoryReady]) => {
      this._tacticalInventoryReady = inventoryReady !== false;
      if(this.destroyed)return;
      this.feastReady = true;
      this.render();
      void this.autoFullscreenWhenReady();
      this.scheduleFeastTurns();
    });
    // 特效贴图在后台预载；失败不影响战斗，Canvas 光效始终兜底。
    // Board signatures load only their own texture on demand.
  }

  // These two live field collections are absent from rc5's public snapshot.
  // Project only the visual fields onto a new view; never write into the engine.
  visualState(snapshot,field=this.engine._场) {
    const copy=items=>(items||[]).map(({列,行,turns,owner,阵营})=>({列,行,turns,owner,阵营}))
    return {...snapshot,harunoMirrors:copy(snapshot.harunoMirrors??field?.harunoMirrors),yumikoSigils:copy(snapshot.yumikoSigils??field?.yumikoSigils),yumikoRains:copy(snapshot.yumikoRains??field?.yumikoRains),yukinoCrystals:copy(snapshot.yukinoCrystals??field?.yukinoCrystals),yukinoHusks:copy(snapshot.yukinoHusks??field?.yukinoHusks),
      yuiFields:copy(snapshot.yuiFields??field?.yuiFields)}
  }
  state() { return this.visualState(this.engine.获取状态()); }
  $(id) { return id === 'game' && this.game ? this.game : (this.game || this.root).querySelector(`#${id}`); }

  renderShell() {
    this.root.innerHTML = PAGE_SKELETON;
    this.root.classList.add('rpg-battle');
    if (this.workbench) this.$('partyCount').nextElementSibling.textContent = '点选切换操控 · Shift 或右键查看详情';
    this.game = this.$('game');
    this.game.querySelectorAll('.ink,.place,.battle-meta,.actor-card,.commands').forEach(el=>el.classList.add('sao-frame'));
    this.$('actorCard').setAttribute('role','button');
    this.$('actorCard').tabIndex=0;
    this.$('actorCard').title='打开角色详情';
    this.$('actorCard').onclick=()=>this.openUnitDetail(this.state().当前行动者);
    this.$('actorCard').onkeydown=e=>{if(['Enter',' '].includes(e.key))this.$('actorCard').click()};
    this.$('partyPrev')?.addEventListener('click',()=>this.$('party').scrollBy({left:-this.$('party').clientWidth*.82,behavior:'smooth'}));
    this.$('partyNext')?.addEventListener('click',()=>this.$('party').scrollBy({left:this.$('party').clientWidth*.82,behavior:'smooth'}));
    this.$('party').addEventListener('wheel',e=>{
      const bar=e.currentTarget;
      if(bar.scrollWidth>bar.clientWidth && Math.abs(e.deltaY)>Math.abs(e.deltaX)){
        e.preventDefault();bar.scrollBy({left:Math.sign(e.deltaY)*(bar.firstElementChild.offsetWidth+6),behavior:'smooth'})
      }
    },{passive:false});
    this.viewport = this.$('viewport');
    this.world = this.$('world');
    this.ground = this.$('ground');
    this.figures = this.$('figures');
    this.runeLayer = this.$('runeLayer');
    this.pathLayer = this.$('path');
    this.mapFloats = this.$('mapFloats');
    this.mapCanvas = this.$('mapEffects');
    this.scenery = this.root.querySelector('.scenery');
    this.duel = this.$('duel');
    this.game.classList.add('aurora');this.bindAurora()

    const background = this.scene.background || this.scene.src || DEFAULT_SCENE;
    this.game.dataset.floorId = this.floorId || '';
    this.game.dataset.biomeId = this.scene.biomeId || '';
    this.game.style.setProperty('--biome-rim', BIOME_RIM_COLORS[this.scene.biomeId] || BIOME_RIM_COLORS['t0-meadow']);
    this._prevHpPct = new Map();
    this.mountAmbientParticles();
    this.scenery.dataset.floorId = this.floorId || '';
    this.scenery.dataset.biomeId = this.scene.biomeId || '';
    const bgChain = this.scene.backgroundCandidates?.length ? this.scene.backgroundCandidates : [background, DEFAULT_SCENE];
    this.loadSceneChain(this.scenery, bgChain, img => this.paintSceneryFar(img));

    this.stage = new StageRenderer(null, {
      mapCanvas: this.mapCanvas, mapFloats: this.mapFloats, duelStage: this.duel,
      board: this.ground, boardWrap: this.viewport, atlasManager: this.atlas,
      effectAtlas: this.effectAtlas,
      getCellCorners:p=>this.perspective.cellCorners(p.列,p.行),
      getUnitElement: name => this.getUnitElement(name),
      getGroundPoint: (p, unit = null) => {
        const centerOffset = unit?.体型 === 2 ? .5 : 0;
        return this.perspective.groundPoint(p.列 + centerOffset, p.行 + centerOffset);
      },
      worldCanvas: true
    });
    this.stage.setCropper?.({ cropSvg });
    try { this.speed = Number(this.bridge.storage.get('battle.speed')) >= 2 ? 2 : 1; } catch { this.speed = 1; }
    this.stage.setSpeed(this.speed);

    const on = (id, event, fn) => this.$(id)?.addEventListener(event, fn);
    on('move', 'click', () => this.selectMove());
    on('ability', 'click', () => this.openAbilities('能力'));
    on('items', 'click', () => this.openAbilities('道具'));
    on('end', 'click', () => void this.endTurn());
    on('flee', 'click', () => this.openRetreatPanel());
    on('zoomIn', 'click', () => this.setZoom(this.zoom + .12));
    on('zoomOut', 'click', () => this.setZoom(this.zoom - .12));
    on('focus', 'click', () => this.focusUnit(this.state().当前行动者, true));
    on('enemyButton', 'click', () => this.toggleEnemyDrawer());
    on('autoBattle', 'click', () => this.setAutoBattle(!this.autoBattle));
    const stop=document.createElement('button')
    stop.className='overlay-stop'
    stop.textContent='自动·开'
    stop.title='暂停自动作战'
    stop.onclick=()=>this.setAutoBattle(false)
    this.game.append(stop)
    const resume=document.createElement('button')
    resume.className='overlay-stop resume-turn'
    resume.textContent='继续至手动回合'
    resume.onclick=()=>{
      this._pausedTurn=null
      this.game.classList.remove('paused-turn')
      if(!this._driver)this._drive('feast')
      else this._resumePending=true
    }
    this.game.append(resume)
    on('speed', 'click', () => this.setSpeed(this.speed === 1 ? 2 : 1));
    on('fullscreen', 'click', () => this.toggleFullscreen());
    on('settingsButton', 'click', () => { this.$('settings').hidden = !this.$('settings').hidden; });
    this.stage.cameraInfo=()=>({...this.camera,w:this.viewport.clientWidth,h:this.viewport.clientHeight});
    const eco=this.$('roleEco');
    try{eco.checked=this.bridge.storage.get('battle.fxEco')==='on'}catch{}
    const setEco=()=>{
      this.stage.eco=eco.checked;
      this.stage.resize();
    };
    if(eco.checked)setEco();
    on('roleEco','change',()=>{
      setEco();
      try{this.bridge.storage.set('battle.fxEco',eco.checked?'on':'off')}catch{}
    });
    const volume=this.$('roleVolume'),sound=this.$('roleSound'),level=this.$('roleLevel');
    try{
      const v=this.bridge.storage.get('battle.fxVolume');
      if(v!=null&&v!==''&&Number.isFinite(Number(v)))volume.value=v;
      sound.checked=this.bridge.storage.get('battle.fxSound')!=='off';
    }catch{}
    const updateAudio=save=>{
      this.stage.soundEnabled=sound.checked;
      this.stage.soundLevel=Number(volume.value)/100;
      level.textContent=volume.value+'%';
      if(this.stage.voice)this.stage.voice.volume=this.stage.soundLevel*(this.stage.voiceGain??1);
      if(!sound.checked)this.stage.voice?.pause();
      if(save)try{
        this.bridge.storage.set('battle.fxSound',sound.checked?'on':'off');
        this.bridge.storage.set('battle.fxVolume',volume.value);
      }catch{}
    };
    updateAudio(false);
    on('roleSound','change',()=>updateAudio(true));
    on('roleVolume','input',()=>updateAudio(true));

    on('short', 'change', e => this.setSkipEffects(e.target.checked));
    on('closeSettings', 'click', () => { this.$('settings').hidden = true; });
    on('applyData', 'click', () => this.applyEditorData());
    on('copyState', 'click', () => void this.copySnapshot());
    on('closeAbility', 'click', () => this.closeAbilityMenu());
    on('cancel','click',()=>this.auroraBack());
    on('confirm', 'click', () => void this.confirmAction());
    on('aimBubble', 'click', () => void this.confirmAction());
    on('closeUnitMenu', 'click', () => { this.$('unitMenu').hidden = true; this.render(); });
    on('inspect', 'click', () => { this.$('unitMenu').hidden = true; this.openUnitDetail(this.menuName); });
    on('closeDetail', 'click', () => { this.$('detail').hidden = true; this.$('veil').hidden = true; });
    on('closeEnemies', 'click', () => { this.$('enemyDrawer').hidden = true; });
    on('closeReport', 'click', () => { this.$('reportPanel').hidden = true; this.$('veil').hidden = true; });
    on('viewReport', 'click', () => this.openReport());
    on('copyReport', 'click', () => void this.copyReport());
    on('copyReport2', 'click', () => void this.copyReport());
    on('sendReport', 'click', () => void this.sendReport());
    on('skip','click',()=>this.setSkipEffects(true));
    on('start', 'click', () => this.startBattle());
    on('gateAuto', 'click', () => this.setAutoBattle(!this.autoBattle));
    on('diceCancel', 'click', () => { this.$('dice').hidden = true; });
    on('diceRoll', 'click', () => void this.rollRetreat());
    const hover = event => {
      if(this.followChoice)return
      const node=event.target.closest?.('.figure,.tile')
      const key=node?.dataset.unit || (node ? node.dataset.col+','+node.dataset.row : '')
      if(this.hoverKey===key)return
      this.hoverKey=key
      const s=this.state(),u=node&&s.单位.find(v=>onBoard(v)&&(node.dataset.unit===v.出场称呼||
        Grid.occupiedCells(v.位置,v.体型||1).some(p=>p.列===+node.dataset.col&&p.行===+node.dataset.row)))
      this.figures.querySelector('.hover-unit')?.classList.remove('hover-unit')
      if(u)this.getUnitElement(u.出场称呼)?.classList.add('hover-unit')
      const ai=u&&living(u)&&roleOf(u)==='char-oshi-ai'?u:null
      if(!ai&&!this.hoverAi)return
      this.hoverAi=ai
      this.paintAura()
    }
    this.viewport.addEventListener('pointerover',hover)
    this.viewport.addEventListener('pointerleave',hover)
    this.game.addEventListener('click',e=>{
      if(this.resolving && !e.target.closest('#guide,#viewport,#skip,#speed,.camera-tools')){
        e.stopImmediatePropagation();e.preventDefault()
      }
    },true)
    const tileHint = event => {
      if(this.followChoice||this.hoverAi)return
      const title = event.target.closest?.('.spawn-warn,.extract')?.querySelector('title');
      if(title)this.$('guide').textContent=title.textContent;else if(this.normalGuide)this.$('guide').textContent=this.normalGuide;
    };
    this.ground.addEventListener('pointerover', tileHint);
    this.ground.addEventListener('focusin', tileHint);
    this.ground.addEventListener('click', event => {
      if (this.dragMoved) { this.dragMoved = false; return; }
      const polygon = event.target.closest?.('polygon[data-col][data-row]');
      if (!polygon) return;
      const point = { 列: Number(polygon.dataset.col), 行: Number(polygon.dataset.row) };
      if(this.followChoice){this.followChoice(point);return}
      if(this.resolving)return
      if (this.mode === 'move') {
        const state = this.state();
        const actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
        if (!actor) return;
        // The actor's own footprint is the explicit, unobstructed way to leave move-aim mode.
        if (Grid.occupiedCells(actor.位置, actor.体型 || 1).some(cell => sameCell(cell, point))) {
          this.clearAim();
          return;
        }
        // Only engine-approved blue reach tiles can become movement destinations.
        // In particular, enemy-occupied cells are never selected as a move target.
        if (!polygon.classList.contains('reach') || !this.moveCells.some(cell => sameCell(cell, point))) return;
        if (this.selectedCell && sameCell(this.selectedCell, point) && this.movePath.length > 1) {
          void this.confirmAction();
          return;
        }
        this.chooseCell(point);
        return;
      }
      if(this.mode==='skill' && this.$('abilityMenu').hidden)this.targetClick(point);
    });
    this.figures.addEventListener('click', event => {
      const figure = event.target.closest?.('.figure[data-unit]');
      if(this.resolving)return;
      if (!figure || this.dragMoved) { this.dragMoved = false; return; }
      const name = figure.dataset.unit;
      // In move mode, foreground clicks must never be translated into a unit's
      // occupied cell. aim-floor makes these layers transparent so the real tile
      // polygon underneath receives the pointer event instead.
      if (this.mode === 'move') return;
      const state = this.state(), unit = state.单位.find(u => u.出场称呼 === name);
      if (!unit) return;
      if (this.mode === 'skill') {
        if(this.$('abilityMenu').hidden)this.targetClick({ ...unit.位置, selectedTarget:name });
        return;
      }
      const actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
      if (unit.出场称呼 === state.当前行动者 && unit.阵营 === '己方' && unit.操控 === '是' &&
          actor && !state.结束 && !state.等待正文) {
        // The current manual actor opens the nearby action commands, not the
        // inspection/control menu which would hide those commands via :has().
        this.$('unitMenu').hidden = true;
        this.clearAim();
        return;
      }
      this.openUnitMenu(name);
    });
    this.$('timeline').addEventListener('click', e => {
      const b = e.target.closest?.('[data-focus]'); if (b) void this.focusUnit(b.dataset.focus);
    });
    this.$('party').addEventListener('click', e => {
      const button = e.target.closest?.('[data-party]');
      if (!button) return;
      if (this.workbench && !e.shiftKey && this.switchControlledAlly(button.dataset.party)) return;
      this.openUnitMenu(button.dataset.party);
    });
    this.$('party').addEventListener('contextmenu', e => {
      const button = e.target.closest?.('[data-party]');
      if (!button || !this.workbench) return;
      e.preventDefault();
      this.openUnitMenu(button.dataset.party);
    });
    this.$('enemyList').addEventListener('click', e => {
      const b = e.target.closest?.('[data-enemy]'); if (b) this.openUnitDetail(b.dataset.enemy);
    });
    this.$('abilityList').addEventListener('click', e => {
      const item = e.target.closest?.('[data-item]');
      if (item) { this.selectTacticalItem(item.dataset.item); return; }
      const b = e.target.closest?.('[data-skill]'); if (b) this.highlightSkill(b.dataset.skill);
    });
    this.$('abilityInfo').addEventListener('click', e => {
      const use = e.target.closest?.('[data-use-item]');
      if (use) { void this.confirmTacticalItem(); return; }
      const b = e.target.closest?.('[data-choose]'); if (b) {
        this.skillOptions={...this.auroraOpts}
        this.selectSkill(b.dataset.choose)
      }
    });
    this.$('abilityInfo').addEventListener('change', e => {
      if (e.target?.id === 'tacticalTarget') this.selectedTacticalTargetId = e.target.value;
    });
    this.$('controlRow').addEventListener('click', e => {
      const b = e.target.closest?.('[data-control]'); if (b) this.setControl(this.menuName, b.dataset.control);
    });
    this.$('strategyRow').addEventListener('click', e => {
      const b = e.target.closest?.('[data-strategy]'); if (b) this.setStrategy(this.menuName, b.dataset.strategy);
    });
    this.$('detailTabs').addEventListener('click', e => {
      const b = e.target.closest?.('[data-tab]'); if (b) { this.detailTab = b.dataset.tab; this.renderDetail(); }
    });
    this.$('detailContent').addEventListener('click', e => {
      const b = e.target.closest?.('[data-rescue-drag]');
      if (b) void this.dragDowned(this.detailName);
    });

    this.bindCamera();
    this.bindKeyboard();
    this.bindMotionRate();
    this.bindEmbedSizing();
    this.bindBoardSize();
    this.$('encounter').hidden = !this.showEncounter;
    this.$('fullscreen').hidden = !(document.fullscreenEnabled || window.parent !== window);
  }

  loadSceneChain(img, candidates = [], onLoaded = null) {
    if (!img || !candidates.length) return;
    let index = 0;
    const applyNext = () => {
      if (this.destroyed || index >= candidates.length) return;
      const url = candidates[index++];
      img.dataset.sceneCandidate = url;
      img.src = url;
    };
    img.onerror = () => {
      if (index < candidates.length) applyNext();
    };
    img.onload = () => {
      if (this.destroyed) return;
      img.dataset.sceneLoaded = img.currentSrc || img.src || '';
      onLoaded?.(img);
    };
    applyNext();
  }
  paintSceneryFar(img) {
    const canvas = this.$('sceneryFar');
    if (!canvas || !img) return;
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    } catch {}
  }

  renderIntroLayers(state = this.state()) {
    const key = `${state.地图?.列 || 8}x${state.地图?.行 || 8}`;
    if (this._introMapKey === key && this.$('introGrid').childElementCount) return;
    this._introMapKey = key;
    const lines = buildDrawLines(state.地图 || {列:8,行:8}, this.perspective);
    this.$('introGrid').innerHTML = lines.lines;
    this.$('introShade').innerHTML = `<path fill-rule="evenodd" d="${lines.outer}"/>`;
    for (const [id, zone] of [['introZoneA',lines.allyZone],['introZoneB',lines.enemyZone]]) {
      const element = this.$(id);
      if (!element) continue;
      Object.assign(element.style,{
        left:`${zone.left}px`,top:`${zone.top}px`,
        width:`${zone.width}px`,height:`${zone.height}px`,
        clipPath:`polygon(${zone.shape})`
      });
      element.style.setProperty('--d',`${zone.delay}ms`);
    }
  }
  writeEntranceTitle() {
    const state = this.state();
    const title = entryTitle({
      location: state.地点 || '',
      city: state.城市 || '',
      region: state.区域 || '',
      name: state.战斗名称 || ''
    });
    const element = this.$('locTag');
    if (!element) return;
    element.hidden = !title;
    if (!title) return;
    element.querySelector('small').textContent = title.small;
    element.querySelector('small').hidden = !title.small;
    element.querySelector('b').textContent = title.large;
    element.classList.toggle('long',title.large.length>10);
    element.style.setProperty('--title-units',entryTitleUnits(title.large));
    element.style.setProperty('--subtitle-units',entryTitleUnits(title.small));
  }
  parkGate() {
    if (!this.game || !this.state()) return;
    this.renderIntroLayers();
    this.writeEntranceTitle();
    this.game.classList.remove('boarding','laying','entering','laid','bare');
    this.game.classList.add('gated','cine');
    const state = this.state();
    const actor = state.单位.find(unit=>unit.出场称呼===state.当前行动者) || state.单位.find(unit=>unit.阵营==='己方'&&living(unit)) || state.单位[0];
    const end = actor ? this.perspective.focusCamera(unitCenter(this.perspective,actor),this.viewport.clientWidth,this.viewport.clientHeight,this.zoom,this.hudInsets(),actor.体型===2?2:1) : this.camera;
    const set = buildCameraSet(state.单位,this.viewport.clientWidth,this.viewport.clientHeight,end,this.perspective);
    this.entryCameraSet = set;
    this.camera = set.far;
    this.applyCamera();
    this.world.style.setProperty('--cam',set.end.scale.toFixed(3));
    this.setTilt(12,{x:this.viewport.clientWidth/2,y:this.viewport.clientHeight*.62},false);
  }
  async animateCameraCenter(to, duration = 600, tiltFrom = 0, tiltTo = 0) {
    const from={...this.camera},token=this._cameraToken=(this._cameraToken||0)+1;
    const start=performance.now(),total=duration/this.speed;
    await new Promise(resolve=>{
      const tick=now=>{
        if(token!==this._cameraToken)return resolve();
        const t=clamp((now-start)/total,0,1),e=easeInOut(t);
        this.camera=interpolateCamera(from,to,e);
        this.applyCamera();
        this.setTilt(tiltFrom+(tiltTo-tiltFrom)*e,{
          x:this.viewport.clientWidth/2,y:this.viewport.clientHeight*.62
        });
        if(t<1&&!this.skipEntrance)requestAnimationFrame(tick);else resolve();
      };
      requestAnimationFrame(tick);
    });
  }
  async enterUnits(items = []) {
    const duration = 400;
    for (const item of items) {
      const node = this.getUnitElement(item.name);
      if (!node) continue;
      node.dataset.enter = item.kind;
      node.style.setProperty('--d',`${item.delay}ms`);
    }
    const total = items.reduce((max,item)=>Math.max(max,item.delay+duration),0);
    const start=performance.now();
    while (!this.skipEntrance && performance.now()-start < total/this.speed) {
      await new Promise(resolve=>setTimeout(resolve,24));
    }
  }
  async playEntranceCinematic({ gate = false } = {}) {
    if (this._entranceRunning) return;
    const state=this.state(),units=state.单位||[];
    if (!this.entryCameraSet) this.parkGate();
    const requested=state.接敌方式==='突袭'||state.突袭===true;
    const plan=buildEntryPlan(units,{surprise:isSurpriseStart(units,state.地图,requested)});
    const timeline=buildEntryTimeline(plan);
    const first=units.find(unit=>unit.出场称呼===state.当前行动者)||units.find(unit=>unit.阵营==='己方'&&living(unit))||units[0];
    const endCamera=first?this.perspective.focusCamera(unitCenter(this.perspective,first),
      this.viewport.clientWidth,this.viewport.clientHeight,this.zoom,this.hudInsets(),first.体型===2?2:1):this.entryCameraSet.end;
    const cameras=buildCameraSet(units,this.viewport.clientWidth,this.viewport.clientHeight,endCamera,this.perspective);
    this.entryCameraSet=cameras;
    this.skipEntrance=false;this._entranceRunning=true;
    const intro=this.$('battleIntro'),game=this.game;
    intro.hidden=false;intro.classList.add('live');intro.innerHTML='<span class="intro-skip-hint">点击画面或按 Esc 可跳过进场演出</span>'; 
    const started=performance.now();
    intro.onclick=()=>{if(performance.now()-started>300)this.skipEntrance=true;};
    this.writeEntranceTitle();
    const wait=async ms=>{
      const until=performance.now()+ms/this.speed;
      while(!this.skipEntrance&&performance.now()<until)await new Promise(resolve=>setTimeout(resolve,24));
    };
    const cleanup=()=>{
      if(this.destroyed)return;
      for(const node of this.figures.children){delete node.dataset.enter;node.style.removeProperty('--d');}
      game.classList.remove('gated','cine','boarding','laying','entering','laid','bare','skipped');
      this.$('locTag').classList.remove('in');
      this.$('landRing').classList.remove('go');
      this.$('battleIntro').hidden=true;this.$('battleIntro').classList.remove('live');
      this.$('battleIntro').onclick=null;
      this.setTilt(0);
      this.camera=cameras.end;this.applyCamera();
      this.skipEntrance=false;this._entranceRunning=false;
      if(!this.workbench)this.reframe();
      this.showTurnBroadcast(this.state());
    };
    try {
      if (this.stage.reducedMotion || this.skipEffects || this.short) {
        this.$('encounter').hidden=true;
        game.classList.remove('gated');game.classList.add('entering','bare');
        this.camera=cameras.end;this.applyCamera();this.setTilt(0);
        await wait(timeline.short);
        cleanup();
        return;
      }
      this.$('encounter').hidden=true;
      // Beat 1: gate bars release; the stage remains tilted while the camera lowers.
      await wait(timeline.gate.flight);
      if (this.skipEntrance) return;
      game.classList.remove('gated');game.classList.add('entering','bare','cine');
      // Beats 2–5 overlap: lower to allies, title, draw the trapezoid grid, deploy both sides, pan across.
      const tasks=[
        this.animateCameraCenter(cameras.allies,timeline.lower.duration,12,0),
        (async()=>{await wait(timeline.title.start);if(!this.skipEntrance)this.$('locTag').classList.add('in');})(),
        (async()=>{await wait(timeline.grid.start);if(this.skipEntrance)return;game.classList.add('boarding','laying');await wait(timeline.grid.duration);game.classList.add('laid');})(),
        (async()=>{await wait(timeline.allies.start);if(!this.skipEntrance)await this.enterUnits(plan.allies);})(),
        (async()=>{await wait(timeline.pan.start);if(!this.skipEntrance)await this.animateCameraCenter(cameras.enemies,timeline.pan.duration,0,0);})(),
        (async()=>{await wait(timeline.enemies.start);if(!this.skipEntrance)await this.enterUnits(plan.enemies);})()
      ];
      await Promise.all(tasks);
      if (this.skipEntrance) return;
      // Beat 6: generic large-unit impact, landing ring, and three-level screen shake.
      if (plan.boss && cameras.boss) {
        const boss=units.find(unit=>unit.出场称呼===plan.boss.name);
        const node=this.getUnitElement(plan.boss.name);
        if (node) { node.dataset.enter='boss';node.style.setProperty('--d','0ms'); }
        const from={...this.camera};
        await this.animateCameraCenter(cameras.boss,timeline.boss?.push||300,0,0);
        await wait(timeline.boss?.land||300);
        if (!this.skipEntrance && boss) {
          const center=unitCenter(this.perspective,boss),point=this.perspective.groundPoint(center.列,center.行);
          const ring=this.$('landRing');ring.style.left=`${point.x}px`;ring.style.top=`${point.y}px`;
          ring.classList.toggle('small',!plan.boss.heavy);ring.classList.remove('go');void ring.offsetWidth;ring.classList.add('go');
          this.viewport.classList.add(plan.boss.heavy?'xfx-shake':'xfx-shake-lite');
          setTimeout(()=>this.viewport.classList.remove('xfx-shake','xfx-shake-lite'),560/this.speed);
        }
        await wait(timeline.boss?.title||ENTRY.titleHold);
      }
      if (this.skipEntrance) return;
      // Beat 7: stamp, return camera to the first actor, and restore HUD/black bars.
      this.world.style.setProperty('--cam',cameras.end.scale.toFixed(3));
      const from={...this.camera};
      const settle=timeline.settle;
      await this.animateCameraCenter(cameras.end,settle.camera,0,0);
      await wait(settle.raiseBars);
      game.classList.remove('cine','boarding');
      game.classList.add('laid');
      await wait(settle.stamp);
    } finally {
      cleanup();
    }
  }

  bindCamera() {
    this.viewport.addEventListener('pointerdown', event => {
      if(event.button!==0||this.drag||event.target.closest?.('.camera-tools,.top,.commands,.bottom-hud,.ink,.handoff,button:not(.figure)')||(event.pointerType==='touch'&&window.parent!==window))return
      this.dragMoved=false
      this.drag={id:event.pointerId,x:event.clientX,y:event.clientY,camera:{...this.camera},moved:false,w:this.viewport.clientWidth,h:this.viewport.clientHeight}
    });
    this.viewport.addEventListener('pointermove', event => {
      if (!this.drag || this.drag.id !== event.pointerId) return;
      const dx = event.clientX - this.drag.x, dy = event.clientY - this.drag.y;
      if (!this.drag.moved && Math.hypot(dx, dy) > 5) {
        this.drag.moved = true;
        this.viewport.setPointerCapture?.(event.pointerId)
        this.game?.classList.add('dragging');
      }
      if (!this.drag.moved) return;
      this.camera = { ...this.drag.camera, x: this.drag.camera.x + dx, y: this.drag.camera.y + dy };
      this.scheduleCameraApply(this.drag.w, this.drag.h);
    });
    const end = event => {
      if (this.drag?.id !== event.pointerId) return;
      this.dragMoved = this.drag.moved;
      this.drag = null;
      this.game?.classList.remove('dragging');
    };
    this.viewport.addEventListener('pointerup', end);
    this.viewport.addEventListener('pointercancel', end);
    this.viewport.addEventListener('wheel', event => {
      if (event.target.closest?.('.top, .camera-tools, .commands, .bottom-hud, .ink')) return;
      event.preventDefault();
      const factor = event.deltaY < 0 ? 1.08 : .92;
      const rect = this.viewport.getBoundingClientRect();
      const anchor = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      const minScale = this.perspective.minCoverScale(this.viewport.clientWidth, this.viewport.clientHeight);
      const old = this.camera.scale, next = clamp(old * factor, minScale, 2.6), k = next / old;
      this.camera = {
        scale: next,
        x: anchor.x - (anchor.x - this.camera.x) * k,
        y: anchor.y - (anchor.y - this.camera.y) * k
      };
      this.scheduleCameraApply(rect.width, rect.height);
    }, { passive: false });

    // Touch: one finger belongs to the host/chat scroll; two fingers pan + pinch the battle.
    let pinch = null;
    const readTouches = touches => {
      const a = touches[0], b = touches[1];
      return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2,
        d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1 };
    };
    this.viewport.addEventListener('touchstart', e => {
      if (e.touches.length < 2) return;
      e.preventDefault();
      const p = readTouches(e.touches);
      pinch = { ...p, camera: { ...this.camera } };
      this.drag = null;
    }, { passive: false });
    this.viewport.addEventListener('touchmove', e => {
      if (e.touches.length < 2 || !pinch) return;
      e.preventDefault();
      const p = readTouches(e.touches), rect = this.viewport.getBoundingClientRect();
      const anchorX = pinch.x - rect.left, anchorY = pinch.y - rect.top;
      const minScale = this.perspective.minCoverScale(this.viewport.clientWidth, this.viewport.clientHeight);
      const scale = clamp(pinch.camera.scale * p.d / pinch.d, minScale, 2.6), k = scale / pinch.camera.scale;
      this.camera = {
        scale,
        x: anchorX - (anchorX - pinch.camera.x) * k + p.x - pinch.x,
        y: anchorY - (anchorY - pinch.camera.y) * k + p.y - pinch.y
      };
      this.applyCamera();
    }, { passive: false });
    const clearPinch = e => { if (e.touches.length < 2) pinch = null; };
    this.viewport.addEventListener('touchend', clearPinch);
    this.viewport.addEventListener('touchcancel', clearPinch);
    // Container, fullscreen and viewport transitions share bindBoardSize().
  }

  bindMotionRate() {
    this._motionRateListener = event => {
      const target = event.target;
      for (const animation of target?.getAnimations?.() || []) {
        if (!animation.effect?.target?.classList?.contains("float-num") && animation.playbackRate !== this.speed) animation.playbackRate = this.speed;
      }
    };
    document.addEventListener('animationstart', this._motionRateListener, true);
    document.addEventListener('transitionrun', this._motionRateListener, true);
  }

  bindBoardSize() {
    const signal=this.listeners.signal;
    let dimensions='';
    const fit=()=>{
      this._sizeFrame=0;
      if (this.destroyed || !this.viewport?.isConnected) return;
      const w=this.viewport.clientWidth, h=this.viewport.clientHeight;
      if (!w || !h) return;
      const next=[w,h,devicePixelRatio,!!document.fullscreenElement,!!this.fakeFullscreen].join('/');
      if (dimensions===next) return;
      dimensions=next;
      this.drag=null;
      this._camSize=null;
      if (this._cameraRaf) {cancelAnimationFrame(this._cameraRaf);this._cameraRaf=0;}
      if (!this._entranceRunning) this._cameraToken=(this._cameraToken||0)+1;
      this.stage?.resize();
      this.applyCamera(w,h);
      if (!this._entranceRunning && (this.feastReady || this.game.classList.contains('laid'))) this.reframe();
      if (this.scenery?.naturalWidth) this.paintSceneryFar(this.scenery);
    };
    const queue=()=>{if(!this._sizeFrame)this._sizeFrame=requestAnimationFrame(fit);};
    if (typeof ResizeObserver!=='undefined') {
      this._boardSizeObserver=new ResizeObserver(queue);
      this._boardSizeObserver.observe(this.viewport);
      this._boardSizeObserver.observe(this.game);
    }
    window.addEventListener('resize',queue,{signal});
    window.visualViewport?.addEventListener('resize',queue,{signal});
    document.addEventListener('fullscreenchange',queue,{signal});
    window.addEventListener('keydown',event=>{
      if (this.fakeFullscreen && event.key==='Escape') void this.toggleFullscreen();
    },{signal});
    queue();
  }

  bindEmbedSizing() {
    if (window.parent === window || this.workbench) return;
    let parentHeight = 0;
    try { parentHeight = Number(window.parent.innerHeight) || 0; } catch {}
    const narrow = window.innerWidth < 700;
    this.embedBaseHeight = parentHeight
      ? Math.round(clamp(parentHeight * (narrow ? .85 : .86), narrow ? 540 : 560, 900))
      : 820;
    const panels = ['encounter','abilityMenu','detail','enemyDrawer','settings','reportPanel']
      .map(id => this.$(id)).filter(Boolean);
    const resize = () => {
      if (this.destroyed) return;
      if (this.fakeFullscreen || document.fullscreenElement) {
        let h=window.innerHeight||this.embedBaseHeight;
        if(this.fakeFullscreen)try{h=window.parent.innerHeight||h}catch{}
        this.game.style.height = `${h}px`;
        document.documentElement.style.setProperty('--舞台高度', `${h}px`);
        // The RP-Hub auto-height callback is for embedded cards, not a full viewport.
        return;
      }
      this.game.style.height = `${this.embedBaseHeight}px`;
      document.documentElement.style.setProperty('--舞台高度', `${this.embedBaseHeight}px`);
      for (let i = 0; i < 4; i++) {
        const gameRect = this.game.getBoundingClientRect();
        let overflow = 0;
        for (const panel of panels) {
          if (panel.hidden) continue;
          const rect = panel.getBoundingClientRect();
          const top = Math.max(0, gameRect.top + 16 - rect.top);
          const bottom = Math.max(0, rect.bottom - (gameRect.bottom - 16));
          overflow = Math.max(overflow, top + bottom);
        }
        if (overflow <= .5) break;
        this.game.style.height = `${Math.ceil(this.game.getBoundingClientRect().height + overflow)}px`;
      }
      window.updateHeight?.();
    };
    this._embedResize = resize;
    this._embedResizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    this._embedMutationObserver = typeof MutationObserver !== 'undefined' ? new MutationObserver(resize) : null;
    for (const panel of panels) {
      this._embedResizeObserver?.observe(panel);
      this._embedMutationObserver?.observe(panel, { attributes: true, attributeFilter: ['hidden','class'] });
    }
    window.addEventListener('resize', resize, { signal: this.listeners.signal });
    document.addEventListener('fullscreenchange', resize, { signal: this.listeners.signal });
    requestAnimationFrame(resize);
  }

  boardTile(event){
    const hit=event.target.closest?.('polygon.tile[data-col]')
    if(hit)return hit
    if(!Number.isFinite(event.clientX))return null
    const path=this.ground.getRootNode?.()
    const stack=(path?.elementsFromPoint?path:document).elementsFromPoint(event.clientX,event.clientY)
    const found=stack.find(el=>el.matches?.('polygon.tile[data-col]')&&this.ground.contains(el))
    if(found)return found
    if(!this.ground.getScreenCTM||!globalThis.DOMPoint)return null
    const matrix=this.ground.getScreenCTM()
    if(!matrix)return null
    const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse())
    for(const node of this.ground.querySelectorAll('polygon.tile[data-col]'))if(node.isPointInFill(point))return node
    return null
  }
  clearGhost(){
    for(const n of this.ground.querySelectorAll('.a-hover,.a-scope'))n.classList.remove('a-hover','a-scope')
    this.hoverTile=null
    if(this.floorTip)this.floorTip.hidden=true
  }
  paintHover(event){
    if(this.destroyed||this.resolving||this.drag?.moved||!this.$('abilityMenu').hidden||this._entranceRunning||this.autoBattle)return this.clearGhost()
    const tile=this.boardTile(event)
    if(!tile){this.clearGhost();return}
    if(this.hoverTile===tile)return
    this.clearGhost()
    const p={列:+tile.dataset.col,行:+tile.dataset.row}
    this.hoverTile=tile
    const state=this.state(),note=fieldAt(state,p),manual=this.mode==='skill'&&this.selectedSkill
    if(manual||this.mode==='move'||note.length)tile.classList.add('a-hover')
    if(manual&&this.aimCells.some(q=>sameCell(p,q))){
      const cells=this.engine.范围格(state.当前行动者,this.selectedSkill,{...this.skillOptions,...p})
      const keys=new Set(cells.map(cellKey))
      for(const cell of this.ground.querySelectorAll('polygon.tile'))if(keys.has(cell.dataset.col+','+cell.dataset.row))cell.classList.add('a-scope')
    }
    if(note.length){
      const box=tile.getBoundingClientRect(),screen=this.game.getBoundingClientRect(),tip=this.floorTip
      tip.innerHTML=note.join('')
      tip.hidden=false
      tip.style.left=clamp(box.left-screen.left+box.width*.5-tip.offsetWidth*.5,6,screen.width-tip.offsetWidth-6)+'px'
      const high=box.top-screen.top-tip.offsetHeight-8,under=box.bottom-screen.top+6
      tip.style.top=clamp(high>85?high:under,4,screen.height-tip.offsetHeight-5)+'px'
    }
  }
  toggleFieldView(on=false){
    if(this.destroyed)return
    this.game.classList.toggle('field-view',on)
    const b=this.fieldViewButton
    if(b){
      b.title=on?'恢复界面 · H 或 Esc':'查看完整棋盘 · H'
      b.setAttribute('aria-label',b.title)
      b.setAttribute('aria-pressed',String(on))
      b.querySelector('span').textContent=on?'恢复界面':''
    }
    this.clearGhost()
  }
  bindAurora(){
    const signal=this.listeners.signal
    this.floorTip=document.createElement('section')
    this.floorTip.className='floor-tip';this.floorTip.hidden=true;this.floorTip.setAttribute('role','tooltip');this.game.append(this.floorTip)
    this.viewport.addEventListener('pointermove',event=>{
      if(event.pointerType==='touch'||this.aFrame)return
      this.aFrame=requestAnimationFrame(()=>{this.aFrame=0;this.paintHover(event)})
    },{signal})
    this.viewport.addEventListener('pointerleave',e=>{if(e.pointerType==='touch')return;cancelAnimationFrame(this.aFrame);this.aFrame=0;this.clearGhost()},{signal})
    this.viewport.addEventListener('click',event=>{
      const sprite=event.target.closest?.('.figure[data-unit]')
      if(!sprite&&this.mode==='inspect'&&this.$('abilityMenu').hidden&&!this.resolving&&!this.dragMoved){
        const tile=this.boardTile(event)
        if(tile&&fieldAt(this.state(),{列:+tile.dataset.col,行:+tile.dataset.row}).length){
          event.stopPropagation();event.preventDefault();this.hoverTile=null;this.paintHover(event);return
        }else this.clearGhost()
      }
      if(event.shiftKey||!sprite||this.resolving||this.dragMoved||event.detail===0)return
      const tile=this.boardTile(event)
      if(!tile)return
      const p={列:+tile.dataset.col,行:+tile.dataset.row}
      const state=this.state(),unit=state.单位.find(x=>x.出场称呼===sprite.dataset.unit)
      const above=unit&&!Grid.occupiedCells(unit.位置,unit.体型||1).some(q=>sameCell(p,q))
      if(!above)return
      const skill=this.auroraBoard?.skill
      const wantFloor=!!event.altKey||this.followChoice||this.mode==='move'||this.mode==='skill'&&this.$('abilityMenu').hidden&&(
        this.aimCells.some(v=>sameCell(p,v))&&(skill?.目标==='指定位置'||skill?.范围?.形状!=='单体'||fieldAt(state,p).length||state.单位.some(t=>t!==unit&&sameCell(t.位置,p))))
      if(wantFloor){
        event.preventDefault();event.stopPropagation()
        tile.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1,clientX:event.clientX,clientY:event.clientY}))
      }else if(this.mode==='inspect'&&fieldAt(state,p).length){
        event.preventDefault();event.stopPropagation()
        this.hoverTile=null;this.paintHover(event)
      }
    },{capture:true,signal})
    this.viewport.addEventListener('contextmenu',event=>{
      if(this.resolving||this.autoBattle)return
      if(this.mode!=='inspect'){event.preventDefault();this.auroraBack();return}
      const unit=event.target.closest?.('[data-unit]')?.dataset.unit
      if(unit){event.preventDefault();this.openUnitDetail(unit)}
    },{signal})
    const view=document.createElement('button')
    view.type='button';view.id='fieldView'
    view.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><path d="M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4"/><path d="m12 8 4 4-4 4-4-4Z" fill="currentColor" stroke="none"/></svg><span></span>'
    this.fieldViewButton=view
    this.game.querySelector('.camera-tools')?.append(view)
    this.toggleFieldView()
    view.addEventListener('click',()=>{
      this.toggleFieldView(!this.game.classList.contains('field-view'))
      view.blur()
    },{signal})
    this.viewport.addEventListener('click',e=>{
      if(!this.game.classList.contains('field-view')||this.dragMoved||this.resolving)return
      if(!this.autoBattle){this.toggleFieldView();e.preventDefault();e.stopPropagation()}
    },{capture:true,signal})
    const names={move:'移动 · M',ability:'能力 · A',items:'道具 · I',flee:'撤离',end:'结束回合 · E',enemyButton:'敌方列表',focus:'定位当前单位',settingsButton:'战斗设置'}
    for(const [id,text] of Object.entries(names))if(this.$(id))this.$(id).title=text
    const actions={move:'M3 12 12 3 21 12 12 21ZM7 12h10m-4-4 4 4-4 4',ability:'M12 2 14.6 9.4 22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6ZM5 4v3M3.5 5.5h3M19 17v4m-2-2h4',items:'M5 8 9 3h6l4 5v12H5ZM5 8h14m-7 3v6m-3-3h6',flee:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',end:'M6 4 16 12 6 20Zm13 0v16'}
    for(const [id,line] of Object.entries(actions)){
      const node=this.$(id)?.querySelector('i')
      if(node)node.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"><path d="${line}"/></svg>`
    }
    this.$('timeline').addEventListener('dblclick',e=>{const n=e.target.closest?.('[data-focus]')?.dataset.focus;if(n&&!this.resolving)this.openUnitDetail(n)},{signal})
    this.$('abilityList').addEventListener('dblclick',e=>{if(e.target.closest?.('[data-skill]'))this.$('chooseAbility')?.click()},{signal})
  }
  auroraBack(){
    if(this._entranceRunning){this.skipEntrance=true;return}
    for(const id of ['detail','reportPanel','dice','settings','enemyDrawer','unitMenu']){
      const box=this.$(id)
      if(box&&!box.hidden){box.hidden=true;if(['detail','reportPanel','dice'].includes(id))this.$('veil').hidden=true;return}
    }
    if(this.mode==='skill'&&this.selectedSkill&&this.$('abilityMenu').hidden){
      this.selectedCell=this.preview=this.clickedCell=null
      this.impactCells=[];this.targetCells=[];this.aimCells=[]
      this.$('forecast').hidden=true;this.$('abilityMenu').hidden=false;this.render();return
    }
    this.clearAim()
  }
  auroraViewKey(e){
    if(e.defaultPrevented||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||e.target?.closest?.('[contenteditable],#lab'))return false
    const visible=this.game.classList.contains('field-view')
    if(visible&&e.key==='Escape'||e.key.toLowerCase()==='h'){
      if(!e.repeat)this.toggleFieldView(!visible)
      e.preventDefault()
      return true
    }
    if(visible&&'maie'.includes(e.key.toLowerCase()))this.toggleFieldView()
    return false
  }
  auroraKeys(e){
    if(e.defaultPrevented||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||this.autoBattle||this._entranceRunning||e.target?.closest?.('[contenteditable],#lab'))return
    if(e.key==='Escape'){e.preventDefault();this.auroraBack();return}
    if(['detail','reportPanel','settings','unitMenu','enemyDrawer','dice','encounter'].some(id=>this.$(id)&&!this.$(id).hidden))return
    const open=!this.$('abilityMenu').hidden
    const pick=this.mode==='skill'&&this.selectedSkill&&!open
    const key=e.key.toLowerCase()
    if(e.repeat&&!['arrowdown','arrowup','arrowleft','arrowright'].includes(key))return
    if(pick&&key==='tab'){
      const cells=this.auroraBoard?.legal||[]
      if(!cells.length)return
      e.preventDefault()
      const i=cells.findIndex(x=>sameCell(this.selectedCell,x))
      this.chooseCell(cells[i<0?(e.shiftKey?cells.length-1:0):(i+cells.length+(e.shiftKey?-1:1))%cells.length])
      this.clickedCell=null
      return
    }
    if(open&&this.abilityTab!=='道具'){
      const rows=[...this.$('abilityList').querySelectorAll('[data-skill]')]
      if(rows.length&&(/^[1-9]$/.test(key)||['arrowdown','arrowup'].includes(key))){
        const i=rows.findIndex(x=>x.classList.contains('active'))
        const ix=/^\d$/.test(key)?+key-1:(i+rows.length+(key==='arrowdown'?1:-1))%rows.length
        if(rows[ix]){e.preventDefault();rows[ix].click();this.$('abilityList').querySelector('.active')?.scrollIntoView({block:'nearest',inline:'nearest'})}
        return
      }
      if(key==='arrowleft'||key==='arrowright'){
        const f=[...this.$('abilityInfo').querySelectorAll('[data-form]')]
        if(f.length){e.preventDefault();const i=f.findIndex(n=>n.classList.contains('active'));f[(i+f.length+(key==='arrowleft'?-1:1))%f.length].click()}
        return
      }
    }
    if(key==='enter'){
      if(e.target?.closest?.('button,[role=button]')&&e.target!==document.body)return
      if(open){e.preventDefault();this.$('chooseAbility')?.click()}
      else if((pick&&this.preview?.合法||this.mode==='move'&&this.movePath?.length>1)&&this.selectedCell){e.preventDefault();void this.confirmAction()}
      return
    }
    if(key==='a'){e.preventDefault();if(open&&this.abilityTab!=='道具')this.clearAim();else this.openAbilities('能力')}
    else if(key==='m'){e.preventDefault();this.selectMove()}
    else if(key==='i'&&!this.$('items').disabled){e.preventDefault();this.openAbilities('道具')}
    else if(key==='e'&&!open&&this.mode==='inspect'&&!this.$('end').disabled)void this.endTurn()
  }
  bindKeyboard() {
    document.addEventListener('keydown', event => {
      if (this.destroyed) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if(this.auroraViewKey(event))return
      if(event.key==='Escape'&&!this.$('skip').hidden){this.setSkipEffects(true);return}
      if(this.resolving){
        if(event.key==='Escape')this.followChoice?.(null)
        return
      }
      this.auroraKeys(event)
    }, { signal: this.listeners.signal });
  }

  async preloadPortraits() {
    if(typeof location!=='undefined'&&/^(?:127\.0\.0\.1|localhost)$/.test(location.hostname)&&!this.optionalForms){
      // The packaged launchers publish only indexed costume filenames. No disk paths are exposed.
      fetch('/assets/portraits/_forms.json',{signal:this.listeners.signal}).then(r=>r.ok?r.json():null).then(entries=>{
        if(!Array.isArray(entries)||this.destroyed)return
        this.optionalForms=new Set(entries)
        if(!this.$('detail').hidden)this.renderDetail()
      }).catch(()=>{})
    }
    const units = this.state().单位;
    await Promise.all(units.map(unit => this.ensurePortrait(unit)));
    if (this.destroyed) return false;
    if (this.root.isConnected !== false) this.render();
    if (this.continuation || this.immediateStart) {
      this.game.classList.add('laid');
      this.$('encounter').hidden = true;
      await this.focusUnit(this.state().当前行动者, false);
    } else {
      if (!this.entryCameraSet) this.parkGate();
      if (!this.showEncounter) await this.playEntranceCinematic({ gate: false });
    }
    return true;
  }

  _portraitKey(unit) {
    const resolved = this.portraits.resolveUnit(unit, { overrides: Object.fromEntries(this.formOverrides) });
    return `${unit.出场称呼}|${resolved.form}|${resolved.src || ''}`;
  }
  getPortraitRecord(unit) {
    if (!unit) return this.portraits.fallbacks?.default || null;
    const key = this._portraitKey(unit);
    const cached=this.portraitCache.get(key)
    if(cached)return cached
    const record=this.portraits.resolveUnit(unit,{overrides:Object.fromEntries(this.formOverrides)})
    return record?.src?.startsWith('data:')?record:crest(unit)
  }
  async ensurePortrait(unit) {
    if (!unit) return null;
    const key = this._portraitKey(unit);
    if (this.portraitCache.has(key)) return this.portraitCache.get(key);
    if (this.portraitPending?.has(key)) return this.portraitPending.get(key);
    const resolved = this.portraits.resolveUnit(unit, { overrides: Object.fromEntries(this.formOverrides) });
    const name = unit.立绘ID || unit.立绘名 || unit.显示名称 || unit.出场称呼;
    const identity = [unit.身份, unit.种族, ...(unit.属性标签 || [])].filter(Boolean).join(' ');
    const pending = this.portraits.load(unit.eririColor==='blue'?'spirit-cobalt-guard':name, { identity, form: resolved.form }).then(record => {
      if(!record?.loaded)record=crest(unit);
      this.portraitCache.set(key, record);
      this.portraitPending.delete(key);
      const current = this.state().单位.find(u => u.出场称呼 === unit.出场称呼);
      if (current&&this._portraitKey(current)===key) this.updateFigurePortrait(current, record);
      return record;
    }).catch(error => {
      this.portraitPending.delete(key);
      this.logs.push(`立绘载入失败：${unit.出场称呼} · ${error.message}`);
      return this.portraits.resolveUnit(unit);
    });
    this.portraitPending.set(key, pending);
    return pending;
  }
  updateFigurePortrait(unit, record = this.getPortraitRecord(unit)) {
    const node = this.getUnitElement(unit.出场称呼);
    const img = node?.querySelector('.figure-art img');
    if (!img || !record?.src) return;
    if (img.src !== record.src) {
      img.src = record.src;
      img.alt = `${unitName(unit)}全身立绘`;
    }
  }
  paintPortrait(holder, unit, record = this.getPortraitRecord(unit), region = 'avatar') {
    if (!holder) return;
    const width = Math.max(1, Number(record?.width) || 1), height = Math.max(1, Number(record?.height) || 1);
    holder.innerHTML = cropSvg({
      src: record?.src || '', sourceWidth: width, sourceHeight: height,
      region: record?.[region] || (region === 'eye' ? [.18,.22,.64,.12] : [.18,.06,.64,.42]),
      label: `${unitName(unit)}${region === 'eye' ? '眼部 Cut-in' : '头像'}`,
      className: 'portrait-crop', fit: 'meet'
    });
  }
  async switchPortraitForm(unitNameValue, form) {
    const previous=this.formOverrides.get(unitNameValue)
    this.formOverrides.set(unitNameValue, form);
    const unit = this.state().单位.find(u => u.出场称呼 === unitNameValue);
    if(!unit)return
    const record=await this.ensurePortrait(unit)
    if(this.destroyed||this.formOverrides.get(unitNameValue)!==form)return
    if(!record?.loaded||record.crest){
      if(previous)this.formOverrides.set(unitNameValue,previous)
      else this.formOverrides.delete(unitNameValue)
      this.render()
      if(this.detailName===unitNameValue&&!this.$('detail').hidden){
        this.renderDetail()
        const tip=document.createElement('p')
        tip.textContent='此装束需要连接外部立绘目录，已保留当前立绘。'
        this.$('detailContent').append(tip)
      }
      return
    }
    this.render()
    if(this.detailName===unitNameValue&&!this.$('detail').hidden)this.renderDetail()
  }
  getUnitElement(name) {
    return [...(this.figures?.querySelectorAll('.figure[data-unit]') || [])].find(node => node.dataset.unit === name) || null;
  }

  _figureMarkup(unit, groups, state) {
    const center = unitCenter(this.perspective, unit), point = this.perspective.groundPoint(center.列, center.行);
    const group = groups.get(cellKey(unit.位置)) || [unit], index = group.indexOf(unit);
    const offset = { x: (index - (group.length - 1) / 2) * 40, y: index % 2 * -8 };
    const h = this.perspective.figureHeight(center.行) * (unit.体型 === 2 ? 2 : 1);
    const w = h * .63, record = this.getPortraitRecord(unit);
    const mimicTarget=unit.akaneAnalysis?.targetId;
    const mimicUnit = !state.结束 && unit.akaneAnalysis?.active && unit.akaneAnalysis.portraitId
      ? {出场称呼:'演绎:'+unit.出场称呼+':'+mimicTarget,立绘ID:unit.akaneAnalysis.portraitId,档案ID:unit.akaneAnalysis.role,身份:'角色'} : null;
    const mimic=mimicUnit?this.getPortraitRecord(mimicUnit):null;
    if(mimicUnit&&!this.portraitCache.has(this._portraitKey(mimicUnit)))void this.ensurePortrait(mimicUnit).then(rec=>{
      const current=this.state().单位.find(x=>x.出场称呼===unit.出场称呼);
      const img=this.getUnitElement(unit.出场称呼)?.querySelector('.figure-mimic img');
      if(img&&current?.akaneAnalysis?.active&&current.akaneAnalysis.targetId===mimicTarget){if(rec?.src)img.src=rec.src;else img.hidden=true;}
    });
    const hpMax = unit.当前数值?.最大生命 || unit.常态数值?.最大生命 || 1;
    const hp = clamp((unit.当前资源?.生命 || 0) / hpMax * 100, 0, 100);
    const stagger = clamp((unit.失衡值 || 0) / (unit.失衡上限 || 100) * 100, 0, 100);
    const isDowned = downed(unit);
    const mental = (unit.状态 || []).find(x => x.mentalOutcome === 'virtue' || x.mentalOutcome === 'collapse');
    const status = (unit.状态 || []).find(x => x.名称 === '失衡') ||
      (unit.状态 || []).find(x => x.持续回合 != null && x.效果?.some(e => e.类型 === '开放技能'));
    const mentalLabel = mental ? `${mental.mentalOutcome === 'virtue' ? '美德' : '崩溃'} · ${mental.名称}` : '';
    const stateLabel = isDowned ? `⚠ 濒死${mentalLabel ? ` · ${mentalLabel}` : ''}` : mentalLabel || (status ? (status.名称 === '失衡' ? '失衡' : `蓄势 · ${status.名称}`) : '');
    const same = group.length > 1;
    const classes = [
      'figure', unit.阵营 === '己方' ? 'ally' : 'enemy',
      (unit.档案类型 === 'boss' || unit.bossType === 'floor-boss' || unit.体型 === 2) ? 'boss' : '', unit.出场称呼 === state.当前行动者 ? 'active' : '',
      living(unit) ? '' : 'down', isDowned ? 'downed' : '', unit.eririColor ? `eriri-spirit eriri-spirit-${unit.eririColor}` : ''
    ].filter(Boolean).join(' ');
    return `<button type="button" class="${classes} ${record?.crest?"crest":""}" data-unit="${esc(unit.出场称呼)}"
      data-world-x="${point.x + offset.x}" data-world-y="${point.y + offset.y}"
      aria-label="${esc(unitName(unit))}，${unit.阵营}，生命 ${num(unit.当前资源?.生命)}"
      style="left:${(point.x + offset.x).toFixed(2)}px;top:${(point.y + offset.y).toFixed(2)}px;width:${w.toFixed(2)}px;height:${h.toFixed(2)}px;z-index:${Math.round(point.y + offset.y)}">
      ${mimic?.src ? `<span class="figure-mimic" data-portrait-id="${esc(mimicUnit.立绘ID)}" aria-hidden="true"><img src="${esc(mimic.src)}" alt="" draggable="false"></span>` : ''}
      <span class="figure-art ${unit.eririTint?'tint-'+unit.eririTint:''} ${unit.状态?.some(s=>s.名称==='存在感稀薄'&&s.生效)?'low-presence':''}"><img src="${esc(record?.src || '')}" alt="${esc(unitName(unit))}全身立绘" draggable="false"></span>
      ${boardBadge(unit,state)}
      <span class="figure-touch" aria-hidden="true"></span>
      <span class="figure-nameplate">
        <span class="figure-label">${esc(unitName(unit))}</span>
        <span class="figure-hp"><i style="width:${hp.toFixed(1)}%"></i></span>
        <span class="figure-stagger"><i style="width:${stagger.toFixed(1)}%"></i></span>
      </span>
      <span class="stack-mark" ${same ? '' : 'hidden'}>${same ? `${group.length}人` : ''}</span>
      <span class="figure-state ${isDowned || status?.名称 === '失衡' ? 'warn' : ''}" ${stateLabel ? '' : 'hidden'}>${esc(stateLabel)}</span>
    </button>`;
  }

  renderScene(state = this.state()) {
    this.presentedField={单位:state.单位.map(u=>({出场称呼:u.出场称呼,位置:{...u.位置},阵营:u.阵营,档案ID:u.档案ID,eririColor:u.eririColor,sakiFrostStacks:u.sakiFrostStacks,护盾:u.护盾??0})),harunoMirrors:(state.harunoMirrors||[]).map(m=>({...m})),
      roseMarks:(state.roseMarks||[]).map(m=>({...m})),pillars:(state.pillars||[]).map(p=>({...p}))};
    this.perspective.setMap(state.地图 || { 列: 8, 行: 8 });
    const units = state.单位 || [], livingUnits = units.filter(onBoard);
    const groups = new Map();
    for (const unit of livingUnits) {
      const k = cellKey(unit.位置);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(unit);
    }
    const old = new Map([...this.figures.children].map(node => [node.dataset.unit, node]));
    for (const unit of livingUnits) {
      const node = old.get(unit.出场称呼);
      if (node) old.delete(unit.出场称呼);
      else {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = this._figureMarkup(unit, groups, state);
        const created = wrapper.firstElementChild;
        this.figures.append(created);
        void this.ensurePortrait(unit);
        continue;
      }
      const markup = this._figureMarkup(unit, groups, state);
      // Keep existing figure node to avoid restarting idle animation on every render.
      const wrapper = document.createElement('div');
      wrapper.innerHTML = markup;
      const fresh = wrapper.firstElementChild;
      const highlighted=node.classList.contains('hover-unit')
      node.className = fresh.className;
      if(highlighted)node.classList.add('hover-unit')
      node.setAttribute('aria-label', fresh.getAttribute('aria-label'));
      node.style.left = fresh.style.left; node.style.top = fresh.style.top;
      node.style.width = fresh.style.width; node.style.height = fresh.style.height; node.style.zIndex = fresh.style.zIndex;
      node.dataset.worldX = fresh.dataset.worldX; node.dataset.worldY = fresh.dataset.worldY;
      const img = node.querySelector('.figure-art img'), newImg = fresh.querySelector('.figure-art img');
      if (img && newImg && img.src !== newImg.getAttribute('src')) img.src = newImg.getAttribute('src');
      for(const selector of ['.oshi-base','.oshi-tags']){
        const oldLayer=node.querySelector(selector),newLayer=fresh.querySelector(selector)
        if(!newLayer)oldLayer?.remove()
        else if(!oldLayer)node.append(newLayer)
        else if(oldLayer.outerHTML!==newLayer.outerHTML)oldLayer.replaceWith(newLayer)
      }
      const ghost=node.querySelector('.figure-mimic'),nextGhost=fresh.querySelector('.figure-mimic');
      if(ghost&&!nextGhost)ghost.remove();
      else if(!ghost&&nextGhost)node.prepend(nextGhost);
      else if(ghost&&nextGhost&&(ghost.dataset.portraitId!==nextGhost.dataset.portraitId||ghost.querySelector('img')?.getAttribute('src')!==nextGhost.querySelector('img')?.getAttribute('src')))ghost.replaceWith(nextGhost);
          for (const selector of ['.figure-label','.figure-hp i','.figure-stagger i','.stack-mark','.figure-state']) {
        const a = node.querySelector(selector), b = fresh.querySelector(selector);
        if (!a || !b) continue;
        if (selector.endsWith(' i')) a.style.width = b.style.width;
        else if (selector === '.stack-mark' || selector === '.figure-state') {
          a.hidden = b.hidden; a.textContent = b.textContent; a.className = b.className;
        } else a.textContent = b.textContent;
      }
      void this.ensurePortrait(unit);
    }
    for (const node of old.values()) node.remove();

    
    this.renderGround(state);
    this.movePath = this.mode === 'move' && this.selectedCell && state.当前行动者
      ? findMovePath(state, state.单位.find(u => u.出场称呼 === state.当前行动者), this.selectedCell)
      : this.movePath;
    if (this.movePath?.length > 1) {
      const pts = this.movePath.map(p => this.perspective.groundPoint(p.列, p.行));
      const nodes = pts.slice(0, -1).map((q, idx) => `<circle class="path-node" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${idx === 0 ? 7 : 5}"/>`).join('');
      this.pathLayer.innerHTML = `<defs><linearGradient id="rpgPathGrad" gradientUnits="userSpaceOnUse" x1="${pts[0].x}" y1="${pts[0].y}" x2="${pts[pts.length - 1].x}" y2="${pts[pts.length - 1].y}"><stop offset="0" stop-color="#8cf2ff"/><stop offset="1" stop-color="#ffe599"/></linearGradient><marker id="rpgPathArrow" markerWidth="16" markerHeight="16" refX="11" refY="7" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 1L14 7L0 13L3 7Z" fill="#fff4cf"/></marker></defs><polyline marker-end="url(#rpgPathArrow)" stroke-dasharray="14 10" points="${pts.map(q => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ')}"/>${nodes}`;
    } else {
      this.pathLayer.innerHTML = '';
    }
    this.renderIntroLayers(state);
    this.$('mapEffects').style.pointerEvents = 'none';
    this.applyCamera();
  }

  renderGround(state) {
    const moves=this.followCells||[]
    const moveKeys = new Set(this.mode === 'move' ? this.moveCells.map(cellKey) : []);
    const aimKeys = new Set(this.mode === 'skill' ? this.aimCells.map(cellKey) : []);
    const impactKeys = new Set(this.mode === 'skill' ? this.impactCells.map(cellKey) : []);
    const targetKeys = new Set(this.mode === 'skill' ? this.targetCells.map(cellKey) : []);
    const warnings = new Map();
    if (!state.结束) for (const w of state.待入场预警 || []) {
      for (const p of Grid.occupiedCells(w.位置, w.体型)) warnings.set(cellKey(p), w);
    }
    const exits = new Set((state.撤离点 || []).map(cellKey));
    const selected = this.selectedCell;
    const currentActor=state.单位.find(u=>u.出场称呼===state.当前行动者),kana=state.单位.find(u=>living(u)&&(u.档案ID==='char-oshi-kana'||u.akaneAnalysis?.active&&u.akaneAnalysis.role==='char-oshi-kana')&&u.阵营===currentActor?.阵营);
    const previewHasEnemy=(this.preview?.目标||[]).some(n=>state.单位.some(u=>u.出场称呼===n&&u.阵营!==currentActor?.阵营));
    const kanaRange=currentActor?.nextBoost?.partner||kana?.kanaRangeRound===state.轮次&&kana?.kanaRange===5?5:4;
    this.ground.innerHTML = `<defs><linearGradient id="windEdgeGlow"><stop stop-color="#d8fff4"/><stop offset=".48" stop-color="#8be9d9"/><stop offset="1" stop-color="#e7c987"/></linearGradient><linearGradient id="starEdgeGlow"><stop stop-color="#f5b8ff"/><stop offset=".52" stop-color="#d9a4ff"/><stop offset="1" stop-color="#ffe3a1"/></linearGradient></defs>`+this.perspective.allCells().map(cell => {
      const classes = ['tile'], key = cellKey(cell), warning = warnings.get(key);
      if(state.单位.some(u=>living(u)&&u.domain&&Math.abs(cell.列-u.domain.列)+Math.abs(cell.行-u.domain.行)<=u.domain.radius))classes.push('wind')
      const occupant=state.单位.find(u=>living(u)&&sameCell(u.位置,cell))
      if(occupant&&state.单位.some(u=>living(u)&&u.opening===occupant.出场称呼))classes.push('opening')
      if(moves.some(p=>sameCell(p,cell)))classes.push('follow-tile')
      if (exits.has(key)) classes.push('extract');
      if (warning) classes.push('spawn-warn');
      const notes = [];
      const enemyAt=state.单位.find(u=>living(u)&&u.阵营!==currentActor?.阵营&&Grid.occupiedCells(u.位置,u.体型||1).some(q=>sameCell(q,cell)));
      if(previewHasEnemy&&kana&&enemyAt&&Grid.unitDistance(kana,enemyAt)<=kanaRange){classes.push('kana-follow-range');notes.push('可触发加奈追击');}
      if (warning) notes.push(`第${warning.波次}波 · ${warning.物种} · 第${warning.入场轮次}轮入场`);
      if (exits.has(key)) notes.push('撤离点 · 踩点 +4，全队在出口1格内再 +2');
      const label = [`第 ${cell.行} 行第 ${cell.列} 列`, ...notes].join('，');
      if (moveKeys.has(cellKey(cell))) classes.push('reach');
      if (aimKeys.has(cellKey(cell))) classes.push('aim');
      if (impactKeys.has(cellKey(cell))) classes.push('area');
      if (targetKeys.has(cellKey(cell))) classes.push('hit-target');
      if (sameCell(selected, cell)) classes.push('selected');
      if (sameCell(selected, cell) && this.preview && !this.preview.合法) classes.push('invalid');
      const pts = this.perspective.cellCorners(cell.列, cell.行).map(p => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
      const depthOp = typeof this.perspective.depthAlpha === 'function' ? this.perspective.depthAlpha(cell.行) : 1;
      const highlighted = classes.length > 1;
      const brackets = highlighted && typeof this.perspective.tileCornerBrackets === 'function'
        ? `<path class="tile-corner ${classes.includes('wind')?'wind-corner':''}" d="${this.perspective.tileCornerBrackets(cell.列, cell.行)}" pointer-events="none"/>`
        : '';
      return `<polygon class="${classes.join(' ')}" points="${pts}" style="--tile-depth:${depthOp}" stroke-opacity="${highlighted ? 0.94 : depthOp}" data-col="${cell.列}" data-row="${cell.行}" tabindex="0" role="button" aria-label="${esc(label)}">${notes.length ? `<title>${esc(label)}</title>` : ''} </polygon>${brackets}${notes.length ? this.tileMarker(cell, warning, exits.has(key)) : ''}`;
    }).join('');
    this.ground.insertAdjacentHTML('beforeend',this.domainBoundaryMarkup(state)+this.beatMarkup(state));
  }

  beatMarkup(state){
    const point=p=>this.perspective.groundPoint(p.col,p.row)
    const links=fieldLinks(state,this.perspective)+paintField(state,this.perspective)
    const wires=(state.beatLines||[]).map(l=>{
      const a=point(l.a),b=point(l.b)
      return `<path class="beat-wire field-link" style="--wire:#ffdf6b" d="M${a.x} ${a.y} L${b.x} ${b.y}"/>`
    })
    const pillars=[]
    const starLines=[]
    const anchors=(state.pillars||[]).filter(p=>p.anchor)
    const drums=(state.pillars||[]).filter(p=>!p.anchor)
    for(const a of anchors)for(const d of drums){
      const pa=point(a),pd=point(d)
      starLines.push(`<path d="M${pa.x} ${pa.y-14} L${pd.x} ${pd.y-14}" stroke="#ef444466" stroke-width="7" stroke-linecap="round"/><path d="M${pa.x} ${pa.y-14} L${pd.x} ${pd.y-14}" stroke="#fde68a" stroke-width="2.6" stroke-dasharray="10 6" opacity="0.95"/>`)
    }
    const noiseGates=[]
    const roseMarks=roseLayer(this,state,fieldScale,m=>state.单位.some(u=>living(u)&&Grid.occupiedCells(u.位置,u.体型||1).some(q=>q.列===m.col&&q.行===m.row)))
    const winter=winterField(state,this.perspective)+idolField(state,this.perspective)
    return `<g class="beat-field" pointer-events="none">${links}${noiseGates.join('')}${winter}${starLines.join('')}${wires.join('')}${propLayer(state,this.perspective)}</g>${roseMarks}`
  }

  domainBoundaryMarkup(state){
    const all=this.perspective.allCells(),domains=(state.单位||[]).filter(u=>living(u)&&u.domain);
    if(!domains.length)return '';
    const key=p=>`${p.列},${p.行}`;
    const groups=domains.map((u,i)=>{const cells=all.filter(p=>Math.abs(p.列-u.domain.列)+Math.abs(p.行-u.domain.行)<=u.domain.radius);return {u,i,cells:new Set(cells.map(key))}});
    const sides=[[0,-1],[1,0],[0,1],[-1,0]];
    let paths='';
    for(const g of groups){
      let edge='',flow='',gust='',motes='',rim='';
      const origin=this.perspective.groundPoint(g.u.domain.列,g.u.domain.行);
      for(const cell of all){if(!g.cells.has(key(cell)))continue;const pts=this.perspective.cellCorners(cell.列,cell.行);if(!pts||pts.length<4)continue;const center=this.perspective.groundPoint(cell.列,cell.行);
        sides.forEach(([dx,dy],i)=>{
          if(g.cells.has(key({列:cell.列+dx,行:cell.行+dy})))return;
          const a=pts[i],b=pts[(i+1)%4],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
          const vx=b.x-a.x,vy=b.y-a.y;
          const inX=center.x-mx,inY=center.y-my;
          edge+=`M${a.x.toFixed(1)},${a.y.toFixed(1)}L${b.x.toFixed(1)},${b.y.toFixed(1)}`;
          // Soft inward rim ribbon band along outer edge
          const iax=a.x+(center.x-a.x)*.32,iay=a.y+(center.y-a.y)*.32;
          const ibx=b.x+(center.x-b.x)*.32,iby=b.y+(center.y-b.y)*.32;
          rim+=`M${a.x.toFixed(1)},${a.y.toFixed(1)}L${b.x.toFixed(1)},${b.y.toFixed(1)}L${ibx.toFixed(1)},${iby.toFixed(1)}L${iax.toFixed(1)},${iay.toFixed(1)}Z`;
        });
      }
      const ai=g.u.档案ID==='char-oshi-ai'||g.u.akaneAnalysis?.active&&g.u.akaneAnalysis.role==='char-oshi-ai';
      const emblem=origin?`<g transform="translate(${origin.x} ${origin.y})"><ellipse rx="48" ry="17" class="domain-core-ring"/><path d="M-35 -2Q-18 -21 8 -10T38 -19M-32 7Q-15 -6 0 -1T30 -6" fill="none" stroke="#a0fff0" stroke-width="3"/><text y="-32" class="field-label" fill="#baffef" paint-order="stroke">风控 ${num(g.u.domain.left)}T</text></g>`:''
      paths+=`<g class="domain-edge-layer ${ai?'star-domain':'wind-domain'}" pointer-events="none"><path class="domain-rim" d="${rim}"/><path class="domain-outline-glow" d="${edge}"/><path class="domain-outline" d="${edge}"/><path class="field-link" style="--wire:#b9fff0" d="${edge}"/>${emblem}</g>`;
    }
    return paths;
  }

  paintAura(){
    const ai=this.hoverAi&&this.state().单位.find(t=>t.出场称呼===this.hoverAi.出场称呼&&living(t)&&roleOf(t)==='char-oshi-ai')
    if(!ai)this.hoverAi=null
    const r=ai?.everlasting?5:4
    for(const el of this.ground.querySelectorAll('.tile'))el.classList.toggle('fan-aura',!!ai&&
      Math.abs(+el.dataset.col-ai.位置.列)+Math.abs(+el.dataset.row-ai.位置.行)<=r)
    this.ground.querySelectorAll('.hover-star-edge').forEach(n=>n.remove());
    if(ai){
      const cells=this.perspective.allCells().filter(p=>Math.abs(p.列-ai.位置.列)+Math.abs(p.行-ai.位置.行)<=r),set=new Set(cells.map(cellKey));let edge='',flow='',motes='';
      for(const cell of cells){const pts=this.perspective.cellCorners(cell.列,cell.行),center=this.perspective.groundPoint(cell.列,cell.行);[[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy],i)=>{if(set.has(cellKey({列:cell.列+dx,行:cell.行+dy})))return;const a=pts[i],b=pts[(i+1)%4],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,tx=mx+(center.x-mx)*.45,ty=my+(center.y-my)*.45;edge+=`M${a.x},${a.y}L${b.x},${b.y}`;motes+=`<circle class="domain-mote" cx="${mx}" cy="${my}" r="2"/>`;flow+=`M${mx},${my}Q${(mx+tx)/2},${(my+ty)/2} ${tx},${ty}`})}
      this.ground.insertAdjacentHTML('beforeend',`<g class="hover-star-edge" pointer-events="none"><path class="domain-outline" d="${edge}"/><path class="domain-flow" d="${flow}"/><path class="domain-flow soft" d="${flow}"/>${motes}</g>`)
    }
    const guide=this.$('guide')
    if(ai)guide.textContent='天生被爱着的主角 · R'+r+'　露比、阿库娅、美弥子享全图亲情应援 ★Ⅲ'
    else if(!this.followChoice)guide.textContent=this.normalGuide||''
  }

  tileMarker(cell, warning, exit) {
    const p = this.perspective.groundPoint(cell.列, cell.行);
    const glyph = warning ? '!' : '↗';
    return `<text class="feast-marker ${warning ? 'warning' : ''}" x="${p.x}" y="${p.y}" pointer-events="none" aria-hidden="true">${glyph}${warning && exit ? '↗' : ''}</text>`;
  }

  renderFeastStatus(state) {
    const bar = this.$('feastStatus'), cfg = state.怪物盛宴配置;
    bar.hidden = !cfg;
    if (!cfg) return;
    const warnings = state.结束 ? [] : state.待入场预警;
    const sides = [...new Set(warnings.map(w => w.方位))].join('、');
    const parts = [cfg.mode === 'waves' ? `怪物盛宴 · 第 ${state.当前波次}/${cfg.waves.length + 1} 波` : `无尽涌入 · 第 ${state.当前波次} 波`];
    if (state.结束) parts.push(state.结果);
    else {
      if (warnings.length) parts.push(`第${warnings[0].入场轮次}轮 · ${sides}侧预警（${warnings.length}只）`);
      const blocked = state.事件.findLast(e => e.轮次 === state.轮次 && e.类型 === '增援受阻');
      if (blocked) parts.push('入口受阻 · ' + blocked.原因);
      if (cfg.mode === 'endless') parts.push(cfg.targetRounds ? `坚守 ${cfg.targetRounds} 轮或撤离` : '全队突围');
    }
    bar.textContent = parts.join(' · ');
    bar.title = [bar.textContent, warnings.map(w => `${w.物种}（${w.位置.列}, ${w.位置.行}）`).join('、')].filter(Boolean).join(' · ');
  }

  renderHud(state = this.state()) {
    const actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if(actor)inkFor(this.game,actor)
    const livingOrder = (state.行动顺序 || []).map(name => state.单位.find(u => u.出场称呼 === name)).filter(living);
    const currentIndex = livingOrder.findIndex(u => u.出场称呼 === actor?.出场称呼);
    this.$('timeline').innerHTML = livingOrder.map((unit, i) => {
      const record = this.getPortraitRecord(unit);
      return `<button class="turn ${unit.阵营 === '敌方' ? 'enemy' : ''} ${unit.出场称呼 === actor?.出场称呼 ? 'current' : ''} ${currentIndex >= 0 && livingOrder.length > 1 && i === (currentIndex + 1) % livingOrder.length ? 'next' : ''}" data-focus="${esc(unit.出场称呼)}" aria-label="定位 ${esc(unitName(unit))}">${avatar(record,unit)}<span class="turn-index">${String(i + 1).padStart(2,'0')}</span><span class="turn-role">${i === currentIndex ? '行动中' : currentIndex >= 0 && livingOrder.length > 1 && i === (currentIndex + 1) % livingOrder.length ? '下一位' : unit.阵营}</span></button>`;
    }).join('');
    const rail = this.$('timeline'), activeTurn = rail.querySelector('.current');
    if (activeTurn && (activeTurn.offsetTop < rail.scrollTop || activeTurn.offsetTop + activeTurn.offsetHeight > rail.scrollTop + rail.clientHeight)) rail.scrollTop = Math.max(0, activeTurn.offsetTop - 8);
    this.renderFeastStatus(state);
    const place = this.$('objective').parentElement.querySelector('span');
    if (place) { place.innerHTML = `<b>${esc(state.地点 || state.战斗名称 || '战场')}</b>`; place.title = state.地点 || state.战斗名称 || '战场'; }
    this.$('objective').innerHTML = `第 <b>${num(state.轮次 || 1)}</b> 回合`;
    this.$('objective').title = `第 ${num(state.轮次 || 1)} 回合 · ${state.战斗名称 || '遭遇战'}`;
    const allies = state.单位.filter(u => u.阵营 === '己方' && !u.退场);
    const livingAllies = allies.filter(living).length, livingEnemies = state.单位.filter(u => u.阵营 !== '己方' && living(u)).length;
    this.$('partyCount').textContent = `己方 ${livingAllies} / ${allies.length}`;
    this.$('counts').textContent = `己方 ${livingAllies} · 敌方 ${livingEnemies}`;

    // Keep the decorated rail mounted on repeated renders of one turn.
    const card=this.$('actorCard');
    const markup=actor ? this.actorCardMarkup(actor,state) : '';
    if(card._actorMarkup!==markup){
      const old=card.querySelector?.('.rh-holder');
      card.innerHTML=markup;
      const next=card.querySelector?.('.rh-holder');
      if(old&&next)next.replaceWith(old);
      card._actorMarkup=markup;
    }
    const meter=actor && readMeter(actor,state,this.mode==='skill'?this.forecastEvents:[],this.engine);
    if(actor) refreshMeter(card.querySelector?.('.rh-holder'),meter);
    styleActor(card,meter,actor&&this.getPortraitRecord(actor));
    this.$('party').innerHTML = allies.map(unit => {
      const rec = this.getPortraitRecord(unit), max = unit.当前数值?.最大生命 || unit.常态数值?.最大生命 || 1;
      const mpMax = unit.当前数值?.最大魔力 || unit.常态数值?.最大魔力 || 1;
      const mental = (unit.状态 || []).find(x => ['virtue','collapse'].includes(x.mentalOutcome));
      const mentalStatus = mental ? `${mental.mentalOutcome === 'virtue' ? '美德' : '崩溃'} · ${mental.名称}` : '';
      const status = [downed(unit) ? '濒死' : !living(unit) ? '失去战斗能力' : '', mentalStatus, ...(unit.状态 || []).filter(x => x !== mental).map(x => x.名称)].filter(Boolean).join(' · ') || '正常';
      const partyAction = this.workbench && living(unit) && !state.结束 ? '，切换操控' : '人物菜单';
      const widget=resource(unit,state)||bandSquadWidget(unit,state),badge=unit.fanStage?'★'+['','Ⅰ','Ⅱ','Ⅲ'][unit.fanStage]:widget?.badge||''
      const heart=unit.档案ID==='player'&&state.单位.some(a=>living(a)&&a.onlyStar)
      return `<button class="party-person sao-frame ${unit===actor?'current':''} ${downed(unit)?'downed':living(unit)?'':'dead'} ${widget?.hot?'charged':''} ${heart?'lover':''}" style="--unit:${tone(unit)}" data-party="${esc(unit.出场称呼)}" aria-label="${esc(unitName(unit)+partyAction)}" title="${esc(unitName(unit)+' · '+status+' · HP '+unit.当前资源.生命+' · MP '+unit.当前资源.魔力+' · '+(unit.操控==='是'?'操控':'自动'))}">
        ${avatar(rec,unit)}<span class="party-text"><span class="party-name" title="${esc(unitName(unit))}">${esc(unit.档案ID==="char-eriri"?"英梨梨":unit.eririColor?({blue:"苍晶盾偶",red:"绯红画狼",yellow:"流金星翼"})[unit.eririColor]||unitName(unit):unitName(unit))}</span>
        <small>HP ${num(unit.当前资源.生命)}　MP ${num(unit.当前资源.魔力)}</small></span>
        <b class="rank">${widget?.role==="kana"&&unit.fanStage?widget.badge:""}${heart?'♥':badge}${unit.order?{attack:'⚔',defend:'⬡',move:'»'}[unit.order.mode]:''}${unit.stableUntil?'✚':''}</b>
        <span class="party-bars"><span class="party-hp"><i style="width:${clamp(unit.当前资源.生命/max*100,0,100)}%">${shieldBar(unit,state)}</i></span>
        <span class="party-mp"><i style="width:${clamp(unit.当前资源.魔力/mpMax*100,0,100)}%"></i></span>
        <span class="resource-mini ${widget?.role||''}" style="--tint:${widget?.color||'#f59e0b'};--fill:${widget?widget.fill:100*unit.当前资源.专注值/(unit.当前数值.最大专注值||1)}%"></span></span></button>`;
    }).join('');
    const partyRail=this.$('party'),hasOverflow=partyRail.scrollWidth>partyRail.clientWidth+4;
    this.$('partyPrev').hidden=!hasOverflow||partyRail.scrollLeft<=2;this.$('partyNext').hidden=!hasOverflow||partyRail.scrollLeft+partyRail.clientWidth>=partyRail.scrollWidth-2;
    partyRail.onscroll=()=>{this.$('partyPrev').hidden=partyRail.scrollLeft<=2;this.$('partyNext').hidden=partyRail.scrollLeft+partyRail.clientWidth>=partyRail.scrollWidth-2};

    const manual = actor?.阵营 === '己方' && actor?.操控 === '是' && !state.结束 && !state.等待正文;
    this.$('move').disabled = !manual || (actor?.当前移动额度 ?? actor?.移动额度上限 ?? 0) < 1;
    this.$('ability').disabled = !manual;
    this.$('end').disabled = !manual;
    this.$('flee').disabled = !manual;
    this.$('move').classList.toggle('active', this.mode === 'move');
    this.$('ability').classList.toggle('active', this.mode === 'skill');
    this.$('autoBattle').setAttribute('aria-pressed', String(this.autoBattle));
    this.$('autoBattle').classList.toggle('on', this.autoBattle);
    this.$('autoBattle').textContent = this.autoBattle ? '自动·开' : '自动';
    this.$('speed').textContent = `${this.speed}×`;
    this.$('handoff').hidden = !(state.结束 || (!this.workbench && state.等待正文));
    this.$('sendReport').hidden = this.workbench;
    this.$('handoffText').textContent = state.结束 ? `战斗结束 · ${state.结果 || ''}` : '行动已交出，等待后续局势';
    this.$('guide').textContent = state.结束
      ? `${state.结果 || '战斗结束'} · 查看行动摘要或复制回报`
      : state.等待正文 ? '行动已交给正文，等待下一轮战况。'
      : manual ? `轮到 ${unitName(actor)} · AP ${apText(actor)} · 移动额度 ${actor.当前移动额度 ?? 0}。技能按自身 AP 消耗，普通移动独立计额。`
      : `当前行动：${unitName(actor)} · AI 正在处理。`;
    if(manual&&this.mode==='skill'&&this.$('abilityMenu').hidden)this.$('guide').textContent='单击预览命中与伤害 · 再次点击同一目标发动'
    if(manual&&this.mode==='inspect')this.$('guide').textContent=unitName(actor)+' 行动中　·　点头像切换操控，点左下角查看详情'.replace('点头像切换操控，',this.workbench?'点头像切换操控，':'')
    this.normalGuide=this.$('guide').textContent
    if(this.followChoice)this.showFollowHint()
    else if(this.hoverAi)this.paintAura()
    this.renderEnemyDrawer();
    if (!this.$('abilityMenu').hidden) this.renderAbilities();
    this.renderForecast();
    if (!this.$('unitMenu').hidden) this.renderUnitMenu();
    if (!this.$('detail').hidden) this.renderDetail();
    this.$('confirm').disabled = !this.selectedCell || (this.mode === 'move' ? this.movePath.length < 2 : (!this.preview || this.preview.合法 === false));
    this.$('aimBubble').hidden = true; // legacy DOM hook; confirmation lives in #forecast
    this.$('aimBubble').textContent = this.mode === 'move' ? '确认移动' : '确认发动';
    const itemSkills = (actor?.技能 || []).some(skill => skill.用途 === '道具' || skill.道具 === '是');
    const tacticalItems = this.availableTacticalItems(actor);
    this.$('items').hidden = false;
    this.$('items').disabled = !manual || !this._tacticalInventoryReady || (!itemSkills && !tacticalItems.length);
    if (state.结束) this.settleLedgers();
    if (this._tacticalInventoryReady) this.saveCheckpoint();
  }

  async persistPreBattleInventory() {
    if(this.continuation || this.bridge.readonly?.())return true;
    const receipt = this.state()?.preBattleMitigationReceipt;
    if (!receipt?.consumedItems?.length) return true;
    try {
      if (typeof this.bridge?.patchVariables !== 'function') throw new Error('HostBridge 变量写回接口不可用');
      const result = await this.bridge.patchVariables({ player_inventory: this.engine.获取战术库存() });
      if (result === false) throw new Error('HostBridge 未确认库存写回');
      return true;
    } catch (error) {
      this.logs.push(`战前对策库存持久化失败：${error?.message || error}`);
      return false;
    }
  }
  async persistTacticalInventory() {
    if (typeof this.bridge?.patchVariables !== 'function') throw new Error('HostBridge 变量写回接口不可用');
    const result = await this.bridge.patchVariables({ player_inventory: this.engine.获取战术库存() });
    if (result === false) throw new Error('HostBridge 未确认库存写回');
    return true;
  }
  saveCheckpoint() {
    if (!this._tacticalInventoryReady || this.bridge.readonly?.() || this.destroyed) return;
    const snapshot = this.engine.导出接续();
    if (this.battleId) snapshot.战斗ID = this.battleId;
    if(this.autoManualNames)for(const u of snapshot.单位)if(this.autoManualNames.has(u.出场称呼))u.操控='是';
    snapshot.floorId=this.floorId;
    snapshot.场景配置={biomeId:this.scene?.biomeId};
    const saved = this.bridge.storage.set('battle.snapshot', snapshot);
    if (saved === false) this.$('guide').textContent = '本地存档空间不足，请从战斗设置复制接续快照。';
  }

  actorCardMarkup(unit, state) {
    const record = this.getPortraitRecord(unit), stats = unit.当前数值 || unit.常态数值 || {};
    const ap = AP_COUNT(unit), cap = Math.max(unit.行动点上限 || 2, ap);
    const apSlots = Array.from({ length: cap }, (_, i) => {
      const temporary = i >= (unit.行动点上限 ?? 2);
      return `<i class="${i < ap ? 'on' : ''}${temporary ? ' temporary' : ''}" aria-hidden="true"></i>`;
    }).join('');
    const hpPct = clamp((Number(unit.当前资源?.生命) || 0) / Math.max(1, Number(stats.最大生命) || 1) * 100, 0, 100);
    const prevPct = this._prevHpPct?.get(unit.出场称呼) ?? hpPct;
    this._prevHpPct?.set(unit.出场称呼, hpPct);
    const resources = gaugeMarkup('生命', unit.当前资源.生命, stats.最大生命, '', prevPct, shieldBar(unit,state), unit.护盾) +
      gaugeMarkup('魔力', unit.当前资源.魔力, stats.最大魔力, 'mp') +
      gaugeMarkup('专注值', unit.当前资源.专注值, stats.最大专注值, 'war');
    return `<div class="actor-art">${avatar(record,unit)}<small>角色详情 ↗</small></div><div class="actor-stats"><div class="actor-name"><b>${esc(unitName(unit))}</b><small>Lv.${num(unit.等级 || 1)} · ${state.等待正文 ? '等待后续' : state.结束 ? state.结果 : unit.出场称呼 === state.当前行动者 ? '当前行动' : '状态'}</small></div>
      ${resources}<div class="rh-holder" hidden></div><div class="actor-action"><div class="ap">AP ${apSlots}<span>${apText(unit)}</span></div><div class="move-budget">移动 <b>${num(unit.当前移动额度 ?? 0)}/${num(unit.移动额度上限 ?? 4)}</b></div></div></div>`;
  }

  // Non-blocking system notification. It reads the committed state only.
  showTurnBroadcast(state = this.state()) {
    const banner = this.$('turnBanner');
    if (!banner || this.destroyed) return;
    clearTimeout(this._turnBannerTimer);
    clearTimeout(this._turnBannerHideTimer);
    banner.hidden = true;
    banner.classList.remove('in','out','ally','enemy');
    const unit = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (!unit || state.结束 || state.等待正文 || this._entranceRunning || this.short || this.skipEffects || this.stage?.reducedMotion || this.animationDisabled) return;
    const name = unitName(unit), ap = AP_COUNT(unit);
    banner.classList.add(unit.阵营 === '敌方' ? 'enemy' : 'ally');
    banner.querySelector('.tb-eye').innerHTML = svgFace(this.getPortraitRecord(unit),unit,'eye');
    banner.querySelector('.tb-side').textContent = `${unit.阵营}行动`;
    banner.querySelector('.tb-name').textContent = name;
    banner.style.setProperty('--turn-name-units',entryTitleUnits(name));
    banner.querySelector('.tb-ap').innerHTML = `<span>第 ${num(state.轮次 || 1)} 回合 · AP ${apText(unit)}</span>${Array.from({length:Math.min(6,Math.floor(ap))},()=>'<i aria-hidden="true"></i>').join('')}`;
    banner.hidden = false;
    void banner.offsetWidth;
    banner.classList.add('in');
    this._turnBannerTimer = setTimeout(()=>{
      banner.classList.remove('in');banner.classList.add('out');
      this._turnBannerHideTimer = setTimeout(()=>{banner.hidden=true;banner.classList.remove('out');},380/this.speed);
    },1550/this.speed);
  }

  render() {
    // Late portrait loads can request a redraw while the sandbox presents a temporary lineup.
    if (!this.game || this.destroyed || this.trialPlayback) return;
    const state = this.state();
    const actor = state.单位.find(unit => unit.出场称呼 === state.当前行动者);
    const manual = actor?.阵营 === '己方' && actor?.操控 === '是' && !state.结束 && !state.等待正文;
    this.renderScene(state);
    this.renderHud(state);
    this.game.classList.toggle('aiming', !!this.selectedCell && this.mode !== 'inspect');
    this.game.classList.toggle('aim-floor', this.mode === 'move'||!!this.followChoice||this.mode==='skill'&&this.$('abilityMenu').hidden&&this.aimType==='指定位置');
    this.game.classList.toggle('commands-off', !manual || state.结束 || state.等待正文);
    this.game.classList.toggle('commands-ready', manual && this.mode === 'inspect' &&
      this.$('unitMenu').hidden && this.$('abilityMenu').hidden);
    this.scheduleFeastTurns(state);
  }

  setTilt(degrees, foot = null, withFigures = true) {
    if (!degrees) {
      this.viewport.style.transform = '';
      this.viewport.style.transformOrigin = '';
      this.game.style.removeProperty('perspective-origin');
      this.game.style.removeProperty('--tilt');
      return;
    }
    if (foot) {
      this.viewport.style.transformOrigin = `${foot.x}px ${foot.y}px`;
      this.game.style.perspectiveOrigin = `${foot.x}px ${foot.y - 120}px`;
    }
    this.viewport.style.transform = `rotateX(${degrees}deg) scale(${1 + degrees / 34 * .32})`;
    if (withFigures) this.game.style.setProperty('--tilt', `${degrees}deg`);
  }
  async playOnBoard(options) {
    if (this.stage.skip || this.stage.reducedMotion) return this.stage.playSkill(options);
    const oldCamera = this.camera;
    const w=this.viewport.clientWidth,h=this.viewport.clientHeight;
    const banner=this.$('turnBanner');
    if (banner) banner.hidden=true;
    clearTimeout(this.cameraReturn);
    this.game.classList.add('board-action');
    this.world.style.transition='transform '+(118/this.speed)+'ms ease-out';
    this.$('skip').hidden=false;
    this.pathLayer.replaceChildren();
    this.renderGround(options.state);
    const insets=this.hudInsets();
    const head=h<520?66:Math.min(118,Math.max(79,w*.085));
    const top=Math.max(head,Math.min(h*.24,insets.上));
    const bottom=Math.min(insets.下,h<520?54:87);
    // Frame the actual strike, including both ends of each route. Very wide
    // blasts may need a scale below the scenery cover scale on portrait screens.
    const frame=plan=>{
      const cells=[...plan.areas,...plan.tracks.flatMap(t=>t.path),...plan.marks.map(m=>m.pos)];
      for(const u of new Set([plan.source,...plan.strikes.flatMap(t=>[t.unit,t.actor]),...plan.buffs.map(m=>m.unit)]))
        if (u?.位置) cells.push(...this.perspective.occupiedCells(u));
      if(!cells.length)return;
      const pts=cells.flatMap(p=>this.perspective.cellCorners(p.列,p.行));
      const left=Math.min(...pts.map(p=>p.x))-26,right=Math.max(...pts.map(p=>p.x))+26;
      const high=Math.min(...cells.map(p=>this.perspective.groundPoint(p.列,p.行).y-this.perspective.figureHeight(p.行)-54));
      const low=Math.max(...pts.map(p=>p.y))+33;
      const wide=w>=780&&h>=490;
      const scale=Math.min(wide?Math.min((w-32)/1520,(h-100)/820):1.12,(w-24)/(right-left),Math.max(130,h-top-bottom-12)/(low-high));
      const camera={scale,x:w/2-(left+right)*scale/2,y:top+(h-top-bottom)/2-(high+low)*scale/2};
      if(wide){
        camera.x=w/2-1000*scale;
        camera.y=(h-50)/2-765*scale;
        if(camera.y+high*scale<top-12)camera.y=top-12-high*scale;
      }
      const centerAxis=(v,size,total)=>size<=total?clamp(v,size-total,0):v;
      // Preserve full bleed whenever it does not push a combatant outside the viewport.
      const x=centerAxis(camera.x,w,WORLD_SIZE.width*scale),y=centerAxis(camera.y,h,WORLD_SIZE.height*scale);
      if(x+left*scale>0&&x+right*scale<w)camera.x=x;
      if(y+high*scale>=top-12&&y+low*scale<=h-bottom+12)camera.y=y;
      this.camera=camera;
      this.applyCamera(w,h,true);
    };
    try {
      await this.stage.playSkill({...options,onPrepare:frame});
    } finally {
      this.$('skip').hidden=true;
      this.game.classList.remove('board-action');
      if(this.skipEffects||this.stage.reducedMotion)this.world.style.transition='';
      clearTimeout(this.cameraReturn);
      this.cameraReturn=setTimeout(()=>{this.world.style.transition=''},155);
      if(!this.destroyed){
        this.camera=oldCamera;
        this.applyCamera();
      }
    }
  }



  scheduleCameraApply(vw = null, vh = null) {
    this._camSize = vw && vh ? [vw, vh] : null;
    if (this._cameraRaf) return;
    this._cameraRaf = requestAnimationFrame(() => {
      this._cameraRaf = 0;
      const sz = this._camSize; this._camSize = null;
      this.applyCamera(sz?.[0], sz?.[1]);
    });
  }
  applyCamera(vw = null, vh = null, fitAction = false) {
    const w = vw || this.viewport.clientWidth, h = vh || this.viewport.clientHeight;
    const c = this.camera = (this.camera?.fitWhole || (fitAction && this.workbench)) ? this.camera : this.perspective.clampCamera(this.camera, w, h);
    this.world.style.transform = `translate3d(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px,0) scale(${c.scale})`;
    if (Math.abs(c.scale - this.nameplateScale) >= .03) {
      this.nameplateScale = c.scale;
      this.world.style.setProperty('--cam', c.scale.toFixed(3));
    }
  }
  hudInsets() {
    const g = this.game.getBoundingClientRect(), top = this.root.querySelector('.top')?.getBoundingClientRect();
    const bottom = this.root.querySelector('.bottom-hud')?.getBoundingClientRect();
    const dock = this.$('commands').getBoundingClientRect();
    return { 上: top ? Math.max(0, top.bottom - g.top) : 0, 下: Math.max(bottom ? g.bottom - bottom.top : 0, g.bottom - dock.top, 0) };
  }
  overviewCamera(position, camera) {
    if (this.workbench||this.testMode||!position) return camera;
    const w=this.viewport.clientWidth,h=this.viewport.clientHeight;
    if(!w||!h)return camera;
    const margin=this.hudInsets(),height=Math.max(160,h-Math.min(margin.上,120)-Math.min(margin.下,175));
    if(Math.abs(this.zoom-1)<.001){
      const top=Math.min(Math.max(85,margin.上),h*.22),bottom=Math.min(Math.max(90,margin.下),h*.27);
      const padding=w<600?12:28;
      const scale=Math.max(.08,Math.min((w-padding*2)/1520,(h-top-bottom)/810));
      return {fitWhole:true,scale,x:w/2-1000*scale,y:top+(h-top-bottom-730*scale)/2-400*scale};
    }
    const scale=Math.max(this.perspective.minCoverScale(w,h),Math.min(2.6,Math.min(w/1350,height/775)*this.zoom));
    const pt=this.perspective.groundPoint(position.列,position.行);
    // Keep the whole formation in view at normal zoom. On a narrow screen
    // follow the actor as soon as they approach the edge of the viewport.
    const x=clamp(1000,pt.x-w*.34/scale,pt.x+w*.34/scale);
    const y=clamp(728,pt.y-height*.39/scale,pt.y+Math.max(0,height*.39/scale-this.perspective.figureHeight(position.行)));
    return this.perspective.clampCamera({scale,x:w/2-x*scale,y:Math.min(margin.上,120)+height*.5-y*scale},w,h);
  }
  async focusAt(position, animate = true) {
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    const big = state.单位.find(u => u.体型 === 2 && living(u) &&
      Math.abs(u.位置.列 + .5 - position.列) < 1 && Math.abs(u.位置.行 + .5 - position.行) < 1);
    const zoomCamera = this.perspective.focusCamera(position, this.viewport.clientWidth, this.viewport.clientHeight,
      this.zoom, this.hudInsets(), big ? 2 : 1);
    Object.assign(zoomCamera,this.overviewCamera(position,zoomCamera));
    // Keep the training formation clear of the command dock at default zoom.
    // Manual zoom and ordinary encounters retain the standard camera.
    if(this.testMode&&this.zoom===.59&&this.perspective.groundPoint){
      const w=this.viewport.clientWidth,h=this.viewport.clientHeight
      const compact=h<530,portrait=w<710
      const scale=Math.max(this.perspective.minCoverScale(w,h),Math.min(zoomCamera.scale,(h-(compact?125:226))/610))
      const p=this.perspective.groundPoint(position.列,position.行)
      const center=portrait?clamp(805,p.x-w*.29/scale,p.x+w*.30/scale):clamp(1020,p.x-w*.32/scale,p.x+w*.29/scale)
      const top=compact?80:152
      const y=clamp(top-409*scale,top-35-p.y*scale,h-(portrait?260:compact?85:130)-p.y*scale)
      Object.assign(zoomCamera,this.perspective.clampCamera({scale,x:w*(portrait?.55:compact?.67:.5)-center*scale,y},w,h))
    }
    if (!animate || this.short) { this.camera = zoomCamera; this.applyCamera(); return; }
    if(zoomCamera.fitWhole){this.camera=zoomCamera;this.applyCamera();return;}
    const from = { ...this.camera }, token = this._cameraToken = (this._cameraToken || 0) + 1;
    const start = performance.now(), duration = 260;
    await new Promise(resolve => {
      const tick = now => {
        if (token !== this._cameraToken) return resolve();
        const t = clamp((now - start) / duration, 0, 1), e = 1 - Math.pow(1 - t, 3);
        this.camera = {
          x: from.x + (zoomCamera.x - from.x) * e,
          y: from.y + (zoomCamera.y - from.y) * e,
          scale: from.scale + (zoomCamera.scale - from.scale) * e
        };
        this.applyCamera();
        if (t < 1) requestAnimationFrame(tick); else resolve();
      };
      requestAnimationFrame(tick);
    });
  }
  async focusUnit(name, animate = true) {
    const rows=this.state().单位;
    const unit=rows.find(u=>u.出场称呼===name)||(!name&&rows[0]);
    if (!unit) return;
    this.focusName=unit.出场称呼;
    return this.focusAt(unitCenter(this.perspective, unit), animate);
  }
  frameAim(cells = []) {
    const actor = this.state().单位.find(u => u.出场称呼 === this.state().当前行动者);
    if (!actor) return;
    const occupied = this.perspective.occupiedCells(actor);
    const insets = this.hudInsets();
    const forecast = this.$('forecast').getBoundingClientRect();
    if (forecast.height) insets.下 = Math.max(insets.下, this.game.getBoundingClientRect().bottom - forecast.top);
    // On a short screen the full-board aiming range would place the first mark behind the party row.
    // Fit the authored marks in the area alongside the forecast. Panning and click targets are unchanged.
    const w=this.viewport.clientWidth,h=this.viewport.clientHeight
    if(!this.$('forecast').hidden&&this.$('forecast').classList.contains('rose-preview')&&(h<=520||w<=720)){
      const marks=(this.state().roseMarks||[]).filter(m=>m.ownerId===actor.出场称呼)
      const pts=marks.map(m=>this.perspective.groundPoint(m.col,m.row)).filter(Boolean)
      if(pts.length){
        const land=w>680&&w>h
        const left=land?78:35,top=land?92:Math.min(206,h*.28)
        const right=w-(land?forecast.width+24:38),bottom=land?h-42:Math.max(top+70,h-forecast.height-50)
        const a=pts.map(p=>p.x),b=pts.map(p=>p.y)
        const x1=Math.min(...a),x2=Math.max(...a),y1=Math.min(...b),y2=Math.max(...b)
        const scale=Math.max(this.perspective.minCoverScale(w,h),Math.min(land?.84:.91,(right-left)/(x2-x1+146),(bottom-top)/(y2-y1+121)))
        this.camera={x:(left+right-(x1+x2)*scale)/2,y:(top+bottom-(y1+y2)*scale)/2,scale}
        this.applyCamera()
        return
      }
    }


    this.camera = this.perspective.frameCamera([...occupied, ...cells], this.viewport.clientWidth, this.viewport.clientHeight, insets,
      this.perspective.focusCamera(unitCenter(this.perspective, actor), this.viewport.clientWidth, this.viewport.clientHeight, this.zoom, insets).scale);
    this.applyCamera();
  }
  reframe() {
    if (this.selectedCell && this.mode !== 'inspect') this.frameAim([...this.aimCells, ...this.impactCells]);
    else {
      const state=this.state();
      const actor=state.单位.find(u=>u.出场称呼===state.当前行动者);
      if(actor)void this.focusUnit(actor.出场称呼,false);
      else {
        this.camera=this.perspective.unitsCamera(state.单位,this.viewport.clientWidth,this.viewport.clientHeight,this.hudInsets());
        this.applyCamera();
      }
    }
  }
  setZoom(value) {
    this.zoom = clamp(Number(value) || 1, .5, this.workbench||this.testMode?1.5:2.4);
    void this.focusUnit(this.state().当前行动者, true);
  }

  selectMove() {
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (!actor || !living(actor) || actor.操控 !== '是' || state.结束) return;
    this.mode = 'move'; this.selectedSkill = null; this.selectedCell = null;
    this.moveCells = this.engine.可移动格(actor.出场称呼) || [];
    this.movePath = []; this.aimCells = []; this.impactCells = []; this.targetCells = []; this.preview = null;
    this.$('forecast').hidden = true; this.$('abilityMenu').hidden = true; this.$('unitMenu').hidden = true;
    this.render();
    this.frameAim(this.moveCells);
  }
  openAbilities(tab = '能力') {
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (!actor || actor.操控 !== '是' || state.结束) return;
    this.skillOptions={};this.forecastEvents=[];this.clickedCell=null
    this.auroraBoard=null;this.auroraOpts={};this.clearGhost()
    this.mode = 'skill'; this.abilityTab = tab; this.section=0; this.form=null;
    this.selectedSkill = null; this.selectedTacticalItemId = null; this.selectedTacticalTargetId = null;
    if (tab === '道具') this.selectedTacticalItemId = this.availableTacticalItems(actor)[0]?.id ?? null;
    this.selectedCell = null; this.preview = null;
    this.aimCells = []; this.impactCells = []; this.targetCells = [];
    this.$('abilityMenu').querySelector('.panel-title span').textContent = tab;
    this.$('abilityMenu').hidden = false; this.$('unitMenu').hidden = true; this.$('forecast').hidden = true;
    this.renderHud(state);
  }
  closeAbilityMenu() {
    this.$('abilityMenu').hidden = true;
    if (!this.selectedCell) this.mode = 'inspect';
    this.renderHud();
  }
  renderAbilities() {
    const actor = this.state().单位.find(u => u.出场称呼 === this.state().当前行动者);
    if (!actor) return;
    const list=this.$('abilityList'),info=this.$('abilityInfo')
    this.$('abilityMenu').classList?.toggle('reading',!!this.section&&this.abilityTab!=='道具')
    list.parentElement.querySelector('.glass-nav')?.remove()
    list.hidden=this.abilityTab!=='道具'&&!!this.section
    info.style?.setProperty('--unit',tone(actor))
    const titleBar=this.$('abilityMenu').querySelector?.('.panel-title span')
    if(titleBar)titleBar.textContent=unitName(actor)+(this.abilityTab==='道具'?'  ·  道具':'')
    info.scrollTop=0
    if(this.abilityTab!=='道具'){
      const nav=document.createElement('nav')
      nav.className='glass-nav'
      const tabs=['普通技能','特殊机制','固有被动']
      nav.innerHTML=tabs.map((t,i)=>`<button class="${i===this.section?'active':''}" data-tab="${i}">${t}</button>`).join('')
      nav.onclick=e=>{if(e.target.dataset.tab){this.section=+e.target.dataset.tab;this.auroraBoard=null;this.renderAbilities()}}
      list.before(nav)
      if(this.section){
        const passive=this.section===2
        list.innerHTML=''
        info.innerHTML=mechanicCards(actor,this.state(),passive,false,this.engine)
        return
      }
    }
    const tacticalItems = this.abilityTab === '道具' ? this.availableTacticalItems(actor) : [];
    if (this.abilityTab === '道具' && this.selectedTacticalItemId && tacticalItems.some(row => row.id === this.selectedTacticalItemId)) {
      this.renderTacticalItemPanel(actor, tacticalItems);
      return;
    }
    const skills = (actor.技能 || []).filter(skill => this.abilityTab === '道具'
      ? (skill.用途 === '道具' || skill.道具 === '是')
      : skill.用途!=='被动' && !(skill.用途 === '道具' || skill.道具 === '是'));
    const visible=groupedSkills(skills,actor)
    let skill=skills.find(s=>s.名称===this.selectedSkill)||visible.find(s=>s.用途!=='被动')
    const bundle=skill&&formBook.get(skill.id)
    const forms=bundle?bundle.forms.filter(f=>skills.some(s=>s.id===f[4])):skill?variants(skill,actor):[]
    const kana=skill?.id?.startsWith('kana-')&&forms.length
    const lockedMask=actor.exp31State?.mode==='mortis'?1:0
    const index=bundle?(this.form??(bundle.mask&&forms.length===2?lockedMask:Math.max(0,forms.findIndex(f=>f[4]===skill.id)))):(this.form??Number(!!kana&&!!actor.leading))
    const form=forms[index]?index:0,opt=forms[form]?.[3]||{}
    if(bundle)skill=skills.find(s=>s.id===forms[form]?.[4])||skill
    if(skill)this.selectedSkill=skill.名称
    this.auroraOpts=opt
    const skillRows=visible.map((base,i)=>{
      const group=formBook.get(base.id),active=!!(skill?.名称===base.名称||group&&group===bundle)
      let row=active?skill:base
      try{row=this.engine._扩展准备(actor,row,active?{...actor.位置,...opt}:actor.位置)}catch{}
      const meta=parseSkillMetadata(row,actor),ap=Number(row.行动消耗)||0,alt=group?.forms||variants(row,actor)
      const ult=ultimateSkill(row),cd=actor.冷却?.[row.名称]||0
      const label=group?.name||row.显示名称||row.名称
      const notes=alt.length>1?alt.length+' 种形态':row.标签?.includes('03专属技')?'专属技':shapeText(row)
      return `<button type="button" class="skill-row ${ult?'ultimate':''} ${cd?'cooling':''} ${active?'active':''}" title="${esc(label)}" aria-pressed="${active}" data-skill="${esc(row.名称)}" data-index="${i}">
        <span class="skill-mark el-${meta.element}">${skillIcon(row)}</span>
        <span class="skill-main"><span class="skill-name">${esc(label)}${row.演绎来源?' · 演绎':''}</span>
        <small>${ult?'必杀 · ':''}${esc(notes)}${cd?' · 冷却 '+cd:meta.segments>1?' · '+meta.segments+' 段':''}</small></span>
        <span class="skill-ap" aria-label="${ap} AP">${cd?'冷却 '+cd:'AP '+ap}</span></button>`
    })
    const oldScroll=[list.scrollTop,list.scrollLeft]
    list.innerHTML=skillRows.join('')||'<div class="empty-state">暂无可用技能</div>'
    list.scrollTop=oldScroll[0];list.scrollLeft=oldScroll[1]
    if(!skill){info.innerHTML='<div class="empty-state">选择技能查看释放条件</div>';return}
    const active=list.querySelector?.('.skill-row.active')
    if(active){
      const rowBox=active.getBoundingClientRect(),box=list.getBoundingClientRect()
      if(rowBox.top<box.top-1||rowBox.bottom>box.bottom+1||rowBox.left<box.left-1||rowBox.right>box.right+1)active.scrollIntoView({block:'nearest',inline:'nearest'})
    }
    list.style?.setProperty('--unit',tone(actor))
    const snap=this.engine.能力快照(actor.出场称呼,skill,opt,kana?!!form:undefined)
    const {ap,mp,focus}=snap
    const mode=forms[form]?.[0]
    skill=snap.skill
    const board=currentBoard(this.engine,this.state(),actor,skill,opt,snap)
    this.auroraBoard=board
    let reason=kana&&form!==Number(!!actor.leading)?'需先使用临场切换':snap.reason
    if(bundle?.mask&&Number(skill.id==='ult-mortis-crimson-finale')!==lockedMask)reason=lockedMask?'先回到若叶睦形态':'满 4 丝后先交换面具'
    if(reason&&/目标格没有合法单位|目标不在合法范围|当前阵营/.test(reason)&&!board.legal.length)reason='射程内暂无可选目标'
    const rows=readableSkill(skill,actor,mode),ult=ultimateSkill(skill)
    const detail=rows.map(x=>'<li>'+highlightText(x)+'</li>').join('')
    const name=bundle?.name||skill.显示名称||skill.名称
    const formTitle=bundle?forms[form]?.[0]:forms.length&&kana?forms[form]?.[1]||mode:''
    const switched=kana&&reason==='需先使用临场切换'?'kana-stage-switch':bundle?.mask&&Number(skill.id==='ult-mortis-crimson-finale')!==lockedMask?'char-mutsumi-mask-switch':null
    const sw=switched&&actor.技能.find(x=>x.id===switched)
    const quick=sw&&!this.engine.能力快照(actor.出场称呼,sw).reason
    const foot=reason||(!board.legal.length?'可在战场选格预览':'可选 '+board.legal.length+' 格 · 选好后确认释放')
    info.innerHTML=`<h3 class="a-title ${ult?'is-final':''}">${skillIcon(skill)}<span>${esc(name)}${formTitle?' · '+esc(formTitle):''}</span><small>${ult?'必杀':esc(skill.用途)}</small></h3>
      ${costBadges(actor,skill,{ap,mp,focus})}
      ${forms.length?`<div class="forms" role="group" aria-label="技能形态">${forms.map(([label,subtitle,k,o],i)=>`<button type="button" style="--gem:${formColor(o,i,tone(actor))}" data-form="${i}" aria-pressed="${i===form}" class="${i===form?'active':''}">${icon(k)}<span>${esc(trimEmoji(label))}<small>${esc(subtitle)}</small></span></button>`).join('')}</div>`:''}
      <div class="ability-read"><div class="a-scroll"><div class="scope-line">${esc(skill.目标)} <b>·</b> ${esc(shapeText(skill))} <b>·</b> ${skill.范围?.形状==='全体'?'全场':'射程 '+num(skill.射程)}</div>
      <ul class="spell-lines">${detail}</ul>${abilityTiming(actor,skill)}</div>${boardMarkup(board)}</div>
      <div class="cast-footer"><small class="${reason?'reason':''}">${esc(actor.冷却?.[skill.名称]?'冷却中 · 剩 '+num(actor.冷却[skill.名称])+' 回合':foot)}</small>
      ${quick?`<button id="quickKanaSwitch" class="secondary">${kana?'临场切换':'交换面具'}</button>`:''}
      <button id="chooseAbility" class="primary" data-order="${esc(opt.mode||'')}" data-variant="${esc(opt.variant||'')}" data-choose="${esc(skill.名称)}" ${reason?'disabled':''}>选择目标</button></div>`
    info.querySelectorAll('[data-form]').forEach(b=>b.onclick=()=>{this.form=+b.dataset.form;this.boardPoint=null;this.renderAbilities()})
    const qsw=info.querySelector?.('#quickKanaSwitch')
    if(qsw)qsw.onclick=()=>{
      this.skillOptions={}
      this.selectSkill(sw.名称)
    }
    this.bindMiniBoard(board,skill)
  }
  bindMiniBoard(board,skill){
    const wrap=this.$('abilityInfo').querySelector?.('.aurora-map')
    if(!wrap)return
    const paint=point=>{
      const tiles=this.engine.范围格(board.actor.出场称呼,skill.名称,{...point,...board.options})||[]
      const keys=new Set(tiles.map(cellKey))
      for(const node of wrap.querySelectorAll('[data-map-cell]')){
        node.classList.toggle('impact',keys.has(node.dataset.mapCell))
        node.classList.toggle('chosen',cellKey(point)===node.dataset.mapCell)
      }
      const el=wrap.querySelector('output')
      const n=board.occupants.get(cellKey(point))
      el.textContent=cellKey(point)+' · '+(n?unitName(n):keys.size+' 格')
    }
    for(const node of wrap.querySelectorAll('[data-legal="true"]')){
      const point=board.legal.find(p=>cellKey(p)===node.dataset.mapCell)
      if(!point)continue
      node.onpointerenter=()=>paint(point)
      node.onfocus=()=>paint(point)
      node.onclick=()=>{
        if(this.$('chooseAbility')?.disabled)return
        this.skillOptions={...board.options}
        this.selectSkill(skill.名称,point)
      }
    }
    wrap.onpointerleave=()=>{if(board.point)paint(board.point)}
  }
  availableTacticalItems(actor) {
    if (!actor || !this.engine?.获取战术库存) return [];
    const inventory = this.engine.获取战术库存();
    return Object.entries(this.itemDefinitions || {}).filter(([, item]) => item?.type === 'consumable' && item.combatUse === true)
      .map(([id, item]) => ({ id, item, quantity: inventoryQuantity(inventory, id) }))
      .filter(row => Number.isInteger(row.quantity) && row.quantity > 0);
  }
  tacticalItemTargets(item, actor) {
    if (!item || !actor) return [];
    if (item.targetType === 'environment') return [{出场称呼:'environment',显示名称:'当前战场环境',阵营:'环境',_environment:true}];
    const candidates = item.targetType === 'self' ? [actor] : this.state().单位;
    return candidates.filter(unit => {
      if (!living(unit)) return false;
      const legalSide = item.targetType === 'self' ? unit === actor :
        item.targetType === 'enemy_unit' ? unit.阵营 !== actor.阵营 :
        item.targetType === 'ally_unit' ? unit.阵营 === actor.阵营 && unit !== actor : false;
      if (!legalSide || (unit !== actor && Grid.unitDistance(actor, unit) > Number(item.range ?? 0))) return false;
      const statusId = item.appliesStatus;
      const immunities = [...(unit.statusImmunities ?? []), ...(unit.状态免疫 ?? [])].map(String);
      return !statusId || (!immunities.includes(String(statusId)) && !immunities.includes(String(TACTICAL_STATUS_LABELS[statusId] || '')));
    });
  }
  selectTacticalItem(id) {
    const actor = this.state().单位.find(u => u.出场称呼 === this.state().当前行动者);
    const row = this.availableTacticalItems(actor).find(entry => entry.id === id);
    if (!row) return;
    this.selectedTacticalItemId = id;
    this.selectedSkill = null;
    const targets = this.tacticalItemTargets(row.item, actor);
    this.selectedTacticalTargetId = targets[0]?.出场称呼 ?? null;
    this.renderAbilities();
  }
  renderTacticalItemPanel(actor, rows = this.availableTacticalItems(actor)) {
    const selected = rows.find(row => row.id === this.selectedTacticalItemId);
    if (!selected) { this.$('abilityInfo').innerHTML = '<div class="empty-state">该道具已用尽。</div>'; return; }
    const { id, item, quantity } = selected;
    const targets = this.tacticalItemTargets(item, actor);
    if (!targets.some(target => target.出场称呼 === this.selectedTacticalTargetId)) {
      this.selectedTacticalTargetId = targets[0]?.出场称呼 ?? null;
    }
    const target = targets.find(unit => unit.出场称呼 === this.selectedTacticalTargetId) ?? null;
    const enoughAp = Number(actor.当前行动点 ?? 0) >= Number(item.apCost ?? 0);
    const canUse = this._tacticalInventoryReady && enoughAp && !!target;
    const targetMarkup = item.targetType === 'self'
      ? `<p class="ab-meta">目标：${esc(unitName(actor))}（自身）</p>`
      : `<label class="ab-meta" for="tacticalTarget">使用目标</label><select id="tacticalTarget" class="tactical-target" ${targets.length ? '' : 'disabled'}>
          ${targets.map(unit => `<option value="${esc(unit.出场称呼)}" ${unit.出场称呼 === this.selectedTacticalTargetId ? 'selected' : ''}>${esc(unitName(unit))} · ${esc(unit.阵营)}</option>`).join('')}
        </select>`;
    this.$('abilityList').innerHTML = rows.map(row => `<button class="skill-row ${row.id === id ? 'active' : ''}" data-item="${esc(row.id)}">
      <span class="skill-mark el-neutral"><b>道</b></span><span class="skill-main"><span class="skill-name">${esc(row.item.name || row.id)}</span>
      <small>${esc(row.item.targetType)} · 射程 ${num(row.item.range)} · ${num(row.item.apCost)} AP · 库存 ${num(row.quantity)}</small></span>
      <span class="skill-ap">${num(row.quantity)}×</span></button>`).join('');
    this.$('abilityInfo').innerHTML = `<div class="ability-copy"><header class="ab-head"><span class="skill-mark el-neutral"><b>道</b></span>
      <div><h3>${esc(item.name || id)}</h3><div class="ab-meta">${esc(item.targetType)} · 射程 ${num(item.range)} · ${num(item.apCost)} AP · 库存 ${num(quantity)}</div></div></header>
      <p>${esc(item.description || '')}</p><p class="ab-meta">效果状态：${esc(item.appliesStatus || '无')} · 持续 ${num(item.durationRounds ?? 1)} 轮</p>
      ${targetMarkup}<p class="ab-meta">${enoughAp ? `当前 AP ${num(actor.当前行动点)} / 消耗 ${num(item.apCost)}` : `行动点不足：需要 ${num(item.apCost)} AP`}</p>
      ${targets.length ? '' : '<p class="ab-meta">当前没有符合阵营与射程条件的目标。</p>'}</div>
      <button class="primary" data-use-item="${esc(id)}" ${canUse ? '' : 'disabled'}>消耗 1 件并使用</button>`;
  }
  highlightSkill(name) { this.form=null;
    this.selectedTacticalItemId = null;
    this.selectedSkill = name;
    this.renderAbilities();
  }
  selectSkill(name,pointHint=null) {
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (!actor || actor.操控 !== '是' || state.结束) return;
    const skill = (actor.技能 || []).find(x => x.名称 === name);
    if (!skill) return;
    this.clickedCell=null;
    this.mode = 'skill'; this.selectedSkill = name; this.selectedTacticalItemId = null; this.selectedCell = null;
    this.moveCells = []; this.movePath = []; this.impactCells = []; this.targetCells = []; this.preview = null;
    // Close the ability panel before chooseCell() triggers a nested render.
    // This prevents the menu from flashing above the targeting forecast.
    this.$('abilityMenu').hidden = true;
    this.$('unitMenu').hidden = true;
    const initial = computeRangePreview(this.engine, actor.出场称呼, name, null, state,null,this.skillOptions);
    this.aimCells = initial.aimCells || [];
    const prepared=initial.skill||skill
    this.aimType=prepared.目标
    const friendlyTarget = /^(友方|己方)/.test(String(prepared.目标 || ''));
    const target = state.单位.find(u => onBoard(u) && (friendlyTarget ? u.阵营 === actor.阵营 : u.阵营 !== actor.阵营) &&
      (skill.作用自身 !== '否'||u.出场称呼!==actor.出场称呼) &&
      Grid.occupiedCells(u.位置, u.体型 || 1).some(p => this.aimCells.some(q => sameCell(p, q))));
    const suggested=pointHint||(this.auroraBoard?.skill?.名称===name?this.auroraBoard.legal?.[0]:null)
    if(suggested)this.chooseCell(suggested)
    else if(prepared.目标==='自己'&&prepared.范围?.形状!=='位移')this.chooseCell({...actor.位置})
    else if (target) this.chooseCell({ ...target.位置, selectedTarget:target.出场称呼 });
    else if (this.aimCells.length) this.chooseCell(this.aimCells[0]);
    else if (skill.目标 === '自己' || ['全体','自身','周围'].includes(skill.范围?.形状)) this.chooseCell({ ...actor.位置 });
    this.render();
    this.frameAim([...this.aimCells, ...this.impactCells]);
  }
  targetClick(point){
    if(!this.selectedSkill||this.resolving)return
    if(this.clickedCell && sameCell(this.clickedCell,point) && sameCell(this.selectedCell,point)
      && (!point.selectedTarget||point.selectedTarget===this.clickedCell.target) && this.preview?.合法){
      this.clickedCell=null
      void this.confirmSkill()
      return
    }
    this.chooseCell(point)
    this.clickedCell=this.preview?.合法?{...point,target:point.selectedTarget||this.preview.主目标}:null
  }
  chooseCell(point) {
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (!actor || !point) return;
    this.selectedCell = { ...(this.mode==='skill'?this.skillOptions:{}), 列: Number(point.列), 行: Number(point.行),...(point.instanceId?{instanceId:point.instanceId}:{}),...(point.receiverNames?{receiverNames:[...point.receiverNames]}:{}),...(point.windDestination?{windDestination:{...point.windDestination}}:{}) };
    this.$('forecast').hidden = false;
    if (this.mode === 'move') {
      // Do not let programmatic or stale foreground events select a cell that
      // the engine did not expose as reachable (including enemy-occupied cells).
      if (!this.moveCells.some(cell => sameCell(cell, this.selectedCell))) {
        this.selectedCell = null;
        this.movePath = [];
        this.$('forecast').hidden = true;
        this.render();
        return;
      }
      this.movePath = findMovePath(state, actor, this.selectedCell);
      this.render();
      return;
    }
    if (this.mode === 'skill' && this.selectedSkill) {
      const result = computeRangePreview(this.engine, actor.出场称呼, this.selectedSkill, this.selectedCell, state,point.selectedTarget);
      this.aimCells = result.aimCells || this.aimCells;
      this.impactCells = result.impactCells || [];
      this.targetCells = result.hitCells || [];
      this.forecastEvents=result.events||[]
      this.preview = result.preview?{...result.preview,目标:result.targets}:null;
      this.render();
      return;
    }
    this.render();
  }
  clearAim() {
    this.mode = 'inspect'; this.selectedSkill = null; this.selectedCell = null;
    this.skillOptions={};this.forecastEvents=[];this.clickedCell=null
    this.auroraBoard=null;this.auroraOpts={};this.aimType=null;this.clearGhost()
    this.moveCells = []; this.movePath = []; this.aimCells = []; this.impactCells = []; this.targetCells = []; this.preview = null;
    this.$('forecast').hidden = true; this.$('abilityMenu').hidden = true;
    this.render();
  }
  switchControlledAlly(name, resetBudget = false) {
    if (!this.workbench) return false;
    const state = this.state();
    const ally = state.单位.find(unit => unit.出场称呼 === name && unit.阵营 === '己方' && living(unit));
    if (!ally || state.结束) return false;
    if (this.autoBattle) this.setAutoBattle(false);
    const result = this.engine.切换验收行动者(ally.出场称呼, resetBudget);
    if (!result.成功) return false;
    this.$('unitMenu').hidden = true;
    this.selectedTacticalItemId = null;
    this.selectedTacticalTargetId = null;
    this.clearAim();
    void this.focusUnit(ally.出场称呼, false);
    return true;
  }
  renderForecast() {
    if (!this.selectedCell || this.mode === 'inspect') {
      this.$('forecast').hidden = true;
      return;
    }
    this.$('forecast').hidden = false;
    const actor = this.state().单位.find(u => u.出场称呼 === this.state().当前行动者);
    this.$('forecastName').textContent = this.mode === 'move' ? '移动预览' : this.selectedSkill || '技能预览';
    this.$('forecastMeta').textContent = this.mode === 'move'
      ? `路径 ${Math.max(0, this.movePath.length - 1)} 格 · 消耗移动额度 ${Math.max(0, this.movePath.length - 1)}`
      : `落点 ${this.selectedCell.列},${this.selectedCell.行} · 命中 ${this.preview?.目标?.length || 0} 个单位`;
    const flowers=this.mode==='skill'&&/合书收束|伏笔引爆/.test(this.selectedSkill||'')?roseForecast(this,this.state()):null;
    this.$('forecast').classList.toggle('rose-preview',!!flowers);
    if(flowers)this.$('forecastMeta').textContent=flowers.meta;
    const recipients=flowers?.targets||this.preview?.目标||[]
    this.$('affected').innerHTML=affectedPanel(this,recipients,actor,!flowers&&this.mode==='skill'&&this.preview?.合法)
    const casting=this.mode==='skill'&&actor?.技能.find(s=>s.名称===this.selectedSkill)
    if(casting?.id==='char-eriri-summon-spirit'){
      const pick={red:'绯红画狼',blue:'苍晶盾偶',yellow:'流金星翼'}[this.selectedCell.variant||'red']
      const refined=actor.saekanoMeter>=4
      this.$('forecastName').textContent='召唤 · '+pick
      this.$('forecastMeta').textContent='落点 '+cellKey(this.selectedCell)+' · '+(refined?'精修稿 · 4 回合':'3 回合')+' · 回合末自动行动'
      this.$('affected').textContent=''
    }
    if(this.mode==='skill'&&this.preview?.主目标){
      const choices=actor ? this.engine.运营候选(actor.出场称呼,this.selectedSkill,this.preview.主目标) : []
      if(choices.length){
        const select=document.createElement('select')
        select.setAttribute('aria-label',this.selectedSkill==='双重角色'?'选择借用技能':this.selectedSkill==='对症处理'?'选择净化状态':'选择运营状态')
        for(const c of choices)select.add(new Option(c.name,c.id,false,c.id===this.selectedCell.instanceId))
        select.onchange=()=>this.chooseCell({...this.selectedCell,instanceId:select.value,selectedTarget:this.preview.主目标,receiverNames:[]})
        this.$('affected').prepend(select)
        if(this.selectedSkill==='病毒式传播'&&this.selectedCell.instanceId){
          const receivers=this.engine.运营接收候选(actor.出场称呼,this.selectedSkill,this.preview.主目标,this.selectedCell.instanceId)
          const wrap=document.createElement('div');wrap.className='viral-receiver-picker';wrap.innerHTML='<b>选择接收目标（最多 2 名）</b>'
          for(const r of receivers){const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=(this.selectedCell.receiverNames||[]).includes(r.name);box.onchange=()=>{let names=[...(this.selectedCell.receiverNames||[])];if(box.checked){if(names.length>=2){box.checked=false;return}names.push(r.name)}else names=names.filter(n=>n!==r.name);this.selectedCell={...this.selectedCell,receiverNames:names};this.chooseCell({...this.selectedCell,selectedTarget:this.preview.主目标})};label.append(box,document.createTextNode(r.name));wrap.append(label)}
          this.$('affected').append(wrap)
        }
      }
    }
    this.$('warning').textContent = this.preview?.合法 === false ? this.preview.原因 || '此处无法发动' : '';
    this.$('confirm').textContent = this.mode === 'move' ? '确认移动' : '发动';
    this.$('confirm').disabled = this.mode === 'move' ? this.movePath.length < 2 : (!this.preview || this.preview.合法 === false);
  }
  async confirmAction() {
    if (this.mode === 'move') return this.moveToSelected();
    if (this.mode === 'skill') return this.confirmSkill();
  }
  async confirmTacticalItem() {
    if (!this._tacticalInventoryReady || !this.selectedTacticalItemId) return;
    const state = this.state();
    const actor = state.单位.find(unit => unit.出场称呼 === state.当前行动者);
    const row = this.availableTacticalItems(actor).find(entry => entry.id === this.selectedTacticalItemId);
    if (!actor || !row) return;
    const targets = this.tacticalItemTargets(row.item, actor);
    const target = row.item.targetType === 'self' ? actor :
      targets.find(unit => unit.出场称呼 === this.selectedTacticalTargetId);
    if (!target) { this.logs.push('没有符合条件的道具目标。'); this.render(); return; }
    const snapshot = this.engine.导出接续();
    const inventoryBefore = this.engine.获取战术库存();
    const actionId = `${state.combatId || this.battleId || state.战斗名称}:item:${state.轮次}:${++this._tacticalActionSeq}:${actor.出场称呼}:${row.id}`;
    const result = this.engine.useItem({
      actionId, combatId: state.combatId || this.battleId || state.战斗名称,
      actorId: actor.出场称呼, itemId: row.id, targetId: target._environment ? 'environment' : target.出场称呼
    });
    if (!result?.成功) { this.logs.push(result?.错误 || '道具使用失败'); this.render(); return; }
    try {
      await this.persistTacticalInventory();
    } catch (error) {
      this.engine.接续(snapshot);
      this.engine.设置战术库存(inventoryBefore);
      this.logs.push(`道具库存未能持久化，已回滚本次使用：${error?.message || error}`);
      this.render();
      return;
    }
    const remaining = this.availableTacticalItems(actor);
    this.selectedTacticalItemId = remaining.some(entry => entry.id === row.id) ? row.id : (remaining[0]?.id ?? null);
    this.selectedTacticalTargetId = null;
    this.selectedSkill = null;
    await this.consumeResult(result, { actingName: actor.出场称呼 });
  }
  showFollowHint(){
    const hint=this.$('guide')
    hint.textContent=(this.followSkill||'后续位移')+' · 点击发光格滑步，最多 2 格　'
    const stay=document.createElement('button')
    stay.textContent='留在原地';stay.id='stayHere'
    stay.onclick=()=>this.followChoice?.(null)
    hint.append(stay)
  }
  async chooseBoardCell(cells,hint='请选择落点') {
    const unique=[];for(const p of cells||[])if(!unique.some(q=>sameCell(q,p)))unique.push({...p});
    if(!unique.length)return null;
    return await new Promise(resolve=>{
      let done=false;let finish=value=>{if(done)return;done=true;this.followChoice=null;this.followCells=null;this.game.classList.remove('choosing-step','aim-floor');this.$('guide').textContent=this.normalGuide||'';this.renderGround(this.state());resolve(value)};
      this.followCells=unique;this.followChoice=point=>{const found=unique.find(q=>sameCell(q,point));if(found)finish(found)};
      const key=e=>{if(e.key==='Escape'){e.preventDefault();document.removeEventListener('keydown',key);finish(null)}};
      document.addEventListener('keydown',key);const originalFinish=finish;
      finish=value=>{document.removeEventListener('keydown',key);originalFinish(value)};
      this.game.classList.add('choosing-step','aim-floor');this.renderScene(this.state());this.frameAim(unique);this.$('guide').textContent=hint+' · 点击棋盘高亮空格；点击原地则不位移，Esc 取消';
    });
  }
  async askProtection(actor, skill, preview) {
    this._protectionApproval = null;
    if (!actor || !hasDamageEffect(skill?.效果) || !preview?.目标?.length) return false;
    const state=this.state(), targets=preview.目标.map(n=>state.单位.find(u=>u.出场称呼===n)).filter(Boolean);
    let pair=null;
    for(const target of targets){
      if(target.阵营===actor.阵营)continue;
      const guard=state.单位.find(g=>g!==target&&g.阵营===target.阵营&&living(g)&&g.召唤兽!=='是'&&(g.档案ID==='char-oshi-aqua'||g.akaneAnalysis?.active&&g.akaneAnalysis.role==='char-oshi-aqua')&&(g.plans||0)>=1);
      if(guard){pair={target,guard};break;}
    }
    if(!pair)return false;
    return await new Promise(resolve=>{
      const {target,guard}=pair,overlay=document.createElement('div');
      overlay.className='protection-modal-backdrop';overlay.setAttribute('role','presentation');
      overlay.innerHTML=`<section class="protection-modal" role="dialog" aria-modal="true" aria-label="危机预案援护确认"><button class="protection-close" aria-label="关闭">×</button><div class="protection-kicker">CRISIS INTERVENTION</div><h2>危机预案 · 代为承伤</h2><p class="protection-skill">敌方技能：${esc(skill.名称)}</p><div class="protection-pair"><div>${avatar(crest(target),target)}<b>${esc(target.出场称呼)}</b><small>受击队友</small></div><span class="protection-arrow">←</span><div>${avatar(crest(guard),guard)}<b>${esc(guard.出场称呼)}</b><small>援护者</small></div></div><div class="protection-cost">消耗：危机预案 ${guard.plans} 层（本次全部）<br>当前 ${guard.plans}/4 层 · 每层减伤 25%，结算后清空预案。</div><div class="protection-actions"><button class="protection-accept">代为承受</button><button class="protection-decline">放弃援护</button></div></section>`;
      this._cancelProtection=()=>finish(false)
      const finish=value=>{this._cancelProtection=null;if(!overlay.isConnected)return;overlay.remove();document.removeEventListener('keydown',key);if(value)this._protectionApproval={guard:guard.出场称呼,ally:target.出场称呼,skill:skill.名称};resolve(value)};
      const key=e=>{if(e.key==='Escape'){e.preventDefault();finish(false)}};
      overlay.addEventListener('click',e=>{if(e.target===overlay)finish(false)});
      overlay.querySelector('.protection-close').onclick=()=>finish(false);
      overlay.querySelector('.protection-decline').onclick=()=>finish(false);
      overlay.querySelector('.protection-accept').onclick=()=>finish(true);
      document.addEventListener('keydown',key);this.game.append(overlay);overlay.querySelector('.protection-accept').focus();
    });
  }
  async confirmSkill() {
    if(this.resolving)return
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (!actor || !this.selectedSkill || !this.selectedCell || !this.preview?.合法) return;
    const first=this.preview.主目标??this.preview.目标?.[0];
    const selectedSkill=actor.技能.find(s=>s.名称===this.selectedSkill);
    const target = selectedSkill?.目标==='指定位置'?null:typeof first==='string'?first:first?.出场称呼 || null;
    if(selectedSkill?.id==='char-nijika-drum-barricade'){
      const cells=this.engine.可选落点(actor.出场称呼,selectedSkill.名称)
      const second=await this.chooseBoardCell(cells,'选择第二根音柱，重选首格只立一根')
      if(!second)return
      if(!sameCell(second,this.selectedCell))this.selectedCell={...this.selectedCell,second}
    }
    if(selectedSkill?.id==='char-oshi-miyako-tailwind-shift'){
      const cells=this.engine.顺风落点(actor.出场称呼,target);
      const destination=await this.chooseBoardCell(cells,'顺风调度 · 选择目标 2 格内或风障领域内的空位');
      if(!destination)return;
      this.selectedCell={...this.selectedCell,windDestination:destination};
    }
    if(selectedSkill?.id==='char-oshi-mem-viral-spread'&&!(this.selectedCell.receiverNames||[]).length){this.logs.push('病毒式传播：请先选择至少 1 名接收目标（最多 2 名）。');this.render();return;}
    await this.askProtection(actor,selectedSkill,this.preview);
    const roseVariant=this.selectedCell?.variant;
    const result = this.engine.行动(actor.出场称呼, this.selectedSkill, this.selectedCell, target);this._protectionApproval=null;
    if (!result?.成功) { this.logs.push(result?.错误 || '能力发动失败'); this.render(); return; }
    this.resolving=true
    this.followSkill=this.selectedSkill
    this.mode='settling';this.selectedCell=null;this.preview=null;this.clickedCell=null
    this.hoverAi=null;this.hoverKey=''
    this.$('forecast').hidden=true
    this.$('abilityMenu').hidden=true
    this.game.classList.remove('aiming')
    this.game.classList.add('settling')
    try{
    let cells=this.engine.后续落点(actor.出场称呼)
    while(cells.length){
      const answer=await new Promise(resolve=>{
        this.followCells=cells
        this.followChoice=point=>{
          const valid=point&&cells.find(q=>sameCell(q,point))
          if(point&&!valid)return
          this.followChoice=null;this.followCells=null
          resolve(valid||null)
        }
        this.game.classList.add('choosing-step','aim-floor')
        this.renderScene(this.state())
        this.frameAim(cells)
        this.showFollowHint()
      })
      if(this.destroyed)return
      this.game.classList.remove('choosing-step','aim-floor')
      this.$('guide').textContent='行动结算中'
      this.renderGround(this.state())
      const move=this.engine.后续移动(actor.出场称呼,answer)
      if(!move.成功)break
      result.事件.push(...move.事件);result.状态=move.状态
      cells=this.engine.后续落点(actor.出场称呼)
    }
    await this.consumeResult(result, { actingName: actor.出场称呼,roseVariant });
    } finally {
      this.resolving=false;this.followChoice=null;this.followCells=null
      this.game.classList.remove('settling','choosing-step','aim-floor')
      if(!this.destroyed)this.clearAim()
    }
  }
  async moveToSelected() {
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (!actor || !this.selectedCell || this.movePath.length < 2) return;
    const result = this.engine.移动(actor.出场称呼, this.selectedCell);
    if (!result?.成功) { this.logs.push(result?.错误 || '移动失败'); this.render(); return; }
    await this.consumeResult(result, { actingName: actor.出场称呼 });
    this.clearAim(); this.render();
  }
  async endTurn() {
    const state = this.state();
    if (this.bridge.readonly?.() || !state.当前行动者 || state.单位.find(u => u.出场称呼 === state.当前行动者)?.操控 !== '是') return;
    const result = this.engine.结束行动(state.当前行动者);
    if (!result?.成功) { this.logs.push(result?.错误 || '结束行动失败'); this.render(); return; }
    await this.consumeResult(result, { actingName: state.当前行动者 });
    this.render();
  }
  async consumeResult(result, { actingName = null,roseVariant } = {}) {
    if (this.destroyed) return;
    const driveToken=this.autoLoopToken
    const events = result?.事件 || [];
    for (const event of events) {
      const who = event.目标 || event.行动者 || '';
      this.logs.push(event.类型 === '精神判定'
        ? `精神判定：${who}进入${event.结果类别}「${event.状态名称}」——${event.效果}`
        : `${event.类型}：${event.技能名称 || event.状态名称 || ''} ${Array.isArray(who) ? who.join('、') : who}`.trim());
    }
    const state = result.状态?this.visualState(result.状态):this.state();
    // Persist a committed round before the first animation can yield to a page refresh.
    if (!this.workbench || state.怪物盛宴配置) this.saveCheckpoint();
    const before=this.presentedField||{};
    const skillEvent=events.find(e=>e.类型==='技能');
    const moveEvent=events.find(e=>e.类型==='移动');
    const feedback=damageEventsOf(events);
    const firstHit=events.find(e=>e.类型==='伤害');
    const actorName=skillEvent?.行动者 || moveEvent?.行动者 || firstHit?.行动者;
    const source=state.单位.find(u=>u.出场称呼===actorName);
    const role=source?.档案ID;
    const usePath=moveEvent&&(['char-michiru','char-megumi'].includes(role)||firstHit);
    if(moveEvent&&!skillEvent&&!usePath&&source&&!this.animationDisabled){
      await this.stage.playMove({event:moveEvent,unit:source,board:this.ground,zoom:this.camera.scale,
        onMoveFrame:p=>{
          const offset=source.体型===2?.5:0;
          this.camera=this.perspective.focusCamera({列:p.列+offset,行:p.行+offset},
            this.viewport.clientWidth,this.viewport.clientHeight,this.zoom,this.hudInsets(),source.体型===2?2:1);
          this.applyCamera();
        }});
    }
    const fieldChanged=events.some(e=>['召唤','埋设伏笔','主鼓浪','邻柱回响','风障领域','节拍音柱'].includes(e.类型))||
      (before.roseMarks?.length||0)!==(state.roseMarks?.length||0)||
      state.roseMarks?.some(m=>m.mature&&before.roseMarks?.some(a=>m.id===a.id&&!a.mature));
    if(!this.animationDisabled&&(skillEvent||usePath||firstHit||fieldChanged||feedback.some(e=>['治疗','恢复','获得护盾','护盾'].includes(e.类型)))){
      const equipped=skillEvent&&source?.技能?.find(s=>s.id&&s.id===skillEvent.技能ID||s.名称===skillEvent.技能名称);
      const catalog=this.dictionaries?.skills?.skills||this.dictionaries?.skills
      const definition=catalog?.[skillEvent?.技能ID]
      const skill={...definition,...equipped,...(skillEvent?.技能ID==='skill-utaha-detonate-close'&&roseVariant?{variant:roseVariant}:{}),用途:definition?.用途??equipped?.用途,slotCost:definition?.slotCost??equipped?.slotCost,
        名称:skillEvent?.技能名称 || firstHit?.技能名称 || (usePath?'穿行':'持续效果'),
        id:skillEvent?.技能ID??equipped?.id,
        演绎来源:skillEvent?.演绎来源??equipped?.演绎来源,
        范围:skillEvent?.演出范围??equipped?.范围,
        orderMode:skillEvent?.技能ID==='oshi-aqua-tactical-order'?state.单位.find(t=>t.出场称呼===skillEvent.目标?.[0])?.order?.mode:null,
        效果:skillEvent?.伤害类型?[{类型:'造成伤害',元素:skillEvent.元素,伤害类型:skillEvent.伤害类型,段数:skillEvent.演出段数},
          ...(equipped?.效果||[]).filter(e=>e.类型!=='造成伤害')]:equipped?.效果||[],
        暴击:feedback.some(e=>e.类型==='伤害'&&(e.暴击==='是'||e.暴击===true))?'是':'否',
        暴击率:(firstHit?.暴击率||0)/100
      };
      const names=new Set([skillEvent?.目标,...feedback.filter(e=>e.类型!=='资源支付').map(e=>e.目标)].flat());
      const targets=state.单位.filter(u=>names.has(u.出场称呼));
      const cells=skillEvent?.格子 || (skillEvent&&source&&equipped?this.engine.范围格(source.出场称呼,equipped.名称,skillEvent.落点||source.位置):[]);
      if((role==='char-kikuri'||role==='char-mutsumi')&&!this.skipEffects&&!this.stage.reducedMotion)await this.ensurePortrait(source);
      await this.playOnBoard({skill,source,targets,events,cells,state,before,damageEvents:feedback,
        movement:!!usePath&&!skillEvent,sourcePortrait:this.getPortraitRecord(source),
        targetPortraits:targets.map(u=>this.getPortraitRecord(u)),board:this.ground,
        tier:attackTier(feedback,targets),seed:(state.轮次||1)*7919+events.length});
      for(const event of events.filter(e=>e.类型==='状态施加')){
        const unit=state.单位.find(u=>u.出场称呼===event.目标);
        const status=unit?.状态?.find(s=>s.名称===event.状态名称);
        const form=status?.效果?.find(effect=>effect.类型==='切换形态');
        if(form)await this.stage.playTransformation({unit,element:form.元素||'light',kind:form.形态名称||'形态变化'});
      }
    }else if(feedback.length){
      this.stage._floatLabels({damageEvents:feedback,state,instant:this.animationDisabled||this.skipEffects||this.stage.reducedMotion});
    }
    if(this.destroyed)return;
    const arrivals = events.filter(e => e.类型 === '增援闯入');
    if (arrivals.length) {
      this.renderScene(state);
      this.renderHud();
      if (!this.animationDisabled) this.stage.playReinforcements(arrivals, state);
    }
    if(driveToken!==this.autoLoopToken){this.render();return}
    const after = this.state();
    const actionName = actingName || events.find(event => ['技能','移动','行动结束','撤离'].includes(event.类型) && event.行动者)?.行动者 || events.find(event => event.行动者)?.行动者;
    const acting = after.单位.find(unit => unit.出场称呼 === actionName);
    const spent = acting?.操控 === '是' &&
      acting.出场称呼 === after.当前行动者 && (AP_COUNT(acting) <= 0 || !living(acting));
    if (this.workbench && !this.autoBattle && !after.结束 && (after.等待正文 || spent)) {
      const ally = [acting, ...after.单位].find(unit => unit?.阵营 === '己方' && living(unit));
      if (ally && this.switchControlledAlly(ally.出场称呼, after.等待正文)) return;
    }
    if (!after.结束 && !after.等待正文 && spent && !this.hasUsableZeroApSkill(acting)) {
      const end = this.engine.结束行动(acting.出场称呼);
      if (end?.成功) {
        await this.consumeResult(end, { actingName: acting.出场称呼 });
        return;
      }
    }
    this.render();
    const committed = after;
    if (actionName && committed.当前行动者 !== actionName) this.showTurnBroadcast(committed);
    if (committed.等待正文 || committed.结束) this.updateReportState();
  }

  hasUsableZeroApSkill(unit) {
    return (unit?.技能 || []).some(skill => {
      if (skill.用途 === '被动' || Number(skill.行动消耗) !== 0) return false;
      if (unit?.冷却?.[skill.名称]) return false;
      const resources = skill.资源消耗 || {};
      if(Object.entries(resources).some(([key,value])=>Number(value||0)>Number(unit.当前资源?.[key]||0)))return false;
      return true;
    });
  }
  updateReportState() {
    const state = this.state();
    this.report=this.formatHandoffReport();
    if (this.workbench && !state.结束) return;
    this.$('handoff').hidden = false;
    this.$('handoffText').textContent = state.结束 ? `战斗结束 · ${state.结果 || ''}` : '行动已交给正文';
  }
  // Normal encounters share the bounded AP planner with scripted waves.
  // Spectators may inspect a checkpoint but must never advance it.
  scheduleFeastTurns(state = null) {
    if (this.destroyed || this._hiddenBattle || this._driver || this.ai.running || this._resumePending ||
        this.bridge?.readonly?.() || !this.feastReady || this._entranceRunning || !this.$('encounter')?.hidden) return;
    const f=state||this.engine._场;
    if (f.结束 || f.等待正文 || this.engine._叙事?.() || (this._pausedTurn!=null&&this._pausedTurn===this.engine._场.回合序号)) return;
    if (this.autoBattle) return this.runAutoLoop(this.autoLoopToken);
    if ((!this.workbench || f.怪物盛宴配置 || this.testMode) && this.ai.activeUnit()?.操控==='否')
      return this._drive('feast');
  }
  async runStep(){await this.ready;return this._drive('step')}
  async runRound(){await this.ready;return this._drive('round')}
  runAutoLoop(token){
    if(token===this.autoLoopToken&&this.autoBattle)return this._drive('auto')
  }
  _cancelDrive(){
    this.autoLoopToken++
    this._wakeDrive?.()
    this._cancelProtection?.()
    this.stage?.finishAction?.()
    this._protectionApproval=null
  }
  setAutoBattle(enabled){
    if(!!enabled===this.autoBattle)return
    this._cancelDrive()
    this.autoBattle=!!enabled
    const f=this.engine._场
    if(enabled){
      this.autoManualNames=new Set(f.单位.filter(u=>u.阵营==='己方'&&u.操控==='是').map(u=>u.出场称呼))
    }else if(!this.autoManualNames?.size){
      const first=f.单位.find(u=>u.阵营==='己方'&&living(u))
      this.autoManualNames=new Set(first?[first.出场称呼]:[])
    }
    this.engine.批量操控(this.autoManualNames||new Set(),enabled?'否':'是')
    if(!enabled)this.autoManualNames=null
    this._pausedTurn=!enabled&&!f.结束&&!f.等待正文&&this.ai.activeUnit()?.操控==='否'?f.回合序号:null
    this.game.classList.toggle('paused-turn',this._pausedTurn!=null)
    this.game.classList.toggle('auto-interrupted',!enabled&&!!this._driver)
    const button=this.$('autoBattle')
    button.textContent=enabled?'自动·开':'自动'
    button.setAttribute('aria-pressed',String(!!enabled))
    button.classList.toggle('on',!!enabled)
    this.game.classList.toggle('auto-running',!!enabled)
    const token=this.autoLoopToken
    clearTimeout(this._autoPaint)
    this._autoPaint=setTimeout(()=>{
      if(!this.destroyed&&!this._hiddenBattle&&token===this.autoLoopToken)this.render()
    },16)
    if(enabled)this.runAutoLoop(token)
  }
  async _drive(mode){
    if(this._driver||this.ai.running||this.destroyed||this._hiddenBattle)return
    this._driver=mode
    this.ai.running=true
    const token=this.autoLoopToken,start=this.engine._场.轮次
    let steps=0, attempted=null, failedName=null, exhausted=false;
    const live=()=>!this.destroyed&&!this._hiddenBattle&&!this.bridge?.readonly?.()&&token===this.autoLoopToken
    const wait=ms=>new Promise(resolve=>{
      const done=()=>{clearTimeout(timer);this._wakeDrive=null;resolve()}
      const timer=setTimeout(done,Math.max(16,ms))
      this._wakeDrive=done
    })
    try{
      await wait(16)
      while(live()){
        const f=this.engine._场,actor=this.ai.activeUnit()
        if(f.结束||f.等待正文||actor?.操控==='是'||(mode==='round'&&f.轮次!==start))break
        if(f.轮次-start>=30 || ++steps>Math.max(256,f.单位.length*13*30)) {
          exhausted=true;
          throw Error('已达连续自动行动上限，请核对战况。');
        }
        attempted=f.回合序号; failedName=actor?.出场称呼;
        const name=actor?.出场称呼,ticket=this.ai.prepareStep(),plan=ticket.plan
        const turn=f.回合序号
        await wait(16)
        if(!live())break
          if(plan?.类型==='技能'&&hasDamageEffect(plan.s?.效果)){const aim=plan.pt?.p||plan.cell;const snap=aim?this.engine.预览范围?.(actor.出场称呼,plan.s.名称,aim):null;const hits=snap?.目标?.length?snap.目标:(plan.pt?.name?[plan.pt.name]:[]);if(hits.length)await this.askProtection(actor,plan.s,{目标:hits});}
        if(!live())break
        const result=this.ai.step(ticket)
        this._protectionApproval=null
        if(!result.成功)throw Error(result.错误)
        if(result.警告)this.logs.push(result.警告)
        await this.consumeResult(result,{actingName:name})
        if(!live())break
        const ms=plan?.类型==='移动'?260:plan?.类型==='技能'?600:turn!==this.engine._场.回合序号?450:480
        await wait(this.skipEffects?16:ms/this.speed)
        if(mode==='step')break
      }
      if(live()&&this.autoBattle&&this.engine._场.结束)this.setAutoBattle(false)
    }catch(error){
      if(live()){
        const message=String(error?.message||error);
        this.logs.push('自动行动异常：'+message);
        this.stage?.finishAction?.();
        this.stage?.hideDuel?.();
        this._protectionApproval=null;
        const f=this.engine._场, actor=this.ai.activeUnit();
        if (this.autoBattle)this.setAutoBattle(false);
        // Skip only the failed ticket. A stale animation must never end the next actor's turn.
        if (mode==='feast' && actor?.操控==='否' && !f.结束 && !f.等待正文 && !exhausted &&
            attempted===f.回合序号 && actor.出场称呼===failedName) {
          try {
            const end=this.engine.结束行动(failedName);
            if (end.成功) {
              this.logs.push('已安全结束 '+failedName+' 的行动。');
              this.render();
              if (this.ai.activeUnit()?.操控==='否' && !this.state().结束) this._resumePending=true;
              return;
            }
          } catch (e) { this.logs.push(e.message); }
        }
        const next=this.engine._场;
        if (!next.结束 && !next.等待正文 && this.ai.activeUnit()?.操控==='否') {
          this._pausedTurn=next.回合序号;
          this.game.classList.add('paused-turn');
          this.$('guide').textContent='自动行动暂停，可继续至手动回合。'+message;
        } else this.render();
      }
    }finally{
      this._driver=null
      this.ai.running=false
      this.game.classList.toggle('auto-interrupted',false)
      if(this._resumePending){this._resumePending=false;this.scheduleFeastTurns()}
      else if(!live()||mode==='step'||mode==='round')this.scheduleFeastTurns()
    }
  }
  setSpeed(value) {
    this.speed = Number(value) >= 2 ? 2 : 1;
    this.stage?.setSpeed(this.speed);
    try { this.bridge.storage.set('battle.speed', this.speed); } catch {}
    for (const animation of this.root.getAnimations?.({ subtree: true }) || []) {
      if (!animation.effect?.target?.classList?.contains("float-num") && animation.playbackRate !== this.speed) animation.playbackRate = this.speed;
    }
    const button = this.$('speed');
    if (button) {
      button.textContent = `${this.speed}×`;
      button.setAttribute('aria-label', `演出倍速 ${this.speed} 倍，点击切换`);
      button.classList.toggle('fast', this.speed > 1);
    }
  }
  setSkipEffects(value) {
    this.skipEffects = !!value;
    this.stage?.setSkip(this.skipEffects);
    if(this.skipEffects&&this.world)this.world.style.transition='';
    if (this.skipEffects && this._entranceRunning) this.skipEntrance = true;
    if (this.skipEffects && this.$('turnBanner')) this.$('turnBanner').hidden = true;
    this.short = this.skipEffects;
    this.$('short').checked = this.skipEffects;
  }
  toggleEnemyDrawer() {
    this.$('enemyDrawer').hidden = !this.$('enemyDrawer').hidden;
    this.renderEnemyDrawer();
  }
  renderEnemyDrawer() {
    const units = this.state().单位.filter(u => u.阵营 !== '己方');
    this.$('enemyList').innerHTML = units.map(unit => `<button class="enemy-row ${downed(unit) ? 'downed' : living(unit) ? '' : 'dead'}" data-enemy="${esc(unit.出场称呼)}">
      <span class="enemy-face">${svgFace(this.getPortraitRecord(unit), unit)}</span><span><strong>${esc(unitName(unit))}</strong>
      <small>生命 ${num(unit.当前资源.生命)} / ${num(unit.当前数值?.最大生命 || unit.常态数值?.最大生命)} · 护盾 ${num(unit.护盾 || 0)}</small>
      <small>${downed(unit) ? '濒死' : living(unit) ? `速度 ${num(unit.当前数值?.速度 || unit.常态数值?.速度)}` : unit.永久死亡 ? '永久死亡' : '失去战斗能力'} · 查看资料</small></span></button>`).join('');
  }
  openUnitMenu(name) {
    const unit = this.state().单位.find(u => u.出场称呼 === name);
    if (!unit) return;
    this.menuName = name;
    this.$('menuName').textContent = `${unitName(unit)} · ${unit.阵营}`;
    this.$('menuResource').textContent = `生命 ${num(unit.当前资源.生命)} · AP ${AP_COUNT(unit)}/${num(unit.行动点上限 ?? 2)} · ${unit.体型 === 2 ? '2×2 大体型' : '标准体型'}`;
    this.$('unitMenu').hidden = false;
    this.$('abilityMenu').hidden = true;
    this.game.classList.remove('commands-ready');
    this.renderUnitMenu();
  }
  renderUnitMenu() {
    const unit = this.state().单位.find(u => u.出场称呼 === this.menuName);
    if (!unit) return;
    for (const button of this.$('controlRow').querySelectorAll('[data-control]')) {
      button.classList.toggle('selected', button.dataset.control === (unit.操控 || '否'));
    }
    for (const button of this.$('strategyRow').querySelectorAll('[data-strategy]')) {
      button.classList.toggle('selected', button.dataset.strategy === (unit.指令 || '均衡'));
    }
  }
  setControl(name, value) {
    const result = this.engine.设置操控(name, value);
    if (!result?.成功) this.logs.push(result?.错误 || '操控设置失败');
    this.render();
  }
  setStrategy(name, value) {
    const result = this.engine.设置指令(name, value);
    if (!result?.成功) this.logs.push(result?.错误 || '指示设置失败');
    this.render();
  }
  openUnitDetail(name) {
    const unit = this.state().单位.find(u => u.出场称呼 === name);
    if (!unit) return;
    this.detailName = name; this.detailTab = '数值';
    this.$('detailContent').scrollTop=0;
    this.$('detail').style.setProperty('--unit',tone(unit));
    this.$('detailName').textContent = `${unit.永久死亡 ? '永久死亡' : downed(unit) ? '濒死' : living(unit) ? '在场' : '失去战斗能力'}${unit.面向?' · 朝'+unit.面向:''} · ${AP_COUNT(unit)} AP`;
    const roleLabel = unit.档案类型 === 'boss' || unit.bossType === 'floor-boss' ? '守层Boss' : '单位';
    const sizeLabel = unit.体型 === 2 ? '2×2 大型' : '1×1 标准';
    this.$('detailPortrait').innerHTML = `<img src="${esc(this.getPortraitRecord(unit)?.src || '')}" alt="${esc(unitName(unit))}立绘"><div class="portrait-label">${esc(unitName(unit))}<small>${unit.阵营} · ${roleLabel} · ${sizeLabel} · 位置 ${unit.位置.列},${unit.位置.行}</small></div>`;
    this.renderDetail();
    this.$('veil').hidden = false; this.$('detail').hidden = false;
  }
  renderDetail() {
    const unit = this.state().单位.find(u => u.出场称呼 === this.detailName);
    if (!unit) return;
    inkFor(this.$('detail'),unit)
    for (const button of this.$('detailTabs').querySelectorAll('[data-tab]')) {
      const selected = button.dataset.tab === this.detailTab;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    }
    const content=this.$('detailContent')
    if(content.dataset.tab!==this.detailTab){content.scrollTop=0;content.dataset.tab=this.detailTab}
    const stats = unit.当前数值 || unit.常态数值 || {};
    if (this.detailTab === '数值') {
      this.$('detailContent').innerHTML=statCards(unit,stats)
    } else if (this.detailTab==='能力'){
      const manual=readMeter(unit,this.state())?[true,false].map(passive=>'<details class="a-codex"><summary>'+(passive?'固有被动':'特殊机制')+'</summary>'+mechanicCards(unit,this.state(),passive,false,this.engine)+'</details>').join(''):''
      this.$('detailContent').innerHTML=manual+'<div class="card-pair">'+(unit.技能||[]).filter(s=>s.用途!=='被动').map(base=>{
        let skill=base
        try{skill=this.engine._扩展准备(unit,base,unit.位置)}catch{}
        return `<section class="star-card sao-frame"><h4>${skillIcon(skill)}${esc(skill.显示名称||skill.名称)}${skill.演绎来源?' · 演绎':''}</h4>
          ${costBadges(unit,skill)}<p>${esc(skill.用途)} · 射程 ${num(skill.射程)} · ${esc(shapeText(skill))}</p>
          <p>${highlightText(readableSkill(skill,unit).join(' '))}</p>${skill.标签?.some(t=>['可救濒死','revive_from_downed'].includes(t))?'<small class="rescue-tag">可救濒死</small>':''}</section>`
      }).join('')+'</div>'
    } else {
      this.$('detailContent').innerHTML=statusCards(unit,this.state())
      if (unit.精神创伤?.length) this.$('detailContent').insertAdjacentHTML('beforeend', `<section class="detail-section"><h4>精神创伤记录</h4>${unit.精神创伤.map(t=>`<p>${esc(t.状态名称 || t.类型)} · 严重度 ${num(t.严重度)} · ${esc(t.缓解条件 || '待处理')}</p>`).join('')}</section>`);
    }
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (downed(unit) && actor && living(actor) && actor.阵营 === unit.阵营 && actor.操控 === '是' &&
        Math.abs(actor.位置.列 - unit.位置.列) + Math.abs(actor.位置.行 - unit.位置.行) === 1 &&
        actor.当前行动点 >= 1 && (actor.当前移动额度 ?? 0) >= 1 && actor.体型 !== 2 && unit.体型 !== 2) {
      this.$('detailContent').insertAdjacentHTML('beforeend', `<button class="primary rescue-drag" data-rescue-drag>拖离救援 · 1 AP + 1 移动额度</button>`);
    }
    const record = this.getPortraitRecord(unit), forms = Object.keys(record?.record?.forms || {}).filter(k=>{
      if(k==='default'&&record.record.forms['战斗']?.src===record.record.forms.default?.src)return false
      const leaf=record.record.forms[k]?.src?.split('/').pop()
      return !this.optionalForms||!leaf?.includes('__')||this.optionalForms.has(leaf)
    });
    if (forms.length > 1) {
      this.$('detailContent').insertAdjacentHTML('beforeend', `<div class="form-switch">${forms.map(form=>`<button class="secondary ${form===(record.form||'default')?'selected':''}" data-form="${esc(form)}">${esc(({default:'默认',mortis:'墨提斯',battle:'战斗',daily:'日常',home:'居家'})[form]||form)}</button>`).join('')}</div>`);
      this.$('detailContent').querySelectorAll('[data-form]').forEach(b=>b.addEventListener('click',()=>this.switchPortraitForm(unit.出场称呼,b.dataset.form)));
    }
  }
  async dragDowned(targetName) {
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (!actor || typeof this.engine.拖离 !== 'function') return;
    try {
      const result = this.engine.拖离(actor.出场称呼, targetName);
      if (!result.成功) {
        this.$('detailContent').querySelector('[data-rescue-drag]').textContent = result.错误;
        return;
      }
      await this.consumeResult(result, { actingName: actor.出场称呼 });
      this.$('detail').hidden = true; this.$('veil').hidden = true;
      this.render();
    } catch (error) {
      const warning = this.$('warning');
      if (warning) warning.textContent = error.message;
    }
  }
  openRetreatPanel() {
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (!actor || actor.阵营 !== '己方') return;
    const estimate = this.engine.撤离预估(actor.出场称呼);
    this.$('diceRule').innerHTML = estimate.可用
      ? `难度 <b>${num(estimate.难度)}</b> · 速度修正 <b>${estimate.速度修正 >= 0 ? '+' : ''}${num(estimate.速度修正)}</b>${state.撤离点?.length ? ` · 踩点 +${estimate.撤离点加成} · 集结 +${estimate.集结加成}` : ''}<br>贴身敌人 ${num(estimate.贴身)} · 首领在场 ${estimate.首领 ? '是' : '否'}<br>预计成功率 <b>${Math.round(estimate.成功率 * 100)}%</b>`
      : esc(estimate.原因 || '当前不能撤离');
    this.$('diceOut').textContent = '';
    this.$('diceActs').hidden = false;
    this.$('diceRoll').disabled = !estimate.可用;
    this.$('dice').hidden = false;
  }
  async rollRetreat() {
    const actor = this.state().单位.find(u => u.出场称呼 === this.state().当前行动者);
    if (!actor) return;
    const result = this.engine.撤离(actor.出场称呼);
    if (!result?.成功) { this.$('diceOut').textContent = result?.错误 || '撤离失败'; return; }
    await this.consumeResult(result, { actingName: actor.出场称呼 });
    this.$('dice').hidden = true;
    this.render();
  }
  formatHandoffReport() {
    const state=this.state();
    const report=this.engine.导出回报(state.结束?'整场结算':'本轮结算');
    if (!this.battleId) return report;
    const resources=state.单位.filter(u=>u.阵营==='己方').map(u=>({
      档案ID:u.档案ID,出场称呼:u.出场称呼,当前资源:u.当前资源,永久死亡:!!u.永久死亡
    }));
    const rewards=['experience','proficiency'].flatMap(type=>this.ledger.entries(type).map(row=>({
      id:row.id,type,delta:row.delta,claimed:row.claimed
    })));
    return {...report,战斗ID:this.battleId,combatId:this.battleId,encounterId:this.battleId,
      event_id:this.battleId+(state.结束?'-result':'-turn-'+state.轮次),战斗名称:state.战斗名称,楼层:this.floorId,
      轮次:state.轮次,己方资源:resources,敌方档案:state.单位.filter(u=>u.阵营==='敌方').map(u=>({档案ID:u.档案ID,出场称呼:u.出场称呼})),rewards};
  }
  async persistResult() {
    if (!this.state().结束 || this.workbench || this.testMode || this.bridge.readonly?.() || !this.battleId) return;
    if (this._resultPending) return this._resultPending;
    const report=this.formatHandoffReport(), id=report.event_id;
    this.onReport?.(report);
    const flag='battle-result-'+this.battleId;
    this._resultPending=this.bridge.transactVariables(async()=>{
      const vars=await this.bridge.readVariables();
      if (vars.world_flags?.[flag]?.event_id===id) return;
      const unit=report.己方资源.find(u=>u.档案ID==='player'||u.出场称呼==='玩家');
      if (!unit || !vars.player_created) return;
      const {生命:hp,魔力:mp,专注值:will}=unit.当前资源;
      const patch={player_resources:{hp,mp,will},world_flags:{...vars.world_flags,
        [flag]:{value:report.战斗结果,event_id:id,scope:'battle',source:'battle',updated_at:new Date().toISOString()}}};
      const practice=Loadout.practiceReceipt(report,this.state());
      if (practice) patch.world_flags['practice-'+this.battleId]={value:JSON.stringify(practice),event_id:id,scope:'battle',source:'battle',updated_at:new Date().toISOString()};
      if (unit.永久死亡) patch.player_permanent_death=true;
      if (this.destroyed||this.bridge.readonly?.()) throw Error('原战斗不在当前对话。');
      await this.bridge.patchVariables(patch);
      const check=await this.bridge.readVariables();
      if (check.world_flags?.[flag]?.event_id!==id ||
          Object.entries(patch.player_resources).some(([k,v])=>v!==check.player_resources?.[k]) ||
          (unit.永久死亡&&!check.player_permanent_death)) throw Error('战果写入待核对');
      await this.persistMentalTrauma(report);
    }).catch(e=>{this._resultPending=null;throw e});
    return this._resultPending;
  }
  async sendReport() {
    if (this.workbench || this.bridge.readonly?.() || this._sendingReport) return;
    const state=this.state();
    if (!state.结束&&!state.等待正文)return;
    this._sendingReport=true;
    this.$('sendReport').disabled=true;
    try {
      if (state.结束) await this.persistResult();
      const report=this.formatHandoffReport();
      const message='[战斗回报]\n'+JSON.stringify(report)+'\n[/战斗回报]';
      await this.bridge.queueInteraction(message,{card:true});
      await this.leaveBattleFullscreen();
      this.$('handoffText').textContent='回报已加入互动卡，可补充行动后发送';
      this.onReport?.(report);
    } catch (error) {
      this.$('handoffText').textContent='回报已保留：'+error.message;
    } finally {
      this._sendingReport=false;
      this.$('sendReport').disabled=false;
    }
  }
  async copyReport() {
    const report = this.formatHandoffReport();
    const message = `[战斗回报]\n${JSON.stringify(report, null, 2)}\n[/战斗回报]`;
    try { await navigator.clipboard.writeText(message); this.$('handoffText').textContent = '回报已复制'; }
    catch { this.$('reportJson').textContent = message; this.$('reportPanel').hidden = false; this.$('veil').hidden = false; }
  }
  openReport() {
    const report = this.formatHandoffReport();
    this.report = report;
    this.$('reportTitle').textContent = this.state().结束 ? this.state().结果 : '行动摘要';
    this.$('reportJson').textContent = `[战斗回报]\n${JSON.stringify(report, null, 2)}\n[/战斗回报]`;
    const mentalRows = (report.精神判定 || []).map(row => `<div class="report-readable-row">${esc(row.出场称呼)} · ${esc(row.结果类别)}「${esc(row.状态名称)}」：${esc(row.效果)}</div>`).join('');
    const operationRows = (report.操作 || []).map(row=>`<div class="report-readable-row">${esc(row.行动者 || '')} · ${esc(row.技能名称 || row.类型 || '')}</div>`).join('');
    const traumaRows = (report.精神创伤 || []).map(row => `<div class="report-readable-row">精神创伤 · ${esc(row.出场称呼)}：「${esc(row.状态名称 || row.类型)}」严重度 ${num(row.严重度)}</div>`).join('');
    this.$('reportReadable').innerHTML = mentalRows + traumaRows + operationRows || '<div class="report-readable-row">本次没有更多摘要。</div>';
    this.$('veil').hidden = false; this.$('reportPanel').hidden = false;
  }
  async autoFullscreenWhenReady() {
    if(this._autoFullscreenAttempted||this.destroyed||this.workbench||this.testMode||!this.feastReady||this._hiddenBattle||this.bridge.readonly?.()||this.state().结束||!this.root.isConnected||window.parent===window)return;
    // A rebuild of the same battle must not repeatedly steal the viewport after manual exit.
    if(this.bridge.storage?.get('battle.autoFullscreenSeen'))return;
    this._autoFullscreenAttempted=true;
    this.bridge.storage?.set('battle.autoFullscreenSeen',true);
    if(!this.fakeFullscreen&&!document.fullscreenElement)await this.toggleFullscreen();
  }
  async leaveBattleFullscreen() {
    if(this.fakeFullscreen||document.fullscreenElement===this.game)await this.toggleFullscreen();
  }
  clearViewportStyle(){
    this._viewportStyle?.remove();this._viewportStyle=null;
    if(this._viewportFrame){this._viewportFrame.removeAttribute('data-aincrad-viewport-full');this._viewportFrame=null;}
  }
  async toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (this.fakeFullscreen) {
        for (const [element, oldStyle] of this.fakeFullscreen) {
          if (oldStyle === null) element.removeAttribute('style');
          else element.setAttribute('style', oldStyle);
        }
        this.fakeFullscreen = null;
        this.clearViewportStyle();
        document.documentElement.classList.remove('rphub-full');
        this._embedResize?.();
        return;
      }
      if (this.game.requestFullscreen && document.fullscreenEnabled && (navigator.userActivation?.isActive!==false)) {
        try {
          await this.game.requestFullscreen();
          return;
        } catch {
          // RP-Hub iframe may advertise fullscreen but reject it; fall through to frame expansion.
        }
      }
      if (window.parent !== window && window.frameElement) {
        const frame = window.frameElement, saved = [[frame, frame.getAttribute('style')]];
        const relax = [
          ['transform','none'],['filter','none'],['contain','none'],
          ['will-change','auto'],['perspective','none'],['z-index','auto'],['isolation','auto'],
          ['opacity','1'],['clip-path','none'],['mask','none'],['content-visibility','visible']
        ];
        for (let parent = frame.parentElement; parent && parent.tagName !== 'HTML'; parent = parent.parentElement) {
          saved.push([parent, parent.getAttribute('style')]);
          for (const [key, value] of relax) parent.style.setProperty(key, value, 'important');
        }
        const body = window.parent.document.body;
        saved.push([body, body.getAttribute('style')]);
        body.style.setProperty('overflow','hidden','important');
        for (const [key, value] of [['position','fixed'],['inset','0'],['width','100vw'],['max-width','none'],['height','100dvh'],['margin','0'],['z-index','2147483000']]) {
          frame.style.setProperty(key, value, 'important');
        }
        // Native RP-Hub height observers may write a normal inline height after expansion.
        // A narrowly scoped important rule keeps this one frame at parent viewport height.
        const token=globalThis.crypto.randomUUID();frame.setAttribute('data-aincrad-viewport-full',token);
        const sheet=window.parent.document.createElement('style');
        sheet.textContent='iframe[data-aincrad-viewport-full="'+token+'"]{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;box-sizing:border-box!important;transition:none!important;z-index:2147483000!important;}';
        (window.parent.document.head||window.parent.document.documentElement).append(sheet);
        this._viewportStyle=sheet;this._viewportFrame=frame;
        this.fakeFullscreen = saved;
        document.documentElement.classList.add('rphub-full');
        this._embedResize?.();
        return;
      }
      this.$('handoffText').textContent = '当前宿主不允许全屏';
    } catch {
      this.$('handoffText').textContent = '当前宿主不允许全屏';
    }
  }
  startBattle() {
    this.$('encounter').hidden = true;
    void Promise.resolve(this.ready).then(async () => {
      await this.playEntranceCinematic({ gate: true });
      this.scheduleFeastTurns();
      const state = this.state();
      if (!this.animationDisabled && !this.stage.reducedMotion)
        this.stage.showTemporaryAP(this.engine._场.事件.filter(e => e.turn === this.engine._场.回合序号), state);
    });
  }
  async copySnapshot() {
    const snapshot = this.engine.导出接续();
    const text = JSON.stringify(snapshot, null, 2);
    try { await navigator.clipboard.writeText(text); this.$('dataError').textContent = '当前接续快照已复制。'; }
    catch { this.$('dataInput').value = text; this.$('dataError').textContent = '剪贴板不可用，已填入数据框。'; }
  }
  async applyEditorData() {
    if(this.bridge.readonly?.()||this.battleId&&!this.workbench&&!this.testMode){this.$('dataError').textContent='正式战斗仅支持原快照恢复。';return;}
    try {
      const raw = JSON.parse(this.$('dataInput').value || '{}');
      if (typeof this.bridge?.readVariables === 'function') {
        const variables = await this.bridge.readVariables();
        if (variables?.player_inventory !== undefined) this.dictionaries.player_inventory = structuredClone(variables.player_inventory);
      }
      this._artifactSettled=false;this._ledgerSettled=false;
      if (raw?.装载用途 === '接续') {
        this.engine = new CombatEngine(raw, this.dictionaries);
      } else {
        this.artifactBattleStartedAt=new Date().toISOString();this.bridge.storage.set('battle.artifactStartedAt',this.artifactBattleStartedAt);
        const repaired = repairBattlePayload(raw, 'start');
        const data = this.builder.buildEncounter(repaired.data);
        for (const key of ['preBattleMitigation', 'initialStatuses', 'combatId', 'mode', 'exits', 'blockedCells']) {
          if (repaired.data[key] !== undefined) data[key] = structuredClone(repaired.data[key]);
        }
        data.combatId ||= repaired.data.战斗ID || this.battleId || globalThis.crypto.randomUUID();
        this.engine = new CombatEngine(data, this.dictionaries);
      }
      this.ai = new BeamSearchAI(this.engine);
    configureProtection(this.engine,{resource:'危机预案',cost:1},option=>this._protectionApproval?.guard===option.guard&&this._protectionApproval?.ally===option.ally&&this._protectionApproval?.skill===option.skill)
      this.portraitCache.clear(); this.portraitPending.clear();
      this.clearAim(); this.$('dataError').textContent = '数据已应用。';
      this._tacticalInventoryReady = false;
      this.feastReady = false;
      this.ready = Promise.all([this.preloadPortraits(), this.restoreMentalTrauma(), this.persistPreBattleInventory()]);
      this.ready.then(([, , inventoryReady]) => {
        this._tacticalInventoryReady = inventoryReady !== false;
        this.feastReady = true;
        this.render();
        this.scheduleFeastTurns();
      });
      this.render();
    } catch (error) {
      this.$('dataError').textContent = `数据未应用：${error.message}`;
    }
  }
  settleLedgers() {
    if (this.testMode || this.state().testOnly || this.bridge.readonly?.()) return;
    if(!this._artifactSettled&&!this._artifactSettling){
      this._artifactSettling=true;
      const engine=this.engine, startedAt=this.artifactBattleStartedAt;
      void loadArtifactCatalog().then(catalog=>recordArtifactBattle(this.bridge,catalog,engine,{startedAt})).then(()=>{this._artifactSettled=true;}).catch(error=>this.logs.push('专属任务结算失败：'+error.message)).finally(()=>{this._artifactSettling=false;});
    }
    if (this._ledgerSettled) return;
    this._ledgerSettled = true;
    const report = this.engine.导出回报('整场结算');
    if (!this.workbench && this.battleId && this.bridge.transactVariables) {
      void this.persistResult().catch(error=>{this.logs.push(error.message);this.$('handoffText').textContent='战报已保留，'+error.message;});
    } else void this.persistMentalTrauma(report);
    if (!this.rewardResolver) return;
    try {
      const entries = this.rewardResolver(report, this.engine) || [];
      let index = 0;
      for (const entry of entries) {
        if (!entry?.type) continue;
        this.ledger.record(entry.type, {
          id: entry.id || `${report.战斗名称}:${entry.type}:${index++}`,
          delta: Number(entry.delta) || 0, payload: entry.payload || {}
        });
      }
      this.logs.push(`已登记 ${entries.length} 条待领取奖励。`);
    } catch (error) { this.logs.push(`奖励登记失败：${error.message}`); }
  }
  async persistMentalTrauma(report) {
    const rows = report?.精神创伤 || [];
    if (!rows.length || !this.bridge?.readVariables || !this.bridge?.patchVariables) return;
    try {
      const variables = (await this.bridge.readVariables()) || {}, patch = {};
      const merge = (oldRows, additions) => {
        const list = Array.isArray(oldRows) ? oldRows.map(row => ({ ...row })) : [];
        const seen = new Set(list.map(row => String(row.来源事件 || `${row.状态名称}|${row.创建轮次}|${row.出场称呼}`)));
        for (const row of additions) {
          const key = String(row.来源事件 || `${row.状态名称}|${row.创建轮次}|${row.出场称呼}`);
          if (!seen.has(key)) { seen.add(key); list.push({ ...row }); }
        }
        return list;
      };
      const playerRows = rows.filter(row => row.出场称呼 === '玩家' || row.档案ID === 'player');
      if (playerRows.length) patch.player_mental_trauma = merge(variables.player_mental_trauma ?? variables.player?.mentalTrauma, playerRows);
      const namedRows = rows.filter(row => !playerRows.includes(row));
      if (namedRows.length) {
        const records = { ...(variables.mental_trauma_records || {}) };
        const grouped = new Map();
        for (const row of namedRows) {
          const key = String(row.档案ID || row.出场称呼 || 'unknown');
          grouped.set(key, [...(grouped.get(key) || []), row]);
        }
        for (const [key, additions] of grouped) records[key] = merge(records[key], additions);
        patch.mental_trauma_records = records;
      }
      if (Object.keys(patch).length) {
        await this.bridge.patchVariables(patch);
        this.logs.push(`已保存 ${rows.length} 条跨战精神创伤记录。`);
      }
    } catch (error) { this.logs.push(`精神创伤保存失败：${error.message}`); }
  }
  async restoreMentalTrauma() {
    if (!this.bridge?.readVariables || !this.engine?._场?.单位) return;
    try {
      const variables = (await this.bridge.readVariables()) || {};
      this.engine.同步运营档案(variables);
      if (!this.continuation || (this.state().轮次 === 1 && !this.engine._场.技能序号 &&
          !this.engine._场.事件.some(event => ['移动','行动结束','行动'].includes(event.类型) && event.turn > 1))) {
        this.engine.载入运营技能(variables, this.builder.skills, {
          verifyReceipt: this.bridge.adapter?.hasReceipt,
          onInvalid: (unit, message) => this.logs.push(`技能装载 · ${unit.出场称呼} · ${message}`)
        });
      }
      if(this.builder)this.builder.characterArtifactUnlocks=variables.character_artifact_unlocks||{};
      const merge = (oldRows, additions) => {
        const list = Array.isArray(oldRows) ? oldRows.map(row => ({ ...row })) : [];
        const seen = new Set(list.map(row => String(row.来源事件 || `${row.状态名称}|${row.创建轮次}|${row.出场称呼}`)));
        for (const row of additions || []) {
          const key = String(row.来源事件 || `${row.状态名称}|${row.创建轮次}|${row.出场称呼}`);
          if (!seen.has(key)) { seen.add(key); list.push({ ...row }); }
        }
        return list;
      };
      let changed = false;
      for (const unit of this.engine._场.单位) {
        const isPlayer = unit.出场称呼 === '玩家' || unit.档案ID === 'player';
        const key = String(unit.档案ID || unit.出场称呼 || 'unknown');
        const unlocks=variables.character_artifact_unlocks?.[key]||{};
        if(JSON.stringify(unit.characterArtifactUnlocks||{})!==JSON.stringify(unlocks)){
          unit.characterArtifactUnlocks=structuredClone(unlocks);
          for(const skill of unit.技能||[])if(skill.id===enactId)skill.行动消耗=immersed(unit)?0:1;
          changed=true;
        }
        const saved = isPlayer ? (variables.player_mental_trauma ?? variables.player?.mentalTrauma) : variables.mental_trauma_records?.[key];
        if (Array.isArray(saved) && saved.length) {
          const next = merge(unit.精神创伤, saved);
          if (next.length !== (unit.精神创伤 || []).length) { unit.精神创伤 = next; changed = true; }
        }
      }
      if (changed && !this.destroyed) this.render?.();
    } catch (error) { this.logs?.push(`精神创伤读取失败：${error.message}`); }
  }
  mountAmbientParticles() {
    // The static star field is provided by the scenery layer.
  }
  setArchiveVisibility(visible){
    if(this._hiddenBattle===!visible)return;
    this._hiddenBattle=!visible
    if(visible){this.scheduleFeastTurns();void this.autoFullscreenWhenReady();}
    else{void this.leaveBattleFullscreen();if(this.autoBattle)this.setAutoBattle(false);else this._cancelDrive();}
  }

  destroy() {
    this.followChoice?.(null)
    if (this._ambientRaf) { cancelAnimationFrame(this._ambientRaf); this._ambientRaf = 0; }
    this.destroyed = true; this.skipEntrance = true;
    clearTimeout(this._turnBannerTimer);clearTimeout(this._turnBannerHideTimer);
    this.listeners.abort();
    this.autoBattle=false;this._cancelDrive();clearTimeout(this._autoPaint)
    clearTimeout(this.cameraReturn);
    this.stage?.destroy();
    this._embedResizeObserver?.disconnect();
    this._boardSizeObserver?.disconnect();
    cancelAnimationFrame(this._sizeFrame);
    cancelAnimationFrame(this._cameraRaf);
    this._embedMutationObserver?.disconnect();
    if (this._motionRateListener) {
      document.removeEventListener('animationstart', this._motionRateListener, true);
      document.removeEventListener('transitionrun', this._motionRateListener, true);
    }
    if (this.fakeFullscreen) {
      for (const [element, oldStyle] of this.fakeFullscreen) {
        if (oldStyle === null) element.removeAttribute('style');
        else element.setAttribute('style', oldStyle);
      }
      this.fakeFullscreen = null;
      this.clearViewportStyle();
      document.documentElement.classList.remove('rphub-full');
    }
    if(document.fullscreenElement===this.game)void document.exitFullscreen().catch(()=>{});
    this.root.innerHTML = '';
  }
}
export function mountBattle(options) { return new BattleHost(options); }
export { inferBattleFloor, resolveSceneAsset, BIOME_IDS, biomeIdForFloor, buildSceneCandidates };
export default BattleHost;

const oshiArt={"char-oshi-ruby": ["#FF2E63", "#FFD97D", "ruby-starlight", "星光槽"], "char-oshi-ai": ["#D946EF", "#FFD97D", "ai-idol-stage", "舞台星光槽"], "char-oshi-aqua": ["#38BDF8", "#FFD97D", "aqua-tactical-star", "危机预案槽"], "char-oshi-kana": ["#FDA4AF", "#FFD97D", "kana-spotlight-blade", "舞台形态"], "char-akane": ["#6366F1", "#FFD97D", "akane-script-vision", "演绎"], "char-oshi-mem": ["#FACC15", "#E879F9", "mem-viral-spark", "双向运营链"], "char-oshi-miyako": ["#8C2238", "#FFD97D", "miyako-crimson-wind", "风障领域"], "char-oshi-frill": ["#F1F5F9", "#FFD97D", "frill-silver-arc", "银弧见隙"]}
const roleOf=u=>u.akaneAnalysis?.active?u.akaneAnalysis.role:u.档案ID
const shortRole=id=>id?.replace(/^char-(oshi-)?/,'')
const tone=u=>u.阵营==='敌方'?'#ff8882':roleInk(roleOf(u))
function inkFor(el,u){
 const id=u.exp31State?.mode==='mortis'?'char-mortis':roleOf(u)
 const ink=u.exp31State?.mode==='mortis'?'#fa496f':tone(u)
 if(el.dataset.tint===id&&el.style.getPropertyValue('--a')===ink)return
 el.dataset.tint=id
 el.style.setProperty('--a',ink)
 el.style.setProperty('--hi',roleInk(id,true))
}
const percent=x=>Math.round(x*1000)/10+'%'
const shieldName=s=>s.盾名||s.bandKey||s.windKey||s.来源状态||s.stageKey||'通用护盾'
function shieldOrigin(s,state){
  const explicit=s.windSource||s.施加者||s.来源单位||s.来源角色||s.来源ID||s.sourceName||
    (s.来源!==s.stageKey?s.来源:null)||s.状态持有者
  if(explicit)return state.单位.find(t=>t.档案ID===explicit||t.出场称呼===explicit)?.出场称呼||explicit
  // Older saves sometimes put the name of the shield in the source field.
  const key=shieldName(s)
  const legacy=s.来源角色ID||({
    '粉丝':'char-oshi-ai','爱的谎言':'char-oshi-ai','星芒薄盾':'char-oshi-ai',
    '星花薄盾':'char-izumi','彩墨护盾':'char-eriri','构图彩盾':'char-eriri',
    '暗红书幕':'char-utaha','暗红蔷薇护盾':'char-utaha','悄悄掩护盾':'char-megumi'
  })[key]
  const owners=legacy?state.单位.filter(a=>roleOf(a)===legacy):[]
  return owners.length===1?owners[0].出场称呼:'来源未记录'
}
function shieldBar(u,state){
  if(!u.护盾||!u.当前资源.生命)return ''
  const denom=Math.max(u.当前资源.生命,u.护盾)
  return '<span class="shield-stack">'+(u.护盾列表?.length?u.护盾列表:[{数值:u.护盾}]).map(s=>{
    const source=shieldOrigin(s,state),owner=state.单位.find(a=>a.出场称呼===source)
    const color=s.windKey?'#99f6e4':owner?roleInk(owner.eririColor==='blue'?'spirit-cobalt-guard':roleOf(owner),true):'#cbd5e1'
    return `<span title="${esc(source+' · '+shieldName(s)+' '+s.数值)}" style="--shield:${color};width:${100*s.数值/denom}%"></span>`
  }).join('')+'</span>'
}
const crestCache=new Map()
function crest(u){
  const color=tone(u),name=unitName(u)
  const label=({ruby:'露',ai:'爱',aqua:'阿',kana:'奈',akane:'音',mem:'M',frill:'芙',miyako:'美'}[shortRole(u.档案ID)]||name?.[0]||'◇')
  const k=color+label
  if(!crestCache.has(k)){
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
      <defs><linearGradient id="a" x2=".65" y2="1"><stop stop-color="${color}"/><stop offset=".52" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="#04183d"/></linearGradient></defs>
      <rect x="3" y="3" width="114" height="114" rx="24" fill="#091837"/><rect x="3" y="3" width="114" height="114" rx="24" fill="url(#a)" stroke="${color}" stroke-width="4"/>
      <path d="M5 64V27Q5 5 27 5H93Q111 5 115 20Z" fill="white" opacity=".1"/>
      <path d="M14 33V14H33M87 106H106V87" stroke="#ffda91" stroke-width="3" fill="none"/>
      <path d="M91 11l3 10 9 3-9 3-3 10-3-10-9-3 9-3Z" fill="#fff3ca"/>
      <text x="60" y="83" text-anchor="middle" fill="white" font-size="62" font-weight="bold" font-family="serif">${esc(label)}</text></svg>`
    crestCache.set(k,{crest:true,src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),width:240,height:240,avatar:[0,0,1,1],eye:[0,.28,1,.43]})
  }
  return crestCache.get(k)
}
function avatar(record,u){
  return `<span class="star-avatar" style="--unit:${tone(u)}">${svgFace(record,u)}</span>`
}
// One result is shared by the board, resource meter and the confirmation panel.
function forecastText(events,u){
  const total={life:0,guard:0,hp:0,shield:0,mp:0,fp:0}
  const notes=new Set()
  let dodge=false
  for(const e of events||[]){
    if(e.目标!==u.出场称呼)continue
    switch(e.类型){
      case '伤害':
        total.life+=e.生命损失??e.实际损失??e.伤害??0
        total.guard+=e.护盾损失||0
        break
      case '护盾':case '获得护盾':
        total.shield+=e.护盾??e.数值??0
        break
      case '恢复':{
        const k={生命:'hp',魔力:'mp',专注值:'fp'}[e.资源]
        if(k&&e.数值>0)total[k]+=e.数值
        break
      }
      case '状态施加':case '增益':case '减益':case '持续伤害附着':
        if(e.状态名称||e.名称)notes.add(e.状态名称||e.名称)
        break
      case '锁血': notes.add('锁血 · 保留 1 HP');break;
      case '净化':case '驱散':
        notes.add(e.类型+(e.数值?' ×'+e.数值:''))
        break
      case '闪避':dodge=true;break
    }
  }
  const pieces=[]
  for(const [k,label,color] of [['guard','盾 −','blue'],['life','生命 −','red'],['hp','生命 +','mint'],['shield','授盾 +','blue'],['mp','MP +','blue'],['fp','专注 +','gold']]){
    if(total[k]>0)pieces.push(`<i class="is-${color}">${label}${num(total[k])}</i>`)
  }
  if(!pieces.length&&dodge)pieces.push('<i>闪避</i>')
  const extra=[...notes].slice(0,2).map(esc).join(' · ')+(notes.size>2?' 等 '+notes.size+' 项':'')
  if(!pieces.length&&!extra)return '目标'
  const title=esc([...notes].join('、'))
  return (pieces.length?'<span>预计 '+pieces.join(' ')+'</span>':'')+
    (extra?' <small title="'+title+'">'+extra+'</small>':'')
}

function affectedPanel(host,targets,actor,includeExtra){
 const events=host.forecastEvents||[]
 const row=(unit,side=false)=>{
   const label=forecastText(events,unit)
   if(side&&label==='目标')return ''
   return `<div class="affected-unit${side?' side-effect':''}">
     <span class="affected-face">${svgFace(host.getPortraitRecord(unit),unit)}</span>
     <span><strong>${esc(unitName(unit))}</strong><small>生命 ${num(unit?.当前资源?.生命)}</small></span>
     <b class="forecast-numbers">${label}</b></div>`
 }
 const main=targets.map(t=>row(t)).join('')
 if(!includeExtra||!actor||!events.length)return main
 const known=new Set(targets.map(x=>x.出场称呼)),extra=new Set()
 for(const e of events){
   if(!e.目标||typeof e.目标!=='string'||known.has(e.目标))continue
   if(e.类型==='伤害'||e.类型==='护盾'||e.类型==='获得护盾'||e.类型==='持续伤害附着'||
     (e.目标!==actor.出场称呼&&((e.类型==='恢复'&&e.数值>0)||['增益','减益','净化','驱散','状态施加'].includes(e.类型)))||
     (e.目标===actor.出场称呼&&e.类型==='恢复'&&e.资源==='生命'&&e.数值>0))extra.add(e.目标)
 }
 if(!extra.size)return main
 const units=host.state().单位.filter(x=>extra.has(x.出场称呼))
 const list=units.map(x=>row(x,true)).filter(Boolean)
 if(!list.length)return main
 const more=list.length>2?`<details class="forecast-more"><summary>其余 ${list.length-2} 人</summary>${list.slice(2).join('')}</details>`:''
 return main+`<div class="forecast-link">连带效果 · ${list.length} 人</div>${list.slice(0,2).join('')}${more}`
}
// Badge artwork uses a 24×24 grid. Meter silhouettes use a 32×12 grid.
// Each row supplies the short label, ink, accent, emblem, slot, and charged caption.
function fieldScale(view,x,y){
 const corners=view.cellCorners(x,y)
 return clamp(Math.abs(corners[1].x-corners[0].x)/144,.70,1.18)
}
function fieldLinks(state,view){
 const units=state.单位.filter(living),out=[]
 const link=(u,t,color,kind)=>{
   if(!t||!u||u===t||t.阵营!==u.阵营)return
   const [a,b]=[u,t].map(x=>view.groundPoint(x.位置.列,x.位置.行))
   const path='M'+a.x+' '+a.y+' Q'+((a.x+b.x)/2)+' '+((a.y+b.y)/2-13)+' '+b.x+' '+b.y
   out.push('<g data-link="'+kind+'"><path d="'+path+'" stroke="#04152b88" stroke-width="5" fill="none"/><path class="field-link" style="--wire:'+color+'" d="'+path+'"/><ellipse cx="'+b.x+'" cy="'+b.y+'" rx="44" ry="16" fill="none" stroke="'+color+'" stroke-width="2.5" stroke-dasharray="8 5"/></g>')
 }
 for(const u of units){
   if(u.kanaSupport)link(u,units.find(t=>t.出场称呼===u.kanaSupport),'#ffa4b6','support')
   if(u.irohaSenpai)link(u,units.find(t=>t.出场称呼===u.irohaSenpai),'#ffdc74','pact')
   if(activeState(u,'特等席主角'))link(units.find(t=>t.档案ID==='char-haruno'&&t.阵营===u.阵营),u,'#ff92b1','seat')
   if(activeState(u,'姐姐在看着'))link(units.find(t=>t.档案ID==='char-seika'&&t.阵营===u.阵营),u,'#ffb875','sister')
 }
 return out.join('')
}
const activeState=(u,name)=>u.状态?.find(s=>s.名称===name&&s.生效!==false)
function resource(u,state,id=u.档案ID){
  if(!oshiArt[id])return null
  const role=shortRole(id),r=state.轮次,a=u.akaneAnalysis,ledger=u.memLedger?.round===r?u.memLedger:null
  const glow=u.afterglow-u.回合次数,crit=u.当前数值.暴击率,st=u.stageStars||0,kanaCap=(u.kanaGrowth&&state.单位.some(t=>living(t)&&t.阵营===u.阵营&&shortRole(roleOf(t))==='mem')&&state.单位.some(t=>living(t)&&t.阵营===u.阵营&&shortRole(roleOf(t))==='ruby'))?4:state.单位.some(t=>living(t)&&t.阵营===u.阵营&&shortRole(roleOf(t))==='mem')&&state.单位.some(t=>living(t)&&t.阵营===u.阵营&&shortRole(roleOf(t))==='ruby')?3:2
  const [name,value,cap,badge,tag]={
    ruby:['星光',(u.starlight100||0)/100,100,'✦',glow>0?'余辉 · '+glow+'T':u.starlight100>=10000?'超新星':''],
    ai:['舞台星光',st,9,'✧',(1+Math.min(3,Math.floor(st/3))*.1).toFixed(1)+'×'],
    aqua:['危机预案',u.plans||0,4,'◆'.repeat(Math.min(4,u.plans||0)),''],
    kana:u.leading?['连演',u.chain||0,3,'★','主角 · 聚光 · 本轮攻击 '+(u.realAttacks||0)+'/3']:['本轮追击剩余',Math.max(0,kanaCap-(u.follow?.round===r?u.follow.used||0:0)),kanaCap,'☾','配角 · 托戏目标 '+(u.kanaSupport||'未指定')+' · 追击射程 '+(u.kanaRangeRound===r&&u.kanaRange===5||state.单位.some(t=>t.阵营===u.阵营&&t.nextBoost?.partner)?'5':'4')+' 格'],
    akane:['同步率',num((a?.ratio||0)*100),100,'◈',u.selfForm?'本色 · 自我诠释':a?(a.active?'演绎':'分析')+' · '+a.targetName:'观测 · 未分析'],
    mem:['应援接力',ledger?.used||0,u.memBreakout?3:2,'ϟ',(ledger?.baton?'已接棒 · ':'')+'状态 1.3×'],
    miyako:['风障',u.domain?.left||0,u.windPlus?4:3,'❖',''],
    frill:['破绽',num(crit*100),100,'✧',u.opening||'未锁定']
  }[role]
  const color=role==='ruby'?['#ffb7ce','#ff7ca8','#ff2e63','#e6194b','#ffd97d'][glow>0?4:Math.min(4,Math.floor(value/25))]:role==='miyako'?'#99f6e4':tone({档案ID:id})
  return {role,name,value,cap,badge,tag,color,hot:value>=cap||role==='ruby'&&glow>0,fill:Math.min(100,value/cap*100)}
}
function bandSquadWidget(u,state){
 const role=shortRole(u.档案ID)
 if(['komachi','yumiko','yukino','hina-ebina'].includes(role)){
   const m=readMeter(u,state)
   if(m)return {role,badge:({komachi:'✦',yumiko:'♦',yukino:'❄','hina-ebina':'✧'})[role],color:m.color,hot:m.ready,fill:m.fill}
 }
 if(role==='ryo'){const v=Math.max(0,Math.min(4,Number(u.meter)||0));return {role,badge:v===4?'♬★':'♬',color:'#38bdf8',hot:v===4,fill:v*25}}
 if(role==='ikuyo'){const v=Math.max(0,Math.min(5,Number(u.meter)||0));return {role,badge:v===5?'☀★':'☀',color:'#facc15',hot:v===5,fill:v*20}}
 if(role==='seika'){const v=Math.max(0,Math.min(4,Number(u.meter)||0));return {role,badge:v===4?'✵★':'✵',color:'#f59e0b',hot:v===4,fill:v*25}}
 if(role==='pa-san'){const v=Math.max(0,Math.min(4,Number(u.meter)||0));return {role,badge:u.boost?'⚡+'+u.boost:'⚡',color:'#c084fc',hot:v===4||u.boost===2,fill:v*25}}
 if(role==='kikuri'){const v=u.状态?.find(x=>x.名称==='醉意')?.层数||0,cap=u.bandWeapon?8:6;return {role,badge:'◈',color:'#f43f5e',hot:v>=cap,fill:Math.min(100,v/cap*100)}}
 if(role==='hitori'){const v=Math.max(0,Math.min(100,u.bpm||0));return {role,badge:v>=80?'♪★':'♪',color:'#f472b6',hot:v>=80,fill:v}}
 if(role==='nijika'){const v=(state.pillars||[]).filter(p=>p.ownerId===u.出场称呼).length,cap=u.bandWeapon?4:3;return {role,badge:'✦'+(v||''),color:'#fbbf24',hot:v>=cap,fill:Math.min(100,v/cap*100)}}
 if(role==='eriri'){const v=Math.max(0,Math.min(4,Number(u.saekanoMeter)||0));return {role,badge:v===4?'◈★':'◈',color:'#38bdf8',hot:v===4,fill:v*25}}
 if(role==='utaha'){const v=Math.max(0,Math.min(4,Number(u.saekanoMeter)||0));return {role,badge:v===4?'✒★':'✒',color:'#f43f5e',hot:v===4,fill:v*25}}
 if(role==='megumi'){const v=Math.max(0,Math.min(4,Number(u.saekanoMeter)||0));return {role,badge:v===4?'✦★':'✦',color:'#c084fc',hot:v===4,fill:v*25}}
 if(role==='izumi'){const v=Math.max(0,Math.min(5,Number(u.saekanoMeter)||0));return {role,badge:v===5?'✿★':'✿',color:'#fb7185',hot:v===5,fill:v*20}}
 if(role==='michiru'){const v=Math.max(0,Math.min(6,Number(u.saekanoMeter)||0));return {role,badge:v===6?'⚡★':'⚡',color:'#818cf8',hot:v===6,fill:Math.round(v*100/6)}}
 if(role==='shizuka'){const cd=Math.max(0,Math.min(4,Number(u.shizukaLightCd??2)));const fill=Math.round((4-cd)*25);return {role,badge:cd===0?'✦★':'✦',color:'#fbbf24',hot:cd===0,fill}}
 if(role==='haruno'){const v=Math.max(0,Math.min(4,Number(u.harunoMeter)||0));return {role,badge:v===4?'◈★':'◈',color:'#f43f5e',hot:v===4,fill:v*25}}
 if(role==='saki'){const v=Math.max(0,Math.min(4,Number(u.sakiMeter)||0));return {role,badge:v===4?'❖★':'❖',color:'#38bdf8',hot:v>=2,fill:v*25}}
 if(role==='iroha'){const v=Math.max(0,Math.min(4,Number(u.irohaMeter)||0));return {role,badge:v===4?'✧★':'✧',color:'#fbbf24',hot:v>=2,fill:v*25}}
 if(role==='yui'){const v=Math.max(0,Math.min(4,Number(u.yuiPetals)||0));return {role,badge:v===4?'☀★':'☀',color:'#fb923c',hot:v>=2,fill:v*25}}
 if(u.exp31State){const m=readMeter(u,state);if(m)return {role,badge:m.ready?'✦':'◇',color:m.color,hot:m.ready,fill:m.fill}}
 return null
}
function fieldPatch(view,pos,radius,ink,label,positions=null){
 const cells=positions||view.allCells().filter(p=>Math.max(Math.abs(p.列-pos.列),Math.abs(p.行-pos.行))<=radius)
 let border='',tiles=''
 for(const p of cells){
  const corners=view.cellCorners(p.列,p.行),g=view.groundPoint(p.列,p.行)
  const inside=corners.map(a=>[g.x+(a.x-g.x)*.87,g.y+(a.y-g.y)*.85].join(','))
  tiles+='<polygon points="'+inside.join(' ')+'" fill="'+ink+'" opacity=".095"/>'
  for(const [i,[x,y]] of [[0,-1],[1,0],[0,1],[-1,0]].entries()){
   if(cells.some(t=>t.列===p.列+x&&t.行===p.行+y))continue
   const a=corners[i],b=corners[(i+1)%4]
   border+='M'+a.x+' '+a.y+'L'+b.x+' '+b.y
  }
 }
 return `<g data-zone="${label}">${tiles}<path d="${border}" fill="none" stroke="${ink}" opacity=".6" stroke-width="5"/><path d="${border}" class="field-link" style="--wire:${ink}"/></g>`
}
function paintField(state,view){
 const accents={red:'#ff6480',blue:'#57cfff',yellow:'#ffdc55'}
 let result=''
 for(const u of state.单位.filter(living)){
  const stains=['绯樱底色','芽青底色','鎏金底色'].map((n,i)=>activeState(u,n)?['#ff749e','#57f6c7','#ffcd53'][i]:null).filter(Boolean)
  if(u.eririColor)stains.push(accents[u.eririColor])
  if(u.档案ID==='char-eriri')stains.push(...new Set(state.单位.filter(t=>living(t)&&t.召唤者===u.出场称呼&&t.eririColor).map(t=>accents[t.eririColor])))
  if(!stains.length)continue
  const q=view.groundPoint(u.位置.列,u.位置.行)
  const bands=stains.map((ink,i)=>`<ellipse rx="52" ry="21" fill="none" stroke="${ink}" stroke-width="5" pathLength="100" stroke-dasharray="${97/stains.length} 100" stroke-dashoffset="${-i*100/stains.length}"/>`).join('')
  result+=`<g transform="translate(${q.x} ${q.y}) scale(${fieldScale(view,u.位置.列,u.位置.行)})">${bands}${stains.length>=3?'<ellipse rx="60" ry="25" fill="none" stroke="#fff6ce" stroke-width="2" stroke-dasharray="3 5"/>':''}</g>`
 }
 return result
}
function winterField(state,view){
 const out=[]
 const local=(cell,inner)=>{
  const p=view.groundPoint(cell.列,cell.行)
  if(p)out.push(`<g transform="translate(${p.x} ${p.y}) scale(${fieldScale(view,cell.列,cell.行)})">${inner}</g>`)
 }

 for(const u of state.单位)if(living(u)&&u.sakiFrostStacks&&activeState(u,'霜痕')){
  local(u.位置,`<g transform="translate(-46 -22)"><path d="M-13 0H13M-7 -11L7 11M-7 11L7 -11" stroke="#99ffff" stroke-width="3"/><text x="-21" y="6" class="field-label" paint-order="stroke" fill="#acffff">${Number(u.sakiFrostStacks)}</text></g>`)
 }

 return out.join('')
}

function idolField(state,view){
 const out=[]
 for(const u of state.单位.filter(living)){
   if(u.opening){
    const target=state.单位.find(t=>t.出场称呼===u.opening&&living(t))
    if(!target)continue
    const g=view.groundPoint(target.位置.列,target.位置.行)
    out.push(`<g transform="translate(${g.x} ${g.y})"><path d="M-55 -3Q-12 38 55 -4Q25 29 -12 25Q-45 22 -55 -3Z" fill="#e9ddff" stroke="#b15cff" stroke-width="2"/><path d="M50 -51L60 -32L50 -14L40 -32Z" fill="#9d4cfa" stroke="#ffeaff" stroke-width="2.7"/><text x="59" y="-56" class="field-label" paint-order="stroke" fill="#eddfff">${num(u.markTurns)}T</text></g>`)
   }
   if(u.护盾列表?.some(s=>s.windSource&&s.数值)){
    const q=view.groundPoint(u.位置.列,u.位置.行)
    out.push(`<path transform="translate(${q.x} ${q.y})" d="M-52 -7Q-43 25 0 26Q43 25 52 -7M-39 -14Q-26 -24 2 -20" stroke="#87f8e0" fill="none" stroke-width="4"/>`)
   }
 }
 return out.join('')
}



const symbols={
  sword:'M4 20l6-6m-4-3 7 7M9 12 17 4l4-1-1 4-8 8',
  guard:'M12 2 3 6v6q1 6 9 10 8-4 9-10V6ZM8 12l3 3 5-6',
  star:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z',
  heal:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
  move:'M3 5l7 7-7 7m9-14 7 7-7 7',
  eye:'M2 12Q12-3 22 12 12 27 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  wind:'M2 8h11a3 3 0 1 0-3-3M3 12h16a2 2 0 1 0-2-2M5 16h8a3 3 0 1 1-3 3',
  bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
  down:'M5 6l7 6 7-6M5 13l7 6 7-6',
  heart:'M12 21 3 12C-2 3 8 0 12 7c4-7 14-4 9 5Z',
  moon:'M20 16A10 10 0 0 1 8 3a10 10 0 1 0 12 13Z',
  target:'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 1v6m0 10v6M1 12h6m10 0h6',
  fire:'M12 22Q0 19 6 8l3 5Q14 7 12 2q15 14 0 20Z',
  book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15'
}
function icon(key){
  return `<svg class="sigil" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="${symbols[key]||symbols.star}"/></svg>`
}
const displayAttr={攻击:'物理攻击',防御:'物理防御',抗性:'魔法防御',魔攻:'魔法攻击',最大专注值:'专注上限',最大生命:'生命上限',最大魔力:'魔力上限'}
const deltaText=(v,ratio=true)=> (v>0?'+':'')+(ratio?percent(v):Math.round(v*100)/100)
function effectLine(e){
  const factor=e.倍率!=null?e.倍率-1:e.计算方式==='乘算'?e.数值-1:e.比例??e.数值
  const key=e.类型==='改变伤害'?(e.伤害方向==='造成'?'造成伤害':'受到伤害'):e.属性||e.限制项目||e.类型
  if(e.类型==='造成伤害')return (e.元素&&e.元素!=='无'?e.元素+'属性 · ':'')+(e.伤害类型||'')+'伤害 '+(e.威力!=null?percent(e.威力):e.比例!=null?percent(e.比例):e.数值||'')+' × '+(e.段数||1)+' 段'+(e.穿透?' · 穿透 '+percent(e.穿透):'')
  if(e.类型==='施加状态')return [e.状态?.名称||e.状态名称||'施加状态',e.状态?.持续回合?e.状态.持续回合+' 回合':'',...(e.状态?.效果||[]).map(effectLine)].filter(Boolean).join(' · ')
  return [key,e.资源||e.方向||'',factor!=null?deltaText(factor,e.计算方式!=='加值'&&(e.比例!=null||e.倍率!=null||!!e.计算方式)):'',e.距离?e.距离+' 格':'',e.加值?deltaText(e.加值,false):''].filter(Boolean).join(' ')
}
// One read-only projection for the unit strip and the inspection sheet.
function effectsOf(u,state){
  const rows=[],now=u.当前数值,base=u.常态数值,turn=u.回合次数,role=shortRole(roleOf(u))
  const peers=state.单位.filter(living),source=(id,fallback)=>peers.find(t=>shortRole(roleOf(t))===id)?.出场称呼||fallback
  const ai=source('ai','星野爱'),aqua=source('aqua','星野阿库娅'),mi=source('miyako','齐藤美弥子'),kana=source('kana','有马加奈'),me=u.出场称呼
  const diff=key=>{
    const fmt=key.startsWith('暴击')?percent:num
    return base[key]!=null&&now[key]!=null?(displayAttr[key]||key)+' '+fmt(base[key])+' → '+fmt(now[key]):''
  }
  const left=end=>end==null?'持续':end>turn?(end-turn)+' 回合':'本回合'
  function add(name,type,from,tags,detail,time='持续',key='star',clean='不可净化',active=true){
    rows.push({name,type,from,tags:tags.filter(Boolean),detail,time,key,clean,active})
  }
  auroraStatuses(u,state,add)
  for(const s of u.状态||[]){
    const es=s.生效效果||s.效果||[],lines=es.map(effectLine)
    const neg=s.负面===true||[...(s.效果||es),...(s.触发规则||[]).flatMap(t=>t.执行效果||[])].some(e=>{
      if(e.叠加类别&&e.叠加类别!=='常规属性变化'||e.伤害乘区&&e.伤害乘区!=='加算区')return false
      if(e.类型==='造成伤害')return true
      if(e.类型==='改变伤害')return e.伤害方向==='造成'?e.倍率<1:e.倍率>1
      if(e.类型==='属性修正')return ['攻击','魔攻','防御','抗性','速度','命中','闪避','暴击率','暴击伤害'].includes(e.属性)&&e.数值<(e.计算方式==='乘算'?1:0)
      return ['穿透','抵抗','闪避'].includes(e.类型)&&e.比例<0
    })
    const passive=['被动','形态','领域'].includes(s.来源用途)
    const clean=neg&&s.生效&&s.可解除!==false&&s.可净化!==false&&!s.memMark&&!/黑星|精神崩溃|濒死|失衡/.test(s.名称)&&!passive
    const details=es.map(e=>e.属性&&diff(e.属性)).filter(Boolean)
    for(const t of s.触发规则||[])details.push(t.时机+' · '+(t.执行效果||[]).map(effectLine).join('，'))
    if(s.pin)lines.push('置顶 ×1')
    if(s.extended)lines.push('已续时')
    if(s.memMark)lines.push('×1.3')
    const operationMark=(u.状态||[]).find(mark=>mark.memMark&&mark.生效&&['应援','捣乱'].includes(mark.名称));
    if(operationMark&&!s.memMark&&!passive&&((operationMark.名称==='应援'&&!neg)||(operationMark.名称==='捣乱'&&neg)))lines.push('×1.3')
    const n=s.剩余回合??s.持续回合
    const tagPills=lines.length?lines:(Array.isArray(s.效果标签)&&s.效果标签.length?s.效果标签:['层数 ×'+(s.层数||1)])
    add(s.名称,passive?s.来源用途:neg?'减益':'增益',s.施加者||s.来源技能||me,tagPills,
      [...details,s.效果说明||s.说明,s.memMark?((s.depth===0?'直授 · 可接力':s.depth===1?'一级接力':'二级接力')+' · '+(s.名称==='应援'?'增益、护盾、持续治疗 ×1.3':'减益、持续伤害 ×1.3')):'',s.层数>1&&!(s.效果说明||'').includes('当前 ')?'叠加 '+s.层数+' 层':''].filter(Boolean).join(' · ')||'生效层数 '+(s.层数||1),
      s.生效===false?'未生效':n!=null?n+' 回合':'持续',s.memMark?'bolt':neg?'down':'star',clean?'可净化':'不可净化',s.生效!==false)
  }
  for(const s of u.护盾列表||[])if(s.数值>0){
    const srcName=shieldOrigin(s,state)
    const owner=state.单位.find(t=>t.出场称呼===srcName)
    const roleColor=owner?srcName+' · 护盾':'护盾'
    const turns=s.bandTurns??s.剩余回合
    const when=turns!=null?turns+' 回合':s.windEnd!=null?left(s.windEnd):s.stageKey==='爱的谎言'&&u.loveShield?.end!=null?left(u.loveShield.end):'剩余 '+s.数值
    const shDetail=(s.说明||('「'+shieldName(s)+'」会先吸收'+(s.承伤类型||'全部')+'类型的伤害。'))+' 当前盾值 '+s.数值+'，约为生命上限的 '+Math.round(100*s.数值/Math.max(1,now.最大生命))+'%。'+(s.计时节点?' 每次'+s.计时节点+'时扣除一回合。':'')
    add(shieldName(s),'护盾',srcName,['盾值 '+s.数值,(s.承伤类型||'全部')+'伤害',roleColor],shDetail,when,s.windKey?'wind':owner&&roleOf(owner)==='char-oshi-ai'?'heart':'guard')
  }
  if(!living(u))return rows
  if(u.fanStage){
    const rank=u.fanStage,k=base.攻击>=base.魔攻?'攻击':'魔攻'
    const from=Object.entries(u.fanProgress||{}).filter(([,v])=>v.inside||v.until>=turn).map(([n])=>n).join('、')||ai
    add('粉丝 ★'+['','Ⅰ','Ⅱ','Ⅲ'][rank],'光环',from,['回合初 AP +1',rank>=2?k+' +20%':'',rank===3?'生命 +10%':'',rank===3?'护盾 +15%':''],rank>=2?diff(k):'粉丝阶级 1 / 3','在场','heart')
  }
  if(role==='ai'){
    const n=u.stageStars||0
    add('天生被爱着的主角','被动',me,['魔攻 +'+(n>=9?50:n>=6?30:n>=3?20:n?10:0)+'%',n>=9?'回合初 AP +1':''],diff('魔攻')+' · 光环半径 '+(u.everlasting?5:4)+' 格','星光 '+n,'heart')
  }
  if(role==='ruby'){
    const tier=u.afterglow>turn?4:Math.min(4,Math.floor((u.starlight100||0)/2500))
    if(tier)add(u.afterglow>turn?'余辉':tier===4?'超新星':'星光','专属',me,['攻击 +'+[0,10,20,35,50][tier]+'%','速度 +'+tier*5+'%','闪避 +'+tier*5+'%',tier===4?'回合初 AP +1':''],diff('攻击')+' · '+diff('速度'),u.afterglow>turn?left(u.afterglow):'星光 '+u.starlight100/100)
  }
  if(role==='frill'){
    add('锐目鉴锋','被动',me,['暴击率 +'+(u.edgePlus?20:15)+'%','暴击伤害 +'+(u.edgePlus?25:15)+'%'],'暴击率 '+percent(base.暴击率)+' → '+percent(now.暴击率)+' · 暴伤 '+percent(base.暴击伤害)+' → '+percent(now.暴击伤害),'常驻','sword')
    if(u.opening)add('银弧见隙','联动',me,['对破绽暴击率 +35%','击杀返还 1 AP','专注 +'+(u.edgePlus?30:25)],'目标 '+u.opening+' · 连斩 '+(u.kills||0)+' 次',u.markTurns+' 回合','target')
  }
  if(role==='aqua')add('危机预案','被动',me,['持有 ≥1 层危机预案时可触发代为承伤','每层提供 25% 减伤'],'持有 ≥1 层危机预案时可触发代为承伤，每层提供 25% 减伤（当前 '+(u.plans||0)+' / 4 层）','触发时','guard')
  if(role==='kana')add(u.leading?'主角 · 聚光':'配角 · 托戏','形态',me,u.leading?['攻击 +25%','速度 +10%','每层连演 +'+(u.kanaGrowth?20:15)+'%']:['托戏增伤 +15%'],u.leading?diff('攻击')+' · 连演 '+(u.chain||0)+' / 3':'托戏目标 '+(u.kanaSupport||'未指定'),'在场','moon')
  if(role==='mem')add('双向运营链','被动',me,['运营 1.3×'],'本轮接力 '+(u.memLedger?.round===state.轮次?u.memLedger.used:0)+' / '+(u.memBreakout?3:2),'常驻','bolt')
  const manDist=(a,b)=>Math.abs((a.位置?.列??a.col)-(b.位置?.列??b.col))+Math.abs((a.位置?.行??a.row)-(b.位置?.行??b.row))
  const ikuyoHost=state.单位.find(t=>living(t)&&t.档案ID==='char-ikuyo'&&manDist(u,t)<=(t.bandWeapon?4:3))
  if(ikuyoHost&&u.阵营===ikuyoHost.阵营){const m=ikuyoHost.meter||0;add('喜多光环','光环',ikuyoHost.出场称呼,['命中 +15','双攻 +'+(10+2*m)+'%'],'处于喜多郁代 '+(ikuyoHost.bandWeapon?4:3)+' 格光环内，命中 +15、攻击与魔攻提高 '+(10+2*m)+'%。','在场','star')}
  if(ikuyoHost&&u.阵营!==ikuyoHost.阵营)add('喜多光环·眩目','光环',ikuyoHost.出场称呼,['闪避 -15%','伤害 -8%'],'处于喜多郁代光环范围内，闪避率 -15%、造成伤害 -8%。','在场','down')
  const seikaHost=state.单位.find(t=>living(t)&&t.档案ID==='char-seika'&&t.阵营===u.阵营)
  if(seikaHost&&(manDist(u,seikaHost)<=(seikaHost.bandWeapon?3:2)||(state.pillars||[]).some(p=>p.side===u.阵营&&manDist(u,p)<=2))){
    add('星幕庇护','光环',seikaHost.出场称呼,['双防 +12%','被暴击 -15%','门禁反击'],'受伊地知星歌或友方音柱/星锚庇护：双防 +12%、被暴击率 -15%，受击可触发门禁斥力反击。','在场','guard')
  }
  const paHost=state.单位.find(t=>living(t)&&t.档案ID==='char-pa-san'&&t.阵营===u.阵营&&manDist(u,t)<=(t.bandWeapon?4:3))
  if(paHost)add('现场声检','光环',paHost.出场称呼,['命中 +8','魔力消耗 -10%'],'处于 PA 小姐 '+(paHost.bandWeapon?4:3)+' 格声检范围内，命中 +8、技能魔力消耗 -10%。','在场','bolt')
  if(u.档案ID==='char-eriri'){
    const colors=new Set((state.单位||[]).filter(x=>living(x)&&x.召唤者===u.出场称呼&&x.eririColor).map(x=>x.eririColor)).size
    if(colors>=3)add('全彩画境','光环',u.出场称呼,['魔攻 +30%','暴击 +15%','绘灵回血 10%'],'三原色绘灵齐聚场上，魔攻 +30%、暴击 +15%，回合末绘灵回复 10% 最大生命。','在场','star')
    else if(colors===2)add('撞色灵感','光环',u.出场称呼,['魔攻 +14%','暴击 +8%'],'场上存在 2 色绘灵，魔攻 +14%、暴击 +8%。','在场','star')
    else if(colors===1)add('单色起稿','光环',u.出场称呼,['魔攻 +6%'],'场上存在 1 色绘灵，魔攻 +6%。','在场','star')
  }
  const utahaMark=(state.roseMarks||[]).find(m=>m.side!==u.阵营&&Math.abs(u.位置.列-m.col)+Math.abs(u.位置.行-m.row)<=1)
  if(utahaMark)add('情节拘束','领域',utahaMark.ownerId,['移动 -1 格','受魔伤 +10%'],'身处霞之丘诗羽蔷薇伏笔格或相邻 1 格，移动力 -1、受到魔法伤害 +10%。','在场','down')
  const gateHost=state.单位.find(t=>living(t)&&t.gate&&t.gate.turns>0&&(t.gate.master?manDist(u,t.gate):Math.max(Math.abs(u.位置.列-t.gate.列),Math.abs(u.位置.行-t.gate.行)))<=t.gate.radius)
  if(gateHost){
    const gm=!!gateHost.gate.master,allyGate=gateHost.阵营===u.阵营
    add(gm?'主控静噪场':'静噪结界','领域',gateHost.出场称呼,allyGate?(gm?['暴伤 +15%','回合初 +10 MP']:['暴伤 +10%']):['移动 -1 格','受雷伤 +15%','叠信号衰减'],allyGate?(gm?'友方暴击伤害 +15%，回合初回复 10 魔力。':'友方暴击伤害 +10%。'):'敌方移动 -1 格、受到雷属性伤害 +15%，每回合叠加信号衰减。',gateHost.gate.turns+' 回合',allyGate?'bolt':'down')
  }
  for(const friendly of [true,false]){
    const domain=peers.filter(t=>t.domain&&(t.阵营===u.阵营)===friendly&&Math.abs(t.domain.列-u.位置.列)+Math.abs(t.domain.行-u.位置.行)<=t.domain.radius).sort((a,b)=>b.当前数值.魔攻*(b.windPlus?.55:.4)-a.当前数值.魔攻*(a.windPlus?.55:.4))[0]
    if(domain)add('风障领域','领域',domain.出场称呼,friendly?['回合初移动 +1 格','双方同在阵内受伤 -10%','薄盾 '+(domain.windPlus?55:40)+'% 魔攻','闪避率 +'+(domain.windPlus?20:15)+'%']:['敌方移动 -1 格'],'阵心 '+domain.domain.列+'，'+domain.domain.行+' · 半径 '+domain.domain.radius+' 格 · 回合初结算移动',domain.domain.left+' 回合','wind')
  }
  const guards=peers.filter(t=>u.护盾列表?.some(s=>s.windSource===t.出场称呼&&s.数值))
  if(guards.length)add('风障保护','联动',guards.map(t=>t.出场称呼).join('、'),['受到伤害 -'+(guards.some(t=>t.windPlus)?15:10)+'%'],'持有风障盾 '+u.护盾列表.filter(s=>s.windSource).reduce((n,s)=>n+s.数值,0),'持盾时','guard')
  for(const v of peers){
    if(v.opening===me)add('破绽','标记',v.出场称呼,['对方暴击率 +35%'],'标记者穿透 +'+(v.edgePlus?25:15)+'%',v.markTurns+' 回合','target')
    if(v.kanaSupport===me)add('托戏','标记',v.出场称呼,['队友增伤 +15%'],'对应目标 1 名','待消耗','moon')
    const n=u.insight?.[v.出场称呼]
    if(n)add('看穿','标记',v.出场称呼,['对方增伤 +'+n*10+'%'],'每层 10% · 当前 '+n+' / 5 层','×'+n,'eye')
  }
  const a=u.akaneAnalysis
  if(a)add(a.active?'演绎':'分析记录','联动',a.targetName,['同步率 '+percent(a.ratio)],'继承比例 '+percent(a.ratio)+' · '+(a.active?'使用独立资源':'保留分析结果'),'记录','book')
  if(living(u)){
    for(const [name,detail] of mechanicCards(u,state,true,true)){
      const tag=detail.match(/(?:[+×]\s?)?\d+(?:\.\d+)?(?:%| 格| 星光| 星| 层| AP| 专注| 回合| 次| 个百分点)/g)
      add(name,'联动',me,tag||['同场联动'],detail,'条件触发','heart')
    }
  }
  if(u.order){
    const {source,mode,steps,end,bonus}=u.order
    add('战术指令 · '+{attack:'强攻',defend:'固守',move:'机动'}[mode],'指令',source,[mode==='move'?'移动 +'+steps+' 格':(mode==='attack'?'主动增伤 +':'受到伤害 -')+percent(bonus)],mode==='move'?'下次行动初增加 '+steps+' 格':'下一次对应主动伤害 · 倍率调整 '+percent(bonus),left(end),mode==='defend'?'guard':mode==='move'?'move':'sword')
  }
  for(const [k,name,tags,from,detail,negative,end,sign] of [
    ['loveShield','爱的谎言',['受到伤害 -'+percent(u.loveShield?.reduce)],ai,'当前盾值 '+u.护盾],
    ['trueLove','真实的爱',['生命 +'+Math.floor(u.trueLove?.heal||0),'治疗 ×'+u.trueLove?.boost],ai,'剩余恢复 '+u.trueLove?.ticks+' 次'],
    ['miracle','奇迹',['增伤 +'+percent(u.miracle?.bonus),'专注 +'+u.miracle?.focus],ai,'每次恢复生命 '+Math.floor(u.miracle?.heal||0),false,turn+(u.miracle?.ticks||0)],
    ['illusion','幻惑',['命中 -'+percent(u.illusion?.rate)],ai,'命中倍率 ×'+(1-(u.illusion?.rate||0)),true],
    ['tacticalGap','战术破绽',['防御 -15%'],u.tacticalGap?.source||aqua,diff('防御'),true],
    ['stableUntil','生命稳定',['受到伤害 -'+percent(u.stableRate)],aqua,'急救触发阈值 20%',false,u.stableUntil,'heal'],
    ['slowNext','战术反制',['移动 -1 格'],aqua,'下次行动初生效 1 次',true,turn+1],
    ['nextBoost',u.nextBoost?.partner?'最佳搭档':u.nextBoost?.encore?'全场安可':'聚光',['主动增伤 +'+percent(u.nextBoost?.bonus)],kana,'下次攻击生效 1 次'],
    ['hesitation','犹豫',['主动伤害 -40%'],kana,'主动增伤区 -40%',true,u.hesitation],
    ['stepDodge','星舞步',['闪避 +10%'],me,'本次舞步 +10%',false,turn+1],
    ['gale','逆风',['造成伤害 -'+percent(u.gale),'移动 -1 格'],mi,'回合初移动 -1 格',true],
    ['stall','滞风',['移动 -1 格','禁止额外位移'],mi,'最低保留 1 格移动',true],
    ['pressure','威慑风压',['攻击 -15%','魔攻 -15%'],mi,diff('攻击')+' · '+diff('魔攻'),true],
    ['windDefense','风幕护持',['防御 +15%','抗性 +15%'],mi,diff('防御')+' · '+diff('抗性')],
    ['blindWind','乱流',['命中 -15%'],mi,diff('命中'),true],
    ['bastion','风城庇护',['受到伤害 -20%','异常抗性 +20%'],mi,'风城庇护 2 回合'],
    ['tear','撕裂',['受到物理伤害 +15%'],source('frill','不知火芙莉露'),'物理承伤区 +15%',true],
    ['sharp','锋芒',['命中 +15%','暴击率 +20%'],me,diff('暴击率')],
    ['keen','锐意',['暴击率 100%','暴伤 +20%'],me,'下次主动物理攻击 1 次'],
    ['calm','见切步',['闪避 +25%'],me,'闪避加成 25%'],
    ['improv','即兴改编',['演绎倍率 ×1.25'],me,'下次演绎 1 次',false,u.improv],
    ['resonance','共情侧写',['看穿每层 +10%'],u.resonance?.owner,'共享看穿，最多 5 层'],
    ['rehearsal','行为预演',['每层减伤 10%'],u.rehearsal,'看穿 '+(u.insight?.[u.rehearsal]||0)+' / 5 层',true],
    ['pendingAP','节奏掌控',['预约 AP '+deltaText(u.pendingAP,false)],source('mem','MEM啾'),'下次行动 AP '+deltaText(u.pendingAP,false)],
    ['pendingEncore','安可',['预约 AP +'+u.pendingEncore],ai,'下次行动获得 '+u.pendingEncore+' AP'],
    ['twinAP','双星同耀',['预约 AP +'+u.twinAP],me,'下次行动获得 '+u.twinAP+' AP']
  ])if(u[k])add(name,negative?'减益':'增益',from,tags,detail,left(end??u[k]?.end??u[k+'Until']),sign||(negative?'down':'star'),['gale','stall','pressure','blindWind','tear'].includes(k)?'预算重整可净化':'不可净化')
  return rows
}
function boardBadge(u,state){
  if(!living(u))return ''
  const id=roleOf(u),widget=resource(u,state,id),tint=widget?.color||tone(u)
  const rows=effectsOf(u,state).filter(x=>x.active)
  const insight=Math.max(0,...Object.values(u.insight||{}))
  const extra=state.单位.some(a=>a.出场称呼===state.当前行动者&&shortRole(roleOf(a))==='aqua'&&a.阵营!==u.阵营)&&u.拆解增伤?'拆解 +'+u.拆解增伤+'%':''
  const title=rows.map(x=>x.name+' · '+x.tags.join(' / ')+' · '+x.time).join('\n')
  return `<i class="oshi-base ${u.leading?'lead':''} ${widget?.hot?'hot':''} ${shortRole(id)}" style="--ring:${tint}">${Array.from({length:Math.min(4,u.plans||0)},(_,i)=>`<b style="--angle:${i*90}deg"></b>`).join('')}</i>
    <span class="oshi-tags" aria-label="${esc(title)}">${rows.slice(0,3).map(x=>`<i class="${x.key==='bolt'?'operated':''}" data-kind="${x.type}" data-symbol="${x.key}">${icon(x.key)}</i>`).join('')}${rows.length>3?'<b>+'+(rows.length-3)+'</b>':''}${rows.length?`<span class="buff-tip">${esc(title)}</span>`:''}
    ${insight||extra?`<span class="insight">${insight?'洞察 '+insight+'/5':''} ${extra}</span>`:''}</span>`
}
function skillIcon(s){
  const str=[s.名称,s.用途,s.武器类型,s.效果?.[0]?.元素].join(' ')
  const key=[['heal',/救护|对症|治疗|真实的爱/],['wind',/风/],['guard',/护盾|防护|虚假的爱/],['eye',/分析|看穿|速写|谎言/],['book',/演绎|魔导书|诠释|侧写/],['move',/舞步|位移|切换|调度/],['fire',/火|爆发/],['bolt',/雷|应援|恶作剧|传播/],['star',/星|偶像|光|魔法/],['sword',/剑|刀|攻击/]].find(([,re])=>re.test(str))?.[0]
  return icon(key||'star')
}
function shapeText(s){
  if(s.id==='ult-yumiko-solar-cannon')return '直线 '+(s.范围?.长度||6)+' × 3'
  if(s.id==='ult-ryo-silent-bassline')return '横贯整行 8 格'
  if(s.id==='skill-ryo-dual-pierce')return '直线 4 格穿透 · 至多 3 人'
  if(s.id==='ult-ikuyo-solar-encore')return '全队治疗 · 自身 R4 敌伤'
  if(s.id==='ult-seika-starry-never-closes')return '自身 R3 + 音柱/星锚 R3'
  if(s.id==='skill-seika-starry-curtain')return '自身 R3 + 音柱/星锚 R2'
  if(s.id==='char-nijika-cymbal-detonate'||s.id==='char-nijika-encore-crescendo')return '音柱 3×3 爆破'
  if(s.id==='char-nijika-accent-gather')return '音柱 R2 聚怪'
  const r=s.范围||{}
  if(s.id==='char-oshi-mem-all-trending'||s.id==='kana-active-08'&&s.目标==='自己')return '全场联动'
  if(r.半径)return 'R'+r.半径+' '+r.形状
  if(r.宽)return r.宽+'×'+r.高+' 方形'
  return (r.形状||'单体')+(r.长度||'')
}
function costBadges(u,s,{ap=s.行动消耗,mp=s.资源消耗?.魔力,focus=s.资源消耗?.专注值}={}){
  const rows=[['◆ AP',s.消耗全部行动点==='是'?Math.max(3,u.当前行动点):ap,u.当前行动点,'#ffda91'],['MP',mp,u.当前资源.魔力,'#38bdf8'],['专注',focus,u.当前资源.专注值,'#f59e0b'],['星光',s.starCost,(u.starlight100||0)/100,'#ff92b1'],['CD',s.冷却回合,Infinity,'#aec4d8']]
  if(s.arIgnite)rows.push([s.groupIndex===7?'双色拨片 · 免专注 · 引爆 +18%':'双色拨片 · 引爆 +18%',0,Infinity,'#94e5ce'])
  return '<div class="pills">'+rows.filter(([k,v])=>v||k==='◆ AP'||k.startsWith('双色拨片')).map(([k,v,n,c])=>`<span class="${v>n?'lack':''}" style="color:${c}">${k}${k.startsWith("双色拨片")?"":" "+num(v)}</span>`).join('')+'</div>'
}
function skillLines(s,u,mode){
  if(s.动作描述&&(/^(char|basic|skill|ult)-(kikuri|hitori|nijika|ryo|ikuyo|seika|pa-san|eriri|utaha|megumi|izumi|michiru)-/.test(s.id)||/^char-(akane|oshi-(ai|aqua|ruby|kana|mem|miyako|frill))-basic-/.test(s.id)))return [s.动作描述]
  const main=mode?mode==='主角':u.leading
  const power=[0,1.8,2.2,2.6][u.topFan||0]
  const extra={
    '心理速写':'立即将目标的看穿叠至 5 层',
    '破绽演算':'每层看穿提供 5% 穿透',
    '行为预演':'对方攻击自己时，每层看穿降低 10% 主动伤害',
    '即兴改编':'下次演绎伤害倍率 ×1.25',
    '双重角色':'指定目标持有的 1 项可借用主动技能，加入演绎列表',
    '共情侧写':'目标共享赤音的看穿，持续 2 回合；同时只能维持 1 人',
    '自我诠释':'完全沉浸后解除当前演绎，进入本色。获得独幕·星夜璀璨，R2 范围魔法伤害 180%',
    '病毒式传播':'选中 1 名带有有效增益（友方）或减益（敌方）的单位作为源头，将其身上 1 个可运营限时状态复制给其 2 格内最多 2 名同阵营单位（持续至多 2 回合）',
    '持续营业中':'指定可运营状态延长 1 回合，每个状态限 1 次',
    '反转式剪辑':'移除原状态，按反向 75% 强度重建 1 回合',
    '热搜置顶':'中心 2 格内最多 3 名同阵营目标，未续时的状态延长 1 回合，置顶抵挡 1 次移除',
    '节奏掌控':'同时影响 2 格内最近的异阵营单位。友方预约 AP +1，敌方预约 AP −1',
    '全场热度爆发':'覆盖场上所有存活单位，分别施加应援和捣乱',
    '闪耀宣言':'主动命中积累星光，首次基础 +8，后续 +12',
    '星光二重奏':'阿库娅本轮已命中该目标时，追加 85% 的 1 段攻击',
    '星舞步':'沿合法路径移动至多 2 格，闪避 +10%，每回合最多按 4 步积累星光',
    '追梦流星':'攻击后可再移动至多 2 格，不消耗普通移动额度',
    '独占舞台':'下次移动额度按命中人数增加，最多 +3 格',
    '超新星绽放':(mode==='极耀'?'集中攻击 1 名相邻敌人':'以自身为中心释放星光')+'。结算后进入 2 回合余辉，保留满档加成',
    '虚假的爱':'按粉丝 0 至 Ⅲ 阶提供魔攻 120% / 150% / 180% / 220% 的盾，减伤 0 / 10 / 15 / 20%，持续 2 回合。舞台 6 / 9 星时盾量 ×1.2 / 1.3',
    '真实的爱':'立即治疗并追加 2 次恢复。按粉丝阶位回复魔攻 60% / 75% / 90% / 100%，Ⅱ、Ⅲ 阶分别净化 1、2 项负面状态',
    '谎言':'按最高粉丝阶位附加幻惑，命中降低 5% / 10% / 15%，持续 1 回合',
    '安可':'下次行动按粉丝阶位追加 1 至 3 AP，自身取场上最高阶，唯一的星光额外 +1',
    '偶像':'需要 9 星。范围内友方获得奇迹 3 回合，每次恢复魔攻 35% / 50% / 70% / 85% 的生命及 10 / 15 / 20 / 30 专注，增伤 15% / 20% / 25% / 30%',
    '临场切换':'回合开始、首次行动前可在配角与主角间切换',
    '对手戏':'主角连演 ≥2 或配角有队友同轮先攻时，追加 70% 的 1 段攻击',
    '压轴剑技':'主角连演 ≥3 或配角有 2 名队友同轮先攻时，追加 90% 的 1 段攻击',
    '五秒落泪':main?'恢复 20 专注，连演 +1，下次主动伤害 +30%':'令敌人犹豫，下次主动伤害 -40%',
    '演出安排':main?'连演 ≥2 时追加 60% 的 1 段攻击':'指定最佳搭档，下次主动增伤 +25%',
    '此刻，万众瞩目':main?'白炽聚光集中攻击相邻单体':'全体其他友方获得安可，下次主动增伤 +30%',
    '精准切入':'命中后施加战术破绽，防御 -15%',
    '苍星连斩':'命中带战术破绽的目标，追加 70% 的 1 段攻击',
    '战术反制':'命中有减益的敌人，使其下次移动额度 -1 格',
    '战术指令':(mode==='机动'?'下次行动移动 +'+(u.aquaGrowth?3:2)+' 格':(mode==='固守'?'下次受到主动伤害 -':'下次主动增伤 +')+(u.aquaGrowth?30:25)+'%')+(u.mutualWatch?'。双向守望对玩家再增加 10 个百分点或 1 格':''),
    '基础救护':'治疗目标最大生命的 15% + 自身魔攻的 50%',
    '对症处理':'净化 1 项可选负面状态，治疗目标最大生命的 10% + 魔攻的 50%',
    '紧急救护':'治疗目标最大生命的 25% + 魔攻的 80%，生命 ≤20% 时获得生命稳定，减伤 '+(u.aquaGrowth?40:30)+'%',
    '归途的誓言':'治疗友方最大生命的 15% + 魔攻的 50%，危急目标获得生命稳定'
  }[s.名称]
  const lines=(s.效果||[]).map(e=>effectLine(s.名称==='谎言'?{...e,威力:[1,1.15,1.35,1.6][u.topFan||0]}:s.名称==='偶像'?{...e,威力:power}:e))
  if(extra)lines.push(...extra.split('。'))
  else if(s.动作描述&&!s.动作描述.includes(' · '))lines.push(...s.动作描述.split('。'))
  for(const key of ['ally','enemy'])if(s[key])lines.push((key==='ally'?'友方':'敌方')+' · '+s[key].效果.map(effectLine).join('，')+' · '+s[key].持续回合+' 回合')
  if(/救护|对症处理|归途的誓言/.test(s.名称))lines.push('目标生命 ≤40% 时治疗 ×1.25，≤20% 时 ×1.5')
  if(s.说明&&s.说明!==s.动作描述)lines.push(s.说明)
  return [...new Set(lines.filter(Boolean))].length?[...new Set(lines.filter(Boolean))]:[s.动作描述||s.用途+' · '+s.目标]
}
// Build an empty, centered projection. The live board, skill and engine never move.
// A detached projection ignores walls and the actor's live board edge. Targeting
// on the actual battlefield continues to use computeRangePreview and 预测行动.
function rangeDiagram(engine,actor,skill,options,leading){
  if(skill.id==='skill-ebina-dual-storyboard'&&engine?._分镜连线){
    const pair=engine._分镜搭档(actor)
    const line=engine._分镜连线(actor)
    const current=engine._地图()
    const tiles=Array.from({length:current.行*current.列},(_,i)=>{
      const q={列:i%current.列+1,行:Math.floor(i/current.列)+1}
      const k=sameCell(q,actor.位置)?'origin':pair.some(t=>sameCell(t.位置,q))?'reach':line.some(p=>sameCell(p,q))?'impact':''
      return '<i class="'+k+'"></i>'
    }).join('')
    const label=pair.length===2?pair.map(t=>esc(t.出场称呼)).join(' × '):'需要两名在场搭档'
    return '<div class="diagram" data-variant="partners"><b>星盘连线 · 当前站位</b><div class="mini8" style="grid-template-columns:repeat('+current.列+',1fr);grid-template-rows:repeat('+current.行+',1fr)">'+tiles+'</div><small>'+label+'</small><small>点选射程内的搭档，连线只伤敌方</small></div>'
  }
  const origin={列:4,行:5}
  function project(n,center){
    const view=Object.create(engine)
    const u={...actor,位置:center,leading,技能:[skill],starlight100:Math.max(actor.starlight100||0,100*(skill.starCost||0)),
      domain:actor.domain?{...actor.domain,...center}:null}
    view._预测=true
    view._场={...engine._场,地图:{列:n,行:n},单位:[u]}
    const all=view._所有格()
    let points=view.可选落点(u.出场称呼,skill.名称,options)
    // A locked form can still explain its geometry without making it usable.
    if(!points.length&&skill.id==='char-akane-dual-role'){
      points=all.filter(q=>{try{view._几何(u,skill,q);return true}catch{return false}})
    }
    const aim=points.filter(q=>!sameCell(q,center)||
      skill.目标==='自己'&&skill.范围.形状!=='位移'||skill.作用自身!=='否'&&skill.目标!=='敌方单体')
    const point=aim.find(q=>q.列===center.列&&q.行===center.行-1)||aim.find(q=>!sameCell(q,center))||center
    const full=shapeText(skill)==='全场联动'
    let impact=full?all:view._范围(u,skill,skill.目标==='自己'&&skill.范围.形状!=='位移'?center:point)
    if(skill.id==='ult-ryo-silent-bassline')impact=all.filter(q=>q.行===center.行)
    else if(skill.id==='skill-ryo-dual-pierce')impact=all.filter(q=>q.列===center.列&&q.行<center.行&&center.行-q.行<=4)
    else if(skill.id==='ult-ikuyo-solar-encore')impact=all.filter(q=>Math.abs(q.列-center.列)+Math.abs(q.行-center.行)<=4)
    else if(skill.id==='char-nijika-cymbal-detonate'||skill.id==='char-nijika-encore-crescendo')impact=all.filter(q=>Math.abs(q.列-point.列)<=1&&Math.abs(q.行-point.行)<=1)
    else if(skill.id==='char-nijika-accent-gather')impact=all.filter(q=>Math.abs(q.列-point.列)+Math.abs(q.行-point.行)<=2)
    return {all,aim,impact}
  }
  const {all,aim,impact}=project(8,origin)
  const tiles=all.map(q=>`<i class="${sameCell(q,origin)?'origin':impact.some(p=>sameCell(p,q))?'impact':aim.some(p=>sameCell(p,q))?'reach':''}"></i>`).join('')
  // R4 and R5 have diameters of nine and eleven. Show the entire footprint
  // alongside the 64 legal board cells without compressing the cell scale.
  const radius=Math.max(skill.范围.半径||0,skill.射程||0)
  let note=''
  if(radius>=4&&radius<=7){
    const center={列:radius+1,行:radius+1},n=radius*2+1
    const flat=project(n,center)
    const coverage=skill.范围.半径>=4
    const cells=coverage?flat.impact:flat.aim
    const shape=cells.map(q=>'M'+(q.列-1)+' '+(q.行-1)+'h1v1h-1Z').join('')
    note=`<span class="full-shape"><svg viewBox="0 0 ${n} ${n}" aria-hidden="true"><path d="${shape}" fill="${coverage?'var(--unit)':'#67f5c7'}"/><rect x="${radius}" y="${radius}" width="1" height="1" fill="#061637"/></svg>${coverage?'完整命中':'完整射程'} R${radius}</span>`
  }
  return `<div class="diagram" data-variant="${esc(options.mode||options.variant||'')}"><b>8 × 8　范围预览</b><div class="mini8">${tiles}</div><small>◆ 自身　┄ 射程　■ 命中</small>${note}</div>`
}
function statCards(u,stats){
  const group=(name,rows)=>`<section class="stat-block"><h4>${name}</h4><div>${rows.map(([k,v])=>`<div class="sao-frame"><small>${esc(k)}</small><strong>${esc(v??'—')}</strong></div>`).join('')}</div></section>`
  const dims=Object.entries({STR:'力量',DEX:'灵巧',AGI:'敏捷',VIT:'体质',INT:'智力',WIL:'意志'}).map(([k,label])=>[label,u.六维?.[k]??u.六维?.[label]])
  const stat=k=>[displayAttr[k]||k,stats[k]==null?'—':k.startsWith('暴击')?percent(stats[k]):Math.round(stats[k]*100)/100]
  return group('基础六维',dims)+group('攻防与机动',[...['攻击','魔攻','防御','抗性','速度'].map(stat),['移动额度',u.当前移动额度+' / '+u.移动额度上限]])+
    group('命中 · 闪避 · 双暴',['命中','闪避','暴击率','暴击伤害'].map(stat))+
    '<p class="vitals">'+['生命','魔力','专注值'].map(k=>k+' '+num(u.当前资源[k])+' / '+num(stats['最大'+k])).join('　 · 　')+'</p>'
}
function statusCards(u,state){
  const rows=effectsOf(u,state)
  const pills=tags=>'<div class="pills">'+tags.map(t=>`<span class="${t.includes('×1.3')?'mem-boost':/[-−]\d/.test(t)?'negative':t.includes('盾')?'shield':t.includes('暴')?'critical':''}">${esc(t)}</span>`).join('')+'</div>'
  const summary=[]
  if(u.护盾)summary.push('当前盾值 '+u.护盾)
  for(const key of ['攻击','魔攻','防御','抗性','速度','命中','闪避','暴击率','暴击伤害']){
    const before=u.常态数值[key],after=u.当前数值[key]
    if(before==null||after==null||Math.abs(before-after)<.00001)continue
    summary.push(key+' '+deltaText(key.startsWith('暴击')?after-before:before?after/before-1:after,!!before||key.startsWith('暴击')))
  }
  const tags=rows.filter(x=>x.time!=='条件触发'&&x.active&&x.type!=='护盾').flatMap(x=>x.tags).filter(t=>!/^(攻击|魔攻|防御|抗性|速度|命中|闪避|暴击率|暴击伤害) /.test(t)||!summary.some(x=>x.split(' ')[0]===t.split(' ')[0]))
  const total=[...new Set([...summary,...tags])]
  return `<section class="summary sao-frame"><h4>当前效果汇总 <small>${rows.filter(x=>x.active).length} 项生效</small></h4>${pills(total.length?total:['无额外修正'])}</section>
   <div class="card-pair">${rows.map(x=>`<section class="star-card sao-frame ${x.active?'':'inactive'}"><h4>${icon(x.key)}${esc(x.name)}<small>${esc(x.type)}</small></h4><b class="remaining">${esc(x.time)}</b>
     ${pills(x.tags)}<p>${esc(x.detail)}</p><footer>来源 · ${esc(x.from)}<span>${x.clean}</span></footer></section>`).join('')}</div>`
}
function mechanicCards(u,state,passive,linksOnly=false,engine=null){
  const role=shortRole(roleOf(u)),stars=u.stageStars||0,turn=state.轮次
  const ally=id=>state.单位.some(t=>living(t)&&t.阵营===u.阵营&&shortRole(roleOf(t))===id)
  const family=ally('ai')&&ally('ruby')&&ally('aqua')
  const mech={
    kikuri:['饮酒阶段','清醒、微醺、醉酒互斥，最终伤害依次为 '+(u.bandLove&&ally('player')?'70%':'50%')+'、80%、150%。','小酌与畅饮每回合共用一次。畅饮至少需要3 AP，消耗所有行动点。','每次攻击消耗1层醉意，所有伤害段共享50%加算。','鬼神醒觉抵挡一次致命伤，不会退阶。'],
    hitori:['动态 BPM','0–39 角落缩影，40–79 指板律动，80–100 吉他英雄。','安全距离施放音律攻击涨拍，英雄阶段射程增加1格。','独处时每回合一次省蓝20%，回复8专注。','掩蔽与护耳期间免疫掉拍。'],
    nijika:['节拍音柱','音柱持续3回合，阻挡敌方移动，己方射击可穿过。','每回合可立拍定柱两次。聚律、碎拍和安可需选自己的音柱。','鼓阵再次选择首格可只立一根。双柱连线持续2回合。','安可依次引响主柱4格内的其他己方音柱。'],
    ryo:['低音弦 · 静音定拍','当前低音弦 '+(u.meter||0)+' / 4。普攻与指节试音 +1 弦，双弦贯通命中 ≥2 人 +2 弦。','满 4 弦触发「静音定拍」：下一次冰属性物理攻击暴击率 +35%、额外无视 20% 物防（专属圣物 +20% 暴伤）。','攻击带「低音锚记」目标回 6 专注并返还 20% 魔力；满弦击杀再返 2 弦与 15 专注。','每层低音锚记降 8% 防御、提 5% 被暴击率；「省流连发」令下一次技能半蓝并追加 65% 追射。'],
    ikuyo:['耀阳 · 喜多光环','当前耀阳 '+(u.meter||0)+' / 5。施放技能 +1 耀阳（影响 ≥2 名友方时 +2），满 5 层终结技触发「太阳满溢」。','3 格内（圣物 4 格）友方命中 +15、双攻提高 '+(10+2*(u.meter||0))+'%；敌方闪避 -15%、伤害 -8%。','治疗溢出按 50% 转为「喜多光盾」（上限 25% 最大生命）；半血以下目标治疗量提高 '+(u.bandWeapon?'45%':'30%')+'。','满 5 耀阳施放「终极太阳安可！」耗 3 耀阳：全队 80% 魔攻护盾与 1 次负面免疫，并为指定友方 +1 临时 AP。'],
    seika:['星轨刻度 · 门禁斥力','当前星轨刻度 '+(u.meter||0)+' / 4。施放主动技能或触发撞障 +1 刻度；每点刻度提升光伤 +5%、护盾 +6%。','耗 2 刻度放置「星锚」并自动与虹夏音柱连结星鼓连线；对友方音柱施放则修复 50% 血量并引爆星音共鸣波。','自身 '+(u.bandWeapon?3:2)+' 格或友方音柱 2 格内友方双防 +12%、被暴击 -15%，受击触发「门禁斥力」反击并击退 1 格（每回合至多 '+(u.meter===4?3:2)+' 次）。','回合初自动为自身、低血友方与虹夏刷新「星辉护盾」；满 4 刻度施放终结技为虹夏 +1 临时 AP。'],
    'pa-san':['频段余振 · 推子过载','当前频段余振 '+(u.meter||0)+' / 4，当前推子档位 '+(u.boost?'+'+u.boost+' 档':'未推')+'。推子增压或相位校准可积攒余振。','施放「推子增压·过载调度」可自由切换 +1 档（1 AP / 8 MP，增伤 +35%、射程 +1）或 +2 档（2 AP / 14 MP，增伤 '+(u.bandWeapon?'+95%':'+80%')+'、范围与射程 +1、穿透 +30%）。','满 4 余振时本回合首次推子增压免魔力；对自身施放「相位校准」可令下次推子 -1 AP。','「静噪门限」与「主控静音」展开紫晶静噪结界：场内敌方移动 -1、叠「信号衰减」且受雷伤 +15%；友方暴伤 +10%（主控场 +15% 并回 10 魔力）。'],
    ruby:['星光五档','星光 0 / 25 / 50 / 75 / 100 对应五档，攻击提高 0 / 10 / 20 / 35 / 50%。','速度与闪避每档 +5%，100 星光时回合初额外获得 1 AP。','主动命中首次基础 +8，后续 +12。星光储量上限 '+(u.rubyGrowth?300:200)+'。','追梦流星、独占舞台、超新星分别消耗 25、50、100 星光。余辉保留最高档 2 回合。'],
    ai:['舞台星光','每名粉丝贡献对应阶位的星光。当前 '+stars+' 星，最高阶 '+(u.topFan||0)+'。','1 / 3 / 6 / 9 星使魔攻分别提高 10% / 20% / 30% / 50%。','3 / 6 / 9 星治疗倍率依次为 1.1× / 1.2× / 1.3×。','9 星开启奇迹舞台，回合初 +1 AP 并解锁偶像。'],
    aqua:['危机预案','当前 '+(u.plans||0)+' / 4 层。代为承伤时每层减伤 25%，结算后清空。','队友生命从 40% 以上降至 40% 或以下，每轮至多获得 1 次预案。','强攻、固守调整下一次对应伤害 '+(u.aquaGrowth?30:25)+'%，机动增加 '+(u.aquaGrowth?3:2)+' 格。','治疗目标生命不高于 40% / 20% 时，恢复量分别 ×1.25 / ×1.5。'],
    kana:['舞台形态','自身回合首次行动前可以临场切换。当前为'+(u.leading?'主角':'配角')+'。','配角托戏可使队友对目标主动增伤 15%。目标为'+(u.kanaSupport||'未指定')+'。','主角攻击 +25%，速度 +10%，首次主动攻击额外增伤 20%。','连演 '+(u.chain||0)+' / 3，每层主动增伤 '+(u.kanaGrowth?20:15)+'%。'],
    akane:['灵视演绎','分析另一名在场队友，继承其部分面板，当前同步率 '+percent(u.akaneAnalysis?.ratio||0)+'。','演绎独立记录星光、预案与连演，解除演绎后收起对应资源。','看穿最多 5 层，每层对该目标增伤 10%，破绽演算每层穿透 5%。','完全沉浸后可自我诠释，切回本色并获得独幕，射程 5 格、范围 R2。'],
    mem:['特殊机制 · 双向运营链','双向增幅：友方应援使符合条件的增益、护盾与持续治疗 ×1.3；敌方捣乱使符合条件的减益与持续伤害 ×1.3。','接力传导：持有应援的队友对其他友方施加增益，或对敌方施加减益时，自动传导应援 / 捣乱。','配额与层级：本轮接力 '+(u.memLedger?.round===turn?u.memLedger.used:0)+' / '+(u.memBreakout?3:2)+'；每名角色每轮最多接力 1 次，深度分一级 / 二级，新轮次刷新。','专属联动实时状态：应援接棒 '+(u.memLedger?.baton?'已接棒':'待触发')+'；真心共鸣 '+(u.memRomance?'生效':'未生效')+'；病毒式传播由玩家选定源状态及最多 2 名接收者。'],
    miyako:['风障领域','通常半径 2 格，绯幕风城扩大至 3 格。持续 '+(u.windPlus?4:3)+' 回合。','阵内友方行动初获得 '+(u.windPlus?55:40)+'% 魔攻的薄盾与 1 格移动，闪避率 +'+(u.windPlus?20:15)+'%。','阵内敌方移动 -1 格。双方同在阵内时友方承伤 -10%。','同类领域效果不重复叠加。当前风障剩余 '+(u.domain?.left||0)+' 回合。'],
    eriri:['三原色绘灵 · 灵感笔意','原生上限 3 只绘灵（持续 3 回合，回合末自动行动）。当前灵感笔意 '+(u.saekanoMeter||0)+' / 4。','满 4 灵感召唤自动耗 '+(u.saekanoRelic?'1':'2')+' 灵感免 AP 且免 MP（0 AP / 0 MP）升格「精修稿」（HP+25%、魔攻+20%、延寿+1T）。','三色共鸣：1 色魔攻 +6%，2 色 +14%/暴击 +8%，3 色齐聚「全彩画境」魔攻 +30%、暴击 +15%、回合末绘灵回 10% 生命。','普攻与主动技标记「焦色对象」并触发 1 只绘灵追击 75% 魔攻。'],
    utaha:['蔷薇伏笔 · 构思篇幅','棋盘埋设「蔷薇伏笔」（上限 '+(u.saekanoRelic?'5':'4')+' 枚），当前构思篇幅 '+(u.saekanoMeter||0)+' / 4。','未熟伏笔引爆 130%（十字 5 格）；下回合初晋升「熟成伏笔」，3×3 内有敌自动引爆 210% 魔攻 + 无视 '+(u.saekanoRelic?'25%':'20%')+' 魔防 + 2T 裂章，空地则高能待机 1 回合。','多米诺连锁每多 1 枚增伤 +15%（最高 +45%）并回 6 MP + 8 专注；主动合书引爆熟成伏笔额外 +15% 终伤。','必杀「恋爱节拍器·终章赤蔷薇」引爆的全场伏笔全部升格为 260% 魔攻且必定暴击（100% 暴击）！'],
    megumi:['自然低存在感 · 淡影刻度','开局自带「存在感稀薄」：敌方单体自动略过（非唯一存活时）、移动无阻挡穿身、闪避 +15%，当前淡影 '+(u.saekanoMeter||0)+' / 4。','从低存在感出手：暴击 +35%、暴伤 +25%、穿甲 25% 并挂 2T「被看穿的破绽」（全队增伤 +12%、防御 -10%）。','顺手补刀：队友攻击 4 格内带破绽敌方时，惠从盲区追击 65% 物攻（每回合至多 '+(u.saekanoRelic?'3':'2')+' 次，不破低存在感）。','满 4 淡影耗 '+(u.saekanoRelic?'1':'2')+' 点出手不破低存在感、穿甲 35% 并免费滑步 2 格。'],
    izumi:['星花底色 · 星花印','三色星花底色（绯樱攻魔/暴伤、芽青续疗/减伤、鎏金省蓝/命中/专注）可叠存，当前星花印 '+(u.saekanoMeter||0)+' / 5。','集齐三色自动激活「满卷星花」（最终伤害 +'+(u.saekanoRelic?'18%':'12%')+'、速度 +10%）。','创作接力：带底色友方完成主动攻击或技能后，出海自动回复 '+(u.saekanoRelic?'35%':'25%')+' 魔攻（溢疗转星花薄盾）并回 4 专注 4 MP +1 星花印。','满 5/5 星花印施放普通治疗/铺色技耗 '+(u.saekanoRelic?'1':'2')+' 印免 MP 并补 1 缺失底色；必杀满印升格「梦想完稿」全队 3T 满卷 + 最高攻友方 +1 AP。'],
    michiru:['即兴电弧 · 雷闪穿行','每移动/突进 1 格 +1 即兴电弧与 +10% 闪避，当前电弧 '+(u.saekanoMeter||0)+' / 6（每层雷伤 +3%、速度 +2%，普通技能永不消耗电弧）。','满 6/6 电弧解锁「雷闪穿行」：移动与突进可穿过敌方格子，对穿过敌方造成 '+(u.saekanoRelic?'95%':'80%')+' 物攻雷伤 + 12 失衡 + 2T 高压感电并打断蓄力。','高压感电令目标移动 -1、受雷伤 +10%、被暴击 +10%；美智留对感电/失衡/减速目标穿甲 15%、暴伤 +18%。','必杀满 6/6 电弧耗 '+(u.saekanoRelic?'3':'4')+' 层追加 110% 必暴 35% 穿甲第 4 段、+1 临时 AP 并刷新「踏拍闪步」冷却。'],
    frill:['银弧见隙','破绽目标为'+(u.opening||'未锁定')+'，持续 '+(u.markTurns||0)+' 回合，对其暴击率 +35%。','对孤立或破绽目标额外穿透 '+(u.edgePlus?25:15)+'%。常规错身每轮 1 次，本轮'+(u.slideRound===turn?'已使用':'就绪')+'。','击杀返还 1 AP、'+(u.edgePlus?30:25)+' 专注，4 格内转移标记。','本回合连斩 '+(u.kills||0)+' 次。终幕击杀额外触发 1 次免费滑步。']
  }[role]
  const rules={
    kikuri:['醉意节奏·听拍切入','持有醉意时命中率+12%，无视'+(u.bandWeapon?20:15)+'%物防。自身回合暴击或打出失衡时回复10专注。',['残月流苏长弯刀','醉意上限8，开局1层，每回合可回专注两次。',u.bandWeapon],['编织酒红发带','清醒伤害70%，锁血时护盾35%并获1 AP。',u.bandLove&&ally('player')]],
    hitori:['衣柜里的六小时·切分预判','音律攻击无视15%魔抗，英雄阶段提升至25%。攻击失衡或减益目标时暴击率+12%。',['黑金星纹电吉他魔导器','开局20 BPM，安全涨拍20，掉拍12，独奏后回落至30。',u.bandWeapon],['蓝黄方块发饰','玩家贴身仍可独处，支援或解围额外涨拍与回专注。',u.bandLove&&ally('player')]],
    nijika:['两步领拍·共鸣撞障','敌人撞墙或撞柱触发光伤与20失衡，每敌每轮最多两次。柱旁首次行动回复5专注。',['双星光领奏鼓棒','音柱上限4，立柱消耗4 MP，撞柱倍率130%。',u.bandWeapon],['金黄星结发绳','暖光向玩家施放时增强护盾，玩家撞障时双方回专注。',u.bandLove&&ally('player')]],
    eriri:['画师的挑剔眼·三色共鸣','三色齐聚魔攻 +30%、暴击 +15%，普攻/主动技标记焦色对象触发绘灵 75% 追击。',['酸雾淬金画笔·写生匣','开局 2/4 灵感，绘灵继承 HP/魔攻 +15%，精修稿仅耗 1 灵感。',u.saekanoRelic],['蓝缎发带·私藏第一张原画','玩家打染墨靶心 +12% 伤并每轮回 1 灵感 8 MP，对玩家补笔护盾 110% 魔攻。',u.saekanoLove&&ally('player')]],
    utaha:['毒舌审稿·伏笔滞留','伏笔及相邻 1 格敌方移 -1、受魔伤 +10%；伏笔连锁增伤最高 +45% 并回蓝回专注。',['暗红蔷薇钢笔·浮游城初稿匣','开局 2/4 构思，伏笔上限 5 枚，落地熟成仅耗 1 构思，熟成魔穿 25%。',u.saekanoRelic],['留给你的空白书签','玩家打伏笔 3×3 内目标 +15% 伤并每轮首触催熟回 1 构思 8 MP，诗羽重写/必杀赐玩家 85% 盾。',u.saekanoLove&&ally('player')]],
    megumi:['平平常常的视线盲区','开局低仇恨+无阻挡穿身+闪避 15%，盲区出手暴击 +35%/暴伤 +25%/穿甲 25%，4 格内顺手补刀不显形。',['纯白贝雷帽扣·浮根采价簿','开局 3/4 淡影，满槽保持低存在仅耗 1 淡影，顺手补刀每回合上限 3 次。',u.saekanoRelic],['留给你的那只热茶杯','玩家打带破绽敌方 +12% 伤并每轮触发惠额外 80% 补刀，递药/换位效果 +30%。',u.saekanoLove&&ally('player')]],
    izumi:['星花润笔·创作接力','半血以下治疗/护盾 +25%；带底色友方行动后自动接力回复（溢疗转盾）并回 4 专注 4 MP +1 印；三色齐聚触发满卷星花。',['双流苏星花初版绘卷轴','开局 2/5 星花印，满卷星花终伤升至 +18%，接力回复升至 35% 魔攻，繁花落款仅耗 1 印。',u.saekanoRelic],['五瓣樱花发夹','玩家每轮可触发 2 次创作接力且回 8 MP，出海对玩家治疗/护盾 +25% 并附 1T 暴击 +10%。',u.saekanoLove&&ally('player')]],
    michiru:['即兴律动·疾雷游击','移动涨电弧与闪避，满 6/6 解锁雷闪穿行穿敌雷伤+感电打断；普通技能不耗电弧；攻击感电/失衡目标穿甲 15% 暴伤 +18%。',['icy tail 紫晶拨片护符','开局 3/6 电弧，雷闪穿行倍率升至 95% 且每敌每回合上限 3 次，必杀升格仅耗 3 电弧。',u.saekanoRelic],['蓝紫波形双色护腕','玩家打感电目标 +12% 伤并每轮回美智留 +1 电弧 8 专注；美智留穿行/必杀赐 4 格内玩家 1T 同频加速。',u.saekanoLove&&ally('player')]],
    ryo:['冷弦定拍·等价交换','冰属性物理攻击基础穿透 '+(u.bandWeapon?'25%':'12%（对有锚记或护盾目标 20%）')+'；攻击减速/失衡/麻痹/眩晕目标暴击率 +10%、暴伤 +15%。',['冷蓝金属漆四弦贝斯魔导长弓','基础穿透提至 25%，低音锚记上限 4 层，静音定拍额外 +20% 暴伤。',u.bandWeapon],['银色侧发夹','玩家攻击带低音锚记目标时，每轮触发 1 次 75% 物攻冰矢追射并 +1 低音弦。',u.bandLove&&ally('player')]],
    ikuyo:['喜多光环·耀眼主场','每层耀阳提升光伤 +6%、治疗 +5%；自身或生命低于 45% 友方受击时，每轮触发 1 次「绝不逃跑」（回 12 专注、15 魔力并 +1 临时 AP）。',['日耀流苏长魔杖','喜多光环半径扩至 4 格，半血以下治疗加成提至 45%。',u.bandWeapon],['暖金星芒发夹','治疗玩家时附加「太阳偏爱」（暴击 +8%、移动 +1）；太阳满溢选玩家时额外回 15 魔力。',u.bandLove&&ally('player')]],
    seika:['星幕守门人·不准越界','自身常驻 '+(u.bandWeapon?'18%':'12%')+' 减伤；己方每存在 1 根音柱或星锚，星歌魔攻 +6%（至多 +18%）。',['双环浑仪八芒星权杖','常驻减伤提至 18%，门禁光环扩至 3 格，门禁斥力与共鸣波倍率大幅提升。',u.bandWeapon],['STARRY 后台备用钥匙','开局为自身与玩家附加 2 回合「打烊后特权」（双防 +8%、回合初回 5 魔力）；援护玩家时回 15 专注。',u.bandLove&&ally('player')]],
    'pa-san':['现场声检·精准消噪','自身命中 +'+(12+4*(u.meter||0))+'，'+(u.bandWeapon?4:3)+' 格内友方命中 +8、魔力消耗 -10%；雷伤基础穿透 '+(u.bandWeapon?'20%':'12%')+'；攻击蓄力/受控/带增益目标增伤 +15%、失衡 +30%。',['紫晶便携调音魔导台','雷伤基础穿透提至 20%，+2 满推增伤提至 +95%，声检光环扩至 4 格。',u.bandWeapon],['银质监听耳返','开局为自身与玩家附加 2 回合「私密监听」（命中 +10、首次技能省蓝 20%）；对玩家相位校准额外 +1 余振与 8 魔力。',u.bandLove&&ally('player')]],
    ruby:['天生偶像的耀光','专注比例达到 30% / 60% / 90% 时星光获取加成 +10% / +20% / +30%。粉丝再加 20% / 35% / 50%。',['闪耀不止','星光上限 300，超新星消耗降为 2 AP、30 专注，冷却 2 回合。',u.rubyGrowth],['星光一家','同轮阿库娅命中后，露比攻击该目标主动增伤 30%。',family&&u.rubyGrowth],['双星同行','玩家协助或命中时每轮可提供 10 星光；超新星为玩家预约 1 AP。',u.twinStars&&ally('player')]],
    ai:['天生被爱着的主角','在场时覆盖 R'+(u.everlasting?5:4)+'。露比、阿库娅、美弥子全图获得粉丝 Ⅲ。粉丝回合初 AP +1，Ⅱ 阶较高攻击 +20%，Ⅲ 阶另回 10% 生命并获 15% 盾。',['永不落幕','半径增至 5 格，累计 1 / 3 轮升至 Ⅱ / Ⅲ 阶，离开后短暂保留。',u.everlasting],['亲情应援','亲情角色无距离限制，每人贡献 3 星。',ally('ruby')||ally('aqua')||ally('miyako')],['唯一的星光','恋人玩家贡献 5 星，特定治疗及护盾 ×1.25，奇迹持续 4 回合。',u.onlyStar&&ally('player')]],
    aqua:['冷静拆解','目标每种负面状态提供 10% 主动增伤，最多计 3 种。',['苍星不息','战术指令提升至 30% 或 3 格，消耗 10 专注。',u.aquaGrowth],['归家之约','强化后为爱或露比代为承伤，首次恢复 20 专注。',family&&u.aquaGrowth],['双向守望','对玩家的战术指令额外 +10 个百分点或 +1 格。',u.mutualWatch&&ally('player')]],
    kana:['舞台聚光','托戏使同伴攻击更强，主角形态每层连演强化主动攻击 '+(u.kanaGrowth?20:15)+'%。',['真正的天才','连演每层增伤提高至 20%，必杀降为 2 AP。',u.kanaGrowth],['三色聚光','与露比和 MEM 啾同场，主角初始连演 '+(u.kanaGrowth?2:1)+' 层。',ally('ruby')&&ally('mem')],['与你同台','玩家消耗托戏时，增伤提高到 25%。',u.withYou&&ally('player')]],
    akane:['看穿','心理速写立即赋予 5 层看穿。行为预演每层减少 10% 对自身的主动伤害。',['完全沉浸','分析不强制结束回合，演绎消耗 0 AP。',immersed(u)],['共情侧写','指定队友可共享看穿，持续 2 回合。',state.单位.some(t=>t.resonance?.owner===u.出场称呼)],['真心诠释','对真心标记目标主动增伤 30%，演绎技能为 20%。',u.sincere&&ally('player')]],
    mem:['小恶魔的双面魅力','对有效状态附加应援或捣乱，符合条件的效果按 1.3 倍显示。',['破圈运营','每轮共享接力上限从 2 次提升至 3 次。',u.memBreakout],['应援接棒','露比与加奈每轮可接棒 1 次，占用接力额度。',u.memBand&&ally('ruby')&&ally('kana')],['真心共鸣','玩家获得专属应援，强化倍率 1.3×。',u.memRomance&&ally('player')],['成年人担当','应援平冢静时额外提高 10 个百分点状态抵抗。',u.memAdult&&ally('shizuka')]],
    miyako:['风控统筹','每次行动初刷新 80% 魔攻的自持风幕，持有风障盾时减伤 '+(u.windPlus?15:10)+'%。',['风控大师','风障持续 4 回合，薄盾提高至 55% 魔攻。',u.windPlus],['成年人的默契','与平冢静同场，触发协作风盾。',u.windBond&&ally('shizuka')],['并肩的大后方','玩家享独立兜底；风幕护持或顺风调度每轮可为双方恢复 10 专注。',u.windLove&&ally('player')]],
    frill:['锐目鉴锋','暴击率 +'+(u.edgePlus?20:15)+'%，暴击伤害 +'+(u.edgePlus?25:15)+'%，溢出暴击率的 50% 转为暴伤。',['极意断锋','必杀降为 2 AP、45 专注，击杀恢复 30 专注。',u.edgePlus],['同窗默契','露比本轮命中过的目标追加 15% 暴击率与 10% 增伤。',u.edgeBond&&ally('ruby')],['背靠背的锋芒','玩家位于 3 格内时，见切相关闪避额外 +10%。',u.edgeLove&&ally('player')]]
  }[role]
  if(linksOnly)return rules?.slice(3).filter(([,body,on])=>on)||[]
  return handbook(u,state,passive,mech,rules,engine)
}

const auroraHandbook={
 "kirito": [
  "《实测高于记忆》",
  "【固有被动】《实测高于记忆》：首次命中任意敌方立即写入「实测样本」(2T，对该敌暴击+18%、无视15%防御)；自身回合结束若2格内无友方，获+15%闪避与+6专注。\n【专属机制】「第二退路」(地面可标记1格安全撤离点，圣物2格，3T)：主动攻击后可免费回弹至退路点或消耗退路点刷新1次追击。",
  "第二退路",
  "突进之前先留退路。攻击命中后，可在撤回与追击间选择。",
  "skill-kirito-horizontal"
 ],
 "asuna": [
  "《追根究底 · 自律校拍》",
  "【固有被动】《追根究底 · 自律校拍》：对带「空隙标定」的目标，物伤 +16%、暴击 +12%、无视 12% 物防。每回合首次成功闪避或与友方换位后回复 6 专注和 4 MP。每场首次受控缩短 1 回合。\n【专属机制】「空隙标定」在目标的第 2 次回合末消退。同一时间只标定一名敌人。亚丝娜与她身边 1 格内的友方攻击该敌人时命中 +15%、破盾 +12%。改选友方会撤下标定，给予 1 回合「轻步护拍」，受伤降低 12%。",
  "空隙标定",
  "标定空隙后再连续突刺。和队友换位也能触发校拍回复。",
  "skill-asuna-double-step"
 ],
 "klein": [
  "《同伴先于冲级》",
  "【固有被动】《同伴先于冲级》：2格内有友方HP≤70%时，自身物攻+14%、移动+1且为该友分担25%单体伤害；每次成功协防回+8专注。\n【专属机制】「并肩热浪」(光环判定，零叠层)：与至少1名友方相邻时，双方普攻与火属性技附+12%终伤并免疫1次轻度畏缩。",
  "并肩热浪",
  "并肩时能强化火伤。注意不要离开受伤队友两格以上。",
  "skill-klein-flame-arc"
 ],
 "agil": [
  "《明账与公平秤》",
  "【固有被动】《明账与公平秤》：受击后将20%伤害折算为「商行红利」下回合回给3格内残血友方(+MP/+HP)；攻击带护盾目标时破盾效率+45%。\n【专属机制】「明账估价」(单目标实时标记，2T)：标记敌方最高威胁者，全队对其物伤+14%，击破其失衡时全队回+8 MP。",
  "明账估价",
  "先给带盾的敌人估价。让伤员在下回合开始前靠近你。",
  "skill-agil-earth-split"
 ],
 "argo": [
  "《交叉核验 · 信用为本》",
  "【固有被动】《交叉核验 · 信用为本》：攻击携带增益、潜行或「悬赏核验」的目标时暴击 +14%、命中 +20%。每名友方每轮首次命中已标定敌人时，全队回复 4 专注，每轮合计至多触发 2 次。\n【专属机制】「悬赏核验」驱散隐蔽，使敌人受暴伤 +18%、闪避 -15%，持续 2 回合。再次挂价会刷新，同时只能有一个目标。战外悬赏由剧情账本核定，战棋不直接发放柯尔。",
  "悬赏核验",
  "先核验威胁最大的敌人，再安排队友集火。烟雾优先留给需要撤出的近战。",
  "skill-argo-smoke-dust"
 ],
 "diabel": [
  "《先聚共识再列排程》",
  "【固有被动】《先聚共识再列排程》：每回合初为3格内最多3名友方赋予「行动排程」(1T，命中+12%、受AOE减伤12%)；友方响应排程攻击时自身回+5专注。\n【专属机制】「前线令旗」(场地物件1枚，3T，不挡路)：令旗2格内友方物防/魔防+15%，首击附+10失衡。",
  "前线令旗",
  "把令旗放在队伍即将推进的方向，让队友尽量在旗帜周围作战。",
  "skill-diabel-mark-target"
 ],
 "kibaou": [
  "《盯死成本绝不吃亏》",
  "【固有被动】《盯死成本绝不吃亏》：对带增益或高防目标终伤+18%；自身每回合首次承受非暴击伤害后反震10%失衡值并回+6专注。\n【专属机制】「摊牌质询」(单目标2T)：令目标无法获得新护盾、物防-18%，且被我方集火时额外+10%易伤。",
  "摊牌质询",
  "先质询准备获得护盾的目标，再安排队友集火。",
  "skill-kibaou-loud-taunt"
 ],
 "heathcliff": [
  "《严守凡人法则》",
  "【固有被动】《严守凡人法则》：绝不锁血，但正面受击格挡率恒定+35%且减伤22%；成功格挡后自动记录「观察样本」，下次反击必中并附+18失衡。\n【专属机制】「凡人壁垒」(姿态开关，零叠层)：开启时十字相邻友方受单体伤害减免25%，自身反击射程扩展至2格。",
  "凡人壁垒",
  "开启壁垒后紧邻保护目标。格挡成功后再反击。",
  "skill-heathcliff-cross-bash"
 ],
 "sachi": [
  "《温柔骨气 · 守距定心》",
  "【固有被动】《温柔骨气 · 守距定心》：距敌至少 2 格时，治疗与护盾效果 +18%，回合初回复 5 MP。每个自身回合首次为 3 格内生命低于一半的友方施放支援，可额外赋予 1 回合「定心」。\n【专属机制】「安心灯距」以远程治疗和护盾维持安全间距。「定心」生效时减少 4 失衡，持续期间免疫轻度恐惧、畏缩和慌乱。没有强制承伤或替死。",
  "安心灯距",
  "让前排隔开敌人。距离最近的敌人至少两格时，治疗和护盾都会提高。",
  "skill-sachi-warm-breath"
 ],
 "lisbeth": [
  "《工匠直觉 · 爱惜器具》",
  "【固有被动】《工匠直觉 · 爱惜器具》：攻击「脆弱」或「破甲」目标，物伤 +15%、破盾 +18%。自身带盾时受击反震造成 8 失衡。战外维修需要另行核定材料与工时。\n【专属机制】「炉火余温」初始 1，最多 3。战锤命中、铁砧固守或炉前鼓劲使余温 +1，每回合最多获得 2 层。每层破盾 +8%、护甲穿透 +5%。震地火弧与急修补钉可选择消耗或保留，炽铁碎盾最多消耗 3 层。",
  "炉火余温",
  "余温可以保留。准备打破厚盾前，切换到淬火强化再出锤。",
  "skill-lisbeth-armor-dent"
 ],
 "silica": [
  "《守界自强 · 轻步警觉》",
  "【固有被动】《守界自强 · 轻步警觉》：位于友方1–2格内或障碍边缘时闪避+15%、受范围伤害-15%；攻击已带「暴露/悬赏/空隙」目标时敏捷伤害+14%且获1格免机会攻击退步。\n【专属机制】「同行信号」（全场至多1名友方）：西莉卡选择信赖的同行者，双方保持2–4格安全呼应时共享轻度移速/闪避加成，且西莉卡不会作为单体优先受击目标。",
  "同行信号",
  "和同行者保持二至四格距离。连线变暗时，先移动再攻击。",
  "skill-silica-quick-cut"
 ],
 "keita": [
  "《五份零钱的账本》",
  "【固有被动】《五份零钱的账本》：开局与每2回合为全队均分「公共备用金」效果(每人回+6 MP与+15%最大HP护盾)；友方触发受控时自身立即获+1移动。\n【专属机制】「点名连线」(链接2名友方，圣物3名，2T)：连线成员受单次超额伤害时自动由全员按比例温和分摊20%，无人被单点秒杀。",
  "点名连线",
  "点名两位即将受压的伙伴。留意连线会改变伤害的承担者。",
  "skill-keita-shared-potion"
 ],
 "tetsuo": [
  "《少说多做绝不白挨》",
  "【固有被动】《少说多做绝不白挨》：原地未移动时物防+22%、受击减伤15%；被强制位移或嘲讽时反震攻击者+14失衡并自回8%HP。\n【专属机制】「稳脚扎根」(姿态，零叠层)：站位后2格内友方免疫击退，自身下次重锤附带100%击退与15%破甲。",
  "稳脚扎根",
  "先走到需要坚守的位置，再扎根抵御强制位移。",
  "skill-tetsuo-ground-thud"
 ],
 "sasamaru": [
  "《细读说明拒绝盲试》",
  "【固有被动】《细读说明拒绝盲试》：使用道具或处于2格精准射程攻击时，暴击率+16%、药水/增益持续+1T；绝不触发己方误伤。\n【专属机制】「标距控场」(2格环形精准带)：对距离恰好为2格的目标终伤+20%、附+10失衡，命中后可免费后撤1格。",
  "标距控场",
  "距离恰好两格时命中收益最高。可以先移动一格校准距离。",
  "skill-sasamaru-twin-thrust"
 ],
 "ducker": [
  "《算清收益守住底线》",
  "【固有被动】《算清收益守住底线》：移动≥3格后闪避+18%、暴击+15%；击破失衡或协助击杀时为全队回复+6 MP与+5专注。\n【专属机制】「探险标险」(地面陷阱/增益信标，上限2枚，3T)：敌方踏入减速并易伤+15%；友方路过移动+1并回+6专注。",
  "探险标险",
  "信标也能为友军提供机动。把它放在双方都可能经过的路口。",
  "skill-ducker-throw-dagger"
 ],
 "tomori": [
  "《笨拙却拼尽全力的呐喊》",
  "【固有被动】《笨拙却拼尽全力的呐喊》：自身与2格内友方异常抵抗+20%(受控回+8专注/轮)；增益/治疗覆≥2友回+6 MP且下击附+12%光伤；每回合初为自身与最近残血友回25%魔攻HP。\n【专属机制】「微光星石」(上限3/圣物4，不挡路，3T，走过拾取回45%HP/+8 MP/+8专注/清1负面/+12%终伤) +「逆境心声」(每有1友HP≤65%或带负面，疗盾增伤实时+10%，上限+30%)。",
  "微光星石",
  "把星石留在伤员下轮的必经路上。队友不便移动时可以直接递送。",
  "skill-tomori-star-note"
 ],
 "anon": [
  "《硬着头皮也要闪耀的社交天赋》",
  "【固有被动】《硬着头皮也要闪耀的社交天赋》：第1回合速度+20%/移动+1/首击暴击+18%；3格内每有1不同友方物攻+6%/免伤+5%(上限3名)；自身HP≤50%获1次2T 100%物攻盾+10专注(每场1次)。\n【专属机制】社交拉条开团：高一速带动队友滑步抢位与专注/速度强化，把全队拽上舞台。",
  null,
  "先靠近队友再出手。首回合把移动加成用在接近关键目标上。",
  "skill-anon-rose-lunge"
 ],
 "rana": [
  "《自由野猫的异色瞳直觉》",
  "【固有被动】《自由野猫的异色瞳直觉》：无视敌方阻挡与减速地形、移动+1格；攻HP≤60%或非正面目标暴击+18%/暴伤+28%；自身HP<70%物攻+15%且首暴击回10%最大HP。\n【专属机制】「有趣」标记(全场至多1敌)：无视30%(圣物40%)物防并强制视作背击；目标逃离>2格或攻击乐奈以外友方时，立即闪现背后狠咬95%(圣物120%)物攻风伤+12失衡。",
  "有趣",
  "用「有趣」盯住最容易离队的敌人。猎物拉开距离时会触发贴咬。",
  "skill-rana-twin-rend"
 ],
 "soyo": [
  "《月之森的温柔与执念》",
  "【固有被动】《月之森的温柔与执念》：治疗溢出100%转2T「琉璃水盾」(上限45%最大HP)，疗盾基础+15%；友方HP≤50%时疗盾净化+25%且回+6 MP；自身HP≥70%魔攻+12%/范围减伤15%。\n【专属机制】「水影锚点」(上限1/圣物2，2T/圣物3T)：记录健康血量与状态快照；携锚点濒死自动碎裂免死并拉回60%(圣物85%)记录血量+清1负面(每友每场限1次)。",
  "水影锚点",
  "在集火发生前给低血队友留下水影。每位伙伴一场只能回溯一次。",
  "skill-soyo-spring-mend"
 ],
 "taki": [
  "《绝不退后半步的底线》",
  "【固有被动】《绝不退后半步的底线》：双防+18%/全免伤+15%；每1%免伤或抗性实时转主动/必杀终伤+1.2%(圣物+1.6%，上限+60%/80%)；2格内友受击回+6专注/+8%免伤(≤16%)+45%双防小盾；破盾挂20%易伤+回8 MP。\n【专属机制】双防与抗性增伤体系：所有技能与盾量均按双防+抗性转化结算；堆肉即堆输出。",
  null,
  "站在队伍前两格。附近队友受击后，减伤会同时强化自己的下一次进攻。",
  "skill-taki-shield-bash"
 ],
 "sakiko": [
  "《孤高作曲家的绝对音感》",
  "【固有被动】《孤高作曲家的绝对音感》：距自身≥3格目标雷伤+15%/暴击+12%；攻带盾或负面敌无视18%魔防且终伤+12%；每回合首次耗MP≥14雷技命中回+6 MP/+6 专注。\n【专属机制】纯站桩「弯月咏唱态」：不可常规移动，魔攻+25%/雷伤+20%/暴击+15%/暴伤+25%/射程+1，展开获120%(圣物145%)护盾并免疫常规伤害打断；必须读条1–2回合，归0回合初自动落雷不耗AP。",
  "弯月咏唱态",
  "对付会移动的单体时选追踪落雷。敌人聚在狭道时铺雷轨。",
  "skill-sakiko-presto-bolt"
 ],
 "mutsumi": [
  "《无言的注视 · 裂隙直觉》",
  "【固有被动】《无言的注视 · 裂隙直觉》：睦态攻控/减益敌暗伤+18%/命中+18%、与友方邻近免伤+10%(≤2层)、满4丝未变身2格内友方免伤+12%；墨提斯态魔攻+25%/暴击+20%/暴伤+25%、低血增伤+28%、击杀/破盾回血18%。\n【专属机制】「幕间傀丝」（0–4，开局1）：仅通过「静默小人偶」受击或替身承伤获取（每回合≤2）。上限2具(圣物3)，替2格内友方分担40%(圣物45%)伤害并挂2T「僵线」。满4丝绝不强制变身。",
  "幕间傀丝",
  "先让静默人偶分担伤害。留在满丝的睦态能保护队友，需要收割时再交换面具。",
  "skill-mutsumi-spool-lash"
 ],
 "uika": [
  "《星夜守望的清澈准星》",
  "【固有被动】《星夜守望的清澈准星》：距自身≥3格目标物伤+18%/暴击+12%/无视15%物防；周围友方处于咏唱/低血/焦点时攻其周边敌伤+15%并回该友方+6 MP；近身攻击后获1T速度+15%。\n【专属机制】双态瞄准箭：无叠层，围绕超远狙击破盾与护航咏唱/低血队友运转。",
  null,
  "与敌人保持至少三格距离。留意咏唱中的伙伴周围是否有近身威胁。",
  "skill-uika-twin-pierce"
 ],
 "umiri": [
  "《雇佣兵式的冷静守则》",
  "【固有被动】《雇佣兵式的冷静守则》：受击全免伤15%，2格内每有1友方再+6%免伤/+10%破盾(上限2)；直击或拦截触发85%(圣物110%)物攻冰伤反击+12失衡；反击/破盾后回8%最大生命护盾/+6专注。\n【专属机制】「冷锋警戒区」（3×3，2T）：区内友方受全伤-18%、免疫击退；敌方步入或攻击区内友方触发海铃拦截反击并挂1T「寒锋迟滞」。",
  "冷锋警戒区",
  "在队友身边布置警戒区，封住敌人最短的接近路线。",
  "skill-umiri-sweep-check"
 ],
 "nyamu": [
  "《镜头感满分的流量嗅觉》",
  "【固有被动】《镜头感满分的流量嗅觉》：攻带增益/减益敌控制驱散命中+15%、暗伤+10%；每回合首击带增益敌驱散1增益并同步给友方焦点；每次追击后自身与友方焦点回+4 MP/+4 专注（每轮≤2）。\n【专属机制】「聚光焦点」（全场至多1个）：照敌方使受全伤+18%/受暴伤+25%/双防-15%，友方命中触发60%(圣物75%)追击+10失衡；照友方给双攻+20%/暴击+15%/暴伤+25%/速+15%，施法触发追击+6 MP。",
  "聚光焦点",
  "给主攻手对焦可以接力追击，给高防敌人对焦可让队友集中输出。",
  "skill-nyamu-flash-burst"
 ],
 "mana": [
  "《一人一半，也有我的那份》",
  "【固有被动】《一人一半，也有我的那份》：每个自身回合第一次给其他人治疗或护盾时，真奈与该伙伴各回 4 MP，真奈额外回复 35% 魔攻的生命。分来的回复不会再次触发。\n【专属机制】「分你一半」同时保留两枚糖霜印，留在格上 3 回合，不挡路。友方踩过时回复 65% 魔攻生命与 6 专注。按下「把另一半送给你」可提前送到指定友方手里，不要求特定搭档。",
  "分你一半",
  "首次把治疗或护盾交给队友时，两人都能补给。把糖霜留在队友下一步要经过的位置。",
  "skill-mana-half"
 ],
 "nina": [
  "《绝不吞下敷衍的赤火》",
  "【固有被动】《绝不吞下敷衍的赤火》：攻击命中立即挂载2T「灼刺」(每回合初造成45%物攻火伤+6失衡)；目标身上每多1种不同持续伤害(上限5种)，仁菜对其直伤与引爆伤害+10%(上限+50%)。\n【专属机制】「燃烬共鸣」(实时种数判定，零叠层)：直接攻击带「灼刺」的目标时，立即额外触发1次50%效率的灼刺跳伤，不消耗持续回合。",
  "燃烬共鸣",
  "让队友先在同一敌人身上留下不同种类的持续伤害，再决定引爆时机。",
  "skill-nina-flare-arc"
 ],
 "momoka": [
  "《老练节拍与实用直觉》",
  "【固有被动】《老练节拍与实用直觉》：攻击命中挂2T「弦颤」(每回合初40%物攻雷伤+8失衡)；场上任意敌人受到DoT跳伤时，自动向2格内另1名敌人传导1次35%物攻雷弧并延长其1种DoT(每轮限2次)。\n【专属机制】「连锁弦波」(跳伤传导机制)：当目标同时携带≥2种不同DoT时，桃香对其暴击率+20%、无视18%物防。",
  "连锁弦波",
  "选彼此相邻的两个敌人，让弦颤在其间传导。",
  "skill-momoka-arc-slash"
 ],
 "subaru": [
  "《笑脸之下的精准裂口》",
  "【固有被动】《笑脸之下的精准裂口》：攻击挂2T「蚀锋」(每回合初42%物攻暗伤，无视20%防御且目标受疗-30%)；移动≥3格或绕侧/背后命中时，立即将目标所有DoT持续时间+1T(每敌每回合限1次)。\n【专属机制】「双刃破绽」(高速延长机制)：目标身上每有1种DoT，昴对其闪避+6%(上限+30%)且获+3专注。",
  "双刃破绽",
  "先走满三格再绕侧。敌人的持续伤害即将消失时，延长比重挂更有价值。",
  "skill-subaru-smile-jab"
 ],
 "tomo": [
  "《绝对音感 · 零误差校音》",
  "【固有被动】《绝对音感 · 零误差校音》：全队任意攻击触发DoT跳伤时，智回+3 MP(每轮上限12)；处于智「霜蚀音域」内的敌人承受的所有持续伤害终伤+25%、移动-1。\n【专属机制】「霜蚀音域」(地面物件，2格菱形，3T，上限1处/圣物2处)：踏入或留在音域内的敌人每回合初自动挂2T「霜蚀」(48%魔攻冰伤+降双防12%)。",
  "霜蚀音域",
  "把霜蚀音域放在多种持续伤害重叠的区域。先铺场，再让队友引爆。",
  "skill-tomo-frost-key"
 ],
 "rupa": [
  "《温和有界与磐石反刺》",
  "【固有被动】《温和有界与磐石反刺》：正面受击时自动为攻击者挂2T「震裂」(每回合初38%物攻岩伤+10失衡)；每回合初自身为3格内携带护盾的友方回复20%HP，若场上有≥3种不同DoT生效则回复量+50%。\n【专属机制】「岩蚀荆棘」(反击+续航光环)：友方攻击带「震裂」的目标时自动回复10%HP并获+12%护盾(每友每轮限1次)。",
  "岩蚀荆棘",
  "先给伤员留护盾，再让他们留在自己三格内等待回合回复。",
  "skill-rupa-ginger-soup"
 ],
 "hitori": [
  "衣柜里的六小时·切分预判",
  "【固有被动】音律技能无视15%魔抗（吉他英雄25%），对失衡/负面/减速目标暴击率+12%。独处格（周身1格无其他单位；蓝黄发饰恋情豁免玩家）施法省蓝20%并回8专注（每回合1次）。安全施法BPM+15（专武+20），回合末无敌伤且安全BPM+10，队友支援+10（乐队羁绊+15，每轮限2次）；受击或回合初贴脸BPM-20（专武-12，每回合限1次）。",
  null,
  null,
  null
 ],
 "nijika": [
  "两步领拍·共鸣撞障",
  "【固有被动】敌方被击退/拉扯撞障时触发追击（每敌每整轮限2次）：撞原生障碍造成魔攻85%光伤+20失衡；撞「节拍音柱」升至115%（专武130%）光伤+20失衡，并对音柱1格内其余敌方造成50%溅射（恋情玩家触发再+20%并双方回5专注，1次/轮）。己方每整轮首次在音柱1格内行动回5专注。",
  null,
  null,
  null
 ],
 "ryo": [
  "冷弦定拍·等价交换",
  "冰属性物理攻击无视目标 12% 物防；攻击带护盾或「低音锚记」的目标时无视 20% 物防（专属圣物 25%）。命中带锚记敌人时回复 6 专注并返还 20% 实际魔力消耗。对减速或失衡目标暴击率提高 10%、暴击伤害提高 15%。",
  null,
  null,
  "skill-ryo-frost-cut"
 ],
 "ikuyo": [
  "喜多光环·耀眼主场",
  "周围 3 格（专属圣物 4 格）内友方命中提高 15、双攻提高 10%；敌方闪避降低 15%、伤害降低 8%。主动治疗或强化友方时赋予 +10 专注与 2 回合「暖阳余晖」。目标生命低于 50% 时治疗提高 30%（专属圣物 45%），过量治疗的 50% 转为「喜多光盾」。每轮限 1 次：友方跌破 45% 生命或自身受击时回 12 专注、15 魔力并获 1 点临时行动点。",
  null,
  null,
  "skill-ikuyo-sunny-treble"
 ],
 "seika": [
  "星幕守门人·不准越界",
  "常驻 12% 减伤（专属圣物 18%），受击回 6 专注（每回合限 2 次）。自身 2 格（专属圣物 3 格）及所有友方音柱、星锚周围 2 格展开「星幕庇护」（双防 +12%、受暴 -15%），音柱耐久提高 30%，每座使星歌魔攻与护盾效能提高 6%（上限 18%）。敌方攻击庇护目标或音柱时触发不耗行动点的「门禁斥力」反击（55% 魔攻光伤并击退 1 格，专属圣物 70%）。每回合初为自身与最低血友方（含低于 85% 生命的虹夏）套星辉护盾；全场触发撞障回 8 专注与 6 魔力。",
  null,
  null,
  "skill-seika-repulse-wave"
 ],
 "kikuri": [
  "醉意节奏·听拍切入",
  "【固有被动】持有醉意时攻击命中率+12%，无视目标15%物防（专武20%）；自身回合暴击或造成失衡回复10专注（每回合限1次，专武2次）。微醺闪避+6%，醉酒闪避+12%、暴击率+10%。",
  null,
  null,
  null
 ],
 "pa-san": [
  "现场声检·精准消噪",
  "常驻命中提高 12，雷属性魔法无视目标 12% 魔防（专属圣物 20%）。攻击蓄力、强化增益、失衡、麻痹或减速目标时伤害提高 15%、失衡提高 30%。每次驱散增益、打断蓄力、击破失衡或命中静噪结界内敌人时，施加 2 回合「信号衰减」（双攻 -10%、命中 -12%，上限 2 层）并回复 8 专注与 8 魔力。周身 3 格（专属圣物 4 格）友方命中提高 8、技能魔力消耗降低 10%。",
  null,
  null,
  "skill-pa-san-notch-bolt"
 ],
 "tomoya": [
  "《狂热制作人的分镜眼》",
  "【固有被动】《狂热制作人的分镜眼》：每回合首次施放增益/调度技后，目标下击终伤+15%且自身回+8 MP；若目标为创作者/后排队友则额外+6专注。\n【专属机制】「主角聚光」(单友2T，圣物2友)：被指定为本轮「主角」的友方行动后获+10专注、技能冷却-1(每场每友限2次)。",
  "主角聚光",
  "让下一位即将行动的主攻手成为主角。高潮章回的次数留给关键轮。",
  "skill-tomoya-storyboard"
 ],
 "megumi": [
  "平平常常的视线盲区",
  "开局进入「存在感稀薄」（只要有其他存活友军则敌方单体自动略过惠、移动无视敌方阻挡穿身、闪避 +15%）。从「存在感稀薄」主动攻击时暴击 +35%、暴伤 +25%、无视 25% 物防并施加 2T「被看穿的破绽」（全队增伤 +12%、防御 -10%）。友方攻击 4 格内带「被看穿的破绽」的敌方时，惠从盲区顺手补刀 65% 物攻（每回合限 2 次、圣物 3 次，不破低存在感）。满 4 淡影耗 2（圣物 1）出手不破低存在感、无视 35% 物防且命中后免费滑步 2 格。",
  null,
  null,
  "skill-megumi-quiet-slip"
 ],
 "eriri": [
  "画师的挑剔眼·三色共鸣",
  "原生可同时在场 3 只三原色绘灵（持续 3 回合）。场上存在 1 色绘灵魔攻 +6%；2 色「撞色灵感」魔攻 +14%、暴击 +8%；3 色全齐「全彩画境」魔攻 +30%、暴击 +15%，且回合末所有绘灵回复 10% 最大生命。普攻/主动技命中标记「焦色对象」（1T）并令 1 只己方绘灵追击 75% 魔攻（每只每回合限 1 次）。满 4 灵感召唤时自动耗 2 灵感（圣物 1）免 AP 免 MP 升格「精修稿」（HP+25%、魔攻+20%、延寿+1T）。",
  null,
  null,
  "skill-eriri-splash-stroke"
 ],
 "utaha": [
  "毒舌审稿·伏笔滞留",
  "可在棋盘格埋设「蔷薇伏笔」（上限 4 枚，圣物 5 枚）：未熟伏笔引爆造成 130% 魔攻（十字 5 格）；抵达诗羽下回合初晋升为「熟成伏笔」，3×3 范围内有敌则自动引爆造成 210% 魔攻 + 28 失衡 + 无视 20% 魔防（圣物 25%）+ 2T「裂章」，空地则高能待机 1 回合。伏笔格及相邻 1 格敌方陷入「情节拘束」（移 -1、受魔伤 +10%）。伏笔爆炸波及他枚伏笔触发多米诺连锁（每多 1 枚增伤 +15% 上限 +45%，回 6 MP + 8 专注）。满 4 构思埋雷耗 2（圣物 1）免 MP 且落地即熟成。",
  null,
  null,
  "skill-utaha-plant-rose"
 ],
 "izumi": [
  "星花润笔·创作接力",
  "对生命低于 50% 的友方治疗/护盾量 +25%，若目标已带任意星花底色额外回复 6 专注。创作接力：带有星花底色的友方完成主动攻击或技能后，出海为其回复 25% 魔攻生命（圣物 35%，溢疗 100% 转 2 回合星花薄盾），自身回 4 专注、4 魔力并 +1 星花印（每名队友每轮限 1 次，本轮接力至多 +3 星花印）。集齐绯樱/芽青/鎏金三色触发「满卷星花」（终伤 +12%，圣物 +18%，速度 +10%）。",
  null,
  null,
  "skill-izumi-petal-heal"
 ],
 "iori": [
  "《条件对齐与成本折算》",
  "【固有被动】《条件对齐与成本折算》：我方每次消耗≥15 MP施放技能，伊织回+5 MP；敌方带负面时对其魔伤+16%、削减其下回合2点专注。\n【专属机制】「对等筹码」(2T)：将1名敌方身上的1个常规增益转化为2T「成本透支」(攻防-12%)，并同步给1名友方+12%增伤。",
  "对等筹码",
  "队友集中使用高耗魔技能时可补充自身魔力。先消去敌方增益再输出。",
  "skill-iori-cost-drain"
 ],
 "michiru": [
  "即兴律动·疾雷游击",
  "每移动或突进 1 格获得 +1 即兴电弧（本回合移动至多 +6）与闪避 +10%（持续至下回合）。每层电弧提供 +3% 雷属性物伤与 +2% 速度（满 6 层 +18% 雷伤/+12% 速度），普通技能永不消耗电弧。满 6/6 电弧解锁「雷闪穿行」：移动与突进可无阻挡穿过敌方格子，对穿过的每名敌方造成 80% 物攻（圣物 95%）雷伤 + 12 失衡 + 2 回合「高压感电」并打断蓄力。攻击感电/麻痹/失衡/减速目标穿甲 15%、暴伤 +18%，暴击回 5 专注（每回合至多 2 次）；攻击蓄力目标额外 +20 失衡。",
  null,
  null,
  "skill-michiru-twin-riff"
 ],
 "hachiman": [
  "《先算底线再看动机》",
  "【固有被动】《先算底线再看动机》：自身血量越低反制越锐(HP≤70%时闪避+18%、魔攻+16%)；每次承受敌方挑衅或单体锁定，全队友方回+6专注并清1层畏缩。\n【专属机制】「恶人诱饵」(1T)：主动把敌方1–2名单位的仇恨吸向自身，同时在脚下布设「底线反制」(受击后立即反炸110%魔攻暗伤+2T攻-15%)。",
  "恶人诱饵",
  "先判断能否承受集火，再决定用诱饵还是替身。",
  "skill-hachiman-puncture"
 ],
 "yukino": [
  "凛然精密的六花法则",
  "弹道技能首次触碰并引爆的主目标额外承受 +18% 冰伤与 +10% 暴击率；周围 2 格无敌方时魔攻 +10%、爆炸中心失衡 +6（阳乃在 3 格内再 +8% 暴伤）；每自身回合首次施放 MP ≥ 12 冰系主动技命中后返还 4 MP。",
  "六花冰晶 · 几何共振",
  null,
  "skill-yukino-hex-bolt"
 ],
 "yui": [
  "不让任何人落单",
  "【固有被动】所有治疗与护盾基础效能 +12%；对生命 <55% 或周围 1 格无其他友方的同伴额外 +28%（合计 +40%），过量治疗 50% 转 2T「暖阳薄盾」；主动治疗/护盾友方时附加 1T「被惦记着」（减伤 10%、异常抗性 +20%）并回自身 +4 专注；自身生命 <70% 时回合初自动回 8% 最大生命与 +6 MP。",
  "向日葵暖辉 · 绝不放手",
  null,
  "skill-yui-yahallo-heal"
 ],
 "iroha": [
  "先发卡再谈价",
  "【固有被动】周围 2 格内每有 1 名友方自身闪避 +6%（上限 +18%）且受范围伤 -10%；施加减益命中 +15%，每回合首次命中本轮未行动敌方额外 +6 失衡与 +5 专注；对 3 格内友方施放辅助/护盾/恢复主动技时 MP 消耗降低 15%。",
  "前辈协约 · 甜心筹码",
  null,
  "skill-iroha-friendzone-gust"
 ],
 "komachi": [
  "精打细算 · 持家有道",
  "小町存活时周围 3 格内友方消耗 MP ≥ 10 的主动技能省蓝 15%（至少省 2 点）；自身每移动 1 格本回合闪避 +4%（上限 +16%），回合末周围 2 格无敌方自动回复 8 MP + 6 专注；受到队友治疗/护盾/增益时回敬对方 +6 专注与 +6 MP（每名队友每轮限 1 次）。",
  "小町得分 · 星光加餐",
  null,
  "skill-komachi-pocket-potion"
 ],
 "shizuka": [
  "大人的背影",
  "每损失 10% 最大生命获得 +3% 物攻与 +2% 暴击率（上限 7 层）；周围 1 格每有 1 名敌人获得 +6% 全免伤（上限 3 层）；同回合第 2 次起主动近战命中每次额外回 +3 专注（每回合最多 3 次）。",
  "圣钟圣光 · 炽意值",
  null,
  "skill-shizuka-combo-jab"
 ],
 "saika": [
  "《自律步伐与平等切磋》",
  "【固有被动】《自律步伐与平等切磋》：每回合拥有1次「完美步法」(闪避率+25%并在闪避后反刺75%物攻)；与男主或其他队友夹击同一目标时双方暴击+18%。\n【专属机制】「清风连拍」(实时触发，零叠层)：本回合移动≥3格后，下一发剑技自动附带1次额外45%物攻清风追击与+8失衡。",
  "清风连拍",
  "先移动三格，留出同伴可以配合的攻击角度。",
  "skill-saika-volley-slice"
 ],
 "zaimokuza": [
  "《中二外壳务实核验》",
  "【固有被动】《中二外壳务实核验》：开局与每2回合宣读「剑豪宣言」(获40%护盾与+15%物攻)；若盾被击破会短暂“破功”但立即转为「务实核验」(双防+20%、免控1T)。\n【专属机制】「破功反杀」(状态切换，零叠层)：在「宣言」与「核验」间无缝切换，绝无负面惩罚——宣言主打重斩威慑，核验主打稳健承伤。",
  "破功反杀",
  "盾破后留意姿态变化。转为务实核验时可获得短暂控制保护。",
  "skill-zaimokuza-bluff-slash"
 ],
 "hayato": [
  "《邀约协商顾全大局》",
  "【固有被动】《邀约协商顾全大局》：3格内每有1名友方存活，自身护盾与减伤效果+6%(上限+24%)；任意友方HP首次跌破50%时自动为其补发35%护盾(每友每场1次)。\n【专属机制】「急救报位」(全局应急响应)：跳过客套直接指挥，使1名友方立即脱离受控并获+20%减伤(2T)。",
  "急救报位",
  "站在队伍中央扩大支援范围。每位队友首次低血时都有一次自动护盾。",
  "skill-hayato-silver-arc"
 ],
 "haruno": [
  "洞悉破绽的微笑",
  "攻击带减益/控制目标魔伤 +12%、暴击 +10%；回合初自动看穿最近 1 敌挂 1 层「心理破绽」（魔防 -8%，最多 2 层，2T）；对心理破绽目标控制/减益命中 +15%；无盾遭近身 1 格直击触发 1T「局势失衡」（暴击 -5%）。",
  "绯月虚镜 · 穿镜增幅",
  null,
  "skill-haruno-crimson-beam"
 ],
 "yumiko": [
  "谁敢动我的人",
  "攻击本轮曾对己方友方造成伤害的敌人时魔法伤害 +28%、暴击 +12%、暴伤 +25%；周围 2 格内每有 1 名友方魔攻 +5%（上限 +15%）、终伤 +4%（上限 +12%）；每自身回合首次施放 MP ≥ 12 的火系主动技返还 4 MP。",
  "炽冠红辉 · 日冕焦印",
  null,
  "skill-yumiko-twin-corona"
 ],
 "saki": [
  "明账与针脚",
  "【固有被动】攻击本轮内曾对自己造成实际伤害的敌人，或攻击周围 1 格内无其他友方的目标时，本次攻击物理伤害 +12%、无视 12% 物防；自身持有护盾时受击全免伤 +8%；每自身回合首次施放消耗 MP ≥ 10 的主动技能后自动返还 4 MP。",
  "双剑交错 · 霜刃刻痕",
  null,
  "skill-saki-twin-shears"
 ],
 "hina-ebina": [
  "看破不说破的旁观眼",
  "攻击带 ≥ 1 个减益/失衡的敌方火伤 +18%、命中 +12；任意两名不同友方同轮先后集火同一敌方或互相治疗/给盾时，海老名回 +6 MP/+6 专注（每轮至多 2 次）；自身 HP < 50% 时全伤减免 +12%、暴击 +10%。",
  "搭档篇章 · 绯羽批注",
  null,
  "skill-ebina-highlight-note"
 ]
}
const groupedSkills=(a,actor)=>{
 const shown=new Set()
 return a.filter(s=>{
   const b=formBook.get(s.id)
   if(!b)return true
   if(shown.has(b))return false
   shown.add(b);return true
 }).sort((a,b)=>Number(ultimateSkill(a))-Number(ultimateSkill(b)))
}
const ultimateSkill=s=>!!(s?.id?.startsWith('ult-')||s?.用途==='必杀'||s?.标签?.includes('必杀')||s?.基础威力评级AP===3||s?.行动消耗===3)
const trimEmoji=s=>String(s).replace(/^[🔴🔵🟡🌸🌿✨]\s*/u,'')
const formColor=(o,i,color)=>({red:'#ff756a',blue:'#78cdff',yellow:'#ffdd79',cherry:'#ff8ca8',jade:'#72e9b7',gold:'#eec26c'})[o?.variant]||(i?'#f7ce91':color)
const highlightText=s=>esc(s).replace(/([+\-]?\d+(?:\.\d+)?(?:%|％|T|格|层|点|段|回合|枚|次| MP| AP)?)(?![a-zA-Z])/g,'<em>$1</em>').replace(/「([^」]+)」/g,'<strong>「$1」</strong>')
const conciseBody=body=>String(body||'').replace(/^消耗\s*\d+\s*AP\s*\/\s*\d+\s*MP(?:\s*\/\s*\d+专注)?(?:（满专注）)?（CD.*?）[：:]?/,'').replace(/^双形态必杀·形态 [AB]（[^）]*）[：:]?/,'').replace(/^：/,'').replace(/03(?:专属技)?/g,'专属技').trim()
function readableSkill(s,u,mode){
 if(s.id==='ult-yumiko-solar-cannon')return ['沿选定方向贯穿 3 格宽的直线。主轴造成 380% 魔攻火伤，两侧造成 240%。通过圣物强化的绯月虚镜可延长至 8 格。','引爆命中者身上的「炽焰烙印」，每层追加 60% 魔攻火伤。地面的「日冕焦印」保留。','至少有 2 枚红辉时至多消耗 4 枚，每枚终伤 +12%。圣物满额只消耗 3 枚。','刷新「红宝裁决」，获得 1 回合「女王余威」。']
 if(s.id==='ult-yukino-cryo-nuke')return ['需要至少 1 具「霜塑冰骸」。消耗场上自己的全部冰骸，处决普通目标并将其化为冰核。','冰核向最近的敌人滑行，在 5 × 5 格内造成 320% 魔攻冰伤，附加目标最大生命的 25%（上限 200% 魔攻）。至少 2 具冰骸会强化爆炸。','首领、巨型和免疫处决目标改为体内碎爆，造成 260% 魔攻冰伤，每具冰骸再增加 60%，并施加 2 回合「寒核侵蚀」。']
 if(s.id==='char-eriri-summon-spirit'){
   const actions={
    '绯红画狼':'冲到敌人身边撕咬，留下灼墨。退场时引发近距离火爆。',
    '苍晶盾偶':'在空格画出冰晶守卫。它会嘲讽敌人、架起冰盾，退场时给附近敌人附加减速。',
    '流金星翼':'以光羽支援队友，优先照顾伤者。退场时为英梨梨回复灵感。'
   }
   return [actions[trimEmoji(mode)]||'选择一种画灵。','画灵存在 3 回合，回合结束自动行动。场上至多 3 只，超出时替换最早的一只。','灵感满 4 时消耗 '+(u.saekanoRelic?1:2)+' 点，免费召唤精修稿。']
 }
 if(s.动作描述&&(s.手动倍率||s.标签?.includes('03专属技')||s.id?.startsWith('ult-')||u.oregairuMeter!=null||/^char-(?:yukino|yui|iroha|komachi|shizuka|haruno|yumiko|saki|hina-ebina)$/.test(u.档案ID))){
   let body=conciseBody(s.动作描述)
   if(s.限定形态)body=body.replace(/^\s*瞬步/,'瞬步')
   if(u.档案ID==='char-mutsumi'&&/睦：.*墨：/.test(body)){
     const parts=body.split('墨：')
     body=u.exp31State?.mode==='mortis'?parts[1]:parts[0].replace(/^睦：/,'')
   }
   if(s.id==='char-mutsumi-mask-switch'&&u.exp31State?.mode==='mortis')body='提前结束墨提斯形态，返回若叶睦。归还面具会清空残影和傀丝。'
   if(s.id==='char-kirito-return'&&s.追击)body='消耗 1 个撤离点，留在当前格。下一次攻击命中时追加一次普攻。'
   if(s.淬火===false)body=body.replace(/；若消耗1余温则追加破盾\+30%|，可消耗1余温使物攻\+12%/g,'')+' 本次保留余温。'
   if(formBook.has(s.id))body=body.replace(/^双形态必杀·形态 [AB]（[^）]*）：/,'').replace(/^需场上有 ≥ 1 具「霜塑冰骸」）：/,'')
   return body.split(/[；\n]|(?<=。)(?=\S)/).filter(Boolean)
 }
 return skillLines(s,u,mode).map(conciseBody).filter(Boolean)
}
function abilityTiming(u,s){
 let v=''
 if(s.标签?.includes('咏唱技'))v=s.groupIndex===3?'追踪敌人 · 下次行动开始落雷':s.groupIndex===4?'雷轨固定在原格 · 下次行动开始结算':'本次行动结束落前奏 · 读条归零落终曲'
 else if(s.id==='skill-silica-assist-lash')v='同行者 · '+(u.exp31State?.partner||'尚未指定')
 else if(s.id==='ult-yukino-cryo-nuke')v='需要冰骸 · 两种终式共享 3 回合冷却'
 else if(formBook.has(s.id))v='两种形态共享 '+(s.冷却回合||3)+' 回合冷却'
 else if(s.淬火!==undefined)v='现有余温 '+(u.exp31State?.heat||0)+' · '+(s.淬火?'消耗 1 点':'本次保留')
 else if(s.目标==='指定位置')v=/召唤|人偶|退路|糖霜|轻步/.test(s.名称)?'选择空格 · 可点上方被立绘挡住的格子':'在范围内指定落点'
 return v?'<p class="a-time">'+esc(v)+'</p>':''
}
// Use the actual board and the same validator as the action. Never run a simulated battle per tile.
function currentBoard(engine,state,actor,skill,options,snapshot){
 const map=state.地图||engine._地图(),cols=map.列||8,rows=map.行||8
 const occupants=new Map(),tiles=[],blocked=new Set((map.blockedCells||map.阻挡格||[]).map(v=>cellKey({列:v.列??v.x,行:v.行??v.y})))
 for(const v of state.单位.filter(onBoard))for(const p of Grid.occupiedCells(v.位置,v.体型||1))occupants.set(cellKey(p),v)
 for(let y=1;y<=rows;y++)for(let x=1;x<=cols;x++)tiles.push({列:x,行:y})
 const aim=snapshot.aim||[],aimKeys=new Set(aim.map(cellKey)),prefer=skill.目标==='指定位置',ally=/^(己方|友方)/.test(skill.目标)
 const legal=[],loose=[]
 const name=actor.出场称呼
 const temp=Object.create(engine)
 temp._预测=true
 temp._场={...engine._场,单位:engine._场.单位.map(x=>x.出场称呼===name?structuredClone(x):x)}
 for(const p of aim){
   const v=occupants.get(cellKey(p)),point={...p,...options}
   const one=skill.范围?.形状==='单体'
   if(one&&!prefer&&!v&&!state.arFields?.some(x=>x.hp&&sameCell(x.pos,p))&&!state.pillars?.some(x=>sameCell(x,p)||sameCell(x.pos,p)))continue
   if(one&&v&&!prefer&&skill.目标!=='任意单体'&&skill.目标!=='自己'&&ally!==(v.阵营===actor.阵营))continue
   if(v&&one&&v===actor&&skill.作用自身==='否')continue
   const dist=Math.abs(p.列-actor.位置.列)+Math.abs(p.行-actor.位置.行)
   const target=one&&v&&!prefer?v.出场称呼:undefined
   const mouse={...p,...(target?{selectedTarget:target}:{})}
   loose.push(mouse)
   if(snapshot.reason)continue
   try{
    const sim=temp._准备(name,skill.名称,point,target)
    const weigh=sim.目标.filter(living).length*4+(v&&!prefer?2:0)+(ally&&v&&v.当前资源.生命<v.常态数值.最大生命?2:0)-.05*dist+(prefer&&dist===2?1:0)
    legal.push({...mouse,weight:weigh})
   }catch{}
 }
 legal.sort((a,b)=>b.weight-a.weight)
 const point=legal[0]||loose[0]||aim[0]||actor.位置
 const impact=engine.范围格(name,skill.名称,{...options,...point})||[]
 return {actor,options,rows,cols,tiles,aimKeys,legal,point,occupants,blocked,impact,skill}
}
function boardMarkup(b){
 const {rows,cols,point,tiles,actor,occupants,aimKeys,legal,impact,blocked}=b
 const keys=new Set(legal.map(cellKey)),hit=new Set(impact.map(cellKey))
 const note=b.skill.id==='skill-ebina-dual-storyboard'?'星盘连线':rows+' × '+cols+' · 当前站位'
 return `<div class="diagram aurora-map" ${b.skill.id==='skill-ebina-dual-storyboard'?'data-variant="partners"':''}>
 <b>${note}</b><div class="mini8" style="--cols:${cols};--rows:${rows};grid-template-columns:repeat(${cols},minmax(0,1fr))">${tiles.map(q=>{
   const k=cellKey(q),v=occupants.get(k),origin=sameCell(q,actor.位置),good=keys.has(k)
   const cl=[origin?'origin':'',v&&!origin?v.阵营===actor.阵营?'friend':'foe':'',hit.has(k)?'impact':'',aimKeys.has(k)?'reach':'',blocked.has(k)?'blocked':'',sameCell(q,point)?'chosen':''].join(' ')
   const label=k+(v?' · '+unitName(v):'')+(good?' · 选择此格':'')
   return `<button type="button" class="${cl}" tabindex="-1" data-map-cell="${k}" data-legal="${good}" title="${esc(label)}" aria-label="${esc(label)}" ${good?'':'disabled'}><i class="mini-pin"></i></button>`
 }).join('')}</div>
 <output>${legal.length?'点小地图选择落点':'当前站位预览'}</output>
 <div class="a-legend"><span>自己</span><span>友</span><span>敌</span><span>范围</span></div></div>`
}
// Board ornaments share the board transform, never take pointer input and only load when placed.
const propData={
 pebble:['星石','#96ddff','友军经过时拾取，恢复生命、魔力与专注，净化并强化下次行动。'],
 icing:['糖霜','#ffb9ca','经过便可拾取，回复生命与专注。真奈首次与伙伴分享时双方另有补给。'],
 puppet:['人偶','#9df5c4','分担若叶睦受到的伤害，积攒傀丝。可以被击破。'],
 beacon:['标险','#ffbe64','友军经过获得移动和专注，敌人经过会减速并且受到更多伤害。','trap'],
 smoke:['烟雾','#b2daff','友方可借烟雾脱身。敌人经过时会失去隐蔽。'],
 guard:['警戒','#8adaff','踏入警戒区将遭遇海铃的冰属性拦截。'],
 barrier:['门闩','#ffcb81','阻断敌人的通路。防线的实际格子以连线为准。'],
 pouch:['诱饵','#f4bc78','踏入诱饵区域的敌人会损失移动额度和异常抵抗。'],
 ember:['余烬','#ff7d52','敌军踏入后附着灼刺。'],
 frost:['音域','#90e8ff','经过音域的敌人会感染霜蚀。','pillar'],
 track:['雷轨','#bfa7ff','咏唱结束时结算雷击。雷轨锁定落点，追踪落雷随目标移动。'],
 flag:['令旗','#ffd581','迪亚贝尔的前线令旗。留在旗帜附近可以获得支援。','banner'],
 exit:['退路','#8fc5fd','桐人攻击命中后可以回到标记，也可以留在原地追击。'],
 shadow:['替身','#aed9ff','比企谷八幡留下的诱导替身。'],
 bait:['反制','#d398ec','比企谷八幡向周围发起挑衅。','thorn'],
 veil:['冰幕','#8ce6ff','真奈留下的冰晶微幕。区域内友方可获得治疗。'],
 mirror:['虚镜','#ff9abb','阳乃的镜面不占格。指定弹道穿过镜面时可获得强化。'],
 sunflower:['花田','#ffdf72','结衣的暖光花田。范围内的友军可以得到支援。'],
 sigil:['焦印','#ff9757','优美子留下的日冕焦印。可用烈焰天雨覆盖引爆。'],
 rain:['天雨','#ff866c','烈焰天雨在该区域持续造成伤害。'],
 crystal:['冰晶','#86efff','雪乃的六花冰晶。可通过六花共振或弹道引爆。'],
 husk:['冰骸','#a9cbff','雪乃的霜塑冰骸。可作为绝零冰核的启动条件。'],
 drum:['鼓柱','#ffe389','鼓柱之间形成节拍线，可以与星锚连接。'],
 anchor:['星锚','#ffa371','星锚与鼓柱之间的金色连线表示共鸣。'],
 gate:['噪门','#da9cff','音噪门的影响范围见地面边界。'],
 rose:['伏笔','#ffaac9','诗羽的伏笔。未熟成时波及十字五格，熟成后覆盖九格。']
}
function fieldNote(x){return propData[x.kind]?.[2]||x.title||''}
function fieldItems(state,roses=false){
 const list=[...(state.arFields||[])]
 for(const [k,f,title,radius] of [['mirror','harunoMirrors','绯月虚镜'],['sunflower','yuiFields','暖光花田',1],['sigil','yumikoSigils','日冕焦印',1],['rain','yumikoRains','烈焰天雨',1],['crystal','yukinoCrystals','六花冰晶'],['husk','yukinoHusks','霜塑冰骸']]){
  for(const a of state[f]||[])list.push({...a,kind:k,title:a.nuke?'绝零冰核':title,pos:a,radius,shape:'box'})
 }
 for(const u of state.单位||[])if(u.gate)list.push({kind:'gate',owner:u.出场称呼,pos:u.gate,title:u.gate.master?'主噪门':'噪门',turns:u.gate.turns,radius:u.gate.radius||1,shape:'box'})
 for(const a of state.pillars||[])list.push({...a,kind:a.anchor?'anchor':'drum',pos:{列:a.col,行:a.row},title:a.anchor?'星锚':'节拍鼓柱',owner:a.ownerId,turns:a.remainingTurns})
 if(roses)for(const a of state.roseMarks||[])list.push({kind:'rose',pos:{列:a.col,行:a.row},title:'蔷薇伏笔 · '+(a.standby?'待爆':a.mature?'熟成':'花苞'),owner:a.ownerId})
 return list.filter(x=>x.pos&&x.pos.列>0&&x.pos.行>0&&(x.turns==null||x.turns>0)&&Object.hasOwn(propData,x.kind))
}
function fieldAt(state,p){
 return fieldItems(state,true).filter(x=>sameCell(x.pos,p)||x.cells?.some(a=>sameCell(a,p))).map(x=>{
  const unit=state.单位.find(u=>u.档案ID===x.owner||u.出场称呼===x.owner)
  const text=[unit?unitName(unit):x.owner,x.hp!=null?'生命 '+num(x.hp):'',x.turns?'余 '+num(x.turns)+' 回合':''].filter(Boolean).join(' · ')
  return `<div style="--field:${propData[x.kind][1]}"><b>${esc(x.title)} <small>${cellKey(p)}</small></b><span>${esc(fieldNote(x))}</span><small>${esc(text)}</small></div>`
 })
}
function propLayer(state,view){
 const items=fieldItems(state),units=state.单位.filter(onBoard)
 const crowded=new Set(units.flatMap(v=>Grid.occupiedCells(v.位置,v.体型||1).map(cellKey)))
 const links=[],under=[],top=[],seen=new Map(),counts=new Map()
 for(const x of items){const k=cellKey(x.pos);counts.set(k,1+(counts.get(k)||0))}
 for(const u of units)for(const m of u.arMarks||[]){
   if(!['同行信号','点名连线','水影锚点'].includes(m.name))continue
   const a=units.find(v=>v.出场称呼===m.owner)
   if(!a||a===u)continue
   const p=view.groundPoint(u.位置.列,u.位置.行),q=view.groundPoint(a.位置.列,a.位置.行)
   const gap=Math.abs(u.位置.列-a.位置.列)+Math.abs(u.位置.行-a.位置.行)
   const dark=m.name==='同行信号'&&(gap<2||gap>4)
   links.push(`<path class="field-link" style="--wire:${dark?'#9aa4b6':roleInk(a.档案ID,true)};opacity:${dark?.36:.85}" d="M${p.x} ${p.y} Q${(p.x+q.x)/2} ${(p.y+q.y)/2-47} ${q.x} ${q.y}"/>`)
 }
 for(const x of items){
   const [label,ink,,asset=x.kind]=propData[x.kind],{列,行}=x.pos,k=cellKey(x.pos)
   const pos=view.groundPoint(列,行),i=seen.get(k)||0,n=counts.get(k)
   seen.set(k,i+1)
   if(!pos)continue
   if(x.radius||x.cells?.length){
     const positions=x.cells||view.allCells().filter(c=>x.shape==='box'?Math.max(Math.abs(c.列-列),Math.abs(c.行-行))<=x.radius:Math.abs(c.列-列)+Math.abs(c.行-行)<=x.radius)
     under.push(fieldPatch(view,x.pos,x.radius,ink,x.kind,positions))
   }
   const busy=crowded.has(k),small=busy||n>1
   const offset=busy?(i%2?-51:51):n>1?(i-(n-1)*.5)*51:0
   const scale=clamp(fieldScale(view,列,行),.68,1.18)
   const url=new URL('assets/effects/objects/'+asset+'.webp',battleAssetRoot).href
   const flag=({anchor:'seika-anchor',mirror:'haruno-mirror-sigil',sunflower:'yui-field-sigil'})[x.kind]||''
   const title=x.nuke?'冰核':label
   const turns=x.turns?' '+num(x.turns):''
   const bar=x.hp&&x.maxHp?`<rect x="-28" y="-13" rx="2" height="4" width="56" fill="#160e19"/><rect x="-27" y="-12.5" rx="2" height="3" width="${Math.round(clamp(x.hp/x.maxHp,0,1)*54)}" fill="${ink}"/>`:''
   top.push(`<g class="a-prop ${flag}" data-prop="${x.kind}" data-cell="${列}-${行}" transform="translate(${pos.x} ${pos.y}) scale(${scale})">
    <ellipse rx="44" ry="14" fill="#140c25" opacity=".31"/><ellipse rx="46" ry="15.5" fill="${ink}" fill-opacity=".23" stroke="${ink}" stroke-width="1.65"/>
    <ellipse class="prop-orbit" rx="52" ry="19" fill="none" stroke="${ink}" stroke-width="2.4" pathLength="100" stroke-dasharray="23 8 1 18"/>
    <g transform="translate(${offset} ${busy?6-Math.floor(i/2)*44:0}) scale(${busy?.55:small?.63:.91})">
    <image class="prop-art" href="${esc(url)}" x="-52" y="-93" width="104" height="104" preserveAspectRatio="xMidYMid meet"/>
    ${bar}<path d="M-45 6l9-10h72l9 10-9 11h-72Z" fill="#1c1423" stroke="${ink}" stroke-width="1.2"/>
    <text x="0" y="13" font-size="17" font-weight="700" text-anchor="middle" fill="#fff5d7">${title+turns}</text></g></g>`)
 }
 return '<g class="aurora-props" pointer-events="none">'+under.join('')+links.join('')+top.join('')+'</g>'
}
const ORE_MECH={
 yukino:['冰晶会在弹道上被引爆，冰骸是绝零冰核的材料。虚镜上的霜层可引爆，镜子本体保留。','先让冰晶与冰骸处在同排或同列，再用六花共振拉出切割线。没有冰骸时可改用凛冬终焉。'],
 yui:['花瓣最多 4 枚，每瓣提高暖光回复 2%。至少保留 2 瓣时可进行紧急救护。','救人前为结衣相邻格留出空位，低血队友才有地方被拉回。'],
 iroha:['标记一名靠谱靠山。未签约时可免费改签，这次没有分红。','筹码上限 4 枚，2 枚起可为靠山发放护盾和回复。满额且有圣物时只花 1 枚。'],
 komachi:['得分最多 5 分，每分提供 2% 速度。身边 3 格内的队友消耗魔力时可获得折扣。','把加餐交给魔力不足或关键技能仍在冷却的伙伴，提供魔力、专注和移动。'],
 shizuka:['按近战命中段数推进圣光。未就绪时三连打最多推进 3 击，就绪时根据整次实伤触发一次追击。','炽意上限取最大生命的 50%，强化后为 65%。积至上限的 80% 可强制触发圣光。'],
 haruno:['虚镜不占格。镜面同时存在上限为 2，持续 3 回合。放置新镜还能为另一面续时。','让攻击轨迹穿过镜面。雪乃能为镜面镀霜，优美子的日冕炮则可以沿镜面贯穿。'],
 yumiko:['红辉属于优美子，每枚提高 6% 伤害。焦印留在地面，炽焰烙印附在敌人身上。普通上限为 2 处焦印，有圣物时为 3 处。','红宝裁决结算敌人身上的烙印。贯界炮适合直线上的敌群，烈焰天雨覆盖焦印可以立即引爆，没有焦印则补布一处。两种必杀共享冷却。'],
 saki:['寒锋刻度属于沙希，每格提供 4% 冰伤。霜痕分别记录在每个敌人身上。','2 格刻度即可交叉清算。选择 2 格外的目标会先滑步贴近，再引爆霜痕获得护盾。'],
 'hina-ebina':['同时保留 2 位主笔搭档。选择新伙伴时会替掉最早的搭档，重新选择现任搭档则为两人润色。','分镜连线以在场搭档为端点，沿线只攻击敌方。先调整站位让敌人落在线上，再点击其中一位搭档。']
}
function linkManual(u,engine){
  const clauses=engine?._pairList?.(u.出场称呼)||[]
  if(!clauses.length)return ''
  const count=clauses.filter(a=>a.active).length
  const rows=clauses.map(({active,other,route,label,detail,state,quota=[]})=>{
    const body=detail.split('\n').map(line=>'<p>'+highlightText(line)+'</p>').join('')
    const uses=quota.map(({label,used,period})=>`<span class="duet-use${used?' spent':''}"><i></i>${esc(label)} · ${esc(period)}剩 ${used?0:1} 次</span>`).join('')
    return `<article class="duet-line${active?' ready':''}">
      <header><small>${esc(route)} · ${esc(other)}</small><span>${esc(active?'已启用':state)}</span></header>
      <h4>${esc(label)}</h4>${body}${uses?'<div class="duet-uses">'+uses+'</div>':''}</article>`
  }).join('')
  return `<details class="duet-book">
    <summary><svg viewBox="0 0 28 20" aria-hidden="true" width="26" height="19"><g fill="none" stroke="currentColor" stroke-width="1.45"><path d="M1 10 9 2l8 8-8 8ZM11 10l8-8 8 8-8 8Z"/><path fill="currentColor" d="m14 7 3 3-3 3-3-3z"/></g></svg><b>纪念物联动</b><span class="duet-total">${count?'已启用 '+count+' / '+clauses.length:clauses.length+' 项条件'}</span><i aria-hidden="true"></i></summary>
    <div class="duet-info">在战外激活纪念物。已启用的效果满足距离和时机要求后才会触发。</div>
    <div class="duet-list">${rows}</div>
  </details>`
}

function handbook(u,state,passive,mech,rules,engine){
 const role=shortRole(roleOf(u)),memo=auroraHandbook[role],meter=readMeter(u,state,[],engine)
 const a=u.技能||[],base=a.find(s=>s.用途==='被动'&&s.动作描述),body=base?.动作描述||memo?.[1]||''
 const title=passive?(rules?.[0]||memo?.[0]||u.固有被动||base?.名称||'固有被动'):(mech?.[0]||memo?.[2]||u.专属机制||meter?.name||'特殊机制')
 const out=[],add=(label,text,kind,on=null)=>{if(text)out.push({label,text:String(text).replace(/【03 专属机制技 · 0 槽】/g,'').replace(/(?<!\d)03(?=专属技|技|冷却|\s|同步)/g,'专属技').replaceAll('专属技专属技','专属技').replaceAll('专属技技','专属技'),kind,on})}
 const [innate,special]=body.split('【专属机制】')
 const tag=passive?'固有被动':'特殊机制'
 if(passive){
   const desc=innate.replace(/^【固有被动】/,'').replace(/^《[^》]+》[：:]\s*/,'')
   const pieces=desc.split(/[；\n]/).filter(x=>x.length>2)
   if(rules){
     add('固有效果',rules[1],tag,living(u))
     rules.slice(2).forEach(([label,text,on],i)=>add(label,text,['成长强化','羁绊联动','关系加成','协作加成'][i]||'角色联动',!!on))
   }else{
     pieces.forEach((text,i)=>add(i===0?'固有效果':/首次|一次|每场|每回合|每轮/.test(text)?'触发与次数':/以下|[<>≥≤]|生命|HP|距离/.test(text)?'条件加成':'联动效果',text,tag))
     if(memo?.[3])add('使用提示',memo[3],'实战')
   }
 }else{
   if(mech)mech.slice(1).forEach((line,i)=>add(['运作方式','生效条件','数值变化','行动联动'][i]||'补充',line,tag))
   else{
     const lines=ORE_MECH[role]||[special]
     lines.forEach((text,i)=>add(i?'配合方式':'运作方式',text,tag))
     const tools=a.filter(x=>x.标签?.includes('03专属技')||x.id?.startsWith('char-')&&x.slotCost===0&&x.用途!=='被动'&&!x.id.includes('basic'))
     for(const s of tools)add(s.显示名称||s.名称,s.动作描述||skillLines(s,u).join('。'),(s.行动消耗||0)+' AP · '+(s.资源消耗?.魔力||0)+' MP · 冷却 '+(s.冷却回合||0))
     if(tools.length<2){
       const link=a.find(s=>s.id===memo?.[4])||a.find(x=>x.groupIndex===6)||a.find(x=>ultimateSkill(x))
       if(link&&link.动作描述)add(link.显示名称||link.名称,conciseBody(link.动作描述),'关联技能')
     }
   }
 }
 const owned=(state.arFields||[]).filter(x=>x.owner===u.出场称呼)
 if(!passive&&owned.length)add('场上物件',owned.map(x=>x.title+' ('+cellKey(x.pos)+') · '+x.turns+' 回合'+(x.hp?' · '+x.hp+' 生命':'')).join('，'),'当前战况')
 if(out.length<2&&meter)add('当前进度',meter.name+' '+meter.value+' / '+meter.cap+' · '+meter.hint+' · '+meter.detail,'实时读数',meter.ready)
 if(!out.length)return '<div class="empty-state">该单位未登记专属机制。</div>'
 return `<div class="a-manual"><div class="a-hero"><div><small>${esc(unitName(u))}　 / 　${tag}</small><h3>${icon('star')}${esc(String(title).replace(/[《》]/g,''))}</h3></div>${renderMeter(meter)}</div>${passive?linkManual(u,engine):''}<div class="card-pair">${out.map(({label,text,kind,on},i)=>`<section class="star-card sao-frame"><h4><span>${esc(label)}</span>${on==null?'':`<span class="lamp ${on?'on':''}">${on?'生效':'未生效'}</span>`}</h4><p>${highlightText(text)}</p><footer>${esc(kind)}</footer></section>`).join('')}</div></div>`
}
function auroraStatuses(u,state,add){
 const labels={atk:'物攻',mag:'魔攻',def:'双防',both:'双攻',armor:'物防',resistance:'魔防',speed:'速度',dodge:'闪避',crit:'暴击率',critDmg:'暴伤',critTaken:'受暴伤',accuracy:'命中',resist:'异常抵抗',taken:'承伤',reduce:'减伤',areaReduce:'范围减伤',armorReduce:'物理减伤',pDmg:'物伤',melee:'近战减伤',final:'终伤',heal:'受疗',pen:'穿透',dotTaken:'持续承伤',mpCost:'技能耗魔',break:'破盾',share:'分担',retaliate:'反击',burn:'灼烧'}
 const flags={stun:'无法行动',root:'无法移动',brace:'免击退',controlGuard:'免控制',noFocus:'无法回复专注',freeStep:'脱身'}
 const memo={僵线:'墨提斯的攻击可引爆僵线。',铁胆:'守住相邻队友。',有趣:'逃出两格或攻击其他队友时触发贴咬。',同行信号:'在 2 至 4 格的间距内获得加成。',定心:'免疫畏缩与轻度恐惧。',灼烧:'行动开始时受到火焰伤害。',星蚀标靶:'初华的双箭可追加一段光伤。',火心:'火盾存在时以灼刺回应近战攻击。',战利勘察:'全队对该目标暴击率提升 10%。',稳脚扎根:'周围 2 格内友方不会被击退。',免控一次:'抵消下一次常规控制。',实测样本:'桐人攻击此单位时提升暴击与穿透。',野猫竖毛:'首次闪避后以风伤反挠。',冲劲:'强化蔷薇刺击。',剑豪宣言:'强化宣言形态下的重击。'}
 for(const x of u.arMarks||[]){
  const tags=Object.entries(x.mods||{}).filter(([k,v])=>v&&k!=='limit').map(([k,v])=>flags[k]||({move:'移动',range:'射程'})[k]&&(k==='move'?'移动 ':'射程 ')+(v>0?'+':'')+v+' 格'||(labels[k]?labels[k]+' '+deltaText(v):'')).filter(Boolean)
  const note=x.details||memo[x.name]||tags.join('，')||'由 '+x.owner+' 施加，随该角色的行动结算。'
  if(!tags.length)tags.push(x.bad?'敌方效果':'协作效果')
  add(x.name,x.bad?'减益':'增益',x.owner,tags,note,x.turns>=999?'持续':x.turns+' 回合',x.bad?'bolt':'star',x.locked?'不可移除':x.bad?'可净化':'可驱散')
 }
 for(const x of Object.values(u.gbcDots||{})){
  const extra=({霜蚀:'双防 -12%',蚀锋:'受疗 -30%',弦颤:'可传导',震裂:'可触发反哺',灼刺:'可引爆'})[x.name]
  add(x.name,'减益',x.owner||x.source,[(x.elem||'')+'伤',Math.round((x.power||x.rate||0)*100)+'% '+(x.stat||''),'失衡 +'+x.stagger,extra],'行动开始时结算。提前引爆不消耗剩余回合。',x.turns+' 回合','fire','可净化')
 }
 for(const x of state.arFields||[]){
  const inArea=x.cells?x.cells.some(p=>sameCell(p,u.位置)):x.shape==='box'?Math.max(Math.abs(x.pos.列-u.位置.列),Math.abs(x.pos.行-u.位置.行))<=x.radius:Math.abs(x.pos.列-u.位置.列)+Math.abs(x.pos.行-u.位置.行)<=x.radius
  if(x.owner!==u.出场称呼&&!inArea)continue
  add(x.title,'领域',x.owner,[cellKey(x.pos),x.hp?'生命 '+x.hp+'/'+x.maxHp:'',inArea?'位于范围内':'已布置'],fieldNote(x),x.turns+' 回合','guard')
 }
}

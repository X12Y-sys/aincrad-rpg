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

const PAGE_SKELETON = "<main id=\"game\" class=\"game commands-off\" aria-label=\"通用 RPG 战斗\">\n<div class=\"viewport\" id=\"viewport\" aria-label=\"2.5D 战场，可拖动与缩放查看\"><canvas id=\"sceneryFar\" class=\"scenery-far\" width=\"64\" height=\"45\" aria-hidden=\"true\"></canvas><div id=\"world\" class=\"world\"><img class=\"scenery\" src=\"\" alt=\"战场\"><svg id=\"introShade\" class=\"intro-shade\" viewBox=\"0 0 2000 1400\" aria-hidden=\"true\"></svg><div id=\"introZoneA\" class=\"intro-zone ally\" aria-hidden=\"true\"></div><div id=\"introZoneB\" class=\"intro-zone foe\" aria-hidden=\"true\"></div><div id=\"runeLayer\" class=\"rune-layer\"></div><div class=\"intro-wipe\" aria-hidden=\"true\"><svg id=\"introGrid\" class=\"intro-grid\" viewBox=\"0 0 2000 1400\"></svg></div><svg id=\"ground\" class=\"ground\" viewBox=\"0 0 2000 1400\" aria-label=\"战场格线与能力范围\"></svg><svg id=\"path\" class=\"path\" viewBox=\"0 0 2000 1400\" aria-hidden=\"true\"></svg><canvas id=\"mapEffects\" class=\"map-effects\" width=\"2000\" height=\"1400\" data-world-canvas=\"true\" aria-hidden=\"true\"></canvas><div id=\"landRing\" class=\"land-ring\" aria-hidden=\"true\"></div><div id=\"figures\"></div><div id=\"mapFloats\" class=\"map-floats\" aria-hidden=\"true\"></div></div></div><div class=\"speedlines\" aria-hidden=\"true\"></div><div class=\"vignette\" aria-hidden=\"true\"></div>\n<header class=\"top\"><div class=\"place\"><span></span><small id=\"objective\"></small><output id=\"feastStatus\" class=\"feast-status\" aria-live=\"polite\" hidden></output></div><div class=\"party-wrap\"><div class=\"party-label\"><span id=\"partyCount\"></span><span>点选人物 · 指示 / 操控 / 详情</span></div><div id=\"party\" class=\"party\" aria-label=\"己方队伍\"></div></div><div class=\"battle-meta\"><span id=\"counts\"></span><button id=\"autoBattle\" class=\"icon speed auto\" aria-pressed=\"false\" aria-label=\"全自动：主角也交给指示行动\"><i aria-hidden=\"true\"></i>自动</button><button id=\"speed\" class=\"icon speed\" aria-label=\"演出倍速，点击切换\">1×</button><button id=\"fullscreen\" class=\"icon speed\" aria-label=\"全屏\" hidden>全屏</button><button id=\"settingsButton\" class=\"icon speed\" aria-label=\"战斗设置\">⚙</button></div></header>\n<div id=\"timeline\" class=\"timeline\" aria-label=\"行动顺序\"></div>\n<div class=\"camera-tools\"><button id=\"zoomIn\" aria-label=\"放大视野\" data-g=\"＋\"></button><button id=\"focus\" aria-label=\"定位当前人物\" data-g=\"◎\"></button><button id=\"zoomOut\" aria-label=\"拉远视野\" data-g=\"－\"></button><button id=\"enemyButton\" aria-label=\"查看敌方人物\" data-g=\"敌\"></button></div>\n<div id=\"guide\" class=\"guide\" role=\"status\"></div>\n<nav id=\"commands\" class=\"commands sao-dock\" aria-label=\"行动\"><button id=\"move\"><i>◇</i><span>移动</span><small>移动额度</small></button><button id=\"ability\"><i>✧</i><span>能力</span><small>选择</small></button><button id=\"items\" hidden><i>❖</i><span>道具</span><small></small></button><button id=\"flee\"><i>⇢</i><span>撤离</span><small>掷骰</small></button><button id=\"end\"><i>⌁</i><span>结束回合</span></button></nav>\n<section id=\"abilityMenu\" class=\"ability-menu ink\" aria-label=\"能力列表\" hidden><div class=\"panel-title\"><span>能力</span><button id=\"closeAbility\" aria-label=\"收起能力\">×</button></div><div class=\"ability-body\"><div id=\"abilityList\" class=\"ability-list\"></div><div id=\"abilityInfo\" class=\"ability-info\"></div></div></section>\n<button id=\"aimBubble\" class=\"aim-bubble\" hidden aria-hidden=\"true\" tabindex=\"-1\"></button><section id=\"forecast\" class=\"forecast ink\" aria-label=\"行动预览\" hidden><div class=\"panel-title\"><span id=\"forecastName\"></span><button id=\"cancel\" aria-label=\"取消当前选择\">×</button></div><div class=\"forecast-body\"><div id=\"forecastMeta\" class=\"forecast-meta\"></div><div id=\"aimTools\" class=\"aim-tools\"></div><div id=\"affected\" class=\"affected\"></div></div><div class=\"forecast-footer\"><span id=\"warning\"></span><button id=\"confirm\" class=\"primary\">发动</button></div></section>\n<div id=\"unitMenu\" class=\"unit-menu ink\" hidden aria-label=\"人物菜单\"><div class=\"panel-title\"><span id=\"menuName\"></span><button id=\"closeUnitMenu\" aria-label=\"收起人物菜单\">×</button></div><div id=\"menuResource\" class=\"menu-resource\"></div><div id=\"controlRow\" class=\"menu-row\"><span>操控</span><button data-control=\"否\">自动</button><button data-control=\"是\">操控</button></div><div id=\"strategyRow\" class=\"menu-row\"><span>指示</span><button data-strategy=\"攻击\">攻击</button><button data-strategy=\"防御\">防御</button><button data-strategy=\"均衡\">均衡</button></div><button id=\"inspect\" class=\"inspect-link\">查看详情 <span>↗</span></button></div>\n<div class=\"bottom-hud\"><div id=\"actorCard\" class=\"actor-card\"></div></div>\n<section id=\"handoff\" class=\"handoff ink\" hidden><span id=\"handoffText\">行动已交出，等待后续局势</span><button id=\"sendReport\" class=\"primary\" hidden>交给正文</button><button id=\"viewReport\">行动摘要</button><button id=\"copyReport\">复制回报</button></section>\n<div id=\"veil\" class=\"veil\" hidden></div>\n<aside id=\"detail\" class=\"detail ink\" role=\"dialog\" aria-modal=\"true\" aria-label=\"人物详情\" hidden><button id=\"closeDetail\" class=\"modal-close\" aria-label=\"关闭人物详情\">×</button><div id=\"detailPortrait\" class=\"detail-portrait\"></div><div class=\"detail-body\"><div id=\"detailName\" class=\"detail-name\"></div><nav id=\"detailTabs\" class=\"detail-tabs\" aria-label=\"人物资料\"><button data-tab=\"数值\">数值</button><button data-tab=\"能力\">能力</button><button data-tab=\"状态\">状态</button></nav><div id=\"detailContent\" class=\"detail-content\"></div></div></aside>\n<aside id=\"enemyDrawer\" class=\"drawer ink\" hidden aria-label=\"敌方人物\"><div class=\"panel-title\"><span>敌方人物</span><button id=\"closeEnemies\" aria-label=\"关闭敌方人物\">×</button></div><div id=\"enemyList\"></div></aside>\n<aside id=\"settings\" class=\"drawer ink\" hidden aria-label=\"战斗设置\"><div class=\"panel-title\"><span>战斗设置</span><button id=\"closeSettings\" aria-label=\"关闭战斗设置\">×</button></div><label class=\"check\"><input id=\"short\" type=\"checkbox\">简短演出</label><details><summary>作者入口 · 中文数据</summary><p class=\"muted\">开战数据或正文接续快照。接续只装载当前值，不重算正文。</p><textarea id=\"dataInput\" aria-label=\"中文战场数据\" rows=\"9\" spellcheck=\"false\"></textarea><button id=\"applyData\" class=\"secondary\">应用数据</button><button id=\"copyState\" class=\"secondary\">复制当前快照</button><p id=\"dataError\" role=\"alert\"></p><div id=\"supportInfo\" class=\"muted\"></div></details></aside>\n<section id=\"reportPanel\" class=\"report-panel ink\" role=\"dialog\" aria-modal=\"true\" aria-label=\"行动摘要\" hidden><div class=\"panel-title\"><span id=\"reportTitle\">行动摘要</span><button id=\"closeReport\" aria-label=\"关闭行动摘要\">×</button></div><div id=\"reportReadable\"></div><details><summary>中文回报</summary><pre id=\"reportJson\"></pre></details><button id=\"copyReport2\" class=\"primary\">复制回报</button></section>\n<section id=\"dice\" class=\"dice-panel\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"diceTitle\" hidden><div class=\"dice-card\"><h2 id=\"diceTitle\">撤 离</h2><p class=\"dice-rule\" id=\"diceRule\"></p><div class=\"d20\" id=\"d20\" aria-live=\"polite\"><svg viewBox=\"-60 -60 120 120\" aria-hidden=\"true\"><polygon class=\"d20-shell\" points=\"0,-54 47,-27 47,27 0,54 -47,27 -47,-27\"/><polygon class=\"d20-face\" points=\"0,-34 30,18 -30,18\"/><path class=\"d20-edge\" d=\"M0,-54 0,-34 M47,-27 30,18 M47,27 30,18 M0,54 30,18 M0,54 -30,18 M-47,27 -30,18 M-47,-27 -30,18 M-47,-27 0,-34 M47,-27 0,-34\"/></svg><b id=\"d20Num\">?</b></div><p class=\"dice-out\" id=\"diceOut\"></p><div class=\"dice-acts\" id=\"diceActs\"><button id=\"diceRoll\" class=\"primary\">掷骰</button><button id=\"diceCancel\">取消</button></div></div></section>\n\n<section id=\"encounter\" class=\"encounter ink\"><small></small><h1>交锋</h1><p id=\"encounterText\">交锋地点已经确定。按下开始，进入战场。</p><div class=\"encounter-party\" id=\"encounterParty\"></div><div class=\"encounter-actions\"><button id=\"gateTalk\" hidden>交流</button><button id=\"gateFlee\" hidden>逃跑</button><button id=\"gateAuto\" title=\"主角也交给 AI，整场自动打完\">自动</button><button id=\"start\" class=\"primary\">战斗</button></div></section>\n<section id=\"execution\" class=\"execution\" aria-hidden=\"true\" hidden></section><section id=\"duel\" class=\"duel\" role=\"dialog\" aria-modal=\"true\" aria-label=\"能力演出\" hidden><img class=\"duel-bg\" src=\"\" alt=\"交锋场景\"><div class=\"duel-dark\"></div><div id=\"duelActor\" class=\"duel-actor\"></div><div id=\"duelTargets\" class=\"duel-targets\"></div><canvas id=\"effects\" aria-hidden=\"true\"></canvas><div id=\"duelFloats\" class=\"duel-floats\"></div><div id=\"slash\" class=\"slash\"><div id=\"eyes\" class=\"eyes\"></div><div class=\"slash-title\"><span id=\"duelActorName\"></span><strong id=\"duelName\"></strong></div></div><button id=\"skip\" class=\"skip\">跳过 ≫</button><div id=\"duelResults\" class=\"duel-results\"></div></section>\n<div id=\"resultSplash\" class=\"result-splash\" hidden aria-live=\"polite\"><div class=\"rs-band\"><small class=\"rs-kicker\"></small><strong class=\"rs-title\"></strong><div class=\"rs-stats\"></div></div></div><div id=\"turnBanner\" class=\"turn-banner\" hidden aria-live=\"polite\"><div class=\"tb-band\"><div class=\"tb-eye\"></div><div class=\"tb-text\"><span class=\"tb-side\"></span><span class=\"tb-dot\">·</span><strong class=\"tb-name\"></strong><div class=\"tb-ap\"></div></div></div></div><div id=\"comboStamp\" class=\"combo-stamp\" hidden></div><svg id=\"tracer\" class=\"tracer\" hidden aria-hidden=\"true\"></svg><div id=\"wipe\" class=\"wipe\" hidden aria-hidden=\"true\"><i></i></div><div class=\"gate-dim\" aria-hidden=\"true\"></div><div class=\"gate-grade\" aria-hidden=\"true\"></div><div id=\"locTag\" class=\"loc-tag\" aria-hidden=\"true\" hidden><small></small><b></b><i></i></div><div id=\"battleIntro\" class=\"battle-intro\" hidden aria-hidden=\"true\"></div><div class=\"gate-bars\" aria-hidden=\"true\"><i></i><i></i></div>\n<div id=\"toast\" class=\"toast\" role=\"status\" hidden></div>\n</main>";
const DEFAULT_SCENE = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1400" viewBox="0 0 2000 1400"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#6c95a3"/><stop offset=".7" stop-color="#d5d9bf"/><stop offset="1" stop-color="#7f986e"/></linearGradient><linearGradient id="g" x2="0" y2="1"><stop stop-color="#7f986e"/><stop offset=".5" stop-color="#5d7c54"/><stop offset="1" stop-color="#3b563c"/></linearGradient></defs><rect width="2000" height="350" fill="url(#sky)"/><path d="M0 325 L0 245 Q500 215 1000 248 T2000 238 L2000 325 Z" fill="#52705d" opacity=".6"/><rect y="325" width="2000" height="1075" fill="url(#g)"/><path d="M-40 520 Q500 500 1000 520 T2040 512 M-40 780 Q500 755 1000 780 T2040 770 M-40 1080 Q500 1055 1000 1080 T2040 1068" fill="none" stroke="#f7ecc2" stroke-width="3" opacity=".12"/></svg>'
);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Presentation-only translations: renderer metadata and engine values remain untouched.
const WEAPON_LABELS = Object.freeze({slash:'斩击',thrust:'突刺',impact:'打击',ranged:'远程',arcane:'术法'});
const ELEMENT_LABELS = Object.freeze({neutral:'无属性',fire:'火',ice:'冰',lightning:'雷',dark:'暗',light:'光',wind:'风',water:'水',earth:'土',blood:'血',spirit:'精神',wood:'木'});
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
    const record = dictionaries?.bosses?.[id] || dictionaries?.enemies?.[id];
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
function resolveSceneAsset(path) {
  if (!path || /^(?:data:|blob:|https?:|\/\/|\/)/i.test(String(path))) return path;
  const value = String(path);
  if (/^(?:(?:\.\.\/|\.\/)+)?assets\//.test(value)) {
    const relative = value.replace(/^(?:\.\.\/|\.\/)+/, '');
    return new URL(`../../${relative}`, import.meta.url).href;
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
  const biomeHighRes = packagedHighRes(floorScene?.biomeHighRes, 'biomes/', biomeId && `${biomeId}.webp`, knownHighResScenes?.biomes);
  const floorFallbackSvg = kind === 'duel'
    ? (floorScene?.fallbackSvg || floorScene?.duel || floorScene?.background || floorScene?.src)
    : (floorScene?.fallbackSvg || floorScene?.background || floorScene?.src);
  const preferred = fKey === 'F100' ? [floorHighRes, biomeHighRes] : [biomeHighRes, floorHighRes];
  const raw = [explicit, ...preferred, floorFallbackSvg, DEFAULT_SCENE];
  const seen = new Set(), out = [];
  for (const item of raw) {
    if (!item) continue;
    const resolved = resolveSceneAsset(item);
    if (resolved && !seen.has(resolved)) { seen.add(resolved); out.push(resolved); }
  }
  return out;
}
const unitCenter = (perspective, unit) => perspective.unitCenter(unit);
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
function gaugeMarkup(label, value, max, type = '', trailPct = null) {
  const pct = clamp((Number(value) || 0) / Math.max(1, Number(max) || 1) * 100, 0, 100);
  const hpClass = !type ? `hp ${hpTierClass(value, max)}` : type;
  const trail = !type && trailPct != null && trailPct > pct
    ? `<span class="gauge-trail" style="width:${clamp(trailPct, pct, 100).toFixed(1)}%"></span>`
    : `<span class="gauge-trail" style="width:${pct.toFixed(1)}%"></span>`;
  return `<div class="gauge ${hpClass}"><div class="gauge-label"><span>${label}</span><span>${num(value)} / ${num(max)}</span></div><div class="gauge-bar">${!type ? trail : ''}<i style="width:${pct.toFixed(1)}%"></i></div></div>`;
}
function damageEventsOf(events) {
  return (events || []).filter(e => ['伤害', '恢复', '状态施加', '失衡', '濒死', '永久死亡', '濒死救援'].includes(e?.类型));
}
function attackTier(events, targets) {
  if ((events || []).some(e => e.暴击 === '是' || e.暴击 === true)) return '极重';
  const damage = (events || []).filter(e => e.类型 === '伤害').reduce((n, e) => n + (Number(e.生命损失) || 0) + (Number(e.护盾损失) || 0), 0);
  const maxHp = Math.max(1, ...(targets || []).map(u => Number(u.当前数值?.最大生命 || u.常态数值?.最大生命) || 1));
  return damage >= maxHp * .35 ? '极重' : damage >= maxHp * .2 ? '重' : damage >= 20 ? '中' : '轻';
}

export class BattleHost {
  constructor({
    root, payload, bridge = null, dictionaries = {}, atlasManifest = {},
    portraits = {}, fallbacks = {}, scene = null, onReport = null, resumeSnapshot = null, battleId = null,
    continuation = false, rewardResolver = null, reducedMotion = null, showEncounter = false, immediateStart = false,
    workbench, sandbox
  } = {}) {
    if (!root) throw new Error('BattleHost 需要 root 元素');
    this.root = root;
    this.workbench = Boolean(workbench ?? sandbox ?? (globalThis.__AINCRAD_WORKBENCH__ === true));
    this.bridge = bridge || createBridge(this.workbench ? { namespace: 'aincrad-workbench' } : undefined);
    this.onReport = onReport;
    this.battleId = battleId || payload?.战斗ID || null;
    this.rewardResolver = rewardResolver;
    this.dictionaries = dictionaries;
    this.itemDefinitions = dictionaries?.items?.items || dictionaries?.items || {};
    this._tacticalInventoryReady = false;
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
    this.zoom = 1;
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
      data.combatId ||= repaired.data.战斗ID || this.battleId || data.战斗名称;
      this.engine = new CombatEngine(data, this.dictionaries);
    }
    this.ai = new BeamSearchAI(this.engine);
    this.renderShell();
    this.render();
    const restore = this.restoreMentalTrauma();
    if (reducedMotion !== null) this.stage.setReducedMotion(!!reducedMotion);
    if (!this.continuation && !this.immediateStart) this.parkGate();
    this.ready = Promise.all([this.preloadPortraits(), restore, this.persistPreBattleInventory()]);
    this.ready.then(([, , inventoryReady]) => {
      this._tacticalInventoryReady = inventoryReady !== false;
      this.feastReady = true;
      this.render();
      this.scheduleFeastTurns();
    });
    // 特效贴图在后台预载；失败不影响战斗，Canvas 光效始终兜底。
    void this.effectAtlas.preload(['melee', 'ranged', 'hit', 'buff-debuff']);
  }

  state() { return this.engine.获取状态(); }
  $(id) { return id === 'game' && this.game ? this.game : (this.game || this.root).querySelector(`#${id}`); }

  renderShell() {
    this.root.innerHTML = PAGE_SKELETON;
    this.root.classList.add('rpg-battle');
    if (this.workbench) this.$('partyCount').nextElementSibling.textContent = '点选切换操控 · Shift 或右键查看详情';
    this.game = this.$('game');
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
    this.duelCanvas = this.$('effects');
    this.duelBg = this.root.querySelector('.duel-bg');

    const background = this.scene.background || this.scene.src || DEFAULT_SCENE;
    this.game.dataset.floorId = this.floorId || '';
    this.game.dataset.biomeId = this.scene.biomeId || '';
    this.game.style.setProperty('--biome-rim', BIOME_RIM_COLORS[this.scene.biomeId] || BIOME_RIM_COLORS['t0-meadow']);
    this._prevHpPct = new Map();
    this.mountAmbientParticles();
    this.scenery.dataset.floorId = this.floorId || '';
    this.scenery.dataset.biomeId = this.scene.biomeId || '';
    const bgChain = this.scene.backgroundCandidates?.length ? this.scene.backgroundCandidates : [background, DEFAULT_SCENE];
    const duelChain = this.scene.duelCandidates?.length ? this.scene.duelCandidates : [this.scene.duel || background, DEFAULT_SCENE];
    this.loadSceneChain(this.scenery, bgChain, img => this.paintSceneryFar(img));
    this.loadSceneChain(this.duelBg, duelChain);
    if (!this.scene.duel) this.duelBg.classList.add('from-field');

    this.stage = new StageRenderer(this.duelCanvas, {
      mapCanvas: this.mapCanvas, mapFloats: this.mapFloats, duelStage: this.duel,
      board: this.ground, boardWrap: this.viewport, atlasManager: this.atlas,
      effectAtlas: this.effectAtlas,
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
    on('speed', 'click', () => this.setSpeed(this.speed === 1 ? 2 : 1));
    on('fullscreen', 'click', () => this.toggleFullscreen());
    on('settingsButton', 'click', () => { this.$('settings').hidden = !this.$('settings').hidden; });
    on('short', 'change', e => this.setSkipEffects(e.target.checked));
    on('closeSettings', 'click', () => { this.$('settings').hidden = true; });
    on('applyData', 'click', () => this.applyEditorData());
    on('copyState', 'click', () => void this.copySnapshot());
    on('closeAbility', 'click', () => this.closeAbilityMenu());
    on('cancel', 'click', () => this.clearAim());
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
    on('skip', 'click', () => {
      this.skipEffects = true; this.stage.setSkip(true);
      this.cleanupDuelTransition(this.state().当前行动者);
      this.duel.hidden = true;
    });
    on('start', 'click', () => this.startBattle());
    on('gateAuto', 'click', () => this.setAutoBattle(!this.autoBattle));
    on('diceCancel', 'click', () => { this.$('dice').hidden = true; });
    on('diceRoll', 'click', () => void this.rollRetreat());
    const tileHint = event => {
      const title = event.target.closest?.('.spawn-warn,.extract')?.querySelector('title');
      if (title) this.$('guide').textContent = title.textContent;
    };
    this.ground.addEventListener('pointerover', tileHint);
    this.ground.addEventListener('focusin', tileHint);
    this.ground.addEventListener('click', event => {
      if (this.dragMoved) { this.dragMoved = false; return; }
      const polygon = event.target.closest?.('polygon[data-col][data-row]');
      if (!polygon) return;
      const point = { 列: Number(polygon.dataset.col), 行: Number(polygon.dataset.row) };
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
      this.chooseCell(point);
    });
    this.figures.addEventListener('click', event => {
      const figure = event.target.closest?.('.figure[data-unit]');
      if (!figure || this.dragMoved) { this.dragMoved = false; return; }
      const name = figure.dataset.unit;
      // In move mode, foreground clicks must never be translated into a unit's
      // occupied cell. aim-floor makes these layers transparent so the real tile
      // polygon underneath receives the pointer event instead.
      if (this.mode === 'move') return;
      const state = this.state(), unit = state.单位.find(u => u.出场称呼 === name);
      if (!unit) return;
      if (this.mode === 'skill') {
        this.chooseCell({ ...unit.位置, selectedTarget:name });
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
      const b = e.target.closest?.('[data-choose]'); if (b) this.selectSkill(b.dataset.choose);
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
      // During move/skill aiming, let SVG ground polygons own their click
      // sequence. Capturing on #viewport retargets clicks away from #ground.
      if ((this.mode === 'move' || this.mode === 'skill') &&
          event.target.closest?.('#ground polygon[data-col][data-row]')) {
        this.dragMoved = false;
        return;
      }
      if (event.button !== 0 || event.target.closest?.('button, .top, .camera-tools, .commands, .bottom-hud, .ink, .handoff') ||
          (event.pointerType === 'touch' && window.parent !== window)) return;
      this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, camera: { ...this.camera }, moved: false };
      this.viewport.setPointerCapture?.(event.pointerId);
    });
    this.viewport.addEventListener('pointermove', event => {
      if (!this.drag || this.drag.id !== event.pointerId) return;
      const dx = event.clientX - this.drag.x, dy = event.clientY - this.drag.y;
      if (Math.hypot(dx, dy) > 5) this.drag.moved = true;
      if (!this.drag.moved) return;
      this.camera = { ...this.drag.camera, x: this.drag.camera.x + dx, y: this.drag.camera.y + dy };
      this.applyCamera();
    });
    const end = event => {
      if (this.drag?.id !== event.pointerId) return;
      this.dragMoved = this.drag.moved;
      this.drag = null;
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
      this.applyCamera();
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
    window.addEventListener('resize', () => this.reframe(), { signal: this.listeners.signal });
  }

  bindMotionRate() {
    this._motionRateListener = event => {
      const target = event.target;
      for (const animation of target?.getAnimations?.() || []) {
        if (animation.playbackRate !== this.speed) animation.playbackRate = this.speed;
      }
    };
    document.addEventListener('animationstart', this._motionRateListener, true);
    document.addEventListener('transitionrun', this._motionRateListener, true);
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
        const h = window.innerHeight || this.embedBaseHeight;
        this.game.style.height = `${h}px`;
        document.documentElement.style.setProperty('--舞台高度', `${h}px`);
        window.updateHeight?.();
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

  bindKeyboard() {
    document.addEventListener('keydown', event => {
      if (this.destroyed) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (event.key === 'Escape') {
        if (this._entranceRunning) { this.skipEntrance = true; return; }
        if (!this.duel.hidden) { this.skipEffects = true; this.stage.setSkip(true); this.duel.hidden = true; return; }
        for (const id of ['detail', 'reportPanel', 'dice']) this.$(id).hidden = true;
        this.$('veil').hidden = true;
        this.$('unitMenu').hidden = true; this.$('enemyDrawer').hidden = true;
        this.clearAim();
      }
      if (event.key.toLowerCase() === 'm') this.selectMove();
      if (event.key.toLowerCase() === 'a') this.openAbilities('能力');
      if (event.key.toLowerCase() === 'e') void this.endTurn();
    }, { signal: this.listeners.signal });
  }

  async preloadPortraits() {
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
    return this.portraitCache.get(key) || this.portraits.resolveUnit(unit, { overrides: Object.fromEntries(this.formOverrides) });
  }
  async ensurePortrait(unit) {
    if (!unit) return null;
    const key = this._portraitKey(unit);
    if (this.portraitCache.has(key)) return this.portraitCache.get(key);
    if (this.portraitPending?.has(key)) return this.portraitPending.get(key);
    const resolved = this.portraits.resolveUnit(unit, { overrides: Object.fromEntries(this.formOverrides) });
    const name = unit.立绘ID || unit.立绘名 || unit.显示名称 || unit.出场称呼;
    const identity = [unit.身份, unit.种族, ...(unit.属性标签 || [])].filter(Boolean).join(' ');
    const pending = this.portraits.load(name, { identity, form: resolved.form }).then(record => {
      this.portraitCache.set(key, record);
      this.portraitPending.delete(key);
      const current = this.state().单位.find(u => u.出场称呼 === unit.出场称呼);
      if (current) this.updateFigurePortrait(current, record);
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
  switchPortraitForm(unitNameValue, form) {
    this.formOverrides.set(unitNameValue, form);
    this.render();
    const unit = this.state().单位.find(u => u.出场称呼 === unitNameValue);
    if (unit) void this.ensurePortrait(unit);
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
      ? {出场称呼:'演绎:'+unit.出场称呼+':'+mimicTarget,立绘ID:unit.akaneAnalysis.portraitId,身份:'角色'} : null;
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
      living(unit) ? '' : 'down', isDowned ? 'downed' : ''
    ].filter(Boolean).join(' ');
    return `<button type="button" class="${classes}" data-unit="${esc(unit.出场称呼)}"
      data-world-x="${point.x + offset.x}" data-world-y="${point.y + offset.y}"
      aria-label="${esc(unitName(unit))}，${unit.阵营}，生命 ${num(unit.当前资源?.生命)}"
      style="left:${(point.x + offset.x).toFixed(2)}px;top:${(point.y + offset.y).toFixed(2)}px;width:${w.toFixed(2)}px;height:${h.toFixed(2)}px;z-index:${Math.round(point.y + offset.y)}">
      ${mimic?.src ? `<span class="figure-mimic" data-portrait-id="${esc(mimicUnit.立绘ID)}" aria-hidden="true"><img src="${esc(mimic.src)}" alt="" draggable="false"></span>` : ''}
      <span class="figure-art"><img src="${esc(record?.src || '')}" alt="${esc(unitName(unit))}全身立绘" draggable="false"></span>
      <span class="foot-ring" aria-hidden="true"></span>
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

  activeRune(state) {
    const actor = state.单位.find(u => u.出场称呼 === state.当前行动者 && living(u));
    if (!actor) return '';
    const center = unitCenter(this.perspective, actor), p = this.perspective.groundPoint(center.列, center.行);
    const rw = this.perspective.figureHeight(center.行) * .42 * (actor.体型 === 2 ? 2 : 1);
    const edge = rw * 1.1;
    const points = offset => Array.from({ length: 6 }, (_, i) => {
      const a = (i + offset) / 6 * Math.PI * 2;
      return `${Math.cos(a) * rw * .74},${Math.sin(a) * rw * .74}`;
    }).join(' ');
    return `<div class="rune-g ${actor.阵营 === '敌方' ? 'enemy' : ''}" style="left:${p.x}px;top:${p.y}px;width:${edge * 2}px;height:${edge * 2}px">
      <svg viewBox="${-edge} ${-edge} ${edge * 2} ${edge * 2}"><circle r="${rw}" class="r1"/><circle r="${rw * .78}" class="r2"/></svg>
      <svg class="spin" viewBox="${-edge} ${-edge} ${edge * 2} ${edge * 2}"><polygon points="${points(0)}"/><polygon points="${points(.5)}"/></svg>
    </div>`;
  }

  renderScene(state = this.state()) {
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
      node.className = fresh.className;
      node.setAttribute('aria-label', fresh.getAttribute('aria-label'));
      node.style.left = fresh.style.left; node.style.top = fresh.style.top;
      node.style.width = fresh.style.width; node.style.height = fresh.style.height; node.style.zIndex = fresh.style.zIndex;
      node.dataset.worldX = fresh.dataset.worldX; node.dataset.worldY = fresh.dataset.worldY;
      const img = node.querySelector('.figure-art img'), newImg = fresh.querySelector('.figure-art img');
      if (img && newImg && img.src !== newImg.getAttribute('src')) img.src = newImg.getAttribute('src');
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

    this.runeLayer.innerHTML = this.activeRune(state);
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
    this.ground.innerHTML = this.perspective.allCells().map(cell => {
      const classes = ['tile'], key = cellKey(cell), warning = warnings.get(key);
      if (exits.has(key)) classes.push('extract');
      if (warning) classes.push('spawn-warn');
      const notes = [];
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
        ? `<path class="tile-corner" d="${this.perspective.tileCornerBrackets(cell.列, cell.行)}" pointer-events="none"/>`
        : '';
      return `<polygon class="${classes.join(' ')}" points="${pts}" style="--tile-depth:${depthOp}" stroke-opacity="${highlighted ? 0.94 : depthOp}" data-col="${cell.列}" data-row="${cell.行}" tabindex="0" role="button" aria-label="${esc(label)}">${notes.length ? `<title>${esc(label)}</title>` : ''} </polygon>${brackets}${notes.length ? this.tileMarker(cell, warning, exits.has(key)) : ''}`;
    }).join('');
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
    const livingOrder = (state.行动顺序 || []).map(name => state.单位.find(u => u.出场称呼 === name)).filter(living);
    const currentIndex = livingOrder.findIndex(u => u.出场称呼 === actor?.出场称呼);
    this.$('timeline').innerHTML = livingOrder.map((unit, i) => {
      const record = this.getPortraitRecord(unit);
      return `<button class="turn ${unit.阵营 === '敌方' ? 'enemy' : ''} ${unit.出场称呼 === actor?.出场称呼 ? 'current' : ''} ${currentIndex >= 0 && livingOrder.length > 1 && i === (currentIndex + 1) % livingOrder.length ? 'next' : ''}" data-focus="${esc(unit.出场称呼)}" aria-label="定位 ${esc(unitName(unit))}">${svgFace(record, unit)}<span class="turn-index">${String(i + 1).padStart(2,'0')}</span><span class="turn-role">${i === currentIndex ? '行动中' : currentIndex >= 0 && livingOrder.length > 1 && i === (currentIndex + 1) % livingOrder.length ? '下一位' : unit.阵营}</span></button>`;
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
    this.$('counts').innerHTML = `<span>己方 ${livingAllies}</span><span>敌方 ${livingEnemies}</span>`;

    this.$('actorCard').innerHTML = actor ? this.actorCardMarkup(actor, state) : '';
    this.$('party').innerHTML = allies.map(unit => {
      const rec = this.getPortraitRecord(unit), max = unit.当前数值?.最大生命 || unit.常态数值?.最大生命 || 1;
      const mpMax = unit.当前数值?.最大魔力 || unit.常态数值?.最大魔力 || 1;
      const mental = (unit.状态 || []).find(x => ['virtue','collapse'].includes(x.mentalOutcome));
      const mentalStatus = mental ? `${mental.mentalOutcome === 'virtue' ? '美德' : '崩溃'} · ${mental.名称}` : '';
      const status = [downed(unit) ? '濒死' : !living(unit) ? '失去战斗能力' : '', mentalStatus, ...(unit.状态 || []).filter(x => x !== mental).map(x => x.名称)].filter(Boolean).join(' · ') || '正常';
      const partyAction = this.workbench && living(unit) && !state.结束 ? '，切换操控' : '人物菜单';
      return `<button class="party-person ${unit.出场称呼 === actor?.出场称呼 ? 'current' : ''} ${downed(unit) ? 'downed' : living(unit) ? '' : 'dead'}" data-party="${esc(unit.出场称呼)}" aria-label="${esc(unitName(unit) + partyAction)}">
        ${svgFace(rec, unit)}<span class="party-text"><span class="party-name">${esc(unitName(unit))}</span>
        <span class="party-hp ${hpTierClass(unit.当前资源.生命, max)}"><i style="width:${clamp(unit.当前资源.生命 / max * 100,0,100)}%"></i></span>
        <span class="party-mp"><i style="width:${clamp(unit.当前资源.魔力 / mpMax * 100,0,100)}%"></i></span>
        <span class="party-small"><span>HP ${num(unit.当前资源.生命)} · MP ${num(unit.当前资源.魔力)}</span><span class="manual-mark">${unit.操控 === '是' ? '操控' : '自动'}</span></span><span class="party-status ${mental?.mentalOutcome || ''}" title="${esc(status)}">${esc(status)}</span></span></button>`;
    }).join('');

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
      : manual ? `轮到 ${unitName(actor)} · AP ${AP_COUNT(actor)}/${actor.行动点上限 ?? 2} · 移动额度 ${actor.当前移动额度 ?? 0}。技能按自身 AP 消耗，普通移动独立计额。`
      : `当前行动：${unitName(actor)} · AI 正在处理。`;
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
    if (!this._tacticalInventoryReady) return;
    const snapshot = this.engine.导出接续();
    if (this.battleId) snapshot.战斗ID = this.battleId;
    const saved = this.bridge.storage.set('battle.snapshot', snapshot);
    if (saved === false) this.$('guide').textContent = '本地存档空间不足，请从战斗设置复制接续快照。';
  }

  actorCardMarkup(unit, state) {
    const record = this.getPortraitRecord(unit), stats = unit.当前数值 || unit.常态数值 || {};
    const ap = AP_COUNT(unit), cap = Math.max(unit.行动点上限 || 2, ap);
    const apSlots = Array.from({ length: cap }, (_, i) => `<i class="${i < ap ? 'on' : ''}"></i>`).join('');
    const hpPct = clamp((Number(unit.当前资源?.生命) || 0) / Math.max(1, Number(stats.最大生命) || 1) * 100, 0, 100);
    const prevPct = this._prevHpPct?.get(unit.出场称呼) ?? hpPct;
    this._prevHpPct?.set(unit.出场称呼, hpPct);
    const resources = gaugeMarkup('生命', unit.当前资源.生命, stats.最大生命, '', prevPct) +
      gaugeMarkup('魔力', unit.当前资源.魔力, stats.最大魔力, 'mp') +
      gaugeMarkup('专注值', unit.当前资源.专注值, stats.最大专注值, 'war');
    return `<div class="actor-art">${svgFace(record, unit)}</div><div class="actor-stats"><div class="actor-name"><b>${esc(unitName(unit))}</b><small>Lv.${num(unit.等级 || 1)} · ${state.等待正文 ? '等待后续' : state.结束 ? state.结果 : unit.出场称呼 === state.当前行动者 ? '当前行动' : '状态'}</small></div>
      ${resources}<div class="actor-action"><div class="ap">AP ${apSlots}<span>${ap}/${cap}</span></div><div class="move-budget">移动 <b>${num(unit.当前移动额度 ?? 0)}/${num(unit.移动额度上限 ?? 4)}</b></div></div></div>`;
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
    banner.querySelector('.tb-ap').innerHTML = `<span>第 ${num(state.轮次 || 1)} 回合 · AP ${ap}/${num(unit.行动点上限 ?? 2)}</span>${Array.from({length:Math.min(6,Math.floor(ap))},()=>'<i aria-hidden="true"></i>').join('')}`;
    banner.hidden = false;
    void banner.offsetWidth;
    banner.classList.add('in');
    this._turnBannerTimer = setTimeout(()=>{
      banner.classList.remove('in');banner.classList.add('out');
      this._turnBannerHideTimer = setTimeout(()=>{banner.hidden=true;banner.classList.remove('out');},300/this.speed);
    },1000/this.speed);
  }

  render() {
    if (!this.game || this.destroyed) return;
    const state = this.state();
    const actor = state.单位.find(unit => unit.出场称呼 === state.当前行动者);
    const manual = actor?.阵营 === '己方' && actor?.操控 === '是' && !state.结束 && !state.等待正文;
    this.renderScene(state);
    this.renderHud(state);
    this.game.classList.toggle('aiming', !!this.selectedCell && this.mode !== 'inspect');
    this.game.classList.toggle('aim-floor', this.mode === 'move');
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
  async animateCamera(to, source, duration = 420, tiltFrom = 0, tiltTo = 34, onFrame = null) {
    const from = { ...this.camera }, token = this._cameraToken = (this._cameraToken || 0) + 1;
    const unit = source, center = unitCenter(this.perspective, unit);
    const ground = this.perspective.groundPoint(center.列, center.行);
    const start = performance.now(), total = duration / this.speed;
    await new Promise(resolve => {
      const tick = now => {
        if (token !== this._cameraToken) return resolve();
        const t = clamp((now - start) / total, 0, 1), e = t * t * (3 - 2 * t);
        this.camera = {
          x: from.x + (to.x - from.x) * e,
          y: from.y + (to.y - from.y) * e,
          scale: from.scale + (to.scale - from.scale) * e
        };
        this.applyCamera();
        const foot = {
          x: this.camera.x + ground.x * this.camera.scale,
          y: this.camera.y + ground.y * this.camera.scale
        };
        this.setTilt(tiltFrom + (tiltTo - tiltFrom) * e, foot);
        onFrame?.(e);
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }
  figureRectOnScreen(unit, scaleMultiplier = 1) {
    const center = unitCenter(this.perspective, unit);
    const foot = this.perspective.groundPoint(center.列, center.行);
    const h = this.perspective.figureHeight(center.行) * (unit.体型 === 2 ? 2 : 1) * this.camera.scale * scaleMultiplier;
    const w = h * .63;
    return {
      x: this.camera.x + foot.x * this.camera.scale - w / 2,
      y: this.camera.y + foot.y * this.camera.scale - h,
      w, h
    };
  }
  _rectRelativeToGame(rect) {
    const game = this.game.getBoundingClientRect();
    return { x: rect.left - game.left, y: rect.top - game.top, w: rect.width, h: rect.height };
  }
  _setLiftRect(lift, rect) {
    Object.assign(lift.style, {
      left: `${rect.x}px`, top: `${rect.y}px`,
      width: `${rect.w}px`, height: `${rect.h}px`
    });
  }
  async _tweenLift(lift, from, to, duration = 280) {
    const start = performance.now(), total = duration / this.speed;
    await new Promise(resolve => {
      const tick = now => {
        const t = clamp((now - start) / total, 0, 1), e = 1 - Math.pow(1 - t, 3);
        this._setLiftRect(lift, {
          x: from.x + (to.x - from.x) * e,
          y: from.y + (to.y - from.y) * e,
          w: from.w + (to.w - from.w) * e,
          h: from.h + (to.h - from.h) * e
        });
        if (t < 1 && !this.skipEffects) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }
  cleanupDuelTransition(sourceName = null) {
    this.$('castLift')?.remove();
    if (sourceName) this.getUnitElement(sourceName)?.classList.remove('lifted');
    this.duel.classList.remove('lifted','lift-in','lift-out','from-map','to-map');
    this.game.classList.remove('pushing');
    this.setTilt(0);
  }
  async enterDuelFromMap(source) {
    const figure = this.getUnitElement(source?.出场称呼);
    const image = figure?.querySelector('.figure-art img');
    if (!figure || !image || !image.src || this.skipEffects || this.stage.reducedMotion) return;
    const startRect = this._rectRelativeToGame(image.getBoundingClientRect());
    const lift = document.createElement('img');
    lift.id = 'castLift'; lift.className = 'cast-lift'; lift.alt = ''; lift.setAttribute('aria-hidden','true');
    lift.src = image.currentSrc || image.src;
    this._setLiftRect(lift, startRect);
    this.game.append(lift);
    figure.classList.add('lifted');
    this.game.classList.add('pushing');
    this.duel.classList.add('lifted','lift-in');
    const center = unitCenter(this.perspective, source);
    const targetCamera = this.perspective.focusCamera(
      center, this.viewport.clientWidth, this.viewport.clientHeight,
      this.zoom * 1.6, this.hudInsets(), source.体型 === 2 ? 2 : 1
    );
    await this.animateCamera(targetCamera, source, 420, 0, 34,
      t => this._setLiftRect(lift, this.figureRectOnScreen(source, 1 + .12 * t)));
    if (this.skipEffects) { this.cleanupDuelTransition(source.出场称呼); return; }
    const mapClose = this.figureRectOnScreen(source, 1.12);
    this._setLiftRect(lift, mapClose);
    const actorRect = this._rectRelativeToGame(this.$('duelActor').getBoundingClientRect());
    await this._tweenLift(lift, mapClose, actorRect, 280);
    lift.remove();
    this.duel.classList.remove('lift-in');
    this.game.classList.remove('pushing');
    this.setTilt(0);
    // Keep .lifted until the return flight so the map sprite does not double-render.
  }
  async returnDuelToMap(source) {
    const figure = this.getUnitElement(source?.出场称呼);
    const image = figure?.querySelector('.figure-art img');
    if (!figure || !image || !image.src || this.skipEffects || this.stage.reducedMotion) {
      this.cleanupDuelTransition(source?.出场称呼);
      return;
    }
    const actorRect = this._rectRelativeToGame(this.$('duelActor').getBoundingClientRect());
    const lift = document.createElement('img');
    lift.id = 'castLift'; lift.className = 'cast-lift'; lift.alt = ''; lift.setAttribute('aria-hidden','true');
    lift.src = image.currentSrc || image.src;
    this._setLiftRect(lift, actorRect);
    this.game.append(lift);
    figure.classList.add('lifted');
    this.duel.classList.add('lift-out','lifted');
    this.game.classList.add('pushing');
    const center = unitCenter(this.perspective, source);
    const closeCamera = this.perspective.focusCamera(
      center, this.viewport.clientWidth, this.viewport.clientHeight,
      this.zoom * 1.6, this.hudInsets(), source.体型 === 2 ? 2 : 1
    );
    this.camera = closeCamera; this.applyCamera();
    const ground = this.perspective.groundPoint(center.列, center.行);
    this.setTilt(34, {
      x: this.camera.x + ground.x * this.camera.scale,
      y: this.camera.y + ground.y * this.camera.scale
    });
    const closeMapRect = this.figureRectOnScreen(source, 1.12);
    await this._tweenLift(lift, actorRect, closeMapRect, 280);
    this.duel.hidden = true;
    const regularCamera = this.perspective.focusCamera(
      center, this.viewport.clientWidth, this.viewport.clientHeight,
      this.zoom, this.hudInsets(), source.体型 === 2 ? 2 : 1
    );
    await this.animateCamera(regularCamera, source, 420, 34, 0,
      t => this._setLiftRect(lift, this.figureRectOnScreen(source, 1.12 - .12 * t)));
    lift.remove();
    figure.classList.remove('lifted');
    this.duel.classList.remove('lift-out','lifted','enter','hit');
    this.game.classList.remove('pushing');
    this.setTilt(0);
  }

  applyCamera() {
    const c = this.camera = this.perspective.clampCamera(this.camera, this.viewport.clientWidth, this.viewport.clientHeight);
    this.world.style.transform = `translate(${c.x}px,${c.y}px) scale(${c.scale})`;
    if (Math.abs(c.scale - this.nameplateScale) >= .02) {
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
  async focusAt(position, animate = true) {
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    const big = state.单位.find(u => u.体型 === 2 && living(u) &&
      Math.abs(u.位置.列 + .5 - position.列) < 1 && Math.abs(u.位置.行 + .5 - position.行) < 1);
    const zoomCamera = this.perspective.focusCamera(position, this.viewport.clientWidth, this.viewport.clientHeight,
      this.zoom, this.hudInsets(), big ? 2 : 1);
    if (!animate || this.short) { this.camera = zoomCamera; this.applyCamera(); return; }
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
    const unit = this.state().单位.find(u => u.出场称呼 === name);
    if (!unit) return;
    this.focusName = name;
    return this.focusAt(unitCenter(this.perspective, unit), animate);
  }
  frameAim(cells = []) {
    const actor = this.state().单位.find(u => u.出场称呼 === this.state().当前行动者);
    if (!actor) return;
    const occupied = this.perspective.occupiedCells(actor);
    const insets = this.hudInsets();
    const forecast = this.$('forecast').getBoundingClientRect();
    if (forecast.height) insets.下 = Math.max(insets.下, this.game.getBoundingClientRect().bottom - forecast.top);
    this.camera = this.perspective.frameCamera([...occupied, ...cells], this.viewport.clientWidth, this.viewport.clientHeight, insets,
      this.perspective.focusCamera(unitCenter(this.perspective, actor), this.viewport.clientWidth, this.viewport.clientHeight, this.zoom, insets).scale);
    this.applyCamera();
  }
  reframe() {
    if (this.selectedCell && this.mode !== 'inspect') this.frameAim([...this.aimCells, ...this.impactCells]);
    else if (this.focusName) void this.focusUnit(this.focusName, false);
  }
  setZoom(value) {
    this.zoom = clamp(Number(value) || 1, .5, 1.5);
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
    this.mode = 'skill'; this.abilityTab = tab;
    this.selectedSkill = null; this.selectedTacticalItemId = null; this.selectedTacticalTargetId = null;
    if (tab === '道具') this.selectedTacticalItemId = this.availableTacticalItems(actor)[0]?.id ?? null;
    this.selectedCell = null; this.preview = null;
    this.aimCells = []; this.impactCells = []; this.targetCells = [];
    this.$('abilityMenu').querySelector('.panel-title span').textContent = tab;
    this.$('abilityMenu').hidden = false; this.$('unitMenu').hidden = true;
    this.renderAbilities(); this.render();
  }
  closeAbilityMenu() {
    this.$('abilityMenu').hidden = true;
    if (!this.selectedCell) this.mode = 'inspect';
    this.render();
  }
  renderAbilities() {
    const actor = this.state().单位.find(u => u.出场称呼 === this.state().当前行动者);
    if (!actor) return;
    const tacticalItems = this.abilityTab === '道具' ? this.availableTacticalItems(actor) : [];
    if (this.abilityTab === '道具' && this.selectedTacticalItemId && tacticalItems.some(row => row.id === this.selectedTacticalItemId)) {
      this.renderTacticalItemPanel(actor, tacticalItems);
      return;
    }
    const skills = (actor.技能 || []).filter(skill => this.abilityTab === '道具'
      ? (skill.用途 === '道具' || skill.道具 === '是')
      : !(skill.用途 === '道具' || skill.道具 === '是'));
    const skill = skills.find(x => x.名称 === this.selectedSkill) || skills.find(x => x.用途 !== '被动');
    if (skill) this.selectedSkill = skill.名称;
    const skillRows = skills.map(skill => {
      const meta = parseSkillMetadata(skill, actor);
      const ap = Number(skill.行动消耗) || 0;
      const labels = abilityDisplayMetadata(meta);
      return `<button class="skill-row ${this.selectedSkill === skill.名称 ? 'active' : ''}" data-skill="${esc(skill.名称)}">
        <span class="skill-mark el-${meta.element}"><b>${esc(labels.mark)}</b></span>
        <span class="skill-main"><span class="skill-name">${esc(skill.名称)}${skill.演绎来源?' · 演绎':''}</span>
        <small>${esc(skill.范围?.形状 || '单体')} · 射程 ${num(skill.射程 || 1)} · ${meta.segments} 段 · ${ap} AP</small></span>
        <span class="skill-ap" aria-label="${ap} AP">${Array.from({length:Math.min(6,ap)},()=>'<i></i>').join('')}</span></button>`;
    });
    const itemRows = tacticalItems.map(({ id, item, quantity }) => `<button class="skill-row" data-item="${esc(id)}">
      <span class="skill-mark el-neutral"><b>道</b></span><span class="skill-main"><span class="skill-name">${esc(item.name || id)}</span>
      <small>${esc(item.targetType)} · 射程 ${num(item.range)} · ${num(item.apCost)} AP · 库存 ${num(quantity)}</small></span>
      <span class="skill-ap">${num(quantity)}×</span></button>`);
    this.$('abilityList').innerHTML = [...itemRows, ...skillRows].join('') || '<div class="empty-state">当前没有可用能力或战术道具。</div>';
    if (skill) {
      const meta = parseSkillMetadata(skill, actor);
      const labels = abilityDisplayMetadata(meta);
      this.$('abilityInfo').innerHTML = `<div class="ability-copy"><header class="ab-head"><span class="skill-mark el-${meta.element}"><b>${esc(labels.mark)}</b></span><div><h3>${esc(skill.名称)}</h3><div class="ab-meta">${esc(skill.用途 || '能力')} · ${esc(labels.weapon)} · ${esc(labels.element)} · ${meta.segments} 段</div></div></header>
        ${skill.动作描述 || skill.说明 ? `<p>${esc(skill.动作描述 || skill.说明)}</p>` : ''}
        <ul class="ab-effects">${(skill.效果 || []).map(effect => `<li class="fx"><b>${esc(effect.类型 || '效果')}</b><span>${esc(effect.状态?.名称 || ELEMENT_LABELS[effect.元素] || effect.元素 || effect.数值 || effect.类型)}</span></li>`).join('')}</ul></div>
        <button id="chooseAbility" class="primary" data-choose="${esc(skill.名称)}">选择目标</button>`;
    } else this.$('abilityInfo').innerHTML = tacticalItems.length
      ? '<div class="empty-state">选择一件战术道具查看目标、射程与使用条件。</div>'
      : '<div class="empty-state">选择一项能力查看范围与效果。</div>';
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
  highlightSkill(name) {
    this.selectedTacticalItemId = null;
    this.selectedSkill = name;
    this.renderAbilities();
  }
  selectSkill(name) {
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (!actor || actor.操控 !== '是' || state.结束) return;
    const skill = (actor.技能 || []).find(x => x.名称 === name);
    if (!skill) return;
    this.mode = 'skill'; this.selectedSkill = name; this.selectedTacticalItemId = null; this.selectedCell = null;
    this.moveCells = []; this.movePath = []; this.impactCells = []; this.targetCells = []; this.preview = null;
    // Close the ability panel before chooseCell() triggers a nested render.
    // This prevents the menu from flashing above the targeting forecast.
    this.$('abilityMenu').hidden = true;
    this.$('unitMenu').hidden = true;
    const initial = computeRangePreview(this.engine, actor.出场称呼, name, null, state);
    this.aimCells = initial.aimCells || [];
    const friendlyTarget = /^(友方|己方)/.test(String(skill.目标 || ''));
    const target = state.单位.find(u => onBoard(u) && (friendlyTarget ? u.阵营 === actor.阵营 : u.阵营 !== actor.阵营) &&
      (skill.作用自身 !== '否'||u.出场称呼!==actor.出场称呼) &&
      Grid.occupiedCells(u.位置, u.体型 || 1).some(p => this.aimCells.some(q => sameCell(p, q))));
    if (target) this.chooseCell({ ...target.位置, selectedTarget:target.出场称呼 });
    else if (this.aimCells.length) this.chooseCell(this.aimCells[0]);
    else if (skill.目标 === '自己' || ['全体','自身','周围'].includes(skill.范围?.形状)) this.chooseCell({ ...actor.位置 });
    this.render();
    this.frameAim([...this.aimCells, ...this.impactCells]);
  }
  chooseCell(point) {
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (!actor || !point) return;
    this.selectedCell = { 列: Number(point.列), 行: Number(point.行) };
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
      this.preview = result.preview;
      this.render();
      return;
    }
    this.render();
  }
  clearAim() {
    this.mode = 'inspect'; this.selectedSkill = null; this.selectedCell = null;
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
      : `落点 ${this.selectedCell.列},${this.selectedCell.行} · 命中 ${this.targetCells.length ? this.targetCells.length : this.preview?.目标?.length || 0} 个单位`;
    this.$('affected').innerHTML = (this.preview?.目标 || []).map(unit => `<div class="affected-unit"><span class="affected-face">${svgFace(this.getPortraitRecord(unit), unit)}</span><span><strong>${esc(unitName(unit))}</strong><small>生命 ${num(unit?.当前资源?.生命)}</small></span><b class="forecast-numbers">目标</b></div>`).join('');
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
  async confirmSkill() {
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (!actor || !this.selectedSkill || !this.selectedCell || !this.preview?.合法) return;
    const first=this.preview.目标?.[0];
    const target = typeof first==='string'?first:first?.出场称呼 || null;
    const result = this.engine.行动(actor.出场称呼, this.selectedSkill, this.selectedCell, target);
    if (!result?.成功) { this.logs.push(result?.错误 || '能力发动失败'); this.render(); return; }
    await this.consumeResult(result, { actingName: actor.出场称呼 });
    this.clearAim(); this.render();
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
    if (!state.当前行动者 || state.怪物盛宴配置 && state.单位.find(u => u.出场称呼 === state.当前行动者)?.操控 !== '是') return;
    const result = this.engine.结束行动(state.当前行动者);
    if (!result?.成功) { this.logs.push(result?.错误 || '结束行动失败'); this.render(); return; }
    await this.consumeResult(result, { actingName: state.当前行动者 });
    this.render();
  }
  async consumeResult(result, { actingName = null } = {}) {
    if (this.destroyed) return;
    const events = result?.事件 || [];
    for (const event of events) {
      const who = event.目标 || event.行动者 || '';
      this.logs.push(event.类型 === '精神判定'
        ? `精神判定：${who}进入${event.结果类别}「${event.状态名称}」——${event.效果}`
        : `${event.类型}：${event.技能名称 || event.状态名称 || ''} ${Array.isArray(who) ? who.join('、') : who}`.trim());
    }
    const state = this.state();
    // Persist a committed round before the first animation can yield to a page refresh.
    if (state.怪物盛宴配置) this.saveCheckpoint();
    const moveEvent = events.find(event => event.类型 === '移动');
    if (moveEvent) {
      const mover = state.单位.find(unit => unit.出场称呼 === moveEvent.行动者);
      if (mover && !this.animationDisabled) await this.stage.playMove({
        event: moveEvent, unit: mover, board: this.ground, zoom: this.camera.scale,
        getGroundPoint: p => this.perspective.groundPoint(p.列 + (mover.体型 === 2 ? .5 : 0), p.行 + (mover.体型 === 2 ? .5 : 0)),
        onMoveFrame: p => {
          this.camera = this.perspective.focusCamera(
            { 列: p.列 + (mover.体型 === 2 ? .5 : 0), 行: p.行 + (mover.体型 === 2 ? .5 : 0) },
            this.viewport.clientWidth, this.viewport.clientHeight, this.zoom, this.hudInsets(),
            mover.体型 === 2 ? 2 : 1
          );
          this.applyCamera();
        }
      });
    }
    const skillEvent = events.find(event => event.类型 === '技能');
    const source = skillEvent && state.单位.find(unit => unit.出场称呼 === skillEvent.行动者);
    if (skillEvent && source) {
      const skill = source.技能.find(item => item.名称 === skillEvent.技能名称) || { 名称: skillEvent.技能名称 };
      const targetNames = Array.isArray(skillEvent.目标) ? skillEvent.目标 : skillEvent.目标 ? [skillEvent.目标] : [];
      const targets = targetNames.map(name => state.单位.find(unit => unit.出场称呼 === name)).filter(Boolean);
      const feedback = damageEventsOf(events);
      const critical = feedback.some(e => e.类型 === '伤害' && (e.暴击 === '是' || e.暴击 === true));
      const cells = skillEvent.格子 || this.engine.范围格(source.出场称呼, skill.名称, skillEvent.落点 || source.位置);
      const sourcePortrait = this.getPortraitRecord(source);
      const targetPortraits = targets.map(unit => this.getPortraitRecord(unit));
      if (!this.animationDisabled) await this.stage.playSkill({
        skill: critical ? { ...skill, 暴击: '是' } : skill,
        source, targets, sourcePortrait, targetPortraits, board: this.ground,
        cells, damageEvents: feedback, state, tier: attackTier(feedback, targets),
        seed: (state.轮次 || 1) * 7919 + events.length,
        transition: {
          enter: () => this.enterDuelFromMap(source),
          exit: () => this.returnDuelToMap(source)
        }
      });
      for (const event of (this.animationDisabled ? [] : events.filter(e => e.类型 === '状态施加'))) {
        const unit = state.单位.find(u => u.出场称呼 === event.目标);
        const status = unit?.状态?.find(s => s.名称 === event.状态名称);
        const form = status?.效果?.find(effect => effect.类型 === '切换形态');
        if (form) await this.stage.playTransformation({ unit, element: form.元素 || 'light', kind: form.形态名称 || '形态变化' });
      }
    } else if (damageEventsOf(events).length && !this.animationDisabled) {
      await this.stage.playSkill({ skill: { 名称: '持续效果', 效果: [] }, source: null, targets: [], damageEvents: damageEventsOf(events), state, board: this.ground, cells: [] });
    }
    if (this.destroyed) return;
    const arrivals = events.filter(e => e.类型 === '增援闯入');
    if (arrivals.length) {
      this.renderScene(state);
      this.renderHud();
      if (!this.animationDisabled) this.stage.playReinforcements(arrivals, state);
    }
    const after = this.state();
    const actionName = actingName || events.find(event => ['技能','移动','行动结束','撤离'].includes(event.类型) && event.行动者)?.行动者 || events.find(event => event.行动者)?.行动者;
    const acting = after.单位.find(unit => unit.出场称呼 === actionName);
    const spent = acting?.操控 === '是' &&
      acting.出场称呼 === after.当前行动者 && (AP_COUNT(acting) <= 0 || !living(acting));
    if (this.workbench && !this.autoBattle && !after.结束 && (after.等待正文 || spent)) {
      const ally = [acting, ...after.单位].find(unit => unit?.阵营 === '己方' && living(unit));
      if (ally && this.switchControlledAlly(ally.出场称呼, after.等待正文)) return;
    }
    if (!after.结束 && !after.等待正文 && spent && !this.hasZeroApSkill(acting)) {
      const end = this.engine.结束行动(acting.出场称呼);
      if (end?.成功) {
        await this.consumeResult(end, { actingName: acting.出场称呼 });
        return;
      }
    }
    this.render();
    const committed = this.state();
    if (actionName && committed.当前行动者 !== actionName) this.showTurnBroadcast(committed);
    if (committed.等待正文 || committed.结束) this.updateReportState();
  }
  hasZeroApSkill(unit) {
    const limit = Number(this.engine?.constructor?.零点上限) || 1;
    if ((Number(unit?.零点次数) || 0) >= limit) return false;
    return (unit?.技能 || []).some(skill => {
      if (skill.用途 === '被动' || Number(skill.行动消耗) !== 0) return false;
      if (unit?.冷却?.[skill.名称]) return false;
      const resources = skill.资源消耗 || {};
      if (Number(resources.魔力 || 0) > Number(unit.当前资源?.魔力 || 0)) return false;
      if (Number(resources.专注值 || 0) > Number(unit.当前资源?.专注值 || 0)) return false;
      return true;
    });
  }
  updateReportState() {
    const state = this.state();
    this.report = this.engine.导出回报(state.结束 ? '整场结算' : '本轮结算');
    if (this.workbench && !state.结束) return;
    this.$('handoff').hidden = false;
    this.$('handoffText').textContent = state.结束 ? `战斗结束 · ${state.结果 || ''}` : '行动已交给正文';
  }
  // Keep AI turns on this board, yielding at every manual ally. One driver also owns full auto.
  scheduleFeastTurns(state = null) {
    if (!this.feastReady || this.drivingFeast || this.destroyed) return;
    const nextActor = s => s.怪物盛宴配置 && !s.结束 && !s.等待正文 &&
      s.单位.find(u => u.出场称呼 === s.当前行动者 && u.操控 === '否');
    if (!nextActor(state || this.state())) return;
    this.drivingFeast = true;
    setTimeout(async () => {
      try {
        while (!this.destroyed) {
          const actor = nextActor(this.state());
          if (!actor) break;
          const name = actor.出场称呼, result = this.ai.step();
          if (!result.成功) { this.$('guide').textContent = result.错误; break; }
          await this.consumeResult(result, { actingName: name });
          await new Promise(resolve => setTimeout(resolve, this.skipEffects ? 16 : 85 / this.speed));
        }
      } catch (error) {
        const message = error?.message || String(error);
        this.logs.push(`自动回合演出异常：${message}`);
        if (!this.feastFallbackActive) {
          // A committed AI action must not leave the board visually frozen.
          // Disable further animation for this encounter, redraw committed state,
          // then let the same driver continue from the engine snapshot.
          this.feastFallbackActive = true;
          this.animationDisabled = true;
          this.skipEffects = true;
          try { this.stage?.setSkip?.(true); this.stage?.hideDuel?.(); } catch {}
          try { this.render(); } catch {}
          try {
            const guide = this.$('guide');
            if (guide) guide.textContent = '技能演出遇到异常，已切换为无动画模式并继续回合。';
          } catch {}
        } else {
          this.feastReady = false;
          try {
            const guide = this.$('guide');
            if (guide) guide.textContent = '自动回合已安全暂停；请检查战斗日志后继续。';
          } catch {}
        }
      } finally {
        this.drivingFeast = false;
        if (!this.destroyed && this.feastFallbackActive && this.feastReady) {
          try {
            const current = this.state();
            if (nextActor(current)) setTimeout(() => this.scheduleFeastTurns(current), 0);
          } catch {}
        }
      }
    }, 0);
  }
  async runStep() {
    await this.ready;
    if (this.state().结束) return;
    const actingName = this.state().当前行动者;
    const result = this.ai.step();
    if (!result?.成功) { this.logs.push(result?.错误 || 'AI 单步失败'); this.render(); return; }
    await this.consumeResult(result, { actingName });
  }
  async runRound() {
    await this.ready;
    return this.ai.runRound({
      delay: this.skipEffects ? 0 : 90 / this.speed,
      onStep: async result => { await this.consumeResult(result); }
    });
  }
  setAutoBattle(enabled) {
    const next = !!enabled;
    if (next === this.autoBattle) return;
    const state = this.state();
    const allies = state.单位.filter(unit => unit.阵营 === '己方' && living(unit));
    if (next) {
      this.autoManualNames = new Set(allies.filter(unit => unit.操控 === '是').map(unit => unit.出场称呼));
      for (const name of this.autoManualNames) this.engine.设置操控(name, '否');
      this.autoBattle = true;
      this.render();
      if (!state.怪物盛宴配置 && !state.结束 && !state.等待正文) void this.runAutoLoop(++this.autoLoopToken);
    } else {
      this.autoBattle = false;
      this.autoLoopToken++;
      const restore = new Set(this.autoManualNames || []);
      if (!restore.size) {
        const first = allies.find(unit => living(unit));
        if (first) restore.add(first.出场称呼);
      }
      for (const name of restore) this.engine.设置操控(name, '是');
      this.autoManualNames = null;
      this.render();
    }
  }
  async runAutoLoop(token) {
    for (let round = 0; round < 30 && this.autoBattle && token === this.autoLoopToken; round++) {
      if (this.state().结束 || this.state().等待正文) break;
      await this.runRound();
      if (this.state().结束 || this.state().等待正文 || !this.autoBattle || token !== this.autoLoopToken) break;
      await new Promise(resolve => setTimeout(resolve, this.skipEffects ? 0 : 120));
    }
    if (token === this.autoLoopToken) {
      if (this.state().结束) this.setAutoBattle(false);
      else this.renderHud();
    }
  }
  setSpeed(value) {
    this.speed = Number(value) >= 2 ? 2 : 1;
    this.stage?.setSpeed(this.speed);
    try { this.bridge.storage.set('battle.speed', this.speed); } catch {}
    for (const animation of this.root.getAnimations?.({ subtree: true }) || []) {
      if (animation.playbackRate !== this.speed) animation.playbackRate = this.speed;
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
    if (this.skipEffects && this._entranceRunning) this.skipEntrance = true;
    if (this.skipEffects && this.$('turnBanner')) this.$('turnBanner').hidden = true;
    if (this.skipEffects && this.duel && !this.duel.hidden) this.cleanupDuelTransition(this.state().当前行动者);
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
    this.$('detailName').textContent = `${unit.永久死亡 ? '永久死亡' : downed(unit) ? '濒死' : living(unit) ? '在场' : '失去战斗能力'} · ${unit.面向 || '面向未知'} · ${AP_COUNT(unit)} AP`;
    const roleLabel = unit.档案类型 === 'boss' || unit.bossType === 'floor-boss' ? '守层Boss' : '单位';
    const sizeLabel = unit.体型 === 2 ? '2×2 大型' : '1×1 标准';
    this.$('detailPortrait').innerHTML = `<img src="${esc(this.getPortraitRecord(unit)?.src || '')}" alt="${esc(unitName(unit))}立绘"><div class="portrait-label">${esc(unitName(unit))}<small>${unit.阵营} · ${roleLabel} · ${sizeLabel} · 位置 ${unit.位置.列},${unit.位置.行}</small></div>`;
    this.renderDetail();
    this.$('veil').hidden = false; this.$('detail').hidden = false;
  }
  renderDetail() {
    const unit = this.state().单位.find(u => u.出场称呼 === this.detailName);
    if (!unit) return;
    for (const button of this.$('detailTabs').querySelectorAll('[data-tab]')) {
      const selected = button.dataset.tab === this.detailTab;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    }
    const stats = unit.当前数值 || unit.常态数值 || {};
    if (this.detailTab === '数值') {
      const dims = unit.六维 || {};
      const labels = { STR:'力量', DEX:'灵巧', AGI:'敏捷', VIT:'体质', INT:'智力', WIL:'精神/意志' };
      const dimMarkup = Object.entries(dims).map(([k,v])=>`<span><small>${k}</small> ${esc(labels[k] || k)} <b>${num(v)}</b></span>`).join('');
      this.$('detailContent').innerHTML = `<div class="root-strip aincrad-dim-strip">${dimMarkup}</div>
        <div class="detail-grid">${Object.entries(stats).map(([k,v])=>`<div><small>${esc(k)}</small><b>${num(v)}</b></div>`).join('')}</div>
        <div class="detail-foot">每回合 AP 上限 ${num(unit.行动点上限 ?? 2)} · 当前 AP ${num(unit.当前行动点)} · 移动额度 ${num(unit.当前移动额度 ?? 0)} / ${num(unit.移动额度上限 ?? 4)} · 主动槽 ${num(unit.技能槽?.active?.used ?? (unit.技能 || []).filter(s=>s.用途!=='被动').length)} / ${num(unit.技能槽?.active?.capacity ?? '—')} · 被动槽 ${num(unit.技能槽?.passive?.used ?? (unit.技能 || []).filter(s=>s.用途==='被动').length)} / ${num(unit.技能槽?.passive?.capacity ?? '—')}</div>`;
    } else if (this.detailTab === '能力') {
      this.$('detailContent').innerHTML = (unit.技能 || []).map(skill=>`<section class="detail-section"><h4>${esc(skill.名称)}${skill.演绎来源?' · 演绎':''}</h4><p>${esc(skill.用途 || '能力')} · ${num(skill.行动消耗)} AP · 射程 ${num(skill.射程)}</p>${skill.标签?.some(tag=>['可救濒死','revive_from_downed'].includes(tag)) ? '<small class="rescue-tag">可救濒死</small>' : ''}</section>`).join('') || '<p>没有配置能力。</p>';
    } else {
      this.$('detailContent').innerHTML = (unit.状态 || []).map(status=>{
        const remaining = status.剩余回合 ?? status.持续回合;
        const outcome = status.mentalOutcome === 'virtue' ? '七美德' : status.mentalOutcome === 'collapse' ? '七宗罪崩溃' : '';
        return `<section class="detail-section"><h4>${esc(status.名称)}${status.层数>1?` ×${status.层数}`:''}</h4><p>${outcome ? `${outcome} · ` : ''}${remaining == null ? '持续状态' : `剩余 ${remaining} 回合`}</p>${status.效果说明 || status.说明 ? `<p>${esc(status.效果说明 || status.说明)}</p>` : ''}</section>`;
      }).join('') || '<p>当前没有状态。</p>';
      if (unit.精神创伤?.length) this.$('detailContent').insertAdjacentHTML('beforeend', `<section class="detail-section"><h4>精神创伤记录</h4>${unit.精神创伤.map(t=>`<p>${esc(t.状态名称 || t.类型)} · 严重度 ${num(t.严重度)} · ${esc(t.缓解条件 || '待处理')}</p>`).join('')}</section>`);
      if(unit.akaneAnalysis)this.$('detailContent').insertAdjacentHTML('afterbegin',`<section class="detail-section"><h4>${unit.akaneAnalysis.active?'演绎生效':'分析记录'}</h4><p>对象：${esc(unit.akaneAnalysis.targetName)} · 继承比例 ${(unit.akaneAnalysis.ratio*100).toFixed(1)}%</p></section>`);
    }
    const state = this.state(), actor = state.单位.find(u => u.出场称呼 === state.当前行动者);
    if (downed(unit) && actor && living(actor) && actor.阵营 === unit.阵营 && actor.操控 === '是' &&
        Math.abs(actor.位置.列 - unit.位置.列) + Math.abs(actor.位置.行 - unit.位置.行) === 1 &&
        actor.当前行动点 >= 1 && (actor.当前移动额度 ?? 0) >= 1 && actor.体型 !== 2 && unit.体型 !== 2) {
      this.$('detailContent').insertAdjacentHTML('beforeend', `<button class="primary rescue-drag" data-rescue-drag>拖离救援 · 1 AP + 1 移动额度</button>`);
    }
    const record = this.getPortraitRecord(unit), forms = Object.keys(record?.record?.forms || {});
    if (forms.length > 1) {
      this.$('detailContent').insertAdjacentHTML('beforeend', `<div class="form-switch">${forms.map(form=>`<button class="secondary" data-form="${esc(form)}">${esc(form)}</button>`).join('')}</div>`);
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
    const report = this.report || this.engine.导出回报(this.state().结束 ? '整场结算' : '本轮结算');
    return this.battleId ? { ...report, 战斗ID: this.battleId } : report;
  }
  async sendReport() {
    if (this.workbench) return;
    const report = this.formatHandoffReport();
    const message = `[战斗回报]\n${JSON.stringify(report, null, 2)}\n[/战斗回报]`;
    void this.persistMentalTrauma(report);
    try {
      await this.bridge.insertIntoComposer(message);
      this.$('handoffText').textContent = '战斗回报已写入输入框';
      this.onReport?.(report);
    } catch (error) {
      this.$('handoffText').textContent = `回报已保留：${error.message}`;
      this.onReport?.(report);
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
        document.documentElement.classList.remove('rphub-full');
        this._embedResize?.();
        return;
      }
      if (this.game.requestFullscreen && document.fullscreenEnabled) {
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
          ['transform','none'],['filter','none'],['backdrop-filter','none'],['contain','none'],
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
    void Promise.resolve(this.ready).then(() => this.playEntranceCinematic({ gate: true }));
  }
  async copySnapshot() {
    const snapshot = this.engine.导出接续();
    const text = JSON.stringify(snapshot, null, 2);
    try { await navigator.clipboard.writeText(text); this.$('dataError').textContent = '当前接续快照已复制。'; }
    catch { this.$('dataInput').value = text; this.$('dataError').textContent = '剪贴板不可用，已填入数据框。'; }
  }
  async applyEditorData() {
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
        data.combatId ||= repaired.data.战斗ID || this.battleId || data.战斗名称;
        this.engine = new CombatEngine(data, this.dictionaries);
      }
      this.ai = new BeamSearchAI(this.engine);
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
    if(!this._artifactSettled&&!this._artifactSettling){
      this._artifactSettling=true;
      const engine=this.engine, startedAt=this.artifactBattleStartedAt;
      void loadArtifactCatalog().then(catalog=>recordArtifactBattle(this.bridge,catalog,engine,{startedAt})).then(()=>{this._artifactSettled=true;}).catch(error=>this.logs.push('专属任务结算失败：'+error.message)).finally(()=>{this._artifactSettling=false;});
    }
    if (this._ledgerSettled) return;
    this._ledgerSettled = true;
    const report = this.engine.导出回报('整场结算');
    void this.persistMentalTrauma(report);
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
    if (typeof document === 'undefined' || !this.viewport) return;
    if (this._ambientRaf) { cancelAnimationFrame(this._ambientRaf); this._ambientRaf = 0; }
    let canvas = this.viewport.querySelector('#ambientParticles');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'ambientParticles';
      canvas.className = 'ambient-particles';
      canvas.setAttribute('aria-hidden', 'true');
      this.viewport.appendChild(canvas);
    }
    this.ambientCanvas = canvas;
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const ctx = canvas.getContext?.('2d');
    if (!ctx) return;
    const cfg = BIOME_AMBIENT[this.scene?.biomeId] || BIOME_AMBIENT['t0-meadow'];
    const rand = (a, b) => a + Math.random() * (b - a);
    const resize = () => {
      const w = Math.max(320, this.viewport.clientWidth || 1280);
      const h = Math.max(240, this.viewport.clientHeight || 720);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    };
    resize();
    const particles = Array.from({ length: cfg.count }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: rand(cfg.vx[0], cfg.vx[1]),
      vy: rand(cfg.vy[0], cfg.vy[1]),
      r: rand(cfg.r[0], cfg.r[1]),
      phase: Math.random() * Math.PI * 2,
      alpha: rand(0.28, 0.78),
      color: i % 3 === 0 ? cfg.alt : cfg.color
    }));
    let last = performance.now();
    const tick = now => {
      if (this.destroyed || !this.ambientCanvas?.isConnected) return;
      this._ambientRaf = requestAnimationFrame(tick);
      if (this.stage?.reducedMotion) { ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      resize();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const t = now * 0.001;
      for (const p of particles) {
        p.x += (p.vx + Math.sin(t + p.phase) * 0.18) * dt * 52;
        p.y += p.vy * dt * 52;
        if (p.x < -12) p.x = canvas.width + 12;
        if (p.x > canvas.width + 12) p.x = -12;
        if (p.y < -12) p.y = canvas.height + 12;
        if (p.y > canvas.height + 12) p.y = -12;
        const pulse = cfg.style === 'firefly' ? 0.45 + 0.55 * Math.sin(t * 2.8 + p.phase) : 0.75 + 0.25 * Math.sin(t * 1.4 + p.phase);
        ctx.globalAlpha = p.alpha * pulse;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        if (cfg.style === 'dust') {
          ctx.ellipse(p.x, p.y, p.r * 2.4, p.r * 0.65, -0.15, 0, Math.PI * 2);
        } else {
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    this._ambientRaf = requestAnimationFrame(tick);
  }

  setArchiveVisibility(visible) {
    if (visible) {
      if (!this._ambientRaf) this.mountAmbientParticles();
      return;
    }
    if (this._ambientRaf) cancelAnimationFrame(this._ambientRaf);
    this._ambientRaf = 0;
    if (this.autoBattle) {
      this.autoBattle = false;
      this.autoLoopToken++;
      this.$('autoBattle')?.setAttribute('aria-pressed', 'false');
    }
  }

  destroy() {
    if (this._ambientRaf) { cancelAnimationFrame(this._ambientRaf); this._ambientRaf = 0; }
    this.destroyed = true; this.skipEntrance = true;
    clearTimeout(this._turnBannerTimer);clearTimeout(this._turnBannerHideTimer);
    this.listeners.abort();
    this.autoBattle = false; this.autoLoopToken++;
    this.stage?.destroy();
    this._embedResizeObserver?.disconnect();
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
    }
    this.root.innerHTML = '';
  }
}
export function mountBattle(options) { return new BattleHost(options); }
export { inferBattleFloor, resolveSceneAsset, BIOME_IDS, biomeIdForFloor, buildSceneCandidates };
export default BattleHost;

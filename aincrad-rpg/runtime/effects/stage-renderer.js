import { cropSvg } from '../portrait/svg-cropper.js';
import { drawTacticalVfx } from './tactical-vfx-kit.js';

/**
 * StageRenderer V2.0 — 2D Physics Particle Pool + SAO Sword Skill VFX + Console-Grade Duel Stage.
 * Preserves all engine/host contracts, DOM hooks, hitstop timelines, and deterministic seeding.
 * Combat is committed by CombatEngine before any frame is drawn.
 */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, Number(v) || 0));
const livingUnit = u => (Number(u?.当前资源?.生命) || 0) > 0 && !u?.濒死 && !u?.downed && !u?.永久死亡 && !u?.退场;
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeInOut = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const hash = n => { const x = Math.sin((Number(n) || 1) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const hitFreezeMs = { 轻: 50, 中: 85, 重: 130, 极重: 200 };
const hitAftermathMs = { 轻: 0, 中: 100, 重: 180, 极重: 260 };

export function hitstopDurations(tier = '轻', { speed = 1, automatic = false, skip = false, reducedMotion = false, fire = false } = {}) {
  if (skip || reducedMotion) return { freeze: 0, aftermath: 0 };
  const factor = (automatic ? .5 : 1) / Math.max(.1, Number(speed) || 1);
  const freeze = (hitFreezeMs[tier] ?? 50) * factor;
  const aftermath = ((hitAftermathMs[tier] ?? 0) + (fire ? 180 : 0)) * factor;
  return { freeze: freeze < 17 ? 0 : Math.round(freeze), aftermath: Math.round(aftermath) };
}

export function hitTimeline(elapsed, baseDuration, tier = '轻', options = {}) {
  const base = Math.max(1, Number(baseDuration) || 1);
  const { freeze, aftermath } = hitstopDurations(tier, options);
  const hitAt = base * .62, tailAt = .72;
  const middle = base * (tailAt - .62), tail = base * (1 - tailAt) + aftermath;
  if (elapsed <= hitAt) return { p: clamp(elapsed / base), hold: -1, total: base + freeze + aftermath };
  if (elapsed < hitAt + freeze) return { p: .62, hold: freeze ? clamp((elapsed - hitAt) / freeze) : -1, total: base + freeze + aftermath };
  if (elapsed < hitAt + freeze + middle) return { p: .62 + (elapsed - hitAt - freeze) / base, hold: -1, total: base + freeze + aftermath };
  return { p: Math.min(1, tailAt + .28 * (elapsed - hitAt - freeze - middle) / Math.max(1, tail)), hold: -1, total: base + freeze + aftermath };
}

const palette = {
  fire: ['#fff6d6', '#ff9b42', '#d62828'],
  ice: ['#f2ffff', '#8ce4ff', '#2e72bd'],
  lightning: ['#fffee8', '#c6b8ff', '#5270e0'],
  dark: ['#f4e8ff', '#a876e8', '#2e1d5c'],
  light: ['#fffce8', '#ffe285', '#c4962c'],
  wind: ['#effff9', '#8cecc6', '#338c82'],
  water: ['#eaf9ff', '#74ccfa', '#2d68a8'],
  earth: ['#fff2dc', '#daa464', '#754d2b'],
  blood: ['#ffe8ec', '#e84362', '#751830'],
  spirit: ['#f7edff', '#c9a2f5', '#6e4da8'],
  wood: ['#f0ffe8', '#8ad676', '#346b3e'],
  neutral: ['#ffffff', '#a8e6f8', '#4e7694']
};

const elementAliases = [
  [/火|炎|焰|灼|燃|焚|熔|烬|炽|爆裂/, 'fire'],
  [/冰|霜|雪|寒|冻|凛|凝霜/, 'ice'],
  [/雷|电|霆|闪电|电弧|磁暴/, 'lightning'],
  [/暗|影|幽|冥|蚀|黯|诅咒|咒|腐|死|夜/, 'dark'],
  [/光|辉|圣|曜|晨|昼|神圣|日|阳|耀/, 'light'],
  [/风|岚|飓|旋风|气流|疾风/, 'wind'],
  [/水|潮|浪|泉|涛|雨|海|涡/, 'water'],
  [/土|岩|石|砂|沙|地脉|山|矿|泥|尘/, 'earth'],
  [/血|赤红|猩红/, 'blood'],
  [/灵|魂|心灵|精神|梦|幻|意志|音/, 'spirit'],
  [/木|藤|叶|花|根|枝|林|蔓|草|毒|孢|苔|荆|棘|自然/, 'wood']
];

export function normalizeElement(value) {
  const s = String(value ?? '').trim();
  if (!s || /^(无|无元素|无属性|none|null|物理)$/i.test(s)) return 'neutral';
  if (palette[s]) return s;
  for (const [re, key] of elementAliases) if (re.test(s)) return key;
  return 'neutral';
}

function weaponFamily(skill = {}, actor = {}) {
  const raw = [
    skill.武器类型, skill.武器, ...(Array.isArray(skill.属性标签) ? skill.属性标签 : []),
    skill.动作描述, skill.名称,
    ...(Array.isArray(actor.属性标签) ? actor.属性标签 : [])
  ].filter(Boolean).join(' ');
  if (/弓|弩|箭|铳|枪械|火枪|步枪|手枪|弹道|投掷/.test(raw)) return 'ranged';
  if (/长枪|枪|矛|戟|刺|贯穿|突刺|穿刺|短刃|匕首/.test(raw)) return 'thrust';
  if (/剑|刀|斩|劈|砍|镰|链刃|刃/.test(raw)) return 'slash';
  if (/拳|掌|踢|爪|锤|斧|槌|重兵器|棍/.test(raw)) return 'impact';
  return 'arcane';
}

function shapeFamily(skill = {}) {
  const raw = String(skill.范围?.形状 || skill.范围形状 || skill.范围 || '单体');
  if (/直线|贯穿|穿透|一列/.test(raw)) return 'line';
  if (/扇|锥|弧面|半圆/.test(raw)) return 'fan';
  if (/方形|矩形|横扫|一排|十字/.test(raw)) return 'square';
  if (/周围|周身|身周|四周|环/.test(raw)) return 'around';
  if (/区域|圆|范围|落点|半径/.test(raw)) return 'area';
  if (/全体|全场|全屏/.test(raw)) return 'all';
  if (/位移/.test(raw)) return 'dash';
  if (/自身|自己/.test(raw)) return 'self';
  return 'single';
}

export function parseSkillMetadata(skill = {}, actor = {}) {
  const effects = Array.isArray(skill.效果) ? skill.效果 : [];
  const damage = effects.find(e => e?.类型 === '造成伤害') || {};
  const statusEffects = effects.filter(e => e?.类型 === '施加状态' || e?.类型 === '状态');
  const segments = Math.max(1, Math.min(8, Math.floor(Number(damage.段数 ?? skill.段数 ?? skill.连击段数 ?? 1) || 1)));
  const element = normalizeElement(damage.元素 ?? skill.元素 ?? skill.属性 ?? '');
  const weapon = weaponFamily(skill, actor);
  const rawCrit = skill.暴击 ?? damage.暴击;
  const critical = rawCrit === true || rawCrit === '是';
  const rawRate = Number(skill.暴击率 ?? damage.暴击率 ?? 0) || 0;
  const criticalRate = Math.max(0, Math.min(1, rawRate > 1 ? rawRate / 100 : rawRate));
  const control = statusEffects.length > 0 || effects.some(e => /控制|眩晕|定身|冻结|沉默|束缚/.test(`${e?.类型 || ''}${e?.状态?.名称 || e?.状态名称 || ''}`));
  const shape = shapeFamily(skill);
  return {
    name: String(skill.名称 || '技能'),
    weapon,
    element,
    shape,
    segments,
    critical,
    criticalRate,
    control,
    damageType: damage.伤害类型 || skill.伤害类型 || '物理',
    range: Number(skill.射程 ?? 1) || 1,
    atlasGroup: skill.特效图集组 || skill.atlasGroup || null,
    intensity: clamp(Number(skill.演出强度 ?? (critical ? 1.35 : control ? 1.1 : 1)), .55, 2.2),
    raw: skill
  };
}

export function findMovePath(state, unit, destination) {
  if (!state || !unit || !destination) return [];
  const map = state.地图 || { 列: 8, 行: 8 };
  const size = unit.体型 === 2 ? 2 : 1;
  const key = p => `${p.列},${p.行}`;
  const inBounds = p => p.列 >= 1 && p.行 >= 1 && p.列 <= map.列 - size + 1 && p.行 <= map.行 - size + 1;
  const occupied = u => {
    const n = u.体型 === 2 ? 2 : 1, p = u.位置;
    return Array.from({ length: n * n }, (_, i) => ({ 列: p.列 + i % n, 行: p.行 + Math.floor(i / n) }));
  };
  const blocked = new Set(state.单位.filter(u => u.阵营 !== unit.阵营 && !u.退场 && !u.永久死亡 && !u.permanentDeath).flatMap(occupied).map(key));
  const start = { ...unit.位置 }, queue = [start], paths = new Map([[key(start), [start]]]);
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i], path = paths.get(key(p));
    if (key(p) === key(destination)) return path;
    if (path.length - 1 >= Math.max(0, Number(unit.当前移动额度 ?? unit.移动额度上限 ?? 4))) continue;
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const q = { 列: p.列 + dx, 行: p.行 + dy }, k = key(q);
      if (!inBounds(q) || paths.has(k)) continue;
      const cells = occupied({ 体型: size, 位置: q });
      if (cells.some(c => blocked.has(key(c)))) continue;
      paths.set(k, [...path, q]); queue.push(q);
    }
  }
  return [];
}

const GridCells = unit => {
  const size = unit?.体型 === 2 ? 2 : 1, p = unit?.位置 || { 列: 0, 行: 0 };
  return Array.from({ length: size * size }, (_, i) => ({ 列: p.列 + i % size, 行: p.行 + Math.floor(i / size) }));
};
const presentUnit = unit => !!unit && !unit.退场 && !unit.永久死亡 && !unit.permanentDeath;

export function computeRangePreview(engine, actorName, skillName, point = null, state = null, selectedTarget = null) {
  const aimCells = engine?.可选落点?.(actorName, skillName) || [];
  const current = state || engine?.获取状态?.();
  const actor = current?.单位?.find(u => u.出场称呼 === actorName);
  const skill = actor?.技能?.find(s => s.名称 === skillName);
  const occupies = (unit, cell) => GridCells(unit).some(p => p.列 === cell?.列 && p.行 === cell?.行);
  const friendlyTarget = /^(友方|己方)/.test(String(skill?.目标 || ''));
  const clickedUnit = point ? current?.单位?.find(u => presentUnit(u) &&
    (!selectedTarget || u.出场称呼 === selectedTarget) &&
    (skill?.作用自身 !== '否' || u.出场称呼 !== actorName) &&
    (friendlyTarget ? u.阵营 === actor?.阵营 : u.阵营 !== actor?.阵营) && occupies(u, point)) : null;
  const targetName = skill?.目标 === '自己' ? actorName : selectedTarget ?? clickedUnit?.出场称呼;
  const impactCells = point ? (engine?.范围格?.(actorName, skillName, point) || []) : [];
  const preview = point ? engine?.预览?.(actorName, skillName, point, targetName) || null : null;
  const targets = (preview?.目标 || (clickedUnit ? [clickedUnit.出场称呼] : [])).map(name => current?.单位?.find(u => u.出场称呼 === name)).filter(Boolean);
  const targetCells = targets.flatMap(u => {
    const n = u.体型 === 2 ? 2 : 1, p = u.位置;
    return Array.from({ length: n * n }, (_, i) => ({ 列: p.列 + i % n, 行: p.行 + Math.floor(i / n) }));
  });
  const key = p => `${p.列},${p.行}`;
  const hitCells = [...new Map([...impactCells, ...targetCells].map(p => [key(p), p])).values()];
  return { aimCells, impactCells, hitCells, targets, preview };
}

/**
 * Zero-GC pre-allocated 2D physics particle pool.
 * Supports velocity, air drag, gravity/buoyancy, scale curves, rotation, color gradient & additive glow.
 */
class ParticlePool {
  constructor(capacity = 260) {
    this.capacity = capacity;
    this.count = 0;
    this.items = Array.from({ length: capacity }, () => ({
      x: 0, y: 0, vx: 0, vy: 0, drag: 0.96, gravity: 0,
      life: 0, maxLife: 1, size0: 4, size1: 0,
      rot: 0, vrot: 0, alpha: 1,
      c0: '#ffffff', c1: '#8ce4ff', shape: 'spark'
    }));
  }

  clear() { this.count = 0; }

  spawn(cfg) {
    if (this.count >= this.capacity) return null;
    const p = this.items[this.count++];
    p.x = cfg.x ?? 0; p.y = cfg.y ?? 0;
    p.vx = cfg.vx ?? 0; p.vy = cfg.vy ?? 0;
    p.drag = cfg.drag ?? 0.95;
    p.gravity = cfg.gravity ?? 0;
    p.life = 0;
    p.maxLife = Math.max(0.05, cfg.maxLife ?? 0.45);
    p.size0 = cfg.size0 ?? 5;
    p.size1 = cfg.size1 ?? 0.5;
    p.rot = cfg.rot ?? 0;
    p.vrot = cfg.vrot ?? 0;
    p.alpha = cfg.alpha ?? 1;
    p.c0 = cfg.c0 ?? '#ffffff';
    p.c1 = cfg.c1 ?? p.c0;
    p.shape = cfg.shape ?? 'spark';
    return p;
  }

  burst(x, y, count, colors, {
    speedMin = 90, speedMax = 380, angleCenter = 0, angleSpread = Math.PI * 2,
    gravity = 180, drag = 0.93, lifeMin = 0.25, lifeMax = 0.65,
    sizeMin = 3, sizeMax = 9, shape = 'spark', seed = 1
  } = {}) {
    for (let i = 0; i < count; i++) {
      const r1 = hash(seed + i * 13.7), r2 = hash(seed + i * 29.3), r3 = hash(seed + i * 47.1);
      const a = angleCenter + (r1 - 0.5) * angleSpread;
      const spd = lerp(speedMin, speedMax, r2);
      this.spawn({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        drag, gravity,
        maxLife: lerp(lifeMin, lifeMax, r3),
        size0: lerp(sizeMin, sizeMax, r1),
        size1: 0.4,
        rot: a,
        vrot: (r2 - 0.5) * 10,
        alpha: 0.95,
        c0: i % 3 === 0 ? colors[0] : colors[1],
        c1: colors[2],
        shape
      });
    }
  }

  step(dt) {
    const d = clamp(dt, 0.001, 0.05);
    const dragPow = d * 60;
    for (let i = this.count - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life += d;
      if (p.life >= p.maxLife) {
        const last = this.items[--this.count];
        this.items[i] = last;
        this.items[this.count] = p;
        continue;
      }
      const damp = Math.pow(p.drag, dragPow);
      p.vx *= damp;
      p.vy = p.vy * damp + p.gravity * d;
      p.x += p.vx * d;
      p.y += p.vy * d;
      p.rot += p.vrot * d;
    }
  }

  draw(c) {
    if (!c || !this.count) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.count; i++) {
      const p = this.items[i];
      const u = clamp(p.life / p.maxLife);
      const sz = lerp(p.size0, p.size1, u);
      if (sz <= 0.1) continue;
      c.globalAlpha = p.alpha * (1 - u * u);
      c.fillStyle = u < 0.45 ? p.c0 : p.c1;
      c.strokeStyle = p.c0;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.shape === 'spark' ? Math.atan2(p.vy, p.vx) : p.rot);
      if (p.shape === 'spark') {
        const len = Math.max(sz * 2.4, Math.hypot(p.vx, p.vy) * 0.032);
        c.beginPath();
        c.moveTo(len, 0);
        c.lineTo(0, sz * 0.45);
        c.lineTo(-len * 0.65, 0);
        c.lineTo(0, -sz * 0.45);
        c.closePath();
        c.fill();
      } else if (p.shape === 'shard') {
        c.beginPath();
        c.moveTo(0, -sz * 1.35);
        c.lineTo(sz * 0.85, sz * 0.2);
        c.lineTo(-sz * 0.45, sz * 1.1);
        c.closePath();
        c.fill();
        c.lineWidth = 0.9;
        c.stroke();
      } else if (p.shape === 'diamond') {
        c.beginPath();
        c.moveTo(0, -sz * 1.4);
        c.lineTo(sz * 0.72, 0);
        c.lineTo(0, sz * 1.4);
        c.lineTo(-sz * 0.72, 0);
        c.closePath();
        c.fill();
      } else if (p.shape === 'ring') {
        c.lineWidth = Math.max(1, sz * 0.25);
        c.beginPath();
        c.arc(0, 0, sz * (1 + u * 2.2), 0, Math.PI * 2);
        c.stroke();
      } else {
        c.beginPath();
        c.arc(0, 0, sz, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
    c.restore();
  }
}

export class StageRenderer {
  constructor(canvas, {
    mapCanvas = null, mapFloats = null, duelStage = null, board = null, boardWrap = null,
    atlasManager = null, reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false,
    speed = 1, skip = false, getUnitElement = null, getGroundPoint = null, worldCanvas = false,
    effectAtlas = null
  } = {}) {
    this.canvas = canvas;
    this.ctx = canvas?.getContext?.('2d') || null;
    this.mapCanvas = mapCanvas;
    this.mapCtx = mapCanvas?.getContext?.('2d') || null;
    this.mapFloats = mapFloats;
    this.duelStage = duelStage;
    this.board = board;
    this.boardWrap = boardWrap;
    this.atlas = atlasManager;
    this.effectAtlas = effectAtlas;
    this.reducedMotion = !!reducedMotion;
    this.speed = speed === 2 ? 2 : 1;
    this.skip = !!skip;
    this.getUnitElement = getUnitElement;
    this.getGroundPoint = getGroundPoint;
    this.worldCanvas = !!worldCanvas || mapCanvas?.dataset?.worldCanvas === 'true';
    this.current = null;
    this.pool = new ParticlePool(280);
    this.shatterPool = new ParticlePool(180);
    this._lastFrameMs = 0;
    this._resize = () => this.resize();
    this.resize();
    if (typeof ResizeObserver !== 'undefined' && (canvas || mapCanvas)) {
      this.ro = new ResizeObserver(this._resize);
      if (canvas) this.ro.observe(canvas.parentElement || canvas);
      if (mapCanvas) this.ro.observe(mapCanvas.parentElement || mapCanvas);
    } else globalThis.addEventListener?.('resize', this._resize);
  }

  resize() {
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    if (this.worldCanvas && this.mapCanvas) {
      this.mapCanvas.width = Math.max(1, Math.round(2000 * dpr));
      this.mapCanvas.height = Math.max(1, Math.round(1400 * dpr));
      this.mapCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    } else if (this.mapCanvas) {
      const r = this.mapCanvas.getBoundingClientRect();
      this.mapCanvas.width = Math.max(1, Math.round(r.width * dpr));
      this.mapCanvas.height = Math.max(1, Math.round(r.height * dpr));
      this.mapCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (this.canvas) {
      const r = this.canvas.getBoundingClientRect();
      this.canvas.width = Math.max(1, Math.round(r.width * dpr));
      this.canvas.height = Math.max(1, Math.round(r.height * dpr));
      this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.width = r.width; this.height = r.height;
    }
    if (this.worldCanvas) { this.mapWidth = 2000; this.mapHeight = 1400; }
  }

  setSpeed(value) { this.speed = Number(value) >= 2 ? 2 : 1; return this.speed; }
  setSkip(value) { this.skip = !!value; }
  setReducedMotion(value) { this.reducedMotion = !!value; }
  setCropper(cropper) { this._cropper = cropper; }
  colors(element = 'neutral') { return palette[normalizeElement(element)] || palette.neutral; }

  async playMove({ event = {}, unit = null, board = this.board, zoom = 1, getGroundPoint = this.getGroundPoint, onMoveFrame = null } = {}) {
    const path = Array.isArray(event.路径) ? event.路径 : [];
    const node = unit && this.getUnitElement?.(unit.出场称呼);
    if (!node || path.length < 2 || this.reducedMotion || this.skip) return;
    if (typeof getGroundPoint === 'function') {
      node.style.willChange = 'left, top';
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1], b = path[i], start = performance.now(), duration = 140 / this.speed;
        await new Promise(resolve => {
          const tick = now => {
            const t = clamp((now - start) / duration, 0, 1), e = easeOut(t);
            const cell = { 列: a.列 + (b.列 - a.列) * e, 行: a.行 + (b.行 - a.行) * e };
            const point = getGroundPoint(cell, unit);
            if (point) {
              const hop = Math.sin(t * Math.PI) * 6;
              node.style.left = `${point.x}px`;
              node.style.top = `${point.y - hop}px`;
              node.dataset.worldX = String(point.x);
              node.dataset.worldY = String(point.y - hop);
              onMoveFrame?.(cell);
            }
            if (t < 1) requestAnimationFrame(tick); else resolve();
          };
          requestAnimationFrame(tick);
        });
      }
      node.style.willChange = '';
      return;
    }
    const cell = point => board?.querySelector(`.tile[data-col="${Number(point.列)}"][data-row="${Number(point.行)}"]`);
    const origin = cell(path[0])?.getBoundingClientRect?.();
    if (!origin) return;
    node.style.willChange = 'transform';
    for (let i = 1; i < path.length; i++) {
      const target = cell(path[i])?.getBoundingClientRect?.();
      if (!target) continue;
      const dx = (target.left - origin.left) / Math.max(.1, zoom);
      const dy = (target.top - origin.top) / Math.max(.1, zoom);
      node.style.transition = `transform ${140 / this.speed}ms cubic-bezier(.22,1,.36,1)`;
      node.style.transform = `translate(${dx}px,${dy}px)`;
      await new Promise(resolve => setTimeout(resolve, 145 / this.speed));
    }
    node.style.transition = '';
    node.style.transform = '';
    node.style.willChange = '';
  }

  async playEntrance(units = []) {
    if (this.reducedMotion || this.skip || !this.board) return;
    const game = this.board.closest?.('.game');
    game?.classList.add('entering');
    const nodes = units.map((unit, index) => {
      const node = this.getUnitElement?.(unit.出场称呼);
      if (!node) return null;
      const boss = unit.档案类型 === 'boss' || unit.bossType === 'floor-boss' || unit.体型 === 2 || unit.等阶 === '首领';
      node.dataset.enter = boss ? 'boss' : unit.阵营 === '己方' ? 'l' : 'r';
      node.style.setProperty('--d', `${(unit.阵营 === '己方' ? index * 65 : 150 + index * 85) / this.speed}ms`);
      return node;
    }).filter(Boolean);
    await new Promise(resolve => setTimeout(resolve, 700 / this.speed));
    for (const node of nodes) {
      delete node.dataset.enter;
      node.style.removeProperty('--d');
    }
    game?.classList.remove('entering');
  }

  async playTransformation({ unit = null, element = 'light', kind = '形态变化' } = {}) {
    if (this.reducedMotion || this.skip) return;
    const useWorld = this.worldCanvas && this.mapCtx && this.mapCanvas;
    const c = useWorld ? this.mapCtx : this.ctx;
    const canvas = useWorld ? this.mapCanvas : this.canvas;
    if (!c || !canvas) return;
    const node = unit && this.getUnitElement?.(unit.出场称呼);
    const worldX = Number(node?.dataset?.worldX), worldY = Number(node?.dataset?.worldY);
    const rect = node?.getBoundingClientRect?.(), canvasRect = canvas?.getBoundingClientRect?.();
    const x = useWorld && Number.isFinite(worldX) ? worldX : rect && canvasRect ? rect.left - canvasRect.left + rect.width / 2 : (this.width || 600) / 2;
    const y = useWorld && Number.isFinite(worldY) ? worldY - 60 : rect && canvasRect ? rect.top - canvasRect.top + rect.height / 2 : (this.height || 360) / 2;
    const colors = this.colors(element), duration = 640 / this.speed, start = performance.now();
    const width = useWorld ? 2000 : this.width || 600, height = useWorld ? 1400 : this.height || 360;
    const pool = new ParticlePool(64);
    pool.burst(x, y, 42, colors, { speedMin: 60, speedMax: 280, gravity: -160, lifeMin: 0.35, lifeMax: 0.65, sizeMin: 3, sizeMax: 8, shape: 'diamond', seed: 19 });
    let last = start;
    await new Promise(resolve => {
      const tick = now => {
        const dt = (now - last) / 1000; last = now;
        const p = clamp((now - start) / duration);
        c.clearRect(0, 0, width, height);
        this._drawActivationRing(c, x, y, Math.min(width, height) * (0.14 + p * 0.12), p, colors, 1 - p * 0.85);
        pool.step(dt);
        pool.draw(c);
        c.save(); c.globalCompositeOperation = 'lighter';
        const beamW = (1 - p) * (useWorld ? 56 : 26) + p * 18;
        const g = c.createLinearGradient(x, y - height * 0.24, x, y + height * 0.08);
        g.addColorStop(0, `${colors[0]}00`); g.addColorStop(0.5, `${colors[1]}cc`); g.addColorStop(1, `${colors[0]}00`);
        c.fillStyle = g; c.globalAlpha = (1 - p) * 0.72;
        c.fillRect(x - beamW / 2, y - height * 0.24, beamW, height * 0.32);
        c.font = `700 ${useWorld ? 30 : 16}px "Noto Sans SC", Georgia, serif`;
        c.textAlign = 'center'; c.fillStyle = colors[0]; c.globalAlpha = Math.sin(p * Math.PI);
        c.shadowColor = colors[1]; c.shadowBlur = 14;
        c.fillText(kind, x, Math.max(32, y - 54 - p * 22));
        c.restore();
        if (p < 1 && !this.skip) requestAnimationFrame(tick);
        else { c.clearRect(0, 0, width, height); resolve(); }
      };
      requestAnimationFrame(tick);
    });
  }

  /** SAO signature polygon shatter dissolution when a unit is fatally defeated. */
  async playPolygonShatter(unit = null) {
    if (!unit || this.reducedMotion || this.skip) return;
    const node = this.getUnitElement?.(unit.出场称呼);
    node?.classList.add('shattering');
    const useWorld = this.worldCanvas && this.mapCtx && this.mapCanvas;
    const c = useWorld ? this.mapCtx : this.ctx;
    if (!c) return;
    const width = useWorld ? 2000 : this.width || 600, height = useWorld ? 1400 : this.height || 360;
    const x = Number(node?.dataset?.worldX) || width / 2;
    const y = (Number(node?.dataset?.worldY) || height / 2) - (useWorld ? 95 : 40);
    const colors = unit.阵营 === '敌方' ? ['#fff2f5', '#ff6e8a', '#942240'] : ['#f0ffff', '#78ecff', '#2c82b8'];
    this.shatterPool.clear();
    const shards = unit.体型 === 2 ? 78 : 48;
    for (let i = 0; i < shards; i++) {
      const r1 = hash(i * 19.1 + 7), r2 = hash(i * 31.7 + 3), r3 = hash(i * 53.3 + 11);
      const ox = (r1 - 0.5) * (useWorld ? 110 : 60);
      const oy = (r2 - 0.5) * (useWorld ? 160 : 80);
      this.shatterPool.spawn({
        x: x + ox, y: y + oy,
        vx: (r1 - 0.5) * (useWorld ? 220 : 120),
        vy: -lerp(80, 260, r3),
        drag: 0.96, gravity: -45,
        maxLife: lerp(0.42, 0.72, r2),
        size0: lerp(useWorld ? 10 : 5, useWorld ? 24 : 12, r1),
        size1: 0.5,
        rot: r3 * Math.PI * 2,
        vrot: (r2 - 0.5) * 9,
        alpha: 0.95,
        c0: i % 3 === 0 ? colors[0] : colors[1],
        c1: colors[2],
        shape: 'shard'
      });
    }
    const start = performance.now(), duration = 680 / this.speed;
    let last = start;
    await new Promise(resolve => {
      const tick = now => {
        const dt = (now - last) / 1000; last = now;
        const p = clamp((now - start) / duration);
        c.clearRect(0, 0, width, height);
        this.shatterPool.step(dt);
        this.shatterPool.draw(c);
        if (p < 1 && !this.skip) requestAnimationFrame(tick);
        else { c.clearRect(0, 0, width, height); resolve(); }
      };
      requestAnimationFrame(tick);
    });
  }

  playReinforcements(arrivals, state) {
    if (!this.mapFloats || !this.getGroundPoint) return;
    for (const event of arrivals) {
      const unit = state.单位.find(u => u.出场称呼 === event.目标);
      const point = this.getGroundPoint(event.位置, unit);
      const label = document.createElement('span');
      label.className = 'reinforcement-entry';
      label.textContent = '增援闯入！';
      label.style.left = point.x + 'px';
      label.style.top = point.y + 'px';
      if (this.reducedMotion || this.skip) label.classList.add('still');
      this.mapFloats.append(label);
      setTimeout(() => label.remove(), 850 / this.speed);
    }
  }

  /* ── SAO Sword Skill Visual Grammar Primitives ── */

  _drawActivationRing(c, x, y, radius, p, colors, alphaScale = 1) {
    if (radius <= 1 || alphaScale <= 0.01) return;
    c.save();
    c.translate(x, y);
    c.globalCompositeOperation = 'lighter';
    const rot = p * Math.PI * 2.2;
    c.globalAlpha = 0.78 * alphaScale;
    c.strokeStyle = colors[1];
    c.lineWidth = 2.4;
    c.beginPath(); c.arc(0, 0, radius, 0, Math.PI * 2); c.stroke();
    c.save(); c.rotate(rot);
    c.strokeStyle = colors[0]; c.lineWidth = 2.8;
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2;
      c.beginPath(); c.arc(0, 0, radius * 0.82, a0, a0 + 0.45); c.stroke();
    }
    c.restore();
    c.save(); c.rotate(-rot * 1.4);
    c.strokeStyle = colors[0]; c.globalAlpha = 0.55 * alphaScale; c.lineWidth = 1.6;
    c.beginPath();
    for (let i = 0; i <= 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const px = Math.cos(a) * radius * 0.58, py = Math.sin(a) * radius * 0.58;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();
    c.restore();
    const g = c.createRadialGradient(0, 0, 0, 0, 0, radius * 0.75);
    g.addColorStop(0, `${colors[0]}aa`);
    g.addColorStop(0.45, `${colors[1]}55`);
    g.addColorStop(1, `${colors[2]}00`);
    c.fillStyle = g; c.globalAlpha = 0.7 * alphaScale;
    c.beginPath(); c.arc(0, 0, radius * 0.75, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  /** Curved tapered Bezier Ribbon Arc + spatial tear bright line. */
  _drawSlash(c, x0, y0, x1, y1, p, colors, segment = 0, total = 1) {
    const startP = 0.36 + segment * (0.24 / Math.max(1, total));
    const local = clamp((p - startP) / 0.24);
    if (local <= 0 || p > 0.88) return;
    const fade = 1 - clamp((p - (startP + 0.16)) / 0.22);
    if (fade <= 0.01) return;

    const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
    const dx = x1 - x0, dy = y1 - y0, dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist, ny = dx / dist;
    const dir = segment % 2 === 0 ? -1 : 1;
    const arcBend = dist * (0.34 + (segment % 3) * 0.08) * dir;
    const cx = mx + nx * arcBend, cy = my + ny * arcBend;

    const headT = easeOut(local);
    const tailT = Math.max(0, headT - 0.58);
    const steps = 16;
    const maxW = (this.width || 600) * (0.024 + 0.014 * Math.sin(local * Math.PI));

    const ptAt = t => {
      const mt = 1 - t;
      return {
        x: mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
        y: mt * mt * y0 + 2 * mt * t * cy + t * t * y1
      };
    };
    const tanAt = t => {
      const tx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx);
      const ty = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy);
      const l = Math.hypot(tx, ty) || 1;
      return { nx: -ty / l, ny: tx / l };
    };

    const drawRibbon = (scale, color, alpha) => {
      const leftPts = [], rightPts = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const t = lerp(tailT, headT, u);
        const pt = ptAt(t), n = tanAt(t);
        const taper = Math.sin(u * Math.PI) * Math.pow(u, 0.55);
        const w = maxW * scale * taper;
        leftPts.push([pt.x + n.nx * w, pt.y + n.ny * w]);
        rightPts.push([pt.x - n.nx * w, pt.y - n.ny * w]);
      }
      c.fillStyle = color;
      c.globalAlpha = alpha * fade;
      c.beginPath();
      c.moveTo(leftPts[0][0], leftPts[0][1]);
      for (let i = 1; i < leftPts.length; i++) c.lineTo(leftPts[i][0], leftPts[i][1]);
      for (let i = rightPts.length - 1; i >= 0; i--) c.lineTo(rightPts[i][0], rightPts[i][1]);
      c.closePath();
      c.fill();
    };

    c.save();
    c.globalCompositeOperation = 'lighter';
    drawRibbon(2.4, colors[2], 0.34);
    drawRibbon(1.3, colors[1], 0.78);
    drawRibbon(0.52, colors[0], 0.98);

    const tip = ptAt(headT);
    const tail = ptAt(tailT);
    c.strokeStyle = '#ffffff';
    c.globalAlpha = 0.92 * fade;
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(tail.x, tail.y);
    c.quadraticCurveTo(cx, cy, tip.x, tip.y);
    c.stroke();
    c.restore();
  }

  /** Supersonic Sonic Cone rings + multi-layer piercing beam. */
  _drawThrust(c, x0, y0, x1, y1, p, colors, index = 0) {
    const startP = 0.36 + index * 0.055;
    const t = clamp((p - startP) / 0.24);
    if (t <= 0 || p > 0.9) return;
    const fade = 1 - clamp((p - (startP + 0.18)) / 0.22);
    const e = easeOut(t);
    const x = lerp(x0, x1, e), y = lerp(y0, y1, e);
    const angle = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);

    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = fade;

    for (const [h, col, a] of [[24, colors[2], 0.35], [11, colors[1], 0.78], [4, colors[0], 1]]) {
      const grad = c.createLinearGradient(-len * 0.55, 0, 34, 0);
      grad.addColorStop(0, `${col}00`);
      grad.addColorStop(0.65, col);
      grad.addColorStop(1, '#ffffff');
      c.fillStyle = grad;
      c.globalAlpha = a * fade;
      c.beginPath();
      c.moveTo(-len * 0.55, -h * 0.45);
      c.lineTo(14, -h * 0.22);
      c.lineTo(36, 0);
      c.lineTo(14, h * 0.22);
      c.lineTo(-len * 0.55, h * 0.45);
      c.closePath();
      c.fill();
    }

    for (let k = 0; k < 3; k++) {
      const rx = -18 - k * 34 - e * 18;
      const ry = (22 + k * 16) * (0.5 + e * 0.7);
      c.strokeStyle = k === 0 ? colors[0] : colors[1];
      c.lineWidth = 2.8 - k * 0.6;
      c.globalAlpha = (0.85 - k * 0.2) * fade;
      c.beginPath();
      c.ellipse(rx, 0, ry * 0.28, ry, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }

  /** Heavy ground fracture shockwave + radial crack lines. */
  _drawImpact(c, x0, y0, x1, y1, p, colors, meta, seed = 1) {
    if (p >= 0.32 && p < 0.68) {
      this._drawSlash(c, x0, y0 - 24, x1, y1 + 16, p, colors, 0, 1);
    }
    const t = clamp((p - 0.56) / 0.36);
    if (t <= 0) return;
    const e = easeOut(t), fade = 1 - t;
    const rad = (this.width || 600) * (0.06 + 0.19 * e) * meta.intensity;

    c.save();
    c.translate(x1, y1 + 26);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++) {
      const r = rad * (1 - i * 0.28);
      c.strokeStyle = i === 0 ? colors[0] : colors[1];
      c.lineWidth = (5 - i * 2) * fade + 1;
      c.globalAlpha = (0.9 - i * 0.25) * fade;
      c.beginPath(); c.ellipse(0, 0, r, r * 0.36, 0, 0, Math.PI * 2); c.stroke();
    }
    c.strokeStyle = colors[0];
    c.lineWidth = 2.2;
    c.globalAlpha = 0.82 * fade;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + hash(seed + i) * 0.35;
      c.beginPath(); c.moveTo(0, 0);
      for (let s = 1; s <= 3; s++) {
        const d = rad * (s / 3) * (0.75 + hash(seed + i * 7 + s) * 0.35);
        const j = (hash(seed + i * 13 + s) - 0.5) * 14;
        c.lineTo(Math.cos(a) * d + j, Math.sin(a) * d * 0.38 + j * 0.4);
      }
      c.stroke();
    }
    c.restore();
  }

  /** Ranged / Arcane trajectory beam + unfolding impact magic circle + energy pillar. */
  _drawProjectile(c, x0, y0, x1, y1, p, colors, element, segment = 0) {
    const startP = 0.24 + segment * 0.07;
    const t = clamp((p - startP) / 0.38);
    if (t > 0 && p <= 0.74) {
      const e = easeInOut(t);
      const ctrlY = Math.min(y0, y1) - (segment % 2 === 0 ? 48 : -28);
      const mt = 1 - e;
      const x = mt * mt * x0 + 2 * mt * e * ((x0 + x1) * 0.5) + e * e * x1;
      const y = mt * mt * y0 + 2 * mt * e * ctrlY + e * e * y1;
      const tx = 2 * mt * ((x0 + x1) * 0.5 - x0) + 2 * e * (x1 - (x0 + x1) * 0.5);
      const ty = 2 * mt * (ctrlY - y0) + 2 * e * (y1 - ctrlY);
      const angle = Math.atan2(ty, tx);
      const size = 8 + (this.width || 600) * 0.013;

      c.save();
      c.translate(x, y); c.rotate(angle);
      c.globalCompositeOperation = 'lighter';
      const grad = c.createLinearGradient(-size * 5.2, 0, size * 1.4, 0);
      grad.addColorStop(0, `${colors[2]}00`);
      grad.addColorStop(0.55, colors[1]);
      grad.addColorStop(1, '#ffffff');
      c.fillStyle = grad;
      c.beginPath(); c.ellipse(-size * 1.6, 0, size * 4.2, size * 0.38, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(0, 0, size * 0.62, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    if (p >= 0.54) {
      const u = clamp((p - 0.54) / 0.42);
      const fade = 1 - u;
      const r = (this.width || 600) * (0.05 + 0.13 * easeOut(u));
      c.save();
      c.translate(x1, y1 + 32);
      c.scale(1, 0.36);
      this._drawActivationRing(c, 0, 0, r, u * 1.5, colors, fade);
      c.restore();
      if (element !== 'neutral') {
        c.save();
        c.globalCompositeOperation = 'lighter';
        const pw = r * 0.62 * (1 - u * 0.45);
        const pg = c.createLinearGradient(x1, y1 - r * 2.4, x1, y1 + 42);
        pg.addColorStop(0, `${colors[0]}00`);
        pg.addColorStop(0.45, `${colors[1]}aa`);
        pg.addColorStop(1, `${colors[0]}ee`);
        c.fillStyle = pg; c.globalAlpha = fade * 0.68;
        c.fillRect(x1 - pw / 2, y1 - r * 2.4, pw, r * 2.4 + 42);
        c.restore();
      }
    }
  }

  _drawElement(c, x, y, p, meta, seed = 1) {
    const colors = this.colors(meta.element), t = clamp((p - .58) / .38);
    if (t <= 0) return;
    const radius = (this.width || 600) * (.04 + .14 * easeOut(t)) * meta.intensity;
    const fade = 1 - t;
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';

    if (meta.element === 'fire') {
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 + hash(seed + i) * .4;
        const d = radius * (.22 + hash(seed + i * 3) * .82);
        const h = radius * (.4 + hash(seed + i * 7) * .65) * (1 - t * .4);
        c.fillStyle = i % 2 ? colors[1] : colors[0]; c.globalAlpha = fade * .88;
        c.beginPath(); c.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
        c.quadraticCurveTo(x + Math.cos(a - .2) * (d + h), y + Math.sin(a - .2) * (d + h), x + Math.cos(a + .2) * (d + h * .55), y + Math.sin(a + .2) * (d + h * .55));
        c.closePath(); c.fill();
      }
    } else if (meta.element === 'ice') {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + hash(seed + i) * .35;
        const d = radius * (.22 + hash(seed + i * 3) * .72), r = radius * .19;
        c.save(); c.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); c.rotate(a);
        c.fillStyle = i % 2 ? colors[1] : colors[0]; c.globalAlpha = fade * .92;
        c.beginPath(); c.moveTo(0, -r * 1.9); c.lineTo(r * .52, 0); c.lineTo(0, r * 1.9); c.lineTo(-r * .52, 0); c.closePath(); c.fill();
        c.restore();
      }
    } else if (meta.element === 'lightning') {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + hash(seed + i) * .45;
        c.strokeStyle = i % 2 ? colors[0] : colors[1]; c.lineWidth = (2.4 + meta.intensity) * fade + 0.8;
        c.globalAlpha = fade;
        c.beginPath(); c.moveTo(x, y);
        for (let k = 1; k <= 5; k++) {
          const q = k / 5, d = radius * q, jitter = (hash(seed + i * 11 + k) - .5) * radius * .26;
          c.lineTo(x + Math.cos(a) * d + jitter, y + Math.sin(a) * d + jitter);
        }
        c.stroke();
      }
    } else if (meta.element === 'dark' || meta.element === 'spirit') {
      for (let i = 0; i < 4; i++) {
        c.strokeStyle = i % 2 ? colors[2] : colors[0]; c.globalAlpha = .85 * fade; c.lineWidth = 2.2 + i;
        c.beginPath(); c.ellipse(x, y, radius * (.35 + i * .16), radius * (.18 + i * .08), t * 2.6 + i * .9, 0, Math.PI * 1.65); c.stroke();
      }
    } else if (meta.element === 'light') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + t * 0.5;
        const len = radius * (i % 2 === 0 ? 1.25 : 0.72);
        c.strokeStyle = i % 2 === 0 ? colors[0] : colors[1]; c.lineWidth = i % 2 === 0 ? 4 : 2;
        c.globalAlpha = fade * 0.9;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
      }
    } else {
      c.strokeStyle = colors[0]; c.globalAlpha = .72 * fade; c.lineWidth = 2.6;
      c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = colors[1]; c.globalAlpha = .5 * fade; c.lineWidth = 1.6;
      c.beginPath(); c.arc(x, y, radius * 0.65, 0, Math.PI * 2); c.stroke();
    }
    c.restore();
  }

  drawMapEffect(p, { cells = [], board = this.board, source = null, targets = [], meta = {}, label = '' } = {}) {
    const c = this.mapCtx, canvas = this.mapCanvas;
    if (!c || !canvas || !board) return;
    const color = this.colors(meta.element);
    const mapCells = [];
    for (const cell0 of cells || []) {
      const point = typeof cell0 === 'string' ? cell0.split(',').map(Number) : [cell0.列, cell0.行];
      const node = board.querySelector?.(`.tile[data-col="${point[0]}"][data-row="${point[1]}"]`);
      if (!node) continue;
      const raw = node.getAttribute?.('points');
      if (raw) {
        const points = raw.trim().split(/\s+/).map(pair => pair.split(',').map(Number)).filter(pair => pair.length === 2 && pair.every(Number.isFinite));
        if (points.length >= 3) mapCells.push(points);
      } else {
        const box = node.getBoundingClientRect?.();
        if (box) mapCells.push([[box.left, box.top], [box.right, box.top], [box.right, box.bottom], [box.left, box.bottom]]);
      }
    }
    const alpha = clamp(Math.sin(Math.PI * p) * .72 + .14);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const points of mapCells) {
      c.beginPath(); c.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
      c.closePath();
      c.fillStyle = `${color[1]}${Math.round(alpha * 56).toString(16).padStart(2, '0')}`;
      c.strokeStyle = `${color[0]}${Math.round(alpha * 220).toString(16).padStart(2, '0')}`;
      c.lineWidth = 1.6 + p * 1.4; c.fill(); c.stroke();
    }
    const worldCenter = unitRef => {
      const name = typeof unitRef === 'string' ? unitRef : (unitRef?.出场称呼 || unitRef?.name);
      const node = name && this.getUnitElement?.(name);
      if (!node) return null;
      const x = Number(node.dataset.worldX), y = Number(node.dataset.worldY);
      return Number.isFinite(x) && Number.isFinite(y) ? { x, y: y - 12 } : null;
    };
    const a = worldCenter(source), t = targets.map(worldCenter).filter(Boolean);
    if (a && t.length) {
      c.strokeStyle = `${color[1]}${Math.round(alpha * 190).toString(16).padStart(2, '0')}`;
      c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(a.x, a.y);
      for (const q of t) c.lineTo(q.x, q.y);
      c.stroke(); c.setLineDash([]);
    }
    if (label && p > .55) {
      c.font = '700 30px "Noto Sans SC", Georgia, serif'; c.textAlign = 'center'; c.fillStyle = color[0];
      c.shadowColor = color[1]; c.shadowBlur = 14; c.fillText(label, 1000, 220); c.shadowBlur = 0;
    }
    c.restore();

    // Tactical VFX is decorative only: preserve the map highlights when motion is reduced or no canvas is available.
    const prefersReducedMotion = this.reducedMotion || this.skip ||
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (!prefersReducedMotion && c && canvas) {
      const centerOf = cell => {
        if (typeof cell === 'string' && !/^\s*-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?\s*$/.test(cell)) {
          return worldCenter(cell);
        }
        if (cell && typeof cell === 'object' && (cell.出场称呼 || cell.name)) {
          const unitPoint = worldCenter(cell);
          if (unitPoint) return unitPoint;
        }
        const pt = typeof cell === 'string'
          ? cell.split(',').map(Number)
          : [cell?.列 ?? cell?.col ?? cell?.位置?.列, cell?.行 ?? cell?.row ?? cell?.位置?.行];
        if (!pt.every(Number.isFinite)) return null;
        const el = board.querySelector?.(`.tile[data-col="${pt[0]}"][data-row="${pt[1]}"]`);
        if (!el?.getBoundingClientRect || !canvas.getBoundingClientRect) return null;
        const r = el.getBoundingClientRect(), br = canvas.getBoundingClientRect();
        return { x: r.left - br.left + r.width / 2, y: r.top - br.top + r.height / 2 };
      };
      const vfxOrigin = source ? centerOf(source) : null;
      const vfxTargets = (targets?.length ? targets : cells || []).map(centerOf).filter(Boolean);
      const rawSkill = meta?.raw || {};
      const rawEffects = Array.isArray(rawSkill.效果) ? rawSkill.效果 : [];
      const effectText = rawEffects.map(effect => [
        effect?.类型, effect?.伤害类型, effect?.元素, effect?.状态?.名称,
        effect?.状态名称, effect?.效果, effect?.说明
      ].filter(Boolean).join(' ')).join(' ');
      const vfxMeta = {
        ...meta,
        // A neutral skill inherits a detectable character affinity when one is available.
        element: meta?.element && meta.element !== 'neutral'
          ? meta.element
          : (rawSkill?.元素 || rawSkill?.属性 || source?.element || source?.属性 || source?.magicElement || ''),
        label,
        skillName: meta?.name || rawSkill?.名称 || '',
        用途: rawSkill?.用途 || meta?.用途 || '',
        effect: [meta?.effect || '', effectText].filter(Boolean).join(' '),
        tags: [
          ...(Array.isArray(rawSkill?.属性标签) ? rawSkill.属性标签 : []),
          ...(Array.isArray(rawSkill?.tags) ? rawSkill.tags : []),
          ...(Array.isArray(source?.属性标签) ? source.属性标签 : []),
          ...(Array.isArray(source?.tags) ? source.tags : [])
        ],
        vfxKind: rawSkill?.vfxKind || rawSkill?.kind || meta?.vfxKind
      };
      drawTacticalVfx(c, p, { origin: vfxOrigin, targets: vfxTargets, meta: vfxMeta, source, atlas: this.effectAtlas });
    }
  }

  drawDuel(p, opts = {}) {
    const c = this.ctx; if (!c) return;
    const w = this.width || 600, h = this.height || 360;
    const meta = opts.meta || parseSkillMetadata(opts.skill || {}, opts.source || {});
    const colors = this.colors(meta.element);
    const x0 = w * .26, y0 = h * .56, x1 = w * .73, y1 = h * .48;
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    const dt = this._lastFrameMs ? clamp((now - this._lastFrameMs) / 1000, 0.004, 0.04) : 0.016;
    this._lastFrameMs = now;

    c.clearRect(0, 0, w, h);
    if (meta.atlasGroup && this.atlas) {
      const frame = Math.floor(clamp(p) * 12);
      this.atlas.drawFrame(c, meta.atlasGroup, frame, (x0 + x1) / 2, (y0 + y1) / 2, Math.min(w, h) * .6, Math.min(w, h) * .6, { colors, alpha: clamp(1 - Math.abs(p - .62) * 1.4) });
    }

    const charge = clamp(p / .42), impact = clamp((p - .58) / .16), after = clamp((p - .72) / .28);

    if (p < .56) {
      const ringR = Math.min(w, h) * (0.08 + 0.12 * easeOut(charge));
      const alpha = p < .42 ? charge : 1 - clamp((p - .42) / .14);
      this._drawActivationRing(c, x0, y0, ringR, p, colors, alpha);
    }

    for (let i = 0; i < meta.segments; i++) {
      if (meta.weapon === 'slash') this._drawSlash(c, x0, y0, x1, y1, p, colors, i, meta.segments);
      else if (meta.weapon === 'thrust') this._drawThrust(c, x0, y0, x1, y1, p, colors, i);
      else if (meta.weapon === 'impact') this._drawImpact(c, x0, y0, x1, y1, p, colors, meta, (opts.seed || 1) + i * 7);
      else this._drawProjectile(c, x0, y0, x1, y1, p, colors, meta.element, i);
    }

    if (p >= .58) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const radius = 16 + easeOut(impact) * Math.min(w, h) * (.26 + meta.intensity * .09);
      c.strokeStyle = colors[0];
      c.globalAlpha = clamp(1 - impact);
      c.lineWidth = 2.5 + meta.intensity * 3.2;
      c.beginPath(); c.arc(x1, y1, radius, 0, Math.PI * 2); c.stroke();
      c.restore();
      this._drawElement(c, x1, y1, p, meta, opts.seed || 1);
    }

    if (!this.reducedMotion && !this.skip) {
      this.pool.step(dt * this.speed);
      this.pool.draw(c);
    }

    if (p >= .6 && p < .71) {
      c.save();
      c.fillStyle = `rgba(255,255,255,${(1 - impact) * (meta.critical ? .32 : .20)})`;
      c.fillRect(0, 0, w, h);
      c.restore();
    }

    if (p >= .58 && p < .96) {
      c.save();
      c.font = `700 ${Math.max(16, Math.min(32, w * .044))}px "Noto Sans SC", Georgia, serif`;
      c.textAlign = 'center'; c.fillStyle = colors[0]; c.shadowColor = colors[1]; c.shadowBlur = 18;
      c.fillText(meta.name, w / 2, h * (.20 - after * .03));
      c.shadowBlur = 0;
      if (meta.critical) { c.font = '800 13px "JetBrains Mono", ui-monospace, monospace'; c.fillStyle = '#ffe394'; c.fillText('CRITICAL · 暴击', w / 2, h * .26); }
      else if (meta.criticalRate > 0) { c.font = '700 11px "JetBrains Mono", ui-monospace, monospace'; c.fillText(`暴击率 ${Math.round(meta.criticalRate * 100)}%`, w / 2, h * .26); }
      if (meta.control) { c.font = '700 11px system-ui'; c.fillText('控制', w / 2, h * .30); }
      c.restore();
    }
    if (meta.segments > 1 && p > .46 && p < .88) {
      c.save();
      c.font = '700 13px "JetBrains Mono", ui-monospace, monospace'; c.fillStyle = colors[0]; c.textAlign = 'center';
      c.fillText(`${Math.min(meta.segments, Math.floor((p - .46) / .36 * meta.segments) + 1)} / ${meta.segments} HIT`, w / 2, h * .86);
      c.restore();
    }
  }

  _buildEyeCrop(record, label) {
    const width = Number(record?.width) || 1, height = Number(record?.height) || 1;
    const holder = document.createElement('span'); holder.className = 'cutin-half';
    if (record?.src) {
      const region = record.eye || [.18, .22, .64, .12];
      const crop = this._cropper?.cropSvg || this._cropper;
      if (typeof crop === 'function') {
        holder.innerHTML = crop({ src: record.src, sourceWidth: width, sourceHeight: height, region,
          label: `${label}眼部 Cut-in`, className: 'portrait-crop', fit: 'meet' });
      } else {
        const img = document.createElement('img'); img.src = record.src; img.alt = `${label}眼部`; holder.append(img);
      }
    }
    return holder;
  }

  showDuel({ source, target, targets = null, sourcePortrait = null, targetPortrait = null, targetPortraits = [], meta = {} } = {}) {
    if (!this.duelStage || typeof document === 'undefined') return;
    const root = this.duelStage;
    root.hidden = false;
    this.resize();
    root.classList.remove('hit', 'shake', 'self', 'lifted', 'from-map', 'to-map', 'zoom-punch', 'hitstop-chroma');
    root.classList.add('enter');
    root.dataset.faction = source?.阵营 === '敌方' ? 'enemy' : 'ally';
    const actorBox = root.querySelector('#duelActor');
    const targetsBox = root.querySelector('#duelTargets');
    const eyes = root.querySelector('#eyes');
    const title = root.querySelector('#duelName');
    const actorName = root.querySelector('#duelActorName');
    const slash = root.querySelector('#slash');
    const bg = root.querySelector('.duel-bg');
    if (bg && this.sceneBackground && !bg.src) bg.src = this.sceneBackground;

    if (actorBox) {
      actorBox.classList.remove('lunge');
      actorBox.innerHTML = '';
      const img = document.createElement('img');
      img.alt = source?.出场称呼 || '发起方';
      if (sourcePortrait?.src) img.src = sourcePortrait.src;
      img.onerror = () => { img.style.visibility = 'hidden'; };
      actorBox.append(img);
    }

    const allTargets = Array.isArray(targets) && targets.length ? targets : target ? [target] : [];
    if (targetsBox) {
      targetsBox.classList.remove('hurt');
      targetsBox.innerHTML = '';
      targetsBox.classList.toggle('many', allTargets.length > 2);
      allTargets.forEach((unit, i) => {
        const rec = targetPortraits[i] || targetPortrait || null;
        const box = document.createElement('div');
        box.className = `duel-target-slot duel-unit ${unit?.阵营 === '己方' ? 'ally' : 'enemy'} ${livingUnit(unit) ? (meta.healing ? '' : 'damaged') : 'ko'}`;
        const img = document.createElement('img');
        img.alt = unit?.出场称呼 || '目标方';
        if (rec?.src) img.src = rec.src;
        img.onerror = () => { img.style.visibility = 'hidden'; };

        const max = Math.max(1, Number(unit?.当前数值?.最大生命 || unit?.常态数值?.最大生命 || 1));
        const cur = Math.max(0, Number(unit?.当前资源?.生命) || 0);
        const pct = clamp(cur / max * 100, 0, 100);
        const hp = document.createElement('div'); hp.className = 'duel-health';
        const nameRow = document.createElement('div'); nameRow.className = 'duel-target-name';
        nameRow.innerHTML = `<span>${unit?.出场称呼 || '目标'}</span><span>${Math.round(cur)} / ${Math.round(max)}</span>`;
        const barWrap = document.createElement('div'); barWrap.className = 'gauge-bar';
        const trail = document.createElement('span'); trail.className = 'gauge-trail'; trail.style.width = `${Math.min(100, pct + 18).toFixed(1)}%`;
        const bar = document.createElement('i'); bar.style.width = `${pct.toFixed(1)}%`;
        barWrap.append(trail, bar);
        hp.append(nameRow, barWrap);
        box.append(img, hp);
        targetsBox.append(box);
        globalThis.requestAnimationFrame?.(() => { trail.style.width = `${pct.toFixed(1)}%`; });
      });
    }

    if (eyes) {
      eyes.innerHTML = '';
      eyes.classList.toggle('dual', !!target);
      eyes.append(this._buildEyeCrop(sourcePortrait, source?.出场称呼 || '发起方'));
      if (target) eyes.append(this._buildEyeCrop(targetPortrait || targetPortraits[0], target?.出场称呼 || '目标方'));
    }
    if (title) title.textContent = meta.name || '交锋';
    if (actorName) actorName.textContent = source?.出场称呼 || '发起方';
    if (slash) {
      slash.classList.remove('in');
      void slash.offsetWidth;
      slash.classList.add('in');
    }
    root.setAttribute('aria-label', `${source?.出场称呼 || '发起方'} 对 ${allTargets.map(u => u?.出场称呼).join('、') || '目标'}：${meta.name || '技能演出'}`);
    const floats = root.querySelector('#duelFloats');
    if (floats) floats.innerHTML = '';
    const results = root.querySelector('#duelResults');
    if (results) results.innerHTML = '';
    globalThis.requestAnimationFrame?.(() => {
      root.classList.remove('from-map');
      actorBox?.classList.add('lunge');
    });
  }

  hideDuel() {
    if (!this.duelStage) return;
    const root = this.duelStage;
    root.hidden = true;
    delete root.dataset.faction;
    root.classList.remove('enter', 'hit', 'shake', 'self', 'lifted', 'lift-in', 'lift-out', 'from-map', 'to-map', 'zoom-punch', 'hitstop-chroma');
    root.querySelector('#slash')?.classList.remove('in');
    root.querySelector('#duelActor')?.classList.remove('lunge');
    root.querySelector('#duelTargets')?.classList.remove('hurt');
    for (const selector of ['#duelActor', '#duelTargets', '#eyes', '#duelFloats', '#duelResults']) {
      const node = root.querySelector(selector);
      if (node) node.innerHTML = '';
    }
    const canvas = root.querySelector('#effects');
    const ctx = canvas?.getContext?.('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    this.pool.clear();
  }

  _hitFeedback(p, { target, source, targetNode, meta, intensity = 1, tier = '轻', healing = false } = {}) {
    if (!targetNode) return;
    const art = targetNode.querySelector('.figure-art');
    const image = targetNode.querySelector('.figure-art img');
    if (healing) {
      if (art) art.style.transform = '';
      if (image) image.style.filter = '';
      targetNode.classList.remove('hurt');
      return;
    }
    const hit = clamp((p - .6) / .28);
    const tiers = { 轻: .035, 中: .06, 重: .095, 极重: .13 };
    const amount = (tiers[tier] || tiers.轻) * intensity;
    const direction = source?.位置?.列 <= target?.位置?.列 ? 1 : -1;
    const displacement = amount * (1 - hit) * 115;
    if (art) art.style.transform = `translateX(${direction * displacement}px) rotate(${direction * (1 - hit) * amount * 22}deg)`;
    if (image) {
      const flash = p >= .6 && p <= .69 ? 1 : 0;
      image.style.filter = flash ? `brightness(0) invert(1) drop-shadow(0 0 8px ${this.colors(meta.element)[1]})` : '';
    }
    targetNode.classList.toggle('hurt', p >= .6 && p < .94);
  }

  _shake(tier = '轻', duration = 600) {
    if (!this.boardWrap || tier === '无' || tier === '治疗') return;
    const klass = tier === '极重' ? 'xfx-shake-extreme' : ['重', '中'].includes(tier) ? 'xfx-shake' : 'xfx-shake-lite';
    this.boardWrap.classList.remove('xfx-shake-lite', 'xfx-shake', 'xfx-shake-extreme');
    void this.boardWrap.offsetWidth;
    this.boardWrap.classList.add(klass);
    this.boardWrap.style.setProperty('--rpg-shake-duration', `${Math.max(120, duration)}ms`);
    const done = () => this.boardWrap?.classList.remove(klass);
    this._shakeDone = done;
    setTimeout(done, Math.max(120, duration) + 40);
  }

  _floatLabels({ damageEvents = [], state = null } = {}) {
    if (!this.mapFloats || typeof document === 'undefined') return;
    for (const event of damageEvents) {
      const unit = state?.单位?.find(u => u.出场称呼 === event.目标);
      const node = unit && this.getUnitElement?.(unit.出场称呼);
      const float = document.createElement('span');
      const heal = event.类型 === '恢复';
      const crit = event.暴击 === '是' || event.暴击 === true;
      const isStatus = event.类型 === '状态施加';
      float.className = `float-num map-float ${heal ? 'heal gain' : crit ? 'crit beat' : isStatus ? 'status' : ''}`.trim();
      const amount = Math.round(Number(event.数值 ?? event.生命损失 ?? event.护盾损失 ?? 0));
      float.textContent = isStatus ? (event.状态名称 || '状态') : `${heal ? '+' : '−'}${amount}`;
      const worldX = Number(node?.dataset?.worldX);
      const worldY = Number(node?.dataset?.worldY);
      if (Number.isFinite(worldX) && Number.isFinite(worldY)) {
        float.style.left = `${worldX}px`;
        float.style.top = `${worldY - (node.offsetHeight || 180) * .72}px`;
      } else {
        const rect = node?.getBoundingClientRect?.(), box = this.mapFloats.getBoundingClientRect();
        float.style.left = `${rect ? (rect.left - box.left) / Math.max(.1, this.cameraScale || 1) + rect.width / 2 : 1000}px`;
        float.style.top = `${rect ? (rect.top - box.top) / Math.max(.1, this.cameraScale || 1) : 520}px`;
      }
      this.mapFloats.append(float);
      setTimeout(() => float.remove(), 1250);
    }
  }

  _showDuelFeedback(damageEvents = [], targets = []) {
    if (!this.duelStage || typeof document === 'undefined') return;
    const floats = this.duelStage.querySelector('#duelFloats');
    const results = this.duelStage.querySelector('#duelResults');
    if (!floats || !results) return;
    const summaries = new Map();
    for (const event of damageEvents) {
      if (!event?.目标) continue;
      const name = String(event.目标);
      const row = summaries.get(name) || { name, hp: 0, shield: 0, healed: 0, damage: false, recovery: false, critical: false, notes: [] };
      if (event.类型 === '伤害') {
        row.damage = true;
        row.hp += Number(event.生命损失 ?? event.数值) || 0;
        row.shield += Number(event.护盾损失) || 0;
        row.critical ||= event.暴击 === '是' || event.暴击 === true;
      } else if (event.类型 === '恢复') {
        row.recovery = true;
        if (event.资源 && event.资源 !== '生命') row.notes.push(`${event.资源} +${Math.round(Number(event.数值) || 0)}`);
        else row.healed += Number(event.数值 ?? event.实际恢复) || 0;
      } else row.notes.push(event.状态名称 || event.类型);
      summaries.set(name, row);
    }
    let index = 0;
    for (const row of summaries.values()) {
      const target = targets.find(t => t.出场称呼 === row.name);
      const parts = [];
      if (row.damage) parts.push(`生命 −${Math.round(row.hp)}`);
      if (row.shield) parts.push(`护盾 −${Math.round(row.shield)}`);
      if (row.healed) parts.push(`生命 +${Math.round(row.healed)}`);
      if (row.critical) parts.push('暴击');
      parts.push(...new Set(row.notes));
      if (!parts.length) continue;
      const chip = document.createElement('div');
      chip.className = `result-chip${target?.阵营 === '己方' ? ' friendly' : ''}${row.critical ? ' critical' : ''}`;
      const name = document.createElement('strong'); name.textContent = row.name;
      const info = document.createElement('small'); info.className = 'result-value'; info.textContent = parts.join(' · ');
      chip.append(name, info); results.append(chip);
      if (index < 3 && (row.damage || row.healed)) {
        const number = document.createElement('span');
        number.className = `float-num duel-number${row.critical ? ' crit critical' : ''}${!row.damage && row.healed ? ' heal' : ''}`;
        number.style.left = `${summaries.size === 1 ? 72 : 50 + index * 15}%`;
        number.style.top = `${38 + index * 9}%`;
        number.textContent = row.damage ? `−${Math.round(row.hp + row.shield)}` : `+${Math.round(row.healed)}`;
        floats.append(number); index++;
      }
    }
  }

  async playSkill({
    skill = {}, source = null, targets = [], sourcePortrait = null, targetPortraits = [],
    board = this.board, cells = [], damageEvents = [], state = null, tier = null, seed = 1,
    transition = null
  } = {}) {
    const meta = parseSkillMetadata(skill, source || {});
    const target = targets[0] || null;
    const damage = damageEvents.find(e => e.类型 === '伤害');
    const healing = damageEvents.some(e => e.类型 === '恢复');
    meta.healing = healing;
    const hitTier = tier || (meta.critical ? '重' : meta.intensity > 1.3 ? '中' : '轻');
    const baseDuration = (meta.segments > 1 ? 920 : 780) / this.speed;
    const automatic = !source || source.操控 !== '是';
    const timelineOptions = { speed: this.speed, automatic, skip: this.skip, reducedMotion: this.reducedMotion, fire: meta.element === 'fire' };
    const timelineTotal = hitTimeline(baseDuration + 10000, baseDuration, healing ? '轻' : hitTier, timelineOptions).total;

    if (meta.atlasGroup && this.atlas?.ensureGroup) {
      try { await this.atlas.ensureGroup(meta.atlasGroup); } catch { /* procedural fallback */ }
    }
    this.pool.clear();
    this._lastFrameMs = 0;
    this.showDuel({ source, target, targets, sourcePortrait, targetPortrait: targetPortraits[0], targetPortraits, meta });
    const opts = { meta, source, target, seed, label: damage ? `−${Math.round(damage.生命损失 || 0)}` : meta.name };

    if (this.reducedMotion || this.skip || !this.ctx) {
      this.drawDuel(1, opts);
      this.drawMapEffect(1, { cells, board, source, targets, meta, label: opts.label });
      this._hitFeedback(1, { target, source, targetNode: this.getUnitElement?.(target?.出场称呼), meta, intensity: meta.intensity, tier: hitTier, healing });
      this._floatLabels({ damageEvents, state });
      this.mapCtx?.clearRect(0, 0, this.width || 1, this.height || 1);
      this.hideDuel();
      return;
    }

    if (transition?.enter) await transition.enter();
    const start = performance.now();
    const game = this.board?.closest?.('.game');
    const colors = this.colors(meta.element);
    let shaken = false;

    await new Promise(resolve => {
      const tick = now => {
        const timeline = hitTimeline(now - start, baseDuration, healing ? '轻' : hitTier, timelineOptions);
        const p = timeline.p;
        if (!shaken && p >= .6) {
          shaken = true;
          this._showDuelFeedback(damageEvents,targets);
          this._shake(healing ? '治疗' : hitTier, Math.max(100, timelineTotal * .28));
          const w = this.width || 600, h = this.height || 360;
          this.pool.burst(w * .73, h * .48, meta.critical ? 58 : 34, colors, {
            speedMin: 120, speedMax: meta.critical ? 520 : 380,
            gravity: meta.element === 'fire' ? -120 : 220,
            sizeMin: 3, sizeMax: meta.critical ? 10 : 7,
            shape: meta.element === 'ice' ? 'shard' : 'spark',
            seed: seed + 17
          });
          if (!healing) {
            this.duelStage?.classList.add('zoom-punch');
            this.duelStage?.querySelector('#duelTargets')?.classList.add('hurt');
            if (meta.critical || hitTier === '重' || hitTier === '极重') {
              game?.classList.add('hitstop-flash');
              this.duelStage?.classList.add('hitstop-chroma');
              setTimeout(() => {
                game?.classList.remove('hitstop-flash');
                this.duelStage?.classList.remove('hitstop-chroma');
              }, 160);
            }
          }
        }
        this.duelStage?.classList.toggle('hit', p >= .6);
        this.drawDuel(p, opts);
        this.drawMapEffect(p, { cells, board, source, targets, meta, label: opts.label });
        this._hitFeedback(p, { target, source, targetNode: this.getUnitElement?.(target?.出场称呼), meta, intensity: meta.intensity, tier: hitTier, healing, hold: timeline.hold });
        if (p < 1 && !this.skip) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });

    this._floatLabels({ damageEvents, state });
    if (transition?.exit) await transition.exit();
    this.hideDuel();
    this.ctx?.clearRect(0, 0, this.width || 1, this.height || 1);
    this.mapCtx?.clearRect(0, 0, this.mapCanvas?.width || 1, this.mapCanvas?.height || 1);

    const defeated = targets.filter(u => u && !livingUnit(u));
    if (defeated.length && !this.skip && !this.reducedMotion) {
      await Promise.all(defeated.map(u => this.playPolygonShatter(u)));
    }
  }

  play({ element = 'neutral', intensity = 1, seed = 1, label = '命中', group = null, base = '' } = {}) {
    const meta = { name: label, weapon: 'arcane', element: normalizeElement(element), shape: 'single', segments: 1, critical: false, control: false, intensity, atlasGroup: group };
    return this.playSkill({ skill: { 名称: label, 效果: [{ 类型: '造成伤害', 元素: element, 段数: 1 }] }, source: null, targets: [], cells: [], seed, tier: intensity > 1.5 ? '重' : '轻', meta, base });
  }

  destroy() {
    this.ro?.disconnect?.();
    if (!this.ro) globalThis.removeEventListener?.('resize', this._resize);
    this._shakeDone?.();
    this.pool.clear();
    this.shatterPool.clear();
    this.ctx?.clearRect(0, 0, this.width || 1, this.height || 1);
    this.mapCtx?.clearRect(0, 0, this.mapCanvas?.width || 1, this.mapCanvas?.height || 1);
    this.hideDuel();
  }
}

export default StageRenderer;


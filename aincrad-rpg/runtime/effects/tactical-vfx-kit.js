/**
 * AINCRAD Tactical VFX Kit — 4 Core Archetypes (melee / ranged / buff / debuff)
 * Pure Canvas 2D, deterministic by progress p ∈ [0, 1]. The base drawing has zero external
 * asset dependency; an optional EffectAtlas may layer painted sprites on top when available.
 * This module stays import-free so it can be inlined into a single script bundle.
 */

/** 特效贴图分类：决定回退到哪一组贴图（melee / ranged / hit / buff-debuff / monster）。 */
export function resolveEffectCategory(meta = {}) {
  const usage = String(meta.用途 || meta.vfxKind || meta.kind || '').trim();
  if (/减益|削弱|debuff|侵蚀/i.test(usage)) return 'buff-debuff';
  if (/增幅|强化|增益|buff|治疗|恢复/i.test(usage)) return 'buff-debuff';
  if (/暴击|斩杀|处决/i.test(usage)) return 'hit';
  if (/召唤|怪物|魔物/i.test(usage)) return 'monster';
  if (usage === 'ranged' || /远程|射|投|矢|弓|枪弹/i.test(usage)) return 'ranged';
  if (usage === 'melee' || /近战|斩|刺|砍|拳|爪/i.test(usage)) return 'melee';
  const range = Number(meta.射程 ?? meta.range);
  if (Number.isFinite(range) && range >= 3) return 'ranged';
  return 'melee';
}

export const ELEMENT_PALETTE = {
  fire:      ['#fff6d6', '#ff9b42', '#d62828'],
  ice:       ['#f2ffff', '#8ce4ff', '#2e72bd'],
  lightning: ['#fffee8', '#c6b8ff', '#5270e0'],
  dark:      ['#f4e8ff', '#a876e8', '#2e1d5c'],
  light:     ['#fffce8', '#ffe285', '#c4962c'],
  wind:      ['#effff9', '#8cecc6', '#338c82'],
  water:     ['#eaf9ff', '#74ccfa', '#2d68a8'],
  earth:     ['#fff2dc', '#daa464', '#754d2b'],
  blood:     ['#ffe8ec', '#e84362', '#751830'],
  spirit:    ['#f7edff', '#c9a2f5', '#6e4da8'],
  wood:      ['#f0ffe8', '#8ad676', '#346b3e'],
  neutral:   ['#ffffff', '#8ee6ff', '#3a789e']
};

const CN_ELEMENT_MAP = {
  火: 'fire', 炎: 'fire', 焰: 'fire', 熔: 'fire',
  冰: 'ice', 霜: 'ice', 雪: 'ice', 寒: 'ice',
  雷: 'lightning', 电: 'lightning', 霆: 'lightning',
  暗: 'dark', 影: 'dark', 夜: 'dark', 渊: 'dark',
  光: 'light', 圣: 'light', 辉: 'light', 耀: 'light',
  风: 'wind', 岚: 'wind', 疾: 'wind',
  水: 'water', 潮: 'water', 泉: 'water',
  土: 'earth', 岩: 'earth', 石: 'earth', 砂: 'earth',
  血: 'blood', 绯: 'blood', 猩: 'blood',
  灵: 'spirit', 星: 'spirit', 魂: 'spirit', 音: 'spirit',
  木: 'wood', 藤: 'wood', 毒: 'wood', 草: 'wood'
};

/** 按技能/角色属性解析三段配色 [高光核, 主辉光, 外暗边] */
export function resolveVfxPalette(meta = {}, source = null) {
  const raw = String(
    meta.element || meta.属性 || source?.element || source?.属性 || source?.magicElement || ''
  ).trim().toLowerCase();

  if (ELEMENT_PALETTE[raw]) return ELEMENT_PALETTE[raw];

  const probe = `${raw} ${meta.label || ''} ${meta.skillName || ''} ${(meta.tags || []).join(' ')} ${source?.name || ''}`;
  for (const [cn, key] of Object.entries(CN_ELEMENT_MAP)) {
    if (probe.includes(cn)) return ELEMENT_PALETTE[key];
  }
  return ELEMENT_PALETTE.neutral;
}

/** 自动归类到 4 套特效之一：melee | ranged | buff | debuff */
export function resolveVfxKind(meta = {}) {
  const explicit = String(meta.vfxKind || meta.kind || '').toLowerCase();
  if (['melee', 'ranged', 'buff', 'debuff'].includes(explicit)) return explicit;

  const text = `${meta.用途 || ''} ${meta.label || ''} ${meta.effect || ''} ${(meta.tags || []).join(' ')}`;
  if (/减益|削弱|破甲|虚弱|中毒|灼烧|冻结|眩晕|诅咒|封印|减速|debuff|curse/i.test(text)) return 'debuff';
  if (/强化|增幅|防护|护盾|治疗|回复|鼓舞|祝福|净化|buff|heal|shield|support/i.test(text)) return 'buff';
  if (Number(meta.range || meta.射程 || 1) >= 2 || /远程|射击|魔导|法术|弹道|箭|投掷|ranged|magic/i.test(text)) return 'ranged';
  return 'melee';
}

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeInOut = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

function drawDiamond(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.65, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.65, y);
  ctx.closePath();
}

/** ① 近战：SAO 双层新月光弧 + 十字星芒 + 切线火花 */
function drawMelee(ctx, p, origin, target, [core, mid, outer], scale = 1) {
  const angle = origin ? Math.atan2(target.y - origin.y, target.x - origin.x) : -Math.PI * 0.25;
  const r = 44 * scale;
  const sweep = easeOut(clamp(p / 0.58));
  const fade = p < 0.55 ? 1 : 1 - easeOut((p - 0.55) / 0.45);
  const startA = angle - 1.35 + sweep * 0.35;
  const endA = angle - 1.35 + sweep * 2.55;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 外辉光弧 + 内高光剑气弧
  for (const [w, col, a] of [[14 * scale, outer, 0.42], [7 * scale, mid, 0.85], [2.6 * scale, core, 0.98]]) {
    ctx.beginPath();
    ctx.arc(target.x, target.y, r, startA, endA);
    ctx.strokeStyle = col;
    ctx.lineWidth = w * (0.45 + 0.55 * fade);
    ctx.lineCap = 'round';
    ctx.globalAlpha = a * fade;
    ctx.stroke();
  }

  // 命中十字星芒与冲击环（p >= 0.22 爆发）
  if (p >= 0.22) {
    const ip = clamp((p - 0.22) / 0.78);
    const ifx = 1 - easeOut(ip);
    const ray = (26 + 22 * easeOut(ip)) * scale;

    ctx.globalAlpha = 0.88 * ifx;
    ctx.strokeStyle = core;
    ctx.lineWidth = 2.2 * scale;
    for (const rot of [angle, angle + Math.PI / 2]) {
      ctx.beginPath();
      ctx.moveTo(target.x - Math.cos(rot) * ray, target.y - Math.sin(rot) * ray);
      ctx.lineTo(target.x + Math.cos(rot) * ray, target.y + Math.sin(rot) * ray);
      ctx.stroke();
    }

    // 切线飞散的 8 枚火花
    for (let i = 0; i < 8; i++) {
      const a = angle + (i - 3.5) * 0.42;
      const dist = (10 + (34 + (i % 3) * 14) * easeOut(ip)) * scale;
      const sx = target.x + Math.cos(a) * dist;
      const sy = target.y + Math.sin(a) * dist;
      ctx.fillStyle = i % 2 ? core : mid;
      ctx.globalAlpha = 0.9 * ifx;
      drawDiamond(ctx, sx, sy, (4.2 - 2.4 * ip) * scale);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** ② 远程：蓄力光环 + 高速流光弹道 + 落点环形扩散 */
function drawRanged(ctx, p, origin, target, [core, mid, outer], scale = 1) {
  const from = origin || { x: target.x - 140 * scale, y: target.y - 60 * scale };
  const dx = target.x - from.x, dy = target.y - from.y;
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 起手蓄力环（0 ~ 0.35）
  if (p < 0.38) {
    const cp = clamp(p / 0.38);
    ctx.globalAlpha = (1 - cp) * 0.75;
    ctx.strokeStyle = mid;
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(from.x, from.y, (8 + 20 * easeOut(cp)) * scale, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 弹道飞行段（0.08 ~ 0.62）
  if (p >= 0.08 && p <= 0.68) {
    const fp = clamp((p - 0.08) / 0.54);
    const head = easeInOut(fp);
    const tail = clamp(head - 0.28, 0, 1);
    const hx = from.x + dx * head, hy = from.y + dy * head;
    const tx = from.x + dx * tail, ty = from.y + dy * tail;

    const grad = ctx.createLinearGradient(tx, ty, hx, hy);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.55, outer);
    grad.addColorStop(0.88, mid);
    grad.addColorStop(1, core);

    ctx.strokeStyle = grad;
    ctx.lineCap = 'round';
    ctx.lineWidth = 9 * scale;
    ctx.globalAlpha = 0.45;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();

    ctx.lineWidth = 3.2 * scale;
    ctx.globalAlpha = 0.96;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();

    // 弹头菱光
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = core;
    drawDiamond(ctx, 0, 0, 7 * scale);
    ctx.fill();
    ctx.restore();
  }

  // 落点扩散冲击波（0.56 ~ 1.0）
  if (p >= 0.56) {
    const bp = clamp((p - 0.56) / 0.44);
    const fade = 1 - easeOut(bp);
    const ringR = (10 + 44 * easeOut(bp)) * scale;

    ctx.globalAlpha = 0.8 * fade;
    ctx.strokeStyle = mid;
    ctx.lineWidth = 3.5 * fade * scale;
    ctx.beginPath();
    ctx.ellipse(target.x, target.y, ringR, ringR * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + bp * 0.5;
      const sx = target.x + Math.cos(a) * ringR * 0.85;
      const sy = target.y + Math.sin(a) * ringR * 0.48;
      ctx.fillStyle = i % 2 ? core : mid;
      ctx.globalAlpha = 0.9 * fade;
      drawDiamond(ctx, sx, sy, 4 * fade * scale);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** ③ 增幅：脚底双环全息阵 + 上升光柱 + 浮升结晶 */
function drawBuff(ctx, p, _origin, target, [core, mid, outer], scale = 1) {
  const fade = p < 0.2 ? p / 0.2 : (p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1);
  const r = (24 + 10 * easeOut(p)) * scale;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 脚底全息椭圆法阵（内外双环）
  ctx.globalAlpha = 0.78 * fade;
  ctx.strokeStyle = mid;
  ctx.lineWidth = 2.2 * scale;
  ctx.beginPath();
  ctx.ellipse(target.x, target.y + 8 * scale, r, r * 0.48, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = core;
  ctx.lineWidth = 1.2 * scale;
  ctx.setLineDash([6 * scale, 5 * scale]);
  ctx.beginPath();
  ctx.ellipse(target.x, target.y + 8 * scale, r * 0.72, r * 0.34, 0, p * 3, p * 3 + Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 半透明上升光柱
  const colH = (58 + 26 * easeOut(p)) * scale;
  const grad = ctx.createLinearGradient(target.x, target.y + 10 * scale, target.x, target.y - colH);
  grad.addColorStop(0, outer);
  grad.addColorStop(0.55, mid);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.26 * fade;
  ctx.fillStyle = grad;
  ctx.fillRect(target.x - r * 0.58, target.y - colH, r * 1.16, colH + 10 * scale);

  // 10 枚向上浮升的结晶微粒
  for (let i = 0; i < 10; i++) {
    const phase = (p * 1.35 + i * 0.13) % 1;
    const ox = Math.sin(i * 2.3 + p * 2.4) * r * 0.68;
    const oy = 10 * scale - phase * colH;
    ctx.globalAlpha = Math.sin(Math.PI * phase) * 0.92 * fade;
    ctx.fillStyle = i % 2 ? core : mid;
    drawDiamond(ctx, target.x + ox, target.y + oy, (3.6 - phase * 1.5) * scale);
    ctx.fill();
  }
  ctx.restore();
}

/** ④ 减益：下压收缩菱形锁定 + 反相坍缩环 + 下坠碎晶 */
function drawDebuff(ctx, p, _origin, target, [core, mid, outer], scale = 1) {
  const fade = p < 0.18 ? p / 0.18 : (p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1);
  const shrink = 1 - 0.42 * easeOut(p);
  const r = 38 * shrink * scale;

  ctx.save();
  // 底层暗压晕影（制造沉重侵蚀感）
  ctx.globalAlpha = 0.42 * fade;
  const darkGrad = ctx.createRadialGradient(target.x, target.y, 2, target.x, target.y, r * 1.15);
  darkGrad.addColorStop(0, outer);
  darkGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = darkGrad;
  ctx.beginPath();
  ctx.ellipse(target.x, target.y + 4 * scale, r * 1.15, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();

  // 向内收缩的菱形锁定框
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = mid;
  ctx.lineWidth = 2.2 * scale;
  ctx.globalAlpha = 0.88 * fade;
  drawDiamond(ctx, target.x, target.y - 6 * scale, r * 0.78);
  ctx.stroke();

  // 交叉裂纹脉冲
  ctx.strokeStyle = core;
  ctx.lineWidth = 1.4 * scale;
  ctx.globalAlpha = 0.72 * fade;
  const cr = r * 0.45;
  ctx.beginPath();
  ctx.moveTo(target.x - cr, target.y - 6 * scale - cr * 0.55);
  ctx.lineTo(target.x + cr, target.y - 6 * scale + cr * 0.55);
  ctx.moveTo(target.x + cr, target.y - 6 * scale - cr * 0.55);
  ctx.lineTo(target.x - cr, target.y - 6 * scale + cr * 0.55);
  ctx.stroke();

  // 8 枚下坠碎晶
  for (let i = 0; i < 8; i++) {
    const phase = (p * 1.2 + i * 0.17) % 1;
    const ox = Math.cos(i * 1.9) * 24 * scale;
    const oy = (-42 + phase * 56) * scale;
    ctx.globalAlpha = Math.sin(Math.PI * phase) * 0.85 * fade;
    ctx.fillStyle = i % 3 === 0 ? core : outer;
    drawDiamond(ctx, target.x + ox, target.y + oy, 3.4 * scale);
    ctx.fill();
  }
  ctx.restore();
}

/** 贴图叠加：若提供的 EffectAtlas 有对应类别的特效图，就在目标点上叠加渲染。
 *  贴图缺失或尚未加载时静默跳过，纯 Canvas 光效始终作为兜底，演出不会中断。 */
function drawEffectSprite(ctx, p, target, atlas, category, seed, scale = 1) {
  if (!atlas || typeof atlas.image !== 'function') return false;
  const image = atlas.image(category, seed);
  if (!image || !image.naturalWidth) return false;
  // 演出节奏：0→0.22 快速浮现并放大，0.22→0.72 保持并缓慢漂移，0.72→1 淡出
  const appear = p < 0.22 ? p / 0.22 : 1;
  const fadeOut = p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1;
  const alpha = Math.max(0, Math.sin(Math.PI * Math.min(1, appear * 0.5 + 0.5)) * fadeOut);
  if (alpha <= 0.01) return false;
  const grow = 0.62 + 0.38 * easeOut(appear);
  const size = 132 * grow * scale;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha * 0.92;
  ctx.drawImage(image, target.x - size / 2, target.y - size / 2, size, size);
  ctx.restore();
  return true;
}

/** 统一总入口：传入 Canvas 2D ctx、进度 p、起止像素坐标与元信息 */
export function drawTacticalVfx(ctx, p, { origin = null, targets = [], meta = {}, source = null, scale = 1, atlas = null } = {}) {
  if (!ctx || !targets?.length) return;
  const kind = resolveVfxKind(meta);
  const colors = resolveVfxPalette(meta, source);
  const fn = kind === 'ranged' ? drawRanged : kind === 'buff' ? drawBuff : kind === 'debuff' ? drawDebuff : drawMelee;
  const spriteCategory = resolveEffectCategory(meta);
  const seed = String(meta.技能名称 || meta.name || meta.vfxKind || kind);
  for (const t of targets) {
    if (!t || !Number.isFinite(t.x) || !Number.isFinite(t.y)) continue;
    fn(ctx, clamp(p), origin, t, colors, scale);
    // 贴图叠加在纯 Canvas 光效之上，两者可同时存在；贴图不可用时这里什么都不做。
    drawEffectSprite(ctx, clamp(p), t, atlas, spriteCategory, seed, scale);
  }
}

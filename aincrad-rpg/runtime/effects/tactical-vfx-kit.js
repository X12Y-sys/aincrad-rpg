import {rosePulse} from './rose-field.js';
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
  const style=meta.signature || signatureFor(source,meta);
  if(style)return [style.gold,style.primary,ELEMENT_PALETTE[meta.element]?.[2]||'#335490'];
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
  if (explicit==='support'||explicit==='healing') return 'buff';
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
// World units. The foot stays on the projected cell even when the weapon is raised.
const TAU = Math.PI * 2;
export function drawTacticalVfx(ctx, p, {origin, targets = [], meta = {}, source, scale = 1, atlas, board = false} = {}) {
  if (!ctx || p <= 0 || p >= 1) return;
  const kind = resolveVfxKind(meta), colors = resolveVfxPalette(meta, source);
  for (const t of targets) {
    if (!t || !Number.isFinite(t.x + t.y)) continue;
    if (!board) {
      const draw = {ranged:drawRanged, buff:drawBuff, debuff:drawDebuff, melee:drawMelee}[kind];
      draw(ctx, p, origin, t, colors, scale);
      drawEffectSprite(ctx, p, t, atlas, resolveEffectCategory(meta), meta.name || kind, scale);
    } else if (kind === 'buff') {
      drawAura(ctx, t, p, meta, colors, scale);
    } else {
      const [core, mid, outer] = colors, k = easeOut(p);
      ctx.save();
      ctx.translate(t.x,t.y);
      ctx.scale(scale,scale * (t.tilt || .42));
      ctx.globalAlpha = (1-p)*.94;
      const r = (meta.ultimate ? 96 : 69)*(.5+k*.65);
      const glow = ctx.createRadialGradient(0,0,r*.18,0,0,r);
      glow.addColorStop(0,outer+'00'); glow.addColorStop(.85,mid+'73'); glow.addColorStop(1,mid+'00');
      ctx.fillStyle=glow; ctx.fillRect(-r,-r,r*2,r*2);
      ctx.rotate(p*1.6); ctx.strokeStyle=mid; ctx.lineWidth=4;
      ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.stroke();
      ctx.strokeStyle=core; ctx.lineWidth=2; ctx.setLineDash([13,4,2,5]);
      ctx.beginPath();ctx.arc(0,0,r*.88,0,TAU);ctx.stroke();
      ctx.setLineDash([]);
      for(let i=0;i<8;i++){
        ctx.rotate(TAU/8);ctx.beginPath();ctx.moveTo(r-5,0);
        ctx.lineTo(r+3,-4);ctx.lineTo(r+12,0);ctx.lineTo(r+3,4);ctx.closePath();ctx.stroke();
      }
      ctx.restore();
    }
    drawSignature(ctx, source, t, origin, p, meta, scale);
  }
}

function drawAura(c,t,p,m,[core,mid],s) {
  const petals = m.signature?.role==='izumi' ? ['#ff94b3','#8ce9da','#ffd483'] : [mid,core];
  const fade = Math.sin(Math.PI*p);
  c.save();
  c.translate(t.x,t.y); c.scale(s,s);
  c.globalAlpha=fade*.87;
  c.save();
  c.scale(1,t.tilt||.43);
  const r=88-34*easeInOut(p);
  const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,mid+'0a'); g.addColorStop(.68,mid+'58'); g.addColorStop(.94,mid+'b0');g.addColorStop(1,mid+'00');
  c.fillStyle=g; c.fillRect(-r,-r,r*2,r*2);
  for(let i=0;i<3;i++){
    const a=i*TAU/3-p*1.4;
    c.lineWidth=3.4; c.strokeStyle=petals[i%petals.length];
    c.beginPath();c.arc(0,0,r+3,a,a+1.91);c.stroke();
    c.beginPath();c.arc(0,0,r*.76,a+.42,a+1.4);c.stroke();
  }
  c.restore();
  for(let i=0;i<13;i++){
    const t0=(p*.9+i*.382)%1, a=i*2.4+t0;
    c.save(); c.globalAlpha*=Math.sin(Math.PI*t0);
    c.translate(Math.cos(a)*(68-26*t0),-142*t0+Math.sin(a)*21);
    c.rotate(a+p*3); c.fillStyle=petals[i%petals.length];
    c.beginPath();c.ellipse(0,0,2+i%2,4+i%4,0,0,TAU);c.fill();c.restore();
  }
  if(m.shield){
    for(let i=0;i<2;i++){
      const k=(p*1.5+i*.5)%1;
      c.strokeStyle=i?'#96ecfb':mid;c.lineWidth=2.2;c.globalAlpha=fade*(1-k);
      c.beginPath();c.ellipse(0,-67,47+k*38,67+k*32,0,0,TAU);c.stroke();
    }
  }
  c.restore();
}

// Path vertices are sampled once from the grid. A partial last segment follows the moving piece.
export function drawBoardTrail(c,points,head,role,colors,fade=1,image=null,height=160) {
  if(!points?.length || head<=0 || fade<=0)return;
  const ink=role==='megumi', electric=role==='michiru';
  c.save();
  const first=Math.max(0,Math.floor(head)-4);
  for(let i=first;i<Math.min(points.length-1,head);i++){
    const a=points[i],b=points[i+1],q=Math.min(1,head-i);
    const x=a.x+(b.x-a.x)*q,y=a.y+(b.y-a.y)*q;
    const alpha=fade*clamp(1-(head-i-1)/4);
    if(image?.complete&&image.naturalWidth){
      const w=height*image.naturalWidth/image.naturalHeight;
      c.globalAlpha=alpha*.29;c.drawImage(image,a.x-w/2,a.y-height,w,height);
    }
    c.lineCap='round';c.lineJoin='round';
    for(let k=0;k<2;k++){
      c.globalAlpha=alpha*(k?.96:.58);
      c.lineWidth=k?2.5:ink?15:8; c.strokeStyle=k?colors[0]:ink?'#2e1749':colors[1];
      c.beginPath();c.moveTo(a.x,a.y-18);
      for(let j=1;j<=9;j++){
        const t=j/9, wave=Math.sin(t*Math.PI);
        const offset=electric?Math.sin(j*29+head*9+i)*13:ink?-22:8;
        c.lineTo(a.x+(x-a.x)*t+(electric?Math.cos(j*9)*wave*7:0),a.y-18+(y-a.y)*t+offset*wave);
      }
      c.stroke();
    }
    if(ink||electric)for(let n=0;n<4;n++){
      c.fillStyle=n%2?colors[1]:colors[0]; c.beginPath();
      c.ellipse(a.x+Math.sin(n*4)*18,a.y-8-n*12,2,5,-.65,0,TAU);c.fill();
    }
  }
  c.restore();
}

export function drawFieldPulse(c,mark,p) {
  if(p<=0||p>=1)return;
  const {point:t,previous,kind,color}=mark;
  const rose=kind==='rose',drum=kind==='drum',wind=kind==='wind';
  const r=(mark.burst?160:70)*(.28+easeOut(p)*.8)*t.scale;
  c.save();
  c.lineCap='round';c.strokeStyle=color;c.fillStyle=color;
  c.globalAlpha=Math.sin(p*Math.PI);
  if(previous){
    const n=clamp(p*3),dx=t.x-previous.x,dy=t.y-previous.y;
    c.lineWidth=2.5;c.beginPath();c.moveTo(previous.x,previous.y);
    for(let i=0;i<=20;i++){
      const f=n*i/20;c.lineTo(previous.x+dx*f,previous.y+dy*f-72*Math.sin(f*Math.PI));
    }
    c.stroke();
    c.beginPath();c.arc(previous.x+dx*n,previous.y+dy*n-72*Math.sin(n*Math.PI),5,0,TAU);c.fill();
  }
  c.translate(t.x,t.y);
  if(rose){rosePulse(c,mark,p);c.restore();return}
  for(let i=0;i<3;i++){
    c.lineWidth=3-i*.75;c.strokeStyle=i===1?'#fff0be':color;
    c.beginPath();c.ellipse(0,wind?-i*24:0,r*(1-.16*i),r*(1-.16*i)*t.tilt,0,p*4+i,p*4+i+(wind?4.1:TAU));c.stroke();
  }
  if(drum||kind==='anchor'){
    c.globalAlpha*=.55; c.fillRect(-6,-120*p,12,120*p);
    c.beginPath();c.ellipse(0,-120*p,16,6,0,0,TAU);c.fill();
  }else if(kind==='spirit'){
    for(let i=0;i<9;i++){
      const a=i*TAU/9+p;
      c.save();c.translate(Math.sin(a)*r*.65,Math.cos(a)*r*.29-54*p);
      c.rotate(-a+.45);c.fillStyle=i%2?color:'#ffecc5';
      c.beginPath();c.ellipse(0,0,5,13,0,0,TAU);c.fill();c.restore();
    }
  }
  c.restore();
}

const signatures={
  "char-tomori":["#438EFF","#FFE282","tomori-aurora",[],["char-tomori-send-star","basic-tomori-soft-hum","skill-tomori-star-note","skill-tomori-bandaid-stone","skill-tomori-lost-march","skill-tomori-azure-wave","skill-tomori-silhouette-dance","skill-tomori-tear-page","ult-tomori-utakotoba"]],
  "char-soyo":["#1DBCB8","#B9FEFC","soyo-aurora",[],["char-soyo-water-anchor","basic-soyo-ripple-tap","skill-soyo-spring-mend","skill-soyo-still-ripple","skill-soyo-glass-veil","skill-soyo-undertow-pull","skill-soyo-twin-anchor","skill-soyo-tide-reset","ult-soyo-eternal-tide"]],
  "char-taki":["#9545EA","#FFE7BC","taki-aurora",[],["char-taki-shield-line","basic-taki-beat-slash","skill-taki-shield-bash","skill-taki-amethyst-aegis","skill-taki-provoke-charge","skill-taki-shield-quake","skill-taki-resist-cleave","skill-taki-tempo-fortify","ult-taki-amethyst-bastion"]],
  "char-rana":["#2AE4AD","#FFC650","rana-aurora",[],["char-rana-interest","basic-rana-twin-claw","skill-rana-twin-rend","skill-rana-backstab-hop","skill-rana-cat-hiss","skill-rana-four-claw","skill-rana-wind-swirl","skill-rana-zoomies","ult-rana-interesting-frenzy"]],
  "char-anon":["#FF347E","#FFD591","anon-aurora",[],["char-anon-rush","basic-anon-rose-flick","skill-anon-rose-lunge","skill-anon-petal-dash","skill-anon-cheer-clap","skill-anon-triple-rose","skill-anon-stage-sweep","skill-anon-encore-prep","ult-anon-mygo-encore"]],
  "char-sakiko":["#4569FB","#FFEDB8","sakiko-aurora",[],["char-sakiko-crescent-chant","basic-sakiko-key-note","skill-sakiko-presto-bolt","skill-sakiko-glissando-ward","skill-sakiko-chant-thunder","skill-sakiko-chant-cascade","skill-sakiko-grand-moonfall","skill-sakiko-accelerando","ult-sakiko-oblivionis-symphony"]],
  "char-mutsumi":["#00B999","#FFE7B5","mutsumi-aurora",[],["char-mutsumi-marionette","char-mutsumi-mask-switch","basic-mutsumi-puppet-thread","skill-mutsumi-spool-lash","skill-mutsumi-puppet-guard","skill-mutsumi-thread-swap","skill-mutsumi-tangled-garden","skill-mutsumi-double-echo","skill-mutsumi-silence-call","ult-mutsumi-puppet-theater","ult-mortis-crimson-finale"]],
  "char-nyamu":["#DF50F0","#FFE3BE","nyamu-aurora",[],["char-nyamu-spotlight","basic-nyamu-mirror-snap","skill-nyamu-flash-burst","skill-nyamu-steal-frame","skill-nyamu-exclusive-cut","skill-nyamu-viral-storm","skill-nyamu-dual-cam","skill-nyamu-prime-time","ult-nyamu-spotlight-finale"]],
  "char-uika":["#FBA62C","#FFFFE3","uika-aurora",[],["char-uika-sight","basic-uika-star-arrow","skill-uika-twin-pierce","skill-uika-star-retreat","skill-uika-healing-quill","skill-uika-dawn-pierce","skill-uika-starfall-volley","skill-uika-zero-in","ult-uika-starlight-judgment"]],
  "char-umiri":["#189DC5","#BCFDFF","umiri-aurora",[],["char-umiri-watch","basic-umiri-spear-thrust","skill-umiri-sweep-check","skill-umiri-vanguard-dash","skill-umiri-iron-aegis","skill-umiri-armor-pierce","skill-umiri-frost-cleave","skill-umiri-cold-reset","ult-umiri-spear-bastion"]],
  "char-nina":["#EB2817","#FFC944","nina-aurora",[],["basic-nina-slash","skill-nina-flare-arc","skill-nina-ember-pop","skill-nina-armor-burn","skill-nina-charge","skill-nina-heart-fire","skill-nina-total-burn","ult-nina-empty-box-blaze"]],
  "char-momoka":["#8985FF","#C7F5FF","momoka-aurora",[],["basic-momoka-cut","skill-momoka-arc-slash","skill-momoka-spread","skill-momoka-spot-cut","skill-momoka-eat-first","skill-momoka-overload","skill-momoka-echo-combo","ult-momoka-free-chord"]],
  "char-subaru":["#C13BCB","#FFE0F2","subaru-aurora",[],["basic-subaru-twin-poke","skill-subaru-smile-jab","skill-subaru-flank-sting","skill-subaru-waltz-cut","skill-subaru-drop-smile","skill-subaru-alley-dodge","skill-subaru-double-edge","ult-subaru-seven-cuts"]],
  "char-tomo":["#28C3FA","#E0FFFF","tomo-aurora",[],["char-tomo-frost-domain","basic-tomo-note","skill-tomo-frost-key","skill-tomo-dot-amp","skill-tomo-frozen-chord","skill-tomo-calibrate","skill-tomo-staccato","skill-tomo-ice-lock","ult-tomo-subzero-symphony"]],
  "char-rupa":["#F3990A","#FFE88F","rupa-aurora",[],["basic-rupa-axe","skill-rupa-ginger-soup","skill-rupa-leaf-wall","skill-rupa-quake-chop","skill-rupa-clear-line","skill-rupa-bass-pulse","skill-rupa-unmovable","ult-rupa-golden-bastion"]],
  "char-kirito":["#2F8DFF","#D6FEFF","kirito-aurora",[],["char-kirito-exit","char-kirito-return","basic-kirito-slant","skill-kirito-horizontal","skill-kirito-sonic-leap","skill-kirito-vertical-arc","skill-kirito-exit-step","skill-kirito-parry-riposte","skill-kirito-vertical-square","ult-kirito-vorpal-prototype"]],
  "char-klein":["#E74627","#FFC8A1","klein-aurora",[],["basic-klein-cut","skill-klein-flame-arc","skill-klein-catch-up","skill-klein-iai-intercept","skill-klein-tavern-cheer","skill-klein-wide-sweep","skill-klein-blazing-combo","ult-klein-rearguard-blaze"]],
  "char-agil":["#D78633","#FFE79B","agil-aurora",[],["char-agil-appraise","basic-agil-axe-chop","skill-agil-earth-split","skill-agil-merchant-wall","skill-agil-anvil-crush","skill-agil-fair-supply","skill-agil-whirl-axe","skill-agil-mountain-cleave","ult-agil-pillar-smash"]],
  "char-diabel":["#2889D9","#FFF1AD","diabel-aurora",[],["char-diabel-flag","basic-diabel-strike","skill-diabel-mark-target","skill-diabel-formation","skill-diabel-shield-bash","skill-diabel-switch-order","skill-diabel-vanguard-thrust","skill-diabel-oath-guard","ult-diabel-dawn-consensus"]],
  "char-kibaou":["#D85A22","#FFD984","kibaou-aurora",[],["char-kibaou-confront","basic-kibaou-heavy-slash","skill-kibaou-loud-taunt","skill-kibaou-armor-crush","skill-kibaou-shoulder-ram","skill-kibaou-fair-roar","skill-kibaou-ember-cleave","skill-kibaou-hold-line","ult-kibaou-fair-reckoning"]],
  "char-heathcliff":["#E02746","#FFF0BC","heathcliff-aurora",[],["char-heathcliff-bastion","basic-heathcliff-thrust","skill-heathcliff-cross-bash","skill-heathcliff-aegis-line","skill-heathcliff-probe-cut","skill-heathcliff-calm-mend","skill-heathcliff-cross-slash","skill-heathcliff-mortal-bastion","ult-heathcliff-holy-verdict"]],
  "char-keita":["#46B577","#DDFCB2","keita-aurora",[],["char-keita-roll","basic-keita-staff-tap","skill-keita-shared-potion","skill-keita-sweep-clear","skill-keita-budget-plan","skill-keita-guard-spin","skill-keita-team-pin","skill-keita-reserve-fund","ult-keita-blackcat-vigil"]],
  "char-tetsuo":["#CD7841","#F3E6C7","tetsuo-aurora",[],["char-tetsuo-root","basic-tetsuo-mace-hit","skill-tetsuo-ground-thud","skill-tetsuo-heavy-carry","skill-tetsuo-bone-breaker","skill-tetsuo-steady-rest","skill-tetsuo-door-bolt","skill-tetsuo-counter-smash","ult-tetsuo-bedrock-slam"]],
  "char-sasamaru":["#45C5D4","#E4FFFE","sasamaru-aurora",[],["basic-sasamaru-poke","skill-sasamaru-twin-thrust","skill-sasamaru-manual-brew","skill-sasamaru-distance-sweep","skill-sasamaru-pinpoint","skill-sasamaru-wind-step","skill-sasamaru-triple-lance","ult-sasamaru-zero-error-lance"]],
  "char-ducker":["#31A880","#EAFFB8","ducker-aurora",[],["char-ducker-beacon","basic-ducker-slash","skill-ducker-throw-dagger","skill-ducker-trap-whistle","skill-ducker-flank-cut","skill-ducker-smoke-out","skill-ducker-twin-fang","skill-ducker-loot-seize","ult-ducker-swift-return"]],
  "char-tomoya":["#E5A035","#FFF3CA","tomoya-aurora",[],["char-tomoya-spot","basic-tomoya-page-bolt","skill-tomoya-storyboard","skill-tomoya-flash-frame","skill-tomoya-fact-brief","skill-tomoya-crunch-coffee","skill-tomoya-climax-arc","skill-tomoya-idea-barrage","ult-tomoya-zero-project"]],
  "char-iori":["#955AFF","#FFCFC2","iori-aurora",[],["char-iori-deal","basic-iori-bead-shot","skill-iori-cost-drain","skill-iori-supply-cut","skill-iori-hedge-shield","skill-iori-premium-bill","skill-iori-stop-loss","skill-iori-market-lock","ult-iori-zero-sum-collapse"]],
  "char-hachiman":["#6174C6","#D8EEFF","hachiman-aurora",[],["char-hachiman-bait","basic-hachiman-cynic-dart","skill-hachiman-puncture","skill-hachiman-cold-water","skill-hachiman-self-bait","skill-hachiman-pre-exit","skill-hachiman-dissect","skill-hachiman-lone-backlash","ult-hachiman-reverse-solution"]],
  "char-saika":["#55C98D","#F6FFE7","saika-aurora",[],["basic-saika-rapier-poke","skill-saika-volley-slice","skill-saika-partner-drill","skill-saika-triple-lunge","skill-saika-breeze-parry","skill-saika-court-dash","skill-saika-equal-duel","ult-saika-morning-seven"]],
  "char-zaimokuza":["#9D4BFF","#F3D3FF","zaimokuza-aurora",[],["char-zaimokuza-verify","basic-zaimokuza-wide-chop","skill-zaimokuza-bluff-slash","skill-zaimokuza-steady-guard","skill-zaimokuza-heavy-drop","skill-zaimokuza-lore-cheer","skill-zaimokuza-shaky-shield","skill-zaimokuza-steel-cleave","ult-zaimokuza-true-sword"]],
  "char-hayato":["#4C7CD7","#FFECAD","hayato-aurora",[],["char-hayato-aid","basic-hayato-sword","skill-hayato-silver-arc","skill-hayato-public-aegis","skill-hayato-decisive-cut","skill-hayato-steady-line","skill-hayato-intercept","skill-hayato-icebreaker","ult-hayato-knight-verdict"]],
  "char-asuna":["#FF4F35","#FFF4BA","asuna-aurora",[],["char-asuna-gap-mark","basic-asuna-linear-thrust","skill-asuna-double-step","skill-asuna-ordered-step","skill-asuna-arc-lunge","skill-asuna-clean-switch","skill-asuna-quad-cadence","skill-asuna-strict-riposte","ult-asuna-dawn-flurry"]],
  "char-argo":["#00B596","#FFD467","argo-aurora",[],["char-argo-bounty-tag","basic-argo-claw-swipe","skill-argo-smoke-dust","skill-argo-flank-hop","skill-argo-scouting-claw","skill-argo-decoy-deal","skill-argo-hamstring-rip","skill-argo-exit-ledger","ult-argo-no-loss-deal"]],
  "char-sachi":["#53B4F6","#FFF1D3","sachi-aurora",[],["char-sachi-quiet-lantern","basic-sachi-spear-ward","skill-sachi-warm-breath","skill-sachi-frost-halt","skill-sachi-quiet-wish","skill-sachi-say-no","skill-sachi-crystal-veil","skill-sachi-window-rest","ult-sachi-homeward-light"]],
  "char-lisbeth":["#F45832","#FFD369","lisbeth-aurora",[],["char-lisbeth-temper-tap","basic-lisbeth-hammer-tap","skill-lisbeth-armor-dent","skill-lisbeth-anvil-guard","skill-lisbeth-forge-sweep","skill-lisbeth-quick-rivet","skill-lisbeth-molten-crack","skill-lisbeth-hearth-rally","ult-lisbeth-master-anvil"]],
  "char-silica":["#9D50DD","#FFC76A","silica-aurora",[],["char-silica-partner-whistle","basic-silica-reverse-stab","skill-silica-quick-cut","skill-silica-alert-call","skill-silica-twin-toss","skill-silica-honey-bread","skill-silica-assist-lash","skill-silica-no-burden","ult-silica-spiral-dagger"]],
  "char-mana":["#FF6896","#FFE2A4","mana-aurora",[],["char-mana-share","basic-mana-tap","skill-mana-half","skill-mana-wing","skill-mana-cruller","skill-mana-window","skill-mana-voice","skill-mana-envelope","ult-mana-two-horizons"]],
  "char-shizuka": [
    "#ffa239",
    "#fff5ae",
    "shizuka-field",
    [],
    [
      "basic-shizuka-iron-knuckle",
      "skill-shizuka-combo-jab",
      "skill-shizuka-bell-charge",
      "skill-shizuka-uppercut-break",
      "skill-shizuka-sanctuary-slam",
      "skill-shizuka-pursuit-hook",
      "skill-shizuka-church-stance",
      "ult-shizuka-haymaker"
    ]
  ],
  "char-haruno": [
    "#fb497e",
    "#ffd4ab",
    "haruno-field",
    [],
    [
      "basic-haruno-mirror-glint",
      "char-haruno-place-mirror",
      "skill-haruno-crimson-beam",
      "skill-haruno-velvet-charm",
      "skill-haruno-mirror-step",
      "skill-haruno-shatter-bloom",
      "skill-haruno-curtain-call",
      "skill-haruno-unmask-refraction",
      "ult-haruno-crimson-kaleidoscope"
    ]
  ],
  "char-saki": [
    "#57c8ff",
    "#ceffff",
    "saki-field",
    [],
    [
      "basic-saki-twin-frost",
      "char-saki-cross-reckon",
      "skill-saki-twin-shears",
      "skill-saki-frost-dash",
      "skill-saki-reinforced-seam",
      "skill-saki-winter-sweep",
      "skill-saki-zero-reckoning",
      "skill-saki-frost-parry",
      "ult-saki-frost-final-ledger"
    ]
  ],
  "char-iroha": [
    "#45ebac",
    "#ffe278",
    "iroha-field",
    [],
    [
      "basic-iroha-fan-breeze",
      "char-iroha-pact-dividend",
      "skill-iroha-friendzone-gust",
      "skill-iroha-please-senpai",
      "skill-iroha-pass-the-buck",
      "skill-iroha-butterfly-breeze",
      "skill-iroha-group-buy",
      "skill-iroha-renegotiate",
      "ult-iroha-golden-butterfly-mandate"
    ]
  ],
  "char-yui": [
    "#ffae38",
    "#fff695",
    "yui-field",
    [],
    [
      "basic-yui-sunflower-ray",
      "char-yui-sunflower-rescue",
      "skill-yui-yahallo-heal",
      "skill-yui-warm-biscuit",
      "skill-yui-sunbeam-bolt",
      "skill-yui-gentle-mediation",
      "skill-yui-emergency-potion",
      "skill-yui-sunflower-field",
      "ult-yui-sunflower-bloom"
    ]
  ],
  "char-oshi-ruby": [
    "#FF2E63",
    "#FFD97D",
    "ruby-starlight",
    [
      {
        "file": "ruby-star-emblem.svg",
        "category": "ui",
        "usage": "星光槽六芒红金星标"
      },
      {
        "file": "ruby-stage-circle.webp",
        "category": "aura",
        "usage": "2.5D 透视六芒星舞台底阵"
      },
      {
        "file": "ruby-slash-arc.webp",
        "category": "melee",
        "usage": "纤细高光绯金剑弧（叠色复用冰蓝剑影）"
      },
      {
        "file": "ruby-supernova-flare.webp",
        "category": "ultimate",
        "usage": "超新星·极耀终段十字星芒耀斑"
      }
    ],
    [
      "char-oshi-ruby-basic-rapier",
      "oshi-ruby-star-step",
      "oshi-ruby-shine-declaration",
      "oshi-ruby-starlight-duet",
      "oshi-ruby-dream-meteor",
      "oshi-ruby-own-the-stage",
      "oshi-ruby-supernova"
    ]
  ],
  "char-oshi-ai": [
    "#D946EF",
    "#FFD97D",
    "ai-idol-stage",
    [
      {
        "file": "ai-star-eye.svg",
        "category": "ui",
        "usage": "星瞳六芒星标（舞台星光槽与粉丝徽章）"
      },
      {
        "file": "ai-idol-stage-ring.webp",
        "category": "aura",
        "usage": "2.5D 透视紫金聚光舞台底阵"
      },
      {
        "file": "ai-heart-beam.webp",
        "category": "ranged",
        "usage": "心形星芒弹道与光束贴图"
      },
      {
        "file": "ai-miracle-shower.webp",
        "category": "ultimate",
        "usage": "必杀【偶像】星雨与聚光幕特效片"
      }
    ],
    [
      "char-oshi-ai-basic-scepter",
      "char-oshi-ai-false-love",
      "char-oshi-ai-true-love",
      "char-oshi-ai-lie",
      "char-oshi-ai-encore",
      "char-oshi-ai-idol"
    ]
  ],
  "char-oshi-aqua": [
    "#38BDF8",
    "#FFD97D",
    "aqua-tactical-star",
    [
      {
        "file": "aqua-plan-node.svg",
        "category": "ui",
        "usage": "危机预案菱形晶体格＆战术破绽十字准星"
      },
      {
        "file": "aqua-compass-ring.webp",
        "category": "aura",
        "usage": "2.5D 透视苍蓝星轨罗盘法阵"
      },
      {
        "file": "aqua-blade-arc.webp",
        "category": "melee",
        "usage": "冷银苍蓝单手直剑剑弧"
      },
      {
        "file": "aqua-med-pulse.webp",
        "category": "heal",
        "usage": "急救青碧十字与心电稳定光环"
      }
    ],
    [
      "char-oshi-aqua-basic-sword",
      "oshi-aqua-precision-entry",
      "oshi-aqua-azure-star-combo",
      "oshi-aqua-tactical-response",
      "oshi-aqua-tactical-order",
      "oshi-aqua-basic-care",
      "oshi-aqua-symptomatic-care",
      "oshi-aqua-emergency-care",
      "oshi-aqua-vow-of-return"
    ]
  ],
  "char-oshi-kana": [
    "#FDA4AF",
    "#FFD97D",
    "kana-spotlight-blade",
    [
      {
        "file": "kana-mode-badge.svg",
        "category": "ui",
        "usage": "配角暖银 / 主角炽红双态徽标＆连演晶体格"
      },
      {
        "file": "kana-spotlight-cone.webp",
        "category": "aura",
        "usage": "2.5D 透视白炽舞台追光灯锥＆底环"
      },
      {
        "file": "kana-white-slash.webp",
        "category": "melee",
        "usage": "高对比白炽×朱红长剑剑弧"
      },
      {
        "file": "kana-teardrop-spark.webp",
        "category": "status",
        "usage": "五秒落泪晶莹泪星与犹豫涟漪贴图"
      }
    ],
    [
      "kana-stage-switch",
      "char-oshi-kana-basic-sword",
      "kana-active-01",
      "kana-active-02",
      "kana-active-03",
      "kana-active-04",
      "kana-active-05",
      "kana-active-06",
      "kana-active-07",
      "kana-active-08"
    ]
  ],
  "char-akane": [
    "#6366F1",
    "#FFD97D",
    "akane-script-vision",
    [
      {
        "file": "akane-insight-eye.svg",
        "category": "ui",
        "usage": "看穿 1-5 层星瞳菱点＆满层星瞳徽标"
      },
      {
        "file": "akane-script-grid.webp",
        "category": "aura",
        "usage": "2.5D 透视 3x3 发光剧本舞台方阵＆镜像底环"
      },
      {
        "file": "akane-page-bolt.webp",
        "category": "ranged",
        "usage": "银蓝魔导书页弹道与几何弱点连线"
      },
      {
        "file": "akane-mirror-shatter.webp",
        "category": "ultimate",
        "usage": "演绎镜幕＆自我诠释琉璃碎光特效片"
      }
    ],
    [
      "char-akane-basic-grimoire",
      "char-akane-analyze",
      "char-akane-enact",
      "char-akane-psychological-sketch",
      "char-akane-star-page",
      "char-akane-flaw-calculus",
      "char-akane-ensemble",
      "char-akane-behavior-rehearsal",
      "char-akane-improvisation",
      "char-akane-dual-role",
      "char-akane-empathic-sketch",
      "char-akane-self-interpretation"
    ]
  ],
  "char-oshi-mem": [
    "#FACC15",
    "#E879F9",
    "mem-viral-spark",
    [
      {
        "file": "mem-devil-spark.svg",
        "category": "ui",
        "usage": "小恶魔闪电星徽与状态x1.3角标"
      },
      {
        "file": "mem-viral-arc.webp",
        "category": "ranged",
        "usage": "电光信号跳线与双色闪电弧"
      },
      {
        "file": "mem-edit-flash.webp",
        "category": "status",
        "usage": "快进时钟电环与反转剪辑闪帧"
      },
      {
        "file": "mem-trending-wave.webp",
        "category": "ultimate",
        "usage": "热搜置顶与全场热度爆发扩散波"
      }
    ],
    [
      "char-oshi-mem-basic-wand",
      "char-oshi-mem-full-cheer",
      "char-oshi-mem-prank",
      "char-oshi-mem-viral-spread",
      "char-oshi-mem-sustain",
      "char-oshi-mem-reverse-edit",
      "char-oshi-mem-pin-trend",
      "char-oshi-mem-tempo-control",
      "char-oshi-mem-all-trending"
    ]
  ],
  "char-oshi-miyako": [
    "#8C2238",
    "#FFD97D",
    "miyako-crimson-wind",
    [
      {
        "file": "miyako-wind-seal.svg",
        "category": "ui",
        "usage": "风障领域标志、兜底状态灯与逆风/风压/滞风图标"
      },
      {
        "file": "miyako-domain-tile.webp",
        "category": "aura",
        "usage": "2.5D 透视绯金青白流风结界格纹"
      },
      {
        "file": "miyako-gale-pillar.webp",
        "category": "ranged",
        "usage": "绯金风束与酒红击退旋转风柱"
      },
      {
        "file": "miyako-bastion-ring.webp",
        "category": "ultimate",
        "usage": "R3 绯幕风城结界与风城庇护大盾特效"
      }
    ],
    [
      "char-oshi-miyako-basic-bangle",
      "char-oshi-miyako-wind-veil",
      "char-oshi-miyako-set-domain",
      "char-oshi-miyako-repel-gale",
      "char-oshi-miyako-risk-rebalance",
      "char-oshi-miyako-aura-suppress",
      "char-oshi-miyako-tailwind-shift",
      "char-oshi-miyako-crimson-bastion"
    ]
  ],
  "char-oshi-frill": [
    "#F1F5F9",
    "#FFD97D",
    "frill-silver-arc",
    [
      {
        "file": "frill-opening-reticle.svg",
        "category": "ui",
        "usage": "破绽紫晶银弧菱形准星与连斩计数徽标"
      },
      {
        "file": "frill-crescent-slash.webp",
        "category": "melee",
        "usage": "银白紫晶曲刀弯月弧斩贴图"
      },
      {
        "file": "frill-afterimage-trail.webp",
        "category": "aura",
        "usage": "错身黑金燕尾残影与折跃续标弧线"
      },
      {
        "file": "frill-finale-cross.webp",
        "category": "ultimate",
        "usage": "紫晶终幕·一闪断影巨型终幕斩痕"
      }
    ],
    [
      "char-oshi-frill-basic-blade",
      "char-oshi-frill-silver-arc",
      "char-oshi-frill-mark-step",
      "char-oshi-frill-cross-slash",
      "char-oshi-frill-calm-stance",
      "char-oshi-frill-execution-arc",
      "char-oshi-frill-swallowtail-feint",
      "char-oshi-frill-amethyst-finale"
    ]
  ],
  "char-ryo": [
    "#38BDF8",
    "#E0F2FE",
    "ryo-bassline",
    [],
    [
      "basic-ryo-silver-bow",
      "char-ryo-knuckle-tap",
      "char-ryo-beg-ap",
      "char-ryo-eat-grass",
      "skill-ryo-frost-cut",
      "skill-ryo-sidestep-shot",
      "skill-ryo-anchor-burst",
      "skill-ryo-cost-calc",
      "skill-ryo-dual-pierce",
      "ult-ryo-silent-bassline"
    ]
  ],
  "char-ikuyo": [
    "#FACC15",
    "#FEF08A",
    "ikuyo-kitaura",
    [],
    [
      "basic-ikuyo-treble-staff",
      "char-ikuyo-kitaura-burst",
      "skill-ikuyo-sunny-treble",
      "skill-ikuyo-warm-heal",
      "skill-ikuyo-dazzle-flash",
      "skill-ikuyo-spotlight-cheer",
      "skill-ikuyo-golden-rain",
      "ult-ikuyo-solar-encore"
    ]
  ],
  "char-seika": [
    "#EF4444",
    "#FCD34D",
    "seika-astrolabe",
    [],
    [
      "basic-seika-star-scepter",
      "char-seika-starry-anchor",
      "skill-seika-repulse-wave",
      "skill-seika-starry-curtain",
      "skill-seika-gravity-ring",
      "skill-seika-sister-guard",
      "skill-seika-astrolabe-fall",
      "ult-seika-starry-never-closes"
    ]
  ],
  "char-pa-san": [
    "#C084FC",
    "#F0ABFC",
    "pasan-console",
    [],
    [
      "basic-pa-san-pulse-key",
      "char-pa-san-gain-boost",
      "skill-pa-san-notch-bolt",
      "skill-pa-san-noise-gate",
      "skill-pa-san-echo-chain",
      "skill-pa-san-phase-align",
      "skill-pa-san-overload-chord",
      "ult-pa-san-master-mute"
    ]
  ],
  "char-eriri": [
    "#38BDF8",
    "#FACC15",
    "eriri-chroma",
    [],
    [
      "basic-eriri-brush-staff",
      "char-eriri-summon-spirit",
      "skill-eriri-splash-stroke",
      "skill-eriri-touch-up",
      "skill-eriri-palette-bloom",
      "skill-eriri-recompose",
      "skill-eriri-canvas-burst",
      "ult-eriri-masterpiece-finale"
    ]
  ],
  "char-utaha": [
    "#E11D48",
    "#A855F7",
    "utaha-rose",
    [],
    [
      "basic-utaha-rose-grimoire",
      "skill-utaha-plant-rose",
      "skill-utaha-detonate-close",
      "skill-utaha-venom-critique",
      "skill-utaha-plot-pull",
      "skill-utaha-crimson-chapter",
      "skill-utaha-rewrite-draft",
      "ult-utaha-metronome-finale"
    ]
  ],
  "char-megumi": [
    "#C084FC",
    "#F8FAFC",
    "megumi-shadow",
    [],
    [
      "basic-megumi-silver-dagger",
      "skill-megumi-quiet-slip",
      "skill-megumi-back-cut",
      "skill-megumi-calm-note",
      "skill-megumi-passing-blade",
      "skill-megumi-shadow-swap",
      "skill-megumi-unnoticed-flurry",
      "ult-megumi-quiet-protagonist"
    ]
  ],
  "char-izumi": [
    "#FB7185",
    "#86EFAC",
    "izumi-starflower",
    [],
    [
      "basic-izumi-starflower-scroll",
      "char-izumi-quick-tint",
      "skill-izumi-petal-heal",
      "skill-izumi-cherry-brush",
      "skill-izumi-ink-scatter",
      "skill-izumi-golden-draft",
      "skill-izumi-scroll-bloom",
      "skill-izumi-palette-transfer",
      "ult-izumi-grand-starflower-scroll"
    ]
  ],
  "char-michiru": [
    "#6366F1",
    "#38BDF8",
    "michiru-thunder",
    [],
    [
      "basic-michiru-thunder-daggers",
      "char-michiru-beat-dash",
      "skill-michiru-twin-riff",
      "skill-michiru-zip-slash",
      "skill-michiru-amp-up",
      "skill-michiru-spark-kick",
      "skill-michiru-zigzag-bolt",
      "skill-michiru-overdrive-flurry",
      "ult-michiru-icy-tail-thunder"
    ]
  ],
  "char-kikuri": [
    "#dc254c",
    "#ffb19f",
    "kikuri-oni",
    [],
    [
      "char-kikuri-small-sip",
      "char-kikuri-full-drink",
      "basic-kikuri-curved-blade",
      "char-kikuri-wild-chop",
      "char-kikuri-berserk-leap",
      "char-kikuri-blood-boil",
      "char-kikuri-bone-shatter",
      "char-kikuri-oni-awakening",
      "char-kikuri-crimson-maelstrom",
      "char-kikuri-drunken-oni-finisher"
    ]
  ],
  "char-hitori": [
    "#ff62ab",
    "#76e6ff",
    "hitori-guitar",
    [],
    [
      "basic-hitori-electric-guitar",
      "char-hitori-hide-corner",
      "char-hitori-palm-mute",
      "char-hitori-syncopated-slide",
      "char-hitori-distortion-harmonic",
      "char-hitori-fretboard-overdrive",
      "char-hitori-silent-roar",
      "char-hitori-guitar-hero-solo"
    ]
  ],
  "char-nijika": [
    "#ffb327",
    "#fff1a4",
    "nijika-drum",
    [],
    [
      "basic-nijika-starlight-drumsticks",
      "char-nijika-place-pillar",
      "char-nijika-double-stroke",
      "char-nijika-accent-gather",
      "char-nijika-warm-cue",
      "char-nijika-drum-barricade",
      "char-nijika-cymbal-detonate",
      "char-nijika-encore-crescendo"
    ]
  ],
  "char-komachi": [
    "#ff8244",
    "#fff293",
    "komachi-field",
    [],
    [
      "basic-komachi-star-flick",
      "char-komachi-high-score",
      "skill-komachi-pocket-potion",
      "skill-komachi-escape-route",
      "skill-komachi-star-dazzle",
      "skill-komachi-group-budget",
      "skill-komachi-tag-along",
      "skill-komachi-star-scatter",
      "ult-komachi-perfect-score"
    ]
  ],
  "char-yukino": [
    "#77caff",
    "#e3ffff",
    "yukino-field",
    [],
    [
      "basic-yukino-frost-dart",
      "char-yukino-hex-resonance",
      "skill-yukino-hex-bolt",
      "skill-yukino-frost-lance",
      "skill-yukino-frost-step",
      "skill-yukino-zero-verdict",
      "skill-yukino-twin-refract",
      "skill-yukino-crystal-recast",
      "ult-yukino-cryo-nuke",
      "ult-yukino-mirror-winter"
    ]
  ],
  "char-yumiko": [
    "#ff385d",
    "#ffe087",
    "yumiko-field",
    [],
    [
      "basic-yumiko-ruby-bolt",
      "char-yumiko-ruby-verdict",
      "skill-yumiko-twin-corona",
      "skill-yumiko-corona-sigil",
      "skill-yumiko-gilded-fall",
      "skill-yumiko-vendetta-volley",
      "skill-yumiko-crown-surge",
      "skill-yumiko-ember-ring",
      "ult-yumiko-solar-cannon",
      "ult-yumiko-flame-rain"
    ]
  ],
  "char-hina-ebina": [
    "#cc8cff",
    "#ffd299",
    "ebina-field",
    [],
    [
      "basic-ebina-quill-spark",
      "char-ebina-rewrite-pair",
      "skill-ebina-highlight-note",
      "skill-ebina-dual-storyboard",
      "skill-ebina-tactful-edit",
      "skill-ebina-crimson-ink",
      "skill-ebina-plot-twist",
      "skill-ebina-astrolabe-mark",
      "ult-ebina-twin-script"
    ]
  ]
}
// Per-skill choreography. Textures add fine detail, every silhouette is drawn
// independently so missing files and cold image caches keep the same cue.
const signatureCache=new Map()
const cues={
  "tomori":["beam","beam","pages rain","heal heart","heal heart","stage pulse","stage pulse","pages rain","pages rain"],
  "soyo":["grid order","beam","heal heart","stage pulse","shield pulse","grid beam","grid order","step slash","stage pulse"],
  "taki":["shield pulse","cross slash","cross slash","shield pulse","step slash","nova flare","beam pierce","heal heart","nova flare"],
  "rana":["grid order","cross slash","cross slash","step slash","step slash","cross slash","cross slash","step slash","cross slash"],
  "anon":["heal heart","beam pierce","beam pierce","cross slash","heal heart","cross slash","cross slash","step slash","pages rain"],
  "sakiko":["stage pulse","beam","grid triple","shield pulse","grid triple","grid triple","pages rain","stage pulse","grid triple"],
  "mutsumi":["grid order","grid order","grid beam","cross slash","shield pulse","step slash","grid beam","grid beam","heal heart","stage pulse","pages rain"],
  "nyamu":["grid order","grid order","grid order","step slash","heal heart","stage pulse","grid beam","heal heart","stage pulse"],
  "uika":["grid order","beam","beam","beam pierce","heal heart","beam pierce","pages rain","grid order","beam pierce"],
  "umiri":["shield pulse","beam pierce","cross slash","step slash","shield pulse","beam pierce","pages rain","heal heart","pages rain"],
  "nina":["cross slash","cross slash","nova flare","cross slash","step slash","shield pulse","nova flare","nova flare"],
  "momoka":["cross slash","grid triple","grid triple","cross slash","heal heart","grid triple","cross slash","grid triple"],
  "subaru":["beam pierce","beam pierce","step slash","beam pierce","cross slash","step slash","cross slash","cross slash"],
  "tomo":["stage pulse","beam","pages rain","grid order","grid triple","beam","pages rain","grid beam","pages rain"],
  "rupa":["cross slash","heal heart","shield pulse","nova flare","cross slash","nova flare","shield pulse","nova flare"],
  "kirito":["grid order","step slash","cross slash","cross slash","step slash","cross slash","step slash","shield pulse","cross slash","cross slash"],
  "klein":["cross slash","cross slash","shield pulse","cross slash","heal heart","cross slash","cross slash","nova flare"],
  "agil":["grid order","cross slash","nova flare","shield pulse","cross slash","heal heart","cross slash","cross slash","nova flare"],
  "diabel":["grid order","beam pierce","grid order","heal heart","cross slash","step slash","beam pierce","shield pulse","grid order"],
  "kibaou":["grid order","cross slash","nova flare","cross slash","cross slash","heal heart","cross slash","shield pulse","nova flare"],
  "heathcliff":["shield pulse","beam pierce","cross slash","shield pulse","cross slash","heal heart","cross slash","shield pulse","nova flare"],
  "keita":["grid beam","cross slash","heal heart","cross slash","heal heart","cross slash","grid beam","heal heart","shield pulse"],
  "tetsuo":["shield pulse","cross slash","nova flare","shield pulse","cross slash","heal heart","shield pulse","nova flare","nova flare"],
  "sasamaru":["beam pierce","beam pierce","heal heart","cross slash","beam pierce","step slash","beam pierce","beam pierce"],
  "ducker":["grid order","cross slash","beam","grid order","step slash","step slash","cross slash","beam pierce","cross slash"],
  "tomoya":["heal heart","beam","heal heart","grid order","heal heart","heal heart","heal heart","pages rain","stage pulse"],
  "iori":["grid order","beam","grid order","grid beam","shield pulse","nova flare","heal heart","grid beam","nova flare"],
  "hachiman":["grid order","beam","grid order","heal heart","nova flare","step slash","cross slash","grid beam","nova flare"],
  "saika":["beam pierce","cross slash","step slash","beam pierce","shield pulse","beam pierce","beam pierce","beam pierce"],
  "zaimokuza":["grid order","cross slash","cross slash","shield pulse","nova flare","heal heart","shield pulse","cross slash","nova flare"],
  "hayato":["heal heart","cross slash","cross slash","shield pulse","step slash","heal heart","shield pulse","cross slash","nova flare"],
  "asuna":["grid order","beam pierce","beam pierce","step slash","step slash","step slash","beam pierce","shield pulse","beam pierce"],
  "argo":["grid order","cross slash","stage pulse","step slash","beam","grid order","cross slash","step slash","nova flare"],
  "sachi":["heal heart","beam pierce","heal heart","pages rain","shield pulse","heal heart","stage pulse","heal heart","stage pulse"],
  "lisbeth":["heal heart","cross slash","cross slash","shield pulse","cross slash","heal heart","nova flare","heal heart","nova flare"],
  "silica":["grid beam","beam pierce","step slash","heal heart","beam","heal heart","cross slash","step slash","cross slash"],
  "mana":["beam","pages rain","heal heart","shield pulse","beam","stage pulse","stage pulse","heal heart","stage pulse"],
  "komachi":["beam","order crown","heal","step","beam flare","shield grid","step heart","petals rain","stage crown rain"],"yukino":["pierce","stage pulse","beam flare","pierce beam","step mirror","grid cross","mirror beam","mirror shield","pulse nova","mirror rain nova"],"yumiko":["beam","eye","beam cross","stage grid","meteor","beam triple","pulse crown","vortex pulse","beam crown nova","rain crown nova"],"ebina":["pages","order pages","pierce pages","pages split","heal pages","pages flare","clock","orbit grid","stage pages nova"],
  shizuka:["cross","cross triple","step cross","cross flare","pulse","pierce","shield pulse","beam cross nova"],
  haruno:["mirror","mirror stage","beam mirror","heart","mirror step","mirror flare","stage crown","mirror beam","mirror rain nova"],
  saki:["slash","cross flare","cross","step pierce","shield","crescent","pierce flare","shield pulse","cross triple nova"],
  iroha:["gale","order petals","gale down","order","step gale","gale petals","heal","pulse","gale crown petals"],
  yui:["beam","heal petals","heal","heart","beam flare","petals","heal heart","stage petals","stage petals heal crown"],

  kikuri:['pulse','stage pulse','crescent','triple','cross dust','heart pulse','crescent cross','crown pulse','vortex crescent','crescent triple nova'],
  nijika:['pulse','stage pulse','pulse flare','vortex pulse','shield pulse','grid pulse','pulse nova','stage crown pulse nova'],
  hitori:['strings','pulse','strings scan','strings','strings flare','grid pulse','strings signal','strings nova'],
  eriri:['paint','paint pulse','paint petals','heal petals','paint stage','paint step','paint nova','paint stage nova'],
  utaha:['pages rose','rose pulse','rose flare','rose eye','rose grid','rose cross','rose pages','rose nova rain'],
  megumi:['pierce','step','cross','target','slash step','shield','triple','step triple nova'],
  izumi:['petals','petals pulse','heal petals','heart petals','petals flare','order','heal petals','petals pulse','stage petals heal'],
  michiru:['pierce spark','step','cross spark','slash spark','pulse','spark flare','spark step','triple spark','cross spark nova'],
  ruby:['slash dust','step dust','pierce flare','cross dust','meteor dust','stage pulse','stage nova'],
  ai:['heart beam','heart shield','beam petals','eye heart','stage petals','stage rain heart'],
  aqua:['slash','pierce target','cross','grid pulse','order','heal','heal scan','heal pulse','stage cross heal'],
  kana:['beam stage','slash','slash flare','tears','pierce','cross','beam','stage pulse','triple','beam rain'],
  akane:['pages','scan beam','mirror pages','eye scan','pages pierce','grid pierce','grid pages','eye mirror','pages flare','mirror','pages beam','mirror nova'],
  mem:['spark','spark rise','spark down','spark branch','clock','film','signal','spark split','signal rain'],
  miyako:['gale','gale shield','gale grid','vortex','shield petals','vortex down','gale step','gale crown shield'],
  frill:['crescent','crescent flare','step target','step slash','eye flare','pierce crescent','crescent pulse','triple nova'],
  ryo:['pierce','target spark','pulse','heal','crescent pierce','step pierce','cross pierce flare','scan pulse','pierce beam cross','pierce triple beam nova'],
  ikuyo:['beam','stage pulse beam','beam heal','heal pulse','beam cross flare','stage crown','rain heal beam','stage rain crown nova heal'],
  seika:['beam','stage grid pulse','vortex pulse','shield stage','vortex target','shield beam','meteor cross flare','stage crown shield vortex nova'],
  pasan:['spark','signal pulse','spark target pierce','grid signal pulse','spark branch split','clock scan pulse','spark cross signal','grid signal spark rain nova']
}
export function roleSkills(id){return [...(signatures[id]?.[4]||[]),...(id==='char-akane'?['char-akane-solo-finale']:id==='char-pa-san'?['char-pa-san-gain-1','char-pa-san-gain-2']:[])]}
export function signatureFor(u,m={}){
  const id=m.skillId||m.raw?.id||''
  const key=id.startsWith('char-akane-')?'char-akane':m.raw?.演绎来源&&signatures[m.raw.演绎来源]?m.raw.演绎来源:u?.akaneAnalysis?.active?u.akaneAnalysis.role:u?.档案ID
  const data=signatures[key]
  if(!data)return null
  const [primary,gold,group,assets,skills]=data,role=group.split('-')[0]
  const solo=id==='char-akane-solo-finale'
  const index=skills.indexOf(id.startsWith('char-pa-san-gain-')?'char-pa-san-gain-boost':id)

  const ultimate=!!m.ultimate||id.startsWith('ult-')||index===skills.length-1||solo
  let cue=cues[role]?.[index] || (m.kind==='support'||m.kind==='healing'?'pulse':cues[role]?.[0]||'flare')
  if(id==='oshi-ruby-supernova'&&m.segments===4)cue='triple nova'
  if(id==='kana-active-02'&&u?.leading)cue='beam flare'
  if(id==='kana-active-05'&&u?.leading)cue='beam slash'
  if(id==='kana-active-08'&&u?.leading)cue='pierce nova beam'
  if(solo)cue='pages nova rain'
  if(id==='oshi-aqua-tactical-order')cue='order beam'
  const sprite={
    ruby:ultimate?3:/stage|step/.test(cue)?1:2,
    ai:ultimate?3:cue.includes('stage')?1:2,
    aqua:cue.includes('heal')?3:/grid|stage|order/.test(cue)?1:2,
    kana:cue==='tears'?3:/slash|cross|pierce|triple/.test(cue)?2:1,
    akane:ultimate||cue.includes('mirror')?3:/grid|scan/.test(cue)?1:2,
    mem:ultimate||cue==='signal'?3:/film|clock/.test(cue)?2:1,
    miyako:ultimate?3:/shield|grid/.test(cue)?1:2,
    frill:ultimate?3:cue.includes('step')?2:1
  }[role]
  const basic=/^basic-/.test(id)||/^char-.*-basic-/.test(id)||m.raw?.type==='basic'||m.name==='普通武器攻击'
  const mechanism=!basic&&(m.raw?.slotCost===0||/stage-switch|akane-analyze|akane-enact|tactical-order|wind-veil|set-domain|mark-step|full-cheer|prank|star-step|ai-encore|place-mirror|pact-dividend|sunflower-rescue|cross-reckon|bell-charge|plant-rose|quiet-slip|beat-dash|summon-spirit|quick-tint|place-pillar|gain-boost|gain-[12]$|hide-corner|small-sip|full-drink|knuckle-tap|starry-anchor|kitaura-burst/.test(id))
  const grade=ultimate?'ultimate':basic?'basic':mechanism?'mechanism':'active'
  if(role==='mutsumi'&&(id==='ult-mortis-crimson-finale'||u?.exp31State?.mode==='mortis'&&id!=='ult-mutsumi-puppet-theater'))
    return {role,cue,grade,primary:'#eb2451',gold:'#ffd69e',file:null,ultimate,mortis:true}
  return {role,cue,grade,primary:role==='miyako'?'#f14665':role==='kana'&&u?.leading?'#ff425c':primary,
    gold:role==='frill'?'#c878ff':role==='miyako'?'#99f6e4':role==='aqua'?'#dbf7ff':gold,
    file:assets[sprite]?.file||null,ultimate}
}
function texture(file){
  if(!file||typeof Image==='undefined')return null
  if(!signatureCache.has(file)){
    const img=new Image()
    signatureCache.set(file,img)
    img.onerror=()=>signatureCache.set(file,null)
    img.src=new URL('../../assets/effects/oshi/'+file,import.meta.url).href
  }
  return signatureCache.get(file)
}
export function primeSignature(source,meta){
  const entry=signatureFor(source,meta)
  if(entry?.file)texture(entry.file)
}
export function drawSignature(c,u,t,o,p,m,scale=1){
  const style=m.signature || signatureFor(u,m)
  if(!style||p<=0||p>=1||!t)return
  const {primary,gold,role,cue,file,ultimate}=style
  const soft=m.kind==='support'||m.kind==='healing'
  if(m.onBoard)drawRoleSeal(c,style,p,t,soft,scale)
  const has=k=>(!soft||['pulse','heart','shield','order','heal','crown','petals','rose','paint','clock','grid','stage','gale'].includes(k))&&cue.split(' ').includes(k)
  const tau=2*Math.PI,alpha=Math.sin(Math.PI*p),progress=easeOut((p-.27)/.65)
  const r=(ultimate?92:53)*(.43+.57*progress)
  const sx=((o?.x??t.x)-t.x)/scale,sy=((o?.y??t.y)-t.y)/scale
  const img=soft?null:texture(file)
  const path=(fn,color=primary,width=2,fill=false)=>{
    c.beginPath();fn();c.lineWidth=width;c.strokeStyle=color;c.shadowColor=color
    if(fill){c.fillStyle=color;c.fill()}else c.stroke()
  }
  const star=(x,y,size,n=4,color=gold,rot=0)=>{
    path(()=>{for(let i=0;i<n*2;i++){
      const a=rot+Math.PI*i/n,d=i%2?size*.23:size
      c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)
    }c.closePath()},color,1,true)
  }
  const line=(x,y,a,b,color,width)=>path(()=>{c.moveTo(x,y);c.lineTo(a,b)},color,width)
  const arc=(radius,angle=0,fraction=1,color=gold,y=0,tilt=0,squash=.45)=>{
    path(()=>c.ellipse(0,y,radius,radius*squash,tilt,angle,angle+tau*fraction),color,2)
  }
  const blade=(angle,size,color,width)=>{
    c.save();c.rotate(angle)
    path(()=>{c.moveTo(-size,0);c.quadraticCurveTo(size*.14,-size*.32,size,0);c.quadraticCurveTo(0,-size*.32+width, -size,0)},color,1,true)
    c.restore()
  }
  c.save()
  try{
    c.translate(t.x,t.y-(soft?22:46)*scale);c.scale(scale,scale);c.globalAlpha=alpha*(soft?.65:.92)
    c.globalCompositeOperation=soft?'source-over':'lighter';c.lineCap='round';c.lineJoin='round';c.shadowBlur=0
    if(img?.complete&&img.naturalWidth){
      c.save();c.globalAlpha*=.36;c.rotate((p-.5)*.9)
      c.drawImage(img,-r,-r,2*r,2*r);c.restore()
    }
    if(!m.onBoard&&(has('meteor')||has('step')||has('pierce')||has('branch'))){
      const f=clamp(p/.63),x=sx*(1-f),y=sy*(1-f)-(has('meteor')?Math.sin(f*Math.PI)*82:0)
      path(()=>{for(let j=0;j<=18;j++){
        const q=Math.max(0,f-j*.021)
        c.lineTo(sx*(1-q),sy*(1-q)-(has('meteor')?Math.sin(q*Math.PI)*82:0))
      }},primary,4)
      star(x,y,19,6,gold,p*3)
      if(has('step'))for(let j=0;j<3;j++)blade(-.45+j*.16,r*(.78+j*.21),j===1?gold:primary,5)
    }
    if(has('slash')||has('cross')||has('triple')||has('crescent')){
      const count=has('triple')?3:has('cross')?Math.min(3,Math.max(2,m.segments||2)):1
      for(let i=0;i<count;i++){
        const phase=clamp((p-.18-i*.15)/.38)
        if(!phase)continue
        c.save();c.globalAlpha*=Math.sin(phase*Math.PI)*.75+.25
        const color=i===2&&role==='ruby'?'#66d4ff':i%2?gold:primary
        if(has('crescent'))arc(r*1.4,-p*6,.64,color,0,-.42,.48)
        else blade([-.65,.68,-.08][i],r*(.6+phase),color,9)
        c.restore()
      }
    }
    if(has('beam')||has('rain')){
      const n=has('rain')?9:3
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*r*.25,y=-r*2.6+((p*1.4+i*.417)%1)*r*3.5
        line(x*.6,y-r,x,y,i%2?primary:gold,1.5)
        star(x,y,5+i%3,4,i%2?gold:primary)
      }
    }
    if(has('strings')){
      for(let i=-2;i<=2;i++)path(()=>{for(let j=-12;j<=12;j++)c.lineTo(j*6,i*6+Math.sin(p*14+j*.8)*21*(1-Math.abs(j)/12))},i?primary:gold,2)
    }
    if(has('paint')||has('rose')){
      for(let i=0;i<9;i++){
        const a=i*tau/9+p*1.5
        c.save();c.rotate(a);c.translate(0,r*(has('rose')?.57:.78));c.rotate(.6)
        path(()=>c.ellipse(0,0,5,13,0,0,tau),has('rose')?i%2?primary:gold:['#fb4a65','#339dff','#ffc83f'][i%3],1,true)
        c.restore()
      }
    }
    if(has('stage')||has('pulse')){
      c.save();c.translate(0,soft?10:34);c.scale(1,(t.tilt||.4)/.4)

      const n=has('pulse')||has('nova')?3:1
      for(let j=0;j<n;j++)arc(r*(.75+((p*2+j/3)%1)),0,1,j===1?gold:primary,12,0,.32)
      if(has('stage'))for(let i=0;i<6;i++){
        const a=i*tau/6+p,b=a+tau/3
        line(r*Math.cos(a),r*.32*Math.sin(a)+12,r*Math.cos(b),r*.32*Math.sin(b)+12,gold,1)
      }
      c.restore()
    }
    if(has('heart')){
      path(()=>{c.moveTo(0,r*.65);c.bezierCurveTo(-r*1.6,-r*.4,-r*.5,-r,0,-r*.4);c.bezierCurveTo(r*.5,-r,r*1.6,-r*.4,0,r*.65)},'#ff83ba',3)
      star(0,-r*.1,r*.3,6)
    }
    if(has('eye')||has('target')){
      arc(r,p,1,primary,0,has('eye')?-.25:0,has('eye')?.4:1)
      star(0,0,r*.55,4,gold,p*.2)
      for(let i=0;i<4;i++){const a=i*tau/4;line(.75*r*Math.cos(a),.75*r*Math.sin(a),1.28*r*Math.cos(a),1.28*r*Math.sin(a),gold,1.5)}
    }
    if(has('order')){
      const mode=m.raw?.orderMode
      if(mode==='move')for(const x of [-18,8])path(()=>{c.moveTo(x-6,-20);c.lineTo(x+14,0);c.lineTo(x-6,20)},gold,4)
      else if(mode!=='defend'){line(-21,21,21,-21,gold,5);line(-22,2,-3,21,primary,4)}
    }
    if(has('shield')||has('order')&&m.raw?.orderMode==='defend'){
      path(()=>{for(let i=0;i<6;i++)c.lineTo(r*.82*Math.sin(i*tau/6),r*Math.cos(i*tau/6));c.closePath()},gold,3)
    }
    if(has('heal')){
      const y=(.6-p)*40
      line(-16,y,16,y,'#34d399',7);line(0,y-16,0,y+16,'#34d399',7)
      path(()=>{for(const [x,z] of [[-50,0],[-28,0],[-24,-10],[-18,9],[-12,0],[43,0]])c.lineTo(x,y+z+28)},'#99ffdf',1.5)
    }
    if(has('scan'))line(-r,r*(1-2*p),r,r*(1-2*p),'#baf7ff',3)
    if(has('grid'))for(let i=-1.5;i<=1.5;i++){
      line(-r,r*i/3,r,r*i/3,primary,1.5);line(r*i/1.5,-r*.5,r*i/1.5,r*.5,gold,1)
    }
    if(has('pages')||has('mirror')||has('film')){
      const n=has('mirror')?2:6
      for(let i=0;i<n;i++){
        c.save();c.rotate(i*tau/n+p*2);c.translate(r*.73,0)
        path(()=>c.rect(-8,-13,16,26),i%2?gold:primary,2)
        for(let j=-1;j<=1;j++)line(-5,j*4,5,j*4,'#d4edff',1)
        c.restore()
      }
    }
    if(has('spark')||has('split')||has('signal')){
      if(m.onBoard){
        for(let j=0;j<3;j++)path(()=>{for(let i=0;i<=10;i++){
          const a=j*tau/3+i*.22+p*3,d=r*(.82+.19*Math.sin(i*11+p*25))
          c.lineTo(Math.cos(a)*d,Math.sin(a)*d*.75)
        }},j%2?gold:primary,2.6)
      }else path(()=>{for(let i=0;i<=20;i++)c.lineTo(sx*i/20,sy*i/20+(i%2?9:-7)*Math.sin(p*18+i))},gold,2.5)
      path(()=>{for(const [x,y] of [[.36,-1],[-.45,0],[.12,0],[-.2,.94],[.57,-.21],[.12,-.21],[.36,-1]])c.lineTo(r*x,r*y)},primary,3)
      if(has('signal'))for(let i=0;i<3;i++)arc(r*(.7+i*.3),-2.4,.25,gold,0,0,1)
    }
    if(has('clock')){arc(r,0,1,primary,0,0,1);line(0,0,r*.8*Math.sin(p*8),-r*.8*Math.cos(p*8),gold,3);line(0,0,0,-r*.5,primary,4)}
    if(has('gale')||has('vortex')){
      for(let i=0;i<4;i++)arc(r*(.5+i*.23),p*7+i,.7,i%2?gold:primary,has('vortex')?-i*22:8-i*6,-.24,.28)
    }
    if(has('crown'))path(()=>{for(const [x,y] of [[-1,-1],[-.45,-.55],[0,-1.18],[.45,-.55],[1,-1],[.75,-.3],[-.75,-.3],[-1,-1]])c.lineTo(x*r*.7,y*r)},'#ffda91',3)
    if(has('rise')||has('down'))for(let i=0;i<2;i++){
      const sign=has('rise')?-1:1,y=sign*(r*p+i*14)
      line(-14,y-12*sign,0,y,gold,3);line(14,y-12*sign,0,y,gold,3)
    }
    if(has('tears')||has('petals'))for(let i=0;i<(has('tears')?3:9);i++){
      const a=i*2.39+p*4
      star(r*Math.sin(a),r*Math.cos(a)-p*26,9,4,i%2?gold:'#b9eaff',a)
    }
    if(has('nova')||has('flare')){
      const k=Math.sin(Math.PI*clamp((p-.48)/.52))
      star(0,0,r*k*(ultimate?1.85:.9),4,primary,role==='frill'?.63:0)
      star(0,0,r*k,6,gold,p*.8)
    }
    const n=ultimate?19:6+Math.min(4,Math.floor((u?.starlight100||0)/2500))
    c.shadowBlur=0
    for(let i=0;i<n;i++){
      const a=i*2.4+p*1.4,d=r*(.45+(i*13%17)/18)
      star(Math.cos(a)*d,Math.sin(a)*d-18*p,2+i%4,4,i%2?primary:gold)
    }
  }finally{c.restore()}
}

// Project each emblem around its owner's ground point. Attacks and aid share
// geometry, while aid uses the normal blend mode and a gentle upward drift.
function drawRoleSeal(c,style,p,point,soft=false,scale=1){
 if(!style||p<=0||p>=1||!point)return
 const {role,primary,gold,grade}=style,ult=grade==='ultimate'
 const alpha=Math.sin(Math.PI*p),r=grade==='basic'?23:ult?62:41
 const line=(d,ink=gold,w=2.4,fill=false)=>{
   c.beginPath();d(c);c.strokeStyle=ink;c.lineWidth=w
   if(fill){c.fillStyle=ink;c.fill()}else c.stroke()
 }
 const oval=(x,y,rx,ry,a=0,color=gold,fill=false)=>line(q=>q.ellipse(x,y,rx,ry,a,0,TAU),color,2,fill)
 const spoke=(n,draw)=>{for(let i=0;i<n;i++){c.save();c.rotate(i*TAU/n);draw(i);c.restore()}}
 const ray=(x,y,X,Y,col=gold,w=2.5)=>line(q=>{q.moveTo(x,y);q.lineTo(X,Y)},col,w)
 const gem=(x,y,a,b,col)=>line(q=>{q.moveTo(x-a,y);q.lineTo(x,y-b);q.lineTo(x+a,y);q.lineTo(x,y+b);q.closePath()},col,1,true)
 c.save()
 try{
  c.translate(point.x,point.y-(soft?26+42*p:43)*scale)
  const z=scale*(.64+.36*easeOut(p))
  c.scale(z,z);c.globalAlpha=alpha*(soft?.82:.95);c.lineCap='round';c.lineJoin='round'
  switch(role){
   case 'megumi':
    for(const dir of [-1,1]){c.save();c.scale(dir,1);line(q=>{q.moveTo(-r,r*.55);q.quadraticCurveTo(0,-r*.16,r,-r*.82);q.quadraticCurveTo(r*.16,r*.24,-r,r*.55)},dir>0?gold:primary,1,true);c.restore()}break
   case 'eriri':
    spoke(3,i=>{const ink=['#ff637b','#52cfff','#ffd255'][i];oval(0,-r*.57,r*.34,r*.49,.4,ink,true);ray(0,-r*.6,r*.18,-r*1.32,ink,4)});break
   case 'utaha':
    spoke(6,i=>oval(0,-r*.48,r*.26,r*.49,.35,i%2?primary:gold))
    line(q=>{for(let i=0;i<56;i++){const a=i*.18,d=r*i/105;q.lineTo(Math.cos(a)*d,Math.sin(a)*d)}},primary,4);break
   case 'izumi':
    spoke(5,i=>oval(0,-r*.5,r*.21,r*.36,.18,['#ff94b3','#8ce9da','#ffd483'][i%3],true))
    gem(0,0,7,11,gold);break
   case 'michiru':
    spoke(3,i=>line(q=>{q.moveTo(-6,0);q.lineTo(9,-r*.48);q.lineTo(-7,-r*.36);q.lineTo(5,-r*1.31)},i?primary:gold,3));break

   case 'shizuka':
    oval(0,0,r*.8,r*.8);ray(0,-r,0,r,gold,6);ray(-r*.53,-r*.23,r*.53,-r*.23,gold,5)
    if(!soft)spoke(8,()=>ray(0,r,0,r*(1.3+p),primary,4));break
   case 'haruno':
    oval(0,0,r*.55,r,.17);oval(0,0,r*.46,r*.83,.17,primary)
    line(q=>{q.moveTo(0,-r*.8);q.quadraticCurveTo(-r*.89,0,0,r*.8);q.quadraticCurveTo(-r*.45,0,0,-r*.8)},primary,1,true)
    gem(0,-r,6,11,gold);gem(0,r,6,11,gold);break
   case 'saki':
    spoke(6,i=>{const d=r*(soft?.7:.52+p*.95);gem(0,d,r*.135,r*.52,i%2?gold:primary);ray(0,0,0,d+r*.26,gold,1.6)})
    break
   case 'iroha':
    for(const dir of [-1,1]){const wing=r*(.72+.27*Math.cos(p*13))
     oval(dir*wing*.48,-r*.25,wing*.31,r*.54,dir*.72,primary,true)
     oval(dir*wing*.39,r*.37,wing*.26,r*.36,-dir*.67,gold,true)
     ray(0,0,dir*wing*.38,-r*.79,gold,1.7)
    }
    oval(0,0,r*1.25,r*.93,0,gold);break
   case 'yui':
    spoke(12,i=>oval(0,r*.62,r*.15,r*.37,.14,i%2?primary:gold,true))
    oval(0,0,r*.28,r*.28,0,'#a45826',true);break

   case 'ai':
    spoke(5,()=>{gem(0,r*.65,r*.17,r*.54,primary);gem(0,r*.55,r*.06,r*.34,gold)})
    oval(0,0,r*.17,r*.17,0,gold,true);break
   case 'ruby':
    for(const dir of [-1,1]){
      const x=dir*r*.5,y=dir*r*.32;gem(x,y,8,15,dir>0?gold:primary)
      gem(x,y,15,5,dir>0?gold:primary)
      line(q=>{q.moveTo(x,y);q.quadraticCurveTo(x+r*.96,y-r*.35,x+r*1.7,y-r*1.68)},dir>0?gold:primary,3)
    }break
   case 'aqua':
    oval(0,0,r*.75,r*.75);spoke(4,()=>ray(0,r*.5,0,r*1.2,primary,4))
    gem(0,0,r*.18,r*.25,gold);break
   case 'kana':
    for(const dir of [-1,1])line(q=>{q.moveTo(dir*r*.14,-r*1.8);q.lineTo(dir*r*.93,r*.6);q.lineTo(0,r*.45);q.closePath()},dir===1?primary:gold,1,true)
    oval(0,r*.64,r,r*.22);break
   case 'mem':
    for(let i=-2;i<3;i++)ray(r*i*.31,8,r*i*.31,-r*(.38+.55*Math.abs(Math.cos(p*9+i))),i%2?gold:primary,6)
    line(q=>{q.moveTo(-r,0);q.quadraticCurveTo(0,r*1.66,r,0)},gold,3);break
   case 'miyako':
    for(let i=-1;i<=1;i++)line(q=>{q.moveTo(-r,i*13);q.bezierCurveTo(-r*.38,-r*.52+i*13,r*.76,r*.37+i*13,r,-r*.58+i*13)},i?gold:primary,i?2:5)
    break
   case 'frill':
    gem(0,0,r*.34,r*.89,gold);gem(0,0,r*.22,r*.78,primary)
    line(q=>q.ellipse(0,0,r*1.4,r*.4,-.7,.4,4.73),primary,4);break
   case 'akane':
    for(const dir of [-1,1]){
     line(q=>{q.moveTo(0,r*.65);q.lineTo(dir*r*.94,r*.3);q.lineTo(dir*r*.94,-r*.84);q.lineTo(0,-r*.55);q.closePath()},dir>0?primary:gold)
     for(let i=-1;i<=1;i++)ray(dir*r*.18,i*9,dir*r*.79,i*9-6,gold,1.4)
    }break

   case 'hitori':
    for(let i=-2;i<=2;i++)line(q=>{for(let j=-16;j<=16;j++)q.lineTo(j*r/11,i*7+Math.sin(j*.65+p*9)*r*.44*(1-Math.abs(j)/16))},i?primary:gold,i?2:4)
    break
   case 'nijika':
    oval(0,0,r,r*.38);oval(0,9,r,r*.38,0,primary)
    for(let i of [-1,1])ray(i*r,-r,i*6,-3,gold,4)
    break
   case 'ryo':
    for(let i=-1.5;i<=1.5;i++)ray(-r*1.45,i*8,r*1.45,i*8,primary,2)
    ray(-r+2*r*p,-r*.62,-r+2*r*p,r*.62,gold,5);break
   case 'ikuyo':
    oval(0,0,r*.44,r*.44,0,gold,true);spoke(12,i=>ray(0,r*.58,0,r*(i%2?.8:1.24),i%2?primary:gold,3));break
   case 'seika':
    oval(0,0,r*1.2,r*.36,.52,primary);oval(0,0,r*1.2,r*.36,-.52);gem(0,0,r*.3,r*.68,gold);break
   case 'pasan':
    for(let j=-3;j<=3;j++){const x=j*r/3,y=Math.sin(p*5+j)*r*.54;ray(x,-r*.72,x,r*.72,primary,2);ray(x-4,y,x+4,y,gold,5)}break
   case 'kikuri':
    line(q=>{q.moveTo(-r,0);q.bezierCurveTo(-r*.4,r*1.6,r*1.8,0,r*.6,-r);q.quadraticCurveTo(r*.63,r*.76,-r,0)},primary,2,true)
    for(let j=0;j<6;j++)oval(Math.sin(j*4)*r,(.44-j*.2-p)*r,2+j%3,5,.25,gold,true)
    break
  }
 }finally{c.restore()}
}
export function drawCastSeal(c,plan,time){
 const {meta,impact}=plan,style=meta.signature
 if(!style||plan.movement)return
 const origin=plan.models.get(plan.source)?.point
 if(!origin)return
 const soft=meta.kind!=='attack',p=clamp(time/impact)
 if(p<1&&['mechanism','ultimate'].includes(style.grade)){
   drawRoleSeal(c,style,p,origin,true,origin.scale)
 }
 if(style.grade==='ultimate'&&time>=impact){
   const k=clamp((time-impact)/(plan.duration-impact))
   const center=plan.aim||origin
   c.save();c.translate(center.x,center.y)
   c.scale(center.scale,center.scale*center.tilt)
   c.strokeStyle=style.primary;c.globalAlpha=Math.sin(k*Math.PI)*(soft?.48:.72)
   c.lineWidth=3
   const r=(92+Math.min(plan.polygons.length,18)*14)*(.5+.5*easeOut(k))
   for(let i=0;i<2;i++){
     c.beginPath();c.arc(0,0,r+i*16,0,TAU);c.stroke()
     c.setLineDash([10,7,2,7]);c.strokeStyle=style.gold
   }
   c.restore()
 }
}


// Geometry has already been projected by the board renderer. These paths
// consume committed hits and never select targets or do collision checks.
export function drawBoardAccent(c,plan,time){
 const {impact,axis,mirrors,aid,meta}=plan
 const source=plan.models.get(plan.source)?.point
 const dt=time-impact
  if(meta.skillId==='ult-saki-frost-final-ledger'&&dt>=0){
    const first=plan.strikes.find(h=>!h.miss&&h.target&&h.actor===plan.source)
    const b=first?.target.point
    if(b)for(let i=1;i<5;i++){
      const k=(time-first.at-i*108)/174
      if(k<0||k>1)continue
      c.save();c.translate(b.x,b.y-50*b.scale);c.rotate(i*Math.PI/3)
      c.globalAlpha=Math.sin(Math.PI*k);c.strokeStyle='#b5fbff';c.lineWidth=5
      c.beginPath();c.moveTo(-84,10);c.lineTo(81,-10);c.stroke()
      c.fillStyle='#5edcff';c.beginPath();c.moveTo(42,0);c.lineTo(82,-17);c.lineTo(71,7);c.fill();c.restore()
    }
  }
 if(axis?.length&&source&&dt>-265&&dt<490){
  const k=clamp((dt+265)/755),end=axis.at(-1)
  c.save();c.lineCap='round';c.globalAlpha=Math.sin(Math.PI*k)
  for(const sign of [-1,1]){
   const far=end[sign+1]
   if(!far)continue
   c.beginPath();c.moveTo(source.x,source.y-37)
   c.quadraticCurveTo(axis[0][1].x,axis[0][1].y-37,far.x,far.y-37)
   c.lineTo(end[1].x,end[1].y-37);c.closePath()
   c.fillStyle='#ff93362b';c.fill();c.strokeStyle='#ffb976';c.lineWidth=3;c.stroke()
  }
  for(const [w,ink] of [[35,'#ff912a66'],[16,'#ffce4a'],[5,'#fffce2']]){
   c.beginPath();c.moveTo(source.x,source.y-37);c.lineTo(end[1].x,end[1].y-37)
   c.strokeStyle=ink;c.lineWidth=w*(.25+.75*Math.sin(Math.PI*k));c.stroke()
  }
  c.restore()
 }
 for(const h of plan.strikes){
  const age=time-h.at,b=h.target?.point,a=h.attacker?.point
  if(!a||!b||h.miss||age< -h.reach||age>450)continue
  if(h.refracted?.length&&age<175){
   const path=[a,...h.refracted,b]
   c.save();c.lineJoin='round';c.globalAlpha=clamp(1-age/175)
   const fraction=clamp((age+h.reach)/h.reach)*(path.length-1)
   for(const [w,ink] of [[10,'#ff497688'],[3,'#fff2c0']]){
    c.beginPath();c.moveTo(a.x,a.y-62)
    for(let i=1;i<path.length&&i<=Math.ceil(fraction);i++){
     const l=path[i-1],r=path[i],k=clamp(fraction-i+1)
     const y1=l.y-(i===1?62:40),y2=r.y-(i===path.length-1?59:40)
     c.lineTo(l.x+(r.x-l.x)*k,y1+(y2-y1)*k)
     if(i<path.length-1&&k===1){
       c.moveTo(r.x-18,r.y-13);c.lineTo(r.x+18,r.y-67);c.moveTo(r.x,r.y-40)
     }
    }
    c.strokeStyle=ink;c.lineWidth=w;c.stroke()
   }
   c.restore()
  }
  if(h.meta.signature?.role==='saki'&&age>=0&&age<280){
   c.save();c.translate(b.x,b.y-52*b.scale);c.rotate(h.index*Math.PI/3)
   const p=age/280
   c.globalAlpha=1-p;c.strokeStyle='#acfbff';c.lineWidth=(h.index===1&&meta.ultimate)?8:3
   c.beginPath();c.moveTo(-67,26);c.lineTo(67,-26);c.stroke()
   if(h.shatter||(h.index===1&&meta.ultimate)){
    for(let i=0;i<13;i++){
     c.rotate(2.4);const d=20+95*p
     c.fillStyle=i%2?'#cbfbff':'#56caff';c.beginPath();c.moveTo(d,0);c.lineTo(d+19,-6);c.lineTo(d+8,8);c.fill()
    }
   }
   c.restore()
  }
 }
 for(const event of aid){
  const a=event.from,b=event.to,p=(time-event.at)/event.span
  if(!b||p<0||p>1)continue
  c.save();c.globalAlpha=Math.sin(p*Math.PI)
  if(a){
   c.beginPath();c.moveTo(a.x,a.y-23);c.quadraticCurveTo((a.x+b.x)/2,Math.min(a.y,b.y)-135,b.x,b.y-20)
   c.lineWidth=3;c.strokeStyle=event.kind==='pact'?'#ffdb70':'#ffdcb1';c.stroke()
  }
  c.translate(b.x,b.y-30-38*p)
  if(event.kind==='rescue'){
   for(const flip of [-1,1])for(let j=0;j<5;j++){
    c.save();c.scale(flip,1);c.rotate(j*.22)
    c.fillStyle=j%2?'#ffe697':'#fff3cb'
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(20,-44,84-j*5,-75+24*(1-p));c.quadraticCurveTo(61,-7,0,0);c.fill();c.restore()
   }
  }else if(event.kind==='mirror'){
   c.strokeStyle='#ff729c';c.lineWidth=4;c.beginPath();c.ellipse(0,0,21,36,.12,0,TAU);c.stroke()
  }else{
   c.strokeStyle='#ffda6e';c.lineWidth=3;c.beginPath();c.ellipse(0,19,28+p*39,11+p*12,0,0,TAU);c.stroke()
  }
  c.restore()
 }
}


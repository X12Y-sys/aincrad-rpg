import {roseOrder} from './rose-field.js';
import {prepareScore,scoreFrame,stopScore} from './role-score.js';
import { cropSvg } from '../portrait/svg-cropper.js';
import { drawBoardAccent, drawCastSeal, drawTacticalVfx, drawBoardTrail, drawFieldPulse, signatureFor, resolveVfxPalette, primeSignature } from './tactical-vfx-kit.js';

/**
 * Board-space animation clock. All poses and counters are presentation only.
 * Combat is committed by CombatEngine before any frame is drawn.
 */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, Number(v) || 0));
const livingUnit = u => (Number(u?.当前资源?.生命) || 0) > 0 && !u?.濒死 && !u?.downed && !u?.永久死亡 && !u?.退场;
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeInOut = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const hash = n => { const x = Math.sin((Number(n) || 1) * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const hitFreezeMs = { 轻: 70, 中: 115, 重: 170, 极重: 250 };
const hitAftermathMs = { 轻: 60, 中: 150, 重: 240, 极重: 340 };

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
  const signatureElements = {
    'char-oshi-ai':'light', 'char-akane':'spirit', 'char-oshi-kana':'light',
    'char-oshi-ruby':'light', 'char-oshi-aqua':'water', 'char-oshi-mem':'lightning','char-oshi-miyako':'wind','char-oshi-frill':'spirit',
    'char-ryo':'ice', 'char-ikuyo':'light', 'char-seika':'light', 'char-pa-san':'lightning',
    'char-kikuri':'fire', 'char-hitori':'lightning', 'char-nijika':'light',
    'char-eriri':'fire', 'char-utaha':'spirit', 'char-megumi':'wind', 'char-izumi':'light', 'char-michiru':'lightning'
  };
  const configuredElement = damage.元素 ?? skill.元素 ?? skill.属性;
  const element = normalizeElement(configuredElement);
  const ownerEffect = skill.id && skill.名称 !== '普通武器攻击' ? signatureElements[actor.akaneAnalysis?.active?actor.akaneAnalysis.role:actor.档案ID] : null;
  const weapon = weaponFamily(skill, actor);
  const rawCrit = skill.暴击 ?? damage.暴击;
  const critical = rawCrit === true || rawCrit === '是';
  const rawRate = Number(skill.暴击率 ?? damage.暴击率 ?? 0) || 0;
  const criticalRate = Math.max(0, Math.min(1, rawRate > 1 ? rawRate / 100 : rawRate));
  const control = statusEffects.length > 0 || effects.some(e => /控制|眩晕|定身|冻结|沉默|束缚/.test(`${e?.类型 || ''}${e?.状态?.名称 || e?.状态名称 || ''}`));
  const shape = shapeFamily(skill);
  return {
    skillId:skill.id, name: String(skill.名称 || '技能'),
    weapon,
    element,
    presentationElement: element === 'neutral' && ownerEffect ? ownerEffect : element,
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
  for(const p of state.pillars||[])if(p.side!==unit.阵营)blocked.add(key({列:p.col,行:p.row}))
  for(const p of [...(map.blockedCells||[]),...(map.阻挡格||[])])blocked.add(key({列:p.列??p.x,行:p.行??p.y}))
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

export function computeRangePreview(engine, actorName, skillName, point = null, state = null, selectedTarget = null, options = {}) {
  const aimCells = engine?.可选落点?.(actorName, skillName,point??options) || [];
  const current = state || engine?.获取状态?.();
  const actor = current?.单位?.find(u => u.出场称呼 === actorName);
  let skill = actor?.技能?.find(s => s.名称 === skillName);
  if(skill&&engine?._扩展准备)try{skill=engine._扩展准备(actor,skill,point??options)}catch{}
  const occupies = (unit, cell) => GridCells(unit).some(p => p.列 === cell?.列 && p.行 === cell?.行);
  const friendlyTarget = /^(友方|己方)/.test(String(skill?.目标 || ''));
  const clickedUnit = point ? current?.单位?.find(u => presentUnit(u) &&
    (!selectedTarget || u.出场称呼 === selectedTarget) &&
    (skill?.作用自身 !== '否' || u.出场称呼 !== actorName) &&
    (friendlyTarget ? u.阵营 === actor?.阵营 : u.阵营 !== actor?.阵营) && occupies(u, point)) : null;
  const targetName = skill?.目标==='指定位置'?undefined:skill?.目标 === '自己' ? actorName : selectedTarget ?? clickedUnit?.出场称呼;
  const impactCells = point ? (engine?.范围格?.(actorName, skillName, point) || []) : [];
  let preview = point ? engine?.预览?.(actorName, skillName, point, targetName, true) || null : null
  const recorded=preview?.预览事件
  if(recorded){const {预览事件,...snapshot}=preview;preview=snapshot}
  const targets = (preview?.目标 || (clickedUnit ? [clickedUnit.出场称呼] : [])).map(name => current?.单位?.find(u => u.出场称呼 === name)).filter(Boolean);
  const targetCells = targets.flatMap(u => {
    const n = u.体型 === 2 ? 2 : 1, p = u.位置;
    return Array.from({ length: n * n }, (_, i) => ({ 列: p.列 + i % n, 行: p.行 + Math.floor(i / n) }));
  });
  const key = p => `${p.列},${p.行}`;
  const hitCells = [...new Map([...impactCells, ...targetCells].map(p => [key(p), p])).values()];
  // Read the engine's isolated simulation. Never extrapolate damage from the UI.
  const events=preview?.合法 ? recorded??engine.预测行动?.(actorName,skillName,point,targetName)?.事件??[] : []
  return { aimCells, impactCells, hitCells, targets, preview, skill, events };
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

export function combatLabels(events){
  const out=[],hits=new Map(),delta=n=>n>0?'+'+n:String(n)
  let pulse=0
  for(const [eventIndex,e] of events.entries()){
    const name=e.目标||e.行动者,t=e.类型,n=Math.round(e.数值??e.变化??e.回复量??e.护盾??e.伤害??0)
    if(!name)continue
    const row=hits.get(name)||{count:0,sum:0}
    let delay=Math.max(0,row.count-1)*110
    const add=(text,kind='status')=>out.push({name,text,kind,delay,eventIndex,point:t==='邻柱回响'?e.落点:null})
    if(t==='伤害'){
      const hp=Math.round(e.生命损失??e.实际损失??n),crit=e.暴击===true||e.暴击==='是'
      delay=row.count++*110
      row.sum+=hp
      hits.set(name,row)
      const tag=(e.克制?'克制 ':'')+(e.破防?'破防 ':'')+(crit?'暴击 ':'')
      if(/补刀|追击|追震|雷闪穿行/.test(e.技能名称))add(e.技能名称.split('·').find(s=>/补刀|追击|追震|雷闪穿行/.test(s)),'status amber')
      if(e.技能名称==='共鸣爆音')add('共鸣爆音!')
      if(hp||!e.护盾损失)add(tag+'-'+hp+(crit?'!':''),crit?'crit':e.伤害类型==='魔法'?'magic':'physical')
      if(e.护盾损失)add('吸收 -'+e.护盾损失,'shield')
    }else if(t==='闪避')add('闪避')
    else if((t==='恢复'||t==='治疗')&&n){
      if(!e.资源||e.资源==='生命')add((e.来源==='吸血'?'吸血 ':'')+delta(n)+' HP','heal')
      else add((e.资源==='专注值'?'专注':'MP')+' '+delta(n),'status resource')
    }else if(t==='资源支付'){
      const costs=Object.entries(e.支付||{}).filter(([,v])=>v).map(([k,v])=>({专注值:'专注',魔力:'MP'}[k]||k)+' -'+v)
      if(costs.length)add(costs.join(' · '),'status resource')
    }else if((t==='护盾'||t==='获得护盾')&&n)add('护盾 +'+n,'shield')
    else if(t==='护盾消耗'&&n)add('护盾 -'+n,'shield')
    else if(t==='生命代价'&&n)add('代价 -'+n+' HP','cost')
    else if(t==='失衡增加'&&n)add('失衡 '+delta(n),'status amber')
    else if(t==='失衡')add('失衡 BREAK!','status amber')
    else if(t==='鬼神锁血')add('鬼神锁血 1 HP!','status amber')
    else if(t==='锁血')add('锁血 1 HP!','status amber')
    else if(t==='净化'&&e.数量>0)add('净化 '+e.数量+' 项','status resource')
    else if(['门禁斥力','满推过载','太阳满溢','被虹夏敲了一下'].includes(t)||t==='撞障重拍'||t==='邻柱回响'){if(t==='邻柱回响')delay=pulse++*110;add(t+'!','status amber')}
    else if(['BPM','醉意','临时AP','节奏结算'].includes(t)&&n)add(({临时AP:'临时 AP',节奏结算:'AP'}[t]||t)+' '+delta(n),'status resource')
    else if(['完美对手戏','华丽谢幕','代为承伤','危机预案','应援接棒','逆风','破绽','风障保护','一击断影','持续营业中','抢占节奏','星光','演绎','置顶破碎','热搜置顶','奇迹舞台'].includes(t))add(t,'status amber')
    else if(t==='状态施加'&&e.状态名称!=='醉意')add(e.状态名称||'状态')
    else if(['濒死','永久死亡','濒死救援'].includes(t))add(t)
  }
  for(const [name,r] of hits)if(r.count>1)out.push({name,text:'合计 -'+r.sum,kind:'total',delay:r.count*110})
  return out
}

const nameOf = unit => unit?.出场称呼;
const same = (a,b) => a && b && a.列 === b.列 && a.行 === b.行;
const validCell = p => p && Number.isFinite(p.列 + p.行) && p.行 > 0 && p.列 > 0;
const distance = (a,b) => Math.hypot(a.列 - b.列, a.行 - b.行);
const pigment = {red:'#ff506c',blue:'#48b4ff',yellow:'#ffcf49'};

// Some actions (e.g. 擦肩步) commit the destination without a 位移 event.
// Subdivide only the missing spans. Never pathfind or apply an action in the renderer.
function movementPath(events, unit, start) {
  if (!unit) return [];
  const path = [];
  const append = b => {
    const a = path.at(-1);
    if (!validCell(b) || same(a,b)) return;
    const count = a ? Math.ceil(Math.max(Math.abs(a.列-b.列), Math.abs(a.行-b.行))) : 1;
    for (let i=1; i<count; i++) path.push({列:Math.round(lerp(a.列,b.列,i/count)),行:Math.round(lerp(a.行,b.行,i/count))});
    path.push(b);
  };
  for (const e of events) {
    if (!['移动','位移'].includes(e.类型) || (e.目标 || e.行动者)!==nameOf(unit)) continue;
    append(e.起点);
    for (const p of e.路径 || []) append(p);
    append(e.终点);
  }
  if (!path.length) append(start);
  append(unit.位置);
  return path;
}

function fieldSequence(events, before, state, at, cast,skill) {
  const marks = [];
  const cell = m => ({列:m.col, 行:m.row});
  const add = (kind,pos,time,color,burst=false,from=null,phase=null) => {
    if (validCell(pos)) marks.push({kind,pos,at:time,color,burst,from,phase});
  };
  const roses = state.roseMarks || [];
  const old = before.roseMarks || [];
  const removed = old.filter(a=>!roses.some(b=>b.id===a.id));
  for (const a of roses) if(a.mature && old.some(b=>a.id===b.id&&!b.mature))
    add('rose',cell(a),at,'#ff7595',false,null,a.standby?'watch':'bloom');
  for(const p of state.pillars || []) if (p.anchor && !(before.pillars||[]).some(a=>a.id===p.id))
    add('anchor',cell(p),at,'#fd9865');
  let drum, wave=0;
  for(const e of events){
    if(e.类型==='召唤') add('spirit',e.位置,at,pigment[e.颜色]||'#f8d487',false,cast?.施术位置);
    if(e.类型==='风障领域') add('wind',e.落点,at,'#84e9d5');
    if(e.类型==='节拍音柱') add('drum',e.落点,at,'#ffce55');
    if(e.类型==='埋设伏笔'){
      add('rose',e.位置,at-90,e.熟成?'#f8456d':'#d48afa',false,cast?.施术位置,e.熟成?'bloom':'bud');
      if(!roses.some(a=>same(cell(a),e.位置))||events.slice(events.indexOf(e)+1).some(next=>next.类型==='埋设伏笔'&&same(next.位置,e.位置))) removed.push({col:e.位置.列,row:e.位置.行,mature:e.熟成,ownerId:e.行动者});
    }
    if(e.类型==='主鼓浪'||e.类型==='邻柱回响'){
      add('drum',e.落点,at+wave++*300,'#ffce55',true,drum);
      drum=e.落点;
    }
  }
  // Marks can also leave the board through expiry and defeat. A missing mark
  // is not enough evidence to show damage. Keep the array in placement order.
  const manual=skill.id==='skill-utaha-detonate-close'
  const finale=skill.id==='ult-utaha-metronome-finale'
  const detonations=events.filter(e=>e.类型==='伤害'&&/伏笔/.test(e.技能名称||e.技能))
  const placed=events.some(e=>e.类型==='埋设伏笔')
  const forced=manual||finale||placed
  const hasTrigger=m=>detonations.some(e=>{
    if(m.ownerId&&e.行动者!==m.ownerId)return false
    const u=(state.单位||[]).find(u=>u.出场称呼===e.目标)
    return !u?.位置||Math.max(Math.abs(m.col-u.位置.列),Math.abs(m.row-u.位置.行))<=1
  })
  const ordered=[],pending=removed.map(m=>finale?{...m,mature:true}:m)
  if(manual)ordered.push(...roseOrder(pending,cast?.落点,skill.variant==='all'))
  if(!forced&&detonations.length){
    for(const m of pending)if(!ordered.includes(m)&&hasTrigger(m)){
      const available=pending.filter(b=>!ordered.includes(b))
      const start=m.standby||m.mature?m:{...m,mature:true}
      const chain=roseOrder(available.map(b=>b===m?start:b),cell(m))
      ordered.push(...chain.map(b=>b===start?m:b))
    }
  }
  for(const m of roseOrder(pending,null,true)){
    if(ordered.includes(m))continue
    const unit=state.单位?.find(u=>u.出场称呼===m.ownerId)
    if(!forced&&(m.standby||unit?.当前资源?.生命<=0)){
      add('rose',cell(m),at,'#d99692',false,null,'fade')
    }else ordered.push(m)
  }
  let prev=null
  for(const [i,m] of ordered.entries()){
    const pos=cell(m)
    add('rose',pos,at+i*240,'#ff436d',true,prev,'fire')
    const mark=marks.at(-1)
    if(mark){
      mark.mature=!!(m.mature||finale||!forced&&hasTrigger(m))
      mark.written=manual
    }
    prev=pos
  }


  return marks;
}

// All times below are logical milliseconds. Every damage beat and label corresponds
// to a committed event, even for off-turn follow-ups and a miss inside an AoE.
export function planBoardAction({skill={},source,targets=[],damageEvents,events=damageEvents||[],
  state={},before={},cells=[],tier='轻',movement=false}={}) {
  const units=new Map([...(before.单位||[]),...(state?.单位||[]),...targets,source].filter(Boolean).map(u=>[nameOf(u),u]));
  const cast=events.find(e=>e.类型==='技能');
  damageEvents??=events;
  const hits=damageEvents.filter(e=>e.类型==='伤害');
  const meta=parseSkillMetadata(skill,source||{});
  meta.onBoard=true;
  meta.element=meta.presentationElement;
  const gentle=['辅助','强化','治疗','领域','护盾','净化'].includes(skill.用途)||['char-haruno-place-mirror','skill-yui-sunflower-field','char-oshi-miyako-set-domain'].includes(skill.id)
  const attack=hits.length>0 || !movement && (skill.用途==='攻击'||skill.效果?.some(e=>e.类型==='造成伤害'));
  const heal=skill.用途==='治疗'||damageEvents.some(e=>e.类型==='治疗'||e.类型==='恢复'&&e.资源==='生命');
  meta.kind=attack?'attack':heal?'healing':/减益|控制/.test(skill.用途)?'debuff':'support';
  meta.shield=damageEvents.some(e=>['护盾','获得护盾'].includes(e.类型))||/盾|防护|风障/.test(meta.name+skill.用途);
  meta.ultimate=/^ult-/.test(skill.id)||/必杀|终结/.test(skill.用途)||skill.资源消耗?.专注值>=100;
  meta.signature=signatureFor(source,meta);
  meta.ultimate ||= !!meta.signature?.ultimate;
  const role=meta.signature?.role;
  if(role==='shizuka')meta.weapon='impact';
  if(role==='saki')meta.weapon='slash';
  if(['haruno','iroha','yui','komachi','yumiko','yukino','hina-ebina'].includes(role))meta.weapon='ranged';
  if(['megumi','michiru','aqua'].includes(role))meta.weapon='thrust';
  else if(['ruby','kana','frill','kikuri'].includes(role))meta.weapon='slash';
  const relevant = damageEvents.filter(e=>['伤害','治疗','恢复','护盾','获得护盾','状态施加','闪避'].includes(e.类型));
  const names=new Set([...targets.map(nameOf),...relevant.map(e=>e.目标),...events.filter(e=>e.类型==='伤害').map(e=>e.目标)]);
  // Some support actions write to the recipient without emitting a grant.
  // Read the committed snapshot and never synthesize combat events.
  const ensemble=[];
  if(cast?.技能ID==='kana-active-08'&&source&&!source.leading&&validCell(source.位置)){
    for(const u of state.单位||[]){
      if(nameOf(u)===nameOf(source)||u.阵营!==source.阵营||!u.nextBoost?.encore||
        !validCell(u.位置)||!(u.当前资源?.生命>0)||u.退场||u.濒死||u.downed||u.永久死亡||u.permanentDeath)continue;
      const edge=ax=>Math.max(0,source.位置[ax]-u.位置[ax]-(u.体型===2?1:0),u.位置[ax]-source.位置[ax]-(source.体型===2?1:0));
      if(edge('列')+edge('行')>2)continue;
      ensemble.push(u);
      names.add(nameOf(u));
    }
  }
  const subjects=[...names].map(n=>units.get(n)).filter(u=>validCell(u?.位置));
  const opponents=subjects.filter(u=>u!==source&&(!source||source.阵营!==u.阵营));
  const score=u=>hits.filter(h=>h.目标===nameOf(u)).reduce((v,e)=>v+(e.生命损失??e.实际损失??e.伤害??e.数值??0)+(e.护盾损失||0),0);
  const primary=attack&&!gentle?(opponents.find(u=>same(u.位置,cast?.落点))||[...opponents].sort((a,b)=>score(b)-score(a))[0]):null;
  const declaration=attack&&source?(meta.ultimate?720:200):0;
  const tracks=[];
  for(const u of units.values()){
    const old=before.单位?.find(a=>nameOf(a)===nameOf(u));
    const path=movementPath(events,u,(source===u&&cast?.施术位置)||old?.位置);
    if(path.length<2)continue;
    const retreat=skill.id==='skill-michiru-spark-kick'||events.some(e=>e.来源==='错身'&&e.目标===nameOf(u));
    const start=u===source&&!retreat?(movement?60:180):520;
    tracks.push({unit:u,path,start,step:u===source?145:120,end:start+(path.length-1)*(u===source?145:120)});
  }
  const route=tracks.find(t=>t.unit===source&&t.start<400);
  const quick=!!meta.signature&&!movement&&!tracks.length&&!meta.ultimate&&meta.signature.grade!=='mechanism'&&hits.length<=new Set(hits.map(h=>h.目标)).size
  const impact=route?route.end:quick?240:attack?480:320;
  const marks=fieldSequence(events,before,state||{},impact,cast,skill);
  const strikes=[],counts=new Map(),timings=new Map();
  const nextBeat=new Map();
  let last=impact, drum=0;
  const waves=marks.filter(m=>m.kind==='drum'&&m.burst);
  const roses=marks.filter(m=>m.kind==='rose'&&m.burst);
  let currentWave=null;
  for(const e of events){
    if(e.类型==='主鼓浪'||e.类型==='邻柱回响'){
      currentWave=waves[drum++];timings.set(e,currentWave?.at??impact);
    }
    if(e.类型!=='伤害')continue;
    const unit=units.get(e.目标);
    if(!validCell(unit?.位置))continue;
    const actor=units.get(e.行动者)||source;
    const follow=actor!==source||/追击|补刀|追震|安可极雷/.test(e.技能名称);
    const pass=route&&/穿身|穿行|电弧贯通/.test(e.技能名称);
    let at=follow?Math.max(impact+260,last+185):currentWave?.at??impact;
    if(pass){
      let index=1;
      for(let i=2;i<route.path.length;i++)if(distance(route.path[i],unit.位置)<distance(route.path[index],unit.位置))index=i;
      at=route.start+index*route.step;
    }
    const rose=/伏笔/.test(e.技能名称)&&roses.find(m=>m.at>=(nextBeat.get(e.目标)||0)&&distance(m.pos,unit.位置)<=(m.mature?1.5:1));
    if(rose)at=rose.at;
    const index=counts.get(e.目标)||0;
    // The frost finale reports one packet for five cuts and one for the finisher.
    // Space the packets for the six visual accents. Keep both original labels.
    if(skill.id==='ult-saki-frost-final-ledger'&&index===1)at=Math.max(at,impact+540)
    if(!pass)at=Math.max(at,nextBeat.get(e.目标)||0);
    nextBeat.set(e.目标,at+175);counts.set(e.目标,index+1);
    timings.set(e,at);last=Math.max(last,at);
    strikes.push({actor,unit,at,index,pass,follow,event:e,origin:rose?.pos||currentWave?.pos});
  }
  // Attack data may describe an empty target tile or an evaded attack.
  if(attack)for(const unit of opponents){
    const miss=damageEvents.find(e=>e.类型==='闪避'&&e.目标===nameOf(unit));
    if(!counts.has(nameOf(unit))&&(miss||!hits.length))strikes.push({actor:source,unit,at:impact,index:0,miss:!!miss});
  }
  const buffs=subjects.filter(u=>!attack||relevant.some(e=>e.目标===nameOf(u)&&
    (['治疗','护盾','获得护盾'].includes(e.类型)||e.类型==='恢复'&&e.资源==='生命')));
  if(!attack&&!buffs.length&&source&&!movement&&!marks.length)buffs.push(source);
  const areas=cells.map(p=>typeof p==='string'?p.split(',').map(Number):p)
    .map(p=>Array.isArray(p)?{列:p[0],行:p[1]}:p).filter(validCell);
  if(!areas.length&&cast?.落点&&validCell(cast.落点))areas.push(cast.落点);
  const counted=new Set(damageEvents);
  const extras=events.filter(e=>!counted.has(e)&&e.类型!=='技能'&&!['伤害','治疗','获得护盾','护盾','恢复'].includes(e.类型));
  const labelEvents=[...damageEvents,...extras];
  const labels=combatLabels(labelEvents);
  const perUnit=new Map();
  for(const l of labels){
    const e=labelEvents[l.eventIndex];
    if(e?.类型==='护盾'&&['风障薄盾','绯幕风城'].includes(e.名称)&&
      !hits.some(h=>h.目标===l.name)&&relevant.filter(v=>v.目标===l.name&&['护盾','获得护盾'].includes(v.类型)).length===1){
      const prior=before.单位?.find(u=>nameOf(u)===l.name)?.护盾;
      const now=units.get(l.name)?.护盾;
      if(prior!=null&&now>0&&now>=prior){
        l.text=now===prior?'护盾刷新':'护盾 +'+Math.round(now-prior);
        if(now===prior)l.kind='status renewal';
      }
    }
    l.at=timings.get(e)??(l.kind==='total'?(nextBeat.get(l.name)||last):e?.类型==='资源支付'?60:perUnit.get(l.name)??impact);
    if(cast?.技能ID==='char-oshi-miyako-tailwind-shift'&&['恢复','护盾'].includes(e?.类型)){
      const route=tracks.find(t=>nameOf(t.unit)===l.name);
      if(route)l.at=Math.max(l.at,route.end);
    }
    perUnit.set(l.name,l.at);
  }
  // On a wind shift the old resource lane can cross the next row's face.
  // Merge only the same recipient's simultaneous renewal and focus gain.
  if(cast?.技能ID==='char-oshi-miyako-tailwind-shift'){
    const renewal=labels.find(l=>l.kind==='status renewal');
    if(renewal){
      const i=labels.findIndex(l=>l.name===renewal.name&&l.at===renewal.at&&l.kind==='status resource'&&l.text.startsWith('专注 +'));
      if(i>=0)renewal.text+=' · '+labels.splice(i,1)[0].text;
    }
  }
  for(const u of ensemble){
    labels.push({name:nameOf(u),text:'合演 +'+Math.round(100*u.nextBoost.bonus)+'%',kind:'status amber encore',at:impact,delay:0});
  }
  if(!source?.leading&&['kana-active-02','kana-active-05'].includes(cast?.技能ID)){
    const n=cast.目标?.[0],u=units.get(n);
    if(cast.技能ID==='kana-active-05'&&u?.nextBoost?.partner)
      labels.push({name:n,text:'搭档 +'+Math.round(100*u.nextBoost.bonus)+'%',kind:'status amber encore',at:impact,delay:0});
    if(cast.技能ID==='kana-active-02'&&u?.hesitation&&source?.tearTarget?.name===n)
      labels.push({name:n,text:'迟疑',kind:'status hesitation',at:impact,delay:0});
  }
  if(cast?.技能ID==='char-oshi-ai-false-love')for(const n of cast.目标||[]){
    const prior=before.单位?.find(u=>nameOf(u)===n);
    const gain=Math.round(units.get(n)?.护盾-prior?.护盾);
    if(gain>0&&!relevant.some(e=>e.目标===n&&['护盾','获得护盾'].includes(e.类型))){
      meta.shield=true;
      labels.push({name:n,text:'护盾 +'+gain,kind:'shield',at:impact,delay:0});
    }
  }
  // Multi-hit statuses can repeat once per damage packet. Display one badge
  // per target and keep one numeric entry per hit plus its final total.
  const badges=new Map();
  const visible=labels.filter(l=>{
    if(!l.kind.startsWith("status"))return true;
    const stagger=l.text.startsWith("失衡 +");
    const id=l.name+"|"+(stagger?"失衡":l.text);
    const previous=badges.get(id);
    if(!previous){badges.set(id,l);return true}
    if(stagger){
      previous.text="失衡 +"+(Number(previous.text.slice(4))+Number(l.text.slice(4)));
      previous.at=l.at;
    }
    return false;
  });
  strikes.sort((a,b)=>a.at-b.at);
  const first=strikes.find(h=>!h.miss)?.at;
  const end=Math.max(last,...tracks.map(t=>t.end),...marks.map(m=>m.at),...labels.map(l=>l.at))+(attack?1260:980);
  const hold=hitstopDurations(tier,{automatic:source?.操控!=='是',fire:meta.element==='fire'});
  const mirrors=(before.harunoMirrors||state.harunoMirrors||[]).filter(m=>m.turns>0);
  const startCell=cast?.施术位置||source?.位置
  const aid=[]
  for(const e of events){
    const kind=({'立镜':'mirror','展开花田':'flower','暖光锁血':'rescue'})[e.类型]
    if(kind)aid.push({kind,who:e.行动者,target:e.目标,pos:e.位置,at:kind==='rescue'?(strikes.filter(h=>nameOf(h.unit)===e.目标).at(-1)?.at??impact):35,span:kind==='rescue'?580:510})
  }
  if(['char-iroha-pact-dividend','skill-iroha-please-senpai','char-yui-sunflower-rescue'].includes(skill.id))
    aid.push({kind:role==='iroha'?'pact':'rescue',who:nameOf(source),target:role==='iroha'?source?.irohaSenpai:cast?.目标?.[0],at:30,span:510})
  for(const h of strikes)if(role==='saki'){
    const old=before.单位?.find(t=>nameOf(t)===nameOf(h.unit))
    h.shatter=(old?.sakiFrostStacks||0)>(h.unit.sakiFrostStacks||0)&&!strikes.some(t=>t.unit===h.unit&&t.at>h.at)
  }
  const short=!aid.length&&quick&&!marks.length&&strikes.every(h=>h.at===impact)
  const holdTime=first==null||gentle?0:short?Math.min(72,hold.freeze):hold.freeze
  return {source,primary,units,meta,tracks,marks,strikes,buffs,areas,short,gentle,aid,startCell,mirrors,aimCell:cast?.落点,labels:visible,tier,movement,impact,first,
    freeze:holdTime,declaration,duration:short?(meta.signature.grade==="basic"?880:1020):end+(first==null?0:hold.aftermath*.65)};
}


export class StageRenderer {
  constructor(canvas, {
    mapCanvas = null, mapFloats = null, duelStage = null, board = null, boardWrap = null,
    atlasManager = null, reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false,
    speed = 1, skip = false, getUnitElement = null, getGroundPoint = null, getCellCorners = null, worldCanvas = false,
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
    this.soundEnabled=true;this.soundLevel=.68;
    this.skip = !!skip;
    this.getUnitElement = getUnitElement;
    this.getGroundPoint = getGroundPoint;
    this.getCellCorners = getCellCorners;
    this.worldCanvas = !!worldCanvas || mapCanvas?.dataset?.worldCanvas === 'true';
    this.current = null;
    this.pool = new ParticlePool(280);
    this.shatterPool = new ParticlePool(180);
    // Allocate the board surface while portraits and scene assets load.
    this._resize = () => this.resize();
    this.resize();
    // Compile the paths and gradients used by the first impact while the
    // scene is loading. Clear in the same task, before the first paint.
    const c=this.mapCtx;
    if(this.worldCanvas&&!this.reducedMotion&&!this.skip&&c?.createRadialGradient&&c?.setLineDash){
      const origin={x:54,y:104},target={x:180,y:120};
      c.save();
      this._drawProjectile(c,54,104,180,120,.68,palette.neutral,'neutral');
      drawTacticalVfx(c,.38,{origin,targets:[target],meta:{element:'neutral'},board:true});
      c.globalCompositeOperation='lighter';
      this._drawThrust(c,50,104,190,132,.61,palette.neutral);
      c.restore();
      c.clearRect(0,0,this.mapWidth,this.mapHeight);
    }
    if (typeof ResizeObserver !== 'undefined' && (canvas || mapCanvas)) {
      this.ro = new ResizeObserver(this._resize);
      if (canvas) this.ro.observe(canvas.parentElement || canvas);
      if (mapCanvas) this.ro.observe(mapCanvas.parentElement || mapCanvas);
    } else globalThis.addEventListener?.('resize', this._resize);
  }

  resize() {
    const dpr = Math.min(this.worldCanvas ? this.eco ? .56 : clamp((this.boardWrap?.clientWidth||1600)/1600,.68,1) : 1.5, globalThis.devicePixelRatio || 1);
    if (this.worldCanvas && this.mapCanvas) {
      if(this.mapCanvas.width!==Math.round(2000*dpr))this.mapCanvas.width=Math.round(2000*dpr);
      if(this.mapCanvas.height!==Math.round(1400*dpr))this.mapCanvas.height=Math.round(1400*dpr);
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

  setSpeed(value) { this.speed = Number(value) >= 2 ? 2 : 1; if(this.voice)this.voice.playbackRate=this.speed;return this.speed; }
  setSkip(value) { this.skip = !!value; if(this.skip)this.finishAction?.(); }
  setReducedMotion(value) { this.reducedMotion = !!value; if (this.reducedMotion) this.finishAction?.(); }
  setCropper(cropper) { this._cropper = cropper; }
  colors(element = 'neutral') { return palette[normalizeElement(element)] || palette.neutral; }

  async playMove({ event = {}, unit = null, board = this.board, zoom = 1, getGroundPoint = this.getGroundPoint, onMoveFrame = null } = {}) {
    const path = Array.isArray(event.路径) ? event.路径 : [];
    const node = unit && this.getUnitElement?.(unit.出场称呼);
    if (!node || path.length < 2) return;
    if (this.reducedMotion || this.skip) { this._setFoot({node},getGroundPoint?.(path.at(-1),unit)); return; }
    if (typeof getGroundPoint === 'function') {
      node.style.willChange = 'left, top';
      const role=unit.akaneAnalysis?.active?unit.akaneAnalysis.role:unit.档案ID
      const trail=role==='char-oshi-frill'||role==='char-oshi-ruby'&&unit.starlight100>=2500
      for (let i = 1; i < path.length && !this.skip && !this.reducedMotion; i++) {
        const a = path[i - 1], b = path[i], start = performance.now(), duration = 140 / this.speed;
        if(trail&&node.parentNode&&node.ownerDocument){
          const ghost=node.ownerDocument.createElement('span'),pos=getGroundPoint(a,unit)
          ghost.className='step-trail '+(role.endsWith('ruby')?'pink':'violet')
          ghost.style.left=pos.x+'px';ghost.style.top=pos.y+'px'
          this.mapFloats?.append(ghost)
          setTimeout(()=>ghost.remove(),640)
        }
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
            if (t < 1 && !this.skip && !this.reducedMotion) requestAnimationFrame(tick); else resolve();
          };
          requestAnimationFrame(tick);
        });
      }
      this._setFoot({node},getGroundPoint(path.at(-1),unit));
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
    if (this.reducedMotion || this.skip || this.destroyed) return;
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
        c.save();c.translate(x,y+60);c.scale(1,.43);
        this._drawActivationRing(c,0,0,48+p*40,p,colors,1-p*.85);c.restore();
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
        c.shadowColor = colors[1]; c.shadowBlur = 0;
        c.fillText(kind, x, Math.max(32, y - 54 - p * 22));
        c.restore();
        if (p < 1 && !this.skip && !this.reducedMotion && !this.destroyed) requestAnimationFrame(tick);
        else { c.clearRect(0, 0, width, height); resolve(); }
      };
      requestAnimationFrame(tick);
    });
  }

  /** SAO signature polygon shatter dissolution when a unit is fatally defeated. */
  async playPolygonShatter(unit = null) {
    if (!unit || this.reducedMotion || this.skip) return;
    const victims=Array.isArray(unit)?unit:[unit];
    const useWorld = this.worldCanvas && this.mapCtx && this.mapCanvas;
    const c = useWorld ? this.mapCtx : this.ctx;
    if (!c) return;
    const width = useWorld ? 2000 : this.width || 600, height = useWorld ? 1400 : this.height || 360;
    this.shatterPool.clear();
    for(const unit of victims){
      const node=this.getUnitElement?.(unit.出场称呼);
      if(!node)continue;
      node.classList.add('shattering');
      const x = Number(node.dataset.worldX);
      const y = (Number(node?.dataset?.worldY) || height / 2) - (useWorld ? 95 : 40);
      const colors = unit.阵营 === '敌方' ? ['#fff2f5', '#ff6e8a', '#942240'] : ['#f0ffff', '#78ecff', '#2c82b8'];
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
    }
    const start = performance.now(), duration = 520 / this.speed;
    let last = start;
    await new Promise(resolve => {
      const tick = now => {
        const dt = (now - last) / 1000; last = now;
        const p = clamp((now - start) / duration);
        c.clearRect(0, 0, width, height);
        this.shatterPool.step(dt*this.speed);
        this.shatterPool.draw(c);
        if (p < 1 && !this.skip && !this.reducedMotion && !this.destroyed) requestAnimationFrame(tick);
        else { c.clearRect(0, 0, width, height); resolve(); }
      };
      requestAnimationFrame(tick);
    });
    for(const u of victims)this.getUnitElement?.(nameOf(u))?.classList.remove("shattering");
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
    const startP = 0.36;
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
    const maxW = (this.width || 600) * (0.036 + 0.022 * Math.sin(local * Math.PI));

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
    c.globalAlpha = 0.96 * fade;
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(tail.x, tail.y);
    c.quadraticCurveTo(cx, cy, tip.x, tip.y);
    c.stroke();
    const flareR = (26 + 18 * Math.sin(local * Math.PI)) * fade;
    c.fillStyle = '#ffffff';
    c.globalAlpha = 0.92 * fade;
    c.beginPath();
    c.moveTo(tip.x - flareR, tip.y); c.lineTo(tip.x, tip.y - flareR * 0.24);
    c.lineTo(tip.x + flareR, tip.y); c.lineTo(tip.x, tip.y + flareR * 0.24); c.closePath(); c.fill();
    c.beginPath();
    c.moveTo(tip.x, tip.y - flareR); c.lineTo(tip.x + flareR * 0.24, tip.y);
    c.lineTo(tip.x, tip.y + flareR); c.lineTo(tip.x - flareR * 0.24, tip.y); c.closePath(); c.fill();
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
  _drawProjectile(c,x0,y0,x1,y1,p,colors,element,segment=0,role='') {
    if(p<=0||p>=1)return;
    const dx=x1-x0,dy=y1-y0,dist=Math.hypot(dx,dy);
    const arc=(role==='ryo'?8:Math.min(90,dist*.2))*(segment%2?-.55:1);
    const point=t=>[x0+dx*t,y0+dy*t-arc*Math.sin(t*Math.PI)];
    const [x,y]=point(p);
    c.save();
    c.lineCap='round';
    const tail=Math.min(.66,158/Math.max(1,dist));
    const [tx,ty]=point(Math.max(0,p-tail));
    const gradient=c.createLinearGradient(tx,ty,x,y);
    gradient.addColorStop(0,colors[1]+'00');gradient.addColorStop(.68,colors[1]);gradient.addColorStop(1,colors[0]);
    const strings=role==='hitori'?3:1;
    for(let i=0;i<strings;i++){
      c.beginPath();
      for(let j=0;j<=16;j++){
        const t=Math.max(0,p-tail*j/16),[a,b]=point(t);
        const offset=role==='hitori'?(i-1)*12*Math.sin(j*.65):element==='lightning'?6*Math.sin(j*26+p*14):0;
        c.lineTo(a,b+(j?offset:0));
      }
      c.save();c.globalCompositeOperation='lighter';c.strokeStyle=colors[2]||colors[1];c.globalAlpha=0.45;c.lineWidth=strings>1?9:18;c.stroke();c.restore();
      c.strokeStyle=gradient;c.lineWidth=strings>1?4.5:9;c.stroke();
      c.save();c.globalCompositeOperation='lighter';c.strokeStyle='#ffffff';c.globalAlpha=0.88;c.lineWidth=strings>1?1.8:3.2;c.stroke();c.restore();
    }
    c.translate(x,y);c.rotate(Math.atan2(dy-arc*Math.PI*Math.cos(p*Math.PI),dx));
    c.save();c.globalCompositeOperation='lighter';const headGlow=c.createRadialGradient(0,0,2,0,0,30);headGlow.addColorStop(0,'#ffffff');headGlow.addColorStop(0.45,colors[0]);headGlow.addColorStop(1,colors[1]+'00');c.fillStyle=headGlow;c.beginPath();c.arc(0,0,30,0,Math.PI*2);c.fill();c.restore();
    c.strokeStyle=colors[1];c.fillStyle=colors[0];c.lineWidth=2;
    if(role==='ryo'){
      c.fillRect(-55,-1.7,54,3.4);
      c.beginPath();c.moveTo(14,0);c.lineTo(-12,7);c.lineTo(-6,0);c.lineTo(-12,-7);c.closePath();c.fill();
    }else if(role==='utaha'||role==='akane'){
      c.rotate(p*4);c.fillRect(-9,-13,18,26);c.strokeRect(-9,-13,18,26);
      c.fillStyle=colors[1];
      for(let i=-1;i<2;i++)c.fillRect(-6,i*5,12,1.6);
    }else{
      c.beginPath();c.ellipse(0,0,14,8,0,0,2*Math.PI);c.fill();c.stroke();
      c.beginPath();c.ellipse(0,0,6,15,p*4,0,2*Math.PI);c.stroke();
    }
    c.restore();
  }


  _drawElement(c, x, y, p, meta, seed = 1) {
    const colors = resolveVfxPalette(meta), t = clamp((p - .58) / .38);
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

  // Project and cache the geometry before the first animation frame.
  _prepareBoard(plan, board) {
    const project=(p,u=null)=>{
      if(!validCell(p))return null;
      const pos=this.getGroundPoint?.(p,u);
      if(!pos || !Number.isFinite(pos.x+pos.y))return null;
      const width=this.getGroundPoint?.({...p,列:p.列+1},u)?.x-pos.x || 145;
      const depth=this.getGroundPoint?.({...p,行:p.行+.5},u)?.y-pos.y || 44;
      return {...pos,scale:clamp(width/145,.73,1.34),tilt:clamp(1.45*depth/width,.31,.51)};
    };
    const models=new Map();
    for(const u of plan.units.values()){
      const node=this.getUnitElement?.(nameOf(u));
      const foot=project(u.位置,u);
      if(!foot)continue;
      const art=node?.querySelector('.figure-art'),image=art?.querySelector('img');
      const height=parseFloat(node?.style.height)||160*foot.scale;
      models.set(u,{node,art,image,foot,point:foot,height,unit:u});
    }
    plan.models=models;
    const aim=plan.aimCell||plan.areas[Math.floor(plan.areas.length/2)];
    plan.aim=project(aim);
    plan.colors=resolveVfxPalette(plan.meta,plan.source);
    const start=plan.startCell
    const skillKey=plan.meta.skillId
    if(skillKey==='ult-shizuka-haymaker'&&start&&aim){
      const dx=aim.列-start.列,dy=aim.行-start.行
      const x=Math.abs(dx)>=Math.abs(dy)?(Math.sign(dx)||1):0,y=x?0:Math.sign(dy)
      plan.axis=[]
      for(let d=1;d<=3;d++){
        const row=[-1,0,1].map(k=>({列:start.列+x*d-y*k,行:start.行+y*d+x*k}))
        if(!validCell(row[1])||row[1].列>8||row[1].行>8)break
        plan.axis.push(row.map(q=>validCell(q)&&q.列<=8&&q.行<=8?project(q):null))
        for(const q of row)if(validCell(q)&&q.列<=8&&q.行<=8&&!plan.areas.some(p=>same(p,q)))plan.areas.push(q)
      }
    }
    for(const cue of plan.aid){
      cue.from=models.get(plan.units.get(cue.who))?.point
      cue.to=project(cue.pos)||models.get(plan.units.get(cue.target))?.point||plan.aim
    }

    plan.polygons=[];
    for(const cell of plan.areas){
      const corners=this.getCellCorners?.(cell);
      if(corners)plan.polygons.push(corners);
      else{
        const points=board?.querySelector?.('.tile[data-col="'+cell.列+'"][data-row="'+cell.行+'"]')?.getAttribute('points');
        if(points)plan.polygons.push(points.trim().split(/\s+/).map(t=>{const [x,y]=t.split(',').map(Number);return {x,y}}));
      }
    }
    for(const t of plan.tracks){
      t.model=models.get(t.unit);
      t.points=t.path.map(p=>project(p,t.unit)).filter(Boolean);
      if(t.model&&t.points.length)t.model.point=t.points[0];
    }
    for(const hit of plan.strikes){
      const actor=hit.actor, target=models.get(hit.unit);
      hit.attacker=models.get(actor);
      hit.target=target;
      const isOther=actor!==plan.source;
      const meta={...plan.meta};
      if(isOther){
        meta.skillId='';meta.raw={};meta.ultimate=false;
        meta.signature=signatureFor(actor,meta);
        meta.weapon=actor?.eririColor?'ranged':'thrust';
        meta.element=normalizeElement(hit.event?.元素);
      }
      const close=['slash','thrust','impact'].includes(meta.weapon)&&!(meta.ultimate&&meta.range>=3&&plan.areas.length>1);
      hit.ranged=!plan.axis&&!hit.pass && (actor?.eririColor||!close||meta.weapon==='ranged'||/飞刃/.test(hit.event?.技能名称));
      meta.vfxKind=hit.ranged?'ranged':'melee';
      hit.meta=meta;
      hit.lunge=hit.follow||hit.unit===plan.primary&&hit.index===0;
      hit.colors=actor?.eririColor?['#fff5de',pigment[actor.eririColor]||'#54caff','#405891']:resolveVfxPalette(meta,actor);
      hit.origin=project(hit.origin);
      if(actor===plan.source&&hit.ranged&&plan.mirrors.length&&start){
        const dest=hit.unit.位置,dx=dest.列-start.列,dy=dest.行-start.行,len=dx*dx+dy*dy
        if(len&&(Math.abs(dx)+Math.abs(dy)>=2||meta.range>=2)){
          hit.refracted=plan.mirrors.map(m=>{
            const x=m.列-start.列,y=m.行-start.行,k=clamp((x*dx+y*dy)/len)
            return {m,k,off:Math.hypot(x-k*dx,y-k*dy)}
          }).filter(q=>q.off<=.58).sort((a,b)=>a.k-b.k).map(q=>project(q.m)).filter(Boolean)
        }
      }

      hit.reach=plan.short?plan.impact:hit.follow?240:hit.ranged?420:280;
    }
    for(const mark of plan.marks){
      mark.point=project(mark.pos);mark.previous=project(mark.from);
    }
    plan.buffs=plan.buffs.map(u=>models.get(u)).filter(Boolean);
    plan.buffMeta={...plan.meta,kind:'support',vfxKind:'buff'};
    plan.affected=[...new Set(plan.strikes.flatMap(h=>[h.attacker,h.target]).concat(plan.tracks.map(t=>t.model),models.get(plan.source)).filter(Boolean))];
    for(const model of plan.affected)model.node?.classList.add('board-performing');
  }

  _setFoot(model,point) {
    const node=model?.node;
    if(!model||!point)return;
    model.point=point;
    if(!node)return;
    node.style.left=point.x+'px'; node.style.top=point.y+'px';
    node.style.zIndex=String(Math.round(point.y));
    node.dataset.worldX=point.x; node.dataset.worldY=point.y;
  }

  _movePieces(c,plan,time) {
    for(const t of plan.tracks){
      if(!t.model||t.points.length<2)continue;
      const {points,model}=t;
      const head=clamp((time-t.start)/t.step,0,points.length-1);
      const i=Math.min(Math.floor(head),points.length-2), a=points[i], b=points[i+1], k=head-i;
      const point={...b,x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k)};
      this._setFoot(model,point);
      const fade=1-clamp((time-t.end)/235);
      if(t.unit===plan.source)drawBoardTrail(c,points,head,plan.meta.signature?.role,plan.colors,fade,model.image,model.height);
    }
  }

  _weapon(c,h,time,plan) {
    const dt=(time-h.at)*(plan.short&&time>h.at? (h.meta.signature.grade==="basic"?4.1:3.4):1), b=h.target.point, attacker=h.attacker;
    const a=h.origin||attacker?.point||b;
    const s=b.scale, dir=a.x<=b.x?1:-1;
    const height=h.target.height*.38;
    const tx=b.x, ty=b.y-height;
    const u=clamp(1+dt/h.reach);
    if(h.ranged&&attacker && !h.origin){
      if(dt<0&&!h.refracted?.length){
        this._drawProjectile(c,a.x+dir*attacker.height*.17,a.y-attacker.height*.53,
          tx,ty,u,h.colors,h.meta.element,h.index,h.meta.signature?.role);
      }
    }else if(!h.origin){
      const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
      const reach=Math.max(0,len-57*s);
      const f=dt<0?easeInOut(u):1-easeInOut(dt/220);
      const advance=reach*f;
      if(attacker?.art&&!plan.axis&&h.lunge&&!h.pass&&!plan.tracks.some(t=>t.unit===h.actor)){
        const x=advance*dx/len,y=advance*dy/len-Math.sin(f*Math.PI)*11;
        attacker.art.style.transform='translate('+x+'px,'+y+'px) rotate('+(dir*f*8)+'deg)';
      }
      const x0=tx-dir*92*s, y0=ty+(h.index%2?-42:40)*s;
      const p=.36+u*.22+Math.max(0,dt)/700;
      c.save();c.translate(tx,ty);c.scale(dir*s,s);
      if(h.meta.weapon==='thrust'){
        this._drawThrust(c,-100,(h.index%2?36:-34),55,h.index%2?-20:20,p,h.colors);
      }else if(h.meta.weapon==='impact'){
        this._drawImpact(c,-80,-54,0,18,p,h.colors,h.meta,h.index+3);
      }else{
        this._drawSlash(c,(x0-tx)*dir/s,(y0-ty)/s,68,h.index%2?43:-43,p,h.colors,h.index%2,1);
      }
      c.restore();
    }
    if(dt<0||h.miss)return;
    const phase=clamp((dt+36)/980);
    if(!h.index||h.follow||h.pass||h.origin||h.meta.ultimate&&h===plan.strikes.at(-1)){
      drawTacticalVfx(c,phase,{origin:a,targets:[b],source:h.actor,meta:h.meta,scale:s*1.25,board:true});
      if(dt<880){
        const sw=clamp(dt/880), swFade=1-sw;
        c.save();c.globalCompositeOperation='lighter';
        c.translate(b.x,b.y);c.scale(s,s*(b.tilt||0.42));
        c.strokeStyle=h.colors[1];c.lineWidth=5*swFade+1.5;c.globalAlpha=0.85*swFade;
        c.beginPath();c.arc(0,0,22+110*easeOut(sw),0,Math.PI*2);c.stroke();
        c.strokeStyle='#ffffff';c.lineWidth=2.5*swFade;c.globalAlpha=0.75*swFade;
        c.beginPath();c.arc(0,0,12+68*easeOut(sw),0,Math.PI*2);c.stroke();
        c.restore();
        if(dt<360&&!plan.gentle){
          const fl=1-dt/360, fr=52*s*(0.5+0.7*fl);
          c.save();c.globalCompositeOperation='lighter';c.translate(tx,ty);c.fillStyle='#ffffff';c.globalAlpha=0.9*fl;
          c.beginPath();c.moveTo(-fr,0);c.lineTo(0,-fr*0.2);c.lineTo(fr,0);c.lineTo(0,fr*0.2);c.closePath();c.fill();
          c.beginPath();c.moveTo(0,-fr);c.lineTo(fr*0.2,0);c.lineTo(0,fr);c.lineTo(-fr*0.2,0);c.closePath();c.fill();
          c.restore();
        }
      }
      if(h.meta.element!=='neutral'&&dt<860){
        c.save();c.translate(tx,ty);c.scale(.95*s,.95*s);
        this._drawElement(c,0,0,.58+dt/1650,h.meta,h.index+7);c.restore();
      }
    }
    if(!h.fired){
      h.fired=true;
      this.pool.burst(tx,ty,plan.strikes.length>8?16:h.meta.critical?44:28,h.colors,{
        speedMin:110,speedMax:430,sizeMin:3,sizeMax:8,gravity:120,lifeMin:0.52,lifeMax:1.12,
        shape:h.meta.element==='ice'?'shard':'spark',seed:plan.seed+h.index*11+tx
      });
      if(h.unit===plan.primary)this._showDuelFeedback(h,time);
    }
    this._hitFeedback(dt,h,plan.tier,dir);
  }

  drawMapEffect(time, plan) {
    const c=this.mapCtx;
    if(!c)return;
    c.clearRect(0,0,this.mapWidth||this.mapCanvas.width,this.mapHeight||this.mapCanvas.height);
    const {meta,impact,colors}=plan;
    const soft=meta.kind!=='attack';
    const alpha=clamp((time-32)/185)*(1-clamp((time-impact-180)/540));
    if(alpha>0&&plan.polygons.length){
      c.save();c.lineWidth=2.2;c.strokeStyle=colors[1];c.fillStyle=colors[1];
      c.beginPath();
      for(const pts of plan.polygons){
        c.moveTo(pts[0].x,pts[0].y);
        for(let i=1;i<pts.length;i++)c.lineTo(pts[i].x,pts[i].y);
        c.closePath();
      }
      c.globalAlpha=alpha*(soft?.085:time<impact?.1:.22);
      c.fill();c.globalAlpha=alpha*.74;c.stroke();c.restore();
    }
    this._movePieces(c,plan,time);
    drawCastSeal(c,plan,time);
    drawBoardAccent(c,plan,time);
    const caster=plan.models.get(plan.source)?.point;
    if(caster&&!plan.movement&&time<impact){
      const f=clamp(time/impact), glowA=Math.sin(f*Math.PI);
      c.save();c.globalCompositeOperation='lighter';c.translate(caster.x,caster.y);c.scale(caster.scale,caster.scale*caster.tilt);
      const grad=c.createRadialGradient(0,0,6,0,0,76);grad.addColorStop(0,colors[0]+'66');grad.addColorStop(0.55,colors[1]+'38');grad.addColorStop(1,colors[1]+'00');
      c.fillStyle=grad;c.globalAlpha=glowA*0.9;c.beginPath();c.arc(0,0,76,0,Math.PI*2);c.fill();
      c.lineWidth=4;c.strokeStyle=colors[1];c.globalAlpha=glowA*0.95;
      for(let j=0;j<3;j++){c.beginPath();c.arc(0,0,72-f*14,j*2.094+f*3.2,j*2.094+f*3.2+1.65);c.stroke();}
      c.lineWidth=2.4;c.strokeStyle=colors[0];c.globalAlpha=glowA*0.88;
      for(let j=0;j<4;j++){c.beginPath();c.arc(0,0,46-f*8,j*1.57-f*4.2,j*1.57-f*4.2+1.1);c.stroke();}
      c.restore();
    }
    if(caster && !soft && !plan.strikes.length && plan.aim){
      // An empty but legal area still receives its cast. Do not invent a hit.
      const t=plan.aim, phase=(time-impact+285)/285;
      if(phase>0&&phase<1)this._drawProjectile(c,caster.x,caster.y-82,t.x,t.y,phase,colors,meta.element,0,meta.signature?.role);
      if(phase>=1)drawTacticalVfx(c,(time-impact+16)/680,{origin:caster,targets:[t],source:plan.source,meta,scale:t.scale,board:true});
    }
    const aura=clamp(plan.short?time/plan.duration:(time-impact+220)/1180);
    if(aura>0&&aura<1)for(const m of plan.buffs){
      const b=m.point;
      if(caster&&caster!==b){
        c.save();c.globalAlpha=.64*Math.sin(Math.PI*aura);c.strokeStyle=colors[1];c.lineWidth=2.2;
        c.beginPath();c.moveTo(caster.x,caster.y-54);
        c.quadraticCurveTo((caster.x+b.x)/2,Math.min(caster.y,b.y)-135,b.x,b.y-16);c.stroke();c.restore();
      }
      drawTacticalVfx(c,aura,{origin:caster,targets:[b],source:plan.source,meta:plan.buffMeta,scale:b.scale,board:true});
    }
    for(const mark of plan.marks)if(mark.point)drawFieldPulse(c,mark,(time-mark.at+100)/980);
    for(const h of plan.strikes){
      if(!h.target||time<h.at-h.reach||time>h.at+1080)continue;
      this._weapon(c,h,time,plan);
    }
    if(!soft&&time>=impact&&time<impact+960){
      // Empty cells in a line, square or full-field blast receive a ground wave too.
      const k=clamp((time-impact)/960);
      c.save();c.strokeStyle=colors[1];c.lineWidth=2.6;c.globalAlpha=(1-k)*.91;
      c.beginPath();
      for(const pts of plan.polygons){
        const x=(pts[0].x+pts[2].x)*.5,y=(pts[0].y+pts[2].y)*.5;
        const r=(pts[1].x-pts[0].x)*(.14+.35*easeOut(k));
        c.moveTo(x+r,y);c.ellipse(x,y,r,(pts[2].y-pts[0].y)*(.09+.27*easeOut(k)),0,0,2*Math.PI);
      }
      c.stroke();c.restore();
    }
    if(time>plan.lastTime)this.pool.step((time-plan.lastTime)/1000);
    this.pool.draw(c);
    plan.lastTime=time;
  }

  _hitFeedback(elapsed,hit,tier,dir) {
    const {art,image,node}=hit.target;
    if(!art)return;
    const k=1-easeOut(elapsed/380),strength=({轻:8,中:12,重:16,极重:19}[tier]||10)*hit.meta.intensity;
    art.style.transform=k?'translate('+dir*strength*k+'px,'+(-5*k)+'px) rotate('+dir*k*6+'deg)':'';
    if(image)image.style.filter=elapsed<120?'brightness(1.85) saturate(.42)':'';
    node.classList.toggle('hurt',k>.05);
  }

  _shake(plan,elapsed) {
    if(!this.boardWrap || plan.first==null || elapsed<plan.first)return;
    const t=(elapsed-plan.first)/155;
    const size=(plan.tier==='轻'?1.7:3.1)*clamp(1-t);
    this.boardWrap.style.translate=size?Math.sin(t*27)*size+'px '+Math.cos(t*19)*size*.58+'px':'';
  }


  showTemporaryAP(events, state) {
    const grants = new Map();
    for (const event of events) {
      if (event.类型 !== '临时AP' && !(event.类型 === '节奏结算' && event.变化 > 0)) continue;
      const prior = grants.get(event.目标) || {类型:'临时AP', 目标:event.目标, 数值:0};
      prior.数值 += event.数值 ?? event.变化;
      grants.set(event.目标, prior);
    }
    this._floatLabels({damageEvents:[...grants.values()], state});
  }

  _placeLabels(layer,events,state,targets,prepared=null,instant=this.skip||this.reducedMotion){
    if(!layer||typeof document==='undefined')return
    const labels=prepared||combatLabels(events),duel=layer!==this.mapFloats
    const lanes=[...new Set(labels.map(l=>l.name))]
    if(duel&&targets?.length){
      const defenders=new Set(targets.map(t=>t.出场称呼))
      lanes.sort((a,b)=>Number(defenders.has(a))-Number(defenders.has(b)))
    }
    const visibleArea=!duel&&labels.some(l=>l.compact)?this.cameraInfo?.():null
    const stacks=duel?new Map():(this.floatStacks??=new Map())
    const now=performance.now()
    for(const [id,slots] of stacks)if(slots.every(end=>end<=now))stacks.delete(id)
    const fragment=document.createDocumentFragment()
    for(const {name,kind,text,point,delay:offset,ground:anchor,compact} of labels){
      const delay=instant?0:offset
      const unit=state?.单位.find(u=>u.出场称呼===name)
      const ground=anchor||!duel&&(point||unit)&&this.getGroundPoint?.(point||unit.位置,point?null:unit)
      if(!duel&&!ground)continue
      const key=point&&!duel?point.列+','+point.行:prepared&&kind.includes('resource')?name+'-resource':name
      const slots=stacks.get(key)||[]
      let i=0
      while(slots[i]>now+delay)i++
      const ms=kind==='crit'?2800:kind.startsWith('status')?2200:2100
      const speed=Math.max(0.5,Number(this.speed)||1)
      const duration=instant?1200:compact?Math.max(900,(kind==="total"?2400:1850)/speed):Math.max(1050,ms/speed)
      slots[i]=now+delay+duration
      stacks.set(key,slots)
      const col=Math.floor(i/4),row=i%4
      let dx=compact?(row%2?16:-16)+col*44:((row%2?1:-1)*22)+col*56,dy=-(compact?40:46)*row
      // Entries in a volley use shorter prefixes. Estimate a world-space box once
      // per label instead of forcing layout on every animation frame.
      const grouped=compact&&!!ground
      const split=grouped&&!kind.startsWith('status')&&/^(.+? )([+-][0-9,]+!?)$/.exec(text)
      if(grouped){
        const boxes=this.labelBoxes=(this.labelBoxes||[]).filter(b=>b.until>now)
        const tag=kind.startsWith('status')
        const typeSize=tag?20:kind==='crit'?38:kind==='total'?32:34
        const widthOf=(s,size)=>Array.from(s).reduce((v,ch)=>v+size*(ch.charCodeAt(0)>255?1.04:/[0-9]/.test(ch)?.64:ch===' '?.34:.59),0)
        const ink=split?Math.max(widthOf(split[1],19),widthOf(split[2],typeSize)):widthOf(text,typeSize)
        const rx=ink*.54+(tag?17:8),ry=split?37:tag?23:29
        const cx=ground.x,cy=ground.y-126
        const info=visibleArea,scale=info?.scale||1
        const x1=info?(9-info.x)/scale+rx:rx,x2=info?(info.w-9-info.x)/scale-rx:2000-rx
        const y1=info?(44-info.y)/scale+ry:ry,y2=info?(info.h-14-info.y)/scale-ry:1400-ry
        const baseX=clamp(cx,x1,x2),baseY=clamp(cy,y1,y2)
        let choice=null
        // Candidate centers just above and below neighboring entries always
        // include the nearest free vertical interval. Prefer the original column.
        for(const offset of [0,-46,46,-92,92]){
          if(choice&&choice.cost<Math.abs(offset)*1.4)break
          const x=clamp(baseX+offset,x1,x2)
          const near=boxes.filter(b=>Math.abs(b.x-x)<rx+b.rx)
          const consider=y=>{
            if(y<y1||y>y2||near.some(b=>Math.abs(y-b.y)<ry+b.ry-.01))return
            const cost=Math.abs(y-baseY)*(y>baseY?1.29:1)+Math.abs(offset)*1.4
            if(!choice||cost<choice.cost)choice={x,y,cost}
          }
          consider(baseY)
          for(const b of near){consider(b.y-b.ry-ry);consider(b.y+b.ry+ry)}
        }
        const {x,y}=choice||{x:baseX,y:clamp(baseY-62*i,y1,y2)}
        dx=x-cx;dy=y-cy
        boxes.push({x,y,rx,ry,until:now+duration})
      }


      const lane=lanes.length===1?(targets?.some(t=>t.出场称呼===name)?70:30):100*(lanes.indexOf(name)+.5)/lanes.length
      const node=document.createElement('span')
      node.className='float-num '+(duel?'duel-number ':'map-float ')+kind
      if(split){
        const tag=document.createElement('span')
        tag.className='hit-tag'
        tag.textContent=split[1]
        node.append(tag,split[2])
      }else node.textContent=text
      if(compact)node.className+=' compact'
      if(instant)node.className+=" settled"
      node.style.left=duel?'calc('+lane+'% + '+dx+'px)':ground.x+dx+'px'
      node.style.top=duel?'calc(60% + '+dy+'px)':ground.y-126+dy+'px'
      node.style.animationDuration=duration+'ms'
      node.style.animationDelay=delay+'ms'
      fragment.append(node)
      setTimeout(()=>node.remove(),duration+delay+100)
    }
    layer.append(fragment)
    if(duel)this.lastLabelDelay=Math.max(0,...labels.map(l=>l.delay))
  }

  _floatLabels({damageEvents=[],state,instant}={}){
    this._placeLabels(this.mapFloats,damageEvents,state,null,null,instant)
  }

  _buildEyeCrop(record,label) {
    const box=document.createElement('div');
    box.className='duel-eye';
    const fallback=()=>{
      box.replaceChildren();
      const monogram=document.createElement('b');
      monogram.textContent=label.slice(0,2);
      box.append(monogram);
    };
    if(!record?.src||record.crest){fallback();return box}
    const region=record.eye||record.avatar||[.2,.03,.6,.24];
    // A decoded portrait can be several megapixels. Rasterize its small eye
    // region once, then only composite the strip while sliding and recoiling.
    const image=record.image;
    if(image?.naturalWidth&&Array.isArray(region)&&region.length===4&&region[2]&&region[3]&&region.every(v=>v>=0&&v<=1)){
      const [x,y,w,h]=region;
      const tile=document.createElement('canvas');
      tile.width=580;tile.height=Math.max(1,Math.round(tile.width*h*image.naturalHeight/(w*image.naturalWidth)));
      const ctx=tile.getContext('2d');
      if(ctx){
        ctx.drawImage(image,x*image.naturalWidth,y*image.naturalHeight,w*image.naturalWidth,h*image.naturalHeight,0,0,tile.width,tile.height);
        tile.className='duel-portrait';
        tile.setAttribute('aria-label',label+' · 特写');
        box.append(tile);return box;
      }
    }
    const crop=this._cropper?.cropSvg||this._cropper||cropSvg;
    box.innerHTML=crop({src:record.src,sourceWidth:record.width||700,sourceHeight:record.height||1024,
      region,label:label+' · 特写',className:'duel-portrait',fit:'meet'});
    box.querySelector('svg')?.setAttribute('preserveAspectRatio','xMidYMid slice');
    box.querySelector('image')?.addEventListener('error',fallback,{once:true});
    return box;
  }

  showDuel({source,target,sourcePortrait,targetPortrait,meta}) {
    if(!this.duelStage||!source||typeof document==='undefined')return;
    const root=this.duelStage;
    const mount=(id,unit,rec,caption,sub)=>{
      const box=root.querySelector(id);
      box.hidden=!unit;
      box.replaceChildren();
      if(!unit)return null;
      box.dataset.side=unit.阵营==='敌方'?'enemy':'ally';
      const header=document.createElement('div'),tag=document.createElement('small'),name=document.createElement('strong');
      tag.textContent=caption; name.textContent=nameOf(unit);
      header.append(tag,name);
      const plate=document.createElement('span');
      plate.textContent=sub;
      const eye=this._buildEyeCrop(rec,nameOf(unit));
      box.append(eye,header,plate);
      return {box,eye,plate};
    };
    this.actorStrip=mount('#duelActor',source,sourcePortrait,target?'攻击':'施术',meta.name);
    this.targetStrip=mount('#duelTargets',target,targetPortrait,'目标','锁定');
    this.stripHit=null;
    root.classList.toggle('ultimate',!!meta.ultimate&&!!target);
    root.setAttribute('aria-label',[nameOf(source),meta.name,nameOf(target)].filter(Boolean).join(' · '));
    root.hidden=false;
  }

  _showDuelFeedback(hit,time) {
    if(!this.targetStrip)return;
    this.stripHit=time;
    this.targetStrip.plate.textContent=hit.event?.暴击===true||hit.event?.暴击==='是'?'暴击':hit.follow?'追击':hit.index?'连击 × '+(hit.index+1):'命中';
  }

  // No gameplay canvas or damage numbers in this layer. The same clock drives both strips.
  drawDuel(time,plan) {
    if(!this.actorStrip)return;
    const {declaration,duration}=plan;
    const lead=clamp(-time/Math.max(1,declaration));
    const rise=easeOut((time+declaration)/(plan.short?140:210)), exit=easeInOut(1+(time-duration)/(plan.short?190:250));
    const amount=rise*(1-exit);
    const actor=this.actorStrip;
    actor.box.style.opacity=amount;
    actor.box.style.transform='translateX('+((amount-1)*107)+'%) scale('+(1+.34*easeInOut(lead))+')';
    actor.eye.style.transform='scale('+(1.02+.14*easeOut((time+declaration)/360))+')';
    if(this.targetStrip){
      const {box,eye}=this.targetStrip;
      const amount=easeOut((time+48)/(plan.short?155:210))*(1-exit);
      const hit=this.stripHit==null?2:(time-this.stripHit)/320;
      box.style.opacity=amount;
      box.style.transform='translateX('+((1-amount)*107)+'%)';
      eye.style.transform='translateX('+(Math.cos(hit*18)*clamp(1-hit)*5)+'px) scale(1.09)';
      box.classList.toggle('hurt',hit<.66);
      if(plan.strikes.some(h=>h.miss&&h.unit===plan.primary&&time>=h.at))this.targetStrip.plate.textContent='闪避';
    }
  }

  hideDuel() {
    const root=this.duelStage;
    if(root){
      root.hidden=true;
      root.classList.remove('ultimate');
      root.removeAttribute('aria-label');
      for(const strip of [this.actorStrip,this.targetStrip])if(strip){
        strip.box.classList.remove('hurt');strip.box.removeAttribute('style');strip.box.replaceChildren();
      }
    }
    this.actorStrip=this.targetStrip=null;
  }

  _emitLabels(plan,time,instant=false){
    const due=[];
    for(const label of plan.labels){
      if(label.sent||label.at>time)continue;
      label.sent=true;
      const m=plan.models.get(plan.units.get(label.name));
      const dense=plan.strikes.length+plan.buffs.length>=2||plan.labels.length>=5;
      const landscape=m?.image?.naturalWidth>m?.image?.naturalHeight;
      const offset=label.kind.includes('resource')?32:-(Math.max(103,(m?.height||156)*(landscape ? .65 : 1.04))+12);
      const ground=m&&!label.point?{...m.point,y:m.point.y+offset+126}:null;
      due.push({...label,delay:0,ground,dense,compact:dense});
    }
    if(due.length)this._placeLabels(this.mapFloats,[],{单位:[...plan.units.values()]},null,due,instant);
  }

  _resetBoard(plan,flush=true) {
    for(const t of plan.tracks)if(t.model)this._setFoot(t.model,t.model.foot);
    if(flush)this._emitLabels(plan,Infinity,true);
    for(const {node,art,image} of plan.affected){
      if(art)art.style.transform='';
      if(image)image.style.filter='';
      node?.classList.remove('hurt','board-performing');
    }
    if(this.boardWrap)this.boardWrap.style.translate='';
    this.mapCtx?.clearRect(0,0,this.mapWidth||this.mapCanvas.width,this.mapHeight||this.mapCanvas.height);
    this.pool.clear();
    this.hideDuel();
  }

  async playSkill(options={}) {
    this.finishAction?.();
    const {source,targets=[],sourcePortrait,targetPortraits=[],board=this.board,seed=1}=options;
    const plan=planBoardAction(options);
    plan.seed=seed;plan.lastTime=0;
    this._prepareBoard(plan,board);
    if(this.reducedMotion||this.skip||!this.mapCtx||this.destroyed){
      this._resetBoard(plan,!this.destroyed);
      return;
    }
    options.onPrepare?.(plan);
    const {meta,primary,declaration,duration,freeze,first}=plan;
    const hitTime=first??Infinity;
    try{plan.art=prepareScore(this,plan,options)}catch(e){console.warn("加载角色效果失败，保留基础演出",e)}
    const lead=plan.art?.lead??declaration;
    primeSignature(source,meta);
    if(!plan.movement||plan.strikes.length){
      const index=targets.findIndex(u=>nameOf(u)===nameOf(primary));
      this.showDuel({source,target:primary,sourcePortrait,targetPortrait:targetPortraits[index],meta});
    }
    let finished=false;
    await new Promise((resolve,reject)=>{
      let frame,clock=-lead,previous=performance.now(),lastPaint=-Infinity;
      const finish=(error=null)=>{
        if(finished)return;
        finished=true;
        cancelAnimationFrame(frame);
        this.finishAction=null;
        stopScore(this);
        this._resetBoard(plan,!this.destroyed);
        if(error)reject(error);else resolve();
      };
      this.finishAction=finish;
      const tick=now=>{
        try{
          if(this.skip||this.reducedMotion||this.destroyed)return finish();
          if(this.eco&&plan.art&&plan.art.length/this.speed>=590&&now-lastPaint<30){frame=requestAnimationFrame(tick);return}
          lastPaint=now;
          const delta=clamp(now-previous,0,plan.art?.ult?240:64)*this.speed;
          clock+=delta;
          const audio=plan.art?.ult&&plan.art.player;
          if(audio&&!audio.paused&&audio.currentTime>0&&audio.currentTime!==plan.art.lastAudio){
            const drift=audio.currentTime*1000-clock-lead;
            if(Math.abs(drift)<600){
              const bias=plan.art.bias||0;
              plan.art.bias=clamp(bias+clamp(drift*.32,-delta*.4,delta*.7),-160,160);
              clock+=plan.art.bias-bias;
            }
            plan.art.lastAudio=audio.currentTime;
          }previous=now;
          const time=clock-clamp(clock-hitTime,0,freeze);
          if(time>=0){
            this.drawMapEffect(time,plan);
            this._emitLabels(plan,time);
            if(!plan.gentle&&plan.first!=null)this._shake(plan,clock);
          }
          if(time<0&&plan.art){
            this.mapCtx.clearRect(0,0,this.mapWidth,this.mapHeight);
            if(plan.art.rose)this._movePieces(this.mapCtx,plan,time);
          }
          if(plan.art)scoreFrame(this,plan,clock+lead);
          this.drawDuel(Math.max(time,-declaration),plan);
          if(time>=duration&&(!plan.art||clock+lead>=plan.art.length))finish();
          else frame=requestAnimationFrame(tick);
        }catch(error){finish(error)}
      };
      tick(previous);
    });
    if(!this.skip&&!this.reducedMotion&&!this.destroyed){
      const defeated=[...new Set(plan.strikes.map(h=>h.unit).filter(u=>u?.当前资源&&!livingUnit(u)))];
      if(defeated.length)await this.playPolygonShatter(defeated);
    }
  }


  play({ element = 'neutral', intensity = 1, seed = 1, label = '命中', group = null, base = '' } = {}) {
    const meta = { name: label, weapon: 'arcane', element: normalizeElement(element), shape: 'single', segments: 1, critical: false, control: false, intensity, atlasGroup: group };
    return this.playSkill({ skill: { 名称: label, 效果: [{ 类型: '造成伤害', 元素: element, 段数: 1 }] }, source: null, targets: [], cells: [], seed, tier: intensity > 1.5 ? '重' : '轻', meta, base });
  }

  destroy() {
    this.destroyed=true;
    this.finishAction?.();
    stopScore(this);this.voice=null;this.artist?.clear();this.artist=null;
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


/**
 * AINCRAD Effect Atlas — 特效贴图索引与按需加载。
 *
 * 特效素材以 `assets/effects/<category>-<index>.webp` 命名，由 `assets/effects/manifest.json`
 * 描述。绘制端（tactical-vfx-kit / stage-renderer）可选地取用这些贴图；拿不到时仍回退到
 * 纯 Canvas 绘制，因此缺失素材不会中断战斗演出。
 */

export const EFFECT_CATEGORIES = Object.freeze(['melee', 'ranged', 'hit', 'buff-debuff', 'monster']);

const DEFAULT_BASE = new URL('../../assets/effects/', import.meta.url).href;

/** 按类别分组：{ melee: ['melee-01.webp', ...], ... } */
export function groupManifest(manifest = {}) {
  const grouped = Object.fromEntries(EFFECT_CATEGORIES.map(name => [name, []]));
  for (const [file, meta] of Object.entries(manifest || {})) {
    const category = meta?.category || String(file).split('-')[0];
    (grouped[category] ||= []).push(file);
  }
  for (const list of Object.values(grouped)) list.sort();
  return grouped;
}

/** 依据技能用途与元素挑选最贴切的特效类别。
 *  与 tactical-vfx-kit.js 内的同实现保持一致（该模块需保持零 import 以便内联打包）。 */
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

export class EffectAtlas {
  constructor({ manifest = null, base = DEFAULT_BASE, ImageClass = null, maxConcurrent = 4 } = {}) {
    this.base = base;
    this.manifest = manifest || {};
    this.grouped = groupManifest(this.manifest);
    this.ImageClass = ImageClass;
    this.touched = new Map();   // file -> timestamp，用作 LRU 依据
    this.pending = new Map();
    this.images = new Map();
    this.available = new Map(); // file -> boolean，加载失败标记，避免反复重试
    this.maxConcurrent = maxConcurrent;
    this.ready = false;
  }

  setManifest(manifest) {
    this.manifest = manifest || {};
    this.grouped = groupManifest(this.manifest);
    this.available.clear();
    return this;
  }

  url(file) {
    return /^(https?:|data:|blob:)/.test(file) ? file : new URL(file, this.base).href;
  }

  /** 该类别可用的贴图列表（仅返回已确认可加载的）。 */
  list(category) {
    return (this.grouped[category] || []).filter(file => this.available.get(file) !== false);
  }

  has(category) {
    return this.list(category).length > 0;
  }

  /** 稳定选取：按战斗回合/技能名散列，保证同一技能每次演出用同一张贴图。 */
  pick(category, seed = '') {
    const list = this.list(category);
    if (!list.length) return null;
    const text = String(seed || category);
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    return list[hash % list.length];
  }

  async loadFile(file) {
    if (this.images.has(file)) { this.touched.set(file, Date.now()); return this.images.get(file); }
    if (this.pending.has(file)) return this.pending.get(file);
    const ImageCtor = this.ImageClass || globalThis.Image;
    if (typeof ImageCtor !== 'function') return null;
    const task = new Promise(resolve => {
      const image = new ImageCtor();
      image.decoding = 'async';
      image.onload = async () => {
        try { await image.decode?.(); } catch {}
        this.images.set(file, image);
        this.available.set(file, true);
        this.touched.set(file, Date.now());
        this.pending.delete(file);
        resolve(image);
      };
      image.onerror = () => {
        this.available.set(file, false);
        this.pending.delete(file);
        resolve(null);
      };
      image.src = this.url(file);
    });
    this.pending.set(file, task);
    return task;
  }

  /** 预载若干类别；失败静默降级，不影响战斗。 */
  async preload(categories = ['melee', 'ranged', 'hit'], { concurrency = 4 } = {}) {
    const queue = categories.flatMap(category => (this.grouped[category] || []).slice(0, 3).map(file => ({ category, file })));
    const worker = async () => {
      while (queue.length) {
        const item = queue.shift();
        await this.loadFile(item.file);
      }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, this.maxConcurrent, queue.length || 1) }, worker));
    this.ready = true;
    return this;
  }

  /** 取一张已就绪的贴图；未加载或不可用返回 null，调用方应回退到纯 Canvas 绘制。 */
  image(category, seed = '') {
    const file = this.pick(category, seed);
    if (!file) return null;
    const image = this.images.get(file);
    if (!image) { void this.loadFile(file); return null; }
    this.touched.set(file, Date.now());
    return image;
  }
}

/* Portrait index resolver with alias matching, form/status switching, retries and safe fallbacks. */
const asText = v => typeof v === 'string' ? v.trim() : v == null ? '' : String(v);
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function formFromUnit(unit, record, override = null) {
  if (override) return override;
  if (unit?.exp31State?.mode==='mortis' && record?.forms?.['墨提斯']) return '墨提斯';
  const rawForm = unit?.当前形态 || unit?.形态 || unit?.形态名称 || unit?.form;
  const direct = asText(typeof rawForm === 'object' ? (rawForm?.名称 || rawForm?.name || rawForm?.id) : rawForm);
  if (direct && record?.forms?.[direct]) return direct;
  const statuses = Array.isArray(unit?.状态) ? unit.状态.map(s => typeof s === 'string' ? s : s?.名称).filter(Boolean) : [];
  for (const status of statuses) {
    const mapped = record?.statusForms?.[status];
    if (mapped && record?.forms?.[mapped]) return mapped;
  }
  return record?.defaultForm || 'default';
}

export class PortraitManager {
  constructor({ index = {}, fallbacks = {}, maxRetries = 2, retryDelay = 250, ImageClass = null } = {}) {
    this.records = new Map();
    this.aliases = new Map();
    this.fallbacks = { ...fallbacks };
    this.maxRetries = Math.max(0, Number(maxRetries) || 0);
    this.retryDelay = Math.max(0, Number(retryDelay) || 0);
    this.ImageClass = ImageClass;
    this.pending = new Map();
    this.loaded = new Map();
    for (const [id, record] of Object.entries(index || {})) this.register(id, record);
  }

  register(id, record = {}) {
    const key = asText(id || record.id);
    if (!key) throw new TypeError('立绘记录需要稳定 ID');
    const normalized = { ...record, id: key, forms: { ...(record.forms || {}) } };
    if (!normalized.forms.default && normalized.src) {
      normalized.forms.default = {
        src: normalized.src, width: normalized.width, height: normalized.height,
        avatar: normalized.avatar, eye: normalized.eye
      };
    }
    this.records.set(key, normalized);
    this.aliases.set(key.toLocaleLowerCase(), key);
    for (const alias of normalized.aliases || []) {
      const a = asText(alias);
      if (!a) continue;
      const lookup = a.toLocaleLowerCase();
      const old = this.aliases.get(lookup);
      if (old === undefined || old === key) this.aliases.set(lookup, key);
      else if (this.records.get(old)?.src !== normalized.src) this.aliases.set(lookup, null);
    }
    return normalized;
  }

  _find(name, identity = '') {
    const key = asText(name);
    if (this.records.has(key)) return this.records.get(key);
    const exact = this.aliases.get(key.toLocaleLowerCase());
    if (exact) return this.records.get(exact);
    // An unknown ID is never a prefix search: identical names can have different forms.
    for (const term of asText(identity).split(/[\s,，、/|]+/).filter(Boolean)) {
      const found = this.aliases.get(term.toLocaleLowerCase());
      if (found) return this.records.get(found);
      if (this.fallbacks[term]) return { id: `fallback:${term}`, ...this.fallbacks[term] };
    }
    return null;
  }

  resolve(name, { identity = '', form = null } = {}) {
    const record = this._find(name, identity) || this.records.get('default') || this.fallbacks.default || {};
    const formKey = form || record.defaultForm || 'default';
    const selected = record.forms?.[formKey] || record.forms?.[record.defaultForm] ||
      record.forms?.default || Object.values(record.forms || {})[0] || record;
    return {
      id: record.id || asText(name) || 'default',
      form: record.forms?.[formKey] ? formKey : (record.defaultForm || 'default'),
      ...selected,
      record
    };
  }

  resolveUnit(unit, { form = null, overrides = {} } = {}) {
    const name = unit?.eririColor === 'blue' ? 'spirit-cobalt-guard' : asText(unit?.立绘ID || unit?.立绘 || unit?.立绘名 || unit?.显示名称 || unit?.出场称呼 || unit?.档案ID || unit?.name);
    const identity = [
      unit?.身份, unit?.种族, ...(Array.isArray(unit?.属性标签) ? unit.属性标签 : []),
      unit?.阵营, unit?.等阶
    ].filter(Boolean).join(' ');
    const record = this._find(name, identity) || this.records.get('default') || this.fallbacks.default || {};
    const selectedForm = formFromUnit(unit, record, form || overrides[unit?.出场称呼] || overrides[name]);
    return this.resolve(name, { identity, form: selectedForm });
  }

  switchForm(name, form, options = {}) {
    return this.resolve(name, { ...options, form });
  }

  async _loadImage(src) {
    const ImageCtor = this.ImageClass || globalThis.Image;
    if (!src || typeof ImageCtor !== 'function') return null;
    return new Promise((resolve, reject) => {
      const image = new ImageCtor();
      const timer = setTimeout(() => { image.onload = image.onerror = null; reject(new Error('立绘读取超时')); }, 5000);
      image.decoding = 'async';
      image.onload = async () => {
        try {
          await image.decode?.();
          if (image.naturalWidth === 0) throw Error('立绘未解码');
          resolve(image);
        } catch (error) { reject(error); }
        finally { clearTimeout(timer); }
      };
      image.onerror = () => { clearTimeout(timer); reject(new Error(`立绘加载失败：${src.slice(0, 96)}`)); };
      image.src = src;
      if (image.complete && (image.naturalWidth || image.width)) void image.onload();
    });
  }

  async load(name, options = {}) {
    const record = this.resolve(name, options);
    const cacheKey = `${record.id}|${record.form}|${record.src || ''}`;
    if (this.loaded.has(cacheKey)) return { ...record, image: this.loaded.get(cacheKey), loaded: true };
    if (this.pending.has(cacheKey)) return this.pending.get(cacheKey);
    const task = (async () => {
      if (record.src) {
        for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
          try {
            const image = await this._loadImage(record.src);
            if (image) {
              this.loaded.set(cacheKey, image);
              return { ...record, image, loaded: true, fallback: false, attempts: attempt + 1 };
            }
          } catch (error) {
            if (attempt >= this.maxRetries) break;
            await delay(this.retryDelay * (attempt + 1));
          }
        }
      }
      const fallback = this.fallbacks.default || this.records.get('default') || {};
      const fallbackForm = fallback.forms?.[fallback.defaultForm || 'default'] || fallback.forms?.default || fallback;
      let image = null;
      if (fallbackForm.src) {
        try { image = await this._loadImage(fallbackForm.src); } catch {}
      }
      return {
        ...record, ...fallbackForm, id: record.id || 'default',
        form: 'default', image, loaded: !!image, fallback: true,
        attempts: this.maxRetries + 1
      };
    })().finally(() => this.pending.delete(cacheKey));
    this.pending.set(cacheKey, task);
    return task;
  }

  async preload(units = [], { concurrency = 4, overrides = {} } = {}) {
    const queue = [...units];
    const results = [];
    const worker = async () => {
      while (queue.length) {
        const unit = queue.shift();
        const name = unit?.eririColor === 'blue' ? 'spirit-cobalt-guard' : asText(unit?.立绘ID || unit?.立绘名 || unit?.显示名称 || unit?.出场称呼 || unit?.name);
        const resolved = this.resolveUnit(unit, { overrides });
        results.push(await this.load(name, { identity: unit?.身份 || '', form: resolved.form }));
      }
    };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, queue.length || 1)) }, worker));
    return results;
  }

  clear() {
    this.pending.clear();
    this.loaded.clear();
  }
}

export default PortraitManager;

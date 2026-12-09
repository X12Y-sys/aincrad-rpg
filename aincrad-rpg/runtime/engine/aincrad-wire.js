// Decode V1.2 snapshots and definitions into the current spellings at input boundaries.
const patterns = [
  [/\u6218\u610f/g, '专注值'],
  [/\u6839\u6e90/g, '属性标签'],
  [/\u6597\u6c14/g, '专注值']
];
function currentName(name) {
  return patterns.reduce((value, [from, to]) => value.replace(from, to), name);
}

export function normalizeAincradWire(raw) {
  if (typeof raw === 'string') return currentName(raw);
  if (Array.isArray(raw)) {
    const normalized = raw.map(normalizeAincradWire);
    return normalized.some((item, index) => item !== raw[index]) ? normalized : raw;
  }
  if (!raw || Object.getPrototypeOf(raw) !== Object.prototype) return raw;
  const entries = Object.entries(raw);
  let changed = false;
  const normalized = entries.flatMap(([key, value]) => {
    const name = currentName(key);
    const next = normalizeAincradWire(value);
    changed ||= name !== key || next !== value;
    return name !== key && Object.hasOwn(raw, name) ? [] : [[name, next]];
  });
  return changed ? Object.fromEntries(normalized) : raw;
}

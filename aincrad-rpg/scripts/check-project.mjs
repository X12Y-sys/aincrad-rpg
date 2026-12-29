import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const readJSON = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const maps = readJSON('runtime/data-schemas/maps.json');
const portraits = readJSON('runtime/data-schemas/portraits.json');
const progression = readJSON('runtime/data-schemas/progression.json');
const graph = readJSON('runtime/aincrad/module-graph.json');
const errors = [];
const scan = (value, at = '$') => {
  if (typeof value === 'string' && /\.svg(?:$|[?#])/i.test(value)) errors.push(`SVG 路径残留：${at} = ${value}`);
  else if (Array.isArray(value)) value.forEach((v, i) => scan(v, `${at}[${i}]`));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) scan(v, `${at}.${k}`);
};
for (const [file, value] of Object.entries({maps, portraits, progression})) scan(value, file);
for (const [modulePath, deps] of Object.entries(graph)) {
  if (!fs.existsSync(path.join(root, modulePath))) errors.push(`模块缺失：${modulePath}`);
  for (const target of Object.values(deps || {})) if (!fs.existsSync(path.join(root, target))) errors.push(`依赖缺失：${modulePath} -> ${target}`);
}
if (Object.keys(maps.floors || {}).length !== 100) errors.push('楼层地图数量不是 100');
if (Object.keys(portraits.portraits || {}).length < 1) errors.push('立绘索引为空');
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`OK: ${Object.keys(maps.floors).length} 层地图；${Object.keys(graph).length} 个模块节点；无 SVG 资源路径。`);

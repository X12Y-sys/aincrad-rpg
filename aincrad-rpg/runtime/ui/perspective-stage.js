/**
 * PerspectiveStage — generic port of source runtime module 30.
 * World coordinates (2000x1400) and the trapezoid projection (y=400..1130, x=240..1760)
 * match the boundless-ground high-angle tactical framing.
 * Stage 2 additions: depthAlpha() for optical perspective grid attenuation and
 * tileCornerBrackets() for luminous optical corner reticles.
 */
export const WORLD_SIZE = Object.freeze({ width: 2000, height: 1400 });
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const key = p => `${p.列},${p.行}`;

export class PerspectiveStage {
  constructor(map = { 列: 8, 行: 8 }) { this.setMap(map); }
  setMap(map = {}) {
    const cols = Number(map.列), rows = Number(map.行);
    this.map = {
      列: Number.isInteger(cols) && cols > 0 ? cols : 8,
      行: Number.isInteger(rows) && rows > 0 ? rows : 8
    };
    return this.map;
  }
  minCoverScale(width, height) {
    const w = Math.max(1, Number(width) || 0);
    const h = Math.max(1, Number(height) || 0);
    return Math.max(w / WORLD_SIZE.width, h / WORLD_SIZE.height);
  }
  groundPoint(col, row) {
    const t = (row - .5) / this.map.行;
    const step = (820 + t * 700) / this.map.列;
    return { x: 1000 + (col - (this.map.列 + 1) / 2) * step, y: 400 + Math.pow(t, 1.2) * 730 };
  }
  boundaryPoint(colEdge, rowEdge) {
    const t = rowEdge / this.map.行;
    const step = (820 + t * 700) / this.map.列;
    return { x: 1000 + (colEdge - this.map.列 / 2) * step, y: 400 + Math.pow(t, 1.2) * 730 };
  }
  cellCorners(col, row) {
    return [
      this.boundaryPoint(col - 1, row - 1),
      this.boundaryPoint(col, row - 1),
      this.boundaryPoint(col, row),
      this.boundaryPoint(col - 1, row)
    ];
  }
  depthAlpha(row) {
    const t = clamp((row - .5) / Math.max(1, this.map.行), 0, 1);
    return Number((0.44 + t * 0.56).toFixed(3));
  }
  tileCornerBrackets(col, row, frac = 0.22) {
    const [tl, tr, br, bl] = this.cellCorners(col, row);
    const lerp = (a, b, f) => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
    const pt = p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    const seg = (a, corner, b) => `M${pt(lerp(corner, a, frac))} L${pt(corner)} L${pt(lerp(corner, b, frac))}`;
    return `${seg(bl, tl, tr)} ${seg(tl, tr, br)} ${seg(tr, br, bl)} ${seg(br, bl, tl)}`;
  }
  allCells() {
    return Array.from({ length: this.map.列 * this.map.行 }, (_, i) => ({
      列: i % this.map.列 + 1, 行: Math.floor(i / this.map.列) + 1
    }));
  }
  cellWidth(row) {
    const t = (row - .5) / this.map.行;
    return (820 + t * 700) / this.map.列;
  }
  figureHeight(row) {
    return 230 * (.78 + .045 * (.5 + (row - .5) / this.map.行 * 5)) * (.6 + .4 * 5 / this.map.行);
  }
  unitCenter(unit, position = unit?.位置) {
    const size = unit?.体型 === 2 ? 2 : 1;
    return size === 2
      ? { 列: position.列 + .5, 行: position.行 + .5 }
      : { 列: position.列, 行: position.行 };
  }
  occupiedCells(unit) {
    const size = unit?.体型 === 2 ? 2 : 1, p = unit?.位置 || { 列: 1, 行: 1 };
    return Array.from({ length: size * size }, (_, i) => ({
      列: p.列 + i % size, 行: p.行 + Math.floor(i / size)
    }));
  }
  focusCamera(position, width, height, zoom = 1, insets = { 上: 0, 下: 0 }, sizeMultiplier = 1) {
    const p = this.groundPoint(position.列, position.行);
    const mobile = width < 700, n = 2.6, step = this.cellWidth(position.行);
    const minCover = this.minCoverScale(width, height);
    const usableHeight = Math.max(160, height - (insets.上 || 0) - (insets.下 || 0));
    const rowHeight = 730 / this.map.行 * 1.1;
    const figureHeight = this.figureHeight(position.行) * sizeMultiplier;
    const vertical = 3.2 * rowHeight + figureHeight * .95;
    const base = mobile
      ? width / (n * step)
      : clamp(usableHeight / vertical, Math.max(minCover * 1.06, width / (5.2 * step)), width / (3.4 * step));
    const minScale = Math.max(minCover, mobile && zoom < 1 ? minCover : .54);
    const scale = Math.min(
      sizeMultiplier > 1 ? Math.max(minCover, usableHeight * .84 / figureHeight) : 2.6,
      Math.max(minScale, Math.min(2.6, base * zoom))
    );
    const centerY = mobile
      ? height * .56 + (figureHeight - this.figureHeight(position.行)) * .42 * scale
      : (insets.上 || 0) + usableHeight * .52 + (figureHeight * .42 - rowHeight * .12) * scale;
    return this.clampCamera({
      scale,
      x: width * (mobile ? .5 : .47) - p.x * scale,
      y: centerY - p.y * scale
    }, width, height);
  }
  clampCamera(camera, width, height) {
    const minScale = this.minCoverScale(width, height);
    const scale = Math.max(minScale, Number(camera?.scale) || minScale);
    const clampAxis = (v, viewport, world) => {
      const remainder = viewport - world * scale;
      if (remainder >= 0) return remainder / 2;
      return Math.max(remainder, Math.min(0, v));
    };
    return {
      ...camera,
      scale,
      x: clampAxis(Number(camera?.x) || 0, width, WORLD_SIZE.width),
      y: clampAxis(Number(camera?.y) || 0, height, WORLD_SIZE.height)
    };
  }
  frameCamera(cells, width, height, insets = { 上: 0, 下: 0 }, maxScale = 2.6) {
    const minCover = this.minCoverScale(width, height);
    if (!cells?.length) return this.clampCamera({ scale: Math.max(minCover, 1), x: 0, y: 0 }, width, height);
    const corners = cells.flatMap(c => this.cellCorners(c.列, c.行));
    const xs = corners.map(p => p.x);
    const heads = cells.map(c => this.groundPoint(c.列, c.行).y - this.figureHeight(c.行));
    const left = Math.min(...xs), right = Math.max(...xs);
    const top = Math.min(...heads), bottom = Math.max(...corners.map(p => p.y));
    const pad = 16, usableWidth = Math.max(120, width - pad * 2);
    const usableHeight = Math.max(120, height - (insets.上 || 0) - (insets.下 || 0) - pad * 2);
    const desired = Math.min(maxScale, usableWidth / Math.max(1, right - left), usableHeight / Math.max(1, bottom - top));
    const scale = Math.max(minCover, desired);
    return this.clampCamera({
      scale,
      x: width / 2 - (left + right) / 2 * scale,
      y: (insets.上 || 0) + pad + usableHeight / 2 - (top + bottom) / 2 * scale
    }, width, height);
  }
  unitsCamera(units, width, height, insets = { 上: 0, 下: 0 }, maxScale = 2.6, minScale = .22) {
    const minCover = Math.max(minScale, this.minCoverScale(width, height));
    const corners = units.flatMap(unit => this.occupiedCells(unit).flatMap(p => this.cellCorners(p.列, p.行)));
    if (!corners.length) return this.clampCamera({ scale: Math.max(minCover, Math.min(maxScale, 1)), x: 0, y: 0 }, width, height);
    const xs = corners.map(p => p.x);
    const left = Math.min(...xs) - 56, right = Math.max(...xs) + 56;
    const top = Math.min(...units.map(u => {
      const c = this.unitCenter(u), h = this.figureHeight(c.行) * (u.体型 === 2 ? 2 : 1);
      return this.groundPoint(c.列, c.行).y - h;
    }));
    const bottom = Math.max(...corners.map(p => p.y)) + 28;
    const usableHeight = Math.max(120, height - (insets.上 || 0) - (insets.下 || 0));
    const desired = Math.min(maxScale, (width - 32) / Math.max(1, right - left), usableHeight / Math.max(1, bottom - top));
    const scale = Math.max(minCover, desired);
    return this.clampCamera({
      scale, x: width / 2 - (left + right) / 2 * scale,
      y: (insets.上 || 0) + usableHeight / 2 - (top + bottom) / 2 * scale
    }, width, height);
  }
  farCamera(width, height, referenceScale) {
    const scale = Math.max(this.minCoverScale(width, height), (Number(referenceScale) || 0) * .78);
    return this.clampCamera({ scale, x: width / 2 - WORLD_SIZE.width / 2 * scale, y: (height - WORLD_SIZE.height * scale) * .35 }, width, height);
  }
}
export { key as perspectiveCellKey };


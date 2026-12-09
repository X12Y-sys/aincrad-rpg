/**
 * Source-derived, asset-free opening choreography helpers (original modules 45/48).
 * All calculations are pure; BattleHost owns DOM, camera, and animation timing.
 */
export const ENTRY = Object.freeze({
  startTilt: 12, blackBarRatio: .09, maxDuration: 4000,
  walk: 400, reveal: 400, fall: 360, staggerCap: 320,
  titleHold: 650, titleMin: 300
});
const alive = unit => !unit?.当前资源 || Number(unit.当前资源.生命) > 0;
const isBoss = unit => unit?.档案类型 === 'boss' || unit?.bossType === 'floor-boss' || unit?.等阶 === '首领' || unit?.体型 === 2;
const isSummon = unit => !!unit?.召唤者;
const lerp = (a,b,t) => a + (b-a)*t;

export function isSurpriseStart(units = [], map = {}, requested = false) {
  if (requested) return true;
  const player = units.find(unit => unit.阵营 === '己方' && (unit.操控 === '是' || unit.主控 === '是'));
  if (!player) return false;
  const front = Math.max(1, Math.ceil((Number(map.列) || 7) / 2) - 1);
  return units.some(unit => unit.阵营 === '敌方' && unit.位置?.列 <= front &&
    Math.abs((unit.位置?.行 || 0) - (player.位置?.行 || 0)) <= 2);
}

export function buildEntryPlan(units = [], { surprise = false } = {}) {
  const active = units.filter(alive);
  const boss = active.find(unit => unit.阵营 === '敌方' && isBoss(unit)) || null;
  const side = (faction, kind, baseDelay, comparator) => {
    const members = active.filter(unit => unit.阵营 === faction && unit !== boss);
    const walkers = members.filter(unit => !isSummon(unit)).sort(comparator);
    const gap = walkers.length > 1 ? Math.min(baseDelay, ENTRY.staggerCap / (walkers.length - 1)) : 0;
    const items = walkers.map((unit, i) => ({
      name: unit.出场称呼, kind, delay: Math.round(i * gap)
    }));
    const arrival = new Map(items.map(item => [
      item.name, item.delay + (kind === 'fall' ? ENTRY.fall : ENTRY.walk)
    ]));
    for (const summon of members.filter(isSummon)) {
      items.push({
        name: summon.出场称呼, kind: 'fade',
        delay: arrival.has(summon.召唤者) ? arrival.get(summon.召唤者) + 120 : 0
      });
    }
    return items;
  };
  return {
    allies: side('己方','l',80,(a,b)=>b.位置.列-a.位置.列 || a.位置.行-b.位置.行),
    enemies: side('敌方',surprise?'fall':'r',surprise?50:80,(a,b)=>a.位置.列-b.位置.列 || a.位置.行-b.位置.行),
    boss: boss ? { name: boss.出场称呼, kind: 'boss', heavy: boss.体型 === 2 } : null
  };
}
const teamDuration = items => items.reduce((max,item) => Math.max(
  max, item.delay + (item.kind === 'fall' ? ENTRY.fall : item.kind === 'fade' ? ENTRY.reveal : ENTRY.walk)
),0);

export function buildEntryTimeline(plan) {
  const zero = 200;
  const beats = {
    gate: { start: 0, duration: zero, flight: 170 },
    lower: { start: zero, duration: 950, tiltPart: .82 },
    title: { start: zero + 150 },
    grid: { start: zero + 620, duration: 820, layerSwap: 280 },
    allies: { start: zero + 800, duration: teamDuration(plan.allies) },
    pan: { start: zero + 1100, duration: 680 },
    enemies: { start: zero + 1480, duration: teamDuration(plan.enemies) }
  };
  const synced = Math.max(...['lower','grid','allies','pan','enemies'].map(k => beats[k].start + beats[k].duration));
  const settle = { duration: 740, camera: 620, raiseBars: 260, stamp: 520 };
  let boss = null, tail = synced;
  if (plan.boss) {
    const push = 300;
    const over = synced + push + ENTRY.titleHold + settle.duration - ENTRY.maxDuration;
    const title = Math.max(ENTRY.titleMin, ENTRY.titleHold - Math.max(0,over));
    boss = { start: synced, push, land: 300, title, duration: push + title };
    tail = synced + boss.duration;
  }
  return {
    ...beats, synced, boss,
    settle: { ...settle, start: tail },
    total: tail + settle.duration,
    short: 500
  };
}

export function buildCameraSet(units, width, height, endCamera, perspective) {
  const active = (units || []).filter(alive);
  const edge = height * ENTRY.blackBarRatio + 12;
  const insets = { 上: edge, 下: edge };
  const minScale = Math.max(width / 2000, height / 1400);
  const frame = (members, maxScale) => members.length
    ? perspective.unitsCamera(members,width,height,insets,maxScale,minScale)
    : perspective.clampCamera({...endCamera},width,height);
  const allies = frame(active.filter(unit=>unit.阵营==='己方'),endCamera.scale*.92);
  const enemies = frame(active.filter(unit=>unit.阵营==='敌方'),endCamera.scale*.92);
  const boss = active.find(unit=>unit.阵营==='敌方'&&isBoss(unit));
  return {
    far: perspective.farCamera(width,height,allies.scale),
    allies, enemies,
    boss: boss ? frame([boss],endCamera.scale*1.05) : null,
    end: perspective.clampCamera({...endCamera},width,height)
  };
}

export function buildDrawLines(map, perspective) {
  const cols = Number(map.列) || 7, rows = Number(map.行) || 7;
  const point = p => `${Number(p.x.toFixed(1))},${Number(p.y.toFixed(1))}`;
  const points = values => values.map(point).join(' ');
  const verticalDelay = col => Math.round(90 + col / cols * 700);
  let lines = '';
  for (let row=0; row<=rows; row++) {
    const a=perspective.boundaryPoint(0,row), b=perspective.boundaryPoint(cols,row);
    lines += `<line class="h" pathLength="1" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" style="--d:${row*18}ms"/>`;
  }
  for (let col=0; col<=cols; col++) {
    const path = Array.from({length:rows+1},(_,row)=>perspective.boundaryPoint(col,row));
    lines += `<polyline class="v" pathLength="1" points="${points(path)}" style="--d:${verticalDelay(col)}ms"/>`;
  }
  const corners=[perspective.boundaryPoint(0,0),perspective.boundaryPoint(cols,0),
    perspective.boundaryPoint(cols,rows),perspective.boundaryPoint(0,rows)];
  const allyCols=Math.max(1,Math.ceil(cols/2)-1);
  const zone=(a,b,delay)=>{
    const corners=[perspective.boundaryPoint(a,0),perspective.boundaryPoint(b,0),
      perspective.boundaryPoint(b,rows),perspective.boundaryPoint(a,rows)];
    const xs=corners.map(p=>p.x), left=Math.min(...xs), right=Math.max(...xs);
    const top=corners[0].y, bottom=corners[2].y;
    return {
      left, top, width:right-left, height:bottom-top, delay,
      shape:corners.map(p=>`${Number((p.x-left).toFixed(1))}px ${Number((p.y-top).toFixed(1))}px`).join(',')
    };
  };
  return {
    lines, count:rows+1+cols+1,
    outer:`M0 0H2000V1400H0Z M${corners.map(point).join('L')}Z`,
    allyZone:zone(0,allyCols,120),
    enemyZone:zone(cols-allyCols,cols,verticalDelay(cols-allyCols))
  };
}

// Estimate visual width for a responsive, single-line location title. CJK and
// wide glyphs count as full em; Latin characters reserve a conservative .72 em.
export function entryTitleUnits(text = '') {
  return Math.max(1,Array.from(String(text)).reduce((n,c)=>n+(/^[\x00-\x7F]$/.test(c)? .72 : 1),0));
}

export function entryTitle({ location='', city='', region='', name='' }={}) {
  const large=String(location||name||'').trim();
  if (!large) return null;
  const small=[city,region].map(x=>String(x||'').trim())
    .filter(x=>x&&!['通用','地形'].includes(x)&&!large.includes(x)).join(' · ');
  return { large, small };
}
export const easeInOut = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
export const easeOut = t => 1-Math.pow(1-t,3);
export const interpolateCamera = (a,b,t) => ({
  x:lerp(a.x,b.x,t), y:lerp(a.y,b.y,t), scale:lerp(a.scale,b.scale,t)
});

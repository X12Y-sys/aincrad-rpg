// One authoritative battlefield size for all Aincrad encounters.
export const BATTLEFIELD_SIZE = Object.freeze({ 列: 8, 行: 8 });
export const isBattlefieldSize = map => map?.列 === 8 && map?.行 === 8;

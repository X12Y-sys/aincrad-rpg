const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function normalizeCrop(region,sourceWidth,sourceHeight){
  if(!Array.isArray(region)||region.length!==4)throw new TypeError('裁切区域必须是 [x,y,width,height]');
  const normalized=region.every(v=>Number.isFinite(v)&&v>=0&&v<=1);
  const [x,y,w,h]=region;const px=normalized?x*sourceWidth:x,py=normalized?y*sourceHeight:y,pw=normalized?w*sourceWidth:w,ph=normalized?h*sourceHeight:h;
  const left=Math.max(0,Math.min(sourceWidth-1,px)),top=Math.max(0,Math.min(sourceHeight-1,py));
  return {x:left,y:top,width:Math.max(1,Math.min(sourceWidth-left,pw)),height:Math.max(1,Math.min(sourceHeight-top,ph))};
}
export function cropSvg({src='',sourceWidth=1,sourceHeight=1,region=[0,0,1,1],className='portrait-crop',label='portrait',fit='none'}={}){
  const r=normalizeCrop(region,sourceWidth,sourceHeight);const href=esc(src);
  return `<svg class="${esc(className)}" viewBox="${r.x} ${r.y} ${r.width} ${r.height}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${href?`<image href="${href}" x="0" y="0" width="${sourceWidth}" height="${sourceHeight}" preserveAspectRatio="${fit==='meet'?'xMidYMid meet':'none'}"/>`:`<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="#263343"/><text x="${r.x+r.width/2}" y="${r.y+r.height/2}" text-anchor="middle" dominant-baseline="middle" fill="#b8c6d8" font-size="${Math.max(8,r.height*.12)}">NO PORTRAIT</text>`}</svg>`;
}
export function createPortraitElement(options={}){const wrap=document.createElement('div');wrap.innerHTML=cropSvg(options).trim();return wrap.firstElementChild;}
export function avatarAndCutIn(record){const w=record.width||1,h=record.height||1;return {avatar:normalizeCrop(record.avatar||[.25,.03,.5,.3],w,h),eye:normalizeCrop(record.eye||[.2,.12,.6,.1],w,h)};}

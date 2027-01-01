import * as session from '../aincrad/session.js';
import * as player from '../aincrad/player-sync.js';
import * as unit from '../engine/unit-builder.js';
import * as workshop from '../aincrad/workshop.js';
import * as loadout from '../engine/loadout.js';
import {placeholder} from './catalog.js';
export const modules={session,'player-sync':player,'unit-builder':unit,workshop,loadout};
export function install(opts){
 const style=document.createElement('style');
 style.textContent=__STYLE20__;document.head.append(style);
 const base=opts.assetBase||base20,urls=[base,...(opts.assetFallbacks||[])].filter((v,i,a)=>a.indexOf(v)===i);
 const attempts=new WeakMap();
 function retry(e){
   const img=e.target;
   if(!(img instanceof HTMLImageElement||img instanceof HTMLAudioElement))return;
   const src=img.src;
   if(!src||src.startsWith('data:')||src.startsWith('blob:'))return;
   const prefix=urls.find(k=>src.startsWith(k));if(!prefix)return;
   const path=src.slice(prefix.length);
   if(!path.startsWith('assets/'))return;
   let t=attempts.get(img);if(!t||t.path!==path){t={path,seen:new Set()};attempts.set(img,t)}
   t.seen.add(prefix);const next=urls.find(x=>!t.seen.has(x));
   e.stopImmediatePropagation();
   if(next)img.src=next+path;
   else if(img instanceof HTMLImageElement)img.src=placeholder;
 }
 globalThis.__aincradAssetRetry=retry;
 document.addEventListener('error',retry,true);
 return ()=>{if(globalThis.__aincradAssetRetry===retry)delete globalThis.__aincradAssetRetry;document.removeEventListener('error',retry,true);style.remove()}
}
export function warn(root,message){
 let p=document.createElement('aside');p.className='a20-warn';p.setAttribute('role','status');
 p.style.cssText='display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 12px;margin:4px 0;background:#e6f3ff;color:#16364d;border:1px solid #9ec3dc;border-radius:9px;font:14px/1.6 system-ui;overflow-wrap:anywhere';
 p.textContent=message;
 let x=document.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label','关闭提示');x.style.cssText='color:inherit;background:transparent;border:none;font-size:18px;cursor:pointer';x.onclick=()=>p.remove();p.append(x);root.before(p);return p
}
export function summary(o,title,details){
 const a=document.createElement('section'),b=document.createElement('strong'),p=document.createElement('div');
 a.style.cssText='background:#152d43;color:#dcf0ff;padding:14px 16px;border:1px solid #45687e;border-radius:9px;font:14px/1.65 system-ui;white-space:pre-wrap;overflow-wrap:anywhere';
 b.textContent=title;p.textContent=details;a.append(b,p);o.root.replaceChildren(a);o.notice.textContent='';return {destroy(){a.remove()}}
}

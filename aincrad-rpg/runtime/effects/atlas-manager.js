/* Sprite atlas loader and tint cache. Brightness-mask tint uses destination-in powers + source-in fills. */
const makeCanvas=(w,h)=>typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h});
const isCanvasEnv=()=>typeof document!=='undefined'||typeof OffscreenCanvas!=='undefined';
export class AtlasManager{
  constructor({pixelBudget=null,maxResidentAtlases=null,coreAtlases=[]}={}){this.manifest={};this.groupIndex=new Map();this.images=new Map();this.loading=new Map();this.tinted=new Map();this.tintedPixels=0;this.lastUse=new Map();this.clock=0;this.pixelBudget=pixelBudget;this.maxResidentAtlases=maxResidentAtlases;this.coreAtlases=new Set(coreAtlases);}
  register(manifest){
    const source=structuredClone(manifest||{}),atlases=source.atlases||source,groups=source.groups||{};this.manifest={};this.groupIndex.clear();
    for(const [atlasId,a0] of Object.entries(atlases)){if(!a0||typeof a0!=='object'||!a0.src)continue;const a={...a0,groups:{...(a0.groups||{})}};for(const [groupId,g] of Object.entries(groups))if(g.atlas===atlasId)a.groups[groupId]={...g};this.manifest[atlasId]=a;for(const [groupId,g] of Object.entries(a.groups))this.groupIndex.set(groupId,{atlasId,atlas:a,group:g});}
    return this;
  }
  limits(){const narrow=typeof innerWidth!=='undefined'&&innerWidth<700;return {pixels:this.pixelBudget??(narrow?4_500_000:9_000_000),atlases:this.maxResidentAtlases??(narrow?6:10)};}
  touch(id){this.lastUse.set(id,++this.clock);}
  async loadAtlas(id,base=''){
    if(this.images.has(id)){this.touch(id);return true;}if(this.loading.has(id))return this.loading.get(id);
    const meta=this.manifest[id];if(!meta||typeof Image==='undefined')return false;
    const promise=new Promise(resolve=>{const img=new Image();img.decoding='async';img.onload=async()=>{try{await img.decode?.();}catch{}this.images.set(id,img);this.loading.delete(id);this.touch(id);this.evictAtlases();resolve(true);};img.onerror=()=>{this.loading.delete(id);resolve(false);};img.src=/^(https?:|data:|blob:)/.test(meta.src)?meta.src:new URL(meta.src,base||document.baseURI).href;});
    this.loading.set(id,promise);return promise;
  }
  async loadCore(base=''){return Promise.all([...this.coreAtlases].map(id=>this.loadAtlas(id,base))).then(a=>a.every(Boolean));}
  ensureGroup(groupId,base=''){const item=this.groupIndex.get(groupId);if(!item)return Promise.resolve(false);return this.loadAtlas(item.atlasId,base);}
  groupMeta(groupId){return this.groupIndex.get(groupId)||null;}
  frameRect(groupId,frame=0){const item=this.groupIndex.get(groupId);if(!item)return null;const g=item.group,i=((Math.floor(frame)%g.frames)+g.frames)%g.frames;return {x:g.x+(i%g.columns)*g.cellWidth,y:g.y+Math.floor(i/g.columns)*g.cellHeight,width:g.cellWidth,height:g.cellHeight,atlasId:item.atlasId,kind:item.atlas.kind||'baked'};}
  tintKey(groupId,colors){return `${groupId}|${colors.join('|')}`;}
  tintedGroup(groupId,colors){
    const key=this.tintKey(groupId,colors);if(this.tinted.has(key)){const v=this.tinted.get(key);this.tinted.delete(key);this.tinted.set(key,v);return v;}
    const item=this.groupIndex.get(groupId),img=item&&this.images.get(item.atlasId);if(!item||!img||!isCanvasEnv())return null;
    const g=item.group,W=g.cellWidth*g.columns,H=g.cellHeight*Math.ceil(g.frames/g.columns);const source=makeCanvas(W,H),s=source.getContext('2d');s.drawImage(img,g.x,g.y,W,H,0,0,W,H);
    const layer=(power,color)=>{const c=makeCanvas(W,H),ctx=c.getContext('2d');ctx.drawImage(source,0,0);ctx.globalCompositeOperation='destination-in';for(let i=1;i<power;i++)ctx.drawImage(source,0,0);ctx.globalCompositeOperation='source-in';ctx.fillStyle=color;ctx.fillRect(0,0,W,H);return c;};
    const out=layer(1,colors[2]||'#223344'),ctx=out.getContext('2d');ctx.globalCompositeOperation='lighter';ctx.drawImage(layer(2,colors[1]||'#88aacc'),0,0);ctx.drawImage(layer(4,colors[0]||'#ffffff'),0,0);
    this.tinted.set(key,out);this.tintedPixels+=W*H;this.evictTinted();return out;
  }
  evictTinted(){const max=this.limits().pixels;while(this.tintedPixels>max&&this.tinted.size){const [key,canvas]=this.tinted.entries().next().value;this.tinted.delete(key);this.tintedPixels-=canvas.width*canvas.height;}}
  evictAtlases(){const limit=this.limits().atlases;let noncore=[...this.images.keys()].filter(k=>!this.coreAtlases.has(k));while(noncore.length>limit){noncore.sort((a,b)=>(this.lastUse.get(a)||0)-(this.lastUse.get(b)||0));const id=noncore.shift();this.images.delete(id);this.loading.delete(id);for(const [key,c] of this.tinted){if(this.groupIndex.get(key.split('|')[0])?.atlasId===id){this.tinted.delete(key);this.tintedPixels-=c.width*c.height;}}}}
  drawFrame(ctx,groupId,frame,x,y,w,h,{colors=null,alpha=1,rotation=0,flipX=false,base=''}={}){
    const item=this.groupIndex.get(groupId),img=item&&this.images.get(item.atlasId),rect=this.frameRect(groupId,frame);if(!item||!img||!rect){this.ensureGroup(groupId,base);return false;}
    this.touch(item.atlasId);let source=img,sx=rect.x,sy=rect.y,sw=rect.width,sh=rect.height;
    if((item.atlas.kind||'baked')==='mask'&&colors){source=this.tintedGroup(groupId,colors);if(!source)return false;sx=(Math.floor(frame)%item.group.frames%item.group.columns)*sw;sy=Math.floor((Math.floor(frame)%item.group.frames)/item.group.columns)*sh;}
    const old=ctx.globalAlpha;ctx.globalAlpha=old*Math.max(0,Math.min(1,alpha));
    if(rotation||flipX){ctx.save();ctx.translate(x,y);if(rotation)ctx.rotate(rotation);if(flipX)ctx.scale(-1,1);ctx.drawImage(source,sx,sy,sw,sh,-w/2,-h/2,w,h);ctx.restore();}
    else ctx.drawImage(source,sx,sy,sw,sh,x-w/2,y-h/2,w,h);ctx.globalAlpha=old;return true;
  }
  stats(){return {atlases:[...this.images.keys()],tintedEntries:this.tinted.size,tintedPixels:this.tintedPixels,pending:this.loading.size};}
  clear(){this.images.clear();this.loading.clear();this.tinted.clear();this.lastUse.clear();this.tintedPixels=0;}
}
export default AtlasManager;

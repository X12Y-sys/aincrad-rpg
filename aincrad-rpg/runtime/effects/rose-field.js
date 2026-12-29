// A visual projection of the live rose array. No sorting or changes on combat objects.
const files = Object.fromEntries(['bud','bloom','watch','fire'].map(k=>[k,
  new URL('../../assets/effects/marks/rose-'+k+'.webp',import.meta.url).href]))
const distance=(m,p)=>Math.abs(m.col-p.列)+Math.abs(m.row-p.行)
function reaches(a,b){
 const dx=Math.abs(a.col-b.col),dy=Math.abs(a.row-b.row)
 return (a.mature?Math.max(dx,dy):dx+dy)<=1
}
export function roseOrder(marks,aim,all=false){
 const left=new Set(marks),out=[]
 function add(mark){
  if(!left.delete(mark))return
  out.push(mark)
  for(const other of marks)if(left.has(other)&&other.ownerId===mark.ownerId&&reaches(mark,other))add(other)
 }
 if(all)for(const m of marks)add(m)
 else if(aim&&marks.length)add(marks.reduce((a,b)=>distance(b,aim)<distance(a,aim)?b:a))
 return out
}
export function roseCells(active){
 const cells=new Map()
 for(const m of active)for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
  const col=m.col+x,row=m.row+y
  if(col<1||col>8||row<1||row>8||(!m.mature&&Math.abs(x)+Math.abs(y)>1))continue
  cells.set(col+':'+row,{col,row})
 }
 return cells
}
function outline(view,active){
 const cells=roseCells(active)
 let body='',edge=''
 for(const {col,row} of cells.values()){
  const v=view.cellCorners(col,row)
  const pos=i=>v[i].x.toFixed(2)+' '+v[i].y.toFixed(2)
  body+='M'+pos(0)+'L'+pos(1)+'L'+pos(2)+'L'+pos(3)+'Z'
  ;[[0,-1],[1,0],[0,1],[-1,0]].forEach(([x,y],i)=>{
   if(!cells.has((col+x)+':'+(row+y)))edge+='M'+pos(i)+'L'+pos((i+1)%4)
  })
 }
 return '<g data-zone="rose" data-size="'+cells.size+'"><path fill="#d40144" opacity=".14" d="'+body+'"/><path stroke="#4d061c" stroke-width="6" opacity=".86" d="'+edge+'"/><path stroke="#ffb56f" stroke-width="3" d="'+edge+'"/></g>'
}
function roseSelection(host,state){
 const point=host.selectedCell
 if(host.mode!=='skill'||!point||host.preview?.合法===false||!/合书收束|伏笔引爆/.test(host.selectedSkill||''))return []
 const own=(state.roseMarks||[]).filter(m=>m.ownerId===state.当前行动者)
 return roseOrder(own,point,(point.variant??host.skillOptions?.variant)==='all')
}
// Preview targets are only used for presentation. The engine gets the unmodified point and target.
export function roseForecast(host,state){
 const chosen=roseSelection(host,state)
 if(!chosen.length)return null
 const names=new Set((host.forecastEvents||[]).filter(e=>
   (e.类型==='伤害'||e.类型==='闪避')&&e.行动者===state.当前行动者&&/伏笔/.test(e.技能名称||e.技能)
 ).map(e=>e.目标))
 const targets=state.单位.filter(u=>names.has(u.出场称呼))
 const all=(host.selectedCell.variant??host.skillOptions?.variant)==='all'
 const meta=(all?'全卷':'定点')+' '+chosen.length+' 枚 · '+roseCells(chosen).size+' 格 · 预计波及 '+targets.length+' 人'
 return {targets,meta}
}
export function roseLayer(host,state,fieldScale,occupied){
 const all=state.roseMarks
 if(!all?.length){host.roseOverlay?.replaceChildren();return ''}
 const view=host.perspective
 const chosen=roseSelection(host,state)
 let under=chosen.length?outline(view,chosen):'',above='',front=''
 const pos=m=>view.groundPoint(m.col,m.row)
 for(const m of all){
  const p=pos(m)
  if(!p)continue
  const i=chosen.indexOf(m),lit=i!==-1
  const kind=lit?'fire':m.standby?'watch':m.mature?'bloom':'bud'
  const label=lit?(i+1)+' · '+(i?'引爆':'起爆'):m.standby?'待爆 1T':m.mature?'熟成':'伏笔'
  const tint=lit?'#fff6bb':m.standby?'#ffe28c':m.mature?'#ffcfbb':'#f4d6ff'
  const edge=lit?'#ffcb56':m.standby?'#ffb641':m.mature?'#ff5b81':'#cb9dfa'
  const small=occupied(m)
  const k=fieldScale(view,m.col,m.row)
  const w=label.length>3?46:30
  if(lit&&i>0){
   const a=pos(chosen[i-1])
   if(a){
    const path='M'+a.x+' '+a.y+' Q'+(p.x+a.x)/2+' '+((p.y+a.y)/2-50)+' '+p.x+' '+p.y
    under+='<path d="'+path+'" stroke="#67051d" stroke-width="5"/><path d="'+path+'" stroke="#ffdc87" stroke-width="2.6" stroke-dasharray="10 4"/>'
   }
  }
  const u=small?(m.col>=8||all.some(b=>b.row===m.row&&b.col===m.col+1)?-55:55):0
  const frontUnit=!small&&m.row<8&&occupied({col:m.col,row:m.row+1})
  const tagY=small?-9:frontUnit?13:22
  const glyph='<g class="rose-sigil '+(m.mature?'mature ':'')+kind+'" data-phase="'+kind+'" data-cell="'+m.col+'-'+m.row+'" transform="translate('+p.x+' '+p.y+') scale('+k+')">'
   +'<image x="-60" y="-58" width="120" height="90" href="'+files[kind]+'" transform="translate('+u+' '+(small?-25:-3)+') scale('+(small?.63:1)+')"/>'
   +'<g transform="translate('+u+' '+tagY+') scale('+(small?.8:1)+')"><g class="rose-tag"><path d="M-'+w+' 0L-'+(w-7)+' -12H'+(w-7)+'L'+w+' 0L'+(w-7)+' 12H-'+(w-7)+'Z" fill="#230c21" stroke="'+edge+'" stroke-width="1.55"/><text text-anchor="middle" y="6" font-weight="700" font-size="18" stroke="none" fill="'+tint+'">'+label+'</text></g></g></g>'
  if(small||frontUnit)front+=glyph
  else above+=glyph
 }
 if(front&&!host.roseOverlay&&host.world?.ownerDocument){
   host.roseOverlay=host.world.ownerDocument.createElementNS('http://www.w3.org/2000/svg','svg')
   host.roseOverlay.setAttribute('class','rose-overlay')
   host.roseOverlay.setAttribute('viewBox','0 0 2000 1400')
   host.roseOverlay.setAttribute('aria-hidden','true')
   host.roseOverlay.style.cssText='z-index:6;pointer-events:none;overflow:visible'
   host.world.append(host.roseOverlay)
 }
 if(host.roseOverlay)host.roseOverlay.innerHTML=front
 else above+=front
 return '<g class="rose-field" stroke="none" fill="none" pointer-events="none">'+under+above+'</g>'
}

// A single cached outline for the petals. No ticking layer or texture allocation while idle.
let rosePetal
export function rosePulse(c,mark,p) {
 const {phase,point}=mark
 const fade=phase==='fade',watch=phase==='watch',burst=mark.burst
 const young=phase==='bud'
 const rim=watch?'#ffd47b':young?'#daafff':'#ffabac'
 const warm=watch?'#bc5b1a':young?'#7c2b9a':'#b00638'
 const dark=young?'#330f47':'#590c29'
 const tau=Math.PI*2,open=1-(1-p)**3,scale=point.scale||1
 const petal=rosePetal??=new Path2D('M0 1C-10 -7 -12 -21 -3 -22Q0 -18 4 -24C14 -22 12 -9 0 1Z')
 c.save()
 c.scale(scale,scale)
 c.lineWidth=1.25
 if(fade){
   c.globalAlpha*=.68
   for(let i=0;i<5;i++){
    c.save()
    c.translate((i-2)*(8+15*p),-52+53*p*p+Math.sin(i*8+p*5)*9)
    c.rotate(i*1.6+p*3)
    c.scale(.52,.72)
    c.fillStyle=i%2?rim:warm;c.fill(petal);c.restore()
   }
   c.restore()
   return
 }
 const radius=(burst?143:69)*(.28+open*.72)
 c.save()
 c.scale(1,point.tilt||.46)
 c.rotate((burst?-1:1)*p)
 c.fillStyle=dark+'6b'
 c.beginPath();c.arc(0,0,radius,0,tau);c.fill()
 for(let j=0;j<2;j++){
   c.lineWidth=j?1.8:4
   c.strokeStyle=j?'#ffefae':warm
   c.beginPath();c.arc(0,0,radius-j*4,0,tau);c.stroke()
 }
 const rays=burst?12:8
 for(let j=0;j<rays;j++){
   c.rotate(tau/rays)
   c.save()
   c.translate(0,-radius*.63);c.scale(.66,radius/54)
   c.fillStyle=j%2?warm:dark;c.fill(petal)
   c.strokeStyle=j%2?rim:'#ffde99';c.stroke(petal);c.restore()
 }
 c.restore()
 const accent=mark.written
 if(!accent){
  const num=burst?16:9
  for(let j=0;j<num;j++){
   const a=j*tau/num+(j%2?-p:p)*.58
   const d=radius*(.65+Math.sin(j*17)*.24)
   c.save()
   c.translate(Math.cos(a)*d,Math.sin(a)*d*.44-(burst?126:78)*p*(1.8-1.25*p))
   c.rotate(a+1.6+p*2.48)
   c.scale(.52,.8)
   c.fillStyle=j%3?warm:dark;c.fill(petal)
   c.strokeStyle=rim;c.stroke(petal);c.restore()
  }
  const dy=-29-34*open
  c.translate(0,dy)
  const l=burst?76:51
  const halo=c.createRadialGradient(0,0,0,0,0,l)
  halo.addColorStop(0,'#fffad8');halo.addColorStop(.28,rim+'da');halo.addColorStop(1,warm+'00')
  c.fillStyle=halo;c.fillRect(-l,-l,l*2,l*2)
  if(watch){
   c.lineWidth=2;c.strokeStyle='#32112a';c.fillStyle='#ffdb71'
   c.beginPath();c.moveTo(-11,-15);c.lineTo(11,-15);c.lineTo(-10,15);c.lineTo(10,15);c.closePath();c.fill();c.stroke()
  }else for(let j=0;j<2;j++){
   c.rotate(Math.PI/2)
   c.fillStyle=j?'#fff8cf':rim
   c.beginPath();c.moveTo(-l,0);c.lineTo(0,-4);c.lineTo(l,0);c.lineTo(0,4);c.closePath();c.fill()
  }
 }
 c.restore()
}

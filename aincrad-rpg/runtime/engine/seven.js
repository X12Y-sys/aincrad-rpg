const SEVEN_STATUS_DESCS = {
  '低音锚记':'每层降低 8% 防御力、提高 5% 被暴击率；山田凉攻击时回专注并返还 20% 魔力。',
  '静音定拍':'下一次冰属性物理攻击暴击率 +35%、额外无视 20% 物防（专属圣物 +20% 暴伤）。',
  '省流连发':'下一次主动技能魔力消耗减半，并追加一次 65% 物攻冰属性物理追射。',
  '暖阳余晖':'下一次攻击命中伤害 +15%。',
  '暖阳加速':'速度 +15%。',
  '聚光应援':'攻击与魔攻 +20%、暴击率 +12%。',
  '治愈光雨':'每回合行动前自动回复生命值。',
  '太阳安可':'攻击与魔攻 +20%、暴击伤害 +20%、速度 +15%。',
  '太阳偏爱':'暴击率 +8%、移动力 +1 格。',
  '耀光致盲':'命中率降低 35%。',
  '光斑破绽':'受到光属性伤害与暴击伤害 +15%。',
  '满溢易伤':'受到所有伤害 +15%。',
  '星幕庇护':'双防 +12%、被暴击率 -15%；受击可能触发伊地知星歌「门禁斥力」反击。',
  '姐姐在看着':'伊地知星歌分担 35% 伤害，且每回合首次受击时无视距离触发星歌反击。',
  '星蚀':'魔防 -15%、受到光属性伤害 +15%。',
  '门神威慑':'提高敌方攻击优先度，自身额外获得 15% 伤害减免。',
  '信号衰减':'每层降低 10% 攻击/魔攻、降低 12% 命中率。',
  '高压麻痹':'移动力 -2、被暴击率 +15%；若处于蓄力状态则强制打断并眩晕 1 回合。',
  '相位同步':'暴击率 +12%、速度 +15%。',
  '同步增幅':'下一次主动技能伤害 +15%。',
  '强制封技':'无法施放主动技能与蓄力招式，仅可执行普通攻击或防御。',
};
// Live aura queries use positions and raw health only. Never re-enter _数值.
const [R,I,S,P,N,H,K,Z]='ryo ikuyo seika pa-san nijika hitori kikuri shizuka'.split(' ').map(x=>'char-'+x)
const id=u=>u?.档案ID, name=u=>u.出场称呼, pos=u=>u.位置??(u.col?{列:u.col,行:u.row}:u)
const d=(u,t)=>Math.abs(pos(u).列-pos(t).列)+Math.abs(pos(u).行-pos(t).行)
const ratio=u=>u.当前资源.生命/u.常态数值.最大生命
const has=(u,n)=>u?.状态?.find(a=>a.生效&&a.名称===n)
const stacks=(t,n)=>has(t,n)?.sevenCount||0
const charge=t=>t.状态.find(a=>a.生效&&/蓄力|咏唱/.test(a.名称))
const controlled=t=>t.slowNext||t.状态.some(a=>a.生效&&/减速|失衡|麻痹|眩晕|定身/.test(a.名称))
const gain=(u,n=1)=>u.meter=Math.min(id(u)===I?5:4,Math.max(0,u.meter+n))
function limit(u,key,turn,max=1){
 const a=u[key]?.turn===turn?u[key]:(u[key]={turn,n:0})
 if(a.n>=max)return false
 a.n++;return true
}
export function sevenRules({存活,在场,占有,界内,要求,可驱散,规范状态},cleanseable){
 return class Seven {
  _hasNewBand(){return this._场?.单位?.some(v=>v.meter!=null)}
  _has7(u,k){return has(u,k)}
  _mate7(u,k){return this._场?.单位?.find(t=>id(t)===k&&t.阵营===u.阵营&&存活(t))}
  _bond(u,k){const t=this._mate7(u,'char-'+k);return t?.bandMet?t:null}
  _quiet7(t){return t.bandMet&&['char-tomo','char-tomori','char-sachi'].includes(id(t))}
  _group7(u,keys){return keys.split(' ').map(k=>this._bond(u,k)).filter(Boolean)}
  _pillar7(u,t,r=2){return this._场.pillars.some(p=>p.side===u.阵营&&d(t,p)<=r)}
  _aura7(u,k){const a=this._mate7(u,k);return a&&d(u,a)<=(a.bandWeapon?4:3)?a:null}
  _cover7(s,t){return s&&(d(s,t)<=(s.bandWeapon?3:2)||this._pillar7(s,t))}
  _zone7(t){return this._场?.单位?.find(u=>u.gate&&存活(u)&&(u.gate.master?d(t,u.gate):Math.max(Math.abs(pos(t).列-u.gate.列),Math.abs(pos(t).行-u.gate.行)))<=u.gate.radius)}
  _evade7(t){return this._场.单位.some(u=>id(u)===I&&u.阵营!==t.阵营&&存活(u)&&d(t,u)<=(u.bandWeapon?4:3))?-.15:0}
  _accuracy7(u){if(!this._hasNewBand())return 1;return (has(u,'耀光致盲')?.65:1)*(1-.12*stacks(u,'信号衰减'))}
  _sevenMove(u){if(!this._hasNewBand())return 0;return (has(u,'太阳偏爱')?1:0)-(has(u,'减速')?1:0)-(has(u,'高压麻痹')?2:0)-(this._zone7(u)?.阵营&&this._zone7(u).阵营!==u.阵营?1:0)}
  _care7(t,n){
   const pa=this._aura7(t,P)
   if(pa&&this._bond(pa,'shizuka'))n*=1.06
   if(id(t)===K&&t.drinkTurn!=null&&this._bond(t,'shizuka')&&limit(t,'soup',this._场.回合序号))n*=1.1
   return Math.floor(n+1e-8)
  }
  _loveOpen7(u){
   if(![P,S].includes(id(u))||!this._love(u)||u.loveOpened||this._场.技能序号)return
   u.loveOpened=true
   for(const v of [u,this._mate7(u,'player')])this._mark(v,id(u)===S?'打烊后特权':'私密监听',2,[],u)
  }
  _sevenStats(u,v){
   if(!this._hasNewBand())return
   if(v.命中==null)v.命中=v.ACC||0
   const i=this._aura7(u,I),s=this._mate7(u,S),p=this._aura7(u,P)
   if(i){v.命中+=15;if(this._group7(i,'anon yui subaru').length)v.速度*=1.04}
   if(p)v.命中+=8
   if(id(u)===P){v.命中+=12+4*(u.meter||0);if(this._group7(u,'umiri taki').length)v.速度*=1.05}
   if(has(u,'私密监听'))v.命中+=10
   const atk=1+(i?.meter!=null?.1+.02*i.meter:0)+(has(u,'聚光应援')?.2:0)+(has(u,'太阳安可')?.2:0)+(has(u,'星幕庇佑·极')?.15:0)-.1*stacks(u,'信号衰减')
   const def=1+(this._cover7(s,u)?.12+(this._bond(s,'shizuka')&&this._bandUnits(s).some(t=>ratio(t)<.45)?.06:0):0)+(has(u,'星纹圣幕')?.15:0)+(has(u,'打烊后特权')?.08:0)
   v.攻击*=atk;v.魔攻*=atk*(s===u?1+.06*Math.min(3,this._场.pillars.filter(x=>x.side===u.阵营).length):1)
   v.防御*=def*(1-.08*stacks(u,'低音锚记'));v.抗性*=def*(has(u,'星蚀')?.85:1)
   if(['太阳安可','暖阳加速','相位同步'].some(k=>has(u,k)))v.速度*=1.15
  }
  _sevenMods(u,t,s,out,inc){
   if(!this._hasNewBand())return
   if(id(t)===S)inc.最终伤害乘区*=1-(t.bandWeapon?.18:.12)-(this._bond(t,'agil')?.04:0)
   if(has(t,'星幕庇佑·极'))inc.最终伤害乘区*=.8
   if(has(t,'守门'))inc.最终伤害乘区*=.85
   if(has(t,'满溢易伤'))inc.最终伤害乘区*=1.15
   if(this._evade7(u))out.最终伤害乘区*=.92
   if(has(u,'暖阳余晖')||has(u,'同步增幅')&&!s?.id?.startsWith('basic-'))out.最终伤害乘区*=1.15
  }
  _sevenQuote(u,s,p){
   if(!this._hasNewBand())return s
   const k=s.id||''
   if(has(u,'强制封技'))要求(s.名称==='普通武器攻击'||s.名称==='防御架势','主控静噪场封技中')
   const pa=this._aura7(u,P),push=/gain-(boost|1|2)$/.test(k)
   if(!pa&&u.meter==null&&!has(u,'私密监听'))return s
   const x={...s,资源消耗:{...s.资源消耗},范围:{...s.范围},效果:s.效果.map(e=>({...e}))}
   if(push){
    const tier=(k.endsWith('gain-2')||p?.variant==='gain2')?2:1
    要求((u.pushes||0)+tier<=2,tier===2&&(u.pushes||0)===1?'本回合已推 1 档，最多再推 1 档':'本回合已推两档')
    x.gainTier=tier
    x.行动消耗=tier
    x.资源消耗.魔力=tier===2?14:8
    if(u.freePush)x.行动消耗=Math.max(0,x.行动消耗-1)
    if(u.meter===4&&!u.freeMP)x.资源消耗.魔力=0
   }else{
    if(pa)x.资源消耗.魔力=Math.ceil(x.资源消耗.魔力*.9)
    if(has(u,'私密监听')&&!u.listenUsed)x.资源消耗.魔力=Math.ceil(x.资源消耗.魔力*.8)
   }
   if(k.endsWith('beg-ap')||k.endsWith('eat-grass'))要求(!(u._记录??u.单位记录)?.[k],'本战已用')
   if(k.endsWith('kitaura-burst')){要求(u.meter>=3,'需要3耀阳');x.范围={形状:'周围',半径:u.bandWeapon?4:3}}
   if(k.endsWith('starry-anchor')){
    要求(u.meter>=2,'需要2刻度')
    if(p?.列){const a=this._pillar(p);if(a)要求(!a.anchor&&a.side===u.阵营,'需要友方音柱');else this._empty(u,p)}
   }
   if(k.endsWith('sidestep-shot')&&p?.列){
    const horiz=Math.abs(p.列-u.位置.列)>=Math.abs(p.行-u.位置.行)
    要求(!this._常驻(u,'限制移动').length,'无法侧移')
    for(const n of [2,-2,1,-1]){
     const q={列:u.位置.列+(horiz?0:n),行:u.位置.行+(horiz?n:0)}
     const mid={列:Math.trunc((q.列+u.位置.列)/2),行:Math.trunc((q.行+u.位置.行)/2)}
     if(!this._异营占格(u,q)&&!this._异营占格(u,mid)&&!this._场.单位.some(t=>在场(t)&&占有(t,q))){x.landing=q;break}
    }
    要求(x.landing,'没有侧移空格')
   }
   if(k.endsWith('dual-pierce')&&p?.列)要求(p.列===u.位置.列||p.行===u.位置.行,'须直线')
   if(id(u)===R&&x.效果[0]?.类型==='造成伤害'){
    if(u.economy&& !k.startsWith('basic')){x.economy=true;x.资源消耗.魔力=Math.ceil(x.资源消耗.魔力/2)}
    if(u.meter===4){x.silent=true;x.动作描述='静音定拍 · 暴击率+35%，穿透+20%。'+x.动作描述}
    if(k.endsWith('bassline'))x.效果=[.75,1.2].map(威力=>({...x.效果[0],威力}))
   }
   if(id(u)===P&&/^(skill|ult)-/.test(k)&&x.效果.length){
    const g=x.boost=u.boost||0
    if(g)x.射程++
    if(g===2){if(x.范围.宽){x.范围.宽+=2;x.范围.高+=2}if(x.范围.半径)x.范围.半径++}
    for(const e of x.效果){
     e.威力*=[1,1.35,u.bandWeapon?1.95:1.8][g]
     e.失衡增加+=[0,15,35][g]
    }
    if(g)x.动作描述='推档 +'+g+' · '+Math.round(x.效果[0].威力*100)+'% 魔攻 · 射程 '+x.射程+' · 失衡 '+x.效果[0].失衡增加+'。'+s.动作描述
   }
   return x
  }
  _sevenHit(u,t,s,e){
   if(!this._hasNewBand())return e
   if(e.伤害类型==='真实')return e
   const x={...e},k=s?.id||'',a=stacks(t,'低音锚记'),z=this._zone7(t),az=this._zone7(u)
   x.暴击率修正=(e.暴击率修正||0)+.05*a+(has(t,'高压麻痹')?.15:0)-(this._cover7(this._mate7(t,S),t)?.15:0)+(has(u,'聚光应援')||has(u,'相位同步')?.12:0)+(has(u,'太阳偏爱')?.08:0)+(u.bondExpire==null||u.bondExpire===this._场.回合序号?u.bondCrit||0:0)
   x.暴击伤害修正=(e.暴击伤害修正||0)+(has(u,'太阳安可')?.2:0)+(has(t,'光斑破绽')?.15:0)+(az&&az.阵营===u.阵营?az.gate.master?.15:.1:0)
   if(!x.威力)return x
   if(z&&z.阵营!==t.阵营&&(e.元素==='雷'||z.gate.master&&e.元素==='光'))x.威力*=1.15
   if(e.元素==='光'){
    if(has(t,'光斑破绽')||has(t,'星蚀'))x.威力*=1.15
    x.威力*=1+(u.meter||0)*(id(u)===S?.05:id(u)===I?.06:0)
   }
   if(id(u)===R&&e.元素==='冰'){
    x.穿透=(u.bandWeapon?.25:a||t._护盾.length?.2:.12)+(s?.silent?.2:0)+(this._bond(u,'lisbeth')?.04:0)
    if(s?.silent){x.暴击率修正+=.35;if(u.bandWeapon)x.暴击伤害修正+=.2}
    if(controlled(t)){x.暴击率修正+=.1;x.暴击伤害修正+=.15}
    if(k.endsWith('anchor-burst')){x.威力*=1+.25*a;x.失衡增加=10*a}
    if(k.endsWith('bassline'))x.威力*=1+.15*a
   }
   if(k.endsWith('astrolabe-fall')&&(controlled(t)||this._pillar7(u,t)))x.威力*=1.25
   if(k.endsWith('star-scepter')&&this._pillar7(u,t))x.失衡增加=10
   if(id(u)===P&&e.元素==='雷'){
    x.穿透=(u.bandWeapon?.2:.12)+(s?.boost===2?.3:0)
    if(k.endsWith('notch-bolt')&&charge(t)){x.威力+=.4*[1,1.35,u.bandWeapon?1.95:1.8][s.boost||0];x.失衡增加+=15}
    if(k.endsWith('pulse-key')&&stacks(t,'信号衰减'))x.失衡增加+=10
    const buffs=t.状态.filter(a=>可驱散(t,a)).length
    if(k.endsWith('overload-chord'))x.威力*=1+.12*Math.min(3,stacks(t,'信号衰减')+Math.min(buffs,s.boost||0))
    if(charge(t)||controlled(t)||buffs){x.威力*=1.15;x.失衡增加=Math.round((x.失衡增加||0)*1.3)}
    x.威力*=1+.05*u.meter
   }
   return x
  }
  _give7(u,focus=0,mp=0){
   if(focus)this._恢复(u,'专注值',focus,{})
   if(mp)this._恢复(u,'魔力',mp,{})
  }
  _ap7(t,来源,next=false){
   if(!next&&this._场.当前行动者===name(t))t.当前行动点++
   else t.nextBandAP=(t.nextBandAP||0)+1
   this._事件({类型:'临时AP',目标:name(t),来源,数值:1,下回合:next||this._场.当前行动者!==name(t)})
  }
  _shield7(u,t,n,key,turns=2){
   if(id(u)===S)n*=1+.06*(u.meter+Math.min(3,this._场.pillars.filter(p=>p.side===u.阵营).length))
   this._bandShield(t,n,key,name(u))
   const sh=t._护盾.at(-1)
   if(sh){sh.bandTurns=turns;sh.来源=name(u);sh.来源模型=`${name(u)} · ${key}`;sh.说明=`由 ${name(u)} 赋予的「${key}」，吸收即将受到的伤害。`}
   const st=t.状态?.findLast?.(x=>x.名称===key&&x.生效)
   if(st){st.来源=name(u);st.效果说明=`由 ${name(u)} 赋予的护盾，当前吸收 ${Math.floor(n)} 点伤害。`}
  }
  _bad7(u,t,n,turns=1){
   if(!存活(t))return
   if(['眩晕','沉默'].includes(n))this._施加状态(t,规范状态({...规范状态(n),持续回合:1,负面:true}),u,{技能:{名称:n}})
   else { this._mark(t,n,turns,[],u,true); const a=has(t,n); if(a&&SEVEN_STATUS_DESCS[n])a.效果说明=SEVEN_STATUS_DESCS[n] }
  }
  _stack7(u,t,n,count,cap,turns){
   const v=stacks(t,n)
   this._bad7(u,t,n,turns)
   const a=has(t,n)
   if(a){
    a.sevenCount=Math.min(cap,v+count)
    const baseDesc=SEVEN_STATUS_DESCS[n]||''
    a.效果说明=`当前 ${a.sevenCount}/${cap} 层${baseDesc?' · '+baseDesc:''}`
   }
  }
  _extra7(u,t,威力,失衡增加,名称,boost=0){
   if(!存活(t)||!存活(u))return
   const physical=id(u)===R
   this._伤害({类型:'造成伤害',伤害类型:physical?'物理':'魔法',元素:physical?'冰':id(u)===P?'雷':'光',数值来源:physical?'攻击':'魔攻',威力,失衡增加,段数:1,可暴击:true},u,t,{技能:{名称,boost},攻击者:u,目标:[t],来源类别:'追击',技能序号:this._场.技能序号})
  }
  _sevenPillar(u,p){
   p.maxHP=p.hp=this._mate7(u,S)?130:100;p.anchor=id(u)===S
   if(id(u)===N&&limit(u,'socialBeat',this._场.轮次))for(const v of this._group7(u,'anon subaru'))this._give7(v,5)
  }
  _orbit7(u){
   if(u&&limit(u,'orbitGain',this._场.回合序号,2)){gain(u);this._give7(u,8,6)}
  }
  _push7(u,t,center=u,steps=1,pull=false,stun=false,row=false){
   if(!存活(t)||t.体型===2||has(t,'星幕庇佑·极'))return false
   const a=pos(center),b=pos(t),x=b.列-a.列,y=b.行-a.行
   const dx=row?1:pull?-Math.sign(x):Math.abs(x)>=Math.abs(y)?Math.sign(x):0
   const dy=row?0:pull?-Math.sign(y):dx?0:Math.sign(y)
   if(!dx&&!dy)return false
   let hit=false
   for(let i=0;i<steps;i++){
    const q={列:t.位置.列+dx,行:t.位置.行+dy}
    if(this._异营占格(t,q)){
     if(this._blocked(t,q)||!界内(t,q,this._地图())){
      const pillar=this._pillar(q);hit=true
      this._onKnockbackCollide({actor:u,target:t,pillar,obstacleType:pillar?'pillar':'wall'})
      if(stun)this._bad7(u,t,'眩晕')
     }
     break
    }
    t.位置=q;this._crossBeat(t,q)
   }
   this._事件({类型:'位移',行动者:name(u),目标:name(t),起点:b,终点:t.位置,强制:'是',撞击:hit?'是':'否'})
   return hit
  }
  _sevenReact(u,t,c,pillar=null){
   if(!this._hasNewBand())return
   const f=this._场,r=f.回合序号,s=this._mate7(t,S),i=this._mate7(t,I)
   if(!pillar&&i&&(i===t||ratio(t)<.45)&&limit(i,'neverRun',f.轮次)){this._give7(i,12,15);this._ap7(i,'绝不逃跑')}
   if(id(u)==='player'&&has(t,'低音锚记')){
    const a=this._mate7(u,R)
    if(a&&this._love(a)&&limit(a,'silverClip',f.轮次)){this._extra7(a,t,.75,0,'银色侧发夹');gain(a)}
   }
   if(!s)return
   if(!pillar&&t===s&&limit(s,'guardFocus',r,2))this._give7(s,6)
   const cover=pillar||this._cover7(s,t)
   if(cover&&t===this._bond(s,'agil')&&limit(t,'agilFocus',r))this._give7(t,4)
   const special=!pillar&&has(t,'姐姐在看着')&&limit(t,'sisterFirst',r)
   if((special||cover&&(d(u,s)<=3||this._pillar7(s,u)))&&存活(u)&&limit(u,'repelled',r)&&limit(s,'gateHits',r,s.meter===4?3:2)){
    this._事件({类型:'门禁斥力',行动者:name(s),目标:name(u)})
    this._extra7(s,u,s.bandWeapon?.7:.55,s.meter===4?10:0,'门禁斥力')
    this._push7(s,u)
   }
  }
  _sevenStart(u){
   if(u.nextBandAP){u.当前行动点+=u.nextBandAP;delete u.nextBandAP}
   u._护盾=u._护盾.filter(a=>a.bandTurns==null||--a.bandTurns>0)
   if(u.bondExpire!=null&&u.bondExpire!==this._场.回合序号)delete u.bondCrit
   if(id(u)===P){u.pushes=u.boost=0;u.freePush=u.freeMP=false}
   if(id(u)===H&&this._bond(u,'shizuka'))this._beat(u,4)
   if(has(u,'打烊后特权'))this._give7(u,0,5)
   if(has(u,'治愈光雨'))this._恢复(u,'生命',u.rainHeal,{})
   if(u.gate&&--u.gate.turns<=0)delete u.gate
   const z=this._zone7(u)
   if(z&&z.阵营!==u.阵营)this._stack7(z,u,'信号衰减',z.gate.master?2:1,2,2)
   if(z&&z.阵营===u.阵营&&z.gate.master)this._give7(u,0,10)
   if(id(u)===S){
    const n=this._mate7(u,N),low=this._bandUnits(u).filter(v=>v!==u).sort((a,b)=>ratio(a)-ratio(b))[0]
    for(const t of new Set([u,low,n&&ratio(n)<.85?n:null]))if(t)this._shield7(u,t,this._数值(u).魔攻*.45+u.常态数值.最大生命*.06,'星辉护盾')
   }
  }
  _sevenAI(u,t,plan){
   const low=this._bandUnits(u).sort((a,b)=>ratio(a)-ratio(b))[0]
   if(id(u)===I&&u.meter===5&&u.当前资源.专注值>=100)return plan('solar-encore',low.位置,name(low))
   if(id(u)===I&&ratio(low)<.65)return plan('warm-heal',low.位置,name(low))
   if(id(u)===P&&charge(t)&&u.boost===2)return plan('notch-bolt',t.位置,name(t))
   if(id(u)===P&&charge(t)&&u.当前行动点>1&&(u.pushes||0)<2&&d(t,u)<=5)return plan('gain-1')
   if(id(u)===R&&u.当前资源.专注值>=100)return plan('silent-bassline',t.位置)
   if(id(u)===S&&u.当前资源.专注值>=100)return plan('starry-never-closes')
  }
  _sevenAfter(u,s,c,p){
   const f=this._场,k=s.id||'',is=v=>k.endsWith(v),r=f.回合序号
   const hits=[...new Set(c.命中单位)],t=c.目标[0]
   if(s.pillarTarget){
    const pillar=f.pillars.find(a=>a.id===s.pillarTarget)
    if(!pillar)return
    const e=s.效果.find(x=>x.类型==='造成伤害')
    const value=Math.min(pillar.hp,Math.max(1,Math.floor((this._数值(u)[e?.数值来源]||1)*(e?.威力||1))))
    pillar.hp-=value
    this._事件({类型:'构筑物受击',行动者:name(u),目标:pillar.anchor?'星锚':'音柱',数值:value,剩余耐久:pillar.hp})
    const owner=this._单位(pillar.ownerId),guardian=this._mate7(owner,S)
    if(guardian)this._sevenReact(u,owner,c,pillar)
    if(!pillar.hp)this._removePillar(pillar)
    return
   }
   if(id(u)===K&&this._bond(u,'shizuka')){
    const next=has(u,'微醺阶段')?1:has(u,'醉酒阶段')?2:0
    if((u.lastRank||0)+next===1&&limit(u,'soberBeat',f.轮次))this._give7(u,5)
    u.lastRank=next
   }
   if(hits.length){
    delete u.bondCrit
    for(const a of u.状态.filter(a=>['暖阳余晖','同步增幅'].includes(a.名称)))this._解除(u,a)
   }
   if(s.资源消耗?.魔力&&has(u,'私密监听'))u.listenUsed=true
   if(['防护','治疗','强化'].includes(s.用途)){
    const z=this._bond(u,'shizuka'),a=this._mate7(u,S),pa=this._mate7(u,P)
    if(z&&a&&(u===a||u===z))for(const v of [a,z])if(limit(v,'coffee',r))this._give7(v,0,4)
    if(u===z&&pa&&limit(pa,'monitor',r))this._give7(pa,5)
    if(z&&id(u)===N&&is('warm-cue')&&limit(u,'church',f.轮次))this._give7(t,0,5)
   }
   if(u.meter==null||!k.includes('-'+id(u).slice(5)+'-'))return
   const all=this._bandUnits(u),foes=this._bandUnits(u,true),player=this._love(u)&&this._mate7(u,'player')
   const clean=(v,n=1)=>v.状态.filter(cleanseable).slice(0,n).forEach(a=>this._解除(v,a))
   const strip=(v,n,def=false)=>{
    const buffs=v.状态.filter(a=>可驱散(v,a)&&(!def||/防御|护盾|抗性/.test(JSON.stringify(a.效果)))).slice(0,n)
    buffs.forEach(a=>this._解除(v,a))
    if(def&&!buffs.length)v._护盾.shift()
    return buffs.length
   }
   const mark=(v,n,turns=2)=>this._mark(v,n,turns,[],u)
   if(id(u)===R){
    if(is('beg-ap')||is('eat-grass')){
     u._记录[k]=1
     if(is('eat-grass'))return this._give7(u,40)
     this._ap7(u,'凉乞钞')
     if(id(t)===N){u.当前资源.生命=Math.max(1,u.当前资源.生命-1);this._事件({类型:'被虹夏敲了一下',目标:name(u)})}
     return
    }
    if(is('cost-calc')){u.economy=true;this._give7(u,0,20);if(player)this._give7(player,0,15);return}
    if(is('knuckle-tap')){if(!t)return;strip(t,1,true);this._stack7(u,t,'低音锚记',2,u.bandWeapon?4:3,3);gain(u);return}
    if(s.silent){
     u.meter=0
     if(limit(u,'silentBeat',f.轮次))for(const v of this._group7(u,'rana momoka'))v.bondCrit=.06
    }
    if(hits.some(v=>has(v,'低音锚记')))this._give7(u,6,Math.floor((c.actualMP??s.资源消耗.魔力)*.2))
    if(s.economy){delete u.economy;if(hits.length)this._extra7(u,hits[0],.65,0,'省流追射')}
    for(const v of hits){
     if(is('silver-bow')){gain(u);this._stack7(u,v,'低音锚记',1,u.bandWeapon?4:3,3)}
     if(is('frost-cut'))this._bad7(u,v,'减速')
     if(is('anchor-burst')&&has(v,'低音锚记'))this._解除(v,has(v,'低音锚记'))
     if(is('bassline'))this._push7(u,v,u,1,false,true,true)
    }
    if(is('dual-pierce')&&hits.length>=2)gain(u,2)
    if(s.silent&&hits.some(v=>!存活(v))){gain(u,2);this._give7(u,15)}
    return
   }
   const m=this._数值(u).魔攻,full=u.meter===(id(u)===I?5:4)
   if(id(u)===I){
    const ult=is('solar-encore'),burst=is('kitaura-burst'),rad=u.bandWeapon?4:3
    const near=all.filter(v=>d(u,v)<=3).sort((a,b)=>ratio(a)-ratio(b))
    const team=ult?all:burst?all.filter(v=>d(v,u)<=rad):is('sunny-treble')?near.slice(0,1):is('warm-heal')?c.目标:is('spotlight-cheer')?[t]:is('golden-rain')?all.filter(v=>Math.abs(v.位置.列-p.列)<=1&&Math.abs(v.位置.行-p.行)<=1):[]
    for(const v of team){
     const power=ult?1.45:is('warm-heal')?1.15:is('golden-rain')?.95:is('sunny-treble')?.45:0
     if(power){
      const hp=v.常态数值.最大生命,n=Math.floor(m*power*(1+.05*u.meter)*(ratio(v)<.5?u.bandWeapon?1.45:1.3:1))
      const spare=n+v.当前资源.生命-hp
      this._恢复(v,'生命',n,c)
      if(spare>0)this._shield7(u,v,Math.min(hp*.25,spare*.5),'喜多光盾')
     }
     if(v===player&&!burst&&(u.favorUntil??-1)<=u._回合){mark(v,'太阳偏爱');u.favorUntil=u._回合+2}
     this._give7(v,10);mark(v,'暖阳余晖',ult&&full&&v===player&&t===v?3:2)
     if(burst||ult||is('spotlight-cheer'))clean(v,ult?2:1)
     if(burst)this._support(u,v)
     if(is('warm-heal'))mark(v,'暖阳加速')
     if(is('spotlight-cheer')){mark(v,'聚光应援');this._give7(v,12)}
     if(is('golden-rain')){mark(v,'治愈光雨');v.rainHeal=Math.floor(.45*m)}
     if(ult){mark(v,'太阳安可',full?3:2);if(full){this._shield7(u,v,.8*m,'太阳满溢');v.sunImmune=true}}
    }
    if(burst||ult)for(const v of foes.filter(v=>d(u,v)<=(ult?4:rad))){
     this._extra7(u,v,ult?1.4:.65,ult?full?40:25:0,s.名称)
     this._bad7(u,v,'耀光致盲')
     if(ult&&full)this._bad7(u,v,'满溢易伤',2)
    }
    for(const v of hits){
     if(is('golden-rain'))this._bad7(u,v,'耀光致盲')
     if(is('dazzle-flash')){if(has(v,'耀光致盲')||has(v,'致盲'))this._extra7(u,v,.35,0,'眩目华彩');this._bad7(u,v,'光斑破绽',2)}
    }
    if(burst&&limit(u,'circle',f.轮次))for(const v of this._group7(u,'anon yui subaru'))this._give7(v,6)
    if(ult&&full){this._事件({类型:'太阳满溢',目标:name(t)});this._ap7(t,'太阳满溢');if(t===player)this._give7(t,0,15)}
    gain(u,burst||ult&&full?-3:team.length>=2?2:1)
    return
   }
   if(id(u)===S){
    const n=this._mate7(u,N),hp=u.常态数值.最大生命,ult=is('never-closes')
    const pillars=f.pillars.filter(a=>a.side===u.阵营)
    if(is('starry-anchor')){
     gain(u,-2)
     const a=this._pillar(p)
     if(!a){
      for(const old of this._own(u))this._removePillar(old)
      const anchor=this._place(u,p),b=pillars.filter(x=>!x.anchor).sort((x,y)=>d(anchor,x)-d(anchor,y))[0]
      if(b)f.beatLines.push({a:anchor,b,ownerId:name(u),side:u.阵营,remainingTurns:3,star:true})
     }else{
      a.hp=Math.min(a.maxHP,a.hp+a.maxHP*.5);a.remainingTurns++
      for(const v of foes.filter(v=>d(v,a)<=2)){this._extra7(u,v,u.bandWeapon?.95:.75,15,'星音共鸣波');this._push7(u,v,a)}
      for(const v of all.filter(v=>d(v,a)<=2)){this._shield7(u,v,m*.55,'星音共鸣');this._give7(v,v===n?22:10)}
     }
     return
    }
    if(is('sister-guard')){
     clean(t);mark(t,'姐姐在看着');this._shield7(u,t,m*.8+hp*.08,'星辉援护')
     if(t===n||t===player)this._give7(t,15)
     if(t===n)n.sisterBeat=r
    }
    if(ult||is('starry-curtain')){
     const inside=v=>d(u,v)<=3||this._pillar7(u,v,ult?3:2)
     for(const a of pillars){a.hp=ult?a.maxHP:Math.min(a.maxHP,a.hp+.3*a.maxHP);if(ult)a.remainingTurns+=2}
     for(const v of all.filter(inside)){
      this._shield7(u,v,ult?m*1.35+hp*.15:m*.85+hp*.1,ult?'星幕壁垒':'星纹圣幕',ult?3:2)
      mark(v,ult?'星幕庇佑·极':'星纹圣幕',ult&&full?3:2)
      if(ult){clean(v,2);if(full)this._give7(v,15)}
     }
     if(!ult)mark(u,'守门')
     if(ult)for(const v of foes.filter(inside)){this._extra7(u,v,1.5,full?45:30,s.名称);this._push7(u,v,u,1,false,full)}
     if(ult&&full){if(n)this._ap7(n,'浑仪天穹');u.meter=1;return}
    }
    for(const v of hits){
     if(is('star-scepter')&&this._pillar7(u,v))this._give7(u,0,8)
     if(is('repulse-wave')&&this._push7(u,v,u,2)){this._extra7(u,v,.35,15,'斥波撞障');gain(u)}
     if(is('gravity-ring')){this._bad7(u,v,'减速');this._push7(u,v,p,1,true)}
     if(is('astrolabe-fall'))this._bad7(u,v,'星蚀',2)
    }
    gain(u);return
   }
   if(is('gain-boost')||is('gain-1')||is('gain-2')){
    const tier=s.gainTier||(is('gain-2')||p?.variant==='gain2'?2:1)
    u.pushes=(u.pushes||0)+tier;u.boost=Math.min(2,(u.boost||0)+tier);u.freePush=false
    if(!s.资源消耗.魔力)u.freeMP=true
    gain(u,tier);return
   }
   if(is('phase-align')){
    clean(t);this._give7(t,10,18);mark(t,'相位同步');mark(t,'同步增幅')
    if(t===u)u.freePush=true
    if(t===player){gain(u);this._give7(u,0,8)}
    gain(u);return
   }
   const g=s.boost||0,master=is('master-mute')
   if(!is('pulse-key'))u.boost=0
   if(is('pulse-key')&&hits.length)this._give7(u,0,10)
   if(master||is('noise-gate'))u.gate={...p,master,radius:s.范围.半径??(s.范围.宽-1)/2,turns:master?3:2}
   if(is('echo-chain')&&hits.length){
    let prev=hits[0]
    for(let j=1;j<=3+g;j++){
     const candidates=foes.filter(v=>v!==prev&&存活(v)&&d(v,prev)<=2+(g===2?1:0))
     const v=candidates.find(v=>!hits.includes(v))||(g===2&&candidates[0])
     if(!v)break
     const near=this._pillar7(u,prev,1)||[[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>this._墙({列:prev.位置.列+x,行:prev.位置.行+y}))
     this._extra7(u,v,s.效果[0].威力*(near?1.15:hits.includes(v)?.6:.85**j),s.效果[0].失衡增加,'回声折射',g)
     hits.push(v);prev=v
    }
   }
   let success=false,broken=false
   for(const v of new Set(hits)){
    const charging=charge(v),removed=strip(v,(master?3:is('notch-bolt')?1:0)+g)
    const down=!存活(v)||c.newBreak||f.事件.some(e=>e.类型==='失衡'&&e.目标===name(v)&&e.actionId===f.combatId+'/'+f.技能序号)
    broken||=!!down;success||=!!(charging||down)
    if(g===2){
     if(charging){this._解除(v,charging);this._bad7(u,v,'眩晕')}
     this._bad7(u,v,'高压麻痹')
     this._事件({类型:'满推过载',目标:name(v),打断:!!charging})
    }
    if(master&&full)this._bad7(u,v,'强制封技')
    if(removed||g||down||this._zone7(v)){
     this._stack7(u,v,'信号衰减',master?2:1,2,2)
     if(limit(u,'checkGain',r,2))this._give7(u,8,8)
     for(const a of this._group7(u,'umiri taki'))if(limit(a,'discipline',r)){a.bondCrit=.08;a.bondExpire=r}
    }
   }
   if(g===2&&success&&limit(u,'overloadRefund',r)){this._give7(u,15,12);this._ap7(u,'满推过载',true)}
   if(master&&full&&broken)for(const v of all)this._give7(v,15,12)
   gain(u,master&&full?-3:1)
  }
 }
}

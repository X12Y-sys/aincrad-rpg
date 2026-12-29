const BAND_STATUS_META={
 '鬼神醒觉':{tags:['免死锁血 1 HP','不退阶'],desc:'期间首次受致命伤锁血 1 HP 并展开 25%（恋情 35%）最大生命护盾，且不退回清醒阶段。'},
 '角落掩蔽':{tags:['承伤 ×0.7','免疫掉拍','低仇恨'],desc:'受到伤害 ×0.7、免疫掉拍并降低仇恨。'},
 '下击吸血':{tags:['下次攻击吸血 50%'],desc:'下一次直接攻击按本次实际生命损失吸血 50%。'},
 '星歌助兴':{tags:['畅饮助兴'],desc:'伊地知星歌在场助兴，广井菊理畅饮联动增益。'},
 '结束乐队':{tags:['暴击率 +6%'],desc:'100 BPM 满拍共鸣，暴击率 +6%。'},
 '低音锚记':{tags:['每层防御 -8%','被暴击 +5%'],desc:'每层降低 8% 防御、提高 5% 被暴击率；山田凉攻击时回 6 专注并返还 20% 魔力。'},
 '静音定拍':{tags:['暴击率 +35%','穿透 +20%'],desc:'下一次冰属性物理攻击暴击率 +35%、额外无视 20% 物防（专属圣物 +20% 暴伤）。'},
 '省流连发':{tags:['下次技能半蓝','追加 65% 追射'],desc:'下一次主动技能魔力消耗减半，命中后追加一次 65% 物攻冰属性物理追射。'},
 '暖阳余晖':{tags:['下次命中增伤 +15%'],desc:'下一次攻击命中时最终伤害 +15%。'},
 '暖阳加速':{tags:['速度 +15%'],desc:'速度提高 15%。'},
 '聚光应援':{tags:['双攻 +20%','暴击率 +12%'],desc:'攻击与魔攻 +20%、暴击率 +12%。'},
 '治愈光雨':{tags:['回合初回血'],desc:'每回合行动前自动回复生命值。'},
 '太阳安可':{tags:['双攻 +20%','暴伤 +20%','速度 +15%'],desc:'攻击与魔攻 +20%、暴击伤害 +20%、速度 +15%。'},
 '太阳偏爱':{tags:['暴击率 +8%','移动 +1 格'],desc:'暴击率 +8%、移动力 +1 格。'},
 '耀光致盲':{tags:['命中 -35%'],desc:'命中率降低 35%。'},
 '光斑破绽':{tags:['受光伤 +15%','被暴伤 +15%'],desc:'受到光属性伤害 +15%、受到暴击伤害 +15%。'},
 '满溢易伤':{tags:['承伤 +15%'],desc:'受到的所有伤害提高 15%。'},
 '星幕庇佑·极':{tags:['双攻 +15%','承伤 -20%','免击退眩晕'],desc:'攻击与魔攻 +15%、受到伤害 -20%、免疫强制击退与眩晕。'},
 '星纹圣幕':{tags:['双防 +15%'],desc:'防御力与抗性 +15%。'},
 '守门':{tags:['承伤 -15%','高仇恨'],desc:'受到伤害 -15%，提高敌方攻击优先度。'},
 '姐姐在看着':{tags:['分担 35% 伤害','首受击必反击'],desc:'伊地知星歌分担 35% 伤害，且每回合首次受击无视距离触发门禁斥力反击。'},
 '打烊后特权':{tags:['双防 +8%','回合初 +5 MP'],desc:'防御与抗性 +8%，每回合开始回复 5 魔力。'},
 '私密监听':{tags:['命中 +10','首技省蓝 20%'],desc:'命中 +10，本回合首次耗蓝技能魔力消耗 -20%。'},
 '星蚀':{tags:['抗性 -15%','受光伤 +15%'],desc:'抗性 -15%、受到光属性伤害 +15%。'},
 '减速':{tags:['移动 -1 格'],desc:'移动力降低 1 格。'},
 '信号衰减':{tags:['每层双攻 -10%','命中 -12%'],desc:'每层降低 10% 攻击/魔攻、降低 12% 命中率。'},
 '高压麻痹':{tags:['移动 -2 格','被暴击 +15%'],desc:'移动力 -2 格、被暴击率 +15%；若处于蓄力状态则强制打断并眩晕 1 回合。'},
 '相位同步':{tags:['暴击率 +12%','速度 +15%'],desc:'暴击率 +12%、速度 +15%。'},
 '同步增幅':{tags:['下次技伤 +15%'],desc:'下一次主动技能最终伤害 +15%。'},
 '强制封技':{tags:['禁用主动技'],desc:'无法施放主动技能与蓄力招式，仅可执行普通攻击或防御。'},
};
// Uses the engine's native positions at the grid boundary. Pillars never enter the initiative list.
const K='char-kikuri',H='char-hitori',N='char-nijika'
const gear={'char-ryo':['silver-string','silver-clip'],'char-ikuyo':['treble-brooch','ribbon'],'char-seika':['starry-key','star-ribbon'],'char-pa-san':['amethyst-fader','waveform-charm'],[K]:['crescent-blade','braided-ribbon'],[H]:['blackgold-guitar','haircube'],[N]:['starlight-sticks','ribbon']}
const pos=p=>p.位置??(p.col!=null?{列:p.col,行:p.row}:p)
const dist=(a,b)=>Math.abs(pos(a).列-pos(b).列)+Math.abs(pos(a).行-pos(b).行)
const square=(a,b)=>Math.max(Math.abs(pos(a).列-pos(b).列),Math.abs(pos(a).行-pos(b).行))<=1
const status=(u,n)=>u.状态.find(s=>s.名称===n&&s.生效)
const drunk=u=>status(u,'醉酒阶段')?2:status(u,'微醺阶段')?1:0
const stages=['角落缩影','指板律动','吉他英雄']
const stage=u=>u.bpm>=80?2:u.bpm>=40?1:0
const role=u=>u.akaneAnalysis?.active?u.akaneAnalysis.role:u.档案ID
const player=u=>u.档案ID==='player'
const suffix=(s,x)=>s?.id?.endsWith('-'+x)
const count=(u,key,round,max)=>{
 const row=u[key]?.round===round?u[key]:(u[key]={round,n:0})
 if(row.n>=max)return false
 row.n++;return true
}
export function bandRules({规范状态,要求,存活,在场,占有,单位距,界内},cleanseable){
 return class BandRules {
  _bandUnits(u,enemy=false){return this._场.单位.filter(t=>存活(t)&&(t.阵营!==u.阵营)===enemy)}
  _safe(u){return !this._bandUnits(u,true).some(t=>单位距(t,u)<=1)}
  _love(u){return u.bandLove&&u.档案ID===role(u)&&!!this._同伴(u,'player')}
  _alone(u){return this._safe(u)&&!this._bandUnits(u).some(t=>t.出场称呼!==u.出场称呼&&单位距(t,u)<=1&&!this._quiet7(t)&&!(player(t)&&this._love(u)))}
  _mark(u,名称,持续回合=1,效果=[],source=u,negative=false){
   const s=规范状态({名称,持续回合,效果,...(持续回合?{}:{结束条件:[{事件:'战斗结束'}]}),计时节点:持续回合?'自身回合结束':'无',重复施加:'覆盖',负面:negative})
   const meta=BAND_STATUS_META[名称]
   if(meta){s.效果说明=meta.desc;s.效果标签=[...meta.tags]}
   if(持续回合&&this._场.当前行动者===u.出场称呼)s.untilTurn=u._回合+1
   const res=this._施加状态(u,s,source,{技能:{演绎来源:source.akaneAnalysis?.active?source.akaneAnalysis.targetId:null}})
   const live=u.状态?.findLast?.(a=>a.名称===名称&&a.生效)
   if(live&&meta){live.效果说明=meta.desc;live.效果标签=[...meta.tags]}
   return res
  }
  _syncHitoriBpmStage(u){
   u.bpm=Math.max(0,Math.min(100,u.bpm||0))
   const i=stage(u),name=stages[i]
   for(const a of [...u.状态])if(stages.includes(a.名称)&&a.名称!==name)this._解除(u,a)
   if(!status(u,name))this._mark(u,name,null,[{类型:'改变伤害',倍率:[.75,1.05,1.4][i],加值:0,伤害方向:'造成',适用伤害类型:'全部',伤害乘区:'最终伤害乘区'}])
  }
  _beat(u,n){
   if(role(u)!==H||!存活(u))return
   if(n<0){
    if(status(u,'角落掩蔽')||status(u,'专注护耳')||u.dropTurn===u._回合)return
    u.dropTurn=u._回合;n=(u.bandWeapon?-12:-20)+(this._bandUnits(u).some(t=>this._quiet7(t))?4:0)
   }
   const before=u.bpm;u.bpm+=n;this._syncHitoriBpmStage(u)
   this._事件({类型:'BPM',目标:u.出场称呼,余额:u.bpm,变化:u.bpm-before})
  }
  _wine(u,n){
   const d=u.技能.find(s=>s.id===K+'-small-sip'||s.id===K+'-full-drink')?.效果[1]?.状态
   if(d)this._施加状态(u,规范状态({...d,最大层数:u.bandWeapon?8:6}),u,{技能:{演绎来源:u.akaneAnalysis?.targetId}},n)
  }
  _bandGear(u,flags,rel){
   const id=u.档案ID
   if(!gear[id])return
   const [weapon,ribbon]=gear[id].map(x=>flags?.['artifact-'+id.slice(5)+'-'+x]===true)
   u.bandLove=!!(ribbon&&rel?.status==='lover'&&rel.mutualConsent===true&&rel.ageCompatible!==false)
   u.bandWeapon=weapon
   if(weapon&&!u.bandOpening&&!this._场.技能序号){
    u.bandOpening=true
    if(u.meter!=null)u.meter=2
    if(id===K)this._wine(u,1)
    if(id===H)this._beat(u,20)
   }
  }
  _bandInit(u){
   const id=role(u)
   if(!gear[id])return
   u.bandWeapon=u.bandLove=u.bandOpening=false
   if(![K,H,N].includes(id))u.meter=id==='char-ryo'?0:1
   if(id===H){u.bpm=0;this._syncHitoriBpmStage(u)}
   if(id===K){
    u._记录.畅饮次数=0
    if(!status(u,'清醒阶段'))this._mark(u,'清醒阶段',null,[{类型:'改变伤害',倍率:.5,伤害方向:'造成',适用伤害类型:'全部',伤害乘区:'最终伤害乘区'}])
   }
   this._bandGear(u,u.characterArtifactUnlocks)
   this._loveOpen7(u)
  }
  _bandClear(u){
   if(!gear[role(u)])return
   for(const key of ['bpm','bandWeapon','bandLove','bandOpening','dropTurn','aloneTurn','placeUses','supportUses','rhythmUses','hurtTurn','drinkTurn','oniAP','slideBeat','seikaHeal'])delete u[key]
   delete u._记录.畅饮次数
   for(const p of this._own(u))this._removePillar(p)
  }
  _bandStart(u){
   this._sevenStart(u)
   if(role(u)===H&&!this._safe(u))this._beat(u,-1)
   if(u.oniAP){u.当前行动点++;delete u.oniAP}
   const f=this._场
   for(const a of [...f.beatLines,...f.pillars])if(a.ownerId===u.出场称呼)a.remainingTurns--
   for(const p of [...f.pillars])if(p.remainingTurns<=0)this._removePillar(p)
   f.beatLines=f.beatLines.filter(l=>l.remainingTurns>0)
  }
  _bandEnd(u){if(role(u)===H&&u.hurtTurn!==u._回合&&this._safe(u))this._beat(u,10)}
  _own(u){return this._场.pillars.filter(p=>p.ownerId===u.出场称呼)}
  _pillar(q){return this._场.pillars.find(p=>!dist(p,q))}
  _blocked(u,q){return [q,...(u.体型===2?[{列:q.列+1,行:q.行},{列:q.列,行:q.行+1},{列:q.列+1,行:q.行+1}]:[])].some(p=>this._墙(p))||this._场.pillars.some(p=>p.side!==u.阵营&&占有(u,pos(p),q))}
  _empty(u,q){
   this._校验格(q)
   要求(dist(u,q)<=5&&!this._墙(q)&&!this._pillar(q)&&!this._场.单位.some(v=>在场(v)&&占有(v,q))&&!this._场.撤离点?.some(p=>!dist(p,q)),'音柱必须放在射程内合法空格')
  }
  _removePillar(p){
   const f=this._场
   f.pillars=f.pillars.filter(x=>x.id!==p.id)
   f.beatLines=f.beatLines.filter(x=>x.a.id!==p.id&&x.b.id!==p.id)
  }
  _place(u,q){
   this._empty(u,q)
   const f=this._场,own=this._own(u),ownerId=u.出场称呼
   if(own.length>=(u.bandWeapon?4:3))this._removePillar(own[0])
   const p={id:ownerId+'-'+f.技能序号+'-'+q.列+'-'+q.行,ownerId,side:u.阵营,col:q.列,row:q.行,remainingTurns:3,createdAt:f.技能序号}
   this._sevenPillar(u,p)
   f.pillars.push(p);this._事件({类型:'节拍音柱',行动者:ownerId,落点:pos(p)})
   return p
  }
  _crossBeat(t,q){
   const f=this._场
   if(t.beatTurn===f.回合序号)return
   for(const l of f.beatLines){
    if(l.side===t.阵营)continue
    const u=this._单位(l.ownerId)
    if(!存活(u))continue
    const dx=l.b.col-l.a.col,dy=l.b.row-l.a.row,len=Math.max(Math.abs(dx),Math.abs(dy))
    for(let i=1;i<len;i++)if(占有({...t,位置:q},{列:Math.round(l.a.col+i*dx/len),行:Math.round(l.a.row+i*dy/len)})){
     t.beatTurn=f.回合序号;l.star?this._bad7(u,t,'减速'):this._sound(u,t,.7,0,'星光节拍弦');return
    }
   }
  }
  _sound(u,t,威力,失衡增加,名称){
   if(!存活(t))return
   this._伤害({类型:'造成伤害',伤害类型:'魔法',穿透:role(u)===H?(stage(u)===2?.25:.15):0,元素:role(u)===N?'光':'无',数值来源:'魔攻',威力,失衡增加,段数:1,来源类别:'追击'},u,t,{技能:{名称},目标:[t],攻击者:u,来源类别:'追击',技能序号:this._场.技能序号})
  }
  _onKnockbackCollide({actor,target,obstacleType,pillar,skill}){
   if(actor.阵营===target.阵营||!存活(target))return
   const f=this._场,slide=role(actor)===H&&suffix(skill,'syncopated-slide')
   if(slide)this._sound(actor,target,.65,0,'共鸣爆音')
   const n=this._bandUnits(actor).find(v=>role(v)===N&&(!pillar||pillar.anchor||pillar.ownerId===v.出场称呼))
   if(!n||!存活(target)||!count(target,'beatHits',f.轮次,2))return
   const romance=player(actor)&&this._love(n)&&count(n,'ribbonBeat',f.轮次,1)
   if(romance)for(const v of [actor,n])this._恢复(v,'专注值',5,{})
   const duet=slide&&pillar&&count(actor,'slideBeat',f.轮次,1)
   if(duet)this._beat(actor,5)
   const power=(n.sisterBeat===f.回合序号?1.2:1)*(pillar?(n.bandWeapon?1.30:1.15):.85)*(romance?1.2:1)
   this._事件({类型:'撞障重拍',目标:target.出场称呼,行动者:n.出场称呼,obstacleType,倍率:power})
   this._sound(n,target,power,duet?30:20,'撞障重拍')
   if(pillar)for(const t of this._bandUnits(n,true))if(t!==target&&dist(t,pillar)<=1)this._sound(n,t,power/2,0,'重拍溅射')
  }
  _drums(u,s,p){
   const f=this._场,main=this._pillar(p),encore=suffix(s,'encore-crescendo')
   if(suffix(s,'cymbal-detonate')){
    this._removePillar(main)
    for(const t of this._bandUnits(u,true).filter(t=>square(t,p))){
     this._sound(u,t,1.55,15,'碎拍爆音')
     if(存活(t))this._执行位移({类型:'强制位移',方向:'远离作用来源',距离:1,遇阻处理:'停止'},{...u,位置:pos(main)},t,{技能:s})
    }
    return
   }
   const pulse=(p,类型)=>this._事件({类型,行动者:u.出场称呼,落点:pos(p),pillarId:p.id})
   pulse(main,'主鼓浪')
   for(const t of this._bandUnits(u,true).filter(x=>dist(x,p)<=2).sort((a,b)=>dist(a,p)-dist(b,p))){
    if(t.体型!==2&&!this._常驻(t,'限制移动').some(e=>e.限制项目==='全部位移')){
     if(dist(t,p)===2){
      const q=this._所有格().find(q=>dist(t,q)===1&&dist(q,p)===1&&!this._异营占格(t,q))
      if(q){const 起点=t.位置;t.位置=q;this._crossBeat(t,q);this._事件({类型:'位移',目标:t.出场称呼,行动者:u.出场称呼,起点,终点:q,强制:'是'})}
     }
     if(dist(t,p)===1)this._onKnockbackCollide({actor:u,target:t,obstacleType:'pillar',pillar:main,skill:s})
    }
    for(let i=0;i<(encore?3:1);i++)this._sound(u,t,encore?.85:1.15,0,s.名称)
   }
   if(!encore)return
   const own=this._own(u)
   for(const q of own.filter(q=>q.id!==main.id&&dist(q,main)<=4).sort((a,b)=>dist(a,main)-dist(b,main))){
    pulse(q,'邻柱回响')
    for(const t of this._bandUnits(u,true))if(square(t,q))this._sound(u,t,1.1,15,'邻柱回响')
   }
   for(const q of own)q.remainingTurns=3
   for(const v of this._bandUnits(u))if(own.some(q=>dist(q,v)<=2)){
    this._恢复(v,'专注值',15,{});this._mark(v,'安可节拍',1,[{类型:'属性修正',属性:'攻击',计算方式:'增加比例',数值:.1,叠加类别:'独立增益'},{类型:'属性修正',属性:'魔攻',计算方式:'增加比例',数值:.1,叠加类别:'独立增益'},{类型:'属性修正',属性:'暴击率',计算方式:'加值',数值:.08,叠加类别:'独立增益'}])
   }
  }
  _bandPrepare(u,base,p){
   if(!/^(basic|char)-(kikuri|hitori|nijika)-/.test(base.id))return base
   // Only damage, the drink cap and the MP quote can differ from the immutable skill.
   const s={...base,资源消耗:{...base.资源消耗},效果:base.效果.map((e,i)=>
    e.类型==='造成伤害'?{...e}:i===1&&base.costCurrentHpPct&&e.状态?{...e,状态:{...e.状态}}:e)}
   const id=role(u),d=s.效果.find(e=>e.类型==='造成伤害')
   要求(s.id.includes('-'+id.slice(5)+'-'),'角色专属技能')
   if(id===K){
    const rank=drunk(u),wine=status(u,'醉意')?.层数||0
    if(suffix(s,'full-drink'))要求(u.当前行动点>=3,'畅饮至少需要3 AP')
    if(s.costCurrentHpPct&&s.效果[1]?.状态)s.效果[1].状态.最大层数=u.bandWeapon?8:6
    if(d){
     if(wine){d.穿透=u.bandWeapon?.2:.15;s.bandHit=.12}
     const lost=Math.floor((1-u.当前资源.生命/this._数值(u).最大生命)*10+1e-8)
     if(suffix(s,'wild-chop'))Object.assign(d,{段数:2+rank,威力:.6+.05*rank,失衡增加:8+rank*2})
     if(suffix(s,'berserk-leap'))s.射程=rank?3:2
     if(suffix(s,'berserk-leap')||suffix(s,'oni-finisher'))s.dash=true
     if(suffix(s,'bone-shatter')){
      s.bandAdd=Math.min(.48,lost*.06)
      if(rank===2){d.失衡增加=40;d.穿透=(d.穿透||0)+.3}
     }
     if(suffix(s,'crimson-maelstrom'))d.失衡增加=30+rank*5
     if(suffix(s,'oni-finisher'))s.bandAdd=wine*.1+lost*.06+rank*.15
    }
   }
   if(id===H){
    s.alone=this._alone(u)
    if(s.alone&&u.aloneTurn!==(u._回合??u.回合次数)&&(d||s.资源消耗.魔力)){
     s.discount=true;s.资源消耗.魔力=Math.ceil(s.资源消耗.魔力*.8)
    }
    if(d){
     s.safe=this._safe(u);s.rank=stage(u)
     if(s.rank===2)s.射程=5
     d.穿透=s.rank===2?.25:.15
     if(suffix(s,'palm-mute'))s.bandHit=.15
     if(suffix(s,'silent-roar')&&s.alone){d.穿透+=.15;d.失衡增加=30}
     if(suffix(s,'hero-solo'))s.bandAdd=Math.floor(u.bpm/10)*.08
    }
   }
   if(id===N){
    if(s.targetType==='own_pillar')要求(p&&this._pillar(p)?.ownerId===u.出场称呼,'请选择自己的音柱')
    if(suffix(s,'place-pillar')||suffix(s,'drum-barricade')){
     this._empty(u,p)
     if(suffix(s,'place-pillar')){
      要求(u.placeUses?.round!==u._回合||u.placeUses.n<2,'立拍定柱次数已用尽')
      if(u.bandWeapon)s.资源消耗.魔力=4
     }else if(p.second){this._empty(u,p.second);要求(dist(p,p.second)>0,'两个柱位不能重合');s.second=p.second}
    }
   }
   return s
  }
  _bandCost(u,s){
   if(s.costCurrentHpPct){
    const hp=u.当前资源.生命
    u.当前资源.生命=Math.max(1,hp-Math.floor(hp*s.costCurrentHpPct))
    this._事件({类型:'生命代价',目标:u.出场称呼,技能名称:s.名称,数值:hp-u.当前资源.生命})
   }
   if(s.discount){u.aloneTurn=u._回合;this._恢复(u,'专注值',8,{})}
  }
  _bandMove(u,p,ctx){
   if(!p||!dist(u,p))return
   this._执行位移({类型:'位移',方向:'选定位置',距离:dist(u,p)},u,u,{...ctx,落点:p})
  }
  _bandShield(u,n,key,sourceName=''){
   n=this._care7(u,n)
   this._明星盾(u,key,n)
   const sh=u._护盾?.at(-1)
   if(sh){
    sh.bandKey=key
    const ownerName=sourceName||u.出场称呼
    sh.来源=ownerName
    sh.施加者=ownerName
    sh.说明=`由 ${ownerName} 的「${key}」赋予，吸收即将受到的伤害。`
    sh.来源模型=`${ownerName} · ${key}`
   }
   this._事件({类型:'护盾',目标:u.出场称呼,数值:Math.floor(n),来源:sourceName||u.出场称呼||key})
  }
  _oni(t,damage,c){
   const a=status(t,'鬼神醒觉')
   if(!a||a.used||damage<t.当前资源.生命||c.保留>0||!存活(t))return
   a.used=true;c.保留=1;this._演出事件({类型:'鬼神锁血',目标:t.出场称呼,数值:1})
   const love=this._love(t)
   this._bandShield(t,this._数值(t).最大生命*(love?.35:.25),'鬼神醒觉',t.出场称呼)
   if(love){
    if(this._场.当前行动者===t.出场称呼)t.当前行动点++
    else t.oniAP=true
    this._事件({类型:'临时AP',目标:t.出场称呼,来源:'鬼神醒觉',数值:1})
   }
   if(drunk(t)===2){this._wine(t,2);this._mark(t,'下击吸血',null)}
  }
  _bandDamage(u,t,c,crit,direct){
   if(direct)this._sevenReact(u,t,c)
   if(c.本次伤害&&u.阵营!==t.阵营&&role(t)===H){
    t.hurtTurn=t._回合
    if(direct)this._beat(t,-1)
   }
   if(!direct)return
   if(player(u)&&!存活(t))this._rescue(u,t.位置)
   if(role(u)!==K)return
   if((crit||c.newBreak)&&this._场.当前行动者===u.出场称呼&&count(u,'rhythmUses',u._回合,u.bandWeapon?2:1))this._恢复(u,'专注值',10,c)
   const next=status(u,'下击吸血'),rate=(next?.5:0)+(status(u,'血沸')?.25:0)+(suffix(c.技能,'crimson-maelstrom')?.2:0)
   if(c.本次生命损失&&rate&&存活(u)){
    this._恢复(u,'生命',Math.floor(rate*c.本次生命损失),c,'吸血')
    if(next)this._解除(u,next)
   }
   if(!存活(t)&&drunk(u)===2&&suffix(c.技能,'oni-finisher'))this._恢复(u,'生命',Math.floor(this._数值(u).最大生命*.25),c)
  }
  _bandCrit(u,t){
   return (drunk(u)===2?.1:0)+(role(u)===H&&(t.gale||t.stall||t.pressure||t.slowNext||t.状态.some(a=>a.名称==='失衡'||a.负面||cleanseable(a)))?.12:0)+(status(u,'星歌助兴')?.05:0)+(status(u,'结束乐队')?.06:0)
  }
  _bandDodge(t){return drunk(t)*.06+(status(t,'角落缩影')?.15:0)}
  _bandQuiet(t){return status(t,'角落缩影')||status(t,'角落掩蔽')}
  _bandMods(u,t,s,out,inc,direct){
   this._sevenMods(u,t,s,out,inc)
   if(direct)out.加算区+=s.bandAdd||0
   if(status(t,'角落掩蔽'))inc.最终伤害乘区*=.7
   if(this._nearBeat(t)&&(this._同伴(t,'char-ryo')||this._同伴(t,'char-seika')))inc.最终伤害乘区*=.95
  }
  _nearBeat(u){return this._场.pillars.some(p=>p.side===u.阵营&&dist(u,p)<=1)}
  _bandFocus(u){
   if(this._nearBeat(u)&&count(u,'pillarFocus',this._场.轮次,1))this._恢复(u,'专注值',5,{})
  }
  _rescue(actor,q,ally,dest){
   if(!player(actor))return
   for(const t of this._bandUnits(actor))if(role(t)===H&&this._love(t)&&(ally?t===ally:dist(t,q)<=1&&(!dest||dist(t,dest)>1))&&count(t,'cubeBeat',this._场.轮次,1)){
    this._beat(t,15);this._恢复(t,'专注值',10,{})
   }
  }
  _support(actor,t){
   if(t===actor||role(t)!==H||actor.阵营!==t.阵营)return
   if(count(t,'supportUses',this._场.轮次,2))this._beat(t,this._同伴(t,N)||this._同伴(t,'char-ikuyo')?15:10)
   this._rescue(actor,null,t)
  }
  _bandAfter(u,s,c,p){
   this._sevenAfter(u,s,c,p)
   const f=this._场,t=c.目标[0],id=role(u),hit=c.命中单位.length
   this._bandFocus(u)
   for(const a of [...u.状态])if(a.名称==='结束乐队'||s.用途==='攻击'&&a.名称==='星歌助兴')this._解除(u,a)
   if(suffix(s,'tailwind-shift')||['强化','防护','治疗','位移'].includes(s.用途)||s.效果.some(e=>['获得护盾','恢复资源','施加状态'].includes(e.类型))){
    for(const v of new Set(c.目标))this._support(u,v)
    if(id==='char-seika'&&['强化','防护','治疗'].includes(s.用途))for(const k of this._bandUnits(u))if(role(k)===K&&k.drinkTurn!=null&&count(k,'seikaHeal',f.轮次,1))this._恢复(k,'生命',Math.floor(this._数值(k).最大生命*.05),c)
   }
   if(id===K){
    if(suffix(s,'small-sip')||suffix(s,'full-drink')){
     u.drinkTurn=u._回合;this._恢复(u,'专注值',suffix(s,'small-sip')?15:100,c)
     if(suffix(s,'full-drink')&&u._记录.畅饮次数===2&&this._同伴(u,'char-seika'))for(const v of this._bandUnits(u))this._mark(v,'星歌助兴')
    }
    if(suffix(s,'blood-boil'))this._mark(u,'血沸',2,[{类型:'属性修正',属性:'攻击',计算方式:'增加比例',数值:.3,叠加类别:'独立增益'},{类型:'属性修正',属性:'暴击伤害',计算方式:'加值',数值:.3,叠加类别:'独立增益'}])
    if(suffix(s,'oni-awakening')){
     delete u.stall;delete u.blindWind
     for(const a of [...u.状态])if(/沉默|定身|眩晕|冰冻|麻痹|致盲/.test(a.名称)||a.效果.some(e=>/^限制(技能|行动|移动)/.test(e.类型)))this._解除(u,a)
     this._mark(u,'鬼神醒觉',2)
    }
    if(hit&&suffix(s,'wild-chop'))this._恢复(u,'专注值',5+5*drunk(u),c)
    if(t&&hit&&suffix(s,'berserk-leap')&&drunk(u)){
     this._mark(t,'破甲',2,[{类型:'属性修正',属性:'防御',计算方式:'增加比例',数值:-.2,叠加类别:'独立增益'}],u,true)
     if(drunk(u)===2)this._施加状态(t,规范状态('流血'),u,c)
    }
   }
   if(id===H){
    if(suffix(s,'hide-corner')){
     const score=q=>Math.min(...this._bandUnits(u,true).map(v=>dist(q,v)))
     const q=this._所有格().filter(q=>dist(u,q)===1&&!this._异营占格(u,q)).sort((a,b)=>score(b)-score(a))[0]
     this._bandMove(u,q,c);this._mark(u,'角落掩蔽')
    }
    if(suffix(s,'fretboard-overdrive')){this._beat(u,25);this._mark(u,'专注护耳',1,[{类型:'属性修正',属性:'魔攻',计算方式:'增加比例',数值:.2,叠加类别:'独立增益'},{类型:'属性修正',属性:'暴击伤害',计算方式:'加值',数值:.2,叠加类别:'独立增益'}])}
    if(t&&hit&&suffix(s,'palm-mute')){t.slowNext=true;this._恢复(u,'专注值',5,c)}
    if(t&&hit&&suffix(s,'syncopated-slide'))this._施加状态(t,规范状态('沉默'),u,c)
    if(t&&hit&&suffix(s,'distortion-harmonic')){
     const seen=new Set([t]);let from=t
     for(let i=0;i<=s.rank;i++){
      const next=this._bandUnits(u,true).filter(v=>!seen.has(v)&&dist(v,from)<=3).sort((a,b)=>dist(a,from)-dist(b,from))[0]
      if(!next)break
      this._sound(u,next,.85,10,'失真泛音');seen.add(next);from=next
     }
    }
    if(suffix(s,'hero-solo')){
     if(u.bpm===100)for(const v of this._bandUnits(u))if([N,'char-ryo','char-ikuyo'].includes(v.档案ID))this._mark(v,'结束乐队')
     const prior=u.bpm;u.bpm=u.bandWeapon?30:20;this._syncHitoriBpmStage(u)
     this._演出事件({类型:'BPM',目标:u.出场称呼,余额:u.bpm,变化:u.bpm-prior});this._mark(u,'角落掩蔽')
    }else if(s.safe)this._beat(u,u.bandWeapon?20:15)
   }
   if(id===N){
    if(suffix(s,'place-pillar')){this._place(u,p);count(u,'placeUses',u._回合,2)}
    if(suffix(s,'drum-barricade')){
     const a=this._place(u,p)
     if(s.second){
      const b=this._place(u,s.second)
      f.beatLines.push({ownerId:a.ownerId,side:a.side,a:{...a},b:{...b},remainingTurns:2})
     }
    }
    if(s.targetType==='own_pillar')this._drums(u,s,p)
    if(suffix(s,'warm-cue')){
     const love=player(t)&&this._love(u),n=Math.floor(this._数值(u).魔攻*(love?1.3:1))
     this._bandShield(t,n,'暖光托底',u.出场称呼)
     if(love)this._bandShield(u,n*.5,'共鸣护盾',u.出场称呼)
     const bad=t.状态.find(a=>cleanseable(a)||['流血','沉默','定身','眩晕','致盲'].includes(a.名称));if(bad)this._解除(t,bad)
     else for(const k of ['slowNext','gale','pressure','stall','blindWind','tear'])if(t[k]){delete t[k];break}
    }
   }
  }
  _bandAI(u,expired=()=>false){
   const id=role(u)
   if(!gear[id])return
   const plan=(key,q=u.位置,name)=>{
    const s=u.技能.find(k=>suffix(k,key))
    if(expired()||!s||this._AI坏招?.has(u.出场称呼+'|'+s.名称))return
    try{this._准备(u.出场称呼,s.名称,q,name);return {类型:'技能',s,pt:{p:q,name},score:100}}catch{}
   }
   const enemies=this._bandUnits(u,true).sort((a,b)=>dist(a,u)-dist(b,u)),t=enemies[0]
   if(!t)return
   if(u.meter!=null)return this._sevenAI(u,t,plan)
   if(id===K){
    const ratio=u.当前资源.生命/this._数值(u).最大生命
    if(ratio<=.3)return plan('oni-awakening')||((u._护盾.length||status(u,'鬼神醒觉')&&!status(u,'鬼神醒觉').used)&&plan('blood-boil'))||plan('crimson-maelstrom')||plan('wild-chop',t.位置,t.出场称呼)
    if(drunk(u)<2&&!status(u,'本回合已饮酒'))return plan('full-drink')||plan('small-sip')
   }
   if(id===H){
    if(dist(u,t)<=1)return plan('hide-corner')||plan('syncopated-slide',t.位置,t.出场称呼)
    if(u.当前移动额度>0&&!this._常驻(u,'限制移动').length&&(!this._alone(u)||dist(u,t)<4||dist(u,t)>5)){
     const q=[...this._路径表(u).values()].map(path=>path.at(-1)).find(p=>!expired()&&dist(u,p)>0&&dist(t,p)===4&&this._alone({...u,位置:p}))
     if(q)return {类型:'移动',位置:q}
    }
    return (u.bpm>=80&&plan('hero-solo',t.位置,t.出场称呼))||plan('fretboard-overdrive')||plan('palm-mute',t.位置,t.出场称呼)
   }
   if(id===N){
    const own=this._own(u),score=p=>own.filter(q=>dist(p,q)<=4).length
    for(const p of own.sort((a,b)=>score(b)-score(a)))if(score(p)>1){const x=plan('encore-crescendo',pos(p));if(x)return x}
    const h=this._同伴(u,H)||u
    for(const v of enemies){
     const dx=v.位置.列-h.位置.列,dy=v.位置.行-h.位置.行
     const x=plan('place-pillar',{列:v.位置.列+(Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):0),行:v.位置.行+(Math.abs(dx)<Math.abs(dy)?Math.sign(dy):0)})
     if(x)return x
    }
   }
  }
 }
}

// Read-only projections of combat state. The board and party keep their lightweight indicators.
// Layout: display label, enamel, rail silhouette, main light, reflected light, signature.
const catalog = {
  asuna:       ['空隙标定','wine','foil','#ff706e','#fff1ba','晨光细剑'],
  argo:        ['悬赏核验','dawn','ledger-tab','#ffc252','#fff4b3','情报手账'],
  sachi:       ['安心灯距','tide','lantern','#65cff9','#ecfaff','归途灯盏'],
  lisbeth:     ['炉火余温','wine','forge','#ff7748','#ffde89','赤铜砧火'],
  silica:      ['同行信号','jade','whistle','#62f7c7','#ffebbe','同行哨音'],
  mana:        ['糖霜印','dawn','icing','#ff93b8','#ffecbd','分你一半'],
  utaha:       ['构思篇幅','wine','ink','#ff4263','#ffe0a5','赤蔷薇手稿'],
  eriri:       ['灵感笔意','tide','paint','#58dcff','#ffdf82','三原绘卷'],
  megumi:      ['淡影刻度','dusk','page','#c6abff','#ffdeef','透明书页'],
  izumi:       ['星花印','wine','blossom','#ff91a6','#fff0a7','星花落款'],
  michiru:     ['即兴电弧','tide','arc','#8989ff','#76ffff','疾雷拨片'],
  shizuka:     ['圣光冷却','dawn','bell','#ffad38','#fff7ca','圣钟铁拳'],
  haruno:      ['绯月镜韵','wine','mirror','#fb426f','#ffceb8','绯月镜华'],
  saki:        ['寒锋刻度','tide','edge','#4bd2ff','#dbfaff','寒丝裁刃'],
  iroha:       ['甜心筹码','jade','coin','#56edba','#ffde72','金蝶契约'],
  yui:         ['向日葵花瓣','dawn','petal','#ff8d25','#fff382','暖光花冠'],
  komachi:     ['小町得分','dawn','seal','#ff8244','#fff293','暖橙信笺'],
  yumiko:      ['炽冠红辉','wine','ruby','#ff385d','#ffb968','焰心王冠'],
  yukino:      ['六花冰晶','tide','snow','#77caff','#f1ffff','六花山茶'],
  'hina-ebina':['搭档篇章','dusk','book','#c492ff','#ffb8e0','绯羽批注'],
  hitori:      ['BPM','wine','pulse','#ff68aa','#ffe8a2','心跳指板'],
  nijika:      ['节拍音柱','dawn','drum','#ffbd30','#fff088','鼓点回响'],
  ryo:         ['低音弦','tide','string','#499dff','#92fbff','四弦定拍'],
  ikuyo:       ['耀阳','dawn','ray','#ff8838','#fff779','日耀舞台'],
  seika:       ['星轨刻度','wine','orbit','#ff916a','#fff3ba','星幕浑仪'],
  kikuri:      ['醉意','dusk','drop','#ff4369','#ff9bd6','微醺夜曲'],
  'pa-san':    ['频段余振','dusk','fader','#b777ff','#83ffe7','紫晶声检'],
  ai:          ['舞台星芒','dusk','star','#ff99fa','#ffdb68','九星安可'],
  aqua:        ['危机预案','tide','lens','#38a8ff','#a6ffff','苍星视界'],
  ruby:        ['双星星光','wine','comet','#ff5587','#ffde93','双星轨迹'],
  kana:        ['连演','wine','ticket','#ff5c70','#ffef99','绯幕聚光'],
  mem:         ['热点接力','dusk','baton','#ffd543','#ff7ce2','小恶魔接力'],
  miyako:      ['风控领域','jade','shield','#42e7d8','#cdf8d4','翡翠风障'],
  frill:       ['银弧暴击','dusk','slash','#ba94ff','#f3f9ff','银弧棱镜'],
  akane:       ['侧写同步','tide','mask','#929aff','#ffe3a9','镜中演绎'],
  'tomori': ["微光星石", "dawn", "pebble", "#7EB6FF", "#FFF6C2", "星笺微光"],
  'soyo': ["水影锚点", "tide", "anchor", "#4CC9F0", "#E0F7FF", "沧海回流"],
  'taki': ["紫晶壁垒", "dusk", "aegis", "#8B5CF6", "#E9D5FF", "铁壁强拍"],
  'rana': ["有趣猎物", "jade", "paw", "#34D399", "#FEF08A", "异瞳猫爪"],
  'anon': ["C位冲劲", "wine", "encore", "#F472B6", "#FDE68A", "绯薇安可"],
  'sakiko': ["咏唱拍节", "tide", "crescent", "#4F7CFF", "#D8E8FF", "弯月总谱"],
  'mutsumi': ["幕间傀丝", "dusk", "puppet", "#38A169", "#E53E3E", "翠丝暗幕"],
  'nyamu': ["聚光追击", "wine", "spotlight", "#B84DFF", "#FFD6F5", "Amoris镜面"],
  'uika': ["星轨准星", "dawn", "longbow", "#F5B841", "#FFF6CC", "Doloris星矢"],
  'umiri': ["冷锋反击", "tide", "halberd", "#2BB3C0", "#D6FAFF", "Timoris枪阵"],
  'nina': ["灼刺引爆", "wine", "scorch", "#D62828", "#FFB703", "直意燃尽"],
  'momoka': ["弦颤传导", "tide", "tremor", "#4A6FA5", "#BBE6FF", "自由传导"],
  'subaru': ["蚀锋延长", "dusk", "corrode", "#7B2CBF", "#F3C4FB", "真容蚀锋"],
  'tomo': ["霜蚀音域", "tide", "frost", "#0096C7", "#CAF0F8", "绝对校音"],
  'rupa': ["岩蚀守望", "dawn", "quake", "#BC6C25", "#FEFAE0", "温和有界"],
  'kirito': ["第二退路", "dusk", "sample", "#3B4C6B", "#A7D8FF", "实测退路"],
  'klein': ["并肩热浪", "wine", "hearth", "#D9534F", "#FFD199", "同伴优先"],
  'agil': ["明账估价", "dawn", "scale", "#A66E38", "#F4DFB0", "公平明账"],
  'diabel': ["前线令旗", "dawn", "banner", "#2E6DA4", "#D6ECFF", "先聚共识"],
  'kibaou': ["摊牌质询", "wine", "gavel", "#B83B2A", "#FFC2A8", "公允成本"],
  'heathcliff': ["观察格挡", "wine", "chess", "#B8292F", "#FFFFFF", "凡人剑理"],
  'keita': ["点名连线", "jade", "ledger", "#4A8B71", "#D2F4E3", "五份平安"],
  'tetsuo': ["稳脚扎根", "dawn", "anvil", "#6B705C", "#E0DFD5", "实干顶上"],
  'sasamaru': ["标距精准", "jade", "vernier", "#388E8E", "#C8F5F0", "细读说明"],
  'ducker': ["探险标险", "dawn", "compass", "#D4882A", "#FFEAB8", "见好就收"],
  'tomoya': ["主角聚光", "dawn", "draft", "#E09F3E", "#FFF3C4", "零号企划"],
  'iori': ["对等筹码", "dusk", "abacus", "#5E4B8B", "#DFD3FF", "成本对齐"],
  'hachiman': ["底线反制", "dusk", "can", "#2F3E46", "#B7D0D8", "逆向破局"],
  'saika': ["清风连拍", "tide", "stopwatch", "#5DA9E9", "#E6F4FF", "自律步伐"],
  'zaimokuza': ["宣言/核验", "dusk", "manuscript", "#5A3E6D", "#E8D5F5", "剑豪真意"],
  'hayato': ["众望护幕", "tide", "wristband", "#3A7CA5", "#D9F0FF", "急救报位"],
};
const idolIds = new Set(['ai','aqua','ruby','kana','mem','miyako','frill']);
const roles = new Map(Object.keys(catalog).map(key=>['char-'+(idolIds.has(key)?'oshi-':'')+key,key]));
const assets = new URL('../../assets/effects/hud/',import.meta.url);
const url = key => new URL(key+'.webp',assets).href;
const html = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct = n => Math.max(0,Math.min(100,n));
const int = n => Math.round(Number(n)||0);
const alive = u => u.当前资源?.生命>0 && !u.濒死 && !u.downed && !u.永久死亡 && !u.退场;
const active = (u,name) => u.状态?.find(x=>x.名称===name&&x.生效!==false);
const owner = (rows,u) => (rows||[]).filter(x=>x.owner===u.出场称呼);
const amount = n => Math.round((Number(n)||0)*100)/100;
const turns = (rows,key='turns')=>rows.map(x=>int(x[key])).join(' / ')+' 回合';
const row = (value,cap,hint,detail,ready=false,extra={})=>({value:amount(value),cap,hint,detail,ready,...extra});

// Only the primary panel needs the detailed breakdown. A mirrored resource cannot recurse.
function project(u,state,key,events,engine,mirror){
  const units=state.单位||[], round=state.轮次;
  const friends=()=>units.filter(x=>x.阵营===u.阵营&&alive(x));
  const v=int(u.saekanoMeter), n=int(u.meter);
  const gear=!!u.oregairuRelic;
  const stats=u.当前数值||u.常态数值||{};
  switch(key){
    case 'utaha':{
      const marks=(state.roseMarks||[]).filter(x=>x.ownerId===u.出场称呼);
      const flowers=marks.map(x=>x.mature?'flower':'closed');
      const mature=flowers.filter(x=>x==='flower').length, limit=u.saekanoRelic?5:4;
      const plant=u.技能?.find(s=>s.id==='skill-utaha-plant-rose');
      let mp=plant?.资源消耗?.魔力;
      if(v>=4)mp=0;
      else if(plant&&engine?._扩展准备&&engine?._精神倍率){
        const skill=engine._扩展准备(u,plant,u.位置);
        mp=Math.ceil((skill.资源消耗?.魔力||0)*engine._精神倍率(u,'魔力消耗倍率',1));
      }
      const text=(v>=4?'落笔即熟':'落笔埋线')+(mp==null?'':' '+mp+' MP');
      return row(v,4,text,`伏笔 ${marks.length}/${limit} · 熟成 ${mature}`,v>=4,{flowers,limit,mature});
    }
    case 'eriri':{
      const colors=new Set(units.filter(x=>alive(x)&&x.召唤者===u.出场称呼&&x.eririColor).map(x=>x.eririColor));
      const bonus=['画灵未具现','单色 +6%','撞色 +14%','全彩 +30%'][Math.min(colors.size,3)];
      return row(v,4,v>=4?'神来之笔':'画灵 '+colors.size+'/3',bonus+(v>=4?' · 召唤 0 AP / 0 MP':''),v>=4);
    }
    case 'megumi':{
      const hidden=!!active(u,'存在感稀薄');
      return row(v,4,hidden?'存在感稀薄':'存在感显露',v>=4?'盲区不显形':hidden?'隐 · 盲区潜行':'显 · 等待隐匿',hidden);
    }
    case 'izumi':return row(v,5,v===5?'补色 0 MP':'星花润笔',v===5?'繁花落款':'绯樱 · 芽青 · 鎏金',v===5);
    case 'michiru':return row(v,6,v>=6?'雷闪穿行':'移动蓄电',`雷伤 +${3*v}% · 速度 +${2*v}%`,v>=6);
    case 'shizuka':{
      const cd=Math.max(0,Math.min(4,int(u.shizukaLightCd??2)));
      const max=Math.max(1,int((stats.最大生命||1)*(u.oregairuLove?.65:.5)));
      const grit=int(u.shizukaGrit),force=grit>=Math.round(max*.8);
      const hint=!cd?'圣光就绪':'还需 '+cd+' 击';
      return row(4-cd,4,hint,`炽意 ${grit}/${max}`+(force?' · 强制圣光':''),!cd||force,{grit,max,force});
    }
    case 'haruno':{
      const mirrors=owner(state.harunoMirrors,u).filter(m=>m.turns>0);
      return row(u.harunoMeter,4,'虚镜 '+mirrors.length+'/2',mirrors.length?'剩余 '+turns(mirrors):'等待布镜',u.harunoMeter>=4);
    }
    case 'saki':{
      const x=int(u.sakiMeter);
      return row(x,4,x>=4?'终账满刃':x>=2?'可交叉清算':'积蓄寒锋','冰伤 +'+x*4+'%',x>=2);
    }
    case 'iroha':{
      const x=int(u.irohaMeter);
      return row(x,4,x>=2?'可分红':'积攒筹码','靠山 · '+(u.irohaSenpai||'待签约'),x>=2);
    }
    case 'yui':{
      const x=int(u.yuiPetals),used=u.yuiSaveUsedRound===round;
      return row(x,4,used?'本轮已急救':x>=2?'暖光锁血就绪':'花瓣积蓄','暖光回复 +'+x*2+'%',!used&&x>=2);
    }
    case 'komachi':{
      const x=int(u.komachiScore);
      return row(x,5,x>=5?'小町满分':'速度 +'+x*2+'%','附近省蓝 · 3 格内',x>=5);
    }
    case 'yumiko':{
      const sigils=owner(state.yumikoSigils,u);
      return row(u.yumikoRuby,4,`焦印 ${sigils.length}/${gear?3:2}`,'增伤 +'+int(u.yumikoRuby)*6+'%',u.yumikoRuby>=2);
    }
    case 'yukino':{
      const crystals=owner(state.yukinoCrystals,u);
      return row(crystals.length,gear?4:3,'冰骸 '+owner(state.yukinoHusks,u).length,crystals.length?'剩余 '+turns(crystals):'等待凝晶',crystals.length>0);
    }
    case 'hina-ebina':{
      const pair=(u.ebinaPair||[]).slice(0,2), cap=gear?2:1;
      const hits=u.ebinaPairHitsRound===round?u.ebinaPairHits:{};
      const mates=pair.map(name=>({name,left:Math.max(0,cap-int(hits?.[name]))}));
      return row(pair.length,2,'批注余量',mates.map(x=>x.name+' ×'+x.left).join(' · ')||'搭档待选',mates.some(x=>x.left>0),{mates});
    }
    case 'hitori':{
      const x=int(u.bpm);
      return row(x,100,x>=80?'吉他英雄':x>=40?'指板律动':'角落缩影',(u.aloneCell?'独处格 · ':'')+(x>=80?'射程 +1':'高光阈值 80'),x>=80,{ticks:[40,80]});
    }
    case 'nijika':{
      const pillars=(state.pillars||[]).filter(p=>p.ownerId===u.出场称呼&&!p.anchor);
      return row(pillars.length,u.bandWeapon?4:3,pillars.length>=2?'音柱共鸣':'节拍定位',pillars.length?'剩余 '+turns(pillars,'remainingTurns'):'等待立柱',pillars.length>=2);
    }
    case 'ryo':return row(n,4,n>=4?'静音定拍':'低音锚记',n>=4?'暴击 +35% · 穿透 +20%':'基础穿透 '+(u.bandWeapon?25:12)+'%',n>=4);
    case 'ikuyo':return row(n,5,n>=3?'耀阳爆发可用':'积蓄日光',`光伤 +${n*6}% · 治疗 +${n*5}%`,n>=3);
    case 'seika':return row(n,4,n>=4?'星轨闭合':'星幕守护','当前护盾 '+int(u.护盾),n>=4);
    case 'kikuri':{
      const stage=active(u,'醉酒阶段')?'醉酒':active(u,'微醺阶段')?'微醺':'清醒';
      return row(active(u,'醉意')?.层数,u.bandWeapon?8:6,stage,u.bandWeapon?'专武 · 八层酒意':'六层酒意',stage!=='清醒');
    }
    case 'pa-san':return row(n,4,u.boost?'推子 +'+int(u.boost):'推子待机','命中 +'+(12+n*4),u.boost>0);
    case 'ai':{
      const x=int(u.stageStars);
      return row(x,9,'治疗 '+(1+Math.min(3,Math.floor(x/3))*.1).toFixed(1)+'×',x>=9?'奇迹舞台 · 9 星开启':'下阶 '+(Math.floor(x/3)+1)*3+' 星',x>=3);
    }
    case 'aqua':{
      const insight=Math.max(0,...units.map(x=>int(x.insight?.[u.出场称呼])));
      return row(u.plans,4,'洞察 '+insight+'/5','战术指令 '+friends().filter(x=>x.order).length+' 人',insight>=5||u.plans>=4);
    }
    case 'ruby':{
      const x=amount((u.starlight100||0)/100), left=(u.afterglow||0)-(u.回合次数||0);
      return row(x,100,left>0?'余辉 '+left+' 回合':x>=100?'超新星':'追梦流星',x>100?'溢出 +'+amount(x-100)+' · 上限 '+(u.rubyGrowth?300:200):'超新星阈值 100',x>=100||left>0,{ticks:[25,50,75]});
    }
    case 'kana':{
      if(u.leading)return row(u.chain,3,'主角 · 聚光','本轮出手 '+int(u.realAttacks)+'/3',u.chain>=2);
      const allies=friends(), has=id=>allies.some(x=>(x.akaneAnalysis?.active?x.akaneAnalysis.role:x.档案ID)==='char-oshi-'+id);
      const cap=has('mem')&&has('ruby')?(u.kanaGrowth?4:3):2;
      const left=Math.max(0,cap-(u.follow?.round===round?int(u.follow.used):0));
      const range=(u.kanaRangeRound===round&&u.kanaRange===5)||allies.some(x=>x.nextBoost?.partner)?5:4;
      return row(left,cap,'配角 · '+range+' 格','托戏 · '+(u.kanaSupport||'未指定'),left>0,{name:'追击余量'});
    }
    case 'mem':{
      const ledger=u.memLedger?.round===round?u.memLedger:null,cap=u.memBreakout?3:2;
      const used=int(ledger?.used);
      return row(used,cap,used>=cap?'本轮已用尽':'本轮已用',(ledger?.baton?'已接棒':'应援 / 捣乱')+' · 1.3×',!!ledger?.baton&&used<cap,{name:'热点接力'});
    }
    case 'miyako':{
      const left=int(u.domain?.left);
      return row(left,u.windPlus?4:3,left?'风幕剩余 '+left+'T':'尚未立阵',(u.rescueRound!==round?'兜底可用':'已兜底')+(u.windLove?(u.loveRound!==round?' · 恋人可用':' · 恋人已用'):''),!!left);
    }
    case 'frill':{
      const hit=events?.find(e=>e.类型==='伤害'&&e.行动者===u.出场称呼);
      const rate=u.keen?100:hit?.暴击率??int(stats.暴击率*100);
      const detail='暴伤 '+int(100*(hit?.暴击倍率??stats.暴击伤害))+'% · 击破 '+int(u.kills)+(u.slideRound!==round?' · 可错身':'');
      return row(rate,100,u.opening?'破绽 · '+u.opening:'待锁定',detail,rate>=100,{ticks:[50,75]});
    }
    case 'akane':{
      const a=u.akaneAnalysis;
      const copy=!mirror&&a?.active&&a.role!=='char-akane'?readMeter(u,state,events,null,a.role,true):null;
      const mode=u.selfForm?'本色':a?.active?'演绎':a?'分析':'观测';
      return row((a?.ratio||0)*100,100,mode+(a?.targetName?' · '+a.targetName:''),copy?`${copy.name} ${copy.value}/${copy.cap}`:u.selfForm?'自我诠释':a?'侧写进行中':'等待分析',!!a?.active,{ticks:[50],copy});
    }

    default:return auroraGauge(u,state,key)
  }
}
function auroraGauge(u,state,key){
 const q=u.exp31State||{},self=u.出场称呼,units=state.单位||[],r=!!u.exp31Relic
 const list=units.filter(alive),friends=list.filter(v=>v.阵营===u.阵营),enemies=list.filter(v=>v.阵营!==u.阵营)
 const gap=v=>v?.位置&&u.位置?Math.abs(v.位置.列-u.位置.列)+Math.abs(v.位置.行-u.位置.行):99
 const near=n=>friends.filter(x=>x!==u&&gap(x)<=n)
 const marks=(v,n)=>v?.arMarks?.find(x=>x.name===n&&x.turns>0)
 const tagged=n=>list.filter(x=>marks(x,n)?.owner===self)
 const owned=kind=>(state.arFields||[]).filter(f=>f.owner===self&&f.kind===kind&&f.turns>0)
 const num=x=>x===true?1:x===false?0:int(x),short=x=>[...String(x?.显示名称||x?.出场称呼||'')].slice(0,6).join('')
 const times=(k,round=state.轮次)=>u.arBudget?.[k]?.round===round?u.arBudget[k].count:0
 const low=v=>v.当前资源.生命/(v.当前数值?.最大生命||v.常态数值?.最大生命||1)
 const meter=(a,b,c,d,e,opts)=>row(Math.max(0,Math.min(num(a),b)),b,c,d,e??num(a)>=b,opts)
 const bin=(on,yes,no,foot)=>meter(!!on,1,on?yes:no,foot,!!on)
 const tag=(n,off,detail,cap=1)=>{const a=tagged(n),m=marks(a[0],n);return meter(a.length,cap,a.length?short(a[0]):off,m?.turns<100?'剩 '+m.turns+' 回合 · '+detail:detail,a.length>0)}
 const objects=(k,cap,tip,foot)=>{const a=owned(k);return meter(a.length,cap,a.length?'余 '+turns(a):tip,foot,a.length>0)}
 const selfHas=n=>!!marks(u,n),allies=near(2),moved=q.distance||0
 const band=['nina','momoka','subaru','tomo','rupa'].includes(key)
 if(band){
   const rows=enemies.map(v=>Object.values(v.gbcDots||{}).filter(x=>x.turns>0))
   const types=new Set(rows.flat().map(x=>x.id||x.name)),most=Math.max(0,...rows.map(x=>x.length)),n=key==='rupa'?types.size:most
   const count=rows.filter(a=>a.length>0).length
   const foot={nina:'单体直伤 +'+n*(r?14:10)+'%',momoka:'弦波可传导 '+Math.max(0,2-times('弦波'))+' 次',subaru:'对该敌闪避 +'+6*most+'%',tomo:'音域 '+owned('frost').length+'/'+(r?2:1)+' · 校音 '+times('校音')*3+'/12 MP',rupa:'岩盾回复 '+(n>=3?'30':'20')+'%'}[key]
   return meter(n,5,count?'波及 '+count+' 人':'尚未附着',foot,n>=(key==='momoka'?2:3))
 }
 switch(key){
  case 'asuna':return tag('空隙标定','待标定',selfHas('自律架势')?'反刺待发':'近协战 · 破盾 +'+(r?20:12)+'%')
  case 'argo':return tag('悬赏核验','待挂价',owned('smoke').length?'烟雾生效':'核验回馈 '+times('核验回馈')+'/2')
  case 'sachi':{
    const safe=!enemies.some(v=>gap(v)<2),n=tagged('定心').length
    return bin(safe,'安全灯距','敌人近身','定心 '+n+' 人 · '+(safe?'疗盾 +18%':'可普攻撤步'))
  }
  case 'lisbeth':return meter(q.heat,q.heatCap||3,'破盾 +'+(q.heat||0)*8+'%','穿甲 +'+(q.heat||0)*5+'% · 锤击 '+times('炉火余温',(u.回合次数??u._回合??0))+'/2',(q.heat||0)>=3)
  case 'silica':{
    const mate=friends.find(x=>x.出场称呼===q.partner),d=gap(mate),ok=d>=2&&d<=4
    return bin(ok,short(mate),mate?'相距 '+d+' 格':'未选同行者',ok?'距离 '+d+' 格 · 闪避 +'+(r?15:10)+'%':'同行间距 2 至 4 格')
  }
  case 'mana':return objects('icing',2,'尚未分享',times('分享',(u.回合次数??u._回合??0))?'本回合已经分享':'首份分享 · 双方 +4 MP')
  case 'tomori':{
   const heart=selfHas('真心递出')?3:Math.min(3,friends.filter(v=>low(v)<=.65||v.arMarks?.some(m=>m.bad)||v.状态?.some(x=>x.类别==='减益')||Object.keys(v.gbcDots||{}).length).length)
   return objects('pebble',r?4:3,'待落石','逆境心声 +'+10*heart+'%')
  }
  case 'soyo':return tag('水影锚点','未留影',q.tide?'下次疗盾 +30%':'回溯 '+(r?85:60)+'%',Math.max(tagged('水影锚点').length,r?2:1))
  case 'taki':{
    const v=(u.arMarks||[]).reduce((a,m)=>a+(m.mods?.reduce||0)+(m.mods?.resist||0),.15)
    return row(Math.round(Math.min(1,v)*100),100,'盾 '+int(u.护盾),'主动增伤 +'+Math.round(Math.min(r?80:60,v*(r?160:120)))+'%',v>=.30,{ticks:[15,30,50]})
  }
  case 'rana':return tag('有趣','待选猎物',times('贴咬')?'本轮已贴咬':'贴咬就绪 · 穿甲 '+(r?40:30)+'%')
  case 'anon':return meter(near(3).length,3,selfHas('冲劲')?'冲劲发动':'同台 '+near(3).length+' 人','物攻 +'+6*Math.min(3,near(3).length)+'% · 免伤 +'+5*Math.min(3,near(3).length)+'%')
  case 'sakiko':return meter(q.chantTurns,q.chant?.ix===5?2:1,q.chanting?'余 '+q.chantTurns+' 回合':'未起奏',q.chanting?(q.chant?.track?'追踪 '+q.chant.track:q.chant?.cells?'雷轨锁定':q.chant?.ix===5?'陨月星雷':'弯月落雷'):'起奏后射程 +1',q.chanting)
  case 'mutsumi':return q.mode==='mortis'?meter(q.echo,3,'余 '+q.duration+' 回合','终章 +'+int(q.echo)*80+'% 魔攻',true,{name:'墨提斯残影',frame:'wine',shape:'mask',color:'#ff405b',light:'#ffdeab'}):meter(q.threads,4,'人偶 '+owned('puppet').length+'/'+(r?3:2),q.threads===4?'面具可切换':'分担 '+(r?45:40)+'% · 本轮 '+times('木偶承伤')+'/2')
  case 'nyamu':{
    const v=tagged('聚光焦点')[0],cap=r?4:3
    return meter(v?cap-times('聚光追击'):0,cap,v?short(v):'未对焦',v?v.阵营===u.阵营?'友方焦点 · 协同':'敌方焦点 · 易伤 18%':'选择敌方或队友',!!v)
  }
  case 'uika':return meter(tagged('星蚀标靶').length,Math.max(1,tagged('星蚀标靶').length),selfHas('校准星轨')?'狙击强化':'远距 '+enemies.filter(v=>gap(v)>=3).length+' 人','距敌 3 格起 · 物伤 +18%')
  case 'umiri':return meter((r?4:3)-times('警戒'),r?4:3,owned('guard').length?'警戒中':'反击待命','身边 '+allies.length+' 人 · 免伤 '+(15+6*Math.min(2,allies.length))+'%')
  case 'kirito':return objects('exit',r?2:1,'未落标',q.attack?'已命中 · 可回撤':'实测 '+tagged('实测样本').length+' 人')
  case 'klein':return bin(near(1).length,'并肩','独行','可协防 '+allies.filter(v=>low(v)<=.7).length+' 人')
  case 'agil':return tag('明账估价','未估价','商行红利 '+(q.dividend||0))
  case 'diabel':return objects('flag',1,'未立旗','行动排程 '+tagged('行动排程').length+' 人')
  case 'kibaou':return tag('摊牌质询','待质询','禁止增盾 · 物防 -18%')
  case 'heathcliff':return bin(q.samples,'样本已记录','等待格挡',q.bastion?'凡人壁垒 · 开启':'凡人壁垒 · 关闭')
  case 'keita':return tag('点名连线','未连线','高额伤害分摊 20%',r?3:2)
  case 'tetsuo':return bin(selfHas('稳脚扎根'),'阵位稳固','可扎根',moved?'已移动 '+moved+' 格':'原地 · 物防 +22%')
  case 'sasamaru':return bin(enemies.some(v=>gap(v)===2),'精准距离','距敌 2 格生效','精准带 · 终伤 +20%')
  case 'ducker':return objects('beacon',2,'未布设',moved>=3?'闪避 +18%':'疾行 '+moved+'/3 格')
  case 'tomoya':return tag('主角聚光','未指定','高潮章回 '+(q.climax||0)+'/2',r?2:1)
  case 'iori':return tag('成本透支','待折算','盟友耗魔 15 起 · +5 MP',Math.max(1,tagged('成本透支').length))
  case 'hachiman':return objects('bait',1,'未布置',low(u)<=.7?'低血反制强化':'逆向破局')
  case 'saika':return meter(moved,3,q.riposte===(u.回合次数??u._回合??0)?'已反刺':'可反刺','移动 '+moved+' 格 · 清风协击')
  case 'zaimokuza':return bin(q.verifyMode,'务实核验','剑豪宣言','护盾 '+int(u.护盾))
  case 'hayato':return meter(near(3).length,4,'守护 '+near(3).length+' 人','减伤 +'+6*Math.min(4,near(3).length)+'%')
  default:return row(0,1,'','')
 }
}

export function roleInk(id, light=false){
  const row=catalog[roles.get(id)]
  if(id==='spirit-cobalt-guard')return light?'#acfaff':'#5dacff'
  return row?.[light?4:3]|| (light?'#f4dab0':'#bea270')
}

export function readMeter(u,state,events=[],engine=null,id=u?.档案ID,mirror=false){
  const key=roles.get(id);
  if(!key)return null;
  const [label,frame,shape,color,light,signature]=catalog[key];
  const data=project(u,state,key,events,engine,mirror);
  return {key,frame,shape,color,light,signature,name:label,...data,fill:pct(data.value/data.cap*100)};
}

const bar = (ratio,ticks=[])=>`<span class="rh-flow"><span style="width:${pct(ratio)}%"></span>${ticks.map(x=>`<i style="left:${x}%"></i>`).join('')}</span>`;
const palettes={paint:['#ff5d84','#46bfff','#ffcc43','#df93ff'],blossom:['#ff89b1','#5ee6b5','#ffc742']};
const stone=(m,i)=>{
  const filled=i<m.value, palette=palettes[m.shape]||({puppet:['#80f1c2','#6dcbad','#dd9ed8','#ff6678'],forge:['#f6bd4f','#ff944f','#fa5b40','#ffd397'],icing:['#f884af','#ffd896'],whistle:['#7bdfbc'],crescent:['#79baff','#baa7ff']})[m.shape];
  let style=palette?'--cell:'+palette[i%palette.length]+';':'';
  if(m.key==='utaha')style+=`background-image:url("${url(filled?'rose-juice':'rose-vial')}");`;
  return `<span class="rh-stone${filled?' lit':''}" style="${html(style)}"></span>`;
};
function rail(m){
  if(m.ticks)return bar(m.fill,m.ticks);
  return Array.from({length:m.cap},(_,i)=>stone(m,i)).join('');
}
function lower(m){
  if(m.flowers){
    const flowers=Array.from({length:m.limit},(_,i)=>`<img class="rh-flower" src="${html(url('rose-'+(m.flowers[i]||'void')))}" alt="">`).join('');
    return `<span>伏笔 <strong>${m.flowers.length}</strong>/${m.limit}</span><span class="rh-bouquet">${flowers}</span><span>熟成 <strong>${m.mature}</strong></span>`;
  }
  if(m.grit!=null)return `<span>炽意 ${m.grit}/${m.max}</span>${bar(m.grit/m.max*100,[80])}${m.force?'<span>强制圣光</span>':''}`;
  if(m.mates?.length)return m.mates.map(x=>`<span class="rh-partner"><span>${html(x.name)}</span> ×${x.left}</span>`).join('<i class="rh-star"></i>');
  if(m.copy)return `<span>${html(m.copy.name)}</span>${bar(m.copy.fill)}<span>${m.copy.value}/${m.copy.cap}</span>`;
  return `<i class="rh-rule"></i><span class="rh-text">${html(m.detail)}</span><i class="rh-rule"></i>`;
}
function contents(m){
  const number=m.key==='ai'?m.value+' 星':m.key==='ruby'&&m.value>100?String(m.value):m.ticks&&m.key!=='ruby'&&m.key!=='hitori'?m.value+'%':`${m.value}<small> / ${m.cap}</small>`;
  return `<div class="rh-head"><span class="rh-label">${html(m.name)}</span><strong>${number}</strong><i class="rh-rule"></i><span class="rh-hint">${html(m.hint)}</span></div>
    <div class="rh-rail">${rail(m)}</div><div class="rh-foot${m.copy?' oshi-copy':''}">${lower(m)}</div>`;
}
function meterLabel(m){
  const scale=m.key==='ai'?' 星':m.key==='ruby'?' / '+(m.value>100?'100（超新星阈值）':'100'):'/'+m.cap;
  return m.signature+' · '+m.name+' '+m.value+scale+'，'+m.hint+'，'+m.detail;
}
export function renderMeter(m){
  if(!m)return '';
  const label=meterLabel(m);
  const style=`--rh:${m.color};--rh-hi:${m.light};background-image:url("${url('frame-'+m.frame)}")`;
  return `<div class="relic-hud oshi-hud${['hitori','nijika','kikuri','ryo','ikuyo','seika','pa-san'].includes(m.key)?' band-hud':''}${m.ready?' rh-ready':''}${m.value>=m.cap?' rh-full':''}" data-relic="${m.key}" data-cut="${m.shape}" data-amount="${m.value}" style="${html(style)}" title="${html(label)}" aria-label="${html(label)}" role="img">
    <img class="rh-art" alt="" draggable="false" src="${html(url(m.key))}">
    <div class="rh-face" aria-hidden="true">${contents(m)}</div></div>`;
}

// Keep the same image elements while the actor's stats are refreshed.
const stampOf=m=>meterLabel(m)+'|'+m.ready+'|'+(m.flowers||[]).join(',')+'|'+(m.copy?.key||'');
export function refreshMeter(slot,m){
  if(!slot)return;
  if(!m){if(slot.firstChild)slot.replaceChildren();slot.hidden=true;return}
  slot.hidden=false;
  const el=slot.firstElementChild;
  if(el?.dataset.relic!==m.key||el.style.getPropertyValue('--rh')!==m.color){slot.innerHTML=renderMeter(m);slot.firstElementChild._rhStamp=stampOf(m);return}
  const label=meterLabel(m);
  const stamp=stampOf(m);
  if(el._rhStamp===stamp)return;
  el._rhStamp=stamp;
  el.classList.toggle('rh-ready',m.ready);
  el.classList.toggle('rh-full',m.value>=m.cap);
  el.title=label;
  el.setAttribute('aria-label',label);
  const changed=Number(el.dataset.amount)!==m.value;
  el.dataset.amount=m.value;
  el.querySelector('.rh-face').innerHTML=contents(m);
  if(changed&&globalThis.matchMedia?.('(prefers-reduced-motion: no-preference)').matches)
    el.querySelector('.rh-rail').animate?.([{opacity:.62},{opacity:1}],{duration:260,easing:'ease-out'});

}

// Fit the live portrait using the character's own avatar crop. No second image request.
export function styleActor(card,m,portrait){
 if(!card?.classList?.toggle)return
 card.classList.toggle('ms',!!m)
 if(!m)return
 const image=card.querySelector('.star-avatar svg')
 const key=m.key+'|'+m.color
 if(card._plate===key && card._plateImage===image)return
 card._plate=key;card._plateImage=image
 card.style.setProperty('--tint',m.key==='utaha'?'#b4143b':m.color)
 card.style.setProperty('--badge','url("'+url(m.key)+'")')
 const label=card.querySelector('.actor-name b')
 if(label)label.classList.toggle('long',label.textContent.length>8)
 if(!image)return
 const empty=portrait?.crest||!portrait?.src||portrait?.fallback
 image.parentElement.classList.toggle('missing',!!empty)
 if(empty)return
 const [ax,ay,aw,ah]=portrait.avatar||[.27,0,.46,.25],w=portrait.width,h=portrait.height
 const extent=Math.max(aw*w,ah*h)*1.58
 if(!Number.isFinite(extent)||extent<1)return
 const left=(ax+aw*.5)*w-extent*.413,top=ay*h-.046*extent
 image.setAttribute('viewBox',[left,top,extent,extent*222/158].join(' '))
 image.setAttribute('preserveAspectRatio','xMidYMin slice')
}

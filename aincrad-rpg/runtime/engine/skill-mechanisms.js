// Restricted declarative compiler for player-authored, ordinary skills.
// This is data only: no eval, arbitrary scripts, external callbacks or reserved NPC mechanics.
const own=(o,k)=>Object.hasOwn(o??{},k);
const verify=(ok,msg)=>{if(!ok)throw Error(msg)};
const number=(x,lo,hi)=>Number.isFinite(x)&&x>=lo&&x<=hi;
const integer=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
const fields=(o,list)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>list.includes(k));
const checkFields=(o,list)=>verify(fields(o,list),'机制字段不受支持：'+String(o?.类型||o?.名称||'未知'));
const stats=['攻击','魔攻','防御','抗性','速度','命中','闪避','暴击率','暴击伤害'];
const resources=['生命','魔力','专注值'];
const alias=new Set(['锁血','免死','保命','烧血','耗血','献祭生命','灼烧','流血','中毒','持续伤害','再生','持续恢复','治疗','回血','回蓝','回专注','护盾','增伤','减伤','易伤','属性强化','属性削弱','破甲','穿透','闪避','反击','眩晕','定身','沉默','迟缓','击退','拉拽','突进','净化','驱散','追击','吸血']);
const normalizedKind=s=>s.用途==='被动'?'passive':'active';
const suffix=(s,i,label)=>'习技 · '+s.名称+' · '+label+' '+(i+1);
const roundEnd=(rounds)=>({持续回合:rounds,开始时机:'立即',计时节点:'自身回合结束',重复施加:'取较长剩余时间',结束条件:[{事件:'战斗结束'}]});
const permanent=()=>({持续回合:null,开始时机:'立即',计时节点:'无',重复施加:'保持原状',结束条件:[{事件:'战斗结束'}]});
const trigger=(时机,执行效果,extras={})=>({时机,作用对象:'自己',执行效果,...extras});
const onceBattle={统计周期:'整场战斗',最多次数:1,重置时机:'战斗开始'};
const onceState={统计周期:'状态存续期',最多次数:1,重置时机:'状态生效'};
const object=(e,fallback)=>{const x=e.作用对象??fallback;verify(['自己','本次目标'].includes(x),'机制作用对象仅支持自己或当前目标');return x};
const amount=(e,defaultSource,limitRatio=.35,limitFixed=120)=>{const src=e.数值来源??(e.数值!==undefined?'固定数值':defaultSource);verify(['固定数值','自身最大生命','目标最大生命','自身最大魔力','自身最大专注值','目标最大魔力','攻击','魔攻','本次生命损失','自身当前生命'].includes(src),'不支持该数值来源');if(src==='固定数值'){verify(integer(e.数值,1,limitFixed)&&e.比例===undefined&&e.威力===undefined,'固定数值超出范围');return {数值来源:src,数值:e.数值};}const ratio=e.比例??e.威力;verify(number(ratio,.001,limitRatio)&&!(own(e,'比例')&&own(e,'威力'))&&e.数值===undefined,'比例越界或重复');return {数值来源:src,比例:ratio};};
const pct=n=>Math.round(n*10000)/100+'%';
const describeAmount=e=>e.数值来源==='固定数值'?String(e.数值):e.数值来源+' × '+pct(e.比例??e.威力);
function nativeStatus(s,i,label,target,rounds,effects,triggers=[],negative=false,extra={}){
 const t={名称:suffix(s,i,label),...(rounds===null?permanent():roundEnd(rounds)),负面:negative,效果:effects,触发规则:triggers,...extra};
 return {类型:'施加状态',作用对象:target,状态:t};
}
function duration(e,lo=1,hi=3,def=2){const n=e.持续回合??def;verify(integer(n,lo,hi),'持续回合必须在 '+lo+'–'+hi+' 之间');return n;}
function rate(e,lo,hi,def){const v=e.比例??def;verify(number(v,lo,hi),'比例必须在 '+pct(lo)+'–'+pct(hi)+' 之间');return v;}
export function compileGeneratedMechanics(raw){
 if(!raw||typeof raw!=='object'||!Array.isArray(raw.效果))return raw;
 // Existing character mechanics are authoritative; only explicit shorthand in an ordinary/custom skill is compiled.
 const custom=raw.ordinary===true||/^(?:gen-|custom-|player-|study-)/.test(raw.id||'');
 if(!custom||!raw.效果.some(e=>alias.has(e?.类型)&&!(e.类型==='吸血'&&raw.用途!=='被动')))return raw;
 const s=structuredClone(raw),passive=normalizedKind(s)==='passive',out=[],desc=[],tags=new Set();
 const stateTime=e=>passive?null:duration(e);
 const costs={...s.资源消耗};
 let lock=0,upkeep=0;
 for(const [i,e] of s.效果.entries()){
  const type=e?.类型;
  if(!alias.has(type)||type==='吸血'&&!passive){out.push(e);continue;}
  tags.add(type);
  const base=['类型','作用对象'];
  if(type==='锁血'||type==='免死'||type==='保命'){
   checkFields(e,[...base,'持续回合','次数','至少保留生命']);verify(object(e,'自己')==='自己'&&++lock===1&&(e.次数??1)===1&&(e.至少保留生命??1)===1,'锁血仅允许自身、一次致命保命、保留1 HP');
   const n=passive?null:duration(e,1,3,2);
   const tr=trigger('生命扣除前',[{类型:'限制生命损失',至少保留生命:1}],{条件:{比较对象:'本次致命',比较方式:'等于',比较值:true},次数限制:passive?onceBattle:onceState});
   out.push(nativeStatus(s,i,'锁血','自己',n,[],[tr],false,{结束条件:[{事件:'战斗结束'},{事件:'次数耗尽'}]}));
   desc.push((passive?'整场一次':n+' 个自身回合内一次')+'致命伤保留 1 HP（非永久无敌）');
  }else if(['烧血','耗血','献祭生命'].includes(type)){
   checkFields(e,[...base,'数值','比例','数值来源','持续回合']);const obj=object(e,'自己');
   if(obj==='本次目标'){verify(!passive,'被动不能直接扣除敌方生命');const n=duration(e,1,3,2),q=rate(e,.01,.08,.035);out.push(nativeStatus(s,i,'灼烧',obj,n,[],[trigger('自身回合结束',[{类型:'造成伤害',伤害类型:'真实',元素:'火',数值来源:'自身最大生命',比例:q,段数:1,失衡增加:0,来源类别:'持续伤害',无视护盾:'是'}])],true));desc.push('目标自身回合结束损失 '+pct(q)+' 最大生命，持续 '+n+' 回合');continue;}
   verify(!passive,'普通被动不可要求持续自残');verify(++upkeep===1,'一招只允许一种生命代价');
   const q=amount(e,'自身最大生命',.30,80);verify(['固定数值','自身最大生命'].includes(q.数值来源),'生命代价仅支持固定HP或自身最大生命比例');
   if(e.持续回合!==undefined){const n=duration(e,1,3,2);out.push(nativeStatus(s,i,'耗血','自己',n,[],[trigger('自身回合开始',[{类型:'消耗生命',...q,至少保留生命:1}])],false));desc.push('自身回合开始耗血 '+describeAmount(q)+'，持续 '+n+' 回合，至少保留 1 HP');}
   else {const k=q.数值来源==='固定数值'?'生命':'生命比例';verify(!(costs[k]>0),'生命代价不得重复填写');costs[k]=q.数值??q.比例;desc.push('释放支付 '+describeAmount(q)+' HP，生命不足无法释放');}
  }else if(['灼烧','流血','中毒','持续伤害'].includes(type)){
   checkFields(e,[...base,'比例','持续回合','元素']);verify(!passive,'持续伤害必须通过主动施加');
   const obj=object(e,'本次目标'),n=duration(e,1,3,2),q=rate(e,.01,.08,.035),element=e.元素??({灼烧:'火',流血:'无',中毒:'毒'})[type]??'无';
   verify(typeof element==='string'&&element.length<=8,'元素无效');
   const damage=obj==='自己'?{类型:'消耗生命',数值来源:'自身最大生命',比例:q,至少保留生命:1}:{类型:'造成伤害',伤害类型:'真实',元素:element,数值来源:'自身最大生命',比例:q,段数:1,失衡增加:0,来源类别:'持续伤害',无视护盾:'是'};
   out.push(nativeStatus(s,i,type,obj,n,[],[trigger('自身回合结束',[damage])],obj!=='自己'));desc.push((obj==='自己'?'自身':'目标')+'回合结束 '+type+' '+pct(q)+' 最大生命 × '+n+'回合');
  }else if(['治疗','回血','回蓝','回专注','再生','持续恢复','护盾'].includes(type)){
   checkFields(e,[...base,'资源','比例','威力','数值','数值来源','持续回合','承伤类型']);const obj=object(e,s.目标==='自己'||passive?'自己':'本次目标');verify(!passive||obj==='自己','被动仅能作用自身');
   const res=e.资源??({回蓝:'魔力',回专注:'专注值'})[type]??'生命';verify(resources.includes(res),'恢复资源无效');
   const q=amount(e,res==='生命'?'目标最大生命':res==='魔力'?'目标最大魔力':'自身最大专注值',passive?.05:.35,passive?5:80);
   if(type==='护盾'){verify(!passive,'普通被动护盾请使用已有范式或主动防护');out.push({类型:'获得护盾',作用对象:obj,承伤类型:e.承伤类型??'全部',...q,结束条件:[{事件:'战斗结束'}]});desc.push('护盾 '+describeAmount(q));}
   else if(type==='再生'||type==='持续恢复'||e.持续回合!==undefined||passive){const n=passive?null:duration(e,1,3,2);out.push(nativeStatus(s,i,'再生',obj,n,[],[trigger('自身回合开始',[{类型:'恢复资源',资源:res,...q}])],false));desc.push('自身回合开始恢复 '+describeAmount(q)+' '+res+(n===null?'，本场持续':' × '+n+'回合'));}
   else {out.push({类型:'恢复资源',作用对象:obj,资源:res,...q});desc.push('恢复 '+describeAmount(q)+' '+res);}
  }else if(['增伤','减伤','易伤','属性强化','属性削弱','破甲','穿透','闪避','迟缓','反击'].includes(type)){
   checkFields(e,[...base,'比例','数值','属性','持续回合','时机']);const negative=['易伤','属性削弱','破甲','迟缓'].includes(type),obj=object(e,negative?'本次目标':'自己');verify(!passive||obj==='自己'&&!negative,'普通被动必须强化自身');
   const n=stateTime(e),q=rate(e,.01,passive?.12:.50,passive?.04:.20);let fx;
   if(['增伤','减伤','易伤'].includes(type))fx={类型:'改变伤害',伤害方向:type==='增伤'?'造成':'承受',倍率:type==='减伤'?1-q:1+q,适用伤害类型:'全部'};
   else if(type==='穿透'||type==='闪避')fx={类型:type,比例:q};
   else if(type==='反击'){verify(e.时机===undefined||['受击','防御','闪避'].includes(e.时机),'反击触发无效');fx={类型:'反击',时机:e.时机??'受击',比例:q};}
   else {const prop=e.属性??(type==='迟缓'?'速度':type==='破甲'?'防御':'攻击');verify(stats.includes(prop),'不可修改该属性');fx={类型:'属性修正',属性:prop,计算方式:e.数值===undefined?'增加比例':'加值',数值:(negative?-1:1)*(e.数值===undefined?q:e.数值)};if(e.数值!==undefined)verify(integer(e.数值,1,passive?2:8),'固定属性值越界');}
   out.push(nativeStatus(s,i,type,obj,n,[fx],[],negative));desc.push(type+' '+(e.数值??pct(q))+(n===null?'，本场':' × '+n+'回合'));
  }else if(['眩晕','定身','沉默'].includes(type)){
   checkFields(e,[...base,'持续回合']);verify(!passive&&object(e,'本次目标')==='本次目标','控制仅能主动施加敌人');
   const n=duration(e,1,type==='定身'?2:1,1);
   const fx=type==='眩晕'?{类型:'限制行动',限制项目:'正常行动'}:type==='定身'?{类型:'限制移动',限制项目:'主动移动'}:{类型:'限制技能',技能标签列表:['魔法','术式','法术']};
   out.push(nativeStatus(s,i,type,'本次目标',n,[fx],[],true));desc.push(type+' '+n+'自身回合');
  }else if(['击退','拉拽','突进'].includes(type)){
   checkFields(e,[...base,'距离']);verify(!passive,'位移只能主动使用');
   const obj=object(e,type==='突进'?'自己':'本次目标'),dist=e.距离??1;verify(integer(dist,1,3),'位移距离最多3格');
   verify((type==='突进')===(obj==='自己'),'位移对象不合法');
   out.push({类型:type==='突进'?'位移':'强制位移',作用对象:obj,距离:dist,方向:type==='击退'?'远离作用来源':type==='拉拽'?'靠近作用来源':'选定位置',遇阻处理:'停止'});desc.push(type+' '+dist+'格');
  }else if(type==='净化'||type==='驱散'){
   checkFields(e,[...base,'数量']);verify(!passive,'净化/驱散需主动释放');const obj=object(e,type==='净化'?'自己':'本次目标'),n=e.数量??1;verify(integer(n,1,2),'每次净化或驱散最多2项');
   out.push({类型:type==='净化'?'净化负面':'驱散增益',作用对象:obj,数量:n});desc.push(type+' '+n+'项状态');
  }else if(type==='追击'){
   checkFields(e,[...base,'比例']);verify(passive&&object(e,'自己')==='自己','追击范式仅普通被动');
   const q=rate(e,.05,.25,.15),tr=trigger('造成伤害后',[{类型:'造成伤害',作用对象:'本次目标',伤害类型:'物理',元素:'无',数值来源:'攻击',威力:q,段数:1,来源类别:'追击',失衡增加:0}],{条件:{比较对象:'伤害来源类别',比较方式:'等于',比较值:'主动技能'},次数限制:{统计周期:'自身回合周期',最多次数:1,重置时机:'自身回合开始'}});
   out.push(nativeStatus(s,i,'追击','自己',null,[],[tr]));desc.push('每自身回合一次主动伤害后追击 '+pct(q)+' 攻击');
  }else if(type==='吸血'&&passive){
   checkFields(e,[...base,'比例']);verify(object(e,'自己')==='自己','被动吸血只恢复自身');
   const q=rate(e,.01,.25,.15);
   out.push(nativeStatus(s,i,'吸血','自己',null,[],[trigger('造成伤害后',[{类型:'恢复资源',资源:'生命',数值来源:'本次生命损失',比例:q}],{条件:{比较对象:'伤害来源类别',比较方式:'等于',比较值:'主动技能'}})]));desc.push('主动伤害按实际生命损失吸血 '+pct(q));
  }
 }
 s.效果=out;s.资源消耗=costs;s.mechanismDescriptions=desc;s.generatedMechanismTags=[...tags];
 if(desc.length)s.动作描述=[s.动作描述,...desc].filter(Boolean).join('；');
 return s;
}
export const hasShorthand=s=>Array.isArray(s?.效果)&&s.效果.some(e=>alias.has(e?.类型)&&!(e.类型==='吸血'&&s.用途!=='被动'));
export function describeMechanicEffect(e){
 if(!e)return '';if(e.类型==='消耗生命')return '耗血 · '+describeAmount(e)+'（最低保留1 HP）';
 if(e.类型==='净化负面')return '净化 '+(e.数量??1)+' 项负面状态';
 if(e.类型==='恢复资源')return '恢复 '+describeAmount(e)+' '+e.资源;
 if(e.类型==='驱散增益')return '驱散 '+(e.数量??1)+' 项正面状态';
 if(['位移','强制位移'].includes(e.类型))return e.方向+' '+e.距离+' 格';
 if(e.类型==='施加状态'&&e.状态?.触发规则?.length){const s=e.状态;return s.名称+' · '+(s.持续回合==null?'本场持续':s.持续回合+'回合')+' · '+s.触发规则.map(t=>t.时机+(t.次数限制?'（'+t.次数限制.统计周期+'至多'+t.次数限制.最多次数+'次）':'')+'：'+t.执行效果.map(x=>x.类型==='限制生命损失'?'至少保留 '+x.至少保留生命+' HP':x.类型==='造成伤害'?describeAmount(x)+' '+x.伤害类型+'伤害':describeMechanicEffect(x)||x.类型).join('、')).join('；');}
 return '';
}


const nativeKinds=new Set(['造成伤害','恢复资源','获得护盾','施加状态','消耗生命','净化负面','移除状态','驱散增益','位移','强制位移','条件执行','召唤']);
const statKinds=new Set(['属性修正','改变伤害','穿透','闪避','抵抗','限制行动','限制移动','限制技能','反击','限制生命损失']);
const targetKinds=['自己','敌方单体','友方单体','指定位置'];
const hostileTargets=['敌方单体','指定位置'];
const costValue=r=>(r.魔力??0)+(r.专注值??0)+(r.生命??0)+(r.生命比例??0)*100;
function checkCondition(c,level=0){
 if(c==null)return;
 verify(level<2,'条件嵌套过深');
 if(c.判定){checkFields(c,['判定','条件组']);verify(['全部满足','任一满足'].includes(c.判定)&&Array.isArray(c.条件组)&&integer(c.条件组.length,1,3),'条件组非法');c.条件组.forEach(x=>checkCondition(x,level+1));return;}
 checkFields(c,['比较对象','比较方式','比较值']);
 verify(['自身生命比例','本次目标生命比例','自身魔力比例','自身专注值比例','本次致命','伤害来源类别','本次生命损失','本次目标距离','自身行动点'].includes(c.比较对象),'条件对象不受支持');
 verify(['大于','大于等于','小于','小于等于','等于','不等于'].includes(c.比较方式),'条件比较非法');
 if(c.比较对象==='本次致命')verify(typeof c.比较值==='boolean','致命条件须布尔值');
 else if(c.比较对象==='伤害来源类别')verify(['主动技能','持续伤害','追击'].includes(c.比较值),'来源条件非法');
 else verify(number(c.比较值,0,c.比较对象.includes('比例')?1:10000),'条件数值异常');
}
function checkLimit(v,allowed=['整场战斗','自身回合周期','整轮','状态存续期']){
 if(v==null)return;
 checkFields(v,['统计周期','最多次数','重置时机']);
 verify(allowed.includes(v.统计周期)&&integer(v.最多次数,1,3),'次数限制必须有真实周期，最多3次');
}
function checkAmount(e,maxRatio=.5,maxFixed=120,extra=[]){
 const k=e.数值来源;verify(['固定数值','攻击','魔攻','自身最大生命','目标最大生命','自身最大魔力','目标最大魔力','自身最大专注值','自身当前生命','本次生命损失',...extra].includes(k),'数值来源不支持');
 if(k==='固定数值')verify(integer(e.数值,1,maxFixed)&&!own(e,'比例')&&!own(e,'威力'),'固定效果数值超限');
 else verify(number(e.比例??e.威力,.001,maxRatio)&&!(own(e,'比例')&&own(e,'威力'))&&!own(e,'数值'),'效果比例超限');
}
function validateStatus(t,ctx,depth){
 checkFields(t,['名称','开始时机','计时节点','持续回合','重复施加','结束条件','负面','效果','触发规则','维持消耗']);
 verify(typeof t.名称==='string'&&t.名称.length>0&&t.名称.length<=100,'状态名非法');
 if(!t.名称.startsWith('习技 · '))t.名称=('习技 · '+ctx.skill.名称+' · '+t.名称).slice(0,100);
 verify(t.持续回合===null?ctx.passive&&t.计时节点==='无'&&t.结束条件?.some(x=>x.事件==='战斗结束'):integer(t.持续回合??1,1,3),'状态最长3自身回合，只有普通被动可全场持续');
 verify(['立即','下次自身回合开始'].includes(t.开始时机??'立即')&&['自身回合结束','整轮结束','无'].includes(t.计时节点??'自身回合结束')&&['保持原状','覆盖','取较长剩余时间'].includes(t.重复施加??'取较长剩余时间'),'状态时机、叠加不合法');
 verify(Array.isArray(t.效果)&&t.效果.length<=3&&Array.isArray(t.触发规则??[])&&(t.触发规则??[]).length<=2,'状态效果或触发数量超出限制');
 verify((t.结束条件??[]).every(x=>fields(x,['事件'])&&['战斗结束','次数耗尽','持续回合耗尽','维持资源不足'].includes(x.事件)),'状态结束条件非法');
 if(t.维持消耗){checkFields(t.维持消耗,resources);for(const v of Object.values(t.维持消耗))verify(integer(v,1,20),'维持消耗超限');}
 let score=.2;
 for(const f of t.效果){
  verify(statKinds.has(f.类型)&&f.类型!=='限制生命损失','常驻状态只能是有界属性、控制或反击，锁血须一次触发');
  if(f.类型==='属性修正'){checkFields(f,['类型','属性','计算方式','数值']);verify(stats.includes(f.属性)&&['增加比例','加值'].includes(f.计算方式)&&f.数值!==0&&number(f.数值,f.计算方式==='加值'?-(ctx.passive?2:8):-(ctx.passive?.12:.5),f.计算方式==='加值'?(ctx.passive?2:8):(ctx.passive?.12:.5)),'属性修正越界');score+=.35;}
  else if(f.类型==='改变伤害'){checkFields(f,['类型','伤害方向','倍率','适用伤害类型','适用来源类别']);verify(['承受','造成'].includes(f.伤害方向??'承受')&&number(f.倍率??1,ctx.passive?.88:.5,ctx.passive?1.12:1.5),'伤害倍率超限');score+=.5;}
  else if(['穿透','闪避','抵抗'].includes(f.类型)){checkFields(f,['类型','比例']);verify(number(f.比例,.01,ctx.passive?.12:.5),'比例超限');score+=.5;}
  else if(f.类型==='反击'){checkFields(f,['类型','时机','比例']);verify(['受击','防御','闪避'].includes(f.时机)&&number(f.比例,.01,ctx.passive?.12:.5),'反击超限');score+=.7;}
  else if(['限制行动','限制移动','限制技能'].includes(f.类型)){verify(!ctx.passive&&t.负面===true&&integer(t.持续回合,1,f.类型==='限制移动'?2:1),'控制时长/目标非法');if(f.类型==='限制行动')verify(fields(f,['类型','限制项目'])&&f.限制项目==='正常行动','行动限制非法');if(f.类型==='限制移动')verify(fields(f,['类型','限制项目'])&&f.限制项目==='主动移动','移动限制非法');if(f.类型==='限制技能')verify(fields(f,['类型','技能标签列表'])&&Array.isArray(f.技能标签列表)&&integer(f.技能标签列表.length,1,3)&&f.技能标签列表.every(x=>['魔法','术式','法术','武技'].includes(x)),'技能限制非法');ctx.control++;score+=.9;}
 }
 for(const r of t.触发规则??[]){
  checkFields(r,['时机','作用对象','执行效果','条件','次数限制','概率']);
  verify(['状态生效','自身回合开始','自身回合结束','生命扣除前','造成伤害后','击败目标后','技能结束'].includes(r.时机),'触发时机未开放');
  verify(['自己','本次目标'].includes(r.作用对象??'自己')&&Array.isArray(r.执行效果)&&integer(r.执行效果.length,1,2),'触发对象或数量非法');
  if(r.概率!==undefined)verify(number(r.概率,.01,1),'概率越界');
  checkCondition(r.条件);checkLimit(r.次数限制);
  for(const f of r.执行效果){
   if(f.类型==='限制生命损失'){
    verify(r.时机==='生命扣除前'&&t.负面!==true&&r.条件?.比较对象==='本次致命'&&r.条件.比较方式==='等于'&&r.条件.比较值===true&&r.次数限制?.最多次数===1&&r.次数限制?.统计周期===(ctx.passive?'整场战斗':'状态存续期')&&fields(f,['类型','至少保留生命'])&&f.至少保留生命===1,'锁血必须一次致命触发并留1 HP');ctx.lock++;score+=1.1;continue;
   }
   verify(['恢复资源','造成伤害','消耗生命','获得护盾','净化负面'].includes(f.类型),'不开放递归触发或召唤套娃');
   if(f.类型==='造成伤害'){
    if(r.时机==='自身回合结束'||r.时机==='自身回合开始'){verify(!ctx.passive&&(r.作用对象??'自己')==='自己'&&f.数值来源==='自身最大生命'&&number(f.比例,.001,.08)&&f.来源类别==='持续伤害','持续伤害按持有者最大HP，最多8%/回合');}
    else verify(r.时机==='造成伤害后'&&r.次数限制?.最多次数===1&&r.次数限制?.统计周期==='自身回合周期'&&f.来源类别==='追击'&&f.作用对象==='本次目标'&&f.数值来源==='攻击'&&number(f.威力,.01,.25),'追击须每自身回合一次且不得递归');
   }
   if(f.类型==='恢复资源'&&r.时机==='造成伤害后')verify(f.数值来源==='本次生命损失'&&f.资源==='生命'&&number(f.比例,.01,.25)&&r.条件?.比较对象==='伤害来源类别'&&r.条件.比较值==='主动技能','被动吸血须按实际主动伤害且比例不超过25%');
   score+=checkNative(f,{...ctx,triggered:true},depth+1)*.65;
  }
 }
 verify(t.效果.length||t.触发规则?.length,'状态不得为空');
 return score;
}
function checkNative(f,ctx,depth=0){
 verify(depth<4&&f&&typeof f==='object'&&nativeKinds.has(f.类型),'效果不在可执行普通技能机制表内：'+String(f?.类型));
 const base=['类型','作用对象'];
 verify(f.作用对象===undefined||['自己','本次目标'].includes(f.作用对象),'普通技能只能影响本人及选定目标');
 const obj=f.作用对象??(ctx.skill.目标==='自己'?'自己':'本次目标');
 const passive=ctx.passive;
 if(passive&&!ctx.triggered)verify(f.类型==='施加状态'&&obj==='自己','普通被动入战仅挂自身状态');
 if(f.类型==='造成伤害'){
  checkFields(f,[...base,'伤害类型','元素','数值来源','威力','比例','数值','段数','失衡增加','吸血比例','穿透','来源类别','无视护盾']);
  verify(['物理','魔法','真实'].includes(f.伤害类型)&&integer(f.段数??1,1,3)&&integer(f.失衡增加??0,0,20),'伤害类型或段数异常');
  if(!ctx.triggered){verify(hostileTargets.includes(ctx.skill.目标)&&obj==='本次目标'&&['物理','魔法'].includes(f.伤害类型)&&f.数值来源===(f.伤害类型==='魔法'?'魔攻':'攻击')&&f.威力!==undefined&&f.来源类别===undefined&&f.无视护盾===undefined,'直接攻击须物攻/魔攻，不能绕过护盾或伪造伤害来源');if(f.伤害类型==='魔法')verify((ctx.skill.资源消耗.魔力??0)>=3,'魔法攻击消耗不足');if(f.伤害类型==='物理'&&ctx.skill.射程>1)verify(ctx.skill.requiresWeapon==='弓','远程物理攻击需弓');}
  checkAmount(f,ctx.triggered?1:2,40);
  if(f.穿透!==undefined)verify(number(f.穿透,0,.5),'穿透上限 50%');
  if(f.吸血比例!==undefined)verify(number(f.吸血比例,.01,1),'吸血比例越界');
  const power=(f.威力??f.比例??0)*(f.段数??1);if(!ctx.triggered)ctx.power+=power;
  return power+(f.吸血比例??0)*.45;
 }
 if(f.类型==='恢复资源'||f.类型==='获得护盾'||f.类型==='消耗生命'){
  checkFields(f,[...base,'数值来源','数值','比例','威力','资源','承伤类型','结束条件','至少保留生命']);
  checkAmount(f,passive&&f.数值来源!=='本次生命损失'?.05:.35,passive?5:80);
  if(f.类型==='恢复资源'){verify(resources.includes(f.资源),'恢复资源无效');verify(ctx.triggered||obj==='自己'||ctx.skill.目标==='友方单体','治疗只作用友方');if(!ctx.triggered)verify(costValue(ctx.skill.资源消耗)>=3&&ctx.skill.冷却回合>=1,'即时恢复需要资源和冷却');}
  if(f.类型==='消耗生命')verify(obj==='自己'&&(f.至少保留生命??1)===1,'耗血必须自身非致命');
  if(f.类型==='获得护盾'){verify(ctx.triggered||obj==='自己'||ctx.skill.目标==='友方单体','护盾只作用友方');if(!ctx.triggered)verify(costValue(ctx.skill.资源消耗)>=5&&ctx.skill.冷却回合>=1,'即时护盾需要资源和冷却');verify((f.结束条件??[]).every(x=>fields(x,['事件'])&&['战斗结束','护盾耗尽'].includes(x.事件)),'护盾结束条件非法');}
  return .6;
 }
 if(f.类型==='施加状态'){
  checkFields(f,[...base,'状态']);verify(f.状态&&((obj==='自己'&&!f.状态.负面)||(!ctx.passive&&obj==='本次目标'&&(f.状态.负面?hostileTargets.includes(ctx.skill.目标):ctx.skill.目标==='友方单体'))),'状态的阵营目标非法');return validateStatus(f.状态,ctx,depth+1);
 }
 if(f.类型==='净化负面'||f.类型==='驱散增益'){
  checkFields(f,[...base,'数量']);verify(integer(f.数量??1,1,2)&&(f.类型==='净化负面'?(obj==='自己'||ctx.skill.目标==='友方单体'):obj==='本次目标'&&hostileTargets.includes(ctx.skill.目标)),'净化/驱散对象或数量非法');return .7;
 }
 if(f.类型==='移除状态'){checkFields(f,[...base,'状态名称']);verify(obj==='自己'&&['灼烧','流血','中毒','定身','迟缓','致盲','眩晕','沉默'].includes(f.状态名称),'只允许清除明示的自身常见负面');return .5;}
 if(['位移','强制位移'].includes(f.类型)){
  checkFields(f,[...base,'距离','方向','遇阻处理']);verify(integer(f.距离,1,3)&&(f.遇阻处理??'停止')==='停止','位移范围超限');
  if(f.类型==='位移')verify(obj==='自己'&&ctx.skill.目标==='指定位置'&&f.方向==='选定位置','主动突进必须自己选择落点');
  else verify(obj==='本次目标'&&hostileTargets.includes(ctx.skill.目标)&&['靠近作用来源','远离作用来源'].includes(f.方向),'推拉只能作用敌人');return .8;
 }
 if(f.类型==='条件执行'){
  checkFields(f,[...base,'条件','满足时','不满足时']);verify(!ctx.triggered&&depth===0&&Array.isArray(f.满足时)&&integer(f.满足时.length,1,2)&&Array.isArray(f.不满足时??[])&&(f.不满足时??[]).length<=1,'条件分支只支持一层；每分支最多2效果');checkCondition(f.条件);
  return Math.max(f.满足时.reduce((n,x)=>n+checkNative(x,ctx,depth+1),0),(f.不满足时??[]).reduce((n,x)=>n+checkNative(x,ctx,depth+1),0));
 }
 if(f.类型==='召唤'){
  checkFields(f,['类型','召唤兽','持续回合']);verify(!passive&&ctx.skill.目标==='指定位置'&&ctx.skill.用途==='召唤'&&integer(f.持续回合??3,1,3),'召唤必须指定空格、最多3回合');const v=f.召唤兽;checkFields(v,['名称','体型','常态数值','技能']);const n=v.常态数值;
  verify(typeof v.名称==='string'&&v.名称.length<=32&&(v.体型??1)===1&&fields(n,['最大生命','最大魔力','最大专注值','攻击','防御','魔攻','抗性','速度'])&&integer(n.最大生命,1,60)&&integer(n.最大魔力,0,30)&&integer(n.最大专注值,0,50)&&['攻击','防御','魔攻','抗性','速度'].every(x=>integer(n[x],0,20)),'召唤属性超限');
  verify(Array.isArray(v.技能)&&v.技能.length===1,'召唤体仅一种基本招式');const a=v.技能[0];checkFields(a,['id','名称','用途','目标','射程','行动消耗','资源消耗','冷却回合','范围','效果','使用条件','次数限制','标签','误伤友方','动作描述']);verify(a.用途==='攻击'&&a.目标==='敌方单体'&&integer(a.射程,1,3)&&integer(a.行动消耗,1,2)&&fields(a.资源消耗,['魔力','专注值'])&&a.范围?.形状==='单体'&&a.效果?.length===1&&a.效果[0].类型==='造成伤害'&&['物理','魔法'].includes(a.效果[0].伤害类型)&&number(a.效果[0].威力,.1,1)&&a.效果[0].段数===1&&a.效果[0].数值来源===(a.效果[0].伤害类型==='魔法'?'魔攻':'攻击')&&!a.效果[0].吸血比例&&!a.效果[0].穿透&&!a.效果[0].无视护盾&&!(a.使用条件??[]).length&&a.次数限制==null&&a.误伤友方==='否','召唤招式只允许单一低倍率基础攻击');ctx.summon++;return 2;
 }
 return 0;
}
export function verifyGeneratedStudy(s){
 const passive=s.用途==='被动',r=s.资源消耗,k=s.范围,ctx={skill:s,passive,power:0,lock:0,control:0,summon:0};
 verify(JSON.stringify(s).length<=20000&&fields(r,['魔力','专注值','生命','生命比例'])&&integer(r.魔力??0,0,50)&&integer(r.专注值??0,0,50)&&integer(r.生命??0,0,80)&&number(r.生命比例??0,0,.30),'普通技能资源或大小非法');
 verify(!(r.生命>0&&r.生命比例>0),'固定和比例生命代价不能叠加');
 verify(Array.isArray(s.效果)&&integer(s.效果.length,1,4)&&Array.isArray(s.使用条件)&&s.使用条件.length<=2,'普通技能最多4项效果、2项使用条件');s.使用条件.forEach(x=>checkCondition(x));checkLimit(s.次数限制,['整场战斗','自身回合周期','整轮']);
 if(passive)verify(s.目标==='自己'&&s.行动消耗===0&&s.射程===0&&s.冷却回合===0&&costValue(r)===0&&k?.形状==='自身'&&s.次数限制==null&&!s.使用条件.length&&s.效果.length<=2,'普通被动仅入战挂最多2项状态，不直接出手');
 else{
  verify(['攻击','治疗','防护','控制','位移','强化','反击','召唤'].includes(s.用途)&&targetKinds.includes(s.目标)&&integer(s.行动消耗,1,3)&&integer(s.射程,0,5)&&integer(s.冷却回合,0,6),'主动技能目标、AP或冷却非法');
  verify(fields(k,['形状','半径','长度','宽','高','方向','距离','中心','向前偏移','基准'])&&['自身','单体','直线','扇形','方形','周围','区域','位移'].includes(k.形状),'范围类型不受支持');
  if(s.目标==='自己')verify(k.形状==='自身'||k.形状==='周围','自己目标须自身/周围');
  if(['敌方单体','友方单体'].includes(s.目标))verify(k.形状==='单体'&&s.射程>=1,'单体技能范围非法');
  if(k.半径!==undefined)verify(integer(k.半径,1,2),'范围半径最多2格');if(k.长度!==undefined)verify(integer(k.长度,1,3),'直线/扇形长度最多3格');if(k.距离!==undefined)verify(integer(k.距离,1,3),'位移范围最多3格');if(k.宽!==undefined||k.高!==undefined)verify([1,3].includes(k.宽)&&[1,3].includes(k.高),'方形范围最多3×3');
  if(!['自身','单体','位移'].includes(k.形状))verify(s.行动消耗>=2&&s.冷却回合>=1&&costValue(r)>=5,'范围技至少2 AP、5点资源、1轮冷却');
 }
 let score=0;const drain=s.效果.filter(x=>x.类型==='吸血');verify(drain.length<=1,'吸血不能重复');
 for(const f of s.效果){if(f.类型==='吸血'){checkFields(f,['类型','比例']);verify(!passive&&number(f.比例,.01,1)&&s.效果.filter(x=>x.类型==='造成伤害').length===1,'吸血必须附带一次攻击');score+=f.比例*.45;}else score+=checkNative(f,ctx);}
 const cost=costValue(r);
 if(!passive&&(drain.length||s.效果.some(x=>x.吸血比例>0)))verify(s.行动消耗>=2&&cost>=10&&s.冷却回合>=1,'主动吸血至少2 AP、10点代价和1回合冷却');
 if(passive){verify(ctx.lock<=1&&ctx.control===0&&ctx.summon===0&&score<=2.2,'被动机制总量或次数超过限制');}
 else{verify(ctx.power<=2.7&&score<=1.6+.85*(s.行动消耗-1)+(cost>=5?.4:0)+(cost>=10?.6:0)+(cost>=20?.4:0)+(s.冷却回合>=1?.35:0)+(r.生命||r.生命比例?.6:0),'主动效果与成本不匹配');verify(ctx.lock<=1&&ctx.control<=1&&ctx.summon<=1,'每招最多一种强力控制/锁血/召唤');if(ctx.lock||ctx.control||ctx.summon)verify(s.行动消耗>=2&&cost>=8&&s.冷却回合>=2,'强力机制需要至少2 AP、8点资源及2回合冷却');}
 return s;
}


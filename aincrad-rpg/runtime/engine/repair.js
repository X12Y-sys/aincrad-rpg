import { normalizeAincradWire } from './aincrad-wire.js';
import { BATTLEFIELD_SIZE } from './battlefield-size.js';
/* Full tolerant parser + deep field widener extracted from the supplied runtime module 17. */
const SourceRepair = (()=>{
// 自动修复：模型写的区块常有小毛病（全角标点、结尾逗号、缺括号、字段写错名），界面尽量自己修好再接收，不让一处笔误挡住整场战斗。

const 结构符={'｛':'{','｝':'}','［':'[','］':']','：':':','，':',','、':','};
const 开引号=new Set(['"','“','”','「','『','＂','\'','‘','’']);
const 配对={'“':'”','「':'」','『':'』','‘':'’'};
const 空白=c=>c===' '||c==='\n'||c==='\r'||c==='\t'||c==='　';

/** 逐字重写成合法 JSON：统一引号与标点，去注释和多余逗号，转义串内换行，给裸键、裸值加引号，补上没闭合的串和括号。 */
function 重写(t){
 let 出='',i=0;const 栈=[];
 const 下一个有效=j=>{while(j<t.length&&空白(t[j]))j++;return t[j];};
 const 去尾逗号=()=>{出=出.replace(/,\s*$/,'');};
 while(i<t.length){
  const c=t[i];
  if(空白(c)){i++;continue;}
  if(c==='/'&&t[i+1]==='/'){while(i<t.length&&t[i]!=='\n')i++;continue;}
  if(c==='/'&&t[i+1]==='*'){const e=t.indexOf('*/',i+2);i=e<0?t.length:e+2;continue;}
  const 符=结构符[c]||c;
  // 平台的文风过滤会吃掉两个串之间的逗号（"a","b" 变成 "a""b"），值和值贴着时补回来
  const 补逗号=()=>{if(/["}\]\w\u4e00-\u9fff]$/.test(出)&&!/:$/.test(出))出+=',';};
  if(符==='{'||符==='['){补逗号();栈.push(符==='{'?'}':']');出+=符;i++;continue;}
  if(符==='}'||符===']'){去尾逗号();if(栈.includes(符)){while(栈.length&&栈.at(-1)!==符)出+=栈.pop();栈.pop();出+=符;}i++;continue;}
  if(符===':'||符===','){if(符===','&&/[,{[]\s*$/.test(出)){i++;continue;}出+=符;i++;continue;}
  if(开引号.has(c)){
   补逗号();
   const 收=配对[c]||c;let 串='';i++;
   for(;i<t.length;i++){
    const d=t[i];
    if(d==='\\'&&i+1<t.length){串+=d+t[i+1];i++;continue;}
    if(d===收||(c==='“'&&d==='"')||(c==='”'&&d==='”')){
     const 后=下一个有效(i+1);
     // "a""b" 是两个串中间丢了逗号；"…"你好"", 是内引号收尾，第二个引号后面紧跟结构符
     const 连引=d==='"'&&后==='"'&&!(()=>{let j=i+1;while(j<t.length&&空白(t[j]))j++;const 再=下一个有效(j+1);return 再===undefined||':,}]：，｝］'.includes(再);})();
     if(后===undefined||':,}]：，｝］'.includes(后)||连引){i++;break;}
     串+=d==='"'?'\\"':d;continue;
    }
    if(d==='"'){串+='\\"';continue;}
    if(d==='\n'){串+='\\n';continue;}
    if(d==='\r')continue;
    if(d==='\t'){串+='\\t';continue;}
    串+=d;
   }
   出+='"'+串+'"';continue;
  }
  let 词='';
  while(i<t.length&&!空白(t[i])&&!':,}]：，｝］{[｛［'.includes(t[i]))词+=t[i++];
  if(!词){i++;continue;}
  if(/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(词)||词==='true'||词==='false'||词==='null')出+=词;
  else 出+=JSON.stringify(词);
 }
 去尾逗号();
 while(栈.length)出+=栈.pop();
 return 出;
}

/** 模型写的 JSON → 对象。先按标准解析，失败才修；连对象的影子都没有时才抛错。 */
function 修复JSON(文本){
 let t=String(文本??'').trim().replace(/^```[a-zA-Z]*\s*/,'').replace(/\s*```$/,'').trim();
 try{return JSON.parse(t);}catch{/* 往下修 */}
 const 起=t.search(/[{［｛[]/);
 if(起<0)throw new Error('没有找到数据');
 return JSON.parse(重写(t.slice(起)));
}

const 取=(o,...名)=>{for(const n of 名)if(o?.[n]!==undefined&&o[n]!==null&&o[n]!=='')return o[n];return undefined;};
const 数=(x,默)=>{const n=typeof x==='string'?parseFloat(x):x;return Number.isFinite(n)?n:默;};
const 列=x=>Array.isArray(x)?x:x===undefined||x===null||x===''?[]:[x];

// 模型写的字段值：意思对就认。常见写法认回标准词，认不出的可选项用默认值或去掉，不让一个词毁掉一整招。
const 全都=/^(全部|所有|任意|任何|不限|全|全部来源|全部类型|无限制)$/;
const 词表={
 属性:{别名:{身法:'速度',敏捷:'速度',力量:'攻击',物攻:'攻击',法攻:'魔攻',魔法攻击:'魔攻',魔防:'抗性',法防:'抗性',魔抗:'抗性',生命:'最大生命',生命上限:'最大生命',魔力:'最大魔力',魔力上限:'最大魔力',专注值:'最大专注值',专注值上限:'最大专注值'}},
 计算方式:{值:['增加比例','乘算','加值'],别名:{比例:'增加比例',百分比:'增加比例',增加:'增加比例',倍率:'乘算',乘:'乘算',固定:'加值',固定值:'加值',加算:'加值'},默:'增加比例'},
 叠加类别:{值:['常规属性变化','独立增益','技能代价'],默:'常规属性变化'},
 重复施加:{值:['取较长剩余时间','覆盖','保持原状','叠层'],别名:{刷新:'取较长剩余时间',不叠加:'保持原状',叠加:'叠层'},默:'取较长剩余时间'},
 开始时机:{值:['立即','下次自身回合开始'],默:'立即'},
 计时节点:{值:['自身回合结束','整轮结束','无'],别名:{回合结束:'自身回合结束',每回合结束:'自身回合结束',自身回合:'自身回合结束',整轮:'整轮结束'},默:'自身回合结束'},
 伤害方向:{值:['造成','承受'],别名:{输出:'造成',受到:'承受',受击:'承受'},默:'承受'},
 伤害类型:{值:['物理','魔法','真实'],别名:{术法:'魔法',法术:'魔法',魔:'魔法'},默:'物理'},
 承伤类型:{值:['物理','魔法','真实','全部'],默:'全部'},
 遇阻处理:{值:['停止','撞击'],默:'停止'},
 资源:{别名:{行动力:'行动点',AP:'行动点',血量:'生命',法力:'魔力',怒气:'专注值'}},
 数值来源:{别名:{物攻:'攻击',力量:'攻击',法攻:'魔攻',固定:'固定数值',最大生命:'自身最大生命',生命上限:'自身最大生命',当前生命:'自身当前生命',最大魔力:'自身最大魔力',魔力上限:'自身最大魔力',当前魔力:'自身当前魔力',最大专注值:'自身最大专注值',当前专注值:'自身当前专注值'}},
 时机:{别名:{回合开始:'自身回合开始',回合结束:'自身回合结束',生效时:'状态生效',解除时:'状态解除',受伤后:'生命扣除后',受击后:'生命扣除后',受伤前:'生命扣除前',攻击后:'造成伤害后',命中后:'造成伤害后'}},
 作用对象:{别名:{自身:'自己',目标:'本次目标',敌人:'本次目标',攻击者:'本次攻击者',受击者:'本次受击者',友方全体:'己方全体'}},
 目标:{别名:{自身:'自己',敌方:'敌方单体',敌人:'敌方单体',单体:'敌方单体',友方:'友方单体',全体敌人:'敌方全体',友方全体:'己方全体'}},
};
const 用途值=['攻击','治疗','防护','控制','位移','强化','反击','领域','形态','召唤','被动'],用途别名={防御:'防护',护盾:'防护',防守:'防护',守护:'防护',增益:'强化',辅助:'强化',减益:'控制',输出:'攻击',伤害:'攻击',移动:'位移',恢复:'治疗'};
const 来源类别值=['主动技能','状态追加','持续伤害','场景伤害','额外伤害','追击'];
const 是非字段=new Set(['无视护盾','无视减伤','误伤友方']);
const 数字字段=new Set(['穿透','持续回合','冷却回合','行动消耗','段数','威力','比例','倍率','数值','射程','失衡增加']);
const 读数=(v,k)=>{
 if(typeof v!=='string')return v;
 const m=v.trim().match(/^([+-]?\d+(?:\.\d+)?)\s*(%|回合|格|点)?$/);if(!m)return v;
 return m[2]==='%'?Number(m[1])/100:Number(m[1]);
};
function 放宽值(k,v){
 if(k==='用途'&&typeof v==='string'){const 认=用途别名[v]??v;return 用途值.includes(认)?认:undefined;}
 if(k==='适用来源类别'||k==='来源类别')return typeof v==='string'&&来源类别值.includes(v)?v:undefined;
 if(k==='适用伤害类型'){const 单=x=>全都.test(String(x))||!['物理','魔法','真实'].includes(x)?'全部':x;return Array.isArray(v)?v.map(单):单(v);}
 if(是非字段.has(k))return v===true||v==='是'?'是':v===false||v==='否'?'否':v;
 if(数字字段.has(k))return 读数(v,k);
 const 表=词表[k];if(!表||typeof v!=='string')return v;
 const 认=表.别名?.[v]??v;
 return 表.值&&!表.值.includes(认)?表.默:认;
}
/** 深入技能、状态和效果对象，把能认出来的写法都改成标准词；不改动原对象。 */
function 放宽(x){
 if(Array.isArray(x))return x.map(放宽);
 if(!x||typeof x!=='object')return x;
 const 出={};
 for(const [k,v] of Object.entries(x)){
  const 新=v&&typeof v==='object'&&k!=='适用伤害类型'?放宽(v):放宽值(k,v);
  if(新!==undefined)出[k]=新;
 }
 if(出.穿透>=1&&出.穿透<=100)出.穿透/=100;
 // 数值来源和数字对不上（2026-11-21 示例数据「示例技能」：固定数值写成了威力，整招被判坏）：
 // 固定数值只认「数值」，写成威力或比例就挪过去；其余来源只认威力或比例，写成数值就按大小挪（不到 1 当比例），两样都写了留威力
 if(出.数值来源==='固定数值'&&出.数值===undefined){const n=出.威力??出.比例;if(typeof n==='number'){出.数值=n;delete 出.威力;delete 出.比例;}}
 else if(出.数值来源&&出.数值来源!=='固定数值'){
  if(出.威力===undefined&&出.比例===undefined&&typeof 出.数值==='number'&&出.数值>0){if(出.数值<1)出.比例=出.数值;else 出.威力=出.数值;delete 出.数值;}
  if(出.威力!==undefined&&出.比例!==undefined)delete 出.比例;
 }
 // 比例写成了 20（本意 20%）
 if(出.计算方式==='增加比例'&&Math.abs(出.数值)>=5)出.数值=出.数值/100;
 return 出;
}

/** 目标和范围对不上时按招式的本意对齐：全体目标配了局部范围，效果自己写了作用对象就算对自己放，否则放开到全体。 */
function 对齐目标(s){
 const 形=s.范围?.形状,全=/全体$/.test(s.目标||'');
 if(全&&形&&形!=='全体'){
  const 自带对象=(s.效果||[]).some(e=>e&&e.作用对象&&e.作用对象!=='本次目标');
  return 自带对象?{...s,目标:'自己'}:{...s,范围:{形状:'全体'}};
 }
 if(形==='全体'&&!全)return {...s,目标:/^敌/.test(s.目标||'')?'敌方全体':'己方全体'};
 return s;
}

/** 生命代价的几种写法都认：生命比例 0.08、8、"8%"；写成生命、血量、气血时，带百分号或小于 1 的是比例，1 以上是写死的血量（"消耗10生命"就扣 10 点）。写坏了就不收这一项。 */
function 生命消耗(消){
 const 比=消.生命比例,量=消.生命??消.血量??消.气血,读=x=>typeof x==='string'?{n:Number(x.replace(/[%％\s点]/g,'')),百:/[%％]/.test(x)}:{n:Number(x),百:false};
 if(比!==undefined&&比!==null&&比!==''){let {n,百}=读(比);if(百||n>=1)n/=100;return Number.isFinite(n)&&n>0&&n<1?{生命比例:n}:{};}
 if(量===undefined||量===null||量==='')return {};
 const {n,百}=读(量);if(!Number.isFinite(n)||n<=0)return {};
 if(百)return n<100?{生命比例:n/100}:{};
 return n<1?{生命比例:n}:{生命:Math.round(n)};
}
/** 补齐技能的必填项。没有名字的不算技能，返回 null。 */
function 修技能(原){
 原=normalizeAincradWire(原);
 if(typeof 原==='string')return 原.trim()?原.trim():null;
 if(!原||typeof 原!=='object')return null;
 const s=对齐目标(放宽(原));
 const 名称=取(s,'名称','技能名称','名字');if(!名称)return null;
 const 效果=列(s.效果).filter(e=>e&&typeof e==='object');
 const 消=s.资源消耗&&typeof s.资源消耗==='object'?s.资源消耗:{};
 return {...s,名称:String(名称),动作描述:String(s.动作描述??s.描述??''),用途:({变身:'形态',化身:'形态'})[s.用途]||s.用途||(效果.some(e=>e.类型==='造成伤害')?'攻击':'强化'),
  行动消耗:Math.max(0,Math.min(6,Math.round(数(s.行动消耗,1)))),资源消耗:{魔力:Math.max(0,数(消.魔力,0)),专注值:Math.max(0,数(消.专注值,0)),...生命消耗(消)},
  目标:s.目标||'敌方单体',射程:Math.max(0,Math.round(数(s.射程,1))),范围:s.范围&&typeof s.范围==='object'?s.范围:{形状:'单体'},效果,
  冷却回合:Math.max(0,Math.round(数(s.冷却回合,0))),使用条件:列(s.使用条件),次数限制:s.次数限制??null,标签:列(s.标签),误伤友方:s.误伤友方==='是'?'是':'否',属性标签:列(s.属性标签).map(String),
  // 招里写了打到自己身上的伤害（“切腹”式自伤）：引擎要求作用自身才肯结算，这里替模型补上，免得招能学会、一用就失败
  ...(s.作用自身==='是'||打到自己(效果)||(s.目标==='自己'&&效果.some(e=>e.类型==='造成伤害'))?{作用自身:'是'}:{})};
}
const 打到自己=es=>列(es).some(e=>e&&(e.类型==='造成伤害'&&e.作用对象==='自己'||e.类型==='条件执行'&&(打到自己(e.满足时)||打到自己(e.不满足时))));

/** 状态里有一项写坏了：只去掉那一项，状态的其余效果和触发规则留着。整个状态都救不回来时返回 null。 */
function 救状态(s,e,验){
 const 状=e.状态,试=st=>验({...s,效果:[{...e,状态:st}]});
 if(!状||typeof 状!=='object')return null;
 const 效果=列(状.效果).filter(x=>试({...状,效果:[x],触发规则:[]})),触发规则=列(状.触发规则).filter(r=>试({...状,效果:[],触发规则:[r]}));
 const 新={...状,效果,触发规则};
 return 试(新)?{...e,状态:新}:null;
}
/** 能用的留下：先补齐再过 验；过不了时只去掉真正出错的那一小项；什么效果都不剩才不带这一招。返回 {技能,坏} */
function 筛技能(表,验){
 const 技能=[],坏=[];
 for(const 原 of 列(表)){
  const s=修技能(原);if(!s){坏.push(typeof 原==='string'&&原.trim()?原:'无名招式');continue;}
  if(验(s)){技能.push(s);continue;}
  if(typeof s==='object'){
   const 好效果=s.效果.map(e=>验({...s,效果:[e]})?e:e.类型==='施加状态'?救状态(s,e,验):null).filter(Boolean),改={...s,效果:好效果};
   if(好效果.length&&验(改)){技能.push(改);continue;}
  }
  坏.push(s.名称||String(s));
 }
 return {技能,坏};
}

/** 单位：写成字符串的当成人名，字段名写岔的认回来，阵营照所在名单。 */
function 修单位(u,阵营){
 const x=typeof u==='string'?{出场称呼:u,档案:'人物'}:u&&typeof u==='object'?{...u}:null;
 if(!x)return null;
 const 称呼=取(x,'出场称呼','称呼','名称','名字','显示名称','怪物','敌人','首领','档案ID','id','characterId','enemyId','bossId');if(!称呼)return null;
 x.出场称呼=String(称呼);x.阵营=阵营;
 if(x.位置&&!(Number.isInteger(x.位置.列)&&Number.isInteger(x.位置.行)))delete x.位置;
 if(x.当前资源&&typeof x.当前资源==='object'){const r={};for(const k of ['生命','魔力','专注值']){const n=数(x.当前资源[k]);if(n!==undefined)r[k]=Math.max(0,n);}x.当前资源=r;}else delete x.当前资源;
 if(x.初始状态!==undefined)x.初始状态=放宽(列(x.初始状态));
 if(x.属性标签!==undefined)x.属性标签=列(x.属性标签).flatMap(r=>String(r).split(/[、，,\s]+/)).filter(Boolean);
 if(x.层级!==undefined){const m=String(x.层级).match(/T\s*\d(\.5)?\+?/i);if(m)x.层级=m[0].replace(/\s/g,'').toUpperCase();else delete x.层级;}
 return x;
}
/** 名字重复的单位依次加甲、乙，引擎要求称呼唯一。 */
function 称呼去重(单位,已有=new Set()){
 const 序='甲乙丙丁戊己庚辛壬癸';
 return 单位.map(u=>{let 名=u.出场称呼,i=0;while(已有.has(名))名=u.出场称呼+(序[i++]||i);已有.add(名);return 名===u.出场称呼?u:{...u,物种称呼:u.物种称呼||u.出场称呼,出场称呼:名,显示名称:u.显示名称||名};});
}
/** 开战数据：名单写法不一也认回来。敌方一个都认不出时抛错。 */
function 修开战(d){
 const 全=列(d?.单位).map(raw=>{
  const unit=typeof raw==='string'?{id:raw}:raw;
  if(!unit||unit.阵营)return unit;
  const id=String(unit.档案ID||unit.id||''),name=unit.出场称呼||unit.名称||id;
  const ally=name==='玩家'||['player','character'].includes(unit.档案类型)||/^(?:char|player)-/.test(id);
  return {...unit,阵营:ally?'己方':'敌方'};
 });
 const 己=[...列(取(d,'己方','同伴','友方')),...全.filter(u=>u?.阵营==='己方')].map(u=>修单位(u,'己方')).filter(Boolean);
 const 敌=[...列(取(d,'敌方','敌人','对手')),...全.filter(u=>u?.阵营==='敌方')].map(u=>修单位(u,'敌方')).filter(Boolean);
 if(!敌.length&&!d.生态)throw new Error('开战数据里没有敌方');
 const 已有=new Set();
 return {...d,战斗名称:String(取(d,'战斗名称','遭遇名称')||'当前遭遇'),己方:称呼去重(己,已有),敌方:称呼去重(敌,已有)};
}

const 战况表=['继续','己方胜利','己方失败','己方撤离','停战'];
/** 续战数据：只留认得出的人与合法的数，名字差一点的认回来，战斗名称与轮次以界面为准。 */
function 修续行(d,{战斗名称,轮次,名单=[]}){
 const 认=n=>{n=String(n??'').trim();if(名单.includes(n))return n;return 名单.find(x=>x.includes(n)||n.includes(x))||null;};
 const 已=new Set(),单位=[];
 for(const 原 of 列(d?.单位)){
  if(!原||typeof 原!=='object')continue;
  const 名=认(取(原,'出场称呼','称呼','名称'));if(!名||已.has(名))continue;已.add(名);
  const v={出场称呼:名};
  for(const k of ['生命','魔力','专注值']){const n=数(原[k]);if(n!==undefined)v[k]=Math.max(0,n);}
  const 列数=数(原.位置?.列),行数=数(原.位置?.行);
  if(Number.isFinite(列数)&&Number.isFinite(行数))v.位置={列:Math.round(列数),行:Math.round(行数)};
  if(原.新增状态!==undefined)v.新增状态=列(原.新增状态).map(s=>typeof s==='string'?{名称:s,持续回合:2}:s).filter(s=>s&&typeof s==='object'&&s.名称);
  if(原.移除状态!==undefined)v.移除状态=列(原.移除状态).map(s=>typeof s==='string'?s:s?.名称).filter(Boolean);
  单位.push(v);
 }
 const 新加入=称呼去重(列(d?.新加入).map(u=>修单位(u,u?.阵营==='己方'?'己方':'敌方')).filter(Boolean),new Set(名单));
 return {...d,战斗名称,轮次:Math.max(1,Math.round(数(d?.轮次,轮次))),战况:战况表.includes(d?.战况)?d.战况:'继续',单位,新加入};
}

return {修复JSON,放宽,修技能,筛技能,修单位,修开战,修续行};
})();
const list=x=>Array.isArray(x)?x:x==null||x===''?[]:[x];
const num=(x,d=undefined)=>{const n=typeof x==='string'?parseFloat(x):x;return Number.isFinite(n)?n:d;};
export const repairJSON=input=>normalizeAincradWire(SourceRepair.修复JSON(input));
export const widen=SourceRepair.放宽;
export const sourceRepairSkill=SourceRepair.修技能;
export const sourceFilterSkills=SourceRepair.筛技能;
export const sourceRepairUnit=SourceRepair.修单位;
export const sourceRepairStart=SourceRepair.修开战;
export const sourceRepairContinue=SourceRepair.修续行;
function defaultAttack(name='Basic Strike'){return {名称:name,用途:'攻击',行动消耗:2,资源消耗:{魔力:0,专注值:0},目标:'敌方单体',射程:1,范围:{形状:'单体'},效果:[{类型:'造成伤害',伤害类型:'物理',元素:'无',数值来源:'攻击',威力:1,段数:1,失衡增加:10}],冷却回合:0,使用条件:[],次数限制:null,标签:['basic'],误伤友方:'否'};}
export function widenSkill(raw,warnings=[]){
  if(typeof raw==='string')return raw.trim()?defaultAttack(raw.trim()):null;
  const s=SourceRepair.修技能(raw);if(!s||typeof s!=='object')return null;
  if(!/^(char|passive|skill|ult)-(kikuri|hitori|nijika|ryo|seika|ikuyo|pa-san|eriri|utaha|megumi|izumi|michiru|shizuka|haruno|saki|iroha|yui|komachi|yumiko|yukino|ebina|tomori|soyo|taki|rana|anon|sakiko|mutsumi|mortis|nyamu|uika|umiri|nina|momoka|subaru|tomo|rupa|kirito|klein|agil|diabel|kibaou|heathcliff|keita|tetsuo|sasamaru|ducker|tomoya|iori|hachiman|saika|zaimokuza|hayato|asuna|argo|sachi|lisbeth|silica|mana)-/.test(s.id)&&!['char-oshi-miyako-wind-veil','char-oshi-miyako-risk-rebalance','char-oshi-miyako-tailwind-shift','char-oshi-frill-mark-step','char-oshi-frill-calm-stance'].includes(s.id)&&!['kana-active-02', 'kana-active-05', 'kana-active-08', 'oshi-aqua-tactical-order', 'oshi-aqua-basic-care', 'oshi-aqua-symptomatic-care', 'oshi-aqua-emergency-care', 'oshi-ruby-star-step', 'char-akane-behavior-rehearsal', 'char-akane-improvisation', 'char-akane-dual-role', 'char-akane-empathic-sketch', 'char-akane-self-interpretation','char-akane-psychological-sketch','char-oshi-ai-encore','char-oshi-ai-true-love','char-oshi-ai-false-love'].includes(s.id)&&s.id!=='kana-stage-switch'&&!/^char-oshi-mem-(viral-spread|sustain|reverse-edit|pin-trend|tempo-control|all-trending)$/.test(s.id)&&(!Array.isArray(s.效果)||!s.效果.length)){warnings.push(`Skill ${s.名称} has no valid effects; replaced with a basic damage effect.`);s.效果=defaultAttack(s.名称).效果;}
  s.范围=s.范围&&typeof s.范围==='object'?s.范围:{形状:'单体'};s.范围.形状=s.范围.形状||'单体';
  return s;
}
export function widenUnit(raw,side='敌方',warnings=[]){
  const u=SourceRepair.修单位(raw,side);if(!u)return null;
  // Battle text cannot grant permanent character artifacts or carry an old
  // combat-only inheritance into a new unit. Host variables / continuation own these fields.
  for(const key of ['characterArtifactUnlocks','character_artifact_unlocks','akaneAnalysis','akaneSkillHistory','akaneEnactDefinition'])delete u[key];
  if(u.体型!==undefined)u.体型=Number(u.体型)===2?2:1;
  // Missing tier and size are filled by the archive in UnitBuilder.
  if(u.位置){u.位置={列:Math.max(1,Math.round(num(u.位置.列,1))),行:Math.max(1,Math.round(num(u.位置.行,1)))};}
  if(u.技能!==undefined)u.技能=list(u.技能).map(x=>widenSkill(x,warnings)).filter(Boolean);
  if(u.初始状态!==undefined)u.初始状态=list(u.初始状态);
  return u;
}
export function repairBattlePayload(input,kind='start',context={}){
  const warnings=[];const raw=typeof input==='string'?repairJSON(input):normalizeAincradWire(structuredClone(input||{}));const data=SourceRepair.放宽(raw);
  if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Battle payload must be a JSON object');
  if(kind==='continue'){
    const names=context.names||[];const fixed=SourceRepair.修续行(data,{战斗名称:context.battleName||data.战斗名称||'',轮次:context.round||data.轮次||1,名单:names});
    fixed.单位=list(fixed.单位).map(u=>{const v={...u};if(v.位置)v.位置={列:Math.max(1,Math.round(num(v.位置.列,1))),行:Math.max(1,Math.round(num(v.位置.行,1)))};return v;});
    return {data:fixed,warnings};
  }
  const fixed=SourceRepair.修开战(data);
  const map=fixed.地图||{};fixed.地图={...map,...BATTLEFIELD_SIZE};
  const units=[...list(fixed.己方).map(x=>widenUnit(x,'己方',warnings)),...list(fixed.敌方).map(x=>widenUnit(x,'敌方',warnings))].filter(Boolean);
  if(!units.some(x=>x.阵营==='敌方')&&!fixed.生态)throw new Error('Battle payload has no valid enemy unit');
  fixed.单位=units;return {data:fixed,warnings};
}
export function repairSkillList(skills,validator=null){
  const warnings=[];const normalized=list(skills).map(x=>widenSkill(x,warnings)).filter(Boolean);
  if(!validator)return {skills:normalized,warnings};
  const result=SourceRepair.筛技能(normalized,validator);return {skills:result.技能,warnings:[...warnings,...result.坏.map(x=>`Dropped invalid skill: ${x}`)]};
}
export default {repairJSON,widen,widenSkill,widenUnit,repairBattlePayload,repairSkillList};

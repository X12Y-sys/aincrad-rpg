import * as Loadout from './loadout.js';
import { compileGeneratedMechanics } from './skill-mechanisms.js';
import { repairSkillList } from './repair.js';
import {sevenRules} from './seven.js'
import {bandRules} from './bocchi.js'
import {saekanoRules} from './saekano.js'
import {oregairuRules} from './oregairu.js'
import {expansion31Rules} from './expansion31.js'
const actingAs=(u,id)=>u?.档案ID===id||!!(u?.akaneAnalysis?.active&&u.akaneAnalysis.role===id)
const MI='char-oshi-miyako',FR='char-oshi-frill'
function criticalStats(u,acc,rate=0,bonus=0){
 rate+=u.常态数值?.critRateBonus||0;bonus+=u.常态数值?.critDamageBonus||0
 const edge=actingAs(u,FR)
 for(const a of u.状态||[])if(a.生效){
   rate+=a.暴击率修正||0;bonus+=a.暴击伤害修正||0
   for(const e of a.效果||[]){
     if(e.属性==='暴击率')rate+=e.数值||0
     if(e.属性==='暴击伤害')bonus+=e.数值||0
   }
 }
 const raw=.05+(acc||0)*.0035+rate+(edge?(u.edgePlus?.2:.15)+(u.sharp?.2:0):0)
 return {暴击率:Math.min(1,Math.max(0,raw)),暴击伤害:Math.min(2.2,1.35+(acc||0)*.0035)+bonus+(edge?(u.edgePlus?.25:.15)+Math.max(0,raw-1)*.5:0)}
}
const actorFields={
 [MI]:['domain','windPlus','windBond','windLove'],
 [FR]:['opening','markTurns','edgePlus','keen','calm','sharp','kills','slideRound'],
 'char-oshi-mem':['memLedger','memBreakout','memTempo','memTurn'],
 'char-oshi-ruby':['starlight100','starSteps','starAttacked','afterglow','stageMove','stepDodge','rubyGrowth'],
 'char-oshi-aqua':['plans','aquaGrowth','planEntry','planRound','crisisRound','interveneRound'],
 'char-oshi-kana':['leading','follow','chain','realAttacks','kanaGrowth','kanaRange','kanaRangeRound','kanaSupport','supportRound','stageActed','stageSwitchRound','tearTarget'],
 'char-oshi-ai':['stageStars','topFan','everlasting']
}
function saveAct(u){
 const a=u.akaneAnalysis
 if(!a?.active||!actorFields[a.role])return
 const ledger=(u.actingLedger??={})[a.role]={}
 for(const k of actorFields[a.role]){
   if(Object.hasOwn(u,k))ledger[k]=structuredClone(u[k])
   delete u[k]
 }
}
function restoreAct(u,a,round){
 const saved=u.actingLedger?.[a.role]
 if(saved)Object.assign(u,structuredClone(saved))
 else if(a.role==='char-oshi-aqua')Object.assign(u,{plans:1,planEntry:true,planRound:round})
 else if(a.role==='char-oshi-ruby')Object.assign(u,{starlight100:0,starSteps:0})
 for(const key of ['memBreakout','everlasting','kanaGrowth','rubyGrowth','aquaGrowth'])
   if(actorFields[a.role]?.includes(key))u[key]=a.growth?.[key]===true
}
const cleanseable=a=>a.生效&&a.可解除!==false&&a.可净化!==false&&!a.memMark&&!/黑星|精神崩溃|濒死|失衡/.test(a.名称)&&!['被动','形态','领域'].includes(a.来源用途)&&(a.负面===true||a.效果?.some(e=>delta(e)<0))
const badCount=t=>new Set([...t.状态.filter(a=>a.生效&&(a.负面===true||a.效果.some(e=>delta(e)<0))).map(a=>a.id||a.名称),...['tacticalGap','illusion','hesitation','slowNext'].filter(k=>t[k]),...(Object.values(t.insight||{}).some(Boolean)?['看穿']:[])]).size
const fixedStar=(u,n)=>gainStar(u,n,100)
const familyActive=(f,u)=>['char-oshi-ai','char-oshi-aqua','char-oshi-ruby'].every(id=>f.单位.some(t=>t.阵营===u.阵营&&actingAs(t,id)&&!t.濒死&&!t.永久死亡&&t.当前资源.生命>0&&t.召唤兽!=='是'))
// 由战斗界面注册，预测副本不会继承回调。
const reactionPorts=new WeakMap()
export function configureProtection(engine,rule,choose){
 if(rule==null){reactionPorts.delete(engine);return}
 if(!['专注值','魔力','行动点','危机预案'].includes(rule.resource)||!Number.isSafeInteger(rule.cost)||rule.cost<=0||typeof choose!=='function')throw Error('保护支付配置无效')
 reactionPorts.set(engine,{...rule,choose})
}
export function connectProtection(engine,rule){
 configureProtection(engine,rule,()=>false)
}
const rubyUnit=u=>actingAs(u,'char-oshi-ruby')
const starTier=u=>rubyUnit(u)?(u.afterglow>u._回合?4:Math.min(4,Math.floor((u.starlight100||0)/2500))):0
function starRate(u){
 const focus=u.当前资源.专注值/Math.max(1,u.常态数值.最大专注值)
 return 100+(focus>=.9?30:focus>=.6?20:focus>=.3?10:0)+([0,20,35,50][u.fanStage]||0)
}
function gainStar(u,base,rate=starRate(u)){
 u.starlight100=Math.min(u.rubyGrowth?30000:20000,(u.starlight100||0)+base*rate)
}
// 数值永远从状态原值派生。方向按持有者收益判断。
const memIds=['full-cheer','prank','viral-spread','sustain','reverse-edit','pin-trend','tempo-control','all-trending']
const memIndex=s=>memIds.findIndex(id=>'char-oshi-mem-'+id===s?.id)+1
function delta(e) {
 if(e.叠加类别 && e.叠加类别!=='常规属性变化'||e.伤害乘区&&e.伤害乘区!=='加算区')return 0
 if(e.类型==='属性修正'&&!['攻击','魔攻','防御','抗性','速度','命中','闪避','暴击率','暴击伤害'].includes(e.属性))return 0
 if(e.类型==='属性修正')return e.数值-(e.计算方式==='乘算'?1:0)
 if(e.类型==='改变伤害')return ((e.倍率??1)-1)*(e.伤害方向==='造成'?1:-1)
 if(e.类型==='获得护盾')return Math.max(0,e.比例??e.数值??1)
 if(e.类型==='恢复资源'&&e.资源==='生命')return Math.max(0,e.比例??e.数值??1)
 if(e.类型==='造成伤害')return -Math.max(0,e.比例??e.威力??e.数值??1)
 return ['穿透','抵抗','闪避'].includes(e.类型)?e.比例:0
}
const memEffects=a=>[...(a?.效果||[]),...(a?.触发规则||[]).flatMap(r=>r.执行效果||[])];
function scaleEffect(e,f) {
 if(!delta(e))return e
 if(e.类型==='改变伤害')return {...e,倍率:1+(e.倍率-1)*f}
 if(['获得护盾','恢复资源','造成伤害'].includes(e.类型))return {...e,...(e.比例!=null?{比例:e.比例*f}:{}),...(e.数值!=null?{数值:e.数值*f}:{}),...(e.威力!=null?{威力:e.威力*f}:{})}
 if(e.类型!=='属性修正')return {...e,比例:e.比例*f}
 const base=e.计算方式==='乘算'?1:0
 return {...e,数值:base+(e.数值-base)*f}
}
function markedEffect(u,e){
 if(e.amplifiable===false)return e
 const name=delta(e)>0?'应援':'捣乱'
 return u.状态.some(s=>s.生效&&s.memMark&&s.名称===name)?scaleEffect(e,1.3):e
}
import { normalizeAincradWire } from './aincrad-wire.js';
import { BATTLEFIELD_SIZE, isBattlefieldSize } from './battlefield-size.js';
import { UnitBuilder, weightedSpecies } from './unit-builder.js';
import { MENTAL_STATUS_DEFINITIONS } from './mental-statuses.js';
import { mimickedStats, syncAliases, isAkane, immersed, ratio, analyzeId, enactId, enactSkill, skillHistoryKey } from './akane.js';
const deterministicMentalRoll = value => { let hash = 2166136261; for (const char of String(value)) { hash ^= char.codePointAt(0); hash = Math.imul(hash, 16777619) >>> 0; } return hash / 4294967296; };
/*
 * Generic RPG combat core.
 * Source-derived from the uploaded v0.4.43 runtime's pure combat modules (2–10).
 * Character/world dictionaries, art paths and card-specific branches are intentionally excluded.
 * Generic terminology substitutions: original special-element terminology is represented as
 * “侵蚀属性/侵蚀抗性”; the original basic-skill label is now “基础技”.
 */
const 模块2=(()=>{
// 常用状态按名称展开成完整定义。结算和正文里的技能卡共用，这里不依赖引擎其他部分。
function 状态模板(名称) {
  const b = { 名称, 持续回合: 2, 开始时机: '立即', 计时节点: '自身回合结束', 重复施加: '取较长剩余时间', 效果: [], 触发规则: [] };
  const m = /^(攻击|防御|魔攻|抗性|速度)(大幅)?(提高|降低)$/.exec(名称);
  if (m) {
    b.效果.push({ 类型: '属性修正', 属性: m[1], 计算方式: '增加比例', 数值: (m[3] === '提高' ? 1 : -1) * (m[1] === '速度' ? (m[2] ? 0.4 : 0.2) : (m[2] ? 0.75 : 0.5)), 叠加类别: '常规属性变化' });
  } else if (名称 === '眩晕' || 名称 === '失衡') {
    b.效果.push({ 类型: '限制行动', 限制项目: '正常行动' });
    if (名称 === '失衡') { b.持续回合 = 1; b.效果说明 = '架势彻底散了：下回合不能行动。敌方失衡时，贴身的己方单位可以处决。'; }
  }
  else if (名称 === '定身') b.效果.push({ 类型: '限制移动', 限制项目: '主动移动' });
  else if (名称 === '沉默') {
    // 沉默只封一次行动：本人主动做完一件事（出招、防御或移动）就解除，见 _施放 与 _移动；什么都不做，到自己回合结束也解除。
    // 被推开、对手回合里的追加招都不算本人的行动。
    b.持续回合 = 1; b.效果说明 = '施术被打断：下一次行动前不能用施术招，自己做完一件事（出招、防御或移动）就解除。';
    b.效果.push({ 类型: '限制技能', 技能标签列表: ['施术'] });
  }
  else if (名称 === '流血') b.触发规则.push({ 时机: '自身回合结束', 作用对象: '自己', 执行效果: [{ 类型: '造成伤害', 伤害类型: '真实', 数值来源: '自身最大生命', 比例: 0.03, 无视护盾: '是' }] });
  else if (['减伤', '易伤', '防御架势', '集中', '致盲'].includes(名称)) {
    b.效果.push({ 类型: '改变伤害', 倍率: { 减伤: 0.75, 易伤: 1.25, 防御架势: 0.75, 集中: 1.5, 致盲: 0.5 }[名称], 加值: 0, 适用伤害类型: '全部', 伤害方向: ['集中', '致盲'].includes(名称) ? '造成' : '承受', 伤害乘区: ['减伤', '易伤', '防御架势'].includes(名称) ? '乘区' : '加算区', ...(名称 === '防御架势' ? { 适用来源类别: '主动技能' } : {}) });
    if (名称 === '防御架势') {
      b.持续回合 = null; b.计时节点 = '无'; b.结束条件 = [{ 事件: '主动解除' }];
      b.触发规则.push({ 时机: '自身回合开始', 作用对象: '自己', 执行效果: [{ 类型: '移除状态', 状态名称: 名称 }] });
    }
    // 集中与致盲出招造成伤害后消耗（见 _施放）；一直不出手也会到期，默认 2 个自身回合。
    if (名称 === '集中') b.效果说明 = '下一次出招伤害提高五成。';
    if (名称 === '致盲') b.效果说明 = '下一次出招伤害减半。';
  } else return null;
  return b;
}

return {状态模板};
})();


const 模块3=(()=>{
const {状态模板}=模块2;
// 纯内存结算；所有公开快照与事件均为独立的 JSON 数据。
const 复制 = x => structuredClone(x);
const 要求 = (ok, msg) => { if (!ok) throw new Error(msg); };
const 数字 = (x, 名, min = 0, 整数 = false) => 要求(Number.isFinite(x) && x >= min && (!整数 || Number.isInteger(x)), `${名}必须是${整数 ? '整数' : '有限数字'}且不小于${min}`);
const 枚举 = (x, list, 名) => 要求(list.includes(x), `不支持的${名}：${String(x)}`);
const 文本 = (x, 名) => 要求(typeof x === 'string' && x.trim().length > 0, `${名}必须是非空文字`);
const 数组 = (x, 名) => 要求(Array.isArray(x), `${名}必须是数组`);
const 距离 = (a, b) => Math.abs(a.列 - b.列) + Math.abs(a.行 - b.行);
const 格键 = p => `${p.列},${p.行}`;
const 同格 = (a, b) => a.列 === b.列 && a.行 === b.行;
const 在场 = u => !!u && !u.退场 && !u.永久死亡 && !u.permanentDeath;
const 濒死 = u => !!u && 在场(u) && (u.濒死 === true || u.downed === true || (u.状态 || []).some(s => s?.名称 === '濒死'));
const 存活 = u => 在场(u) && !濒死(u) && Number(u.当前资源?.生命) > 0;
const 濒死状态 = (施加者 = '系统') => ({ 名称: '濒死', 施加者, 层数: 1, 最大层数: 1, 持续回合: null, 剩余回合: null, 计时节点: '无', 生效: true, 效果: [{ 类型: '限制行动', 限制项目: '正常行动' }], 触发规则: [], 结束条件: [{ 事件: '主动解除' }], 记录值: {}, _次数: {}, _技能序号: 0, _施加回合: 0, _末尾刷新: null, 说明: 'HP归零后的濒死状态；有效HP治疗恢复至正数即可脱离，独立再次受伤永久死亡。' });
/** 体型：首领占 2×2，位置记左上格；其余单位占 1 格。距离、射程与命中都按单位占的全部格子计算。 */
const 体型 = u => u?.体型 === 2 ? 2 : 1;
const 占格 = (u, p = u.位置) => 体型(u) === 2 ? [{ 列: p.列, 行: p.行 }, { 列: p.列 + 1, 行: p.行 }, { 列: p.列, 行: p.行 + 1 }, { 列: p.列 + 1, 行: p.行 + 1 }] : [{ 列: p.列, 行: p.行 }];
const 占有 = (u, q, p = u.位置) => 体型(u) === 1 ? 同格(p, q) : 占格(u, p).some(c => 同格(c, q));
const 占格键 = (u, p = u.位置) => 体型(u) === 1 ? [格键(p)] : 占格(u, p).map(格键);
const 点距 = (q, u, p = u.位置) => 体型(u) === 1 ? 距离(q, p) : Math.min(...占格(u, p).map(c => 距离(q, c)));
const 单位距 = (a, b, pa = a.位置, pb = b.位置) => 体型(a) === 1 ? 点距(pa, b, pb) : Math.min(...占格(a, pa).map(c => 点距(c, b, pb)));
const 重叠 = (a, b, pa = a.位置, pb = b.位置) => 体型(a) === 1 ? 占有(b, pa, pb) : 占格(a, pa).some(c => 占有(b, c, pb));
/** 棋盘：艾恩葛朗特所有楼层统一使用8×8网格。 */
const 默认地图 = BATTLEFIELD_SIZE;
const 合法地图 = isBattlefieldSize;
const 界内 = (u, p, 图 = 默认地图) => { const n = 体型(u) - 1; return p.列 >= 1 && p.列 <= 图.列 - n && p.行 >= 1 && p.行 <= 图.行 - n; };
/** 全场：周围、区域写半径 8 及以上的，原意是铺满整个战场（5×5 的对角是 8），7×7 上也照全场算。 */
const 全场半径 = 8;
const 实际半径 = r => (r ?? 1) >= 全场半径 ? Infinity : (r ?? 1);
/** 单位离某点最近的占格：大体型单位的朝向、直线与扇形从这一格起算。 */
const 原点 = (u, q) => 体型(u) === 1 ? u.位置 : 占格(u).reduce((m, c) => 距离(c, q) < 距离(m, q) ? c : m);
const 是队友 = u => u.阵营 === '己方';
const 指令表 = ['攻击', '防御', '均衡'];
const 属性表 = ['最大生命', '最大魔力', '最大专注值', '攻击', '防御', '魔攻', '抗性', '速度'];
const 资源表 = ['生命', '魔力', '专注值', '行动点'];
const 时机表 = ['状态生效', '状态解除', '自身回合开始', '自身回合结束', '整轮开始', '整轮结束', '技能开始', '攻击包开始', '技能结束', '伤害计算前', '生命扣除前', '生命扣除后', '友方生命扣除后', '造成伤害后', '恢复资源后', '移动完成后', '击败目标后'];
const 周期表 = { 自身回合周期: '自身回合开始', 整轮: '整轮开始', 整场战斗: '战斗开始', 状态存续期: '状态生效', 本次技能: '技能开始' };
const 对象表 = ['自己', '施加者', '本次目标', '本次攻击者', '本次受击者', '己方全体', '敌方全体', '范围内友方', '范围内敌方', '记录对象', '指定单位'];
const 来源表 = ['固定数值', '攻击', '魔攻', '自身当前生命', '自身最大生命', '自身当前魔力', '自身最大魔力', '自身当前专注值', '自身最大专注值', '目标当前生命', '目标最大生命', '目标当前魔力', '目标最大魔力', '本次生命损失', '本次护盾损失', '本次伤害', '本次将损失的生命', '本次恢复量', '记录数值', '本次生命损失百分比'];
const 比较表 = ['自身生命比例', '自身魔力比例', '自身专注值比例', '自身状态名称', '自身状态层数', '自身形态名称', '本次目标生命比例', '本次目标的状态名称', '本次目标的状态层数', '本次目标距离', '本次生命损失', '本次护盾损失', '本次将损失的生命', '本次恢复量', '本次移动距离', '伤害类型', '伤害元素', '伤害来源类别', '本次技能名称', '本次技能标签', '当前轮次', '记录数值', '本次致命', '自身行动点', '本次生命损失百分比', '自身护盾', '本次攻击者距离', '自身召唤兽在场', '本次目标本轮已行动'];
const 常驻类型 = ['属性修正', '改变伤害', '改变伤害类型', '限制生命损失', '限制行动', '限制移动', '限制技能', '开放技能', '切换形态', '穿透', '抵抗', '侵蚀抗性', '效果抵抗', '闪避', '四维加成', '反击', '架势', '失衡增加', '召唤延长', '控制延长'];
/** 按行动点放大威力（用户定）：主动出招的攻击招，2 点 ×1.4、3 点 ×1.8，每多 1 点再 +0.4；1 点和 0 点不变；普通武器攻击是基本功，不放大。招式数据里写的是原始威力，结算与 AI 估算时乘上。
 *  显示工具.mjs 里有同样的一份（世界图的规则包只收 数值.mjs 与显示工具，不能从引擎导入）。 */
const 行动点威力倍率 = s => { if(s?.手动倍率)return 1; if(/^(char|basic|skill|ult)-(kikuri|nijika|ryo|ikuyo|seika|pa-san|hitori)-/.test(s?.id))return 1; const ap = Math.max(0, Number(s?.基础威力评级AP ?? s?.行动消耗) || 0); return ap <= 1 || s?.名称 === '普通武器攻击' ? 1 : 1 + 0.4 * (ap - 1); };
/** 伤害保底（用户定 35%）：按攻击、魔攻算的伤害，减去防御或抗性后至少留下攻击、魔攻的这一成，越阶打高防御、高魔抗的对手不至于打不动。 */
const 保底伤害 = 0.35;
/** 闪避：总闪避率封顶五成；范围招（非单体）的闪避率再减半。 */
const 闪避上限 = 0.5;
const 四维名 = ['力量', '灵巧', '敏捷', '体质', '智力', '意志'];
/** 不在常态数值里、按比例相加的几项：闪避、抵抗、穿透。四维加成可以加到这几项上。 */
const 比例项 = ['闪避', '抵抗', '穿透', '失衡增加'];
/** 四维加成：属性 += 自身这项四维 × 比例（加值，不是乘法）。单条上限：常态数值那几项不超过该项常态原值的一半，闪避、抵抗、穿透不超过 0.2。 */
const 四维加成上限 = { 数值: 0.5, 比例: 0.2 };
/** 一条四维加成实际加多少：四维 × 比例，夹在单条上限内。原值是这一项的常态原值（闪避、抵抗、穿透不用）。 */
const 四维加成值 = (四维值, e, 原值 = 0) => {
  const n = Math.max(0, Number(四维值) || 0) * (Number(e.比例) || 0);
  return 比例项.includes(e.属性) ? Math.min(四维加成上限.比例, n) : Math.min(Math.max(0, Number(原值) || 0) * 四维加成上限.数值, n);
};
/** 伤害的来源类别：额外伤害随主伤害一并落下，追击是另起的一击；两者都不再触发「造成伤害后」的额外伤害与追击。 */
const 用途表 = ['攻击', '治疗', '防护', '控制', '位移', '强化', '反击', '领域', '形态', '召唤', '被动'];
const 来源类别表 = ['主动技能', '状态追加', '持续伤害', '场景伤害', '额外伤害', '追击'];
const 效果表 = [...常驻类型, '分析', '演绎', '处决', '造成伤害', '恢复资源', '消耗生命', '净化负面', '获得护盾', '施加状态', '移除状态', '驱散增益', '记录数值', '消耗记录值', '消耗护盾', '夺取行动', '记录对象', '条件执行', '位移', '强制位移', '追加行动', '即死', '召唤'];
const 结束表 = ['持续回合耗尽', '次数耗尽', '护盾耗尽', '本次技能结束', '主动解除', '维持资源不足', '战斗结束'];
const 模式表 = { 玩家行动后叙事: '玩家行动后叙事', 逐回合叙事: '玩家行动后叙事', 自动战斗: '自动战斗', 连续战斗: '自动战斗', 整场后叙事: '自动战斗' };
const 规范模式 = x => { 要求(Object.hasOwn(模式表, x), `不支持的叙事模式：${x}`); return 模式表[x]; };
const 阶段表 = ['行动中', '行动结束前', '行动开始前', '整轮结束前', '整轮开始前', '战斗结束前', '战斗结束'];
const 朝向表 = { 上: [0, -1], 下: [0, 1], 左: [-1, 0], 右: [1, 0] };
const 方向名称 = (a, b) => b.列 !== a.列 ? (b.列 > a.列 ? '右' : '左') : (b.行 > a.行 ? '下' : '上');
/** 这一招要付多少生命：按最大生命的比例，至少 1 点；不耗生命返回 0。 */
/** 出招扣的血：生命比例按最大生命算，生命是写死的血量（两样都写时相加）。 */
const 生命代价 = (u, s) => { const r = s.资源消耗?.生命比例, n = s.资源消耗?.生命; return (r ? Math.max(1, Math.ceil((u.当前数值 ?? u.常态数值).最大生命 * r)) : 0) + (n ? Math.round(n) : 0); };
/** 目标写自己、范围铺开的伤害招：打范围里的敌人，自己站在圈心不挨打。 */
const 自身范围伤害 = s => s.目标 === '自己' && !['单体', '自身', '位移'].includes(s.范围.形状) && 含伤害(s.效果);
/** 一个状态有多强，用来比较同名状态：属性和伤害修正看幅度，其余效果和触发规则各算半份。 */
const 状态强度 = s => [...(s.效果 ?? []), ...(s.每层效果 ?? [])].reduce((n, e) => n + (
  e.类型 === '属性修正' ? Math.abs(e.计算方式 === '乘算' ? e.数值 - 1 : e.计算方式 === '加值' ? e.数值 / 100 : e.数值)
  : e.类型 === '改变伤害' ? Math.abs((e.倍率 ?? 1) - 1) + Math.abs(e.加值 ?? 0) / 100
  : e.类型 === '穿透' || e.类型 === '抵抗' || e.类型 === '闪避' || e.类型 === '失衡增加' ? Math.abs(e.比例 ?? 0) : 0.5), 0) + (s.触发规则 ?? []).length * 0.5;
const 含伤害 = es => es.some(e => e.类型 === '造成伤害' || e.类型 === '条件执行' && (含伤害(e.满足时) || 含伤害(e.不满足时)));
const 主轴 = (a, b) => {
  const dx = b.列 - a.列, dy = b.行 - a.行;
  return Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
};
/** 侵蚀属性：带侵蚀属性根的招，或暗属性的伤害。侵蚀属性涉及死亡，越得过侵蚀抗性者的保护，打中别人时剥掉增益。 */
const 是侵蚀属性 = (s, e) => (s?.属性标签 ?? []).includes('侵蚀属性') || e?.元素 === '暗';
/** 能被侵蚀属性剥掉的增益：有时限、不是形态、领域或被动带来的，带正向的属性、伤害修正或护盾。 */
const 是增益 = (u, s) => s.持续回合 != null && 可驱散(u, s);
/** 这几种用途的技能挂上的状态驱散不掉：领域，以及入战自动挂上的被动。 */
const 不可驱散用途 = ['领域', '被动'];
/** 旧存档的状态没记来源用途（正文直接挂的也没有来源技能）：按持有者自己的领域、被动技能的名字或它们挂的状态名来认。 */
const 旧档认来源 = (u, s) => u.技能.some(k => 不可驱散用途.includes(k.用途) && (k.名称 === s.名称 || (k.效果 ?? []).some(e => e.类型 === '施加状态' && e.状态?.名称 === s.名称)));
/** 驱散增益能剥的：带正向的属性、伤害修正或护盾；有时限的和持续到战斗结束的都算，形态、领域和被动带来的不算。 */
const 可驱散 = (u, s) => s.生效 && !形态效果(s) && !不可驱散用途.includes(s.来源用途) && !(s.来源用途 == null && 旧档认来源(u, s))
  && (s.效果 ?? []).some(e => e.类型 === '属性修正' && e.叠加类别 !== '技能代价' && (e.计算方式 === '乘算' ? e.数值 > 1 : e.数值 > 0)
    || e.类型 === '改变伤害' && ((e.伤害方向 ?? '承受') === '造成' ? (e.倍率 ?? 1) > 1 : (e.倍率 ?? 1) < 1) || e.类型 === '获得护盾'
    || e.类型 === '闪避' && (e.比例 ?? 0) > 0 || e.类型 === '四维加成');
const 形态效果 = s => s.效果.find(e => e.类型 === '切换形态');
/** 变身（切换形态且替换技能组：是）期间能用的招：变身开放的招、普通攻击、防御架势、被动；其余原有的招暂时封住。 */
const 变身封招 = (u, s) => { const 形 = u.状态.filter(x => x.生效 !== false).map(形态效果).find(e => e?.替换技能组 === '是'); if (!形 || s.用途 === '被动' || ['普通武器攻击', '防御架势', '处决'].includes(s.名称)) return false; return !(形.开放技能 ?? []).some(x => (typeof x === 'string' ? x : x?.名称) === s.名称); };
const 开放列表 = s => s.效果.flatMap(e => e.类型 === '开放技能' ? e.技能列表 : e.类型 === '切换形态' ? e.开放技能 ?? [] : []);

function 校验次数(x) {
  if (x == null) return;
  枚举(x.统计周期, Object.keys(周期表), '统计周期');
  数字(x.最多次数, '最多次数', 1, true);
  要求(x.重置时机 === undefined || x.重置时机 === 周期表[x.统计周期], '次数限制的重置时机与统计周期不匹配');
}
function 校验条件(x, depth = 0) {
  要求(depth < 24, '条件嵌套过深');
  if (x == null) return;
  要求(typeof x === 'object' && !Array.isArray(x), '条件必须是对象或null');
  if (x.判定 !== undefined) {
    枚举(x.判定, ['全部满足', '任一满足'], '条件判定');
    数组(x.条件组, '条件组');
    x.条件组.forEach(c => 校验条件(c, depth + 1));
  } else {
    if (x.比较对象 !== '自身武器类型') 枚举(x.比较对象, 比较表, '比较对象');   // 招式不再限武器；旧档和模型写的这一条放行，判断时恒真
    枚举(x.比较方式, ['大于', '大于等于', '小于', '小于等于', '等于', '不等于', '包含', '不包含', '开头是'], '比较方式');
    要求(Object.hasOwn(x, '比较值'), '条件缺少比较值');
    if (x.比较对象.includes('层数')) 文本(x.状态名称, '条件状态名称');
    if (x.比较对象 === '记录数值') 文本(x.记录名称, '条件记录名称');
  }
}
const 目标条件 = c => !!c && (c.比较对象?.startsWith('本次目标') || c.条件组?.some(目标条件));
const 目标分支 = effects => effects.some(e => e.类型 === '条件执行' && (目标条件(e.条件) || 目标分支(e.满足时) || 目标分支(e.不满足时)));
/** 范围内友方／范围内敌方：以持有者（默认）或本次目标所在格为中心，半径按曼哈顿距离计。 */
function 校验范围对象(r = {}) {
  要求(r && typeof r === 'object', '范围对象必须是对象');
  数字(r.半径 ?? 1, '范围半径', 0, true);
  枚举(r.中心 ?? '自身位置', ['自身位置', '本次目标位置', '落点'], '范围中心');
}
function 校验结束(xs = []) {
  数组(xs, '结束条件');
  xs.forEach(x => 枚举(x.事件, 结束表, '结束事件'));
}
function 规范状态(raw, depth = 0) {
  要求(depth < 24, '状态/效果嵌套过深');
  if (typeof raw === 'string') raw = { 名称: raw };
  // 旧数据把集中、致盲写成没有回合数；它们现在都有期限，缺回合数时用默认值。
  if (['集中', '致盲'].includes(raw?.名称) && raw.持续回合 == null) { raw = { ...raw }; delete raw.持续回合; }
  要求(raw && typeof raw === 'object' && !Array.isArray(raw), '状态必须是名称或对象');
  文本(raw.名称, '状态名称');
  const 模板 = 状态模板(raw.名称);
  要求(raw.效果 !== undefined || 模板, `未知状态名称：${raw.名称}，请提供完整效果定义`);
  const s = { 持续回合: 1, 开始时机: '立即', 计时节点: '自身回合结束', 重复施加: '取较长剩余时间', 触发规则: [], ...模板, ...复制(raw) };
  // 写了回合数却把计时节点填成无，按最常见的自身回合结束计时。
  if (s.持续回合 !== null && s.计时节点 === '无') s.计时节点 = '自身回合结束';
  if (s.持续回合 !== null) 数字(s.持续回合, '持续回合', 1, true);
  枚举(s.开始时机, ['立即', '下次自身回合开始'], '开始时机');
  枚举(s.计时节点, ['自身回合结束', '整轮结束', '无'], '计时节点');
  枚举(s.重复施加, ['取较长剩余时间', '覆盖', '保持原状', '叠层'], '重复施加');
  if (s.必中 !== undefined) 枚举(s.必中, ['是', '否'], '必中');
  校验结束(s.结束条件);
  if (s.持续回合 === null) 要求(s.计时节点 === '无' && s.结束条件?.length > 0, '事件型状态必须指定计时节点无和结束条件');
  else 要求(s.计时节点 !== '无', '有限时长状态必须指定计时节点');
  if (s.重复施加 === '叠层') {
    数字(s.最大层数, '最大层数', 1, true);
    要求(s.每层效果 !== undefined, '叠层状态必须填写每层效果');
    s.每层效果 = 校验效果(s.每层效果, '常驻', depth + 1);
    要求(s.每层效果.every(e => e.类型 === '属性修正' || e.类型 === '改变伤害'), '每层效果本版仅支持属性修正和改变伤害');
    枚举(s.时长刷新 ?? '取较长剩余时间', ['取较长剩余时间', '沿原时长', '重新计时'], '时长刷新');
  } else 要求(s.每层效果 === undefined, '每层效果仅用于叠层状态');
  s.效果 = 校验效果(s.效果, '常驻', depth + 1);
  要求(s.效果.filter(e => e.类型 === '切换形态').length <= 1, '一个状态只能包含一个切换形态效果');
  数组(s.触发规则, '触发规则');
  s.触发规则 = s.触发规则.map(r => {
    枚举(r.时机, 时机表, '触发时机'); 校验条件(r.条件); 校验次数(r.次数限制);
    // 概率：满足条件后再掷一次（确定性骰子，同一场重放结果一致），掷不中这次不算触发、不扣次数
    if (r.概率 !== undefined) { 数字(r.概率, '触发概率'); 要求(r.概率 > 0 && r.概率 <= 1, '触发概率必须大于 0、不超过 1'); }
    if (r.作用对象 !== undefined) 枚举(r.作用对象, 对象表, '作用对象');
    if (r.作用对象 === '记录对象') 文本(r.记录名称, '记录名称');
    if (r.作用对象 === '指定单位') 文本(r.单位名称, '单位名称');
    if (r.作用对象?.startsWith('范围内')) 校验范围对象(r.范围);
    return { ...r, 执行效果: 校验效果(r.执行效果, r.时机, depth + 1) };
  });
  if (s.维持消耗 !== undefined) {
    要求(s.维持消耗 && typeof s.维持消耗 === 'object' && !Array.isArray(s.维持消耗), '维持消耗必须是对象');
    for (const [k, v] of Object.entries(s.维持消耗)) { 枚举(k, ['生命', '魔力', '专注值'], '维持消耗资源'); 数字(v, '维持消耗数值', 0); }
  }
  if (s.记录 !== undefined) {
    数组(s.记录, '状态记录');
    const seen = new Set();
    for (const r of s.记录) {
      文本(r.名称, '记录名称'); 要求(!seen.has(r.名称), '状态内记录名称重复'); seen.add(r.名称);
      if (r.初始对象 !== undefined) 要求(r.初始对象 === null || typeof r.初始对象 === 'string', '初始对象必须是称呼或null');
      else 数字(r.初始值 ?? 0, '记录初始值');
      if (r.上限 != null) 数字(r.上限, '记录上限');
      枚举(r.清空时机 ?? '状态解除', ['消耗后', '状态解除', '战斗结束'], '清空时机');
    }
  }
  if (s.mentalOutcome !== undefined) {
    枚举(s.mentalOutcome, ['virtue', 'collapse'], '精神状态结果');
    数字(s.baseWeight ?? 1, '精神状态基础权重', 0.01);
    数组(s.倾向标签 ?? [], '精神状态倾向标签'); (s.倾向标签 ?? []).forEach(x => 文本(x, '精神状态倾向标签'));
  }
  if (s.精神参数 !== undefined) {
    要求(s.精神参数 && typeof s.精神参数 === 'object' && !Array.isArray(s.精神参数), '精神参数必须是对象');
    for (const [key, value] of Object.entries(s.精神参数)) {
      if (key === '跨战创伤') 要求(typeof value === 'boolean', '跨战创伤必须是布尔值');
      else 数字(value, `精神参数${key}`, -100);
    }
  }
  return s;
}
function 校验数值来源(e) {
  枚举(e.数值来源, 来源表, '数值来源');
  if (e.数值来源 === '固定数值') 数字(e.数值, '数值');
  else {
    要求(e.比例 !== undefined || e.威力 !== undefined, `${e.类型}的${e.数值来源}缺少比例或威力`);
    要求(!(e.比例 !== undefined && e.威力 !== undefined), '比例与威力只能选择一种，不能同时填写');
    if (e.比例 !== undefined) 数字(e.比例, '比例');
    if (e.威力 !== undefined) 数字(e.威力, '威力');
  }
  if (e.数值来源 === '记录数值') 文本(e.记录名称, '记录名称');
}
function 校验开放列表(xs, depth) {
  数组(xs, '开放技能列表');
  return xs.map(s => {
    if (typeof s === 'string') { 文本(s, '开放技能名称'); return s; }
    return 规范技能(s, depth + 1);
  });
}
function 校验效果(xs, 场景, depth = 0) {
  要求(depth < 24, '效果嵌套过深'); 数组(xs, '效果');
  return xs.map(raw => {
    要求(raw && typeof raw === 'object', '效果必须是对象');
    const e = 复制(raw); 枚举(e.类型, 效果表, '效果类型');
    if (e.作用对象 !== undefined) 枚举(e.作用对象, 对象表, '作用对象');
    if (e.作用对象 === '记录对象') 文本(e.记录名称, '记录名称');
    if (e.作用对象 === '指定单位') 文本(e.单位名称, '单位名称');
    if (场景 === '常驻' && 常驻类型.includes(e.类型)) 要求(e.作用对象 === undefined || e.作用对象 === '自己', '常驻效果仅作用于状态持有者；跨单位增益请分别施加状态');
    if (['造成伤害', '恢复资源', '消耗生命', '获得护盾', '记录数值'].includes(e.类型)) 校验数值来源(e);
    if(e.类型==='消耗生命'){要求(['固定数值','自身最大生命','自身当前生命'].includes(e.数值来源),'生命消耗来源不合法');要求(e.作用对象===undefined||e.作用对象==='自己','生命代价只允许本人承担');要求((e.至少保留生命??1)===1,'生命代价必须保留 1 HP');}
    if(e.类型==='净化负面')要求(Number.isSafeInteger(e.数量??1)&&(e.数量??1)>=1&&(e.数量??1)<=2,'净化数量须为 1–2');
    if (e.类型 === '造成伤害') {
      if(e.吸血比例!==undefined)要求(Number.isFinite(e.吸血比例)&&e.吸血比例>0&&e.吸血比例<=1,'吸血比例必须大于 0 且不超过 1');
      枚举(e.伤害类型, ['物理', '魔法', '真实'], '伤害类型');
      if (e.元素 !== undefined) 文本(e.元素, '元素');
      数字(e.段数 ?? 1, '段数', 1, true); 数字(e.失衡增加 ?? 0, '失衡增加');
      枚举(e.无视护盾 ?? '否', ['是', '否'], '无视护盾'); 枚举(e.无视减伤 ?? '否', ['是', '否'], '无视减伤');
      if (e.穿透 !== undefined) 要求(Number.isFinite(e.穿透) && e.穿透 >= 0 && e.穿透 <= 1, '穿透必须在 0 到 1 之间');
      if (e.来源类别 !== undefined) 枚举(e.来源类别, 来源类别表, '来源类别');
    }
    if (e.类型 === '恢复资源') 枚举(e.资源, 资源表, '恢复资源');
    if (e.类型 === '穿透' || e.类型 === '抵抗' || e.类型 === '闪避' || e.类型 === '失衡增加') 要求(Number.isFinite(e.比例) && Math.abs(e.比例) <= 2, `${e.类型}比例必须是 -2 到 2 之间的数`);
    if (e.类型 === '闪避') 要求(场景 === '常驻', '闪避必须写入状态的效果');
    if (e.类型 === '反击') {
      要求(场景 === '常驻', '反击必须写入状态的效果'); 枚举(e.时机, ['受击', '防御', '闪避'], '反击时机');
      要求(Number.isFinite(e.比例) && e.比例 > 0 && e.比例 <= 5, '反击比例必须在 0 到 5 之间');
    }
    if (e.类型 === '架势') {
      要求(场景 === '常驻', '架势必须写入状态的效果'); 文本(e.系列, '架势系列');
      要求(Number.isFinite(e.增伤 ?? 0) && (e.增伤 ?? 0) > -1 && (e.增伤 ?? 0) <= 5, '架势增伤必须在 -1 到 5 之间');
    }
    // 召唤延长：自己召出的召唤兽多留几个自身回合。控制延长：自己给对手挂的控制多持续几回合，每场限几次。
    if (e.类型 === '召唤延长' || e.类型 === '控制延长') {
      要求(场景 === '常驻', `${e.类型}必须写入状态的效果`); 数字(e.回合, `${e.类型}回合`, 1, true);
      if (e.类型 === '控制延长' && e.每场次数 !== undefined) 数字(e.每场次数, '控制延长每场次数', 1, true);
    }
    if (e.类型 === '四维加成') {
      要求(场景 === '常驻', '四维加成必须写入状态的效果');
      枚举(e.四维, 四维名, '四维加成的四维');
      枚举(e.属性, [...属性表, ...比例项], '四维加成的属性');
      要求(e.每点 === undefined && e.每点比例 === undefined, '四维加成只写比例：属性 += 四维 × 比例');
      数字(e.比例, '四维加成比例'); 要求(e.比例 > 0, '四维加成比例必须大于 0');
      要求(e.比例 <= (比例项.includes(e.属性) ? 0.05 : 100), '四维加成比例过大');
    }
    if (e.类型 === '属性修正') {
      要求(场景 === '常驻', '属性修正必须写入状态的效果，不可作为即时动作');
      枚举(e.属性, [...mimickedStats,'暴击率','暴击伤害'], '属性（本版不派生四维）');
      枚举(e.计算方式, ['增加比例', '乘算', '加值'], '计算方式');
      数字(e.数值, '属性修正数值', e.计算方式 === '乘算' ? 0 : -Number.MAX_VALUE);
      枚举(e.叠加类别 ?? '常规属性变化', ['常规属性变化', '独立增益', '技能代价'], '叠加类别');
    }
    if (e.类型 === '获得护盾') {
      枚举(e.承伤类型 ?? '全部', ['物理', '魔法', '真实', '全部'], '承伤类型'); 校验结束(e.结束条件);
      if (场景 === '技能') 要求(!(e.结束条件 ?? []).some(c => ['持续回合耗尽', '次数耗尽', '主动解除'].includes(c.事件)), '限时或次数护盾必须通过状态承载');
    }
    if (e.类型 === '改变伤害') {
      要求(['常驻', '伤害计算前', '生命扣除前'].includes(场景), '改变伤害仅支持常驻或扣血前触发');
      数字(e.倍率 ?? 1, '伤害倍率'); 数字(e.加值 ?? 0, '伤害加值', -Number.MAX_VALUE);
      const ts = Array.isArray(e.适用伤害类型) ? e.适用伤害类型 : [e.适用伤害类型 ?? '全部'];
      ts.forEach(t => 枚举(t, ['物理', '魔法', '真实', '全部'], '适用伤害类型'));
      枚举(e.伤害方向 ?? '承受', ['造成', '承受'], '伤害方向');
      枚举(e.叠加类别 ?? '常规属性变化', ['常规属性变化', '独立增益', '技能代价'], '叠加类别');
      // 新版统一使用三种伤害区间。旧档的独立增益/技能代价映射到普通乘区，其余默认加算区。
      e.伤害乘区 ??= e.叠加类别 === '独立增益' || e.叠加类别 === '技能代价' ? '乘区' : '加算区';
      枚举(e.伤害乘区, ['加算区', '乘区', '最终伤害乘区'], '伤害乘区');
      if (e.适用来源类别 !== undefined) 枚举(e.适用来源类别, [...来源类别表, '全部'], '适用来源类别');
    }
    if (e.类型 === '改变伤害类型') {
      要求(场景 === '常驻', '改变伤害类型必须写入状态效果');
      枚举(e.转为, ['物理', '魔法', '真实'], '转为的伤害类型');
      if (e.适用来源类别 !== undefined) 枚举(e.适用来源类别, [...来源类别表, '全部'], '适用来源类别');
    }
    if (e.类型 === '限制生命损失') {
      要求(['常驻', '生命扣除前'].includes(场景), '限制生命损失仅支持常驻或生命扣除前触发'); 数字(e.至少保留生命, '至少保留生命');
    }
    if (['限制行动', '限制移动', '限制技能'].includes(e.类型)) 要求(场景 === '常驻', `${e.类型}必须写入状态效果`);
    if (e.类型 === '限制行动') 枚举(e.限制项目, ['正常行动', '反应行动'], '行动限制项目');
    if (e.类型 === '限制移动') 枚举(e.限制项目, ['主动移动', '全部位移'], '移动限制项目');
    if (e.类型 === '限制技能') {
      要求(e.技能名称列表 !== undefined || e.技能标签列表 !== undefined, '限制技能必须指定名称列表或标签列表');
      for (const k of ['技能名称列表', '技能标签列表']) if (e[k] !== undefined) { 数组(e[k], k); e[k].forEach(v => 文本(v, k)); }
    }
    if (['位移', '强制位移'].includes(e.类型)) {
      数字(e.距离, '位移距离', 1, true);
      枚举(e.方向, e.类型 === '位移' ? ['选定位置', '选定方向', '靠近作用来源', '远离作用来源'] : ['选定方向', '靠近作用来源', '远离作用来源'], '位移方向');
      枚举(e.遇阻处理 ?? '停止', ['停止', '撞击'], '遇阻处理');
      if (e.撞击效果 !== undefined) e.撞击效果 = 校验效果(e.撞击效果, 场景 === '常驻' ? '状态生效' : 场景, depth + 1);
    }
    if (e.类型 === '即死') { 数字(e.概率, '即死概率'); 要求(e.概率 <= 1, '即死概率不能超过1'); }
    if (e.类型 === '效果抵抗') {
      要求(场景 === '常驻', '效果抵抗必须写入状态的效果');
      if (e.除外 !== undefined) { 数组(e.除外, '效果抵抗除外'); e.除外.forEach(x => 枚举(x, 效果表, '效果抵抗除外项')); }
    }
    if (e.类型 === '追加行动') {
      文本(e.技能名称, '追加行动技能名称');
      枚举(e.资源支付, ['照常', '免费'], '追加行动资源支付');
      枚举(e.计入行动次数, ['是', '否'], '追加行动计入行动次数');
    }
    if (e.类型 === '召唤') {
      // 召唤兽：在落点召出一个己方单位，钉在原地，持续若干个自身回合；召唤者倒下它就散去。数值由卡内按层级与阶段先算好。
      const v = e.召唤兽; 要求(v && typeof v === 'object' && !Array.isArray(v), '召唤缺少召唤兽');
      文本(v.名称, '召唤兽名称'); 要求([undefined, 1, 2].includes(v.体型), '召唤兽体型只能为1或2');
      要求(v.常态数值 && typeof v.常态数值 === 'object', `召唤兽${v.名称}缺少常态数值`);
      for (const k of 属性表) 数字(v.常态数值[k], `召唤兽${k}`, k === '最大生命' ? 1 : 0);
      数组(v.技能, '召唤兽技能'); 要求(v.技能.length > 0, '召唤兽至少要有一招');
      v.技能 = v.技能.map(x => 规范技能(x, depth + 1)); 要求(new Set(v.技能.map(x => x.名称)).size === v.技能.length, '召唤兽技能名称重复');
      if (v.立绘 !== undefined) 文本(v.立绘, '召唤兽立绘');
      数字(e.持续回合 ?? 4, '召唤持续回合', 1, true);
    }
    if (e.类型 === '开放技能') {
      要求(场景 === '常驻', '开放技能必须写入状态的效果');
      e.技能列表 = 校验开放列表(e.技能列表, depth);
    }
    if (e.类型 === '切换形态') {
      要求(场景 === '常驻', '切换形态必须写入状态的效果');
      文本(e.形态名称, '形态名称');
      e.形态数值修正 = 校验效果(e.形态数值修正, '常驻', depth + 1);
      要求(e.形态数值修正.every(x => x.类型 === '属性修正' && (x.作用对象 === undefined || x.作用对象 === '自己')), '形态数值修正只能包含自身属性修正');
      if (e.开放技能 !== undefined) e.开放技能 = 校验开放列表(e.开放技能, depth);
      if (e.替换技能组 !== undefined) 枚举(e.替换技能组, ['是', '否'], '替换技能组');
      if (e.立绘 !== undefined) 文本(e.立绘, '形态立绘');
    }
    if (e.类型 === '施加状态') {
      e.状态 = 规范状态(e.状态, depth + 1);
      if (e.层数 !== undefined) {
        数字(e.层数, '施加状态层数', 1, true);
        要求(e.状态.重复施加 === '叠层' || e.层数 === 1, '多层施加只支持叠层状态');
      }
    }
    if (e.类型 === '移除状态') { 文本(e.状态名称, '状态名称'); if (e.减层 !== undefined) 数字(e.减层, '减层', 1, true); }
    if (e.类型 === '驱散增益' && e.数量 !== undefined) 数字(e.数量, '驱散数量', 1, true);
    if (['记录数值', '消耗记录值', '记录对象'].includes(e.类型)) 文本(e.记录名称, '记录名称');
    if (e.类型 === '记录数值') { 枚举(e.记录更新 ?? '设为', ['设为', '增加'], '记录更新'); if (e.上限 != null) 数字(e.上限, '记录上限'); }
    if (e.类型 === '消耗记录值') { 枚举(e.消耗方式, ['全部', '固定数量'], '消耗方式'); if (e.消耗方式 === '固定数量') 数字(e.消耗数量, '消耗数量'); }
    // 消耗护盾（2026-11-18，装甲形态专用）：从作用对象身上的护盾里扣掉固定数量，扣光了按护盾耗尽结束对应状态；不算伤害，不引出受击
    if (e.类型 === '消耗护盾') 数字(e.数量, '消耗护盾数量', 1);
    // 夺取行动（特殊单位的凝霜）：在自己的回合里触发时没有人可打断，改为回满行动点并执行「自己回合时」这组效果
    if (e.类型 === '夺取行动' && e.自己回合时 !== undefined) e.自己回合时 = 校验效果(e.自己回合时, 场景, depth + 1);
    if (e.类型 === '条件执行') {
      要求(场景 !== '常驻', '条件执行请写入触发规则，不支持动态条件常驻属性');
      校验条件(e.条件); e.满足时 = 校验效果(e.满足时, 场景, depth + 1); e.不满足时 = 校验效果(e.不满足时 ?? [], 场景, depth + 1);
    }
    return e;
  });
}
function 固定技能(名称) {
  const b = { 名称, 行动消耗: 2, 资源消耗: { 魔力: 0, 专注值: 0 }, 冷却回合: 0, 使用条件: [], 次数限制: null };
  if (名称 === '普通武器攻击') return { ...b, 用途: '攻击', 目标: '敌方单体', 射程: 1, 范围: { 形状: '单体' }, 标签: ['武技'], 效果: [{ 类型: '造成伤害', 伤害类型: '物理', 元素: '无', 数值来源: '攻击', 威力: 10 }] };
  if (名称 === '防御架势') return { ...b, 用途: '防护', 目标: '自己', 射程: 0, 范围: { 形状: '自身' }, 效果: [{ 类型: '施加状态', 状态: { 名称: '防御架势' } }] };
  throw new Error(`未知固定技能：${名称}，请提供完整技能对象`);
}
function 规范技能(raw, depth = 0) {
  要求(depth < 24, '技能/状态/效果嵌套过深');
  if (typeof raw === 'string') raw = 固定技能(raw);
  要求(raw && typeof raw === 'object', '技能必须是名称或对象');
  raw=compileGeneratedMechanics(raw);
  const s = { 冷却回合: 0, 使用条件: [], 次数限制: null, 资源消耗: {}, 标签: [], 误伤友方: '否', ...复制(raw) };
  // 变身（用途为形态的招）一场只能用一次（2026-11-18 用户定）；招里写了更严的次数限制照它的。
  if (s.用途 === '形态' && !s.次数限制) s.次数限制 = { 统计周期: '整场战斗', 最多次数: 1, 重置时机: '战斗开始' };
  文本(s.名称, '技能名称'); 数字(s.行动消耗, '行动消耗', 0, true); if (s.消耗全部行动点 !== undefined) 枚举(s.消耗全部行动点, ['是', '否'], '消耗全部行动点'); 数字(s.射程, '射程', 0, true); 数字(s.冷却回合, '冷却回合', 0, true);
  要求(s.资源消耗 && typeof s.资源消耗 === 'object' && !Array.isArray(s.资源消耗), '资源消耗必须是对象');
  for (const k of Object.keys(s.资源消耗)) {
    枚举(k, ['魔力', '专注值', '生命比例', '生命'], '资源消耗键');
    if (k === '生命') 要求(Number.isFinite(s.资源消耗[k]) && s.资源消耗[k] >= 0, '生命消耗必须是不小于 0 的数');
    if (k === '生命比例') 要求(Number.isFinite(s.资源消耗[k]) && s.资源消耗[k] >= 0 && s.资源消耗[k] < 1, '生命比例必须在 0 到 1 之间');
    else 数字(s.资源消耗[k], `${k}消耗`, 0, true);
  }
  if(s.costCurrentHpPct!==undefined)要求(Number.isFinite(s.costCurrentHpPct)&&s.costCurrentHpPct>0&&s.costCurrentHpPct<=1,'现血代价越界')
  if(s.targetType==='own_pillar')要求(s.目标==='指定位置','音柱必须按坐标选择')
  数组(s.使用条件, '使用条件'); s.使用条件.forEach(c => 校验条件(c)); 校验次数(s.次数限制);
  要求(s.次数限制?.统计周期 !== '状态存续期', '技能次数限制不能使用状态存续期，请在状态触发规则中指定');
  数组(s.标签, '技能标签'); s.标签.forEach(t => 文本(t, '技能标签')); 枚举(s.误伤友方, ['是', '否'], '误伤友方');
  枚举(s.目标, ['自己', '敌方单体', '友方单体', '任意单体', '指定位置', '敌方全体', '己方全体'], '技能目标');
  if (s.用途 !== undefined) 枚举(s.用途, 用途表, '技能用途');
  const r = s.范围;
  要求(r && typeof r === 'object', '技能缺少范围');
  枚举(r.形状, ['单体', '自身', '直线', '扇形', '方形', '周围', '全体', '区域', '位移'], '范围形状');
  if (r.形状 === '位移') 数字(r.距离, '范围位移距离', 1, true);
  if (['直线', '扇形'].includes(r.形状)) { 数字(r.长度, '范围长度', 1, true); r.方向 ??= '选定方向'; }
  if (r.方向 !== undefined) { 要求(['直线', '扇形', '方形'].includes(r.形状), '此形状不支持方向'); 枚举(r.方向, ['选定方向', '自身面向'], '范围方向'); }
  枚举(r.基准 ?? '目标点', ['自身', '目标点'], '范围基准');
  数字(r.向前偏移 ?? 0, '向前偏移', 0, true);
  if (r.基准 !== undefined || r.向前偏移 !== undefined) 要求(r.形状 === '方形', '基准与向前偏移仅用于方形');
  if (r.向前偏移) 要求(r.方向, '向前偏移需要范围方向');
  if (r.形状 === '方形') for (const k of ['宽', '高']) { 数字(r[k], `方形${k}`, 1, true); 要求(r[k] % 2 === 1, '方形宽高必须为奇数'); }
  if (['周围', '区域'].includes(r.形状)) { 数字(r.半径, '范围半径', 0, true); if (r.中心 !== undefined) 要求(r.中心 === (r.形状 === '周围' ? '自身位置' : '选定位置'), '范围中心与形状不匹配'); }
  if (r.形状 === '全体') 要求(['敌方全体', '己方全体'].includes(s.目标), '全体范围必须使用全体目标');
  if (s.目标.endsWith('全体')) 要求(r.形状 === '全体', '全体目标必须使用全体范围');
  if (r.形状 === '自身') 要求(s.目标 === '自己', '自身范围必须使用自己目标');
  // Legacy model-generated skills may express drain as a separate effect.
  // Normalize it onto the hostile damage packet, never onto shield or overkill.
  if(Array.isArray(s.效果)&&s.效果.some(e=>e?.类型==='吸血')){
    const drain=s.效果.filter(e=>e?.类型==='吸血'),hits=s.效果.filter(e=>e?.类型==='造成伤害');
    要求(drain.length===1&&hits.length===1&&s.用途==='攻击'&&s.目标==='敌方单体'&&s.误伤友方==='否'&&hits[0].吸血比例===undefined,'吸血仅可附着于单一敌方攻击效果');
    要求(Object.keys(drain[0]).every(k=>['类型','比例'].includes(k))&&Number.isFinite(drain[0].比例)&&drain[0].比例>0&&drain[0].比例<=1,'吸血比例必须大于 0 且不超过 1');
    hits[0].吸血比例=drain[0].比例;
    s.效果=s.效果.filter(e=>e?.类型!=='吸血');
  }
  s.效果 = 校验效果(s.效果, '技能', depth + 1); 要求(s.效果.length > 0 || /^(char|passive|skill|ult)-(kikuri|nijika|ryo|ikuyo|seika|pa-san|hitori|eriri|utaha|megumi|izumi|michiru|shizuka|haruno|saki|iroha|yui|komachi|yumiko|yukino|ebina|tomori|soyo|taki|rana|anon|sakiko|mutsumi|mortis|nyamu|uika|umiri|nina|momoka|subaru|tomo|rupa|kirito|klein|agil|diabel|kibaou|heathcliff|keita|tetsuo|sasamaru|ducker|tomoya|iori|hachiman|saika|zaimokuza|hayato|asuna|argo|sachi|lisbeth|silica|mana)-/.test(s.id) || ['char-oshi-miyako-wind-veil','char-oshi-miyako-risk-rebalance','char-oshi-miyako-tailwind-shift','char-oshi-frill-mark-step','char-oshi-frill-calm-stance'].includes(s.id) || memIndex(s)>=3||['kana-stage-switch','kana-active-02', 'kana-active-05', 'kana-active-08', 'oshi-aqua-tactical-order', 'oshi-aqua-basic-care', 'oshi-aqua-symptomatic-care', 'oshi-aqua-emergency-care', 'oshi-ruby-star-step', 'char-akane-behavior-rehearsal', 'char-akane-improvisation', 'char-akane-dual-role', 'char-akane-empathic-sketch', 'char-akane-self-interpretation','char-akane-psychological-sketch','char-oshi-ai-encore','char-oshi-ai-true-love','char-oshi-ai-false-love'].includes(s.id), '技能效果不得为空');
  // 架势招：同一系列在架势里按招序接着打，连段效果在本招效果之后追加结算。
  if (s.架势 !== undefined) 文本(s.架势, '架势系列');
  if (s.招序 !== undefined) { 要求(s.架势 !== undefined, '招序需要架势系列'); 数字(s.招序, '招序', 1, true); }
  if (s.连段效果 !== undefined) { 要求(s.招序 > 1, '连段效果需要招序 2 以上'); s.连段效果 = 校验效果(s.连段效果, '技能', depth + 1); }
  // 首项跃步尚未改变目标占格；纯敌方单体落点必有活敌，与自身跃步约束矛盾。
  const first = s.效果[0]??{};
  要求(!(s.目标 === '敌方单体' && s.误伤友方 === '否' && first.类型 === '位移' && first.方向 === '选定位置' && (first.作用对象 === undefined || first.作用对象 === '自己')), '选定位置的自身位移不能以存活敌方单体为落点，请使用指定位置或自己目标');
  s.作用自身 ??= s.目标 === '自己' || !含伤害(s.效果) && ['友方单体', '己方全体', '任意单体'].includes(s.目标) ? '是' : '否';
  枚举(s.作用自身, ['是', '否'], '作用自身');
  要求(s.目标 !== '自己' || s.作用自身 === '是', '自己目标与作用自身：否冲突');
  if (s.用途 === '被动') 要求(s.行动消耗 === 0 && !Object.values(s.资源消耗).some(Boolean) && s.冷却回合 === 0 && s.目标 === '自己' && r.形状 === '自身' && s.效果.every(e => e.类型 === '施加状态'), '被动技能必须是免费自身施加状态');
  return s;
}

const 撞击伤害 = Object.freeze({ 类型: '造成伤害', 伤害类型: '真实', 元素: '无', 数值来源: '目标最大生命', 比例: 0.2, 段数: 1, 失衡增加: 0, 无视护盾: '否', 无视减伤: '否', 来源类别: '场景伤害' });

/** 把各部分类的原型方法并入引擎类：方法按主题分文件，运行时仍是同一个类。 */
function 混入(目标类, ...部分) {
  for (const 类 of 部分) for (const 名 of Object.getOwnPropertyNames(类.prototype)) {
    if (名 !== 'constructor') Object.defineProperty(目标类.prototype, 名, Object.getOwnPropertyDescriptor(类.prototype, 名));
  }
}
/** 失衡：攒满上限后下回合不能行动。上限按等阶，己方人物扛得久一些。 */
/** 每回合AP按角色等级成长；合法显式上限仅用于兼容旧夹具与特殊单位。 */
/** 领域（用户定）：每个人每场第一次展开领域不占行动点（不计入 0 行动点招的每回合两次）；展开过一次以后照常扣。
 *  显示工具.mjs 里有同样的一份（世界图的规则包只收 数值.mjs，不能从引擎导入）。 */
/** 消耗全部行动点（全行动点合装技能）：用掉本回合剩下的全部行动点，至少要有一点。 */
const 实际行动消耗 = (u, s) => s?.消耗全部行动点 === '是' ? Math.max(1, u?.当前行动点 ?? 1) : s?.用途 === '领域' && !u?.领域已展开 ? 0 : (s?.行动消耗 ?? 0);
const 行动点上限 = u => {
  const explicit = Number(u?.行动点上限);
  if (Number.isSafeInteger(explicit) && explicit >= 1) return explicit;
  const level = Math.max(1, Number(u?.等级) || 1);
  return Math.min(6, 2 + Math.floor((level - 1) / 10));
};
const 失衡上限 = u => u.失衡上限 ?? ({ 小怪: 60, 精英: 90, 首领: 200 }[u.等阶] ?? (u.阵营 === '己方' ? 120 : 60));
const 失衡消退 = 20;
/** 处决的伤害占最大生命的比例：小怪直接了结，精英、首领只是重创。只有己方能处决。 */
const 处决比例 = u => ({ 首领: 0.2, 精英: 0.4 }[u.等阶] ?? 1);
const 处决技能 = () => ({ 名称: '处决', 动作描述: '抓住对手失衡的破绽，直取要害。', 用途: '攻击', 行动消耗: 2, 资源消耗: { 魔力: 0, 专注值: 30 }, 目标: '敌方单体', 射程: 1, 范围: { 形状: '单体' }, 效果: [{ 类型: '处决' }], 冷却回合: 0, 使用条件: [], 次数限制: null, 标签: ['武技'], 误伤友方: '否' });


return {复制,要求,数字,枚举,文本,数组,距离,格键,同格,在场,濒死,濒死状态,存活,体型,占格,占有,占格键,点距,单位距,重叠,默认地图,合法地图,界内,全场半径,实际半径,原点,是队友,指令表,属性表,资源表,时机表,周期表,对象表,来源表,比较表,常驻类型,行动点威力倍率,保底伤害,闪避上限,四维名,比例项,四维加成上限,四维加成值,用途表,来源类别表,效果表,结束表,模式表,规范模式,阶段表,朝向表,方向名称,生命代价,自身范围伤害,状态强度,含伤害,主轴,是侵蚀属性,是增益,不可驱散用途,可驱散,形态效果,变身封招,开放列表,校验次数,校验条件,目标条件,目标分支,校验范围对象,校验结束,规范状态,校验数值来源,校验开放列表,校验效果,固定技能,规范技能,撞击伤害,混入,实际行动消耗,行动点上限,失衡上限,失衡消退,处决比例,处决技能};
})();


const 模块4=(()=>{
// 续行：把正文给出的新一轮装回战场；以及指令、模式、操控的切换。
const { 复制, 要求, 数字, 枚举, 文本, 数组, 距离, 在场, 濒死, 濒死状态, 存活, 体型, 重叠, 界内, 是队友, 指令表, 规范模式, 规范状态, 行动点上限 }=模块3;
class 续行与设置部分 {
  _续行落点(u, p, 必须空格 = false) {
    if (!必须空格 && !this._异营占格(u, p)) return 复制(p);
    const 空格 = this._所有格().filter(q => 界内(u, q, this._地图()) && !this._场.单位.some(v => v !== u && 在场(v) && 重叠(u, v, q)));
    空格.sort((a, b) => 距离(a, p) - 距离(b, p) || a.行 - b.行 || a.列 - b.列);
    要求(空格.length > 0, `无法为${u.出场称呼}找到合法空格`);
    return 空格[0];
  }
  应用续行(续行) {
    续行 = normalizeAincradWire(续行);
    return this._事务(() => {
      const f = this._场;
      if (f.怪物盛宴配置) {
        要求(续行 && (!续行.战斗名称 || 续行.战斗名称 === f.战斗名称), '续行战斗名称与当前盛宴不符');
        // The live board already owns this entire round, including telegraphs and resources.
        return;
      }
      要求(f.等待正文 === true, '只有等待正文时才能应用续行');
      要求(续行 && typeof 续行 === 'object' && !Array.isArray(续行), '续行必须是对象');
      const x = 复制(续行), before = this.获取状态(), start = f.轮起, eventStart = f.事件.length;
      if (x.战斗名称 !== undefined) { 文本(x.战斗名称, '战斗名称'); 要求(x.战斗名称 === f.战斗名称, '续行战斗名称与当前战斗不符'); }
      const 继续 = (x.战况 ?? '继续') === '继续', 轮次 = x.轮次 ?? (继续 ? f.轮次 + 1 : f.轮次);
      枚举(x.战况 ?? '继续', ['继续', '己方胜利', '己方失败', '己方撤离', '停战'], '续行战况');
      数字(轮次, '续行轮次', 1, true);
      数组(x.单位 ?? [], '续行单位'); 数组(x.新加入 ?? [], '新加入');
      const 更新 = new Map(), names = new Set(f.单位.map(u => u.出场称呼));
      for (const v of x.单位 ?? []) {
        要求(v && typeof v === 'object' && !Array.isArray(v), '续行单位必须是对象');
        文本(v.出场称呼, '出场称呼'); const u = this._单位(v.出场称呼);
        要求(!更新.has(u), `续行单位重复：${v.出场称呼}`);
        for (const k of ['生命', '魔力', '专注值']) if (v[k] !== undefined) 要求(Number.isFinite(v[k]), `续行${k}必须是有限数字`);
        if (v.位置 !== undefined) {
          要求(v.位置 && Number.isInteger(v.位置.列) && Number.isInteger(v.位置.行), '续行位置的列、行必须是整数');
          const m = this._地图(), n = 体型(u) - 1; v.位置 = { 列: Math.max(1, Math.min(m.列 - n, v.位置.列)), 行: Math.max(1, Math.min(m.行 - n, v.位置.行)) };
        }
        数组(v.新增状态 ?? [], '新增状态'); 数组(v.移除状态 ?? [], '移除状态');
        (v.移除状态 ?? []).forEach(n => 文本(n, '移除状态名称'));
        v.新增状态 = (v.新增状态 ?? []).map(raw => {
          const s = 规范状态(raw);
          数字(s.层数 ?? 1, '状态层数', 1, true);
          要求((s.层数 ?? 1) <= (s.最大层数 ?? 1), '状态层数超过上限');
          return s;
        });
        更新.set(u, v);
      }
      const 援军 = (x.新加入 ?? []).map(v => {
        要求(v && typeof v === 'object' && !Array.isArray(v), '新加入单位必须是对象');
        文本(v.出场称呼, '出场称呼');
        要求(!names.has(v.出场称呼), `出场称呼重复：${v.出场称呼}`); names.add(v.出场称呼);
        const 自动位置 = v.位置 === undefined;
        return { u: this._规范单位({ ...v, 位置: v.位置 ?? (m => ({ 列: v.阵营 === '己方' ? 1 : m.列 - (v.体型 === 2 ? 1 : 0), 行: Math.ceil(m.行 / 2) }))(this._地图()) }), 自动位置 };
      });
      const 旧状态 = new Map(f.单位.map(u => [u, [...u.状态]]));
      f.轮次 = 轮次;
      // 先消耗旧状态，再挂正文的新状态；解除产生的新状态同样不误扣本次时长。
      for (const [u, v] of 更新) for (const n of v.移除状态 ?? []) {
        const s = u.状态.find(s => s.名称 === n); if (s) this._解除(u, s, { 目标: [u] });
      }
      if (继续) {
        f.已结算轮次++;
        for (const [u, states] of 旧状态) for (const s of states) {
          if (!u.状态.includes(s)) continue;
          // 正文已越过一次自身开始；只启用待生效机制，不重放周期触发。
          if (!s.生效) this._启用状态(u, s, { 目标: [u] });
          if(s.pin<=u._回合)delete s.pin
          if (u.状态.includes(s) && s.计时节点 === '自身回合结束' && s.剩余回合 !== null&&(!s.untilTurn||u._回合>=s.untilTurn)) {
            s.剩余回合--; if (s.剩余回合 <= 0) this._解除(u, s, { 目标: [u] });
          }
        }
      }
      for (const [u, v] of 更新) {
        for (const s of v.新增状态) this._施加状态(u, s, null, { 目标: [u], 来源类别: '正文' }, s.层数 ?? 1);
        if (v.位置 !== undefined) u.位置 = v.位置;
      }
      // 一并采用最终生命和目标格，死亡立即让出占格，敌我互换位置不受更新数组次序影响。
      for (const [u, v] of 更新) {
        for (const k of ['生命', '魔力', '专注值']) if (v[k] !== undefined) {
          const nextValue = Math.max(0, Math.min(this._数值(u)[`最大${k}`], v[k]));
          if (k === '生命' && (u.永久死亡 || u.permanentDeath) && nextValue > 0) throw new Error(`${u.出场称呼}已永久死亡，不能通过续行恢复`);
          if (k === '生命' && 濒死(u) && nextValue > 0) {
            delete u.拖离者; u.濒死 = false; u.downed = false; u.状态 = (u.状态 || []).filter(s => s.名称 !== '濒死');
            this._事件({ 类型: '濒死救援', 目标: u.出场称呼, 恢复后生命: nextValue, 救援方式: '战斗续行有效HP恢复' });
          }
          if (k === '生命' && nextValue <= 0 && u.当前资源.生命 > 0) {
            u.濒死 = true; u.downed = true; u.当前行动点 = 0;
            if (!(u.状态 || []).some(s => s.名称 === '濒死')) u.状态.push(濒死状态(u.出场称呼));
            this._事件({ 类型: '濒死', 目标: u.出场称呼, 原因: '战斗续行确认HP归零' });
            this._mentalCheck(u, '战斗续行首次濒死');
          }
          u.当前资源[k] = nextValue;
          if(!存活(u)){delete u.domain;delete u.opening}
        }
      }
      for (const [u, v] of 更新) if (v.位置 !== undefined || 存活(u) && before.单位.find(old => old.出场称呼 === u.出场称呼).当前资源.生命 === 0) u.位置 = this._续行落点(u, u.位置);
      for (const { u, 自动位置 } of 援军) {
        u.位置 = this._续行落点(u, u.位置, 自动位置); f.单位.push(u);
      }
      for (const { u } of 援军) {
        this._入场效果(u);this._风弧入场(u);
      }
      if (继续) for (const u of f.单位) {
        for (const k of Object.keys(u.冷却)) u.冷却[k] = Math.max(0, u.冷却[k] - 1);
        for(const row of Object.values(u.akaneSkillHistory||{}))row.cooldown=Math.max(0,row.cooldown-1);
        this._重置(u, '整轮开始');
        // 援军完整当前资源中的专注值也是正文显式值；不发一次虚构的恢复事件/恢复触发。
        const 显式专注值 = 更新.get(u)?.专注值 !== undefined || 援军.some(v => v.u === u);
        if (存活(u) && !显式专注值) u.当前资源.专注值 = Math.min(this._数值(u).最大专注值, u.当前资源.专注值 + 30);
      }
      f.接管操作 = []; f.等待正文 = false; f.结束 = false; f.结果 = '进行中';
      let actor = f.单位.find(u => u.出场称呼 === '玩家' && 是队友(u) && 存活(u)) ?? f.单位.find(u => 是队友(u) && u.操控 === '是' && 存活(u));
      let 结果 = !继续 ? x.战况 : !actor ? '己方失败' : !f.单位.some(u => !是队友(u) && 存活(u)) ? '己方胜利' : null;
      if (!结果) {
        // 进入手动区间是真正的新行动开始，但不再执行正文已给出的周期伤害/恢复。
        const 已启用 = new Set();
        while (actor && !已启用.has(actor)) {
          已启用.add(actor);
          for (const s of [...actor.状态]) if (!s.生效 && actor.状态.includes(s)) this._启用状态(actor, s, { 目标: [actor] });
          if (存活(actor)) break;
          actor = f.单位.find(u => 是队友(u) && u.操控 === '是' && 存活(u));
        }
        结果 = !actor ? '己方失败' : !f.单位.some(u => !是队友(u) && 存活(u)) ? '己方胜利' : null;
      }
      for (const u of f.单位) {
        this._夹资源(u);
        if (存活(u)) u.位置 = this._续行落点(u, u.位置);
        else u.当前行动点 = 0;
        const old = before.单位.find(v => v.出场称呼 === u.出场称呼);
        if (old?.当前资源.生命 > 0 && !存活(u) && !f.事件.slice(eventStart).some(e => e.类型 === '死亡' && e.目标 === u.出场称呼)) this._事件({ 类型: '死亡', 目标: u.出场称呼 });
      }
      this._重排();
      if (结果) { f.结束 = true; this._完成战斗结束(!继续 || 结果 === '己方失败' ? 结果 : undefined); }
      else {
        f.当前行动者 = actor.出场称呼; f.索引 = f.顺序.indexOf(actor.出场称呼); f.阶段 = '行动中';
        f.回合序号++; actor._回合++; actor.当前行动点 = this._起手行动点(actor); this._节奏预约(actor); actor.当前移动额度 = this._移动额度上限(actor); actor.零点次数 = 0; delete actor.stageActed; delete actor.stageSwitchRound; actor._AI次数 = {}; actor._AI步数 = 0;
        this._bandStart(actor); this._saekanoStart(actor); this._oregairuStart(actor); this._exp31Start(actor);
    this._风弧回合(actor);this._重置(actor, '自身回合开始');
        this._事件({ 类型: '行动开始', 行动者: actor.出场称呼 });
      }
      const 变化 = [], 状态摘要 = u => u.状态.map(s => ({ 名称: s.名称, 剩余回合: s.剩余回合, 层数: s.层数, 生效: s.生效, 施加者: s.施加者, 来源: s.来源 ?? null }));
      for (const u of this.获取状态().单位) {
        const old = before.单位.find(v => v.出场称呼 === u.出场称呼);
        if (!old) { 变化.push({ 出场称呼: u.出场称呼, 项目: '新加入', 原值: null, 现值: u }); continue; }
        const 记 = (项目, 原值, 现值) => { if (JSON.stringify(原值) !== JSON.stringify(现值)) 变化.push({ 出场称呼: u.出场称呼, 项目, 原值, 现值 }); };
        for (const k of ['生命', '魔力', '专注值']) 记(k, old.当前资源[k], u.当前资源[k]);
        for (const k of ['位置', '当前行动点', '冷却', '当前数值', '护盾', '形态名称']) 记(k, old[k] ?? null, u[k] ?? null);
        记('状态', 状态摘要(old), 状态摘要(u)); 记('技能', old.技能.map(s => s.名称), u.技能.map(s => s.名称));
      }
      this._事件({ 类型: '续行', 变化 });
      f.最近回报 = { 事件: 复制(f.事件.slice(start)), 最终状态: this.获取状态(), 已结算轮次: f.已结算轮次 };
      f.轮起 = f.事件.length;
    });
  }
  _事务(fn) {
    // Events are append-only. A rollback only needs the pre-action list.
    const backup=复制({...this._场,事件:[]}),start=this._场.事件.length
    backup.事件=this._场.事件.slice()
    this._预算 = 0; this._触发链 = new Set(); this._阶段 = ''; this._追加深度 = 0;
    try { fn(); return { 成功: true, 错误: '', 事件: 复制(this._场.事件.slice(start)), 状态: this.获取状态() }; }
    catch (e) { this._场 = backup; return { 成功: false, 错误: `结算失败：${e.message}`, 事件: [], 状态: this.获取状态() }; }
    finally { this._阶段 = ''; this._触发链.clear(); this._追加深度 = 0; }
  }
  设置指令(称呼, 指令) {
    return this._事务(() => {
      const u = this._单位(称呼);
      要求(是队友(u), '仅己方单位可以设置指令');
      枚举(指令, 指令表, '指令');
      u.指令 = 指令;
      this._事件({ 类型: '指令变更', 目标: 称呼, 指令 });
    });
  }
  设置模式(模式) {
    return this._事务(() => {
      const f = this._场, next = 规范模式(模式);
      if (next === f.叙事模式) return;
      要求(!f.怪物盛宴配置 || next === '自动战斗', '盛宴由棋盘连续推进');
      f.叙事模式 = next;
      f.等待正文 = this._叙事() && (f.阶段 !== '行动中' || this._单位(f.当前行动者).操控 !== '是');
      this._事件({ 类型: '模式变更', 叙事模式: next });
    });
  }
  设置操控(称呼, 操控) {
    return this._事务(()=>this._切换操控(称呼,操控))
  }
  _切换操控(称呼,操控) {
      const u = this._单位(称呼), f = this._场;
      要求(是队友(u), '仅己方单位可以设置操控'); 枚举(操控, ['是', '否'], '操控');
      if (u.操控 === 操控) return;
      u.操控 = 操控;
      if (f.当前行动者 === 称呼 && f.阶段 === '行动中') {
        if (操控 === '是') f.接管操作 = [];
        if (this._叙事()) f.等待正文 = 操控 !== '是';
      }
      this._事件({ 类型: '操控变更', 目标: 称呼, 操控 });
  }
  批量操控(names,mode){
    const allies=this._场.单位.filter(u=>是队友(u)&&names.has(u.出场称呼))
    for(const u of allies)this._切换操控(u.出场称呼,mode)
  }
  切换验收行动者(称呼, 重置额度 = false) {
    return this._事务(() => {
      const f = this._场, unit = this._单位(称呼);f.test=true
      要求(!f.结束 && 是队友(unit) && 存活(unit), '只能在进行中的战斗切换至可行动己方单位');
      const index = f.顺序.indexOf(称呼);
      if (index < 0) f.顺序.push(称呼);
      f.索引 = index < 0 ? f.顺序.length - 1 : index;
      f.当前行动者 = 称呼;
      f.阶段 = '行动中';
      f.等待正文 = false;
      unit.操控 = '是';
      if (重置额度 || unit.当前行动点 <= 0) {
        unit.当前行动点 = this._起手行动点(unit);
        unit.零点次数 = 0;
      }
      if (重置额度 || unit.当前移动额度 <= 0) unit.当前移动额度 = this._移动额度上限(unit);
    });
  }
}

return {续行与设置部分};
})();


const 模块5=(()=>{
// 移动、几何与施放：可达格、方向与范围、预览与预测、技能落地和操作记录。
const { 同格, 规范技能, 生命代价, 自身范围伤害, 复制, 要求, 距离, 格键, 在场, 濒死, 存活, 体型, 重叠, 占格, 占有, 占格键, 点距, 单位距, 界内, 原点, 属性表, 朝向表, 方向名称, 实际行动消耗 , 变身封招, 实际半径, 含伤害 }=模块3;
/** 回报里挡下的非状态效果怎么称呼。 */
const 抵抗称呼 = { 驱散增益: '驱散', 移除状态: '解除状态', 位移: '位移', 强制位移: '推拉', 恢复资源: '恢复', 获得护盾: '护盾', 即死: '即死' };

class 移动与施放部分 {
  _行动者(name, 结束 = false, 解控 = false) {
    要求(!this._场.结束, '战斗已经结束'); const u = this._单位(name);
    要求(this._场.当前行动者 === name, '仅当前行动者可以操作');
    要求(this._场.阶段 === '行动中' && !this._场.等待正文, '当前阶段不可行动，等待正文接续或自动推进');
    if (this._叙事()) 要求(u.阵营 === '己方' && u.操控 === '是', '叙事模式仅当前操控人物可以行动');
    if (!结束) { 要求(存活(u), '行动者已失去战斗能力'); 要求(解控||!this._常驻(u, '限制行动').some(e => e.限制项目 === '正常行动'), '状态限制正常行动'); }
    return u;
  }
  _路径表(u) {
    if(this._arRoot(u))return new Map([[格键(u.位置), [复制(u.位置)]]]);
    const map = new Map([[格键(u.位置), [复制(u.位置)]]]), queue = [u.位置];
    const 阻挡 = (this._saekanoPassThrough?.(u)||u.档案ID==='char-rana') ? new Set() : new Set(this._场.单位.filter(v => 在场(v) && v.阵营 !== u.阵营).flatMap(v => 占格键(v)));
    for (let i = 0; i < queue.length; i++) {
      const p = queue[i], path = map.get(格键(p)); if (path.length - 1 >= Math.max(0, Number(u.当前移动额度 ?? u.移动额度上限 ?? 4))) continue;
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
        const q = { 列: p.列 + dx, 行: p.行 + dy }, key = 格键(q);
        if (!界内(u, q, this._地图()) || this._blocked(u,q) || map.has(key) || 占格键(u, q).some(k => 阻挡.has(k))) continue;
        map.set(key, [...path, q]); queue.push(q);
      }
    }
    return map;
  }
  可移动格(name) {
    try {
      const u = this._行动者(name); if ((u.当前移动额度 ?? u.移动额度上限 ?? 0) < 1 || this._常驻(u, '限制移动').length) return [];
      const occ = new Set(this._场.单位.filter(v => 在场(v) && v.阵营 !== u.阵营).flatMap(v => 占格键(v)));
      return 复制([...this._路径表(u).values()].filter(p => p.length > 1 && !occ.has(格键(p.at(-1)))).map(p => p.at(-1)));
    } catch { return []; }
  }
  _保护选择(u,ctx){
    const port=reactionPorts.get(this)
    if(!port||this._预测||this._试算保护)return
    const f=this._场,seq=ctx.技能序号
    for(const ally of new Set(ctx.目标)){
      if(!存活(ally)||ally.阵营===u.阵营||ally.召唤兽==='是')continue
      for(const g of f.单位){
        if(g===ally||g.阵营!==ally.阵营||!存活(g)||g.召唤兽==='是'||g.guardPaidSequence===seq)continue
        if(!actingAs(g,'char-oshi-aqua')||(g.plans??0)<1)continue
        if(port.side&&g.阵营!==port.side||this._常驻(g,'限制行动').some(e=>['正常行动','反应行动'].includes(e.限制项目)))continue
        const ap=port.resource==='行动点',plan=port.resource==='危机预案',wallet=ap||plan?g:g.当前资源,key=ap?'当前行动点':plan?'plans':port.resource
        if(!(wallet[key]>=port.cost))continue
        const eventId=[f.combatId,seq,ally.出场称呼,g.出场称呼].join('/')
        const option={eventId,sequence:seq,ally:ally.出场称呼,guard:g.出场称呼,skill:ctx.技能.名称,cost:plan?g.plans:port.cost,resource:port.resource}
        if(port.choose(Object.freeze(option))!==true)continue
        要求(g.guardPaidSequence!==seq&&wallet[key]>=port.cost,'保护已支付或余额不足')
        const plansBefore=g.plans||0
        wallet[key]-=port.cost
        g.guardPaidSequence=seq
        const receipt={...option,plans:plansBefore}
        g.lastProtection=receipt
        ctx.transfers.push(receipt)
        this._事件({类型:'代为承伤',行动者:option.guard,目标:option.ally,预案:receipt.plans,反应凭证:eventId,资源:port.resource,消耗:option.cost})
        break
      }
    }
  }
  _扩展准备(u,s,p){
    s=this._arQuote(u,this._oregairuQuote(u,this._saekanoQuote(u,this._sevenQuote(u,s,p))),p)
    if(/^(char|basic)-(kikuri|hitori|nijika)-/.test(s.id))s=this._bandPrepare(u,s,p)
    if(s.行动消耗===3)s={...s,基础威力评级AP:3}
    if(s.id===MI+'-risk-rebalance')要求(u.domain,'需要风障领域')
    if(s.id===FR+'-execution-arc'&&u.opening){
      const t=this._场.单位.find(v=>v.出场称呼===u.opening&&存活(v))
      if(t&&p?.列===t.位置.列&&p?.行===t.位置.行)s={...s,射程:3}
    }
    if(s.id===FR+'-cross-slash'&&p?.列)要求(p.列===u.位置.列||p.行===u.位置.行,'需要直线目标')
    if(u.stall&&(/mark-step|cross-slash|execution-arc|amethyst-finale/.test(s.id)||s.效果.some(e=>e.类型==='位移')))要求(false,'滞风限制位移')
    if((s.id===MI+'-crimson-bastion'&&u.windPlus)||(s.id===FR+'-amethyst-finale'&&u.edgePlus))
      s={...s,行动消耗:2,冷却回合:3,资源消耗:{...s.资源消耗,专注值:u.windPlus?30:45},基础威力评级AP:3}
    const hit=(威力,段数=1,magic=false)=>({类型:'造成伤害',伤害类型:magic?'魔法':'物理',数值来源:magic?'魔攻':'攻击',威力,元素:'无',段数,失衡增加:0})
    if(['kana-active-02','kana-active-05','kana-active-08'].includes(s.id)){
      const dual={'kana-active-02':u.leading?'主角「聚光蓄势」':'配角「迟疑」','kana-active-05':u.leading?'主角「独角戏」':'配角「最佳搭档」','kana-active-08':u.leading?'主角「唯一主演」':'配角「华彩合演」'}
      s={...s,显示名称:dual[s.id]}
    }
    if(s.id==='kana-active-08'&&u.kanaGrowth)s={...s,行动消耗:2,冷却回合:3,资源消耗:{魔力:30,专注值:30}}
    if(s.id==='oshi-ruby-supernova'&&u.rubyGrowth)s={...s,行动消耗:2,冷却回合:2,资源消耗:{魔力:0,专注值:30}}
    if(s.id==='oshi-aqua-vow-of-return'&&u.aquaGrowth)s={...s,行动消耗:2,冷却回合:3,资源消耗:{魔力:30,专注值:30}}
    if(s.id==='oshi-aqua-tactical-order'&&u.aquaGrowth)s={...s,资源消耗:{魔力:0,专注值:10}}
    if(s.starCost)要求((u.starlight100||0)>=100*s.starCost,'星光不足')
    if(s.id==='oshi-ruby-supernova'&&p?.variant==='zenith')
      return {...s,目标:'敌方单体',射程:1,范围:{形状:'单体'},效果:[{...hit(1.2,4),元素:'光'}]}
    if(s.id==='oshi-ruby-star-step'){
      const path=this._路径表({...u,当前移动额度:2}).get(格键(p))
      要求(path?.length>1&&!this._常驻(u,'限制移动').length,'星舞步缺少可达路径')
    }
    if(u.leading){
      if(s.id==='kana-active-02')return {...s,目标:'自己',作用自身:'是',范围:{形状:'自身'},射程:0,用途:'强化'}
      if(['kana-active-05','kana-active-08'].includes(s.id))
        return {...s,目标:'敌方单体',射程:1,范围:{形状:'单体'},用途:'攻击',效果:s.id.endsWith('05')?[hit(1.7)]:[hit(1.1,4)]}
    }
    if(s.id==='char-akane-self-interpretation')要求(immersed(u)&&!u.selfForm,'需要完全沉浸且不在本色')
    if(s.id==='char-akane-solo-finale')要求(u.selfForm,'需要本色演绎')
    if(['char-akane-dual-role','char-akane-improvisation'].includes(s.id))要求(u.akaneAnalysis?.active&&!u.selfForm,'需要普通演绎')
    if(s.id==='char-oshi-ai-idol'&&u.everlasting)return {...s,行动消耗:2,冷却回合:3,范围:{形状:'周围',半径:5}}
    return s
  }
  _扩展结算(u,s,ctx,p,before){
    const t=ctx.目标[0],hits=[...new Set(ctx.命中单位)],f=this._场
    if(u.档案ID==='player'&&s.用途==='攻击'&&!s.演绎来源){
      const enemy=hits.find(x=>x.阵营!==u.阵营)
      const a=f.单位.find(x=>x.sincere&&存活(x)&&x.阵营===u.阵营)
      if(enemy&&a&&a.heartRound!==f.轮次){
        a.heartRound=f.轮次
        const map=enemy.insight??={}
        map[a.出场称呼]=Math.min(5,(map[a.出场称呼]||0)+1)
        a.heartMark={name:enemy.出场称呼,end:a._回合+1}
      }
    }
    const allies=f.单位.filter(v=>存活(v)&&v.阵营===u.阵营&&单位距(u,v)<=2)
    const care=(v,h,m,stabilize)=>{
      const initial=v.当前资源.生命,hp=this._数值(v).最大生命,ratio=before.get(v)
      this._恢复(v,'生命',(h*hp+m*this._数值(u).魔攻)*(ratio<=.2?1.5:ratio<=.4?1.25:1),{...ctx,目标:[v]})
      if(initial<v.当前资源.生命&&u!==v)this._事件({类型:'有效治疗',行动者:u.出场称呼,目标:v.出场称呼,演绎来源:s.演绎来源})
      if(stabilize&&ratio<=.2){v.stableUntil=v._回合+1;v.stableRate=u.aquaGrowth?.4:.3}
    }
    switch(s.id){
      case 'oshi-aqua-basic-care':care(t,.15,.5);break
      case 'oshi-aqua-emergency-care':care(t,.25,.8,true);break
      case 'oshi-aqua-symptomatic-care':{
        const state=t.状态.find(a=>cleanseable(a)&&(!p?.instanceId||a.instanceId===p.instanceId))
        if(state)this._解除(t,state)
        care(t,.1,.5)
        break
      }
      case 'oshi-aqua-vow-of-return':for(const v of allies)care(v,.15,.5,true);break
      case 'oshi-aqua-tactical-order':t.order={mode:p?.mode||'attack',end:t._回合+1,source:u.出场称呼,bonus:(u.aquaGrowth?.3:.25)+(u.mutualWatch&&t.档案ID==='player'?.1:0),steps:(u.aquaGrowth?3:2)+(u.mutualWatch&&t.档案ID==='player'?1:0)};break
      case 'oshi-aqua-tactical-response':for(const v of hits)if(ctx.debuffs?.[v.出场称呼]>0)v.slowNext=true;break
      case 'oshi-ruby-star-step':{
        const path=this._路径表({...u,当前移动额度:2}).get(格键(p))
        const steps=Math.min(4-(u.starSteps||0),path.length-1)
        u.starSteps=(u.starSteps||0)+steps
        gainStar(u,steps)
        u.位置=复制(path.at(-1));u.stepDodge=true
        this._事件({类型:'移动',行动者:u.出场称呼,路径:path,起点:path[0],终点:u.位置,行动消耗:0})
        break
      }
      case 'oshi-ruby-own-the-stage':u.stageMove=Math.min(3,hits.length);break
      case 'oshi-ruby-supernova':u.afterglow=u._回合+2;break
      case 'kana-active-02':
        if(u.leading){
          this._恢复(u,'专注值',20,ctx);u.chain=Math.min(3,(u.chain||0)+1)
          u.nextBoost={bonus:.3,end:u._回合+1}
        }else if(t){t.hesitation=t._回合+1;u.tearTarget={name:t.出场称呼,end:u._回合+1}}
        break
      case 'kana-active-05':if(!u.leading)t.nextBoost={bonus:.25,partner:true,end:t._回合+1};break
      case 'kana-active-08':if(!u.leading)for(const v of allies)if(v!==u)v.nextBoost={bonus:.3,encore:true,end:v._回合+1};break
      case 'char-akane-behavior-rehearsal':if(t)t.rehearsal=u.出场称呼;break
      case 'char-akane-empathic-sketch':
        for(const v of f.单位)if(v.resonance?.owner===u.出场称呼)delete v.resonance
        t.resonance={owner:u.出场称呼,end:t._回合+2}
        break
      case 'char-akane-improvisation':u.improv=u._回合+1;break
      case 'char-akane-dual-role':{
        const raw=this._借角技能(u,t,p)
        u.技能.push(规范技能({...raw,演绎来源:t.出场称呼,dualBorrow:true}))
        u.冷却[raw.名称]??=0
        break
      }
      case 'char-akane-self-interpretation':{
        const snapshot=u.akaneAnalysis
        this._清理演绎(u,false)
        if(snapshot)u.akaneAnalysis={...snapshot,active:false}
        u.selfForm=true
        const skill=规范技能({...s,id:'char-akane-solo-finale',作用自身:'否',名称:'独幕·星夜璀璨',用途:'攻击',目标:'指定位置',射程:5,范围:{形状:'区域',半径:2},行动消耗:2,基础威力评级AP:2,资源消耗:{魔力:30,专注值:0},冷却回合:immersed(u)?2:3,效果:[{类型:'造成伤害',伤害类型:'魔法',数值来源:'魔攻',威力:1.8,元素:'无',段数:1,失衡增加:0}]})
        u.技能=u.技能.map(k=>k.id===s.id?skill:k);u.selfSkill=s;u.冷却[skill.名称]??=0
        break
      }
    }
    if(s.dualBorrow){u.技能=u.技能.filter(k=>!k.dualBorrow);delete u.冷却[s.名称];delete u._次数[s.名称]}
    if(s.演绎来源&&s.效果.some(e=>['造成伤害','恢复资源','获得护盾'].includes(e.类型)))delete u.improv
    for(const v of hits){
      
      if(v.order?.mode==='defend')delete v.order
      delete v.stableUntil
    }
    if(hits.length){
      if(hits.some(v=>v.出场称呼===u.rehearsal))delete u.rehearsal
      if(u.order?.mode==='attack'){this._事件({类型:'有效指令',行动者:u.order.source,目标:u.出场称呼});delete u.order}
      delete u.hesitation
    }
    for(const r of ctx.transfers||[]){
      const guard=this._单位(r.guard)
      if(!actingAs(guard,'char-oshi-aqua'))continue
      guard.plans=0
      if(guard.interveneRound!==f.轮次&&存活(guard)){
        const boost=guard.aquaGrowth&&familyActive(f,guard)&&(actingAs(this._单位(r.ally),'char-oshi-ai')||actingAs(this._单位(r.ally),'char-oshi-ruby'))
        this._恢复(guard,'专注值',boost?20:10,{目标:[guard]})
        guard.interveneRound=f.轮次
      }
    }
    for(const a of f.单位.filter(v=>存活(v)&&actingAs(v,'char-oshi-aqua'))){
      if(ctx.transfers?.some(r=>r.guard===a.出场称呼)){a.plans=0;continue}
      if(a.crisisRound===f.轮次)continue
      const choices=f.单位.filter(v=>v!==a&&v.阵营===a.阵营&&v.召唤兽!=='是'&&before.get(v)>.4&&v.当前资源.生命/this._数值(v).最大生命<=.4)
      const ratio=v=>v.当前资源.生命/this._数值(v).最大生命
      const crisis=choices.sort((x,y)=>ratio(x)-ratio(y))[0]
      if(crisis){
        const amount=a.aquaGrowth&&familyActive(f,a)&&(actingAs(crisis,'char-oshi-ai')||actingAs(crisis,'char-oshi-ruby'))?2:1
        a.crisisRound=f.轮次;a.plans=Math.min(4,(a.plans||0)+amount)
        this._事件({类型:'危机预案',行动者:a.出场称呼,目标:crisis.出场称呼,层数:a.plans})
      }
    }
  }
  _借角技能(u,t,p){
    return t?.技能.find(k=>k.用途!=='被动'&&!k.演绎来源&&!['普通武器攻击','处决','防御架势'].includes(k.名称)&&!u.技能.some(x=>x.名称===k.名称)&&!k.id?.startsWith('char-akane-')&&(!(p?.borrowId||p?.instanceId)||(p.borrowId||p.instanceId)===k.id))
  }
  _明星轮初(){
    this._风弧轮初()
    const f=this._场
    for(const a of f.单位.filter(存活)){
      if(rubyUnit(a)&&!a.starEntry&&f.轮次===1){
        const present=id=>f.单位.some(v=>存活(v)&&v.阵营===a.阵营&&v.档案ID===id)
        a.starEntry=true
        fixedStar(a,(present('char-oshi-ai')?20:0)+(present('char-oshi-aqua')?10:0))
      }
      if(actingAs(a,'char-oshi-aqua')&&a.planRound!==f.轮次){
        if(!a.planEntry){
          a.plans=1+['char-oshi-ai','char-oshi-ruby'].filter(id=>f.单位.some(v=>存活(v)&&v.阵营===a.阵营&&v.档案ID===id)).length
          a.planEntry=true
        }else a.plans=Math.min(4,a.plans+1)
        a.planRound=f.轮次
      }
      if(a.档案ID!=='char-akane'||a.insightRound===f.轮次)continue
      a.insightRound=f.轮次
      for(const t of f.单位.filter(存活))if(t.阵营!==a.阵营){
        const map=t.insight??={}
        const previous=map[a.出场称呼]||0
        map[a.出场称呼]=Math.min(5,previous+1)
        if(previous<5){
          const chain=t.naturalInsight??={}
          chain[a.出场称呼]=(chain[a.出场称呼]||0)+1
          if(chain[a.出场称呼]===5)this._事件({类型:'自然看穿满层',行动者:a.出场称呼,目标:t.出场称呼})
        }
      }
    }
    this._舞台刷新()
  }
  _舞台刷新(){
    const f=this._场, sources=f.单位.filter(v=>actingAs(v,'char-oshi-ai'))
    for(const v of f.单位)if(v.fanStage)v.fanStage=0
    if(!sources.length)return
    for(const a of sources){
      const previous=a.stageStars||0
      a.stageStars=0
      a.topFan=0
      for(const t of f.单位){
        if(a===t||t.阵营!==a.阵营||t.召唤兽==='是')continue
        const special=a.onlyStar&&t.档案ID==='player'
        const family=special||actingAs(a,'char-oshi-ai')&&['char-oshi-ruby','char-oshi-aqua','char-oshi-miyako'].some(id=>actingAs(t,id))
        const key=a.出场称呼
        const history=t.fanProgress??={}
        const state=history[key]??={rounds:Math.max(0,f.轮次-(t.fanSince?.[key]??f.轮次))}
        if(!存活(a)||!存活(t)){
          state.inside=false;delete state.until;continue
        }
        const inside=family||单位距(a,t)<=(a.everlasting?5:4)
        if(!inside){
          if(state.inside&&a.everlasting)state.until=(t._回合||0)+1
          state.inside=false
          if(!state.until||state.until<(t._回合||0))continue
        }else{
          if(state.inside&&state.round<f.轮次)state.rounds++
          state.inside=true;state.round=f.轮次;delete state.until
        }
        const rounds=state.rounds
        const rank=family||rounds>=(a.everlasting?3:4)?3:rounds>=(a.everlasting?1:2)?2:1
        t.fanStage=Math.max(t.fanStage||0,rank)
        a.stageStars+=special?5:rank
        a.topFan=Math.max(a.topFan,rank)
      }
      if(a.stageStars>=9&&previous<9)this._事件({类型:'奇迹舞台',行动者:a.出场称呼})
    }
  }
  _明星行动初(u){
    this._舞台刷新()
    const grants = [
      ['星光舞台', u.fanStage ? 1 : 0],
      ['奇迹舞台', u.stageStars >= 9 ? 1 : 0],
      ['安可', u.pendingEncore || 0],
      ['双星同耀', u.twinAP || 0]
    ]
    for (const [来源, 数值] of grants) {
      if (!数值) continue
      u.当前行动点 += 数值
      this._事件({类型:'临时AP', 目标:u.出场称呼, 来源, 数值})
    }
    delete u.twinAP
    delete u.pendingEncore
    if(u.fanStage===3){
      const hp=this._数值(u).最大生命
      this._恢复(u,'生命',hp*.1,{目标:[u]})
      this._明星盾(u,'粉丝',hp*.15,this._场.单位.find(v=>v.档案ID==='char-oshi-ai'&&v.阵营===u.阵营))
    }
    if(u.trueLove?.ticks>0){
      this._恢复(u,'生命',u.trueLove.heal,{目标:[u]})
      u.trueLove.ticks--
    }
    if(u.miracle?.ticks>0){
      this._恢复(u,'生命',u.miracle.heal,{目标:[u]})
      this._恢复(u,'专注值',u.miracle.focus,{目标:[u]})
      u.miracle.ticks--
    }
  }
  _明星盾(t,key,n,source=null){
    t._护盾=t._护盾.filter(sh=>sh.stageKey!==key)
    t._护盾.push({stageKey:key,施加者:source?.出场称呼,来源角色ID:source?.档案ID,_状态:null,_持有者:null,数值:Math.floor(n),承伤类型:'全部',结束条件:[],技能序号:this._场.技能序号})
  }
  _明星施法(u,s,ctx){
    const t=ctx.目标[0],rank=t?.fanStage||0,top=u.topFan||0
    const m=this._数值(u).魔攻,stars=u.stageStars||0
    const lover=v=>u.onlyStar&&v?.档案ID==='player'
    const heal=m*(stars>=9?1.3:stars>=6?1.2:stars>=3?1.1:1)
    switch(s.id){
      case 'char-akane-psychological-sketch':
        if(t)(t.insight??={})[u.出场称呼]=5
        break
      case 'char-oshi-ai-encore':
        t.pendingEncore=Math.max(t.pendingEncore||0,1,(t===u?top:rank)+(lover(t)?1:0))
        break
      case 'char-oshi-ai-false-love':
        this._明星盾(t,'爱的谎言',m*(lover(t)?1.25:1)*[1.2,1.5,1.8,2.2][rank]*(stars>=9?1.3:stars>=6?1.2:1),u)
        t.loveShield={end:t._回合+2,reduce:[0,.1,.15,.2][rank]}
        break
      case 'char-oshi-ai-true-love':
        t.trueLove={ticks:2,heal:heal*(lover(t)?1.25:1)*[.6,.75,.9,1][rank],boost:rank===3?1.2:1,end:t._回合+3}
        for(const a of t.状态.filter(cleanseable).slice(0,Math.max(0,rank-1)))this._解除(t,a,ctx)
        const oldHP=t.当前资源.生命
        this._恢复(t,'生命',t.trueLove.heal,ctx)
        if(oldHP<t.当前资源.生命&&t!==u)this._事件({类型:'有效治疗',行动者:u.出场称呼,目标:t.出场称呼,演绎来源:s.演绎来源})
        break
      case 'char-oshi-ai-lie':
        if(t&&top)t.illusion={rate:[0,.05,.1,.15][top],end:t._回合+1}
        break
      case 'char-oshi-ai-idol':
        for(const v of this._场.单位.filter(存活)){
          if(v.阵营!==u.阵营||单位距(u,v)>s.范围.半径)continue
          const r=v.fanStage||0
          v.miracle={ticks:lover(v)?4:3,heal:heal*(lover(v)?1.25:1)*[.35,.5,.7,.85][r],focus:[10,15,20,30][r],bonus:[.15,.2,.25,.3][r]}
        }
        break
    }
  }
  后续落点(name){
    const u=this._单位(name)
    if(!u.followMove||u.followMove.turn!==u._回合||u.followMove.seq!==this._场.技能序号||this._场.结束||this._场.当前行动者!==name||!存活(u)||this._常驻(u,'限制移动').length)return []
    if(u.stall)return []
    return [...this._路径表({...u,当前移动额度:2}).values()].filter(path=>path.length>1&&(!u.followMove.slides||!path.some(p=>this._墙(p))&&!this._场.单位.some(v=>在场(v)&&占有(v,path.at(-1))))).map(path=>复制(path.at(-1)))
  }
  后续移动(name,p){
    return this._事务(()=>{
      const u=this._行动者(name)
      要求(u.followMove?.turn===u._回合&&u.followMove.seq===this._场.技能序号,'无后续位移')
      if(!p){delete u.followMove;return}
      要求(this.后续落点(name).some(x=>距离(x,p)===0),'非法后续落点')
      if(u.followMove.slides){
        const start={...u.位置}
        u.位置={列:p.列,行:p.行}
        if(!--u.followMove.slides)delete u.followMove
        this._事件({类型:'位移',目标:name,起点:start,终点:u.位置,来源:'错身'})
        this._舞台刷新()
        return
      }
      const remaining=u.当前移动额度
      u.当前移动额度=2
      this._移动(name,p)
      u.当前移动额度=remaining
    })
  }
  _移动(name, p) {
    delete this._单位(name).followMove
    const u = this._行动者(name); this._校验格(p, 体型(u));
    要求((u.当前移动额度 ?? 0) >= 1, '移动额度不足'); 要求(!this._常驻(u, '限制移动').length, '状态限制主动移动');
    要求(!this._arRoot(u),'咏唱或定身期间无法主动移动')
    要求(!this._异营占格(u,p),'不能停在敌方占据的格子')
    let path = this._路径表(u).get(格键(p)); 要求(path && path.length > 1, '目标格不可到达或没有发生移动');
    const stop=path.findIndex((q,i)=>i>0&&this._arStopAt(u,q))
    if(stop>=0){path=path.slice(0,stop+1);p=path.at(-1)}
    const 起点 = 复制(u.位置), cost = path.length - 1; u.面向 = 方向名称(path.at(-2), path.at(-1)); u.位置 = 复制(p); u.当前移动额度 = Math.max(0, (u.当前移动额度 ?? 0) - cost);
    this._舞台刷新()
    for(const q of path.slice(1)){this._crossBeat(u,q);if(!存活(u)){u.位置=q;break}}
    this._bandFocus(u)
    if(rubyUnit(u)){
      const steps=Math.min(cost,4-(u.starSteps||0))
      u.starSteps=(u.starSteps||0)+steps
      gainStar(u,steps*2)
    }
    this._事件({ 类型: '移动', 行动者: name, 起点, 终点: p, 路径: path, 移动额度消耗: cost, 行动消耗: 0 }); this._saekanoOnMove?.(u, path); this._arWalk(u,path.slice(1));
    if (this._叙事() || u.操控 === '是') this._场.接管操作.push({ 类型: '移动', 行动者: name, 起点, 终点: 复制(p) });
    const 沉 = u.状态.filter(s => s.名称 === '沉默');
    this._触发(u, '移动完成后', { 目标: [u], 本次移动距离: path.length - 1 });
    for (const s of 沉) this._解除(u, s, {});   // 主动移动算做完一件事，沉默解除（移动途中新挂上的不算）
    this._判定结束();
    this._舞台刷新();this._检查叙事倒下(u);
  }
  移动(name, p) { return this._事务(() => this._移动(name, p)); }
  _拖离(name, targetName) {
    const actor = this._行动者(name), target = this._单位(targetName);
    要求(actor.阵营 === target.阵营, '只能拖离己方濒死同伴');
    要求(濒死(target), '目标不处于濒死状态');
    要求(体型(actor) === 1 && 体型(target) === 1, '拖离救援仅支持1×1单位');
    要求(单位距(actor, target) === 1, '拖离对象必须位于邻格');
    要求(actor.当前行动点 >= 1, '拖离救援需要1 AP');
    要求((actor.当前移动额度 ?? 0) >= 1, '拖离救援需要1点移动额度');
    const actorFrom = 复制(actor.位置), targetFrom = 复制(target.位置);
    const dx = Math.sign(targetFrom.列 - actorFrom.列), dy = Math.sign(targetFrom.行 - actorFrom.行);
    const actorTo = { 列: actorFrom.列 - dx, 行: actorFrom.行 - dy };
    const targetTo = actorFrom;
    const occupied = (unit, pos, ignore) => this._场.单位.some(other => other !== unit && other !== ignore && 在场(other) && 重叠(unit, other, pos));
    this._校验格(actorTo, 1); this._校验格(targetTo, 1);
    要求(!this._blocked(actor,actorTo)&&!occupied(actor, actorTo, target), '拖离方向后方没有可移动空格');
    要求(!occupied(target, targetTo, actor), '救援者原位置无法安置濒死同伴');
    actor.位置 = actorTo;
    target.位置 = targetTo;this._crossBeat(actor,actorTo);this._support(actor,target)
    if (this._场.怪物盛宴配置) target.拖离者 = actor.出场称呼;
    actor.面向 = 方向名称(actorFrom, targetFrom);
    actor.当前行动点 -= 1;
    actor.当前移动额度 = Math.max(0, actor.当前移动额度 - 1);
    this._事件({ 类型: '拖离救援', 行动者: name, 目标: targetName, AP消耗: 1, 移动额度消耗: 1, 救援者起点: actorFrom, 救援者终点: actorTo, 同伴起点: targetFrom, 同伴终点: targetTo });
    this._场.接管操作.push({ 类型: '拖离救援', 行动者: name, 目标: targetName });
    this._判定结束();
    return { 成功: true, 目标: targetName, 状态: '濒死保持', 说明: '拖离只改变位置，不会自动恢复HP。' };
  }
  拖离(name, targetName) { return this._事务(() => this._拖离(name, targetName)); }
  _方向(u, s, p) {
    if (s.id === 'skill-ebina-dual-storyboard') return null;
    if (!s.范围.方向) return null;
    if (s.范围.方向 === '自身面向' && u.面向) return u.面向;
    const o = 原点(u, p), dx = p.列 - o.列, dy = p.行 - o.行;
    要求((dx === 0) !== (dy === 0), '请选择四向上的不同位置确定方向');
    return 方向名称(o, p);
  }
  _几何(u, s, p) {
    p ??= s.目标 === '自己' || s.范围.形状 === '全体' || s.范围.方向 === '自身面向' && u.面向 ? u.位置 : null;
    this._校验格(p);
    if (s.id === 'skill-ebina-dual-storyboard') {
      const pair = this._分镜搭档(u);
      要求(pair.length === 2, '需要两名在场且存活的主笔搭档');
      要求(pair.some(v => 占有(v, p)), '请选择射程内的一名主笔搭档');
    }
    if (s.范围.形状 === '位移') {
      要求(界内(u, p, this._地图()), '位移落点超出战场');
      要求(距离(u.位置, p) <= s.范围.距离, '位移落点超出距离');
      要求(!this._异营占格(u, p), '位移落点有在场的异阵营单位');
    } else {
      if (s.目标 === '自己') 要求(占有(u, p), '自身技能必须选择自身位置');
      // 单体技能点在大体型单位的任一格上，射程按它离施术者最近的一格算。
      const 占 = s.范围.形状 === '单体' ? this._场.单位.find(v => 在场(v) && 体型(v) === 2 && 占有(v, p)) : null;
      if (s.范围.形状 !== '全体' && !(isAkane(u) && s.id === analyzeId)) {
        const tactical = this._w6aStatusModifiers(u);
        const range = Number(s.射程) > 1
          ? Math.max(tactical.minimumRangedRange, Number(s.射程) + tactical.rangedRangeDelta)
          : Number(s.射程);
        要求((占 ? 单位距(u, 占) : 点距(p, u)) <= range, '目标位置超出射程');
        if(range>1&&(s.名称==='普通武器攻击'||memIndex(s))){
          const a=原点(u,p),dx=p.列-a.列,dy=p.行-a.行
          for(const wall of [...(this._场.地图.blockedCells||[]),...(this._场.地图.阻挡格||[])]){
            const x=(wall.列??wall.x)-a.列,y=(wall.行??wall.y)-a.行
            const t=(x*dx+y*dy)/(dx*dx+dy*dy)
            要求(!(t>0&&t<1&&Math.max(Math.abs(x-t*dx),Math.abs(y-t*dy))<.5),'视线被阻挡')
          }
        }
      }
    }
    return { p, 格子: this._范围(u, s, p), 面向: this._方向(u, s, p) };
  }
  // 用隔离副本展示变体，资源不足仍可查看覆盖范围。合法性在原始余额上验证。
  能力快照(name,base,options={},leading){
    const view=Object.create(this)
    view._预测=true
    view._场={...this._场,单位:this._场.单位.map(v=>v.出场称呼===name?复制(v):v)}
    const u=view._单位(name),stars=u.starlight100
    if(leading!==undefined)u.leading=leading
    if(base.starCost)u.starlight100=Math.max(stars||0,base.starCost*100)
    const aim=view.可选落点(name,base.名称,options)
    let skill=base,reason=''
    try{skill=view._扩展准备(u,base,{...(aim[0]||u.位置),...options})}catch(e){reason=e.message}
    const candidates=view._场.单位.filter(v=>在场(v)&&
      (skill.目标==='自己'?v===u:skill.目标==='友方单体'?v.阵营===u.阵营:skill.目标==='任意单体'?v!==u:v.阵营!==u.阵营)&&
      (v!==u||skill.作用自身!=='否'||skill.目标==='自己'))
    const points=aim.map(q=>({...q,...options}))
    const ordered=points.sort((a,b)=>Number(candidates.some(v=>占有(v,b)))-Number(candidates.some(v=>占有(v,a))))
    let point=ordered[0]||u.位置
    if(base.starCost)u.starlight100=stars
    for(const q of ordered.length?ordered:[u.位置]){
      try{
        const target=candidates.find(v=>占有(v,q))
        const result=view._准备(name,base.名称,q,skill.范围.形状==='单体'?target?.出场称呼:undefined)
        point=q;skill=result.s;reason='';break
      }catch(e){reason||=e.message}
    }
    if(base.starCost)u.starlight100=Math.max(stars||0,base.starCost*100)
    const impact=view.范围格(name,skill.名称,point)
    const cost=k=>Math.ceil((skill.资源消耗?.[k]||0)*view._精神倍率(u,k+'消耗倍率',1))
    return {skill:复制(skill),reason,aim,impact,ap:实际行动消耗(u,skill),mp:cost('魔力'),focus:cost('专注值')}
  }
  可选落点(name, skill, options={}) {
    try {
      const u = this._借用(name, skill) ?? this._单位(name), s = u.技能.find(s => s.名称 === skill); 要求(s, `未持有技能：${skill}`);
      if (s.用途 === '被动') return [];
      // 召唤招只列能落下的空格（2026-11-19 修：原先列出有人的格，界面默认瞄到那里就召不出来）
      const 召 = s.效果.filter(e => e.类型 === '召唤').map(e => 体型(e.召唤兽));
      const 空 = p => 召.every(n => { this._校验格(p, n); return !this._场.单位.some(v => 在场(v) && 占格键(v).some(k => Array.from({ length: n * n }, (_, i) => 格键({ 列: p.列 + i % n, 行: p.行 + Math.floor(i / n) })).includes(k))); });
      return this._所有格().filter(p => { try { this._几何(u, this._扩展准备(u,s,{...options,...p}), p); if(['char-eriri-summon-spirit','skill-megumi-quiet-slip','skill-megumi-passing-blade'].includes(s.id))this._arCheck(u,s,{...options,...p},[]);return 空(p); } catch { return false; } });
    } catch { return []; }
  }
  /** 这一招落在 p 时盖到哪些格，只算几何不校验资源。方向不成立时返回空。 */
  范围格(name, skill, p) {
    try { const u = this._借用(name, skill) ?? this._单位(name), s = u.技能.find(s => s.名称 === skill); return s ? 复制(this._范围(u, this._扩展准备(u,s,p), p)) : []; } catch { return []; }
  }
  _分镜搭档(u) {
    const names = new Set(u.ebinaPair || []);
    return this._场.单位.filter(v => v !== u && v.阵营 === u.阵营 && 存活(v) && names.has(v.出场称呼));
  }
  _分镜连线(u) {
    const pair = this._分镜搭档(u);
    if (pair.length !== 2) return [];
    // Project the same two endpoints regardless of which partner was clicked.
    // One cell per step of the long axis, like the existing beat-line projection.
    const [a, b] = pair.map(v => v.位置);
    const dx = b.列 - a.列, dy = b.行 - a.行;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    if (!steps) return [复制(a)];
    return Array.from({ length: steps + 1 }, (_, i) => ({
      列: Math.round(a.列 + dx * i / steps), 行: Math.round(a.行 + dy * i / steps)
    }));
  }
  _范围(u, s, p) {
    if(s.id==='skill-megumi-passing-blade'&&p)return this._michiruBuildDashPath(u.位置,p).slice(1)
    if(s.横列&&p){
      const horizontal=Math.abs(p.列-u.位置.列)>=Math.abs(p.行-u.位置.行)
      return this._所有格().filter(q=>horizontal?q.列===p.列&&Math.abs(q.行-p.行)<=1:q.行===p.行&&Math.abs(q.列-p.列)<=1)
    }
    if(s.id==='skill-tomo-ice-lock'&&this._arOwned(u,'frost').length)
      return this._所有格().filter(q=>this._arOwned(u,'frost').some(o=>距离(q,o.pos)<=o.radius))
    if (s.id === 'skill-ebina-dual-storyboard') return this._分镜连线(u);
    if(s.id==='ult-ryo-silent-bassline')return this._所有格().filter(q=>q.行===p.行)
    if(s.id==='skill-ryo-dual-pierce')return this._所有格().filter(q=>q.列===u.位置.列?q.行!==u.位置.行&&(q.行-u.位置.行)*(p.行-u.位置.行)>0&&Math.abs(q.行-u.位置.行)<=4:q.行===u.位置.行&&(q.列-u.位置.列)*(p.列-u.位置.列)>0&&Math.abs(q.列-u.位置.列)<=4)
    const r = s.范围;
    if(s.id===MI+'-risk-rebalance'&&u.domain)return this._所有格().filter(q=>距离(q,u.domain)<=u.domain.radius)
    if (r.形状 === '自身') return 占格(u);
    if (['单体', '位移'].includes(r.形状)) return [复制(p)];
    const dir = this._方向(u, s, p), [dx, dy] = dir ? 朝向表[dir] : [0, -1];
    const o = 原点(u, p), base = r.基准 === '自身' ? o : p;
    const center = { 列: base.列 + dx * (r.向前偏移 ?? 0), 行: base.行 + dy * (r.向前偏移 ?? 0) };
    return this._所有格().filter(q => {
      if (r.形状 === '全体') return true;
      if (r.形状 === '方形') {
        const x = q.列 - center.列, y = q.行 - center.行;
        return dir ? Math.abs(x * -dy + y * dx) <= (r.宽 - 1) / 2 && Math.abs(x * dx + y * dy) <= (r.高 - 1) / 2 : Math.abs(x) <= (r.宽 - 1) / 2 && Math.abs(y) <= (r.高 - 1) / 2;
      }
      if (['周围', '区域'].includes(r.形状)) return (r.形状 === '周围' ? 点距(q, u) : 距离(q, p)) <= 实际半径(r.半径);
      const x = q.列 - o.列, y = q.行 - o.行;
      const along = dx ? x * Math.sign(dx) : y * Math.sign(dy), side = dx ? Math.abs(y) : Math.abs(x);
      return along >= 1 && along <= r.长度 && (r.形状 === '直线' ? side <= (s.id==='ult-yumiko-solar-cannon'?1:0) : side <= along - 1);
    });
  }
  _准备(name, 技能名, p, targetName, 追加 = null) {
    const actor=this._单位(name),base=actor.技能.find(s=>s.名称===技能名)
    const breakControl=base?.id==='char-kikuri-oni-awakening'&&actingAs(actor,'char-kikuri')
    const u=追加?actor:this._行动者(name,false,breakControl);let s=base&&this._扩展准备(u,base,p); 要求(s, `未持有技能：${技能名}`);
    if (追加?.借用) 要求(u.召唤者 === 追加.借用 && 存活(u), '只能借用自己在场的召唤兽');
    if (追加) {
      要求(存活(u), '追加行动者已失去战斗能力');
      要求(!this._常驻(u, '限制行动').some(e => e.限制项目 === '反应行动'), '状态限制反应行动');
    }
    if(s.id==='kana-stage-switch')要求(actingAs(u,'char-oshi-kana')&&u.stageActed!==u._回合&&u.stageSwitchRound!==u._回合&&!追加,'切换只限加奈回合开始且每回合一次')
    要求(s.用途 !== '被动', '被动技能入战自动挂载，不能主动使用');
    if (!追加) 要求(u.当前行动点 >= 实际行动消耗(u, s), '行动点不足');
    
    if (追加?.计入行动次数 !== '否') 要求(!u.冷却[s.名称], '技能仍在冷却');
    if (追加?.资源支付 !== '免费') for (const k of ['魔力', '专注值']) {
      const multiplier = this._精神倍率(u, k === '魔力' ? '魔力消耗倍率' : '专注值消耗倍率', 1);
      const cost = Math.ceil((s.资源消耗[k] ?? 0) * multiplier);
      要求(u.当前资源[k] >= cost, `${k}不足`);
    }
    if (追加?.资源支付 !== '免费' && 生命代价(u, s)) 要求(u.当前资源.生命 > 生命代价(u, s), '生命不足');
    要求(breakControl||!this._常驻(u, '限制技能').some(e => e.技能名称列表?.includes(s.名称) || e.技能标签列表?.some(t => s.标签.includes(t))), '状态限制该技能');
    要求(!变身封招(u, s), '变身期间只能用变身后的招');
    // 带自身位移的技能在定身时不能发动（与普通移动一致），以免结算到一半才失败。
    if (this._常驻(u, '限制移动').some(x => x.限制项目 === '主动移动') && s.效果.some(e => e.类型 === '位移' && [undefined, '自己'].includes(e.作用对象))) 要求(false, '状态限制主动位移');
    if (追加?.计入行动次数 !== '否' && 实际行动消耗(u,s)>0) 要求(!s.次数限制 || s.次数限制.统计周期 === '本次技能' || (u._次数[s.名称] ?? 0) < s.次数限制.最多次数, '技能使用次数已耗尽');
    const 几何 = this._几何(u, s, p), 格子 = 几何.格子, keys = new Set(格子.map(格键)); p = 几何.p;
    // 召唤要落在空格上（预览与 AI 也照这条筛）
    for (const e of s.效果.filter(e => e.类型 === '召唤')) { const n = 体型(e.召唤兽), 落 = p ?? u.位置; this._校验格(落, n); 要求(!this._blocked({阵营:u.阵营,体型:n},落),'召唤落点受阻'); 要求(!this._场.单位.some(v => 在场(v) && 占格键(v).some(k => Array.from({ length: n * n }, (_, i) => 格键({ 列: 落.列 + i % n, 行: 落.行 + Math.floor(i / n) })).includes(k))), '召唤落点已经有人'); }
    const 圈心 = 自身范围伤害(s);
    const 合阵营 = v => 圈心 ? v.阵营 !== u.阵营 || (v !== u && s.误伤友方 === '是') : v === u ? s.作用自身 === '是' : s.目标 === '自己' ? false : s.目标.startsWith('敌方') ? (v.阵营 !== u.阵营 || s.误伤友方 === '是') : (s.目标.startsWith('友方') || s.目标.startsWith('己方')) ? v.阵营 === u.阵营 : s.目标 === '指定位置' ? v.阵营 !== u.阵营 || s.误伤友方 === '是' : true;
    let 目标 = this._场.单位.filter(v => 在场(v) && 占格键(v).some(k => keys.has(k)) && 合阵营(v));
    // A partner selects the line. Only hostile occupants receive its damage packet.
    const 分镜 = s.id === 'skill-ebina-dual-storyboard';
    if (分镜) {
      const anchor = this._分镜搭档(u).find(v => 占有(v, p));
      要求(anchor && (targetName == null || targetName === anchor.出场称呼), '目标必须是选中格内的主笔搭档');
      目标 = this._场.单位.filter(v => v.阵营 !== u.阵营 && 存活(v) && 占格键(v).some(k => keys.has(k)));
      targetName = null;
    }
    if (s.范围.形状 === '位移' && s.目标 === '自己') 目标 = [u];
    if (s.效果.some(e => e.类型 === '处决')) 要求(目标.length > 0 && 目标.every(v => v.状态.some(x => x.名称 === '失衡') && !v.处决过), '只能处决失衡的目标，一次失衡只能处决一次');
    // 以自己为中心铺开的伤害招，界面会把施放者自己当作“目标：自己”传进来；落点就是自己，按范围内的敌人结算。
    if(s.id===MI+'-risk-rebalance')目标=[u]
    if(s.id==='skill-ryo-dual-pierce')目标=目标.sort((a,b)=>单位距(u,a)-单位距(u,b)).slice(0,3)
    if (圈心 && targetName === u.出场称呼) targetName = null;
    if (targetName != null) { const v = this._单位(targetName); 要求(目标.includes(v), '指定目标不在合法范围或阵营内'); }
    if (['单体', '自身', '位移'].includes(s.范围.形状)) {
      if (s.目标 === '自己') 目标 = [u];
      else if (targetName != null) 目标 = [this._单位(targetName)];
      else { 要求(目标.length <= 1, '同格存在多个可选单位，请指定目标称呼'); 目标 = 目标.slice(0, 1); }
    }
    if(!目标.length&&s.目标==='敌方单体'&&s.名称==='普通武器攻击'){
      const x=this._场.arFields?.find(o=>o.kind==='puppet'&&o.side!==u.阵营&&o.hp>0&&同格(o.pos,p))
      if(x)s={...s,arDoll:x.id}
    }
    const obstacle=!目标.length&&s.目标==='敌方单体'&&s.名称==='普通武器攻击'&&this._pillar(p)
    if(obstacle&&obstacle.side!==u.阵营&&obstacle.hp>0)s={...s,pillarTarget:obstacle.id}
    要求(分镜 || 目标.length > 0 || s.arDoll || s.pillarTarget || s.目标 === '指定位置', '目标格没有合法单位');
    if(s.id===FR+'-execution-arc'&&目标[0]&&单位距(u,目标[0])>1)要求(目标[0].出场称呼===u.opening,'仅能突进至破绽目标')
    if(actingAs(u,FR)&&s.用途==='攻击'&&s.目标==='敌方单体')要求(目标.every(存活),'不能攻击倒地目标')
    if(s.id==='char-akane-behavior-rehearsal')要求(目标[0]?.insight?.[name]>0,'未看穿')
    if(s.id==='char-akane-dual-role')要求(目标[0]?.出场称呼!==u.akaneAnalysis.targetId&&this._借角技能(u,目标[0],p),'无合法第二角色技能')
    if(s.id==='oshi-aqua-symptomatic-care'&&p?.instanceId)要求(目标[0].状态.some(a=>a.instanceId===p.instanceId&&cleanseable(a)),'指定状态不可净化')
    if(s.id==='oshi-aqua-tactical-order')要求(['attack','defend','move'].includes(p?.mode||'attack'),'无效指令')
    if(s.ownerId==='char-oshi-aqua'&&s.id!=='oshi-aqua-emergency-care'&&s.目标==='友方单体')要求(存活(目标[0]),'目标必须存活')
    if(s.id==='char-akane-psychological-sketch')要求((目标[0]?.insight?.[u.出场称呼]||0)<5,'看穿已满')
    if(s.id==='char-oshi-ai-idol')要求(u.stageStars>=9,'未达到奇迹舞台')
    if (s.id === analyzeId) 要求(isAkane(u) && 目标.length === 1 && 目标[0] !== u && 目标[0].阵营 === u.阵营, '分析仅可选择己方其他在场单位');
    if (s.id === enactId) 要求(isAkane(u) && u.akaneAnalysis, '必须先成功分析');
    const ctx = { 目标, 技能: s, 攻击者: u, 来源类别: '主动技能' };
    const 条件上下文 = 目标.length > 1 ? 目标.map(t => ({ ...ctx, 目标: [t] })) : [ctx];
    要求(条件上下文.every(c => s.使用条件.every(rule => this._条件(rule, u, c))), '不满足技能使用条件');
    if(memIndex(s))要求(u.档案ID==='char-oshi-mem'||isAkane(u)&&u.akaneAnalysis?.active&&(s.dualBorrow||s.演绎来源===u.akaneAnalysis.targetId),'无有效运营能力')
    if(memIndex(s)>=3)要求(this._运营计划(u,s,目标[0],p?.instanceId,p?.receiverNames).length,'没有合法运营目标')
    if(s.id==='ult-ikuyo-solar-encore'||s.id==='char-ryo-beg-ap')要求(存活(目标[0]),'请选择存活的友方')
    if(s.id==='char-nijika-warm-cue')要求(存活(目标[0]),'需要存活队友')
    if(s.dash&&目标[0]&&单位距(u,目标[0])>1){
      s.landing=this._所有格().filter(q=>!this._异营占格(u,q)&&单位距(u,目标[0],q)===1).sort((a,b)=>距离(a,u.位置)-距离(b,u.位置))[0]
      要求(s.landing,'没有突进落点')
    }
    this._arCheck(u,s,p,目标);
    this._检查友伤(s.效果, u, ctx, 目标);
    return { u, s, p, 格子, 目标, 面向: 几何.面向 };
  }
  _伤害权限(owner, target, skill) {
    if (owner === target) 要求(skill?.作用自身 === '是', '主动自伤必须开启作用自身：是');
    else if (owner.阵营 === target.阵营) 要求(skill?.误伤友方 === '是', '对友方造成技能伤害必须开启误伤友方：是');
  }
  _检查友伤(effects, owner, ctx, defaults) {
    for (const e of effects) {
      const targets = this._对象(e.作用对象, owner, ctx, defaults, null, e.记录名称 ?? e.单位名称, e.范围);
      if (e.类型 === '造成伤害') for (const t of targets) this._伤害权限(owner, t, ctx.技能);
      if (e.类型 === '条件执行') for (const t of targets) {
        const c = e.作用对象 === undefined && targets.length > 1 ? { ...ctx, 目标: [t] } : ctx;
        this._检查友伤(this._条件(e.条件, owner, c) ? e.满足时 : e.不满足时, owner, c, [t]);
      }
    }
  }
  预览(name, skill, p, target, includeEvents = false) {
    let 格子 = [];
    const 兽 = this._借用(name, skill), 施 = 兽 ? 兽.出场称呼 : name, 追 = 兽 ? { 借用: name } : null;
    try { const u = this._单位(施), s = u.技能.find(s => s.名称 === skill); if (s) 格子 = this._范围(u, s, p ?? u.位置); } catch { /* 无法确定方向时不伪造范围。 */ }
    try {
      const x = this._准备(施, skill, p, target, 追);
      const result = this.预测行动(name, skill, p, target);
      const 主目标 = x.s.id === 'skill-ebina-dual-storyboard' ? this._分镜搭档(x.u).find(v => 占有(v, x.p))?.出场称呼 : x.目标[0]?.出场称呼;
      return { 主目标,...(includeEvents&&result.成功?{预览事件:result.事件}:{}),合法: result.成功, 原因: result.成功 ? '' : result.错误, 格子: 复制(x.格子), 目标: memIndex(x.s)>=3?this._运营计划(x.u,x.s,x.目标[0],p?.instanceId,p?.receiverNames).map(r=>r.x.出场称呼):x.目标.map(u => u.出场称呼), ...this._位移显示(result, name, x.格子) };
    }
    catch (e) { return { 合法: false, 原因: `无法施放：${e.message}`, 格子: 复制(格子), 目标: [] }; }
  }
  _施放(name, skill, p, target, 追加 = null) {
    const { u, s, 目标, 面向, p: 落点, 格子 } = this._准备(name, skill, p, target, 追加);
    const 借用者 = 追加?.借用 ? this._单位(追加.借用) : null, 主动 = !追加 || !!借用者;
    const before = 主动 && (this._叙事() || (借用者 ?? u).操控 === '是') ? this.获取状态() : null;
    if (面向) u.面向 = 面向;
    const hpBefore=new Map(this._场.单位.map(v=>[v,v.当前资源.生命/this._数值(v).最大生命]))
    const starSnapshot=rubyUnit(u)?starRate(u):0
    const seq = ++this._场.技能序号;
    const priorAP=u.当前行动点,支付={}
    if (!追加) u.当前行动点 -= 实际行动消耗(u, s);
    支付.AP=priorAP-u.当前行动点

    // 每场第一次展开领域不占行动点（用户定），展开过就照常扣
    if (!追加 && s.用途 === '领域') u.领域已展开 = true;
    if (追加?.资源支付 !== '免费') {
      for (const k of ['魔力', '专注值']) {
        const multiplier = this._精神倍率(u, k === '魔力' ? '魔力消耗倍率' : '专注值消耗倍率', 1);
        const old=u.当前资源[k]
        u.当前资源[k] -= Math.ceil((s.资源消耗[k] ?? 0) * multiplier);
        支付[k]=old-u.当前资源[k]
      }
      this._bandCost(u,s)
    const 血 = 生命代价(u, s);
      if (血) { u.当前资源.生命 -= 血; this._事件({ 类型: '生命代价', 目标: name, 技能名称: s.名称, 数值: 血 }); }
    }
    const 计数 = 追加?.计入行动次数 !== '否';
    if (计数) u.冷却[s.名称] = s.冷却回合;
    for (const v of this._场.单位) this._重置(v, '技能开始', 计数);
    if (计数) u._次数[s.名称] = (u._次数[s.名称] ?? 0) + 1;
    const damage = s.效果.find(e => e.类型 === '造成伤害');
    this._事件({ 类型: '技能', 支付,技能ID:s.id,行动者: name, 技能名称: s.显示名称??s.名称, ...(s.演绎来源 ? {演绎来源:s.演绎来源}:{}), 目标: 目标.map(v => v.出场称呼), 元素: damage?.元素 ?? '无', 伤害类型: damage?.伤害类型 ?? null,
      演出段数: damage?.段数 ?? 1, 演出范围:复制(s.范围),
      // 界面演范围招要照着真实打击范围画：这一招盖到的格、落点、朝向与出手时站的位置（只供演出读）
      格子: 复制(格子), 落点: 落点 ? 复制(落点) : null, 面向: 面向 ?? null, 施术位置: 复制(u.位置) });
    // 闪避：对手的主动出手按目标逐个判定，闪开的人这一招对他落空（追加行动属于反击、追击一类，不判）。
    if(目标[0]&&[FR+'-amethyst-finale',FR+'-execution-arc',FR+'-cross-slash'].includes(s.id)){
      const victim=目标[0]
      if(s.id.endsWith('finale'))this._标隙(u,victim)
      this._安全步(u,victim.位置,3)
      if(s.id.endsWith('slash')){
        const dx=Math.sign(victim.位置.列-u.位置.列),dy=Math.sign(victim.位置.行-u.位置.行)
        const q={列:victim.位置.列+dx,行:victim.位置.行+dy}
        if(!this._blocked(u,q)&&!u.stall&&!this._常驻(u,'限制移动').length&&this._所有格().some(p=>同格(p,q))&&!this._场.单位.some(v=>在场(v)&&同格(v.位置,q))){u.位置=q;this._crossBeat(u,q)}
      }
    }
    const rateBefore=starSnapshot
    const 沉 = 追加 ? [] : u.状态.filter(x => x.名称 === '沉默');   // 本人主动出招做完就解除出招前已有的沉默；追加招不算
    const operation=memIndex(s)>=3?this._运营计划(u,s,目标[0],p?.instanceId,p?.receiverNames):null
    if(s.landing)this._bandMove(u,s.landing,{技能:s})
    const start = this._场.事件.length, 闪避者 = !主动 ? [] : (operation?.map(r=>r.x)??目标).filter(t => this._闪避(t, u, s, seq)).map(t => t.出场称呼);
    if(主动&&含伤害(s.效果))for(const n of new Set(闪避者)){
      const v=this._单位(n)
      if(rubyUnit(v)&&v.阵营!==u.阵营)gainStar(v,10)
    }
    for(const n of 闪避者)this._arDodged(this._单位(n),u,s)
    for (const n of 闪避者) this._事件({ 类型: '闪避', 行动者: name, 目标: n, 技能名称: s.名称 });
    for (const n of 闪避者) this._反击(this._单位(n), u, '闪避', 0, { 技能: s, 技能序号: seq });
    const ctx = { 目标: 目标.filter(t => !闪避者.includes(t.出场称呼)), 技能: s, 技能序号: seq, 落点: 复制(落点), 施术位置: 复制(u.位置), 攻击者: u, 来源类别: '主动技能', 闪避者 };
    this._arBefore(u,s,ctx,落点);
    // The main and combo effects share one attack packet, including the imitation budget.
    const combo = !追加 && s.架势 && this._常驻(u, '架势').some(e => e.系列 === s.架势) && u.架势序?.系列 === s.架势 && u.架势序?.序 === s.招序 - 1;
    if ((s.演绎来源||u.selfForm&&s.id!=='char-akane-solo-finale')&&s.名称!=='普通武器攻击') {
      ctx.攻击包 = { id: `${this._场.战斗名称}:${seq}:演绎`, 初始濒死: new Set(this._场.单位.filter(濒死).map(v=>v.出场称呼)), 魔力融入: this._演绎段数([...s.效果,...(combo?s.连段效果??[]:[])],u,ctx,目标), 已融入:{}, 融入余数:{} };
    }
    this._触发(u, '技能开始', ctx);
    // 攻击包开始：每次含伤害的技能行动只触发一次，先于所有命中段结算；多段/多目标仍属于同一攻击包。
    if (含伤害(s.效果) || 含伤害(s.连段效果 ?? [])) this._触发(u, '攻击包开始', ctx);
    ctx.arc={};ctx.extraAction=!!追加;ctx.memResults=[];ctx.命中单位=[]
    if(['kana-active-03','oshi-ruby-dream-meteor'].includes(s.id)&&主动)u.followMove={turn:u._回合,seq}
    else delete u.followMove
    if(actingAs(u,'char-oshi-aqua'))ctx.debuffs=Object.fromEntries(this._场.单位.map(t=>[t.出场称呼,badCount(t)]))
    if(主动&&含伤害(s.效果)){
      ctx.transfers=[]
      this._保护选择(u,ctx)
    }
    if(主动&&!['char-akane-enact','char-akane-analyze','kana-stage-switch'].includes(s.id))u.stageActed=u._回合
    if(s.id==='kana-stage-switch'){
      u.stageSwitchRound=u._回合;
      u.leading=!u.leading;delete u.kanaSupport
      if(u.leading)for(const v of this._场.单位)if(v.nextBoost?.encore)v.nextBoost.encore=false
      u.chain=u.leading?this._同台(u).initial:0
      this._事件({类型:'临场切换',行动者:name,模式:u.leading?'主角':'配角',连演:u.chain})
    }
    if(memIndex(s)>=3){
      this._运营(u,s,ctx,operation.filter(r=>!闪避者.includes(r.x.出场称呼)))
    }else {
      const t=ctx.目标[0], round=this._场.轮次
      const history=t?.teamHits?.round===round && t.teamHits.side===u.阵营 ? t.teamHits.names : []
      let extra=0
      if(t){
        if(s.id==='kana-active-05'&&u.leading&&u.chain>=2)extra=.6
        if(s.id==='kana-active-04' && (u.leading ? u.chain>=2 : history.some(n=>n!==name)))extra=.7
        if(s.id==='kana-active-07' && (u.leading ? u.chain>=3 : history.filter(n=>n!==name).length>=2))extra=.9
        if(s.id==='oshi-aqua-azure-star-combo' && t.tacticalGap)extra=.7
        if(s.id==='oshi-ruby-starlight-duet' && t.aquaHitRound===round)extra=.85
      }
      if(s.id==='char-oshi-ai-lie'||s.id==='char-oshi-ai-idol'){
        const power=(s.id.endsWith('lie')?[1,1.15,1.35,1.6]:[0,1.8,2.2,2.6])[u.topFan||0]
        this._执行([{...s.效果[0],威力:power}],u,ctx,目标)
      }else this._执行(extra?[...s.效果,{...s.效果[0],威力:extra,段数:1}]:s.效果,u,ctx,目标)
      if(s.id?.startsWith('char-oshi-ai-')||s.id==='char-akane-psychological-sketch')this._明星施法(u,s,ctx)
      if(s.starCost)u.starlight100-=100*s.starCost
      this._扩展结算(u,s,ctx,p,hpBefore)
      this._舞台刷新()
      if(主动 && !s.演绎来源 && u.召唤兽!=='是')for(const x of new Set(ctx.命中单位)){
        if(x.阵营===u.阵营)continue
        if(x.teamHits?.round!==round||x.teamHits.side!==u.阵营)x.teamHits={round,side:u.阵营,names:[]}
        for(const other of x.teamHits.names)if(other!==name)this._事件({类型:'协同攻击',行动者:name,协助者:other,目标:x.出场称呼,演绎来源:s.演绎来源})
        if(!x.teamHits.names.includes(name))x.teamHits.names.push(name)
        if(actingAs(u,'char-oshi-aqua'))x.aquaHitRound=round
        if(s.id==='oshi-aqua-precision-entry'&&存活(x)){
          x.tacticalGap={source:name,end:(x._回合||0)+1}
          this._事件({类型:'战术破绽',行动者:name,目标:x.出场称呼})
        }
      }
    }
    if(主动){
      for(const {x,a,fresh} of ctx.memResults)if(fresh&&x!==u&&x.阵营===u.阵营&&memEffects(a).some(e=>delta(e)>0))
        this._事件({类型:'有效协助',行动者:u.出场称呼,目标:x.出场称呼,演绎来源:s.演绎来源,instanceId:a.instanceId})
      if(rubyUnit(u)&&ctx.命中单位.length){
        gainStar(u,u.starAttacked?12:8,rateBefore)
        u.starAttacked=true
        this._事件({类型:'星光',行动者:name,余额:u.starlight100/100})
      }
      const ruby=this._场.单位.find(v=>v.阵营===u.阵营&&存活(v)&&v.档案ID==='char-oshi-ruby')
      if(ruby?.档案ID==='char-oshi-ruby'&&!s.演绎来源){
        const boosted=ruby.rubyGrowth&&familyActive(this._场,ruby)
        if(actingAs(u,'char-oshi-aqua')&&ctx.命中单位.length&&ruby.aquaStarRound!==this._场.轮次){
          fixedStar(ruby,boosted?15:10);ruby.aquaStarRound=this._场.轮次
        }
        if(u.档案ID==='char-oshi-ai'&&ctx.目标.includes(ruby)&&['char-oshi-ai-encore','char-oshi-ai-false-love','char-oshi-ai-true-love'].includes(s.id))fixedStar(ruby,boosted?10:5)
        if(ruby.twinStars&&u.档案ID==='player'){
          const assist=ctx.memResults.some(x=>x.x===ruby&&x.fresh)
          if((assist||ctx.命中单位.length)&&ruby.playerStarRound!==this._场.轮次){fixedStar(ruby,10);ruby.playerStarRound=this._场.轮次}
          if(assist&&ruby.playerFocusRound!==this._场.轮次){this._恢复(ruby,'专注值',10,ctx);ruby.playerFocusRound=this._场.轮次}
        }
        if(ruby.twinStars&&u===ruby&&s.id==='oshi-ruby-supernova'){
          const player=this._场.单位.find(v=>v.档案ID==='player'&&存活(v)&&v.阵营===u.阵营)
          if(player)player.twinAP=1
        }
      }
      this._运营结算(u,ctx);this._加奈联动(u,ctx)
      if(ctx.命中单位.length){delete u.nextBoost;delete u.finaleGift}
    }
    // 架势连段：架势在身、上一招是同系列的前一式，就接上连段效果；用了别的招，招序从头算。
    if (!追加) {
      const 势 = s.架势 && this._常驻(u, '架势').some(e => e.系列 === s.架势), 前 = u.架势序;
      if (势 && s.连段效果?.length && 前?.系列 === s.架势 && 前.序 === s.招序 - 1) {
        this._事件({ 类型: '连段', 行动者: name, 技能名称: s.名称, 架势: s.架势, 招序: s.招序 });
        this._执行(s.连段效果, u, ctx, 目标);
      }
      u.架势序 = 势 && s.招序 ? { 系列: s.架势, 序: s.招序 } : null;
    }
    this._风弧技能(u,s,ctx,p)
    ctx.actualMP=支付.魔力||0
    this._bandAfter(u,s,ctx,落点); this._saekanoAfter(u,s,ctx,落点); this._oregairuAfter(u,s,ctx,落点); this._exp31After(u,s,ctx,落点); this._oshiBasicSynergy(u,s,ctx)
    this._触发(u, '技能结束', ctx);
    for (const x of 沉) this._解除(u, x, ctx);
    if (this._场.事件.slice(start).some(e => e.类型 === '伤害' && e.行动者 === name)) for (const s of [...u.状态]) if (['集中', '致盲'].includes(s.名称)) this._解除(u, s, ctx);
    for (const v of this._场.单位) this._结束状态(v, '本次技能结束', ctx, s => s._技能序号 === seq);
    if (before) this._记录技能操作(借用者?.出场称呼 ?? name, s.名称, before, this._场.事件.slice(start));
    // 追加技能的即时链先完整结算，胜负与接管回报只由最外层动作封存。
    if (主动) { this._判定结束(); this._检查叙事倒下(借用者 ?? u); }
    if (主动 && s.id === analyzeId && !immersed(u) && !this._场.结束 && this._场.当前行动者 === name && this._场.阶段 === '行动中') this._结束行动(name);
    // 被夺取行动打断：这一招放完回合就结束
    if (主动 && !this._场.结束 && this._场.插队?.length && this._场.当前行动者 === name && this._场.阶段 === '行动中' && !this._叙事()) this._结束行动(name);
  }
  预测行动(name, skill, p, target) {
    const 副本 = Object.assign(Object.create(Object.getPrototypeOf(this)), structuredClone(this), { _预测: true });
    const result = 副本.行动(name, skill, p, target);
    let cells = [];
    try { const 施 = this._借用(name, skill) ?? this._单位(name); cells = this._范围(施, 施.技能.find(s => s.名称 === skill), p ?? 施.位置); } catch { /* 非法技能保留标准失败结果。 */ }
    return { ...result, ...this._位移显示(result, name, cells) };
  }
  _位移显示(result, name, cells) {
    const 位移 = result.事件.filter(e => e.类型 === '位移').map(({ 目标, 起点, 终点, 强制, 撞击 }) => ({ 目标, 起点, 终点, 强制, 撞击 }));
    if (!result.成功 || !位移.length) return {};
    const last = 位移.findLast(e => e.目标 === name) ?? 位移.at(-1);
    const 格子 = [...new Map([...cells, ...位移.map(e => e.终点)].map(p => [格键(p), p])).values()];
    return 复制({ 位移, 落点: last.终点, 格子 });
  }
  /** 借用：自己没有这招、在场的召唤兽有，就由召唤兽出手（射程、范围、数值、魔力与冷却都是召唤兽的），行动点由召唤者付；召唤兽不移动。 */
  _借用(name, skill) {
    const u = this._场.单位.find(v => v.出场称呼 === name);
    if (!u || u.技能.some(s => s.名称 === skill)) return null;
    return this._场.单位.find(v => 存活(v) && v.召唤者 === name && v.技能.some(s => s.名称 === skill)) ?? null;
  }
  _借用施放(name, 兽, skill, p, target) {
    const u = this._行动者(name), s = 兽.技能.find(x => x.名称 === skill);
    // 行动点照召唤者自己出招的规矩算：消耗全部行动点按召唤者剩下的，领域第一次免费、0 点招每回合有上限
    const 耗 = 实际行动消耗(u, s);
    要求(u.当前行动点 >= 耗, '行动点不足');
    u.当前行动点 -= 耗;

    if (s.用途 === '领域') u.领域已展开 = true;
    this._施放(兽.出场称呼, skill, p, target, { 借用: name });
  }
  行动(name, skill, p, target) {
    const 兽 = this._借用(name, skill);
    return this._事务(() => 兽 ? this._借用施放(name, 兽, skill, p, target) : this._施放(name, skill, p, target));
  }
  _检查叙事倒下(u) {
    if (this._叙事() && !this._场.结束 && !存活(u)) { this._场.阶段 = '行动结束前'; this._场.等待正文 = true; }
  }
  _记录技能操作(name, skill, before, events) {
    const results = new Map(), actor = this._单位(name);
    const row = name => { if (!results.has(name)) results.set(name, { 目标: name }); return results.get(name); };
    for (const e of events) {
      if (!e.目标 || typeof e.目标 !== 'string') continue;
      if (e.类型 === '伤害') {
        const r = row(e.目标);
        for (const k of ['生命损失', '护盾损失']) if (e[k]) r[k] = (r[k] ?? 0) + e[k];
        if (e.目标 !== name && this._单位(e.目标).阵营 === actor.阵营 && e.行动者 === name) r.友伤 = '是';
        if (e.来源类别 !== '主动技能') (r.来源 ??= []).push({ 行动者: e.行动者, 名称: e.技能名称, 生命损失: e.生命损失, 护盾损失: e.护盾损失 });
      } else if (e.类型 === '恢复' && e.数值) {
        const rs = row(e.目标).恢复 ??= [], old = rs.find(v => v.资源 === e.资源);
        if (old) old.数值 += e.数值; else rs.push({ 资源: e.资源, 数值: e.数值 });
      } else if (e.类型 === '护盾' && e.数值) row(e.目标).获得护盾 = (row(e.目标).获得护盾 ?? 0) + e.数值;
      else if (e.类型 === '驱散' || e.类型 === '侵蚀驱散') (row(e.目标).被驱散 ??= []).push(e.状态名称);
      else if (e.类型 === '状态抵抗' || e.类型 === '效果抵抗') (row(e.目标).抵抗 ??= []).push(e.状态名称 ?? 抵抗称呼[e.效果类型] ?? e.效果类型);
      else if (e.类型 === '状态解除' && e.原因 === '驱散') continue;   // 记在「被驱散」里
      else if (['状态施加', '状态解除'].includes(e.类型)) {
        const s = this._单位(e.目标).状态.find(s => s.名称 === e.状态名称);
        (row(e.目标).状态变化 ??= []).push({ 名称: e.状态名称, 变化: e.类型 === '状态施加' ? '施加' : '解除', ...(s ? { 剩余回合: s.剩余回合, 层数: s.层数, 生效: s.生效 } : {}) });
      } else if (e.类型 === '位移') {
        const r = row(e.目标);
        r.位移 = { 起点: r.位移?.起点 ?? 复制(e.起点), 终点: 复制(e.终点) };
      } else if (e.类型 === '死亡') row(e.目标).结果 = '失去战斗能力';
      else if (e.类型 === '复活') row(e.目标).复活 = { 名称: e.名称, 第几条命: e.第几条命, 剩余: e.剩余, 说明: e.说明 };
      else if (e.类型 === '闪避') row(e.目标).闪避 = '是';
    }
    for (const old of before.单位) {
      const u = this._单位(old.出场称呼), now = this._数值(u), changes = [];
      for (const k of 属性表) if (old.当前数值[k] !== now[k]) changes.push({ 项目: k, 原值: old.当前数值[k], 现值: now[k] });
      // 上限代价夹血不是受击；仅在上限变化时另记当前资源变化。
      for (const k of ['生命', '魔力', '专注值']) if (old.当前数值[`最大${k}`] !== now[`最大${k}`] && old.当前资源[k] !== u.当前资源[k]) changes.push({ 项目: `当前${k}`, 原值: old.当前资源[k], 现值: u.当前资源[k] });
      if (changes.length) row(u.出场称呼).数值变化 = changes;
    }
    this._场.接管操作.push({ 类型: '技能', 行动者: name, 技能名称: skill, 目标结果: [...results.values()] });
  }
}

return {移动与施放部分};
})();


const 模块6=(()=>{
// 效果结算：对象、数值来源、条件、伤害、恢复、位移、状态的施加与解除、触发与计时。
const { 保底伤害, 行动点威力倍率, 状态强度, 规范状态, 复制, 要求, 距离, 同格, 在场, 濒死, 濒死状态, 存活, 体型, 单位距, 重叠, 界内, 原点, 周期表, 常驻类型, 方向名称, 主轴, 形态效果, 开放列表, 目标条件, 目标分支, 规范技能, 撞击伤害, 失衡上限, 处决比例, 处决技能, 是侵蚀属性, 是增益, 可驱散, 闪避上限, 格键, 占格键, 实际半径, 含伤害 }=模块3;
/** 这一下掉的血占持有者最大生命的百分之几（取整），给“每损失一成生命攒一层”这类叠层用。 */
const 生命损失百分比 = (u, ctx, eng) => Math.floor((ctx.本次生命损失 ?? 0) * 100 / Math.max(1, eng._数值(u).最大生命));

class 效果结算部分 {
  _oshiBasicSynergy(u, s, ctx) {
    if (!u || !存活(u) || !s || s.名称 !== '普通武器攻击' || !ctx?.命中单位?.length) return;
    const target = ctx.命中单位.find(存活) || ctx.命中单位[0];
    if (!target) return;
    const turnKey = `${this._场.轮次}:${this._场.回合序号}:${u._回合 || 0}`;
    const firstThisTurn = u._oshiBasicTurn !== turnKey;
    switch (s.id) {
      case 'char-oshi-ai-basic-scepter': {
        this._恢复(u, '专注值', 5, ctx);
        this._恢复(u, '魔力', 5, ctx);
        if (firstThisTurn) {
          u._oshiBasicTurn = turnKey;
          const fans = this._场.单位
            .filter(v => 存活(v) && v.阵营 === u.阵营 && v !== u && v.召唤兽 !== '是' && (v.fanStage || 0) > 0 && 单位距(u, v) <= 4)
            .sort((a, b) => (a.当前资源.生命 / Math.max(1, this._数值(a).最大生命)) - (b.当前资源.生命 / Math.max(1, this._数值(b).最大生命)));
          const ally = fans[0] || u;
          this._明星盾(ally, '星芒薄盾', this._数值(u).魔攻 * 0.25, u);
        }
        break;
      }
      case 'char-akane-basic-grimoire': {
        if (存活(target)) {
          target.insight ??= {};
          const cur = target.insight[u.出场称呼] || 0;
          if (cur < 5) target.insight[u.出场称呼] = cur + 1;
        }
        this._恢复(u, '魔力', 4, ctx);
        break;
      }
      case 'char-oshi-aqua-basic-sword': {
        this._恢复(u, '专注值', 5, ctx);
        this._恢复(u, '魔力', 4, ctx);
        const maxPlans = (u.aquaGrowth && familyActive(this._场, u)) ? 4 : 3;
        if (u._aquaBasicPlanRound !== this._场.轮次 && (u.plans || 0) < maxPlans) {
          u.plans = (u.plans || 0) + 1;
          u._aquaBasicPlanRound = this._场.轮次;
        }
        break;
      }
      case 'char-oshi-ruby-basic-rapier': {
        this._恢复(u, '专注值', 5, ctx);
        if (firstThisTurn) {
          u._oshiBasicTurn = turnKey;
          u.当前移动额度 = (u.当前移动额度 || 0) + 1;
        }
        break;
      }
      case 'char-oshi-kana-basic-sword': {
        if (u.leading) {
          this._恢复(u, '专注值', 5, ctx);
          if (firstThisTurn) {
            u._oshiBasicTurn = turnKey;
            if ((u.chain || 0) < 3) u.chain = (u.chain || 0) + 1;
          }
        } else {
          if (存活(target)) {
            u.kanaSupport = target.出场称呼;
            u.supportEnd = (u._回合 || 0) + 1;
          }
          this._恢复(u, '魔力', 4, ctx);
        }
        break;
      }
      case 'char-oshi-mem-basic-wand': {
        this._恢复(u, '专注值', 5, ctx);
        this._恢复(u, '魔力', 4, ctx);
        const hasDebuff = badCount(target) > 0 || (target.状态 || []).some(a => a.生效 && a.memMark && a.名称 === '捣乱');
        if (firstThisTurn && hasDebuff) {
          u._oshiBasicTurn = turnKey;
          const cheered = this._场.单位.find(v => 存活(v) && v.阵营 === u.阵营 && v !== u && 单位距(u, v) <= 3 && (v.状态 || []).some(a => a.生效 && a.memMark && a.名称 === '应援'));
          this._恢复(cheered || u, '专注值', 4, ctx);
        }
        break;
      }
      case 'char-oshi-miyako-basic-bangle': {
        this._恢复(u, '专注值', 5, ctx);
        this._恢复(u, '魔力', 4, ctx);
        if (firstThisTurn && this._风阵内(u, target)) {
          u._oshiBasicTurn = turnKey;
          if (存活(target)) this._累计失衡(target, 6, u, ctx);
          this._风盾(u, u, '风幕薄盾', 0.25, 2);
        }
        break;
      }
      case 'char-oshi-frill-basic-blade': {
        this._恢复(u, '专注值', 6, ctx);
        if (存活(target)) {
          if (ctx.arc?.markHit || u.opening === target.出场称呼) {
            this._累计失衡(target, 8, u, ctx);
          } else if (!u.opening) {
            this._标隙(u, target);
          }
        }
        break;
      }
    }
  }
  _风阵内(m,t){return !!m.domain&&存活(m)&&距离(m.domain,t.位置)<=m.domain.radius}
  _同伴(u,id){return this._场.单位.find(v=>v.档案ID===id&&v.阵营===u.阵营&&存活(v))}
  _风盾(m,t,key,ratio,turns=1){
    if(!存活(t))return
    const amount=Math.max(Math.floor(this._数值(m).魔攻*ratio),...t._护盾.filter(sh=>sh.windKey===key&&sh.windSource===m.出场称呼).map(sh=>sh.数值))
    const same=t._护盾.filter(sh=>sh.windKey===key&&sh.windSource!==m.出场称呼)
    if(same.some(sh=>sh.数值>amount||sh.数值===amount&&!actingAs(m,MI)))return
    t._护盾=t._护盾.filter(sh=>sh.windKey!==key)
    this._明星盾(t,key+':'+m.出场称呼,amount,m)
    Object.assign(t._护盾.at(-1),{windSource:m.出场称呼,windKey:key,windEnd:t._回合+turns-Number(t.出场称呼===this._场.当前行动者)})
    this._事件({类型:'护盾',行动者:m.出场称呼,目标:t.出场称呼,名称:key,数值:amount})
  }
  _风源(t){
    return this._场.单位.filter(m=>存活(m)&&m.阵营===t.阵营&&t._护盾.some(s=>s.windSource===m.出场称呼&&s.数值>0))
  }
  _逆风(m,t){
    if(!存活(t)||t.galeRound===this._场.轮次)return
    t.galeRound=this._场.轮次;t.gale=m.windPlus?.15:.1;t.galeUntil=t._回合+1
    this._事件({类型:'逆风',行动者:m.出场称呼,目标:t.出场称呼})
  }
  _展阵(m,p,radius=2){
    m.domain={列:p.列,行:p.行,radius,left:m.windPlus?4:3}
    this._事件({类型:'风障领域',行动者:m.出场称呼,落点:{...m.domain}})
  }
  _标隙(u,t=null,range=Infinity){
    const enemy=t||this._场.单位.filter(v=>存活(v)&&v.阵营!==u.阵营&&单位距(u,v)<=range).sort((a,b)=>单位距(u,a)-单位距(u,b))[0]
    u.opening=enemy?.出场称呼||null;u.markTurns=enemy?2:0
    if(enemy)this._事件({类型:'破绽',行动者:u.出场称呼,目标:u.opening})
  }
  _风弧入场(u){
    if(!存活(u))return
    if(actingAs(u,MI)){
      u.windPlus=actingAs(u,MI)&&!!(u.characterArtifactUnlocks?.['miyako-berrypro-seal']||u.akaneAnalysis?.growth?.windPlus)
      this._展阵(u,u.位置);this._风盾(u,u,'自持风幕',.8,2)
    }
    if(actingAs(u,FR)){
      u.edgePlus=u.档案ID===FR&&!!u.characterArtifactUnlocks?.['frill-amethyst-brooch']
      this._标隙(u)
    }
  }
  _风弧轮初(){
    for(const m of this._场.单位.filter(t=>存活(t)&&actingAs(t,MI))){
      const p=this._同伴(m,'player'),s=this._同伴(m,'char-shizuka'),r=this._场.轮次
      if(m.windBond&&s&&m.chapelRound!==r){m.chapelRound=r;this._恢复(m,'魔力',8,{})}
      if(m.windLove&&p&&m.giftRound!==r&&(this._风阵内(m,p)||单位距(m,p)<=4)){
        m.giftRound=r;this._风盾(m,p,'并肩',.55)
      }
    }
  }
  _风弧回合(u){
    if(actingAs(u,FR)){u.kills=0;this._标隙(u)}
    if(actingAs(u,MI))this._风盾(u,u,'自持风幕',.8,2)
    const areas=this._场.单位.filter(m=>this._风阵内(m,u))
    const strength=m=>this._数值(m).魔攻*(m.windPlus?.55:.4)
    const ally=areas.filter(m=>m.阵营===u.阵营).sort((a,b)=>strength(b)-strength(a)||Number(actingAs(b,MI))-Number(actingAs(a,MI)))[0]
    if(ally){this._风盾(ally,u,'风障薄盾',ally.windPlus?.55:.4);u.当前移动额度++}
    const slow=Number(areas.some(m=>m.阵营!==u.阵营))+Number(!!u.gale)+Number(!!u.stall)
    if(slow&&u.当前移动额度>0)u.当前移动额度=Math.max(1,u.当前移动额度-slow)
  }
  _风弧结束(u){
    if(u.domain&&--u.domain.left<=0)delete u.domain
    if(u.markTurns&&--u.markTurns===0)u.opening=null
    u._护盾=u._护盾.filter(s=>s.windEnd==null||s.windEnd>u._回合)
    for(const k of ['gale','stall','blindWind','pressure','windDefense','bastion','tear','calm','sharp','keen'])
      if(u[k+'Until']<=u._回合)delete u[k]
  }
  _墙(p){
    const map=this._场.地图
    return [...(map.blockedCells||[]),...(map.阻挡格||[])].some(w=>(w.列??w.x)===p.列&&(w.行??w.y)===p.行)
  }
  _安全步(u,goal,steps,away=false,actor=null){
    if(!存活(u)||!goal||u.stall||this._常驻(u,'限制移动').length)return
    const from={...u.位置}
    for(let i=0;i<steps;i++){
      const [dx,dy]=away?主轴(goal,u.位置):主轴(u.位置,goal)
      if(!dx&&!dy)break
      const p={列:u.位置.列+dx,行:u.位置.行+dy}
      if(!界内(u,p,this._地图())||this._blocked(u,p)){
        const pillar=this._pillar(p)
        if(actor)this._onKnockbackCollide({actor,target:u,pillar,obstacleType:pillar?'pillar':'wall'})
        break
      }
      if(this._场.单位.some(v=>v!==u&&在场(v)&&重叠({...u,位置:p},v)))break
      u.位置=p
      this._crossBeat(u,p)
      if(!存活(u))break
    }
    if(距离(from,u.位置))this._事件({类型:'位移',目标:u.出场称呼,起点:from,终点:{...u.位置}})
  }
  _风弧技能(u,s,ctx,p){
    const arc=ctx.arc||ctx
    const t=ctx.目标[0],id=s.id,f=this._场,hits=[...new Set(ctx.命中单位)]
    const status=(v,k,n)=>{v[k]=true;v[k+'Until']=v._回合+n}
    const clean=v=>{
      const a=v.状态.find(cleanseable)
      if(a)this._解除(v,a,ctx)
      else for(const k of ['gale','pressure','stall','blindWind','tear'])if(v[k]){delete v[k];break}
    }
    if(id===MI+'-wind-veil'&&t){
      this._风盾(u,t,'风幕护持',1.3,2);if(this._风阵内(u,t))status(t,'windDefense',2)
    }
    if(id===MI+'-set-domain'||id===MI+'-crimson-bastion'){
      const big=id.endsWith('bastion')
      this._展阵(u,big?u.位置:p,big?3:2)
      for(const v of f.单位.filter(v=>v.阵营===u.阵营&&存活(v)&&this._风阵内(u,v))){
        this._风盾(u,v,big?'绯幕风城':'风障薄盾',big?1.8:u.windPlus?.55:.4,big?2:1)
        if(big)status(v,'bastion',2)
      }
      if(big)for(const v of hits){this._逆风(u,v);status(v,'pressure',2);this._安全步(v,u.位置,2,true,u)}
    }
    if(id===MI+'-repel-gale'&&t){
      if(this._风阵内(u,t))status(t,'blindWind',1)
      this._逆风(u,t);this._安全步(t,u.位置,2,true,u)
    }
    if(id===MI+'-risk-rebalance')for(const v of f.单位.filter(v=>v.阵营===u.阵营&&存活(v)&&this._风阵内(u,v))){
      this._风盾(u,v,'预算重整',1.1,2);clean(v)
    }
    if(id===MI+'-aura-suppress')for(const v of hits){
      status(v,'pressure',2);if(v.gale)status(v,'stall',1)
    }
    if(id===MI+'-tailwind-shift'&&t){
      const from={...t.位置},dest=p?.windDestination;let moved=false
      if(dest){
        const legal=this.顺风落点(u.出场称呼,t.出场称呼).some(q=>同格(q,dest))
        要求(legal,'顺风调度落点已不可用')
        moved=!同格(from,dest)
        if(moved){t.位置={列:dest.列,行:dest.行};this._crossBeat(t,t.位置);this._事件({类型:'位移',目标:t.出场称呼,起点:from,终点:{...dest},原因:'顺风调度'})}
      }
      this._恢复(t,'专注值',15,ctx)
      this._事件({类型:'顺风调度',行动者:u.出场称呼,目标:t.出场称呼,落点:dest||from,是否位移:moved})
      if(moved&&this._风阵内(u,t))this._风盾(u,t,'风障薄盾',u.windPlus?.55:.4)
    }
    if(u.windLove&&t?.档案ID==='player'&&[MI+'-tailwind-shift',MI+'-wind-veil'].includes(id)&&u.shareRound!==f.轮次){
      u.shareRound=f.轮次;for(const v of [t,u])this._恢复(v,'专注值',10,ctx)
    }
    if(id===FR+'-mark-step'&&t){this._安全步(u,t.位置,3);this._标隙(u,t);status(u,'sharp',1)}
    if(id===FR+'-calm-stance'){status(u,'calm',1);status(u,'keen',0)}
    if(id===FR+'-swallowtail-feint'&&t){
      for(const v of hits)status(v,'tear',2)
      if(arc.markHit)this._恢复(u,'专注值',10,ctx)
      this._安全步(u,t.位置,2,true)
    }
    if(arc.edgeHit){delete u.sharp;delete u.keen;delete u.loveCrit}
    if(arc.slide&&存活(u))u.followMove={turn:u._回合,seq:ctx.技能序号,slides:arc.slide}
    for(const v of hits){
      if(u.档案ID==='char-oshi-ruby')v.rubyStamp=f.轮次
      if(u.档案ID==='player')for(const a of f.单位.filter(a=>a.edgeLove&&存活(a)&&a.阵营===u.阵营&&a.linkRound!==f.轮次)){
        a.linkRound=f.轮次
        if(a.opening===v.出场称呼)a.loveCrit=v.出场称呼
        else if(存活(v))this._标隙(a,v)
      }
    }
    for(const [m,v] of arc.windHits||[]){
      this._逆风(m,u)
      this._事件({类型:'风障保护',行动者:m.出场称呼,目标:v.出场称呼})
    }
    for(const [m,v,key] of arc.rescues||[]){
      if(!存活(m)||!存活(v)||f.单位.some(a=>actingAs(a,MI)&&a.阵营===m.阵营&&a[key]===f.轮次))continue
      m[key]=f.轮次;this._风盾(m,v,'社长的兜底',m.windPlus?1.1:.8)
      if(m.windPlus)clean(v)
    }
  }

  _对象(对象, owner, ctx, defaults, state, recordName, 范围) {
    let xs;
    switch (对象) {
      case undefined: xs = defaults; break;
      case '自己': xs = [owner]; break;
      case '施加者': xs = state ? (state.施加者 === null ? [] : [this._单位(state.施加者)]) : [owner]; break;
      case '本次目标': xs = ctx.目标 ?? []; break;
      case '本次攻击者': xs = [ctx.攻击者]; break;
      case '本次受击者': xs = [ctx.受击者]; break;
      case '己方全体': xs = this._场.单位.filter(v => v.阵营 === owner.阵营 && 在场(v)); break;
      case '敌方全体': xs = this._场.单位.filter(v => v.阵营 !== owner.阵营 && 在场(v)); break;
      case '范围内友方': case '范围内敌方': {
        const 源 = 范围?.中心 === '本次目标位置' ? ctx.目标?.[0] : 范围?.中心 === '落点' && ctx.落点 ? { 位置: ctx.落点 } : owner, 半径 = 实际半径(范围?.半径), 友 = 对象 === '范围内友方';
        xs = 源?.位置 ? this._场.单位.filter(v => 在场(v) && (v.阵营 === owner.阵营) === 友 && 单位距(v, 源) <= 半径) : []; break;
      }
      // 指定单位：按出场称呼点名（协同加成给主角加成，2026-11-19）；那个人不在场或倒下就落空
      case '指定单位': xs = this._场.单位.filter(v => v.出场称呼 === recordName && 在场(v)); break;
      case '记录对象': { const name = this._记录容器(owner, state, recordName)[recordName]; xs = this._场.单位.filter(v => v.出场称呼 === name); break; }
      default: throw new Error(`不支持的作用对象：${对象}`);
    }
    return [...new Set((xs ?? []).filter(Boolean))];
  }
  _记录容器(u, s, name) {
    if (s && (Object.hasOwn(s.记录值, name) || !Object.hasOwn(u._记录, name) && !u.状态.some(t => Object.hasOwn(t.记录值, name)))) return s.记录值;
    const found = u.状态.find(t => Object.hasOwn(t.记录值, name)); return found ? found.记录值 : u._记录;
  }
  _源(e, owner, target, ctx, state) {
    const src = e.数值来源;
    if (src === '固定数值') return e.数值;
    let n;
    if (src === '攻击' || src === '魔攻') n = this._数值(owner)[src];
    else if (src === '记录数值') n = this._记录容器(owner, state, e.记录名称 ?? e.单位名称, e.范围)[e.记录名称] ?? 0;
    else if (src === '本次生命损失百分比') n = 生命损失百分比(owner, ctx, this);
    else if (src.startsWith('本次')) n = ctx[src] ?? 0;
    else {
      const u = src.startsWith('自身') ? owner : target; 要求(u, `数值来源${src}缺少目标`);
      const key = src.replace(/^(自身|目标)(当前|最大)/, '');
      n = src.includes('最大') ? this._数值(u)[`最大${key}`] : u.当前资源[key];
    }
    要求(typeof n === 'number' && Number.isFinite(n), '数值来源未得到有效数字');
    return n;
  }
  _量(e, owner, target, ctx, state) {
    const n = this._源(e, owner, target, ctx, state) * (e.数值来源 === '固定数值' ? 1 : e.比例 ?? e.威力);
    要求(Number.isFinite(n), '效果数值计算溢出'); return Math.max(0, Math.floor(n));
  }
  _条件(c, u, ctx, state) {
    if (c == null) return true;
    if (c.判定) return c.判定 === '全部满足' ? c.条件组.every(x => this._条件(x, u, ctx, state)) : c.条件组.some(x => this._条件(x, u, ctx, state));
    const t = ctx.目标?.[0], key = c.比较对象; let a;
    if (key === '自身生命比例' || key === '自身魔力比例' || key === '自身专注值比例') { const k = key.slice(2, 4); a = u.当前资源[k] / (this._数值(u)[`最大${k}`] || 1); }
    else if (key === '本次目标生命比例') a = t ? t.当前资源.生命 / (this._数值(t).最大生命 || 1) : 0;
    else if (key === '自身状态名称' || key === '本次目标的状态名称') a = (key === '自身状态名称' ? u : t)?.状态.filter(s => s.生效).map(s => s.名称) ?? [];
    else if (key === '自身状态层数' || key === '本次目标的状态层数') a = (key === '自身状态层数' ? u : t)?.状态.find(s => s.名称 === c.状态名称 && s.生效)?.层数 ?? 0;
    else if (key === '本次目标距离') a = t ? 单位距(u, t) : Infinity;
    else if (key === '自身武器类型') return true;   // 招式不限武器；旧档和模型写的这一条一律放行
    else if (key === '自身形态名称') a = u.形态名称 ?? '';
    else if (key === '当前轮次') a = this._场.轮次;
    else if (key === '本次致命') a = (ctx.本次将损失的生命 ?? 0) >= u.当前资源.生命;
    else if (key === '自身行动点') a = u.当前行动点;
    else if (key === '自身护盾') a = u._护盾.reduce((n, s) => n + s.数值, 0);
    else if (key === '本次攻击者距离') a = ctx.攻击者 && ctx.攻击者 !== u ? 单位距(u, ctx.攻击者) : Infinity;
    else if (key === '自身召唤兽在场') a = this._场.单位.some(v => 存活(v) && v.召唤者 === u.出场称呼);
    // 这一轮已经轮过的（排在当前行动者之前、或就是当前行动者）；这一轮才召出、不在顺序里的算已行动
    else if (key === '本次目标本轮已行动') { const i = t ? this._场.顺序.indexOf(t.出场称呼) : -1; a = !t || i < 0 || i <= this._场.索引; }
    else if (key === '本次生命损失百分比') a = 生命损失百分比(u, ctx, this);
    else if (key === '记录数值') a = this._记录容器(u, state, c.记录名称)[c.记录名称] ?? 0;
    else if (key === '本次技能名称') a = ctx.技能?.名称 ?? '';
    else if (key === '本次技能标签') a = ctx.技能?.标签 ?? [];
    else if (key === '伤害来源类别') a = ctx.来源类别 ?? '';
    else if (key === '伤害元素') a = ctx.元素 ?? '无';
    else a = ctx[key] ?? 0;
    const b = c.比较值;
    switch (c.比较方式) { case '大于': return a > b; case '大于等于': return a >= b; case '小于': return a < b; case '小于等于': return a <= b; case '等于': return a === b; case '不等于': return a !== b; case '包含': return typeof a?.includes === 'function' && a.includes(b); case '不包含': return !(typeof a?.includes === 'function' && a.includes(b)); case '开头是': return String(a ?? '').startsWith(String(b)); default: return false; }
  }
  _执行(effects, owner, ctx, defaults, state, 沿用默认对象 = false) {
    if (!ctx.攻击包) {
      const id = `${this._场?.战斗名称 || 'battle'}:${this._场?.轮次 || 1}:${this._场?.事件?.length || 0}:${owner?.出场称呼 || 'unknown'}:${ctx.技能?.名称 || state?.名称 || 'effect'}`;
      ctx = { ...ctx, 攻击包: { id, 初始濒死: new Set((this._场?.单位 || []).filter(濒死).map(u => u.出场称呼)) } };
    }
    for (const e of effects) {
      this._花费步骤();
      const 默认对象 = 沿用默认对象 ? defaults : !state && ['位移', '追加行动'].includes(e.类型) ? [owner] : e.类型 === '强制位移' ? ctx.目标 ?? defaults : defaults;
      // 闪开这一招的人，这一招的伤害和附带效果都落不到他身上（作用对象写敌方全体、范围内敌方的也一样）。
      const targets = this._对象(e.作用对象, owner, ctx, 默认对象, state, e.记录名称 ?? e.单位名称, e.范围).filter(t => state || !ctx.闪避者?.includes(t.出场称呼));
      if (e.类型 === '条件执行') {
        // 空落点仍可判断自身条件；分支保持空目标，自身位移等效果自行取默认对象。
        if (!targets.length && e.作用对象 === undefined) this._执行(this._条件(e.条件, owner, ctx, state) ? e.满足时 : e.不满足时, owner, ctx, [], state, 沿用默认对象);
        for (const t of targets) {
          // 作用对象与事件目标并非同一概念；反击/追击条件保留原始事件关系。
          const c = !state && e.作用对象 === undefined && targets.length > 1 ? { ...ctx, 目标: [t] } : ctx;
          const branch=this._条件(e.条件, owner, c, state) ? e.满足时 : e.不满足时;
          // A branch whose eligibility depends on earlier damage must not reserve a
          // second budget. If it introduces a new target, count its actual branch.
          if(!state&&c.攻击包?.魔力融入&&c.技能?.演绎来源){
            const counts=this._演绎段数(branch,owner,c,[t]);
            for(const [name,count] of Object.entries(counts))c.攻击包.魔力融入[name]??=count;
          }
          this._执行(branch, owner, c, [t], state, 沿用默认对象);
        }
        continue;
      }
      if (e.类型 === '限制生命损失') { 要求(ctx.结算, '限制生命损失缺少扣血事件'); ctx.结算.保留 = Math.max(ctx.结算.保留, e.至少保留生命); if(state?.名称?.startsWith('习技 · ')&&state.名称.includes('锁血'))this._事件({类型:'锁血',目标:owner.出场称呼,状态名称:state.名称,至少保留生命:e.至少保留生命}); continue; }
      if (e.类型 === '改变伤害') {
        要求(ctx.结算, '改变伤害缺少伤害事件');
        if (this._适用伤害(e, ctx)) {
          const zone = e.伤害乘区 ?? (e.叠加类别 === '独立增益' || e.叠加类别 === '技能代价' ? '乘区' : '加算区');
          const delta = (e.倍率 ?? 1) - 1;
          if (!ctx.无视减伤 || delta >= 0) {
            if (zone === '加算区') ctx.结算.加算区 += delta;
            else if (zone === '乘区') ctx.结算.乘区 *= e.倍率 ?? 1;
            else ctx.结算.最终伤害乘区 *= e.倍率 ?? 1;
          }
          if (!ctx.无视减伤 || (e.加值 ?? 0) >= 0) ctx.结算.加值 += e.加值 ?? 0;
        }
        continue;
      }
      if (e.类型 === '召唤') { this._召唤(e, owner, ctx); continue; }
      for (const t of targets) {
        if (效果可挡.includes(e.类型) && 存活(t) && this._挡下效果(t, owner, e.类型)) continue;
        if (e.类型 === '分析') { 要求(!state && isAkane(owner) && ctx.技能?.id === analyzeId && t !== owner && t.阵营 === owner.阵营, '非法分析'); this._分析记录(owner,t); }
        else if (e.类型 === '演绎') { 要求(!state && isAkane(owner) && ctx.技能?.id === enactId && t === owner, '非法演绎'); this._演绎生效(owner,ctx); }
        else if (e.类型 === '造成伤害') for (let i = 0; i < (e.段数 ?? 1); i++) { this._花费步骤(); if (在场(t)) this._伤害(e, owner, t, ctx, state); }
        else if (e.类型 === '恢复资源') {
          if (在场(t)) this._恢复(t, e.资源, this._量(e, owner, t, ctx, state)*(state&&e.资源==='生命'&&e.可强化!==false&&t.状态.some(a=>a.memMark&&a.生效&&a.名称==='应援')?1.3:1), { ...ctx, 技能: ctx.技能, 状态名称: state?.名称 ?? null },state?.名称?.startsWith('习技 · ')&&state.名称.includes('吸血')&&e.数值来源==='本次生命损失'?'吸血':undefined);
        } else if(e.类型==='消耗生命'){
          要求(t===owner,'生命代价只能由本人承担');
          if(存活(t)){const n=Math.min(Math.max(0,t.当前资源.生命-1),Math.max(0,Math.ceil(this._量(e,owner,t,ctx,state))));if(n>0){t.当前资源.生命-=n;this._事件({类型:'生命代价',目标:t.出场称呼,技能名称:state?.名称||ctx.技能?.名称,数值:n});}}
        } else if(e.类型==='净化负面'){
          if(存活(t)&&t.阵营===owner.阵营){const chosen=t.状态.filter(cleanseable).slice(0,e.数量??1);for(const a of chosen)this._解除(t,a,ctx);this._事件({类型:'净化',目标:t.出场称呼,数量:chosen.length,数值:chosen.length,状态:chosen.map(a=>a.名称)});}
        }
        else if (e.类型 === '施加状态') { if (存活(t)) this._施加状态(t, e.状态, owner, ctx, e.层数 ?? 1, state); }
        else if (e.类型 === '处决') { if (存活(t)) this._处决(owner, t, ctx); }
        else if (e.类型 === '即死') { if (存活(t)) this._即死(e, owner, t, ctx); }
        else if (e.类型 === '驱散增益') { if (存活(t) && t.阵营 !== owner.阵营) this._驱散增益(t, e.数量 ?? 2, ctx, owner); }
        else if (e.类型 === '移除状态') { for (const s of [...t.状态]) if (s.名称 === e.状态名称) { if(t!==owner&&this._破置顶(t,s,owner))continue; if(s.名称==='醉意')this._演出事件({类型:'醉意',目标:t.出场称呼,变化:-Math.min(s.层数,e.减层||s.层数)}); if (e.减层 && s.层数 > e.减层) s.层数 -= e.减层; else this._解除(t, s, ctx); } }
        else if (['位移', '强制位移'].includes(e.类型)) { if (存活(t)) this._执行位移(e, owner, t, ctx, state); }
        else if (e.类型 === '追加行动') this._追加行动(e, t, ctx);
        else if (e.类型 === '获得护盾') {
          if (!存活(t)) continue;
          const n = this._care7(t,this._量(e, owner, t, ctx, state) * this._精神倍率(t, '护盾倍率', 1)*(t.状态.some(a=>a.memMark&&a.生效&&a.名称==='应援')?1.3:1)); t._护盾.push({ 数值: n, 承伤类型: e.承伤类型 ?? '全部', 盾名:state?.名称||ctx.技能?.名称||'战技护盾',施加者:state?.施加者||owner.出场称呼,来源角色ID:owner.档案ID, _状态: state?.名称 ?? null, _持有者: state ? owner.出场称呼 : null, 结束条件: e.结束条件 ?? [], 技能序号: ctx.技能序号 ?? 0 });
          this._事件({ 类型: '护盾', 目标: t.出场称呼, 数值: n });
        } else if (e.类型 === '记录数值') {
          const r = this._记录容器(owner, state, e.记录名称 ?? e.单位名称, e.范围), old = r[e.记录名称] ?? 0;
          const def = (owner.状态.find(s => s.记录值 === r) ?? state)?.记录?.find(x => x.名称 === e.记录名称);
          const cap = Math.min(e.上限 ?? Infinity, def?.上限 ?? Infinity);
          r[e.记录名称] = Math.min(cap, (e.记录更新 === '增加' ? old : 0) + this._量(e, owner, t, ctx, state));
          要求(Number.isFinite(r[e.记录名称]), '记录数值计算溢出');
        } else if (e.类型 === '消耗记录值') {
          const r = this._记录容器(owner, state, e.记录名称 ?? e.单位名称, e.范围); 要求(typeof (r[e.记录名称] ?? 0) === 'number', '不能把对象记录作为数值消耗');
          const n = e.消耗方式 === '全部' ? (r[e.记录名称] ?? 0) : e.消耗数量;
          要求((r[e.记录名称] ?? 0) >= n, `记录值不足：${e.记录名称}`); r[e.记录名称] = (r[e.记录名称] ?? 0) - n;
          const def = (owner.状态.find(s => s.记录值 === r) ?? state)?.记录?.find(x => x.名称 === e.记录名称);
          if (def?.清空时机 === '消耗后') r[e.记录名称] = 0;
        } else if (e.类型 === '夺取行动') { if (存活(t)) this._夺取行动(t, e, ctx, state);
        } else if (e.类型 === '消耗护盾') {
          let n = Math.round(e.数量); const 原 = n;
          for (const sh of t._护盾) { if (n <= 0) break; const d = Math.min(sh.数值, n); sh.数值 -= d; n -= d; }
          this._事件({ 类型: '护盾消耗', 目标: t.出场称呼, 数值: 原 - n });
          const depleted = t._护盾.filter(s => s.数值 <= 0 && s._状态); t._护盾 = t._护盾.filter(s => s.数值 > 0);
          for (const sh of depleted) {
            const holder = this._单位(sh._持有者);
            if (!this._场.单位.some(v => v._护盾.some(x => x._状态 === sh._状态 && x._持有者 === sh._持有者))) this._结束状态(holder, '护盾耗尽', ctx, s => s.名称 === sh._状态);
          }
        } else if (e.类型 === '记录对象') this._记录容器(owner, state, e.记录名称 ?? e.单位名称, e.范围)[e.记录名称] = t.出场称呼;
        else throw new Error(`该位置不能执行效果：${e.类型}`);
      }
    }
  }
  /** u 站到 p（大体型为左上格）是否越界或压到存活的异阵营单位。 */
  _异营占格(u, p) { return this._blocked(u,p)||!界内(u, p, this._地图()) || this._场.单位.some(v => 在场(v) && v.阵营 !== u.阵营 && 重叠(u, v, p)); }
  _执行位移(e, owner, target, ctx, state) {
    if(owner?.阵营!==target?.阵营&&this._arSteady(target))return
    const 强制 = e.类型 === '强制位移', 起点 = 复制(target.位置), 选点 = e.方向 === '选定位置';
    if(强制&&this._has7(target,'星幕庇佑·极'))return
    // 首领身躯庞大，不会被推拉。
    if (强制 && 体型(target) === 2) { this._事件({ 类型: '位移', 行动者: owner.出场称呼, 目标: target.出场称呼, 起点, 终点: 起点, 强制: '是', 撞击: '否', 抵抗: '体型' }); return; }
    if (选点) {
      this._校验格(ctx.落点, 体型(target));
      要求(距离(起点, ctx.落点) <= e.距离, '位移落点超出距离');
      if (this._异营占格(target, ctx.落点)) {
        // 落点上站着对手（以对手为目标的“闪到身后”）：落到离那格最近的空格，同样近时选离起点远的一侧。
        const 备 = this._所有格().filter(q => { try { this._校验格(q, 体型(target)); } catch { return false; } return 距离(起点, q) <= e.距离 && !this._异营占格(target, q); })
          .sort((a, b) => 距离(a, ctx.落点) - 距离(b, ctx.落点) || 距离(起点, b) - 距离(起点, a));
        if (!备.length) return;
        ctx = { ...ctx, 落点: 备[0] };
      }
    }
    const limits = this._常驻(target, '限制移动');
    if (limits.some(x => x.限制项目 === '全部位移')) return;
    if (!强制) 要求(!limits.some(x => x.限制项目 === '主动移动'), '状态限制主动位移');
    let p = 复制(起点), steps = 0, blocked = false, last, obstacle;
    if (选点) {
      p = 复制(ctx.落点); steps = 距离(起点, p); last = 主轴(起点, p);
    } else {
      const toward = e.方向 === '靠近作用来源';
      let dir;
      if (e.方向 === '选定方向') {
        this._校验格(ctx.落点); dir = 主轴(ctx.施术位置 ?? owner.位置, ctx.落点);
        要求(dir.some(Boolean), '请选择不同位置确定位移方向');
      } else if (target === owner) {
        // 自身贴近或退开：参照这一招点中的位置；点的是自己（周身技）时参照最近的敌人。
        const ref = this._自移参照(owner, ctx);
        if (ref) dir = toward ? 主轴(起点, ref) : 主轴(ref, 起点); else dir = [0, 0];
        const 距参照 = q => 距离(q, ref);
        if (dir.some(Boolean)) for (let i = 0; i < e.距离; i++) {
          this._花费步骤();
          if (toward && 距参照(p) <= 1) break;
          // 贴近时每一步重新取方向，主轴被挡就走另一轴，斜向的目标也能绕到身边。
          const dx = Math.sign(ref.列 - p.列), dy = Math.sign(ref.行 - p.行);
          const ds = toward ? [主轴(p, ref), [dx, 0], [0, dy]].filter(d => d.some(Boolean)) : [dir];
          const d = ds.find(d => { const q = { 列: p.列 + d[0], 行: p.行 + d[1] }; return (!toward || 距参照(q) < 距参照(p)) && !this._异营占格(target, q); });
          if (!d) { blocked = true; break; }
          p = { 列: p.列 + d[0], 行: p.行 + d[1] }; steps++; last = d;
        }
        dir = [0, 0];
      } else dir = toward ? 主轴(起点, 原点(owner, 起点)) : 主轴(原点(owner, 起点), 起点);
      if (dir.some(Boolean)) for (let i = 0; i < e.距离; i++) {
        this._花费步骤();
        // 到达拉近终点不是撞击；不能越过来源后又反向远离。
        if (toward && 单位距(target, owner, p) <= 1) break;
        const q = { 列: p.列 + dir[0], 行: p.行 + dir[1] };
        if (toward && 单位距(target, owner, q) >= 单位距(target, owner, p)) break;
        if (this._异营占格(target, q)) { blocked = true; obstacle=q;break; }
        p = q; steps++; last = dir;this._crossBeat(target,p);if(!存活(target))break;
      }
    }
    target.位置 = p;
    if (steps) target.面向 = 方向名称({ 列: 0, 行: 0 }, { 列: last[0], 行: last[1] });
    if(steps&&选点)this._crossBeat(target,p)
    if(强制&&steps&&owner.阵营!==target.阵营)this._rescue(owner,起点,null,p)
    if(强制&&obstacle&&(this._blocked(target,obstacle)||!界内(target,obstacle,this._地图()))){
      const pillar=this._pillar(obstacle)
      this._onKnockbackCollide({actor:owner,target,obstacleType:pillar?'pillar':'wall',pillar,skill:ctx.技能})
    }
    const 撞击 = blocked && steps < e.距离 && e.遇阻处理 === '撞击';
    this._事件({ 类型: '位移', 行动者: owner.出场称呼, 目标: target.出场称呼, 起点, 终点: p, 强制: 强制 ? '是' : '否', 撞击: 撞击 ? '是' : '否' });
    if (steps) this._触发(target, '移动完成后', { ...ctx, 目标: [target], 本次移动距离: steps });
    // 撞上边界或阻挡：被撞者承受最大生命 20% 的真实伤害（场景伤害），每人每轮只扣一次，免得被按在墙上连撞；技能另写的撞击效果照常追加。
    if (撞击) {
      const 首撞 = target.撞击轮次 !== this._场.轮次;
      if (首撞) target.撞击轮次 = this._场.轮次;
      this._执行([...(首撞 ? [撞击伤害] : []), ...(e.撞击效果 ?? [])], owner, { ...ctx, 目标: [target] }, [target], state, true);
    }
  }
  /** 复活（用户定，2026-11-17）：多条命的首领倒下时换上下一条命——整组技能换掉、身上状态与护盾全散、失衡清零，
   *  最大生命按这一包的倍率（相对第一条命）重定并回满，挂上这条命新带的被动与状态，换立绘；发「复活」事件给界面与战报。其余属性不变。 */
  /** 召唤：在落点召出召唤兽（己方单位，钉在原地，按自身回合计时，到点退场）。同一召唤者只留一只，新的顶掉旧的。从下一轮起按速度出手。 */
  _召唤(e, owner, ctx) {
    const 兽 = e.召唤兽, p = ctx.落点 ?? owner.位置, n = 体型(兽);
    for (const v of this._场.单位.filter(v => 存活(v) && v.召唤者 === owner.出场称呼)) this._退场(v, '换召');
    if (owner.阵营 === '敌方' && this._场.怪物盛宴配置 && this._盛宴在场数() >= this._场.怪物盛宴配置.maxActiveEnemies) {
      this._事件({ 类型: '增援受阻', 行动者: owner.出场称呼, 原因: '场上敌人已满员' }); return;
    }
    const 格 = Array.from({ length: n * n }, (_, i) => ({ 列: p.列 + i % n, 行: p.行 + Math.floor(i / n) }));
    this._校验格(p, n);
    要求(!this._场.单位.some(v => 在场(v) && 占格键(v).some(k => 格.some(q => 格键(q) === k))), '召唤落点已经有人');
    let 名 = 兽.名称, i = 2; while (this._场.单位.some(v => v.出场称呼 === 名)) 名 = `${兽.名称}·${i++}`;
    const 回合 = (e.持续回合 ?? 4) + this._常驻(owner, '召唤延长').reduce((n, x) => n + (x.回合 ?? 0), 0);
    const 时限 = { 名称: '召唤时限', 效果说明: `召唤兽钉在原地，还能留${回合}个自身回合。`, 持续回合: 回合, 开始时机: '立即', 计时节点: '自身回合结束', 重复施加: '保持原状', 召唤时限: true,
      效果: [{ 类型: '限制移动', 限制项目: '全部位移' }], 触发规则: [] };
    const u = this._规范单位({ 出场称呼: 名, 显示名称: 兽.名称, 阵营: owner.阵营, 位置: 复制(p), ...(n === 2 ? { 体型: 2 } : {}), 常态数值: 复制(兽.常态数值),
      当前资源: { 生命: 兽.常态数值.最大生命, 魔力: 兽.常态数值.最大魔力, 专注值: Math.min(兽.常态数值.最大专注值, 50) }, 技能: 复制(兽.技能), 操控: '否', 指令: '均衡',
      初始状态: [], ...(兽.立绘 ? { 立绘: 兽.立绘 } : {}), ...(兽.层级 ? { 层级: 兽.层级 } : {}) });
    Object.assign(u, { 召唤者: owner.出场称呼, 召唤兽: '是', 面向: owner.面向 });
    this._场.单位.push(u);
    const c = { 目标: [u], 攻击者: u, 来源类别: '状态追加', 技能序号: 0 };
    this._施加状态(u, 规范状态(时限), u, c);
    for (const s of u.技能.filter(s => s.用途 === '被动')) this._执行(s.效果, u, { ...c, 技能: s }, [u]);
    this._事件({ 类型: '召唤', 行动者: owner.出场称呼, 目标: 名, 召唤兽: 兽.名称, 位置: 复制(p), 持续回合: 回合 });
  }
  /** 召唤兽退场：时限到、召唤者倒下或被新召唤顶掉。不算阵亡，不触发倒下的连锁。 */
  _退场(v, 缘由 = '时限') {
    if (!存活(v)) return;
    v.当前资源.生命 = 0; v._护盾 = []; v.退场 = true; delete v.domain;delete v.opening;
    this._事件({ 类型: '退场', 目标: v.出场称呼, 缘由 });
  }
  _散去召唤(owner) { for (const v of this._场.单位.filter(v => 存活(v) && v.召唤者 === owner.出场称呼)) this._退场(v, '召唤者倒下'); }
  _复活(u) {
    const 包 = u.复活[0]; u.复活 = u.复活.slice(1); u.复活次数 = (u.复活次数 ?? 0) + 1;
    const 基 = u.初始最大生命 ?? (u.初始最大生命 = u.常态数值.最大生命);
    u.状态 = []; u._护盾 = []; u.失衡值 = 0; delete u.形态名称;
    this._同步处决?.();   // 失衡随旧状态一起清掉，同伴身上的处决招跟着收回
    u.常态数值 = { ...u.常态数值, 最大生命: Math.max(1, Math.round(基 * 包.生命倍率)) };
    u.技能 = 复制(包.技能); u.冷却 = Object.fromEntries(u.技能.map(s => [s.名称, 0]));
    if (包.立绘) u.立绘 = 包.立绘;
    u.当前资源.生命 = u.常态数值.最大生命;
    this._事件({ 类型: '复活', 目标: u.出场称呼, 名称: 包.名称, 第几条命: u.复活次数 + 1, 剩余: u.复活.length, 说明: 包.说明 ?? '', 最大生命: u.常态数值.最大生命 });
    const ctx = { 目标: [u], 攻击者: u, 来源类别: '状态追加', 技能序号: this._场.技能序号 };
    for (const s of 包.初始状态) this._施加状态(u, 复制(s), u, ctx);
    for (const s of u.技能.filter(s => s.用途 === '被动')) this._执行(s.效果, u, { ...ctx, 技能: s }, [u]);
    u.当前资源.生命 = this._数值(u).最大生命;
  }
  /** 失衡期间不再累计；满上限时归零并失衡一回合。 */
  _累计失衡(u, n, owner, ctx) {
    if (!n || u.状态.some(s => s.名称 === '失衡')) return;
    u.失衡值 = (u.失衡值 ?? 0) + n;
    this._演出事件({类型:'失衡增加',目标:u.出场称呼,数值:n});
    if (u.失衡值 < 失衡上限(u)) return;
    ctx.newBreak=true;
    u.失衡值 = 0; this._事件({ 类型: '失衡', 行动者: owner?.出场称呼, 目标: u.出场称呼 });
    this._施加状态(u, 规范状态('失衡'), owner, ctx); this._同步处决();
  }
  /** 敌方有人失衡时，只有己方才有“处决”这一招；己方失衡只丢一回合，不会被处决。同一次失衡处决过就不再算数。 */
  _同步处决() {
    for (const u of this._场.单位) {
      const 该有 = 存活(u) && u.阵营 === '己方' && this._场.单位.some(v => 存活(v) && v.阵营 !== u.阵营 && v.状态.some(s => s.名称 === '失衡')), 有 = u.技能.some(s => s.名称 === '处决');
      if (该有 && !有) { u.技能.push(规范技能(处决技能())); u.冷却.处决 = 0; }
      else if (!该有 && 有) { u.技能 = u.技能.filter(s => s.名称 !== '处决'); delete u.冷却.处决; delete u._次数.处决; delete u._AI次数.处决; }
    }
  }
  _处决(owner, t, ctx) {
    t.处决过 = true;
    this._伤害({ 类型: '造成伤害', 伤害类型: '真实', 元素: '无', 数值来源: '目标最大生命', 比例: 处决比例(t), 段数: 1, 失衡增加: 0, 无视护盾: '是', 无视减伤: '是', 来源类别: '主动技能' }, owner, t, ctx, null);
  }
  _自移参照(owner, ctx) {
    if (ctx.落点 && !重叠(owner, owner, ctx.落点)) return 复制(ctx.落点);
    const 敌 = this._场.单位.filter(v => 存活(v) && v.阵营 !== owner.阵营).sort((a, b) => 单位距(owner, a) - 单位距(owner, b))[0];
    return 敌 ? 复制(原点(敌, owner.位置)) : null;
  }
  /** 夺取行动（特殊单位的凝霜）：正在行动的对手剩下的行动点作废，这一招放完他的回合就结束；夺取者插到他后面，立刻开一个满行动点的回合。
   *  自己正在行动时不用夺。整轮结算里（持续伤害）夺到的，排到下一轮最前面。 */
  _夺取行动(u, e = {}, ctx = {}, state) {
    const f = this._场;
    if (f.当前行动者 === u.出场称呼) {   // 自己的回合里：回满行动点，再做「自己回合时」那组效果
      u.当前行动点 = this._起手行动点(u);
      this._事件({ 类型: '夺取行动', 行动者: u.出场称呼, 被打断: null, 自己回合: true });
      if (e.自己回合时?.length) this._执行(e.自己回合时, u, ctx, [u], state);
      return;
    }
    const cur = f.当前行动者 ? this._单位(f.当前行动者) : null; if (cur) cur.当前行动点 = 0;
    f.插队 = [...(f.插队 ?? []).filter(n => n !== u.出场称呼), u.出场称呼];
    this._事件({ 类型: '夺取行动', 行动者: u.出场称呼, 被打断: cur?.出场称呼 ?? null });
  }
  _追加行动(e, actor, ctx) {
    if (this._追加深度 >= 1) {
      this._事件({ 类型: '追加行动未展开', 行动者: actor.出场称呼, 技能名称: e.技能名称, 原因: '追加行动深度上限为1层' }); return;
    }
    this._追加深度++;
    try { this._施放(actor.出场称呼, e.技能名称, ctx.落点, ctx.目标?.[0]?.出场称呼, e); }
    catch (error) { throw new Error(`追加行动「${e.技能名称}」非法：${error.message}`); }
    finally { this._追加深度--; }
  }
  _适用伤害(e, ctx) {
    const ts = Array.isArray(e.适用伤害类型) ? e.适用伤害类型 : [e.适用伤害类型 ?? '全部'];
    return (ts.includes('全部') || ts.includes(ctx.伤害类型)) && (!e.适用来源类别 || e.适用来源类别 === '全部' || e.适用来源类别 === ctx.来源类别);
  }
  _伤害修正(u, dir, ctx, 忽略) {
    const es = this._常驻(u, '改变伤害').filter(e => (e.伤害方向 ?? '承受') === dir && this._适用伤害(e, ctx));
    let 加算区 = 0, 乘区 = 1, 最终伤害乘区 = 1, 加值 = 0;
    for (const e of es) {
      const zone = e.伤害乘区 ?? (e.叠加类别 === '独立增益' || e.叠加类别 === '技能代价' ? '乘区' : '加算区');
      const delta = (e.倍率 ?? 1) - 1;
      if (!忽略 || delta >= 0) {
        if (zone === '加算区') 加算区 += delta;
        else if (zone === '乘区') 乘区 *= e.倍率 ?? 1;
        else 最终伤害乘区 *= e.倍率 ?? 1;
      }
      if (!忽略 || (e.加值 ?? 0) >= 0) 加值 += e.加值 ?? 0;
    }
    // 架势：同系列的招在架势里进入普通乘区。
    if (dir === '造成' && ctx.来源类别 === '主动技能' && ctx.技能?.架势) for (const e of this._常驻(u, '架势')) if (e.系列 === ctx.技能.架势) 乘区 *= Math.max(0, 1 + (e.增伤 ?? 0));
    if(dir==='造成'&&u.状态.some(a=>a.生效&&a.名称==='清醒阶段')&&this._love(u))最终伤害乘区*=.7/.5
    return { 加算区, 乘区, 最终伤害乘区, 加值 };
  }
  _应用伤害修正(n, out, inc, ctx = null) {
    const c = ctx?.结算 ?? {};
    const addFactor = Math.max(0, 1 + out.加算区 + inc.加算区 + (c.加算区 ?? 0));
    const flat = out.加值 + inc.加值 + (c.加值 ?? 0);
    const multiplier = out.乘区 * inc.乘区 * (c.乘区 ?? 1);
    const finalMultiplier = out.最终伤害乘区 * inc.最终伤害乘区 * (c.最终伤害乘区 ?? 1);
    return Math.max(0, Math.floor((n * addFactor + flat) * multiplier * finalMultiplier));
  }
  _伤害(e, owner, target, parent, state) {
    let penetration=0
    if(!state)e=this._sevenHit(owner,target,parent.技能,e)
    e=this._arHit(e,owner,target,parent,state)
    if (!在场(target)) return;
    const transfer=!state&&parent.攻击者===owner&&parent.transfers?.find(r=>r.ally===target.出场称呼)
    if(transfer){
      target=this._单位(transfer.guard)
      if(!存活(target))return
    }
    if (!state) this._伤害权限(owner, target, parent.技能);
    const 来源类别 = e.来源类别 ?? (state ? '状态追加' : '主动技能');
    const 转 = this._常驻(owner, '改变伤害类型').find(x => !x.适用来源类别 || x.适用来源类别 === '全部' || x.适用来源类别 === 来源类别);
    if (转 && 转.转为 !== e.伤害类型) e = { ...e, 伤害类型: 转.转为 };
    const ctx = { ...parent, 目标: [target], 攻击者: owner, 受击者: target, 来源类别, 伤害类型: e.伤害类型, 元素: e.元素 ?? '无', 无视减伤: e.无视减伤 === '是', 本次生命损失: 0, 本次护盾损失: 0, 本次将损失的生命: 0, 结算: { 加算区: 0, 乘区: 1, 最终伤害乘区: 1, 加值: 0, 保留: 0 } };
    // 侵蚀属性打在侵蚀抗性者身上：减伤与保命都不算。
    let pierced=false
    const 侵蚀 = 是侵蚀属性(parent.技能, e), 克 = 侵蚀 && this._常驻(target, '侵蚀抗性').length > 0, 无视 = e.无视减伤 === '是' || 克;
    this._触发(target, '伤害计算前', ctx);
    // 事件比例读取父事件；攻魔攻始终来自本次效果持有者，而非父事件攻击者。
    const arc=parent.arc||parent
    const f=this._场,skill=parent.技能||{},id=skill.id
    const direct=!state&&!parent.extraAction&&来源类别==='主动技能'&&parent.来源类别==='主动技能'&&owner.阵营!==target.阵营
    const edge=direct&&actingAs(owner,FR)&&e.伤害类型==='物理'&&存活(target)
    const marked=edge&&owner.opening===target.出场称呼
    const isolated=edge&&!f.单位.some(v=>v!==target&&v.阵营===target.阵营&&存活(v)&&单位距(v,target)<=1)
    const linked=edge&&owner.edgeBond&&target.rubyStamp===f.轮次&&this._同伴(owner,'char-oshi-ruby')
    const hpRatio=target.当前资源.生命/this._数值(target).最大生命
    const fin=edge&&id===FR+'-execution-arc'
    const allowed=!transfer&&来源类别!=='持续伤害'&&(direct||来源类别==='追击'&&(e.可暴击===true||skill.可暴击===true))&&e.伤害类型!=='真实'&&e.可暴击!==false&&skill.可暴击!==false
    const guaranteed=e.必定暴击===true||skill.必定暴击===true||owner.状态.some(a=>a.生效&&a.必定暴击===true)||edge&&(owner.keen||id===FR+'-amethyst-finale'||fin&&marked&&hpRatio<=.35)
    const rate=(skill?.id==='ult-megumi-quiet-protagonist'?10:0)+this._bandCrit(owner,target)+this._saekanoCrit(owner,target,skill)+this._oregairuCrit(owner,target,skill)+this._exp31Crit(owner,target,skill)+(skill.暴击率修正||0)+(e.暴击率修正||0)+(marked?.35:0)+(marked&&id===FR+'-silver-arc'?.2:0)+((marked||isolated)&&id===FR+'-cross-slash'?.3:0)+(linked?.15:0)
    const bonus=(owner.状态.some(a=>a.生效&&['血沸','专注护耳'].includes(a.名称))?.3:0)+this._oregairuCritDmg(owner,target,skill)+this._exp31CritDmg(owner,target,skill)+(skill.暴击伤害修正||0)+(e.暴击伤害修正||0)+(edge&&owner.keen?.2:0)+(edge&&owner.loveCrit===target.出场称呼?.15:0)
    const stats=criticalStats(owner,this._数值(owner).命中,rate,bonus)
    const chance=allowed?(guaranteed?1:stats.暴击率):0
    const index=arc.hitIndex=(arc.hitIndex||0)+1
    const critical=chance>=1||chance>0&&!this._预测&&抵抗骰(`${f.战斗名称}|${f.轮次}|${f.回合序号}|${parent.技能序号}|${index}|${owner.出场称呼}|暴击|${target.出场称呼}`)<chance
    const shields=this._风源(target)
    let n = this._量(e, owner, target, parent, state);
    if (e.伤害类型 !== '真实' && ['攻击', '魔攻'].includes(e.数值来源)) {
      const solo=parent.技能?.id==='char-akane-solo-finale'
      const 穿 = Math.max(0, Math.min(1, (parent.技能?.id==='char-akane-flaw-calculus'?(target.insight?.[owner.出场称呼]||0)*.05:0)+((marked||isolated)?(owner.edgePlus?.25:.15):0)+(e.穿透 ?? 0) + this._比例加成(owner, '穿透')));
      penetration=穿;pierced=穿>0
      const atk = this._源(e, owner, target, parent, state), def = this._数值(target)[e.伤害类型 === '物理' ? '防御' : '抗性'] * (1 - 穿);
      if(solo){
        const layers=target.insight?.[owner.出场称呼]||0
        const multiplier=((1.8+.2*layers)*1.4+1)*(1+.1*layers)
        n=Math.floor(Math.max(atk-def,atk*保底伤害)*multiplier+1e-9)
        this._事件({类型:'独幕结算',行动者:owner.出场称呼,目标:target.出场称呼,层数:layers,魔攻:atk,原始:atk*multiplier,抗性:def,抵抗后:n})
      }else n = Math.floor(Math.max(atk - def, atk * 保底伤害) * (e.威力 ?? e.比例) * (e.威力 !== undefined && !state && 来源类别 === '主动技能' ? 行动点威力倍率(parent?.技能) : 1));
    }
    const packet = parent.攻击包, key = target.出场称呼;
    if (!state && parent.技能?.名称!=='普通武器攻击'&&(parent.技能?.演绎来源||owner.selfForm) && owner === parent.攻击者 && packet?.魔力融入) {
      packet.魔力融入[key]??=e.段数??1;
      const count = packet.魔力融入[key], used = packet.已融入[key] || 0;
      if (used < count) {
        packet.已融入[key] = used + 1;
        const magic = this._数值(owner).魔攻;
        const def = e.伤害类型 === '真实' ? 0 : this._数值(target)[e.伤害类型 === '物理' ? '防御' : '抗性'] * (1-Math.max(0,Math.min(1,(e.穿透??0)+this._比例加成(owner,'穿透'))));
        const extra = (e.伤害类型 === '真实' ? magic : Math.max(magic-def,magic*保底伤害)) / count;
        const total=extra * (owner.selfForm?1:e.威力 !== undefined && e.伤害类型 !== '真实' && 来源类别 === '主动技能' ? 行动点威力倍率(parent.技能) : 1)+(packet.融入余数[key]||0);
        const integer=Math.floor(total+1e-9);
        packet.融入余数[key]=total-integer;
        n += integer;
      }
    }
    if(state&&来源类别==='持续伤害'&&e.可强化!==false&&target.状态.some(a=>a.memMark&&a.生效&&a.名称==='捣乱'))n=Math.floor(n*1.3)
    const attackerTactical = this._w6aStatusModifiers(owner), targetTactical = this._w6aStatusModifiers(target);
    const elementKey = String(ctx.元素 ?? '').toLowerCase();
    n = Math.floor(n * targetTactical.incomingDamageMultiplier);
    if (/(火|焰|fire)/.test(elementKey)) n = Math.floor(n * attackerTactical.fireDamageMultiplier);
    if (/(水|雷|电|water|lightning|electric)/.test(elementKey)) n = Math.floor(n * targetTactical.waterElectricChainDamageMultiplier);
    const out = this._伤害修正(owner, '造成', ctx, false), inc = this._伤害修正(target, '承受', ctx, 无视);
    this._bandMods(owner,target,skill,out,inc,direct); this._saekanoMods(owner,target,skill,out,inc); this._oregairuMods(owner,target,skill,out,inc,direct,parent); this._exp31Mods(owner,target,skill,out,inc,direct,e,parent)
    const adjust = z => Math.max(0, Math.floor((z * Math.max(0, 1 + ctx.结算.加算区) + ctx.结算.加值) * ctx.结算.乘区 * ctx.结算.最终伤害乘区));
    const kana=this._场.单位.find(v=>actingAs(v,'char-oshi-kana')&&v.阵营===owner.阵营&&存活(v))
    if(owner.sincere&&owner.heartMark?.name===target.出场称呼&&来源类别==='主动技能')out.加算区+=(owner.演绎来源||parent.技能?.演绎来源) ? .2 : .3
    if(kana===owner&&!kana.leading&&target.kanaHitRound===this._场.轮次)out.加算区+=.2
    if(kana&&来源类别==='主动技能'&&!state){
      if(kana!==owner&&kana.kanaSupport===target.出场称呼)out.加算区+=kana.withYou&&owner.档案ID==='player'?.25:.15
      if(kana===owner&&kana.leading)out.加算区+=(kana.realAttacks?0:.2)+(kana.chain||0)*(kana.kanaGrowth?.2:.15)
    }
    if(来源类别==='主动技能'&&!state){
      if(actingAs(owner,'char-oshi-aqua'))out.加算区+=Math.min(3,parent.debuffs?.[target.出场称呼]||0)*.1
      if(rubyUnit(owner)&&target.aquaHitRound===this._场.轮次)out.加算区+=owner.rubyGrowth&&familyActive(this._场,owner)?.3:.2
      out.加算区+=(owner.finaleGift?.2:0)+(owner.nextBoost?.bonus||0)+(owner.order?.mode==='attack'?owner.order.bonus:0)-(owner.hesitation?.4:0)
      inc.加算区-=(target.order?.mode==='defend'?target.order.bonus:0)+(target.stableUntil?target.stableRate:0)+(owner.rehearsal===target.出场称呼?(owner.insight?.[target.出场称呼]||0)*.1:0)
      if(owner.improv&&parent.技能?.演绎来源)n=Math.floor(n*1.25)
    }
    out.加算区+=(parent.技能?.id==='char-akane-solo-finale'?0:(target.insight?.[owner.resonance?.owner||owner.出场称呼]||0)*.1)+(owner.miracle?.bonus||0)
    inc.加算区-=target.loveShield?.reduce||0
    if(critical)n=Math.floor(n*stats.暴击伤害+1e-9)
    if(fin)out.加算区+=Math.min(.42,Math.floor((1-hpRatio)*10+1e-8)*.06)
    if(linked)out.加算区+=.1
    if(target.tear&&e.伤害类型==='物理')inc.加算区+=.15
    if(!无视){
      out.加算区-=owner.gale||0
      if(target.bastion)inc.加算区-=.2
      if(shields.length)inc.加算区-=shields.some(m=>m.windPlus)?.15:.1
      if(f.单位.some(m=>m.阵营===target.阵营&&m.阵营!==owner.阵营&&this._风阵内(m,target)&&this._风阵内(m,owner)))inc.加算区-=.1
    }
    if(direct&&!transfer&&shields.length&&!(arc.windHits||[]).some(([,v])=>v===target))
      (arc.windHits??=[]).push([shields.find(m=>actingAs(m,MI))||shields[0],target])
    n = this._应用伤害修正(n, out, inc, ctx);
    if (typeof this._oregairuCapDamage === 'function') n = this._oregairuCapDamage(owner, target, n, parent, ctx);
    if(direct&&this._has7(target,'姐姐在看着')){const a=this._mate7(target,'char-seika');if(a&&a!==target){const share=Math.floor(n*.35);n-=share;this._伤害({类型:'造成伤害',伤害类型:'真实',数值来源:'固定数值',数值:share,段数:1},owner,a,{技能:{名称:'星辉分担'},攻击者:owner,目标:[a],来源类别:'追击'})}}
    if(transfer&&!无视)n=Math.floor(n*Math.max(0,1-transfer.plans*.25))
    要求(Number.isFinite(n), '伤害计算溢出');
    ctx.结算.加算区 = 0; ctx.结算.乘区 = 1; ctx.结算.最终伤害乘区 = 1; ctx.结算.加值 = 0;
    n=this._arShare(owner,target,n,direct,parent)
    if(direct&&!parent.arExtra&&e.无视护盾!=='是'&&!e.冰核处决)this._pairAtRisk(target,n)
    const shieldRate=this._arShieldRate(owner,target,parent.技能,direct)
    if(e.冰核处决)n=target.当前资源.生命
    if (e.无视护盾 !== '是') for (const sh of target._护盾) if (sh.承伤类型 === '全部' || sh.承伤类型 === e.伤害类型) {
      const v=Math.min(sh.数值,Math.floor(n*shieldRate));sh.数值-=v
      if(sh.剩余!=null)sh.剩余=sh.数值
      n=Math.max(0,n-Math.ceil(v/shieldRate));ctx.本次护盾损失+=v
    }
    ctx.本次将损失的生命 = Math.min(target.当前资源.生命, n);
    this._触发(target, '生命扣除前', ctx);
    for (const lim of this._常驻(target, '限制生命损失')) ctx.结算.保留 = Math.max(ctx.结算.保留, lim.至少保留生命);
    if (克) ctx.结算.保留 = 0;
    const before = target.当前资源.生命;
    const wasDownedAtPacketStart = parent.攻击包?.初始濒死?.has(target.出场称呼) ?? 濒死(target);
    const directDamage = Math.max(0, adjust(n));
    ctx.本次直接伤害 = directDamage;
    this._oni(target,directDamage,ctx.结算)
    ctx.本次生命损失 = Math.min(Math.max(0, before - ctx.结算.保留), directDamage);
    target.当前资源.生命 -= ctx.本次生命损失;
    this._arRecall(target,ctx)
    // 敌方主动出手打到谁，记进那人这一轮的“围攻”名单（AI 据此让第三个敌人另找目标）。
    if (来源类别 === '主动技能' && owner.阵营 === '敌方' && target.阵营 !== owner.阵营) {
      const 轮 = this._场.轮次, 来者 = target.围攻?.轮次 === 轮 ? target.围攻.来者 : [];
      if (!来者.includes(owner.出场称呼)) target.围攻 = { 轮次: 轮, 来者: [...来者, owner.出场称呼] };
    }
    // 挂在对手身上的状态打到持有者自己（标记追击、持续伤害）：数值照持有者算，伤害事件记在施加者名下（出力份额跟着算给施加者）。
    const 记名 = state?.施加者 && owner === target && state.施加者 !== owner.出场称呼 && this._场.单位.some(x => x.出场称呼 === state.施加者 && x.阵营 !== owner.阵营) ? state.施加者 : owner.出场称呼;
    if((ctx.本次生命损失>0||ctx.本次护盾损失>0)&&target.阵营!==owner.阵营&&!state&&来源类别==='主动技能'&&parent.来源类别==='主动技能'&&parent.攻击者===owner)(parent.命中单位??=[]).push(target)
    this._事件({ 类型: '伤害', 穿透:penetration,克制:克,破防:pierced,暴击:critical?'是':'否',暴击率:Math.round(100*chance),暴击倍率:stats.暴击伤害, 看穿:target.insight?.[owner.出场称呼]||0,演绎来源:parent.技能?.演绎来源, 行动者: 记名, 目标: target.出场称呼, 技能名称: state?.名称 ?? parent.技能?.名称 ?? '状态伤害', 生命损失: ctx.本次生命损失, 直接伤害: directDamage, 护盾损失: ctx.本次护盾损失, 独立伤害ID: parent.攻击包?.id ?? null, 伤害类型: e.伤害类型, 元素: ctx.元素, 来源类别: ctx.来源类别 });
    this._oregairuOnDamage?.(owner, target, parent, ctx, e);
    const 倒下 = before > 0 && target.当前资源.生命 <= 0;
    let 永久死亡 = false;
    if (wasDownedAtPacketStart && directDamage > 0 && 濒死(target)) {
      target.濒死 = false; target.downed = false; target.永久死亡 = true; target.permanentDeath = true;
      target.状态 = (target.状态 || []).filter(s => s.名称 !== '濒死');
      this._事件({ 类型: '永久死亡', 目标: target.出场称呼, 行动者: 记名, 独立伤害ID: parent.攻击包?.id ?? null, 原因: '濒死期间再次受到独立直接伤害' });
      this._同步处决(); this._散去召唤(target); 永久死亡 = true;
    } else if (倒下 && target.复活?.length) this._复活(target);
    else if (倒下) {
      delete target.拖离者;
      target.濒死 = true; target.downed = true; target.当前行动点 = 0;
      if (!(target.状态 || []).some(s => s.名称 === '濒死')) target.状态.push(濒死状态(target.出场称呼));
      this._事件({ 类型: '濒死', 目标: target.出场称呼, 行动者: 记名, 原因: 'HP归零；首次归零不等于永久死亡' });
      this._mentalCheck(target, '首次濒死');
    } else if (存活(target)) this._累计失衡(target, Math.round((e.失衡增加 ?? 0) * Math.max(0, 1 + this._比例加成(owner, '失衡增加'))), owner, ctx);
    ctx.本次伤害 = (wasDownedAtPacketStart ? directDamage : ctx.本次生命损失) + ctx.本次护盾损失;
    if(direct&&!transfer&&ctx.本次生命损失>0&&e.吸血比例>0&&存活(owner)){
      const drain=Math.floor(ctx.本次生命损失*e.吸血比例);
      if(drain>0&&owner.当前资源.生命<this._数值(owner).最大生命)this._恢复(owner,'生命',drain,ctx,'吸血');
    }
    this._bandDamage(owner,target,ctx,critical,direct)
    // 仇恨：敌方挨了谁的打，就记谁一笔（按自己最大生命的比例），持续伤害记在施加者名下。
    const 仇人 = this._场.单位.find(x => x.出场称呼 === 记名);
    if (target.阵营 === '敌方' && 仇人 && 仇人.阵营 !== target.阵营 && ctx.本次伤害 > 0 && 在场(target)) {
      const 加 = (this._bandQuiet(仇人)?.4:1)*ctx.本次伤害 / Math.max(1, this._数值(target).最大生命);
      target.仇恨 = { ...(target.仇恨 ?? {}), [记名]: Math.round(((target.仇恨?.[记名] ?? 0) + 加 * this._精神倍率(target, '仇恨倍率', 1)) * 1e4) / 1e4 };
    }
    if (侵蚀 && !克 && ctx.本次伤害 > 0 && 来源类别 === '主动技能' && parent.技能 && 存活(target) && !this._挡下效果(target, owner, '驱散增益')) this._侵蚀驱散(target, parent, ctx, owner);
    this._触发(target, '生命扣除后', ctx);
    if (来源类别 === '主动技能' && owner !== target && owner.阵营 !== target.阵营 && ctx.本次伤害 > 0) this._反击(target, owner, '受击', ctx.本次伤害, parent);
    // 攻击方视角：主动出手造成伤害后，可接额外伤害或追击（这两类伤害本身不再引出新的一轮）
    if (owner !== target && 存活(owner) && !['额外伤害', '追击'].includes(ctx.来源类别)) this._触发(owner, '造成伤害后', ctx);
    for (const ally of this._场.单位.filter(v => v !== target && v.阵营 === target.阵营 && 存活(v))) this._触发(ally, '友方生命扣除后', ctx);
    if (永久死亡 || (before > 0 && !存活(target) && !濒死(target))) this._触发(owner, '击败目标后', ctx);
    if(!存活(target)){
      delete target.domain;delete target.opening
      for(const a of f.单位)if(a.opening===target.出场称呼)a.opening=null
    }
    if(direct&&!transfer&&hpRatio>.4&&target.当前资源.生命<=this._数值(target).最大生命*.4){
      for(const m of f.单位.filter(m=>actingAs(m,MI)&&m.阵营===target.阵营&&存活(m)&&(shields.includes(m)||this._风阵内(m,target)))){
        const group=/^char-oshi-(ai|ruby|aqua|kana|mem)$/.test(target.档案ID)
        if(group||target.档案ID==='player'&&m.windLove)(arc.rescues??=[]).push([m,target,group?'rescueRound':'loveRound'])
      }
    }
    if(edge&&存活(owner)){
      arc.edgeHit=true
      if(marked)arc.markHit=true
      if(critical&&id===FR+'-silver-arc')this._恢复(owner,'专注值',5,parent)
      if(critical&&marked){
        owner.opening=null
        if(owner.slideRound!==f.轮次){
          owner.slideRound=f.轮次;arc.slide=1;this._恢复(owner,'专注值',10,parent)
          this._事件({类型:'错身',行动者:owner.出场称呼})
        }
      }
      if(倒下&&!存活(target)&&target.召唤兽!=='是'){
        owner.kills=(owner.kills||0)+1
        owner.当前行动点=Math.min(owner.行动点上限,owner.当前行动点+1)
        this._恢复(owner,'专注值',owner.edgePlus?30:25,parent)
        this._标隙(owner,null,4)
        this._事件({类型:'一击断影',行动者:owner.出场称呼,目标:target.出场称呼,连斩:owner.kills})
        if(id===FR+'-amethyst-finale')arc.slide=(arc.slide||0)+1
        const ruby=this._同伴(owner,'char-oshi-ruby'),player=this._同伴(owner,'player')
        if(owner.edgeBond&&ruby&&owner.rubyRound!==f.轮次){owner.rubyRound=f.轮次;this._恢复(ruby,'专注值',8,parent)}
        if(owner.edgeLove&&player&&owner.playerRound!==f.轮次){
          owner.playerRound=f.轮次;this._恢复(player,'专注值',10,parent);player.nextBoost={bonus:.15,end:player._回合+1}
        }
      }
    }
    const broken=target._护盾.some(s=>s.数值<=0)
    const depleted = target._护盾.filter(s => s.数值 <= 0 && s._状态);
    target._护盾 = target._护盾.filter(s => s.数值 > 0);
    for (const sh of depleted) {
      const holder = this._单位(sh._持有者);
      if (!this._场.单位.some(v => v._护盾.some(x => x._状态 === sh._状态 && x._持有者 === sh._持有者))) this._结束状态(holder, '护盾耗尽', ctx, s => s.名称 === sh._状态);
    }
    this._arReceived(owner,target,parent,ctx,direct,broken,e,critical)
  }
  _恢复(u, key, n, parent, label) {
    if(key==='魔力'&&n>0&&u.档案ID==='char-tomo'&&parent?.攻击者?.档案ID==='char-pa-san'&&this._pair(u,'cross-tomo-pasan')===parent.攻击者)n=Math.round(n*1.25)
    if(key==='专注值'&&u.arMarks?.some(m=>m.mods?.noFocus))return
    if(key==='生命'&&n>0)n*=this._arHealing(u)
    if (u.永久死亡 || u.permanentDeath) { this._事件({ 类型: '永久死亡不可救援', 目标: u.出场称呼, 资源: key }); return; }
    if (濒死(u) && key === '生命' && u.阵营 === '敌方' && this._场.怪物盛宴配置 &&
        this._盛宴在场数() >= this._场.怪物盛宴配置.maxActiveEnemies) {
      this._事件({ 类型: '增援受阻', 目标: u.出场称呼, 原因: '敌方并发已满，无法重新入列' });
      return;
    }
    if(key==='生命'&&n>0)n=this._care7(u,n)
    const adjusted = key === '生命' ? Math.floor(Math.max(0, n) * (u.trueLove?.boost||1) * this._精神倍率(u, '治疗倍率', 1)) : n;
    const max = key === '行动点' ? Infinity : this._数值(u)[`最大${key}`], old = key === '行动点' ? u.当前行动点 : u.当前资源[key], value = Math.min(max, old + adjusted);
    要求(Number.isFinite(value), '资源恢复计算溢出');
    if (key === '行动点') u.当前行动点 = value; else u.当前资源[key] = value;
    if (濒死(u) && key === '生命' && value > 0) {
      delete u.拖离者; u.濒死 = false; u.downed = false; u.状态 = (u.状态 || []).filter(s => s.名称 !== '濒死');
      if (this._场.怪物盛宴配置 && !this._场.顺序.includes(u.出场称呼)) this._场.顺序.push(u.出场称呼);
      this._事件({ 类型: '濒死救援', 目标: u.出场称呼, 恢复后生命: value, 救援方式: parent?.技能?.名称 || parent?.道具名称 || '有效HP治疗' });
    }
    this._事件({ 类型: '恢复', 目标: u.出场称呼, 资源: key, 数值: value - old, ...(label?{来源:label}:{}) });
    if(value>old&&key==='生命'&&parent?.来源类别==='主动技能'&&parent.攻击者&&u!==parent.攻击者&&u.阵营===parent.攻击者.阵营&&!parent.状态名称)
      this._事件({类型:'有效协助',行动者:parent.攻击者.出场称呼,目标:u.出场称呼,演绎来源:parent.技能?.演绎来源})
    this._触发(u, '恢复资源后', { ...parent, 目标: [u], 本次恢复量: value - old });
  }
  /** 对手给的负面状态有几成会被抵抗：基础值加身上的抵抗效果，最多七成五。自己和同伴给的、失衡、写了 必中:'是' 的标记不算（效果抵抗照样挡得下）。 */
  _抵抗率(u, source, def) {
    if (!source || source === u || source.阵营 === u.阵营 || def?.名称 === '失衡' || def?.必中 === '是') return 0;
    const 加 = this._比例加成(u, '抵抗');
    return Math.max(0, Math.min(0.75, this.constructor.默认抵抗 + 加));
  }
  /** 「效果抵抗」：对手加在身上的效果整个挡下，除外项照常；伤害不归它管，失衡另算（攒满照常失衡）。挡下时记一笔，返回 true。 */
  _挡下效果(u, source, 类型, 状态名称) {
    const 挡 = this._效果抵抗(u, source, 类型, 状态名称);
    if (!挡) return false;
    this._事件(类型 === '施加状态' ? { 类型: '状态抵抗', 目标: u.出场称呼, 状态名称, 施加者: source.出场称呼, 抵抗来源: 挡._状态.名称 }
      : { 类型: '效果抵抗', 目标: u.出场称呼, 效果类型: 类型, 施加者: source.出场称呼, 抵抗来源: 挡._状态.名称 });
    return true;
  }
  /** 挡得下这个效果的那条效果抵抗（只查不记，AI 估分也用）；挡不下返回 undefined。 */
  _效果抵抗(u, source, 类型, 状态名称) {
    if (!source || source === u || source.阵营 === u.阵营 || 状态名称 === '失衡') return undefined;
    return this._常驻(u, '效果抵抗').find(x => !(x.除外 ?? []).includes(类型));
  }
  /** state：经由哪个状态的效果或触发挂上的。来源用途跟着来源技能走（状态再挂出的沿用该状态的），驱散据此认领域和被动。 */
  _同台(k){
    const team=this._场.单位.filter(x=>存活(x)&&x.阵营===k.阵营&&x.召唤兽!=='是')
    const trio=['char-oshi-mem','char-oshi-ruby','char-oshi-kana'].every(id=>team.some(x=>actingAs(x,id)))
    const enhanced=trio&&k.kanaGrowth===true
    return {trio,enhanced,limit:enhanced?4:trio?3:2,initial:enhanced?2:trio?1:0}
  }
  _加奈联动(u,ctx){
    const f=this._场,k=f.单位.find(x=>存活(x)&&x.阵营===u.阵营&&actingAs(x,'char-oshi-kana')&&x.召唤兽!=='是')
    if(!k||!存活(u)||u.召唤兽==='是')return
    const {trio,enhanced,limit}=this._同台(k)
    const mem=actingAs(u,'char-oshi-mem'),ruby=actingAs(u,'char-oshi-ruby')
    if(mem&&k.cheerRound!==f.轮次&&ctx.memResults.some(r=>r.x===k&&r.fresh&&memEffects(r.a).some(e=>delta(e)>0))){
      k.cheerRound=f.轮次;k.kanaRange=5;k.kanaRangeRound=f.轮次
      const n=enhanced?15:10
      this._恢复(k,'专注值',n,{目标:[k]})
      this._事件({类型:'气氛担当',行动者:u.出场称呼,目标:k.出场称呼,基础恢复:n})
    }
    const hits=[...new Set(ctx.命中单位||[])].filter(t=>t.阵营!==u.阵营)
    if(!hits.length){if(ctx.技能?.用途==='攻击'&&u.nextBoost?.encore)u.nextBoost.encore=false;return}
    const self=k===u
    let supported=false
    if(!self){
      for(const x of hits){
        x.kanaHitRound=f.轮次
        if(k.kanaSupport===x.出场称呼){
          supported=true
          delete k.kanaSupport
          this._事件({类型:'消耗托戏',行动者:u.出场称呼,目标:x.出场称呼})
        }
      }
    }
    if(supported&&ruby&&u.supportStarRound!==f.轮次){fixedStar(u,enhanced?15:10);u.supportStarRound=f.轮次}
    
    if(self&&!k.leading||!self&&k.leading)return
    if(self){
      k.chain=Math.min(3,(k.chain||0)+1)
      k.realAttacks=(k.realAttacks||0)+1
      if(k.realAttacks!==3)return
    }
    const target=hits.find(x=>存活(x)&&(self||单位距(k,x)<=((u.nextBoost?.partner||k.kanaRangeRound===f.轮次&&k.kanaRange===5)?5:4)))
    if(!target||this._常驻(k,'限制行动').some(e=>['反应行动','正常行动'].includes(e.限制项目)))return
    const partner=k.withYou&&u.档案ID==='player'
    const extraFollow=partner&&!u.nextBoost?.encore&&k.partnerRound!==f.轮次
    if(extraFollow)k.partnerRound=f.轮次
    if(!self&&!u.nextBoost?.encore&&!extraFollow){
      const q=k.follow?.round===f.轮次?k.follow:{round:f.轮次,used:0,sources:[],extra:false}
      const n=q.sources.filter(x=>x===u.出场称呼).length
      if(q.used>=limit||n>=2||n&&(!trio||!(mem||ruby)||!enhanced&&q.extra))return
      if(n)q.extra=true
      q.used++;q.sources.push(u.出场称呼);k.follow=q
    }
    const 名称=self?'华丽谢幕':'完美对手戏',威力=((self?1.5:1.2)+(partner?.3:0)+(k.kanaGrowth?.3:0)+(ruby?.3:0))*(!self&&(u.nextBoost?.partner||k.tearTarget?.name===target.出场称呼)?1.5:1)
    if(!self&&k.tearTarget?.name===target.出场称呼)delete k.tearTarget
    const e={类型:'造成伤害',伤害类型:'物理',数值来源:'攻击',威力,元素:'无',段数:1,失衡增加:0,来源类别:'追击'}
    const skill={名称,效果:[e],范围:{形状:'单体'},行动消耗:0,标签:[],用途:'攻击'}
    const miss=this._闪避(target,k,skill,ctx.技能序号)
    this._事件({类型:名称,行动者:k.出场称呼,协助者:u.出场称呼,目标:target.出场称呼,威力,结果:miss?'闪避':'命中'})
    if(miss)return
    this._伤害(e,k,target,{技能:skill,攻击者:k,目标:[target],来源类别:'追击',技能序号:ctx.技能序号},null)
    if(self&&k.withYou){
      const player=f.单位.find(v=>存活(v)&&v.阵营===k.阵营&&v.档案ID==='player')
      if(player)player.finaleGift=true
    }
    if(!self&&存活(target)&&k.supportRound!==f.轮次){
      k.supportRound=f.轮次;k.kanaSupport=target.出场称呼;k.supportEnd=k._回合+1
    }
  }
  载入运营技能(v,dict,{verifyReceipt,onInvalid}={}){
    if(this._场.技能序号||this._场.轮次!==1)return
    for(const unit of this._场.单位){
      const key=unit.档案ID,record=v.relationship_records?.[key]?.combatSkills
      if(unit.阵营!=='己方'||!record||!dict||!Object.values(dict).some(s=>s.ownerId===key))continue
      const allowed = k => dict[k]?.ownerId === key;
      const known = Array.isArray(record.learnedSkillIds) ? record.learnedSkillIds : [];
      const selected = Array.isArray(record.equippedSkillIds) ? record.equippedSkillIds : [];
      const fixed=s=>Loadout.ordinaryPassive(s)||s.slotCost===0&&!s.id?.startsWith('ult-')&&!s.chapterQuest&&!s.标签?.includes('必杀')
      const keep=unit.技能.filter(s=>dict[s.id]?.ownerId!==key||fixed(s))
      let used=keep.filter(s=>s.用途!=='被动'&&s.slotCost!==0&&!['普通武器攻击','处决','防御架势','分析','演绎','临场切换'].includes(s.名称)).length
      const capacity=unit.技能槽.active.capacity
      const accepted = [];
      for (const k of new Set(selected)) {
        const skill = dict[k];
        if(!skill||fixed(skill)||keep.some(s=>s.id===k))continue
        const rule = Array.isArray(skill?.领悟) ? skill.领悟[0] : skill?.领悟;
        const proof = record.events?.[k];
        const validProof = !proof || Object.values(v.player_events || {}).some(e =>
          e.id === proof && e.characterId === key && e.skillId === k && e.type === '技能领悟' &&
          e.confirmed === true && e.level >= (skill?.minLevel || 1) &&
          (!rule?.最低世界阶段 || e.worldStage >= rule.最低世界阶段) && (!verifyReceipt || verifyReceipt(e)));
        if (skill?.chapterQuest&&!v.relationship_records[key]?.questEvents?.[skill.chapterQuest]?.chapterOne?.confirmed || !allowed(k) || !known.includes(k) || unit.等级 < (skill?.minLevel || 1) || !validProof || skill.slotCost!==0&&used >= capacity) {
          onInvalid?.(unit, `跳过 ${k}，请检查角色、等级、领悟记录或槽位`);
          continue;
        }
        accepted.push(规范技能(repairSkillList([normalizeAincradWire(skill)]).skills[0]));
        if(skill.slotCost!==0)used++;
      }
      unit.技能=[...keep,...accepted]
      unit.learnedSkillIds=[...new Set([...(unit.learnedSkillIds||[]),...known.filter(k=>dict[k]?.ownerId===key)])]
      unit.技能槽.active={used,capacity,remaining:capacity-used}
      for(const skill of unit.技能)unit.冷却[skill.名称]??=0
    }
    const id='char-oshi-mem',u=this._场.单位.find(x=>x.档案ID===id&&x.阵营==='己方')
    const book=v.relationship_records?.[id]?.combatSkills
    if(!u||!dict||!book)return
    const learned=(book.learnedSkillIds || []).filter(k=>memIndex(dict[k])&&
      (memIndex(dict[k])<=2||Object.values(v.player_events??{}).some(e=>e.id&&e.id===book.events?.[k]&&e.characterId===id&&e.skillId===k&&e.type==='技能领悟'&&e.confirmed===true&&e.level>=dict[k].minLevel&&(!verifyReceipt||verifyReceipt(e)))))
    const chosen=[...new Set(book.equippedSkillIds || [])].filter(k=>learned.includes(k)&&u.等级>=dict[k].minLevel)
    if (chosen.length !== book.equippedSkillIds?.length) onInvalid?.(u,'跳过无有效凭证或等级不足的装配')
    const rest=u.技能.filter(s=>!memIndex(s))
    const used=chosen.length+rest.filter(s=>s.用途!=='被动'&&!['普通武器攻击','处决','防御架势'].includes(s.名称)).length
    const cap=u.技能槽.active.capacity
    if (used > cap) onInvalid?.(u,'跳过超出主动槽的装配')
    const next=chosen.slice(0, Math.max(0, cap - (used - chosen.length))).map(k=>规范技能(dict[k]))
    u.技能=[...rest,...next];u.learnedSkillIds=[...new Set([...learned,...(u.learnedSkillIds||[]).filter(k=>Loadout.ordinaryPassive(dict[k]))])]
    u.冷却=Object.fromEntries(u.技能.map(s=>[s.名称,u.冷却[s.名称]??0]))
    u.技能槽.active={used:Math.min(used,cap),capacity:cap,remaining:Math.max(0,cap-used)}
  }
  同步运营档案(v){
    const council=Object.values(v.character_artifact_unlocks||{})
    const groupGear=Object.assign({},...council.map(x=>Object.fromEntries(Object.entries(x||{}).filter(([k,on])=>on===true&&/^artifact-(?:sao-firstbell-emblem|asuna-lisbeth-tag|blackcat-bell|cross-roundtable-note|sao-vanguard-badge|togenashi-emblem)$/.test(k)))))

    for(const u of this._场.单位.filter(x=>x.阵营==='己方')){
      const flags={...groupGear,...v.character_artifact_unlocks?.[u.档案ID]}
      u.bandMet=v.relationship_records?.[u.档案ID]?.met===true||v.relationship_records?.[u.档案ID]?.contact_confirmed===true
      this._bandGear(u,flags,v.relationship_records?.[u.档案ID]); this._saekanoGear(u,flags,v.relationship_records?.[u.档案ID]); this._oregairuGear(u,flags,v.relationship_records?.[u.档案ID]); this._exp31Gear(u,flags,v.relationship_records?.[u.档案ID])
      this._loveOpen7(u)
      if(u.档案ID===MI){
        u.windPlus=!!flags['miyako-berrypro-seal'];u.windBond=!!flags['miyako-chapel-keyring'];u.windLove=false
        if(u.windPlus&&u.domain&&!this._场.技能序号&&this._场.轮次===1)u.domain.left=4
      }
      if(u.档案ID===FR){u.edgePlus=!!flags['frill-amethyst-brooch'];u.edgeBond=!!flags['frill-yoto-charm'];u.edgeLove=false}
      if(u.档案ID==='char-oshi-ai')u.everlasting=flags['oshi-ai-never-ending-stage']===true
      if(rubyUnit(u)){
        u.rubyGrowth=flags['oshi-ruby-shine-on']===true
        if(u.rubyGrowth&&familyActive(this._场,u)&&!u.familyEntry&&this._场.轮次===1&&!this._场.技能序号){fixedStar(u,20);u.familyEntry=true}
      }
      if(actingAs(u,'char-oshi-aqua'))u.aquaGrowth=flags['oshi-aqua-unfading-azure-star']===true
      if(u.aquaGrowth&&familyActive(this._场,u)&&!u.familyPlanEntry&&this._场.轮次===1&&!this._场.技能序号){u.plans=4;u.familyPlanEntry=true}
      u.onlyStar=u.twinStars=u.sincere=u.withYou=u.mutualWatch=false
      const rel=v.relationship_records?.[u.档案ID]
      if(rel?.status!=='lover'||!rel.mutualConsent||!this._场.单位.some(v=>v.档案ID==='player'&&存活(v)))continue
      if(u.档案ID===MI)u.windLove=!!flags['miyako-ruby-keepsake']&&!!rel.playerAdult
      if(u.档案ID===FR)u.edgeLove=!!flags['frill-amethyst-hairpin']&&!!rel.ageCompatible
      if(u.档案ID==='char-akane')u.sincere=flags['akane-sincerity']===true
      if(actingAs(u,'char-oshi-kana'))u.withYou=flags['kana-with-you']===true
      if(actingAs(u,'char-oshi-aqua'))u.mutualWatch=flags['oshi-aqua-mutual-watch']===true
      if(u.档案ID==='char-oshi-ai')u.onlyStar=flags['oshi-ai-your-only-starlight']===true
      if(rubyUnit(u))u.twinStars=flags['oshi-ruby-twin-stars']===true
      if(!u.bondEntry&&u.档案ID==='char-oshi-ruby'&&flags['oshi-ruby-twin-stars']){
        u.starlight100=Math.min(u.rubyGrowth?30000:20000,(u.starlight100||0)+2500);u.bondEntry=true
      }
      if(!u.bondEntry&&u.档案ID==='char-oshi-aqua'&&flags['oshi-aqua-mutual-watch']){
        u.plans=Math.min(4,(u.plans||0)+1);u.bondEntry=true
      }
    }
    this._风弧轮初();this._舞台刷新()
    const kana=this._场.单位.find(x=>actingAs(x,'char-oshi-kana')&&x.阵营==='己方'&&存活(x))
    if(kana){
      const key='character-artifact:reward:kana-growth-our-stage'
      kana.kanaGrowth=!!(v.character_artifact_claims?.[key]&&v.player_inventory?.['kana-stage-medal']?.activated&&v.character_artifact_unlocks?.[kana.档案ID]?.['kana-stage-growth']&&(v.legacy_artifact_receipts?.[key]==='kana-stage-medal'||Array.isArray(v.player_quests)&&v.player_quests.some(q=>q.id==='kana-growth-our-stage'&&q.status==='completed'&&q.rewardEventId===key)))
      const sw=kana.技能.find(s=>s.id==='kana-stage-switch')
      if(sw){sw.冷却回合=kana.kanaGrowth?1:2;sw.资源消耗.专注值=kana.kanaGrowth?5:10}
    }
    this._arSyncPacts(v.character_artifact_unlocks,v.relationship_records)
    const id='char-oshi-mem',m=this._场.单位.find(x=>x.档案ID===id&&x.阵营==='己方')
    if(!m)return
    const ok=(quest,item,effect)=>{
      const key='character-artifact:reward:'+quest
      return v.character_artifact_claims?.[key]===true&&v.player_inventory?.[item]?.activated===true&&
        v.character_artifact_unlocks?.[id]?.[effect]===true&&(v.legacy_artifact_receipts?.[key]===item||Array.isArray(v.player_quests)&&v.player_quests.some(q=>q.id===quest&&q.status==='completed'&&q.rewardEventId===key))
    }
    const rel=v.relationship_records?.[id]
    m.memBreakout=ok('char-mem-support-network','mem-support-notebook','mem-breakout-operation')
    m.memRomance=!!(ok('char-mem-romance','mem-sincere-keepsake','mem-sincere-resonance')&&rel?.status==='lover'&&rel.mutualConsent===true&&rel.playerAdult===true&&rel.trustConfirmed===true&&rel.consentEventId)
    m.memBand=ok('char-mem-b-komachi','mem-b-komachi-badge','mem-b-komachi-relay')&&rel?.bandReunited===true
    m.memAdult=ok('char-mem-hiratsuka','mem-chapel-badge','mem-adult-responsibility')&&rel?.chapelMutualAid===true
    if(!m.memRomance)for(const t of this._场.单位)for(const a of [...t.状态])
      if(a.autoOnly&&a.memOwner===m.出场称呼)this._解除(t,a,{},'关系暂停')
    this._专属应援()
  }
  _专属应援(){
    const f=this._场,m=f.单位.find(x=>x.memRomance&&x.档案ID==='char-oshi-mem'&&存活(x)),player=f.单位.find(x=>x.档案ID==='player'&&存活(x))
    if(!m||!player||m.阵营!==player.阵营||m.autoCheerRound===f.轮次||f.结束)return
    const mark=this._施加状态(player,规范状态({名称:'应援',持续回合:1,效果:[],memMark:true}),m,{})
    if(mark){Object.assign(mark,{memOwner:m.出场称呼,depth:0,autoOnly:mark.autoOnly??(mark.depth==null),untilTurn:player._回合+1});m.autoCheerRound=f.轮次}
  }
  运营候选(name,skill,target){
    const u=this._单位(name),s=u.技能.find(x=>x.名称===skill),t=this._单位(target)
    if(s?.id==='char-akane-dual-role')return t.技能.filter(k=>this._借角技能(u,t,{borrowId:k.id})===k).map(k=>({id:k.id,name:k.名称}))
    if(s?.id==='oshi-aqua-symptomatic-care')return t.状态.filter(cleanseable).map(a=>({id:a.instanceId,name:a.名称}))
    if(![3,4,5,6].includes(memIndex(s)))return []
    return t.状态.filter(a=>a.instanceId&&this._运营计划(u,s,t,a.instanceId).some(r=>r.a===a)).map(a=>({id:a.instanceId,name:a.名称}))
  }
  运营接收候选(name,skill,target,instance){
    const u=this._单位(name),s=u.技能.find(x=>x.名称===skill),t=this._单位(target)
    if(memIndex(s)!==3||!t)return []
    const a=t.状态.find(a=>a.instanceId===instance&&a.可运营!==false&&a.可解除!==false&&a.生效&&a.剩余回合>0&&a.计时节点==='自身回合结束'&&!['被动','形态','领域'].includes(a.来源用途)&&!a.memMark&&(a.效果.length||(a.触发规则||[]).some(r=>(r.执行效果||[]).length)))
    if(!a)return []
    return this._场.单位.filter(x=>存活(x)&&x!==t&&x.阵营===t.阵营&&单位距(t,x)<=2&&!x.状态.some(y=>y.名称===a.名称)).map(x=>({name:x.出场称呼,position:{...x.位置}}))
  }
  顺风落点(name,target){
    const u=this._单位(name),t=this._单位(target);if(!u||!t||u.阵营!==t.阵营)return []
    const occupied=new Set(this._场.单位.filter(v=>存活(v)&&v!==t).flatMap(v=>占格键(v)))
    const inside=p=>this._场.单位.some(m=>actingAs(m,MI)&&m.阵营===u.阵营&&this._风阵内(m,{位置:p}))
    return this._所有格().filter(p=>{
      if(occupied.has(格键(p))||this._blocked(t,p))return false
      try{this._校验格(p,体型(t))}catch{return false}
      return 距离(p,t.位置)<=2||inside(p)
    })
  }
  _运营计划(u,s,t,instance,receiverNames=null) {
    const i=memIndex(s)
    if(!i||!t)return []
    const all=this._场.单位.filter(存活)
    const near=all.filter(x=>x!==t&&单位距(t,x)<=2).sort((a,b)=>单位距(t,a)-单位距(t,b))
    if(i===8)return all.map(x=>({x}))
    if(i===7)return [t,...near.filter(x=>x.阵营!==t.阵营).slice(0,1)].map(x=>({x}))
    const side=near.filter(x=>x.阵营===t.阵营)
    const choose=x=>x.状态.find(a=>{
      const triggerEffects=(a.触发规则||[]).flatMap(r=>r.执行效果||[]),effects=[...(a.效果||[]),...triggerEffects]
      const triggerSafe=(a.触发规则||[]).every(r=>['自身回合开始','自身回合结束'].includes(r.时机)&&(r.执行效果||[]).every(e=>['恢复资源','造成伤害','获得护盾','属性修正','改变伤害','穿透','抵抗','闪避'].includes(e.类型)))
      const positive=effects.length&&effects.every(e=>delta(e)*(u.阵营===x.阵营?1:-1)*(i===5?-1:1)>0&&!e.加值)
      return a.可运营!==false&&(!a.专属||a.运营授权?.includes(s.id))&&a.可解除!==false&&a.生效&&a.剩余回合>0&&a.计时节点==='自身回合结束'&&
        (!instance||x!==t||a.instanceId===instance)&&triggerSafe&&!a.每层效果&&!a.结束条件?.length&&
        !['被动','形态','领域'].includes(a.来源用途)&&!a.memMark&&positive&&
        (a.运营授权?.includes(s.id)||positive)&&(i!==3&&i!==5||!a.derivedFrom)&&(i!==4||!a.extended)&&(i!==6||!a.pin)
    })
    const a=choose(t)
    if(i===6&&instance&&!a)return []
    if(i===6)return [t,...side].map(x=>({x,a:choose(x)})).filter(r=>r.a).slice(0,3)
    if(!a||i===5&&t.状态.some(y=>y.名称==='反转·'+a.名称))return []
    if(i===3){const eligible=side.filter(x=>!x.状态.some(y=>y.名称===a.名称));const chosen=Array.isArray(receiverNames)?eligible.filter(x=>receiverNames.includes(x.出场称呼)):eligible.slice(0,2);return chosen.slice(0,2).map(x=>({x,a}))}
    return [{x:t,a}]
  }
  _运营(u,s,ctx,plan){
    const i=memIndex(s)
    for(const {x,a} of plan){
      const ally=x.阵营===u.阵营
      if(i===4||i===6){
        if(!a.extended){a.extended=true;a.剩余回合++}
        if(i===6)a.pin=x._回合+1
        this._事件({类型:s.名称,目标:x.出场称呼,行动者:u.出场称呼,instanceId:a.instanceId,剩余回合:a.剩余回合})
        continue
      }
      if(i===5&&this._破置顶(x,a,u))continue
      const def=i>=7?s[ally?'ally':'enemy']:{
        名称:i===3?a.名称:'反转·'+a.名称,持续回合:i===3?Math.min(2,a.剩余回合):1,
        derivedFrom:a.instanceId,extended:!!a.extended,效果:a.效果.map(e=>scaleEffect(e,i===3?1:-.75)),触发规则:(a.触发规则||[]).map(r=>({...r,执行效果:(r.执行效果||[]).map(e=>scaleEffect(e,i===3?1:-.75))})),
        ...(i===5?{untilTurn:x._回合+1}:{})}
      const applied=this._施加状态(x,规范状态(def),u,ctx)
      if(!applied)continue
      if(i===5)this._解除(x,a,ctx,'反转')
      if(i===7){x.pendingAP=ally?1:-1;this._事件({类型:'节奏预约',行动者:u.出场称呼,目标:x.出场称呼,instanceId:applied.instanceId,变化:x.pendingAP})}
    }
  }
  _破置顶(x,a,u){
    if(!a.pin)return false
    delete a.pin
    this._事件({类型:'置顶破碎',结果:'拦截',状态名称:a.名称,目标:x.出场称呼,行动者:u?.出场称呼,instanceId:a.instanceId})
    return true
  }
  _运营结算(u,ctx){
    const f=this._场,i=memIndex(ctx.技能),direct=i&&[1,2,3,5,7,8].includes(i)
    const mark=u.状态.find(a=>a.memMark&&a.名称==='应援'&&a.生效)
    const owner=direct?u:f.单位.find(x=>mark&&x.出场称呼===mark.memOwner)
    if(!owner||!存活(owner)||owner.阵营!==u.阵营||(!direct&&owner===u))return
    const advanced=owner.memBreakout===true
    const ledger=owner.memLedger?.round===f.轮次?owner.memLedger:{round:f.轮次,used:0,actors:[]}
    const depth=direct?0:mark.depth+1
    if(depth>(advanced?2:1)||!direct&&(ledger.used>=(advanced?3:2)||ledger.actors.includes(u.出场称呼)))return
    const romance=owner.memRomance&&u.档案ID==='player'&&!direct
    if(romance&&ctx.命中单位?.length){
      const x=ctx.命中单位.find(t=>t.阵营!==u.阵营&&存活(t))
      if(x)ctx.memResults.unshift({x,a:{效果:[]},fresh:true,attack:true})
    }
    const recipients=[]
    for(const {x,a,fresh,attack} of ctx.memResults||[]){
      if(!fresh&&!direct||!direct&&u===x||!存活(x))continue
      const good=x.阵营===u.阵营,名称=good?'应援':'捣乱'
      if(!attack&&!memEffects(a).some(e=>delta(e)*(good?1:-1)>0))continue
      const old=x.状态.find(y=>y.名称===名称)
      if(old&&!direct&&old.depth<=depth)continue
      const m=this._施加状态(x,规范状态({名称,持续回合:1,效果:[],必中:'是',memMark:true}),owner,{技能:ctx.技能,技能序号:ctx.技能序号})
      if(!m)continue
      m.autoOnly=false
      if(m.depth==null||depth<=m.depth)Object.assign(m,{depth,memOwner:owner.出场称呼})
      m.untilTurn=x._回合+1
      if(direct)recipients.push(x)
      if(!direct){
        if(romance){
          owner.当前资源.魔力+=5;u.当前资源.专注值+=10;this._夹资源(owner);this._夹资源(u)
        }
        ledger.used++;ledger.actors.push(u.出场称呼);owner.memLedger=ledger
        if(advanced&&ledger.used===1){
          owner.当前资源.魔力+=8;owner.当前资源.专注值+=10;this._夹资源(owner)
        }
      }
      this._事件({类型:direct?'MEM直接施加'+名称+'成功':'MEM'+名称+'接力成功',行动者:u.出场称呼,原主:owner.出场称呼,目标:x.出场称呼,depth,used:ledger.used,instanceId:m.instanceId,原值:memEffects(a),强化后:memEffects(a).map(e=>markedEffect(x,e)),演绎来源:ctx.技能.演绎来源})
      if(!direct)break
    }
    if(!direct||owner.档案ID!=='char-oshi-mem')return
    const ally=id=>f.单位.find(x=>x.档案ID===id&&x.阵营===owner.阵营&&存活(x))
    const teacher=ally('char-shizuka')
    if(owner.memAdult&&recipients.includes(teacher)&&owner.adultRound!==f.轮次){
      const a=this._施加状态(teacher,规范状态({名称:'成年人担当',持续回合:1,效果:[{类型:'抵抗',比例:.1,amplifiable:false}]}),owner,{})
      if(a){a.untilTurn=teacher._回合+1;owner.adultRound=f.轮次}
    }
    const ruby=ally('char-oshi-ruby'),kana=ally('char-oshi-kana')
    if(owner.memBand&&ruby&&kana&&ledger.used<(advanced?3:2)&&!ledger.baton){
      const x=recipients.includes(ruby)?kana:recipients.includes(kana)?ruby:null
      if(x&&!x.状态.some(a=>a.memMark&&a.名称==='应援')){
        const m=this._施加状态(x,规范状态({名称:'应援',持续回合:1,效果:[],memMark:true}),owner,{})
        if(m){
          Object.assign(m,{depth:1,memOwner:owner.出场称呼,untilTurn:x._回合+1})
          ledger.used++;ledger.baton=true;owner.memLedger=ledger
          if(advanced&&ledger.used===1){owner.当前资源.魔力+=8;owner.当前资源.专注值+=10;this._夹资源(owner)}
          this._事件({类型:'应援接棒',行动者:owner.出场称呼,目标:x.出场称呼,instanceId:m.instanceId})
        }
      }
    }
  }
  _施加状态(u, def, source, ctx, 层数 = 1, state = null) {
    if((def.负面===true||def.负面==='是'||cleanseable(def)||def.类别==='减益')&&this._pairWard(u,source,def.名称))return
    if(this._arImmune(u,def,source))return
    if(def.名称==='眩晕'&&this._has7(u,'星幕庇佑·极'))return
    if((def.负面===true||cleanseable(def))&&u.sunImmune){delete u.sunImmune;return}
    if(u.statusImmunities?.some(x=>x===def.id||x===def.名称)){
      this._事件({类型:'状态免疫',目标:u.出场称呼,状态名称:def.名称,施加者:source?.出场称呼});return
    }
    if (this._挡下效果(u, source, '施加状态', def.名称)) return;
    // 精英与首领多半免疫沉默（单位写 可沉默:'是' 的例外）：按效果认，名字叫什么、只要封施术招的状态都挡。
    if (source && source.阵营 !== u.阵营 && ['精英', '首领'].includes(u.等阶) && u.可沉默 !== '是' && 封施术(def)) {
      this._事件({ 类型: '状态抵抗', 目标: u.出场称呼, 状态名称: def.名称, 施加者: source.出场称呼, 抵抗来源: u.等阶 }); return;
    }
    const 来源用途 = state ? state.来源用途 ?? null : ctx.技能?.用途 ?? null, 得到序号 = this._场.事件.length;
    const 抗 = this._arResistance(u,source)+this._抵抗率(u, source, def)+(source&&source.阵营!==u.阵营?((u.bastion?.2:0)+(u.档案ID==='char-shizuka'&&this._同伴(u,MI)?.windBond?.1:0)):0);
    // 用这一下的位置算出一个固定的数，预测和实际、读档前后都一样。
    if (!this._预测 && 抗 > 0 && 抵抗骰(`${this._场.战斗名称}|${this._场.轮次}|${this._场.回合序号}|${this._场.技能序号}|${u.出场称呼}|${def.名称}|${source.出场称呼}`) < 抗) {
      this._事件({ 类型: '状态抵抗', 目标: u.出场称呼, 状态名称: def.名称, 施加者: source.出场称呼 }); return;
    }
    const shortened=this._arShortenControl(u,def.名称,def.持续回合,source)
    if(shortened!==def.持续回合){
      if(!shortened)return
      def={...def,持续回合:shortened}
    }
    const old = u.状态.find(s => s.名称 === def.名称);
    if(old&&ctx.技能?.用途==='被动'&&ctx.技能.演绎来源&&!old.演绎来源)return;
    if (old) {
      old.instanceId??=this._场.combatId+'#legacy/'+u.出场称呼+'/'+old.名称
      if(def.重复施加==='覆盖')def={...def,instanceId:old.instanceId,extended:old.extended,derivedFrom:old.derivedFrom??def.derivedFrom,pin:old.pin}
      if (def.重复施加 === '保持原状') return;
      if (def.重复施加 === '覆盖') this._解除(u, old, ctx);
      else {
        if (def.重复施加 === '叠层') {
          const prior=old.层数
          old.层数=Math.min(def.最大层数,prior+层数)
          if(def.名称==='醉意'&&old.层数!==prior)this._演出事件({类型:'醉意',目标:u.出场称呼,变化:old.层数-prior})
        }
        // 同名只留一个：新挂上的更强就换成新的效果，更弱只刷新时长。
        else if (状态强度(def) > 状态强度(old)) { old.效果 = 复制(def.效果); old.触发规则 = 复制(def.触发规则 ?? []); old.效果说明 = def.效果说明; }
        if (def.时长刷新 !== '沿原时长') old.剩余回合 = def.时长刷新 === '重新计时' ? def.持续回合 : old.剩余回合 === null || def.持续回合 === null ? null : Math.max(old.剩余回合, def.持续回合);
        if (this._阶段 === '自身回合结束' || this._阶段 === '整轮结束') old._末尾刷新 = `${this._场.轮次}/${this._场.回合序号}/${this._阶段}`;
        // 重挂算一次新得到：驱散从最近得到的挑起，来源也换成这次的。
        old.得到序号 = 得到序号; if (来源用途 !== null) old.来源用途 = 来源用途;
        if (source === null) { old.施加者 = null; old.来源 = '正文'; }
        old.施加者=source?.出场称呼??null
        old.derivedFrom??=def.derivedFrom
        if(!state&&source===ctx.攻击者)ctx.memResults?.push({x:u,a:old,fresh:false})
        this._夹资源(u); this._事件({ 类型:'状态施加',目标:u.出场称呼,状态名称:def.名称,instanceId:old.instanceId,结果:'刷新',行动者:old.施加者 }); return old;
      }
    }
    const s = { ...复制(def), ...(ctx.技能?.演绎来源 || state?.演绎来源 ? { 演绎来源: ctx.技能?.演绎来源 || state.演绎来源, 演绎施术者: source?.出场称呼 } : {}), 施加者: source?.出场称呼 ?? null, ...(source === null ? { 来源: '正文' } : {}), 剩余回合: def.持续回合, 层数, 生效: false, 记录值: Object.fromEntries((def.记录 ?? []).map(r => [r.名称, r.初始对象 !== undefined ? r.初始对象 : Math.min(r.初始值 ?? 0, r.上限 ?? Infinity)])), _次数: {}, _技能序号: ctx.技能序号 ?? 0, _施加回合: this._场.回合序号, 来源用途, 得到序号 };
    // 控制延长：对手挂上的限时控制，按施加者身上的「控制延长」多挂几回合；有每场次数的，用掉的次数记在施加者身上（存档里也带着）。
    if (source && source.阵营 !== u.阵营 && s.剩余回合 != null && def.名称 !== '失衡' && 是控制(s)) for (const x of this._常驻(source, '控制延长')) {
      const 用 = source.控制延长次数 ??= {}, k = x._状态?.名称 ?? '控制延长';
      if (x.每场次数 && (用[k] ?? 0) >= x.每场次数) continue;
      s.剩余回合 += x.回合; 用[k] = (用[k] ?? 0) + 1;
    }
    if(source&&source.阵营!==u.阵营)this._arControlled(u,source,s.名称)
    // 名称引用在施加时固化为完整定义，接续及解除不依赖其他单位后来是否仍持有技能。
    for (const e of s.效果) {
      const key = e.类型 === '开放技能' ? '技能列表' : e.类型 === '切换形态' ? '开放技能' : null;
      if (key && e[key]) e[key] = e[key].map(raw => {
        if (typeof raw !== 'string') return s.演绎来源 ? {...raw,演绎来源:s.演绎来源} : raw;
        const found = this._场.单位.flatMap(v => v.技能).find(x => x.名称 === raw);
        try { const skill=规范技能(found ?? raw); return s.演绎来源?{...skill,演绎来源:s.演绎来源}:skill; }
        catch { throw new Error(`开放技能未找到已有定义：${raw}`); }
      });
      if(key&&s.演绎来源&&e[key])e[key]=e[key].filter(skill=>!u.技能.some(held=>held.名称===skill.名称));
    }
    if (形态效果(s)) {
      let previous;
      while ((previous = u.状态.find(形态效果))) { this._花费步骤(); this._解除(u, previous, ctx); }
    }
    this._检查开放冲突(u, s);
    s.instanceId=old?.instanceId??this._场.combatId+'#'+得到序号
    u.状态.push(s);
    if(s.名称==='醉意')this._演出事件({类型:'醉意',目标:u.出场称呼,变化:s.层数})
    this._事件({ 类型:'状态施加',目标:u.出场称呼,状态名称:s.名称,instanceId:s.instanceId,行动者:s.施加者,技能ID:ctx.技能?.id,结果:'新增',原值:s.效果 });
    if (s.开始时机 === '立即') this._启用状态(u, s, ctx);
    if(s.生效&&!state&&source===ctx.攻击者)ctx.memResults?.push({x:u,a:s,fresh:true})
    return s;
  }
  _检查开放冲突(u, s) {
    const names = new Set([...u.技能.map(x => x.名称), ...u.状态.filter(x => x !== s && !x.生效).flatMap(x => 开放列表(x).map(k => k.名称))]);
    for (const skill of 开放列表(s)) {
      要求(!names.has(skill.名称), `开放技能同名冲突：${skill.名称}`); names.add(skill.名称);
    }
  }
  _启用状态(u, s, ctx) {
    this._检查开放冲突(u, s);
    for (const skill of 开放列表(s)) {
      this._花费步骤(); u.技能.push(复制(skill)); u.冷却[skill.名称] = 0;
    }
    const form = 形态效果(s);
    if (form) { s.原形态名称 = u.形态名称 ?? null; u.形态名称 = form.形态名称; }
    s.生效 = true; this._夹资源(u);
    this._执行(s.效果.filter(e => !常驻类型.includes(e.类型)), u, ctx, [u], s);
    this._触发(u, '状态生效', ctx, s);
  }
  /** 驱散增益：剥掉目标最近得到的几个增益，持续到战斗结束的也算。 */
  _驱散增益(t, n, ctx, owner) {
    for (const s of 新近(t.状态.filter(s => 可驱散(t, s))).slice(0, n)) { if(this._破置顶(t,s,owner))continue; this._解除(t, s, ctx, '驱散'); this._事件({ 类型: '驱散', 行动者: owner?.出场称呼 ?? null, 目标: t.出场称呼, 状态名称: s.名称 }); }
  }
  /** 侵蚀属性剥掉目标最近得到的增益：一般招一个，三点以上的招两个；同一招对同一人只剥一次。 */
  _侵蚀驱散(t, parent, ctx, owner) {
    const 键 = `${this._场.技能序号}|${parent.技能.名称}|${t.出场称呼}`;
    if ((this._驱散记 ??= new Set()).has(键)) return; this._驱散记.add(键);
    for (const s of 新近(t.状态.filter(s => 是增益(t, s))).slice(0, (parent.技能.行动消耗 ?? 0) >= 3 ? 2 : 1)) {
      if(this._破置顶(t,s,owner))continue; this._解除(t, s, ctx, '驱散'); this._事件({ 类型: '侵蚀驱散', 行动者: owner?.出场称呼 ?? null, 目标: t.出场称呼, 状态名称: s.名称 });
    }
  }
  /** 即死：侵蚀抗性者必死、保命挡不住；首领、精英不受；其余人先按概率，再过抵抗，身上的保命（保命机制这类）照常接得住。 */
  _即死(e, owner, t, ctx) {
    const f = this._场, 克 = this._常驻(t, '侵蚀抗性').length > 0;
    const 键 = `${f.战斗名称}|${f.轮次}|${f.回合序号}|${f.技能序号}|${t.出场称呼}|即死|${owner.出场称呼}`;
    if (!克) {
      if (['首领', '精英'].includes(t.等阶)) { this._事件({ 类型: '即死免疫', 目标: t.出场称呼, 施加者: owner.出场称呼 }); return; }
      if (this._挡下效果(t, owner, '即死')) return;
      if (抵抗骰(键) >= e.概率) return;
      const 抗 = this._抵抗率(t, owner, { 名称: '即死' });
      if (!this._预测 && 抗 > 0 && 抵抗骰(键 + '|抵抗') < 抗) { this._事件({ 类型: '状态抵抗', 目标: t.出场称呼, 状态名称: '即死', 施加者: owner.出场称呼 }); return; }
    }
    this._事件({ 类型: '即死', 行动者: owner.出场称呼, 目标: t.出场称呼 });
    this._伤害({ 类型: '造成伤害', 伤害类型: '真实', 元素: '暗', 数值来源: '目标最大生命', 比例: 1, 段数: 1, 失衡增加: 0, 无视护盾: '是', 无视减伤: '是', 来源类别: '主动技能' }, owner, t, { ...ctx, 即死: true }, null);
  }
  /** 反击：被对手的主动出手打中（受击）、在防御架势里被打中（防御，与受击相加）、闪开对手的出手（闪避）时，回敬攻击者一次真实伤害，算作追击（追击不再引出反击）。
   *  受击与防御按这一下的生命与护盾损失乘比例；闪避按自身攻击与魔攻的较高者乘比例。同一时机的几条比例相加。 */
  _反击(守, 攻, 时机, 损失, parent = {}) {
    if (!守 || !攻 || !存活(守) || !存活(攻) || 守.阵营 === 攻.阵营) return;
    const es = this._常驻(守, '反击'); if (!es.length) return;
    const 防 = 守.状态.some(s => s.生效 && s.名称 === '防御架势');
    const 比 = es.filter(e => e.时机 === 时机 || (时机 === '受击' && 防 && e.时机 === '防御')).reduce((a, e) => a + (e.比例 ?? 0), 0);
    if (比 <= 0) return;
    const v = this._数值(守), n = Math.round((时机 === '闪避' ? Math.max(v.攻击, v.魔攻) : 损失) * 比);
    if (n <= 0) return;
    // 反击自成一次伤害：不沿用对手那一招的技能、目标与结算上下文（侵蚀属性判定、伤害计算前的触发都按反击本身算）。
    this._伤害({ 类型: '造成伤害', 伤害类型: '真实', 元素: '无', 数值来源: '固定数值', 数值: n, 段数: 1, 失衡增加: 0, 无视护盾: '否', 无视减伤: '否', 来源类别: '追击' }, 守, 攻, { 技能序号: parent.技能序号, 攻击者: 守 }, { 名称: '反击', 施加者: null });
  }
  /** 守方对这一招的闪避率：速度快过攻方的部分（每快一倍加 速度闪避），加上身上的闪避效果与四维加成，封顶五成；范围招（非单体）减半。
   *  只躲对手的主动出手：自己和同伴的招、处决，以及失衡或被限制正常行动（眩晕）时都躲不开。 */
  _闪避率(守, 攻, s) {
    if (!守 || !攻 || 守 === 攻 || 守.阵营 === 攻.阵营 || !存活(守)) return 0;
    if ((s?.效果 ?? []).some(e => e.类型 === '处决')) return 0;
    if (守.状态.some(x => x.生效 && x.名称 === '失衡') || this._常驻(守, '限制行动').some(e => e.限制项目 === '正常行动')) return 0;
    const 守速 = this._数值(守).速度, 攻速 = Math.max(1, this._数值(攻).速度);
    const mate=守.edgeLove&&this._同伴(守,'player')
    const wind=this._场.单位.filter(m=>actingAs(m,MI)&&m.阵营===守.阵营&&this._风阵内(m,守)).reduce((n,m)=>Math.max(n,m.windPlus?.20:.15),0)
    const evade=this._evade7(守)+this._bandDodge(守)+this._saekanoDodge(守)+this._exp31Dodge(守,攻)+(守.calm?.25:0)+(mate&&单位距(守,mate)<=3?.1:0)+wind
    const dodge = Math.max(0, Math.min(starTier(守)===4?1:闪避上限, evade+(守.stepDodge?.1:0)+(攻.insight?.[守.resonance?.owner||守.出场称呼]||0)*.1+starTier(守)*.05+Math.max(0, 守速 / 攻速 - 1) * this.constructor.速度闪避 + this._比例加成(守, '闪避')));
    if(this._arSure(攻,守,s))return 0
    const accuracy = this._arAccuracy(攻,守)*this._accuracy7(攻)*this._w6aStatusModifiers(攻).accuracyMultiplier*(1-(攻.illusion?.rate||0))*(攻.blindWind?.85:1)*(攻.sharp?1.15:1);
    const rate = Math.max(0, Math.min(starTier(守)===4?1:0.95, 1 - (1 - dodge) * Math.max(0, accuracy)-(s?.bandHit||0)));
    return s?.范围?.形状 && s.范围.形状 !== '单体' ? rate / 2 : rate;
  }
  /** 这一招打来时守方闪不闪得开：用战斗名、轮次、回合、技能序号和双方名字算一个固定的数，同一场重放结果一致。界面预测时一律按命中算，不提前泄底。 */
  _闪避(守, 攻, s, seq) {
    if (this._预测) return false;
    const 率 = this._闪避率(守, 攻, s); if (率 <= 0) return false;
    const f = this._场;
    return 抵抗骰(`${f.战斗名称}|${f.轮次}|${f.回合序号}|${seq}|${守.出场称呼}|闪避|${攻.出场称呼}`) < 率;
  }
  /** 原因：驱散时写「驱散」，界面和回报据此和自然到期、主动解除分开。 */
  _解除(u, s, ctx = {}, 原因) {
    if (!u.状态.includes(s)) return;
    u.状态 = u.状态.filter(x => x !== s);
    if (s.生效) {
      const names = new Set(开放列表(s).map(x => x.名称));
      u.技能 = u.技能.filter(x => !names.has(x.名称));
      for (const name of names) { delete u.冷却[name]; delete u._次数[name]; delete u._AI次数[name]; }
      if (形态效果(s)) {
        if (s.原形态名称 === null) delete u.形态名称; else u.形态名称 = s.原形态名称;
      }
    }
    for (const v of this._场.单位) v._护盾 = v._护盾.filter(sh => sh._状态 !== s.名称 || sh._持有者 !== u.出场称呼);
    for (const r of s.记录 ?? []) if (r.清空时机 === '战斗结束') u._记录[r.名称] = s.记录值[r.名称];
    this._夹资源(u); this._事件({ 类型: '状态解除', instanceId:s.instanceId,原因:原因??(s.剩余回合===0?'到期':'解除'),行动者:ctx.攻击者?.出场称呼,目标: u.出场称呼, 状态名称: s.名称, ...(原因 ? { 原因 } : {}) });
    if (s.名称 === '失衡') { delete u.处决过; this._同步处决(); }
    if (s.生效) this._触发(u, '状态解除', ctx, s);
  }
  /** 维持类状态在持有者回合开始时支付维持消耗；资源不够时以维持资源不足解除（生命支付至少留 1 点）。 */
  _维持(u, s, ctx) {
    const cost = Object.entries(s.维持消耗);
    if (cost.every(([k, v]) => k === '生命' ? u.当前资源.生命 > v : u.当前资源[k] >= v)) {
      for (const [k, v] of cost) u.当前资源[k] -= v;
    } else this._解除(u, s, ctx);
  }
  _结束状态(u, event, ctx, filter = () => true) {
    for (const s of [...u.状态]) if (filter(s) && s.结束条件?.some(c => c.事件 === event)) this._解除(u, s, ctx);
    u._护盾 = u._护盾.filter(sh => !sh.结束条件.some(c => c.事件 === event) || event === '本次技能结束' && sh.技能序号 !== ctx.技能序号);
  }
  _触发(u, timing, ctx, only) {
    const states = only ? [only] : [...u.状态];
    for (const s of states) {
      if (!s.生效 || (!only && !u.状态.includes(s))) continue;
      for (let i = 0; i < s.触发规则.length; i++) {
        const r = s.触发规则[i], key = `${u.出场称呼}\u0000${s.名称}\u0000${i}`;
        if (r.时机 !== timing || this._触发链.has(key)) continue;
        if (this._常驻(u, '限制行动').some(e => e.限制项目 === '反应行动') && ['技能开始', '攻击包开始', '技能结束', '伤害计算前', '生命扣除前', '生命扣除后', '友方生命扣除后', '造成伤害后', '击败目标后'].includes(timing)) continue;
        const contexts = ctx.目标?.length > 1 && (目标条件(r.条件) || 目标分支(r.执行效果)) ? ctx.目标.map(t => ({ ...ctx, 目标: [t] })) : [ctx];
        for (const current of contexts) {
          if (!u.状态.includes(s) && timing !== '状态解除' || r.次数限制 && (s._次数[i] ?? 0) >= r.次数限制.最多次数) break;
          if (!this._条件(r.条件, u, current, s)) continue;
          // 每一下各掷一次（多段、多目标各自判定）：骰序逐次加一，仍是确定的
          if (r.概率 !== undefined && r.概率 < 1 && 抵抗骰(`${this._场.战斗名称}|${this._场.轮次}|${this._场.回合序号}|${this._场.技能序号}|${u.出场称呼}|${s.名称}|触发${i}|${this._场.掷序 = (this._场.掷序 ?? 0) + 1}`) >= r.概率) continue;
          this._花费步骤(); s._次数[i] = (s._次数[i] ?? 0) + 1; this._触发链.add(key);
          try {
            const targets = this._对象(r.作用对象 ?? '自己', u, current, [u], s, r.记录名称 ?? r.单位名称, r.范围);
            this._执行(r.执行效果, u, current, targets, s);
          } finally { this._触发链.delete(key); }
          if (r.次数限制 && s._次数[i] >= r.次数限制.最多次数) this._结束状态(u, '次数耗尽', current, x => x === s);
        }
        if (!u.状态.includes(s) && timing !== '状态解除') break;
      }
    }
  }
  _重置(u, timing, 技能计数 = true) {
    for (const s of u.状态) for (let i = 0; i < s.触发规则.length; i++) if (周期表[s.触发规则[i].次数限制?.统计周期] === timing) s._次数[i] = 0;
    if (技能计数) for (const s of u.技能) if (周期表[s.次数限制?.统计周期] === timing) u._次数[s.名称] = 0;
    if (技能计数) for (const row of Object.values(u.akaneSkillHistory||{})) if(周期表[row.period]===timing)row.uses=0;
  }
  _计时(u, timing, snapshot, ctx) {
    const stamp = `${this._场.轮次}/${this._场.回合序号}/${timing}`;
    for (const s of snapshot) if (u.状态.includes(s) && s.生效 && s.计时节点 === timing && s.剩余回合 !== null && (!s.untilTurn||u._回合>=s.untilTurn)&&s._末尾刷新 !== stamp) { s.剩余回合--; if (s.剩余回合 <= 0) this._解除(u, s, ctx); }
  }
}

/** 「效果抵抗」在这里挡的效果：对手加在人身上的非伤害效果。施加状态在 _施加状态 里挡（失衡等别处挂的也走那里），即死在 _即死 里挡；造成伤害、处决照常结算。 */
const 效果可挡 = ['移除状态', '驱散增益', '位移', '强制位移', '恢复资源', '获得护盾'];
/** 按得到的先后排，最近的在前：重挂过的按重挂那一下算；旧存档没有得到序号的排在后面，再按施加技能序号和挂上的先后。 */
function 新近(states) {
  return states.map((s, i) => [s, i]).sort(([a, i], [b, j]) => (b.得到序号 ?? -1) - (a.得到序号 ?? -1) || (b._技能序号 ?? 0) - (a._技能序号 ?? 0) || j - i).map(([s]) => s);
}
/** 控制类：眩晕、定身、沉默、致盲这几样，或效果里限制行动、移动、技能的状态。 */
function 是控制(def) {
  if (['眩晕', '定身', '沉默', '致盲'].includes(def?.名称)) return true;
  return (def?.效果 ?? []).some(e => ['限制行动', '限制移动', '限制技能'].includes(e.类型));
}
/** 这个状态是不是封施术招的沉默类（名字叫沉默，或效果里限制施术标签的技能）。 */
function 封施术(def) {
  if (def?.名称 === '沉默') return true;
  try { return (规范状态(def).效果 ?? []).some(e => e.类型 === '限制技能' && (e.技能标签列表 ?? []).includes('施术')); } catch { return false; }
}
/** 由一段文字得到 0 到 1 之间固定的数。 */
function 抵抗骰(s) { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h / 4294967296; }

return {效果结算部分};
})();


const 模块7=(()=>{
// 回合流转：行动顺序、推进节点、结束行动、撤离与胜负判定。
const { 复制, 要求, 存活, 在场, 濒死, 体型, 占格键, 点距, 同格, 距离, 单位距, 失衡消退, 行动点上限 }=模块3;
/** 仇恨每过一轮留下七成。 */
const 仇恨留存 = 0.7;

class 回合流转部分 {
  _盛宴在场数() {
    return this._场.单位.filter(u => u.阵营 === '敌方' && 存活(u)).length;
  }

  _初始化盛宴(x, dictionaries) {
    const f = this._场, raw = x.怪物盛宴配置 ?? x.怪物盛宴;
    const points = x.撤离点 ?? x.地图?.撤离点 ?? raw?.撤离点 ?? raw?.extractionPoints ?? [];
    要求(Array.isArray(points), '撤离点须为边缘格数组');
    for (const p of points) {
      this._校验格(p);
      要求(p.列 === 1 || p.行 === 1 || p.列 === f.地图.列 || p.行 === f.地图.行, '撤离点必须在地图边缘');
    }
    f.撤离点 = points;
    if (!raw) return;
    const cfg = raw.prototypes ? raw : new UnitBuilder(dictionaries).buildFeast(raw);
    要求(['waves', 'endless'].includes(cfg.mode), '未知的盛宴模式');
    for (const edge of [cfg.edge, ...cfg.waves.map(w => w.edge)]) {
      要求(edge == null || ['北','东','南','西'].includes(edge), '增援边缘须为北、东、南或西');
    }
    f.怪物盛宴配置 = cfg;
    f.叙事模式 = '自动战斗';
    f.当前波次 = 1;
    f.已刷出计数 = 0;
    f.待入场预警 = [];
    f.固定波游标 = 0;
    f.候场批次 = null;
    f.下次增援轮次 = 1 + cfg.intervalRounds;
  }

  // One pass over legal perimeter anchors. Reserve the entire footprint, including downed bodies.
  _边缘落点(unit, preferred, reservations) {
    const map = this._地图(), maxCol = map.列 - 体型(unit) + 1, maxRow = map.行 - 体型(unit) + 1;
    const blocked = new Set(reservations);
    for (const u of this._场.单位.filter(在场)) for (const key of 占格键(u)) blocked.add(key);
    let best = null, bestDistance = Infinity;
    for (let row = 1; row <= maxRow; row++) for (let col = 1; col <= maxCol; col++) {
      if (row !== 1 && row !== maxRow && col !== 1 && col !== maxCol) continue;
      const p = { 列: col, 行: row }, d = 距离(p, preferred);
      if (d < bestDistance && !this._blocked(unit,p) && 占格键(unit, p).every(key => !blocked.has(key))) {
        best = p; bestDistance = d;
      }
    }
    return best;
  }

  _预警增援(batch, available) {
    const f = this._场, cfg = f.怪物盛宴配置, map = f.地图;
    const edge = batch.edge || cfg.edge || ['北','东','南','西'][(batch.波次 - 2) % 4];
    const preferred = { 列: edge === '西' ? 1 : edge === '东' ? map.列 : Math.ceil(map.列 / 2),
      行: edge === '北' ? 1 : edge === '南' ? map.行 : Math.ceil(map.行 / 2) };
    const reserved = new Set(f.待入场预警.flatMap(w => 占格键(w, w.位置)));
    const names = new Set([...f.单位, ...f.待入场预警].map(u => u.出场称呼));
    while (available-- > 0 && batch.队列.length) {
      const group = batch.队列[0];
      const index = group.prototype ?? weightedSpecies(cfg.spawnPool).prototype;
      const template = cfg.prototypes[index], p = this._边缘落点(template, preferred, reserved);
      if (!p) { this._事件({ 类型: '增援受阻', 波次: batch.波次, 原因: '边缘没有足够的空格，下轮重试' }); break; }
      const species = template.显示名称 || template.出场称呼;
      let serial = f.已刷出计数 + f.待入场预警.length + 1;
      let name = species + '-' + serial;
      while (names.has(name)) name = species + '-' + (++serial);
      names.add(name);
      const side = p.行 === 1 ? '北' : p.列 + 体型(template) - 1 === map.列 ? '东' :
        p.行 + 体型(template) - 1 === map.行 ? '南' : '西';
      const warning = { 原型: index, 位置: p, 档案ID: template.档案ID, 物种: species,
        显示名称: name, 出场称呼: name, 体型: 体型(template), 方位: side, 波次: batch.波次, 入场轮次: f.轮次 + 1 };
      f.待入场预警.push(warning);
      for (const key of 占格键(template, p)) reserved.add(key);
      this._事件({ 类型: '增援预警', ...warning });
      if (--group.count === 0) batch.队列.shift();
    }
  }

  _投放增援() {
    const f = this._场, cfg = f.怪物盛宴配置, waiting = [];
    const arrivals = [];
    const reserved = new Set(f.待入场预警.flatMap(w => 占格键(w, w.位置)));
    for (const w of f.待入场预警) {
      if (w.入场轮次 > f.轮次) { waiting.push(w); continue; }
      for (const key of 占格键(w, w.位置)) reserved.delete(key);
      const p = this._盛宴在场数() < cfg.maxActiveEnemies && this._边缘落点(w, w.位置, reserved);
      if (!p) {
        waiting.push({ ...w, 入场轮次: f.轮次 + 1 });
        for (const key of 占格键(w, w.位置)) reserved.add(key);
        this._事件({ 类型: '增援受阻', 目标: w.出场称呼, 波次: w.波次, 位置: w.位置, 原因: '入口被占或敌方已满员，下轮重试' });
        continue;
      }
      const unit = this._规范单位({ ...复制(cfg.prototypes[w.原型]), 出场称呼: w.出场称呼, 显示名称: w.显示名称, 位置: p });
      f.单位.push(unit);
      arrivals.push(unit);
      f.当前波次 = w.波次;
      f.已刷出计数++;
      this._事件({ 类型: '增援闯入', 目标: w.出场称呼, 档案ID: w.档案ID, 波次: w.波次, 预警位置: w.位置, 位置: p, 改道: !同格(w.位置, p) });
    }
    f.待入场预警 = waiting;
    for (const unit of arrivals) this._入场效果(unit);
  }

  _盛宴轮初() {
    const f = this._场, cfg = f.怪物盛宴配置;
    if (!cfg) return;
    this._投放增援();
    if (f.待入场预警.length) return;
    const alive = this._盛宴在场数(), available = cfg.maxActiveEnemies - alive;
    if (available <= 0) return;
    if (cfg.mode === 'waves') {
      if (!f.候场批次) {
        const wave = cfg.waves[f.固定波游标];
        if (!wave || (wave.round != null && f.轮次 + 1 < wave.round) ||
            (wave.enemiesAtMost != null && alive > wave.enemiesAtMost)) return;
        const queue = wave.units.length ? 复制(wave.units) : [{ count: wave.count }];
        f.候场批次 = { 波次: 2 + f.固定波游标++, edge: wave.edge, 队列: queue };
      }
      this._预警增援(f.候场批次, available);
      if (!f.候场批次.队列.length) f.候场批次 = null;
    } else {
      if (cfg.targetRounds != null && f.轮次 >= cfg.targetRounds) return;
      if (f.轮次 + 1 < f.下次增援轮次 && (cfg.enemiesAtMost == null || alive > cfg.enemiesAtMost)) return;
      this._预警增援({ 波次: f.当前波次 + 1, 队列: [{ count: cfg.batchSize }] }, available);
      if (f.待入场预警.length) f.下次增援轮次 = f.轮次 + 1 + cfg.intervalRounds;
    }
  }

  _盛宴快照() {
    const f = this._场;
    if (!f.怪物盛宴配置) return f.撤离点?.length ? { 撤离点: f.撤离点 } : {};
    return { 怪物盛宴配置: f.怪物盛宴配置, 当前波次: f.当前波次, 已刷出计数: f.已刷出计数,
      待入场预警: f.待入场预警, pendingSpawns: f.待入场预警, 撤离点: f.撤离点,
      固定波游标: f.固定波游标, 候场批次: f.候场批次, 下次增援轮次: f.下次增援轮次 };
  }

  _恢复盛宴(x) {
    this._初始化盛宴(x);
    const f = this._场, cfg = f.怪物盛宴配置;
    if (!cfg) return;
    for (const key of ['当前波次','已刷出计数','固定波游标','下次增援轮次']) {
      要求(Number.isSafeInteger(x[key]) && x[key] >= (['当前波次','下次增援轮次'].includes(key) ? 1 : 0), '接续缺少盛宴计数：' + key);
      f[key] = x[key];
    }
    要求(f.固定波游标 <= cfg.waves.length, '接续波次越界');
    const validPrototype = index => Number.isSafeInteger(index) && index >= 0 && index < cfg.prototypes.length;
    const warnings = x.待入场预警 ?? x.pendingSpawns;
    要求(Array.isArray(warnings), '接续缺少待入场预警');
    const names = new Set(f.单位.map(u => u.出场称呼)), cells = new Set();
    for (const w of warnings) {
      要求(validPrototype(w.原型) && typeof w.出场称呼 === 'string' && !names.has(w.出场称呼) &&
        w.体型 === 体型(cfg.prototypes[w.原型]) && Number.isSafeInteger(w.入场轮次) && w.入场轮次 > f.轮次 &&
        Number.isSafeInteger(w.波次) && w.波次 >= f.当前波次, '接续增援预警无效');
      this._校验格(w.位置, 体型(w));
      要求(w.位置.列 === 1 || w.位置.行 === 1 || w.位置.列 + 体型(w) - 1 === f.地图.列 ||
        w.位置.行 + 体型(w) - 1 === f.地图.行, '接续预警必须位于边缘');
      for (const key of 占格键(w, w.位置)) { 要求(!cells.has(key), '接续预警格重叠'); cells.add(key); }
      names.add(w.出场称呼);
    }
    f.待入场预警 = warnings;
    if (x.候场批次) {
      const batch = x.候场批次;
      要求(cfg.mode === 'waves' && Number.isSafeInteger(batch.波次) && batch.波次 === f.固定波游标 + 1 &&
        Array.isArray(batch.队列) && batch.队列.length && batch.队列.every(g => Number.isSafeInteger(g.count) &&
          g.count > 0 && (validPrototype(g.prototype) || g.prototype == null && cfg.spawnPool.length)), '接续候场批次无效');
    }
    f.候场批次 = x.候场批次 ?? null;
  }


  /** 速度从快到慢；同速时敌我交替出手，先手阵营逐轮轮换（奇数轮己方先），避免排在名单前面的一方总占先机。 */
  _重排() {
    this._refreshW6AAuraSuppression?.();
    const 组 = new Map();
    for (const u of this._场.单位.filter(存活)) { const v = this._数值(u).速度; if (!组.has(v)) 组.set(v, []); 组.get(v).push(u); }
    const 先 = (this._场.轮次 ?? 1) % 2 === 1 ? '己方' : '敌方';
    this._场.顺序 = [...组.entries()].sort((a, b) => b[0] - a[0]).flatMap(([, us]) => {
      const a = us.filter(u => u.阵营 === 先), b = us.filter(u => u.阵营 !== 先), out = [];
      for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) out.push(a[i]); if (b[i]) out.push(b[i]); }
      return out;
    }).map(u => u.出场称呼);
    this._场.索引 = -1;
  }
  _推进() {
    要求(!this._叙事(), '叙事模式禁止推进生命周期');
    const f = this._场;
    // 夺取行动：插队的人排在刚结束的那位后面，马上开回合
    if (f.插队?.length) { f.顺序 = [...f.顺序.slice(0, f.索引 + 1), ...f.插队, ...f.顺序.slice(f.索引 + 1)]; f.插队 = []; }
    while (++f.索引 < f.顺序.length) {
      const u = this._单位(f.顺序[f.索引]); if (!存活(u)) continue;
      f.当前行动者 = u.出场称呼; f.阶段 = '行动开始前';
      this._继续节点(); return;
    }
    f.当前行动者 = null; f.阶段 = '整轮结束前'; this._继续节点();
  }
  _继续节点() {
    要求(!this._叙事(), '叙事模式禁止推进生命周期');
    const f = this._场; f.等待正文 = false;
    if (f.阶段 === '战斗结束前') { this._完成战斗结束(); return; }
    if (f.结束 || f.阶段 === '行动中') return;
    if (f.阶段 === '行动结束前') { this._处理行动结束(); return; }
    if (f.阶段 === '行动开始前') {
      const u = this._单位(f.当前行动者);
      if (!存活(u)) { this._推进(); return; }
      f.回合序号++; u._回合++; u.当前行动点 = this._起手行动点(u);
      this._bandStart(u); this._saekanoStart(u); this._oregairuStart(u); this._exp31Start(u)
      if(!存活(u)){this._判定结束();if(!f.结束)this._推进();return}
      if(rubyUnit(u)){
        u.starSteps=0
        u.starAttacked=false
        delete u.stepDodge
        if(starTier(u)===4){
          u.当前行动点++
          this._事件({类型:'临时AP',目标:u.出场称呼,来源:'超新星',数值:1})
        }
      }
      this._明星行动初(u)
      this._节奏预约(u);
      if(actingAs(u,'char-oshi-kana')){u.realAttacks=0;u.chain=u.leading?this._同台(u).initial:0} u.当前移动额度 = Math.max(0,this._移动额度上限(u)+(u.stageMove||0)+(u.order?.mode==='move'?(u.order.steps??(u.order.bonus===.3?3:2)):0)-(u.slowNext?1:0))
      this._风弧回合(u)
      delete u.stageMove;delete u.slowNext
      if(u.order?.mode==='move')delete u.order
      u.零点次数 = 0; u._AI次数 = {}; u._AI步数 = 0;
      if (u.操控 === '是') f.接管操作 = [];
      this._重置(u, '自身回合开始'); const ctx = { 目标: [u] };
      this._事件({ 类型: '行动开始', 行动者: u.出场称呼 });
      const old = [...u.状态];
      for (const s of old) if (!s.生效 && u.状态.includes(s)) this._启用状态(u, s, ctx);
      for (const s of old) if (s.生效 && s.维持消耗 && u.状态.includes(s)) this._维持(u, s, ctx);
      for (const s of old) if (u.状态.includes(s)) this._触发(u, '自身回合开始', ctx, s);
      f.阶段 = '行动中'; this._判定结束()
      if(!f.结束&&u.arMarks?.some(m=>m.mods?.stun)){this._事件({类型:'行动跳过',行动者:u.出场称呼,原因:'眩晕'});this._结束行动(u.出场称呼)}
      return;
    }
    if (f.阶段 === '整轮结束前') {
      const 轮末状态 = new Map(f.单位.map(u => [u, [...u.状态]])), start = f.轮起;
      this._阶段 = '整轮结束';
      for (const u of f.单位) {
        const ctx = { 目标: [u] }; this._触发(u, '整轮结束', ctx); this._计时(u, '整轮结束', 轮末状态.get(u), ctx);
      }
      this._w6aTickEnvironmentStatuses?.();
      this._阶段 = '';
      this._事件({ 类型: '轮次结束', 轮次: f.轮次 }); f.已结算轮次 = f.轮次;
      if (!this._判定结束()) { f.阶段 = '整轮开始前'; this._继续节点(); }
      f.最近回报 = { 事件: 复制(f.事件.slice(start)), 最终状态: this.获取状态(), 已结算轮次: f.已结算轮次 };
      f.轮起 = f.事件.length; return;
    }
    if (f.阶段 === '整轮开始前') {
      f.轮次++;
      for (const u of f.单位) { this._重置(u, '整轮开始'); if (存活(u)) { this._恢复(u, '专注值', 30, { 目标: [u] }); u.失衡值 = Math.max(0, (u.失衡值 ?? 0) - 失衡消退); } }
      // 仇恨每轮淡三成，一下打出来的高伤不会记一整场。
      for (const u of f.单位) if (u.仇恨) { const 留 = Object.entries(u.仇恨).map(([k, v]) => [k, Math.round(v * 仇恨留存 * 1e4) / 1e4]).filter(([, v]) => v >= 1e-3); u.仇恨 = Object.fromEntries(留); }
      this._专属应援();for (const u of f.单位.filter(存活)) this._触发(u, '整轮开始', { 目标: [u] });
      this._盛宴轮初();this._明星轮初()
      if (!this._判定结束()) { this._重排(); this._推进(); }
    }
  }
  _结束行动(name) {
    this._行动者(name, true);
    this._场.阶段 = '行动结束前';
    if (this._叙事()) {
      this._场.等待正文 = true;
      this._事件({ 类型: '行动封存', 行动者: name });
    } else this._处理行动结束();
  }
  _处理行动结束() {
    const u = this._单位(this._场.当前行动者), states = [...u.状态], ctx = { 目标: [u] };
    // Personal barriers tick on the holder's turn, independently of source and status timers.
    u._护盾 = u._护盾.filter(sh => sh.计时节点 !== '自身回合结束' || sh.剩余回合 == null || --sh.剩余回合 > 0);
    this._bandEnd(u); this._saekanoEnd(u); this._oregairuEnd(u); this._exp31End(u)
    this._风弧结束(u);this._阶段 = '自身回合结束'; this._触发(u, '自身回合结束', ctx);
    for (const [key, param] of [['魔力', '每回合结束魔力流失'], ['专注值', '每回合结束专注值流失']]) {
      const loss = Math.max(0, Math.floor(this._精神参数(u, param)));
      if (loss > 0) {
        const actual = Math.min(u.当前资源[key], loss);
        u.当前资源[key] -= actual;
        this._事件({ 类型: '精神代价', 目标: u.出场称呼, 资源: key, 数值: actual, 来源: '精神崩溃状态' });
      }
    }
    if(actingAs(u,'char-oshi-kana')){u.chain=0;if(u.supportEnd<=u._回合)delete u.kanaSupport}
    for(const k of ['order','tearTarget','nextBoost','resonance','heartMark'])if(u[k]?.end<=u._回合)delete u[k]
    for(const k of ['stableUntil','hesitation','improv'])if(u[k]<=u._回合)delete u[k]
    for(const state of Object.values(u.fanProgress||{}))if(state.until<=u._回合)delete state.until
    this._舞台刷新()
    delete u.followMove
    if(u.loveShield?.end<=u._回合){
      delete u.loveShield
      u._护盾=u._护盾.filter(sh=>sh.stageKey!=='爱的谎言')
    }
    if(u.trueLove?.end<=u._回合)delete u.trueLove
    if(u.illusion?.end<=u._回合)delete u.illusion
    if(u.miracle?.ticks===0)delete u.miracle
    if(u.tacticalGap?.end<=u._回合)delete u.tacticalGap
    for(const a of states)if(a.pin<=u._回合)delete a.pin; this._计时(u, '自身回合结束', states, ctx); this._阶段 = '';
    for (const k of Object.keys(u.冷却)) u.冷却[k] = Math.max(0, u.冷却[k] - 1);
    for(const row of Object.values(u.akaneSkillHistory||{}))row.cooldown=Math.max(0,row.cooldown-1);
    if (u.召唤兽 === '是' && !u.状态.some(x => x.召唤时限)) this._退场(u, '时限');
    u.当前行动点 = 0; this._事件({ 类型: '行动结束', 行动者: u.出场称呼 });
    if (!this._判定结束()) this._推进();
  }
  结束行动(name) { return this._事务(() => this._结束行动(name)); }
  /** 撤离：一枚二十面骰加速度修正，不低于难度即全队撤离；掷出 1 必败、20 必成。难度随贴身的敌人和在场的首领升高。 */
  _撤离难度(u) {
    const foes = this._场.单位.filter(v => 存活(v) && v.阵营 !== u.阵营);
    const 贴身 = foes.filter(v => 单位距(u, v) <= 1).length, 首领 = foes.some(v => 体型(v) === 2 || v.等阶 === '首领');
    const 最快 = Math.max(0, ...foes.map(v => this._数值(v).速度)), 修正 = Math.max(-5, Math.min(5, Math.floor((this._数值(u).速度 - 最快) / 4)));
    const f = this._场, points = f.撤离点 || [];
    const party = f.单位.filter(v => v.阵营 === '己方' && 在场(v) && v.召唤兽 !== '是');
    const near = v => points.some(p => 点距(p, v) <= 1);
    const 撤离点加成 = points.some(p => 点距(p, u) === 0) ? 4 : 0;
    const 集结加成 = points.length && party.every(near) ? 2 : 0;
    const 待救援 = f.怪物盛宴配置 ? party.filter(v => 濒死(v) && !(v.拖离者 &&
      (!points.length || near(v)) && party.some(ally => 存活(ally) && 单位距(ally, v) <= 1))).map(v => v.出场称呼) : [];
    const 难度 = 10 + 2 * 贴身 + (首领 ? 5 : 0);
    const 总修正 = 修正 + 撤离点加成 + 集结加成;
    let 成 = 0; for (let d = 1; d <= 20; d++) if (d === 20 || (d !== 1 && d + 总修正 >= 难度)) 成++;
    return { 难度, 修正: 总修正, 速度修正: 修正, 撤离点加成, 集结加成, 贴身, 首领, 待救援, 成功率: 待救援.length ? 0 : 成 / 20,
      ...(待救援.length ? { 原因: '先救起或拖离并掩护濒死同伴：' + 待救援.join('、') } : {}) };
  }
  /** 开战闸门上的逃跑：还没开打，不看行动点和当前行动者，难度照撤离算（双方站位、首领、速度）。只读。 */
  开战前撤离预估(name) { try { const u = this._单位(name); 要求(u.阵营 === '己方', '只有己方可以撤离'); const estimate = this._撤离难度(u); return { 可用: !estimate.待救援.length, ...estimate }; } catch (e) { return { 可用: false, 原因: e.message }; } }
  撤离预估(name) { try { const u = this._行动者(name); 要求(u.阵营 === '己方', '只有己方可以撤离'); const estimate = this._撤离难度(u); return { 可用: u.当前行动点 >= 2 && !estimate.待救援.length, ...(u.当前行动点 < 2 ? { 原因: '撤离需要2行动点' } : {}), ...estimate }; } catch (e) { return { 可用: false, 原因: e.message }; } }
  _撤离(name, 骰) {
    const u = this._行动者(name), f = this._场; 要求(u.阵营 === '己方', '只有己方可以撤离'); 要求(u.当前行动点 >= 2, '撤离需要2行动点');
    const estimate = this._撤离难度(u); 要求(!estimate.待救援.length, estimate.原因);
    const { 难度, 修正, 撤离点加成, 集结加成 } = estimate, d = 骰 ?? 1 + Math.floor(Math.random() * 20);
    要求(Number.isInteger(d) && d >= 1 && d <= 20, '骰点必须是1到20的整数');
    const 成功 = d === 20 || (d !== 1 && d + 修正 >= 难度);
    this._事件({ 类型: '撤离判定', 行动者: name, 骰: d, 修正, 撤离点加成, 集结加成, 难度, 成功: 成功 ? '是' : '否' });
    if (this._叙事() || u.操控 === '是') f.接管操作.push({ 类型: '撤离', 行动者: name, 骰: d, 修正, 难度, 成功: 成功 ? '是' : '否' });
    if (!成功) { u.当前行动点 = 0; this._结束行动(name); return; }
    f.结束 = true; f.结果 = '己方撤离'; f.阶段 = '战斗结束前';
    for(const unit of f.单位)if(unit.akaneAnalysis)this._清理演绎(unit,true);
    if (this._叙事()) { f.等待正文 = true; this._事件({ 类型: '战斗判定', 结果: f.结果 }); }
    else this._完成战斗结束('己方撤离');
  }
  撤离(name, 骰) { return this._事务(() => this._撤离(name, 骰)); }
  _判定结束() {
    const f = this._场; if (f.结束) return true;
    const ours = f.单位.some(u => u.阵营 === '己方' && 存活(u)), enemies = f.单位.some(u => u.阵营 === '敌方' && 存活(u));
    const cfg = f.怪物盛宴配置;
    const survived = cfg?.mode === 'endless' && cfg.targetRounds != null && f.已结算轮次 >= cfg.targetRounds;
    const reinforcements = cfg && (cfg.mode === 'endless' || f.固定波游标 < cfg.waves.length || f.候场批次 || f.待入场预警.length);
    if (ours && !survived && (enemies || reinforcements)) return false;
    if (ours && survived) this._事件({ 类型: '坚守完成', 目标轮数: cfg.targetRounds });
    f.结束 = true; f.结果 = !ours ? '己方失败' : '己方胜利'; f.阶段 = '战斗结束前';
    for(const unit of f.单位)if(unit.akaneAnalysis)this._清理演绎(unit,true);
    if (this._叙事()) { f.等待正文 = true; this._事件({ 类型: '战斗判定', 结果: f.结果 }); }
    else this._完成战斗结束();
    return true;
  }
  _完成战斗结束(结果) {
    const f = this._场;
    for (const u of f.单位) {
      if (u.akaneAnalysis) this._清理演绎(u, true);
      u.当前行动点 = 0; this._结束状态(u, '战斗结束', { 目标: [u] }); u._记录 = {};
      for (const s of u.状态) for (const r of s.记录 ?? []) if (r.清空时机 === '战斗结束') delete s.记录值[r.名称];
    }
    f.结果 = 结果 ?? (['己方撤离', '停战'].includes(f.结果) ? f.结果 : f.单位.some(u => u.阵营 === '己方' && 存活(u)) ? '己方胜利' : '己方失败');
    this._arPactEnd()
    f.阶段 = '战斗结束'; f.当前行动者 = null; f.等待正文 = false;
    this._事件({ 类型: '战斗结束', 结果: f.结果 });
  }
}

return {回合流转部分};
})();


const 模块8=(()=>{
// 冻结的 v0.4b 策略，只供 基准旧AI动作 对照。
const { 要求, 格键, 存活, 占格, 单位距, 是队友, 方向名称 }=模块3;
class 旧AI部分 {
  // 冻结的 v0.4b 策略，仅由文件末尾的基准入口调用；不参与正式决策。
  _旧AI指令(u) { return 是队友(u) ? u.指令 : '均衡'; }
  _旧AI指令评分(u, s, targets, 指令) {
    const 进攻 = 指令 === '攻击', 估值 = new Map();
    // 只读估值账本：累计同技能多段/多效果的有效损失，不改真实资源、护盾或状态。
    const 账本 = t => {
      if (!估值.has(t)) 估值.set(t, { 资源: { ...t.当前资源 }, 行动点: t.当前行动点, 护盾: t._护盾.map(sh => ({ ...sh })), 状态: new Set(t.状态.map(v => v.名称)) });
      return 估值.get(t);
    };
    const 防护状态 = state => [...state.效果, ...(state.每层效果 ?? []), ...state.触发规则.flatMap(r => r.执行效果)].some(e =>
      e.类型 === '获得护盾' || e.类型 === '限制生命损失' ||
      e.类型 === '恢复资源' && e.资源 === '生命' ||
      e.类型 === '属性修正' && ['防御', '抗性', '最大生命'].includes(e.属性) && e.数值 > (e.计算方式 === '乘算' ? 1 : 0) ||
      e.类型 === '改变伤害' && (e.伤害方向 ?? '承受') === '承受' && ((e.倍率 ?? 1) < 1 || (e.加值 ?? 0) < 0));
    const 评分 = (effects, ctx, defaults) => {
      let score = 0;
      for (const e of effects) {
        const ts = this._对象(e.作用对象, u, ctx, defaults, null, e.记录名称 ?? e.单位名称, e.范围);
        for (const t of ts) {
          if (!存活(t)) continue;
          if (e.类型 === '条件执行') {
            const c = e.作用对象 === undefined && ts.length > 1 ? { ...ctx, 目标: [t] } : ctx;
            score += 评分(this._条件(e.条件, u, c) ? e.满足时 : e.不满足时, c, [t]);
            continue;
          }
          const friend = t.阵营 === u.阵营, v = 账本(t);
          if (v.资源.生命 <= 0) continue;
          if (e.类型 === '造成伤害') {
            let n = this._量(e, u, t, ctx, null);
            if (e.伤害类型 !== '真实' && ['攻击', '魔攻'].includes(e.数值来源)) {
              const a = this._数值(u)[e.数值来源];
              n = Math.floor(Math.max(a - this._数值(t)[e.伤害类型 === '物理' ? '防御' : '抗性'], a * 0.35) * (e.威力 ?? e.比例));
            }
            const c = { ...ctx, 伤害类型: e.伤害类型, 来源类别: e.来源类别 ?? '主动技能' };
            const out = this._伤害修正(u, '造成', c, false), inc = this._伤害修正(t, '承受', c, e.无视减伤 === '是');
            n = this._应用伤害修正(n, out, inc) * (e.段数 ?? 1);
            let shield = 0;
            if (e.无视护盾 !== '是') for (const sh of v.护盾) if (sh.承伤类型 === '全部' || sh.承伤类型 === e.伤害类型) {
              const loss = Math.min(sh.数值, n); sh.数值 -= loss; n -= loss; shield += loss;
            }
            const keep = Math.max(0, ...this._常驻(t, '限制生命损失').map(e => e.至少保留生命));
            const loss = Math.min(Math.max(0, v.资源.生命 - keep), n); v.资源.生命 -= loss;
            score += friend ? -3 * (loss + shield) : loss * (进攻 ? 1.6 : 0.85) + shield * 0.5;
            if (!friend && v.资源.生命 === 0) score += 进攻 ? 60 + Math.min(120, this._数值(t).最大生命 * 0.25) : 30;
          } else if (e.类型 === '恢复资源' && friend) {
            const ap = e.资源 === '行动点', old = ap ? v.行动点 : v.资源[e.资源];
            const max = ap ? old + 20 : this._数值(t)[`最大${e.资源}`];
            const n = Math.min(this._量(e, u, t, ctx, null), Math.max(0, max - old));
            const weight = e.资源 === '生命' ? (进攻 ? 1.05 : 2.5 + (1 - old / max)) : 0.25;
            score += n * weight;
            if (ap) v.行动点 += n; else v.资源[e.资源] += n;
          } else if (e.类型 === '施加状态' && !v.状态.has(e.状态.名称)) {
            const 防护 = friend && (s.用途 === '防护' || 防护状态(e.状态));
            score += 25 * (防护 ? (进攻 ? 0.6 : 3) : 1);
            v.状态.add(e.状态.名称);
          } else if (e.类型 === '获得护盾' && friend && !v.护盾.some(sh => sh.数值 > 0)) {
            const n = this._量(e, u, t, ctx, null);
            score += Math.min(40, n) * (进攻 ? 0.6 : 2);
            v.护盾.push({ 数值: n, 承伤类型: e.承伤类型 ?? '全部' });
          }
        }
      }
      return score;
    };
    return 评分(s.效果, { 目标: targets, 技能: s, 攻击者: u, 来源类别: '主动技能' }, targets) / Math.max(1, s.行动消耗);
  }
  _旧AI评分(u, s, targets) {
    const 指令 = this._旧AI指令(u);
    if (指令 !== '均衡') return this._旧AI指令评分(u, s, targets, 指令);
    let score = 0;
    for (const e of s.效果) for (const t of this._对象(e.作用对象, u, { 目标: targets }, targets)) {
      const friend = t.阵营 === u.阵营;
      if (e.类型 === '造成伤害') {
        let n = this._量(e, u, t, {}, null);
        if (e.伤害类型 !== '真实' && ['攻击', '魔攻'].includes(e.数值来源)) { const a = this._数值(u)[e.数值来源]; n = Math.max(a - this._数值(t)[e.伤害类型 === '物理' ? '防御' : '抗性'], a * 0.35) * (e.威力 ?? e.比例); }
        score += (friend ? -1.5 : 1) * Math.min(t.当前资源.生命, n * (e.段数 ?? 1));
      } else if (e.类型 === '恢复资源') {
        if (friend) score += Math.min(this._量(e, u, t, {}, null), e.资源 === '行动点' ? 20 : this._数值(t)[`最大${e.资源}`] - t.当前资源[e.资源]) * (e.资源 === '生命' ? 1.5 : 0.25);
      } else if (e.类型 === '施加状态' && !t.状态.some(v => v.名称 === e.状态.名称)) score += 25;
      else if (e.类型 === '获得护盾' && friend && !t._护盾.length) score += Math.min(40, this._量(e, u, t, {}, null));
      else if (e.类型 === '条件执行') score += 5;
    }
    return score / Math.max(1, s.行动消耗);
  }
  _旧AI候选(u, used) {
    let best = null;
    for (const s of u.技能) {
      if ((used.get(s.名称) ?? 0) >= (s.行动消耗 === 0 ? 1 : 2) || s.用途 === '被动') continue;
      const points = ['单体', '自身'].includes(s.范围.形状) ? this._场.单位.filter(存活).flatMap(t => 占格(t).map(p => ({ p, name: t.出场称呼 }))) : this._所有格().map(p => ({ p }));
      for (const pt of points) {
        // 策略筛选只读支付/几何/权限；实际提交仍完整事务校验。公开预览另跑完整副本。
        let pre; try { pre = this._准备(u.出场称呼, s.名称, pt.p, pt.name); } catch { continue; }
        const score = this._旧AI评分(u, s, pre.目标);
        if (score > 0 && (!best || score > best.score)) best = { s, pt, score };
      }
    }
    return best;
  }
  _旧AI接敌计划(u, used, cells, 当前收益) {
    let best = null;
    const 防御 = this._旧AI指令(u) === '防御';
    const 暴露 = p => this._场.单位.filter(v => 存活(v) && v.阵营 !== u.阵营 && 单位距(u, v, p) <= 1).length;
    for (const p of cells) {
      // 只读虚拟局面：扣除移动预算并取路径末段朝向，不执行移动/状态触发。
      const path = this._路径表(u).get(格键(p));
      const actor = { ...u, 位置: p, 面向: 方向名称(path.at(-2), path.at(-1)), 当前行动点: u.当前行动点 - 2 };
      const view = Object.create(Object.getPrototypeOf(this));
      view._场 = { ...this._场, 单位: this._场.单位.map(v => v === u ? actor : v) };
      const next = view._旧AI候选(actor, used);
      // 防御仍可移动救援或取得明显收益，但为移动与新增贴身威胁扣分。
      const score = next ? next.score - (防御 ? 8 + 12 * Math.max(0, 暴露(p) - 暴露(u.位置)) : 0) : 0;
      if (next && score > 当前收益 && (!best || score > best.score)) best = { 位置: p, score };
    }
    return best;
  }
  _旧执行AI动作() {
    要求(!this._叙事(), '叙事模式禁止执行AI动作或AI回合，请交正文处理');
    const f = this._场;
    if (f.阶段 !== '行动中') {
      要求(f.阶段 !== '战斗结束', '战斗已经结束');
      this._继续节点(); return;
    }
    const name = f.当前行动者, u = this._行动者(name, true);
    要求(u.操控 !== '是', '当前人物已开启操控，请等待玩家操作');
    if (!存活(u) || u._AI步数 >= 32) { this._结束行动(name); return; }
    const used = new Map(Object.entries(u._AI次数));
    const best = this._旧AI候选(u, used), cells = this.可移动格(name);
    const plan = this._旧AI接敌计划(u, used, cells, best?.score ?? 0);
    u._AI步数++;
    if (plan) { this._移动(name, plan.位置); return; }
    if (best) {
      this._施放(name, best.s.名称, best.pt.p, best.pt.name);
      if (u.技能.some(s => s.名称 === best.s.名称)) u._AI次数[best.s.名称] = (u._AI次数[best.s.名称] ?? 0) + 1;
      return;
    }
    if (this._旧AI指令(u) !== '防御') {
      const enemies = f.单位.filter(v => 存活(v) && v.阵营 !== u.阵营);
      const near = p => Math.min(...enemies.map(v => 单位距(u, v, p)));
      const possible = cells.filter(p => near(p) < near(u.位置)).sort((a, b) => near(a) - near(b));
      if (possible.length) { this._移动(name, possible[0]); return; }
    }
    this._结束行动(name);
  }
}

return {旧AI部分};
})();


const 模块9=(()=>{
// AI：情报与威胁、位置压力、技能估值、候选与规划、逐动作执行。
const { 保底伤害, 行动点威力倍率, 变身封招, 生命代价, 要求, 距离, 格键, 同格, 存活, 体型, 占格键, 点距, 单位距, 原点, 方向名称, 含伤害, 主轴, 处决比例, 行动点上限, 是侵蚀属性, 是增益, 实际行动消耗 }=模块3;
/** 位置、击杀、护盾这些分值以“一次出手约 60 伤害”为基准，按本场实际的伤害量放大，否则高层级战斗里它们形同虚设。 */
const 标尺基准 = 60;
/** 减益省下的伤害只是估计：对手可以换目标、换招，所以不能和实打实的伤害等价。 */
const 减益折扣 = 0.6;
/** 下一次出招后就消耗掉的状态：只影响一招，而且对手能先用小招顶掉。 */
const 消耗型状态 = /^(致盲|集中)$/;
const 消耗型折扣 = 0.7;
/** 同一回合连用同一招收益打折：对手有了防备，也让 AI 手里的招都用得上。 */
const 连用折扣 = 0.8;
const 基本功 = new Set(['防御架势', '基础技']);
/** 整回合规划：最多往后看的动作数，以及每层继续展开的候选数。 */
const 规划深度 = 3, 首层招数 = 8, 后层束宽 = 6;
/** 敌方一轮里至多几个人围着同一个目标打：这一轮已经被这么多敌人打过的人，别的敌人不再朝他出手，去找别人或者先挪位、防御。 */
const 围攻上限 = 2;
/** 仇恨：谁打得疼，敌人就记着谁。目标分里最多加这么多（仇恨最高的那个人拿满）。 */
const 仇恨权重 = 1.5;
/** 意图层（用户定）：同一时刻只抬一类招，先后是 保命 → 拆增益 → 开增益 → 控制一次；这一手能打死人时全部让路。
 *  被抬的那一类，类里最好的一招抬到眼下最好那招的这个倍数，类里其余按原分同比例跟上。 */
const 意图倍数 = 1.05;
/** 意图要「先」做：整串规划里，第一步就按意图走的那串另加这么多（按那一手的分算），不然「先开增益再打」和「先打再开增益」总分差不多，规划会随手挑。 */
const 意图先手 = 0.3;
// 「开增益」只认打人的增益：攻击、魔攻、速度往上，造成的伤害变高，伤害化为真实；单纯减伤算防护，不抬（NPC 少防御，用户定）。
const 正向效果 = x => x.类型 === '属性修正' && ['攻击', '魔攻', '速度'].includes(x.属性) && (x.计算方式 === '乘算' ? x.数值 > 1 : x.数值 > 0) && x.叠加类别 !== '技能代价'
  || x.类型 === '改变伤害' && x.伤害方向 === '造成' && (x.倍率 ?? 1) > 1
  || x.类型 === '改变伤害类型';
const 正向状态 = st => (st?.效果 ?? []).some(正向效果) || (st?.每层效果 ?? []).some(正向效果);
const 挂上的 = s => (s.效果 ?? []).filter(e => e.类型 === '施加状态' && e.状态 && typeof e.状态 === 'object');
const 打敌 = s => /^敌方|^指定/.test(s.目标 ?? '');
const 招式意图 = s => {
  if (基本功.has(s.名称) || s.名称 === '普通武器攻击') return {};
  const 给己 = 挂上的(s).filter(e => !打敌(s) || /友方|自己/.test(e.作用对象 ?? ''));
  return {
    保命: 给己.some(e => (e.状态.效果 ?? []).some(x => x.类型 === '限制生命损失')),
    驱散: (s.效果 ?? []).some(e => e.类型 === '驱散增益' || e.类型 === '移除状态' && !/友方|自己/.test(e.作用对象 ?? '')),
    增益: 给己.some(e => 正向状态(e.状态)) || ['领域', '形态'].includes(s.用途),
    控制: 打敌(s) && 挂上的(s).some(e => !/友方|自己/.test(e.作用对象 ?? '') && ((e.状态.效果 ?? []).some(x => /^限制(行动|移动|技能)$/.test(x.类型)) || /眩晕|定身|沉默|嘲讽/.test(e.状态.名称 ?? ''))),
  };
};
/** 首领第一轮离得近的同伴更招它：这一项按距离给分。 */
const 首轮就近 = 1.2;

class AI部分 {
  /** 僵持兜底：连着三轮场上没人受伤，AI 一律按攻击指令行动，主动上前打破僵局，见了血就恢复原指令。 */
  _AI指令(u) { return this._AI僵持() ? '攻击' : u.指令 ?? '均衡'; }
  _AI僵持() {
    const f = this._场; if (f.轮次 < 4) return false;
    // 事件表没变就沿用上次的结论：一次 AI 决策里会被问几百次，不必每次从尾部往回扫。
    if (this._僵持缓存?.n === f.事件.length && this._僵持缓存.轮 === f.轮次) return this._僵持缓存.v;
    let v = true;
    for (let i = f.事件.length - 1; i >= 0; i--) { const x = f.事件[i]; if (x.类型 === '伤害' && x.生命损失 > 0) { v = f.轮次 - (x.轮次 ?? f.轮次) >= 3; break; } }
    this._僵持缓存 = { n: f.事件.length, 轮: f.轮次, v };
    return v;
  }
  /** 前期留手：主角还撑得住时只用常用的那几招；主角快不行了、倒下了或不在场，才亮真本事。 */
  _AI留手(u) {
    const r = u.行为倾向?.留手; if (!r || r.阶段已过) return null;
    const 主 = this._场.单位.find(t => t.出场称呼 === r.主角);
    if (!主 || !存活(主) || 主.当前资源.生命 / (this._数值(主).最大生命 || 1) < r.主角生命低于) return null;
    return r;
  }
  _AI伤害(e, u, t, ctx = {}) {
    const 来源类别 = e.来源类别 ?? '主动技能', 转 = this._常驻(u, '改变伤害类型').find(x => !x.适用来源类别 || x.适用来源类别 === '全部' || x.适用来源类别 === 来源类别);
    if (转 && 转.转为 !== e.伤害类型) e = { ...e, 伤害类型: 转.转为 };
    let n = this._量(e, u, t, ctx, null);
    if (e.伤害类型 !== '真实' && ['攻击', '魔攻'].includes(e.数值来源)) {
      const a = this._数值(u)[e.数值来源];
      n = Math.floor(Math.max(a - this._数值(t)[e.伤害类型 === '物理' ? '防御' : '抗性'], a * 保底伤害) * (e.威力 ?? e.比例) * (e.威力 !== undefined && 来源类别 === '主动技能' && ctx.技能 ? 行动点威力倍率(ctx.技能) : 1));
    }
    const c = { ...ctx, 伤害类型: e.伤害类型, 元素: e.元素, 来源类别: e.来源类别 ?? '主动技能' };
    const out = this._伤害修正(u, '造成', c, false), inc = this._伤害修正(t, '承受', c, e.无视减伤 === '是');
    return this._应用伤害修正(n, out, inc) * (e.段数 ?? 1);
  }
  /** 出手造成伤害后挂在出手者身上的额外伤害与追击：按段数与次数上限估算（本次伤害为来源的按比例折算）。 */
  _AI出手追加(u, t, 主伤, 段数, 已用) {
    let sum = 0;
    for (const st of u.状态) {
      if (st.生效 === false) continue;
      (st.触发规则 ?? []).forEach((r, i) => {
        if (r.时机 !== '造成伤害后') return;
        const key = st.名称 + '\u0000' + i, left = (r.次数限制?.最多次数 ?? Infinity) - (已用.get(key) ?? 0) - (st._次数?.[i] ?? 0);
        const times = Math.max(0, Math.min(段数, left)); if (!times) return;
        if (!this._条件(r.条件, u, { 目标: [t], 来源类别: '主动技能', 伤害类型: '物理' }, st)) return;
        已用.set(key, (已用.get(key) ?? 0) + times);
        for (const e of r.执行效果) if (e.类型 === '造成伤害')
          sum += e.数值来源 === '本次伤害' ? Math.floor(主伤 / Math.max(1, 段数) * (e.比例 ?? 0)) * times : this._AI伤害(e, u, t) * times / Math.max(1, e.段数 ?? 1);
      });
    }
    return sum;
  }
  _AI展开(effects, u, t, s) {
    return effects.flatMap(e => e.类型 === '条件执行'
      ? this._AI展开(this._条件(e.条件, u, { 目标: [t], 技能: s }) ? e.满足时 : e.不满足时, u, t, s) : [e]);
  }
  _AI情报(u,stop) {
    const foes = this._场.单位.filter(t => 存活(t) && t.阵营 !== u.阵营);
    const info = { 伤害: 0, 单发: 0, 治疗: 0, 护盾: 0, 控制: 0, 威胁: 0, 射程: 1, 攻击: [], 来源: new Set() };
    const samples=stop?foes.slice().sort((a,b)=>单位距(u,a)-单位距(u,b)).slice(0,1):foes
    let main = 0;
    for (const s of u.技能) {
      if(stop?.())break
      // 变身（替换技能组）期间被封住的招不算：穿着装甲形态的剑火术主角只剩近战的装甲形态招，不能还按火术的射程当远程单位躲着（2026-11-18）
      if (s.用途 === '被动' || 变身封招(u, s)) continue;
      let damage = 0, heal = 0, shield = 0, control = 0;
      for (const t of samples) {
        let hit = 0, recovery = 0, protection = 0;
        for (const e of this._AI展开(s.效果, u, t, s)) {
          if (e.类型 === '造成伤害' && e.作用对象 !== '自己') { hit += this._AI伤害(e, u, t, { 技能: s }); info.来源.add(e.数值来源); }
          if (e.类型 === '恢复资源' && e.资源 === '生命') recovery += this._量(e, u, u, {}, null);
          if (e.类型 === '获得护盾') protection += this._量(e, u, u, {}, null);
          if (e.类型 === '施加状态') {
            if (e.状态.效果.some(v => /^限制(行动|移动|技能)$/.test(v.类型)) || /眩晕|定身|沉默|嘲讽/.test(e.状态.名称)) control = 30;
            if (e.状态.效果.some(v => v.类型 === '改变伤害' && (v.伤害方向 ?? '承受') === '承受' && v.倍率 < 1)) protection += 20;
          }
        }
        damage = Math.max(damage, hit); heal = Math.max(heal, recovery); shield = Math.max(shield, protection);
      }
      const efficiency = damage / Math.max(1, s.行动消耗);
      if (efficiency > main) { main = efficiency; info.射程 = s.射程; }
      // 下回合冷却会减一；资源不假设凭空补满，控制/次数限制也不忽略。
      if ((u.冷却[s.名称] ?? 0) > 1 || s.行动消耗 > 行动点上限(u) ||
          ['魔力', '专注值'].some(k => (s.资源消耗[k] ?? 0) > u.当前资源[k]) || (生命代价(u, s) && 生命代价(u, s) >= u.当前资源.生命) ||
          this._常驻(u, '限制技能').some(e => e.技能名称列表?.includes(s.名称) || e.技能标签列表?.some(t => s.标签.includes(t))) ||
          s.次数限制?.统计周期 === '整场战斗' && (u._次数[s.名称] ?? 0) >= s.次数限制.最多次数) continue;
      const times = Math.min(s.行动消耗 === 0 || s.冷却回合 > 0 ? 1 : 2, Math.floor(行动点上限(u) / Math.max(1, s.行动消耗)),
        ...['魔力', '专注值'].map(k => s.资源消耗[k] ? Math.floor(u.当前资源[k] / s.资源消耗[k]) : 2));
      let next = 0;
      for (const t of foes) {
        const d = 单位距(u, t), move = this._常驻(u, '限制移动').length ? 0 : 4;
        if (d <= s.射程) next = Math.max(next, damage * times);
        else if (s.行动消耗 <= 2 && d <= s.射程 + move) next = Math.max(next, damage);
      }
      info.单发 = Math.max(info.单发, damage);
      if (damage) info.攻击.push({ 伤害: damage, 射程: s.射程, 次数: times, 移动: s.行动消耗 <= 2 && !this._常驻(u, '限制移动').length ? 4 : 0 });
      info.伤害 = Math.max(info.伤害, next);
      info.治疗 = Math.max(info.治疗, heal * times);
      info.护盾 = Math.max(info.护盾, shield);
      info.控制 = Math.max(info.控制, control);
    }
    if (this._常驻(u, '限制行动').some(e => e.限制项目 === '正常行动')) {
      info.伤害 = info.单发 = info.治疗 = info.护盾 = info.控制 = 0; info.攻击 = [];
    }
    info.威胁 = info.伤害 + info.治疗 * 1.3 + info.护盾 * 0.6 + info.控制;
    return info;
  }
  _AI环境(u,stop) {
    const info = new Map(this._场.单位.filter(存活).map(t => [t.出场称呼, this._AI情报(t,stop)]));
    const 单发们 = [...info.values()].map(x => x.单发).filter(Boolean);
    const 标尺 = Math.max(1, 单发们.reduce((a, b) => a + b, 0) / Math.max(1, 单发们.length) / 标尺基准);
    for (const x of info.values()) x.威胁 += x.控制 * (标尺 - 1);
    const mine = info.get(u.出场称呼), order = this._AI指令(u), tendency = u.行为倾向 ?? {};
    const style = String(tendency.行动风格 ?? ''), conserve = /节省|保留/.test(String(tendency.资源取舍 ?? ''));
    // 整体偏进攻：少防御、少后撤（用户定）。
    const w = order === '攻击' ? { 伤害: 1.6, 击杀: 1.4, 治疗: 1.05, 防护: 0.6, 安全: 0.06 }
      : order === '防御' ? { 伤害: 0.85, 击杀: 1, 治疗: 2.5, 防护: 3, 安全: 0.45 }
        : { 伤害: 1.25, 击杀: 1.3, 治疗: 1.5, 防护: 0.8, 安全: 0.12 };
    if (/近身|进攻|勇猛/.test(style)) { w.伤害 *= 1.2; w.安全 *= 0.7; }
    if (/谨慎|游击/.test(style)) w.安全 += 0.5;
    const guard = /护卫|保护|守护/.test(style);
    if (guard) { w.防护 *= 1.3; w.安全 += 0.2; }
    if (mine.治疗 > mine.伤害 || /治疗|支援/.test(style)) w.治疗 *= 1.15;
    const friends = this._场.单位.filter(t => 存活(t) && t.阵营 === u.阵营 && t.出场称呼 !== u.出场称呼);
    let protect = friends.filter(t => (tendency.保护对象 ?? []).includes(t.出场称呼)).map(t => t.出场称呼);
    if (!protect.length && (order === '防御' || guard || mine.护盾 > mine.伤害 && mine.护盾 > 0)) {
      protect = friends.slice().sort((a, b) => {
        const priority = t => info.get(t.出场称呼).治疗 + (info.get(t.出场称呼).射程 >= 2 ? 50 : 0) + 40 * (1 - t.当前资源.生命 / this._数值(t).最大生命);
        return priority(b) - priority(a);
      }).slice(0, 1).map(t => t.出场称呼);
    }
    const enemies = this._场.单位.filter(t => 存活(t) && t.阵营 !== u.阵营);
    const 封顶 = new Set(u.阵营 !== '敌方' ? [] : enemies.filter(t => t.围攻?.轮次 === this._场.轮次 && t.围攻.来者.length >= 围攻上限 && !t.围攻.来者.includes(u.出场称呼)).map(t => t.出场称呼));
    const threats = enemies.map(t => info.get(t.出场称呼).威胁);
    const c = { info, w, order, protect, conserve, 封顶, 优先: tendency.优先目标 ?? [], 远程: mine.射程 >= 2 || /远程|游击/.test(style),
      突围: this._场.轮次 >= 3 && enemies.every(t => t.当前资源.生命 / this._数值(t).最大生命 < 0.35) || this._AI僵持(),
      射程: Math.max(1, mine.射程), 标尺, 剩余回合: this._AI剩余回合(u, info), 队友余伤: this._AI队友余伤(u, friends, enemies, info), 平均威胁: threats.reduce((a, b) => a + b, 0) / Math.max(1, threats.length), 最大威胁: Math.max(1, ...threats), 友伤: new Map() };
    // 仅预测本轮尚未行动的队友最有价值的直接范围，不猜隐藏意图或状态反应链。
    for (const ally of friends) {
      if (this._场.顺序.indexOf(ally.出场称呼) <= this._场.索引) continue;
      let best = null;
      for (const s of ally.技能) {
        if (s.误伤友方 !== '是' || ['单体', '自身', '位移'].includes(s.范围.形状) || !含伤害(s.效果) ||
            s.用途 === '被动' || ally.冷却[s.名称] || s.行动消耗 > 行动点上限(ally) ||
            ['魔力', '专注值'].some(k => (s.资源消耗[k] ?? 0) > ally.当前资源[k]) || (生命代价(ally, s) && 生命代价(ally, s) >= ally.当前资源.生命)) continue;
        for (const p of this._所有格()) {
          if(stop?.())return c
          let cells; try { cells = this._几何(ally, s, p).格子; } catch { continue; }
          const keys = new Set(cells.map(格键)), hit = enemies.filter(t => 占格键(t).some(k => keys.has(k))).length;
          const harm = friends.filter(t => t !== ally && 占格键(t).some(k => keys.has(k))).length;
          const value = hit - harm * 1.5;
          if (value > 0 && (!best || value > best.value)) best = { cells, value, damage: Math.max(20, info.get(ally.出场称呼).伤害 / 2) };
        }
      }
      if (best) for (const p of best.cells) c.友伤.set(格键(p), (c.友伤.get(格键(p)) ?? 0) + best.damage);
    }
    return c;
  }
  /** 本轮还没行动的队友估计还能打到每个敌人身上多少：决定这一刀是“补给队友收”，还是白打。 */
  /** 这场大概还要打几回合：敌方剩余生命除以我方每回合输出，限在 2 到 5 之间。长时增益按它估价。 */
  _AI剩余回合(u, info) {
    const 敌血 = this._场.单位.filter(v => 存活(v) && v.阵营 !== u.阵营).reduce((a, v) => a + v.当前资源.生命, 0);
    const 我伤 = this._场.单位.filter(v => 存活(v) && v.阵营 === u.阵营).reduce((a, v) => a + (info.get(v.出场称呼)?.伤害 ?? 0), 0);
    return Math.max(2, Math.min(5, 敌血 / Math.max(1, 我伤)));
  }
  _AI队友余伤(u, friends, enemies, info) {
    const out = new Map(), 已动到 = this._场.索引, 序 = this._场.顺序;
    for (const t of enemies) {
      let sum = 0;
      for (const ally of friends) {
        if (序.indexOf(ally.出场称呼) <= 已动到) continue;
        let best = 0;
        for (const a of info.get(ally.出场称呼)?.攻击 ?? []) {
          const d = 单位距(t, ally);
          if (d <= a.射程) best = Math.max(best, a.伤害 * a.次数);
          else if (d <= a.射程 + a.移动) best = Math.max(best, a.伤害);
        }
        sum += best;
      }
      out.set(t.出场称呼, sum);
    }
    return out;
  }
  /** 敌方对某格的威胁。分摊时每个敌人的伤害按其够得着的我方人数平分，估计这一轮实际会落到此人身上的量。 */
  _AI压力(u, c, p = u.位置, 分摊 = false) {
    let damage = 0, count = 0;
    const allies = 分摊 ? this._场.单位.filter(v => 存活(v) && v.阵营 === u.阵营) : [];
    for (const t of this._场.单位) {
      if (!存活(t) || t.阵营 === u.阵营 || this._常驻(t, '限制行动').some(e => e.限制项目 === '正常行动')) continue;
      let n = 0, reach = 0;
      for (const a of c.info.get(t.出场称呼)?.攻击 ?? []) {
        const d = 单位距(u, t, p), r = a.射程 + (this._常驻(t, '限制移动').length ? 0 : a.移动);
        if (d <= a.射程) n = Math.max(n, a.伤害 * a.次数);
        else if (d <= r) n = Math.max(n, a.伤害);
        reach = Math.max(reach, r);
      }
      n += this._AI即死威胁(t, u, p, reach);
      if (n && 分摊) n /= Math.max(1, allies.filter(v => 单位距(v, t, v === u ? p : v.位置) <= reach).length);
      if (n) { count++; damage += n; }
    }
    return { 伤害: damage, 人数: count };
  }
  /** 对手手里够得着、能用的即死招：按命中概率折成要掉的生命；侵蚀抗性的人挨侵蚀属性即死必中。首领、精英不受即死。 */
  _AI即死威胁(t, u, p = u.位置, reach = Infinity) {
    if (['首领', '精英'].includes(u.等阶) || 单位距(u, t, p) > reach) return 0;
    const 克 = this._常驻(u, '侵蚀抗性').length > 0;
    let 率 = 0;
    for (const s of t.技能) {
      if (s.用途 === '被动' || t.冷却?.[s.名称] > 1) continue;
      for (const e of s.效果 ?? []) if (e.类型 === '即死') 率 = Math.max(率, 克 && 是侵蚀属性(s, e) ? 1 : e.概率 ?? 0);
    }
    return 率 * u.当前资源.生命;
  }
  _AI位置(u, c, kills = 0) {
    const enemies = this._场.单位.filter(t => 存活(t) && t.阵营 !== u.阵营);
    if (!enemies.length) return 0;
    // 首领第一轮不打主角，也就不往主角身上贴：站位按离得最近的同伴算，够不着就走过去。
    const 可打 = enemies.filter(t => !this._AI首轮避开主角(u, t));
    const near = Math.min(...(可打.length ? 可打 : enemies).map(t => 单位距(t, u)));
    const pressure = this._AI压力(u, c), hp = u.当前资源.生命 / this._数值(u).最大生命;
    const low = hp < 0.1 && !c.突围;
    // 生命一成以下才优先撤退（用户定）；第三轮后双方都残血的对峙解除纯逃跑偏置，避免永远互相退让。
    const safety = 0.04 + c.w.安全 * (1 - hp) ** 2 * 0.3 + (low && !kills ? 1.4 : 0);
    const k = c.标尺;
    // 僵持（三轮没人掉血）时挨打的顾虑只算一成五：再怕挨打也得上前（2026-11-18：城砦装甲形态与对手斜对角互相架盾到 99 轮，贴上去那格的压力估值是出手收益的近三倍）
    const 僵 = !low && this._AI僵持();
    let value = -(pressure.伤害 + pressure.人数 * 6 * k) * safety * (僵 ? 0.15 : 1);
    if (c.远程) {
      value -= Math.max(0, near - c.射程) * 6 * k;
      if (near <= 1) value -= Math.max(25 * k, c.info.get(u.出场称呼).伤害 * 0.55);
    } else if (c.order !== '防御' && !low && c.info.get(u.出场称呼).攻击.length) value -= Math.max(0, near - 1) * 9 * k;
    // 僵持（三轮没人掉血）时不再原地对耗：够不着就一定往前凑（2026-11-18：城砦装甲形态与对手斜对角互相架盾到 99 轮）
    if (僵) value -= Math.max(0, near - (c.远程 ? c.射程 : 1)) * 30 * k;
    for (const name of c.protect) {
      const target = this._单位(name); if (!存活(target)) continue;
      const d = 单位距(u, target);
      value += (d === 1 ? 48 : d === 0 ? 12 : -12 * Math.min(4, d - 1)) * k;
    }
    return value - (c.友伤.get(格键(u.位置)) ?? 0) * 2;
  }
  /** 首领第一轮不先打主角：己方不止主角一人时，第一轮把主角当作不值得出手的目标（范围招波及到也不加分）。速度慢的主角不至于一开场就倒下。 */
  _AI首轮避开主角(u, t) {
    return u.等阶 === '首领' && u.阵营 === '敌方' && this._场.轮次 === 1 && t.出场称呼 === '玩家' && t.阵营 === '己方'
      && this._场.单位.some(x => 存活(x) && x.阵营 === '己方' && x.出场称呼 !== '玩家');
  }
  /** 第一轮主角最多挨一个敌人的主动出手：已经有别的敌人打过主角了，其余敌人这一轮另找目标，给主角起手的时间。 */
  _AI首轮已有人打主角(u, t) {
    return u.阵营 === '敌方' && this._场.轮次 === 1 && t.出场称呼 === '玩家' && t.阵营 === '己方'
      && t.围攻?.轮次 === 1 && t.围攻.来者.some(n => n !== u.出场称呼);
  }
  _AI目标系数(u, t, c) {
    if (this._AI首轮避开主角(u, t) || this._AI首轮已有人打主角(u, t) || this._saekanoLowPresence?.(t)) return 0;
    const info = c.info.get(t.出场称呼), hp = t.当前资源.生命 / this._数值(t).最大生命;
    let value = 1 + Math.max(0, info.威胁 - c.平均威胁) / c.最大威胁 * 1.1 + (1 - hp) * 0.3;
    // 首领第一轮打主角以外离得最近的那个人。
    if (u.等阶 === '首领' && u.阵营 === '敌方' && this._场.轮次 === 1 && t.出场称呼 !== '玩家') value += 首轮就近 / Math.max(1, 单位距(u, t));
    // 仇恨：按这个敌人记着的仇恨，最高的那个人加满。
    const 仇 = u.仇恨 ?? {}, 顶 = Math.max(0, ...Object.values(仇));
    if (顶 > 0) value += 仇恨权重 * (仇[t.出场称呼] ?? 0) / 顶;
    if (t.eririColor === 'blue' && 单位距(u, t) <= 1) value += 3.0;
    for (const text of c.优先) {
      if (text === t.出场称呼) value += 2.5;
      else if (/治疗者/.test(text) && info.治疗 > 0) value += 1.2;
      else if (/施术者/.test(text) && t.技能.some(s => s.标签.includes('施术'))) value += 0.9;
      else if (/生命最低/.test(text)) value += 0.9 * (1 - hp);
      else if (/最近/.test(text)) value += 0.8 / Math.max(1, 单位距(u, t));
    }
    return value;
  }
  /** 召唤的价值：召唤兽在场这几回合，每回合用它最好的一招打最近的敌人，按能打出的伤害估（范围招多算半个人）；已经有一只在场时不加分。 */
  _AI召唤价值(u, e, c) {
    const 兽 = e.召唤兽, 回合 = Math.min(e.持续回合 ?? 4, Math.max(1, c.剩余回合 ?? 3));
    const 敌 = this._场.单位.filter(v => 存活(v) && v.阵营 !== u.阵营).sort((a, b) => 单位距(u, a) - 单位距(u, b))[0];
    if (!敌) return 0;
    const 招值 = x => (x.效果 ?? []).filter(f => f.类型 === '造成伤害').reduce((n, f) => {
      const a = 兽.常态数值[f.数值来源] ?? 兽.常态数值.魔攻, d = this._数值(敌)[f.伤害类型 === '物理' ? '防御' : '抗性'];
      return n + Math.max(a - d, a * 保底伤害) * (f.威力 ?? 1) * (f.段数 ?? 1) * 行动点威力倍率(x) * (x.范围?.形状 === '单体' ? 1 : 1.5);
    }, 0);
    const 每回合 = Math.max(0, ...兽.技能.map(招值));
    const 在场 = this._场.单位.some(v => 存活(v) && v.召唤者 === u.出场称呼);
    return 在场 ? 0 : 每回合 * 回合 * 0.5 * c.w.伤害;   // 已有一只在场时再召只是顶掉它，不加分
  }
  _AI状态价值(u, t, state, c, ap) {
    const friend = t.阵营 === u.阵营, info = c.info.get(t.出场称呼);
    // 持续到战斗结束的（领域、形态、常驻增益）按这场还要打几回合估价，其余按自身时长，至多到那个回合数。
    const 整场 = state.持续回合 == null && (state.结束条件 ?? []).some(x => x.事件 === '战斗结束');
    const hp = t.当前资源.生命, lasting = 整场 ? c.剩余回合 ?? 2 : state.持续回合 == null ? 1 : Math.min(c.剩余回合 ?? 2, state.持续回合);
    // 原先的估价沿用两回合封顶（控制、减益不变），往后吃到的增益才按实际时长算。
    const 旧时长 = Math.min(2, state.持续回合 ?? 2);
    const viable = Math.min(1, hp / Math.max(1, info.伤害, c.info.get(u.出场称呼).伤害));
    const incoming = this._AI压力(t, c, t.位置, true).伤害;
    // 减防/易伤的收益属于整队后续输出，不只属于施术者；按剩余生命截断。
    const followup = Math.min(hp, this._场.单位.filter(v => 存活(v) && v.阵营 === u.阵营)
      .reduce((sum, v) => sum + (c.info.get(v.出场称呼)?.伤害 ?? 0), 0) * lasting);
    const 往后 = (0.6 + ap / 行动点上限(u)) + Math.max(0, lasting - 1);
    let value = 0;
    const old = t.状态.find(s => s.名称 === state.名称), 一招 = 消耗型状态.test(state.名称);
    // 四维加成按目标眼下的四维折成等价的属性修正或闪避，照那两种估。
    // 变身（切换形态）：形态数值修正照属性修正估；换上的招按比现有最好的一招多打出多少估（变身封招后只剩这些招）。
    const 形态 = old ? [] : state.效果.filter(e => e.类型 === '切换形态');
    const effects = [...(old ? [] : state.效果), ...(state.每层效果 ?? []), ...形态.flatMap(e => e.形态数值修正 ?? [])].map(e => e.类型 === '四维加成' ? this._四维加成折算(t, e) : e);
    if (friend) for (const f of 形态) {
      const 敌 = this._场.单位.filter(v => 存活(v) && v.阵营 !== t.阵营).sort((a, b) => 单位距(t, a) - 单位距(t, b))[0];
      const 打 = 招 => 敌 ? (招.效果 ?? []).filter(e => e.类型 === '造成伤害').reduce((n, e) => n + this._AI伤害(e, t, 敌) * (e.段数 ?? 1), 0) * 行动点威力倍率(招) / Math.max(1, 招.行动消耗 ?? 1) : 0;
      const 新 = Math.max(0, ...(f.开放技能 ?? []).map(打)), 旧 = Math.max(0, ...t.技能.filter(x => x.用途 !== '被动').map(打));
      value += Math.max(0, f.替换技能组 === '是' ? 新 - 旧 : 新 - 旧 * 0.5) * 行动点上限(t) * lasting * c.w.伤害 * 0.5;
    }
    for (const e of effects) {
      if (!friend && /^限制(行动|移动|技能)$/.test(e.类型)) {
        // 定身只有在对方够不着人时才要紧：已经贴着或射程内的人，站着不动一样打你。
        const 够得着 = this._场.单位.some(v => 存活(v) && v.阵营 !== t.阵营 && 单位距(t, v) <= info.射程);
        let fraction = e.类型 === '限制行动' ? 0.85 : e.类型 === '限制移动' ? (够得着 ? 0.1 : info.射程 >= 2 ? 0.15 : 0.5) : 0.6;
        if (e.类型 === '限制技能' && !t.技能.some(s => e.技能名称列表?.includes(s.名称) || e.技能标签列表?.some(tag => s.标签.includes(tag)))) fraction = 0;
        if (this._常驻(t, e.类型).length) fraction = 0;
        value += info.威胁 * fraction * viable * 旧时长;
      } else if (e.类型 === '改变伤害') {
        const change = (e.倍率 ?? 1) - 1, out = e.伤害方向 === '造成';
        if (friend) value += out ? (一招 ? info.单发 * change * Math.min(1, 0.6 + ap / 行动点上限(u)) : info.伤害 * change * 往后) * c.w.伤害 : incoming * -change * c.w.防护 * (1 + Math.max(0, lasting - 1) * 0.5);
        else if (out && 一招) value += info.单发 * -change * viable * 消耗型折扣;
        else value += (out ? info.伤害 * -change * viable * 旧时长 : followup * change) * 减益折扣;
      } else if (e.类型 === '属性修正') {
        const base = Math.max(1, this._数值(t)[e.属性]);
        const change = e.计算方式 === '增加比例' ? e.数值 : e.计算方式 === '乘算' ? e.数值 - 1 : e.数值 / base;
        // 速度只影响出手次序，不改变打多疼；降对方用不上的那项攻击也没有意义。
        if (e.属性 === '速度') { value += Math.abs(change) * info.伤害 * 0.15 * (friend === change > 0 ? 1 : 0); continue; }
        const offensive = ['攻击', '魔攻'].includes(e.属性);
        // 最大魔力、最大专注值只是资源上限，和挨打、出手都不直接相关，不按伤害压力折算。
        if (!offensive && !['防御', '抗性', '最大生命'].includes(e.属性)) continue;
        if (offensive && !friend && (info.来源.has('攻击') || info.来源.has('魔攻')) && !info.来源.has(e.属性)) continue;
        if (friend) value += change * (offensive ? info.伤害 * 往后 * c.w.伤害 : incoming * c.w.防护 * (1 + Math.max(0, lasting - 1) * 0.5)) * 0.6;
        else value += -change * (offensive ? info.伤害 * viable * 旧时长 : followup * 1.5) * 0.6 * 减益折扣;
      } else if (e.类型 === '限制生命损失' && friend) {
        // 保命：挡下的是这一下伤害；这一轮挨的打够要命时，保住的是这个人往后还能打出的那几回合，生命越低越要紧。
        value += Math.min(incoming, hp) * 0.4 * c.w.防护;
        if (incoming >= hp * 0.8) value += info.威胁 * Math.max(1, lasting) * 0.8 * c.w.防护 * Math.min(1, incoming / Math.max(1, hp) / 2 + 0.5);
      }
      // 伤害化为真实：省下的是目标防御抵掉的那部分，粗估为日常输出的四成
      else if (e.类型 === '改变伤害类型' && friend && e.转为 === '真实') value += info.伤害 * 0.4 * lasting * c.w.伤害;
      // 闪避：按对手打来的伤害里能躲掉的那部分估
      else if (e.类型 === '闪避' && friend) value += incoming * Math.min(0.5, Math.max(0, e.比例 ?? 0)) * c.w.防护 * (1 + Math.max(0, lasting - 1) * 0.5);
    }
    if (!friend && /嘲讽/.test(state.名称)) value += info.威胁 * viable * 0.3;
    for (const r of state.触发规则) for (const e of r.执行效果) {
      // 给自己（或队友）挂上的额外伤害与追击：按其日常输出折算，次数受限的按一次计
      if (r.时机 === '造成伤害后' && friend && e.类型 === '造成伤害') {
        const per = e.数值来源 === '本次伤害' ? info.伤害 * (e.比例 ?? 0) : this._AI伤害(e, t, t) * 0.5;
        value += per * (r.次数限制 ? 1 : 1.6) * lasting * c.w.伤害 * 0.7; continue;
      }
      if (e.类型 === '造成伤害' && !friend) value += Math.min(hp, this._AI伤害(e, u, t)) * lasting * 0.6;
      if (e.类型 === '恢复资源' && e.资源 === '生命' && friend) value += Math.min(this._数值(t).最大生命 - hp, this._量(e, u, t, {}, null)) * c.w.治疗 * 0.6;
      // 状态生效时挂上的护盾（装甲形态的装甲）：按这场会挨的打里挡得下的那部分估
      if (r.时机 === '状态生效' && e.类型 === '获得护盾' && friend) value += Math.min(this._量(e, u, t, {}, null), incoming * Math.max(1, lasting)) * c.w.防护 * 0.6;
    }
    return Math.max(0, value);
  }
  _AI估值(u, s, targets, c) {
    // 写时复制账本：资源、护盾、状态、冷却与次数均不与真实战场共享可写对象。
    const ledger = new Map();
    const row = t => {
      if (!ledger.has(t.出场称呼)) ledger.set(t.出场称呼, { ...t, 当前资源: { ...t.当前资源 }, _护盾: t._护盾.map(v => ({ ...v })), 状态: [...t.状态] });
      return ledger.get(t.出场称呼);
    };
    let score = 0, kills = 0;
    const actor = row(u); actor.当前行动点 -= 实际行动消耗(u, s);
    if (s.用途 === '领域') actor.领域已展开 = true;
    actor.冷却 = { ...u.冷却, [s.名称]: s.冷却回合 };
    actor._次数 = { ...u._次数, [s.名称]: (u._次数[s.名称] ?? 0) + 1 };
    actor._AI次数 = { ...u._AI次数, [s.名称]: (u._AI次数[s.名称] ?? 0) + 1 };
    for (const k of ['魔力', '专注值']) {
      const cost = s.资源消耗[k] ?? 0; actor.当前资源[k] -= cost;
      score -= cost * (c.conserve ? 1.5 : 0.06) * c.标尺;
    }
    // 生命代价本身就是生命点数，和伤害同一个单位，不再乘标尺（标尺只把魔力、专注值换算成生命）
    { const 血 = 生命代价(actor, s); if (血) { actor.当前资源.生命 -= 血; score -= 血 * (c.conserve ? 1.5 : 0.4); } }
    const 受击 = (t, n, 真实 = false, 无保 = false) => {
      const keep = 无保 ? 0 : Math.max(0, ...this._常驻(t, '限制生命损失').map(e => e.至少保留生命));
      const loss = Math.min(Math.max(0, t.当前资源.生命 - keep), n);
      score += loss * c.w.伤害 * this._AI目标系数(u, t, c);
      t.当前资源.生命 -= loss;
      if (真实 && !存活(t)) { kills++; score += (100 * c.标尺 + c.info.get(t.出场称呼).威胁 * 0.65) * c.w.击杀; }
    };
    const 补刀 = new Set();
    const 追加已用 = new Map();
    // 对手可能闪开：落在他身上的收益按 (1 − 闪避率) 折算（条件分支里的已随外层折过，不再重复折）。
    const 命中率 = new Map();
    const 命中 = t => { if (!命中率.has(t.出场称呼)) 命中率.set(t.出场称呼, 1 - this._闪避率(this._单位(t.出场称呼), u, s)); return 命中率.get(t.出场称呼); };
    const evaluate = (effects, ctx, defaults, 已折 = false) => {
      for (const e of effects) {
        if (e.类型 === '召唤') { score += this._AI召唤价值(u, e, c); continue; }
        const ts = this._对象(e.作用对象, actor, ctx, defaults, null, e.记录名称 ?? e.单位名称, e.范围);
        for (const original of ts) {
          const t = row(original); if (!存活(t)) continue;
          const 前分 = score, 折 = 已折 || t.阵营 === u.阵营 ? 1 : 命中(t);
          try {
          if (e.类型 === '条件执行') {
            const next = e.作用对象 === undefined && ts.length > 1 ? { ...ctx, 目标: [t] } : ctx;
            evaluate(this._条件(e.条件, actor, next) ? e.满足时 : e.不满足时, next, [t], 已折 || 折 < 1); continue;
          }
          const friend = t.阵营 === u.阵营;
          if (!friend && c.封顶?.has(t.出场称呼)) continue;
          // 对方整个挡得下的效果（效果抵抗）不算分。
          if (!friend && ['施加状态', '强制位移'].includes(e.类型) && this._效果抵抗(t, actor, e.类型, e.状态?.名称)) continue;
          if (e.类型 === '处决') { if (!friend) 受击(t, Math.floor(this._数值(t).最大生命 * 处决比例(t)), true); continue; }
          if (e.类型 === '即死') {
            if (friend) continue;
            const 必 = this._常驻(t, '侵蚀抗性').length > 0, 率 = 必 ? 1 : ['首领', '精英'].includes(t.等阶) ? 0 : e.概率 * (1 - this._抵抗率(t, actor, { 名称: '即死' }));
            if (率 >= 1) 受击(t, t.当前资源.生命, true, true); else if (率 > 0) score += 率 * t.当前资源.生命 * c.w.伤害 * this._AI目标系数(u, t, c);
            continue;
          }
          if (e.类型 === '造成伤害') {
            let n = this._AI伤害(e, actor, t, ctx), shield = 0;
            if (!friend) n += this._AI出手追加(actor, t, n, e.段数 ?? 1, 追加已用);
            if (e.无视护盾 !== '是') for (const sh of t._护盾) if (sh.承伤类型 === '全部' || sh.承伤类型 === e.伤害类型) {
              const loss = Math.min(sh.数值, n); sh.数值 -= loss; n -= loss; shield += loss;
            }
            const keep = 是侵蚀属性(s, e) && this._常驻(t, '侵蚀抗性').length ? 0 : Math.max(0, ...this._常驻(t, '限制生命损失').map(e => e.至少保留生命));
            const loss = Math.min(Math.max(0, t.当前资源.生命 - keep), n);
            const priority = friend ? 1 : this._AI目标系数(u, t, c);
            score += friend ? -3 * (loss + shield) : loss * c.w.伤害 * priority + shield * 0.35;
            t.当前资源.生命 -= loss;
            if (!friend && !存活(t)) { kills++; score += (100 * c.标尺 + c.info.get(t.出场称呼).威胁 * 0.65) * c.w.击杀; }
            // 这一刀之后队友本轮能收掉：集火比平摊到几个人身上有用
            else if (!friend && loss > 0 && !补刀.has(t.出场称呼) && (c.队友余伤.get(t.出场称呼) ?? 0) >= t.当前资源.生命) {
              补刀.add(t.出场称呼); score += (50 * c.标尺 + c.info.get(t.出场称呼).威胁 * 0.3) * c.w.击杀;
            }
          } else if (e.类型 === '恢复资源' && friend) {
            const ap = e.资源 === '行动点', old = ap ? t.当前行动点 : t.当前资源[e.资源];
            const max = ap ? old + 20 : this._数值(t)[`最大${e.资源}`];
            const n = Math.min(this._量(e, actor, t, ctx, null), Math.max(0, max - old));
            score += n * (e.资源 === '生命' ? c.w.治疗 * (1 + Math.max(0, 0.35 - old / max) * 2) : 0.25);
            if (ap) t.当前行动点 += n; else t.当前资源[e.资源] += n;
          } else if (e.类型 === '获得护盾' && friend) {
            const existing = t._护盾.reduce((n, sh) => n + sh.数值, 0);
            const n = this._量(e, actor, t, ctx, null);
            score += Math.max(0, Math.min(n, this._AI压力(t, c).伤害, 40 * c.标尺) - existing) * c.w.防护;
            t._护盾.push({ 数值: n, 承伤类型: e.承伤类型 ?? '全部' });
          } else if (e.类型 === '位移' && t === actor && ctx.目标[0] && ctx.目标[0] !== actor) {
            // 招式自带的贴近、退开：站位变了，接下来能打谁也跟着变
            t.位置 = this._AI自移(e, t, ctx.目标[0].位置);
          } else if (e.类型 === '强制位移' && !friend) {
            const 推 = this._AI推开(e, actor, t);
            if (!推) continue;
            // 把贴身或够得着的人推出够得着的范围，要花他一次移动（半个回合）才能回来
            const 射程 = c.info.get(t.出场称呼).射程, 脱手 = 单位距(t, actor) <= 射程 && 单位距(t, actor, 推.位置) > 射程 ? c.info.get(t.出场称呼).伤害 * 0.25 : 0;
            score += 脱手 * 减益折扣;
            t.位置 = 推.位置;
            if (推.撞击 && t.撞击轮次 !== this._场.轮次) { t.撞击轮次 = this._场.轮次; 受击(t, Math.floor(this._数值(t).最大生命 * 0.2), true); }
          } else if ((e.类型 === '驱散增益' || e.类型 === '移除状态') && !friend) {
            // 拆掉的增益按它对对方值多少算：驱散剥最近得到的几个，移除状态只认点名的那个。
            const 可拆 = t.状态.filter(v => v.生效 && 是增益(t, v) && (e.类型 === '驱散增益' || v.名称 === e.状态名称));
            const 拆 = e.类型 === '驱散增益' ? 可拆.slice(-(e.数量 ?? 2)) : 可拆;
            for (const v of 拆) score += this._AI状态价值(t, { ...t, 状态: t.状态.filter(x => x !== v) }, v, c, 行动点上限(t)) * 0.8;
            if (拆.length) t.状态 = t.状态.filter(v => !拆.includes(v));
          } else if (e.类型 === '施加状态') {
            const state = e.状态, old = t.状态.find(v => v.名称 === state.名称);
            if (old && (state.重复施加 !== '叠层' || old.层数 >= state.最大层数)) continue;
            score += this._AI状态价值(actor, t, state, c, actor.当前行动点);
            if (old) t.状态 = t.状态.map(v => v === old ? { ...v, 层数: v.层数 + 1 } : v);
            else t.状态.push({ ...state, 生效: state.开始时机 === '立即', 层数: 1, 剩余回合: state.持续回合, 施加者: u.出场称呼, 记录值: {}, _次数: {} });
          }
          } finally { if (折 < 1) score = 前分 + (score - 前分) * 折; }
        }
      }
    };
    evaluate(s.效果, { 目标: targets.map(row), 技能: s, 攻击者: actor, 来源类别: '主动技能' }, targets.map(row));
    // 机制招（蓄势、架势）的价值估不出来，由招式数据写明约等于几次普通出手
    if(memIndex(s)>=3){
      const plan=this._运营计划(u,s,targets[0])
      const worth=plan.reduce((n,{x,a})=>{
        const effects=a?.效果??s[x.阵营===u.阵营?'ally':'enemy'].效果
        const urgency=x.当前资源.生命<this._数值(x).最大生命*.4?1.5:1
        return n+urgency*effects.reduce((v,e)=>v+Math.abs(delta(e)),0)
      },0)
      score+=worth*标尺基准*c.标尺
    }
    if(memIndex(s)){
      // 只在隔离副本上运行成功分支，抵抗按概率折价。
      const view=this._AI视图(new Map())
      view._场={...view._场,单位:structuredClone(this._场.单位),事件:[],技能序号:this._场.技能序号+1}
      view._预测=true;view._预算=0
      const caster=view._单位(u.出场称呼),t=view._单位(targets[0].出场称呼)
      const ctx={攻击者:caster,目标:[t],技能:s,技能序号:view._场.技能序号,来源类别:'主动技能',memResults:[]}
      if(memIndex(s)>=3)view._运营(caster,s,ctx,view._运营计划(caster,s,t))
      else view._施加状态(t,s.效果[0].状态,caster,ctx)
      view._运营结算(caster,ctx)
      for(const x of view._场.单位){
        const copy=row(this._单位(x.出场称呼))
        for(const k of ['状态','pendingAP','memLedger','adultRound'])copy[k]=x[k]
      }
      if(memIndex(s)===8&&this._场.轮次===1&&this._场.单位.filter(存活).every(t=>t.当前资源.生命>this._数值(t).最大生命*.6)&&!this._场.单位.some(t=>t.阵营===u.阵营&&t.状态.some(a=>a.memMark)))score*=.22
      if(memIndex(s)<=2&&targets[0].状态.some(a=>a.名称===s.效果[0].状态.名称&&a.剩余回合>=2))score=0
      if(t.阵营!==caster.阵营&&score>0)score*=1-this._抵抗率(t,caster,s.效果[0]?.状态)
    }
    if(s.id==='char-tomori-send-star'&&targets[0]?.exp31State?.chanting&&
      this._pair(u,'tomori-sakiko-sheet')===targets[0]&&this._arOwned(u,'pebble').length)score+=2*标尺基准*c.标尺
    if (s.AI加分) score += s.AI加分 * 标尺基准 * c.标尺;
    // 爆发窗口：自己开的增益还在时，长冷却的伤害招更值得这时候打出去。
    if (score > 0 && (s.冷却回合 ?? 0) >= 2 && 含伤害(s.效果) && this._AI有增益(u)) score *= 1.25;
    return { score, 账本: ledger, kills };
  }
  /** 招式自带的贴近或退开会落到哪：贴近时主轴被挡就走另一轴，和实际结算一致；选定落点的不预估。 */
  _AI自移(e, u, ref) {
    if (e.方向 !== '靠近作用来源' && e.方向 !== '远离作用来源') return u.位置;
    const toward = e.方向 === '靠近作用来源', 退向 = 主轴(ref, u.位置);
    let p = u.位置;
    for (let i = 0; i < e.距离; i++) {
      if (toward && 距离(p, ref) <= 1) break;
      const dx = Math.sign(ref.列 - p.列), dy = Math.sign(ref.行 - p.行);
      const 走法 = toward ? [主轴(p, ref), [dx, 0], [0, dy]].filter(d => d.some(Boolean)) : [退向];
      const d = 走法.find(d => { const q = { 列: p.列 + d[0], 行: p.行 + d[1] }; return (!toward || 距离(q, ref) < 距离(p, ref)) && !this._异营占格(u, q); });
      if (!d) break;
      p = { 列: p.列 + d[0], 行: p.行 + d[1] };
    }
    return p;
  }
  /** 强制位移会把人推到哪、撞不撞。首领推不动；抗位移的也不算。 */
  _AI推开(e, owner, t) {
    if (体型(t) === 2 || this._常驻(t, '限制移动').some(x => x.限制项目 === '全部位移') || e.方向 === '选定位置' || e.方向 === '选定方向') return null;
    const toward = e.方向 === '靠近作用来源', dir = toward ? 主轴(t.位置, 原点(owner, t.位置)) : 主轴(原点(owner, t.位置), t.位置);
    if (!dir.some(Boolean)) return null;
    let p = t.位置, steps = 0, blocked = false;
    for (let i = 0; i < e.距离; i++) {
      if (toward && 单位距(t, owner, p) <= 1) break;
      const q = { 列: p.列 + dir[0], 行: p.行 + dir[1] };
      if (this._异营占格(t, q)) { blocked = true; break; }
      p = q; steps++;
    }
    return { 位置: p, 撞击: blocked && steps < e.距离 && e.遇阻处理 === '撞击' };
  }
  _AI有增益(u) {
    return u.状态.some(x => x.生效 && x.施加者 === u.出场称呼 && (x.效果 ?? []).some(e =>
      e.类型 === '属性修正' && ['攻击', '魔攻'].includes(e.属性) && e.数值 > (e.计算方式 === '乘算' ? 1 : 0)
      || e.类型 === '改变伤害' && e.伤害方向 === '造成' && (e.倍率 ?? 1) > 1));
  }
  _AI指令评分(u, s, targets, 指令) {
    const actor = { ...u, 指令 }, c = this._AI环境(actor);
    return this._AI估值(actor, s, targets, c).score;
  }
  _AI评分(u, s, targets) { return this._AI估值(u, s, targets, this._AI环境(u)).score; }
  _AI视图(ledger) {
    const view = Object.create(Object.getPrototypeOf(this));
    view._场 = { ...this._场, 单位: this._场.单位.map(t => ledger.get(t.出场称呼) ?? t) };
    return view;
  }
  _AI列表(u, used, c, expired=()=>false) {
    if (!存活(u) || this._常驻(u, '限制行动').some(e => e.限制项目 === '正常行动')) return [];
    const result = [], alive = this._场.单位.filter(存活), 留手 = this._AI留手(u);
    // 留手解除以后（阶段到了、主角撑不住或不在场），留手时那几招不再用，亮真本事。
    const 禁 = !留手 && u.行为倾向?.留手 ? new Set(u.行为倾向.留手.常用) : null;
    skills: for (const s of u.技能) {
      if(expired())break
      if (留手 && !留手.常用.includes(s.名称)) continue;
      if (禁?.has(s.名称) || this._AI坏招?.has(u.出场称呼 + '|' + s.名称) || 变身封招(u, s)) continue;
      if(s.id==='char-kikuri-blood-boil'&&u.当前资源.生命<=this._数值(u).最大生命*.25&&!u._护盾.length&&!u.状态.some(a=>a.名称==='鬼神醒觉'&&!a.used))continue
      if (s.用途 === '被动' || (used.get(s.名称) ?? 0) >= (s.行动消耗 === 0 ? 1 : 2) ||
          实际行动消耗(u, s) > u.当前行动点 || u.冷却[s.名称] || 
          ['魔力', '专注值'].some(k => (s.资源消耗[k] ?? 0) > u.当前资源[k]) || (生命代价(u, s) && 生命代价(u, s) >= u.当前资源.生命)) continue;
      // 召唤要落在空格：所有格子都试一遍（落点有人的在准备时筛掉）
      const points = s.效果.some(e => e.类型 === '召唤') ? this._所有格().map(p => ({ p })) : s.目标 === '自己' && s.范围.形状 !== '位移' || s.范围.形状 === '全体' ? [{ p: u.位置 }]
        : s.范围.形状 === '单体' ? alive.filter(t => t === u ? s.作用自身 === '是' : s.目标.startsWith('敌方') ? t.阵营 !== u.阵营 : s.目标.startsWith('友方') ? t.阵营 === u.阵营 : true).map(t => ({ p: 体型(t) === 2 ? 原点(t, 原点(u, t.位置)) : t.位置, name: t.出场称呼 }))
          : this._所有格().map(p => ({ p }));
      for (const pt of points) {
        if(expired())break skills
        if (s.范围.形状 !== '全体' && (s.范围.形状 === '位移' ? 距离(u.位置, pt.p) > s.范围.距离 : 点距(pt.p, u) > s.射程+(u.bpm>=80&&s.id?.includes('-hitori-')?1:0))) continue;
        let pre; try { pre = this._准备(u.出场称呼, s.名称, pt.p, pt.name); } catch { continue; }
        const estimate = this._AI估值(u, u.meter!=null||/^(char|basic)-(kikuri|hitori|nijika)-/.test(s.id)?pre.s:s, pre.目标, c);
        if(pre.目标.some(v=>v.阵营!==u.阵营&&this._has7(v,'守门')))estimate.score*=1.2
        if (留手) {
          // 给同伴的招只给主角，身上还有效果就不重复上；这两招再怎么算不划算也照样用，先上强化再牵制。
          if (s.目标.startsWith('友方')) {
            if (pt.name !== 留手.主角 || this._单位(留手.主角).状态.some(x => x.生效 && 留手.强化状态.includes(x.名称))) continue;
            estimate.score = Math.max(estimate.score, 0) + 20 * c.标尺;
          } else estimate.score = Math.max(estimate.score, 0) + 10 * c.标尺;
        }
        if (estimate.score > 0) result.push({ 类型: '技能', s, pt, ...estimate, score: estimate.score * (used.get(s.名称) ? 连用折扣 : 1), 近用: this._AI近用折扣(u, s) });
      }
    }
    if (!留手&&!expired()) this._AI意图(u, result, c);
    // 内置冷却只在手里有差不多好的别的招时才让位：只有一招像样攻击的人照常用它。
    const 新鲜 = Math.max(0, ...result.filter(a => a.近用 === 1).map(a => a.score));
    for (const a of result) if (a.近用 < 1 && (['普通武器攻击', '防御架势'].includes(a.s.名称) || 新鲜 >= a.score * 0.75)) a.score *= a.近用;
    if (this._AI僵持()) for (const a of result) if (a.s.名称 === '防御架势') a.score *= 0.2;   // 僵持时少架盾，腾出行动点上前
    return result.sort((a, b) => b.score - a.score);
  }
  /** 意图层：看局面挑一类招抬上来。能打死人时不抬（残血就收）；保命状态已在身上、已开过增益、已控过一次的，对应那类不再抬。 */
  _AI意图(u, result, c) {
    if (!result.length || result.some(a => a.kills > 0)) return;
    const 敌 = this._场.单位.filter(t => 存活(t) && t.阵营 !== u.阵营);
    const 身上 = u.状态.filter(x => x.生效);
    const 局面 = {
      保命: !身上.some(x => (x.效果 ?? []).some(e => e.类型 === '限制生命损失')),
      驱散: 敌.some(t => t.状态.some(x => x.生效 && 是增益(t, x))),
      增益: !身上.some(x => x.施加者 === u.出场称呼 && x.来源用途 !== '被动' && 正向状态(x)) && (c.剩余回合 ?? 2) >= 2,
      控制: !u.AI已控 && !敌.some(t => t.状态.some(x => x.生效 && 是增益(t, x))),
    };
    const 顶 = Math.max(...result.map(a => a.score));
    for (const 类 of ['保命', '驱散', '增益', '控制']) {
      if (!局面[类]) continue;
      const 中 = result.filter(a => 招式意图(a.s)[类]);
      if (!中.length) continue;
      const 类顶 = Math.max(...中.map(a => a.score)), k = 顶 * 意图倍数 / 类顶;
      if (k > 1) for (const a of 中) { a.score *= k; a.意图 = 类; }
      return;
    }
  }
  /** 内置冷却：上一回合用过的招打八折、上上回合九折；普攻八五折、防御架势七折；基础技不算。 */
  _AI近用折扣(u, s) {
    // 用户定：NPC 少普攻、少防御，多用自己的招式。
    if (s.名称 === '普通武器攻击') return 0.7;
    if (s.名称 === '防御架势') return 0.5;
    if (基本功.has(s.名称)) return 1;
    const last = u._AI近用?.[s.名称];
    if (last == null) return 1;
    const gap = this._场.轮次 - last;
    // 同一回合里的连用由连用折扣管，这里只管上一回合和上上回合。
    return gap === 1 ? 0.8 : gap === 2 ? 0.9 : 1;
  }
  _AI候选(u, used) { return this._AI列表(u, used, this._AI环境(u))[0] ?? null; }
  _AI移动候选(u, c, expired=()=>false) {
    if ((u.当前移动额度 ?? 0) < 1 || this._常驻(u, '限制移动').length || this._常驻(u, '限制行动').some(e => e.限制项目 === '正常行动')) return [];
    const living=this._场.单位.filter(t=>t!==u&&存活(t))
    const enemies=living.filter(t=>t.阵营!==u.阵营), friends=living.filter(t=>t.阵营===u.阵营)
    const ranged=actingAs(u,'char-hitori')
    const reach=actingAs(u,'char-nijika')?4:Math.max(1,...u.技能.filter(s=>s.用途==='攻击'&&!u.冷却[s.名称]).map(s=>s.射程||1))
    const options=[]
    for(const path of this._路径表(u).values()){
      if(expired())break
      if(path.length<2)continue
      const q=path.at(-1)
      const foe=Math.min(99,...enemies.map(t=>单位距(u,t,q)))
      const ally=Math.min(9,...friends.map(t=>单位距(u,t,q)))
      const pillar=this._场.pillars?.some(p=>p.side===u.阵营&&Math.abs(q.列-p.col)+Math.abs(q.行-p.row)<=1)
      const value=-Math.abs(foe-reach)*4+(ranged&&ally>1&&foe>1?5:0)+(pillar?2:0)-ally*.1-path.length*.04
      options.push({path,value})
    }
    return options.sort((a,b)=>b.value-a.value).slice(0,7).map(({path})=>{
      const p = path.at(-1), actor = { ...u, 位置: p, 面向: 方向名称(path.at(-2), p), 当前移动额度: Math.max(0, (u.当前移动额度 ?? 0) - (path.length - 1)) };
      return { 类型: '移动', 位置: p, 账本: new Map([[u.出场称呼, actor]]), score: -8 * c.标尺 - (path.length - 1) * 0.01, kills: 0 };
    });
  }
  /** 整回合规划：把这回合的 AP 一路排下去（束搜索），比较整串动作打完后的总收益和站位。只执行第一步，下一步重新规划。 */
  _AI规划(u, used = new Map(Object.entries(u._AI次数))) {
    const t0=performance.now()
    // Reserve headroom for one indivisible score, GC and the browser's next paint.
    const expired=()=>performance.now()-t0>18
    const stop=()=>expired()||performance.now()-t0>=8
    if(!存活(u)||u._AI步数>=12)return null
    if(this._aiTurn!==this._场.回合序号)this._AI坏招=new Set()
    const bandPlan=this._bandAI(u,stop);if(bandPlan)return bandPlan
    // Character-specific setup is useful across turns, which the per-turn
    // beam score cannot see. Route through the same legality checks as manual actions.
    if(isAkane(u)&&!u.akaneAnalysis?.active){
      const s=u.技能.find(s=>s.id===(u.akaneAnalysis?enactId:analyzeId));
      if(s&&!this._AI坏招?.has(u.出场称呼+'|'+s.名称)){
        const candidates=u.akaneAnalysis?[u]:this._场.单位.filter(t=>t!==u&&t.阵营===u.阵营&&存活(t)).sort((a,b)=>{
          const v=t=>this._数值(t).攻击+this._数值(t).魔攻+this._数值(t).速度;
          return v(b)-v(a);
        });
        for(const t of candidates)if(!stop())try{this._准备(u.出场称呼,s.名称,t.位置,t.出场称呼);return {类型:'技能',s,pt:{p:t.位置,name:t.出场称呼},score:1};}catch{}
      }
    }
    if(stop())return null
    const approach=(c={标尺:1})=>{
      const foes=this._场.单位.filter(t=>存活(t)&&t.阵营!==u.阵营&&!this._AI首轮避开主角(u,t))
      const near=q=>Math.min(...foes.map(t=>单位距(u,t,q)))
      return this._AI移动候选(u,c,expired).find(m=>near(m.位置)<near(u.位置))||null
    }
    const basic=u.技能.length===1&&u.技能[0].名称==='普通武器攻击'&&!u.行为倾向?.留手&&u.当前资源.生命>this._数值(u).最大生命*.1
    // No scoring or threat projection when the only weapon cannot reach anyone.
    if(basic){
      const s=u.技能[0]
      if(!this._场.单位.some(t=>t.阵营!==u.阵营&&存活(t)&&单位距(u,t)<=s.射程))return approach()
      if(实际行动消耗(u,s)>u.当前行动点||(used.get(s.名称)||0)>=2)return null
    }
    const c=this._AI环境(u,()=>performance.now()-t0>=3)
    if(expired())return null
    if(basic){
      const attack=this._AI列表(u,used,c,stop)[0]
      if(attack||expired())return attack||null
      return approach(c)
    }
    const baseline=this._AI位置(u,c)
    let best = null, bestScore = 0;
    const 展开 = (node, 深) => {
      if(stop())return []
      const list = node.view._AI列表(node.actor, node.used, c,stop);
      if(深===0&&list.length&&stop())best=list[0]
      // 两次移动之间至少要有一个动作，否则只是绕路
      const moves = stop()||node.上步 === '移动' ? [] : node.view._AI移动候选(node.actor, c,stop);
      const 折 = 0.97 ** 深;
      const children=[]
      for(const a of [...list.slice(0,10),...moves]){
        if(stop())break
        const view = node.view._AI视图(a.账本), actor = view._单位(u.出场称呼), kills = node.kills + a.kills;
        const 累计 = node.累计 + a.score * 折 + (深 === 0 && a.意图 ? a.score * 意图先手 : 0), score = 累计 + view._AI位置(actor, c, kills) - baseline;
        const 首 = node.首 ?? a, 次 = node.首 ? node.次 ?? a : null;
        if (score > bestScore + 1e-7) { bestScore = score; best = { ...首, score, 后续: 次 ? { 类型: 次.类型, 技能: 次.s?.名称, 位置: 次.位置, 目标: 次.pt?.name } : null }; }
        children.push({ view, actor, used: new Map(Object.entries(actor._AI次数)), 累计, score, kills, 首, 次, 上步: a.类型, 招: a })
      }
      return children
    };
    const root = { view: this, actor: u, used, 累计: 0, kills: 0, 首: null, 次: null, 上步: null };
    const 首层 = 展开(root, 0).sort((a, b) => b.score - a.score);
    if(!best&&stop()&&!expired())return 首层.find(n=>n.招.类型==='技能')?.招||approach(c)
    // 首层：全局最好的几招，每招至少留一个目标；只展开预筛过的移动，它的价值要看走过去之后能打谁才显现
    const 招们 = 首层.filter(n => n.招.类型 === '技能'), 留 = new Set(招们.slice(0, 首层招数));
    for (const s of u.技能) { const n = 招们.find(x => x.招.s === s); if (n) 留.add(n); }
    首层.filter(n => n.招.类型 === '移动').forEach(n => 留.add(n));
    let 层 = [...留];
    for (let 深 = 1; 深 < 规划深度 && 层.length&&!stop(); 深++) {
      const 下层=[]
      for(const n of 层){
        if(stop())return best||(!expired()?approach(c):null)
        if(n.actor.当前行动点>0)下层.push(...展开(n,深))
      }
      层 = 下层.sort((a, b) => b.score - a.score).slice(0, 后层束宽);
    }
    if(!best&&stop()&&!expired())return approach(c)
    return best;
  }
  _AI接敌计划(u, used, cells, 当前收益) {
    const plan = this._AI规划(u, used);
    return plan?.类型 === '移动' && cells.some(p => 同格(p, plan.位置)) && plan.score > 当前收益 ? plan : null;
  }
  _执行AI动作(ticket) {
    要求(!this._叙事(), '叙事模式禁止执行AI动作或AI回合，请交正文处理');
    const f = this._场;
    if (f.阶段 !== '行动中') { 要求(f.阶段 !== '战斗结束', '战斗已经结束'); this._继续节点(); return; }
    const name = f.当前行动者, u = this._行动者(name, true);
    要求(u.操控 !== '是', '当前人物已开启操控，请等待玩家操作');
    if (!存活(u) || u._AI步数 >= 12) { this._结束行动(name); return; }
    let plan
    this._试算保护=true
    try{plan=ticket?ticket.plan:this._AI规划(u)}finally{delete this._试算保护}
    u._AI步数++;
    if (plan?.类型 === '移动') { this._AI试招=name+'|移动'; this._移动(name, plan.位置);this._AI试招=null; return; }
    if (plan?.类型 === '技能') {
      this._AI试招 = name + '|' + plan.s.名称;
      this._施放(name, plan.s.名称, plan.pt.p, plan.pt.name);
      this._AI试招 = null;
      if (u.技能.some(s => s.名称 === plan.s.名称)) { u._AI次数[plan.s.名称] = (u._AI次数[plan.s.名称] ?? 0) + 1; u._AI近用 = { ...(u._AI近用 ?? {}), [plan.s.名称]: f.轮次 }; }
      if (招式意图(plan.s).控制) u.AI已控 = true;
      return;
    }
    this._结束行动(name);
  }
  _AI版本(){
    const f=this._场
    return [f.轮次,f.回合序号,f.当前行动者,f.阶段,f.技能序号,f.事件.length].join('|')
  }
  _AI进度(){
    const f=this._场
    return JSON.stringify([f.回合序号,f.阶段,f.单位.map(u=>[u.位置,u.当前行动点,u.当前移动额度,u.当前资源,u.冷却,u.bpm,u.meter,u.boost,u.失衡值,u.状态.map(s=>[s.名称,s.层数,s.剩余回合]),u._护盾.map(s=>s.数值)]),f.pillars,f.beatLines])
  }
  执行AI动作(ticket) {
    const f=this._场,name=f.当前行动者,actor=f.单位.find(u=>u.出场称呼===name)
    if(ticket&&ticket.version!==this._AI版本())return {成功:false,错误:'行动状态已变化，计划失效',事件:[]}
    if(this._aiTurn!==f.回合序号){this._aiTurn=f.回合序号;this._AI坏招=new Set();this._idleSteps=0}
    const before=this._AI进度()
    this._AI试招=null
    const r=this._事务(()=>this._执行AI动作(ticket))
    this._idleSteps=r.成功&&before===this._AI进度()?(this._idleSteps||0)+1:0
    if((!r.成功||this._idleSteps>=2)&&actor?.操控==='否'&&!this._叙事()&&f.阶段==='行动中'&&!f.结束){
      const key=this._AI试招||name+'|'+(ticket?.plan?.s?.名称||ticket?.plan?.类型||'空转')
      this._AI坏招.add(key);this._AI试招=null
      const end=this.结束行动(name)
      return {...end,警告:(r.错误||'连续两步无进展')+'，已跳过 '+key}
    }
    return r
  }
  执行AI回合() {
    return this._事务(() => {
      要求(!this._叙事(), '叙事模式禁止执行AI动作或AI回合，请交正文处理');
      if (this._场.阶段 !== '行动中') { this._执行AI动作(); return; }
      const seq = this._场.回合序号;
      for (let i = 0; i < 33 && !this._场.结束 && this._场.回合序号 === seq; i++) this._执行AI动作();
    });
  }
}

return {围攻上限,仇恨权重,招式意图,AI部分};
})();


const 模块10=(()=>{
// 纯内存结算；所有公开快照与事件均为独立的 JSON 数据。
// 规则表与校验在 引擎/规则.mjs；类的方法按主题分在 引擎/ 下各文件，在这里并入同一个类。
const { 复制, 要求, 数字, 枚举, 文本, 数组, 在场, 濒死, 濒死状态, 存活, 体型, 重叠, 单位距, 指令表, 属性表, 效果表, 用途表, 规范模式, 阶段表, 朝向表, 形态效果, 开放列表, 校验结束, 规范状态, 规范技能, 混入, 失衡上限, 行动点上限, 四维加成值, 比例项, 默认地图, 合法地图 }=模块3;
const { 续行与设置部分 }=模块4;
const { 移动与施放部分 }=模块5;
const { 效果结算部分 }=模块6;
const { 回合流转部分 }=模块7;
const { 旧AI部分 }=模块8;
const { AI部分 }=模块9;

const W6A_STATUS_NAMES = Object.freeze({
  blinded: '致盲',
  chilled: '冷却迟滞',
  grounded: '断翼失稳',
  'silenced-sense': '静音破隐',
  'shocked-cut': '感电连携截断',
  weakened: '破甲衰弱',
  exposed: '破绽'
});
const w6aArray = value => Array.isArray(value) ? value : [];
const w6aItemMap = definitions => definitions?.items || definitions || {};
const w6aStatusMap = definitions => definitions?.statuses || definitions || {};
function w6aInventoryRoot(inventory) {
  return inventory && typeof inventory === 'object' && !Array.isArray(inventory) &&
    inventory.items && typeof inventory.items === 'object' ? inventory.items : inventory;
}
function w6aInventoryRecord(inventory, itemId) {
  const root = w6aInventoryRoot(inventory);
  if (Array.isArray(root)) return root.find(row => (row?.item_id ?? row?.itemId ?? row?.id) === itemId) ?? null;
  return root && typeof root === 'object' ? root[itemId] ?? null : null;
}
function w6aInventoryQuantity(inventory, itemId) {
  const record = w6aInventoryRecord(inventory, itemId);
  if (typeof record === 'number') return record;
  return Number(record?.quantity ?? record?.数量 ?? 0);
}
function w6aConsumeInventory(inventory, itemId) {
  const root = w6aInventoryRoot(inventory);
  const record = w6aInventoryRecord(inventory, itemId);
  if (!record || !Number.isInteger(w6aInventoryQuantity(inventory, itemId)) || w6aInventoryQuantity(inventory, itemId) < 1) {
    throw new Error(`player_inventory 缺少道具或数量不足：${itemId}`);
  }
  if (typeof record === 'number') root[itemId] = record - 1;
  else if (Object.hasOwn(record, 'quantity')) record.quantity -= 1;
  else if (Object.hasOwn(record, '数量')) record.数量 -= 1;
  else record.quantity = w6aInventoryQuantity(inventory, itemId) - 1;
  return w6aInventoryQuantity(inventory, itemId);
}
function w6aUnitIdentity(unit) {
  return [unit?.id, unit?.档案ID, unit?.出场称呼, unit?.显示名称, unit?.name].filter(Boolean).map(String);
}
function w6aFindUnit(units, identity) {
  return units.find(unit => w6aUnitIdentity(unit).includes(String(identity))) ?? null;
}
function w6aFootprint(unit, position = unit?.位置) {
  const size = unit?.体型 === 2 ? 2 : 1;
  return Array.from({ length: size * size }, (_, index) => ({
    列: Number(position?.列) + index % size,
    行: Number(position?.行) + Math.floor(index / size)
  }));
}
function w6aApplyOpeningPosition(battle, itemId) {
  const map = battle.地图 || {};
  const width = Number(map.列 ?? map.width ?? 8), height = Number(map.行 ?? map.height ?? 8);
  const exits = [
    ...w6aArray(battle.exits), ...w6aArray(battle.撤离点),
    ...w6aArray(map.exits), ...w6aArray(map.撤离点)
  ];
  const exit = exits.find(row => ['green-gold', 'green_gold'].includes(row?.kind ?? row?.type ?? row?.color) ||
    row?.role === 'evacuation' && (row?.grade === 'green-gold' || row?.color === 'green-gold'));
  const units = w6aArray(battle.单位);
  const allies = units.filter(unit => unit?.阵营 === '己方' && unit?.位置);
  const enemies = units.filter(unit => unit?.阵营 === '敌方' && unit?.位置);
  if (!exit || !allies.length || !Number.isInteger(width) || !Number.isInteger(height)) return null;
  const exitCell = { 列: Number(exit.列 ?? exit.x), 行: Number(exit.行 ?? exit.y) };
  if (!Number.isInteger(exitCell.列) || !Number.isInteger(exitCell.行)) return null;
  const blockedRows = [
    ...w6aArray(map.blockedCells), ...w6aArray(map.阻挡格),
    ...w6aArray(battle.blockedCells), ...w6aArray(battle.阻挡格)
  ];
  const blocked = new Set(blockedRows.map(p => `${Number(p.列 ?? p.x)},${Number(p.行 ?? p.y)}`));
  const occupied = new Set([...enemies, ...allies].flatMap(unit => w6aFootprint(unit).map(p => `${p.列},${p.行}`)));
  const moved = [];
  for (const ally of allies) {
    const old = { ...ally.位置 };
    for (const p of w6aFootprint(ally)) occupied.delete(`${p.列},${p.行}`);
    const size = ally.体型 === 2 ? 2 : 1;
    const candidates = [];
    for (let row = 1; row <= height - size + 1; row++) for (let col = 1; col <= width - size + 1; col++) {
      const cells = w6aFootprint(ally, { 列: col, 行: row });
      if (cells.some(p => (p.列 === exitCell.列 && p.行 === exitCell.行) ||
          blocked.has(`${p.列},${p.行}`) || occupied.has(`${p.列},${p.行}`))) continue;
      const distance = Math.min(...cells.map(p => Math.abs(p.列 - exitCell.列) + Math.abs(p.行 - exitCell.行)));
      candidates.push({ 列: col, 行: row, distance });
    }
    candidates.sort((a, b) => a.distance - b.distance || a.行 - b.行 || a.列 - b.列);
    const chosen = candidates[0];
    if (!chosen) continue;
    ally.位置 = { 列: chosen.列, 行: chosen.行 };
    for (const p of w6aFootprint(ally)) occupied.add(`${p.列},${p.行}`);
    moved.push({ unitId: w6aUnitIdentity(ally)[0] ?? null, from: old, to: { ...ally.位置 } });
  }
  return { type: 'allies_opening_near_exit', exitId: exit.id ?? null, positions: moved, sourceItemId: itemId };
}
function prepareW6ABattle(battle, dictionaries, inventory) {
  const definitions = w6aItemMap(dictionaries?.items);
  const feast = battle.怪物盛宴配置 ?? battle.怪物盛宴 ?? null;
  const mode = battle.mode ?? feast?.mode ?? feast?.模式;
  const combatId = String(battle.combatId ?? battle.战斗ID ?? battle.战斗名称 ?? '').trim();
  const preparedIds = [...new Set(w6aArray(battle.preBattleMitigation?.preparedItemIds ??
    battle.preBattleMitigation?.prepared_item_ids ?? battle.战前对策?.preparedItemIds).filter(x => typeof x === 'string' && x.trim()))];
  const initialStatuses = [...w6aArray(battle.initialStatuses).map(x => ({ ...x }))];
  if (!preparedIds.length || !combatId || !inventory || !definitions || !feast) {
    return { receipt: null, initialStatuses };
  }
  const waves = Array.isArray(feast.waves) ? feast.waves : Array.isArray(feast.波次) ? feast.波次 : null;
  const endless = feast;
  const consumedItems = [], effects = [], usedKinds = new Set();
  const findTarget = selector => {
    const enemies = w6aArray(battle.单位).filter(unit => unit?.阵营 === '敌方');
    if (selector === 'first_elite_or_boss') {
      return enemies.find(unit => ['boss', 'elite'].includes(unit.role ?? unit.档案类型) ||
        ['精英', '首领'].includes(unit.等阶) ||
        w6aArray(unit.tags ?? unit.标签 ?? unit.档案标签).some(tag => ['elite', 'boss', '精英', '首领'].includes(tag))) ?? enemies[0] ?? null;
    }
    if (selector === 'first_enemy') return enemies[0] ?? null;
    return w6aFindUnit(w6aArray(battle.单位), selector);
  };
  for (const itemId of preparedIds) {
    const definition = definitions[itemId];
    const mitigation = definition?.preBattleMitigation;
    if (!definition || !mitigation || w6aInventoryQuantity(inventory, itemId) < 1) continue;
    if (Array.isArray(mitigation.modes) && !mitigation.modes.includes(mode)) continue;
    const applicable = [];
    if (mode === 'waves' && waves && mitigation.waves && !usedKinds.has('waves')) {
      const totalBefore = 1 + waves.length;
      const minimumTotal = mitigation.waves.minimumWaveCount ?? 2;
      const reduction = Math.max(0, Math.min(mitigation.waves.reduceWaveCount ?? 1, totalBefore - minimumTotal));
      if (reduction > 0) applicable.push({ kind: 'waves', config: mitigation.waves, reduction, totalBefore });
    }
    if (mode === 'endless' && mitigation.endless && !usedKinds.has('endless')) {
      const canChangeInterval = Number.isFinite(mitigation.endless.intervalRoundsDelta);
      const canChangeTarget = Number.isFinite(mitigation.endless.targetRoundsDelta) && Number.isFinite(endless.targetRounds);
      if (canChangeInterval || canChangeTarget) applicable.push({ kind: 'endless', config: mitigation.endless });
    }
    if (mitigation.opening?.alliesNearGreenGoldExit && !usedKinds.has('opening')) {
      const exits = [
        ...w6aArray(battle.exits), ...w6aArray(battle.撤离点),
        ...w6aArray(battle.地图?.exits), ...w6aArray(battle.地图?.撤离点)
      ];
      const hasExit = exits.some(row => ['green-gold', 'green_gold'].includes(row?.kind ?? row?.type ?? row?.color) ||
        row?.role === 'evacuation' && (row?.grade === 'green-gold' || row?.color === 'green-gold'));
      if (hasExit && w6aArray(battle.单位).some(unit => unit?.阵营 === '己方')) applicable.push({ kind: 'opening', config: mitigation.opening });
    }
    if (Array.isArray(mitigation.initialStatuses) && !usedKinds.has('initialStatuses')) {
      const viable = mitigation.initialStatuses.filter(spec => findTarget(spec.targetSelector));
      if (viable.length) applicable.push({ kind: 'initialStatuses', config: viable });
    }
    if (!applicable.length) continue;
    for (const effect of applicable) {
      if (effect.kind === 'waves') {
        const before = waves.length;
        waves.splice(Math.max(0, before - effect.reduction), effect.reduction);
        effects.push({ type: 'waves_reduced', before: effect.totalBefore, after: 1 + waves.length,
          scheduledBefore: before, scheduledAfter: waves.length, removed: effect.reduction, sourceItemId: itemId });
        usedKinds.add('waves');
      } else if (effect.kind === 'endless') {
        const beforeInterval = Number(endless.intervalRounds ?? 2);
        const beforeTarget = Number.isFinite(endless.targetRounds) ? endless.targetRounds : null;
        if (Number.isFinite(effect.config.intervalRoundsDelta)) {
          const maxBonus = effect.config.maxIntervalBonus ?? 1;
          endless.intervalRounds = Math.max(1, beforeInterval + Math.min(effect.config.intervalRoundsDelta, maxBonus));
        }
        if (Number.isFinite(effect.config.targetRoundsDelta) && beforeTarget !== null) {
          const maxReduction = effect.config.maxTargetRoundsReduction ?? 1;
          endless.targetRounds = Math.max(1, beforeTarget + Math.max(effect.config.targetRoundsDelta, -maxReduction));
        }
        effects.push({ type: 'endless_delayed', intervalRoundsBefore: beforeInterval,
          intervalRoundsAfter: endless.intervalRounds, targetRoundsBefore: beforeTarget,
          targetRoundsAfter: endless.targetRounds ?? null, sourceItemId: itemId });
        usedKinds.add('endless');
      } else if (effect.kind === 'opening') {
        const result = w6aApplyOpeningPosition(battle, itemId);
        if (result) { effects.push(result); usedKinds.add('opening'); }
      } else if (effect.kind === 'initialStatuses') {
        for (const spec of effect.config) {
          const target = findTarget(spec.targetSelector);
          if (!target) continue;
          const targetId = target.id ?? target.档案ID ?? target.出场称呼;
          initialStatuses.push({ targetUnitId: targetId, statusId: spec.statusId,
            durationRounds: spec.durationRounds ?? 1, sourceItemId: itemId, source: 'preBattleMitigation' });
          effects.push({ type: 'initial_status_queued', targetId, statusId: spec.statusId,
            durationRounds: spec.durationRounds ?? 1, sourceItemId: itemId });
        }
        usedKinds.add('initialStatuses');
      }
    }
    const quantityRemaining = w6aConsumeInventory(inventory, itemId);
    consumedItems.push({ itemId, quantityConsumed: 1, quantityRemaining });
  }
  if (!consumedItems.length) return { receipt: null, initialStatuses };
  const receipt = {
    eventId: `prebattle:${combatId}`, combatId, mode: mode ?? null, consumedItems, effects,
    noItemHardPathPreserved: true
  };
  battle.initialStatuses = initialStatuses;
  return { receipt, initialStatuses };
}
function w6aStatusDefinition(statusId, durationRounds, statusDefinitions, mentalDefinitions) {
  const mental = mentalDefinitions?.[statusId];
  if (mental?.效果 && Array.isArray(mental.效果)) {
    const definition = structuredClone(mental);
    if (Number.isInteger(durationRounds) && durationRounds > 0) {
      definition.持续回合 = durationRounds;
      definition.计时节点 = definition.计时节点 ?? '整轮结束';
    }
    return definition;
  }
  const source = w6aStatusMap(statusDefinitions)[statusId] ?? {};
  const name = W6A_STATUS_NAMES[statusId] ?? source.名称 ?? source.name ?? statusId;
  const duration = Math.max(1, Math.round(Number(durationRounds ?? source.defaultDurationRounds ?? source.duration ?? 1) || 1));
  return {
    id: statusId, w6aStatusId: statusId, 名称: name, 持续回合: duration,
    开始时机: '立即', 计时节点: '整轮结束', 重复施加: '取较长剩余时间',
    效果: [], 触发规则: [], 效果说明: source.description ?? source.说明 ?? source.name ?? name
  };
}

class 战斗引擎 {
  /** 负面状态的基础抵抗率。卡内开战时设为 0.15，引擎单独使用（测试、校准）时为 0。 */
  static 默认抵抗 = 0;
  /** 0 行动点的招每回合最多用几次（回合开始重置）。统一限制为 2。 */
  /** 速度带来的基础闪避：守方速度每比攻方多一倍，闪避率加这么多。卡内开战时设为 0.05，引擎单独使用（测试、校准）时为 0；技能、状态和装备给的闪避不受它影响。 */
  static 速度闪避 = 0;
  /** 以众凌寡：开战时己方战力（四维合计×10）超出敌方这个倍数，敌方按超出的幅度加厚生命与出手。卡内开战时设定，引擎单独使用时为 null（不加厚）。 */
  static 以众凌寡 = null;
  constructor(输入, dictionaries = {}) {
    输入 = normalizeAincradWire(输入);
    dictionaries = normalizeAincradWire(dictionaries);
    this._预算 = 0; this._触发链 = new Set(); this._阶段 = ''; this._追加深度 = 0;
    const suppliedStatuses = dictionaries.statuses?.statuses || dictionaries.statuses || {};
    this._mentalStatusDefinitions = { ...MENTAL_STATUS_DEFINITIONS, ...suppliedStatuses };
    this._tacticalItemDefinitions = w6aItemMap(dictionaries.items);
    this._tacticalStatusDefinitions = w6aStatusMap(dictionaries.statuses);
    this._tacticalInventory = dictionaries.player_inventory ?? {};
    try {
      要求(输入 && typeof 输入 === 'object', '战斗输入必须是对象');
      if (输入.装载用途 === '接续') { this._载入接续(输入); return; }
      要求(输入.装载用途 === undefined || 输入.装载用途 === '开战', '装载用途必须是开战或接续');
      const x = 复制(输入);
      const w6aPrepared = prepareW6ABattle(x, dictionaries, this._tacticalInventory);
      const 地图 = {...(x.地图??默认地图),blockedCells:[...(x.地图?.blockedCells??[]),...(x.blockedCells??[]),...(x.阻挡格??[])]};
      要求(合法地图(地图), '艾恩葛朗特战场固定8×8；旧尺寸快照请保留并重新开战'); this._图 = { 列: 地图.列, 行: 地图.行 };
      数组(x.单位, '单位'); 要求(x.单位.length > 0, '至少需要一个单位');
      const combatId = String(x.combatId ?? x.战斗ID ?? globalThis.crypto.randomUUID());
      this._场 = { pillars:[],beatLines:[],roseMarks:[],战斗名称: x.战斗名称 ?? '未命名战斗', combatId, 地图,
        叙事模式: 规范模式(x.叙事模式 ?? '自动战斗'), 阶段: '行动中', 等待正文: false, 轮次: 1,
        当前行动者: null, 单位: [], 结束: false, 结果: '进行中', 事件: [], 顺序: [], 索引: -1,
        技能序号: 0, 回合序号: 0, 已结算轮次: 0, 轮起: 0, 最近回报: null, 接管操作: [],
        随机种子: x.随机种子 ?? x.randomSeed ?? null, 精神判定值: x.精神判定值 ?? x.mentalCheckRolls ?? null,
        精神抽选值: x.精神抽选值 ?? x.mentalPickRolls ?? null,
        preBattleMitigationReceipt: w6aPrepared.receipt, preBattleMitigation: w6aPrepared.receipt ? [w6aPrepared.receipt] : [],
        processedItemActionIds: [], itemUses: [], stateChanges: [], initialStatusesApplied: false, 环境状态: [] };
      if (w6aPrepared.receipt) this._场.stateChanges.push(...w6aPrepared.receipt.effects.map(effect => ({ source: 'preBattleMitigation', ...effect })));
      this._初始化盛宴(x, dictionaries);
      文本(this._场.战斗名称, '战斗名称');
      const names = new Set();
      for (const v of x.单位) {
        文本(v.出场称呼, '出场称呼'); 要求(!names.has(v.出场称呼), `出场称呼重复：${v.出场称呼}`); names.add(v.出场称呼);
        this._场.单位.push(this._规范单位(v));
      }
      this._queueW6AInitialStatuses(w6aPrepared.initialStatuses);
      for (const a of this._场.单位.filter(在场)) for (const b of this._场.单位.filter(在场)) 要求(a === b || a.阵营 === b.阵营 || !重叠(a, b), '敌我单位不能处于同一格');
      if (战斗引擎.以众凌寡) this._以众凌寡(战斗引擎.以众凌寡);
      for (const u of this._场.单位) {
        this._入场效果(u);
        if (濒死(u) && !u.mental_check_used) this._mentalCheck(u, '开战初始濒死');
      }
      if (this._场.怪物盛宴配置) 要求(this._盛宴在场数() <= this._场.怪物盛宴配置.maxActiveEnemies, '开场敌人超过并发上限');
      for(const u of this._场.单位)this._风弧入场(u)
    for(const u of this._场.单位){this._bandInit(u); this._saekanoInit(u); this._oregairuInit(u); this._exp31Init(u); this._exp31Gear(u,u.characterArtifactUnlocks)}
      this._arSyncPacts(Object.fromEntries(this._场.单位.filter(u=>u.阵营==='己方'&&u.characterArtifactUnlocks).map(u=>[u.档案ID,u.characterArtifactUnlocks])))
      this._盛宴轮初();this._明星轮初()
      if (!this._判定结束()) {
        this._重排();
        if (this._叙事()) {
          if (x.行动顺序 !== undefined) {
            数组(x.行动顺序, '行动顺序');
            要求(new Set(x.行动顺序).size === x.行动顺序.length && x.行动顺序.length === this._场.顺序.length && this._场.顺序.every(n => x.行动顺序.includes(n)), '行动顺序必须列出所有存活单位且不重复');
            this._场.顺序 = x.行动顺序;
          }
          const name = x.当前行动者 ?? this._场.顺序[0], u = this._单位(name);
          要求(存活(u) && this._场.顺序.includes(name), '当前行动者必须在存活行动顺序内');
          this._场.当前行动者 = name; this._场.索引 = this._场.顺序.indexOf(name);
          if (x.单位.find(v => v.出场称呼 === name).当前行动点 === undefined) u.当前行动点 = this._起手行动点(u);
          this._风弧回合(u)
          this._场.等待正文 = u.操控 !== '是';
        } else this._推进();
      }
    } catch (e) { throw new Error(`战斗输入错误：${e.message}`); }
  }
  _入场效果(u) {
    const ctx = { 目标: [u], 攻击者: u, 来源类别: '状态追加', 技能序号: 0 };
    for (const s of u.初始状态) this._施加状态(u, s, u, ctx);
    for (const s of u.技能.filter(s => s.用途 === '被动')) this._执行(s.效果, u, { ...ctx, 技能: s }, [u]);
  }
  _规范单位(v) {
    要求(v && typeof v === 'object' && !Array.isArray(v), '单位必须是对象');
    // A fresh encounter must never restore a previous encounter's temporary state.
    if(v.akaneAnalysis||v.akaneSkillHistory){
      v={...v,技能:(v.技能||[]).filter(s=>!s.演绎来源&&s.id!==enactId)};
      delete v.akaneAnalysis;delete v.akaneSkillHistory;
    }
    文本(v.出场称呼, '出场称呼');
    枚举(v.阵营, ['己方', '敌方'], '阵营'); 要求([undefined, 1, 2].includes(v.体型), '体型只能为1或2'); this._校验格(v.位置, 体型(v));
    要求(v.常态数值 && v.当前资源, `${v.出场称呼}缺少常态数值或当前资源`);
    for (const k of 属性表) 数字(v.常态数值[k], `${v.出场称呼}的${k}`, k === '最大生命' ? 1 : 0);
    for (const k of ['生命', '魔力', '专注值']) { 数字(v.当前资源[k], `当前${k}`); 要求(v.当前资源[k] <= v.常态数值[`最大${k}`], `当前${k}超过上限`); }
    数组(v.技能, '单位技能');
    const 技能 = v.技能.filter(s=>s.equipped!==false).map(s => 规范技能(s));
    if(v.档案ID==='char-oshi-mem'){
      const strike=技能.find(k=>k.名称==='普通武器攻击')
      要求(strike&&(strike.行动消耗===1||strike.行动消耗===2)&&strike.效果.length===1&&strike.效果[0].威力===1,'MEM缺少合法武器普攻')
      if(!v.武器||v.武器==='金红星芒恶魔短法杖')要求(strike.id==='char-oshi-mem-basic-wand'&&strike.射程===4&&strike.效果[0].元素==='雷'&&strike.效果[0].伤害类型==='魔法','短法杖基础行动不匹配')
    }
    const active=技能.filter(k=>!(k.slotCost===0&&(k.标签?.includes('03专属技')||k.id?.startsWith('ult-')||k.ownerId===v.档案ID&&/^(?:char|skill)-/.test(k.id)))&&!/^char-(ryo|ikuyo|seika|pa-san)-/.test(k.id)&&k.用途!=='被动'&&!['普通武器攻击','防御架势','处决'].includes(k.名称)&&k.id!==enactId&&k.id!==analyzeId&&k.id!=='kana-stage-switch'&&!['char-kikuri-small-sip','char-kikuri-full-drink','char-hitori-hide-corner','char-nijika-place-pillar'].includes(k.id))
    if(v.阵营==='己方'){
      const cap=Loadout.capacity(v.等级),passive=技能.filter(Loadout.ordinaryPassive);
      要求(active.length<=cap.active,'普通主动技能超槽');
      要求(passive.length<=cap.passive,'普通被动技能超槽');
      if(v.档案ID==='player')for(const s of 技能)要求(!Loadout.weaponIssue(s,{weapon:v.武器}),'当前武器不满足使用条件');
      for(const k of passive){
        要求(!k.ownerId||k.ownerId===v.档案ID,'该被动不属于当前角色');
        要求(v.learnedSkillIds?.includes(k.id)&&(k.minLevel||1)<=(v.等级||1),'普通被动未学会或等级不足');
      }
      v.技能槽={...(v.技能槽||{}),active:Loadout.meter(active.length,cap.active),passive:Loadout.meter(passive.length,cap.passive)}
    }
    for(const k of active)if(memIndex(k)){
      要求(v.档案ID==='char-oshi-mem'&&(v.等级||1)>=[0,1,1,5,8,12,16,20,25][memIndex(k)]&&
        (memIndex(k)<=2||v.learnedSkillIds?.includes(k.id)),'未学习或无权装配MEM技能')
    }
     要求(new Set(技能.map(s => s.名称)).size === 技能.length, `${v.出场称呼}技能名称重复`);
    数组(v.初始状态 ?? [], '初始状态');
    const 初始状态 = (v.初始状态 ?? []).filter(s => (typeof s === 'string' ? s : s?.名称) !== '濒死').map(raw => {
      const id = typeof raw === 'string' ? raw : raw?.statusId ?? raw?.status_id ?? raw?.id;
      const duration = typeof raw === 'object' ? raw.durationRounds ?? raw.duration ?? raw.持续回合 : undefined;
      const known = id && (this._mentalStatusDefinitions[id] || Object.hasOwn(W6A_STATUS_NAMES, id) || id === 'exposed');
      const expanded = known && !(raw && typeof raw === 'object' && raw.名称)
        ? w6aStatusDefinition(id, duration, this._tacticalStatusDefinitions, this._mentalStatusDefinitions)
        : raw;
      return 规范状态(expanded);
    });
    const isPermanentDead = v.永久死亡 === true || v.permanentDeath === true;
    const isDowned = !isPermanentDead && (v.濒死 === true || v.downed === true || v.当前资源.生命 <= 0);
    const statusList = isDowned ? [濒死状态(v.出场称呼)] : [];
    const 操控 = v.操控 ?? (this._叙事() && v.阵营 === '己方' && v.出场称呼 === '玩家' ? '是' : '否');
    枚举(操控, ['是', '否'], '操控'); 要求(v.阵营 === '己方' || 操控 === '否', '敌方不能开启操控');
    枚举(v.指令 ?? '均衡', 指令表, '指令');
    if (v.面向 !== undefined) 枚举(v.面向, Object.keys(朝向表), '面向');
    if (v.形态名称 !== undefined) 文本(v.形态名称, '形态名称');
    数字(v.当前行动点 ?? 0, '当前行动点');
    const explicitApCap = Number(v.行动点上限);
    const legalApCap = Number.isSafeInteger(explicitApCap) && explicitApCap >= 1;
    // 复活（多条命的首领）：每一包是倒下后换上的下一条命——名称、生命倍率（相对第一条命的最大生命）、整组技能、复活时挂上的状态、立绘。
    数组(v.复活 ?? [], '复活');
    const 复活 = (v.复活 ?? []).map((b, i) => { 文本(b?.名称, `复活第${i + 1}包名称`); 数字(b.生命倍率 ?? 1, '复活生命倍率', 0.1); 数组(b.技能, '复活技能'); const 技 = b.技能.map(s => 规范技能(s)); 要求(new Set(技.map(s => s.名称)).size === 技.length, `复活「${b.名称}」技能名称重复`); return { ...b, 生命倍率: b.生命倍率 ?? 1, 技能: 技, 初始状态: (b.初始状态 ?? []).map(s => 规范状态(s)) }; });
    const tagValue = value => Array.isArray(value) ? value : value && typeof value === 'object' ? Object.keys(value) : value == null ? [] : [value];
    const mentalTendencies = [...new Set([...tagValue(v.mentalTendencies), ...tagValue(v.经历标签), ...tagValue(v.性格标签)].map(x => String(x).trim()).filter(Boolean))];
    const mentalTendencyWeights = { ...(v.mentalTendencyWeights || {}) };
    for (const value of [v.mentalTendencies, v.经历标签, v.性格标签]) if (value && typeof value === 'object' && !Array.isArray(value)) {
      for (const [tag, weight] of Object.entries(value)) if (Number.isFinite(Number(weight))) mentalTendencyWeights[tag] = Number(weight);
    }
    return { ...v, ...(复活.length ? { 复活 } : {}), ...(isDowned ? { 濒死: true, downed: true } : {}), mentalTendencies, mentalTendencyWeights, 精神判定启用: v.精神判定启用 ?? v.mentalCheckEnabled ?? v.精神判定 ?? (v.阵营 === '己方'), mental_check_used: v.mental_check_used === true || v.mentalCheckUsed === true, 精神创伤: Array.isArray(v.精神创伤) ? v.精神创伤 : Array.isArray(v.mentalTrauma) ? v.mentalTrauma : [], 行动点上限: legalApCap ? explicitApCap : 行动点上限(v), 移动额度上限: Math.max(0, Number(v.移动额度上限 ?? v.移动 ?? 4)), 当前移动额度: Math.max(0, Number(v.当前移动额度 ?? v.移动额度上限 ?? v.移动 ?? 4)), 指令: v.指令 ?? '均衡', 操控, 四维: v.四维 ?? {}, 技能, 初始状态, 当前行动点: this._叙事() ? (v.当前行动点 ?? 0) : 0, 状态: statusList, 冷却: Object.fromEntries(技能.map(s => [s.名称, 0])), 失衡值: 0, _护盾: [], _记录: {}, _次数: {}, _回合: 0, _AI次数: {}, _AI步数: 0 };
  }
  /** 敌方按等阶折算：精英约等于一只半、首领两只同层级的小怪（生命与出手本就加厚过）。没有四维的单位不计。 */
  static 等阶折算 = { 小怪: 1, 精英: 1.5, 首领: 2 };
  _以众凌寡({ 门槛 = 1.5, 生命上限 = 1.8, 出手上限 = 1.3 } = {}) {
    const 战 = u => Object.values(u.四维 ?? {}).reduce((n, x) => n + (Number(x) || 0), 0) * 10;
    const 活 = this._场.单位.filter(存活);
    if (活.some(u => !战(u))) return;   // 有人只写了常态数值、没有四维，战力比不出来，不加厚
    const 我 = 活.filter(u => u.阵营 === '己方').reduce((n, u) => n + 战(u), 0);
    const 敌 = 活.filter(u => u.阵营 === '敌方').reduce((n, u) => n + 战(u) * (战斗引擎.等阶折算[u.等阶] ?? 1), 0);
    if (!(我 > 0 && 敌 > 0) || 我 / 敌 <= 门槛) return;
    const k = 我 / 敌 / 门槛, 生命 = Math.min(生命上限, k), 出手 = Math.min(出手上限, 1 + (k - 1) / 3);
    const 记 = { 比值: Math.round(我 / 敌 * 100) / 100, 生命: Math.round(生命 * 100) / 100, 出手: Math.round(出手 * 100) / 100 };
    for (const u of 活.filter(u => u.阵营 === '敌方')) {
      const v = u.常态数值, 满 = u.当前资源.生命 / v.最大生命;
      v.最大生命 = Math.round(v.最大生命 * 生命); v.攻击 = Math.round(v.攻击 * 出手); v.魔攻 = Math.round(v.魔攻 * 出手);
      u.当前资源.生命 = Math.max(1, Math.round(v.最大生命 * 满)); u.以众凌寡 = 记;
    }
  }
  _失衡上限(u) { return 失衡上限(u); }
  /** 回合开始补满的行动点。 */
  _节奏预约(u){
      if(u.pendingAP){
        const old=u.当前行动点
        if(old>0)u.当前行动点=Math.max(1,old+u.pendingAP)
        this._事件({类型:'节奏结算',目标:u.出场称呼,变化:u.当前行动点-old})
        delete u.pendingAP
      }
  }
  _起手行动点(u) { return 行动点上限(u); }
  _叙事() { return this._场.叙事模式 === '玩家行动后叙事'; }
  _花费步骤() { 要求(++this._预算 <= 4096, '本次结算超过安全步骤上限，已回滚'); }
  _单位(name) { const u = this._场.单位.find(u => u.出场称呼 === name); 要求(u, `找不到单位：${name}`); return u; }
  _地图() { return this._场?.地图 ?? this._图 ?? 默认地图; }
  _校验格(p, n = 1, m = this._地图()) { 要求(p && Number.isInteger(p.列) && Number.isInteger(p.行) && p.列 >= 1 && p.列 <= m.列 + 1 - n && p.行 >= 1 && p.行 <= m.行 + 1 - n, n > 1 ? `首领占2×2格，左上格的列须在1到${m.列 - 1}、行须在1到${m.行 - 1}之间` : `位置必须在${m.列}×${m.行}地图内且列、行为整数`); }
  _所有格() { const m = this._地图(); return Array.from({ length: m.列 * m.行 }, (_, i) => ({ 列: i % m.列 + 1, 行: Math.floor(i / m.列) + 1 })); }
  _演出事件(e){this._事件(e,true)}
  _事件(e,visual=false) { if(!visual)this._花费步骤(); const f=this._场;
    if(e.类型==='位移'&&e.强制==='是')this._orbit7(f.单位.find(v=>v.档案ID==='char-seika'&&存活(v)))
    if(!e.演绎来源&&['有效协助','代为承伤'].includes(e.类型)){
      const giver=f.单位.find(x=>x.出场称呼===e.行动者),t=f.单位.find(x=>x.出场称呼===e.目标)
      if(giver?.档案ID==='player'&&t&&t.阵营===giver.阵营&&t.assistRound!==f.轮次&&(t.mutualWatch||t.withYou)){
        t.assistRound=f.轮次
        if(t.mutualWatch)t.plans=Math.min(4,(t.plans||0)+1)
        else{t.当前资源.专注值+=10;this._夹资源(t)}
      }
      if(e.类型==='代为承伤'&&giver?.mutualWatch&&t?.档案ID==='player'&&giver.watchRound!==f.轮次){
        giver.watchRound=f.轮次;giver.当前资源.专注值+=10;this._夹资源(giver)
      }
    }
    f.事件.push({ ...复制(e),turn:f.回合序号,轮次:f.轮次,round:f.轮次,combatId:f.combatId,eventId:f.combatId+'#'+f.事件.length,actionId:f.combatId+'/'+f.技能序号 }); }
  _mentalCheck(u, reason = '首次濒死') {
    if (!u || u.mental_check_used || u.精神判定启用 !== true) return null;
    const wil = Math.max(0, Number(u.六维?.WIL ?? u.mentalAttributes?.WIL ?? u.四维?.意志 ?? u.四维?.WIL ?? 10) || 10);
    const effectiveWil = wil <= 20 ? wil : 20 + 24 * Math.log(1 + (wil - 20) / 24);
    const virtueChance = Math.max(0.20, Math.min(0.70, 0.45 + 0.006 * (effectiveWil - 10)));
    const lookup = (value, name) => typeof value === 'number' ? value : value && typeof value === 'object' ? Number(value[name]) : NaN;
    const injectedRoll = Number.isFinite(Number(u.mentalCheckRoll ?? u.精神判定值))
      ? Number(u.mentalCheckRoll ?? u.精神判定值) : lookup(this._场.精神判定值, u.出场称呼);
    const roll = Math.max(0, Math.min(0.999999999, Number.isFinite(injectedRoll)
      ? injectedRoll : deterministicMentalRoll(`${this._场.随机种子 ?? 'aincrad'}|${this._场.战斗名称}|${u.出场称呼}|mental-check`)));
    const outcome = roll < virtueChance ? 'virtue' : 'collapse';
    const pool = Object.values(this._mentalStatusDefinitions).filter(s => s?.mentalOutcome === outcome && s?.名称 && Array.isArray(s.效果));
    if (!pool.length) return null;
    const tags = new Set([...(u.mentalTendencies || []), ...(Array.isArray(u.经历标签) ? u.经历标签 : u.经历标签 && typeof u.经历标签 === 'object' ? Object.keys(u.经历标签) : []), ...(Array.isArray(u.性格标签) ? u.性格标签 : u.性格标签 && typeof u.性格标签 === 'object' ? Object.keys(u.性格标签) : [])].map(String));
    const weighted = pool.map(def => {
      const tendencyWeight = (def.倾向标签 || []).filter(tag => tags.has(tag)).reduce((sum, tag) => {
        const custom = Number(u.mentalTendencyWeights?.[tag] ?? u.经历标签?.[tag] ?? u.性格标签?.[tag]);
        return sum + (Number.isFinite(custom) && custom >= 0 ? custom : 1.5);
      }, 0);
      return { def, weight: Math.max(0.05, Number(def.baseWeight) || 1) + tendencyWeight };
    });
    const total = weighted.reduce((sum, row) => sum + row.weight, 0);
    const injectedPick = Number.isFinite(Number(u.mentalPickRoll ?? u.精神抽选值))
      ? Number(u.mentalPickRoll ?? u.精神抽选值) : lookup(this._场.精神抽选值, u.出场称呼);
    const pickRoll = Math.max(0, Math.min(0.999999999, Number.isFinite(injectedPick)
      ? injectedPick : deterministicMentalRoll(`${this._场.随机种子 ?? 'aincrad'}|${this._场.战斗名称}|${u.出场称呼}|mental-pick`)));
    let ticket = pickRoll * total, selected = weighted.at(-1).def;
    for (const row of weighted) { ticket -= row.weight; if (ticket < 0) { selected = row.def; break; } }
    u.mental_check_used = true;
    u.mentalCheckUsed = true;
    const effect = selected.效果说明 || selected.说明 || selected.name || selected.名称;
    u.mental_check_result = { 结果类别: outcome === 'virtue' ? '美德' : '崩溃', 状态ID: selected.id, 状态名称: selected.名称, 效果: effect, 美德概率: virtueChance, 判定值: roll, 抽选值: pickRoll, 判定原因: reason };
    if (outcome === 'collapse') {
      const deepTrauma = selected.精神参数?.跨战创伤 === true;
      const trauma = { 类型: '精神创伤', 状态名称: selected.名称, 严重度: deepTrauma ? 2 : 1, 来源事件: `${this._场.战斗名称}|${this._场.轮次}|${u.出场称呼}|mental_check`, 创建轮次: this._场.轮次, 持续场次: deepTrauma ? 3 : 2, 缓解条件: '安全休整、稳定陪伴或针对性训练', 解除条件: '完成相关剧情处理并确认解除' };
      u.精神创伤 = [...(u.精神创伤 || []), trauma];
    }
    this._事件({ 类型: '精神判定', 目标: u.出场称呼, 结果类别: u.mental_check_result.结果类别, 状态ID: selected.id, 状态名称: selected.名称, 效果: effect, 美德概率: virtueChance, 判定值: roll, 抽选值: pickRoll, 经历倾向: [...tags] });
    this._施加状态(u, selected, u, { 目标: [u], 来源类别: '状态追加', 技能序号: 0 });
    return u.mental_check_result;
  }
  _精神参数(u, key) {
    return (u?.状态 || []).filter(s => s.生效).reduce((sum, s) => sum + (Number(s.精神参数?.[key]) || 0), 0);
  }
  _精神倍率(u, key, fallback = 1) {
    const values = (u?.状态 || []).filter(s => s.生效 && Number.isFinite(Number(s.精神参数?.[key])))
      .map(s => Number(s.精神参数[key]));
    return values.length ? values.reduce((product, value) => product * value, 1) : fallback;
  }
  _移动额度上限(u) {
    return Math.max(0, (Number(u?.移动额度上限 ?? u?.移动 ?? 4) || 0) +
      this._arMove(u)+this._sevenMove(u)+this._saekanoMove(u)+this._精神参数(u, '移动额度加成') + this._w6aStatusModifiers(u).movementDelta);
  }
  _常驻(u, type) {
    return u.状态.filter(s => s.生效).flatMap(s => {
      const layers = (s.每层效果 ?? []).flatMap(e => {
        // 改伤叠层在同一状态来源内按层数累积该效果的倍率增幅；不同状态来源再按各自伤害乘区结算。
        if (e.叠加类别 && e.叠加类别 !== '常规属性变化') return e.类型 === '改变伤害' ? [{ ...e, 倍率: Math.max(0, 1 + ((e.倍率 ?? 1) - 1) * s.层数), 加值: (e.加值 ?? 0) * s.层数 }] : Array.from({ length: s.层数 }, () => e);
        if (e.类型 === '属性修正') return [{ ...e, 数值: e.计算方式 === '乘算' ? 1+(e.数值-1)*s.层数 : e.数值 * s.层数 }];
        return [{ ...e, 倍率: Math.max(0, 1 + ((e.倍率 ?? 1) - 1) * s.层数), 加值: (e.加值 ?? 0) * s.层数 }];
      });
      return [...s.效果, ...(形态效果(s)?.形态数值修正 ?? []), ...layers].filter(e => e.类型 === type).map(e => ({ ...markedEffect(u,e), _状态: s }));
    });
  }
  /** 四维加成：属性 += 自身这项四维（成形后的四维）× 比例，每条夹在上限内（常态数值不超过常态原值的一半，闪避、抵抗、穿透不超过 0.2）。返回各条的加值。 */
  _四维加成(u, 属性) {
    return this._常驻(u, '四维加成').filter(e => e.属性 === 属性).map(e => 四维加成值(u.四维?.[e.四维], e, u.常态数值?.[属性]));
  }
  /** 把一条四维加成按这个人眼下的四维折成等价的效果（AI 估价用）：常态数值那几项是加值的属性修正，比例项是同名的比例效果。 */
  _四维加成折算(u, e) {
    const n = 四维加成值(u.四维?.[e.四维], e, u.常态数值?.[e.属性]);
    return 比例项.includes(e.属性) ? { 类型: e.属性, 比例: n } : { 类型: '属性修正', 属性: e.属性, 计算方式: '加值', 数值: n, 叠加类别: '独立增益' };
  }
  /** 闪避、抵抗、穿透：身上这一类常驻效果的比例相加，再加四维加成。 */
  _比例加成(u, 项) {
    return this._常驻(u, 项).reduce((a, x) => a + (x.比例 ?? 0), 0) + this._四维加成(u, 项).reduce((a, n) => a + n, 0);
  }
  _数值(u) {
    const v = syncAliases({ ...u.常态数值 });
    // 四维加成化成独立增益的加值（不与别的增益争强）。
    const effects = [...this._常驻(u, '属性修正'), ...属性表.flatMap(k => this._四维加成(u, k).map(n => ({ 类型: '属性修正', 属性: k, 计算方式: '加值', 数值: n, 叠加类别: '独立增益' })))];
    if(u.fanStage>=2)effects.push({属性:v.攻击>=v.魔攻?'攻击':'魔攻',数值:.2,计算方式:'增加比例'})
    const stars=u.stageStars
    if(stars)effects.push({属性:'魔攻',数值:stars>=9?.5:stars>=6?.3:stars>=3?.2:.1,计算方式:'增加比例'})
    const tier=starTier(u)
    if(tier)for(const [属性,数值] of [['攻击',[0,.1,.2,.35,.5][tier]],['速度',tier*.05]])
      effects.push({属性,数值,计算方式:'增加比例',叠加类别:'独立增益'})
    if(u.tacticalGap)effects.push({属性:'防御',数值:-.15,计算方式:'增加比例'})
    if(u.leading&&actingAs(u,'char-oshi-kana'))effects.push({属性:'攻击',数值:.25,计算方式:'增加比例'},{属性:'速度',数值:.1,计算方式:'增加比例'})
    for (const k of mimickedStats.filter(k=>v[k]!==undefined||effects.some(e=>e.属性===k))) {
      const es = effects.filter(e => e.属性 === k), 常规 = es.filter(e => !e.叠加类别 || e.叠加类别 === '常规属性变化');
      const 比例 = 常规.filter(e => e.计算方式 !== '加值').map(e => e.计算方式 === '乘算' ? e.数值 - 1 : e.数值);
      const 加值 = 常规.filter(e => e.计算方式 === '加值').map(e => e.数值);
      const 求和 = xs => xs.reduce((sum,n)=>sum+n,0);
      let n = ((v[k]??0) + 求和(加值)) * Math.max(0, 1 + 求和(比例));
      for (const group of ['独立增益', '技能代价']) {
        const gs = es.filter(e => e.叠加类别 === group);
        n += gs.filter(e => e.计算方式 === '加值').reduce((a, e) => a + e.数值, 0);
        for (const e of gs.filter(e => e.计算方式 !== '加值')) n *= e.计算方式 === '乘算' ? e.数值 : Math.max(0, 1 + e.数值);
      }
      要求(Number.isFinite(n), '属性计算溢出'); v[k] = Math.max(0, n);
    }
    const tactical = this._w6aStatusModifiers(u);
    v.攻击 = (v.攻击 ?? 0) * tactical.attackMultiplier;
    v.防御 = (v.防御 ?? 0) * tactical.defenseMultiplier;
    v.抗性 = (v.抗性 ?? 0) * tactical.resistanceMultiplier;
    if(u.selfForm)for(const k of mimickedStats)v[k]=(v[k]||0)+(u.常态数值[k]||0)*ratio(u)
    if (u.akaneAnalysis?.active) for (const key of mimickedStats) v[key] = (v[key] ?? 0) + (u.akaneAnalysis.bonus[key] ?? 0);
    if(u.状态.some(a=>a.生效&&a.名称==='血沸'))v.攻击*=1.3
    if(u.状态.some(a=>a.生效&&a.名称==='专注护耳'))v.魔攻*=1.2
    if(u.pressure){v.攻击*=.85;v.魔攻*=.85}
    if(u.windDefense){v.防御*=1.15;v.抗性*=1.15}
    if(u.blindWind)v.命中*=.85
    this._sevenStats(u,v); this._saekanoStats(u,v); this._oregairuStats(u,v); this._arStats(u,v)
    Object.assign(v,criticalStats(u,v.命中))
    v.CRIT_RATE=v.暴击率;v.CRIT_DMG=v.暴击伤害
    return syncAliases(v);
  }
  _分析记录(u,t) {

    this._清理演绎(u,true);
    const stats=syncAliases({...t.常态数值});
    u.akaneAnalysis={role:t.档案ID,growth:Object.fromEntries(['memBreakout','everlasting','kanaGrowth','rubyGrowth','aquaGrowth','windPlus','windBond','windLove'].map(k=>[k,t[k]===true])),roleState:{plans:t.plans||0,leading:t.leading??false,chain:t.chain||0,realAttacks:t.realAttacks||0,kanaRange:t.kanaRange||4,kanaRangeRound:t.kanaRangeRound??-1,kanaSupport:t.kanaSupport||null,follow:复制(t.follow||null)},memBreakout:t.档案ID==='char-oshi-mem'&&t.memBreakout===true,targetId:t.出场称呼,targetName:t.显示名称||t.出场称呼,portraitId:t.立绘ID,stats:Object.fromEntries(mimickedStats.map(k=>[k,stats[k]??0])),skills:复制(t.技能),active:false,ratio:ratio(u),bonus:{}};
    if (!u.技能.some(s=>s.id===enactId)) { const s=规范技能(enactSkill(u)); u.技能.push(s); u.冷却[s.名称]=0; }
    this._事件({类型:'分析',行动者:u.出场称呼,目标:t.出场称呼});
  }
  _演绎生效(u,ctx) {
    const a=u.akaneAnalysis;
    if(a.active)return;
    if(u.selfForm){
      u.技能=u.技能.map(k=>k.id==='char-akane-solo-finale'?u.selfSkill:k)
      delete u.selfForm;delete u.selfSkill
    }
    restoreAct(u,a,this._场.轮次)
    a.ratio=ratio(u); a.bonus=Object.fromEntries(mimickedStats.map(k=>[k,a.stats[k]*a.ratio])); a.active=true; if(actingAs(u,'char-oshi-kana')){delete u.stageActed;delete u.stageSwitchRound;}u.memBreakout=a.memBreakout===true;if(actingAs(u,MI)){u.windPlus=a.growth?.windPlus===true;u.windBond=a.growth?.windBond===true;u.windLove=a.growth?.windLove===true;}if(actingAs(u,'char-oshi-aqua')){u.aquaGrowth=a.growth?.aquaGrowth===true;u.plans=Math.min(4,a.roleState?.plans??u.plans??0);}if(actingAs(u,'char-oshi-kana')){u.kanaGrowth=a.growth?.kanaGrowth===true;u.leading=a.roleState?.leading??false;u.chain=a.roleState?.chain||0;u.realAttacks=a.roleState?.realAttacks||0;u.kanaRange=a.roleState?.kanaRange||4;u.kanaRangeRound=a.roleState?.kanaRangeRound??-1;u.kanaSupport=a.roleState?.kanaSupport||null;u.follow=复制(a.roleState?.follow||{round:this._场.轮次,used:0,sources:[],extra:false});}this._风弧入场(u);
    // Mount passives first, then remaining skills (including currently available actives).
    for(const raw of [...a.skills].sort((x,y)=>Number(y.用途==='被动')-Number(x.用途==='被动'))) {
      if([analyzeId,enactId].includes(raw.id) || u.技能.some(s=>s.名称===raw.名称))continue;
      const s=规范技能({...raw,演绎来源:a.targetId});
      u.技能.push(s);
      const past=u.akaneSkillHistory?.[skillHistoryKey(s)];
      u.冷却[s.名称]=past?.cooldown??0;
      u._次数[s.名称]=past?.uses??0;
      if(past)delete u.akaneSkillHistory[skillHistoryKey(s)];
      if(s.用途==='被动')this._执行(s.效果,u,{...ctx,技能:s},[u]);
    }
    this._bandInit(u); this._saekanoInit(u)
    if(['char-kikuri','char-hitori','char-nijika'].includes(a.role)){
      const strike=a.skills.find(s=>s.名称==='普通武器攻击')
      if(strike)u.技能=u.技能.map(s=>{
        if(s.名称!=='普通武器攻击')return s
        a.originalStrike=s
        return 规范技能({...strike,演绎来源:a.targetId})
      })
    }
    this._事件({类型:'演绎',行动者:u.出场称呼,目标:a.targetId,继承比例:a.ratio});
  }
  _清理演绎(u,all=false) {
    if(!u.akaneAnalysis)return
    if(u.akaneAnalysis.active&&[FR,MI].includes(u.akaneAnalysis.role)){
      if(u.followMove?.slides)delete u.followMove
      for(const v of this._场.单位)v._护盾=v._护盾.filter(sh=>sh.windSource!==u.出场称呼)
      for(const k of actorFields[u.akaneAnalysis.role])delete u[k]
    }
    if(u.akaneAnalysis.originalStrike)u.技能=u.技能.map(s=>s.名称==="普通武器攻击"?u.akaneAnalysis.originalStrike:s)
    this._bandClear(u); this._saekanoClear(u); this._oregairuClear(u); this._exp31Clear(u)
    saveAct(u);delete u.memBreakout;delete u.memLedger;
    const skills=u.技能.filter(s=>s.演绎来源);
    for(const s of skills)(u.akaneSkillHistory??={})[skillHistoryKey(s)]={cooldown:u.冷却[s.名称]??0,uses:u._次数[s.名称]??0,period:s.次数限制?.统计周期??null};
    for(const v of this._场.单位)for(const s of [...v.状态])if(s.演绎施术者===u.出场称呼)this._解除(v,s);
    u.技能=u.技能.filter(s=>!s.演绎来源&&(!all||s.id!==enactId));
    for(const s of skills){delete u.冷却[s.名称];delete u._次数[s.名称];delete u._AI次数[s.名称];}
    if(all){delete u.冷却.演绎;delete u._次数.演绎;}
    if(this._场.结束)delete u.akaneSkillHistory;
    delete u.akaneAnalysis; this._夹资源(u);
  }
  _演绎段数(effects,u,ctx,defaults,out={}) {
    for(const e of effects) {
      const targets=this._对象(e.作用对象,u,ctx,defaults,null,e.记录名称??e.单位名称,e.范围).filter(t=>!ctx.闪避者?.includes(t.出场称呼));
      if(e.类型==='造成伤害')for(const t of targets)out[t.出场称呼]=(out[t.出场称呼]??0)+(e.段数??1);
      // Do not reserve segments of a conditional effect before its branch is
      // evaluated: earlier hits and triggers may change the condition.
    }
    return out;
  }
  _夹资源(u) { const v = this._数值(u); for (const k of ['生命', '魔力', '专注值']) u.当前资源[k] = Math.min(u.当前资源[k], v[`最大${k}`]); }

  获取战术库存() { return 复制(this._tacticalInventory ?? {}); }
  设置战术库存(inventory) { this._tacticalInventory = inventory && typeof inventory === 'object' ? inventory : {}; return this.获取战术库存(); }
  _w6aStatusModifiers(unit) {
    const out = { accuracyMultiplier: 1, rangedRangeDelta: 0, minimumRangedRange: 1, movementDelta: 0,
      fireDamageMultiplier: 1, flightDisabled: false, incomingDamageMultiplier: 1,
      waterElectricChainDamageMultiplier: 1, attackMultiplier: 1, defenseMultiplier: 1, resistanceMultiplier: 1 };
    const multiply = ['accuracyMultiplier', 'fireDamageMultiplier', 'incomingDamageMultiplier',
      'waterElectricChainDamageMultiplier', 'attackMultiplier', 'defenseMultiplier'];
    const statuses = [...(unit?.状态 ?? []), ...(this._场?.环境状态 ?? [])];
    for (const status of statuses) {
      if (!status.生效 || !status.w6aStatusId) continue;
      const effects = this._tacticalStatusDefinitions?.[status.w6aStatusId]?.effects ?? {};
      for (const key of multiply) if (Number.isFinite(effects[key])) out[key] *= effects[key];
      for (const key of ['rangedRangeDelta', 'movementDelta']) if (Number.isFinite(effects[key])) out[key] += effects[key];
      if (Number.isFinite(effects.minimumRangedRange)) out.minimumRangedRange = Math.max(out.minimumRangedRange, effects.minimumRangedRange);
      if (effects.flightDisabled === true) out.flightDisabled = true;
      if (status.w6aStatusId === 'exposed') out.resistanceMultiplier *= 0.9;
    }
    return out;
  }
  _w6aAuraTraits(source, enemy) {
    if (!source || !enemy || source.阵营 === enemy.阵营) return [];
    const suppressed = new Set();
    for (const status of source.状态 ?? []) {
      if (!status.生效 || status.w6aStatusId !== 'silenced-sense') continue;
      const effects = this._tacticalStatusDefinitions?.['silenced-sense']?.effects ?? {};
      const radius = Number(effects.auraRange) || 0;
      if (radius > 0 && 单位距(source, enemy) <= radius) {
        for (const trait of effects.suppressesEnemyTraits ?? []) suppressed.add(trait);
      }
    }
    const enemyTraits = new Set([...(enemy.tags ?? []), ...(enemy.标签 ?? []), ...(enemy.档案标签 ?? []), ...(enemy.属性标签 ?? [])].map(String));
    return [...suppressed].filter(trait => enemyTraits.has(trait));
  }
  getAuraSuppressedEnemyTraits(sourceName, enemyName) {
    const source = typeof sourceName === 'string' ? this._场.单位.find(unit => w6aUnitIdentity(unit).includes(sourceName)) : sourceName;
    const enemy = typeof enemyName === 'string' ? this._场.单位.find(unit => w6aUnitIdentity(unit).includes(enemyName)) : enemyName;
    return this._w6aAuraTraits(source, enemy);
  }
  _refreshW6AAuraSuppression() {
    for (const unit of this._场.单位) {
      unit.飞行禁用 = this._w6aStatusModifiers(unit).flightDisabled;
      unit.flyingDisabled = unit.飞行禁用;
    }
    for (const enemy of this._场.单位.filter(unit => unit.阵营 === '敌方')) {
      const suppressed = this._场.单位.filter(unit => unit.阵营 === '己方' && 存活(unit))
        .flatMap(source => this._w6aAuraTraits(source, enemy));
      enemy.被压制特性 = [...new Set(suppressed)];
      enemy.先手隐匿受抑 = enemy.被压制特性.some(tag => ['echo', 'ambush'].includes(tag));
    }
  }
  _queueW6AInitialStatuses(specs = []) {
    if (this._场.initialStatusesApplied) return;
    const units = this._场.单位;
    const findTarget = spec => {
      const identity = spec.targetUnitId ?? spec.targetId ?? spec.target;
      if (identity) return units.find(unit => w6aUnitIdentity(unit).includes(String(identity))) ?? null;
      if (spec.targetSelector === 'first_enemy') return units.find(unit => unit.阵营 === '敌方') ?? null;
      if (spec.targetSelector === 'first_elite_or_boss') return units.find(unit => unit.阵营 === '敌方' &&
        (['精英', '首领'].includes(unit.等阶) || ['boss', 'elite'].includes(unit.档案类型))) ?? units.find(unit => unit.阵营 === '敌方') ?? null;
      return null;
    };
    for (const spec of specs) {
      if (!spec?.statusId) continue;
      const definition = w6aStatusDefinition(spec.statusId, spec.durationRounds ?? 1,
        this._tacticalStatusDefinitions, this._mentalStatusDefinitions);
      const environmentTarget = ['environment', '环境', '全场'].includes(spec.targetType ?? spec.targetSelector ?? spec.target);
      if (environmentTarget) {
        this._场.环境状态.push({ ...复制(definition), 施加者: null, 剩余回合: definition.持续回合,
          层数: 1, 生效: true, 记录值: {}, _次数: {} });
        this._场.stateChanges.push({ type: 'environment_status_applied', statusId: spec.statusId,
          durationRounds: definition.持续回合, source: spec.source ?? 'battle-initial' });
        this._事件({ 类型: '环境状态施加', 状态名称: definition.名称, 状态ID: spec.statusId });
        continue;
      }
      const target = findTarget(spec);
      if (!target) continue;
      target.初始状态.push(definition);
      this._场.stateChanges.push({ type: 'initial_status_queued', targetId: target.档案ID ?? target.出场称呼,
        statusId: spec.statusId, durationRounds: definition.持续回合, source: spec.source ?? 'battle-initial' });
    }
    this._场.initialStatusesApplied = true;
    this._refreshW6AAuraSuppression();
  }
  _w6aTickEnvironmentStatuses() {
    const f = this._场;
    const kept = [];
    for (const status of f.环境状态 ?? []) {
      if (status.计时节点 === '整轮结束' && status.剩余回合 !== null && status.剩余回合 !== undefined) {
        status.剩余回合 -= 1;
        if (status.剩余回合 <= 0) {
          f.stateChanges.push({ type: 'environment_status_expired', statusId: status.w6aStatusId ?? status.名称 });
          this._事件({ 类型: '环境状态结束', 状态名称: status.名称, 状态ID: status.w6aStatusId ?? null });
          continue;
        }
      }
      kept.push(status);
    }
    f.环境状态 = kept;
  }
  _使用道具(action = {}) {
    const actionId = action.actionId ?? action.action_id;
    文本(actionId, 'useItem actionId');
    if (action.combatId && String(action.combatId) !== String(this._场.combatId)) 要求(false, '道具动作属于另一场战斗');
    const actorIdentity = action.actorId ?? action.actor_id ?? action.行动者;
    const actorRecord = this._场.单位.find(unit => w6aUnitIdentity(unit).includes(String(actorIdentity)));
    要求(actorRecord, `找不到道具使用者：${actorIdentity}`);
    const actor = this._行动者(actorRecord.出场称呼);
    const itemId = action.itemId ?? action.item_id;
    const item = this._tacticalItemDefinitions?.[itemId];
    要求(item && item.type === 'consumable' && item.combatUse === true, '道具不是可在战斗中使用的消耗品');
    要求(Number.isSafeInteger(item.apCost) && item.apCost >= 0 && Number.isFinite(item.range) && item.range >= 0, '道具 AP/射程配置无效');
    要求(actor.当前行动点 >= item.apCost, '行动点不足，无法使用该道具');
    const quantityBefore = w6aInventoryQuantity(this._tacticalInventory, itemId);
    要求(Number.isInteger(quantityBefore) && quantityBefore >= 1, `库存中没有可用道具：${itemId}`);
    const targetType = item.targetType;
    const environmentTarget = targetType === 'environment';
    let target = actor;
    if (targetType !== 'self' && !environmentTarget) {
      const targetIdentity = action.targetId ?? action.target_id ?? action.目标;
      target = this._场.单位.find(unit => w6aUnitIdentity(unit).includes(String(targetIdentity))) ?? null;
    }
    要求(target && 存活(target), '目标不存在或已失去战斗能力');
    if (targetType === 'enemy_unit') 要求(target.阵营 !== actor.阵营, '该道具必须选择敌方单位');
    else if (targetType === 'ally_unit') 要求(target.阵营 === actor.阵营 && target !== actor, '该道具必须选择另一名己方单位');
    else if (targetType === 'self') 要求(!action.targetId || String(action.targetId) === actor.出场称呼 || String(action.targetId) === String(actor.档案ID), '自身道具不能指定其他目标');
    else if (environmentTarget) 要求(item.cleansesEnvironmentStatuses || item.appliesEnvironmentStatus || item.appliesStatus, '环境道具必须声明环境状态效果');
    else 要求(false, `不支持的道具目标类型：${targetType}`);
    if (!environmentTarget) 要求(单位距(actor, target) <= item.range, '目标超出道具射程');
    const statusId = item.appliesEnvironmentStatus ?? item.appliesStatus ?? item.applies_status;
    if (statusId) {
      if (!environmentTarget) {
        const immunities = [...(target.statusImmunities ?? []), ...(target.状态免疫 ?? [])].map(String);
        要求(!immunities.includes(String(statusId)) && !immunities.includes(W6A_STATUS_NAMES[statusId]), '目标免疫该状态');
      }
      要求(!!(this._mentalStatusDefinitions?.[statusId] || Object.hasOwn(W6A_STATUS_NAMES, statusId) || statusId === 'exposed'),
        `道具引用了未定义状态：${statusId}`);
    }
    const beforeAp = actor.当前行动点;
    const ctx = { 目标: [target], 攻击者: actor, 来源类别: '状态追加', 技能序号: this._场.技能序号 };
    actor.当前行动点 -= item.apCost;
    const cleanseRaw = item.cleansesStatuses ?? item.removesStatuses ?? item.dispelStatuses ?? [];
    const cleanseIds = (Array.isArray(cleanseRaw) ? cleanseRaw : [cleanseRaw]).filter(Boolean).map(String);
    const stateChanges = [];
    if (cleanseIds.length) {
      for (const status of [...(target.状态 ?? [])]) {
        if (cleanseIds.includes(status.w6aStatusId) || cleanseIds.includes(status.名称)) {
          this._解除(target, status, ctx);
          stateChanges.push({ type: 'status_cleansed_by_item', targetId: target.出场称呼,
            statusId: status.w6aStatusId ?? status.名称, sourceItemId: itemId });
        }
      }
    }
    const environmentCleanseRaw = item.cleansesEnvironmentStatuses ?? [];
    const environmentCleanseIds = (Array.isArray(environmentCleanseRaw) ? environmentCleanseRaw : [environmentCleanseRaw]).filter(Boolean).map(String);
    if (environmentCleanseIds.length) {
      const before = this._场.环境状态 ?? [];
      this._场.环境状态 = before.filter(status => !environmentCleanseIds.includes(status?.id ?? status?.statusId ?? status?.名称));
      for (const status of before.filter(status => !this._场.环境状态.includes(status))) {
        stateChanges.push({ type: 'environment_status_cleansed_by_item', statusId: status?.id ?? status?.statusId ?? status?.名称, sourceItemId: itemId });
      }
    }
    if (statusId) {
      const defaultDuration = this._tacticalStatusDefinitions?.[statusId]?.defaultDurationRounds ?? 1;
      const definition = w6aStatusDefinition(statusId, item.durationRounds ?? defaultDuration,
        this._tacticalStatusDefinitions, this._mentalStatusDefinitions);
      if (environmentTarget) {
        this._场.环境状态.push({ ...复制(definition), 施加者: actor.出场称呼, 剩余回合: definition.持续回合,
          层数: 1, 生效: true, 记录值: {}, _次数: {} });
        stateChanges.push({ type: 'environment_status_applied_by_item', targetId: 'environment', statusId,
          durationRounds: definition.持续回合, sourceItemId: itemId });
      } else {
        this._施加状态(target, definition, actor, ctx);
        stateChanges.push({ type: 'status_applied_by_item', targetId: target.出场称呼, statusId,
          durationRounds: definition.持续回合, sourceItemId: itemId });
      }
      this._refreshW6AAuraSuppression();
    }
    const quantityRemaining = w6aConsumeInventory(this._tacticalInventory, itemId);
    this._场.processedItemActionIds.push(actionId);
    const targetName = environmentTarget ? 'environment' : target.出场称呼;
    const receipt = { actionId, actorId: actor.出场称呼, targetId: targetName, itemId,
      apCost: item.apCost, apBefore: beforeAp, apAfter: actor.当前行动点,
      quantityConsumed: 1, quantityBefore, quantityRemaining, statusId: statusId ?? null,
      stateChanges, round: this._场.轮次 };
    this._场.itemUses.push(receipt);
    this._场.stateChanges.push(...stateChanges);
    this._事件({ 类型: '道具使用', 行动者: actor.出场称呼, 目标: targetName,
      道具ID: itemId, 道具名称: item.name ?? itemId, AP消耗: item.apCost,
      数量剩余: quantityRemaining, 状态ID: statusId ?? null });
  }
  useItem(action = {}) {
    const actionId = action.actionId ?? action.action_id;
    if (typeof actionId === 'string' && this._场.processedItemActionIds?.includes(actionId)) {
      return { 成功: true, 重复: true, 错误: '', 事件: [], 状态: this.获取状态() };
    }
    return this._事务(() => this._使用道具(action));
  }
  使用道具(action = {}) { return this.useItem(action); }

  获取状态() {
    const f = this._场;
    return 复制({ pillars:f.pillars,beatLines:f.beatLines,roseMarks:f.roseMarks||[],...this._arSnapshot(),...this._盛宴快照(), ...(f.testOnly?{testOnly:true}:{}), 战斗名称: f.战斗名称, combatId: f.combatId ?? f.战斗名称,
      preBattleMitigationReceipt: f.preBattleMitigationReceipt ?? null, preBattleMitigation: f.preBattleMitigation ?? [],
      processedItemActionIds: f.processedItemActionIds ?? [], itemUses: f.itemUses ?? [],
      stateChanges: f.stateChanges ?? [], initialStatusesApplied: f.initialStatusesApplied === true,
      环境状态: f.环境状态 ?? [], 地图: f.地图, 叙事模式: f.叙事模式, 阶段: f.阶段, 等待正文: f.等待正文, 轮次: f.轮次, 当前行动者: f.当前行动者, 随机种子: f.随机种子 ?? null, 精神判定值: f.精神判定值 ?? null, 精神抽选值: f.精神抽选值 ?? null, 行动顺序: [...f.顺序], 单位: f.单位.map(u => {
      const { _护盾, _记录, _次数, _回合, _AI次数, _AI步数, ...v } = u;
      return { ...v, ...(actingAs(u,'char-hitori')?{aloneCell:this._alone(u)}:{}), 拆解增伤:Math.min(3,badCount(u))*10, 失衡上限: 失衡上限(u), 当前数值: this._数值(u), 护盾: _护盾.reduce((n, s) => n + s.数值, 0), 护盾列表: _护盾.map(({ _状态, _持有者, ...s }) => ({ ...s, 来源状态: _状态, 状态持有者: _持有者 })), 单位记录: _记录, 技能已用次数: _次数, 回合次数: _回合, AI技能已用次数: _AI次数, AI动作次数: _AI步数, 记录数值: { ..._记录, ...Object.assign({}, ...u.状态.map(s => s.记录值)) }, 状态: u.状态.map(s => { const { _次数, _技能序号, _施加回合, _末尾刷新, ...t } = s; return { ...t, 生效效果:s.效果.map(e=>markedEffect(u,e)), 触发已用次数: s.触发规则.map((_, i) => _次数[i] ?? 0), 施加技能序号: _技能序号, 施加回合序号: _施加回合, 末尾刷新标记: _末尾刷新 ?? null }; }) };
    }), 结束: f.结束, 结果: f.结果, 事件: f.事件 });
  }
  导出接续() {
    const f = this._场;
    return 复制({ ...this.获取状态(), 装载用途: '接续', 行动序位: f.索引, 技能序号: f.技能序号, 回合序号: f.回合序号, 已结算轮次: f.已结算轮次, 本轮事件起点: f.轮起, 最近本轮回报: f.最近回报, 接管操作: f.接管操作 });
  }
  _载入接续(raw) {
    const x = 复制(raw);
    要求(x?.装载用途 === '接续', '接续必须声明装载用途：接续');
    文本(x.战斗名称, '战斗名称'); 枚举(x.阶段, 阶段表, '阶段');
    x.地图 = x.地图 ?? { ...默认地图 }; 要求(合法地图(x.地图), '艾恩葛朗特战场固定8×8；旧尺寸快照请保留并重新开战'); this._图 = { 列: x.地图.列, 行: x.地图.行 };
    要求(typeof x.等待正文 === 'boolean' && typeof x.结束 === 'boolean', '接续缺少等待正文或结束布尔值');
    枚举(x.结果, ['进行中', '己方胜利', '己方失败', '己方撤离', '停战'], '战斗结果');
    for (const k of ['轮次', '技能序号', '回合序号', '已结算轮次', '本轮事件起点']) 数字(x[k], k, k === '轮次' ? 1 : 0, true);
    数字(x.行动序位, '行动序位', -1, true);
    for (const k of ['行动顺序', '事件', '接管操作', '单位']) 数组(x[k], k);
    要求(x.单位.length > 0 && x.本轮事件起点 <= x.事件.length, '接续单位或事件起点无效');
    const counts = (v, label) => {
      要求(v && typeof v === 'object' && !Array.isArray(v), `接续缺少${label}`);
      for (const n of Object.values(v)) 数字(n, label, 0, true);
      return v;
    };
    const records = v => {
      要求(v && typeof v === 'object' && !Array.isArray(v), '接续缺少记录值');
      for (const n of Object.values(v)) 要求(n === null || typeof n === 'string' || Number.isFinite(n), '记录值必须是有限数字、称呼或null');
      return v;
    };
    const names = new Set();
    const units = x.单位.map(v => {
      文本(v.出场称呼, '出场称呼'); 要求(!names.has(v.出场称呼), '接续出场称呼重复'); names.add(v.出场称呼);
      枚举(v.阵营, ['己方', '敌方'], '阵营'); 要求([undefined, 1, 2].includes(v.体型), '体型只能为1或2'); this._校验格(v.位置, 体型(v), x.地图);
      要求(v.常态数值 && v.当前资源, '接续缺少常态数值或当前资源');
      for (const k of 属性表) 数字(v.常态数值[k], k, k === '最大生命' ? 1 : 0);
      for (const k of ['生命', '魔力', '专注值']) 数字(v.当前资源[k], `当前${k}`);
      数字(v.当前行动点, '当前行动点'); 数字(v.失衡值, '失衡值');
      数字(v.回合次数, '回合次数', 0, true); 数字(v.AI动作次数, 'AI动作次数', 0, true);
      if (v.撞击轮次 !== undefined) 数字(v.撞击轮次, '撞击轮次', 0, true);
      if (v.面向 !== undefined) 枚举(v.面向, Object.keys(朝向表), '面向');
      if (v.形态名称 !== undefined) 文本(v.形态名称, '接续形态名称');
      const old = this._场?.单位.find(u => u.出场称呼 === v.出场称呼);
      const 操控 = v.操控 ?? old?.操控 ?? '否', 指令 = v.指令 ?? old?.指令 ?? '均衡';
      枚举(操控, ['是', '否'], '操控'); 枚举(指令, 指令表, '指令');
      要求(v.阵营 === '己方' || 操控 === '否', '敌方不能开启操控');
      数组(v.技能, '技能'); const skills = v.技能.map(s => 规范技能(s));
      要求(new Set(skills.map(s => s.名称)).size === skills.length, '接续技能名称重复');
      counts(v.冷却, '冷却'); for (const s of skills) 要求(Object.hasOwn(v.冷却, s.名称), `接续缺少${s.名称}的冷却`);
      数组(v.状态, '状态'); 要求(new Set(v.状态.map(s => s.名称)).size === v.状态.length, '接续状态名称重复');
      const states = v.状态.map(raw => {
        const { 触发已用次数, 施加技能序号, 施加回合序号, 末尾刷新标记, ...rest } = raw;
        const s = 规范状态(rest);delete s.生效效果;s.instanceId??=x.combatId+'#legacy/'+v.出场称呼+'/'+s.名称;
        要求(typeof s.生效 === 'boolean', '接续状态缺少生效');
        要求(s.持续回合 === null ? s.剩余回合 === null : Number.isInteger(s.剩余回合) && s.剩余回合 > 0, '接续状态剩余回合无效');
        数字(s.层数, '层数', 1, true); 要求(s.层数 <= (s.最大层数 ?? 1), '状态层数超过上限');
        // 来源用途与得到序号是后来加的，旧存档没有：驱散按名字兜底认领域和被动，先后按施加技能序号排。
        if (s.来源用途 != null) 枚举(s.来源用途, 用途表, '状态来源用途');
        if (s.得到序号 !== undefined) 数字(s.得到序号, '得到序号', 0, true);
        if (s.施加者 === null) 要求(s.来源 === '正文', '无施加者的状态必须来源于正文');
        else 文本(s.施加者, '状态施加者');
        records(s.记录值);
        数组(触发已用次数, '触发已用次数'); 要求(触发已用次数.length === s.触发规则.length, '接续触发次数与规则数量不符');
        触发已用次数.forEach(n => 数字(n, '触发已用次数', 0, true));
        数字(施加技能序号, '施加技能序号', 0, true); 数字(施加回合序号, '施加回合序号', 0, true);
        要求(末尾刷新标记 === null || typeof 末尾刷新标记 === 'string', '接续缺少末尾刷新标记');
        return { ...s, _次数: Object.fromEntries(触发已用次数.map((n, i) => [i, n])), _技能序号: 施加技能序号, _施加回合: 施加回合序号, ...(末尾刷新标记 === null ? {} : { _末尾刷新: 末尾刷新标记 }) };
      });
      const granted = new Set();
      要求(states.filter(形态效果).length <= 1, '接续同一单位只能有一个形态状态');
      for (const s of states) {
        for (const skill of 开放列表(s)) {
          要求(typeof skill === 'object', '接续状态的开放技能必须保存完整定义');
          要求(!granted.has(skill.名称), `接续开放技能同名冲突：${skill.名称}`); granted.add(skill.名称);
          const held = skills.find(x => x.名称 === skill.名称);
          要求(s.生效 ? held && JSON.stringify(held) === JSON.stringify(skill) : !held, `接续开放技能与状态生效不一致：${skill.名称}`);
        }
        if (形态效果(s) && s.生效) {
          要求(s.原形态名称 === null || typeof s.原形态名称 === 'string' && s.原形态名称.trim(), '接续形态状态缺少原形态名称');
          要求(v.形态名称 === 形态效果(s).形态名称, '接续当前形态与状态不一致');
        }
      }
      数组(v.护盾列表, '护盾列表');
      const shields = v.护盾列表.map(({ 来源状态, 状态持有者, ...sh }) => {
        if(sh.stageKey&&来源状态===undefined&&状态持有者===undefined){来源状态=null;状态持有者=null}
        数字(sh.数值, '护盾数值'); 数字(sh.技能序号, '护盾技能序号', 0, true);
        枚举(sh.承伤类型, ['物理', '魔法', '真实', '全部'], '护盾承伤类型'); 数组(sh.结束条件, '护盾结束条件'); 校验结束(sh.结束条件);
        要求(来源状态 === null && 状态持有者 === null || typeof 来源状态 === 'string' && typeof 状态持有者 === 'string', '接续护盾缺少来源状态或状态持有者');
        return { ...sh, _状态: 来源状态, _持有者: 状态持有者 };
      });
      const { 当前数值, 拆解增伤, 护盾, 护盾列表, 记录数值, 单位记录, 技能已用次数, 回合次数, AI技能已用次数, AI动作次数, ...rest } = v;
      const u = { ...rest, 操控, 指令, 技能: skills, 状态: states, _护盾: shields, _记录: records(单位记录), _次数: counts(技能已用次数, '技能已用次数'), _回合: 回合次数, _AI次数: counts(AI技能已用次数, 'AI技能已用次数'), _AI步数: AI动作次数 };
      if(u.akaneAnalysis){
        const a=u.akaneAnalysis;
        要求(isAkane(u)&&!x.结束&&typeof a.active==='boolean'&&typeof a.targetId==='string'&&a.targetId!==u.出场称呼,'接续分析对象无效');
        要求(x.单位.some(t=>t.出场称呼===a.targetId&&t.阵营===u.阵营),'接续分析目标不存在或阵营不符');
        要求(Number.isFinite(a.ratio)&&a.ratio>=.5&&a.ratio<=1,'接续继承比例无效');
        数组(a.skills,'分析技能快照');a.skills=a.skills.map(s=>规范技能(s));
        for(const k of mimickedStats){数字(a.stats[k],'分析属性');if(a.active){数字(a.bonus[k],'继承属性');要求(Math.abs(a.bonus[k]-a.stats[k]*a.ratio)<1e-7,'接续继承属性不符');}}
        要求(skills.some(s=>s.id===enactId)&&skills.filter(s=>s.演绎来源).every(s=>a.active&&(s.演绎来源===a.targetId||s.dualBorrow&&x.单位.some(v=>v.出场称呼===s.演绎来源&&v.阵营===u.阵营))),'接续演绎技能不符');
      }else 要求(!skills.some(s=>s.演绎来源||s.id===enactId),'接续存在孤立演绎技能');
      const stats = this._数值(u);
      for (const k of ['生命', '魔力', '专注值']) 要求(u.当前资源[k] <= stats[`最大${k}`], `接续当前${k}超过当前上限`);
      return u;
    });
    for (const u of units) {
      for (const s of u.状态) 要求(s.施加者 === null || names.has(s.施加者), '接续状态施加者不存在');
      for (const sh of u._护盾) if (sh._状态 !== null) 要求(units.find(v => v.出场称呼 === sh._持有者)?.状态.some(s => s.名称 === sh._状态), '接续护盾的来源状态不存在');
      if (存活(u)) for (const v of units.filter(存活)) 要求(u.阵营 === v.阵营 || !重叠(u, v), '敌我单位不能处于同一格');
    }
    要求(new Set(x.行动顺序).size === x.行动顺序.length && x.行动顺序.every(n => names.has(n)), '接续行动顺序重复或称呼不存在');
    // 当轮召出的召唤兽下一轮才排进出手顺序，不算遗漏
    if (!x.结束) 要求(units.filter(存活).every(u => x.行动顺序.includes(u.出场称呼) || u.召唤兽 === '是'), '接续行动顺序遗漏存活单位');
    要求(x.行动序位 <= x.行动顺序.length, '接续行动序位越界');
    if (['行动中', '行动结束前', '行动开始前'].includes(x.阶段)) 要求(names.has(x.当前行动者) && x.行动顺序[x.行动序位] === x.当前行动者, '接续当前行动者与序位不符');
    else 要求(x.当前行动者 === null || names.has(x.当前行动者), '接续当前行动者不存在');
    要求(x.结束 === ['战斗结束前', '战斗结束'].includes(x.阶段), '接续结束标记与阶段不符');
    要求(x.结束 ? x.结果 !== '进行中' : x.结果 === '进行中', '接续结果与结束标记不符');
    this._场 = { pillars:x.pillars??[],beatLines:x.beatLines??[],roseMarks:x.roseMarks??[],...this._arLoad(x),...(x.testOnly===true?{testOnly:true}:{}), 战斗名称: x.战斗名称, combatId: x.combatId ?? x.战斗名称,
      preBattleMitigationReceipt: x.preBattleMitigationReceipt ?? null, preBattleMitigation: x.preBattleMitigation ?? [],
      processedItemActionIds: x.processedItemActionIds ?? [], itemUses: x.itemUses ?? [], stateChanges: x.stateChanges ?? [],
      initialStatusesApplied: x.initialStatusesApplied === true, 环境状态: x.环境状态 ?? [],
      地图: x.地图, 叙事模式: 规范模式(x.叙事模式), 阶段: x.阶段, 等待正文: x.等待正文, 轮次: x.轮次,
      当前行动者: x.当前行动者, 单位: units, 结束: x.结束, 结果: x.结果, 事件: x.事件, 顺序: x.行动顺序,
      索引: x.行动序位, 技能序号: x.技能序号, 回合序号: x.回合序号, 已结算轮次: x.已结算轮次,
      轮起: x.本轮事件起点, 最近回报: x.最近本轮回报 ?? null, 接管操作: x.接管操作,
      随机种子: x.随机种子 ?? null, 精神判定值: x.精神判定值 ?? null, 精神抽选值: x.精神抽选值 ?? null };
    this._恢复盛宴(x);
  }
  接续(快照) {
    const backup = this._场, map = this._图;
    try { this._载入接续(快照); return { 成功: true, 错误: '', 事件: [], 状态: this.获取状态() }; }
    catch (e) { this._场 = backup; this._图 = map; return { 成功: false, 错误: `接续失败：${e.message}`, 事件: [], 状态: this.获取状态() }; }
  }
  _精神回报() {
    const units = this._场.单位;
    return {
      精神判定: units.filter(u => u.mental_check_result).map(u => ({ 出场称呼: u.出场称呼, 档案ID: u.档案ID ?? null, ...u.mental_check_result, mental_check_used: u.mental_check_used === true })),
      精神创伤: units.flatMap(u => (u.精神创伤 || []).map(t => ({ 出场称呼: u.出场称呼, 档案ID: u.档案ID ?? null, ...t })))
    };
  }
  导出回报(类型 = '本轮结算') {
    枚举(类型, ['玩家行动', '本轮结算', '整场结算'], '回报类型');
    if (类型 === '玩家行动') return 复制({ 回报类型: 类型, 操作: this._场.接管操作, ...this._精神回报(),
      战前对策: this._场.preBattleMitigation ?? [], 道具使用: this._场.itemUses ?? [], 战术状态变化: this._场.stateChanges ?? [], 濒死: this._场.单位.filter(u => 濒死(u)).map(u => u.出场称呼), 永久死亡: this._场.单位.filter(u => u.永久死亡 || u.permanentDeath).map(u => u.出场称呼) });
    if (类型 === '整场结算') {
      const f = this._场, summary = new Map();
      for (const e of f.事件) if (e.类型 === '技能') {
        const key = JSON.stringify([e.行动者, e.技能名称]);
        if (!summary.has(key)) summary.set(key, { 行动者: e.行动者, 技能名称: e.技能名称, 次数: 0 });
        summary.get(key).次数++;
      }
      // 谁把谁身上的哪几个增益驱散了（侵蚀属性剥掉的也算），正文据此写增益被拆掉。
      const 驱散 = new Map();
      for (const e of f.事件) if (e.类型 === '驱散' || e.类型 === '侵蚀驱散') {
        const key = JSON.stringify([e.行动者 ?? null, e.目标]);
        if (!驱散.has(key)) 驱散.set(key, { 行动者: e.行动者 ?? null, 目标: e.目标, 增益: [] });
        驱散.get(key).增益.push(e.状态名称);
      }
      // 谁闪开了谁的哪一招、几次，正文据此写身法。
      const 闪避 = new Map();
      for (const e of f.事件) if (e.类型 === '闪避') {
        const key = JSON.stringify([e.目标, e.行动者, e.技能名称]);
        if (!闪避.has(key)) 闪避.set(key, { 闪避者: e.目标, 出手者: e.行动者, 技能名称: e.技能名称, 次数: 0 });
        闪避.get(key).次数++;
      }
      // 多条命的首领倒下又站起来：第几条命、换成了什么，正文据此写复活与换招。
      const 复活 = f.事件.filter(e => e.类型 === '复活').map(e => ({ 目标: e.目标, 名称: e.名称, 第几条命: e.第几条命, 剩余: e.剩余, 说明: e.说明 }));
      const downed = f.单位.filter(u => u.阵营 === '己方' && 濒死(u)).map(u => u.出场称呼), permanentlyDead = f.单位.filter(u => u.永久死亡 || u.permanentDeath).map(u => u.出场称呼); return 复制({ 回报类型: 类型, 技能摘要: [...summary.values()], ...this._精神回报(),
        战前对策: f.preBattleMitigation ?? [], 道具使用: f.itemUses ?? [], 战术状态变化: f.stateChanges ?? [],
        ...(复活.length ? { 复活 } : {}), ...(驱散.size ? { 驱散: [...驱散.values()] } : {}), ...(闪避.size ? { 闪避: [...闪避.values()] } : {}), 濒死: downed, 永久死亡: permanentlyDead, 己方血量: f.单位.filter(u => u.阵营 === '己方').map(u => ({ 出场称呼: u.出场称呼, 生命: u.当前资源.生命, 最大生命: this._数值(u).最大生命, 状态: 濒死(u) ? '濒死' : (u.永久死亡 ? '永久死亡' : '正常') })), 敌方结果: f.单位.filter(u => u.阵营 === '敌方').map(u => ({ 出场称呼: u.出场称呼, 结果: u.永久死亡 || u.permanentDeath ? '永久死亡' : 濒死(u) ? '濒死' : 存活(u) ? '仍可战斗' : '退场' })), 战斗结果: f.结果 });
    }
    const f = this._场, recent = 类型 === '本轮结算' && f.事件.length === f.轮起 ? f.最近回报 : null;
    const 最终状态 = recent?.最终状态 ?? this.获取状态();
    return 复制({
      战斗名称: f.战斗名称, 回报类型: 类型,
      ...this._精神回报(),
      战前对策: f.preBattleMitigation ?? [], 道具使用: f.itemUses ?? [], 战术状态变化: f.stateChanges ?? [],
      已结算轮次: recent?.已结算轮次 ?? f.已结算轮次,
      事件: recent?.事件 ?? (类型 === '本轮结算' ? f.事件.slice(f.轮起) : f.事件),
      最终状态, 战斗结果: 最终状态.结果,
      濒死: f.单位.filter(u => 濒死(u)).map(u => u.出场称呼),
      永久死亡: f.单位.filter(u => u.永久死亡 || u.permanentDeath).map(u => u.出场称呼),
      己方血量: f.单位.filter(u => u.阵营 === '己方').map(u => ({ 出场称呼: u.出场称呼, 生命: u.当前资源.生命, 最大生命: this._数值(u).最大生命, 状态: 濒死(u) ? '濒死' : (u.永久死亡 ? '永久死亡' : '正常') })),
      敌方结果: f.单位.filter(u => u.阵营 === '敌方').map(u => ({ 出场称呼: u.出场称呼, 结果: u.永久死亡 || u.permanentDeath ? '永久死亡' : 濒死(u) ? '濒死' : 存活(u) ? '仍可战斗' : '退场' })),
      下一步: 最终状态.结束 ? '战斗结束，请依据已结算事件叙事' : '继续战斗；结算已完成，不要重复扣费或恢复资源'
    });
  }
}
混入(战斗引擎, 续行与设置部分, 移动与施放部分, 效果结算部分, 回合流转部分, 旧AI部分, AI部分);

// 前端可将实际支持项随请求提供给模型。
const 支持效果类型 = Object.freeze([...效果表]);

// 仅供离线对照；不写入快照，也不改变正式执行AI动作/回合的策略。
function 基准旧AI动作(引擎) {
  return 引擎._事务(() => 引擎._旧执行AI动作());
}

return {战斗引擎,支持效果类型,基准旧AI动作};
})();



export const CombatEngine = 模块10.战斗引擎;
    模块3.混入(CombatEngine,sevenRules(模块3,cleanseable))
    模块3.混入(CombatEngine,bandRules(模块3,cleanseable))
    模块3.混入(CombatEngine,saekanoRules(模块3))
    模块3.混入(CombatEngine,oregairuRules(模块3))
    模块3.混入(CombatEngine,expansion31Rules(模块3))
export const normalizeCombatSkill = raw => 模块3.规范技能(raw);
export const SUPPORTED_EFFECT_TYPES = 模块10.支持效果类型;
export const baselineAiAction = 模块10.基准旧AI动作;
export const Grid = Object.freeze({
  distance: 模块3.距离, occupiedCells: (position,size=1)=>size===2?[{列:position.列,行:position.行},{列:position.列+1,行:position.行},{列:position.列,行:position.行+1},{列:position.列+1,行:position.行+1}]:[{列:position.列,行:position.行}], unitDistance: 模块3.单位距,
  overlaps: 模块3.重叠, inBounds: 模块3.界内, actionPoints: 模块3.行动点上限,
  staggerLimit: 模块3.失衡上限,
});
export const EngineConstants = Object.freeze({
  defaultMap: 模块3.默认地图, legalMap: 模块3.合法地图,
  triggers: 模块3.时机表, effectTypes: 模块3.效果表,
  actionPointDamageMultiplier: 模块3.行动点威力倍率,
});
export default CombatEngine;

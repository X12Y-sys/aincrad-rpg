// A wider smoke test with fresh, disposable battles. Only successful, committed actions count.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import Engine from '../runtime/engine/rules-and-grid.js'
import Builder from '../runtime/engine/unit-builder.js'
import {testSkillIds} from '../runtime/aincrad/test-battle.js'
import {roleSkills} from '../runtime/effects/tactical-vfx-kit.js'
import {planBoardAction} from '../runtime/effects/stage-renderer.js'
import {strokeFor} from '../runtime/effects/role-score.js'
const load=k=>JSON.parse(fs.readFileSync(new URL('../runtime/data-schemas/'+k+'.json',import.meta.url),'utf8'))[k]
const dict=Object.fromEntries(['characters','skills','enemies','bosses'].map(k=>[k,load(k)]))
const builder=new Builder(dict)
const p=(列,行)=>({列,行}),dist=(a,b)=>Math.abs(a.列-b.列)+Math.abs(a.行-b.行)
const heroes=Object.keys(dict.characters).filter(k=>roleSkills(k).length)
const make=(key,position)=>{
 const owned=[...new Set(testSkillIds(dict.skills,key))].filter(k=>dict.skills[k]&&(dict.skills[k].minLevel||1)<=49)
 let slots=9
 const gear=owned.filter(k=>dict.skills[k].slotCost===0||dict.skills[k].用途==='被动'||['char-akane-analyze','char-akane-enact','kana-stage-switch'].includes(k)||slots-->0)
 return builder.build({档案ID:key,出场称呼:dict.characters[key].name,等级:49,位置:position,精神判定启用:false,操控:'是',...(owned.length?{learnedSkillIds:owned,equippedSkillIds:gear}:{})},'己方')
}
const dummy=(name,pos)=>{
 const u=builder.build({档案ID:'f01-m1-tusker-boar',等级:49,位置:pos,出场称呼:name,显示名称:name,精神判定启用:false,等阶:'普通'},'敌方')
 u.常态数值.最大生命=u.当前资源.生命=30000
 return u
}

const META={"tomori-love-pebble":["char-tomori","player",1,"系着星绳的透明小石子","玩家拿到星石时，增益延至 2 回合，获得相当于灯 65% 魔攻的护盾。\n玩家生命不高于 60% 时，灯在附近放星石，两人各回 6 专注。每轮 1 次。"],"soyo-tomori-pebble":["char-tomori","char-soyo",0,"浸过雨水的淡蓝小石","素世为灯落锚或恢复生命时，自己回复 8 MP。\n灯发动群体共鸣后，素世下一个水盾加厚 20%。"],"tomori-anon-bandaid":["char-tomori","char-anon",0,"粉色星星创可贴盒","爱音拿到星石，移动 +1 格、暴击率 +12%，持续 1 回合。\n灯同时回复 6 专注。每轮 1 次。"],"tomori-taki-notebook":["char-tomori","char-taki",0,"写满节拍批注的歌词本","立希在灯 2 格内护卫或破盾时，灯在立希身旁放 1 颗星石。\n灯回复 6 MP。每轮 1 次。"],"tomori-sakiko-sheet":["char-tomori","char-sakiko",0,"被雨水打湿的旧谱页","祥子咏唱时，灯自动递星优先选她。星石让她免疫常规减益 1 回合。\n咏唱完成后，灯回复 10 专注。每轮 1 次。"],"soyo-love-ribbon":["char-soyo","player",1,"淡青丝绒蝴蝶发带","玩家身上有素世的水影锚点时，双攻 +12%，受到的伤害降低 10%。\n触发回溯或每轮首次清泉时，玩家回复 8 专注，免疫常规减益 1 回合。"],"taki-love-drumstick":["char-taki","player",1,"刻着暗纹的紫黑鼓棒吊坠","相距不超过 2 格，玩家共享立希自身减伤效果的 35%。\n立希援护玩家时，玩家回复 10 专注，双攻 +15%，持续 1 回合。"],"rana-love-bell":["char-rana","player",1,"金蓝双色猫铃铛项圈","乐奈贴咬后，3 格内的玩家回复 6 专注，速度 +12%，持续 1 回合。\n玩家直击「有趣」目标时，伤害 +15%。每轮 1 次。"],"rana-tomori-parfait":["char-tomori","char-rana",0,"抹茶芭菲玻璃勺","乐奈拿到星石时，暴击伤害 +25%，持续 1 回合。\n灯发动群体共鸣后，乐奈可再次贴咬。每轮 1 次。"],"anon-love-hairpin":["char-anon","player",1,"黑金交叉星星发夹","爱音点名玩家时，玩家终伤 +12%，获得相当于爱音 75% 攻击的护盾。\n玩家击杀或破盾，爱音回复 8 专注。每轮 1 次。"],"sakiko-love-cufflink":["char-sakiko","player",1,"蓝宝石五线谱袖扣","咏唱中相距不超过 3 格，祥子暴击率 +12%。玩家直击或承受直击，每次行动各回 8 专注。\n咏唱完成后，5 格内的玩家速度 +15%，获得相当于祥子 90% 魔攻的护盾。"],"mutsumi-love-cucumber":["char-mutsumi","player",1,"系着绿丝带的小黄瓜书签","睦以人偶形态持有 4 丝开始回合，全队各回 6 专注、6 MP。\n墨提斯落幕后保留 1 丝。"],"mutsumi-sakiko-ribbon":["char-sakiko","char-mutsumi",0,"褪色的青黑琴键丝带","祥子咏唱时，2 格内的人偶分担伤害，睦额外获得 1 丝。每轮 1 次。\n咏唱完成后，祥子 3 格内每个人偶各传导 1 道雷丝震。"],"nyamu-love-charm":["char-nyamu","player",1,"紫晶猫耳镜头吊坠","玩家成为若麦的聚光焦点后，终伤 +10%，回合初回复 6 MP 和 6 专注。\n触发若麦追击后，玩家获得相当于她 70% 魔攻的护盾。每轮 1 次。"],"nyamu-sakiko-lens":["char-sakiko","char-nyamu",0,"金边五线谱滤镜","若麦聚焦咏唱中的祥子，祥子的护盾承伤或她主动加速咏唱时，若麦追击最近的敌人。\n祥子回复 8 MP。每轮 1 次。"],"uika-love-pendant":["char-uika","player",1,"金星双羽吊坠","初华回合初，玩家在她 4 格内或有疗愈星羽时，两人各回 6 专注。\n玩家直击星蚀标靶，伤害 +15%。每轮 1 次。"],"sakiko-uika-star":["char-sakiko","char-uika",0,"金线星夜胸针","祥子咏唱时，初华使用主动技，使祥子回复 8 MP，当前咏唱倍率提高 10 个百分点。\n咏唱完成后，初华回复 10 专注。"],"umiri-love-band":["char-umiri","player",1,"银蓝编织腕带","相距不超过 3 格，玩家受到的伤害降低 12%。\n玩家承受直击，海铃免费拦截 1 次，不扣常规警戒次数。每轮 1 次。"],"nina-scarf-pin":["char-nina","player",1,"赤红微光别针","玩家攻击带「灼刺」的敌人时，终伤 +12%。\n仁菜替玩家挡下畏缩或敷衍类减益。每轮 1 次。"],"momoka-pick-charm":["char-momoka","player",1,"磨圆边角的旧拨片吊坠","相距不超过 3 格，双方各自在回合初恢复 8% 生命和 5 专注。\n弦颤优先传向玩家本轮已命中的敌人。"],"subaru-alley-ring":["char-subaru","player",1,"银色细环发扣","两人夹击同一敌人时，双方闪避率 +15%，持续 1 回合。\n延长目标剩余时间最短的一种持续伤害 1 回合，最长 3 回合。每轮 1 次。"],"tomo-metronome-key":["char-tomo","player",1,"冰蓝节拍琴键吊坠","玩家在霜蚀音域内开始回合，回复 6 MP，获得 15% 最大生命的冰盾。\n智使用校音时，额外为玩家清除 1 个常规减益。"],"rupa-ginger-cup":["char-rupa","player",1,"绘着金叶的陶制暖杯","玩家生命不高于 65% 时，RUPA 为其恢复 20% 生命，施加 35% 最大生命的岩盾。每场 1 次。\n两人攻击震裂目标的首次回血提高到 15%。"],"duo-nina-momoka":["char-nina","char-momoka",0,"雨夜双色拨片扣","桃香传导弦颤后，仁菜获得「双色拨片」。\n下一次引爆技伤害 +18%，不消耗专注。试放不消耗拨片。"],"duo-tomo-rupa":["char-tomo","char-rupa",0,"同住钥匙金叶铃","队友在霜蚀音域内、身上有 RUPA 的护盾时，回合初恢复 8% 生命。\n智同时回复 4 MP。"],"duo-nina-subaru":["char-nina","char-subaru",0,"红紫交织腕带","昴延长持续伤害时，把「灼刺」剩余时间补到至少 2 回合。\n仁菜每次成功引爆，昴回复 6 专注。"],"duo-momoka-rupa":["char-momoka","char-rupa",0,"铜色开瓶器挂坠","相距不超过 3 格，两人受到的伤害降低 12%。\nRUPA 成功治疗后，桃香本轮传导上限 +1。"],"duo-subaru-tomo":["char-subaru","char-tomo",0,"双色节拍耳夹","敌人位于霜蚀音域内时，昴的「蚀锋」穿防提高到 30%。\n智攻击该敌人时，暴击率 +12%。"],"duo-nina-tomo":["char-nina","char-tomo",0,"赤蓝双弦音标","仁菜站在霜蚀音域内攻击带有「霜蚀」的敌人时，额外结算 1 次 60% 强度的霜蚀伤害。\n额外结算不缩短剩余回合。"],"cross-nina-hitori":["char-nina","char-hitori",0,"红粉拨片交换盒","一里的 BPM 达到 40，仁菜终伤 +15%。\n仁菜每次成功引爆持续伤害，一里额外获得 10 BPM。"],"cross-momoka-kikuri":["char-momoka","char-kikuri",0,"刻字铝罐拉环徽","两人攻击带减益或持续伤害的敌人时，暴击率 +15%。\n桃香每轮传导上限 +1。"],"cross-tomo-pasan":["char-tomo","char-pa-san",0,"紫冰双晶校准器","霜蚀音域内，敌人受到的持续伤害额外提高 10 个百分点。\nPA 小姐为智回复 MP 时，回复量 +25%。"],"kirito-bread-charm":["char-kirito","player",0,"草坡分享的半块干面包护符","玩家与桐人共享「实测样本」。玩家命中样本时，穿透 +15%，暴击率 +18%，桐人持圣物时提高至 25%。\n玩家受击后生命不高于 30%，桐人切步救援，清除 1 个移动限制并让玩家闪避率 +35%。每场 1 次。"],"klein-pizza-ticket":["char-klein","player",0,"欠一顿热披萨的酒馆兑换券","相距不超过 3 格即可触发并肩热浪。\n各自首次将被直击击倒时获得 35% 最大生命的火盾。每人每场 1 次。"],"agil-ledger-seal":["char-agil","player",0,"商业街长期赊账信用印","玩家直击带「明账估价」的目标时，回复 6 MP。同次行动对同一人只回复 1 次。\n战后补给折扣需城镇结算支持，战棋不扣除药水。"],"diabel-draft-notes":["char-diabel","player",0,"折角涂改的演讲草稿","玩家带着「行动排程」命中敌人，两人各额外回复 6 专注。\n玩家在令旗 2 格内，受到的常规控制缩短 1 回合。"],"kibaou-ale-mug":["char-kibaou","player",0,"磕掉一角的公平麦酒杯","玩家攻击受「摊牌质询」影响的敌人时，暴击率 +18%。\n玩家为牙王补盾时，牙王回复 10 专注。"],"heathcliff-ember-piece":["char-heathcliff","player",0,"炉火余烬黑曜棋子","希兹克利夫正面格挡成功时，玩家获得「观察样本」。\n下一次攻击必定命中，终伤 +15%。用后消失。"],"keita-five-pouch":["char-keita","player",0,"五格帆布住宿零钱袋","启太点名时，玩家自动加入连线，不占队友名额。\n连线期间，启太替玩家解除新受到的常规控制。"],"tetsuo-hemp-wrap":["char-tetsuo","player",0,"防滑麻绳搬运护腕","相距不超过 2 格，玩家免疫击退，物防 +12%。\n铁雄替队友分担伤害后，自己恢复 12% 生命。"],"sasamaru-red-manual":["char-sasamaru","player",0,"红笔批注的药水说明书","玩家使用治疗或增益技能时，笹丸回复 6 专注。\n两人相距不超过 2 格，且都在目标 2 格内时，破韧 +15%。"],"ducker-sealed-ledger":["char-ducker","player",0,"贴着封条的差价记事本","玩家踩到「探险标险」后，闪避率 +15%，持续 1 回合。\n达卡绕后攻击时，暴击率 +12%。"],"tomoya-sticky-folder":["char-tomoya","player",0,"贴满便利贴的跨界情报夹","玩家成为「主角聚光」的目标后，伤害 +10%。\n伦也调度友方后，自己获得 30% 最大生命的光盾。"],"iori-fair-contract":["char-iori","player",0,"不把人当数字的对等契约","伊织置换筹码后，玩家回复 6 MP，终伤 +12%，持续 2 回合。\n玩家攻击「成本透支」目标时，暴击率 +12%。"],"hachiman-sweet-can":["char-hachiman","player",0,"拉环未丢的温热甜饮罐","八幡布置诱饵时，玩家回复 10 专注，穿透 +15%。\n诱饵存在时，玩家替八幡分担 20% 的单体直击伤害。"],"saika-drill-timer":["char-saika","player",0,"清晨双人训练计时表","首回合双方移动各 +1 格。\n每回合首次夹击同一目标时，另一人发动 60% 风属性协攻。"],"zaimokuza-draft-book":["char-zaimokuza","player",0,"翻皱的奇幻设定草稿本","材木座护卫玩家后，两人各回复 10 专注。\n玩家击杀或击破受威吓的敌人时，材木座刷新宣言盾。"],"hayato-wrist-band":["char-hayato","player",0,"退场后卸下的深蓝护腕","叶山给玩家「急救报位」后，冷却缩短 1 回合，双方终伤 +12%，持续 2 回合。\n「骑士拦截」选中玩家时，改由玩家为叶山分担 20% 单体直击伤害。"],"duo-kirito-klein":["char-kirito","char-klein",0,"黑红交叉护腕带","克莱因触发并肩热浪时，桐人回复 6 专注，暴击率 +10%，持续 1 回合。\n同一次行动只触发 1 次。"],"duo-kirito-agil":["char-kirito","char-agil",0,"钢印情报交换牌","桐人攻击「明账估价」目标时，破韧 +25%。\n艾基尔获得 10% 减伤，持续 1 回合。"],"duo-kirito-heathcliff":["char-kirito","char-heathcliff",0,"试作双剑纹铁徽","桐人绕后命中时，希兹克利夫获得「交锋样本」。\n下一次观察反击伤害 +20%，随后消耗样本。"],"duo-diabel-kibaou":["char-diabel","char-kibaou",0,"蓝红双签公示牌","牙王在令旗范围内施加「摊牌质询」，持续时间延长 1 回合。\n迪亚贝尔双防 +10%。"],"duo-diabel-klein":["char-diabel","char-klein",0,"铜制集合哨","克莱因使用「疾步援护」后，令旗 2 格内的友方各回复 5 专注。"],"duo-keita-tetsuo":["char-keita","char-tetsuo",0,"黑猫双结麻绳","铁雄处于「稳脚扎根」时，启太点名连线的队友实际承受的分摊伤害再降低 10%。"],"duo-keita-sasamaru":["char-keita","char-sasamaru",0,"双页药水清单","启太使用恢复技后，笹丸对恰好 2 格外敌人的暴击率 +12%，持续 1 回合。"],"duo-sasamaru-ducker":["char-sasamaru","char-ducker",0,"黄绿双色路标","敌人踩中「探险标险」，且与笹丸恰好相距 2 格，笹丸免费补 1 次精准刺击。每轮 1 次。"],"duo-tetsuo-ducker":["char-tetsuo","char-ducker",0,"铁扣探险腰包","达卡闪避后，铁雄获得 20% 最大生命的岩盾。\n达卡攻击刚被铁雄击退的敌人时，终伤 +15%。"],"duo-hachiman-komachi":["char-hachiman","char-komachi",0,"小町编的深青幸运绳","小町生命不高于 70%，八幡闪避率 +20%。\n首次触发时重置恶人诱饵的冷却，并为八幡补 45% 最大生命的护盾。每场 1 次。"],"duo-hachiman-hayato":["char-hachiman","char-hayato",0,"黑白对折战术纸","叶山为八幡急救报位后，两人终伤 +15%，免疫常规控制，持续 1 回合。"],"duo-hachiman-saika":["char-hachiman","char-saika",0,"白绿双色护腕","彩加触发清风连拍，八幡回复 6 专注。\n两人夹击同一目标时，暴击率 +10%。"],"duo-hachiman-zaimokuza":["char-hachiman","char-zaimokuza",0,"写满批注的废稿纸","材木座切入「务实核验」后，八幡回复 6 MP，暗属性伤害 +18%，持续 2 回合。"],"duo-hayato-saika":["char-hayato","char-saika",0,"双线训练秒表","首回合两人移动各 +1 格。\n彩加闪避并反刺后，叶山获得 15% 最大生命的光盾。"],"duo-tomoya-iori":["char-tomoya","char-iori",0,"双栏预算企划夹","伊织置换筹码后，伦也获得「双栏预算」。\n下一次主角聚光额外为目标回复 8 MP，不叠加。"],"duo-iori-izumi":["char-iori","char-izumi",0,"银边速写书签","出海攻击「成本透支」目标时，终伤 +16%。\n伊织为出海施加的护盾加厚 25%。"],"cross-kirito-hachiman":["char-kirito","char-hachiman",0,"灰黑双环定位牌","桐人独行闪避时，八幡回复 8 专注。\n八幡触发底线反制时，桐人回复 8 专注。"],"cross-agil-iori":["char-agil","char-iori",0,"双印记交易契约","艾基尔或伊织破盾、驱散敌方增益成功后，全队回复 6 MP。\n同一次行动只结算 1 次。"],"cross-diabel-hayato":["char-diabel","char-hayato",0,"银蓝双翼徽章","迪亚贝尔与叶山的群体光盾加厚 10%。\n全队异常抵抗 +10%。"],"cross-zaimokuza-ducker":["char-zaimokuza","char-ducker",0,"手绘藏宝设定图","达卡放置「探险标险」后，材木座移动 +1 格，刷新宣言盾。"],"cross-tomoya-hitori":["char-tomoya","char-hitori",0,"空白乐谱手账页","伦也把「主角聚光」交给一里时，在一里自身的支援收益之外，额外获得 15 BPM。"]}
const player=pos=>builder.build({档案ID:'player',等级:49,出场称呼:'玩家',位置:pos},'己方')
const rel={status:'lover',ageCompatible:true,mutualConsent:true,consentEventId:'test-01'}
const profile=(ids,changes={})=>{
 const result={relationship_records:{},character_artifact_unlocks:{}}
 for(const i of ids){
  const [a,b,l]=META[i]
  ;(result.character_artifact_unlocks[a]??={})['artifact-'+i]=true
  if(l)result.relationship_records[a]={...rel,...changes}
 }
 return result
}
const lineup=(ids,missing=null,extra=[])=>{
 const names=[...new Set([...ids.flatMap(id=>META[id].slice(0,2)),...extra])].filter(x=>x!==missing)
 const list=names.map((key,i)=>{
  const pt=p(2+Math.floor(i/6),2+i%6)
  return key==='player'?player(pt):make(key,pt)
 })
 const e=new Engine({战斗名称:'协作复测',单位:[...list,dummy('甲',p(5,4)),dummy('乙',p(6,4))]},dict)
 return e
}
const unit=(e,n)=>e._场.单位.find(x=>x.档案ID===n),squad=e=>e._场.单位.filter(x=>x.阵营==='己方')
const restore=e=>new Engine(JSON.parse(JSON.stringify(e.导出接续())),dict)
const see=(u,n)=>u.arMarks?.find(x=>x.name===n)
const sh=(u,k)=>u._护盾?.find(x=>x.arKey===k)
const fp=u=>u.当前资源.专注值,mp=u=>u.当前资源.魔力,hp=u=>u.当前资源.生命
const set=(...units)=>{for(const x of units){x.当前资源.专注值=x.当前资源.魔力=10}}
const pair=(id,...other)=>{
 const keys=[id,...other],e=lineup(keys)
 e.同步运营档案(profile(keys))
 const actors=squad(e)
 set(...actors)
 return [e,...actors,e._单位('甲'),e._单位('乙')]
}
const same=e=>JSON.stringify([e._场.arPacts,squad(e).map(x=>[x.arMarks,x.当前移动额度,x.当前资源])])
assert.equal(Object.keys(META).length,69)
if(!process.env.ONLY_LINK_EFFECTS){
for(const [id,[owner,other,l,label]] of Object.entries(META)){
 const e=lineup([id]),x=unit(e,owner),y=unit(e,other)
 assert(!e._pair(x,id))
 const lookup=engine=>engine._pairList(unit(engine,owner).出场称呼).find(v=>v.label===label)
 assert.equal(lookup(e).state,'未激活',id)
 if(l){
  for(const delta of [{status:'friend'},{mutualConsent:false},{ageCompatible:false},{consentEventId:''}]){
   e.同步运营档案(profile([id],delta))
   assert(!e._pair(x,id),id)
   assert.equal(lookup(e).state,'关系未确认',id)
  }
 }
 e.同步运营档案(profile([id]))
 assert.equal(e._pair(x,id)?.档案ID,other,id);assert.equal(e._pair(y,id)?.档案ID,owner,id)
 assert(lookup(e).active,id)
 const before=same(e);e.同步运营档案(profile([id]));assert.equal(same(e),before,id+' 再同步')
 const next=restore(e)
 assert(lookup(next).active,id)
 assert.deepEqual(next._场.arPacts,e._场.arPacts,id+' 接续')
 y.当前资源.生命=0;assert(!e._pair(x,id),id+' 退场')
 assert.equal(lookup(e).state,'同伴未在场',id)
 y.当前资源.生命=1
 e.同步运营档案({});assert(!e._pair(x,id),id+' 未激活')
}
console.log('PASS 69 unlocks, signer, consent, repeat synchronization, incapacitation, restore and UI states')
}
const checked=new Set(),real=new Set()
const check=(ids,fn)=>{
 const list=ids.split(' '),ctx=pair(...list)
 try{fn(...ctx);for(const id of list)checked.add(id)}
 catch(err){console.error('FAILED',ids);throw err}
}
const activate=(e,u)=>{
 e.切换验收行动者(u.出场称呼,true)
 u.当前行动点=u.行动点上限
 u.当前资源.魔力=u.常态数值.最大魔力
}
const find=(u,id)=>u.技能.find(x=>typeof id==='number'?x.groupIndex===id:x.id===id)
const cast=(e,u,id,t,cell=t.位置)=>{
 const s=find(u,id)
 assert(s,String(id)+' '+u.出场称呼)
 activate(e,u)
 const args=[u.出场称呼,s.名称,cell,s.目标==='指定位置'?undefined:t.出场称呼],before=JSON.stringify(e.导出接续())
 for(let k=0;k<2;k++){
  const a=e.预览(...args)
  assert.equal(JSON.stringify(e.导出接续())===before,true,s.id+' 预览污染战局')
  assert.equal(a.合法,true,s.id+' '+a.原因)
 }
 const res=e.行动(...args)
 assert(res.成功,s.id+' '+res.错误)
 assert(res.事件.find(q=>q.类型==='技能'&&q.技能ID===s.id),s.id)
 real.add(s.id);return res
}
const stone=(e,u,t)=>{e._arPlant(u,'pebble',t.位置);e._arSend(u,t)}
const life=(u,n)=>u.当前资源.生命=Math.floor(n*u.常态数值.最大生命)
const mark=(e,u,t,label,mods={})=>e._arMark(u,t,label,2,mods,u.阵营!==t.阵营)
const direct=(e,u,t,broken=false,parent={技能序号:e._场.技能序号},value=5)=>e._arReceived(u,t,parent,{本次伤害:value,本次护盾损失:broken?value:0},true,broken,{},false)
const modifiers=(e,u,t,elem='雷',par={})=>e._pairMods(u,t,{},true,{元素:elem},par)
const trigger=(e,u,j,t,hits=[],friends=[t])=>{
 const a={u,k:u.档案ID.slice(5),j,id:find(u,j)?.id,t,hits,friends,ctx:{},team:squad(e)}
 e._pairTeamCast(a);e._pairBandCast(a)
}
const share=(e,u,t,n=80)=>e._arShare(u,t,n,true,{技能:{范围:{形状:'单体'}}})
const near=(u,t)=>u.位置=p(t.位置.列-1,t.位置.行)
const focus=(e,u,t)=>{u.exp31State.focus=t.出场称呼;mark(e,u,t,'聚光焦点')}
const equal=(a,b)=>assert(Math.abs(a-b)<.0001,JSON.stringify([a,b]))
check('tomori-anon-bandaid',(e,u,v,t)=>{
 e._arPlant(u,'pebble',v.位置)
 cast(e,u,'char-tomori-send-star',v)
 assert.equal(see(v,'星星创可贴').mods.crit,.12)
 assert.equal(see(v,'星星创可贴').mods.move,1)
 const prev=fp(u)
 assert(prev>=16)
 const f=restore(e),[lamp,a]=squad(f)
 stone(f,lamp,a);assert.equal(fp(lamp),prev)
 f._场.轮次++;stone(f,lamp,a);assert.equal(fp(lamp),prev+6)
})
check('tomori-love-pebble',(e,u,v)=>{
 life(v,.6);e._pairWatch(v);e._pairWatch(v)
 assert.equal(e._arOwned(u,'pebble').length,1)
 assert.equal(fp(v),16);assert.equal(fp(u),16)
 e._arSend(u,v)
 assert.equal(see(v,'微光星石').turns,2)
 assert.equal(sh(v,'透明星石').来源角色ID,u.档案ID)
})
check('soyo-tomori-pebble',(e,u,s)=>{
 e._arAnchor(s,u);assert.equal(mp(s),18)
 life(u,.5);e._arRestore(s,u,20);assert.equal(mp(s),26)
 trigger(e,u,3,s)
 e._arBarrier(s,u,100,'琉璃水盾');assert.equal(sh(u,'琉璃水盾').数值,120)
 e._arBarrier(s,u,100,'琉璃水盾');assert.equal(sh(u,'琉璃水盾').数值,100)
})
check('tomori-taki-notebook taki-love-drumstick',(e,u,a,v,t)=>{
 a.位置=p(8,8);e._pairTaki(a);assert(!e._arOwned(u,'pebble').length)
 a.位置=p(2,3)
 trigger(e,a,2,v)
 e._pairTaki(a)
 assert.equal(mp(u),16);assert.equal(fp(v),20);assert.equal(see(v,'鼓棒吊坠').mods.both,.15)
 assert.equal(e._arOwned(u,'pebble').length,1)
 assert(modifiers(e,t,v)[1]>0);v.位置=p(8,7);assert.equal(modifiers(e,t,v)[1],0)
})
check('tomori-sakiko-sheet',(e,u,s,t)=>{
 e._arChant(s,3,t.位置,t)
 stone(e,u,s)
 assert(see(s,'旧谱页'))
 mark(e,t,s,'微弱诅咒');assert(!see(s,'微弱诅咒'))
 e._arThunder(s)
 assert.equal(fp(u),20)
})
check('soyo-love-ribbon',(e,s,v,t)=>{
 e._arAnchor(s,v);equal(modifiers(e,t,v)[1],.10)
 e._pairAnchor(s,v,true);assert.equal(fp(v),18)
 mark(e,t,v,'减速');assert(!see(v,'减速'))
 const stats={攻击:100,魔攻:100,防御:100,抗性:100,速度:100}
 e._arStats(v,stats);equal(stats.攻击,112);equal(stats.魔攻,112)
})
check('rana-tomori-parfait rana-love-bell',(e,u,r,v,t)=>{
 stone(e,u,r);assert.equal(see(r,'抹茶芭菲').mods.critDmg,.25)
 near(v,t);e._arBite(r,t);assert.equal(fp(v),16);assert.equal(see(v,'猫铃').mods.speed,.12)
 assert(r.arBudget['贴咬']);trigger(e,u,3,r);assert(!r.arBudget['贴咬'])
 e._arBite(r,t);trigger(e,u,3,r);assert(r.arBudget['贴咬'])
 mark(e,r,t,'有趣');const ctx={}
 equal(modifiers(e,v,t)[0],.15);direct(e,v,t,false,ctx)
 equal(modifiers(e,v,t,'雷',ctx)[0],.15);equal(modifiers(e,v,t)[0],0)
})
check('anon-love-hairpin',(e,u,v,t)=>{
 cast(e,u,'char-anon-rush',v)
 assert.equal(see(v,'交叉发夹').mods.final,.12);assert(sh(v,'交叉发夹'))
 const prev=fp(u);direct(e,v,t,true);direct(e,v,t,true)
 assert.equal(fp(u),prev+8)
})
check('sakiko-love-cufflink sakiko-uika-star',(e,u,v,i,t)=>{
 e._arChant(u,3,t.位置,t);trigger(e,i,2,u);assert.equal(mp(u),18)
 equal(u.exp31State.chant.boost,1.1)
 const parent={}
 direct(e,v,t,false,parent);direct(e,v,t,false,parent);assert.equal(fp(v),18)
 direct(e,t,v);assert.equal(fp(v),26)
 e._arThunder(u)
 assert(sh(v,'弯月袖扣'));assert.equal(see(v,'月下加速').mods.speed,.15)
 assert.equal(fp(i),20)
})
check('mutsumi-love-cucumber',(e,u,v)=>{
 u.exp31State.threads=4
 e._pairTurn(u);assert.equal(mp(v),16);assert.equal(fp(v),16)
 e._arForm(u,true);e._arForm(u,false)
 assert.equal(u.exp31State.threads,1)
})
check('mutsumi-sakiko-ribbon',(e,s,m,t)=>{
 e._arChant(s,3,t.位置,t)
 e._arPlace(m,'puppet','人偶',p(3,2),3,2,0,'diamond',{hp:200,maxHp:200})
 const x=m.exp31State.threads
 assert.equal(share(e,t,s),48);assert.equal(m.exp31State.threads,x+2)
 assert.equal(share(e,t,s),48);assert.equal(m.exp31State.threads,x+3)
 const before=hp(t);e._pairThunder(s,[t]);assert(hp(t)<before)
})
check('nyamu-sakiko-lens',(e,s,n,t)=>{
 e._arChant(s,3,t.位置,t);focus(e,n,s)
 const before=hp(t);e._pairSong(s);assert.equal(mp(s),18);assert(hp(t)<before)
 const after=hp(t);e._pairSong(s);assert.equal(hp(t),after)
})
check('nyamu-love-charm',(e,n,v,t)=>{
 focus(e,n,v);e._pairTurn(v);assert.equal(fp(v),16);assert.equal(mp(v),16)
 equal(modifiers(e,v,t)[0],.1)
 e._exp31After(v,{}, {命中单位:[t]},t.位置)
 assert(sh(v,'紫晶猫耳'));v._护盾=[]
 e._exp31After(v,{}, {命中单位:[t]},t.位置);assert(!sh(v,'紫晶猫耳'))
})
check('uika-love-pendant',(e,i,v,t)=>{
 e._pairTurn(i);assert.equal(fp(i),16);assert.equal(fp(v),16)
 mark(e,i,t,'星蚀标靶');equal(modifiers(e,v,t)[0],.15);direct(e,v,t);equal(modifiers(e,v,t)[0],0)
})
check('umiri-love-band',(e,u,v,t)=>{
 equal(modifiers(e,t,v)[1],.12)
 const before=hp(t),parent={技能序号:100}
 direct(e,t,v,false,parent);const after=hp(t);assert(after<before)
 direct(e,t,v,false,parent);direct(e,t,v)
 assert.equal(hp(t),after);assert(!u.arBudget?.['警戒']?.count)
})
console.log('PASS MyGO and Ave Mujica',checked.size)

const frost=(e,u,v,r=2)=>e._arPlace(u,'frost','霜蚀音域',v.位置,3,1,r)
const dots=['dot-nina-scorch','dot-momoka-shock','dot-subaru-bleed','dot-tomo-frost','dot-rupa-erosion']
const trace=(e,f)=>{
 const captures=[],run=e._arDeal
 e._arDeal=function(...args){captures.push(args);return run.apply(this,args)}
 try{f()}finally{e._arDeal=run}
 return captures
}
check('nina-scarf-pin',(e,n,v,t)=>{
 e._exp31ApplyDot(t,dots[0],n);equal(modifiers(e,v,t)[0],.12)
 mark(e,t,v,'畏缩');assert(!see(v,'畏缩'))
 mark(e,t,v,'敷衍');assert(see(v,'敷衍'))
})
check('momoka-pick-charm',(e,m,v,t,x)=>{
 life(v,.5);const before=hp(v)
 e._pairTurn(v);assert(hp(v)>before);assert.equal(fp(v),15)
 v.arAttackRound=e._场.轮次;v.arAttackTarget=[x.出场称呼]
 assert.equal(e._pairLightning(m,[t,x]),x)
 v.位置=p(8,8);e._pairTurn(v);assert.equal(fp(v),15)
})
check('subaru-alley-ring',(e,u,v,t)=>{
 e._exp31ApplyDot(t,dots[2],u,1)
 u.arAttackRound=e._场.轮次;u.arAttackTarget=[t.出场称呼]
 direct(e,v,t);direct(e,v,t)
 assert.equal(see(u,'巷口夹击').mods.dodge,.15)
 assert.equal(see(v,'巷口夹击').mods.dodge,.15)
 assert.equal(t.gbcDots[dots[2]].turns,2)
})
check('tomo-metronome-key',(e,u,v,t)=>{
 frost(e,u,v)
 e._pairTurn(v);assert.equal(mp(v),16);assert(sh(v,'校音冰盾'))
 mark(e,t,v,'沉默');trigger(e,u,4,u);assert(!see(v,'沉默'))
})
check('rupa-ginger-cup',(e,u,v,t)=>{
 life(v,.65)
 const before=hp(v)
 e._pairWatch(v);assert(sh(v,'金叶暖杯'));assert(hp(v)>before)
 const f=restore(e),[a,b]=squad(f)
 life(b,.5);b._护盾=[];f._场.轮次++;f._pairWatch(b)
 assert(!sh(b,'金叶暖杯'))
 e._exp31ApplyDot(t,dots[4],u)
 life(v,.3);const low=hp(v);direct(e,v,t)
 assert.equal(hp(v)-low,Math.round(v.常态数值.最大生命*.15))
})
check('duo-nina-momoka',(e,n,m,t,x)=>{
 e._exp31ApplyDot(t,dots[1],m)
 const before=hp(x);e._exp31TickDots(t,1,false)
 assert(hp(x)<before);assert(see(n,'双色拨片'))
 const base=find(n,7);assert.equal(base.资源消耗.专注值,100)
 const cons=e._arQuote(n,base,t.位置);assert.equal(cons.资源消耗.专注值,0)
 assert.equal(base.资源消耗.专注值,100)
 near(n,t);x.位置=p(8,8);n.当前资源.专注值=0
 cast(e,n,7,t)
 assert(!see(n,'双色引燃')&&!see(n,'双色拨片'))
 assert.equal(e._arQuote(n,base,t.位置).资源消耗.专注值,100)
})
check('duo-tomo-rupa',(e,u,r)=>{
 life(r,.45);const prev=hp(r)
 frost(e,u,r);e._arBarrier(r,r,100,'金叶岩盾');e._pairTurn(r)
 assert.equal(mp(u),14);assert(hp(r)>prev)
})
check('duo-nina-subaru cross-nina-hitori',(e,u,s,h,t)=>{
 h.bpm=39
 equal(modifiers(e,u,t)[0],0)
 e._exp31ApplyDot(t,dots[0],u,1);e._pairStretch(s,t)
 assert.equal(t.gbcDots[dots[0]].turns,2)
 assert(e._exp31TickDots(t,1,false,true,null,u)>0);assert.equal(t.gbcDots[dots[0]].turns,2)
 assert.equal(h.bpm,49);equal(modifiers(e,u,t)[0],.15)
 assert.equal(fp(s),16)
})
check('duo-momoka-rupa cross-momoka-kikuri',(e,m,r,k,t,x)=>{
 equal(modifiers(e,t,r)[1],.12)
 life(m,.4);e._arRestore(r,m,18)
 e._exp31ApplyDot(t,dots[1],m)
 for(const a of [m,k])equal(e._pairCrit(a,t),.15)
 for(let j=0;j<5;j++)e._exp31TickDots(t,1,false)
 assert.equal(m.arBudget['弦波'].count,4)
 const f=restore(e);const [v]=squad(f)
 f._exp31TickDots(f._单位('甲'),1,false);assert.equal(v.arBudget['弦波'].count,4)
 f._场.轮次++
 for(let j=0;j<5;j++)f._exp31TickDots(f._单位('甲'),1,false)
 assert.equal(v.arBudget['弦波'].count,3)
})
check('duo-subaru-tomo',(e,s,u,t)=>{
 frost(e,u,t)
 e._exp31ApplyDot(t,dots[2],s)
 equal(e._pairCrit(u,t),.12)
 const calls=trace(e,()=>e._exp31TickDots(t,1,false))
 equal(calls[0][7].pen,.3)
})
check('duo-nina-tomo',(e,n,u,t)=>{
 near(n,t);frost(e,u,n);e._exp31ApplyDot(t,dots[3],u)
 const calls=trace(e,()=>e._exp31After(n,e._arQuote(n,find(n,1),t.位置),{目标:[t],命中单位:[t]},t.位置))
 const shot=calls.filter(x=>x[5]==='霜蚀')
 assert.equal(shot.length,1);equal(shot[0][2],.48*.60*1.25)
 assert.equal(t.gbcDots[dots[3]].turns,2)
})
check('cross-tomo-pasan',(e,u,a,t)=>{
 e._恢复(u,'魔力',20,{攻击者:a,目标:[u]},'回响')
 assert.equal(mp(u),35)
 frost(e,u,t);e._exp31ApplyDot(t,dots[3],u)
 const x=trace(e,()=>e._exp31TickDots(t,1,false));equal(x[0][2],.48*1.35)
})
console.log('PASS bands and cross-band',checked.size)

const toward=(u,t)=>{near(u,t);t.面向='右'}
const stat=(e,u)=>{const val={攻击:100,魔攻:100,防御:100,抗性:100,速度:100};e._arStats(u,val);return val}
const cool=(u,id,n)=>{const s=find(u,id);if(n!=null)u.冷却[s.名称]=n;return u.冷却[s.名称]}
check('kirito-bread-charm',(e,u,v,t)=>{
 direct(e,v,t);assert.equal(see(t,'实测样本').ownerId,u.档案ID)
 equal(e._pairCrit(v,t),.18);equal(e._pairHit(v,t,{}).穿透,.15)
 cool(u,'char-kirito-return',2);life(v,.30);mark(e,t,v,'定身');direct(e,t,v)
 assert.equal(cool(u,'char-kirito-return'),0);assert(!see(v,'定身'));assert(see(v,'切步援助'))
 cool(u,'char-kirito-return',2);e._场.轮次++;direct(e,t,v)
 assert.equal(cool(u,'char-kirito-return'),2)
})
check('klein-pizza-ticket',(e,u,v)=>{
 for(const a of [u,v]){
  e._pairTurn(a);assert.equal(see(a,'并肩热浪').mods.atk,.12)
  e._pairAtRisk(a,hp(a)-1);assert(!sh(a,'披萨券火盾'))
  e._pairAtRisk(a,hp(a));assert(sh(a,'披萨券火盾'))
  a._护盾=[];e._场.轮次++;e._pairAtRisk(a,hp(a));assert(!sh(a,'披萨券火盾'))
 }
})
check('agil-ledger-seal',(e,u,v,t)=>{
 near(u,t);cast(e,u,'char-agil-appraise',t)
 assert(see(t,'明账估价'))
 const ctx={};direct(e,v,t,false,ctx);direct(e,v,t,false,ctx)
 assert.equal(mp(v),16)
})
check('diabel-draft-notes',(e,u,v,t)=>{
 e._arPlace(u,'flag','前线令旗',u.位置,3,1,2)
 mark(e,t,v,'迟滞');assert.equal(see(v,'迟滞')?.turns,1)
 mark(e,u,v,'行动排程')
 e._pairGeneralCast(v,{}, {},[t]);assert.equal(fp(v),16);assert.equal(fp(u),16)
})
check('kibaou-ale-mug',(e,u,v,t)=>{
 near(u,t);cast(e,u,'char-kibaou-confront',t)
 equal(e._pairCrit(v,t),.18)
 const prev=fp(u);e._arBarrier(v,u,100,'补防');assert.equal(fp(u),prev+10)
})
check('heathcliff-ember-piece',(e,u,v,t)=>{
 near(u,t);u.面向='右'
 const original=e._arRoll
 e._arRoll=()=>0
 direct(e,t,u)
 e._arRoll=original
 assert.equal(see(v,'观察样本').mods.final,.15);assert(e._arSure(v,t,{}))
 e._exp31After(v,{}, {命中单位:[t]},t.位置)
 assert(!see(v,'观察样本'))
})
check('keita-five-pouch duo-keita-tetsuo tetsuo-hemp-wrap',(e,k,v,u,t)=>{
 assert(e._arSteady(v));equal(stat(e,v).防御,112)
 v.位置=p(8,8);assert(!e._arSteady(v));v.位置=p(2,3)
 cast(e,k,'char-keita-roll',u)
 for(const x of [k,v,u])assert(see(x,'点名连线'))
 mark(e,t,v,'麻痹');assert(!see(v,'麻痹'))
 mark(e,u,u,'稳脚扎根');life(u,.5)
 const old=hp(u),calls=trace(e,()=>assert.equal(share(e,t,v,200),160))
 assert.equal(calls.filter(x=>x[5]==='点名连线').length,2)
 for(const row of calls.filter(x=>x[5]==='点名连线'))assert.equal(row[7].fixed,18)
 assert(hp(u)>old)
})
check('sasamaru-red-manual',(e,u,v,t)=>{
 e._pairGeneralCast(v,{用途:'治疗'}, {},[]);assert.equal(fp(u),16)
 near(u,t);v.位置=p(u.位置.列-1,t.位置.行)
 assert.equal(e._pairHit(v,t,{失衡增加:20}).失衡增加,23)
 assert.equal(e._pairHit(u,t,{失衡增加:20}).失衡增加,23)
})
check('ducker-sealed-ledger',(e,u,v,t)=>{
 const pos=p(3,3)
 e._arPlace(u,'beacon','探险标险',pos,3);e._arTrap(v,pos)
 assert.equal(see(v,'标险回报').mods.dodge,.15)
 toward(u,t);equal(e._pairCrit(u,t),.12)
})
check('tomoya-sticky-folder',(e,u,v,t)=>{
 cast(e,u,'char-tomoya-spot',v)
 assert(sh(u,'企划光盾'));equal(modifiers(e,v,t)[0],.10)
})
check('iori-fair-contract',(e,u,v,t)=>{
 near(u,t);cast(e,u,'char-iori-deal',t)
 assert.equal(see(v,'对等筹码').mods.final,.12);assert.equal(mp(v),16)
 equal(e._pairCrit(v,t),.12)
})
check('hachiman-sweet-can',(e,u,v,t)=>{
 cast(e,u,'char-hachiman-bait',u)
 assert.equal(fp(v),20);equal(see(v,'甜饮罐').mods.pen,.15)
 const before=hp(v);assert.equal(share(e,t,u,100),80);assert(hp(v)<before)
})
check('saika-drill-timer',(e,u,v,t)=>{
 for(const x of [u,v])assert.equal(see(x,'晨练起步').mods.move,1)
 u.arAttackTarget=[t.出场称呼];u.arAttackRound=e._场.轮次
 const calls=trace(e,()=>{direct(e,v,t);direct(e,v,t)})
 assert.equal(calls.filter(x=>x[5]==='清风协攻').length,1)
 const f=restore(e),[a,b]=squad(f),foe=f._单位('甲')
 assert.equal(trace(f,()=>direct(f,b,foe)).length,0)
 f._场.回合序号++
 assert.equal(trace(f,()=>direct(f,b,foe)).filter(x=>x[5]==='清风协攻').length,1)
 e._exp31End(u);assert(!see(u,'晨练起步'))
})
check('zaimokuza-draft-book',(e,u,v,t)=>{
 trigger(e,u,2,u);assert.equal(fp(u),20);assert.equal(fp(v),20)
 mark(e,u,t,'威吓');direct(e,v,t,true);assert(sh(u,'宣言盾'))
})
check('hayato-wrist-band',(e,u,v)=>{
 cast(e,u,'char-hayato-aid',v)
 assert.equal(cool(u,'char-hayato-aid'),1)
 assert.equal(see(u,'深蓝护腕').turns,2);assert.equal(see(v,'深蓝护腕').mods.final,.12)
 trigger(e,u,5,v);assert.equal(see(u,'协防').owner,v.出场称呼)
})
console.log('PASS player bond and support',checked.size)

check('duo-kirito-klein',(e,u,k)=>{
 cast(e,k,4,k)
 assert.equal(see(u,'交叉护腕').mods.crit,.1)
 const curr=fp(u)
 e._pairHeat(k);assert.equal(fp(u),curr);assert(curr>=16)
})
check('duo-kirito-agil',(e,u,a,t)=>{
 mark(e,a,t,'明账估价')
 assert.equal(e._pairHit(u,t,{失衡增加:20}).失衡增加,25)
 direct(e,u,t);assert.equal(see(a,'商路共识').mods.reduce,.1)
})
check('duo-kirito-heathcliff',(e,u,h,t)=>{
 toward(u,t);direct(e,u,t);assert(see(h,'交锋样本'))
 h.位置=p(5,5);h.面向='上';h.exp31State.samples=1
 const run=trace(e,()=>direct(e,t,h)).find(x=>x[5]==='观察反击')
 assert(run);equal(run[2],.96);assert(!see(h,'交锋样本'))
})
check('duo-diabel-kibaou',(e,u,v,t)=>{
 equal(stat(e,u).抗性,110);equal(stat(e,u).防御,110)
 near(v,t);e._arPlace(u,'flag','前线令旗',v.位置,3,1,2)
 cast(e,v,'char-kibaou-confront',t)
 assert.equal(see(t,'摊牌质询').turns,3)
})
check('duo-diabel-klein',(e,u,k)=>{
 e._arPlace(u,'flag','前线令旗',u.位置,3,1,2)
 cast(e,k,2,u);assert.equal(fp(u),15)
})
check('duo-keita-sasamaru',(e,u,v,t)=>{
 life(v,.5);cast(e,u,1,v)
 v.位置=p(3,4)
 equal(e._pairCrit(v,t),.12);near(v,t);equal(e._pairCrit(v,t),0)
})
check('duo-sasamaru-ducker',(e,u,d,t)=>{
 u.位置=p(3,4)
 const hits=trace(e,()=>{
  for(let i=0;i<2;i++){
   e._arPlace(d,'beacon','探险标险',t.位置,2)
   e._arTrap(t,t.位置)
  }
 })
 assert.equal(hits.filter(x=>x[5]==='精准补刺').length,1)
})
check('duo-tetsuo-ducker',(e,u,v,t,x)=>{
 e._arDodged(v,t,{});assert(sh(u,'铁扣腰包'))
 x.位置=p(8,8);near(u,t);e._arPush(u,t)
 assert(see(t,'铁锤推离'));equal(modifiers(e,v,t)[0],.15)
})
check('duo-hachiman-komachi',(e,h,k,t)=>{
 cool(h,'char-hachiman-bait',2)
 life(k,.7);e._pairWatch(k);equal(e._exp31Dodge(h,t),.2);assert(sh(h,'深青幸运绳'))
 assert.equal(cool(h,'char-hachiman-bait'),0)
 h._护盾=[];cool(h,'char-hachiman-bait',2);e._场.轮次++;e._pairWatch(k)
 assert(!sh(h,'深青幸运绳'));assert.equal(cool(h,'char-hachiman-bait'),2)
})
check('duo-hachiman-hayato',(e,h,u,t)=>{
 cast(e,u,'char-hayato-aid',h)
 for(const a of [h,u]){
  equal(see(a,'对折战术纸').mods.final,.15)
  mark(e,t,a,'定身');assert(!see(a,'定身'))
 }
})
check('duo-hachiman-saika',(e,h,u,t)=>{
 h.arAttackRound=e._场.轮次;h.arAttackTarget=[t.出场称呼]
 equal(e._pairCrit(u,t),.1)
 u.exp31State.distance=3
 e._exp31After(u,e._arQuote(u,find(u,1),t.位置),{目标:[t],命中单位:[t]},t.位置)
 assert.equal(fp(h),16)
})
check('duo-hachiman-zaimokuza',(e,h,u,t)=>{
 e._arVerify(u,true)
 assert.equal(mp(h),16);equal(modifiers(e,h,t,'暗')[0],.18);equal(modifiers(e,h,t,'光')[0],0)
})
check('duo-hayato-saika',(e,u,v,t)=>{
 assert(see(u,'晨练起步')&&see(v,'晨练起步'))
 e._arDodged(v,t,{});assert(sh(u,'晨练光盾'))
})
check('duo-tomoya-iori cross-tomoya-hitori',(e,u,i,h,t)=>{
 h.bpm=12
 near(i,t);cast(e,i,'char-iori-deal',t);assert(see(u,'双栏预算'))
 cast(e,u,'char-tomoya-spot',h);assert(!see(u,'双栏预算'));assert.equal(mp(h),18)
 assert.equal(h.bpm,12+10+15) // 本人被支援 +10，投射聚光再 +15
})
check('duo-iori-izumi',(e,u,v,t)=>{
 e._arBarrier(u,v,100,'对冲暗盾');assert.equal(sh(v,'对冲暗盾').数值,125)
 mark(e,u,t,'成本透支');equal(modifiers(e,v,t)[0],.16)
})
check('cross-kirito-hachiman',(e,u,h,t)=>{
 e._arDodged(u,t,{});assert.equal(fp(h),10)
 h.位置=p(8,8);e._arDodged(u,t,{});assert.equal(fp(h),18)
 e._arPlace(h,'bait','恶人诱饵',h.位置)
 direct(e,t,h);assert.equal(fp(u),18);assert(!e._arOwned(h,'bait').length)
})
check('cross-agil-iori',(e,a,i,t)=>{
 mark(e,t,t,'保护')
 e._arClean(i,t,1,false);assert.equal(mp(a),16);assert.equal(mp(i),16)
 direct(e,i,t,true);assert.equal(mp(a),16)
 e._场.技能序号++;direct(e,a,t,true)
 assert.equal(mp(a),22);assert.equal(mp(i),22)
})
check('cross-diabel-hayato',(e,u,v,t)=>{
 e._arBarrier(u,v,100,'整队光盾');assert.equal(sh(v,'整队光盾').数值,110)
 e._arBarrier(v,u,100,'公议光盾');assert.equal(sh(u,'公议光盾').数值,117)
 equal(e._arResistance(u,t),.1)
})
check('cross-zaimokuza-ducker',(e,u,d)=>{
 cast(e,d,'char-ducker-beacon',d,p(3,3))
 assert(sh(u,'宣言盾'));assert.equal(see(u,'藏宝设定图').mods.move,1)
})
assert.deepEqual([...checked].sort(),Object.keys(META).sort())
console.log('PASS',checked.size,'artifact effects, including',real.size,'distinct real cast IDs, others tested via event hooks')

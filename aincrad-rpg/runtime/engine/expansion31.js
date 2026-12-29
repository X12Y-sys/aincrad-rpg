// AURORA 66: skill resolution, actor-owned objects, reactions and stage snapshots.
const GBC_DOTS = {
  'dot-nina-scorch':   { name: '灼刺', elem: '火', stat: '攻击', rate: 0.45, relicRate: 0.60, stagger: 6, ownerId: 'char-nina' },
  'dot-momoka-shock': { name: '弦颤', elem: '雷', stat: '攻击', rate: 0.40, relicRate: 0.52, stagger: 8, ownerId: 'char-momoka', splash: true },
  'dot-subaru-bleed':{ name: '蚀锋', elem: '暗', stat: '攻击', rate: 0.42, relicRate: 0.55, stagger: 4, ownerId: 'char-subaru', pen: 0.20, antiHeal: 0.30 },
  'dot-tomo-frost':    { name: '霜蚀', elem: '冰', stat: '魔攻', rate: 0.48, relicRate: 0.62, stagger: 5, ownerId: 'char-tomo', defDown: 0.12 },
  'dot-rupa-erosion':    { name: '震裂', elem: '岩', stat: '攻击', rate: 0.38, relicRate: 0.50, stagger: 10, ownerId: 'char-rupa' },
};

const EXP31_IDS = new Set([
  'char-mana','char-asuna','char-argo','char-sachi','char-lisbeth','char-silica',
  'char-tomori','char-soyo','char-taki','char-rana','char-anon',
  'char-sakiko','char-mutsumi','char-nyamu','char-uika','char-umiri',
  'char-nina','char-momoka','char-subaru','char-tomo','char-rupa',
  'char-kirito','char-klein','char-agil','char-diabel','char-kibaou','char-heathcliff',
  'char-keita','char-tetsuo','char-sasamaru','char-ducker',
  'char-tomoya','char-iori','char-hachiman','char-saika','char-zaimokuza','char-hayato',
]);

const RELIC_MAP = {
 'char-asuna':'artifact-asuna-relic-rapier','char-argo':'artifact-argo-relic-ledger','char-sachi':'artifact-sachi-relic-charm',
 'char-lisbeth':'artifact-lisbeth-relic-hammer','char-silica':'artifact-silica-relic-whistle','char-mana':'artifact-mana-relic-star',
  'char-tomori': 'artifact-tomori-relic-grimoire',
  'char-soyo': 'artifact-soyo-relic-staff',
  'char-taki': 'artifact-taki-relic-aegis',
  'char-rana': 'artifact-rana-relic-daggers',
  'char-anon': 'artifact-anon-relic-rapier',
  'char-sakiko': 'artifact-sakiko-relic-keyboard',
  'char-mutsumi': 'artifact-mutsumi-relic-spool',
  'char-nyamu': 'artifact-nyamu-relic-mirror',
  'char-uika': 'artifact-uika-relic-bow',
  'char-umiri': 'artifact-umiri-relic-spear',
  'char-nina': 'artifact-nina-crimson-greatsword',
  'char-momoka': 'artifact-momoka-silver-sword',
  'char-subaru': 'artifact-subaru-twin-rapiers',
  'char-tomo': 'artifact-tomo-frost-keyboard',
  'char-rupa': 'artifact-rupa-golden-shield',
  'char-kirito': 'artifact-kirito-iron-blade',
  'char-klein': 'artifact-klein-red-katana',
  'char-agil': 'artifact-agil-scale-axe',
  'char-diabel': 'artifact-diabel-banner-sword',
  'char-kibaou': 'artifact-kibaou-fair-blade',
  'char-heathcliff': 'artifact-heathcliff-cross-shield',
  'char-keita': 'artifact-keita-ledger-staff',
  'char-tetsuo': 'artifact-tetsuo-rivet-mace',
  'char-sasamaru': 'artifact-sasamaru-vernier-spear',
  'char-ducker': 'artifact-ducker-scout-daggers',
  'char-tomoya': 'artifact-tomoya-pitch-book',
  'char-iori': 'artifact-iori-chip-staff',
  'char-hachiman': 'artifact-hachiman-max-terminal',
  'char-saika': 'artifact-saika-grip-rapier',
  'char-zaimokuza': 'artifact-zaimokuza-true-blade',
  'char-hayato': 'artifact-hayato-silver-sword',
};

const alive = u => u && u.当前资源?.生命 > 0 && !u.濒死 && !u.downed && !u.永久死亡 && !u.退场;

function countDistinctDots(target) {
  if (!target?.gbcDots) return 0;
  return Object.values(target.gbcDots).filter(d => d && d.turns > 0).length;
}


const OLD_RELIC_ID={
 "char-mutsumi": "artifact-mutsumi-relic-puppet",
 "char-rupa": "artifact-rupa-goldleaf-aegis",
 "char-klein": "artifact-klein-red-nodachi",
 "char-agil": "artifact-agil-brass-axe",
 "char-kibaou": "artifact-kibaou-fair-broadsword",
 "char-heathcliff": "artifact-heathcliff-proto-shield",
 "char-keita": "artifact-keita-blackcat-staff",
 "char-tetsuo": "artifact-tetsuo-rivet-hammer",
 "char-ducker": "artifact-ducker-scout-dagger",
 "char-tomoya": "artifact-tomoya-plan-grimoire",
 "char-iori": "artifact-iori-chip-wand",
 "char-zaimokuza": "artifact-zaimokuza-chuuni-blade",
 "char-hayato": "artifact-hayato-silver-bastard"
}

// Public state is JSON: references to units are stored by encounter name, never by object.
const PACTS={"tomori-mygo-star":["char-tomori",null,["char-tomori","char-soyo","char-taki","char-rana","char-anon"],2,false],"soyo-anon-tea":["char-soyo","char-tomori",["char-soyo","char-anon"],2,false],"soyo-mygo-compass":["char-soyo",null,["char-tomori","char-soyo","char-taki","char-rana","char-anon"],2,false],"taki-umiri-strap":["char-taki","char-tomori",["char-taki","char-umiri"],2,false],"taki-mygo-emblem":["char-taki",null,["char-tomori","char-soyo","char-taki","char-rana","char-anon"],2,false],"rana-taki-candy":["char-rana","char-tomori",["char-rana","char-taki"],2,false],"rana-mygo-pick":["char-rana",null,["char-tomori","char-soyo","char-taki","char-rana","char-anon"],2,false],"anon-mygo-ribbon":["char-anon",null,["char-tomori","char-soyo","char-taki","char-rana","char-anon"],2,false],"sakiko-ave-baton":["char-sakiko",null,["char-sakiko","char-mutsumi","char-nyamu","char-uika","char-umiri"],2,false],"mutsumi-soyo-teacup":["char-mutsumi","char-sakiko",["char-mutsumi","char-soyo"],2,false],"mutsumi-ave-badge":["char-mutsumi",null,["char-sakiko","char-mutsumi","char-nyamu","char-uika","char-umiri"],2,false],"nyamu-mutsumi-ribbon":["char-nyamu","char-sakiko",["char-nyamu","char-mutsumi"],2,false],"nyamu-kana-clip":["char-nyamu","char-sakiko",["char-nyamu","char-oshi-kana"],2,false],"nyamu-ave-ticket":["char-nyamu",null,["char-sakiko","char-mutsumi","char-nyamu","char-uika","char-umiri"],2,false],"uika-ave-crest":["char-uika",null,["char-sakiko","char-mutsumi","char-nyamu","char-uika","char-umiri"],2,false],"umiri-nyamu-pick":["char-umiri","char-sakiko",["char-umiri","char-nyamu"],2,false],"umiri-ave-pin":["char-umiri",null,["char-sakiko","char-mutsumi","char-nyamu","char-uika","char-umiri"],2,false],"togenashi-emblem":["char-nina",null,["char-nina","char-momoka","char-subaru","char-tomo","char-rupa"],3,true],"nina-band-badge":["char-nina",null,["char-nina","char-momoka","char-subaru","char-tomo","char-rupa"],3,false],"momoka-band-strap":["char-momoka",null,["char-nina","char-momoka","char-subaru","char-tomo","char-rupa"],3,false],"subaru-band-pin":["char-subaru",null,["char-nina","char-momoka","char-subaru","char-tomo","char-rupa"],3,false],"tomo-band-tuner":["char-tomo",null,["char-nina","char-momoka","char-subaru","char-tomo","char-rupa"],3,false],"rupa-band-apron":["char-rupa",null,["char-nina","char-momoka","char-subaru","char-tomo","char-rupa"],3,false],"sao-vanguard-badge":["char-kirito",null,["char-kirito","char-klein","char-agil","char-diabel","char-kibaou","char-heathcliff"],2,true],"blackcat-bell":["char-keita","char-kirito",["char-keita","char-tetsuo","char-sasamaru","char-ducker"],2,true],"cross-roundtable-note":["char-hachiman","char-kirito",["char-hachiman","char-hayato","char-saika","char-zaimokuza","char-tomoya","char-iori"],2,true]}
// Cooperative gear: stable owner, partner, relation gate, label and in-battle description.
const PAIR_RULES={
  "tomori-love-pebble":["char-tomori","player",1,"系着星绳的透明小石子","玩家拿到星石时，增益延至 2 回合，获得相当于灯 65% 魔攻的护盾。\n玩家生命不高于 60% 时，灯在附近放星石，两人各回 6 专注。每轮 1 次。"],
  "soyo-tomori-pebble":["char-tomori","char-soyo",0,"浸过雨水的淡蓝小石","素世为灯落锚或恢复生命时，自己回复 8 MP。\n灯发动群体共鸣后，素世下一个水盾加厚 20%。"],
  "tomori-anon-bandaid":["char-tomori","char-anon",0,"粉色星星创可贴盒","爱音拿到星石，移动 +1 格、暴击率 +12%，持续 1 回合。\n灯同时回复 6 专注。每轮 1 次。"],
  "tomori-taki-notebook":["char-tomori","char-taki",0,"写满节拍批注的歌词本","立希在灯 2 格内护卫或破盾时，灯在立希身旁放 1 颗星石。\n灯回复 6 MP。每轮 1 次。"],
  "tomori-sakiko-sheet":["char-tomori","char-sakiko",0,"被雨水打湿的旧谱页","祥子咏唱时，灯自动递星优先选她。星石让她免疫常规减益 1 回合。\n咏唱完成后，灯回复 10 专注。每轮 1 次。"],
  "soyo-love-ribbon":["char-soyo","player",1,"淡青丝绒蝴蝶发带","玩家身上有素世的水影锚点时，双攻 +12%，受到的伤害降低 10%。\n触发回溯或每轮首次清泉时，玩家回复 8 专注，免疫常规减益 1 回合。"],
  "taki-love-drumstick":["char-taki","player",1,"刻着暗纹的紫黑鼓棒吊坠","相距不超过 2 格，玩家共享立希自身减伤效果的 35%。\n立希援护玩家时，玩家回复 10 专注，双攻 +15%，持续 1 回合。"],
  "rana-love-bell":["char-rana","player",1,"金蓝双色猫铃铛项圈","乐奈贴咬后，3 格内的玩家回复 6 专注，速度 +12%，持续 1 回合。\n玩家直击「有趣」目标时，伤害 +15%。每轮 1 次。"],
  "rana-tomori-parfait":["char-tomori","char-rana",0,"抹茶芭菲玻璃勺","乐奈拿到星石时，暴击伤害 +25%，持续 1 回合。\n灯发动群体共鸣后，乐奈可再次贴咬。每轮 1 次。"],
  "anon-love-hairpin":["char-anon","player",1,"黑金交叉星星发夹","爱音点名玩家时，玩家终伤 +12%，获得相当于爱音 75% 攻击的护盾。\n玩家击杀或破盾，爱音回复 8 专注。每轮 1 次。"],
  "sakiko-love-cufflink":["char-sakiko","player",1,"蓝宝石五线谱袖扣","咏唱中相距不超过 3 格，祥子暴击率 +12%。玩家直击或承受直击，每次行动各回 8 专注。\n咏唱完成后，5 格内的玩家速度 +15%，获得相当于祥子 90% 魔攻的护盾。"],
  "mutsumi-love-cucumber":["char-mutsumi","player",1,"系着绿丝带的小黄瓜书签","睦以人偶形态持有 4 丝开始回合，全队各回 6 专注、6 MP。\n墨提斯落幕后保留 1 丝。"],
  "mutsumi-sakiko-ribbon":["char-sakiko","char-mutsumi",0,"褪色的青黑琴键丝带","祥子咏唱时，2 格内的人偶分担伤害，睦额外获得 1 丝。每轮 1 次。\n咏唱完成后，祥子 3 格内每个人偶各传导 1 道雷丝震。"],
  "nyamu-love-charm":["char-nyamu","player",1,"紫晶猫耳镜头吊坠","玩家成为若麦的聚光焦点后，终伤 +10%，回合初回复 6 MP 和 6 专注。\n触发若麦追击后，玩家获得相当于她 70% 魔攻的护盾。每轮 1 次。"],
  "nyamu-sakiko-lens":["char-sakiko","char-nyamu",0,"金边五线谱滤镜","若麦聚焦咏唱中的祥子，祥子的护盾承伤或她主动加速咏唱时，若麦追击最近的敌人。\n祥子回复 8 MP。每轮 1 次。"],
  "uika-love-pendant":["char-uika","player",1,"金星双羽吊坠","初华回合初，玩家在她 4 格内或有疗愈星羽时，两人各回 6 专注。\n玩家直击星蚀标靶，伤害 +15%。每轮 1 次。"],
  "sakiko-uika-star":["char-sakiko","char-uika",0,"金线星夜胸针","祥子咏唱时，初华使用主动技，使祥子回复 8 MP，当前咏唱倍率提高 10 个百分点。\n咏唱完成后，初华回复 10 专注。"],
  "umiri-love-band":["char-umiri","player",1,"银蓝编织腕带","相距不超过 3 格，玩家受到的伤害降低 12%。\n玩家承受直击，海铃免费拦截 1 次，不扣常规警戒次数。每轮 1 次。"],
  "nina-scarf-pin":["char-nina","player",1,"赤红微光别针","玩家攻击带「灼刺」的敌人时，终伤 +12%。\n仁菜替玩家挡下畏缩或敷衍类减益。每轮 1 次。"],
  "momoka-pick-charm":["char-momoka","player",1,"磨圆边角的旧拨片吊坠","相距不超过 3 格，双方各自在回合初恢复 8% 生命和 5 专注。\n弦颤优先传向玩家本轮已命中的敌人。"],
  "subaru-alley-ring":["char-subaru","player",1,"银色细环发扣","两人夹击同一敌人时，双方闪避率 +15%，持续 1 回合。\n延长目标剩余时间最短的一种持续伤害 1 回合，最长 3 回合。每轮 1 次。"],
  "tomo-metronome-key":["char-tomo","player",1,"冰蓝节拍琴键吊坠","玩家在霜蚀音域内开始回合，回复 6 MP，获得 15% 最大生命的冰盾。\n智使用校音时，额外为玩家清除 1 个常规减益。"],
  "rupa-ginger-cup":["char-rupa","player",1,"绘着金叶的陶制暖杯","玩家生命不高于 65% 时，RUPA 为其恢复 20% 生命，施加 35% 最大生命的岩盾。每场 1 次。\n两人攻击震裂目标的首次回血提高到 15%。"],
  "duo-nina-momoka":["char-nina","char-momoka",0,"雨夜双色拨片扣","桃香传导弦颤后，仁菜获得「双色拨片」。\n下一次引爆技伤害 +18%，不消耗专注。试放不消耗拨片。"],
  "duo-tomo-rupa":["char-tomo","char-rupa",0,"同住钥匙金叶铃","队友在霜蚀音域内、身上有 RUPA 的护盾时，回合初恢复 8% 生命。\n智同时回复 4 MP。"],
  "duo-nina-subaru":["char-nina","char-subaru",0,"红紫交织腕带","昴延长持续伤害时，把「灼刺」剩余时间补到至少 2 回合。\n仁菜每次成功引爆，昴回复 6 专注。"],
  "duo-momoka-rupa":["char-momoka","char-rupa",0,"铜色开瓶器挂坠","相距不超过 3 格，两人受到的伤害降低 12%。\nRUPA 成功治疗后，桃香本轮传导上限 +1。"],
  "duo-subaru-tomo":["char-subaru","char-tomo",0,"双色节拍耳夹","敌人位于霜蚀音域内时，昴的「蚀锋」穿防提高到 30%。\n智攻击该敌人时，暴击率 +12%。"],
  "duo-nina-tomo":["char-nina","char-tomo",0,"赤蓝双弦音标","仁菜站在霜蚀音域内攻击带有「霜蚀」的敌人时，额外结算 1 次 60% 强度的霜蚀伤害。\n额外结算不缩短剩余回合。"],
  "cross-nina-hitori":["char-nina","char-hitori",0,"红粉拨片交换盒","一里的 BPM 达到 40，仁菜终伤 +15%。\n仁菜每次成功引爆持续伤害，一里额外获得 10 BPM。"],
  "cross-momoka-kikuri":["char-momoka","char-kikuri",0,"刻字铝罐拉环徽","两人攻击带减益或持续伤害的敌人时，暴击率 +15%。\n桃香每轮传导上限 +1。"],
  "cross-tomo-pasan":["char-tomo","char-pa-san",0,"紫冰双晶校准器","霜蚀音域内，敌人受到的持续伤害额外提高 10 个百分点。\nPA 小姐为智回复 MP 时，回复量 +25%。"],
  "kirito-bread-charm":["char-kirito","player",0,"草坡分享的半块干面包护符","玩家与桐人共享「实测样本」。玩家命中样本时，穿透 +15%，暴击率 +18%，桐人持圣物时提高至 25%。\n玩家受击后生命不高于 30%，桐人切步救援，清除 1 个移动限制并让玩家闪避率 +35%。每场 1 次。"],
  "klein-pizza-ticket":["char-klein","player",0,"欠一顿热披萨的酒馆兑换券","相距不超过 3 格即可触发并肩热浪。\n各自首次将被直击击倒时获得 35% 最大生命的火盾。每人每场 1 次。"],
  "agil-ledger-seal":["char-agil","player",0,"商业街长期赊账信用印","玩家直击带「明账估价」的目标时，回复 6 MP。同次行动对同一人只回复 1 次。\n战后补给折扣需城镇结算支持，战棋不扣除药水。"],
  "diabel-draft-notes":["char-diabel","player",0,"折角涂改的演讲草稿","玩家带着「行动排程」命中敌人，两人各额外回复 6 专注。\n玩家在令旗 2 格内，受到的常规控制缩短 1 回合。"],
  "kibaou-ale-mug":["char-kibaou","player",0,"磕掉一角的公平麦酒杯","玩家攻击受「摊牌质询」影响的敌人时，暴击率 +18%。\n玩家为牙王补盾时，牙王回复 10 专注。"],
  "heathcliff-ember-piece":["char-heathcliff","player",0,"炉火余烬黑曜棋子","希兹克利夫正面格挡成功时，玩家获得「观察样本」。\n下一次攻击必定命中，终伤 +15%。用后消失。"],
  "keita-five-pouch":["char-keita","player",0,"五格帆布住宿零钱袋","启太点名时，玩家自动加入连线，不占队友名额。\n连线期间，启太替玩家解除新受到的常规控制。"],
  "tetsuo-hemp-wrap":["char-tetsuo","player",0,"防滑麻绳搬运护腕","相距不超过 2 格，玩家免疫击退，物防 +12%。\n铁雄替队友分担伤害后，自己恢复 12% 生命。"],
  "sasamaru-red-manual":["char-sasamaru","player",0,"红笔批注的药水说明书","玩家使用治疗或增益技能时，笹丸回复 6 专注。\n两人相距不超过 2 格，且都在目标 2 格内时，破韧 +15%。"],
  "ducker-sealed-ledger":["char-ducker","player",0,"贴着封条的差价记事本","玩家踩到「探险标险」后，闪避率 +15%，持续 1 回合。\n达卡绕后攻击时，暴击率 +12%。"],
  "tomoya-sticky-folder":["char-tomoya","player",0,"贴满便利贴的跨界情报夹","玩家成为「主角聚光」的目标后，伤害 +10%。\n伦也调度友方后，自己获得 30% 最大生命的光盾。"],
  "iori-fair-contract":["char-iori","player",0,"不把人当数字的对等契约","伊织置换筹码后，玩家回复 6 MP，终伤 +12%，持续 2 回合。\n玩家攻击「成本透支」目标时，暴击率 +12%。"],
  "hachiman-sweet-can":["char-hachiman","player",0,"拉环未丢的温热甜饮罐","八幡布置诱饵时，玩家回复 10 专注，穿透 +15%。\n诱饵存在时，玩家替八幡分担 20% 的单体直击伤害。"],
  "saika-drill-timer":["char-saika","player",0,"清晨双人训练计时表","首回合双方移动各 +1 格。\n每回合首次夹击同一目标时，另一人发动 60% 风属性协攻。"],
  "zaimokuza-draft-book":["char-zaimokuza","player",0,"翻皱的奇幻设定草稿本","材木座护卫玩家后，两人各回复 10 专注。\n玩家击杀或击破受威吓的敌人时，材木座刷新宣言盾。"],
  "hayato-wrist-band":["char-hayato","player",0,"退场后卸下的深蓝护腕","叶山给玩家「急救报位」后，冷却缩短 1 回合，双方终伤 +12%，持续 2 回合。\n「骑士拦截」选中玩家时，改由玩家为叶山分担 20% 单体直击伤害。"],
  "duo-kirito-klein":["char-kirito","char-klein",0,"黑红交叉护腕带","克莱因触发并肩热浪时，桐人回复 6 专注，暴击率 +10%，持续 1 回合。\n同一次行动只触发 1 次。"],
  "duo-kirito-agil":["char-kirito","char-agil",0,"钢印情报交换牌","桐人攻击「明账估价」目标时，破韧 +25%。\n艾基尔获得 10% 减伤，持续 1 回合。"],
  "duo-kirito-heathcliff":["char-kirito","char-heathcliff",0,"试作双剑纹铁徽","桐人绕后命中时，希兹克利夫获得「交锋样本」。\n下一次观察反击伤害 +20%，随后消耗样本。"],
  "duo-diabel-kibaou":["char-diabel","char-kibaou",0,"蓝红双签公示牌","牙王在令旗范围内施加「摊牌质询」，持续时间延长 1 回合。\n迪亚贝尔双防 +10%。"],
  "duo-diabel-klein":["char-diabel","char-klein",0,"铜制集合哨","克莱因使用「疾步援护」后，令旗 2 格内的友方各回复 5 专注。"],
  "duo-keita-tetsuo":["char-keita","char-tetsuo",0,"黑猫双结麻绳","铁雄处于「稳脚扎根」时，启太点名连线的队友实际承受的分摊伤害再降低 10%。"],
  "duo-keita-sasamaru":["char-keita","char-sasamaru",0,"双页药水清单","启太使用恢复技后，笹丸对恰好 2 格外敌人的暴击率 +12%，持续 1 回合。"],
  "duo-sasamaru-ducker":["char-sasamaru","char-ducker",0,"黄绿双色路标","敌人踩中「探险标险」，且与笹丸恰好相距 2 格，笹丸免费补 1 次精准刺击。每轮 1 次。"],
  "duo-tetsuo-ducker":["char-tetsuo","char-ducker",0,"铁扣探险腰包","达卡闪避后，铁雄获得 20% 最大生命的岩盾。\n达卡攻击刚被铁雄击退的敌人时，终伤 +15%。"],
  "duo-hachiman-komachi":["char-hachiman","char-komachi",0,"小町编的深青幸运绳","小町生命不高于 70%，八幡闪避率 +20%。\n首次触发时重置恶人诱饵的冷却，并为八幡补 45% 最大生命的护盾。每场 1 次。"],
  "duo-hachiman-hayato":["char-hachiman","char-hayato",0,"黑白对折战术纸","叶山为八幡急救报位后，两人终伤 +15%，免疫常规控制，持续 1 回合。"],
  "duo-hachiman-saika":["char-hachiman","char-saika",0,"白绿双色护腕","彩加触发清风连拍，八幡回复 6 专注。\n两人夹击同一目标时，暴击率 +10%。"],
  "duo-hachiman-zaimokuza":["char-hachiman","char-zaimokuza",0,"写满批注的废稿纸","材木座切入「务实核验」后，八幡回复 6 MP，暗属性伤害 +18%，持续 2 回合。"],
  "duo-hayato-saika":["char-hayato","char-saika",0,"双线训练秒表","首回合两人移动各 +1 格。\n彩加闪避并反刺后，叶山获得 15% 最大生命的光盾。"],
  "duo-tomoya-iori":["char-tomoya","char-iori",0,"双栏预算企划夹","伊织置换筹码后，伦也获得「双栏预算」。\n下一次主角聚光额外为目标回复 8 MP，不叠加。"],
  "duo-iori-izumi":["char-iori","char-izumi",0,"银边速写书签","出海攻击「成本透支」目标时，终伤 +16%。\n伊织为出海施加的护盾加厚 25%。"],
  "cross-kirito-hachiman":["char-kirito","char-hachiman",0,"灰黑双环定位牌","桐人独行闪避时，八幡回复 8 专注。\n八幡触发底线反制时，桐人回复 8 专注。"],
  "cross-agil-iori":["char-agil","char-iori",0,"双印记交易契约","艾基尔或伊织破盾、驱散敌方增益成功后，全队回复 6 MP。\n同一次行动只结算 1 次。"],
  "cross-diabel-hayato":["char-diabel","char-hayato",0,"银蓝双翼徽章","迪亚贝尔与叶山的群体光盾加厚 10%。\n全队异常抵抗 +10%。"],
  "cross-zaimokuza-ducker":["char-zaimokuza","char-ducker",0,"手绘藏宝设定图","达卡放置「探险标险」后，材木座移动 +1 格，刷新宣言盾。"],
  "cross-tomoya-hitori":["char-tomoya","char-hitori",0,"空白乐谱手账页","伦也把「主角聚光」交给一里时，在一里自身的支援收益之外，额外获得 15 BPM。"]
}
const GROUP_TEXT={"tomori-mygo-star":["五芒星灯徽章","开局时，灯在身边放下 2 颗微光星石。\n拾取或收到星石时，全队回复 3 专注。每轮 1 次。"],"soyo-anon-tea":["红茶与草莓气泡水杯垫","爱音切入命中后，若生命不高于 70%，素世免费为她施加相当于 65% 魔攻的琉璃水盾。\n护盾持续 1 回合，每轮 1 次。"],"soyo-mygo-compass":["迷途星辰银怀表","开局时，素世为生命比例最低的另一名 MyGO 成员施加水影锚点。"],"taki-umiri-strap":["花咲川双色琴带扣","相距不超过 3 格时，双方各减伤 8%。\n一方破盾或触发防守反击时，另一方回复 6 专注。每轮 1 次。"],"taki-mygo-emblem":["紫雷铁壁鼓徽","开局时，立希双防 +20%，减伤 +12%，持续 2 回合。"],"rana-taki-candy":["柠檬味抹茶糖盒","乐奈在立希 3 格内受击或触发贴咬后，立希回复 6 专注，获得相当于双防均值 35% 的护盾。每轮 1 次。"],"rana-mygo-pick":["猫爪异色拨片","开局时，乐奈免费标记生命上限最高的敌人为「有趣」。\n该敌人撤离或攻击其他人时，可能触发贴咬。"],"anon-mygo-ribbon":["粉金安可乐队徽章","开局时，所有在场的 MyGO 成员速度 +10%。\n爱音获得「冲劲」，持续 1 回合。"],"sakiko-ave-baton":["暗金假面指挥胸饰","开局时，祥子直接进入弯月咏唱。\n首次施放必杀后，在场的 Ave Mujica 成员各回复 10 专注和 8 MP。"],"mutsumi-soyo-teacup":["月之森双耳陶瓷茶匙","素世治疗或保护睦，或照顾人偶 1 格内的友方时，睦额外获得傀丝或延长人偶持续时间。每轮 1 次。"],"mutsumi-ave-badge":["Ave Mujica 暗金假面徽章","人偶分担范围扩大到 3 格。\n睦首次掀幕时，其他在场的 Ave Mujica 成员各回复 6 专注。"],"nyamu-mutsumi-ribbon":["紫翠双色镜头擦布","人偶分担伤害时，若麦发动 60% 暗属性追击。\n墨提斯以单体必杀击杀或破盾，两人各回 8 专注。两种效果每轮各 1 次。"],"nyamu-kana-clip":["星形导演场记发夹","若麦对敌方焦点追击后，加奈对该目标的伤害 +12%。\n两人各回复 4 专注。每轮 1 次。"],"nyamu-ave-ticket":["Amoris 鎏金演出通行证","开局时，若麦聚焦主攻最高的另一名 Ave Mujica 成员。\n若麦必杀后，乐队成员暴击率 +10%，持续 1 回合。"],"uika-ave-crest":["Doloris 星夜假面胸饰","初华施放必杀后，额外为全队每人清除 1 个常规减益。"],"umiri-nyamu-pick":["双色金属拨片","海铃反击命中若麦聚焦的敌人后，若麦回复 6 专注。\n若麦的下一次追击额外造成 6 点失衡。每轮 1 次。"],"umiri-ave-pin":["Timoris 银枪假面领针","开局时，海铃自动展开冷锋警戒区，持续 2 回合。"],"togenashi-emblem":["赤黑棘刺五芒乐队徽","开局对生命上限最高的敌人施加 1 种在场成员的持续伤害，持续 2 回合。\n目标身上同时有 4 种以上持续伤害时，全队对其终伤 +15%。"],"nina-band-badge":["赤红竖指乐队铭章","仁菜首次施加的「灼刺」延长至 3 回合。\n必杀引爆倍率由 120% 提高到 130%。"],"momoka-band-strap":["旧皮吉他背带扣","弦颤传导范围从 2 格扩大到 3 格。\n每回合首次传导，桃香额外回复 4 专注。"],"subaru-band-pin":["双星裂痕胸针","昴绕后命中时，攻击最高的另一名队友暴击率 +8%，持续 1 回合。"],"tomo-band-tuner":["银蓝音叉发夹","刺刺成员站在霜蚀音域内时，技能 MP 消耗降低 15%。"],"rupa-band-apron":["金叶刺绣护腕巾","全队开局获得相当于各自 20% 最大生命的金叶岩盾。\n全队异常抵抗 +15%。"],"sao-vanguard-badge":["起始之街联防铜徽","开局全队获得相当于各自 15% 最大生命的护盾，持续 1 回合。\n破盾或破韧时全队回复 4 专注，同一行动只结算 1 次。"],"blackcat-bell":["平安夜归队铜铃","点名连线的分担比例提升到 25%，全队异常抵抗 +15%。\n胜利后，存活队友恢复 10% 生命。"],"cross-roundtable-note":["跨界战术推演备忘录","全队技能 MP 消耗降低 10%。\n每回合首次成功净化或驱散后，全队回复 6 专注。"]}
const LINK_LIMITS={"tomori-love-pebble":[["联动·小石子","凝星","round"]],"tomori-anon-bandaid":[["联动·星星创可贴","拾星","round"]],"tomori-taki-notebook":[["联动·节拍批注","落星","round"]],"tomori-sakiko-sheet":[["联动·落雷回响","回响","round"]],"soyo-love-ribbon":[["联动·清泉首触","清泉","round"]],"rana-love-bell":[["联动·猫铃追击","增伤","round"]],"rana-tomori-parfait":[["联动·猫爪与星石","刷新","round"]],"anon-love-hairpin":[["联动·爱音喝彩","喝彩","round"]],"mutsumi-sakiko-ribbon":[["联动·未断的弦","额外傀丝","round"]],"nyamu-love-charm":[["联动·紫晶猫耳","护盾","round"]],"nyamu-sakiko-lens":[["联动·掩护镜光","镜光","round"]],"uika-love-pendant":[["联动·金星标靶","追击","round"]],"umiri-love-band":[["联动·冰蓝拦截","拦截","round"]],"nina-scarf-pin":[["联动·直言","抵抗","round"]],"subaru-alley-ring":[["联动·巷口夹击","夹击","round"]],"rupa-ginger-cup":[["联动·金叶热姜茶","救援","battle"]],"kirito-bread-charm":[["联动·第二退路","切步","battle"]],"klein-pizza-ticket":[["联动·并肩火盾·@","火盾","battle"]],"saika-drill-timer":[["联动·清风夹击","协攻","turn"]],"duo-sasamaru-ducker":[["联动·双色路标","补刺","round"]],"duo-hachiman-komachi":[["联动·兄妹提醒","刷新","battle"]],"tomori-mygo-star":[["微光同伴","全队回复","round"]],"soyo-anon-tea":[["红茶","补盾","round"]],"taki-umiri-strap":[["搭档协防","回馈","round"]],"rana-taki-candy":[["猫爪糖","守望","round"]],"sakiko-ave-baton":[["终幕合奏","终幕","battle"]],"mutsumi-soyo-teacup":[["茶杯","茶杯","round"]],"mutsumi-ave-badge":[["掀幕","掀幕","battle"]],"nyamu-mutsumi-ribbon":[["抓拍","抓拍","round"],["同台谢幕","谢幕","round"]],"nyamu-kana-clip":[["镜头指导","聚焦","round"]],"umiri-nyamu-pick":[["冷锋抓拍","追击","round"]],"momoka-band-strap":[["弦颤","传导","turn"]],"cross-roundtable-note":[["圆桌","回馈","turn"]]}
const PAIR_NAMES={"char-kirito":"桐人","char-asuna":"亚丝娜","char-klein":"克莱因","char-agil":"艾基尔","char-argo":"阿尔戈","char-diabel":"迪亚贝尔","char-kibaou":"牙王","char-heathcliff":"希兹克利夫","char-sachi":"幸","char-lisbeth":"莉兹贝特","char-silica":"西莉卡","char-keita":"启太","char-tetsuo":"铁雄","char-sasamaru":"笹丸","char-ducker":"达卡","char-tomori":"高松灯","char-anon":"千早爱音","char-rana":"要乐奈","char-soyo":"长崎素世","char-taki":"椎名立希","char-sakiko":"丰川祥子","char-mutsumi":"若叶睦","char-uika":"三角初华","char-umiri":"八幡海铃","char-nyamu":"祐天寺若麦","char-mana":"真奈","char-nina":"井芹仁菜","char-momoka":"河原木桃香","char-subaru":"安和昴","char-tomo":"海老塚智","char-rupa":"RUPA","char-hitori":"后藤一里","char-nijika":"伊地知虹夏","char-ryo":"山田凉","char-ikuyo":"喜多郁代","char-seika":"伊地知星歌","char-kikuri":"广井菊理","char-pa-san":"PA小姐","char-tomoya":"安艺伦也","char-megumi":"加藤惠","char-eriri":"泽村·斯宾塞·英梨梨","char-utaha":"霞之丘诗羽","char-izumi":"波岛出海","char-iori":"波岛伊织","char-michiru":"冰堂美智留","char-hachiman":"比企谷八幡","char-yukino":"雪之下雪乃","char-yui":"由比滨结衣","char-iroha":"一色彩羽","char-komachi":"比企谷小町","char-shizuka":"平冢静","char-saika":"户冢彩加","char-zaimokuza":"材木座义辉","char-hayato":"叶山隼人","char-haruno":"雪之下阳乃","char-yumiko":"三浦优美子","char-saki":"川崎沙希","char-hina-ebina":"海老名姬菜","char-akane":"黑川赤音","char-oshi-ai":"星野爱","char-oshi-aqua":"星野阿库娅","char-oshi-ruby":"星野露比","char-oshi-kana":"有马加奈","char-oshi-mem":"MEM啾","char-oshi-miyako":"齐藤美弥子","char-oshi-frill":"不知火芙莉露"}

const team5=new Set(['asuna','argo','sachi','lisbeth','silica'])
const key=u=>u?.档案ID?.replace(/^char-/,'')||''
const same=(a,b)=>!!a&&!!b&&a.列===b.列&&a.行===b.行
const gap=(a,b)=>!a||!b?99:Math.abs(a.列-b.列)+Math.abs(a.行-b.行)
const sq=(a,b)=>!a||!b?99:Math.max(Math.abs(a.列-b.列),Math.abs(a.行-b.行))
const hp=u=>u?.当前资源?.生命/Math.max(1,u?.常态数值?.最大生命||1)
const shield=u=>(u?._护盾||[]).reduce((a,x)=>a+x.数值,0)
const mark=(u,name)=>u?.arMarks?.find(x=>x.name===name&&x.turns>0)
const has=(u,name)=>!!mark(u,name)
const effect=(u,prop)=>u?.arMarks?.reduce((sum,m)=>sum+(Number(m.mods?.[prop])||0),0)||0
const bad=u=>u?.arMarks?.some(x=>x.bad)||countDistinctDots(u)>0||u?.状态?.some(x=>x.生效&&(x.类别==='减益'||x.状态类型==='减益'||x.负面==='是'))
const good=u=>u?.arMarks?.some(x=>!x.bad)||u?.状态?.some(x=>x.生效&&(x.类别==='增益'||x.状态类型==='增益'))
const marked=u=>has(u,'空隙标定')||has(u,'悬赏核验')||has(u,'暴露')
const pos=(列,行)=>({列,行})
const name=v=>v?.出场称呼
const unique=a=>Array.from(new Set(a.filter(Boolean)))
const me=u=>u.exp31State??={}
const vit=u=>u?.常态数值?.最大生命||0
const tough=u=>((u.防御||0)+(u.抗性||0))*.5
const unmark=(u,n)=>{if(u?.arMarks)u.arMarks=u.arMarks.filter(v=>v.name!==n)}
const hostile=(u,t)=>alive(t)&&t.阵营!==u.阵营
const smallMob=t=>t?.体型!==2&&!/首领|BOSS|领主|Boss/.test(t?.等阶||'')
const dotMap=Object.fromEntries(Object.entries(GBC_DOTS).map(([id,s])=>[s.ownerId.slice(5),id]))
const control=/麻痹|恐惧|沉默|定身|束缚|晕眩|眩晕|减速|迟滞|锁定|混乱|恐慌|慌乱|嘲讽|畏缩|冻结|睡眠|魅惑/
const isSpec=s=>s?.标签?.includes('03专属技')
const ok=(condition,reason)=>{if(!condition)throw new Error(reason)}
const pick=({pos,kind},q)=>kind==='barrier'?sq(pos,q)<1:gap(pos,q)<1
const scale=(n,min,max)=>Math.max(min,Math.min(max,n))
const uses=(u,k,round,cap=1)=>{
 if(!u)return false
 const s=u.arBudget??={}
 if(s[k]?.round!==round)s[k]={round,count:0}
 if(s[k].count>=cap)return false
 s[k].count++;return true
}
const shieldBoost={taki:.9,anon:.8,umiri:1.15}
export function expansion31Rules(M){
 const dist=(a,b)=>a?.位置&&b?.位置?M.单位距(a,b):99
 return class{
  _arTeam(u,range=99,exclude=false){
    return (this._场?.单位||[]).filter(v=>alive(v)&&u.阵营===v.阵营&&(!exclude||v!==u)&&dist(u,v)<=range)
  }
  _arLow(u,range=99,exclude=true){
    return this._arTeam(u,range,exclude).sort((a,b)=>hp(a)-hp(b)||dist(u,a)-dist(u,b))[0]
  }
  _arFoes(u,range=99){
    return (this._场?.单位||[]).filter(v=>hostile(u,v)&&dist(u,v)<=range).sort((a,b)=>dist(u,a)-dist(u,b))
  }
  _arUnit(n){return n&&this._场?.单位?.find(x=>name(x)===n)}
  _arMate(u,k){return this._场?.单位?.find(v=>v.阵营===u.阵营&&key(v)===k&&alive(v))}
  _arMark(u,t,n,turns=2,mods={},negative=false,details='',protectedMark=false){
    if(!alive(t)||!turns)return
    if(negative&&this._pairWard(t,u,n))return
    if(negative&&control.test(n)){
      if(this._arImmune(t,{名称:n},u))return
      turns=this._arShortenControl(t,n,turns,u)
      if(!turns)return
    }
    unmark(t,n)
    if(negative&&control.test(n))this._arControlled(t,u,n)
    const b={newTurn:this._场.当前行动者===name(t)?t._回合:-1,name:n,owner:name(u),ownerId:u.档案ID,turns,mods,bad:negative,details,locked:protectedMark,seq:this._场.技能序号}
    ;(t.arMarks??=[]).push(b)
    this._事件({类型:negative?'减益':'增益',行动者:name(u),目标:name(t),名称:n,状态名称:n,持续回合:turns})
    return b
  }
  _arClean(u,t,limit=1,negative=true,pattern=null){
    if(!alive(t))return 0
    let n=0
    const hit=x=>!pattern||pattern.test(x)
    for(const m of [...(t.arMarks||[])])if(n<limit&&m.bad===negative&&!m.locked&&hit(m.name)){unmark(t,m.name);n++}
    for(const m of [...(t.状态||[])])if(n<limit&&m.可驱散!=='否'&&m.可净化!=='否'&&m.可驱散!==false&&m.可净化!==false&&m.生效&&hit(m.名称)&&
      (negative?(m.负面==='是'||[m.类别,m.状态类型,m.类型].includes('减益')||control.test(m.名称)):([m.类别,m.状态类型,m.类型].includes('增益')||/隐蔽|隐身|闪避提升/.test(m.名称)))){
      if(m.被动||m.固有被动||m.名称==='濒死')continue
      this._解除(t,m,{目标:[t],攻击者:u});n++
    }
    if(negative&&!pattern)for(const [id,s] of Object.entries(t.gbcDots||{}))if(n<limit&&s.turns>0){delete t.gbcDots[id];n++}
    if(n&&this._arPact(u,'cross-roundtable-note')&&this._arSpendPact('圆桌',this._场.回合序号))this._arPactFocus(u,6,'圆桌同席')
    if(n&&!negative&&u.阵营!==t.阵营&&this._场?.arPacts?.pairs)this._pairRefund(u)
    if(n)this._事件({类型:negative?'净化':'驱散',行动者:name(u),目标:name(t),数值:n})
    return n
  }
  _arRestore(u,t,life=0,mp=0,fp=0,source=''){
    if(!alive(t))return
    const ctx={攻击者:u,目标:[t],技能序号:this._场.技能序号}
    if(life>0&&hp(t)<1)this._arPuppetWater(u,t)
    if(life>0&&hp(t)<1&&this._场?.arPacts?.pairs){
      if(key(u)==='soyo')this._pairAnchor(u,t)
      if(key(u)==='rupa'){
        const m=this._pair(u,'duo-momoka-rupa')
        if(m)me(m).arcRound=this._场.轮次
      }
    }
    for(const [k,n] of [['生命',life],['魔力',mp],['专注值',fp]])if(n>0)this._恢复(t,k,Math.round(n),ctx,source||name(u))
  }
  _arBarrier(u,t,amount,title,turns=2){
    if(!(amount>0)||!alive(t)||has(t,'摊牌质询'))return
    if(this._场?.arPacts?.pairs){
      if(key(u)==='soyo'&&/水盾|水幕|回护/.test(title)&&has(u,'水色余韵')&&this._pair(u,'soyo-tomori-pebble')){amount*=1.20;unmark(u,'水色余韵')}
      if(key(u)==='iori'&&this._pair(u,'duo-iori-izumi')===t)amount*=1.25
      if(['diabel','hayato'].includes(key(u))&&this._pair(u,'cross-diabel-hayato')&&/整队光盾|共识|公议光盾|骑士光盾|指挥|统领/.test(title))amount*=1.10
      if(key(u)==='player'&&this._pair(u,'kibaou-ale-mug')===t)this._pairRestore(u,t,10)
    }
    const n=Math.max(1,Math.round(amount*(key(u)==='hayato'?1+.06*Math.min(4,this._arTeam(u,3,true).length):1)))
    this._arPuppetWater(u,t)
    t._护盾??=[]
    t._护盾=t._护盾.filter(s=>!(s.arKey===title&&s.施加者===name(u)))
    t._护盾.push({stageKey:title,arKey:title,盾名:title,来源:name(u),施加者:name(u),来源角色ID:u.档案ID,数值:n,承伤类型:'全部',剩余回合:turns,计时节点:'自身回合结束',技能序号:this._场.技能序号??0,结束条件:[],_状态:null,_持有者:null})
    this._事件({类型:'获得护盾',行动者:name(u),目标:name(t),护盾:n,来源:title})
  }
  _arCool(t,amount=1,onlySpecial=false,all=false){
    if(!t)return
    const options=(t.技能||[]).filter(s=>t.冷却?.[s.名称]>0&&(!onlySpecial||isSpec(s))).sort((a,b)=>t.冷却[b.名称]-t.冷却[a.名称])
    for(const s of (all?options:options.slice(0,1))){
      const n=s.名称
      t.冷却[n]=Math.max(0,t.冷却[n]-amount)
      // Keep an explicit zero for the continuation validator.
    }
  }
  _arDeal(u,t,power,element='光',stagger=0,title='协击',magic=false,params={}){
    if(!u||(!alive(u)&&!params.dot)||!hostile(u,t)||!(power>0))return
    const src=params.dot?'持续伤害':'追击'
    const card={id:params.id||'aurora-follow',名称:title,用途:'攻击',误伤友方:'否',作用自身:'否',可暴击:!!params.crit,范围:{形状:'单体'}}
    const parent={技能:card,技能序号:this._场.技能序号,攻击者:u,目标:[t],来源类别:src,arExtra:true}
    const e={类型:'造成伤害',来源类别:src,元素:element,伤害类型:magic?'魔法':'物理',数值来源:magic?'魔攻':'攻击',威力:power,失衡增加:stagger,段数:1,穿透:params.pen||0,可暴击:!!params.crit}
    if(params.fixed)Object.assign(e,{伤害类型:'真实',数值来源:'固定数值',数值:Math.max(1,Math.round(params.fixed))})
    const before=t.当前资源.生命+shield(t)
    this._伤害(e,u,t,parent,null)
    return Math.max(0,before-t.当前资源.生命-shield(t))
  }
  _arOpen(u,p,ignore=null){
    return !!p&&M.界内(u,p,this._地图())&&!this._blocked(u,p)&&!this._场.单位.some(t=>t!==u&&t!==ignore&&M.在场(t)&&M.重叠(u,t,p))
  }
  _arNear(u,q,limit=1,allowCurrent=false){
    return this._所有格().filter(p=>(allowCurrent||!same(p,u.位置))&&gap(q,p)<=limit&&this._arOpen(u,p)).sort((a,b)=>gap(a,q)-gap(b,q)||gap(u.位置,a)-gap(u.位置,b))
  }
  _arStep(t,p,source='滑步',skip=false){
    if(!alive(t)||same(t.位置,p)||!this._arOpen(t,p)||this._常驻(t,'限制移动').length||this._arRoot(t))return false
    const a={...t.位置};t.位置={...p}
    this._事件({类型:'位移',行动者:name(t),目标:name(t),起点:a,终点:{...p},路径:[a,{...p}],来源:source})
    if(!skip)this._arWalk(t,[p])
    return true
  }
  _arClose(u,t,behind=false){
    if(!alive(t)||!alive(u)||(!behind&&dist(u,t)===1))return
    const opts=this._arNear(u,t.位置,t.体型===2?3:1).filter(p=>M.单位距(u,t,p)===1)
    this._arStep(u,behind?opts.at(-1):opts[0],behind?'绕侧':'突进')
  }
  _arShift(u,t,steps=1,away=false){
    if(!alive(t)||!alive(u)||u===t)return
    const a=dist(u,t)
    const options=this._arNear(u,u.位置,steps).filter(p=>away?M.单位距(u,t,p)>a:M.单位距(u,t,p)<a)
      .sort((p,q)=>(away?-1:1)*(M.单位距(u,t,p)-M.单位距(u,t,q)))
    return this._arStep(u,options[0],away?'退步':'靠近')
  }
  _arSwap(u,t){
    if(u===t||!t||!alive(t)||!alive(u)||u.体型!==t.体型||this._arRoot(u)||this._arRoot(t))return false
    const a={...u.位置},b={...t.位置}
    if(!this._arOpen(u,b,t)||!this._arOpen(t,a,u))return false
    u.位置=b;t.位置=a
    for(const [v,x,y]of [[u,a,b],[t,b,a]]){
      this._事件({类型:'位移',行动者:name(u),目标:name(v),起点:x,终点:y,路径:[x,y],来源:'换位'})
      this._arWalk(v,[y])
    }
    return true
  }
  _arRoot(u){return !!(u?.exp31State?.chanting||effect(u,'root')>0)}
  _arSteady(u){return !!(u&&(key(u)==='player'&&this._pair(u,'tetsuo-hemp-wrap',2)||effect(u,'brace')||this._arZone(u,'guard',true)||this._arTeam(u,2).some(v=>has(v,'稳脚扎根'))))}
  _arImmune(u,def,source){
    if(!u||!def||u===source||!control.test(def.名称))return false
    if(effect(u,'controlGuard')||has(u,'定心')&&/畏缩|慌乱|恐惧/.test(def.名称))return true
    if(has(u,'免控一次')){unmark(u,'免控一次');return true}
    return false
  }
  _arShortenControl(u,n,turns,source){
    if(key(u)==='player'&&turns>0&&turns<100&&control.test(n)&&source&&source.阵营!==u.阵营&&this._arZone(u,'flag',true)&&this._pair(u,'diabel-draft-notes'))return Math.max(0,turns-1)
    if(!(turns>0&&turns<100)||!control.test(n)||key(u)!=='asuna'||u.exp31State?.controlOnce||!source||source.阵营===u.阵营)return turns
    me(u).controlOnce=true
    this._事件({类型:'状态抵抗',目标:name(u),状态名称:n,施加者:name(source),抵抗来源:'自律校拍',缩短回合:1})
    return turns-1
  }
  _arPin(u){
    if(!['asuna','player'].includes(key(u)))return false
    const a=key(u)==='asuna'?u:this._arMate(u,'asuna')
    const b=key(u)==='player'?u:this._arMate(u,'player')
    return !!(a?.exp31State?.bond&&alive(a)&&alive(b)&&dist(a,b)<=3)
  }
  _exp31Init(u){
    if(!EXP31_IDS.has(u?.档案ID))return
    const q=me(u);u.exp31Meter??=0
    switch(key(u)){
      case 'mutsumi':q.mode??='puppet';q.threads??=1;q.echo??=0;break
      case 'lisbeth':q.heat??=1;q.heatCap??=3;break
      case 'sakiko':q.chanting??=false;q.chantTurns??=0;break
      case 'tomori':q.pebbleCap=u.exp31Relic?4:3;break
      case 'kirito':q.retreatReady??=1;break
      case 'umiri':q.overwatch??=true;break
      case 'heathcliff':q.samples??=0;break
      case 'zaimokuza':q.verifyMode??=false;break
    }
  }
  _exp31Gear(u,flags={},relationship){
    if(!EXP31_IDS.has(u?.档案ID))return
    const v=flags||{},q=me(u),old=u.exp31Relic
    u.exp31Relic=v[RELIC_MAP[u.档案ID]]===true||!!OLD_RELIC_ID[u.档案ID]&&v[OLD_RELIC_ID[u.档案ID]]===true
    q.joint=!!v['artifact-asuna-lisbeth-tag']
    const consent=relationship?.status==='lover'&&relationship.mutualConsent===true&&relationship.ageCompatible===true&&!!relationship.consentEventId
    const bonds={asuna:'love-pin',argo:'love-coin',sachi:'love-scarf',lisbeth:'love-ring',silica:'trust-ribbon',mana:'half-note'}
    const id=bonds[key(u)]
    q.bond=!!id&&v['artifact-'+key(u)+'-'+id]===true&&(!id.startsWith('love-')||consent)
    if(key(u)==='lisbeth'){q.heatCap=u.exp31Relic?4:3;q.heat=Math.min(q.heatCap,(q.heat??1)+(!old&&u.exp31Relic?1:0))}
    if(key(u)==='tomori')q.pebbleCap=u.exp31Relic?4:3
    if(key(u)==='kirito'&&old!==u.exp31Relic)q.retreatReady=Math.min(u.exp31Relic?2:1,(q.retreatReady??1)+(u.exp31Relic?1:0))
    if(team5.has(key(u))&&v['artifact-sao-firstbell-emblem']&&this._arTeam(u).filter(t=>team5.has(key(t))).length>=3&&!this._场.arBell){
      this._场.arBell=true
      for(const v of this._arTeam(u)){this._arRestore(u,v,0,0,10);this._arMark(u,v,'稳阵',1,{def:.08})}
    }
  }


  // A battle snapshot stores the equipped cooperation effects and their usage counters only.
  // The roster, living participants and distance checks are evaluated afresh at trigger time.
  _arSyncPacts(index={},relations={}){
    const f=this._场
    if(!f||f.结束)return
    this._pairSync(index,relations)
    const active={}
    for(const [id,[owner,legacy,group,need,shared]] of Object.entries(PACTS)){
      const on=k=>!!k&&index?.[k]?.['artifact-'+id]===true
      if(!on(owner)&&!on(legacy)&&!(shared&&group.some(on)))continue
      const list=f.单位.filter(x=>x.阵营==='己方'&&group.includes(x.档案ID)&&alive(x))
      if(new Set(list.map(x=>x.档案ID)).size<need||!shared&&!list.some(x=>x.档案ID===owner))continue
      active[id]=true
    }
    if(!f.arPacts&&!Object.keys(active).length)return
    const st=f.arPacts??={spent:{}}
    st.active=active
    if((f.技能序号||0)>0||f.轮次>1)return
    for(const id of Object.keys(active)){
      const [owner,,group]=PACTS[id],crew=f.单位.filter(x=>x.阵营==='己方'&&alive(x)&&group.includes(x.档案ID))
      const u=crew.find(x=>x.档案ID===owner)||crew[0]
      if(!u||!this._arSpendPact('开局·'+id,'battle'))continue
      const team=this._arTeam(u),foe=this._arFoes(u).sort((x,y)=>(vit(y)-vit(x))||dist(u,x)-dist(u,y))[0]
      const best=crew.filter(x=>x!==u).sort((a,b)=>Math.max(b.常态数值.攻击,b.常态数值.魔攻)-Math.max(a.常态数值.攻击,a.常态数值.魔攻))[0]
      switch(id){
        case 'tomori-mygo-star':this._arPlant(u,'pebble',u.位置,2);break
        case 'soyo-mygo-compass':this._arAnchor(u,crew.filter(x=>x!==u).sort((a,b)=>hp(a)-hp(b))[0]);break
        case 'taki-mygo-emblem':this._arMark(u,u,'共同底线',2,{def:.20,reduce:.12});break
        case 'rana-mygo-pick':if(foe)this._arUnique(u,foe,'有趣',999,{},true,'撤离或攻击其他人可能被乐奈贴咬。');break
        case 'anon-mygo-ribbon':
          for(const x of crew)this._arMark(u,x,'同台起跑',1,{speed:.10})
          this._arMark(u,u,'冲劲',1);break
        case 'sakiko-ave-baton':if(!me(u).chanting)this._arChant(u,0,u.位置);break
        case 'nyamu-ave-ticket':
          if(best){
            me(u).focus=name(best)
            this._arUnique(u,best,'聚光焦点',999,{both:.20,crit:.15,critDmg:.25,speed:.15},false)
          }
          break
        case 'umiri-ave-pin':this._arPlace(u,'guard','冷锋警戒区',u.位置,2,1,1,'box');break
        case 'togenashi-emblem':
          if(foe){
            const pick=crew[Math.floor(this._arRoll(u,foe,'合奏序曲')*crew.length)%crew.length]
            this._exp31ApplyDot(foe,dotMap[key(pick)],pick,2,false,true)
          }
          break
        case 'rupa-band-apron':for(const x of team)this._arBarrier(u,x,vit(x)*.2,'金叶岩盾');break
        case 'sao-vanguard-badge':for(const x of team)this._arBarrier(u,x,vit(x)*.15,'先遣约定',1);break
      }
    }
  }
  _arPact(u,id){
    if(u?.阵营!=='己方'||!this._场?.arPacts?.active?.[id])return false
    const [owner,,group,need,shared]=PACTS[id]
    const present=new Set()
    for(const x of this._场.单位){
      if(x.阵营!=='己方'||!alive(x)||!group.includes(x.档案ID))continue
      present.add(x.档案ID)
      if(present.size>=need&&(shared||present.has(owner)))return true
    }
    return false
  }
  _arSpendPact(id,when=this._场.轮次){
    const memo=this._场.arPacts?.spent
    if(!memo||Object.hasOwn(memo,id)&&memo[id]===when)return false
    memo[id]=when;return true
  }
  _arPactCircle(u,id){
    return this._arTeam(u).filter(x=>PACTS[id][2].includes(x.档案ID))
  }
  _arPactFocus(u,n,title,team=this._arTeam(u)){
    for(const v of team)this._arRestore(u,v,0,0,n,title)
  }
  _arPactPartner(u,id,max=99){
    if(!this._arPact(u,id)||!PACTS[id][2].includes(u.档案ID))return
    return this._arPactCircle(u,id).find(v=>v.档案ID!==u.档案ID&&dist(v,u)<=max)
  }
  _arTakiPair(u){
    const x=this._arPactPartner(u,'taki-umiri-strap',3)
    if(x&&this._arSpendPact('搭档协防'))this._arRestore(u,x,0,0,6,'冷静搭档')
  }
  _arRanaPair(u){
    const x=this._arPactPartner(u,'rana-taki-candy',3)
    if(x&&this._arSpendPact('猫爪糖')){
      this._arRestore(u,x,0,0,6,'猫爪糖')
      this._arBarrier(x,x,tough(this._数值(x))*.35,'守望猫爪',1)
    }
  }
  _arPuppetWater(u,t){
    if(key(u)!=='soyo')return
    const x=this._arPactPartner(u,'mutsumi-soyo-teacup')
    if(!x||me(x).mode==='mortis')return
    const dolls=this._arOwned(x,'puppet')
    if(t!==x&&!dolls.some(o=>gap(o.pos,t.位置)<=1)||!this._arSpendPact('茶杯'))return
    if(me(x).threads<4){me(x).threads++;this._演出事件({类型:'傀丝',目标:name(x),数值:me(x).threads})}
    else for(const o of dolls)o.turns=Math.max(o.turns,3)
  }
  _arPactAfter({u,k,j,hits,ctx,id,team,q}){
    if(!this._场.arPacts||u.阵营!=='己方')return
    if(k==='anon'&&hits.length&&hp(u)<=.70&&(j===2||!same(ctx.施术位置,u.位置))){
      const x=this._arPactPartner(u,'soyo-anon-tea')
      if(x&&this._arSpendPact('红茶'))this._arBarrier(x,u,this._数值(x).魔攻*.65,'琉璃水盾',1)
    }
    if(k==='sakiko'&&j===7&&this._arPact(u,'sakiko-ave-baton')&&this._arSpendPact('终幕合奏','battle')){
      for(const x of this._arPactCircle(u,'sakiko-ave-baton'))this._arRestore(u,x,0,8,10,'终幕合奏')
    }
    if(k==='mutsumi'&&j===8&&(ctx.arKill||ctx.arCrack)){
      const x=this._arPactPartner(u,'nyamu-mutsumi-ribbon')
      if(x&&this._arSpendPact('同台谢幕'))this._arPactFocus(u,8,'同台谢幕',[u,x])
    }
    if(k==='nyamu'&&j===7&&this._arPact(u,'nyamu-ave-ticket')){
      for(const x of this._arPactCircle(u,'nyamu-ave-ticket'))this._arMark(u,x,'全场聚焦',1,{crit:.10})
    }
    if(k==='uika'&&j===7&&this._arPact(u,'uika-ave-crest'))for(const x of team)this._arClean(u,x)
    if(k==='subaru'&&hits.some(t=>this._arBack(u,t))&&this._arPact(u,'subaru-band-pin')){
      const top=team.filter(x=>x!==u).sort((a,b)=>b.常态数值.攻击-a.常态数值.攻击)[0]
      if(top)this._arMark(u,top,'幕后鼓点',1,{crit:.08})
    }
  }
  _arPactEnd(){
    const first=this._场.单位.find(u=>u.阵营==='己方'&&alive(u))
    if(!first||this._场.结果!=='己方胜利'||!this._arPact(first,'blackcat-bell')||!this._arSpendPact('平安归队','battle'))return
    for(const x of this._arTeam(first))if(!x.濒死)this._arRestore(first,x,vit(x)*.10,0,0,'平安归队')
  }


  // Only equipped pairs are serialized. Refreshing a profile does not reset battle/round counters.
  _pairSync(index,relations){
    const f=this._场
    if(!f?.单位)return
    const byId=new Map()
    for(const u of f.单位)if(u.阵营==='己方'&&alive(u)&&!byId.has(u.档案ID))byId.set(u.档案ID,u)
    const pairs={},held={}
    for(const [id,[owner,other,requiresLove]] of Object.entries(PAIR_RULES)){
      if(index?.[owner]?.['artifact-'+id]!==true)continue
      const rel=relations?.[owner]
      const accepted=!requiresLove||rel?.status==='lover'&&rel.mutualConsent===true&&rel.ageCompatible===true&&!!rel.consentEventId
      held[id]=accepted?2:1
      const a=byId.get(owner),b=byId.get(other)
      if(!accepted||!a||!b)continue
      pairs[id]=[name(a),name(b)]
    }
    for(const [id,[owner,old,group,,shared]] of Object.entries(PACTS)){
      const on=k=>k&&index?.[k]?.['artifact-'+id]===true
      if(on(owner)||on(old)||shared&&group.some(on))held[id]=2
    }
    if(!Object.keys(held).length&&!f.arPacts)return
    const memo=f.arPacts??={active:{},spent:{}}
    if(Object.keys(held).length)memo.held=held
    else delete memo.held
    if(!Object.keys(pairs).length){delete memo.pairs;return}
    memo.pairs=pairs
    if(f.轮次>1||f.技能序号>0)return
    // Opening mobility does not stack when two friendship charms affect the same actor.
    for(const id of ['saika-drill-timer','duo-hayato-saika']){
      if(!pairs[id]||!this._arSpendPact('并肩起步·'+id,'battle'))continue
      for(const n of pairs[id]){
        const v=this._arUnit(n)
        if(!v||has(v,'晨练起步'))continue
        const opening=this._arMark(v,v,'晨练起步',1,{move:1})
        if(opening)opening.newTurn=-1
        if(f.当前行动者===n&&Number.isFinite(v.当前移动额度))v.当前移动额度++
      }
    }
  }
  _pair(u,id,max=99){
    const names=this._场?.arPacts?.pairs?.[id]
    if(!names||u?.阵营!=='己方'||!alive(u))return
    const i=names.indexOf(name(u))
    if(i<0||PAIR_RULES[id]?.[i]!==u.档案ID)return
    const v=this._arUnit(names[1-i])
    if(alive(v)&&v.阵营===u.阵营&&v.档案ID===PAIR_RULES[id][1-i]&&dist(u,v)<=max)return v
  }
  _pairLimits(u,id){
    const game=this._场,log=game.arPacts?.spent||{}
    return (LINK_LIMITS[id]||[]).map(([counter,label,span])=>{
      const limit=span==='battle'?'battle':span==='turn'?game.回合序号:game.轮次
      const key=counter.replace('@',name(u)),used=Object.hasOwn(log,key)&&log[key]===limit
      return {label,used,period:span==='battle'?'本场':span==='turn'?'本回合':'本轮'}
    })
  }
  _pairList(display){
    const u=this._arUnit(display),result=[]
    if(!u||u.阵营!=='己方')return result
    const ledger=this._场.arPacts||{}
    const who=id=>id==='player'?'玩家':this._场.单位.find(x=>x.档案ID===id)?.显示名称||PAIR_NAMES[id]||id
    for(const [id,[a,b,love,label,detail]]of Object.entries(PAIR_RULES)){
      if(u.档案ID!==a&&u.档案ID!==b)continue
      const status=ledger.held?.[id],other=who(u.档案ID===a?b:a)
      const active=!!this._pair(u,id)
      const route=love?'关系':b==='player'?'挚友':'协作'
      result.push({label,detail,active,quota:active?this._pairLimits(u,id):[],other,route,state:active?'可触发':!status?'未激活':status===1?'关系未确认':'同伴未在场'})
    }
    for(const [id,[a,,group,min,shared]]of Object.entries(PACTS)){
      if(!group.includes(u.档案ID))continue
      const [label,detail]=GROUP_TEXT[id]
      const active=this._arPact(u,id)
      const other=group.length===2?who(group.find(k=>k!==u.档案ID)):(shared?'同队':who(a)+' 在场')+' · 至少 '+min+' 人'
      result.push({label,detail,active,quota:active?this._pairLimits(u,id):[],other,route:group.length===2?'协作':'队伍',state:active?'可触发':!ledger.held?.[id]?'未激活':'同场条件未满'})
    }
    return result.sort((a,b)=>Number(b.active)-Number(a.active))
  }
  _pairMark(u,t,label,mods,turns=1){
    if(u&&t&&alive(u)&&alive(t))this._arMark(u,t,label,turns,mods)
  }
  _pairGuard(u,t,label,rate=.35,turns=1){
    if(!u||!t||!alive(u)||!alive(t))return
    this._arBarrier(u,t,vit(t)*rate,label,turns)
  }
  _pairRestore(u,t,fp=0,mp=0,heal=0,label='并肩'){
    if(u&&t&&alive(u)&&alive(t))this._arRestore(u,t,vit(t)*heal,mp,fp,label)
  }
  _pairOnce(k,when=this._场.轮次){
    return this._arSpendPact('联动·'+k,when)
  }
  _pairFlank(u,v,t){
    if(!v||!t||v.阵营===t.阵营||u===v)return false
    if(dist(u,t)<=1&&dist(v,t)<=1)return true
    return v.arAttackRound===this._场.轮次&&v.arAttackTarget?.includes(name(t))
  }

  _pairStone(u,t){
    switch(key(t)){
      case 'player':
        if(this._pair(u,'tomori-love-pebble')===t){
          mark(t,'微光星石').turns=2
          this._arBarrier(u,t,this._数值(u).魔攻*.65,'透明星石',2)
        }
        break
      case 'anon':
        if(this._pair(u,'tomori-anon-bandaid')===t&&this._pairOnce('星星创可贴')){
          this._pairMark(u,t,'星星创可贴',{move:1,crit:.12})
          this._pairRestore(t,u,6)
        }
        break
      case 'rana':
        if(this._pair(u,'rana-tomori-parfait')===t)this._pairMark(u,t,'抹茶芭菲',{critDmg:.25})
        break
      case 'sakiko':
        if(t.exp31State?.chanting&&this._pair(u,'tomori-sakiko-sheet')===t)this._pairMark(u,t,'旧谱页',{ward:1})
        break
    }
  }
  _pairWatch(t){
    if(!alive(t))return
    const k=key(t)
    if(k==='player'){
      const lamp=this._pair(t,'tomori-love-pebble')
      if(lamp&&hp(t)<=.6&&this._pairOnce('小石子')){
        this._arPlant(lamp,'pebble',t.位置)
        this._arPactFocus(lamp,6,'小石子',[lamp,t])
      }
      const cup=this._pair(t,'rupa-ginger-cup')
      if(cup&&hp(t)<=.65&&this._pairOnce('金叶热姜茶','battle')){
        this._pairGuard(cup,t,'金叶暖杯')
        this._pairRestore(cup,t,0,0,.20,'金叶暖杯')
      }
    }
    if(k==='komachi'&&hp(t)<=.7){
      const h=this._pair(t,'duo-hachiman-komachi')
      if(h&&this._pairOnce('兄妹提醒','battle')){
        this._arReady(h,'char-hachiman-bait')
        this._pairGuard(h,h,'深青幸运绳',.45)
      }
    }
  }
  _pairTaki(u,protect=null){
    const lamp=this._pair(u,'tomori-taki-notebook',2)
    if(lamp&&this._pairOnce('节拍批注')){
      this._arPlant(lamp,'pebble',u.位置)
      this._pairRestore(u,lamp,0,6)
    }
    if(protect&&this._pair(u,'taki-love-drumstick')===protect){
      this._pairRestore(u,protect,10)
      this._pairMark(u,protect,'鼓棒吊坠',{both:.15})
    }
  }
  _pairAnchor(u,t,anchor=false){
    if(key(u)!=='soyo'||!alive(t))return
    if(key(t)==='tomori'&&this._pair(u,'soyo-tomori-pebble')===t)this._pairRestore(u,u,0,8,0,'淡蓝小石')
    if(anchor&&key(t)==='player'&&this._pair(u,'soyo-love-ribbon')===t){
      this._pairRestore(u,t,8,0,0,'清泉')
      this._pairMark(u,t,'清泉静水',{ward:1})
    }
  }
  _pairSong(u){
    const lens=this._pair(u,'nyamu-sakiko-lens')
    if(!lens||!me(u).chanting||me(lens).focus!==name(u)||!has(u,'聚光焦点'))return
    const enemy=this._arFoes(u).sort((a,b)=>dist(u,a)-dist(u,b))[0]
    if(enemy&&this._pairOnce('掩护镜光')){
      this._arDeal(lens,enemy,lens.exp31Relic?.75:.6,'暗',10,'掩护镜光',true)
      this._pairRestore(lens,u,0,8)
    }
  }
  _pairThunder(u,targets){
    const lamp=this._pair(u,'tomori-sakiko-sheet')
    if(lamp&&this._pairOnce('落雷回响'))this._pairRestore(u,lamp,10)
    const star=this._pair(u,'sakiko-uika-star')
    if(star)this._pairRestore(u,star,10)
    const m=this._pair(u,'mutsumi-sakiko-ribbon')
    if(m)for(const puppet of this._arOwned(m,'puppet')){
      if(gap(puppet.pos,u.位置)>3)continue
      const foe=targets.find(alive)||this._arFoes(u).sort((a,b)=>gap(a.位置,puppet.pos)-gap(b.位置,puppet.pos))[0]
      if(foe)this._arDeal(m,foe,.35,'雷',4,'雷丝震',true)
    }
    const player=this._pair(u,'sakiko-love-cufflink',5)
    if(player){
      this._arBarrier(u,player,this._数值(u).魔攻*.9,'弯月袖扣',1)
      this._pairMark(u,player,'月下加速',{speed:.15})
    }
  }
  _pairTurn(u){
    const k=key(u)
    this._pairWatch(u)
    if(k==='mutsumi'&&me(u).mode==='puppet'&&me(u).threads>=4&&this._pair(u,'mutsumi-love-cucumber')){
      for(const x of this._arTeam(u))this._pairRestore(u,x,6,6,0,'绿丝书签')
    }
    if(k==='uika'){
      const v=this._pair(u,'uika-love-pendant')
      if(v&&(dist(u,v)<=4||has(v,'疗愈星羽')))this._arPactFocus(u,6,'金星双羽',[u,v])
    }
    if(k==='player'){
      const v=this._pair(u,'nyamu-love-charm')
      if(v&&v.exp31State?.focus===name(u)&&has(u,'聚光焦点'))this._pairRestore(v,u,6,6,0,'紫晶猫耳')
      const t=this._pair(u,'tomo-metronome-key')
      if(t&&this._arZone(u,'frost',true)){
        this._pairRestore(t,u,0,6)
        this._pairGuard(t,u,'校音冰盾',.15)
      }
    }
    if(k==='momoka'||k==='player'){
      const mate=this._pair(u,'momoka-pick-charm',3)
      if(mate)this._pairRestore(mate,u,5,0,.08,'旧拨片')
    }
    if((u._护盾||[]).some(s=>s.来源角色ID==='char-rupa'&&s.数值>0)&&this._arZone(u,'frost',true)){
      const t=this._arMate(u,'tomo'),r=this._pair(t,'duo-tomo-rupa')
      if(r){this._pairRestore(r,u,0,0,.08,'同住钥匙');this._pairRestore(r,t,0,4)}
    }
    if(k==='player'||k==='klein'){
      const mate=this._pair(u,'klein-pizza-ticket',3)
      if(mate)this._pairMark(mate,u,'并肩热浪',{atk:.12})
    }
  }
  _pairBandCast({u,k,t,j,id,hits,team,s,ctx}){
    if(k==='tomori'&&[3,4,5,7].includes(j)){
      const soyo=this._pair(u,'soyo-tomori-pebble')
      if(soyo)this._pairMark(u,soyo,'水色余韵',{nextWater:1},2)
      const r=this._pair(u,'rana-tomori-parfait')
      if(r&&this._pairOnce('猫爪与星石')&&r.arBudget)delete r.arBudget['贴咬']
    }
    if(k==='taki'&&(id==='char-taki-shield-line'||j===2))this._pairTaki(u,j===2?t:null)
    if(k==='anon'&&id==='char-anon-rush'&&t&&this._pair(u,'anon-love-hairpin')===t){
      this._pairMark(u,t,'交叉发夹',{final:.12})
      this._arBarrier(u,t,this._数值(u).攻击*.75,'交叉发夹',1)
    }
    if(k==='uika'&&j>=1&&j<=6){
      const v=this._pair(u,'sakiko-uika-star'),q=v?.exp31State
      if(q?.chanting&&q.chant){this._pairRestore(u,v,0,8);q.chant.boost+=.10}
    }
    if(k==='tomo'&&j===4){
      const v=this._pair(u,'tomo-metronome-key')
      if(v&&v!==t&&bad(v))this._arClean(u,v)
    }
  }

  _pairWard(t,u,title){
    if(!u||!t||t.阵营===u.阵营||!this._场?.arPacts?.pairs||!alive(t))return false
    if(effect(t,'ward')>0){
      this._事件({类型:'状态抵抗',目标:name(t),状态名称:title,施加者:name(u),抵抗来源:'清泉与星石'})
      return true
    }
    if(key(t)!=='player')return false
    const n=this._pair(t,'nina-scarf-pin')
    const k=this._pair(t,'keita-five-pouch')
    const singer=n&&/畏缩|敷衍/.test(title)&&this._pairOnce('直言')
    if(!singer&&!(k&&has(t,'点名连线')&&control.test(title)))return false
    this._事件({类型:'状态抵抗',目标:name(t),状态名称:title,施加者:name(u),抵抗来源:singer?'赤红微光':'点名连线'})
    return true
  }

  _pairArc(u,v){
    const nina=this._pair(u,'duo-nina-momoka')
    if(nina)this._pairMark(u,nina,'双色拨片',{ignition:1},999)
  }
  _pairDetonate(u,t){
    if(key(u)!=='nina'||u.阵营!=='己方')return
    const s=this._pair(u,'duo-nina-subaru'),h=this._pair(u,'cross-nina-hitori')
    if(s)this._pairRestore(u,s,6)
    if(h)this._beat(h,10)
  }
  _pairStretch(u,x){
    if(key(u)!=='subaru')return
    const n=this._pair(u,'duo-nina-subaru'),dot=x.gbcDots?.[dotMap.nina]
    if(n&&dot)dot.turns=Math.max(2,dot.turns)
  }
  _pairLightning(u,list){
    const v=this._pair(u,'momoka-pick-charm')
    return v&&v.arAttackRound===this._场.轮次&&list.find(x=>v.arAttackTarget?.includes(name(x)))||list[0]
  }
  _pairFlame(u,t,s){
    if(key(u)!=='nina'||![2,6,7].includes(s?.groupIndex))return false
    return has(u,'双色拨片')&&!!this._pair(u,'duo-nina-momoka')
  }

  _arReady(u,id,amount=Infinity){
    const s=u?.技能?.find(v=>v.id===id)
    if(!s||!Number.isFinite(u.冷却?.[s.名称]))return
    u.冷却[s.名称]=Math.max(0,u.冷却[s.名称]-amount)
  }
  _pairRefund(u){
    if(!this._pair(u,'cross-agil-iori'))return
    if(this._pairOnce('双印契约',this._场.技能序号))for(const a of this._arTeam(u))this._pairRestore(u,a,0,6,0,'双印契约')
  }
  _pairReaction(u,v){
    const x=this._pair(u,'cross-kirito-hachiman')
    if(x)this._pairRestore(u,x,8,0,0,'双环定位')
  }
  _pairDodge(t,u){
    if(key(t)==='kirito'&&!this._arTeam(t,2,true).length)this._pairReaction(t)
    if(key(t)==='ducker'){
      const x=this._pair(t,'duo-tetsuo-ducker')
      if(x)this._pairGuard(t,x,'铁扣腰包',.20)
    }
  }
  _pairBeacon(u,t,ally){
    if(ally){
      if(t===this._pair(u,'ducker-sealed-ledger'))this._pairMark(u,t,'标险回报',{dodge:.15})
    }else{
      const x=this._pair(u,'duo-sasamaru-ducker')
      if(x&&dist(x,t)===2&&this._pairOnce('双色路标'))this._arDeal(x,t,1.0,'风',10,'精准补刺')
    }
  }
  _pairTeamCast({u,k,id,t,hits,j,ctx,friends,team,all}){
    if(u.阵营!=='己方')return
    switch(k){
      case 'klein':{
        if(j===2&&this._pair(u,'duo-diabel-klein'))for(const x of team)if(this._arZone(x,'flag',true))this._pairRestore(u,x,5)
        if(j===4||hits.length&&this._arTeam(u,1,true).length)this._pairHeat(u)
        break
      }
      case 'kibaou':{
        const v=this._pair(u,'duo-diabel-kibaou')
        if(v&&this._arZone(u,'flag',true)&&(id==='char-kibaou-confront'||j===7)){
          for(const x of unique([t,...hits])){
            const m=mark(x,'摊牌质询')
            if(m?.owner===name(u)&&m.seq===this._场.技能序号)m.turns++
          }
        }
        break
      }
      case 'keita':{
        const v=this._pair(u,'duo-keita-sasamaru')
        if(v&&([1,6,7].includes(j)||j===0&&hits.length))this._pairMark(u,v,'双页药单',{rangeCrit:.12})
        break
      }
      case 'ducker':{
        const v=this._pair(u,'cross-zaimokuza-ducker')
        if(v&&(id==='char-ducker-beacon'||j===4)){
          this._pairMark(u,v,'藏宝设定图',{move:1})
          this._pairGuard(v,v,'宣言盾',.40,2)
        }
        break
      }
      case 'tomoya':{
        if(id==='char-tomoya-spot'&&alive(t)){
          if(t===this._pair(u,'cross-tomoya-hitori'))this._beat(t,15)
          if(has(u,'双栏预算')&&this._pair(u,'duo-tomoya-iori')){
            this._pairRestore(u,t,0,8,0,'双栏预算')
            unmark(u,'双栏预算')
          }
        }
        if((friends.length||id==='char-tomoya-spot')&&this._pair(u,'tomoya-sticky-folder'))this._pairGuard(u,u,'企划光盾',.30)
        break
      }
      case 'iori':{
        if(id!=='char-iori-deal'||!t)break
        const hero=this._pair(u,'iori-fair-contract')
        if(hero){this._pairMark(u,hero,'对等筹码',{final:.12},2);this._pairRestore(u,hero,0,6)}
        const v=this._pair(u,'duo-tomoya-iori')
        if(v)this._pairMark(u,v,'双栏预算',{spotMP:8},999)
        break
      }
      case 'hachiman':{
        const player=this._pair(u,'hachiman-sweet-can')
        if(player&&(id==='char-hachiman-bait'||j===3)){
          this._pairRestore(u,player,10)
          this._pairMark(u,player,'甜饮罐',{pen:.15})
        }
        break
      }
      case 'zaimokuza':{
        const hero=this._pair(u,'zaimokuza-draft-book')
        if(hero&&((j===2&&dist(u,hero)<=1)||j===5&&t===hero))
          this._arPactFocus(u,10,'设定稿',[u,hero])
        break
      }
      case 'hayato':{
        if(id==='char-hayato-aid'&&t){
          const hero=this._pair(u,'hayato-wrist-band')
          if(hero&&hero===t){
            this._arReady(u,id,1)
            for(const x of [u,t])this._pairMark(u,x,'深蓝护腕',{final:.12},2)
          }
          if(t===this._pair(u,'duo-hachiman-hayato')){
            for(const x of [u,t])this._pairMark(u,x,'对折战术纸',{final:.15,controlGuard:1})
          }
        }
        if(j===5){
          const hero=this._pair(u,'hayato-wrist-band')
          if(hero&&friends.includes(hero)){
            // Handing off the line is voluntary: the player must be the chosen cover target.
            if(t===hero){unmark(hero,'协防');this._pairMark(hero,u,'协防',{share:.20})}
          }
        }
        break
      }
    }
  }
  _pairHeat(u){
    const x=this._pair(u,'duo-kirito-klein')
    if(x&&this._pairOnce('并肩热浪',this._场.技能序号)){
      this._pairMark(u,x,'交叉护腕',{crit:.10})
      this._pairRestore(u,x,6)
    }
  }
  _pairApplyTarget(u,t,ctx){
    if(!u||!t||u.阵营!=='己方')return
    const k=key(u)
    if(k==='player'){
      const kirito=this._pair(u,'kirito-bread-charm')
      if(kirito&&!has(t,'实测样本')&&alive(t))this._arMark(kirito,t,'实测样本',2,{},true)
      if(has(t,'明账估价')&&this._pair(u,'agil-ledger-seal'))this._pairRestore(u,u,0,6)
    }
    if(k==='kirito'){
      const a=this._pair(u,'duo-kirito-agil')
      if(a&&has(t,'明账估价'))this._pairMark(u,a,'商路共识',{reduce:.10})
      const h=this._pair(u,'duo-kirito-heathcliff')
      if(h&&this._arBack(u,t))this._pairMark(u,h,'交锋样本',{nextBlock:.20},999)
    }
    if((k==='subaru'||k==='player')&&this._pairFlank(u,this._pair(u,'subaru-alley-ring'),t)&&this._pairOnce('巷口夹击')){
      const v=this._pair(u,'subaru-alley-ring')
      for(const x of [u,v])this._pairMark(u,x,'巷口夹击',{dodge:.15})
      const dot=Object.values(t.gbcDots||{}).filter(s=>s.turns<3).sort((a,b)=>a.turns-b.turns)[0]
      if(dot){dot.turns++;this._pairStretch(k==='subaru'?u:v,t)}
    }
    if(k==='player'||k==='saika'){
      const partner=this._pair(u,'saika-drill-timer')
      if(alive(t)&&this._pairFlank(u,partner,t)&&this._pairOnce('清风夹击',this._场.回合序号))this._arDeal(partner,t,.6,'风',0,'清风协攻')
    }
  }

  _pairMods(u,t,s,direct,e,parent){
    const k=key(u),b=key(t)
    let up=0,down=0
    if(u.阵营==='己方'){
      if(k==='player'){
        if(this._pair(u,'nyamu-love-charm')?.出场称呼===mark(u,'聚光焦点')?.owner&&has(u,'聚光焦点'))up+=.10
        if(has(u,'主角聚光')&&this._pair(u,'tomoya-sticky-folder'))up+=.10
        if(t.gbcDots?.[dotMap.nina]&&this._pair(u,'nina-scarf-pin'))up+=.12
        const when=this._场.轮次,memo=this._场.arPacts.spent
        if(direct&&has(t,'有趣')&&this._pair(u,'rana-love-bell')&&(memo['联动·猫铃追击']!==when||parent?.pairBell))up+=.15
        if(direct&&has(t,'星蚀标靶')&&this._pair(u,'uika-love-pendant')&&(memo['联动·金星标靶']!==when||parent?.pairStar))up+=.15
      }
      if(k==='izumi'&&has(t,'成本透支')&&this._pair(u,'duo-iori-izumi'))up+=.16
      if(k==='ducker'&&has(t,'铁锤推离')&&this._pair(u,'duo-tetsuo-ducker'))up+=.15
      if(k==='nina'&&this._pair(u,'cross-nina-hitori')?.bpm>=40)up+=.15
      if(k==='nina'&&direct&&has(u,'双色引燃'))up+=.18
      if(k==='hachiman'&&e.元素==='暗'&&has(u,'废稿核验'))up+=.18
    }
    if(t.阵营==='己方'){
      if(b==='player'){
        if(mark(t,'水影锚点')?.ownerId==='char-soyo'&&this._pair(t,'soyo-love-ribbon'))down+=.10
        const taki=this._pair(t,'taki-love-drumstick',2)
        if(taki)down+=.35*Math.max(0,.15+effect(taki,'reduce'))
        if(this._pair(t,'umiri-love-band',3))down+=.12
      }
      if((b==='momoka'||b==='rupa')&&this._pair(t,'duo-momoka-rupa',3))down+=.12
    }
    return [up,down]
  }
  _pairCrit(u,t){
    const k=key(u)
    let c=0
    if(k==='player'){
      if(has(t,'摊牌质询')&&this._pair(u,'kibaou-ale-mug'))c+=.18
      if(has(t,'成本透支')&&this._pair(u,'iori-fair-contract'))c+=.12
      const mate=this._pair(u,'kirito-bread-charm')
      if(mate&&has(t,'实测样本'))c+=mate.exp31Relic?.25:.18
    }
    if(k==='tomo'&&this._arZone(t,'frost')&&this._pair(u,'duo-subaru-tomo'))c+=.12
    if((k==='momoka'||k==='kikuri')&&this._pair(u,'cross-momoka-kikuri')&&bad(t))c+=.15
    if(k==='sasamaru'&&dist(u,t)===2)c+=effect(u,'rangeCrit')
    if(k==='ducker'&&this._pair(u,'ducker-sealed-ledger')&&this._arBack(u,t))c+=.12
    if((k==='saika'||k==='hachiman')&&this._pairFlank(u,this._pair(u,'duo-hachiman-saika'),t))c+=.10
    return c
  }
  _pairHit(u,t,e){
    const k=key(u)
    let pen=0,r=0
    if(k==='player'&&has(t,'实测样本')&&this._pair(u,'kirito-bread-charm'))pen+=.15
    if(k==='kirito'&&has(t,'明账估价')&&this._pair(u,'duo-kirito-agil'))r+=.25
    const partner=this._pair(u,'sasamaru-red-manual',2)
    if(partner&&dist(u,t)<=2&&dist(partner,t)<=2)r+=.15
    if(!r&&!pen)return e
    const x={...e}
    if(pen)x.穿透=Math.min(1,(x.穿透||0)+pen)
    if(r&&x.失衡增加)x.失衡增加=Math.round(x.失衡增加*(1+r))
    return x
  }
  _pairDirect(u,t,ctx,parent,first,broken){
    const k=key(u),b=key(t)
    if(u.阵营==='己方'&&alive(u)&&u.阵营!==t.阵营){
      if(broken)this._pairRefund(u)
      if(first)this._pairApplyTarget(u,t,ctx)
      if(k==='player'){
        if(has(t,'有趣')&&this._pair(u,'rana-love-bell')&&this._pairOnce('猫铃追击'))parent.pairBell=true
        if(has(t,'星蚀标靶')&&this._pair(u,'uika-love-pendant')&&this._pairOnce('金星标靶'))parent.pairStar=true
        const anon=this._pair(u,'anon-love-hairpin')
        if(anon&&(broken||!alive(t))&&this._pairOnce('爱音喝彩'))this._pairRestore(u,anon,8)
        const sakiko=this._pair(u,'sakiko-love-cufflink',3)
        if(sakiko?.exp31State?.chanting&&!parent.pairMoon){
          this._pairRestore(sakiko,u,8);parent.pairMoon=true
        }
        const z=this._pair(u,'zaimokuza-draft-book')
        if(z&&(broken||ctx.newBreak||!alive(t))&&(has(t,'震慑')||has(t,'威吓')||mark(t,'削力')?.owner===name(z)))this._pairGuard(z,z,'宣言盾',.4,2)
      }
    }
    if(t.阵营!=='己方'||u.阵营===t.阵营||!alive(t))return
    if(b==='sakiko'&&ctx.本次护盾损失>0)this._pairSong(t)
    this._pairWatch(t)
    if(!first||!alive(u))return
    if(b==='player'){
      const musician=this._pair(t,'sakiko-love-cufflink',3)
      if(musician?.exp31State?.chanting)this._pairRestore(musician,t,8)
      const guard=this._pair(t,'umiri-love-band',3)
      if(guard&&this._pairOnce('冰蓝拦截')){
        this._arIntercept(guard,u,true)
        parent.pairGuard=name(guard)
      }
      const blade=this._pair(t,'kirito-bread-charm')
      if(blade&&hp(t)<=.30&&this._pairOnce('第二退路','battle')){
        this._arClose(blade,t)
        this._arReady(blade,'char-kirito-return')
        this._pairMark(blade,t,'切步援助',{dodge:.35})
        this._arClean(blade,t,1,true,/减速|迟滞|定身/)
      }
    }
  }
  _pairAtRisk(t,n){
    if(!this._场?.arPacts?.pairs||t?.阵营!=='己方'||!alive(t))return
    if(!this._pair(t,'klein-pizza-ticket')||n<shield(t)+t.当前资源.生命)return
    if(this._pairOnce('并肩火盾·'+name(t),'battle'))this._pairGuard(t,t,'披萨券火盾',.35)
  }
  _pairGeneralCast(u,s,ctx,hits){
    if(key(u)!=='player'||u.阵营!=='己方')return
    if(hits.length)unmark(u,'观察样本')
    const v=this._pair(u,'sasamaru-red-manual')
    if(v&&(['治疗','强化','防护','恢复','增益','辅助'].includes(s.用途)||s.效果?.some(x=>/恢复|施加增益|给予护盾/.test(x.类型))))this._pairRestore(u,v,6)
    const schedule=this._pair(u,'diabel-draft-notes')
    if(schedule&&has(u,'行动排程')&&hits.length)this._arPactFocus(schedule,6,'行动排程',[schedule,u])
  }

  _arWinter(f){
    const map=f.地图||this._地图(),rows=Number(map?.行)||8,cols=Number(map?.列)||8,fields={}
    const owners=new Set((f.单位||[]).map(name))
    for(const k of ['harunoMirrors','yuiFields','yumikoSigils','yumikoRains','yukinoCrystals','yukinoHusks']){
      if(!Array.isArray(f[k]))continue
      fields[k]=f[k].filter(v=>v&&owners.has(v.owner)&&(v.turns==null||v.turns>0)&&Number.isInteger(v.列)&&Number.isInteger(v.行)&&v.列>0&&v.行>0&&v.列<=cols&&v.行<=rows).map(v=>({...v}))
    }
    return fields
  }
  _arSnapshot(){
    const list=this._场.arFields||[]
    const starPebbles=list.filter(x=>x.kind==='pebble')
    const frost=list.findLast(x=>x.kind==='frost')
    return {...this._arWinter(this._场),arFields:list,arSerial:this._场.arSerial||0,starPebbles,frostDomain:frost?{...frost,center:frost.pos}:null,...(this._场.arBell?{arBell:true}:{}),...(this._场.arPacts?{arPacts:this._场.arPacts}:{})}
  }
  _arLoad(x){
    const a=Array.isArray(x.arFields)?x.arFields.slice():[...(x.starPebbles||[]).map(t=>({...t,kind:'pebble',title:'微光星石'})),...(x.frostDomain?[{...x.frostDomain,kind:'frost',title:'霜蚀音域',pos:x.frostDomain.center}]:[])]
    for(const unit of x.单位)if(unit.gbcDots)for(const [old,id]of Object.entries({'momoka-tremor':dotMap.momoka,'subaru-corrode':dotMap.subaru,'rupa-quake':dotMap.rupa})){
      const tag='dot-'+old
      if(unit.gbcDots[tag]){unit.gbcDots[id]??={...unit.gbcDots[tag],id};delete unit.gbcDots[tag]}
    }
    let serial=Number(x.arSerial)||0
    const fields=a.filter(t=>t?.pos&&Number.isInteger(t.pos.列)&&Number.isInteger(t.pos.行)&&t.turns>0&&x.单位.some(u=>name(u)===t.owner))
    for(const f of fields)if(!f.id){
      const u=x.单位.find(t=>name(t)===f.owner)
      Object.assign(f,{id:'obj-'+(++serial),ownerId:u.档案ID,side:u.阵营,shape:'diamond',radius:f.radius||0})
    }
    return {...this._arWinter(x),arFields:fields,arSerial:serial,...(x.arBell?{arBell:true}:{}),...(x.arPacts?.active&&x.arPacts.spent?{arPacts:x.arPacts}:{})}
  }
  _arOwned(u,kind){return (this._场?.arFields||[]).filter(o=>o.owner===name(u)&&(!kind||kind===o.kind)&&o.turns>0)}
  _arZone(t,kind,ally=false,at=t?.位置){
    return this._场?.arFields?.find(o=>o.kind===kind&&(o.side===t.阵营)===ally&&o.turns>0&&
      (o.cells?o.cells.some(p=>same(p,at)):o.shape==='box'?sq(o.pos,at)<=o.radius:gap(o.pos,at)<=o.radius))
  }
  _arDrop(x,reason='消散'){
    const a=this._场.arFields
    if(!x||!a?.includes(x))return
    a.splice(a.indexOf(x),1)
    this._演出事件({类型:'物件消失',物件ID:x.id,名称:x.title,行动者:x.owner,位置:x.pos,原因:reason})
  }
  _arPlace(u,kind,title,p,turns=3,cap=1,radius=0,shape='diamond',extra={}){
    if(!alive(u)||!p||!M.界内({体型:1},p,this._地图()))return
    const f=this._场,arr=f.arFields??=[]
    const prev=arr.find(o=>o.kind===kind&&o.owner===name(u)&&same(o.pos,p))
    if(prev)this._arDrop(prev,'更新')
    const owned=this._arOwned(u,kind)
    if(owned.length>=cap)this._arDrop(owned[0],'替换')
    const rec={id:'obj-'+(f.arSerial=(f.arSerial||0)+1),kind,title,born:u._回合,pos:{列:p.列,行:p.行},turns,cap,radius,shape,owner:name(u),ownerId:u.档案ID,side:u.阵营,...extra}
    arr.push(rec)
    this._演出事件({类型:'放置物件',物件ID:rec.id,行动者:name(u),名称:title,位置:{...p},持续回合:turns})
    return rec
  }
  _arPlant(u,kind,p,n=1,include=false){
    const cfg={pebble:['微光星石',u.exp31Relic?4:3],icing:['糖霜印',2],puppet:['静默小人偶',u.exp31Relic?3:2]}[kind]
    const pool=this._所有格().filter(q=>(include||!same(q,p))&&gap(q,p)<=2&&this._arOpen(u,q)&&!same(q,u.位置))
      .sort((a,b)=>gap(p,a)-gap(p,b)||gap(a,u.位置)-gap(b,u.位置))
    for(let i=0;i<n;i++){
      const q=pool.find(q=>!this._场.arFields?.some(v=>same(v.pos,q)))||pool[0]
      if(!q)break
      pool.splice(pool.indexOf(q),1)
      const hp=Math.max(1,Math.round(this._数值(u).魔攻*1.6))
      this._arPlace(u,kind,cfg[0],q,3,cfg[1],0,'diamond',kind==='puppet'?{hp,maxHp:hp}:{})
    }
  }
  _arSend(u,t,kind='pebble',use=null){
    if(!alive(u)||!alive(t))return
    const x=use||this._arOwned(u,kind)[0]
    if(!x){this._arPlant(u,kind,t.位置);return}
    const mana=kind==='icing'
    this._arDrop(x,'送达')
    if(mana){
      this._arRestore(u,t,this._数值(u).魔攻*(u.exp31Relic?.8:.65),u.exp31Relic?4:0,6,x.title)
      this._arShareTreat(u,t)
    }else{
      const n=u.exp31Relic?12:8
      this._arRestore(u,t,this._数值(u).魔攻*.45,n,n,x.title)
      this._arClean(u,t)
      this._arMark(u,t,'微光星石',1,{final:.12})
      if(this._场?.arPacts?.pairs)this._pairStone(u,t)
      if(this._arPact(u,'tomori-mygo-star')&&this._arSpendPact('微光同伴'))this._arPactFocus(u,3,'微光同伴')
    }
  }
  _arShareTreat(u,t){
    if(t===u||!alive(t)||!uses(u,'分享',u._回合))return
    const fp=me(u).bond?3:0
    this._arRestore(u,t,0,4,fp,'一人一半')
    this._arRestore(u,u,this._数值(u).魔攻*.35,4,fp,'一人一半')
  }
  _arStopAt(t,q){return !!this._场.arFields?.some(o=>o.kind==='barrier'&&o.side!==t.阵营&&o.cells?.some(p=>same(p,q)))}
  _arTrap(t,q,only=null){
    for(const x of only?[only]:[...(this._场.arFields||[])]){
      const u=this._arUnit(x.owner)
      if(!alive(t)||!alive(u)||x.turns<=0)continue
      const ally=u.阵营===t.阵营,inside=x.cells?x.cells.some(p=>same(p,q)):x.shape==='box'?sq(x.pos,q)<=x.radius:gap(x.pos,q)<=x.radius
      if(!inside)continue
      if(ally&&['pebble','icing'].includes(x.kind))this._arSend(u,t,x.kind,x)
      if(x.kind==='beacon'){
        if(this._场?.arPacts?.pairs)this._pairBeacon(u,t,ally)
        if(ally){
          t.当前移动额度=(t.当前移动额度||0)+1;this._arRestore(u,t,u.exp31Relic?vit(t)*.15:0,0,6,x.title)
        }else this._arMark(u,t,'标险迟滞',2,{move:-1,taken:.15},true)
        this._arDrop(x,'触发')
      }
      if(x.kind==='smoke'){
        if(ally)this._arMark(u,t,'脱身',1,{freeStep:1,dodge:u.exp31Relic?.12:0})
        else this._arClean(u,t,1,false,/隐蔽|隐身/)
      }
      if(ally)continue
      if(x.kind==='ember')this._exp31ApplyDot(t,dotMap.nina,u)
      if(x.kind==='frost')this._exp31ApplyDot(t,dotMap.tomo,u)
      if(x.kind==='guard')this._arIntercept(u,t)
      if(x.kind==='barrier'&&uses(t,'门闩'+x.owner,this._场.轮次))this._arDeal(u,t,1.10,'岩',20,'门闩防线')
      if(x.kind==='pouch'&&uses(t,'诱饵'+x.owner,this._场.轮次)){
        t.当前移动额度=Math.max(0,(t.当前移动额度||0)-1)
        this._arMark(u,t,'错价诱饵',1,has(t,'诱饵干扰')?{move:-1}:{move:-1,resist:-.15},true)
      }
    }
  }
  _arWalk(t,cells){
    if(!alive(t)||!cells.length)return
    if(EXP31_IDS.has(t.档案ID))me(t).distance=(me(t).distance||0)+cells.length
    for(const q of cells)this._arTrap(t,q)
    const hunter=this._arUnit(mark(t,'有趣')?.owner)
    if(!effect(t,'freeStep')&&alive(hunter)&&dist(t,hunter)>2)this._arBite(hunter,t)
  }
  _arThreads(t,count=1,bonus=false){
    const q=me(t)
    if(q.mode!=='puppet'||!bonus&&!uses(t,'木偶承伤',this._场.轮次,2))return
    q.threads=Math.min(4,(q.threads||0)+count)
    this._演出事件({类型:'傀丝',目标:name(t),数值:q.threads})
  }
  _arIntercept(u,t,free=false){
    if(!alive(u)||!alive(t)||!free&&!uses(u,'警戒',this._场.轮次,u.exp31Relic?4:3))return
    const dmg=this._arDeal(u,t,u.exp31Relic?1.1:.85,'冰',12,'警戒拦截')
    if(dmg>0){
      this._arTakiPair(u)
      const x=this._arPactPartner(u,'umiri-nyamu-pick')
      if(x&&me(x).focus===name(t)&&this._arSpendPact('冷锋抓拍')){
        this._arRestore(u,x,0,0,6,'冷锋抓拍');me(x).nextStagger=6
      }
    }
    this._arMark(u,t,'寒锋迟滞',1,{move:-1},true)
    this._arBarrier(u,u,vit(u)*.08,'冷锋回护')
    this._arRestore(u,u,0,0,6)
  }
  _arBite(u,t){
    if(!alive(u)||!alive(t)||!uses(u,'贴咬',this._场.轮次))return
    this._arClose(u,t,true);this._arRanaPair(u);this._arDeal(u,t,u.exp31Relic?1.2:.95,'风',12,'野猫贴咬')
    const p=this._pair(u,'rana-love-bell',3)
    if(p){this._pairRestore(u,p,6);this._pairMark(u,p,'猫铃',{speed:.12})}
  }
  _arLink(u,v){
    if(!alive(u)||!alive(v))return
    for(const x of this._场.单位)if(mark(x,'同行信号')?.owner===name(u))unmark(x,'同行信号')
    me(u).partner=name(v)
    this._arMark(u,v,'同行信号',999,{},false,'距西莉卡 2 至 4 格时，双方获得移动与闪避加成。',true)
  }
  _arPartner(t,anyRange=false){
    const owner=key(t)==='silica'?t:this._arUnit(mark(t,'同行信号')?.owner)
    const other=this._arUnit(owner?.exp31State?.partner)
    if(!alive(owner)||!alive(other)||name(other)!==name(t)&&owner!==t)return
    const d=dist(owner,other)
    return anyRange||d>=2&&d<=4?owner:null
  }
  _arAnchor(u,t,extra=false){
    if(!alive(t)||t.arReturned)return
    const a=this._arTeam(u).filter(x=>mark(x,'水影锚点')?.owner===name(u)&&x!==t)
    if(a.length>=(extra||u.exp31Relic?2:1))unmark(a[0],'水影锚点')
    const m=this._arMark(u,t,'水影锚点',u.exp31Relic?3:2,{},false,'受到致命伤时消耗，回溯到记录生命的 '+(u.exp31Relic?85:60)+'%。每人每场一次。',true)
    if(m)m.hp=t.当前资源.生命
    if(m&&key(t)==='tomori')this._pairAnchor(u,t)
  }
  _arRecall(t,ctx){
    if(t.当前资源.生命>0||ctx.即死||t.濒死||t.永久死亡)return
    if(has(t,'绝境保底')&&!t.arSpared){t.当前资源.生命=1;t.arSpared=true;unmark(t,'绝境保底');return}
    if(t.arReturned)return
    const m=mark(t,'水影锚点')
    if(!m)return
    const u=this._arUnit(m.owner)
    if(!u)return
    t.arReturned=true;unmark(t,'水影锚点')
    t.当前资源.生命=Math.min(vit(t),Math.max(1,Math.round((m.hp||1)*(u.exp31Relic?.85:.6))))
    this._arClean(u,t,1)
    this._事件({类型:'恢复',目标:name(t),资源:'生命',数值:t.当前资源.生命,来源:'水影回溯'})
    this._pairAnchor(u,t,true)
  }


  _arMove(u){
    if(!u?.位置||!this._场?.单位)return 0
    const q=u.exp31State,k=key(u)
    let extra=effect(u,'move')
    if(k==='rana'||k==='anon'&&(u._回合||0)<=1||k==='klein'&&this._arTeam(u,2,true).some(t=>hp(t)<=.7))extra++
    const pair=this._arPartner(u)
    if(pair)extra+=pair.exp31Relic?2:1
    if(this._arZone(u,'frost')||this._arZone(u,'track'))extra--
    return extra
  }
  _arStats(u,v){
    if(!u?.位置||!this._场?.单位)return
    const k=key(u),q=u.exp31State||{}
    let atk=effect(u,'atk')+effect(u,'both'),mag=effect(u,'mag')+effect(u,'both'),def=effect(u,'def'),sp=effect(u,'speed')
    if(k==='anon'){if((u._回合||0)<=1)sp+=.2;atk+=Math.min(.18,this._arTeam(u,3,true).length*.06)}
    if(k==='taki')def+=.18
    if(k==='rana'&&hp(u)<.7)atk+=.15
    if(k==='klein'&&this._arTeam(u,2,true).some(t=>hp(t)<=.7))atk+=.14
    if(k==='mutsumi'&&q.mode==='mortis'||k==='sakiko'&&q.chanting)mag+=.25
    if(k==='soyo'&&hp(u)>=.7)mag+=.12
    if(this._场?.arPacts?.pairs){
      if(k==='player'&&mark(u,'水影锚点')?.ownerId==='char-soyo'&&this._pair(u,'soyo-love-ribbon')){atk+=.12;mag+=.12}
      if(k==='player'&&this._pair(u,'tetsuo-hemp-wrap',2))v.防御*=1.12
      if(k==='diabel'&&this._pair(u,'duo-diabel-kibaou'))def+=.10
    }
    if(k==='hachiman'&&hp(u)<=.7)mag+=.16
    if(u.gbcDots?.['dot-tomo-frost']?.turns)def-=.12
    const flag=this._arZone(u,'flag',true)
    if(flag)def+=this._arUnit(flag.owner)?.exp31Relic?.22:.15
    v.攻击*=Math.max(.1,1+atk)
    v.魔攻*=Math.max(.1,1+mag)
    v.防御*=Math.max(.1,1+def+effect(u,'armor')+(k==='tetsuo'&&!q.distance?.22:0))
    v.抗性*=Math.max(.1,1+def+effect(u,'resistance'))
    v.速度*=Math.max(.1,1+sp)
  }
  _arHealing(u){return Math.max(.1,1+effect(u,'heal')-(u?.gbcDots?.['dot-subaru-bleed']?.turns?.3:0))}
  _arMarkAlly(u,t){
    const source=this._arUnit(mark(t,'空隙标定')?.owner)
    return alive(source)&&source.阵营===u.阵营&&(u===source||dist(u,source)<=1)?source:null
  }
  _arShadows(t){
    if(!t)return false
    return this._arTeam(t,2,true).length>0||this._场.pillars?.some(p=>p.hp>0&&gap(p.pos||pos(p.col,p.row),t.位置)===1)||
      this._场.arFields?.some(x=>x.kind==='barrier'&&x.cells?.some(c=>gap(c,t.位置)===1))||
      (this._场.地图?.blockedCells||[]).some(p=>gap(p,t.位置)===1)
  }
  _arStealth(t){
    if(this._arZone(t,'smoke')||has(t,'悬赏核验'))return false
    return t?.状态?.some(x=>x.生效&&/隐蔽|隐身|潜行/.test(x.名称))||!!t?.stealth
  }
  _arSure(u,t,s){
    if(key(u)==='player'&&has(u,'观察样本'))return true
    return !!(s&&['ult-rana-interesting-frenzy','ult-sasamaru-cloud-pierce','ult-saika-seven-thrust'].includes(s.id)||
      (key(u)==='uika'&&s?.id?.startsWith('ult-')&&dist(u,t)>=3))
  }
  _arAccuracy(u,t){
    let v=effect(u,'accuracy')+(this._arMarkAlly(u,t)?.15:0)
    if(this._arPin(u))v+=.10
    if(key(u)==='argo'&&(good(t)||this._arStealth(t)||has(t,'悬赏核验')))v+=.2
    if(key(u)==='mutsumi'&&bad(t))v+=.18
    if(this._arZone(u,'smoke'))v-=.18
    return Math.max(.25,1+v)
  }
  _exp31Dodge(u,atk){
    const k=key(u),q=u.exp31State||{}
    let v=effect(u,'dodge')
    if(k==='subaru')v+=.06*Math.min(5,countDistinctDots(atk))
    if(k==='silica'&&this._arShadows(u))v+=.15
    if(k==='ducker'&&q.distance>=3)v+=.18
    if(k==='saika'&&q.riposte!==u._回合)v+=.25
    if(k==='hachiman'&&hp(u)<=.7)v+=.18
    if(k==='hachiman'&&hp(this._pair(u,'duo-hachiman-komachi'))<=.7)v+=.20
    const pair=this._arPartner(u)
    return v+(pair?(pair.exp31Relic?.15:.10):0)
  }
  _exp31Crit(u,t,s){
    const k=key(u),q=u.exp31State||{}
    let v=effect(u,'crit')
    if(this._场?.arPacts?.pairs&&u.阵营==='己方'&&t)v+=this._pairCrit(u,t)
    if(k==='sakiko'&&q.chanting)v+=.15
    if(k==='sakiko'&&q.chanting&&this._pair(u,'sakiko-love-cufflink',3))v+=.12
    if(k==='mutsumi'&&q.mode==='mortis')v+=.2
    if(k==='kirito'&&has(t,'实测样本'))v+=u.exp31Relic?.25:.18
    if(k==='rana'&&(hp(t)<=.6||has(t,'有趣')||this._arBack(u,t)))v+=.18
    if(k==='anon'&&u._回合<=1&&!q.hitOnce)v+=.18
    if(['uika','sakiko'].includes(k)&&dist(u,t)>=3)v+=.12
    if(k==='asuna'&&has(t,'空隙标定'))v+=.12
    if(this._arPin(u))v+=.08
    if(k==='argo'&&(good(t)||this._arStealth(t)||has(t,'悬赏核验')))v+=.14
    if(k==='momoka'&&countDistinctDots(t)>=2)v+=.2
    if(k==='sasamaru'&&dist(u,t)===2)v+=.16
    if(k==='ducker'&&q.distance>=3)v+=.15
    if(k==='saika'&&this._arTeam(u,99,true).some(a=>dist(a,t)<=1))v+=.18
    if(k==='silica'&&q.guarantee)v+=1
    if(k==='mutsumi'&&q.mode==='mortis'&&s?.groupIndex===5&&hp(t)<=.50)v+=1
    if(has(u,'加速拍'))v+=.25
    return v
  }
  _exp31CritDmg(u,t,s){
    const k=key(u),q=u.exp31State||{}
    let n=effect(u,'critDmg')+effect(t,'critTaken')
    if(k==='sakiko'&&q.chanting||k==='mutsumi'&&q.mode==='mortis')n+=.25
    if(k==='rana'&&(hp(t)<=.60||has(t,'有趣')||this._arBack(u,t)))n+=.28
    if(k==='momoka'&&s?.groupIndex===3)n+=.12*countDistinctDots(t)
    return n
  }
  _arBack(u,t){
    if(!u?.位置||!t?.位置||!t.面向)return false
    const d=M.朝向表?.[t.面向]
    return d?d[0]*(u.位置.列-t.位置.列)+d[1]*(u.位置.行-t.位置.行)<=0:false
  }
  _arHit(e,u,t,parent,state){
    const s=parent?.技能,k=key(u),q=u.exp31State||{},j=s?.groupIndex
    if(!s||state||parent.arExtra)return e
    if(this._场?.arPacts?.pairs&&u.阵营==='己方')e=this._pairHit(u,t,e)
    if(s.id==='ult-yumiko-solar-cannon'){
      const origin=parent.施术位置||u.位置,end=parent.落点||t.位置
      const axis=origin.行===end.行?'行':'列',current=t.位置[axis]
      const main=origin[axis]>=current&&origin[axis]<current+(t.体型||1)
      const brands=t.状态?.find(st=>st.名称==='炽焰烙印'&&st.生效)
      return {...e,威力:(main?3.8:2.4)+.60*(brands?.层数||0)}
    }
    if(s.id==='ult-yukino-mirror-winter'&&sq(parent.落点,t.位置)<=1)return {...e,威力:3.4}
    if(s.id==='ult-yukino-cryo-nuke'){
      const n=this._场.yukinoHusks?.filter(o=>o.owner===name(u)&&!o.nuke).length||0
      if(!smallMob(t)||t.boss||t.isBoss||t.头目||t.档案类型==='boss'||t.bossType||t.免疫即死)return {...e,威力:2.60+.60*n}
      return {...e,冰核处决:true,无视护盾:'是'}
    }
    if(!EXP31_IDS.has(u.档案ID))return effect(u,'pen')?{...e,穿透:Math.min(1,effect(u,'pen')+(e.穿透||0))}:e
    const f={...e}
    const count=parent.arHitCount??={}
    const i=count[name(t)]=(count[name(t)]||0)+1
    let plus=effect(u,'pen')
    if(s.总失衡&&f.段数>1)f.失衡增加=Math.floor(s.总失衡/f.段数)+(i<=s.总失衡%f.段数?1:0)
    if(k==='taki'){
      const amount=[.8,1.35,0,1.40,1.95,2.30,0,3.1][j]||0
      const st=this._数值(u)
      f.威力+=amount*tough(st)/Math.max(1,st.攻击)
      if(j===5)plus+=.25
    }
    if(k==='anon'&&j===1&&(u._回合<=1||has(u,'冲劲')))f.威力+=.30
    if(k==='anon'&&j===4)plus+=.15
    if(k==='kirito'&&has(t,'实测样本'))plus+=.15
    if(k==='uika'&&dist(u,t)>=3)plus+=.15
    if(['uika','umiri','sasamaru','saika'].includes(k)&&[4,6].includes(j)&&/无视/.test(s.动作描述))plus+=.25
    if(k==='uika'&&j===7&&same(parent.落点,t.位置)){f.威力=3.90;plus+=.35}
    if(k==='sakiko'){
      if(bad(t)||shield(t))plus+=.18
      if(j===7){plus+=.40;if(same(parent.落点,t.位置))f.威力=6.40/5}
    }
    if(k==='nyamu'&&j===7&&same(parent.落点,t.位置))f.威力=2.45
    if(k==='mutsumi'&&j===7&&same(parent.落点,t.位置))f.威力=3.2
    if(k==='mutsumi'&&j===8){f.威力+=(q.echo||0)*.2;plus+=.35}
    if(k==='mutsumi'&&j===4&&q.mode!=='mortis')f.威力+=this._arOwned(u,'puppet').length*.45
    if(k==='momoka'&&countDistinctDots(t)>=2)plus+=.18
    if(k==='rana'){
      if(has(t,'有趣'))plus+=u.exp31Relic?.40:.30
      if(j===2)plus+=.20
      if(j===7)plus+=.40
      if(j===4&&i===4&&(hp(t)<=.6||has(t,'有趣'))){f.威力*=2;f.必定暴击=true}
    }
    if(k==='asuna'){
      if(has(t,'空隙标定'))plus+=s.id==='skill-asuna-arc-lunge'?.20:.12
      if(s.id.startsWith('ult-'))plus+=.3
    }
    if(k==='argo'&&s.id.endsWith('-hamstring-rip')&&has(t,'悬赏核验'))plus+=.20
    if(k==='lisbeth'){
      plus+=.05*(q.heat||0)
      if(s.id.endsWith('-molten-crack'))f.威力+=.45*Math.min(3,q.heat||0)
      if(s.id.startsWith('basic-')&&shield(t)>0)f.失衡增加+=3
    }
    if(k==='silica'&&s.id.endsWith('assist-lash')&&u.exp31Relic)f.威力=2.90
    if(k==='sasamaru'&&dist(u,t)===2&&i===1)f.失衡增加+=10
    if(this._arZone(u,'flag',true)&&i===1&&uses(u,'令旗',u._回合))f.失衡增加+=10
    if(k==='tomori'&&j===7)f.威力+=Math.min(.60,this._arOwned(u,'pebble').length*.15)
    if(k==='subaru'&&t.gbcDots?.['dot-subaru-bleed'])plus+=.2
    if(plus)f.穿透=Math.min(1,plus+(e.穿透||0))
    return f
  }
  _arShieldRate(u,t,s,direct){
    if(!direct)return 1
    const k=key(u),idx=s?.groupIndex,q=u.exp31State||{}
    const a=this._arMarkAlly(u,t)
    let n=1+effect(u,'break')+(a?a.exp31Relic?.20:.12:0)
    if(k==='lisbeth'){
      n+=.08*(q.heat||0)
      if(has(t,'脆弱')||has(t,'破甲'))n+=.18
      if(s?.id?.endsWith('forge-sweep')&&q.heat&&s.淬火!==false)n+=.30
      if(s?.id?.endsWith('molten-crack'))n*=2
    }
    if(k==='agil')n+=.45
    if(k==='umiri')n+=Math.min(.2,this._arTeam(u,2,true).length*.1)
    if(k==='taki'&&idx===4||k==='umiri'&&idx===4||k==='sakiko'&&has(u,'加速拍'))n*=2
    return n
  }
  _exp31Mods(u,t,s,out,inc,direct,e,parent){
    if(!u||!t)return
    const k=key(u),j=s?.groupIndex,tk=key(t),q=u.exp31State||{},phys=e?.伤害类型==='物理'
    const area=s?.范围?.形状&&s.范围.形状!=='单体'
    let up=effect(u,'final')+(phys?effect(u,'pDmg'):0),taken=effect(t,'taken')
    let down=effect(t,'reduce')+(phys?effect(t,'armorReduce'):0)+(area?effect(t,'areaReduce'):0)
    if(this._场?.arPacts?.pairs){
      const [extra,guard]=this._pairMods(u,t,s,direct,e,parent)
      up+=extra;down+=guard
    }
    if(this._场.arPacts){
      if(this._arPactPartner(t,'taki-umiri-strap',3))down+=.08
      if(k==='oshi-kana'&&mark(t,'镜头指导')?.ownerId==='char-nyamu'&&this._arPact(u,'nyamu-kana-clip'))up+=.12
      if(countDistinctDots(t)>=4&&this._arPact(u,'togenashi-emblem'))up+=.15
    }
    if(has(t,'感电')&&e.元素==='雷')taken+=.10
    if(has(t,'心弦震颤')&&e.元素==='光')taken+=.15
    if(has(t,'明账估价')&&phys)up+=.14
    if(k==='nina'&&direct)up+=Math.min(5,countDistinctDots(t))*(u.exp31Relic?.14:.1)
    if(k==='sakiko'){
      if(q.chanting)up+=.2
      if(dist(u,t)>=3)up+=.15
      if(shield(t)||bad(t))up+=.12
    }
    if(k==='silica'&&marked(t))up+=.14
    if(k==='asuna'&&has(t,'空隙标定'))up+=.16+(s?.id?.startsWith('ult-')?(u.exp31Relic?.25:.15):0)
    if(k==='lisbeth'&&(has(t,'脆弱')||has(t,'破甲')))up+=.15
    if(k==='sasamaru'&&dist(u,t)===2)up+=.2
    if(k==='taki'&&direct&&j>0)up+=Math.min(u.exp31Relic?.8:.60,(.15+effect(u,'reduce')+effect(u,'resist'))*(u.exp31Relic?1.6:1.2))
    if(k==='tomori')up+=this._arHeart(u)
    if(k==='uika'&&dist(u,t)>=3)up+=.18
    if(k==='mutsumi'){
      if(q.mode==='mortis'&&hp(t)<=.5)up+=.28
      else if(q.mode!=='mortis'&&bad(t))up+=.18
      if(q.mode==='mortis'&&j===8&&hp(t)<=.5)up+=.25
    }
    if(k==='nyamu'&&(good(t)||bad(t)))up+=.1
    if(k==='rana'&&(j===5&&has(t,'有趣')||j===7&&hp(t)<=.60))up+=.25
    if(k==='kibaou'&&(good(t)||t.常态数值.防御>u.常态数值.攻击*.7))up+=.18
    if(k==='iori'&&bad(t))up+=.16
    if(direct&&(s?.名称==='普通武器攻击'||e.元素==='火')&&
      (this._pair(u,'klein-pizza-ticket',3)||(k==='klein'?this._arTeam(u,1,true).length:this._arTeam(u,1,true).some(v=>key(v)==='klein'))))up+=.12
    if(tk==='taki')down+=.15
    if(tk==='tetsuo'&&!t.exp31State?.distance)down+=.15
    if(tk==='umiri')down+=.15+.06*Math.min(2,this._arTeam(t,2,true).length)
    if(tk==='hayato')down+=.06*Math.min(4,this._arTeam(t,3,true).length)
    if(tk==='anon')down+=.05*Math.min(3,this._arTeam(t,3,true).length)
    if(tk==='mutsumi'&&t.exp31State?.mode==='puppet')down+=.1*Math.min(2,this._arTeam(t,1,true).length)
    if(tk==='soyo'&&hp(t)>=.7&&area)down+=.15
    if(tk==='silica'&&area&&this._arShadows(t))down+=.15
    if(tk==='zaimokuza'&&t.exp31State?.verifyMode)down+=.15
    if(tk==='heathcliff'&&direct&&!this._arBack(u,t))down+=.22
    if(direct&&has(t,'自律架势')&&dist(u,t)<=1&&t.arBudget?.['架势反击']?.round!==this._场.轮次)down+=.25
    if(this._arZone(t,'guard',true))down+=.18
    if(this._arZone(t,'veil',true)&&(area||dist(u,t)>1))down+=.2
    if(area&&this._arPartner(t,true)?.exp31State?.bond)down+=.08
    if(direct&&!area&&this._arTeam(t,1,true).some(v=>v.exp31State?.bastion))down+=.25
    if(this._arTeam(t,2,true).some(v=>key(v)==='mutsumi'&&v.exp31State?.mode==='puppet'&&v.exp31State.threads>=4))down+=.12
    out.最终伤害乘区*=Math.max(.1,1+up)
    inc.最终伤害乘区*=(1+Math.max(-.8,taken))*(1-scale(down,0,.8))
  }
  _arHeart(u){
    if(has(u,'真心递出'))return .30
    return Math.min(.3,this._arTeam(u).filter(v=>hp(v)<=.65||bad(v)).length*.10)
  }

  _arShare(u,t,n,direct,parent){
    if(!direct||n<1||parent.arExtra||!alive(t))return n
    const f=this._场,one=parent.技能?.范围?.形状==='单体'
    const doll=(f.arFields||[]).filter(x=>x.kind==='puppet'&&x.side===t.阵营&&x.hp>0&&gap(x.pos,t.位置)<=(this._arPact(t,'mutsumi-ave-badge')?3:2)&&alive(this._arUnit(x.owner))).sort((a,b)=>gap(a.pos,t.位置)-gap(b.pos,t.位置))[0]
    if(doll){
      const maker=this._arUnit(doll.owner)
      const loss=Math.min(doll.hp,Math.round(n*(maker.exp31Relic?.45:.40)))
      if(loss>0){
        doll.hp-=loss;n-=loss;this._arThreads(maker)
        const s=this._pair(maker,'mutsumi-sakiko-ribbon')
        if(s?.exp31State?.chanting&&gap(doll.pos,t.位置)<=2&&this._pairOnce('未断的弦'))this._arThreads(maker,1,true)
        this._arMark(maker,u,'僵线',2,{speed:-.12},true)
        this._演出事件({类型:'人偶承伤',物件ID:doll.id,目标:name(t),行动者:name(maker),位置:doll.pos,数值:loss})
        const camera=this._arPactPartner(maker,'nyamu-mutsumi-ribbon')
        if(camera&&me(maker).mode==='puppet'&&this._arSpendPact('抓拍'))this._arDeal(camera,u,.60,'暗',0,'同台抓拍',true)
        if(doll.hp<=0)this._arDrop(doll,'耗尽')
      }
    }
    const shared=(list,rate,label)=>{
      const part=Math.floor(n*rate/list.length)
      if(part<1)return
      for(const x of list){
        const v=Math.min(part,Math.max(0,x.当前资源.生命-1)+shield(x))
        if(v<1)continue
        n-=v
        const keita=label==='点名连线'?this._arUnit(mark(t,'点名连线')?.owner):null
        const iron=this._pair(keita,'duo-keita-tetsuo')
        const loss=iron&&has(iron,'稳脚扎根')?Math.max(1,Math.floor(v*.90)):v
        this._arDeal(u,x,1,'无',0,label,false,{fixed:loss})
        if(key(x)==='tetsuo'&&this._pair(x,'tetsuo-hemp-wrap'))this._pairRestore(x,x,0,0,.12)
        this._演出事件({类型:'协防',行动者:name(x),目标:name(t),数值:v,来源:label})
        if(key(x)==='klein')this._arRestore(x,x,0,0,8,label)
      }
    }
    if(one){
      const hero=key(t)==='hachiman'&&this._arOwned(t,'bait').length&&this._pair(t,'hachiman-sweet-can')
      if(hero&&mark(t,'协防')?.owner!==name(hero))shared([hero],.20,'底线托付')
      const guard=this._arUnit(mark(t,'协防')?.owner)||this._arTeam(t,2,true).find(x=>key(x)==='klein'&&hp(t)<=.70)
      if(alive(guard)&&guard!==t&&dist(t,guard)<=3)shared([guard],mark(t,'协防')?.mods?.share||.25,'并肩协防')
    }
    const link=mark(t,'点名连线')
    if(link&&n>=vit(t)*.18){
      const others=this._arTeam(t,99,true).filter(x=>mark(x,'点名连线')?.owner===link.owner)
      if(others.length)shared(others,this._arPact(t,'blackcat-bell')?.25:.20,'点名连线')
    }
    return n
  }
  _arDodged(t,u,s){
    if(!alive(t)||!alive(u)||t.阵营===u.阵营)return
    if(key(t)==='saika'&&me(t).riposte!==t._回合){
      const x=this._pair(t,'duo-hayato-saika');if(x)this._pairGuard(t,x,'晨练光盾',.15)
      me(t).riposte=t._回合;this._arDeal(t,u,.75,'风',0,'完美步法')
    }
    if(key(t)==='asuna')this._arTempo(t)
    if(this._场?.arPacts?.pairs)this._pairDodge(t,u)
    if(has(t,'闪避反刺')){unmark(t,'闪避反刺');this._arDeal(t,u,1.2,'风',12,'闪避反刺')}
  }
  _arTempo(u){
    if(uses(u,'自律校拍',u._回合))this._arRestore(u,u,0,4,6,'自律校拍')
    if(u.exp31State?.bond)this._arRestore(u,this._arMate(u,'player'),0,0,6,'白金细纹发夹')
  }
  _arReceived(u,t,parent,ctx,direct,broken,e,critical){
    if(!direct||parent.arExtra||!ctx.本次伤害)return
    const k=key(u),b=key(t),round=this._场.轮次
    const first=!(parent.arSeen??=[]).includes(name(t))
    if(first)parent.arSeen.push(name(t))
    if(this._场?.arPacts?.pairs)this._pairDirect(u,t,ctx,parent,first,broken)
    if(critical)parent.arCrit=true
    if((broken||ctx.newBreak)&&this._arPact(u,'sao-vanguard-badge')&&!parent.arVanguard){
      parent.arVanguard=true;this._arPactFocus(u,4,'先遣约定')
    }
    if(broken&&(k==='taki'||k==='umiri'))this._arTakiPair(u)
    if(broken&&k==='taki')this._pairTaki(u)
    if(b==='rana'&&alive(t))this._arRanaPair(t)
    if(broken)parent.arCrack=true
    if(!alive(t))parent.arKill=true
    if(ctx.newBreak)parent.arBreak=true
    if(alive(u)){
      if(k==='rana'&&critical&&hp(u)<.7&&uses(u,'异色瞳',u._回合))this._arRestore(u,u,vit(u)*.10)
      if(k==='mutsumi'&&me(u).mode==='mortis'&&(broken||!alive(t))&&uses(u,'回音'+name(t),parent.技能序号)){
        this._arRestore(u,u,vit(u)*.18);me(u).echo=Math.min(3,me(u).echo+1)
      }
      if(k==='taki'&&broken){this._arMark(u,t,'晶盾破绽',2,{taken:.20},true);this._arRestore(u,u,0,8)}
      if(k==='umiri'&&broken){this._arBarrier(u,u,vit(u)*.08,'冷锋回护');this._arRestore(u,u,0,0,6)}
      if(ctx.newBreak&&has(t,'明账估价'))for(const a of this._arTeam(u))this._arRestore(u,a,0,8)
      if(!alive(t)||ctx.newBreak){
        const scout=this._arMate(u,'ducker')
        if(scout&&uses(scout,'探险返利'+name(t),round))for(const a of this._arTeam(u))this._arRestore(scout,a,0,6,5)
      }
      if(first&&t.gbcDots?.[dotMap.rupa]&&uses(u,'岩蚀荆棘',round)){
        const a=this._arMate(u,'rupa')
        if(a){this._arRestore(a,u,vit(u)*(this._pair(u,'rupa-ginger-cup')?.15:.10));this._arBarrier(a,u,vit(u)*.12,'岩蚀荆棘')}
      }
      if(first&&has(t,'悬赏核验')&&uses(u,'核验',round)){
        const a=this._arMate(u,'argo')
        if(a&&uses(a,'核验回馈',round,2))for(const v of this._arTeam(u))this._arRestore(a,v,0,0,a.exp31Relic?6:4,'悬赏核验')
      }
    }
    if(!alive(t))return
    if(b==='player'&&hp(t)<=.30){
      const scout=this._arMate(t,'argo')
      if(scout?.exp31State?.bond&&!scout.exp31State.escapeUsed){
        me(scout).escapeUsed=true
        this._arClean(scout,t,1,true,/减速|束缚|迟滞/)
        this._arMark(scout,t,'脱身步',1,{move:1,freeStep:1},false,'本场首次生命降至 30% 或以下，获得一次撤步机会。')
        t.当前移动额度=(t.当前移动额度||0)+1
      }
    }
    if(b==='agil')me(t).dividend=(me(t).dividend||0)+Math.ceil(ctx.本次伤害*.20)
    if(b==='anon'&&hp(t)<=.50&&!me(t).saved){
      me(t).saved=true;this._arBarrier(t,t,this._数值(t).攻击,'站上舞台');this._arRestore(t,t,0,0,10)
    }
    if(b==='zaimokuza'&&broken)this._arVerify(t,true)
    if(hp(t)<.50&&!t.arAid){
      const a=this._arMate(t,'hayato')
      if(a){t.arAid=true;this._arBarrier(a,t,vit(t)*.35,'急救报位')}
    }
    if(!first||!alive(u))return
    for(const a of this._arTeam(t,2,true)){
      if(key(a)==='taki'&&uses(a,'底线',round,2)){
        const amt=Math.min(.16,(mark(a,'绝不退后')?.mods.reduce||0)+.08)
        this._arMark(a,a,'绝不退后',2,{reduce:amt})
        this._arRestore(a,a,0,0,6)
        this._arBarrier(a,a,tough(this._数值(a))*.45,'紫晶回响')
        if(this._场?.arPacts?.pairs)this._pairTaki(a)
      }
    }
    if(b==='lisbeth'&&(ctx.本次护盾损失>0||shield(t)>0)){
      this._累计失衡(u,8,t,{})
      const star=this._arMate(t,'player')
      if(t.exp31State?.bond&&alive(star)&&dist(t,star)<=2)this._arRestore(t,star,0,0,5,'手敲素面赤铜戒')
    }
    if(b==='kibaou'&&!critical&&uses(t,'反震',t._回合)){this._累计失衡(u,10,t,{});this._arRestore(t,t,0,0,6)}
    if(b==='rupa'&&!this._arBack(u,t))this._exp31ApplyDot(u,dotMap.rupa,t)
    if(b==='heathcliff'&&!this._arBack(u,t)&&!this._预测&&this._arRoll(t,u,'格挡')<.35){
      me(t).samples=1;this._arBarrier(t,t,vit(t)*.08,'格挡')
      const hero=this._pair(t,'heathcliff-ember-piece');if(hero)this._pairMark(t,hero,'观察样本',{final:.15},999)
    }
    if(b==='heathcliff'&&dist(t,u)<=(me(t).bastion?2:1)&&me(t).samples){
      me(t).samples=0;this._arDeal(t,u,has(t,'交锋样本')?.96:.8,'光',18,'观察反击');unmark(t,'交锋样本')
    }
    const guard=this._arZone(t,'guard',true)
    const v=guard?this._arUnit(guard.owner):b==='umiri'?t:null
    if(v&&parent.pairGuard!==name(v)&&uses(v,'拦截'+name(u),parent.技能序号))this._arIntercept(v,u)
    const a=this._arUnit(mark(u,'有趣')?.owner)
    if(a&&a!==t)this._arBite(a,u)
    if(b==='hachiman'){
      const trap=this._arOwned(t,'bait')[0]
      if(trap){
        this._arDrop(trap,'反制')
        this._arDeal(t,u,1.10,'暗',0,'底线反制',true)
        this._pairReaction(t)
        this._arMark(t,u,'底线反制',2,{both:-.15},true)
      }
    }
    if(has(t,'自律架势')&&dist(t,u)<=1&&uses(t,'架势反击',round)){
      this._arDeal(t,u,1.2,'光',14,'架势反击')
    }
    const hit=mark(t,'反击架势')
    if(hit&&uses(t,'反击架势',round,hit.mods.limit||1))this._arDeal(t,u,hit.mods.retaliate||.90,'岩',12,'反击架势')
  }
  _arRoll(t,u,tag){
    const f=this._场
    let v=0
    for(const c of [f.战斗名称,f.轮次,f.回合序号,f.技能序号,name(t),name(u),tag].join('|'))v=(Math.imul(v,31)+c.charCodeAt(0))>>>0
    return ((Math.imul(v^(v>>>16),2654435761))>>>0)/4294967296
  }
  _arResistance(t,u){
    if(!u||u.阵营===t.阵营)return 0
    const leader=this._场?.arPacts?.pairs&&this._arMate(t,'diabel')
    return effect(t,'resist')+(leader&&this._pair(leader,'cross-diabel-hayato')?.1:0)+(this._arPact(t,'blackcat-bell')?.15:0)+(this._arPact(t,'rupa-band-apron')?.15:0)+(this._arTeam(t,2).some(x=>key(x)==='tomori')?.20:0)
  }
  _arControlled(t,u,title){
    if(!u||t.阵营===u.阵营||!control.test(title))return
    for(const v of this._arTeam(t)){
      if(key(v)==='tomori'&&dist(v,t)<=2&&uses(v,'心声',this._场.轮次))this._arRestore(v,v,0,0,8)
      if(key(v)==='keita')v.当前移动额度=(v.当前移动额度||0)+1
      if(key(t)==='hachiman'&&/嘲讽|锁定|挑衅/.test(title)){this._arClean(t,v,1,true,/畏缩/);this._arRestore(t,v,0,0,6)}
    }
    if(key(t)==='tetsuo'&&/嘲讽|位移/.test(title)){this._累计失衡(u,14,t,{});this._arRestore(t,t,vit(t)*.08)}
  }

  _exp31Start(u){
    const f=this._场,k=key(u)
    if(!alive(u))return
    if(u.arAp){u.当前行动点+=u.arAp;delete u.arAp}
    const q=u.exp31State
    if(q){q.distance=0;q.hitOnce=false;q.struck=false;q.melee=this._arFoes(u,1).length>0}
    if(has(u,'成本回收'))u.当前资源.专注值=Math.max(0,u.当前资源.专注值-2)
    if(effect(u,'renew')>0)this._arRestore(u,u,vit(u)*effect(u,'renew'),0,0,'持续恢复')
    for(const x of [...(f.arFields||[])]){
      const owner=this._arUnit(x.owner)
      if(!alive(owner))continue
      if(x.kind==='frost'&&x.side!==u.阵营&&gap(u.位置,x.pos)<=x.radius)this._exp31ApplyDot(u,dotMap.tomo,owner)
      
    }
    const v=this._arZone(u,'veil',true)
    if(v?.heal)this._arRestore(this._arUnit(v.owner)||u,u,v.heal)
    if(has(u,'整备'))this._arBarrier(u,u,vit(u)*.30,'整备岩盾')
    if(has(u,'破晓共识'))this._arClean(u,u)
    if(has(u,'灼烧'))this._arDeal(this._arUnit(mark(u,'灼烧').owner),u,.15,'火',0,'灼烧',false,{dot:true})
    this._exp31TickDots(u)
    if(alive(u)&&f.arPacts?.pairs&&u.阵营==='己方')this._pairTurn(u)
    if(!alive(u)||!q)return
    if(k==='sachi'&&this._arFoes(u,1).length===0){this._arRestore(u,u,0,5,q.bond?4:0);if(q.bond)this._arRestore(u,this._arMate(u,'player'),0,0,4)}
    if(k==='silica'&&q.partner&&!alive(this._arUnit(q.partner)))delete q.partner
    if(k==='tomori'){
      const r=this._数值(u).魔攻*.25*(1+this._arHeart(u))
      this._arRestore(u,u,r)
      const hurt=this._arTeam(u,99,true).filter(x=>hp(x)<1).sort((a,b)=>dist(a,u)-dist(b,u)||hp(a)-hp(b))[0]
      if(hurt)this._arRestore(u,hurt,r)
    }
    if(k==='sakiko'&&q.chanting){
      q.chantTurns=Math.max(0,q.chantTurns-1)
      if(!q.chantTurns)this._arThunder(u)
    }
    if(k==='mutsumi'&&q.mode==='mortis'&&--q.duration<=0)this._arForm(u,false)
    if(k==='rupa'){
      const r=this._arDotKinds(u)>=3?.30:.20
      for(const v of this._arTeam(u,3))if(shield(v)>0)this._arRestore(u,v,vit(v)*r,0,0,'温和有界')
    }
    if(k==='agil'&&q.dividend){
      const v=this._arLow(u,3)||u
      this._arRestore(u,v,q.dividend,Math.max(1,Math.ceil(q.dividend/8)),0,'商行红利');q.dividend=0
    }
    if(k==='diabel')for(const x of this._arTeam(u,3,true).slice(0,3))this._arMark(u,x,'行动排程',1,{accuracy:.12,areaReduce:.12})
    if(k==='keita'&&u._回合%2===1)for(const x of this._arTeam(u)){
      this._arRestore(u,x,0,6);this._arBarrier(u,x,vit(x)*.15,'公共备用金')
    }
    if(k==='zaimokuza'&&u._回合%2===1)this._arVerify(u,false)
  }
  _exp31End(u){
    const k=key(u),q=u.exp31State
    if(alive(u)){
      if(k==='sakiko'&&q?.chanting&&q.chantTurns===2&&q.chant?.ix===5&&!q.chant.prelude){
        q.chant.prelude=true
        this._arThunder(u,true);this._arBarrier(u,u,this._数值(u).魔攻*1.20,'月幕')
      }
      if(k==='kirito'&&!this._arTeam(u,2,true).length){
        this._arMark(u,u,'独行余裕',1,{dodge:.15});this._arRestore(u,u,0,0,6)
      }
      if(k==='mutsumi'&&q?.mode==='mortis')q.echo=Math.min(3,(q.echo||0)+1)


    }
    if(u.arMarks){
      for(const m of u.arMarks)if(m.turns<999&&m.newTurn!==u._回合)m.turns--
      u.arMarks=u.arMarks.filter(m=>m.turns>0)
      if(!u.arMarks.length)delete u.arMarks
    }
    for(const x of this._arOwned(u))if(x.born!==u._回合&&--x.turns<=0)this._arDrop(x,'到期')
    for(const x of [...(this._场.arFields||[])])if(!alive(this._arUnit(x.owner)))this._arDrop(x,'施放者离场')
  }
  _exp31Clear(u){
    if(this._场?.arFields)for(const f of this._arOwned(u))this._arDrop(f,'退场')
    for(const k of ['arBudget','arAid','arMarks','arReturned','arHero','arAttackRound','arAttackTarget','exp31Meter','exp31State','exp31Relic','gbcDots'])delete u[k]
  }
  _arForm(u,enter){
    const q=me(u)
    q.mode=enter?'mortis':'puppet';q.threads=0;q.echo=0;q.duration=enter?3:0
    if(!enter&&this._pair(u,'mutsumi-love-cucumber'))q.threads=1
    if(enter&&this._arPact(u,'mutsumi-ave-badge')&&this._arSpendPact('掀幕','battle'))this._arPactFocus(u,6,'掀幕',this._arPactCircle(u,'mutsumi-ave-badge').filter(x=>x!==u))
    if(enter)for(const x of this._arOwned(u,'puppet'))this._arDrop(x,'换幕')
    this._演出事件({类型:'切换形态',行动者:name(u),目标:name(u),形态:enter?'墨提斯':'若叶睦'})
  }
  _arChant(u,ix,p,t,cells){
    const q=me(u)
    for(const o of this._arOwned(u,'track'))this._arDrop(o,'改奏')
    q.chanting=true;q.chantTurns=ix===5?2:1
    q.chant={ix,pos:{...(p||u.位置)},track:ix===3?name(t):null,cells:ix===4?cells:null,boost:1}
    this._arBarrier(u,u,this._数值(u).魔攻*(u.exp31Relic?1.45:1.20),'弯月咏唱')
    if(ix)this._arPlace(u,'track',ix===4?'雷轨':ix===3?'追踪落雷':'终曲预告',p,3,1,ix===3?1:2,'box',ix===4?{cells}:{} )
    this._演出事件({类型:'开始咏唱',行动者:name(u),位置:p,剩余:q.chantTurns})
  }
  _arThunder(u,prelude=false){
    const q=me(u),v=q.chant
    if(!v)return
    const t=this._arUnit(v.track),center=alive(t)?t.位置:v.pos
    const foes=this._arFoes(u),j=v.ix,targets=!j?foes.filter(x=>dist(u,x)<=5).slice(0,1):foes.filter(x=>M.占格(x).some(p=>v.cells?v.cells.some(b=>same(b,p)):sq(center,p)<=(j===3?1:2)))
    const title=prelude?'落月前奏':j===3?'追踪落雷':j===4?'雷轨连奏':j===5?'月坠终曲':'弯月落雷'
    this._演出事件({类型:'咏唱释放',行动者:name(u),位置:center,名称:title,目标:targets.map(name)})
    for(const x of targets){
      const main=M.占有(x,center),power=prelude?1.2:j===3?main?3.60:3.10:j===4?3.40:j===5?main?5.60:5.00:1.35
      const count=j===4?3:1
      for(let i=0;i<count;i++)this._arDeal(u,x,v.boost*power/count,'雷',prelude?0:j===5?36:j===4?i===2?8:9:24,title,true,{pen:j===5?.35:.25,crit:true,id:'skill-sakiko-chant-'+j})
      if(j===3)this._arMark(u,x,'麻痹',1,{root:1},true)
      if(j===4)this._arClean(u,x,1,false)
    }
    if(!prelude){
      for(const x of this._arOwned(u,'track'))this._arDrop(x,'落雷')
      if(this._场?.arPacts?.pairs)this._pairThunder(u,targets)
      q.chantTurns=0;q.chanting=false;delete q.chant;unmark(u,'加速拍')
    }
  }

  _arQuote(u,base,p){
    if(this._场?.arPacts?.pairs&&this._pairFlame(u,null,base)){
      base={...base,资源消耗:{...base.资源消耗,专注值:0},arIgnite:true}
    }
    if(base.id==='skill-megumi-calm-note'){
      const give=p?.variant==='heal'
      base={...base,目标:give?'友方单体':'敌方单体',作用自身:give?'是':'否',用途:give?'治疗':'攻击'}
    }
    let mp=effect(u,'mpCost')
    if(this._arPact(u,'cross-roundtable-note'))mp-=.10
    if(dotMap[key(u)]&&this._arZone(u,'frost',true)&&this._arPact(u,'tomo-band-tuner'))mp-=.15
    if(mp&&base.资源消耗?.魔力)base={...base,资源消耗:{...base.资源消耗,魔力:Math.max(1,Math.round(base.资源消耗.魔力*(1+mp)))}}
    if(['ult-yumiko-solar-cannon','ult-yumiko-flame-rain','ult-yukino-cryo-nuke','ult-yukino-mirror-winter'].includes(base.id)){
      const final={...base,手动倍率:true}
      if(base.id==='ult-yumiko-solar-cannon'){
        const v=u.位置,h=p?.行===v.行,along=m=>h?m.列-v.列:m.行-v.行,dir=Math.sign(p?along(p):0)
        const boost=dir&&this._场.harunoMirrors?.some(m=>m.turns>0&&m.阵营===u.阵营&&dir*along(m)>0&&dir*along(m)<=6&&
          (h?m.行===v.行:m.列===v.列)&&(u.oregairuRelic||this._arUnit(m.owner)?.oregairuRelic))
        final.射程=boost?8:6;final.范围={...base.范围,宽:3,长度:final.射程}
      }
      return final
    }
    if(!EXP31_IDS.has(u?.档案ID)||base.ownerId!==u.档案ID&&!base.id?.includes('-'+key(u)+'-')&&base.id!=='ult-mortis-crimson-finale')return base
    const s={...base,手动倍率:true},q=u.exp31State||{},j=s.groupIndex,k=key(u)
    if(k==='mutsumi'){
      if(s.id==='char-mutsumi-mask-switch'){
        s.次数限制=null;s.显示名称=q.mode==='mortis'?'幕间 · 回归若叶睦':'幕间 · 交换面具'
      }
      if(q.mode==='mortis'&&j!=null&&j<=6){
        s.射程=[1,2,0,2,0,2,0][j]
        s.目标=[2,4,6].includes(j)?'自己':'敌方单体'
        s.作用自身=s.目标==='自己'?'是':'否'
        s.范围=j===4?{形状:'方形',宽:3,高:3}:{形状:s.目标==='自己'?'自身':'单体'}
        const [total,hits]=[[1,1],[1.95,2],[],[2.15,1],[2.4,1],[2.40,3],[]][j]
        if(total){
          s.用途='攻击';s.效果=[{类型:'造成伤害',伤害类型:'魔法',数值来源:'魔攻',元素:'暗',威力:total/hits,段数:hits,失衡增加:s.效果[0]?.失衡增加||12}]
          s.总失衡=[8,12,0,15,18,12,0][j]
        }
        s.显示名称=['墨提斯 · 暗刃','裂光双刃','绯红护罩','荆棘突袭','赤月棘庭','三重残影','续幕'][j]
      }else if(j===3&&this._arOwned(u,'puppet').some(o=>same(o.pos,p)))s.目标='指定位置'
    }
    if(k==='sakiko'&&q.chanting&&s.射程>0)s.射程++
    if(k==='uika'&&s.射程>0&&has(u,'校准星轨'))s.射程++
    if(k==='sachi'&&!this._arFoes(u,1).length)s.效果=s.效果.map(e=>e.类型==='恢复资源'&&e.资源==='生命'?{...e,比例:e.比例*1.18}:e)
    if(k==='lisbeth'&&/forge-sweep|quick-rivet/.test(s.id))s.淬火=p?.forge!=='save'&&q.heat>0
    if(k==='kirito'&&s.id==='char-kirito-return')s.追击=p?.exitMode==='pursue'
    if(k==='tomo'&&j===6&&this._arOwned(u,'frost').length){s.目标='自己';s.射程=0}
    if(k==='silica'&&s.id==='char-silica-partner-whistle')s.作用自身='否'
    if(k==='asuna'&&s.id==='char-asuna-gap-mark')s.作用自身='否'
    return s
  }
  _arCheck(u,s,p,targets){
    const id=s.id,k=key(u),q=u.exp31State||{},t=targets[0]
    if(id==='skill-megumi-quiet-slip'||id==='skill-megumi-passing-blade'){
      ok(!this._arRoot(u)&&!this._常驻(u,'限制移动').length,'定身期间无法穿身')
      ok(!same(p,u.位置)&&this._arOpen(u,p),'请把穿身终点放在空格')
    }
    if(id==='char-eriri-summon-spirit'){
      ok(this._arOpen(u,p)&&!same(p,u.位置)&&!this._场.arFields?.some(o=>o.hp&&same(o.pos,p)),'请在可通行且没有单位的空格召唤画灵')
      ok(!p.variant||['red','blue','yellow'].includes(p.variant),'请选择一种画灵')
    }
    if(id==='ult-yukino-cryo-nuke')ok(this._场.yukinoHusks?.some(x=>x.owner===name(u)&&!x.nuke),'需要先凝结霜塑冰骸，可改用凛冬终焉')
    if(id==='char-yukino-hex-resonance')ok([...(this._场.yukinoHusks||[]),...(this._场.yukinoCrystals||[])].some(x=>x.owner===name(u))||this._场.harunoMirrors?.some(x=>x.frostedTurns>0),'需先布下冰晶、冰骸或为虚镜镀霜')
    if(id==='char-yumiko-ruby-verdict')ok(u.yumikoRuby>=2,'需先累积 2 枚炽冠红辉')
    if(id==='skill-kirito-exit-step')ok(this._arOwned(u,'exit').some(x=>this._arOpen(u,x.pos)&&!same(x.pos,u.位置)),'需要一个未被占用的撤离点')
    if(id==='skill-tomoya-climax-arc'){ok(t!==u,'高潮章回不能对自己施放');ok((q.climax||0)<2,'高潮章回每场只能使用两次')}
    if(id==='skill-momoka-spread')ok(targets.some(x=>countDistinctDots(x)>0),'需要先附加持续伤害')
    if(id==='skill-diabel-oath-guard')ok(this._arOwned(u,'flag').length,'请先立起前线令旗')
    if(id==='skill-keita-reserve-fund')ok(this._arTeam(u).some(x=>mark(x,'点名连线')?.owner===name(u)),'需先选择点名连线的伙伴')
    if(k==='lisbeth'&&p?.forge==='use'&&s.淬火===false)ok(false,'还没有余温，先用常规锤击蓄热')
    if(!EXP31_IDS.has(u.档案ID))return
    if(s.限定形态)ok(q.mode===s.限定形态,'当前是'+(q.mode==='mortis'?'墨提斯':'若叶睦')+'，请先切换面具')
    if(id==='char-mutsumi-mask-switch')ok(q.mode==='mortis'||q.threads>=4,'还需 '+Math.max(0,4-(q.threads||0))+' 傀丝，放置人偶分担伤害或使用静默呼唤')
    if(id==='char-mutsumi-marionette')ok(q.mode!=='mortis','回到若叶睦形态后才能布置人偶')
    if(id==='char-kirito-return'){
      const posts=this._arOwned(u,'exit')
      ok(posts.length,'先布置撤离点');ok(q.attack,'需要先主动攻击命中')
      ok(s.追击||posts.some(o=>this._arOpen(u,o.pos)&&!same(o.pos,u.位置)),'撤离点已被占用，或已在该点')
    }
    if(id==='skill-silica-assist-lash'){
      const friend=this._arUnit(q.partner)
      ok(alive(friend),'先用「退步哨音」选择同行者')
      ok(friend.arAttackRound===this._场.轮次&&friend.arAttackTarget?.includes(name(t)),'需选择同行者本轮攻击过的敌人')
    }
    if(id==='skill-asuna-arc-lunge')ok(!!t&&dist(u,t)>=2&&(u.位置.列===p.列||u.位置.行===p.行),'选择相隔 2 至 3 格的直线目标')
    if(['skill-asuna-clean-switch','skill-diabel-switch-order','skill-mutsumi-thread-swap'].includes(id)&&!(k==='mutsumi'&&q.mode==='mortis')){
      if(id==='skill-mutsumi-thread-swap'&&this._arOwned(u,'puppet').some(o=>same(o.pos,p)))ok(this._arOpen(u,p),'人偶位置已有单位')
      else ok(t&&t!==u&&alive(t)&&t.体型===u.体型&&!this._arRoot(u)&&!this._arRoot(t)&&this._arOpen(u,t.位置,t)&&this._arOpen(t,u.位置,u),'需要可以换位的同体型目标，双方不能定身或被阻挡')
    }
    if(id==='skill-sakiko-accelerando')ok(q.chanting&&q.chantTurns>0,'先起奏或施放一项咏唱技')
    if(id==='char-sakiko-crescent-chant')ok(!q.chanting,'已在咏唱中，可切换曲目或用加速拍')
    if(id==='char-soyo-water-anchor')ok(!t?.arReturned,'该伙伴本场已回溯一次')
    if(id==='skill-tomo-ice-lock')ok(this._arOwned(u,'frost').length,'请先展开霜蚀音域')
    if(['char-mutsumi-marionette','skill-asuna-ordered-step','skill-argo-decoy-deal','skill-mana-window','char-ducker-beacon','char-kirito-exit','skill-tetsuo-door-bolt','skill-hachiman-pre-exit'].includes(id))
      ok(this._arOpen(u,p)&&!same(u.位置,p)&&!this._场.arFields?.some(o=>same(o.pos,p)&&!o.radius&&o.kind!=='track'),'请在可通行的空格放置')
    if(id==='skill-asuna-ordered-step')ok(!this._arRoot(u)&&!this._常驻(u,'限制移动').length,'定身期间不能滑步')
    if(s.目标!=='指定位置'&&s.用途!=='攻击'&&targets.length)ok(targets.some(alive),'需要在场目标')
  }
  _arBefore(u,s,ctx,p){
    if(s.arIgnite&&this._pairFlame(u,null,s)){
      unmark(u,'双色拨片');this._pairMark(u,u,'双色引燃',{})
    }
    const id=s.id,j=s.groupIndex,k=key(u)
    if(s.arDoll){
      const x=this._场.arFields.find(v=>v.id===s.arDoll)
      if(x){
        const st=this._数值(u),n=Math.min(x.hp,Math.max(1,Math.floor(Math.max(st.攻击,st.魔攻)*(s.效果?.[0]?.威力||1))))
        x.hp-=n;this._arThreads(this._arUnit(x.owner))
        this._演出事件({类型:'人偶承伤',目标:x.title,行动者:name(u),物件ID:x.id,位置:x.pos,数值:n})
        if(!x.hp)this._arDrop(x,'击破')
      }
      return
    }
    if(!EXP31_IDS.has(u.档案ID))return
    const t=ctx.目标.find(v=>M.占有(v,p))||ctx.目标[0]
    ctx.arCells=this._范围(u,s,p)
    ctx.arLow=ctx.目标.filter(v=>k==='sachi'?hp(v)<.5:hp(v)<=.5).map(name)
    if(!t||t.阵营===u.阵营)return
    if(id==='ult-argo-no-loss-deal')this._arClean(u,t,2,false,/隐蔽|隐身|潜行/)
    if(k==='mutsumi'&&me(u).mode==='mortis'&&[3,8].includes(j)||k==='kirito'&&[2,7].includes(j)||['skill-asuna-arc-lunge','ult-asuna-dawn-flurry','skill-taki-provoke-charge','skill-umiri-vanguard-dash','skill-umiri-armor-pierce','skill-kaibaou-shoulder-ram','skill-nina-charge','skill-saika-court-dash','skill-anon-petal-dash','skill-hayato-decisive-cut'].includes(id))this._arClose(u,t)
    if(['skill-argo-flank-hop','skill-silica-quick-cut','skill-rana-backstab-hop','skill-subaru-flank-sting','skill-ducker-flank-cut','ult-rana-interesting-frenzy'].includes(id))this._arClose(u,t,true)
  }
  _arUnique(u,t,title,turns=2,mods={},negative=true,desc=''){
    if(!alive(t))return
    for(const x of this._场.单位)if(mark(x,title)?.owner===name(u))unmark(x,title)
    return this._arMark(u,t,title,turns,mods,negative,desc,/^(空隙标定|悬赏核验)$/.test(title))
  }
  _arTaunt(u,r=2,n=9,turns=1,light=false){
    for(const x of this._arFoes(u,r).filter(v=>!light||smallMob(v)).slice(0,n)){
      if(!this._arMark(u,x,'嘲讽',turns,{},true,'优先对 '+name(u)+' 出手。'))continue
      const row=x.仇恨??={}
      row[name(u)]=Math.max(0,...Object.values(row).filter(Number.isFinite))+.35
    }
  }
  _arPush(u,t,n=1){
    if(!alive(t)||this._arSteady(t)||!smallMob(t))return
    for(let i=0;i<n;i++){
      const dx=t.位置.列-u.位置.列,dy=t.位置.行-u.位置.行
      if(!this._arStep(t,pos(t.位置.列+(Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):0),t.位置.行+(Math.abs(dx)<Math.abs(dy)?Math.sign(dy):0)),'击退'))break
      if(key(u)==='tetsuo'&&this._pair(u,'duo-tetsuo-ducker'))this._arMark(u,t,'铁锤推离',2,{},true)
    }
  }
  _exp31After(u,s,ctx,p){
    const id=s.id||'',k=key(u),j=s.groupIndex,round=this._场.轮次
    const targets=ctx.目标||[],hits=unique(ctx.命中单位||[]).filter(t=>t.阵营!==u.阵营),t=targets.find(x=>p&&M.占有(x,p))||targets[0]
    const foes=targets.filter(x=>x.阵营!==u.阵营&&alive(x)),friends=targets.filter(x=>x.阵营===u.阵营&&alive(x))
    if(!alive(u))return
    if(hits.length){
      u.arAttackTarget=unique([...(u.arAttackRound===round?u.arAttackTarget||[]:[]),...hits.map(name)])
      u.arAttackRound=round
      for(const item of ['下击洞察','下一幕','轻步命中','重音','韧化涂层','墨影穿刺','追光','下击强化','关键分镜','逆境和声','开局观察','重锤预备','尾奏'])unmark(u,item)
      const schedule=this._arUnit(mark(u,'行动排程')?.owner)
      if(schedule)this._arRestore(schedule,schedule,0,0,5)
      if(key(u)==='kirito')me(u).attack=true
      if(u.exp31State){me(u).hitOnce=true;me(u).guarantee=false}
    }
    if(ctx.actualMP>=15){const x=this._arMate(u,'iori');if(x)this._arRestore(x,x,0,5)}
    if(this._场?.arPacts?.pairs)this._pairGeneralCast(u,s,ctx,hits)
    if(has(u,'主角聚光')&&(u.arHero||0)<2){
      u.arHero=(u.arHero||0)+1;this._arRestore(u,u,0,0,10);this._arCool(u)
    }
    for(const focus of this._arTeam(u,99,true).filter(x=>key(x)==='nyamu')){
      const lit=this._arUnit(me(focus).focus)
      const v=lit===u?(hits.find(alive)||this._arFoes(u)[0]):hits.find(v=>v===lit)
      if(!alive(v)||!alive(lit)||!has(lit,'聚光焦点'))continue
      if(!uses(focus,'聚光追击',round,focus.exp31Relic?4:3))continue
      const boost=me(focus).nextStagger||0
      delete me(focus).nextStagger
      this._arDeal(focus,v,focus.exp31Relic?.75:.60,'暗',10+boost,'聚光追击',true)
      const kana=this._arPactPartner(focus,'nyamu-kana-clip')
      if(kana&&lit===v&&lit.阵营!==focus.阵营&&this._arSpendPact('镜头指导')){
        this._arMark(focus,v,'镜头指导',1,{},true,'加奈对其造成的伤害提高 12%。')
        this._arPactFocus(focus,4,'镜头指导',[focus,kana])
      }
      if(lit===u)this._arRestore(focus,lit,0,6,focus.exp31Relic?4:0)
      if(lit===u&&this._pair(focus,'nyamu-love-charm')===u&&this._pairOnce('紫晶猫耳'))this._arBarrier(focus,u,this._数值(focus).魔攻*.7,'紫晶猫耳',1)
      if(uses(focus,'追击回馈',round,2))for(const x of unique([focus,lit.阵营===u.阵营?lit:null]))this._arRestore(focus,x,0,4,4)
    }
    if(!EXP31_IDS.has(u.档案ID)||s.arDoll||!s.手动倍率)return
    const q=me(u),stats=this._数值(u),a={u,s,ctx,p,id,j,k,t,targets,hits,foes,friends,q,round,team:this._arTeam(u),all:this._arFoes(u),stats,atk:stats.攻击,mag:stats.魔攻,def:tough(stats),
      heal:(x,n=0,m=0,f=0)=>this._arRestore(u,x,n,m,f,s.显示名称||s.名称),
      buff:(x,title,turns,mods={},desc='')=>this._arMark(u,x,title,turns,mods,false,desc),
      deb:(x,title,turns,mods={},desc='')=>this._arMark(u,x,title,turns,mods,true,desc),
      bar:(x,n,label,turns=2)=>this._arBarrier(u,x,n,label,turns),
      clean:(x,n=1,reg=null)=>this._arClean(u,x,n,true,reg),
      purge:(x,n=1,reg=null)=>this._arClean(u,x,n,false,reg),
      hit:(x,n,elem='光',st=0,magic=false)=>this._arDeal(u,x,n,elem,st,s.显示名称||s.名称,magic)}
    if(team5.has(k)||k==='mana')this._arSao(a)
    else if(['tomori','taki','soyo','rana','anon','sakiko','mutsumi','nyamu','uika','umiri'].includes(k))this._arBands(a)
    else if(dotMap[k])this._arGbc(a)
    else this._arMen(a)
    if(k==='nina')unmark(u,'双色引燃')
    this._arPactAfter(a)
    if(this._场?.arPacts?.pairs){this._pairBandCast(a);this._pairTeamCast(a)}
  }

  _arSao({u,s,ctx,id,k,t,p,q,hits,foes,friends,team,all,atk,mag,heal,bar,buff,deb,hit,clean,purge}){
    const action=id.replace(/^(?:basic|char|skill|ult)-[a-z]+-/,'')
    const player=this._arMate(u,'player'),basic=id.startsWith('basic-'),relic=u.exp31Relic
    const lead=hits[0]||t
    if(basic&&hits.length)heal(u,0,k==='sachi'?6:0,5+(k==='asuna'&&has(lead,'空隙标定')?4:0))
    const ret=(target,n=1)=>this._arShift(u,target,n,true)
    const giveStep=(v,n,title)=>{v.当前移动额度=(v.当前移动额度||0)+n;buff(v,title,1,{move:n,freeStep:1})}
    if(k==='asuna'){
      if(action==='gap-mark'&&t){
        for(const x of this._场.单位)if(mark(x,'空隙标定')?.owner===name(u))unmark(x,'空隙标定')
        if(t.阵营===u.阵营)buff(t,'轻步护拍',1,{reduce:.12})
        else this._arUnique(u,t,'空隙标定',2,{},true,'亚丝娜与她身边 1 格的队友命中提升 15%，破盾效率提高 '+(relic?20:12)+'%。')
      }
      if(action==='double-step'&&ctx.arCrit)buff(u,'双踏闪身',1,{dodge:.10})
      if(action==='ordered-step'){
        this._arStep(u,p);bar(u,atk*.65,'轻步银盾');clean(u,1,/减速|迟滞|寒滞/);buff(u,'轻步命中',2,{accuracy:.20})
      }
      if(action==='clean-switch'&&this._arSwap(u,t)){
        this._arTempo(u)
        const reward=relic&&uses(u,'切换校拍',u._回合)
        for(const x of [u,t]){buff(x,'轻步护拍',1,{reduce:.12});clean(x,1,/锁定/);if(reward)heal(x,0,0,6)}
      }
      if(action==='quad-cadence'&&ctx.arBreak)hit(lead,.60)
      if(action==='strict-riposte')buff(u,'自律架势',1,{},'近战直击减伤 25%，每轮反刺一次，造成 120% 光伤与 14 失衡。')
      if(action==='dawn-flurry'&&hits.some(x=>has(x,'空隙标定')))heal(u,0,0,12)
    }
    if(k==='argo'){
      if(action==='bounty-tag'&&t){purge(t,1,/隐蔽|隐身|潜行/);this._arUnique(u,t,'悬赏核验',2,{critTaken:.18,dodge:-.15},true,'揭露潜行。友方首次命中可为全队回复 '+(relic?6:4)+' 专注，每轮最多触发两次。')}
      if(basic)for(const v of hits)deb(v,'轻划',1,{dodge:-.06})
      if(action==='smoke-dust'){
        const smoke=this._arPlace(u,'smoke','烟雾粉',p,2,1,1,'box')
        for(const x of [...team,...all])if(smoke&&sq(p,x.位置)<=1)this._arTrap(x,x.位置,smoke)
      }
      if(action==='flank-hop'&&has(lead,'悬赏核验')){const m=mark(lead,'悬赏核验');m.turns=Math.min(3,m.turns+1)}
      if(action==='scouting-claw'&&hits.length){
        purge(lead,1,/隐蔽|隐身|闪避|潜行/)
        for(const x of this._场.arFields||[])if(gap(x.pos,lead.位置)<=2)x.revealed=true
      }
      if(action==='decoy-deal'){
        this._arPlace(u,'pouch','响铃小布囊',p,1,1,1)
        for(const v of all)if(gap(v.位置,p)<=1)deb(v,'诱饵干扰',1,{resist:-.15})
      }
      if(action==='hamstring-rip')for(const v of hits)deb(v,'迟滞',2,{move:-1,critTaken:.12})
      if(action==='exit-ledger')for(const v of friends){clean(v,1,/减速|束缚|迟滞/);giveStep(v,1,'撤步')}
      if(action==='no-loss-deal'&&hits.length){purge(lead,2);for(const v of team)heal(v,0,8,10)}
    }
    if(k==='sachi'){
      const m=mag*(this._arFoes(u,1).length?1:1.18)
      const calm=(v,n=1)=>{buff(v,'定心',Math.max(n,relic?2:1),{resist:relic?.08:0},'免疫轻度恐惧、慌乱和畏缩。');v.失衡值=Math.max(0,(v.失衡值||0)-4)}
      if(action==='quiet-lantern'){
        bar(t,m*(relic?.80:.60),'守望微光');clean(t,1,/精神|压力|恐惧|慌乱|减速|迟滞|寒滞/);calm(t)
      }
      if(basic&&hits.length&&dist(u,lead)===1)ret(lead)
      if(action==='warm-breath')calm(t)
      if(action==='frost-halt')for(const v of hits)deb(v,'寒滞',1,{move:-1})
      if(action==='quiet-wish')for(const v of friends){bar(v,m*.75,'冰晶静祈');clean(v,1,/恐惧|慌乱|压力|精神|冰|火|灼|冻结|寒/)}
      if(action==='say-no'){clean(t,9,/眩晕|晕眩|慌乱|恐惧|嘲讽/);buff(t,'清醒',1,{reduce:.18})}
      if(action==='crystal-veil')this._arPlace(u,'veil','冰晶微幕',u.位置,2,1,1,'box',{heal:m*.40})
      if(action==='window-rest'){
        for(const v of unique([u,t])){heal(v,0,14,10);bar(v,m*.8,'窗边小憩')}
        if(!q.melee&&!this._arFoes(u,1).length)this._arCool(u)
      }
      if(action==='homeward-light'){
        for(const v of team){bar(v,m*1.10,'归途微光');clean(v,2);calm(v,2)}
        if(q.bond&&player)buff(player,'免控一次',2)
      }
      for(const v of friends)if(ctx.arLow.includes(name(v))&&dist(u,v)<=3&&!has(v,'定心')&&uses(u,'低血定心',u._回合))calm(v)
    }
    if(k==='lisbeth'){
      const spend=n=>{const used=Math.min(q.heat,n);q.heat-=used;return used}
      if(action==='temper-tap'){
        const paid=spend(1)
        bar(t,atk*(paid?.70:.40),'淬火涂层');buff(t,'韧化涂层',2,{break:paid?.15:.08,pen:paid?.15:.08},'下一击享有破甲与破盾加成。')
      }
      if(action==='armor-dent')for(const v of hits)deb(v,'破甲',2,{armor:-.15})
      if(action==='anvil-guard'){bar(u,atk,'铁砧护盾');this._arTaunt(u,1,9,1,true)}
      if(action==='forge-sweep'){
        if(s.淬火)spend(1)
        for(const v of hits)this._arPush(u,v)
      }
      if(action==='quick-rivet'){
        const paid=s.淬火&&spend(1)
        bar(t,atk*.95,'急修护片');buff(t,'临时韧化',2,{armorReduce:.14,atk:paid?.12:0,pDmg:q.bond&&player===t?.10:0,critDmg:q.joint&&key(t)==='asuna'?.12:0,pen:relic?.20:0})
        if(relic)heal(u,0,4)
      }
      if(action==='molten-crack'){
        spend(3)
        for(const v of hits)deb(v,'脆弱',2,{taken:.12})
      }
      if(action==='hearth-rally'){
        for(const v of friends)buff(v,'炉边鼓舞',2,{pDmg:.12,break:.15})
        bar(u,atk*.60,'赤铁炉火')
      }
      if(action==='master-anvil'){
        for(const v of hits){
          const was=shield(v)
          v._护盾=(v._护盾||[]).filter(x=>x._状态||x.不可击碎||x.不可驱散)
          if(was>0&&!shield(v))ctx.arCrack=true
          deb(v,'破甲',2,{armor:-.15})
        }
        for(const v of this._arTeam(u,1,true))bar(v,atk*.85,'神匠护片')
      }
      if((hits.length&&action!=='molten-crack'||['hearth-rally','anvil-guard'].includes(action))&&uses(u,'炉火余温',u._回合,2))q.heat=Math.min(q.heatCap,q.heat+1)
      if(ctx.arCrack&&q.joint&&!q.jointUsed){
        const friend=this._arMate(u,'asuna')
        if(friend){q.jointUsed=true;this._arCool(friend)}
      }
    }
    if(k==='silica'){
      if(action==='partner-whistle'&&t!==u){this._arLink(u,t);this._arShift(u,t,1)}
      const mate=this._arUnit(q.partner)
      if(hits.some(marked)){
        giveStep(u,1,'影缝退步')
        if(basic)buff(u,'轻步警觉',1,{dodge:.05})
      }
      if(action==='quick-cut'&&hits.length&&alive(mate))this._arShift(u,mate)
      if(action==='alert-call'){
        for(const v of unique([u,t])){heal(v,0,0,8);bar(v,atk*.65,'同行警戒')}
        if(all[0])deb(all[0],'暴露',2,{critTaken:.12})
      }
      if(action==='twin-toss'&&has(lead,'暴露'))deb(lead,'减速',1,{move:-1})
      if(action==='honey-bread')for(const v of unique([u,t])){clean(v,1,/疲惫|疲劳|减速|迟滞/);heal(v,atk*.8,0,6);if(q.bond)buff(v,'精神安定',1,{resist:.15})}
      if(action==='assist-lash'&&hits.length){heal(u,0,0,8);if(relic)ret(lead)}
      if(action==='no-burden'){
        clean(u,9,/减速|锁定|迟滞/);buff(u,'轻装',1,{move:1,dodge:.25});q.guarantee=true;u.当前移动额度++
        if(hp(u)<=.5)heal(u,vit(u)*.08)
      }
      if(action==='spiral-dagger'){
        if(alive(mate)&&dist(u,mate)>1)this._arStep(u,this._arNear(u,mate.位置)[0],'回到同行者身旁')
        for(const v of unique([u,mate]))bar(v,atk*.75,'双旋护影')
      }
    }
    if(k==='mana'){
      if(action==='share')this._arSend(u,t,'icing')
      if(action==='half'){this._arPlant(u,'icing',t.位置);this._arShareTreat(u,t)}
      if(action==='wing')for(const x of unique([u,t])){bar(x,mag*.90,'翼心护盾');clean(x);this._arShareTreat(u,x)}
      if(action==='cruller'&&hits.length)heal([...team].sort((a,b)=>dist(a,lead)-dist(b,lead))[0],0,0,6)
      if(action==='window')this._arPlant(u,'icing',p,2,true)
      if(action==='voice'){for(const v of hits)purge(v);heal(u,0,Math.min(3,hits.length)*4)}
      if(action==='envelope'){
        this._arCool(u,9,true);for(const x of this._arOwned(u,'icing'))x.turns=Math.min(3,x.turns+1)
        this._arPlant(u,'icing',u.位置)
      }
      if(action==='two-horizons'){
        const stock=this._arOwned(u,'icing')
        for(const x of team){bar(x,stock.length*mag*.45,'双星糖衣');heal(x,0,0,12);clean(x);this._arShareTreat(u,x)}
        for(const x of stock)this._arDrop(x,'分享')
      }
    }
  }

  _arBands({u,s,ctx,id,k,t,p,q,j,hits,foes,friends,team,all,atk,mag,def,heal,bar,buff,deb,hit,clean,purge}){
    const lead=hits.find(v=>M.占有(v,p))||hits[0]||t
    const cover=team.filter(x=>ctx.arCells?.some(p=>M.占有(x,p)))
    const first=()=>uses(u,'首次普攻',u._回合)
    const low=(r=99)=>this._arLow(u,r)||u
    const prime=()=>this._arCool(u,99,true,true)
    const extra=(v,n=1)=>{v.当前移动额度=(v.当前移动额度||0)+n}
    const status=(v,title)=>this._arUnique(u,v,title,2,{},true)
    const grant=(v,label,n,rate=1)=>{const spill=n-Math.max(0,vit(v)-v.当前资源.生命);heal(v,n);if(spill>0)bar(v,Math.min(vit(v)*.45,spill*rate),label)}
    const primeStrike=(x,steps=1)=>{this._arPush(u,x,steps);return true}
    const clearBudget=title=>{if(u.arBudget)delete u.arBudget[title]}
    if(j===0&&hits.length)heal(u,0,k==='mutsumi'?0:5,k==='rana'&&ctx.arCrit?9:5)
    if(j===6&&!['mutsumi','sakiko'].includes(k))prime()
    if(k==='tomori'){
      const magic=mag*(1+this._arHeart(u)),count=this._arOwned(u,'pebble').length
      if(id==='char-tomori-send-star')this._arSend(u,t)
      if(!j&&hits.length&&first()){const v=low(3);if(!clean(v))heal(v,0,0,4)}
      if(j===1||j===5){
        for(const v of hits)deb(v,'心弦震颤',2,{def:-.10})
        if(hits.length)this._arPlant(u,'pebble',j===1?low().位置:p,j===1?1:2)
        if(j===5)heal(u,0,hits.length*4,hits.length*4)
      }
      if(j===2){heal(t,magic*.95);clean(t,2);buff(t,'绷带星光',2,{speed:.15,reduce:.12});this._arPlant(u,'pebble',t.位置)}
      if(j===3)for(const x of friends){if(hp(x)<=.65||bad(x))bar(x,magic*.75,'星光护盾');buff(x,'迷路行军',2,{both:.18,crit:.12,move:1});heal(x,0,0,8)}
      if(j===4){
        for(const x of hits)purge(x)
        for(const x of cover){heal(x,magic*.85);clean(x)}
      }
      if(j===6){this._arPlant(u,'pebble',u.位置,2);buff(u,'真心递出',1,{},'逆境心声达到 30% 上限。')}
      if(j===7){
        const cover=this._pair(u,'tomori-sakiko-sheet')
        const favored=cover?.exp31State?.chanting?cover:null
        const priority=[...team].sort((a,b)=>Number(b===favored)-Number(a===favored)||hp(a)-hp(b))
        for(const x of team){clean(x,2);heal(x,magic*1.35,15,18);buff(x,'诗超绊',2,{both:.22,crit:.15,final:.18});buff(x,'免控一次',2)}
        for(let i=0;i<count;i++)this._arSend(u,priority[i%priority.length])
      }
      if((j===4?cover.length:j===7?team.length:friends.length)>=2){heal(u,0,6);buff(u,'逆境和声',2,{final:.12})}
    }
    if(k==='soyo'){
      const power=v=>mag*(1.15+(hp(v)<=.50?.25:0)+(q.tide?.30:0))
      const water=(v,n)=>{const bonus=hp(v)<=.50;grant(v,'琉璃水盾',power(v)*n);if(bonus)heal(v,0,6)}
      const anchors=team.filter(v=>mark(v,'水影锚点')?.owner===name(u))
      if(id==='char-soyo-water-anchor'){
        if(q.rewind)for(const v of anchors)heal(v,Math.max(0,mark(v,'水影锚点').hp-v.当前资源.生命))
        this._arAnchor(u,t,!!q.rewind);delete q.rewind
      }
      if(j===0&&hits.length&&first())water(low(3),.35)
      if(j===1){
        water(t,1.05);clean(t)
        if(this._pair(u,'soyo-love-ribbon')===t&&this._pairOnce('清泉首触'))this._pairAnchor(u,t,true)
        const m=mark(t,'水影锚点');if(m){m.turns++;buff(t,'水镜',2,{reduce:.12})}
      }
      if(j===2){for(const x of hits)deb(x,'涟漪迟缓',2,{move:-1,both:-.12});for(const x of cover)water(x,.65)}
      if(j===3){for(const x of friends){bar(x,power(x)*1.15,'琉璃水盾');clean(x)}heal(u,0,0,4*Math.min(4,friends.length))}
      if(j===4)for(const x of hits){
        purge(x);if(smallMob(x)){if(dist(u,x)>1)this._arShift(x,u);else primeStrike(x)}
        deb(x,'水锁束缚',1,{root:1,resistance:-.15})
      }
      if(j===5){
        const v=[...team].filter(x=>x!==t&&!x.arReturned&&dist(x,u)<=5).sort((a,b)=>hp(a)-hp(b))[0]
        for(const x of unique([t,v])){this._arAnchor(u,x,true);bar(x,power(x)*.75,'双锚回护');heal(x,0,0,8)}q.rewind=true
      }
      if(j===6){for(const x of anchors)heal(x,0,10,10);q.tide=true}
      if(j===7){
        for(const x of team){
          water(x,1.5);clean(x,2);heal(x,0,0,12);buff(x,'永恒潮汐',2,{reduce:.18})
          const m=mark(x,'水影锚点')
          if(m){heal(x,Math.max(0,m.hp-x.当前资源.生命));m.turns=Math.max(2,m.turns)}
        }
        for(const x of hits)purge(x)
      }
      if(q.tide&&[1,2,3,5,7].includes(j))delete q.tide
    }
    if(k==='taki'){
      if(id==='char-taki-shield-line'){bar(u,def*.90,'紫晶防线');buff(u,'强拍',2,{reduce:.12})}
      if(j===1)for(const x of hits){
        const before=dist(u,x);primeStrike(x)
        if(alive(x)&&before===dist(u,x)){this._arDeal(u,x,1,'雷',0,'碰撞',false,{fixed:def*.85});deb(x,'碰撞减速',1,{move:-1})}
      }
      if(j===2){
        buff(u,'紫晶重甲',2,{def:.25,reduce:.12});bar(u,def*1.30,'紫晶重盾')
        if(t!==u){bar(t,def*.85,'紫晶护盾');buff(t,'紫晶防护',2,{reduce:.10})}
      }
      if(j===3){for(const x of hits)purge(x);this._arTaunt(u,1)}
      if(j===4){for(const v of hits)deb(v,'震荡',2,{both:-.15,def:-.15});bar(u,hits.length*def*.35,'地鸣晶甲')}
      if(j===5&&effect(u,'reduce')>=.15)for(const x of hits)deb(x,'眩晕',1,{stun:1,root:1})
      if(j===6){clean(u);heal(u,vit(u)*.18);buff(u,'节奏强化',2,{def:.30,reduce:.15})}
      if(j===7){
        for(const x of hits){purge(x,2);deb(x,'紫晶重压',2,{both:-.2})}this._arTaunt(u,2)
        for(const x of team){bar(x,def*1.20,'紫晶要塞');buff(x,'紫晶要塞',2,{reduce:.15})}
      }
    }
    if(k==='rana'){
      if(id==='char-rana-interest')this._arUnique(u,t,'有趣',999,{},true,'无视部分物防，远离或攻击其他人会被贴咬。')
      if(j===1)for(const x of hits){deb(x,'割裂',2,{taken:.08});if(has(x,'有趣'))hit(x,.55,'风')}
      if(j===2&&hits.length)extra(u)
      if(j===3){heal(u,vit(u)*.12);buff(u,'野猫竖毛',2,{dodge:.25,speed:.15});bar(u,atk*.65,'风绒')}
      if(j===5)for(const x of hits){purge(x);if(has(x,'有趣'))clearBudget('贴咬')}
      if(j===6){clearBudget('贴咬');buff(u,'猫步疾走',1,{atk:.20,critDmg:.30,move:2});extra(u,2)}
      if(j===7&&(ctx.arKill||ctx.arCrack)){
        this._arCool(u,1,false,true);buff(u,'追猎兴起',2,{atk:.18,speed:.18,critDmg:.25});u.当前行动点++;extra(u,2)
      }
    }
    if(k==='anon'){
      if(id==='char-anon-rush'){
        for(const x of unique([t,u])){extra(x);heal(x,0,0,6)}
        buff(u,'冲劲',1,{})
      }
      if(j===0&&hits.length&&first())heal(low(3),0,0,4)
      if([1,5,7].includes(j))for(const v of hits)deb(v,'绯焰印记',2,{},'受到三连刺时为爱音的队伍回复专注。')
      if(j===2){for(const x of hits)purge(x);bar(u,atk*.80,'蔷薇护盾')}
      if(j===3){for(const x of friends){clean(x);buff(x,'同台喝彩',2,{speed:.15,move:1,both:.12});heal(x,0,0,8)}heal(u,0,4*friends.length)}
      if(j===4&&has(lead,'绯焰印记'))for(const v of team)heal(v,0,0,12)
      if(j===5)bar(u,Math.min(4,hits.length)*atk*.35,'花瓣护盾')
      if(j===6)buff(u,'安可预备',1,{atk:.20,crit:.18,speed:.20})
      if(j===7){
        for(const x of hits)purge(x)
        for(const x of team){clean(x);heal(x,0,12,15);bar(x,atk*.85,'绯色安可');buff(x,'全员安可',2,{speed:.2,move:1,both:.15})}
      }
    }
    if(k==='sakiko'){
      if(id==='char-sakiko-crescent-chant')this._arChant(u,0,u.位置)
      if(j===1)for(const x of hits)deb(x,'感电',2,{resistance:-.12},'受到的雷属性伤害增加 10%。')
      if(j===2){
        if(q.chanting&&q.chant){bar(u,mag*1.10,'滑奏月盾');q.chant.boost+=.20}
        else{bar(u,mag*.80,'滑奏月盾');this._arShift(u,all[0],2,true)}
      }
      if([3,4,5].includes(j)&&foes.length)this._arChant(u,j,p,t,ctx.arCells)
      if(j===6&&q.chanting){buff(u,'加速拍',2,{});this._pairSong(u);if(--q.chantTurns<=0)this._arThunder(u)}
      if(j===7){
        for(const x of hits)purge(x,2)
        if(!q.chanting)this._arChant(u,0,u.位置)
        bar(u,mag*1.50,'弯月咏唱')
      }
      if(hits.length&&ctx.actualMP>=14&&uses(u,'绝对音感',u._回合))heal(u,0,6,6)
    }
    if(k==='mutsumi'){
      const puppets=this._arOwned(u,'puppet'),mortis=q.mode==='mortis'
      if(id==='char-mutsumi-marionette')this._arPlant(u,'puppet',p,1,true)
      if(id==='char-mutsumi-mask-switch')this._arForm(u,!mortis)
      if(!mortis){
        if(j===1&&lead){deb(lead,'僵线',2,{speed:-.12});if(puppets.some(x=>gap(x.pos,lead.位置)<=1))this._arThreads(u)}
        if(j===2){for(const x of friends)bar(x,mag*1.15,'人偶薄盾');for(const x of puppets)x.turns=3}
        if(j===3){
          const doll=puppets.find(x=>same(x.pos,p)),start={...u.位置}
          const moved=doll?this._arStep(u,doll.pos,'牵丝换位'):this._arSwap(u,t)
          if(moved){
            if(doll)doll.pos=start
            for(const x of all)if(gap(start,x.位置)<=1||gap(p,x.位置)<=1){hit(x,1.20,'暗',0,true);deb(x,'僵线',2,{speed:-.12})}
          }
        }
        if(j===4)for(const x of hits)deb(x,'傀线定身',1,{root:1})
        if(j===5&&hits.length){const v=all.find(x=>x!==lead&&dist(u,x)<=4);if(v)hit(v,1.45,'暗',12,true);heal(low(),mag*.85)}
        if(j===6){q.threads=Math.min(4,q.threads+2);prime();buff(u,'静默呼唤',2,{mag:.15,heal:.15})}
        if(j===7){
          for(const x of hits)deb(x,'傀儡束缚',1,{root:1})
          this._arPlant(u,'puppet',u.位置,(u.exp31Relic?3:2)-puppets.length)
          for(const v of team){bar(v,mag*1.20,'静默剧场');heal(v,0,15,15)}
        }
      }else{
        if(j===0&&lead&&(has(lead,'僵线')||has(lead,'撕裂')))this._累计失衡(lead,4,u,{})
        if(j===1&&has(lead,'僵线')){unmark(lead,'僵线');hit(lead,.65,'暗',0,true);heal(u,0,0,10)}
        if(j===2){bar(u,mag*.95,'绯红护罩');buff(u,'墨影穿刺',2,{pen:.30,critDmg:.25})}
        if(j===3||j===4)for(const v of hits)deb(v,'撕裂',2,{taken:.15})
        if(j===4&&hits.length>=2)heal(u,vit(u)*.15)
        if(j===5&&hits.length&&ctx.arLow.includes(name(lead)))u.当前行动点++
        if(j===6){q.duration++;q.echo=Math.min(3,q.echo+1);buff(u,'下一幕',2,{final:.25})}
        if(j===8){q.echo=0;if(ctx.arKill){u.当前行动点++;heal(u,vit(u)*.20)}}
      }
      if(j===7||j===8)for(const x of u.技能.filter(x=>x.限定形态))u.冷却[x.名称]=s.冷却回合
    }
    if(k==='nyamu'){
      if((id==='char-nyamu-spotlight'||j===3)&&t){
        q.focus=name(t)
        const enemy=t.阵营!==u.阵营
        this._arUnique(u,t,'聚光焦点',999,enemy?{taken:.18,critTaken:.25,def:-.15}:{both:.20,crit:.15,critDmg:.25,speed:.15},enemy)
      }
      const lit=this._arUnit(q.focus),ally=alive(lit)&&lit.阵营===u.阵营?lit:null
      if(j===0&&lit===lead&&lead)deb(lead,'曝光破绽',1,{taken:.10})
      for(const v of hits){
        if(good(v)&&uses(u,'镜头',u._回合)){
          const copy=v.arMarks?.find(m=>!m.bad&&!m.locked)
          if(purge(v)&&ally&&copy)buff(ally,'镜像 · '+copy.name,Math.min(2,copy.turns),{...copy.mods})
        }
        if([1,2,4,7].includes(j))deb(v,j===7?'重度曝光':'曝光',2,{taken:j===7?.20:.10,both:j===4?-.15:0})
        if([1,4,7].includes(j))purge(v,j===1?1:2)
      }
      if(j===1&&lit===lead)hit(lead,.6,'暗',10,true)
      if(j===2){this._arShift(u,lead,2,true);for(const x of unique([u,low()]))bar(x,mag*.90,'镜纱盾')}
      if(j===3){bar(t,mag*1.20,'独家镜头');buff(t,'独家剪辑',2,{both:.02});clean(t,2);heal(t,0,14,16)}
      if(j===4&&ally)heal(ally,0,3*hits.length,4*hits.length)
      if(j===5&&ally&&lead){
        const e=ally.技能.find(v=>v.名称==='普通武器攻击')?.效果?.[0]
        this._arDeal(ally,lead,(e?.威力||1)*(e?.段数||1),e?.元素||'无',e?.失衡增加||8,'同框协同',e?.数值来源==='魔攻')
      }
      if([3,5,6].includes(j))clearBudget('聚光追击')
      if(j===6&&ally)buff(ally,'黄金时段',1,{final:.18,critDmg:.20})
      if(j===7){
        for(const x of team){heal(x,0,12,15);bar(x,mag*.95,'聚光终幕')}
        for(let i=0;i<2;i++)hit(hits.find(alive),.60,'暗',10,true)
      }
    }
    if(k==='uika'){
      if(id==='char-uika-sight')status(t,'星蚀标靶')
      for(const x of hits){
        if(dist(u,x)<=1)buff(u,'近身掩护',1,{speed:.15})
        for(const v of team)if(dist(x,v)<=2&&(v.exp31State?.chanting||hp(v)<=.50||has(v,'聚光焦点')))heal(v,0,6)
        if(j===1&&has(x,'星蚀标靶')){hit(x,.45);heal(u,0,0,6)}
        if(j===2||j===5)deb(x,'星蚀标靶',2,{})
        if(j===4)purge(x)
      }
      if(j===2){this._arShift(u,lead,2,true);bar(u,atk*.70,'星幕')}
      if(j===3){grant(t,'星羽',atk*.90);clean(t);buff(t,'疗愈星羽',2,{crit:.12,reduce:.12})}
      if(j===5)heal([...team].sort((a,b)=>a.当前资源.魔力-b.当前资源.魔力)[0],0,4*hits.length)
      if(j===6)buff(u,'校准星轨',2,{range:1,critDmg:.30,pen:.20})
      if(j===7)for(const v of team){heal(v,0,10,12);bar(v,atk*.85,'星辉守望')}
    }
    if(k==='umiri'){
      if(id==='char-umiri-watch'||j===2||j===7)this._arPlace(u,'guard','冷锋警戒区',j?u.位置:p,j===2?1:2,1,j===7?2:1,'box')
      if([1,5,7].includes(j))for(const x of hits)deb(x,'寒锋迟滞',2,{move:-1,both:j===7?-.20:0})
      if(j===1)bar(u,atk*.60,'冷锋护盾')
      if(j===2||j===7)this._arTaunt(u,j===7?3:1)
      if(j===3){
        for(const x of unique([t,u])){bar(x,atk*1.15,'寒铁冰盾');clean(x)}
        if(t!==u)buff(t,'协防',2,{share:.35})
      }
      if(j===4)for(const x of hits)purge(x)
      if(j===5)bar(u,Math.min(4,hits.length)*atk*.40,'霜刃冰盾')
      if(j===6){clearBudget('警戒');heal(u,vit(u)*.15,0,12)}
      if(j===7)for(const x of team)bar(x,atk*1.35,'冷锋堡垒')
    }
  }

  _arDotKinds(u){
    return new Set(this._arFoes(u).flatMap(t=>Object.keys(t.gbcDots||{}))).size
  }
  _exp31ApplyDot(t,id,u,turns=2,spread=false,opening=false){
    if(!hostile(u,t)||!alive(u)||!GBC_DOTS[id])return
    const x=GBC_DOTS[id],a=t.gbcDots??={},v=a[id]
    if(!v&&!opening&&!spread&&id===dotMap.nina&&this._arPact(u,'nina-band-badge'))turns=Math.min(turns+1,3)
    if(spread&&v?.turns>=turns)return
    a[id]={id,name:x.name,owner:name(u),source:name(u),ownerId:u.档案ID,turns:Math.max(v?.turns||0,turns),spread,
      power:u.exp31Relic?x.relicRate:x.rate,elem:x.elem,stagger:x.stagger,stat:x.stat}
    if(has(u,'弦音余韵'))this._累计失衡(t,5,u,{})
    this._演出事件({类型:'持续伤害附着',行动者:name(u),目标:name(t),名称:x.name,持续回合:a[id].turns})
  }
  _exp31TickDots(t,efficiency=1,consumeTurn=true,allowSplash=true,only=null,detonator=null){
    if(!t?.gbcDots||!alive(t))return 0
    const round=this._场.轮次,zone=this._arZone(t,'frost')
    const frost=zone&&this._arUnit(zone.owner)
    const extra=frost&&this._pair(frost,'cross-tomo-pasan')?.10:0
    const boost=key(detonator)==='nina'&&has(detonator,'双色引燃')?1.18:1
    const rate=efficiency*boost*(1+effect(t,'dotTaken')+(zone?.25:0)+extra)*(key(detonator)==='nina'?1+Math.min(5,countDistinctDots(t))*(detonator.exp31Relic?.14:.10):1)
    let total=0
    for(const [id,dot] of Object.entries(t.gbcDots)){
      if(only&&id!==only)continue
      if(!alive(t))break
      const cfg=GBC_DOTS[id],src=this._arUnit(dot.owner||dot.source)
      if(!cfg||dot.turns<=0){delete t.gbcDots[id];continue}
      if(src){
        const power=(dot.power||dot.rate||(src.exp31Relic?cfg.relicRate:cfg.rate))*rate
        const n=this._arDeal(src,t,power,cfg.elem,Math.round(cfg.stagger*efficiency),cfg.name,cfg.stat==='魔攻',{dot:true,pen:(zone&&id===dotMap.subaru&&this._pair(src,'duo-subaru-tomo')?.3:cfg.pen||0)+(has(src,'精准节拍')?.2:0),id})
        total+=n||0
        const tomo=this._arMate(src,'tomo'),momo=this._arMate(src,'momoka')
        if(tomo&&uses(tomo,'校音',round,4))this._arRestore(tomo,tomo,0,3,0,'零误差校音')
        if(allowSplash&&momo){
          const long=this._arPact(momo,'momoka-band-strap')
          const v=this._pairLightning(momo,this._arFoes(momo).filter(x=>x!==t&&dist(t,x)<=(long?3:2)))
          const cap=2+(this._pair(momo,'cross-momoka-kikuri')?1:0)+(me(momo).arcRound===round&&this._pair(momo,'duo-momoka-rupa')?1:0)
          if(v&&uses(momo,'弦波',round,cap)){
            this._pairArc(momo,v)
            if(long&&this._arSpendPact('弦颤',this._场.回合序号))this._arRestore(momo,momo,0,0,4,'弦颤传导')
            this._arDeal(momo,v,.35,'雷',0,'连锁弦波')
            const one=Object.values(v.gbcDots||{}).sort((a,b)=>a.turns-b.turns)[0]
            if(one)one.turns=Math.min(3,one.turns+1)
          }
        }
      }
      if(consumeTurn&&--dot.turns<=0)delete t.gbcDots[id]
    }
    if(!Object.keys(t.gbcDots).length)delete t.gbcDots
    if(total>0&&detonator&&this._场?.arPacts?.pairs)this._pairDetonate(detonator,t)
    return total
  }
  _arGbc({u,s,ctx,id,k,t,p,q,j,hits,foes,friends,team,all,atk,mag,def,heal,bar,buff,deb,hit,clean,purge}){
    const lead=hits.find(x=>M.占有(x,p))||t||hits[0],kind=dotMap[k]
    const nearby=(x,r=2)=>all.filter(v=>alive(v)&&v!==x&&dist(x,v)<=r).sort((a,b)=>dist(a,x)-dist(b,x))
    const det=(v,m=1,tag=null)=>this._exp31TickDots(v,m,false,true,tag,u)
    const spread=(x,y)=>{for(const [id,v] of Object.entries(x?.gbcDots||{}))this._exp31ApplyDot(y,id,this._arUnit(v.owner)||u,1,true)}
    if(!j&&hits.length)heal(u,0,k==='tomo'?5:0,k==='subaru'?7:k==='tomo'?5:6)
    const frost=(r)=>this._arPlace(u,'frost','霜蚀音域',p,3,u.exp31Relic?2:1,r)
    if(id==='char-tomo-frost-domain'){frost(2);return}
    for(const x of hits){
      if(!alive(x))continue
      const hasDot=x.gbcDots?.[kind]?.turns>0
      this._exp31ApplyDot(x,kind,u)
      const count=countDistinctDots(x)
      if(k==='nina'){
        if(hasDot)det(x,.50,kind)
        if(x.gbcDots?.[dotMap.tomo]&&this._arZone(u,'frost',true)&&this._pair(u,'duo-nina-tomo'))this._exp31TickDots(x,.6,false,false,dotMap.tomo)
        if(j===2)det(x,1+Math.max(0,count-1)*.15,kind)
        if(j===3)deb(x,'灼甲',2,{armor:-.18})
        if(j===6||j===7)det(x,j===6?.80:this._arPact(u,'nina-band-badge')?1.30:1.20)
      }
      if(k==='momoka'){
        if(j===1||j===6){
          const v=this._pairLightning(u,nearby(x,this._arPact(u,'momoka-band-strap')?3:2))
          if(v){this._pairArc(u,v);for(let i=0;i<(j===6?3:1);i++)hit(v,j===6?.35:.60,'雷');if(j===1)this._exp31ApplyDot(v,kind,u)}
        }
        if(j===3){
          if(x.exp31State?.chanting){
            x.exp31State.chanting=false;x.exp31State.chantTurns=0;delete x.exp31State.chant
            for(const o of this._arOwned(x,'track'))this._arDrop(o,'打断')
          }
          purge(x,1,/蓄力/)
        }
        if(j===5){det(x,1,kind);deb(x,'过载减速',1,{move:-1})}
      }
      if(k==='subaru'){
        heal(u,0,0,3*count)
        if((j===2||q.distance>=3||this._arBack(u,x))&&uses(u,'延长'+name(x),u._回合)){
          for(const v of Object.values(x.gbcDots||{}))v.turns=Math.min(3,v.turns+1)
          this._pairStretch(u,x)
        }
        if(j===1)deb(x,'笑脸裂口',1,{final:-.15})
        if(j===4&&count>=3)purge(x)
        if(j===6)for(let i=0;i<4;i++)det(x,.25,kind)
        if(j===7){
          for(const v of Object.values(x.gbcDots||{}))v.turns=3
          deb(x,'禁疗',2,{heal:-.70,taken:.20})
        }
      }
      if(k==='tomo'){
        if(j===1)deb(x,'霜蚀减速',1,{move:-1})
        if(j===3&&this._arZone(x,'frost')){deb(x,'冰封减速',1,{move:-2});heal(u,0,8)}
        if(j===5&&count>=2)det(x,1,kind)
        if(j===6&&count>=3)deb(x,'冻结',1,{root:1})
        if(j===7)deb(x,'零下交响',2,{dotTaken:.4})
      }
      if(k==='rupa'){
        if(j===3)deb(x,'震裂斧痕',2,{atk:-.15})
        if(j===4){this._arPush(u,x,2);deb(x,'岩崩减速',2,{move:-1})}
        if(j===7)det(x,.85)
      }
    }
    if(k==='nina'){
      if(j===4)this._arPlace(u,'ember','余烬带',ctx.施术位置,1,1,0,'diamond',{cells:ctx.arCells})
      if(j===5){bar(u,vit(u)*.40,'赤火');clean(u);buff(u,'火心',2,{})}
    }
    if(k==='momoka'){
      if(j===2&&lead)for(const v of nearby(lead).slice(0,2))spread(lead,v)
      if(j===4)for(const v of unique([t,u])){clean(v);heal(v,vit(v)*.30,10);buff(v,'弦音余韵',2,{})}
      if(j===7){
        const x=[...all].filter(alive).sort((a,b)=>countDistinctDots(b)-countDistinctDots(a))[0]
        if(x){
          for(const v of nearby(x,3)){spread(x,v);this._exp31ApplyDot(v,kind,u,1,true);det(v,.90,kind)}
          det(x,.90,kind)
        }
      }
    }
    if(k==='subaru'&&j===5){clean(u,1,/定身|束缚|冻结/);this._arShift(u,all[0],2,true);buff(u,'巷口闪身',1,{dodge:.40})}
    if(k==='tomo'){
      if(j===2)for(const x of foes)deb(x,'音律共振',2,{dotTaken:.30,resistance:-.15})
      if(j===4){clean(t);heal(t,0,12);buff(t,'精准节拍',2,{},'持续伤害额外无视 20% 防御。')}
      if(j===7){frost(3);for(const v of team)heal(v,0,15)}
    }
    if(k==='rupa'){
      if(j===1){const factor=.28+.04*Math.min(5,this._arDotKinds(u));for(const v of this._arTeam(u,3)){heal(v,factor*vit(v));clean(v)}}
      if(j===2){
        const v=this._arTeam(u,2,true).filter(x=>x!==t).sort((a,b)=>hp(a)-hp(b))
        for(const x of unique([u,t,...v]).slice(0,3))bar(x,this._数值(u).防御*.5,'岩叶')
        this._arTaunt(u,2)
      }
      if(j===5){for(const x of this._arTeam(u,2))bar(x,vit(x)*.30,'低音岩盾');for(const x of this._arFoes(u,2))det(x,.65)}
      if(j===6){heal(u,vit(u)*.35);bar(u,vit(u)*.60,'磐石');buff(u,'不动如山',2,{controlGuard:1,retaliate:1.8,limit:2});buff(u,'反击架势',2,{retaliate:1.8,limit:2})}
      if(j===7)for(const x of team){heal(x,vit(x)*.45);bar(x,vit(x)*.55,'金叶岩盾')}
    }
  }

  _arVerify(u,check){
    const q=me(u)
    q.verifyMode=check;q.checked=!!(check||q.checked)
    if(check){
      const h=this._pair(u,'duo-hachiman-zaimokuza')
      if(h){this._pairRestore(u,h,0,6);this._pairMark(u,h,'废稿核验',{dark:.18},2)}
    }
    unmark(u,check?'剑豪宣言':'务实核验')
    if(check)this._arMark(u,u,'务实核验',1,{def:.20,controlGuard:1})
    else{this._arMark(u,u,'剑豪宣言',2,{atk:.15});this._arBarrier(u,u,vit(u)*.4,'宣言盾')}
  }
  _arMen({u,s,ctx,id,k,t,p,q,j,hits,foes,friends,team,all,atk,mag,def,heal,bar,buff,deb,hit,clean,purge}){
    const lead=hits[0]||t,low=(n=99)=>this._arLow(u,n)||u
    const plus=(x,n=1)=>{x.当前移动额度=(x.当前移动额度||0)+n}
    const hpBar=(x,pct,label)=>bar(x,vit(x)*pct,label)
    const purgeShield=v=>{
      const before=v._护盾?.length||0
      v._护盾=(v._护盾||[]).filter(x=>x.不可击碎||x.不可驱散||x._状态)
      if(v._护盾.length<before)this._pairRefund(u)
    }
    const provoke=(radius=2,n=9)=>this._arTaunt(u,radius,n)
    const crush=(x,r=.15)=>deb(x,'破甲',2,{armor:-r})
    const weaker=(x,r=.15)=>deb(x,'削力',2,{atk:-r})
    const cover=(x,r=.15)=>buff(x,'稳固防线',2,{reduce:r})
    const interrupt=v=>{if(!alive(v))return;purge(v,1,/蓄力/);if(v.exp31State?.chanting){v.exp31State.chanting=false;v.exp31State.chantTurns=0;delete v.exp31State.chant;for(const x of this._arOwned(v,'track'))this._arDrop(x,'打断')}}
    const allyHit=(v,x)=>{if(v&&x){const e=v.技能?.find(s=>s.名称==='普通武器攻击')?.效果?.[0];this._arDeal(v,x,(e?.威力||1)*(e?.段数||1),e?.元素||'无',e?.失衡增加||8,'合击',e?.数值来源==='魔攻')}}
    if(j===0&&hits.length)heal(u,0,k==='tomoya'?5:k==='iori'&&bad(lead)?4:0,['ducker','saika'].includes(k)?7:k==='hayato'&&this._arTeam(u,3,true).length>=2?10:6)
    if(k==='kirito'){
      const posts=this._arOwned(u,'exit').sort((a,b)=>gap(a.pos,u.位置)-gap(b.pos,u.位置))
      const recall=()=>{
        const x=posts.find(o=>s.追击||this._arOpen(u,o.pos)&&!same(o.pos,u.位置))
        if(!x)return
        if(s.追击)buff(u,'退路追击',1,{},'下一次命中追加一段普通攻击。')
        else{clean(u,1,/减速|迟滞|定身/);this._arStep(u,x.pos,'回撤')}
        this._arDrop(x,'回撤');q.attack=false
      }
      if(id==='char-kirito-exit')this._arPlace(u,'exit','第二退路',p,3,u.exp31Relic?2:1)
      if(id==='char-kirito-return')recall()
      if(hits.length&&has(u,'退路追击')){unmark(u,'退路追击');allyHit(u,lead)}
      for(const x of hits){deb(x,'实测样本',2);if(j===1)this._arPush(u,x);if(j===3)crush(x,.18)}
      if(j===4){recall();buff(u,'退路步法',1,{dodge:.35});buff(u,'下击强化',2,{final:.20})}
      if(j===5){hpBar(u,.35,'招架');buff(u,'反击架势',1,{retaliate:1.20,melee:.40})}
      if(j===6&&(ctx.arBreak||lead?.状态?.some(s=>s.名称==='失衡'))){heal(u,0,10);plus(u,2)}
      if(j===7&&(ctx.arKill||ctx.arBreak))recall()
    }
    if(k==='klein'){
      if(j===1)for(const v of hits)deb(v,'灼烧',2,{burn:.15})
      if(j===2){this._arClose(u,t);hpBar(t,.4,'并肩火盾');clean(t,1,/畏缩/);buff(u,'下击强化',2,{atk:.18})}
      if(j===3)for(const v of hits){interrupt(v);weaker(v)}
      if(j===4)for(const v of friends){heal(v,vit(v)*.25,0,10);buff(v,'并肩热浪',2,{atk:.12})}
      if(j===5||j===7)for(const v of hits)this._arPush(u,v)
      if(j===5)hpBar(u,Math.min(.75,hits.length*.15),'烈焰护盾')
      if(j===7)for(const v of team)buff(v,'不散阵线',2,{reduce:.18,atk:.15})
    }
    if(k==='agil'){
      if(id==='char-agil-appraise')this._arUnique(u,t,'明账估价',2,{},true,'受到物理伤害增加 14%，被击破失衡时为敌方全队回复 8 MP。')
      if(j===1)for(const x of hits)crush(x)
      if(j===2){bar(t,def*.45,'商行岩墙');buff(t,'稳住重心',2,{brace:1});provoke()}
      if(j===3&&has(lead,'明账估价'))purgeShield(lead)
      if(j===4){heal(t,vit(t)*.35,12);clean(t);cover(t)}
      if(j===5)for(const x of hits)weaker(x)
      if(j===7){for(const x of hits)purgeShield(x);for(const x of team){hpBar(x,.5,'山岳岩盾');heal(x,0,12)}}
    }
    if(k==='diabel'){
      if(id==='char-diabel-flag')this._arPlace(u,'flag','前线令旗',p,3,1,2)
      if(j===1)for(const v of hits)deb(v,'公议集火',2,{taken:.14})
      if(j===2)for(const v of friends){hpBar(v,.35,'整队光盾');buff(v,'整队',1,{move:1});clean(v,1,/减速|迟滞/)}
      if(j===3)for(const v of hits){interrupt(v);if(!this._预测&&this._arRoll(u,v,'盾击')<.75)deb(v,'眩晕',1,{stun:1,root:1})}
      if(j===4){
        const other=team.filter(x=>x!==u&&x!==t&&x.体型===t.体型&&dist(x,u)<=4&&!this._arRoot(x)).sort((a,b)=>dist(a,t)-dist(b,t))[0]||u
        if(this._arSwap(other,t))for(const x of [other,t]){hpBar(x,.30,'轮换光盾');heal(x,0,0,8)}
      }
      if(j===6)for(const v of team)if(this._arZone(v,'flag',true)){heal(v,vit(v)*.30);buff(v,'不溃共识',2,{resist:.35,reduce:.15})}
      if(j===7){
        for(const x of all)if(this._arZone(x,'flag'))hit(x,2.55,'光',38)
        for(const v of team)buff(v,'破晓共识',2,{final:.18,crit:.15})
      }
    }
    if(k==='kibaou'){
      if(id==='char-kibaou-confront')this._arUnique(u,t,'摊牌质询',2,{armor:-.18,taken:.10})
      if(j===1){provoke();hpBar(u,.4,'据理力争')}
      if(j===2)for(const x of hits)crush(x,.22)
      if(j===3)for(const x of hits){const prev=dist(u,x);this._arPush(u,x);if(alive(x)&&dist(u,x)===prev)this._累计失衡(x,15,u,{})}
      if(j===4)for(const x of friends){clean(x,1,/攻|防|破甲|削力/);buff(x,'公平代价',2,{atk:.15})}
      if(j===5)for(const x of hits)if(has(x,'摊牌质询'))hit(x,.30,'火')
      if(j===6){heal(u,vit(u)*.30);hpBar(u,.55,'坚守');buff(u,'反击架势',2,{retaliate:.18,limit:4})}
      if(j===7)for(const x of hits){purge(x,2);deb(x,'摊牌质询',2,{heal:-.50})}
    }
    if(k==='heathcliff'){
      if(id==='char-heathcliff-bastion')q.bastion=!q.bastion
      if(j===0&&hits.length)q.samples=0
      if(j===1){for(const v of hits)this._arPush(u,v);hpBar(u,.30,'十字光盾')}
      if(j===2){q.bastion=true;for(const v of this._arTeam(u,1))hpBar(v,.45,'壁垒光盾')}
      if(j===3)for(const v of hits)deb(v,'试探',2,{crit:-.25,final:-.15})
      if(j===4){heal(u,vit(u)*.30);clean(u,2);q.samples=1}
      if(j===5&&shield(u)>0)for(const v of hits)this._arDeal(u,v,1,'光',0,'盾光',false,{fixed:shield(u)*.30})
      if(j===6){provoke();for(const v of this._arTeam(u,2))cover(v,.22)}
      if(j===7)for(const v of team){hpBar(v,.45,'圣裁光盾');buff(v,'圣裁',1,{controlGuard:1})}
    }
    if(k==='keita'){
      const linked=team.filter(x=>mark(x,'点名连线')?.owner===name(u))
      if(id==='char-keita-roll'){
        for(const x of linked)unmark(x,'点名连线')
        const free=this._pair(u,'keita-five-pouch')
        const slots=unique([t,...[...team].sort((a,b)=>dist(a,t)-dist(b,t))]).filter(x=>x!==free).slice(0,u.exp31Relic?3:2)
        const ratio=this._arPact(u,'blackcat-bell')?25:20
        for(const x of unique([...slots,free]))buff(x,'点名连线',2,{},'承受高额伤害时，由其他连线伙伴分担 '+ratio+'%。')
      }
      if(j===0&&hits.length){const v=low();heal(v,vit(v)*.12)}
      if(j===1){heal(t,vit(t)*.4,8);if(linked.includes(t))for(const x of linked)if(x!==t)heal(x,vit(x)*.20)}
      if(j===2)for(const x of hits){this._arPush(u,x);deb(x,'迟滞',1,{move:-1})}
      if(j===3)for(const x of friends)buff(x,'预算安排',2,{mpCost:-.25,heal:.20})
      if(j===4)for(const x of friends){hpBar(x,.35,'连携风盾');clean(x,1,control)}
      if(j===5)allyHit(this._arTeam(u,2,true)[0],lead)
      if(j===6)for(const x of linked){heal(x,vit(x)*.35,0,10);hpBar(x,.30,'备用金')}
      if(j===7)for(const x of team){heal(x,vit(x)*.55);clean(x,2);hpBar(x,.50,'黑猫守夜');if(!x.arSpared)buff(x,'绝境保底',999,{},'本场首次致命伤保留 1 生命。')}
    }
    if(k==='tetsuo'){
      if(id==='char-tetsuo-root'){buff(u,'稳脚扎根',2,{brace:1});buff(u,'重锤预备',2,{})}
      if(j===1)for(const x of hits)deb(x,'地鸣',2,{speed:-.15,atk:-.12})
      if(j===2){hpBar(u,.55,'铁铆');if(t!==u)buff(t,'协防',2,{share:.5});buff(u,'重心稳固',2,{brace:1})}
      if(j===3)for(const x of hits){crush(x,.18);this._arPush(u,x)}
      if(j===4){heal(u,vit(u)*.35);clean(u);buff(u,'整备',1,{})}
      if(j===5){
        const hor=p.列!==u.位置.列
        const cells=this._所有格().filter(x=>hor?x.列===p.列&&Math.abs(x.行-p.行)<=1:x.行===p.行&&Math.abs(x.列-p.列)<=1)
        this._arPlace(u,'barrier','门闩防线',p,2,1,0,'box',{cells})
      }
      if(j===6&&shield(u))for(const x of hits)this._arDeal(u,x,1,'岩',0,'铁壁反砸',false,{fixed:shield(u)*.40})
      if(j===7){for(const x of hits)if(x.状态.some(a=>a.名称==='失衡'))deb(x,'眩晕',1,{root:1,stun:1});for(const v of this._arTeam(u,2))hpBar(v,.55,'岩床')}
    }

    if(k==='sasamaru'){
      if(hits.some(v=>dist(v,u)===2))plus(u)
      if(j===2){
        heal(t,vit(t)*.30);clean(t)
        for(const a of t.arMarks||[])if(!a.bad&&a.turns<999)a.turns++
        for(const a of t.状态||[])if(a.生效&&a.类别==='增益'&&a.剩余回合>0)a.剩余回合++
      }
      if(j===3)for(const v of hits)if(dist(u,v)===1)this._arPush(u,v)
      if(j===4)for(const v of hits)deb(v,'精确标距',2,{critTaken:.15})
      if(j===5){this._arShift(u,all[0],2,true);buff(u,'风步',2,{move:1,dodge:.20});buff(u,'下击洞察',2,{pen:.2})}
      if(j===6&&hits.some(v=>dist(u,v)===2))heal(u,0,12)
      if(j===7)this._arShift(u,lead,2,true)
    }
    if(k==='ducker'){
      if(id==='char-ducker-beacon'||j===4)this._arPlace(u,'beacon','探险标险',j===4?u.位置:p,3,2)
      if(j===1)for(const x of hits)deb(x,'战利勘察',2,{})
      if(j===2){
        const trap=this._场.arFields?.find(x=>x.side!==u.阵营&&gap(x.pos,u.位置)<=3&&['barrier','ember','bait','frost','beacon','pouch','smoke'].includes(x.kind))
        if(trap)this._arDrop(trap,'拆除')
        for(const x of this._arTeam(u,3)){buff(x,'标险提醒',1,{move:1});plus(x)}
      }
      if(j===3&&lead){const n=Math.min(8,lead.当前资源.魔力||0);lead.当前资源.魔力-=n;heal(u,0,n)}
      if(j===4)for(const x of unique([u,low(1)])){buff(x,'烟幕脱离',1,{dodge:.30});clean(x,1,/定身|束缚/)}
      if(j===6&&hits.length)for(const x of team)heal(x,0,10,6)
      if(j===7){
        for(const x of this._arOwned(u,'beacon')){for(const v of all)if(gap(v.位置,x.pos)<=1)hit(v,1.1,'风',12);this._arDrop(x,'引爆')}
        const v=this._arTeam(u,99,true).sort((a,b)=>dist(a,u)-dist(b,u))[0];if(v)this._arClose(u,v)
      }
    }
    if(k==='tomoya'){
      if(id==='char-tomoya-spot'){
        const active=team.filter(v=>v!==t&&mark(v,'主角聚光')?.owner===name(u))
        if(active.length>=(u.exp31Relic?2:1))unmark(active[0],'主角聚光')
        buff(t,'主角聚光',2,{},'行动后回复 10 专注并使一项冷却缩短 1 回合，每场每人至多两次。')
      }
      if(friends.length&&uses(u,'制作人',u._回合)){
        heal(u,0,8)
        for(const x of friends){buff(x,'关键分镜',2,{final:.15});if(x.常态数值.魔攻>x.常态数值.攻击||['utaha','eriri','izumi'].includes(key(x)))heal(x,0,0,6)}
      }
      if(j===1){buff(t,'分镜',2,{both:.18,crit:.12});heal(t,0,0,10)}
      if(j===2)for(const x of hits)deb(x,'闪帧',2,{accuracy:-.15})
      if(j===3){for(const x of friends)buff(x,'情报简报',2,{reduce:.15,resist:.25});for(const v of all)deb(v,'弱点揭示',2,{critTaken:.08})}
      if(j===4){heal(t,vit(t)*.35,14);clean(t);if(has(t,'主角聚光'))plus(t)}
      if(j===5){q.climax=(q.climax||0)+1;t.arAp=(t.arAp||0)+1;this._演出事件({类型:'临时AP',目标:name(t),来源:'高潮段',数值:1})}
      if(j===7)for(const v of team){heal(v,vit(v)*.4,15,12);buff(v,'企划完成',2,{final:.22,crit:.18});if(has(v,'主角聚光'))mark(v,'主角聚光').turns=2}
    }
    if(k==='iori'){
      if(id==='char-iori-deal'&&t){purge(t);deb(t,'成本透支',2,{both:-.12,def:-.12});buff(low(),'对等筹码',2,{final:.12})}
      for(const x of hits){
        if(bad(x))deb(x,'成本回收',1,{})
        if(j===1)deb(x,'成本透支',2,{both:-.12,def:-.12})
        if(j===2)deb(x,'截断补给',2,{heal:-.5,noFocus:1})
        if(j===6)deb(x,'封盘',2,{resistance:-.20,move:-1})
      }
      if(j===3){bar(t,mag*.45,'对冲暗盾');buff(t,'对冲',2,{mpCost:-.3})}
      if(j===5){
        clean(t,2);heal(t,0,12)
        const tank=[...team].sort((a,b)=>this._数值(b).防御-this._数值(a).防御)[0]
        if(tank!==t)for(const x of all)if(x.仇恨?.[name(t)]){x.仇恨[name(tank)]=(x.仇恨[name(tank)]||0)+x.仇恨[name(t)];x.仇恨[name(t)]=0}
      }
      if(j===7){let n=0;for(const v of hits)n+=purge(v,2);for(const x of team)heal(x,0,n*8)}
    }
    if(k==='hachiman'){
      if(id==='char-hachiman-bait'||j===3){provoke(2,2);this._arPlace(u,'bait','底线反制',u.位置,1);if(j===3)hpBar(u,.45,'恶人诱饵')}
      if(j===1)for(const x of hits){if(x._护盾.length)x._护盾=x._护盾.filter((s,i)=>i!==x._护盾.findIndex(a=>!a._状态));else purge(x);deb(x,'看破',2,{taken:.15})}
      if(j===2){clean(t,2,control);hpBar(t,.40,'冷水');buff(t,'冷静',2,{dodge:.15})}
      if(j===4){this._arPlace(u,'shadow','暗影替身',u.位置,2,1,1);this._arStep(u,p,'预留退路')}
      if(j===5)for(const x of hits)deb(x,'拆解',2,{def:-.18,crit:-1})
      if(j===6&&q.struck)heal(u,0,10)
      if(j===7){for(const v of hits)deb(v,'反向解法',2,{final:-.20,taken:.20});for(const x of team){clean(x);heal(x,0,0,12)}}
    }
    if(k==='saika'){
      if(hits.length&&q.distance>=3&&uses(u,'清风连拍',u._回合)){
        hit(lead,.45,'风',8)
        const h=this._pair(u,'duo-hachiman-saika')
        if(h)this._pairRestore(u,h,6)
      }
      if(j===1&&hits.length){plus(u);for(const x of hits)deb(x,'降速',2,{move:-1})}
      if(j===2)for(const x of unique([u,t])){buff(x,'双人练习',2,{move:1,dodge:.18});buff(x,'清风协攻',2,{})}
      if(j===4){heal(u,vit(u)*.25);clean(u,1,/减速|迟滞/);buff(u,'清风招架',1,{dodge:.35})}
      if(j===5&&hits.length)heal(u,0,0,10)
      if(j===6&&ctx.arBreak){this._arCool(u,99,true);plus(u)}
      if(j===7)for(const x of team)buff(x,'晨风',1,{move:1,dodge:.15})
    }
    if(k==='zaimokuza'){
      if(id==='char-zaimokuza-verify'){this._arVerify(u,!q.verifyMode);if(q.verifyMode)hpBar(u,.4,'核验')}
      if(j===1)for(const x of hits)weaker(x,.12)
      if(j===2){
        this._arVerify(u,true)
        for(const v of this._arTeam(u,1)){hpBar(v,.50,'务实核验');buff(v,'定心',2,{})}
      }
      if(j===3)for(const x of hits){crush(x);this._arPush(u,x)}
      if(j===4){clean(t);heal(t,0,0,12);buff(t,'剑豪声援',2,{atk:.14})}
      if(j===5){if(t!==u)this._arClose(u,t);provoke();hpBar(u,.6,'铁胆');heal(u,vit(u)*.3)}
      if(j===7){for(const x of hits)deb(x,'震慑',1,{both:-.20});for(const v of team)hpBar(v,.40,'真剑')}
    }
    if(k==='hayato'){
      if(id==='char-hayato-aid'){clean(t,9,control);cover(t,.2)}
      if(j===1)for(const v of hits)weaker(v,.12)
      if(j===2)for(const v of friends){hpBar(v,.4,'公议光盾');buff(v,'协调',2,{resist:.25})}
      if(j===3)for(const v of hits)interrupt(v)
      if(j===4){heal(t,vit(t)*.35);clean(t);cover(t,.18)}
      if(j===5)for(const v of friends)if(v!==u)buff(v,'协防',1,{share:.5})
      if(j===7)for(const x of team){clean(x);heal(x,vit(x)*.35);hpBar(x,.5,'骑士光盾')}
    }
  }

  }
}

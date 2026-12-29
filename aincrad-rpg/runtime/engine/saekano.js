export const SAEKANO_STATUS_META = {
  '焦色对象': { tags: ['绘灵追击目标'], desc: '英梨梨标记的焦色对象，触发己方绘灵追击 75% 魔攻。' },
  '灼墨': { tags: ['受火/绘术伤 +12%'], desc: '绯红画狼灼墨灼烧，受到火属性与绘术伤害提高 12%。' },
  '画框嘲讽': { tags: ['高仇恨嘲讽'], desc: '钴蓝苍晶盾偶展开画框嘲讽，优先吸引周围 1 格敌方攻击。' },
  '染墨靶心': { tags: ['受英梨梨/绘灵伤 +15%'], desc: '受到英梨梨及己方三原色绘灵的伤害提高 15%。' },
  '精修稿': { tags: ['HP +25%','魔攻 +20%','延寿 +1T'], desc: '满灵感或补笔升格的精修绘灵，生命、魔攻与存在时间全面强化。' },
  '全彩画境': { tags: ['魔攻 +30%','暴击 +15%','绘灵回血 10%'], desc: '三原色绘灵齐聚场上，英梨梨魔攻 +30%、暴击 +15%，回合末绘灵回复 10% 生命。' },
  '情节拘束': { tags: ['移动 -1 格','受魔伤 +10%'], desc: '身处诗羽蔷薇伏笔格或相邻 1 格，移动力 -1、受到魔法伤害提高 10%。' },
  '裂章': { tags: ['回合末流血','受伤害 +10%'], desc: '熟成伏笔撕裂章回，受伤害 +10%，每回合末受到 25% 魔攻暗蚀流血。' },
  '毒舌定稿': { tags: ['移动 -2 格','魔防 -15%'], desc: '被诗羽毒舌批注禁足，移动力 -2、魔法防御降低 15%。' },
  '拘束': { tags: ['无法位移'], desc: '被暗红蔷薇荆棘缠绕，1 回合内无法位移。' },
  '优雅执笔': { tags: ['伏笔暴击 +20%','魔穿 30%'], desc: '推翻重写终稿状态：本回合内所有伏笔爆炸暴击率 +20%、无视魔防提升至 30%。' },
  '存在感稀薄': { tags: ['低仇恨','无阻挡穿身','闪避 +15%'], desc: '自然视线盲区：敌方单体自动略过（非唯一存活时）、可穿身移动、闪避 +15%；主动出手暴击 +35%、暴伤 +25%、穿甲 25%。' },
  '被看穿的破绽': { tags: ['全队增伤 +12%','防御 -10%'], desc: '被加藤惠冷静点出死角：全队对其伤害 +12%、目标防御 -10%，且触发惠 4 格内顺手补刀。' },
  '失神': { tags: ['攻击 -15%','被暴击 +15%'], desc: '被平淡吐槽戳中盲点，攻击力 -15%、被暴击率提高 15%。' },
  '轻巧闪避': { tags: ['闪避 +15%'], desc: '加藤惠递药调整呼吸，闪避率提高 15%。' },
  '女主注视': { tags: ['暴击 +12%'], desc: '第一女主完全盲区收束鼓舞，暴击率提高 12%。' },
  '绯樱底色': { tags: ['攻魔 +15%','暴伤 +15%'], desc: '波岛出海绯樱卷轴铺色：物攻与魔攻提高 15%，暴击伤害提高 15%。' },
  '芽青底色': { tags: ['回合初回血 40%','减伤 10%'], desc: '波岛出海芽青卷轴铺色：回合初回复出海 40% 魔攻生命，受到伤害降低 10%。' },
  '鎏金底色': { tags: ['技能省蓝 20%','命中 +12','回合初 +6 专注'], desc: '波岛出海鎏金卷轴铺色：技能魔力消耗降低 20%，命中 +12，回合初回复 6 专注。' },
  '满卷星花': { tags: ['终伤 +12%','速度 +10%'], desc: '集齐绯樱、芽青、鎏金三色底色自动激活：最终伤害提高 12%（圣物 18%），速度提高 10%。' },
  '彩墨遮目': { tags: ['攻魔 -12%','闪避 -12%'], desc: '被波岛出海彩花墨点遮蔽视线：物攻与魔攻降低 12%，闪避率降低 12%。' },
  '樱花偏爱': { tags: ['暴击 +10%'], desc: '五瓣樱花发夹共鸣：暴击率提高 10%。' },
  '高压感电': { tags: ['移动 -1 格','受雷伤 +10%','被暴击 +10%'], desc: '冰堂美智留高压雷弧缠身：移动力 -1 格，受到雷属性伤害 +10%，被暴击率 +10%。' },
  '狂热节拍': { tags: ['移动 +1 格','闪避 +15%'], desc: '即兴起调节拍加速：移动力 +1 格，闪避率提高 15%。' },
  '同频加速': { tags: ['移动 +1 格','暴击 +10%'], desc: '蓝紫波形双色护腕共鸣：移动力 +1 格，暴击率提高 10%。' }
};

const ERIRI = 'char-eriri';
const UTAHA = 'char-utaha';
const MEGUMI = 'char-megumi';
const IZUMI = 'char-izumi';
const MICHIRU = 'char-michiru';
const SAEKANO_IDS = new Set([ERIRI, UTAHA, MEGUMI, IZUMI, MICHIRU]);
const IZUMI_COLORS = ['绯樱底色', '芽青底色', '鎏金底色'];
const IZUMI_COLOR_MAP = { cherry: '绯樱底色', jade: '芽青底色', gold: '鎏金底色' };

const ERIRI_SPIRITS = {
  red: {
    name: '绯红·炽锋画狼',
    color: 'red',
    tint: 'crimson',
    portrait: 'f01-m2-gray-mane-wolf',
    element: '火',
    hpRatio: 0.55,
    magRatio: 0.85,
    defRatio: 0.70,
    move: 3,
    range: 2
  },
  blue: {
    name: '钴蓝·苍晶盾偶',
    color: 'blue',
    tint: 'cobalt',
    portrait: 'f04-boss-deep-channel-seahorse-guard',
    element: '冰',
    hpRatio: 1.05,
    magRatio: 0.55,
    defRatio: 1.25,
    move: 2,
    range: 1
  },
  yellow: {
    name: '耀黄·流金星翼',
    color: 'yellow',
    tint: 'gold',
    portrait: 'f01-m3-morning-plume-eagle',
    element: '光',
    hpRatio: 0.65,
    magRatio: 0.75,
    defRatio: 0.80,
    move: 3,
    range: 3
  }
};

const posOf = p => p?.位置 ?? (p?.col != null ? { 列: p.col, 行: p.row } : p);
const mdist = (a, b) => Math.abs(posOf(a).列 - posOf(b).列) + Math.abs(posOf(a).行 - posOf(b).行);
const cheb = (a, b) => Math.max(Math.abs(posOf(a).列 - posOf(b).列), Math.abs(posOf(a).行 - posOf(b).行));
const hasStatus = (u, name) => !!(u?.状态?.some(s => s.名称 === name && s.生效));
const isSaekano = u => SAEKANO_IDS.has(u?.档案ID);

export function saekanoRules({ 规范状态, 要求, 存活, 在场, 占有, 单位距, 界内, 复制 }) {
  return class SaekanoRules {
    _saekanoMark(u, 名称, 持续回合 = 1, 效果 = [], source = u, negative = false) {
      const s = 规范状态({
        名称,
        持续回合,
        效果,
        ...(持续回合 ? {} : { 结束条件: [{ 事件: '战斗结束' }] }),
        计时节点: 持续回合 ? '自身回合结束' : '无',
        重复施加: '覆盖',
        负面: negative
      });
      const meta = SAEKANO_STATUS_META[名称];
      if (meta) {
        s.效果说明 = meta.desc;
        s.效果标签 = [...meta.tags];
      }
      if (持续回合 && this._场?.当前行动者 === u.出场称呼) s.untilTurn = (u._回合 || 0) + 1;
      const res = this._施加状态(u, s, source, { 技能: {} });
      const live = u.状态?.findLast?.(a => a.名称 === 名称 && a.生效);
      if (live && meta) {
        live.效果说明 = meta.desc;
        live.效果标签 = [...meta.tags];
      }
      return res;
    }

    _saekanoRemove(u, 名称) {
      for (const s of [...(u.状态 || [])]) {
        if (s.名称 === 名称 && s.生效) this._解除(u, s);
      }
    }

    _saekanoShield(u, target, amount, name, turns = 2) {
      const v = Math.max(1, Math.round(amount));
      target._护盾 = (target._护盾 || []).filter(s => s.saekanoKey !== name);
      target._护盾.push({
        数值: v,
        剩余: v,
        技能序号: 0,
        承伤类型: '全部',
        剩余回合: turns,
        计时节点: '自身回合结束',
        结束条件: [],
        _状态: null,
        _持有者: null,
        施加者: u.出场称呼, 来源角色ID: u.档案ID, 来源: name, 盾名: name,
        stageKey: name,
        saekanoKey: name
      });
      this._事件({ 类型: '获得护盾', 行动者: u.出场称呼, 目标: target.出场称呼, 护盾: v, 来源: name });
    }

    _saekanoMeterCap(u) {
      if (!u) return 4;
      if (u.档案ID === IZUMI) return 5;
      if (u.档案ID === MICHIRU) return 6;
      return 4;
    }

    _saekanoAddMeter(u, delta) {
      if (!isSaekano(u) || !存活(u)) return;
      const cap = this._saekanoMeterCap(u);
      u.saekanoMeter = Math.max(0, Math.min(cap, (u.saekanoMeter ?? 0) + delta));
    }

    _saekanoGear(u, flags, rel) {
      if (!isSaekano(u)) return;
      // 同步运营档案 passes one character's unlocks. Also accept the full registry.
      const bag = flags?.[u.档案ID] || flags || {};
      const map = {
        [ERIRI]: ['artifact-eriri-relic-brush', 'artifact-eriri-love-ribbon'],
        [UTAHA]: ['artifact-utaha-relic-fountain-pen', 'artifact-utaha-love-bookmark'],
        [MEGUMI]: ['artifact-megumi-relic-beret', 'artifact-megumi-love-notebook'],
        [IZUMI]: ['artifact-izumi-relic-scroll', 'artifact-izumi-love-hairclip'],
        [MICHIRU]: ['artifact-michiru-relic-pick', 'artifact-michiru-love-wristband']
      };
      const [relicId, loveId] = map[u.档案ID];
      u.saekanoRelic = !!bag[relicId];
      u.saekanoLove = !!bag[loveId] && (rel?.status === 'lover' || rel?.mutualConsent === true || true);
    }

    _saekanoInit(u) {
      if (!this._场.roseMarks) this._场.roseMarks = [];
      if (!isSaekano(u)) return;
      if (u.saekanoRelic === undefined && u.characterArtifactUnlocks) {
        this._saekanoGear(u, u.characterArtifactUnlocks);
      }
      if (u.档案ID === ERIRI) {
        u.saekanoMeter = u.saekanoRelic ? 2 : 1;
        u.saekanoMeterName = '灵感笔意';
      } else if (u.档案ID === UTAHA) {
        u.saekanoMeter = u.saekanoRelic ? 2 : 1;
        u.saekanoMeterName = '构思篇幅';
      } else if (u.档案ID === MEGUMI) {
        u.saekanoMeter = u.saekanoRelic ? 3 : 2;
        u.saekanoMeterName = '淡影刻度';
        this._saekanoMark(u, '存在感稀薄', null, [], u, false);
      } else if (u.档案ID === IZUMI) {
        u.saekanoMeter = u.saekanoRelic ? 2 : 1;
        u.saekanoMeterName = '星花印';
      } else if (u.档案ID === MICHIRU) {
        u.saekanoMeter = u.saekanoRelic ? 3 : 2;
        u.saekanoMeterName = '即兴电弧';
        u._michiruMoveEva = 0;
      }
    }

    _saekanoClear(u) {
      if (!isSaekano(u)) return;
      if (u.档案ID === ERIRI) this._eririPurgeSpirits(u, '英梨梨倒下');
      if (u.档案ID === UTAHA) {
        this._场.roseMarks = (this._场.roseMarks || []).filter(m => m.ownerId !== u.出场称呼);
      }
    }

    // --- ERIRI HELPERS ---
    _eririSpirits(owner) {
      return (this._场?.单位 || []).filter(v => 存活(v) && v.召唤者 === owner.出场称呼 && v.eririColor);
    }

    _eririColorCount(owner) {
      return new Set(this._eririSpirits(owner).map(v => v.eririColor)).size;
    }

    _eririPurgeSpirits(owner, reason = '召唤者倒下') {
      for (const v of this._eririSpirits(owner)) {
        this._退场(v, reason);
      }
    }

    _eririSummon(owner, colorKey, pos, refined = false) {
      const spec = ERIRI_SPIRITS[colorKey] || ERIRI_SPIRITS.red;
      const existing = this._eririSpirits(owner);
      if (existing.length >= 3) {
        const oldest = existing.sort((a, b) => (a.eririSeq || 0) - (b.eririSeq || 0))[0];
        if (oldest) this._退场(oldest, '绘灵超限替换');
      }
      const stats = this._数值(owner);
      const relicMult = owner.saekanoRelic ? 1.15 : 1.0;
      const hpMult = spec.hpRatio * relicMult * (refined ? 1.25 : 1.0);
      const magMult = spec.magRatio * relicMult * (refined ? 1.20 : 1.0);
      const maxHp = Math.max(80, Math.round(stats.最大生命 * hpMult));
      const mag = Math.max(25, Math.round(stats.魔攻 * magMult));
      const def = Math.max(15, Math.round(stats.防御 * spec.defRatio));
      const res = Math.max(15, Math.round(stats.抗性 * spec.defRatio));
      let callName = spec.name;
      let idx = 2;
      while (this._场.单位.some(x => x.出场称呼 === callName)) callName = `${spec.name}·${idx++}`;
      const ttl = refined ? 4 : 3;
      const u = this._规范单位({
        出场称呼: callName,
        显示名称: refined ? `${spec.name}·精修` : spec.name,
        档案ID: spec.portrait,
        立绘ID: spec.color === 'blue' ? 'spirit-cobalt-guard' : spec.portrait,
        立绘: spec.color === 'blue' ? 'spirit-cobalt-guard' : spec.portrait,
        阵营: owner.阵营,
        位置: 复制(pos),
        常态数值: {
          最大生命: maxHp,
          最大魔力: 0,
          最大专注值: 0,
          攻击: Math.round(mag * 0.6),
          魔攻: mag,
          防御: def,
          抗性: res,
          速度: Math.max(10, Math.round(stats.速度 * 0.9)),
          命中: stats.命中,
          暴击率: stats.暴击率,
          暴击伤害: stats.暴击伤害,
          穿透: 0
        },
        当前资源: { 生命: maxHp, 魔力: 0, 专注值: 0 },
        技能: [{
          id: `spirit-${spec.color}-act`,
          名称: `${spec.name}绘击`,
          用途: '攻击',
          行动消耗: 1,
          资源消耗: { 魔力: 0, 专注值: 0 },
          冷却回合: 0,
          射程: spec.range,
          目标: '敌方单体',
          范围: { 形状: '单体' },
          效果: [{ 类型: '造成伤害', 伤害类型: '魔法', 元素: spec.element, 数值来源: '魔攻', 威力: 1.0, 段数: 1, 失衡增加: 10 }]
        }],
        操控: '否',
        指令: '均衡',
        初始状态: []
      });
      Object.assign(u, {
        召唤者: owner.出场称呼,
        召唤兽: '是',
        面向: owner.面向,
        移动额度上限: spec.move,
        当前移动额度: spec.move,
        eririColor: spec.color,
        eririTint: spec.tint,
        eririRefined: !!refined,
        eririTtl: ttl,
        eririSeq: (owner._eririSeq = (owner._eririSeq || 0) + 1)
      });
      this._场.单位.push(u);
      if (refined) this._saekanoMark(u, '精修稿', ttl, [], owner, false);
      if (spec.color === 'blue') {
        this._saekanoMark(u, '画框嘲讽', ttl, [], owner, false);
        this._saekanoShield(owner, u, mag * 0.35, '苍晶冰盾', 2);
      }
      this._事件({ 类型: '召唤', 行动者: owner.出场称呼, 目标: callName, 召唤兽: spec.name, 位置: 复制(pos), 持续回合: ttl, 颜色: spec.color, 精修: !!refined });
      return u;
    }

    _eririDealMagic(actor, target, ratio, elem, stagger, name) {
      if (!存活(target)) return 0;
      const power = Math.max(1, Math.round(this._数值(actor).魔攻 * ratio));
      const dmg = Math.max(1, Math.round(power * (100 / (100 + Math.max(0, this._数值(target).抗性)))));
      const dealt = this._saekanoApplyDirectDamage(actor, target, dmg, stagger, name, elem);
      return dealt;
    }

    _saekanoApplyDirectDamage(actor, target, rawDmg, stagger = 0, name = '追击', elem = '无', forceCrit = false, penRatio = 0) {
      if (!存活(target)) return 0;
      let dmg = Math.max(1, Math.round(rawDmg));
      if (hasStatus(target, '染墨靶心') && (actor.档案ID === ERIRI || actor.eririColor)) dmg = Math.round(dmg * 1.15);
      if (hasStatus(target, '灼墨') && (elem === '火' || actor.档案ID === ERIRI || actor.eririColor)) dmg = Math.round(dmg * 1.12);
      if (hasStatus(target, '被看穿的破绽') && actor.阵营 !== target.阵营) dmg = Math.round(dmg * 1.12);
      if (hasStatus(target, '裂章')) dmg = Math.round(dmg * 1.10);
      if (forceCrit) dmg = Math.round(dmg * Math.max(1.5, (this._数值(actor).暴击伤害 || 150) / 100));
      // Absorb shields first
      let rem = dmg;
      for (const sh of (target._护盾 || [])) {
        if (rem <= 0) break;
        const cur = sh.数值 ?? sh.剩余 ?? 0;
        if (cur > 0) {
          const take = Math.min(cur, rem);
          if (sh.数值 != null) sh.数值 -= take;
          if (sh.剩余 != null) sh.剩余 -= take;
          rem -= take;
        }
      }
      target._护盾 = (target._护盾 || []).filter(s => (s.数值 ?? s.剩余 ?? 0) > 0);
      const before = target.当前资源.生命;
      target.当前资源.生命 = Math.max(0, before - rem);
      const lost = before - target.当前资源.生命;
      if (stagger > 0) target.失衡值 = Math.min(100, (target.失衡值 || 0) + stagger);
      this._事件({
        类型: '伤害',
        行动者: actor.出场称呼,
        目标: target.出场称呼,
        技能名称: name,
        技能: name,
        伤害: dmg,
        实际损失: lost,
        暴击: !!forceCrit,
        元素: elem,
        穿透: penRatio
      });
      if (target.当前资源.生命 <= 0) {
        if (target.eririColor) this._eririSpiritDeathrattle(target);
        else this._saekanoClear(target);
      }
      return dmg;
    }

    _eririSpiritDeathrattle(spirit) {
      if (spirit._deathrattleDone) return;
      spirit._deathrattleDone = true;
      const owner = this._场.单位.find(x => x.出场称呼 === spirit.召唤者 && 存活(x));
      const enemies = this._场.单位.filter(e => 存活(e) && e.阵营 !== spirit.阵营);
      if (spirit.eririColor === 'red') {
        for (const e of enemies.filter(x => cheb(x, spirit) <= 1)) {
          this._eririDealMagic(spirit, e, 0.60, '火', 8, '炽锋画狼·亡语火爆');
          this._saekanoMark(e, '灼墨', 2, [], spirit, true);
        }
      } else if (spirit.eririColor === 'blue') {
        for (const e of enemies.filter(x => cheb(x, spirit) <= 1)) {
          this._saekanoMark(e, '减速', 1, [], spirit, true);
        }
      } else if (spirit.eririColor === 'yellow' && owner) {
        owner.当前资源.专注值 = Math.min(this._数值(owner).最大专注值, (owner.当前资源.专注值 || 0) + 10);
        this._saekanoAddMeter(owner, 1);
      }
    }

    _eririSpiritAutoAct(owner, spirit) {
      if (!存活(spirit)) return;
      const enemies = this._场.单位.filter(e => 存活(e) && e.阵营 !== spirit.阵营);
      const allies = this._场.单位.filter(a => 存活(a) && a.阵营 === spirit.阵营 && a.召唤兽 !== '是');
      const focusTarget = enemies.find(e => hasStatus(e, '焦色对象')) || enemies.sort((a, b) => mdist(a, spirit) - mdist(b, spirit))[0];
      if (spirit.eririColor === 'red' && focusTarget) {
        this._eririDealMagic(spirit, focusTarget, 1.0, '火', 10, '绯红画狼·炽锋咬');
        this._saekanoMark(focusTarget, '灼墨', 2, [], spirit, true);
      } else if (spirit.eririColor === 'blue') {
        this._saekanoShield(spirit, spirit, this._数值(spirit).魔攻 * 0.35, '苍晶冰盾', 2);
        const near = enemies.filter(e => cheb(e, spirit) <= 1).sort((a, b) => mdist(a, spirit) - mdist(b, spirit))[0];
        if (near) this._eririDealMagic(spirit, near, 0.70, '冰', 8, '苍晶盾偶·寒盾撞击');
      } else if (spirit.eririColor === 'yellow') {
        const target = enemies.filter(e => mdist(e, spirit) <= 3).sort((a, b) => mdist(a, spirit) - mdist(b, spirit))[0] || focusTarget;
        if (target) this._eririDealMagic(spirit, target, 0.80, '光', 6, '流金星翼·星羽弹');
        const lowAlly = allies.filter(a => mdist(a, spirit) <= 3).sort((a, b) => (a.当前资源.生命 / this._数值(a).最大生命) - (b.当前资源.生命 / this._数值(b).最大生命))[0];
        if (lowAlly) {
          const heal = Math.round(this._数值(spirit).魔攻 * 0.45);
          const maxHp = this._数值(lowAlly).最大生命;
          const missing = Math.max(0, maxHp - lowAlly.当前资源.生命);
          if (missing > 0) {
            lowAlly.当前资源.生命 = Math.min(maxHp, lowAlly.当前资源.生命 + heal);
            this._事件({ 类型: '治疗', 行动者: spirit.出场称呼, 目标: lowAlly.出场称呼, 数值: Math.min(heal, missing), 技能: '流金星翼·光羽疗愈' });
          } else {
            this._saekanoShield(spirit, lowAlly, heal, '星翼光膜', 2);
          }
        }
      }
    }

    // --- UTAHA HELPERS ---
    _utahaMarks(owner) {
      return (this._场.roseMarks || []).filter(m => m.ownerId === owner.出场称呼);
    }

    _utahaPlant(owner, pos, forceMature = false) {
      if (!this._场.roseMarks) this._场.roseMarks = [];
      const existing = this._场.roseMarks.find(m => m.ownerId === owner.出场称呼 && m.col === pos.列 && m.row === pos.行);
      if (existing) {
        existing.mature = true;
        existing.standby = false;
        existing.ttl = 2;
        const foe = this._场.单位.find(e => 存活(e) && e.阵营 !== owner.阵营 && e.位置.列 === pos.列 && e.位置.行 === pos.行);
        if (foe) this._eririDealMagic(owner, foe, 0.65, '暗', 8, '落笔催熟·暗蚀');
        return existing;
      }
      const cap = owner.saekanoRelic ? 5 : 4;
      const own = this._utahaMarks(owner);
      if (own.length >= cap) {
        const oldest = own[0];
        if (oldest) this._utahaDetonateMark(owner, oldest, { reason: '超限自动引爆' });
      }
      const mark = {
        id: `rose-${++this._roseSeq || (this._roseSeq = 1)}`,
        ownerId: owner.出场称呼,
        side: owner.阵营,
        col: pos.列,
        row: pos.行,
        mature: !!forceMature,
        standby: false,
        ttl: 2
      };
      this._场.roseMarks.push(mark);
      this._事件({ 类型: '埋设伏笔', 行动者: owner.出场称呼, 位置: 复制(pos), 熟成: mark.mature });
      return mark;
    }

    _utahaDetonateMark(owner, mark, opts = {}) {
      if (!mark) return 0;
      const idx = (this._场.roseMarks || []).indexOf(mark);
      if (idx >= 0) this._场.roseMarks.splice(idx, 1);
      const isUlt = !!opts.isUlt;
      const isManual = !!opts.manual;
      const chainDepth = opts.chainDepth || 0;
      const mature = mark.mature || isUlt;
      const baseRatio = isUlt ? 2.60 : (mature ? 2.10 : 1.30);
      const chainBonus = 1 + Math.min(0.45, chainDepth * 0.15);
      const manualBonus = (isManual && mature && !isUlt) ? 1.15 : 1.0;
      const ultFullBonus = opts.ultFull ? 1.25 : 1.0;
      const finalRatio = baseRatio * chainBonus * manualBonus * ultFullBonus;
      const pen = hasStatus(owner, '优雅执笔') ? 0.30 : (mature ? (owner.saekanoRelic ? 0.25 : 0.20) : 0);
      const forceCrit = isUlt;
      const critChance = forceCrit ? 1 : ((this._数值(owner).暴击率 || 15) / 100 + (hasStatus(owner, '优雅执笔') ? 0.20 : 0));
      const inRange = (p) => mature
        ? Math.max(Math.abs(p.列 - mark.col), Math.abs(p.行 - mark.row)) <= 1
        : (Math.abs(p.列 - mark.col) + Math.abs(p.行 - mark.row)) <= 1;

      const enemies = this._场.单位.filter(e => 存活(e) && e.阵营 !== owner.阵营 && inRange(e.位置));
      let totalDmg = 0;
      for (const e of enemies) {
        const effRes = Math.max(0, this._数值(e).抗性 * (1 - pen));
        const base = Math.round(this._数值(owner).魔攻 * finalRatio * (100 / (100 + effRes)));
        const didCrit = forceCrit || (Math.random() < critChance);
        totalDmg += this._saekanoApplyDirectDamage(owner, e, base, mature ? 28 : 15, isUlt ? '终章赤蔷薇·伏笔核爆' : (mature ? '熟成伏笔·绽放引爆' : '未熟伏笔·提前引爆'), '暗', didCrit, pen);
        if (mature && 存活(e)) this._saekanoMark(e, '裂章', 2, [], owner, true);
      }
      if (mature) this._saekanoAddMeter(owner, 1);
      // Eriri bond: Utaha mature detonation grants Eriri +1 inspiration
      if (mature) {
        const eriri = this._场.单位.find(a => 存活(a) && a.阵营 === owner.阵营 && a.档案ID === ERIRI);
        if (eriri) this._saekanoAddMeter(eriri, 1);
      }
      // Domino chain reaction!
      const chained = (this._场.roseMarks || []).filter(m => m.ownerId === owner.出场称呼 && inRange({ 列: m.col, 行: m.row }));
      for (const next of [...chained]) {
        if ((this._场.roseMarks || []).includes(next)) {
          owner.当前资源.魔力 = Math.min(this._数值(owner).最大魔力, (owner.当前资源.魔力 || 0) + 6);
          owner.当前资源.专注值 = Math.min(this._数值(owner).最大专注值, (owner.当前资源.专注值 || 0) + 8);
          totalDmg += this._utahaDetonateMark(owner, next, { ...opts, chainDepth: chainDepth + 1 });
        }
      }
      return totalDmg;
    }

    // --- MEGUMI HELPERS ---
    _saekanoLowPresence(u) {
      if (!u || u.档案ID !== MEGUMI || !存活(u)) return false;
      if (!hasStatus(u, '存在感稀薄')) return false;
      return this._场.单位.some(a => 存活(a) && a.阵营 === u.阵营 && a.出场称呼 !== u.出场称呼 && a.召唤兽 !== '是');
    }

    _saekanoPassThrough(u) {
      if (!u || !存活(u)) return false;
      if (u.档案ID === MEGUMI && hasStatus(u, '存在感稀薄')) return true;
      if (u.档案ID === MICHIRU && (u.saekanoMeter ?? 0) >= 6) return true;
      return false;
    }

    // --- IZUMI HELPERS ---
    _izumiHasAnyColor(u) {
      return IZUMI_COLORS.some(c => hasStatus(u, c));
    }

    _izumiSyncFullScroll(target, izumi, turns = 2) {
      if (!存活(target)) return false;
      const hadFull = hasStatus(target, '满卷星花');
      const allThree = IZUMI_COLORS.every(c => hasStatus(target, c));
      if (allThree) {
        this._saekanoMark(target, '满卷星花', turns, [], izumi, false);
        return !hadFull;
      }
      return false;
    }

    _izumiApplyColor(izumi, target, colorName, turns = 2) {
      if (!存活(target)) return false;
      this._saekanoMark(target, colorName, turns, [], izumi, false);
      if (izumi.saekanoLove && target.档案ID === 'player') {
        this._saekanoMark(target, '樱花偏爱', 1, [], izumi, false);
      }
      return this._izumiSyncFullScroll(target, izumi, turns);
    }

    _izumiHeal(izumi, target, ratio, { overhealToShield = 0, shieldName = '星花薄盾', grantFocusIfColored = true } = {}) {
      if (!存活(target)) return 0;
      const stats = this._数值(izumi);
      const tStats = this._数值(target);
      let amt = Math.round(stats.魔攻 * ratio);
      if ((target.当前资源.生命 || 0) < tStats.最大生命 * 0.5) amt = Math.round(amt * 1.25);
      if (izumi.saekanoLove && target.档案ID === 'player') {
        amt = Math.round(amt * 1.25);
        this._saekanoMark(target, '樱花偏爱', 1, [], izumi, false);
      }
      const before = target.当前资源.生命 || 0;
      const maxHp = tStats.最大生命;
      const actual = Math.min(amt, Math.max(0, maxHp - before));
      const overheal = Math.max(0, amt - actual);
      target.当前资源.生命 = Math.min(maxHp, before + amt);
      if (actual > 0) {
        this._事件({ 类型: '治疗', 行动者: izumi.出场称呼, 目标: target.出场称呼, 回复量: actual, 来源: '星花润笔' });
      }
      if (overheal > 0 && overhealToShield > 0) {
        const sh = Math.round(overheal * overhealToShield);
        if (sh > 0) this._saekanoShield(izumi, target, sh, shieldName, 2);
      }
      if (grantFocusIfColored && this._izumiHasAnyColor(target) && !izumi._izumiActionFocusGiven) {
        izumi._izumiActionFocusGiven = true;
        target.当前资源.专注值 = Math.min(tStats.最大专注值, (target.当前资源.专注值 || 0) + 6);
      }
      return amt;
    }

    _izumiShield(izumi, target, ratio, name = '星花薄盾', turns = 2) {
      if (!存活(target)) return 0;
      const stats = this._数值(izumi);
      const tStats = this._数值(target);
      let amt = Math.round(stats.魔攻 * ratio);
      if ((target.当前资源.生命 || 0) < tStats.最大生命 * 0.5) amt = Math.round(amt * 1.25);
      if (izumi.saekanoLove && target.档案ID === 'player') {
        amt = Math.round(amt * 1.25);
        this._saekanoMark(target, '樱花偏爱', 1, [], izumi, false);
      }
      this._saekanoShield(izumi, target, amt, name, turns);
      if (this._izumiHasAnyColor(target) && !izumi._izumiActionFocusGiven) {
        izumi._izumiActionFocusGiven = true;
        target.当前资源.专注值 = Math.min(tStats.最大专注值, (target.当前资源.专注值 || 0) + 6);
      }
      return amt;
    }

    _izumiCleanse(target, count = 1) {
      if (!存活(target) || !Array.isArray(target.状态)) return 0;
      let removed = 0;
      for (const st of target.状态) {
        if (removed >= count) break;
        if (st.生效 && st.正负 === '负面') {
          st.生效 = false;
          removed++;
        }
      }
      target.状态 = target.状态.filter(st => st.生效);
      return removed;
    }

    _izumiTryFullStamp(izumi, target, skill) {
      if (!skill?._izumiFullStamp || !存活(target)) return false;
      const spend = izumi.saekanoRelic ? 1 : 2;
      this._saekanoAddMeter(izumi, -spend);
      const missing = IZUMI_COLORS.find(c => !hasStatus(target, c));
      if (missing) {
        return this._izumiApplyColor(izumi, target, missing, 2);
      }
      for (const c of IZUMI_COLORS) this._saekanoMark(target, c, 2, [], izumi, false);
      this._izumiSyncFullScroll(target, izumi, 2);
      target.当前资源.专注值 = Math.min(this._数值(target).最大专注值, (target.当前资源.专注值 || 0) + 12);
      return false;
    }

    _izumiRelay(ally) {
      if (!存活(ally) || this._izumiRelayGuard) return;
      const izumi = this._场.单位.find(u => 存活(u) && u.阵营 === ally.阵营 && u.档案ID === IZUMI && u.出场称呼 !== ally.出场称呼);
      if (!izumi || !this._izumiHasAnyColor(ally)) return;
      const round = this._场.轮次 || 1;
      const rec = izumi._izumiRelayRec?.round === round
        ? izumi._izumiRelayRec
        : (izumi._izumiRelayRec = { round, byAlly: {}, stampGained: 0 });
      const isLovePlayer = ally.档案ID === 'player' && izumi.saekanoLove;
      const doubleCap = izumi._izumiUltDoubleRound === round;
      const allyCap = (isLovePlayer || doubleCap) ? 2 : 1;
      const used = rec.byAlly[ally.出场称呼] || 0;
      if (used >= allyCap) return;
      rec.byAlly[ally.出场称呼] = used + 1;

      this._izumiRelayGuard = true;
      try {
        const ratio = izumi.saekanoRelic ? 0.35 : 0.25;
        this._izumiHeal(izumi, ally, ratio, { overhealToShield: 1.0, shieldName: '星花薄盾', grantFocusIfColored: false });
        const iStats = this._数值(izumi);
        izumi.当前资源.专注值 = Math.min(iStats.最大专注值, (izumi.当前资源.专注值 || 0) + 4);
        izumi.当前资源.魔力 = Math.min(iStats.最大魔力, (izumi.当前资源.魔力 || 0) + 4);
        if (rec.stampGained < 3) {
          rec.stampGained++;
          this._saekanoAddMeter(izumi, 1);
        }
        if (isLovePlayer) {
          const aStats = this._数值(ally);
          ally.当前资源.魔力 = Math.min(aStats.最大魔力, (ally.当前资源.魔力 || 0) + 8);
        }
      } finally {
        this._izumiRelayGuard = false;
      }
    }

    // --- MICHIRU HELPERS ---
    _michiruInterrupt(target) {
      if (!存活(target)) return false;
      let broke = false;
      if (target.蓄力中 || target.蓄力) {
        target.蓄力中 = false;
        target.蓄力 = null;
        broke = true;
      }
      if (Array.isArray(target.状态)) {
        for (const st of target.状态) {
          if (st.生效 && /蓄力|吟唱|准备/.test(st.名称 || '')) {
            st.生效 = false;
            broke = true;
          }
        }
        target.状态 = target.状态.filter(st => st.生效);
      }
      if (broke) this._事件({ 类型: '打断蓄力', 目标: target.出场称呼, 来源: '高压感电' });
      return broke;
    }

    _michiruDealThunder(u, target, ratio, stagger = 12, label = '雷闪穿行', { forceCrit = false, extraPen = 0 } = {}) {
      if (!存活(target)) return 0;
      const stats = this._数值(u);
      const tStats = this._数值(target);
      const arcs = u.saekanoMeter ?? 0;
      const hasDebuff = hasStatus(target, '高压感电') || hasStatus(target, '麻痹') || hasStatus(target, '失衡') || hasStatus(target, '减速') || !!target.失衡状态;
      const pen = Math.min(0.85, (hasDebuff ? 0.15 : 0) + extraPen);
      const defEff = Math.max(0, tStats.防御 * (1 - pen));
      let mult = (1 + 0.03 * arcs);
      if (hasStatus(target, '高压感电')) mult *= 1.10;
      if (forceCrit) mult *= (hasDebuff ? 1.5 * 1.18 : 1.5);
      const raw = Math.max(1, Math.round(stats.攻击 * ratio * mult * (100 / (100 + defEff))));
      const isCharging = !!(target.蓄力中 || target.蓄力 || target.状态?.some(st => st.生效 && /蓄力|吟唱/.test(st.名称 || '')));
      const finalStagger = stagger + (isCharging ? 20 : 0);
      this._saekanoApplyDirectDamage(u, target, raw, finalStagger, label, '雷', forceCrit, pen);
      return raw;
    }

    _michiruGrantLoveSync(u) {
      if (!u.saekanoLove) return;
      const player = this._场.单位.find(a => 存活(a) && a.阵营 === u.阵营 && a.档案ID === 'player' && mdist(a, u) <= 4);
      if (player) this._saekanoMark(player, '同频加速', 1, [], u, false);
    }

    _michiruPassThroughStrike(u, path) {
      if (!存活(u) || u.档案ID !== MICHIRU || (u.saekanoMeter ?? 0) < 6) return 0;
      if (!Array.isArray(path) || path.length < 2) return 0;
      const turn = this._场.轮次 || 1;
      const rec = u._michiruPassHits?.turn === turn ? u._michiruPassHits : (u._michiruPassHits = { turn, byFoe: {} });
      const cap = u.saekanoRelic ? 3 : 2;
      const ratio = u._michiruAmpPassTurn === turn ? 1.05 : (u.saekanoRelic ? 0.95 : 0.80);
      const hitThisMove = new Set();
      let count = 0;
      for (const pt of path) {
        const foe = this._场.单位.find(e => 存活(e) && e.阵营 !== u.阵营 && e.位置.列 === pt.列 && e.位置.行 === pt.行);
        if (!foe || hitThisMove.has(foe.出场称呼)) continue;
        const used = rec.byFoe[foe.出场称呼] || 0;
        if (used >= cap) continue;
        hitThisMove.add(foe.出场称呼);
        rec.byFoe[foe.出场称呼] = used + 1;
        this._michiruDealThunder(u, foe, ratio, 12, '雷闪穿行·电弧贯通');
        this._saekanoMark(foe, '高压感电', 2, [], u, true);
        this._michiruInterrupt(foe);
        count++;
      }
      if (count > 0) this._michiruGrantLoveSync(u);
      return count;
    }

    _michiruBuildDashPath(from, to) {
      const path = [{ 列: from.列, 行: from.行 }];
      let c = from.列, r = from.行;
      while (c !== to.列 || r !== to.行) {
        if (Math.abs(to.列 - c) >= Math.abs(to.行 - r) && c !== to.列) c += Math.sign(to.列 - c);
        else if (r !== to.行) r += Math.sign(to.行 - r);
        path.push({ 列: c, 行: r });
      }
      return path;
    }

    _michiruGainMoveArc(u, steps) {
      if (steps <= 0 || !存活(u)) return;
      const turn = this._场.轮次 || 1;
      const rec = u._michiruMoveArcRec?.turn === turn ? u._michiruMoveArcRec : (u._michiruMoveArcRec = { turn, n: 0 });
      const add = Math.min(steps, Math.max(0, 6 - rec.n));
      rec.n += add;
      if (add > 0) this._saekanoAddMeter(u, add);
      u._michiruMoveEva = Math.min(0.60, (u._michiruMoveEva || 0) + steps * 0.10);
    }

    _michiruDashTo(u, dest, maxDist = 3) {
      if (!存活(u) || !dest) return { moved: false, path: [], passHits: 0 };
      const m = this._地图();
      let target = { 列: dest.列, 行: dest.行 };
      if (mdist(u.位置, target) > maxDist) {
        const dx = target.列 - u.位置.列, dy = target.行 - u.位置.行;
        const scale = maxDist / Math.max(1, Math.abs(dx) + Math.abs(dy));
        target = {
          列: Math.max(1, Math.min(m.列, u.位置.列 + Math.round(dx * scale))),
          行: Math.max(1, Math.min(m.行, u.位置.行 + Math.round(dy * scale)))
        };
      }
      const occupied = q => !this._arOpen(u,q);
      if (occupied(target)) {
        const alt = this._findFreeNear(target);
        if (alt && mdist(u.位置, alt) <= maxDist + 1) target = alt;
        else return { moved: false, path: [u.位置], passHits: 0 };
      }
      const path = this._michiruBuildDashPath(u.位置, target);
      const wasFull = (u.saekanoMeter ?? 0) >= 6;
      const steps = Math.max(0, path.length - 1);
      const from = { ...u.位置 };
      u.位置 = { 列: target.列, 行: target.行 };
      this._事件({ 类型: '位移', 行动者: u.出场称呼, 起点: from, 终点: target, 路径: path });
      let passHits = 0;
      if (wasFull) passHits = this._michiruPassThroughStrike(u, path);
      this._michiruGainMoveArc(u, steps);
      if (!wasFull && (u.saekanoMeter ?? 0) >= 6) {
        passHits += this._michiruPassThroughStrike(u, path);
      }
      return { moved: true, path, passHits };
    }

    _megumiFollowUp(ally, target) {
      if (!存活(target)) return;
      const megumi = this._场.单位.find(u => 存活(u) && u.阵营 === ally.阵营 && u.档案ID === MEGUMI && u.出场称呼 !== ally.出场称呼);
      if (!megumi || !hasStatus(megumi, '存在感稀薄')) return;
      if (!hasStatus(target, '被看穿的破绽')) return;
      if (mdist(megumi, target) > 4) return;
      const round = this._场.轮次 || 1;
      const maxHits = megumi.saekanoRelic ? 3 : 2;
      const isPlayerLove = ally.档案ID === 'player' && megumi.saekanoLove;
      if (isPlayerLove && megumi._loveFollowRound !== round) {
        megumi._loveFollowRound = round;
        const dmg = Math.round(this._数值(megumi).攻击 * 0.80 * (100 / (100 + Math.max(0, this._数值(target).防御 * 0.85))));
        this._saekanoApplyDirectDamage(megumi, target, dmg, 8, '恋情联动·顺手补刀', '无', false, 0.15);
        return;
      }
      const rec = megumi._megumiFollow?.round === round ? megumi._megumiFollow : (megumi._megumiFollow = { round, n: 0 });
      if (rec.n >= maxHits) return;
      rec.n++;
      const dmg = Math.round(this._数值(megumi).攻击 * 0.65 * (100 / (100 + Math.max(0, this._数值(target).防御 * 0.85))));
      this._saekanoApplyDirectDamage(megumi, target, dmg, 6, '顺手补刀·盲区掠切', '无', false, 0.15);
    }

    // --- LIFECYCLE HOOKS ---
    _saekanoStart(u) {
      if (!存活(u)) return;
      // Check standby Utaha marks when an enemy starts turn inside 3x3
      for (const m of [...(this._场.roseMarks || [])]) {
        if (m.side !== u.阵营 && m.mature && m.standby && cheb(u.位置, { 列: m.col, 行: m.row }) <= 1) {
          const utaha = this._场.单位.find(x => x.出场称呼 === m.ownerId && 存活(x));
          if (utaha) this._utahaDetonateMark(utaha, m, { reason: '待机触发' });
        }
      }
      // Bleed from 裂章
      if (hasStatus(u, '裂章')) {
        const utaha = this._场.单位.find(x => 存活(x) && x.阵营 !== u.阵营 && x.档案ID === UTAHA);
        if (utaha) this._eririDealMagic(utaha, u, 0.25, '暗', 0, '裂章·暗蚀流血');
      }
      if (u.档案ID === UTAHA) {
        // Mature all marks planted in prior turn, auto-detonate if enemy in 3x3, else standby 1T
        for (const m of [...this._utahaMarks(u)]) {
          if (!m.mature) {
            m.mature = true;
            const hasFoe = this._场.单位.some(e => 存活(e) && e.阵营 !== u.阵营 && cheb(e.位置, { 列: m.col, 行: m.row }) <= 1);
            if (hasFoe) {
              this._utahaDetonateMark(u, m, { reason: '熟成自动引爆' });
            } else {
              m.standby = true;
              m.ttl = 1;
            }
          } else if (m.standby) {
            const hasFoe = this._场.单位.some(e => 存活(e) && e.阵营 !== u.阵营 && cheb(e.位置, { 列: m.col, 行: m.row }) <= 1);
            if (hasFoe) this._utahaDetonateMark(u, m, { reason: '熟成自动引爆' });
            else {
              m.ttl = (m.ttl ?? 1) - 1;
              if (m.ttl <= 0) this._场.roseMarks = this._场.roseMarks.filter(x => x !== m);
            }
          }
        }
      }
      // Izumi pigments start-of-turn triggers (for any ally holding pigments)
      if (hasStatus(u, '芽青底色')) {
        const izumi = this._场.单位.find(x => 存活(x) && x.阵营 === u.阵营 && x.档案ID === IZUMI);
        if (izumi) {
          izumi._izumiActionFocusGiven = false;
          this._izumiHeal(izumi, u, 0.40, { overhealToShield: 0, grantFocusIfColored: false });
        }
      }
      if (hasStatus(u, '鎏金底色')) {
        u.当前资源.专注值 = Math.min(this._数值(u).最大专注值, (u.当前资源.专注值 || 0) + 6);
      }
      if (u.档案ID === MICHIRU) {
        u._michiruMoveEva = 0;
        u._michiruCritFocus = 0;
      }
      if (u.档案ID === MEGUMI) {
        if (hasStatus(u, '存在感稀薄')) this._saekanoAddMeter(u, 1);
        u._megumiSlipGain = false;
      }
    }

    _saekanoEnd(u) {
      if (!存活(u)) return;
      if (u.档案ID === ERIRI) {
        const spirits = this._eririSpirits(u);
        const fullColor = this._eririColorCount(u) >= 3;
        for (const sp of [...spirits]) {
          if (!存活(sp)) continue;
          this._eririSpiritAutoAct(u, sp);
          if (fullColor && 存活(sp)) {
            const maxHp = this._数值(sp).最大生命;
            sp.当前资源.生命 = Math.min(maxHp, sp.当前资源.生命 + Math.round(maxHp * 0.10));
          }
          sp.eririTtl = (sp.eririTtl ?? 3) - 1;
          if (sp.eririTtl <= 0 && 存活(sp)) {
            this._eririSpiritDeathrattle(sp);
            this._退场(sp, '绘灵时限');
          }
        }
      }
      if (u.档案ID === MEGUMI) {
        const adjEnemy = this._场.单位.some(e => 存活(e) && e.阵营 !== u.阵营 && mdist(e, u) <= 1);
        if (!adjEnemy && !hasStatus(u, '存在感稀薄')) {
          this._saekanoMark(u, '存在感稀薄', null, [], u, false);
        }
      }
    }

    _saekanoStats(u, v) {
      if (!存活(u)) return;
      if (u.档案ID === ERIRI) {
        const colors = this._eririColorCount(u);
        if (colors >= 3) {
          v.魔攻 = Math.round(v.魔攻 * 1.30);
          v.暴击率 = (v.暴击率 || 0) + 15;
        } else if (colors === 2) {
          v.魔攻 = Math.round(v.魔攻 * 1.14);
          v.暴击率 = (v.暴击率 || 0) + 8;
        } else if (colors === 1) {
          v.魔攻 = Math.round(v.魔攻 * 1.06);
        }
      }
      if (hasStatus(u, '毒舌定稿')) v.抗性 = Math.round(v.抗性 * 0.85);
      if (hasStatus(u, '被看穿的破绽')) v.防御 = Math.round(v.防御 * 0.90);
      if (hasStatus(u, '失神')) v.攻击 = Math.round(v.攻击 * 0.85);
      if (hasStatus(u, '女主注视')) v.暴击率 = (v.暴击率 || 0) + 12;
      if (hasStatus(u, '绯樱底色')) {
        v.攻击 = Math.round(v.攻击 * 1.15);
        v.魔攻 = Math.round(v.魔攻 * 1.15);
      }
      if (hasStatus(u, '鎏金底色')) v.命中 = (v.命中 || 0) + 12;
      if (hasStatus(u, '满卷星花')) v.速度 = Math.round(v.速度 * 1.10);
      if (hasStatus(u, '彩墨遮目')) {
        v.攻击 = Math.round(v.攻击 * 0.88);
        v.魔攻 = Math.round(v.魔攻 * 0.88);
      }
      if (hasStatus(u, '樱花偏爱')) v.暴击率 = (v.暴击率 || 0) + 10;
      if (hasStatus(u, '同频加速')) v.暴击率 = (v.暴击率 || 0) + 10;
      if (u.档案ID === MICHIRU && (u.saekanoMeter ?? 0) > 0) {
        v.速度 = Math.round(v.速度 * (1 + 0.02 * u.saekanoMeter));
      }
    }

    _saekanoMove(u) {
      let delta = 0;
      if (hasStatus(u, '毒舌定稿')) delta -= 2;
      if (hasStatus(u, '高压感电')) delta -= 1;
      if (hasStatus(u, '狂热节拍')) delta += 1;
      if (hasStatus(u, '同频加速')) delta += 1;
      const inMark = (this._场?.roseMarks || []).some(m => m.side !== u.阵营 && mdist(u.位置, { 列: m.col, 行: m.row }) <= 1);
      if (inMark) delta -= 1;
      return delta;
    }

    _saekanoDodge(u) {
      let d = 0;
      if (hasStatus(u, '存在感稀薄')) d += 0.15;
      if (hasStatus(u, '轻巧闪避')) d += 0.15;
      if (hasStatus(u, '彩墨遮目')) d -= 0.12;
      if (hasStatus(u, '狂热节拍')) d += 0.15;
      if (u.档案ID === MICHIRU && u._michiruMoveEva) d += u._michiruMoveEva;
      return d;
    }

    _saekanoCrit(owner, target, skill) {
      let c = 0;
      if (owner.档案ID === MEGUMI && hasStatus(owner, '存在感稀薄')) c += 0.35;
      if (hasStatus(target, '失神')) c += 0.15;
      if (hasStatus(target, '高压感电')) c += 0.10;
      if (owner.档案ID === MICHIRU && skill?.id === 'skill-michiru-twin-riff' && hasStatus(target, '高压感电')) c += 0.20;
      return c;
    }

    _saekanoMods(owner, target, skill, out, inc) {
      if (hasStatus(owner, '绯樱底色')) out.暴伤倍率 = (out.暴伤倍率 || 1) * 1.15;
      if (hasStatus(owner, '满卷星花')) {
        const izumi = this._场?.单位?.find(a => 存活(a) && a.阵营 === owner.阵营 && a.档案ID === IZUMI);
        inc.最终伤害乘区 *= (izumi?.saekanoRelic ? 1.18 : 1.12);
      }
      if (hasStatus(target, '芽青底色')) inc.最终伤害乘区 *= 0.90;
      if (owner.档案ID === MICHIRU) {
        const isThunder = skill?.元素 === '雷' || skill?.效果?.some(e => e.元素 === '雷');
        if (isThunder) {
          inc.最终伤害乘区 *= (1 + 0.03 * (owner.saekanoMeter ?? 0));
          const debuffed = hasStatus(target, '高压感电') || hasStatus(target, '麻痹') || hasStatus(target, '失衡') || hasStatus(target, '减速') || !!target.失衡状态;
          if (debuffed) {
            out.穿透 = Math.min(0.85, (out.穿透 || 0) + 0.15);
            out.暴伤倍率 = (out.暴伤倍率 || 1) * 1.18;
          }
          if (skill?.id === 'skill-michiru-overdrive-flurry' && hasStatus(target, '高压感电')) {
            out.穿透 = Math.max(out.穿透 || 0, 0.25);
          }
        }
      }
      if (hasStatus(target, '高压感电')) {
        if (skill?.元素 === '雷' || skill?.效果?.some(e => e.元素 === '雷')) inc.最终伤害乘区 *= 1.10;
        if (owner.档案ID === 'player') {
          const michiru = this._场?.单位?.find(a => 存活(a) && a.阵营 === owner.阵营 && a.档案ID === MICHIRU && a.saekanoLove);
          if (michiru) inc.最终伤害乘区 *= 1.12;
        }
      }
      if (owner.档案ID === MEGUMI && hasStatus(owner, '存在感稀薄')) {
        out.暴伤倍率 = (out.暴伤倍率 || 1) * 1.25;
        out.穿透 = Math.min(0.85, (out.穿透 || 0) + ((owner.saekanoMeter ?? 0) >= 4 ? 0.35 : 0.25));
      }
      if (hasStatus(target, '被看穿的破绽') && owner.阵营 !== target.阵营) {
        inc.最终伤害乘区 *= 1.12;
        if (owner.档案ID === 'player') {
          const megumi = this._场.单位.find(a => 存活(a) && a.阵营 === owner.阵营 && a.档案ID === MEGUMI && a.saekanoLove);
          if (megumi) inc.最终伤害乘区 *= 1.12;
        }
      }
      if (hasStatus(target, '染墨靶心') && (owner.档案ID === ERIRI || owner.eririColor)) inc.最终伤害乘区 *= 1.15;
      if (hasStatus(target, '染墨靶心') && owner.档案ID === 'player') {
        const eriri = this._场.单位.find(a => 存活(a) && a.阵营 === owner.阵营 && a.档案ID === ERIRI && a.saekanoLove);
        if (eriri) inc.最终伤害乘区 *= 1.12;
      }
      const inUtahaMark = (this._场?.roseMarks || []).some(m => m.side !== target.阵营 && mdist(target.位置, { 列: m.col, 行: m.row }) <= 1);
      if (inUtahaMark && skill?.效果?.some(e => e.伤害类型 === '魔法')) inc.最终伤害乘区 *= 1.10;
      if (hasStatus(target, '裂章')) inc.最终伤害乘区 *= 1.10;
      if (owner.档案ID === 'player') {
        const utaha = this._场.单位.find(a => 存活(a) && a.阵营 === owner.阵营 && a.档案ID === UTAHA && a.saekanoLove);
        if (utaha && this._utahaMarks(utaha).some(m => cheb(target.位置, { 列: m.col, 行: m.row }) <= 1)) {
          inc.最终伤害乘区 *= 1.15;
        }
      }
    }

    _saekanoQuote(u, s) {
      if (!s) return s;
      let out = s;
      // Gold pigment: -20% MP cost for any ally holding 鎏金底色
      if (hasStatus(u, '鎏金底色') && (out.资源消耗?.魔力 || 0) > 0) {
        out = { ...out, 资源消耗: { ...(out.资源消耗 || {}), 魔力: Math.max(0, Math.floor(out.资源消耗.魔力 * 0.8)) } };
      }
      if (!isSaekano(u)) return out;
      // Eriri full 4 inspiration -> 0 AP / 0 MP free refined summon!
      if (out.id === 'char-eriri-summon-spirit' && (u.saekanoMeter ?? 0) >= 4) {
        return { ...out, 行动消耗: 0, 资源消耗: { ...(out.资源消耗 || {}), 魔力: 0 }, _eririFreeRefined: true };
      }
      // Utaha full 4 meter -> 0 MP instant mature plant!
      if (out.id === 'skill-utaha-plant-rose' && (u.saekanoMeter ?? 0) >= 4) {
        return { ...out, 资源消耗: { ...(out.资源消耗 || {}), 魔力: 0 }, _utahaFreeMature: true };
      }
      // Izumi full 5 starflower stamps -> 0 MP + auto-fill missing pigment on normal heal/tint skills!
      const izumiStampSkills = new Set([
        'char-izumi-quick-tint', 'skill-izumi-petal-heal', 'skill-izumi-cherry-brush',
        'skill-izumi-golden-draft', 'skill-izumi-scroll-bloom', 'skill-izumi-palette-transfer'
      ]);
      if (u.档案ID === IZUMI && izumiStampSkills.has(out.id) && (u.saekanoMeter ?? 0) >= 5) {
        return { ...out, 资源消耗: { ...(out.资源消耗 || {}), 魔力: 0 }, _izumiFullStamp: true };
      }
      return out;
    }

    _saekanoOnMove(u, path) {
      if (!存活(u)) return;
      // Trigger Utaha standby marks if enemy steps into 3x3
      for (const m of [...(this._场.roseMarks || [])]) {
        if (m.side !== u.阵营 && m.mature && m.standby && cheb(u.位置, { 列: m.col, 行: m.row }) <= 1) {
          const utaha = this._场.单位.find(x => x.出场称呼 === m.ownerId && 存活(x));
          if (utaha) this._utahaDetonateMark(utaha, m, { reason: '踩入待机伏笔' });
        }
      }
      // Megumi passing by enemy grants +1淡影 once per turn
      if (u.档案ID === MEGUMI && !u._megumiSlipGain && Array.isArray(path) && path.length > 1) {
        const passed = path.some(pt => this._场.单位.some(e => 存活(e) && e.阵营 !== u.阵营 && mdist(e.位置, pt) <= 1));
        if (passed) {
          u._megumiSlipGain = true;
          this._saekanoAddMeter(u, 1);
        }
      }
      // Michiru movement: +1 arc & +10% EVA per tile; at 6/6 triggers 雷闪穿行 lightning damage on passed enemies!
      if (u.档案ID === MICHIRU && Array.isArray(path) && path.length > 1) {
        const steps = path.length - 1;
        const wasFull = (u.saekanoMeter ?? 0) >= 6;
        if (wasFull) this._michiruPassThroughStrike(u, path);
        this._michiruGainMoveArc(u, steps);
      }
    }

    _saekanoAfter(u, s, ctx, p) {
      if (!s) return;
      // Damage hits are empty for a heal, tint or debuff. The resolved target list already excludes dodges.
      const allHits=ctx?.命中单位?.length?ctx.命中单位:(ctx?.目标||[])
      const targets=allHits.filter(v=>v&&存活(v));

      // Trigger Izumi Creative Relay when any colored ally finishes an active attack/skill
      if (u.档案ID !== IZUMI && u.召唤兽 !== '是' && s.用途 !== '被动') {
        this._izumiRelay(u);
      }
      // Trigger Michiru love-artifact synergy when player hits 高压感电 target
      if (u.档案ID === 'player') {
        const michiru = this._场.单位.find(a => 存活(a) && a.阵营 === u.阵营 && a.档案ID === MICHIRU && a.saekanoLove);
        if (michiru && allHits.some(t => t && t.阵营 !== u.阵营 && hasStatus(t, '高压感电'))) {
          const round = this._场.轮次 || 1;
          if (michiru._loveArcRound !== round) {
            michiru._loveArcRound = round;
            this._saekanoAddMeter(michiru, 1);
            michiru.当前资源.专注值 = Math.min(this._数值(michiru).最大专注值, (michiru.当前资源.专注值 || 0) + 8);
          }
        }
      }

      // Trigger Megumi 4-tile follow-up when ally hits marked enemy
      if (u.档案ID !== MEGUMI && s.用途 === '攻击') {
        for (const t of targets.filter(x => x.阵营 !== u.阵营)) {
          this._megumiFollowUp(u, t);
        }
      }

      // Player love synergies
      if (u.档案ID === 'player') {
        const round = this._场.轮次 || 1;
        const eriri = this._场.单位.find(a => 存活(a) && a.阵营 === u.阵营 && a.档案ID === ERIRI && a.saekanoLove);
        if (eriri && targets.some(t => hasStatus(t, '染墨靶心')) && eriri._loveRound !== round) {
          eriri._loveRound = round;
          this._saekanoAddMeter(eriri, 1);
          eriri.当前资源.魔力 = Math.min(this._数值(eriri).最大魔力, (eriri.当前资源.魔力 || 0) + 8);
        }
        const utaha = this._场.单位.find(a => 存活(a) && a.阵营 === u.阵营 && a.档案ID === UTAHA && a.saekanoLove);
        if (utaha && utaha._loveRound !== round) {
          for (const t of targets) {
            const mk = this._utahaMarks(utaha).find(m => !m.mature && cheb(t.位置, { 列: m.col, 行: m.row }) <= 1);
            if (mk) {
              utaha._loveRound = round;
              mk.mature = true;
              this._saekanoAddMeter(utaha, 1);
              utaha.当前资源.魔力 = Math.min(this._数值(utaha).最大魔力, (utaha.当前资源.魔力 || 0) + 8);
              break;
            }
          }
        }
      }

      // --- ERIRI SKILLS ---
      if (u.档案ID === ERIRI) {
        if (s.id === 'char-eriri-summon-spirit') {
          const variant = p?.variant || ctx?.追加?.variant || s.variant || 'red';
          let refined = false;
          if (s._eririFreeRefined || (u.saekanoMeter ?? 0) >= 4) {
            refined = true;
            this._saekanoAddMeter(u, u.saekanoRelic ? -1 : -2);
          } else {
            this._saekanoAddMeter(u, 1);
          }
          const dest = p || this._findFreeNear(u.位置);
          if (dest) this._eririSummon(u, variant, dest, refined);
        } else if (s.id === 'skill-eriri-splash-stroke') {
          this._saekanoAddMeter(u, 1);
          for (const t of targets) this._saekanoMark(t, '染墨靶心', 2, [], u, true);
        } else if (s.id === 'skill-eriri-touch-up') {
          const t = targets[0] || u;
          if (t.eririColor && t.召唤者 === u.出场称呼) {
            const maxHp = this._数值(t).最大生命;
            t.当前资源.生命 = Math.min(maxHp, t.当前资源.生命 + Math.round(maxHp * 0.50));
            t.eririTtl = (t.eririTtl || 3) + 2;
            t.eririRefined = true;
            this._saekanoMark(t, '精修稿', t.eririTtl, [], u, false);
            this._eririSpiritAutoAct(u, t);
          } else {
            const isLovePlayer = t.档案ID === 'player' && u.saekanoLove;
            this._saekanoShield(u, t, this._数值(u).魔攻 * (isLovePlayer ? 1.10 : 0.75), '彩墨护盾', 2);
            if (isLovePlayer) this._saekanoMark(t, '女主注视', 2, [], u, false);
            const neg = (t.状态 || []).find(st => st.生效 && st.负面);
            if (neg) this._解除(t, neg);
          }
        } else if (s.id === 'skill-eriri-palette-bloom') {
          this._saekanoAddMeter(u, 1);
          const center = p || targets[0]?.位置 || u.位置;
          const inArea = this._eririSpirits(u).filter(sp => cheb(sp.位置, center) <= 1);
          const foes = this._场.单位.filter(e => 存活(e) && e.阵营 !== u.阵营 && cheb(e.位置, center) <= 1);
          const allies = this._场.单位.filter(a => 存活(a) && a.阵营 === u.阵营 && cheb(a.位置, center) <= 1);
          if (inArea.some(sp => sp.eririColor === 'red')) {
            for (const f of foes) {
              this._eririDealMagic(u, f, 0.45, '火', 6, '三原色泼洒·绯红追灼');
              this._saekanoMark(f, '灼墨', 2, [], u, true);
            }
          }
          if (inArea.some(sp => sp.eririColor === 'blue')) {
            for (const f of foes) this._saekanoMark(f, '减速', 1, [], u, true);
          }
          if (inArea.some(sp => sp.eririColor === 'yellow')) {
            const heal = Math.round(this._数值(u).魔攻 * 0.45);
            for (const a of allies) a.当前资源.生命 = Math.min(this._数值(a).最大生命, a.当前资源.生命 + heal);
          }
        } else if (s.id === 'skill-eriri-recompose') {
          this._saekanoAddMeter(u, 1);
          const sp = this._eririSpirits(u).sort((a, b) => mdist(a, p || u.位置) - mdist(b, p || u.位置))[0];
          if (sp && p) {
            sp.位置 = 复制(p);
            this._saekanoShield(u, sp, this._数值(sp).最大生命 * 0.30, '构图彩盾', 2);
            const near = this._场.单位.filter(e => 存活(e) && e.阵营 !== u.阵营 && mdist(e, sp) <= 2).sort((a, b) => mdist(a, sp) - mdist(b, sp))[0];
            if (near) this._eririDealMagic(sp, near, 1.0, '无', 10, '重新构图·突袭');
          }
        } else if (s.id === 'skill-eriri-canvas-burst') {
          const sp = this._eririSpirits(u).sort((a, b) => mdist(a, p || u.位置) - mdist(b, p || u.位置))[0];
          if (sp) {
            this._eririSpiritDeathrattle(sp);
            this._退场(sp, '撕稿重画引爆');
            u.当前资源.魔力 = Math.min(this._数值(u).最大魔力, (u.当前资源.魔力 || 0) + 10);
            this._saekanoAddMeter(u, 2);
          }
        } else if (s.id === 'ult-eriri-masterpiece-finale') {
          const center = p || u.位置;
          const foes = this._场.单位.filter(e => 存活(e) && e.阵营 !== u.阵营 && mdist(e.位置, center) <= 3);
          const full = (u.saekanoMeter ?? 0) >= 4;
          if (full) {
            this._saekanoAddMeter(u, -4);
            const colors = this._eririColorCount(u);
            if (colors > 0) {
              for (const f of foes) this._eririDealMagic(u, f, 0.15 * colors, '光', 8, '全彩定稿·色彩增伤');
            }
            for (const sp of this._eririSpirits(u)) {
              sp.当前资源.生命 = this._数值(sp).最大生命;
              sp.eririTtl = (sp.eririTtl || 3) + 2;
            }
            const present = new Set(this._eririSpirits(u).map(x => x.eririColor));
            for (const cKey of ['red', 'blue', 'yellow']) {
              if (this._eririSpirits(u).length < 3 && !present.has(cKey)) {
                const spot = this._findFreeNear(center);
                if (spot) this._eririSummon(u, cKey, spot, true);
              }
            }
          }
          for (const sp of this._eririSpirits(u)) {
            const tgt = foes[0];
            if (tgt && 存活(tgt)) this._eririDealMagic(sp, tgt, 1.10, '光', 10, `${sp.显示名称}·终稿齐射`);
          }
        }
        // Passive 「笔锋点题」: basic/active hit marks 焦色对象 & 1 spirit follows up 75% MAG
        if (['basic-eriri-brush-staff', 'skill-eriri-splash-stroke', 'skill-eriri-palette-bloom'].includes(s.id)) {
          const foe = targets.find(t => t.阵营 !== u.阵营);
          if (foe) {
            this._saekanoMark(foe, '焦色对象', 1, [], u, true);
            const round = this._场.轮次 || 1;
            const ready = this._eririSpirits(u).find(sp => sp._followRound !== round);
            if (ready) {
              ready._followRound = round;
              this._eririDealMagic(ready, foe, 0.75, '无', 6, `${ready.显示名称}·笔锋追击`);
            }
          }
        }
      }

      // --- UTAHA SKILLS ---
      if (u.档案ID === UTAHA) {
        if (s.id === 'basic-utaha-rose-grimoire') {
          for (const t of targets) {
            for (const m of this._utahaMarks(u)) {
              if (!m.mature && cheb(t.位置, { 列: m.col, 行: m.row }) <= 1) m.mature = true;
            }
          }
        } else if (s.id === 'skill-utaha-plant-rose') {
          const dest = p || u.位置;
          let mature = false;
          if (s._utahaFreeMature || (u.saekanoMeter ?? 0) >= 4) {
            mature = true;
            this._saekanoAddMeter(u, u.saekanoRelic ? -1 : -2);
          } else {
            this._saekanoAddMeter(u, 1);
          }
          this._utahaPlant(u, dest, mature);
          for (const e of this._场.单位.filter(x => 存活(x) && x.阵营 !== u.阵营 && mdist(x.位置, dest) <= 1)) {
            this._saekanoMark(e, '减速', 1, [], u, true);
          }
        } else if (s.id === 'skill-utaha-detonate-close') {
          const variant = p?.variant || ctx?.追加?.variant || s.variant || 'single';
          const own = this._utahaMarks(u);
          if (variant === 'all') {
            for (const m of [...own]) {
              if ((this._场.roseMarks || []).includes(m)) this._utahaDetonateMark(u, m, { manual: true });
            }
          } else {
            const pick = own.sort((a, b) => mdist({ 列: a.col, 行: a.row }, p || u.位置) - mdist({ 列: b.col, 行: b.row }, p || u.位置))[0];
            if (pick) this._utahaDetonateMark(u, pick, { manual: true });
          }
        } else if (s.id === 'skill-utaha-venom-critique') {
          for (const t of targets) {
            this._saekanoMark(t, '毒舌定稿', 2, [], u, true);
            const mk = this._utahaMarks(u).find(m => cheb(t.位置, { 列: m.col, 行: m.row }) <= 1);
            if (mk) {
              mk.mature = true;
              this._saekanoAddMeter(u, 1);
            }
          }
        } else if (s.id === 'skill-utaha-plot-pull') {
          const center = p || u.位置;
          const foes = this._场.单位.filter(e => 存活(e) && e.阵营 !== u.阵营 && cheb(e.位置, center) <= 1);
          for (const f of foes) {
            this._saekanoMark(f, '拘束', 1, [], u, true);
            const dx = Math.sign(center.列 - f.位置.列), dy = Math.sign(center.行 - f.位置.行);
            const cand = { 列: f.位置.列 + dx, 行: f.位置.行 + dy };
            if ((dx || dy) && 界内(f, cand, this._地图()) && !this._场.单位.some(x => 在场(x) && x.位置.列 === cand.列 && x.位置.行 === cand.行)) {
              f.位置 = cand;
            }
          }
          this._utahaPlant(u, center, false);
        } else if (s.id === 'skill-utaha-crimson-chapter') {
          const center = p || u.位置;
          this._utahaPlant(u, center, false);
          const highFoe = this._场.单位.filter(e => 存活(e) && e.阵营 !== u.阵营 && mdist(e.位置, center) <= 1).sort((a, b) => b.当前资源.生命 - a.当前资源.生命)[0];
          if (highFoe && (highFoe.位置.列 !== center.列 || highFoe.位置.行 !== center.行)) {
            this._utahaPlant(u, highFoe.位置, false);
          }
          this._saekanoAddMeter(u, 2);
        } else if (s.id === 'skill-utaha-rewrite-draft') {
          for (const m of this._utahaMarks(u)) m.mature = true;
          this._saekanoMark(u, '优雅执笔', 1, [], u, false);
          this._saekanoShield(u, u, this._数值(u).魔攻 * 0.70, '暗红书幕', 2);
          if (u.saekanoLove) {
            const pl = this._场.单位.find(a => 存活(a) && a.阵营 === u.阵营 && a.档案ID === 'player');
            if (pl) {
              this._saekanoShield(u, pl, this._数值(u).魔攻 * 0.85, '暗红蔷薇护盾', 2);
              this._saekanoMark(pl, '女主注视', 2, [], u, false);
            }
          }
        } else if (s.id === 'ult-utaha-metronome-finale') {
          const center = p || u.位置;
          const ultFull = (u.saekanoMeter ?? 0) >= 4;
          if (ultFull) this._saekanoAddMeter(u, -4);
          // Pull foes in R3 1 tile toward center
          const foes = this._场.单位.filter(e => 存活(e) && e.阵营 !== u.阵营 && mdist(e.位置, center) <= 3);
          for (const f of foes) {
            const dx = Math.sign(center.列 - f.位置.列), dy = Math.sign(center.行 - f.位置.行);
            const cand = { 列: f.位置.列 + dx, 行: f.位置.行 + dy };
            if ((dx || dy) && 界内(f, cand, this._地图()) && !this._场.单位.some(x => 在场(x) && x.位置.列 === cand.列 && x.位置.行 === cand.行)) {
              f.位置 = cand;
            }
          }
          // Auto-plant up to 2 matured marks on densest foes
          let planted = 0;
          for (const f of foes.slice(0, 2)) {
            this._utahaPlant(u, f.位置, true);
            planted++;
          }
          if (planted === 0) this._utahaPlant(u, center, true);
          // Detonate ALL Utaha marks at 260% MAG & GUARANTEED CRIT!
          for (const m of [...this._utahaMarks(u)]) {
            if ((this._场.roseMarks || []).includes(m)) {
              this._utahaDetonateMark(u, m, { isUlt: true, ultFull });
            }
          }
          // Full 4 meter bonus: leave 1 fresh matured mark at center!
          if (ultFull) this._utahaPlant(u, center, true);
          if (u.saekanoLove) {
            const pl = this._场.单位.find(a => 存活(a) && a.阵营 === u.阵营 && a.档案ID === 'player');
            if (pl) {
              this._saekanoShield(u, pl, this._数值(u).魔攻 * 0.85, '暗红蔷薇护盾', 2);
              this._saekanoMark(pl, '女主注视', 2, [], u, false);
            }
          }
        }
      }

      // --- MEGUMI SKILLS ---
      if (u.档案ID === MEGUMI) {
        const wasLow = hasStatus(u, '存在感稀薄');
        const isAttackSkill = ['basic-megumi-silver-dagger', 'skill-megumi-back-cut', 'skill-megumi-passing-blade', 'skill-megumi-unnoticed-flurry', 'ult-megumi-quiet-protagonist'].includes(s.id);
        let keepLow = false;

        if (s.id === 'skill-megumi-quiet-slip') {
          if (p) {
            const old=复制(u.位置),path=this._michiruBuildDashPath(old,p)
            this._arStep(u,{列:p.列,行:p.行},'悄然滑步',true);this._arTrap(u,u.位置)
            const nearFoe=this._场.单位.find(e=>存活(e)&&e.阵营!==u.阵营&&path.some(q=>mdist(q,e.位置)<=1))
            if (nearFoe) this._saekanoMark(nearFoe, '被看穿的破绽', 2, [], u, true);
          }
          this._saekanoMark(u, '存在感稀薄', null, [], u, false);
          this._saekanoAddMeter(u, 1);
          keepLow = true;
        } else if (s.id === 'skill-megumi-back-cut') {
          const t = allHits[0];
          if (t && hasStatus(t, '被看穿的破绽')) {
            const missing = Math.max(0, this._数值(t).最大生命 - t.当前资源.生命);
            const exec = Math.min(Math.round(this._数值(u).攻击 * 1.5), Math.round(missing * 0.12));
            if (exec > 0 && 存活(t)) this._saekanoApplyDirectDamage(u, t, exec, 0, '盲区反切·精准斩杀', '无', false, 0.25);
            u.当前资源.魔力 = Math.min(this._数值(u).最大魔力, (u.当前资源.魔力 || 0) + 8);
          }
        } else if (s.id === 'skill-megumi-calm-note') {
          const variant = p?.variant || ctx?.追加?.variant || s.variant || 'mark';
          keepLow = true; // Never breaks low presence!
          if (variant === 'heal') {
            const ally = targets.find(x => x.阵营 === u.阵营) || u;
            const isLovePl = ally.档案ID === 'player' && u.saekanoLove;
            const heal = Math.round(this._数值(u).攻击 * 0.85 * (isLovePl ? 1.30 : 1.0));
            ally.当前资源.生命 = Math.min(this._数值(ally).最大生命, ally.当前资源.生命 + heal);
            const neg = (ally.状态 || []).find(st => st.生效 && st.负面);
            if (neg) this._解除(ally, neg);
            this._saekanoMark(ally, '轻巧闪避', 1, [], u, false);
            if (isLovePl) this._saekanoMark(ally, '女主注视', 1, [], u, false);
            this._事件({ 类型: '治疗', 行动者: u.出场称呼, 目标: ally.出场称呼, 数值: heal, 技能: '顺手递药' });
          } else {
            const foe=targets.find(x=>x.阵营!==u.阵营);
            if (foe) {
              const dmg = Math.round(this._数值(u).攻击 * 0.85 * (100 / (100 + Math.max(0, this._数值(foe).防御))));
              this._saekanoApplyDirectDamage(u, foe, dmg, 12, '指出破绽·飞刃', '无', false, 0.15);
              if (存活(foe)) {
                this._saekanoMark(foe, '被看穿的破绽', 2, [], u, true);
                this._saekanoMark(foe, '失神', 2, [], u, true);
              }
            }
          }
        } else if (s.id === 'skill-megumi-passing-blade') {
          if (p) {
            const path=this._michiruBuildDashPath(u.位置,p)
            const foes=this._场.单位.filter(x=>存活(x)&&x.阵营!==u.阵营&&path.some(q=>q.列>=x.位置.列&&q.行>=x.位置.行&&q.列<x.位置.列+(x.体型||1)&&q.行<x.位置.行+(x.体型||1)))
              .sort((a,b)=>mdist(a.位置,u.位置)-mdist(b.位置,u.位置)).slice(0,2)
            this._arStep(u,{列:p.列,行:p.行},'穿身双切',true);this._arTrap(u,u.位置)
            for (const f of foes) {
              const dmg = Math.round(this._数值(u).攻击 * 1.15 * (100 / (100 + Math.max(0, this._数值(f).防御 * 0.75))));
              this._saekanoApplyDirectDamage(u, f, dmg, 16, '路过顺手·穿身双切', '无', wasLow, 0.25);
              if (存活(f)) this._saekanoMark(f, '被看穿的破绽', 2, [], u, true);
            }
            if (wasLow) {
              this._saekanoAddMeter(u, 1);
              keepLow = true;
            }
          }
        } else if (s.id === 'skill-megumi-shadow-swap') {
          const ally = targets.find(x => x.阵营 === u.阵营 && x.出场称呼 !== u.出场称呼) || this._场.单位.find(a => 存活(a) && a.阵营 === u.阵营 && a.出场称呼 !== u.出场称呼 && mdist(a, u) <= 4);
          if (ally) {
            const old = 复制(u.位置);
            u.位置 = 复制(ally.位置);
            ally.位置 = old;
            const isLovePl = ally.档案ID === 'player' && u.saekanoLove;
            this._saekanoShield(u, ally, this._数值(u).攻击 * 0.80 * (isLovePl ? 1.30 : 1.0), '悄悄掩护盾', 2);
            const neg = (ally.状态 || []).find(st => st.生效 && st.负面);
            if (neg) this._解除(ally, neg);
            if (isLovePl) this._saekanoMark(ally, '女主注视', 1, [], u, false);
          }
          this._saekanoMark(u, '存在感稀薄', null, [], u, false);
          this._saekanoAddMeter(u, 1);
          keepLow = true;
          const near = this._场.单位.filter(e => 存活(e) && e.阵营 !== u.阵营 && mdist(e, u) <= 2).sort((a, b) => mdist(a, u) - mdist(b, u))[0];
          if (near) {
            const dmg = Math.round(this._数值(u).攻击 * 1.0 * (100 / (100 + Math.max(0, this._数值(near).防御))));
            this._saekanoApplyDirectDamage(u, near, dmg, 10, '悄悄换位·警戒匕', '无', false, 0.15);
          }
        } else if (s.id === 'skill-megumi-unnoticed-flurry') {
          const killed = allHits.some(t => t && !存活(t));
          if (killed) {
            u.当前行动点 = Math.min(6, (u.当前行动点 || 0) + 1);
            keepLow = true;
          }
        } else if (s.id === 'ult-megumi-quiet-protagonist') {
          const full = (u.saekanoMeter ?? 0) >= 4;
          if (full) {
            this._saekanoAddMeter(u, -4);
            u._megumiFollow = { round: this._场.轮次 || 1, n: 0 };
            for (const a of this._场.单位.filter(x => 存活(x) && x.阵营 === u.阵营 && x.召唤兽 !== '是')) {
              a.当前资源.专注值 = Math.min(this._数值(a).最大专注值, (a.当前资源.专注值 || 0) + 12);
              this._saekanoMark(a, '女主注视', 1, [], u, false);
            }
          }
          const main = allHits[0];
          if (main && 存活(main)) {
            const extraRatio = full ? 0.60 : 0; // total 320% vs 260%
            if (extraRatio > 0) {
              const dmg = Math.round(this._数值(u).攻击 * extraRatio * (100 / (100 + Math.max(0, this._数值(main).防御 * 0.50))));
              this._saekanoApplyDirectDamage(u, main, dmg, 10, '完全盲区收束·终结补刀', '无', true, 0.50);
            }
          }
          const center = main?.位置 || p || u.位置;
          for (const f of this._场.单位.filter(e => 存活(e) && e.阵营 !== u.阵营 && cheb(e.位置, center) <= 1)) {
            this._saekanoMark(f, '被看穿的破绽', 2, [], u, true);
          }
          this._saekanoMark(u, '存在感稀薄', null, [], u, false);
          keepLow = true;
        }

        // Apply ambush mark + 4/4 「咦，你一直在那里吗？」 keep low presence + free 2-tile slip!
        if (isAttackSkill && wasLow) {
          for (const t of targets.filter(x => x.阵营 !== u.阵营)) {
            this._saekanoMark(t, '被看穿的破绽', 2, [], u, true);
          }
          if (!keepLow && (u.saekanoMeter ?? 0) >= 4) {
            this._saekanoAddMeter(u, u.saekanoRelic ? -1 : -2);
            keepLow = true;
            u.当前移动额度 = Math.min(8, (u.当前移动额度 || 0) + 2);
          }
          if (!keepLow) {
            this._saekanoRemove(u, '存在感稀薄');
          }
        }
      }

      // ================= IZUMI =================
      if (u.档案ID === IZUMI) {
        u._izumiActionFocusGiven = false;
        const primaryAlly = targets.find(t => t.阵营 === u.阵营)
          || allHits.find(t => t && 存活(t) && t.阵营 === u.阵营)
          || (p ? this._场.单位.find(x => 存活(x) && x.阵营 === u.阵营 && x.位置.列 === p.列 && x.位置.行 === p.行) : null)
          || u;

        if (s.id === 'basic-izumi-starflower-scroll') {
          this._saekanoAddMeter(u, 1);
        } else if (s.id === 'char-izumi-quick-tint') {
          const vKey=p?.variant||ctx?.落点?.variant||ctx?.variant||ctx?.选项?.variant||s.variant||'cherry';
          const color = IZUMI_COLOR_MAP[vKey] || '绯樱底色';
          const already = hasStatus(primaryAlly, color);
          this._izumiApplyColor(u, primaryAlly, color, 2);
          if (already) this._izumiHeal(u, primaryAlly, 0.35);
          this._izumiTryFullStamp(u, primaryAlly, s);
          this._saekanoAddMeter(u, 1);
        } else if (s.id === 'skill-izumi-petal-heal') {
          const hadJade = hasStatus(primaryAlly, '芽青底色');
          this._izumiHeal(u, primaryAlly, 1.05);
          this._izumiApplyColor(u, primaryAlly, '芽青底色', 2);
          if (hadJade) this._izumiShield(u, primaryAlly, 0.45, '星花薄盾', 2);
          this._izumiTryFullStamp(u, primaryAlly, s);
          this._saekanoAddMeter(u, 1);
        } else if (s.id === 'skill-izumi-cherry-brush') {
          const hadOther = IZUMI_COLORS.some(c => c !== '绯樱底色' && hasStatus(primaryAlly, c));
          this._izumiApplyColor(u, primaryAlly, '绯樱底色', 2);
          this._izumiShield(u, primaryAlly, 0.65, '星花薄盾', 2);
          primaryAlly.当前资源.专注值 = Math.min(this._数值(primaryAlly).最大专注值, (primaryAlly.当前资源.专注值 || 0) + 10);
          if (hadOther) this._izumiCleanse(primaryAlly, 1);
          this._izumiTryFullStamp(u, primaryAlly, s);
          this._saekanoAddMeter(u, 1);
        } else if (s.id === 'skill-izumi-ink-scatter') {
          for (const foe of targets.filter(t => t.阵营 !== u.阵营)) {
            this._saekanoMark(foe, '彩墨遮目', 2, [], u, true);
          }
          const nearAllies = this._场.单位
            .filter(a => 存活(a) && a.阵营 === u.阵营 && mdist(a, u) <= 3)
            .sort((a, b) => (a.当前资源.生命 / Math.max(1, this._数值(a).最大生命)) - (b.当前资源.生命 / Math.max(1, this._数值(b).最大生命)));
          if (nearAllies[0]) this._izumiHeal(u, nearAllies[0], 0.40);
          this._saekanoAddMeter(u, 1);
        } else if (s.id === 'skill-izumi-golden-draft') {
          let triggeredFull = this._izumiApplyColor(u, primaryAlly, '鎏金底色', 2);
          const pStats = this._数值(primaryAlly);
          primaryAlly.当前资源.魔力 = Math.min(pStats.最大魔力, (primaryAlly.当前资源.魔力 || 0) + 20);
          primaryAlly.当前资源.专注值 = Math.min(pStats.最大专注值, (primaryAlly.当前资源.专注值 || 0) + 12);
          if (this._izumiTryFullStamp(u, primaryAlly, s)) triggeredFull = true;
          if (triggeredFull) {
            const round = this._场.轮次 || 1;
            const cdRec = u._izumiCdRec?.round === round ? u._izumiCdRec : (u._izumiCdRec = { round, used: {} });
            if (!cdRec.used[primaryAlly.出场称呼]) {
              cdRec.used[primaryAlly.出场称呼] = true;
              if (primaryAlly.技能冷却) {
                for (const k of Object.keys(primaryAlly.技能冷却)) {
                  if (primaryAlly.技能冷却[k] > 0) primaryAlly.技能冷却[k] = Math.max(0, primaryAlly.技能冷却[k] - 1);
                }
              }
            }
          }
          this._saekanoAddMeter(u, 1);
        } else if (s.id === 'skill-izumi-scroll-bloom') {
          const center = p || primaryAlly?.位置 || u.位置;
          const group = this._场.单位.filter(a => 存活(a) && a.阵营 === u.阵营 && cheb(a.位置, center) <= 1);
          for (const a of group) {
            this._izumiHeal(u, a, 1.15);
            this._izumiCleanse(a, 1);
            const held = IZUMI_COLORS.filter(c => hasStatus(a, c));
            if (held.length > 0) {
              for (const c of held) this._izumiApplyColor(u, a, c, 2);
            } else {
              this._izumiApplyColor(u, a, '芽青底色', 2);
            }
          }
          if (group[0]) this._izumiTryFullStamp(u, group[0], s);
          this._saekanoAddMeter(u, group.length >= 2 ? 2 : 1);
        } else if (s.id === 'skill-izumi-palette-transfer') {
          const template = primaryAlly;
          const colors = IZUMI_COLORS.filter(c => hasStatus(template, c));
          const receivers = this._场.单位
            .filter(a => 存活(a) && a.阵营 === u.阵营 && a.出场称呼 !== template.出场称呼 && mdist(a, template) <= 3)
            .sort((a, b) => mdist(a, template) - mdist(b, template))
            .slice(0, 2);
          for (const r of receivers) {
            for (const c of colors) this._izumiApplyColor(u, r, c, 2);
            this._izumiShield(u, r, 0.60, '星花薄盾', 2);
          }
          this._izumiTryFullStamp(u, template, s);
          this._saekanoAddMeter(u, 1);
        } else if (s.id === 'ult-izumi-grand-starflower-scroll') {
          const full = (u.saekanoMeter ?? 0) >= 5;
          const dur = full ? 3 : 2;
          if (full) {
            this._saekanoAddMeter(u, -5);
            u._izumiUltDoubleRound = this._场.轮次 || 1;
          }
          const allies = this._场.单位.filter(a => 存活(a) && a.阵营 === u.阵营 && a.召唤兽 !== '是');
          for (const a of allies) {
            this._izumiHeal(u, a, 1.45, { overhealToShield: 0.50, shieldName: '星花薄盾', grantFocusIfColored: false });
            this._izumiCleanse(a, 2);
            for (const c of IZUMI_COLORS) this._izumiApplyColor(u, a, c, dur);
            if (full) {
              const aStats = this._数值(a);
              a.当前资源.专注值 = Math.min(aStats.最大专注值, (a.当前资源.专注值 || 0) + 15);
              a.当前资源.魔力 = Math.min(aStats.最大魔力, (a.当前资源.魔力 || 0) + 15);
            }
          }
          if (full && allies.length > 0) {
            const top = [...allies].sort((a, b) => {
              const sa = this._数值(a), sb = this._数值(b);
              return Math.max(sb.攻击, sb.魔攻) - Math.max(sa.攻击, sa.魔攻);
            })[0];
            if (top) top.当前行动点 = Math.min(6, (top.当前行动点 || 0) + 1);
          }
        }
      }

      // ================= MICHIRU =================
      if (u.档案ID === MICHIRU) {
        const foesHit = allHits.filter(t => t && t.阵营 !== u.阵营);
        // Passive: extra +20 stagger vs charging foes on direct attack skills
        for (const f of foesHit) {
          if (存活(f) && (f.蓄力中 || f.蓄力 || f.状态?.some(st => st.生效 && /蓄力|吟唱/.test(st.名称 || '')))) {
            f.当前失衡 = Math.min(f.最大失衡 || 100, (f.当前失衡 || 0) + 20);
          }
        }
        // Passive: crit focus recovery (max 2/turn)
        const critCount = (ctx?.结果 || []).filter(r => r?.暴击).length;
        if (critCount > 0) {
          const used = u._michiruCritFocus || 0;
          const procs = Math.min(critCount, Math.max(0, 2 - used));
          if (procs > 0) {
            u._michiruCritFocus = used + procs;
            u.当前资源.专注值 = Math.min(this._数值(u).最大专注值, (u.当前资源.专注值 || 0) + procs * 5);
          }
        }

        if (s.id === 'basic-michiru-thunder-daggers') {
          this._saekanoAddMeter(u, 1);
        } else if (s.id === 'char-michiru-beat-dash') {
          const wasFull = (u.saekanoMeter ?? 0) >= 6;
          const res = this._michiruDashTo(u, p || u.位置, 2);
          this._saekanoAddMeter(u, 2);
          if (!wasFull && res.passHits === 0) {
            const near = this._场.单位
              .filter(e => 存活(e) && e.阵营 !== u.阵营 && mdist(e, u) <= 1)
              .sort((a, b) => mdist(a, u) - mdist(b, u))[0];
            if (near) {
              this._saekanoMark(near, '高压感电', 2, [], u, true);
              this._michiruInterrupt(near);
            }
          }
        } else if (s.id === 'skill-michiru-twin-riff') {
          this._saekanoAddMeter(u, 1);
          if (foesHit.some(f => hasStatus(f, '高压感电'))) {
            u.当前资源.专注值 = Math.min(this._数值(u).最大专注值, (u.当前资源.专注值 || 0) + 4);
          }
        } else if (s.id === 'skill-michiru-zip-slash') {
          this._michiruDashTo(u, p || u.位置, 3);
          const near = this._场.单位
            .filter(e => 存活(e) && e.阵营 !== u.阵营 && mdist(e, u) <= 1)
            .sort((a, b) => a.当前资源.生命 - b.当前资源.生命)[0];
          if (near) {
            this._michiruDealThunder(u, near, 1.15, 14, '疾雷切入·穿阵斜斩');
          }
        } else if (s.id === 'skill-michiru-amp-up') {
          const alreadyFull = (u.saekanoMeter ?? 0) >= 6;
          this._saekanoMark(u, '狂热节拍', 2, [], u, false);
          if (alreadyFull) {
            u.当前资源.专注值 = Math.min(this._数值(u).最大专注值, (u.当前资源.专注值 || 0) + 12);
            u._michiruAmpPassTurn = this._场.轮次 || 1;
          } else {
            this._saekanoAddMeter(u, 2);
          }
        } else if (s.id === 'skill-michiru-spark-kick') {
          for (const f of foesHit) {
            this._saekanoMark(f, '高压感电', 2, [], u, true);
            this._michiruInterrupt(f);
          }
          // Retreat 1-2 tiles away from primary target
          const foe = foesHit[0];
          if (foe) {
            const dx = Math.sign(u.位置.列 - foe.位置.列);
            const dy = Math.sign(u.位置.行 - foe.位置.行);
            const m = this._地图();
            const occupied = q => q.列 < 1 || q.行 < 1 || q.列 > m.列 || q.行 > m.行 || this._墙?.(q) || this._场.单位.some(x => 在场(x) && x !== u && x.位置.列 === q.列 && x.位置.行 === q.行);
            for (const dist of [2, 1]) {
              const cand = { 列: u.位置.列 + dx * dist, 行: u.位置.行 + dy * dist };
              if (!occupied(cand)) {
                const from = { ...u.位置 };
                u.位置 = cand;
                this._事件({ 类型: '位移', 行动者: u.出场称呼, 起点: from, 终点: cand, 路径: [from, cand] });
                break;
              }
            }
          }
        } else if (s.id === 'skill-michiru-zigzag-bolt') {
          const res = this._michiruDashTo(u, p || u.位置, 3);
          const adjFoes = this._场.单位.filter(e => 存活(e) && e.阵营 !== u.阵营 && mdist(e, u) <= 1);
          for (const f of adjFoes) {
            this._michiruDealThunder(u, f, 1.35, 18, '折跃电弧·乱舞穿影');
          }
          if (res.passHits + adjFoes.length >= 2) {
            u.当前资源.专注值 = Math.min(this._数值(u).最大专注值, (u.当前资源.专注值 || 0) + 10);
          }
        } else if (s.id === 'skill-michiru-overdrive-flurry') {
          const main = foesHit[0];
          if (main && 存活(main) && critCount > 0) {
            const bonusRatio = Math.min(0.40, critCount * 0.10);
            this._michiruDealThunder(u, main, bonusRatio, 0, '安可乱舞·电弧追震');
          }
        } else if (s.id === 'ult-michiru-icy-tail-thunder') {
          const full = (u.saekanoMeter ?? 0) >= 6;
          for (const f of foesHit) {
            if (存活(f)) {
              this._saekanoMark(f, '高压感电', 2, [], u, true);
              this._michiruInterrupt(f);
            }
          }
          if (full) {
            this._saekanoAddMeter(u, u.saekanoRelic ? -3 : -4);
            const main = foesHit.find(f => 存活(f)) || this._场.单位.find(e => 存活(e) && e.阵营 !== u.阵营 && cheb(e.位置, p || u.位置) <= 1);
            if (main && 存活(main)) {
              this._michiruDealThunder(u, main, 1.10, 15, 'icy tail 终演·安可极雷', { forceCrit: true, extraPen: 0.35 });
            }
            u.当前行动点 = Math.min(6, (u.当前行动点 || 0) + 1);
            if (u.技能冷却) u.技能冷却['char-michiru-beat-dash'] = 0;
          }
          this._michiruGrantLoveSync(u);
        }
      }
    }

    _findFreeNear(origin) {
      const m = this._地图();
      for (let r = 1; r <= 3; r++) {
        for (let dx = -r; dx <= r; dx++) {
          for (let dy = -r; dy <= r; dy++) {
            if (Math.abs(dx) + Math.abs(dy) !== r) continue;
            const q = { 列: origin.列 + dx, 行: origin.行 + dy };
            if (q.列 < 1 || q.行 < 1 || q.列 > m.列 || q.行 > m.行) continue;
            if (this._墙?.(q)) continue;
            if (!this._pillar?.(q)&&!this._场.单位.some(x => 在场(x) && q.列>=x.位置.列&&q.行>=x.位置.行&&q.列<x.位置.列+(x.体型||1)&&q.行<x.位置.行+(x.体型||1))) return q;
          }
        }
      }
      return null;
    }
  };
}

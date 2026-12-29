export const OREGAIRU_STATUS_META = {
  '破甲': { tags: ['物防 -20%'], desc: '被平冢静重拳震裂护甲，物理防御降低 20%。' },
  '圣钟护佑': { tags: ['前排护盾'], desc: '旧教堂的守护架势展开的圣钟护佑护盾，可吸收所有类型伤害（平冢静护盾承伤同样计入炽意值）。' },
  '热拳迎击': { tags: ['减伤 20%', '近身 1 格反击'], desc: '平冢静进入热拳迎击架势：受到伤害降低 20%，受近身 1 格敌方攻击时立即以 100% 无属性物攻反击（每回合最多 2 次，可正常推进圣光冷却与触发圣光）。' },
  '嘲讽': { tags: ['强制集火平冢静'], desc: '被平冢静旧教堂架势吸引仇恨，优先攻击平冢静。' },
  '眩晕': { tags: ['无法行动'], desc: '被重磅升龙铁拳震晕，短暂丧失行动能力。' },
  '心理破绽': { tags: ['魔防 -8%/层', '受控命中 +15%'], desc: '被雪之下阳乃看穿心理停顿：每层魔法防御降低 8%（最多 2 层），且阳乃对其控制/减益命中率提高 15%。' },
  '魅惑': { tags: ['强制内讧'], desc: '心神落入阳乃绯月魔镜掌控，下回合行动被迫攻击最近己方单位。' },
  '心神动摇': { tags: ['伤害 -25%', '受远程伤 +20%'], desc: '对免疫魅惑的强敌生效的心理压制：造成伤害降低 25%，受到的远程攻击伤害提高 20%。' },
  '镜纱护盾': { tags: ['魔镜护盾'], desc: '雪之下阳乃镜影换步凝聚的绯红镜纱护盾。' },
  '镜缚': { tags: ['移动 -1 格', '受远程伤 +15%'], desc: '被绯月万华镜光束缚：移动力 -1 格，受到的远程攻击伤害提高 15%。' },
  '特等席主角': { tags: ['远程射程 +1', '暴击 +15%', '穿镜协同补射'], desc: '雪之下阳乃钦定的特等席主角：远程攻击射程 +1 格、暴击率 +15%，每回合首次远程穿镜攻击时阳乃从镜面协同补射 70% 魔攻绯月镜光。' },
  '局势失衡': { tags: ['暴击 -5%'], desc: '无护盾状态下遭近身直击引发的短暂失控焦躁：暴击率降低 5%（1 回合）。' },
  // 川崎沙希 (char-saki)
  '霜痕': { tags: ['物防 -6%/层', '满 3 层移 -1/冰易伤 +8%'], desc: '川崎沙希双刃刻下的冰霜账印（上限 3 层，2 回合）：每层物防降低 6%，满 3 层时移动力 -1 格且受到冰属性伤害提高 8%；可被「交叉清算」或必杀引爆。' },
  '冰刃破甲': { tags: ['物防 -15%'], desc: '被川崎沙希破冰突刺击裂防线，物理防御降低 15%。' },
  '寒霜护盾': { tags: ['冰霜护盾'], desc: '川崎沙希引爆霜痕或截击凝聚的寒霜护盾，持盾受击享 8% 全免伤。' },
  '密缝冰甲': { tags: ['厚重冰甲', '近身反击'], desc: '川崎沙希针脚加固缝合的密缝冰甲护盾；沙希持此甲首遭 1 格近身攻击时以 75% 物攻冰伤反击并挂 1 层霜痕。' },
  '绝对冷静': { tags: ['暴击 +15%', '冰伤 +15%'], desc: '川崎沙希稳住呼吸进入绝对冷静：暴击率 +15%、冰属性伤害 +15%，本回合下次「交叉清算」寒锋刻度消耗 -1。' },
  '极冰护幕': { tags: ['终账冰幕'], desc: '霜刃终账结算后凝聚的 80% 物攻极冰护幕（2 回合）。' },
  // 一色彩羽 (char-iroha)
  '靠谱靠山': { tags: ['双攻 +24%', '命中 +18', '暴击 +16%', '暴伤 +15%'], desc: '一色彩羽唯一绑定的王牌靠山：常驻双攻 +24%、命中 +18、暴击 +16%、暴伤 +15%；靠山攻击或承伤时为彩羽积攒甜心筹码与专注。' },
  '等价分红': { tags: ['终伤 +35%/圣物 +45%', '双穿 30%', '暴伤 +30%'], desc: '一色彩羽蝶风分红赋予的整回合爆发契约：最终伤害 +35%（圣物 +45%）、无视 30% 双防、暴击伤害 +30%。' },
  '蝶风护盾': { tags: ['蝶风护盾'], desc: '一色彩羽改约发卡赋予靠山的蝶风护盾。' },
  '被发卡了': { tags: ['易伤 +18%', '命中 -12%'], desc: '被一色彩羽微笑发卡打乱阵脚：受到伤害提高 18%、命中降低 12%。' },
  '被发卡破防': { tags: ['双防 -12%'], desc: '在靠山附近遭一色彩羽发卡追责：物理与魔法防御降低 12%。' },
  '被寄予厚望': { tags: ['双攻 +20%', '暴伤 +25%', '移动 +1'], desc: '被一色彩羽满眼期待地托付重任：双攻 +20%、暴击伤害 +25%、移动力 +1 格。' },
  '替罪背锅': { tags: ['伤害 -18%', '受靠山伤 +20%'], desc: '被一色彩羽顺手甩锅接下全部黑锅：造成伤害降低 18%，受到「靠谱靠山」的伤害提高 20%。' },
  '蝶影脱身': { tags: ['闪避 +20%', '移动 +2'], desc: '一色彩羽轻盈撤离战场：闪避率 +20%、移动力 +2 格。' },
  '节奏大乱': { tags: ['速度 -15%', '受暴 +15%'], desc: '被蝶舞群扰彻底打断节奏：速度降低 15%、被暴击率提高 15%。' },
  '拼单减伤': { tags: ['减伤 15%'], desc: '拼单补给带来的周全防护：受到伤害降低 15%。' },
  '全额记账': { tags: ['易伤 +25%', '双防 -20%'], desc: '被一色彩羽必杀全额记账清算：受到伤害提高 25%、双防降低 20%。' },
  '王牌前辈': { tags: ['双攻 +30%', '终伤 +25%~45%', '暴伤 +40%', '双穿 25%'], desc: '金蝶满席赋予靠谱靠山的最高规格全权委托：双攻 +30%、最终伤害 +25%（随消耗筹码最高 +45%）、暴击伤害 +40%、无视 25% 双防。' },
  '免控护幕': { tags: ['免控/免减益'], desc: '满筹码委托附带的 1 回合免控与免减益保护。' },
  // 比企谷小町 (char-komachi)
  '小町特供': { tags: ['小町特供'], desc: '下次技能 MP 消耗 -35%、移动力 +1 格' },
  '轻盈步伐': { tags: ['轻盈步伐'], desc: '闪避 +12%、移动力 +1 格' },
  '安全路线': { tags: ['安全路线'], desc: '移动力 +1、受范围伤 -18%、免疫减速束缚' },
  '视线晃花': { tags: ['视线晃花'], desc: '命中 -18%、暴击率 -15%' },
  '性价比拉满': { tags: ['性价比拉满'], desc: '每次暴击或治疗回复自身 +5 MP' },
  '并肩站稳': { tags: ['并肩站稳'], desc: '全伤减免 15%' },
  '满分节奏': { tags: ['满分节奏'], desc: '速度 +18%、移动 +1、技能 MP 消耗 -30%、暴击 +10%' },
  // 三浦优美子 (char-yumiko)
  '炽焰烙印': { tags: ['炽焰烙印'], desc: '每层受优美子火伤 +8%、回合末受 35% 魔攻火伤' },
  '记仇对象': { tags: ['记仇对象'], desc: '优美子护短标记：红宝裁决额外 +25% 暴击并追爆' },
  '日冕盛怒': { tags: ['日冕盛怒'], desc: '魔攻 +22%、火伤 +20%、暴击率 +15%' },
  '女王余威': { tags: ['女王余威'], desc: '火属性伤害 +20%' },
  // 雪之下雪乃 (char-yukino)
  '寒晶迟滞': { tags: ['寒晶迟滞'], desc: '移动力 -1 格、受冰属性伤害 +8%' },
  '冰封冻结': { tags: ['冰封冻结'], desc: '无法行动（首领转为速度 -30%、双防 -12%）' },
  '冰洁思路': { tags: ['冰洁思路'], desc: '冰属性伤害 +18%、暴击率 +12%' },
  '寒核侵蚀': { tags: ['寒核侵蚀'], desc: '受冰属性伤害 +20%、双防 -15%' },
  // 海老名姬菜 (char-hina-ebina)
  '默契合拍': { tags: ['默契合拍'], desc: '双攻 +14%、暴击率 +10%' },
  '旁注弱点': { tags: ['旁注弱点'], desc: '全伤易伤 +12%–15%、双防 -10%' },
  '破绽大开': { tags: ['破绽大开'], desc: '全伤易伤 +20%、受暴伤 +20%' },
  '终章注脚': { tags: ['终章注脚'], desc: '全伤易伤 +25%、双防 -18%' },
  '节奏顺畅': { tags: ['节奏顺畅'], desc: '速度 +15%、受范围伤 -15%' },
  '双星高光': { tags: ['双星高光'], desc: '双攻 +22%、终伤 +18%、暴伤 +25%' },
  // 由比滨结衣 (char-yui)
  '被惦记着': { tags: ['减伤 10%', '异常抗 +20%'], desc: '由比滨结衣主动治疗或护盾带来的温暖牵挂：全伤害减免 10%、异常状态抵抗 +20%。' },
  '向日葵花冠': { tags: ['双防 +18%', '减伤 15%', '双攻 +10%'], desc: '由比滨结衣亲手戴上的暖阳花冠：双防 +18%、全伤害减免 15%、双攻 +10%。' },
  '暖烘烘': { tags: ['回合初回血 +6MP'], desc: '分享焦边小麦饼干后的暖意：每回合初回复 45% 结衣魔攻生命与 6 点 MP。' },
  '暖光目眩': { tags: ['伤害 -15%', '命中 -12%'], desc: '被由比滨结衣驱邪光箭晃花视线：造成伤害降低 15%、命中降低 12%。' },
  '温柔圆场': { tags: ['减伤 15%', '异常抗 +30%'], desc: '由比滨结衣温柔圆场安抚全队：全伤害减免 15%、异常状态抵抗 +30%。' },
  '绝不松手': { tags: ['单次承伤上限 35% HP'], desc: '由比滨结衣紧握双手的紧急输血誓约：单次受到的任何伤害最高不超过自身最大生命的 35%。' },
  '一起回家': { tags: ['减伤 20%', '双防 +20%', '回合初回 10% HP'], desc: '向日葵满开的归途誓言：全伤害减免 20%、双防 +20%、回合初自动回复 10% 最大生命。' },
  '暖阳薄盾': { tags: ['溢疗护盾'], desc: '由比滨结衣溢疗转化的温暖光盾。' },
  '急救护盾': { tags: ['锁血护盾'], desc: '绝不放手·暖光锁血触发时生成的紧急保护光盾。' },
  '满开光盾': { tags: ['满开溢疗盾'], desc: '向日葵满开溢疗 100% 转化的全队光盾。' }
};

const SHIZUKA = 'char-shizuka';
const HARUNO = 'char-haruno';
const SAKI = 'char-saki';
const IROHA = 'char-iroha';
const YUI = 'char-yui';
const YUKINO = 'char-yukino';
const KOMACHI = 'char-komachi';
const YUMIKO = 'char-yumiko';
const EBINA = 'char-hina-ebina';
const SEIKA = 'char-seika';
const PASAN = 'char-pa-san';
const KIKURI = 'char-kikuri';
const MIYAKO = 'char-oshi-miyako';
const HITORI = 'char-hitori';
const IKUYO = 'char-ikuyo';
const NIJIKA = 'char-nijika';
const OREGAIRU_IDS = new Set([SHIZUKA, HARUNO, SAKI, IROHA, YUI, KOMACHI, YUMIKO, YUKINO, EBINA]);

const posOf = p => p?.位置 ?? (p?.col != null ? { 列: p.col, 行: p.row } : p);
const mdist = (a, b) => { const pa = posOf(a), pb = posOf(b); return (pa && pb) ? Math.abs(pa.列 - pb.列) + Math.abs(pa.行 - pb.行) : 99; };
const cheb = (a, b) => { const pa = posOf(a), pb = posOf(b); return (pa && pb) ? Math.max(Math.abs(pa.列 - pb.列), Math.abs(pa.行 - pb.行)) : 99; };
const hasStatus = (u, name) => !!(u?.状态?.some(s => s.名称 === name && s.生效));
const isOregairu = u => OREGAIRU_IDS.has(u?.档案ID);
const inBounds = p => !!(p && p.列 >= 1 && p.列 <= 8 && p.行 >= 1 && p.行 <= 8);

function segmentPassesTile(from, to, tile) {
  const a = posOf(from), b = posOf(to), p = posOf(tile);
  if (!a || !b || !p) return false;
  const dx = b.列 - a.列, dy = b.行 - a.行;
  const len2 = dx * dx + dy * dy;
  if (len2 <= 0) return false;
  const t = Math.max(0, Math.min(1, ((p.列 - a.列) * dx + (p.行 - a.行) * dy) / len2));
  const px = a.列 + t * dx, py = a.行 + t * dy;
  const dist = Math.hypot(p.列 - px, p.行 - py);
  return dist <= 0.58;
}

export function oregairuRules({ 规范状态, 要求, 存活, 在场, 占有, 单位距, 界内, 复制 }) {
  return class OregairuRules {
    _oregairuMark(u, 名称, 持续回合 = 1, 效果 = [], source = u, negative = false, extra = {}) {
      if (negative && hasStatus(u, '免控护幕')) return null;
      const s = 规范状态({
        名称,
        持续回合: 持续回合 || null,
        效果,
        ...(持续回合 ? {} : { 结束条件: [{ 事件: '战斗结束' }] }),
        计时节点: 持续回合 ? '自身回合结束' : '无',
        重复施加: extra.stack ? '叠加' : '覆盖',
        负面: negative
      });
      const meta = OREGAIRU_STATUS_META[名称];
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

    _oregairuShield(u, target, amount, name, turns = 2) {
      const v = Math.max(1, Math.round(amount));
      target._护盾 = (target._护盾 || []).filter(s => s.oregairuKey !== name);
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
        oregairuKey: name
      });
      this._事件({ 类型: '获得护盾', 行动者: u.出场称呼, 目标: target.出场称呼, 护盾: v, 来源: name });
    }

    _oregairuFocus(u, delta) {
      if (!u || !存活(u) || !delta) return;
      const cap = this._数值(u).最大专注值 || 100;
      u.当前资源.专注值 = Math.max(0, Math.min(cap, (u.当前资源.专注值 || 0) + Math.round(delta)));
    }

    _oregairuMp(u, delta) {
      if (!u || !存活(u) || !delta) return;
      const cap = this._数值(u).最大魔力 || 0;
      if (cap <= 0) return;
      u.当前资源.魔力 = Math.max(0, Math.min(cap, (u.当前资源.魔力 || 0) + Math.round(delta)));
    }

    _oregairuHeal(actor, target, amount, source = '治疗') {
      if (!target || !存活(target) || amount <= 0) return { actual: 0, overheal: 0 };
      const maxHp = this._数值(target).最大生命 || 100;
      const cur = target.当前资源.生命 || 0;
      const want = Math.round(amount);
      const actual = Math.max(0, Math.min(want, maxHp - cur));
      const overheal = Math.max(0, want - actual);
      if (actual > 0) {
        target.当前资源.生命 = cur + actual;
        this._事件({ 类型: '治疗', 行动者: actor?.出场称呼 || target.出场称呼, 目标: target.出场称呼, 数值: actual, 回复量: actual, 来源: source });
      }
      return { actual, overheal };
    }

    _oregairuCleanse(target, count = 1) {
      if (!target || !存活(target) || count <= 0) return 0;
      const negs = (target.状态 || []).filter(st => st.生效 && st.负面 && st.名称 !== '濒死');
      let removed = 0;
      for (const st of negs) {
        if (removed >= count) break;
        if (typeof this._解除 === 'function') this._解除(target, st);
        else st.生效 = false;
        removed += 1;
      }
      return removed;
    }

    _oregairuStagger(target, amount, actor) {
      if (!target || !存活(target) || amount <= 0) return;
      const cap = target.失衡上限 || 100;
      target.失衡值 = Math.min(cap, (target.失衡值 || 0) + Math.round(amount));
    }

    _oregairuAlly(u, id) {
      return this._场?.单位?.find(v => v.档案ID === id && v.阵营 === u.阵营 && 存活(v) && 在场(v)) || null;
    }

    _oregairuIsOccupied(pos) {
      return !!(this._场?.单位 || []).some(x => 在场(x) && 存活(x) && x.位置?.列 === pos.列 && x.位置?.行 === pos.行);
    }

    _oregairuFindAdjacentFree(center, preferNear = null) {
      const cands = [];
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const p = { 列: center.列 + dx, 行: center.行 + dy };
        if (inBounds(p) && !this._oregairuIsOccupied(p) && !this._墙?.(p)) cands.push(p);
      }
      if (!cands.length) return null;
      if (preferNear) cands.sort((a, b) => mdist(a, preferNear) - mdist(b, preferNear));
      return cands[0];
    }

    _oregairuGear(u, flags, rel) {
      if (!isOregairu(u)) return;
      const bag = flags?.[u.档案ID] || flags || u.characterArtifactUnlocks || {};
      const map = {
        [SHIZUKA]: ['artifact-shizuka-relic-gauntlet', 'artifact-shizuka-love-coffee'],
        [HARUNO]: ['artifact-haruno-relic-mirror', 'artifact-haruno-love-earring'],
        [SAKI]: ['artifact-saki-relic-blades', 'artifact-saki-love-strap'],
        [IROHA]: ['artifact-iroha-relic-fan', 'artifact-iroha-love-hairpin'],
        [YUI]: ['artifact-yui-relic-staff', 'artifact-yui-love-ribbon'],
        [KOMACHI]: ['artifact-komachi-relic-pendant', 'artifact-komachi-love-cocoa'],
        [YUMIKO]: ['artifact-yumiko-relic-scepter', 'artifact-yumiko-love-earring'],
        [YUKINO]: ['artifact-yukino-relic-prism', 'artifact-yukino-love-bookmark'],
        [EBINA]: ['artifact-ebina-relic-quill', 'artifact-ebina-love-clasp']
      };
      const [relicId, loveId] = map[u.档案ID];
      u.oregairuRelic = !!bag[relicId];
      u.oregairuLove = !!bag[loveId] && (!rel || rel.status === 'lover' || rel.relationship_stage === 'lover' || rel.lover === true || rel.confirmed === true || Object.keys(rel).length === 0);
      if (u.oregairuRelic && (!this._场?.技能序号) && (this._场?.轮次 ?? 1) === 1) {
        if (u.档案ID === HARUNO && u.harunoMeter != null) u.harunoMeter = Math.max(u.harunoMeter, 2);
        if (u.档案ID === SAKI && u.sakiMeter != null) u.sakiMeter = Math.max(u.sakiMeter, 2);
        if (u.档案ID === IROHA && u.irohaMeter != null) u.irohaMeter = Math.max(u.irohaMeter, 2);
        if (u.档案ID === YUI && u.yuiPetals != null) u.yuiPetals = Math.max(u.yuiPetals, 3);
        if (u.档案ID === KOMACHI && u.komachiScore != null) u.komachiScore = Math.max(u.komachiScore, 3);
        if (u.档案ID === YUMIKO && u.yumikoRuby != null) u.yumikoRuby = Math.max(u.yumikoRuby, 2);
      }
    }

    _oregairuInit(u) {
      if (!isOregairu(u)) return;
      if (u.oregairuRelic === undefined) {
        this._oregairuGear(u, u.characterArtifactUnlocks || this._场?.variables?.character_artifact_unlocks, this._场?.variables?.relationship_records?.[u.档案ID]);
      }
      if (u.档案ID === SHIZUKA) {
        u.shizukaLightCd = 2;
        u.shizukaLightCap = 4;
        u.shizukaGrit = 0;
        u.shizukaNoHitTurns = 0;
        u.shizukaHitsThisTurn = 0;
        u.shizukaCountersThisTurn = 0;
        u.shizukaRelicUsedTurn = -1;
        u.shizukaBondSeikaTurn = -1;
        u.shizukaBondPasanTurn = -1;
        u.shizukaBondMiyakoTurn = -1;
      }
      if (u.档案ID === HARUNO) {
        u.harunoMeter = u.oregairuRelic ? 2 : 0;
        u.harunoMeterCap = 4;
        u.harunoUltBoostTurns = 0;
        u.harunoNextCritBoost = 0;
        u.harunoAllyCharges = {};
        u.harunoAssistUsed = {};
        u.harunoBondShizukaTurn = -1;
        u.harunoBondYukinoTurn = -1;
        u.harunoLoveRound = -1;
        this._場HarunoMirrorsEnsure();
        const myMirrors = this._场.harunoMirrors.filter(m => m.owner === u.出场称呼);
        if (!myMirrors.length && u.位置) {
          const enemies = (this._场.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v));
          let dx = 1, dy = 0;
          if (enemies.length) {
            const nearest = enemies.reduce((a, b) => mdist(u, a) <= mdist(u, b) ? a : b);
            const rx = nearest.位置.列 - u.位置.列, ry = nearest.位置.行 - u.位置.行;
            if (Math.abs(rx) >= Math.abs(ry)) { dx = rx >= 0 ? 1 : -1; dy = 0; }
            else { dx = 0; dy = ry >= 0 ? 1 : -1; }
          }
          const pos = { 列: u.位置.列 + dx, 行: u.位置.行 + dy };
          if (inBounds(pos)) {
            this._harunoPlaceMirrorAt(u, pos, 3, true);
          }
        }
      }
      if (u.档案ID === SAKI) {
        u.sakiMeter = u.oregairuRelic ? 2 : 1;
        u.sakiMeterCap = 4;
        u.sakiBasicUsedTurn = -1;
        u.sakiShieldGainRound = -1;
        u.sakiMpRefundTurn = -1;
        u.sakiKillApTurn = -1;
        u.sakiDiscountCrossTurn = -1;
        u.sakiCounterUsedTurn = -1;
        u.sakiDebtors = {};
        u.sakiDebtorsRound = -1;
        u.sakiBondShizukaRound = -1;
        u.sakiLoveRound = -1;
      }
      if (u.档案ID === IROHA) {
        u.irohaMeter = u.oregairuRelic ? 2 : 1;
        u.irohaMeterCap = 4;
        u.irohaSenpai = null;
        u.irohaSenpaiChargesRound = -1;
        u.irohaSenpaiChargesCount = 0;
        u.irohaBasicUsedTurn = -1;
        u.irohaUnactedHitTurn = -1;
        u.irohaTempApRound = {};
        u.irohaLoveRound = -1;
        u.irohaBondShizukaRound = -1;
        u.irohaRenegCritTurn = -1;
      }
      if (u.档案ID === KOMACHI && (u.komachiScore || 0) > 0) {
        const allies = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && 存活(v) && 在场(v) && 单位距(u, v) <= 3);
        const mpGain = (u.komachiScore || 0) * 2;
        for (const a of allies) this._oregairuMp(a, mpGain);
      }
      if (u.档案ID === YUMIKO) {
        const sigils = this._yumikoSigilsEnsure().filter(s => s.owner === u.出场称呼);
        for (const s of sigils) {
          this._yumikoDetonateSigil(u, s, false);
        }
        const rains = this._yumikoRainsEnsure().filter(r => r.owner === u.出场称呼 && r.turns > 0);
        for (const r of rains) {
          const mag = this._数值(u).魔攻 || 100;
          const enemies = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) &&
            Math.max(Math.abs(v.位置.列 - r.列), Math.abs(v.位置.行 - r.行)) <= 1);
          for (const e of enemies) {
            this._造成直伤(u, e, Math.round(mag * 1.45), '魔法', '火', '烈焰天雨', { skipOregairuTrigger: true });
            this._oregairuStagger(e, 10, u);
            this._yumikoApplyBrand(u, e, 1);
          }
          r.turns -= 1;
        }
        this._场.yumikoRains = this._yumikoRainsEnsure().filter(r => r.turns > 0);
      }
      if (u.档案ID === YUKINO) {
        const husks = this._yukinoHusksEnsure().filter(h => h.owner === u.出场称呼);
        for (const h of husks) {
          const enemies = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v));
          if (enemies.length) {
            enemies.sort((a, b) => Math.hypot(a.位置.列 - h.列, a.位置.行 - h.行) - Math.hypot(b.位置.列 - h.列, b.位置.行 - h.行));
            const target = enemies[0];
            const stepMax = h.nuke ? 3 : 2;
            const dCol = target.位置.列 - h.列, dRow = target.位置.行 - h.行;
            const dist = Math.abs(dCol) + Math.abs(dRow);
            if (dist > 0) {
              const step = Math.min(stepMax, dist);
              h.列 += Math.round((dCol / dist) * step);
              h.行 += Math.round((dRow / dist) * step);
            }
          }
          const mult = h.nuke ? 3.20 * (h.nukeBoost ? 1.25 : 1) : (u.oregairuRelic ? 1.70 : 1.40);
          const bonus = h.nuke ? Math.min(Math.round((this._数值(u).魔攻 || 100) * 2.0), Math.round((h.maxHpRef || 0) * 0.25)) : 0;
          this._yukinoDetonateNode(u, h, mult, h.nuke ? 28 : 14, h.nuke ? '移动核弹·绝零冰核' : '霜塑冰骸自爆', bonus);
        }
        this._场.yukinoHusks = this._yukinoHusksEnsure().filter(h => h.owner !== u.出场称呼);
        this._yukinoCrystalsEnsure().forEach(c => { if (c.owner === u.出场称呼) c.turns -= 1; });
        this._场.yukinoCrystals = this._yukinoCrystalsEnsure().filter(c => c.turns > 0);
      }
      if (u.档案ID === YUI) {
        u.yuiPetals = u.oregairuRelic ? 3 : 2;
        u.yuiPetalsCap = 4;
        u.yuiBasicUsedTurn = -1;
        u.yuiLowHpGainRound = -1;
        u.yuiLowHpGainCount = 0;
        u.yuiSaveUsedRound = -1;
        u.yuiTargetSaveCd = {};
        u.yuiLoveRound = -1;
        u.yuiBondShizukaRound = -1;
        u.yuiBondBocchiRound = -1;
        this._yuiFieldsEnsure();
      }
      if (u.档案ID === KOMACHI) {
        u.komachiScore = u.oregairuRelic ? 3 : 2;
        u.komachiScoreCap = 5;
        u.komachiBasicUsedTurn = -1;
        u.komachiAllyGainRound = -1;
        u.komachiAllyGainCount = 0;
        u.komachiLastTarget = null;
      }
      if (u.档案ID === YUMIKO) {
        u.yumikoRuby = u.oregairuRelic ? 2 : 1;
        u.yumikoRubyCap = 4;
        u.yumikoBasicUsedTurn = -1;
        u.yumikoVendettaRound = -1;
        u.yumikoVendettaCount = 0;
        u.yumikoDetonateGainTurn = -1;
        u.yumikoKillApTurn = -1;
        this._yumikoSigilsEnsure();
        this._yumikoRainsEnsure();
      }
      if (u.档案ID === YUKINO) {
        u.yukinoBasicUsedTurn = -1;
        u.yukinoHuskRound = -1;
        u.yukinoHuskCount = 0;
        u.yukinoMirrorGainTurn = -1;
        u.yukinoFreezeCd = {};
        this._yukinoCrystalsEnsure();
        this._yukinoHusksEnsure();
      }
      if (u.档案ID === EBINA) {
        u.ebinaBasicUsedTurn = -1;
        u.ebinaPair = [];
        u.ebinaPairHitsRound = -1;
        u.ebinaPairHits = {};
        u.ebinaObsGainRound = -1;
        u.ebinaObsGainCount = 0;
        u.ebinaNextVuln = false;
        u.ebinaPlotTwistTurn = -1;
        const allies = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && v !== u && 存活(v) && 在场(v));
        allies.sort((a, b) => Math.max(this._数值(b).物攻 || 0, this._数值(b).魔攻 || 0) - Math.max(this._数值(a).物攻 || 0, this._数值(a).魔攻 || 0));
        u.ebinaPair = allies.slice(0, 2).map(a => a.出场称呼);
      }
    }

    _oregairuClear(u) {
      if (!u) return;
      if (u.档案ID === HARUNO && this._场?.harunoMirrors) {
        this._场.harunoMirrors = this._场.harunoMirrors.filter(m => m.owner !== u.出场称呼);
        u.harunoMeter = 0;
      }
      if (u.档案ID === SHIZUKA) {
        u.shizukaGrit = 0;
      }
      if (u.档案ID === SAKI) {
        u.sakiMeter = 0;
      }
      if (u.档案ID === IROHA) {
        if (u.irohaSenpai) {
          const senpai = this._场?.单位?.find(v => v.出场称呼 === u.irohaSenpai);
          if (senpai) {
            const st = senpai.状态?.find(x => x.名称 === '靠谱靠山' && x.生效);
            if (st) st.生效 = false;
          }
        }
        u.irohaMeter = 0;
        u.irohaSenpai = null;
      }
      if (u.档案ID === YUI) {
        if (this._场?.yuiFields) {
          this._场.yuiFields = this._场.yuiFields.filter(f => f.owner !== u.出场称呼);
        }
        u.yuiPetals = 0;
      }
      if (u.档案ID === KOMACHI) {
        u.komachiScore = 0;
      }
      if (u.档案ID === YUMIKO) {
        if (this._场?.yumikoSigils) this._场.yumikoSigils = this._场.yumikoSigils.filter(s => s.owner !== u.出场称呼);
        if (this._场?.yumikoRains) this._场.yumikoRains = this._场.yumikoRains.filter(r => r.owner !== u.出场称呼);
        u.yumikoRuby = 0;
      }
      if (u.档案ID === YUKINO) {
        if (this._场?.yukinoCrystals) this._场.yukinoCrystals = this._场.yukinoCrystals.filter(c => c.owner !== u.出场称呼);
        if (this._场?.yukinoHusks) this._场.yukinoHusks = this._场.yukinoHusks.filter(h => h.owner !== u.出场称呼);
        if (this._场?.harunoMirrors) {
          for (const m of this._场.harunoMirrors) {
            if (m.frostedBy === u.出场称呼) { m.frostedTurns = 0; m.frostedBy = null; }
          }
        }
      }
      if (u.档案ID === EBINA) {
        u.ebinaPair = [];
      }
    }

    _場HarunoMirrorsEnsure() {
      if (!this._场) return [];
      if (!Array.isArray(this._场.harunoMirrors)) this._场.harunoMirrors = [];
      return this._场.harunoMirrors;
    }

    _造成直伤(attacker, target, rawAmt, dmgType = '魔法', elem = '火', label = '追加伤害', extra = {}) {
      if (!attacker || !target || !存活(target) || rawAmt <= 0) return 0;
      const stats = this._数值(attacker);
      const base = Math.max(1, dmgType === '魔法' ? (stats.魔攻 || 100) : (stats.攻击 || 100));
      const power = Math.max(0.1, rawAmt / base);
      const before = target.当前资源?.生命 ?? 0;
      this._伤害({
        类型: '造成伤害',
        伤害类型: dmgType,
        数值来源: dmgType === '魔法' ? '魔攻' : '攻击',
        威力: power,
        元素: elem,
        段数: 1,
        可暴击: true
      }, attacker, target, {
        技能: { id: label, 名称: label, 元素: elem },
        攻击者: attacker,
        目标: [target],
        来源类别: '追击',
        ...extra
      });
      return Math.max(0, before - (target.当前资源?.生命 ?? 0));
    }

    _yumikoSigilsEnsure() {
      if (!this._场) return [];
      if (!Array.isArray(this._场.yumikoSigils)) this._场.yumikoSigils = [];
      return this._场.yumikoSigils;
    }

    _yumikoRainsEnsure() {
      if (!this._场) return [];
      if (!Array.isArray(this._场.yumikoRains)) this._场.yumikoRains = [];
      return this._场.yumikoRains;
    }

    _yukinoCrystalsEnsure() {
      if (!this._场) return [];
      if (!Array.isArray(this._场.yukinoCrystals)) this._场.yukinoCrystals = [];
      return this._场.yukinoCrystals;
    }

    _yukinoHusksEnsure() {
      if (!this._场) return [];
      if (!Array.isArray(this._场.yukinoHusks)) this._场.yukinoHusks = [];
      return this._场.yukinoHusks;
    }

    _komachiAddScore(u, delta) {
      if (!u || u.档案ID !== KOMACHI) return;
      const cap = u.komachiScoreCap || 5;
      u.komachiScore = Math.max(0, Math.min(cap, (u.komachiScore || 0) + delta));
    }

    _yumikoAddRuby(u, delta) {
      if (!u || u.档案ID !== YUMIKO) return;
      const cap = u.yumikoRubyCap || 4;
      u.yumikoRuby = Math.max(0, Math.min(cap, (u.yumikoRuby || 0) + delta));
    }

    _yumikoApplyBrand(yumiko, target, add = 1) {
      if (!yumiko || !target || !存活(target)) return;
      const cur = (target.状态 || []).find(s => s.名称 === '炽焰烙印');
      const next = Math.min(3, (cur?.层数 || 0) + add);
      this._oregairuMark(target, '炽焰烙印', 2, [], yumiko, true, { 层数: next });
    }

    _yumikoPlaceSigil(yumiko, pos) {
      if (!yumiko || !pos) return;
      const sigils = this._yumikoSigilsEnsure();
      const cap = yumiko.oregairuRelic ? 3 : 2;
      const same = sigils.find(s => s.owner === yumiko.出场称呼 && s.列 === pos.列 && s.行 === pos.行);
      if (same) { same.turns = 2; return same; }
      const own = sigils.filter(s => s.owner === yumiko.出场称呼);
      if (own.length >= cap) {
        const oldest = own[0];
        this._场.yumikoSigils = sigils.filter(s => s !== oldest);
      }
      const entry = { owner: yumiko.出场称呼, 列: pos.列, 行: pos.行, turns: 1, mag: this._数值(yumiko).魔攻 || 100 };
      this._场.yumikoSigils.push(entry);
      return entry;
    }

    _yumikoDetonateSigil(yumiko, sigil, boosted = false) {
      if (!yumiko || !sigil) return 0;
      let total = 0;
      const enemies = (this._场?.单位 || []).filter(v => v.阵营 !== yumiko.阵营 && 存活(v) && 在场(v) &&
        Math.max(Math.abs(v.位置.列 - sigil.列), Math.abs(v.位置.行 - sigil.行)) <= 1);
      const mag = this._数值(yumiko).魔攻 || sigil.mag || 100;
      for (const e of enemies) {
        const vendetta = hasStatus(e, '记仇对象');
        const mult = boosted ? (vendetta ? 3.10 : 2.60) : (vendetta ? 2.80 : 2.35);
        const raw = Math.round(mag * mult);
        const dmg = this._造成直伤(yumiko, e, raw, '魔法', '火', boosted ? '天坠引爆焦印' : '日冕焦印爆发', { skipOregairuTrigger: true });
        total += dmg || 0;
        this._oregairuStagger(e, boosted ? 12 : 18, yumiko);
        this._yumikoApplyBrand(yumiko, e, 1);
      }
      this._场.yumikoSigils = this._yumikoSigilsEnsure().filter(s => s !== sigil);
      this._事件({ 类型: '引爆日冕焦印', 行动者: yumiko.出场称呼, 位置: { 列: sigil.列, 行: sigil.行 }, 伤害: total, 提前: boosted });
      return total;
    }

    _yukinoPlaceCrystal(yukino, pos) {
      if (!yukino||!pos||pos.列<1||pos.行<1||pos.列>this._地图().列||pos.行>this._地图().行)return null;
      const list = this._yukinoCrystalsEnsure();
      const cap = yukino.oregairuRelic ? 4 : 3;
      const same = list.find(c => c.owner === yukino.出场称呼 && c.列 === pos.列 && c.行 === pos.行);
      if (same) { same.turns = 3; return same; }
      const own = list.filter(c => c.owner === yukino.出场称呼);
      if (own.length >= cap) {
        const oldest = own[0];
        this._场.yukinoCrystals = list.filter(c => c !== oldest);
      }
      const c = { owner: yukino.出场称呼, 列: pos.列, 行: pos.行, turns: 3 };
      this._场.yukinoCrystals.push(c);
      return c;
    }

    _yukinoApplyChill(yukino, target, forceFreeze = false) {
      if (!yukino || !target || !存活(target)) return;
      const hadChill = hasStatus(target, '寒晶迟滞');
      const hadHaruno = ['心理破绽', '镜缚', '心神动摇'].some(n => hasStatus(target, n));
      this._oregairuMark(target, '寒晶迟滞', 2, [], yukino, true);
      if (forceFreeze || hadChill || hadHaruno) {
        const round = this._场?.轮次 || 1;
        yukino.yukinoFreezeCd = yukino.yukinoFreezeCd || {};
        if ((yukino.yukinoFreezeCd[target.出场称呼] || 0) <= round) {
          yukino.yukinoFreezeCd[target.出场称呼] = round + 2;
          this._oregairuMark(target, '冰封冻结', 1, [], yukino, true);
        }
      }
    }

    _yukinoSpawnHusk(yukino, pos) {
      if (!yukino || !pos || !存活(yukino)) return null;
      const round = this._场?.轮次 || 1;
      if (yukino.yukinoHuskRound !== round) { yukino.yukinoHuskRound = round; yukino.yukinoHuskCount = 0; }
      if ((yukino.yukinoHuskCount || 0) >= 2) return null;
      yukino.yukinoHuskCount = (yukino.yukinoHuskCount || 0) + 1;
      const husk = { owner: yukino.出场称呼, 列: pos.列, 行: pos.行, turns: 1, nuke: false, maxHpRef: 0 };
      this._yukinoHusksEnsure().push(husk);
      this._事件({ 类型: '凝结霜塑冰骸', 行动者: yukino.出场称呼, 位置: { 列: pos.列, 行: pos.行 } });
      return husk;
    }

    _yukinoDetonateNode(yukino, pos, mult, stagger = 10, label = '六花冰晶爆裂', bonusFlat = 0) {
      const mag = this._数值(yukino).魔攻 || 100;
      const radius = label.includes('核弹') ? 2 : 1;
      const enemies = (this._场?.单位 || []).filter(v => v.阵营 !== yukino.阵营 && 存活(v) && 在场(v) &&
        Math.max(Math.abs(v.位置.列 - pos.列), Math.abs(v.位置.行 - pos.行)) <= radius);
      for (const e of enemies) {
        const raw = Math.round(mag * mult + bonusFlat);
        this._造成直伤(yukino, e, raw, '魔法', '冰', label, { skipOregairuTrigger: true });
        this._oregairuStagger(e, stagger, yukino);
        this._yukinoApplyChill(yukino, e, label.includes('核弹'));
      }
    }

    _yukinoMirrorEcho(yukino, target, skill, mult, radius = 1) {
      if (!yukino || !target?.位置) return [];
      const mirrors = (this._场?.harunoMirrors || []).filter(m => m.turns > 0 && segmentPassesTile(yukino.位置, target.位置, m));
      const echoMult=skill?.id==='ult-yukino-mirror-winter'?.85:mult*(yukino.oregairuRelic?.85:.70);
      const round = this._场?.轮次 || 1;
      for (const m of mirrors) {
        m.frostedTurns = 2;
        m.frostedBy = yukino.出场称呼;
        const enemies = (this._场?.单位 || []).filter(v => v.阵营 !== yukino.阵营 && 存活(v) && 在场(v) &&
          Math.max(Math.abs(v.位置.列 - m.列), Math.abs(v.位置.行 - m.行)) <= radius);
        for (const e of enemies) {
          const raw = Math.round((this._数值(yukino).魔攻 || 100) * echoMult);
          this._造成直伤(yukino, e, raw, '魔法', '冰', '绯月镀霜·镜面复刻', { skipOregairuTrigger: true });
          this._yukinoApplyChill(yukino, e, false);
        }
        const haruno = (this._场?.单位 || []).find(a => a.出场称呼 === m.owner && 存活(a));
        if (haruno && yukino.yukinoMirrorGainTurn !== round) {
          yukino.yukinoMirrorGainTurn = round;
          this._harunoAddMeter(haruno, 1);
          this._oregairuFocus(yukino, 5);
        }
        this._事件({ 类型: '镜面复刻爆炸', 行动者: yukino.出场称呼, 位置: { 列: m.列, 行: m.行 } });
      }
      return mirrors;
    }

    _yuiFieldsEnsure() {
      if (!this._场) return [];
      if (!Array.isArray(this._场.yuiFields)) this._场.yuiFields = [];
      return this._场.yuiFields;
    }

    _yuiFieldAt(u) {
      if (!u?.位置) return null;
      const list = this._yuiFieldsEnsure();
      return list.find(f => f.turns > 0 && cheb(u.位置, f) <= 1) || null;
    }

    _harunoActiveMirrors(u) {
      const list = this._場HarunoMirrorsEnsure();
      return list.filter(m => m.owner === u.出场称呼 && m.turns > 0);
    }

    _harunoPlaceMirrorAt(u, pos, turns = 3, silent = false) {
      const list = this._場HarunoMirrorsEnsure();
      const mine = list.filter(m => m.owner === u.出场称呼);
      const sameIdx = list.findIndex(m => m.owner === u.出场称呼 && m.列 === pos.列 && m.行 === pos.行);
      if (sameIdx >= 0) {
        list[sameIdx].turns = Math.max(list[sameIdx].turns, turns);
        return list[sameIdx];
      }
      if (mine.length >= 2) {
        const oldest = mine[0];
        const idx = list.indexOf(oldest);
        if (idx >= 0) list.splice(idx, 1);
      }
      const m = {
        id: `mirror-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        owner: u.出场称呼,
        ownerId: u.档案ID,
        阵营: u.阵营,
        列: pos.列,
        行: pos.行,
        turns
      };
      list.push(m);
      if (!silent) {
        this._事件({ 类型: '立镜', 行动者: u.出场称呼, 位置: { 列: pos.列, 行: pos.行 }, 持续回合: turns });
      }
      return m;
    }

    _harunoAddMeter(u, delta) {
      if (!u || u.档案ID !== HARUNO || !存活(u)) return;
      u.harunoMeter = Math.max(0, Math.min(4, (u.harunoMeter ?? 0) + delta));
    }

    _sakiAddMeter(u, delta) {
      if (!u || u.档案ID !== SAKI || !存活(u)) return;
      u.sakiMeter = Math.max(0, Math.min(4, (u.sakiMeter ?? 0) + delta));
    }

    _sakiApplyFrost(saki, target, add = 1) {
      if (!target || !存活(target) || add <= 0) return 0;
      const cur = Math.min(3, (target.sakiFrostStacks || 0) + add);
      target.sakiFrostStacks = cur;
      this._oregairuMark(target, '霜痕', 2, [
        { 类型: '属性修正', 属性: '防御', 计算方式: '增加比例', 叠加类别: '独立增益', 数值: -0.06 * cur }
      ], saki, true);
      return cur;
    }

    _sakiDetonateFrost(saki, target) {
      if (!target || !存活(target)) return 0;
      const stacks = Math.max(0, Math.min(3, target.sakiFrostStacks || 0));
      if (!stacks) return 0;
      target.sakiFrostStacks = 0;
      const st = target.状态?.find(x => x.名称 === '霜痕' && x.生效);
      if (st) {
        if (typeof this._解除 === 'function') this._解除(target, st);
        else st.生效 = false;
      }
      return stacks;
    }

    _irohaAddMeter(u, delta) {
      if (!u || u.档案ID !== IROHA || !存活(u)) return;
      u.irohaMeter = Math.max(0, Math.min(4, (u.irohaMeter ?? 0) + delta));
    }

    _irohaGetSenpai(iroha) {
      if (!iroha?.irohaSenpai) return null;
      return this._场?.单位?.find(v => v.出场称呼 === iroha.irohaSenpai && v.阵营 === iroha.阵营 && 存活(v) && 在场(v)) || null;
    }

    _irohaSetSenpai(iroha, ally) {
      if (!iroha || !ally || ally.出场称呼 === iroha.出场称呼 || ally.阵营 !== iroha.阵营 || !存活(ally)) return;
      if (iroha.irohaSenpai && iroha.irohaSenpai !== ally.出场称呼) {
        const prev = this._场?.单位?.find(v => v.出场称呼 === iroha.irohaSenpai);
        if (prev) {
          const st = prev.状态?.find(x => x.名称 === '靠谱靠山' && x.生效);
          if (st) {
            if (typeof this._解除 === 'function') this._解除(prev, st);
            else st.生效 = false;
          }
        }
      }
      iroha.irohaSenpai = ally.出场称呼;
      this._oregairuMark(ally, '靠谱靠山', 0, [], iroha, false);
    }

    _irohaSenpaiCharge(iroha, round) {
      if (!iroha || !存活(iroha)) return;
      if (iroha.irohaSenpaiChargesRound !== round) {
        iroha.irohaSenpaiChargesRound = round;
        iroha.irohaSenpaiChargesCount = 0;
      }
      if (iroha.irohaSenpaiChargesCount < 2) {
        iroha.irohaSenpaiChargesCount += 1;
        this._irohaAddMeter(iroha, 1);
        this._oregairuFocus(iroha, 5);
      }
    }

    _yuiAddPetals(u, delta) {
      if (!u || u.档案ID !== YUI || !存活(u)) return;
      u.yuiPetals = Math.max(0, Math.min(4, (u.yuiPetals ?? 0) + delta));
    }

    _yuiHealUnit(yui, target, magMult, source = '暖阳治疗', overhealRatio = 0.50, shieldName = '暖阳薄盾', grantCared = true) {
      if (!yui || !target || !存活(target)) return { actual: 0, overheal: 0 };
      const yStats = this._数值(yui);
      const tStats = this._数值(target);
      const hpRatio = (target.当前资源?.生命 ?? tStats.最大生命) / Math.max(1, tStats.最大生命);
      const isolated = !(this._场?.单位 || []).some(v => v !== target && v.阵营 === target.阵营 && 存活(v) && 在场(v) && mdist(v, target) <= 1);
      let bonus = 1.12; // 02 Passive: +12% heal/shield
      if (hpRatio < 0.55 || isolated) bonus += 0.28; // +28% for <55% HP or isolated
      const field = this._yuiFieldAt(target);
      if (field && field.阵营 === target.阵营) bonus += 0.20; // 向日葵花田 +20% healing received
      const amount = Math.round(yStats.魔攻 * magMult * bonus);
      const res = this._oregairuHeal(yui, target, amount, source);
      if (res.overheal > 0 && overhealRatio > 0) {
        const shAmt = Math.round(res.overheal * overhealRatio);
        if (shAmt > 0) this._oregairuShield(yui, target, shAmt, shieldName, 2);
      }
      if (grantCared) {
        this._oregairuMark(target, '被惦记着', 1, [], yui, false);
      }
      const round = this._场?.轮次 ?? 1;
      // Love artifact: healing/shielding player grants both +6 focus (1/round)
      if (yui.oregairuLove && target.档案ID === 'player' && yui.yuiLoveRound !== round) {
        yui.yuiLoveRound = round;
        this._oregairuFocus(yui, 6);
        this._oregairuFocus(target, 6);
      }
      // Bond: Bocchi / Ikuyo / Nijika
      if ([HITORI, IKUYO, NIJIKA].includes(target.档案ID) && yui.yuiBondBocchiRound !== round) {
        yui.yuiBondBocchiRound = round;
        this._oregairuFocus(target, 6);
      }
      // Bond: Shizuka
      if (target.档案ID === SHIZUKA && yui.yuiBondShizukaRound !== round) {
        yui.yuiBondShizukaRound = round;
        this._yuiAddPetals(yui, 1);
      }
      return res;
    }

    _harunoMirrorsCrossed(owner, target, skill) {
      const list = this._場HarunoMirrorsEnsure();
      if (!list.length || !owner?.位置 || !target?.位置) return { friendly: [], enemy: [] };
      const dist = mdist(owner, target);
      const skillRange = Number(skill?.射程 || 0);
      const isRanged = dist >= 2 || skillRange >= 2;
      if (!isRanged) return { friendly: [], enemy: [] };
      const friendly = [];
      const enemy = [];
      for (const m of list) {
        if (m.turns <= 0) continue;
        if (segmentPassesTile(owner.位置, target.位置, m)) {
          if (m.阵营 === owner.阵营) friendly.push(m);
          else enemy.push(m);
        }
      }
      return { friendly, enemy };
    }

    _shizukaMaxGrit(u) {
      const maxHp = this._数值(u).最大生命 || 100;
      return Math.max(1, Math.round(maxHp * (u.oregairuLove ? 0.65 : 0.50)));
    }

    _shizukaStepCd(u, steps) {
      if (!u || u.档案ID !== SHIZUKA || !存活(u) || steps <= 0) return;
      const before = u.shizukaLightCd ?? 2;
      if (before <= 0) return;
      u.shizukaLightCd = Math.max(0, before - steps);
    }

    _oregairuStart(u) {
      if (!u || !存活(u)) return;
      if (hasStatus(u, '镜缚') && (u.当前移动额度 || 0) > 1) {
        u.当前移动额度 = Math.max(1, u.当前移动额度 - 1);
      }
      if (hasStatus(u, '霜痕') && (u.sakiFrostStacks || 0) >= 3 && (u.当前移动额度 || 0) > 1) {
        u.当前移动额度 = Math.max(1, u.当前移动额度 - 1);
      }
      if (hasStatus(u, '被寄予厚望')) {
        u.当前移动额度 = (u.当前移动额度 || 0) + 1;
      }
      if (hasStatus(u, '蝶影脱身')) {
        u.当前移动额度 = (u.当前移动额度 || 0) + 2;
      }
      // Yui 03 Passive: allies within 3 tiles of Yui heal 2% MaxHP per petal at turn start
      const yui = this._oregairuAlly(u, YUI);
      if (yui && (yui.yuiPetals || 0) > 0 && mdist(u, yui) <= 3) {
        const maxHp = this._数值(u).最大生命 || 100;
        this._oregairuHeal(yui, u, Math.round(maxHp * 0.02 * yui.yuiPetals), '向日葵花瓣·暖光');
      }
      // Yui 暖烘烘 turn-start HoT (45% Yui MAG + 6 MP)
      if (hasStatus(u, '暖烘烘') && yui) {
        const yMag = this._数值(yui).魔攻 || 100;
        this._oregairuHeal(yui, u, Math.round(yMag * 0.45), '暖烘烘');
        this._oregairuMp(u, 6);
      }
      // Yui 一起回家 turn-start 10% MaxHP heal
      if (hasStatus(u, '一起回家')) {
        const maxHp = this._数值(u).最大生命 || 100;
        this._oregairuHeal(yui || u, u, Math.round(maxHp * 0.10), '一起回家');
      }

      if (u.档案ID === SHIZUKA) {
        u.shizukaHitsThisTurn = 0;
        u.shizukaCountersThisTurn = 0;
        this._shizukaStepCd(u, 1);
        if ((u.shizukaNoHitTurns || 0) >= 2 && (u.shizukaGrit || 0) > 0) {
          u.shizukaGrit = Math.floor(u.shizukaGrit * 0.75);
        }
        u.shizukaNoHitTurns = (u.shizukaNoHitTurns || 0) + 1;
      }
      if (u.档案ID === HARUNO) {
        u.harunoAllyCharges = {};
        u.harunoAssistUsed = {};
        u.harunoNextCritBoost = 0;
        const list = this._場HarunoMirrorsEnsure();
        for (let i = list.length - 1; i >= 0; i--) {
          if (list[i].owner === u.出场称呼) {
            list[i].turns -= 1;
            if (list[i].turns <= 0) list.splice(i, 1);
          }
        }
        const enemies = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v));
        if (enemies.length) {
          const nearest = enemies.reduce((a, b) => mdist(u, a) <= mdist(u, b) ? a : b);
          this._harunoApplyFlaw(u, nearest, 1);
        }
      }
      if (u.档案ID === YUI) {
        // 02 Passive: if Yui HP < 70% at turn start, heal 8% MaxHP + 6 MP
        const st = this._数值(u);
        if ((u.当前资源?.生命 ?? st.最大生命) < st.最大生命 * 0.70) {
          this._oregairuHeal(u, u, Math.round(st.最大生命 * 0.08), '不让任何人落单');
          this._oregairuMp(u, 6);
        }
        // Tick Yui sunflower fields
        const fields = this._yuiFieldsEnsure();
        for (let i = fields.length - 1; i >= 0; i--) {
          if (fields[i].owner === u.出场称呼) {
            fields[i].turns -= 1;
            if (fields[i].turns <= 0) fields.splice(i, 1);
          }
        }
      }
    }

    _oregairuEnd(u) {
      if (!u || !存活(u)) return;
      if (u.档案ID === HARUNO && (u.harunoUltBoostTurns || 0) > 0) {
        u.harunoUltBoostTurns = Math.max(0, u.harunoUltBoostTurns - 1);
      }
      // Yui 向日葵花田 turn-end heal (55% Yui MAG + 6 focus)
      const field = this._yuiFieldAt(u);
      if (field && field.阵营 === u.阵营) {
        const yui = this._场?.单位?.find(v => v.出场称呼 === field.owner && 存活(v));
        const yMag = yui ? (this._数值(yui).魔攻 || field.mag || 100) : (field.mag || 100);
        this._oregairuHeal(yui || u, u, Math.round(yMag * 0.55), '向日葵花田');
        this._oregairuFocus(u, 6);
      }
    }

    _harunoApplyFlaw(haruno, target, add = 1) {
      if (!target || !存活(target)) return;
      const cur = Math.min(2, (target.harunoFlawStacks || 0) + add);
      target.harunoFlawStacks = cur;
      this._oregairuMark(target, '心理破绽', 2, [
        { 类型: '属性修正', 属性: '抗性', 计算方式: '增加比例', 叠加类别: '独立增益', 数值: -0.08 * cur }
      ], haruno, true);
    }

    _oregairuStats(u, v) {
      if (!u || !v) return;
      // Cross-unit buffs from Iroha & Yui (apply to ANY ally!)
      if (hasStatus(u, '靠谱靠山')) {
        v.攻击 = Math.round(v.攻击 * 1.24);
        v.魔攻 = Math.round(v.魔攻 * 1.24);
        v.命中 = (v.命中 || 0) + 18;
      }
      if (hasStatus(u, '被寄予厚望')) {
        v.攻击 = Math.round(v.攻击 * 1.20);
        v.魔攻 = Math.round(v.魔攻 * 1.20);
      }
      if (hasStatus(u, '王牌前辈')) {
        v.攻击 = Math.round(v.攻击 * 1.30);
        v.魔攻 = Math.round(v.魔攻 * 1.30);
      }
      if (hasStatus(u, '蝶影脱身')) {
        v.闪避 = (v.闪避 || 0) + 20;
      }
      if (hasStatus(u, '被发卡了')) {
        v.命中 = Math.max(0, (v.命中 || 0) - 12);
      }
      if (hasStatus(u, '被发卡破防')) {
        v.防御 = Math.round(v.防御 * 0.88);
        v.抗性 = Math.round(v.抗性 * 0.88);
      }
      if (hasStatus(u, '节奏大乱')) {
        v.速度 = Math.max(1, Math.round(v.速度 * 0.85));
      }
      if (hasStatus(u, '全额记账')) {
        v.防御 = Math.round(v.防御 * 0.80);
        v.抗性 = Math.round(v.抗性 * 0.80);
      }
      if (hasStatus(u, '向日葵花冠')) {
        v.防御 = Math.round(v.防御 * 1.18);
        v.抗性 = Math.round(v.抗性 * 1.18);
        v.攻击 = Math.round(v.攻击 * 1.10);
        v.魔攻 = Math.round(v.魔攻 * 1.10);
      }
      if (hasStatus(u, '一起回家')) {
        v.防御 = Math.round(v.防御 * 1.20);
        v.抗性 = Math.round(v.抗性 * 1.20);
      }
      if (hasStatus(u, '暖光目眩')) {
        v.命中 = Math.max(0, (v.命中 || 0) - 12);
      }
      if (hasStatus(u, '被惦记着')) {
        v.状态抵抗 = (v.状态抵抗 || 0) + 20;
      }
      if (hasStatus(u, '温柔圆场')) {
        v.状态抵抗 = (v.状态抵抗 || 0) + 30;
      }
      if (hasStatus(u, '轻盈步伐')) { v.闪避 = (v.闪避 || 0) + 12; v.移动 = (v.移动 || 3) + 1; }
      if (hasStatus(u, '安全路线')) { v.移动 = (v.移动 || 3) + 1; }
      if (hasStatus(u, '小町特供')) { v.移动 = (v.移动 || 3) + 1; }
      if (hasStatus(u, '满分节奏')) { v.速度 = Math.round((v.速度 || 10) * 1.18); v.移动 = (v.移动 || 3) + 1; }
      if (hasStatus(u, '视线晃花')) { v.命中 = Math.max(0, (v.命中 || 0) - 18); }
      if (hasStatus(u, '日冕盛怒')) { v.魔攻 = Math.round(v.魔攻 * 1.22); }
      if (hasStatus(u, '寒晶迟滞')) { v.移动 = Math.max(1, (v.移动 || 3) - 1); }
      if (hasStatus(u, '寒核侵蚀')) { v.防御 = Math.round(v.防御 * 0.85); v.抗性 = Math.round(v.抗性 * 0.85); }
      if (hasStatus(u, '默契合拍')) { v.攻击 = Math.round(v.攻击 * 1.14); v.魔攻 = Math.round(v.魔攻 * 1.14); }
      if (hasStatus(u, '节奏顺畅')) { v.速度 = Math.round((v.速度 || 10) * 1.15); }
      if (hasStatus(u, '双星高光')) { v.攻击 = Math.round(v.攻击 * 1.22); v.魔攻 = Math.round(v.魔攻 * 1.22); }
      if (hasStatus(u, '旁注弱点')) { v.防御 = Math.round(v.防御 * 0.90); v.抗性 = Math.round(v.抗性 * 0.90); }
      if (hasStatus(u, '终章注脚')) { v.防御 = Math.round(v.防御 * 0.82); v.抗性 = Math.round(v.抗性 * 0.82); }
      if (!isOregairu(u)) return;
      if (u.档案ID === KOMACHI && u.komachiScore) {
        v.速度 = Math.round((v.速度 || 10) * (1 + u.komachiScore * 0.02));
      }
      if (u.档案ID === YUMIKO) {
        const near = (this._场?.单位 || []).filter(a => a !== u && a.阵营 === u.阵营 && 存活(a) && 在场(a) && mdist(a, u) <= 2).length;
        if (near > 0) v.魔攻 = Math.round(v.魔攻 * (1 + Math.min(3, near) * 0.05));
      }
      if (u.档案ID === YUKINO) {
        const nearEn = (this._场?.单位 || []).some(a => a.阵营 !== u.阵营 && 存活(a) && 在场(a) && mdist(a, u) <= 2);
        if (!nearEn) v.魔攻 = Math.round(v.魔攻 * 1.10);
      }
      if (u.档案ID === SHIZUKA) {
        if (u.oregairuRelic) {
          v.攻击 = Math.round(v.攻击 * 1.14);
          v.最大生命 = Math.round(v.最大生命 * 1.12);
        }
        if (u.oregairuLove) {
          v.最大生命 = Math.round(v.最大生命 * 1.15);
          v.攻击 = Math.round(v.攻击 * 1.10);
        }
        const curHp = u.当前资源?.生命 ?? v.最大生命;
        const missingPct = Math.max(0, 1 - curHp / Math.max(1, v.最大生命));
        const stacks = Math.min(7, Math.floor(missingPct * 10 + 1e-8));
        if (stacks > 0) v.攻击 = Math.round(v.攻击 * (1 + stacks * 0.03));
      }
      if (u.档案ID === HARUNO) {
        if (u.oregairuRelic) {
          v.魔攻 = Math.round(v.魔攻 * 1.14);
          v.速度 = Math.round(v.速度 + 6);
        }
        if (u.oregairuLove) {
          v.魔攻 = Math.round(v.魔攻 * 1.10);
          v.最大生命 = Math.round(v.最大生命 * 1.12);
        }
        const stacks = Math.max(0, Math.min(4, u.harunoMeter || 0));
        if (stacks > 0) v.魔攻 = Math.round(v.魔攻 * (1 + stacks * 0.04));
      }
      if (u.档案ID === IROHA) {
        // 02 Passive: +6% dodge per ally within 2 tiles (cap 18%)
        const alliesNear = (this._场?.单位 || []).filter(a => a !== u && a.阵营 === u.阵营 && 存活(a) && 在场(a) && mdist(a, u) <= 2).length;
        if (alliesNear > 0) v.闪避 = (v.闪避 || 0) + Math.min(18, alliesNear * 6);
        // 03 Exclusive: each 甜心筹码 +2% SPD & +3% dodge
        const chips = Math.max(0, Math.min(4, u.irohaMeter || 0));
        if (chips > 0) {
          v.速度 = Math.round(v.速度 * (1 + chips * 0.02));
          v.闪避 = (v.闪避 || 0) + chips * 3;
        }
      }
    }

    _oregairuQuote(u, s) {
      if (!u || !s) return s;
      let res = s;
      if (hasStatus(u, '特等席主角') && Number(res.射程 || 0) >= 2) {
        res = { ...res, 射程: Number(res.射程) + 1 };
      }
      // Iroha 02 Passive: support active skills cost -15% MP when ally within 3 tiles
      if (u.档案ID === IROHA && res.用途 === '辅助' && (res.资源消耗?.魔力 || 0) > 0) {
        const hasAlly3 = (this._场?.单位 || []).some(a => a !== u && a.阵营 === u.阵营 && 存活(a) && 在场(a) && mdist(a, u) <= 3);
        if (hasAlly3) {
          res = { ...res, 资源消耗: { ...res.资源消耗, 魔力: Math.max(1, Math.round(res.资源消耗.魔力 * 0.85)) } };
        }
      }
      // Komachi 02 Passive: allies within 3 tiles pay -15% MP for skills costing >= 10 MP
      const mpCost = res.资源消耗?.魔力 || 0;
      if (mpCost >= 10) {
        const komachi = (this._场?.单位 || []).find(a => a.档案ID === KOMACHI && a.阵营 === u.阵营 && 存活(a) && 在场(a) && mdist(a, u) <= 3);
        if (komachi) {
          const disc = (komachi.oregairuLove && u.档案ID === 'player') ? 0.75 : 0.85;
          res = { ...res, 资源消耗: { ...res.资源消耗, 魔力: Math.max(1, Math.min(mpCost - 2, Math.floor(mpCost * disc))) } };
        }
      }
      if ((res.资源消耗?.魔力 || 0) > 0 && hasStatus(u, '小町特供')) {
        res = { ...res, 资源消耗: { ...res.资源消耗, 魔力: Math.max(1, Math.floor(res.资源消耗.魔力 * 0.65)) } };
      } else if ((res.资源消耗?.魔力 || 0) > 0 && hasStatus(u, '满分节奏')) {
        res = { ...res, 资源消耗: { ...res.资源消耗, 魔力: Math.max(1, Math.floor(res.资源消耗.魔力 * 0.70)) } };
      }
      return res;
    }

    _oregairuCrit(owner, target, skill) {
      let rate = 0;
      if (owner?.档案ID === SHIZUKA) {
        if (owner.oregairuRelic) rate += 0.08;
        const maxHp = this._数值(owner).最大生命 || 100;
        const curHp = owner.当前资源?.生命 ?? maxHp;
        const stacks = Math.min(7, Math.floor(Math.max(0, 1 - curHp / Math.max(1, maxHp)) * 10 + 1e-8));
        rate += stacks * 0.02;
      }
      if (owner?.档案ID === HARUNO) {
        if (owner.oregairuRelic) rate += 0.08;
        if (owner.harunoNextCritBoost && (Number(skill?.射程 || 0) >= 2 || (owner.位置 && target?.位置 && mdist(owner, target) >= 2))) {
          rate += owner.harunoNextCritBoost;
        }
        if (target?.状态?.some(st => st.生效 && st.负面)) rate += 0.10;
        if (hasStatus(owner, '局势失衡')) {
          const yukino = this._oregairuAlly(owner, YUKINO);
          if (!yukino || mdist(owner, yukino) > 3) rate -= 0.05;
        }
      }
      if (owner?.档案ID === SAKI) {
        rate += Math.max(0, Math.min(4, owner.sakiMeter || 0)) * 0.02;
        if (hasStatus(owner, '绝对冷静')) rate += 0.15;
      }
      if (hasStatus(owner, '特等席主角')) rate += 0.15;
      if (hasStatus(owner, '靠谱靠山')) rate += 0.16;
      if (hasStatus(owner, '满分节奏')) rate += 0.10;
      if (hasStatus(owner, '日冕盛怒')) rate += 0.15;
      if (hasStatus(owner, '冰洁思路')) rate += 0.12;
      if (hasStatus(owner, '默契合拍')) rate += 0.10;
      if (owner?.档案ID === YUMIKO && target && hasStatus(target, '记仇对象')) rate += 0.12;
      if (owner?.档案ID === YUKINO && target) rate += 0.10;
      if (owner?._irohaRenegCritTurn === (this._场?.回合序号 ?? 0)) rate += 0.15;
      if (hasStatus(target, '节奏大乱')) rate += 0.15;
      // Bond: Yukino x Haruno
      if (owner?.档案ID === YUKINO && target?.位置) {
        const haruno = this._oregairuAlly(owner, HARUNO);
        if (haruno) {
          const mirrors = this._harunoActiveMirrors(haruno);
          const near = mirrors.some(m => segmentPassesTile(owner.位置, target.位置, m) || mdist(owner, m) <= 1 || mdist(target, m) <= 1);
          if (near) rate += 0.10;
        }
      }
      return rate;
    }

    _oregairuCritDmg(owner, target, skill) {
      let bonus = 0;
      if (owner?.档案ID === SHIZUKA && owner.oregairuLove) bonus += 0.20;
      if (owner?.档案ID === HARUNO && owner.oregairuLove) bonus += 0.20;
      if (owner?.档案ID === SAKI && owner.oregairuLove) {
        const player = this._oregairuAlly(owner, 'player');
        if (player && mdist(owner, player) <= 2) bonus += 0.10;
      }
      if (hasStatus(owner, '靠谱靠山')) bonus += 0.15;
      if (hasStatus(owner, '等价分红')) bonus += 0.30;
      if (hasStatus(owner, '被寄予厚望')) bonus += 0.25;
      if (hasStatus(owner, '王牌前辈')) bonus += 0.40;
      // Iroha Love artifact: player as 靠谱靠山 with 分红/王牌前辈 gets +10% crit dmg
      if (owner?.档案ID === 'player' && hasStatus(owner, '靠谱靠山') && (hasStatus(owner, '等价分红') || hasStatus(owner, '王牌前辈'))) {
        const iroha = this._oregairuAlly(owner, IROHA);
        if (iroha?.oregairuLove) bonus += 0.10;
      }
      if (owner?.档案ID === 'player' && target?.位置) {
        const { friendly } = this._harunoMirrorsCrossed(owner, target, skill);
        if (friendly.some(m => {
          const h = this._场?.单位?.find(v => v.出场称呼 === m.owner && v.oregairuLove);
          return !!h;
        })) {
          bonus += 0.15;
        }
      }
      return bonus;
    }

    _oregairuMods(owner, target, skill, out, inc, direct, parent) {
      // Shizuka 02 Passive & Stance
      if (target?.档案ID === SHIZUKA) {
        const adj = (this._场?.单位 || []).filter(v => v.阵营 !== target.阵营 && 存活(v) && 在场(v) && mdist(v, target) <= 1).length;
        if (adj > 0) inc.加算区 -= Math.min(3, adj) * 0.06;
        if (hasStatus(target, '热拳迎击')) inc.加算区 -= 0.20;
      }
      if (owner?.档案ID === SHIZUKA && skill?.id === 'skill-shizuka-pursuit-hook' && target) {
        const maxHp = this._数值(target).最大生命 || 100;
        if ((target.当前资源?.生命 ?? maxHp) / maxHp < 0.50) out.加算区 += 0.30;
      }
      // Haruno 02 Passive & statuses
      if (owner?.档案ID === HARUNO && target?.状态?.some(st => st.生效 && st.负面)) {
        out.加算区 += 0.12;
      }
      if (hasStatus(owner, '心神动摇')) out.加算区 -= 0.25;
      const isRanged = (owner?.位置 && target?.位置 && mdist(owner, target) >= 2) || Number(skill?.射程 || 0) >= 2;
      if (isRanged && hasStatus(target, '心神动摇')) inc.加算区 += 0.20;
      if (isRanged && hasStatus(target, '镜缚')) inc.加算区 += 0.15;

      // Saki 02 Passive & 03 寒锋刻度 & 霜痕 & 绝对冷静
      if (owner?.档案ID === SAKI) {
        const elem = skill?.元素 || parent?.技能?.元素 || '';
        const meter = Math.max(0, Math.min(4, owner.sakiMeter || 0));
        if (elem === '冰') {
          if (meter > 0) out.加算区 += meter * 0.04;
          if (hasStatus(owner, '绝对冷静')) out.加算区 += 0.15;
        }
        // 02 Passive: debtor or isolated target -> +12% dmg
        const round = this._场?.轮次 ?? 1;
        const isDebtor = owner.sakiDebtorsRound === round && !!owner.sakiDebtors?.[target?.出场称呼];
        const isIsolated = target && !(this._场?.单位 || []).some(v => v !== target && v.阵营 === target.阵营 && 存活(v) && 在场(v) && mdist(v, target) <= 1);
        if (isDebtor || isIsolated) {
          out.加算区 += 0.12;
        }
      }
      if (target?.档案ID === SAKI && (target._护盾 || []).some(sh => (sh.数值 || 0) > 0)) {
        inc.加算区 -= 0.08;
      }
      if (target && hasStatus(target, '霜痕') && (target.sakiFrostStacks || 0) >= 3 && (skill?.元素 === '冰' || parent?.技能?.元素 === '冰')) {
        inc.加算区 += 0.08;
      }

      // Iroha 02 Passive (AOE DR -10% when ally within 2 tiles) & buffs/debuffs
      if (target?.档案ID === IROHA) {
        const shape = skill?.范围?.形状 || parent?.技能?.范围?.形状 || '';
        const isAoe = shape && shape !== '单体' && shape !== '自身';
        if (isAoe && (this._场?.单位 || []).some(a => a !== target && a.阵营 === target.阵营 && 存活(a) && 在场(a) && mdist(a, target) <= 2)) {
          inc.加算区 -= 0.10;
        }
      }
      if (hasStatus(owner, '等价分红')) {
        const iroha = this._oregairuAlly(owner, IROHA);
        out.最终伤害乘区 = (out.最终伤害乘区 || 1) * (iroha?.oregairuRelic ? 1.45 : 1.35);
      }
      if (hasStatus(owner, '王牌前辈')) {
        const bonus = owner.irohaUltFinalBonus ?? 0.25;
        out.最终伤害乘区 = (out.最终伤害乘区 || 1) * (1 + bonus);
      }
      if (hasStatus(owner, '替罪背锅')) out.加算区 -= 0.18;
      if (hasStatus(target, '替罪背锅') && hasStatus(owner, '靠谱靠山')) inc.加算区 += 0.20;
      if (hasStatus(target, '被发卡了')) inc.加算区 += 0.18;
      if (hasStatus(target, '全额记账')) inc.加算区 += 0.25;
      if (hasStatus(target, '拼单减伤')) inc.加算区 -= 0.15;

      // Yui buffs/debuffs & 向日葵花田
      if (hasStatus(target, '被惦记着')) inc.加算区 -= 0.10;
      if (hasStatus(target, '向日葵花冠')) inc.加算区 -= 0.15;
      if (hasStatus(target, '温柔圆场')) inc.加算区 -= 0.15;
      if (hasStatus(target, '一起回家')) inc.加算区 -= 0.20;
      if (hasStatus(owner, '暖光目眩')) out.加算区 -= 0.15;
      const tField = this._yuiFieldAt(target);
      if (tField && tField.阵营 === target?.阵营) inc.加算区 -= 0.12;
      const oField = this._yuiFieldAt(owner);
      if (oField && oField.阵营 !== owner?.阵营) out.加算区 -= 0.10;

      if (owner.档案ID === YUMIKO) {
        if (owner.yumikoRuby) {
          out.加算区 += owner.yumikoRuby * 0.06;
          if(direct&&['ult-yumiko-solar-cannon','ult-yumiko-flame-rain'].includes(skill?.id)&&owner.yumikoRuby>=2){
            const count=owner.yumikoRuby>=4&&owner.oregairuRelic?3:Math.min(4,owner.yumikoRuby)
            out.最终伤害乘区*=1+.12*count
          }
        }
        const nearbyAllies = (this._场?.单位 || []).filter(v => v.阵营 === owner.阵营 && v !== owner && 存活(v) && 在场(v) && 单位距(owner, v) <= 2).length;
        out.加算区 += Math.min(3, nearbyAllies) * 0.04;
        if (target && hasStatus(target, '记仇对象')) out.加算区 += 0.28;
        if (target) {
          const brand = (target.状态 || []).find(s => s.名称 === '炽焰烙印');
          if (brand?.层数) out.加算区 += brand.层数 * 0.08 + (brand.层数 >= 3 ? 0.12 : 0);
        }
        if (hasStatus(owner, '日冕盛怒')) out.加算区 += 0.20;
        if (hasStatus(owner, '女王余威')) out.加算区 += 0.20;
      }
      if (owner.档案ID === YUKINO) {
        const nearEnemy = (this._场?.单位 || []).some(v => v.阵营 !== owner.阵营 && 存活(v) && 在场(v) && 单位距(owner, v) <= 2);
        if (!nearEnemy) out.加算区 += 0.10;
        if (hasStatus(owner, '冰洁思路')) out.加算区 += 0.18;
        if (target && hasStatus(target, '寒晶迟滞')) out.加算区 += 0.08;
        if (target && hasStatus(target, '寒核侵蚀')) out.加算区 += 0.20;
      }
      if (owner.档案ID === EBINA && target) {
        if ((target.状态 || []).some(s => s.负面) || target.失衡) out.加算区 += 0.18;
        if (hasStatus(target, '旁注弱点')) out.加算区 += 0.15;
        if (hasStatus(target, '破绽大开')) out.加算区 += 0.20;
        if (hasStatus(target, '终章注脚')) out.加算区 += 0.25;
      }
      // Haruno Crimson Mirror pass-through boost / enemy debuff
      if (direct&&!parent?._isHarunoMirrorVolley && !parent?._isSacredLightFollowup && owner && target && owner.阵营 !== target.阵营) {
        const { friendly, enemy } = this._harunoMirrorsCrossed(owner, target, skill);
        if (friendly.length > 0) {
          const haruno = this._场?.单位?.find(v => v.出场称呼 === friendly[0].owner && 存活(v));
          let boost = friendly.length >= 2 ? 0.50 : 0.30;
          if (haruno?.oregairuRelic) boost = friendly.length >= 2 ? 0.60 : 0.38;
          if ((haruno?.harunoUltBoostTurns || 0) > 0) boost = friendly.length >= 2 ? 0.70 : 0.45;
          out.加算区 += boost;
          owner._oregairuMirrorPass = owner._oregairuMirrorPass || {};
          owner._oregairuMirrorPass.friendly = friendly;
          owner._oregairuMirrorPass.mirrorOwner = haruno?.出场称呼;
        }
        if (enemy.length > 0) {
          out.加算区 -= 0.20;
          owner._oregairuMirrorPass = owner._oregairuMirrorPass || {};
          owner._oregairuMirrorPass.enemy = enemy;
        }
      }
    }

    _oregairuCapDamage(owner, target, n, parent, ctx) {
      if (!target || !存活(target) || n <= 0) return n;
      // Yui 绝不松手: single-hit damage capped at 35% of target's max HP
      if (hasStatus(target, '绝不松手')) {
        const maxHp = this._数值(target).最大生命 || 100;
        const cap = Math.max(1, Math.floor(maxHp * 0.35));
        if (n > cap) return cap;
      }
      return n;
    }

    _oregairuOnDamage(owner, target, parent, ctx, e) {
      const dealt = (ctx.本次生命损失 || 0) + (ctx.本次护盾损失 || 0);
      const round = this._场?.轮次 ?? 1;
      const turn = this._场?.回合序号 ?? 0;

      // 三浦优美子：队友受击触发「护短记仇」
      if (owner && target && owner.阵营 !== target.阵营 && dealt > 0 && !ctx?.skipOregairuTrigger) {
        const yumikos = (this._场?.单位 || []).filter(v => v.档案ID === YUMIKO && v.阵营 === target.阵营 && v !== target && 存活(v) && 在场(v));
        for (const ym of yumikos) {
          if (ym.yumikoVendettaRound !== round) { ym.yumikoVendettaRound = round; ym.yumikoVendettaCount = 0; }
          if ((ym.yumikoVendettaCount || 0) < 2) {
            ym.yumikoVendettaCount += 1;
            this._oregairuMark(owner, '记仇对象', 1, [], ym, true);
            this._yumikoAddRuby(ym, 1);
            this._oregairuFocus(ym, 6);
          }
        }
        // 海老名姬菜：搭档攻击触发「绯羽批注」火系协同追击
        const ebinas = (this._场?.单位 || []).filter(v => v.档案ID === EBINA && v.阵营 === owner.阵营 && 存活(v) && 在场(v));
        for (const eb of ebinas) {
          if ((eb.ebinaPair || []).includes(owner.出场称呼)) {
            if (eb.ebinaPairHitsRound !== round) { eb.ebinaPairHitsRound = round; eb.ebinaPairHits = {}; }
            const cap = eb.oregairuRelic ? 2 : 1;
            if ((eb.ebinaPairHits[owner.出场称呼] || 0) < cap && 存活(target)) {
              eb.ebinaPairHits[owner.出场称呼] = (eb.ebinaPairHits[owner.出场称呼] || 0) + 1;
              const mult = eb.oregairuRelic ? 0.75 : 0.55;
              const raw = Math.round((this._数值(eb).魔攻 || 100) * mult);
              this._造成直伤(eb, target, raw, '魔法', '火', '绯羽批注', { skipOregairuTrigger: true });
              if (eb.ebinaPlotTwistTurn === round && 存活(target)) {
                this._造成直伤(eb, target, Math.round((this._数值(eb).魔攻 || 100) * 0.40), '魔法', '火', '绯羽批注·加戏', { skipOregairuTrigger: true });
              }
              this._oregairuMark(target, '旁注弱点', 1, [], eb, true);
            }
          }
        }
      }
      // 雪之下雪乃：击杀或带迟滞/冻结阵亡凝结「霜塑冰骸」
      if (target && !存活(target) && dealt > 0 && target.位置 && parent?.技能?.id!=='ult-yukino-cryo-nuke') {
        const yukinos = (this._场?.单位 || []).filter(v => v.档案ID === YUKINO && v.阵营 !== target.阵营 && 存活(v) && 在场(v));
        for (const yk of yukinos) {
          if (owner === yk || hasStatus(target, '寒晶迟滞') || hasStatus(target, '冰封冻结')) {
            this._yukinoSpawnHusk(yk, target.位置);
          }
        }
      }
      // 1. Shizuka Grit accumulation & counter
      if (target?.档案ID === SHIZUKA && dealt > 0 && owner?.阵营 !== target.阵营) {
        const cap = this._shizukaMaxGrit(target);
        target.shizukaGrit = Math.min(cap, (target.shizukaGrit || 0) + dealt);
        target.shizukaNoHitTurns = 0;
        if (target.oregairuLove && (hasStatus(target, '热拳迎击') || hasStatus(owner, '嘲讽'))) {
          this._oregairuFocus(target, 6);
        }
        if (
          hasStatus(target, '热拳迎击') &&
          存活(target) && 存活(owner) &&
          parent?.来源类别 === '主动技能' &&
          !parent?._isShizukaCounter &&
          !parent?._isSacredLightFollowup &&
          mdist(owner, target) <= 1 &&
          (target.shizukaCountersThisTurn || 0) < 2
        ) {
          target.shizukaCountersThisTurn = (target.shizukaCountersThisTurn || 0) + 1;
          const ready = (target.shizukaLightCd ?? 2) === 0;
          const counterParent = {
            技能: { id: 'shizuka-counter', 名称: '热拳迎击·反击', 元素: '无' },
            攻击者: target,
            目标: [owner],
            来源类别: '追击',
            _isShizukaCounter: true
          };
          const hpBefore = (owner.当前资源?.生命 || 0) + (owner._护盾 || []).reduce((a, sh) => a + (sh.数值 || 0), 0);
          this._伤害({
            类型: '造成伤害', 伤害类型: '物理', 数值来源: '攻击', 威力: 1.0, 元素: '无', 段数: 1, 可暴击: true
          }, target, owner, counterParent);
          const hpAfter = (owner.当前资源?.生命 || 0) + (owner._护盾 || []).reduce((a, sh) => a + (sh.数值 || 0), 0);
          const cDealt = Math.max(0, hpBefore - hpAfter);
          if (ready && cDealt > 0 && 存活(owner)) {
            this._shizukaFireSacredLight(target, owner, cDealt, false);
            target.shizukaLightCd = 4;
          } else {
            this._shizukaStepCd(target, 1);
          }
        }
      }

      // 2. Track Shizuka actual dealt damage per target
      if (owner?.档案ID === SHIZUKA && dealt > 0 && !parent?._isSacredLightFollowup && !parent?._isShizukaCounter && target?.阵营 !== owner.阵营) {
        owner._oregairuDealt = owner._oregairuDealt || {};
        owner._oregairuDealt[target.出场称呼] = (owner._oregairuDealt[target.出场称呼] || 0) + dealt;
      }

      // 3. Haruno 02 Passive flaw
      if (target?.档案ID === HARUNO && dealt > 0 && owner?.阵营 !== target.阵营 && parent?.来源类别 === '主动技能') {
        const hadShield = (ctx.本次护盾损失 || 0) > 0 || (target._护盾 || []).some(sh => sh.数值 > 0);
        if (!hadShield && mdist(owner, target) <= 1) {
          const yukino = this._oregairuAlly(target, YUKINO);
          if (!yukino || mdist(target, yukino) > 3) {
            this._oregairuMark(target, '局势失衡', 1, [], owner, true);
          }
        }
      }

      // 4. Saki: record debtor, shield absorb +1 meter (1/round), and 密缝冰甲 1-tile counter
      if (target?.档案ID === SAKI && dealt > 0 && owner?.阵营 !== target.阵营) {
        if (target.sakiDebtorsRound !== round) {
          target.sakiDebtorsRound = round;
          target.sakiDebtors = {};
        }
        target.sakiDebtors[owner.出场称呼] = true;
        if ((ctx.本次护盾损失 || 0) > 0 && target.sakiShieldGainRound !== round) {
          target.sakiShieldGainRound = round;
          this._sakiAddMeter(target, 1);
        }
        if (
          hasStatus(target, '密缝冰甲') &&
          存活(target) && 存活(owner) &&
          parent?.来源类别 === '主动技能' &&
          !parent?._isSakiCounter &&
          mdist(owner, target) <= 1 &&
          target.sakiCounterUsedTurn !== turn
        ) {
          target.sakiCounterUsedTurn = turn;
          this._伤害({
            类型: '造成伤害', 伤害类型: '物理', 数值来源: '攻击', 威力: 0.75, 元素: '冰', 段数: 1, 可暴击: true
          }, target, owner, {
            技能: { id: 'saki-seam-counter', 名称: '密缝冰甲·反击', 元素: '冰' },
            攻击者: target,
            目标: [owner],
            来源类别: '追击',
            _isSakiCounter: true
          });
          this._oregairuStagger(owner, 6, target);
          this._sakiApplyFrost(target, owner, 1);
        }
      }

      // 5. Iroha: when 靠谱靠山 takes damage, Iroha gains +1 chip +5 focus (max 2/round)
      if (target && dealt > 0 && owner?.阵营 !== target.阵营 && hasStatus(target, '靠谱靠山')) {
        const iroha = this._oregairuAlly(target, IROHA);
        if (iroha) {
          this._irohaSenpaiCharge(iroha, round);
          target._irohaHitByRound = round;
          target._irohaHitBy = owner.出场称呼;
        }
      }

      // 6. Yui: ally drops below 45% HP -> +1 petal +6 focus (max 2/round); and Auto-Save 绝不放手·暖光锁血!
      if (target && dealt > 0 && owner?.阵营 !== target.阵营) {
        const yui = this._oregairuAlly(target, YUI);
        if (yui && 存活(yui)) {
          const maxHp = this._数值(target).最大生命 || 100;
          const curHp = target.当前资源?.生命 ?? 0;
          if (curHp > 0 && curHp / maxHp < 0.45) {
            if (yui.yuiLowHpGainRound !== round) {
              yui.yuiLowHpGainRound = round;
              yui.yuiLowHpGainCount = 0;
            }
            if (yui.yuiLowHpGainCount < 2) {
              yui.yuiLowHpGainCount += 1;
              this._yuiAddPetals(yui, 1);
              this._oregairuFocus(yui, 6);
            }
          }
          // Auto-Save: 绝不放手·暖光锁血 (runs right before 倒下 check in rules-and-grid.js!)
          if (
            curHp <= 0 &&
            mdist(yui, target) <= 4 &&
            (yui.yuiPetals || 0) >= 2 &&
            yui.yuiSaveUsedRound !== round
          ) {
            const nextReady = yui.yuiTargetSaveCd?.[target.出场称呼] || 0;
            if (nextReady <= round) {
              this._yuiAddPetals(yui, -2);
              yui.yuiSaveUsedRound = round;
              let cdRounds = yui.oregairuRelic ? 2 : 3;
              if (yui.oregairuLove && target.档案ID === 'player') cdRounds = Math.max(1, cdRounds - 1);
              yui.yuiTargetSaveCd = yui.yuiTargetSaveCd || {};
              yui.yuiTargetSaveCd[target.出场称呼] = round + cdRounds;
              target.当前资源.生命 = 1;
              const yMag = this._数值(yui).魔攻 || 100;
              this._oregairuHeal(yui, target, Math.round(yMag * 1.00), '绝不放手·暖光锁血');
              this._oregairuShield(yui, target, Math.round(yMag * (yui.oregairuRelic ? 1.10 : 0.80)), '急救护盾', 1);
              this._事件({ 类型: '暖光锁血', 行动者: yui.出场称呼, 目标: target.出场称呼, 来源: '绝不放手·暖光锁血' });
            }
          }
        }
      }
    }

    _shizukaFireSacredLight(shizuka, target, actualDamage, isUlt = false, bonusStagger = 0) {
      if (!存活(target) || actualDamage <= 0) return;
      let dmgBase = actualDamage;
      const haruno = this._oregairuAlly(shizuka, HARUNO);
      if (haruno) {
        const mirrors = this._harunoActiveMirrors(haruno);
        if (mirrors.some(m => mdist(target, m) <= 2)) {
          dmgBase = Math.round(dmgBase * 1.10);
        }
      }
      const critRateBonus = shizuka.oregairuRelic ? 0.20 : 0;
      const critDmgBonus = shizuka.oregairuRelic ? 0.25 : 0;
      const pen = (isUlt && shizuka.oregairuLove) ? 0.25 : 0;
      this._伤害({
        类型: '造成伤害', 伤害类型: '魔法', 数值来源: '固定数值', 数值: dmgBase, 元素: '光', 段数: 1, 可暴击: true, 暴击率修正: critRateBonus, 暴击伤害修正: critDmgBonus, 穿透: pen
      }, shizuka, target, {
        技能: { id: 'shizuka-sacred-light', 名称: '圣钟圣光·追击', 元素: '光', 可暴击: true },
        攻击者: shizuka,
        目标: [target],
        来源类别: '追击',
        _isSacredLightFollowup: true
      });
      this._oregairuStagger(target, 6 + bonusStagger, shizuka);
      const turn = this._场?.回合序号 ?? 0;
      if (shizuka.oregairuRelic && shizuka.shizukaRelicUsedTurn !== turn) {
        shizuka.shizukaRelicUsedTurn = turn;
        const maxHp = this._数值(shizuka).最大生命 || 100;
        this._oregairuHeal(shizuka, shizuka, Math.round(maxHp * 0.08), '黑银圣纹露指拳套');
        this._oregairuMp(shizuka, 10);
      }
    }

    _oregairuAfter(u, s, ctx, 落点) {
      if (!u || !s) return;
      const id = s.id || '';
      const turn = this._场?.回合序号 ?? 0;
      const round = this._场?.轮次 ?? 1;

      // === 1. Cross-unit triggers (Haruno mirrors, Iroha Senpai attack charge, Bonds) ===
      const mirrorPass = u._oregairuMirrorPass;
      u._oregairuMirrorPass = null;
      if (mirrorPass?.friendly?.length) {
        const haruno = this._场.单位.find(v=>v.出场称呼===mirrorPass.mirrorOwner);
        const targets = ctx.命中单位?.length ? ctx.命中单位 : (ctx.目标 || []);
        for (const t of targets) {
          if (t && t.阵营 !== u.阵营 && 存活(t)) this._oregairuStagger(t, 6, u);
        }
        if (haruno && 存活(haruno)) {
          const isHarunoSelf = u.出场称呼 === haruno.出场称呼;
          const key = u.出场称呼;
          const cnt = haruno.harunoAllyCharges[key] || 0;
          if (isHarunoSelf || cnt < 2) {
            if (!isHarunoSelf) haruno.harunoAllyCharges[key] = cnt + 1;
            this._harunoAddMeter(haruno, 1);
            this._oregairuFocus(haruno, 4);
          }
          if (u.档案ID === 'player' && haruno.oregairuLove && haruno.harunoLoveRound !== round) {
            haruno.harunoLoveRound = round;
            this._oregairuFocus(u, 8);
            this._oregairuFocus(haruno, 8);
          }
          if (!isHarunoSelf && hasStatus(u, '特等席主角') && !haruno.harunoAssistUsed[key]) {
            const mainTarget = targets.find(t => t && t.阵营 !== u.阵营 && 存活(t));
            if (mainTarget) {
              haruno.harunoAssistUsed[key] = true;
              this._伤害({
                类型: '造成伤害', 伤害类型: '魔法', 数值来源: '魔攻', 威力: 0.70, 元素: '暗', 段数: 1, 可暴击: true
              }, haruno, mainTarget, {
                技能: { id: 'haruno-assist-mirror', 名称: '特等席·镜光协同', 元素: '暗', 可暴击: true },
                攻击者: haruno,
                目标: [mainTarget],
                来源类别: '追击',
                _isHarunoMirrorVolley: true
              });
              this._harunoAddMeter(haruno, 1);
            }
          }
        }
      }
      if (mirrorPass?.enemy?.length) {
        const haruno = this._场?.单位?.find(v => v.出场称呼 === mirrorPass.enemy[0].owner && 存活(v));
        if (haruno) this._harunoAddMeter(haruno, 1);
      }

      // Iroha 03: when 靠谱靠山 performs an attack/ult, Iroha +1 chip +5 focus (max 2/round)
      if ((s.用途 === '攻击' || s.用途 === '必杀') && hasStatus(u, '靠谱靠山')) {
        const iroha = this._oregairuAlly(u, IROHA);
        if (iroha) this._irohaSenpaiCharge(iroha, round);
      }

      // Cross-character bonds: Seika / Miyako with Shizuka
      if (u.档案ID === SEIKA && ['保护', '辅助', '治疗'].includes(s.用途)) {
        const shizuka = this._oregairuAlly(u, SHIZUKA);
        if (shizuka && shizuka.shizukaBondSeikaTurn !== turn) {
          shizuka.shizukaBondSeikaTurn = turn;
          this._oregairuMp(u, 4);
          this._oregairuMp(shizuka, 4);
        }
      }
      if (u.档案ID === MIYAKO && id === 'char-oshi-miyako-set-domain') {
        const shizuka = this._oregairuAlly(u, SHIZUKA);
        if (shizuka && shizuka.shizukaBondMiyakoTurn !== turn) {
          shizuka.shizukaBondMiyakoTurn = turn;
          this._oregairuFocus(u, 5);
          this._oregairuFocus(shizuka, 5);
        }
      }

      // === 2. 平冢静 (char-shizuka) ===
      if (u.档案ID === SHIZUKA) {
        const wasReady = (u.shizukaLightCd ?? 2) === 0;
        const targets = (ctx?.命中单位?.length ? ctx.命中单位 : (ctx?.目标 || [])).filter(t => t && t.阵营 !== u.阵营);
        const primary = targets[0] || null;

        if (s.用途 === '攻击' || s.用途 === '必杀') {
          u.shizukaHitsThisTurn = (u.shizukaHitsThisTurn || 0) + 1;
          if (u.shizukaHitsThisTurn >= 2 && u.shizukaHitsThisTurn <= 4) {
            this._oregairuFocus(u, 3);
          }
        }
        if (id === 'basic-shizuka-iron-knuckle' || s.名称 === '普通武器攻击') {
          this._oregairuFocus(u, 5);
          this._oregairuMp(u, 4);
        }
        if (id === 'skill-shizuka-combo-jab') {
          this._oregairuFocus(u, 8);
        }
        if (id === 'skill-shizuka-bell-charge' && primary) {
          this._oregairuFocus(u, 12);
          if (存活(primary)) {
            this._oregairuMark(primary, '破甲', 2, [
              { 类型: '属性修正', 属性: '防御', 计算方式: '增加比例', 叠加类别: '独立增益', 数值: -0.20 }
            ], u, true);
          }
          if (u.位置 && primary.位置 && mdist(u, primary) > 1) {
            const dx = Math.sign(primary.位置.列 - u.位置.列), dy = Math.sign(primary.位置.行 - u.位置.行);
            const cand = { 列: primary.位置.列 - dx, 行: primary.位置.行 - dy };
            if (inBounds(cand) && !this._oregairuIsOccupied(cand)) u.位置 = cand;
          }
        }
        if (id === 'skill-shizuka-uppercut-break' && primary) {
          this._oregairuFocus(u, 12);
          if (存活(primary)) {
            const guaranteed = hasStatus(primary, '破甲') || (primary.失衡 || 0) >= 50;
            if (guaranteed || Math.random() < 0.65) {
              this._oregairuMark(primary, '眩晕', 1, [], u, true);
            }
          }
        }
        if (id === 'skill-shizuka-sanctuary-slam') {
          this._oregairuFocus(u, 10);
          const cnt = Math.min(4, targets.length);
          if (cnt > 0) {
            const maxHp = this._数值(u).最大生命 || 100;
            this._oregairuHeal(u, u, Math.round(maxHp * 0.05 * cnt), '祷言震地拳');
          }
        }
        if (id === 'skill-shizuka-pursuit-hook' && primary) {
          this._oregairuFocus(u, 8);
          if (!存活(primary) || primary.濒死) {
            u.当前行动点 = (u.当前行动点 || 0) + 1;
            if (u.冷却?.[id] > 0) u.冷却[id] = Math.max(0, u.冷却[id] - 1);
          }
        }
        if (id === 'skill-shizuka-church-stance') {
          this._oregairuFocus(u, 10);
          const stats = this._数值(u);
          let shieldVal = stats.最大生命 * 0.16 + stats.攻击 * 0.45;
          if (u.oregairuLove) shieldVal *= 1.25;
          const miyako = this._oregairuAlly(u, MIYAKO);
          if (miyako) {
            shieldVal *= 1.10;
            if (u.shizukaBondMiyakoTurn !== turn) {
              u.shizukaBondMiyakoTurn = turn;
              this._oregairuFocus(u, 5);
              this._oregairuFocus(miyako, 5);
            }
          }
          const allies = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && 存活(v) && 在场(v) && cheb(u, v) <= 1);
          for (const a of allies) {
            let amt = shieldVal;
            if (a.档案ID === KIKURI) amt *= 1.10;
            this._oregairuShield(u, a, amt, '圣钟护佑', 2);
            this._oregairuMark(a, '圣钟护佑', 2, [], u, false);
          }
          const enemies = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) && mdist(u, v) <= 2);
          for (const en of enemies) {
            this._oregairuMark(en, '嘲讽', 1, [], u, true);
          }
          this._oregairuMark(u, '热拳迎击', 1, [], u, false);
          // Bonds
          const haruno = this._oregairuAlly(u, HARUNO);
          if (haruno && haruno.harunoBondShizukaTurn !== turn) {
            haruno.harunoBondShizukaTurn = turn;
            this._harunoAddMeter(haruno, 1);
          }
          const seika = this._oregairuAlly(u, SEIKA);
          if (seika && u.shizukaBondSeikaTurn !== turn) {
            u.shizukaBondSeikaTurn = turn;
            this._oregairuMp(u, 4);
            this._oregairuMp(seika, 4);
          }
          const pasan = this._oregairuAlly(u, PASAN);
          if (pasan && u.shizukaBondPasanTurn !== turn) {
            u.shizukaBondPasanTurn = turn;
            this._oregairuFocus(pasan, 5);
          }
          // New Oregairu bonds with Saki, Iroha, Yui
          const saki = this._oregairuAlly(u, SAKI);
          if (saki && saki.sakiBondShizukaRound !== round) {
            saki.sakiBondShizukaRound = round;
            this._oregairuMp(u, 4);
            this._oregairuMp(saki, 4);
            this._sakiAddMeter(saki, 1);
          }
          const iroha = this._oregairuAlly(u, IROHA);
          if (iroha && iroha.irohaBondShizukaRound !== round) {
            iroha.irohaBondShizukaRound = round;
            this._irohaAddMeter(iroha, 1);
          }
          const yui = this._oregairuAlly(u, YUI);
          if (yui && yui.yuiBondShizukaRound !== round) {
            yui.yuiBondShizukaRound = round;
            this._yuiAddPetals(yui, 1);
          }
        }
        if (id === 'ult-shizuka-haymaker') {
          u._oregairuDealt = null;
          const maxGrit = this._shizukaMaxGrit(u);
          const grit = Math.max(0, u.shizukaGrit || 0);
          const forceLight = grit >= Math.round(maxGrit * 0.80);
          u.shizukaGrit = 0;
          const stats = this._数值(u);
          this._oregairuShield(u, u, grit + stats.最大生命 * 0.15, '燃魂重盾', 2);
          const aim = primary?.位置 || 落点 || { 列: u.位置.列 + 1, 行: u.位置.行 };
          const rx = aim.列 - u.位置.列, ry = aim.行 - u.位置.行;
          let dir = { dx: 1, dy: 0 };
          if (Math.abs(rx) >= Math.abs(ry)) dir = { dx: rx >= 0 ? 1 : -1, dy: 0 };
          else dir = { dx: 0, dy: ry >= 0 ? 1 : -1 };
          const px = -dir.dy, py = dir.dx;
          const centerSet = new Set();
          const coneSet = new Set();
          for (let step = 1; step <= 3; step++) {
            const cx = u.位置.列 + dir.dx * step, cy = u.位置.行 + dir.dy * step;
            centerSet.add(`${cx},${cy}`);
            for (let lat = -1; lat <= 1; lat++) {
              const tx = cx + px * lat, ty = cy + py * lat;
              if (inBounds({ 列: tx, 行: ty })) coneSet.add(`${tx},${ty}`);
            }
          }
          const hitEnemies = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) && coneSet.has(`${v.位置.列},${v.位置.行}`));
          const rawPower = Math.round(stats.攻击 * 1.80 + grit * 0.65);
          u._oregairuDealt = {};
          for (const en of hitEnemies) {
            const isCenter = centerSet.has(`${en.位置.列},${en.位置.行}`);
            this._伤害({
              类型: '造成伤害', 伤害类型: isCenter ? '真实' : '物理', 数值来源: '固定数值', 数值: rawPower, 元素: '无', 段数: 1, 可暴击: !isCenter
            }, u, en, ctx);
            this._oregairuStagger(en, 24, u);
          }
          const ultDealt = u._oregairuDealt || {};
          u._oregairuDealt = null;
          if ((wasReady || forceLight) && hitEnemies.length > 0) {
            for (const en of hitEnemies) {
              const d = ultDealt[en.出场称呼] || 0;
              if (d > 0 && 存活(en)) this._shizukaFireSacredLight(u, en, d, true);
            }
            u.shizukaLightCd = 4;
          } else if (hitEnemies.length > 0) {
            this._shizukaStepCd(u, Math.min(3, hitEnemies.length));
          }
          return;
        }
        const dealtMap = u._oregairuDealt || {};
        u._oregairuDealt = null;
        const dealtEntries = Object.entries(dealtMap).filter(([, v]) => v > 0);
        if (dealtEntries.length > 0) {
          if (wasReady) {
            const bonusStagger = id === 'skill-shizuka-uppercut-break' ? 8 : 0;
            for (const [tName, dealt] of dealtEntries) {
              const tObj = this._场?.单位?.find(v => v.出场称呼 === tName && 存活(v));
              if (tObj) {
                this._shizukaFireSacredLight(u, tObj, dealt, false, bonusStagger);
                if (id === 'skill-shizuka-bell-charge' && u.位置 && tObj.位置) {
                  const dx = Math.sign(tObj.位置.列 - u.位置.列), dy = Math.sign(tObj.位置.行 - u.位置.行);
                  const behind = { 列: tObj.位置.列 + dx, 行: tObj.位置.行 + dy };
                  const splashTarget = (this._场?.单位 || []).find(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) && v.位置.列 === behind.列 && v.位置.行 === behind.行);
                  if (splashTarget) {
                    this._shizukaFireSacredLight(u, splashTarget, Math.round(dealt * 0.50), false, 0);
                  }
                }
              }
            }
            u.shizukaLightCd = 4;
          } else {
            let freq = 1;
            if (id === 'skill-shizuka-combo-jab') freq = 3;
            else if (id === 'skill-shizuka-sanctuary-slam') freq = Math.min(3, dealtEntries.length);
            this._shizukaStepCd(u, freq);
          }
        }
      }

      // === 3. 雪之下阳乃 (char-haruno) ===
      if (u.档案ID === HARUNO) {
        const targets = (ctx?.命中单位?.length ? ctx.命中单位 : (ctx?.目标 || [])).filter(t => t && t.阵营 !== u.阵营);
        const primary = targets[0] || null;
        if (s.用途 === '攻击' && u.harunoNextCritBoost > 0) {
          u.harunoNextCritBoost = 0;
        }
        if (id === 'basic-haruno-mirror-glint' || s.名称 === '普通武器攻击') {
          this._oregairuFocus(u, 5);
          this._oregairuMp(u, 5);
        }
        if (id === 'char-haruno-place-mirror' && 落点 && inBounds(落点)) {
          this._oregairuFocus(u, 8);
          for (const m of this._harunoActiveMirrors(u)) {
            if (m.列 !== 落点.列 || m.行 !== 落点.行) m.turns += 1;
          }
          const placed = this._harunoPlaceMirrorAt(u, 落点, 3, false);
          const near = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) && mdist(v, placed) <= 1);
          if (near.length) {
            const en = near[0];
            this._伤害({
              类型: '造成伤害', 伤害类型: '魔法', 数值来源: '魔攻', 威力: 0.75, 元素: '暗', 段数: 1, 可暴击: true
            }, u, en, { 技能: s, 攻击者: u, 目标: [en], 来源类别: '追击', _isHarunoMirrorVolley: true });
            this._oregairuStagger(en, 6, u);
          }
        }
        if (id === 'skill-haruno-crimson-beam') {
          this._oregairuFocus(u, 12);
          const aim = primary?.位置 || 落点 || { 列: u.位置.列 + 1, 行: u.位置.行 };
          const rx = aim.列 - u.位置.列, ry = aim.行 - u.位置.行;
          let dir = { dx: 1, dy: 0 };
          if (Math.abs(rx) >= Math.abs(ry)) dir = { dx: rx >= 0 ? 1 : -1, dy: 0 };
          else dir = { dx: 0, dy: ry >= 0 ? 1 : -1 };
          const mirrors = this._harunoActiveMirrors(u);
          let reach = 4;
          let crossed = 0;
          for (let step = 1; step <= 8; step++) {
            const p = { 列: u.位置.列 + dir.dx * step, 行: u.位置.行 + dir.dy * step };
            if (!inBounds(p) || step > reach) break;
            if (mirrors.some(m => m.列 === p.列 && m.行 === p.行)) {
              crossed += 1;
              reach = Math.min(8, reach + 2);
            }
          }
          const lineEnemies = [];
          for (let step = 1; step <= reach; step++) {
            const p = { 列: u.位置.列 + dir.dx * step, 行: u.位置.行 + dir.dy * step };
            if (!inBounds(p)) break;
            const en = (this._场?.单位 || []).find(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) && v.位置.列 === p.列 && v.位置.行 === p.行);
            if (en) lineEnemies.push(en);
          }
          for (const en of lineEnemies) {
            this._伤害({
              类型: '造成伤害', 伤害类型: '魔法', 数值来源: '魔攻', 威力: 1.35, 元素: '暗', 段数: 1, 可暴击: true
            }, u, en, ctx);
            this._oregairuStagger(en, 14, u);
            if (crossed > 0 && 存活(en)) this._harunoApplyFlaw(u, en, 1);
          }
        }
        if (id === 'skill-haruno-velvet-charm' && primary) {
          this._oregairuFocus(u, 12);
          if (存活(primary)) {
            const isBoss = !!(primary.isBoss || primary.首领 || primary.体型 > 1);
            if (isBoss) this._oregairuMark(primary, '心神动摇', 2, [], u, true);
            else this._oregairuMark(primary, '魅惑', 1, [], u, true);
          }
        }
        if (id === 'skill-haruno-mirror-step') {
          this._oregairuFocus(u, 8);
          const mirrors = this._harunoActiveMirrors(u);
          if (mirrors.length && u.位置) {
            const origin = { 列: u.位置.列, 行: u.位置.行 };
            let targetMirror = mirrors[0];
            if (落点) targetMirror = mirrors.reduce((a, b) => mdist(a, 落点) <= mdist(b, 落点) ? a : b);
            const dest = { 列: targetMirror.列, 行: targetMirror.行 };
            const list = this._場HarunoMirrorsEnsure();
            const idx = list.indexOf(targetMirror);
            if (idx >= 0) list.splice(idx, 1);
            if (!this._oregairuIsOccupied(dest)) u.位置 = dest;
            else {
              const alt = this._oregairuFindAdjacentFree(dest, origin);
              if (alt) u.位置 = alt;
            }
            this._harunoPlaceMirrorAt(u, origin, 3, false);
          }
          const st = this._数值(u);
          this._oregairuShield(u, u, st.最大生命 * 0.14 + st.魔攻 * 0.45, '镜纱护盾', 2);
          this._oregairuMark(u, '镜纱护盾', 2, [], u, false);
          u.harunoNextCritBoost = 0.20;
        }
        if (id === 'skill-haruno-shatter-bloom') {
          this._oregairuFocus(u, 10);
          const mirrors = [...this._harunoActiveMirrors(u)];
          const hitCounts = new Map();
          for (const m of mirrors) {
            const area = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) && cheb(v, m) <= 1);
            for (const en of area) {
              const prev = hitCounts.get(en.出场称呼) || 0;
              hitCounts.set(en.出场称呼, prev + 1);
              const mult = prev === 0 ? 1.30 : 1.30 * 0.70;
              this._伤害({
                类型: '造成伤害', 伤害类型: '魔法', 数值来源: '魔攻', 威力: mult, 元素: '暗', 段数: 1, 可暴击: true
              }, u, en, { 技能: s, 攻击者: u, 目标: [en], 来源类别: '主动技能', _isHarunoMirrorVolley: true });
              this._oregairuStagger(en, 14, u);
            }
            m.turns -= 1;
            if (m.turns <= 0) {
              const list = this._場HarunoMirrorsEnsure();
              const idx = list.indexOf(m);
              if (idx >= 0) list.splice(idx, 1);
              this._oregairuMp(u, 10);
            }
          }
        }
        if (id === 'skill-haruno-curtain-call') {
          this._oregairuFocus(u, 8);
          const ally = (ctx?.目标 || []).find(v => v && v.阵营 === u.阵营 && 存活(v)) || u;
          this._oregairuMark(ally, '特等席主角', 2, [], u, false);
          for (const m of this._harunoActiveMirrors(u)) m.turns = 3;
        }
        if (id === 'skill-haruno-unmask-refraction' && primary) {
          this._oregairuFocus(u, 8);
          if (存活(primary)) {
            const posBuf = (primary.状态 || []).find(st => st.生效 && !st.负面);
            if (posBuf) this._解除?.(primary, posBuf);
            this._harunoApplyFlaw(u, primary, 1);
            if (ctx?._harunoFriendlyMirrors?.length) {
              const others = (this._场?.单位 || []).filter(v => v !== primary && v.阵营 !== u.阵营 && 存活(v) && 在场(v) && mdist(v, primary) <= 2);
              const subTarget = others[0] || primary;
              const subMult = others[0] ? 0.65 : 0.45;
              this._伤害({
                类型: '造成伤害', 伤害类型: '魔法', 数值来源: '魔攻', 威力: subMult, 元素: '暗', 段数: 1, 可暴击: true
              }, u, subTarget, { 技能: s, 攻击者: u, 目标: [subTarget], 来源类别: '追击', _isHarunoMirrorVolley: true });
            }
          }
        }
        if (id === 'ult-haruno-crimson-kaleidoscope') {
          const center = primary?.位置 || 落点 || u.位置;
          const mirrors = this._harunoActiveMirrors(u);
          const mult = 1.75 + mirrors.length * 0.45;
          const area = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) && cheb(v, center) <= 1);
          for (const en of area) {
            this._伤害({
              类型: '造成伤害', 伤害类型: '魔法', 数值来源: '魔攻', 威力: mult, 元素: '暗', 段数: 1, 可暴击: true
            }, u, en, ctx);
            this._oregairuStagger(en, 24, u);
            if (存活(en)) {
              this._harunoApplyFlaw(u, en, 2);
              this._oregairuMark(en, '镜缚', 2, [], u, true);
            }
          }
          for (const m of this._harunoActiveMirrors(u)) m.turns = 3;
          const curMirrors = this._harunoActiveMirrors(u);
          if (curMirrors.length < 2) {
            const offsets = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            for (const [dx, dy] of offsets) {
              if (this._harunoActiveMirrors(u).length >= 2) break;
              const p = { 列: center.列 + dx, 行: center.行 + dy };
              if (inBounds(p) && !this._harunoActiveMirrors(u).some(m => m.列 === p.列 && m.行 === p.行)) {
                this._harunoPlaceMirrorAt(u, p, 3, false);
              }
            }
          }
          u.harunoUltBoostTurns = 1;
          if (u.oregairuLove) {
            const player = this._oregairuAlly(u, 'player');
            if (player && mdist(u, player) <= 4) {
              this._oregairuMark(player, '特等席主角', 1, [], u, false);
            }
          }
        }
        if ((s.用途 === '攻击' || s.用途 === '必杀') && (u.harunoMeter || 0) >= 4 && primary && 存活(primary) && !ctx?._isHarunoMirrorVolley) {
          const spend = u.oregairuRelic ? 3 : 4;
          u.harunoMeter = Math.max(0, u.harunoMeter - spend);
          const mirrors = this._harunoActiveMirrors(u);
          for (const m of mirrors) {
            if (!存活(primary)) break;
            this._伤害({
              类型: '造成伤害', 伤害类型: '魔法', 数值来源: '魔攻', 威力: 0.50, 穿透: 0.35, 元素: '暗', 段数: 1, 可暴击: true
            }, u, primary, {
              技能: { id: 'haruno-full-mirror-volley', 名称: '尽在掌握·群镜补射', 元素: '暗', 可暴击: true },
              攻击者: u,
              目标: [primary],
              来源类别: '追击',
              _isHarunoMirrorVolley: true
            });
          }
        }
      }

      // === 4. 川崎沙希 (char-saki) ===
      if (u.档案ID === SAKI) {
        const targets = (ctx?.命中单位?.length ? ctx.命中单位 : (ctx?.目标 || [])).filter(t => t && t.阵营 !== u.阵营);
        const primary = targets[0] || null;
        const stats = this._数值(u);

        // 02 Passive: first active skill costing >= 10 MP per turn refunds 4 MP
        if ((s.资源消耗?.魔力 || 0) >= 10 && u.sakiMpRefundTurn !== turn) {
          u.sakiMpRefundTurn = turn;
          this._oregairuMp(u, 4);
        }

        // Basic attack: 双刃寒切 (+5 focus, +4 MP, +1 霜痕, first hit/turn +1 寒锋刻度)
        if (id === 'basic-saki-twin-frost' || s.名称 === '普通武器攻击') {
          this._oregairuFocus(u, 5);
          this._oregairuMp(u, 4);
          if (primary && 存活(primary)) this._sakiApplyFrost(u, primary, 1);
          if (u.sakiBasicUsedTurn !== turn) {
            u.sakiBasicUsedTurn = turn;
            this._sakiAddMeter(u, 1);
          }
        }

        // 03 Exclusive Skill (slotCost: 0): 交叉清算 · 冰刃回斩
        if (id === 'char-saki-cross-reckon' && primary) {
          const baseCost = ((u.sakiMeter || 0) >= 4 && u.oregairuRelic) ? 1 : 2;
          const discount = (u.sakiDiscountCrossTurn === turn) ? 1 : 0;
          const cost = Math.max(0, baseCost - discount);
          if (discount) u.sakiDiscountCrossTurn = -1;
          if ((u.sakiMeter || 0) >= cost) {
            this._sakiAddMeter(u, -cost);
            // Slide adjacent if at distance 2
            if (u.位置 && primary.位置 && mdist(u, primary) === 2) {
              const adj = this._oregairuFindAdjacentFree(primary.位置, u.位置);
              if (adj) u.位置 = adj;
            }
            this._伤害({
              类型: '造成伤害', 伤害类型: '物理', 数值来源: '攻击', 威力: 1.05, 元素: '冰', 段数: 1, 可暴击: true
            }, u, primary, ctx);
            this._oregairuStagger(primary, 6, u);
            const stacks = this._sakiDetonateFrost(u, primary);
            if (stacks > 0) {
              const perDmg = u.oregairuRelic ? 0.45 : 0.35;
              const perShield = u.oregairuRelic ? 0.14 : 0.10;
              if (存活(primary)) {
                this._伤害({
                  类型: '造成伤害', 伤害类型: '物理', 数值来源: '攻击', 威力: stacks * perDmg, 元素: '冰', 段数: 1, 可暴击: true
                }, u, primary, { 技能: { id: 'saki-frost-detonate', 名称: '霜痕引爆', 元素: '冰' }, 攻击者: u, 目标: [primary], 来源类别: '追击' });
              }
              const shAmt = Math.round(stats.攻击 * stacks * perShield);
              this._oregairuShield(u, u, shAmt, '寒霜护盾', 2);
              this._oregairuFocus(u, stacks * 4);
              // Love artifact: share 50% frost shield + 6 focus to player (1/round)
              if (u.oregairuLove && u.sakiLoveRound !== round) {
                const player = this._oregairuAlly(u, 'player');
                if (player) {
                  u.sakiLoveRound = round;
                  this._oregairuShield(u, player, Math.round(shAmt * 0.50), '寒霜护盾', 2);
                  this._oregairuFocus(player, 6);
                }
              }
            }
          }
        }

        // Skill 1: 双锋并剪 · 寒刃二连 (damage in 效果)
        if (id === 'skill-saki-twin-shears') {
          if (primary && 存活(primary)) this._sakiApplyFrost(u, primary, 2);
          this._sakiAddMeter(u, 1);
          this._oregairuFocus(u, 6);
        }

        // Skill 2: 踏霜疾进 · 破冰突刺
        if (id === 'skill-saki-frost-dash' && primary) {
          if (u.位置 && primary.位置 && mdist(u, primary) > 1) {
            const adj = this._oregairuFindAdjacentFree(primary.位置, u.位置);
            if (adj) u.位置 = adj;
          }
          const hasShield = (primary._护盾 || []).some(sh => (sh.数值 || 0) > 0);
          const mult = hasShield ? 1.65 * 1.40 : 1.65;
          this._伤害({
            类型: '造成伤害', 伤害类型: '物理', 数值来源: '攻击', 威力: mult, 元素: '冰', 段数: 1, 可暴击: true
          }, u, primary, ctx);
          this._oregairuStagger(primary, 16, u);
          if (存活(primary)) {
            this._sakiApplyFrost(u, primary, 1);
            this._oregairuMark(primary, '冰刃破甲', 2, [
              { 类型: '属性修正', 属性: '防御', 计算方式: '增加比例', 叠加类别: '独立增益', 数值: -0.15 }
            ], u, true);
          }
          this._sakiAddMeter(u, 1);
          this._oregairuFocus(u, 8);
        }

        // Skill 3: 针脚加固 · 冰纹护幕
        if (id === 'skill-saki-reinforced-seam') {
          const ally = (ctx?.目标 || []).find(v => v && v.阵营 === u.阵营 && 存活(v)) || u;
          const aStats = this._数值(ally);
          const shVal = Math.round(stats.攻击 * 0.70 + aStats.最大生命 * 0.10);
          this._oregairuShield(u, ally, shVal, '密缝冰甲', 2);
          this._oregairuCleanse(ally, 1);
          if (ally !== u) {
            this._oregairuShield(u, u, Math.round(shVal * 0.50), '密缝冰甲', 2);
            this._oregairuFocus(u, 8);
            // Bond with Shizuka
            if (ally.档案ID === SHIZUKA && u.sakiBondShizukaRound !== round) {
              u.sakiBondShizukaRound = round;
              this._oregairuMp(u, 4);
              this._oregairuMp(ally, 4);
              this._sakiAddMeter(u, 1);
            }
          }
          this._oregairuMark(u, '密缝冰甲', 1, [], u, false);
        }

        // Skill 4: 冰弧扫荡 · 凛冬旋斩 (3×3 around self)
        if (id === 'skill-saki-winter-sweep') {
          const area = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) && cheb(v, u) <= 1);
          for (const en of area) {
            this._伤害({
              类型: '造成伤害', 伤害类型: '物理', 数值来源: '攻击', 威力: 1.35, 元素: '冰', 段数: 1, 可暴击: true
            }, u, en, ctx);
            this._oregairuStagger(en, 12, u);
            if (存活(en)) this._sakiApplyFrost(u, en, 1);
          }
          this._oregairuFocus(u, Math.min(16, area.length * 4));
          this._sakiAddMeter(u, 1);
          if (area.length >= 2) u.当前移动额度 = (u.当前移动额度 || 0) + 1;
        }

        // Skill 5: 明账追讨 · 零度断脉
        if (id === 'skill-saki-zero-reckoning' && primary) {
          const isDebtor = u.sakiDebtorsRound === round && !!u.sakiDebtors?.[primary.出场称呼];
          const cond = (primary.sakiFrostStacks || 0) >= 2 || (primary.失衡值 || 0) >= (primary.失衡上限 || 100) || isDebtor;
          this._伤害({
            类型: '造成伤害', 伤害类型: '物理', 数值来源: '攻击', 威力: 0.95, 穿透: 0.20, 元素: '冰', 段数: 2, 可暴击: true,
            暴击率修正: cond ? 0.25 : 0, 暴击伤害修正: cond ? 0.25 : 0
          }, u, primary, ctx);
          this._oregairuStagger(primary, 18, u);
          if (存活(primary)) this._sakiApplyFrost(u, primary, 1);
          this._sakiAddMeter(u, 1);
          this._oregairuFocus(u, 8);
          if ((!存活(primary) || primary.濒死) && u.sakiKillApTurn !== turn) {
            u.sakiKillApTurn = turn;
            u.当前行动点 = (u.当前行动点 || 0) + 1;
          }
        }

        // Skill 6: 霜幕截击 · 绝对冷静
        if (id === 'skill-saki-frost-parry') {
          this._sakiAddMeter(u, 1);
          this._oregairuShield(u, u, Math.round(stats.攻击 * 0.45), '寒霜护盾', 2);
          this._oregairuCleanse(u, 1);
          this._oregairuMark(u, '绝对冷静', 2, [], u, false);
          u.sakiDiscountCrossTurn = turn;
        }

        // Ultimate: 霜刃终账 · 极冰六连星
        if (id === 'ult-saki-frost-final-ledger' && primary) {
          if (u.位置 && primary.位置 && mdist(u, primary) > 1) {
            const adj = this._oregairuFindAdjacentFree(primary.位置, u.位置);
            if (adj) u.位置 = adj;
          }
          let counted = 0;
          if ((u.sakiMeter || 0) >= 2) {
            counted = Math.min(4, u.sakiMeter);
            const spend = (counted >= 4 && u.oregairuRelic) ? 3 : counted;
            this._sakiAddMeter(u, -spend);
          }
          const multBonus = 1 + counted * 0.08;
          // 5×38% + 1×70% = 260%
          this._伤害({
            类型: '造成伤害', 伤害类型: '物理', 数值来源: '攻击', 威力: 0.38 * multBonus, 穿透: 0.25, 元素: '冰', 段数: 5, 可暴击: true
          }, u, primary, ctx);
          if (存活(primary)) {
            this._伤害({
              类型: '造成伤害', 伤害类型: '物理', 数值来源: '攻击', 威力: 0.70 * multBonus, 穿透: 0.25, 元素: '冰', 段数: 1, 可暴击: true
            }, u, primary, ctx);
          }
          this._oregairuStagger(primary, 24, u);
          if (counted >= 2) {
            const stacks = this._sakiDetonateFrost(u, primary);
            const splashMult = Math.min(1.65, 0.90 + stacks * 0.25);
            const others = (this._场?.单位 || []).filter(v => v !== primary && v.阵营 !== u.阵营 && 存活(v) && 在场(v) && cheb(v, primary) <= 1);
            for (const en of others) {
              this._伤害({
                类型: '造成伤害', 伤害类型: '物理', 数值来源: '攻击', 威力: splashMult, 元素: '冰', 段数: 1, 可暴击: true
              }, u, en, { 技能: { id: 'saki-ult-splash', 名称: '极冰终账·溅射', 元素: '冰' }, 攻击者: u, 目标: [en], 来源类别: '追击' });
              this._oregairuStagger(en, 10, u);
              if (存活(en)) this._sakiApplyFrost(u, en, 1);
            }
          }
          this._oregairuShield(u, u, Math.round(stats.攻击 * 0.80), '极冰护幕', 2);
          // Reset 03 CD
          if (u.冷却) {
            u.冷却['char-saki-cross-reckon'] = 0;
            u.冷却['交叉清算 · 冰刃回斩'] = 0;
          }
        }
      }

      // === 5. 一色彩羽 (char-iroha) ===
      if (u.档案ID === IROHA) {
        const enemyTargets = (ctx?.命中单位?.length ? ctx.命中单位 : (ctx?.目标 || [])).filter(t => t && t.阵营 !== u.阵营);
        const primaryEnemy = enemyTargets[0] || null;
        const allyTarget = (ctx?.目标 || []).find(v => v && v.阵营 === u.阵营 && 存活(v)) || null;
        const stats = this._数值(u);

        // 02 Passive: first hit per turn on an unacted enemy -> +6 stagger +5 focus
        if ((s.用途 === '攻击' || s.用途 === '必杀') && primaryEnemy && 存活(primaryEnemy) && u.irohaUnactedHitTurn !== turn) {
          u.irohaUnactedHitTurn = turn;
          this._oregairuStagger(primaryEnemy, 6, u);
          this._oregairuFocus(u, 5);
        }

        // Basic attack: 轻扇试风 (+5 focus, +5 MP, first hit/turn +1 chip)
        if (id === 'basic-iroha-fan-breeze' || s.名称 === '普通武器攻击') {
          this._oregairuFocus(u, 5);
          this._oregairuMp(u, 5);
          if (u.irohaBasicUsedTurn !== turn) {
            u.irohaBasicUsedTurn = turn;
            this._irohaAddMeter(u, 1);
          }
        }

        // 03 Exclusive Skill (slotCost: 0): 改约发卡 · 蝶风分红
        if (id === 'char-iroha-pact-dividend') {
          const targetAlly = (allyTarget && allyTarget !== u) ? allyTarget : (this._场?.单位 || []).find(v => v !== u && v.阵营 === u.阵营 && 存活(v) && 在场(v));
          if (targetAlly) {
            const hasSenpai = !!this._irohaGetSenpai(u);
            const cost = ((u.irohaMeter || 0) >= 4 && u.oregairuRelic) ? 1 : 2;
            const canDividend = (u.irohaMeter || 0) >= cost;
            if (!hasSenpai && !canDividend) {
              // Free bind without dividend
              this._irohaSetSenpai(u, targetAlly);
            } else if (canDividend) {
              this._irohaAddMeter(u, -cost);
              this._irohaSetSenpai(u, targetAlly);
              const shMult = u.oregairuRelic ? 1.40 : 1.15;
              this._oregairuShield(u, targetAlly, Math.round(stats.魔攻 * shMult), '蝶风护盾', 2);
              this._oregairuCleanse(targetAlly, 1);
              this._oregairuFocus(targetAlly, 18);
              this._oregairuMp(targetAlly, 12);
              this._oregairuMark(targetAlly, '等价分红', 1, [], u, false);
              this._oregairuMp(u, 8);
              // Step back 1 tile away from nearest enemy
              const enemies = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v));
              if (enemies.length && u.位置) {
                const nearest = enemies.reduce((a, b) => mdist(u, a) <= mdist(u, b) ? a : b);
                const dx = Math.sign(u.位置.列 - nearest.位置.列), dy = Math.sign(u.位置.行 - nearest.位置.行);
                const back = { 列: u.位置.列 + (dx || 0), 行: u.位置.行 + (dx ? 0 : (dy || 1)) };
                if (inBounds(back) && !this._oregairuIsOccupied(back) && !this._墙?.(back)) u.位置 = back;
              }
              if (u.oregairuLove && targetAlly.档案ID === 'player' && u.irohaLoveRound !== round) {
                u.irohaLoveRound = round;
                this._oregairuFocus(u, 8);
              }
            }
          }
        }

        // Skill 1: 蝶扇扰阵 · 好人卡旋风 (damage in 效果)
        if (id === 'skill-iroha-friendzone-gust' && primaryEnemy) {
          if (存活(primaryEnemy)) {
            this._oregairuMark(primaryEnemy, '被发卡了', 2, [], u, true);
            const senpai = this._irohaGetSenpai(u);
            const nearOrHitSenpai = senpai && (mdist(primaryEnemy, senpai) <= 1 || (senpai._irohaHitByRound === round && senpai._irohaHitBy === primaryEnemy.出场称呼));
            if (nearOrHitSenpai) {
              this._oregairuMark(primaryEnemy, '被发卡破防', 2, [], u, true);
            }
          }
          this._irohaAddMeter(u, 1);
          this._oregairuFocus(u, 6);
        }

        // Skill 2: 前辈拜托啦 · 焦点推流
        if (id === 'skill-iroha-please-senpai') {
          const targetAlly = allyTarget || this._irohaGetSenpai(u) || u;
          u.irohaTempApRound = u.irohaTempApRound || {};
          if (u.irohaTempApRound[targetAlly.出场称呼] !== round) {
            u.irohaTempApRound[targetAlly.出场称呼] = round;
            targetAlly.当前行动点 = (targetAlly.当前行动点 || 0) + 1;
          }
          this._oregairuMark(targetAlly, '被寄予厚望', 2, [], u, false);
          const senpai = this._irohaGetSenpai(u);
          if (senpai && targetAlly.出场称呼 === senpai.出场称呼) {
            const res = this._oregairuHeal(u, targetAlly, Math.round(stats.魔攻 * 0.80), '前辈拜托啦');
            if (res.overheal > 0) this._oregairuShield(u, targetAlly, res.overheal, '蝶风护盾', 2);
            this._irohaAddMeter(u, 1);
            this._oregairuFocus(u, 8);
          }
        }

        // Skill 3: 顺手甩锅 · 蝶影脱身
        if (id === 'skill-iroha-pass-the-buck' && primaryEnemy) {
          const senpai = this._irohaGetSenpai(u);
          let transferred = 0;
          for (const src of [u, senpai]) {
            if (!src || transferred >= 2) continue;
            const negs = (src.状态 || []).filter(st => st.生效 && st.负面 && st.名称 !== '濒死');
            for (const st of negs) {
              if (transferred >= 2) break;
              if (typeof this._解除 === 'function') this._解除(src, st);
              else st.生效 = false;
              this._oregairuMark(primaryEnemy, st.名称, Math.max(1, st.剩余回合 || 1), st.效果 || [], u, true);
              transferred += 1;
            }
          }
          this._伤害({
            类型: '造成伤害', 伤害类型: '魔法', 数值来源: '魔攻', 威力: 1.05, 元素: '风', 段数: 1, 可暴击: true
          }, u, primaryEnemy, ctx);
          this._oregairuStagger(primaryEnemy, 10, u);
          if (存活(primaryEnemy)) this._oregairuMark(primaryEnemy, '替罪背锅', 2, [], u, true);
          this._oregairuMark(u, '蝶影脱身', 1, [], u, false);
          this._irohaAddMeter(u, 1);
        }

        // Skill 4: 风雅谈判 · 蝶舞群扰 (3×3)
        if (id === 'skill-iroha-butterfly-breeze') {
          const center = primaryEnemy?.位置 || 落点 || u.位置;
          const area = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) && cheb(v, center) <= 1);
          for (const en of area) {
            this._伤害({
              类型: '造成伤害', 伤害类型: '魔法', 数值来源: '魔攻', 威力: 1.30, 元素: '风', 段数: 1, 可暴击: true
            }, u, en, ctx);
            this._oregairuStagger(en, 14, u);
            if (存活(en)) {
              const posBuf = (en.状态 || []).find(st => st.生效 && !st.负面);
              if (posBuf) this._解除?.(en, posBuf);
              this._oregairuMark(en, '节奏大乱', 2, [], u, true);
              // Push 1 tile away from Iroha
              if (u.位置 && en.位置) {
                const dx = Math.sign(en.位置.列 - u.位置.列), dy = Math.sign(en.位置.行 - u.位置.行);
                const pushed = { 列: en.位置.列 + dx, 行: en.位置.行 + dy };
                if (inBounds(pushed) && !this._oregairuIsOccupied(pushed) && !this._墙?.(pushed)) en.位置 = pushed;
              }
            }
          }
          this._irohaAddMeter(u, 1);
          this._oregairuFocus(u, Math.min(16, area.length * 4));
        }

        // Skill 5: 拼单补给 · 等价回扣
        if (id === 'skill-iroha-group-buy') {
          const senpai = this._irohaGetSenpai(u);
          const group = senpai ? [u, senpai] : [u];
          for (const a of group) {
            const res = this._oregairuHeal(u, a, Math.round(stats.魔攻 * 1.30), '拼单补给');
            if (res.overheal > 0) this._oregairuShield(u, a, res.overheal, '蝶风护盾', 2);
            this._oregairuMp(a, 16);
            this._oregairuFocus(a, 15);
            this._oregairuMark(a, '拼单减伤', 1, [], u, false);
          }
          this._irohaAddMeter(u, 1);
        }

        // Skill 6: 临时改价 · 双重筹码
        if (id === 'skill-iroha-renegotiate') {
          this._irohaAddMeter(u, 2);
          if (u.冷却) {
            u.冷却['char-iroha-pact-dividend'] = 0;
            u.冷却['改约发卡 · 蝶风分红'] = 0;
          }
          const targetAlly = allyTarget || this._irohaGetSenpai(u) || u;
          if (targetAlly.冷却) {
            for (const k of Object.keys(targetAlly.冷却)) {
              if (targetAlly.冷却[k] > 0) targetAlly.冷却[k] = Math.max(0, targetAlly.冷却[k] - 1);
            }
          }
          targetAlly._irohaRenegCritTurn = turn;
        }

        // Ultimate: 金蝶满席 · 前辈全权委托
        if (id === 'ult-iroha-golden-butterfly-mandate') {
          const center = primaryEnemy?.位置 || 落点 || u.位置;
          const area = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) && cheb(v, center) <= 1);
          for (const en of area) {
            this._伤害({
              类型: '造成伤害', 伤害类型: '魔法', 数值来源: '魔攻', 威力: 1.65, 元素: '风', 段数: 1, 可暴击: true
            }, u, en, ctx);
            this._oregairuStagger(en, 20, u);
            if (存活(en)) {
              let dispelled = 0;
              for (const st of [...(en.状态 || [])]) {
                if (st.生效 && !st.负面 && dispelled < 2) {
                  this._解除?.(en, st);
                  dispelled += 1;
                }
              }
              this._oregairuMark(en, '全额记账', 2, [], u, true);
            }
          }
          let counted = 0;
          if ((u.irohaMeter || 0) >= 2) {
            counted = Math.min(4, u.irohaMeter);
            const spend = (counted >= 4 && u.oregairuRelic) ? 3 : counted;
            this._irohaAddMeter(u, -spend);
          }
          const senpai = this._irohaGetSenpai(u) || (this._场?.单位 || []).find(v => v !== u && v.阵营 === u.阵营 && 存活(v));
          if (senpai) {
            const res = this._oregairuHeal(u, senpai, Math.round(stats.魔攻 * 1.60), '金蝶满席');
            if (res.overheal > 0) this._oregairuShield(u, senpai, res.overheal, '蝶风护盾', 2);
            this._oregairuFocus(senpai, 30);
            this._oregairuMp(senpai, 25);
            senpai.当前行动点 = (senpai.当前行动点 || 0) + 1;
            senpai.irohaUltFinalBonus = 0.25 + counted * 0.05;
            this._oregairuMark(senpai, '王牌前辈', 2, [], u, false);
            if (counted >= 3) {
              this._oregairuMark(senpai, '免控护幕', 1, [], u, false);
            }
          }
        }
      }

      // === 6. 由比滨结衣 (char-yui) ===
      if (u.档案ID === YUI) {
        const enemyTargets = (ctx?.命中单位?.length ? ctx.命中单位 : (ctx?.目标 || [])).filter(t => t && t.阵营 !== u.阵营);
        const primaryEnemy = enemyTargets[0] || null;
        const allyTarget = (ctx?.目标 || []).find(v => v && v.阵营 === u.阵营 && 存活(v)) || null;
        const stats = this._数值(u);

        // Basic attack: 暖阳花芒 (+5 focus, +5 MP, first hit/turn heals lowest-HP ally within 4 tiles for 30% MAG + 1 petal)
        if (id === 'basic-yui-sunflower-ray' || s.名称 === '普通武器攻击') {
          this._oregairuFocus(u, 5);
          this._oregairuMp(u, 5);
          if (u.yuiBasicUsedTurn !== turn) {
            u.yuiBasicUsedTurn = turn;
            const allies4 = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && 存活(v) && 在场(v) && mdist(u, v) <= 4);
            if (allies4.length) {
              const lowest = allies4.reduce((a, b) => {
                const ra = (a.当前资源?.生命 || 0) / Math.max(1, this._数值(a).最大生命 || 1);
                const rb = (b.当前资源?.生命 || 0) / Math.max(1, this._数值(b).最大生命 || 1);
                return ra <= rb ? a : b;
              });
              this._yuiHealUnit(u, lowest, 0.30, '暖阳花芒', 0.50, '暖阳薄盾', false);
            }
            this._yuiAddPetals(u, 1);
          }
        }

        // 03 Exclusive Skill (slotCost: 0): 快退到我这边 · 暖阳花冠
        if (id === 'char-yui-sunflower-rescue') {
          const targetAlly = allyTarget || u;
          const cost = ((u.yuiPetals || 0) >= 4 && u.oregairuRelic) ? 1 : 2;
          if ((u.yuiPetals || 0) >= cost) {
            this._yuiAddPetals(u, -cost);
            const tMax = this._数值(targetAlly).最大生命 || 100;
            const wasLow = (targetAlly.当前资源?.生命 ?? tMax) / tMax < 0.60;
            this._yuiHealUnit(u, targetAlly, 1.25, '快退到我这边');
            this._oregairuCleanse(targetAlly, 2);
            this._oregairuFocus(targetAlly, 12);
            if (wasLow && targetAlly !== u && u.位置 && mdist(u, targetAlly) > 1) {
              const safe = this._oregairuFindAdjacentFree(u.位置, targetAlly.位置);
              if (safe) targetAlly.位置 = safe;
            }
            this._oregairuMark(targetAlly, '向日葵花冠', 2, [], u, false);
          }
        }

        // Skill 1: 呀哈喽 · 暖阳招手
        if (id === 'skill-yui-yahallo-heal') {
          const targetAlly = allyTarget || u;
          this._yuiHealUnit(u, targetAlly, 1.45, '呀哈喽·暖阳招手');
          this._oregairuCleanse(targetAlly, 1);
          this._oregairuFocus(u, 8);
          this._oregairuFocus(targetAlly, 4);
          this._yuiAddPetals(u, 1);
        }

        // Skill 2: 焦边小麦饼干 · 分你一块 (3×3)
        if (id === 'skill-yui-warm-biscuit') {
          const center = allyTarget?.位置 || 落点 || u.位置;
          const area = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && 存活(v) && 在场(v) && cheb(v, center) <= 1);
          for (const a of area) {
            this._yuiHealUnit(u, a, 1.05, '焦边小麦饼干');
            this._oregairuMark(a, '暖烘烘', 2, [], u, false);
          }
          this._oregairuFocus(u, 8);
          this._yuiAddPetals(u, 1);
        }

        // Skill 3: 花冠微光 · 驱邪光箭 (damage in 效果)
        if (id === 'skill-yui-sunbeam-bolt') {
          if (primaryEnemy && 存活(primaryEnemy)) {
            this._oregairuMark(primaryEnemy, '暖光目眩', 2, [], u, true);
          }
          const allies3 = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && 存活(v) && 在场(v) && mdist(u, v) <= 3);
          if (allies3.length) {
            const lowest = allies3.reduce((a, b) => {
              const ra = (a.当前资源?.生命 || 0) / Math.max(1, this._数值(a).最大生命 || 1);
              const rb = (b.当前资源?.生命 || 0) / Math.max(1, this._数值(b).最大生命 || 1);
              return ra <= rb ? a : b;
            });
            this._yuiHealUnit(u, lowest, 0.65, '花冠微光');
          }
          this._oregairuFocus(u, 6);
          this._yuiAddPetals(u, 1);
        }

        // Skill 4: 别吵啦 · 温柔圆场 (3×3)
        if (id === 'skill-yui-gentle-mediation') {
          const center = allyTarget?.位置 || 落点 || u.位置;
          const area = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && 存活(v) && 在场(v) && cheb(v, center) <= 1);
          let totalCleansed = 0;
          for (const a of area) {
            totalCleansed += this._oregairuCleanse(a, 2);
            this._oregairuShield(u, a, Math.round(stats.魔攻 * 1.05 * 1.12), '温柔圆场', 2);
            this._oregairuMark(a, '温柔圆场', 2, [], u, false);
            this._oregairuMark(a, '被惦记着', 1, [], u, false);
          }
          const refund = Math.min(16, totalCleansed * 4);
          if (refund > 0) {
            this._oregairuFocus(u, refund);
            this._oregairuMp(u, refund);
          }
          this._yuiAddPetals(u, 1);
        }

        // Skill 5: 药水全在这里 · 紧急输血
        if (id === 'skill-yui-emergency-potion') {
          const targetAlly = allyTarget || u;
          this._yuiHealUnit(u, targetAlly, 1.70, '紧急输血');
          this._oregairuMark(targetAlly, '绝不松手', 1, [], u, false);
          this._oregairuFocus(targetAlly, 4);
          this._yuiAddPetals(u, 1);
        }

        // Skill 6: 向日葵花田 · 暖光阵地 (3T non-blocking 3×3 field)
        if (id === 'skill-yui-sunflower-field') {
          const center = 落点 || allyTarget?.位置 || u.位置;
          if (center && inBounds(center)) {
            const list = this._yuiFieldsEnsure();
            // Replace previous field owned by this Yui
            for (let i = list.length - 1; i >= 0; i--) {
              if (list[i].owner === u.出场称呼) list.splice(i, 1);
            }
            list.push({
              id: `yui-field-${Date.now()}`,
              owner: u.出场称呼,
              ownerId: u.档案ID,
              阵营: u.阵营,
              列: center.列,
              行: center.行,
              turns: 3,
              mag: stats.魔攻
            });
            this._事件({ 类型: '展开花田', 行动者: u.出场称呼, 位置: { 列: center.列, 行: center.行 }, 持续回合: 3 });
          }
          this._yuiAddPetals(u, 1);
        }

        // Ultimate: 向日葵满开 · 大家都要回家
        if (id === 'ult-yui-sunflower-bloom') {
          let counted = 0;
          if ((u.yuiPetals || 0) >= 2) {
            counted = Math.min(4, u.yuiPetals);
            const spend = (counted >= 4 && u.oregairuRelic) ? 3 : counted;
            this._yuiAddPetals(u, -spend);
          }
          const mult = 1.90 * (1 + counted * 0.15);
          const allies = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && 存活(v) && 在场(v));
          for (const a of allies) {
            this._yuiHealUnit(u, a, mult, '向日葵满开', 1.00, '满开光盾', true);
            this._oregairuCleanse(a, 99);
            this._oregairuFocus(a, 15);
            this._oregairuMp(a, 15);
            this._oregairuMark(a, '一起回家', 2, [], u, false);
          }
          if (counted >= 3) {
            u.yuiTargetSaveCd = {};
          }
        }
      }

      // === 7. 比企谷小町 (char-komachi) ===
      const _setSkillCd = (unit, sid, val) => {
        if (!unit?.冷却) return;
        unit.冷却[sid] = val;
        const sk = (unit.技能 || []).find(x => x.id === sid);
        if (sk?.名称) unit.冷却[sk.名称] = val;
      };
      const _reduceNonUltCd = (unit, delta = 1) => {
        if (!unit?.冷却) return;
        const ultNames = new Set((unit.技能 || []).filter(sk => sk.id?.startsWith('ult-') || sk.用途 === '必杀').map(sk => sk.名称));
        for (const k of Object.keys(unit.冷却)) {
          if (!k.startsWith('ult-') && !ultNames.has(k) && unit.冷却[k] > 0) {
            unit.冷却[k] = Math.max(0, unit.冷却[k] - delta);
          }
        }
      };

      if (u.档案ID === KOMACHI) {
        const round = this._场?.轮次 || 1;
        const primary = (ctx?.命中单位?.length ? ctx.命中单位 : (ctx?.目标 || []))[0];
        const stats = this._数值(u);
        if ((id === 'basic-komachi-star-flick' || s.名称 === '普通武器攻击') && u.komachiBasicUsedTurn !== round) {
          u.komachiBasicUsedTurn = round;
          this._komachiAddScore(u, 1);
          const lowest = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && 存活(v) && 在场(v) && 单位距(u, v) <= 3)
            .sort((a, b) => (a.当前资源.魔力 / (this._数值(a).最大魔力 || 1)) - (b.当前资源.魔力 / (this._数值(b).最大魔力 || 1)))[0];
          if (lowest) this._oregairuMp(lowest, 6);
        }
        if (id === 'char-komachi-high-score' && primary) {
          const spend = ((u.komachiScore || 0) >= 5 && u.oregairuRelic) ? 1 : 2;
          if ((u.komachiScore || 0) >= spend) {
            this._komachiAddScore(u, -spend);
            this._oregairuMp(primary, u.oregairuRelic ? 32 : 24);
            this._oregairuFocus(primary, 22);
            _reduceNonUltCd(primary, 1);
            this._oregairuMark(primary, '小町特供', 1, [], u, false);
            if (u.oregairuRelic && u.komachiLastTarget === primary.出场称呼) {
              this._oregairuMark(primary, '并肩站稳', 1, [], u, false);
            }
            u.komachiLastTarget = primary.出场称呼;
          }
        }
        if (id === 'skill-komachi-pocket-potion' && primary) {
          this._oregairuHeal(u, primary, Math.round((stats.魔攻 || 100) * 0.95), '轻装急救');
          this._oregairuMp(primary, 14);
          this._oregairuCleanse(primary, 1);
          this._oregairuMark(primary, '轻盈步伐', 2, [], u, false);
          this._komachiAddScore(u, 1);
          this._oregairuFocus(u, 6);
        }
        if (id === 'skill-komachi-escape-route') {
          const center = 落点 || u.位置;
          const allies = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && 存活(v) && 在场(v) &&
            Math.max(Math.abs(v.位置.列 - center.列), Math.abs(v.位置.行 - center.行)) <= 1);
          for (const a of allies) {
            this._oregairuMark(a, '安全路线', 2, [], u, false);
            this._oregairuFocus(a, 10);
          }
          this._komachiAddScore(u, 1);
        }
        if (id === 'skill-komachi-star-dazzle' && primary) {
          this._oregairuMark(primary, '视线晃花', 2, [], u, true);
          this._komachiAddScore(u, 1);
          this._oregairuFocus(u, 8);
        }
        if (id === 'skill-komachi-group-budget') {
          const center = 落点 || u.位置;
          const allies = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && 存活(v) && 在场(v) &&
            Math.max(Math.abs(v.位置.列 - center.列), Math.abs(v.位置.行 - center.行)) <= 1);
          for (const a of allies) {
            this._oregairuMp(a, 18);
            this._oregairuFocus(a, 14);
            this._oregairuShield(u, a, Math.round((stats.魔攻 || 100) * 0.80), '星纱薄盾', 2);
            this._oregairuMark(a, '性价比拉满', 2, [], u, false);
          }
          this._komachiAddScore(u, 1);
        }
        if (id === 'skill-komachi-tag-along' && primary) {
          this._oregairuShield(u, u, Math.round((stats.魔攻 || 100) * 0.75), '星纱薄盾', 2);
          this._oregairuShield(u, primary, Math.round((stats.魔攻 || 100) * 0.75), '星纱薄盾', 2);
          this._oregairuMark(u, '并肩站稳', 1, [], u, false);
          this._oregairuMark(primary, '并肩站稳', 1, [], u, false);
          this._komachiAddScore(u, 2);
          _setSkillCd(u, 'char-komachi-high-score', 0);
        }
        if (id === 'skill-komachi-star-scatter') {
          this._komachiAddScore(u, 1);
          this._oregairuFocus(u, 6);
          const hits = Math.min(4, (ctx?.命中单位 || []).length || 1);
          const allies = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && 存活(v) && 在场(v) && 单位距(u, v) <= 3);
          for (const a of allies) this._oregairuMp(a, hits * 4);
        }
        if (id === 'ult-komachi-perfect-score') {
          let counted = 0;
          if ((u.komachiScore || 0) >= 2) {
            counted = Math.min(5, u.komachiScore);
            const spend = (counted >= 5 && u.oregairuRelic) ? 4 : counted;
            this._komachiAddScore(u, -spend);
          }
          const allies = (this._场?.单位 || []).filter(v => v.阵营 === u.阵营 && 存活(v) && 在场(v));
          for (const a of allies) {
            this._oregairuMp(a, 35 + counted * 4);
            this._oregairuFocus(a, 30 + counted * 4);
            this._oregairuHeal(u, a, Math.round((stats.魔攻 || 100) * 0.85), '金星满贯');
            _reduceNonUltCd(a, 1);
            this._oregairuMark(a, '满分节奏', 2, [], u, false);
          }
          if (counted >= 4 && allies.length) {
            const top = allies.slice().sort((a, b) => (b.当前资源.专注值 || 0) - (a.当前资源.专注值 || 0))[0];
            if (top) top.当前资源.行动点 = (top.当前资源.行动点 || 0) + 1;
          }
        }
      }

      // === 8. 三浦优美子 (char-yumiko) ===
      if (u.档案ID === YUMIKO) {
        const round = this._场?.轮次 || 1;
        const primary = (ctx?.命中单位?.length ? ctx.命中单位 : (ctx?.目标 || [])).find(t => t && t.阵营 !== u.阵营) || (ctx?.目标 || [])[0];
        const stats = this._数值(u);
        if (id === 'basic-yumiko-ruby-bolt' || s.名称 === '普通武器攻击') {
          if (primary) this._yumikoApplyBrand(u, primary, 1);
          if (u.yumikoBasicUsedTurn !== round) { u.yumikoBasicUsedTurn = round; this._yumikoAddRuby(u, 1); }
        }
        if (id === 'char-yumiko-ruby-verdict' && primary) {
          const spend = ((u.yumikoRuby || 0) >= 4 && u.oregairuRelic) ? 1 : 2;
          if ((u.yumikoRuby || 0) >= spend) {
            this._yumikoAddRuby(u, -spend);
            const brand = (primary.状态 || []).find(st => st.名称 === '炽焰烙印');
            if (brand?.层数) {
              const perLayer = u.oregairuRelic ? 0.70 : 0.55;
              this._造成直伤(u, primary, Math.round((stats.魔攻 || 100) * perLayer * brand.层数), '魔法', '火', '引爆炽焰烙印', { skipOregairuTrigger: true });
              this._oregairuFocus(u, brand.层数 * 4);
              primary.状态 = (primary.状态 || []).filter(st => st.名称 !== '炽焰烙印');
            }
            if (hasStatus(primary, '记仇对象') && 存活(primary)) {
              this._造成直伤(u, primary, Math.round((stats.魔攻 || 100) * 0.65), '魔法', '火', '记仇追爆', { skipOregairuTrigger: true });
            }
          }
        }
        if (id === 'skill-yumiko-twin-corona' && primary) {
          this._yumikoApplyBrand(u, primary, 2);
          this._yumikoAddRuby(u, 1);
          this._oregairuFocus(u, 6);
        }
        if (id === 'skill-yumiko-corona-sigil') {
          const pos = 落点 || primary?.位置;
          if (pos) this._yumikoPlaceSigil(u, pos);
          this._yumikoAddRuby(u, 1);
          this._oregairuFocus(u, 6);
        }
        if (id === 'skill-yumiko-gilded-fall') {
          const pos = 落点 || primary?.位置;
          if (pos) {
            const sigils = this._yumikoSigilsEnsure().filter(sg => sg.owner === u.出场称呼 &&
              Math.max(Math.abs(sg.列 - pos.列), Math.abs(sg.行 - pos.行)) <= 1);
            if (sigils.length) {
              for (const sg of sigils) this._yumikoDetonateSigil(u, sg, true);
              if (u.yumikoDetonateGainTurn !== round) { u.yumikoDetonateGainTurn = round; this._yumikoAddRuby(u, 1); }
              this._oregairuFocus(u, 10);
            }
          }
          this._yumikoAddRuby(u, 1);
        }
        if (id === 'skill-yumiko-vendetta-volley') {
          this._yumikoAddRuby(u, 1);
          this._oregairuFocus(u, 8);
        }
        if (id === 'skill-yumiko-crown-surge') {
          this._yumikoAddRuby(u, 2);
          _setSkillCd(u, 'char-yumiko-ruby-verdict', 0);
          this._oregairuMark(u, '日冕盛怒', 2, [], u, false);
        }
        if (id === 'skill-yumiko-ember-ring') {
          this._yumikoAddRuby(u, 1);
          this._oregairuFocus(u, 8);
        }
        // 双形态必杀共用 3 CD：形态 A 直线大炮（不引爆也不补布 2 技能）
        if (id === 'ult-yumiko-solar-cannon') {
          for(const enemy of new Set(ctx.命中单位||[]))if(enemy.阵营!==u.阵营){
            enemy.状态=enemy.状态.filter(x=>x.名称!=='炽焰烙印')
          }
          _setSkillCd(u, 'ult-yumiko-flame-rain', 3);
          if ((u.yumikoRuby || 0) >= 2) {
            const cnt = Math.min(4, u.yumikoRuby);
            const spend = (cnt >= 4 && u.oregairuRelic) ? 3 : cnt;
            this._yumikoAddRuby(u, -spend);
          }
          _setSkillCd(u, 'char-yumiko-ruby-verdict', 0);
          this._oregairuMark(u, '女王余威', 1, [], u, false);
        }
        // 形态 B 烈焰天雨（引爆或补布 2 技能）
        if (id === 'ult-yumiko-flame-rain') {
          for(const enemy of new Set(ctx.命中单位||[]))if(enemy.阵营!==u.阵营&&存活(enemy))this._yumikoApplyBrand(u,enemy,2)
          _setSkillCd(u, 'ult-yumiko-solar-cannon', 3);
          if ((u.yumikoRuby || 0) >= 2) {
            const cnt = Math.min(4, u.yumikoRuby);
            const spend = (cnt >= 4 && u.oregairuRelic) ? 3 : cnt;
            this._yumikoAddRuby(u, -spend);
          }
          const pos = 落点 || primary?.位置;
          if (pos) {
            const sigils = this._yumikoSigilsEnsure().filter(sg => sg.owner === u.出场称呼 &&
              Math.max(Math.abs(sg.列 - pos.列), Math.abs(sg.行 - pos.行)) <= 1);
            if (sigils.length) {
              for (const sg of sigils) this._yumikoDetonateSigil(u, sg, true);
            } else {
              this._yumikoPlaceSigil(u, pos);
            }
            this._yumikoRainsEnsure().push({ owner: u.出场称呼, 列: pos.列, 行: pos.行, turns: 2 });
          }
          _setSkillCd(u, 'char-yumiko-ruby-verdict', 0);
          this._oregairuMark(u, '女王余威', 1, [], u, false);
        }
      }

      // === 9. 雪之下雪乃 (char-yukino) ===
      if (u.档案ID === YUKINO) {
        const round = this._场?.轮次 || 1;
        const primary = (ctx?.命中单位?.length ? ctx.命中单位 : (ctx?.目标 || [])).find(t => t && t.阵营 !== u.阵营) || (ctx?.目标 || [])[0];
        const stats = this._数值(u);
        if ((id === 'basic-yukino-frost-dart' || s.名称 === '普通武器攻击') && primary && u.yukinoBasicUsedTurn !== round) {
          u.yukinoBasicUsedTurn = round;
          this._yukinoApplyChill(u, primary, false);
        }
        if (['skill-yukino-hex-bolt', 'skill-yukino-frost-lance', 'skill-yukino-zero-verdict', 'skill-yukino-twin-refract'].includes(id)) {
          const pos = 落点 || primary?.位置;
          if (pos) this._yukinoPlaceCrystal(u, pos);
          if (primary) {
            this._yukinoApplyChill(u, primary, id === 'skill-yukino-zero-verdict');
            this._yukinoMirrorEcho(u, primary, s, id === 'skill-yukino-zero-verdict' ? 1.95 : (id === 'skill-yukino-frost-lance' ? 1.75 : 1.35), 1);
          }
        }
        if (id === 'skill-yukino-frost-step') {
          this._yukinoPlaceCrystal(u, u.位置);
        }
        if (id === 'skill-yukino-crystal-recast') {
          _setSkillCd(u, 'char-yukino-hex-resonance', 0);
          const pos = 落点 || u.位置;
          if (pos) this._yukinoPlaceCrystal(u, pos);
          this._oregairuMark(u, '冰洁思路', 2, [], u, false);
        }
        if (id === 'char-yukino-hex-resonance') {
          const nodes = [];
          for (const c of this._yukinoCrystalsEnsure().filter(x => x.owner === u.出场称呼)) nodes.push({ ...c, kind: 'crystal' });
          for (const h of this._yukinoHusksEnsure().filter(x => x.owner === u.出场称呼)) nodes.push({ ...h, kind: 'husk' });
          for (const m of (this._场?.harunoMirrors || []).filter(x => x.frostedTurns > 0 && x.frostedBy === u.出场称呼)) {
            nodes.push({ 列: m.列, 行: m.行, kind: 'mirror' });
            m.frostedTurns = 0; m.frostedBy = null;
          }
          const cMult = u.oregairuRelic ? 1.35 : 1.15;
          const hMult = u.oregairuRelic ? 1.70 : 1.40;
          for (const n of nodes) {
            this._yukinoDetonateNode(u, n, n.kind === 'husk' ? hMult : cMult, n.kind === 'husk' ? 14 : 10, n.kind === 'husk' ? '霜塑冰骸共振爆裂' : '六花共振');
          }
          this._oregairuFocus(u, Math.min(16, nodes.length * 4));
          // 同行/同列几何切割线
          const lineMult = u.oregairuRelic ? 1.60 : 1.35;
          for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
              const a = nodes[i], b = nodes[j];
              if (a.列 === b.列 || a.行 === b.行) {
                const enemies = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) && segmentPassesTile(a, b, v.位置));
                for (const e of enemies) {
                  this._造成直伤(u, e, Math.round((stats.魔攻 || 100) * lineMult), '魔法', '冰', '六花几何切割线', { skipOregairuTrigger: true });
                  this._yukinoApplyChill(u, e, true);
                }
              }
            }
          }
          this._场.yukinoCrystals = this._yukinoCrystalsEnsure().filter(c => c.owner !== u.出场称呼);
          this._场.yukinoHusks = this._yukinoHusksEnsure().filter(h => h.owner !== u.出场称呼);
        }
        // 双形态必杀共用 3 CD：形态 A 移动核弹处决
        if(id==='ult-yukino-cryo-nuke')_setSkillCd(u,'ult-yukino-mirror-winter',3);
        if(id==='ult-yukino-cryo-nuke'&&primary){
          const ownHusks = this._yukinoHusksEnsure().filter(h => h.owner === u.出场称呼);
          const count = ownHusks.length;
          this._场.yukinoHusks = this._yukinoHusksEnsure().filter(h => h.owner !== u.出场称呼);
          const isBoss=!!(primary.体型===2||primary.boss||primary.isBoss||primary.bossType||primary.头目||primary.档案类型==='boss'||primary.免疫即死||/首领|BOSS|领主|Boss/.test(primary.等阶||''));
          if (!isBoss) {
            const maxHp = this._数值(primary).最大生命 || primary.当前资源.生命 || 100;
            const pos = { ...primary.位置 };
            if(存活(primary))return;
            this._yukinoHusksEnsure().push({ owner: u.出场称呼, 列: pos.列, 行: pos.行, turns: 1, nuke: true, nukeBoost: count >= 2, maxHpRef: maxHp });
            this._事件({ 类型: '冰骸灌注核弹', 行动者: u.出场称呼, 目标: primary.出场称呼, 位置: pos });
          } else {
            this._oregairuMark(primary, '寒核侵蚀', 2, [], u, true);
            this._yukinoPlaceCrystal(u, primary.位置);
          }
        }
        // 形态 B 六花万镜 · 凛冬终焉
        if (id === 'ult-yukino-mirror-winter') {
          _setSkillCd(u, 'ult-yukino-cryo-nuke', 3);
          const pos = 落点 || primary?.位置;
          if (pos) {
            this._yukinoPlaceCrystal(u, pos);
            let count=1
            for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
              if(this._yukinoPlaceCrystal(u,{列:pos.列+dx,行:pos.行+dy})&&++count>=3)break
            }
            for(const e of new Set(ctx.命中单位||[]))if(e.阵营!==u.阵营&&存活(e))this._yukinoApplyChill(u,e,true)
            const mirrors=this._yukinoMirrorEcho(u,{位置:pos},s,2.75,1)
            for(const e of this._场.单位)if(e.阵营!==u.阵营&&存活(e)&&在场(e)&&mirrors.some(m=>segmentPassesTile(m,pos,e.位置))){
              this._造成直伤(u,e,Math.round((stats.魔攻||100)*1.5),'魔法','冰','万镜冰棱切割网',{skipOregairuTrigger:true})
            }
          }
          _setSkillCd(u, 'char-yukino-hex-resonance', 0);
        }
      }

      // === 10. 海老名姬菜 (char-hina-ebina) ===
      if (u.档案ID === EBINA) {
        const round = this._场?.轮次 || 1;
        const primary = (ctx?.命中单位?.length ? ctx.命中单位 : (ctx?.目标 || []))[0];
        const stats = this._数值(u);
        if ((id === 'basic-ebina-quill-spark' || s.名称 === '普通武器攻击') && primary && u.ebinaBasicUsedTurn !== round) {
          u.ebinaBasicUsedTurn = round;
          this._oregairuMark(primary, '旁注弱点', 2, [], u, true);
        }
        if (id === 'char-ebina-rewrite-pair') {
          if (primary && primary.阵营 === u.阵营 && primary !== u) {
            u.ebinaPair = u.ebinaPair || [];
            if (!u.ebinaPair.includes(primary.出场称呼)) {
              if (u.ebinaPair.length >= 2) u.ebinaPair.shift();
              u.ebinaPair.push(primary.出场称呼);
            }
          }
          for (const name of (u.ebinaPair || [])) {
            const mate = (this._场?.单位 || []).find(v => v.出场称呼 === name && 存活(v));
            if (mate) {
              this._oregairuFocus(mate, 10);
              this._oregairuMp(mate, 6);
              this._oregairuMark(mate, '默契合拍', 1, [], u, false);
            }
          }
          u.ebinaNextVuln = true;
        }
        if (id === 'skill-ebina-highlight-note' && primary) {
          this._oregairuMark(primary, '旁注弱点', 2, [], u, true);
          this._oregairuFocus(u, 8);
        }
        if (id === 'skill-ebina-dual-storyboard') {
          for (const v of new Set(ctx.命中单位 || [])) {
            if (v.阵营 !== u.阵营 && 存活(v)) this._oregairuMark(v, '旁注弱点', 2, [], u, true);
          }
          for (const name of (u.ebinaPair || [])) {
            const mate = (this._场?.单位 || []).find(v => v.出场称呼 === name && 存活(v));
            if (mate) this._oregairuShield(u, mate, Math.round((stats.魔攻 || 100) * 0.65), '星盘护笺', 2);
          }
        }
        if (id === 'skill-ebina-tactful-edit' && primary) {
          this._oregairuCleanse(primary, 1);
          this._oregairuHeal(u, primary, Math.round((stats.魔攻 || 100) * 0.75), '润色圆场');
          this._oregairuMark(primary, '节奏顺畅', 2, [], u, false);
          if (u.ebinaPairHits?.[primary.出场称呼]) u.ebinaPairHits[primary.出场称呼] = Math.max(0, u.ebinaPairHits[primary.出场称呼] - 1);
        }
        if (id === 'skill-ebina-plot-twist') {
          _setSkillCd(u, 'char-ebina-rewrite-pair', 0);
          u.ebinaPlotTwistTurn = round;
        }
        if (id === 'skill-ebina-astrolabe-mark') {
          const pos = 落点 || primary?.位置;
          if (pos) {
            const enemies = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v) &&
              Math.max(Math.abs(v.位置.列 - pos.列), Math.abs(v.位置.行 - pos.行)) <= 1);
            for (const e of enemies) this._oregairuMark(e, '破绽大开', 2, [], u, true);
          }
        }
        if (id === 'ult-ebina-twin-script') {
          const pos = 落点 || primary?.位置;
          const targetEnemy = (this._场?.单位 || []).filter(v => v.阵营 !== u.阵营 && 存活(v) && 在场(v))
            .sort((a, b) => pos ? Math.hypot(a.位置.列 - pos.列, a.位置.行 - pos.行) - Math.hypot(b.位置.列 - pos.列, b.位置.行 - pos.行) : 0)[0];
          for (const name of (u.ebinaPair || [])) {
            const mate = (this._场?.单位 || []).find(v => v.出场称呼 === name && 存活(v));
            if (mate) {
              this._oregairuFocus(mate, 25);
              this._oregairuMp(mate, 20);
              this._oregairuShield(u, mate, Math.round((stats.魔攻 || 100) * 1.10), '星盘护笺', 2);
              this._oregairuMark(mate, '双星高光', 2, [], u, false);
              if (targetEnemy && 存活(targetEnemy)) {
                this._造成直伤(u, targetEnemy, Math.round((stats.魔攻 || 100) * (u.oregairuRelic ? 1.25 : 0.95)), '魔法', '火', '双星共写·强化批注', { skipOregairuTrigger: true });
              }
            }
          }
        }
      }
    }
  };
}

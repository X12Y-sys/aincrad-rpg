export const formBook=new Map()
for(const group of [
 {name:'炽金王冠',forms:[['日冕贯界炮','直线贯穿 · 引爆烙印','fire',{},'ult-yumiko-solar-cannon'],['烈焰天雨','区域持续 · 补布焦印','star',{},'ult-yumiko-flame-rain']]},
 {name:'六花终式',forms:[['绝零冰核','消耗冰骸 · 单体','bolt',{},'ult-yukino-cryo-nuke'],['凛冬终焉','广域冰晶 · 穿镜','star',{},'ult-yukino-mirror-winter']]},
 {name:'双面终章',mask:true,forms:[['静默剧场','睦 · 群体束缚与护盾','guard',{},'ult-mutsumi-puppet-theater'],['荆棘独角戏','墨提斯 · 残影连斩','sword',{},'ult-mortis-crimson-finale']]}
])for(const f of group.forms)formBook.set(f[4],group)
export function variants(s,u){
  switch(s.id){
    case 'skill-lisbeth-forge-sweep':
    case 'skill-lisbeth-quick-rivet':return [['保留余温','常规施放','guard',{forge:'save'}],['淬火强化',u.exp31State?.heat?'消耗 1 余温':'暂无余温','fire',{forge:'use'}]]
    case 'char-kirito-return':return [['折返回撤','返回预留的安全格','move',{exitMode:'return'}],['原地追击','留在当前格 · 追加普攻','sword',{exitMode:'pursue'}]]
    case 'oshi-ruby-supernova':return [['盛放','群体 · 3 段','star'],['极耀','单体 · 4 段','bolt',{variant:'zenith'}]]
    case 'char-pa-san-gain-boost':return [['+1 档增压','1 AP · 8 MP · 增伤 +35%','bolt',{variant:'gain1'}],['+2 档满推','2 AP · 14 MP · 增伤 +80%','star',{variant:'gain2'}]]
    case 'char-eriri-summon-spirit':return [['🔴 绯红画狼','火攻 · 灼墨 · 亡语火爆','sword',{variant:'red'}],['🔵 苍晶盾偶','嘲讽 · 冰盾 · 亡语减速','guard',{variant:'blue'}],['🟡 流金星翼','光羽 · 治疗 · 亡语回灵感','star',{variant:'yellow'}]]
    case 'skill-utaha-detonate-close':return [['定点收束','引爆单枚伏笔 + 多米诺连锁','bolt',{variant:'single'}],['全卷引爆','按序引爆全场全部伏笔','star',{variant:'all'}]]
    case 'skill-megumi-calm-note':return [['指出破绽','85% 飞刃 · 破绽 + 失神（不破低存在）','sword',{variant:'mark'}],['顺手递药','回血 85% · 净化 + 闪避（不破低存在）','star',{variant:'heal'}]]
    case 'char-izumi-quick-tint':return [['🌸 绯樱底色','攻魔 +15% · 暴伤 +15%','sword',{variant:'cherry'}],['🌿 芽青底色','回合初回血 40% · 减伤 10%','guard',{variant:'jade'}],['✨ 鎏金底色','省蓝 20% · 命中 +12 · +6 专注','star',{variant:'gold'}]]
    case 'oshi-aqua-tactical-order':return [['强攻','主动增伤','sword',{mode:'attack'}],['固守','承伤降低','guard',{mode:'defend'}],['机动','提高移动','move',{mode:'move'}]]
    case 'kana-active-02':return [['配角','迟疑','moon'],['主角','聚光蓄势','star']]
    case 'kana-active-05':return [['配角','最佳搭档','moon'],['主角','独角戏','sword']]
    case 'kana-active-08':return [['配角','华彩合演','moon'],['主角','唯一主演','star']]
    default:return []
  }
}

// Only a listed form can supply parameters to the engine.
export function rehearsalForms(id){
 const group=formBook.get(id),forms=group?.forms||variants({id},{})
 return forms.map(([name,hint,icon,options,alt],i)=>{
  const opts=id.startsWith('kana-')?{leading:!!i}:options||{}
  const code=alt||opts.variant||opts.forge||opts.mode||opts.exitMode||(id.startsWith('kana-')?i?'lead':'support':'base')
  return {id:alt||id,name:name.replace(/^[🔴🔵🟡🌸🌿✨]\s*/u,''),hint,code,opts}
 })
}
export function chooseRehearsalForm(id,code){
 const arr=rehearsalForms(id)
 return arr.find(x=>x.code===code)||arr.find(x=>x.id===id)||{id,opts:{}}
}

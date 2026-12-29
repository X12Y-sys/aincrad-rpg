import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createTestBattle } from '../runtime/aincrad/test-battle.js';
import { configureProtection } from '../runtime/engine/rules-and-grid.js';
const read=k=>JSON.parse(fs.readFileSync(`runtime/data-schemas/${k}.json`));
const dictionaries=Object.fromEntries(['characters','skills','enemies','statuses','maps','bosses','items'].map(k=>[k,read(k)]));
const registry=read('character-artifacts');
const battle=()=>createTestBattle(dictionaries,registry,'prepared').engine;
// Aqua-only protection; fan aura does not qualify and one plan is the gate.
{
  const e=battle(), aqua=e._单位('星野阿库娅'), attacker=e._单位('前排训练靶'), ally=e._单位('玩家');
  let asks=0;configureProtection(e,{resource:'危机预案',cost:1},()=>{asks++;return true});
  aqua.plans=0;let ctx={技能序号:700,技能:{名称:'测试攻击'},目标:[ally],transfers:[]};e._保护选择(attacker,ctx);assert.equal(ctx.transfers.length,0);
  ally.fanStage=3;aqua.plans=0;ctx={技能序号:701,技能:{名称:'测试攻击'},目标:[ally],transfers:[]};e._保护选择(attacker,ctx);assert.equal(ctx.transfers.length,0);
  aqua.plans=3;ctx={技能序号:702,技能:{名称:'测试攻击'},目标:[ally],transfers:[]};e._保护选择(attacker,ctx);assert.equal(ctx.transfers.length,1);assert.equal(ctx.transfers[0].plans,3);assert.equal(ctx.transfers[0].guard,'星野阿库娅');assert.equal(asks,1);
  console.log('Aqua-only crisis-plan guard PASS');
}
// Tailwind: player-selected cell is honored; no automatic random relocation.
{
  const e=battle(), miyako=e._单位('齐藤美弥子'), player=e._单位('玩家');
  assert(e.切换验收行动者(miyako.出场称呼,true).成功);
  const legal=e.顺风落点(miyako.出场称呼,player.出场称呼);assert(legal.length>0);
  const destination=legal.find(p=>p.列!==player.位置.列||p.行!==player.位置.行);assert(destination);
  const r=e.行动(miyako.出场称呼,'顺风调度',{...player.位置,windDestination:destination},player.出场称呼);
  assert(r.成功,r.错误);assert.deepEqual(e._单位('玩家').位置,destination);
  console.log('Tailwind manual destination PASS');
}
// Viral spread requires an explicit receiver list and never auto-slices the nearest two.
{
  const e=battle(), mem=e._单位('MEM啾'), source=e._单位('玩家');
  e._施加状态(source,{名称:'测试增益',持续回合:2,开始时机:'立即',计时节点:'自身回合结束',效果:[{类型:'属性修正',属性:'攻击',计算方式:'增加比例',数值:.2}],触发规则:[]},mem,{});
  const status=e.运营候选(mem.出场称呼,'病毒式传播',source.出场称呼)[0];assert(status);
  const candidates=e.运营接收候选(mem.出场称呼,'病毒式传播',source.出场称呼,status.id);assert(candidates.length>=2);
  const selected=candidates.slice(1,3).map(x=>x.name);assert.equal(selected.length,2);
  assert(e.切换验收行动者(mem.出场称呼,true).成功);
  const r=e.行动(mem.出场称呼,'病毒式传播',{...source.位置,instanceId:status.id,receiverNames:selected},source.出场称呼);
  assert(r.成功,r.错误);for(const name of selected)assert(e._单位(name).状态.some(s=>s.名称==='测试增益'&&s.剩余回合<=2));
  console.log('Viral spread manual two-recipient selection PASS');
}
// 0 AP is not counted against a per-turn generic cap; cooldown and resources remain.
{
  const e=battle(), kana=e._单位('有马加奈');assert(e.切换验收行动者(kana.出场称呼,true).成功);
  const target=e._单位('左侧训练靶');kana.当前资源.魔力=100;const apBefore=kana.当前行动点;
  const one=e.行动(kana.出场称呼,'五秒落泪',{...target.位置},target.出场称呼);assert(one.成功,one.错误);
  assert.equal(kana.冷却['五秒落泪'],3);assert.equal(kana.当前行动点,apBefore);
  assert(!e.行动(kana.出场称呼,'五秒落泪',{...target.位置},target.出场称呼).成功,'cooldown must still block');
  console.log('0 AP uncapped; cooldown/resource checks retained PASS');
}
// Akane inherits the selected role's unique resources and can switch Kana stage before acting.
{
  const e=battle(),akane=e._单位('黑川赤音'),aqua=e._单位('星野阿库娅');
  e._分析记录(akane,aqua);e._演绎生效(akane,{目标:[akane],技能:{名称:'演绎'}});
  assert.equal(akane.akaneAnalysis.role,'char-oshi-aqua');assert(akane.plans>=1);
  const e2=battle(),a=e2._单位('黑川赤音'),kana=e2._单位('有马加奈');
  e2._分析记录(a,kana);e2._演绎生效(a,{目标:[a],技能:{名称:'演绎'}});assert.equal(a.stageActed,undefined);assert.equal(a.leading,false);
  e2.切换验收行动者(a.出场称呼,true);const switchSkill=a.技能.find(s=>s.id==='kana-stage-switch');assert(switchSkill);
  const switched=e2.行动(a.出场称呼,switchSkill.名称,{...a.位置},a.出场称呼);assert(switched.成功,switched.错误);assert.equal(a.leading,true);assert.equal(a.stageSwitchRound,a._回合);
  console.log('Akane role inheritance and same-turn Kana stage switch PASS');
}
// Active shields and sustained healing receive the MEM 1.3 multiplier when their target has 应援.
{
  const e=battle(),mem=e._单位('MEM啾'),target=e._单位('玩家');
  e._施加状态(target,{名称:'应援',持续回合:1,开始时机:'立即',计时节点:'自身回合结束',效果:[],触发规则:[],memMark:true},mem,{});
  target._护盾=[];e._执行([{类型:'获得护盾',数值来源:'固定数值',数值:100}],mem,{攻击者:mem,目标:[target],技能:{名称:'主动护盾测试'},来源类别:'主动技能'},[target]);
  assert.equal(target._护盾.at(-1).数值,130);
  target.当前资源.生命=100;const state={名称:'持续治疗测试',效果:[],触发规则:[]};
  e._执行([{类型:'恢复资源',资源:'生命',数值来源:'固定数值',数值:100}],mem,{攻击者:mem,目标:[target],技能:{名称:'持续治疗测试'},来源类别:'持续治疗'},[target],state);
  assert.equal(target.当前资源.生命,230);
  console.log('MEM 1.3 active shield and sustained healing PASS');
}
// Static guardrails for native dialogs, glass modal, scrollbar and top-level layout.
{
  const root='runtime/',files=['ui/battle-host.js','bridge/campaign.js','engine/rules-and-grid.js'];
  for(const file of files)assert(!/\bconfirm\s*\(/.test(fs.readFileSync(root+file,'utf8')),`native confirm in ${file}`);
  const css=fs.readFileSync(root+'ui/battle-theme.css','utf8');
  for(const file of ['ui/battle-theme.css','ui/character-sheet.css','ui/panel-theme.css','aincrad/sao-theme.css',...files])
    assert.doesNotMatch(fs.readFileSync(root+file,'utf8'),/backdrop-filter/i,'background blur in '+file);
  assert(css.includes('.game .timeline,.game #abilityList,.game #abilityInfo{scrollbar-width:auto}'));
  const host=fs.readFileSync(root+'ui/battle-host.js','utf8');assert(host.includes('protection-modal-backdrop'));assert(host.includes('partyPrev'));assert(host.includes('comboStamp'));
  console.log('Native-dialog/UI static guardrails PASS');
}

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
// When a private character card is supplied, validate only the project JSON and that card.
const cardPath=process.argv[2]||'../../角色卡/AINCRAD-第一声钟.json';
const scanRoot=process.argv[2]?'runtime':'../..';
const all=fs.readdirSync(scanRoot,{recursive:true}).filter(p=>p.endsWith('.json'))
for(const file of all)read(path.join(scanRoot,file))
const root='runtime/data-schemas/'
const skills=read(root+'skills.json').skills,characters=read(root+'characters.json').characters
const quests=Object.values(read(root+'quests.json').boards).flatMap(b=>b.quests)
const items=read(root+'items.json').items
const arts=read(root+'character-artifacts.json').artifacts
for(const a of Object.values(arts)){
 assert(characters[a.characterId])
 assert.equal(quests.filter(q=>q.id===a.questId&&q.reward.itemId===a.id).length,1)
 if(a.permanent)assert(items[a.id])
}
for(const c of Object.values(characters))for(const k of c.combatProfile?.技能ID||[])assert(skills[k])
const stages=quests.filter(q=>q.title==='属于我们的舞台')
assert.equal(new Set(stages.map(q=>q.id)).size,2)
assert.equal(new Set(stages.map(q=>q.reward.itemId)).size,2)
const c=read(cardPath).data
const book=c.character_book.entries
const mem=book.filter(e=>e.comment==='【任务·恋情】MEM啾｜不必永远十八岁')
assert.equal(mem.length,1)
const match=(s)=>mem[0].keys.some(x=>new RegExp(x.slice(1,x.lastIndexOf('/')),x.slice(x.lastIndexOf('/')+1)).test(s))
assert(match('[本轮聚焦]MEM啾[/本轮聚焦]'))
assert(match('[状态行]阶段一｜上午｜F01 广场｜char-oshi-mem[/状态行]'))
assert(!match('聊天提到 MEM啾'))
assert((process.argv[2]?[57,68]:[56]).includes(c.extensions.regex_scripts.length))
for(const r of c.extensions.regex_scripts)new RegExp(r.regex,r.flags)
assert.equal(c.extensions.memCombat.version,'1.2.0-rc.5');assert(read('package.json').version.startsWith(c.extensions.memCombat.version))
for(const [name,deps] of Object.entries(read('runtime/aincrad/module-graph.json'))){
 assert(fs.existsSync(name))
 for(const [importPath,target] of Object.entries(deps)){
 assert.equal(path.resolve(path.dirname(name),importPath),path.resolve(target))
 assert(fs.existsSync(target))
 }
}
console.log('JSON',all.length,'角色',Object.keys(characters).length,'世界书',book.length,'角色正则',c.extensions.regex_scripts.length,'MEM聚焦/状态行、同名任务隔离、引用、模块图 PASS')

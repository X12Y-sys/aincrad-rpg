import {createRequire} from 'node:module'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const {drawTacticalVfx,signatureFor,roleSkills}=await import(pathToFileURL(process.cwd()+'/runtime/effects/tactical-vfx-kit.js'))
const {parseSkillMetadata}=await import(pathToFileURL(process.cwd()+'/runtime/effects/stage-renderer.js'))
const read=n=>JSON.parse(fs.readFileSync('runtime/data-schemas/'+n+'.json'))[n]
const skills=read('skills'), chars=read('characters')
let count=0,roles=0
const c=createCanvas(320,320).getContext('2d')
for(const u of Object.values(chars).filter(x=>x.combatEnabled)){
 let n=0
 for(const id of roleSkills(u.id)){
   const s=skills[id]||(id==='char-akane-solo-finale'&&{id,名称:'独幕·星夜璀璨',用途:'攻击',标签:['必杀']})
   assert(s?.id,id)
   const source={档案ID:u.id},meta=parseSkillMetadata(s,source)
   meta.kind=s.用途==='攻击'?'attack':'support'
   meta.signature=signatureFor(source,meta);meta.onBoard=true
   assert(meta.signature?.grade&&meta.signature.cue,s.id)
   for(const p of [.17,.62,.94]){
    c.clearRect(0,0,320,320)
    drawTacticalVfx(c,p,{origin:{x:40,y:90},targets:[{x:160,y:210,tilt:.42}],source,meta,board:true})
    assert(c.getImageData(0,0,320,320).data.some(x=>x),s.id)
    assert(c.getTransform().isIdentity,s.id)
   }
   n++
 }
 console.log(u.name,n,'PASS')
 roles++;count+=n
}
assert.equal(roles,66)
assert.equal(count,585)
console.log(roles,count,'skills',3*count,'frames verified')


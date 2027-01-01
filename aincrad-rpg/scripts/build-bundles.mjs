import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const read=k=>fs.readFileSync(k,'utf8'),write=(k,s)=>fs.writeFileSync(k,s);
const data={};
for(const file of fs.readdirSync('runtime/data-schemas').filter(k=>k.endsWith('.json'))){
  const raw=JSON.parse(read('runtime/data-schemas/'+file));
  const body=JSON.stringify(raw,(key,value)=>/worldbook|sourceTitle|sourceUID|sourceGroup/i.test(key)?undefined:value);
  data[file.slice(0,-5)]=gzipSync(body,{level:9,mtime:0}).toString('base64');
}
const css=['ui/battle-theme','ui/panel-theme','aincrad/sao-theme','delivery/shell'].map(k=>read('runtime/'+k+'.css')).join('\n');
const plugin={name:'aincrad-standalone',setup(builder){
 builder.onLoad({filter:/\.js$/},args=>{
   let s=read(args.path);
   const rel=path.relative('.',args.path).split(path.sep).join('/');
   if(rel==='runtime/aincrad/session.js'){
     s=s.replace(/const response = await fetch\(new URL\('\.\.\/data-schemas\/[\s\S]+?return \[name, await response.json\(\)\];/, 'return [name, await dictionary(name)];')
        .replace('return dictionaries;', 'augment(dictionaries); return dictionaries;')
        .replace('const exposedBridge =','if (trial()) return ephemeral(bridge,readonly);\n  const exposedBridge =')
        .replace('for (const target of new Set([host, globalThis].filter(Boolean)))','for (const target of new Set([!readonly() && host, globalThis].filter(Boolean)))');
     if(s.includes('const response = await fetch'))throw Error('session drift');
     s="import {dictionary,augment,trial,ephemeral} from '../delivery/catalog.js';\n"+s;
   }
   if(rel==='runtime/aincrad/static-panel.js')s=s.replace(/function loadBoardStyle\(\) \{[\s\S]*?\n\}/,'function loadBoardStyle(){return Promise.resolve()}');
   if(rel==='runtime/aincrad/static-battle.js')s=s.replace('if(bridge.readonly?.()&&!saved)throw Error(\'历史战斗无本地快照，仅保留原记录。\');','');
   if(rel==='runtime/ui/battle-host.js')s=s.replace(/    if\(typeof location.*?this\.optionalForms\)\{[\s\S]*?\n    \}/,'');
   if(rel==='runtime/effects/effect-atlas.js')s=s.replace('const image = new ImageCtor();','const image = new ImageCtor(); image.addEventListener?.("error",e=>globalThis.__aincradAssetRetry?.(e),true);');
   if(rel==='runtime/engine/character-artifacts.js'){
     s="import {dictionary} from '../delivery/catalog.js';\n"+s.replace(/const r = await fetch\(new URL\('\.\.\/data-schemas.*?;/,'const r={ok:true,json:()=>dictionary(name)};');
   }
   s=s.replaceAll("typeof import.meta.resolve==='function'","false").replaceAll('import.meta.resolve(', 'URL.parse(')
    .replaceAll('import.meta.url','new URL('+JSON.stringify(rel)+',base20).href');
   return {contents:s,loader:'js'};
 });
}};
fs.mkdirSync('dist',{recursive:true});
for(const mode of ['battle','panel']){
 const out='dist/aincrad-'+mode+'.bundle.js';
 const meta=await build({entryPoints:['runtime/delivery/'+mode+'.js'],outfile:out,
  bundle:true,format:'iife',platform:'browser',target:'es2022',minify:true,legalComments:'none',metafile:true,
  define:{__PACK20__:JSON.stringify(data),__STYLE20__:JSON.stringify(css)},plugins:[plugin],
  banner:{js:'(()=>{const base20=new URL("../",document.currentScript?.src||location.href).href;'},footer:{js:'})();'}});
 if(Object.values(meta.metafile.outputs).some(x=>x.imports.length)||/import\s*\(|import\.meta|\b[a-f0-9]{40}\b|<script type="importmap"/.test(read(out)))throw Error('unexpected external dependency '+out);
 console.log(out,fs.statSync(out).size,Object.keys(meta.metafile.inputs).length,'modules');
}
write('dist/ping.txt','v20');

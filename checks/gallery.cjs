const {chromium}=require('playwright'),esbuild=require('esbuild'),fs=require('fs');
const build=esbuild.buildSync({entryPoints:['checks/gallery.js'],bundle:true,loader:{'.png':'dataurl'},write:false,format:'iife'});
const out='dist/云上邮局 · 桌面壁纸';
const names=['风车岛','晚钟湾','星潮海','朝曦港'];
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']});
 try{
 const p=await b.newPage({viewport:{width:1120,height:700}});p.on('console',m=>{if(!m.text().includes('ReadPixels'))console.log(m.text())});p.on('pageerror',e=>console.log(e));await p.setContent('<style>body{margin:0}</style>');await p.addScriptTag({content:build.outputFiles[0].text});
 await p.waitForFunction(()=>window.cloudsReady());
 let size=parseInt(process.argv[2]||1120),final=size===3200;
 if(final)fs.mkdirSync(out,{recursive:true});
 for(const i of (process.argv.length>3?process.argv.slice(3).map(Number):[0,1,2,3])){
 const data=await p.evaluate(([n,w])=>window.render(n,w),[i,size]);const target=final?out+'/0'+(i+1)+' '+names[i]+'.jpg':'checks/gallery'+i+'.jpg';
 if(data.length<7000)throw Error('invalid output');
 fs.writeFileSync(target,Buffer.from(data.slice(data.indexOf(',')+1),'base64'));console.log(target,data.length);
 }
 }finally{await b.close()}
})();

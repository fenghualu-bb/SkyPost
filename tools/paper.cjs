const {chromium}=require('playwright'),esbuild=require('esbuild'),fs=require('fs');
fs.mkdirSync('tmp/pdfs',{recursive:true});fs.mkdirSync('output/pdf',{recursive:true});
const code=esbuild.buildSync({entryPoints:['src/fold.js'],bundle:true,globalName:'post',format:'iife',write:false}).outputFiles[0].text;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 try{
  let p=await b.newPage();
  const style=fs.readFileSync('src/style.css','utf8').replace(/@([a-z]+)\.woff2/g,(_,name)=>'data:font/woff2;base64,'+fs.readFileSync('assets/'+name+'.woff2').toString('base64'));
  await p.setContent('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>云上邮局 · 07 号纸飞机</title><style>'+style+'</style></head><body><div id="presswork"></div></body></html>');
  await p.addScriptTag({content:code});await p.emulateMedia({media:'print'});
  for(let filled of [false,true]){
   await p.evaluate(async filled=>{document.getElementById('presswork').innerHTML=post.foldPages(filled?'今天我和猫一起飞过了云层。我看见了那头鲸。糖纸也收好了，等下次日落，我们一起看。':'');await document.fonts.ready},filled);
   await p.pdf({path:filled?'tmp/pdfs/answer.pdf':'output/pdf/云上邮局 · 07号纸飞机.pdf',printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false})
  }
 }finally{await b.close()}
})();

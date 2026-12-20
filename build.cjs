const fs=require('fs'),path=require('path'),esbuild=require('esbuild');
let file=f=>fs.readFileSync(f,'utf8');
const html=file('src/index.html'), debug=process.argv.includes('--test');
const r=esbuild.buildSync({
  entryPoints:['src/main.js'], bundle:true,write:false,minify:!debug,charset:'utf8',target:'es2020',loader:{'.png':'dataurl'},format:'iife',define:{TEST:JSON.stringify(debug)},legalComments:'none'
});
const css=file('src/style.css').replace(/@([a-z]+)\.woff2/g,(_,name)=>'data:font/woff2;base64,'+fs.readFileSync('assets/'+name+'.woff2').toString('base64'));
const licenses=['three','@fontsource/ma-shan-zheng','@fontsource/zcool-xiaowei'].map(n=>file('node_modules/'+n+'/LICENSE')).join('\n\n');
const game=html.replace('/*STYLES*/',()=>css).replace('/*APP*/',()=>r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')).replace('</html>',()=>'</html>\n<!--\n'+licenses+'\n-->');
const to=debug?'checks/game.html':'dist/云上邮局.html';fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,game);
fs.writeFileSync('dist/第三方许可.txt',licenses);console.log(to,Buffer.byteLength(game),'bytes');

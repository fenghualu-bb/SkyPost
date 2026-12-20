const esbuild=require('esbuild');
const output=esbuild.buildSync({entryPoints:['checks/qa_sim.js'],bundle:true,write:false,platform:'node'}).outputFiles[0].text;
new Function('require',output)(require)

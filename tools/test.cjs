const {buildSync}=require('esbuild');
const source=`
import assert from 'node:assert/strict';
import {Flight} from './src/flight.js';
import {makePlane} from './src/plane.js';
import {foldPages} from './src/fold.js';
import {stamp} from './src/stamps.js';
let runs=0, tally=0;
for(const n of [0,1,2,3])for(const dt of [1/120,1/60,1/30,.068])for(const boost of [true,false])for(const mode of ['hands-off','assist','keys','drag']){
 let f=new Flight(n,false,mode==='assist'),rings=0,miss=0,arrive=0,frame=0;
 while(!f.ended){
  let s=10*f.ratio,t=1.9*s,ptr=mode==='drag'?{x:19*Math.sin(t),y:12*Math.cos(t)}:null;
  let input={boost,x:mode==='keys'?Math.cos(t):0,y:mode==='keys'?Math.sin(t):0,pointer:ptr};
  if(frame%300===1)f.barrel();
  f.advance(dt,input,(event,index,d)=>{
   if(event==='ring'){assert(d>=0&&d<=8.15);rings++}
   if(event==='miss')miss++;
   if(event==='arrive')arrive++
  });
  assert([f.p.x,f.p.y,f.p.z,f.speed,f.bank,f.pitch,f.yaw,f.rollAngle].every(Number.isFinite));
  assert(++frame<15000)
 }
 assert.equal(arrive,1);assert.equal(rings+miss,10);assert.equal(rings,f.score);
 if(mode==='assist')assert.equal(f.score,10);
 runs++;tally+=rings+miss
}
console.log(runs,'flights,',tally,'gate intersections, all assist routes completed at 10/10.');
const ids=new Set();
for(let n=0;n<4;n++)for(let i=0;i<2;i++){
 const s=stamp(n);assert(s.includes('viewBox="0 0 120 150"'));
 for(const m of s.matchAll(/ id="([^"]+)"/g)){assert(!ids.has(m[1]));ids.add(m[1])}
}
const pages=foldPages('写给你<星空> & "一封回信"');assert(!pages.includes('<星空>'));assert(pages.includes('&lt;星空&gt;'));
assert.equal(pages.split('class="foldPage"').length,3);
console.log('Unique artwork ids, two print pages, safe letter text.');
`;
const result=buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',write:false});
new Function('require',result.outputFiles[0].text)(require);

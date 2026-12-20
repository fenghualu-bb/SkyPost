// The keepsake should render with no browser, audio device or network.
const fs=require('fs'), assert=require('node:assert/strict');
(async()=>{
 const {makeHarp}=await import('data:text/javascript;base64,'+fs.readFileSync('src/harp.js').toString('base64'));
 const harp=makeHarp();
 const notes=[0,1,2,,4,,3,5,6,7,,,6,5,4,2,3,,,1,2,0,,];
 for(const [label,events] of [
   ['theme',notes.map((i,j)=>({i,time:j/2})).filter(Boolean)],
   ['single',[{time:2.5,i:4}]],
   ['stress',Array.from({length:1800},(_,j)=>({time:j/150,i:j%8}))],
   ['empty',[null,{i:-1,time:3},{i:0,time:NaN}]]
 ]) {
   const t=performance.now();
   const blob=await harp.exportWave(events,12);
   assert.equal(blob.type,'audio/wav');
   const bytes=Buffer.from(await blob.arrayBuffer());
   assert.equal(bytes.toString('ascii',0,4),'RIFF');
   assert.equal(bytes.toString('ascii',8,12),'WAVE');
   assert.equal(bytes.readUInt16LE(20),1);assert.equal(bytes.readUInt16LE(22),2);
   assert.equal(bytes.readUInt32LE(24),44100);assert.equal(bytes.readUInt16LE(34),16);
   assert.equal(bytes.readUInt32LE(40),bytes.length-44);
   const frames=(bytes.length-44)/4;
   let peak=0,tail=0,ss=0,delta=0,z=0;
   for(let i=0;i<frames;i++) {
     const a=bytes.readInt16LE(44+i*4)/32768, b=bytes.readInt16LE(46+i*4)/32768;
     peak=Math.max(peak,Math.abs(a),Math.abs(b));
     if(i>=frames-5000) tail=Math.max(tail,Math.abs(a),Math.abs(b));
     ss+=a*a+b*b; delta=Math.max(delta,Math.abs(a-z)); z=a;
   }
   const db=x=>Math.round(200*Math.log10(x))/10;
   console.log({label,ms:Math.round(performance.now()-t),seconds:frames/44100,dbPeak:db(peak),dbTail:db(tail),dbRMS:db(Math.sqrt(ss/(frames*2))),delta});
   assert(peak>.05&&peak<.95&&tail<.002);
   if(process.argv.includes('--wav')) fs.writeFileSync('checks/harp_'+label+'.wav',bytes);
 }
})().catch(e=>{console.error(e);process.exitCode=1;});

// Mastering source for the four album versions. Run from the project root.
// They use the in-game instrument bank, with the engine and game cues
// removed and a separately scored final cadence in place of the loop.
const fs=require('fs'), {chromium}=require('playwright'), assert=require('assert/strict');
const coda=`
  function coda(tr) {
    const region=tr.index, key=movements[region].key, at=tr.next, out=tr.node;
    function add(type,n,t,a,len,pan=0) {
      note(out,type,n+key,at+t,a,len,pan);
    }
    function sustain(pitches,t,length,level) {
      pitches.forEach((p,i)=>{
        const pan=[.06,-.26,.3,-.36,.15][i];
        add('strings',p,t+.039*i,level*(1-i*.07),length-i*.051,pan);
      });
    }
    function run(pitches,t,spacing,vol,kind='piano') {
      pitches.forEach((p,i)=>{
        const x=i/pitches.length;
        add(kind,p,t+i*spacing*(1+.24*x),vol*(1-.38*x),1.63,-.41+x*.83);
      });
    }
    if(region===0) {
      // A final glimpse of the red wings, leaving an open ninth.
      sustain([38,54,57,62],0,2.18,.164);
      run([38,45,50,54,57,62],0,.156,.196);
      [69,74,76,78].forEach((p,i)=>add('piano',p,[0,.68,.965,1.32][i],.277,1.22,.047));
      add('bell',81,.047,.128,1.32,.32);
      add('bell',86,.734,.091,1.09,.43);
      sustain([38,50,57,66,69],2.46,2.64,.115);
      run([38,45,54,57,62,66,69,76],2.46,.083,.226);
      add('piano',74,2.46,.29,2.97,.104);
      add('bell',86,2.94,.115,2.95,.28);
    } else if(region===1) {
      // In place of a full resolution the cello retreats to the relative minor.
      sustain([35,50,54,61],0,2.15,.136);
      run([35,42,50,54],0,.148,.206);
      [54,57,59].forEach((p,i)=>add('cello',p,[0,.72,1.16][i],.339,[.71,.39,.97][i],-.11));
      add('piano',66,0,.265,1.13,.068);
      add('piano',74,1.16,.23,1.22,.17);
      sustain([31,47,54,59],2.11,1.66,.129);
      run([31,38,47,50,54],2.11,.111,.16);
      add('cello',62,2.11,.31,.82,-.11);
      add('cello',57,2.92,.236,.81,-.11);
      sustain([35,42,50,54],3.76,2.26,.098);
      run([35,42,50,54,57,62],3.76,.176,.194);
      add('cello',59,3.76,.213,2.16,-.11);
      add('piano',71,4.51,.174,1.86,.13);
      add('bell',83,4.95,.046,1.74,.29);
    } else if(region===2) {
      // Above the last major chord, the stars reflect the first phrase.
      sustain([38,45,54,57,62],0,3.57,.13);
      run([38,45,54,57,62,66,69],0,.192,.184);
      add('choir',69,.17,.178,3.75,-.17);
      add('choir',74,.58,.147,3.19,.23);
      add('bell',78,0,.237,1.56,-.11);
      add('bell',76,.78,.191,1.34,.13);
      add('bell',74,1.59,.245,1.83,.06);
      add('piano',62,1.62,.253,2.65,-.22);
      add('piano',50,1.79,.18,2.77,.11);
      [81,86,88,86].forEach((p,i)=>add('bell',p,[3.46,4.11,4.48,5.11][i],.116-i*.014,2.07,-.31+i*.22));
    } else {
      // The pilot makes one last turn, now a tone higher.
      sustain([31,47,54,57,62],0,1.42,.183);
      run([31,38,47,54,57,62],0,.153,.204);
      sustain([33,40,49,52,57],1.55,1.54,.191);
      run([33,40,49,52,57,64],1.55,.17,.211);
      [69,74,76,78,76,74].forEach((p,i)=>{
        const t=[0,.77,1.12,1.55,2.59,3.36][i], len=[.76,.36,.41,1.01,.72,2.36][i];
        add('piano',p,t,.342,len+.34,.1);
        add('strings',p,t,.244,len,.15);
        if(i!==3) add('bell',p+12,t+.031,.113,len,-.22);
      });
      brush(out,at+2.44,1.76,.061,615,3770,-.49,.53);
      thump(out,at+3.36,hz(38+key),.15,1.34);
      sustain([38,45,54,57,62],3.36,2.69,.157);
      run([38,45,54,57,62,66,69,74,81],3.36,.092,.225);
      add('choir',69,3.42,.119,2.37,-.23);
      add('bell',86,4.13,.113,2.51,.38);
    }
  }
`;
const input=fs.readFileSync('src/audio.js','utf8')
 .replace('export function makeAudio','window.makeAudio = function makeAudio')
 .replace('  function schedule() {',coda+'\n  function schedule() {')
 .replace('const pos=tr.bar%',`if(tr.bar>=m.verses.length*8) {
       if(!tr.closed) { coda(tr); tr.closed=true; }
       return;
    }
    const pos=tr.bar%`)
 .replace('bed=atmosphere();','')
 .replace('return {start,setMuted,stage,setMode,tick,sfx};','return {start,setMuted,stage,setMode,tick,sfx,metrics:()=>({samples:samples.size,active:running,bars:current.bar,codaStart:current.next,coda:current.closed})};')
 .replace('} catch {','} catch(e) {throw e;');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 try {
   const p=await browser.newPage();
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addScriptTag({content:input});
   let fd;
   await p.exposeFunction('frame',s=>{fs.writeSync(fd,Buffer.from(s,'base64'));});
   for(const [stage,seconds] of [[0,64],[1,74],[2,82],[3,74]]) {
    if(process.argv[2]!==undefined&&Number(process.argv[2])!==stage) continue;
    fd=fs.openSync('checks/audio_album_'+stage+'.f32','w');
    const stats=await p.evaluate(async([stage,seconds])=>{
     const sr=48000;
     const off=new OfflineAudioContext(2,sr*seconds,sr);
     const context=new Proxy(off,{get(target,key) {
       if(key==='state') return 'running';
       const value=target[key]; return typeof value==='function'?value.bind(target):value;
     }});
     window.AudioContext=function(){return context;};
     let schedule;
     window.setInterval=callback=>{schedule=callback;return 1;};
     const engine=window.makeAudio();
     engine.stage(stage); engine.setMode('flight'); engine.start();
     let peakVoices=0;
     const jobs=[];
     for(let i=1;i<seconds*5;i++) {
       jobs.push(off.suspend(i*.2).then(()=>{
         schedule();
         peakVoices=Math.max(peakVoices,engine.metrics().active);
         return off.resume();
       }));
     }
     const output=await off.startRendering();
     await Promise.all(jobs);
     const l=output.getChannelData(0),r=output.getChannelData(1);
     let peak=0,tail=0;
     const db=x=>Math.round(20*Math.log10(Math.max(1e-8,x))*10)/10;
     const buf=new Float32Array(l.length*2);
     for(let k=0;k<l.length;k++) {
       peak=Math.max(peak,Math.abs(l[k]),Math.abs(r[k]));
       if(k>l.length-sr*.1) tail=Math.max(tail,Math.abs(l[k]),Math.abs(r[k]));
       buf[k*2]=l[k];buf[k*2+1]=r[k];
     }
     const bytes=new Uint8Array(buf.buffer);
     for(let k=0;k<bytes.length;k+=524288) {
       let stream='';
       for(let i=k;i<k+524288&&i<bytes.length;i+=8192) stream+=String.fromCharCode(...bytes.slice(i,i+8192));
       await window.frame(btoa(stream));
     }
     return {stage,peakVoices,...engine.metrics(),peak:db(peak),tail:db(tail)};
   },[stage,seconds]);
   fs.closeSync(fd);
   console.log(JSON.stringify(stats));
   assert.deepEqual(errors,[]);
   assert(stats.bars===(stage===3?40:32)&&stats.peakVoices<100&&stats.samples>10&&stats.coda);
   assert(stats.peak<0&&stats.tail<-65);
   }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
